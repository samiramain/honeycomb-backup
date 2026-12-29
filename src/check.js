/* Honeycomb Hub · Rating check: enter the four ratings and see at once whether they fit together. The rules are the
   guidelines' own (Step 9); nothing is sent anywhere. HC.checkRating() is the rules alone, so the tests can run them. */
(function (root) {
  'use strict';
  const HC = root.HC = root.HC || {};
  const DRIVERS = ['Local factuality & sources', 'Language, register & locale fit', 'Tools & connectors', 'Latency / slow response', 'Deliverable & mobile UX', 'General response quality'];
  const PREF = ['1. Task is much better', '2. Task is somewhat better', '3. About the same (Tie)', '4. GPT_ShoppingResearch is somewhat better', '5. GPT_ShoppingResearch is much better'];
  const OUTCOME = ['Goal met well', 'Partially met', 'Failed'], AGENT = 'Gemini Agent', MODELS = [AGENT, 'Dots', 'Muse'];
  /* Gemini Agent had another name before. A comment may still use it, and ratings that someone entered with it still count. */
  const BEFORE = 'Monothread', SAID = { [AGENT]: new RegExp(`${BEFORE}|agent`, 'i') };
  HC.rating = { DRIVERS, PREF, OUTCOME, MODELS };

  /* Sentences: ended by . ! ? or 。. A dot that ends nothing is taken away first: in e.g., z. B., d. h. or u. a. (with or
     without the space; at the very end one dot stays), in 3.5 or report.pdf, after "beim 2. Versuch" or a list number, and
     after etc., usw., Min. when the sentence goes on. */
  const NODOT = [
    /(^|[.!?。…]\s+|\n\s*)(\d{1,2}\.)(?=\s)/g,
    /(^|[^\p{L}\p{N}])((?:e\.\s?g|i\.\s?e|z\.\s?B|d\.\s?h|u\.\s?a|o\.\s?ä|u\.\s?U|v\.\s?a|z\.\s?T|i\.\s?d\.\s?R|m\.\s?E|s\.\s?o|s\.\s?u|bzw|ca|ggf|evtl|inkl|exkl|zzgl|vgl|sog|vs|approx|incl|resp|mr|mrs|ms|dr|prof)\.)(?=\s*\S)/giu,
    /(^|[^\p{L}\p{N}])((?:nr|no)\.)(?=\s?\d)/giu,
    /(^|[^\p{L}\p{N}])((?:[Ee]tc|[Uu]sw|[Mm]ins?|[Ss]e[ck]|[Ss]td|[Hh]rs?)\.)(?=\s*[\p{Ll}\p{N},;:)])/gu,
    /(^|[^\p{L}\p{N}])((?:am|im|beim|zum|vom|ab|bis|und|oder|der|die|das|den|dem|des)\s+\d{1,2}\.)(?=\s)/giu
  ];
  const sentences = (t) => {
    let s = String(t || '').replace(/(\d)[.,](?=\d)/g, '$1');
    for (const r of NODOT) s = s.replace(r, (m, pre, x) => pre + x.replace(/[.\s]/g, ''));
    s = s.replace(/\b(\p{L})\.\s?(?=\p{L}\.\s*$)/gu, '$1');
    s = s.replace(/([\p{L}\p{N}])\.(?=[\p{L}\p{N}])/gu, '$1').replace(/[.!?]+(["”“’»)\]]+\s+\p{Ll})/gu, '$1').trim();
    if (!s) return 0;
    const n = (s.match(/[.!?。…]+(?=[\s"”“’»)\]]|$)/gu) || []).length;
    return /[.!?。…]["”“’»)\]]*$/u.test(s) ? n : n + 1;
  };
  HC.sentences = sentences;

  /* A waiting time, as people write one: 7 minutes, 7-minute, 5+ min, 90 s, half an hour; 7 Minuten, siebenminütig, eine halbe
     Stunde; 7분, 30초, 한 시간. There has to be a number before the unit: "the second attempt" is no time, "a few minutes",
     "einige Minuten" or "몇 분" doesn't say how long. */
  const N = '\\d+(?:[.,:]\\d+)?\\s?\\+?(?:\\s?(?:-|–|~|to|or|bis|oder)\\s?\\d+)?', END = '(?![\\p{L}\\p{N}])';
  const TIMES = [
    [`${N}[\\s-]*(?:minutes?|mins?|hours?|hrs?|seconds?|secs?|minuten?|stunden?|std|sekunden?|sek|minütig\\p{L}*|stündig\\p{L}*|sekündig\\p{L}*)${END}`, 'iu'],
    [`\\d+(?:[.,]\\d+)?\\s?[hs](?![\\p{L}\\p{N}’'-])`, 'u'],
    [`(?:an?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|forty-five|fifty|sixty|ninety)[\\s-]+(?:(?:full|whole|half)[\\s-]+)?(?:minutes?|mins?|hours?|hrs?|seconds|secs)${END}|one\\s+second(?![\\p{L}\\p{N}-])|half\\s+an?\\s+(?:minute|hour)${END}`, 'iu'],
    [`(?:ein(?:e[rn]?)?|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf|fünfzehn|zwanzig|dreißig|dreissig|vierzig|fünfundvierzig|fünfzig|sechzig|neunzig|anderthalb|eineinhalb|zweieinhalb)[\\s-]*(?:(?:ganzen?|halben?|volle[n]?)[\\s-]+)?(?:minuten?|min|stunden?|std|sekunden?|sek|minütig\\p{L}*|stündig\\p{L}*|sekündig\\p{L}*)${END}|(?:halbe|viertel|dreiviertel)[\\s-]*stunde${END}`, 'iu'],
    ['\\d+(?:[.,]\\d+)?\\s*여?\\s*(?:분(?!의\\s*\\d|류|야|석|량)|초|시간)', 'u'],
    ['(?:한|두|세|네|다섯|여섯|일곱|여덟|아홉|열)\\s*시간|(?:삼|사|오|육|칠|팔|구|십|이십|삼십|사십|오십|육십)\\s*(?:분(?![류야석량])|초)|반\\s*시간', 'u']
  ].map(([x, f]) => new RegExp(`(?:^|[^\\p{L}\\p{N}])(?:${x})`, f));
  HC.waitTime = (t) => TIMES.some((r) => r.test(String(t || '')));

  /* Words that say something is done: "working", "ready to send". The team sends a task back when the comment says so and the chat
     doesn't show it. After a "not" it is no such claim, and "Working on it" is only what a waiting model shows. */
  const CLAIMS = /(^|[^\p{L}\p{N}])(working(?!\s+on(?!\p{L}))|works|ready[\s-]+to[\s-]+send|funktionier(?:t|te|ten|en|ende[nrs]?)|versand(?:bereit|fertig)|(?:bereit|fertig)\s+zum\s+(?:senden|versenden|abschicken))(?![\p{L}\p{N}])|(작동(?=합|한|했|하는|됩|된|되는)|(?:보낼|전송할?|발송할?)\s*준비)/giu;
  const NOT = [/(?:^|[^\p{L}])(?:not|never|no longer|stopped|nicht|nie|kaum|\p{L}+n['’]t)\s+(?:\p{L}+\s+)?$/iu, /^\s+(?:\p{L}+\s+){0,2}(?:nicht|nie)(?!\p{L})/iu];
  HC.claims = (t) => { const s = String(t || ''); return [...s.matchAll(CLAIMS)].some((m) => { const from = m.index + (m[1] || '').length, to = m.index + m[0].length; return !NOT[0].test(s.slice(Math.max(0, from - 40), from)) && !NOT[1].test(s.slice(to, to + 40)); }); };

  /* The address of a website, such as shop.com, www.shop.de or https://…: the team wants no shops, dealers or websites in the
     comment. The ending has to be a small one of these, so that "report.pdf", "z.B." or a missing space ("slow.In the end")
     is none. A Korean ending may follow at once: shop.com에서. */
  const SITES = /(?:https?:\/\/|www\.)[^\s<>()"“”„,;]+|(?<![\p{L}\p{N}@._/-])(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?\.)+(?:com|net|org|info|shop|store|online|eu|de|at|ch|kr|uk|us|ca|fr|nl|pl|jp|cn|au)(?![A-Za-zÀ-ÿ0-9-]|\.[\p{L}\p{N}])/u;
  HC.website = (t) => (SITES.exec(String(t || '')) || [''])[0].replace(/[.!?:]+$/, '');

  /* x: { type: 'two' | 'three', pref: 1–5, ranks: [best, middle, worst], outcome, primary ('none' or a driver), secondary, comment }
     → [{ k: which message (content: check.say.<k>), s: 'ok' | 'err' | 'warn' | 'todo', v: words to fill in }]
     err: against a rule. warn: worth another look (a problem named after a clean win, a model that isn't named, no waiting
     time with the driver for it, something called "working", a website). The guidelines ask for these only where they matter,
     or a machine can't be sure, so they are questions, not rules. */
  HC.checkRating = (x) => {
    const out = [], add = (k, s, v) => out.push({ k, s, v: v || {} }), three = x.type === 'three', m = three ? AGENT : 'Task';
    const ranks = (x.ranks || []).filter(Boolean), dup = ranks.filter((r, i) => ranks.indexOf(r) !== i)[0];
    let done, won, tie = false;
    if (three) {
      done = ranks.length === 3 && !dup; won = x.ranks && x.ranks[0] === AGENT;
      if (dup) add('ranks.dup', 'err', { m: dup }); else add(done ? 'ranks.ok' : 'ranks.todo', done ? 'ok' : 'todo');
    } else { done = x.pref >= 1 && x.pref <= 5; won = x.pref === 1 || x.pref === 2; tie = x.pref === 3; add(done ? 'pref.ok' : 'pref.todo', done ? 'ok' : 'todo'); }
    const known = done || (three && !!(x.ranks && x.ranks[0]));
    if (!x.outcome) add('outcome.todo', 'todo', { m }); else if (x.outcome === 'Failed' && known && won) add('outcome.failedWin', 'ok', { m }); else add('outcome.ok', 'ok');
    const well = x.outcome === 'Goal met well';
    if (!x.primary) add('primary.todo', 'todo');
    else if (x.primary === 'none') {
      if (tie) add('primary.noneTie', 'err'); else if (known && !won) add('primary.noneLost', 'err', { m }); else if (x.outcome && !well) add('primary.noneOutcome', 'err'); else if (known && x.outcome) add('primary.none', 'ok'); else add('primary.ok', 'ok');
    } else if (known && won && well) add('primary.clean', 'warn', { m }); else add('primary.ok', 'ok');
    if (x.secondary) { if (x.primary === 'none') add('secondary.withNone', 'err'); else if (x.secondary === x.primary) add('secondary.same', 'err'); else add('secondary.ok', 'ok'); }
    const c = String(x.comment || '').trim(), n = c.length, s = sentences(c);
    if (!n) add('comment.todo', 'todo');
    else {
      const bad = n < 50 ? 'short' : n > 1500 ? 'long' : s < 2 ? 'few' : s > 4 ? 'many' : '';
      add('comment.' + (bad || 'ok'), bad ? 'err' : 'ok');
      const names = three ? MODELS : ['Task', 'GPT'], miss = names.filter((w) => !(SAID[w] || new RegExp(w, 'i')).test(c));
      if (n >= 50 && miss.length) add('comment.names', 'warn', { m: miss.join(', ') });
      const lat = 'Latency / slow response';
      if (n >= 50 && (x.primary === lat || x.secondary === lat) && !HC.waitTime(c)) add('comment.wait', 'warn');
      if (n >= 50 && HC.claims(c)) add('comment.claims', 'warn');
      const named = HC.website(c); if (named) add('comment.website', 'warn', { m: named });
    }
    return out;
  };

  /* What all of it comes to: bad (something breaks a rule), empty, open (not finished), review (finished, but worth another
     look) or good (no contradictions found, which is still no promise that the task is right). */
  HC.ratingState = (res) => { const n = (s) => res.filter((r) => r.s === s).length; return n('err') ? 'bad' : !n('ok') ? 'empty' : n('todo') ? 'open' : n('warn') ? 'review' : 'good'; };

  if (!root.document) return;
  const esc = HC.esc, I = HC.icon, S = HC.state;
  HC.ratingCheck = (host) => {
    const T = HC.D.tools.check, d = S.rating = Object.assign({ two: {}, three: { ranks: ['', '', ''] } }, S.rating || {});
    if (d.three.ranks) d.three.ranks = d.three.ranks.map((r) => (r === BEFORE ? AGENT : r));
    const draw = () => {
      const type = HC.type(), x = d[type], three = type === 'three', opt = (list, v, first) => `<option value="">${esc(first)}</option>${list.map(([val, t]) => `<option value="${esc(val)}"${String(v || '') === String(val) ? ' selected' : ''}>${esc(t)}</option>`).join('')}`;
      const sel = (k, label, list, v, first) => `<div><label for="rc-${k}"><span class="ui">${esc(label)}</span></label><select id="rc-${k}" data-rc="${k}">${opt(list, v, first || T.choose)}</select></div>`, m = three ? AGENT : 'Task', dr = DRIVERS.map((y) => [y, y]);
      host.innerHTML = `${HC.typeSeg()}<div class="rc"><form class="rc-f" autocomplete="off">
        ${three ? ['Rank 1 (Best)', 'Rank 2 (Middle)', 'Rank 3 (Worst)'].map((l, i) => sel('r' + i, l, MODELS.map((y) => [y, y]), (x.ranks || [])[i])).join('') : sel('pref', '2-Way SxS Preference', PREF.map((y, i) => [i + 1, y]), x.pref)}
        ${sel('outcome', m + ' Outcome', OUTCOME.map((y) => [y, y]), x.outcome)}${sel('primary', m + ' Primary Driver', [...dr, ['none', `None (${m} won cleanly)`]], x.primary)}${sel('secondary', m + ' Secondary Driver', dr, x.secondary, T.blank)}
        <div><label for="rc-comment"><span class="ui">Comparative SxS Comment</span></label><p class="rc-h" id="rc-h">${esc(T.hint)}</p><textarea id="rc-comment" aria-describedby="rc-h" data-rc="comment" placeholder="${esc(T.ph)}">${esc(x.comment || '')}</textarea><p class="rc-c"><span></span><span></span></p></div>
        <button type="button" class="btn sm ghost" data-clear>${I('redo', 15)} ${esc(T.clear)}</button></form><aside class="rc-o" aria-live="polite" aria-label="${esc(HC.D.pages['rating-check'].title)}"></aside></div>`;
      judge();
    };
    let was = '';
    const judge = () => {
      const type = HC.type(), x = d[type], res = HC.checkRating(Object.assign({ type }, x, { pref: +x.pref || 0 })), n = (s) => res.filter((r) => r.s === s).length, box = HC.$('.rc-o', host);
      const v = HC.ratingState(res), word = (k) => k.split('.').reduce((a, b) => a[b], T.say), num = n('err') || n('todo') || n('warn');
      box.className = 'rc-o ' + v;
      box.innerHTML = `<div class="rc-v">${HC.art.hex(I({ bad: 'x', empty: 'pen', open: 'pen', review: 'eye', good: 'list' }[v], 22))}<div><b>${esc(T.verdict[v][0])}</b><small>${esc(HC.fmt(T.verdict[v][1], { n: num }))}</small></div></div><ul class="rc-l">${res.map((r) => `<li class="${r.s}">${I({ ok: 'ok', err: 'no', warn: 'alert', todo: 'hex' }[r.s], 19)}<span>${HC.rich(HC.fmt(word(r.k), r.v))}</span></li>`).join('')}</ul>${v === 'good' || v === 'review' ? `<p class="links"><a class="lk" href="#checklist">${esc(HC.D.pages.checklist.title)} ${I('arrow', 14)}</a></p>` : ''}`;
      const c = String(x.comment || '').trim(), info = HC.$$('.rc-c span', host); info[0].textContent = HC.fmt(T.sentences, { n: sentences(c) }); info[1].textContent = HC.fmt(T.chars, { n: c.length });
      if (v === 'good' && was && was !== 'good') HC.burst(HC.$('.rc-v .hx', box), 14); was = v;
    };
    host.addEventListener('input', (e) => { const k = e.target.getAttribute && e.target.getAttribute('data-rc'); if (!k) return; const x = d[HC.type()]; if (/^r\d$/.test(k)) { x.ranks = x.ranks || ['', '', '']; x.ranks[+k[1]] = e.target.value; } else x[k] = e.target.value; HC.save(); judge(); });
    host.addEventListener('click', (e) => { if (!e.target.closest('[data-clear]')) return; d[HC.type()] = HC.type() === 'three' ? { ranks: ['', '', ''] } : {}; was = ''; HC.save(); draw(); });
    draw();
    return draw;
  };
})(typeof window === 'undefined' ? globalThis : window);
