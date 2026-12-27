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
  const taskOn = (m) => `<div class="gm-mode"><span>Chat</span><span class="on">Task${m ? mk(m) : ''}</span></div>`;

  /* Gemini on the Web. mode 'task': Neon is selected and Task is on. mode 'agent': Agent is selected in the sidebar. */
  function gemini(o) {
    const agent = o.mode === 'agent', m = o.marks !== false;
    return win('gem' + (agent ? ' is-agent' : ''), bar('gemini.google.com'), `
      <aside class="gm-side"><strong>Gemini</strong>${it('sparkle', 'Agent', agent ? 'on' : '', agent ? (m ? mk(1) : '') : '<em>NEW</em>') /* selected: the word stays readable, and the badge isn't needed */}${it('pen', 'New chat', agent ? '' : 'on')}${it('list', 'Library')}${it('eye', 'Images')}${it('clock', 'Scheduled')}</aside>
      <div class="gm-stage"><p class="gm-hi">${agent ? 'Agent' : 'Hello, Demo!'}</p>
        <div class="gm-box"><i class="gm-plus">+</i><span>${agent ? 'Ask Gemini' : 'Describe a task'}</span>${agent ? '' : `<b class="gm-model">Neon <i></i>${m ? mk(1) : ''}</b>`}</div>
        ${agent ? '' : taskOn(m ? 2 : 0)}</div>`, o.shot);
  }

  /* GPT with Shopping Research on. The command is typed, then the active control appears: that control is the proof. */
  function gpt(o) {
    const m = o.marks !== false;
    return win('gpt', bar('chatgpt.com'), `<div class="gp-stage"><p class="gp-hi">What can I help with?</p>
        <div class="gp-box"><span class="gp-type"><b>/shoppingresearch</b></span><span class="gp-ask">Ask anything</span><div class="gp-row"><i>+</i><span class="gp-chip">${I('store', 13)} Shopping research${m ? mk(1) : ''}</span></div></div></div>`);
  }

  /* The task's Demo Account Login page, with made-up dots where the logins are. */
  function accounts(o) {
    const h = o.hi || '', on = (k) => (h ? (h === k ? ' hi' : ' lo') : ''), m = o.marks !== false;
    const box = (k, n, t, u) => `<div class="tp-acc${on(k)}">${m ? mk(n) : ''}<b>${t}</b><span>Username: <u>${u}</u></span><span>Password: <s>••••••••</s></span></div>`;
    return win('tp', '', `<div class="tp-h"><small>Step 3</small><b>Demo Account Login</b></div><div class="tp-b">
      <p class="tp-t">${I('lock', 14)} Google demo accounts for this task</p>${box('main', 1, 'Main Google account', 'demo.main@…')}${box('backup', 2, 'Backup Google account', 'demo.backup@…')}
      <div class="tp-acc own${on('own')}">${m ? mk(3) : ''}<b>Non-Google models</b><span>Your own personal account</span></div>
      <p class="tp-link${on('money')}">Subscription Reimbursement Form</p></div>`);
  }

  /* The task's Assigned Scenario page with a made-up scenario (content: scenario). o.pick: its fields can be tapped. */
  function scenario(o) {
    const s = o.data || HC.D.scenario, h = o.hi || '';
    const f = (k, label, body) => `<${o.pick ? 'button type="button"' : 'div'} class="sc-f${h ? (h.split(' ').indexOf(k) >= 0 ? ' hi' : ' lo') : ''}" data-f="${k}"><b>${label}</b>${body}</${o.pick ? 'button' : 'div'}>`;
    const p = (x) => `<span>${esc(x)}</span>`, li = (a) => `<span class="sc-li">${a.map((x, i) => `<span><i>${i + 1}.</i> ${esc(x)}</span>`).join('')}</span>`;
    return win('tp sc', '', `<div class="tp-h"><small>Step 5</small><b>Assigned Scenario</b></div><div class="tp-b">
      ${f('turns', 'Maximum user turns per model', p('5 (hard cap 5)'))}${f('goal', 'User goal — native', p(s.goal))}${f('prompt', 'Initial prompt — native', p(s.prompt))}
      ${f('follow', 'Suggested follow-ups — native', li(s.follow))}${f('attach', 'Attachment links', p(s.attach))}${f('artifacts', 'Required artifacts', p(s.artifacts))}
      ${f('rubric', 'Reference rubric — scoring anchor only', li(s.rubric))}${f('english', 'English reference', p(s.english))}${f('trace', 'Traceability — read only', p(s.trace))}</div>`);
  }

  /* A finished chat with Gemini Neon and Task on: the screenshot has to show both. upTo: how many messages show; hi: which
     one is lit; whole: the frame of the screenshot. */
  function chat(o) {
    const s = o.data || HC.D.scenario, list = s.chat.slice(0, o.upTo || s.chat.length); let me = 0;
    return win('gem ch' + (o.whole ? ' whole' : ''), bar('gemini.google.com'), `<div class="ch-in">${list.map((x, i) => { const mine = x[0] === 'me'; if (mine) me++; return `<div class="ch-m ${mine ? 'me' : 'ai'}${o.hi === i ? ' hi' : ''}">${mine ? `<i class="ch-n">${me}</i>` : ''}<p>${esc(x[1])}</p>${x[2] ? `<span class="ch-file">${I('file', 14)} ${esc(x[2])}</span>` : ''}</div>`; }).join('')}</div>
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
    return win('gem is-agent rst', bar('gemini.google.com'), `<aside class="gm-side"><strong>Gemini</strong><span class="on">${I('sparkle', 14)}<b>Agent</b>${mk(1)}</span>${it('pen', 'New chat')}${it('list', 'Library')}${it('eye', 'Images')}</aside>
      <div class="gm-stage"><div class="rs-t"><span class="rs-dbg">[debug] No Heartbeat connected</span><span class="rs-b">${I('bug', 19)}${mk(2)}</span></div>
        <div class="rs-r">${menu(3, it('trash', 'Delete Everything …', 'on', 3) + it('trash', '[dev only] Delete …', 'dim'))}</div>${old}</div>${empty}`);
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

  const KINDS = { gemini, gpt, accounts, scenario, chat, share, shared, reset, takeover, flag, turns, dash };
  /* "reset:dots" is the drawing reset with who: dots. */
  HC.mock = (name, o) => { const [kind, who] = String(name).split(':'); return KINDS[kind] ? KINDS[kind](who ? Object.assign({ who }, o) : o || {}) : ''; };
  HC.mockKinds = Object.keys(KINDS);
})(window);
