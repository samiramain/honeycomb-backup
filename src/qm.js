/* Honeycomb Hub · the QM team on screen: who is available now, and everyone's hours on the visitor's own clock. Who and when
   stands in content/site.json → qms, the words in content/<lang>/pages.mjs → qm-team → w, the calculation in src/hours.js. The
   time zone comes from the device; another one can be chosen, and the choice stays. It never leaves the browser. */
(function (root) {
  'use strict';
  const HC = root.HC, esc = HC.esc, I = HC.icon, doc = root.document, S = HC.state, H = HC.hours, Q = HC.site.qms;
  const w = (k, v) => HC.fmt(HC.D.pages['qm-team'].w[k], v), we = (k, v) => esc(w(k, v));
  const say = (o) => new Intl.DateTimeFormat({ en: 'en-US', de: 'de-DE', ko: 'ko-KR' }[HC.lang], Object.assign({ timeZone: 'UTC' }, o));

  const device = () => { let z = ''; try { z = new Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { z = ''; } return H.valid(z) ? z : Q.zone; };
  const zone = () => (H.valid(S.pref.zone) ? S.pref.zone : device());
  /* Browsers still use some old names of cities. */
  const TODAY = { Calcutta: 'Kolkata', Katmandu: 'Kathmandu', Saigon: 'Ho Chi Minh City', Rangoon: 'Yangon', Kiev: 'Kyiv', Faeroe: 'Faroe Islands', Godthab: 'Nuuk', Asmera: 'Asmara' }, today = (s) => TODAY[s] || s.replace(/_/g, ' ');
  const city = (z) => today(z.split('/').pop());
  const zones = () => { try { return Intl.supportedValuesOf('timeZone'); } catch (e) { return []; } };

  /* 14:00 or 2:00 PM: in German always 14:00, otherwise the way this device writes the time. */
  const half = () => HC.lang !== 'de' && !!new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hour12;
  const time = (min) => say({ hour: 'numeric', minute: '2-digit', hourCycle: half() ? 'h12' : 'h23' }).format(new Date((min % 1440) * 60000)).replace(/\s/g, '\u00a0');
  const weekday = (wd, long) => say({ weekday: long ? 'long' : 'short' }).format(new Date(Date.UTC(2023, 0, 1 + wd))); /* 1 January 2023 was a Sunday */
  /* today at 14:00, tomorrow at 04:00, Monday at 14:00 */
  const when = (t, z, now) => { const n = (x) => Date.UTC(x.y, x.mo - 1, x.d) / 864e5, a = H.wall(z, t), k = n(a) - n(H.wall(z, now)); return w(k === 0 ? 'today' : k === 1 ? 'tomorrow' : 'day', { t: time(a.min), d: weekday(a.wd, true) }); };

  /* Available first (who stays longest on top), then by the next shift; hours that aren't posted yet come last. */
  const team = (z, now) => Q.team.map((q) => Object.assign({ there: H.there(q.hours, Q.zone, z, now) }, q, H.status(q.hours, Q.zone, now, q.holidays === false ? Q.days : [])))
    .sort((a, b) => !!b.on - !!a.on || (a.on && b.on ? b.on.b - a.on.b : (a.next ? a.next.a : Infinity) - (b.next ? b.next.a : Infinity)) || 0);
  const name = (q) => HC.ext(Q.profiles + q.name, `@${esc(q.name)}`);
  const until = (q, z) => w('until', { t: time(H.wall(z, q.on.b).min) });

  const count = (l, z, now) => {
    const on = l.filter((q) => q.on), nx = l.filter((q) => q.next).sort((a, b) => a.next.a - b.next.a)[0];
    return on.length ? `<p class="qm-c on"><i class="dot"></i><b>${on.length === 1 ? we('one') : we('many', { n: on.length })}</b></p>` : `<p class="qm-c"><i class="dot"></i><b>${we('none')}</b></p>${nx ? `<p class="qm-x">${esc(w('next', { q: '\u0000', t: when(nx.next.a, z, now) })).replace('\u0000', name(nx))}</p>` : ''}`;
  };
  /* The day as a bar from midnight to midnight; a shift over midnight makes two pieces. */
  const bar = (q) => `<div class="qm-b" aria-hidden="true">${q.there.map((x, i) => { const e = x.to || 1440; return (e > x.from ? [[x.from, e]] : [[x.from, 1440], [0, e]]).map(([a, b]) => `<i${q.on && q.on.i === i ? ' class="now"' : ''} style="left:${(a / 14.4).toFixed(2)}%;width:${((b - a) / 14.4).toFixed(2)}%"></i>`).join(''); }).join('')}</div>`;
  const row = (q, z, now) => `<li class="qm${q.on ? ' on' : q.next ? '' : ' open'}"><p class="qm-w">${name(q)}<span class="qm-s">${q.on ? `<i class="dot"></i>${we('now')}, ${esc(until(q, z))}` : q.next ? we('starts', { t: when(q.next.a, z, now) }) : we('open')}</span></p>${bar(q)}
    <p class="qm-h">${q.there.map((x) => `<span><b>${we(x.over ? 'rangeOver' : 'range', { a: time(x.from), b: time(x.to) })}</b> <span class="nb">${we('days', { a: weekday(x.first), b: weekday(x.last) })}</span></span>`).join('')}${q.holidays === false ? `<small>${we('holidays')}</small>` : ''}</p></li>`;
  const axis = () => [0, 6, 12, 18, 24].map((h) => `<span>${half() ? esc(say({ hour: 'numeric', hourCycle: 'h12' }).format(new Date(h * 36e5))) : h}</span>`).join('');
  const choice = () => {
    const mine = S.pref.zone && H.valid(S.pref.zone) ? S.pref.zone : '', groups = {};
    zones().forEach((z) => { const [g, ...rest] = z.split('/'); if (rest.length) (groups[g] = groups[g] || []).push([z, rest.map(today).join(' / ')]); });
    const opt = (v, t) => `<option value="${esc(v)}"${v === mine ? ' selected' : ''}>${esc(t)}</option>`;
    return `<label class="qm-z"><span>${I('globe', 18)} ${we('label')}</span><select>${opt('', w('mine', { z: city(device()) }))}${opt(Q.zone, w('posted'))}${Object.keys(groups).map((g) => `<optgroup label="${esc(g)}">${groups[g].filter(([z]) => z !== Q.zone).sort((a, b) => a[1].localeCompare(b[1])).map(([z, t]) => opt(z, t)).join('')}</optgroup>`).join('')}</select></label>`;
  };

  /* The holiday season: a small red note, for as long as content/site.json → season says. */
  HC.season = () => { const day = HC.today(), Y = HC.site.season; return day >= Y.from && day <= Y.to ? `<aside class="xmas" role="note"><i class="xm-l" aria-hidden="true"></i>${HC.art.santa()}<p><b>${we('seasonT')}</b> ${we('season')}</p></aside>` : ''; };

  HC.addBlock('qms', () => '<div class="qm-host" data-qm="all"></div>');
  HC.addBlock('qmnow', () => '<div class="qm-host" data-qm="now"></div>');
  /* Puts it on screen and keeps it right while the page is open: the clock moves on, people come and go. */
  HC.qmHours = (host) => {
    const all = host.getAttribute('data-qm') === 'all', was = {};
    host.innerHTML = HC.season() + (all ? `<div class="qm-top"><div class="qm-now"><div data-p="count" role="status"></div><p class="qm-k" data-p="clock"></p></div>${choice()}</div><div class="qm-ax" aria-hidden="true"><span></span><div data-p="axis"></div><span></span></div><ul class="qm-l" data-p="list"></ul><p class="muted qm-n">${we('note')}</p>`
      : `<div class="qm-now"><div data-p="count" role="status"></div><p class="qm-who" data-p="who"></p></div><p class="links"><a class="lk" href="#qm-team">${we('more')} ${I('arrow', 14)}</a></p>`);
    /* Only what changed is drawn again, and a link that has the focus keeps it. */
    const put = (k, html) => {
      const el = HC.$(`[data-p="${k}"]`, host); if (!el || was[k] === html) return; was[k] = html;
      const f = el.contains(doc.activeElement) ? doc.activeElement.getAttribute('href') : ''; el.innerHTML = html; el.hidden = !html;
      const again = f && HC.$$('a', el).filter((a) => a.getAttribute('href') === f)[0]; if (again) again.focus({ preventScroll: true });
    };
    const draw = () => {
      const now = Date.now(), z = zone(), l = team(z, now), t = H.wall(z, now);
      put('count', count(l, z, now)); host.style.setProperty('--now', `${(t.min / 14.4).toFixed(2)}%`);
      if (all) { put('clock', esc(w('clock', { t: `${weekday(t.wd, true)}, ${time(t.min)}` }))); put('axis', axis()); put('list', l.map((q) => row(q, z, now)).join('')); }
      else put('who', l.filter((q) => q.on).map((q) => `<span>${name(q)} <small>${esc(until(q, z))}</small></span>`).join(''));
    };
    const s = HC.$('select', host); if (s) s.addEventListener('change', () => { if (s.value) S.pref.zone = s.value; else delete S.pref.zone; HC.save(true); draw(); });
    draw(); const tick = () => { if (!host.isConnected) return; draw(); root.setTimeout(tick, 10000); }; root.setTimeout(tick, 10000);
  };
})(window);
