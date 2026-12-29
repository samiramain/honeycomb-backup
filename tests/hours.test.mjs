// The QM team's hours on other people's clocks: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
await import('../src/hours.js');
const H = globalThis.HC.hours, qms = JSON.parse(readFileSync(new URL('../content/site.json', import.meta.url), 'utf8')).qms;
const PT = qms.zone, of = (name) => qms.team.find((q) => q.name === name).hours, DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const hm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const say = (name, zone, when) => H.there(of(name), PT, zone, Date.parse(when)).map((x) => `${DAY[x.first]}-${DAY[x.last]} ${hm(x.from)}-${hm(x.to)}${x.over ? ' +1' : ''}`);
const on = (when) => qms.team.filter((q) => H.status(q.hours, PT, Date.parse(when)).on).map((q) => q.name);
const WINTER = '2026-12-24T20:00:00Z', SUMMER = '2027-07-14T20:00:00Z'; /* a Thursday and a Wednesday */

test('as posted: in Pacific time the hours are the team’s own', () => {
  assert.equal(PT, 'America/Los_Angeles');
  for (const when of [WINTER, SUMMER]) for (const q of qms.team) assert.deepEqual(say(q.name, PT, when), q.hours.map(([a, b]) => `Mon-Fri ${a}-${b}${b < a && b !== '00:00' ? ' +1' : ''}`), q.name);
});
test('Germany: nine hours later, and a late shift starts on the next day', () => {
  for (const when of [WINTER, SUMMER]) {
    assert.deepEqual(say('Andy.D-QM', 'Europe/Berlin', when), ['Mon-Fri 16:00-00:00']); assert.deepEqual(say('Huan_QM', 'Europe/Berlin', when), ['Mon-Fri 14:00-22:00']);
    assert.deepEqual(say('Davide_QMO_IT', 'Europe/Berlin', when), ['Tue-Sat 04:00-11:00']); assert.deepEqual(say('jake.ruiz', 'Europe/Berlin', when), ['Mon-Fri 17:00-20:00', 'Tue-Sat 05:00-08:00']);
  }
});
test('Korea: 17 hours later in winter, 16 in summer', () => {
  assert.deepEqual(say('Andy.D-QM', 'Asia/Seoul', WINTER), ['Tue-Sat 00:00-08:00']); assert.deepEqual(say('Andy.D-QM', 'Asia/Seoul', SUMMER), ['Mon-Fri 23:00-07:00 +1']);
  assert.deepEqual(say('Yash_Attri_QM', 'Asia/Seoul', WINTER), ['Mon-Fri 18:00-02:00 +1']); assert.deepEqual(say('Davide_QMO_IT', 'Asia/Seoul', WINTER), ['Tue-Sat 12:00-19:00']);
});
test('zones behind Pacific time, and zones with half hours', () => {
  assert.deepEqual(say('Yash_Attri_QM', 'Pacific/Honolulu', WINTER), ['Sun-Thu 23:00-07:00 +1']); assert.deepEqual(say('Huan_QM', 'Asia/Kolkata', WINTER), ['Mon-Fri 18:30-02:30 +1']);
});
test('the weeks in which only America has changed its clocks: eight hours to Germany', () => {
  assert.deepEqual(say('Huan_QM', 'Europe/Berlin', '2027-03-17T10:00:00Z'), ['Mon-Fri 13:00-21:00']); assert.deepEqual(say('Huan_QM', 'Europe/Berlin', '2027-03-30T10:00:00Z'), ['Mon-Fri 14:00-22:00']);
});
test('on shift now: by the minute, over midnight, and Friday’s late shift into Saturday', () => {
  assert.deepEqual(on('2026-12-24T12:59:59Z'), ['Yash_Attri_QM']); assert.deepEqual(on('2026-12-24T13:00:00Z'), ['Huan_QM', 'Yash_Attri_QM']); /* 5:00 AM on Thursday */
  assert.deepEqual(on('2026-12-24T20:00:00Z'), ['Andy.D-QM', 'gabriel.fonseca', 'Huan_QM', 'Jesus_O_QMO_AR_Coding']); /* noon */
  assert.deepEqual(on('2026-12-25T05:00:00Z'), ['Davide_QMO_IT', 'jake.ruiz']); /* 9 PM: two late shifts */
  assert.deepEqual(on('2026-12-26T09:59:00Z'), ['Davide_QMO_IT']); assert.deepEqual(on('2026-12-26T10:00:00Z'), []); /* Saturday, 2 AM: Friday's shift ends */
  assert.deepEqual(on('2026-12-26T20:00:00Z'), []); assert.deepEqual(on('2026-12-27T20:00:00Z'), []); /* the weekend */
  assert.deepEqual(on('2026-12-28T09:00:00Z'), ['Yash_Attri_QM']); /* Monday, 1 AM */
});
test('the next shift: later today, tomorrow, or after the weekend', () => {
  const next = (name, when) => new Date(H.status(of(name), PT, Date.parse(when)).next.a).toISOString();
  assert.equal(next('gabriel.fonseca', '2026-12-24T18:00:00Z'), '2026-12-24T20:00:00.000Z'); assert.equal(next('Huan_QM', '2026-12-24T22:00:00Z'), '2026-12-25T13:00:00.000Z');
  assert.equal(next('Huan_QM', '2026-12-26T00:00:00Z'), '2026-12-28T13:00:00.000Z'); assert.equal(next('jake.ruiz', '2026-12-24T17:00:00Z'), '2026-12-25T04:00:00.000Z'); /* the second block of the day */
});
test('days off: on a holiday nobody who takes it is on shift, and the next shift is after it', () => {
  const T = Date.parse('2026-12-25T11:00:00Z'); /* Friday, 25 December, 3 AM in Los Angeles */ assert.ok(H.status(of('Yash_Attri_QM'), PT, T).on); const s = H.status(of('Yash_Attri_QM'), PT, T, qms.days); assert.equal(s.on, null); assert.equal(new Date(s.next.a).toISOString(), '2026-12-28T09:00:00.000Z');
  assert.ok(H.status(of('Yash_Attri_QM'), PT, Date.parse('2026-12-24T11:00:00Z'), qms.days).on, 'the day before is a day like any other'); assert.equal(H.status(of('Andy.D-QM'), PT, Date.parse('2027-01-01T18:00:00Z'), qms.days).on, null);
  /* the holiday is counted where the team works: in Seoul it is already the 26th */ assert.equal(H.wall('Asia/Seoul', Date.parse('2026-12-25T20:00:00Z')).d, 26); assert.equal(H.status(of('Andy.D-QM'), PT, Date.parse('2026-12-25T20:00:00Z'), qms.days).on, null);
  /* 31 December and 1 January are a Thursday and a Friday: after Wednesday's shift the next one is on Monday */
  const NEXT = { 'Andy.D-QM': '2027-01-04T15:00:00.000Z', Yash_Attri_QM: '2027-01-04T09:00:00.000Z' };
  for (const name of Object.keys(NEXT)) for (const [day, there] of [['30', true], ['31', false]]) {
    const [from] = of(name)[0], start = H.at(PT, 2026, 12, +day, +from.slice(0, 2) * 60 + 60), s = H.status(of(name), PT, start, qms.days); /* an hour into the usual shift */
    assert.equal(!!s.on, there, `${name}, ${day} December`); assert.equal(new Date(s.next.a).toISOString(), NEXT[name], `${name} after ${day} December`);
  }
});
test('someone without hours is never on shift, and an unknown zone is noticed', () => {
  assert.deepEqual(H.status([], PT, Date.now()), { on: null, next: null }); assert.deepEqual(H.there([], PT, 'Europe/Berlin', Date.now()), []);
  for (const z of ['', undefined, 'Nowhere/Here']) assert.equal(H.valid(z), false); for (const z of ['Europe/Berlin', 'UTC', PT]) assert.equal(H.valid(z), true);
});
