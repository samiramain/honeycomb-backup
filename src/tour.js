/* Honeycomb Hub · the tour: one minute through the real pages. A light moves from stop to stop, and a small card says what is
   there. It offers itself once, when someone first opens the home page. After that it starts from the menu, from Onboarding
   and from Get help. The words are in content/<lang>/ui.mjs → tour. */
(function (root) {
  'use strict';
  const HC = root.HC, I = HC.icon, doc = root.document, S = HC.state;
  /* Each stop: its page, and what lights up there. The first one that is on screen counts: a computer has the sections on the
     left, a phone has the bar at the bottom. side: where the card goes if there is room. */
  const STOPS = [
    { page: 'home', el: ['.rail', '.tabs [data-tab="menu"]'], side: 'right' },
    { page: 'home', el: ['.rail [data-sec="onboarding"]', '.tabs [data-tab="onboarding"]'], side: 'right' },
    { page: 'home', el: ['.pick'] },
    { page: 'home', el: ['.hero [data-spot]'] },
    { page: 'task', el: ['.trail'] },
    { page: 'rating-check', el: ['.rc-o'], side: 'left' },
    { page: 'qm-team', el: ['.qm-top'] }
  ], N = STOPS.length;
  let d = null, at = -1, turn = 0, back = null, target = null; /* at: -1 is the welcome, N the goodbye */
  const $ = (s) => HC.$(s, d), here = (id) => HC.$(`#view .page.p-${id}`), seen = (e) => !!e && e.getClientRects().length > 0;
  const shown = (id) => new Promise((ok) => { const t0 = Date.now(), look = () => (here(id) || Date.now() - t0 > 1500 ? ok() : root.setTimeout(look, 16)); look(); });

  /* The light around the target, and the card beside it. Says whether there was room next to the target. */
  const place = () => {
    if (!d || !d.open) return true;
    const vw = doc.documentElement.clientWidth, vh = root.innerHeight, light = $('.tour-l'), card = $('.tour-c'), cw = card.offsetWidth, ch = card.offsetHeight, r = target && target.isConnected ? target.getBoundingClientRect() : null;
    const set = (e, x, y, w, h) => { e.style.left = `${Math.round(x)}px`; e.style.top = `${Math.round(y)}px`; if (w !== undefined) { e.style.width = `${Math.round(w)}px`; e.style.height = `${Math.round(h)}px`; } };
    d.classList.toggle('mid', !r);
    if (!r) { set(light, vw / 2, vh / 2, 0, 0); set(card, (vw - cw) / 2, Math.max(12, (vh - ch) / 2)); return true; }
    const l = Math.max(r.left - 8, 5), t = Math.max(r.top - 8, 5), e = Math.min(r.right + 8, vw - 5), b = Math.min(r.bottom + 8, vh - 5), into = (mid, size, max) => Math.max(12, Math.min(mid - size / 2, max - size - 12));
    const x = into((l + e) / 2, cw, vw), y = into((t + b) / 2, ch, vh), spots = { right: [e + 16, y], left: [l - 16 - cw, y], below: [x, b + 16], above: [x, t - 16 - ch] };
    const fits = (k) => spots[k] && spots[k][0] >= 10 && spots[k][1] >= 10 && spots[k][0] + cw <= vw - 10 && spots[k][1] + ch <= vh - 10;
    const k = [STOPS[at] && STOPS[at].side, 'below', 'above', 'right', 'left'].filter(fits)[0];
    set(light, l, t, e - l, b - t); set($('.tour-b'), Math.min(e - 16, vw - 48), Math.max(t - 20, 2)); set(card, ...(k ? spots[k] : [into(vw / 2, cw, vw), vh - ch - 12])); return !!k;
  };

  const paint = () => {
    const hello = at < 0, bye = at >= N, x = hello ? HC.t('tour.hello') : bye ? HC.t('tour.bye') : HC.t('tour.stops')[at], pri = $('[data-t="on"]'), sec = $('[data-t="off"]');
    d.classList.toggle('stops', !hello && !bye);
    $('.tour-n').textContent = hello || bye ? '' : HC.t('tour.stop', { a: at + 1, n: N });
    $('#tour-t').textContent = x.t; $('#tour-d').textContent = x.d;
    HC.$$('.tour-p i', d).forEach((i, k) => i.classList.toggle('on', k <= at));
    pri.innerHTML = `${HC.esc(hello || bye ? x.go : at === N - 1 ? HC.t('done') : HC.t('next'))} ${I('arrow', 16)}`;
    sec.textContent = hello ? x.no : bye ? x.task : HC.t('back'); sec.hidden = at === 0;
  };
  const go = async (i) => {
    const my = ++turn, stop = STOPS[i]; at = i;
    if (stop && !here(stop.page)) { HC.go2(stop.page); await shown(stop.page); if (my !== turn || !d.open) return; }
    const page = HC.$('#view .page'); if (page) page.classList.add('still'); /* it stands where it will stay */
    target = stop ? stop.el.map((s) => HC.$(s)).filter(seen)[0] || null : null;
    const show = (block) => { if (target && target.closest('#view')) target.scrollIntoView({ block, behavior: 'auto' }); };
    show('center'); paint(); if (!place()) { show('start'); place(); } /* a small screen: the target goes up, so the card fits under it */
    if (at === N) HC.burst($('.tour-c .bee'), 16);
  };
  const end = (route) => {
    turn++; if (!d || !d.open) return; d.close(); target = null;
    if (route) { back = null; HC.go2(route); return; }
    const f = back && back !== doc.body && back.isConnected && seen(back) ? back : HC.$('#view h1'); back = null; if (f) f.focus({ preventScroll: true });
  };
  const on = () => { if (at < N) go(at + 1); else end('onboarding'); };
  const off = () => { if (at < 0) end(); else if (at < N) go(at - 1); else end('task'); };

  const open = (i) => {
    if (d && d.open) return;
    if (!d) {
      d = HC.h('<dialog class="tour" aria-labelledby="tour-t" aria-describedby="tour-d"></dialog>'); doc.body.appendChild(d);
      d.addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b) ({ on, off, end: () => end() })[b.getAttribute('data-t')](); });
      d.addEventListener('cancel', (e) => { e.preventDefault(); end(); });
      d.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' && at < N) { e.preventDefault(); on(); } else if (e.key === 'ArrowLeft' && at > 0) { e.preventDefault(); go(at - 1); } });
      root.addEventListener('resize', place); root.addEventListener('scroll', place, { passive: true });
      /* Someone uses the browser's Back: the tour makes way. */
      root.addEventListener('hashchange', () => { if (!d.open) return; const id = (root.location.hash || '#home').slice(1).split('/')[0], stop = STOPS[at]; if (!stop || stop.page !== id) { turn++; d.close(); target = null; back = null; } });
    }
    d.innerHTML = `<i class="tour-l"></i><span class="tour-b" aria-hidden="true">${HC.art.bee()}</span><div class="tour-c"><span class="tour-w" aria-hidden="true">${HC.art.bee()}</span><button type="button" class="ib" data-t="end" aria-label="${HC.te('tour.end')}">${I('x', 20)}</button>
      <div aria-live="polite"><p class="tour-n"></p><h2 id="tour-t"></h2><p id="tour-d"></p></div><p class="tour-p" aria-hidden="true">${'<i></i>'.repeat(N)}</p><div class="row"><button type="button" class="btn ghost" data-t="off"></button><button type="button" class="btn pri" data-t="on"></button></div></div>`;
    back = doc.activeElement; S.pref.tour = 1; HC.save(true); at = i; target = null; paint(); d.classList.add('first'); d.showModal(); place(); go(i); $('[data-t="on"]').focus({ preventScroll: true });
    root.setTimeout(() => d.classList.remove('first'), 60); /* from here on the light glides */
  };

  const busy = () => doc.hidden || !here('home') || !!doc.querySelector('dialog[open]') || /^(INPUT|TEXTAREA|SELECT)$/.test((doc.activeElement || {}).tagName || '');
  let asked = 0;
  HC.tour = {
    stops: STOPS, isOpen: () => !!(d && d.open),
    start: () => open(0),
    /* Once per browser, and only where the answer can be remembered. */
    offer: () => { if (S.pref.tour || !HC.saves) return; root.clearTimeout(asked); asked = root.setTimeout(() => { if (!S.pref.tour && !busy()) open(-1); }, 900); }
  };
  doc.addEventListener('visibilitychange', () => { if (!doc.hidden && here('home')) HC.tour.offer(); });
})(window);
