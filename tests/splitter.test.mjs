// The Video splitter's engine (src/mp4.js) on tiny recordings, one of each kind that people have: a phone's, a Mac's, OBS'
// (MKV), an MP4 stored in pieces, and a browser's (WebM). Making a recording smaller needs a browser: tests/ui.cjs. npm test
// tests/media/clips.json is what another program (ffprobe) finds in them: the start of the SHA-256 of every picture and
// every piece of sound, in order. So these checks don't take the engine's own word for it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const read = (p) => readFileSync(join(HERE, p));
const win = { HC: {} };
new Function('window', read('../src/mp4.js').toString())(win);
const E = win.HC.mp4;
const CLIPS = JSON.parse(read('media/clips.json'));
const clip = (name) => new Blob([read('media/' + name)]);

/* Every sample of a track, hashed from the file itself; and when each one is shown. */
async function samples(m, t) {
  const all = new Uint8Array(await m.file.arrayBuffer()), out = [];
  for (let i = 0; i < t.n; i++) out.push(createHash('sha256').update(all.subarray(t.off[i], t.off[i] + t.size[i])).digest('hex').slice(0, 8));
  return out;
}
const hashes = (t) => t.hashes.match(/.{8}/g);
const shown = (t, i) => (t.dts[i] + (t.cts ? t.cts[i] : 0)) / t.scale + t.shift;
const code = (e) => e.code;

for (const [name, C] of Object.entries(CLIPS)) {
  test(`${name}: every picture and sound is found, on every track`, async () => {
    const m = await E.open(clip(name));
    assert.deepEqual([m.w, m.h, m.tracks.length], [C.width, C.height, C.tracks.length]);
    assert.ok(Math.abs(m.end - C.seconds) < 0.1, `${m.end} s`);
    for (const [k, t] of m.tracks.entries()) assert.deepEqual(await samples(m, t), hashes(C.tracks[k]), `track ${k + 1}`);
  });

  for (const n of [2, 3, 4]) {
    test(`${name} in ${n} parts: nothing is missing, nothing is changed, and picture and sound stay together`, async () => {
      const m = await E.open(clip(name)), parts = E.split(m, n);
      assert.equal(parts.length, n);
      assert.equal(await E.check(m, parts), true);
      assert.deepEqual([parts[0].from, parts[n - 1].to], [0, m.end]);
      const pictures = [], upTo = C.tracks.map(() => 0);
      for (const [p, x] of parts.entries()) {
        if (p) assert.equal(x.from, parts[p - 1].to, 'a part starts where the one before it ends');
        const q = await E.open(x.blob);
        assert.equal(x.type, name.endsWith('.webm') ? 'webm' : 'mp4');
        assert.ok(Math.abs(q.end - (x.to - x.from)) < (x.type === 'webm' ? 0.02 : 0.001), `part ${p + 1} lasts ${q.end} s`);     /* the sound of a WebM ends with its last whole piece */
        assert.equal(q.tracks.length, m.tracks.length, 'every sound track is kept');
        assert.equal(q.tracks[0].key ? q.tracks[0].key[0] : 1, 1, 'it starts on a picture a player can start on');
        for (const [k, t] of q.tracks.entries()) {
          const got = await samples(q, t);
          if (!k) { pictures.push(...got); continue; }
          /* Sound: a few pieces from before the cut come along (hidden) so a player starts cleanly. No gap, ever. */
          const whole = hashes(C.tracks[k]), near = Math.max(0, upTo[k] - 8);
          let at = near; while (at <= upTo[k] && whole.slice(at, at + got.length).join() !== got.join()) at++;
          assert.ok(at <= upTo[k], `sound ${k} goes on without a gap in part ${p + 1}`);
          for (const i of [0, got.length >> 1, got.length - 1]) assert.ok(Math.abs(shown(t, i) + x.from - shown(m.tracks[k], at + i)) < 1e-4, 'the sound is where it was');
          upTo[k] = at + got.length;
        }
      }
      assert.deepEqual(pictures, hashes(C.tracks[0]), 'every picture, once, in order');
      upTo.forEach((x, k) => { if (k) assert.ok(shown(m.tracks[k], x - 1) + 0.05 > m.tracks[k].b, 'the sound goes on to the end'); });
    });
  }
}

test('parts are cut by size, not by time: the quiet stretch makes a long part, the busy one a short part', async () => {
  const m = await E.open(clip('phone.mp4')), [a, b] = E.split(m, 2);
  assert.ok(Math.max(a.size, b.size) / Math.min(a.size, b.size) < 1.4, `${a.size} and ${b.size} bytes`);
  assert.ok(a.to - a.from > 2 * (b.to - b.from), `${a.to - a.from} and ${b.to - b.from} s`);
});

test('as few parts as keep each one under the limit; none at all when it can\'t be cut that small', async () => {
  const m = await E.open(clip('phone.mp4')), size = m.file.size;
  assert.equal(E.fewest(m, size + 5000).length, 1);
  for (const limit of [size * 0.7, size * 0.45, size * 0.31]) {
    const p = E.fewest(m, limit);
    assert.ok(p, `${limit}: it can be cut that small`);
    assert.ok(p.every((x) => x.size <= limit), `${p.map((x) => x.size)} under ${limit}`);
    const fewer = E.split(m, p.length - 1);
    assert.ok(p.length === 1 || !fewer || fewer.some((x) => x.size > limit), 'one part fewer would not fit');
  }
  /* A place to cut every second or so, 12 in all: 13 parts at most. The heaviest of them is as small as a limit can be. */
  const all = E.split(m, 13), heaviest = Math.max(...all.map((x) => x.size));
  assert.equal(all.length, 13);
  assert.equal(await E.check(m, all), true);
  assert.equal(E.split(m, 14), null);
  assert.ok(E.fewest(m, heaviest).every((x) => x.size <= heaviest));
  assert.equal(E.fewest(m, heaviest - 1), null);
});

test('no place to cut: what fits stays exactly as it is, and only the rest is marked to be saved again', async () => {
  const m = await E.open(clip('onekey.mp4')), limit = 60000; assert.equal(E.starts(m).length, 0); assert.equal(E.fewest(m, limit), null);
  const parts = E.fewest(m, limit, true), [a, b] = parts; assert.deepEqual(parts.map((x) => !!x.heavy), [false, true]); assert.deepEqual([a.from, b.from, b.to], [0, a.to, m.end]);
  assert.ok(a.size <= limit && a.size > limit * 0.9, `${a.size} bytes`); assert.equal(await E.check(m, parts), true);
  const q = await E.open(a.blob), r = await E.open(b.blob), all = await samples(m, m.tracks[0]), first = await samples(q, q.tracks[0]); assert.deepEqual(first, all.slice(0, first.length));
  /* The rest needs the key frame to be read, but shows only what comes after the cut. */
  assert.equal((await samples(r, r.tracks[0]))[0], all[0]); assert.equal(q.frames + r.frames, m.frames); assert.ok(Math.abs(r.end - (m.end - a.to)) < 0.001, `${r.end} s`);
});
test('a few stretches that are too big: the others stay as they are, and nothing is lost in between', async () => {
  for (const [name, limit, heavy] of [['phone.mp4', 25000, 3], ['iphone.mov', 12000, 6], ['recorder.mkv', 12000, 6], ['browser.webm', 12000, 1]]) {
    const m = await E.open(clip(name)), parts = E.fewest(m, limit, true), whole = new Set(hashes(CLIPS[name].tracks[0])); assert.equal(parts.filter((x) => x.heavy).length, heavy, name); assert.equal(await E.check(m, parts), true, name);
    parts.forEach((x, k) => { assert.equal(x.from, k ? parts[k - 1].to : 0); if (!x.heavy) assert.ok(x.size <= limit, `${name}: ${x.size} bytes`); }); assert.equal(parts[parts.length - 1].to, m.end);
    for (const x of parts) { const q = await E.open(x.blob); assert.equal(q.tracks[0].key[0], 1, `${name}: it starts on a key frame`); for (const h of await samples(q, q.tracks[0])) assert.ok(whole.has(h), `${name}: a picture of its own`); }
  }
});
test('filler that a recorder puts in is left out, and nothing else', async () => {
  const units = (b) => { const d = new DataView(b.buffer, b.byteOffset, b.length), out = []; for (let at = 0; at < b.length;) { const n = d.getUint32(at); out.push(b.subarray(at + 4, at + 4 + n)); at += 4 + n; } return out; };
  const pictures = async (m) => { const all = new Uint8Array(await m.file.arrayBuffer()), t = m.tracks[0]; return Array.from(t.size, (z, i) => units(all.subarray(t.off[i], t.off[i] + z))); };
  const m = await E.open(clip('filled.mp4')), s = await E.slim(m), was = await pictures(m), is = await pictures(s); assert.ok(s.bytes < m.bytes * 0.15, `${s.bytes} of ${m.bytes} bytes`); assert.deepEqual(is, was.map((x) => x.filter((u) => (u[0] & 31) !== 12)));
  const parts = E.fewest(s, 4000); assert.equal(parts.length, 1); assert.ok(parts[0].size <= 4000, `${parts[0].size} bytes`); assert.equal(await E.check(s, parts), true);
  /* Where there's none, nothing changes. */
  for (const name of Object.keys(CLIPS)) { const x = await E.open(clip(name)); assert.equal(await E.slim(x), x, name); }
});
test('a part made of many hundreds of small pieces is written when it is checked, and every piece is there once', async () => {
  const m = await E.open(clip('gap.webm')); assert.equal(E.split(m, 1)[0].blob, null, 'nothing is copied before that');
  for (const n of [1, 3]) {
    const parts = E.split(m, n), all = m.tracks.map(() => []); assert.equal(await E.check(m, parts), true);
    for (const x of parts) { assert.equal(x.blob.size, x.size); const q = await E.open(x.blob); for (const [k, t] of q.tracks.entries()) all[k].push(...await samples(q, t)); }
    for (const [k, t] of m.tracks.entries()) assert.deepEqual(all[k], await samples(m, t), `track ${k + 1} in ${n} parts`);
  }
});
test('the index of a WebM part names only places where a player can start: key frames', async () => {
  /* quiet.webm is like a browser's recording of a quiet screen: 24 seconds, and key frames only at 0 and 14. */
  const m = await E.open(clip('quiet.webm')), parts = E.split(m, 2); assert.equal(await E.check(m, parts), true); assert.deepEqual(parts.map((x) => Math.round(x.from * 10) / 10), [0, 14]);
  for (const x of [...parts, ...E.split(m, 1)]) {
    if (!x.blob) x.blob = await x.write();
    const b = Buffer.from(await x.blob.arrayBuffer()), at = [], q = await E.open(x.blob), keys = q.tracks[0], end = b.indexOf(Buffer.from([0x1F, 0x43, 0xB6, 0x75])); for (let i = b.indexOf(Buffer.from([0x1C, 0x53, 0xBB, 0x6B])); (i = b.indexOf(Buffer.from([0xB3, 0x84]), i + 1)) > 0 && i < end;) at.push(b.readUInt32BE(i + 2));
    assert.deepEqual(at, Array.from(keys.key, (k, i) => (k ? Math.round(shown(keys, i) * 1000) : -1)).filter((t) => t >= 0));
  }
});
test('a WebM that says it is shorter than it is: its end is still there', async () => {
  const b = read('media/browser.webm'), at = b.indexOf(Buffer.from([0x44, 0x89, 0x88])) + 3, whole = await E.open(clip('browser.webm')); assert.ok(at > 3 && Math.abs(b.readDoubleBE(at) - 6000) < 100, 'that is where the length stands');
  for (const ms of [1500, 5934, 5000]) { const c = Buffer.from(b); c.writeDoubleBE(ms, at); const m = await E.open(new Blob([c])), parts = E.split(m, 2), n = [0, 0]; assert.equal(await E.check(m, parts), true); assert.equal(m.frames, whole.frames); for (const x of parts) for (const [k, t] of (await E.open(x.blob)).tracks.entries()) n[k] += t.n; assert.deepEqual(n, whole.tracks.map((t) => t.n), `${ms} ms`); }
});
test('ten million ticks a second, as some programs count: the numbers still fit, however long a part is', async () => {
  /* clock.mp4: eight minutes of a still screen, one picture a second, key frames at 0 and 460. In ticks that is more than 32 bits hold. */
  const m = await E.open(clip('clock.mp4')); assert.equal(Math.round(m.end), 480); assert.ok(m.tracks[0].scale <= 2e5);
  const [one] = E.split(m, 1), two = E.fewest(m, 10000, true), q = async (x) => (await E.open(x.blob)).end; assert.equal(await E.check(m, [one]), true); assert.ok(Math.abs(await q(one) - 480) < 0.01);
  assert.ok(two.length > 1 && two.some((x) => x.heavy && x.from > 215 && x.to < 461), 'a rest that begins long after its key frame'); assert.equal(await E.check(m, two), true); for (const x of two) assert.ok(Math.abs(await q(x) - (x.to - x.from)) < 0.01);
});
test('each part goes as far as it can, and thousands of places to cut take no time', async () => {
  /* parts of numbers.mp4 filled up one after another: with the next stretch, each would be too big */
  const m = await E.open(clip('numbers.mp4')), at = [...E.starts(m).map((x) => x.t), m.end]; for (const limit of [9000, 14000, 21000, 33000]) { let from = 0; for (const x of E.fewest(m, limit, true)) { assert.ok(x.size <= limit && x.from === from); from = x.to; } assert.equal(from, m.end); assert.ok(at.length > 14); }
});
test('raw H.264 in a WebM becomes an ordinary MP4, and every piece of its pictures stays what it is', async () => {
  const file = read('media/raw.webm'), m = await E.open(clip('raw.webm')), [p] = E.split(m, 1), all = Buffer.from(await m.file.arrayBuffer()), t = m.tracks[0]; assert.deepEqual([m.codec, t.n, p.type], ['avc1', 20, 'mp4']); assert.equal(await E.check(m, [p]), true);
  let at = 0; for (let i = 0; i < t.n; i++) for (let o = t.off[i]; o < t.off[i] + t.size[i];) { const n = all.readUInt32BE(o), unit = all.subarray(o + 4, o + 4 + n), k = file.indexOf(unit, at); assert.ok(k >= at && [1, 5, 6].includes(unit[0] & 31), `picture ${i}, a unit of ${n} bytes`); at = k + n; o += 4 + n; }
});

test('the picture starts later than the sound: the first part says so plainly, so that every player keeps to it', async () => {
  const m = await E.open(clip('later.mp4')), parts = E.split(m, 2), b = Buffer.from(await parts[0].blob.arrayBuffer()), at = b.indexOf('elst') + 8; assert.equal(await E.check(m, parts), true); assert.equal(Math.round(m.tracks[0].a * 1000), 200);
  /* Two entries: nothing (-1) for a fifth of a second, 90000 ticks each, and then the picture. */
  assert.deepEqual([b.readUInt32BE(at), b.readUInt32BE(at + 4), b.readInt32BE(at + 8)], [2, 18000, -1]);
});
test('an MKV says how long nothing comes out of its sound decoder at first: the sound is that much earlier', async () => {
  /* ffprobe on early.mkv: the picture starts at 0, the sound at -128 ms. */
  const m = await E.open(clip('early.mkv')), [v, a] = m.tracks, parts = E.split(m, 2); assert.deepEqual([v, a].map((t) => Math.round(shown(t, 0) * 1000)), [0, -128]); assert.equal(await E.check(m, parts), true);
  /* The part hides exactly that much: one packet of 1024 values at 8000 a second. */
  const b = Buffer.from(await parts[0].blob.arrayBuffer()), at = b.lastIndexOf('elst') + 8; assert.deepEqual([b.readUInt32BE(at), b.readInt32BE(at + 8)], [1, 1024]);
});
test('sound counts in its own samples: some players skip what is hidden at the start of a part that way', async () => {
  for (const [name, hz] of [['recorder.mkv', 44100], ['iphone.mov', 44100], ['plain.mov', 8000]]) { const m = await E.open(clip(name)); for (const x of [m, await E.open(E.split(m, 2)[1].blob)]) assert.ok(x.tracks.slice(1).every((t) => t.scale === hz), name); }
});

test('parts are about the same size where that takes no extra part; and a part is hardly bigger than what is in it', async () => {
  const m = await E.open(clip('phone.mp4')), size = m.file.size, two = E.fewest(m, size * 0.7).map((x) => x.size);
  assert.equal(two.length, 2); assert.ok(Math.max(...two) / Math.min(...two) < 1.4, `${two}`);
  for (const n of [2, 6, 13]) { const sum = E.split(m, n).reduce((a, x) => a + x.size, 0); assert.ok(sum - size < n * 6000, `${n} parts: ${sum - size} bytes more`); }
});

test('just over the limit: an exact copy can fit in one file where the original does not', async () => {
  const file = clip('phone.mp4'), m = await E.open(file), limit = 158866; assert.equal(file.size, 158960); assert.ok(file.size > limit);
  const parts = E.fewest(m, limit); assert.equal(parts.length, 1); assert.equal(parts[0].size, 158772); assert.equal(parts[0].blob.size, 158772);
  assert.equal(await E.check(m, parts), true); assert.deepEqual([parts[0].from, parts[0].to], [0, m.end]);
  const q = await E.open(parts[0].blob); for (const [k, t] of q.tracks.entries()) assert.deepEqual(await samples(q, t), hashes(CLIPS['phone.mp4'].tracks[k]), `track ${k + 1}`);
});
test('a file that isn\'t a whole recording is refused, with the reason', async () => {
  const whole = clip('phone.mp4');
  await assert.rejects(E.open(new Blob(['Not a video at all, just some words in a text file.'])), (e) => code(e) === 'not-video');
  await assert.rejects(E.open(new Blob([])), (e) => code(e) === 'not-video');
  await assert.rejects(E.open(whole.slice(0, whole.size * 0.6)), (e) => code(e) === 'cut-short');
  const mov = clip('iphone.mov');
  await assert.rejects(E.open(mov.slice(0, mov.size - 4000)), (e) => code(e) === 'cut-short');
  await assert.rejects(E.open(clip('recorder.mkv').slice(0, 400)), (e) => code(e) === 'cut-short');
});
test('a recorder that stopped suddenly: MKV, WebM and an MP4 in pieces keep everything up to there', async () => {
  for (const name of ['recorder.mkv', 'browser.webm', 'pieces.mp4']) {
    const file = clip(name), whole = await E.open(file), half = await E.open(file.slice(0, Math.round(file.size * 0.7)));
    assert.ok(half.end > whole.end * 0.4 && half.end < whole.end * 0.95, `${name}: ${half.end} of ${whole.end} s`);
    const got = await samples(half, half.tracks[0]), all = hashes(CLIPS[name].tracks[0]); assert.deepEqual(got, all.slice(0, got.length), name);
    assert.equal(await E.check(half, E.split(half, 2)), true, name);
  }
});
test('few pictures, stored out of order, at uneven times: every part lasts as long as it says', async () => {
  const m = await E.open(clip('rare.mp4')); for (const n of [2, 3, 4, 6, 8]) assert.equal(await E.check(m, E.split(m, n)), true, `${n} parts`);
});
test('uncompressed sound: thousands of tiny pieces of one size need no list, so the parts stay small', async () => {
  const m = await E.open(clip('plain.mov')), parts = E.split(m, 2), sum = parts.reduce((a, x) => a + x.size, 0); assert.equal(await E.check(m, parts), true); assert.ok(sum < m.file.size * 1.1, `${sum} of ${m.file.size} bytes`);
});
test('an MKV is told from a WebM: the task takes only one of them', async () => {
  assert.deepEqual([(await E.open(clip('recorder.mkv'))).kind, (await E.open(clip('browser.webm'))).kind, (await E.open(clip('phone.mp4'))).kind], ['matroska', 'webm', undefined]);
});
test('when most of a file is stored in a way the engine doesn\'t know, it says so and doesn\'t lose it without a word', async () => {
  /* The beginning of an ordinary MP4, and behind it two megabytes of pictures that no list mentions. */
  const file = clip('phone.mp4'), more = new Uint8Array(2e6 + 8); new DataView(more.buffer).setUint32(0, more.length); more.set([...'mdat'].map((c) => c.charCodeAt(0)), 4);
  await assert.rejects(E.open(new Blob([file, more])), (e) => code(e) === 'odd');
});

test('the check before the parts are offered catches a missing part and a changed picture', async () => {
  const m = await E.open(clip('phone.mp4')), parts = E.split(m, 3);
  assert.equal(await E.check(m, parts), true);
  assert.equal(await E.check(m, parts.slice(1)), false);
  const bytes = new Uint8Array(await parts[1].blob.arrayBuffer()), q = await E.open(parts[1].blob);
  bytes[q.tracks[0].off[0] + 20] ^= 1;
  assert.equal(await E.check(m, [parts[0], { ...parts[1], blob: new Blob([bytes]) }, parts[2]]), false);
});
