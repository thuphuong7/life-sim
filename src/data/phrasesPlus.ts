import { P1 } from './plus1';
import { P2 } from './plus2';
import { P3 } from './plus3';
import { P4 } from './plus4';

/** [French, Vietnamese, English, bold parts separated by |] */
export type ExRow = [fr: string, vi: string, en: string, hl: string];
/** One line of a conversation: [French, Vietnamese, English]. Speakers alternate A, B, A… */
export type Line = [fr: string, vi: string, en: string];
/** Per phrase id: English meaning, English of the first example, two more examples, a short conversation. */
export type Plus = [en: string, exEn: string, more: ExRow[], dlg: Line[]];

export const PLUS: Record<string, Plus> = { ...P1, ...P2, ...P3, ...P4 };
