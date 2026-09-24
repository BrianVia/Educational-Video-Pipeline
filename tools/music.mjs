// music.mjs: compose the score with ElevenLabs Music, one section per scene, each exactly as long as its scene.
//   node tools/music.mjs --ep=NN    (writes assets/music/score.mp3 and assets/music/plan.json)
// Re-run after the timeline changes so the sections still line up with the scenes.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { eleven } from './eleven.mjs';
import { enterEpisode } from './ep.mjs';

enterEpisode();

const CUES = JSON.parse(readFileSync('cues.js', 'utf8').match(/const CUES = (.*);/)[1]);
const ALL = ['instrumental', 'children\'s storybook animation score', 'gentle', 'warm', 'soft dynamics under narration', '84 BPM'];
const NO = ['vocals', 'singing', 'choir', 'heavy drums', 'electronic', 'distortion', 'loud brass', 'horror'];
const SECTION = {
  s01: ['[Intro] cozy night at home, curious and a little funny', 'celesta', 'pizzicato strings', 'soft acoustic guitar'],
  s02: ['[Verse] looking through an old family album, nostalgic, then mysterious as the pages fly back in time', 'music box', 'warm strings', 'harp glissando'],
  s03: ['[Verse] a snowy Ice Age valley at night, wonder, calm and cold', 'sustained soft strings', 'harp', 'sparse flute'],
  s04: ['[Bridge] wolves at the edge of a campfire, quiet gentle suspense, then warm', 'low warm drone', 'soft frame drum heartbeat', 'cello'],
  s05: ['[Build] generations passing, time flowing, slowly building wonder', 'harp arpeggios', 'strings', 'glockenspiel'],
  s06: ['[Verse] a playful science experiment with foxes on a snowy farm', 'pizzicato strings', 'clarinet', 'light woodblock'],
  s07: ['[Chorus] a joyful parade of many kinds of dogs in a sunny meadow', 'bright acoustic ensemble', 'ukulele', 'bouncy bass'],
  s08: ['[Outro] back home under the moon, the opening theme returns as a lullaby and resolves', 'soft piano', 'celesta', 'warm strings'],
};
const chunks = Object.entries(CUES.scenes).map(([id, [a, b]], i) => {
  const [text, ...inst] = SECTION[id];
  return { text, duration_ms: Math.round((b - a) * 1000), positive_styles: i ? inst : [...ALL, ...inst], negative_styles: NO, context_adherence: 'high' };
});
mkdirSync('assets/music', { recursive: true });
writeFileSync('assets/music/plan.json', JSON.stringify({ chunks }, null, 1));
const r = await eleven('/v1/music?output_format=mp3_48000_192', { composition_plan: { chunks }, model_id: 'music_v2' }, 'score');
writeFileSync('assets/music/score.mp3', Buffer.from(await r.arrayBuffer()));
console.log(`assets/music/score.mp3: ${chunks.length} sections, ${(chunks.reduce((s, c) => s + c.duration_ms, 0) / 1000).toFixed(1)} s`);
