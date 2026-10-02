// deliver.mjs: package the current render as the next numbered version. Never overwrites an earlier version, so any
// past cut can be reviewed again.
//   node tools/deliver.mjs --ep=NN [--to=via@dfinitiv-macbook-pro:Downloads/biscuits-wild-family]
// Needs out/frames (render.mjs --frames) and out/audio/mix.wav (tools/mix.mjs). Writes out/final/vN/ with
// <slug>-vN.mp4 (video, sound, English caption track), the SRT/VTT captions, the timed script and the
// production notes; --to also copies that folder to <host>:<path>/vN/.
import { readdirSync, mkdirSync, copyFileSync, rmSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { enterEpisode, episode } from './ep.mjs';

enterEpisode();
const { title, slug } = episode(), RENDER = fileURLToPath(new URL('../render.mjs', import.meta.url));

const to = process.argv.find(a => a.startsWith('--to='))?.slice(5);
const run = (cmd, args) => { const r = spawnSync(cmd, args, { stdio: 'inherit' }); if (r.status) throw new Error(`${cmd} ${args.join(' ')} failed`); };

mkdirSync('out/final', { recursive: true });
const n = Math.max(0, ...readdirSync('out/final').map(d => +(d.match(/^v(\d+)$/)?.[1] ?? 0))) + 1;
const dir = `out/final/v${n}`, mp4 = `${dir}/${slug}-v${n}.mp4`;
if (existsSync(dir)) throw new Error(`${dir} already exists`);
mkdirSync(dir);

run(process.execPath, [RENDER, '--encode', `--out=${dir}/_av.mp4`]);
run('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${dir}/_av.mp4`, '-i', 'captions/episode.en.srt', '-map', '0', '-map', '1', '-c', 'copy',
  '-c:s', 'mov_text', '-metadata:s:s:0', 'language=eng', '-metadata:s:s:0', 'title=English',
  '-metadata', `title=${title} (v${n})`, '-movflags', '+faststart', mp4]);
rmSync(`${dir}/_av.mp4`);
for (const f of ['captions/episode.en.srt', 'captions/episode.en.vtt', 'docs/SCRIPT_TIMED.md', 'docs/PRODUCTION_NOTES.md', 'docs/BRIEF.md', 'docs/QUIZ.md']) if (existsSync(f)) copyFileSync(f, `${dir}/${f.split('/').pop()}`);
console.log(`wrote ${dir}`);

if (to) {
  const [host, path] = to.split(':');
  run('ssh', ['-o', 'BatchMode=yes', host, `mkdir -p '${path}/v${n}'`]);
  run('scp', ['-q', '-o', 'BatchMode=yes', ...readdirSync(dir).map(f => `${dir}/${f}`), `${host}:${path}/v${n}/`]);
  console.log(`copied to ${host}:${path}/v${n}`);
}
