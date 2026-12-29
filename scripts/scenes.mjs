// Draws the scenes of the walkthrough clips (1600 × 900 pictures), with the hub's own drawings and made-up data:
//   node scripts/scenes.mjs [folder]     default: a folder in the system's temporary directory
// The clips show these wherever the original recording has real logins, a real scenario or a real chat on screen.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { createRequire } from 'node:module';
import scenario from '../content/en/scenario.mjs';
import ui from '../content/en/ui.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), read = (p) => readFileSync(join(ROOT, p), 'utf8');
const CARDS = (hi) => `<div class="cols"><div class="tcard${hi === 'three' ? ' lo' : hi ? ' hi' : ''}"><span class="cluster k2">HEX1HEX2</span><h2>Two models</h2><p>Task and GPT_ShoppingResearch</p><small>One is better, or it’s a tie</small></div><div class="tcard${hi === 'two' ? ' lo' : hi ? ' hi' : ''}"><span class="cluster k3">HEX1HEX2HEX3</span><h2>Three models</h2><p>Gemini Agent, Dots and Muse</p><small>Rank 1, 2 and 3</small></div></div>`;
export const SCENES = {
  title: `<div class="mid"><span class="big-logo">LOGO</span><h1>Honeycomb</h1><p>Task walkthrough</p></div>`,
  types: CARDS(), 'types-two': CARDS('two'), 'types-three': CARDS('three'),
  'same-prompt': '<div class="heroic">HERO</div>', turns: ['turns', {}, 'The first prompt and up to four follow-ups, for each model', 2],
  neon: ['gemini', { mode: 'task' }, 'In your task: Neon selected (1) and Task on (2)', 2.15],
  'neon-shot': ['gemini', { mode: 'task', shot: true, marks: false }, 'The selection screenshot: Neon and Task on, with the address bar', 2.15],
  'acc-main': ['accounts', { hi: 'main' }, '', 2], 'acc-backup': ['accounts', { hi: 'backup' }, '', 2], 'acc-own': ['accounts', { hi: 'own' }, '', 2], 'acc-money': ['accounts', { hi: 'money' }, '', 2],
  'sc-all': ['scenario', {}, '', 1.55],
  /* The page is long: the last number is where it is scrolled to. */
  'sc-goal': ['scenario', { hi: 'goal' }, '', 2.5, 0], 'sc-prompt': ['scenario', { hi: 'prompt' }, '', 2.5, 0], 'sc-follow': ['scenario', { hi: 'follow' }, '', 2.5, 0],
  'sc-files': ['scenario', { hi: 'attach artifacts' }, '', 2.5, 0.55], 'sc-rubric': ['scenario', { hi: 'rubric' }, '', 2.5, 0.75], 'sc-trace': ['scenario', { hi: 'trace' }, '', 2.5, 1],
  'chat-first': ['chat', { upTo: 2 }, '', 2], 'chat-prompt': ['chat', { upTo: 2, hi: 0 }, '', 2], 'chat-all': ['chat', {}, '', 1.55], 'chat-shot': ['chat', { whole: true }, 'The conversation screenshot: your messages, the replies, Neon and Task on', 1.42]
};
/* The screenshots a contributor would upload, drawn small for the task's upload fields: [drawing, options, its width]. */
export const THUMBS = { gemini: ['gemini', { mode: 'task', marks: false }, 480], chat: ['chat', {}, 380], gpt: ['gpt', { marks: false }, 480] };
/* covers: [[width, height, words], …], painted beside the scenes as cover-<width>x<height>.png
   thumbs: [[name, width, height], …], as thumb-<name>-<width>x<height>.png */
export async function drawScenes(out, covers, thumbs) {
  const { chromium } = createRequire(import.meta.url)('playwright');
  mkdirSync(out, { recursive: true });
  const data = JSON.stringify({ site: { links: {}, clips: {}, shots: {} }, lang: { en: { ui, scenario } } }).replace(/</g, '\\u003c');
  const page = `<!DOCTYPE html><html lang="en" data-theme="light"><meta charset="utf-8"><style>${read('src/styles.css')}
    body { width: 1600px; height: 900px; overflow: hidden; background: #FFFBF1 radial-gradient(900px 600px at 80% 0, #FFF1C9, transparent); display: grid; place-items: center; }
    .mid { text-align: center; } .mid h1 { font-size: 120px; } .mid p { font-size: 46px; color: #736749; margin-top: 8px; } .big-logo svg { width: 190px; height: 190px; }
    .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 44px; width: 1360px; } .tcard { background: #fff; border: 2px solid #EFE7D3; border-radius: 40px; padding: 56px 40px; text-align: center; display: grid; justify-items: center; gap: 14px; } .tcard h2 { font-size: 56px; } .tcard p { font-size: 34px; } .tcard small { font-size: 28px; color: #736749; } .tcard .cluster { zoom: 2.2; margin-bottom: 6px; } .tcard.hi { box-shadow: 0 0 0 7px #F5A800; opacity: 1; } .tcard.lo { opacity: .34; } .heroic { width: 1120px; } .heroic .hv-bee { display: none; }
    .scene { width: 1380px; display: grid; gap: 26px; justify-items: center; } .scene > .z { width: 100%; } .scene.long { align-self: start; width: 1440px; } .scene > p { font-size: 32px; font-weight: 650; background: #FFE7A8; padding: 9px 28px; border-radius: 99px; color: #1E190F; } .sc-f { padding: 4px 10px; } .sc .tp-b { padding: 8px 16px 10px; } .mw { box-shadow: 0 30px 70px rgba(72, 50, 0, .14); } *, *::before, *::after { animation: none !important; transition: none !important; }
  </style><body><script type="application/json" id="hub-data">${data}</script><script>${read('src/core.js')}\n${read('src/art.js')}\n${read('src/mocks.js')}</script></body></html>`;
  const file = join(out, 'scene.html'); writeFileSync(file, page);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  await p.goto('file://' + file);
  for (const [id, s] of Object.entries(SCENES)) {
    await p.evaluate((x) => {
      const A = window.HC.art;
      document.body.innerHTML = typeof x === 'string' ? x.replace('LOGO', A.logo()).replace('HERO', () => A.hero().replace('class="hero-art"', 'class="hero-art three on drop"')).replace(/HEX(\d)/g, (m, n) => A.hex(n))
        : `<div class="scene${x[4] === undefined ? '' : ' long'}"><div class="z" style="zoom:${x[3]}">${window.HC.mock(x[0], x[1])}</div>${x[2] ? `<p>${x[2]}</p>` : ''}</div>`;
      const el = document.querySelector('.scene.long');
      if (el) { const over = el.offsetHeight + 80 - 900; el.style.marginTop = (40 - over * x[4]) + 'px'; }
    }, s);
    await p.screenshot({ path: join(out, id + '.png') });
  }
  for (const [w, h, words] of covers || []) {
    await p.setViewportSize({ width: w, height: h });
    await p.evaluate(([x, big]) => { document.body.innerHTML = `<div style="position:fixed;inset:0;display:grid;place-items:center;text-align:center;background:#F4EBD3;color:#736749;font:${big ? '600 34px' : '600 25px'}/1.3 Inter,sans-serif;padding:0 14px">${x}</div>`; }, [words, h > 200]);
    await p.screenshot({ path: join(out, `cover-${w}x${h}.png`) });
  }
  for (const [name, w, h] of thumbs || []) {
    await p.setViewportSize({ width: w, height: h });
    await p.evaluate(([[kind, o, wide], W, H]) => { const z = W / wide; document.body.innerHTML = `<style>.thumb .mw { height: ${H / z}px; border: 0; border-radius: 0; box-shadow: none; } .thumb .mw-in { height: calc(100% - 37px); min-height: 0; } .thumb .gpt .mw-in { display: grid; align-content: center; } .thumb .ch .mw-in { align-content: start; }</style><div class="thumb" style="position:fixed;inset:0;background:#fff;overflow:hidden"><div style="zoom:${z};width:${wide}px">${window.HC.mock(kind, o)}</div></div>`; }, [THUMBS[name], w, h]);
    await p.screenshot({ path: join(out, `thumb-${name}-${w}x${h}.png`) });
  }
  await b.close();
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const out = process.argv[2] || join(tmpdir(), 'honeycomb-scenes'); await drawScenes(out); console.log('scenes in ' + out); }
