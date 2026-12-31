/* Run recorder · the film. It records this one tab, without sound and in moderate quality, and saves as it goes.
   The picture comes from the browser, the browser's own encoder makes H.264 of it, and it's written here as an ordinary MP4 file.
   Nothing is sent anywhere. Other tabs, windows and the rest of the screen can't get into it. */
(function (root) {
  'use strict';
  const doc = root.document, nav = root.navigator, R = (root.RunRecorder = root.RunRecorder || {}); if (R.film) return;
  /* fps: the most pictures a second. wide, high: the most points a picture may have. bits: the most bits a second, for the moments
     where a lot moves; a page that stands still needs hardly any. keys: after how many seconds a picture is saved in full: there one
     can jump to and cut (still: the same while nothing moves). beat: a picture is saved at least this often, in seconds, or the film
     would end with the last thing that moved. keep: how often the film goes to the browser's storage, in seconds. */
  const cfg = { fps: 10, wide: 1920, high: 1152, bits: 1e6, keys: 20, still: 60, beat: 1, keep: 2, settle: 700 };
  const wait = (ms) => new Promise((ok) => root.setTimeout(ok, ms)), now = () => root.performance.now(), fail = (why, more) => Object.assign(new Error(why), { why, more });
  const within = (work, ms, or) => Promise.race([work, wait(ms).then(() => or)]);

  /* ---------- the MP4 file ---------- */
  const cat = (list) => { let n = 0; for (const x of list) n += x.length; const out = new Uint8Array(n); n = 0; for (const x of list) { out.set(x, n); n += x.length; } return out; };
  const w32 = (...v) => { const b = new DataView(new ArrayBuffer(v.length * 4)); for (let i = 0; i < v.length; i++) b.setUint32(i * 4, v[i]); return new Uint8Array(b.buffer); };
  const w16 = (...v) => { const b = new DataView(new ArrayBuffer(v.length * 2)); v.forEach((x, i) => b.setUint16(i * 2, x)); return new Uint8Array(b.buffer); };
  const word = (s) => Uint8Array.from(s, (c) => c.charCodeAt(0)), none = (n) => new Uint8Array(n), list32 = (a) => { const b = new DataView(new ArrayBuffer(a.length * 4)); for (let i = 0; i < a.length; i++) b.setUint32(i * 4, a[i]); return new Uint8Array(b.buffer); };
  const box = (type, ...parts) => { const b = cat(parts); return cat([w32(b.length + 8), word(type), b]); };
  /* How the pictures are stored: the encoder's own description, and the colours. */
  function entry(w, h, l) {
    const P = { bt709: 1, bt470bg: 5, smpte170m: 6, bt2020: 9, smpte432: 12 }, T = { bt709: 1, smpte170m: 6, linear: 8, 'iec61966-2-1': 13, pq: 16, hlg: 18 }, M = { rgb: 0, bt709: 1, bt470bg: 5, smpte170m: 6, 'bt2020-ncl': 9 }, c = l.color, n = [c && P[c.primaries] || 2, c && T[c.transfer] || 2, c && c.matrix in M ? M[c.matrix] : 2], full = c && c.fullRange ? 1 : 0;
    const vp9 = /^vp09\.(\d+)\.(\d+)\.(\d+)/.exec(l.codec), own = vp9 ? box('vpcC', w32(0x1000000), Uint8Array.of(+vp9[1], +vp9[2], (+vp9[3] << 4) | 2 | full, ...n), none(2)) : box('avcC', l.desc);
    return box(vp9 ? 'vp09' : 'avc1', none(6), w16(1), none(16), w16(w, h), w32(0x480000, 0x480000, 0), w16(1), none(32), w16(0x18, 0xffff), own, box('colr', word('nclx'), w16(...n), Uint8Array.of(full ? 128 : 0)), box('pasp', w32(1, 1)));
  }
  /* The head of a file with the pictures from a to b (without b). Its body are their bytes, one after another. Times are in milliseconds. */
  function head(f, a, b) {
    const n = b - a, at = (i) => Math.round(f.us[i] / 1000), from = at(a), end = b < f.size.length ? at(b) : Math.max(at(b - 1) + 1, Math.round(f.end / 1000)), long = end - from, made = Math.floor((f.made || Date.now()) / 1000) + 2082844800;
    const stts = [], keys = [], sizes = f.size.slice(a, b), stsc = [], spots = []; let body = 0;
    for (let i = a; i < b; i++) { const d = (i + 1 < b ? at(i + 1) : end) - at(i), k = stts.length; if (k && stts[k - 1] === d) stts[k - 2]++; else stts.push(1, d); if (f.key[i]) keys.push(i - a + 1); }
    /* In bundles of up to ten pictures, about a second each, so that players can read it piece by piece. */
    for (let i = a, c = 0; i < b;) { let k = i; const l = f.look[i]; spots.push(body); while (k < b && k - i < 10 && f.look[k] === l) body += f.size[k++]; c++; const m = stsc.length; if (!m || stsc[m - 2] !== k - i || stsc[m - 1] !== l + 1) stsc.push(c, k - i, l + 1); i = k; }
    const unit = w32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000), top = box('ftyp', word('isom'), w32(512), word('isomiso2avc1mp41'));
    const moov = (base) => box('moov', box('mvhd', w32(0, made, made, 1000, long, 0x10000), w16(0x100), none(10), unit, none(24), w32(2)),
      box('trak', box('tkhd', w32(3, made, made, 1, 0, long, 0, 0), w16(0, 0, 0, 0), unit, w32(f.w * 65536, f.h * 65536)),
        box('mdia', box('mdhd', w32(0, made, made, 1000, long), w16(0x55c4, 0)), box('hdlr', w32(0, 0), word('vide'), none(12), word('Video\0')),
          box('minf', box('vmhd', w32(1), none(8)), box('dinf', box('dref', w32(0, 1), box('url ', w32(1)))),
            box('stbl', box('stsd', w32(0, f.looks.length), ...f.looks.map((l) => entry(f.w, f.h, l))), box('stts', w32(0, stts.length / 2), list32(stts)), box('stss', w32(0, keys.length), list32(keys)), box('stsc', w32(0, stsc.length / 3), list32(stsc)), box('stsz', w32(0, 0, n), list32(sizes)), box('stco', w32(0, spots.length), list32(spots.map((x) => x + base))))))));
    const base = top.length + moov(0).length + 8; return { bytes: cat([top, moov(base), w32(body + 8), word('mdat')]), size: base + body, seconds: long / 1000 };
  }
  /* The finished file, and the same film in parts that are no bigger than max bytes each. A part starts where a picture was saved in full. */
  const file = (f, a = 0, b = f.size.length) => { const h = head(f, a, b); return { blob: new root.Blob([h.bytes, ...f.data.slice(a, b)], { type: 'video/mp4' }), size: h.size, seconds: h.seconds, from: a, to: b }; };
  function parts(f, max) {
    const out = [], N = f.size.length; let a = 0, last = 0, sum = 0, lastSum = 0; const room = max - 6000;
    for (let i = 0; i < N; i++) {
      if (i > a && f.key[i]) { last = i; lastSum = sum; }
      sum += f.size[i] + 14;
      if (sum > room && last > a) { out.push(file(f, a, last)); a = last; sum -= lastSum; lastSum = 0; }
    }
    out.push(file(f, a, N)); return out;
  }

  /* ---------- the browser's storage: what was recorded so far survives a reload or a crash ---------- */
  let base = null;
  const done = (q) => new Promise((ok, no) => { q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
  const open = () => (base = base || new Promise((ok, no) => { const q = root.indexedDB.open('honeycomb-recorder', 1); q.onupgradeneeded = () => { q.result.createObjectStore('runs', { keyPath: 'id' }); q.result.createObjectStore('bits', { keyPath: ['run', 'n'] }); }; q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); q.onblocked = () => no(fail('blocked')); }));
  const store = async (name, how, work) => { const d = await open(), t = d.transaction(name, how), out = await work(...[].concat(name).map((n) => t.objectStore(n))); return out; };
  const all = (run) => root.IDBKeyRange.bound([run, 0], [run, 1e9]);
  const shelf = {
    put: (run) => store('runs', 'readwrite', (s) => done(s.put(run))),
    add: (bit) => store('bits', 'readwrite', (s) => done(s.put(bit))),
    list: () => store('runs', 'readonly', (s) => done(s.getAll())),
    drop: (id) => store(['runs', 'bits'], 'readwrite', (r, b) => { r.delete(id); return done(b.delete(all(id))); }),
    async load(id) {
      const run = await store('runs', 'readonly', (s) => done(s.get(id))), bits = await store('bits', 'readonly', (s) => done(s.getAll(all(id)))); if (!run || !bits.length) return null;
      const f = { ...run.film, size: [], us: [], key: [], look: [], data: [], end: 0 };
      for (const x of bits) { let at = 0; x.size.forEach((z, i) => { f.size.push(z); f.us.push(x.us[i]); f.key.push(x.key[i]); f.look.push(x.look[i]); f.data.push(x.data.subarray(at, at + z)); at += z; }); f.end = Math.max(f.end, x.end); }
      return { run, film: f, next: bits[bits.length - 1].n + 1 };
    }
  };

  /* ---------- what the browser can do ---------- */
  const canAsk = () => { const p = doc.featurePolicy || doc.permissionsPolicy; try { return !p || !p.allowsFeature || p.allowsFeature('display-capture'); } catch (e) { return true; } };
  const able = () => (nav.mediaDevices && nav.mediaDevices.getDisplayMedia && root.VideoEncoder && root.MediaStreamTrackProcessor && root.VideoFrame ? '' : 'browser');
  /* H.264 plays everywhere. The browser's own encoder comes first: it only takes the bits it needs, where a graphics chip uses up all it may have.
     The hint "text" halves the file while a page scrolls, and the words are sharper, too. */
  async function encoding(w, h) {
    const mb = Math.ceil(w / 16) * Math.ceil(h / 16), level = mb <= 3600 ? '1f' : mb <= 8192 ? '28' : '2a', share = Math.max(0.5, Math.min(1.4, (w * h / (1440 * 900)) ** 0.75));
    for (const [codec, hard, bits] of [...['prefer-software', 'no-preference'].flatMap((x) => ['6400', '4d00', '42e0'].map((p) => [`avc1.${p}${level}`, x, x === 'no-preference' ? 0.5 : 1])), ['vp09.00.41.08', 'no-preference', 0.7]]) {
      const c = { codec, width: w, height: h, framerate: cfg.fps, bitrate: Math.round(cfg.bits * share * bits), bitrateMode: 'variable', latencyMode: 'quality', contentHint: 'text', hardwareAcceleration: hard, ...(/^avc/.test(codec) ? { avc: { format: 'avc' } } : {}) };
      try { if ((await root.VideoEncoder.isConfigSupported(c)).supported) return c; } catch (e) { /* not this one */ }
    }
    return null;
  }

  /* Asks for the picture of exactly this tab. The browser shows its own window, and only a person can agree. w: the window it's asked from:
     the page itself, or a small window of this page where the page's own rules forbid it. Whether it really is this tab is known
     from a mark that only this tab carries. */
  function ask(w = root) {
    const mark = 'run-' + root.crypto.randomUUID(), here = w === root, media = nav.mediaDevices;
    try { media.setCaptureHandleConfig({ handle: mark, exposeOrigin: false, permittedOrigins: ['*'] }); } catch (e) { /* older browsers can't: then only the kind is checked */ }
    const free = () => { try { media.setCaptureHandleConfig({}); } catch (e) { /* nothing to undo */ } };
    const want = { video: { displaySurface: 'browser', cursor: 'always', width: { max: cfg.wide }, height: { max: cfg.high }, frameRate: { max: cfg.fps + 2 } }, audio: false, surfaceSwitching: 'exclude', monitorTypeSurfaces: 'exclude', ...(here ? { preferCurrentTab: true, selfBrowserSurface: 'include' } : { selfBrowserSurface: 'exclude' }) };
    if (!here && w.CaptureController) try { want.controller = new w.CaptureController(); want.controller.setFocusBehavior('no-focus-change'); } catch (e) { /* then the browser goes to the chosen tab by itself */ }
    return w.navigator.mediaDevices.getDisplayMedia(want).then(async (stream) => {
      const t = stream.getVideoTracks()[0], end = (why) => { stream.getTracks().forEach((x) => x.stop()); free(); throw fail(why); }, kind = t.getSettings().displaySurface;
      if (kind && kind !== 'browser') end('kind');
      if (t.getCaptureHandle) { let h = t.getCaptureHandle(); for (let i = 0; i < 10 && !h; i++) { await wait(60); h = t.getCaptureHandle(); } if (h ? h.handle !== mark : !here) end('tab'); }
      stream.free = free; return stream;
    }, (e) => { free(); throw fail(e && e.name === 'NotAllowedError' ? 'denied' : 'broke', String(e && e.message || e)); });
  }

  /* ---------- the recording ---------- */
  /* o.about: what belongs to this run (stored with it). o.over: { run, film, next } of an interrupted recording that goes on. on(what, more):
     'end' when the browser stopped the recording by itself, 'trouble' when the encoder gave up. */
  function record(stream, o) {
    const track = stream.getVideoTracks()[0], Processor = root.MediaStreamTrackProcessor, reader = new Processor({ track }).readable.getReader(), old = o.over;
    const f = old ? old.film : { w: 0, h: 0, looks: [], size: [], us: [], key: [], look: [], data: [], end: 0, made: Date.now() }, before = f.end, id = old ? old.run.id : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    let enc = null, conf = null, t0 = 0, held = null, fresh = false, moved = false, timer = 0, beat = 0, saver = 0, next = 0, last = -1, key = -1e9, over = false, look = -1, saved = f.size.length, n = old ? old.next : 0, broken = 0, bytes = 0, pen = null, cold = 0, picture = null;
    f.size.forEach((z) => { bytes += z; });
    const seconds = () => (t0 ? (before + (over ? f.end - before : (now() - t0) * 1000)) / 1e6 : before / 1e6);

    const output = (c, meta) => {
      const d = meta && meta.decoderConfig;
      if (d) { const desc = d.description ? new Uint8Array(d.description.buffer ? d.description.buffer.slice(d.description.byteOffset, d.description.byteOffset + d.description.byteLength) : d.description.slice(0)) : null, color = d.colorSpace ? { primaries: d.colorSpace.primaries, transfer: d.colorSpace.transfer, matrix: d.colorSpace.matrix, fullRange: d.colorSpace.fullRange } : null, same = (l) => l.codec === conf.codec && (l.desc || []).length === (desc || []).length && (desc || []).every((x, i) => x === l.desc[i]); look = f.looks.findIndex(same); if (look < 0) look = f.looks.push({ codec: conf.codec, desc, color }) - 1; }
      if (cold > 0) { cold--; return; }
      const b = new Uint8Array(c.byteLength); c.copyTo(b); f.data.push(b); f.size.push(b.length); f.us.push(c.timestamp); f.key.push(c.type === 'key' ? 1 : 0); f.look.push(look); bytes += b.length;
    };
    const start = () => { cold = 0; enc = new root.VideoEncoder({ output, error: () => { broken++; enc = null; key = -1e9; if (broken > 3 && !over && o.on) o.on('trouble'); } }); enc.configure(conf); };
    /* The encoder starts coarse and gets finer from the second full picture on. So the first one goes in twice, and what comes out first is thrown away. */
    function shoot() {
      root.clearTimeout(timer); timer = 0; if (!held || !conf || over && !o.closing) return; const t = now(); if (!enc) { if (broken > 3) return; start(); }
      if (enc.encodeQueueSize > 5) { timer = root.setTimeout(shoot, 80); return; }
      if (!t0) t0 = t; const us = Math.max(before + Math.round((t - t0) * 1000), last + 1000), age = (us - key) / 1e6, full = age >= cfg.keys && moved || age >= cfg.still;
      let g = null; try {
        const fw = held.displayWidth, fh = held.displayHeight, off = [fw - f.w, fh - f.h], own = off.every((x) => x === 0 || x === 1);
        if (own && /^(I420|NV12)/.test(held.format || '')) g = new root.VideoFrame(held, { timestamp: us, visibleRect: { x: held.visibleRect.x, y: held.visibleRect.y, width: f.w, height: f.h }, displayWidth: f.w, displayHeight: f.h });
        else { /* the window has another size now: the whole page still fits into the picture */
          if (!pen) { const c = new root.OffscreenCanvas(f.w, f.h); pen = c.getContext('2d', { alpha: false }); pen.imageSmoothingQuality = 'high'; }
          const by = own ? 1 : Math.min(f.w / fw, f.h / fh), dw = Math.round(fw * by), dh = Math.round(fh * by); pen.fillStyle = '#000'; pen.fillRect(0, 0, f.w, f.h); pen.drawImage(held, (f.w - dw) >> 1, (f.h - dh) >> 1, dw, dh); g = new root.VideoFrame(pen.canvas, { timestamp: us, alpha: 'discard' });
        }
        if (key < 0) { cold++; const x = new root.VideoFrame(g, { timestamp: Math.max(0, us - 500) }); enc.encode(x, { keyFrame: true }); x.close(); }
        enc.encode(g, { keyFrame: full }); if (full) { key = us; moved = false; } else if (fresh) moved = true; last = us; f.end = us + 1; fresh = false; next = t + 1000 / cfg.fps; if (picture) picture.close(); picture = g; g = null;
      } catch (e) { broken++; enc = null; key = -1e9; } finally { if (g) g.close(); }
    }
    const due = () => { if (!conf || timer || over) return; const ms = next - now(); if (ms <= 3) shoot(); else timer = root.setTimeout(shoot, ms); };

    /* Every two seconds, what is new goes to the storage. */
    async function save(state) {
      const a = saved, b = f.size.length; saved = b;
      try {
        if (b > a) await shelf.add({ run: id, n: n++, data: cat(f.data.slice(a, b)), size: f.size.slice(a, b), us: f.us.slice(a, b), key: f.key.slice(a, b), look: f.look.slice(a, b), end: f.end });
        await shelf.put({ ...(o.about ? o.about() : {}), id, state, seen: Date.now(), bytes, seconds: f.end / 1e6, film: { w: f.w, h: f.h, looks: f.looks, made: f.made } }); return true;
      } catch (e) { return false; } /* no storage here: the film is still in memory */
    }

    const begun = (async () => {
      let first = null; const got = new Promise((ok) => { first = ok; });
      (async () => { for (;;) { let r; try { r = await reader.read(); } catch (e) { break; } if (r.done) break; if (over) { r.value.close(); break; } if (held) held.close(); held = r.value; fresh = true; first(); due(); } })();
      track.addEventListener('ended', () => { if (!over && o.on) o.on('end'); });
      await within(got, 6000); if (!held) throw fail('empty');
      await wait(cfg.settle); /* the browser puts a bar above the page now, which changes its size */
      if (!f.w) { const by = Math.min(1, cfg.wide / held.displayWidth, cfg.high / held.displayHeight); f.w = 2 * Math.floor(held.displayWidth * by / 2); f.h = 2 * Math.floor(held.displayHeight * by / 2); }
      conf = await encoding(f.w, f.h); if (!conf) throw fail('encoder');
      shoot(); for (let i = 0; i < 60 && f.size.length === saved && !broken; i++) { await wait(50); if (i % 6 === 5) shoot(); } /* the first picture is in the film */
      if (f.size.length === saved && enc) { await within(enc.flush(), 3000); } if (f.size.length === saved) throw fail('encoder');
      beat = root.setInterval(() => { if (fresh) due(); else if (now() - t0 > (last - before) / 1000 + cfg.beat * 1000) shoot(); }, 200);
      saver = root.setInterval(() => save('on'), cfg.keep * 1000); save('on');
    })();
    begun.catch(() => {});

    async function stop() {
      if (over) return null; const alive = track.readyState === 'live'; for (let i = 0; i < 40 && enc && enc.encodeQueueSize > 4; i++) await wait(50); if (over) return null; o.closing = true; over = true; shoot(); f.end = Math.max(f.end, before + Math.round((now() - (t0 || now())) * 1000));
      root.clearInterval(beat); root.clearInterval(saver); root.clearTimeout(timer);
      if (enc && enc.state === 'configured') await within(enc.flush().catch(() => {}), 8000);
      stream.getTracks().forEach((t) => t.stop()); if (stream.free) stream.free(); try { reader.cancel(); } catch (e) { /* ended already */ }
      const checked = f.size.length ? await within(check(f, picture), 8000, null) : null; for (const x of [held, picture]) if (x) x.close(); held = picture = null; if (enc && enc.state !== 'closed') enc.close();
      await save('done'); return { id, film: f, seconds: f.end / 1e6, bytes, checked, alive };
    }
    return { id, begun, stop, shoot, save, seconds, bytes: () => bytes, get size() { return [f.w, f.h]; }, get over() { return over; }, film: f, blank: () => blank(held) };
  }

  /* Is there anything in the picture at all? A page in one single colour means the browser only delivers an empty one. */
  function blank(v) {
    if (!v) return true; try { const c = new root.OffscreenCanvas(64, 36), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(v, 0, 0, 64, 36); const d = g.getImageData(0, 0, 64, 36).data; let lo = 255, hi = 0; for (let i = 0; i < d.length; i += 4) { const y = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; if (y < lo) lo = y; if (y > hi) hi = y; } return hi - lo < 3; } catch (e) { return false; }
  }
  /* The finished film is read again, the way a player does it: every picture since the last full one must be there, and the last one must
     show what the page showed at the end. null: this browser can't tell. */
  async function check(f, want) {
    if (!root.VideoDecoder) return null; const N = f.size.length; let a = N - 1; while (a && !f.key[a]) a--; const l = f.looks[f.look[a]]; let n = 0, lastOne = null, bad = false;
    try {
      const dec = new root.VideoDecoder({ output: (v) => { n++; if (lastOne) lastOne.close(); lastOne = v; }, error: () => { bad = true; } }); dec.configure({ codec: l.codec, codedWidth: f.w, codedHeight: f.h, ...(l.desc ? { description: l.desc } : {}) });
      for (let i = a; i < N; i++) { if (f.look[i] !== f.look[a]) return null; dec.decode(new root.EncodedVideoChunk({ type: f.key[i] ? 'key' : 'delta', timestamp: f.us[i], data: f.data[i] })); }
      await dec.flush(); dec.close(); if (bad || n !== N - a) return false; if (!want) return true;
      const small = (v) => { const c = new root.OffscreenCanvas(160, 90), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(v, 0, 0, 160, 90); return g.getImageData(0, 0, 160, 90).data; }, x = small(lastOne), y = small(want); let sum = 0; for (let i = 0; i < x.length; i++) sum += Math.abs(x[i] - y[i]); lastOne.close(); return sum / x.length < 12;
    } catch (e) { return null; }
  }

  /* Recordings of this site that are still here: interrupted ones, and finished ones for two days. Whatever was active in the last ten
     seconds belongs to another tab. */
  async function left() {
    try { const old = Date.now() - 1728e5, out = []; for (const r of await shelf.list()) { if (r.seen < old) shelf.drop(r.id).catch(() => {}); else if (r.state !== 'on' || Date.now() - r.seen > 1e4) out.push(r); } return out.sort((a, b) => b.seen - a.seen); } catch (e) { return []; }
  }
  R.film = { cfg, able, canAsk, ask, record, file, parts, left, load: shelf.load, drop: (id) => shelf.drop(id).catch(() => {}), head };
})(window);
