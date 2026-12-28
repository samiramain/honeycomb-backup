/* Honeycomb Hub · pages. Most pages are their blocks (content/<lang>/pages.mjs) under a title; the ones with more to them
   (Home, Onboarding, Start, Videos, the task, examples, feedback …) are drawn here. Which pages there are, and in which
   order, is content/site.json → sections. */
(function (root) {
  'use strict';
  const HC = root.HC, esc = HC.esc, I = HC.icon, rich = HC.rich, doc = root.document, S = HC.state, A = HC.art;
  const SECTIONS = HC.site.sections, ORDER = SECTIONS.reduce((a, s) => a.concat(s.pages), []);
  HC.ORDER = ORDER;
  const P = (id) => HC.D.pages[id];
  HC.sectionOf = (id) => SECTIONS.filter((s) => s.pages.indexOf(id) >= 0)[0] || SECTIONS[0];
  HC.navName = (id) => HC.plain(P(id).nav || P(id).title);
  const arrow = (n) => I('arrow', n || 16);

  /* ---------- every place in the hub, for the search and for the names on buttons ---------- */
  const SKIP = new Set(['kind', 'id', 'icon', 'tone', 'mock', 'shot', 'mode', 'alt', 'key', 'route', 'link', 'links', 'clip', 'clip2', 'clips', 'cols', 'type', 'date', 'nodes', 'start', 'pick', 'n', 'act', 'list']);
  const words = (x) => (typeof x === 'string' ? HC.plain(x) : Array.isArray(x) ? x.map(words).join(' ') : x && typeof x === 'object' ? Object.keys(x).filter((k) => !SKIP.has(k)).map((k) => words(x[k])).join(' ') : '');
  const flat = (list) => (list || []).reduce((a, b) => a.concat(b, b.kind === 'byType' ? flat(b.two.concat(b.three)) : []), []);
  HC.places = () => {
    const out = [], T = HC.D.task, sec = (id) => HC.t('sections.' + HC.sectionOf(id).id), add = (r, t, p, x) => out.push({ r, t: HC.plain(t), p, x: words(x).replace(/\s+/g, ' ').trim() });
    ORDER.forEach((id) => {
      const p = P(id), bl = flat(p.blocks), name = HC.plain(p.title);
      add(id, name, sec(id), [p.summary, p.nav, id === 'home' ? [p.hero.p, p.how.items] : bl.filter((b) => !(b.id && b.title)), id === 'glossary' ? p.items : '', id === 'qm-team' ? HC.site.qms.team.map((q) => '@' + q.name) : '', id === 'examples' ? [p.good, p.bad] : '']);
      bl.forEach((b) => { if (b.id && b.title) add(`${id}/${b.id}`, b.title, name, b.kind === 'finder' ? p.drivers : b.num ? '' : b); if (b.num) b.items.forEach((x) => add(`${id}/${x.id}`, x.t, name, [x.text, x.sub])); if (b.kind === 'qa') b.items.forEach((q) => add(`${id}/q-${q.id}`, q.q, name, [q.a, q.steps])); });
      if (p.helper) add(id, p.helper.title, name, [p.helper.intro]);
      if (id === 'task') [...new Set(T.two.concat(T.three))].forEach((k) => { const s = T.steps[k]; add('task/' + k, s.title, name, [s.name, s.do, s.note, s.more, s.two, s.three]); });
      if (id === 'videos') HC.site.clipOrder.concat(HC.site.guides).forEach((k) => add('videos/' + k, HC.clip(k).title, name, ''));
      if (id === 'updates' || id === 'start') p.items.forEach((x) => add(id, x.t, name, x.d));
      if (id === 'guidelines') HC.D.guidelines.toc.forEach((g) => add('guidelines/' + g.id, g.t, name, g.x));
    });
    return out;
  };
  /* The name of an address, for its button: a page, a part of a page or a step of the task. */
  HC.placeName = (route) => {
    const [id, a] = String(route).split('/'), p = P(id); if (!p) return route;
    if (a && id === 'task' && HC.D.task.steps[a]) return HC.plain(HC.D.task.steps[a].title);
    const b = a && flat(p.blocks).filter((x) => x.id === a && x.title)[0], n = a && !b && HC.points(id).filter((x) => x.id === a)[0];
    return HC.plain(b ? b.title : n ? n.t : p.title);
  };
  /* The points of a page's numbered list: why tasks get sent back. As a short list, there are only their titles, each one a
     click away from its details. o.rule: also the rule above the numbers. o.more: the words of a last link, to the whole page. */
  HC.points = (id) => flat(P(id).blocks).reduce((l, b) => (b.num ? l.concat(b.items) : l), []);
  HC.pointList = (id, o) => { let n = 0; return `<ol class="pts">${HC.points(id).filter((x) => o.rule || !x.rule).map((x) => `<li${x.rule ? ' class="rule"' : ''}><a href="#${esc(id)}/${esc(x.id)}">${A.hex(x.rule ? I('forbid', 16) : ++n)}<span>${rich(x.t)}</span></a></li>`).join('')}${o.more ? `<li class="more"><a href="#${esc(id)}"><span>${rich(o.more)}</span>${arrow()}</a></li>` : ''}</ol>`; };
  HC.addBlock('points', (b) => HC.pointList(b.list, { rule: true }));

  /* ---------- the top of a page ---------- */
  const head = (id, o) => {
    const p = P(id), s = HC.sectionOf(id), first = s.pages[0], k = s.id === 'onboarding' ? s.pages.indexOf(id) : 0;
    const crumb = k ? `<a href="#onboarding">${HC.te('sections.onboarding')}</a> · ${HC.te('stepOf', { a: k, n: s.pages.length - 1 })}` : id === first ? HC.te('sections.' + s.id) : `<a href="#${first}">${HC.te('sections.' + s.id)}</a>`;
    return `<header class="ph"><p class="crumb">${crumb}</p><h1 tabindex="-1">${rich(p.title)}</h1>${p.summary ? `<p class="sum">${rich(p.summary)}</p>` : ''}${p.open && !(o && o.bare) ? `<p class="row ph-b">${HC.go(p.open, p.open.big ? 'btn pri big' : 'btn')}</p>` : ''}</header>`;
  };
  const fin = (f, cls) => `<div class="fin${cls || ''}">${A.bee()}<div><b>${rich(f.t)}</b><p>${rich(f.d)}</p></div>${f.go ? `<a class="btn pri" href="#start">${esc(f.go)} ${arrow()}</a>` : ''}</div>`;
  /* The card at the end: what comes next in the hub's own order. */
  const nextCard = (id) => { const n = ORDER[ORDER.indexOf(id) + 1]; return n ? `<a class="next" href="#${n}"><span><small>${HC.te('nextUp')}</small><b>${esc(HC.navName(n))}</b></span>${arrow(20)}</a>` : ''; };

  /* The way to the Video splitter that is always in reach: in the top bar, in the phone's menu and on Home. full: also what it's for. */
  HC.toSplitter = (cls, full) => {
    const { sizes } = HC.site.splitter, say = esc(HC.fmt(P('home').hero.video, { a: HC.partSize(sizes[0]), b: HC.partSize(sizes[sizes.length - 1]) }));
    return `<a class="btn vs-go glow ${cls}" href="#splitter"${full ? '' : ` title="${say}"`}>${A.sheen()}${I('scissors', 19)}<span class="vs-go-t"><b>${esc(HC.navName('splitter'))}</b>${full ? `<small>${say}</small>` : ''}</span></a>`;
  };
  const tourButton = (cls) => `<button type="button" class="btn${cls ? ' ' + cls : ''}" data-tour>${I('eye', 18)} ${HC.te('tour.start')} <i>${HC.te('tour.time')}</i></button>`;

  const clips = () => HC.site.clipOrder;
  const R = {}, M = {}; /* R: a page's own drawing. M: what to start once it's on screen. */

  /* ---------- Home ---------- */
  const cluster = (n) => `<span class="cluster k${n}" aria-hidden="true">${A.hex('', '').repeat(n)}</span>`;
  const comb = () => `<span class="comb" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<i style="left:${(i % 3) * 23 + (i > 2 && i < 6 ? 11.5 : 0)}px;top:${Math.floor(i / 3) * 19}px">${A.hex('')}</i>`).join('')}</span>`;
  const readCount = () => { const o = SECTIONS.filter((s) => s.id === 'onboarding')[0].pages.slice(1); return { list: o, n: o.filter((id) => S.pos['read:' + id]).length }; };
  HC.isNew = () => { const r = readCount(); return r.n < r.list.length; };
  R.home = (p) => {
    const r = readCount();
    return `${HC.season()}<div class="hero"><div class="hero-c"><h1 tabindex="-1">${rich(p.hero.h)}</h1><p>${rich(p.hero.p)}</p><div class="row"><a class="btn pri big" href="#start">${esc(p.hero.go)} ${arrow(18)}</a><span class="starry"><button type="button" class="btn big glow stuck" data-spot>${A.sheen()}${I('sparkle', 18)} <span>${esc(p.hero.help)}</span></button>${A.sparks()}</span>${HC.toSplitter('big', true)}</div></div>${A.hero()}</div>
      ${HC.isNew() ? `<section class="obh glow" aria-labelledby="obh-t">${A.sheen()}${A.bee()}<div><h2 id="obh-t">${rich(r.n ? p.ob.cont : p.ob.t)}</h2><p>${rich(r.n ? HC.fmt(P('onboarding').read, { a: r.n, n: r.list.length }) : p.ob.d)}</p></div><div class="row"><a class="btn pri" href="#${r.n ? r.list.filter((id) => !S.pos['read:' + id])[0] : 'onboarding'}">${esc(r.n ? P('onboarding').cont : p.ob.go)} ${arrow()}</a>${tourButton()}</div></section>` : ''}
      <section class="bk" aria-labelledby="back-t">${comb()}<div><h2 id="back-t">${rich(p.back.t)}</h2><p>${rich(p.back.d)}</p></div><div class="row"><a class="btn pri" href="#checklist">${esc(p.back.go)} ${arrow()}</a></div></section>
      <section class="blk"><h2>${rich(p.pick.h)}</h2><div class="pick">${['two', 'three'].map((k) => `<a href="#task" data-pick="${k}">${cluster(k === 'two' ? 2 : 3)}<span><b>${rich(p.pick[k].t)}</b><span class="d">${rich(p.pick[k].d)}</span></span>${arrow(20)}</a>`).join('')}</div></section>
      <section class="blk"><h2>${rich(p.how.h)}</h2><ol class="flow5">${p.how.items.map((x, i) => `<li><a href="#${x.route}">${A.hex(i + 1)}<b>${rich(x.t)}</b><small>${rich(x.d)}</small></a></li>`).join('')}</ol></section>
      <section class="blk"><div class="sec-h"><h2>${rich(p.watch.h)}</h2><a class="lk" href="#videos">${esc(p.watch.all)} ${arrow(14)}</a></div><div class="plist">${HC.video('overview', { bare: true })}<ol class="pl-l">${clips().slice(1).map((id, i) => `<li><a href="#videos/${id}" class="${S.pos['saw:' + id] ? 'seen' : ''}">${A.hex(i + 2)}<span>${esc(HC.clip(id).title)}</span><i>${HC.mmss(HC.site.clips[id].seconds)}</i></a></li>`).join('')}</ol></div></section>`;
  };
  M.home = (host) => {
    A.play(HC.$('.hero-art', host));
    HC.$$('[data-pick]', host).forEach((a) => a.addEventListener('click', () => { S.pref.type = a.getAttribute('data-pick'); HC.save(true); }));
    HC.$('.vid', host).hcPlay = { ended: () => { S.pos.clip = 1; HC.save(); } };
  };

  /* ---------- Onboarding: a short path of its own ---------- */
  const obPages = () => SECTIONS.filter((s) => s.id === 'onboarding')[0].pages.slice(1);
  let obLast = -1;
  const obTrail = (at) => A.trail(obPages().map((id) => ({ label: HC.navName(id), href: '#' + id, seen: !!S.pos['read:' + id] })), at, { from: obLast >= 0 && at >= 0 ? obLast : at });
  R.onboarding = (p) => {
    const r = readCount(), next = r.list.filter((id) => !S.pos['read:' + id])[0];
    return `${head('onboarding')}<div class="row"><a class="btn pri big${next ? ' pulse' : ''}" href="#${next || r.list[0]}">${esc(!r.n ? p.go : next ? `${p.cont}: ${HC.navName(next)}` : p.redo)} ${arrow(18)}</a>${tourButton('big')}<span class="muted">${r.n ? esc(HC.fmt(p.read, { a: r.n, n: r.list.length })) : rich(p.calm)}</span></div>
      <ol class="ob-g">${r.list.map((id, i) => `<li><a href="#${id}"${S.pos['read:' + id] ? ' class="seen"' : ''}>${A.hex(S.pos['read:' + id] ? I('tick', 19) : i + 1)}<span><b>${esc(HC.navName(id))}</b><small>${rich(P(id).short)}</small></span></a></li>`).join('')}</ol>`;
  };
  const obStep = (id, p) => {
    const list = obPages(), at = list.indexOf(id), prev = at ? list[at - 1] : 'onboarding', nx = list[at + 1];
    return `${obTrail(at)}${head(id)}${HC.blocks(p.blocks)}${p.fin ? fin(p.fin) : ''}
      <nav class="st-nav ob" aria-label="${HC.te('steps')}"><a class="btn" href="#${prev}">${I('back', 18)} ${esc(at ? HC.navName(prev) : HC.t('back'))}</a>${nx ? `<a class="btn pri pulse" href="#${nx}">${esc(HC.navName(nx))} ${arrow(18)}</a>` : ''}</nav>`;
  };

  /* ---------- Start now: four steps on one page ---------- */
  R.start = (p) => `${head('start')}<ol class="jour">${p.items.map((x, i) => {
    const on = !!S.chk['start:' + x.id];
    return `<li class="${on ? 'done' : ''}"><div class="j-n">${A.hex(i + 1)}</div><div class="j-c"><div><h2>${rich(x.t)}</h2><p>${rich(x.d)}</p></div>${x.type ? `<div>${HC.typeSeg()}</div>` : ''}${x.clip ? HC.video(x.clip, { bare: true }) : ''}${x.links ? `<div class="row">${x.links.map((l) => HC.go(l, 'btn sm')).join('')}</div>` : ''}<label class="j-d"><input type="checkbox" data-chk="start:${esc(x.id)}"${on ? ' checked' : ''}> ${HC.te('done')}</label></div></li>`;
  }).join('')}</ol>`;
  M.start = (host) => host.addEventListener('change', (e) => { const li = e.target.closest('.jour > li'); if (!li) return; li.classList.toggle('done', e.target.checked); if (e.target.checked) HC.burst(HC.$('.j-n .hx', li), 10); });

  /* ---------- Videos: one player, ten clips, one after another ---------- */
  R.videos = (p) => {
    const at = Math.min(clips().length - 1, S.pos.clip || 0), total = clips().reduce((n, id) => n + HC.site.clips[id].seconds, 0);
    return `${head('videos')}${HC.callout(p.note)}<div class="plist"><div class="pl-v"></div><div><p class="pl-t"><b>${HC.te('clipCount', { n: clips().length })}</b><span>${HC.mmss(total)}</span></p><ol class="pl-l">${clips().map((id, i) => `<li><button type="button" data-clip-at="${i}"${i === at ? ' aria-current="true"' : ''} class="${S.pos['saw:' + id] ? 'seen' : ''}">${A.hex(i + 1)}<span>${esc(HC.clip(id).title)}</span><i>${HC.mmss(HC.site.clips[id].seconds)}</i></button></li>`).join('')}</ol></div></div>
      <section class="blk" id="guides"><h2>${rich(p.guides.t)}</h2><p>${rich(p.guides.d)}</p>${HC.guides(HC.site.guides)}</section>`;
  };
  M.videos = (host, p, anchor) => {
    const box = HC.$('.pl-v', host);
    const show = (i, play) => {
      const id = clips()[i], c = HC.clip(id); S.pos.clip = i; HC.save();
      box.innerHTML = `${HC.video(id, { bare: true, fit: true })}<div class="pl-n"><p><small>${HC.te('clipOf', { a: i + 1, n: clips().length })}</small><b>${esc(c.title)}</b></p>${i < clips().length - 1 ? `<button type="button" class="btn sm" data-clip-at="${i + 1}">${HC.te('nextClip')} ${arrow()}</button>` : `<a class="btn sm pri" href="#task">${esc(HC.navName('task'))} ${arrow()}</a>`}</div><p class="muted pl-a">${HC.te('autoNext')}</p>`;
      HC.$('.pl-a', box).hidden = i >= clips().length - 1;
      const fig = HC.$('.vid', box);
      fig.hcPlay = { ended: () => { S.pos['saw:' + id] = 1; HC.save(); const b = HC.$(`.pl-l [data-clip-at="${i}"]`, host); if (b) { b.classList.add('seen'); HC.burst(HC.$('.hx', b), 6); } if (i < clips().length - 1 && fig.isConnected) show(i + 1, true); } };
      HC.$$('.pl-l button', host).forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      if (play) HC.playClip(fig, fig.hcPlay);
    };
    host.addEventListener('click', (e) => { const b = e.target.closest('[data-clip-at]'); if (!b) return; show(+b.getAttribute('data-clip-at'), true); const r = box.getBoundingClientRect(); if (r.top < 60) box.scrollIntoView({ block: 'start', behavior: HC.reduced() ? 'auto' : 'smooth' }); });
    const want = clips().indexOf(anchor); show(want >= 0 ? want : Math.min(clips().length - 1, S.pos.clip || 0), false);
    const g = anchor === 'guides' ? HC.$('#guides', host) : HC.site.guides.indexOf(anchor) >= 0 ? HC.$(`#guides [data-clip="${anchor}"]`, host) : null; if (g) root.requestAnimationFrame(() => g.scrollIntoView({ block: 'start' }));
  };

  /* ---------- What's new ---------- */
  R.updates = (p) => `${head('updates')}<ol class="upd">${p.items.map((x) => `<li><time datetime="${esc(x.date)}">${esc(HC.date(x.date))}</time><div><h2>${rich(x.t)}</h2><p>${rich(x.d)}</p></div></li>`).join('')}</ol>`;

  /* ---------- The task, step by step ---------- */
  /* What a step adds for one kind of task only (task.mjs: two or three in a step): more to do, more rules, one more picture. */
  const own = (s) => { const x = s[HC.type()], plus = (k) => [].concat(s[k] || [], x[k] || []); return x ? Object.assign({}, s, { do: plus('do'), more: plus('more'), picture: plus('picture') }) : s; };
  /* A screenshot of a task page has small print: it gets the card's whole width. */
  const big = (v) => [].concat(v || []).some((x) => { const s = x.shot && HC.site.shots[x.shot]; return !!s && s.w >= 1300; });
  /* More than two pictures stand in a row under the steps. */
  const trio = (v) => [].concat(v || []).length > 2;
  const stepCard = (s) => `<div class="st-h"><h2>${rich(s.title)}</h2><p>${HC.te('where')}: <span class="ui">${esc(s.name)}</span></p></div>${HC.notice.step(s.id)}
    <div class="st-g${trio(s.picture) ? ' wide trio' : big(s.picture) ? ' wide' : ''}"><div class="st-l">${HC.nums(s.do)}<div class="st-m">${s.note ? HC.callout(s.note) : ''}${HC.links(s.links)}${s.more ? `<details class="fold"><summary><span>${HC.te('fullRule')}</span>${I('chev', 16)}</summary><div><ul class="ticks">${s.more.map((x) => `<li>${I('ok', 17)}<span>${rich(x)}</span></li>`).join('')}</ul></div></details>` : ''}</div></div>
    <div class="st-p">${HC.media(s.picture, [s.clip, s.clip2].concat(s.clips).filter(Boolean))}</div></div>`;
  const track = () => HC.D.task[HC.type()];
  R.task = () => `${head('task')}<div class="row">${HC.typeSeg()}</div><div class="st-host"></div>`;
  M.task = (host, p, anchor) => {
    const T = HC.D.task, key = 'task:' + HC.type(), list = track(), want = list.indexOf(anchor); if (want >= 0) S.pos[key] = want;
    const box = HC.$('.st-host', host);
    HC.stepper(box, key, list.map((id) => own(Object.assign({ id }, T.steps[id]))), stepCard);
    box.addEventListener('hc:step', (e) => { if (e.detail.moved) HC.setHash('task/' + e.detail.step.id); });
    /* The drawn scenario: a tap on a field says what it's for, right under it. */
    box.addEventListener('click', (e) => {
      const f = e.target.closest('button[data-f]'); if (!f) return; const x = HC.D.scenario.fields[f.getAttribute('data-f')], old = HC.$('.sc-x', box), same = old && old.previousElementSibling === f;
      HC.$$('.sc-f.hi', box).forEach((y) => y.classList.remove('hi')); if (old) old.remove(); if (same || !x) return;
      f.classList.add('hi'); f.insertAdjacentHTML('afterend', `<div class="sc-x" role="status"><b>${rich(x[0])}</b> ${rich(x[1])}</div>`);
    });
  };
  /* A link to a step that only one of the two tracks has (Set up both models, the Agent) opens that track. */
  HC.trackFor = (step) => { const T = HC.D.task; if (T.steps[step] && track().indexOf(step) < 0) { S.pref.type = T.two.indexOf(step) >= 0 ? 'two' : 'three'; HC.save(); } };

  /* ---------- Drivers: type what went wrong, get the driver's name ---------- */
  HC.addBlock('finder', () => '<div class="finder"></div>');
  M.drivers = (host, p) => {
    const box = HC.$('.finder', host), F = HC.D.faq, l = HC.lang, en = HC.EN.pages.drivers.drivers;
    const items = p.drivers.reduce((a, d, i) => a.concat(d.items.map((t, k) => ({ t, en: en[i].items[k], d: d.name }))), []);
    const s = HC.search.make(l, l === 'en' ? F.synonyms : [...F.synonyms, ...HC.EN.faq.synonyms]), ix = s.index(items, (x, bag) => { bag(x.t, 3); bag(x.d, 1); if (l !== 'en') bag(x.en, 1.2); return [x.t]; });
    box.innerHTML = `<div class="fd-in">${I('search', 20)}<input type="search" aria-label="${HC.te('finder.label')}" placeholder="${HC.te('finder.ph')}" autocomplete="off" maxlength="80"></div><ul class="fd-l" aria-live="polite"></ul>`;
    const input = HC.$('input', box), out = HC.$('.fd-l', box);
    const draw = () => {
      const q = input.value.trim(), r = q ? s.find(ix, q) : null, on = r && r.mode !== 'empty';
      out.classList.toggle('all', !on);
      out.innerHTML = !on ? p.drivers.map((d) => `<li><span class="ui">${esc(d.name)}</span><span>${d.items.map(esc).join(' · ')}</span></li>`).join('')
        : r.items.length ? r.items.slice(0, 8).map((x) => `<li><span>${s.mark(x.t, r, esc)}</span><span class="ui">${esc(x.d)}</span></li>`).join('') : `<li class="fd-n">${HC.te('finder.none')}</li>`;
    };
    input.addEventListener('input', draw); draw();
  };

  /* ---------- Rating check, Video splitter, Quick self-help ---------- */
  R['rating-check'] = () => `${head('rating-check')}<div class="rc-host"></div>`;
  M['rating-check'] = (host) => HC.ratingCheck(HC.$('.rc-host', host));
  R.splitter = () => `${head('splitter')}<div class="vsp"></div>`;
  M.splitter = (host) => HC.splitterPage(HC.$('.vsp', host));
  R.troubleshooting = (p) => `${head('troubleshooting')}<div class="faq-host"></div><section class="blk"><h2>${rich(p.fixes)}</h2><div class="cards c2">${HC.sectionOf('troubleshooting').pages.slice(1).concat('reset', 'record').map((id) => `<a class="card" href="#${id}"><span class="cd-ic">${A.hex(I(P(id).icon, 19), 'soft')}</span><span><b>${rich(P(id).title)}</b><small>${rich(P(id).summary)}</small></span></a>`).join('')}</div></section><p class="links"><a class="lk" href="#help">${HC.te('faq.still')} ${arrow(14)}</a></p>`;
  M.troubleshooting = (host, p, anchor) => { HC.anchor = anchor; const f = HC.selfHelp(HC.$('.faq-host', host)); if (HC.faqFocus) { HC.faqFocus = false; f.focus(); } };

  /* ---------- Examples ---------- */
  R.examples = (p) => {
    const blank = HC.D.tools.check.blank;
    return `${head('examples')}<div class="exs">${p.good.map((x) => {
      const m = x.type === 'two' ? 'Task' : 'Gemini Agent', row = (l, v) => `<div><small>${esc(l)}</small><span>${esc(v)}</span></div>`;
      return `<article class="ex"><header><h2>${rich(x.t)}</h2><span class="chip">${HC.te('type.' + x.type)}</span></header><div class="ex-f">${row(x.type === 'two' ? '2-Way SxS Preference' : 'Rank 1 / 2 / 3', x.f.pref)}${row(m + ' Outcome', x.f.outcome)}${row(m + ' Primary Driver', x.f.primary)}${row(m + ' Secondary Driver', x.f.secondary || blank)}</div><blockquote lang="${x.tr ? 'en' : HC.lang}">${esc(x.c)}${x.tr ? `<small lang="${HC.lang}">${rich(x.tr)}</small>` : ''}</blockquote><p>${I('bulb', 17)} <span>${rich(x.why)}</span></p></article>`;
    }).join('')}</div>${HC.blocks([p.bad])}`;
  };

  /* ---------- Full guidelines, glossary ---------- */
  R.guidelines = (p) => `${head('guidelines')}<nav class="toc" aria-label="${HC.te('contents')}">${HC.D.guidelines.toc.map((g, i) => `<a href="#guidelines/${esc(g.id)}">${A.hex(i + 1)}<span>${esc(g.t)}</span></a>`).join('')}</nav><div class="md">${HC.D.guidelines.html}</div>`;
  R.glossary = (p) => `${head('glossary')}<dl class="gls">${p.items.map(([t, d]) => `<dt>${rich(t)}</dt><dd>${rich(d)}</dd>`).join('')}</dl>`;

  /* ---------- Feedback: typed and sent here, on its own page or in a window over any page (win: without the rating) ---------- */
  const fb = { kind: -1, page: '', rate: 0, text: '' }; let fromPage = '';
  const fbForm = (p, win) => {
    const f = p.f, k0 = win ? 'fbw' : 'fb', pages = ORDER.filter((id) => id !== 'home' && id !== 'feedback');
    return `<form class="fb" novalidate>
      <fieldset><legend><h2>${esc(f.about)}</h2></legend><div class="fb-k">${f.kinds.map((k, i) => `<button type="button" role="radio" aria-checked="${fb.kind === i}" data-kind="${i}">${esc(k)}</button>`).join('')}</div></fieldset>
      <div><h2><label for="${k0}-page">${esc(f.page)}</label></h2><select id="${k0}-page"><option value="">${esc(f.general)}</option>${SECTIONS.map((s) => `<optgroup label="${HC.te('sections.' + s.id)}">${s.pages.filter((id) => pages.indexOf(id) >= 0).map((id) => `<option value="${id}"${fb.page === id ? ' selected' : ''}>${esc(HC.navName(id))}</option>`).join('')}</optgroup>`).join('').replace(/<optgroup[^>]*><\/optgroup>/g, '')}</select></div>
      <div><h2><label for="${k0}-text">${esc(f.text)}</label></h2><textarea id="${k0}-text" maxlength="980" placeholder="${esc(f.ph)}">${esc(fb.text)}</textarea><p class="fb-p">${I('lock', 15)}<span>${esc(f.privacy)}</span></p></div>
      ${win ? '' : `<fieldset><legend><h2>${esc(f.rate)} <small class="muted">(${esc(f.optional)})</small></h2></legend><div class="fb-r">${f.rates.map((r, i) => `<button type="button" role="radio" aria-checked="${fb.rate === i + 1}" data-rate="${i + 1}" class="${i < fb.rate ? 'lit' : ''}" aria-label="${i + 1}: ${esc(r)}">${A.hex(i + 1)}<small>${esc(r)}</small></button>`).join('')}</div></fieldset>`}
      <p class="fb-s" role="status" hidden></p><div><button type="submit" class="btn pri big">${esc(f.send)} ${arrow(18)}</button></div></form>
      <div class="fin lit fb-ok" hidden>${A.bee()}<div><b tabindex="-1">${esc(f.thanks)}</b><p>${esc(f.sent)}</p></div><button type="button" class="btn" data-more>${I('redo', 16)} ${esc(f.more)}</button></div>`;
  };
  const fbWire = (host, p, win) => {
    const f = p.f, form = HC.$('form', host), ok = HC.$('.fb-ok', host), note = HC.$('.fb-s', host), text = HC.$('textarea', host), go = HC.$('[type="submit"]', host);
    const say = (t) => { note.textContent = t || ''; note.hidden = !t; };
    text.addEventListener('input', () => { fb.text = text.value; });
    HC.$('select', host).addEventListener('change', (e) => { fb.page = e.target.value; });
    host.addEventListener('click', (e) => {
      const k = e.target.closest('[data-kind]'), r = e.target.closest('[data-rate]');
      if (k) { fb.kind = fb.kind === +k.dataset.kind ? -1 : +k.dataset.kind; HC.$$('[data-kind]', host).forEach((b, i) => b.setAttribute('aria-checked', String(i === fb.kind))); }
      if (r) { fb.rate = fb.rate === +r.dataset.rate ? 0 : +r.dataset.rate; HC.$$('[data-rate]', host).forEach((b, i) => { b.setAttribute('aria-checked', String(i + 1 === fb.rate)); b.classList.toggle('lit', i < fb.rate); }); }
      if (e.target.closest('[data-more]')) { ok.hidden = true; form.hidden = false; text.value = ''; text.focus(); }
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault(); say('');
      if (!text.value.trim() && (win || !fb.rate)) { text.focus(); text.classList.remove('nudge'); void text.offsetWidth; text.classList.add('nudge'); return; }
      const html = go.innerHTML; go.disabled = true; go.textContent = f.sending;
      HC.sendFeedback({ source: 'form', page: fb.page || 'general', section: fb.page ? HC.sectionOf(fb.page).id : 'general', kind: fb.kind >= 0 ? HC.EN.pages.feedback.f.kinds[fb.kind] : '', rating: win ? '' : fb.rate || '', text: text.value }).then((res) => {
        go.disabled = false; go.innerHTML = html;
        if (res !== 'sent') { say(f.say[res] || f.say.failed); return; }
        Object.assign(fb, { kind: -1, rate: 0, text: '' }); form.hidden = true; ok.hidden = false; HC.$('b', ok).focus({ preventScroll: true }); HC.burst(HC.$('.bee', ok), 14);
        HC.$$('[aria-checked]', host).forEach((b) => { b.setAttribute('aria-checked', 'false'); b.classList.remove('lit'); });
      });
    });
  };

  const fbStart = () => { if (!fb.text) fb.page = fromPage; };
  R.feedback = (p) => { fbStart(); return head('feedback') + fbForm(p); };
  M.feedback = (host, p) => fbWire(host, p);
  /* The window: the page stays where it is, and the form already knows which one it is. */
  let fw = null, fwBack = null;
  HC.feedback = () => {
    const own = HC.$('#fb-text'); if (own) { own.scrollIntoView({ block: 'center', behavior: HC.reduced() ? 'auto' : 'smooth' }); own.focus({ preventScroll: true }); return; }
    if (!fw) {
      fw = HC.h('<dialog class="spot fbw" aria-labelledby="fbw-t"></dialog>'); doc.body.appendChild(fw);
      fw.addEventListener('click', (e) => { if (e.target === fw || e.target.closest('[data-x]')) fw.close(); });
      fw.addEventListener('close', () => { fw.innerHTML = ''; if (fwBack && fwBack.isConnected) fwBack.focus({ preventScroll: true }); fwBack = null; });
      root.addEventListener('hashchange', () => { if (fw.open) fw.close(); });
    }
    const p = P('feedback'); fbStart(); fwBack = doc.activeElement;
    fw.innerHTML = `<header role="presentation">${A.bee()}<b id="fbw-t">${esc(p.title)}</b><button type="button" class="ib" data-x aria-label="${HC.te('close')}">${I('x', 20)}</button></header><div class="spot-b"><p class="fbw-s">${rich(p.summary)}</p>${fbForm(p, true)}</div>`;
    fbWire(HC.$('.spot-b', fw), p, true); fw.showModal(); HC.$('[data-kind]', fw).focus({ preventScroll: true });
  };

  /* ---------- "Was this page helpful?" ---------- */
  const NO_VOTE = new Set(['home', 'onboarding', 'feedback', 'troubleshooting', 'help', 'updates']);
  const helpful = (id) => (HC.canSend && !NO_VOTE.has(id) ? `<aside class="hf" data-hf-page="${id}"><span>${HC.te('helpful.q')}</span><button type="button" class="btn sm" data-hf="helpful">${HC.te('helpful.yes')}</button><button type="button" class="btn sm" data-hf="not helpful">${HC.te('helpful.no')}</button><small>${HC.te('helpful.where')}</small></aside>` : '');
  doc.addEventListener('click', (e) => {
    const b = e.target.closest('[data-hf]'); if (!b) return;
    const box = b.closest('.hf'), page = box.getAttribute('data-hf-page'), section = HC.sectionOf(page).id, v = b.getAttribute('data-hf');
    HC.$$('button', box).forEach((x) => { x.disabled = true; });
    const fail = () => { box.innerHTML = `<span role="status">${HC.te('helpful.fail')}</span>`; }, thanks = () => { box.innerHTML = `<span role="status">${I('ok', 16)} ${HC.te('helpful.thanks')}</span>`; };
    HC.sendFeedback({ source: 'page', page, section, rating: v }).then((r) => {
      if (r !== 'sent') { fail(); return; }
      if (v === 'helpful') { thanks(); HC.burst(HC.$('svg', box), 8); return; }
      box.innerHTML = `<form><label class="sr-only" for="hf-t">${HC.te('helpful.more')}</label><input id="hf-t" maxlength="500" placeholder="${HC.te('helpful.more')}"><button class="btn pri" type="submit">${HC.te('helpful.send')}</button></form>`;
      const t = HC.$('input', box); t.focus({ preventScroll: true });
      HC.$('form', box).addEventListener('submit', (ev) => { ev.preventDefault(); if (!t.value.trim()) { thanks(); return; } HC.sendFeedback({ source: 'page', page, section, text: t.value }).then((q) => (q === 'sent' ? thanks() : fail())); });
    });
  });

  /* ---------- putting a page on screen ---------- */
  HC.renderPage = (host, id, anchor) => {
    const p = P(id), ob = obPages().indexOf(id);
    if (ob >= 0 && !HC.tour.isOpen()) { S.pos['read:' + id] = 1; HC.save(); } /* passing through on the tour isn't reading */
    host.innerHTML = (R[id] ? R[id](p) : ob >= 0 ? obStep(id, p) : `${head(id)}${HC.blocks(p.blocks)}${p.fin ? fin(p.fin, ' wait') : ''}`)
      + (id === 'home' || id === 'onboarding' || id === 'task' || ob >= 0 ? '' : nextCard(id)) + helpful(id);
    HC.notice.page(host, id);
    HC.$$('.helper-host', host).forEach((h) => HC.helper(h, p.helper)); HC.$$('.qm-host', host).forEach(HC.qmHours);
    if (M[id]) M[id](host, p, anchor);
    HC.count();
    if (ob >= 0) { A.playTrail(HC.$('.trail', host)); }
    obLast = ob;
    const f = HC.$('.fin', host), all = () => { const c = HC.$$('.cks input', host); return c.length > 0 && c.every((x) => x.checked); };
    if (f && p.fin) { const lit = () => f.classList.toggle('lit', all()); lit(); host.addEventListener('hc:ticks', lit); }
    if (id !== 'feedback') fromPage = id === 'home' ? '' : id;
  };
})(window);
