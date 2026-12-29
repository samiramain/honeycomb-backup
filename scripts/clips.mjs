// Makes the walkthrough clips and their still pictures from the original recording (needs ffmpeg and Playwright):
//   WALKTHROUGH="/path/to/recording.mp4" node scripts/clips.mjs [clip ids…]
// What to cut, cover and draw is in content/clips.mjs. The recording itself never goes into the repository.
import { spawn } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync, existsSync, mkdtempSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { CLIPS, QUIET, VIEWS, FPS, lengthOf, secondsOf, sizeOf, spans } from '../content/clips.mjs';
import { drawScenes } from './scenes.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), SRC = process.env.WALKTHROUGH;
if (!SRC || !existsSync(SRC)) { console.error('Set WALKTHROUGH to the original recording.'); process.exit(1); }
const only = process.argv.slice(2), clips = CLIPS.filter((c) => !only.length || only.includes(c.id));
const tmp = mkdtempSync(join(tmpdir(), 'honeycomb-clips-'));
const ff = (args) => new Promise((ok, no) => { const p = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args]); let e = ''; p.stderr.on('data', (d) => { e += d; }); p.on('close', (c) => (c ? no(new Error(e || 'ffmpeg ' + c)) : ok())); });
/* A few at a time: decoding 4K takes memory. */
const pool = async (jobs, n) => { const q = [...jobs]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await q.shift()(); })); };

const covers = [...new Map(Object.values(VIEWS).flatMap((v) => v.covers || []).map(([, , w, h, words]) => [`${w}x${h}`, [w, h, words]])).values()];
const thumbs = [...new Map(Object.values(VIEWS).flatMap((v) => v.thumbs || []).map(([, , name, w, h]) => [`${name}-${w}x${h}`, [name, w, h]])).values()];
await drawScenes(join(tmp, 'scenes'), covers, thumbs);
/* Covers are painted on the full picture first, so nothing under them can show, whatever is cropped after. `src` is the
   label of the recording's picture in the filter graph, `first` the number of the first cover's input. The small drawn
   screenshots are painted on the part that scrolls, so they move with the page and never reach over its edge. */
const look = (name, [W, H], src, first, scroll = 0) => {
  const v = VIEWS[name], [x, y, w, h] = v.box, f = []; let at = src;
  if (v.thumbs) {
    const [px, py, pw, ph] = v.pane, off = Array.isArray(scroll) ? scroll.reduceRight((rest, [, s], i) => (i === scroll.length - 1 ? String(s) : `if(lt(t,${((scroll[i + 1][0] - 0.5) / FPS).toFixed(3)}),${s},${rest})`), '') : String(scroll);
    f.push(`${at}split[whole][part]`, `[part]crop=${pw}:${ph}:${px}:${py}[t0]`);
    v.thumbs.forEach(([tx, ty], i) => f.push(`[t${i}][${first + i}:v]overlay=x=${tx - px}:y='${ty - py}-(${off})'[t${i + 1}]`));
    f.push(`[whole][t${v.thumbs.length}]overlay=${px}:${py}[done]`); at = '[done]';
  }
  (v.covers || []).forEach(([cx, cy], i) => { f.push(`${at}[${first + i}:v]overlay=${cx}:${cy}:shortest=0[c${i}]`); at = `[c${i}]`; });
  const tail = v.ring ? [`drawbox=x=${v.ring[0]}:y=${v.ring[1]}:w=${v.ring[2]}:h=${v.ring[3]}:color=0xF5A800@1:t=7`] : [];
  const scale = Math.min(W / w, H / h), sw = Math.round(w * scale / 2) * 2, sh = Math.round(h * scale / 2) * 2;
  tail.push(`crop=${w}:${h}:${x}:${y}`, `scale=${sw}:${sh}:flags=lanczos`);
  if (sw !== W || sh !== H) tail.push(`pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=0xFFFFFF`);
  f.push(at + tail.join(','));
  return f.join(';');
};
const coverInputs = (name) => [...(VIEWS[name].covers || []).map(([, , w, h]) => `cover-${w}x${h}`), ...(VIEWS[name].thumbs || []).map(([, , n, w, h]) => `thumb-${n}-${w}x${h}`)].flatMap((f) => ['-i', join(tmp, 'scenes', f + '.png')]);
const jobs = [];
for (const c of clips) c.parts.forEach((p, i) => jobs.push(async () => {
  const len = lengthOf(p), size = sizeOf(c), out = join(tmp, `${c.id}-${String(i).padStart(2, '0')}.mkv`), pic = p[1], args = [], loop = ['-loop', '1', '-framerate', String(FPS), '-t', String(len), '-i'];
  let vf, inputs = 1;
  if (typeof pic === 'string') { args.push(...loop, join(tmp, 'scenes', pic.slice(6) + '.png')); vf = '[0:v]null'; }
  else if (pic[1] === 'play') { args.push('-ss', String(pic[2]), '-t', String(len + 0.3), '-i', SRC, ...coverInputs(pic[0])); inputs += (VIEWS[pic[0]].covers || VIEWS[pic[0]].thumbs || []).length; vf = `[0:v]fps=${FPS}[r];` + look(pic[0], size, '[r]', 1, pic[3]); }
  else { const still = join(tmp, `${c.id}-${i}.png`); await ff(['-ss', String(pic[1]), '-i', SRC, ...coverInputs(pic[0]), '-frames:v', '1', '-update', '1', '-filter_complex', look(pic[0], size, '[0:v]', 1, pic[2]), still]); args.push(...loop, still); vf = '[0:v]null'; }
  const s = spans(p[0]); s.forEach(([a, b]) => args.push('-ss', String(a), '-t', (b - a).toFixed(3), '-vn', '-i', SRC));
  /* Each piece of sound fades for a moment at both ends: no clicks at the cuts. What stays silent fades the same way. */
  const hush = (a, b) => QUIET.filter(([x, y]) => y > a && x < b).map(([x, y]) => `aeval='val(0)*clip(max((${(x - a).toFixed(3)}-t)/0.03+1,(t-${(y - a).toFixed(3)})/0.03+1),0,1)':c=same,`).join('');
  const af = s.map(([a, b], k) => `[${k + inputs}:a]aresample=44100,aformat=channel_layouts=mono,${hush(a, b)}afade=t=in:d=0.03,afade=t=out:st=${(b - a - 0.04).toFixed(3)}:d=0.04[a${k}]`).join(';') + ';' + s.map((_, k) => `[a${k}]`).join('') + `concat=n=${s.length}:v=0:a=1,apad,atrim=0:${len}[a]`;
  await ff([...args, '-filter_complex', `${vf},format=yuv420p,trim=0:${len},setpts=PTS-STARTPTS[v];${af}`, '-map', '[v]', '-map', '[a]', '-r', String(FPS), '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '8', '-c:a', 'pcm_s16le', '-t', String(len), out]);
}));
await pool(jobs, 4);
mkdirSync(join(ROOT, 'media/clips'), { recursive: true }); mkdirSync(join(ROOT, 'media/posters'), { recursive: true });
await pool(clips.map((c) => async () => {
  const list = join(tmp, c.id + '.txt'), out = join(ROOT, 'media/clips', c.id + '.mp4');
  writeFileSync(list, c.parts.map((_, i) => `file '${join(tmp, `${c.id}-${String(i).padStart(2, '0')}.mkv`)}'`).join('\n'));
  /* The narrator recorded quietly: less hiss, then the loudness people expect on the web. */
  await ff(['-f', 'concat', '-safe', '0', '-i', list, '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-g', String(FPS * 5), '-af', 'highpass=f=70,afftdn=nr=8:nf=-42,loudnorm=I=-17:TP=-1.5:LRA=11,aresample=44100', '-c:a', 'aac', '-b:a', '80k', '-ac', '1', '-movflags', '+faststart', '-map_metadata', '-1', out]);
  await ff(['-ss', String(c.poster), '-i', out, '-frames:v', '1', '-update', '1', '-vf', 'scale=960:-2', '-c:v', 'libwebp', '-quality', '78', join(ROOT, 'media/posters', c.id + '.webp')]);
  console.log(c.id, secondsOf(c) + ' s');
}), 2);
rmSync(tmp, { recursive: true, force: true });
