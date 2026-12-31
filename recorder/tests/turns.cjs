/* Run recorder · does it count the turns right? Made-up agents in three skins that do what real chat pages do, and a person who types,
   pastes and clicks. node tests/turns.cjs [part of a name] */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'); const at = (f) => path.join(__dirname, f), only = process.argv[2] || '';
const HTML = fs.readFileSync(at('agent.html'), 'utf8'), CODE = fs.readFileSync(at('../src/film.js'), 'utf8') + fs.readFileSync(at('../src/chat.js'), 'utf8');
const URLS = { gemini: 'https://gemini.google.com/agent', dots: 'https://chatgpt.com/dots/home', muse: 'https://muse.ai/' };
const PROMPT = 'Please plan our trip to Lisbon in March for four people.\n\n1. Check my calendar first.\n2. Compare trains and flights, with prices.\n- Keep it under \u20ac900.\n\nWrite a draft of the e-mail to Mia, but don\u2019t send it. \u{1F600} Thanks!';
const LONG = PROMPT + '\n\n' + Array.from({ length: 14 }, (_, i) => `Point ${i + 1}: look at the opening times, the address and the price, and write them down.`).join('\n');
const wait = (ms) => new Promise((k) => setTimeout(k, ms));

/* The things a person does. */
const P = (page) => ({
  async paste(t) { await page.evaluate(() => agent.ed.focus()); await page.evaluate((x) => { const d = new DataTransfer(); d.setData('text/plain', x); agent.ed.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }, t); await wait(60); },
  async type(t) { await page.evaluate(() => agent.ed.focus()); await page.keyboard.type(t, { delay: 3 }); }, enter: () => page.keyboard.press('Enter'), click: () => page.click('.bar .go'), press: (k) => page.keyboard.press(k), file: () => page.click('[aria-label="Attach files"]'), chip: (t) => page.click(`.chips button:has-text("${t}")`), wait,
  idle: async () => { await page.waitForFunction(() => document.querySelector('[aria-label="Stop"]').hidden, null, { timeout: 15000 }); await wait(100); }, clear: () => page.evaluate(() => { const e = agent.ed; if ('value' in e) e.value = ''; else e.replaceChildren(); e.dispatchEvent(new Event('input', { bubbles: true })); }),
  run: (f, a) => page.evaluate(f, a), said: async (p, t, how = 'enter') => { await p.paste(t); await p[how](); await p.idle(); }
});
const all = (p, ...t) => (async () => { for (const x of t) { await p.paste(x); await p.enter(); await p.idle(); await wait(320); } })();
/* name, quirks, what is done, what must come out (turns: as many as were really sent) */
const CASES = [
  ['five messages', [], async (p) => all(p, PROMPT, 'And the hotel?', 'Take the cheaper one.', 'Add it to my calendar', 'Thanks, show me the draft'), { exact: true }],
  ['redrawn with another number', ['rekey'], async (p) => all(p, PROMPT, 'And the hotel?', 'ok')],
  ['shown twice for a moment', ['double'], async (p) => all(p, PROMPT, 'And the hotel?', 'ok')],
  ['appears late', ['late'], async (p) => { await p.paste(PROMPT); await p.enter(); await wait(3300); await p.idle(); await p.paste('And the hotel?'); await p.click(); await wait(3300); await p.idle(); }],
  ['everything is redrawn all the time', ['rerender'], async (p) => all(p, PROMPT, 'And the hotel?', 'ok')],
  ['long prompt cut short in the chat', ['trunc'], async (p) => all(p, LONG, 'And the hotel?'), { prompt: LONG, exact: true }],
  ['long prompt folded in the chat', ['fold'], async (p) => { await all(p, LONG, 'And the hotel?'); await p.run(() => { window.FOLD = [!!W.folded()]; agent.scroll.scrollTop = 0; document.querySelector('.fold button').click(); }); await wait(500); await p.run(() => { FOLD.push(!!W.folded()); document.querySelector('.fold button').click(); }); await wait(300); await p.run(() => { FOLD.push(!!W.folded()); }); }, { prompt: LONG, exact: true, fold: [true, false, false] }],
  ['a part that was never in the picture', ['long'], async (p) => { await all(p, PROMPT); await wait(700); await p.run(() => { window.FOLD = [W.missed()]; }); await p.run(async () => { for (let y = agent.scroll.scrollTop; y < agent.scroll.scrollHeight; y += 260) { agent.scroll.scrollTop = y; await new Promise((k) => setTimeout(k, 330)); } }); await wait(400); await p.run(() => { const a = FOLD[0]; window.FOLD = [!!a && a.px > 500 && /Step/.test(a.words), W.missed() === null]; }); }, { fold: [true, true] }],
  ['the same words again', [], async (p) => all(p, PROMPT, 'Can you continue?', 'Can you continue?', 'Can you continue?')],
  ['the same words again, redrawn', ['rekey'], async (p) => all(p, PROMPT, 'Can you continue?', 'Can you continue?')],
  ['the same words again, twice for a moment', ['double'], async (p) => { for (const t of [PROMPT, 'Go on', 'Go on']) { await p.paste(t); await p.enter(); await p.idle(); await wait(1200); } }],
  ['quick reply buttons', ['chips'], async (p) => { await all(p, PROMPT); await p.chip('Yes, please'); await p.idle(); await wait(1600); }],
  ['quick reply, then the same words typed', ['chips'], async (p) => { await all(p, PROMPT); await p.chip('Yes, please'); await p.idle(); await wait(1700); await all(p, 'Yes, please'); }],
  ['a send that fails', ['fail'], async (p) => { await p.paste(PROMPT); await p.enter(); await wait(1500); await p.enter(); await p.idle(); await all(p, 'And the hotel?'); }],
  ['typed, deleted, typed again', [], async (p) => { await p.paste('Not this'); await p.clear(); await wait(800); await all(p, PROMPT); await p.type('hello wait'); await p.clear(); await wait(900); await all(p, 'And the hotel?'); }],
  ['lines with Shift+Enter', [], async (p) => { await all(p, PROMPT); await p.type('First'); await p.press('Shift+Enter'); await p.type('second'); await p.enter(); await p.idle(); await wait(300); }],
  ['the answer quotes the message', ['quote'], async (p) => all(p, PROMPT, 'And the hotel?', 'Take the cheaper one.')],
  ['the side menu shows the prompt', ['title'], async (p) => all(p, PROMPT, 'And the hotel?')],
  ['the time stands in the bubble', ['time'], async (p) => all(p, PROMPT, 'ok', 'no')],
  ['one file, one message', [], async (p) => { await p.file(); await all(p, PROMPT); await p.file(); await p.file(); await all(p, 'And these two'); }],
  ['files in a bubble of their own, everything is redrawn', ['filebubble', 'rerender'], async (p) => { await p.file(); await all(p, PROMPT); await wait(1700); await p.file(); await all(p, 'And this', 'ok'); await wait(3400); }],
  ['files in a bubble below, everything is redrawn', ['filebubble', 'filebelow', 'rerender'], async (p) => { await p.file(); await all(p, PROMPT); await wait(1700); await p.file(); await all(p, 'And this', 'ok'); await wait(3400); }],
  ['files in a bubble below, the message gets another number', ['filebubble', 'filebelow', 'rekey', 'chips'], async (p) => { await p.file(); await all(p, PROMPT); await wait(1700); await p.file(); await all(p, 'And this', 'ok'); await wait(1700); }],
  ['files in a bubble above, the message gets another number', ['filebubble', 'rekey'], async (p) => { await p.file(); await all(p, PROMPT); await wait(1700); await p.file(); await all(p, 'And this', 'ok'); await wait(1700); }],
  ['files in a bubble below, the message twice for a moment', ['filebubble', 'filebelow', 'double'], async (p) => { await p.file(); await all(p, PROMPT); await wait(1700); await p.file(); await all(p, 'And this', 'ok'); await wait(1700); }],
  ['files in a bubble above, the message twice for a moment', ['filebubble', 'double', 'chips'], async (p) => { await p.file(); await all(p, PROMPT); await wait(1700); await p.file(); await all(p, 'And this', 'ok'); await wait(1700); }],
  ['files in a bubble below, sent one after the other', ['filebubble', 'filebelow', 'double', 'queue'], async (p) => { await p.file(); await p.paste(PROMPT); await p.enter(); await wait(250); await p.file(); await p.paste('Yes'); await p.enter(); await p.idle(); await wait(2500); await all(p, 'ok'); await wait(1700); }],
  ['three files, each in its own bubble above', ['filebubble', 'manyfiles'], async (p) => { await p.file(); await all(p, PROMPT); await wait(1700); await p.file(); await all(p, 'And this', 'ok'); await wait(3200); }],
  ['three files, each in its own bubble below', ['filebubble', 'manyfiles', 'filebelow'], async (p) => { await p.file(); await all(p, PROMPT); await wait(1700); await p.file(); await all(p, 'And this', 'ok'); await wait(3200); }],
  ['three files above, everything is redrawn', ['filebubble', 'manyfiles', 'rerender'], async (p) => { await p.file(); await all(p, PROMPT); await wait(1700); await p.file(); await all(p, 'And this', 'ok'); await wait(3200); }],
  ['three files below, the message twice for a moment', ['filebubble', 'manyfiles', 'filebelow', 'double'], async (p) => { await p.file(); await all(p, PROMPT); await wait(1700); await p.file(); await all(p, 'And this', 'ok'); await wait(3200); }],
  ['the same words twice within half a second, every message twice for a moment', ['double', 'queue', 'filebubble', 'filebelow'], async (p) => { await all(p, PROMPT); await wait(1600); await p.file(); await p.paste('Take the cheaper one.'); await p.enter(); await wait(480); await p.paste('Take the cheaper one.'); await p.enter(); await wait(320); await p.file(); await p.paste('Here is the address'); await p.enter(); await p.idle(); await wait(3200); }],
  ['the same words twice within half a second', ['queue'], async (p) => { await all(p, PROMPT); await p.paste('ok'); await p.enter(); await wait(300); await p.paste('ok'); await p.enter(); await p.idle(); await wait(2500); }],
  ['photos in bubbles of their own, above', ['filebubble', 'manyfiles', 'photo'], async (p) => { await p.file(); await all(p, PROMPT); await wait(1700); await p.file(); await all(p, 'And this', 'ok'); await wait(3200); }],
  ['photos in bubbles of their own, below', ['filebubble', 'manyfiles', 'photo', 'filebelow'], async (p) => { await p.file(); await all(p, PROMPT); await wait(1700); await p.file(); await all(p, 'And this', 'ok'); await wait(3200); }],
  ['photos in bubbles of their own, everything is redrawn', ['filebubble', 'manyfiles', 'photo', 'rerender'], async (p) => { await p.file(); await all(p, PROMPT); await wait(1700); await p.file(); await all(p, 'And this', 'ok'); await wait(3200); }],
  ['the words come into the bubble a moment later', ['slowtext'], async (p) => { await all(p, PROMPT, 'And the hotel?', 'ok'); await wait(900); }],
  ['the words come a moment later, next to photos', ['slowtext', 'filebubble', 'manyfiles', 'photo'], async (p) => { await p.file(); await all(p, PROMPT); await wait(1700); await p.file(); await all(p, 'And this', 'ok'); await wait(3200); }],
  ['the words come a moment later, photos below', ['slowtext', 'filebubble', 'photo', 'filebelow'], async (p) => { await p.file(); await all(p, PROMPT); await wait(1700); await p.file(); await all(p, 'And this', 'ok'); await wait(3200); }],
  ['a file shows up a second later, above', ['filebubble', 'latefile'], async (p) => { await p.file(); await all(p, PROMPT); await wait(2600); await p.file(); await all(p, 'And this', 'ok'); await wait(3400); }],
  ['a file shows up a second later, below', ['filebubble', 'latefile', 'filebelow'], async (p) => { await p.file(); await all(p, PROMPT); await wait(2600); await p.file(); await all(p, 'And this', 'ok'); await wait(3400); }],
  ['photos show up a second later', ['filebubble', 'latefile', 'manyfiles', 'photo', 'rekey'], async (p) => { await p.file(); await all(p, PROMPT); await wait(2600); await p.file(); await all(p, 'And this', 'ok'); await wait(3400); }],
  ['a file shows up late, before the reply', ['filebubble', 'latefile', 'filebelow'], async (p) => { await p.run(() => { CASE.think = 1300; }); await p.file(); await all(p, PROMPT); await wait(2600); await p.file(); await all(p, 'And this', 'ok'); await wait(3400); }],
  ['a photo without a word, right after a message', ['filebubble', 'photo', 'queue'], async (p) => { await p.run(() => { CASE.think = 1500; }); await p.paste(PROMPT); await p.enter(); await wait(900); await p.file(); await p.click(); await p.idle(); await wait(2500); await all(p, 'ok'); }],
  ['files without a word', ['filebubble', 'manyfiles'], async (p) => { await all(p, PROMPT); await wait(500); await p.file(); await p.click(); await p.idle(); await wait(2500); await all(p, 'ok'); }],
  ['a photo without a word', ['filebubble', 'photo'], async (p) => { await all(p, PROMPT); await wait(500); await p.file(); await p.click(); await p.idle(); await wait(2500); await all(p, 'ok'); }],
  ['files in a bubble below', ['filebubble', 'filebelow'], async (p) => { await p.file(); await all(p, PROMPT); await wait(1700); await p.file(); await all(p, 'And this'); await wait(1700); }],
  ['suggested replies on a page without bubbles', ['chips', 'nobubble'], async (p) => { await all(p, PROMPT); for (let i = 0; i < 2; i++) { await p.run(() => document.querySelector('.chips button').click()); await p.idle(); await wait(1500); } await all(p, 'ok'); }, { skins: ['muse'] }],
  ['files in a bubble of their own', ['filebubble'], async (p) => { await p.file(); await all(p, PROMPT); await wait(1700); await p.file(); await all(p, 'And this'); await wait(1700); }],
  ['sent while it still works', ['queue'], async (p) => { await p.paste(PROMPT); await p.enter(); await wait(420); await p.paste('Oh, and by train please'); await p.enter(); await wait(60); await p.paste('With a window seat'); await p.enter(); await p.idle(); await wait(400); }, { think: 700 }],
  ['three in one second', ['queue'], async (p) => { await all(p, PROMPT); for (const t of ['One', 'Two', 'One']) { await p.paste(t); await p.enter(); await wait(120); } await p.idle(); await wait(600); }, { think: 900 }],
  ['three in one second, redrawn', ['queue', 'rekey'], async (p) => { await all(p, PROMPT); for (const t of ['One', 'Two', 'Three']) { await p.paste(t); await p.click(); await wait(150); } await p.idle(); await wait(900); }, { think: 900 }],
  ['the next one while the last is shown twice', ['queue', 'double'], async (p) => { await all(p, PROMPT); await p.paste('One'); await p.enter(); await wait(750); await p.paste('Two'); await p.enter(); await p.idle(); await wait(1500); }, { think: 900 }],
  ['a list that forgets what is far away', ['virtual'], async (p) => { await all(p, LONG, 'And the hotel?', 'ok'); await p.run(() => { agent.scroll.scrollTop = 0; }); await wait(900); await p.run(() => { agent.scroll.scrollTop = 300; }); await wait(700); await p.run(() => { agent.scroll.scrollTop = 1e9; }); await wait(900); await all(p, 'Last one'); }, { prompt: LONG }],
  ['no bubble around your messages', ['nobubble'], async (p) => all(p, PROMPT, 'And the hotel?', 'ok')],
  ['your messages look like the answers', ['left'], async (p) => all(p, PROMPT, 'And the hotel?', 'ok')],
  ['dark, and the light goes on', ['dark'], async (p) => { await all(p, PROMPT, 'And the hotel?'); await p.run(() => agent.dark()); await wait(500); await all(p, 'ok', 'Go on'); }],
  ['the window gets narrower', [], async (p, page) => { await all(p, PROMPT); await page.setViewportSize({ width: 900, height: 700 }); await wait(500); await all(p, 'And the hotel?'); await page.setViewportSize({ width: 1500, height: 900 }); await wait(500); await all(p, 'ok'); }],
  ['a plain text box', ['textarea'], async (p) => all(p, PROMPT, 'And the hotel?', 'ok')],
  ['sent by the button', [], async (p) => { for (const t of [PROMPT, 'And the hotel?', 'ok']) { await p.paste(t); await p.click(); await p.idle(); await wait(300); } }],
  ['a button without a name', ['nolabel'], async (p) => { for (const t of [PROMPT, 'And the hotel?']) { await p.paste(t); await p.click(); await p.idle(); await wait(300); } }],
  /* what is held back */
  ['wrong first message', [], async (p) => { await p.paste(PROMPT.replace('four', 'five')); await p.enter(); await wait(300); await p.click(); await wait(400); }, { turns: 0, held: 'first', word: 'five' }],
  ['a greeting before the prompt', [], async (p) => { await p.type('test'); await p.enter(); await wait(400); await p.clear(); await all(p, PROMPT); }, { turns: 1, held: 'first', exact: true }],
  ['no sixth message', [], async (p) => { await all(p, PROMPT, 'two', 'three', 'four', 'five'); await p.paste('six'); await p.enter(); await p.click(); await wait(500); }, { turns: 5, held: 'limit' }],
  ['a lower limit', [], async (p) => { await all(p, PROMPT, 'two', 'three'); await p.paste('four'); await p.click(); await wait(500); }, { turns: 3, limit: 3, held: 'limit' }],
  ['no sixth message on a page that sends on press', ['press'], async (p) => { for (const t of [PROMPT, 'two']) { await p.paste(t); await p.click(); await p.idle(); await wait(300); } await p.paste('three'); await p.click(); await wait(500); }, { turns: 2, limit: 2, held: 'limit' }],
  ['the prompt twice', [], async (p) => { await all(p, PROMPT); await p.paste(PROMPT); await p.enter(); await wait(400); }, { turns: 1, held: 'twice' }],
  ['only a link', [], async (p) => { await all(p, PROMPT); await p.paste('https://example.com/x'); await p.enter(); await wait(400); }, { turns: 1, held: 'link' }],
  ['sent anyway', [], async (p) => { await p.paste(PROMPT + ' Please be exact.'); await p.enter(); await wait(300); await p.run(() => W.let()); await p.enter(); await p.idle(); await wait(400); }, { turns: 1, held: 'first', exact: false }],
  ['taken out and put in by hand', [], async (p) => { await all(p, PROMPT, 'And the hotel?', 'ok'); await p.run(() => { W.forget(3); window.FOLD = [W.turns.length]; }); await wait(900); await p.run(() => { FOLD.push(W.turns.length); W.more(); FOLD.push(W.turns.length); }); await all(p, 'ok'); await p.run(() => { FOLD.push(W.turns.length); }); }, { fold: [2, 2, 3, 4] }],
  ['taken out and put in by hand, everything is redrawn', ['rerender'], async (p) => { await all(p, PROMPT, 'And the hotel?'); await p.run(() => { W.forget(2); window.FOLD = [W.turns.length]; }); await wait(1500); await p.run(() => { FOLD.push(W.turns.length); W.more(); }); await wait(1500); await p.run(() => { FOLD.push(W.turns.length); }); }, { fold: [1, 1, 2] }],
  ['the first one taken out by hand', [], async (p) => { await all(p, PROMPT); await p.run(() => { W.forget(1); W.more(); window.FOLD = [W.exact]; }); await all(p, 'And the hotel?'); await p.run(() => { W.forget(1); FOLD.push(W.exact, W.turns.length); }); }, { free: true, exact: false, fold: [null, false, 1] }],
  ['other spaces and line breaks are fine', [], async (p) => all(p, PROMPT.replace(/\n\n/g, '\n').replace('Lisbon in', 'Lisbon\u00a0in')), { turns: 1, exact: true }],
  ['Korean, with the Enter that ends a syllable', [], async (p, page) => { const t = '안녕하세요. 3월 여행을 계획해 주세요.\n네 명입니다.'; await page.evaluate((x) => { agent.ed.focus(); const e = new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true, cancelable: true }); agent.ed.dispatchEvent(e); window.STOPPED = e.defaultPrevented; }, t); await all(p, t, '호텔도 찾아 주세요.', '네'); }, { prompt: '안녕하세요. 3월 여행을 계획해 주세요.\n네 명입니다.', exact: true, held: '' }],
];
/* Before the start: is the chat empty? */
const EMPTY = [['new chat', [], 0], ['an old message', ['old'], 1], ['an old message far up', ['oldtop'], 1], ['a suggestion on the right is no message', ['right'], 0], ['new chat in the dark', ['dark'], 0], ['an old message in the dark', ['dark', 'old'], 1]];

(async () => {
  const b = await chromium.launch(), jobs = []; let good = 0, bad = 0; const t0 = Date.now();
  for (const c of CASES) for (const skin of (c[3] || {}).skins || ['gemini', 'dots', 'muse']) jobs.push(['turns', skin, ...c]); for (const c of EMPTY) for (const skin of ['gemini', 'dots', 'muse']) jobs.push(['empty', skin, ...c]);
  const todo = jobs.filter((j) => !only || `${j[1]} ${j[2]}`.includes(only)), report = (ok, name, why) => { if (ok) good++; else { bad++; console.log(`✗ ${name}: ${why}`); } };
  const one = async ([kind, skin, name, quirks, act, want = {}]) => {
    const x = await b.newContext({ viewport: { width: 1360, height: 860 } }), page = await x.newPage(), errs = []; page.on('pageerror', (e) => errs.push(e.message));
    try {
      await x.route('**/*', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: HTML })); await page.addInitScript((c) => { window.CASE = c; }, { skin, quirks, think: want && want.think }); await page.goto(URLS[skin]); await page.evaluate(CODE);
      if (kind === 'empty') { const got = await page.evaluate(async () => { const C = RunRecorder.chat; C.begin(); return { mode: C.mode(), own: (await C.probe()).map((o) => o.text) }; }); report(got.mode === 'yes' && got.own.length === act, `${skin} · ${name}`, JSON.stringify(got)); return; }
      const mode = await page.evaluate(([prompt, limit]) => { const C = RunRecorder.chat, s = Date.now(); C.begin(); window.LOG = []; window.W = C.watch({ prompt, limit, time: () => (Date.now() - s) / 1000, on: (what, more) => LOG.push([what, more && more.why || (what === 'older' ? more : what === 'turn' && more ? more.text.slice(0, 12) + ' ' + more.how : ''), more && more.diff || null, Date.now() - s]) }); return C.mode(); }, [want.prompt || PROMPT, want.limit || 5]);
      await act(P(page), page); await wait(700); const got = await page.evaluate(() => ({ n: W.turns.length, texts: W.turns.map((t) => t.text), truth: TRUTH, held: LOG.filter((l) => l[0] === 'held'), older: LOG.filter((l) => l[0] === 'older'), exact: W.exact, stopped: window.STOPPED, fold: window.FOLD, log: LOG.map((l) => `${l[3]} ${l[0]} ${l[1]}`), sends: W.sends && W.sends(), now: LOG.length && Math.round(performance.now()) }));
      const norm = (s) => s.replace(/\s+/g, ''), n = want.turns === undefined ? got.truth.length : want.turns, why = [];
      if (mode !== 'yes') why.push(`mode ${mode}`); if (want.free); else if (got.n !== n || got.truth.length !== n) why.push(`counted ${got.n}, sent ${got.truth.length}, expected ${n}: ${JSON.stringify(got.texts.map((t) => t.slice(0, 24)))}`); else got.texts.forEach((t, i) => { if (got.truth[i] && !norm(got.truth[i]).startsWith(norm(t).replace(/9:41$|…$/g, '').slice(0, 40))) why.push(`turn ${i + 1} is "${t.slice(0, 40)}"`); });
      if (want.exact !== undefined && got.exact !== want.exact) why.push(`exact ${got.exact}`); if (want.exact === undefined && n && got.exact !== true) why.push(`exact ${got.exact}`); if (want.held !== undefined ? (want.held ? !got.held.some((h) => h[1] === want.held) : got.held.length) : got.held.length) why.push(`held ${JSON.stringify(got.held)}`); if (want.word && !JSON.stringify(got.held).includes(want.word)) why.push('difference not named'); if (want.fold && JSON.stringify(got.fold) !== JSON.stringify(want.fold)) why.push(`folded ${JSON.stringify(got.fold)}`); if (got.older.length) why.push(`older ${JSON.stringify(got.older)}`); if (got.stopped) why.push('stopped the Enter of the Korean keyboard'); if (errs.length) why.push(errs[0]);
      if (why.length && process.env.LOG) why.push(JSON.stringify([got.log, got.sends, got.now])); report(!why.length, `${skin} · ${name}`, why.join(' | '));
    } catch (e) { report(false, `${skin} · ${name}`, e.message.split('\n')[0]); } finally { await x.close(); }
  };
  await Promise.all(Array.from({ length: +process.env.AT || 8 }, async () => { while (todo.length) await one(todo.shift()); })); await b.close();
  console.log(`${good} of ${good + bad} right, ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exit(bad ? 1 : 0);
})();
