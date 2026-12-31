/* Chat to PDF · the engine.

   It runs inside the opened share page and makes a clean paper copy of the chat there: the page's own words, pictures, fonts and
   styles, so the copy looks the same down to the line breaks. It writes no word of its own and asks no AI. What is not the chat
   stays out (side menu, header, input box, copy buttons). What is folded or can be scrolled is opened, so nothing is cut.

   1. It makes the page show the whole chat: ChatGPT keeps only the messages around the screen, so its window becomes as tall as the chat.
   2. It goes to every message and waits until it is complete: pictures there, small apps loaded, nothing turning any more.
   3. It copies the message. When all are copied it looks at every message a second time; what has changed since is copied again.
   4. It puts the copies on paper and sets the page breaks between lines, rows and pictures, never through them.
   5. It compares the copy with the page, message by message: words, pictures, tables, links, formulas, input fields. A share link from
      ChatGPT is also compared with the chat's own data, so that no message can be missing. If anything is missing, different or added,
      it starts again from the beginning, more slowly, and in the end says exactly what differs.

   ChatPDF.build({ pages: 'a4' | 'long', tell }) → report     ChatPDF.restore()     ChatPDF.name(taskId, site)     ChatPDF.findId()
   It only uses DOM calls that also work on pages with a strict content security policy and Trusted Types (no innerHTML). */
(function (root) {
  'use strict';
  if (root.ChatPDFPanel) return; /* the button was clicked twice */
  const doc = root.document;

  /* ---------- What the two sites are made of ----------
     turns: the messages, for each layout the site is known to use; the first one that is on the page counts.
     head:  what stands above the first message and belongs to the chat: its date (ChatGPT), its title and date (Gemini).
     out:   what the site puts around a message that is not part of it.
     maybe: what the site itself doesn't count as content. It only stays out if there is nothing but buttons in it: the line with the
            language above a piece of code and the small sign in front of a link are marked like that, too, but everybody sees them.
     open:  buttons that only unfold a long question.     busy: signs that something is still being loaded.
     again: the button under a photo that the site could not load.     card: small apps inside an answer; their buttons belong to them.
     tall:  the page forgets the messages that are far from the screen, unless its window is as tall as the chat.
     blank: where an answer stands. ChatGPT's newest answers are small programs that run first; until then there is nothing in here.
     bar:   the bar above a piece of code. Its title comes, like the colours of the code, when it is in sight for the first time.
     more:  what stands above the first message as long as there are older ones: a circle that turns, or a button to try again.
     theme: where the page looks up if it should be light or dark.
     live:  an answer that is still being written. */
  const SITES = {
    GPT: {
      host: /(^|\.)(chatgpt\.com|chat\.openai\.com)$/, tall: true,
      turns: ['[data-turn-key]', '[data-conversation-transcript] > [data-message-role]', '[data-testid^="conversation-turn"]', '.messaging-root .message-list article.message-row', '[data-message-author-role]'],
      ask: '[data-message-role="user"], [data-message-author-role="user"], [data-turn-key] [data-user-message-bubble]', answer: '[data-message-role="assistant"], [data-message-author-role="assistant"], [data-markdown-text-style="assistant-message"]',
      head: ['[data-shared-content-original-timestamp]'],
      maybe: '[data-markdown-copy="exclude"]:not([role="separator"])', out: ['.turn-action-controls ~ [data-markdown-copy="exclude"]', '[data-message-actions]', '[data-assistant-message-actions]', '[data-user-message-actions]', '[data-message-content-controls]', '[data-block-actions]', '.turn-action-controls',
        '[data-testid$="turn-action-button"]', '[data-assistant-placeholder-slot]', '[data-message-attribution]', '[data-conversation-inline-beacon-slot]', '[data-conversation-ads-supplement]', '[data-code-copy-state]', '[data-testid="thread-disclaimer"]'],
      open: '[data-user-message-bubble] button[aria-expanded="false"]', busy: ['[data-octane-hydrate-when="visible"]'], again: '[data-user-file-attachments] [role="group"] button', blank: '[data-response-body], [data-dil-source-message-id]', bar: '[data-code-block="true"] > [data-markdown-copy="exclude"]', more: '[data-loading-indicator], [role="status"] + button', theme: 'codex_appearance_theme', live: '[data-talvt-turn-state="in_progress"]',
      card: '[data-d-component="box"], [data-d-component="grid"], [data-w-component="card"], [data-testid*="widget"]'
    },
    GEMINI: {
      host: /(^|\.)(gemini\.google\.com|share\.gemini\.google|g\.co)$/,
      turns: ['share-turn-viewer', '.share-turn-viewer', '[data-chat-scrollport] :is([data-test-id="user-query"], [data-test-id="model-response"])', '.conversation-container', 'user-query, model-response', '[data-testid="side-panel-deep-research-content"]', '[data-testid="shared-artifact-viewer"]', 'message-content'],
      ask: 'user-query, [data-test-id="user-query"]', answer: 'response-container, model-response, [data-test-id="model-response"], message-content',
      head: ['.share-title-section', '[data-chat-scrollport] article header'],
      maybe: '', out: ['.hide-on-print', 'message-actions', 'response-actions', '.response-container-footer', '.message-actions', 'copy-button', 'tts-control', 'tts-control-v2', '.tts', 'thumb-up-button', 'thumb-down-button', '.table-footer', '.luminous-toggle-container', '.luminous-actions-container',
        '[data-test-id="prompt-copy-button"]', '[data-test-id="copy-button"]', '[data-testid="user-turn-actions"]', '[data-testid="chat-response-action-bar"]', '[role="toolbar"]', 'user-profile-picture', '.user-icon', '.link-action-buttons', 'hallucination-disclaimer', '.edit-button-area', 'fact-check-button', '.menu-button-wrapper', 'gem-popover', '[data-orientation][data-id$="-scrollbar"]'],
      open: 'button[data-test-id="luminous-expand-button"][aria-expanded="false"], [data-testid="user-prompt-bubble"] button[aria-expanded="false"]', busy: [], again: '', blank: '', bar: '', more: 'mat-progress-spinner, mat-spinner, [role="progressbar"]', live: 'message-content [aria-busy="true"]',
      card: 'response-element, .attachment-container, immersive-entry-chip, [data-testid*="entity"], [data-testid*="card"]'
    }
  };
  const ASKED = '[data-user-message-bubble], user-query, [data-message-author-role="user"], [data-user-message-copy], [data-test-id="user-query"]';
  const NEVER = 'script, noscript, template, style, link, meta, dialog:not([open])', KEY = ['data-turn-key', 'data-testid', 'id', 'data-turn-id', 'data-message-id'];
  const SVG = 'http://www.w3.org/2000/svg', css = (e, p) => root.getComputedStyle(e, p), px = (v) => parseFloat(v) || 0;
  const shown = (e) => e.getClientRects().length > 0 && css(e).visibility !== 'hidden', $$ = (s, e) => (s ? [...(e || doc).querySelectorAll(s)] : []);

  /* ---------- Time ----------
     There is only one copy at a time, and it can be stopped at any moment. While it works, people look up the task ID in another tab. A page
     that nobody sees isn't drawn: answers stay blank, small apps don't grow. So the program stands still as long, and its clock with it. */
  let busy = null, halt = false, round = 0, gone = doc.hidden ? Date.now() : 0, away = 0, rested = 0; const quit = new Set(), stopped = () => new Error('stopped'), clock = () => (gone || Date.now()) - away;
  doc.addEventListener('visibilitychange', () => { if (doc.hidden) gone = gone || Date.now(); else if (gone) { away += Date.now() - gone; gone = 0; } }, true);
  const nap = async (ms) => { await new Promise((ok) => root.setTimeout(ok, ms)); while (doc.hidden) { await new Promise((ok) => doc.addEventListener('visibilitychange', ok, { once: true })); await new Promise((ok) => root.setTimeout(ok, 250)); } };
  const wait = async (ms) => { if (halt) throw stopped(); await new Promise((ok, no) => { const out = () => no(stopped()); quit.add(out); nap(ms).then(() => { quit.delete(out); ok(); }); }); };
  /* In long chats, now and then: the browser gets a moment for itself, so that it doesn't think the page has crashed. */
  const breath = async () => { if (Date.now() - rested < 400) return; await new Promise((ok) => { const c = new root.MessageChannel(); c.port1.onmessage = () => { c.port1.close(); ok(); }; c.port2.postMessage(0); root.setTimeout(ok, 1000); }); if (doc.hidden || halt) await wait(0); rested = Date.now(); };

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
    $$('button, [role="button"], a[aria-label]', turn).forEach((b) => { if (signOnly(b, site) || (b.localName !== 'a' && ((b.closest('pre, code-block, .code-block, [data-testid="code-block"], [data-code-block="true"]') && !b.closest('[contenteditable]:not([contenteditable="false"])')) || (b.hasAttribute('aria-expanded') && b.closest(ASKED) && !b.querySelector('img'))))) out.add(b); });
    turn.querySelectorAll('*').forEach((e) => { if (e.namespaceURI === SVG) return; const s = css(e); if (e.matches(NEVER) || unseen(e, s) || (s.opacity === '0' && !e.querySelector('input'))) out.add(e); }); /* what only shows up under the mouse is out, too */
    return out;
  }

  /* ---------- Everything loaded ---------- */
  const scroller = (e) => { const own = e.closest('[data-app-action-timeline-scroll]'); if (own) return own; /* ChatGPT's own, also if the chat is still shorter than the window */ for (let x = e.parentElement; x && x !== doc.body; x = x.parentElement) if (x.scrollHeight > x.clientHeight + 40 && /auto|scroll/.test(css(x).overflowY)) return x; return doc.scrollingElement || doc.documentElement; };
  const failed = (turn, site) => $$(site.again, turn).filter((b) => shown(b) && !b.querySelector('img'));
  /* The first thing in a message that is still on its way: a picture, a part the site says is busy, a word like "Loading …", a circle
     that turns. Signs like these inside a finished card (a dot that blinks) don't count. */
  const veiled = (e) => { if (!e.offsetHeight) return true; for (let x = e; x && x !== doc.body; x = x.parentElement) if (css(x).opacity === '0') return true; return false; }; /* left over from loading: no height, or see-through */
  const FILLED = 'img, svg, canvas, video, iframe, input, hr', empty = (e) => !/\S/.test(e.textContent) && !e.querySelector(FILLED);
  /* The first answer that has nothing in it yet. If ChatGPT's own data says that it is empty, there is nothing to wait for. */
  const hollowed = (turn, site, given, ctx) => $$(site.blank, turn).find((e) => !given.has(e) && e.isConnected && empty(e) && shown(e.parentElement) && !(ctx && ctx.none && idsOf(e.closest(NUMBERED) || e).some((i) => ctx.none.has(i))));
  function pending(turn, site, given, ctx) {
    const b = hollowed(turn, site, given, ctx); if (b) return b;
    for (const i of $$('img', turn)) { if (i.loading === 'lazy') i.loading = 'eager'; if (!i.complete && !given.has(i) && i.getClientRects().length) return i; }
    for (const e of $$(['[aria-busy="true"]', '[role="status"]', '[role="progressbar"]', ...site.busy].join(', '), turn)) { if (given.has(e) || !e.getClientRects().length) continue; if (e.getAttribute('role') && (unseen(e, css(e)) || veiled(e) || e.closest(site.card) || (e.parentElement && e.parentElement.querySelector('button')))) continue; return e; }
    for (const f of $$('iframe', turn)) if (!given.has(f) && f.offsetWidth > 20 && f.offsetHeight > 20 && (css(f).visibility === 'hidden' || f.getAttribute('aria-hidden') === 'true' || (!voices.has(f) && post.sent > post.heard && clock() - post.last < 6000))) return f;
    if (turn.getAnimations) for (const a of turn.getAnimations({ subtree: true })) { const e = a.effect && a.effect.target; if (e && !given.has(e) && a.playState === 'running' && a.effect.getTiming().iterations === Infinity && e.getClientRects().length && css(e).opacity !== '0' && !e.closest(site.card)) return e; }
    return null;
  }
  /* Something that is on its way from one state to another, not something that goes on for ever. */
  const moving = (turn) => !!turn.getAnimations && turn.getAnimations({ subtree: true }).some((a) => { const t = a.playState === 'running' && a.effect && a.effect.getComputedTiming(); return t && Number.isFinite(t.endTime) && t.endTime - (a.currentTime || 0) < 4000 && a.effect.target && a.effect.target.getClientRects().length; });
  /* Some drawings, maps above all, can't be read whenever one likes: the browser throws the picture away as soon as it is on the screen. And their
     program draws anew, in another size, when the page is hidden for the copy. So the page is asked to draw once more, as if the window had changed its
     size, and the picture is taken in the same moment, after it was drawn and before it is shown. */
  const shots = new WeakMap(), bare = (w, h) => { const c = doc.createElement('canvas'); c.width = w; c.height = h; return c; }, blank = (c) => c.toDataURL('image/png') === bare(c.width, c.height).toDataURL('image/png');
  async function develop(turn) {
    const left = new Map(); for (const c of $$('canvas', turn)) { if (c.offsetWidth < 20 || c.offsetHeight < 20 || !c.width || !c.height || shots.has(c)) continue; try { if (blank(c)) left.set(c, [c.width, c.height]); } catch (e) { /* drawn from another site: it can't be read at all */ } }
    if (!left.size || !root.ResizeObserver) return; const probe = doc.createElement('i'), nudged = []; probe.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;visibility:hidden';
    const look = () => left.forEach(([w, h], c) => { if (c.width !== w || c.height !== h) return; try { const k = bare(w, h); k.getContext('2d').drawImage(c, 0, 0); if (!blank(k)) { shots.set(c, k.toDataURL('image/png')); left.delete(c); } } catch (e) { left.delete(c); } }), eye = new root.ResizeObserver(look); doc.body.append(probe); eye.observe(probe);
    let on = true, n = 0; const tick = () => { if (!on) return; probe.style.width = `${2 + (n++ % 2)}px`; root.requestAnimationFrame(tick); }; tick(); /* it changes its size in every frame, so that every single one is looked at */
    for (let i = 0; i < 24 && left.size; i++) {
      if (i === 0 || i === 16) root.dispatchEvent(new root.Event('resize')); /* and those that only watch their own box get one that is a little narrower for a moment */
      if (i === 8) left.forEach((v, c) => { let b = c.parentElement; while (b && b !== turn && !(b.clientWidth && b.clientHeight)) b = b.parentElement; if (b && b !== turn) { nudged.push([b, b.getAttribute('style')]); b.style.setProperty('width', `${b.clientWidth - 1}px`, 'important'); } }); if (i === 10) nudged.splice(0).forEach(([b, was]) => styled(b, was));
      await frame();
    }
    on = false; nudged.forEach(([b, was]) => styled(b, was)); eye.disconnect(); probe.remove();
  }
  async function settled(turn, site, pace, ctx) {
    let last = '', same = 0, what = null, since = 0, tries = 0, moved = 0, restless = 0, most = turn.textContent.length, grown = 0, end = clock() + 90000; const states = new Map(), eye = new root.MutationObserver(() => { moved = clock(); }); eye.observe(turn, { subtree: true, childList: true, characterData: true, attributes: true });
    try { while (same < 2 && clock() < end) {
      const len = turn.textContent.length; if (len > most) { most = len; grown = clock(); restless = 0; end = grown + 90000; } /* an answer that is still being written: as long as words are coming, and a moment longer */
      const p = pending(turn, site, ctx.given, ctx);
      if (p) {
        if (p !== what) { what = p; since = clock(); } same = 0; const r = p.getBoundingClientRect(); if (r.bottom < 0 || r.top > root.innerHeight) p.scrollIntoView({ block: 'center', behavior: 'instant' });
        if (clock() - since > ctx.patience) { ctx.given.add(p); if (p.localName === 'img' || p.getAttribute('aria-busy') === 'true' || p.getAttribute('role') === 'status' || (site.blank && p.matches(site.blank))) ctx.late.push(p); ctx.patience = 2500; } await wait(Math.max(50, pace)); continue;
      }
      const f = failed(turn, site); if (f.length && tries < 3) { tries++; f.forEach((b) => b.click()); same = 0; await wait(700 * tries); continue; }
      if (clock() - moved < 130 || (grown && clock() - grown < 1200) || moving(turn) || (doc.fonts && doc.fonts.status === 'loading')) { restless = restless || clock(); if (clock() - restless < 3500) { same = 0; await wait(40); continue; } } /* cards that fade in, charts that grow, signs whose font is still on its way */
      const now = `${turn.isConnected} ${Math.round(turn.getBoundingClientRect().height)} ${len} ${$$('img, iframe', turn).length}`, times = (states.get(now) || 0) + (now === last ? 0 : 1); states.set(now, times); same = now === last ? same + 1 : times > 6 ? 2 : 0; /* something that goes back and forth never stands still */ last = now; await wait(pace);
    } } finally { eye.disconnect(); }
    await Promise.all($$('img', turn).filter((i) => i.complete && i.naturalWidth).map((i) => Promise.race([i.decode().catch(() => {}), wait(1500)]))); await develop(turn);
  }

  /* ---------- Small apps ----------
     A small app runs in a frame of another address. Nobody can look into it from here, and Chrome prints it without its colours. But the
     page hands every app its content in a message. One rule and one line are added to that message: the app prints its colours, and it
     tells which words it shows. Nothing else changes in it. */
  let voices = new WeakMap(); const post = { sent: 0, heard: 0, last: 0 };
  function ear(drawn) { /* this runs inside the app */
    let last = '', timer = 0; const plain = (e) => { const c = getComputedStyle(e).backgroundColor, n = (c.match(/[\d.]+/g) || []).map(Number); if (n.length === 3 && n.every((v) => v * (/^color/.test(c) ? 255 : 1) > 246)) e.style.setProperty('background-color', 'transparent', 'important'); }; /* nearly white, like the page: on white paper that would leave a faint box */
    const say = () => { if (!document.body) { soon(); return; } plain(document.documentElement); plain(document.body); const r = drawn(document.body), t = JSON.stringify(r); if (t !== last) { last = t; r.cp = 'app'; top.postMessage(r, '*'); } }, soon = () => { clearTimeout(timer); timer = setTimeout(say, 120); };
    new MutationObserver(soon).observe(document, { subtree: true, childList: true, characterData: true, attributes: true }); addEventListener('load', soon); soon();
  }
  function listen() {
    const add = `<style>*,*::before,*::after{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}</style><script>(${ear})(${drawn});</` + 'script>', done = new Set(), put = (t) => (/<\/head>/i.test(t) ? t.replace(/<\/head>/i, (x) => add + x) : add + t);
    const tap = (w) => {
      let M = null; try { M = w.MessagePort.prototype; } catch (e) { return; /* a frame of another address */ } if (done.has(M)) return; done.add(M); const was = M.postMessage;
      M.postMessage = function (m, ...more) { const x = Array.isArray(m) && m[2], k = x && typeof x === 'object' && ['html', 'code'].find((y) => typeof x[y] === 'string'); if (k) { post.sent++; post.last = clock(); m = [m[0], m[1], { ...x, [k]: put(x[k]) }, ...m.slice(3)]; } return was.call(this, m, ...more); };
      undo.push(() => { M.postMessage = was; });
    };
    const frames = (n) => { if (n.nodeType === 1) for (const f of n.localName === 'iframe' ? [n] : n.querySelectorAll('iframe')) { tap(f.contentWindow); f.addEventListener('load', () => { if (doc.contains(f)) tap(f.contentWindow); }); } };
    const hear = (e) => { const d = e.data; if (!d || d.cp !== 'app' || typeof d.words !== 'string') return; let w = e.source; for (let i = 0; w && w.parent !== root && w.parent !== w && i < 9; i++) w = w.parent; const f = $$('iframe').find((x) => x.contentWindow === w); if (!f) return; if (!voices.has(f)) post.heard++; voices.set(f, { words: d.words, extra: String(d.extra || '') }); };
    post.sent = post.heard = 0; tap(root); frames(doc.documentElement); const eye = new root.MutationObserver((l) => l.forEach((x) => x.addedNodes.forEach(frames))); eye.observe(doc, { childList: true, subtree: true }); root.addEventListener('message', hear); undo.push(() => { eye.disconnect(); root.removeEventListener('message', hear); });
  }
  const until = async (f, ms, sleep = wait) => { for (const end = clock() + ms; clock() < end; await sleep(40)) if (f()) return true; return !!f(); };
  const deaf = (site) => turnsOf(site).flatMap((t) => $$('iframe', t)).filter((f) => f.offsetWidth > 20 && f.offsetHeight > 20 && !voices.has(f));
  /* Apps that were open before the button was clicked got their content without the rule, so the page has to build them once more. For
     visitors ChatGPT does that when the colour scheme changes; for people who are signed in, when they leave the chat and come back. Only a
     chat with an address of its own can be opened again; and nothing interrupts it on the way, so that nobody ends up on another page. */
  async function reopen(site) {
    if (!/\/(share|s|c)\/(e\/)?[\w-]{8,}/.test(root.location.pathname)) return; const at = root.location.href; root.history.pushState({}, '', '/'); root.dispatchEvent(new root.PopStateEvent('popstate', { state: {} })); await until(() => !turnsOf(site).length, 2500, nap); root.history.back(); await until(() => root.location.href === at && turnsOf(site).length, 15000, nap); await nap(150);
  }
  async function renew(site) {
    if (!doc.querySelector('[data-conversation-transcript]')) { if (doc.querySelector('[data-turn-key]')) await reopen(site); return; }
    const store = root.localStorage, was = store.getItem('theme'), set = (v) => { if (v === null) store.removeItem('theme'); else store.setItem('theme', v); root.dispatchEvent(new root.StorageEvent('storage', { key: null })); };
    set('dark'); undo.push(() => set(was)); await until(() => post.sent, 700); set('light'); await until(() => !deaf(site).length, 6000);
  }
  /* White paper for a dark page: whoever is signed in chose light or dark, or leaves it to the computer. ChatGPT looks that up again each time its
     window gets the focus. As long as the copy is being made, it finds "light", and draws everything in its own light colours, charts and small
     apps included. Nothing is written down, so afterwards it is as dark as before. */
  const gloomy = () => [doc.documentElement, doc.body].some((e) => [...e.classList].some((c) => DARK.test(c)) || [...e.attributes].some((a) => THEMED.test(a.name) && /dark/i.test(a.value)));
  async function sunrise(site) {
    const real = Object.getOwnPropertyDescriptor(root.Document.prototype, 'cookie'), look = () => root.dispatchEvent(new root.Event('focus')); if (!site.theme || !real || !doc.querySelector('[data-turn-key]')) return;
    Object.defineProperty(doc, 'cookie', { configurable: true, get: () => [`${site.theme}=light`, ...real.get.call(doc).split('; ').filter((c) => c && !c.startsWith(`${site.theme}=`))].join('; '), set: (v) => real.set.call(doc, v) }); undo.push(() => { delete doc.cookie; look(); });
    look(); if (await until(() => !gloomy(), 1200)) await wait(150);
  }

  /* ---------- The whole chat ----------
     ChatGPT keeps only the messages around the screen. In a window that is taller than the chat it draws all of them at once, and goes on
     fetching older ones as long as there is room. */
  const older = (site, box = scroller(turnsOf(site)[0] || doc.body)) => { const l = box === doc.scrollingElement || box === doc.documentElement ? [] : turnsOf(site); return (l.length && $$(site.more, box).find((e) => e.getClientRects().length && l[0].compareDocumentPosition(e) & 2 && !e.contains(l[0]) && !e.closest(site.turns.join(', ')))) || null; };
  async function unroll(site, want, ctx) {
    await null; const box = ctx.box || scroller(turnsOf(site)[0]); if (box === doc.body || box === doc.documentElement || box === doc.scrollingElement) return false; ctx.box = box;
    const was = box.getAttribute('style'), top = box.scrollTop; undo.push(() => { styled(box, was); box.scrollTop = top; }); let h = box.clientHeight, last = '', since = clock(), what = null, held = 0, clicks = 0, paged = 0, pressed = 0, head = '', follows = 0, before = [0, 0]; const start = since, given = new WeakSet(), states = new Map();
    while (clock() - start < (paged ? 1200000 : 90000)) {
      const l = turnsOf(site), all = [...l, ...$$('[data-virtualized-turns-below]', box)].map((e) => e.getBoundingClientRect()), need = Math.max(box.scrollHeight > box.clientHeight + 2 ? box.scrollHeight : 0, all.length ? Math.max(...all.map((b) => b.bottom)) - Math.min(...all.map((b) => b.top)) : 0);
      const open = hollowed(box, site, given, want), want1 = Math.ceil(need * 1.25 + 4000); if (open) { if (open !== what) { what = open; held = clock(); } else if (clock() - held > 15000) given.add(open); }
      if (h < need + 1500 && !open && follows < 3) { /* an empty space at the end that is always as high as the window would let it grow for ever */
        const more = h - before[1]; follows = before[1] && Math.abs(need - before[0] - more) < more * 0.05 + 20 ? follows + 1 : 0; before = [need, h]; h = ctx.whole ? want1 : Math.min(want1, Math.max(h * 1.6, h + 7000)); for (const [k, v] of [['height', `${h}px`], ['max-height', 'none'], ['min-height', '0px'], ['flex', 'none']]) box.style.setProperty(k, v, 'important'); }
      /* The older messages of a long chat come bit by bit, each time the first one is in sight. */
      const more = older(site, box), key = l[0] ? keyOf(l[0]) : ''; if (key !== head) { head = key; clicks = 0; }
      if (more) { paged = clock(); ctx.tell({ step: 'load', done: l.length }); if (more.localName === 'button' && clicks < 4 && paged - pressed > 700 * (clicks + 1)) { pressed = paged; clicks++; more.click(); } }
      const have = new Set(l.flatMap(idsOf)), gone = !!want && have.size > 0 && want.some((x) => !have.has(x.id)), now = `${l.length} ${Math.round(need)} ${key} ${gone} ${h} ${!!open} ${!!more} ${clicks}`; if (now !== last) { last = now; since = clock(); states.set(now, (states.get(now) || 0) + 1); if (states.get(now) > 6 && l.length && !open && !more) break; }
      const calm = clock() - since; if (l.length && !open && calm > (more ? (clicks > 3 ? 4000 : 45000) : want ? (gone ? 6000 : 300) : paged || ctx.whole ? 900 : 2500)) break; await wait(50);
    }
    ctx.short = !!older(site, box);
    ctx.whole = true;
    return true;
  }
  /* Past every part of the chat once, like someone who reads it: code gets its title and its colours, charts are drawn and cards fade in only
     when they come into sight. The window of the chat is as tall as the chat now, so what moves is the part of the page around it. */
  const frame = () => Promise.race([new Promise((k) => root.requestAnimationFrame(() => root.requestAnimationFrame(k))), wait(80)]);
  async function pass(site, box, units, tell) {
    let by = null; for (let e = box.parentElement; e && !by; e = e.parentElement) if (e.scrollHeight > e.clientHeight + 40 && !/visible|clip/.test(css(e).overflowY)) by = e;
    const at = () => box.getBoundingClientRect().top, end = () => Math.max(...units.map((u) => u.getBoundingClientRect().bottom)), top0 = by ? by.scrollTop : 0, was = box.getAttribute('style'); let y = Math.min(...units.map((u) => u.getBoundingClientRect().top)) - at(), k = 0;
    for (const step = Math.max(300, root.innerHeight * 0.9); y < end() - at(); y += step) { if (by) by.scrollTop += at() + y; else box.style.setProperty('transform', `translateY(${-y}px)`, 'important'); await frame(); while (k < units.length - 1 && units[k].getBoundingClientRect().bottom < 0) k++; tell(k + 1); }
    if (by) by.scrollTop = top0; else styled(box, was); await until(() => !$$(site.bar, box).some((e) => !/\S/.test(e.textContent)), 1500);
  }
  /* The numbers of the messages in a part of the page, as ChatGPT's own data calls them. */
  const NUMBERED = '[data-chatgpt-search-message-ids], [data-message-id], li[data-message-role][id]';
  /* What ChatGPT said in between, while it was working, can be folded away in the line "Worked for 25m". It has a number, but nobody sees it. */
  const folded = (e) => { if (!e.getClientRects().length && !$$('*', e).some((x) => x.getClientRects().length)) return true; for (let x = e.parentElement; x && x !== doc.body; x = x.parentElement) if (x.getAttribute('aria-hidden') === 'true' && x.offsetHeight < 2) return true; return false; };
  const numbers = (x) => (x.getAttribute('data-chatgpt-search-message-ids') || x.getAttribute('data-message-id') || x.id).split(/\s+/).filter(Boolean);
  const awayOf = (e) => { const all = $$(NUMBERED, e), seen = new Set(all.filter((x) => !folded(x)).flatMap(numbers)); return all.filter(folded).flatMap(numbers).filter((i) => !seen.has(i)); };
  const idsOf = (e) => [...(e.matches(NUMBERED) ? [e] : []), ...$$(NUMBERED, e)].flatMap(numbers);

  /* ---------- The chat as data ----------
     ChatGPT also delivers a shared chat as plain data; everyone who has the link may read it. That is a second source, and it has nothing
     to do with how the page looks. It lists every question and every answer. What the page folds away (its thoughts, its searches) and
     what it hides on purpose is left out here, too. */
  const replies = (t) => t.replace(/<(send_user_message_question_reply)>\s*(\[[\s\S]*?\])\s*<\/\1>/g, (all, tag, list) => { try { return JSON.parse(list).map((q) => [q.question, ...[].concat(q.answer === undefined ? q.answers || [] : q.answer)].filter((v) => typeof v === 'string').join('\n')).join('\n'); } catch (e) { return all; } }); /* ChatGPT asked something in between, and the person chose an answer */
  const worded = (x) => { /* an answer that is a program comes with its plain words; a letter or a post that somebody changed afterwards is shown with the new wording */
    const more = x.metadata || {}, own = more.writing_blocks || {}; if (more.model_dil_v2 && typeof more.model_dil_v2.fallbackMarkdown === 'string') return more.model_dil_v2.fallbackMarkdown; return replies((x.content.parts || []).filter((p) => typeof p === 'string').join('\n')).replace(/^:::[\w-]+\{[^\n]*?\bid="([^"\n]+)"[^\n]*\n([\s\S]*?)\n:::[ \t]*$/gm, (all, k) => (own[k] && typeof own[k].content === 'string' ? own[k].content : all)).replace(/^# [^\n]+:\n[\s\S]*?\n## My request[^\n]*:\n/, ''); /* and a quote in front of a question only as a small label */
  };
  async function source(id) {
    const m = id === 'GPT' && /^\/share\/(?:e\/)?([\w-]{20,60})\/?$/.exec(root.location.pathname); if (!m) return null;
    try {
      const got = await Promise.race([root.fetch(`/backend-api/share/${m[1]}`, { headers: { accept: 'application/json' } }).then((a) => (a.ok ? a.json() : null)), wait(15000)]), l = got && got.linear_conversation; if (!Array.isArray(l)) return null;
      const all = l.map((n) => n && n.message).filter((x) => x && x.author && /^(user|assistant)$/.test(x.author.role) && x.content && /^(text|multimodal_text)$/.test(x.content.content_type) && x.recipient === 'all' && (!x.channel || x.channel === 'final') && !(x.metadata || {}).is_visually_hidden_from_conversation)
        .map((x) => ({ id: x.id, role: x.author.role, text: worded(x), code: (x.metadata || {}).model_dil_v2 || null, any: (x.content.parts || []).some((p) => p && (typeof p !== 'string' || /\S/.test(p))), apps: ((x.metadata || {}).content_references || []).filter((c) => c && c.category === 'app_block').length })), want = all.filter((x) => x.any); want.none = new Set(all.filter((x) => !x.any).map((x) => x.id)); return want;
    } catch (e) { return null; }
  }

  /* ---------- The copy of one message ---------- */
  let serial = 0, surface = '', night = false;
  /* Many at once. The browser works out the layout anew after every change, so first comes everything that only looks, then the marks. */
  function readAll(units, site) { const outs = units.map((u) => outOf(u, site)), l = units.map((u, i) => read(u, site, outs[i])), was = look(units, outs); l.forEach((x, i) => { x.was = was[i]; x.parts = units[i].getElementsByTagName('*').length; x.tall = units[i].getBoundingClientRect().height; x.length = units[i].textContent.length; }); return l; }
  function look(units, outs) { outs.forEach((o) => o.forEach((x) => x.setAttribute('data-cp-out', ''))); const l = units.map(seen); outs.forEach((o) => o.forEach((x) => x.removeAttribute('data-cp-out'))); return l; }
  function read(unit, site, out) {
    const twin = unit.cloneNode(true), drop = [], air = [], todo = [], frames = [], n = ++serial;
    /* What stays out leaves its space behind, so that everything else stands where it stands on the page: a row of its own becomes an empty block;
       something in a line or beside other things stays as it is, only that nobody sees it. Bigger things (an advertisement) and the button that
       folds a question go completely; what comes after them moves up. */
    const hole = (o, c, s) => {
      if (s.display === 'none' || /absolute|fixed/.test(s.position)) { drop.push(c); return; }
      if (s.display === 'contents') { const k = [...c.children]; [...c.childNodes].forEach((x) => { if (x.nodeType === 3) drop.push(x); }); [...o.children].forEach((x, i) => { if (x.namespaceURI === SVG) drop.push(k[i]); else hole(x, k[i], css(x)); }); return; }
      const h = o.offsetHeight, p = css(o.parentElement), alone = !/^(inline|table)/.test(s.display) && s.float === 'none' && (/^(block|flow-root|list-item|contents)$/.test(p.display) || /flex.*column/.test(p.display + p.flexDirection)); if (!h && !o.offsetWidth) { drop.push(c); return; }
      if (h > 90 || (o.closest(ASKED) && (o.hasAttribute('aria-expanded') || o.querySelector('[aria-expanded]')))) air.push([c, -1]); else if (alone) air.push([c, h + px(s.marginTop) + px(s.marginBottom)]); else veil(o, c);
    };
    const pair = (o, c, inSvg) => {
      if (o.nodeType !== 1) return;
      const svg = o.namespaceURI === SVG;
      if (!svg) {
        const s = css(o); if (out.has(o) || s.display === 'none') { hole(o, c, s); return; }
        settle(o, c, s, todo, frames);
      }
      if (o.shadowRoot && c.attachShadow && !c.shadowRoot) { const sh = c.attachShadow({ mode: 'open' }); o.shadowRoot.childNodes.forEach((x) => sh.appendChild(x.cloneNode(true))); try { sh.adoptedStyleSheets = [...o.shadowRoot.adoptedStyleSheets]; } catch (e) { /* made in another document */ } }
      const a = o.childNodes, b = [...c.childNodes]; for (let i = 0; i < a.length; i++) pair(a[i], b[i], svg || inSvg);
    };
    pair(unit, twin, false); air.forEach(([c, h]) => { const g = doc.createElement('div'); g.className = h < 0 ? 'cp-gap cp-cut' : 'cp-gap cp-air'; g.setAttribute('aria-hidden', 'true'); if (h < 0) g.hidden = true; else g.style.height = `${h}px`; c.replaceWith(g); }); drop.forEach((x) => x.remove()); twin.classList.add('cp-turn'); rename(twin, n);
    const left = []; out.forEach((e) => { for (let x = e.parentElement; x && x !== unit.parentElement; x = x.parentElement) if (out.has(x)) return; const s = css(e); if (!shown(e) || unseen(e, s) || s.opacity === '0') return; const t = visible(e); if (word(t)) left.push(short(t)); }); /* the words that stay out, so that nothing disappears in silence */
    return { unit, twin, todo, frames, left, spots: spots(unit, out), drawn: drawn(unit, out, ASKED), said: said(unit, site), failed: failed(unit, site).length };
  }
  /* It keeps its place, but nobody sees it, and there is no picture and no address left in it. */
  const DOT = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAAAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==';
  function veil(o, c) {
    c.setAttribute('data-cp-off', ''); const a = [o, ...o.querySelectorAll('*')]; [c, ...c.querySelectorAll('*')].forEach((x, i) => {
      for (const k of ['href', 'srcset', 'title', 'id', 'poster', 'action']) if (x.namespaceURI !== SVG && x.hasAttribute(k)) x.removeAttribute(k); if (/^(source|track)$/.test(x.localName)) x.remove();
      if (/^(img|iframe|video|object|embed)$/.test(x.localName)) { const w = a[i].offsetWidth, h = a[i].offsetHeight, t = x.localName === 'img' ? x : doc.createElement('span'); if (t !== x) { t.style.display = 'inline-block'; x.replaceWith(t); } else { t.src = DOT; t.alt = ''; } t.style.setProperty('width', `${w}px`, 'important'); t.style.setProperty('height', `${h}px`, 'important'); }
    });
  }
  const said = (e, site) => { const c = (s) => $$(s, e).length + (e.matches(s) ? 1 : 0); return (site.ask ? c(site.ask) : 0) + (c(site.answer) ? 1 : 0) || 1; };
  /* The page offers some pictures in several sizes and shows a small one on a small screen. Paper is finer: the first one with twice the width, or the largest. */
  function sharpest(i) {
    const set = i.srcset || (i.parentElement && i.parentElement.localName === 'picture' && ($$('source[srcset]', i.parentElement).find((s) => (!s.media || root.matchMedia(s.media).matches) && (!s.type || !/avif|jxl/.test(s.type))) || {}).srcset) || ''; if (!set || !i.offsetWidth) return '';
    const l = set.split(/,\s+/).map((x) => x.trim().split(/\s+/)).filter((x) => x[0]).map(([u, d = '1x']) => ({ u: new root.URL(u, doc.baseURI).href, w: /w$/.test(d) ? parseFloat(d) : parseFloat(d) * i.offsetWidth })).sort((a, b) => a.w - b.w); return ((l.find((x) => x.w >= i.offsetWidth * 2) || l[l.length - 1]) || {}).u || '';
  }
  /* What a plain copy of the HTML would lose: what was typed or chosen, what was drawn, what is folded or scrolled away. */
  function settle(o, c, s, todo, frames) {
    const t = o.localName, set = (k, v) => c.style.setProperty(k, v, 'important'); if (s.backgroundColor === surface && s.backgroundImage === 'none') c.dataset.cpFlat = ''; /* the page's own ground, nearly white: the paper is white */
    if (night) { [...c.attributes].forEach((a) => { if (THEMED.test(a.name) && /dark/i.test(a.value)) a.value = a.value.replace(/dark/i, 'light'); }); [...c.classList].forEach((x) => { if (DARK.test(x)) c.classList.replace(x, x.replace(/dark/i, 'light')); }); } /* parts that carry the dark colours themselves */
    const ow = o.offsetWidth, oh = o.offsetHeight, still = (url) => { const i = doc.createElement('img'); i.src = url; i.alt = o.getAttribute('aria-label') || ''; i.setAttribute('data-cp-drawn', ''); i.className = o.className; i.style.cssText = `${o.style.cssText};width:${ow}px !important;height:${oh}px !important;max-width:none !important;max-height:none !important;object-fit:${s.objectFit}`; c.replaceWith(i); };
    if (t === 'img') { const src = o.currentSrc || o.src, best = sharpest(o); if (best && best !== src) c.dataset.cpBest = best; c.removeAttribute('srcset'); c.removeAttribute('sizes'); c.loading = 'eager'; c.decoding = 'sync'; if (src) c.src = src; if (o.parentElement && o.parentElement.localName === 'picture') todo.push(() => c.parentElement && c.parentElement.querySelectorAll('source').forEach((x) => x.remove())); }
    else if (t === 'input') { if (/checkbox|radio/.test(o.type)) c.toggleAttribute('checked', o.checked); else if (o.type !== 'password' && o.type !== 'file') c.setAttribute('value', o.value); }
    else if (t === 'textarea') c.textContent = o.value;
    else if (t === 'select') [...c.options].forEach((x, i) => x.toggleAttribute('selected', o.options[i].selected));
    else if (t === 'canvas') todo.push(() => { let url = shots.get(o) || ''; try { if (!blank(o)) url = o.toDataURL('image/png'); } catch (e) { /* drawn from another site */ } if (url) still(url); else frames.push(borrow(o, c)); });
    else if (t === 'video') { if (o.videoWidth) todo.push(() => { const k = doc.createElement('canvas'); k.width = o.videoWidth; k.height = o.videoHeight; try { k.getContext('2d').drawImage(o, 0, 0); still(k.toDataURL('image/png')); } catch (e) { frames.push(borrow(o, c)); } }); }
    else if (/^(iframe|object|embed)$/.test(t) && o.offsetWidth > 20 && o.offsetHeight > 20) frames.push(borrow(o, c));
    if (s.position === 'fixed' || s.position === 'sticky') { /* a bar that stays in view needs its own background on the screen; on paper the same colour twice would only leave a hairline */
      set('position', 'relative'); set('inset', 'auto'); const p = o.parentElement && css(o.parentElement); if (p && s.backgroundColor === p.backgroundColor && s.backgroundImage === p.backgroundImage) c.dataset.cpFlat = '';
    }
    if (s.animationName !== 'none' && (/infinite/.test(s.animationIterationCount) || (s.animationTimeline && s.animationTimeline !== 'auto'))) set('animation', 'none'); /* what moves without end or with the scroll bar stands still */
    if (s.contentVisibility !== 'visible' || s.containIntrinsicSize !== 'none') { set('content-visibility', 'visible'); set('contain-intrinsic-size', 'none'); }
    const scrolls = (v) => /auto|scroll/.test(v), taller = o.scrollHeight - o.clientHeight > 3, wider = o.scrollWidth - o.clientWidth > 3, clamp = s.webkitLineClamp && s.webkitLineClamp !== 'none', plain = () => { set('mask-image', 'none'); set('-webkit-mask-image', 'none'); };
    const high = o.clientHeight && taller && (scrolls(s.overflowY) || (o.closest(ASKED) && o.clientWidth > 150 && (clamp || /hidden|clip/.test(s.overflowY)))), wide = o.clientWidth && wider && scrolls(s.overflowX);
    if (high) { /* a long question; a label on a small card that is shortened after two lines stays like that */ c.dataset.cpOpen = ''; set('height', 'auto'); plain(); if (clamp) { set('-webkit-line-clamp', 'none'); set('display', 'block'); } }
    if (/^inline-(block|flex|grid)$/.test(s.display) && o.offsetHeight > 60 && o.querySelector('table, pre, [data-horizontal-scroll]')) { const was = around(o); todo.push(() => surround(c, was)); }
    if (wide) c.dataset.cpWide = '';
    const moves = scrolls(s.overflowX) || scrolls(s.overflowY); if (high || wide) set('max-height', 'none');
    if (high || wide || (moves && o.clientHeight && o.clientWidth)) { for (const [k, v, more, now] of [['overflow-x', s.overflowX, wider, wide], ['overflow-y', s.overflowY, taller, high]]) set(k, now || !more || !/hidden|clip/.test(v) ? 'visible' : 'clip'); } /* always both: a box that is open in only one direction still cuts, and the printer can't divide it. What the page itself hides stays hidden. */
    if (o.clientWidth && (scrolls(s.overflowX) || scrolls(s.overflowY))) { /* on many computers a scroll bar takes space, even an empty one: that strip stays free, or everything beside and below it would move */
      const strip = (all, inner, a, b) => all - inner - px(s[a]) - px(s[b]), low = strip(o.offsetHeight, o.clientHeight, 'borderTopWidth', 'borderBottomWidth'), side = strip(o.offsetWidth, o.clientWidth, 'borderLeftWidth', 'borderRightWidth'), end = s.direction === 'rtl' ? 'Left' : 'Right';
      if (low > 2) set('padding-bottom', `${px(s.paddingBottom) + low}px`); if (side > 2) set(`padding-${end.toLowerCase()}`, `${px(s[`padding${end}`]) + side}px`);
      if (s.boxSizing !== 'border-box') { const tall = o.offsetHeight; if (side > 2) set('width', s.width); if (low > 2) todo.push(() => { if (Math.abs(c.offsetHeight - tall - low) < 1) set('height', `${px(css(c).height) - low}px`); }); } /* its size is that of the content, and the bar was taken from it */
    }
    if (moves) { plain(); if (s.display === 'block') set('display', 'flow-root'); /* otherwise the margins in it would merge with those around it */ }
  }
  /* A part that can't be copied, only moved: a small app in a frame. It goes onto the paper as it is, without loading again, and back
     to its place afterwards. */
  function borrow(o, c) {
    const place = doc.createElement('span'); place.hidden = true; const w = o.offsetWidth, h = o.offsetHeight, before = o.getAttribute('style'); ['src', 'srcdoc', 'data'].forEach((k) => c.removeAttribute(k)); /* until the real one takes its place, the copy must not begin to load */
    const put = (parent, node, ref) => (parent.moveBefore && parent.isConnected && node.isConnected ? parent.moveBefore(node, ref) : parent.insertBefore(node, ref));
    return { go: () => { if (!o.isConnected || !c.isConnected) return; o.parentNode.insertBefore(place, o); put(c.parentNode, o, c); c.remove(); for (const [k, v] of [['box-sizing', 'border-box'], ['width', `${w}px`], ['height', `${h}px`], ...(css(o).backgroundColor === surface ? [['background', 'none']] : [])]) o.style.setProperty(k, v, 'important'); }, back: () => { if (!place.isConnected) return; put(place.parentNode, o, place); place.remove(); styled(o, before); } };
  }
  /* Names inside a drawing (colour runs, cut-outs) have to be unique, or the copy would borrow them from the hidden original. */
  function rename(twin, n) {
    const ids = new Map(); $$('svg [id]', twin).forEach((e) => { ids.set(e.id, `cp${n}-${e.id}`); e.id = ids.get(e.id); }); if (!ids.size) return;
    $$('svg, svg *', twin).forEach((e) => { for (const a of [...e.attributes]) { if (a.name === 'id') continue; let v = a.value.replace(/url\((["']?)#([^)"']+)\1\)/g, (m, q, id) => (ids.has(id) ? `url(#${ids.get(id)})` : m)); if (/href$/.test(a.name) && v[0] === '#' && ids.has(v.slice(1))) v = '#' + ids.get(v.slice(1)); if (v !== a.value) a.value = v; } });
  }

  /* ---------- What someone sees ---------- */
  /* Read by the browser itself, not by the code that made the copy: on the page (without what stays out), and later on the paper. */
  function seen(e) {
    const vis = (s) => $$(s, e).filter((x) => shown(x) && !x.closest('.cp-gap')); /* my own empty blocks don't count */
    const pics = vis('img:not([data-cp-drawn])').filter((i) => i.offsetWidth > 5), big = (x) => x.offsetWidth > 20, apps = vis('iframe, object, embed').filter(big);
    return { text: e.innerText, pics: pics.map((i) => i.dataset.cpSrc || i.currentSrc || i.src), broken: pics.filter((i) => !(i.complete && i.naturalWidth)).length, drawn: vis('canvas, video, img[data-cp-drawn]').filter(big).length, tables: vis('table').length, rows: vis('tr').length, cells: vis('td, th').length, links: vis('a[href]').map((a) => a.getAttribute('href')),
      maths: vis('.katex, math:not(.katex math), mjx-container').length, frames: apps.length, sizes: apps.map((x) => `${x.offsetWidth}×${x.offsetHeight}`), code: vis('pre, code-block:not(:has(pre)), [data-testid="code-block"]:not(:has(pre)), [data-code-block="true"]:not(:has(pre))').length, fields: vis('input, select, textarea').map((x) => `${x.localName} ${x.type === 'checkbox' || x.type === 'radio' ? x.checked : x.value} ${x.placeholder || ''}`) };
  }
  /* The words as they are drawn, for the comparison with the finished PDF: chosen options and typed text count. Numbers of lists and
     words that a style sheet adds are kept apart, and so is what the page itself cuts off with "…"; those may be there or not. This one stands
     alone, so that it can also be used inside a card in a frame. */
  function drawn(top, out, open) {
    const words = [], extra = [], range = document.createRange(), css = (e, p) => getComputedStyle(e, p), text = (s) => { if (/\S/.test(s || '')) words.push(s); };
    const roman = (n) => [['m', 1000], ['cm', 900], ['d', 500], ['cd', 400], ['c', 100], ['xc', 90], ['l', 50], ['xl', 40], ['x', 10], ['ix', 9], ['v', 5], ['iv', 4], ['i', 1]].reduce((r, [s, v]) => { while (n >= v) { r += s; n -= v; } return r; }, '');
    const visit = (n, off) => {
      if (n.nodeType === 3) { if (!/\S/.test(n.data)) return; range.selectNodeContents(n); if ([...range.getClientRects()].some((r) => r.width > 0.5 && r.height > 0.5)) (off || /symbol|icon/i.test(css(n.parentElement).fontFamily.split(',')[0]) || parseFloat(css(n.parentElement).webkitTextStrokeWidth) > 0 ? extra : words).push(n.data); return; } /* letters with an outline are drawn in a PDF, not written */
      if (n.nodeType !== 1 || (out && out.has(n)) || /^(script|style|noscript|template)$/.test(n.localName)) return; const s = css(n); if (s.display === 'none' || s.visibility === 'hidden' || s.opacity === '0' || (s.position === 'absolute' && n.offsetWidth <= 1 && n.offsetHeight <= 1) || (s.position === 'absolute' && /^rect\([01]px,? [01]px,? [01]px,? [01]px\)$/.test(s.clip))) return;
      for (const p of ['::before', '::after']) { const c = css(n, p).content; for (const m of c.matchAll(/"((?:[^"\\]|\\.)*)"/g)) extra.push(m[1]); if (/counter/.test(c) && n.parentElement) extra.push(String([...n.parentElement.children].indexOf(n) + 1)); }
      if (s.display === 'list-item' && !/none|disc|circle|square/.test(s.listStyleType)) { const l = n.parentElement, i = [...l.children].filter((x) => x.localName === n.localName).indexOf(n), v = n.hasAttribute('value') ? n.value : (l.start || 1) + i; const t = s.listStyleType; extra.push(/roman/.test(t) ? roman(v) : /alpha|latin/.test(t) ? String.fromCharCode(97 + ((v - 1) % 26)) : String(v)); }
      if (n.localName === 'select') { text([...n.selectedOptions].map((o) => o.text).join(' ')); return; } if (n.localName === 'input') { if (!/checkbox|radio|hidden|password|range|color/.test(n.type)) text(n.value || n.placeholder); return; } if (n.localName === 'textarea') { text(n.value || n.placeholder); return; }
      const less = off || (((/hidden|clip/.test(s.overflowX) && n.scrollWidth - n.clientWidth > 1) || (/hidden|clip/.test(s.overflowY) && n.scrollHeight - n.clientHeight > 3)) && n.clientWidth > 0 && !(open && n.clientWidth > 150 && n.closest(open))); n.childNodes.forEach((c) => visit(c, less));
    };
    visit(top, false); return { words: words.join('\n'), extra: extra.join('\n') };
  }

  /* What a box cuts off: only in the directions in which it does. */
  const bars = (e, s) => { const r = e.getBoundingClientRect(), x = s.overflowX === 'visible', y = s.overflowY === 'visible'; return { left: x ? -1e9 : r.left, right: x ? 1e9 : r.right, top: y ? -1e9 : r.top, bottom: y ? 1e9 : r.bottom }; };
  /* How much of something is cut off by the boxes around it. A line that hardly shows doesn't show (on the page, half a line is not enough; on the paper it is); of a picture, every edge counts. */
  const hidden = (b, cages, whole, least = 0.4) => { let l = b.left, r = b.right, t = b.top, u = b.bottom; for (const c of cages) { l = Math.max(l, c.left); r = Math.min(r, c.right); t = Math.max(t, c.top); u = Math.min(u, c.bottom); } return r <= l || u - t < b.height * least ? b.width : Math.max(b.width - (r - l), whole ? b.height - (u - t) : 0); };
  const PICTURE = /^(img|canvas|video|iframe)$/;
  const cutOff = (n, l, cages, pic, least) => { const all = (l) => l.reduce((sum, c) => sum + hidden(c, cages, pic, least), 0), lost = all(l); if (pic || lost < 1) return lost; /* word by word: a space at the end of a line may hang over */ const q = doc.createRange(); let sum = 0; for (const m of n.data.matchAll(/\S+/g)) { q.setStart(n, m.index); q.setEnd(n, m.index + m[0].length); sum += all([...q.getClientRects()].filter((c) => c.width > 0.5 && c.height > 0.5)); } return sum; };
  /* Every piece of text, every picture and formula with its place in the message: how far from the left, how far down, where it ends. On the paper also: does it stand in
     something that was opened (a window with a scroll bar), that was made smaller to fit or moved up in its row? There the places differ on purpose.
     And a page that ends in a row of things side by side ends in each of them at another line: then every column counts for itself. Last, how
     much of it is cut off. On the page, what can be scrolled to isn't cut off; on the paper, nobody can scroll. */
  function spots(top, out) {
    const all = [], range = doc.createRange(), z = top.getBoundingClientRect(), known = new Map(), NONE = {}, torn = new Set(), about = (e) => {
      let v = known.get(e); if (v) return v; const up = e === top || !e.parentElement ? NONE : about(e.parentElement);
      if (up.away || (out && out.has(e)) || e.namespaceURI === SVG) v = { away: true }; else { const s = css(e); const cuts = e !== top && /hidden|clip|auto|scroll/.test(s.overflowX + s.overflowY), x = cuts && out && /auto|scroll/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 1, y = cuts && out && /auto|scroll/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 1, all1 = cuts ? [...(up.cage || []), bars(e, s)] : up.cage, cage = x || y ? (() => { const wide = x ? e.scrollWidth - e.clientWidth : 0, high = y ? e.scrollHeight - e.clientHeight : 0, back = s.direction === 'rtl' ? wide + e.scrollLeft : e.scrollLeft; return all1.map((c) => ({ left: c.left - (x ? back : 0), right: c.right + (x ? wide - back : 0), top: c.top - (y ? e.scrollTop : 0), bottom: c.bottom + (y ? high - e.scrollTop : 0) })); })() : all1; v = s.visibility === 'hidden' || s.opacity === '0' || unseen(e, s) || e.classList.contains('katex') ? { away: true } : out ? (cage === up.cage ? up : { cage }) : { open: e.hasAttribute('data-cp-open') || e.hasAttribute('data-cp-moved') ? e : up.open, col: torn.has(e.parentElement) ? e : up.col, free: up.free || e.hasAttribute('data-cp-wide') || (px(s.zoom) || 1) !== 1, cage }; } known.set(e, v); return v;
    };
    if (!out) $$('.cp-gap:not(.cp-air, .cp-cut)', top).forEach((g) => { for (let a = g.parentElement; a && a !== top; a = a.parentElement) { const s = css(a.parentElement); if (/^t[dh]$/.test(a.localName) || /grid/.test(s.display) || (/flex/.test(s.display) && !/column/.test(s.flexDirection))) torn.add(a.parentElement); } });
    const cuts = out ? [] : $$('.cp-cut, [data-cp-wide]', top).filter((e) => e.classList.contains('cp-cut') || (px(css(e).zoom) || 1) !== 1) /* after these, everything stands a little higher */, w = doc.createTreeWalker(top, 5), rows = []; let part = 0, over = 0;
    if (!out) $$('[data-cp-open], [data-cp-wide]', top).forEach((e) => { let r = null; for (let a = e; a !== top && a.parentElement && a.parentElement !== top; a = a.parentElement) { const s = css(a.parentElement); if (/grid|table-row$/.test(s.display) || (/flex/.test(s.display) && !/column/.test(s.flexDirection))) r = a.parentElement; } if (r && rows[rows.length - 1] !== r) rows.push(r); }); /* rows with something in them that was made smaller or opened: after them everything stands higher or lower */
    for (let n = w.nextNode(); n; n = w.nextNode()) { const pic = n.nodeType === 1; if (pic && !((PICTURE.test(n.localName) || n.classList.contains('katex')) && n.offsetWidth > 8 && n.offsetHeight > 8 && shown(n))) continue; const t = pic ? '\u25a1' : n.data.replace(/\s+/g, ''); if (!t) continue; const k = about(pic && !n.classList.contains('katex') ? n : n.parentElement); if (k.away) continue; while (cuts[part] && cuts[part].compareDocumentPosition(n) & 4) part++; while (rows[over] && (rows[over].compareDocumentPosition(n) & 20) === 4) over++; if (!pic) { range.setStart(n, n.data.search(/\S/)); range.setEnd(n, n.data.trimEnd().length); } const l = pic ? [n.getBoundingClientRect()] : [...range.getClientRects()].filter((c) => c.width > 0.5 && c.height > 0.5); if (l.length) all.push([t, l[0].left - z.left, l[0].top - z.top, l[l.length - 1].bottom - z.top, k, part + over * 1e5, k.cage ? cutOff(n, l, k.cage, pic, out ? 0.65 : 0.4) : 0, !!k.cage && hidden(l[0], k.cage) > l[0].width - 1]); }
    return all;
  }
  /* The same pieces on the paper: the first one that stands somewhere else. Where a page ends in between, the distance is longer, of course. */
  function shifted(was, now, y0, h, z) {
    let j = 0, before = null; const page = (y) => Math.floor((y0 + y) / h), far = (a, b) => Math.abs(a - b) > 2.5;
    for (const [t, ...p] of was) {
      const [x, y, b] = p.map((v) => v * z), a = now[j]; if (!a) return 0; let len = a[0].length, end = a[3], k = j, less = a[6]; while (len < t.length && now[k + 1]) { k++; len += now[k][0].length; end = now[k][3]; less += now[k][6]; } if (len !== t.length) return 0; j = k + 1; /* other words: that is what the first check is for */
      if (p[5] < 1.5 && less > 3) return { cut: t }; /* it could be seen on the page, but a box cuts it off on the paper */
      const near = before && before.open === a[4].open, same = near && before.col === a[4].col && before.part === a[5], on = page(a[2] + 2); if (a[4].free || a[7]) { before = null; continue; } /* made smaller, or cut off by a box: nobody sees it */
      if ((!before || near) && far(a[1], x)) return t; if (on === page(end - 2) && far(end - a[2], b - y)) return t; if (same && before.on === on && before.off === on && far(a[2] - before.top, y - before.y)) return t;
      before = { top: a[2], y, open: a[4].open, col: a[4].col, part: a[5], on, off: page(end - 2) };
    }
    return null;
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
  const THEMED = /^data-.*(theme|mode|scheme|style)$/, DARK = /^(dark|dark-theme|theme-dark)$/i;
  function daylight(boxes) {
    for (const e of new Set([doc.documentElement, doc.body, ...boxes])) {
      const cls = e.getAttribute('class'), st = e.getAttribute('style'), themed = [...e.attributes].filter((a) => THEMED.test(a.name) && /dark/i.test(a.value)).map((a) => [a.name, a.value]), dark = [...e.classList].filter((c) => DARK.test(c));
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
    [data-cp-off], [data-cp-off] * { visibility: hidden !important; }
    .cp-gap { display: block !important; float: none !important; clear: both; min-width: 0; margin: 0 !important; padding: 0 !important; border: 0 !important; background: none !important; grid-column: 1 / -1; flex: none !important; } tr.cp-gap { display: table-row !important; } tr.cp-gap[hidden] { visibility: collapse; } .cp-gap[hidden]:not(tr) { display: none !important; } .cp-gap > td { padding: 0 !important; border: 0 !important; background: none !important; }
    .cp-edge { position: absolute !important; left: 0; width: ${w}px; background: ${colour}; z-index: 2147483000; } /* the lower margin of one page and the upper margin of the next */
    html[data-cp][data-cp][data-cp], html[data-cp][data-cp][data-cp] body, html[data-cp] [data-cp-root] { page: auto !important; }
    @media print { html[data-cp][data-cp][data-cp] body > [data-cp-root][data-cp-root] { display: block !important; } html[data-cp][data-cp][data-cp] body > :not([data-cp-root]) { display: none !important; } } /* ChatGPT makes a print version of its own as soon as the print window opens */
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
  /* From where to where the chat really goes: the outer edges of its words and pictures. What a box cuts off isn't seen, so it doesn't count. */
  function span(bed) {
    const cages = new Map(), within = (e) => { if (!e || e === bed) return [-Infinity, Infinity]; let v = cages.get(e); if (!v) { v = within(e.parentElement); if (css(e).overflowX !== 'visible') { const b = e.getBoundingClientRect(); v = [Math.max(v[0], b.left), Math.min(v[1], b.right)]; } cages.set(e, v); } return v; };
    let l = Infinity, r = -Infinity; const see = (b, e) => { const [p, q] = within(e), x = Math.max(b.left, p), y = Math.min(b.right, q); if (y > x && b.height > 0) { l = Math.min(l, x); r = Math.max(r, y); } }, range = doc.createRange(), walk = doc.createTreeWalker(bed, 4);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) if (/\S/.test(n.data) && !n.parentElement.closest('[data-cp-wide]')) { range.selectNodeContents(n); for (const b of range.getClientRects()) see(b, n.parentElement); }
    $$('*', bed).forEach((e) => { const wide = e.closest('[data-cp-wide]'); if (wide && wide !== e) return; const s = css(e); if (wide) { const q = e.getBoundingClientRect(), f = e.dataset.cpRoom && filling(e); see(f ? { left: f[0], right: Math.min(f[1], f[0] + +e.dataset.cpRoom), height: q.height } : q, e.parentElement); } else if (/^(img|canvas|video|iframe|table|input|select|textarea)$/.test(e.localName) || px(s.borderTopWidth) || (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent')) see(e.getBoundingClientRect(), e.parentElement); }); return [l, r];
  }
  /* A window with a scroll bar may stand out of the text. What is in it gets all the room that the paper has, from where it starts. */
  const filling = (e) => { const l = [...e.children].map((c) => c.getBoundingClientRect()).filter((c) => c.width > 0 && c.height > 0); return l.length ? [Math.min(...l.map((c) => c.left)), Math.max(...l.map((c) => c.right), e.getBoundingClientRect().left + (e.scrollWidth > e.clientWidth + 1 ? e.scrollWidth * (e.currentCSSZoom || 1) : 0))] : null; }; /* to its last card, also if that stands out of its row */
  function tuck(bed, room) {
    const z = bed.getBoundingClientRect(), fence = (e) => { let r = Infinity; for (let x = e.parentElement; x && x !== bed; x = x.parentElement) if (css(x).overflowX !== 'visible') r = Math.min(r, x.getBoundingClientRect().right); return r; };
    const out = $$('[data-cp-wide]', bed).map((e) => [e, filling(e), fence(e), e.getBoundingClientRect()]).filter(([, f, r, q]) => f && r > q.right + 1 && (q.left < z.left - 1 || q.right > z.right + 1)), left = Math.min(z.left, ...out.map(([, f]) => f[0])); /* unless a box around it ends there, too: then it is as wide as that box */
    out.forEach(([e, f, r]) => { e.dataset.cpRoom = String(Math.max(200, Math.floor(Math.min(left + room, r) - f[0]))); });
  }
  /* A table that is wider than the page gets smaller as a whole; so does code with long lines. Only if it became too small to read, its
     lines wrap instead. */
  function fit(bed, room) {
    /* From where to where the words in it go. */
    const reach = (e) => { const q = doc.createRange(), w = doc.createTreeWalker(e, 4); let l = Infinity, r = -Infinity; for (let n = w.nextNode(); n; n = w.nextNode()) if (/\S/.test(n.data)) { q.selectNodeContents(n); for (const c of q.getClientRects()) if (c.width) { l = Math.min(l, c.left); r = Math.max(r, c.right); } } return [l, r]; };
    /* Smaller, but it begins where it began: the space in front of it must not shrink along. */
    const smaller = (e, k, from) => { e.style.setProperty('zoom', String(k), 'important'); const by = from - reach(e)[0]; if (by > 0.3 && by < 60 && css(e).direction !== 'rtl') e.style.setProperty('padding-left', `${px(css(e).paddingLeft) + by / k}px`, 'important'); };
    /* How much smaller lines of code have to be, so that there is the same room behind the longest one as in front of them, up to the edge of the box they stand in. */
    const roomy = (e, past) => {
      const [l, r] = reach(e); let b = e; while (b !== bed && !boxed(css(b))) b = b.parentElement; const o = b.getBoundingClientRect(), q = e.getBoundingClientRect(); return b === bed || r <= l ? 1 : (Math.min(o.right, q.right - past) - Math.min(Math.max(l - Math.max(o.left, q.left), 0), 28) - l) / (r - l);
    };
    const style = (x, l) => { for (const k in l) x.style.setProperty(k, l[k], 'important'); };
    /* A question is as wide as what is in it. It stays that wide, also if that gets smaller. And a box of a given height grows along when lines wrap.
       A row of cards that hangs at the bottom of a map must not grow over the map: the box gets taller below, and everything above stays where it is. */
    const steady = (e, change) => {
      const l = [], over = (a) => (a.clientHeight ? a.scrollHeight - a.clientHeight : 0), high = (a) => a.getBoundingClientRect().height / (a.currentCSSZoom || 1), top = (a) => (css(a).position === 'absolute' && a.offsetParent ? a.getBoundingClientRect().top - a.offsetParent.getBoundingClientRect().top : null); for (let a = e; a && a !== bed; a = a.parentElement) l.push([a, a.getBoundingClientRect().width, over(a), top(a), high(a)]); change();
      for (const [a, , was, at, h] of l) {
        const more = over(a) - was; if (more > 1) { style(a, { height: 'auto', 'max-height': 'none' }); if (high(a) < h + more - 1) style(a, { 'min-height': `${h + more}px` }); }
        const up = at === null ? 0 : at - top(a), p = a.offsetParent; if (up > 1) style(p, { height: `${high(p) + up / (p.currentCSSZoom || 1)}px`, 'max-height': 'none', 'box-sizing': 'border-box' });
      }
      for (const [a, w] of l.slice(1).reverse()) if (w - a.getBoundingClientRect().width > 0.2) { const s = css(a), rim = s.boxSizing === 'border-box' ? 0 : px(s.paddingLeft) + px(s.paddingRight) + px(s.borderLeftWidth) + px(s.borderRightWidth); a.style.setProperty('min-width', `${w / (a.currentCSSZoom || 1) - rim}px`, 'important'); } };
    const lined = (e, have) => [e, ...$$('*', e)].find((x) => /flex/.test(css(x).display) && !/column/.test(css(x).flexDirection) && x.children.length > 1 && x.scrollWidth > have) || null;
    /* A box around it may end earlier than the window itself. On the page everything can be moved into view; here it gets just the part that can be seen. */
    const hedge = (e) => {
      let l = -Infinity, r = Infinity; for (let x = e.parentElement; x && x !== bed; x = x.parentElement) if (css(x).overflowX !== 'visible') { const q = x.getBoundingClientRect(); l = Math.max(l, q.left); r = Math.min(r, q.right); }
      const q = e.getBoundingClientRect(), s = css(e), a = l - q.left, b = q.right - r; if (a > 0.5) style(e, { 'padding-left': `${px(s.paddingLeft) + a}px` }); if (b > 0.5) style(e, { 'padding-right': `${px(s.paddingRight) + b}px` }); return b > 0.5 ? b : 0;
    };
    $$('[data-cp-wide]', bed).forEach((e) => steady(e, () => {
      const past = e.dataset.cpRoom ? 0 : hedge(e);
      if (e.dataset.cpRoom) { const f = filling(e), k = f ? (+e.dataset.cpRoom * (px(bed.style.zoom) || 1)) / (f[1] - f[0]) : 1; const code = e.matches('pre, code') || !!e.querySelector('pre, code'); if (k >= 1) return; if (k > (code ? 0.68 : 0.5) || !(code || lined(e, e.clientWidth))) { [...e.children].forEach((c) => c.style.setProperty('zoom', String(Math.max(0.1, k)), 'important')); return; } } /* cards that would get much too small stand in several rows instead, and long lines of code wrap */
      const inner = $$('table, pre, code, .katex-display, math', e)[0] || e, have = Math.min((e.clientWidth || room) - past, room), need = Math.max(e.scrollWidth, inner.getBoundingClientRect().width); if (need <= have + 2) return; const from = reach(e)[0], front = Math.min(60, Math.max(0, from - e.getBoundingClientRect().left)), k = (have - front) / (need - front);
      if (e.querySelector('table')) { smaller(e, Math.max(0.1, k), from); return; }
      if (e.matches('pre, code') || e.querySelector('pre, code') || e.closest('pre')) {
        const small = Math.min(k, roomy(e, past)); if (small >= 0.68) { smaller(e, small, from); return; }
        [e, ...$$('*', e)].map((x) => { const s = css(x); return [x, /pre|nowrap/.test(s.whiteSpace), x !== e && s.display !== 'inline' && (x.querySelector('pre, code') || x.matches('pre, code'))]; }).forEach(([x, long, block]) => { if (long) { x.setAttribute('data-cp-wrap', ''); style(x, { 'white-space': 'pre-wrap', 'overflow-wrap': 'anywhere' }); } if (block) style(x, { width: 'auto', 'min-width': '0', 'max-width': '100%', flex: '1 1 0' }); }); return; /* directly on them: a rule of the page can be stronger than one of mine */
      }
      const row = lined(e, have); if (row) { const g = css(row).columnGap; row.style.setProperty('flex-wrap', 'wrap', 'important'); row.style.setProperty('row-gap', g === 'normal' ? '12px' : g, 'important'); row.style.setProperty('width', 'auto', 'important'); const all = row.clientWidth - px(css(row).paddingLeft) - px(css(row).paddingRight); [...row.children].forEach((c) => { if (c.offsetWidth > all + 1) c.style.setProperty('zoom', String(Math.max(0.1, all / c.offsetWidth)), 'important'); }); /* a card that is wider than the whole row */ } else e.style.setProperty('zoom', String(Math.max(0.1, k)), 'important');
    }));
  }

  /* A box that stands in a line of text gets some space from that line, above and below: how far it is to its neighbours. */
  const around = (e) => { const a = e.parentElement.getBoundingClientRect(), b = e.getBoundingClientRect(), near = (x) => (x && x.getClientRects().length ? x.getBoundingClientRect() : null), u = near(e.previousElementSibling), d = near(e.nextElementSibling); return [b.top - (u ? u.bottom : a.top), (d ? d.top : a.bottom) - b.bottom]; };
  const surround = (e, was) => ['margin-top', 'margin-bottom'].forEach((k, i) => { const set = (v) => e.style.setProperty(k, `${v}px`, 'important'), off = () => was[i] - around(e)[i]; let by = off(); if (Math.abs(by) < 0.3) return; const m = px(css(e).getPropertyValue(k)); set(m + by); by = off(); if (Math.abs(by) > 0.3) set(was[i]); /* margins of neighbours merge: the larger one counts */ if (Math.abs(off()) > Math.abs(by)) set(m + by); });
  /* A box that cuts off its own content on the page, like a title that is shortened after two lines. */
  const shut = (e) => e.clientHeight && e.scrollHeight - e.clientHeight > 3 && css(e).overflowY !== 'visible';
  /* What the printer would lay out in another way than the screen. A box that cuts off its content keeps its height: the printer reckons with
     the hidden part, too. A cell in the middle of its row, or on one line with its neighbours, would jump as soon as one of them gets longer;
     so the distance it has now becomes a fixed one. */
  function level(bed) {
    const closed = $$('*', bed).filter((e) => e.namespaceURI !== SVG && shut(e)), high = closed.map((e) => css(e).height); closed.forEach((e, i) => { if (!/px$/.test(high[i])) return; e.style.setProperty('height', high[i], 'important'); if (/flex/.test(css(e.parentElement).display) && /column/.test(css(e.parentElement).flexDirection)) e.style.setProperty('flex', '0 0 auto', 'important'); });
    const range = doc.createRange(), cells = $$('td, th', bed).filter((c) => css(c).verticalAlign !== 'top' && c.childNodes.length), tops = () => cells.map((c) => { range.selectNodeContents(c); return range.getBoundingClientRect().top - c.getBoundingClientRect().top; });
    const lines = new Set(); cells.forEach((c) => { for (let x = c.closest('table'); x && x !== bed && !lines.has(x); x = x.parentElement) if (/^inline-/.test(css(x).display)) lines.add(x); }); const held = [...lines].reverse().map((x) => [x, around(x)]);
    const was = tops(), pads = cells.map((c) => px(css(c).paddingTop)); cells.forEach((c) => c.style.setProperty('vertical-align', 'top', 'important')); const now = tops(); cells.forEach((c, i) => { if (Math.abs(was[i] - now[i]) > 0.1) c.style.setProperty('padding-top', `${pads[i] + was[i] - now[i]}px`, 'important'); });
    held.forEach(([x, w]) => surround(x, w));
  }

  /* ---------- Pages ----------
     Every break is set here, before printing, between two lines, rows, cards or messages: the rest of the page is filled up with an
     empty block, so that what comes next starts at the top of the following page. A printer cuts away free space where a page ends, and
     moves a whole card if the page ends in its padding. So a page may only end in such an empty block: then nothing moves any more when it
     is printed, and nothing can run into something else. */
  const ATOM = /^(img|svg|canvas|video|iframe|object|embed|input|select|textarea|button|hr|math|progress|meter|caption)$/, INLINE = /^inline/;
  const boxed = (s) => !!(px(s.borderTopWidth) || px(s.borderLeftWidth) || s.boxShadow !== 'none' || (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'rgb(255, 255, 255)'));
  const blocky = (e) => [...e.children].some((c) => { const d = css(c).display; return d !== 'none' && (!INLINE.test(d) || blocky(c)); });
  async function paginate(base, H, pad, turnPage) {
    const zero = () => base.getBoundingClientRect().top, area = H - 2 * pad, ends = () => Math.max(0, ...$$('[data-cp-bed]', base).map((b) => box(b).bottom)); let limit = 0, next = 0, start = 0, over = 0, force = false, moves = 0, pages = 1, early = 0, sent = {}; const held = new WeakSet(), pinned = new WeakSet(), loose = new WeakMap(), made = [];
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
    /* Mostly one picture, chart or small app, with a label or a sign next to it. Things that are laid one over the other are a drawing, too. */
    const picture = (e, h) => $$('img, canvas, video, iframe, object, embed, svg', e).some((m) => m.getBoundingClientRect().height > h * 0.6) || [...e.children].some((c) => css(c).position === 'absolute' && c.getBoundingClientRect().height > h * 0.6 && c.getBoundingClientRect().width > 40 && !c.classList.contains('cp-edge') && (/\S/.test(c.textContent) || boxed(css(c)) || c.querySelector('img, svg')));
    /* May this be cut in two? Short things and cards stay whole, unless that would leave a big hole on the page. */
    const whole = (x) => {
      const h = x.bottom - x.top, room = limit - x.top; if (!x.node) return !force && lines(x).length < 4; const e = x.node, n = e.localName; if (ATOM.test(n) || e.classList.contains('katex-display') || e.namespaceURI === SVG) return true; if (force || $$('.cp-gap', e).some((g) => { const b = box(g); return b.top < limit + 1 && b.bottom > limit + pad; })) return false; /* or cut already */
      if (h < area && shut(e)) return true; if (n === 'tr') return h < area * 0.5 && room < area * 0.25; if (/^(h[1-6]|figure|summary)$/.test(n) || h < 96 || (h < area && picture(e, h))) return true; const s = css(e);
      if (n === 'table' || e.querySelector(':scope > table')) return h < area * 0.6 && room < area * 0.3; if (n === 'pre' || n === 'code-block' || e.dataset.testid === 'code-block' || e.dataset.codeBlock === 'true') return h < area * 0.45 && room < area * 0.25; return boxed(s) && h < area * 0.75 && room < area * 0.3;
    };
    /* A heading or a short label doesn't stay behind alone at the end of a page. */
    const core = (e) => { while (!/^h[1-6]$/.test(e.localName) && e.children.length === 1 && !ATOM.test(e.localName) && ![...e.childNodes].some((n) => n.nodeType === 3 && /\S/.test(n.data))) e = e.children[0]; return e; };
    const inked = (e) => { const q = doc.createRange(), w = doc.createTreeWalker(e, 4); let a = Infinity, b = -Infinity; for (let n = w.nextNode(); n; n = w.nextNode()) if (/\S/.test(n.data)) { q.selectNodeContents(n); for (const c of q.getClientRects()) if (c.height) { a = Math.min(a, c.top); b = Math.max(b, c.bottom); } } return Math.max(0, b - a); };
    const lead = (x) => { if (!x) return false; const e = x.node && core(x.node), t = (x.node ? x.node.innerText || x.node.textContent || '' : x.nodes.map((n) => n.textContent).join('')).trim(), h = x.node && t.length < 60 ? inked(x.node) : x.bottom - x.top; if (e && (/^h[1-6]$/.test(e.localName) || (x.node.localName === 'tr' && (x.node.parentElement.localName === 'thead' || (x.node.cells.length && [...x.node.cells].every((c) => c.localName === 'th')))))) return true; if (h > 64 || !t || (x.node && x.node.querySelector('img, canvas, table'))) return false; return /[:：]$/.test(t) || (t.length < 48 && !/[.!?…。]$/.test(t) && h < 40); };
    /* An empty box that only keeps things apart. A page may end behind it, but it is no reason to part a label from what it belongs to. */
    const hollow = (x) => !!x.node && !ATOM.test(x.node.localName) && x.node.namespaceURI !== SVG && !/\S/.test(x.node.textContent) && !boxed(css(x.node)) && !$$('*', x.node).some((e) => ATOM.test(e.localName) || e.namespaceURI === SVG || boxed(css(e)));
    const isAir = (x) => !!x.node && x.node.classList.contains('cp-air'), isGap = (x) => !!x.node && x.node.classList.contains('cp-gap'), blank = (tag) => { const g = doc.createElement(tag); g.className = 'cp-gap'; g.setAttribute('aria-hidden', 'true'); return g; };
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
    /* Rules like "a paragraph after a paragraph" look at the neighbours, and the empty block is one now. So the margins around it are held. */
    const steady = (e) => { const l = [e.previousElementSibling, e, e.nextElementSibling].filter((x) => x && x.namespaceURI !== SVG && !x.classList.contains('cp-gap')), see = (x) => { const s = css(x); return ['margin-top', 'margin-bottom'].map((k) => s.getPropertyValue(k)); }, was = l.map(see); return () => l.forEach((x, i) => see(x).forEach((v, j) => { if (v !== was[i][j] && /px$/.test(was[i][j])) x.style.setProperty(j ? 'margin-bottom' : 'margin-top', was[i][j], 'important'); })); };
    const gapBefore = (x, soft, prev, row) => {
      if (!x.node) { cutLine(lines(x)[0], soft, prev && prev.bottom); return; } if (isGap(x)) return; /* there is a break here already */ const e = x.node, tag = e.localName === 'tr' ? 'tr' : 'div', gap = blank(tag); if (tag === 'tr') { const td = doc.createElement('td'); td.colSpan = 100; gap.appendChild(td); }
      const nodes = row ? row.map((m) => m.node).filter(Boolean) : [e], top = () => Math.min(...nodes.map((m) => box(m).top)); if (prev && prev.bottom >= next - pad && top() > next + soft - 0.5) return; /* it is far enough down already */ if (prev && prev.node && /flex.*column/.test(css(e.parentElement).display + css(e.parentElement).flexDirection)) { e.style.setProperty('margin-top', '0px', 'important'); if (prev.bottom < next - pad) prev.node.style.setProperty('margin-bottom', '0px', 'important'); } loosen(e.parentElement, nodes, prev ? prev.bottom : -1); const keep = steady(e); if (!fill(gap, (g) => { e.parentNode.insertBefore(g, e); keep(); }, top, soft, prev && prev.bottom)) { push(e, soft); return; }
      made.slice(early).forEach((g) => { if (g === gap) return; let a = g; while (a && a.parentElement !== e.parentElement) a = a.parentElement; if (a && (nodes.includes(a) || nodes[0].compareDocumentPosition(a) & 4)) g.remove(); }); /* breaks in or after it, from an earlier attempt at this page */
      sent = { node: e, page: pages }; if (gap.isConnected) { const even = blank(tag); even.hidden = true; gap.after(even); made.push(even); } /* two of them, so that striped lists and tables keep their stripes */
    };
    /* Where a line of code begins: right after the end of the line before it. The spaces in between belong to it and often stand in a piece of their own. */
    const indent = (l) => {
      if (l.node.nodeType !== 3 || !/pre|break-spaces/.test(css(l.node.parentElement).whiteSpace)) return [l.node, l.at]; let home = l.node.parentElement; while (/^(inline|contents)$/.test(css(home).display)) home = home.parentElement; const w = doc.createTreeWalker(home, 4); w.currentNode = l.node; let best = [l.node, l.at];
      for (let n = l.node, i = l.at; n; n = w.previousNode(), i = n ? n.length : 0) { const t = n.data.slice(0, i), k = t.lastIndexOf('\n'); if (/\S/.test(t.slice(k + 1))) return [l.node, l.at]; /* a long line that goes on */ if (k >= 0) return k + 1 < n.length ? [n, k + 1] : best; if (i) best = [n, 0]; } return best;
    };
    const cutLine = (l, soft, from) => {
      const [node, at] = indent(l); let ref; if (node.nodeType === 3 && at > 0) { ref = node.splitText(at); } else { ref = node; while (ref.parentElement && ref.previousSibling === null && css(ref.parentElement).display === 'inline' && !ref.parentElement.hasAttribute('data-cp-bed')) ref = ref.parentElement; }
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
    const hair = (v) => v.replace(/[\d.]+(?=px)/g, (n) => String(+n + 0.003)); /* the browser tells 158.312 and means 158.3125: without the hair a word that just fits would wrap */
    const hold = (e) => {
      if (held.has(e)) return; held.add(e); const s = css(e), set = (x, k, v) => x.style.setProperty(k, v, 'important'), w = hair(s.width);
      if (s.display === 'table') {
        const cells = [...e.rows].flatMap((x) => [...x.cells]), wide = () => cells.map((c) => c.getBoundingClientRect().width), was = wide(), one = cells.filter((c) => c.colSpan === 1), px1 = one.map((c) => css(c).width), old = [e, ...one].map((x) => x.getAttribute('style'));
        set(e, 'width', w); one.forEach((c, i) => set(c, 'width', px1[i]));
        for (let k = 0; k < 2; k++) { const now = wide(), off = one.map((c) => { const i = cells.indexOf(c); return now[i] - was[i]; }); if (!off.some((d) => Math.abs(d) > 0.004)) break; one.forEach((c, i) => { if (off[i]) set(c, 'width', `${px(c.style.width) - off[i]}px`); }); } /* a word can fit into a line or not because of a hundredth */
        if (wide().some((v, i) => Math.abs(v - was[i]) > 0.6)) [e, ...one].forEach((x, i) => styled(x, old[i])); return;
      }
      if (/grid/.test(s.display)) { const t = s.gridTemplateColumns; if (/^[\d.]+px/.test(t)) set(e, 'grid-template-columns', hair(t)); }
      else if (/flex/.test(s.display) && !/column/.test(s.flexDirection)) { const kids = [...e.children].filter((c) => !/absolute|fixed/.test(css(c).position) && css(c).display !== 'none'), l = kids.map((c) => hair(css(c).width)); kids.forEach((c, i) => { if (!/px$/.test(l[i])) return; set(c, 'flex', '0 0 auto'); set(c, 'width', l[i]); set(c, 'min-width', '0'); set(c, 'max-width', 'none'); }); }
      if (/^(block|flow-root|list-item|flex|grid)$/.test(s.display) && /px$/.test(w)) set(e, 'width', w);
    };
    /* A box that goes on over the edge must be one the printer can cut. */
    const unlock = (e) => {
      const s = css(e), set = (k, v) => e.style.setProperty(k, v, 'important'), closed = /hidden|auto|scroll/.test(s.overflowX + s.overflowY) || s.contain !== 'none'; if (/^inline-(block|flex|grid|table)$/.test(s.display)) {
        const w = s.width, was = around(e); set('display', { 'inline-block': 'flow-root', 'inline-flex': 'flex', 'inline-grid': 'grid', 'inline-table': 'table' }[s.display]); set('width', w);
        surround(e, was);
      } else if (closed && s.display === 'block') set('display', 'flow-root');
      if (s.contain !== 'none') set('contain', 'none'); if (/hidden|auto|scroll/.test(s.overflowX + s.overflowY)) set('overflow', s.overflowX === 'hidden' && s.overflowY === 'hidden' ? 'clip' : 'visible'); /* clip keeps round corners round */
      if (!/^(td|th|tr)$/.test(e.localName)) {
        const tall = (x) => x.getBoundingClientRect().height, h = tall(e), kids = [...e.children].filter((c) => c.namespaceURI !== SVG && !c.classList.contains('cp-gap') && !c.classList.contains('cp-edge')), was = kids.map(tall); set('height', 'auto'); set('max-height', 'none'); if (h - tall(e) > 1) set('min-height', `${h}px`);
        kids.forEach((c, i) => { if (was[i] - tall(c) > 0.7) { c.style.setProperty('box-sizing', 'border-box', 'important'); c.style.setProperty('height', `${was[i]}px`, 'important'); c.style.setProperty('flex', '0 0 auto', 'important'); } });
      }
    };
    const shrink = (e) => { moves++; const b = box(e), under = limit - Math.max(b.top, start) - 2, k = Math.max(0.2, (under > area * 0.5 ? under : area - 2) / (b.bottom - b.top)); e.style.setProperty('zoom', String(k), 'important'); };
    /* Moves one of several things that stand side by side to the next page. The printer would move all of them if the page ended in a margin, so the empty block goes inside. Only a picture has no inside. */
    const push = (e, soft) => {
      if (!ATOM.test(e.localName) && (/^t[dh]$/.test(e.localName) || /flex|grid/.test(css(e.parentElement).display))) { const f = items(e).find((x) => !isAir(x)); if (f && !isGap(f) && f.top < next + soft - 0.5) { unlock(e); hold(e); gapBefore(f, soft); } return; }
      const by = next + soft - box(e).top; if (by > 0.3) { moves++; e.style.setProperty('margin-top', `${px(css(e).marginTop) + by}px`, 'important'); }
    };
    /* Cards that are cut keep their height in the row, whatever their neighbours do. A card with a colour of its own that would only begin on the next page goes to the start of the row. */
    const pin = (row) => row.forEach((x) => {
      const e = x.node, o = e && css(e.parentElement); if (!e || pinned.has(e) || !/flex|grid/.test(o.display)) return; pinned.add(e); const s = css(e); if (!/center|end|baseline/.test(s.alignSelf === 'auto' ? o.alignItems : s.alignSelf)) return;
      const was = box(e).top, own = boxed(s); e.style.setProperty('align-self', 'flex-start', 'important'); const by = was - box(e).top; if (by > 0.3 && (!own || was < limit - 24)) { const k = own ? 'margin-top' : 'padding-top'; e.style.setProperty(k, `${px(s.getPropertyValue(k)) + by}px`, 'important'); } else if (Math.abs(by) > 0.3) e.dataset.cpMoved = '';
    });
    /* Three outcomes. 'cut': there is a break now. 'before': nothing in here can be cut, all of it belongs on the next page.
       'tail': everything in here fits, only its empty end hangs over; the break belongs before whatever comes next.
       soft: in a box with a colour, a little room stays between the words and the edge at which the box is cut. */
    const cutRun = (x, soft) => { const l = lines(x), tall = force && l.find((q) => q.node.nodeType === 1 && q.bottom - q.top > area - 2); if (tall) { shrink(tall.node); return 'tail'; } let k = l.findIndex((q) => q.bottom > limit - soft + 0.5); if (k < 0) return 'tail'; if (l[k].node.nodeType === 1 && l[k].node.classList.contains('cp-gap')) return l[k].bottom > limit + pad ? 'cut' : 'tail'; /* a break already */ if (!force) { if (l.length - k < 2 && k > 2) k--; if (k < 2) return 'before'; } else if (k < 1) k = 1; if (!l[k]) return 'tail'; cutLine(l[k], soft); return 'cut'; };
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
      let k = l.findIndex((x) => x.bottom > end + 0.5); if (k < 0) return tail(); const x = l[k]; let how = 'before'; if (isAir(x)) { if (!short.has(x.node)) short.set(x.node, x.node.style.height); x.node.style.height = `${Math.max(0, limit - x.top)}px`; x.bottom = Math.max(x.top, limit); moves++; how = 'tail'; } else if (isGap(x)) { if (x.bottom > limit + pad) return 'cut'; how = 'tail'; } /* a break, or what was once the padding of a box */
      else if (x.top < end - 24 && !whole(x)) how = inside(x); if (how === 'cut') return 'cut'; if (how === 'tail') { do k++; while (l[k] && isAir(l[k])); if (k >= l.length) return tail(); }
      const was = k; while (k > 0 && (lead(l[k - 1]) || hollow(l[k - 1]))) k--; while (k < was && l[k].top <= start + 40) k++; if (k > 0) while (k < was && hollow(l[k])) k++;
      if (k === 0 || l[k].top <= start + soft + 4 || (l[k].node && l[k].node === sent.node && sent.page === pages - 1)) { /* it stands at the top of the page already, or was moved here from the last one: moving it on would never end */ if (!force) return 'before'; if (x.node && ATOM.test(x.node.localName)) { shrink(x.node); if (!l[k + 1]) return tail(); gapBefore(l[k + 1], soft, x); return 'cut'; } return x.node && !whole(x) ? split(x.node, soft) : 'cut'; }
      gapBefore(l[k], soft, l[k - 1]); return 'cut';
    };
    const short = new Map(), regrow = () => { for (const [g, v] of short) if (box(g).top >= next - 1) { g.style.height = v; short.delete(g); moves++; } }; /* a space that was shortened at the end of a page, and then went on to the next one after all, is as high as before */
    const most = Math.min(1500, Math.ceil(ends() / area) * 3 + 30); /* never without an end; what is cut then is reported */
    for (; pages < most; pages++) { await turnPage(pages);
      limit = pages * H - pad; next = pages * H + pad; start = (pages - 1) * H + pad; early = made.length; over = 0; short.clear(); if (ends() <= limit + 0.5) break; force = false;
      let how = 'tail'; for (let i = 0, was = -1; i < 24 && was !== moves; i++) { /* a card that moves takes others along, so once more until nothing hangs over */
        was = moves; force = false; let h1 = split(base, 0); if (h1 === 'before') { force = true; h1 = split(base, 0); } /* something bigger than a page stands right at its beginning */ if (h1 !== 'tail') how = h1; regrow();
      }
      clear(base, pages * H); if (how === 'tail') break;
      const top = over > limit + 3 && over < limit + pad - 8 ? over + 1 : limit + 4, d = doc.createElement('div'); d.className = 'cp-edge'; d.style.top = `${top}px`; d.style.height = `${next - 4 - top}px`; /* 4 px free on both sides: the background of a word goes a little beyond its line */ d.style.setProperty('--at', `${pages * H - top}px`); d.setAttribute('aria-hidden', 'true'); base.appendChild(d);
    }
    return pages;
  }

  /* ---------- Is the copy the same? ----------
     what: words, pics, drawn, tables, rows, cells, maths, frames, sizes, code, links, fields = different from the page
           missing, source = a message, or words in one, that ChatGPT's own data has and the copy doesn't     order = a message stands in another place
           older = the beginning of a long chat didn't load     translated = Chrome shows the page in another language, so it isn't the original
           broken, photo, busy = the page itself could not show it     side, edge = it is there, but could not be seen on paper
           place = it stands somewhere else than in the chat     moved = the printer would put it in a different place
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
  /* The words of a message as its author wrote them, without the signs for bold, links, tables and so on, in pieces that must stand on the
     page letter for letter. Where the page shows something else on purpose (a formula, a source, an address), a piece ends. */
  const letters = (t) => t.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ''), CUT = '\u0000';
  function pieces(text) {
    const out = []; let code = '', math = false, drawing = false;
    for (const raw of text.replace(/\ue200(\w+)(?:\ue202([^\ue201\ue202]*))?[^\ue201]*\ue201/g, (m, kind, t) => (kind === 'url' ? `${CUT}${t || ''}${CUT}` : CUT)).split('\n')) {
      const fence = /^\s*(?:>\s*)*(?:[-*+]\s+|\d+[.)]\s+)?(`{3,}|~{3,})/.exec(raw); if (fence && (!code || (fence[1][0] === code[0] && fence[1].length >= code.length && !/[^`~\s>]/.test(raw)))) { code = code ? '' : fence[1]; drawing = /^\s*(?:>\s*)*(?:[-*+]\s+|\d+[.)]\s+)?[`~]+\s*(mermaid|svg|dot|plantuml|latex-?math)\b/i.test(raw); continue; } if (code) { if (!drawing) out.push(raw); continue; } if (/^\s*:{2,}/.test(raw)) continue; /* a command for the layout */
      if (/^\s*(\\\[|\$\$)\s*$/.test(raw)) { math = !math; continue; } if (/^\s*\\\]\s*[.,;]?\s*$/.test(raw)) { math = false; continue; } if (math) continue;
      out.push(...raw.replace(/&#(x[\da-f]{1,6}|\d{1,7});/gi, (m, v) => { try { return String.fromCodePoint(/^x/i.test(v) ? parseInt(v.slice(1), 16) : +v); } catch (e) { return CUT; } }).replace(/:{1,3}[a-z][\w-]*\{[^{}]*\}|\S {2,}(?=\S)/gi, (m) => (m[0] === ':' ? CUT : m[0] + CUT)).replace(/\\\[.*?\\\]|\\\(.*?\\\)|\$\$.*?\$\$/g, CUT).replace(/(^|[^\\\w])\$(?=\S)[^$\n]*?\S\$(?!\w)/g, `$1${CUT}`).replace(/!\[[^\]]*\]\([^)]*\)|\[[^\]]*\]\((?:sandbox|attachment|file):[^)]*\)/g, CUT).replace(/\[([^\]]*)\]\((?:[^()\s]|\([^()]*\))*(?:\s+"[^"]*")?\)/g, `${CUT}$1${CUT}`).replace(/<[^<>\s][^<>]*>|https?:\/\/\S+|\bwww\.\S+|&[a-z]+;|:contentReference\S*|【[^】]*】/gi, CUT).replace(/^(\s*(?:>\s*)*)(?:[-*+]\s+(?:\[[ xX]\]\s+)?|\d+[.)]\s+)/, '$1').split(CUT));
    }
    return out.map((t) => [t.trim(), letters(t)]).filter(([, l]) => l.length > 7);
  }
  /* An answer that is a program: its own strings, as far as its plain version has them. The rest are names of colours and the like. */
  function strings(x) { const all = pieces(x.text).map(([, l]) => l).join('\n'), out = new Map(), go = (v) => { if (typeof v === 'string') { const l = letters(v); if (l.length > 7 && all.includes(l)) out.set(l, v.trim()); } else if (v && typeof v === 'object') Object.values(v).forEach(go); }; go(x.code.constants); return [...out].map(([l, v]) => [v, l]); }
  /* What stands in the chat's own data but not in the copy: whole messages, or words in them. In the same order, too. */
  const holders = (all) => { const at = new Map(); all.forEach((x) => (x.ids || []).forEach((i) => at.set(i, [...new Set([...(at.get(i) || []), x])]))); return at; };
  const gaps = (x, at, side) => { const there = letters(at.map((q) => `${q[side].text}\n${q.drawn.words}\n${q.drawn.extra}`).join('\n')); x.l = x.l || (x.code ? strings(x) : pieces(x.text)); return x.l.filter(([, l]) => !there.includes(l)); };
  function lost(want, all) {
    const bad = [], have = holders(all); if (!have.size) return null; /* the page has no numbers to compare by */ let last = -1; const away = new Set(all.flatMap((x) => x.away || []));
    want.forEach((x, i) => {
      if (away.has(x.id)) return;
      const at = have.get(x.id); if (!at) { bad.push({ turn: i + 1, what: 'missing', page: short(x.text.replace(/\s+/g, ' ').trim() || x.role), copy: '' }); return; }
      const gone = gaps(x, at, 'now'); if (gone.length) bad.push({ turn: i + 1, what: 'source', page: short(gone[0][0]), copy: '', more: gone.length - 1 });
      const apps = at.reduce((n, q) => n + q.now.frames, 0); if (apps < x.apps) bad.push({ turn: i + 1, what: 'frames', page: x.apps, copy: apps });
      const k = all.indexOf(at[0]); if (k < last) bad.push({ turn: i + 1, what: 'order', page: '', copy: '' }); last = Math.max(last, k);
    });
    return bad;
  }
  /* Every word and every picture on the paper, and where it stands. What a box cuts off on the page itself can't be seen there either. */
  function ruler(base) {
    const range = doc.createRange(), walk = doc.createTreeWalker(base, 4), all = [], cages = new Map();
    const cage = (e) => { let l = cages.get(e); if (!l) { l = []; for (let x = e; x && x !== base; x = x.parentElement) { const s = css(x); if (s.overflowX !== 'visible' || s.overflowY !== 'visible') l.push(bars(x, s)); } cages.set(e, l); } return l; };
    for (let n = walk.nextNode(); n; n = walk.nextNode()) { const e = n.parentElement; if (!/\S/.test(n.data) || !shown(e)) continue; const sign = signFont(css(e)) || px(css(e).webkitTextStrokeWidth) > 0, maths = !!e.closest('.katex, math'); for (const m of n.data.matchAll(/\S+/g)) all.push({ n, a: m.index, b: m.index + m[0].length, t: m[0], sign, maths }); }
    $$('img, svg, iframe, object, embed, canvas, video, hr, input, select, textarea', base).forEach((e) => { if (shown(e) && !e.parentElement.closest('svg')) all.push({ e, t: e.getAttribute('alt') || e.getAttribute('aria-label') || e.localName }); });
    const inside = (e, b) => { let l = b.left, r = b.right; cage(e).forEach((c) => { l = Math.max(l, c.left); r = Math.min(r, c.right); }); return [l, r]; }, gone = (e, b) => cage(e).some((r) => b.top > r.bottom - 1 || b.bottom < r.top + 1 || b.left > r.right - 1 || b.right < r.left + 1), part = (e, b) => { let t = b.top, u = b.bottom; cage(e).forEach((c) => { t = Math.max(t, c.top); u = Math.min(u, c.bottom); }); return { top: t, bottom: u, left: b.left, right: b.right, width: b.width, height: Math.max(0, u - t) }; };
    const see = (x) => { if (x.e) return [x.e.getBoundingClientRect()]; range.setStart(x.n, x.a); range.setEnd(x.n, x.b); return [...range.getClientRects()].filter((q) => q.width > 1 && q.height > 3); };
    const at = [], list = all.filter((x) => { const l = see(x), e = x.e ? x.e.parentElement : x.n.parentElement; if (!l.length || l.every((b) => gone(e, b))) return false; at.push(l); return true; }); return { list, at, gone, inside, part, now: () => list.map(see) };
  }
  /* What is there but couldn't be seen on paper: beside it, or under the white margin between two pages. And what the printer would put in
     a different place: columns are cut by the same rules as pages, so the paper is laid out in columns of one page each, for a moment. */
  function cut(base, w, h, pages) {
    const bad = [], add = (what, t) => { if (bad.length < 5) bad.push({ turn: 0, what, page: short(String(t).trim()), copy: '' }); }, { list, at, gone, inside, part, now } = ruler(base), z = base.getBoundingClientRect(), page = (b) => Math.floor(((b.top + b.bottom) / 2 - z.top) / h);
    const edges = $$('.cp-edge', base).map((e) => { const b = e.getBoundingClientRect(); return [b.top, b.bottom]; }), spare = (e) => { for (let x = e.parentElement, i = 0; x && i < 5; x = x.parentElement, i++) { const m = px(css(x).marginTop); if (m < 0) return Math.min(12, -m); } return 0; }, covers = (b, f) => { const k = page(b); return [edges[k - 1], edges[k]].some((q) => q && f(q)); };
    list.forEach((x, i) => { for (const whole of at[i]) { const b = part((x.e || x.n).parentElement, whole), y = (b.top + b.bottom) / 2; if (b.height < 1) continue; const own = x.n ? x.n.parentElement : PICTURE.test(x.e.localName) && x.e.offsetWidth > 8 && x.e.parentElement, [p1, p2] = own ? inside(own, b) : [0, 0]; if (p2 > p1 && (p1 < z.left - 1 || p2 > z.left + w + 1)) add('side', x.t); else if (covers(b, ([p, q]) => (x.maths ? y > p && y < q : Math.min(b.bottom, q) - Math.max(b.top, p) > 0.5 + (x.e && x.e.localName === 'iframe' ? spare(x.e) : 0)))) add('edge', x.t); else continue; break; } });
    for (const e of $$('*', base)) { if (e.classList.contains('cp-edge') || e.closest('.cp-gap, svg') || !boxed(css(e))) continue; for (const q of e.getClientRects()) { const b = part(e.parentElement, q); if (b.width > 1 && b.height > 1 && edges.some(([p, q]) => b.top > p + 0.5 && b.top < q - 0.5) && !gone(e.parentElement, q)) { add('edge', e.innerText || e.localName); break; } } }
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
  const PACE = [30, 120, 300];
  async function once(opts, time) {
    const id = opts.site || here(), site = SITES[id], pace = PACE[Math.min(time, 2)], tell = opts.tell || (() => {}), ctx = { given: new WeakSet(), late: [], tell, patience: 15000 + time * 10000 }; if (!site) throw new Error('no-chat');
    const slow = /\/(share|c|s|app|gemini)\/[\w/-]{6,}/.test(root.location.pathname) ? 15000 : 0; /* the address of a chat: on a slow connection it may still be on its way */
    for (const end = clock() + Math.max(opts.wait || 3000, slow); !turnsOf(site).length;) { if (clock() > end) throw new Error('no-chat'); await wait(100); }
    if ($$(site.live).some(shown)) { tell({ step: 'live' }); await until(() => !$$(site.live).some(shown), 600000); await wait(400); }
    const start = scroller(turnsOf(site)[0]), home = start === doc.scrollingElement ? -1 : start.scrollTop; undo.push(() => { if (home >= 0) for (const ms of [30, 150, 500]) root.setTimeout(() => { const t = !doc.querySelector('[data-cp-root]') && turnsOf(site)[0], b = t && scroller(t); if (b && b !== doc.scrollingElement && Math.abs(b.scrollTop - home) > 2) b.scrollTop = home; }, ms); });
    sheet(READ); listen(); const asked = source(id); if (gloomy()) await sunrise(site); const dark = !!site.tall && gloomy(), keep = dark && turnsOf(site).some((t) => t.querySelector('iframe')); /* small apps that stay dark can't be read on white paper: then all of it stays as it is */ if (site.tall && deaf(site).length) await renew(site); const want = await asked; if (!turnsOf(site).length) throw new Error('no-chat');
    ctx.none = want && want.none; const rolled = []; for (let x = turnsOf(site)[0]; x; x = x.parentElement) rolled.push([x, x.scrollTop, x.scrollLeft]); undo.push(() => rolled.forEach(([x, t, l]) => { if (x.scrollTop !== t) x.scrollTop = t; if (x.scrollLeft !== l) x.scrollLeft = l; }));
    const stretched = !!site.tall && await unroll(site, want, ctx); let turns = turnsOf(site); const box = scroller(turns[0]), was = box.scrollTop; undo.push(() => { box.scrollTop = was; });
    const list = turns.length > 1 ? listOf(turns) : turns[0].parentElement; list.setAttribute('data-cp-see', ''); undo.push(() => list.removeAttribute('data-cp-see')); surface = ground(list); night = !keep && (dark || bright(surface) < 0.4); if (surface === 'rgb(255, 255, 255)') surface = '';
    if (!stretched) { /* Some pages hold on to the end of the chat until the mouse wheel turns over a message. Older messages may only load when the first one is reached. */
      turns[0].dispatchEvent(new root.WheelEvent('wheel', { deltaY: -300, bubbles: true, cancelable: true, composed: true })); await wait(80);
      for (let last = '', since = clock(), n = 0; n < 600; n++) { turns = turnsOf(site); if (!turns.length) break; turns[0].scrollIntoView({ block: 'start', behavior: 'instant' }); await wait(Math.max(60, pace)); const t = turnsOf(site), now = `${t.length} ${t[0] ? keyOf(t[0]) : ''}`; if (now !== last) { last = now; since = clock(); } else if (clock() - since > (older(site) ? 45000 : 600 + pace)) break; }
      ctx.short = !!older(site);
    }
    const reads = [], done = new Set(), units = new Set(), unitFor = (t) => (list.contains(t) ? unitOf(t, list) : t), unfold = (u) => $$(site.open, u).filter(shown).forEach((b) => b.click());
    const take = (l) => { const c = readAll(l.map(([u]) => u), site); l.forEach(([u, t], i) => reads.push({ ...c[i], turn: t, key: keyOf(t), ids: idsOf(u), away: awayOf(u) })); };
    /* The whole chat is there at once: as soon as everything stands still, it is read in one go. A message can leave the page for a moment and come
       back as a new one, folded again; so only what was read counts, and what is left gets another round. */
    const rest = () => { const m = new Map(); turnsOf(site).forEach((t) => { const u = unitFor(t); if (!units.has(u) && !m.has(u)) m.set(u, t); }); return m; };
    for (let i = 0; stretched && i < 8; i++) {
      const l = rest(); if (!l.size) break; const say = (k) => tell({ step: 'read', done: reads.length + k, all: reads.length + l.size }); say(1); [...l.keys()].forEach(unfold);
      await unroll(site, want, ctx); /* a long question that was folded makes the chat longer */ const there = [...rest().keys()]; if (there.length) await pass(site, ctx.box, there, say); await settled(list, site, pace, ctx);
      const ready = [...rest()].filter(([u]) => i > 1 || !$$(site.open, u).some(shown)); ready.forEach(([u]) => units.add(u)); take(ready);
    }
    if (stretched) reads.sort((a, b) => (a.unit.compareDocumentPosition(b.unit) & 4 ? -1 : 1));
    /* Otherwise from the first to the last. Each one is copied as soon as it is complete, because long chats forget what is far away. */
    for (let guard = 0, idle = 0; !stretched && guard < 5000; guard++) {
      const now = turnsOf(site), k = now.findIndex((t, i) => !done.has(keyOf(t) || `#${i}`));
      if (k < 0) { /* none left in sight: on by most of a screen, to the end of the chat */ if (idle > 2) break; const at = box.scrollTop; box.scrollTop += Math.max(200, root.innerHeight * 0.7); const end = Math.abs(box.scrollTop - at) < 2; await until(() => turnsOf(site).some((t) => !done.has(keyOf(t)) && keyOf(t)), (end ? 120 : 400) + pace); idle = end ? idle + 1 : 0; continue; } idle = 0; const next = now[k]; done.add(keyOf(next) || `#${k}`);
      const unit = unitFor(next); if (units.has(unit)) continue; units.add(unit); unit.scrollIntoView({ block: 'nearest', behavior: 'instant' }); unfold(unit); await settled(unit, site, pace, ctx); if (!unit.isConnected || !shown(next)) continue;
      take([[unit, next]]); tell({ step: 'read', done: reads.length, all: Math.max(reads.length, new Set(now.map(unitFor)).size) });
    }
    if (!reads.length) throw new Error('no-chat');
    /* The second look: whatever has changed since it was copied is copied again. Small apps keep growing for a moment after they are there. */
    tell({ step: 'check' }); const apps = () => reads.map((r) => (r.unit.isConnected ? $$('iframe', r.unit).map((f) => f.offsetHeight).join() : '')).join('|');
    for (let round = 0; round < 6; round++) {
      if (/\d/.test(apps())) for (let last = '', since = 0, end = clock() + 9000; clock() < end;) { const now = apps(); if (now !== last) { last = now; since = clock(); } else if (clock() - since > 700 + pace) break; await wait(80); }
      const again = [], fresh = (r, x) => compare(x, r.was, 0).some((p) => p.what !== 'broken');
      if (!round) for (const r of reads) { /* the page has thrown it away because it is far off: go there again, once */
        if (r.turn.isConnected || !r.key) continue; (r.unit.isConnected ? r.unit : list).scrollIntoView({ block: 'center', behavior: 'instant' }); let t = null; for (let i = 0; i < 12 && !t; i++) { await wait(Math.max(30, pace / 2)); t = turnsOf(site).find((x) => keyOf(x) === r.key); } if (!t) continue;
        r.turn = t; r.unit = unitFor(t); await settled(r.unit, site, pace, ctx); if (!r.turn.isConnected) continue; const [x] = readAll([r.unit], site); if (fresh(r, x.was)) Object.assign(r, x);
      }
      const here = reads.filter((r) => r.turn.isConnected), now = look(here.map((r) => r.unit), here.map((r) => outOf(r.unit, site))); here.forEach((r, i) => { if (pending(r.unit, site, ctx.given, ctx) || r.parts !== r.unit.getElementsByTagName('*').length || Math.abs(r.tall - r.unit.getBoundingClientRect().height) > 1 || fresh(r, now[i])) again.push(r); });
      if (!again.length && want && round < 3) { /* ChatGPT's own data has words that aren't on the page yet: a moment more, in case something still comes */
        const at = holders(reads), away = new Set(reads.flatMap((r) => r.away)), thin = [...new Set(want.flatMap((x) => (at.has(x.id) && !away.has(x.id) && gaps(x, at.get(x.id), 'was').length ? at.get(x.id) : [])))].filter((r) => r.unit.isConnected), size = () => thin.map((r) => r.unit.textContent.length).join(), was = size();
        if (thin.length) { thin[0].unit.scrollIntoView({ block: 'center', behavior: 'instant' }); if (await until(() => size() !== was, round ? 900 : 2500)) again.push(...thin); }
      }
      if (!again.length) break; const slow = Math.max(120, pace); if (stretched) await settled(list, site, slow, ctx); else for (const r of again) await settled(r.unit, site, slow, ctx);
      const left = again.filter((r) => r.turn.isConnected && r.unit.isConnected), l = readAll(left.map((r) => r.unit), site); left.forEach((r, i) => Object.assign(r, l[i]));
    }
    const late = ctx.late.filter((e) => e.isConnected && (e.localName === 'img' ? !e.complete : site.blank && e.matches(site.blank) ? empty(e) : e.getClientRects().length && (e.getAttribute('aria-busy') === 'true' || e.getAttribute('role') === 'status'))).map((e) => reads.findIndex((r) => r.unit.contains(e)) + 1);
    /* What stands above the first message: the date, the title. */
    turns = turnsOf(site); const first = reads[0].unit, top = site.head.map((s) => $$(s).find((e) => shown(e) && !e.closest('[data-cp-root]') && !reads.some((r) => r.unit.contains(e)))).find(Boolean), head = top && first.isConnected ? { ...readAll([top], site)[0], space: Math.min(56, Math.max(16, Math.round(first.getBoundingClientRect().top - top.getBoundingClientRect().bottom))), shift: Math.round(top.parentElement.getBoundingClientRect().left - list.getBoundingClientRect().left) } : null;
    /* The paper: as wide as the chat plus its margins, in the shape of an A4 sheet, or one long sheet. */
    const boxes = []; for (let x = list; x && x !== doc.body; x = x.parentElement) boxes.push(x); if (!keep) daylight(boxes); await freeze(); const own = ground(list);
    const margin = opts.margin || 76, pad = opts.pad || 40, base = doc.createElement('div'); base.setAttribute('data-cp-root', ''); const paper = sheet(PAPER(2400, 3000, pad, '#fff')), headBed = head && house(top.parentElement, base, true), bed = house(list, base); if (head) headBed.appendChild(head.twin); reads.forEach((r) => bed.appendChild(r.twin));
    doc.body.appendChild(base); doc.documentElement.setAttribute('data-cp', ''); undo.push(() => { base.remove(); doc.documentElement.removeAttribute('data-cp'); }); const all = head ? [head, ...reads] : reads; all[0].twin.style.setProperty('margin-top', '0px', 'important'); all.forEach((r) => r.todo.forEach((f) => f())); const frames = all.flatMap((r) => r.frames); undo.push(() => frames.forEach((m) => m.back())); frames.forEach((m) => m.go());
    const ink = [...$$('*', bed)].filter((e) => !e.closest('.cp-air') && (/^(img|svg|canvas|video|iframe|input|select|textarea|table)$/.test(e.localName) || [...e.childNodes].some((c) => c.nodeType === 3 && /\S/.test(c.data)))).pop(); if (ink) $$('.cp-air', bed).forEach((g) => { if (ink.compareDocumentPosition(g) & 4) g.remove(); });
    tuck(bed, 1040); const colour = paperColour(bed, own), zero = bed.getBoundingClientRect().left, [l, r] = span(bed), by8 = (v) => Math.ceil(v / 8) * 8, need = Math.round(r - l), wide = Math.min(Math.max(need, 560), 2600) /* a wide chat gets a larger sheet: made smaller, its lines would wrap in other places */, w = by8(wide + margin * 2), sheetH = by8(w * 297 / 210); /* 8 px are 25 dots of a printer: no rounding from page to page */
    const left = Math.round((w - Math.min(need, wide)) / 2) - Math.floor(l - zero); bed.style.setProperty('margin-left', `${left}px`, 'important'); if (need > wide) bed.style.setProperty('zoom', String(wide / need), 'important');
    if (head) { headBed.style.setProperty('margin-left', `${left + head.shift}px`, 'important'); headBed.style.setProperty('margin-bottom', `${head.space}px`, 'important'); }
    paper.replaceSync(PAPER(w, sheetH, pad, colour)); fit(bed, wide);
    await Promise.all($$('img', base).map((i) => Promise.race([i.decode().catch(() => {}).then(() => slim(i)), wait(12000)]))); if (doc.fonts) await Promise.race([doc.fonts.ready, wait(12000)]); await wait(60); level(bed);
    const tall = by8(base.getBoundingClientRect().height + pad), h = opts.pages === 'long' ? Math.min(tall, 19000) : sheetH, began = clock(), count = await paginate(base, h, pad, (n) => { if (clock() - began > 1500) tell({ step: 'pages', done: n }); return breath(); }); paper.replaceSync(PAPER(w, h, pad, colour, count));
    /* And now the comparison, with both read by the browser. */
    let blind = 0, compared = 0; const total = { messages: 0, words: 0, pics: 0, tables: 0, rows: 0, links: 0, maths: 0, frames: 0, code: 0 }, problems = [];
    for (const [i, x] of all.entries()) { await breath(); const n = head ? i : i + 1; x.now = seen(x.twin); problems.push(...compare(x.was, x.now, n)); if (x.failed) problems.push({ turn: n, what: 'photo', page: x.failed, copy: '' }); if (x !== head) total.messages += x.said; total.words += (x.was.text.match(/\S+/g) || []).length; for (const k of ['tables', 'rows', 'maths', 'frames', 'code']) total[k] += x.was[k]; total.pics += x.was.pics.filter((s, j) => s && x.was.pics.indexOf(s) === j).length; total.links += x.was.links.length; }
    reads.forEach((r, i) => { if (r.unit.isConnected && r.unit.textContent.length > r.length + 2) late.push(i + 1); }); /* it has gone on in the meantime */
    [...new Set(late)].filter((n) => n > 0).forEach((n) => problems.push({ turn: n, what: 'busy', page: '', copy: '' })); if (ctx.short) problems.push({ turn: 0, what: 'older', page: '', copy: '' }); if (total.frames && !bed.moveBefore) problems.push({ turn: 0, what: 'browser', page: total.frames, copy: '' }); const z = base.getBoundingClientRect().top; if (h === sheetH || count < 2) for (const [i, x] of reads.entries()) { await breath(); const off = shifted(x.spots, spots(x.twin), x.twin.getBoundingClientRect().top - z, h, px(bed.style.zoom) || 1); if (off) problems.push({ turn: i + 1, what: off.cut ? 'side' : 'place', page: short(off.cut || off), copy: '' }); if (off === 0) blind++; } problems.push(...cut(base, w, h, count)); const foreign = /\btranslated-(ltr|rtl)\b/.test(doc.documentElement.className); if (foreign) problems.push({ turn: 0, what: 'translated', page: '', copy: '' }); else if (want) { const gone = lost(want, reads); if (gone) { compared = want.length; problems.push(...gone); if (!gone.some((p) => p.what === 'missing')) { const away = new Set(reads.flatMap((r) => r.away)); total.messages = want.filter((x) => !away.has(x.id)).length; } } } const grey = $$('iframe', base).filter((f) => f.offsetWidth > 20 && !voices.has(f)).length; /* small apps that Chrome will print without their colours */
    return { site: id, ok: !problems.length, problems, total, source: compared, blind, grey, width: w, height: h, pages: count, dark: colour !== '#ffffff', left: [...new Set(all.flatMap((x) => x.left))], words: all.map((x) => x.drawn.words).join('\n'), extra: all.map((x) => x.drawn.extra).join('\n'), apps: $$('iframe', base).map((f) => voices.get(f) || null), base };
  }
  /* Makes the copy and checks it. Not the same? Then again from the start, slower, up to three times. */
  async function work(opts) {
    const tries = opts.tries || PACE.length, before = [];
    for (let i = Math.min(opts.from || 0, tries - 1); i < tries; i++) { putBack(); if (i && opts.tell) opts.tell({ step: 'redo', time: i + 1 }); const s = await once(opts, i); s.time = i + 1; s.before = before.slice(); before.push(s.problems); state = s; if (s.ok || !s.problems.some((p) => (i < 1 && /^(photo|broken)$/.test(p.what)) || !/^(photo|broken|browser|side|edge|moved|place|older|translated)$/.test(p.what))) break; } /* a page break is the same every time; a photo gets one more chance */
    return state;
  }
  async function build(opts = {}) {
    const mine = ++round; await stop(); if (mine !== round) throw stopped(); const job = work(opts); busy = job.then(() => {}, () => {}); const own = busy;
    try { return await job; } catch (e) { putBack(); throw e; } finally { if (busy === own) busy = null; }
  }
  async function stop() { if (!busy) return; const last = busy; halt = true; [...quit].forEach((f) => f()); quit.clear(); await last; if (busy === last) busy = null; halt = false; }
  /* Everything back as it was before. If the copy isn't finished yet, the work stops first. */
  async function restore() { const mine = ++round; if (busy) { await stop(); if (mine !== round) return; } putBack(); }
  function putBack() { const l = undo.reverse(); undo = []; l.forEach((f) => { try { f(); } catch (e) { /* the page has moved on */ } }); state = null; }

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
