// mix.mjs: the final soundtrack. Narration on top, the score ducked under it, sound effects from the scenes' cues.
//   node render.mjs --sounds && node tools/mix.mjs
// Reads out/audio/vo.wav (tools/timeline.mjs), assets/music/score.mp3 (optional) and out/audio/sounds.json.
// Writes out/audio/mix.wav: 48 kHz stereo, loudness-normalised to -16 LUFS (tablet/phone friendly), peaks under -1.5 dBTP.
import { readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const MUSIC_DB = -17;            // score level under no speech; ducks a further ~10 dB while the narrator talks
const dur = +readFileSync('src/cues.js', 'utf8').match(/"duration":([\d.]+)/)[1];
const sounds = existsSync('out/audio/sounds.json') ? JSON.parse(readFileSync('out/audio/sounds.json', 'utf8')) : [];
const music = existsSync('assets/music/score.mp3');
for (const s of sounds) if (!existsSync(`assets/sfx/${s.name}.mp3`)) throw new Error(`missing assets/sfx/${s.name}.mp3 (cue at ${s.t}s)`);

const inputs = ['-i', 'out/audio/vo.wav', ...(music ? ['-i', 'assets/music/score.mp3'] : []), ...sounds.flatMap(s => [...(s.loop ? ['-stream_loop', '-1'] : []), '-i', `assets/sfx/${s.name}.mp3`])];
const f = ['[0:a]aformat=channel_layouts=stereo,asplit=2[vo][key]'], mixIn = ['[vo]'];
if (music) {
  f.push(`[1:a]aformat=channel_layouts=stereo,volume=${MUSIC_DB}dB[m]`, '[m][key]sidechaincompress=threshold=0.02:ratio=6:attack=40:release=600[md]');
  mixIn.push('[md]');
} else f.push('[key]anullsink');
sounds.forEach((s, i) => {
  const k = i + (music ? 2 : 1), fade = s.fade ? `,afade=t=in:d=${s.fade}` + (s.dur ? `,afade=t=out:st=${s.dur - s.fade}:d=${s.fade}` : '') : '';
  f.push(`[${k}:a]aformat=channel_layouts=stereo${s.dur ? `,atrim=0:${s.dur}` : ''}${fade},volume=${s.gain}dB,adelay=${Math.round(s.t * 1000)}:all=1[s${i}]`);
  mixIn.push(`[s${i}]`);
});
f.push(`${mixIn.join('')}amix=inputs=${mixIn.length}:normalize=0:dropout_transition=0,apad=whole_dur=${dur},atrim=0:${dur},loudnorm=I=-16:TP=-1.5:LRA=11[out]`);
const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', f.join(';'), '-map', '[out]', '-ar', '48000', '-ac', '2', 'out/audio/mix.wav'], { stdio: 'inherit' });
if (r.status) throw new Error('ffmpeg mix failed');
console.log(`out/audio/mix.wav  ${dur}s, ${sounds.length} sound cues, ${music ? 'with' : 'NO'} score`);
