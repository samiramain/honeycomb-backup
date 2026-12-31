// The hub in a real browser: npm run build && npm run test:ui
// Every page in three languages on a computer and a phone, then everything one can press. Nothing leaves this machine:
// all requests to other sites are stopped, and the hub must not even try one.
//   node tests/ui.cjs pages      only the pages          node tests/ui.cjs -pages      everything else
//   … computer  or  … phone      only on that one        (three terminals: pages, -pages computer, -pages phone)
const { chromium } = require('playwright'), { AsyncLocalStorage } = require('async_hooks');
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const ROOT = path.join(__dirname, '..'), DIST = path.join(ROOT, 'dist'), ONLY = (process.argv[2] || '').toLowerCase(), WHERE = process.argv[3] || '', LANGS = ['en', 'de', 'ko'];
const TYPES = { '.html': 'text/html', '.webp': 'image/webp', '.mp4': 'video/mp4' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(DIST, u === '/' ? 'index.html' : u); if (!f.startsWith(DIST) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  const n = fs.statSync(f).size, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), a = m ? +m[1] : 0, b = m && m[2] ? +m[2] : n - 1;
  r.writeHead(m ? 206 : 200, Object.assign({ 'content-type': TYPES[path.extname(f)] || 'text/plain', 'accept-ranges': 'bytes', 'content-length': b - a + 1 }, m ? { 'content-range': `bytes ${a}-${b}/${n}` } : {}));
  fs.createReadStream(f, { start: a, end: b }).pipe(r);
});
let browser, base; const fails = []; let passed = 0; const DEVICE = new AsyncLocalStorage();

/* The page as it is served, with the notice on only in the checks about it: it would lie over everything else. notice: true for every message, or the id of the only one that is on. until: also with the
   last day of a message; without it, these checks hold on every day. */
const PAGE = new Map(), served = (file, notice, until) => {
  const k = [file, notice, until].join(); if (!PAGE.has(k)) PAGE.set(k, fs.readFileSync(path.join(DIST, file), 'utf8').replace(/(<script type="application\/json" id="hub-data">)(.*?)(<\/script>)/s, (_m, a, raw, b) => { const data = JSON.parse(raw); data.site.notice.items.forEach((x) => { x.on = notice === true || x.id === notice; if (!until) delete x.until; }); return a + JSON.stringify(data).replace(/</g, '\\u003c') + b; }));
  return PAGE.get(k);
};
/* A fresh visitor. o: { lang (?lang=), locale (the browser's), phone, dark, still, url }
   Without o.phone, it's the device this check is running on. */
async function visit(hash, o = {}) {
  const phone = o.phone === undefined ? DEVICE.getStore() === 'phone' : o.phone;
  const ctx = await browser.newContext({ viewport: phone ? { width: 360, height: 740 } : { width: 1366, height: 900 }, isMobile: phone, hasTouch: phone, locale: o.locale || 'en-US', colorScheme: o.dark ? 'dark' : 'light', reducedMotion: o.still ? 'reduce' : 'no-preference', timezoneId: o.zone });
  /* The tour offers itself to everyone who is new here. Checks that aren't about it have seen it. */
  if (!o.tour) await ctx.addInitScript(() => { try { const k = 'honeycomb-hub:v1', s = JSON.parse(localStorage.getItem(k) || '{}'); s.pref = Object.assign({ tour: 1 }, s.pref); localStorage.setItem(k, JSON.stringify(s)); } catch (e) { /* no storage */ } });
  ctx.setDefaultTimeout(6000); const p = await ctx.newPage(), log = p.log = []; p.out = []; p.phone = phone;
  p.on('request', (r) => { const u = r.url(); if (!u.startsWith(base) && !/^(data|blob|file):/.test(u)) p.out.push(u); });
  await ctx.route('**/*', (r) => {
    const u = r.request().url();
    if (u.startsWith(base) && r.request().resourceType() === 'document') return r.fulfill({ contentType: 'text/html', body: served(u.includes('/claude/') ? 'claude/index.html' : 'index.html', o.notice || false, !!o.until) });
    if (u.startsWith(base) || /^(data|blob|file):/.test(u)) return r.continue();
    log.push('went to ' + u.slice(0, 90)); return r.abort();
  });
  p.on('pageerror', (e) => log.push('error: ' + e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) log.push('console: ' + m.text().slice(0, 160)); });
  if (o.time) await p.clock.setFixedTime(new Date(o.time)); if (o.clock) await p.clock.install(); /* the check turns the clock itself */
  await p.goto(o.url || `${base}${o.lang ? '?lang=' + o.lang : ''}${hash ? '#' + hash : ''}`); await p.waitForSelector('#view h1', { state: 'attached' });
  p.done = async () => { assert.deepEqual(log, []); await ctx.close(); };
  return p;
}
/* Every check runs on a computer and on a phone. only: 'computer' or 'phone' for what just one of them has, 'once' for a check
   that picks its devices itself or needs none. */
const jobs = [], check = (name, f, only) => { for (const d of only === 'once' ? ['computer'] : only ? [only] : ['computer', 'phone']) { const full = only === 'once' ? name : `${name} (${d})`, n = full.toLowerCase(); if ((ONLY[0] === '-' ? !n.includes(ONLY.slice(1)) : n.includes(ONLY)) && (!WHERE || WHERE === d)) jobs.push([full, () => DEVICE.run(d, f)]); } };
const title = (p) => p.textContent('#view h1'), hash = (p) => p.evaluate(() => location.hash.slice(1));
/* Wait until a page is on screen. */
const speaks = (p, l) => p.waitForFunction((x) => document.documentElement.lang === x && document.querySelector('.top [data-lang][aria-pressed="true"]').dataset.lang === x, l);
/* Choose another language: a button on a computer, a list on a phone. */
const talk = async (p, l) => { if (p.phone) await p.selectOption('.lang-m select', l); else await p.click(`.top [data-lang="${l}"]`); await speaks(p, l); };
const on = (p, id) => p.waitForFunction((x) => document.querySelector(`#view .page.p-${x}`), id);

/* ---------- every page ---------- */
const probe = (r) => {
  const v = document.querySelector('#view .page'), t = v.innerText, out = [], cut = (s) => s.replace(/\s+/g, ' ').trim().slice(0, 60);
  if (!v.querySelector('h1') || !v.querySelector('h1').innerText.trim()) out.push('no title');
  const m = /\{\w+\}|undefined|\[object|\bNaN\b|`|\*\*|\]\(/.exec(t); if (m) out.push(`odd text: …${cut(t.slice(Math.max(0, m.index - 25), m.index + 35))}`);
  const wide = document.documentElement.scrollWidth - innerWidth; if (wide > 0) out.push(`${wide}px wider than the screen`);
  v.querySelectorAll('a[href^="#"]').forEach((a) => { const id = a.getAttribute('href').slice(1).split('/')[0]; if (HC.ORDER.indexOf(id) < 0) out.push(`link to nowhere: ${a.getAttribute('href')}`); });
  document.querySelectorAll('button, a, select, input:not([type=file])').forEach((b) => { if (!b.checkVisibility({ checkVisibilityCSS: true })) return; const n = b.innerText || b.getAttribute('aria-label') || b.getAttribute('title') || (b.labels && b.labels.length && b.labels[0].innerText) || (b.id && (document.querySelector(`label[for="${b.id}"]`) || {}).innerText); if (!n || !n.trim()) out.push(`no name: ${b.outerHTML.slice(0, 80)}`); });
  /* There, but see-through: a part that nobody sees although every click on it still works. */
  document.getAnimations().forEach((a) => { try { a.finish(); } catch (e) { /* one that never ends */ } });
  v.querySelectorAll('h1, h2, p, table, .vid, .pic, .mock, .note, .card, .nums, .btn, .legend').forEach((e) => { if (!e.checkVisibility({ checkVisibilityCSS: true }) || e.closest('.hero-art')) return; let o = 1; for (let x = e; x && x !== v; x = x.parentElement) o *= +getComputedStyle(x).opacity; if (o < 0.3) out.push(`see-through: ${e.className || e.tagName} ${cut(e.innerText)}`); });
  const ids = [...document.querySelectorAll('[id]')].map((e) => e.id), twice = ids.filter((x, i) => ids.indexOf(x) !== i); if (twice.length) out.push(`id used twice: ${twice}`);
  v.querySelectorAll('h1, h2, .btn, .chip, .card, td, .ex-f div, .seg button, .nums p, .hp-o button, .ui, .trail small, .pl-l button, .faq-list li').forEach((e) => { if (!e.checkVisibility({ checkVisibilityCSS: true })) return; const b = e.getBoundingClientRect(); if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') out.push(`text cut off: ${cut(e.innerText)}`); if (b.right > innerWidth + 1 && !e.closest('.chips, .tbl')) out.push(`off the screen: ${cut(e.innerText)}`); });
  const part = r.split('/')[1]; if (part && !['task', 'videos', 'troubleshooting'].includes(r.split('/')[0]) && !v.querySelector('#' + CSS.escape(part))) out.push(`no part ${part}`);
  document.querySelectorAll('.nav-h, .nav-a, .tabs a, .tabs button, .chips a, .top .btn').forEach((e) => { if (e.checkVisibility({ checkVisibilityCSS: true }) && e.scrollWidth > e.clientWidth + 2) out.push(`menu text cut off: ${cut(e.innerText)}`); });
  return out;
};
const site = JSON.parse(fs.readFileSync(path.join(ROOT, 'content/site.json'), 'utf8')), PAGES = site.sections.flatMap((s) => s.pages);
const STEPS = ['setup', 'gpt', 'agent', 'rules', 'login', 'plan', 'scenario', 'files', 'identity', 'evidence', 'mode', 'rating', 'submit'].map((s) => 'task/' + s);
const PARTS = ['accounts/money', 'questions/q-pause', 'run/rules', 'proof/show', 'proof/share', 'proof/pay', 'proof/where', 'drivers/find', 'outcome/cases', 'not-available/q-neon', 'not-available/q-shopping', 'gpt/astra', 'gpt/versus', 'gpt/model', 'gpt/steps', 'gpt/regular', 'gpt/form', 'gpt/mode', 'in-task/pause', 'in-task/task-id', 'in-task/skip', 'videos/first', 'videos/guides', 'videos/gpt-chip', 'videos/w-gpt', 'guidelines/cases', 'troubleshooting/neon-missing', 'videos/setup', 'comment/compare', 'compare/order', 'qm-team/hours', 'qm-team/ask', 'help/qms', 'run/agents', 'record/late', 'checklist/astra', 'checklist/pay', 'checklist/agents', 'checklist/proof', 'mistakes/sent-back'];
for (const l of LANGS) for (const phone of [false, true]) check(`pages: all in ${l} on a ${phone ? 'phone' : 'computer'}`, async () => {
  const p = await visit('home', { lang: l, phone, still: true }), found = [];
  for (const r of [...PAGES, ...STEPS, ...PARTS]) { await p.evaluate((x) => HC.go2(x), r); await p.waitForTimeout(25); for (const m of await p.evaluate(probe, r)) found.push(`${r}: ${m}`); }
  assert.equal(await p.evaluate(() => document.documentElement.lang), l); assert.deepEqual(found, []); await p.done();
}, 'once');
check('pages: every picture loads', async () => {
  const p = await visit('home', { still: true }), bad = [];
  for (const r of [...PAGES, ...STEPS]) { await p.evaluate((x) => HC.go2(x), r); bad.push(...await p.evaluate(async (x) => (await Promise.all([...document.querySelectorAll('#view img, #view video[poster]')].map(async (e) => { const s = e.poster || e.src, i = new Image(); i.src = s; try { await i.decode(); return ''; } catch (err) { return `${x}: ${s.slice(-40)}`; } }))).filter(Boolean), r)); }
  assert.deepEqual(bad, []); await p.done();
}, 'once');

/* ---------- languages and themes ---------- */
check('language: the browser’s own first, then the choice, and it stays', async () => {
  for (const [locale, l] of [['de-AT', 'de'], ['ko-KR', 'ko'], ['en-GB', 'en'], ['fr-FR', 'en']]) { const p = await visit('proof', { locale }); assert.equal(await p.evaluate(() => document.documentElement.lang), l, locale); await p.done(); }
  const p = await visit('compare', { lang: 'kr' }); assert.equal(await title(p), '어느 모델이 더 나았나요?');
  await p.evaluate(() => { scrollTo(0, 300); document.querySelector('.top [data-lang="de"]').click(); }); /* Playwright's own click would scroll */ await speaks(p, 'de'); assert.equal(await title(p), 'Welches Modell war besser?');
  assert.equal(await hash(p), 'compare'); assert.ok(Math.abs(await p.evaluate(() => scrollY) - 300) < 5, 'the page stays where it was'); assert.match(p.url(), /lang=de/);
  await p.goto(base + '#compare'); await p.reload(); assert.equal(await title(p), 'Welches Modell war besser?'); await p.done();
  const q = await visit('home', { phone: true }); await q.selectOption('.lang-m select', 'ko'); await speaks(q, 'ko'); assert.match(await title(q), /Honeycomb 작업/); await q.done();
}, 'once');
check('theme: follows the device, then the button, and it stays', async () => {
  const p = await visit('home', { dark: true }), bg = () => p.evaluate(() => getComputedStyle(document.body).backgroundColor), dark = await bg();
  await p.click('#theme'); await p.waitForFunction(() => document.documentElement.getAttribute('data-theme') === 'light'); assert.notEqual(await bg(), dark); await p.reload(); assert.notEqual(await bg(), dark); await p.done();
});

/* ---------- finding one's way ---------- */
check('menu: a section opens its first page, and only the one you’re in unfolds', async () => {
  const p = await visit('home'); await p.click('.rail .nav-s[data-sec="rate"] .nav-h'); await on(p, 'compare');
  assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.rail .here')].map((s) => s.dataset.sec)), ['rate']); await p.click('.rail [data-page="drivers"]'); await on(p, 'drivers'); assert.equal(await title(p), 'What was the main problem?');
  assert.equal(await p.title(), 'What was the main problem? · Honeycomb Hub'); assert.equal(await p.evaluate(() => document.activeElement.tagName), 'H1'); await p.done();
}, 'computer');
check('Back returns to the same spot; a link starts at the top', async () => {
  const p = await visit('guidelines'); await p.evaluate(() => scrollTo(0, 1500)); await p.waitForTimeout(120); if (p.phone) await p.evaluate(() => document.querySelector('.chips a[href="#glossary"]').click()); else await p.click('.rail [data-page="glossary"]'); await on(p, 'glossary'); assert.equal(await p.evaluate(() => scrollY), 0);
  await p.goBack(); await on(p, 'guidelines'); assert.ok(Math.abs(await p.evaluate(() => scrollY) - 1500) < 5); await p.done();
});
check('an address that doesn’t exist opens Home', async () => { const p = await visit('nothing-here/at-all'); assert.match(await title(p), /one clear step/); await p.done(); });
check('phone: the bar and the menu', async () => {
  const p = await visit('home', { still: true }); await p.click('.tabs [data-tab="menu"]'); await p.click('.sheet [data-sec="quality"] [data-fold]'); assert.equal(await p.getAttribute('.sheet [data-sec="quality"] [data-fold]', 'aria-expanded'), 'true');
  await p.click('.sheet [data-page="examples"]'); await on(p, 'examples'); assert.equal(await p.isVisible('.sheet'), false); assert.equal(await p.getAttribute('.tabs [data-tab="menu"]', 'aria-current'), 'true');
  await p.click('.chips a:has-text("Common mistakes")'); await on(p, 'mistakes'); await p.click('.tabs [data-faq]'); await p.waitForSelector('.faq input'); assert.equal(await p.evaluate(() => document.activeElement.type), 'search'); await p.done();
}, 'phone');
check('search box: answers first, then the rest, with the keyboard', async () => {
  const p = await visit('home'); await p.keyboard.press('/'); await p.keyboard.type('share lnik'); await p.waitForSelector('.find-r a'); assert.match(await p.textContent('.find-r a'), /How do I get the share link/);
  await p.keyboard.press('Enter'); await on(p, 'troubleshooting'); assert.equal(await hash(p), 'troubleshooting/share-link'); assert.match(await p.textContent('.faq-a h3'), /share link/);
  await p.keyboard.press('/'); await p.keyboard.type('glossary'); await p.keyboard.press('Enter'); await on(p, 'glossary');
  await p.fill('#q', 'zzzqqq'); assert.match(await p.textContent('.find-r'), /Nothing found/); await p.keyboard.press('Escape'); assert.equal(await p.isVisible('.find-r'), false); await p.done();
  const k = await visit('home', { lang: 'ko' }); await k.fill('#q', '공유버튼 없음'); await k.waitForSelector('.find-r a'); assert.match(await k.textContent('.find-r a'), /Share 버튼이 없어요/);
  /* Enter while a syllable is still being typed must not open anything. */
  await k.evaluate(() => { document.querySelector('#q').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true })); }); assert.equal(await hash(k), 'home'); await k.done();
});

/* ---------- self-help ---------- */
check('self-help window: Ctrl+F on any page, again for the browser’s own search', async () => {
  const p = await visit('proof'); await p.keyboard.press('Control+f'); await p.waitForSelector('dialog.spot[open]'); await p.keyboard.type('model is stuk'); assert.match(await p.textContent('.spot .faq-a h3'), /stuck/);
  await p.keyboard.press('ArrowDown'); assert.equal(await p.getAttribute('.spot .faq-list li:nth-child(2)', 'aria-selected'), 'true'); await p.keyboard.press('Control+f'); assert.equal(await p.isVisible('dialog.spot'), false);
  await p.click('.top-help'); await p.fill('.spot input', 'neon locked'); await p.click('.spot .faq-a .btn.pri'); await on(p, 'not-available'); assert.equal(await p.isVisible('dialog.spot'), false); await p.waitForFunction(() => document.querySelector('#q-neon').open);
  await p.keyboard.press('?'); await p.waitForSelector('dialog.spot[open]'); await p.keyboard.press('Escape'); assert.equal(await p.isVisible('dialog.spot'), false); await p.done();
}, 'computer'); /* on a phone it's in the bar at the bottom: see there */
check('self-help page: topics, examples, more, and a link to one answer', async () => {
  const p = await visit('troubleshooting'), n = () => p.evaluate(() => document.querySelectorAll('.faq-list li').length); assert.equal(await n(), await p.evaluate(() => HC.D.faq.popular.length)); assert.ok(await n() > 5);
  await p.click('.faq [data-topic="rate"]'); assert.ok(await n() >= 7); await p.click('.faq-m'); assert.ok(await n() > 7); await p.click('.faq [data-topic="rate"]'); await p.click('.faq [data-try]'); assert.equal(await p.isVisible('.faq-a'), true);
  await p.click('.faq-list li'); assert.match(await hash(p), /^troubleshooting\/[\w-]+$/); await p.fill('.faq input', 'zzzqqq'); assert.equal(await p.isVisible('.faq-none'), true); await p.done();
  const q = await visit('troubleshooting/no-share', { lang: 'de' }); assert.match(await q.textContent('.faq-a h3'), /keinen Share-Button/); await q.done();
});

/* ---------- the task ---------- */
check('the task: twelve steps for two models, ten for three, with buttons and arrow keys', async () => {
  const p = await visit('task'), step = () => p.textContent('.st-n'); assert.equal(await step(), 'Step 1 of 12'); for (let i = 0; i < 11; i++) await p.click('.st-nav .pri'); assert.equal(await step(), 'Step 12 of 12'); assert.equal(await hash(p), 'task/submit');
  await p.click('.st-nav [data-fresh]'); assert.equal(await step(), 'Step 1 of 12'); assert.equal(await p.evaluate(() => document.querySelectorAll('.trail .seen').length), 0); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowLeft'); assert.equal(await hash(p), 'task/gpt');
  await p.click('.trail [data-go="5"]'); assert.equal(await p.textContent('.st-h h2'), 'Read the scenario, then chat'); await p.click('#view [data-type="three"]'); assert.equal(await p.textContent('.st-h h2'), 'Read the scenario, then chat'); assert.equal(await p.getAttribute('#view [data-type="three"]', 'aria-pressed'), 'true'); assert.match(await step(), / of 10$/);
  await p.click('.sc-f[data-f="prompt"]'); assert.match(await p.textContent('.sc-x'), /first message/); await p.click('.sc-f[data-f="prompt"]'); assert.equal(await p.$('.sc-x'), null); await p.done();
  const q = await visit('task/setup', { lang: 'de' }); assert.equal(await q.evaluate(() => HC.type()), 'two'); await q.evaluate(() => HC.go2('task/agent')); await q.waitForFunction(() => HC.type() === 'three'); assert.match(await q.textContent('.st-h h2'), /Agent/); await q.reload(); assert.match(await q.textContent('.st-h h2'), /Agent/); await q.done();
});
check('the task: with two models each step names its page as the task does, in its order', async () => {
  const NAMES = ['Gemini Neon + TASK / GPT Setup — Required', 'Try GPT Shopping Research Before Starting', 'Task vs. GPT_ShoppingResearch — Rater Instructions', 'Demo Account Login', 'Conversation Links and Screen Recordings', 'Assigned Scenario', 'File Safety Acknowledgment', 'Model Identity Verification', 'Conversation Evidence', 'GPT Run Mode', 'Comparative Ratings', 'All steps complete'];
  for (const l of LANGS) { const p = await visit('task', { lang: l, still: true }), seen = []; for (let i = 0; i < 12; i++) { seen.push(await p.textContent('.st-h .ui')); if (i < 11) await p.click('.st-nav .pri'); } assert.deepEqual(seen, NAMES, l); await p.done(); }
});
check('the task: a clip opens in place of the picture and plays with subtitles', async () => {
  for (const [type, one, two] of [['two', 'w-gemini', 'w-gpt'], ['three', 'selection', 'conversation']]) {
    const p = await visit('task/identity', { lang: 'ko' }); await p.click(`#view [data-type="${type}"]`); await p.click(`[data-watch="${one}"]`); await p.waitForFunction(() => { const v = document.querySelector('.st-p video'); return v && v.currentTime > 0.2; }, null, { timeout: 8000 }); assert.equal(await p.isVisible('.m-pic'), false); assert.match(await p.textContent('.vcap'), /[가-힣]/);
    await p.click(`[data-watch="${two}"]`); await p.waitForFunction((x) => { const v = document.querySelector(`.vid[data-clip="${x}"] video`); return v && v.currentTime > 0.2; }, two, { timeout: 8000 }); assert.equal(await p.evaluate((x) => document.querySelector(`.vid[data-clip="${x}"] video`).paused, one), true);
    await p.click(`[data-watch="${two}"]`); assert.equal(await p.isVisible('.m-pic'), true); await p.click('.shot'); await p.waitForSelector('dialog.zoom[open]'); await p.keyboard.press('Escape'); await p.done();
  }
});
check('helpers: every path of all three ends with an answer', async () => {
  for (const id of ['run', 'outcome', 'drivers']) {
    const p = await visit(id, { still: true }); let ends = 0;
    const walk = async (way) => { await p.evaluate((w) => { const b = document.querySelector('.helper [data-again]'); if (!b.hidden) b.click(); w.forEach((i) => document.querySelector(`.helper [data-opt="${i}"]`).click()); }, way); const n = await p.evaluate(() => (document.querySelector('.hp-r') ? (document.querySelector('.hp-v > b').innerText.trim() ? -1 : -2) : document.querySelectorAll('.hp-o button').length)); assert.notEqual(n, -2); if (n === -1) { ends++; return; } assert.ok(n >= 2 && way.length < 7); for (let i = 0; i < n; i++) await walk([...way, i]); };
    await walk([]); assert.ok(ends >= 4, `${id}: ${ends}`); await p.done();
  }
});

/* ---------- the tools ---------- */
check('rating check: from empty to "no contradictions", and no promise', async () => {
  const p = await visit('rating-check'); assert.match(await p.textContent('.rc-v'), /Fill in/); await p.selectOption('#rc-pref', '3'); await p.selectOption('#rc-outcome', 'Goal met well'); await p.selectOption('#rc-primary', 'none'); assert.match(await p.textContent('.rc-o'), /A tie is not a win/);
  await p.selectOption('#rc-pref', '1'); await p.fill('#rc-comment', 'Task compared both products with correct prices and gave a file that opened. GPT_ShoppingResearch listed one product for the wrong country.'); assert.match(await p.textContent('.rc-v'), /No contradictions found/); assert.match(await p.textContent('.rc-v'), /no guarantee/); assert.doesNotMatch(await p.textContent('.rc-o'), /You can submit/);
  await p.click('#view [data-type="three"]'); assert.equal(await p.locator('#rc-r0').count(), 1); await p.selectOption('#rc-r0', 'Dots'); await p.selectOption('#rc-r1', 'Dots'); assert.match(await p.textContent('.rc-o'), /Dots has two ranks/); await p.reload(); assert.equal(await p.inputValue('#rc-r0'), 'Dots'); await p.click('[data-clear]'); assert.equal(await p.inputValue('#rc-r0'), ''); await p.done();
});
check('rating check: a warning is a state of its own, in every language', async () => {
  for (const [l, head, count, miss, fine] of [['en', 'Look at this again', 'To check: 1', 'GPT answered on the second attempt and gave the right total. Task never came back with an answer.', 'GPT answered at once and gave the right total. Task made no progress for 7 minutes and stayed stuck.'], ['de', 'Sieh dir das noch einmal an', 'Zu prüfen: 1', 'Task hat z. B. nach dem zweiten Versuch gar nichts geliefert. GPT lieferte die richtige Summe.', 'Task hing z. B. beim zweiten Versuch 7 Minuten lang. GPT lieferte sofort die richtige Summe.'], ['ko', '한 번 더 확인하세요', '확인할 곳: 1개', 'GPT는 두 번째 시도에서 올바른 합계를 알려 주었습니다. Task는 끝까지 아무런 결과도 내놓지 못했습니다.', 'GPT는 바로 올바른 합계를 알려 주었습니다. Task는 7분 동안 멈춰 있었고 끝까지 결과를 내놓지 못했습니다.']]) {
    const p = await visit('rating-check', { lang: l }), box = () => p.evaluate(() => { const b = document.querySelector('.rc-o'); return [b.className, b.querySelector('.rc-v > div > b').textContent, b.querySelector('.rc-v small').textContent]; });
    await p.selectOption('#rc-pref', '5'); await p.selectOption('#rc-outcome', 'Failed'); await p.selectOption('#rc-primary', 'Latency / slow response'); await p.fill('#rc-comment', miss);
    assert.deepEqual(await box(), ['rc-o review', head, count], l); assert.equal(await p.locator('.rc-l .warn').count(), 1, l); assert.equal(await p.isVisible('.rc-o a[href="#checklist"]'), true); assert.match(await p.textContent('.rc-c'), /: 2 /, `${l}: two sentences`);
    const color = () => p.evaluate(() => getComputedStyle(document.querySelector('.rc-o')).backgroundColor), review = await color(); await p.fill('#rc-comment', fine); assert.equal((await box())[0], 'rc-o good', l); assert.notEqual(await color(), review, 'it looks different, too'); await p.done();
  }
});
check('Gemini Agent: a page of its own, one click from where it matters', async () => {
  for (const [l, title, open] of [['en', 'How to open Gemini Agent', /gemini\.google\.com.*main.*Demo Account Login.*first entry.*Agent.*selected.*selection screenshot/s], ['de', 'So öffnest du Gemini Agent', /gemini\.google\.com.*Hauptkonto.*Demo Account Login.*erste Eintrag.*Agent.*ausgewählt.*Screenshot der Auswahl/s], ['ko', 'Gemini Agent 여는 방법', /gemini\.google\.com.*Demo Account Login.*기본\(main\).*첫 번째 항목.*선택되었는지.*선택 화면 스크린샷/s]]) {
    const p = await visit('task/agent', { lang: l }), links = () => p.evaluate(() => [...document.querySelectorAll('#view a[href^="#gemini-agent"]')].length); assert.match(await p.textContent('.st-h h2'), /Gemini Agent/); assert.ok(await links() >= 1, l);
    await p.evaluate(() => document.querySelector('.st-card a[href="#gemini-agent"], .stepper a[href="#gemini-agent"]').click()); await on(p, 'gemini-agent'); assert.equal(await p.textContent('#view h1'), title); assert.equal(await p.locator('#steps .nums > li').count(), 6); assert.match(await p.textContent('#steps'), open, l); assert.equal(await p.locator('.gem.is-agent').count(), 1);
    for (const id of ['proof', 'glossary', 'not-available', 'wrong-setup', 'updates']) { await p.evaluate((x) => HC.go2(x), id); await on(p, id); assert.ok(await links() >= 1, `${l} ${id}`); }
    await p.evaluate(() => HC.go2('home')); await on(p, 'home'); assert.match(await p.textContent('[data-pick="three"]'), /Gemini Agent/); assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.hero-art .hv-name.n3')].map((x) => [...x.querySelectorAll('tspan')].map((t) => t.textContent).join(' ') || x.textContent)), ['Gemini Agent', 'Dots', 'Muse']); await p.done();
  }
});
/* Everything the page holds, seen or not: closed parts, lists to choose from, names for screen readers. Not the packed data, where
   the old name may stay as a search word. */
const OLD = /mono\s?-?thread|모노\s?스레드/i, held = () => { const b = document.body.cloneNode(true); b.querySelectorAll('script, style').forEach((x) => x.remove()); return document.title + b.outerHTML; };
for (const l of LANGS) check(`pages: the old name of Gemini Agent is on none of them, in ${l}`, async () => {
  const p = await visit('home', { lang: l, phone: false, still: true }), found = [];
  for (const type of ['two', 'three']) {
    let seen = 0;
    for (const r of [...PAGES, ...STEPS, ...PARTS, ...site.clips.concat(site.first, site.guides).map((c) => 'videos/' + c)]) {
      await p.evaluate(([x, t]) => { HC.state.pref.type = t; HC.go2('home'); HC.go2(x); }, [r, type]); await on(p, r.split('/')[0]); await p.waitForTimeout(15); /* a step that only one kind of task has switches the kind */
      const t = await p.evaluate(held), m = OLD.exec(t); if (m) found.push(`${type} ${r}: ${t.slice(Math.max(0, m.index - 40), m.index + 30)}`); if (await p.evaluate(() => HC.type()) === type) seen++;
    }
    assert.ok(seen > 40, `${type}: ${seen}`);
  }
  assert.deepEqual(found, []); await p.done();
}, 'once');
check('search: the old name still leads to Gemini Agent, without showing up', async () => {
  for (const [l, q, a] of [['en', 'monothread', /What is Gemini Agent\?/], ['de', 'monothread', /Was ist Gemini Agent\?/], ['ko', '모노스레드', /Gemini Agent가 무엇인가요\?/]]) {
    const p = await visit('home', { lang: l }); await p.fill('#q', q); await p.waitForSelector('.find-r a'); const t = await p.textContent('.find-r'); assert.match(t, a, l); assert.doesNotMatch(t, OLD, l); await p.done();
  }
});
check('rating check: Gemini Agent in the list and in the field names; earlier ratings and comments with the old name count', async () => {
  const p = await visit('rating-check'); await p.click('#view [data-type="three"]'); assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('#rc-r0 option')].map((o) => o.textContent).slice(1)), ['Gemini Agent', 'Dots', 'Muse']); assert.match(await p.textContent('.rc-f'), /Gemini Agent Outcome.*Gemini Agent Primary Driver.*None \(Gemini Agent won cleanly\).*Gemini Agent Secondary Driver/s);
  await p.selectOption('#rc-r0', 'Dots'); await p.selectOption('#rc-r1', 'Gemini Agent'); await p.selectOption('#rc-r2', 'Muse'); await p.selectOption('#rc-outcome', 'Partially met'); await p.selectOption('#rc-primary', 'Local factuality & sources');
  for (const n of ['Gemini Agent', 'Monothread']) { await p.fill('#rc-comment', `Dots had the right price and a file that opened. ${n} named an old price, and Muse left out one of the requests.`); assert.equal(await p.getAttribute('.rc-o', 'class'), 'rc-o good', n); }
  await p.fill('#rc-comment', 'Dots had the right price and a file that opened. The other one named an old price, and Muse left out a request.'); assert.equal(await p.getAttribute('.rc-o', 'class'), 'rc-o review'); assert.match(await p.textContent('.rc-l .warn'), /Gemini Agent/); await p.selectOption('#rc-r0', 'Gemini Agent'); assert.match(await p.textContent('.rc-o'), /Gemini Agent has two ranks/);
  await p.evaluate(() => { HC.state.rating.three = { ranks: ['Muse', 'Monothread', 'Dots'], outcome: 'Failed' }; HC.save(true); }); await p.reload(); await p.waitForSelector('#rc-r1'); assert.deepEqual(await p.evaluate(() => [0, 1, 2].map((i) => document.querySelector('#rc-r' + i).value)), ['Muse', 'Gemini Agent', 'Dots']); assert.match(await p.textContent('.rc-l'), /Each model has its own rank/); await p.done();
});
/* ---------- the QM team and the War Room ---------- */
const rows = (p) => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('.qm')].map((li) => { const t = (s) => (li.querySelector(s) || { textContent: '' }).textContent.replace(/[\u00a0\u202f\s]+/g, ' ').trim(); return [li.querySelector('a').firstChild.textContent, [t('.qm-s'), [...li.querySelectorAll('.qm-h > *')].map((x) => x.textContent.replace(/[\u00a0\u202f\s]+/g, ' ').trim())]]; })));
const said = async (p, s) => (await p.textContent(s)).replace(/[\u00a0\u202f\s]+/g, ' ').trim();
const EVENING = '2026-12-24T18:20:00Z'; /* a Thursday: 10:20 AM in Los Angeles, 19:20 in Berlin, 3:20 AM on Friday in Seoul */
check('QM team: everyone’s hours on the visitor’s own clock, in three languages', async () => {
  const p = await visit('qm-team', { lang: 'de', locale: 'de-DE', zone: 'Europe/Berlin', time: EVENING }); assert.equal(await said(p, '.qm-c'), '4 QMs sind gerade da'); assert.equal(await said(p, '.qm-k'), 'Jetzt: Donnerstag, 19:20'); assert.equal(await p.$eval('.qm-z select', (s) => s.selectedOptions[0].textContent), 'Meine Zeit: Berlin');
  const de = await rows(p); assert.deepEqual(Object.keys(de), ['@Jesus_O_QMO_AR_Coding', '@Andy.D-QM', '@Huan_QM', '@jake.ruiz', '@gabriel.fonseca', '@Davide_QMO_IT', '@Yash_Attri_QM', '@Jayanth_Peddi_QM']);
  assert.deepEqual(de['@Andy.D-QM'], ['Gerade da, bis 0:00', ['16:00 bis 0:00 Mo bis Fr', 'Nicht an Feiertagen']]); assert.deepEqual(de['@jake.ruiz'], ['Gerade da, bis 20:00', ['17:00 bis 20:00 Mo bis Fr', '5:00 bis 8:00 Di bis Sa']]); assert.deepEqual(de['@Davide_QMO_IT'], ['Wieder da: morgen um 4:00', ['4:00 bis 11:00 Di bis Sa']]); assert.deepEqual(de['@Jesus_O_QMO_AR_Coding'], ['Gerade da, bis 2:00', ['18:00 bis 2:00 (am nächsten Tag) Mo bis Fr']]); assert.deepEqual(de['@Jayanth_Peddi_QM'], ['Zeiten noch nicht bekannt', []]);
  assert.equal(await p.locator('.qm-b i.now').count(), 5); /* the running shifts; the one over midnight has two pieces, jake.ruiz's other block stays pale */ await p.done();
  const u = await visit('qm-team', { locale: 'en-US', zone: 'America/New_York', time: EVENING }), en = await rows(u); assert.deepEqual(en['@Andy.D-QM'], ['Available now, until 6:00 PM', ['10:00 AM to 6:00 PM Mon to Fri', 'Not on holidays']]); assert.deepEqual(en['@gabriel.fonseca'], ['Back today at 3:00 PM', ['3:00 PM to 9:00 PM Mon to Fri']]); assert.deepEqual(en['@Davide_QMO_IT'][1], ['10:00 PM to 5:00 AM (next day) Mon to Fri']); assert.equal(await said(u, '.qm-ax div'), '12 AM6 AM12 PM6 PM12 AM'); await u.done();
  const k = await visit('qm-team', { lang: 'ko', locale: 'ko-KR', zone: 'Asia/Seoul', time: EVENING }), ko = await rows(k); assert.equal(await said(k, '.qm-k'), '지금: 금요일, 오전 3:20'); assert.deepEqual(ko['@Andy.D-QM'], ['지금 있음, 오전 8:00까지', ['오전 12:00~오전 8:00 화~토', '공휴일 제외']]); assert.equal(ko['@gabriel.fonseca'][0], '오늘 오전 5:00부터'); /* the 25th in Los Angeles is a holiday */ assert.deepEqual(ko['@Yash_Attri_QM'], ['월요일 오후 6:00부터', ['오후 6:00~오전 2:00(다음 날) 월~금', '공휴일 제외']]); await k.done();
});
check('QM team: another time zone can be chosen and stays; as posted it is Pacific time', async () => {
  const p = await visit('qm-team', { locale: 'en-US', zone: 'Europe/Berlin', time: EVENING }); await p.selectOption('.qm-z select', 'America/Los_Angeles'); let r = await rows(p); assert.deepEqual(r['@jake.ruiz'][1], ['8:00 AM to 11:00 AM Mon to Fri', '8:00 PM to 11:00 PM Mon to Fri']); assert.deepEqual(r['@Yash_Attri_QM'], ['Back Monday at 1:00 AM', ['1:00 AM to 9:00 AM Mon to Fri', 'Not on holidays']]); assert.equal(await said(p, '.qm-k'), 'Now: Thursday, 10:20 AM');
  await p.reload(); await p.waitForSelector('.qm'); assert.equal(await p.inputValue('.qm-z select'), 'America/Los_Angeles'); await p.selectOption('.qm-z select', { label: 'Kolkata' }); r = await rows(p); assert.deepEqual(r['@Huan_QM'], ['Available now, until 2:30 AM', ['6:30 PM to 2:30 AM (next day) Mon to Fri']]);
  await p.selectOption('.qm-z select', ''); assert.match(await said(p, '.qm-k'), /7:20 PM/); assert.equal(await p.evaluate(() => 'zone' in HC.state.pref), false); assert.ok(await p.locator('.qm-z option').count() > 300); await p.done();
});
check('QM team: nobody on the weekend, then the next one; and it follows the clock by itself', async () => {
  const w = await visit('qm-team', { locale: 'en-US', zone: 'Europe/Berlin', time: '2026-12-26T18:20:00Z' }); assert.equal(await said(w, '.qm-c'), 'No QM is available right now'); assert.match(await said(w, '.qm-x'), /^Next: @Yash_Attri_QM .*Monday at 10:00 AM$/); assert.equal((await rows(w))['@Huan_QM'][0], 'Back Monday at 2:00 PM'); await w.done();
  const p = await visit('home', { locale: 'en-US', zone: 'Europe/Berlin' }); await p.clock.install({ time: new Date('2026-12-24T20:59:55Z') }); await p.evaluate(() => HC.go2('qm-team')); await p.waitForSelector('.qm'); assert.equal(await said(p, '.qm-c'), '4 QMs are available now'); await p.focus('.qm a[href$="Andy.D-QM"]');
  await p.clock.runFor(11000); assert.equal(await said(p, '.qm-c'), '3 QMs are available now'); assert.match((await rows(p))['@Huan_QM'][0], /^Back tomorrow at 2:00 PM$/); assert.match(await p.evaluate(() => document.activeElement.getAttribute('href')), /Andy\.D-QM$/); await p.done();
});
check('QM team and War Room: one click from where help is needed', async () => {
  const p = await visit('war-room', { lang: 'de', time: EVENING, zone: 'Europe/Berlin' }), a = await p.$eval('.ph-b a', (x) => [x.href, x.target, x.rel, x.className, x.firstChild.textContent.trim()]); assert.deepEqual(a, ['https://meet.google.com/nmj-vgss-ohb', '_blank', 'noopener noreferrer', 'btn pri big', 'Zum War Room']); assert.match(await said(p, '.qm-now'), /4 QMs sind gerade da.*@Jesus_O_QMO_AR_Coding.*bis 2:00.*@jake\.ruiz.*bis 20:00/);
  await p.click('.qm-host .lk'); await on(p, 'qm-team'); assert.equal(await p.getAttribute('.qm a', 'href'), 'https://community.outlier.ai/u/Jesus_O_QMO_AR_Coding'); for (const id of ['help', 'community']) { await p.evaluate((x) => HC.go2(x), id); await on(p, id); assert.ok(await p.locator('#view a[href="#qm-team"]').count(), id); } assert.equal(await p.locator('.soon').count(), 1); /* only the Honeycomb channel is still missing here */
  await p.fill('#q', 'jake.ruiz'); await p.waitForSelector('.find-r a'); assert.match(await p.textContent('.find-r'), /QM-Team/); await p.fill('#q', 'war room link'); assert.match(await p.textContent('.find-r a'), /Wie komme ich in den War Room\?/); await p.done();
});

/* ---------- the notice ---------- */
/* Each message has its own switch in content/site.json. These checks turn them on and off themselves, so they hold whatever is on right now. */
const up = (p) => p.waitForSelector('.nt[open]'), gone = (p) => p.waitForFunction(() => !document.querySelector('.nt') || !document.querySelector('.nt').open), shutIt = async (p) => { await up(p); await p.click('.nt header [data-x]'); await gone(p); };
const THREAD = 'https://community.outlier.ai/t/about-shopping-research-gas-fail/2993857', go = async (p, r) => { await p.evaluate((x) => HC.go2(x), r); await on(p, r.split('/')[0]); };
check('notice: comes up every time the hub is opened, on any page, and leads to what to check', async () => {
  const SAY = { en: ['Important right now', 'See what to check', 'Got it', /^From the QM team, /, 'Read the thread'], de: ['Gerade wichtig', 'Zur Checkliste', 'Verstanden', /^Vom QM-Team, /, 'Zum Beitrag'], ko: ['지금 꼭 알아 두세요', '확인 목록 보기', '확인했습니다', /^QM 팀 공지, /, '원문 보기'] };
  for (const [l, hash] of [['en', ''], ['de', 'proof/show'], ['ko', 'troubleshooting/neon-missing']]) {
    const p = await visit(hash, { lang: l, notice: true }); await up(p); assert.equal(await p.textContent('.nt h2'), SAY[l][0]); assert.match(await p.textContent('.nt-tag'), SAY[l][3]); assert.deepEqual(await p.$$eval('.nt-c', (x) => x.map((c) => c.dataset.nt)), ['astra', 'pay-rate', 'ai-tools', 'shared-account', 'sent-back', 'critical-error', 'two-models']);
    const out = (s) => p.$eval(s, (x) => [x.getAttribute('href'), x.target, x.rel, x.firstChild.textContent.trim()]); assert.deepEqual(await out('.nt footer a'), ['#checklist', '', '', SAY[l][1]]); assert.deepEqual(await out('[data-nt="two-models"] > p .lk'), [THREAD, '_blank', 'noopener noreferrer', SAY[l][4]]); assert.equal((await p.textContent('.nt footer [data-x]')).trim(), SAY[l][2]);
    await p.click('.nt footer [data-x]'); await gone(p); await go(p, 'proof'); await go(p, 'home'); await p.waitForTimeout(500); assert.equal(await p.locator('.nt[open]').count(), 0, 'not while moving around');
    await p.reload(); await up(p); await p.keyboard.press('Escape'); await gone(p); await p.goto(base + '#run'); await p.reload(); await up(p); await p.click('.nt footer a'); await gone(p); await on(p, 'checklist'); assert.equal(await p.evaluate(() => scrollY), 0); await p.done();
  }
});
check('notice: the way out is always in view, and so is the start of the second message', async () => {
  for (const [lang, width, height] of [['en', 0, 0], ['de', 360, 640], ['ko', 320, 568], ['de', 740, 360], ['en', 390, 844], ['de', 390, 844], ['ko', 390, 844]]) {
    const p = await visit('', { lang, notice: true, still: true }); if (width) await p.setViewportSize({ width, height }); await up(p); const r = await p.evaluate(() => { const B = (s) => { const b = document.querySelector(s).getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight + 1 && b.left >= 0 && b.right <= innerWidth + 1; }; return [B('.nt h2'), B('.nt footer a'), B('.nt footer [data-x]'), B('.nt header [data-x]'), document.querySelector('.nt').scrollWidth <= document.querySelector('.nt').clientWidth + 1]; }); assert.deepEqual(r, [true, true, true, true, true], `${lang} ${width}x${height}`);
    if (height === 844) assert.ok(await p.evaluate(() => document.querySelector('.nt-c + .nt-c h3').getBoundingClientRect().bottom <= document.querySelector('.nt-b').getBoundingClientRect().bottom), `${lang}: the second message shows without scrolling`);
    await p.done();
  }
});
check('notice: the error in the ratings is fixed: a green line says so in the pop-up, the Rating check, at that step and where a blocked task is explained', async () => {
  const p = await visit('rating-check', { lang: 'de', notice: true }); await up(p); assert.match(await p.textContent('.nt-c.fixed'), /Behoben.*jetzt verwerfen.*Invalid.*Du kannst weitermachen/s); await shutIt(p); const says = (t) => { assert.match(t, /Behoben.*bei der Bewertung.*Invalid/s); assert.doesNotMatch(t, /auf Pause/); };
  says(await p.textContent('.nt-r.ok')); await p.click('.nt-r a'); await on(p, 'troubleshooting'); await p.waitForSelector('.faq-a:not([hidden]) .flg');
  for (const [type, n] of [['two', 11], ['three', 9]]) { await go(p, 'task/rating'); await p.click(`#view [data-type="${type}"]`); assert.match(await p.textContent('.st-h .ui'), /Comparative Ratings/); assert.match(await p.textContent('.st-n'), new RegExp(`\\b${n}\\b`)); says(await p.textContent('.st-card .nt-r.ok')); await p.click('.st-nav .btn'); await p.waitForFunction((x) => new RegExp(`\\b${x}\\b`).test(document.querySelector('.st-n').textContent), n - 1); assert.equal(await p.locator('.st-card .nt-r').count(), 0, 'only at that step'); }
  await go(p, 'questions/q-blocked'); await p.waitForSelector('#q-blocked[open] .nt-r.ok'); says(await p.textContent('#q-blocked .nt-r')); await go(p, 'proof'); assert.equal(await p.locator('.nt-r').count(), 0); await p.done();
});
check('notice: good news has a last day, and then it goes by itself', async () => {
  const last = site.notice.items.find((x) => x.id === 'critical-error').until, after = new Date(Date.parse(last) + 864e5).toISOString().slice(0, 10), seen = (p) => p.$$eval('.nt-c', (x) => x.map((c) => c.dataset.nt));
  for (const [day, there] of [[last, true], [after, false]]) { const p = await visit('rating-check', { notice: true, until: true, time: `${day}T12:00:00Z`, zone: 'UTC' }); await up(p); assert.equal((await seen(p)).includes('critical-error'), there, day); assert.ok((await seen(p)).includes('ai-tools'), day); await p.keyboard.press('Escape'); await gone(p); assert.equal(await p.locator('.nt-r').count(), there ? 1 : 0, day); await p.done(); }
});
check('the error in the ratings: its answer stays, found in the words people use, and shows the button that dismisses it', async () => {
  for (const [l, words, says] of [['en', ['critical', 'gas fail', 'error step 9', 'critical error in my rating', 'dismiss the linter'], /dismiss it now.*Invalid, the thumbs down.*You can go on.*Message one QM in chat with your task ID/s], ['de', ['critical fehler', 'fehler in schritt 9'], /jetzt verwerfen.*Invalid, den Daumen nach unten.*Du kannst weitermachen.*Schreib einem QM im Chat und nenn deine Aufgaben-ID/s], ['ko', ['크리티컬 오류', '9단계 오류'], /직접 없앨 수 있습니다.*Invalid\(엄지손가락 아래 표시\).*계속해도 됩니다.*QM 한 명에게 채팅으로 작업 ID/s]]) {
    const p = await visit('troubleshooting', { lang: l }); assert.equal(await p.locator('.faq-m').isVisible(), false, 'the questions people ask most are all in view');
    for (const w of words) { await p.fill('#faq-p', w); assert.match(await p.textContent('.faq-a h3'), /Critical/, w); assert.match(await p.textContent('.faq-a .md'), says, w); } assert.equal((await p.textContent('.faq-a .flg .fl-x')).trim(), 'Invalid'); assert.ok(await p.evaluate(() => { const a = document.querySelector('.faq-a .flg').getBoundingClientRect(), b = document.querySelector('.faq-a .fl-x').getBoundingClientRect(); return b.width > 60 && b.right <= a.right && b.bottom <= a.bottom; }), l); assert.equal(await p.getAttribute('.faq-a .btn.pri', 'href'), '#rating-check'); await p.done();
  }
});
check('notice: tasks with two models are off: the reminders say so, and the hub shows the other kind first', async () => {
  const p = await visit('task', { lang: 'de', notice: true }); await shutIt(p); assert.equal(await p.evaluate(() => HC.type()), 'three', 'nobody chose yet'); assert.equal(await p.locator('.nt-r').count(), 0); await p.click('#view [data-type="two"]'); assert.match(await p.textContent('.nt-r'), /Im Moment: keine Aufgaben mit zwei Modellen.*Neon geht nicht\? Das kannst du tun/s); await p.reload(); await shutIt(p); assert.equal(await p.evaluate(() => HC.type()), 'two', 'a choice stays');
  await go(p, 'troubleshooting/no-tasks'); await p.waitForSelector('.faq-a .nt-r'); await go(p, 'questions/q-no-tasks'); await p.waitForSelector('#q-no-tasks[open] .nt-r'); await p.click('#q-no-tasks .nt-r a'); await on(p, 'not-available'); await p.waitForSelector('#q-neon[open]'); await p.done();
});
check('notice: Astra, never Instant, stands first and is marked as very important; it shows wrong and right, and leads to its part of the page about GPT', async () => {
  for (const [l, very, title, says] of [['en', 'Very important', 'GPT: always Astra 6.3, never Instant', /by itself.*sent back \(SBQ\).*Before the command:.*Astra 6\.3.*After the command:.*Choose Astra again.*selection screenshot/s], ['de', 'Sehr wichtig', 'GPT: immer Astra 6.3, nie Instant', /von selbst.*zurückkommen \(SBQ\).*Vor dem Befehl:.*Astra 6\.3.*Nach dem Befehl:.*Wähl Astra noch einmal.*Screenshot der Auswahl/s], ['ko', '매우 중요', 'GPT는 항상 Astra 6.3, Instant는 안 됩니다', /저절로.*반려될 수 있습니다\(SBQ\).*보내기 전에:.*Astra 6\.3.*보낸 뒤에:.*Astra를 다시 고르세요.*선택 화면 스크린샷/s]]) {
    const p = await visit('home', { lang: l, notice: true, still: true }), c = '.nt-c:first-of-type'; await up(p); assert.equal(await p.getAttribute(c, 'data-nt'), 'astra'); assert.equal(await p.textContent(`${c} h3`), title); assert.equal(await p.textContent(`${c} .vip`), very); assert.match(await p.textContent(c), says, l); assert.equal(await p.locator(`${c} .nt-ok`).count(), 3);
    assert.deepEqual(await p.$$eval('.nt-c', (x) => x.filter((e) => e.querySelector('.vip')).map((e) => e.dataset.nt)), ['astra', 'pay-rate'], 'only two are very important');
    assert.equal(await p.isVisible(`${c} .chp`), !p.phone, 'on a phone, the words are enough'); assert.deepEqual(await p.$$eval(`${c} .chp .cp`, (x) => x.map((e) => [e.classList.contains('ok') ? 'ok' : 'no', e.querySelector('.gp-chip').textContent.trim(), e.querySelector('.gp-m').textContent.trim()])), [['no', 'Active', 'Instant'], ['ok', 'Ready', '6.3 Astra Medium']]);
    assert.ok(await p.evaluate(() => { const c = document.querySelector(innerWidth < 700 ? '[data-nt="astra"] .nt-ok' : '[data-nt="astra"]').getBoundingClientRect(), b = document.querySelector('.nt-b').getBoundingClientRect(); return c.top >= b.top - 1 && c.bottom <= b.bottom; }), `${l}: all of it shows without scrolling, or on a phone at least the first thing to do`);
    await p.click('[data-nt="astra"] a[href="#gpt/astra"]'); await gone(p); await on(p, 'gpt'); await p.waitForFunction(() => { const r = document.querySelector('#astra').getBoundingClientRect(); return r.top >= 50 && r.top < innerHeight / 2; }); assert.equal(await p.textContent('#astra .vip'), very); assert.equal(await p.locator('#watch .vid').count(), 3); await p.done();
  }
  const q = await visit('home', { notice: true, still: true, dark: true, phone: false }); await up(q); assert.deepEqual([...new Set(await q.$$eval('.nt .chp b:not(.gp-m)', (x) => x.map((e) => getComputedStyle(e).color)))], ['rgb(31, 31, 31)'], 'a drawing is light, so its words stay dark'); await q.done();
});
check('notice: the pay rate comes second, very important too, and leads to what to check', async () => {
  for (const [l, title, says] of [['en', 'Never show your pay rate', /not in a screenshot, a recording, a shared link, a post or a call.*close Outlier’s pages.*look at the whole picture/s], ['de', 'Zeig nie deinen Stundensatz', /nicht in einem Screenshot, einer Aufnahme, einem Freigabelink, einem Beitrag oder einem Call.*Schließ die Seiten von Outlier.*Sieh dir das ganze Bild/s], ['ko', '시급은 절대 보여 주지 마세요', /스크린샷, 녹화, 공유 링크, 게시글, 통화.*Outlier 페이지를 닫으세요.*그림 전체를 다시/s]]) {
    const p = await visit('home', { lang: l, notice: true, still: true }); await up(p); assert.equal(await p.getAttribute('.nt-c + .nt-c', 'data-nt'), 'pay-rate'); assert.equal(await p.textContent('.nt-c + .nt-c h3'), title); assert.match(await p.textContent('.nt-c + .nt-c'), says, l); assert.match(await p.getAttribute('.nt-c + .nt-c', 'class'), /strict/);
    await p.click('[data-nt="pay-rate"] a[href="#proof/pay"]'); await gone(p); await on(p, 'proof'); await p.waitForFunction(() => { const r = document.querySelector('#pay').getBoundingClientRect(); return r.top >= 50 && r.top < innerHeight / 2; }); assert.equal(await p.locator('#pay .vip').count(), 1); assert.equal(await p.locator('#pay .nums > li').count(), 3); assert.equal(await p.locator('#view .mock.pay').count(), 1); assert.deepEqual(await p.$$eval('.pay .py-r b', (x) => x.map((e) => e.textContent)), ['00.00'], 'no amount that could be real'); assert.equal(await p.locator('#view [data-watch="pay-rate"]').count(), 1); await p.done();
  }
});
check('notice: no AI tools comes third, in red, and leads to the three signs that give such a tool away', async () => {
  for (const [l, title, bar] of [['en', 'No AI tools that control your browser', /started debugging this browser/], ['de', 'Keine KI darf deinen Browser steuern', /Fehlerbehebung für diesen Browser gestartet/], ['ko', '브라우저를 조작하는 AI 도구 금지', /디버깅을 시작함/]]) {
    const p = await visit('home', { lang: l, notice: true, still: true }); await up(p); assert.deepEqual(await p.$$eval('.nt-c.strict', (x) => x.map((e) => e.dataset.nt)), ['astra', 'pay-rate', 'ai-tools']); assert.equal(await p.textContent('[data-nt="ai-tools"] h3'), title); assert.equal(await p.locator('[data-nt="ai-tools"] .vip').count(), 0);
    await p.click('[data-nt="ai-tools"] a'); await gone(p); await on(p, 'run'); await p.waitForFunction(() => { const r = document.querySelector('#agents').getBoundingClientRect(); return r.top >= 56 && r.top < innerHeight / 2; }); assert.equal(await p.locator('#agents .tko .mk').count(), 3); assert.equal(await p.locator('#agents .legend li').count(), 3); assert.match(await p.textContent('#agents .legend li >> nth=0'), bar);
    assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.tko .tk-bar span, .tko .tk-tag span')].filter((e) => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1).map((e) => e.textContent)), [], `${l}: the words in the drawing are all there`); assert.match(await p.textContent('#view .note.no'), /Gemini Agent/); await p.click('#view .note.no a'); await on(p, 'wrong-setup'); await p.done();
  }
});
check('notice: models must not find each other’s work: right after the three rules, and it leads to the two ways with their drawing', async () => {
  for (const [l, title, ways] of [['en', 'Don’t let one model find another model’s work', ['The safest: a separate account for each model', 'Or clean up between the runs']], ['de', 'Kein Modell darf die Arbeit eines anderen finden', ['Am sichersten: ein eigenes Konto für jedes Modell', 'Oder räum zwischen den Durchläufen auf']], ['ko', '한 모델이 다른 모델의 작업물을 찾지 못하게 하세요', ['가장 안전한 방법: 모델마다 다른 계정', '아니면 실행 사이에 정리하기']]]) {
    const p = await visit('home', { lang: l, notice: true, still: true }); await up(p); assert.equal(await p.getAttribute('[data-nt="ai-tools"] + .nt-c', 'data-nt'), 'shared-account'); assert.equal(await p.textContent('[data-nt="shared-account"] h3'), title); assert.equal(await p.locator('[data-nt="shared-account"] h3 svg').count(), 1); assert.equal(await p.locator('[data-nt="shared-account"] .nt-ok').count(), 2); assert.equal(await p.locator('[data-nt="shared-account"] .nt-no').count(), 1);
    await p.click('[data-nt="shared-account"] a'); await gone(p); await on(p, 'accounts'); await p.waitForFunction(() => { const r = document.querySelector('#clean').getBoundingClientRect(); return r.top >= 56 && r.top < innerHeight / 2; }); assert.equal(await p.locator('#clean .shd .sh-a').count(), 4); assert.deepEqual(await p.$$eval('#clean + section .nums > li > div > b', (x) => x.map((y) => y.textContent)), ways); await p.click('#found a[href="#wrong-setup/steps"]'); await on(p, 'wrong-setup'); await p.done();
  }
});
check('accounts: in the drawing of shared accounts no word is cut or broken, however narrow it gets', async () => {
  const whole = (p, at) => p.evaluate((s) => { const d = document.querySelector(s), b = d.getBoundingClientRect(), bad = []; d.querySelectorAll('.sh-a, .sh-m, .sh-t').forEach((e) => { const r = e.getBoundingClientRect(), a = e.parentElement.closest('.sh-a, .shr-c').getBoundingClientRect(); if (e.scrollWidth > e.clientWidth + 1 || r.left < a.left - .5 || r.right > a.right + .5 || r.right > b.right + .5) bad.push('out: ' + e.textContent); }); d.querySelectorAll('.sh-t em, .sh-r .sh-m').forEach((e) => { if (e.getClientRects().length > 1 || e.getBoundingClientRect().height > 32) bad.push('broken: ' + e.textContent); }); return [d.querySelectorAll('.sh-a').length, bad]; }, at);
  for (const l of LANGS) {
    const p = await visit('accounts/clean', { lang: l }); for (const w of p.phone ? [320, 360, 390, 430] : [700, 768, 1024, 1366]) { await p.setViewportSize({ width: w, height: 844 }); await p.waitForTimeout(60); assert.deepEqual(await whole(p, '#clean .shd'), [4, []], `${l} ${w}`); }
    await go(p, 'troubleshooting/clean-account'); for (const w of p.phone ? [320, 360, 390] : [768, 1366]) { await p.setViewportSize({ width: w, height: 844 }); await p.waitForTimeout(60); assert.deepEqual(await whole(p, '.faq-a .shd'), [4, []], `${l} ${w}, self-help`); } await p.done();
  }
});
check('resetting the agents: every number in a drawing is there once and in the list beside it, and nothing sticks out, however narrow it gets', async () => {
  const look = (p, at) => p.evaluate((s) => { const box = document.querySelector(s), m = box.getBoundingClientRect(), bad = []; box.querySelectorAll('.mk, .rs-b, .rs-m, .rs-set, .rs-m span, .rs-set span, .on b').forEach((e) => { const r = e.getBoundingClientRect(); if (!r.width) return; if (r.left < m.left || r.right > m.right - 3 || e.matches('b') && e.scrollWidth > e.clientWidth + 1) bad.push(e.className + ' ' + e.textContent); }); box.querySelectorAll('.rs-m span, .rs-set span').forEach((e) => { const k = e.querySelector('.mk'), t = e.querySelector('b'); if (k && t && t.getClientRects().length && t.getBoundingClientRect().right > k.getBoundingClientRect().left + 1) bad.push('over its number: ' + e.textContent); }); return [[...box.querySelectorAll('.mk')].filter((x) => x.getClientRects().length).map((x) => x.textContent).sort().join(''), bad]; }, at);
  const NR = { gemini: '123', dots: '123', muse: '123456' };
  for (const l of LANGS) {
    const p = await visit('reset', { lang: l }); for (const w of p.phone ? [320, 360, 390, 430] : [700, 768, 1024, 1366]) { await p.setViewportSize({ width: w, height: 844 }); await p.waitForTimeout(60); for (const who of Object.keys(NR)) { assert.deepEqual(await look(p, `#${who} .mock`), [NR[who], []], `${l} ${w} ${who}`); assert.equal(await p.locator(`#${who} .legend li`).count(), NR[who].length); } }
    for (const who of Object.keys(NR)) { await go(p, 'troubleshooting/reset-' + who); for (const w of p.phone ? [320, 390] : [768, 1366]) { await p.setViewportSize({ width: w, height: 844 }); await p.waitForTimeout(60); assert.deepEqual(await look(p, '.faq-a .mock'), [NR[who], []], `${l} ${w} ${who}, self-help`); } } await p.done();
  }
});
check('resetting the agents: "Show me" plays the clicks in their order, stops on a click, and ends with an empty chat', async () => {
  for (const [l, show, stop, empty] of [['en', 'Show me', 'Stop', 'The chat is empty'], ['de', 'Zeig es mir', 'Stopp', 'Der Chat ist leer'], ['ko', '클릭 순서 보기', '멈추기', '대화가 비어 있습니다']]) {
    const p = await visit('reset/dots', { lang: l, clock: true, still: true }), at = (who) => p.evaluate((s) => { const f = document.querySelector(`#${s} .dm`), seen = (e) => getComputedStyle(e).visibility === 'visible', hit = f.querySelector('.mock .hit'), c = f.querySelector('.dm-c'); return [f.classList.contains('playing'), hit ? hit.textContent : '', [...f.querySelectorAll('.legend li')].findIndex((x) => x.classList.contains('now')) + 1, [...f.querySelectorAll('[data-s]')].filter(seen).length, seen(f.querySelector('.rs-ok')), !!c]; }, who), step = (ms) => p.clock.runFor(ms);
    assert.equal((await p.textContent('#dots [data-demo]')).trim(), show); assert.deepEqual(await at('dots'), [false, '', 0, 2, false, false], 'standing still, it shows everything');
    await p.click('#dots [data-demo]'); assert.equal((await p.textContent('#dots [data-demo]')).trim(), stop); await step(400); assert.deepEqual(await at('dots'), [true, '1', 1, 0, false, true]); await step(1900); assert.deepEqual(await at('dots'), [true, '2', 2, 1, false, true]);
    /* the pointer is where the click is */
    assert.ok(await p.evaluate(() => { const c = document.querySelector('#dots .dm-c').getBoundingClientRect(), m = document.querySelector('#dots .mock .hit').getBoundingClientRect(); return Math.abs(c.left - (m.left + m.width / 2)) < 6 && Math.abs(c.top - (m.top + m.height / 2)) < 6; }), l);
    await step(1900); assert.deepEqual(await at('dots'), [true, '3', 3, 2, false, true]); await step(1900); const end = await at('dots'); assert.equal(end[4], true, 'an empty chat'); assert.equal(end[3], 0); assert.equal((await p.textContent('#dots .rs-ok')).trim(), empty); await step(2600); assert.deepEqual(await at('dots'), [false, '', 0, 2, false, false], 'and back to the start'); assert.equal((await p.textContent('#dots [data-demo]')).trim(), show);
    /* one at a time, and a click stops it */
    await p.click('#muse [data-demo]'); await step(400); await p.click('#gemini [data-demo]'); await step(400); assert.equal((await at('muse'))[0], false); assert.equal((await at('gemini'))[0], true); await p.click('#gemini [data-demo]'); assert.deepEqual(await at('gemini'), [false, '', 0, 1, false, false]); await p.click('#muse [data-demo]'); await step(400); await go(p, 'run'); await step(30000); await p.done();
  }
});
check('resetting the agents: one click away wherever a new chat is needed', async () => {
  for (const l of LANGS) {
    const p = await visit('gemini-agent', { lang: l }); await p.click('#steps a[href="#reset/gemini"]'); await on(p, 'reset'); await p.waitForFunction(() => { const r = document.querySelector('#gemini').getBoundingClientRect(); return r.top >= 50 && r.top < innerHeight / 2; });
    await go(p, 'task/agent'); await p.click('#view [data-type="three"]'); for (const [r, sel] of [['task/agent', '.st-card a[href="#reset"]'], ['run/rules', '#rules a[href="#reset"]'], ['record', '#steps a[href="#reset"]'], ['wrong-setup', '#steps a[href="#reset"]'], ['checklist/chat', '#chat a[href="#reset"]'], ['accounts/found', '#found a[href="#reset"]'], ['first-task', '#view a[href="#reset"]'], ['guidelines', '#view a[href="#reset"]']]) { await go(p, r); await p.waitForSelector(sel).catch(() => assert.fail(`${l} ${r}`)); }
    /* a link inside a point of the list opens the page and leaves the tick alone */
    await go(p, 'checklist/chat'); await p.click('#chat a[href="#reset"]'); await on(p, 'reset'); await go(p, 'checklist'); assert.equal(await p.isChecked('#chat input'), false); await p.done();
  }
});
check('a model found another model’s work: "What do I do now?" and the self-help say stop, clean up, start again', async () => {
  for (const [l, words, says] of [['en', ['i see you already have a draft', 'model found the other draft'], /Stop.*Start this model again in a new, empty chat, with a new recording/s], ['de', ['du hast schon einen entwurf', 'termin gibt es schon'], /Brich den Durchlauf ab.*Starte dieses Modell noch einmal in einem neuen, leeren Chat, mit einer neuen Aufnahme/s], ['ko', ['이미 초안이 있다고 해요', '기존 일정'], /멈추세요.*새 대화에서 이 모델을 다시 시작하세요/s]]) {
    const p = await visit('run', { lang: l }); await p.click('.helper [data-opt="2"]'); assert.equal(await p.locator('.hp-r.stop').count(), 1); assert.deepEqual(await p.$$eval('.hp-r .links a', (x) => x.map((a) => a.getAttribute('href'))), ['#accounts/clean', '#wrong-setup/steps']);
    await go(p, 'troubleshooting'); for (const w of words) { await p.fill('#faq-p', w); assert.match(await p.textContent('.faq-a .md'), says, `${l} ${w}`); } await p.click('.faq-a .btn.pri'); await on(p, 'accounts'); await p.done();
  }
});
check('notice: why tasks get sent back: eight short points, and each one leads to its details', async () => {
  for (const [l, first] of [['en', 'Clean Google account'], ['de', 'Google-Konto aufgeräumt'], ['ko', '정리된 Google 계정']]) {
    const p = await visit('home', { lang: l, notice: true, still: true }); await up(p); const list = await p.$$eval('.nt .pts li:not(.more) a', (x) => x.map((a) => [a.getAttribute('href'), a.querySelector('.hx b').textContent, a.querySelector('span:last-child').textContent])); assert.deepEqual(list.map((x) => x[1]), ['1', '2', '3', '4', '5', '6', '7', '8']); assert.equal(list[0][2], first); assert.equal(await p.locator('.nt .pts .rule').count(), 0, 'the rule has a message of its own');
    if (!p.phone) assert.ok(await p.evaluate(() => { const b = document.querySelector('.nt-b').getBoundingClientRect(), r = (s) => document.querySelector(s).getBoundingClientRect(); return r('[data-nt="astra"]').bottom <= b.bottom && r('[data-nt="pay-rate"]').bottom <= b.bottom; }), `${l}: the two very important messages show without scrolling`);
    await p.click('.nt .pts a >> nth=2'); await gone(p); await on(p, 'checklist'); assert.equal(list[2][0], '#checklist/prompt'); await p.waitForFunction(() => { const r = document.querySelector('#prompt').getBoundingClientRect(); return r.top >= 56 && r.top < innerHeight / 2; }); assert.ok((await p.textContent('#prompt .ck-t b')).trim() === list[2][2], 'the same title there');
    await go(p, 'proof'); await p.reload(); await up(p); await p.click('.nt .pts .more a'); await gone(p); await on(p, 'checklist'); assert.equal(await p.evaluate(() => scrollY), 0); await p.done();
  }
  /* Without their own messages, the rules stand above the points. */
  const q = await visit('home', { notice: 'sent-back' }); await up(q); assert.deepEqual(await q.$$eval('.nt .pts .rule a', (x) => x.map((a) => a.getAttribute('href'))), ['#checklist/astra', '#checklist/pay', '#checklist/agents']); assert.equal(await q.getAttribute('.nt .pts li:first-child a', 'href'), '#checklist/astra'); await q.done();
});
check('notice: newcomers see it first, then the tour; a link in it goes to its page, and nothing covers that page', async () => {
  const p = await visit('home', { notice: true, tour: true }); await up(p); await p.waitForTimeout(1300); assert.equal(await p.locator('.tour[open]').count(), 0, 'one thing at a time'); await p.click('.nt footer [data-x]'); await p.waitForSelector('.tour[open].mid'); await p.done();
  const q = await visit('home', { notice: true, tour: true }); await up(q); await q.click('.nt a[href="#run/agents"]'); await gone(q); await on(q, 'run'); await q.waitForTimeout(1300); assert.equal(await q.locator('dialog[open]').count(), 0); assert.equal(await q.evaluate(() => document.activeElement.tagName), 'H1'); await q.done();
});
check('notice: each message has its own switch, and nothing is left of one that is off', async () => {
  const seen = (p) => p.$$eval('.nt-c', (x) => x.map((c) => c.dataset.nt));
  const p = await visit('not-available', { notice: 'critical-error' }); await up(p); assert.deepEqual(await seen(p), ['critical-error']); await p.keyboard.press('Escape'); await gone(p); assert.equal(await p.locator('.nt-r').count(), 0); assert.equal(await p.evaluate(() => HC.type()), 'two'); await go(p, 'rating-check'); assert.equal(await p.locator('.nt-r').count(), 1); await p.done();
  const q = await visit('rating-check', { notice: 'two-models' }); await up(q); assert.deepEqual(await seen(q), ['two-models']); await q.keyboard.press('Escape'); await gone(q); assert.equal(await q.locator('.nt-r').count(), 0); await go(q, 'questions/q-no-tasks'); assert.equal(await q.locator('.nt-r').count(), 1); await q.done();
  const r = await visit('not-available'); await r.waitForTimeout(500); assert.equal(await r.locator('.nt, .nt-r').count(), 0); assert.equal(await r.evaluate(() => HC.type()), 'two'); await go(r, 'troubleshooting/neon-missing'); await r.waitForSelector('.faq-a:not([hidden])'); assert.equal(await r.locator('.nt-r').count(), 0); await r.done();
});
check('notice: it is never in the one-file version, which could not take it back', async () => {
  const q = await visit('', { url: 'file://' + path.join(DIST, 'honeycomb-hub.html') + '#not-available' }); await q.waitForTimeout(500); assert.equal(await q.locator('.nt, .nt-r').count(), 0); await go(q, 'rating-check'); assert.equal(await q.locator('.nt-r').count(), 0); await go(q, 'troubleshooting'); await q.fill('#faq-p', 'critical error'); await q.waitForSelector('.faq-a:not([hidden]) .flg'); await q.done();
});

/* ---------- GPT: Astra, Shopping Research, and what happens without it ---------- */
check('GPT: the three guide clips play with subtitles in the language of the page, one at a time, and can be reached from the videos', async () => {
  for (const [l, first] of [['en', /new, empty GPT chat/], ['de', /neuen, leeren GPT-Chat/], ['ko', /비어 있는 새 GPT 대화/]]) {
    const p = await visit('gpt', { lang: l }), at = (id) => p.evaluate((x) => { const v = document.querySelector(`.vid[data-clip="${x}"] video`); return [v.paused, v.videoWidth, Math.round(v.duration)]; }, id), runs = (id) => p.waitForFunction((x) => { const v = document.querySelector(`.vid[data-clip="${x}"] video`); return v.currentTime > 0.2; }, id, { timeout: 8000 });
    assert.deepEqual(await p.$$eval('#watch .vid', (x) => x.map((v) => v.dataset.clip)), ['gpt-astra', 'gpt-chip', 'gpt-regular']); await p.click('.vid[data-clip="gpt-chip"] [data-play]'); await runs('gpt-chip'); assert.match(await p.textContent('.vid[data-clip="gpt-chip"] .vcap'), first, l); await p.click('.vid[data-clip="gpt-astra"] [data-play]'); await runs('gpt-astra'); assert.equal((await at('gpt-chip'))[0], true, 'one at a time'); assert.deepEqual(await at('gpt-astra'), [false, 1600, Math.round(await p.evaluate(() => HC.site.clips['gpt-astra'].seconds))]);
    /* every line comes up while its part of the film runs */
    const says = await p.evaluate(async () => { const v = document.querySelector('.vid[data-clip="gpt-astra"] video'), cap = document.querySelector('.vid[data-clip="gpt-astra"] .vcap'), out = []; v.pause(); for (const [a, b, t] of HC.D.captions['gpt-astra']) { v.currentTime = (a + b) / 2; await new Promise((ok) => v.addEventListener('seeked', ok, { once: true })); await new Promise((ok) => setTimeout(ok, 120)); if (cap.textContent !== t) out.push(`${a}: ${cap.textContent}`); } return out; }); assert.deepEqual(says, [], l);
    await go(p, 'videos/gpt-regular'); await p.waitForFunction(() => { const r = document.querySelector('#guides [data-clip="gpt-regular"]').getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight / 2; }); assert.equal(await p.locator('#guides .vid').count(), 4); assert.equal(await p.locator('.pl-l li').count(), 15, 'the walkthrough has its fifteen clips'); await p.done();
  }
});
check('GPT: the team’s two screenshots stand side by side, wrong and right, each with its reason, and open large', async () => {
  for (const [l, no, ok] of [['en', /^Wrong:.*Instant/, /^Right:.*Astra 6\.3/], ['de', /^Falsch:.*Instant/, /^Richtig:.*Astra 6\.3/], ['ko', /^틀림:.*Instant/, /^맞음:.*Astra 6\.3/]]) {
    const p = await visit('gpt/versus', { lang: l, still: true }); await p.waitForFunction(() => [...document.querySelectorAll('.vrs img')].filter((i) => i.complete && i.naturalWidth > 900).length === 2); const heads = await p.$$eval('.vr .vr-h b', (x) => x.map((e) => e.textContent)); assert.match(heads[0], no); assert.match(heads[1], ok); assert.deepEqual(await p.$$eval('.vr', (x) => x.map((e) => e.className)), ['vr no', 'vr ok']);
    const [a, b] = await p.$$eval('.vr', (x) => x.map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)]; })); if (p.phone) assert.ok(b[1] > a[1] && a[0] === b[0], 'one under the other'); else assert.ok(b[0] > a[0] && a[1] === b[1], 'side by side'); await p.click('.vr.ok .shot'); await p.waitForSelector('dialog.zoom[open]'); await p.keyboard.press('Escape'); await p.done();
  }
});
check('GPT: "Show me" plays the three clicks to Astra, on the page and in the step, and ends with Astra chosen', async () => {
  for (const [l, r, at] of [['en', 'gpt/model', '#model'], ['ko', 'task/gpt', '.st-p']]) {
    const p = await visit(r, { lang: l }); await p.waitForSelector(`${at} .mdl`); assert.deepEqual(await p.$$eval(`${at} .mdl .mk`, (x) => x.map((e) => e.textContent).sort()), ['1', '2', '3']); assert.equal(await p.locator(`${at} .dm .legend li`).count(), 3); assert.match(await p.textContent(`${at} .gp-menu .on`), /GPT-6\.3 Astra/);
    await p.click(`${at} .dm [data-demo]`); await p.waitForSelector(`${at} .dm.playing`); await p.waitForFunction((s) => !document.querySelector(`${s} .dm.playing`) || document.querySelector(`${s} .dm.empty`), at, { timeout: 20000 }); assert.ok(await p.locator(`${at} .rs-ok`).count()); await p.done();
  }
});
check('GPT: step 1 sets up both models, step 2 is only about GPT, and GPT Run Mode has a step of its own, in tasks with two models only', async () => {
  for (const l of LANGS) {
    const p = await visit('task/setup', { lang: l }); await p.click('#view [data-type="two"]').catch(() => {}); assert.equal(await p.locator('.st-p .pic .mock').count(), 2, l); assert.deepEqual(await p.$$eval('.st-p [data-watch]', (x) => x.map((b) => b.dataset.watch)), ['w-setup']); assert.match(await p.textContent('.st-p .gpt .gp-m'), /Astra/);
    await go(p, 'task/gpt'); assert.match(await p.textContent('.st-card .note.very'), /Instant/); assert.equal(await p.locator('.st-card .note.very .vip').count(), 1); assert.deepEqual(await p.$$eval('.st-p [data-watch]', (x) => x.map((b) => b.dataset.watch)), ['gpt-astra', 'w-chip', 'gpt-chip', 'gpt-regular']); assert.equal(await p.locator('.st-p .mdl').count(), 1); assert.equal(await p.locator('.st-p .chp .cp').count(), 2);
    await p.click('[data-watch="gpt-astra"]'); await p.waitForFunction(() => { const v = document.querySelector('.st-p .vid[data-clip="gpt-astra"] video'); return v && v.currentTime > 0.2; }, null, { timeout: 8000 }); await p.click('.st-card a[href="#gpt/astra"]'); await on(p, 'gpt');
    await go(p, 'task/evidence'); assert.equal(await p.locator('.st-l .nums > li').count(), 3); await p.click('.st-nav .pri'); assert.equal(await hash(p), 'task/mode'); assert.equal(await p.textContent('.st-h .ui'), 'GPT Run Mode'); await p.click('.st-card a[href="#gpt/mode"]'); await on(p, 'gpt'); await p.waitForFunction(() => { const r = document.querySelector('#mode').getBoundingClientRect(); return r.top >= 50 && r.top < innerHeight / 2; });
    await go(p, 'task/evidence'); await p.click('#view [data-type="three"]'); assert.equal(await p.locator('.st-l .nums > li').count(), 3); assert.doesNotMatch(await p.textContent('.st-card'), /GPT Run Mode|shoppingresearch/); await p.click('.st-nav .pri'); assert.equal(await hash(p), 'task/rating'); await p.done();
  }
});
check('GPT: nothing in the drawings sticks out or is covered, however narrow they get', async () => {
  const look = (p, at) => p.evaluate((s) => [...document.querySelectorAll(s)].flatMap((box) => { const m = box.getBoundingClientRect(), bad = [], seen = (e) => e.getClientRects().length > 0; box.querySelectorAll('.mk, .gp-chip, .gp-none, .gp-me, .gp-card, .gp-box, .gp-m, .gp-go, .gp-pop, .gp-menu, .gp-menu b, .cp, .cp-m b, .rm-o, .gp-f b, .gp-h b').forEach((e) => { if (!seen(e)) return; const r = e.getBoundingClientRect(); if (r.left < m.left || r.right > m.right - (/^(cp|gp-card)/.test(e.className) ? 0 : 2) || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') bad.push(`out: ${e.className} ${e.textContent}`); }); box.querySelectorAll('.gp-h, .gp-box').forEach((h) => { const k = [...h.children].filter(seen).map((x) => x.getBoundingClientRect()); if (k.some((b, i) => i && b.left < k[i - 1].right - 1)) bad.push(`over each other: ${h.textContent}`); }); return bad; }), at);
  for (const l of LANGS) {
    const p = await visit('task/setup', { lang: l }); await p.click('#view [data-type="two"]').catch(() => {}); for (const w of p.phone ? [320, 360, 390, 430] : [700, 768, 900, 1024, 1081, 1180, 1280, 1366, 1920]) { await p.setViewportSize({ width: w, height: 844 }); await p.waitForTimeout(60); assert.deepEqual(await look(p, '.st-p .mock.sr'), [], `${l} ${w}`); await go(p, 'task/gpt'); assert.deepEqual(await look(p, '.st-p .mock'), [], `${l} ${w}: step 2`); await go(p, 'task/setup'); }
    for (const [r, sel] of [['gpt/mode', '#mode .mock'], ['gpt/model', '#model .mock'], ['troubleshooting/instant', '.faq-a .mock'], ['troubleshooting/shopping-fails', '.faq-a .mock'], ['troubleshooting/shopping-on', '.faq-a .mock'], ['troubleshooting/run-mode', '.faq-a .mock']]) { await go(p, r); await p.waitForSelector(sel); for (const w of p.phone ? [320, 360, 390] : [768, 1366]) { await p.setViewportSize({ width: w, height: 844 }); await p.waitForTimeout(60); assert.deepEqual(await look(p, sel), [], `${l} ${w} ${r}`); } } await p.done();
  }
});
check('GPT: found in the words people use, and a click away wherever GPT is set up, run or proved', async () => {
  for (const [l, words] of [['en', [['gpt says instant', /not even with the green chip.*sent back.*Choose Astra 6\.3 again/s], ['which gpt model do i use', /Astra 6\.3/], ['no green chip', /Go on in regular GPT.*Astra 6\.3.*GPT Run Mode/s], ['gpt run mode', /green chip was there.*No green chip/s], ['does the command count as a turn', /only setup.*a message of its own/s]]], ['de', [['bei gpt steht instant', /auch nicht mit dem grünen Chip.*zurückkommen.*Wähl Astra 6\.3 noch einmal/s], ['kein grüner chip', /Mach in normalem GPT weiter.*Astra 6\.3.*GPT Run Mode/s], ['zählt der befehl als nachricht', /nur zur Einrichtung.*einer eigenen Nachricht/s]]], ['ko', [['gpt에 instant라고 나와요', /초록색 칩이 있어도 안 됩니다.*반려.*Astra 6\.3을 다시 고른/s], ['초록색 칩이 없어요', /일반 GPT로 계속하세요.*Astra 6\.3.*GPT Run Mode/s], ['양식을 채워야 하나요', /비워 두세요.*그대로가 아니게/s]]]]) {
    const p = await visit('troubleshooting', { lang: l }); assert.equal(await p.getAttribute('.faq-list li', 'data-i'), '0'); assert.match(await p.textContent('.faq-list li'), /GPT/); for (const [w, says] of words) { await p.fill('#faq-p', w); assert.match(await p.textContent('.faq-a .md'), says, `${l} ${w}`); }
    for (const [r, sel] of [['run/rules', '#rules a[href^="#gpt"]'], ['proof/show', '#show a[href="#gpt/astra"]'], ['checklist/chat', '#chat a[href^="#gpt"]'], ['checklist/rest', '#rest a[href="#gpt/mode"]'], ['mistakes', '#view a[href="#gpt/mode"]'], ['wrong-setup/cases', '#cases a[href="#gpt/mode"]'], ['glossary', '#view a[href^="#gpt"]'], ['updates', '#view a[href="#gpt/astra"]'], ['guidelines', '#view a[href="#gpt/mode"]'], ['videos', '#view .sum a[href="#videos/guides"]']]) { await go(p, r); assert.ok(await p.locator(sel).count() > 0, `${l} ${r}`); }
    await go(p, 'not-available/q-shopping'); await p.waitForSelector('#q-shopping[open]'); assert.equal(await p.locator('#q-shopping .nums li').count(), 5); await p.click('#q-shopping .links a'); await on(p, 'gpt'); assert.equal(await p.locator('#steps .nums > li').count(), 8); await p.done();
  }
});

/* ---------- Dots needs a confirmed age ---------- */
check('Dots: the age check is found in the words people use, with its steps, and a click away where Dots is set up', async () => {
  for (const [l, words, says] of [['en', ['dots not working', 'verify my age'], /18 or over.*demo account.*project team.*Settings.*Account.*Verify age/s], ['de', ['dots geht nicht', 'alter bestätigen'], /ab 18.*Demokonto.*Projektteam.*Settings.*Account.*Verify age/s], ['ko', ['dots가 안 돼요', '나이 인증'], /만 18세.*데모 계정.*프로젝트 팀.*Settings.*Account.*Verify age/s]]) {
    const p = await visit('troubleshooting', { lang: l }); for (const w of words) { await p.fill('#faq-p', w); assert.match(await p.textContent('.faq-a .md'), says, w); }
    await p.click('.faq-a .btn.pri'); await on(p, 'not-available'); await p.waitForSelector('#q-dots[open]'); assert.equal(await p.locator('#q-dots .nums li').count(), 4); assert.deepEqual(await p.$eval('#q-dots .links a', (x) => [new URL(x.href).host, x.target, x.rel]), ['help.openai.com', '_blank', 'noopener noreferrer']); assert.ok(await p.evaluate(() => { const b = document.querySelector('#q-dots summary').getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight; }), 'and in view');
    for (const r of ['accounts/age', 'first-task', 'start', 'guidelines', 'glossary', 'updates']) { await go(p, r); assert.ok(await p.locator('#view a[href="#not-available/q-dots"]').count() > 0, `${l} ${r}`); }
    await go(p, 'task/agent'); await p.click('#view [data-type="three"]'); await go(p, 'task/agent'); await p.click('.st-card a[href="#not-available/q-dots"]'); await on(p, 'not-available'); await p.waitForSelector('#q-dots[open]'); await p.done();
  }
});

/* ---------- the holiday season ---------- */
check('holidays: a small red note until the last day, and nobody who is off is shown as available', async () => {
  const SAY = { en: /Holiday season:.*especially on weekends/, de: /Über die Feiertage:.*besonders am Wochenende/, ko: /연말연시 안내:.*주말에는/ };
  for (const l of LANGS) { const p = await visit('qm-team', { lang: l, zone: 'Europe/Berlin', time: '2026-12-25T11:20:00Z', still: true }); assert.match(await p.textContent('.xmas'), SAY[l]); assert.equal(await p.locator('.xmas .bee').count(), 1); if (l === 'en') { const r = await rows(p); assert.match(r['@Yash_Attri_QM'][0], /^Back Monday at 10:00/); assert.match(r['@Andy.D-QM'][0], /^Back Monday/); assert.equal(await said(p, '.qm-c'), 'No QM is available right now'); assert.match(await said(p, '.qm-x'), /Huan_QM.*today at 14:00|Huan_QM.*today at 2:00 PM/); } for (const id of ['war-room', 'help', 'home']) { await p.evaluate((x) => HC.go2(x), id); await on(p, id); assert.equal(await p.locator('.xmas').count(), 1, id); } await p.evaluate(() => HC.go2('proof')); await on(p, 'proof'); assert.equal(await p.locator('.xmas').count(), 0); await p.done(); }
  for (const [time, n] of [['2027-01-03T12:00:00Z', 1], ['2027-01-04T12:00:00Z', 0], ['2026-12-19T12:00:00Z', 0]]) { const p = await visit('qm-team', { zone: 'Europe/Berlin', time }); assert.equal(await p.locator('.xmas').count(), n, time); await p.done(); }
});

/* ---------- who made it ---------- */
check('credit: who made the hub, at the end of every page and in every language', async () => {
  const p = await visit('home', { still: true }), SAY = { en: 'Made by', de: 'Erstellt von', ko: '만든 사람:' };
  for (const l of LANGS) {
    await talk(p, l);
    for (const id of PAGES) {
      await p.evaluate((x) => HC.go2(x), id); await on(p, id);
      const x = await p.evaluate(() => { scrollTo(0, document.documentElement.scrollHeight); const b = document.querySelector('.foot-by'); if (!b) return null; const r = b.getBoundingClientRect(), bar = document.querySelector('.tabs').getBoundingClientRect(); return { says: b.innerText.trim(), inView: r.top >= 0 && r.left >= 0 && r.right <= innerWidth && r.bottom <= (bar.height ? bar.top : innerHeight) }; });
      assert.deepEqual(x, site.credit ? { says: `${SAY[l]} ${site.credit}`, inView: true } : null, `${l} ${id}`);
    }
  }
  await p.done();
});

/* ---------- nothing is sent ---------- */
check('no feedback option left: no button, no form and no question on any page, and its old address leads to Get help', async () => {
  for (const l of LANGS) {
    const p = await visit('feedback', { lang: l, still: true }); await on(p, 'help'); assert.equal(await hash(p), 'help');
    await p.evaluate(() => { window.tried = []; const f = window.fetch; window.fetch = (...a) => { window.tried.push(String(a[0])); return f(...a); }; navigator.sendBeacon = (u) => { window.tried.push(String(u)); return true; }; const o = XMLHttpRequest.prototype.open; XMLHttpRequest.prototype.open = function (...a) { window.tried.push(String(a[1])); return o.apply(this, a); }; });
    for (const r of [...PAGES, ...STEPS]) { await go(p, r); assert.equal(await p.locator('form:not(.rc-f, .pdf-f), [data-fb], [data-hf], [data-rate], .hf, .fb, .fbw, a[href="#feedback"]').count(), 0, `${l} ${r}`); }
    assert.deepEqual(await p.$$eval('.tabs > *', (x) => x.map((e) => e.dataset.tab)), ['home', 'onboarding', 'troubleshooting', 'task', 'menu']); if (p.phone) { await p.click('.tabs [data-tab="task"]'); await on(p, 'task'); }
    await go(p, 'proof'); await p.evaluate(() => document.querySelector('.foot a[href="#help"]').click()); await on(p, 'help'); assert.deepEqual(await p.evaluate(() => window.tried), []); assert.deepEqual(p.out, []); await p.done();
  }
});

/* ---------- what glows ---------- */
check('glow: "I’m stuck" and Onboarding catch the eye, and stand still for people who ask for less motion', async () => {
  const run = (p) => p.evaluate(() => [...new Set(document.getAnimations().filter((a) => a.playState === 'running' && /^(glow|sheen|twinkle|ping-h|pulse)$/.test(a.animationName)).map((a) => a.animationName))].sort());
  const p = await visit('home'); assert.equal(await p.locator('.stuck.glow .sheen').count(), 1); assert.equal(await p.locator('.starry .sparks i').count(), 6); assert.deepEqual(await run(p), p.phone ? ['glow', 'ping-h', 'sheen', 'twinkle'] : ['glow', 'sheen', 'twinkle']); await p.click('.stuck'); await p.waitForSelector('.spot[open]'); await p.keyboard.press('Escape'); await p.evaluate(() => HC.go2('onboarding')); await on(p, 'onboarding'); assert.ok((await run(p)).includes('pulse')); await p.done();
  const q = await visit('home', { still: true }); assert.deepEqual(await run(q), []); assert.ok(await q.isVisible('.starry .sparks i')); await q.done();
});
for (const [what, id, bar, W, where] of [
  ['the Screen recorder', 'recorder', '.top-rec', { en: ['Screen recorder', /For Gemini Agent, Dots and Muse/], de: ['Screenrecorder', /Für Gemini Agent, Dots und Muse/], ko: ['화면 녹화기', /Gemini Agent, Dots, Muse용/] }, ['record', 'task/agent']],
  ['the Video splitter', 'splitter', '.top-vs', { en: ['Video splitter', /too big\?.*10\sMB/], de: ['Video-Teiler', /zu groß\?.*10\sMB/], ko: ['영상 나누기', /너무 큰가요\?.*10\sMB/] }, ['task/evidence', 'record']],
  ['Chat to PDF', 'chat-pdf', '.top-pdf', { en: ['Chat to PDF', /exact copy.*Share link/], de: ['Chat als PDF', /genaue Kopie.*Freigabelink/], ko: ['대화를 PDF로', /공유 링크.*정확한 복사본/] }, ['proof']]
]) check(`glow: ${what} is one click away on every page, says what it is for, and rests once you are there`, async () => {
  const at = `[href="#${id}"]`, inBar = `.top .vs-go${at}`;
  for (const l of LANGS) {
    const p = await visit('home', { lang: l }), [name, why] = W[l]; assert.equal(await p.textContent(`.hero .vs-go.glow${at} b`), name); assert.match(await p.textContent(`.hero .vs-go${at} small`), why);
    if (p.phone) { await p.click('.tabs [data-tab="menu"]'); const b = p.locator(`.sheet nav > .vs-go${at}`); assert.match(await b.getAttribute('class'), /vs-go glow/); assert.match(await b.textContent(), why); await b.click(); await p.waitForFunction(() => !document.querySelector('.sheet').open); }
    else { for (const r of ['proof', 'help', 'questions']) { await p.evaluate((x) => HC.go2(x), r); await on(p, r); assert.ok(await p.isVisible(`${inBar}.glow`), r); assert.match(await p.getAttribute(inBar, 'title'), why); } await p.click(inBar); }
    await on(p, id); assert.equal(await p.textContent('#view h1'), name); assert.deepEqual(await p.$eval(bar, (x) => [x.classList.contains('glow'), x.getAttribute('aria-current')]), [false, 'page']); await p.evaluate(() => HC.go2('home')); await on(p, 'home'); assert.deepEqual(await p.$eval(bar, (x) => [x.classList.contains('glow'), x.getAttribute('aria-current')]), [true, null]); if (!p.phone) assert.ok(await p.evaluate((s) => { const a = document.getAnimations().filter((x) => x.effect.target.closest(s)); return a.length > 1 && a.every((x) => x.effect.getTiming().iterations < 5); }, bar), 'in the top bar it comes to rest'); await p.click(`.hero .vs-go${at}`); await on(p, id);
    for (const r of where) { await p.evaluate((x) => HC.go2(x), r); await on(p, r.split('/')[0]); assert.equal(await p.locator(`#view .vs-go.glow${at}`).count(), 1, r); } await p.done();
  }
});
check('War Room: its button stands between self-help and the tools on every page, and opens the call in a new tab', async () => {
  const WHAT = { en: 'Live help on Google Meet', de: 'Live-Hilfe auf Google Meet', ko: 'Google Meet 실시간 도움' }, url = site.links.warRoom.url; assert.match(url, /^https:\/\/meet\.google\.com\//);
  for (const l of LANGS) {
    const p = await visit('home', { lang: l, still: true }), at = (s) => p.$eval(s, (x) => [x.href, x.target, x.rel, x.querySelector('b').textContent, (x.previousElementSibling || { className: '' }).className, (x.nextElementSibling || { className: '' }).className]);
    if (p.phone) {
      const h = await at('.hero .wr-go'); assert.deepEqual(h.slice(0, 5), [url, '_blank', 'noopener noreferrer', 'War Room', 'starry']); assert.match(h[5], /vs-go/); assert.ok(await p.isVisible('.hero .wr-go')); assert.equal(await p.textContent('.hero .wr-go small'), WHAT[l]);
      await p.click('.tabs [data-tab="menu"]'); const m = await at('.sheet .wr-go'); assert.deepEqual(m.slice(0, 4), [url, '_blank', 'noopener noreferrer', 'War Room']); assert.match(m[5], /vs-go/); assert.ok(await p.isVisible('.sheet .wr-go'));
    } else {
      assert.equal(await p.isVisible('.hero .wr-go'), false, 'once is enough'); for (const id of ['home', 'proof', 'troubleshooting', 'splitter']) { await go(p, id); assert.ok(await p.isVisible('.top .wr-go b'), id); }
      const t = await at('.top .wr-go'); assert.deepEqual(t.slice(0, 4), [url, '_blank', 'noopener noreferrer', 'War Room']); assert.match(t[4], /top-help/); assert.match(t[5], /top-rec/); assert.equal(await p.getAttribute('.top .wr-go', 'title'), WHAT[l]);
    }
    await p.done();
  }
});
check('top bar: everything fits at every width, and a button without words still has its name', async () => {
  for (const l of LANGS) { const p = await visit('home', { lang: l, still: true, phone: false }); for (const width of [921, 1000, 1001, 1080, 1081, 1160, 1161, 1260, 1261, 1300, 1301, 1366, 1920]) { await p.setViewportSize({ width, height: 800 }); const r = await p.evaluate(() => { const t = document.querySelector('.top-in'), k = [...t.children].filter((x) => x.getClientRects().length).map((x) => x.getBoundingClientRect()); return { over: t.scrollWidth - t.clientWidth, overlap: k.some((b, i) => i && b.left < k[i - 1].right - 1), search: document.querySelector('.find').offsetWidth, name: document.querySelector('.top-vs').textContent.trim(), room: document.querySelector('.top-wr').textContent.trim(), pdf: document.querySelector('.top-pdf').getAttribute('aria-label'), rec: document.querySelector('.top-rec').getAttribute('aria-label') }; }); assert.ok(r.over <= 0 && !r.overlap && r.search >= 200 && r.name.length > 4 && /recorder|녹화기/i.test(r.rec) && /^War Room/.test(r.room) && /PDF/.test(r.pdf), `${l} ${width}: ${JSON.stringify(r)}`); } await p.done(); }
}, 'computer');

/* ---------- Screen recorder ---------- */
const REC = (p) => p.frameLocator('.rec-view');
check('Screen recorder: the button carries the whole program in the language on screen, says what to do with it, and its code can be copied', async () => {
  const { CODE } = await import('../recorder/kit.mjs'); for (const [l, name, dont] of [['en', 'Screen recorder', /Drag it into the bookmarks bar/], ['de', 'Screenrecorder', /Zieh ihn in die Lesezeichenleiste/], ['ko', '화면 녹화기', /북마크바로 끌어다 놓으세요/]]) {
    const p = await visit('recorder', { lang: l }), want = `(()=>{window.RunRecorderLang='${l}';${CODE}})()`; await p.evaluate(() => { window.said = []; navigator.clipboard.writeText = (t) => { window.said.push(t); return Promise.resolve(); }; }); const g = await p.$eval('.pdf-grab', (a) => [a.getAttribute('href'), a.textContent, a.draggable]); assert.ok(g[0].startsWith('javascript:') && !/[\s"#]/.test(g[0]) && g[0].length < 120000); assert.equal(decodeURIComponent(g[0].slice(11)), want); assert.deepEqual(g.slice(1), [name, true]);
    if (p.phone) { assert.equal(await p.isVisible('.pdf-grab'), false, 'a phone has no bookmarks bar'); assert.match(await text(p, '.pdf-phone'), /Chrome/); assert.equal(await p.isVisible('.rec-real'), false); }
    else { await p.click('.pdf-grab'); assert.match(await text(p, '.pdf-get .pdf-tip'), dont); assert.equal(await hash(p), 'recorder'); await p.click('.pdf-alt summary'); assert.ok((await text(p, '.pdf-alt')).includes(name)); await p.click('[data-rec-code]'); await p.waitForFunction(() => window.said.length === 1); assert.equal(await p.evaluate(() => window.said[0]), g[0]); }
    await p.done();
  }
});
check('Screen recorder: the example in every language. It starts only when every point is right, holds a wrong prompt back, counts to five and no further, and names the video', async () => {
  const W = { en: ['Paste the task ID', 'Not sent: this isn’t your initial prompt', 'exactly the initial prompt', 'Turn 5 of 5', 'Not sent: 5 messages', 'Saved'], de: ['Füg die Aufgaben-ID ein', 'Nicht gesendet: Das ist nicht dein erster Prompt', 'genau der erste Prompt', 'Nachricht 5 von 5', 'Nicht gesendet: Mehr als 5', 'Gespeichert'], ko: ['작업 ID를 붙여넣으세요', '보내지 않았습니다: 첫 프롬프트와 다릅니다', '첫 프롬프트와 똑같습니다', '메시지 5 / 5', '보내지 않았습니다: 메시지는 최대 5개', '저장됨'] };
  await Promise.all(LANGS.map(async (l) => {
    const p = await visit('recorder', { lang: l }), b = REC(p), say = (w) => p.click(`[data-say="${w}"]`), seen = (t) => b.getByText(t).first().waitFor({ timeout: 15000 }); assert.equal(await p.isVisible('.rec-do'), false); await p.click('.pdf-run'); await seen(W[l][0]); const go = b.locator('dialog .go'); assert.equal(await go.isDisabled(), true); await p.waitForTimeout(200);
    for (let i = 0; i < 60 && await go.isDisabled(); i++) await p.waitForTimeout(150); assert.equal(await b.locator('li.ok').count(), 4); const near = (s) => p.evaluate((x) => document.querySelector(x).scrollIntoView({ block: 'center' }), s); await near('.rec-view'); await go.click(); await b.locator('.cq .y').click(); await p.waitForSelector('.rec-do:not([hidden])'); assert.equal(await p.isDisabled('[data-say="next"]'), true);
    await say('wrong'); await seen(W[l][1]); assert.equal(await b.locator('.r.u').count(), 0, 'nothing was sent'); await say('prompt'); await seen(W[l][2]); for (let i = 2; i <= 5; i++) { await say('next'); await b.locator('.c i.on').nth(i - 1).waitFor({ timeout: 15000 }); } await seen(W[l][3]); await say('next'); await seen(W[l][4]); assert.equal(await b.locator('.r.u').count(), 5);
    await near('.rec-view'); await b.locator('.demo .red').click(); const sure = b.locator('.demo .b .btn:not(.pri):not(.red):not(.flat)'); await p.waitForTimeout(300); if (await sure.count()) await sure.click(); /* the last reply may still be coming in: then it asks first */ await seen(W[l][5]); await p.waitForSelector('.pdf-msg:not([hidden])'); assert.match(await text(p, '.pdf-msg'), /6771f0c2a94be1d35580ac17_PIP\.mp4$/); await b.locator('dialog .pri').click(); await p.waitForSelector('.rec-do[hidden]', { state: 'attached' }); await p.click('[data-rec-again]'); await p.waitForSelector('.pdf-run.go'); assert.equal(await p.isVisible('.pdf-msg'), false); assert.deepEqual(p.out, []); await p.done();
  }));
});
check('Screen recorder: a page of its own to practise on, with a made-up task, and nothing of the hub around it', async () => {
  for (const [l, take, open] of [['en', 'Take it from the task', 'Pip is open'], ['de', 'Aus der Aufgabe übernehmen', 'Pip ist offen'], ['ko', '작업에서 가져오기', 'Pip 열려 있음']]) {
    const p = await visit('recorder', { lang: l, phone: false }), code = await p.getAttribute('.pdf-grab', 'href'), [q] = await Promise.all([p.context().waitForEvent('page'), p.click('[data-rec-real]')]), errs = []; q.on('pageerror', (e) => errs.push(e.message)); await q.waitForFunction(() => window.pip); assert.match(q.url(), new RegExp(`\\?practice&lang=${l}$`)); assert.equal(await q.locator('#app, .top, dialog').count(), 0); assert.ok((await q.innerText('.task')).includes('6771f0c2a94be1d35580ac17')); assert.ok((await q.innerText('.task .then')).includes(await p.textContent('.pdf-grab span')));
    /* The button from the hub's page, clicked on that page. */
    await q.evaluate((m) => { const s = document.createElement('script'); s.textContent = decodeURIComponent(m.slice(11)); document.body.append(s); }, code); const d = q.locator('[data-rr] dialog'); await d.getByText(open).waitFor(); await d.getByRole('button', { name: take }).first().click(); await d.getByRole('button', { name: take }).nth(1).click(); for (let i = 0; i < 40 && await d.locator('.go').isDisabled(); i++) await q.waitForTimeout(150); assert.equal(await d.locator('.go').isEnabled(), true); assert.equal(await d.locator('li.ok').count(), 4); assert.match(await d.locator('input').inputValue(), /^6771f0c2a94be1d35580ac17$/); await d.locator('.x').click(); assert.equal(await q.locator('[data-rr]').count(), 0); assert.deepEqual(errs, []); await q.close(); await p.done();
  }
}, 'computer');
check('Screen recorder: found by the search and the self-help', async () => {
  const p = await visit('home'); await p.fill('#q', 'recorder'); await p.waitForSelector('#find-r:not([hidden]) a'); const l = await p.$$eval('#find-r a', (x) => x.map((a) => a.getAttribute('href'))); assert.ok(l.includes('#troubleshooting/recorder') && l.includes('#recorder'), l.join()); await p.click('#find-r a[href="#troubleshooting/recorder"]'); await on(p, 'troubleshooting'); await p.click('#view a[href="#recorder"]'); await on(p, 'recorder'); await p.done();
});

/* ---------- Chat to PDF ---------- */
const PDF = (p) => p.frameLocator('.pdf-view').locator('[data-cp-panel]');
check('Chat to PDF: the button carries the whole program, says what to do with it, and its code can be copied', async () => {
  const { MARK } = await import('../chat-to-pdf/kit.mjs'); for (const [l, name, dont] of [['en', 'Chat to PDF', /Drag it into the bookmarks bar/], ['de', 'Chat als PDF', /Zieh ihn in die Lesezeichenleiste/], ['ko', '대화를 PDF로', /북마크바로 끌어다 놓으세요/]]) {
    const p = await visit('chat-pdf', { lang: l }); await p.evaluate(() => { window.said = []; navigator.clipboard.writeText = (t) => { window.said.push(t); return Promise.resolve(); }; }); const g = await p.$eval('.pdf-grab', (a) => [a.getAttribute('href'), a.textContent, a.draggable, a.localName]); assert.equal(g[0], MARK); assert.deepEqual(g.slice(1), [name, true, 'a']);
    if (p.phone) { assert.equal(await p.isVisible('.pdf-grab'), false, 'a phone has no bookmarks bar'); assert.ok(await p.isVisible('.pdf-phone')); assert.match(await text(p, '.pdf-phone'), /Chrome/); }
    else { assert.equal(await p.isVisible('.pdf-phone'), false); await p.click('.pdf-grab'); assert.match(await text(p, '.pdf-get .pdf-tip'), dont); assert.equal(await hash(p), 'chat-pdf'); await p.click('.pdf-alt summary'); assert.ok((await text(p, '.pdf-alt')).includes(name)); await p.click('[data-pdf-code]'); await p.waitForFunction(() => window.said.length === 1); assert.equal(await p.evaluate(() => window.said[0]), MARK); }
    await p.done();
  }
});
check('Chat to PDF: the example works in every language, and a mistake is noticed and named', async () => {
  const W = { en: ['Same as the chat', 'Attempt 1 was not the same', 'Save as PDF'], de: ['Genau wie der Chat', 'Versuch 1 war nicht gleich', 'Als PDF speichern'], ko: ['대화와 똑같습니다', '1번째 시도가 달라서', 'PDF로 저장'] };
  await Promise.all(LANGS.map(async (l) => {
    const p = await visit('chat-pdf', { lang: l }), b = PDF(p); await p.click('.pdf-sw'); await p.click('.pdf-run'); await b.getByText(W[l][0]).waitFor({ timeout: 20000 }); const t = await b.locator('.s').innerText(); assert.ok(t.includes(W[l][1]) && t.includes('€89.90') && t.includes('€99.90'), t);
    await b.locator('input').fill('6771f0c2a94be1d35580ac17'); await b.getByRole('button', { name: W[l][2] }).click(); await p.waitForSelector('.pdf-msg:not([hidden])'); assert.match(await text(p, '.pdf-msg'), /6771f0c2a94be1d35580ac17_GPT\.pdf$/);
    if (l === 'en') { await p.click('.pdf-sw'); await p.click('[data-chat="gemini"]'); assert.deepEqual(await p.$$eval('[data-chat]', (x) => x.map((y) => y.getAttribute('aria-selected'))), ['false', 'true']); assert.equal(await p.isVisible('.pdf-msg'), false); await p.click('.pdf-run'); await b.getByText(W.en[0]).waitFor({ timeout: 20000 }); assert.ok(!(await b.locator('.s').innerText()).includes('Attempt')); assert.match(await b.locator('.n').innerText(), /_GEMINI\.pdf/); await b.getByRole('button', { name: 'Close' }).dispatchEvent('click'); await p.waitForSelector('.pdf-run.go'); await p.click('.pdf-run'); await b.getByText(W.en[0]).waitFor({ timeout: 20000 }); await p.click('[data-pdf-again]'); await p.waitForFunction(() => document.querySelector('.pdf-run.go')); await b.waitFor({ state: 'detached' }); }
    assert.deepEqual(p.out, []); await p.done();
  }));
});
check('Chat to PDF: the form takes the task ID along to the share link, and only to one', async () => {
  const p = await visit('chat-pdf'), at = () => p.$eval('[data-pdf-open]', (a) => [a.getAttribute('href'), a.getAttribute('aria-disabled')]), name = () => text(p, '.pdf-name'); assert.deepEqual([await name(), await at()], ['TASK_ID_GPT.pdf', [null, 'true']]);
  await p.fill('.pdf-f [name=id]', ' 6771f0c2a94be1d35580ac17 '); assert.deepEqual(await at(), [null, 'true'], 'not without a link'); await p.fill('.pdf-f [name=link]', 'https://gemini.google.com/share/0123abc?x=1#old'); assert.deepEqual([await name(), await at()], ['6771f0c2a94be1d35580ac17_GEMINI.pdf', ['https://gemini.google.com/share/0123abc?x=1#:~:task=6771f0c2a94be1d35580ac17', 'false']]);
  await p.fill('.pdf-f [name=link]', 'https://chatgpt.com/share/0123abc'); assert.deepEqual([await name(), (await at())[0]], ['6771f0c2a94be1d35580ac17_GPT.pdf', 'https://chatgpt.com/share/0123abc#:~:task=6771f0c2a94be1d35580ac17']);
  for (const bad of ['https://example.com/share/1', 'chatgpt', 'javascript:alert(1)', 'https://chatgpt.com.evil.example/share/1']) { await p.fill('.pdf-f [name=link]', bad); assert.deepEqual(await at(), [null, 'true'], bad); assert.match(await text(p, '.pdf-f .pdf-tip'), /isn’t a Share link/); } await p.fill('.pdf-f [name=link]', ''); assert.equal(await text(p, '.pdf-f .pdf-tip'), ''); await p.done();
});
check('Chat to PDF: found by the search and the self-help', async () => {
  const p = await visit('home'); await p.fill('#q', 'pdf'); await p.waitForSelector('#find-r:not([hidden]) a'); const l = await p.$$eval('#find-r a', (x) => x.map((a) => a.getAttribute('href'))); assert.ok(l.includes('#troubleshooting/chat-pdf') && l.includes('#chat-pdf'), l.join()); await p.click('#find-r a[href="#troubleshooting/chat-pdf"]'); await on(p, 'troubleshooting'); await p.click('#view a[href="#chat-pdf"]'); await on(p, 'chat-pdf'); await p.done();
});

/* ---------- the tour ---------- */
const lit = (p) => p.evaluate(() => { /* where the light and the card end up, once they have stopped moving */
  const d = document.querySelector('.tour'), R = (s) => { const r = d.querySelector(s).getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }; d.classList.add('first'); d.querySelectorAll('.tour-l, .tour-c, .tour-b').forEach((e) => e.getAnimations().forEach((a) => a.finish()));
  const at = +d.querySelectorAll('.tour-p .on').length - 1, stop = HC.tour.stops[at], el = stop && stop.el.map((s) => document.querySelector(s)).find((e) => e && e.getClientRects().length), r = el && el.getBoundingClientRect(), L = R('.tour-l'), C = R('.tour-c'), B = R('.tour-b'), W = document.documentElement.clientWidth, H = innerHeight;
  return { at, page: document.querySelector('#view .page').className.match(/p-([\w-]+)/)[1], title: d.querySelector('#tour-t').textContent, inView: C.l >= 0 && C.t >= 0 && C.r <= W && C.b <= H, bee: B.l >= 0 && B.t >= 0 && B.r <= W && B.b <= H, onTarget: !!r && Math.abs(L.l - Math.max(r.left - 8, 5)) < 2 && Math.abs(L.t - Math.max(r.top - 8, 5)) < 2 && L.r - L.l > 20 && L.b - L.t > 20, apart: C.r <= L.l || C.l >= L.r || C.b <= L.t || C.t >= L.b };
});
/* The tour has arrived at a stop: the page changes a moment before the light and the card do. */
const atStop = (p, k) => p.waitForFunction((n) => document.querySelectorAll('.tour-p .on').length === n, k + 1);
const nextStop = async (p, k) => { await p.click('[data-t="on"]'); await atStop(p, k); };
for (const l of LANGS) check(`tour: seven stops on the real pages, in ${l}`, async () => {
  const p = await visit('home', { lang: l, still: true }), words = require('fs').readFileSync(path.join(ROOT, `content/${l}/ui.mjs`), 'utf8'), seen = []; await p.click('.obh [data-tour]'); await p.waitForSelector('.tour[open]');
  for (let k = 0; k < 7; k++) { if (k) await nextStop(p, k); const x = await lit(p); seen.push(x.page); assert.deepEqual([x.at, x.inView, x.bee, x.onTarget, x.apart], [k, true, true, true, true], `${l} stop ${k + 1}: ${JSON.stringify(x)}`); assert.ok(words.includes(`t: '${x.title}'`), x.title); }
  assert.deepEqual(seen, ['home', 'home', 'home', 'home', 'task', 'rating-check', 'qm-team']); await p.click('[data-t="on"]'); await p.waitForSelector('.tour.mid'); assert.equal((await lit(p)).inView, true); await p.click('[data-t="on"]'); await on(p, 'onboarding'); assert.equal(await p.locator('.tour[open]').count(), 0);
  assert.equal(await p.locator('.ob-g .seen').count(), 0, 'passing through isn’t reading'); await p.done();
});
check('tour: offers itself once, on Home, and never in the middle of something', async () => {
  const p = await visit('home', { tour: true }); await p.waitForSelector('.tour[open].mid'); assert.match(await p.textContent('.tour-c'), /Welcome to the Honeycomb Hub.*Not now.*Start the tour/s); assert.equal((await lit(p)).inView, true); await p.click('[data-t="off"]'); await p.waitForFunction(() => !document.querySelector('.tour').open); await p.reload(); await p.waitForSelector('#view h1'); await p.waitForTimeout(1300); assert.equal(await p.locator('.tour[open]').count(), 0); await p.done();
  const q = await visit('troubleshooting/neon-missing', { tour: true }); await q.waitForTimeout(1300); assert.equal(await q.locator('.tour[open]').count(), 0, 'a link to an answer opens the answer'); await q.evaluate(() => HC.go2('home')); await q.focus('#q'); await q.waitForTimeout(1300); assert.equal(await q.locator('.tour[open]').count(), 0, 'someone is typing'); await q.evaluate(() => { document.activeElement.blur(); HC.go2('home'); }); await q.waitForSelector('.tour[open].mid'); await q.click('[data-t="on"]'); await q.waitForFunction(() => document.querySelector('.tour.stops')); await q.done();
});
check('tour: by keyboard, back and forth, and it ends where you are', async () => {
  const p = await visit('help', { still: true }); await p.focus('#view .card[data-tour]'); await p.keyboard.press('Enter'); await p.waitForSelector('.tour[open]'); await on(p, 'home'); assert.equal(await p.isVisible('[data-t="off"]'), false); for (let k = 1; k < 6; k++) { await p.keyboard.press('ArrowRight'); await atStop(p, k); } await on(p, 'rating-check'); assert.equal(await p.evaluate(() => document.activeElement.getAttribute('data-t')), 'on');
  await p.keyboard.press('ArrowLeft'); await atStop(p, 4); await on(p, 'task'); assert.equal((await lit(p)).onTarget, true); await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.querySelector('.tour').open); assert.equal(await hash(p), 'task'); assert.equal(await p.evaluate(() => document.activeElement.tagName), 'H1');
  await p.evaluate(() => HC.tour.start()); await p.waitForSelector('.tour[open]'); await on(p, 'home'); for (let k = 1; k < 5; k++) await nextStop(p, k); await on(p, 'task'); await p.goBack(); await p.waitForFunction(() => !document.querySelector('.tour').open); await on(p, 'home'); await p.done();
});
check('tour: fits on small and sideways screens', async () => {
  for (const [width, height] of [[320, 568], [360, 640], [740, 360], [1024, 600]]) { const p = await visit('home', { lang: 'de', phone: width < 900, still: true }); await p.setViewportSize({ width, height }); await p.evaluate(() => HC.tour.start()); await p.waitForSelector('.tour[open]'); for (let k = 0; k < 7; k++) { if (k) await nextStop(p, k); const x = await lit(p); assert.ok(x.inView, `${width}x${height} stop ${k + 1}`); } await p.done(); }
}, 'once');
check('tour: starts from the menu and from Onboarding', async () => {
  const p = await visit('onboarding'); await p.click('#view [data-tour]'); await p.waitForSelector('.tour[open]'); await on(p, 'home'); await p.click('[data-t="end"]'); await p.evaluate(() => HC.go2('proof')); await on(p, 'proof');
  if (p.phone) { await p.click('.tabs [data-tab="menu"]'); await p.click('.sheet [data-tour]'); assert.equal(await p.locator('.sheet[open]').count(), 0); } else await p.click('.rail [data-tour]'); await p.waitForSelector('.tour[open]'); await on(p, 'home'); await p.done();
});

check('drivers: type what went wrong', async () => { const p = await visit('drivers/find', { lang: 'de' }); await p.fill('.finder input', 'datei öffnet nicht'); assert.match(await p.textContent('.fd-l li'), /Deliverable & mobile UX/); await p.fill('.finder input', 'zzzqqq'); assert.match(await p.textContent('.fd-l'), /Nichts gefunden/); await p.fill('.finder input', ''); assert.equal(await p.evaluate(() => document.querySelectorAll('.fd-l li').length), 6); await p.done(); });
check('checklists: ticks stay, and the last one lights up the end', async () => {
  const p = await visit('checklist'); assert.equal(await p.isVisible('.fin'), false); const n = await p.locator('.cks label').count(); assert.equal(n, 19); for (let i = 0; i < n; i++) await p.locator('.cks label').nth(i).click({ position: { x: 12, y: 20 } });
  assert.equal(await p.isVisible('.fin'), true); assert.deepEqual(await p.$$eval('[data-count]', (x) => x.map((y) => y.textContent)), ['11 of 11 done', '8 of 8 done']); await p.reload(); assert.equal(await p.isVisible('.fin'), true); await p.click('[data-untick]'); assert.equal(await p.isVisible('.fin'), false); await p.done();
});
check('sent back: three rules, then eight numbered points, one click away from Home, the task, the self-help and the search', async () => {
  for (const [l, title, words] of [['en', 'Why tasks get sent back', 'why was my task sent back'], ['de', 'Warum Aufgaben zurückkommen', 'warum kam meine aufgabe zurück'], ['ko', '작업이 반려되는 이유', '작업이 왜 반려됐어요']]) {
    const p = await visit('home', { lang: l }); assert.equal(await p.textContent('.bk h2'), title); await p.click('.bk .btn'); await on(p, 'checklist'); assert.equal(await p.textContent('#reasons h2'), title); assert.deepEqual(await p.$$eval('.cks-r li', (x) => x.map((e) => [e.id, e.querySelector('.lk').getAttribute('href')])), [['astra', '#gpt/astra'], ['pay', '#proof/pay'], ['agents', '#run/agents']]);
    const nr = () => p.$$eval('.cks.num ol .ck i', (x) => x.map((y) => [y.textContent, getComputedStyle(y).opacity])); assert.deepEqual((await nr()).map((x) => x[0]), ['1', '2', '3', '4', '5', '6', '7', '8']); await p.click('#send label', { position: { x: 12, y: 24 } }); await p.waitForFunction(() => getComputedStyle(document.querySelector('#send .ck i')).opacity === '0'); assert.equal((await nr()).filter((x) => x[1] === '1').length, 7, 'a tick takes the place of the number'); await p.click('#agents label', { position: { x: 12, y: 24 } }); await p.waitForFunction(() => getComputedStyle(document.querySelector('#agents .ck i')).opacity === '0');
    for (const [r, sel] of [['task/rules', '.st-card a[href="#checklist"]'], ['task/submit', '.st-card a[href="#checklist"]'], ['mistakes', '.pts a[href="#checklist/agents"]'], ['first-task', '#view a[href="#checklist"]'], ['updates', '#view a[href="#checklist"]'], ['questions/q-sent-back', '#q-sent-back[open] a[href="#checklist"]'], ['guidelines/reviews', '#view a[href="#checklist"]']]) { await go(p, r); await p.waitForSelector(sel).catch(() => assert.fail(`${l} ${r}`)); }
    await go(p, 'troubleshooting'); await p.fill('#faq-p', words); assert.equal(await p.locator('.faq-a .md ol li').count(), 8); await p.click('.faq-a .btn.pri'); await on(p, 'checklist'); await p.done();
  }
  const q = await visit('home'); await q.fill('#q', 'google account'); await q.waitForSelector('#find-r a[href="#checklist/google"]'); await q.click('#find-r a[href="#checklist/google"]'); await on(q, 'checklist'); await q.waitForFunction(() => document.querySelector('#google').getBoundingClientRect().top < innerHeight / 2); await q.done();
});
check('common mistakes: the page shows the three rules and the eight points itself, each a click away from its details', async () => {
  for (const l of LANGS) {
    const p = await visit('mistakes', { lang: l }), list = await p.$$eval('#sent-back .pts a', (x) => x.map((a) => [a.getAttribute('href').split('/')[1], a.textContent.trim()])); assert.deepEqual(list.map((x) => x[0]), ['astra', 'pay', 'agents', 'google', 'chat', 'prompt', 'steps', 'send', 'proof', 'comment', 'private']); assert.equal(await p.locator('#sent-back .pts .rule svg').count(), 6, 'a sign instead of a number'); assert.equal(await p.locator('#view .cks label').count(), 14);
    await p.click('#sent-back .pts a[href="#checklist/steps"]'); await on(p, 'checklist'); await p.waitForFunction(() => { const r = document.querySelector('#steps').getBoundingClientRect(); return r.top >= 56 && r.top < innerHeight / 2; }); await p.goBack(); await on(p, 'mistakes'); await p.done();
  }
});
check('recording every run: its page stands in the task’s menu, and old addresses lead to the new places', async () => {
  const p = await visit('no-share-link', { lang: 'de' }); await on(p, 'record'); assert.equal(await hash(p), 'record'); assert.equal(await title(p), 'Nimm jeden Durchlauf auf'); assert.equal(await p.locator('#view .nums li').count(), 6); if (!p.phone) assert.equal((await p.textContent('.rail .here [aria-current="page"]')).trim(), 'Durchlauf aufnehmen');
  for (const [old, now, part] of [['no-share-link/late', 'record/late', '#late'], ['checklist/mode', 'checklist/chat', '#chat'], ['checklist/nine', 'checklist/reasons', '#reasons']]) { await p.evaluate((x) => { location.hash = x; }, old); await on(p, now.split('/')[0]); await p.waitForFunction((x) => location.hash === '#' + x, now); await p.waitForFunction((x) => { const r = document.querySelector(x).getBoundingClientRect(); return r.top >= 50 && r.top < innerHeight - 60; }, part); }
  await p.evaluate(() => HC.go2('constructor')); await on(p, 'home'); await go(p, 'troubleshooting'); assert.deepEqual(await p.$$eval('#view .cards a', (x) => x.map((a) => a.getAttribute('href'))), ['#not-available', '#wrong-setup', '#reset', '#record']); await go(p, 'proof'); assert.match(await p.textContent('#view .card >> nth=0'), /Vollständige Aufnahme.*Live/); await p.click('#view .card a[href="#record"]'); await on(p, 'record'); await p.done();
});
check('rating check: a comment that promises too much gets a question, and a line says what not to write', async () => {
  for (const [l, hint, big, fine] of [['en', /No names of shops, dealers, brands or websites/, 'GPT wrote an email that was ready to send. Task left out the address the user asked for.', 'GPT wrote an email draft with the right date. Task left out the address the user asked for.'], ['de', /Keine Namen von Shops, Händlern, Marken oder Webseiten/, 'GPT schrieb eine E-Mail, die bereit zum Senden war. Task ließ die gewünschte Adresse weg.', 'GPT schrieb einen E-Mail-Entwurf mit dem richtigen Datum. Task ließ die gewünschte Adresse weg.'], ['ko', /쇼핑몰, 판매처, 브랜드, 웹사이트 이름은 쓰지 마세요/, 'GPT는 바로 보낼 준비가 된 이메일을 써 주었습니다. Task는 사용자가 물어본 주소를 빠뜨렸고 다시 써야 했습니다.', 'GPT는 날짜가 맞는 이메일 초안을 써 주었습니다. Task는 사용자가 물어본 주소를 빠뜨렸고 다시 써야 했습니다.']]) {
    const p = await visit('rating-check', { lang: l }), state = () => p.getAttribute('.rc-o', 'class'); assert.match(await p.textContent('#rc-h'), hint); assert.equal(await p.getAttribute('#rc-comment', 'aria-describedby'), 'rc-h'); await p.selectOption('#rc-pref', '4'); await p.selectOption('#rc-outcome', 'Partially met'); await p.selectOption('#rc-primary', 'General response quality');
    await p.fill('#rc-comment', big); assert.equal(await state(), 'rc-o review', l); assert.equal(await p.locator('.rc-l .warn').count(), 1, l); await p.fill('#rc-comment', fine); assert.equal(await state(), 'rc-o good', l); await p.fill('#rc-comment', fine + ' <b>example-shop.com</b>'); assert.equal(await state(), 'rc-o review', l); assert.match(await p.textContent('.rc-l .warn'), /example-shop\.com/); assert.equal(await p.locator('.rc-l .warn b').count(), 1, 'only the name is bold'); await p.done();
  }
});
check('onboarding: eight steps, and "New here?" and its glow go when they’re read', async () => {
  const p = await visit('home'); assert.equal(await p.locator('.obh.glow').count(), 1); assert.equal(await p.locator('.rail .nav-s.new, .tabs .new').count(), 2); await p.click('.obh .pri'); await on(p, 'onboarding'); assert.equal(await p.locator('.rail .nav-h em').count(), 1); await p.click('#view .btn.pri'); await on(p, 'dashboard');
  await p.evaluate(() => HC.go2('home')); await on(p, 'home'); assert.match(await p.textContent('.obh'), /Continue Onboarding.*1 of 8 read/s); await p.click('.obh .pri');
  for (const id of ['community', 'war-room', 'qm-team', 'accounts', 'in-task', 'questions']) { await on(p, id); await p.click('.st-nav.ob .btn.pri'); } await on(p, 'first-task'); assert.equal(await p.locator('.rail .nav-h em').count(), 0); assert.equal(await p.locator('.rail .nav-s.new, .tabs .new').count(), 0);
  await p.click('.fin .btn'); await on(p, 'start'); await p.click(p.phone ? '.tabs [data-tab="home"]' : '.rail [data-page="home"]'); await on(p, 'home'); assert.equal(await p.locator('.obh').count(), 0); await p.done();
});
check('videos: one after another', async () => {
  const p = await visit('videos'); await p.click('[data-play]'); await p.waitForFunction(() => document.querySelector('.pl-v video').currentTime > 0.2, null, { timeout: 8000 }); assert.ok((await p.textContent('.vcap')).trim());
  await p.evaluate(() => { const v = document.querySelector('.pl-v video'); v.currentTime = v.duration - 0.2; }); await p.waitForFunction(() => document.querySelector('.pl-l [aria-current]').dataset.clip === HC.site.clipOrder[1] && document.querySelector('.pl-v video').currentTime > 0.1, null, { timeout: 9000 }); await p.click('.pl-l li:last-child button'); assert.match(await p.textContent('.pl-n'), /Clip 15 of 15/); assert.equal(await p.getAttribute('.pl-n a', 'href'), '#task'); await p.done();
});
check('videos: the new walkthrough and the first one are two tabs; the choice, links to a clip and the last one watched all work', async () => {
  for (const [l, now, old] of [['en', /page by page/, /First/], ['de', /Seite für Seite/, /Erster/], ['ko', /페이지 순서대로/, /첫 번째/]]) {
    const p = await visit('videos', { lang: l, still: true }), tabs = () => p.$$eval('.vs-set button', (x) => x.map((b) => [b.textContent.trim(), b.getAttribute('aria-pressed')])); const t = await tabs(); assert.match(t[0][0], now); assert.match(t[1][0], old); assert.deepEqual(t.map((x) => x[1]), ['true', 'false']); assert.equal(await p.locator('.pl-l li').count(), 15); assert.match(await p.textContent('.vset .note'), /Astra 6\.3/);
    await p.focus('.vs-set button >> nth=1'); await p.keyboard.press('Enter'); await p.waitForFunction(() => document.querySelectorAll('.pl-l li').length === 10); assert.deepEqual((await tabs()).map((x) => x[1]), ['false', 'true']); assert.equal(await p.evaluate(() => document.activeElement.getAttribute('aria-pressed')), 'true', 'the keyboard stays there'); assert.match(await p.textContent('.vset .note'), /Demo|demo|시연/); assert.equal(await p.locator('.pl-go').count(), 0);
    await p.click('.pl-l li:nth-child(3) button'); const id = await p.getAttribute('.pl-v .vid', 'data-clip'); assert.equal(id, site.first[2]); await p.reload(); await p.waitForSelector('.pl-v .vid'); assert.equal(await p.getAttribute('.pl-v .vid', 'data-clip'), id, 'the last one watched');
    await go(p, 'videos/w-rating'); assert.equal(await p.getAttribute('.pl-v .vid', 'data-clip'), 'w-rating'); assert.equal(await p.locator('.pl-l li').count(), 15); await go(p, 'videos/first'); assert.equal(await p.locator('.pl-l li').count(), 10); await p.done();
  }
});
check('walkthrough: under each clip stand the parts of the hub it shows; each one leads there, and that page leads back to the clip', async () => {
  const p = await visit('videos', { lang: 'de', still: true }), all = await p.evaluate(() => HC.site.clipOrder.map((id) => [id, HC.site.clips[id].go])), pages = new Map(); assert.equal(all.length, 15);
  for (const [id, places] of all) for (const r of places) {
    await go(p, 'videos/' + id); assert.deepEqual(await p.$$eval('.pl-go a', (x) => x.map((a) => a.getAttribute('href').slice(1))), places, id); assert.ok((await p.$$eval('.pl-go a', (x) => x.map((a) => a.textContent.trim()))).every((x) => x.length > 2), id);
    await p.click(`.pl-go a[href="#${r}"]`); const [page, part] = r.split('/'); await on(p, page); assert.equal(await hash(p), r); if (part && page !== 'task' && page !== 'troubleshooting') await p.waitForFunction((x) => { const b = document.getElementById(x).getBoundingClientRect(); return b.top >= 40 && b.top < innerHeight - 40; }, part); (pages.get(page) || pages.set(page, new Set()).get(page)).add(id);
  }
  const own = new Set(await p.evaluate(() => ['home', 'onboarding', 'start', 'videos', 'task', 'troubleshooting', 'updates', 'splitter', 'rating-check', 'checklist', 'qm-team']));
  for (const [page, ids] of pages) if (!own.has(page)) { await go(p, page); const has = await p.$$eval('#view .wks a, #view .vid, #view [data-watch]', (x) => x.map((e) => e.dataset.clip || e.dataset.watch || e.getAttribute('href').split('/')[1])); for (const id of ids) assert.ok(has.includes(id), `${page} shows or leads to ${id}`); }
  await p.done();
});
check('walkthrough: every step of a task with two models has its clip, and the first walkthrough stays with three', async () => {
  const p = await visit('task', { still: true }), seen = new Set(); await p.click('#view [data-type="two"]'); for (let i = 0; i < 11; i++) { const c = await p.$$eval('.st-p [data-watch]', (x) => x.map((b) => b.dataset.watch)); assert.ok(c.some((x) => /^w-/.test(x)), `step ${i + 1}: ${c}`); assert.ok(!c.some((x) => site.first.includes(x)), `step ${i + 1}: ${c}`); c.forEach((x) => seen.add(x)); await p.click('.st-nav .pri'); }
  await go(p, 'task/setup'); await p.click('#view [data-type="three"]'); const old = []; for (const s of ['rules', 'login', 'agent', 'identity', 'evidence']) { await go(p, 'task/' + s); old.push(...await p.$$eval('.st-p [data-watch]', (x) => x.map((b) => b.dataset.watch))); } assert.deepEqual(old, ['overview', 'accounts', 'setup', 'selection', 'conversation', 'link']); await p.done();
});
check('in the task: the bar at the top with its numbers, pausing, the task ID, and what the hub can’t say yet', async () => {
  for (const [l, words] of [['en', [['how do i pause', 'in-task/pause'], ['where is my task id', 'in-task/task-id']]], ['de', [['wie mache ich pause', 'in-task/pause'], ['wo steht die aufgaben id', 'in-task/task-id']]], ['ko', [['일시 정지 어떻게 해요', 'in-task/pause'], ['작업 id 어디 있어요', 'in-task/task-id']]]]) {
    const p = await visit('in-task', { lang: l, still: true }); assert.match(await p.textContent('.crumb'), /6.*8|8.*6/); assert.deepEqual(await p.$$eval('#view .tbr .mk', (x) => [...new Set(x.map((e) => e.textContent))].sort()), ['1', '2', '3']); assert.equal(await p.locator('#pause .nums > li, #pause > li').count(), 3); assert.equal(await p.locator('#task-id .nums > li, #task-id > li').count(), 3); assert.ok(await p.isVisible('#skip'));
    assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.tbr')].flatMap((d) => { const b = d.getBoundingClientRect(); return [...d.querySelectorAll('.tb-c, .tb-c b, .tb-c small, .mk')].filter((e) => { const r = e.getBoundingClientRect(); return r.right > b.right + .5 || r.left < b.left - .5; }).map((e) => e.textContent); })), [], `${l}: nothing sticks out`);
    for (const [w, r] of words) { await go(p, 'troubleshooting'); await p.fill('#faq-p', w); await p.waitForSelector('.faq-a:not([hidden])'); assert.equal(await p.getAttribute('.faq-a .btn.pri', 'href'), '#' + r, `${l} ${w}`); await p.click('.faq-a .btn.pri'); await on(p, 'in-task'); }
    for (const r of ['help', 'qm-team', 'questions', 'updates']) { await go(p, r); assert.ok(await p.locator('#view a[href^="#in-task"]').count() > 0, `${l} ${r}`); } await p.done();
  }
});
/* ---------- the video splitter ---------- */
/* These recordings are tiny, so the limit is too (o.limit, in bytes). What comes out is really made: Chromium has a video encoder.
   o.fewer: with more parts than this, the page offers a smaller copy. o.first: something to change in the page before the
   recording goes in. */
const MEDIA = (f) => path.join(__dirname, 'media', f), CHIP = '.vs-verdict .chip', part = (p) => p.evaluate(() => [...document.querySelectorAll('.vs-part')].map((x) => ({ name: x.querySelector('code').textContent, saved: x.classList.contains('saved'), at: (x.querySelector('[download]') || {}).href })));
const splitter = async (file, o) => { const p = await visit(o.url ? '' : 'splitter', o); await p.evaluate(({ limit, fewer = 10, first }) => { Object.assign(HC.splitter, { limit, fewer }); Object.assign(HC.splitter.small, { least: 0, lean: 0 }); if (first) (0, eval)(first); }, o); await p.setInputFiles('[data-vs-file]', MEDIA(file)); await p.waitForSelector(o.until || CHIP); return p; };
const choose = async (p, id) => { await p.click(`[data-vs="model:${id}"]`); await p.waitForSelector('.vs-part'); return part(p); };
const text = async (p, s) => (await p.textContent(s)).replace(/\s+/g, ' ').trim();
const come = async (p, got, n) => { for (let k = 0; k < 60 && got.length < n; k++) await p.waitForTimeout(50); }; /* a download is reported a moment after it was started */
/* Does the browser ask before the page is left? Only while something would be lost. */
const asks = (p) => p.evaluate(() => { const e = new Event('beforeunload', { cancelable: true }); window.dispatchEvent(e); return e.defaultPrevented; });
/* Every picture of numbers.mp4 and onekey.mp4 shows its own number, ten a second, as 16 black and white fields. This reads three in each part: its
   first, one from the middle, its last. Gives [the number, the one that belongs there] for each. */
const numbers = (p) => p.evaluate(async () => {
  const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), out = []; c.width = 16; c.height = 1; let from = 0;
  for (const a of document.querySelectorAll('.vs-part [download]')) {
    const v = document.createElement('video'); v.muted = true; v.src = a.href; await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error('it can’t be played')); });
    for (const at of [0.05, v.duration / 2, v.duration - 0.05]) { v.currentTime = at; await new Promise((ok) => { v.onseeked = ok; }); const want = Math.floor((from + at) * 10 + 0.01); let n = -9; for (let k = 0; k < 40 && Math.abs(n - want) > 1; k++) { if (k) await new Promise((ok) => setTimeout(ok, 25)); /* it may still show the picture before */ x.drawImage(v, 0, 80, 320, 20, 0, 0, 16, 1); const d = x.getImageData(0, 0, 16, 1).data; n = 0; for (let i = 0; i < 16; i++) if (d[i * 4] > 125) n |= 1 << i; } out.push([n, want]); }
    from += v.duration;
  }
  return { out, seconds: Math.round(from * 10) / 10 };
});
check('video splitter: a recording that fits is left alone, and a file that is no video says so', async () => {
  for (const [l, fits] of [['en', /already fits.*0\.2 MB is under 10 MB.*as it is/], ['de', /passt schon.*0,2 MB ist weniger als 10 MB/], ['ko', /이미 충분히 작습니다.*10 MB보다 작습니다/]]) {
    const p = await visit('splitter', { lang: l }); assert.equal(await p.locator('.vs-size button:disabled').count(), 0); await p.setInputFiles('[data-vs-file]', MEDIA('phone.mp4')); await p.waitForSelector('.vs-fits'); assert.match(await text(p, '.vs-fits'), fits); for (const id of ['model', 'save', 'upload']) assert.equal(await p.isVisible('#vs-' + id), false, id); assert.equal(await asks(p), false);
    await p.click('[data-vs="other"]'); await p.setInputFiles('[data-vs-file]', { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('This is no video, just some words in a text file.') }); await p.waitForSelector('.note.no'); assert.match(await text(p, '.note.no'), /MP4.*WebM/); await p.done();
  }
});
const right = (r, seconds, about = 1) => { assert.equal(r.seconds, seconds); for (const [is, was] of r.out) assert.ok(Math.abs(is - was) <= about, `picture ${is} where ${was} belongs`); };
/* Is what the parts hold the recording's own, byte for byte? Every picture, and the sound (a little of it is there twice, hidden, where a part starts). */
const own = (p, file, kind) => p.evaluate(async ([b, kind]) => {
  const E = HC.mp4, hash = async (m) => { const all = new Uint8Array(await m.file.arrayBuffer()), t = m.tracks.find((x) => x.kind === kind); return Promise.all(Array.from(t.size, async (z, i) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1', all.slice(t.off[i], t.off[i] + z)))).slice(0, 8).join())); };
  const was = await hash(await E.slim(await E.open(new Blob([Uint8Array.from(atob(b), (c) => c.charCodeAt(0))])))); let at = 0;
  for (const a of document.querySelectorAll('.vs-part [download]')) { const is = await hash(await E.open(await (await fetch(a.href)).blob())); let k = at; while (k >= Math.max(0, at - 8) && was.slice(k, k + is.length).join('|') !== is.join('|')) k--; if (k < Math.max(0, at - 8)) return `different after ${at} of ${was.length}`; at = k + is.length; }
  return at === was.length ? 'all of it' : `${at} of ${was.length}`;
}, [fs.readFileSync(MEDIA(file)).toString('base64'), kind]);
check('video splitter: only cut, so the quality stays the same: parts under the limit, named, and saved with one button', async () => {
  const p = await splitter('numbers.mp4', { limit: 40000 }), got = []; p.on('download', (d) => got.push(d)); assert.equal(await text(p, '.vs-verdict'), 'Original quality3 parts, each under 10 MB. Same picture, same sound.'); assert.equal(await p.isVisible('#vs-save'), false, 'the model comes first'); assert.match(await text(p, '#vs-model'), /Choose one\. Then you can save it/); assert.equal(await asks(p), false, 'cutting takes a moment: nothing would be lost');
  const l = await choose(p, 'gpt'); assert.deepEqual(l.map((x) => [x.name, x.saved]), [1, 2, 3].map((k) => [`gpt_recording_part${k}of3.mp4`, false])); assert.equal(await p.locator('.vs-cut').count(), 2); assert.match(await text(p, '.vs-foot'), /nothing is missing, 1:15 in all/);
  assert.equal(await own(p, 'numbers.mp4', 'vide'), 'all of it'); right(await numbers(p), 75);
  await p.click('[data-vs="play:1"]'); await p.waitForFunction(() => document.querySelectorAll('.vs-part')[1].querySelector('video').currentTime > 0);
  await p.click('[data-vs="all"]'); assert.match(await text(p, '[data-vs="all"]'), /Saving: [01] of 3/); assert.equal(await asks(p), true, 'the others are still to come'); await p.waitForFunction(() => !document.querySelector('.vs-part:not(.saved)')); await come(p, got, 3); assert.deepEqual(got.map((d) => d.suggestedFilename()), l.map((x) => x.name)); for (const d of got) { const b = fs.readFileSync(await d.path()); assert.ok(b.length <= 40000 && b.toString('latin1', 4, 8) === 'ftyp', `${b.length} bytes`); }
  assert.match(await text(p, '[data-vs="all"]'), /All 3 parts are saved/); assert.equal(await asks(p), false); assert.match(await text(p, '#vs-upload'), /all parts, part 1 first.*Leave none out/); assert.equal(await p.evaluate(() => { const v = document.querySelectorAll('.vs-part')[1].querySelector('video'); return !!v && !v.paused; }), true, 'a part that is playing plays on while they are saved'); await p.click('[data-vs="play:1"]'); assert.equal(await p.locator('.vs-part video').count(), 0); await p.done();
});
check('video splitter: with many parts it offers a smaller copy, and both stay at hand', async () => {
  const p = await splitter('onekey.mp4', { limit: 60000, fewer: 2 }), l = await choose(p, 'gpt'), chip = (c) => p.waitForFunction((c) => document.querySelector('.vs-verdict .chip').textContent.includes(c), c); assert.match(await text(p, '.vs-verdict'), /That’s a lot of files\. Does your task take bigger files\? Choose bigger parts above\..*photos lose a little detail.*Make fewer parts$/);
  await p.click('[data-vs="shrink"]'); await chip('→'); assert.match(await text(p, '.vs-verdict'), /^0\.1 MB → 0\.1 MB2 parts, each under 10 MB\. Back to the original quality$/); assert.deepEqual((await part(p)).map((x) => x.name), ['gpt_recording_part1of2.mp4', 'gpt_recording_part2of2.mp4']); right(await numbers(p), 24); assert.equal(await asks(p), true, 'that took a while: it would be lost');
  await p.click('[data-vs="how:same"]'); await chip('Looks the same'); assert.deepEqual(await part(p), l, 'the same files as before'); assert.match(await text(p, '.vs-many'), /Show the smaller one \(2\)/); await p.click('[data-vs="how:small"]'); await chip('→'); assert.equal((await part(p)).length, 2, 'it isn’t made twice'); await p.done();
  /* a recording that is about as small as it gets keeps its own parts; and three parts are no reason to offer anything */
  const q = await splitter('numbers.mp4', { limit: 40000, fewer: 2 }), was = await choose(q, 'task'); assert.equal(was.length, 3); await q.click('[data-vs="shrink"]'); await q.waitForSelector('.vs-verdict .note'); assert.match(await text(q, '.vs-verdict'), /^Original quality3 parts, each under 10 MB\. Same picture, same sound\. ?It won’t get any smaller ?So these are the fewest parts at this size\.$/); assert.deepEqual(await part(q), was); assert.equal(await q.locator('.vs-verdict [data-vs]').count(), 0); await q.done();
  const r = await splitter('numbers.mp4', { limit: 40000, fewer: 3 }); assert.equal(await r.locator('.vs-verdict [data-vs]').count(), 0); await r.done();
});
check('video splitter: a stretch without a place to cut is saved again where it has to be, and the page says so', async () => {
  const p = await splitter('onekey.mp4', { limit: 60000 }), say = await text(p, '.vs-verdict'); assert.match(say, /^Looks the same\d parts, each under 10 MB\. Where there was no place to cut, the video was saved again\. You won’t see a difference\.$/); assert.doesNotMatch(say, /Original quality|Same picture/); assert.equal(await asks(p), true);
  const l = await choose(p, 'task'), size = await p.evaluate(async () => { const out = []; for (const a of document.querySelectorAll('.vs-part [download]')) out.push((await (await fetch(a.href)).blob()).size); return out; }); assert.ok(l.length > 1 && size.every((n) => n <= 60000), `${size}`); right(await numbers(p), 24); assert.match(await own(p, 'onekey.mp4', 'vide'), /^different after \d\d+ of 240/, 'the first part is the recording’s own'); assert.equal(await own(p, 'onekey.mp4', 'soun'), 'all of it');
  await talk(p, 'de'); assert.match(await text(p, '.vs-verdict'), /^Sieht gleich aus\d Teile, jeder unter 10 MB\. Wo es keine Stelle zum Teilen gab/); await talk(p, 'ko'); assert.match(await text(p, '.vs-verdict'), /나눌 곳이 없는 구간은 영상을 다시 저장했습니다/); await p.done();
});
check('video splitter: its words in German and Korean, and what a phone or a browser records', async () => {
  /* a browser's own recording stays the kind it is, which the task takes too */
  const p = await splitter('browser.webm', { lang: 'de', limit: 40000 }); assert.equal(await text(p, '.vs-verdict'), 'Originalqualität2 Teile, jeder unter 10 MB. Gleiches Bild, gleicher Ton.'); const l = await choose(p, 'task'); assert.equal(l[0].name, 'task_recording_part1of2.webm'); for (const k of ['vide', 'soun']) assert.equal(await own(p, 'browser.webm', k), 'all of it'); assert.equal((await numbers(p)).seconds, 6); assert.match(await text(p, '.vs-part'), new RegExp(`^1? ?Teil 1 von ${l.length}`)); assert.match(await text(p, '#vs-save'), /Alle \d Teile herunterladen.*Zulassen/); await talk(p, 'ko'); assert.match(await text(p, '.vs-verdict'), /파일 \d개, 각각 10 MB 미만/); assert.deepEqual(await part(p), l); await p.done();
  /* the task takes no MKV: the same picture and sound, as an MP4 */
  const q = await splitter('recorder.mkv', { limit: 9.9e6 }); assert.match(await text(q, '.vs-verdict'), /doesn’t take MKV files\. So here it is as MP4/); assert.deepEqual((await choose(q, 'gpt')).map((x) => x.name), ['gpt_recording.mp4']); assert.equal(await own(q, 'recorder.mkv', 'vide'), 'all of it'); await q.done();
  /* an MKV with a browser's kind of picture becomes a WebM, and that's what it says */
  const w = await splitter('browser.webm', { limit: 9.9e6, first: 'const O = HC.mp4.open; HC.mp4.open = async (f) => { const m = await O(f); if (f instanceof File) m.kind = "matroska"; return m; };' }); assert.match(await text(w, '.vs-verdict'), /doesn’t take MKV files\. So here it is as WebM/); assert.deepEqual((await choose(w, 'gpt')).map((x) => x.name), ['gpt_recording.webm']); await w.done();
  const m = await splitter('iphone.mov', { limit: 50000 }); assert.deepEqual((await choose(m, 'task')).map((x) => x.name), [1, 2, 3].map((k) => `task_recording_part${k}of3.mp4`)); for (const k of ['vide', 'soun']) assert.equal(await own(m, 'iphone.mov', k), 'all of it'); await m.done();
  const r = await splitter('raw.webm', { limit: 9.9e6 }); assert.deepEqual((await choose(r, 'gpt')).map((x) => x.name), ['gpt_recording.mp4']); assert.equal((await numbers(r)).seconds, 2.1, 'the browser plays it, and the last picture is there: the length in the file ends just before it'); await r.done();
});
/* The sizes on offer, and which one is chosen. SMALL: for these tiny recordings a "MB" is only 4000 bytes, and there are three
   sizes: numbers.mp4 makes three parts, then two, then it fits as it is. */
const picked = (p) => p.evaluate(() => [...document.querySelectorAll('.vs-size button')].map((b) => b.textContent.replace(/\s/g, ' ') + (b.getAttribute('aria-pressed') === 'true' ? ' *' : '')).join(', '));
const SMALL = 'HC.splitter.sizes = [10, 15, 500]; HC.splitter.unit = 4000;', count = (p, n) => p.waitForFunction((n) => document.querySelectorAll('.vs-part').length === n && !document.querySelector('.vs-calm'), n), calm = (p) => p.evaluate(() => [!!document.querySelector('.vs-calm'), document.querySelector('.vsp').getAttribute('aria-busy')]);
check('video splitter: the size of a part is chosen with one click, and the hub remembers it', async () => {
  for (const [l, ask, fits] of [['en', /^How big may a part be\?.*Not sure\? Keep 10 MB\.$/, /0\.2 MB is under 500 MB/], ['de', /^Wie groß darf ein Teil sein\?.*Bleib bei 10 MB\.$/, /0,2 MB ist weniger als 500 MB/], ['ko', /^파일 하나의 최대 크기.*10 MB로 두세요\.$/, /500 MB보다 작습니다/]]) {
    const p = await visit('splitter', { lang: l }); assert.equal(await picked(p), '10 MB *, 500 MB, 1 GB, 2 GB, 5 GB'); assert.match(await text(p, '.vs-size'), ask); assert.equal(await p.evaluate(() => HC.splitter.limit), 9.9e6); await p.click('[data-vs="size:500"]'); assert.equal(await picked(p), '10 MB, 500 MB *, 1 GB, 2 GB, 5 GB'); assert.equal(await p.evaluate(() => HC.splitter.limit), 495e6);
    await p.evaluate(() => HC.go2('home')); await on(p, 'home'); await p.reload(); await p.evaluate(() => HC.go2('splitter')); await on(p, 'splitter'); assert.equal(await picked(p), '10 MB, 500 MB *, 1 GB, 2 GB, 5 GB', 'after a reload, too'); await p.setInputFiles('[data-vs-file]', MEDIA('phone.mp4')); await p.waitForSelector('.vs-fits'); assert.match(await text(p, '.vs-fits'), fits); assert.equal(await picked(p), '10 MB, 500 MB *, 1 GB, 2 GB, 5 GB'); await p.done();
  }
});
check('video splitter: with a recording open, another size cuts it again at once', async () => {
  const p = await splitter('numbers.mp4', { limit: 40000, first: SMALL }), got = []; p.on('download', (d) => got.push(d.suggestedFilename())); assert.equal((await choose(p, 'task')).length, 3); await p.click('.vs-part [download]'); await p.waitForSelector('.vs-part.saved');
  await p.click('[data-vs="size:15"]'); await count(p, 2); assert.equal(await p.evaluate(() => document.activeElement.dataset.vs), 'size:15', 'the keyboard stays where it was'); assert.equal(await text(p, '.vs-verdict'), 'Original quality2 parts, each under 15 MB. Same picture, same sound.'); assert.deepEqual((await part(p)).map((x) => [x.name, x.saved]), [['task_recording_part1of2.mp4', false], ['task_recording_part2of2.mp4', false]]); assert.equal(await own(p, 'numbers.mp4', 'vide'), 'all of it'); right(await numbers(p), 75); assert.equal(await p.locator('.vs-cut').count(), 1);
  await p.click('[data-vs="size:500"]'); await p.waitForSelector('.vs-fits'); for (const id of ['model', 'save', 'upload']) assert.equal(await p.isVisible('#vs-' + id), false, id); assert.equal(await p.locator('.vs-cut').count(), 0);
  /* quicker than it can follow: the last one counts */
  await p.evaluate(() => { for (const n of [15, 500, 15, 10]) document.querySelector(`[data-vs="size:${n}"]`).click(); }); await count(p, 3); await p.waitForTimeout(400); assert.equal(await picked(p), '10 MB *, 15 MB, 500 MB'); assert.equal((await part(p)).length, 3); assert.equal(await own(p, 'numbers.mp4', 'vide'), 'all of it'); assert.deepEqual(await calm(p), [false, 'false']);
  /* while the parts are saved one after another: the rest of the old ones doesn't follow */
  got.length = 0; await p.click('[data-vs="all"]'); await p.waitForSelector('.vs-part.saved'); await p.click('[data-vs="size:15"]'); await count(p, 2); await p.waitForTimeout(1100); assert.deepEqual(got, ['task_recording_part1of3.mp4']); assert.ok((await part(p)).every((x) => !x.saved)); await p.click('[data-vs="all"]'); await p.waitForFunction(() => !document.querySelector('.vs-part:not(.saved)')); await come(p, got, 3); assert.deepEqual(got.slice(1), ['task_recording_part1of2.mp4', 'task_recording_part2of2.mp4']); await p.done();
});
check('video splitter: another size while it takes a while: the old parts are out of reach, and another recording can be chosen', async () => {
  const p = await splitter('numbers.mp4', { limit: 40000, first: SMALL + 'const C = HC.mp4.check; window.slow = 0; HC.mp4.check = async (...x) => { await new Promise((ok) => setTimeout(ok, window.slow)); return C(...x); };' }), got = []; p.on('download', (d) => got.push(d)); await choose(p, 'task');
  await p.evaluate(() => { window.slow = 1500; }); await p.click('[data-vs="size:15"]'); assert.deepEqual(await calm(p), [true, 'true']); await p.evaluate(() => document.querySelector('.vs-part [download]').click()); await p.waitForFunction(() => /^Getting ready…$/.test(document.querySelector('.vs-verdict').textContent)); assert.equal(await p.isVisible('#vs-save'), false); assert.equal(got.length, 0);
  await p.evaluate(() => HC.go2('proof')); await on(p, 'proof'); await p.evaluate(() => HC.go2('splitter')); await on(p, 'splitter'); assert.equal(await text(p, '.vs-verdict'), 'Getting ready…', 'and after a look at another page'); await count(p, 2);
  await p.click('[data-vs="size:10"]'); await p.click('[data-vs="other"]'); assert.deepEqual(await calm(p), [false, 'false']); await p.evaluate(() => { window.slow = 0; }); await p.setInputFiles('[data-vs-file]', MEDIA('phone.mp4')); await p.waitForSelector(CHIP); const l = await choose(p, 'gpt'); await p.waitForTimeout(1600); assert.deepEqual(await part(p), l, 'nothing of the old one turns up'); assert.deepEqual(await calm(p), [false, 'false']); await p.done();
  /* while a recording is being opened, the size waits */
  const q = await visit('splitter'); await q.evaluate(() => { const O = HC.mp4.open; HC.mp4.open = async (f) => { await new Promise((ok) => setTimeout(ok, 600)); return O(f); }; }); await q.setInputFiles('[data-vs-file]', MEDIA('phone.mp4')); await q.waitForSelector('.vs-drop.busy'); assert.equal(await q.locator('.vs-size button:disabled').count(), 5); await q.waitForSelector('.vs-fits'); assert.equal(await q.locator('.vs-size button:disabled').count(), 0); await q.done();
});
check('video splitter: another size cuts the smaller copy again, without making it a second time, and ends work on the old size', async () => {
  const LOG = 'window.made = []; const W = window.Worker; window.Worker = class extends W { postMessage(m) { window.made.push(m.o.side); super.postMessage(m); } };', chip = (p, c) => p.waitForFunction((c) => (document.querySelector('.vs-verdict .chip') || { textContent: '' }).textContent.includes(c), c);
  /* The original needs four parts at 70 KB, and the smaller copy three. Its size varies a little, so there is room on both sides. */
  const p = await splitter('phone.mp4', { limit: 70000, fewer: 2, first: LOG + 'HC.splitter.sizes = [10, 15, 500]; HC.splitter.unit = 7000; HC.splitter.small.fps = 5;' }), n = (await choose(p, 'gpt')).length; assert.ok(n > 2); await p.click('[data-vs="shrink"]'); await chip(p, '→'); const few = (await part(p)).length, small = () => p.evaluate(() => window.made.filter((x) => x === 1080).length); assert.ok(few < n); assert.equal(await small(), 1);
  await p.click('[data-vs="size:500"]'); await p.waitForSelector('.vs-fits'); assert.equal(await p.isVisible('#vs-save'), false, 'the recording itself is the one to upload'); await p.click('[data-vs="size:10"]'); await count(p, n); await p.click('[data-vs="how:small"]'); await count(p, few); assert.equal(await small(), 1, 'made once'); right({ ...(await numbers(p).catch(() => ({ out: [] }))), out: [], seconds: 0 }, 0);
  await p.click('[data-vs="size:15"]'); await p.waitForFunction(() => /under 15/.test(document.querySelector('.vs-verdict').textContent.replace(/\s/g, ' '))); assert.equal(await small(), 1); await p.done();
  /* A stretch that is being saved again for the old size: the new one ends that. Its pieces come out a little different every
     time, and one full picture alone has up to 30 KB, so the limit is 60 KB here. */
  const q = await splitter('onekey.mp4', { limit: 60000, first: SMALL.replace('4000', '6000'), until: '.vs-work' }); await q.click('[data-vs="size:500"]'); await q.waitForSelector('.vs-fits'); await q.waitForTimeout(1500); assert.equal(await q.locator('.vs-work, .vs-part').count(), 0); assert.equal(await asks(q), false); await q.click('[data-vs="size:10"]'); await chip(q, 'Looks the same'); right(await (async () => { await choose(q, 'task'); return numbers(q); })(), 24); await q.done();
});
check('video splitter: over the limit by a little, the exact copy is offered, and it is the one to upload', async () => {
  assert.equal(fs.statSync(MEDIA('phone.mp4')).size, 158960); const p = await splitter('phone.mp4', { limit: 158866 }), [was] = await choose(p, 'task'); assert.equal(was.name, 'task_recording.mp4'); assert.match(await text(p, '.vs-verdict'), /^Original quality ?Your original is too big, but an exact copy fits in one file/); assert.match(await text(p, '#vs-upload'), /add the file you saved here/);
  for (const [l, never] of [['de', /so hoch, wie|lade sie so/i], ['ko', /그대로 올리/], ['en', /as it is|already fits/i]]) { await talk(p, l); assert.equal(await p.isVisible('.vs-part [download]'), true, l); assert.equal(await p.isVisible('#vs-upload'), true, l); assert.doesNotMatch(await p.evaluate(() => ['vs-rec', 'vs-save', 'vs-upload'].map((i) => document.getElementById(i).innerText).join(' ')), never, l); }
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('.vs-part [download]')]); assert.equal(dl.suggestedFilename(), 'task_recording.mp4'); assert.equal(fs.statSync(await dl.path()).size, 158772); await p.waitForSelector('.vs-part.saved'); await p.done();
});
check('video splitter: another model gets the same files under its own name, not saved yet', async () => {
  const p = await splitter('numbers.mp4', { limit: 40000 }), was = await choose(p, 'task'); await Promise.all([p.waitForEvent('download'), p.click('.vs-part [download]')]); await p.waitForSelector('.vs-part.saved'); assert.deepEqual(await choose(p, 'gpt'), was.map((x) => ({ ...x, name: x.name.replace('task_', 'gpt_') })));
  /* the task type changes on Home: the model is asked for again */
  await p.evaluate(() => HC.go2('home')); await on(p, 'home'); await p.click('[data-pick="three"]'); await on(p, 'task'); await p.evaluate(() => HC.go2('splitter')); await on(p, 'splitter'); assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.vs-models button')].map((b) => [b.textContent.trim(), b.getAttribute('aria-pressed')])), [['Gemini Agent', 'false'], ['Dots', 'false'], ['Muse', 'false']]); assert.equal(await p.isVisible('#vs-save'), false); assert.equal(await p.isVisible('#vs-upload'), false);
  assert.deepEqual(await choose(p, 'gemini-agent'), was.map((x) => ({ ...x, name: x.name.replace('task_', 'gemini-agent_') }))); await p.done();
});
check('video splitter: a slow save never marks another model as saved', async () => {
  const p = await splitter('numbers.mp4', { limit: 40000 }), got = []; p.on('download', (d) => got.push(d.suggestedFilename())); const n = (await choose(p, 'task')).length; await p.click('[data-vs="all"]'); await p.waitForSelector('.vs-part.saved'); await p.click('[data-vs="model:gpt"]'); await p.waitForTimeout(1000); assert.deepEqual(got, [`task_recording_part1of${n}.mp4`]); assert.ok((await part(p)).every((x) => !x.saved && x.name.startsWith('gpt_'))); await p.click('[data-vs="all"]'); await p.waitForFunction(() => !document.querySelector('.vs-part:not(.saved)')); await come(p, got, n + 1); assert.equal(got.length, n + 1); await p.done();
  /* the same in the Claude preview, where Claude asks first and then saves */
  const q = await splitter('phone.mp4', { url: base + 'claude/index.html#splitter', limit: 158866 }); await q.evaluate(() => { window.claude = { use: async () => ({ save: (x) => new Promise((ok) => { window.asked = x.filename; window.yes = ok; }) }) }; }); await choose(q, 'task'); await q.click('.vs-part [data-vs="save:0"]'); await q.waitForFunction(() => window.asked === 'task_recording.mp4');
  await q.click('#vs-model [data-type="three"]'); await q.evaluate(() => window.yes()); await q.waitForTimeout(250); await choose(q, 'dots'); assert.equal((await part(q))[0].saved, false); await q.click('.vs-part [data-vs="save:0"]'); await q.waitForFunction(() => window.asked === 'dots_recording.mp4'); await q.evaluate(() => window.yes()); await q.waitForSelector('.vs-part.saved'); await q.done();
});
/* This browser can't make AAC sound; Chrome on Windows and Mac can. So a stand-in takes its place: a packet for every 1024 values, and
   its first byte says whether there was something loud in them. */
const VOICE = () => { window.AudioEncoder = class { static async isConfigSupported(c) { return { supported: c.codec === 'mp4a.40.2' && c.bitrate > 9e4 }; } constructor(o) { this.o = o; this.state = 'configured'; this.encodeQueueSize = 0; this.at = 0; this.loud = 1; } configure() {}
  give() { this.o.output(new EncodedAudioChunk({ type: 'key', timestamp: 0, data: Uint8Array.of(this.loud, 0, 0, 0) }), { decoderConfig: { description: Uint8Array.of(0x11, 0x88) } }); this.loud = 1; } encode(d) { const a = new Float32Array(d.numberOfFrames); d.copyTo(a, { planeIndex: 0, format: 'f32-planar' }); for (const x of a) { if (Math.abs(x) > 0.05) this.loud = 255; if (++this.at % 1024 === 0) this.give(); } } async flush() { if (this.at % 1024) this.give(); } close() { this.state = 'closed'; } }; };
/* A recording's smaller copy, made in the page by the engine alone. What it is like; when something loud is heard (with VOICE); and which
   number the picture shows at these moments (in seconds): these films show it as 16 fields across the whole picture. */
const copy = (p, file, moments = []) => p.evaluate(async ([b, moments]) => {
  const E = HC.mp4, m = await E.open(new Blob([Uint8Array.from(atob(b), (c) => c.charCodeAt(0))])), o = { ...HC.splitter.small, dense: 1e6, least: 0, lean: 0 }, can = await E.able(m, o), x = await E.shrink(m, o), t = x.tracks[1], beeps = [], seen = [], all = new Uint8Array(await x.file.arrayBuffer()), round = (n) => Math.round(n * 100) / 100;
  if (t) { let last = -9; for (let i = 0; i < t.n; i++) if (all[t.off[i]] === 255) { const at = t.dts[i] / t.scale + t.shift; if (at - last > 0.5) beeps.push(round(at)); last = at; } }
  if (moments.length) { const v = document.createElement('video'), c = document.createElement('canvas'), pen = c.getContext('2d', { willReadFrequently: true }); c.width = 16; c.height = 1; v.muted = true; v.src = URL.createObjectURL(E.split(x, 1)[0].blob); await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error('it can’t be played')); });
    for (const at of moments) { v.currentTime = at; await new Promise((ok) => { v.onseeked = ok; }); await new Promise((ok) => setTimeout(ok, 60)); pen.drawImage(v, 0, v.videoHeight * 0.4, v.videoWidth, v.videoHeight * 0.2, 0, 0, 16, 1); const d = pen.getImageData(0, 0, 16, 1).data; let n = 0; for (let i = 0; i < 16; i++) if (d[i * 4] > 125) n |= 1 << i; seen.push(n); } }
  return { from: m.codec, can: can.ok, was: round(m.end), is: round(x.end), had: m.tracks.length, has: x.tracks.length, sound: t ? String.fromCharCode(...t.stsd.subarray(20, 24)) : '', cuts: E.starts(x).map((s) => Math.round(s.t)), good: await E.check(x, E.split(x, 1)), beeps, seen };
}, [fs.readFileSync(MEDIA(file)).toString('base64'), moments]);
check('video splitter: the sound is made smaller and stays with its picture, and a track with nothing on it goes', async () => {
  /* a beep every two seconds; the recorder wrote no sound at all from 3 to 5, so the one at 4 is missing, and the others are where they were */
  const p = await visit('splitter'); await p.evaluate(VOICE); const r = await copy(p, 'gap.webm'); assert.deepEqual([r.sound, r.good, r.beeps.length], ['mp4a', true, 4]); [0, 2, 6, 8].forEach((t, i) => assert.ok(Math.abs(r.beeps[i] - t) < 0.06, `a beep at ${r.beeps[i]} instead of ${t}`)); assert.ok(Math.abs(r.is - 10) < 0.1, `${r.is} s`);
  /* its silence goes on after the picture ends, and so does the last picture then */
  const q = await copy(p, 'hush.webm'); assert.deepEqual([q.had, q.has, q.is], [2, 1, q.was]); assert.ok(q.is > 9.9); await p.done();
}, 'once');
check('video splitter: a recorder that writes only what changes: no picture that people look at gets lost', async () => {
  /* Two pictures 1/60 of a second apart, then nothing for five seconds: the second one is the one that stays. */
  const p = await visit('splitter'), r = await copy(p, 'paints.mp4', [2, 7, 12, 17]); assert.deepEqual([r.seen, r.good], [[1, 301, 601, 901], true]);
  /* Trimmed while the screen stood still: the picture from before the cut is on screen until second 5. */
  const t = await copy(p, 'trimmed.mp4', [0.02, 4.5]); assert.deepEqual([t.seen, t.good], [[19, 19], true]);
  /* Two pictures in 100 seconds: there are places to cut all the same, because the first one comes again every half minute. */
  const s = await copy(p, 'still.webm'); assert.deepEqual([s.cuts.slice(0, 3), s.good], [[30, 60, 90], true]); await p.done();
}, 'once');
check('video splitter: a smaller copy of what browsers and their extensions record: raw H.264 in a WebM, VP9 in an MP4', async () => {
  const p = await visit('splitter'); for (const [f, codec] of [['raw.webm', 'avc1'], ['vp9.mp4', 'vp09'], ['browser.webm', 'vp09'], ['recorder.mkv', 'avc1'], ['pieces.mp4', 'avc1']]) { const r = await copy(p, f); assert.deepEqual([r.from, r.can, r.good], [codec, true, true], f); assert.ok(Math.abs(r.is - r.was) < 0.1, `${f}: ${r.is} of ${r.was} s`); }
  const [n] = (await copy(p, 'raw.webm', [1])).seen; assert.ok(n > 6 && n < 13, `picture ${n} after a second, ten a second`); await p.done();
}, 'once');
check('video splitter: jumping around in a part shows the right picture, also long after a key frame', async () => {
  const p = await splitter('quiet.webm', { limit: 40000 }); await choose(p, 'gpt'); const r = await p.evaluate(async () => {
    const c = document.createElement('canvas'), pen = c.getContext('2d', { willReadFrequently: true }), out = []; c.width = 16; c.height = 1; let from = 0;
    for (const a of document.querySelectorAll('.vs-part [download]')) {
      const v = document.createElement('video'), f = (await HC.mp4.open(await (await fetch(a.href)).blob())).tracks[0].b; v.muted = true; v.src = a.href; await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error('it can’t be played')); });
      for (const s of [0.52, 0.9, 0.68, 0.31, 0.97]) { v.currentTime = s * f; await new Promise((ok, no) => { v.onseeked = ok; v.onerror = () => no(new Error(`it breaks at ${s * f} s`)); }); const want = Math.floor((from + s * f) * 10 + 0.01); let n = -9; for (let k = 0; k < 40 && Math.abs(n - want) > 1; k++) { if (k) await new Promise((ok) => setTimeout(ok, 25)); pen.drawImage(v, 0, 80, 320, 20, 0, 0, 16, 1); const d = pen.getImageData(0, 0, 16, 1).data; n = 0; for (let i = 0; i < 16; i++) if (d[i * 4] > 125) n |= 1 << i; } out.push([n, want]); }
      from += f;
    }
    return out;
  }); assert.equal(r.length, 10); for (const [is, was] of r) assert.ok(Math.abs(is - was) <= 1, `picture ${is} where ${was} belongs`); await p.done();
});
check('video splitter: a window of an odd size loses a line at the edge, and its words aren’t redrawn', async () => {
  /* odd.webm, 321 × 181 points, shows fine black and white lines, two points wide each. Stretched by one point they'd turn grey in the middle. */
  const p = await visit('splitter'), grey = await p.evaluate(async (b) => {
    const E = HC.mp4, m = await E.open(new Blob([Uint8Array.from(atob(b), (c) => c.charCodeAt(0))])), out = []; for (const o of [E.full(m, 1e6), { ...HC.splitter.small, dense: 1e6, least: 1e6, lean: 0 }]) {
      const x = await E.shrink(m, o), v = document.createElement('video'), c = document.createElement('canvas'), pen = c.getContext('2d', { willReadFrequently: true }); v.muted = true; v.src = URL.createObjectURL(E.split(x, 1)[0].blob); await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error('it can’t be played')); }); v.currentTime = 1; await new Promise((ok) => { v.onseeked = ok; }); await new Promise((ok) => setTimeout(ok, 100)); c.width = v.videoWidth; c.height = v.videoHeight; pen.drawImage(v, 0, 0);
      const d = pen.getImageData(140, 90, 40, 1).data; let dark = 255, light = 0; for (let i = 0; i < 40; i++) { dark = Math.min(dark, d[i * 4]); light = Math.max(light, d[i * 4]); } let mid = 0; for (let i = 0; i < 40; i++) if (d[i * 4] > dark + (light - dark) * 0.3 && d[i * 4] < dark + (light - dark) * 0.7) mid++; out.push([c.width, c.height, light - dark > 180, mid]); }
    return out;
  }, fs.readFileSync(MEDIA('odd.webm')).toString('base64')); assert.deepEqual(grey, [[320, 180, true, 0], [320, 180, true, 0]]);
  /* A file can say that it's shown at half the size of its pictures. What is saved again keeps all of their points, and still says so. */
  const film = fs.readFileSync(MEDIA('onekey.mp4')), at = film.indexOf('tkhd') + 80; assert.deepEqual([film.readUInt32BE(at), film.readUInt32BE(at + 4)], [320 << 16, 180 << 16]); film.writeUInt32BE(160 << 16, at); film.writeUInt32BE(90 << 16, at + 4);
  assert.deepEqual(await p.evaluate(async (b) => { const E = HC.mp4, m = await E.open(new Blob([Uint8Array.from(atob(b), (c) => c.charCodeAt(0))])), out = []; for (const o of [E.full(m, 1e6), { ...HC.splitter.small, dense: 1e6 }, { ...HC.splitter.small, side: 90, dense: 1e6 }]) { const x = await E.shrink(m, o), t = x.tracks[0].stsd, d = new DataView(t.buffer, t.byteOffset); out.push([m.w, m.h, x.w, x.h, d.getUint16(48), d.getUint16(50)]); } return out; }, film.toString('base64')), [[160, 90, 160, 90, 320, 180], [160, 90, 160, 90, 320, 180], [160, 90, 80, 45, 160, 90]]); await p.done();
}, 'once');
/* The real worker, but its result waits until go() is called. */
const HOLD = 'const W = window.Worker; window.Worker = class { constructor(u) { this.w = new W(u); this.w.onmessage = (e) => { if (e.data.done) window.go = () => this.onmessage(e); else this.onmessage(e); }; } postMessage(x) { this.w.postMessage(x); } terminate() { this.w.terminate(); } }; window.free = () => { window.Worker = W; };';
check('video splitter: it can be stopped and started again, and works on while another page is open', async () => {
  const p = await splitter('onekey.mp4', { limit: 60000, first: HOLD, until: '.vs-work' }); await p.waitForFunction(() => window.go); assert.match(await text(p, '.vs-work'), /\d+% · |Getting ready.*Leave this page open/); assert.deepEqual([await p.getAttribute('.vs-bar', 'role'), await p.getAttribute('.vs-bar', 'aria-label')], ['progressbar', 'Cutting it']); assert.equal(await asks(p), true); await p.click('[data-vs="model:task"]'); assert.equal(await p.locator('.vs-work').count(), 1, 'choosing the model doesn’t disturb it'); assert.equal(await p.isVisible('#vs-save'), false);
  await p.click('[data-vs="stop"]'); assert.match(await text(p, '.vs-verdict'), /Stopped\. No parts were made/); assert.equal(await asks(p), false); await p.evaluate(() => { const old = window.go; delete window.go; old(); }); await p.waitForTimeout(200); assert.equal(await p.locator('.vs-part').count(), 0, 'what comes too late is not wanted any more');
  await p.click('[data-vs="cut"]'); await p.waitForFunction(() => window.go); await p.evaluate(() => HC.go2('proof')); await on(p, 'proof'); assert.equal(await p.locator('.vs-ready').count(), 0); await p.evaluate(() => window.go()); await p.waitForSelector('.vs-ready'); assert.match(await text(p, '.vs-ready'), /Your recording is ready/); await p.click('.vs-ready'); await on(p, 'splitter'); await p.waitForSelector('.vs-part'); assert.equal(await p.locator('.vs-ready').count(), 0); await p.done();
  /* the smaller copy, too: the parts in the recording's own quality stay on offer all the time */
  const q = await splitter('phone.mp4', { limit: 60000, fewer: 2, first: HOLD + 'HC.splitter.small.fps = 5;' }), l = await choose(q, 'task'); await q.click('[data-vs="shrink"]'); await q.waitForFunction(() => window.go); assert.equal(await q.getAttribute('.vs-bar', 'aria-label'), 'Making it smaller'); assert.deepEqual(await part(q), l); await q.click('[data-vs="stop"]'); assert.match(await text(q, '.vs-verdict'), /^Original quality.*Make fewer parts$/); assert.deepEqual(await part(q), l);
  await q.evaluate(() => { delete window.go; }); await q.click('[data-vs="shrink"]'); await q.waitForFunction(() => window.go); await q.evaluate(() => window.go()); await q.waitForFunction(() => /→/.test(document.querySelector('.vs-verdict .chip').textContent)); await q.done();
});
check('video splitter: where something isn’t possible, it says what helps, and nobody is stuck', async () => {
  const NO = 'HC.mp4.able = async () => ({ ok: false, why: "tools" });', FAIL = 'const W = window.Worker; window.Worker = class { constructor() { setTimeout(() => this.onmessage({ data: { ready: true } })); } postMessage() { setTimeout(() => this.onmessage({ data: { fail: "stuck" } }), 30); } terminate() {} }; window.free = () => { window.Worker = W; };', note = '.vs-verdict .note', done = (p, c) => p.waitForFunction((c) => (document.querySelector('.vs-verdict .chip') || { textContent: '' }).textContent.includes(c), c);
  /* a browser that can't make video cuts all the same; only a smaller copy isn't on offer */
  const a = await splitter('numbers.mp4', { limit: 40000, fewer: 2, first: NO }); assert.equal(await text(a, '.vs-verdict'), 'Original quality3 parts, each under 10 MB. Same picture, same sound.'); await a.done();
  /* but not where there's no place to cut */
  const b = await splitter('onekey.mp4', { limit: 60000, first: NO, until: note }); assert.match(await text(b, note), /This browser can’t cut it into parts this small.*Choose bigger parts.*Chrome or Edge/); assert.equal(await b.isVisible('#vs-model'), false); assert.equal(await b.locator('.vs-verdict [data-vs]').count(), 0); await b.done();
  /* saving again in full doesn't work here, or the parts don't pass the check: the smaller copy still does */
  for (const [file, first] of [['onekey.mp4', 'const A = HC.mp4.able; HC.mp4.able = async (m, o) => (o.rate ? { ok: false, why: "picture" } : A(m, o));'], ['numbers.mp4', 'const C = HC.mp4.check; let n = 0; HC.mp4.check = async (...x) => (n++ ? C(...x) : false);']]) { const c = await splitter(file, { limit: 60000, first, until: note }); assert.match(await text(c, '.vs-verdict'), /can’t be cut exactly as it is.*Choose bigger parts\..*Make it smaller$/); await c.click('[data-vs="shrink"]'); await done(c, '→'); assert.equal(await c.locator('[data-vs="how:same"]').count(), 0); await choose(c, 'gpt'); right(await numbers(c), file === 'onekey.mp4' ? 24 : 75); await c.done(); }
  /* it breaks off: once more, or the other way */
  const d = await splitter('onekey.mp4', { limit: 60000, first: FAIL, until: note + '.no' }); assert.match(await text(d, '.vs-verdict'), /stopped before the end.*Try again.*Make it smaller$/); await d.evaluate(() => window.free()); await d.click('[data-vs="cut"]'); await done(d, 'Looks the same'); await d.done();
  const e = await splitter('phone.mp4', { limit: 60000, fewer: 2, first: FAIL + 'HC.splitter.small.fps = 5;' }); await e.click('[data-vs="shrink"]'); await e.waitForSelector(note + '.no'); assert.match(await text(e, '.vs-verdict'), /^Original quality4 parts.*stopped before the end.*Try again$/); assert.equal((await choose(e, 'task')).length, 4, 'the parts are still there'); await e.evaluate(() => window.free()); await e.click('[data-vs="shrink"]'); await done(e, '→'); await e.done();
});

/* ---------- the walkthrough ---------- */
check('clips: under the ones with another model it says that this is only for the demo', async () => {
  const p = await visit('task/agent', { lang: 'de' }); await p.click('[data-watch="setup"]'); await p.waitForSelector('.vid[data-clip="setup"] figcaption'); assert.match(await p.textContent('.vid[data-clip="setup"] figcaption'), /Nur für diese Demo.*nie.*erlaubter Ersatz/); await p.evaluate(() => HC.go2('task/identity')); await p.waitForSelector('[data-watch="selection"]'); await p.click('[data-watch="selection"]'); assert.match(await p.textContent('.vid[data-clip="selection"] figcaption'), /Nur für diese Demo/); await p.done();
  const q = await visit('videos/setup'); assert.match(await q.textContent('.pl-v figcaption'), /never an allowed substitute/); assert.match(await q.textContent('.vset .note'), /only for the demo/); await q.done();
});
check('the drawn conversation shows Neon and Task on', async () => {
  const p = await visit('home'); assert.deepEqual(await p.evaluate(() => { const d = document.createElement('div'); d.innerHTML = HC.mock('chat', {}); return [d.querySelector('.gm-model').textContent.trim(), [...d.querySelectorAll('.gm-mode .on')].map((x) => x.textContent.trim())]; }), ['Neon', ['Task']]); await p.done();
}, 'once');

/* ---------- the other two versions ---------- */
check('one-file version: opened from a folder, with pictures and videos', async () => {
  const p = await visit('', { url: 'file://' + path.join(DIST, 'honeycomb-hub.html') + '?lang=de#videos' }); assert.equal(await p.locator('.vs-set').count(), 0, 'only the new walkthrough is inside'); assert.equal(await p.locator('.pl-l li').count(), 15); await p.click('[data-play]'); await p.waitForFunction(() => document.querySelector('.pl-v video').currentTime > 0.2, null, { timeout: 15000 }); await go(p, 'videos/first'); assert.equal(await p.locator('.pl-l li').count(), 15, 'an old link still opens the videos'); await p.evaluate(() => HC.go2('task/identity')); await p.waitForFunction(() => { const i = document.querySelector('.shot img'); return i && i.complete && i.naturalWidth > 500; }); await p.done();
});
check('Claude preview: it plays the videos and makes no request to anywhere, online or offline', async () => {
  const p = await visit('', { url: base + 'claude/index.html#proof' }); await p.evaluate(() => { window.tried = []; const f = window.fetch; window.fetch = (...a) => { window.tried.push(String(a[0])); return f(...a); }; navigator.sendBeacon = (u) => { window.tried.push(String(u)); return true; }; const o = XMLHttpRequest.prototype.open; XMLHttpRequest.prototype.open = function (...a) { window.tried.push(String(a[1])); return o.apply(this, a); }; HC.go2('videos'); });
  await p.click('[data-play]'); await p.waitForFunction(() => document.querySelector('.pl-v video').currentTime > 0.2, null, { timeout: 8000 });
  for (const offline of [false, true]) { await p.context().setOffline(offline); for (const r of ['help', 'updates', 'task', 'proof']) await go(p, r); } await p.waitForTimeout(150); assert.deepEqual(await p.evaluate(() => window.tried), []); assert.deepEqual(p.out, []); assert.deepEqual(p.log, []); await p.done();
});
check('without saved data allowed, the hub still works', async () => {
  const ctx = await browser.newContext(); await ctx.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); }); const p = await ctx.newPage(), errs = []; p.on('pageerror', (e) => errs.push(e.message)); await p.goto(base + '#checklist'); if (await p.evaluate(() => HC.notice.on)) await p.click('.nt footer [data-x]'); await p.click('.cks label'); await p.evaluate(() => HC.go2('task')); await p.click('.st-nav .pri'); assert.equal(await p.textContent('.st-n'), 'Step 2 of 12'); assert.deepEqual(errs, []); await ctx.close();
}, 'once');

(async () => {
  if (!fs.existsSync(path.join(DIST, 'index.html'))) { console.error('Run npm run build first.'); process.exit(1); }
  await new Promise((ok) => srv.listen(0, ok)); base = `http://localhost:${srv.address().port}/`; browser = await chromium.launch(); const t0 = Date.now(), todo = jobs.slice();
  const one = async () => { for (let j; (j = todo.shift());) { const t = Date.now(); try { await Promise.race([j[1](), new Promise((_, no) => setTimeout(no, 50000, new Error('took longer than 50 s')))]); passed++; console.log(`ok   ${j[0]} (${((Date.now() - t) / 1000).toFixed(1)} s)`); } catch (e) { fails.push(j[0]); console.log(`FAIL ${j[0]}\n     ${String(e.message).split('\n').slice(0, 40).join('\n     ')}`); } } };
  await Promise.all(Array.from({ length: 5 }, one)); await browser.close(); srv.close();
  console.log(`\n${passed} passed, ${fails.length} failed, ${((Date.now() - t0) / 1000).toFixed(0)} s`); process.exit(fails.length ? 1 : 0);
})();
