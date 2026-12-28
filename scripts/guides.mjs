// Films the guide clips (needs ffmpeg and Playwright). They are the hub's own drawings in motion, so the hub and its clips match:
//   node scripts/guides.mjs [clip ids…]
//   node scripts/guides.mjs --words en --out /some/folder [clip ids…]     with the subtitles in the picture, to send around
// What each one says, and for how long, is in content/clips.mjs → GUIDES. The scenes are below.
import { spawn } from 'node:child_process';
import { readFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { createRequire } from 'node:module';
import { GUIDES, FPS, lengthOf, secondsOf } from '../content/clips.mjs';
import scenario from '../content/en/scenario.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), read = (p) => readFileSync(join(ROOT, p), 'utf8'), LANGS = ['en', 'de', 'ko'];
const args = process.argv.slice(2), opt = (k) => { const i = args.indexOf('--' + k); return i < 0 ? '' : args.splice(i, 2)[1]; }, words = opt('words'), out = opt('out'), films = GUIDES.filter((g) => !args.length || args.includes(g.id));
const ui = (await import(`../content/${words || 'en'}/ui.mjs`)).default; if (!words) ui.gpt.none = ''; /* then the only words in the picture are the apps' own */

/* ---------- the scenes, played in the page ----------
   draw(k): the drawing k seconds into the scene. point: where the pointer is, [second, element, 'field' for the message box or
   'out']; between two of them it glides. tap: when it clicks. ring: a honey ring around an element, [element, from, to]. shot: when the screenshot is taken. */
const SCENES = (PROMPT) => {
  const M = window.HC.mock, COMMAND = '/shoppingresearch', GO = '.gp-go', gpt = (now) => M('gpt', { now }), typed = (k, from, each) => COMMAND.slice(0, Math.max(0, Math.floor((k - from) / each)));
  const chat = (said, model, more) => gpt(Object.assign({ said, model }, more)), me = ['me', COMMAND], chip = [me, ['form']], text = [me, ['text']];
  const ask = (said, model) => ({ draw: (k) => chat(said, model, k >= 0.9 ? { typed: PROMPT } : {}), point: [[0, 'out'], [0.7, 'field'], [3, 'field'], [4, GO]], tap: 4.6, ring: k0(0.95, 3.4) }), k0 = (a, b) => ['.gp-box', a, b];
  const mode = (on, n) => ({ draw: (k) => M('runmode', { on: k >= 2.6 ? on : 0 }), point: [[0, 'out'], [0.7, 'out'], [2.2, `.rm-r:nth-child(${n}) .rm-o u`]], tap: 2.55, ring: [`.rm-r:nth-child(${n}) .rm-o`, 2.7, 9] });
  return {
    new: { draw: () => gpt({ hello: 1, model: 'Instant' }), point: [[0, 'out'], [0.7, 'out'], [2, 'field']], tap: 2.3 },
    command: { draw: (k) => gpt({ hello: 1, typed: typed(k, 0.3, 0.115), model: 'Instant' }), point: [[0, 'field'], [2.6, 'field'], [3.5, GO]], tap: 3.8 },
    chip: { draw: (k) => chat(k < 1 ? [me, ['wait']] : chip, 'Instant'), point: [[0, GO], [1.2, GO], [2.4, 'out']], ring: ['.gp-chip', 1.7, 6] },
    'chip-shot': { draw: () => chat(chip, 'Instant'), shot: 0.9 },
    'chip-prompt': Object.assign(ask(chip, 'Instant'), { point: [[0, 'out'], [0.7, 'field'], [3.6, 'field'], [4.6, GO]], tap: 5.2, dim: '.gp-f' }),
    'chip-active': { draw: (k) => chat([['me', PROMPT], k < 1 ? ['wait'] : ['found', 'Blender shopping research']], 'Instant'), point: [[0, GO], [0.8, GO], [2, 'out']], ring: ['.gp-chip', 1.6, 6] },
    text: { draw: (k) => chat(k < 1 ? [me, ['wait']] : text, 'Instant'), point: [[0, GO], [1.2, GO], [2.4, 'out']], ring: ['.gp-none', 1.7, 6] },
    model: { draw: (k) => chat(text, k >= 4.2 ? 'Astra 6.3' : 'Instant', { menu: k >= 1.9 && k < 4.2 }), point: [[0, 'out'], [0.3, 'out'], [1.4, '.gp-m'], [2.4, '.gp-m'], [3.4, '.gp-menu b, .gp-m'], [6, '.gp-m']], tap: [1.75, 3.95], ring: ['.gp-m', 4.5, 6] },
    'text-shot': { draw: () => chat(text, 'Astra 6.3'), shot: 0.9 },
    'text-prompt': ask(text, 'Astra 6.3'),
    'text-reply': { draw: (k) => chat([['me', PROMPT], k < 1 ? ['wait'] : ['reply']], 'Astra 6.3'), point: [[0, GO], [0.8, GO], [2, 'out']], ring: ['.gp-m', 1.8, 6] },
    'mode-chip': mode(1, 1), 'mode-regular': mode(2, 2)
  };
};
/* One picture: the drawing at that moment, then the pointer, the ring and the screenshot's frame over it. */
const PLAY = () => {
  const S = window.SCENES, stage = document.getElementById('stage'), over = document.getElementById('over'), I = window.HC.icon, ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x < 0.5 ? 2 * x * x : 1 - ((2 - 2 * x) ** 2) / 2), pop = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.2 * ((x - 1) ** 3) + 1.2 * ((x - 1) ** 2));
  over.innerHTML = `<i class="f-ring"></i><i class="f-tap"></i><i class="f-hand">${I('pointer', 58)}</i><i class="f-cam"></i><i class="f-flash"></i><b class="f-pic">${I('camera', 54)}</b>`;
  const el = (c) => over.querySelector(c), ring = el('.f-ring'), tap = el('.f-tap'), hand = el('.f-hand'), cam = el('.f-cam'), flash = el('.f-flash'), pic = el('.f-pic');
  let was = '', since = 0; /* t runs through the whole film, k starts again with every scene */
  const box = (q) => { const r = stage.querySelector(q); return r && r.getBoundingClientRect(); }, spot = (q) => { const r = box(q === 'field' ? '.gp-box' : q); return q === 'out' || !r ? [1660, 860] : q === 'field' ? [r.left + r.width * 0.5, r.bottom - 48] : [r.left + r.width / 2, r.top + r.height / 2]; };
  window.picture = (name, k, t) => {
    const s = S[name], html = s.draw(k);
    if (html !== was) { const parts = () => [...stage.querySelectorAll('.gp-me, .gp-card, .gp-ai, .gp-wait, .gp-menu')], same = (x) => x.classList[0] + x.textContent, before = parts().map(same); stage.innerHTML = html; since = t; was = html; parts().forEach((x) => { if (before.indexOf(same(x)) < 0) x.classList.add('in'); }); const c = stage.querySelector('.gp-c'); if (c) c.scrollTop = c.scrollHeight; /* a long chat shows its end */ }
    const a = ease((t - since) / 0.35); stage.querySelectorAll('.in').forEach((x) => { x.style.opacity = a; x.style.transform = `translateY(${(1 - a) * 9}px)`; });
    if (s.dim) stage.querySelectorAll(s.dim).forEach((x) => { x.style.opacity = 1 - 0.55 * ease((k - 0.2) / 0.5); });
    const p = s.point; hand.style.opacity = p ? 1 : 0;
    if (p) { let i = 0; while (i < p.length - 1 && k >= p[i + 1][0]) i++; const from = spot(p[i][1]), to = p[i + 1] ? spot(p[i + 1][1]) : from, e = p[i + 1] ? ease((k - p[i][0]) / (p[i + 1][0] - p[i][0])) : 0, x = from[0] + (to[0] - from[0]) * e, y = from[1] + (to[1] - from[1]) * e; const hit = [].concat(s.tap || []).filter((q) => k >= q && k < q + 0.6)[0], d = hit === undefined ? 1 : (k - hit) / 0.6; hand.style.transform = `translate(${x - 10}px, ${y - 6}px) scale(${hit === undefined ? 1 : 1 - 0.18 * Math.sin(Math.min(1, d * 2.4) * Math.PI)})`; tap.style.opacity = hit === undefined ? 0 : (1 - d) * 0.85; tap.style.transform = `translate(${x}px, ${y}px) scale(${0.25 + d * 1.1})`; } else tap.style.opacity = 0;
    const r = s.ring && k >= s.ring[1] && k < s.ring[2] ? box(s.ring[0]) : null; ring.style.opacity = r ? 1 : 0;
    if (r) { const n = pop((k - s.ring[1]) / 0.4), g = 9 + 5 * (0.5 + 0.5 * Math.cos((k - s.ring[1]) * 4.4)) + (1 - n) * 60; Object.assign(ring.style, { left: r.left - g + 'px', top: r.top - g + 'px', width: r.width + 2 * g + 'px', height: r.height + 2 * g + 'px', opacity: Math.min(1, n) }); }
    const c = s.shot === undefined ? -1 : k - s.shot, w = stage.firstElementChild.getBoundingClientRect(), f = pop((k - 0.15) / 0.5) * 20; cam.style.opacity = s.shot === undefined ? 0 : ease((k - 0.1) / 0.3); Object.assign(cam.style, { left: w.left + 34 - f + 'px', top: w.top + 34 - f + 'px', width: w.width - 68 + 2 * f + 'px', height: w.height - 68 + 2 * f + 'px' });
    flash.style.opacity = c < 0 || c > 0.5 ? 0 : 0.8 * (1 - c / 0.5); pic.style.opacity = c < 0 ? 0 : 1; pic.style.transform = `translate(${w.left + 62}px, ${w.top + 112}px) scale(${pop(c / 0.35)})`;
  };
};

const page = `<!DOCTYPE html><html lang="${words || 'en'}" data-theme="light"><meta charset="utf-8"><style>${read('src/styles.css')}
  body { width: 1600px; height: 900px; overflow: hidden; background: #FFFBF1 radial-gradient(900px 600px at 80% 0, #FFF1C9, transparent); }
  #stage { position: absolute; left: 0; right: 0; top: 0; height: ${words ? 774 : 900}px; display: grid; place-items: center; } #stage > .mw { zoom: ${words ? 2.2 : 2.62}; width: 562px; box-shadow: 0 11px 26px rgba(72, 50, 0, .15); } #stage > .sr .mw-in { height: 295px; } #stage .gp-c { overflow: hidden; } #stage .gp-c > * { flex: none; }${words ? '' : ' .gp-none { justify-content: center; min-width: 66px; padding-inline: 8px; } .gp-none svg { width: 16px; height: 18px; }'} #stage .gp-ask, #stage .gp-in { line-height: 1.32; } #stage > .rm { width: 572px; } #stage > .rm .tp-h b { font-size: 16px; } #stage > .rm .tp-b { gap: 14px; padding: 18px 20px 22px; }
  *, *::before, *::after { animation: none !important; transition: none !important; } #over i, #over b { position: fixed; left: 0; top: 0; pointer-events: none; font-style: normal; } .f-ring { border: 7px solid #F5A800; border-radius: 34px; box-shadow: 0 0 0 6px rgba(245, 168, 0, .24); } .f-hand { transform-origin: 8px 6px; color: #1E190F; filter: drop-shadow(0 5px 8px rgba(40, 28, 0, .34)); } .f-hand svg { display: block; stroke-width: 1.5; } .f-tap { width: 110px; height: 110px; margin: -55px 0 0 -55px; border-radius: 50%; border: 9px solid #F5A800; } .f-flash { right: 0; bottom: 0; background: #fff; }
  .f-cam { --l: 13px; --a: 78px; --c: linear-gradient(#F5A800 0 0); background: var(--c) 0 0 / var(--a) var(--l), var(--c) 0 0 / var(--l) var(--a), var(--c) 100% 0 / var(--a) var(--l), var(--c) 100% 0 / var(--l) var(--a), var(--c) 0 100% / var(--a) var(--l), var(--c) 0 100% / var(--l) var(--a), var(--c) 100% 100% / var(--a) var(--l), var(--c) 100% 100% / var(--l) var(--a); background-repeat: no-repeat; } .f-pic { display: grid; place-items: center; width: 104px; height: 104px; border-radius: 50%; background: #F5A800; color: #1E1500; box-shadow: 0 9px 24px rgba(72, 50, 0, .3); }
  #say { position: absolute; left: 0; right: 0; bottom: 0; height: 126px; padding: 0 130px 16px; display: grid; place-items: center; text-align: center; font-size: 39px; line-height: 1.24; font-weight: 650; color: #1E190F; text-wrap: balance; } .title { display: grid; justify-items: center; gap: 26px; text-align: center; } .title svg { width: 150px; height: 150px; } .title h1 { font-size: 88px; max-width: 1300px; } .title p { font-size: 40px; color: #736749; }
</style><body><div id="stage"></div><div id="over"></div>${words ? '<p id="say"></p>' : ''}<script type="application/json" id="hub-data">${JSON.stringify({ site: { links: {}, clips: {}, shots: {} }, lang: { en: { ui, scenario } } }).replace(/</g, '\\u003c')}</script><script>${read('src/core.js')}\n${read('src/art.js')}\n${read('src/mocks.js')}</script></body></html>`;

const { chromium } = createRequire(import.meta.url)('playwright'), tmp = mkdtempSync(join(tmpdir(), 'honeycomb-guides-')), file = join(tmp, 'page.html'); writeFileSync(file, page);
const folder = out || join(ROOT, 'media/clips'); mkdirSync(folder, { recursive: true }); if (!out) mkdirSync(join(ROOT, 'media/posters'), { recursive: true });
const titles = words ? (await import(`../content/${words}/clips.mjs`)).default : {}, b = await chromium.launch();
const run = (list) => new Promise((ok, no) => { const p = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...list]); let e = ''; p.stderr.on('data', (d) => { e += d; }); p.on('close', (c) => (c ? no(new Error(e)) : ok())); run.pipe = p.stdin; });
await Promise.all(films.map(async (g) => {
  const p = await b.newPage({ viewport: { width: 1600, height: 900 } }); await p.goto('file://' + file); await p.evaluate(`window.SCENES = (${SCENES})(${JSON.stringify(scenario.prompt)}); (${PLAY})();`);
  const to = join(folder, `${g.id}${words ? '-' + words : ''}.mp4`), done = run(['-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-g', String(FPS * 5), '-movflags', '+faststart', '-map_metadata', '-1', '-an', to]), sink = run.pipe;
  const put = (png) => new Promise((ok) => { if (sink.write(png)) ok(); else sink.once('drain', ok); }), shoot = () => p.screenshot({ type: 'png' });
  if (words) { await p.evaluate((t) => { document.getElementById('over').hidden = true; document.getElementById('stage').innerHTML = `<div class="title">${window.HC.art.logo()}<h1></h1><p>Honeycomb Hub</p></div>`; document.querySelector('.title h1').textContent = t; }, titles[g.id].title); const png = await shoot(); for (let i = 0; i < FPS * 2; i++) await put(png); await p.evaluate(() => { document.getElementById('over').hidden = false; }); }
  let last = null, key = '', at = 0;
  for (const [i, part] of g.parts.entries()) {
    if (words) await p.evaluate((t) => { document.getElementById('say').textContent = t; }, part[2 + LANGS.indexOf(words)]);
    for (let f = 0; f < Math.round(lengthOf(part) * FPS); f++) { const now = await p.evaluate(([n, k, t]) => { window.picture(n, k, t); return document.getElementById('stage').innerHTML + document.getElementById('over').innerHTML; }, [part[1], f / FPS, at + f / FPS]); if (i + now !== key) { last = await shoot(); key = i + now; } await put(last); }
    at += lengthOf(part);
  }
  sink.end(); await done; await p.close();
  if (!out) await run(['-ss', String(g.poster), '-i', to, '-frames:v', '1', '-update', '1', '-vf', 'scale=960:-2', '-c:v', 'libwebp', '-quality', '82', join(ROOT, 'media/posters', g.id + '.webp')]);
  console.log(g.id, secondsOf(g) + ' s');
}));
await b.close(); rmSync(tmp, { recursive: true, force: true });
