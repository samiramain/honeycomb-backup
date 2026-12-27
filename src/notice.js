/* Honeycomb Hub · the notice: messages for everyone that pop up together every time the hub is opened. content/site.json →
   notice switches each one on and off (and with it its reminders below); one with an end date goes by itself. The words are in
   content/<lang>/notice.mjs. It never comes up while someone moves around in the hub, only when they open it. */
(function (root) {
  'use strict';
  const HC = root.HC, esc = HC.esc, I = HC.icon, rich = HC.rich, doc = root.document, N = HC.site.notice, today = HC.today(), ON = N.items.filter((x) => x.on && !(x.until && today > x.until)), on = ON.length > 0;
  const W = () => HC.D.notice, words = (x) => W().items[x.id]; let d = null, back = null, going = false;

  const line = (c, ic, t) => `<p class="${c}">${I(ic, 18)}<span>${rich(t)}</span></p>`;
  const shot = (m) => (s, i) => `<button type="button" class="shot" data-zoom aria-label="${HC.te('enlarge')}: ${esc(HC.fmt(m.alt, { n: i + 1 }))}"><img src="${esc(s.src)}" width="${s.w}" height="${s.h}" alt="${esc(HC.fmt(m.alt, { n: i + 1 }))}" decoding="async"></button>`;
  /* What it looks like when it works, drawn: a question from GPT with choices to click. The picture in the thread shows part of a task. */
  const choices = () => { const row = (w, me) => `<i class="${me ? 'me' : ''}"><u></u><s style="width:${w}%"></s></i>`; return `<div class="nt-d" aria-hidden="true"><b></b>${row(46)}${row(62, true)}<b class="b2"></b>${row(54, true)}${row(40)}</div>`; };
  /* A post of the team, on the Outlier Community. */
  const post = (url, t) => HC.ext(url, `${esc(t)} ${I('ext', 14)}`, 'lk');
  /* Folded away: how to find out whether it works, with the team's pictures. */
  const more = (m, x) => `<details class="fold"><summary><span>${rich(m.t)}</span>${I('chev', 16)}</summary><div><p>${rich(m.d)}</p>
      <div class="nt-g">${m.items.map((y) => `<section><h4>${rich(y.t)}</h4><p>${rich(y.d)}</p>${line('nt-no', 'no', y.no)}${line('nt-ok', 'ok', y.yes)}</section>`).join('')}</div>
      <div class="nt-p"><figure><div class="nt-s3">${(x.pictures || []).map(shot(m)).join('')}</div><figcaption class="nt-no">${I('no', 18)}<span>${rich(m.bad)}</span></figcaption></figure><figure>${choices()}<figcaption class="nt-ok">${I('ok', 18)}<span>${rich(m.good)}</span></figcaption></figure>
        <div class="nt-w"><p>${rich(m.where)}</p><p>${rich(m.six)}</p></div></div>
      <p>${post(x.post, m.go)}</p></div></details>`;
  /* Points from a page of the hub (site.json → list): only their titles, each one a click away from its details. The rule above
     them is there too, unless it has a message of its own. */
  const points = (x) => HC.pointList(x.list, { rule: !ON.some((y) => y.strict), more: words(x).all });
  /* One message: what it is, on the left; what to do, on the right. strict: a rule nobody may break, in red. fixed: a problem
     that is solved, in green. */
  const there = (x) => `<a href="#${esc(x.more)}">${esc(words(x).what)}</a>`;
  const card = (x) => {
    const sign = x.strict ? 'forbid' : x.fixed ? 'ok' : x.icon, w = words(x), what = `<p>${rich(w.d)}${x.thread ? ` ${post(x.thread, W().go)}` : ''}${x.more ? ` ${there(x)}` : ''}</p>`, todo = (w.do || []).map((y) => line(y.tone === 'no' ? 'nt-no' : 'nt-ok', y.icon, y.t)).join('');
    return `<section class="nt-c${x.strict ? ' strict' : x.fixed ? ' fixed' : ''}" data-nt="${esc(x.id)}"><h3>${sign ? I(sign, 21) : ''}<span>${rich(w.t)}</span></h3>${todo ? `<div class="nt-g"><div>${what}</div><div>${todo}</div></div>` : what}${x.list ? points(x) : ''}${w.more ? more(w.more, x) : ''}</section>`;
  };

  /* id: the message a reminder belongs to. It comes into view, unfolded. */
  const open = (id) => {
    if (!on || (d && d.open)) return;
    if (!d) {
      d = HC.h('<dialog class="nt" aria-labelledby="nt-t"></dialog>'); doc.body.appendChild(d);
      d.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (a && (e.ctrlKey || e.metaKey || e.shiftKey)) return; if (a || e.target === d || e.target.closest('[data-x]')) { going = !!a; d.close(); } });
      d.addEventListener('close', () => {
        const left = going, b = back; going = false; back = null; if (left) return; /* a link inside it: the page it opens takes over */
        if (b && b !== doc.body && b.isConnected) b.focus({ preventScroll: true });
        if (HC.$('#view .page.p-home')) HC.tour.offer(); /* newcomers: first this, then the tour */
      });
    }
    const w = W();
    d.innerHTML = `<header role="presentation"><span class="nt-i">${HC.art.hex(I('alert', 24))}</span><div><p class="nt-tag">${esc(HC.fmt(w.tag, { d: HC.date(N.date, true) }))}</p><h2 id="nt-t" tabindex="-1">${rich(w.t)}</h2></div><button type="button" class="ib" data-x aria-label="${HC.te('close')}">${I('x', 20)}</button></header>
      <div class="nt-b" tabindex="0" role="group" aria-labelledby="nt-t">${ON.map(card).join('')}${line('nt-l', 'book', w.last)}</div>
      <footer><div class="row"><a class="btn pri big" href="#${esc(N.page)}">${esc(w.see)} ${I('arrow', 18)}</a><button type="button" class="btn big" data-x>${esc(w.ok)}</button></div><p>${rich(w.foot)}</p></footer>`;
    back = doc.activeElement; d.showModal(); HC.$('h2', d).focus({ preventScroll: true });
    const c = id && HC.$(`[data-nt="${id}"]`, d), f = c && HC.$('details', c); if (f) f.open = true; if (c && c.previousElementSibling) c.scrollIntoView({ block: 'start' });
  };

  /* While a message is on, a short reminder stays where people look for the same problem: on its pages, at its step of the
     task, in its questions and answers. */
  const strip = (x) => { const w = words(x); return `<aside class="note ${x.fixed ? 'ok' : 'no'} nt-r" role="note">${I(x.fixed ? 'ok' : 'alert', 20)}<div><b>${rich(w.now)}</b><p>${rich(w.nowD)} ${x.more ? there(x) : `<button type="button" data-notice="${esc(x.id)}">${esc(w.what)}</button>`}</p></div></aside>`; };
  const at = (place) => ON.filter((x) => (x.pages || []).indexOf(place) >= 0);
  HC.notice = {
    on, open, off: ON.map((x) => x.off).filter(Boolean)[0] || '', /* the kind of task that is switched off right now */
    start: () => { if (on) root.setTimeout(open, 250); },
    page: (host, id) => {
      const top = HC.$('.ph', host), here = at(id).concat(id === 'task' ? at('task/' + HC.type()) : []);
      if (top && here.length) top.insertAdjacentHTML('afterend', here.map(strip).join(''));
      HC.$$('.qa details[id]', host).forEach((q) => { const l = at(`${id}/${q.id}`); if (l.length) HC.$('div', q).insertAdjacentHTML('afterbegin', l.map(strip).join('')); });
    },
    step: (id) => at('task/' + id).map(strip).join(''),
    answer: (id) => ON.filter((x) => (x.answers || []).indexOf(id) >= 0).map(strip).join('')
  };
  doc.addEventListener('click', (e) => { const b = e.target.closest('[data-notice]'); if (b) open(b.getAttribute('data-notice')); });
})(window);
