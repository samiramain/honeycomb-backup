#!/usr/bin/env node
/* Chat to PDF · from the command line: a share link and a task ID go in, TASK_ID_GPT.pdf or TASK_ID_GEMINI.pdf comes out.

     node export.mjs <share link> --id <task ID> [--out <folder>] [--long] [--html] [--lang de] [--show]
     node export.mjs --list links.csv [--out <folder>]          one line per chat: task ID, share link

   --long  one long page instead of A4 pages      --html  also the same as one HTML file      --lang  language of the page's own labels
   --show  see the browser at work

   It opens the link like a visitor without an account, so no name, no side menu and no other chat can get in. The finished PDF is read
   back and compared with the page, word by word, small apps inside the answers included. If a word is missing or was added, it is made
   again, up to three times, and in the end it says exactly what differs. */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readPdf, difference, moved } from './src/words.mjs';

const HERE = dirname(fileURLToPath(import.meta.url)), require = createRequire(import.meta.url), { chromium } = require('playwright');
const ENGINE = readFileSync(join(HERE, 'src/engine.js'), 'utf8'), HTML = readFileSync(join(HERE, 'src/html.js'), 'utf8');
export const SITES = [['GPT', /^https:\/\/(chatgpt\.com|chat\.openai\.com)\//], ['GEMINI', /^https:\/\/(gemini\.google\.com|share\.gemini\.google|g\.co\/gemini)\//]];
export const siteOf = (url) => (SITES.find(([, r]) => r.test(url)) || [''])[0];
export const WHAT = { words: 'words', pics: 'pictures', drawn: 'drawings', tables: 'tables', rows: 'table rows', cells: 'table cells', links: 'links', maths: 'formulas', frames: 'small apps', sizes: 'size of a small app', code: 'code blocks', fields: 'input fields', broken: 'pictures that did not load', photo: 'photos the site could not load', busy: 'still loading', older: 'the beginning of the chat did not load', translated: 'the page is translated', side: 'words beside the page', edge: 'words in the margin', moved: 'words in a different place in the PDF', browser: 'small apps need Chrome or Edge', missing: 'missing message', source: 'in ChatGPT’s data, but not on the page', order: 'wrong order', place: 'not in the same place' };

/* The real Chrome engine. The slim test version of Chromium leaves small apps out of a PDF. */
export async function launch(show) {
  let last; for (const o of [{ channel: 'chromium' }, { channel: 'chrome' }, { channel: 'msedge' }]) { try { return await chromium.launch({ headless: !show, ...o }); } catch (e) { last = e; } }
  throw new Error('No Chrome found. Run: npx playwright install chromium (' + last.message.split('\n')[0] + ')');
}
const family = (f) => [f, ...f.childFrames().flatMap(family)];

export async function exportChat(browser, { url, id = '', out = '.', long = false, html = false, lang = 'en-US', log = () => {}, prepare = null, engine = ENGINE }) {
  const site = siteOf(url); if (!site) throw new Error('This is no link of ChatGPT or Gemini: ' + url);
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light', locale: lang }); /* not with a finer screen: small apps would lay themselves out at half their width */ if (prepare) await prepare(context); const page = await context.newPage();
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }); await page.evaluate(engine); let last = null;
    for (let time = 0; time < 3; time++) {
      if (time) log(`not the same yet, once more (${time + 1} of 3)`);
      const r = await page.evaluate(async ([site, pages, from, wait]) => { try { const s = await ChatPDF.build({ site, pages, from, wait }); return { ok: s.ok, problems: s.problems, total: s.total, width: s.width, height: s.height, pages: s.pages, words: s.words, extra: s.extra, apps: s.apps, found: ChatPDF.findId() }; } catch (e) { return { error: e.message }; } }, [site, long ? 'long' : 'a4', time, 45000]);
      if (r.error) throw new Error(r.error === 'no-chat' ? 'No chat on this page. Is the link still shared?' : r.error);
      /* Small apps stand in frames of their own. Those of ChatGPT tell their words themselves; the others are read here, and asked to print their colours. */
      const drawn = await page.evaluate(() => ChatPDF.drawn.toString()); for (const [i, h] of (await page.$$('[data-cp-root] iframe')).entries()) { if (r.apps[i]) { r.words += '\n' + r.apps[i].words; r.extra += '\n' + r.apps[i].extra; continue; } const f = await h.contentFrame(); if (f) for (const x of family(f)) { try { await x.evaluate(() => document.documentElement.style.setProperty('print-color-adjust', 'exact', 'important')); const w = await x.evaluate(`(${drawn})(document.body)`); r.words += '\n' + w.words; r.extra += '\n' + w.extra; } catch (e) { log('a small app could not be read: ' + e.message.split('\n')[0]); } } }
      /* A drawing (SVG) keeps its words as words in a PDF. They belong to the picture. */
      for (const u of await page.evaluate(() => [...new Set([...document.querySelectorAll('[data-cp-root] img')].map((i) => i.currentSrc || i.src))].filter((s) => /^data:image\/svg|\.svg(\?|#|$)/i.test(s)))) { try { r.extra += '\n' + (u.startsWith('data:') ? decodeURIComponent(/;base64,/.test(u) ? escape(Buffer.from(u.split(';base64,')[1], 'base64').toString('latin1')) : u.slice(u.indexOf(',') + 1)) : await (await context.request.get(u)).text()).replace(/<style[\s\S]*?<\/style>|<[^>]+>/g, ' ').replace(/&amp;/g, '&'); } catch (e) { /* its words will be named then */ } }
      const task = id || r.found, name = await page.evaluate(([i, s]) => ChatPDF.name(i, s), [task, site]), file = join(resolve(out), `${name}.pdf`); mkdirSync(resolve(out), { recursive: true });
      await page.evaluate((n) => { document.title = n; }, name); await page.pdf({ path: file, preferCSSPageSize: true, printBackground: true, tagged: true });
      const pdf = await readPdf(file), d = difference(r.words, pdf.text, r.extra), off = moved(await page.evaluate(() => ChatPDF.places()), pdf.pages);
      if (off.length) { r.ok = false; if (!r.problems.some((p) => p.what === 'moved')) r.problems.push({ turn: 0, what: 'moved', page: off.slice(0, 6).map((x) => x[5]).join(' '), copy: `${off.length} on page ${[...new Set(off.map((x) => x[0] + 1))].slice(0, 8).join(', ')}` }); }
      last = { site, name, file, time: time + 1, ...r, missing: d.missing, added: d.added, same: r.ok && !d.missing.length && !d.added.length };
      if (last.same || (r.problems.length && r.problems.every((p) => /^(photo|broken|side|edge|moved|place|older|translated)$/.test(p.what)) && time)) break;
    }
    if (html) { await page.evaluate(HTML); await page.exposeFunction('CP_GET', async (u) => { const a = await context.request.get(u); if (!a.ok()) throw new Error(String(a.status())); return `data:${(a.headers()['content-type'] || 'application/octet-stream').split(';')[0]};base64,${(await a.body()).toString('base64')}`; }); const cards = []; for (const h of await page.$$('[data-cp-root] iframe')) { const f = await h.contentFrame(), l = f ? family(f) : []; cards.push(l.length ? await l[l.length - 1].evaluate(HTML_OF_FRAME) : ''); } last.html = last.file.replace(/\.pdf$/, '.html'); writeFileSync(last.html, await page.evaluate((c) => ChatHTML.make(c), cards)); }
    return last;
  } finally { await context.close(); }
}
/* A small app as it stands: its styles and its content, without its program. */
function HTML_OF_FRAME() {
  let css = ''; for (const s of [...document.styleSheets, ...document.adoptedStyleSheets]) { const own = s.ownerNode && s.ownerNode.localName === 'style' && s.ownerNode.textContent; try { css += (/\S/.test(own || '') ? own : [...s.cssRules].map((r) => r.cssText).join('\n')) + '\n'; } catch (e) { /* can't be read */ } }
  const twin = document.documentElement.cloneNode(true), a = [...document.documentElement.querySelectorAll('input, textarea, select')], b = [...twin.querySelectorAll('input, textarea, select')]; a.forEach((x, i) => { if (x.localName === 'select') [...b[i].options].forEach((o, k) => o.toggleAttribute('selected', x.options[k].selected)); else if (x.localName === 'textarea') b[i].textContent = x.value; else { b[i].setAttribute('value', x.value); b[i].toggleAttribute('checked', x.checked); } });
  twin.querySelectorAll('script, style, link, meta, base, noscript').forEach((e) => e.remove()); twin.querySelectorAll('*').forEach((e) => { for (const x of [...e.attributes]) if (/^on/.test(x.name)) e.removeAttribute(x.name); }); const head = twin.querySelector('head') || twin.insertBefore(document.createElement('head'), twin.firstChild), st = document.createElement('style'); st.textContent = css.replace(/<\/style/gi, '<\\/style'); head.appendChild(st); return '<!DOCTYPE html>' + twin.outerHTML;
}

/* ---------- called as a command ---------- */
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), flag = (n) => { const i = args.indexOf('--' + n); if (i < 0) return false; args.splice(i, 1); return true; }, value = (n) => { const i = args.indexOf('--' + n); return i < 0 ? '' : args.splice(i, 2)[1] || ''; };
  const long = flag('long'), html = flag('html'), show = flag('show'), out = value('out') || '.', lang = value('lang') || 'en-US', id = value('id'), list = value('list');
  const jobs = list ? readFileSync(list, 'utf8').split(/\r?\n/).map((l) => l.split(/[,;\t]/).map((x) => x.trim().replace(/^"|"$/g, ''))).map((c) => ({ url: c.find((x) => /^https?:/.test(x)), id: c.find((x) => x && !/^https?:/.test(x)) || '' })).filter((j) => j.url) : args[0] ? [{ id, url: args[0] }] : [];
  if (!jobs.length) { console.log('node export.mjs <share link> --id <task ID> [--out folder] [--long] [--html]\nnode export.mjs --list links.csv [--out folder]'); process.exit(1); }
  const browser = await launch(show); let bad = 0;
  for (const j of jobs) {
    try {
      const r = await exportChat(browser, { ...j, out, long, html, lang, log: (t) => console.log('  ' + t) }), t = r.total; if (!r.same) bad++;
      console.log(`${r.same ? 'same ' : 'CHECK'} ${r.name}.pdf  ${[[t.messages, 'messages'], [t.words, 'words'], [t.pics, 'pictures'], [t.tables, 'tables'], [t.maths, 'formulas'], [t.code, 'code blocks'], [t.frames, 'small apps'], [r.pages, 'pages']].filter(([n]) => n).map((x) => x.join(' ')).join(', ')}`);
      if (!r.same) { r.problems.slice(0, 8).forEach((p) => console.log(`  message ${p.turn || '-'}: ${WHAT[p.what] || p.what} | page: ${p.page === '\u25a1' ? 'a picture' : p.page} | copy: ${p.copy}`)); if (r.missing.length) console.log('  not in the PDF: ' + r.missing.slice(0, 12).join(', ')); if (r.added.length) console.log('  only in the PDF: ' + r.added.slice(0, 12).join(', ')); }
      if (/^TASK_ID_/.test(r.name)) console.log('  no task ID was given, and there is none in the chat: please rename the file');
    } catch (e) { bad++; console.log(`FAILED ${j.id || j.url}: ${e.message.split('\n')[0]}`); }
  }
  await browser.close(); process.exit(bad ? 1 : 0);
}
