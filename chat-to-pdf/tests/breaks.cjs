/* Chat to PDF · tests the tests: puts one deliberate mistake at a time into the exporter. The named test has to notice it. node tests/breaks.cjs [part of a mistake's name] */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), src = fs.readFileSync(path.join(__dirname, '../src/engine.js'), 'utf8') + fs.readFileSync(path.join(__dirname, '../src/panel.js'), 'utf8');
const LIST = [
  ['the words are not compared', "if (squash(a.text) !== squash(b.text)) add('words'", "if (false) add('words'", 'a mistake in the first copy'],
  ['pictures, links and fields are not compared', "for (const k of LISTS) if (a[k].join('\\n') !== b[k].join('\\n'))", 'for (const k of LISTS) if (false)', 'the check finds: (pics|links|fields)'],
  ['tables, formulas and code are not counted', 'for (const k of COUNTS) if (a[k] !== b[k])', 'for (const k of COUNTS) if (false)', 'the check finds: (rows|maths|code)'],
  ['no second attempt', 'const tries = opts.tries || PACE.length', 'const tries = 1', 'a mistake in the first copy'],
  ['no waiting', 'function pending(turn, site, given, ctx) {', 'function pending(turn, site, given, ctx) { return null;', 'it waits for'],
  ['no second look', 'for (let round = 0; round < 6; round++) {', 'for (let round = 0; round < 0; round++) {', 'the second look'],
  ['the language above code is left out', 'filter((e) => !word(visible(e)) && ', 'filter((e) => ', 'nothing small gets lost'],
  ['ticked boxes are left out', '!e.matches(TICK) && ', '', 'nothing small gets lost'],
  ['headings stay alone at the end of a page', 'while (k > 0 && (lead(l[k - 1]) || hollow(l[k - 1]))) k--;', '', 'headings and labels'],
  ['no room at the end of a page', 'limit = pages * H - pad;', 'limit = pages * H;', 'page breaks'],
  ['columns change their width when a cell is cut', 'if (held.has(e)) return; held.add(e);', 'return;', 'random chats'],
  ['cells jump', "c.style.setProperty('vertical-align', 'top', 'important')", "c.style.setProperty('--x', 'top')", 'random chats'],
  ['space between cards is left to the printer', "loosen(e.parentElement, nodes, prev ? prev.bottom : -1);", '', 'random chats'],
  ['the end of a page falls into the padding of a box', 'clear(base, pages * H);', '', 'every line of the PDF'],
  ['wide tables are not made smaller', "if (e.querySelector('table')) { e.style.setProperty('zoom'", "if (e.querySelector('table')) { e.style.setProperty('--x'", 'a long question'],
  ['dark rules stay', "'(max-width: 0px)')", "'(min-width: 0px)')", 'dark pages'],
  ['small apps load again', 'parent.moveBefore && parent.isConnected && node.isConnected ?', 'false ?', 'a small app is moved'],
  ['the end of a long list is missed', 'if (idle > 2) break;', 'break;', 'an endless list'],
  ['the page holds on to its end', "turns[0].dispatchEvent(new root.WheelEvent('wheel'", "new Image().dispatchEvent(new root.WheelEvent('wheel'", 'a page that pulls back'],
  ['a photo that is missing is not mentioned', "if (x.failed) problems.push(", 'if (false) problems.push(', 'a photo the site'],
  ['the task ID is guessed', "return ids.size === 1 ? [...ids][0] : '';", "return [...ids][0] || '';", 'the file name'],
  ['it saves without an ID', 'if (!P.clean(input.value)) {', 'if (false) {', 'the window: asks'],
  ['the buttons scroll out of sight', 'position: sticky; bottom: 0; margin', 'margin', 'the buttons of the window'],
  ['answers are copied while they are still blank', 'const hollowed = (turn, site, given, ctx) => $$(site.blank, turn)', 'const hollowed = (turn, site, given, ctx) => []', 'signed in: it waits until'],
  ['the window doesn’t become taller', 'if (h < need + 1500 && !open && follows < 3) {', 'if (false) {', 'signed in: the whole chat'],
  ['a long question pushes messages out', "await unroll(site, want, ctx); /* a long question that was folded", '/* a long question that was folded', 'signed in: a long question'],
  ['nobody goes past the code', 'if (there.length) await pass(', 'if (false) await pass(', 'signed in: it waits until'],
  ['a missing message is not reported', "bad.push({ turn: i + 1, what: 'missing',", "[].push({ turn: i + 1, what: 'missing',", 'signed in: the chat as plain data'],
  ['missing words are not reported', "if (gone.length) bad.push({ turn: i + 1, what: 'source'", "if (false) bad.push({ turn: i + 1, what: 'source'", 'signed in: the chat as plain data'],
  ['it claims to have compared', 'if (!have.size) return null;', 'if (!have.size) return bad;', 'no numbers on the page'],
  ['older messages are forgotten', 'ctx.short = !!older(site, box);', '', 'not shared'],
  ['a short chat takes another path', "const own = e.closest('[data-app-action-timeline-scroll]'); if (own) return own;", '', 'don’t even fill the window'],
  ['nobody clicks Retry', 'pressed = paged; clicks++; more.click();', 'pressed = paged; clicks++;', 'not shared'],
  ['small apps stay grey', 'if (site.tall && deaf(site).length) await renew(site);', '', 'small apps that were open'],
  ['ChatGPT stays dark', 'if (gloomy()) await sunrise(site);', '', 'in the dark'],
  ['ChatGPT stays light', 'undo.push(() => { delete doc.cookie; look(); });', '', 'in the dark'],
  ['a translated page counts as the original', "if (foreign) problems.push({ turn: 0, what: 'translated', page: '', copy: '' }); else if (want)", 'if (want)', 'translating'],
  ['it goes on in a hidden tab', [['if (doc.hidden) gone = gone || Date.now(); else', 'if (doc.hidden) gone = 0; else'], ['while (doc.hidden) {', 'while (false) {']], null, 'another tab'],
  ['it goes on after the window was closed', '[...quit].forEach((f) => f()); quit.clear(); await last;', '', 'closed in the middle'],
  ['the space around a formula shrinks', "if (s.display === 'block') set('display', 'flow-root'); /* otherwise", '/* otherwise', 'in a box that can be scrolled'],
  ['a late font is not waited for', "|| (doc.fonts && doc.fonts.status === 'loading')", '', 'arrives late'],
  ['small labels are opened, too', 'o.closest(ASKED) && o.clientWidth > 150 &&', 'o.closest(ASKED) &&', 'its small card stays'],
  ['an answer is copied while it is still being written', 'if ($$(site.live).some(shown)) {', 'if (false) {', 'still being written'],
  ['what goes on afterwards is not noticed', 'if (r.unit.isConnected && r.unit.textContent.length > r.length + 2) late.push(i + 1);', '', 'still being written'],
  ['the window grows for ever', '&& !open && follows < 3) {', '&& !open) {', 'never stands still'],
  ['charts are cut in two', "'img, canvas, video, iframe, object, embed, svg', e).some(", "'nothing-like-this', e).some(", 'chart'],
  ['the space around a page break changes', 'e.parentNode.insertBefore(g, e); keep(); }', 'e.parentNode.insertBefore(g, e); }', 'page ends between paragraphs'],
  ['code loses its indentation at a page break', 'const [node, at] = indent(l);', 'const [node, at] = [l.node, l.at];', 'code'],
  ['places are not compared', "if (off) problems.push({ turn: i + 1, what: 'place'", "if (false) problems.push({ turn: i + 1, what: 'place'", 'the check finds: place'],
  ['the page is not cleaned up', "base.remove(); doc.documentElement.removeAttribute('data-cp');", 'base.remove();', 'the window: asks']
];
(async () => {
  for (const [n, a] of LIST) if ((Array.isArray(a) ? a.map((x) => x[0]) : [a]).some((x) => src.split(x).length !== 2)) { console.log(`can’t be put in: ${n}`); process.exit(1); }
  /* First without any mistake: if the tests fail anyway, a failure says nothing. */
  const only = process.argv[2] && new RegExp(process.argv[2], 'i'), fine = only || await new Promise((ok) => { let out = ''; const c = spawn(process.execPath, [path.join(__dirname, 'run.cjs')], { env: { ...process.env, QUIET: '1' } }); c.stdout.on('data', (d) => { out += d; }); c.on('close', (code) => { console.log(`without a mistake: ${out.trim()}`); ok(code === 0); }); }); if (!fine) process.exit(1);
  const todo = LIST.filter((x) => !only || only.test(x[0])), all = todo.length, missed = []; let k = 0; const one = ([n, a, b, t]) => new Promise((ok) => { const c = spawn(process.execPath, [path.join(__dirname, 'run.cjs'), t], { env: { ...process.env, QUIET: '1', BREAK: JSON.stringify(Array.isArray(a) ? a : [a, b]) } }); let out = ''; c.stdout.on('data', (d) => { out += d; }); c.on('close', (code) => { if (code === 1 && /FAIL/.test(out)) k++; else missed.push(n); ok(); }); });
  await Promise.all([1, 2, 3, 4].map(async () => { while (todo.length) await one(todo.shift()); })); console.log(`${k} of ${all} deliberate mistakes were noticed`); if (missed.length) console.log('not noticed: ' + missed.join(', ')); process.exit(missed.length ? 1 : 0);
})();
