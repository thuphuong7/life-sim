/**
 * Two interface languages: Vietnamese (the player's own) and English (to show the game to friends).
 * The choice is a setting of this device, read once at start-up; switching reloads the page,
 * so data files can pick their language when they load instead of every component re-rendering.
 * French content stays French in both.
 */
export type Lang = 'vi' | 'en';
const KEY = 'phuong-lifesim-lang';

export const LANG: Lang = (() => {
  try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'vi'; } catch { return 'vi'; }
})();
export const EN = LANG === 'en';

/** The Vietnamese text, or its English version when the interface is in English. */
export const tx = (vi: string, en: string) => (EN ? en : vi);
/** Same, for data: picks the English record when there is one. */
export const pick = <T,>(vi: T, en: T | undefined): T => (EN && en !== undefined ? en : vi);

export const LANG_TXT: Record<Lang, string> = { vi: 'Tiếng Việt', en: 'English' };

export function setLang(l: Lang) {
  if (l === LANG) return;
  try { localStorage.setItem(KEY, l); } catch { /* refused: nothing to keep, the page stays as it is */ return; }
  location.reload();
}

/** Number formatting follows the interface: 1.560 in Vietnamese, 1,560 in English. */
export const LOCALE = EN ? 'en-CA' : 'vi-VN';
export const nf = (n: number, d = 0) => n.toLocaleString(LOCALE, { maximumFractionDigits: d, minimumFractionDigits: 0 });
