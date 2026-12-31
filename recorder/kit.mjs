/* Run recorder · what the hub's page needs from it: the program of the button. scripts/build.mjs puts it into the hub, src/recorder.js turns
   it into the page #recorder. */
import { readFileSync } from 'node:fs';
import { transformSync } from 'esbuild';

const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
/* The program: the film, the chat and what people see, without comments and spaces. */
export const CODE = transformSync(read('src/film.js') + read('src/chat.js') + read('src/panel.js'), { minify: true, target: 'chrome120', charset: 'utf8', legalComments: 'none' }).code.trim();
/* As the address of a bookmark. Only the signs that would end or change it are written differently. */
export const MARK = 'javascript:' + `(()=>{${CODE}})()`.replace(/[%#"\\\s]|[^\x20-\x7e]/g, (c) => (c === '\\' ? c : encodeURIComponent(c)));
