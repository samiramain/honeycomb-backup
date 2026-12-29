// Makes the clips of the second walkthrough (needs ffmpeg and Playwright), after `npm run build`:
//   WALKTHROUGH2="/path/to/recording.mov" node scripts/walk.mjs [clip ids…]
//   WALKTHROUGH2="/path/to/recording.mov" node scripts/walk.mjs stills        only the still pictures of the task's pages
// What to cut, cover and say is in content/walk.mjs, the drawn scenes are in scripts/film.mjs. The recording itself, and every picture
// taken out of it, stays in a temporary folder and never goes into the repository.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, rmSync, existsSync, mkdtempSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { WALK, WALK_STILLS, PAGES, HUB, SOURCE2 } from '../content/walk.mjs';
import { FPS, lengthOf, secondsOf, spans } from '../content/clips.mjs';
import { studio } from './film.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), SRC = process.env.WALKTHROUGH2, HERE = join(ROOT, 'dist/honeycomb-hub.html');
if (!SRC || !existsSync(SRC)) { console.error('Set WALKTHROUGH2 to the recording.'); process.exit(1); }
const only = process.argv.slice(2), stills = only[0] === 'stills', clips = WALK.filter((c) => !only.length || only.includes(c.id)), tmp = mkdtempSync(join(tmpdir(), 'honeycomb-walk-'));
const run = (list, open) => { const p = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...list]); let e = ''; p.stderr.on('data', (d) => { e += d; }); const done = new Promise((ok, no) => p.on('close', (c) => (c ? no(new Error(e || 'ffmpeg ' + c)) : ok()))); return open ? { pipe: p.stdin, done } : done; };
const pool = async (jobs, n) => { const q = [...jobs]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await q.shift()(); })); };

/* ---------- the pictures: pages of the recording, and the hub as it is now ---------- */
const views = {}, used = new Set(clips.flatMap((c) => c.parts.map((p) => p[1]))), pages = stills ? Object.entries(WALK_STILLS) : Object.entries(PAGES).filter(([n]) => used.has('page:' + n)), hub = Object.entries(HUB).filter(([n]) => used.has('hub:' + n));
await pool([...new Set(pages.map(([, v]) => v.at))].map((at) => () => run(['-ss', String(at), '-i', SRC, '-frames:v', '1', '-update', '1', '-vf', 'scale=3012:-2:flags=lanczos,unsharp=5:5:0.5', join(tmp, `page-${at}.png`)])), 3);
for (const [n, v] of pages) views['page:' + n] = { ...v, src: join(tmp, `page-${v.at}.png`), size: [SOURCE2.w, SOURCE2.h] };
if (hub.length) {
  if (!existsSync(HERE)) { console.error('Run `npm run build` first: some pictures show the hub itself.'); process.exit(1); }
  const { chromium } = createRequire(import.meta.url)('playwright'), b = await chromium.launch(), H = 1300, p = await b.newPage({ viewport: { width: 1180, height: H }, deviceScaleFactor: 2, colorScheme: 'light', reducedMotion: 'reduce', locale: 'en-US' });
  for (const [n, v] of hub) { await p.goto(`file://${HERE}#${v.route}`); await p.waitForTimeout(700); if (v.hide) await p.addStyleTag({ content: `${v.hide} { display: none !important; }` }); const f = join(tmp, `hub-${n}.png`); await p.screenshot({ path: f }); views['hub:' + n] = { ...v, src: f, size: [1180, H] }; await p.goto('about:blank'); }
  await b.close();
}

/* ---------- the clips ---------- */
mkdirSync(join(ROOT, 'media/clips'), { recursive: true }); mkdirSync(join(ROOT, 'media/posters'), { recursive: true });
const place = await studio('', views);
if (stills) await pool(pages.map(([n]) => async () => { const f = join(tmp, n + '.png'); await place.still('page:' + n, f); await run(['-i', f, '-c:v', 'libwebp', '-quality', '84', join(ROOT, 'media/shots', n + '.webp')]); console.log(n); }), 3);
await pool(clips.map((c) => async () => {
  const silent = join(tmp, c.id + '.mkv'), out = join(ROOT, 'media/clips', c.id + '.mp4'), sink = run(['-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '10', '-pix_fmt', 'yuv420p', '-an', silent], true);
  await place.film(c.parts.map((p) => [lengthOf(p), p[1], '']), (png) => new Promise((ok) => { if (sink.pipe.write(png)) ok(); else sink.pipe.once('drain', ok); }));
  sink.pipe.end(); await sink.done;
  /* The sound: the words of each part, a short fade at both ends of every piece so nothing clicks, then quiet until the part is over. */
  const input = [], graph = [], names = []; let k = 0;
  c.parts.forEach((p, i) => { const s = spans(p[0]).map(([a, b]) => { input.push('-ss', String(a), '-t', (b - a).toFixed(3), '-vn', '-i', SRC); graph.push(`[${k}:a]aresample=44100,aformat=channel_layouts=mono,afade=t=in:d=0.03,afade=t=out:st=${(b - a - 0.04).toFixed(3)}:d=0.04[a${k}]`); return `[a${k++}]`; }); graph.push(`${s.join('')}concat=n=${s.length}:v=0:a=1,apad,atrim=0:${lengthOf(p)}[p${i}]`); names.push(`[p${i}]`); });
  graph.push(`${names.join('')}concat=n=${names.length}:v=0:a=1,highpass=f=70,afftdn=nr=8:nf=-42,loudnorm=I=-17:TP=-1.5:LRA=11,aresample=44100[a]`);
  await run([...input, '-i', silent, '-filter_complex', graph.join(';'), '-map', `${k}:v`, '-map', '[a]', '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-g', String(FPS * 15), '-c:a', 'aac', '-b:a', '56k', '-ac', '1', '-t', String(secondsOf(c)), '-movflags', '+faststart', '-map_metadata', '-1', out]);
  await run(['-ss', String(c.poster), '-i', out, '-frames:v', '1', '-update', '1', '-vf', 'scale=960:-2', '-c:v', 'libwebp', '-quality', '78', join(ROOT, 'media/posters', c.id + '.webp')]);
  console.log(c.id, secondsOf(c) + ' s');
}), 4);
await place.close(); rmSync(tmp, { recursive: true, force: true });
