/* Run recorder · the chat. Which agent is open, whether its chat is still empty, how many messages were sent, and whether the next one
   may go. It only looks, and it can hold back a wrong message before it's sent. It never types, clicks or sends anything itself. */
(function (root) {
  'use strict';
  const R = root.RunRecorder, doc = root.document; if (R.chat) return;
  const $$ = (s, e) => { try { return [...(e || doc).querySelectorAll(s)]; } catch (x) { return []; } }, $ = (s, e) => $$(s, e)[0] || null, now = () => root.performance.now(), css = (e) => root.getComputedStyle(e);
  const MINE = '[data-rr]'; /* this program's own parts */

  /* ---------- the three agents ---------- */
  /* mine: one of your own messages on that page. said: its words. box: the message box. send: its button. busy: it's still working. list: around all
     messages. yes, no: signs that the agent is open, or an ordinary chat. No markers are known for Muse: there, and wherever a page has
     changed, it works without them (see "how your own messages look"). */
  const SITES = [
    { id: 'gemini', tag: 'GEMINI_AGENT', name: 'Gemini Agent', host: /(^|\.)gemini\.google\.com$/, mine: '[data-test-id="user-query"], user-query', said: '[data-testid="user-prompt-bubble"], [data-vega-bubble-id$=":user"], .query-text', box: '[data-test-id="prompt-input"], rich-textarea [contenteditable="true"]', send: '[data-test-id="send-button"], button.send-button', busy: '[data-test-id="stop-button"], [data-testid="vega-typing-bubble"], [data-testid="vega-thinking-pill"]', list: '[data-testid="vega-turn-list"]',
      yes: (p) => /^\/(agent|daily-brief\/thread(-internal)?)$/.test(p) || !!$('[data-testid^="vega-"], a[href$="/agent"][aria-current="page"], a[href$="/daily-brief/thread"][aria-current="page"]'), no: (p) => /^\/(app|gem|gems|search|library|images?|videos?|spark|notebooks?|settings|share)?(\/|$)/.test(p) },
    { id: 'dots', tag: 'DOTS', name: 'Dots', host: /(^|\.)(chatgpt\.com|chat\.openai\.com)$/, mine: 'article.message-row.self, .message-row.self', said: '.message-text, .message-body, [data-dot-selectable-message]', box: '[data-dot-composer] [contenteditable="true"], [data-dot-composer] textarea', send: '[data-dot-composer] button[type="submit"], [data-dot-composer] [data-testid="send-button"]', busy: '.typing-indicator[data-visible="true"]', list: '.message-list',
      yes: (p) => /^\/dots(\/|$)/.test(p) || !!$('[data-dot-composer]'), no: (p) => !/^\/dots(\/|$)/.test(p) },
    { id: 'muse', tag: 'MUSE', name: 'Muse', host: /(^|\.)muse\.(ai|meta\.com)$|(^|\.)meta\.ai$/, mine: '', said: '', box: '', send: '', busy: '', list: '', yes: () => !!box(), no: () => false }
  ];
  /* Pages with your pay rate on them are never recorded. */
  const NEVER = /(^|\.)(outlier\.ai|remotasks\.com|scale\.com)$/;
  let S = null;
  const where = () => root.location.hostname.replace(/^www\./, ''), path = () => root.location.pathname.replace(/^\/(corp\/)?u\/\d+(?=\/|$)/, '').replace(/\/+$/, '') || '/';
  const find = () => { const n = practice(); return n ? { ...SITES[2], id: 'practice', tag: n.toUpperCase(), name: n } : SITES.find((s) => s.host.test(where())) || null; };
  const practice = () => { const m = $('meta[name="run-recorder-practice"]'); return m ? m.content || 'Practice' : ''; }; /* the hub's own page to try it on, with a made-up agent */
  /* yes: the agent is open. no: something else is. unsure: the page doesn't say. */
  const mode = () => { if (NEVER.test(where())) return 'never'; if (!S) return 'where'; if (practice()) return 'yes'; const p = path(); try { return S.yes(p) ? 'yes' : S.no(p) ? 'no' : 'unsure'; } catch (e) { return 'unsure'; } };

  /* Gemini: the word "Agent" is in the picture, in the sidebar or above the chat. A folded sidebar shows only its sign. */
  const WORD = /^\s*(agent|agente|에이전트|エージェント)\s*(new|neu|beta)?\s*$/i;
  const named = () => {
    if (!S || S.id !== 'gemini') return true; const w = doc.createTreeWalker(doc.body, 4);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (n.data.length > 40 || !WORD.test(n.data)) continue; let l = 0, t = 0, r = root.innerWidth, b = root.innerHeight;
      for (let e = n.parentElement; e; e = e.parentElement) { const s = css(e); if (s.visibility === 'hidden' || s.opacity === '0') r = 0; if (e === n.parentElement || !/^visible/.test(s.overflowX) || !/^visible/.test(s.overflowY)) { const q = e.getBoundingClientRect(); l = Math.max(l, q.left); t = Math.max(t, q.top); r = Math.min(r, q.right); b = Math.min(b, q.bottom); } }
      if (r - l > 12 && b - t > 8) return true;
    }
    return false;
  };

  /* ---------- words ---------- */
  const clean = (s) => String(s || '').normalize('NFC').replace(/[\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufe0e\ufe0f\ufeff]/g, '').replace(/\r\n?/g, '\n');
  /* Two texts are the same when every sign is the same, whatever the page does with spaces and line breaks. */
  const key = (s) => clean(s).replace(/\s+/g, '');
  /* Some boxes turn pasted lists and bold signs into real ones. Then only their signs are missing. */
  const plain = (s) => key(clean(s).replace(/^[ \t]*(?:[-*+\u2022]|\d+[.)]|#{1,6}|>)[ \t]+/gm, '').replace(/[*_`~]/g, ''));
  const BLOCK = /^(P|DIV|LI|UL|OL|H[1-6]|PRE|BLOCKQUOTE|TR|SECTION|ARTICLE|DD|DT)$/, SKIP = /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|SVG|BUTTON|TIME|INPUT|SELECT)$/i;
  function text(el) {
    if (!el) return ''; if (/^(TEXTAREA|INPUT)$/.test(el.tagName)) return el.value; let out = '';
    const walk = (n) => { for (const c of n.childNodes) { if (c.nodeType === 3) out += c.data; else if (c.nodeType === 1 && !SKIP.test(c.tagName)) { if (c.tagName === 'BR') out += '\n'; else if (c.tagName === 'IMG') out += c.alt || ''; else { const b = BLOCK.test(c.tagName); if (b && out && !out.endsWith('\n')) out += '\n'; walk(c); if (b && !out.endsWith('\n')) out += '\n'; } } } };
    walk(el); return out.replace(/\n+$/, '');
  }
  /* Is what the chat shows (a) the message that was sent (b)? Long ones may be cut short there, or have a time or a small word next to them. */
  function like(a, b) {
    const x = key(a), y = key(b); if (!x || !y) return x === y; if (x === y) return true;
    if (x.startsWith(y) && /^(\d{1,2}[:.]\d{2}(?:[ap]\.?m\.?)?|\u2713|\u2714|sent|delivered|read|seen|edited|gesendet|zugestellt|gelesen|bearbeitet|\uc804\uc1a1\ub428|\uc77d\uc74c|\uc218\uc815\ub428)+$/i.test(x.slice(y.length))) return true;
    if (y.length >= 12 && x.includes(y)) return x.length - y.length <= 40; const p = plain(a), q = plain(b); if (p && p === q) return true;
    let n = 0; while (n < x.length && n < y.length && x[n] === y[n]) n++; return n >= 30 && n >= Math.min(x.length, y.length) - 14 && n >= Math.min(60, x.length - 14);
  }
  /* Is a message exactly the initial prompt? If not: what is different, with the words around it. */
  function compare(task, sent) {
    if (key(task) === key(sent) || plain(task) === plain(sent)) return { same: true };
    const a = clean(task).split(/\s+/).filter(Boolean), b = clean(sent).split(/\s+/).filter(Boolean); if (!b.length) return { same: false, what: 'empty' };
    let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; let e = 0; while (e < a.length - i && e < b.length - i && a[a.length - 1 - e] === b[b.length - 1 - e]) e++;
    /* Two words before it, the part that differs, two words after it. */
    const goes = a.length - i - e, comes = b.length - i - e, short = (t) => (t.length > 70 ? t.slice(0, 70) + '\u2026' : t), show = (l, n) => { const from = Math.max(0, i - 2), to = Math.min(l.length, i + n + 2); return [(from ? '\u2026 ' : '') + l.slice(from, i).join(' ') + (i ? ' ' : ''), short(l.slice(i, i + n).join(' ')), (n && i + n < l.length ? ' ' : '') + l.slice(i + n, to).join(' ') + (to < l.length ? ' \u2026' : '')]; };
    return { same: false, what: !comes ? 'less' : !goes ? 'more' : 'other', task: show(a, goes), sent: show(b, comes) };
  }

  /* ---------- the parts of the page ---------- */
  const seen = (e) => { if (!e || !e.isConnected) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (!e.checkVisibility || e.checkVisibility({ visibilityProperty: true, opacityProperty: false })); };
  const EDIT = 'textarea, [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"], [role="textbox"]';
  let boxWas = null;
  /* The message box: the one the page names, or the widest one far down on the page. */
  function box() {
    if (boxWas && boxWas.isConnected && seen(boxWas)) return boxWas; let best = null, most = 0; const own = S && S.box ? $$(S.box).filter(seen) : [];
    for (const e of own.length ? own : $$(EDIT)) { if (e.closest(MINE) || !seen(e) || e.parentElement.closest(EDIT) || !own.length && e.closest('[role="search"], [role="dialog"], dialog, nav, aside, header')) continue; const r = e.getBoundingClientRect(); if (r.width < 120) continue; const v = Math.min(r.width, 900) + r.bottom / 2; if (v > most) { most = v; best = e; } }
    return (boxWas = best);
  }
  /* The frame around the box, with its buttons and files. It tells where the column of the chat is, too. */
  let framed = null;
  function frame(b = box()) { if (!b) return null; if (framed && framed.b === b && framed.f.isConnected && now() - framed.at < 700) return framed.f; let f = null, near = b; const w = b.getBoundingClientRect().width;
    for (let p = b.parentElement; p && p !== doc.body; p = p.parentElement) {
      const r = p.getBoundingClientRect(); if (r.height > root.innerHeight * 0.55) break; if (r.width <= w + 280) near = p; if (!$('button, [role="button"]', p)) continue; const c = css(p);
      if (p.tagName === 'FORM' || paint(p) || parseFloat(c.borderTopLeftRadius) > 7 || parseFloat(c.borderTopWidth) > 0 || c.boxShadow !== 'none') { f = p; break; }
    }
    f = f || near; framed = { b, f, at: now() }; return f; }
  const column = () => { const f = frame(); if (!f) return null; const r = f.getBoundingClientRect(); return { l: r.left, r: r.right, w: r.width, t: r.top }; };
  const OUT = `${MINE}, nav, aside, header, dialog, [role="dialog"], [role="navigation"], [role="menu"], [role="tooltip"], [role="listbox"], [role="search"], [aria-hidden="true"][inert]`;
  const inChat = (e, c, f) => { if (e.closest(OUT) || f && f.contains(e)) return false; const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false; const mid = (r.left + r.right) / 2; return !c || mid > c.l - 90 && mid < c.r + 90; };
  const paint = (e) => { const s = css(e), a = /^rgba\(.*,\s*([\d.]+)\)$/.exec(s.backgroundColor), clear = s.backgroundColor === 'transparent' || a && +a[1] < 0.02; return clear && s.backgroundImage === 'none' ? '' : `${clear ? '' : s.backgroundColor}|${s.backgroundImage === 'none' ? '' : 'image'}`; };
  const outer = (list) => { const all = new Set(list); return list.filter((e) => { for (let p = e.parentElement; p; p = p.parentElement) if (all.has(p)) return false; return true; }); };

  /* How your own messages look on this page. It's learned from the first one, because its words are known: the bubble they stand in, its colour,
     and how far it is from the right edge of the message box. */
  let look = null;
  function bubble(el, words) { let e = el, best = paint(el) ? el : null; for (let i = 0; i < 7 && !best && e.parentElement && e.parentElement !== doc.body; i++) { e = e.parentElement; if (key(text(e)).length > key(words).length + 60) break; if (paint(e)) best = e; } return best; }
  const sign = (e) => { const out = []; for (let i = 0; i < 3 && e && e !== doc.body; i++, e = e.parentElement) out.push(e.tagName + '.' + [...e.classList].sort().join('.')); return out.join('<'); };
  function learn(el, words) { const c = column(), b = bubble(el, words); if (!c) return; const e = b || el, r = e.getBoundingClientRect(); look = { tag: e.tagName, paint: b ? paint(b) : '', inset: c.r - r.right, right: r.left - c.l > c.w * 0.04 && r.left - c.l > (c.r - r.right) * 1.2, sign: sign(e) }; return e; }
  let alikeAt = -1e9, alikeWas = [];
  function alike(soon) {
    if (!look) return []; if (!soon && now() - alikeAt < 350 && alikeWas.every((e) => e.isConnected)) return alikeWas; alikeAt = now(); const c = column(), f = frame(), out = []; if (!c) return [];
    for (const e of $$(look.tag)) { const r = e.getBoundingClientRect(); if (!r.width || r.height < 8 || r.width > c.w + 40) continue; if (look.paint && look.right) { if (Math.abs(c.r - r.right - look.inset) > 16 || r.left - c.l < c.w * 0.03 || paint(e) !== look.paint) continue; } else if (sign(e) !== look.sign) continue; if (inChat(e, c, f) && !e.closest('button, a, [role="button"]')) out.push(e); }
    return (alikeWas = outer(out));
  }
  /* Before anything was learned: bubbles that stand on the right, like one's own messages do everywhere. */
  function guess() {
    const c = column(), f = frame(); if (!c) return []; const out = [], back = paint(doc.body);
    for (const e of $$('div, p, span, section, article, li, pre')) {
      const r = e.getBoundingClientRect(); if (r.height < 18 || r.width < 18 || r.width > c.w * 0.92 || c.r - r.right > 100 || r.right - c.r > 24 || r.left - c.l < c.w * 0.1 || r.left - c.l < (c.r - r.right) * 1.5) continue;
      if (e.closest('button, a, [role="button"], [role="option"], [role="status"], label') || $('button, input, select', e) && !text(e)) continue; const p = paint(e); if (!p || p === back || parseFloat(css(e).borderTopLeftRadius) < 6 || !inChat(e, c, f)) continue; if (!key(text(e)) && !$('img, video', e)) continue; out.push(e);
    }
    return outer(out);
  }
  /* Your own messages, in the order they stand on the page. */
  let marks = true, met = false; /* whether this page's own markers can be relied on, and whether there were any yet */
  const known = () => (S && S.mine && marks ? outer($$(S.mine).filter((e) => !e.closest(MINE) && seen(e))) : []);
  const own = (soon) => { const k = known(); if (k.length) met = true; return k.length || !look || met && marks ? k : alike(soon); };
  const said = (e) => { const p = S && S.said ? $$(S.said, e) : [], t = p.length ? outer(p).map(text).join('\n') : ''; return key(t) ? t : text(e); };
  const idOf = (e) => e.getAttribute('data-message-id') || e.getAttribute('data-turn-id') || (e.id || '');

  /* ---------- before the start ---------- */
  function scroller(from) {
    const l = from || S && S.list && $(S.list) || own()[0] || null; const can = (e) => e.scrollHeight > e.clientHeight + 40 && /auto|scroll|overlay/.test(css(e).overflowY) && e.clientHeight > 160;
    for (let e = l; e && e !== doc.documentElement; e = e.parentElement) if (can(e)) return e; const c = column(); let best = null, most = 0;
    if (c) for (const e of $$('main, main *, body > *, [role="main"] *, div')) { if (e.closest(OUT) || e.clientHeight < 200 || !can(e)) continue; const r = e.getBoundingClientRect(); if (r.left > c.l + 60 || r.right < c.r - 60) continue; const v = r.width * r.height; if (v > most) { most = v; best = e; } }
    const d = doc.scrollingElement; return best || (d && d.scrollHeight > root.innerHeight + 40 ? d : null);
  }
  /* Looks at the whole chat once, up to its top, because older messages only load up there. Then it goes back down. */
  async function probe(stopped = () => false) {
    const got = new Map(), take = () => { const k = known(), l = k.length || S && S.list && $(S.list) ? k : guess(); for (const e of l) { const t = clean(said(e)).trim(); if (!got.has(key(t))) got.set(key(t), { text: t.slice(0, 140), sure: k.length > 0, el: e }); } };
    take(); const s = scroller(), wait = (ms) => new Promise((ok) => root.setTimeout(ok, ms));
    if (s && ![...got.values()].some((x) => x.sure)) {
      let high = -1; for (let i = 0; i < 10 && !stopped(); i++) { s.scrollTo({ top: -1e7, behavior: 'instant' }); for (let k = 0; k < 9 && s.scrollHeight === (high < 0 ? s.scrollHeight : high); k++) { await wait(100); if (k > 1 && high < 0) break; } take(); if ([...got.values()].some((x) => x.sure)) break; if (s.scrollHeight === high) break; high = s.scrollHeight; }
      s.scrollTo({ top: 1e7, behavior: 'instant' });
    }
    return [...got.values()];
  }

  /* ---------- while it records ---------- */
  /* o: prompt, limit, time() → seconds of the film, turns (of an interrupted recording that goes on), on(what, more).
     A turn counts when the message stands in the chat. Two things have to fit together: the words that left the message box, and the
     bubble that came into the chat. So nothing is counted twice when a page redraws its messages, and nothing is missed when it
     doesn't mark them. */
  function watch(o) {
    const turns = (o.turns || []).map((t) => ({ ...t, el: null, id: '' })), byEl = new WeakMap(), sends = [], fresh = new WeakMap(), waiting = new Map(), other = new Set(), extra = new WeakMap(), dropped = new Set(), files = new Set(), firsts = new Map(); let over = false, rolled = 0, was = '', tried = null, typed = 0, moved = 0, last = 0, queued = 0, pass = 0, told = 0, lost = 0, order = 0;
    const tell = (what, more) => { try { o.on(what, more); } catch (e) { /* the window is gone */ } };
    /* Whatever stood there before the start isn't a turn of this run. */
    if (!turns.length) for (const e of own()) other.add(e);
    /* Is nothing else said between these two? */
    const next = (a, b) => { try { const [x, y] = a.compareDocumentPosition(b) & 4 ? [a, b] : [b, a], r = doc.createRange(); r.setStartAfter(x); r.setEndBefore(y); return key(r.toString()).length <= 12; } catch (e) { return false; } };
    /* When something came into the page. */
    const born = (e) => { let t = -1; for (let p = e; p && p !== doc.body; p = p.parentElement) { const x = fresh.get(p); if (x !== undefined && x > t) t = x; } return t; };

    /* Is this first message exactly the initial prompt? */
    function judge(t) { if (t.how === 'hand' && !key(t.text)) { t.exact = null; return; } const c = compare(o.prompt || '', t.sent || t.text); t.exact = c.same || !t.sent && like(t.text, o.prompt || ''); t.diff = t.exact ? null : c; }
    function add(t) {
      const n = turns.length + 1, s = t.proof, turn = { n, text: clean(s && s.sure && key(s.text) ? s.text : t.text || s && s.text).trim(), at: o.time ? o.time() : 0, when: Date.now(), came: s && s.came !== undefined ? s.came : t.el ? born(t.el) : now(), from: s ? s.from : undefined, how: t.how, el: t.el || null, id: t.el ? idOf(t.el) : '', order: ++order };
      turn.sent = s && (s.sure || key(s.text) === key(turn.text)) ? s.text : ''; if (n === 1) judge(turn);
      if (s) s.used = true; turns.push(turn); if (t.el) { byEl.set(t.el, turn); if (!look || n === 1) { const w = s ? s.text : turn.text, b = part(t.el, w) || deepest(t.el, turn.text); if (b) learn(b, w); note(own().filter((e) => !other.has(e))); } } tell('turn', turn); return turn;
    }
    /* The smallest part of e that still holds all the words. */
    function deepest(e, words) { let d = e; for (;;) { const c = [...d.children].find((x) => !SKIP.test(x.tagName) && like(text(x), words)); if (!c) return d; d = c; } }
    /* The part of a bubble that holds exactly these words, next to file names or a time. */
    const part = (e, words) => { if (like(said(e), words)) return deepest(e, words); const l = $$('*', e); return l.length > 400 ? null : l.reverse().find((x) => !SKIP.test(x.tagName) && like(text(x), words)) || null; };

    /* When each text came in for the first time, for the second time, and so on. A page that draws everything anew doesn't change that. The answer:
       a name for each of these bubbles that also stays the same. */
    const note = (list) => { const many = new Map(); return list.map((e) => { const w = key(said(e)), n = (many.get(w) || 0) + 1, l = firsts.get(w) || []; many.set(w, n); if (n > l.length) { l.push(born(e)); firsts.set(w, l); } return `${w}#${n}`; }); };
    const beside = (e) => { const w = key(said(e)); extra.set(e, w); files.add(w); }, isFile = (e) => extra.has(e) && extra.get(e) === key(said(e)); /* words can also come into a bubble later */
    /* What left the message box. sure: right after Enter or a click on Send. Otherwise it was probably just deleted, and that alone proves nothing. */
    const left = (t, sure) => { sends.push({ text: t, at: now(), from: sure ? tried.at - 30 : now() - 400, sure, used: false }); if (sends.length > 30) sends.shift(); soon(); };
    function listen() {
      const b = box(), t = b ? text(b) : '', k = key(t); if (tried && now() - tried.at > 5000) tried = null;
      if (tried && !k.includes(key(tried.text))) { left(tried.text, true); tried = null; was = ''; } else if (!k && key(was)) { left(was, false); was = ''; } if (k) was = t;
      if (turns.length === 0) state(k ? t : '');
    }
    let live = null; const state = (t) => { const c = !key(t) ? 'empty' : compare(o.prompt || '', t).same ? 'same' : 'other'; if (c !== live) { live = c; tell('box', c); } };
    /* Which bubble shows which of the texts that left the box. Message by message, the sent ones before the deleted ones: each gets the bubble with its
       words that came in first after it was sent, and no bubble is given away twice. */
    const fits = (x, e) => { const w = key(said(e)); return born(e) < x.from ? 0 : w === key(x.text) ? 3 : key(x.text) && part(e, x.text) ? 2 : x.bare ? 1 : 0; };
    function assign(list, hit) {
      const facts = new Array(list.length).fill(null), rank = (x) => (x.sure ? (x.bare ? 1 : 0) : 2);
      for (const x of [...sends].sort((a, b) => rank(a) - rank(b) || a.at - b.at)) {
        if (x.used || now() - x.at > 25000) continue; let best = -1, most = 0; list.forEach((e, i) => { if (hit[i] || facts[i]) return; const v = fits(x, e); if (v && (v > most || v === most && born(e) < born(list[best]))) { best = i; most = v; } });
        if (best >= 0) { facts[best] = x; if (x.came === undefined) x.came = born(list[best]); }
      }
      return facts;
    }

    /* Where a message stands whose words are known, for pages without markers: the smallest part of the chat that holds exactly these words
       and came in after they had left the box. */
    function place(words, since) {
      const c = column(), f = frame(), w = clean(words).trim().split(/\s+/).slice(0, 60).sort((a, b) => b.length - a.length)[0], hits = new Set(); if (!w) return null;
      const walk = doc.createTreeWalker(doc.body, 4), want = key(words).length; for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (!n.data.includes(w) && !clean(n.data).includes(w)) continue; let e = n.parentElement; if (!e || SKIP.test(e.tagName)) continue;
        for (let i = 0; i < 12 && e && e !== doc.body; i++, e = e.parentElement) { const t = text(e); if (like(t, words)) { hits.add(e); break; } if (key(t).length > want * 1.3 + 80) break; }
      }
      const free = [...hits].filter((e) => inChat(e, c, f) && born(e) >= since && !turns.some((u) => u.el && (u.el.contains(e) || e.contains(u.el)))); if (!free.length) return null;
      /* Words can also stand in a quote or a heading. Your own message stands furthest to the right, and of several there the first is meant. */
      const l = outer(free), right = (e) => e.getBoundingClientRect().right, most = Math.max(...l.map(right)); return l.filter((e) => most - right(e) < 90).sort((a, b) => (a.compareDocumentPosition(b) & 4 ? -1 : 1))[0];
    }

    /* Does something stand right below this bubble that was there before it? */
    const inserted = (e) => {
      const f = frame(), c = column(), t = born(e), w = doc.createTreeWalker(scroller(e) || doc.body, 4); let last = e; while (last.lastChild) last = last.lastChild; w.currentNode = last;
      for (let n = w.nextNode(), k = 0; n && k < 80; n = w.nextNode()) { const p = n.parentElement; if (!n.data.trim() || !p || SKIP.test(p.tagName) || p.closest('button, [role="button"], ' + MINE)) continue; k++; if (f && (f.contains(p) || f.compareDocumentPosition(p) & 4)) return false; if (inChat(p, c, f) && seen(p)) return born(p) < t - 30; }
      return false;
    };
    /* The words themselves start in the right part of the chat, like one's own do. */
    const rightish = (e) => { const c = column(), r = doc.createRange(); r.selectNodeContents(e); const l = [...r.getClientRects()].filter((q) => q.width > 1); return !!c && l.length > 0 && Math.min(...l.map((q) => q.left)) > c.l + 0.25 * c.w; };

    function scan() {
      queued = 0; last = now(); if (over) return; view(); listen();
      /* The colours can change (light, dark), and the width. The last known bubble tells how one's own messages look now. */
      if (look && look.paint) { const t = [...turns].reverse().find((x) => x.el && x.el.isConnected && x.el.tagName === look.tag && paint(x.el)); if (t) { const p = paint(t.el), c = column(), r = t.el.getBoundingClientRect(); if (p !== look.paint) look.paint = p; if (c && r.width && Math.abs(c.r - r.right - look.inset) > 3) look.inset = c.r - r.right; } }
      const hot = waiting.size > 0 || sends.some((s) => s.sure && !s.used && now() - s.at < 6000); /* something is on its way: look at the page as it is right now */
      const raw = own(hot).filter((e) => !other.has(e)), list = raw.filter((e) => !isFile(e)), hit = new Array(list.length).fill(null);
      /* The same bubble, or the same number that the page gave it. */
      list.forEach((e, i) => { const id = idOf(e); hit[i] = byEl.get(e) || id && turns.find((t) => t.id === id && (!t.el || !t.el.isConnected || t.el === e)) || null; });
      /* A page may draw a message anew, or give it another number when it has arrived. It's still the same one if it stands in the same place with the same words. */
      const taken = new Set(hit.filter(Boolean)); list.forEach((e, i) => {
        if (hit[i]) return; let lo = -1, hi = turns.length; for (let k = i - 1; k >= 0; k--) if (hit[k]) { lo = turns.indexOf(hit[k]); break; } for (let k = i + 1; k < list.length; k++) if (hit[k]) { hi = turns.indexOf(hit[k]); break; }
        const w = said(e), t = turns.slice(lo + 1, hi).find((x) => !taken.has(x) && !(x.el && x.el.isConnected && list.includes(x.el)) && (x.how === 'hand' && !key(x.text) ? born(e) <= x.came : key(x.text) ? like(w, x.text) || part(e, x.text) : !key(w))); if (t) { hit[i] = t; taken.add(t); if (t.how === 'hand') { t.how = 'seen'; if (!key(t.text)) t.text = clean(w).trim(); if (t.n === 1) { judge(t); tell('turn', t); } } }
      });
      hit.forEach((t, i) => { if (t) { byEl.set(list[i], t); t.el = list[i]; t.id = idOf(list[i]); if (t.how === 'box') t.how = 'seen'; } });
      /* What's left after the last known one is new. It's counted in the order in which it stands there. */
      let end = -1; hit.forEach((t, i) => { if (t) end = i; }); const facts = assign(list, hit); let stop = false;
      const names = note(list);
      /* The message right beside a bubble in one direction: a counted one, or one that is just being counted. Its files and a second copy of it, as some
         pages show it for a moment, may stand between the two, but nothing else may be said there. */
      const beyond = (e, d) => { let p = e; for (let k = raw.indexOf(e) + d; k >= 0 && k < raw.length && next(raw[k], p); p = raw[k], k += d) { const i = list.indexOf(raw[k]); if (i >= 0 && hit[i]) return hit[i]; if (i >= 0 && facts[i] && facts[i].sure && !facts[i].used) return facts[i]; } return null; };
      list.forEach((e, i) => {
        if (hit[i]) return; const s = facts[i], sure = s && s.sure; if (!waiting.has(names[i])) waiting.set(names[i], now()); const ms = now() - waiting.get(names[i]), along = (t) => [born(e), ...firsts.get(key(said(e)))].some((x) => x > (t.from === undefined ? t.came : t.from) - 60 && x < t.came + 8000), same = (t) => like(said(e), t.text) || part(e, t.text);
        const near = [beyond(e, -1), beyond(e, 1)], copy = !s && sends.some((x) => x.sure && !x.bare && (x.used || facts.includes(x)) && now() - x.at < 5000 && fits(x, e) > 1); /* its words have their bubble already */
        if (!s && files.has(key(said(e)))) { beside(e); return; }
        /* Files of a message can have bubbles of their own, one for all of them or one for each. They came in after the words were sent, and nothing was
           said in between. A message of its own would have left a trace: Enter, a click on Send, or a button in the chat. Much later they are still put in
           between, and a new message always comes at the end. */
        const by = !sure && !copy && near.find((t) => t && !same(t) && (along(t) || i < end || inserted(e))); if (by) { if (ms > (by.n ? 600 : 300)) beside(e); else soon(200); return; }
        if (!sure && dropped.has(key(said(e)))) { other.add(e); return; } /* taken out by hand, and drawn anew by the page */
        if (i < end) { /* above a known one: it was there before, or it just loaded */ if (ms > 2500) { other.add(e); tell('older', clean(said(e)).trim().slice(0, 140)); } return; }
        /* Pages show a message twice for a moment, while it's on its way. Unless it was really sent again, that one waits until the first is gone. */
        const twin = turns[turns.length - 1], doubled = !sure && (copy || twin && same(twin) && (!twin.el || !twin.el.isConnected || near.includes(twin))); if (stop && !doubled) return; const later = !doubled && facts.some((x, k) => k > i && x && x.sure && !x.used && x !== s);
        if (ms >= (sure || later ? 250 : doubled ? 6000 : s ? 700 : 1300)) { const w = said(e); hit[i] = add({ text: key(w) ? w : '', proof: s, el: e, how: 'seen' }); } else { soon(sure || later ? 130 : 420); if (!doubled) stop = true; }
      });
      list.forEach((e, i) => { if (hit[i]) waiting.delete(names[i]); }); for (const n of [...waiting.keys()]) if (!names.includes(n)) waiting.delete(n);
      /* Words that were sent, but no bubble that the page marks or that looks like one's own: look for the words themselves. */
      for (const s of [...sends].sort((x, y) => y.sure - x.sure || x.at - y.at)) {
        const ms = now() - s.at; if (s.used || ms < (look ? 900 : 350)) { if (!s.used) soon(300); continue; } if (ms > 2e4) { s.used = true; continue; }
        const b = box(); if (b && !s.chip && typed < s.at && like(text(b), s.text)) { s.used = true; continue; } /* the page put it back into the box: not sent */
        if (s.chip && (known().length || look && look.paint) || !key(s.text) || !s.sure && (turns.length || key(s.text).length < 12 || sends.some((x) => x.sure && !x.chip))) continue; const marked = S && S.mine && marks && known().length > 0; if (marked && ms < 5000) { soon(600); continue; }
        const e = place(s.text, s.from); if (!e || s.chip && !rightish(e)) { soon(700); continue; } if (s.came === undefined) s.came = born(e); const el = bubble(e, s.text) || e; if (turns.some((t) => t.el && (t.el === el || t.el.contains(el))) || isFile(el)) { s.used = true; continue; }
        /* It doesn't look like the others? Then it could be a quote, so the real one gets a few seconds more. */
        if (look && look.paint && ms < 4000 && !alike(true).includes(el)) { soon(500); continue; } if (marked) marks = false; add({ text: said(el), proof: s, el: marked ? null : el, how: 'box' });
      }
      /* The run's own chat should stay open. */
      const gone = turns.length > 0 && mode() === 'no'; if (gone) { if (!lost) lost = now(); else if (now() - lost > 1500 && told !== 1) { told = 1; tell('away', true); } } else { lost = 0; if (told) { told = 0; tell('away', false); } }
    }
    /* ---------- was all of it in the picture? ---------- */
    /* Every piece of text from the first message on, and which stretch of its height has been on screen while it was recorded. Text that is still
       being written only grows at its end, so what was seen stays seen. */
    let blocks = [], todo = [], listed = -1, looked = -1e9, area = null; const views = new WeakMap();
    function pieces(first) {
      listed = now(); const set = new Set(), c = column(), f = frame(); area = scroller(first); const walk = doc.createTreeWalker(area && area !== doc.scrollingElement ? area : doc.body, 4);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (!n.data.trim()) continue; let e = n.parentElement; if (!e || set.has(e) || SKIP.test(e.tagName)) continue; if (views.has(e)) { set.add(e); continue; }
        if (!(first.contains(e) || first.compareDocumentPosition(e) & 4)) continue; for (let i = 0; i < 6 && e.parentElement && /^(inline|contents)/.test(css(e).display); i++) e = e.parentElement; if (views.has(e) || inChat(e, c, f) && !e.closest('button, [role="button"], [role="status"]')) set.add(e); if (set.size > 4000) break;
      }
      blocks = [...set]; todo = blocks.filter((e) => { const v = views.get(e); return !v || !v.full || v.len !== e.textContent.length; });
    }
    function view(again) {
      if (!turns.length || over) return; const t = now(); if (!again && t - looked < 250) return; looked = t; const first = turns[0].el && turns[0].el.isConnected ? turns[0].el : own()[0]; if (!first) return;
      if (again || listed < 0 || listed < moved && t - listed > 1200 || t - listed > 8000) pieces(first); if (!todo.length) return;
      const f = frame(), a = area && area !== doc.scrollingElement ? area.getBoundingClientRect() : { top: 0, bottom: root.innerHeight }, fr = f ? f.getBoundingClientRect() : null, top = Math.max(0, a.top), low = Math.min(root.innerHeight, a.bottom, fr && fr.top > top + 80 ? fr.top : 1e9);
      for (const e of todo) {
        const r = e.getBoundingClientRect(); if (r.width < 8 || r.height < 8 || r.bottom < top || r.top > low) continue; const len = e.textContent.length; let v = views.get(e); if (v && v.full && v.len === len) continue; if (!v || Math.abs(v.w - r.width) > 3) views.set(e, (v = { w: r.width, got: [], len, full: false })); v.len = len;
        const x = Math.max(r.top, top) - r.top, y = Math.min(r.bottom, low) - r.top; if (y - x < 4) continue; const l = []; let from = x, to = y; for (const [p, q] of v.got) if (q < from - 3 || p > to + 3) l.push([p, q]); else { from = Math.min(from, p); to = Math.max(to, q); } l.push([from, to]); v.got = l; v.full = l.some(([p, q]) => p < 4 && q > r.height - 5);
      }
    }
    /* What was never in the picture, if it's more than a line or so. */
    function missed() {
      view(true); let px = 0, words = ''; for (const e of blocks) { if (!e.isConnected || !seen(e)) continue; const v = views.get(e), r = e.getBoundingClientRect(); if (r.width < 8 || r.height < 8 || v && v.full) continue; const open = r.height - (v ? v.got.reduce((n, [p, q]) => n + q - p, 0) : 0); if (open > 7) { px += open; if (!words) words = clean(e.textContent).trim().slice(0, 60); } }
      return px > 30 ? { px, words } : null;
    }
    /* Pages fold long messages: only the first lines show, with a small arrow or "Show more". Such a message has to be open once, or nobody can
       read it in the film. The first of them that never was: */
    const clipped = (e) => { for (const x of [e, ...$$('*', e)]) { if (x.scrollHeight > x.clientHeight + 14 && x.clientHeight > 20 && /hidden|clip/.test(css(x).overflowY)) return true; } return /(\u2026|\.\.\.)$/.test(clean(said(e)).trim()) && key(said(e)).length < 0.9 * key((byEl.get(e) || { text: '' }).text).length; };
    function folded() { for (const t of turns) { if (t.open || !t.el || !t.el.isConnected || !seen(t.el)) continue; if (clipped(t.el)) return t; const r = t.el.getBoundingClientRect(); if (r.bottom > 0 && r.top < root.innerHeight) t.open = true; } return null; }
    /* Does anything stand below your last message yet? */
    function answered() {
      const t = turns[turns.length - 1]; if (!t || !t.el || !t.el.isConnected) return true; const f = frame(), box = scroller(t.el) || doc.body; try { const r = doc.createRange(); r.setStartAfter(t.el); r.setEnd(box, box.childNodes.length); if (f && box.contains(f) && t.el.compareDocumentPosition(f) & 4) r.setEndBefore(f); return key(r.toString()).length > 3 || [...(r.cloneContents().querySelectorAll('img, video, canvas, iframe') || [])].length > 0; } catch (e) { return true; }
    }
    const after = () => { const t = text(box()); if (key(t)) tried = { text: t, at: now() }; for (const ms of [0, 25, 70, 160]) root.setTimeout(() => { if (!over) listen(); }, ms); };
    const soon = (ms = 120) => { if (over) return; const t = now() + ms; if (queued && queued.t <= t) return; if (queued) root.clearTimeout(queued.id); const rest = sends.some((s) => s.sure && !s.used && now() - s.at < 6000) || waiting.size ? 120 : 260; queued = { t, id: root.setTimeout(scan, Math.max(0, Math.max(ms, rest - (now() - last)))) }; };

    /* ---------- holding back ---------- */
    /* What would be wrong with sending now? */
    function wrong() {
      if (pass > now()) return null; const way = sends.filter((x) => x.sure && !x.chip && !x.used && now() - x.at < 5000).length; if (turns.length + way >= o.limit) return { why: 'limit' }; if (!turns.length && way) return null;
      const t = text(box()), c = compare(o.prompt || '', t); if (!turns.length) return c.same ? null : { why: 'first', diff: c };
      return turns.length === 1 && turns[0].exact && c.same ? { why: 'twice' } : /^\s*(https?:\/\/|www\.)\S+\s*$/i.test(t) ? { why: 'link' } : null;
    }
    const NOT = /stop|cancel|anhalten|abbrechen|\uc911\uc9c0|\ucde8\uc18c|mic|voice|dictat|audio|record|diktier|sprach|\uc74c\uc131|\ub9c8\uc774\ud06c|attach|file|upload|photo|add|plus|more|menu|tool|emoji|gif|sticker|model|call|\ud30c\uc77c|\ucca8\ubd80|\ucd94\uac00|anh\u00e4ng|datei|hinzuf/i, GO = /\bsend|submit|senden|abschick|\ubcf4\ub0b4|\uc804\uc1a1/i;
    const name = (b) => [b.getAttribute('aria-label'), b.title, b.getAttribute('data-testid'), b.getAttribute('data-test-id'), b.id, b.name, text(b).slice(0, 30)].filter(Boolean).join(' ');
    function isSend(b) {
      if (!b || b.closest(MINE)) return false; if (S && S.send && b.matches(S.send)) return !/stop/i.test(name(b)); const f = frame(); if (!f || !f.contains(b)) return false; const n = name(b); if (GO.test(n)) return true; if (NOT.test(n)) return false; if (b.type === 'submit' && b.closest('form')) return true;
      if (b.getAttribute('aria-haspopup') || b.getAttribute('aria-expanded')) return false; const r = b.getBoundingClientRect(); return !$$('button, [role="button"]', f).some((x) => x !== b && seen(x) && !NOT.test(name(x)) && x.getBoundingClientRect().left > r.left + 4); /* the last one on the right, next to Stop and the like */
    }
    function hold(e, w) { e.preventDefault(); e.stopImmediatePropagation(); if (now() - hold.at > 500) { hold.at = now(); tell('held', w); } } hold.at = -1e9;
    const typing = (e) => { const b = box(); return b && (e.target === b || b.contains(e.target) || e.composedPath && e.composedPath().includes(b)); };
    const onKey = (e) => { if (typing(e)) { if (e.key !== 'Enter') { typed = now(); if (/^(Backspace|Delete)$/.test(e.key) || (e.ctrlKey || e.metaKey) && /^[xa]$/i.test(e.key)) tried = null; } const t = text(box()); if (key(t)) was = t; if (e.key === 'Enter' && !e.shiftKey && !e.altKey && !e.isComposing && e.keyCode !== 229 && (key(t) || turns.length >= o.limit)) { const w = wrong(); if (w) hold(e, w); else after(); } } soon(60); };
    const onPress = (e) => { const t = e.target && e.target.closest ? e.target.closest('button, [role="button"], input[type="submit"]') : null; listen(); if (t && isSend(t) && !t.disabled && t.getAttribute('aria-disabled') !== 'true') { const w = wrong(); if (w) hold(e, w); else if (key(text(box()))) after(); else if (e.type === 'click') { sends.push({ text: '', at: now(), from: now() - 30, sure: true, bare: true, used: false }); if (sends.length > 30) sends.shift(); } } if (e.type !== 'click') return; soon(60);
      /* A button in the chat, like a suggested reply: if a bubble with its words comes in now, that button sent it. */
      const f = frame(), w = t && !(f && f.contains(t)) && !t.closest(OUT) ? clean(text(t)).trim() : ''; if (key(w) && w.length < 200) { sends.push({ text: w, at: now(), from: now() - 30, sure: true, chip: true, used: false }); if (sends.length > 30) sends.shift(); } };
    const onSubmit = (e) => { const b = box(); if (b && e.target.contains && e.target.contains(b)) { listen(); const w = wrong(); if (w) hold(e, w); } };
    const onInput = () => { listen(); soon(200); };
    const evs = [['keydown', onKey], ['pointerdown', onPress], ['mousedown', onPress], ['click', onPress], ['submit', onSubmit], ['input', onInput], ['paste', () => { typed = now(); soon(80); }], ['compositionend', onInput], ['scroll', () => { if (now() - rolled > 140) { rolled = now(); view(); } }]]; evs.forEach(([n, f]) => root.addEventListener(n, f, true));

    const ob = new root.MutationObserver((list) => {
      const t = now(); let real = false, wrote = false; for (const m of list) { const at = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (!at || at.closest(MINE)) continue; real = true; if (m.type === 'characterData') fresh.set(at, t); for (const n of m.addedNodes) { if (n.nodeType === 1) { if (!n.matches(MINE)) fresh.set(n, t); } else if (n.nodeType === 3) fresh.set(at, t); } if (!wrote && (m.type === 'characterData' || m.addedNodes.length)) { const f = frame(); if (!(f && f.contains(at)) && !at.closest(OUT)) wrote = true; } }
      if (wrote) moved = t; if (real) soon();
    }); ob.observe(doc.body, { childList: true, subtree: true, characterData: true });
    if (turns.length && !known().length) for (const t of turns) { const e = key(t.text) ? place(t.text, -2) : null; if (e) { t.el = bubble(e, t.text) || e; byEl.set(t.el, t); learn(e, t.text); break; } }
    const beat = root.setInterval(() => soon(0), 300); scan();

    return {
      turns, scan, missed, answered, folded, sends: () => sends.map((x) => [x.text.slice(0, 12), Math.round(x.at), x.sure, x.used]), get state() { return live; }, get exact() { return turns.length ? turns[0].exact : null; },
      /* Is the agent still writing? A sign of the page, or words that came in the last moments. */
      busy: () => (S && S.busy && $$(S.busy).some((e) => seen(e) && !e.closest(MINE)) || $$('button, [role="button"]', frame() || doc.createElement('i')).some((b) => seen(b) && !b.disabled && /\bstop\b|anhalten|stoppen|\uc911\uc9c0/i.test([b.getAttribute('aria-label'), b.title, b.getAttribute('data-testid'), b.getAttribute('data-test-id')].join(' '))) || turns.length > 0 && now() - moved < 2500 || turns.length > 0 && sends.some((s) => s.sure && !s.chip && !s.used && now() - s.at < 6000)),
      /* Sends it anyway, once. */
      let: () => { pass = now() + 6e4; }, held: () => wrong(),
      /* A turn that wasn't one. */
      forget: (n) => { const t = turns.findIndex((x) => x.n === n); if (t < 0) return; const [x] = turns.splice(t, 1); if (x.el) { other.add(x.el); dropped.add(key(said(x.el))); } turns.forEach((y, i) => { y.n = i + 1; }); if (turns.length && turns[0].exact === undefined) judge(turns[0]); tell('turn', null); },
      /* One that wasn't seen. If its bubble turns up after all, it's this one and isn't counted again. */
      more: () => { if (turns.length < 9) add({ text: '', proof: sends.find((x) => x.sure && !x.chip && !x.used) || null, el: null, how: 'hand' }); },
      stop: () => { over = true; ob.disconnect(); root.clearInterval(beat); if (queued) root.clearTimeout(queued.id); evs.forEach(([n, f]) => root.removeEventListener(n, f, true)); }
    };
  }

  R.chat = {
    SITES, find, mode, named, probe, watch, compare, like, key, clean, text, box, frame, column, own, known, guess, alike, practice, never: () => NEVER.test(where()), place: () => where() + path(),
    get site() { return S; }, use: (id) => { S = SITES.find((s) => s.id === id) || null; look = null; marks = true; met = false; boxWas = null; return S; }, begin: () => { S = find(); return S; }
  };
})(window);
