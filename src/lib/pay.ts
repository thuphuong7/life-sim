import type { PayStub, Save, Stmt, Tx } from '../types';
import { addDays, isoDate, mondayOf, parseISO } from './dates';

/**
 * Pay stubs → CEC hours and monthly pay.
 * IRCC counts at most 30 hours a week toward CEC; the hours actually worked are still kept.
 * Stubs come from Claude, never typed in the app: by a link (#pay=…) on the phone,
 * or the `game/pay` document of the claude.ai database in the artifact.
 */
export const CEC_WEEK_MAX = 30;

const iso = (x: unknown) => (typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) ? x : '');
const n = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? x : Number(x) || 0);
const https = (x: unknown) => (typeof x === 'string' && /^https:\/\/\S+$/.test(x) ? x : '');

/** Keeps only well-formed stubs, whatever arrives (old saves, a link, the database). */
export function cleanStubs(raw: unknown): PayStub[] {
  if (!Array.isArray(raw)) return [];
  const out: PayStub[] = [];
  for (const r of raw) {
    if (!r || typeof r !== 'object') continue;
    const x = r as Record<string, unknown>;
    const pay = iso(x.pay), from = iso(x.from), to = iso(x.to);
    if (!pay || !from || !to || typeof x.id !== 'string') continue;
    const wks = (Array.isArray(x.wks) ? x.wks : [])
      .map((w) => ({ wk: iso((w as { wk: unknown }).wk), h: Math.max(0, n((w as { h: unknown }).h)) }))
      .filter((w) => w.wk);
    out.push({
      id: x.id, pay, from, to, emp: String(x.emp ?? ''), h: Math.max(0, n(x.h)), off: Math.max(0, n(x.off)),
      wks, split: x.split === 'stub' ? 'stub' : 'plan', gross: n(x.gross), net: n(x.net), file: https(x.file), note: String(x.note ?? ''),
    });
  }
  return out.sort((a, b) => a.pay.localeCompare(b.pay));
}

/* ---------- the update link: #pay=<base64url of {at, stubs}> ---------- */

const b64u = {
  enc: (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''),
  dec: (s: string) => { const t = s.replace(/-/g, '+').replace(/_/g, '/'); return new TextDecoder().decode(Uint8Array.from(atob(t + '='.repeat((4 - (t.length % 4)) % 4)), (c) => c.charCodeAt(0))); },
};
export interface PayDoc { at: string; stubs: PayStub[] }
export const encodePay = (d: PayDoc) => b64u.enc(JSON.stringify(d));
export function decodePay(s: string): PayDoc | null {
  try {
    const o = JSON.parse(b64u.dec(s)) as { at?: unknown; stubs?: unknown };
    const at = typeof o.at === 'string' ? o.at : '';
    return at ? { at, stubs: cleanStubs(o.stubs) } : null;
  } catch {
    return null;
  }
}
/** Takes a newer copy from Claude: the whole list is replaced, so a corrected or removed stub is corrected or removed here too. */
export function applyPay(x: Save, d: PayDoc): boolean {
  if (x.payAt && d.at <= x.payAt) return false;
  x.pay = d.stubs;
  x.payAt = d.at;
  return true;
}

/* ---------- weeks ---------- */

export interface WeekRow {
  wk: string;
  /** hours worked that week (stubs, or the hours log for weeks no stub covers) */
  h: number;
  /** hours that count toward CEC */
  claim: number;
  src: 'stub' | 'plan' | 'log';
  over: boolean;
}

/** Every week with hours, oldest first. Stub weeks win over weeks typed in the hours log. */
export function cecWeeks(s: Save): WeekRow[] {
  const m = new Map<string, WeekRow>();
  for (const st of s.pay) {
    for (const w of st.wks) {
      const r = m.get(w.wk) ?? { wk: w.wk, h: 0, claim: 0, src: st.split, over: false };
      r.h += w.h;
      if (st.split === 'plan') r.src = 'plan';
      m.set(w.wk, r);
    }
  }
  for (const l of s.log) {
    if (!m.has(l.iso) && l.teer > 0) m.set(l.iso, { wk: l.iso, h: l.teer, claim: 0, src: 'log', over: false });
  }
  const rows = [...m.values()].sort((a, b) => a.wk.localeCompare(b.wk));
  for (const r of rows) {
    r.h = Math.round(r.h * 100) / 100;
    r.claim = Math.min(r.h, CEC_WEEK_MAX);
    r.over = r.h > CEC_WEEK_MAX;
  }
  return rows;
}
export const cecTotal = (s: Save) => cecWeeks(s).reduce((a, r) => a + r.claim, 0);
export const overWeeks = (s: Save) => cecWeeks(s).filter((r) => r.over);

/** Spreads a period's hours over its weeks following the schedule (Tue–Thu by default): used when a stub shows only a total. */
export function spreadByPlan(from: string, to: string, hours: number, workDays = [2, 3, 4]): { wk: string; h: number }[] {
  const days: string[] = [];
  for (let d = parseISO(from); isoDate(d) <= to; d = addDays(d, 1)) if (workDays.includes(d.getDay())) days.push(isoDate(d));
  if (!days.length) return [{ wk: isoDate(mondayOf(parseISO(from))), h: hours }];
  const per = hours / days.length;
  const m = new Map<string, number>();
  for (const d of days) { const wk = isoDate(mondayOf(parseISO(d))); m.set(wk, (m.get(wk) ?? 0) + per); }
  return [...m].map(([wk, h]) => ({ wk, h: Math.round(h * 100) / 100 }));
}

/* ---------- months ---------- */

export interface MonthRow { ym: string; gross: number; net: number; h: number; stubs: PayStub[] }
/** Pay by the month it was paid in (the pay date), newest first. */
export function payMonths(s: Save): MonthRow[] {
  const m = new Map<string, MonthRow>();
  for (const st of s.pay) {
    const ym = st.pay.slice(0, 7);
    const r = m.get(ym) ?? { ym, gross: 0, net: 0, h: 0, stubs: [] };
    r.gross += st.gross; r.net += st.net; r.h += st.h; r.stubs.push(st);
    m.set(ym, r);
  }
  return [...m.values()].sort((a, b) => b.ym.localeCompare(a.ym));
}

/** The bank deposit that matches a stub's net pay: same amount within a cent, within 5 days of the pay date. */
export function depositFor(st: PayStub, stmts: Stmt[]): Tx | null {
  const t0 = parseISO(st.pay).getTime();
  for (const m of stmts) {
    for (const t of m.tx) {
      if (t.amt <= 0 || Math.abs(t.amt - st.net) > 0.01) continue;
      if (Math.abs(parseISO(t.d).getTime() - t0) <= 5 * 864e5) return t;
    }
  }
  return null;
}
/** Is the pay date inside a period some statement covers? Otherwise there is nothing to check yet. */
export const covered = (st: PayStub, stmts: Stmt[]) => stmts.some((m) => m.from && m.to && st.pay >= m.from && st.pay <= m.to);
