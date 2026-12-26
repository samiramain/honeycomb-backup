/* Honeycomb Hub · Video files, for the Video splitter (src/splitter.js). It reads what screen recorders write: MP4 and MOV, also
   in fragments, WebM and MKV.
   fewest  Cuts a recording into as few parts as keep each one under a limit. A part is a small new header (where each picture
           and sound is) in front of the recording's own bytes. So nothing is lost, the quality is untouched, it takes a
           moment whatever the size, and it works in every browser. Cuts fall on key frames, where a video can start, and go
           by the size a part really has, not by an estimate. The parts are MP4 files, or WebM where the recording is one.
   shrink  Makes a smaller copy with the browser's own video tools (WebCodecs), only when someone asks for it. In the way that
           suits screens: words stay sharp, and a picture that stands still costs next to nothing. The recording is worked
           on in pieces, several at once. The sound is made smaller too, where the browser can do that.
   Nothing here touches the page or the network: the same code runs in the page, in a worker and in the tests. */
(function (root) {
  'use strict';

  /* Self-contained on purpose: the worker runs this function's own text. */
  const engine = () => {
    const EPS = 1e-6;                /* seconds: two times closer than this are the same time */
    const CLOCK = 90000;             /* ticks a second in the files made here */
    const KEYS = 30;                 /* seconds between two key frames in a copy at most, and so the length of a piece */
    const fail = (code, more) => Object.assign(new Error(more || code), { code });

    /* ---------- reading ---------- */
    const view = async (blob, a, b) => new DataView(await blob.slice(a, b).arrayBuffer());
    const four = (d, o) => String.fromCharCode(d.getUint8(o), d.getUint8(o + 1), d.getUint8(o + 2), d.getUint8(o + 3));
    const u64 = (d, o) => d.getUint32(o) * 4294967296 + d.getUint32(o + 4);
    const raw = (d, a, b) => new Uint8Array(d.buffer, d.byteOffset + a, b - a).slice();
    /* The boxes between two places of a view: what each is, where it starts, where its contents are. */
    const boxes = (d, a, b) => {
      const out = [];
      while (a + 8 <= b) {
        let size = d.getUint32(a), head = 8;
        if (size === 1 && a + 16 <= b) { size = u64(d, a + 8); head = 16; } else if (size === 0) size = b - a;
        if (size < head || a + size > b) break;
        out.push({ type: four(d, a + 4), at: a, in: a + head, end: a + size });
        a += size;
      }
      return out;
    };
    const kid = (d, box, ...path) => path.reduce((b, t) => b && boxes(d, b.in, b.end).find((x) => x.type === t), box);

    /* The samples of a track, as plain lists: for each its place in the file, its size, when it is decoded, how much later it
       is shown, whether a video can start on it, and which description it uses. */
    function samples(d, T) {
      const co = T.stco || T.co64;
      if (!T.stts || !T.stsz || !T.stsc || !co) return null;
      const n = d.getUint32(T.stsz.in + 8), same = d.getUint32(T.stsz.in + 4);
      if (!n) return null;
      if (n > 2e7) throw fail('odd', 'too many samples');

      const size = new Uint32Array(n), off = new Float64Array(n), dts = new Float64Array(n + 1), desc = new Uint8Array(n);
      for (let i = 0; i < n; i++) size[i] = same || d.getUint32(T.stsz.in + 12 + i * 4);
      let i = 0, step = 0;
      for (let k = 0, c = d.getUint32(T.stts.in + 4), o = T.stts.in + 8; k < c && i < n; k++, o += 8) {
        step = d.getInt32(o + 4);
        for (let j = d.getUint32(o); j > 0 && i < n; j--, i++) dts[i + 1] = dts[i] + step;
      }
      for (; i < n; i++) dts[i + 1] = dts[i] + step;
      let cts = null, key = null;
      if (T.ctts) {
        cts = new Int32Array(n); i = 0;
        for (let k = 0, c = d.getUint32(T.ctts.in + 4), o = T.ctts.in + 8; k < c && i < n; k++, o += 8) { const v = d.getInt32(o + 4); for (let j = d.getUint32(o); j > 0 && i < n; j--) cts[i++] = v; }
      }
      if (T.stss) { key = new Uint8Array(n); for (let k = 0, c = d.getUint32(T.stss.in + 4); k < c; k++) { const s = d.getUint32(T.stss.in + 8 + k * 4); if (s >= 1 && s <= n) key[s - 1] = 1; } }
      /* Chunks: runs of samples that sit side by side in the file. */
      const chunks = d.getUint32(co.in + 4), wide = co.type === 'co64', runs = d.getUint32(T.stsc.in + 4);
      i = 0;
      for (let c = 1, r = 0; c <= chunks && i < n; c++) {
        while (r + 1 < runs && d.getUint32(T.stsc.in + 8 + (r + 1) * 12) <= c) r++;
        const e = T.stsc.in + 8 + r * 12;
        let o = wide ? u64(d, co.in + 8 + (c - 1) * 8) : d.getUint32(co.in + 8 + (c - 1) * 4);
        for (let j = d.getUint32(e + 4); j > 0 && i < n; j--, i++) { off[i] = o; o += size[i]; desc[i] = d.getUint32(e + 8) || 1; }
      }
      if (i < n) throw fail('odd', 'samples without a place');
      return { n, size, off, dts, cts, key, desc };
    }
    /* The same lists, collected one by one: list has [place, size, decoded, shown later by, key, description]; end is when the
       last one is over. */
    const listed = (list, end) => { const n = list.length, col = (A, k) => A.from(list, (x) => x[k]), dts = new Float64Array(n + 1); list.forEach((x, i) => { dts[i] = x[2]; }); dts[n] = Math.max(end, n ? dts[n - 1] : 0); return { n, off: col(Float64Array, 0), size: col(Uint32Array, 1), dts, cts: list.some((x) => x[3]) ? col(Int32Array, 3) : null, key: list.every((x) => x[4]) ? null : col(Uint8Array, 4), desc: col(Uint8Array, 5) }; };
    /* Some recorders write an MP4 in many small pieces, each with its own list (moof), so that nothing is lost if they stop
       suddenly. at: where these lists are. Gives the samples by track number. */
    async function fragments(file, moov, top, at) {
      const usual = {}, out = {}, mvex = kid(moov, top, 'mvex');
      if (mvex) boxes(moov, mvex.in, mvex.end).filter((x) => x.type === 'trex').forEach((x) => { usual[moov.getUint32(x.in + 4)] = [8, 12, 16, 20].map((o) => moov.getUint32(x.in + o)); });
      for (const [from, to] of at) {
        const d = await view(file, from, to); let after = from;
        for (const f of boxes(d, 8, d.byteLength)) {
          const h = f.type === 'traf' && kid(d, f, 'tfhd'); if (!h) continue;
          const has = d.getUint32(h.in) & 0xFFFFFF, id = d.getUint32(h.in + 4), t = out[id] || (out[id] = { list: [], next: 0 }), u = (usual[id] || [1, 0, 0, 0]).slice(); let o = h.in + 8, base = has & 0x20000 ? from : after;
          if (has & 1) { base = u64(d, o); o += 8; } [2, 8, 16, 32].forEach((bit, k) => { if (has & bit) { u[k] = d.getUint32(o); o += 4; } });
          const when = kid(d, f, 'tfdt'); if (when) t.next = d.getUint8(when.in) ? u64(d, when.in + 4) : d.getUint32(when.in + 4);
          for (const r of boxes(d, f.in, f.end)) {
            if (r.type !== 'trun') continue;
            const own = d.getUint32(r.in) & 0xFFFFFF, n = d.getUint32(r.in + 4), late = d.getUint8(r.in) ? 'getInt32' : 'getUint32'; let q = r.in + 8, first = null;
            if (own & 1) { after = base + d.getInt32(q); q += 4; } else if (after === from) after = base; if (own & 4) { first = d.getUint32(q); q += 4; }
            const take = (bit, other) => { if (!(own & bit)) return other; q += 4; return d.getUint32(q - 4); };
            for (let i = 0; i < n; i++) { const long = take(0x100, u[1]), size = take(0x200, u[2]), flags = take(0x400, !i && first !== null ? first : u[3]); let c = 0; if (own & 0x800) { c = d[late](q); q += 4; } if (after + size <= file.size) t.list.push([after, size, t.next, c, flags & 0x10000 ? 0 : 1, u[0] || 1]); after += size; t.next += long; }
          }
        }
      }
      for (const id of Object.keys(out)) out[id] = out[id].list.length ? listed(out[id].list, out[id].next) : null;
      return out;
    }

    /* The beginning of such a file may be stored the ordinary way, and only the rest in pieces. */
    function joined(x, y) {
      if (!x || !y) return x || y;
      const n = x.n + y.n, both = (A, k, none) => { if (!x[k] && !y[k]) return null; const a = new A(n).fill(none); if (x[k]) a.set(x[k].subarray(0, x.n)); if (y[k]) a.set(y[k].subarray(0, y.n), x.n); else a.fill(none, x.n); return a; }, dts = new Float64Array(n + 1);
      dts.set(x.dts.subarray(0, x.n)); dts.set(y.dts, x.n);
      return { n, size: both(Uint32Array, 'size', 0), off: both(Float64Array, 'off', 0), dts, cts: both(Int32Array, 'cts', 0), key: both(Uint8Array, 'key', 1), desc: both(Uint8Array, 'desc', 1) };
    }

    /* One picture or sound track: its samples, and what else its header says. */
    function track(d, trak, movieScale, qt, pieces) {
      const mdia = kid(d, trak, 'mdia'), hdlr = mdia && kid(d, mdia, 'hdlr'), mdhd = mdia && kid(d, mdia, 'mdhd'), stbl = mdia && kid(d, mdia, 'minf', 'stbl'), tkhd = kid(d, trak, 'tkhd');
      const kind = hdlr ? four(d, hdlr.in + 8) : '';
      if ((kind !== 'vide' && kind !== 'soun') || !mdhd || !stbl || !tkhd) return null;
      const T = {}; boxes(d, stbl.in, stbl.end).forEach((b) => { T[b.type] = b; });
      const v = d.getUint8(tkhd.in), w = v ? 12 : 0, all = T.stsd && joined(samples(d, T), pieces && pieces[d.getUint32(tkhd.in + (v ? 20 : 12))]);
      if (!all) return null;
      const { n, dts, cts } = all;

      /* The edit list says when the track starts, and which stretch of it is shown. Phones write a simple one; a video
         stitched together from several pieces is not something to guess about. */
      const hv = d.getUint8(mdhd.in), scale = d.getUint32(mdhd.in + (hv ? 20 : 12)) || 1, elst = kid(d, trak, 'edts', 'elst');
      let lead = 0, media = 0, len = 0, on = false;
      if (elst) {
        const v1 = d.getUint8(elst.in), c = d.getUint32(elst.in + 4);
        for (let k = 0, o = elst.in + 8; k < c; k++, o += v1 ? 20 : 12) {
          const dur = v1 ? u64(d, o) : d.getUint32(o), mt = v1 ? d.getInt32(o + 8) * 4294967296 + d.getUint32(o + 12) : d.getInt32(o + 4);
          if (mt < 0) { if (on) { if (k < c - 1) throw fail('edited'); } else lead += dur; continue; }
          if (!on) { on = true; media = mt; len = dur; } else if (Math.abs(mt - media - len / movieScale * scale) <= scale / 10) len += dur; else throw fail('edited');
        }
      }
      const from = lead / movieScale, shift = from - media / scale;
      let last = 0; for (let k = Math.max(0, n - 64); k < n; k++) last = Math.max(last, dts[k + 1] + (cts ? cts[k] : 0));
      const until = last / scale + shift, lang = d.getUint16(mdhd.in + (hv ? 32 : 20));
      return {
        ...all, kind, scale, shift,
        a: from, b: len ? Math.min(until, from + len / movieScale) : until,
        stsd: raw(d, T.stsd.at, T.stsd.end), lang: lang >= 0x400 ? lang : 0x55C4,
        head: { flags: d.getUint32(tkhd.in) & 0xFFFFFF, layer: d.getUint16(tkhd.in + 32 + w), group: d.getUint16(tkhd.in + 34 + w), volume: d.getUint16(tkhd.in + 36 + w), shape: raw(d, tkhd.in + 40 + w, tkhd.in + 84 + w) },
        qt
      };
    }

    async function open(file) {
      if (file.size > 32 && (await view(file, 0, 4)).getUint32(0) === 0x1A45DFA3) return openWebm(file);
      let at = 0, moov = null, brand = '', media = 0, known = false; const bits = [];
      while (at + 8 <= file.size) {
        const h = await view(file, at, Math.min(at + 16, file.size)), type = four(h, 4);
        let size = h.getUint32(0);
        if (size === 1 && h.byteLength >= 16) size = u64(h, 8); else if (size === 0) size = file.size - at;
        if (size < 8 || !/^[\w© -]{4}$/.test(type)) break;
        if (type === 'ftyp') { known = true; brand = four(await view(file, at + 8, at + 12), 0); }
        if (type === 'mdat') { known = true; media += size; }
        if (type === 'moof') bits.push([at, at + size]);
        if (type === 'moov') {
          if (at + size > file.size) throw fail('cut-short');
          if (size > 4e8) throw fail('odd', 'huge header');
          known = true; moov = await view(file, at, at + size);
        }
        at += size;
      }
      if (!moov) throw fail(known && (media || at > file.size) ? 'cut-short' : 'not-video');
      const top = boxes(moov, 0, moov.byteLength)[0], mvhd = kid(moov, top, 'mvhd');
      if (!mvhd) throw fail('odd', 'no movie header');
      if (bits.length && bits[bits.length - 1][1] >= file.size) bits.pop();     /* the last piece has no contents: it stopped there */
      const pieces = bits.length ? await fragments(file, moov, top, bits) : null;
      const v = moov.getUint8(mvhd.in), scale = moov.getUint32(mvhd.in + (v ? 20 : 12)) || 1, qt = brand === 'qt  ' || !brand;
      const made = v ? moov.getUint32(mvhd.in + 8) : moov.getUint32(mvhd.in + 4);
      const all = boxes(moov, top.in, top.end).filter((b) => b.type === 'trak').map((b) => track(moov, b, scale, qt, pieces)).filter(Boolean);
      const video = all.filter((t) => t.kind === 'vide').sort((x, y) => y.n - x.n)[0], sound = all.filter((t) => t.kind === 'soun');
      if (!video) throw fail('no-picture');
      if (!pieces) for (const t of [video, ...sound]) for (let i = 0; i < t.n; i++) if (t.off[i] + t.size[i] > file.size) throw fail('cut-short');
      const m = finish({ file, made, tracks: [video, ...sound] });
      if (!(m.end > 0) || !m.frames) throw fail('odd', 'no length');
      /* Most of what the file holds belongs to nothing found here: then something is stored in a way this doesn't know, and a
         part of the recording would be lost without a word. */
      if (m.bytes < media * 0.5 && media > 1e6) throw fail('odd', 'not all of it');
      return m;
    }
    /* WebM and MKV, which browsers and some recorders write. Everything in them is an element: a name, a size, the contents.
       They seldom say where their pictures are, so they are read from front to back. What comes out looks like the tracks of
       an MP4, descriptions included, and is treated like one from there on. */
    async function openWebm(file) {
      const SIZE = 8388608, INSIDE = [0x1A45DFA3, 0x18538067, 0x1549A966, 0x1654AE6B, 0xAE, 0xE0, 0xE1, 0x1F43B675, 0xA0];     /* elements that hold others we need */
      let held = new Uint8Array(0), from = 0, at = 0, unit = 1e6, base = 0, t = null, last = null, kind = '', length = 0; const all = [];
      const get = async (a, n) => { if (a < from || a + n > from + held.length) { held = new Uint8Array(await file.slice(a, a + Math.max(n, SIZE)).arrayBuffer()); from = a; } return held.subarray(a - from, a - from + n); };
      const int = (b) => b.reduce((n, x) => n * 256 + x, 0), long = (x) => Math.clz32(x) - 23;     /* how many bytes a number has stands in its first bits */
      while (at + 2 <= file.size) {
        const h = await get(at, 12), a = long(h[0]), b = long(h[a]); if (a > 4 || b > 8 || a + b > h.length) break;
        const id = int(h.subarray(0, a)), bits = h.slice(a, a + b); bits[0] &= 255 >> b; const start = at + a + b;
        const size = int(bits);
        if (INSIDE.indexOf(id) >= 0) { if (id === 0xAE) all.push(t = { list: [], entry: size < 1e7 ? (await get(at, a + b + size)).slice() : null }); at = start; continue; }
        if (start + size > file.size) break;
        const now = () => get(start, size);
        if (id === 0x4282) kind = String.fromCharCode(...await now());
        else if (id === 0x2AD7B1) unit = int(await now());
        else if (id === 0xE7) base = int(await now());
        else if (id === 0x4489) { const x = await view(file, start, start + size); length = size === 8 ? x.getFloat64(0) : x.getFloat32(0); }
        else if (t && id === 0xD7) t.id = int(await now());
        else if (t && id === 0x83) t.type = int(await now());
        else if (t && id === 0x86) t.codec = String.fromCharCode(...await now());
        else if (t && id === 0x63A2) t.conf = (await now()).slice();
        else if (t && id === 0xB0) t.w = int(await now());
        else if (t && id === 0xBA) t.h = int(await now());
        else if (t && id === 0x9F) t.many = int(await now());
        else if (t && id === 0x56AA) t.late = int(await now()) / 1e9;     /* what comes out of the sound's decoder first is nothing yet: that long */
        else if (t && id === 0xB5) { const x = await view(file, start, start + size); t.hz = size === 8 ? x.getFloat64(0) : x.getFloat32(0); }
        else if (id === 0x6D80) throw fail('odd', 'packed');
        else if (id === 0xFB && last) last[2] = 0;
        else if (id === 0xA3 || id === 0xA1) {
          const x = await get(start, Math.min(size, 12)), k = long(x[0]), no = int(x.subarray(0, k)) - 2 ** (7 * k), own = all.find((y) => y.id === no); if (x[k + 2] & 6) throw fail('odd', 'laced');
          last = [start + k + 3, size - k - 3, id === 0xA1 ? 1 : x[k + 2] >> 7, (base + ((x[k] << 8 | x[k + 1]) << 16 >> 16)) * unit / 1e9]; if (own) own.list.push(last);
        }
        at = start + size;
      }
      if (file.size - at > Math.max(1e6, file.size / 50)) throw fail(all.length ? 'cut-short' : 'not-video');
      const seen = all.filter((x) => x.list.length), video = seen.filter((x) => x.type === 1).sort((x, y) => y.list.length - x.list.length)[0], sound = seen.filter((x) => x.type === 2);
      if (!all.length) throw fail(kind ? 'cut-short' : 'not-video'); if (!video) throw fail(sound.length ? 'no-picture' : 'cut-short');
      const raw = video.codec === 'V_MPEG4/ISO/AVC' && !(video.conf && video.conf.length) ? await cooked(video, file) : null, made = []; for (const x of [raw || video, ...sound]) made.push(await plainly(x, file));
      /* How long it is stands in a complete file, unless a browser wrote it. That tells how long the last picture stays. Nothing
         is cut off because of it. */
      length = length * unit / 1e9; if (at >= file.size && length > shown(made[0], made[0].n - 1) + 1e-3) made[0].b = length;
      const webm = !raw && /^V_(VP8|VP9|AV1)$/.test(video.codec) && sound.every((x) => x.codec === 'A_OPUS') && [video, ...sound].every((x) => x.entry && x.id < 127);
      return { ...finish({ file: raw ? new Blob([file, raw.blob]) : file, made: 0, tracks: made }), kind, entries: webm ? [video, ...sound].map((x) => ({ id: x.id, entry: x.entry, late: x.late || 0 })) : null };
    }
    /* Browsers put H.264 into a WebM raw: without a description, and with marks between its units where an MP4 has their lengths.
       Here the marks become lengths, so it can be cut like any other. The pictures themselves stay what they are. The new data
       is thought of as standing behind the file's own. */
    async function cooked(x, file) {
      const read = reader(file), w = writer(), list = [], sets = {}; let at = file.size;
      for (const [off, size, key, time] of x.list) {
        const b = await read(off, size), units = []; let z = 0;
        for (let i = 0; i + 2 < b.length;) { if (b[i + 2] > 1) i += 3; else if (b[i + 2] === 1 && !b[i] && !b[i + 1]) { units.push(i + 3); i += 3; } else i++; }
        units.forEach((u, k) => {
          let end = k + 1 < units.length ? units[k + 1] - 3 : b.length; while (k + 1 < units.length && end > u && !b[end - 1]) end--;
          const kind = b[u] & 31, own = kind === 7 || kind === 8 ? b.slice(u, end) : null; if (own) { if (!sets[kind]) sets[kind] = own; if (same(sets[kind], own)) return; }     /* these stand in the description */
          w.add(w32(end - u)); w.add(b.subarray(u, end)); z += 4 + end - u;
        });
        if (z) list.push([at, z, key, time]); at += z;
      }
      const [s, p] = [sets[7], sets[8]]; if (!s || !p) throw fail('odd', 'no description');
      return { ...x, list, blob: w.end(), conf: cat([Uint8Array.of(1, s[1], s[2], s[3], 255, 225), w16(s.length), s, Uint8Array.of(1), w16(p.length), p, [100, 110, 122, 144].indexOf(s[1]) >= 0 ? Uint8Array.of(253, 248, 248, 0) : none(0)]) };
    }
    /* One of its tracks, described the MP4 way. */
    async function plainly(x, file) {
      const V = x.type === 1, c = x.conf || none(0), late = x.late || 0, ticks = x.list.map((y) => Math.round((y[3] - late) * CLOCK)), order = [...ticks].sort((a, b) => a - b), n = ticks.length; let sample = null;
      if (V) {
        const [type, conf] = { 'V_MPEG4/ISO/AVC': ['avc1', 'avcC'], 'V_MPEGH/ISO/HEVC': ['hvc1', 'hvcC'], V_AV1: ['av01', 'av1C'], V_VP9: ['vp09'], V_VP8: ['vp08'] }[x.codec] || [];
        if (type && (!conf || c.length)) { const b = type === 'vp09' ? (await view(file, x.list[0][0], x.list[0][0] + 1)).getUint8(0) : 0, kind = b >> 5 & 1 | b >> 3 & 2; sample = frame(type, x.w, x.h, conf ? box(conf, c) : box('vpcC', w32(0x1000000), Uint8Array.of(kind, 51, (kind > 1 ? 10 : 8) << 4 | (kind & 1 ? 6 : 2), 2, 2, 2, 0, 0))); }
      } else if (x.codec === 'A_AAC' && c.length) sample = voice(Math.round(x.hz), c, x.many || 1);
      else if (x.codec === 'A_OPUS') { const d = c.length >= 19 ? new DataView(c.buffer, c.byteOffset) : null; sample = box('Opus', none(6), w16(1), none(8), w16(x.many || 1, 16, 0, 0), w32(48000 * 65536), box('dOps', Uint8Array.of(0, x.many || 1), w16(d ? d.getUint16(10, true) : 312), w32(d ? d.getUint32(12, true) : 48000), w16(d ? d.getUint16(16, true) : 0), c.length > 18 ? c.subarray(18) : none(1))); }
      if (!sample) throw fail('odd', x.codec);
      const all = listed(x.list.map((y, i) => [y[0], y[1], order[i], ticks[i] - order[i], y[2], 1]), order[n - 1] + (n > 1 ? Math.max(1, Math.min(CLOCK / 2, Math.round((order[n - 1] - order[0]) / (n - 1)))) : CLOCK / 30));
      return { ...all, kind: V ? 'vide' : 'soun', scale: CLOCK, shift: 0, a: Math.max(0, order[0] / CLOCK), b: all.dts[n] / CLOCK, late, stsd: box('stsd', w32(0, 1), sample), lang: 0x55C4, head: { flags: 3, layer: 0, group: 0, volume: V ? 0 : 0x100, shape: cat([UNIT, w32((x.w || 0) * 65536, (x.h || 0) * 65536)]) }, qt: false };
    }
    /* Some recorders fill every picture up to the same size, with data that means nothing. Where that is so, it's left out: the
       pictures stay what they are, bit by bit. A few of them show whether it's worth looking at all. */
    async function slim(m) {
      const v = m.tracks[0], d = new DataView(v.stsd.buffer, v.stsd.byteOffset, v.stsd.byteLength), avc = /^avc/.test(m.codec), set = boxes(d, boxes(d, 16, v.stsd.length)[0].at + 86, boxes(d, 16, v.stsd.length)[0].end).find((k) => k.type === (avc ? 'avcC' : 'hvcC'));
      if (!set || (!avc && !/^h(vc|ev)1$/.test(m.codec)) || (d.getUint8(set.in + (avc ? 4 : 21)) & 3) !== 3) return m;
      const kept = (b) => { let end = 0; for (let at = 0; at + 4 < b.length;) { const next = at + 4 + (b[at] * 16777216 + (b[at + 1] << 16 | b[at + 2] << 8 | b[at + 3])); if (next > b.length) return b.length; if ((avc ? b[at + 4] & 31 : b[at + 4] >> 1 & 63) !== (avc ? 12 : 38)) end = next; at = next; } return end || b.length; };
      let all = 0, some = 0; for (let k = 0; k < Math.min(40, v.n); k++) { const i = Math.floor(k * v.n / Math.min(40, v.n)); all += v.size[i]; some += kept(new Uint8Array(await m.file.slice(v.off[i], v.off[i] + v.size[i]).arrayBuffer())); }
      if (some > all * 0.95) return m;
      const read = reader(m.file), size = new Uint32Array(v.n); for (let i = 0; i < v.n; i++) size[i] = kept(await read(v.off[i], v.size[i]));
      return finish({ ...m, starts: null, tracks: [{ ...v, size }, ...m.tracks.slice(1)] });
    }
    /* Hidden sound at the start of a part is counted in samples by some players, not in ticks. So the clock of a sound track is
       its sample rate (or half or twice of it: some sound is stored that way). And with ten million ticks a second, as some
       programs have it, a few minutes are too many ticks for the tables of a part. */
    function tuned(t) {
      let hz = t.kind === 'soun' && t.stsd.length > 52 ? new DataView(t.stsd.buffer, t.stsd.byteOffset).getUint32(48) / 65536 : 0; if (!(hz >= 8000)) hz = t.scale > 2e5 ? CLOCK : t.scale; if ([1, 2, 0.5].indexOf(t.scale / hz) >= 0) return t;
      const to = (x) => Math.round(x * hz / t.scale), dts = t.dts.map(to); return { ...t, scale: hz, dts, cts: t.cts && t.cts.map((c, i) => to(t.dts[i] + c) - dts[i]) };
    }
    /* What the page shows about a recording, worked out from its tracks. */
    function finish(m) {
      m.tracks = m.tracks.map(tuned); const v = m.tracks[0], d = new DataView(v.stsd.buffer, v.stsd.byteOffset, v.stsd.byteLength), e = 16;
      const r = new DataView(v.head.shape.buffer, v.head.shape.byteOffset, v.head.shape.byteLength);
      m.codec = four(d, e + 4); m.w = Math.round(r.getUint32(36) / 65536) || d.getUint16(e + 32); m.h = Math.round(r.getUint32(40) / 65536) || d.getUint16(e + 34);
      m.turned = r.getInt32(0) === 0 && r.getInt32(4) !== 0;     /* stored sideways, shown upright */
      m.start = 0; m.end = Math.max(...m.tracks.map((t) => t.b));
      m.frames = 0; let first = Infinity; for (let i = 0; i < v.n; i++) { const t = shown(v, i); if (t < first) first = t; if (t >= v.a - EPS && t < v.b - EPS) m.frames++; }
      if (first > v.a && first < v.b) v.a = first;     /* the picture starts later than the sound: said clearly, every player keeps to it */
      m.bytes = sum(m.tracks.map((t) => sum(t.size)));
      return m;
    }
    /* When a sample is shown, in seconds from the start of the recording. */
    const shown = (t, i) => (t.dts[i] + (t.cts ? t.cts[i] : 0)) / t.scale + t.shift;

    /* ---------- writing ---------- */
    const cat = (list) => { let n = 0; for (const x of list) n += x.length; const out = new Uint8Array(n); n = 0; for (const x of list) { out.set(x, n); n += x.length; } return out; };
    const w32 = (...v) => { const a = new Uint8Array(v.length * 4), d = new DataView(a.buffer); v.forEach((x, i) => d.setUint32(i * 4, x >>> 0)); return a; };
    const w16 = (...v) => { const a = new Uint8Array(v.length * 2), d = new DataView(a.buffer); v.forEach((x, i) => d.setUint16(i * 2, x)); return a; };
    const list32 = (a) => { const out = new Uint8Array(a.length * 4), d = new DataView(out.buffer); for (let i = 0; i < a.length; i++) d.setUint32(i * 4, a[i] >>> 0); return out; };
    const word = (s) => Uint8Array.from(s, (c) => c.charCodeAt(0));
    const box = (type, ...kids) => { const body = cat(kids); return cat([w32(body.length + 8), word(type), body]); };
    /* Puts bytes together, eight megabytes at a time: a browser keeps blobs out of the page's memory. */
    function writer() {
      const out = [], buf = new Uint8Array(8388608); let n = 0; const flush = () => { if (n) out.push(new Blob([buf.subarray(0, n)])); n = 0; };
      return { add(x) { for (let at = 0; at < x.length;) { const k = Math.min(x.length - at, buf.length - n); buf.set(x.subarray(at, at + k), n); n += k; at += k; if (n === buf.length) flush(); } }, end(type) { flush(); return new Blob(out, { type }); } };
    }
    /* A new file from bytes and stretches of the recording ({ a, b }: from where to where). A few stretches are only pointed at,
       which takes no time and no memory. Following thousands of them would take a browser minutes, so those are copied: but only
       when the part is wanted (write), not for every size that is tried. */
    function bind(file, bits, type) {
      const mime = { mp4: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm' }[type], far = (x) => 'a' in x;
      return {
        type, size: sum(bits.map((x) => (far(x) ? x.b - x.a : x.length))), blob: bits.length < 400 ? new Blob(bits.map((x) => (far(x) ? file.slice(x.a, x.b) : x)), { type: mime }) : null,
        async write() { const read = reader(file), w = writer(); for (const x of bits) w.add(far(x) ? await read(x.a, x.b - x.a) : x); return w.end(mime); }
      };
    }
    const none = (n) => new Uint8Array(n), sum = (list) => { let n = 0; for (const x of list) n += x; return n; };
    const UNIT = w32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000);

    /* A MOV describes its sound and colours in its own way. Written the MP4 way, the parts are MP4 files that play
       everywhere. Null when the sound has no MP4 form (then the parts stay MOV files). */
    function plain(t) {
      if (!t.qt) return t.stsd;
      const d = new DataView(t.stsd.buffer, t.stsd.byteOffset, t.stsd.byteLength), out = [];
      for (const e of boxes(d, 16, t.stsd.length)) {
        if (t.kind === 'soun') {
          const ver = d.getUint16(e.at + 16), more = e.at + 36 + (ver === 1 ? 16 : ver === 2 ? 36 : 0), esds = kid(d, { in: more, end: e.end }, 'esds') || kid(d, { in: more, end: e.end }, 'wave', 'esds');
          if (e.type !== 'mp4a' || !esds) return null;
          const ch = ver === 2 ? d.getUint32(e.at + 48) : d.getUint16(e.at + 24), hz = ver === 2 ? d.getFloat64(e.at + 40) : d.getUint32(e.at + 32) / 65536;
          out.push(box('mp4a', none(6), w16(1), none(8), w16(ch, 16, 0, 0), w32(hz < 65536 ? Math.round(hz) * 65536 : 0), raw(d, esds.at, esds.end)));
        } else {
          const kids = boxes(d, e.at + 86, e.end).filter((k) => !/^(fiel|gama)$/.test(k.type)).map((k) => (k.type === 'colr' && four(d, k.in) === 'nclc') ? box('colr', word('nclx'), raw(d, k.in + 4, k.in + 10), none(1)) : raw(d, k.at, k.end));
          out.push(box(e.type, raw(d, e.at + 8, e.at + 86), ...kids));
        }
      }
      return box('stsd', w32(0, out.length), ...out);
    }

    /* Runs of equal values, as [how many, value] pairs. */
    const packed = (get, n) => { const out = []; for (let i = 0; i < n; i++) { const v = get(i), k = out.length; if (k && out[k - 1] === v) out[k - 2]++; else out.push(1, v); } return out; };

    /* One file from chosen samples: [{ t: track, idx: sample numbers, lead, media, len }]. */
    function pack(file, made, list) {
      /* Which stretches of the recording hold these samples. Small gaps between them come along. */
      const runs = [];
      for (const { t, idx } of list) {
        let a = -1, b = -1;
        for (let k = 0; k < idx.length; k++) { const o = t.off[idx[k]], z = t.size[idx[k]]; if (!z) continue; if (o === b) b += z; else { if (a >= 0) runs.push([a, b]); a = o; b = o + z; } }
        if (a >= 0) runs.push([a, b]);
      }
      runs.sort((x, y) => x[0] - y[0]);
      const cuts = [];
      for (const r of runs) { const l = cuts[cuts.length - 1]; if (l && r[0] <= l[1] + 256) l[1] = Math.max(l[1], r[1]); else cuts.push([r[0], r[1], 0]); }
      let body = 0; for (const c of cuts) { c[2] = body; body += c[1] - c[0]; }
      const moved = (o) => { let lo = 0, hi = cuts.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (cuts[m][0] <= o) lo = m; else hi = m - 1; } return o - cuts[lo][0] + cuts[lo][2]; };

      const wide = body > 4e9, isos = list.map((p) => plain(p.t)), iso = isos.every(Boolean);
      const traks = list.map(({ t, idx, lead, media, len }, id) => {
        const n = idx.length, V = t.kind === 'vide', at = [], per = [];
        for (let k = 0, held = 0; k < n; k++) {
          const i = idx[k], j = idx[k - 1];
          if (k && (per[per.length - 1][0] < 64 || held < 65536) && t.off[i] === t.off[j] + t.size[j] && t.desc[i] === t.desc[j]) { per[per.length - 1][0]++; held += t.size[i]; } else { at.push(moved(t.off[i])); per.push([1, t.desc[i]]); held = t.size[i]; }
        }
        const stsc = []; per.forEach((p, c) => { const k = stsc.length; if (!k || stsc[k - 2] !== p[0] || stsc[k - 1] !== p[1]) stsc.push(c + 1, p[0], p[1]); });
        /* The last picture stays until the part ends. In the order of decoding it may be over before that. */
        const end = V ? Math.max(t.dts[idx[n - 1] + 1], t.dts[idx[0]] + media + Math.round(len * t.scale) - (t.cts ? t.cts[idx[n - 1]] : 0)) : t.dts[idx[n - 1] + 1], stts = packed((k) => (k + 1 < n ? t.dts[idx[k + 1]] : end) - t.dts[idx[k]], n);
        const keys = []; if (t.key) for (let k = 0; k < n; k++) if (t.key[idx[k]]) keys.push(k + 1);
        const ctts = t.cts ? packed((k) => t.cts[idx[k]], n) : null, zero = !ctts || ctts.every((x, k) => !(k & 1) || !x);
        const ticks = (s) => Math.round(s * CLOCK), total = ticks(lead) + ticks(len);
        const edits = lead > EPS ? w32(0, 2, ticks(lead), -1, 0x10000, ticks(len), media, 0x10000) : w32(0, 1, ticks(len), media, 0x10000);
        const tables = [iso ? isos[id] : t.stsd, box('stts', w32(0, stts.length / 2), list32(stts))];
        if (!zero) tables.push(box('ctts', w32(ctts.some((x, k) => (k & 1) && x < 0) ? 0x1000000 : 0, ctts.length / 2), list32(ctts)));
        if (t.key && keys.length < n) tables.push(box('stss', w32(0, keys.length), list32(keys)));
        tables.push(box('stsc', w32(0, stsc.length / 3), list32(stsc)), idx.every((i) => t.size[i] === t.size[idx[0]]) ? box('stsz', w32(0, t.size[idx[0]], n)) : box('stsz', w32(0, 0, n), list32(idx.map((i) => t.size[i]))));
        const spots = (base) => wide ? box('co64', w32(0, at.length), list32(at.flatMap((o) => [Math.floor((o + base) / 4294967296), (o + base) % 4294967296]))) : box('stco', w32(0, at.length), list32(at.map((o) => o + base)));
        return {
          total, write: (base) => box('trak',
            box('tkhd', w32(t.head.flags | 1, made, made, id + 1, 0, total, 0, 0), w16(t.head.layer, t.head.group, t.head.volume, 0), t.head.shape),
            box('edts', box('elst', edits)),
            box('mdia', box('mdhd', w32(0, made, made, t.scale, end - t.dts[idx[0]]), w16(t.lang, 0)), box('hdlr', w32(0, 0), word(t.kind), none(13)),
              box('minf', V ? box('vmhd', w32(1), none(8)) : box('smhd', w32(0), none(4)), box('dinf', box('dref', w32(0, 1), box('url ', w32(1)))), box('stbl', ...tables, spots(base)))))
        };
      });
      const long = Math.max(...traks.map((t) => t.total));
      const top = box('ftyp', word(iso ? 'isom' : 'qt  '), w32(512), word(iso ? 'isomiso2mp41' : 'qt  '));
      const moov = (base) => box('moov', box('mvhd', w32(0, made, made, CLOCK, long, 0x10000), w16(0x100), none(10), UNIT, none(24), w32(list.length + 1)), ...traks.map((t) => t.write(base)));
      const mdat = wide ? cat([w32(1), word('mdat'), w32(Math.floor((body + 16) / 4294967296), (body + 16) % 4294967296)]) : cat([w32(body + 8), word('mdat')]);
      const start = top.length + moov(0).length + mdat.length;
      return bind(file, [top, moov(start), mdat, ...cuts.map(([a, b]) => ({ a, b }))], iso ? 'mp4' : 'mov');
    }

    /* A WebM from chosen samples, for a recording that is one. Its tracks are described exactly as in the recording. A sample
       belongs to the part in which it starts, so each is there once. */
    function packWebm(m, list, from, to) {
      const id = (n) => { const out = []; do { out.unshift(n % 256); n = Math.floor(n / 256); } while (n); return Uint8Array.from(out); }, whole = (n) => w32(Math.floor(n / 4294967296), n % 4294967296);
      const size = (n) => { if (n < 127) return Uint8Array.of(128 | n); const b = whole(n); b[0] = 1; return b; }, el = (name, ...kids) => { const body = cat(kids); return cat([id(name), size(body.length), body]); }, float = (x) => { const b = new Uint8Array(8); new DataView(b.buffer).setFloat64(0, x); return b; };
      /* In order of time, but a track always keeps its own order, even where its times jump back a little. */
      const all = []; for (const { t, idx } of list) { const { id: no, late } = m.entries[m.tracks.indexOf(t)]; let on = 0; for (const i of idx) if (from <= m.start || shown(t, i) >= from - EPS) { const ms = Math.round((shown(t, i) + late - from) * 1000); on = Math.max(on, ms); all.push([on, t, i, no, ms]); } }
      const V = m.tracks[0]; all.sort((x, y) => x[0] - y[0] || (y[1] === V) - (x[1] === V));
      /* Clusters of a few seconds, starting with a key frame where there is one. Only those are in the index (and the first):
         a player jumps to a place in there and starts to decode. */
      const groups = []; for (const x of all) { const g = groups[groups.length - 1], key = x[1] === V && (!V.key || !!V.key[x[2]]); if (!g || key || x[0] - g.at > 5000) groups.push({ at: x[0], key, list: [x] }); else g.list.push(x); }
      const body = [], cues = []; let at = 0;
      for (const g of groups) {
        const bits = [el(0xE7, w32(g.at))]; let n = bits[0].length;
        for (const [, t, i, no, ms] of g.list) { const z = t.size[i], h = cat([id(0xA3), size(z + 4), Uint8Array.of(128 | no), w16(ms - g.at), Uint8Array.of(!t.key || t.key[i] ? 128 : 0)]); bits.push(h, { a: t.off[i], b: t.off[i] + z }); n += h.length + z; }
        const h = cat([id(0x1F43B675), size(n)]); if (g.key || !cues.length) cues.push([g.at, at]); body.push(h, ...bits); at += h.length + n;
      }
      const info = el(0x1549A966, el(0x2AD7B1, id(1000000)), el(0x4489, float((to - from) * 1000)), el(0x4D80, word('Honeycomb Hub')), el(0x5741, word('Honeycomb Hub'))), tracks = el(0x1654AE6B, ...m.entries.map((x) => x.entry));
      const index = (base) => el(0x1C53BB6B, ...cues.map(([ms, p]) => el(0xBB, el(0xB3, w32(ms)), el(0xB7, el(0xF7, id(m.entries[0].id)), el(0xF1, whole(base + p)))))), front = info.length + tracks.length + index(0).length;
      const top = el(0x1A45DFA3, el(0x4286, id(1)), el(0x42F7, id(1)), el(0x42F2, id(4)), el(0x42F3, id(8)), el(0x4282, word('webm')), el(0x4287, id(4)), el(0x4285, id(2)));
      return bind(m.file, [top, id(0x18538067), size(front + at), info, tracks, index(front), ...body], 'webm');
    }

    /* ---------- splitting ---------- */
    /* The places a part can start: every key frame, with how many bytes of the recording come before it. */
    function starts(m) {
      if (m.starts) return m.starts;
      const [v, ...sound] = m.tracks, out = [], next = sound.map(() => 0);
      let before = 0, heard = 0;
      for (let i = 0; i < v.n; i++) {
        if (!v.key || v.key[i]) {
          const t = shown(v, i);
          sound.forEach((s, k) => { while (next[k] < s.n && shown(s, next[k]) < t - EPS) heard += s.size[next[k]++]; });
          if (t > v.a + EPS && t < v.b - EPS && (!out.length || t > out[out.length - 1].t)) out.push({ t, i, bytes: before + heard });
        }
        before += v.size[i];
      }
      return (m.starts = out);
    }
    /* The samples a part needs to show [s, e): from the key frame before it, and a little sound before it, which a
       player needs to begin cleanly and which the edit list hides. */
    function pick(t, s, e) {
      const idx = [];
      let first = 0;
      if (t.kind === 'vide') {
        for (let i = 0; i < t.n; i++) { if (t.key && !t.key[i]) continue; const x = shown(t, i); if (x <= s + EPS) first = i; else if (x > s + 1) break; }
        const t0 = shown(t, first); let last = first;
        for (let i = first; i < t.n; i++) { const x = shown(t, i); if (x < e - EPS) last = i; else if (i > last + 48) break; }
        for (let i = first; i <= last; i++) if (!(first && i > first && shown(t, i) < t0 - EPS)) idx.push(i);
      } else {
        let lo = 0, hi = t.n - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (shown(t, mid) <= s + EPS) lo = mid; else hi = mid - 1; }
        let i = Math.max(0, lo - 3); if (t.late && s <= t.a + EPS) while (i && shown(t, i) > s - t.late - 0.001) i--;     /* the recording's own beginning comes along whole */
        for (; i < t.n && shown(t, i) < e - EPS; i++) idx.push(i);
      }
      return idx;
    }
    function part(m, from, to, mp4) {
      const list = [];
      for (const t of m.tracks) {
        const s = Math.max(from, t.a), e = Math.min(to, t.b);
        if (e - s < 1e-3) continue;
        const idx = pick(t, s, e);
        if (idx.length) list.push({ t, idx, lead: s - from, media: Math.max(0, Math.round((s - t.shift) * t.scale - t.dts[idx[0]])), len: e - s });
      }
      const f = m.entries && !mp4 ? packWebm(m, list, from, to) : pack(m.file, m.made, list), v = list[0];
      return { ...f, from, to, ends: v.t.kind === 'vide' ? [v.idx[0], v.idx[v.idx.length - 1]] : null };
    }
    /* n parts of about the same size, or null when the recording has too few places to cut. */
    function split(m, n) {
      const at = starts(m), cuts = [];
      if (at.length < n - 1) return null;
      for (let k = 1, i = 0; k < n; k++, i++) {
        const want = m.bytes * k / n, last = at.length - (n - k);     /* leaves a place for each cut still to come */
        while (i < last && Math.abs(at[i + 1].bytes - want) <= Math.abs(at[i].bytes - want)) i++;
        cuts.push(at[i].t);
      }
      const t = [m.start, ...cuts, m.end];
      return t.slice(1).map((to, k) => part(m, t[k], to));
    }
    /* As few parts as keep each one under the limit. Filling each part as far as it goes shows how many it takes. If that
       many parts of about the same size fit as well, it's those: nobody wants a last part of three seconds. Null when a
       stretch between two key frames alone is over the limit. With all, the parts come anyway. Such a stretch is cut where the
       limit is, because only the start of a part needs a key frame, not its end. What's left of it has none: that part is
       marked as heavy. It still holds the stretch from its key frame on, and hides what isn't its own. */
    function fewest(m, limit, all) {
      const at = [...starts(m), { t: m.end, bytes: m.bytes }], full = [];
      for (let from = m.start, was = 0, k = 0; k < at.length;) {
        let { p, j } = farthest(m, from, was, at, k, limit);
        if (p.size > limit) {
          if (!all) return null;
          const t = reach(m, from, at[j].t, limit); if (t) full.push(part(m, from, t)); p = Object.assign(part(m, t || from, at[j].t, true), { heavy: true });
        }
        full.push(p); from = at[j].t; was = at[j].bytes; k = j + 1;
      }
      const even = full.length > 1 && !full.some((p) => p.heavy) && split(m, full.length);
      return even && even.every((p) => p.size <= limit) ? even : full;
    }
    /* The farthest of these places that a part from here can go to, or the next one if even that is too far. A part's own lists
       count, too, and with very many small pictures they are a good share of it. Each try shows how much, so that a few are
       enough among thousands of places. */
    function farthest(m, from, was, at, k, limit) {
      let hi = k + 1; while (hi < at.length && at[hi].bytes - was <= limit) hi++;
      for (let lo = k, j = hi - 1, best = null, n = 0; ; n++) {
        const p = part(m, from, at[j].t), share = p.size / Math.max(1, at[j].bytes - was);
        if (p.size <= limit) { best = { p, j }; lo = j + 1; } else if (j === k) return { p, j }; else hi = j;
        if (lo >= hi) return best;
        j = n > 5 ? (lo + hi) >> 1 : lo; if (n <= 5) while (j + 1 < hi && (at[j + 1].bytes - was) * share <= limit) j++;
      }
    }
    /* How far a part can go from here without getting too big. A second is left for the next one, or a quarter of what's there. */
    function reach(m, from, to, limit) {
      const v = m.tracks[0], end = to - Math.min(1, (to - from) / 4), at = pick(v, from, to).map((i) => shown(v, i)).filter((t) => t > from + EPS && t < end).sort((a, b) => a - b);
      let lo = 0, hi = at.length - 1, best = 0; while (lo <= hi) { const k = (lo + hi) >> 1; if (part(m, from, at[k]).size <= limit) { best = at[k]; lo = k + 1; } else hi = k - 1; }
      return best;
    }
    /* Reads the parts back: every picture is there once, the times add up, and each part's first and last picture are
       the recording's own, byte for byte. Parts that had to wait for it are written here. */
    async function check(m, parts) {
      const picture = async (x, i) => { const t = x.tracks[0]; return new Uint8Array(await x.file.slice(t.off[i], t.off[i] + t.size[i]).arrayBuffer()); };
      const same = (a, b) => { let i = a.length === b.length ? a.length : -1; while (i > 0 && a[i - 1] === b[i - 1]) i--; return i === 0; };
      let frames = 0, long = 0;
      for (const p of parts) {
        if (!p.blob) p.blob = await p.write();
        let q; try { q = await open(p.blob); } catch (e) { if (typeof e.code === 'string') return false; throw e; }
        frames += q.frames; long += q.end;
        if (!same(await picture(q, 0), await picture(m, p.ends[0])) || !same(await picture(q, q.tracks[0].n - 1), await picture(m, p.ends[1]))) return false;
        /* A WebM part has no sound track to speak of where the recording has nothing but a gap. */
        const n = m.tracks.filter((t) => Math.min(p.to, t.b) - Math.max(p.from, t.a) >= 1e-3).length; if (p.type === 'webm' ? q.tracks.length > n : q.tracks.length !== n) return false;
      }
      return frames === m.frames && Math.abs(long - m.end) < 0.05 * parts.length;
    }

    /* ---------- making it smaller ---------- */
    const UA = (typeof navigator === 'object' && navigator.userAgent) || '';
    const APPLE = /AppleWebKit/.test(UA) && !/Chrom|Android/.test(UA);     /* Safari, and every browser on an iPhone */
    const PHONE = /Android|iPhone|iPad|Mobi/.test(UA);

    /* What the browser's decoder needs to know, from the recording's own description of its picture. */
    function described(t) {
      const d = new DataView(t.stsd.buffer, t.stsd.byteOffset, t.stsd.byteLength), hex = (n) => n.toString(16).padStart(2, '0');
      return boxes(d, 16, t.stsd.length).map((e) => {
        const kids = boxes(d, e.at + 86, e.end), has = (x) => kids.find((k) => k.type === x), a = has('avcC'), h = has('hvcC'), o = has('av1C'), p = has('vpcC'), c = a || h || o || p;
        if (!c) return null;
        const b = (k) => d.getUint8(c.in + k);
        let codec;
        /* Browsers leave the level of VP9 open. */
        if (p) return { codec: e.type === 'vp08' ? 'vp8' : `vp09.0${b(4)}.${b(5) || 51}.${String(b(6) >> 4).padStart(2, '0')}`, codedWidth: d.getUint16(e.at + 32), codedHeight: d.getUint16(e.at + 34) };
        if (a) codec = 'avc1.' + hex(b(1)) + hex(b(2)) + hex(b(3));
        else if (h) {
          let flags = d.getUint32(c.in + 2), back = 0; for (let k = 0; k < 32; k++) { back = back * 2 + (flags & 1); flags >>>= 1; }
          const more = [6, 7, 8, 9, 10, 11].map(b); while (more.length && !more[more.length - 1]) more.pop();
          codec = ['hvc1', ['', 'A', 'B', 'C'][b(1) >> 6] + (b(1) & 31), back.toString(16).toUpperCase(), (b(1) & 32 ? 'H' : 'L') + b(12), ...more.map((x) => x.toString(16).toUpperCase())].join('.');
        } else codec = `av01.${b(1) >> 5}.${String(b(1) & 31).padStart(2, '0')}${b(2) >> 7 ? 'H' : 'M'}.${b(2) & 64 ? (b(2) & 32 ? '12' : '10') : '08'}`;
        return { codec, codedWidth: d.getUint16(e.at + 32), codedHeight: d.getUint16(e.at + 34), description: raw(d, c.in, c.end) };
      });
    }

    /* How many points the pictures really have. A file can say that they're shown smaller. */
    const points = (m) => { const s = m.tracks[0].stsd, d = new DataView(s.buffer, s.byteOffset), p = [d.getUint16(48), d.getUint16(50)]; return p.every(Boolean) ? p : [m.w, m.h]; };
    /* The size of the smaller copy's picture. Its short side has o.side pixels at most, never more than the recording's, and
       both sides are even, as encoders ask: a recording that keeps its size loses a line at the edge for that, so that its
       words aren't redrawn. rate: the most bits a second it may take. Words on a still page need far fewer;
       this is for the stretches where a lot moves. Fewer points need fewer bits, but not in proportion (to the power of
       0.75, the encoders' usual rule), and it takes three quarters of the recording's own bits at most, unless that would
       be too few for sharp words. */
    function smaller(m, o) {
      const all = points(m), side = Math.min(...all), by = side > o.side ? o.side / side : 1, [w, h] = all.map((x) => 2 * Math.max(1, by < 1 ? Math.round(x * by / 2) : x >> 1));
      const fps = m.frames / m.end; if (o.rate) return { w, h, fps, rate: Math.round(o.rate) };
      return { w, h, fps, rate: Math.round(Math.max(o.least || 1e4, Math.min(sum(m.tracks[0].size) * 8 / m.end * 0.75, o.bits * (w * h / (1080 * 1920)) ** 0.75))) };
    }
    async function encoding(to, o, hard) {
      /* The level says how big the pictures are, and how many of them come in a second. Both in squares of 16 points. */
      const mb = Math.ceil(to.w / 16) * Math.ceil(to.h / 16), fps = Math.min(o.fps, to.fps), level = [['1f', 3600, 108e3], ['20', 5120, 216e3], ['28', 8192, 245760], ['2a', 8704, 522240], ['32', 22080, 589824], ['33', 36864, 983040]].find(([, a, b]) => mb <= a && mb * fps <= b * 1.02) || ['34'];
      /* Safari's encoder can stall on the other profiles, so it starts with the plainest one. */
      for (const kind of APPLE ? ['4240', '4d00', '6400'] : ['6400', '4d00', '42e0']) {
        const c = { codec: 'avc1.' + kind + level[0], width: to.w, height: to.h, bitrate: to.rate, framerate: Math.max(1, Math.round(fps)), bitrateMode: o.mode || 'variable', latencyMode: 'quality', contentHint: o.hint === undefined ? 'text' : o.hint, avc: { format: 'avc' }, hardwareAcceleration: hard };
        try { if ((await VideoEncoder.isConfigSupported(c)).supported) return c; } catch (e) { /* not this one */ }
      }
      return null;
    }
    async function decoding(m, hard) {
      const list = described(m.tracks[0]);
      for (const c of list) { try { if (!c || !(await VideoDecoder.isConfigSupported(Object.assign(c, { hardwareAcceleration: hard }))).supported) return null; } catch (e) { return null; } }
      return list;
    }
    /* How many seconds may lie between two key frames, so that the sound beside them takes a quarter of a part at most: the
       screen can stand still for minutes, and sound isn't always stored small. */
    const rhythm = (m, limit) => { let n = 0; for (const t of m.tracks.slice(1)) for (let i = 0; i < t.n; i++) if (shown(t, i) >= t.a) n += t.size[i]; return Math.max(0.5, Math.min(KEYS, n ? limit / 4 / (n / m.end) : KEYS)); };
    /* The settings for saving a stretch again without a difference one could see: every picture, with all its points, and far
       more bits than it had. The browser's own encoder only takes what it needs of them, but starts out finer the more there are.
       The graphics chip's would use them all up (chip: its share). A picture that stands still needs its bits too, so it
       counts as fifteen a second at least. Key frames come close together: that's what it's for. */
    function full(m, limit) {
      const v = m.tracks[0]; let bytes = 0; for (let i = 0; i < v.n; i++) if (shown(v, i) > v.a - EPS) bytes += v.size[i];
      const own = bytes * 8 / m.end, px = points(m)[0] * points(m)[1], most = (x) => Math.min(1.2e8, x);
      return { side: 1e9, fps: 1e3, hint: '', lean: 0, rate: most(Math.max(own * 3, px * Math.max(15, m.frames / m.end) * 0.2)), chip: most(Math.max(own * (/^avc/.test(m.codec) ? 2 : 3), px * 1.5)), dense: limit / 5, apart: 0.25, warm: 1, keys: rhythm(m, limit) };
    }
    /* Can this browser do it, and is it worth doing? why: tools (it can't make video), picture (it can't read this kind of
       video), lean (the recording is about as small as its copy would be). */
    async function able(m, o) {
      const to = smaller(m, o), no = (why) => ({ ok: false, why });
      /* Firefox says yes and then writes broken files, so it isn't offered there. */
      if (typeof VideoEncoder !== 'function' || typeof VideoDecoder !== 'function' || typeof OffscreenCanvas !== 'function' || /Firefox/.test(UA)) return no('tools');
      if (!(await encoding(to, o, 'no-preference'))) return no('tools');
      const list = await decoding(m, 'no-preference'); if (!list) return no('picture');
      /* Pictures with more than eight bits a colour (HDR) would look different, so they aren't saved again in full. */
      if (o.rate && list.some((c) => /^(hvc1|hev1)\.[^1]|^vp09\.0[23]|\.1[02]$/.test(c.codec))) return no('picture');
      return m.bytes * 8 / m.end < o.lean ? no('lean') : { ok: true };
    }

    /* Reads samples a few megabytes at a time, not one by one. */
    function reader(file) {
      const SIZE = 4194304, held = new Map();
      const block = (k) => {
        if (!held.has(k)) { held.set(k, file.slice(k * SIZE, (k + 1) * SIZE).arrayBuffer().then((b) => new Uint8Array(b))); if (held.size > 4) held.delete(held.keys().next().value); }
        return held.get(k);
      };
      return async (at, size) => {
        const a = Math.floor(at / SIZE), b = Math.floor((at + Math.max(1, size) - 1) / SIZE), out = [];
        for (let k = a; k <= b; k++) { const x = await block(k), from = Math.max(0, at - k * SIZE); out.push(x.subarray(from, Math.min(x.length, at + size - k * SIZE))); }
        return out.length === 1 ? out[0] : cat(out);
      };
    }
    /* Waits for the browser's tools, and notices when they are stuck: nothing for 45 seconds. A gap in our own clock is a
       phone that slept, which starts the count again. */
    function watch(stopped) {
      let alive = Date.now(), seen = alive, wake = null, broke = null;
      const ping = () => { alive = Date.now(); if (wake) { const w = wake; wake = null; w(); } };
      const well = () => {
        const now = Date.now(); if (now - seen > 5000) alive = now; seen = now;
        if (broke) throw broke;
        if (stopped()) throw fail('stopped');
        if (now - alive > 45000) throw fail('stuck');
      };
      const pause = () => new Promise((ok) => { wake = ok; setTimeout(ok, 200); });
      const all = async (work) => { let over = false, bad = null; work.then(() => { over = true; ping(); }, (e) => { over = true; bad = e; ping(); }); while (!over) { well(); await pause(); } if (bad) throw broke || bad; };
      return { ping, well, pause, all, bad: (e) => { broke = broke || e; ping(); }, hurt: () => broke };
    }
    const shut = (...tools) => { for (const c of tools) { try { if (c && c.state !== 'closed') c.close(); } catch (e) { /* closed already */ } } };
    const bytesOf = (x) => { const b = new Uint8Array(x.byteLength); b.set(new Uint8Array(x.buffer || x, x.byteOffset || 0, x.byteLength)); return b; };
    const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

    /* One piece of the smaller copy: the recording from a to b, in seconds. It starts with a key frame of its own, so the
       pieces can be made at the same time, and one after another they are the whole. until: when its last picture goes. */
    async function piece(m, o, into, from, a, b, until, stopped, step) {
      const v = m.tracks[0], w = watch(stopped), read = reader(m.file), data = [], got = { us: [], size: [], key: [], desc: [], entries: [] }; let last = null, since = 0, cold = o.warm || 0;
      const enc = new VideoEncoder({
        error: w.bad,
        output: (c, meta) => {
          try {
            const dc = meta && meta.decoderConfig;
            if (dc && dc.description) { const d = bytesOf(dc.description); if (!last || !same(last, d)) { last = d; got.entries.push(entry(into.width, into.height, d, dc.colorSpace)); } }
            if (cold) { cold--; w.ping(); return; }
            const x = new Uint8Array(c.byteLength); c.copyTo(x); data.push(x);
            got.us.push(c.timestamp); got.size.push(x.length); got.key.push(c.type === 'key' ? 1 : 0); got.desc.push(Math.max(1, got.entries.length));
            since = c.type === 'key' ? x.length : since + x.length; step(c.timestamp / 1e6, x.length);
          } catch (e) { w.bad(e); }
          w.ping();
        }
      });
      enc.configure(into);

      /* Pictures come back from the decoder one by one, in viewing order, then go to the encoder. Time earns them: o.fps for
         every second, each one kept uses one up, and hardly any are saved up. So a fast recording thins out evenly. */
      const idx = pick(v, a, b), us = (i) => Math.round(shown(v, i) * 1e6), due = idx.map(us).sort((x, y) => x - y), waiting = [];
      const keys = o.keys || KEYS, canvas = new OffscreenCanvas(into.width, into.height), pen = canvas.getContext('2d', { alpha: false }); pen.imageSmoothingQuality = 'high';
      let next = 0, key = -1, credit = 1, was = a, kept = null, on = a, begun = false, spare = null;     /* kept: the picture on screen, on: since when. spare: the last one that was left out */
      const earned = (t) => { credit = Math.min(1.25, credit + Math.max(0, t - was) * o.fps); was = t; if (credit < 0.7) return false; credit -= 1; return true; };
      /* Sends a picture that is on screen from t on. A new key frame comes after half a minute, or sooner where a lot moves: the
         parts can only be cut there. The encoder resizes an ordinary picture itself, which keeps its colours as they are.
         Safari, phones and HDR pictures go through a canvas, where the result is the same everywhere. */
      const send = (f, t) => {
        const off = [f.displayWidth - into.width, f.displayHeight - into.height], own = off.every((n) => n === 0 || n === 1), keyFrame = key < 0 || t - key >= keys - EPS || (since > o.dense && t - key >= (o.apart || 1)), timestamp = Math.round(t * 1e6); let g; if (keyFrame) { key = t; since = 0; }
        if (f === kept || (/^(I420|NV12)$/.test(f.format || '') && !PHONE && (!APPLE || own))) g = new VideoFrame(f, own && off.some(Boolean) ? { timestamp, visibleRect: { x: f.visibleRect.x, y: f.visibleRect.y, width: into.width, height: into.height }, displayWidth: into.width, displayHeight: into.height } : { timestamp });
        else { if (own) pen.drawImage(f, 0, 0); else pen.drawImage(f, 0, 0, into.width, into.height); g = new VideoFrame(canvas, { timestamp, alpha: 'discard' }); }
        /* An encoder starts out coarse and is finer from its second key frame on. With o.warm, the first picture goes in that many
           times before it counts, and what comes out is thrown away. */
        if (!begun) for (let k = cold; k; k--) { const x = new VideoFrame(g, { timestamp: timestamp - k * 2e4 }); enc.encode(x, { keyFrame: true }); x.close(); }
        begun = true; enc.encode(g, { keyFrame }); if (kept) kept.close(); kept = g; on = t;
      };
      const leave = (f) => { if (spare) spare.close(); spare = f; };
      /* Up to t nothing else comes. Was the last picture left out, but stays on screen? Then it's the one that counts. And some
         recorders write nothing at all while the screen stands still: the picture is sent again every half minute then. So there
         are places to cut, however long it takes, and the picture lasts as long as the sound. */
      const hold = (t) => {
        if (spare) { const from = Math.max(a, spare.timestamp / 1e6); if (t - from > 1 / o.fps) send(spare, from); leave(null); }
        while (kept && t - on > keys) send(kept, on + keys);
      };
      const give = (f) => {
        const t = f.timestamp / 1e6;
        try {
          if (w.hurt() || t >= b - 1e-5) return;
          /* From before the beginning: it may still be on screen when the recording starts, after it was trimmed for example. */
          if (t < a - 1e-5) { leave(f); f = null; return; }
          hold(t); if (earned(t)) send(f, t); else { leave(f); f = null; }
        } catch (e) { w.bad(e); } finally { if (f) f.close(); }
      };
      const dec = new VideoDecoder({
        error: w.bad,
        output: (f) => {
          let k = waiting.length; while (k && waiting[k - 1].timestamp > f.timestamp) k--;
          waiting.splice(k, 0, f);
          while (waiting.length && (next >= due.length || waiting[0].timestamp <= due[next] || waiting.length > 4)) { while (next < due.length && due[next] <= waiting[0].timestamp) next++; give(waiting.shift()); }
          w.ping();
        }
      });
      enc.ondequeue = dec.ondequeue = w.ping;
      try {
        const room = PHONE ? 3 : 6; let using = 0;
        for (const i of idx) {
          w.well();
          while (dec.decodeQueueSize > room || enc.encodeQueueSize > room) { await w.pause(); w.well(); }
          if (v.desc[i] !== using) { if (using) await w.all(dec.flush()); using = v.desc[i]; dec.configure(from[using - 1] || from[0]); }
          dec.decode(new EncodedVideoChunk({ type: !v.key || v.key[i] ? 'key' : 'delta', timestamp: us(i), data: await read(v.off[i], v.size[i]) }));
        }
        await w.all(dec.flush());
        while (waiting.length) give(waiting.shift());
        hold(until);
        await w.all(enc.flush());
        w.well();
      } catch (e) { throw w.hurt() || e; } finally { waiting.forEach((f) => f.close()); leave(null); if (kept) kept.close(); shut(dec, enc); }
      if (!got.us.length || !got.entries.length || !got.key[0]) throw fail('odd', 'nothing came out');
      return { ...got, blob: new Blob(data) };
    }
    /* Where the pieces start and end: on key frames, about half a minute apart. */
    async function pieces(m) {
      const v = m.tracks[0], at = [v.a]; for (const s of starts(m)) if (s.t - at[at.length - 1] >= KEYS && v.b - s.t >= KEYS / 2 && await complete(m, s.i)) at.push(s.t);
      return at.map((a, k) => [a, k + 1 < at.length ? at[k + 1] : v.b]);
    }
    /* Some recorders mark pictures as key frames that a decoder can pass by, but not start on. What kind it is stands at the
       beginning of its data. */
    async function complete(m, i) {
      const v = m.tracks[0], d = await view(m.file, v.off[i], v.off[i] + v.size[i]), avc = /^avc/.test(m.codec); if (!avc && !/^h(vc|ev)1$/.test(m.codec)) return true;
      for (let at = 0; at + 5 <= d.byteLength; at += 4 + d.getUint32(at)) { const b = d.getUint8(at + 4), kind = avc ? b & 31 : b >> 1 & 63; if (avc ? kind === 5 : kind > 15 && kind < 22) return true; if (kind < (avc ? 5 : 16)) return false; }
      return false;
    }

    /* The two kinds of sound that screen recorders write, AAC and Opus: what a decoder needs to know. Null for any other. */
    function spoken(t) {
      const s = plain(t); if (!s) return null;
      const d = new DataView(s.buffer, s.byteOffset, s.byteLength), e = boxes(d, 16, s.length)[0]; if (e && e.type === 'Opus') return { codec: 'opus', sampleRate: 48000, numberOfChannels: d.getUint16(e.at + 24) };
      const x = e && e.type === 'mp4a' && boxes(d, e.at + 36, e.end).find((k) => k.type === 'esds'); if (!x) return null;
      /* Inside, one description sits in the other: 3, then 4, then 5, which is the one. */
      let at = x.in + 4;
      for (const [tag, skip] of [[3, 3], [4, 13], [5, 0]]) {
        if (at + 2 > x.end || d.getUint8(at++) !== tag) return null;
        let size = 0, b = 0x80; while (b & 0x80 && at < x.end) { b = d.getUint8(at++); size = size * 128 + (b & 127); }
        if (tag === 5) { const c = raw(d, at, Math.min(at + size, x.end)), hz = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350][(c[0] & 7) << 1 | c[1] >> 7], many = c[1] >> 3 & 15; return c[0] >> 3 === 2 && hz && many ? { codec: 'mp4a.40.2', sampleRate: hz, numberOfChannels: many, description: c } : null; }
        at += skip;
      }
      return null;
    }
    /* How many values a packet of sound holds for each channel. With Opus, its first byte says so. */
    function holds(c, b) {
      if (c.codec !== 'opus') return 1024;
      const k = b[0] >> 3, one = k < 12 ? [480, 960, 1920, 2880][k & 3] : k < 16 ? [480, 960][k & 1] : [120, 240, 480, 960][k & 3];
      return one * [1, 2, 2, b[1] & 63][b[0] & 3];
    }
    /* A smaller version of a sound track: mono, with fewer bits. Undefined when there's nothing to hear on it: then it can go.
       Null when it stays as it is, because this browser can't do it or it wouldn't get much smaller. Opus is always made into
       AAC if that's possible, because not every player knows it in an MP4. */
    async function quieter(t, file, stopped) {
      const c = spoken(t), opus = !!c && c.codec === 'opus', rate = opus ? Infinity : sum(t.size) * 8 / Math.max(0.1, t.b - t.a); if (!c || rate < 4e4 || typeof AudioDecoder !== 'function' || !(await AudioDecoder.isConfigSupported(c)).supported) return null;
      let into = null;
      for (const bitrate of [64000, 96000]) { if (into || bitrate > rate * 0.8 || typeof AudioEncoder !== 'function') continue; const x = { codec: 'mp4a.40.2', sampleRate: c.sampleRate, numberOfChannels: 1, bitrate }; try { if ((await AudioEncoder.isConfigSupported(x)).supported) into = x; } catch (e) { /* not this one */ } }
      const w = watch(stopped), read = reader(file), data = [], hz = c.sampleRate, from = shown(t, 0); let conf = null, peak = 0, fed = 0, told = 0;
      const enc = into && new AudioEncoder({ error: w.bad, output: (x, meta) => { const d = meta && meta.decoderConfig && meta.decoderConfig.description; if (d && !conf) conf = bytesOf(d); const b = new Uint8Array(x.byteLength); x.copyTo(b); data.push(b); w.ping(); } });
      const put = (one) => { const f = new AudioData({ format: 'f32-planar', sampleRate: hz, numberOfFrames: one.length, numberOfChannels: 1, timestamp: Math.round((from + fed / hz) * 1e6), data: one }); fed += one.length; enc.encode(f); f.close(); };
      const dec = new AudioDecoder({
        error: w.bad,
        output: (f) => {
          try {
            const n = f.numberOfFrames, k = f.numberOfChannels, one = new Float32Array(n), ch = new Float32Array(n);
            for (let i = 0; i < k; i++) { f.copyTo(ch, { planeIndex: i, format: 'f32-planar' }); for (let j = 0; j < n; j++) { one[j] += ch[j] / k; const x = Math.abs(ch[j]); if (x > peak) peak = x; } }
            if (enc) put(one);
          } catch (e) { w.bad(e); } finally { f.close(); w.ping(); }
        }
      });
      const calm = async () => { w.well(); while (dec.decodeQueueSize > 60 || (enc && enc.encodeQueueSize > 60)) { await w.pause(); w.well(); } };
      try {
        dec.configure(c); if (enc) enc.configure(into); dec.ondequeue = w.ping; if (enc) enc.ondequeue = w.ping;
        for (let i = 0; i < t.n; i++) {
          if (!(i & 15)) await calm();
          /* Some recorders write nothing while it's quiet. Neither the decoder nor the encoder mentions such a gap, so what the
             packets hold is counted here, and silence goes in where it's missing: the sound stays with its picture. */
          const x = await read(t.off[i], t.size[i]), gap = Math.round((shown(t, i) - from) * hz) - told;
          if (enc && gap > hz / 25) { await w.all(dec.flush()); for (let left = gap; left > 0; left -= hz) { put(new Float32Array(Math.min(left, hz))); await calm(); } told += gap; }
          dec.decode(new EncodedAudioChunk({ type: 'key', timestamp: Math.round(shown(t, i) * 1e6), data: x })); told += holds(c, x);
        }
        await w.all(dec.flush()); if (peak < 0.0005) return undefined;
        if (!enc) return null;
        await w.all(enc.flush()); w.well();
      } catch (e) { throw w.hurt() || e; } finally { shut(dec, enc); }
      const n = data.length; if (!n || !conf || n * 1024 < fed) return null;
      const dts = new Float64Array(n + 1); for (let i = 0; i <= n; i++) dts[i] = i * 1024;
      return { blob: new Blob(data), t: { ...t, n, scale: hz, shift: from, size: Uint32Array.from(data, (x) => x.length), dts, cts: null, key: null, desc: new Uint8Array(n).fill(1), a: Math.max(t.a, from), b: Math.min(t.b, from + fed / hz), stsd: box('stsd', w32(0, 1), voice(hz, conf)), qt: false } };
    }

    /* A sound track that stays as it is: its packets back to back. They are read now, so the parts are whole even if the
       recording is moved before they are saved. */
    async function carried(t, file, stopped) {
      const read = reader(file), bits = []; let a = 0, b = 0;
      const put = async () => { while (a < b) { const x = await read(a, Math.min(b - a, 1048576)); bits.push(x.slice()); a += x.length; } };
      for (let i = 0; i < t.n; i++) { if (!(i & 1023) && stopped()) throw fail('stopped'); if (t.off[i] !== b) { await put(); a = b = t.off[i]; } b += t.size[i]; }
      await put(); return { t, blob: new Blob(bits) };
    }

    /* The whole smaller copy. The browser's own encoder comes first where there is one: it knows how to treat words on a
       screen. Then the graphics chip's. At last everything without the chip, and in one go. Phones and Safari have only the
       chip's, and work through the recording in one go from the start. */
    async function shrink(m, o) {
      const to = smaller(m, o), any = 'no-preference', soft = 'prefer-software', N = navigator; let bad = null;
      /* As many pieces at once as half the processor's cores, but no more than the memory takes: big pictures need a lot. */
      const lanes = o.lanes || Math.max(1, Math.min((N.deviceMemory || 8) < 8 ? 2 : 4, (N.hardwareConcurrency || 2) >> 1, Math.floor(12e6 / (points(m)[0] * points(m)[1]))));
      for (const [e, d, whole] of PHONE || APPLE ? [[any, any], [soft, soft, true]] : [[soft, any], [any, any], [soft, soft, true]]) {
        /* The chip's encoder doesn't know about words on a still page and would rather use up what it's given: it gets less. */
        const into = await encoding(e === soft ? to : { ...to, rate: Math.round(o.chip || to.rate * 0.7) }, o, e), from = into && await decoding(m, d); if (!from) continue;
        try { return await once(m, o, into, from, whole || PHONE || APPLE ? 0 : e === soft ? lanes : Math.min(lanes, 2)); } catch (x) { bad = x; if (x && x.code === 'stopped') throw x; }
      }
      throw bad || fail(await encoding(to, o, any) ? 'picture' : 'tools');
    }
    /* lanes: how many pieces are made at the same time. None: the recording stays in one piece. */
    async function once(m, o, into, from, lanes) {
      const v = m.tracks[0], list = lanes ? await pieces(m) : [[v.a, v.b]], made = [], done = list.map(() => 0); let next = 0, over = false, bytes = 0, said = 0;
      const stopped = () => over || !!(o.stopped && o.stopped()), tell = () => { if (o.on && Date.now() - said > 150) { said = Date.now(); o.on(Math.min(1, sum(done) / (v.b - v.a)), bytes); } };
      const sounds = Promise.all(m.tracks.slice(1).map(async (t) => { const x = o.rate ? null : await quieter(t, m.file, stopped).catch(() => null); return x === null ? carried(t, m.file, stopped) : x; })); sounds.catch(() => null);
      const lane = async () => { while (next < list.length) { const k = next++, [a, b] = list[k]; made[k] = await piece(m, o, into, from, a, b, k + 1 < list.length ? b : m.end, stopped, (t, n) => { done[k] = Math.max(done[k], t - a); bytes += n; tell(); }); done[k] = b - a; } };
      try { await Promise.all(Array.from({ length: Math.max(1, Math.min(lanes, list.length)) }, lane)); } catch (e) { over = true; throw e; }

      /* The pieces one after another, each with its sound beside it. */
      const sound = (await sounds).filter(Boolean).map((x) => ({ ...x, at: 0, from: 0, off: new Float64Array(x.t.n) })), bits = []; let at = 0;
      const hear = (until) => sound.forEach((s) => {
        const from = s.from; for (; s.at < s.t.n && shown(s.t, s.at) < until; s.from += s.t.size[s.at++]) s.off[s.at] = at + s.from - from;
        if (s.from > from) { bits.push(s.blob.slice(from, s.from)); at += s.from - from; }
      });
      const got = { us: [], size: [], off: [], key: [], desc: [] }, entries = [];
      made.forEach((p, k) => {
        const which = p.entries.map((e) => { const i = entries.findIndex((x) => same(x, e)); return i >= 0 ? i + 1 : entries.push(e); });
        p.us.forEach((u, i) => { got.us.push(u); got.size.push(p.size[i]); got.key.push(p.key[i]); got.desc.push(which[p.desc[i] - 1]); got.off.push(at); at += p.size[i]; });
        bits.push(p.blob); hear(k + 1 < made.length ? list[k][1] : Infinity);
      });

      /* When each picture is decoded and shown. The two differ only if the encoder reorders pictures. */
      const n = got.us.length, when = got.us.map((u) => Math.round(u * CLOCK / 1e6)), order = [...when].sort((a, b) => a - b), late = order.reduce((x, t, i) => Math.max(x, t - when[i]), 0), dts = new Float64Array(n + 1);
      for (let i = 0; i < n; i++) dts[i] = order[i] - order[0];
      dts[n] = Math.max(dts[n - 1] + 1, Math.round(m.end * CLOCK) - order[0]);
      const shape = v.head.shape.slice(), had = points(m); shape.set(w32(m.w * into.width / had[0] * 65536, m.h * into.height / had[1] * 65536), 36);     /* shown at the same share of its size as before */
      const picture = {
        kind: 'vide', n, scale: CLOCK, shift: (order[0] - late) / CLOCK, size: Uint32Array.from(got.size), off: Float64Array.from(got.off), dts,
        cts: late ? Int32Array.from(when, (t, i) => t - order[i] + late) : null, key: Uint8Array.from(got.key), desc: Uint8Array.from(got.desc),
        a: order[0] / CLOCK, b: m.end, stsd: box('stsd', w32(0, entries.length), ...entries), lang: v.lang, head: { ...v.head, shape }, qt: false
      };
      return finish({ file: new Blob(bits), made: m.made, tracks: [picture, ...sound.map((s) => ({ ...s.t, off: s.off }))] });
    }
    /* The new picture's own description: its size, the decoder's settings, and its colours. */
    function entry(wide, high, conf, c) {
      const P = { bt709: 1, bt470bg: 5, smpte170m: 6, bt2020: 9, smpte432: 12 }, T = { bt709: 1, smpte170m: 6, linear: 8, 'iec61966-2-1': 13, pq: 16, hlg: 18 }, M = { rgb: 0, bt709: 1, bt470bg: 5, smpte170m: 6, 'bt2020-ncl': 9 };
      const colour = c && c.primaries && c.matrix ? [box('colr', word('nclx'), w16(P[c.primaries] || 2, T[c.transfer] || 2, c.matrix in M ? M[c.matrix] : 2), Uint8Array.of(c.fullRange ? 128 : 0))] : [];
      return frame('avc1', wide, high, box('avcC', conf), ...colour);
    }
    const frame = (type, wide, high, ...more) => box(type, none(6), w16(1), none(16), w16(wide, high), w32(0x480000, 0x480000, 0), w16(1), none(32), w16(0x18, 0xFFFF), ...more);
    /* And the new sound's. */
    function voice(hz, conf, many = 1) {
      const n = conf.length, own = (tag, ...kids) => { const x = cat(kids); return cat([Uint8Array.of(tag, x.length), x]); };
      return box('mp4a', none(6), w16(1), none(8), w16(many, 16, 0, 0), w32(hz < 65536 ? hz * 65536 : 0), box('esds', w32(0), own(3, w16(0), none(1), own(4, Uint8Array.of(0x40, 0x15), none(11), own(5, conf)), own(6, Uint8Array.of(2)))));
    }

    /* The worker's side: a recording comes in, progress and the smaller copy go out. */
    function serve(self) {
      self.onmessage = async (e) => {
        try { self.postMessage({ done: await shrink(await open(e.data.file), { ...e.data.o, on: (p, bytes) => self.postMessage({ p, bytes }) }) }); }
        catch (x) { self.postMessage({ fail: (x && x.code && String(x.code)) || 'broke', more: String((x && x.message) || x) }); }
      };
      self.postMessage({ ready: true });
    }

    return { open, slim, starts, split, fewest, check, rhythm, full, able, shrink, serve };
  };

  root.HC.mp4 = engine();
  root.HC.mp4.source = engine.toString();
})(window);
