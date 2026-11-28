/**
 * Text of a PDF statement, page by page, for Claude to read. pdf.js runs on the main thread
 * (the artifact frame cannot start workers from a file), which is fine for a few pages.
 * Only the artifact build imports this file.
 */
import * as worker from 'pdfjs-dist/build/pdf.worker.min.mjs';
import { getDocument } from 'pdfjs-dist/build/pdf.min.mjs';

(globalThis as unknown as { pdfjsWorker: unknown }).pdfjsWorker = worker;

export async function pdfText(data: ArrayBuffer): Promise<string> {
  const doc = await getDocument({ data: new Uint8Array(data), isEvalSupported: false, disableFontFace: true, useSystemFonts: false }).promise;
  const pages: string[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const c = await page.getTextContent();
    // Rebuild lines from the y position of each piece of text.
    const rows = new Map<number, { x: number; t: string }[]>();
    for (const it of c.items as { str?: string; transform?: number[] }[]) {
      if (!it.str || !it.transform) continue;
      const y = Math.round(it.transform[5]);
      const r = rows.get(y) ?? [];
      r.push({ x: it.transform[4], t: it.str });
      rows.set(y, r);
    }
    const lines = [...rows.entries()].sort((a, b) => b[0] - a[0]).map(([, r]) => r.sort((a, b) => a.x - b.x).map((p) => p.t).join('  ').trim()).filter(Boolean);
    pages.push(`--- page ${i} ---\n${lines.join('\n')}`);
  }
  await doc.destroy();
  return pages.join('\n');
}
