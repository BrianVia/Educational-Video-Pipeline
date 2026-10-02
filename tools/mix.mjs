// mix.mjs: the final soundtrack. Narration on top, the score ducked under it, sound effects from the scenes' cues.
//   node render.mjs --ep=NN --sounds && node tools/mix.mjs --ep=NN
// Reads out/audio/vo.wav (tools/timeline.mjs), assets/music/score.mp3 (optional) and out/audio/sounds.json.
// Writes out/audio/mix.wav: 48 kHz stereo, loudness-normalised to -16 LUFS (tablet/phone friendly), peaks under -1.5 dBTP.
import { readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { enterEpisode } from './ep.mjs';

enterEpisode();

const MUSIC_DB = -20;            // score level under no speech; ducks a further ~10 dB while the narrator talks
const dur = +readFileSync('cues.js', 'utf8').match(/"duration":([\d.]+)/)[1];
const sounds = existsSync('out/audio/sounds.json') ? JSON.parse(readFileSync('out/audio/sounds.json', 'utf8')) : [];
const music = existsSync('assets/music/score.mp3');
for (const s of sounds) if (!existsSync(`assets/sfx/${s.name}.mp3`)) throw new Error(`missing assets/sfx/${s.name}.mp3 (cue at ${s.t}s)`);
// Generated effects come out at very different loudness, so each is levelled to the same average (RMS) level first;
// a cue's gain is then relative to that level.
const SFX_RMS = -24, level = {};
for (const name of new Set(sounds.map(s => s.name))) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', `assets/sfx/${name}.mp3`, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' });
  level[name] = SFX_RMS - +(r.stderr.match(/mean_volume: (-?[\d.]+) dB/)?.[1] ?? SFX_RMS);
}

const inputs = ['-i', 'out/audio/vo.wav', ...(music ? ['-i', 'assets/music/score.mp3'] : []), ...sounds.flatMap(s => [...(s.loop ? ['-stream_loop', '-1'] : []), '-i', `assets/sfx/${s.name}.mp3`])];
// The narration keys two duckers: the score drops ~10 dB under speech, the effects ~6 dB, so neither covers a word.
const f = ['[0:a]aformat=channel_layouts=stereo,asplit=3[vo][key][key2]'], stems = [];
if (music) {
  // The score was composed with one section per scene (assets/music/plan.json). When holds are added later, each section
  // is time-stretched (pitch kept) to its scene's new length instead of composing a new score.
  // section lengths as composed, one per scene (older plans have one chunk per scene and no scene ids)
  const chunks = JSON.parse(readFileSync('assets/music/plan.json', 'utf8')).chunks, ids = Object.keys(JSON.parse(readFileSync('cues.js', 'utf8').match(/const CUES = (.*);/)[1]).scenes);
  const plan = chunks[0].scene ? ids.map(id => chunks.filter(c => c.scene === id).reduce((s, c) => s + c.duration_ms, 0) / 1000) : chunks.map(c => c.duration_ms / 1000);
  const scenes = Object.values(JSON.parse(readFileSync('cues.js', 'utf8').match(/const CUES = (.*);/)[1]).scenes).map(([a, b]) => b - a);
  if (plan.length !== scenes.length) throw new Error('assets/music/plan.json and the scenes disagree: re-run tools/music.mjs');
  let at = 0; const parts = plan.map((d, i) => { const p = `[p${i}]atrim=${at.toFixed(3)}:${(at + d).toFixed(3)},asetpts=PTS-STARTPTS,atempo=${(d / scenes[i]).toFixed(5)}[q${i}]`; at += d; return p; });
  f.push(`[1:a]asplit=${plan.length}${plan.map((_, i) => `[p${i}]`).join('')}`, ...parts,
    `${plan.map((_, i) => `[q${i}]`).join('')}concat=n=${plan.length}:v=0:a=1,aformat=channel_layouts=stereo,volume=${MUSIC_DB}dB[m]`,
    '[m][key]sidechaincompress=threshold=0.02:ratio=6:attack=40:release=600,asplit=2[md][mstem]');
}
else f.push('[key]anullsink');
sounds.forEach((s, i) => {
  const k = i + (music ? 2 : 1), fade = s.fade ? `,afade=t=in:d=${s.fade}` + (s.dur ? `,afade=t=out:st=${s.dur - s.fade}:d=${s.fade}` : '') : '';
  f.push(`[${k}:a]aformat=channel_layouts=stereo${s.dur ? `,atrim=0:${s.dur}` : ''}${fade},volume=${(s.gain + level[s.name]).toFixed(1)}dB,adelay=${Math.round(s.t * 1000)}:all=1[s${i}]`);
});
if (sounds.length) f.push(`${sounds.map((_, i) => `[s${i}]`).join('')}amix=inputs=${sounds.length}:normalize=0:dropout_transition=0[sx]`, '[sx][key2]sidechaincompress=threshold=0.015:ratio=8:attack=5:release=300,asplit=2[sd][sstem]');
else f.push('[key2]anullsink');
const pad = `apad=whole_dur=${dur},atrim=0:${dur}`, bus = ['[vo]', ...(music ? ['[md]'] : []), ...(sounds.length ? ['[sd]'] : [])];
f.push(`${bus.join('')}amix=inputs=${bus.length}:normalize=0:dropout_transition=0,${pad},loudnorm=I=-16:TP=-1.5:LRA=11[out]`);
// stems (unnormalised, for checking the balance): score as ducked, effects as ducked
if (music) { f.push(`[mstem]${pad}[ms]`); stems.push('-map', '[ms]', '-ar', '48000', 'out/audio/stem_music.wav'); }
if (sounds.length) { f.push(`[sstem]${pad}[ss]`); stems.push('-map', '[ss]', '-ar', '48000', 'out/audio/stem_sfx.wav'); }
const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...inputs, '-filter_complex', f.join(';'), '-map', '[out]', '-ar', '48000', '-ac', '2', 'out/audio/mix.wav', ...stems], { stdio: 'inherit' });
if (r.status) throw new Error('ffmpeg mix failed');
console.log(`out/audio/mix.wav  ${dur}s, ${sounds.length} sound cues, ${music ? 'with' : 'NO'} score`);
