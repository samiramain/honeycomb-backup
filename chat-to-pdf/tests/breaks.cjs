/* Chat to PDF · tests the tests: puts one deliberate mistake at a time into the exporter. The named test has to notice it. node tests/breaks.cjs */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), src = fs.readFileSync(path.join(__dirname, '../src/engine.js'), 'utf8') + fs.readFileSync(path.join(__dirname, '../src/panel.js'), 'utf8');
const LIST = [
  ['the words are not compared', "if (squash(a.text) !== squash(b.text)) add('words'", "if (false) add('words'", 'a mistake in the first copy'],
  ['pictures, links and fields are not compared', "for (const k of LISTS) if (a[k].join('\\n') !== b[k].join('\\n'))", 'for (const k of LISTS) if (false)', 'the check finds: (pics|links|fields)'],
  ['tables, formulas and code are not counted', 'for (const k of COUNTS) if (a[k] !== b[k])', 'for (const k of COUNTS) if (false)', 'the check finds: (rows|maths|code)'],
  ['no second attempt', 'const tries = opts.tries || PACE.length', 'const tries = 1', 'a mistake in the first copy'],
  ['no waiting', 'function pending(turn, site, given) {', 'function pending(turn, site, given) { return null;', 'it waits for'],
  ['no second look', 'for (let round = 0; round < 6; round++) {', 'for (let round = 0; round < 0; round++) {', 'it waits for'],
  ['the language above code is left out', 'filter((e) => !word(visible(e)) && ', 'filter((e) => ', 'nothing small gets lost'],
  ['ticked boxes are left out', '!e.matches(TICK) && ', '', 'nothing small gets lost'],
  ['headings stay alone at the end of a page', 'while (k > 0 && lead(l[k - 1])) k--;', '', 'headings and labels'],
  ['no room at the end of a page', 'limit = pages * H - pad;', 'limit = pages * H;', 'page breaks'],
  ['columns change their width when a cell is cut', 'if (held.has(e)) return; held.add(e);', 'return;', 'random chats'],
  ['cells jump', "c.style.setProperty('vertical-align', 'top', 'important')", "c.style.setProperty('--x', 'top')", 'random chats'],
  ['space between cards is left to the printer', "loosen(e.parentElement, nodes, prev ? prev.bottom : -1);", '', 'random chats'],
  ['the end of a page falls into the padding of a box', 'clear(base, pages * H);', '', 'every line of the PDF'],
  ['wide tables are not made smaller', "if (e.querySelector('table')) { e.style.setProperty('zoom'", "if (e.querySelector('table')) { e.style.setProperty('--x'", 'a long question'],
  ['dark rules stay', "'(max-width: 0px)')", "'(min-width: 0px)')", 'dark pages'],
  ['small apps load again', 'parent.moveBefore && parent.isConnected && node.isConnected ?', 'false ?', 'a small app is moved'],
  ['the end of a long list is missed', 'if (idle++ > 4) break;', 'break;', 'an endless list'],
  ['the page holds on to its end', "turns[0].dispatchEvent(new root.WheelEvent('wheel'", "new Image().dispatchEvent(new root.WheelEvent('wheel'", 'a page that pulls back'],
  ['a photo that is missing is not mentioned', "if (x.failed) problems.push(", 'if (false) problems.push(', 'a photo the site'],
  ['the task ID is guessed', "return ids.size === 1 ? [...ids][0] : '';", "return [...ids][0] || '';", 'the file name'],
  ['it saves without an ID', 'if (!P.clean(input.value)) {', 'if (false) {', 'the window: asks'],
  ['the buttons scroll out of sight', 'position: sticky; bottom: 0; margin', 'margin', 'the buttons of the window'],
  ['the page is not cleaned up', "base.remove(); doc.documentElement.removeAttribute('data-cp');", 'base.remove();', 'the window: asks']
];
(async () => {
  for (const [n, a] of LIST) if (src.split(a).length !== 2) { console.log(`can’t be put in: ${n}`); process.exit(1); }
  const todo = LIST.slice(), missed = []; let k = 0; const one = ([n, a, b, t]) => new Promise((ok) => { const c = spawn(process.execPath, [path.join(__dirname, 'run.cjs'), t], { env: { ...process.env, QUIET: '1', BREAK: JSON.stringify([a, b]) } }); let out = ''; c.stdout.on('data', (d) => { out += d; }); c.on('close', (code) => { if (code === 1 && /FAIL/.test(out)) k++; else missed.push(n); ok(); }); });
  await Promise.all([1, 2, 3, 4].map(async () => { while (todo.length) await one(todo.shift()); })); console.log(`${k} of ${LIST.length} deliberate mistakes were noticed`); if (missed.length) console.log('not noticed: ' + missed.join(', ')); process.exit(missed.length ? 1 : 0);
})();
