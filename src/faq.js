/* Honeycomb Hub · Quick self-help: type a problem, get the team's answer as you type (content/<lang>/faq.mjs). It is a page
   (Troubleshooting) and a window over any page (the Self-help button, the ? key, Ctrl+F or ⌘F). When the answers have
   little to say, it lists the hub's pages that match. */
(function (root) {
  'use strict';
  const HC = root.HC, esc = HC.esc, I = HC.icon, doc = root.document;
  const DAY = {};

  /* One set of indexes per language, made when it's first needed. */
  const kit = () => {
    const l = HC.lang; if (DAY[l]) return DAY[l];
    const F = HC.D.faq, { s, find } = HC.search.answers(l, F, HC.EN.faq);
    const pages = s.index(HC.places(), (p, bag) => { bag(p.t, 3); bag(p.p, 0.8); bag(p.x, 0.6); return [p.t]; });
    return (DAY[l] = { find, pages: (q) => s.find(pages, q), mark: (t, r) => s.mark(t, r, esc), byId: new Map(F.entries.map((e) => [e.id, e])) });
  };
  HC.faqKit = kit;

  /* Remembered while the hub is open: Back from a page an answer opened returns to the same answer. */
  const memo = { q: '', pin: '', topic: '' };

  /* o.window: the window over a page: it starts empty each time and leaves the page's address alone. */
  HC.selfHelp = (host, o) => {
    const win = !!(o && o.window), F = HC.D.faq, K = kit(), id = win ? 'w' : 'p', m = win ? { q: '', pin: '', topic: '' } : memo;
    host.innerHTML = `<section class="faq"><div class="faq-box">${I('search', 22)}<input id="faq-${id}" type="search" role="combobox" aria-expanded="false" aria-controls="faq-l-${id}" aria-label="${HC.te('faq.label')}" placeholder="${HC.te('faq.ph')}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" maxlength="160"><button type="button" class="faq-x" aria-label="${HC.te('faq.clear')}" hidden>${I('x', 18)}</button>${win ? '' : `<span class="faq-bee" aria-hidden="true">${HC.art.bee()}</span>`}</div>
      <p class="faq-try"><b>${HC.te('faq.tryOne')}</b>${F.examples.map((x) => `<button type="button" class="faq-t" data-try="${esc(x)}">${esc(x)}</button>`).join('')}</p>
      <div class="faq-topics" role="group" aria-label="${HC.te('faq.topics')}">${F.topics.map((t) => `<button type="button" class="faq-t" data-topic="${esc(t.id)}" aria-pressed="false">${esc(t.label)}</button>`).join('')}</div>
      <p class="faq-st" role="status" aria-live="polite"></p><ul class="faq-list" id="faq-l-${id}" role="listbox" aria-label="${HC.te('faq.most')}"></ul><button type="button" class="btn sm faq-m" hidden></button><div class="faq-none" hidden></div><article class="faq-a" tabindex="-1" hidden></article><div class="faq-p" hidden></div></section>`;
    const $ = (s) => HC.$(s, host), input = $('input'), list = $('.faq-list'), ans = $('.faq-a'), st = $('.faq-st'), more = $('.faq-m'), none = $('.faq-none'), pages = $('.faq-p'), x = $('.faq-x'), bee = $('.faq-bee');
    let items = [], on = -1, all = false, r = null, shown = '';
    const topicName = (k) => (F.topics.filter((t) => t.id === k)[0] || {}).label || '';
    const LIMIT = () => (r ? (win ? 4 : 5) : m.topic ? 7 : F.popular.length);
    const answer = (e) => {
      ans.hidden = !e; if (!e) { shown = ''; return; } if (shown === e.id) return; shown = e.id;
      ans.innerHTML = `<h3>${esc(e.q)}</h3>${HC.notice.answer(e.id)}<div class="md">${e.html}</div>${e.mock ? HC.mock(e.mock) : ''}<div class="row">${e.links.map((l, i) => `<a class="btn sm${i ? '' : ' pri'}" href="#${esc(l)}">${esc(HC.placeName(l))} ${I('arrow', 16)}</a>`).join('')}${win || !HC.site.url ? '' : `<button type="button" class="btn sm ghost" data-copy="${esc(`${HC.site.url}?lang=${HC.lang}#troubleshooting/${e.id}`)}">${I('link', 15)} ${HC.te('faq.copyLink')}</button>`}</div>`;
      if (!HC.reduced() && ans.animate) ans.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.2,.8,.2,1)' });
    };
    const light = (i) => { on = i; HC.$$('li', list).forEach((li, k) => li.setAttribute('aria-selected', String(k === i))); if (i >= 0) input.setAttribute('aria-activedescendant', `faq-o-${id}-${i}`); else input.removeAttribute('aria-activedescendant'); };
    const paint = () => {
      const n = all ? items.length : LIMIT();
      list.innerHTML = items.slice(0, n).map((e, i) => `<li role="option" id="faq-o-${id}-${i}" aria-selected="false" data-i="${i}"><span>${r ? K.mark(e.q, r) : esc(e.q)}</span><small>${esc(topicName(e.topic))}</small></li>`).join('');
      input.setAttribute('aria-expanded', String(!!items.length));
      more.hidden = items.length <= LIMIT(); more.textContent = all ? HC.t('faq.less') : HC.t('faq.more', { n: items.length }); light(on < Math.min(n, items.length) ? on : -1);
    };
    const run = (keep) => {
      const q = input.value.trim(); m.q = input.value; x.hidden = !input.value; if (!keep) { all = false; m.pin = ''; }
      r = q ? K.find(q, m.topic) : null; if (r && r.mode === 'empty') r = null;
      $('.faq-try').hidden = !!r || !!m.topic; $('.faq-topics').hidden = !!r;
      items = r ? r.items : m.topic ? F.entries.filter((e) => e.topic === m.topic) : F.popular.map((k) => K.byId.get(k));
      const n = items.length;
      if (r) {
        const used = r.terms.map((t) => { const f = r.fixes.filter((y) => y[0] === t.w)[0]; return f ? f[1] : t.w; }).join(' ');
        st.innerHTML = n ? `${r.fixes.length ? esc(HC.t('faq.fixed', { q: used })) + ' · ' : ''}${esc(n === 1 ? HC.t('faq.one') : HC.t('faq.count', { n }))}${r.mode === 'closest' ? ` (${HC.te('faq.closest')})` : ''}` : '';
        on = n ? 0 : -1;
      } else { st.textContent = m.topic ? topicName(m.topic) : `${HC.t('faq.most')} · ${HC.t('faq.all', { n: F.entries.length })}`; on = m.pin ? items.findIndex((e) => e.id === m.pin) : -1; }
      none.hidden = !(r && !n); if (r && !n) none.innerHTML = `<div class="faq-e">${HC.art.bee()}<div><b>${HC.te('faq.none')}</b><p>${HC.rich(HC.t('faq.noneText'))}</p></div></div>`;
      paint(); answer(m.pin ? K.byId.get(m.pin) : r ? items[0] : null);
      const pg = r && q.length > 2 && n < 3 ? K.pages(q) : null, top = pg && pg.mode !== 'none' ? pg.items.slice(0, 4) : [];
      pages.hidden = !top.length; pages.innerHTML = top.length ? `<h3>${HC.te('faq.pages')}</h3><p class="links">${top.map((p) => `<a class="lk" href="#${esc(p.r)}">${esc(p.t)} ${I('arrow', 14)}</a>`).join('')}</p>` : '';
      if (!keep && bee && !HC.reduced() && bee.animate && !bee.getAnimations().length) bee.animate([{ transform: 'none' }, { transform: 'translateY(-7px) rotate(-8deg)' }, { transform: 'none' }], { duration: 420 });
    };
    const pick = (i, quiet) => {
      const e = items[i]; if (!e) return; m.pin = e.id; light(i); answer(e);
      if (!win) { try { root.history.replaceState(null, '', '#troubleshooting/' + e.id); } catch (err) { /* a sandboxed frame */ } }
      const b = ans.getBoundingClientRect(); if (!quiet && (b.top < 70 || b.bottom > root.innerHeight - 20)) ans.scrollIntoView({ block: win ? 'nearest' : 'start', behavior: HC.reduced() ? 'auto' : 'smooth' });
    };
    input.addEventListener('input', () => run(false));
    input.addEventListener('keydown', (e) => {
      if (e.isComposing || e.keyCode === 229) return; /* a Korean syllable is still being typed */
      const n = HC.$$('li', list).length;
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && n) { e.preventDefault(); const i = e.key === 'ArrowDown' ? (on + 1) % n : (on <= 0 ? n : on) - 1; light(i); answer(items[i]); HC.$$('li', list)[i].scrollIntoView({ block: 'nearest' }); }
      else if (e.key === 'Enter') { e.preventDefault(); pick(Math.max(on, 0)); if (root.matchMedia('(pointer: coarse)').matches) input.blur(); }
      else if (e.key === 'Escape' && input.value && !win) { e.preventDefault(); input.value = ''; run(false); }
    });
    host.addEventListener('click', (e) => {
      const li = e.target.closest('.faq-list li'), t = e.target.closest('[data-topic]'), y = e.target.closest('[data-try]');
      if (li) pick(+li.getAttribute('data-i')); else if (e.target.closest('.faq-m')) { all = !all; paint(); } else if (e.target.closest('.faq-x')) { input.value = ''; run(false); input.focus(); }
      else if (y) { input.value = y.getAttribute('data-try'); run(false); input.focus({ preventScroll: true }); }
      else if (t) { const k = t.getAttribute('data-topic'); m.topic = m.topic === k ? '' : k; HC.$$('[data-topic]', host).forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-topic') === m.topic))); run(false); }
    });
    if (!win && HC.anchor && K.byId.has(HC.anchor)) { m.pin = HC.anchor; m.q = ''; m.topic = ''; HC.anchor = ''; }
    input.value = m.q; HC.$$('[data-topic]', host).forEach((b) => b.setAttribute('aria-pressed', String(b.getAttribute('data-topic') === m.topic)));
    run(true);
    if (!win && m.pin && !input.value) root.setTimeout(() => { if (ans.isConnected && !ans.hidden) ans.scrollIntoView({ block: 'center' }); }, 60);
    return { focus: () => input.focus({ preventScroll: true }) };
  };

  /* ---------- the window ---------- */
  let d = null, back = null;
  const MAC = /Mac|iPhone|iPad/.test(root.navigator.platform || root.navigator.userAgent || '');
  HC.spot = {
    isOpen: () => !!(d && d.open),
    open() {
      if (d && d.open) return;
      if (!d) {
        d = HC.h('<dialog class="spot"></dialog>'); doc.body.appendChild(d);
        d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-x]') || e.target.closest('a[href^="#"]')) HC.spot.close(!!e.target.closest('a')); });
        d.addEventListener('close', () => { if (back && back.isConnected) back.focus({ preventScroll: true }); back = null; });
      }
      const k = HC.t('faq.keys');
      d.setAttribute('aria-label', HC.t('faq.title'));
      d.innerHTML = `<header role="presentation">${HC.art.bee()}<b>${HC.te('faq.title')}</b><button type="button" class="ib" data-x aria-label="${HC.te('close')}">${I('x', 20)}</button></header><div class="spot-b"></div><footer><span><kbd>↑</kbd><kbd>↓</kbd>${esc(k[0])}</span><span><kbd>Enter</kbd>${esc(k[1])}</span><span><kbd>Esc</kbd>${esc(k[2])}</span><span><kbd>${MAC ? '⌘' : 'Ctrl'}</kbd><kbd>F</kbd>${esc(k[3])}</span></footer>`;
      const w = HC.selfHelp(HC.$('.spot-b', d), { window: true });
      back = doc.activeElement; d.showModal(); w.focus();
    },
    close(going) { if (going) back = null; if (d && d.open) d.close(); }
  };
})(window);
