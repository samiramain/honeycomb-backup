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
        assert.equal(x.type, 'mp4');
        assert.ok(Math.abs(q.end - (x.to - x.from)) < 0.001, `part ${p + 1} lasts ${q.end} s`);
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
