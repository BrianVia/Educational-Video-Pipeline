// music.mjs: compose the score with ElevenLabs Music, one section per scene, each exactly as long as its scene.
//   node tools/music.mjs --ep=NN    (writes assets/music/score.mp3 and assets/music/plan.json)
// Re-run after the timeline changes so the sections still line up with the scenes (or let tools/mix.mjs stretch them).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { eleven } from './eleven.mjs';
import { enterEpisode } from './ep.mjs';

enterEpisode();

const CUES = JSON.parse(readFileSync('cues.js', 'utf8').match(/const CUES = (.*);/)[1]);
// Styles come from the episode's music.json: { all: [styles for the whole score], avoid: [...], sections: { sceneId: [text, ...instruments] } }.
const { all: ALL, avoid: NO, sections: SECTION } = JSON.parse(readFileSync('music.json', 'utf8'));
// One section per scene; a scene longer than the API's 120 s chunk limit becomes several equal chunks of the same section.
const chunks = Object.entries(CUES.scenes).flatMap(([id, [a, b]], i) => {
  const [text, ...inst] = SECTION[id], ms = Math.round((b - a) * 1000), n = Math.ceil(ms / 115000);
  return Array.from({ length: n }, (_, j) => ({ scene: id, text: j ? `${text} (continued)` : text, duration_ms: j < n - 1 ? Math.floor(ms / n) : ms - Math.floor(ms / n) * (n - 1),
    positive_styles: i || j ? inst : [...ALL, ...inst], negative_styles: NO, context_adherence: 'high' }));
});
mkdirSync('assets/music', { recursive: true });
writeFileSync('assets/music/plan.json', JSON.stringify({ chunks }, null, 1));
// The API composes at most 10 minutes per request: longer episodes are composed in parts that break between scenes
// (each part restating the overall styles), then joined.
const parts = [[]], sceneMs = id => chunks.filter(c => c.scene === id).reduce((s, c) => s + c.duration_ms, 0);
for (const c of chunks) {
  const last = parts.at(-1), len = last.reduce((s, x) => s + x.duration_ms, 0);
  if (last.length && last.at(-1).scene !== c.scene && len + sceneMs(c.scene) > 590000) parts.push([]);   // whole scenes only
  parts.at(-1).push(c);
}
mkdirSync('out/audio', { recursive: true });
for (const [i, part] of parts.entries()) {
  const plan = part.map(({ scene, ...c }, j) => j || !i ? c : { ...c, positive_styles: [...ALL, ...c.positive_styles] });
  const r = await eleven('/v1/music?output_format=mp3_48000_192', { composition_plan: { chunks: plan }, model_id: 'music_v2' }, `score part ${i + 1}`);
  writeFileSync(`out/audio/score_part${i}.mp3`, Buffer.from(await r.arrayBuffer()));
}
const ff = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...parts.flatMap((_, i) => ['-i', `out/audio/score_part${i}.mp3`]), '-filter_complex',
  `${parts.map((_, i) => `[${i}:a]`).join('')}concat=n=${parts.length}:v=0:a=1[a]`, '-map', '[a]', '-b:a', '192k', 'assets/music/score.mp3'], { stdio: 'inherit' });
if (ff.status) throw new Error('ffmpeg failed joining the score parts');
console.log(`assets/music/score.mp3: ${chunks.length} sections in ${parts.length} part(s), ${(chunks.reduce((s, c) => s + c.duration_ms, 0) / 1000).toFixed(1)} s`);
