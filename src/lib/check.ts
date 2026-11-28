/**
 * Checks a dictation: what the player typed after hearing a French phrase or sentence.
 * Words are lined up with the expected text ignoring accents, so two kinds of mistakes come apart:
 * - listening: a word missing or different (heard wrong, or not at all)
 * - spelling: the right word with a wrong or missing accent (é/è/ê, à, ç, œ…), or off by a letter or two
 *   (silent endings: comprenai for comprenais, rendue for rendu)
 * Capitals, punctuation and apostrophe style do not count.
 */
export type WordKind = 'ok' | 'spell' | 'miss';
export interface WordRes { w: string; k: WordKind; typed?: string }
export interface CheckRes {
  words: WordRes[];
  /** typed words that match nothing in the text */
  extra: string[];
  ok: number; spell: number; miss: number; total: number;
}

/** Word tokens as written: "J’ai vu l’été" → J’ · ai · vu · l’ · été. Hyphens split (est-ce → est, ce). */
export function words(t: string): string[] {
  return t.replace(/[’‘`ʼ]/g, '’').replace(/'/g, '’').match(/[\p{L}\p{N}]+’?/gu) ?? [];
}

const low = (w: string) => w.toLowerCase().replace(/’/g, '’');
/** The same word with accents and ligatures taken off. */
export const loose = (w: string) => low(w).replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/\p{M}/gu, '');

/** Edit distance between the accent-free forms, small enough to be a spelling slip rather than another word. */
function near(a: string, b: string) {
  const x = loose(a), y = loose(b);
  if (Math.min(x.length, y.length) < 4) return false;
  const d: number[] = Array.from({ length: y.length + 1 }, (_, k) => k);
  for (let i = 1; i <= x.length; i++) {
    let prev = d[0];
    d[0] = i;
    for (let j = 1; j <= y.length; j++) {
      const t = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (x[i - 1] === y[j - 1] ? 0 : 1));
      prev = t;
    }
  }
  return d[y.length] <= 2;
}

export function check(expected: string, typed: string): CheckRes {
  const a = words(expected);
  const b = words(typed);
  const la = a.map(loose);
  const lb = b.map(loose);
  // Longest common subsequence on the accent-free forms.
  const n = a.length, m = b.length;
  const L: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = la[i] === lb[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out: WordRes[] = [];
  const extra: string[] = [];
  // Between two matched words, a missing word and a stray typed word are one word heard wrong: pair them.
  let miss: string[] = [], stray: string[] = [];
  const flush = () => {
    miss.forEach((w, k) => out.push(k < stray.length ? { w, k: near(w, stray[k]) ? 'spell' : 'miss', typed: stray[k] } : { w, k: 'miss' }));
    extra.push(...stray.slice(miss.length));
    miss = []; stray = [];
  };
  let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && la[i] === lb[j]) {
      flush();
      out.push(low(a[i]) === low(b[j]) ? { w: a[i], k: 'ok' } : { w: a[i], k: 'spell', typed: b[j] });
      i++; j++;
    } else if (j < m && (i >= n || L[i][j + 1] >= L[i + 1][j])) {
      stray.push(b[j]); j++;
    } else {
      miss.push(a[i]); i++;
    }
  }
  flush();
  const count = (k: WordKind) => out.filter((x) => x.k === k).length;
  return { words: out, extra, ok: count('ok'), spell: count('spell'), miss: count('miss'), total: n };
}
