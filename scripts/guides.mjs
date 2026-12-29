// Films the guide clips (needs ffmpeg and Playwright). They are the hub's own drawings in motion, so the hub and its clips match:
//   node scripts/guides.mjs [clip ids…]
//   node scripts/guides.mjs --words en --out /some/folder [clip ids…]     with the subtitles in the picture, to send around
// What each one says, and for how long, is in content/clips.mjs → GUIDES. The scenes are in scripts/film.mjs.
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GUIDES, FPS, lengthOf, secondsOf } from '../content/clips.mjs';
import { studio } from './film.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), LANGS = ['en', 'de', 'ko'];
const args = process.argv.slice(2), opt = (k) => { const i = args.indexOf('--' + k); return i < 0 ? '' : args.splice(i, 2)[1]; }, words = opt('words'), out = opt('out'), films = GUIDES.filter((g) => !args.length || args.includes(g.id));
const folder = out || join(ROOT, 'media/clips'); mkdirSync(folder, { recursive: true }); if (!out) mkdirSync(join(ROOT, 'media/posters'), { recursive: true });
const titles = words ? (await import(`../content/${words}/clips.mjs`)).default : {}, place = await studio(words);
const run = (list) => new Promise((ok, no) => { const p = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...list]); let e = ''; p.stderr.on('data', (d) => { e += d; }); p.on('close', (c) => (c ? no(new Error(e)) : ok())); run.pipe = p.stdin; });
await Promise.all(films.map(async (g) => {
  const to = join(folder, `${g.id}${words ? '-' + words : ''}.mp4`), done = run(['-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', words ? '22' : '26', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-g', String(FPS * (words ? 5 : 15)), '-movflags', '+faststart', '-map_metadata', '-1', '-an', to]), sink = run.pipe;
  await place.film(g.parts.map((p) => [lengthOf(p), p[1], words ? p[2 + LANGS.indexOf(words)] : '']), (png) => new Promise((ok) => { if (sink.write(png)) ok(); else sink.once('drain', ok); }), words && titles[g.id].title);
  sink.end(); await done;
  if (!out) await run(['-ss', String(g.poster), '-i', to, '-frames:v', '1', '-update', '1', '-vf', 'scale=960:-2', '-c:v', 'libwebp', '-quality', '82', join(ROOT, 'media/posters', g.id + '.webp')]);
  console.log(g.id, secondsOf(g) + ' s');
}));
await place.close();
