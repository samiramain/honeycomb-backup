// The content and the three versions of the hub: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { collect, page, warnings, LANGS } from '../scripts/build.mjs';
import * as CUTS from '../content/clips.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), all = await collect(), { site, lang } = all.data;
const texts = (x, path = '') => (typeof x === 'string' ? [[path, x]] : Array.isArray(x) ? x.flatMap((y, i) => texts(y, `${path}.${i}`)) : x && typeof x === 'object' ? Object.entries(x).flatMap(([k, v]) => texts(v, `${path}.${k}`)) : []);
const plain = (s) => s.replace(/`[^`]*`/g, '').replace(/<span class="ui">.*?<\/span>/g, '');
const WORDS = ['ui', 'pages', 'task', 'scenario', 'tools', 'clips', 'notice'];

test('nothing is missing: every translation, link, picture and clip', () => assert.deepEqual(warnings, []));
test('the sections and their order', () => assert.deepEqual(site.sections.map((s) => s.id), ['home', 'onboarding', 'start', 'task', 'rate', 'quality', 'troubleshooting', 'help']));
test('every picture and clip has its file, and every clip its subtitles in each language', () => {
  for (const f of all.media) assert.ok(existsSync(join(ROOT, f)), f);
  for (const l of LANGS) for (const id of site.clipOrder) {
    const c = lang[l].captions[id]; assert.ok(c.length, `${l} ${id}`); let t = 0;
    for (const [a, b, s] of c) { assert.ok(a >= t - 0.001 && b > a && s.trim(), `${l} ${id} at ${a}`); t = b; }
    assert.ok(Math.abs(t - site.clips[id].seconds) < 0.1, `${l} ${id}: subtitles end at ${t}, the clip at ${site.clips[id].seconds}`);
  }
});
test('no text was left in English by mistake', () => {
  const same = [], en = new Map(WORDS.flatMap((n) => texts(lang.en[n], n)));
  const ok = /\.(name|kind|id|to|icon|tone|mock|shot|mode|clip2?|route|link|key|type|date|start|n|c)$|\.good\.\d+\.f\.|^task\.(two|three)|^clips\.|glossary\.items\.\d+\.0$/;
  for (const l of ['de', 'ko']) for (const n of WORDS) for (const [p, s] of texts(lang[l][n], n)) if (!ok.test(p) && en.get(p) === s && (plain(s).replace(/\*\*/g, '').match(/[A-Za-z]{2,}/g) || []).length > 2) same.push(`${l} ${p}: ${s}`);
  /* These are names, so they're the same in every language. */
  assert.deepEqual(same.filter((x) => !/About the same|is (much|somewhat) better|Outlier|War Room|Gemini Agent|Honeycomb Hub/.test(x)), []);
});
test('plain writing: long dashes only in the task’s own labels', () => {
  const found = LANGS.flatMap((l) => [...WORDS.flatMap((n) => texts(lang[l][n], `${l} ${n}`)), ...texts(lang[l].faq.entries.map((e) => [e.q, e.html]), `${l} faq`), [`${l} guidelines`, lang[l].guidelines.html]]).filter(([p, s]) => !/\.(name)$/.test(p) && /[—–]/.test(plain(s)));
  assert.deepEqual(found.map(([p, s]) => `${p}: ${s.slice(0, 80)}`), []);
});
test('the task’s labels are written the same way in every language', () => {
  const labels = (l) => new Set([...WORDS.flatMap((n) => texts(lang[l][n]).map((x) => x[1])).join('\n').matchAll(/`([^`]+)`/g)].map((m) => m[1])), en = labels('en');
  for (const l of ['de', 'ko']) assert.deepEqual([...labels(l)].filter((x) => !en.has(x)), [], l);
});
test('nothing private: no email addresses, private chat links or passwords', () => {
  const files = [...readdirSync(join(ROOT, 'content'), { recursive: true }), ...readdirSync(join(ROOT, 'src')).map((f) => '../src/' + f)].filter((f) => /\.(mjs|md|json|js|html)$/.test(f));
  for (const f of files) {
    const s = readFileSync(join(ROOT, 'content', f), 'utf8');
    assert.ok(!/[\w.+-]{2,}@[\w-]{2,}\.[a-z]{2,}/i.test(s), `${f}: an email address`);
    assert.ok(!/(gemini|chatgpt)\.(google\.)?com\/(share|c|app|g)\/[\w-]{12,}/i.test(s), `${f}: a real chat link`);
    assert.ok(!/passw(or|)d\s*[:=]\s*["'`]?[\w!@#$%]{6,}/i.test(s), `${f}: a password`);
  }
});
const TEAM = { en: /project team/, de: /Projektteam/, ko: /프로젝트 팀/ }, answer = (l, id) => lang[l].faq.entries.find((e) => e.id === id).html;
test('accounts: where the course and the PDF disagree, both are named, and the task or the team decides', () => {
  const COURSE = { en: /course/, de: /Kurs/, ko: /온보딩 과정/ };
  for (const l of LANGS) {
    const box = lang[l].pages.accounts.blocks.find((b) => b.id === 'which'), step = lang[l].task.steps.login.do.join('\n'), login = lang[l].guidelines.html.split('Demo Account Login</h3>')[1].split('<h3')[0];
    for (const [where, t] of [['accounts', box.text], ['step login', step], ['guidelines', login], ['which-account', answer(l, 'which-account')], ['pay', answer(l, 'pay')]]) { assert.match(t, /PDF/, `${l} ${where}`); assert.match(t, COURSE[l], `${l} ${where}`); assert.match(t, TEAM[l], `${l} ${where}`); }
    for (const [where, t] of [['accounts', box.text], ['which-account', answer(l, 'which-account')]]) assert.match(t, /Demo Account Login/, `${l} ${where}`);
    assert.match(lang[l].clips.accounts.note, /PDF.*accounts\/which/, l);
    /* Nowhere else is "your own account" stated as a rule for them. */
    const own = { en: /(?<!not |not with )your own (personal )?account/, de: /(?<!nicht (mit )?)(dein|mit deinem) eigene[sm] Konto/, ko: /본인 계정(?!이 아니라)/ }[l];
    const loose = [...WORDS.flatMap((n) => texts(lang[l][n], `${l} ${n}`)), ...lang[l].faq.entries.map((e) => [`${l} faq ${e.id}`, e.html])].filter(([, t]) => own.test(t) && !COURSE[l].test(t) && !/\.alt$/.test(t)).filter(([p]) => !/\.alt$/.test(p));
    assert.deepEqual(loose, [], l);
  }
});
test('Gemini Agent: the old name is nowhere to be seen, in no language', () => {
  const OLD = /mono\s?-?thread|모노\s?스레드/i;
  for (const l of LANGS) {
    const seen = [...WORDS.flatMap((n) => texts(lang[l][n], `${l} ${n}`)), ...lang[l].faq.entries.flatMap((e) => [[`${l} faq ${e.id}`, e.q], [`${l} faq ${e.id} answer`, e.html]]), [`${l} guidelines`, lang[l].guidelines.html], ...Object.entries(lang[l].captions).flatMap(([id, c]) => c.map(([a, , t]) => [`${l} subtitles ${id} ${a}`, t]))];
    assert.deepEqual(seen.filter(([, t]) => OLD.test(t)).map(([p]) => p), [], l); assert.ok(seen.filter(([, t]) => /Gemini Agent/.test(t)).length > 30, l);
  }
  assert.doesNotMatch(JSON.stringify(site), OLD);
});
test('Gemini Agent: how to open it, in six explicit steps and in the self-help', () => {
  const page = (l) => lang[l].pages['gemini-agent'], STEP = { en: [/gemini\.google\.com/, /main.*Demo Account Login.*never your own/, /first entry.*New chat/, /highlighted.*Neon, Flash/, /before.*Initial prompt — native/, /not cut off/], de: [/gemini\.google\.com/, /Hauptkonto.*Demo Account Login.*nie dein eigenes/, /erste Eintrag.*New chat/, /hervorgehoben.*Neon, Flash/, /bevor.*Initial prompt — native/, /nicht abgeschnitten/], ko: [/gemini\.google\.com/, /본인 계정이 아니라.*Demo Account Login.*기본\(main\)/, /New chat 위에 있는 첫 번째 항목/, /강조.*Neon, Flash/, /전에.*Initial prompt — native/, /잘리지 않고/] };
  assert.deepEqual(site.sections.find((s) => s.id === 'task').pages, ['task', 'gemini-agent', 'run', 'proof', 'splitter']);
  for (const l of LANGS) {
    const steps = page(l).blocks[0].items; assert.equal(steps.length, 6); STEP[l].forEach((r, i) => assert.match(steps[i].d, r, `${l} step ${i + 1}`));
    const missing = page(l).blocks.find((b) => b.id === 'missing'); assert.match(missing.text, TEAM[l], l); assert.equal(missing.links[0].route, 'not-available/message');
    assert.match(answer(l, 'agent-where'), /gemini\.google\.com/, l); assert.match(answer(l, 'agent-what'), /Agent.*Gemini|Gemini.*Agent/, l);
  }
});
test('QM team: the hours as posted, once for every language, with nothing made up', () => {
  const H = Object.fromEntries(site.qms.team.map((q) => [q.name, q.hours.map((x) => x.join('-')).join(' ') + (q.holidays === false ? ' no holidays' : '')]));
  assert.deepEqual(H, { 'Andy.D-QM': '07:00-15:00 no holidays', Davide_QMO_IT: '19:00-02:00', 'gabriel.fonseca': '12:00-18:00', Huan_QM: '05:00-13:00', 'jake.ruiz': '08:00-11:00 20:00-23:00', Jayanth_Peddi_QM: '', Jesus_O_QMO_AR_Coding: '09:00-17:00', Yash_Attri_QM: '01:00-09:00 no holidays' });
  for (const q of site.qms.team) { assert.match(q.name, /^[\w.-]+$/); for (const t of q.hours.flat()) assert.match(t, /^([01]\d|2[0-3]):[0-5]\d$/); } assert.equal(site.qms.profiles, 'https://community.outlier.ai/u/'); assert.equal(site.qms.zone, 'America/Los_Angeles');
  for (const l of LANGS) { const w = lang[l].pages['qm-team'].w; assert.match(w.note, /PST/, l); assert.match(w.note, { en: /Not all QMs.*weekends/, de: /Wochenende sind nicht alle/, ko: /주말에는 모든 QM이/ }[l], l); for (const [k, need] of [['next', ['{q}', '{t}']], ['many', ['{n}']], ['range', ['{a}', '{b}']], ['rangeOver', ['{a}', '{b}']], ['days', ['{a}', '{b}']], ['day', ['{d}', '{t}']], ['mine', ['{z}']]]) for (const x of need) assert.ok(w[k].includes(x), `${l} ${k} ${x}`); }
});
test('the notice: what the QM team announced, in every language, each message with its own switch', () => {
  const N = site.notice, T = 'https://community.outlier.ai/t/', by = Object.fromEntries(N.items.map((x) => [x.id, x])), W = (l, id) => lang[l].notice.items[id];
  assert.match(N.date, /^20\d\d-\d\d-\d\d$/); assert.equal(N.thread, T + 'about-shopping-research-gas-fail/2993857'); assert.equal(by['two-models'].thread, T + 'gemini-neon-shopping-research/2993681'); for (const x of N.items) assert.equal(typeof x.on, 'boolean', x.id);
  const SAYS = {
    'critical-error': {
      en: [/step 9/, /Comparative Ratings/, /reported it to the admins/, /Leave your task on pause\*\*, even if the protected pause time is over/, /expire because of it\?\*\* Message \*\*one\*\* QM in chat with your \*\*task ID/],
      de: [/Schritt 9/, /Comparative Ratings/, /den Admins gemeldet/, /Lass deine Aufgabe auf Pause\*\*, auch wenn die geschützte Pausenzeit vorbei ist/, /deswegen abgelaufen\?\*\* Schreib \*\*einem\*\* QM im Chat und nenn deine \*\*Aufgaben-ID/],
      ko: [/9단계/, /Comparative Ratings/, /관리자에게 이미 알렸습니다/, /보호되는 일시 정지 시간이 끝났더라도 \*\*작업을 일시 정지 상태로 두세요/, /작업이 만료되었나요\?\*\* QM \*\*한 명\*\*에게 채팅으로 \*\*작업 ID/]
    },
    'sent-back': {
      en: [/sent back/, /first reviews.*nine mistakes/, /before you start and before you submit/], de: [/zurückkommen/, /ersten Prüfungen.*neun Fehler/, /bevor du anfängst und bevor du abschickst/], ko: [/반려/, /첫 검토.*아홉 가지 실수/, /시작하기 전에, 그리고 제출하기 전에/]
    },
    'two-models': {
      en: [/off for now/, /two models.*no longer in the queue/, /skip the task/i, /missing or locked.*both Google accounts/, /Don’t buy it/, /reason for skipping/, /works in Germany and Canada.*doesn’t work in the US and Korea/, /6 messages instead of 5/],
      de: [/Vorerst keine Aufgaben mit Neon/, /zwei Modellen.*nicht mehr in der Warteschlange/, /überspring die Aufgabe/i, /fehlt oder ist gesperrt.*beiden Google-Konten/, /Kauf es nicht/, /Grund für das Überspringen/, /geht in Deutschland und Kanada.*USA und in Korea geht es nicht/, /6 statt 5 Nachrichten/],
      ko: [/당분간 중단되었습니다/, /두 모델.*대기열에 없습니다/, /작업을 건너뛰/, /없거나 잠겨 있음.*두 Google 계정/, /구매하지 마세요/, /건너뛰는 이유/, /독일과 캐나다에서 됩니다.*미국과 한국에서는 안 됩니다/, /5개가 아니라 6개/]
    }
  };
  for (const l of LANGS) for (const id of Object.keys(by)) { const t = texts(W(l, id)).map((x) => x[1]).join(' '); for (const r of SAYS[id][l]) assert.match(t, r, `${l} ${id}`); for (const k of ['t', 'd', ...(by[id].pages.length + by[id].answers.length ? ['now', 'nowD', 'what'] : [])]) assert.ok(W(l, id)[k], `${l} ${id} ${k}`); }
  for (const [l, r] of Object.entries({ en: /every time you open the hub/, de: /bei jedem Öffnen des Hubs/, ko: /허브를 열 때마다/ })) assert.match(lang[l].notice.foot, r);
  for (const [l, r] of Object.entries({ en: /all sections of this hub\*\* before and while you work/, de: /alle Bereiche dieses Hubs an\*\*, vor der Arbeit und währenddessen/, ko: /작업 전에도, 작업 중에도 \*\*이 허브의 모든 메뉴를/ })) assert.match(lang[l].notice.last, r);
  /* The error, word for word as the task shows it and the team quoted it: people compare it with their screen. Its answer says the same as the message. */
  const NAME = 'GAS Outcome And Driver Consistency Both Task Types', TASK = { en: /on pause<\/strong>, even if the protected pause time is over.*<strong>one<\/strong> QM in chat with your <strong>task ID/s, de: /auf Pause<\/strong>, auch wenn die geschützte Pausenzeit vorbei ist.*<strong>einem<\/strong> QM im Chat und nenn deine <strong>Aufgaben-ID/s, ko: /보호되는 일시 정지 시간이 끝났더라도 <strong>작업을 일시 정지 상태로 두세요.*<strong>한 명<\/strong>에게 채팅으로 <strong>작업 ID/s };
  for (const l of LANGS) { assert.deepEqual(W(l, 'critical-error').say, ['`' + NAME + '`', '`FAIL: Provide the applicable variant and focal model, comparison or rank context, applicable outcome, primary driver…`'], l); assert.ok(answer(l, 'critical-error').includes(NAME), l); assert.match(answer(l, 'critical-error'), TASK[l], l); }
  assert.equal(by['critical-error'].own, 'critical-error'); assert.equal(lang.en.faq.popular[0], 'critical-error');
  /* Step 9 is the same page for two models and for three. */
  for (const t of ['two', 'three']) assert.equal(lang.en.task[t].indexOf('rating'), 8, t); assert.equal(lang.en.task.steps.rating.name, 'Comparative Ratings');
  const pics = by['two-models'].pictures; if (by['two-models'].on) { assert.equal(pics.length, 3); for (const p of pics) { assert.ok(all.media.includes(p.src), p.src); assert.ok(p.w > 700, p.src); } } else assert.deepEqual(pics, []);
  /* a copy that was sent around could never be told that a problem is fixed */
  const inside = (v) => JSON.parse(/<script type="application\/json" id="hub-data">(.*?)<\/script>/s.exec(page(v, all))[1]).site.notice.items; assert.ok(inside('file').every((x) => x.on === false && !(x.pictures || []).length)); assert.ok(!page('file', all).includes('media/notice/')); assert.deepEqual(inside('web').map((x) => x.on), N.items.map((x) => x.on));
});
test('the holiday note has a first and a last day, and words in every language', () => {
  const S = site.season; for (const d of [S.from, S.to]) assert.match(d, /^20\d\d-\d\d-\d\d$/); assert.ok(S.from < S.to); assert.ok((Date.parse(S.to) - Date.parse(S.from)) / 864e5 < 60, 'a season, not forever');
  const W = { en: /off or reply more slowly, especially on weekends/, de: /frei oder antworten langsamer, besonders am Wochenende/, ko: /쉬는 사람이 많아.*주말에는/ }; for (const l of LANGS) { const w = lang[l].pages['qm-team'].w; assert.ok(w.seasonT); assert.match(w.season, W[l], l); }
  for (const d of site.qms.days) assert.match(d, /^(0[1-9]|1[0-2])-([0-2]\d|3[01])$/);
});
test('Dots: the age check has its steps, and stands where people set Dots up, get ready and get stuck', () => {
  const AGE = { en: /your age isn’t confirmed/, de: /Alter ist (in ChatGPT )?noch nicht bestätigt/, ko: /아직 나이 인증을 하지 않은 것/ }, DEMO = { en: /demo account/, de: /Demokonto/, ko: /데모 계정/ }, NINE = { en: /^Nine /, de: /^Neun /, ko: /^아홉 / }, to = (x) => JSON.stringify(x).includes('not-available/q-dots');
  for (const l of LANGS) {
    const P = lang[l].pages, q = P['not-available'].blocks[0].items.find((x) => x.id === 'dots'), a = answer(l, 'dots-age');
    for (const [where, t] of [['page', [q.a, ...q.steps].join('\n')], ['self-help', a]]) for (const r of [AGE[l], /18/, /chatgpt\.com/, /Settings.*Account.*Verify age/, DEMO[l], TEAM[l]]) { const s = t.replace(/<[^>]+>/g, ''); assert.match(s, r, `${l} ${where}`); assert.ok(s.search(DEMO[l]) < s.indexOf('Settings') && s.search(TEAM[l]) < s.indexOf('Settings'), `${l} ${where}: a demo account stops before any setting is touched`); }
    for (const [where, x] of [['accounts', P.accounts], ['first task', P['first-task']], ['start', P.start], ['glossary', P.glossary], ['step agent', lang[l].task.steps.agent.do], ['guidelines', lang[l].guidelines.html], ['self-help', lang[l].faq.entries.find((e) => e.id === 'dots-age').links]]) assert.ok(to(x), `${l}: ${where} leads there`);
    assert.equal(P['first-task'].blocks[0].items.length, 9); for (const t of [P['first-task'].short, P['first-task'].summary]) assert.match(t, NINE[l], l);
    assert.match(P['not-available'].blocks[1].text, / Agent \/ Dots \//, l);
  }
  assert.match(site.links.age.url, /^https:\/\/help\.openai\.com\//); assert.ok(lang.en.faq.popular.includes('dots-age'));
});
test('the War Room has its address, and every page that names it leads there', () => {
  assert.equal(site.links.warRoom.url, 'https://meet.google.com/nmj-vgss-ohb'); assert.equal(lang.en.pages['war-room'].open.link, 'warRoom'); assert.ok(lang.en.faq.entries.find((e) => e.id === 'war-room-join').links.includes('war-room'));
});
test('Onboarding: seven steps, and the texts say so', () => {
  const steps = site.sections.find((s) => s.id === 'onboarding').pages.slice(1); assert.deepEqual(steps, ['dashboard', 'community', 'war-room', 'qm-team', 'accounts', 'questions', 'first-task']);
  const seven = { en: /Seven short steps/, de: /Sieben kurze Schritte/, ko: /일곱 단계/ }; for (const l of LANGS) for (const t of [lang[l].pages.home.ob.d, lang[l].pages.onboarding.summary, lang[l].ui.tour.stops[1].d]) assert.match(t, seven[l], l);
});
test('the credit at the end of every page: the name comes from the settings, its words are there in every language', () => {
  for (const l of LANGS) assert.match(lang[l].ui.footBy, /^[^{}]+ \{n\}$/, l);
});
test('the tour: every stop has its words in every language, and is short', () => {
  const stops = readFileSync(join(ROOT, 'src/tour.js'), 'utf8').match(/\{ page: '[\w-]+'/g).map((x) => x.slice(9, -1)), pages = site.sections.flatMap((s) => s.pages);
  assert.equal(stops.length, 8); for (const p of stops) assert.ok(pages.includes(p), p);
  for (const l of LANGS) { const t = lang[l].ui.tour; assert.equal(t.stops.length, stops.length, l); for (const x of [t.hello, ...t.stops, t.bye]) { assert.ok(x.t && x.d, l); assert.ok(x.t.length <= 42 && x.d.length <= 150, `${l}: ${x.t}`); } }
});
test('a reminder needs a message that is left, counts, and is sent once', () => {
  const LEFT = { en: /only if you have a message left/, de: /nur, wenn du noch eine Nachricht übrig hast/, ko: /보낼 메시지가 남아 있을 때만/ }, ONCE = { en: /only once|\*\*one\*\*|<strong>one<\/strong>|only <strong>once/, de: /nur einmal|\*\*eine\*\*|<strong>eine<\/strong>|nur <strong>einmal/, ko: /한 번/ };
  for (const l of LANGS) {
    const run = lang[l].pages.run, N = run.helper.nodes, rule = lang[l].guidelines.html.match(/<li>[^\n]*?(5 minutes|5 Minuten|5분)[^\n]*<\/li>/)[0];
    for (const [where, t] of [['picture', run.blocks[1].caption], ['step scenario', lang[l].task.steps.scenario.more[3]], ['guidelines', rule], ['stuck', answer(l, 'stuck')], ['reminder', answer(l, 'reminder')]]) { assert.match(t, LEFT[l], `${l} ${where}`); assert.match(t, ONCE[l], `${l} ${where}`); }
    assert.match(N.nudged.help, LEFT[l], l); assert.match(N.rNudge.text, { en: /no second one/, de: /eine zweite gibt es nicht/, ko: /두 번은 보내지 않습니다/ }[l], l); assert.match(N.rCap.text, { en: /not even for a reminder/, de: /auch nicht für eine Erinnerung/, ko: /재촉 메시지도 안 됩니다/ }[l], l);
  }
});
test('no Share button: record from choosing the model to the end, and still take both screenshots', () => {
  for (const l of LANGS) {
    const N = lang[l].pages.run.helper.nodes; assert.match(N.rFirst.text, { en: /No Share button.*\*\*before\*\* you select the model and mode.*until the end/, de: /Kein Share-Button.*\*\*bevor\*\* du Modell und Modus auswählst.*bis zum Ende/, ko: /Share 버튼이 없나요.*모델과 모드를 선택하기 \*\*전에\*\*.*끝까지/ }[l], l);
    assert.match(N.rGoal.text, { en: /No Share button.*from selecting the model and mode to the end.*both screenshots/, de: /Kein Share-Button.*von der Auswahl von Modell und Modus bis zum Ende.*beide Screenshots/, ko: /Share 버튼이 없나요.*모델과 모드를 선택할 때부터 대화가 끝날 때까지.*스크린샷 두 장/ }[l], l);
    for (const n of ['rFirst', 'rGoal']) assert.ok(lang.en.pages.run.helper.nodes[n].links.some((x) => x.route === 'no-share-link') && N[n].links.length === lang.en.pages.run.helper.nodes[n].links.length, `${l} ${n}`);
  }
});
test('the checklist and the splitter say what the task really asks for', () => {
  const shots = (l) => lang[l].pages.checklist.blocks.find((b) => b.id === 'rest').items[3].text;
  assert.match(shots('de'), /zwei eigene Screenshots.*Auswahl.*Unterhaltung/); assert.match(shots('en'), /own selection screenshot.*own conversation screenshot/); assert.match(shots('ko'), /선택 화면 스크린샷, 대화 스크린샷/);
  /* No part may be left out, and the sizes to choose from stand in one place only: the words follow them. */
  const { sizes, usual } = site.splitter; assert.ok(sizes.length > 1 && sizes.every((x, i) => x > (i ? sizes[i - 1] : 0)), 'from small to big'); assert.ok(sizes.includes(usual)); const S = (l) => lang[l].tools.splitter; assert.match(S('en').leaveNone, /Leave none out/); assert.match(S('de').leaveNone, /Lass keinen Teil weg/); assert.match(S('ko').leaveNone, /하나도 빠뜨리지/);
  for (const l of LANGS) { assert.doesNotMatch(JSON.stringify(S(l)), /\d+ ?[MG]B/, l); for (const k of ['fitsText', 'sameParts', 'parts', 'one']) assert.match(S(l)[k], /\{max\}/, `${l} ${k}`); assert.match(S(l).sizeHint, /\{n\}/, l); assert.ok(S(l).good.items.some((x) => /\{usual\}/.test(x[1])), l); }
});
const NINE = ['chat', 'mode', 'google', 'send', 'prompt', 'steps', 'proof', 'comment', 'private'], points = (l) => lang[l].pages.checklist.blocks.find((b) => b.id === 'nine').items;
test('sent back: the team’s nine points, in its order and in every language, on the list and in the guidelines', () => {
  const SAYS = {
    en: { chat: [/above your first message/, /another task/, /earlier try/, /greeting.*fine/], mode: [/sidebar/, /model picker/, /Dots assistant.*ordinary ChatGPT chat/, /question form, product results or a buyer’s guide/, /Product cards alone/], google: [/Gmail, Calendar or Sheets/, /different account for each/, /delete.*drafts, events and files.*before the next run/], send: [/stop at the draft/, /follow-up offers/, /sent email is a Fail/], prompt: [/whole scenario/, /instructions of your own/, /attach.*before you send/, /later as an extra message/], steps: [/sheet.*email.*calendar entry/, /[Tt]wo or more/, /sent back/], proof: [/Share/, /recording of the whole run, from selecting the model to the last reply/, /address from your browser/, /Drive or Docs/, /web pages the model made/, /only the end/, /[Ss]crolling through the finished chat is OK if every message is readable/], comment: [/real error/, /missing step/, /waiting time/, /[Nn]o shops or brands/, /“working” or “ready to send”/, /Secondary Driver.*second real problem.*never the Primary/], private: [/tabs, inboxes and chats/, /account name/] },
    de: { chat: [/Über deiner ersten Nachricht/, /anderen Aufgabe/, /früheren Versuch/, /Begrüßung.*in Ordnung/], mode: [/Seitenleiste/, /Modellauswahl/, /Dots-Assistent.*gewöhnlicher ChatGPT-Chat/, /Formular mit Fragen, Produktergebnisse oder eine Kaufberatung/, /Produktkarten allein/], google: [/Gmail, Kalender oder Tabellen/, /ein anderes Konto/, /lösch vor dem nächsten Durchlauf die Entwürfe, Termine und Dateien/], send: [/beim Entwurf Schluss/, /Folgefrage das Senden anbietet/, /gesendete E-Mail ist ein Fail/], prompt: [/ganze Szenario/, /eigenen Anweisungen/, /anhängen.*bevor du sendest/, /nicht später als eigene Nachricht/], steps: [/Tabelle.*E-Mail.*Kalendereintrag/, /zwei oder mehr/, /zurück/], proof: [/Share/, /Aufnahme des ganzen Durchlaufs, von der Auswahl des Modells bis zur letzten Antwort/, /Adresse aus dem Browser/, /Drive oder Docs/, /Webseiten, die das Modell gebaut hat/, /nur vom Ende/, /Durch den fertigen Chat zu scrollen ist in Ordnung, wenn jede Nachricht lesbar ist/], comment: [/echte[n]? Fehler/, /fehlende[n]? Schritt/, /Wartezeit/, /Keine Shops oder Marken/, /„funktioniert“ oder ist „bereit zum Senden“/, /Secondary Driver.*zweites echtes Problem.*nie noch einmal/], private: [/Tabs, Postfächer und Chats/, /Kontonamen/] },
    ko: { chat: [/첫 메시지 위에/, /다른 작업/, /이전 시도/, /인사말은 괜찮습니다/], mode: [/사이드바/, /모델을 고르는/, /Dots 어시스턴트.*일반 ChatGPT 대화가 아닙니다/, /질문 양식, 제품 검색 결과, 구매 가이드/, /제품 카드만으로는/], google: [/Gmail, 캘린더, 스프레드시트/, /모델마다 다른 계정/, /다음 실행 전에.*초안, 일정, 파일을 지우세요/], send: [/초안에서 멈추세요/, /후속 질문이 보내 주겠다고/, /전송하면 Fail/], prompt: [/시나리오 전체/, /지시를 덧붙이지/, /첨부.*보내기 전에/, /나중에 따로 보내지/], steps: [/스프레드시트, 이메일, 캘린더 일정/, /두 단계 이상/, /반려/], proof: [/Share/, /모델 선택부터 마지막 답변까지 담은 전체 녹화/, /브라우저 주소/, /Drive나 Docs/, /모델이 만든 웹 페이지/, /끝부분만/, /스크롤하며 녹화해도 모든 메시지를 읽을 수 있으면 괜찮/], comment: [/실제 오류/, /빠진 단계/, /기다린 시간/, /쇼핑몰이나 브랜드 이름은 쓰지/, /“작동한다”거나 “보낼 준비가 되었다”/, /Secondary Driver.*실제 문제가 하나 더.*첫 번째와 같은 것은/], private: [/탭, 받은편지함, 대화/, /계정 이름/] }
  };
  for (const l of LANGS) {
    const list = points(l), rows = [...lang[l].guidelines.html.split(' id="reviews"')[1].split('<h2')[0].matchAll(/<li>(.*?)<\/li>/gs)].map((m) => m[1].replace(/<[^>]+>/g, '')); assert.deepEqual(list.map((x) => x.id), NINE, l); assert.equal(rows.length, 9, l);
    NINE.forEach((id, i) => { for (const r of SAYS[l][id]) { assert.match(list[i].text.replace(/[*`]/g, ''), r, `${l} ${id}, list`); assert.match(rows[i], r, `${l} ${id}, guidelines`); } assert.ok(rows[i].startsWith(list[i].t), `${l} ${id}: the same title in both places`); assert.ok(list[i].t.length <= 27, `${l} ${id}: short enough for the pop-up`); });
  }
  const m = site.notice.items.find((x) => x.id === 'sent-back'); assert.equal(m.list, 'checklist');
});
test('sent back: nothing in the hub says the opposite, and every place where it matters leads to the list', () => {
  /* The official guidelines are looser about follow-ups and files, and stricter about recordings. The team’s message is newer. */
  const OLD = { en: /usually (to|with) the first (message|prompt)|only as needed|or finish every follow-up|the proof isn’t complete|Goal reached\? Stop|Send only what’s needed/, de: /meistens an die erste Nachricht|nur nach Bedarf|nicht jede Folgefrage|Nachweis nicht vollständig|Ziel erreicht\? Dann hör auf|Schick nur, was zum Ziel führt/, ko: /보통 첫 메시지에|후속 질문은 필요할 때만|후속 질문을 모두 할 필요는|증빙이 완전하지 않습니다|목표를 이루었나요\? 멈추세요|목표에 필요한 것만/ }, to = (x, r) => JSON.stringify(x).includes(r);
  for (const l of LANGS) {
    const P = lang[l].pages, T = lang[l].task.steps, F = (id) => lang[l].faq.entries.find((e) => e.id === id), all = [...WORDS.flatMap((n) => texts(lang[l][n], `${l} ${n}`)), ...lang[l].faq.entries.map((e) => [`${l} faq ${e.id}`, e.html]), [`${l} guidelines`, lang[l].guidelines.html]];
    assert.deepEqual(all.filter(([, t]) => OLD[l].test(t)).map(([p]) => p), [], l);
    for (const [where, x] of [['step rules', T.rules.do], ['step submit', T.submit.do], ['first task', P['first-task']], ['questions', P.questions], ['mistakes', P.mistakes], ['updates', P.updates.items[0]], ['pop-up', lang[l].notice.items['sent-back']], ['self-help', F('sent-back').links], ['guidelines', lang[l].guidelines.html]]) assert.ok(to(x, 'checklist'), `${l}: ${where} leads to the list`);
    for (const [where, x] of [['step login', T.login.do], ['step scenario', T.scenario.do], ['run', P.run], ['wrong setup', P['wrong-setup']], ['self-help', F('clean-account').links], ['the list', points(l)[2].link]]) assert.ok(to(x, 'accounts/clean'), `${l}: ${where} explains the Google account`);
    assert.equal(F('sent-back').html.match(/<li>/g).length, 9, l); assert.equal(P.checklist.blocks.find((b) => b.id === 'rest').items.length, 7, l);
  }
  assert.ok(lang.en.faq.popular.includes('sent-back')); assert.equal(lang.en.pages.updates.items[0].date, '2026-12-27');
});
test('the walkthrough’s other model is only for the demo: said on the page and under each of its clips', () => {
  const DEMO = { en: /[Oo]nly for th(e|is) demo/, de: /[Nn]ur für (die|diese) Demo/, ko: /시연/ }, NEVER = { en: /never/, de: /nie/, ko: /대신할 수 없습니다|뜻이 아닙니다/ };
  for (const l of LANGS) for (const [where, t] of [['videos', lang[l].pages.videos.note.text], ['setup', lang[l].clips.setup.note], ['selection', lang[l].clips.selection.note]]) for (const r of [DEMO[l], NEVER[l], TEAM[l], /Neon/]) assert.match(t, r, `${l} ${where}`);
});
test('clips: screenshots that were uploaded while recording are covered by drawn ones', () => {
  const V = CUTS.VIEWS, form = JSON.stringify(V.shots.box); let n = 0;
  for (const c of CUTS.CLIPS) for (const p of c.parts) { const [view, ...x] = p[1], at = x.find((y) => typeof y === 'number'); if (!V[view] || JSON.stringify(V[view].box) !== form || !(at > 285 && at < 405)) continue; n++; assert.ok(V[view].thumbs && V[view].thumbs.length >= 5 && V[view].pane, `${c.id} at ${at} s`); }
  assert.ok(n >= 4, `${n} parts`);
});
test('publishing: after a merge into main or by hand, only once the checks have passed, and never from a copy', () => {
  const dir = join(ROOT, '.github/workflows'), W = Object.fromEntries(readdirSync(dir).map((f) => [f, readFileSync(join(dir, f), 'utf8').replace(/#.*$/gm, '')])), on = (s) => s.match(/^on:\n((?: .*\n|\n)+)/m)[1].match(/^ {2}\w+/gm).map((x) => x.trim()), D = W['deploy.yml'];
  assert.deepEqual(on(D), ['push', 'workflow_dispatch']); assert.match(D, /^ {2}push:\n {4}branches: \[main\]\n {2}workflow_dispatch:/m); assert.match(D, /confirm:[\s\S]*required: true/);
  assert.match(D, /build:\n {4}if: \$\{\{ \(github\.event_name == 'push' && !github\.event\.repository\.fork\) \|\| inputs\.confirm == 'publish' \}\}/); assert.match(D, /not-confirmed:\n {4}if: \$\{\{ github\.event_name == 'workflow_dispatch' && inputs\.confirm != 'publish' \}\}/); assert.match(D, /publish:\n {4}needs: build/);
  const order = ['npm ci', 'npm test', 'npm run build', 'upload-pages-artifact', 'deploy-pages'].map((x) => D.indexOf(x)); assert.ok(order.every((x, i) => x > 0 && (!i || x > order[i - 1])), 'the checks come first');
  assert.ok(on(W['test.yml']).includes('push')); assert.match(W['test.yml'], /npm test/);
  for (const [f, s] of Object.entries(W)) if (f !== 'deploy.yml') assert.doesNotMatch(s, /pages: write|deploy-pages|upload-pages|id-token/, f);
  assert.match(readFileSync(join(ROOT, 'README.md'), 'utf8'), /Every merge into `main` publishes the site by itself/);
});
test('links: the README names exactly the ones that are still missing, and none is a guess', () => {
  const listed = readFileSync(join(ROOT, 'README.md'), 'utf8').match(/\*\*Links still to add\*\*(.*?)Until then/s)[1].match(/`(\w+)`/g).map((x) => x.slice(1, -1)), missing = Object.entries(site.links).filter(([, x]) => !x.url).map(([k]) => k);
  assert.deepEqual(listed.sort(), missing.sort()); assert.deepEqual(missing, ['channel', 'guidelines']);
  const used = new Set(WORDS.flatMap((n) => texts(lang.en[n], n)).filter(([p]) => /\.link$/.test(p)).map((x) => x[1])); for (const k of missing) assert.ok(used.has(k) || k === 'guidelines', `${k} is shown somewhere`);
});
test('drawn screens: the small grey text is dark enough to read', () => {
  const css = readFileSync(join(ROOT, 'src/styles.css'), 'utf8'), lum = (h) => h.match(/../g).map((x) => parseInt(x, 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((a, c, i) => a + c * [0.2126, 0.7152, 0.0722][i], 0);
  for (const r of [/\.gp-ask \{ color: #([0-9A-F]{6}); \}/i, /\.sc-li i \{ font-style: normal; color: #([0-9A-F]{6}); \}/i]) assert.ok(1.05 / (lum(css.match(r)[1]) + 0.05) >= 4.5, css.match(r)[0]);
});
test('feedback: the four kinds the team’s sheet knows, and page names it accepts', () => {
  assert.deepEqual(lang.en.pages.feedback.f.kinds, ['Something is unclear', 'Something is wrong or out of date', 'Something is missing', 'An idea']);
  for (const id of [...site.sections.map((s) => s.id), ...site.sections.flatMap((s) => s.pages)]) assert.match(id, /^[a-z0-9][a-z0-9-]{0,59}$/);
  assert.equal(site.feedback.usage, false);
});
test('the website and the Claude preview load nothing from other sites', () => {
  for (const v of ['web', 'claude']) {
    const html = page(v, all), loads = [...html.matchAll(/<(?:script|link|img|video|iframe)[^>]*\s(?:src|href)="(https?:[^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(loads, [], v); assert.ok(!/url\(\s*['"]?https?:|@import/.test(html), `${v}: styles from elsewhere`);
    assert.ok(html.startsWith('<!DOCTYPE html>')); assert.equal(html.includes('claude:search'), v === 'claude');
  }
});
test('the one-file version carries everything inside', () => {
  const html = page('file', all);
  for (const f of all.media) if (f.endsWith('.mp4')) assert.ok(html.includes(`data-file="${f}"`), f); else assert.ok(!html.includes(`"${f}"`), `${f} is still a link`);
  assert.ok(html.length < 24e6, `${(html.length / 1e6).toFixed(1)} MB is a lot to send around`);
});
