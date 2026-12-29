/* Honeycomb Hub · the search behind Quick self-help and the box at the top. It forgives how people type: capitals, typos,
   plurals, word order, words run together, filler words. It knows German (umlauts, ß, endings, long compound words) and
   Korean (particles such as 를 or 에서, and typos inside a syllable). Nothing is generated: it only finds what the team wrote.
   HC.search.make(lang) gives one engine per language; nothing here touches the page, so the tests run the same code. */
(function (root) {
  'use strict';
  const HC = root.HC = root.HC || {};
  const set = (s) => new Set(s.split(' '));
  const KO = /[\uac00-\ud7a3]/;
  /* Lower case, no accents, ß as ss, letters and digits only; "turn1" reads as "turn 1". */
  const fold = (s) => String(s == null ? '' : s).toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC')
    .replace(/[’‘'`´]/g, '').replace(/([a-z]{3,})(\d)/g, '$1 $2').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const split = (s) => { const f = fold(s); return f ? f.split(' ') : []; };

  /* stop: words that carry nothing. soft: words that help the order but never hide an answer. */
  const PACK = {
    en: {
      stop: set('a an the and or but if of to in on at by for from with about into onto after before as i im ive me my mine we us our you your youre it its they them their this that these those there here is are was were be been being am do does did doing done have has had having can could should would will shall may might must what whats which who whom whose when where why how please pls hi hello thanks just also still even very really ok okay so then than too any some'),
      soft: set('get got make made find found need want know use used using no not yes help problem problems issue error wrong question work works working doesnt dont didnt isnt arent cant cannot couldnt wont see show able happen mean say tell right correct something anything'),
      forms: (w) => {
        const out = [w]; if (w.length < 4 || /\d/.test(w)) return out;
        if (/ies$/.test(w) && w.length > 4) out.push(w.slice(0, -3) + 'y'); else if (/(ch|sh|x|ss|zz)es$/.test(w)) out.push(w.slice(0, -2)); else if (/s$/.test(w) && !/(ss|us|is)$/.test(w)) out.push(w.slice(0, -1));
        const m = /^(.{3,}?)(ing|ed)$/.exec(w); if (m) { out.push(m[1], m[1] + 'e'); if (/([b-df-hj-np-tv-z])\1$/.test(m[1]) && !/(ll|ss|zz)$/.test(m[1])) out.push(m[1].slice(0, -1)); }
        return out;
      }
    },
    de: {
      stop: set('der die das den dem des ein eine einen einem einer eines und oder aber wenn von zu zum zur im in am an auf aus bei mit nach vor fur uber unter als wie ich du er sie es wir ihr mich dich mir dir mein meine meinen dein deine uns unser ist sind war bin bist sein wird werden hat habe haben hast kann konnen kannst soll sollen muss mussen darf was welche welcher welches wer wann wo warum wieso bitte hallo danke auch noch schon nur doch denn dann so da hier man sich dass ob'),
      soft: set('machen mache macht gehen geht finden finde brauche brauchen will mochte weiss nicht kein keine keinen nein ja hilfe problem probleme fehler falsch frage funktioniert klappt sehen sehe zeigt zeigen richtig etwas nehme nehmen'),
      forms: (w) => { const out = [w]; if (w.length < 5 || /\d/.test(w)) return out; for (const e of ['en', 'er', 'es', 'em', 'e', 'n', 's']) if (w.endsWith(e) && w.length - e.length >= 4) out.push(w.slice(0, -e.length)); return out; }
    },
    ko: {
      stop: set('나 저 제 내 그 이 저는 제가 나는 내가 것 거 수 때 좀 더 또 및 등 어떻게 어떡해 무엇 무엇을 뭐 뭘 뭐가 뭔가요 어디 어디서 어디에 왜 언제 누구 어떤 무슨 하나요 되나요 인가요 있나요 있어요 없어요 해요 돼요 주세요 합니까 있습니까 안녕하세요 감사합니다'),
      soft: set('안 못 문제 오류 도움 도와주세요 필요 방법 모르겠어요 알려주세요 해야 하나 되나 하는 하는데 인데 있는 없는 써도 보내도 올려도'),
      forms: (w) => {
        const out = [w]; if (!KO.test(w)) return out;
        let x = w;
        for (let k = 0; k < 2; k++) { const m = /^(.+?)(에서는|에서도|으로는|이라고|에서|에게|한테|까지|부터|으로|처럼|보다|마다|이나|이랑|하고|라고|에는|에도|이에요|예요|인가요|이요|들을|들이|들은|들|을|를|이|가|은|는|에|로|와|과|의|도|만|나|랑|요)$/.exec(x); if (!m || (m[1].length < 2 && !/^[a-z0-9]/.test(m[1]))) break; x = m[1]; out.push(x); }
        return out;
      }
    }
  };
  /* How many single slips apart two words are, up to max; two swapped letters count as one. Korean is compared by its
     letters (jamo), so one wrong key inside a syllable is one slip. */
  function slips(a, b, max) {
    if (KO.test(a) || KO.test(b)) { a = a.normalize('NFD'); b = b.normalize('NFD'); }
    const la = a.length, lb = b.length; if (Math.abs(la - lb) > max) return max + 1;
    let p2 = null, p1 = [], c; for (let j = 0; j <= lb; j++) p1[j] = j;
    for (let i = 1; i <= la; i++) {
      c = [i]; let low = i;
      for (let j = 1; j <= lb; j++) { let v = Math.min(p1[j] + 1, c[j - 1] + 1, p1[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1); c[j] = v; if (v < low) low = v; }
      if (low > max) return max + 1; p2 = p1; p1 = c;
    }
    return p1[lb];
  }

  /* synonyms: groups of words or phrases that find each other. */
  function make(lang, synonyms) {
    const L = PACK[lang] || PACK.en, EN = PACK.en;
    /* German and Korean people type English words too: their forms count everywhere. */
    const forms = (w) => (lang === 'en' || KO.test(w) ? L.forms(w) : [...new Set([...L.forms(w), ...EN.forms(w)])]);
    const SYN = new Map(), PH = [];
    for (const g of synonyms || []) {
      const fs = g.map(fold).filter(Boolean), canon = fs[0].replace(/ /g, ''), all = new Set();
      for (const f of fs) { all.add(f.replace(/ /g, '')); if (f.indexOf(' ') < 0) forms(f).forEach((v) => all.add(v)); else PH.push([f, canon]); }
      for (const w of all) { const s = SYN.get(w) || new Set(); all.forEach((x) => s.add(x)); SYN.set(w, s); }
    }
    PH.sort((a, b) => b[0].length - a[0].length);
    const index = (items, fill) => {
      const DF = new Map();
      const docs = items.map((item) => {
        const map = new Map(), put = (w, wt) => { if (!(map.get(w) >= wt)) map.set(w, wt); };
        const bag = (text, wt) => { let f = ' ' + fold(text) + ' '; for (const [p, c] of PH) if (f.indexOf(' ' + p + ' ') >= 0) f += c + ' '; const ws = f.trim().split(' ').filter(Boolean); ws.forEach((w, i) => { forms(w).forEach((v) => put(v, wt)); if (i && w.length + ws[i - 1].length > 3) put(ws[i - 1] + w, wt * 0.95); }); };
        const flat = ' ' + fill(item, bag).map(fold).join(' | ') + ' ';
        for (const w of map.keys()) DF.set(w, (DF.get(w) || 0) + 1);
        return { item, map, flat };
      });
      return { docs, DF, vocab: [...DF.keys()].sort(), cache: new Map() };
    };
    const parse = (q) => {
      const typing = !/[\s.,!?;:)]$/.test(String(q)); let f = ' ' + fold(q) + ' '; for (const [p, c] of PH) f = f.split(' ' + p + ' ').join(' ' + c + ' ');
      const ws = f.trim().split(' ').filter(Boolean), seen = new Set(), terms = [];
      ws.forEach((w, i) => { if (seen.has(w) || L.stop.has(w) || (lang !== 'en' && EN.stop.has(w))) return; seen.add(w); terms.push({ w, soft: L.soft.has(w) || EN.soft.has(w), typing: typing && i === ws.length - 1 }); });
      if (terms.length && terms.every((t) => t.soft)) terms.forEach((t) => { t.soft = false; });
      return terms;
    };
    /* Every known word a typed word can stand for, with how sure that is. A word nobody wrote is probably a typo. */
    const meaning = (ix, t) => {
      const key = t.w + (t.typing ? '…' : ''), hit = ix.cache.get(key); if (hit) return hit;
      const m = { set: new Map(), fix: '' }, add = (w, q) => { if (ix.DF.has(w) && !(m.set.get(w) >= q)) m.set.set(w, q); }, vs = forms(t.w);
      vs.forEach((v, i) => add(v, i ? 0.97 : 1));
      for (const v of vs) for (const s of SYN.get(v) || []) add(s, 0.9);
      const n = t.w.length, ko = KO.test(t.w);
      if (n >= (ko ? 1 : t.typing ? 2 : 3)) for (const w of ix.vocab) { if (w.startsWith(t.w)) add(w, 0.88); else if (n >= (ko ? 2 : 4) && (lang !== 'en') && w.indexOf(t.w) > 0) add(w, 0.72); }
      if (!m.set.size && n >= (ko ? 2 : 3) && !/^\d+$/.test(t.w)) {
        const max = ko ? (n <= 2 ? 1 : 2) : n <= 5 ? 1 : 2; let best = null;
        for (const [w, df] of ix.DF) {
          if (w.length < 2 || /\d/.test(w) || KO.test(w) !== ko) continue;
          let d = slips(t.w, w, max); if (d > max && t.typing && n >= 4 && w.length > n) d = slips(t.w, w.slice(0, n), 1) <= 1 ? max : max + 1;
          if (d > max) continue; m.set.set(w, d <= 1 ? 0.75 : 0.6); if (!best || d < best.d || (d === best.d && df > best.df)) best = { w, d, df };
        }
        if (best) m.fix = best.w;
      }
      ix.cache.set(key, m); return m;
    };
    /* All items that have every meaningful word, best first; if none has, those with most of them ("closest"). */
    const find = (ix, q, o) => {
      const terms = parse(q); if (!terms.length) return { terms, means: [], items: [], mode: 'empty', fixes: [] };
      const means = terms.map((t) => meaning(ix, t)), hard = terms.filter((t) => !t.soft).length, whole = ' ' + fold(q) + ' ', scored = [];
      for (const d of ix.docs) {
        if (o && o.filter && !o.filter(d.item)) continue;
        let s = 0, hit = 0;
        terms.forEach((t, i) => { let b = 0, bw = ''; for (const [w, qual] of means[i].set) { const wt = d.map.get(w); if (wt && wt * qual > b) { b = wt * qual; bw = w; } } if (!b) return; s += b * Math.log(1 + ix.docs.length / (ix.DF.get(bw) || 1)) * (t.soft ? 0.3 : 1); if (!t.soft) hit++; });
        if (!hit) continue;
        if (whole.length > 6 && d.flat.indexOf(whole) >= 0) s += 6;
        if (o && o.boost) s += o.boost(d.item);
        scored.push({ item: d.item, s, hit });
      }
      let list = scored.filter((r) => r.hit === hard), mode = 'all';
      if (!list.length) { list = scored.filter((r) => r.hit >= Math.max(1, Math.ceil(hard / 2))); mode = list.length ? 'closest' : 'none'; }
      list.sort((a, b) => b.s - a.s);
      return { terms, means, items: list.map((r) => r.item), mode, fixes: terms.map((t, i) => (means[i].fix ? [t.w, means[i].fix] : null)).filter(Boolean) };
    };
    /* A text with the words that matched marked. esc makes it safe for the page. */
    const mark = (text, r, esc) => {
      const keys = new Set(); r.means.forEach((m, i) => { if (!r.terms[i].soft || r.terms.every((t) => t.soft)) for (const w of m.set.keys()) keys.add(w); });
      return String(text).split(/(\s+)/).map((c) => (/^\s*$/.test(c) || !split(c).some((w) => forms(w).some((v) => keys.has(v))) ? esc(c) : `<mark>${esc(c)}</mark>`)).join('');
    };
    return { index, find, mark, parse, forms };
  }
  /* The self-help's index. The question counts most, then the other ways to ask it, then the answer. In German and Korean
     the English words find it too. */
  function answers(lang, F, en) {
    const by = new Map(en.entries.map((e) => [e.id, e])), pop = new Set(F.popular), s = make(lang, lang === 'en' ? F.synonyms : [...F.synonyms, ...en.synonyms]);
    const ix = s.index(F.entries, (e, bag) => {
      bag(e.q, 3); e.ph.forEach((p) => bag(p, 2.4)); bag(e.x, 0.5);
      if (lang !== 'en') { const o = by.get(e.id); bag(o.q, 1.3); o.ph.forEach((p) => bag(p, 1.2)); }
      return [e.q, ...e.ph];
    });
    return { s, find: (q, topic) => s.find(ix, q, { filter: topic ? (e) => e.topic === topic : null, boost: (e) => (pop.has(e.id) ? 1 : 0) }) };
  }
  HC.search = { make, answers, fold, slips, split };
})(typeof window === 'undefined' ? globalThis : window);
