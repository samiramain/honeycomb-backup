/* Honeycomb Hub · Chat to PDF. A button for the bookmarks bar that saves a ChatGPT or Gemini share link as a PDF. This file draws
   the button, a small browser with two made-up chats to try it in, and a form that takes the task ID along. The program itself is in
   chat-to-pdf/; the build puts it into the page's data once (site.pdf), for the button and for both examples.
   Words: content/<lang>/tools.mjs → pdf. The rest of the page: content/<lang>/pages.mjs → chat-pdf. */
(function (root) {
  'use strict';
  const HC = root.HC, esc = HC.esc, I = HC.icon, rich = HC.rich, KIT = HC.site.pdf;
  const TT = () => HC.D.tools.pdf, T = (k) => esc(TT()[k]), name = () => HC.navName('chat-pdf');
  /* The button's address is the whole program. Only the signs that would end or change it are written differently. */
  let mark = '';
  HC.pdfMark = () => mark || (mark = 'javascript:' + `(()=>{${KIT.code}})()`.replace(/[%#"\\\s]|[^\x20-\x7e]/g, (c) => (c === '\\' ? c : root.encodeURIComponent(c))));
  const example = (n) => KIT.demo[n].replace('%CODE%', () => KIT.code.replace(/<\/script/gi, '<\\/script'));
  /* The examples are in English, like the apps' own buttons. */
  const CHATS = { gpt: ['Rain jacket check', 'chat.example/share/6b41c7e2'], gemini: ['Pace for a 10 km run', 'assistant.example/share/6f1c2d9ab304'] };
  const GRIP = `<svg width="11" height="19" viewBox="0 0 12 20" fill="currentColor" aria-hidden="true">${[3, 10, 17].map((y) => `<circle cx="3" cy="${y}" r="2"/><circle cx="9" cy="${y}" r="2"/>`).join('')}</svg>`;

  const get = () => `<div class="pdf-w"><div class="pdf">
      <section class="pdf-get">
        <h2>${T('drag')}</h2><p class="pdf-drag">${I('arrow', 26)}<a class="btn pri pdf-grab" draggable="true" href="#chat-pdf/how">${GRIP}<i></i><span>${esc(name())}</span></a></p><p class="pdf-tip" role="status"></p><p class="pdf-once">${rich(TT().once)}</p>
        <details class="pdf-alt"><summary>${T('other')} ${I('chev', 15)}</summary><p>${rich(HC.fmt(TT().otherText, { name: name() }))}</p><button type="button" class="btn sm" data-pdf-code>${I('copy', 16)} ${T('code')}</button></details>
        <p class="pdf-phone">${I('window', 22)}<span>${T('phone')}</span></p>
      </section>
      <section class="pdf-try" aria-label="${T('example')}">
        <div class="pdf-win"><div class="pdf-tabs" role="tablist">${Object.keys(CHATS).map((n) => `<button type="button" role="tab" data-chat="${n}" aria-selected="${n === 'gpt'}">${CHATS[n][0]}</button>`).join('')}</div>
          <p class="pdf-url"></p><div class="pdf-marks"><button type="button" class="pdf-run go"><i></i>${esc(name())}</button><span>${T('try')}</span></div>
          <iframe class="pdf-view" title="${T('example')}" sandbox="allow-scripts"></iframe><p class="pdf-msg" role="status" hidden></p></div>
        <div class="pdf-under"><label class="pdf-sw"><input type="checkbox" role="switch" class="pdf-slip"><span>${T('slip')}</span></label><button type="button" class="btn sm ghost" data-pdf-again>${I('redo', 15)} ${T('again')}</button><small>${T('made')}</small></div>
      </section></div></div>`;

  /* A link that takes the task ID along: the button's window finds it there. */
  const SITES = [['GPT', /^https:\/\/(chatgpt\.com|chat\.openai\.com)\/(share|s|c|g)\//], ['GEMINI', /^https:\/\/(gemini\.google\.com\/(u\/\d+\/)?(share|app)\/|share\.gemini\.google\/|g\.co\/gemini\/share\/)/]];
  const open = () => `<form class="pdf-f" novalidate><label>${T('task')}<input type="text" name="id" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="90" placeholder="6771f0c2a94be1d35580ac17"></label><label>${T('share')}<input type="url" name="link" inputmode="url" autocomplete="off" spellcheck="false" placeholder="https://chatgpt.com/share/…"></label>
      <p class="pdf-tip" role="status"></p><div class="row"><output class="pdf-name"></output><a class="btn pri" data-pdf-open target="_blank" rel="noopener noreferrer" aria-disabled="true">${T('open')} ${I('ext', 16)}</a></div></form>`;
  HC.addBlock('pdf', (b) => (b.act === 'open' ? open() : get()));

  let heard = null;
  HC.pdfPage = (host) => {
    const $ = (s) => HC.$(s, host), grab = $('.pdf-grab'), tip = $('.pdf-get .pdf-tip'), view = $('.pdf-view'), run = $('.pdf-run'), msg = $('.pdf-msg'), slip = $('.pdf-slip'); let which = 'gpt', done = false, saved = '';
    grab.setAttribute('href', HC.pdfMark()); grab.addEventListener('click', (e) => { e.preventDefault(); tip.textContent = TT().dont; });
    $('[data-pdf-code]').addEventListener('click', (e) => HC.copy(HC.pdfMark(), e.currentTarget));
    /* The example: the button runs the same program as the real one. Saving is only shown. */
    const say = () => { msg.hidden = !saved; msg.innerHTML = saved ? `${T('saved')} <b>${esc(saved)}.pdf</b>` : ''; };
    const show = (n) => { which = n; done = false; saved = ''; HC.$$('[data-chat]', host).forEach((b) => b.setAttribute('aria-selected', String(b.getAttribute('data-chat') === n))); $('.pdf-url').textContent = CHATS[n][1]; run.classList.add('go'); view.srcdoc = example(n); say(); };
    const go = () => { done = true; view.contentWindow.postMessage({ cp: 'go', lang: HC.lang, slip: slip.checked }, '*'); };
    run.addEventListener('click', () => { run.classList.remove('go'); saved = ''; say(); if (!done) { go(); return; } show(which); run.classList.remove('go'); view.addEventListener('load', go, { once: true }); });
    HC.$$('[data-chat]', host).forEach((b) => b.addEventListener('click', () => show(b.getAttribute('data-chat')))); $('[data-pdf-again]').addEventListener('click', () => show(which)); slip.addEventListener('change', () => { if (done) show(which); });
    if (heard) root.removeEventListener('message', heard);
    heard = (e) => { if (!view.isConnected || e.source !== view.contentWindow || !e.data) return; if (e.data.cp === 'print') { saved = String(e.data.name).slice(0, 120); say(); } else if (e.data.cp === 'closed') { done = false; run.classList.add('go'); } };
    root.addEventListener('message', heard); show('gpt');

    const f = $('.pdf-f'), a = $('[data-pdf-open]'), hint = HC.$('.pdf-tip', f), out = $('.pdf-name');
    const link = () => {
      const id = f.elements.id.value.trim().replace(/[^\w.-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 80), url = f.elements.link.value.trim(), site = (SITES.filter(([, r]) => r.test(url))[0] || [''])[0], ok = !!(id && site);
      out.textContent = `${id || 'TASK_ID'}_${site || 'GPT'}.pdf`; hint.textContent = url && !site ? TT().not : ''; a.setAttribute('aria-disabled', String(!ok)); if (ok) a.setAttribute('href', `${url.split('#')[0]}#:~:task=${id}`); else a.removeAttribute('href');
    };
    f.addEventListener('input', link); f.addEventListener('submit', (e) => { e.preventDefault(); if (a.hasAttribute('href')) a.click(); }); link();
  };
})(window);
