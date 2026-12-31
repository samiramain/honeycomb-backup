/* Run recorder · what the hub's page needs from it: the program of the button, and a made-up agent to try it on. scripts/build.mjs puts both
   into the hub, src/recorder.js turns them into the page #recorder. */
import { readFileSync } from 'node:fs';
import { transformSync } from 'esbuild';

const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
/* The program: the film, the chat and what people see, without comments and spaces. */
export const CODE = transformSync(read('src/film.js') + read('src/chat.js') + read('src/panel.js'), { minify: true, target: 'chrome120', charset: 'utf8', legalComments: 'none' }).code.trim();
/* The made-up agent, without the notes in its code. */
export const PRACTICE = read('practice.html').replace(/<!--[\s\S]*?-->\n?/g, '').replace(/^\s*\/\*.*\*\/\n/gm, '');
/* As the address of a bookmark. Only the signs that would end or change it are written differently. */
export const MARK = 'javascript:' + `(()=>{${CODE}})()`.replace(/[%#"\\\s]|[^\x20-\x7e]/g, (c) => (c === '\\' ? c : encodeURIComponent(c)));
