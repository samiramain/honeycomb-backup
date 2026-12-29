// The hub's drawings in motion: a pointer that glides and clicks, menus that open, a ring around what counts, a screenshot being
// taken. The guide clips are filmed with it from beginning to end (scripts/guides.mjs), and the walkthrough uses it wherever the
// recording shows a real account or chat (scripts/clips.mjs, pictures called 'film:<scene>').
import { readFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { createRequire } from 'node:module';
import { FPS } from '../content/clips.mjs';
import scenario from '../content/en/scenario.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), read = (p) => readFileSync(join(ROOT, p), 'utf8');

/* ---------- the scenes, played in the page ----------
   len: how many seconds the scene is made for; in a longer or shorter part it plays slower or faster. draw(k): the drawing k
   seconds into the scene. point: where the pointer is, [second, element, 'field' for the message box or 'out']; between two of
   them it glides. tap: when it clicks. ring: a ring around an element, [element, from, to, 'bad' for red]. shot: when the
   screenshot is taken. dim: what steps back. long: the drawing is taller than the picture, so it moves to what is lit. label: words
   under the drawing (walkthrough only: a guide clip fits every language). */
const SCENES = (PROMPT, FILE) => {
  const M = window.HC.mock, COMMAND = '/shoppingresearch', GO = '.gp-go', gpt = (now) => M('gpt', { now: Object.assign({ side: true }, now) }), typed = (k, from, each) => COMMAND.slice(0, Math.max(0, Math.floor((k - from) / each)));
  const chat = (said, model, more) => gpt(Object.assign({ said, model }, more)), me = ['me', COMMAND], chip = [me, ['form', 'Active']], text = [me, ['text']], ask = ['me', PROMPT, FILE], found = [ask, ['found', 'Shopping Research']], reply = [ask, ['reply']];
  /* Choosing Astra: the model's name, the line with the arrow, Astra in the list. The same three clicks everywhere. */
  const pick = (base, from) => ({ len: 6, draw: (k) => base(k >= 4.35 ? 'astra' : from, { menu: k < 1.75 || k >= 4.35 ? '' : k < 2.95 ? 'effort' : 'list', mark: k >= 4.6 ? 'good' : '' }), point: [[0, 'out'], [0.2, 'out'], [1.3, '.gp-m'], [1.9, '.gp-m'], [2.5, '.gp-pop b'], [3.1, '.gp-pop b, .gp-menu .on'], [3.8, '.gp-menu .on'], [4.5, '.gp-menu .on, .gp-m'], [6, '.gp-m']], tap: [1.55, 2.7, 4.1], ring: ['.gp-m', 4.7, 6.1] });
  const send = (base) => ({ len: 5.4, draw: (k) => base(k >= 0.9 ? { typed: PROMPT, file: FILE } : {}), point: [[0, 'out'], [0.7, 'field'], [3, 'field'], [4, GO]], tap: 4.6, ring: ['.gp-box', 0.95, 3.4], dim: '.gp-f' });
  const mode = (on, n) => ({ len: 6, draw: (k) => M('runmode', { on: k >= 2.6 ? on : 0 }), point: [[0, 'out'], [0.7, 'out'], [2.2, `.rm-r:nth-child(${n}) .rm-o u`]], tap: 2.55, ring: [`.rm-r:nth-child(${n}) .rm-o`, 2.7, 9] });
  const hello = (model, more) => gpt(Object.assign({ hello: 1, model }, more)), wrong = (said) => ({ len: 5, draw: (k) => chat(said, 'instant', { mark: k >= 0.8 ? 'bad' : '' }), point: [[0, 'out'], [0.4, 'out'], [1.6, '.gp-m'], [4, '.gp-m']], ring: ['.gp-m', 0.9, 9, 'bad'] });
  const pay = (k, open) => `<div class="mock pw">${chat(found, 'astra')}${open ? `<div class="mw pw-o" style="opacity:${open}"><div class="mw-bar"><i></i><i></i><i></i><span class="mw-url">${window.HC.icon('lock', 11)}<em>app.outlier.ai</em></span><b class="pw-x">${window.HC.icon('x', 15)}</b></div><div class="mw-in"><s style="width:44%"></s><s style="width:78%"></s><span class="py-r"><small>Pay rate</small><b>00.00</b></span><s style="width:62%"></s></div></div>` : ''}</div>`;
  const fresh = (k) => (k < 1.35 ? chat(text, 'astra') : hello('old'));
  const gem = (now) => M('gemini', { mode: 'task', marks: false, now }), talk = (o) => M('chat', Object.assign({ upTo: 2 }, o)), page = (hi) => ({ draw: () => M('scenario', { hi }), long: true }), logins = (hi) => ({ draw: () => M('accounts', { hi, marks: false }) });
  const task = () => `<div class="f-task">${M('taskbar', { marks: false })}<div><b></b><s style="width:46%"></s><hr><s style="width:92%"></s><s style="width:84%"></s><s style="width:88%"></s><s style="width:38%"></s><i></i><s style="width:73%"></s></div></div>`;
  const card = (html) => `<div class="f-card">${html}</div>`, logo = window.HC.art.logo();
  return {
    title: { draw: () => card(`<span class="c-logo">${logo}</span><h1>Honeycomb</h1><p>One task from start to finish, with two models</p>`) },
    /* Gemini: Task first, then Neon */
    'gem-new': { len: 3, draw: () => gem({ model: 'Flash' }), point: [[0, 'out'], [0.4, 'out'], [1.7, '.gm-side .on'], [3, '.gm-side .on']], tap: 2, ring: ['.gm-side .on', 0.9, 9] },
    neon: { len: 5, draw: (k) => gem({ model: k >= 3.6 ? 'Neon' : 'Flash', task: k >= 1.3, menu: k >= 2.4 && k < 3.6 }), point: [[0, 'out'], [0.2, 'out'], [1, '.gm-mode span:last-child'], [1.4, '.gm-mode span:last-child'], [2.1, '.gm-model'], [2.6, '.gm-model'], [3.2, '.gm-pick .on, .gm-model'], [5, '.gm-pick .on, .gm-model']], tap: [1.15, 2.25, 3.4], ring: ['.gm-model', 3.8, 9] },
    'neon-ok': { len: 4, draw: () => gem({ model: 'Neon', task: 1 }), ring: ['.gm-model', 0.5, 9] },
    'neon-shot': { len: 4, draw: () => gem({ model: 'Neon', task: 1 }), shot: 0.9 },
    'gem-prompt': { len: 4.6, draw: (k) => gem(Object.assign({ model: 'Neon', task: 1 }, k >= 0.8 ? { typed: PROMPT, file: FILE } : {})), point: [[0, 'out'], [0.6, '.gm-box'], [2.6, '.gm-box'], [3.4, '.gm-go']], tap: 3.8, ring: ['.gm-box', 0.9, 3] },
    'gem-file': { len: 3.4, draw: () => gem({ model: 'Neon', task: 1, typed: PROMPT, file: FILE }), ring: ['.gm-box .gp-file', 0.3, 9] },
    'gem-answer': { len: 4, draw: (k) => talk({ upTo: k < 1.2 ? 1 : 2, wait: k < 1.2 }), ring: ['.ch-m.ai', 1.7, 9] },
    'gem-shot': { len: 5, draw: () => talk({}), shot: 1 },
    'gem-both': { len: 4, draw: () => talk({ hi: 0 }), ring: ['.ch-m.me', 0.3, 9] },
    /* the pages with logins and a scenario: drawn, with made-up data */
    'acc-all': logins(''), 'acc-main': logins('main'), 'acc-backup': logins('backup'), 'acc-help': { draw: () => card(`<span class="c-ic">${window.HC.icon('users', 88)}</span><h1>No Neon in either account?</h1><p>Tell a QM. They will find a solution for you.</p>`) },
    'sc-all': page(''), 'sc-goal': page('goal'), 'sc-prompt': page('prompt'), 'sc-files': page('attach artifacts'), 'sc-english': page('english'), 'sc-trace': page('trace'),
    new: { len: 3, draw: () => hello('old'), point: [[0, 'out'], [0.7, 'out'], [2, 'field']], tap: 2.3 },
    pick: pick((model, x) => hello(model, x), 'old'),
    effort: { len: 3, draw: (k) => hello('astra', { menu: k >= 0.5 ? 'effort' : '' }), point: [[0, '.gp-m'], [0.6, '.gp-m'], [1.4, '.gp-pop u i, .gp-m']], tap: 0.3, ring: ['.gp-pop', 1, 9] },
    command: { len: 4.4, draw: (k) => hello('astra', { typed: typed(k, 0.3, 0.115) }), point: [[0, 'field'], [2.6, 'field'], [3.5, GO]], tap: 3.8 },
    side: { len: 3, draw: () => hello('astra', { typed: COMMAND }), ring: ['.gp-s', 0.3, 9] },
    chip: { len: 6, draw: (k) => chat(k < 1 ? [me, ['wait']] : chip, 'astra'), point: [[0, GO], [1.2, GO], [2.4, 'out']], ring: ['.gp-chip', 1.7, 9] },
    ready: { len: 4, draw: () => chat(chip, 'astra', { mark: 'good' }), ring: ['.gp-m', 0.2, 9] },
    'chip-see': { len: 5, draw: () => chat(chip, 'astra'), ring: ['.gp-chip', 0.5, 9] },
    check: { len: 2.8, draw: () => chat(chip, 'astra', { mark: 'good' }), ring: ['.gp-m', 0, 9], label: 'New: check the model, too. It has to be 6.3 Astra.' },
    instant: wrong(chip), again: pick((model, x) => chat(chip, model, x), 'instant'),
    shot: { len: 4, draw: () => chat(chip, 'astra', { mark: 'good' }), shot: 0.9 },
    prompt: Object.assign(send((x) => chat(chip, 'astra', x)), { len: 6, point: [[0, 'out'], [0.7, 'field'], [3.6, 'field'], [4.6, GO]], tap: 5.2 }),
    answer: { len: 4.6, draw: (k) => chat(k < 1 ? [ask, ['wait']] : found, 'astra'), point: [[0, GO], [0.8, GO], [2, 'out']], ring: ['.gp-chip', 1.6, 9] },
    shot2: { len: 4, draw: () => chat(found, 'astra', { mark: 'good' }), shot: 0.9 },
    text: { len: 6, draw: (k) => chat(k < 1 ? [me, ['wait']] : text, 'astra'), point: [[0, GO], [1.2, GO], [2.4, 'out']], ring: ['.gp-none', 1.7, 9] },
    'text-ready': { len: 4, draw: () => chat(text, 'astra', { mark: 'good' }), ring: ['.gp-m', 0.2, 9] },
    'text-instant': wrong(text), 'text-again': pick((model, x) => chat(text, model, x), 'instant'),
    'text-same': { len: 3, draw: () => chat(text, 'instant') },
    'text-shot': { len: 4, draw: () => chat(text, 'astra', { mark: 'good' }), shot: 0.9 },
    'text-prompt': send((x) => chat(text, 'astra', x)),
    'text-reply': { len: 4.2, draw: (k) => chat(k < 1 ? [ask, ['wait']] : reply, 'astra'), point: [[0, GO], [0.8, GO], [2, 'out']], ring: ['.gp-m', 1.8, 9] },
    fresh: { len: 3, draw: fresh, point: [[0, 'out'], [0.2, 'out'], [0.9, '.gp-s .on'], [2, '.gp-s .on']], tap: 1.1, ring: ['.gp-s .on', 0.2, 1.4] },
    'fresh-prompt': send((x) => hello('astra', x)),
    versus: { len: 5.4, draw: () => M('chips', {}), ring: ['.cp.ok .gp-m', 2.6, 9] },
    'mode-chip': mode(1, 1), 'mode-regular': mode(2, 2),
    /* where the Share link is */
    'link-gpt': { len: 4, draw: () => M('sharelink', { who: 'gpt', marks: false }).replace(/<p class="sl-ok[\s\S]*?<\/p>/, ''), point: [[0, 'out'], [0.6, 'out'], [2, '.rs-b svg']], ring: ['.rs-b', 1.5, 9] },
    'link-gpt-ok': { len: 4.4, draw: (k) => { const h = M('sharelink', { who: 'gpt', marks: false }); return k < 0.7 ? h.replace(/<p class="sl-ok[\s\S]*?<\/p>/, '') : h; }, point: [[0, '.rs-b svg'], [1.2, '.rs-b svg'], [2.4, 'out']], tap: 0.4, ring: ['.sl-ok', 1, 9] },
    'link-gemini': { len: 3, draw: () => M('sharelink', { who: 'gemini', marks: false }).replace(/<div class="sl-r">[\s\S]*?<\/div><\/div>(?=<div class="gp-c">)/, '<div class="sl-r"></div>'), point: [[0, 'out'], [0.4, 'out'], [1.5, '.rs-b svg']], tap: 2.4, ring: ['.rs-b', 1.1, 9] },
    'link-gemini-ok': { len: 3.4, draw: (k) => { const h = M('sharelink', { who: 'gemini', marks: false }); return k < 1.5 ? h.replace(/<div class="sl-d"[\s\S]*?<\/div>/, '') : h; }, point: [[0, '.rs-b svg'], [0.8, '.shl .rs-m .on b'], [1.7, '.shl .rs-m .on b'], [2.5, '.sl-d i']], tap: [1.1, 2.7], ring: ['.sl-d i', 2.2, 9] },
    /* the bar at the top of a task */
    bar: { len: 5, draw: task, ring: ['.tb-c:nth-child(2)', 0.8, 9] },
    'bar-pause': { len: 5, draw: task, point: [[0, 'out'], [0.4, 'out'], [2, '.tb-p']], ring: ['.tb-p', 1.4, 9], tap: [3.9] },
    done: { len: 4, draw: () => card(`<span class="c-ic">${window.HC.icon('tick', 84)}</span><h1>All steps complete!</h1><p>Click the button below to submit your task.</p><u>Submit task</u>`), point: [[0, 'out'], [0.6, 'out'], [2, '.f-card u']], tap: 2.6 },
    /* the pay rate: a window of Outlier lies over the chat, then it is closed */
    'pay-see': { len: 5, draw: (k) => pay(k, 1), ring: ['.py-r', 0.7, 9, 'bad'] },
    'pay-close': { len: 5, draw: (k) => pay(k, k < 2.6 ? 1 : k < 3 ? 1 - (k - 2.6) / 0.4 : 0), point: [[0, 'out'], [0.6, 'out'], [2, '.pw-x'], [3.4, '.pw-x']], tap: 2.3 },
    'pay-shot': { len: 4.4, draw: (k) => pay(k, 0), shot: 1.1 },
    'pay-check': { len: 5, draw: () => M('payrate', {}), ring: ['.shr-c.yes .py', 2.2, 9] }
  };
};
/* One picture: the drawing at that moment, or a page of the recording under its covers, then the pointer, the ring and the
   screenshot's frame over it. */
const PLAY = () => {
  const S = window.SCENES, V = window.VIEWS, stage = document.getElementById('stage'), over = document.getElementById('over'), tag = document.getElementById('tag'), photo = document.getElementById('photo'), lens = photo.firstElementChild, over2 = photo.lastElementChild;
  const I = window.HC.icon, ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x < 0.5 ? 2 * x * x : 1 - ((2 - 2 * x) ** 2) / 2), pop = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.2 * ((x - 1) ** 3) + 1.2 * ((x - 1) ** 2)), mix = (a, b, e) => a.map((x, i) => x + (b[i] - x) * e);
  over.innerHTML = `<i class="f-ring"></i><i class="f-tap"></i><i class="f-hand">${I('pointer', 58)}</i><i class="f-cam"></i><i class="f-flash"></i><b class="f-pic">${I('camera', 54)}</b>`;
  const el = (c) => over.querySelector(c), ring = el('.f-ring'), tap = el('.f-tap'), hand = el('.f-hand'), cam = el('.f-cam'), flash = el('.f-flash'), pic = el('.f-pic');
  const NEW = '.gp-me, .gp-card, .gp-ai, .gp-wait, .gp-menu, .gp-pop, .gm-pick, .ch-m, .sl-ok, .sl-d, .shl .rs-m'; let was = '', since = 0, name0 = '', at0 = 0, off = 0, off0 = 0, box0 = null, box1 = null, spot0 = null, spot1 = null; /* t runs through the whole film, k starts again with every scene */
  /* 'a, b': the first of them that is there right now */
  const find = (q) => q.split(', ').map((x) => stage.querySelector(x)).filter(Boolean)[0], box = (q) => { const r = find(q); return r && r.getBoundingClientRect(); };
  const spot = (q) => { const r = box(q === 'field' ? '.gp-box' : q); return q === 'out' || !r ? [1660, 860] : q === 'field' ? [r.left + r.width * 0.42, r.bottom - 42] : [r.left + r.width / 2, r.top + r.height / 2]; };
  /* A page of the recording: its camera and its ring glide to the next place on the same page. */
  const paper = (v, name, k, t, fresh) => {
    const RATIO = photo.clientHeight / photo.clientWidth, to = v.box.slice(0, 3);
    if (fresh) { const before = V[name0], same = before && before.src === v.src; box0 = same ? box1 : to; spot0 = same ? spot1 : null; box1 = box0; at0 = t; [...lens.children].forEach((x) => { x.hidden = x.dataset.src ? x.dataset.src !== v.src : false; }); lens.style.width = v.size[0] + 'px'; lens.querySelector('.covers').innerHTML = (v.covers || []).map(([x, y, w, h, words]) => `<i class="${words ? 'says' : ''}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${words || ''}</i>`).join(''); }
    const e = ease((t - at0) / 0.55); box1 = mix(box0, v.pan ? mix(to, v.pan, ease((k - 0.4) / Math.max(1, v.pan[3] || 5))) : to, v.pan && box0 === to ? 1 : e); const z = photo.clientWidth / box1[2]; lens.style.transform = `scale(${z}) translate(${-box1[0]}px, ${-box1[1]}px)`;
    if (!v.ring) { spot1 = null; over2.style.opacity = 0; return null; }
    spot1 = spot0 ? mix(spot0, v.ring, e) : v.ring; const p = photo.getBoundingClientRect(), r = { left: p.left + (spot1[0] - box1[0]) * z, top: p.top + (spot1[1] - box1[1]) * z, width: spot1[2] * z, height: spot1[3] * z };
    Object.assign(over2.style, { left: r.left - p.left - 8 + 'px', top: r.top - p.top - 8 + 'px', width: r.width + 16 + 'px', height: r.height + 16 + 'px', opacity: spot0 ? 1 : ease((k - 0.3) / 0.4) }); return r;
  };
  window.picture = (name, t0, t, long) => {
    const v = V[name], s = v ? { label: v.label, ring: v.ring ? ['', spot0 ? -1 : 0.3, 1e9] : null, still: 1.9 } : S[name]; if (!s) throw new Error('no scene called ' + name); const k = s.len && long ? (t0 * s.len) / long : t0, html = v ? '' : s.draw(k), fresh = name !== name0;
    photo.hidden = !v; const rect = v ? paper(v, name, k, t, fresh) : null; if (v && fresh) s.ring = v.ring ? ['', spot0 ? -1 : 0.3, 1e9] : null;
    if (html !== was) { const parts = () => [...stage.querySelectorAll(NEW)], same = (x) => x.classList[0] + x.textContent, before = parts().map(same); stage.innerHTML = html; since = t; was = html; parts().forEach((x) => { if (before.indexOf(same(x)) < 0) x.classList.add('in'); }); const c = stage.querySelector('.gp-c'); if (c) c.scrollTop = c.scrollHeight; /* a long chat shows its end */ }
    const a = ease((t - since) / 0.3); stage.querySelectorAll('.in').forEach((x) => { x.style.opacity = a; x.style.transform = `translateY(${(1 - a) * 9}px)`; });
    if (s.dim) stage.querySelectorAll(s.dim).forEach((x) => { x.style.opacity = 1 - 0.55 * ease((k - 0.2) / 0.5); });
    if (fresh) { off0 = S[name0] && S[name0].long && s.long ? off : NaN; if (!v) at0 = t; }
    if (s.long) { const d = stage.firstElementChild; stage.style.transform = ''; const r = d.getBoundingClientRect(), H = stage.clientHeight, lit = [...d.querySelectorAll('.hi')].map((x) => x.getBoundingClientRect()), mid = lit.length ? (lit[0].top + lit[lit.length - 1].bottom) / 2 - r.top : 0, edge = (r.height - H) / 2 + 26, to = Math.max(-edge, Math.min(edge, mid - r.height / 2)); off = Number.isNaN(off0) ? to : off0 + (to - off0) * ease((t - at0) / 0.6); stage.style.transform = `translateY(${-off}px)`; } else stage.style.transform = '';
    tag.textContent = s.label || ''; tag.hidden = !s.label;
    const p = s.point; hand.style.opacity = p ? 1 : 0;
    if (p) { let i = 0; while (i < p.length - 1 && k >= p[i + 1][0]) i++; const from = spot(p[i][1]), to = p[i + 1] ? spot(p[i + 1][1]) : from, e = p[i + 1] ? ease((k - p[i][0]) / (p[i + 1][0] - p[i][0])) : 0, [x, y] = mix(from, to, e); const hit = [].concat(s.tap || []).filter((q) => k >= q && k < q + 0.6)[0], d = hit === undefined ? 1 : (k - hit) / 0.6; hand.style.transform = `translate(${x - 10}px, ${y - 6}px) scale(${hit === undefined ? 1 : 1 - 0.18 * Math.sin(Math.min(1, d * 2.4) * Math.PI)})`; tap.style.opacity = hit === undefined ? 0 : (1 - d) * 0.85; tap.style.transform = `translate(${x}px, ${y}px) scale(${0.25 + d * 1.1})`; } else tap.style.opacity = 0;
    const r = s.ring && k >= s.ring[1] && k < s.ring[2] ? rect || box(s.ring[0]) : null; ring.style.opacity = r ? 1 : 0; ring.classList.toggle('bad', !!(s.ring && s.ring[3])); ring.classList.toggle('flat', !!v);
    if (r) { const n = pop((k - s.ring[1]) / 0.4), beat = s.still && k > s.still ? s.still : k, g = (v ? 5 : 9) + 5 * (0.5 + 0.5 * Math.cos((beat - Math.max(0, s.ring[1])) * 4.4)) + (1 - n) * 60; Object.assign(ring.style, { left: r.left - g + 'px', top: r.top - g + 'px', width: r.width + 2 * g + 'px', height: r.height + 2 * g + 'px', opacity: Math.min(1, n) }); }
    const c = s.shot === undefined ? -1 : k - s.shot, w = s.shot === undefined ? null : (stage.querySelector('.mw') || stage.firstElementChild).getBoundingClientRect(), f = pop((k - 0.15) / 0.5) * 20; cam.style.opacity = w ? ease((k - 0.1) / 0.3) : 0; if (w) Object.assign(cam.style, { left: w.left + 34 - f + 'px', top: w.top + 34 - f + 'px', width: w.width - 68 + 2 * f + 'px', height: w.height - 68 + 2 * f + 'px' });
    flash.style.opacity = c < 0 || c > 0.5 ? 0 : 0.8 * (1 - c / 0.5); pic.style.opacity = c < 0 ? 0 : 1; if (w) pic.style.transform = `translate(${w.right - 175}px, ${w.top + 104}px) scale(${pop(c / 0.35)})`;
    name0 = name;
  };
};
const CSS = (words) => `body { width: 1600px; height: 900px; overflow: hidden; background: #FFFBF1 radial-gradient(900px 600px at 80% 0, #FFF1C9, transparent); }
  #stage { position: absolute; left: 0; right: 0; top: 0; height: ${words ? 774 : 900}px; display: grid; place-items: center; } #stage > .mock { zoom: ${words ? 1.79 : 2.1}; width: 700px; box-shadow: 0 13px 32px rgba(72, 50, 0, .15); } #stage .sr .mw-in, #stage > .sr .mw-in { height: 353px; } #stage .sr.wide.new .mw-in, #stage .sr.wide.new.mn .mw-in { grid-template-rows: 21% 1fr; } #stage .gp-c { overflow: hidden; } #stage .gp-c > * { flex: none; }
  #stage .sr.new .gp-pop, #stage .sr.new .gp-menu { top: 49px; } #stage .gp-ask, #stage .gp-in { line-height: 1.32; }${words ? '' : ' .gp-none { justify-content: center; min-width: 66px; padding-inline: 8px; } .gp-none svg { width: 16px; height: 18px; }'}
  #stage > .rm { width: 572px; zoom: ${words ? 2.2 : 2.62}; } #stage > .rm .tp-h b { font-size: 16px; } #stage > .rm .tp-b { gap: 14px; padding: 18px 20px 22px; } #stage > .chp { width: 430px; zoom: ${words ? 2.6 : 3.1}; box-shadow: none; gap: 18px; } .f-task { width: 700px; zoom: ${words ? 1.8 : 2.1}; display: grid; gap: 14px; } .f-task > .mock { width: 100%; box-shadow: 0 9px 24px rgba(72, 50, 0, .16); } .f-task > div:last-child { display: grid; gap: 12px; padding: 20px 22px 24px; border: 1px solid #E9E3D4; border-radius: 16px; background: #fff; } .f-task > div:last-child b { width: 34%; height: 13px; border-radius: 8px; background: #CFC9BA; } .f-task > div:last-child s { height: 9px; border-radius: 6px; background: #ECE8DE; } .f-task hr { width: 100%; margin: 2px 0; border: 0; border-top: 1px solid #EFEAE0; } .f-task > div:last-child > i { height: 58px; border: 1px solid #E4DFD3; border-radius: 10px; } #stage > .pay { width: 720px; zoom: ${words ? 1.75 : 2.05}; box-shadow: none; } ${words ? '' : '#stage > .pay .shr-c > p { justify-content: center; padding-block: 6px 2px; } #stage > .pay .shr-c > p > span { display: none; } #stage > .pay .shr-c > p svg { width: 34px; height: 34px; }'} #stage > .shl .mw-in { height: 330px; } #stage > .shl .gp-c { justify-content: flex-end; }
  #stage > .gem { width: 720px; zoom: ${words ? 1.8 : 2.05}; } #stage > .gem .mw-in { height: 340px; } #stage > .ch .mw-in { height: 372px; grid-template-rows: minmax(0, 1fr) auto auto; } #stage > .ch .ch-in { align-self: start; } #stage > .ch .ch-m { font-size: 14.5px; } #stage > .sc { width: 760px; zoom: 1.9; } #stage > .sc .tp-b { gap: 7px; } #stage > .tp:not(.sc):not(.rm) { width: 640px; zoom: 2.1; } .sc-f.lo, .tp-acc.lo { opacity: .5; }
  .gm-box { position: relative; } .gm-box.long { flex-wrap: wrap; border-radius: 24px; padding: 13px 15px 11px; } .gm-box.long .gm-in { order: -2; flex: 1 0 100%; white-space: normal; color: #1F1F1F; line-height: 1.4; } .gm-box.long .gp-file { order: -1; flex: none; } .gm-box.long .gm-model { margin-left: auto; } .gm-go { display: grid; place-items: center; width: 27px; height: 27px; border-radius: 50%; background: #1A5FD0; color: #fff; } .gm-pick { position: absolute; right: 8px; top: calc(100% + 7px); z-index: 4; display: grid !important; gap: 9px; width: 150px; padding: 13px 14px; border-radius: 15px; background: #fff; box-shadow: 0 10px 30px rgba(50, 50, 90, .22); overflow: visible !important; } .gm-pick s { height: 8px; border-radius: 6px; background: #E4E3EA; } .gm-pick .on { margin: 0 -7px; padding: 5px 7px; border-radius: 9px; background: #E9EAF6; color: #1F1F1F; } .ch .gp-wait { justify-self: start; }
  .f-card { display: grid; justify-items: center; gap: 22px; width: 1240px; padding: 84px 60px 90px; border-radius: 46px; background: #fff; box-shadow: 0 22px 60px rgba(72, 50, 0, .13); text-align: center; } .f-card h1 { font-size: 82px; line-height: 1.1; } .f-card p { font-size: 40px; color: #6B5F41; } .f-card u { margin-top: 16px; padding: 21px 46px; border-radius: 17px; background: #111; color: #fff; font-size: 38px; font-weight: 650; text-decoration: none; } .c-logo svg { width: 170px; height: 170px; } .c-ic { display: grid; place-items: center; width: 170px; height: 170px; border-radius: 50%; background: #FFE7A8; color: #1E1500; }
  #photo { position: absolute; left: 20px; top: 19px; width: 1560px; height: 862px; border-radius: 24px; overflow: hidden; background: #F1F0EE; box-shadow: 0 16px 44px rgba(72, 50, 0, .17); } #photo[hidden] { display: none; } #photo .lens { position: absolute; left: 0; top: 0; transform-origin: 0 0; } #photo img { display: block; width: 100%; } #photo img[hidden] { display: none; } .covers i { position: absolute; display: grid; align-items: center; border-radius: 4px; background: #ECE7DC; font: 650 13.8px/1 Inter, sans-serif; color: #2B2000; white-space: nowrap; overflow: hidden; } .covers i.says { background: #FFDF8C; padding: 0 8px; } #photo .dim { position: absolute; border-radius: 18px; box-shadow: 0 0 0 3000px rgba(255, 251, 241, .56); opacity: 0; } .f-ring.flat { border-width: 6px; border-radius: 22px; }
  .pw { position: relative; } .pw > .mock { box-shadow: none; } .pw-o { position: absolute; right: 26px; top: 92px; width: 330px; border: 1px solid #D9CFB6; border-radius: 13px; overflow: hidden; background: #fff; box-shadow: 0 16px 38px rgba(40, 28, 0, .28); } .pw-o .mw-in { display: grid !important; gap: 11px; height: auto !important; min-height: 0; padding: 16px 16px 20px !important; } .pw-o s { height: 9px; border-radius: 6px; background: #E8E5DD; } .pw-x { display: grid; place-items: center; width: 22px; height: 22px; margin-left: auto; border-radius: 6px; background: #EDE8DC; } .pw-o .mw-bar { display: flex; }
  *, *::before, *::after { animation: none !important; transition: none !important; } #over i, #over b { position: fixed; left: 0; top: 0; pointer-events: none; font-style: normal; } .f-ring { border: 7px solid #F5A800; border-radius: 34px; box-shadow: 0 0 0 6px rgba(245, 168, 0, .24); } .f-ring.bad { border-color: #C6362C; box-shadow: 0 0 0 6px rgba(198, 54, 44, .2); } .f-hand { transform-origin: 8px 6px; color: #1E190F; filter: drop-shadow(0 5px 8px rgba(40, 28, 0, .34)); } .f-hand svg { display: block; stroke-width: 1.5; } .f-tap { width: 110px; height: 110px; margin: -55px 0 0 -55px; border-radius: 50%; border: 9px solid #F5A800; } .f-flash { right: 0; bottom: 0; background: #fff; }
  .f-cam { --l: 13px; --a: 78px; --c: linear-gradient(#F5A800 0 0); background: var(--c) 0 0 / var(--a) var(--l), var(--c) 0 0 / var(--l) var(--a), var(--c) 100% 0 / var(--a) var(--l), var(--c) 100% 0 / var(--l) var(--a), var(--c) 0 100% / var(--a) var(--l), var(--c) 0 100% / var(--l) var(--a), var(--c) 100% 100% / var(--a) var(--l), var(--c) 100% 100% / var(--l) var(--a); background-repeat: no-repeat; } .f-pic { display: grid; place-items: center; width: 104px; height: 104px; border-radius: 50%; background: #F5A800; color: #1E1500; box-shadow: 0 9px 24px rgba(72, 50, 0, .3); }
  #tag { position: absolute; left: 55%; bottom: 176px; translate: -50%; padding: 11px 32px; border-radius: 99px; background: #FFE7A8; font-size: 32px; font-weight: 650; color: #1E190F; white-space: nowrap; box-shadow: 0 6px 18px rgba(72, 50, 0, .16); }
  #say { position: absolute; left: 0; right: 0; bottom: 0; height: 126px; padding: 0 130px 16px; display: grid; place-items: center; text-align: center; font-size: 39px; line-height: 1.24; font-weight: 650; color: #1E190F; text-wrap: balance; } .title { display: grid; justify-items: center; gap: 26px; text-align: center; } .title svg { width: 150px; height: 150px; } .title h1 { font-size: 88px; max-width: 1300px; } .title p { font-size: 40px; color: #736749; }`;

/* A place to film in. words: en, de or ko, for a film with its subtitles in the picture. views: the pages of the recording, by the
   name of their scene: { src: a picture's file, size: [width, height] of the page in it, box: [x, y, width] to show, pan: where the
   camera goes, covers, ring, label }. */
export async function studio(words = '', views = {}) {
  const ui = structuredClone((await import(`../content/${words || 'en'}/ui.mjs`)).default); if (!words) ui.gpt.none = ''; /* then the only words in the picture are the apps' own */
  const html = `<!DOCTYPE html><html lang="${words || 'en'}" data-theme="light"><meta charset="utf-8"><style>${read('src/styles.css')}\n${CSS(words)}</style><body><div id="photo" hidden><div class="lens">${[...new Set(Object.values(views).map((v) => v.src))].map((f) => `<img src="file://${f}" data-src="${f}" decoding="sync" hidden>`).join('')}<div class="covers"></div></div><i class="dim"></i></div><div id="stage"></div><div id="over"></div><p id="tag" hidden></p>${words ? '<p id="say"></p>' : ''}<script type="application/json" id="hub-data">${JSON.stringify({ site: { links: {}, clips: {}, shots: {} }, lang: { en: { ui, scenario } } }).replace(/</g, '\\u003c')}</script><script>${read('src/core.js')}\n${read('src/art.js')}\n${read('src/mocks.js')}\ndocument.documentElement.lang = '${words || 'en'}'; /* the hub's own start takes English; line breaks in Korean depend on it */</script></body></html>`;
  const { chromium } = createRequire(import.meta.url)('playwright'), tmp = mkdtempSync(join(tmpdir(), 'honeycomb-film-')), file0 = join(tmp, 'page.html'); writeFileSync(file0, html);
  const b = await chromium.launch(), setup = `window.VIEWS = ${JSON.stringify(views)}; window.SCENES = (${SCENES})(${JSON.stringify(scenario.prompt)}, ${JSON.stringify(scenario.artifacts.split(',')[0])}); (${PLAY})(); Promise.all([...document.images].map((x) => x.decode()));`;
  return {
    /* Films scenes one after the other and hands over every picture. takes: [[seconds, scene, subtitle], …]. A scene that comes
       twice in a row goes on where it was. title: a card in front, for two seconds. */
    async film(takes, put, title) {
      const p = await b.newPage({ viewport: { width: 1600, height: 900 } }); await p.goto('file://' + file0); await p.evaluate(setup); const shoot = () => p.screenshot({ type: 'png' });
      if (title) { await p.evaluate((t) => { document.getElementById('over').hidden = true; document.getElementById('stage').innerHTML = `<div class="title">${window.HC.art.logo()}<h1></h1><p>Honeycomb Hub</p></div>`; document.querySelector('.title h1').textContent = t; }, title); const png = await shoot(); for (let i = 0; i < FPS * 2; i++) await put(png); await p.evaluate(() => { document.getElementById('over').hidden = false; }); }
      let last = null, key = '', at = 0;
      for (const [i, [sec, scene, say]] of takes.entries()) {
        let before = 0, long = sec; for (let j = i - 1; j >= 0 && takes[j][1] === scene; j--) before += takes[j][0]; for (let j = i + 1; j < takes.length && takes[j][1] === scene; j++) long += takes[j][0]; long += before;
        if (words) await p.evaluate((t) => { document.getElementById('say').textContent = t; }, say);
        for (let f = 0; f < Math.round(sec * FPS); f++) { const now = await p.evaluate(([n, k, t, l]) => { window.picture(n, k, t, l); const photo = document.getElementById('photo'); return [document.getElementById('stage').innerHTML, document.getElementById('stage').style.transform, document.getElementById('over').innerHTML, document.getElementById('tag').textContent, photo.hidden || photo.innerHTML].join(); }, [scene, before + f / FPS, at + f / FPS, long]); if ((words ? i : '') + now !== key) { last = await shoot(); key = (words ? i : '') + now; } await put(last); }
        at += sec;
      }
      await p.close();
    },
    /* One page of the recording as a still picture, under its covers: view.box is [x, y, width, height]. */
    async still(name, file) {
      const v = views[name], [x, y, w, h] = v.box, W = 1600, H = Math.round((W * h) / w), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto('file://' + file0); await p.evaluate(setup);
      await p.evaluate(([n, width, height]) => { Object.assign(document.getElementById('photo').style, { left: 0, top: 0, width: width + 'px', height: height + 'px', borderRadius: 0, boxShadow: 'none' }); document.body.style.height = height + 'px'; window.picture(n, 0, 0, 1); }, [name, W, H]);
      await p.screenshot({ path: file }); await p.close();
    },
    async close() { await b.close(); rmSync(tmp, { recursive: true, force: true }); }
  };
}
