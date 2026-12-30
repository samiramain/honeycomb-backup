/* Chat to PDF · the engine.

   It runs inside the opened share page and makes a clean paper copy of the chat there: the page's own words, pictures, fonts and
   styles, so the copy looks the same down to the line breaks. It writes no word of its own and asks no AI. What is not the chat
   stays out (side menu, header, input box, copy buttons). What is folded or can be scrolled is opened, so nothing is cut.

   1. It goes to every message and waits until it is complete: pictures there, small apps loaded, nothing turning any more.
   2. It copies the message. When all are copied it looks at every message a second time; what has changed since is copied again.
   3. It puts the copies on paper and sets the page breaks between lines, rows and pictures, never through them.
   4. It compares the copy with the page, message by message: words, pictures, tables, links, formulas, input fields. If anything is
      missing, different or added, it starts again from the beginning, more slowly, and in the end says exactly what differs.

   ChatPDF.build({ pages: 'a4' | 'long', tell }) → report     ChatPDF.restore()     ChatPDF.name(taskId, site)     ChatPDF.findId()
   It only uses DOM calls that also work on pages with a strict content security policy and Trusted Types (no innerHTML). */
(function (root) {
  'use strict';
  const doc = root.document;

  /* ---------- What the two sites are made of ----------
     turns: the messages, for each layout the site is known to use; the first one that is on the page counts.
     head:  what stands above the first message and belongs to the chat: its date (ChatGPT), its title and date (Gemini).
     out:   what the site puts around a message that is not part of it.
     maybe: what the site itself doesn't count as content. It only stays out if there is nothing but buttons in it: the line with the
            language above a piece of code and the small sign in front of a link are marked like that, too, but everybody sees them.
     room:  a row of buttons for which the site keeps space free above a table; the space goes with the buttons.
     open:  buttons that only unfold a long question.     busy: signs that something is still being loaded.
     again: the button under a photo that the site could not load.     card: small apps inside an answer; their buttons belong to them. */
  const SITES = {
    GPT: {
      host: /(^|\.)(chatgpt\.com|chat\.openai\.com)$/,
      turns: ['[data-turn-key]', '[data-conversation-transcript] > [data-message-role]', '[data-testid^="conversation-turn"]', '.messaging-root .message-list article.message-row', '[data-message-author-role]'],
      ask: '[data-message-role="user"], [data-message-author-role="user"], [data-turn-key] [data-user-message-bubble]', answer: '[data-message-role="assistant"], [data-message-author-role="assistant"], [data-markdown-text-style="assistant-message"]',
      head: ['[data-shared-content-original-timestamp]'],
      maybe: '[data-markdown-copy="exclude"]:not([role="separator"])', out: ['.turn-action-controls ~ [data-markdown-copy="exclude"]', '[data-message-actions]', '[data-assistant-message-actions]', '[data-user-message-actions]', '[data-message-content-controls]', '[data-block-actions]', '.turn-action-controls',
        '[data-testid$="turn-action-button"]', '[data-assistant-placeholder-slot]', '[data-message-attribution]', '[data-conversation-inline-beacon-slot]', '[data-conversation-ads-supplement]', '[data-code-copy-state]', '[data-testid="thread-disclaimer"]'],
      room: '[data-message-content-controls]', open: '[data-user-message-bubble] button[aria-expanded="false"]', busy: ['[data-octane-hydrate-when="visible"]'], again: '[data-user-file-attachments] [role="group"] button',
      card: '[data-d-component="box"], [data-d-component="grid"], [data-w-component="card"], [data-testid*="widget"]'
    },
    GEMINI: {
      host: /(^|\.)(gemini\.google\.com|share\.gemini\.google|g\.co)$/,
      turns: ['share-turn-viewer', '.share-turn-viewer', '[data-chat-scrollport] :is([data-test-id="user-query"], [data-test-id="model-response"])', '.conversation-container', 'user-query, model-response', '[data-testid="side-panel-deep-research-content"]', '[data-testid="shared-artifact-viewer"]', 'message-content'],
      ask: 'user-query, [data-test-id="user-query"]', answer: 'response-container, model-response, [data-test-id="model-response"], message-content',
      head: ['.share-title-section', '[data-chat-scrollport] article header'],
      maybe: '', out: ['.hide-on-print', 'message-actions', 'response-actions', '.response-container-footer', '.message-actions', 'copy-button', 'tts-control', 'tts-control-v2', '.tts', 'thumb-up-button', 'thumb-down-button', '.table-footer', '.luminous-toggle-container', '.luminous-actions-container',
        '[data-test-id="prompt-copy-button"]', '[data-test-id="copy-button"]', '[data-testid="user-turn-actions"]', '[data-testid="chat-response-action-bar"]', '[role="toolbar"]', 'user-profile-picture', '.user-icon', '.link-action-buttons', 'hallucination-disclaimer', '.edit-button-area', 'fact-check-button', '.menu-button-wrapper', 'gem-popover', '[data-orientation][data-id$="-scrollbar"]'],
      room: '', open: 'button[data-test-id="luminous-expand-button"][aria-expanded="false"], [data-testid="user-prompt-bubble"] button[aria-expanded="false"]', busy: [], again: '',
      card: 'response-element, .attachment-container, immersive-entry-chip, [data-testid*="entity"], [data-testid*="card"]'
    }
  };
  const ASKED = '[data-user-message-bubble], user-query, [data-message-author-role="user"], [data-user-message-copy], [data-test-id="user-query"]';
  const NEVER = 'script, noscript, template, style, link, meta, dialog:not([open])', KEY = ['data-turn-key', 'data-testid', 'id', 'data-turn-id', 'data-message-id'];
  const SVG = 'http://www.w3.org/2000/svg', wait = (ms) => new Promise((ok) => root.setTimeout(ok, ms)), css = (e, p) => root.getComputedStyle(e, p), px = (v) => parseFloat(v) || 0;
  const shown = (e) => e.getClientRects().length > 0 && css(e).visibility !== 'hidden', $$ = (s, e) => (s ? [...(e || doc).querySelectorAll(s)] : []);

  /* Puts a style attribute back as it was. Chrome leaves an empty one behind if it is removed without having been read first. */
  const styled = (e, was) => { if (was === null) { e.getAttribute('style'); e.removeAttribute('style'); } else e.setAttribute('style', was); };
  const here = () => { const h = root.location.hostname; const k = Object.keys(SITES).find((x) => SITES[x].host.test(h)); return k || Object.keys(SITES).find((x) => turnsOf(SITES[x]).length) || ''; };
  /* The messages that are on the page now, the outermost ones only, in their order. */
  function turnsOf(site) {
    for (const s of site.turns) { const all = $$(s).filter((e) => !e.closest('[data-cp-root]')), set = new Set(all), top = all.filter((e) => { for (let x = e.parentElement; x; x = x.parentElement) if (set.has(x)) return false; return shown(e); }); if (top.length) return top; }
    return [];
  }
  /* The list all messages stand in, and for each message the part of the list it is in: often a wrapper that carries the spacing. */
  function listOf(turns) { let e = turns[0].parentElement; while (e && e !== doc.body && !(e.contains(turns[turns.length - 1]) && turns.every((t) => e.contains(t)))) e = e.parentElement; return e; }
  function unitOf(turn, list) { let e = turn; while (e.parentElement && e.parentElement !== list) e = e.parentElement; return e; }
  const keyOf = (t) => { for (const a of KEY) if (t.getAttribute(a)) return `${a}:${t.getAttribute(a)}`; return ''; };

  /* ---------- What belongs to a message, and what doesn't ---------- */
  /* Only for screen readers: one pixel, or cut away completely ("You said:"). It isn't on the page for anyone who looks at it. */
  const unseen = (e, s) => (s.position === 'absolute' || s.position === 'fixed') && ((e.offsetWidth <= 1 && e.offsetHeight <= 1 && s.overflow !== 'visible') || /^rect\((0|1)px,? (0|1)px,? (0|1)px,? (0|1)px\)$/.test(s.clip) || /^inset\((50|100)%/.test(s.clipPath));
  /* Signs that are drawn with a font ("content_copy" appears as two sheets of paper) are no words. */
  const signFont = (s) => /symbol|icon/i.test(s.fontFamily.split(',')[0]);
  const visible = (e) => { const w = doc.createTreeWalker(e, 4); let t = ''; for (let n = w.nextNode(); n; n = w.nextNode()) { if (!/\S/.test(n.data)) continue; let ok = true; for (let x = n.parentElement; x && ok; x = x === e ? null : x.parentElement) { const s = css(x); if (s.display === 'none' || s.visibility === 'hidden' || s.opacity === '0' || unseen(x, s) || (x === n.parentElement && signFont(s))) ok = false; } if (ok) t += ` ${n.data.trim()}`; } return t.trim(); };
  const word = (t) => /[\p{L}\p{N}]/u.test(t);
  /* A button without a word on it, only a sign: copy, share, thumbs. Not inside a card, not a box to tick, and not a picture that opens large. */
  const TICK = '[role="checkbox"], [role="radio"], [role="switch"]', signOnly = (e, site) => !e.matches(TICK) && !e.querySelector(`img, video, canvas, ${TICK}`) && !e.closest(site.card) && !word(visible(e));
  function outOf(turn, site) {
    const out = new Set([...$$(site.out.join(', '), turn), ...$$(site.maybe, turn).filter((e) => !word(visible(e)) && !$$('img, svg, canvas, video', e).some((x) => x.closest(TICK) || !x.closest('button, [role="button"]')))]);
    $$('button, [role="button"], a[aria-label]', turn).forEach((b) => { if (signOnly(b, site) || (b.localName !== 'a' && ((b.closest('pre, code-block, .code-block, [data-testid="code-block"]') && !b.closest('[contenteditable]')) || (b.hasAttribute('aria-expanded') && b.closest(ASKED) && !b.querySelector('img'))))) out.add(b); });
    turn.querySelectorAll('*').forEach((e) => { if (e.namespaceURI === SVG) return; const s = css(e); if (e.matches(NEVER) || unseen(e, s) || (s.opacity === '0' && !e.querySelector('input'))) out.add(e); }); /* what only shows up under the mouse is out, too */
    return out;
  }

  /* ---------- Everything loaded ---------- */
  const scroller = (e) => { for (let x = e.parentElement; x && x !== doc.body; x = x.parentElement) if (x.scrollHeight > x.clientHeight + 40 && /auto|scroll/.test(css(x).overflowY)) return x; return doc.scrollingElement || doc.documentElement; };
  const failed = (turn, site) => $$(site.again, turn).filter((b) => shown(b) && !b.querySelector('img'));
  /* The first thing in a message that is still on its way: a picture, a part the site says is busy, a word like "Loading …", a circle
     that turns. Signs like these inside a finished card (a dot that blinks) don't count. */
  function pending(turn, site, given) {
    for (const i of $$('img', turn)) { if (i.loading === 'lazy') i.loading = 'eager'; if (!i.complete && !given.has(i) && i.getClientRects().length) return i; }
    for (const e of $$(['[aria-busy="true"]', '[role="status"]', '[role="progressbar"]', ...site.busy].join(', '), turn)) { if (given.has(e) || !e.getClientRects().length) continue; if (e.getAttribute('role') && (unseen(e, css(e)) || e.closest(site.card) || (e.parentElement && e.parentElement.querySelector('button')))) continue; return e; }
    if (turn.getAnimations) for (const a of turn.getAnimations({ subtree: true })) { const e = a.effect && a.effect.target; if (e && !given.has(e) && a.playState === 'running' && a.effect.getTiming().iterations === Infinity && e.getClientRects().length && css(e).opacity !== '0' && !e.closest(site.card)) return e; }
    return null;
  }
  async function settled(turn, site, pace, ctx) {
    let last = '', same = 0, what = null, since = 0, tries = 0;
    for (const end = Date.now() + 90000; same < 2 && Date.now() < end;) {
      const p = pending(turn, site, ctx.given);
      if (p) {
        if (p !== what) { what = p; since = Date.now(); } same = 0; const r = p.getBoundingClientRect(); if (r.bottom < 0 || r.top > root.innerHeight) p.scrollIntoView({ block: 'center', behavior: 'instant' });
        if (Date.now() - since > ctx.patience) { ctx.given.add(p); if (p.localName === 'img' || p.getAttribute('aria-busy') === 'true' || p.getAttribute('role') === 'status') ctx.late.push(p); ctx.patience = 2500; } await wait(Math.max(50, pace)); continue;
      }
      const f = failed(turn, site); if (f.length && tries < 3) { tries++; f.forEach((b) => b.click()); same = 0; await wait(700 * tries); continue; }
      const now = `${turn.isConnected} ${Math.round(turn.getBoundingClientRect().height)} ${turn.textContent.length} ${$$('img, iframe', turn).length}`; same = now === last ? same + 1 : 0; last = now; await wait(pace);
    }
    await Promise.all($$('img', turn).filter((i) => i.complete && i.naturalWidth).map((i) => Promise.race([i.decode().catch(() => {}), wait(1500)])));
  }

  /* ---------- The copy of one message ---------- */
  let serial = 0;
  function read(unit, site) {
    const out = outOf(unit, site), twin = unit.cloneNode(true), drop = [], todo = [], frames = [], n = ++serial;
    const pair = (o, c, inSvg) => {
      if (o.nodeType !== 1) return;
      const svg = o.namespaceURI === SVG;
      if (!svg) {
        const s = css(o); if (out.has(o) || s.display === 'none') { drop.push(c); if (site.room && o.matches(site.room) && c.parentElement) c.parentElement.style.setProperty('padding-top', '0px', 'important'); return; }
        settle(o, c, s, todo, frames);
      }
      if (o.shadowRoot && c.attachShadow && !c.shadowRoot) { const sh = c.attachShadow({ mode: 'open' }); o.shadowRoot.childNodes.forEach((x) => sh.appendChild(x.cloneNode(true))); try { sh.adoptedStyleSheets = [...o.shadowRoot.adoptedStyleSheets]; } catch (e) { /* made in another document */ } }
      const a = o.childNodes, b = [...c.childNodes]; for (let i = 0; i < a.length; i++) pair(a[i], b[i], svg || inSvg);
    };
    pair(unit, twin, false); drop.forEach((x) => x.remove()); twin.classList.add('cp-turn'); rename(twin, n);
    const left = []; out.forEach((e) => { for (let x = e.parentElement; x && x !== unit.parentElement; x = x.parentElement) if (out.has(x)) return; const s = css(e); if (!shown(e) || unseen(e, s) || s.opacity === '0') return; const t = visible(e); if (word(t)) left.push(short(t)); }); /* the words that stay out, so that nothing disappears in silence */
    return { unit, twin, todo, frames, left, was: seen(unit, out), drawn: drawn(unit, out, ASKED), said: said(unit, site), failed: failed(unit, site).length };
  }
  const said = (e, site) => { const c = (s) => $$(s, e).length + (e.matches(s) ? 1 : 0); return (site.ask ? c(site.ask) : 0) + (c(site.answer) ? 1 : 0) || 1; };
  /* The page offers some pictures in several sizes and shows a small one on a small screen. Paper is finer: the first one with twice the width, or the largest. */
  function sharpest(i) {
    const set = i.srcset || (i.parentElement && i.parentElement.localName === 'picture' && ($$('source[srcset]', i.parentElement).find((s) => (!s.media || root.matchMedia(s.media).matches) && (!s.type || !/avif|jxl/.test(s.type))) || {}).srcset) || ''; if (!set || !i.offsetWidth) return '';
    const l = set.split(/,\s+/).map((x) => x.trim().split(/\s+/)).filter((x) => x[0]).map(([u, d = '1x']) => ({ u: new root.URL(u, doc.baseURI).href, w: /w$/.test(d) ? parseFloat(d) : parseFloat(d) * i.offsetWidth })).sort((a, b) => a.w - b.w); return ((l.find((x) => x.w >= i.offsetWidth * 2) || l[l.length - 1]) || {}).u || '';
  }
  /* What a plain copy of the HTML would lose: what was typed or chosen, what was drawn, what is folded or scrolled away. */
  function settle(o, c, s, todo, frames) {
    const t = o.localName, set = (k, v) => c.style.setProperty(k, v, 'important');
    const still = (url) => { const i = doc.createElement('img'); i.src = url; i.alt = o.getAttribute('aria-label') || ''; i.setAttribute('data-cp-drawn', ''); i.className = o.className; i.style.cssText = `${o.style.cssText};width:${o.offsetWidth}px;height:${o.offsetHeight}px;object-fit:${s.objectFit}`; c.replaceWith(i); };
    if (t === 'img') { const src = o.currentSrc || o.src, best = sharpest(o); if (best && best !== src) c.dataset.cpBest = best; c.removeAttribute('srcset'); c.removeAttribute('sizes'); c.loading = 'eager'; c.decoding = 'sync'; if (src) c.src = src; if (o.parentElement && o.parentElement.localName === 'picture') todo.push(() => c.parentElement && c.parentElement.querySelectorAll('source').forEach((x) => x.remove())); }
    else if (t === 'input') { if (/checkbox|radio/.test(o.type)) c.toggleAttribute('checked', o.checked); else if (o.type !== 'password' && o.type !== 'file') c.setAttribute('value', o.value); }
    else if (t === 'textarea') c.textContent = o.value;
    else if (t === 'select') [...c.options].forEach((x, i) => x.toggleAttribute('selected', o.options[i].selected));
    else if (t === 'canvas') todo.push(() => { let url = ''; try { url = o.toDataURL('image/png'); } catch (e) { /* drawn from another site */ } const blank = doc.createElement('canvas'); blank.width = o.width; blank.height = o.height; if (!url || url === blank.toDataURL('image/png')) frames.push(borrow(o, c)); else still(url); });
    else if (t === 'video') { if (o.videoWidth) todo.push(() => { const k = doc.createElement('canvas'); k.width = o.videoWidth; k.height = o.videoHeight; try { k.getContext('2d').drawImage(o, 0, 0); still(k.toDataURL('image/png')); } catch (e) { frames.push(borrow(o, c)); } }); }
    else if (/^(iframe|object|embed)$/.test(t) && o.offsetWidth > 20 && o.offsetHeight > 20) frames.push(borrow(o, c));
    if (s.position === 'fixed' || s.position === 'sticky') { /* a bar that stays in view needs its own background on the screen; on paper the same colour twice would only leave a hairline */
      set('position', 'relative'); set('inset', 'auto'); const p = o.parentElement && css(o.parentElement); if (p && s.backgroundColor === p.backgroundColor && s.backgroundImage === p.backgroundImage) c.dataset.cpFlat = '';
    }
    if (s.animationName !== 'none' && (/infinite/.test(s.animationIterationCount) || (s.animationTimeline && s.animationTimeline !== 'auto'))) set('animation', 'none'); /* what moves without end or with the scroll bar stands still */
    if (s.contentVisibility !== 'visible' || s.containIntrinsicSize !== 'none') { set('content-visibility', 'visible'); set('contain-intrinsic-size', 'none'); }
    const scrolls = (v) => /auto|scroll/.test(v), taller = o.scrollHeight - o.clientHeight > 3, wider = o.scrollWidth - o.clientWidth > 3, clamp = s.webkitLineClamp && s.webkitLineClamp !== 'none', plain = () => { set('mask-image', 'none'); set('-webkit-mask-image', 'none'); };
    if (o.clientHeight && taller && (scrolls(s.overflowY) || (o.closest(ASKED) && (clamp || /hidden|clip/.test(s.overflowY))))) { set('max-height', 'none'); set('height', 'auto'); set('overflow-y', 'visible'); plain(); if (clamp) { set('-webkit-line-clamp', 'none'); set('display', 'block'); } }
    if (o.clientWidth && wider && scrolls(s.overflowX)) { c.dataset.cpWide = ''; set('overflow-x', 'visible'); }
    if (scrolls(s.overflowX) || scrolls(s.overflowY)) { plain(); if (!wider && !taller) set('overflow', 'visible'); }
  }
  /* A part that can't be copied, only moved: a small app in a frame. It goes onto the paper as it is, without loading again, and back
     to its place afterwards. */
  function borrow(o, c) {
    const place = doc.createElement('span'); place.hidden = true; const w = o.offsetWidth, h = o.offsetHeight, before = o.getAttribute('style');
    const put = (parent, node, ref) => (parent.moveBefore && parent.isConnected && node.isConnected ? parent.moveBefore(node, ref) : parent.insertBefore(node, ref));
    return { go: () => { if (!o.isConnected || !c.isConnected) return; o.parentNode.insertBefore(place, o); put(c.parentNode, o, c); c.remove(); for (const [k, v] of [['box-sizing', 'border-box'], ['width', `${w}px`], ['height', `${h}px`]]) o.style.setProperty(k, v, 'important'); }, back: () => { if (!place.isConnected) return; put(place.parentNode, o, place); place.remove(); styled(o, before); } };
  }
  /* Names inside a drawing (colour runs, cut-outs) have to be unique, or the copy would borrow them from the hidden original. */
  function rename(twin, n) {
    const ids = new Map(); $$('svg [id]', twin).forEach((e) => { ids.set(e.id, `cp${n}-${e.id}`); e.id = ids.get(e.id); }); if (!ids.size) return;
    $$('svg, svg *', twin).forEach((e) => { for (const a of [...e.attributes]) { if (a.name === 'id') continue; let v = a.value.replace(/url\((["']?)#([^)"']+)\1\)/g, (m, q, id) => (ids.has(id) ? `url(#${ids.get(id)})` : m)); if (/href$/.test(a.name) && v[0] === '#' && ids.has(v.slice(1))) v = '#' + ids.get(v.slice(1)); if (v !== a.value) a.value = v; } });
  }

  /* ---------- What someone sees ---------- */
  /* Read by the browser itself, not by the code that made the copy: on the page (without what stays out), and later on the paper. */
  function seen(e, out) {
    if (out) out.forEach((x) => x.setAttribute('data-cp-out', '')); const vis = (s) => $$(s, e).filter((x) => shown(x) && !x.closest('.cp-gap')); /* my own empty blocks don't count */
    const pics = vis('img:not([data-cp-drawn])').filter((i) => i.offsetWidth > 5), big = (x) => x.offsetWidth > 20, apps = vis('iframe, object, embed').filter(big);
    const r = { text: e.innerText, pics: pics.map((i) => i.dataset.cpSrc || i.currentSrc || i.src), broken: pics.filter((i) => !(i.complete && i.naturalWidth)).length, drawn: vis('canvas, video, img[data-cp-drawn]').filter(big).length, tables: vis('table').length, rows: vis('tr').length, cells: vis('td, th').length, links: vis('a[href]').map((a) => a.getAttribute('href')),
      maths: vis('.katex, math:not(.katex math), mjx-container').length, frames: apps.length, sizes: apps.map((x) => `${x.offsetWidth}×${x.offsetHeight}`), code: vis('pre, code-block:not(:has(pre)), [data-testid="code-block"]:not(:has(pre))').length, fields: vis('input, select, textarea').map((x) => `${x.localName} ${x.type === 'checkbox' || x.type === 'radio' ? x.checked : x.value} ${x.placeholder || ''}`) };
    if (out) out.forEach((x) => x.removeAttribute('data-cp-out')); return r;
  }
  /* The words as they are drawn, for the comparison with the finished PDF: chosen options and typed text count. Numbers of lists and
     words that a style sheet adds are kept apart, and so is what the page itself cuts off with "…"; those may be there or not. This one stands
     alone, so that it can also be used inside a card in a frame. */
  function drawn(top, out, open) {
    const words = [], extra = [], range = document.createRange(), css = (e, p) => getComputedStyle(e, p), text = (s) => { if (/\S/.test(s || '')) words.push(s); };
    const roman = (n) => [['m', 1000], ['cm', 900], ['d', 500], ['cd', 400], ['c', 100], ['xc', 90], ['l', 50], ['xl', 40], ['x', 10], ['ix', 9], ['v', 5], ['iv', 4], ['i', 1]].reduce((r, [s, v]) => { while (n >= v) { r += s; n -= v; } return r; }, '');
    const visit = (n, off) => {
      if (n.nodeType === 3) { if (!/\S/.test(n.data)) return; range.selectNodeContents(n); if ([...range.getClientRects()].some((r) => r.width > 0.5 && r.height > 0.5)) (off || /symbol|icon/i.test(css(n.parentElement).fontFamily.split(',')[0]) ? extra : words).push(n.data); return; }
      if (n.nodeType !== 1 || (out && out.has(n)) || /^(script|style|noscript|template)$/.test(n.localName)) return; const s = css(n); if (s.display === 'none' || s.visibility === 'hidden' || s.opacity === '0' || (s.position === 'absolute' && n.offsetWidth <= 1 && n.offsetHeight <= 1) || (s.position === 'absolute' && /^rect\([01]px,? [01]px,? [01]px,? [01]px\)$/.test(s.clip))) return;
      for (const p of ['::before', '::after']) { const c = css(n, p).content; for (const m of c.matchAll(/"((?:[^"\\]|\\.)*)"/g)) extra.push(m[1]); if (/counter/.test(c) && n.parentElement) extra.push(String([...n.parentElement.children].indexOf(n) + 1)); }
      if (s.display === 'list-item' && !/none|disc|circle|square/.test(s.listStyleType)) { const l = n.parentElement, i = [...l.children].filter((x) => x.localName === n.localName).indexOf(n), v = n.hasAttribute('value') ? n.value : (l.start || 1) + i; const t = s.listStyleType; extra.push(/roman/.test(t) ? roman(v) : /alpha|latin/.test(t) ? String.fromCharCode(97 + ((v - 1) % 26)) : String(v)); }
      if (n.localName === 'select') { text([...n.selectedOptions].map((o) => o.text).join(' ')); return; } if (n.localName === 'input') { if (!/checkbox|radio|hidden|password|range|color/.test(n.type)) text(n.value || n.placeholder); return; } if (n.localName === 'textarea') { text(n.value || n.placeholder); return; }
      const less = off || (((/hidden|clip/.test(s.overflowX) && n.scrollWidth - n.clientWidth > 1) || (/hidden|clip/.test(s.overflowY) && n.scrollHeight - n.clientHeight > 3)) && n.clientWidth > 0 && !(open && n.closest(open))); n.childNodes.forEach((c) => visit(c, less));
    };
    visit(top, false); return { words: words.join('\n'), extra: extra.join('\n') };
  }

  /* ---------- The page around the copy ---------- */
  let undo = [], state = null;
  const sheet = (text) => { const s = new root.CSSStyleSheet(); s.replaceSync(text); doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, s]; undo.push(() => { doc.adoptedStyleSheets = doc.adoptedStyleSheets.filter((x) => x !== s); }); return s; };
  /* On paper a page is narrower, and its rules for printing, for small screens and for dark screens would change the look. So every
     rule keeps what it says right now, on this screen, in daylight. */
  async function freeze() {
    for (const l of $$('link[rel~="stylesheet"][href]')) { /* a style sheet from another address can only be read if it is asked for by name */
      let ok = true; try { ok = !!(l.sheet && l.sheet.cssRules); } catch (e) { ok = false; } if (ok || !l.sheet || /\/\/fonts\.googleapis\.com\//.test(l.href)) continue;
      const twin = l.cloneNode(); twin.crossOrigin = 'anonymous'; const came = await new Promise((r) => { twin.onload = () => r(true); twin.onerror = () => r(false); l.after(twin); root.setTimeout(() => r(false), 4000); });
      if (came) { l.disabled = true; undo.push(() => { l.disabled = false; twin.remove(); }); } else twin.remove();
    }
    const says = (q) => (root.matchMedia(q.replace(/\(\s*prefers-color-scheme\s*:\s*dark\s*\)/gi, '(max-width: 0px)').replace(/\(\s*prefers-color-scheme\s*:\s*light\s*\)/gi, '(min-width: 0px)')).matches ? 'all' : 'not all');
    const set = (m) => { const was = m.mediaText, now = says(was); if (now === was) return; m.mediaText = now; undo.push(() => { m.mediaText = was; }); };
    const walk = (rules) => { for (const r of rules) { if (r.media && r.media.mediaText !== undefined && r.type === 4) set(r.media); if (r.cssRules) walk(r.cssRules); } };
    for (const s of [...doc.styleSheets, ...doc.adoptedStyleSheets]) { try { if (s.media && s.media.mediaText && s.media.mediaText !== 'all') set(s.media); walk(s.cssRules); } catch (e) { /* can't be read */ } }
  }
  /* Paper is white, whatever the reader's own theme is. */
  function daylight(boxes) {
    for (const e of new Set([doc.documentElement, doc.body, ...boxes])) {
      const cls = e.getAttribute('class'), st = e.getAttribute('style'), themed = [...e.attributes].filter((a) => /^data-.*(theme|mode|scheme|style)$/.test(a.name) && /dark/i.test(a.value)).map((a) => [a.name, a.value]), dark = [...e.classList].filter((c) => /^(dark|dark-theme|theme-dark)$/i.test(c));
      if (e !== doc.documentElement && !dark.length && !themed.length) continue;
      dark.forEach((c) => e.classList.replace(c, c.replace(/dark/i, 'light'))); themed.forEach(([a, v]) => e.setAttribute(a, v.replace(/dark/i, 'light'))); e.style.setProperty('color-scheme', 'only light', 'important');
      undo.push(() => { if (cls === null) e.removeAttribute('class'); else e.setAttribute('class', cls); themed.forEach(([a, v]) => e.setAttribute(a, v)); styled(e, st); });
    }
  }
  /* If the words are still light after that, the page has a theme that can't be switched: then the paper takes the page's own colour. */
  const bright = (c) => { const m = (c.match(/[\d.]+/g) || []).map(Number); return m.length < 3 ? 0 : /^color/.test(c) ? 0.21 * m[0] + 0.72 * m[1] + 0.07 * m[2] : (0.21 * m[0] + 0.72 * m[1] + 0.07 * m[2]) / 255; };
  const ground = (list) => { for (let e = list; e; e = e.parentElement) { const b = css(e).backgroundColor; if (b && b !== 'transparent' && !/, 0\)$/.test(b)) return b; } return '#0d0d0d'; };
  function paperColour(bed, own) {
    const n = {}, w = doc.createTreeWalker(bed, 4); for (let t = w.nextNode(), i = 0; t && i < 600; t = w.nextNode(), i++) { const s = t.data.trim().length; if (s && !t.parentElement.closest('pre, code-block, button')) { const c = css(t.parentElement).color; n[c] = (n[c] || 0) + s; } }
    return bright(Object.keys(n).sort((a, b) => n[b] - n[a])[0] || 'rgb(0, 0, 0)') < 0.6 ? '#ffffff' : own;
  }
  const READ = `html, body { scroll-behavior: auto !important; } [data-cp-out] { display: none !important; } [data-cp-see], [data-cp-see] * { content-visibility: visible !important; }`;
  const FLAT = 'min-height: 0 !important; max-height: none !important; height: auto !important; min-width: 0 !important; max-width: none !important; inset: auto !important; overflow: visible !important; transform: none !important; opacity: 1 !important; background: none !important; content-visibility: visible !important; contain: none !important; list-style: none !important; -webkit-mask: none !important; mask: none !important; animation: none !important; filter: none !important;';
  const PAPER = (w, h, pad, colour, n) => `
    @page { size: ${w}px ${h}px; margin: 0; }
    html[data-cp], html[data-cp] body { display: block !important; position: static !important; inset: auto !important; width: auto !important; min-width: 0 !important; max-width: none !important; height: auto !important; min-height: 0 !important; max-height: none !important; margin: 0 !important; padding: 0 !important; overflow: visible !important; transform: none !important; contain: none !important; background: ${colour} !important; }
    html[data-cp] body > *:not([data-cp-root]):not([data-cp-panel]) { display: none !important; }
    [data-cp-root] { display: block !important; position: relative !important; box-sizing: border-box !important; width: ${w}px !important; height: ${n ? `${n * h - 1}px` : 'auto'} !important; margin: 0 auto !important; padding: ${pad}px 0 0 !important; overflow: clip !important; background: ${colour} !important; }
    [data-cp-root], [data-cp-root] *, [data-cp-root] *::before, [data-cp-root] *::after { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; animation-duration: 0s !important; animation-delay: 0s !important; animation-iteration-count: 1 !important; animation-fill-mode: both !important; transition: none !important; }
    [data-cp-root] * { break-before: auto !important; break-after: auto !important; break-inside: auto !important; orphans: 1 !important; widows: 1 !important; content-visibility: visible !important; } [data-cp-root] thead, [data-cp-root] tfoot { display: table-row-group; }
    [data-cp-chain] { display: block !important; position: static !important; float: none !important; margin: 0 !important; padding: 0 !important; border: 0 !important; box-shadow: none !important; ${FLAT} }
    [data-cp-bed] { position: static !important; margin-top: 0 !important; margin-bottom: 0 !important; margin-right: 0 !important; padding-top: 0 !important; padding-bottom: 0 !important; box-sizing: border-box !important; ${FLAT} }
    [data-cp-root] .cp-turn { position: relative !important; inset: auto !important; transform: none !important; height: auto !important; min-height: 0 !important; max-height: none !important; contain: none !important; }
    [data-cp-flat], [data-cp-flat]::before, [data-cp-flat]::after { background: none !important; }
    [data-cp-wrap] { white-space: pre-wrap !important; overflow-wrap: anywhere !important; } [data-cp-thin] { width: auto !important; min-width: 0 !important; max-width: 100% !important; flex: 1 1 0 !important; }
    .cp-gap { display: block !important; float: none !important; clear: both; min-width: 0; margin: 0 !important; padding: 0 !important; border: 0 !important; background: none !important; grid-column: 1 / -1; flex: none !important; } tr.cp-gap { display: table-row !important; } tr.cp-gap[hidden] { visibility: collapse; } .cp-gap[hidden]:not(tr) { display: none !important; } .cp-gap > td { padding: 0 !important; border: 0 !important; background: none !important; }
    .cp-edge { position: absolute !important; left: 0; width: ${w}px; background: ${colour}; z-index: 2147483000; } /* the lower margin of one page and the upper margin of the next */
    @media screen { html[data-cp], html[data-cp] body { background: #e4e3df !important; } [data-cp-root] { margin: 28px auto 60px !important; box-shadow: 0 1px 3px rgba(0,0,0,.14), 0 14px 44px rgba(0,0,0,.16); } [data-cp-root] { margin-left: var(--cp-left, auto) !important; zoom: var(--cp-zoom, 1); } .cp-edge::after { content: ''; position: absolute; left: -40px; right: -40px; top: calc(var(--at) - 5px); height: 10px; background: #e4e3df; } }`;

  /* The boxes the messages stood in come along, without anything else in them: colours, fonts and rules depend on them. */
  function house(list, base, tight) {
    let at = base; const chain = []; for (let x = list; x && x !== doc.body; x = x.parentElement) chain.unshift(x);
    chain.forEach((x) => { const c = x.cloneNode(false), s = css(x); c.removeAttribute('id'); c.removeAttribute('data-cp-see'); c.setAttribute(x === list ? 'data-cp-bed' : 'data-cp-chain', ''); if (s.containerType && s.containerType !== 'normal') { c.style.setProperty('width', `${x.clientWidth}px`, 'important'); c.style.setProperty('container-type', s.containerType, 'important'); } at.appendChild(c); at = c; });
    if (/reverse/.test(css(list).flexDirection)) at.style.setProperty('flex-direction', 'column', 'important'); /* newest first in the page's code, but not on the screen */
    at.style.setProperty('width', `${Math.ceil(list.getBoundingClientRect().width || root.innerWidth) + (tight ? 1 : 0)}px`, 'important'); return at;
  }
  /* A PDF can't hold WebP or AVIF photos: the browser would store every single pixel, ten times the size. So such a photo goes in as a
     JPEG with all its pixels, and only if the result is the same picture. Drawings, screenshots without loss and PNGs stay as they are. */
  async function slim(img) {
    if (img.dataset.cpBest) { const best = img.dataset.cpBest, was = img.src, t = new root.Image(); delete img.dataset.cpBest; try { t.src = best; await t.decode(); if (t.naturalWidth > img.naturalWidth && Math.abs(t.naturalWidth / t.naturalHeight - img.naturalWidth / img.naturalHeight) < 0.02) { img.dataset.cpSrc = was; img.src = best; await img.decode(); } } catch (e) { if (img.src !== was) { img.src = was; delete img.dataset.cpSrc; } } }
    if (img.naturalWidth * img.naturalHeight < 150000 || !/^(blob:|data:image\/(webp|avif)|https?:)/.test(img.src)) return;
    try {
      const blob = await (await root.fetch(img.src)).blob(); if (!/webp|avif/.test(blob.type)) return; const head = new Uint8Array(await blob.slice(0, 64).arrayBuffer()); if (String.fromCharCode(...head).includes('VP8L')) return;
      const w = img.naturalWidth, h = img.naturalHeight, draw = (x, a, b) => { const c = doc.createElement('canvas'); c.width = a; c.height = b; const g = c.getContext('2d', { willReadFrequently: a < 200 }); g.drawImage(x, 0, 0, a, b); return a < 200 ? g.getImageData(0, 0, a, b).data : c; }, was = draw(img, 96, 96);
      for (let i = 3; i < was.length; i += 4) if (was[i] < 250) return; const jpg = await new Promise((ok) => draw(img, w, h).toBlob(ok, 'image/jpeg', 0.95)); if (!jpg || jpg.size > blob.size * 9) return;
      const url = root.URL.createObjectURL(jpg), test = new root.Image(); undo.push(() => root.URL.revokeObjectURL(url)); test.src = url; await test.decode(); const now = draw(test, 96, 96); let off = 0; for (let i = 0; i < was.length; i++) off += Math.abs(was[i] - now[i]); if (test.naturalWidth !== w || test.naturalHeight !== h || off / was.length > 1.5) return;
      const before = img.src; if (!img.dataset.cpSrc) img.dataset.cpSrc = before; img.src = url; try { await img.decode(); } catch (e) { img.src = before; }
    } catch (e) { /* the photo stays as it is */ }
  }
  /* From where to where the chat really goes: the outer edges of its words and pictures. */
  function span(bed) {
    let l = Infinity, r = -Infinity; const see = (b) => { if (b.width > 0 && b.height > 0) { l = Math.min(l, b.left); r = Math.max(r, b.right); } }, range = doc.createRange(), walk = doc.createTreeWalker(bed, 4);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) if (/\S/.test(n.data) && !n.parentElement.closest('[data-cp-wide]')) { range.selectNodeContents(n); for (const b of range.getClientRects()) see(b); }
    $$('*', bed).forEach((e) => { const wide = e.closest('[data-cp-wide]'); if (wide && wide !== e) return; const s = css(e); if (wide || /^(img|canvas|video|iframe|table|input|select|textarea)$/.test(e.localName) || px(s.borderTopWidth) || (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent')) see(e.getBoundingClientRect()); }); return [l, r];
  }
  /* A table that is wider than the page gets smaller as a whole; so does code with long lines. Only if it became too small to read, its
     lines wrap instead. */
  function fit(bed, room) {
    /* How much smaller lines of code have to be, so that there is the same room behind the longest one as in front of them, up to the edge of the box they stand in. */
    const roomy = (e) => {
      const q = doc.createRange(), w = doc.createTreeWalker(e, 4); let l = Infinity, r = -Infinity, b = e; for (let n = w.nextNode(); n; n = w.nextNode()) if (/\S/.test(n.data)) { q.selectNodeContents(n); for (const c of q.getClientRects()) { l = Math.min(l, c.left); r = Math.max(r, c.right); } }
      while (b !== bed && !boxed(css(b))) b = b.parentElement; const o = b.getBoundingClientRect(), z = e.getBoundingClientRect().left; return b === bed || r <= z ? 1 : (o.right - Math.min(Math.max(l - o.left, 0), 28) - z) / (r - z);
    };
    $$('[data-cp-wide]', bed).forEach((e) => {
      const inner = $$('table, pre, code, .katex-display, math', e)[0] || e, have = Math.min(e.clientWidth || room, room), need = Math.max(e.scrollWidth, inner.getBoundingClientRect().width); if (need <= have + 2) return; const k = have / need;
      if (e.querySelector('table')) { e.style.setProperty('zoom', String(Math.max(0.5, k)), 'important'); return; }
      if (e.matches('pre, code') || e.querySelector('pre, code') || e.closest('pre')) {
        const small = Math.min(k, roomy(e)); if (small >= 0.68) { e.style.setProperty('zoom', String(small), 'important'); return; }
        [e, ...$$('*', e)].forEach((x) => { const s = css(x); if (/pre|nowrap/.test(s.whiteSpace)) x.setAttribute('data-cp-wrap', ''); if (x !== e && s.display !== 'inline' && (x.querySelector('pre, code') || x.matches('pre'))) x.setAttribute('data-cp-thin', ''); }); return;
      }
      const row = [e, ...$$('*', e)].find((x) => /flex/.test(css(x).display) && x.children.length > 1 && x.scrollWidth > have); if (row) { const g = css(row).columnGap; row.style.setProperty('flex-wrap', 'wrap', 'important'); row.style.setProperty('row-gap', g === 'normal' ? '12px' : g, 'important'); row.style.setProperty('width', 'auto', 'important'); } else e.style.setProperty('zoom', String(Math.max(0.5, k)), 'important');
    });
  }

  /* A box that cuts off its own content on the page, like a title that is shortened after two lines. */
  const shut = (e) => e.clientHeight && e.scrollHeight - e.clientHeight > 3 && css(e).overflowY !== 'visible';
  /* What the printer would lay out in another way than the screen. A box that cuts off its content keeps its height: the printer reckons with
     the hidden part, too. A cell in the middle of its row, or on one line with its neighbours, would jump as soon as one of them gets longer;
     so the distance it has now becomes a fixed one. */
  function level(bed) {
    const closed = $$('*', bed).filter((e) => e.namespaceURI !== SVG && shut(e)), high = closed.map((e) => css(e).height); closed.forEach((e, i) => { if (!/px$/.test(high[i])) return; e.style.setProperty('height', high[i], 'important'); if (/flex/.test(css(e.parentElement).display) && /column/.test(css(e.parentElement).flexDirection)) e.style.setProperty('flex', '0 0 auto', 'important'); });
    const range = doc.createRange(), cells = $$('td, th', bed).filter((c) => css(c).verticalAlign !== 'top' && c.childNodes.length), tops = () => cells.map((c) => { range.selectNodeContents(c); return range.getBoundingClientRect().top - c.getBoundingClientRect().top; });
    const was = tops(), pads = cells.map((c) => px(css(c).paddingTop)); cells.forEach((c) => c.style.setProperty('vertical-align', 'top', 'important')); const now = tops(); cells.forEach((c, i) => { if (Math.abs(was[i] - now[i]) > 0.1) c.style.setProperty('padding-top', `${pads[i] + was[i] - now[i]}px`, 'important'); });
  }

  /* ---------- Pages ----------
     Every break is set here, before printing, between two lines, rows, cards or messages: the rest of the page is filled up with an
     empty block, so that what comes next starts at the top of the following page. A printer cuts away free space where a page ends, and
     moves a whole card if the page ends in its padding. So a page may only end in such an empty block: then nothing moves any more when it
     is printed, and nothing can run into something else. */
  const ATOM = /^(img|svg|canvas|video|iframe|object|embed|input|select|textarea|button|hr|math|progress|meter|caption)$/, INLINE = /^inline/;
  const boxed = (s) => !!(px(s.borderTopWidth) || px(s.borderLeftWidth) || s.boxShadow !== 'none' || (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'rgb(255, 255, 255)'));
  const blocky = (e) => [...e.children].some((c) => { const d = css(c).display; return d !== 'none' && (!INLINE.test(d) || blocky(c)); });
  function paginate(base, H, pad) {
    const zero = () => base.getBoundingClientRect().top, area = H - 2 * pad, ends = () => Math.max(0, ...$$('[data-cp-bed]', base).map((b) => box(b).bottom)); let limit = 0, next = 0, start = 0, over = 0, force = false, moves = 0, pages = 1, sent = {}; const held = new WeakSet(), pinned = new WeakSet(), loose = new WeakMap(), made = [];
    const box = (e) => { const b = e.getBoundingClientRect(), z = zero(); return { top: b.top - z, bottom: b.bottom - z, left: b.left, right: b.right }; };
    /* What stands in an element, from top to bottom: other elements, and runs of text with everything in their lines. */
    const items = (el) => {
      const out = []; let run = null; const inRun = (n) => { if (!run) { run = { nodes: [] }; out.push(run); } run.nodes.push(n); };
      const add = (n) => {
        if (n.nodeType === 3) { if (/\S/.test(n.data)) inRun(n); return; } if (n.nodeType !== 1 || n.localName === 'br' || n.classList.contains('cp-edge')) return; const s = css(n);
        if (s.display === 'none' || s.position === 'absolute' || s.position === 'fixed') return; if (s.display === 'contents' || n.hasAttribute('data-cp-chain') || /^table-(row|header|footer)-group$/.test(s.display) || (s.display === 'inline' && n.namespaceURI !== SVG && blocky(n))) { n.childNodes.forEach(add); return; }
        if (INLINE.test(s.display) && !(s.display !== 'inline' && n.getBoundingClientRect().height > 90 && !ATOM.test(n.localName))) { inRun(n); return; } run = null; out.push({ node: n });
      };
      el.childNodes.forEach(add);
      return out.map((x) => { if (x.node) return Object.assign(x, box(x.node)); const range = doc.createRange(), z = zero(); let t = Infinity, b = -Infinity; x.nodes.forEach((n) => { range.selectNode(n); for (const q of range.getClientRects()) if (q.height) { t = Math.min(t, q.top - z); b = Math.max(b, q.bottom - z); } }); return Object.assign(x, { top: t, bottom: b }); }).filter((x) => x.bottom > x.top);
    };
    const beside = (el, l) => { const s = css(el), rows = /grid/.test(s.display) || (/flex/.test(s.display) && !/column/.test(s.flexDirection)); return l.some((x, i) => { const y = l[i - 1]; return i && x.node && y.node && x.top < y.bottom - 4 && (rows || x.left > y.right - 2 || x.right < y.left + 2); }); };
    /* The lines of a run: where each one is, and at which character it begins. */
    const lines = (run) => {
      const z = zero(), out = [], range = doc.createRange(); const piece = (t, b, l, node, at) => { const cur = out[out.length - 1]; if (cur && t < cur.bottom - Math.min(4, (cur.bottom - cur.top) / 2) && !(l < cur.left - 1 && t > cur.top + (cur.bottom - cur.top) * 0.6)) { cur.top = Math.min(cur.top, t); cur.bottom = Math.max(cur.bottom, b); cur.left = Math.min(cur.left, l); } else out.push({ top: t, bottom: b, left: l, node, at, first: t }); };
      const text = (n) => {
        range.selectNodeContents(n); const q = [...range.getClientRects()].filter((c) => c.width || c.height); if (!q.length) return; const len = n.length, topAt = (i) => { range.setStart(n, i); range.setEnd(n, Math.min(i + 1, len)); const c = [...range.getClientRects()].pop(); return c ? c.top : null; };
        let from = 0, k = 0; while (from < len && /\s/.test(n.data[from]) && topAt(from) === null) from++;
        for (const c of q) { if (k) { let a = from, b = len - 1; const under = (i) => { let t = null; for (let j = i; j <= b && t === null; j++) t = topAt(j); return t !== null && t >= c.top - 2; }; while (a < b) { const m = (a + b) >> 1; if (under(m)) b = m; else a = m + 1; } from = a; } piece(c.top - z, c.bottom - z, c.left, n, from); k++; }
      };
      const visit = (n) => { if (n.nodeType === 3) { if (/\S/.test(n.data)) text(n); return; } if (n.nodeType !== 1) return; const s = css(n); if (s.display === 'none' || s.position === 'absolute') return; if (s.display !== 'inline' || ATOM.test(n.localName) || n.classList.contains('katex')) { const b = n.getBoundingClientRect(); if (b.height) piece(b.top - z, b.bottom - z, b.left, n, -1); return; } n.childNodes.forEach(visit); };
      run.nodes.forEach(visit); return out;
    };
    /* Mostly one picture or one small app, with a label or a sign next to it. */
    const picture = (e, h) => $$('img, canvas, video, iframe, object, embed', e).some((m) => m.getBoundingClientRect().height > h * 0.6);
    /* May this be cut in two? Short things and cards stay whole, unless that would leave a big hole on the page. */
    const whole = (x) => {
      const h = x.bottom - x.top, room = limit - x.top; if (!x.node) return !force && lines(x).length < 4; const e = x.node, n = e.localName; if (ATOM.test(n) || e.classList.contains('katex-display') || e.namespaceURI === SVG) return true; if (force || $$('.cp-gap', e).some((g) => { const b = box(g); return b.top < limit + 1 && b.bottom > limit + pad; })) return false; /* or cut already */
      if (h < area && shut(e)) return true; if (n === 'tr') return h < area * 0.5 && room < area * 0.25; if (/^(h[1-6]|figure|summary)$/.test(n) || h < 96 || (h < area && picture(e, h))) return true; const s = css(e);
      if (n === 'table' || e.querySelector(':scope > table')) return h < area * 0.6 && room < area * 0.3; if (n === 'pre' || n === 'code-block' || e.dataset.testid === 'code-block') return h < area * 0.45 && room < area * 0.25; return boxed(s) && h < area * 0.75 && room < area * 0.3;
    };
    /* A heading or a short label doesn't stay behind alone at the end of a page. */
    const core = (e) => { while (e.children.length === 1 && !ATOM.test(e.localName) && ![...e.childNodes].some((n) => n.nodeType === 3 && /\S/.test(n.data))) e = e.children[0]; return e; };
    const lead = (x) => { if (!x) return false; const e = x.node && core(x.node), t = (x.node ? x.node.innerText || x.node.textContent || '' : x.nodes.map((n) => n.textContent).join('')).trim(), h = x.bottom - x.top; if (e && (/^h[1-6]$/.test(e.localName) || (x.node.localName === 'tr' && (x.node.parentElement.localName === 'thead' || (x.node.cells.length && [...x.node.cells].every((c) => c.localName === 'th')))))) return true; if (h > 64 || !t || (x.node && x.node.querySelector('img, canvas, table'))) return false; return /[:：]$/.test(t) || (t.length < 48 && !/[.!?…。]$/.test(t) && h < 40); };
    const isGap = (x) => !!x.node && x.node.classList.contains('cp-gap'), blank = (tag) => { const g = doc.createElement(tag); g.className = 'cp-gap'; g.setAttribute('aria-hidden', 'true'); return g; };
    /* The empty block that fills up the page: from the end of what stands above (from) to the start of what comes next (probe). The free space
       on both sides goes into it. Its height comes from measuring, so everything is right by itself. Between cards that doesn't work, the PDF
       would differ from the screen; there the space belongs to the card below (loosen), or the next card starts a little lower. */
    const fill = (gap, where, probe, soft, from) => {
      const was = probe(), goal = Math.max(next + soft, was), y = next - pad; where(gap); const row = gap.localName === 'tr', cell = row ? gap.firstChild : gap, home = css(gap.parentElement), lined = /flex/.test(home.display) && !/column/.test(home.flexDirection), stiff = row || /flex|grid/.test(home.display); if (lined) gap.style.setProperty('flex', '0 0 100%', 'important'); let aim = goal, h = 1;
      const size = (v) => { h = Math.max(0, v); cell.style.height = `${h}px`; }, level = () => { for (let i = 0; i < 9; i++) { const off = aim - probe(); if (Math.abs(off) < 0.3) return true; size(h + off); } return Math.abs(aim - probe()) < 3; }, take = (side, v) => { if (v > 0.5) gap.style.setProperty(side, `${-v}px`, 'important'); };
      size(200); if (!stiff) { if (from !== undefined) take('margin-top', box(gap).top - from); take('margin-bottom', probe() - box(gap).bottom); }
      if (!level() && probe() < aim) { gap.remove(); return false; } moves++; made.push(gap); if (probe() - aim > 0.3) { aim = probe(); if (!stiff) size(aim - box(gap).top); } /* rows that stand far apart: the next one starts a little lower */ if (stiff && box(gap).bottom < y + 6) { aim += y + 6 - box(gap).bottom; level(); } return true;
    };
    /* Where rows of cards stand far apart, the page could end in the space between them. So that space becomes a margin of the cards below it, and the row that starts the next page gives it up. */
    const loosen = (el, row, from, always) => {
      const o = css(el), g = px(o.rowGap), add = (c, v) => c.style.setProperty('margin-top', `${px(css(c).marginTop) + v}px`, 'important'); if (!/flex|grid/.test(o.display)) return;
      if (g > 0 && (always || g > pad - 10 || (from < next - pad && from + g > next - pad - 1))) { const kids = [...el.children].filter((c) => css(c).display !== 'none' && !/absolute|fixed/.test(css(c).position)), was = kids.map((c) => box(c).top); el.style.setProperty('row-gap', '0px', 'important'); const now = kids.map((c) => box(c).top); kids.forEach((c, i) => { if (was[i] - now[i] > g / 2) { add(c, g); loose.set(c, g); } }); }
      row.forEach((c) => { if (loose.has(c)) { add(c, -loose.get(c)); loose.delete(c); } });
    };
    const gapBefore = (x, soft, prev, row) => {
      if (!x.node) { cutLine(lines(x)[0], soft, prev && prev.bottom); return; } if (isGap(x)) return; /* there is a break here already */ const e = x.node, tag = e.localName === 'tr' ? 'tr' : 'div', gap = blank(tag); if (tag === 'tr') { const td = doc.createElement('td'); td.colSpan = 100; gap.appendChild(td); }
      const nodes = row ? row.map((m) => m.node).filter(Boolean) : [e], top = () => Math.min(...nodes.map((m) => box(m).top)); if (prev && prev.bottom >= next - pad && top() > next + soft - 0.5) return; /* it is far enough down already */ if (prev && prev.node && /flex.*column/.test(css(e.parentElement).display + css(e.parentElement).flexDirection)) { e.style.setProperty('margin-top', '0px', 'important'); if (prev.bottom < next - pad) prev.node.style.setProperty('margin-bottom', '0px', 'important'); } loosen(e.parentElement, nodes, prev ? prev.bottom : -1); if (!fill(gap, (g) => e.parentNode.insertBefore(g, e), top, soft, prev && prev.bottom)) { push(e, soft); return; }
      sent = { node: e, page: pages }; if (gap.isConnected) { const even = blank(tag); even.hidden = true; gap.after(even); made.push(even); } /* two of them, so that striped lists and tables keep their stripes */
    };
    const cutLine = (l, soft, from) => {
      const node = l.node; let ref; if (node.nodeType === 3 && l.at > 0) { ref = node.splitText(l.at); } else { ref = node; while (ref.parentElement && ref.previousSibling === null && css(ref.parentElement).display === 'inline' && !ref.parentElement.hasAttribute('data-cp-bed')) ref = ref.parentElement; }
      const probe = doc.createRange(), rise = l.first - l.top; /* a raised sign in the line is higher than its first word */ fill(blank('span'), (g) => ref.parentNode.insertBefore(g, ref), () => { probe.selectNode(ref); const q = [...probe.getClientRects()].find((c) => c.height); return q ? q.top - zero() - rise : next + soft; }, soft, from);
    };
    /* If the page ends in the padding of a box, above or below what stands in it, that padding becomes an empty block of the same size. */
    const clear = (e, y) => {
      if (e.classList.contains('cp-gap') || ATOM.test(e.localName) || e.namespaceURI === SVG) return; const l = items(e), hit = l.filter((x) => x.top < y && x.bottom > y); if (hit.length) { hit.forEach((x) => { if (x.node) clear(x.node, y); }); return; }
      const s = css(e), b = box(e), k = l.findIndex((x) => x.top >= y), column = /flex.*column/.test(s.display + s.flexDirection), cards = column || /grid/.test(s.display); if (k > 0 || !(cards || /^(block|flow-root|list-item|table-cell)$/.test(s.display))) return; const set = (x, k1, v) => x.style.setProperty(k1, `${v}px`, 'important'), g = blank('div'), size = (v) => { g.style.height = `${Math.max(0, v)}px`; };
      if (k === 0) {
        const at = l[0].top, first = () => (items(e).find((x) => x.node !== g) || l[0]).top; if (cards) loosen(e, [], -1, true); if (column && l[0].node) set(l[0].node, 'margin-top', 0); size(1); e.insertBefore(g, e.firstChild); set(e, 'padding-top', 0); const free = first() - box(g).bottom; if (!cards && free > 0.5) set(g, 'margin-bottom', -free); size(at - box(g).top); size(px(g.style.height) + at - first()); return;
      }
      const end = b.bottom - px(s.borderBottomWidth), last = l[l.length - 1]; if (end <= y) return; if (cards) loosen(e, [], -1, true); if (column && last && last.node) set(last.node, 'margin-bottom', 0); size(1); e.appendChild(g); const free = last ? box(g).top - last.bottom : 0; if (!cards && free > 0.5) set(g, 'margin-top', -free); set(e, 'padding-bottom', 0); size(end - box(g).top); size(px(g.style.height) + b.bottom - box(e).bottom);
    };
    /* Widths that follow from the words inside change as soon as the words are cut, and then every line after that. So they are fixed first. */
    const hold = (e) => {
      if (held.has(e)) return; held.add(e); const s = css(e), set = (x, k, v) => x.style.setProperty(k, v, 'important'), w = s.width;
      if (s.display === 'table') {
        const cells = [...e.rows].flatMap((x) => [...x.cells]), wide = () => cells.map((c) => c.getBoundingClientRect().width), was = wide(), one = cells.filter((c) => c.colSpan === 1), px1 = one.map((c) => css(c).width), old = [e, ...one].map((x) => x.getAttribute('style'));
        set(e, 'width', w); one.forEach((c, i) => set(c, 'width', px1[i])); if (wide().some((v, i) => Math.abs(v - was[i]) > 0.6)) [e, ...one].forEach((x, i) => styled(x, old[i])); return;
      }
      if (/grid/.test(s.display)) { const t = s.gridTemplateColumns; if (/^[\d.]+px/.test(t)) set(e, 'grid-template-columns', t); }
      else if (/flex/.test(s.display) && !/column/.test(s.flexDirection)) { const kids = [...e.children].filter((c) => !/absolute|fixed/.test(css(c).position) && css(c).display !== 'none'), l = kids.map((c) => css(c).width); kids.forEach((c, i) => { if (!/px$/.test(l[i])) return; set(c, 'flex', '0 0 auto'); set(c, 'width', l[i]); set(c, 'min-width', '0'); set(c, 'max-width', 'none'); }); }
      if (/^(block|flow-root|list-item|flex|grid)$/.test(s.display) && /px$/.test(w)) set(e, 'width', w);
    };
    /* A box that goes on over the edge must be one the printer can cut. */
    const unlock = (e) => {
      const s = css(e), set = (k, v) => e.style.setProperty(k, v, 'important'), closed = /hidden|auto|scroll/.test(s.overflowY) || s.contain !== 'none'; if (/^inline-(block|flex|grid|table)$/.test(s.display)) { const w = s.width; set('display', { 'inline-block': 'flow-root', 'inline-flex': 'flex', 'inline-grid': 'grid', 'inline-table': 'table' }[s.display]); set('width', w); } else if (closed && s.display === 'block') set('display', 'flow-root');
      if (s.contain !== 'none') set('contain', 'none'); if (/hidden|auto|scroll/.test(s.overflowY)) set('overflow', s.overflowX === 'hidden' && s.overflowY === 'hidden' ? 'clip' : 'visible'); /* clip keeps round corners round */
      if (!/^(td|th|tr)$/.test(e.localName)) { const h = e.getBoundingClientRect().height; set('height', 'auto'); set('max-height', 'none'); const now = e.getBoundingClientRect().height; if (h - now > 1) set('min-height', `${h}px`); }
    };
    const shrink = (e) => { moves++; const b = box(e), under = limit - Math.max(b.top, start) - 2, k = Math.max(0.2, (under > area * 0.5 ? under : area - 2) / (b.bottom - b.top)); e.style.setProperty('zoom', String(k), 'important'); };
    /* Moves one of several things that stand side by side to the next page. The printer would move all of them if the page ended in a margin, so the empty block goes inside. Only a picture has no inside. */
    const push = (e, soft) => {
      if (!ATOM.test(e.localName) && (/^t[dh]$/.test(e.localName) || /flex|grid/.test(css(e.parentElement).display))) { const l = items(e); if (l.length && !isGap(l[0]) && l[0].top < next + soft - 0.5) { unlock(e); hold(e); gapBefore(l[0], soft); } return; }
      const by = next + soft - box(e).top; if (by > 0.3) { moves++; e.style.setProperty('margin-top', `${px(css(e).marginTop) + by}px`, 'important'); }
    };
    /* Cards that are cut keep their height in the row, whatever their neighbours do. A card with a colour of its own that would only begin on the next page goes to the start of the row. */
    const pin = (row) => row.forEach((x) => {
      const e = x.node, o = e && css(e.parentElement); if (!e || pinned.has(e) || !/flex|grid/.test(o.display)) return; pinned.add(e); const s = css(e); if (!/center|end|baseline/.test(s.alignSelf === 'auto' ? o.alignItems : s.alignSelf)) return;
      const was = box(e).top, own = boxed(s); e.style.setProperty('align-self', 'flex-start', 'important'); const by = was - box(e).top; if (by > 0.3 && (!own || was < limit - 24)) { const k = own ? 'margin-top' : 'padding-top'; e.style.setProperty(k, `${px(s.getPropertyValue(k)) + by}px`, 'important'); }
    });
    /* Three outcomes. 'cut': there is a break now. 'before': nothing in here can be cut, all of it belongs on the next page.
       'tail': everything in here fits, only its empty end hangs over; the break belongs before whatever comes next.
       soft: in a box with a colour, a little room stays between the words and the edge at which the box is cut. */
    const cutRun = (x, soft) => { const l = lines(x), tall = force && l.find((q) => q.node.nodeType === 1 && q.bottom - q.top > area - 2); if (tall) { shrink(tall.node); return 'tail'; } let k = l.findIndex((q) => q.bottom > limit - soft + 0.5); if (k < 0) return 'tail'; if (!force) { if (l.length - k < 2 && k > 2) k--; if (k < 2) return 'before'; } else if (k < 1) k = 1; if (!l[k]) return 'tail'; cutLine(l[k], soft); return 'cut'; };
    const split = (el, soft) => {
      const own = el !== base && boxed(css(el)); if (el !== base) { unlock(el); hold(el); } if (own) soft = 12; const l = items(el), end = limit - soft, inside = (x) => (x.node ? split(x.node, soft) : cutRun(x, soft)), tail = () => { if (own) over = Math.max(over, box(el).bottom); return 'tail'; };
      if (!l.length) return own && !force ? 'before' : tail();
      if (el.localName === 'tr' || beside(el, l)) {
        const cells = el.localName === 'tr', q = css(el), wraps = !/flex/.test(q.display) || q.flexWrap !== 'nowrap', hangs = (x) => x.bottom > end + 0.5 && x.top < next + soft - 1 && !isGap(x); let rest = l, done = '';
        for (let a = rest.find(hangs); a && !done; a = rest.find(hangs)) {
          const row = cells ? l : l.filter((x) => !isGap(x) && x.top < a.bottom - 4 && x.bottom > a.top + 4), top = Math.min(...row.map((x) => x.top)), high = Math.max(...row.map((x) => x.bottom)) - top, above = l.filter((x) => !row.includes(x) && x.bottom <= top + 4);
          /* If one of them has to go to the next page, all of them go: the printer doesn't part them. But not if they don't fit on one page anyway. */
          const free = !force && top > start + 60 && (high < area || top > end - 120), go = () => { if (!above.length || !wraps) return 'before'; gapBefore(row[0], soft, above.reduce((m, x) => (x.bottom > m.bottom ? x : m)), row); return 'cut'; };
          if (free && row.some((x) => hangs(x) && (x.top >= end - 30 || whole(x)))) return go(); if (!cells) pin(row); const n = made.length;
          for (const old of row) {
            const x = old.node ? Object.assign(old, box(old.node)) : old; if (!hangs(x)) continue; let how = 'before'; if (x.top < end - 30 && !whole(x)) how = inside(x); if (how === 'before' && free) { while (made.length > n) made.pop().remove(); return go(); }
            if (how === 'before' && x.node && !(force && x.top <= start + 60)) { push(x.node, soft); how = 'cut'; } if (how === 'cut') done = 'cut';
          }
          rest = rest.filter((x) => !row.includes(x));
        }
        return done || tail();
      }
      let k = l.findIndex((x) => x.bottom > end + 0.5); if (k < 0) return tail(); const x = l[k]; let how = 'before'; if (isGap(x)) { if (x.bottom > limit + pad) return 'cut'; how = 'tail'; } /* a break, or what was once the padding of a box */
      else if (x.top < end - 24 && !whole(x)) how = inside(x); if (how === 'cut') return 'cut'; if (how === 'tail' && ++k >= l.length) return tail();
      const was = k; while (k > 0 && lead(l[k - 1])) k--; if (k === 0 && was > 0 && l[0].top <= start + 40) k = was;
      if (k === 0 || l[k].top <= start + soft + 4 || (l[k].node && l[k].node === sent.node && sent.page === pages - 1)) { /* it stands at the top of the page already, or was moved here from the last one: moving it on would never end */ if (!force) return 'before'; if (x.node && ATOM.test(x.node.localName)) { shrink(x.node); if (!l[k + 1]) return tail(); gapBefore(l[k + 1], soft, x); return 'cut'; } return x.node && !whole(x) ? split(x.node, soft) : 'cut'; }
      gapBefore(l[k], soft, l[k - 1]); return 'cut';
    };
    for (; pages < 1500; pages++) {
      limit = pages * H - pad; next = pages * H + pad; start = (pages - 1) * H + pad; over = 0; if (ends() <= limit + 0.5) break; force = false;
      let how = 'tail'; for (let i = 0, was = -1; i < 24 && was !== moves; i++) { /* a card that moves takes others along, so once more until nothing hangs over */
        was = moves; force = false; let h1 = split(base, 0); if (h1 === 'before') { force = true; h1 = split(base, 0); } /* something bigger than a page stands right at its beginning */ if (h1 !== 'tail') how = h1;
      }
      clear(base, pages * H); if (how === 'tail') break;
      const top = over > limit + 3 && over < limit + pad - 8 ? over + 1 : limit + 4, d = doc.createElement('div'); d.className = 'cp-edge'; d.style.top = `${top}px`; d.style.height = `${next - 4 - top}px`; /* 4 px free on both sides: the background of a word goes a little beyond its line */ d.style.setProperty('--at', `${pages * H - top}px`); d.setAttribute('aria-hidden', 'true'); base.appendChild(d);
    }
    return pages;
  }

  /* ---------- Is the copy the same? ----------
     what: words, pics, drawn, tables, rows, cells, maths, frames, sizes, code, links, fields = different from the page
           broken, photo, busy = the page itself could not show it     side, edge = it is there, but could not be seen on paper
           moved = the printer would put it in a different place
           browser = small apps can only be moved in Chrome and Edge */
  const GONE = /[\s\u200b-\u200d\u2060\ufeff\u00ad]/, squash = (s) => s.normalize('NFC').replace(/[\s\u200b-\u200d\u2060\ufeff\u00ad]+/g, ''), short = (s) => (s.length > 90 ? s.slice(0, 88) + '…' : s), COUNTS = ['drawn', 'tables', 'rows', 'cells', 'maths', 'frames', 'code'], LISTS = ['pics', 'links', 'fields', 'sizes'];
  /* The place where two texts differ, as it is written there, with a few words around it. */
  function spot(a, b) {
    const one = (t) => { const s = t.normalize('NFC'), at = []; for (let i = 0; i < s.length; i++) if (!GONE.test(s[i])) at.push(i); return { s, at }; }, p = one(a), q = one(b), x = squash(a), y = squash(b); let i = 0, j = 0; while (i < x.length && x[i] === y[i]) i++; while (j < x.length - i && j < y.length - i && x[x.length - 1 - j] === y[y.length - 1 - j]) j++;
    const cut = ({ s, at }) => { let l = at[Math.max(0, i - 12)] || 0, r = (at[Math.min(at.length - 1, at.length - j + 11)] ?? s.length - 1) + 1; for (let k = 0; k < 14 && l > 0 && /\S/.test(s[l - 1]); k++) l--; for (let k = 0; k < 14 && r < s.length && /\S/.test(s[r]); k++) r++; return short(s.slice(l, r).replace(/\s+/g, ' ').trim()); }; return [cut(p), cut(q)];
  }
  function compare(a, b, n) {
    const bad = [], add = (what, page, copy) => bad.push({ turn: n, what, page, copy }); if (squash(a.text) !== squash(b.text)) add('words', ...spot(a.text, b.text));
    for (const k of COUNTS) if (a[k] !== b[k]) add(k, a[k], b[k]); for (const k of LISTS) if (a[k].join('\n') !== b[k].join('\n')) add(k, a[k].length, b[k].length); if (b.broken) add('broken', a.broken, b.broken); return bad;
  }
  /* Every word and every picture on the paper, and where it stands. What a box cuts off on the page itself can't be seen there either. */
  function ruler(base) {
    const range = doc.createRange(), walk = doc.createTreeWalker(base, 4), all = [], cages = new Map();
    const cage = (e) => { let l = cages.get(e); if (!l) { l = []; for (let x = e; x && x !== base; x = x.parentElement) { const s = css(x); if (s.overflowX !== 'visible' || s.overflowY !== 'visible') l.push(x.getBoundingClientRect()); } cages.set(e, l); } return l; };
    for (let n = walk.nextNode(); n; n = walk.nextNode()) { const e = n.parentElement; if (!/\S/.test(n.data) || !shown(e)) continue; const sign = signFont(css(e)), maths = !!e.closest('.katex, math'); for (const m of n.data.matchAll(/\S+/g)) all.push({ n, a: m.index, b: m.index + m[0].length, t: m[0], sign, maths }); }
    $$('img, svg, iframe, object, embed, canvas, video, hr, input, select, textarea', base).forEach((e) => { if (shown(e) && !e.parentElement.closest('svg')) all.push({ e, t: e.getAttribute('alt') || e.getAttribute('aria-label') || e.localName }); });
    const gone = (e, b) => cage(e).some((r) => b.top > r.bottom - 1 || b.bottom < r.top + 1 || b.left > r.right - 1 || b.right < r.left + 1);
    const see = (x) => { if (x.e) return [x.e.getBoundingClientRect()]; range.setStart(x.n, x.a); range.setEnd(x.n, x.b); return [...range.getClientRects()].filter((q) => q.width > 1 && q.height > 3); };
    const at = [], list = all.filter((x) => { const l = see(x), e = x.e ? x.e.parentElement : x.n.parentElement; if (!l.length || l.every((b) => gone(e, b))) return false; at.push(l); return true; }); return { list, at, gone, now: () => list.map(see) };
  }
  /* What is there but couldn't be seen on paper: beside it, or under the white margin between two pages. And what the printer would put in
     a different place: columns are cut by the same rules as pages, so the paper is laid out in columns of one page each, for a moment. */
  function cut(base, w, h, pages) {
    const bad = [], add = (what, t) => { if (bad.length < 5) bad.push({ turn: 0, what, page: short(String(t).trim()), copy: '' }); }, { list, at, gone, now } = ruler(base), z = base.getBoundingClientRect(), page = (b) => Math.floor(((b.top + b.bottom) / 2 - z.top) / h);
    const edges = $$('.cp-edge', base).map((e) => { const b = e.getBoundingClientRect(); return [b.top, b.bottom]; }), covers = (b, f) => { const k = page(b); return [edges[k - 1], edges[k]].some((q) => q && f(q)); };
    list.forEach((x, i) => { for (const b of at[i]) { const y = (b.top + b.bottom) / 2; if (x.n && (b.left < z.left - 1 || b.right > z.left + w + 1)) add('side', x.t); else if (covers(b, ([p, q]) => (x.maths ? y > p && y < q : Math.min(b.bottom, q) - Math.max(b.top, p) > 0.5))) add('edge', x.t); else continue; break; } });
    for (const e of $$('*', base)) { if (e.classList.contains('cp-edge') || e.closest('.cp-gap, svg') || !boxed(css(e))) continue; for (const b of e.getClientRects()) if (b.width > 1 && b.height > 1 && edges.some(([p, q]) => b.top > p + 0.5 && b.top < q - 0.5) && !gone(e.parentElement, b)) { add('edge', e.innerText || e.localName); break; } }
    if (pages < 2 || bad.length) return bad;
    const try1 = sheet(`html[data-cp] body { width: ${w}px !important; height: ${h}px !important; column-width: ${w}px !important; column-count: auto !important; column-gap: 0 !important; column-fill: auto !important; } html[data-cp] [data-cp-root] { margin: 0 !important; zoom: 1 !important; box-shadow: none !important; }`);
    const o = doc.body.getBoundingClientRect(), cols = now(); doc.adoptedStyleSheets = doc.adoptedStyleSheets.filter((x) => x !== try1); let last = -1;
    list.forEach((x, i) => { const a = at[i], c = cols[i], k = a.length ? page(a[0]) : 0; if (k === last || (a.length === c.length && a.every((b, j) => { const p = page(b), n = Math.floor((c[j].left - o.left + 1) / w); return n === p && Math.abs(b.top - z.top - p * h - (c[j].top - o.top)) < 1.5 && Math.abs(b.left - z.left - (c[j].left - o.left - n * w)) < 1.5; }))) return; last = k; add('moved', x.t); });
    return bad;
  }
  /* For the comparison with the finished PDF: every word with its place, [page, left, top, right, height, word]. */
  function places() {
    if (!state) return []; const { base, height: h } = state, z = base.getBoundingClientRect(), { list, at } = ruler(base), out = [];
    at.forEach((l, i) => { const x = list[i]; if (x.n && !x.sign && !x.maths && !x.n.parentElement.closest('svg')) for (const b of l) { if (b.width < 4) continue; const y = b.top - z.top, k = Math.floor((y + b.height / 2) / h); out.push([k, b.left - z.left, y - k * h, b.right - z.left, b.height, x.t]); } }); return out;
  }

  /* ---------- All together ---------- */
  const PACE = [30, 180, 600];
  async function once(opts, time) {
    const id = opts.site || here(), site = SITES[id], pace = PACE[Math.min(time, 2)], tell = opts.tell || (() => {}), ctx = { given: new WeakSet(), late: [], patience: 15000 + time * 10000 }; if (!site) throw new Error('no-chat');
    for (const end = Date.now() + (opts.wait || 3000); !turnsOf(site).length;) { if (Date.now() > end) throw new Error('no-chat'); await wait(100); }
    sheet(READ); let turns = turnsOf(site); const box = scroller(turns[0]), was = box.scrollTop; undo.push(() => { box.scrollTop = was; });
    const list = turns.length > 1 ? listOf(turns) : turns[0].parentElement; list.setAttribute('data-cp-see', ''); undo.push(() => list.removeAttribute('data-cp-see'));
    /* Some pages hold on to the end of the chat until the mouse wheel turns over a message. Older messages may only load when the first one is reached. */
    turns[0].dispatchEvent(new root.WheelEvent('wheel', { deltaY: -300, bubbles: true, cancelable: true, composed: true })); await wait(80);
    for (let still = 0, last = '', n = 0; still < 2 && n < 200; n++) { turns = turnsOf(site); if (!turns.length) break; turns[0].scrollIntoView({ block: 'start', behavior: 'instant' }); await wait(Math.max(60, pace)); const t = turnsOf(site), now = `${t.length} ${t[0] ? keyOf(t[0]) : ''}`; still = now === last ? still + 1 : 0; last = now; }
    /* From the first to the last. Each one is copied as soon as it is complete, because long chats forget what is far away. */
    const reads = [], done = new Set(), units = new Set();
    for (let guard = 0, idle = 0; guard < 5000; guard++) {
      const now = turnsOf(site), k = now.findIndex((t, i) => !done.has(keyOf(t) || `#${i}`)); if (k < 0) { if (idle++ > 4) break; if (now.length) now[now.length - 1].scrollIntoView({ block: 'start', behavior: 'instant' }); await wait(Math.max(80, pace)); continue; } idle = 0; const next = now[k]; done.add(keyOf(next) || `#${k}`);
      const unit = list.contains(next) ? unitOf(next, list) : next; if (units.has(unit)) continue; units.add(unit); unit.scrollIntoView({ block: 'nearest', behavior: 'instant' }); $$(site.open, unit).filter(shown).forEach((b) => b.click()); await settled(unit, site, pace, ctx); if (!unit.isConnected || !shown(next)) continue;
      reads.push({ ...read(unit, site), turn: next, key: keyOf(next) }); tell({ step: 'read', done: reads.length, all: Math.max(reads.length, new Set(now.map((t) => (list.contains(t) ? unitOf(t, list) : t))).size) });
    }
    if (!reads.length) throw new Error('no-chat');
    /* The second look: whatever has changed since it was copied is copied again. Small apps keep growing for a moment after they are there. */
    tell({ step: 'check' }); const apps = () => reads.map((r) => (r.unit.isConnected ? $$('iframe', r.unit).map((f) => f.offsetHeight).join() : '')).join('|');
    for (let round = 0; round < 6; round++) {
      let n = 0; if (/\d/.test(apps())) for (let last = '', since = 0, end = Date.now() + 9000; Date.now() < end;) { const now = apps(); if (now !== last) { last = now; since = Date.now(); } else if (Date.now() - since > 700 + pace) break; await wait(80); }
       for (const r of reads) {
        if (!r.turn.isConnected) { /* the page has thrown it away because it is far off: go there again, once */
          if (round || !r.key) continue; (r.unit.isConnected ? r.unit : list).scrollIntoView({ block: 'center', behavior: 'instant' }); let t = null; for (let i = 0; i < 12 && !t; i++) { await wait(Math.max(30, pace / 2)); t = turnsOf(site).find((x) => keyOf(x) === r.key); } if (!t) continue;
          r.turn = t; r.unit = list.contains(t) ? unitOf(t, list) : t; await settled(r.unit, site, pace, ctx); if (!r.turn.isConnected) continue;
        }
        if (!pending(r.unit, site, ctx.given) && !compare(seen(r.unit, outOf(r.unit, site)), r.was, 0).some((p) => p.what !== 'broken')) continue; n++; await settled(r.unit, site, Math.max(120, pace), ctx); if (r.turn.isConnected) Object.assign(r, read(r.unit, site));
      }
      if (!n) break;
    }
    const late = ctx.late.filter((e) => e.isConnected && (e.localName === 'img' ? !e.complete : e.getClientRects().length && (e.getAttribute('aria-busy') === 'true' || e.getAttribute('role') === 'status'))).map((e) => reads.findIndex((r) => r.unit.contains(e)) + 1);
    /* What stands above the first message: the date, the title. */
    turns = turnsOf(site); const first = reads[0].unit, top = site.head.map((s) => $$(s).find((e) => shown(e) && !e.closest('[data-cp-root]') && !reads.some((r) => r.unit.contains(e)))).find(Boolean), head = top && first.isConnected ? { ...read(top, site), space: Math.min(56, Math.max(16, Math.round(first.getBoundingClientRect().top - top.getBoundingClientRect().bottom))), shift: Math.round(top.parentElement.getBoundingClientRect().left - list.getBoundingClientRect().left) } : null;
    /* The paper: as wide as the chat plus its margins, in the shape of an A4 sheet, or one long sheet. */
    const boxes = []; for (let x = list; x && x !== doc.body; x = x.parentElement) boxes.push(x); daylight(boxes); await freeze(); const own = ground(list);
    const margin = opts.margin || 76, pad = opts.pad || 40, base = doc.createElement('div'); base.setAttribute('data-cp-root', ''); const paper = sheet(PAPER(2400, 3000, pad, '#fff')), headBed = head && house(top.parentElement, base, true), bed = house(list, base); if (head) headBed.appendChild(head.twin); reads.forEach((r) => bed.appendChild(r.twin));
    doc.body.appendChild(base); doc.documentElement.setAttribute('data-cp', ''); undo.push(() => { base.remove(); doc.documentElement.removeAttribute('data-cp'); }); const all = head ? [head, ...reads] : reads; all[0].twin.style.setProperty('margin-top', '0px', 'important'); all.forEach((r) => r.todo.forEach((f) => f())); const frames = all.flatMap((r) => r.frames); undo.push(() => frames.forEach((m) => m.back())); frames.forEach((m) => m.go());
    const colour = paperColour(bed, own), zero = bed.getBoundingClientRect().left, [l, r] = span(bed), by8 = (v) => Math.ceil(v / 8) * 8, need = Math.round(r - l), wide = Math.min(Math.max(need, 560), 1040), w = by8(wide + margin * 2), sheetH = by8(w * 297 / 210); /* 8 px are 25 dots of a printer: no rounding from page to page */
    const left = Math.round((w - Math.min(need, wide)) / 2) - Math.floor(l - zero); bed.style.setProperty('margin-left', `${left}px`, 'important'); if (need > wide) bed.style.setProperty('zoom', String(wide / need), 'important');
    if (head) { headBed.style.setProperty('margin-left', `${left + head.shift}px`, 'important'); headBed.style.setProperty('margin-bottom', `${head.space}px`, 'important'); }
    paper.replaceSync(PAPER(w, sheetH, pad, colour)); fit(bed, wide);
    await Promise.all($$('img', base).map((i) => Promise.race([i.decode().catch(() => {}).then(() => slim(i)), wait(12000)]))); if (doc.fonts) await doc.fonts.ready; await wait(60); level(bed);
    const tall = by8(base.getBoundingClientRect().height + pad), h = opts.pages === 'long' ? Math.min(tall, 19000) : sheetH, count = paginate(base, h, pad); paper.replaceSync(PAPER(w, h, pad, colour, count));
    /* And now the comparison, with both read by the browser. */
    const total = { messages: 0, words: 0, pics: 0, tables: 0, rows: 0, links: 0, maths: 0, frames: 0, code: 0 }, problems = [];
    all.forEach((x, i) => { const n = head ? i : i + 1; problems.push(...compare(x.was, seen(x.twin), n)); if (x.failed) problems.push({ turn: n, what: 'photo', page: x.failed, copy: '' }); if (x !== head) total.messages += x.said; total.words += (x.was.text.match(/\S+/g) || []).length; for (const k of ['tables', 'rows', 'maths', 'frames', 'code']) total[k] += x.was[k]; total.pics += x.was.pics.filter((s, j) => s && x.was.pics.indexOf(s) === j).length; total.links += x.was.links.length; });
    late.filter((n) => n > 0).forEach((n) => problems.push({ turn: n, what: 'busy', page: '', copy: '' })); if (total.frames && !bed.moveBefore) problems.push({ turn: 0, what: 'browser', page: total.frames, copy: '' }); problems.push(...cut(base, w, h, count));
    return { site: id, ok: !problems.length, problems, total, width: w, height: h, pages: count, dark: colour !== '#ffffff', left: [...new Set(all.flatMap((x) => x.left))], words: all.map((x) => x.drawn.words).join('\n'), extra: all.map((x) => x.drawn.extra).join('\n'), base };
  }
  /* Makes the copy and checks it. Not the same? Then again from the start, slower, up to three times. */
  async function build(opts = {}) {
    const tries = opts.tries || PACE.length, before = [];
    for (let i = Math.min(opts.from || 0, tries - 1); i < tries; i++) { restore(); if (i && opts.tell) opts.tell({ step: 'redo', time: i + 1 }); const s = await once(opts, i); s.time = i + 1; s.before = before.slice(); before.push(s.problems); state = s; if (s.ok || !s.problems.some((p) => (i < 1 && /^(photo|broken)$/.test(p.what)) || !/^(photo|broken|browser|side|edge|moved)$/.test(p.what))) break; } /* a page break is the same every time; a photo gets one more chance */
    return state;
  }
  function restore() { const l = undo.reverse(); undo = []; l.forEach((f) => { try { f(); } catch (e) { /* the page has moved on */ } }); state = null; }

  /* ---------- The file ---------- */
  const clean = (id) => String(id || '').trim().replace(/[^\w.-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 80);
  const name = (id, site) => `${clean(id) || 'TASK_ID'}_${site || here() || 'CHAT'}`;
  /* The task ID, if it is there: in the link, or as the only one of its kind in the chat's title or words. Never guessed.
     In the link it stands behind #:~: , the part that only the browser sees. ChatGPT asks people to log in as soon as it finds anything else behind the #. */
  function findId(onlyLink) {
    const nav = root.performance.getEntriesByType('navigation')[0]; for (const u of [root.location.href, nav ? nav.name : '']) { const m = /[#&?:]task=([\w.-]{4,80})/.exec(u); if (m) return m[1]; }
    if (onlyLink) return ''; const site = SITES[here()], text = site ? [doc.title, ...site.head.flatMap((s) => $$(s)).map((e) => e.innerText), ...turnsOf(site).map((e) => e.innerText)].join('\n') : '', ids = new Set((text.match(/(?<![\w-])[0-9a-f]{24}(?![\w-])/gi) || []).filter((x) => /\d/.test(x) && /[a-f]/i.test(x))); return ids.size === 1 ? [...ids][0] : '';
  }
  root.ChatPDF = { build, restore, name, clean, findId, here, drawn, places, SITES, get state() { return state; } };
})(window);
