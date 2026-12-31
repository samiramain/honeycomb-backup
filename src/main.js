/* Honeycomb Hub · the frame: top bar, sections on the left (a bar and a menu at the bottom on a phone), addresses
   (#page or #page/part), the search box, languages, light and dark, and the keys / ? and Ctrl+F. */
(function (root) {
  'use strict';
  if (root.HC.recPractice()) return; /* the page to practise recording on: nothing of the hub starts there */
  const HC = root.HC, esc = HC.esc, I = HC.icon, doc = root.document, S = HC.state, A = HC.art, SECTIONS = HC.site.sections;
  const app = HC.$('#app'), $ = (s) => HC.$(s, app), smooth = () => (HC.reduced() ? 'auto' : 'smooth');
  const cls = (svg, c) => svg.replace('<svg ', `<svg class="${c}" `);

  /* ---------- the frame, in the language on screen ----------
     On the left, a section opens its first page, and only the section you're in shows its pages. In the phone's menu a
     section unfolds instead. */
  const item = (s, id, k) => `<a class="nav-a${s.id === 'onboarding' && S.pos['read:' + id] ? ' seen' : ''}" href="#${id}" data-page="${id}">${s.id === 'onboarding' && k ? A.hex(k) : ''}<span>${esc(HC.navName(id))}</span></a>`;
  const tree = (menu) => SECTIONS.map((s) => {
    const many = s.pages.length > 1, inner = `${I(s.icon, 20)}<span>${HC.te('sections.' + s.id)}</span>${s.id === 'onboarding' && HC.isNew() ? `<em>${HC.te('isNew')}</em>` : ''}`;
    return `<section class="nav-s${s.id === 'onboarding' && HC.isNew() ? ' new' : ''}" data-sec="${s.id}">${menu && many ? `<button type="button" class="nav-h" data-fold aria-expanded="false">${inner}${cls(I('chev', 16), 'nav-c')}</button>` : `<a class="nav-h" href="#${s.pages[0]}"${many ? '' : ` data-page="${s.pages[0]}"`}>${inner}</a>`}${many ? `<div class="nav-l"><div>${s.pages.map((id, k) => item(s, id, k)).join('')}</div></div>` : ''}</section>`;
  }).join('') + `<button type="button" class="nav-t" data-tour>${A.bee()}<span>${HC.te('tour.start')}</span><i>${HC.te('tour.time')}</i></button>`;
  const frame = () => {
    const g = HC.link('guidelines');
    app.innerHTML = `<header class="top"><div class="top-in">
        <a class="brand" href="#home" aria-label="${HC.te('name')}">${A.logo()}<span>${HC.te('name')}</span></a>
        <div class="find" role="search">${I('search', 20)}<input id="q" type="search" role="combobox" aria-expanded="false" aria-controls="find-r" aria-label="${HC.te('search')}" placeholder="${HC.te(root.matchMedia('(max-width: 560px)').matches ? 'searchShort' : 'searchPh')}" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="120"><kbd>/</kbd><div class="find-r" id="find-r" role="listbox" aria-label="${HC.te('search')}" hidden></div></div>
        <button type="button" class="btn pri top-help" data-spot title="${HC.te('selfHelpTip')}">${I('sparkle', 18)} ${HC.te('selfHelp')}</button>
        ${HC.toWarRoom('top-wr')}
        ${HC.toRecorder('top-rec')}
        ${HC.toSplitter('top-vs')}
        ${HC.toPdf('top-pdf')}
        <div class="seg" role="group" aria-label="${HC.te('language')}">${HC.LANGS.map(([l, b, n]) => `<button type="button" data-lang="${l}" lang="${l}" title="${n}" aria-label="${n}" aria-pressed="${l === HC.lang}">${b}</button>`).join('')}</div>
        <div class="lang-m"><select aria-label="${HC.te('language')}">${HC.LANGS.map(([l, b]) => `<option value="${l}"${l === HC.lang ? ' selected' : ''}>${b}</option>`).join('')}</select>${I('chev', 14)}</div>
        <button type="button" class="ib" id="theme">${cls(I('moon', 20), 'i-moon')}${cls(I('sun', 20), 'i-sun')}</button>
      </div></header>
      <nav class="chips" aria-label="${HC.te('pages')}"></nav>
      <div class="shell"><nav class="rail" aria-label="${HC.te('hubSections')}">${tree()}</nav>
        <main class="main" id="main-content" tabindex="-1"><div id="view"></div>
          <footer class="foot"><span>${esc(HC.t('foot', { d: HC.date(HC.site.updated) }))}</span><span>${HC.te('footRule')} ${g ? HC.ext(g, HC.te('footOpen')) : ''}</span><a href="#help">${HC.te('footHelp')}</a>${HC.site.credit ? `<p class="foot-by">${A.bee()}<span>${HC.rich(HC.t('footBy', { n: `**${HC.site.credit}**` }))}</span></p>` : ''}</footer></main></div>
      <nav class="tabs" aria-label="${HC.te('hubSections')}"><a href="#home" data-tab="home">${I('home', 22)}${HC.te('sections.home')}</a><a href="#onboarding" data-tab="onboarding"${HC.isNew() ? ' class="new"' : ''}>${I('flag', 22)}${HC.te('sections.onboarding')}</a><a href="#troubleshooting" data-tab="troubleshooting" data-faq>${I('sparkle', 22)}${HC.te('selfHelp')}</a><a href="#task" data-tab="task">${I('task', 22)}${HC.te('sections.task')}</a><button type="button" data-tab="menu" aria-haspopup="dialog">${I('menu', 22)}${HC.te('menu')}</button></nav>`;
    const skip = HC.$('.skip'); if (skip) skip.textContent = HC.t('skip');
    paintTheme(); wireSearch();
  };

  /* ---------- light and dark: the new one spreads from the button ---------- */
  function paintTheme() { const b = $('#theme'); if (!b) return; const t = HC.theme(); b.setAttribute('data-mode', t); const say = HC.t(t === 'dark' ? 'themeLight' : 'themeDark'); b.setAttribute('aria-label', say); b.title = say; }
  new root.MutationObserver(paintTheme).observe(doc.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const flip = (b) => {
    const go = () => { S.pref.theme = HC.theme() === 'dark' ? 'light' : 'dark'; HC.save(true); HC.applyTheme(); paintTheme(); };
    if (!doc.startViewTransition || HC.reduced()) { go(); return; }
    const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, far = Math.hypot(Math.max(x, root.innerWidth - x), Math.max(y, root.innerHeight - y));
    doc.startViewTransition(go).ready.then(() => doc.documentElement.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`] }, { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  };

  /* ---------- the phone's menu ---------- */
  let sheet = null;
  const openMenu = () => {
    if (!sheet) { sheet = HC.h('<dialog class="sheet"></dialog>'); doc.body.appendChild(sheet); sheet.addEventListener('click', (e) => {
      const f = e.target.closest('[data-fold]');
      if (f) { const s = f.closest('.nav-s'), on = !s.classList.contains('here'); HC.$$('.nav-s', sheet).forEach((x) => { const me = x === s && on; x.classList.toggle('here', me); const h = HC.$('[data-fold]', x); if (h) h.setAttribute('aria-expanded', String(me)); }); return; }
      if (e.target === sheet || e.target.closest('[data-x], [data-tour], a[href^="#"]')) sheet.close();
    }); }
    sheet.setAttribute('aria-label', HC.t('menu'));
    sheet.innerHTML = `<header role="presentation"><b>${HC.te('menu')}</b><button type="button" class="ib" data-x aria-label="${HC.te('close')}">${I('x', 20)}</button></header><nav aria-label="${HC.te('hubSections')}">${HC.toWarRoom('nav-v', true)}${HC.toRecorder('nav-v', true)}${HC.toSplitter('nav-v', true)}${HC.toPdf('nav-v', true)}${tree(true)}</nav>`;
    mark(sheet, at.id); sheet.showModal();
    const c = HC.$('[aria-current="page"]', sheet); if (c) c.scrollIntoView({ block: 'nearest' });
  };

  /* ---------- addresses ---------- */
  const at = { id: '', anchor: '', hash: '' };
  /* Pages and parts that have a new address (content/site.json → moved): the old one still leads there. */
  const MOVED = new Map(Object.entries(HC.site.moved || {}));
  const parse = () => {
    let h = ''; try { h = root.decodeURIComponent((root.location.hash || '').replace(/^#\/?/, '')); } catch (e) { h = ''; }
    const old = h.split('/')[0], to = MOVED.get(h) || (MOVED.has(old) ? MOVED.get(old) + h.slice(old.length) : ''); if (to) { h = to; HC.setHash(h); }
    const i = h.indexOf('/'), id = i < 0 ? h : h.slice(0, i);
    return HC.ORDER.indexOf(id) >= 0 ? { id, anchor: i < 0 ? '' : h.slice(i + 1) } : { id: 'home', anchor: '' };
  };
  /* The address follows along (a step of the task) without opening the page again. */
  HC.setHash = (h) => { try { root.history.replaceState(null, '', '#' + h); } catch (e) { /* a sandboxed frame */ } at.hash = h; };
  const mark = (box, id) => {
    const sec = HC.sectionOf(id).id;
    HC.$$('.nav-s', box).forEach((s) => { const on = s.getAttribute('data-sec') === sec, h = HC.$('[data-fold]', s); s.classList.toggle('here', on); if (h) h.setAttribute('aria-expanded', String(on)); });
    HC.$$('[data-page]', box).forEach((a) => { if (a.getAttribute('data-page') === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  };
  const OWN = new Set(['task', 'videos', 'troubleshooting']); /* these pages open their parts themselves */
  const toPart = (host, a, still) => {
    const el = a && host.querySelector('#' + root.CSS.escape(a)); if (!el) return false;
    if (el.tagName === 'DETAILS') el.open = true;
    el.scrollIntoView({ block: 'start', behavior: still ? 'auto' : smooth() });
    el.classList.add('flash'); root.setTimeout(() => el.classList.remove('flash'), 1700); return true;
  };

  /* Where each page was left, so Back returns to the same spot. A click on a link starts at the top. */
  const spots = new Map(); let byLink = true;
  if ('scrollRestoration' in root.history) root.history.scrollRestoration = 'manual';
  let tick = 0; root.addEventListener('scroll', () => { if (tick) return; tick = root.requestAnimationFrame(() => { tick = 0; spots.set(at.hash, root.scrollY); }); }, { passive: true });

  const show = (o) => {
    const r = parse(), first = !at.id, same = at.id === r.id, still = o && o.still, y = o && o.y !== undefined ? o.y : root.scrollY;
    if (r.id === 'task' && r.anchor) HC.trackFor(r.anchor);
    const view = $('#view'), host = doc.createElement('div'), sec = HC.sectionOf(r.id);
    host.className = `page p-${r.id}${HC.site.wide.indexOf(r.id) >= 0 ? ' wide' : ''}${still ? ' still' : ''}`;
    HC.$$('video', view).forEach((v) => v.pause());
    view.replaceChildren(host);
    HC.renderPage(host, r.id, r.anchor);
    Object.assign(at, r, { hash: (root.location.hash || '').replace(/^#\/?/, '') });
    const rail = $('.rail'); mark(rail, r.id);
    if (sec.id === 'onboarding') { if (!HC.isNew()) { HC.$$('.nav-s.new, .tabs .new', app).forEach((x) => x.classList.remove('new')); const em = HC.$('.nav-h em', rail); if (em) em.remove(); } const n = HC.$(`[data-page="${r.id}"]`, rail); if (n && S.pos['read:' + r.id]) n.classList.add('seen'); }
    for (const [s, id] of [['.top-rec', 'recorder'], ['.top-vs', 'splitter'], ['.top-pdf', 'chat-pdf']]) { const v = $(s), inIt = r.id === id; v.classList.toggle('glow', !inIt); if (inIt) v.setAttribute('aria-current', 'page'); else v.removeAttribute('aria-current'); } /* there, it rests */
    HC.$$('.tabs [data-tab]').forEach((t) => t.setAttribute('aria-current', String(t.getAttribute('data-tab') === (/^(home|onboarding|troubleshooting)$/.test(sec.id) ? sec.id : 'menu'))));
    const chips = $('.chips'); chips.hidden = sec.pages.length < 2;
    chips.innerHTML = sec.pages.length < 2 ? '' : sec.pages.map((id) => `<a href="#${id}"${id === r.id ? ' aria-current="page"' : ''}>${esc(HC.navName(id))}</a>`).join('');
    const c = HC.$('[aria-current]', chips); if (c) chips.scrollLeft = c.offsetLeft - (chips.clientWidth - c.offsetWidth) / 2;
    doc.title = r.id === 'home' ? HC.t('name') : `${HC.plain(HC.D.pages[r.id].title)} · ${HC.t('name')}`;
    if (still) root.scrollTo(0, y);
    else if (!byLink && spots.has(at.hash)) root.scrollTo(0, spots.get(at.hash));
    else { if (!same || !r.anchor) root.scrollTo(0, 0); if (r.anchor && !OWN.has(r.id)) root.requestAnimationFrame(() => toPart(host, r.anchor, !same)); }
    /* The new page's title gets the focus: screen readers say it, and Tab goes on from there. */
    if (!first && !still && !same) { const h = HC.$('h1', host); if (h && r.id !== 'troubleshooting') h.focus({ preventScroll: true }); }
    byLink = false;
    if (r.id === 'home') HC.tour.offer();
  };
  root.addEventListener('hashchange', () => { if (HC.spot.isOpen()) HC.spot.close(true); show(); });

  /* ---------- languages ---------- */
  const setLang = (l, focus) => {
    if (l === HC.lang) return;
    S.pref.lang = l; HC.save(true); HC.setLang(l);
    if (/[?&]lang=/.test(root.location.search)) { try { root.history.replaceState(null, '', root.location.search.replace(/([?&]lang=)[\w-]+/, '$1' + l) + root.location.hash); } catch (e) { /* a sandboxed frame */ } }
    const y = root.scrollY, draw = () => { frame(); show({ still: true, y }); const b = $(focus); if (b) b.focus({ preventScroll: true }); };
    if (doc.startViewTransition && !HC.reduced()) doc.startViewTransition(draw).ready.catch(() => { /* another one came right after it */ }); else draw();
  };

  /* Two models or three: the page draws itself again for the other one. The task guide stays on the same step. */
  doc.addEventListener('hc:type', () => {
    const type = HC.type();
    if (at.id === 'splitter') return;
    if (at.id === 'task') { const T = HC.D.task, was = T[type === 'two' ? 'three' : 'two'], id = was[S.pos[`task:${type === 'two' ? 'three' : 'two'}`] || 0], k = T[type].indexOf(id); if (k >= 0) S.pos['task:' + type] = k; HC.setHash('task'); }
    show({ still: true }); const b = HC.$(`#view [data-type="${type}"]`); if (b) b.focus({ preventScroll: true });
  });

  /* ---------- the search box: the self-help's answers first, then the hub's pages ---------- */
  let hits = [], sel = -1;
  function wireSearch() {
    const q = $('#q'), box = $('#find-r'), topics = HC.D.faq.topics;
    const shut = () => { box.hidden = true; q.setAttribute('aria-expanded', 'false'); q.removeAttribute('aria-activedescendant'); sel = -1; };
    const find = () => {
      const text = q.value.trim(); if (!text) { hits = []; shut(); return; }
      const K = HC.faqKit(), f = K.find(text), p = K.pages(text), ans = f.mode === 'none' || f.mode === 'empty' ? [] : f.items.slice(0, p.items.length ? 3 : 6), pg = p.mode === 'none' || p.mode === 'empty' ? [] : p.items.slice(0, 9 - ans.length);
      hits = [...ans.map((e) => ({ r: 'troubleshooting/' + e.id, h: K.mark(e.q, f), s: `${HC.t('answer')} · ${(topics.filter((t) => t.id === e.topic)[0] || {}).label || ''}`, x: e.x })), ...pg.map((e) => ({ r: e.r, h: K.mark(e.t, p), s: e.p }))]; sel = -1;
      box.innerHTML = hits.length ? hits.map((h, i) => `<a href="#${esc(h.r)}" role="option" id="fr-${i}" aria-selected="false" tabindex="-1"${h.x ? ' class="ans"' : ''}><b>${h.h}</b><small>${esc(h.s)}</small>${h.x ? `<span>${esc(h.x.length > 120 ? h.x.slice(0, 118).trim() + '…' : h.x)}</span>` : ''}</a>`).join('') : `<p>${HC.te('nothing', { q: text })}</p>`;
      box.scrollTop = 0; box.hidden = false; q.setAttribute('aria-expanded', 'true');
    };
    const open = (i) => { const h = hits[i]; if (!h) return; q.value = ''; shut(); q.blur(); HC.go2(h.r); };
    q.addEventListener('input', find); q.addEventListener('focus', () => { if (q.value.trim()) find(); });
    q.addEventListener('keydown', (e) => {
      if (e.isComposing || e.keyCode === 229) return; /* a Korean syllable is still being typed */
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && hits.length && !box.hidden) { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + hits.length + (sel < 0 && e.key === 'ArrowUp' ? 1 : 0)) % hits.length; HC.$$('a', box).forEach((a, i) => a.setAttribute('aria-selected', String(i === sel))); q.setAttribute('aria-activedescendant', 'fr-' + sel); HC.$('#fr-' + sel, box).scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Enter') { e.preventDefault(); open(Math.max(sel, 0)); } else if (e.key === 'Escape') { if (q.value) { e.preventDefault(); q.value = ''; shut(); } else q.blur(); }
    });
    box.addEventListener('click', (e) => { const a = e.target.closest('a[id^="fr-"]'); if (!a || e.ctrlKey || e.metaKey) return; e.preventDefault(); e.stopPropagation(); open(+a.id.slice(3)); });
  }
  /* Open an address, also when it's the one already open. */
  HC.go2 = (r) => { byLink = true; if ((root.location.hash || '').replace(/^#\/?/, '') === r) show(); else root.location.hash = r; };

  /* ---------- clicks and keys ---------- */
  doc.addEventListener('click', (e) => {
    const t = e.target, spot = t.closest('[data-spot]'), l = t.closest('[data-lang]'), th = t.closest('#theme'), a = t.closest('a[href^="#"]'), m = t.closest('[data-tab="menu"]');
    if (!t.closest('.find')) { const b = $('#find-r'); if (b && !b.hidden) { b.hidden = true; $('#q').setAttribute('aria-expanded', 'false'); } }
    if (t.closest('[data-tour]')) HC.tour.start(); else if (spot) { e.preventDefault(); HC.spot.open(); } else if (l) setLang(l.getAttribute('data-lang'), `.top [data-lang="${l.getAttribute('data-lang')}"]`); else if (th) flip(th); else if (m) openMenu();
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button || a.classList.contains('skip')) return;
    if (a.hasAttribute('data-faq')) HC.faqFocus = true;
    byLink = true;
    if ((root.location.hash || '').replace(/^#\/?/, '') === a.getAttribute('href').slice(1)) { e.preventDefault(); show(); }
  });
  doc.addEventListener('change', (e) => { if (e.target.closest && e.target.closest('.lang-m')) setLang(e.target.value, '.lang-m select'); });
  HC.$('.skip').addEventListener('click', (e) => { e.preventDefault(); const m = $('#main-content'); m.focus(); m.scrollIntoView(); });
  doc.addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((doc.activeElement || {}).tagName || ''), other = doc.querySelector('dialog[open]:not(.spot), dialog.fbw[open]'), plain = !e.ctrlKey && !e.metaKey && !e.altKey;
    if (plain && !typing && !other && !HC.spot.isOpen()) { if (e.key === '/') { e.preventDefault(); $('#q').focus(); } else if (e.key === '?') { e.preventDefault(); HC.spot.open(); } }
    /* Ctrl+F or ⌘F: self-help over the page. Pressed again while it's open, it closes and the browser's own search opens. */
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.key === 'f' || e.key === 'F' || e.code === 'KeyF') && !other) { if (HC.spot.isOpen()) { HC.spot.close(); return; } e.preventDefault(); HC.spot.open(); }
  });

  frame(); show(); HC.notice.start();
})(window);
