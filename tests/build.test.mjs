// The content and the three versions of the hub: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { collect, page, warnings, LANGS } from '../scripts/build.mjs';
import * as CUTS from '../content/clips.mjs';
import { WALK, PAGES, HUB, WALK_STILLS, PHOTOS } from '../content/walk.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), all = await collect(), { site, lang } = all.data;
const texts = (x, path = '') => (typeof x === 'string' ? [[path, x]] : Array.isArray(x) ? x.flatMap((y, i) => texts(y, `${path}.${i}`)) : x && typeof x === 'object' ? Object.entries(x).flatMap(([k, v]) => texts(v, `${path}.${k}`)) : []);
const plain = (s) => s.replace(/`[^`]*`/g, '').replace(/<span class="ui">.*?<\/span>/g, '');
const WORDS = ['ui', 'pages', 'task', 'scenario', 'tools', 'clips', 'notice'];

test('nothing is missing: every translation, link, picture and clip', () => assert.deepEqual(warnings, []));
test('the sections and their order', () => assert.deepEqual(site.sections.map((s) => s.id), ['home', 'onboarding', 'start', 'task', 'rate', 'quality', 'troubleshooting', 'help']));
test('every picture and clip has its file, and every clip its subtitles in each language', () => {
  for (const f of all.media) assert.ok(existsSync(join(ROOT, f)), f);
  assert.deepEqual(site.clipOrder.concat(site.first, site.guides).sort(), Object.keys(site.clips).sort()); assert.deepEqual(site.clipOrder, WALK.map((x) => x.id)); assert.deepEqual([...site.first].sort(), CUTS.CLIPS.map((x) => x.id).sort()); assert.deepEqual(site.guides, CUTS.GUIDES.map((x) => x.id));
  for (const l of LANGS) for (const id of Object.keys(site.clips)) {
    assert.ok(lang[l].clips[id].title, `${l} ${id}`);
    const c = lang[l].captions[id]; assert.ok(c.length, `${l} ${id}`); let t = 0;
    for (const [a, b, s] of c) { assert.ok(a >= t - 0.001 && b > a && s.trim(), `${l} ${id} at ${a}`); t = b; }
    assert.ok(Math.abs(t - site.clips[id].seconds) < 0.1, `${l} ${id}: subtitles end at ${t}, the clip at ${site.clips[id].seconds}`);
  }
});
test('no text was left in English by mistake', () => {
  const same = [], en = new Map(WORDS.flatMap((n) => texts(lang.en[n], n)));
  const ok = /\.(name|kind|id|to|icon|tone|mock|shot|mode|clip2?|clips\.\d+|route|link|key|type|date|start|n|c)$|^scenario\.chat\.\d+\.2$|\.good\.\d+\.f\.|^task\.(two|three)|^clips\.|glossary\.items\.\d+\.0$/;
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
  const files = [...readdirSync(join(ROOT, 'content'), { recursive: true }), ...readdirSync(join(ROOT, 'src')).map((f) => '../src/' + f), ...['chat-to-pdf', 'recorder'].flatMap((d) => readdirSync(join(ROOT, d), { recursive: true }).filter((f) => !/node_modules/.test(f)).map((f) => `../${d}/${f}`))].filter((f) => /\.(mjs|cjs|md|json|js|html)$/.test(f));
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
  assert.deepEqual(site.sections.find((s) => s.id === 'task').pages, ['task', 'gpt', 'gemini-agent', 'reset', 'run', 'record', 'proof', 'recorder', 'splitter', 'chat-pdf']);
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
  assert.match(N.date, /^20\d\d-\d\d-\d\d$/); assert.equal(N.page, 'checklist'); assert.equal(by['two-models'].thread, T + 'about-shopping-research-gas-fail/2993857'); for (const x of N.items) assert.equal(typeof x.on, 'boolean', x.id);
  const SAYS = {
    astra: {
      en: [/always Astra 6\.3, never Instant/, /switch to \*\*Instant\*\* by itself when you send `\/shoppingresearch`/, /sent back \(SBQ\), \*\*even if Shopping Research is active/, /Before the command:\*\* choose \*\*Astra 6\.3/, /After the command:\*\* look at the model again.*Choose Astra again/, /selection screenshot\*\*, before the first prompt, with Astra clearly visible/, /\(gpt\/astra\)/],
      de: [/immer Astra 6\.3, nie Instant/, /von selbst auf \*\*Instant\*\* wechseln, wenn du `\/shoppingresearch` schickst/, /zurückkommen \(SBQ\), \*\*auch wenn Shopping Research aktiv ist/, /Vor dem Befehl:\*\* Wähl \*\*Astra 6\.3/, /Nach dem Befehl:\*\* Sieh noch einmal auf das Modell.*Wähl Astra noch einmal/, /Screenshot der Auswahl\*\*, vor dem ersten Prompt, und Astra ist deutlich zu sehen/, /\(gpt\/astra\)/],
      ko: [/항상 Astra 6\.3, Instant는 안 됩니다/, /`\/shoppingresearch`를 보내면 GPT가 저절로 \*\*Instant\*\*로 바뀔 수 있습니다/, /Shopping Research가 켜져 있어도\*\* 작업이 반려될 수 있습니다\(SBQ\)/, /명령어를 보내기 전에:\*\* \*\*Astra 6\.3/, /명령어를 보낸 뒤에:\*\* 모델을 다시 보세요.*Astra를 다시 고르세요/, /선택 화면 스크린샷을 찍으세요\.\*\* 첫 프롬프트를 보내기 전에 찍고, Astra가 또렷하게/, /\(gpt\/astra\)/]
    },
    'pay-rate': {
      en: [/Never show your pay rate/, /What you earn must \*\*never\*\* be visible: not in a screenshot, a recording, a shared link, a post or a call/, /close Outlier’s pages/, /look at the whole picture once more/, /\(proof\/pay\)/],
      de: [/Zeig nie deinen Stundensatz/, /Was du verdienst, darf \*\*nie\*\* zu sehen sein: nicht in einem Screenshot, einer Aufnahme, einem Freigabelink, einem Beitrag oder einem Call/, /Schließ die Seiten von Outlier/, /Sieh dir das ganze Bild noch einmal an/, /\(proof\/pay\)/],
      ko: [/시급은 절대 보여 주지 마세요/, /버는 금액은 \*\*절대\*\* 보이면 안 됩니다\. 스크린샷, 녹화, 공유 링크, 게시글, 통화/, /Outlier 페이지를 닫으세요/, /그림 전체를 다시 한번 보세요/, /\(proof\/pay\)/]
    },
    'ai-tools': {
      en: [/No AI tools that control your browser/, /Strictly forbidden\*\* while you run or record a task/, /Claude in Chrome or any “agent” extension/, /automation tools/, /Type every message yourself\*\*, and do and record every run yourself/, /the task gets sent back/, /Repeated cases may lead to removal from the project/, /run\/agents/],
      de: [/Keine KI darf deinen Browser steuern/, /Erweiterungen, die deinen Browser steuern/, /Streng verboten\*\* bei Durchlauf und Aufnahme/, /Claude in Chrome oder jede „Agent“-Erweiterung/, /Automatisierungstools/, /Tipp jede Nachricht selbst\.\*\* Auch Durchlauf und Aufnahme machst du selbst/, /kommt die Aufgabe zurück/, /Wiederholte Fälle können zum Ausschluss aus dem Projekt führen/, /run\/agents/],
      ko: [/브라우저를 조작하는 AI 도구 금지/, /실행할 때도, 녹화할 때도 \*\*엄격히 금지됩니다/, /Claude in Chrome이나 그 밖의 “agent” 확장 프로그램/, /자동화 도구/, /모든 메시지를 직접 입력하고\*\*, 모든 실행과 녹화도 직접/, /작업이 반려됩니다/, /여러 번 반복되면 프로젝트에서 제외될 수 있습니다/, /run\/agents/]
    },
    'shared-account': {
      en: [/Don’t let one model find another model’s work/, /Several tasks with three models were sent back for the same reason/, /the same Google account/, /changed it instead of making its own/, /The safest:\*\* a separate Google account for each model/, /Or clean up between the runs:\*\* delete everything the last model made/, /“I see you already have a draft for this”\? \*\*Stop, clean up, and start that model again/, /accounts\/clean/],
      de: [/Kein Modell darf die Arbeit eines anderen finden/, /Mehrere Aufgaben mit drei Modellen kamen aus demselben Grund zurück/, /demselben Google-Konto/, /änderte ihn, statt einen eigenen zu machen/, /Am sichersten:\*\* ein eigenes Google-Konto für jedes Modell/, /Oder räum zwischen den Durchläufen auf:\*\* Lösch alles, was das letzte Modell angelegt hat/, /„Du hast dafür schon einen Entwurf“\? \*\*Brich ab, räum auf und starte dieses Modell neu/, /accounts\/clean/],
      ko: [/한 모델이 다른 모델의 작업물을 찾지 못하게/, /모델 세 개를 비교하는 작업 여러 건이 같은 이유로 반려되었습니다/, /같은 Google 계정/, /직접 만들지 않고 그것을 고쳤습니다/, /가장 안전한 방법:\*\* 모델마다 다른 Google 계정/, /아니면 실행 사이에 정리하세요\.\*\* 앞 모델이 만든 것을 모두 지우세요/, /“이미 초안이 있네요”라고 하나요\? \*\*멈추고, 정리한 뒤, 그 모델을 다시 시작하세요/, /accounts\/clean/]
    },
    'critical-error': {
      en: [/Fixed: the “Critical” error in the ratings/, /You can dismiss it now/, /Invalid`, the thumbs down beside the message/, /on pause because of it\? You can go on/],
      de: [/Behoben: der „Critical“-Fehler bei der Bewertung/, /kannst die Meldung jetzt verwerfen/, /Invalid`, den Daumen nach unten/, /auf Pause gelassen\? Du kannst weitermachen/],
      ko: [/해결됨: 평가에 나오는 “Critical” 오류/, /직접 없앨 수 있습니다/, /Invalid`\(엄지손가락 아래 표시\)/, /일시 정지해 두었나요\? 이제 계속해도 됩니다/]
    },
    'sent-back': {
      en: [/sent back/, /latest reviews.*eight mistakes/, /before you start and before you submit/, /All eight in detail/], de: [/zurückkommen/, /letzten Prüfungen.*acht Fehler/, /bevor du anfängst und bevor du abschickst/, /Alle acht im Detail/], ko: [/반려/, /최근 검토.*여덟 가지 실수/, /시작하기 전에, 그리고 제출하기 전에/, /여덟 가지 자세히 보기/]
    },
    'two-models': {
      en: [/two models are off for now/, /Neon and GPT.*no longer in the queue/, /no tasks with two models/], de: [/Vorerst keine Aufgaben mit zwei Modellen/, /Neon und GPT.*nicht mehr in der Warteschlange/, /keine Aufgaben mit zwei Modellen/], ko: [/두 모델 작업은 당분간 중단되었습니다/, /Neon과 GPT.*대기열에 없습니다/, /두 모델 작업이 없습니다/]
    }
  };
  for (const l of LANGS) for (const id of Object.keys(by)) { const t = texts(W(l, id)).map((x) => x[1]).join(' '); for (const r of SAYS[id][l]) assert.match(t, r, `${l} ${id}`); for (const k of ['t', 'd', ...(by[id].pages.length + by[id].answers.length ? ['now', 'nowD', 'what'] : [])]) assert.ok(W(l, id)[k], `${l} ${id} ${k}`); }
  for (const [l, r] of Object.entries({ en: /every time you open the hub/, de: /bei jedem Öffnen des Hubs/, ko: /허브를 열 때마다/ })) assert.match(lang[l].notice.foot, r);
  for (const [l, r] of Object.entries({ en: /all sections of this hub\*\* before and while you work/, de: /alle Bereiche dieses Hubs an\*\*, vor der Arbeit und währenddessen/, ko: /작업 전에도, 작업 중에도 \*\*이 허브의 모든 메뉴를/ })) assert.match(lang[l].notice.last, r);
  /* The error in the ratings is fixed. Its answer names it as the task does, says how to dismiss it and shows the button; the old advice is nowhere left. */
  const NAME = 'GAS Outcome And Driver Consistency Both Task Types', DO = { en: /fixed: you can dismiss it now.*Invalid<\/span>, the thumbs down beside the message.*You can go on.*<strong>one<\/strong> QM in chat with your <strong>task ID/s, de: /behoben: Du kannst die Meldung jetzt verwerfen.*Invalid<\/span>, den Daumen nach unten.*Du kannst weitermachen.*<strong>einem<\/strong> QM im Chat und nenn deine <strong>Aufgaben-ID/s, ko: /해결되었습니다. 이제 이 메시지를 직접 없앨 수 있습니다.*Invalid<\/span>\(엄지손가락 아래 표시\).*계속해도 됩니다.*<strong>한 명<\/strong>에게 채팅으로 <strong>작업 ID/s };
  const PAUSE = { en: /leave (your|the) task on pause/i, de: /[Ll]ass(t)? (deine|die) Aufgabe auf Pause/, ko: /일시 정지 상태로 두/ }, E = (l) => lang[l].faq.entries.find((e) => e.id === 'critical-error');
  for (const l of LANGS) {
    assert.ok(answer(l, 'critical-error').includes(NAME), l); assert.match(answer(l, 'critical-error'), DO[l], l); assert.equal(E(l).mock, 'flag');
    const all = [...WORDS.flatMap((n) => texts(lang[l][n], `${l} ${n}`)), ...lang[l].faq.entries.flatMap((e) => [[`${l} faq ${e.id}`, e.html], [`${l} faq ${e.id} words`, e.ph.join(' | ')]]), [`${l} guidelines`, lang[l].guidelines.html]]; assert.deepEqual(all.filter(([, t]) => PAUSE[l].test(t)).map(([p]) => p), [], l);
    for (const [where, x] of [['step rating', lang[l].task.steps.rating.links], ['questions', lang[l].pages.questions], ['updates', lang[l].pages.updates]]) assert.ok(JSON.stringify(x).includes('troubleshooting/critical-error'), `${l}: ${where} leads to the answer`);
  }
  assert.ok(readFileSync(join(ROOT, 'src/mocks.js'), 'utf8').includes(NAME));
  /* What nobody may break stands first, the two very important ones above the rest, then what goes wrong most. */
  assert.deepEqual(N.items.map((x) => x.id), ['astra', 'pay-rate', 'ai-tools', 'shared-account', 'sent-back', 'critical-error', 'two-models']); assert.deepEqual(N.items.filter((x) => x.strict).map((x) => x.id), ['astra', 'pay-rate', 'ai-tools']); assert.deepEqual(N.items.filter((x) => x.very).map((x) => x.id), ['astra', 'pay-rate']); assert.equal(N.items[0].mock, 'chips');
  for (const [l, w] of Object.entries({ en: 'Very important', de: 'Sehr wichtig', ko: '매우 중요' })) assert.equal(lang[l].ui.very, w);
  /* A sign before the title, and a drawing under an answer, are there. */
  const icons = readFileSync(join(ROOT, 'src/core.js'), 'utf8'), drawn = /KINDS = \{([^}]+)\}/.exec(readFileSync(join(ROOT, 'src/mocks.js'), 'utf8'))[1].split(',').map((x) => x.trim());
  for (const x of [...N.items.map((y) => y.icon), ...N.items.flatMap((y) => (W('en', y.id).do || []).map((z) => z.icon))].filter(Boolean)) assert.ok(icons.includes(`\n    ${x}: '<`), x); for (const x of N.items) if (x.mock) assert.ok(drawn.includes(x.mock.split(':')[0]), x.mock); for (const l of LANGS) for (const e of lang[l].faq.entries) if (e.mock) assert.ok(drawn.includes(e.mock.split(':')[0]), e.mock);
  /* Good news goes by itself: it has a last day, a few weeks away at most. */
  for (const x of N.items.filter((y) => y.fixed)) { assert.match(x.until, /^20\d\d-\d\d-\d\d$/, x.id); const days = (Date.parse(x.until) - Date.parse(N.date)) / 864e5; assert.ok(days > 0 && days <= 30, `${x.id}: ${days} days`); assert.ok(x.more, x.id); }
  /* The ratings are page 11 with two models and page 9 with three, so no text gives them a number. Only the search still knows it. */
  assert.deepEqual(['two', 'three'].map((t) => lang.en.task[t].indexOf('rating') + 1), [11, 9]); for (const [l, x] of Object.entries({ en: /step 9\b/i, de: /Schritt 9\b/, ko: /9단계/ })) assert.deepEqual([...WORDS.flatMap((n) => texts(lang[l][n], `${l} ${n}`)), ...lang[l].faq.entries.map((e) => [`${l} faq ${e.id}`, e.q + e.html])].filter(([, t]) => x.test(t)).map(([p]) => p), [], l);
  /* a copy that was sent around could never be told that a problem is fixed */
  const inside = (v) => JSON.parse(/<script type="application\/json" id="hub-data">(.*?)<\/script>/s.exec(page(v, all))[1]).site.notice.items; assert.ok(inside('file').every((x) => x.on === false)); assert.deepEqual(inside('web').map((x) => x.on), N.items.map((x) => x.on));
});
test('the holiday note has a first and a last day, and words in every language', () => {
  const S = site.season; for (const d of [S.from, S.to]) assert.match(d, /^20\d\d-\d\d-\d\d$/); assert.ok(S.from < S.to); assert.ok((Date.parse(S.to) - Date.parse(S.from)) / 864e5 < 60, 'a season, not forever');
  const W = { en: /off or reply more slowly, especially on weekends/, de: /frei oder antworten langsamer, besonders am Wochenende/, ko: /쉬는 사람이 많아.*주말에는/ }; for (const l of LANGS) { const w = lang[l].pages['qm-team'].w; assert.ok(w.seasonT); assert.match(w.season, W[l], l); }
  for (const d of site.qms.days) assert.match(d, /^(0[1-9]|1[0-2])-([0-2]\d|3[01])$/);
});
test('Dots: the age check has its steps, and stands where people set Dots up, get ready and get stuck', () => {
  const AGE = { en: /your age isn’t confirmed/, de: /Alter ist (in ChatGPT )?noch nicht bestätigt/, ko: /아직 나이 인증을 하지 않은 것/ }, DEMO = { en: /demo account/, de: /Demokonto/, ko: /데모 계정/ }, HOW_MANY = { en: /^Thirteen /, de: /^Dreizehn /, ko: /^열세 / }, to = (x) => JSON.stringify(x).includes('not-available/q-dots');
  for (const l of LANGS) {
    const P = lang[l].pages, q = P['not-available'].blocks[0].items.find((x) => x.id === 'dots'), a = answer(l, 'dots-age');
    for (const [where, t] of [['page', [q.a, ...q.steps].join('\n')], ['self-help', a]]) for (const r of [AGE[l], /18/, /chatgpt\.com/, /Settings.*Account.*Verify age/, DEMO[l], TEAM[l]]) { const s = t.replace(/<[^>]+>/g, ''); assert.match(s, r, `${l} ${where}`); assert.ok(s.search(DEMO[l]) < s.indexOf('Settings') && s.search(TEAM[l]) < s.indexOf('Settings'), `${l} ${where}: a demo account stops before any setting is touched`); }
    for (const [where, x] of [['accounts', P.accounts], ['first task', P['first-task']], ['start', P.start], ['glossary', P.glossary], ['step agent', lang[l].task.steps.agent.do], ['guidelines', lang[l].guidelines.html], ['self-help', lang[l].faq.entries.find((e) => e.id === 'dots-age').links]]) assert.ok(to(x), `${l}: ${where} leads there`);
    assert.equal(P['first-task'].blocks[0].items.length, 13); for (const t of [P['first-task'].short, P['first-task'].summary]) assert.match(t, HOW_MANY[l], l);
    assert.match(P['not-available'].blocks[1].text, / Agent \/ Dots \//, l);
  }
  assert.match(site.links.age.url, /^https:\/\/help\.openai\.com\//); assert.ok(lang.en.faq.popular.includes('dots-age'));
});
test('the War Room has its address, and every page that names it leads there', () => {
  assert.equal(site.links.warRoom.url, 'https://meet.google.com/nmj-vgss-ohb'); assert.equal(lang.en.pages['war-room'].open.link, 'warRoom'); assert.ok(lang.en.faq.entries.find((e) => e.id === 'war-room-join').links.includes('war-room'));
});
test('Onboarding: eight steps, and the texts say so', () => {
  const steps = site.sections.find((s) => s.id === 'onboarding').pages.slice(1); assert.deepEqual(steps, ['dashboard', 'community', 'war-room', 'qm-team', 'accounts', 'in-task', 'questions', 'first-task']);
  const eight = { en: /Eight short steps/, de: /Acht kurze Schritte/, ko: /여덟 단계/ }; for (const l of LANGS) for (const t of [lang[l].pages.home.ob.d, lang[l].pages.onboarding.summary, lang[l].ui.tour.stops[1].d]) assert.match(t, eight[l], l);
});
test('the credit at the end of every page: the name comes from the settings, its words are there in every language', () => {
  for (const l of LANGS) assert.match(lang[l].ui.footBy, /^[^{}]+ \{n\}$/, l);
});
test('the tour: every stop has its words in every language, and is short', () => {
  const stops = readFileSync(join(ROOT, 'src/tour.js'), 'utf8').match(/\{ page: '[\w-]+'/g).map((x) => x.slice(9, -1)), pages = site.sections.flatMap((s) => s.pages);
  assert.equal(stops.length, 7); for (const p of stops) assert.ok(pages.includes(p), p);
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
test('a recording of every run, even with a Share button: from choosing the model to the last reply, and still both screenshots', () => {
  const EVEN = { en: /even if the app has a Share button/, de: /(auch|selbst)( dann)?,? wenn die App einen Share-Button hat/, ko: /Share 버튼이 있어도/ }, OPENS = { en: /without logging in/, de: /ohne Anmeldung/, ko: /로그인(하지 않고| 없이)/ };
  for (const l of LANGS) {
    const P = lang[l].pages, T = lang[l].task.steps, N = P.run.helper.nodes, C = lang[l].clips, bare = (t) => t.replace(/<[^>]+>/g, '').replace(/\*\*/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
    assert.match(N.rFirst.text, { en: /Start recording \*\*before\*\* you select the model and mode/, de: /Starte die Aufnahme, \*\*bevor\*\* du Modell und Modus auswählst/, ko: /모델과 모드를 선택하기 \*\*전에\*\* 녹화를 시작/ }[l], l);
    assert.match(N.rGoal.text, { en: /from selecting the model and mode to the last reply.*both screenshots/, de: /von der Auswahl von Modell und Modus bis zur letzten Antwort.*beide Screenshots/, ko: /모델과 모드를 선택할 때부터 마지막 답변까지.*스크린샷 두 장/ }[l], l);
    for (const n of ['rFirst', 'rGoal']) assert.ok(N[n].links.some((x) => x.route === 'record'), `${l} ${n}`);
    for (const [where, t] of [['helper', N.rGoal.text], ['page', P.record.summary], ['step evidence', T.evidence.do[0]], ['clip', C.evidence.note], ['new clip', C['w-links'].note], ['news', P.updates.items.find((x) => /run\/agents/.test(x.d)).d], ['answer', answer(l, 'record-all')], ['which option', answer(l, 'evidence-type')], ['guidelines', lang[l].guidelines.html.split('Conversation Links and Screen Recordings')[1].split('<h3')[0]]]) assert.match(bare(t), EVEN[l], `${l} ${where}`);
    for (const [where, t] of [['step plan', T.plan.do[1]], ['step evidence', T.evidence.do[1]], ['proof', P.proof.blocks.find((b) => b.id === 'share').title], ['page', P.record.blocks.find((b) => b.id === 'link').text], ['clip', C.link.note], ['new clip', C['w-upload'].note], ['glossary', P.glossary.items.find((x) => x[0] === 'Shareable conversation link')[1]], ['guidelines', lang[l].guidelines.html.split(' id="links"')[1].split('<h2')[0]], ...['share-link', 'record-all', 'evidence-type', 'what-proof'].map((id) => [id, answer(l, id)])]) assert.match(bare(t), OPENS[l], `${l} ${where}`);
    /* The form has one choice for each model. The one with a field for the recording comes first, and it's the same on every page. */
    for (const [where, t] of [['step', T.evidence.do.join(' ')], ['answer', answer(l, 'evidence-type')], ['guidelines', lang[l].guidelines.html.split('<h3>Conversation Evidence')[1].split('<h3')[0]]]) { const a = t.indexOf('No shareable link — upload screen recording'), b = t.indexOf('Shareable conversation link'); assert.ok(a >= 0 && b > a, `${l} ${where}: the recording first`); }
    assert.equal(P.proof.blocks[0].items.length, 3); assert.match(bare(P.proof.blocks[0].items[0].d), { en: /Live, from selecting the model to the last reply/, de: /Live, von der Auswahl des Modells bis zur letzten Antwort/, ko: /모델 선택부터 마지막 답변까지 실시간으로/ }[l], l);
  }
});
test('the checklist and the splitter say what the task really asks for', () => {
  const shots = (l) => lang[l].pages.checklist.blocks.find((b) => b.id === 'rest').items[3].text;
  assert.match(shots('de'), /zwei eigene Screenshots.*Auswahl.*Unterhaltung/); assert.match(shots('en'), /own selection screenshot.*own conversation screenshot/); assert.match(shots('ko'), /선택 화면 스크린샷, 대화 스크린샷/);
  /* No part may be left out, and the sizes to choose from stand in one place only: the words follow them. */
  const { sizes, usual } = site.splitter; assert.ok(sizes.length > 1 && sizes.every((x, i) => x > (i ? sizes[i - 1] : 0)), 'from small to big'); assert.ok(sizes.includes(usual)); const S = (l) => lang[l].tools.splitter; assert.match(S('en').leaveNone, /Leave none out/); assert.match(S('de').leaveNone, /Lass keinen Teil weg/); assert.match(S('ko').leaveNone, /하나도 빠뜨리지/);
  for (const l of LANGS) { assert.doesNotMatch(JSON.stringify(S(l)), /\d+ ?[MG]B/, l); for (const k of ['fitsText', 'sameParts', 'parts', 'one']) assert.match(S(l)[k], /\{max\}/, `${l} ${k}`); assert.match(S(l).sizeHint, /\{n\}/, l); assert.ok(S(l).good.items.some((x) => /\{usual\}/.test(x[1])), l); }
});
const POINTS = ['google', 'chat', 'prompt', 'steps', 'send', 'proof', 'comment', 'private'], listed = (l) => lang[l].pages.checklist.blocks.find((b) => b.id === 'reasons').items, points = (l) => listed(l).filter((x) => !x.rule), full = (x) => [x.text, ...(x.sub || [])].join(' ').replace(/[*`]/g, ''), said = (html) => html.replace(/<[^>]+>/g, ''), reviews = (l) => lang[l].guidelines.html.split(' id="reviews"')[1].split('<h2')[0];
test('sent back: the team’s eight points, in its order and in every language, on the list and in the guidelines', () => {
  const SAYS = {
    en: { google: [/must work on its own/, /share one Google account/, /drafts, events and files/, /The safest: a separate Google account for each model/, /clean up between the runs: delete the drafts and sent emails, events, Sheets and Docs/], chat: [/Nothing you typed may stand above your first message/, /another task/, /earlier try/, /not even a “test”/, /greeting.*fine/, /sidebar/, /normal Gemini chat, Flash-Lite or another model doesn’t count/, /Dots assistant.*new, empty thread/, /ordinary ChatGPT chat/, /Muse.*new chat/, /choose \[?Astra 6\.3.*then send \/shoppingresearch/, /green chip in the answer\? Use Shopping Research/, /No green chip\? \[?Regular GPT is fine/, /Astra 6\.3 or the highest Astra version/, /Only this command may stand above your first message/], prompt: [/whole scenario/, /instructions of your own/, /same files/, /the right ones before you send/, /doesn’t attach\? Fix that first/], steps: [/email draft.*calendar entry.*sheet/, /[Ss]kip even one while you still have messages left/, /sent back/, /files or links as an extra message on their own/], send: [/stop at the draft/, /follow-up offers/, /sent email is a Fail/], proof: [/live/i, /from selecting the model to the last reply/, /every message readable/, /Share link only counts if it opens without logging in/, /team judges from (your|the) recording/, /full recording.*sent back/, /address from your browser/, /Drive or Docs links/, /web pages the model made/, /short clip of the end/, /own model’s field/], comment: [/real error/, /missing step/, /waiting time/, /point to it in your proof\? Leave it out/, /No shops, dealers, brands or websites/, /“working” or “ready to send”/, /Secondary Driver.*second real problem.*never the Primary/], private: [/tabs, inboxes and chats/, /account name/] },
    de: { google: [/für sich allein arbeiten/, /ein Google-Konto/, /Entwürfe, Termine und Dateien/, /Am sichersten: ein eigenes Google-Konto für jedes Modell/, /räum zwischen den Durchläufen auf: Lösch die Entwürfe und gesendeten E-Mails, Termine, Tabellen und Docs/], chat: [/Über deiner ersten Nachricht darf nichts stehen, was du getippt hast/, /anderen Aufgabe/, /früheren Versuch/, /nicht einmal ein „Test“/, /Begrüßung.*in Ordnung/, /Seitenleiste/, /normaler Gemini-Chat, Flash-Lite oder ein anderes Modell zählt nicht/, /Dots-Assistent.*neuen, leeren Thread/, /gewöhnlicher ChatGPT-Chat/, /Muse.*neuen? Chat|Muse.*neuer Chat/, /Wähl \[?Astra 6\.3.*schick dann \/shoppingresearch/, /grüner Chip in der Antwort\? Dann nimm Shopping Research/, /Kein grüner Chip\? \[?Normales GPT ist in Ordnung/, /Astra 6\.3 oder der höchsten Astra-Version/, /Nur dieser Befehl darf über deiner ersten Nachricht stehen/], prompt: [/ganze Szenario/, /eigenen Anweisungen/, /dieselben/, /[Pp]rüf vor dem Senden, ob es die richtigen sind/, /anhängen\? Behebe das zuerst/], steps: [/E-Mail-Entwurf.*Kalendereintrag.*Tabelle/, /Lässt du auch nur einen aus, obwohl du noch Nachrichten übrig hast/, /zurück/, /Dateien oder Links nicht als eigene Nachricht/], send: [/beim Entwurf Schluss/, /Folgefrage das Senden anbietet/, /gesendete E-Mail ist ein Fail/], proof: [/live/i, /von der Auswahl des Modells bis zur letzten Antwort/, /jede Nachricht lesbar/, /Freigabelink zählt nur, wenn er sich ohne Anmeldung öffnet/, /beurteilt das Team (deine|die) Aufnahme/, /vollständige Aufnahme.*zurück/, /Adresse aus dem Browser/, /Links zu Drive oder Docs/, /Webseiten, die das Modell gebaut hat/, /kurzer Clip vom Ende/, /Feld ihres eigenen Modells/], comment: [/echten? Fehler|echte Fehler/, /fehlenden? Schritt/, /Wartezeit/, /Nachweis ist es nicht zu sehen\? Dann lass es weg/, /Keine Shops, Händler, Marken oder Webseiten/, /„funktioniert“ oder ist „bereit zum Senden“/, /Secondary Driver.*zweites echtes Problem.*nie noch einmal/], private: [/Tabs, Postfächer und Chats/, /Kontonamen/] },
    ko: { google: [/각각 독립적으로/, /같은 Google 계정을 쓰/, /초안, 일정, 파일/, /가장 안전한 방법(:|은) 모델마다.*다른 Google 계정을 쓰/, /실행 사이에 정리하세요\. 앞 모델이 만든 초안과 보낸 이메일, 일정, 스프레드시트, Docs를 지우세요/], chat: [/첫 메시지 위에는 직접 입력한 것이 하나도 없어야/, /다른 작업/, /이전 시도/, /“테스트” 메시지도 안 됩니다/, /인사말은 괜찮습니다/, /사이드바/, /일반 Gemini 대화, Flash-Lite, 다른 모델은 인정되지 않습니다/, /새 스레드.*Dots 어시스턴트/, /일반 ChatGPT 대화는 인정되지 않습니다/, /Muse.*새 대화/, /Astra 6\.3.*을 고른 뒤 \/shoppingresearch를 보내세요/, /답변에 초록색 칩이 있으면 Shopping Research를 쓰세요/, /초록색 칩이 없나요\? \[?일반 GPT도 괜찮습니다/, /Astra 6\.3이나.*가장 높은 Astra 버전/, /첫 메시지 위에는 이 명령어만 있어도 됩니다/], prompt: [/시나리오 전체/, /지시를 덧붙이지/, /모든 모델에 같은 파일/, /보내기 전에 맞는 파일인지 확인하세요/, /첨부가 안 되나요\? 먼저 해결하세요/], steps: [/이메일 초안, 캘린더 일정, 스프레드시트/, /메시지가 남았는데 한 단계라도 빠뜨리면/, /반려/, /파일이나 링크만 따로 메시지로 보내지/], send: [/초안에서 멈추세요/, /후속 질문이 보내 주겠다고/, /전송하면 Fail/], proof: [/실시간으로/, /모델 선택부터 마지막 답변까지/, /모든 메시지를 읽을 수 있게/, /공유 링크는 로그인하지 않고 열릴 때만 인정됩니다/, /팀이 녹화를 보고 판단/, /전체 녹화가 없으면 작업이 반려/, /브라우저 주소/, /Drive나 Docs 링크/, /모델이 만든 웹 페이지/, /끝부분만 나온 짧은 영상/, /그 모델의 칸/], comment: [/실제 오류/, /빠진 단계/, /기다린 시간/, /증빙에서 확인할 수 없는 내용은 빼세요/, /쇼핑몰, 판매처, 브랜드, 웹사이트 이름은 쓰지/, /“작동한다”거나 “보낼 준비가 되었다”/, /Secondary Driver.*실제 문제가 하나 더.*첫 번째와 같은 것은/], private: [/탭, 받은편지함, 대화/, /계정 이름/] }
  };
  for (const l of LANGS) {
    const list = points(l), rows = [...reviews(l).matchAll(/<li>(.*?)<\/li>/gs)].map((m) => said(m[1])); assert.deepEqual(list.map((x) => x.id), POINTS, l); assert.equal(rows.length, 8, l);
    POINTS.forEach((id, i) => { for (const r of SAYS[l][id]) { assert.match(full(list[i]), r, `${l} ${id}, list`); assert.match(rows[i], r, `${l} ${id}, guidelines`); } assert.ok(rows[i].startsWith(list[i].t), `${l} ${id}: the same title in both places`); assert.ok(list[i].t.length <= 27, `${l} ${id}: short enough for the pop-up`); });
  }
  const m = site.notice.items.find((x) => x.id === 'sent-back'); assert.equal(m.list, 'checklist');
});
test('no AI tools that control the browser: the rule, said in full where people look, and one click away wherever a run is prepared, done or recorded', () => {
  const PARTS = {
    en: [/strictly forbidden/i, /control(s)? (your|the) browser|extensions such as/, /Claude in Chrome/, /“agent” extension/, /automation tools/, /type every message yourself/, /do and record every run yourself/, /sent back/, /Repeated cases may lead to removal from the project/], de: [/streng verboten/i, /[dm]einen Browser steuer[nt]/, /Claude in Chrome/, /„Agent“-Erweiterung/, /Automatisierungstools/, /tippst jede Nachricht selbst/, /jeden Durchlauf und jede Aufnahme selbst/, /zurück/, /Wiederholte Fälle können zum Ausschluss aus dem Projekt führen/], ko: [/엄격히 금지/, /브라우저를 조작하는/, /Claude in Chrome/, /“agent” 확장 프로그램/, /자동화 도구/, /모든 메시지를 직접 입력/, /모든 실행과 녹화도 직접/, /반려/, /여러 번 반복되면 프로젝트에서 제외될 수 있습니다/]
  };
  /* The bar, in the words the browser itself uses in each language, so people recognise it. */
  const BAR = { en: /started debugging this browser/, de: /started debugging this browser.*hat die Fehlerbehebung für diesen Browser gestartet/, ko: /started debugging this browser.*에서 이 브라우저에 대한 디버깅을 시작함/ };
  for (const l of LANGS) {
    const P = lang[l].pages, T = lang[l].task.steps, F = lang[l].faq.entries.find((e) => e.id === 'ai-tools'), rules = listed(l).filter((x) => x.id === 'agents'), sign = P.run.blocks.find((b) => b.id === 'agents'), after = P.run.blocks[P.run.blocks.indexOf(sign) + 1];
    assert.deepEqual(listed(l).slice(0, 3).map((x) => [x.id, x.rule]), [['astra', true], ['pay', true], ['agents', true]], 'above the numbers'); assert.equal(listed(l).filter((x) => x.rule).length, 3, l);
    for (const [where, t] of [['list', full(rules[0])], ['self-help', `${F.q} ${said(F.html)}`], ['guidelines', said(reviews(l))]]) for (const r of PARTS[l]) assert.match(t, r, `${l} ${where}`);
    assert.equal(sign.mock, 'takeover'); assert.equal(sign.marks.length, 3, l); assert.match(sign.marks[0], BAR[l], l); assert.match(sign.marks[1], /is working here.*Stop|Stop.*is working here/, l); assert.match(sign.lead, PARTS[l][0], l);
    /* The model with "Agent" in its name is not what the rule means. */
    for (const [where, t] of [['run', after.text], ['self-help', said(F.html)], ['glossary', P.glossary.items.find((x) => x[0] === 'AI browser agent')[1]]]) assert.match(t.replace(/\*/g, ''), { en: /Gemini Agent (is not meant|is something else).*one of the models you compare/, de: /Gemini Agent ist (hier nicht gemeint|nicht gemeint|etwas anderes).*eines der Modelle, die du vergleichst/, ko: /Gemini Agent는 (여기에 )?(해당하지 않습니다|다릅니다).*비교하는 모델 중 하나/ }[l], `${l} ${where}`);
    for (const [where, x] of [['step rules', T.rules.do], ['step plan', T.plan.do], ['rules of a run', P.run.blocks.find((b) => b.id === 'rules').items[0]], ['record', P.record.blocks.find((b) => b.id === 'steps')], ['recorder', P.recorder.blocks], ['proof', P.proof.blocks.find((b) => b.id === 'private')], ['first task', P['first-task']], ['updates', P.updates.items.find((x) => /run\/agents/.test(x.d))], ['wrong setup', P['wrong-setup']], ['glossary', P.glossary], ['list', rules[0].link], ['guidelines', lang[l].guidelines.html.split(' id="rules"')[1].split('<h2')[0]], ['self-help', F.links]]) assert.ok(JSON.stringify(x).includes('run/agents'), `${l}: ${where} leads there`);
  }
  assert.ok(lang.en.faq.popular.includes('ai-tools')); assert.ok(lang.en.faq.popular.includes('record-all'));
});
test('pages and parts that moved: their old addresses, already shared, still lead somewhere', () => {
  assert.deepEqual(site.moved, { feedback: 'help', 'gpt/unsure': 'gpt/ask', 'no-share-link': 'record', 'checklist/nine': 'checklist/reasons', 'checklist/mode': 'checklist/chat' });
});
test('sent back: nothing in the hub says the opposite, and every place where it matters leads to the list', () => {
  /* The official guidelines are looser about follow-ups, files and recordings, and so was the team's first message. The latest one counts. */
  const OLD = { en: /usually (to|with) the first (message|prompt)|only as needed|or finish every follow-up|the proof isn’t complete|Goal reached\? Stop|Send only what’s needed|two or more (steps|are missing|while)|No Share button\?|recording live is better|shops or brands|\bnine (mistakes|checks|reasons|points|big)/i, de: /meistens an die erste Nachricht|nur nach Bedarf|nicht jede Folgefrage|Nachweis nicht vollständig|Ziel erreicht\? Dann hör auf|Schick nur, was zum Ziel führt|zwei oder mehr|Kein Share-Button\?|Live aufzunehmen ist besser|Shops oder Marken|\bneun (Fehler|Punkte|Gründe|großen)/, ko: /보통 첫 메시지에|후속 질문은 필요할 때만|후속 질문을 모두 할 필요는|증빙이 완전하지 않습니다|목표를 이루었나요\? 멈추세요|목표에 필요한 것만|두 단계 이상|Share 버튼이 없나요|실시간 녹화가 더 좋습니다|쇼핑몰이나 브랜드|아홉 가지/ }, to = (x, r) => JSON.stringify(x).includes(r);
  for (const l of LANGS) {
    const P = lang[l].pages, T = lang[l].task.steps, F = (id) => lang[l].faq.entries.find((e) => e.id === id), all = [...WORDS.flatMap((n) => texts(lang[l][n], `${l} ${n}`)), ...lang[l].faq.entries.map((e) => [`${l} faq ${e.id}`, e.html]), [`${l} guidelines`, lang[l].guidelines.html]];
    assert.deepEqual(all.filter(([, t]) => OLD[l].test(t)).map(([p]) => p), [], l);
    for (const [where, x] of [['step rules', T.rules.do], ['step submit', T.submit.do], ['first task', P['first-task']], ['questions', P.questions], ['mistakes', P.mistakes], ['updates', P.updates.items.find((x) => /run\/agents/.test(x.d))], ['self-help', F('sent-back').links], ['guidelines', lang[l].guidelines.html]]) assert.ok(to(x, 'checklist'), `${l}: ${where} leads to the list`);
    for (const [where, x] of [['step login', T.login.do], ['step scenario', T.scenario.do], ['run', P.run], ['wrong setup', P['wrong-setup']], ['self-help', F('clean-account').links], ['the list', points(l)[0].link]]) assert.ok(to(x, 'accounts/clean'), `${l}: ${where} explains the Google account`);
    assert.equal(F('sent-back').html.match(/<li>/g).length, 8, l); const rest = P.checklist.blocks.find((b) => b.id === 'rest'); assert.equal(rest.items.length, 8, l); for (const [where, t] of [['title', rest.title], ['step submit', T.submit.do[0]], ['guidelines', lang[l].guidelines.html.split(' id="more"')[1]]]) assert.match(t, { en: /eight (more )?quick checks/i, de: /acht (weitere )?kurze Punkte/i, ko: /확인 여덟 가지/ }[l], `${l} ${where}`);
  }
  assert.ok(lang.en.faq.popular.includes('sent-back')); const days = lang.en.pages.updates.items.map((x) => x.date); assert.deepEqual(days, [...days].sort().reverse(), 'newest first');
});
test('models that share a Google account: the two ways, what to delete and the sign to stop, in full where people look, and one click away wherever a run is prepared or done', () => {
  const WAYS = {
    en: [/safest: a separate (Google )?account for each model/i, /Gmail, Calendar, Drive and Sheets/, /or clean up between the runs/i, /drafts and sent emails, (calendar )?events, Sheets and Docs/, /Check that Gmail’s drafts and the day of the event in the calendar are empty/, /before you start/],
    de: [/am sichersten: ein eigenes (Google-)?Konto für jedes Modell/i, /Gmail.*Kalender.*Drive.*Tabellen/, /oder räum zwischen den Durchläufen auf/i, /Entwürfe und gesendeten? E-Mails, Termine, Tabellen und Docs/, /Prüf, ob die Entwürfe in Gmail und der Tag des Termins im Kalender leer sind/, /bevor du anfängst/],
    ko: [/가장 안전한 방법(:|은) 모델마다.*다른 (Google )?계정/, /Gmail, 캘린더, Drive, 스프레드시트/, /아니면 실행 사이에 정리하/, /초안과 보낸 이메일, (캘린더 )?일정, 스프레드시트, Docs/, /Gmail 임시보관함과 캘린더의 해당 날짜가 비어 있는지 확인하세요/, /시작하기 전에/] };
  /* What a model says when it found another run's work, and what to do then: stop, clean up, and the same model again in a new chat. */
  const SIGN = {
    en: [/“I see you already have a draft for this”/, /\bstop\b/i, /clean up|delete everything/i, /start (that|this) model again in a new(, empty)? chat/i],
    de: [/„Du hast dafür schon einen Entwurf“/, /brich (den Durchlauf )?ab/i, /räum auf|lösch alles/i, /starte (danach )?dieses Modell (noch einmal )?in einem neuen(, leeren)? Chat/i],
    ko: [/“이미 초안이 있네요”/, /멈추(세요|고|면)|멈추/, /정리한 뒤|모두 지우거나/, /새 대화에서.*모델을 다시 시작하세요/] };
  const PROOF = { en: [/save your proof first/, /delete/], de: [/sichere deine Nachweise/, /[Ll]ösch/], ko: [/증빙을 저장하세요/, /지우세요/] }, OLD = { en: /drafts, events and sheets/, de: /Entwürfe, Termine und Tabellen/, ko: /초안, 일정, 시트/ }, bare = (t) => said(t).replace(/[*`]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1'), to = (x, r) => JSON.stringify(x).includes(r);
  for (const l of LANGS) {
    const P = lang[l].pages, T = lang[l].task.steps, F = (id) => lang[l].faq.entries.find((e) => e.id === id), N = P.run.helper.nodes, A = P.accounts.blocks, at = A.findIndex((b) => b.id === 'clean'), ways = A[at + 1], found = A.find((b) => b.id === 'found'), rules = P.run.blocks.find((b) => b.id === 'rules').items, list = points(l)[0];
    assert.equal(A[at].mock, 'shared'); assert.equal(F('clean-account').mock, 'shared'); assert.equal(ways.items.length, 2, l); assert.equal(A.indexOf(found), at + 2); for (const k of ['one', 'own', 'draft', 'event', 'no', 'yes']) assert.ok(lang[l].ui.shared[k], `${l} ${k}`); assert.match(lang[l].ui.shared.own, /\{n\}/, l);
    for (const [where, t] of [['accounts', [ways.title, ...ways.items.flatMap((x) => [x.t, x.d])].join(' ')], ['self-help', F('clean-account').html], ['list', full(list)], ['guidelines', reviews(l)]]) for (const r of WAYS[l]) assert.match(bare(t), r, `${l} ${where}`);
    for (const [where, t] of [['accounts', ways.items[1].d], ['self-help', F('clean-account').html]]) { const a = bare(t).search(PROOF[l][0]); assert.ok(a >= 0 && bare(t).slice(a).search(PROOF[l][1]) > 0, `${l} ${where}: the proof is safe before anything is deleted`); }
    for (const [where, t] of [['accounts', `${found.title} ${found.text}`], ['self-help', `${F('found-work').q} ${F('found-work').html}`], ['list', full(list)], ['guidelines', reviews(l)], ['rules of a run', rules.map((x) => `${x.t} ${x.d}`).find((x) => SIGN[l][0].test(x))], ['step scenario', T.scenario.more.find((x) => SIGN[l][0].test(x))], ['helper', `${N.rFound.value} ${N.rFound.text}`]]) for (const r of SIGN[l]) assert.match(bare(t), r, `${l} ${where}`);
    for (const [where, x] of [['step login', T.login.do], ['step scenario', T.scenario.do], ['rules of a run', rules], ['helper, before', N.rFirst], ['helper, found', N.rFound], ['wrong setup', P['wrong-setup'].blocks.find((b) => b.id === 'cases')], ['start', P.start], ['updates', P.updates.items.find((x) => /accounts\/clean/.test(x.d))], ['self-help', F('clean-account').links], ['self-help, found', F('found-work').links], ['list', list.link], ['pop-up', lang[l].notice.items['shared-account']], ['guidelines', lang[l].guidelines.html.split('Demo Account Login</h3>')[1].split('<h3')[0]], ['guidelines, scenario', lang[l].guidelines.html.split('Assigned Scenario</h3>')[1].split('<h3')[0]]]) assert.ok(to(x, 'accounts/clean'), `${l}: ${where} leads there`);
    for (const [where, x] of [['accounts', found.links], ['self-help', F('found-work').links], ['helper', N.rFound.links]]) assert.ok(to(x, 'wrong-setup/steps'), `${l}: ${where} says how to repeat a run`);
    const seen = [...WORDS.flatMap((n) => texts(lang[l][n], `${l} ${n}`)), ...lang[l].faq.entries.map((e) => [`${l} faq ${e.id}`, e.html]), [`${l} guidelines`, lang[l].guidelines.html]]; assert.deepEqual(seen.filter(([, t]) => OLD[l].test(t)).map(([p]) => p), [], 'sent emails and Docs belong to it, too');
  }
  assert.ok(lang.en.faq.popular.includes('clean-account'));
});
test('resetting the agents: where to click, the same on the page and in the self-help, with the proof saved first and nothing typed afterwards', () => {
  /* The labels as the apps show them. Behind "Delete Everything" Gemini's menu goes on with an internal name that has no place in the hub. */
  const CLICKS = { gemini: [/gemini\.google\.com.*Agent/, { en: /little bug.*top right/, de: /oben rechts.*kleinen Käfer/, ko: /오른쪽 위.*작은 벌레/ }, /Delete Everything.*\[dev only\]/], dots: [{ en: /chatgpt\.com.*three dots.*top right/, de: /chatgpt\.com.*oben rechts.*drei Punkte/, ko: /chatgpt\.com.*오른쪽 위.*점 세 개/ }, /Advanced/, /(Delete.*Reboot|Reboot.*Delete)/], muse: [{ en: /two lines.*bottom left/, de: /unten links.*zwei Striche/, ko: /왼쪽 아래.*두 줄/ }, /Settings/, /Data controls/, /Reset Muse/, { en: /name of your agent exactly/, de: /Namen deines Agenten genau so/, ko: /에이전트 이름을 똑같이/ }, /Reset/] };
  const SAYS = { en: { before: /deletes the whole chat for good.*recording and both screenshots.*privately, too\? Then your private chats/, every: /before every run/i, typed: /Nothing you typed may stand there/, first: /Don’t answer.*Initial prompt — native/, fresh: /“start fresh”.*doesn’t clear anything/, google: /not the Google account/, qm: /ask a QM first/, two: /With two models|two models, a new chat is enough/ }, de: { before: /ganze Chat endgültig gelöscht.*Aufnahme und beide Screenshots.*auch privat\? Dann sind auch deine privaten Chats/, every: /vor jedem Durchlauf/i, typed: /nichts stehen, was du getippt hast/, first: /Antworte nicht.*Initial prompt — native/, fresh: /„start fresh“.*löscht (das )?nichts/, google: /nicht das Google-Konto/, qm: /Frag zuerst einen QM/, two: /Bei zwei Modellen reicht ein neuer Chat/ }, ko: { before: /대화 전체가 완전히 지워집니다.*녹화와 스크린샷 두 장.*개인적으로도 쓰나요\?.*개인 대화/, every: /실행하기 전마다/, typed: /직접 입력한 것이 하나도 없어야/, first: /대답하지 말고.*Initial prompt — native/, fresh: /“start fresh”.*아무것도 지워지지 않습니다/, google: /Google 계정은 그대로/, qm: /먼저 QM에게 물어보세요/, two: /두 모델 작업은 새 대화만으로 충분/ } };
  const bare = (t) => said(t).replace(/[*`]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1'), to = (x) => /"route":"reset[/"]|\(reset[/)]|#reset[/"]|"reset"/.test(JSON.stringify(x).replace(/\\"/g, '"')), at = (r, l) => (r instanceof RegExp ? r : r[l]), MOCKS = readFileSync(join(ROOT, 'src/mocks.js'), 'utf8'), draw = MOCKS.slice(MOCKS.indexOf('function reset(o)'), MOCKS.indexOf('function takeover(o)'));
  for (const label of ['Delete Everything', '[dev only]', 'Advanced', 'Delete', 'Reboot', 'Settings', 'Data controls', 'Reset Muse', 'Reset']) assert.ok(draw.includes(label), `drawing: ${label}`);
  assert.doesNotMatch(draw, /mono\s?-?thread/i, 'the old name of Gemini Agent stays out of the drawing');
  for (const l of LANGS) {
    const P = lang[l].pages, T = lang[l].task.steps, F = (id) => lang[l].faq.entries.find((e) => e.id === id), b = (id) => P.reset.blocks.find((x) => x.id === id), S = SAYS[l], whole = bare(texts(P.reset).map((x) => x[1]).join(' '));
    for (const [who, clicks] of Object.entries(CLICKS)) {
      const page = b(who), li = [...F('reset-' + who).html.matchAll(/<li>(.*?)<\/li>/gs)].map((m) => said(m[1])); assert.equal(page.mock, 'reset'); assert.equal(page.who, who); assert.equal(page.play, true); assert.equal(F('reset-' + who).mock, 'reset:' + who);
      assert.equal(page.marks.length, clicks.length, `${l} ${who}`); assert.deepEqual(li, page.marks.map(bare), `${l} ${who}: the same steps in both places`); clicks.forEach((r, i) => assert.match(bare(page.marks[i]), at(r, l), `${l} ${who} ${i + 1}`));
    }
    assert.match(bare(b('before').text), S.before, l); assert.ok(P.reset.blocks.indexOf(b('before')) < P.reset.blocks.indexOf(b('gemini')), 'before the first click'); for (const k of ['every', 'typed', 'first', 'fresh', 'google', 'qm']) assert.match(whole, S[k], `${l} ${k}`);
    for (const id of ['reset', 'reset-when']) assert.match(said(F(id).html), S.every, `${l} ${id}`); assert.match(said(F('reset-when').html), S.two, l); assert.match(said(F('reset').html), S.fresh, l);
    for (const [where, x] of [['Gemini Agent', P['gemini-agent'].blocks[0].items[2]], ['step agent', T.agent.do], ['rules of a run', P.run.blocks.find((y) => y.id === 'rules').items[1]], ['helper, before', P.run.helper.nodes.rFirst.text], ['helper, found', P.run.helper.nodes.rFound.text], ['accounts', P.accounts.blocks.find((y) => y.id === 'found').text], ['record', P.record.blocks.find((b) => b.id === 'steps').items[2]], ['recorder', P.recorder.blocks], ['repeat a run', P['wrong-setup'].blocks[0].items[0]], ['list', points(l)[1].text], ['first task', P['first-task'].blocks[0].items], ['glossary', P.glossary.items], ['updates', P.updates.items.find((x) => /\(reset\)/.test(x.d))], ['guidelines, reviews', reviews(l)], ['guidelines, rules', lang[l].guidelines.html.split(' id="rules"')[1].split('<h2')[0]], ...['same-chat', 'hello', 'found-work', 'dots-muse', 'agent-where', 'prompt-changed'].map((id) => [id, F(id).html])]) assert.ok(to(x), `${l}: ${where} leads there`);
  }
  assert.ok(lang.en.faq.popular.includes('reset')); assert.equal(new Set(lang.en.faq.popular).size, lang.en.faq.popular.length);
});
test('GPT: after the command, the green chip in the answer decides; without it, regular GPT counts, and GPT Run Mode says which one it was', () => {
  const YES = 'Shopping Research successfully activated — green chip appeared', NO = 'Regular GPT used — green chip did not appear', MOCKS = readFileSync(join(ROOT, 'src/mocks.js'), 'utf8'), bare = (t) => said(t).replace(/[*`]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1'), to = (x, r = 'gpt') => new RegExp(`"route":"${r}["/]|\\(${r}[)/]|#${r}["/]|"${r}["/]`).test(JSON.stringify(x).replace(/\\"/g, '"'));
  /* What the team said on 28 December 2026: in full on the page, in the self-help and in the guidelines. */
  const FULL = {
    en: [/new, empty GPT chat/, /\/shoppingresearch/, /green chip/, /regular GPT/, /Astra 6\.3/, /highest Astra version in your account/, /(don’t|no longer) have to stop|Go on in regular GPT/, /(first prompt|Initial prompt — native).*exactly as it is|same message as the first prompt/, /GPT Run Mode/],
    de: [/neuen, leeren GPT-Chat/, /\/shoppingresearch/, /grüner Chip|grünen Chip/, /normalem GPT|normales GPT/, /Astra 6\.3/, /höchste(n)? Astra-Version in deinem Konto/, /musst nicht aufhören|Mach in normalem GPT weiter/, /(erste[nr]? Prompt|Initial prompt — native).*genau so, wie er ist|derselben Nachricht wie der erste Prompt/, /GPT Run Mode/],
    ko: [/비어 있는 새 GPT 대화/, /\/shoppingresearch/, /초록색 칩/, /일반 GPT/, /Astra 6\.3/, /계정에서 쓸 수 있는 가장 높은 Astra 버전/, /멈추거나 작업을 건너뛰지 않아도|일반 GPT로 계속하세요/, /(첫 프롬프트|Initial prompt — native).*그대로|첫 프롬프트와 같은 메시지/, /GPT Run Mode/] };
  /* The command is setup: no message, alone, and the only thing above the first prompt. The form would change the prompt. The chip says so, not GPT. */
  const SETUP = { en: [/doesn’t count as one of your five messages/, /only thing you typed that may stand above the first prompt/, /don’t ask GPT whether/, /form.*Don’t fill it in.*adds its own words/, /Ready.*Active/], de: [/zählt nicht als eine deiner fünf Nachrichten/, /von allem, was du tippst, darf nur dieser Befehl über dem ersten Prompt stehen/, /Frag GPT also nicht/, /Formular.*Füll es nicht aus.*eigene Wörter/, /Ready.*Active/], ko: [/메시지 다섯 개에 들어가지 않습니다/, /첫 프롬프트 위에 있어도 되는 것도 이 명령어뿐/, /GPT에게 묻지 말고/, /양식.*채우지 마세요.*다른 말을 덧붙/, /Ready.*Active/] };
  const NOT = { en: [/Gemini stays the same: Neon with Task on, not Chat, and not Agent/, /regular GPT doesn’t replace the Dots assistant/], de: [/Bei Gemini bleibt alles gleich: Neon mit eingeschaltetem Task, nicht Chat und nicht Agent/, /Normales GPT ersetzt den Dots-Assistenten nicht/], ko: [/Gemini는 그대로입니다. Neon을 선택하고 Task를 켜세요. Chat이나 사이드바의 Agent는 안 됩니다/, /일반 GPT로 Dots 어시스턴트를 대신할 수 없습니다/] };
  const COUNT = { en: /\/shoppingresearch.*(doesn’t count|not the command)|not the command \/shoppingresearch/, de: /\/shoppingresearch.*zählt nicht|nicht den Befehl \/shoppingresearch/, ko: /\/shoppingresearch.*세지 않습니다/ };
  /* The old rule: no Shopping Research, no task. */
  const OLD = { en: /ordinary GPT chat|don’t need to choose (Astra|a model)(?! when Shopping Research is on\. That’s the older rule)|Neon, Task(,| or) Shopping Research|6 messages instead of 5|@shopping research|visibly active|can’t do this type of task/i, de: /normaler GPT-Chat|normalen GPT-Chat|nicht Astra oder ein anderes|(musst du kein Modell|Modell musst du nicht) wählen|Neon, Task(,| oder) Shopping Research|6 statt 5 Nachrichten|@shopping research|sichtbar aktiv|diese Art von Aufgabe/i, ko: /일반 GPT 대화는 인정되지 않|(있으면|칩이 있으면) 모델을 고르지 않아도|모델은 고르지 않아도|일반 GPT 대화를 쓰지|Astra나 다른 모델을 고를 필요는|Neon, Task, Shopping Research|5개가 아니라 6개|@shopping research|이런 작업을 할 수 없/i };
  for (const label of [YES, NO]) assert.ok(MOCKS.includes(label), `drawing: ${label}`);
  for (const l of LANGS) {
    const P = lang[l].pages, T = lang[l].task.steps, F = (id) => lang[l].faq.entries.find((e) => e.id === id), whole = bare(texts(P.gpt).map((x) => x[1]).join(' ')), G = lang[l].guidelines.html, step = (n) => n + G.split(`<h3>${n}`)[1].split('<h3')[0];
    for (const [where, t] of [['page', whole], ['self-help', bare(F('shopping-fails').html)], ['guidelines', bare(step('Try GPT') + step('GPT Run Mode'))]]) for (const r of FULL[l]) assert.match(t, r, `${l} ${where}`);
    for (const r of [...SETUP[l], ...NOT[l]]) assert.match(whole, r, l); assert.equal(P.gpt.blocks.find((b) => b.id === 'steps').items.length, 8); assert.deepEqual(P.gpt.blocks.find((b) => b.id === 'watch').clips, site.guides.filter((x) => /^gpt/.test(x)));
    for (const [where, t] of [['self-help', F('run-mode').html], ['guidelines', step('GPT Run Mode')]]) for (const label of [YES, NO]) assert.ok(t.includes(label), `${l} ${where}: ${label}`); assert.ok(F('shopping-fails').html.includes(NO) && !F('shopping-fails').html.includes(YES), l);
    /* Only tasks with two models have it. */
    for (const k of ['setup', 'gpt', 'mode']) assert.equal(lang[l].task.three.includes(k), false, k); for (const k of ['evidence', 'identity', 'scenario']) { assert.ok(T[k].two, `${l} ${k}`); const both = { ...T[k], two: undefined }; assert.ok(!/shoppingresearch|Run Mode|green chip|grüne(r|n) Chip|초록색 칩/i.test(JSON.stringify(both)), `${l} ${k}: not in tasks with three models`); }
    for (const [where, t] of [['picture', P.run.blocks[1].caption], ['helper', P.run.helper.nodes.count.help], ['step scenario', T.scenario.two.more[1]], ['how many', F('how-many').html], ['guidelines', G.split(' id="rules"')[1].split('<h2')[0]]]) assert.match(bare(t), COUNT[l], `${l} ${where}: the command doesn’t count`);
    const N = P['not-available'].blocks[0].items, W = P['wrong-setup'].blocks.find((b) => b.id === 'cases').rows;
    for (const [where, x] of [['step setup, links', T.setup.links], ['step GPT', T.gpt.do], ['step GPT, links', T.gpt.links], ['step run mode', T.mode.links], ['rules of a run', P.run.blocks.find((b) => b.id === 'rules').items[1]], ['helper', P.run.helper.nodes.rFirst.text], ['proof', P.proof.blocks.find((b) => b.id === 'show').rows[1]], ['list', points(l)[1].sub[3]], ['quick checks', P.checklist.blocks.find((b) => b.id === 'rest').items[4]], ['mistakes', P.mistakes.blocks[1].items], ['mode missing', N.find((x) => x.id === 'shopping')], ['wrong setup', W], ['glossary', P.glossary.items.filter((x) => /GPT_|GPT Run Mode|chip|Chip|칩|Astra|Instant/.test(x[0]))], ['updates', P.updates.items.filter((x) => /shoppingresearch/.test(x.d))], ['videos', P.videos.guides], ['videos, note', P.videos.walk.note], ['clip', lang[l].clips.link.note], ['guidelines, reviews', reviews(l)], ['guidelines, page 2', step('Try GPT')], ['guidelines, run mode', step('GPT Run Mode')], ['guidelines, cases', G.split(' id="cases"')[1].split('<h2')[0]], ['guidelines, rules', G.split(' id="rules"')[1].split('<h2')[0]], ...['hello', 'same-chat', 'selection', 'evidence-type'].map((id) => [id, F(id).html]), ...['shopping-on', 'shopping-fails', 'shopping-real', 'shopping-form', 'astra', 'run-mode', 'command-counts'].map((id) => [id, F(id).links])]) assert.ok(to(x), `${l}: ${where} leads there`);
    assert.equal(P.glossary.items.filter((x) => /GPT_|GPT Run Mode|chip|Chip|칩/.test(x[0])).length, 3, l); assert.equal(T.mode.name, 'GPT Run Mode'); assert.equal(T.mode.picture.shot, 'two-mode'); assert.equal(P.gpt.blocks.find((b) => b.id === 'mode').mock, 'runmode');
    /* Without Neon there is no other model, and nobody buys it. New since 29 December: the backup account, then a QM finds a solution. */
    for (const [where, t] of [['page', N.find((x) => x.id === 'neon').steps.join(' ')], ['self-help', F('neon-missing').html], ['guidelines', step('Gemini Neon')]]) for (const r of { en: [/backup account/, /missing in both/i, /Don’t buy it/, /[Pp]ause the task/, /tell a QM/, /task ID/, /team finds a solution/], de: [/Ersatzkonto/, /fehlt in beiden/, /Kauf es nicht/, /Halt die Aufgabe an/, /sag es einem QM/, /Aufgaben-ID/, /Team findet eine Lösung/], ko: [/예비\(backup\)/, /두 계정에 모두 없나요/, /구매하지 (마세요|말고)/, /일시 정지/, /QM에게 알려/, /작업 ID/, /팀이 해결 방법을 찾아/] }[l]) assert.match(bare(t), r, `${l} ${where}: Neon`);
    const all = [...WORDS.flatMap((n) => texts(lang[l][n], `${l} ${n}`)), ...lang[l].faq.entries.map((e) => [`${l} faq ${e.id}`, e.html]), [`${l} guidelines`, G]]; assert.deepEqual(all.filter(([, t]) => OLD[l].test(t)).map(([p]) => p), [], l);
  }
  assert.ok(lang.en.faq.popular.includes('shopping-fails')); assert.ok(lang.en.faq.popular.includes('neon-missing'));
});
test('Astra 6.3, never Instant: the team’s rule of 29 December, marked as very important and said in full wherever GPT is set up', () => {
  const bare = (t) => said(t).replace(/[*`]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1'), G = (l, h) => lang[l].guidelines.html.split(`<h3>${h}`)[1].split('<h3')[0];
  /* The three steps of the team’s message, and what happens otherwise. */
  const FULL = {
    en: [/Astra 6\.3/, /latest approved/, /[Bb]efore (the command|you send \/shoppingresearch)/, /Instant/, /by itself/, /(check|look at) (the model|it|the name of the model) again|After the command/i, /selection screenshot/, /[Bb]efore (the|your) first prompt/, /clearly visible/, /sent back/, /even if Shopping Research is active|not even with the green chip/],
    de: [/Astra 6\.3/, /neueste erlaubte Modell/, /[Vv]or dem Befehl|bevor du \/shoppingresearch schickst/, /Instant/, /von selbst/, /[Pp]rüf (es )?(das Modell |danach |nach dem Befehl)?.*noch einmal|nach dem Befehl/i, /Screenshot der Auswahl/, /[Vv]or (dem|deinem) ersten Prompt/, /deutlich zu sehen/, /zurückkommen/, /auch wenn Shopping Research aktiv ist|auch nicht mit dem grünen Chip/],
    ko: [/Astra 6\.3/, /가장 최신/, /보내기 전에/, /Instant/, /저절로/, /다시 확인/, /선택 화면 스크린샷/, /첫 프롬프트를 보내기 전에/, /또렷하게/, /반려될 수 있습니다/, /Shopping Research가 켜져 있어도|초록색 칩이 있어도/]
  };
  /* What everyone read before, on the task’s own page too. Only the note about the older rule may still say it. */
  const OLD = { en: /(don’t|do not|no) need(s)? (to )?(a )?(choice of a model|choose a model)/, de: /kein Modell wählen musst|musst du kein Modell wählen|Modell musst du nicht wählen/, ko: /모델(을|은) 고르지 않아도/ }, OLDER = { en: /older rule|newer rule counts/, de: /ältere Regel|neuere Regel/, ko: /예전 규칙|새 규칙을 따르세요/ };
  for (const l of LANGS) {
    const P = lang[l].pages, T = lang[l].task.steps, F = (id) => lang[l].faq.entries.find((e) => e.id === id), B = P.gpt.blocks.find((b) => b.id === 'astra'), rule = listed(l).find((x) => x.id === 'astra'), first = reviews(l).split('<p>').find((x) => /Astra 6\.3/.test(x));
    for (const [where, t] of [['page', texts(B).map((x) => x[1]).join(' ')], ['self-help', F('astra').html + F('instant').html], ['guidelines', first]]) for (const r of FULL[l]) assert.match(bare(t), r, `${l} ${where}`);
    assert.equal(P.gpt.blocks[0], B, 'first on its page'); assert.ok(B.very && B.items.length === 3); assert.ok(T.gpt.note.very, l); assert.match(T.gpt.note.text, /Instant/, l); assert.match(bare(full(rule)), FULL[l][9], l);
    /* The team’s two screenshots: wrong first, then right, each with its reason. */
    const V = P.gpt.blocks.find((b) => b.kind === 'versus'); assert.deepEqual(V.items.map((x) => [x.tone, x.shot]), [['no', 'gpt-instant'], ['ok', 'gpt-astra']]); assert.match(V.items[0].t, /Instant/); assert.match(V.items[1].t, /Astra 6\.3/); for (const x of V.items) assert.ok(x.alt && x.d, l);
    /* How to choose it, click by click: the same three clicks on the page and in the step. */
    const M = P.gpt.blocks.find((b) => b.id === 'model'); assert.ok(M.play && M.mock === 'model' && T.gpt.picture[0].play && T.gpt.picture[0].mock === 'model'); assert.equal(M.marks.length, 3); assert.equal(T.gpt.picture[0].marks.length, 3); for (const x of [M, T.gpt.picture[0]]) assert.match(x.marks[2], /`GPT-6\.3 Astra`/);
    for (const [where, x] of [['step setup', T.setup.more], ['step GPT', T.gpt.links], ['step scenario', T.scenario.two.more], ['helper', P.run.helper.nodes.rFirst.text], ['proof', P.proof.blocks.find((b) => b.id === 'show').rows[1]], ['wrong model', P['wrong-setup'].blocks.find((b) => b.id === 'cases').rows], ['first task', P['first-task']], ['list', rule.link], ['updates', P.updates.items.filter((x) => x.date === '2026-12-29')[0]], ['self-help', F('instant').links], ['guidelines', first], ['videos', P.videos.walk.note.links], ['first walkthrough', P.videos.first.note.text]]) assert.ok(JSON.stringify(x).includes('gpt/astra'), `${l}: ${where} leads there`);
    const all = [...WORDS.flatMap((n) => texts(lang[l][n], `${l} ${n}`)), ...lang[l].faq.entries.map((e) => [`${l} faq ${e.id}`, e.html]), ...lang[l].guidelines.html.split('<li>').map((x) => [`${l} guidelines`, x])]; assert.deepEqual(all.filter(([, t]) => OLD[l].test(bare(t)) && !OLDER[l].test(t)).map(([p]) => p), [], l);
    assert.match(G(l, 'Try GPT'), OLDER[l], l);
  }
  assert.equal(lang.en.faq.popular[0], 'astra'); assert.deepEqual(PHOTOS, ['gpt-instant', 'gpt-astra']);
  /* The drawings show the same: wrong with Instant and right with Astra, the names of the models as GPT writes them. */
  const M = readFileSync(join(ROOT, 'src/mocks.js'), 'utf8'); for (const x of ["astra: '6.3 Astra <em>Medium</em>'", "instant: 'Instant'", "'GPT-6.3 Astra'", "['no', 'Active', 'instant'], ['ok', 'Ready', 'astra']"]) assert.ok(M.includes(x), x);
});
test('the pay rate: never visible, said in full where people take pictures and record, and one click away before they do', () => {
  const FULL = { en: [/never/i, /screenshot/, /recording/, /shared link/, /comment/, /post/, /call/, /[Cc]lose Outlier’s pages/, /[Cc]over it/, /ask a QM before you upload it/i], de: [/nie/i, /Screenshot/, /Aufnahme/, /Freigabelink/, /Kommentar/, /Beitrag/, /Call/, /Schließ die Seiten von Outlier/, /[Vv]erdeck/, /(fragst du|Frag) einen QM, bevor du sie hochlädst/], ko: [/절대/, /스크린샷/, /녹화/, /공유 링크/, /코멘트/, /게시글/, /통화/, /Outlier 페이지를 닫으세요/, /가리고/, /올리기 전에 QM에게 물어보세요/] };
  for (const l of LANGS) {
    const P = lang[l].pages, T = lang[l].task.steps, F = (id) => lang[l].faq.entries.find((e) => e.id === id), B = P.proof.blocks.find((b) => b.id === 'pay'), rule = listed(l).find((x) => x.id === 'pay'); assert.ok(B.very && B.items.length === 3, l);
    for (const [where, t] of [['page', texts(B).map((x) => x[1]).join(' ')], ['self-help', said(F('pay-rate').html)]]) for (const r of FULL[l]) assert.match(t, r, `${l} ${where}`);
    for (const [where, x] of [['step plan', T.plan.do], ['step screenshots', T.identity.do], ['record', P.record.blocks.find((b) => b.id === 'steps').items[0]], ['recorder', P.recorder.blocks], ['War Room', P['war-room']], ['QM team', P['qm-team']], ['get help', P.help], ['first task', P['first-task']], ['list', rule.link], ['nothing private', points(l)[7].text], ['updates', P.updates.items.filter((x) => x.date === '2026-12-29')[1]], ['glossary', P.glossary], ['self-help', F('pay-rate').links], ['guidelines', reviews(l)], ['guidelines, links', lang[l].guidelines.html.split('<h3>Conversation Links')[1].split('<h3')[0]]]) assert.ok(JSON.stringify(x).includes('proof/pay'), `${l}: ${where} leads there`);
    assert.match(P.community.blocks.find((b) => b.tone === 'warn').text, { en: /pay rate/, de: /Stundensatz/, ko: /시급/ }[l]); assert.match(F('hide').html, { en: /pay rate/, de: /Stundensatz/, ko: /시급/ }[l]);
  }
  assert.equal(lang.en.faq.popular[1], 'pay-rate'); assert.ok(site.guides.includes('pay-rate'));
  /* The drawing and the film never show an amount that could be real. */
  for (const f of ['src/mocks.js', 'scripts/film.mjs']) for (const m of readFileSync(join(ROOT, f), 'utf8').matchAll(/class="py-r">.*?<b>(.*?)<\/b>/g)) assert.equal(m[1], '00.00', f);
});
test('Chat to PDF: said in every language, only after the run, an extra and no proof, and one click away where the Share link is', () => {
  const SAY = { en: [/\*\*after\*\* your run, never while you record/, /You still need the full recording and both screenshots/, /doesn’t replace them/, /There is no AI in it/, /never post the PDF in a public thread/, /\*\*Redo\*\*/, /up to three times/, /in Chrome or Edge on a computer/], de: [/\*\*nach\*\* deinem Durchlauf, nie während der Aufnahme/, /vollständige Aufnahme und beide Screenshots/, /ersetzt sie nicht/, /Darin steckt keine KI/, /nie in einem öffentlichen Thread/, /\*\*Noch einmal\*\*/, /bis zu dreimal/, /in Chrome oder Edge am Computer/], ko: [/\*\*끝난 뒤에\*\* 하세요\. 녹화 중에는 절대 하지 마세요/, /전체 녹화와 스크린샷 두 장은 그대로 필요합니다/, /대신할 수 없습니다/, /AI가 없습니다/, /공개 스레드에 절대 올리지 마세요/, /\*\*다시 만들기\*\*/, /최대 세 번까지/, /컴퓨터의 Chrome이나 Edge에서/] };
  for (const l of LANGS) {
    const P = lang[l].pages, p = P['chat-pdf'], all1 = texts(p.blocks).map((x) => x[1]).join(' '); for (const r of SAY[l]) assert.match(all1, r, l); for (const n of ['`TASK_ID_GPT.pdf`', '`TASK_ID_GEMINI.pdf`']) assert.ok(all1.includes(n), `${l}: ${n}`);
    assert.equal(p.blocks.find((b) => b.id === 'extra').links[0].route, 'proof'); assert.deepEqual(p.blocks.filter((b) => b.kind === 'pdf').map((b) => b.act), ['get', 'open']); assert.equal(p.blocks.find((b) => b.id === 'what').heads.length, 2);
    const f = lang[l].faq.entries.find((e) => e.id === 'chat-pdf'); assert.deepEqual(f.links, ['chat-pdf', 'proof/not-proof']); assert.match(f.html, { en: /doesn’t replace your recording or your screenshots/, de: /ersetzt weder deine Aufnahme noch deine Screenshots/, ko: /녹화나 스크린샷을 대신할 수 없습니다/ }[l]);
    const k = P.proof.blocks.findIndex((b) => b.id === 'pdf'); assert.equal(P.proof.blocks[k].links[0].route, 'chat-pdf'); assert.ok(k > P.proof.blocks.findIndex((b) => b.id === 'where') && k < P.proof.blocks.findIndex((b) => b.id === 'not-proof'), 'beside the Share link'); assert.match(P.proof.blocks[k].text, { en: /still need your recording and both screenshots/, de: /Aufnahme und beide Screenshots brauchst du trotzdem/, ko: /녹화와 스크린샷 두 장은 그대로 필요합니다/ }[l]);
    assert.ok(P.updates.items.some((x) => x.d.includes('](chat-pdf)')), l); assert.ok(P.home.hero.pdf.length > 8);
    const know = p.blocks.find((b) => b.id === 'know').items, says = (id) => know.find((x) => x.id === id).a; for (const [id, r] of Object.entries({ signed: { en: /with and without signing in/, de: /mit und ohne Anmeldung/, ko: /로그인해도, 하지 않아도/ }, tab: { en: /the copy waits/, de: /wartet die Kopie/, ko: /복사가 기다렸다가/ }, update: { en: /doesn’t update itself/, de: /aktualisiert sich nicht von selbst/, ko: /스스로 업데이트되지 않습니다/ } })) assert.match(says(id), r[l], `${l} ${id}`);
    const w = lang[l].faq.entries.find((e) => e.id === 'chat-pdf-wrong'); assert.deepEqual(w.links, ['chat-pdf/know', 'war-room']); for (const x of [{ en: /doesn’t update itself/, de: /aktualisiert sich nicht von selbst/, ko: /스스로 업데이트되지 않습니다/ }, { en: /Chrome is translating/, de: /Chrome die Seite übersetzt/, ko: /Chrome이 페이지를 번역/ }]) assert.match(w.html, x[l], l);
  }
});
test('Chat to PDF: the program is in the page once, whole, and asks no other site for anything', async () => {
  const { CODE, MARK, demo } = await import('../chat-to-pdf/kit.mjs'), K = site.pdf; assert.equal(K.code, CODE); assert.ok(CODE.length > 40000 && CODE.includes('ChatPDFPanel') && CODE.includes('moveBefore')); assert.ok(MARK.startsWith('javascript:') && !/[\s"#]/.test(MARK) && MARK.length < 120000); assert.equal(decodeURIComponent(MARK.slice(11)), `(()=>{${CODE}})()`);
  for (const n of ['gpt', 'gemini']) { assert.equal(K.demo[n].split('%CODE%').length, 2); assert.equal(K.demo[n].replace('%CODE%', () => CODE.replace(/<\/script/gi, '<\\/script')), demo(n)); assert.deepEqual([...new Set((K.demo[n].match(/https?:\/\/[\w.-]+/g) || []))].filter((u) => !/w3\.org|\.example$/.test(u)), [], n); }
  for (const u of new Set(CODE.match(/https?:\/\/[\w.-]+/g) || [])) assert.match(u, /w3\.org/, u); assert.ok(!/\b(sendBeacon|XMLHttpRequest|WebSocket)\b/.test(CODE)); assert.equal((CODE.match(/\bfetch\(/g) || []).length, 2, 'it only reads the photos that are on the page, and the chat’s own data'); assert.equal((CODE.match(/fetch\(`\/backend-api\/share\/\$\{/g) || []).length, 1, 'the data comes from the page’s own site');
  for (const v of ['web', 'claude', 'file']) assert.equal(page(v, all).split(JSON.stringify(CODE.slice(0, 200)).slice(1, -1)).length, 2, v);
  /* The button is only hidden on phones and tablets. A computer without a mouse has nothing to hover with either, but still has a bookmarks bar. */
  assert.match(readFileSync(join(ROOT, 'src/styles.css'), 'utf8'), /@media \(hover: none\) and \(pointer: coarse\) \{ \.pdf-get \{/);
});
test('Screen recorder: said in every language, with every check, the limit of five, both screenshots, and one click away where the agents are opened and recorded', () => {
  const SAY = {
    en: [/\*\*The initial prompt is number 1\.\*\* After it, up to four more are allowed\. Reminders count, too/, /Your task allows fewer than five/, /isn’t exactly the initial prompt\? Then it isn’t sent/, /You still need both screenshots/, /blue frame around the tab/, /There’s no AI in it, and it never types, clicks or sends anything for you/, /Any screen recorder is fine/, /never post the video in a public thread/, /in Chrome or Edge on a computer/, /The chat is empty/, /only if they don’t share a Google account/],
    de: [/\*\*Der erste Prompt ist die Nummer 1\.\*\* Danach sind noch bis zu vier erlaubt\. Auch Erinnerungen zählen/, /Deine Aufgabe erlaubt weniger als fünf/, /nicht genau der erste Prompt\? Dann wird sie nicht gesendet/, /Du brauchst trotzdem beide Screenshots/, /blauen Rahmen um den Tab/, /Darin steckt keine KI, und es tippt, klickt und sendet nie etwas für dich/, /Jedes Aufnahmeprogramm ist in Ordnung/, /nie in einem öffentlichen Thread/, /in Chrome oder Edge am Computer/, /Der Chat ist leer/, /nur, wenn sie sich kein Google-Konto teilen/],
    ko: [/\*\*첫 프롬프트가 1번입니다\.\*\* 그다음 네 개까지 더 보낼 수 있습니다\. 재촉 메시지도 셉니다/, /다섯 개보다 적게 허용하나요/, /첫 프롬프트와 똑같지 않나요\? 그러면 보내지 않고/, /스크린샷 두 장은 그대로 필요합니다/, /파란 테두리/, /AI가 없으며, 대신 입력하거나 누르거나 보내는 일도 절대 없습니다/, /어떤 녹화 프로그램이든 괜찮습니다/, /공개 스레드에 절대 올리지 마세요/, /컴퓨터의 Chrome이나 Edge에서/, /대화가 비어 있음/, /같은 Google 계정을 함께 쓰지 않을 때만/]
  };
  for (const l of LANGS) {
    const P = lang[l].pages, p = P.recorder, all1 = texts(p.blocks).map((x) => x[1]).join(' '), F = (id) => lang[l].faq.entries.find((e) => e.id === id), J = JSON.stringify; for (const r of SAY[l]) assert.match(all1, r, l);
    assert.deepEqual(p.blocks.find((b) => b.id === 'files').rows.map((r) => r[1]), ['`TASK_ID_GEMINI_AGENT.mp4`', '`TASK_ID_DOTS.mp4`', '`TASK_ID_MUSE.mp4`'], l); assert.equal(p.blocks.find((b) => b.id === 'upload').links[0].route, 'proof'); assert.equal(p.blocks.find((b) => b.id === 'checks').do.length, 4); for (const to of ['reset', 'proof/show', 'proof/pay', 'accounts/clean', 'splitter', 'war-room']) assert.ok(all1.includes(`](${to})`), `${l}: ${to}`);
    /* The way there: from the page about recording, the step where the agents are opened, the reset, the helper, the news and the self-help. */
    assert.equal(P.record.blocks[0].links[0].route, 'recorder'); for (const [where, x] of [['step agent', lang[l].task.steps.agent.links], ['reset', P.reset.blocks.find((b) => b.id === 'after').items[0]], ['helper', P.run.helper.nodes.rFirst.text], ['updates', P.updates.items[0]], ['self-help', F('recorder').links], ['what must be in it', F('recording-what').links]]) assert.match(J(x), /recorder/, `${l}: ${where}`); assert.ok(P.home.hero.rec.length > 8);
    assert.deepEqual(F('recorder-wrong').links, ['recorder/know', 'war-room']);
  }
});
test('Screen recorder: the program is in the page once, whole, talks to nobody, and its words are the same in the hub', async () => {
  const { CODE, MARK, PRACTICE } = await import('../recorder/kit.mjs'), K = site.rec; assert.equal(K.code, CODE); assert.equal(K.practice, PRACTICE); assert.ok(CODE.includes('RunRecorder') && CODE.includes('requestWindow')); assert.ok(MARK.startsWith('javascript:') && !/[\s"#]/.test(MARK) && MARK.length < 120000, String(MARK.length)); assert.equal(decodeURIComponent(MARK.slice(11)), `(()=>{${CODE}})()`);
  for (const x of [CODE, PRACTICE]) { assert.ok(!/\b(fetch|sendBeacon|XMLHttpRequest|WebSocket|EventSource|importScripts)\b/.test(x), 'nothing is sent'); assert.deepEqual([...new Set(x.match(/https?:\/\/[\w.-]+/g) || [])].filter((u) => !/w3\.org/.test(u)), []); } assert.ok(!/<!--/.test(PRACTICE));
  for (const v of ['web', 'claude', 'file']) assert.equal(page(v, all).split(JSON.stringify(CODE.slice(0, 200)).slice(1, -1)).length, 2, v);
  /* What the hub quotes from the recorder's windows really stands there. */
  const src = readFileSync(join(ROOT, 'recorder/src/panel.js'), 'utf8'), W = (0, eval)('(' + src.split('const WORDS = ')[1].split('\n  };')[0] + '\n  })'), QUOTE = { en: { start: 'Start recording', stop: 'Stop', count: 'Fix the count', goOn: 'Go on', saveIt: 'Save it' }, de: { start: 'Aufnahme starten', stop: 'Stopp', count: 'Zahl ändern', goOn: 'Weitermachen', saveIt: 'Speichern' }, ko: { start: '녹화 시작', stop: '중지', count: '숫자 고치기', goOn: '이어서 녹화', saveIt: '저장' } };
  for (const l of LANGS) { const t = texts(lang[l].pages.recorder.blocks).map((x) => x[1]).join(' '), f = lang[l].faq.entries.filter((e) => /^recorder/.test(e.id)).map((e) => e.html).join(' '); assert.deepEqual(Object.keys(W[l]), Object.keys(W.en), l); for (const [k, q] of Object.entries(QUOTE[l])) { assert.equal(W[l][k], q, `${l} ${k}`); assert.ok(t.includes(`**${q}**`), `${l}: ${q}`); if (k !== 'saveIt') assert.ok(f.includes(q), `${l}, self-help: ${q}`); } assert.equal(W[l].title, lang[l].pages.recorder.title, l); assert.ok(t.includes(W[l].turn.replace('{n}', '2').replace('{m}', '5')), l); }
});
test('in the task: pausing, the time that is left and the task ID, with nothing made up about skipping', () => {
  const SAYS = { en: [/Time Spent/, /up to 3 hours/, /deadline moves with it/, /Resume Task/, /Entire Screen/, /task time runs again/, /direct message/, /Never.*public thread/], de: [/Time Spent/, /bis zu 3 Stunden/, /Frist verschiebt sich mit/, /Resume Task/, /Entire Screen/, /Aufgabenzeit läuft wieder/, /Direktnachricht/, /Nie.*öffentlichen Beitrag/], ko: [/Time Spent/, /최대 3시간/, /마감 시간도 그만큼 늦춰집니다/, /Resume Task/, /Entire Screen/, /작업 시간은 다시 흐릅니다/, /개인 메시지/, /공개 글에는.*절대/] };
  for (const l of LANGS) {
    const P = lang[l].pages, t = texts(P['in-task']).map((x) => x[1]).join(' ').replace(/[*`]/g, ''), F = (id) => lang[l].faq.entries.find((e) => e.id === id); for (const r of SAYS[l]) assert.match(t, r, l);
    for (const [where, x] of [['question', P.questions.blocks[0].items.find((q) => q.id === 'pause')], ['self-help', F('pause')]]) { const y = JSON.stringify(x); assert.match(y, SAYS[l][1], `${l} ${where}`); assert.ok(y.includes('in-task'), `${l} ${where} leads there`); }
    for (const [where, x] of [['QM team', P['qm-team']], ['question', P.questions], ['self-help', F('task-id').links], ['updates', P.updates]]) assert.ok(JSON.stringify(x).includes('in-task'), `${l}: ${where} leads there`);
    for (const m of [P.help.blocks.find((b) => b.id === 'message'), P['not-available'].blocks.find((b) => b.id === 'message')]) assert.match(m.text, { en: /^Task ID:/, de: /^Aufgaben-ID:/, ko: /^작업 ID:/ }[l]);
  }
});
test('the guide clips are drawn, without sound, and show nothing real', () => {
  const S = readFileSync(join(ROOT, 'scripts/guides.mjs'), 'utf8'), E = readFileSync(join(ROOT, 'scripts/film.mjs'), 'utf8'); assert.match(S, /'-an'/); assert.match(S, /'-map_metadata', '-1'/); assert.doesNotMatch(S, /WALKTHROUGH/);
  for (const g of CUTS.GUIDES) for (const p of g.parts) { assert.equal(typeof p[0], 'number', g.id); assert.ok(E.includes(`'${p[1]}':`) || E.includes(` ${p[1]}:`), `${g.id}: the scene ${p[1]}`); assert.equal(p.length, 5, g.id); for (const t of p.slice(2)) assert.ok(t.length > 8 && t.length <= 132, `${g.id}: ${t}`); }
  /* The one about the model has the team’s three steps in their order: Astra, the command, the check, then the screenshot. */
  assert.deepEqual(CUTS.GUIDES[0].parts.map((p) => p[1]), ['new', 'pick', 'command', 'instant', 'again', 'shot', 'versus']); assert.equal(CUTS.GUIDES[0].id, 'gpt-astra');
});
test('the second walkthrough: every page of a task with two models in its order, each clip with its pages in the hub, and nothing private in it', () => {
  const S = readFileSync(join(ROOT, 'scripts/walk.mjs'), 'utf8'), E = readFileSync(join(ROOT, 'scripts/film.mjs'), 'utf8'); assert.match(S, /'-map_metadata', '-1'/);
  for (const c of WALK) {
    assert.ok(c.go.length >= 1 && c.go.length <= 3, c.id); for (const l of LANGS) assert.ok(lang[l].clips[c.id].at, `${l} ${c.id}`);
    for (const p of c.parts) {
      const [k, n] = p[1].split(':'); if (k === 'page') assert.ok(PAGES[n], `${c.id}: ${p[1]}`); else if (k === 'hub') assert.ok(HUB[n], `${c.id}: ${p[1]}`); else assert.ok(E.includes(`'${k}':`) || E.includes(` ${k}:`), `${c.id}: the scene ${k}`);
      /* Not said in the clips: the wrong rule about drivers. */
      for (const [a, b] of Array.isArray(p[0][0]) ? p[0] : [p[0]]) assert.ok(b > a && !(a < 1122 && b > 1108), `${c.id} at ${a}`); for (const t of p.slice(2, 5)) assert.ok(t.trim(), c.id);
    }
  }
  /* The recording shows real logins, a real scenario, real chats, names and other windows. No picture comes from there; the drawings stand in. */
  const REAL = [[122, 172], [254, 312], [362, 522], [545, 936], [955, 1040]], JOURNEY = [180, 201];
  for (const [n, v] of [...Object.entries(PAGES), ...Object.entries(WALK_STILLS)]) {
    assert.ok(!REAL.some(([a, b]) => v.at > a && v.at < b), `${n}: second ${v.at}`); const [x, y, w] = v.box, h = v.box[3] || w / 1.81; assert.ok(x >= 140 && x + w <= 1348 && y >= 72 && y + h <= 736, `${n}: only the page itself, without the browser around it`);
    if (JOURNEY.includes(v.at)) assert.ok((v.covers || []).some(([a, b, c]) => c >= 90 && a <= 304), `${n}: the number of the scenario is covered`);
    /* The task page’s older sentence about the model is covered by the new rule. */
    if ([10, 50, 356, 943].includes(v.at)) assert.ok(v.covers.some((c) => /Astra 6\.3/.test(c[4])), `${n}: the new rule`);
  }
  const O = lang.en.task.two; assert.equal(O.length, 12); assert.deepEqual(O.map((k) => { const s = lang.en.task.steps[k]; return (s.two && s.two.set && s.two.set.name) || s.name; }), ['Gemini Neon + TASK / GPT Setup — Required', 'Try GPT Shopping Research Before Starting', 'Task vs. GPT_ShoppingResearch — Rater Instructions', 'Demo Account Login', 'Conversation Links and Screen Recordings', 'Assigned Scenario', 'File Safety Acknowledgment', 'Model Identity Verification', 'Conversation Evidence', 'GPT Run Mode', 'Comparative Ratings', 'All steps complete']);
  const total = site.clipOrder.reduce((n, id) => n + site.clips[id].seconds, 0) / 60; assert.ok(Math.abs(total - 8) < 0.35, `${total.toFixed(1)} minutes`); assert.equal(site.clipOrder.length, 15);
  for (const [l, r] of Object.entries({ en: /Fifteen short clips, eight minutes/, de: /Fünfzehn kurze Clips, zusammen acht Minuten/, ko: /영상 열다섯 개, 모두 합쳐 8분/ })) assert.match(lang[l].pages.start.items[0].d, r);
});
test('the walkthrough’s other model is only for the demo: said on the page and under each of its clips', () => {
  const DEMO = { en: /[Oo]nly for th(e|is) demo/, de: /[Nn]ur für (die|diese) Demo/, ko: /시연/ }, NEVER = { en: /never/, de: /nie/, ko: /대신할 수 없습니다|뜻이 아닙니다/ };
  for (const l of LANGS) for (const [where, t] of [['videos', lang[l].pages.videos.first.note.text], ['setup', lang[l].clips.setup.note], ['selection', lang[l].clips.selection.note]]) for (const r of [DEMO[l], NEVER[l], /Neon/, ...(where === 'videos' ? [/gpt\/astra/] : [TEAM[l]])]) assert.match(t, r, `${l} ${where}`);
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
test('the feedback option is gone: no button, no page, no form, and the hub sends nothing anywhere', () => {
  const code = [...readdirSync(join(ROOT, 'src')).map((f) => 'src/' + f), 'content/site.json', 'scripts/build.mjs', 'README.md', 'package.json'].map((f) => [f, readFileSync(join(ROOT, f), 'utf8')]);
  for (const [f, s] of code) { assert.doesNotMatch(s, /docs\.google\.com\/forms|entry\.\d{4,}|formResponse|sendFeedback|data-fb\b|data-hf\b/, f); if (f.startsWith('src/')) assert.doesNotMatch(s, /\bfetch\(|sendBeacon|XMLHttpRequest|WebSocket|EventSource/, f); }
  assert.equal(site.feedback, undefined); assert.ok(!site.sections.some((x) => x.pages.includes('feedback'))); for (const l of LANGS) { assert.equal(lang[l].pages.feedback, undefined); assert.equal(lang[l].ui.helpful, undefined); }
  for (const v of ['web', 'file', 'claude']) assert.doesNotMatch(page(v, all), /docs\.google\.com\/forms|formResponse/, v); assert.equal(existsSync(join(ROOT, 'support')), false);
  for (const id of [...site.sections.map((x) => x.id), ...site.sections.flatMap((x) => x.pages)]) assert.match(id, /^[a-z0-9][a-z0-9-]{0,59}$/);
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
  /* The first walkthrough stays out: together they would be too much to send around. */
  const old = (f) => site.first.some((id) => f.endsWith(`/${id}.mp4`) || f.endsWith(`posters/${id}.webp`)); for (const f of all.media) if (old(f)) assert.ok(!html.includes(f), `${f} is left out`); else if (f.endsWith('.mp4')) assert.ok(html.includes(`data-file="${f}"`), f); else assert.ok(!html.includes(`"${f}"`), `${f} is still a link`);
  assert.ok(html.length < 24e6, `${(html.length / 1e6).toFixed(1)} MB is a lot to send around`);
});
