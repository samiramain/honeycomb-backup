/* Honeycomb Hub · drawn screens: Gemini, GPT, the task's own pages. They are drawings, not screenshots: no real account,
   scenario or test model is in them, they stay readable on a phone, and they can show the state that is right.
   Labels stay in English, because the apps and the task show them in English. The walkthrough clips use the same
   drawings (scripts/scenes.mjs), so the hub and its videos match. */
(function (root) {
  'use strict';
  const HC = root.HC, esc = HC.esc, I = HC.icon;
  /* A numbered marker on a drawing. Its words are in the list under the picture. */
  const mk = (n, on) => (n ? `<i class="mk${on === false ? ' off' : ''}">${n}</i>` : '');
  const bar = (url, o) => `<div class="mw-bar"><i></i><i></i><i></i><span class="mw-url${o && o.bad ? ' bad' : ''}">${I('lock', 11)}<em>${esc(url)}</em></span></div>`;
  const win = (cls, top, body, shot) => `<div class="mock mw ${cls}">${top}<div class="mw-in">${body}</div>${shot ? '<i class="cam"></i>' : ''}</div>`;
  const it = (ic, label, cls, more) => `<span class="${cls || ''}">${I(ic, 14)}<b>${label}</b>${more || ''}</span>`;

  /* The switch under Gemini's message box, with Task on. */
  const taskOn = (m, off) => `<div class="gm-mode"><span class="${off ? 'on' : ''}">Chat</span><span class="${off ? '' : 'on'}">Task${m ? mk(m) : ''}</span></div>`;

  /* Gemini on the Web. mode 'task': Neon is selected and Task is on. mode 'agent': Agent is selected in the sidebar. o.now, for the
     clips: what is there right then, { model, task, menu, typed, file }. The other names in the list stay out: they are test models. */
  function gemini(o) {
    const agent = o.mode === 'agent', m = o.marks !== false, x = o.now || { model: 'Neon', task: 1 };
    return win('gem' + (agent ? ' is-agent' : ''), bar('gemini.google.com'), `
      <div class="gm-side"><strong>Gemini</strong>${it('sparkle', 'Agent', agent ? 'on' : '', agent ? (m ? mk(1) : '') : '<em>NEW</em>') /* selected: the word stays readable, and the badge isn't needed */}${it('pen', 'New chat', agent ? '' : 'on')}${it('list', 'Library')}${it('eye', 'Images')}${it('clock', 'Scheduled')}</div>
      <div class="gm-stage"><p class="gm-hi">${agent ? 'Agent' : 'Hello, Demo!'}</p>
        <div class="gm-box${x.typed ? ' long' : ''}">${x.typed ? `<span class="gp-file">${I('file', 13)}${esc(x.file)}</span>` : ''}<i class="gm-plus">+</i><span class="${x.typed ? 'gm-in' : ''}">${x.typed ? esc(x.typed) : agent ? 'Ask Gemini' : x.task ? 'Describe a task' : 'Ask Gemini'}</span>${agent ? '' : `<b class="gm-model">${x.model} <i></i>${m ? mk(1) : ''}</b>`}${x.typed ? `<i class="gm-go">${I('arrow', 15)}</i>` : ''}${x.menu ? '<span class="gm-pick"><s style="width:62%"></s><b class="on">Neon</b><s style="width:74%"></s><s style="width:48%"></s></span>' : ''}</div>
        ${agent ? '' : taskOn(m ? 2 : 0, !x.task)}</div>`, o.shot);
  }

  /* GPT, with Shopping Research or without it. The command goes out as a message, and GPT's answer shows which one it is: a green
     chip beside the words "Shopping Research" and a form, or only a text (who: 'regular'). The model counts just as much: its name
     is on the right in the message box, and it has to be Astra. who: 'instant' is the mistake: the chip is there, but GPT went to
     Instant. The drawings show the moment for the screenshot. The guide clips (scripts/guides.mjs) and the walkthrough
     (scripts/scenes.mjs) show all of it: o.now is what is there right then: { hello, said: [[kind, words], …], typed, model, menu,
     side, file }. The names in the menu are GPT's own. */
  const MODELS = { astra: '6.3 Astra <em>Medium</em>', light: '6.3 Astra <em>Light</em>', instant: 'Instant', old: 'GPT-6.2' };
  const chip = (word) => `<span class="gp-chip">${I('ok', 14)}${word}</span>`, noChip = () => `<span class="gp-none">${I('x', 13)}${esc(HC.D.ui.gpt.none)}</span>`;
  const top = (t, end, ic) => `<p class="gp-h">${ic ? I('bag', 17) : ''}<b>${t}</b><span>${end}</span></p>`, line = (w) => `<s style="width:${w}%"></s>`;
  const SAID = {
    me: (t, m, f) => `<div class="gp-me">${f ? `<span class="gp-file">${I('file', 13)}${esc(f)}</span>` : ''}<p>${esc(t)}</p></div>`, wait: () => '<p class="gp-wait"><i></i></p>',
    form: (t, m) => `<div class="gp-card">${top('Shopping Research', chip(t || 'Ready') + m, true)}<div class="gp-f"><span>What are you shopping for?</span><i>Describe a product you’re looking for…</i><span>Budget</span><p><b><u></u>Under €50</b><b><u></u>€50–€150</b><b><u class="on"></u>Flexible</b></p></div></div>`,
    text: (t, m) => `<div class="gp-ai">${top('Shopping research', noChip() + m)}<p>What are you looking to buy? Tell me your budget and what matters most to you, and I can compare products and prices.</p></div>`,
    found: (t) => `<div class="gp-card">${top(esc(t), chip('Active'), true)}<div class="gp-l">${line(92)}${line(74)}${line(83)}</div></div>`, reply: () => `<div class="gp-ai gp-l">${line(94)}${line(81)}${line(88)}${line(46)}</div>`
  };
  /* What opens over the model's name: first the effort, with the model as a line that leads on, then the list. */
  const effort = (now, m) => `<span class="gp-pop"><b>${now === 'astra' || now === 'light' ? '6.3 Astra' : now === 'old' ? '6.2 Sol' : '6.2 Sol <em>Instant</em>'} ${I('chev', 12)}${m || ''}</b><u class="${now}"><i></i></u></span>`;
  const list = (now, m) => `<span class="gp-menu"><small>Select model</small>${[['Default', now === 'instant'], ['GPT-6.3 Astra', now !== 'instant' && now !== 'old', 1], ['GPT-6.2 Sol', now === 'old'], ['GPT-6.1 Terra'], ['GPT-6 Luna']].map(([t, on, pick]) => `<b class="${pick ? 'on' : ''}">${t}${pick && m ? m : on ? I('tick', 14) : ''}</b>`).join('')}<b class="gp-old">Older models ${I('chev', 12)}</b></span>`;
  const gpSide = () => `<div class="gp-s"><strong>ChatGPT</strong>${[['pen', 'New chat', 1], ['chat', 'Dot'], ['folder', 'Projects'], ['clock', 'Recents']].map(([ic, t, on]) => `<span class="${on ? 'on' : ''}">${I(ic, 14)}<b>${t}</b></span>`).join('')}<i>${I('lock', 12)}<s></s></i></div>`;
  function gpt(o) {
    const reg = o.who === 'regular', bad = o.who === 'instant', m = (n) => (o.marks !== false && !o.now ? mk(n) : ''), x = o.now || { said: [['me', '/shoppingresearch'], reg ? ['text'] : ['form', bad ? 'Active' : 'Ready']], model: bad ? 'instant' : 'astra', mark: bad ? 'bad' : 'good' };
    return win('gpt sr' + (x.hello ? ' new' : '') + (x.menu ? ' mn' : '') + (x.side ? ' wide' : ''), bar('chatgpt.com'), `${x.side ? gpSide() : ''}<div class="gp-c">${x.hello ? '<p class="gp-hi">What’s on your mind today?</p>' : (x.said || []).map(([k, t, f]) => SAID[k](t, m(1), f)).join('')}</div>
      <div class="gp-box${x.typed && x.typed.length > 40 ? ' long' : ''}">${x.file && x.typed ? `<span class="gp-file">${I('file', 13)}${esc(x.file)}</span>` : ''}<i class="gp-p">+</i><span class="${x.typed ? 'gp-in' : 'gp-ask'}">${x.typed ? esc(x.typed) : 'Ask ChatGPT'}</span><b class="gp-m${x.mark ? ' ' + x.mark : ''}">${MODELS[x.model]}${m(2)}</b>${I('mic', 17)}<i class="gp-go${x.typed ? ' on' : ''}">${I('arrow', 15)}</i>${x.menu === 'list' ? list(x.model) : x.menu ? effort(x.model) : ''}</div>`, o.shot);
  }

  /* Choosing Astra, click by click: the model's name, the line with the arrow, then Astra in the list. It plays its clicks. */
  function model(o) {
    return win('gpt sr mdl', bar('chatgpt.com'), `<div class="gp-c"><div class="gp-ai gp-l">${line(88)}${line(64)}</div></div><div class="md-r"><div data-s="3">${list('instant', mk(3))}</div><div data-s="2">${effort('instant', mk(2))}</div></div>
      <div class="gp-box"><i class="gp-p">+</i><span class="gp-ask">Ask ChatGPT</span><b class="gp-m">${MODELS.instant}${mk(1)}</b>${I('mic', 17)}<i class="gp-go">${I('arrow', 15)}</i></div><p class="rs-ok">${I('ok', 18)} <span>${esc((o.words || HC.D.ui.model).done)}</span></p>`);
  }

  /* The two states side by side, small: the chip is there both times, and only the model makes the difference. */
  const chips = () => `<div class="mock chp">${[['no', 'Active', 'instant'], ['ok', 'Ready', 'astra']].map(([c, w, k]) => `<div class="cp ${c}"><i class="cp-s">${I(c === 'no' ? 'x' : 'tick', 15)}</i><div class="gp-card">${top('Shopping Research', chip(w), true)}<p class="cp-m"><span>Ask ChatGPT</span><b class="gp-m ${c === 'no' ? 'bad' : 'good'}">${MODELS[k]}</b></p></div></div>`).join('')}</div>`;

  /* The field GPT Run Mode, in tasks with two models: what GPT's answer showed, and the option that goes with it. o.on: the one that
     is chosen, 1 or 2. */
  function runmode(o) {
    const row = (see, say, n) => `<div class="rm-r">${see}<i>${I('arrow', 16)}</i><span class="rm-o${o.on === n ? ' on' : ''}"><u></u><b>${say}</b></span></div>`;
    return win('tp rm', '', `<div class="tp-h"><b>GPT Run Mode</b></div><div class="tp-b">${row(chip('Ready'), 'Shopping Research successfully activated — green chip appeared', 1)}${row(noChip(), 'Regular GPT used — green chip did not appear', 2)}</div>`);
  }

  /* The task's Demo Account Login page, with made-up dots where the logins are. */
  function accounts(o) {
    const h = o.hi || '', on = (k) => (h ? (h === k ? ' hi' : ' lo') : ''), m = o.marks !== false;
    const box = (k, n, t, u) => `<div class="tp-acc${on(k)}">${m ? mk(n) : ''}<b>${t}</b><span>Username: <u>${u}</u></span><span>Password: <s>••••••••</s></span></div>`;
    return win('tp', '', `<div class="tp-h"><b>Demo Account Login</b></div><div class="tp-b">
      <p class="tp-t">${I('lock', 14)} Google demo accounts for this task</p>${box('main', 1, 'Main Google account', 'demo.main@…')}${box('backup', 2, 'Backup Google account', 'demo.backup@…')}
      <div class="tp-acc own${on('own')}">${m ? mk(3) : ''}<b>Non-Google models</b><span>Your own personal account</span></div>
      <p class="tp-link${on('money')}">Subscription Reimbursement Form</p></div>`);
  }

  /* The task's Assigned Scenario page with a made-up scenario (content: scenario). o.pick: its fields can be tapped. */
  function scenario(o) {
    const s = o.data || HC.D.scenario, h = o.hi || '';
    const f = (k, label, body) => `<${o.pick ? 'button type="button"' : 'div'} class="sc-f${h ? (h.split(' ').indexOf(k) >= 0 ? ' hi' : ' lo') : ''}" data-f="${k}"><b>${label}</b>${body}</${o.pick ? 'button' : 'div'}>`;
    const p = (x) => `<span>${esc(x)}</span>`, li = (a) => `<span class="sc-li">${a.map((x, i) => `<span><i>${i + 1}.</i> ${esc(x)}</span>`).join('')}</span>`;
    return win('tp sc', '', `<div class="tp-h"><b>Assigned Scenario</b></div><div class="tp-b">
      ${f('turns', 'Maximum user turns per model', p('5 (hard cap 5)'))}${f('goal', 'User goal — native', p(s.goal))}${f('prompt', 'Initial prompt — native', p(s.prompt))}
      ${f('follow', 'Suggested follow-ups — native', li(s.follow))}${f('attach', 'Attachment links', p(s.attach))}${f('artifacts', 'Required artifacts', p(s.artifacts))}
      ${f('rubric', 'Reference rubric — scoring anchor only', li(s.rubric))}${f('english', 'English reference', p(s.english))}${f('trace', 'Traceability — read only', p(s.trace))}</div>`);
  }

  /* A finished chat with Gemini Neon and Task on: the screenshot has to show both. upTo: how many messages show; hi: which
     one is lit; whole: the frame of the screenshot; wait: the answer is still coming. */
  function chat(o) {
    const s = o.data || HC.D.scenario, list = s.chat.slice(0, o.upTo || s.chat.length), file = (f) => (f ? `<span class="ch-file">${I('file', 14)} ${esc(f)}</span>` : ''); let me = 0;
    return win('gem ch' + (o.whole ? ' whole' : ''), bar('gemini.google.com'), `<div class="ch-in">${list.map((x, i) => { const mine = x[0] === 'me'; if (mine) me++; return `<div class="ch-m ${mine ? 'me' : 'ai'}${o.hi === i ? ' hi' : ''}">${mine ? `<i class="ch-n">${me}</i><div class="ch-b">${file(x[2])}<p>${esc(x[1])}</p></div>` : `<p>${esc(x[1])}</p>${file(x[2])}`}</div>`; }).join('')}${o.wait ? '<p class="gp-wait"><i></i></p>' : ''}</div>
      <div class="gm-box ch-box"><i class="gm-plus">+</i><span>Ask a follow-up</span><b class="gm-model">Neon <i></i>${o.marks ? mk(3) : ''}</b></div>${taskOn(o.marks ? 4 : 0)}`, o.whole);
  }

  /* The share link against the address bar: the one mistake that makes a run impossible to check. */
  function share(o) {
    const w = o.words || HC.D.ui.share;
    return `<div class="mock shr"><div class="shr-c no">${bar('gemini.google.com/u/1/app/3f…', { bad: true })}<p>${I('no', 18)}<span>${esc(w.no)}</span></p></div>
      <div class="shr-c yes"><div class="shr-row"><span class="shr-btn">${I('up', 15)} Share</span><i>${I('arrow', 16)}</i><span class="shr-link">${I('link', 13)}<em>gemini.google.com/share/8b…</em></span></div><p>${I('ok', 18)}<span>${esc(w.yes)}</span></p></div></div>`;
  }

  /* Models and Google accounts. Wrong: two of them share one, and the later model changes what the earlier one made.
     Right: an account for each, with its own draft and its own event. */
  function shared(o) {
    const w = o.words || HC.D.ui.shared, thing = (k, ic) => `<span class="sh-t">${I(ic, 14)}<em>${esc(w[k])}</em></span>`, things = `<span class="sh-s">${thing('draft', 'mail')}${thing('event', 'cal')}</span>`;
    const box = (name, body) => `<div class="sh-a"><small>${esc(name)}</small>${body}</div>`, who = (m, n) => `<b class="sh-m">${n ? `<i>${n}</i>` : ''}${m}</b>`, way = (c) => `<i class="sh-w${c}">${I('arrow', 16)}</i>`;
    return `<div class="mock shd"><div class="shr"><div class="shr-c no">${box(w.one, `<div class="sh-r">${who('Dots', 1)}${way('')}${things}${way(' l')}${who('Muse', 2)}</div>`)}<p>${I('no', 18)}<span>${esc(w.no)}</span></p></div>
      <div class="shr-c yes"><div class="sh-3">${['Gemini Agent', 'Dots', 'Muse'].map((m, i) => box(HC.fmt(w.own, { n: i + 1 }), who(m) + things)).join('')}</div><p>${I('ok', 18)}<span>${esc(w.yes)}</span></p></div></div></div>`;
  }

  /* Resetting an agent: where to click, in this order. o.who: gemini, dots or muse. data-s: from which click on a part is
     there, so a drawing can play its clicks (blocks.js). The labels are the apps' own, for people to find; behind Gemini's
     go names from inside Google, so "…" stands for them. */
  function reset(o) {
    const it = (ic, t, cls, k) => `<span class="${cls || ''}">${ic ? I(ic, 15) : ''}<b>${t}</b>${mk(k)}</span>`, menu = (s, body) => `<div class="rs-m" data-s="${s}">${body}</div>`, line = (w, me) => `<s class="${me ? 'me' : ''}" style="width:${w}%"></s>`;
    const old = `<div class="rs-old">${line(64)}${line(36, true)}${line(76)}${line(48)}</div>`, empty = `<p class="rs-ok">${I('ok', 18)} <span>${esc((o.words || HC.D.ui.reset).empty)}</span></p>`;
    if (o.who === 'dots') return win('gpt rst', bar('chatgpt.com'), `<div class="rs-t"><b class="rs-who"><i></i> Dot</b><span class="rs-b">${I('more', 19)}${mk(1)}</span>${I('clock', 16)}</div>
      <div class="rs-r">${menu(3, it('redo', 'Reboot') + it('trash', 'Delete', 'bad', 3))}${menu(2, it('window', 'Open browser') + it('pause', 'Pause') + it('gear', 'Advanced', 'on', 2))}</div>${old}${empty}`);
    if (o.who === 'muse') return win('mus rst', bar('Muse'), `<div class="rs-rail">${['chat', 'search', 'bulb', 'check'].map((x) => I(x, 16)).join('')}<span class="rs-b">${I('lines', 18)}${mk(1)}</span></div>
      <div class="rs-st"><div class="rs-set" data-s="3"><div>${it('', 'General', 'x')}${it('', 'Connectors', 'x')}${it('lock', 'Data controls', 'on', 3)}${it('', 'Legal info', 'x')}</div><div><em class="x">Data controls</em>${it('', 'Import memory')}${it('', 'Reset Muse', 'bad', 4)}</div></div>
        <div class="rs-r">${menu(2, it('bug', 'Report an issue') + it('gear', 'Settings', 'on', 2))}<div class="rs-m rs-q" data-s="5"><em>Reset Muse</em><small>Type your agent’s name below to confirm.</small><span class="rs-in"><b>Muse</b>${mk(5)}</span><span class="rs-go"><b>Reset</b>${mk(6)}</span></div></div></div>${empty}`);
    return win('gem is-agent rst', bar('gemini.google.com'), `<div class="gm-side"><strong>Gemini</strong><span class="on">${I('sparkle', 14)}<b>Agent</b>${mk(1)}</span>${it('pen', 'New chat')}${it('list', 'Library')}${it('eye', 'Images')}</div>
      <div class="gm-stage"><div class="rs-t"><span class="rs-dbg">[debug] No Heartbeat connected</span><span class="rs-b">${I('bug', 19)}${mk(2)}</span></div>
        <div class="rs-r">${menu(3, it('trash', 'Delete Everything …', 'on', 3) + it('trash', '[dev only] Delete …', 'dim'))}</div>${old}</div>${empty}`);
  }

  /* The bar at the top of a task: whose task it is, its ID with the button that copies it, the time with the pause button, and how
     long there is left. The ID is made up. o.hi: the part that is lit. */
  function taskbar(o) {
    const m = o.marks !== false, n = (k) => (m ? mk(k) : ''), h = o.hi || '', on = (k) => (h ? (h === k ? ' hi' : ' lo') : ''), t = (l, v) => `<span class="tb-v"><small>${l}</small><b>${v}</b></span>`;
    return `<div class="mock tbr"><div class="tb-g"><span class="tb-c tb-id${on('id')}"><i class="tb-o"></i><span class="tb-v"><b>honeycomb</b><small>6a1b2c3d4e5f…</small></span>${I('copy', 15)}${n(2)}</span><span class="tb-c${on('pause')}">${t('Time Spent', '0h 42m 10s')}<i class="tb-p">${I('pause', 18)}</i>${n(1)}</span><span class="tb-c${on('left')}">${t('Time to Submit', '3h 17m 50s')}${n(3)}</span><span class="tb-c tb-on${h ? ' lo' : ''}">${t('Monitoring', '<u></u>In Progress')}</span></div></div>`;
  }

  /* Where the Share link comes from. GPT: one button. Gemini: a menu, then a window with the link. It can play its clicks. */
  function sharelink(o) {
    const m = o.marks !== false, n = (k) => (m ? mk(k) : ''), old = `<div class="gp-c">${SAID.me(HC.D.scenario.prompt)}<div class="gp-ai gp-l">${line(92)}${line(78)}${line(84)}</div></div>`, ok = `<p class="rs-ok">${I('ok', 18)} <span>${esc((o.words || HC.D.ui.sharelink).copied)}</span></p>`;
    if (o.who === 'gemini') return win('gpt sr shl', bar('gemini.google.com'), `<div class="sl-t"><b>Gemini</b><span class="rs-b">${I('more', 19)}${n(1)}</span></div><div class="sl-r"><div class="sl-d" data-s="3"><b>Shareable public link</b><span><u>share.gemini.google/k4…</u><i>${I('copy', 14)} Copy</i>${n(3)}</span></div><div class="rs-m" data-s="2">${it('up', 'Share conversation', 'on', n(2))}${it('pen', 'Rename')}${it('trash', 'Delete')}</div></div>${old}${ok}`);
    return win('gpt sr shl', bar('chatgpt.com'), `<div class="sl-t"><b>ChatGPT</b><span class="rs-b">${I('up', 18)}${n(1)}</span></div><div class="sl-r"><p class="sl-ok" data-s="2">${I('ok', 17)}<span><b>Public link copied</b><small>Anyone with the link can view this conversation.</small></span>${n(2)}</p></div>${old}${ok}`);
  }

  /* Your pay rate must never be in a picture. Wrong: a page of Outlier is in it. Right: only the model is. The amount is not real. */
  function payrate(o) {
    const w = o.words || HC.D.ui.payrate, l = (a) => a.map((x) => `<s style="width:${x}%"></s>`).join('');
    return `<div class="mock pay"><div class="shr"><div class="shr-c no"><div class="py">${bar('app.outlier.ai', { bad: true })}<div>${l([46, 72])}<span class="py-r"><small>${esc(w.rate)}</small><b>00.00</b></span>${l([64, 38])}</div></div><p>${I('no', 18)}<span>${esc(w.no)}</span></p></div>
      <div class="shr-c yes"><div class="py">${bar('chatgpt.com')}<div>${l([38])}<s class="me" style="width:52%"></s>${l([82, 70, 44])}</div></div><p>${I('ok', 18)}<span>${esc(w.yes)}</span></p></div></div></div>`;
  }

  /* A tool that controls the browser, and the three signs that give it away in a recording: the bar the browser shows, the
     tool's own tag with a Stop button, and a coloured border around the page. The name is made up. */
  function takeover(o) {
    const m = o.marks !== false, n = (k) => (m ? mk(k) : ''), line = (w, me) => `<s class="${me ? 'me' : ''}" style="width:${w}%"></s>`;
    return win('tko', `${bar('chatgpt.com')}<div class="tk-bar">${I('tool', 13)}<span>“AI helper” started debugging this browser</span><b>Cancel</b>${n(1)}</div>`,
      `<div class="tk-p">${line(46, true)}${line(78)}${line(66)}${line(38, true)}${line(58)}<p class="tk-tag"><i></i><span>AI helper is working here</span><b>Stop</b>${n(2)}</p></div>${n(3)}`);
  }

  /* A message of the AI linter on a page of the task, and the button that dismisses it. Its words are the real ones, so people
     can compare them with their screen. */
  function flag() {
    return `<div class="mock flg" lang="en"><p class="fl-h"><i></i><b>Critical (1)</b></p><div class="fl-b"><p><b>GAS Outcome And Driver Consistency Both Task Types</b><span>FAIL: Provide the applicable variant and focal model, comparison or rank context, applicable outcome, primary driver…</span></p><span class="fl-x hi">${I('thumb', 17)} Invalid</span></div></div>`;
  }

  /* Five messages at most: a row of cells that fills up. */
  function turns(o) {
    const w = o.words || HC.D.ui.turns;
    return `<div class="mock trn" style="--max:5">${[1, 2, 3, 4, 5].map((n) => `<div class="trn-c" style="--i:${n - 1}">${HC.art.hex(n, 'fill')}<small>${esc(n === 1 ? w.first : n === 5 ? w.last : w.mid)}</small></div>`).join('')}<div class="trn-c stop"><span class="trn-x">${I('x', 20)}</span><small>${esc(w.stop)}</small></div></div>`;
  }

  /* Outlier's menu bar. */
  function dash() {
    const on = { Home: 1, Earnings: 2, Missions: 3, Quality: 4 };
    return `<div class="mock dsh"><b>Outlier</b><nav>${['Home', 'Marketplace', 'Earnings', 'Missions', 'Quality', 'Playground'].map((x) => `<span${on[x] ? ' class="on"' : ''}>${x}${mk(on[x])}</span>`).join('')}</nav><span class="dsh-me">${I('users', 16)}${mk(5)}</span></div>`;
  }

  const KINDS = { gemini, gpt, model, chips, runmode, accounts, scenario, chat, share, sharelink, shared, payrate, taskbar, reset, takeover, flag, turns, dash };
  /* "reset:dots" is the drawing reset with who: dots, "gpt:regular" is GPT without the chip. */
  HC.mock = (name, o) => { const [kind, who] = String(name).split(':'); return KINDS[kind] ? KINDS[kind](who ? Object.assign({ who }, o) : o || {}) : ''; };
  HC.mockKinds = Object.keys(KINDS);
})(window);
