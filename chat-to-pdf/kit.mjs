/* Chat to PDF · what the hub's page needs from it: the program of the button, and two made-up chats to try it on.
   scripts/build.mjs puts both into the hub, src/pdf.js turns them into the page #chat-pdf. */
import { readFileSync } from 'node:fs';
import { transformSync } from 'esbuild';
import { PHOTOS, ICONS } from './examples/art.mjs';

const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8'), fill = (s) => s.replace(/@(\w+)@/g, (m, k) => ({ ...PHOTOS, ...ICONS }[k] ?? m));
/* The program: the exporter and its window, without comments and spaces. */
export const CODE = transformSync(read('src/engine.js') + read('src/panel.js'), { minify: true, target: 'chrome120', charset: 'utf8', legalComments: 'none' }).code.trim();
/* As the address of a bookmark. Only the signs that would end or change it are written differently. */
export const MARK = 'javascript:' + `(()=>{${CODE}})()`.replace(/[%#"\\\s]|[^\x20-\x7e]/g, (c) => (c === '\\' ? c : encodeURIComponent(c)));
/* The example chats run the same program, started by a message from the page around them. "slip" puts a mistake into the first copy, right
   after it was made and before it is checked. Saving is only shown. */
const HELPER = `addEventListener('message',(e)=>{const m=e.data;if(!m||m.cp!=='go')return;window.ChatPDFLang=m.lang;if(m.slip){const w=new MutationObserver(()=>{const r=document.querySelector('[data-cp-root]');if(!r)return;w.disconnect();const t=document.createTreeWalker(r,4);for(let n=t.nextNode();n;n=t.nextNode()){const s=n.data.replace('€99.90','€89.90').replace('22:00','21:00');if(s!==n.data){n.data=s;break;}}});w.observe(document.body,{childList:true});}window.CHAT_TO_PDF();new MutationObserver((l,o)=>{if(!document.querySelector('[data-cp-panel]')){o.disconnect();parent.postMessage({cp:'closed'},'*');}}).observe(document.body,{childList:true});});window.print=()=>parent.postMessage({cp:'print',name:document.title},'*');`;
/* %CODE%: here the page puts the program in, so that it carries it only once. */
export const example = (n) => fill(read(`examples/${n}.html`)).replace('</body>', () => `<script>window.CHAT_TO_PDF=()=>{%CODE%};${HELPER}</script></body>`);
export const demo = (n) => example(n).replace('%CODE%', () => CODE.replace(/<\/script/gi, '<\\/script'));
