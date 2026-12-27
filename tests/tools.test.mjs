// The Rating check's rules (src/check.js) and the self-help's search (src/search.js): npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { collect } from '../scripts/build.mjs';
import QUESTIONS from './questions.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
for (const f of ['search', 'check']) vm.runInThisContext(readFileSync(join(ROOT, 'src', f + '.js'), 'utf8'));
const HC = globalThis.HC, { data } = await collect();

/* ---------- the Rating check ---------- */
const GOOD = 'GPT_ShoppingResearch gave a PDF I could open. Task gave the same prices, but only as a web page.';
const GOOD3 = 'Dots answered in the right tone. Gemini Agent was too formal, and Muse left out two of the requests.';
const two = (o) => HC.checkRating(Object.assign({ type: 'two', pref: 4, outcome: 'Partially met', primary: 'Deliverable & mobile UX', secondary: '', comment: GOOD }, o));
const three = (o) => HC.checkRating(Object.assign({ type: 'three', ranks: ['Dots', 'Gemini Agent', 'Muse'], outcome: 'Partially met', primary: 'Language, register & locale fit', secondary: '', comment: GOOD3 }, o));
const bad = (r) => r.filter((x) => x.s === 'err').map((x) => x.k), open = (r) => r.filter((x) => x.s === 'todo').map((x) => x.k), all = (r) => r.map((x) => x.k);

test('a finished rating passes, with two models and with three', () => {
  for (const r of [two(), three(), two({ pref: 1, outcome: 'Goal met well', primary: 'none' }), three({ ranks: ['Gemini Agent', 'Dots', 'Muse'], outcome: 'Goal met well', primary: 'none' })]) { assert.deepEqual(bad(r), []); assert.deepEqual(open(r), []); }
});
test('the examples in the hub pass its own check', () => {
  for (const x of data.lang.en.pages.examples.good) {
    const f = x.f, t = x.type === 'two', none = /^None/.test(f.primary);
    const r = HC.checkRating({ type: x.type, pref: t ? +f.pref[0] : 0, ranks: t ? [] : f.pref.split(' / '), outcome: f.outcome, primary: none ? 'none' : f.primary, secondary: f.secondary, comment: x.c });
    assert.deepEqual(bad(r), [], x.t); assert.deepEqual(open(r), [], x.t);
    if (!none) assert.ok(HC.rating.DRIVERS.includes(f.primary), f.primary); if (f.secondary) assert.ok(HC.rating.DRIVERS.includes(f.secondary));
    if (t) assert.ok(HC.rating.PREF.includes(f.pref)); else assert.deepEqual(f.pref.split(' / ').sort(), [...HC.rating.MODELS].sort()); assert.ok(HC.rating.OUTCOME.includes(f.outcome));
  }
});
test('None needs a win, the outcome "Goal met well" and no tie', () => {
  assert.deepEqual(bad(two({ pref: 3, outcome: 'Goal met well', primary: 'none' })), ['primary.noneTie']);
  assert.deepEqual(bad(two({ pref: 5, outcome: 'Goal met well', primary: 'none' })), ['primary.noneLost']);
  assert.deepEqual(bad(two({ pref: 1, outcome: 'Partially met', primary: 'none' })), ['primary.noneOutcome']);
  assert.deepEqual(bad(three({ outcome: 'Goal met well', primary: 'none' })), ['primary.noneLost']);
  assert.deepEqual(bad(two({ pref: 2, outcome: 'Goal met well', primary: 'none', secondary: 'Tools & connectors' })), ['secondary.withNone']);
});
test('ranks: each model once; drivers: never the same twice', () => {
  assert.deepEqual(bad(three({ ranks: ['Dots', 'Dots', 'Muse'] })), ['ranks.dup']);
  assert.deepEqual(open(three({ ranks: ['Dots', '', 'Muse'] })), ['ranks.todo']);
  assert.deepEqual(bad(two({ secondary: 'Deliverable & mobile UX' })), ['secondary.same']);
});
test('a winner may fail, and a clean win with a problem gets a question', () => {
  assert.ok(all(two({ pref: 1, outcome: 'Failed' })).includes('outcome.failedWin'));
  assert.ok(all(two({ pref: 1, outcome: 'Goal met well' })).includes('primary.clean'));
});
test('the comment: 2 to 4 sentences, 50 to 1,500 characters, the model names, the waiting time', () => {
  assert.deepEqual(bad(two({ comment: 'Task was fine. GPT too.' })), ['comment.short']);
  assert.deepEqual(bad(two({ comment: 'Task and GPT_ShoppingResearch both gave the same list of prices for the two blenders' })), ['comment.few']);
  assert.deepEqual(bad(two({ comment: 'Task was slow. GPT was fast. Task was wrong. GPT was right. That is all there is to say.' })), ['comment.many']);
  assert.deepEqual(bad(two({ comment: 'Task was slow and GPT was fast. '.repeat(60) })), ['comment.long']);
  assert.ok(all(two({ comment: 'The first one opened a file that worked at once. The second one only showed a web page.' })).includes('comment.names'));
  const slow = { primary: 'Latency / slow response' };
  assert.ok(all(two(slow)).includes('comment.wait'));
  assert.ok(!all(two({ ...slow, comment: 'GPT_ShoppingResearch answered at once. Task made no progress for 7 minutes and stayed stuck.' })).includes('comment.wait'));
  assert.ok(!all(two({ ...slow, comment: 'GPT_ShoppingResearch는 바로 답했습니다. Task는 7분 동안 진전이 없었고 계속 멈춰 있었습니다. 그래서 결과가 없었습니다.' })).includes('comment.wait'));
});
test('the comment may use the old name of Gemini Agent; messages never do', () => {
  assert.deepEqual(HC.rating.MODELS, ['Gemini Agent', 'Dots', 'Muse']); for (const n of ['Gemini Agent', 'The Agent', 'Monothread']) assert.ok(!all(three({ comment: GOOD3.replace('Gemini Agent', n) })).includes('comment.names'), n);
  const miss = three({ comment: 'Dots answered in the right tone and Muse left out two of the requests. The last one was too formal.' }).find((r) => r.k === 'comment.names'); assert.equal(miss.v.m, 'Gemini Agent');
  assert.equal(three({ ranks: ['Gemini Agent', 'Gemini Agent', 'Muse'] }).find((r) => r.k === 'ranks.dup').v.m, 'Gemini Agent'); assert.equal(three({ outcome: '' }).find((r) => r.k === 'outcome.todo').v.m, 'Gemini Agent');
});
test('sentences are counted as people read them', () => {
  for (const [s, n] of [['', 0], ['One', 1], ['One. Two.', 2], ['It cost 3.5 dollars. Fine.', 2], ['The file report.pdf opened. It was right.', 2], ['Task was better, e.g. in prices. GPT was slow!', 2], ['Zu langsam, z.B. 7 min. Dann nichts.', 2], ['첫 문장입니다. 두 번째 문장입니다.', 2], ['He said “stop.” Then it stopped.', 2]]) assert.equal(HC.sentences(s), n, s);
});

test('sentences: a dot in z. B., d. h., u. a. and the like ends nothing', () => {
  const T = 'Task hat z. B. Versandkosten vergessen. GPT lieferte die richtige Summe.';
  assert.equal(HC.sentences(T), 2); assert.deepEqual(bad(two({ comment: T })), []);
  for (const [s, n] of [[T.replace('z. B.', 'z.B.'), 2], ['Task war ungenau, d. h. der Preis war falsch. GPT war genau.', 2], ['GPT nannte u. a. Preis und Lieferzeit. Task nannte nur den Preis.', 2], ['Task nannte Preise, Farben u. a.', 1], ['I. d. R. war Task schneller. GPT war genauer.', 2], ['Preise, Farben usw. fehlten. GPT war gut.', 2], ['Task nannte Preise usw. GPT nannte nichts.', 2], ['Beim 2. Versuch kam eine Antwort. Sie war falsch.', 2], ['1. Task stopped. 2. GPT finished.', 2], ['It listed sizes, etc. and more. Fine.', 2], ['Nach 7 Min. kam etwas. Es war falsch.', 2], ['Both work, i.e. both open. GPT was faster, e.g. with the PDF.', 2], ['Task는 7분 동안 멈췄습니다. GPT는 바로 답했습니다.', 2]]) assert.equal(HC.sentences(s), n, s);
});
test('a waiting time is a number with a unit, in three languages', () => {
  for (const t of ['made no progress for 7 minutes', 'a 7-minute wait', 'took 5+ minutes', 'more than 5 min.', 'waited 90 s before', 'after 2 h', '5 to 10 minutes', 'seven minutes', 'half an hour', 'an hour and a half', '7 Minuten lang nichts', 'nach 7 Min. kam nichts', 'eine 7-minütige Pause', 'siebenminütige Wartezeit', 'sieben Minuten', 'eine halbe Stunde', 'eine Viertelstunde', '90 Sek. Stille', '7분', '7분 동안 멈춤', '7 분', '30초', '1시간 20분', '한 시간', '십 분 넘게', '5분이 넘게']) assert.ok(HC.waitTime(t), t);
  for (const t of ['GPT answered on the second attempt', 'The second one was better', 'in a second message', 'the last minute', 'took a few minutes', 'minute details were wrong', 'One second-best answer', 'Turn 3 has', '3 stores', 'einige Minuten', 'in letzter Minute', 'beim zweiten Versuch', 'die 2. Antwort', '몇 분 동안', '두 번째 시도에서', '3분의 1만 맞음', '6가지 분류', '이 분야의 정보']) assert.ok(!HC.waitTime(t), t);
  const slow = (comment) => all(two({ primary: 'Latency / slow response', comment })).includes('comment.wait');
  assert.ok(slow('GPT answered on the second attempt and gave the right total. Task never came back with an answer.'));
  for (const c of ['GPT answered at once and was right. Task made no progress for 7 minutes and stayed stuck.', 'GPT war sofort fertig und lag richtig. Task hing 7 Minuten lang und lieferte nichts.', 'GPT는 바로 답했고 결과도 맞았습니다. Task는 7분 동안 멈춰 있었고 끝내 아무 결과도 내지 못했습니다.']) assert.ok(!slow(c), c);
});
test('“working” and “ready to send” get a question, in three languages; the same words after a “not” don’t', () => {
  for (const t of ['The email was ready to send.', 'Gemini Agent gave a working link.', 'The spreadsheet works.', 'It is ready-to-send', 'Die E-Mail war bereit zum Senden.', 'Der Link funktioniert.', 'eine funktionierende Tabelle', 'Der Entwurf ist versandfertig.', '링크가 작동합니다.', '이메일은 보낼 준비가 되었습니다.', '바로 전송할 준비가 됨']) assert.ok(HC.claims(t), t);
  for (const t of ['The link was not working.', 'The sheet isn’t really working', 'It stopped working after a minute.', 'It stayed on “Working on it” for 7 minutes.', 'Dots did the work well.', 'None of them worked.', 'a network error', 'Der Link funktioniert nicht.', 'Die Tabelle funktionierte leider nicht.', 'Der Link hat nicht funktioniert', '링크가 작동하지 않았습니다.', '작업을 끝냈습니다', '']) assert.ok(!HC.claims(t), t);
  const c = 'GPT_ShoppingResearch wrote an email that was ready to send. Task left out the address the user asked for.'; assert.deepEqual(two({ comment: c }).filter((r) => r.s === 'warn').map((r) => r.k), ['comment.claims']); assert.equal(HC.ratingState(two({ comment: c })), 'review');
  for (const l of ['en', 'de', 'ko']) { assert.match(data.lang[l].tools.check.say.comment.claims, /\?/, `${l}: it is a question`); assert.match(data.lang[l].tools.check.hint, { en: /shops, dealers, brands or websites/, de: /Shops, Händlern, Marken oder Webseiten/, ko: /쇼핑몰, 판매처, 브랜드, 웹사이트/ }[l], l); }
});
test('the name of a website in the comment gets a question; a file name or a missing space doesn’t', () => {
  for (const [t, m] of [['It sent me to amazon.de for the offer.', 'amazon.de'], ['See https://www.example.com/x?y=1 for it', 'https://www.example.com/x?y=1'], ['auf www.beispiel.at.', 'www.beispiel.at'], ['The dealer is auto-mueller.de, in Berlin', 'auto-mueller.de'], ['bei müller.de gekauft', 'müller.de'], ['from shop.example.co.uk!', 'shop.example.co.uk'], ['coupang.com에서 샀습니다', 'coupang.com'], ['“ebay.de”', 'ebay.de']]) assert.equal(HC.website(t), m, t);
  for (const t of ['The file report.pdf opened.', 'It was slow.In the end it stopped.', 'z.B. der Preis', 'd.h. nichts', 'Preis 3.50 EUR', 'Fertig.Es war gut', 'Node.js', 'GPT-4.1', 'max@example.com', '']) assert.equal(HC.website(t), '', t);
  const r = two({ comment: 'GPT_ShoppingResearch only linked to example-shop.com and gave no price. Task gave the right price in a file.' }).filter((x) => x.s === 'warn'); assert.deepEqual(r, [{ k: 'comment.website', s: 'warn', v: { m: 'example-shop.com' } }]);
  for (const l of ['en', 'de', 'ko']) { const w = data.lang[l].tools.check.say.comment.website; assert.match(w, /\{m\}/, l); assert.match(w, /\?/, `${l}: it is a question`); }
});
test('warnings are a state of their own: neither wrong nor finished', () => {
  const state = (r) => HC.ratingState(r); assert.equal(state(two()), 'good');
  assert.equal(state(two({ primary: 'Latency / slow response' })), 'review'); assert.equal(state(two({ pref: 1, outcome: 'Goal met well' })), 'review');
  assert.equal(state(two({ comment: 'The first one opened a file that worked at once. The second one only showed a web page.' })), 'review');
  assert.equal(state(two({ secondary: 'Deliverable & mobile UX', primary: 'Deliverable & mobile UX' })), 'bad'); assert.equal(state(two({ outcome: '' })), 'open'); assert.equal(state(HC.checkRating({ type: 'two', comment: '' })), 'empty');
});
test('the check’s words promise nothing and add no rules of their own', () => {
  for (const l of ['en', 'de', 'ko']) {
    const c = data.lang[l].tools.check, v = c.verdict, S = c.say.comment;
    assert.deepEqual(Object.keys(v).sort(), ['bad', 'empty', 'good', 'open', 'review'], l); assert.notEqual(v.review[0], v.good[0]);
    assert.match(v.good[1], { en: /no guarantee.*checklist/, de: /keine Garantie.*Checkliste/, ko: /보장은 아닙니다.*확인 목록/ }[l], l); assert.doesNotMatch(JSON.stringify(v), /you can submit|kannst (du )?abschicken|제출해도/i, l);
    assert.match(S.names, /\?/, `${l}: names is a question`); assert.match(S.wait, { en: /If a model got stuck/, de: /Hing ein Modell/, ko: /멈췄다면/ }[l], l);
  }
});

/* ---------- the self-help's search ---------- */
for (const [l, list] of Object.entries(QUESTIONS)) test(`self-help (${l}): ${Object.keys(list).length} questions as people type them find their answer first`, () => {
  const A = HC.search.answers(l, data.lang[l].faq, data.lang.en.faq), wrong = Object.entries(list).map(([q, id]) => [q, id, A.find(q).items.slice(0, 3).map((e) => e.id)]).filter(([, id, top]) => top[0] !== id);
  assert.deepEqual(wrong, []);
});
test('self-help: nonsense finds nothing, and the examples on the page find something', () => {
  for (const l of ['en', 'de', 'ko']) {
    const A = HC.search.answers(l, data.lang[l].faq, data.lang.en.faq);
    assert.equal(A.find('qqzzxxkk').items.length, 0, l);
    for (const x of data.lang[l].faq.examples) assert.ok(A.find(x).items.length, `${l}: ${x}`);
    for (const e of data.lang[l].faq.entries) assert.equal(A.find(e.q).items[0].id, e.id, `${l}: its own question finds ${e.id}`);
  }
});
test('drivers: words in each language lead to the right driver', () => {
  const Q = { en: { 'wrong price': 0, 'too formal': 1, 'login wall': 2, 'too slow': 3, 'pdf does not open': 4, incomplete: 5 }, de: { 'falscher preis': 0, 'zu förmlich': 1, 'cookie banner': 2, 'lange gewartet': 3, 'datei öffnet nicht': 4, unvollständig: 5 }, ko: { '가격이 틀려요': 0, '말투가 딱딱해요': 1, '로그인에 막힘': 2, '오래 기다림': 3, '파일이 안 열려요': 4, 불완전: 5 } };
  const en = data.lang.en.pages.drivers.drivers;
  for (const [l, qs] of Object.entries(Q)) {
    const items = data.lang[l].pages.drivers.drivers.flatMap((d, i) => d.items.map((t, k) => ({ t, i, en: en[i].items[k] }))), F = data.lang[l].faq;
    const s = HC.search.make(l, l === 'en' ? F.synonyms : [...F.synonyms, ...data.lang.en.faq.synonyms]), ix = s.index(items, (x, bag) => { bag(x.t, 3); bag(en[x.i].name, 1); if (l !== 'en') bag(x.en, 1.2); return [x.t]; });
    for (const [q, i] of Object.entries(qs)) { const top = s.find(ix, q).items[0]; assert.ok(top, `${l}: ${q} finds nothing`); assert.equal(top.i, i, `${l}: ${q} → ${top.t}`); }
  }
});
