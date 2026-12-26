/* Honeycomb Hub · Video splitter. One big screen recording goes in, small parts with clear names come out. It's made smaller
   first, so that every word stays readable, and then cut, so that no part is bigger than content/site.json → splitter says.
   It starts by itself. A recording that already fits is left alone, and one that can't be made smaller here is cut as it is.
   It never leaves the device. The work on the files themselves is in src/mp4.js. */
(function (root) {
  'use strict';
  const HC = root.HC, esc = HC.esc, I = HC.icon, rich = HC.rich, E = HC.mp4, doc = root.document, nav = root.navigator || {}, MAX = `${HC.site.splitter.max} MB`;
  /* limit: the bytes a part may have, one percent under the maximum. most: how many parts are still worth having, if the
     recording can only be cut. small: what the smaller copy keeps: its short side, its pictures a second, the most bits a
     second for a picture of 1080 × 1920 (other sizes in step) and the least for any, so that words stay sharp; and below how
     many bits a second a recording is left as it is. */
  const cfg = HC.splitter = { limit: HC.site.splitter.max * 0.99e6, most: 30, small: { side: 1080, fps: 15, bits: 9e5, least: 2e5, lean: 2.5e5 } };
  const TT = () => HC.D.tools.splitter, T = (k, v) => HC.fmt(k.split('.').reduce((a, b) => a[b], TT()), Object.assign({ max: MAX }, v));
  const MODELS = () => (HC.type() === 'three' ? [['gemini-agent', 'Gemini Agent'], ['dots', 'Dots'], ['muse', 'Muse']] : [['task', 'Task'], ['gpt', 'GPT_ShoppingResearch']]);
  const PREVIEW = HC.variant === 'artifact';
  /* The recording at hand. It lives here, not in the page: the rest of the hub can be used meanwhile.
     made: { movie, parts, how }, how: 'small' (made smaller) or 'same' (the recording's own quality). why: what kept it
     from being made smaller: a key of the words under cant, or 'off' when someone pressed Stop. */
  const fresh = (model) => ({ file: null, url: '', movie: null, err: '', opening: false, fits: false, model: model || '', made: null, why: '', job: null, film: null, cheered: false });
  let S = fresh(), host = null, busy = false;
  const here = () => (host && host.isConnected ? host : null), modelName = () => (MODELS().filter((m) => m[0] === S.model)[0] || [])[1] || '';

  const size = (b) => { const mb = b / 1e6, t = mb >= 999.5 ? `${(mb / 1000).toFixed(2)} GB` : `${mb < 99.5 ? Math.max(mb, 0.1).toFixed(1) : Math.round(mb)} MB`; return HC.lang === 'de' ? t.replace('.', ',') : t; };
  const time = (s) => { const x = Math.round(s), m = Math.floor(x / 60), p = (n) => String(n).padStart(2, '0'); return m < 60 ? `${m}:${p(x % 60)}` : `${Math.floor(m / 60)}:${p(m % 60)}:${p(x % 60)}`; };
  const all = (parts) => parts.reduce((n, p) => n + p.size, 0);
  /* task_recording_part2of4.mp4. From ten parts on it's part02of12: so they stay in order wherever files are sorted by name. */
  const name = (k, n, type, model) => `${model || S.model || 'model'}_recording${n > 1 ? `_part${String(k + 1).padStart(String(n).length, '0')}of${n}` : ''}.${type}`;
  /* A file is saved under one model's name (p.saved). For another model the same files are offered again, as not saved yet.
     p.kept remembers that it was saved at least once, under any name: then nothing is lost when the page closes, and a
     download may still be reading it. */
  const known = (id) => MODELS().some((m) => m[0] === id);
  function setModel(id) { if (S.model === id) return; S.model = id; S.cheered = false; if (S.made) S.made.parts.forEach((p) => { p.saved = false; }); }
  const say = (t) => { const el = here() && HC.$('#vs-say', host); if (el) el.textContent = HC.plain(t); };
  const result = () => T(S.made.parts.length > 1 ? 'parts' : 'one', { k: S.made.parts.length });

  /* ---------- the work ---------- */
  const forget = (parts) => { const u = (parts || []).map((p) => p.url); if (u.length) root.setTimeout(() => u.forEach((a) => URL.revokeObjectURL(a)), 6e4); };
  function letGo() { const s = S; if (s.job) s.job.end(); if (s.made) forget(s.made.parts); if (s.url) root.setTimeout(() => URL.revokeObjectURL(s.url), 6e4); }
  /* The browser itself opens a part and goes to its last picture. Only a clear no counts, not a browser that is just slow. */
  const plays = (url) => new Promise((ok) => {
    const v = doc.createElement('video'), end = (x) => { root.clearTimeout(t); ok(x); v.removeAttribute('src'); v.load(); }, t = root.setTimeout(() => end(true), 8000);
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.addEventListener('error', () => end(false)); v.addEventListener('loadeddata', () => { v.currentTime = Math.max(0, v.duration - 0.05); }); v.addEventListener('seeked', () => end(true)); v.src = url;
  });
  /* Cuts it into parts and checks them: nothing is missing, and what was made here can be played. False: there are none. */
  async function cut(s, movie, how) {
    const list = how === 'same' && movie.bytes > cfg.limit * cfg.most ? null : E.fewest(movie, cfg.limit); if (!list || (how === 'same' && list.length > cfg.most)) return false;
    const parts = list.map((p) => ({ ...p, url: URL.createObjectURL(p.blob), saved: false })), ok = await E.check(movie, list) && (how === 'same' || (await Promise.all(parts.map((p) => plays(p.url)))).every(Boolean));
    if (!ok || S !== s) { forget(parts); return false; }     /* no good, or not wanted any more */
    s.made = { movie, parts, how }; return true;
  }
  const unmake = (s) => { if (s.made) forget(s.made.parts); s.made = null; };
  /* Best is the recording itself, if an exact copy of it fits in one part. Then a smaller copy. Otherwise it's only cut. The
     picture of a WebM is always made anew: not every player knows its kind in an MP4. */
  async function start(s) {
    s.why = ''; const m = s.movie, usual = /^(avc|hvc|hev)/.test(m.codec); if (usual && m.bytes <= cfg.limit && E.split(m, 1)[0].size <= cfg.limit && await cut(s, m, 'same')) return; if (S !== s) return;
    const can = await E.able(m, usual ? cfg.small : { ...cfg.small, lean: 0 }); if (S !== s) return; if (can.ok) { shrink(s); return; }
    if (can.why !== 'lean') s.why = can.why; if (!(await cut(s, m, 'same')) && !s.why && S === s) shrink(s);
  }
  async function take(file) {
    letGo(); const s = S = Object.assign(fresh(S.movie ? '' : S.model), { file, opening: true }); paint();
    try { const m = await E.open(file); if (S !== s) return; s.url = URL.createObjectURL(file); s.movie = m; s.fits = file.size <= cfg.limit && m.kind !== 'matroska'; if (!s.fits) await start(s); }
    catch (e) { if (S !== s) return; s.err = /^Not(Readable|Found)Error$/.test(e && e.name) ? 'gone' : TT().err[e && e.code] ? e.code : 'odd'; s.file = s.movie = null; }
    if (S !== s) return; s.opening = false; paint(true); if (s.err) return;
    const h = here() && HC.$('#vs-rec h2', host); if (h) h.focus({ preventScroll: true }); if (here()) show(HC.$('#vs-rec', host)); film(s);
  }

  /* The smaller copy, in a worker so the page stays quick; where a page may not start one, in the page. */
  function shrink(s) {
    const o = { ...cfg.small, dense: cfg.limit / 8 }, t0 = Date.now(); let quit = () => {};
    const job = s.job = { p: 0, left: 0, end() { s.job = null; quit(); awake(false); } };
    const step = (p) => { if (s.job !== job) return; const spent = (Date.now() - t0) / 1000; job.p = Math.max(job.p, p); job.left = p < 0.03 ? 0 : spent / p - spent; gauge(); };
    const over = () => { s.job = null; awake(false); if (S !== s) return; if (!here()) { if (s.made) ready(); return; } steps(true); say(s.made ? result() : TT().cant[s.why][0]); const c = s.made && HC.$('.vs-verdict .chip', host); if (c) HC.burst(c, 16); };
    /* It didn't work out: the recording is cut as it is, if that makes sense. */
    const fail = async (code) => { if (s.job !== job) return; quit(); s.why = TT().cant[code] ? code : 'broke'; try { await cut(s, s.movie, 'same'); } catch (e) { unmake(s); } if (s.job === job) over(); else unmake(s); };
    const done = async (m) => {
      if (s.job !== job) return; job.p = 1; gauge();
      try { if (Math.abs(m.end - s.movie.end) > 0.5 || !(await cut(s, m, 'small'))) { fail('broke'); return; } } catch (e) { fail('broke'); return; }
      if (s.job === job) over(); else unmake(s);
    };
    const inPage = () => { let off = false; quit = () => { off = true; }; E.shrink(s.movie, { ...o, on: step, stopped: () => off }).then(done, (e) => fail(e && e.code)); };
    awake(true);
    try {
      const src = URL.createObjectURL(new Blob([`(${E.source})().serve(self)`], { type: 'text/javascript' })), w = new root.Worker(src); let up = false;
      quit = () => w.terminate(); w.onerror = (e) => { e.preventDefault(); w.terminate(); URL.revokeObjectURL(src); if (up) fail('broke'); else inPage(); };
      w.onmessage = ({ data }) => { if (data.ready) { up = true; URL.revokeObjectURL(src); w.postMessage({ file: s.file, o }); } else if (data.p !== undefined) step(data.p); else { w.terminate(); if (data.done) done(data.done); else fail(data.fail); } };
    } catch (e) { inPage(); }
  }
  /* Ready while someone reads another page: a bee says so, and leads back. */
  function ready() { const el = HC.h(`<a class="vs-ready" href="#splitter" role="status">${HC.art.bee()}<span><b>${esc(T('readyTitle'))}</b><small>${esc(T('readyText'))}</small></span>${I('arrow', 18)}</a>`), gone = () => { root.removeEventListener('hashchange', gone); el.remove(); }; doc.body.appendChild(el); root.addEventListener('hashchange', gone); }
  let glow = null, working = false;
  async function awake(on) { working = on; if (glow) { glow.release().catch(() => null); glow = null; } if (!on || !nav.wakeLock) return; let h = null; try { h = await nav.wakeLock.request('screen'); } catch (e) { /* it may go dark */ } if (h && working && !glow) glow = h; else if (h) h.release().catch(() => null); }

  /* A strip of pictures from the recording. Only for looks: where the browser can't play it, the honeycomb stays. */
  async function film(s) {
    const box = here() && HC.$('.vs-frames', host); if (!box || s.film) return;
    const m = s.movie, wide = (m.turned ? m.h / m.w : m.w / m.h) || 1.6, n = Math.max(4, Math.min(20, Math.round(box.clientWidth / (box.clientHeight * wide)))); s.film = { n, list: [] }; slots(s);
    const v = doc.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = s.url;
    const until = (type, ms) => new Promise((ok, no) => { const over = (f) => () => { root.clearTimeout(t); v.removeEventListener(type, good); v.removeEventListener('error', bad); f(); }, good = over(ok), bad = over(no), t = root.setTimeout(bad, ms); v.addEventListener(type, good); v.addEventListener('error', bad); });
    try { await until('loadeddata', 12000); const keys = E.starts(m).map((x) => x.t); let was = 0;
      for (let k = 0; k < n && S === s; k++) { const want = m.end * (k + 0.5) / n; let at = 0; for (const t of keys) if (t <= want) at = t; if (at !== was) { was = at; v.currentTime = at + 0.01; await until('seeked', 5000); } const c = doc.createElement('canvas'); c.height = 150; c.width = Math.max(1, Math.round(150 * wide)); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); s.film.list[k] = c; slots(s); }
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
  const empty = () => `${S.err ? note('no', TT().err[S.err]) : ''}<label class="vs-drop${S.opening ? ' busy' : ''}"><input class="sr-only" type="file" accept=".mp4,.mov,.m4v,.webm,.mkv,video/mp4,video/quicktime,video/webm,video/x-matroska" data-vs-file${S.opening ? ' disabled' : ''}>${art()}<b>${esc(S.opening ? T('opening') : S.model ? T('dropFor', { m: modelName() }) : T('drop'))}</b><span>${esc(T('sub'))}</span><span class="btn pri big">${I('record', 20)} ${esc(T('choose'))}</span><small>${esc(T('orDrop'))}</small></label>
    <ul class="vs-why">${[['scissors', 0], ['ok', 1], ['lock', 2]].map(([ic, k]) => `<li>${I(ic, 17)} ${esc(T('why.' + k))}</li>`).join('')}</ul>`;
  const card = () => { const m = S.movie, up = m.turned ? [m.h, m.w] : [m.w, m.h]; return `${head(1, T('yours'))}<div class="vs-file"><div class="vs-fh"><div><b>${esc(S.file.name)}</b><small>${size(S.file.size)} · ${time(m.end)} · ${up[0]} × ${up[1]}</small></div><button type="button" class="btn sm" data-vs="other">${I('redo', 15)} ${esc(T('change'))}</button></div><div class="vs-film" aria-hidden="true"><div class="vs-frames"></div><div class="vs-cuts"></div></div><div class="vs-verdict"></div></div>`; };
  /* Under the strip of pictures: how far it is, what came out, or why nothing did. */
  function verdict(anim) {
    const el = here() && HC.$('.vs-verdict', host); if (!el) return; const x = S.made, parts = (x && x.parts) || [], n = parts.length, button = (id, ic, t) => `<button type="button" class="btn sm" data-vs="${id}">${I(ic, 16)} ${esc(t)}</button>`, was = el.contains(doc.activeElement);
    if (S.fits) el.innerHTML = `<div class="vs-fits">${HC.art.bee()}<div><b>${esc(T('fits'))}</b><p>${esc(T('fitsText', { a: size(S.file.size) }))}</p></div></div>`;
    else if (S.job) { if (!HC.$('.vs-work', el)) el.innerHTML = `<div class="vs-work"><div class="vs-bar" role="progressbar" aria-label="${esc(T('working'))}" aria-valuemin="0" aria-valuemax="100"><i></i><span>${HC.art.bee()}</span></div><div class="row"><p><b class="vs-left"></b> ${esc(T('work'))}</p>${button('stop', 'x', T('stop'))}</div></div>`; }
    else if (S.why === 'off') el.innerHTML = `<div class="row vs-off"><p>${esc(T('stopped'))}</p>${button('start', 'redo', T('start'))}</div>`;
    else {
      const [t, w] = S.why ? TT().cant[S.why] : [], told = S.why ? note(S.why === 'broke' ? 'no' : 'warn', [t, x ? `${w} ${T('cutOnly')}` : w]) + (S.why === 'broke' ? `<div class="row">${button('start', 'redo', T('again'))}</div>` : '') : '';
      el.innerHTML = told + (!x ? '' : `<span class="chip ok">${I('ok', 14)} ${x.how === 'small' ? `${size(S.file.size)} → ${size(all(parts))}` : esc(T('same'))}</span><span>${rich(x.how === 'same' && n === 1 ? T(S.movie.kind === 'matroska' ? 'mkv' : 'exact') : result())}</span>`);
    }
    if (was && !el.contains(doc.activeElement)) { const h = HC.$('#vs-rec h2', host); if (h) h.focus({ preventScroll: true }); }
    const box = HC.$('.vs-cuts', host); box.className = 'vs-cuts' + (anim ? ' anim' : '') + (n > 9 ? ' tight' : '');
    box.innerHTML = n > 1 ? parts.slice(1).map((p) => `<span class="vs-cut" style="--x:${(p.from / S.movie.end * 100).toFixed(2)}%;--d:${Math.round(p.from / S.movie.end * 900)}ms"><i>${I('scissors', 15)}</i></span>`).join('') + (anim ? `<span class="vs-fly">${HC.art.bee()}</span>` : '') : '';
  }
  const which = () => `${head(2, T('which'))}<div class="row">${HC.typeSeg()}</div><div class="vs-models" role="group" aria-label="${esc(T('which'))}">${MODELS().map(([id, nm]) => `<button type="button" class="btn${S.made && !S.model ? ' pulse' : ''}" data-vs="model:${id}" aria-pressed="${id === S.model}">${id === S.model ? I('ok', 18) : ''} ${esc(nm)}</button>`).join('')}</div><p class="muted">${esc(T(S.made && !S.model ? 'whichNow' : 'whichHint'))}</p>`;
  const item = (p, k, n) => { const f = name(k, n, p.type), inner = p.saved ? `${I('ok', 18)} ${esc(T('saved'))}` : `${I('down', 18)} ${esc(T('download'))}`, cls = `btn${n > 1 || p.saved ? '' : ' pri'}`; return `<li class="vs-part${p.saved ? ' saved' : ''}" style="--i:${Math.min(k, 9)}">${jar(p.size, n > 1 ? k + 1 : '')}<div><b>${esc(n > 1 ? T('part', { k: k + 1, n }) : T('whole'))}</b><code>${esc(f)}</code><small>${size(p.size)} · ${esc(T('range', { a: time(p.from), b: time(p.to) }))}</small></div><div class="row"><button type="button" class="btn ghost" data-vs="play:${k}" aria-expanded="false">${I('play', 18)} ${esc(T('play'))}</button>${PREVIEW ? `<button type="button" class="${cls}" data-vs="save:${k}">${inner}</button>` : `<a class="${cls}" href="${p.url}" download="${esc(f)}" data-vs="save:${k}">${inner}</a>`}</div></li>`; };
  function save() {
    const { parts, movie } = S.made, n = parts.length, kept = parts.every((p) => p.saved);
    return `${head(3, T(n > 1 ? 'saveParts' : 'save'))}${n > 1 ? `<div class="vs-all"><button type="button" class="btn big${kept ? '' : ' pri'}" data-vs="all">${I(kept ? 'ok' : 'down', 20)} ${esc(T(kept ? 'allSaved' : 'all', { k: n }))}</button>${PREVIEW || kept ? '' : `<small>${esc(T('allHint'))}</small>`}</div>` : ''}
      <ol class="vs-parts">${parts.map((p, k) => item(p, k, n)).join('')}</ol><p class="vs-foot">${I('ok', 17)} ${esc(T('checked', { t: time(movie.end) }))}</p><p id="vs-saved" role="status" hidden></p>`;
  }
  const upload = () => { const n = S.made.parts.length; return `${head(4, T('upload'))}<p>${rich(T('uploadText', { what: T(n > 1 ? 'theParts' : 'theFile') }))}</p>${n > 1 ? note('warn', ['', T('leaveNone')]) : ''}<div class="row"><b>${esc(T('next'))}</b>${MODELS().filter((m) => m[0] !== S.model).map(([id, nm]) => `<button type="button" class="btn sm" data-vs="next:${id}">${esc(nm)}</button>`).join('')}</div>`; };
  function steps(anim) { if (!here() || !S.movie) return; const done = S.made && S.model; verdict(anim); put('vs-model', S.made || S.job ? which() : ''); const el = put('vs-save', done ? save() : ''); if (el) el.classList.toggle('anim', !!anim); put('vs-upload', done ? upload() : ''); if (S.job) gauge(); }
  function paint(anim) { if (!here()) return; const on = S.movie && !S.opening; put('vs-rec', on ? card() : empty()); if (on) { slots(S); steps(anim); } else ['vs-model', 'vs-save', 'vs-upload'].forEach((id) => put(id, '')); }
  function gauge() { const j = S.job, w = here() && j && HC.$('.vs-work', host); if (!w) return; const p = Math.min(99, Math.floor(j.p * 100)), b = HC.$('.vs-bar', w); b.setAttribute('aria-valuenow', p); b.style.setProperty('--p', p); HC.$('.vs-left', w).textContent = !j.left ? T('ready') : `${p}% · ${j.left < 50 ? T('soon') : T('left', { n: Math.round(j.left / 60) || 1 })}`; }

  /* ---------- pressing things ---------- */
  /* Saving can take a while. w remembers what it was for: the recording, its parts, the model. If another recording or model
     is on screen when it's done, nothing there is marked as saved, and nothing is said. */
  const ticket = () => ({ s: S, x: S.made, model: S.model }), still = (w) => S === w.s && S.made === w.x && S.model === w.model, wait = (ms) => new Promise((ok) => root.setTimeout(ok, ms));
  function saved(p, w) {
    if (!p) return; p.kept = true; if (!still(w) || p.saved) return;
    p.saved = true; const whole = w.x.parts.every((q) => q.saved);
    root.setTimeout(() => { if (S !== w.s) return; steps(); if (!whole || w.s.cheered || !still(w)) return; w.s.cheered = true; const up = here() && HC.$('#vs-upload', host); if (up) { HC.burst(HC.$('.hx', up), 14); show(up); } HC.flyBy(); }, 80);
  }
  const tell = (t) => { const el = here() && HC.$('#vs-saved', host); if (el) { el.textContent = t; el.hidden = !t; } };
  /* In a Claude preview a page can't start a download itself: Claude saves the file, and asks first. False: it didn't. */
  async function inPreview(k) { const w = ticket(), x = w.x, p = x.parts[k], filename = name(k, x.parts.length, p.type, w.model), cant = () => { if (still(w)) tell(T('viewer')); return false; }; let d = null; tell(''); try { d = await Promise.race([root.claude.use('downloads'), new Promise((ok) => root.setTimeout(ok, 12000, null))]); } catch (e) { d = null; } if (!d || p.type === 'mov') return cant(); try { await d.save({ filename, data: p.blob }); saved(p, w); return true; } catch (e) { return !e || e.code !== 'declined' ? cant() : false; } }
  /* Every part, one after another. Browsers that get them all at once keep only the last. */
  async function every() {
    const w = ticket(), { parts } = w.x, n = parts.length; if (w.x.saving) return; w.x.saving = true;
    for (let k = 0; k < n && still(w); k++) {
      if (PREVIEW) { if (!(await inPreview(k))) break; continue; }
      const a = HC.h(`<a hidden href="${parts[k].url}" download="${esc(name(k, n, parts[k].type, w.model))}"></a>`); doc.body.appendChild(a); a.click(); a.remove(); saved(parts[k], w); if (k < n - 1) await wait(800);
    }
    w.x.saving = false;
  }
  function play(k, btn) {
    const li = btn.closest('.vs-part'), old = HC.$('video', li); HC.$$('.vs-part', host).forEach((x) => { const v = HC.$('video, .vs-noplay', x); if (v) v.remove(); const b = HC.$('[data-vs^="play:"]', x); b.setAttribute('aria-expanded', 'false'); b.innerHTML = `${I('play', 18)} ${esc(T('play'))}`; }); if (old) return;
    const v = doc.createElement('video'); v.controls = true; v.playsInline = true; v.src = S.made.parts[k].url; v.addEventListener('error', () => { if (v.isConnected) v.replaceWith(HC.h(`<p class="vs-noplay">${esc(T('noPlay'))}</p>`)); }); li.appendChild(v); btn.setAttribute('aria-expanded', 'true'); btn.innerHTML = `${I('x', 18)} ${esc(T('close'))}`; const p = v.play(); if (p && p.catch) p.catch(() => {});
  }
  const DO = {
    other() { letGo(); S = fresh(); paint(); show(host); }, next(id) { letGo(); S = fresh(id); paint(); show(host); const i = HC.$('[data-vs-file]', host); if (i) i.click(); },
    model(id) { const first = !S.model; setModel(id); steps(first); if (first && S.made) show(HC.$('#vs-save', host)); },
    stop() { if (S.job) S.job.end(); S.why = 'off'; steps(); }, async start() { const s = S; unmake(s); await start(s); if (S === s) steps(!s.job); },
    play(k, b) { play(+k, b); }, save(k) { if (PREVIEW) return inPreview(+k); const w = ticket(); saved(w.x.parts[+k], w); }, all() { every(); }
  };
  async function press(e) { const b = e.target.closest('[data-vs]'); if (!b || b.disabled) return; const [what, arg] = b.getAttribute('data-vs').split(':'); if (busy) { e.preventDefault(); return; } const r = DO[what] && DO[what](arg, b); if (r && r.then) { busy = true; try { await r; } catch (x) { S = Object.assign(fresh(), { err: 'gone' }); paint(); } finally { busy = false; } } }
  const files = (e) => here() && e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], 'Files') >= 0, over = (on) => { const d = here() && HC.$('.vs-drop', host); if (d) d.classList.toggle('over', on); };
  doc.addEventListener('dragover', (e) => { if (files(e)) { e.preventDefault(); over(true); } }); doc.addEventListener('dragleave', (e) => { if (files(e) && !e.relatedTarget) over(false); });
  doc.addEventListener('drop', (e) => { if (!files(e)) return; e.preventDefault(); over(false); const f = e.dataTransfer.files; if (f.length && !S.opening && !S.job && !busy) take(f[0]); });
  doc.addEventListener('visibilitychange', () => { if (S.job && doc.visibilityState === 'visible') awake(true); });
  doc.addEventListener('hc:type', () => { if (known(S.model)) { if (here() && S.movie) steps(); return; } setModel(''); if (S.movie) steps(); else paint(); });
  root.addEventListener('beforeunload', (e) => { if (S.job || (S.made && S.made.how === 'small' && S.made.parts.some((p) => !p.kept))) { e.preventDefault(); e.returnValue = ''; } });

  HC.splitterPage = (el) => {
    host = el;
    /* Two models may have become three on another page: a model that isn't part of the task any more is asked for again. */
    if (S.model && !known(S.model)) setModel('');
    el.innerHTML = `<p class="sr-only" id="vs-say" role="status"></p><section id="vs-rec"></section><section id="vs-model" hidden></section><section id="vs-save" hidden></section><section id="vs-upload" hidden></section><section class="blk"><h2>${esc(TT().good.h)}</h2><div class="qa">${TT().good.items.map(([q, a]) => `<details><summary><span>${esc(q)}</span>${I('chev', 16)}</summary><div><p>${esc(HC.fmt(a, { max: MAX }))}</p></div></details>`).join('')}</div></section>`;
    paint(); if (S.movie && !S.film) root.requestAnimationFrame(() => film(S));
    el.addEventListener('click', press); el.addEventListener('change', (e) => { const f = e.target.matches('[data-vs-file]') && e.target.files[0]; if (f) take(f); });
  };
})(window);
