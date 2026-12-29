/* Honeycomb Hub · drawings: the honeycomb hero, the bee, the honey trail and small celebrations. Everything is SVG and
   CSS, so it stays sharp, follows the theme and costs nothing to load. All of it stops when a device asks for less motion. */
(function (root) {
  'use strict';
  const HC = root.HC, esc = HC.esc, doc = root.document;
  const A = HC.art = {};

  /* A pointy-top cell with soft corners, in a 40 × 44 box. */
  const CELL = 'M18.3 1.9a3.4 3.4 0 0 1 3.4 0l14.6 8.4a3.4 3.4 0 0 1 1.7 3v17.4a3.4 3.4 0 0 1-1.7 3l-14.6 8.4a3.4 3.4 0 0 1-3.4 0L3.7 33.7A3.4 3.4 0 0 1 2 30.7V13.3a3.4 3.4 0 0 1 1.7-3z';
  A.CELL = CELL;
  /* A numbered cell: HC.art.hex('3'). */
  A.hex = (inner, cls) => `<span class="hx${cls ? ' ' + cls : ''}"><svg viewBox="0 0 40 44" aria-hidden="true" focusable="false"><path d="${CELL}"/></svg><b>${inner}</b></span>`;

  A.logo = () => `<svg class="logo" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><g stroke-width="2.6" stroke-linejoin="round"><path class="l1" d="M24 3.5l9 5.2v10.4l-9 5.2-9-5.2V8.7z"/><path class="l2" d="M14 21.3l9 5.2v10.4l-9 5.2-9-5.2V26.5z"/><path class="l3" d="M34 21.3l9 5.2v10.4l-9 5.2-9-5.2V26.5z"/></g></svg>`;

  /* The bee, facing right. beeG() is the drawing alone, for use inside another SVG. */
  A.beeG = () => '<g class="bee-b"><g class="bee-w"><ellipse cx="26" cy="16" rx="11" ry="7" transform="rotate(-25 26 16)"/></g><g class="bee-w w2"><ellipse cx="38" cy="14" rx="10" ry="6.5" transform="rotate(20 38 14)"/></g><ellipse cx="32" cy="34" rx="17" ry="13" fill="#F5B62E"/><path d="M24 22.5c-2 3.6-2.6 7.6-1.6 11.5.9 3.6 2.8 6.6 5.3 8.6M33 21.2c-2.1 4-2.6 8.6-1.4 13 .9 3.3 2.7 6 5.1 7.8" stroke="#2A2010" stroke-width="4.5" fill="none" stroke-linecap="round"/><circle cx="45" cy="30" r="3" fill="#2A2010"/><circle cx="46" cy="29" r="1" fill="#FFF8E6"/><path d="M15.5 36.5 10 39" stroke="#2A2010" stroke-width="2.4" stroke-linecap="round"/></g>';
  A.bee = (cls) => `<svg class="bee${cls ? ' ' + cls : ''}" viewBox="0 0 64 56" aria-hidden="true" focusable="false">${A.beeG()}</svg>`;

  /* The bee in the holiday season. */
  A.santa = () => `<svg class="bee" viewBox="0 -6 66 62" aria-hidden="true" focusable="false"><g class="bee-b">${A.beeG().replace('<g class="bee-b">', '').replace(/<\/g>$/, '')}<g transform="rotate(17 43 22)"><path d="M35 20.5C36.500 9.500 45 3.500 56 8c-3.800.6-5.200 3.200-4.800 6.600.3 2.300.5 4 .3 6z" fill="#E5382F"/><rect x="32.500" y="18.600" width="21.500" height="6" rx="3" fill="#fff"/><circle cx="56.500" cy="8.600" r="3.500" fill="#fff"/></g></g></svg>`;

  /* ---------- the hero: one prompt, two or three models, how much honey each one makes ----------
     It plays two rounds: two models (one is better), then three (ranked 1, 2, 3). HC.art.play() moves it on. */
  A.hero = () => {
    const R = 74, H = R * 2, W = R * Math.sqrt(3);
    const path = (r) => { const p = []; for (let k = 0; k < 6; k++) { const a = Math.PI / 180 * (60 * k - 90); p.push((r * Math.cos(a)).toFixed(1) + ' ' + (r * Math.sin(a)).toFixed(1)); } return 'M' + p.join('L') + 'Z'; };
    /* A name of two words stands on two lines, so it fits in its cell. */
    const name = (t) => { const w = t.split(' '); return w.length < 2 ? esc(t) : `<tspan x="0" dy="-.55em">${esc(w[0])}</tspan><tspan x="0" dy="1.15em">${esc(w.slice(1).join(' '))}</tspan>`; };
    const cell = (k, a, b, tone) => `<g class="hv-cell c${k}"><g class="hv-pop">
        <path class="hv-back" d="${path(R - 3)}"/>
        <g clip-path="url(#hv-clip)"><g class="hv-honey"><path class="hv-wave" d="M${-W} 6q${W / 8} -12 ${W / 4} 0t${W / 4} 0 ${W / 4} 0 ${W / 4} 0 ${W / 4} 0 ${W / 4} 0 ${W / 4} 0 ${W / 4} 0V${H + 20}H${-W}z"/></g></g>
        <path class="hv-rim" d="${path(R - 3)}"/>
        <text class="hv-name n2 t-${tone[0]}" y="6">${name(a)}</text><text class="hv-name n3 t-${tone[1]}" y="6">${name(b)}</text>
        <g class="hv-badge" transform="translate(0 ${-R + 2})"><path d="${path(21)}"/><text class="b2" y="6.5">✓</text><text class="b3" y="6.5">${[2, 1, 3][k - 1]}</text></g>
      </g></g>`;
    const bg = [[62, 330, 34], [504, 96, 30], [548, 172, 30], [40, 118, 24], [516, 372, 22]].map(([x, y, r]) => `<path transform="translate(${x} ${y})" d="${path(r)}"/>`).join('');
    return `<svg class="hero-art" viewBox="0 0 580 430" role="img" aria-label="${HC.te('home.artAlt')}">
      <defs><clipPath id="hv-clip"><path d="${path(R - 6)}"/></clipPath>
        <linearGradient id="hv-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD257"/><stop offset="1" stop-color="#F5A800"/></linearGradient></defs>
      <g class="hv-bg">${bg}</g>
      <g class="hv-prompt" transform="translate(290 70)"><rect x="-128" y="-38" width="256" height="76" rx="20"/><circle cx="-98" cy="0" r="13"/><path class="hv-arrow" d="M-98 6v-12m-5 5 5-5 5 5"/><rect class="hv-line" x="-72" y="-14" width="172" height="9" rx="4.5"/><rect class="hv-line l2" x="-72" y="6" width="116" height="9" rx="4.5"/></g>
      ${[1, 2, 3].map((k) => `<path class="hv-drop d${k}" d="M0-9c4.5 6 7 9.5 7 13a7 7 0 0 1-14 0c0-3.5 2.5-7 7-13z"/>`).join('')}
      ${cell(1, 'Task', 'Gemini Agent', ['blue', 'blue'])}${cell(2, 'GPT', 'Dots', ['green', 'green'])}${cell(3, '', 'Muse', ['gold', 'gold'])}
      <g class="hv-bee"><animateMotion dur="15s" repeatCount="indefinite" path="M60 250C40 120 150 26 290 20S560 110 545 250 430 412 290 414 76 380 60 250Z"/><g><animateTransform attributeName="transform" type="scale" dur="15s" repeatCount="indefinite" calcMode="discrete" keyTimes="0;.535" values="1 1;-1 1"/><g transform="translate(-20 -17) scale(.62)">${A.beeG()}</g></g></g>
    </svg>`;
  };
  A.play = (svg) => {
    if (!svg) return;
    if (HC.reduced()) { svg.setAttribute('class', 'hero-art two on drop fill done'); if (svg.pauseAnimations) svg.pauseAnimations(); return; }
    /* [what to add, how long it stays] */
    const film = [['two', 350], ['two on', 650], ['two on drop', 620], ['two on drop fill', 1500], ['two on drop fill done', 2600], ['two on', 700], ['three on', 850], ['three on drop', 620], ['three on drop fill', 1500], ['three on drop fill done', 3200], ['three on', 700]];
    let k = 0;
    const next = () => { if (!svg.isConnected) return; const [cls, ms] = film[k % film.length]; svg.setAttribute('class', 'hero-art ' + cls); k++; root.setTimeout(next, ms); };
    next();
  };

  /* ---------- the honey trail: one cell per step; done ones are full, a bee waits on the current one ----------
     items: [{ label, href, go, seen }]; at: the current one (-1: none); from: where the bee comes from. */
  A.trail = (items, at, o) => {
    const n = items.length, f = (i) => (n > 1 ? Math.max(i, 0) / (n - 1) : 0), from = o && o.from >= 0 ? o.from : at;
    return `<div class="trail${o && o.cls ? ' ' + o.cls : ''}" style="--n:${n};--a:${f(from).toFixed(4)};--b:${f(at).toFixed(4)}">
      <i class="tr-line"><i></i></i>${at >= 0 ? `<span class="tr-bee${from > at ? ' back' : ''}">${A.bee()}</span>` : ''}
      <ol>${items.map((x, i) => { const cls = [i === at ? 'cur' : '', x.seen && i !== at ? 'seen' : ''].join(' ').trim(), inner = A.hex(x.seen && i !== at ? HC.icon('tick', 15) : i + 1) + `<small>${esc(x.label)}</small>`, label = esc(HC.t('stepOf', { a: i + 1, n }) + ': ' + x.label);
        return `<li>${x.href ? `<a href="${esc(x.href)}" class="${cls}"${i === at ? ' aria-current="step"' : ''} aria-label="${label}">${inner}</a>` : `<button type="button" data-go="${i}" class="${cls}"${i === at ? ' aria-current="step"' : ''} aria-label="${label}">${inner}</button>`}</li>`; }).join('')}</ol></div>`;
  };
  A.playTrail = (el) => { if (el) root.requestAnimationFrame(() => root.requestAnimationFrame(() => el.classList.add('go'))); };

  /* ---------- what should catch the eye (with the class `glow`): a light that passes, sparkles that twinkle ---------- */
  A.sheen = () => '<span class="sheen" aria-hidden="true"></span>';
  A.sparks = () => `<span class="sparks" aria-hidden="true">${'<i></i>'.repeat(6)}</span>`;

  /* ---------- small celebrations ---------- */
  HC.burst = (el, count) => {
    if (!el || HC.reduced()) return;
    const r = el.getBoundingClientRect(), n = count || 10;
    const b = HC.h(`<div class="burst" aria-hidden="true" style="left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px"></div>`);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.5, d = 38 + Math.random() * 40;
      b.insertAdjacentHTML('beforeend', `<i style="--x:${(Math.cos(a) * d).toFixed(1)}px;--y:${(Math.sin(a) * d).toFixed(1)}px;--r:${Math.round(Math.random() * 240 - 120)}deg;--d:${Math.round(Math.random() * 120)}ms;--s:${(0.6 + Math.random() * 0.7).toFixed(2)}"></i>`);
    }
    (el.closest('dialog') || doc.body).appendChild(b); /* an open window lies over the page */
    root.setTimeout(() => b.remove(), 1300);
  };
  HC.flyBy = () => {
    if (HC.reduced()) return;
    const box = HC.h(`<div class="flyby" aria-hidden="true">${[[26, 0, 1], [44, 240, 0.75], [60, 480, 1.1]].map(([top, d, s]) => `<span style="top:${top}vh;--d:${d}ms;--s:${s}">${A.bee()}</span>`).join('')}</div>`);
    doc.body.appendChild(box);
    root.setTimeout(() => box.remove(), 3600);
  };
})(window);
