// music.mjs: compose the score with ElevenLabs Music, one section per scene, each exactly as long as its scene.
//   node tools/music.mjs --ep=NN    (writes assets/music/score.mp3 and assets/music/plan.json)
// Re-run after the timeline changes so the sections still line up with the scenes (or let tools/mix.mjs stretch them).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { eleven } from './eleven.mjs';
import { enterEpisode } from './ep.mjs';

enterEpisode();

const CUES = JSON.parse(readFileSync('cues.js', 'utf8').match(/const CUES = (.*);/)[1]);
// Styles come from the episode's music.json: { all: [styles for the whole score], avoid: [...], sections: { sceneId: [text, ...instruments] } }.
const { all: ALL, avoid: NO, sections: SECTION } = JSON.parse(readFileSync('music.json', 'utf8'));
const chunks = Object.entries(CUES.scenes).map(([id, [a, b]], i) => {
  const [text, ...inst] = SECTION[id];
  return { text, duration_ms: Math.round((b - a) * 1000), positive_styles: i ? inst : [...ALL, ...inst], negative_styles: NO, context_adherence: 'high' };
});
mkdirSync('assets/music', { recursive: true });
writeFileSync('assets/music/plan.json', JSON.stringify({ chunks }, null, 1));
const r = await eleven('/v1/music?output_format=mp3_48000_192', { composition_plan: { chunks }, model_id: 'music_v2' }, 'score');
writeFileSync('assets/music/score.mp3', Buffer.from(await r.arrayBuffer()));
console.log(`assets/music/score.mp3: ${chunks.length} sections, ${(chunks.reduce((s, c) => s + c.duration_ms, 0) / 1000).toFixed(1)} s`);
