import type { Advice, PayStub, Stmt, Tx } from '../types';
import { tx } from './i18n';

/**
 * Bank statements read by Claude inside the artifact (the `sample` capability, on the viewer's own Claude account).
 * The page sends the statement's text (CSV, pasted text, or a PDF's text) or screenshots, plus the budget and the
 * pay stubs for context, and gets back every transaction with a category, the ones worth a second look, and advice.
 * Charts are drawn by the app from those transactions; Claude never draws them.
 */

export const CATS = {
  rent: tx('Nhà ở', 'Housing'),
  groceries: tx('Đi chợ', 'Groceries'),
  eating: tx('Ăn ngoài, giao đồ ăn', 'Eating out, delivery'),
  transport: tx('Đi lại', 'Transport'),
  insurance: tx('Bảo hiểm', 'Insurance'),
  phone: tx('Điện thoại, internet', 'Phone, internet'),
  health: tx('Sức khoẻ', 'Health'),
  shopping: tx('Mua sắm', 'Shopping'),
  fun: tx('Giải trí, đăng ký', 'Entertainment, subscriptions'),
  fees: tx('Phí ngân hàng, lãi', 'Bank fees, interest'),
  education: tx('Học tập', 'Education'),
  transfer: tx('Chuyển khoản', 'Transfers'),
  other: tx('Khác', 'Other'),
  pay: tx('Lương', 'Pay'),
  income: tx('Thu nhập khác', 'Other income'),
} as const;
export type Cat = keyof typeof CATS;
const CAT_KEYS = Object.keys(CATS) as Cat[];
export const isIncome = (c: string) => c === 'pay' || c === 'income';
/** Money moved between her own accounts is neither spending nor income. */
export const isSpend = (t: Tx) => t.amt < 0 && t.cat !== 'transfer';

type Sample = ((input: string, o?: object) => Promise<{ text: string }>) & {
  json<T>(input: string, o?: { images?: Blob[]; modelTier?: string; signal?: AbortSignal; onText?: (u: { text: string }) => void }): Promise<T>;
  limits(): Promise<{ images?: { maxCount: number; mediaTypes: string[] } }>;
};

/** The `sample` function in the artifact, or null anywhere else (GitHub Pages, local dev, a refused grant). */
export async function getSample(): Promise<Sample | null> {
  if (!__ARTIFACT__) return null;
  for (let i = 0; i < 40 && !window.claude?.use; i++) await new Promise((r) => setTimeout(r, 150));
  try { return ((await window.claude?.use('sample')) as Sample | null) ?? null; } catch { return null; }
}

export interface Input { text: string; images: Blob[]; label: string }
interface Reply {
  from?: string; to?: string; summary?: string;
  tx?: { d?: string; desc?: string; amt?: number; cat?: string; flag?: string; why?: string }[];
  advice?: { t?: string; d?: string; save?: number }[];
}

function prompt(inp: Input, stubs: PayStub[], budget: number) {
  const lang = tx('Vietnamese', 'English');
  const pay = stubs.slice(-12).map((s) => `${s.pay}: net ${s.net.toFixed(2)} (${s.emp})`).join('; ') || 'none yet';
  return [
    'You are reading a personal bank or credit card statement for Phương, who lives in Vancouver, Canada (amounts in CAD).',
    `Her goal: keep total spending under $${budget}/month, essentials only. Fixed costs: rent, a TransLink Compass zone 1 pass, health insurance, a phone plan. She works part-time as a baker.`,
    `Net pay from her pay stubs (pay date: amount): ${pay}.`,
    '',
    'Return ONLY one JSON object, no other text:',
    '{"from":"YYYY-MM-DD","to":"YYYY-MM-DD","summary":"…","tx":[{"d":"YYYY-MM-DD","desc":"…","amt":-12.34,"cat":"…","flag":"…","why":"…"}],"advice":[{"t":"…","d":"…","save":25}]}',
    '- from/to: the statement period (or first and last transaction dates).',
    '- tx: EVERY transaction exactly once, in date order. amt negative for money out (purchases, fees, payments out), positive for money in. Skip opening/closing balance lines and running balances.',
    `- cat: one of ${CAT_KEYS.join(', ')}. Use "pay" for wage deposits, "transfer" for moves between her own accounts or credit card payments, "income" for other money in.`,
    '- flag (only when it applies, else omit flag and why): "suspicious" for possible fraud or errors (duplicate charge, unknown merchant, odd foreign charge, a fee she should not pay); "avoidable" for spending against her goal (delivery, rides, eating out, impulse shopping, subscriptions she may not use); "check" for anything else worth confirming. why: one short reason.',
    `- summary: 2–3 sentences in ${lang}: total in, total out, the biggest categories, and how it compares with the $${budget} goal.`,
    `- advice: 2–5 concrete ways to cut, in ${lang}, each with t (short title), d (one or two sentences naming the merchants) and save (estimated dollars saved per month, a number).`,
    'Never invent transactions. If something cannot be read, leave it out and say so in the summary.',
    '',
    inp.images.length ? `The statement is in the ${inp.images.length} attached image(s).` : '',
    inp.text ? `Statement text:\n${inp.text.slice(0, 120_000)}` : '',
  ].join('\n');
}

const iso = (x: unknown) => (typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x) ? x : '');

/** Asks Claude to read one statement. Rejects with the platform's {code, message} on failure. */
export async function analyse(sample: Sample, inp: Input, stubs: PayStub[], budget: number, signal: AbortSignal): Promise<Stmt> {
  const r = await sample.json<Reply>(prompt(inp, stubs, budget), { images: inp.images.length ? inp.images : undefined, signal });
  const txs: Tx[] = (Array.isArray(r?.tx) ? r.tx : []).flatMap((t) => {
    const d = iso(t.d), amt = Number(t.amt);
    if (!d || !Number.isFinite(amt) || !amt) return [];
    const cat = CAT_KEYS.includes(t.cat as Cat) ? (t.cat as Cat) : 'other';
    const flag = t.flag === 'suspicious' || t.flag === 'avoidable' || t.flag === 'check' ? t.flag : undefined;
    return [{ d, desc: String(t.desc ?? '').slice(0, 120), amt: Math.round(amt * 100) / 100, cat, ...(flag ? { flag, why: String(t.why ?? '').slice(0, 200) } : {}) }];
  });
  const advice: Advice[] = (Array.isArray(r?.advice) ? r.advice : []).slice(0, 6)
    .map((a) => ({ t: String(a.t ?? '').slice(0, 100), d: String(a.d ?? '').slice(0, 400), save: Math.max(0, Number(a.save) || 0) }))
    .filter((a) => a.t);
  const ds = txs.map((t) => t.d).sort();
  return {
    id: `${Date.now().toString(36)}`, label: inp.label.trim() || ds[0]?.slice(0, 7) || '', at: new Date().toISOString(),
    from: iso(r?.from) || ds[0] || '', to: iso(r?.to) || ds[ds.length - 1] || '', tx: txs, advice, summary: String(r?.summary ?? '').slice(0, 800),
  };
}

/** Same day, amount and description in two statements (overlapping periods) count once. */
export function allTx(stmts: Stmt[]): Tx[] {
  const seen = new Set<string>();
  const out: Tx[] = [];
  for (const m of stmts) for (const t of m.tx) {
    const k = `${t.d}|${t.amt}|${t.desc.toLowerCase()}`;
    if (!seen.has(k)) { seen.add(k); out.push(t); }
  }
  return out.sort((a, b) => a.d.localeCompare(b.d));
}

export interface MonthMoney { ym: string; inc: number; out: number; byCat: Partial<Record<Cat, number>> }
export function byMonth(txs: Tx[]): MonthMoney[] {
  const m = new Map<string, MonthMoney>();
  for (const t of txs) {
    const ym = t.d.slice(0, 7);
    const r = m.get(ym) ?? { ym, inc: 0, out: 0, byCat: {} };
    if (t.amt > 0 && t.cat !== 'transfer') r.inc += t.amt;
    if (isSpend(t)) { r.out -= t.amt; r.byCat[t.cat as Cat] = (r.byCat[t.cat as Cat] ?? 0) - t.amt; }
    m.set(ym, r);
  }
  return [...m.values()].sort((a, b) => a.ym.localeCompare(b.ym));
}

/** Words for an error code from the platform, for the viewer. */
export function errText(code: string) {
  switch (code) {
    case 'not_granted': case 'sampling_disabled': case 'not_declared': case 'capability_disabled':
      return tx('Bạn chưa cho phép trang này dùng Claude, nên không phân tích được.', 'This page has not been allowed to use Claude, so it cannot analyse.');
    case 'rate_limited': return tx('Đã dùng hết lượt Claude lúc này. Thử lại sau ít phút.', 'Claude’s usage limit is reached for now. Try again in a few minutes.');
    case 'session_expired': return tx('Phiên đăng nhập claude.ai đã hết, đăng nhập lại rồi thử.', 'Your claude.ai session expired; sign in again and retry.');
    case 'image_rejected': return tx('Ảnh không đọc được hoặc quá lớn; thử ảnh khác.', 'An image could not be read or is too large; try another.');
    case 'prompt_too_large': return tx('Sao kê quá dài; tách ra từng tháng.', 'The statement is too long; split it by month.');
    case 'invalid_json': return tx('Claude trả lời sai định dạng. Bấm Phân tích lại.', 'Claude answered in the wrong format. Tap Analyse again.');
    case 'cancelled': return '';
    default: return tx('Không phân tích được lúc này. Thử lại sau.', 'Could not analyse right now. Try again later.');
  }
}
