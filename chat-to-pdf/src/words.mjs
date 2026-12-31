/* Chat to PDF · reads the finished PDF back and compares its words, and where they stand, with the page. */
import { readFileSync } from 'node:fs';
import { getDocument, VerbosityLevel } from 'pdfjs-dist/legacy/build/pdf.mjs';

/* text: all words of a PDF, in the order they were drawn. pages: for each page its pieces of text, with their place in the page's pixels. */
export async function readPdf(file) {
  const task = getDocument({ data: new Uint8Array(readFileSync(file)), verbosity: VerbosityLevel.ERRORS, isEvalSupported: false, disableFontFace: true }), pdf = await task.promise, out = [], pages = [];
  try { for (let n = 1; n <= pdf.numPages; n++) { const page = await pdf.getPage(n), { items } = await page.getTextContent({ includeMarkedContent: false, disableNormalization: false }); let line = ''; for (const i of items) { line += i.str; if (i.hasEOL) line += '\n'; } out.push(line); const { height } = page.getViewport({ scale: 1 }); pages.push(items.filter((i) => /\S/.test(i.str)).map((i) => ({ x: i.transform[4] / 0.75, y: (height - i.transform[5]) / 0.75, w: i.width / 0.75 }))); page.cleanup(); } } finally { await task.destroy(); }
  return { text: out.join('\n'), pages };
}

/* The words that don't stand in the PDF where they stand on the paper. places comes from ChatPDF.places(): [page, left, top, right, height, word]. */
export const moved = (places, pages) => places.filter(([k, l, t, r, h]) => !(pages[k] || []).some((i) => i.y > t + h * 0.35 && i.y < t + h + 2 && i.x < r + 1 && i.x + i.w > l - 1));

/* Signs that can't be seen (soft hyphens, joiners) and the size of letters don't count, and neither do raised signs: some fonts write a
   quotation mark into the PDF as one of those, although it looks the same. */
const plain = (text) => text.normalize('NFKC').replace(/[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff\ufe0e\ufe0f]/g, '').toLowerCase(), WORD = /(?:(?!\p{Lm})[\p{L}\p{N}\p{M}])+/gu;
const count = (list) => { const m = new Map(); for (const x of list) m.set(x, (m.get(x) || 0) + 1); return m; }, more = (a, b) => { const out = []; for (const [x, n] of a) for (let i = b.get(x) || 0; i < n; i++) out.push(x); return out; };

/* page: the words someone sees on the page. pdf: the words in the file. extra: what the page draws without it being text, like the
   numbers of a list; it may be there or not. The result is empty if the PDF has exactly the letters and digits of the page. A PDF doesn't
   always put them together to the same words: a long word stands on two lines, a list number right in front of a Chinese word. So the
   letters decide, one by one, and the words only say where it is. Some fonts have a second shape for a digit; the file says which digit it is,
   but this reader only sees an unknown sign. Each of those can stand for one letter, and moved() makes sure that it stands at the right place. */
export function difference(page, pdf, extra = '') {
  const a = plain(page).match(WORD) || [], b = plain(pdf).match(WORD) || [], free = count((plain(extra).match(WORD) || []).join('')), la = count(a.join('')), lb = count(b.join('')), less = more(la, lb), gone = less.length <= (pdf.match(/[\ue000-\uf8ff]/g) || []).length ? [] : less, new1 = more(count(more(lb, la)), free);
  if (!gone.length && !new1.length) return { missing: [], added: [] };
  const only = count((plain(extra).match(WORD) || [])), missing = more(count(a), count(b)); let added = more(count(more(count(b), count(a))), only);
  /* Words that are only divided in another way are no difference: pieces on one side fit together to a word on the other. */
  const join = (list, pieces) => (list.length * pieces.length > 4e6 ? list : list.filter((w) => { let t = w; const used = []; for (let i = 0; i < pieces.length && t; i++) if (pieces[i] && !used.includes(i) && t.startsWith(pieces[i])) { used.push(i); t = t.slice(pieces[i].length); i = -1; } if (!t) used.forEach((i) => { pieces[i] = ''; }); return t; }));
  const rest = added.slice(), over = join(missing, rest); added = join(rest.filter(Boolean), over); const left = over.filter(Boolean);
  return { missing: !gone.length ? [] : left.length ? left : gone, added: !new1.length ? [] : added.length ? added : new1 };
}
