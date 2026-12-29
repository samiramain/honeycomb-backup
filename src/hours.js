/* Honeycomb Hub · hours: the QM team's working hours on anyone's clock. The hours are posted in one time zone (content/site.json
   → qms.zone); the browser's own time zone data does the rest, summer time included. Nothing here touches the page, so the
   tests run the same code. Moments are milliseconds, times of day are minutes after midnight, weekdays are 0 (Sunday) to 6. */
(function (root) {
  'use strict';
  const HC = root.HC = root.HC || {}, WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], made = {};
  const clockOf = (zone) => made[zone] || (made[zone] = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', weekday: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }));
  const valid = (zone) => { try { return !!(zone && clockOf(zone)); } catch (e) { return false; } };
  /* What clock and calendar show in a zone at a moment. */
  const wall = (zone, t) => { const v = {}; clockOf(zone).formatToParts(new Date(t)).forEach((x) => { v[x.type] = x.value; }); return { y: +v.year, mo: +v.month, d: +v.day, wd: WD.indexOf(v.weekday), min: (+v.hour % 24) * 60 + +v.minute }; };
  /* The moment at which a zone's clock shows this date and time. */
  const at = (zone, y, mo, d, min) => { const want = Date.UTC(y, mo - 1, d, 0, min); let t = want; for (let i = 0; i < 3; i++) { const w = wall(zone, t); t += want - Date.UTC(w.y, w.mo - 1, w.d, 0, w.min); } return t; };
  const mins = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };

  /* Every shift from yesterday to a week ahead, in order. People work Monday to Friday, counted by the day a shift starts:
     Friday's late shift may end on Saturday. hours: [['19:00', '02:00'], …]; i: which of these blocks it is. off: days without
     a shift, as month and day: ['12-25', …] */
  const shifts = (hours, zone, now, off) => {
    const w = wall(zone, now), out = [];
    for (let k = -1; k <= 8; k++) {
      const day = new Date(Date.UTC(w.y, w.mo - 1, w.d + k)), wd = day.getUTCDay(); if (wd < 1 || wd > 5 || (off || []).indexOf(day.toISOString().slice(5, 10)) >= 0) continue;
      hours.forEach(([from, to], i) => { const a = at(zone, day.getUTCFullYear(), day.getUTCMonth() + 1, day.getUTCDate(), mins(from)); out.push({ i, a, b: a + (((mins(to) - mins(from) + 1440) % 1440) || 1440) * 60000 }); });
    }
    return out.sort((x, y) => x.a - y.a);
  };
  /* Who is there now, and when the next shift starts. */
  const status = (hours, zone, now, off) => { const l = shifts(hours, zone, now, off); return { on: l.filter((s) => now >= s.a && now < s.b)[0] || null, next: l.filter((s) => s.a > now)[0] || null }; };
  /* The same hours on another zone's clock. A shift may start on another day there: Monday evening in Los Angeles is Tuesday
     in Seoul. over: it ends on the day after it starts. */
  const there = (hours, zone, to, now) => hours.map((h) => {
    const s = shifts([h], zone, now).filter((x) => x.b > now)[0], a = wall(to, s.a), b = wall(to, s.b), move = (a.wd - wall(zone, s.a).wd + 7) % 7;
    return { first: (1 + move) % 7, last: (5 + move) % 7, from: a.min, to: b.min, over: a.wd !== b.wd && b.min > 0 };
  });
  HC.hours = { valid, wall, at, shifts, status, there };
})(typeof window === 'undefined' ? globalThis : window);
