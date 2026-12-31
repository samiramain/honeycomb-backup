// Builds the Honeycomb Hub from content/ and src/, in three versions:
//   dist/index.html            the website: pictures and videos beside it in dist/media
//   dist/honeycomb-hub.html    one file to send around, with every picture and video inside it
//   dist/claude/               a private preview as a Claude artifact: the page and its own media files
//
// English (content/en) holds everything. German and Korean (content/de, content/ko) hold the same shape with only the
// words; icons, links and ids come from English. A missing translation shows in English and is listed as a warning here,
// and so is every link that leads nowhere. `npm test` fails on any warning.
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync, rmSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Marked } from 'marked';
import { CLIPS, GUIDES, STILLS, captions, secondsOf, sizeOf } from '../content/clips.mjs';
import { WALK, WALK_STILLS, PHOTOS } from '../content/walk.mjs';
import { CODE, example } from '../chat-to-pdf/kit.mjs';
import { CODE as RECORDER, PRACTICE } from '../recorder/kit.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), at = (...p) => join(ROOT, ...p);
const read = (p) => readFileSync(at(p), 'utf8');
export const LANGS = ['en', 'de', 'ko'], warnings = [];
const warn = (s) => { if (warnings.indexOf(s) < 0) warnings.push(s); };
/* The files with a page's or a tool's words, in every language. The answers and the guidelines are read on their own. */
const TEXTS = ['ui', 'pages', 'task', 'scenario', 'tools', 'clips', 'notice'];
const load = async (l, name) => (existsSync(at('content', l, name + '.mjs')) ? (await import(pathToFileURL(at('content', l, name + '.mjs')).href)).default : undefined);

/* ---------- a translation laid over English ---------- */
/* These come from English in every language: how a page is built, and the task's own labels, which stay in English. */
const FIXED = new Set(['kind', 'id', 'icon', 'tone', 'mock', 'who', 'shot', 'mode', 'clip', 'clip2', 'clips', 'route', 'link', 'key', 'cols', 'type', 'date', 'pick', 'to', 'start', 'url', 'name', 'n', 'act', 'list']);
const official = (path) => /: pages\.examples\.good\.\d+\.(f|c)$/.test(path); /* a finished rating: exact options and English comments */
const fixed = (path, k, v) => official(`${path}.${k}`) || (/: task$/.test(path) && k !== 'steps') /* the order of the steps */ || (FIXED.has(k) && (typeof v !== 'object' || k === 'clips') && !/: ui\b/.test(path));
/* Nothing to translate: no words left once labels, numbers and signs are gone. */
const bare = (s) => !/[A-Za-z]{2}/.test(s.replace(/`[^`]*`/g, '').replace(/\*\*(Neon|Task|Agent|Shopping Research|Share)\*\*/g, ''));
function lay(en, tr, path) {
  if (typeof en === 'string') {
    if (typeof tr === 'string') { if (en && !tr) warn(`${path}: empty`); return tr; }
    if (tr !== undefined) warn(`${path}: should be text`); else if (!bare(en)) warn(`${path}: not translated: ${en.slice(0, 60)}`);
    return en;
  }
  if (Array.isArray(en)) {
    if (tr !== undefined && (!Array.isArray(tr) || tr.length !== en.length)) { warn(`${path}: ${en.length} in English, ${Array.isArray(tr) ? tr.length : 'no list'} here`); }
    return en.map((x, i) => lay(x, Array.isArray(tr) ? tr[i] : undefined, `${path}.${i}`));
  }
  if (en && typeof en === 'object') {
    const out = {};
    for (const k of Object.keys(en)) out[k] = fixed(path, k, en[k]) ? en[k] : lay(en[k], tr ? tr[k] : undefined, `${path}.${k}`);
    if (tr && typeof tr === 'object') for (const k of Object.keys(tr)) if (!(k in en)) { if (k === 'tr') out[k] = tr[k]; else warn(`${path}.${k}: not in English`); }
    return out;
  }
  return en;
}

/* ---------- Markdown: the answers and the full guidelines ---------- */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const text = (html) => html.replace(/<\/?(?:a|b|em|strong|span|code)\b[^>]*>/g, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').replace(/ ([.,:;!?)])/g, '$1').trim();
const links = []; /* [where, address] of every link inside the hub, checked at the end */
let where = '';
const md = new Marked({
  renderer: {
    codespan({ text: t }) { return `<span class="ui">${esc(t)}</span>`; },
    link({ href, tokens }) {
      const inner = this.parser.parseInline(tokens);
      if (/^[a-z][\w-]*(\/[\w-]+)?$/i.test(href)) { links.push([where, href]); return `<a href="#${href}">${inner}</a>`; }
      return `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${inner}</a>`;
    },
    heading({ tokens, depth }) { const h = this.parser.parseInline(tokens), m = /\s*\{#([\w-]+)\}\s*$/.exec(h); return `<h${depth}${m ? ` id="${m[1]}"` : ''}>${m ? h.slice(0, m.index) : h}</h${depth}>\n`; },
    table({ header, rows }) {
      const cell = (c) => this.parser.parseInline(c.tokens), heads = header.map(cell);
      return `<div class="tbl"><table><thead><tr>${heads.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td data-l="${esc(text(heads[i]))}">${cell(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>\n`;
    }
  }
});
const guidelines = (l) => {
  const p = `content/${l}/guidelines.md`; where = p;
  if (!existsSync(at(p))) { warn(`${p}: missing`); return null; }
  const html = md.parse(read(p)), toc = [];
  html.split(/(?=<h2)/).forEach((part) => { const m = /^<h2 id="([\w-]+)">(.*?)<\/h2>/.exec(part); if (m) toc.push({ id: m[1], t: text(m[2]), x: text(part.slice(m[0].length)) }); else if (/^<h2/.test(part)) warn(`${p}: a heading without an {#id}`); });
  return { html, toc };
};

/* ---------- pictures and videos ---------- */
/* Width and height of a WebP picture, from its first bytes. */
const sizeOfWebp = (p) => {
  const b = readFileSync(p), k = b.toString('latin1', 12, 16);
  if (k === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (k === 'VP8L') { const n = b.readUInt32LE(21); return [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
};

/* ---------- everything the page needs ---------- */
export async function collect() {
  const site = JSON.parse(read('content/site.json')), en = {}, lang = {};
  for (const k of ['qms', 'season', 'notice']) delete site[k].about;
  /* The clips of the walkthrough in their order, those of the first walkthrough, and the guide clips. */
  site.clipOrder = site.clips; const media = [], every = [...site.clipOrder, ...site.first, ...site.guides], CUTS = [...WALK, ...CLIPS, ...GUIDES];
  site.clips = Object.fromEntries(every.map((id) => {
    const c = CUTS.find((x) => x.id === id), src = `media/clips/${id}.mp4`, poster = `media/posters/${id}.webp`;
    if (!c) throw new Error(`site.json: no clip called ${id}`);
    for (const f of [src, poster]) if (existsSync(at(f))) media.push(f); else warn(`missing file: ${f}`);
    return [id, { src, poster, seconds: secondsOf(c), size: sizeOf(c), ...(c.go ? { go: c.go } : {}) }];
  }));
  site.shots = Object.fromEntries(Object.entries({ ...STILLS, ...WALK_STILLS, ...Object.fromEntries(PHOTOS.map((n) => [n, {}])) }).map(([name, s]) => {
    const src = `media/shots/${name}.webp`; if (!existsSync(at(src))) { warn(`missing file: ${src}`); return [name, { src, w: 1, h: 1 }]; }
    media.push(src); const [w, h] = sizeOfWebp(at(src)); return [name, { src, w, h, marks: s.marks || [], ...(s.corner ? { corner: s.corner } : {}) }]; /* corner: where the magnifier goes, if there's something to see at the bottom */
  }));
  site.pdf = { code: CODE, demo: { gpt: example('gpt'), gemini: example('gemini') } }; /* the program behind Chat to PDF, and its two made-up chats */
  site.rec = { code: RECORDER, practice: PRACTICE }; /* the program behind the Screen recorder, and its made-up agent */
  for (const name of [...TEXTS, 'faq']) en[name] = await load('en', name);

  for (const [k, l] of LANGS.entries()) {
    const D = {};
    for (const name of TEXTS) { const tr = l === 'en' ? en[name] : await load(l, name); if (!tr) warn(`content/${l}/${name}.mjs: missing`); D[name] = l === 'en' || !tr ? en[name] : lay(en[name], tr, `${l}: ${name}`); }
    D.captions = Object.fromEntries(every.map((id) => [id, captions(CUTS.find((x) => x.id === id), k)]));
    /* The answers: German and Korean ones are matched by id; topics, order and links come from English. */
    const F = en.faq, T = l === 'en' ? F : await load(l, 'faq'), by = new Map(((T && T.entries) || []).map((e) => [e.id, e]));
    if (!T) warn(`content/${l}/faq.mjs: missing`);
    for (const id of by.keys()) if (!F.entries.some((e) => e.id === id)) warn(`${l} faq: ${id} is not in English`);
    D.faq = {
      topics: F.topics.map((t) => ({ id: t.id, label: l === 'en' ? t.label : (T && T.topics[t.id]) || (warn(`${l} faq: topic ${t.id} not translated`), t.label) })), popular: F.popular, examples: (T || F).examples, synonyms: (T || F).synonyms,
      entries: F.entries.map((e) => { const t = by.get(e.id) || (T && warn(`${l} faq: ${e.id} not translated`), e); where = `${l} faq ${e.id}`; const html = md.parse(t.a); e.links.forEach((r) => links.push([where, r])); return { id: e.id, topic: e.topic, q: t.q, ph: t.ph, html, x: text(html), links: e.links, ...(e.mock ? { mock: e.mock } : {}) }; })
    };
    const g = guidelines(l) || lang.en.guidelines; D.guidelines = g;
    if (l !== 'en' && g.toc.map((x) => x.id).join() !== lang.en.guidelines.toc.map((x) => x.id).join()) warn(`content/${l}/guidelines.md: other sections than in English`);
    lang[l] = D;
  }
  check(site, lang);
  return { data: { site, lang }, media };
}

/* ---------- every link inside the hub leads somewhere ---------- */
function check(site, lang) {
  const E = lang.en, pages = site.sections.flatMap((s) => s.pages), ids = new Map(pages.map((p) => [p, new Set()]));
  const flat = (list) => (list || []).flatMap((b) => [b, ...(b.kind === 'byType' ? flat([...b.two, ...b.three]) : [])]);
  for (const id of pages) {
    const p = E.pages[id]; if (!p) { warn(`page ${id}: no content`); continue; }
    for (const b of flat(p.blocks)) { if (b.id) ids.get(id).add(b.id); if (b.kind === 'qa') b.items.forEach((q) => ids.get(id).add('q-' + q.id)); if (b.num) b.items.forEach((x) => ids.get(id).add(x.id)); }
  }
  for (const id of Object.keys(E.pages)) if (!ids.has(id)) warn(`page ${id}: not in site.json`);
  Object.keys(E.task.steps).forEach((k) => ids.get('task').add(k)); ['guides', 'first', ...Object.keys(site.clips)].forEach((k) => ids.get('videos').add(k)); for (const [id, c] of Object.entries(site.clips)) for (const r of c.go || []) links.push([`content/walk.mjs: ${id}`, r]);
  E.faq.entries.forEach((e) => ids.get('troubleshooting').add(e.id)); E.guidelines.toc.forEach((g) => ids.get('guidelines').add(g.id));
  for (const l of LANGS) {
    const walk = (x, path) => {
      if (typeof x === 'string') { for (const m of x.matchAll(/\]\(([\w/-]+)\)/g)) links.push([path, m[1]]); if ((x.match(/`/g) || []).length % 2) warn(`${path}: an open \``); if ((x.match(/\*\*/g) || []).length % 2) warn(`${path}: an open **`); return; }
      if (Array.isArray(x)) { x.forEach((y, i) => walk(y, `${path}.${i}`)); return; }
      if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) { if (k === 'route') links.push([path, v]); else if (k === 'link' && typeof v === 'string' && !site.links[v]) warn(`${path}: no link called ${v} in site.json`); else if (k === 'clip' && typeof v === 'string' && !site.clips[v]) warn(`${path}: no clip called ${v}`); else if (k === 'clips' && Array.isArray(v) && v.some((y) => !site.clips[y])) warn(`${path}: no clip called ${v.find((y) => !site.clips[y])}`); else if (k === 'shot' && !site.shots[v]) warn(`${path}: no picture called ${v}`); walk(v, `${path}.${k}`); }
    };
    for (const name of TEXTS) walk(lang[l][name], `${l} ${name}`);
  }
  /* A page or part that moved: its old address is free, and the new one exists. */
  for (const [old, to] of Object.entries(site.moved || {})) { const [p, a] = old.split('/'); links.push([`site.json: moved, ${old}`, to]); if (a ? ids.has(p) && ids.get(p).has(a) : ids.has(p)) warn(`site.json: moved, ${old}: still has something of its own`); }
  /* The pop-up's big button, and the link of a message. */
  links.push(['site.json: notice, page', site.notice.page]); for (const x of site.notice.items) if (x.more) links.push([`site.json: notice, ${x.id}`, x.more]);
  for (const [from, r] of links) { const [p, a] = r.split('/'); if (!ids.has(p)) warn(`${from}: no page ${r}`); else if (a && !ids.get(p).has(a)) warn(`${from}: no part ${r}`); }
  for (const t of ['two', 'three']) for (const s of E.task[t]) if (!E.task.steps[s]) warn(`task ${t}: no step ${s}`);
  /* The pop-up's messages: each has its words, and its places and answers are there. */
  for (const x of site.notice.items) {
    if (!E.notice.items[x.id]) warn(`notice ${x.id}: no words in content/en/notice.mjs`);
    if (x.list && !(E.pages[x.list] && flat(E.pages[x.list].blocks).some((b) => b.num && b.items.every((y) => y.id && y.t)))) warn(`notice ${x.id}: no numbered points on the page ${x.list}`);
    for (const r of x.pages) { const [p, a] = r.split('/'); if (!ids.has(p) || (a && !ids.get(p).has(a) && !(p === 'task' && E.task[a]))) warn(`notice ${x.id}: no place ${r}`); }
    for (const id of x.answers) if (!E.faq.entries.some((e) => e.id === id)) warn(`notice ${x.id}: no answer ${id}`);
  }
  for (const id of Object.keys(E.notice.items)) if (!site.notice.items.some((x) => x.id === id)) warn(`notice ${id}: not in site.json`);
  for (const k of E.faq.popular) if (!E.faq.entries.some((e) => e.id === k)) warn(`faq popular: no answer ${k}`);
}

/* ---------- the page ---------- */
const SCRIPTS = ['core', 'art', 'mocks', 'blocks', 'search', 'faq', 'check', 'hours', 'qm', 'mp4', 'splitter', 'pdf', 'recorder', 'pages', 'tour', 'notice', 'main'];
const safe = (s) => s.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
export function page(variant, { data, media }) {
  /* One file, sent around: it can't be told when a problem is fixed, so every message stays out of it. And it has to stay small
     enough to send, so the first walkthrough stays out too. A step without its clip still has its picture. */
  if (variant === 'file') {
    const site = data.site, gone = site.first, keep = (o) => Object.fromEntries(Object.entries(o).filter(([id]) => !gone.includes(id)));
    media = media.filter((f) => !gone.some((id) => f.endsWith(`/${id}.mp4`) || f.endsWith(`posters/${id}.webp`)));
    data = { site: { ...site, first: [], clips: keep(site.clips), notice: { ...site.notice, items: site.notice.items.map((x) => ({ ...x, on: false })) } }, lang: Object.fromEntries(Object.entries(data.lang).map(([l, D]) => [l, { ...D, clips: keep(D.clips), captions: keep(D.captions) }])) };
  }
  const json = JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  let html = read('src/index.html'); const put = (k, v) => { if (html.indexOf(k) < 0) throw new Error('src/index.html: no ' + k); html = html.split(k).join('\u0000'); const n = html.split('\u0000').length - 1; if (n !== 1) throw new Error(`src/index.html: ${k} appears ${n} times`); html = html.split('\u0000').join(v); };
  let dataText = json, videos = '';
  if (variant === 'file') {
    for (const f of media) {
      const b = readFileSync(at(f)).toString('base64');
      if (f.endsWith('.mp4')) videos += `<script type="text/plain" data-file="${f}">${b}</script>\n`; else dataText = dataText.split(`"${f}"`).join(`"data:image/webp;base64,${b}"`);
    }
  }
  put('%VARIANT%', variant === 'claude' ? 'artifact' : variant);
  put('/*CSS*/', read('src/styles.css').replace(/<\/style/gi, '<\\/style'));
  put('/*VIDEOS*/', videos); put('/*DATA*/', dataText);
  put('/*JS*/', SCRIPTS.map((s) => safe(read(`src/${s}.js`))).join('\n'));
  if (variant === 'claude') html = html.replace('</title>', '</title>\n<meta name="claude:search" content="A contributor hub for Honeycomb, a project where people compare AI models side by side. It explains each page of the task with drawings, screenshots and short clips, answers questions as you type, checks whether a rating fits together, cuts big screen recordings into parts, and saves chats as PDFs. Warm white pages with honeycomb cells and a small bee, in English, German and Korean.">');
  return html;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const all = await collect(), out = at('dist'), mb = (f) => (statSync(f).size / 1048576).toFixed(1) + ' MB';
  rmSync(out, { recursive: true, force: true }); mkdirSync(join(out, 'claude'), { recursive: true });
  for (const dir of [out, join(out, 'claude')]) for (const f of all.media) { mkdirSync(dirname(join(dir, f)), { recursive: true }); copyFileSync(at(f), join(dir, f)); }
  writeFileSync(join(out, 'index.html'), page('web', all)); writeFileSync(join(out, 'honeycomb-hub.html'), page('file', all)); writeFileSync(join(out, 'claude/index.html'), page('claude', all));
  /* An address that doesn't exist opens the hub's start page. */
  writeFileSync(join(out, '404.html'), '<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>Honeycomb Hub</title><script>location.replace(location.pathname.replace(/^(\\/[^/]+\\/)?.*$/, function (m, a) { return /github\\.io$/.test(location.hostname) && a ? a : "/"; }) + location.hash);</script><p><a href="./">Honeycomb Hub</a></p></html>\n');
  console.log(`dist/index.html ${mb(join(out, 'index.html'))}, dist/honeycomb-hub.html ${mb(join(out, 'honeycomb-hub.html'))}, dist/claude ${all.media.length + 1} files`);
  if (warnings.length) { console.log(`\n${warnings.length} warning(s):`); warnings.slice(0, 40).forEach((w) => console.log(' - ' + w)); if (warnings.length > 40) console.log(` … and ${warnings.length - 40} more`); }
}
