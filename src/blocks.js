/* Honeycomb Hub · blocks: the pieces every page is built from. A page in content/ is a list of blocks, each with a `kind`;
   this file draws them. Also here: clips with subtitles, pictures with markers, the step-by-step card and the helpers
   that ask two or three questions and give the answer. */
(function (root) {
  'use strict';
  const HC = root.HC, esc = HC.esc, I = HC.icon, rich = HC.rich, doc = root.document, S = HC.state;
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
  HC.mmss = mmss;

  /* ---------- files: beside the page, or carried inside it (the one-file version) ---------- */
  const urls = {};
  HC.src = (path) => {
    if (HC.variant !== 'file') return path;
    if (urls[path]) return urls[path];
    const el = doc.querySelector(`script[data-file="${path}"]`);
    if (!el) return path;
    const bin = root.atob(el.textContent.trim()), a = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    return (urls[path] = root.URL.createObjectURL(new root.Blob([a], { type: 'video/mp4' })));
  };

  /* ---------- clips ----------
     Subtitles in the language on screen sit under the picture, where they never cover it; full screen, the browser shows
     them over it. They come with the page, so they work in every version of the hub. */
  HC.clip = (id) => { const c = HC.site.clips[id]; return c ? Object.assign({ id }, c, HC.D.clips[id]) : null; };
  HC.video = (id, o) => {
    const c = HC.clip(id); if (!c) return '';
    const box = (o && o.fit) || !c.size ? '' : ` style="aspect-ratio:${c.size[0]}/${c.size[1]}"`;
    return `<figure class="vid${o && o.big ? ' big' : ''}" data-clip="${esc(id)}"><div class="vbox"${box}><video playsinline preload="none" poster="${esc(c.poster)}" aria-label="${esc(c.title)}"></video>
      <button type="button" class="vplay" data-play><span class="vp-ic">${HC.art.hex(I('play', 18))}</span><b>${HC.te('watch')}</b><i>${mmss(c.seconds)}</i></button></div>
      <p class="vcap" hidden></p>${o && o.bare && !c.note ? '' : `<figcaption>${o && o.bare ? '' : `<b>${esc(c.title)}</b>`}${c.note ? `<span>${rich(c.note)}</span>` : ''}</figcaption>`}</figure>`;
  };
  /* The guide clips, side by side, each with its title. */
  HC.guides = (ids) => `<div class="pics gds of${ids.length}">${ids.map((id) => HC.video(id)).join('')}</div>`;
  HC.playClip = (fig, o) => {
    const v = HC.$('video', fig), id = fig.getAttribute('data-clip'), c = HC.clip(id), cap = HC.$('.vcap', fig), btn = HC.$('.vplay', fig);
    if (!v || !c) return null;
    if (!v.getAttribute('src')) {
      v.src = HC.src(c.src); v.controls = true;
      const Cue = root.VTTCue, list = (HC.D.captions || {})[id] || [];
      if (Cue && v.addTextTrack && list.length) {
        const t = v.addTextTrack('captions', HC.LANGS.filter((l) => l[0] === HC.lang)[0][2], HC.lang);
        list.forEach(([a, b, text]) => t.addCue(new Cue(a, b, text)));
        t.mode = 'hidden'; cap.hidden = false; cap.innerHTML = '&nbsp;';
        t.addEventListener('cuechange', () => { const x = t.activeCues && t.activeCues[0]; cap.textContent = x ? x.text : '\u00a0'; });
        doc.addEventListener('fullscreenchange', () => { t.mode = doc.fullscreenElement === v ? 'showing' : 'hidden'; });
      }
      v.addEventListener('ended', () => { if (o && o.ended) o.ended(); });
      v.addEventListener('error', () => { cap.hidden = false; cap.textContent = HC.t('clipFail'); });
    }
    if (btn) btn.hidden = true;
    HC.$$('video').forEach((x) => { if (x !== v && !x.paused) x.pause(); });
    const p = v.play(); if (p && p.catch) p.catch(() => {});
    return v;
  };

  /* ---------- pictures ---------- */
  const legend = (marks) => (marks && marks.length ? `<ol class="legend">${marks.map((m, i) => `<li><i class="mk">${i + 1}</i><span>${rich(typeof m === 'string' ? m : m.text)}</span></li>`).join('')}</ol>` : '');
  const demoLabel = (on) => `${I(on ? 'x' : 'play', 17)} <span>${HC.te(on ? 'stopShow' : 'showMe')}</span>`;
  /* A drawing (v.mock) or a screenshot (v.shot: a name in site.json → shots, with its markers' places there). */
  HC.picture = (v) => {
    if (!v) return '';
    const cap = v.caption ? `<figcaption>${rich(v.caption)}</figcaption>` : '';
    if (v.mock) return `<figure class="pic drawn${v.play ? ' dm' : ''}"${v.alt ? ` aria-label="${esc(v.alt)}"` : ''}>${v.pick ? `<p class="pic-tip">${I('sparkle', 16)} ${HC.te('scenarioTip')}</p>` : ''}${HC.mock(v.mock, v)}${v.play ? `<p class="dm-b"><button type="button" class="btn" data-demo>${demoLabel(false)}</button></p>` : ''}${legend(v.marks)}${cap}</figure>`;
    const s = HC.site.shots[v.shot]; if (!s) return '';
    return `<figure class="pic"><button type="button" class="shot" data-zoom aria-label="${HC.te('enlarge')}: ${esc(v.alt || '')}"><img src="${esc(s.src)}" width="${s.w}" height="${s.h}" alt="${esc(v.alt || '')}" loading="lazy" decoding="async">${(s.marks || []).slice(0, (v.marks || []).length).map(([x, y], i) => `<i class="mk" style="left:${x}%;top:${y}%">${i + 1}</i>`).join('')}<span class="z-ic ${esc(s.corner || '')}">${I('zoom', 16)}</span></button>${legend(v.marks)}${cap}</figure>`;
  };
  /* A drawing that plays its clicks (v.play), like a short clip: a pointer goes from number to number, the parts that open on
     the way (data-s) come up when it's their turn, and the list beside it follows. Standing still, it shows everything. */
  const demoStop = (fig) => {
    const d = fig.hcDemo; if (!d) return; root.clearTimeout(d.t); d.c.remove(); fig.hcDemo = null; fig.classList.remove('playing', 'empty');
    HC.$$('.wait, .hit, .now', fig).forEach((e) => e.classList.remove('wait', 'hit', 'now')); HC.$('[data-demo]', fig).innerHTML = demoLabel(false);
  };
  const demoPlay = (fig) => {
    const box = HC.$('.mw', fig), marks = HC.$$('.mk', box), says = HC.$$('.legend li', fig), d = { c: HC.h(`<i class="dm-c" aria-hidden="true">${I('pointer', 26)}</i>`) }; let k = 0;
    fig.hcDemo = d; fig.classList.add('playing'); box.appendChild(d.c); HC.$('[data-demo]', fig).innerHTML = demoLabel(true);
    const up = box.getBoundingClientRect().top - 74; if (up < 0) root.scrollBy({ top: up, behavior: HC.reduced() ? 'auto' : 'smooth' }); /* the drawing is what counts */
    const next = () => {
      if (!fig.isConnected) return; k += 1; const m = marks.filter((x) => x.textContent === String(k))[0]; says.forEach((x, i) => x.classList.toggle('now', !!m && i === k - 1));
      if (!m) { fig.classList.add('empty'); d.t = root.setTimeout(() => demoStop(fig), 2400); return; }
      HC.$$('[data-s]', box).forEach((x) => x.classList.toggle('wait', +x.getAttribute('data-s') > k)); marks.forEach((x) => x.classList.toggle('hit', x === m));
      const a = m.getBoundingClientRect(), b = box.getBoundingClientRect(); d.c.style.left = `${Math.round(a.left - b.left + a.width / 2)}px`; d.c.style.top = `${Math.round(a.top - b.top + a.height / 2)}px`;
      d.t = root.setTimeout(next, 1900);
    };
    next();
  };
  doc.addEventListener('click', (e) => { const b = e.target.closest('[data-demo]'); if (!b) return; const fig = b.closest('.dm'), on = !!fig.hcDemo; HC.$$('.dm.playing').forEach(demoStop); if (!on) demoPlay(fig); });
  const pictures = (v) => (Array.isArray(v) ? v.map(HC.picture).join('') : HC.picture(v));

  /* A picture with its clip (or clips) behind a button: one place on the page for all of it. */
  const watchBtn = (c, many) => `${I('play', 17)} <span>${many ? esc(c.title) : HC.te('watchStep')}</span> <i>${mmss(c.seconds)}</i>`;
  HC.media = (v, clips) => {
    const list = [].concat(clips || []).map(HC.clip).filter(Boolean);
    if (!v) return list.map((c) => HC.video(c.id, { bare: true })).join('');
    return `<div class="media">${list.length ? `<div class="row">${list.map((c) => `<button type="button" class="btn sm m-watch" data-watch="${esc(c.id)}">${watchBtn(c, list.length > 1)}</button>`).join('')}</div>` : ''}<div class="m-pic">${pictures(v)}</div></div>`;
  };
  doc.addEventListener('click', (e) => {
    const p = e.target.closest('[data-play]');
    if (p) { const f = p.closest('.vid'); HC.playClip(f, f.hcPlay); return; }
    const w = e.target.closest('[data-watch]');
    if (!w) return;
    const box = w.closest('.media'), id = w.getAttribute('data-watch'), all = HC.$$('[data-watch]', box), on = w.getAttribute('aria-pressed') !== 'true';
    HC.$$('.vid', box).forEach((f) => { f.hidden = true; const v = HC.$('video', f); if (v) v.pause(); });
    all.forEach((b) => {
      const me = b === w && on; b.setAttribute('aria-pressed', String(me));
      b.innerHTML = me ? `${I('window', 17)} <span>${HC.te('showPicture')}</span>` : watchBtn(HC.clip(b.getAttribute('data-watch')), all.length > 1);
    });
    HC.$('.m-pic', box).hidden = on;
    if (!on) return;
    let fig = HC.$(`.vid[data-clip="${id}"]`, box);
    if (!fig) { fig = HC.h(HC.video(id, { bare: true })); box.appendChild(fig); }
    fig.hidden = false; HC.playClip(fig);
  });

  /* ---------- small pieces ---------- */
  const go = (l, cls) => { if (!l) return ''; const url = l.link ? HC.link(l.link) : ''; if (l.link) return url ? HC.ext(url, `${esc(l.label)} ${I('ext', 14)}`, cls) : `<span class="soon${cls ? ' ' + cls : ''}">${esc(l.label)} <small>${HC.te('soon')}</small></span>`; const tool = { recorder: 'record', splitter: 'scissors', 'chat-pdf': 'file' }[l.route]; if (tool) cls = `btn sm vs-go glow${tool === 'record' ? ' rec-go' : ''}`; /* where a tool helps, the way there catches the eye */ return `<a${cls ? ` class="${cls}"` : ''} href="#${esc(l.route)}">${tool ? HC.art.sheen() + I(tool, 17) : ''}${esc(l.label)} ${I('arrow', 14)}</a>`; };
  HC.go = go;
  HC.links = (list) => (list && list.length ? `<p class="links">${list.map((l) => go(l, 'lk')).join('')}</p>` : '');
  /* very: the words "Very important" above it, for the few rules nobody may break. items: short points under its text. */
  HC.callout = (c) => `<div class="note ${esc(c.tone || 'tip')}${c.very ? ' very' : ''}" role="note">${I(c.very ? 'forbid' : { warn: 'alert', no: 'no', ok: 'ok' }[c.tone] || 'bulb', c.very ? 24 : 20)}<div>${c.very ? `<p class="vip">${HC.te('very')}</p>` : ''}${c.title ? `<b>${rich(c.title)}</b>` : ''}<p>${rich(c.text)}</p>${c.items ? nums(c.items) : ''}${c.links ? HC.links(c.links) : ''}</div></div>`;
  /* Wrong and right, side by side: two screenshots, each with its sign and a line that says why. */
  const versus = (b) => `<div class="vrs">${b.items.map((x) => `<div class="vr ${esc(x.tone)}"><p class="vr-h">${I(x.tone === 'no' ? 'no' : 'ok', 20)}<b>${rich(x.t)}</b></p>${HC.picture({ shot: x.shot, alt: x.alt })}<p>${rich(x.d)}</p></div>`).join('')}</div>`;
  const dd = (b) => { const col = (cls, h, ic, list) => (list && list.length ? `<div class="${cls}"><p class="dd-h">${I(ic, 17)} ${h}</p><ul>${list.map((x) => `<li>${rich(x)}</li>`).join('')}</ul></div>` : ''); return `<div class="dd${b.do && b.dont ? '' : ' one'}">${col('do', b.heads ? rich(b.heads[0]) : HC.te('do'), 'ok', b.do)}${col('dont', b.heads ? rich(b.heads[1]) : HC.te('dont'), 'no', b.dont)}</div>`; };
  const nums = (items) => `<ol class="nums">${items.map((x, i) => `<li>${HC.art.hex(i + 1)}<div>${typeof x === 'string' ? `<p>${rich(x)}</p>` : `${x.t ? `<b>${rich(x.t)}</b>` : ''}<p>${rich(x.d)}</p>`}</div></li>`).join('')}</ol>`;
  const table = (b) => `<div class="tbl"><table><thead><tr>${b.head.map((h) => `<th scope="col">${rich(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c, i) => `<td data-l="${esc(HC.plain(b.head[i] || ''))}">${rich(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const copyBox = (b) => `<div class="cbox"><pre>${esc(b.text)}</pre><button type="button" class="btn sm" data-copy="${esc(b.text)}">${I('copy', 16)} ${HC.te('copy')}</button></div>`;
  const qa = (items) => `<div class="qa">${items.map((x) => `<details id="q-${esc(x.id)}"><summary><span>${rich(x.q)}</span>${I('chev', 16)}</summary><div><p>${rich(x.a)}</p>${x.steps ? nums(x.steps) : ''}${HC.links(x.links)}</div></details>`).join('')}</div>`;
  /* A list to tick off. Ticks stay in this browser; when all are done, there's a small celebration. num: numbered cells, with
     each title on a line of its own. An item with an id has its own address (#page/id). rule: it stands above the numbers, in
     red, with a sign instead of a number. sub: short points under its text. */
  const tick = (b, x, i, nr) => {
    const y = typeof x === 'string' ? { text: x } : x;
    return `<li${y.id ? ` id="${esc(y.id)}"` : ''}><label><input type="checkbox" data-chk="${esc(b.key)}:${i}"${S.chk[`${b.key}:${i}`] ? ' checked' : ''}><span class="ck">${HC.art.hex(I('tick', 15))}${y.rule ? `<i>${I('forbid', 17)}</i>` : nr ? `<i>${nr}</i>` : ''}</span><span class="ck-t">${y.t ? `<b>${rich(y.t)}</b> ` : ''}${rich(y.text)}${y.sub ? `<span class="ck-s">${y.sub.map((s) => `<span>${rich(s)}</span>`).join('')}</span>` : ''}</span></label>${y.link ? go(y.link, 'lk') : ''}</li>`;
  };
  const checks = (b) => `<div class="cks${b.num ? ' num' : ''}" data-key="${esc(b.key)}"><p class="cks-h"><span class="chip" data-count="${esc(b.key)}"></span><button type="button" class="btn sm ghost" data-untick="${esc(b.key)}">${I('redo', 15)} ${HC.te('untick')}</button></p>
    ${b.items.some((x) => x.rule) ? `<ul class="cks-r">${b.items.map((x, i) => (x.rule ? tick(b, x, i) : '')).join('')}</ul>` : ''}<${b.num ? 'ol' : 'ul'}>${b.items.map((x, i) => (x.rule ? '' : tick(b, x, i, b.num ? i + 1 - b.items.slice(0, i).filter((y) => y.rule).length : 0))).join('')}</${b.num ? 'ol' : 'ul'}></div>`;
  const count = () => HC.$$('[data-count]').forEach((n) => { const k = n.getAttribute('data-count'), all = HC.$$(`input[data-chk^="${k}:"]`); n.textContent = HC.t('ticked', { a: all.filter((c) => c.checked).length, n: all.length }); });
  HC.count = count;
  const ticks = (el) => el.dispatchEvent(new root.CustomEvent('hc:ticks', { bubbles: true })); /* a tick was set or taken away */
  doc.addEventListener('change', (e) => {
    const c = e.target.closest && e.target.closest('input[data-chk]'); if (!c) return;
    S.chk[c.getAttribute('data-chk')] = c.checked; HC.save(); count(); ticks(c);
    if (!c.checked) return;
    HC.burst(HC.$('.ck', c.closest('label')), 6);
    const box = c.closest('.cks');
    if (box && HC.$$('input[data-chk]', box).every((x) => x.checked)) HC.flyBy();
  });
  doc.addEventListener('click', (e) => {
    const u = e.target.closest('[data-untick]');
    if (u) { const k = u.getAttribute('data-untick') + ':'; Object.keys(S.chk).forEach((x) => { if (x.indexOf(k) === 0) delete S.chk[x]; }); HC.save(); HC.$$(`input[data-chk^="${k}"]`).forEach((c) => { c.checked = false; }); count(); ticks(u); return; }
    const c = e.target.closest('[data-copy]'); if (c) HC.copy(c.getAttribute('data-copy'), c);
  });

  /* Two models or three: chosen once, remembered, and used by every page where the answer differs. Nobody chose yet: two,
     unless those tasks are switched off right now. */
  HC.type = () => (S.pref.type === 'two' || S.pref.type === 'three' ? S.pref.type : HC.notice.off === 'two' ? 'three' : 'two');
  HC.typeSeg = (label) => `<div class="seg" role="group" aria-label="${esc(label || HC.t('type.label'))}">${['two', 'three'].map((k) => `<button type="button" data-type="${k}" aria-pressed="${HC.type() === k}">${HC.art.hex(k === 'two' ? 2 : 3)}<span>${HC.te('type.' + k)}</span></button>`).join('')}</div>`;
  doc.addEventListener('click', (e) => { const b = e.target.closest('[data-type]'); if (!b || b.getAttribute('aria-pressed') === 'true') return; S.pref.type = b.getAttribute('data-type'); HC.save(); doc.dispatchEvent(new root.CustomEvent('hc:type')); });

  /* ---------- blocks ---------- */
  const B = {
    text: (b) => `<p class="lead">${rich(b.text)}</p>`,
    nums: (b) => nums(b.items), list: (b) => `<ul class="ticks${b.tone ? ' ' + b.tone : ''}">${b.items.map((x) => `<li>${I(b.tone === 'no' ? 'no' : 'ok', 18)}<span>${rich(x)}</span></li>`).join('')}</ul>`,
    dd, table, versus, callout: HC.callout, copy: copyBox, qa: (b) => qa(b.items), checks,
    picture: (b) => HC.picture(b), pictures: (b) => `<div class="pics">${pictures(b.items)}</div>`, media: (b) => HC.media(b.picture, b.clip), clip: (b) => HC.video(b.clip, b), clips: (b) => HC.guides(b.clips),
    cards: (b) => `<div class="cards c${b.cols || Math.min(3, b.items.length)}">${b.items.map((x) => { const inner = `<span class="cd-ic">${x.n ? HC.art.hex(x.n) : HC.art.hex(I(x.icon, 19), 'soft')}</span><span><b>${rich(x.t)}</b><small>${rich(x.d)}</small></span>`; return x.route ? `<a class="card" href="#${esc(x.route)}">${inner}</a>` : x.act === 'tour' ? `<button type="button" class="card" data-tour>${inner}</button>` : `<div class="card">${inner}</div>`; }).join('')}</div>`,
    links: (b) => HC.links(b.items),
    ladder: (b) => `<ol class="ladder">${b.items.map((x, i) => `<li>${HC.art.hex(i + 1)}<div><b>${rich(x.t)}</b><p>${rich(x.d)}</p></div></li>`).join('')}</ol>`,
    helper: (b) => `<div class="helper-host" data-helper="${esc(b.id)}"></div>`,
    type: () => HC.typeSeg(), byType: (b) => `<div class="by-type" data-by>${HC.blocks(b[HC.type()])}</div>`,
    options: (b) => `<ol class="opts5">${b.items.map((x) => `<li class="${esc(x.tone || '')}"><b>${esc(x.t)}</b><span>${rich(x.d)}</span></li>`).join('')}</ol>`,
    html: (b) => b.html
  };
  const one = (b) => { const f = B[b.kind]; if (!f) return ''; const inner = f(b); return b.title && b.kind !== 'callout' ? `<section class="blk"${b.id ? ` id="${esc(b.id)}"` : ''}><h2>${rich(b.title)}</h2>${b.lead ? `<p>${rich(b.lead)}</p>` : ''}${inner}</section>` : b.id ? `<section class="blk" id="${esc(b.id)}">${inner}</section>` : inner; };
  HC.blocks = (list) => (list || []).map(one).join('');
  HC.addBlock = (kind, f) => { B[kind] = f; };
  HC.nums = nums;

  /* ---------- a helper: a few questions, then what to select or do ----------
     f: { title, intro, start, nodes: { id: { q, help, options: [{ label, to }] } or { tone, value, text, links } } } */
  HC.helper = (host, f) => {
    const box = HC.h(`<section class="helper"><header><h2>${I('sparkle', 20)} <span>${rich(f.title)}</span></h2><button type="button" class="btn sm ghost" data-again hidden>${I('redo', 15)} ${HC.te('again')}</button></header>${f.intro ? `<p class="hp-in">${rich(f.intro)}</p>` : ''}<p class="hp-path"></p><div class="hp-b" aria-live="polite"></div></section>`);
    host.replaceChildren(box);
    let path = [];
    const paint = (moved) => {
      const node = f.nodes[path.length ? path[path.length - 1].to : f.start], b = HC.$('.hp-b', box);
      HC.$('.hp-path', box).innerHTML = path.map((p, i) => `<button type="button" data-step="${i}">${rich(p.label)}</button>`).join('');
      HC.$('[data-again]', box).hidden = !path.length;
      b.innerHTML = node.value ? `<div class="hp-r ${esc(node.tone || 'ok')}" tabindex="-1"><p class="hp-v">${HC.art.hex(I({ stop: 'x', no: 'no', ok: 'tick', go: 'arrow' }[node.tone] || 'tick', 18))}<b>${rich(node.value)}</b></p><p>${rich(node.text)}</p>${HC.links(node.links)}</div>`
        : `<div class="hp-q" tabindex="-1"><h3>${rich(node.q)}</h3>${node.help ? `<p>${rich(node.help)}</p>` : ''}<div class="hp-o">${node.options.map((o, i) => `<button type="button" data-opt="${i}">${rich(o.label)}</button>`).join('')}</div></div>`;
      if (moved && b.firstElementChild) b.firstElementChild.focus({ preventScroll: true });
    };
    box.addEventListener('click', (e) => {
      const o = e.target.closest('[data-opt]'), s = e.target.closest('[data-step]');
      if (o) { const node = f.nodes[path.length ? path[path.length - 1].to : f.start], x = node.options[+o.getAttribute('data-opt')]; path.push({ label: x.label, to: x.to }); paint(true); }
      else if (s) { path = path.slice(0, +s.getAttribute('data-step')); paint(true); }
      else if (e.target.closest('[data-again]')) { path = []; paint(true); }
    });
    paint(false);
  };

  /* ---------- step by step: the honey trail, one card, Back and Next (and the arrow keys) ---------- */
  HC.stepper = (host, key, steps, render) => {
    const pos = () => Math.max(0, Math.min(steps.length - 1, S.pos[key] || 0)), n = steps.length;
    const wrap = HC.h('<div class="stepper"></div>'); host.appendChild(wrap);
    const seen = S.pos[key + ':seen'] = Math.max(S.pos[key + ':seen'] || 0, 0);
    let last = -1, far = seen;
    const paint = (moved) => {
      const at = pos(); far = Math.max(far, at); S.pos[key + ':seen'] = far; HC.save();
      const back = last > at;
      wrap.innerHTML = `${HC.art.trail(steps.map((s, i) => ({ label: s.short || s.title, seen: i < far || i < at })), at, { from: last })}
        <div class="st-card${moved && !HC.reduced() ? (back ? ' from-l' : ' from-r') : ''}">${render(steps[at], at)}</div>
        <nav class="st-nav" aria-label="${HC.te('steps')}">${at ? `<button type="button" class="btn" data-go="${at - 1}">${I('back', 18)} ${HC.te('back')}</button>` : '<span></span>'}<span class="st-n">${HC.te('stepOf', { a: at + 1, n })}</span>${at < n - 1 ? `<button type="button" class="btn pri" data-go="${at + 1}">${HC.te('next')} ${I('arrow', 18)}</button>` : `<button type="button" class="btn" data-go="0" data-fresh>${I('redo', 17)} ${HC.te('again')}</button>`}</nav>`;
      HC.art.playTrail(HC.$('.trail', wrap));
      if (moved && at === n - 1) root.setTimeout(() => HC.burst(HC.$('.trail .cur .hx', wrap), 14), 500);
      last = at;
      wrap.dispatchEvent(new root.CustomEvent('hc:step', { bubbles: true, detail: { step: steps[at], at, moved: !!moved } }));
    };
    const to = (i) => {
      if (!wrap.isConnected || i < 0 || i >= n || i === pos()) return;
      S.pos[key] = i; paint(true);
      const top = wrap.getBoundingClientRect().top;
      if (top < 0) wrap.scrollIntoView({ block: 'start', behavior: HC.reduced() ? 'auto' : 'smooth' });
    };
    wrap.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (!b) return; if (b.hasAttribute('data-fresh')) far = 0; /* the next task: the honey runs out and the trail starts again */ const fwd = b.classList.contains('pri'); to(+b.getAttribute('data-go')); const f = HC.$(fwd ? '.st-nav .pri' : '.st-nav .btn', wrap); if (f && b.closest('.st-nav')) f.focus({ preventScroll: true }); });
    const keys = (e) => {
      if (!wrap.isConnected) { doc.removeEventListener('keydown', keys); return; }
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || /^(INPUT|TEXTAREA|SELECT|VIDEO)$/.test((doc.activeElement || {}).tagName || '') || doc.querySelector('dialog[open]')) return;
      if (e.key === 'ArrowRight') to(pos() + 1); else if (e.key === 'ArrowLeft') to(pos() - 1);
    };
    doc.addEventListener('keydown', keys);
    paint(false);
    return { to };
  };

  /* A screenshot opens full size on a click, so its small print can be read. */
  doc.addEventListener('click', (e) => {
    const z = e.target.closest('[data-zoom]'); if (!z) return;
    let d = doc.getElementById('zoom');
    if (!d) { d = HC.h('<dialog id="zoom" class="zoom"></dialog>'); d.addEventListener('click', () => d.close()); doc.body.appendChild(d); }
    const img = HC.$('img', z);
    d.innerHTML = `<img src="${esc(img.currentSrc || img.src)}" alt="${esc(img.alt)}"><button type="button" aria-label="${HC.te('close')}">${I('x', 20)}</button>`;
    d.showModal();
  });
})(window);
