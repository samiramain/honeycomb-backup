/* Honeycomb Hub · core: the content in the language on screen, small helpers, saved choices and icons. */
(function (root) {
  'use strict';
  const doc = root.document;
  const HC = root.HC = {};
  const ALL = JSON.parse(doc.getElementById('hub-data').textContent);
  HC.site = ALL.site;
  HC.variant = doc.documentElement.getAttribute('data-variant') || 'web';

  HC.$ = (s, el) => (el || doc).querySelector(s);
  HC.$$ = (s, el) => Array.from((el || doc).querySelectorAll(s));
  HC.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  HC.h = (html) => { const t = doc.createElement('template'); t.innerHTML = String(html).trim(); return t.content.firstElementChild; };
  HC.reduced = () => root.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- saved in this browser only: ticks, places, choices ---------- */
  const KEY = 'honeycomb-hub:v1';
  let S = {};
  try { S = JSON.parse(root.localStorage.getItem(KEY) || '{}') || {}; } catch (e) { S = {}; }
  S.chk = S.chk || {}; S.pos = S.pos || {}; S.pref = S.pref || {};
  HC.state = S;
  let t = 0;
  const write = () => { try { root.localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage blocked: keep going */ } };
  HC.save = (now) => { clearTimeout(t); if (now) write(); else t = setTimeout(write, 120); };
  root.addEventListener('pagehide', write); /* the last change counts too */
  HC.saves = (() => { try { root.localStorage.setItem(KEY + ':try', '1'); root.localStorage.removeItem(KEY + ':try'); return true; } catch (e) { return false; } })();

  /* ---------- the language ----------
     The link's own (?lang=de), then the one chosen before, then the browser's, then English. */
  HC.LANGS = [['en', 'EN', 'English'], ['de', 'DE', 'Deutsch'], ['ko', 'KR', '한국어']];
  const known = (l) => { const x = String(l || '').toLowerCase().slice(0, 2); const y = x === 'kr' ? 'ko' : x; return ALL.lang[y] ? y : ''; };
  const asked = known((/[?&]lang=([\w-]+)/.exec(root.location.search) || [])[1]);
  const fromBrowser = () => { for (const l of (root.navigator.languages || [root.navigator.language])) { const k = known(l); if (k) return k; } return ''; };
  if (asked) { S.pref.lang = asked; HC.save(true); }
  HC.lang = asked || known(S.pref.lang) || fromBrowser() || 'en';
  HC.setLang = (l) => { HC.lang = known(l) || 'en'; HC.D = ALL.lang[HC.lang]; doc.documentElement.lang = HC.lang; };
  HC.setLang(HC.lang);
  HC.EN = ALL.lang.en;

  /* Words of the interface: HC.t('faq.title'), with {n} filled in from the second argument. */
  HC.fmt = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (v && v[k] !== undefined ? v[k] : m));
  HC.t = (path, vars) => {
    const get = (o) => path.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
    let s = get(HC.D.ui); if (s === undefined) s = get(HC.EN.ui); if (s === undefined) s = path;
    return typeof s === 'string' ? HC.fmt(s, vars) : s;
  };
  HC.te = (path, vars) => HC.esc(HC.t(path, vars));
  HC.date = (iso, short) => { const d = new Date(iso + 'T12:00:00'); return isNaN(d) ? iso : d.toLocaleDateString({ en: 'en-GB', de: 'de-DE', ko: 'ko-KR' }[HC.lang], short ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' }); }; /* short: without the year */

  /* Today on the visitor's own calendar, as in content/site.json: 2027-01-03. */
  HC.today = () => { const n = new Date(); return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`; };

  /* Text may hold **bold**, `a label as the task writes it` and [a link](page) or [a link](page/section). */
  HC.rich = (s) => HC.esc(s)
    .replace(/`([^`]+)`/g, '<span class="ui">$1</span>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/\[([^\]]+)\]\(([\w/-]+)\)/g, '<a href="#$2">$1</a>');
  HC.plain = (s) => String(s == null ? '' : s).replace(/[`*]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');

  /* ---------- light or dark ----------
     The choice made here; without one, the device's (or the viewer's the page is shown in). */
  const mq = root.matchMedia('(prefers-color-scheme: dark)');
  HC.theme = () => { const x = doc.documentElement.getAttribute('data-theme'); return x === 'light' || x === 'dark' ? x : mq.matches ? 'dark' : 'light'; };
  HC.applyTheme = () => {
    if (S.pref.theme === 'light' || S.pref.theme === 'dark') doc.documentElement.setAttribute('data-theme', S.pref.theme);
    const m = doc.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', HC.theme() === 'dark' ? '#14110B' : '#FFFDF8');
  };
  HC.applyTheme();
  if (mq.addEventListener) mq.addEventListener('change', HC.applyTheme);

  /* A link from content/site.json. Without an address it shows as "link coming soon", never as a broken link. */
  /* The hub's own address, for links people copy: where it's open right now, or the one in site.json (a copy that was sent around has none). */
  HC.here = () => (HC.variant === 'web' && /^https?:$/.test(root.location.protocol) ? root.location.origin + root.location.pathname : HC.site.url || '');
  HC.link = (k) => { const l = HC.site.links[k]; return l && l.url ? l.url : ''; };
  HC.ext = (url, inner, cls) => `<a href="${HC.esc(url)}" target="_blank" rel="noopener noreferrer"${cls ? ` class="${cls}"` : ''}>${inner}<span class="sr-only"> ${HC.te('newTab')}</span></a>`;

  HC.copy = (text, btn) => {
    const done = (ok) => { if (!btn) return; const old = btn.innerHTML; btn.innerHTML = `${HC.icon(ok ? 'ok' : 'copy', 16)} ${HC.te(ok ? 'copied' : 'copyFail')}`; setTimeout(() => { btn.innerHTML = old; }, 1500); };
    const old = () => { const a = doc.createElement('textarea'); a.value = text; a.style.cssText = 'position:fixed;opacity:0'; doc.body.appendChild(a); a.select(); let ok = false; try { ok = doc.execCommand('copy'); } catch (e) { ok = false; } a.remove(); done(ok); };
    try { root.navigator.clipboard.writeText(text).then(() => done(true), old); } catch (e) { old(); }
  };

  const P = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
    rocket: '<path d="M5 15c-1.5 1.3-2 4-2 6 2 0 4.7-.5 6-2"/><path d="M9 15 15 9"/><path d="M14.5 4.5c2.6-1.4 5-1.6 6-1.5.1 1-.1 3.4-1.5 6l-6.5 6.5-4.5-4.5z"/><path d="M9 10.5 5.5 10l-2 2 4.5 1.5"/><path d="m13.5 15 .5 3.5-2 2L10.5 16"/>',
    task: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    check: '<path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M14 3v5h5"/><path d="m9 14.5 2 2 4.2-4.5"/>',
    tool: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4l-6 6a1.8 1.8 0 0 0 2.6 2.6l6-6a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.6-.5-.5-2.6z"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8 1c0 1.7-2.4 2.2-2.4 3.7"/><path d="M12 17.2h.01"/>',
    play: '<circle cx="12" cy="12" r="9"/><polygon points="10,8.5 16.5,12 10,15.5" fill="currentColor" stroke="none"/>',
    news: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>',
    record: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/>',
    camera: '<path d="M4 8h3l2-2.5h6L17 8h3a1 1 0 0 1 1 1v9.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="3.6"/>',
    ranking: '<rect x="9" y="4.5" width="6" height="16.5" rx="1.2"/><rect x="2.5" y="10" width="6.5" height="11" rx="1.2"/><rect x="15" y="13" width="6.5" height="8" rx="1.2"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/>',
    tags: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.6"/>',
    pen: '<path d="M4 20l1-4.5L16.5 4a2 2 0 0 1 2.9 0l.6.6a2 2 0 0 1 0 2.9L8.5 19z"/><path d="m14.5 6 3.5 3.5"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4.5"/><path d="M12 17.2h.01"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
    meet: '<rect x="2.5" y="6" width="13" height="12" rx="2"/><path d="m15.5 10.5 6-3.5v10l-6-3.5"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.4 3.2-5.5 6.5-5.5s5.9 2.1 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8"/><path d="M18 14.8c1.9.7 3.1 2.5 3.5 5.2"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M14.8 9.2c-.5-.9-1.5-1.4-2.8-1.4-1.6 0-2.8.8-2.8 2.1 0 3 5.8 1.5 5.8 4.3 0 1.3-1.3 2.1-3 2.1-1.4 0-2.5-.6-3-1.6"/><path d="M12 6v1.8M12 16.3V18"/>',
    receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    store: '<path d="M4 9.5 5.6 4h12.8L20 9.5"/><path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/><path d="M5.5 11.5V20h13v-8.5"/><path d="M10 20v-5h4v5"/>',
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4.2l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2"/><path d="M14 10a4.5 4.5 0 0 0-6.4-.2l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/>',
    ext: '<path d="M14 4h6v6"/><path d="M10 14 20 4"/><path d="M18 13v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    chev: '<path d="m9 6 6 6-6 6"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
    zoom: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6M11 8.2v5.6M8.2 11h5.6"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12.2 2.8 2.8L16.2 9"/>',
    tick: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    no: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
    forbid: '<circle cx="12" cy="12" r="9"/><path d="m5.8 5.8 12.4 12.4"/>',
    bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    redo: '<path d="M3.5 12a8.5 8.5 0 0 1 14.6-5.9L20.5 8.5"/><path d="M20.5 3.5v5h-5"/>',
    sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/>',
    moon: '<path d="M20.2 14.6A8.4 8.4 0 0 1 9.4 3.8a8.4 8.4 0 1 0 10.8 10.8z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    sparkle: '<path d="M12 3.5c.6 3.9 2.6 5.9 6.5 6.5-3.9.6-5.9 2.6-6.5 6.5-.6-3.9-2.6-5.9-6.5-6.5 3.9-.6 5.9-2.6 6.5-6.5z"/><path d="M18.5 15.5c.3 1.6 1 2.3 2.5 2.5-1.5.2-2.2.9-2.5 2.5-.3-1.6-1-2.3-2.5-2.5 1.5-.2 2.2-.9 2.5-2.5z"/>',
    scissors: '<circle cx="6" cy="6.5" r="2.8"/><circle cx="6" cy="17.5" r="2.8"/><path d="M8.3 8.2 20 18M8.3 15.8 20 6"/>',
    down: '<path d="M12 4v11M7 10.5l5 5 5-5"/><path d="M4.5 20h15"/>',
    up: '<path d="M12 15.5v-11M7 9l5-5 5 5"/><path d="M4.5 20h15"/>',
    jar: '<path d="M7 3.5h10"/><path d="M8 3.5v2.2C6 6.6 5 8 5 10v8.5A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V10c0-2-1-3.4-3-4.3V3.5"/><path d="M5 13.5c2.3-1.5 4.7 1.5 7 0s4.7-1.5 7 0"/>',
    folder: '<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2.2 2.5h8.3A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/>',
    file: '<path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8z"/><path d="M14 3v5h5"/><path d="M8.5 13h7M8.5 16.5h5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="m4 7.500 8 6 8-6"/>',
    cal: '<rect x="3.500" y="5" width="17" height="15.500" rx="2.500"/><path d="M3.500 10h17M8 3v4M16 3v4"/>',
    bug: '<path d="M8.500 8.500a3.500 3.500 0 0 1 7 0"/><rect x="7.500" y="8.500" width="9" height="11.500" rx="4.500"/><path d="M12 12v4.500M3.500 13.500h4M16.500 13.500h4M4.500 7l3.300 2.800M19.500 7l-3.300 2.800M4.500 20.500l3.300-2.800M19.500 20.500l-3.300-2.800"/>',
    more: '<circle cx="5.500" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="18.500" cy="12" r="1"/>',
    lines: '<path d="M4.500 9h15M4.500 15h15"/>',
    gear: '<circle cx="12" cy="12" r="3.300"/><path d="M12 2.800v3M12 18.200v3M2.800 12h3M18.200 12h3M5.500 5.500l2.100 2.100M16.400 16.400l2.100 2.100M5.500 18.500l2.100-2.100M16.400 7.600l2.100-2.100"/>',
    pointer: '<path d="M5 3.200l14.200 8.300-6.300 1.500-3 5.800z" fill="#fff"/>',
    trash: '<path d="M4 7h16M9.500 7V4h5v3M6.500 7l.9 12.600a1 1 0 0 0 1 .9h7.200a1 1 0 0 0 1-.9L17.500 7"/><path d="M10.200 11v5.500M13.800 11v5.500"/>',
    thumb: '<path d="M8 3.5h9.2a2.3 2.3 0 0 1 2.2 1.7l1.4 5.5A2.3 2.3 0 0 1 18.600 13.500H14.500l.8 4.300a2.200 2.200 0 0 1-2.150 2.600L8 12.500z"/><path d="M8 3.500H4.500a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1H8"/>',
    pause: '<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>',
    bag: '<path d="M6.300 8.500h11.400l1.100 9.900a2.300 2.300 0 0 1-2.300 2.600H7.500a2.300 2.300 0 0 1-2.300-2.600z"/><path d="M8.700 11V7a3.300 3.300 0 0 1 6.600 0v4"/>',
    mic: '<rect x="9.200" y="3" width="5.600" height="11" rx="2.800"/><path d="M5.800 11.500a6.200 6.200 0 0 0 12.400 0M12 17.700V21"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    window: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M3 9h18"/><path d="M6 6.8h.01M8.5 6.8h.01"/>',
    hex: '<path d="M12 2.5 20.2 7.2v9.6L12 21.5 3.8 16.8V7.2z"/>'
  };
  HC.icon = (name, size) => `<svg viewBox="0 0 24 24" width="${size || 20}" height="${size || 20}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${P[name] || ''}</svg>`;
  HC.hasIcon = (n) => !!P[n];
})(window);
