import type { Save } from '../types';
import { migrate } from './storage';
import { today } from './dates';

/**
 * Keeping the game safe when the phone breaks or an update goes wrong.
 *
 * Copies on this device: once a day (and before a new version first reads the data) the whole save is kept in a
 * second key, up to 7 copies. If the number of phrases learned ever drops below the best copy, the app offers it back.
 *
 * Copy in the cloud: a private GitHub repository of Phương's (default thuphuong7/life-sim-data), written with a
 * fine-grained token that can only touch that repository. The token stays on this device and never enters the save,
 * the JSON export or the claude.ai database. Every day at 23:50 the phone opens #backup; the app also backs up when it
 * opens and the last cloud copy is a day old. Files: backups/YYYY-MM-DD.json, plus latest.json.
 */

const SNAP_KEY = 'phuong-lifesim-snaps';
const GH_KEY = 'phuong-lifesim-gh';
const LAST_KEY = 'phuong-lifesim-lastbackup';
export const APP_VER = '2026-11-28';

export interface Snap { at: string; ver: string; learned: number; data: string }
export const learned = (s: Save) => Object.keys(s.pc.cards).length;

const read = <T,>(k: string, d: T): T => { try { const t = localStorage.getItem(k); return t ? (JSON.parse(t) as T) : d; } catch { return d; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

export const snaps = (): Snap[] => read<Snap[]>(SNAP_KEY, []);

/** Keeps a copy of the save on this device: one per day per app version, at most 7, never an empty one. */
export function snapshot(s: Save, force = false) {
  if (!s.updated && !learned(s) && !s.hist.length) return;
  const list = snaps();
  const day = today();
  if (!force && list.some((x) => x.at.slice(0, 10) === day && x.ver === APP_VER)) return;
  const next = [{ at: new Date().toISOString(), ver: APP_VER, learned: learned(s), data: JSON.stringify(s) }, ...list].slice(0, 7);
  if (!write(SNAP_KEY, next)) write(SNAP_KEY, next.slice(0, 3)); // storage full: keep fewer
}

/** The best copy on this device when the current save has fewer phrases learned than it; otherwise null. */
export function betterSnap(s: Save): Snap | null {
  const seen = read<string>('phuong-lifesim-snapok', '');
  const best = snaps().filter((x) => x.at > seen).reduce<Snap | null>((b, x) => (!b || x.learned > b.learned ? x : b), null);
  return best && best.learned > learned(s) ? best : null;
}
export const fromSnap = (x: Snap) => migrate(JSON.parse(x.data));
/** The player chose to keep what she has: copies up to now are not offered again. */
export const dismissSnaps = () => write('phuong-lifesim-snapok', new Date().toISOString());

/* ---------- GitHub ---------- */

export interface GhCfg { token: string; repo: string }
export const ghCfg = (): GhCfg | null => { const c = read<GhCfg | null>(GH_KEY, null); return c?.token && c.repo ? c : null; };
export const setGhCfg = (c: GhCfg | null) => { try { if (c) localStorage.setItem(GH_KEY, JSON.stringify(c)); else localStorage.removeItem(GH_KEY); } catch { /* nothing to keep */ } };
export const lastBackup = () => read<string>(LAST_KEY, '');

const b64 = (s: string) => { const b = new TextEncoder().encode(s); let t = ''; for (let i = 0; i < b.length; i += 0x8000) t += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(t); };
const unb64 = (s: string) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, '')), (c) => c.charCodeAt(0)));

async function gh(c: GhCfg, path: string, init?: RequestInit) {
  const r = await fetch(`https://api.github.com/repos/${c.repo}/contents/${path}`, {
    ...init, cache: 'no-store',
    headers: { Authorization: `Bearer ${c.token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(init?.headers ?? {}) },
  });
  return r;
}
async function put(c: GhCfg, path: string, text: string, msg: string) {
  const old = await gh(c, path);
  const sha = old.ok ? ((await old.json()) as { sha?: string }).sha : undefined;
  const r = await gh(c, path, { method: 'PUT', body: JSON.stringify({ message: msg, content: b64(text), ...(sha ? { sha } : {}) }) });
  if (!r.ok) throw new Error(String(r.status));
}

export type BackupResult = { ok: true; at: string } | { ok: false; why: 'nocfg' | 'auth' | 'repo' | 'net' | 'empty' };

/** Writes today's copy and latest.json. Refuses an empty save, so a wiped phone can never overwrite a good backup. */
export async function backupNow(s: Save): Promise<BackupResult> {
  const c = ghCfg();
  if (!c) return { ok: false, why: 'nocfg' };
  if (!s.updated && !learned(s) && !s.hist.length) return { ok: false, why: 'empty' };
  const text = JSON.stringify({ app: APP_VER, at: new Date().toISOString(), learned: learned(s), save: s });
  try {
    await put(c, `backups/${today()}.json`, text, `Backup ${today()}`);
    await put(c, 'latest.json', text, `Latest ${today()}`);
  } catch (e) {
    const code = Number((e as Error).message);
    return { ok: false, why: code === 401 || code === 403 ? 'auth' : code === 404 ? 'repo' : 'net' };
  }
  const at = new Date().toISOString();
  write(LAST_KEY, at);
  return { ok: true, at };
}

export interface Remote { name: string; path: string }
export async function listBackups(): Promise<Remote[]> {
  const c = ghCfg();
  if (!c) return [];
  const r = await gh(c, 'backups');
  if (!r.ok) throw new Error(String(r.status));
  const items = (await r.json()) as { name: string; path: string }[];
  return items.filter((x) => /\.json$/.test(x.name)).sort((a, b) => b.name.localeCompare(a.name)).slice(0, 30);
}
export async function fetchBackup(path: string): Promise<{ save: Save; learned: number; at: string }> {
  const c = ghCfg();
  if (!c) throw new Error('nocfg');
  const r = await gh(c, path);
  if (!r.ok) throw new Error(String(r.status));
  const o = JSON.parse(unb64(((await r.json()) as { content: string }).content)) as { at: string; save: unknown };
  const save = migrate(o.save);
  return { save, learned: learned(save), at: o.at };
}
