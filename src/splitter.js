/* Honeycomb Hub · Video splitter. One big screen recording goes in, parts with clear names come out. It's cut, not changed:
   every part has the picture and the sound of the recording, and none is bigger than the size that was chosen (the sizes are
   in content/site.json → splitter). That happens by itself, and again at once for another size. Only if someone asks for
   fewer parts, a smaller copy is made and cut instead.
   It never leaves the device. The work on the files themselves is in src/mp4.js. */
(function (root) {
  'use strict';
  const HC = root.HC, esc = HC.esc, I = HC.icon, rich = HC.rich, E = HC.mp4, doc = root.document, nav = root.navigator || {}, SITE = HC.site.splitter;
  /* sizes: what a part may have at most, in MB, to choose from. unit: the bytes for each of these MB, one percent under it.
     limit: the bytes for the size that is chosen. fewer: with more parts than this, the page offers to make the recording
     smaller (0: never). small: what the smaller copy keeps: its short side, its pictures a second, the most bits a second for
     a picture of 1080 × 1920 (other sizes in step) and the least for any, so that words stay sharp; and below how many bits a
     second a recording wouldn't get much smaller. */
  const cfg = HC.splitter = { sizes: SITE.sizes, unit: 0.99e6, limit: 0, fewer: SITE.fewer, small: { side: 1080, fps: 15, bits: 9e5, least: 2e5, lean: 2.5e5 } };
  /* The size of a part: the one chosen here before, or the usual one. */
  let upTo = 0; const sizeTo = (mb) => { upTo = cfg.sizes.indexOf(mb) >= 0 ? mb : SITE.usual; cfg.limit = upTo * cfg.unit; }; sizeTo(HC.state.pref.part);
  const comma = (t) => (HC.lang === 'de' ? t.replace('.', ',') : t), named = HC.partSize = (mb) => comma(mb < 1000 ? `${mb}\u00a0MB` : `${mb / 1000}\u00a0GB`);
  const TT = () => HC.D.tools.splitter, T = (k, v) => HC.fmt(k.split('.').reduce((a, b) => a[b], TT()), Object.assign({ max: named(upTo) }, v));
  const MODELS = () => (HC.type() === 'three' ? [['gemini-agent', 'Gemini Agent'], ['dots', 'Dots'], ['muse', 'Muse']] : [['task', 'Task'], ['gpt', 'GPT_ShoppingResearch']]);
  const PREVIEW = HC.variant === 'artifact';
  /* The recording at hand. It lives here, not in the page: the rest of the hub can be used meanwhile.
     same: { end, parts, again }, the recording as it is; again: whether a stretch had to be saved again, because it had no
     place to cut. small: the same for the smaller copy, if someone asked for one. copy: that copy, not cut. how: which of the
     two is on screen. can: whether a smaller copy is possible here and worth it. why: what went wrong, a key of the words
     under cant. cutting: another size was chosen, and its parts aren't there yet. */
  const fresh = (model) => ({ file: null, url: '', movie: null, err: '', opening: false, cutting: false, fits: false, model: model || '', same: null, small: null, copy: null, how: 'same', can: false, why: '', job: null, film: null, cheered: false });
  let S = fresh(), host = null, busy = false;
  const here = () => (host && host.isConnected ? host : null), shown = (s) => s[s.how], now = () => shown(S), modelName = () => (MODELS().filter((m) => m[0] === S.model)[0] || [])[1] || '';

  const size = (b) => { const mb = b / 1e6, t = mb >= 999.5 ? `${(mb / 1000).toFixed(2)} GB` : `${mb < 99.5 ? Math.max(mb, 0.1).toFixed(1) : Math.round(mb)} MB`; return comma(t); };
  const time = (s) => { const x = Math.round(s), m = Math.floor(x / 60), p = (n) => String(n).padStart(2, '0'); return m < 60 ? `${m}:${p(x % 60)}` : `${Math.floor(m / 60)}:${p(m % 60)}:${p(x % 60)}`; };
  const all = (parts) => parts.reduce((n, p) => n + p.size, 0);
  /* task_recording_part2of4.mp4. From ten parts on it's part02of12: so they stay in order wherever files are sorted by name. */
  const name = (k, n, type, model) => `${model || S.model || 'model'}_recording${n > 1 ? `_part${String(k + 1).padStart(String(n).length, '0')}of${n}` : ''}.${type}`;
  /* A file is saved under one model's name (p.saved). For another model the same files are offered again, as not saved yet.
     p.kept remembers that it was saved at least once, under any name: then nothing is lost when the page closes, and a
     download may still be reading it. */
  const known = (id) => MODELS().some((m) => m[0] === id);
  function setModel(id) { if (S.model === id) return; S.model = id; S.cheered = false; [S.same, S.small].forEach((x) => { if (x) x.parts.forEach((p) => { p.saved = false; }); }); }
  const say = (t) => { const el = here() && HC.$('#vs-say', host); if (el) el.textContent = HC.plain(t); };
  const result = () => { const n = now().parts.length, type = { mp4: 'MP4', webm: 'WebM', mov: 'MOV' }[now().parts[0].type]; return T(n === 1 ? (S.how === 'small' ? 'one' : S.movie.kind === 'matroska' ? 'mkv' : 'exact') : S.how === 'small' || now().again ? 'parts' : 'sameParts', { k: n, type }); };

  /* ---------- the work ---------- */
  const forget = (parts) => { const u = (parts || []).map((p) => p.url); if (u.length) root.setTimeout(() => u.forEach((a) => URL.revokeObjectURL(a)), 6e4); };
  function letGo() { const s = S; if (s.job) s.job.end(); [s.same, s.small].forEach((x) => { if (x) forget(x.parts); }); if (s.url) root.setTimeout(() => URL.revokeObjectURL(s.url), 6e4); }
  /* The browser itself opens a part and goes to its last picture. Only a clear no counts, not a browser that is just slow. */
  const plays = (url) => new Promise((ok) => {
    const v = doc.createElement('video'), end = (x) => { root.clearTimeout(t); ok(x); v.removeAttribute('src'); v.load(); }, t = root.setTimeout(() => end(true), 8000);
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.addEventListener('error', () => end(false)); v.addEventListener('loadeddata', () => { v.currentTime = Math.max(0, v.duration - 0.05); }); v.addEventListener('seeked', () => end(true)); v.src = url;
  });
  /* Puts parts on offer. What was made here has to play, too: that's tried with four at a time, because a page gets only so
     many players. Null: one doesn't, or the recording isn't wanted any more. */
  async function offer(s, list, end, again) {
    const parts = list.map((p) => ({ ...p, url: URL.createObjectURL(p.blob), saved: false })), todo = parts.filter((p) => p.made); let ok = true; await Promise.all([0, 1, 2, 3].map(async () => { while (ok && todo.length && S === s) if (!(await plays(todo.pop().url))) ok = false; }));
    if (ok && S === s) return { end, parts, again: !!again }; forget(parts); return null;
  }
  /* A copy of a recording with other settings, made in a worker so the page stays quick; where a page may not start one, in the
     page. on hears how far it is, from 0 to 1. */
  function make(file, o, on) {
    let quit = () => {};
    const work = new Promise((ok, no) => {
      const inPage = () => { let off = false; quit = () => { off = true; }; E.open(file).then((m) => E.shrink(m, { ...o, on, stopped: () => off })).then(ok, no); };
      try {
        const src = URL.createObjectURL(new Blob([`(${E.source})().serve(self)`], { type: 'text/javascript' })), w = new root.Worker(src); let up = false;
        quit = () => w.terminate(); w.onerror = (e) => { e.preventDefault(); w.terminate(); URL.revokeObjectURL(src); if (up) no(new Error('broke')); else inPage(); };
        w.onmessage = ({ data }) => { if (data.ready) { up = true; URL.revokeObjectURL(src); w.postMessage({ file, o }); } else if (data.p !== undefined) on(data.p); else { w.terminate(); if (data.done) ok(data.done); else no(Object.assign(new Error('broke'), { code: data.fail })); } };
      } catch (e) { inPage(); }
    });
    return { work, quit: () => quit() };
  }
  /* Something that takes a while: work gets the job, and tells it how far it is. What it gives goes to s[how]. */
  function run(s, how, work) {
    const t0 = Date.now(), job = s.job = { how, p: 0, left: 0, quit() {}, on(p) { if (s.job !== job) return; const spent = (Date.now() - t0) / 1000; job.p = Math.max(job.p, p); job.left = p < 0.03 ? 0 : spent / p - spent; gauge(); }, end() { s.job = null; job.quit(); awake(false); } };
    s.why = ''; awake(true);
    work(job).then((x) => x || Promise.reject(new Error('broke'))).then((x) => { if (s.job !== job) { forget(x.parts); return true; } s[how] = x; if (!(shown(s) || {}).saving) { s.how = how; s.cheered = false; } return true; }, (e) => { if (s.job === job) { job.quit(); s.why = TT().cant[e && e.code] ? e.code : 'broke'; } return false; }).then((good) => {
      if (s.job !== job) return; s.job = null; awake(false); if (S !== s) return; if (!here()) { if (good) ready(); return; }
      steps(true); say(good ? result() : TT().cant[s.why][0]); const c = good && HC.$('.vs-verdict .chip', host); if (c) HC.burst(c, 16);
    });
  }
  /* The recording as it is, only cut, which takes a moment. The exception is a stretch that is too big for one part and has no
     place to cut: what doesn't fit is saved again, so that no one sees a difference. Where neither is possible, the smaller
     copy is left. */
  async function cut(s) {
    const m = s.movie, list = E.fewest(m, cfg.limit, true), heavy = list.filter((p) => p.heavy), good = await E.check(m, list); if (S !== s) return;
    if (!good && !s.can) throw Object.assign(new Error('odd'), { code: 'odd' }); if (good && !heavy.length) { s.same = await offer(s, list, m.end); return; }
    const can = good && await E.able(m, E.full(m, cfg.limit)); if (S !== s) return; if (!can || !can.ok) { s.why = s.can ? 'less' : can.why; return; }
    const all = heavy.reduce((n, p) => n + p.to - p.from, 0);
    run(s, 'same', async (job) => {
      let done = 0; const out = [];
      for (const p of list) {
        if (!p.heavy) { out.push(p); continue; }
        const g = await E.open(p.blob), long = p.to - p.from, c = make(p.blob, E.full(g, cfg.limit), (x) => job.on((done + x * long) / all)); job.quit = c.quit; const h = await c.work; if (s.job !== job) return null;
        const parts = Math.abs(h.end - g.end) < 0.1 && h.frames >= g.frames && E.fewest(h, cfg.limit); if (!parts || !(await E.check(h, parts))) return null;
        parts.forEach((q) => out.push({ ...q, from: p.from + q.from, to: p.from + q.to, made: true })); done += long; job.on(done / all);
      }
      return offer(s, out, m.end, true);
    });
  }
  /* The smaller copy, for fewer parts. A recording can be about as small as it gets already: then its own parts are the better ones. */
  const shrink = (s) => run(s, 'small', async (job) => {
    const c = make(s.file, { ...cfg.small, dense: cfg.limit / 8, keys: E.rhythm(s.movie, cfg.limit) }, job.on); job.quit = c.quit; const m = await c.work; if (s.job !== job) return null; job.p = 1; gauge();
    const whole = Math.abs(m.end - s.movie.end) < 0.5, list = whole && E.fewest(m, cfg.limit); if (whole && s.same && (!list || list.length >= s.same.parts.length)) { s.can = false; throw Object.assign(new Error('lean'), { code: 'lean' }); }
    if (whole) s.copy = m; return portion(s, m, list);
  });
  const portion = async (s, m, list) => (list && await E.check(m, list) ? offer(s, list.map((p) => ({ ...p, made: true })), m.end) : null);
  /* What the recording needs at this size. Nothing, if it fits as it is. */
  async function fit(s) { s.fits = s.file.size <= cfg.limit && s.movie.kind !== 'matroska'; if (s.fits) return; s.can = (await E.able(s.movie, cfg.small)).ok; if (S === s) await cut(s); }
  /* Another size: the same recording is cut again, and so is its smaller copy. S becomes another one, so whatever still works
     on the old size sees that it isn't wanted any more. The old parts stay on screen, dimmed, until the new ones are there. */
  async function recut() {
    const old = S; if (old.job) old.job.end(); [old.same, old.small].forEach((x) => { if (x) forget(x.parts); });
    const s = S = { ...old, same: null, small: null, fits: false, can: false, why: '', job: null, cheered: false, cutting: true }; calm(); const slow = root.setTimeout(() => { if (S === s) waits(); }, 500);
    try { await fit(s); if (S === s && s.copy && !s.fits) s.small = await portion(s, s.copy, E.fewest(s.copy, cfg.limit)); } catch (e) { if (S === s) { S = Object.assign(fresh(), { err: reason(e) }); paint(); } return; } finally { root.clearTimeout(slow); }
    if (S !== s) return; s.cutting = false; if (!s.small || (s.same && s.small.parts.length >= s.same.parts.length)) s.how = 'same';
    calm(); steps(true); film(s); say(s.fits ? T('fits') : now() ? result() : s.why ? TT().cant[s.why][0] : '');
  }
  function calm() { if (!here()) return; host.classList.toggle('vs-calm', S.cutting); host.setAttribute('aria-busy', String(S.cutting)); }
  /* It takes a while: then it says so, instead of the old parts. */
  function waits() { const el = here() && HC.$('.vs-verdict', host); if (!el) return; host.classList.remove('vs-calm'); el.innerHTML = `<p class="muted">${esc(T('ready'))}</p>`; ['vs-model', 'vs-save', 'vs-upload'].forEach((id) => put(id, '')); }
  const reason = (e) => (/^Not(Readable|Found)Error$/.test(e && e.name) ? 'gone' : TT().err[e && e.code] ? e.code : 'odd');
  async function take(file) {
    letGo(); const s = S = Object.assign(fresh(S.movie ? '' : S.model), { file, opening: true }); paint();
    try { const m = await E.slim(await E.open(file)); if (S !== s) return; s.url = URL.createObjectURL(file); s.movie = m; await fit(s); }
    catch (e) { if (S !== s) return; s.err = reason(e); s.file = s.movie = null; }
    if (S !== s) return; s.opening = false; paint(true); if (s.err) return;
    const h = here() && HC.$('#vs-rec h2', host); if (h) h.focus({ preventScroll: true }); if (here()) { show(HC.$('#vs-rec', host)); if (s.same) say(result()); else if (s.why) say(TT().cant[s.why][0]); } film(s);
  }
  /* Ready while someone reads another page: a bee says so, and leads back. */
  function ready() { const el = HC.h(`<a class="vs-ready" href="#splitter" role="status">${HC.art.bee()}<span><b>${esc(T('readyTitle'))}</b><small>${esc(T('readyText'))}</small></span>${I('arrow', 18)}</a>`), gone = () => { root.removeEventListener('hashchange', gone); el.remove(); }; doc.body.appendChild(el); root.addEventListener('hashchange', gone); }
  let glow = null, working = false;
  async function awake(on) { working = on; if (glow) { glow.release().catch(() => null); glow = null; } if (!on || !nav.wakeLock) return; let h = null; try { h = await nav.wakeLock.request('screen'); } catch (e) { /* it may go dark */ } if (h && working && !glow) glow = h; else if (h) h.release().catch(() => null); }

  /* A strip of pictures from the recording. Only for looks: where the browser can't play it, the honeycomb stays. */
  async function film(s) {
    const box = here() && HC.$('.vs-frames', host), mine = () => S.file === s.file; if (!box || s.film) return;
    const m = s.movie, wide = (m.turned ? m.h / m.w : m.w / m.h) || 1.6, n = Math.max(4, Math.min(20, Math.round(box.clientWidth / (box.clientHeight * wide)))); s.film = { n, list: [] }; slots(S);
    const v = doc.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = s.url;
    const until = (type, ms) => new Promise((ok, no) => { const over = (f) => () => { root.clearTimeout(t); v.removeEventListener(type, good); v.removeEventListener('error', bad); f(); }, good = over(ok), bad = over(no), t = root.setTimeout(bad, ms); v.addEventListener(type, good); v.addEventListener('error', bad); });
    try { await until('loadeddata', 12000); const keys = E.starts(m).map((x) => x.t); let was = 0;
      for (let k = 0; k < n && mine(); k++) { const want = m.end * (k + 0.5) / n; let at = 0; for (const t of keys) if (t <= want) at = t; if (at !== was) { was = at; v.currentTime = at + 0.01; await until('seeked', 5000); } const c = doc.createElement('canvas'); c.height = 150; c.width = Math.max(1, Math.round(150 * wide)); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); s.film.list[k] = c; if (mine()) slots(S); }
    } catch (e) { /* the honeycomb stays */ }
    v.removeAttribute('src'); v.load();
  }
  function slots(s) { const box = here() && S === s && s.film && HC.$('.vs-frames', host); if (!box) return; if (box.children.length !== s.film.n) box.innerHTML = '<i></i>'.repeat(s.film.n); s.film.list.forEach((c, k) => { if (c && c.parentNode !== box.children[k]) box.children[k].appendChild(c); }); }

  /* ---------- what it looks like ---------- */
  const note = (tone, [t, x]) => HC.callout({ tone, title: t, text: x }), head = (k, t) => `<h2 tabindex="-1">${HC.art.hex(k)} ${esc(t)}</h2>`;
  function put(id, html) {
    const el = here() && HC.$('#' + id, host); if (!el) return null; const on = el.contains(doc.activeElement) ? doc.activeElement.getAttribute('data-vs') : ''; el.innerHTML = html; el.hidden = !html;
    const b = on && HC.$(`[data-vs="${on}"]:not([disabled])`, el); if (b) b.focus({ preventScroll: true }); return el;
  }
  const show = (el) => { if (!el || el.hidden) return; const r = el.getBoundingClientRect(); if (r.top > root.innerHeight * 0.75 || r.top < 0) el.scrollIntoView({ block: 'start', behavior: HC.reduced() ? 'auto' : 'smooth' }); };
  const jar = (b, inner) => `<span class="vs-jar" style="--lv:${Math.min(1, Math.max(0.08, b / cfg.limit)).toFixed(3)}" aria-hidden="true"><i></i>${inner ? `<b>${inner}</b>` : ''}</span>`;
  const art = () => { const holes = [9, 18, 27, 36, 45, 54].map((y) => `<rect x="45" y="${y}" width="4" height="5" rx="1"/><rect x="71" y="${y}" width="4" height="5" rx="1"/>`).join(''); return `<span class="vs-art" aria-hidden="true"><svg viewBox="0 0 120 106" focusable="false"><g class="vs-strip"><rect fill="#3A2E14" x="42" y="4" width="36" height="64" rx="5"/><g fill="#FFF3D0">${holes}</g><rect fill="#FFF3D0" x="52" y="9" width="16" height="23" rx="2.5"/><rect fill="#FFC838" x="52" y="36" width="16" height="23" rx="2.5"/></g><path fill="#F5A800" d="M24 74c8-6 16 4 24 0s16-4 24 0 16 4 24 0v14a13 13 0 0 1-13 13H37a13 13 0 0 1-13-13z"/><path class="vs-glass" d="M31 51h58a7 7 0 0 1 7 7v30a13 13 0 0 1-13 13H37a13 13 0 0 1-13-13V58a7 7 0 0 1 7-7z"/><rect fill="#C77F00" x="27" y="43" width="66" height="10" rx="5"/></svg>${HC.art.bee()}</span>`; };
  /* How big a part may be. With a recording open, another size cuts it again. */
  const sizes = (hint) => `<div class="vs-size"><b id="vs-sl">${esc(T('size'))}</b><div class="seg" role="group" aria-labelledby="vs-sl">${cfg.sizes.map((mb) => `<button type="button" data-vs="size:${mb}" aria-pressed="${mb === upTo}"${S.opening ? ' disabled' : ''}>${named(mb)}</button>`).join('')}</div>${hint ? `<small>${esc(T('sizeHint', { n: named(SITE.usual) }))}</small>` : ''}</div>`;
  const empty = () => `${S.err ? note('no', TT().err[S.err]) : ''}${sizes(true)}<label class="vs-drop${S.opening ? ' busy' : ''}"><input class="sr-only" type="file" accept=".mp4,.mov,.m4v,.webm,.mkv,video/mp4,video/quicktime,video/webm,video/x-matroska" data-vs-file${S.opening ? ' disabled' : ''}>${art()}<b>${esc(S.opening ? T('opening') : S.model ? T('dropFor', { m: modelName() }) : T('drop'))}</b><span>${esc(T('sub'))}</span><span class="btn pri big">${I('record', 20)} ${esc(T('choose'))}</span><small>${esc(T('orDrop'))}</small></label>
    <ul class="vs-why">${[['ok', 0], ['file', 1], ['lock', 2]].map(([ic, k]) => `<li>${I(ic, 17)} ${esc(T('why.' + k))}</li>`).join('')}</ul>`;
  const card = () => { const m = S.movie, up = m.turned ? [m.h, m.w] : [m.w, m.h]; return `${head(1, T('yours'))}<div class="vs-file"><div class="vs-fh"><div><b>${esc(S.file.name)}</b><small>${size(S.file.size)} · ${time(m.end)} · ${up[0]} × ${up[1]}</small></div><button type="button" class="btn sm" data-vs="other">${I('redo', 15)} ${esc(T('change'))}</button></div><div class="vs-film" aria-hidden="true"><div class="vs-frames"></div><div class="vs-cuts"></div></div>${sizes()}<div class="vs-verdict"></div></div>`; };
  /* Under the strip of pictures: what came out, how far it is, or why nothing did. And the choice between the recording's own
     quality and fewer parts, where there are many. */
  function verdict(anim) {
    const el = here() && HC.$('.vs-verdict', host); if (!el) return; const x = now(), parts = (x && x.parts) || [], n = parts.length, button = (id, ic, t) => `<button type="button" class="btn sm" data-vs="${id}">${I(ic, 16)} ${esc(t)}</button>`, was = el.contains(doc.activeElement) ? doc.activeElement.getAttribute('data-vs') : null;
    if (S.fits) el.innerHTML = `<div class="vs-fits">${HC.art.bee()}<div><b>${esc(T('fits'))}</b><p>${esc(T('fitsText', { a: size(S.file.size) }))}</p></div></div>`;
    else {
      const total = all(parts), change = `${size(S.file.size)} → ${size(total)}`, lot = S.how === 'same' && cfg.fewer && n > cfg.fewer && S.can;
      const got = !x ? '' : `<span class="chip ok">${I('ok', 14)} ${S.how === 'small' ? change : esc(T(x.again ? 'near' : 'same')) + (total < S.file.size * 0.9 && !x.again ? ` · ${change}` : '')}</span><span>${rich(result())}${x.again ? ` ${esc(T('again'))}` : ''}</span>`;
      const work = !S.job ? '' : `<div class="vs-work"><div class="vs-bar" role="progressbar" aria-label="${esc(T(S.job.how === 'small' ? 'working' : 'cutting'))}" aria-valuemin="0" aria-valuemax="100"><i></i><span>${HC.art.bee()}</span></div><div class="row"><p><b class="vs-left"></b> ${esc(T('work'))}</p>${button('stop', 'x', T('stop'))}</div></div>`;
      const ways = S.why === 'broke' ? [button(S.same ? 'shrink' : 'cut', 'redo', T('retry')), !S.same && S.can ? button('shrink', 'jar', T('less')) : ''] : S.why === 'less' ? [button('shrink', 'jar', T('less'))] : [];
      const told = !S.why ? '' : note(S.why === 'broke' ? 'no' : S.why === 'lean' ? 'tip' : 'warn', TT().cant[S.why]) + (ways.length ? `<div class="row">${ways.join('')}</div>` : '');
      const choice = S.job || S.why ? '' : S.how === 'small' ? (S.same ? button('how:same', 'redo', T('back')) : '') : !lot ? (!x ? `<div class="row vs-off"><p>${esc(T('stopped'))}</p>${button('cut', 'redo', T('start'))}</div>` : '') : `<div class="vs-many"><p><b>${esc(T('many'))}</b> ${esc(T('manyText'))}</p>${S.small ? button('how:small', 'jar', T('smaller', { k: S.small.parts.length })) : button('shrink', 'jar', T('fewer'))}</div>`;
      el.innerHTML = got + told + work + choice;
    }
    if (was !== null && !el.contains(doc.activeElement)) { const b = HC.$(`[data-vs="${was}"]`, el) || HC.$('[data-vs]', el) || HC.$('#vs-rec h2', host); if (b) b.focus({ preventScroll: true }); }
    const box = HC.$('.vs-cuts', host); box.className = 'vs-cuts' + (anim ? ' anim' : '') + (n > 9 ? ' tight' : ''); box.style.setProperty('--n', n);
    box.innerHTML = n > 1 ? parts.slice(1).map((p) => `<span class="vs-cut" style="--x:${(p.from / S.movie.end * 100).toFixed(2)}%;--d:${Math.round(p.from / S.movie.end * 900)}ms"><i>${I('scissors', 15)}</i></span>`).join('') + (anim ? `<span class="vs-fly">${HC.art.bee()}</span>` : '') : '';
  }
  const which = () => { const ask = now() && !S.model; return `${head(2, T('which'))}<div class="row">${HC.typeSeg()}</div><div class="vs-models" role="group" aria-label="${esc(T('which'))}">${MODELS().map(([id, nm]) => `<button type="button" class="btn${ask ? ' pulse' : ''}" data-vs="model:${id}" aria-pressed="${id === S.model}">${id === S.model ? I('ok', 18) : ''} ${esc(nm)}</button>`).join('')}</div><p class="muted">${esc(T(ask ? 'whichNow' : 'whichHint'))}</p>`; };
  /* The label of a part's button, and of the one for all parts, by what is saved so far. */
  const label = (p) => (p.saved ? `${I('ok', 18)} ${esc(T('saved'))}` : `${I('down', 18)} ${esc(T('download'))}`), count = (x) => x.parts.filter((p) => p.saved).length;
  const labelAll = (x) => { const n = x.parts.length, k = count(x); return `${I(k === n ? 'ok' : 'down', 20)} ${esc(T(k === n ? 'allSaved' : x.saving ? 'saving' : 'all', { k: x.saving && k < n ? k : n, n }))}`; };
  const item = (p, k, n) => { const f = name(k, n, p.type), inner = label(p), cls = `btn${n > 1 || p.saved ? '' : ' pri'}`; return `<li class="vs-part${p.saved ? ' saved' : ''}" style="--i:${Math.min(k, 9)}">${jar(p.size, n > 1 ? k + 1 : '')}<div><b>${esc(n > 1 ? T('part', { k: k + 1, n }) : T('whole'))}</b><code>${esc(f)}</code><small>${size(p.size)} · ${esc(T('range', { a: time(p.from), b: time(p.to) }))}</small></div><div class="row"><button type="button" class="btn ghost" data-vs="play:${k}" aria-expanded="false">${I('play', 18)} ${esc(T('play'))}</button>${PREVIEW ? `<button type="button" class="${cls}" data-vs="save:${k}">${inner}</button>` : `<a class="${cls}" href="${p.url}" download="${esc(f)}" data-vs="save:${k}">${inner}</a>`}</div></li>`; };
  function save() {
    const x = now(), { parts } = x, n = parts.length, whole = count(x) === n;
    return `${head(3, T(n > 1 ? 'saveParts' : 'save'))}${n > 1 ? `<div class="vs-all"><button type="button" class="btn big${whole ? '' : ' pri'}" data-vs="all"${x.saving ? ' aria-disabled="true"' : ''}>${labelAll(x)}</button>${PREVIEW ? '' : `<small${whole ? ' hidden' : ''}>${esc(T('allHint'))}</small>`}</div>` : ''}
      <ol class="vs-parts${n > 8 ? ' lot' : ''}">${parts.map((p, i) => item(p, i, n)).join('')}</ol><p class="vs-foot">${I('ok', 17)} ${esc(T('checked', { t: time(x.end) }))}</p><p id="vs-saved" role="status" hidden></p>`;
  }
  /* The list on screen stays, and only its marks change: a part that is playing plays on while others are saved. */
  function marks(x) {
    HC.$$('.vs-part', host).forEach((li, k) => { const p = x.parts[k], b = HC.$('[data-vs^="save:"]', li); if (li.classList.contains('saved') === p.saved) return; li.classList.toggle('saved', p.saved); b.classList.toggle('pri', x.parts.length === 1 && !p.saved); b.innerHTML = label(p); });
    const b = HC.$('[data-vs="all"]', host), whole = count(x) === x.parts.length, hint = HC.$('.vs-all small', host); if (!b) return; b.classList.toggle('pri', !whole); b.innerHTML = labelAll(x); if (x.saving) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled'); if (hint) hint.hidden = whole;
  }
  const upload = () => { const n = now().parts.length; return `${head(4, T('upload'))}<p>${rich(T('uploadText', { what: T(n > 1 ? 'theParts' : 'theFile') }))}</p>${n > 1 ? note('warn', ['', T('leaveNone')]) : ''}<div class="row"><b>${esc(T('next'))}</b>${MODELS().filter((m) => m[0] !== S.model).map(([id, nm]) => `<button type="button" class="btn sm" data-vs="next:${id}">${esc(nm)}</button>`).join('')}</div>`; };
  let listed = {};     /* what the list on screen was drawn for */
  function steps(anim) {
    if (!here() || !S.movie) return; if (S.cutting) { if (!HC.$('.vs-verdict', host).firstChild) waits(); return; } const x = now(), want = x && S.model, box = HC.$('.vs-parts', host); verdict(anim); put('vs-model', x || S.job ? which() : '');
    if (want && box && listed.box === box && listed.x === x && listed.model === S.model) marks(x);
    else { const el = put('vs-save', want ? save() : ''); if (el) el.classList.toggle('anim', !!anim); listed = { box: HC.$('.vs-parts', host), x, model: S.model }; }
    put('vs-upload', want ? upload() : ''); if (S.job) gauge();
  }
  function paint(anim) { if (!here()) return; calm(); const on = S.movie && !S.opening; put('vs-rec', on ? card() : empty()); if (on) { slots(S); steps(anim); } else ['vs-model', 'vs-save', 'vs-upload'].forEach((id) => put(id, '')); }
  function gauge() { const j = S.job, w = here() && j && HC.$('.vs-work', host); if (!w) return; const p = Math.min(99, Math.floor(j.p * 100)), b = HC.$('.vs-bar', w); b.setAttribute('aria-valuenow', p); b.style.setProperty('--p', p); HC.$('.vs-left', w).textContent = !j.left ? T('ready') : `${p}% · ${j.left < 50 ? T('soon') : T('left', { n: Math.round(j.left / 60) || 1 })}`; }

  /* ---------- pressing things ---------- */
  /* Saving can take a while. w remembers what it was for: the recording, its parts, the model. If another recording or model
     is on screen when it's done, nothing there is marked as saved, and nothing is said. */
  const ticket = () => ({ s: S, x: now(), model: S.model }), still = (w) => S === w.s && (S.same === w.x || S.small === w.x) && S.model === w.model, wait = (ms) => new Promise((ok) => root.setTimeout(ok, ms));
  function saved(p, w) {
    if (!p) return; p.kept = true; if (!still(w) || p.saved) return;
    p.saved = true; const whole = w.x.parts.every((q) => q.saved);
    root.setTimeout(() => { if (S !== w.s) return; steps(); if (!whole || w.s.cheered || !still(w) || now() !== w.x) return; w.s.cheered = true; const up = here() && HC.$('#vs-upload', host); if (up) { HC.burst(HC.$('.hx', up), 14); show(up); } HC.flyBy(); }, 80);
  }
  const tell = (t) => { const el = here() && HC.$('#vs-saved', host); if (el) { el.textContent = t; el.hidden = !t; } };
  /* In a Claude preview a page can't start a download itself: Claude saves the file, and asks first. False: it didn't. */
  async function inPreview(k, w = ticket()) { const x = w.x, p = x.parts[k], filename = name(k, x.parts.length, p.type, w.model), cant = () => { if (still(w)) tell(T('viewer')); return false; }; let d = null; tell(''); try { d = await Promise.race([root.claude.use('downloads'), new Promise((ok) => root.setTimeout(ok, 12000, null))]); } catch (e) { d = null; } if (!d || p.type === 'mov') return cant(); try { await d.save({ filename, data: p.blob }); saved(p, w); return true; } catch (e) { return !e || e.code !== 'declined' ? cant() : false; } }
  /* Every part, one after another. Browsers that get them all at once keep only the last. */
  async function every() {
    const w = ticket(), { parts } = w.x, n = parts.length; if (w.x.saving) return; w.x.saving = true; steps();
    for (let k = 0; k < n && still(w); k++) {
      if (PREVIEW) { if (!(await inPreview(k, w))) break; continue; }
      const a = HC.h(`<a hidden href="${parts[k].url}" download="${esc(name(k, n, parts[k].type, w.model))}"></a>`); doc.body.appendChild(a); a.click(); a.remove(); saved(parts[k], w); if (k < n - 1) await wait(n > 12 ? 500 : 800);
    }
    w.x.saving = false; if (S === w.s) steps();
  }
  function play(k, btn) {
    const li = btn.closest('.vs-part'), old = HC.$('video', li); HC.$$('.vs-part', host).forEach((x) => { const v = HC.$('video, .vs-noplay', x); if (v) v.remove(); const b = HC.$('[data-vs^="play:"]', x); b.setAttribute('aria-expanded', 'false'); b.innerHTML = `${I('play', 18)} ${esc(T('play'))}`; }); if (old) return;
    const v = doc.createElement('video'); v.controls = true; v.playsInline = true; v.src = now().parts[k].url; v.addEventListener('error', () => { if (v.isConnected) v.replaceWith(HC.h(`<p class="vs-noplay">${esc(T('noPlay'))}</p>`)); }); li.appendChild(v); btn.setAttribute('aria-expanded', 'true'); btn.innerHTML = `${I('x', 18)} ${esc(T('close'))}`; const p = v.play(); if (p && p.catch) p.catch(() => {});
  }
  const DO = {
    size(mb) { if (+mb === upTo) return; sizeTo(+mb); HC.state.pref.part = upTo; HC.save(); HC.$$('[data-vs^="size:"]', host).forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-vs') === 'size:' + upTo))); if (S.movie) recut(); },
    other() { letGo(); S = fresh(); paint(); show(host); }, next(id) { letGo(); S = fresh(id); paint(); show(host); const i = HC.$('[data-vs-file]', host); if (i) i.click(); },
    model(id) { const first = !S.model; setModel(id); steps(first); if (first && now()) show(HC.$('#vs-save', host)); },
    stop() { if (S.job) S.job.end(); steps(); }, async cut() { const s = S; s.why = ''; await cut(s); if (S === s) steps(!s.job); }, shrink() { shrink(S); steps(); }, how(id) { S.how = id; S.cheered = false; steps(true); },
    play(k, b) { play(+k, b); }, save(k) { if (PREVIEW) return inPreview(+k); const w = ticket(); saved(w.x.parts[+k], w); }, all() { every(); }
  };
  async function press(e) { const b = e.target.closest('[data-vs]'); if (!b || b.disabled) return; const [what, arg] = b.getAttribute('data-vs').split(':'); if (busy || (S.cutting && !/^(size|other)$/.test(what))) { e.preventDefault(); return; } const r = DO[what] && DO[what](arg, b); if (r && r.then) { busy = true; try { await r; } catch (x) { S = Object.assign(fresh(), { err: 'gone' }); paint(); } finally { busy = false; } } }
  const files = (e) => here() && e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], 'Files') >= 0, over = (on) => { const d = here() && HC.$('.vs-drop', host); if (d) d.classList.toggle('over', on); };
  doc.addEventListener('dragover', (e) => { if (files(e)) { e.preventDefault(); over(true); } }); doc.addEventListener('dragleave', (e) => { if (files(e) && !e.relatedTarget) over(false); });
  doc.addEventListener('drop', (e) => { if (!files(e)) return; e.preventDefault(); over(false); const f = e.dataTransfer.files; if (f.length && !S.opening && !S.job && !busy) take(f[0]); });
  doc.addEventListener('visibilitychange', () => { if (S.job && doc.visibilityState === 'visible') awake(true); });
  doc.addEventListener('hc:type', () => { if (known(S.model)) { if (here() && S.movie) steps(); return; } setModel(''); if (S.movie) steps(); else paint(); });
  root.addEventListener('beforeunload', (e) => { if (S.job || [S.same, S.small].some((x) => x && (x.saving || x.parts.some((p) => p.made && !p.kept)))) { e.preventDefault(); e.returnValue = ''; } });

  HC.splitterPage = (el) => {
    host = el;
    /* Two models may have become three on another page: a model that isn't part of the task any more is asked for again. */
    if (S.model && !known(S.model)) setModel('');
    el.innerHTML = `<p class="sr-only" id="vs-say" role="status"></p><section id="vs-rec"></section><section id="vs-model" hidden></section><section id="vs-save" hidden></section><section id="vs-upload" hidden></section><section class="blk"><h2>${esc(TT().good.h)}</h2><div class="qa">${TT().good.items.map(([q, a]) => `<details><summary><span>${esc(q)}</span>${I('chev', 16)}</summary><div><p>${esc(HC.fmt(a, { usual: named(SITE.usual) }))}</p></div></details>`).join('')}</div></section>`;
    paint(); if (S.movie && !S.film) root.requestAnimationFrame(() => film(S));
    el.addEventListener('click', press); el.addEventListener('change', (e) => { const f = e.target.matches('[data-vs-file]') && e.target.files[0]; if (f) take(f); });
  };
})(window);
