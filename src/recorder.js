/* Honeycomb Hub · Screen recorder. A button for the bookmarks bar that records one run of Gemini Agent, Dots or Muse. This file draws the button
   and a small browser with a made-up agent to try it in. There, the real card, the real checks and the real counter run; only the filming
   is replaced. The program itself is in recorder/; the build puts it into the page's data once (site.rec).
   Words: content/<lang>/tools.mjs → rec, and those it shares with Chat to PDF → pdf. The rest of the page: content/<lang>/pages.mjs → recorder. */
(function (root) {
  'use strict';
  const HC = root.HC, esc = HC.esc, I = HC.icon, rich = HC.rich, KIT = HC.site.rec;
  const TT = () => HC.D.tools.rec, PT = () => HC.D.tools.pdf, T = (k) => esc(TT()[k]), P = (k) => esc(PT()[k]), name = () => HC.navName('recorder');
  /* The button's address is the whole program, and it speaks the language of the hub. Only the signs that would end or change it are written differently. */
  HC.recMark = () => 'javascript:' + `(()=>{window.RunRecorderLang='${HC.lang}';${KIT.code}})()`.replace(/[%#"\\\s]|[^\x20-\x7e]/g, (c) => (c === '\\' ? c : root.encodeURIComponent(c)));
  const GRIP = `<svg width="11" height="19" viewBox="0 0 12 20" fill="currentColor" aria-hidden="true">${[3, 10, 17].map((y) => `<circle cx="3" cy="${y}" r="2"/><circle cx="9" cy="${y}" r="2"/>`).join('')}</svg>`;
  const safe = (s) => s.replace(/<\/script/gi, '<\\/script');

  /* What runs in the small browser before the program: a film that only pretends, and Chrome's question as a drawing. */
  function stage(W) {
    const w = root, d = doc(), from = () => w.performance.now(); let t0 = 0; const h = (t, a, ...k) => { const e = d.createElement(t); Object.assign(e, a); e.append(...k); return e; };
    function doc() { return w.document; }
    const ask = () => new Promise((ok, no) => {
      const end = (f, x) => () => { q.close(); q.remove(); f(x); }, yes = h('button', { textContent: W.yes, className: 'y' }), nay = h('button', { textContent: W.no }), q = h('dialog', { className: 'cq' }, h('b', { textContent: W.allow }), h('p', { textContent: W.allowText }), h('i', {}), h('div', {}, nay, yes));
      yes.onclick = end(ok, {}); nay.onclick = end(no, { why: 'denied' }); q.oncancel = (e) => e.preventDefault(); d.body.append(q); w.setTimeout(() => { q.showModal(); yes.focus(); }, 350);
    });
    const seconds = () => (from() - t0) / 1000, bytes = () => Math.round(60000 + seconds() * 11000);
    w.RunRecorder = { film: { demo: true, able: () => '', canAsk: () => true, ask, left: async () => [], load: async () => null, drop: async () => {}, parts: () => [1], give: (n) => w.parent.postMessage({ rr: 'saved', name: n }, '*'), file: (f) => ({ size: f.bytes, seconds: f.seconds }), record: () => { t0 = from(); return { id: 'demo', begun: Promise.resolve(), blank: () => false, save: async () => true, seconds, bytes, stop: async () => ({ film: { size: [1], bytes: bytes(), seconds: seconds() }, seconds: seconds(), checked: true }) }; } } };
    const wait = (ms) => new Promise((k) => w.setTimeout(k, ms)); let next = 0;
    /* Task ID and prompt come in by themselves, so one sees the points turn green. */
    const fill = async () => { await wait(900); const R = w.RunRecorder, r = d.querySelector('[data-rr]'); if (!r || R.phase !== 'setup' || R.form.id) return; const put = (s, v) => { const e = r.shadowRoot.querySelector(s); if (e) { e.value = v; e.dispatchEvent(new w.InputEvent('input', { bubbles: true })); } }; put('input', w.pip.ID); await wait(900); if (R.phase === 'setup') put('textarea', w.pip.PROMPT); };
    w.addEventListener('message', (e) => {
      const m = e.data || {}; if (m.rr === 'go') { w.RUN(); fill(); }
      if (m.rr === 'say') { w.pip.clear(); w.pip.say(m.what === 'wrong' ? 'Hi Pip! ' + w.pip.PROMPT : m.what === 'prompt' ? w.pip.PROMPT : w.pip.ASK[next++ % w.pip.ASK.length]); }
    });
    w.setInterval(() => { const R = w.RunRecorder; w.parent.postMessage({ rr: 'at', phase: R.phase || 'off', turns: R.eye ? R.eye.turns.length : 0, busy: w.pip.busy }, '*'); }, 250);
  }
  const LOOK = '.cq{margin:12px auto auto;width:min(430px,calc(100vw - 24px));padding:18px 20px;border:1px solid #d5d7da;border-radius:6px;box-shadow:0 12px 40px rgba(0,0,0,.3);font:14px/1.45 system-ui,sans-serif;color:#1f1f1f;background:#fff}.cq::backdrop{background:rgba(20,20,20,.35)}.cq b{font-size:16px;font-weight:600}.cq p{margin:6px 0 14px}.cq>i{display:block;width:190px;height:104px;margin:0 auto 16px;border:1px solid #c6d4f5;border-radius:5px;background:linear-gradient(#f3f5f6,#f3f5f6) 0 0/40px 100% no-repeat,linear-gradient(#eceff0,#eceff0) 56px 22px/70px 11px no-repeat,linear-gradient(#0f7f74,#0f7f74) 110px 42px/64px 20px no-repeat,#fcfcfd}.cq div{display:flex;justify-content:flex-end;gap:8px}.cq button{min-height:38px;padding:6px 19px;border:0;border-radius:99px;background:#d3e3fd;color:#041e49;font:600 14px/1 system-ui,sans-serif;cursor:pointer}';
  const words = () => { const W = TT().task; return { title: W.title, text: W.text, id: PT().task, copy: W.copy, copied: W.copied, then: W.then.replace('{n}', name()) }; };
  /* The made-up agent, for the small browser or for a tab of its own. */
  const agent = (demo) => {
    const say = JSON.stringify({ demo, words: demo ? null : words() }).replace(/</g, '\\u003c'); let html = KIT.practice.replace('<script>', () => `<script>window.PRACTICE=${say}</script><script>`);
    if (demo) { const W = JSON.stringify({ allow: HC.fmt(TT().allow, { a: 'agent.example' }), allowText: TT().allowText, yes: TT().yes, no: TT().no }).replace(/</g, '\\u003c'); html = html.replace('</head>', () => `<style>${LOOK}</style></head>`).replace('</body>', () => `<script>window.RunRecorderLang='${HC.lang}';(function(root){(${safe(stage.toString())})(${W})})(window);window.RUN=()=>{${safe(KIT.code)}}</script></body>`); }
    return html;
  };

  const get = () => `<div class="pdf-w"><div class="pdf rec">
      <section class="pdf-get">
        <h2>${P('drag')}</h2><p class="pdf-drag">${I('arrow', 26)}<a class="btn pri pdf-grab" draggable="true" href="#recorder/how">${GRIP}<i></i><span>${esc(name())}</span></a></p><p class="pdf-tip" role="status"></p><p class="pdf-once">${rich(PT().once)}</p>
        <details class="pdf-alt"><summary>${P('other')} ${I('chev', 15)}</summary><p>${rich(HC.fmt(PT().otherText, { name: name() }))}</p><button type="button" class="btn sm" data-rec-code>${I('copy', 16)} ${P('code')}</button></details>
        <p class="pdf-phone">${I('window', 22)}<span>${P('phone')}</span></p>
      </section>
      <section class="pdf-try" aria-label="${T('example')}">
        <div class="pdf-win"><div class="pdf-tabs"><span>${T('tab')}</span></div>
          <p class="pdf-url">agent.example/pip</p><div class="pdf-marks"><button type="button" class="pdf-run go"><i></i>${esc(name())}</button><span>${T('try')}</span></div>
          <iframe class="pdf-view rec-view" title="${T('example')}" sandbox="allow-scripts" allow="focus-without-user-activation *"></iframe><p class="pdf-msg" role="status" hidden></p></div>
        <div class="rec-do" role="group" aria-label="${T('you')}" hidden><b>${T('you')}</b><button type="button" class="btn sm" data-say="wrong">${T('wrong')}</button><button type="button" class="btn sm" data-say="prompt">${T('prompt')}</button><button type="button" class="btn sm" data-say="next">${T('next')}</button></div>
        <div class="pdf-under"><button type="button" class="btn sm ghost" data-rec-again>${I('redo', 15)} ${P('again')}</button>${HC.variant === 'artifact' ? '' : `<button type="button" class="btn sm ghost rec-real" data-rec-real>${I('ext', 15)} ${T('real')}</button>`}<small>${T('made')}</small></div>
      </section></div></div>`;
  HC.addBlock('rec', () => get());

  let heard = null;
  /* For a real recording: the same agent in a tab of its own, with a made-up task beside it. It needs an ordinary address, because Chrome opens the
     recorder's small window only there. So it's the hub's own address with ?practice, and nothing of the hub is started. */
  HC.recPractice = () => {
    const doc = root.document; if (!/[?&]practice\b/.test(root.location.search)) return false; const write = () => { const html = agent(false); doc.open(); doc.write(html); doc.close(); };
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', write); else write(); return true;
  };
  HC.recPage = (host) => {
    const $ = (s) => HC.$(s, host), grab = $('.pdf-grab'), tip = $('.pdf-get .pdf-tip'), view = $('.rec-view'), run = $('.pdf-run'), msg = $('.pdf-msg'), acts = $('.rec-do'); let on = false;
    grab.setAttribute('href', HC.recMark()); grab.addEventListener('click', (e) => { e.preventDefault(); tip.textContent = PT().dont; }); $('[data-rec-code]').addEventListener('click', (e) => HC.copy(HC.recMark(), e.currentTarget));
    const fresh = () => { on = false; msg.hidden = true; acts.hidden = true; run.classList.add('go'); view.srcdoc = agent(true); };
    run.addEventListener('click', () => { run.classList.remove('go'); msg.hidden = true; if (!on) { on = true; view.contentWindow.postMessage({ rr: 'go' }, '*'); } else view.contentWindow.focus(); });
    $('[data-rec-again]').addEventListener('click', fresh); HC.$$('[data-say]', host).forEach((b) => b.addEventListener('click', () => view.contentWindow.postMessage({ rr: 'say', what: b.getAttribute('data-say') }, '*')));
    const real = $('[data-rec-real]'); if (real) real.addEventListener('click', () => root.open(`${root.location.pathname}?practice&lang=${HC.lang}`, '_blank', 'noopener'));
    if (heard) root.removeEventListener('message', heard);
    heard = (e) => {
      if (!view.isConnected || e.source !== view.contentWindow || !e.data) return; const m = e.data;
      if (m.rr === 'saved') { msg.hidden = false; msg.innerHTML = `${T('saved')} <b>${esc(String(m.name).slice(0, 120))}</b>`; }
      if (m.rr === 'at') { const live = m.phase === 'on'; acts.hidden = !live; if (live) { const [a, b, c] = HC.$$('[data-say]', acts); a.disabled = m.turns > 0; b.disabled = m.turns > 0; c.disabled = !m.turns; } if (on && m.phase === 'off') { on = false; if (msg.hidden) run.classList.add('go'); } }
    };
    root.addEventListener('message', heard); fresh();
  };
})(window);
