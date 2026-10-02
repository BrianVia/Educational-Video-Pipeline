// sfx.mjs: generate the sound effects listed in assets/sfx/SFX_LIST.md with ElevenLabs (new or changed ones only).
//   node tools/sfx.mjs --ep=NN [--force=name,name]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { eleven } from './eleven.mjs';
import { enterEpisode } from './ep.mjs';

enterEpisode();

const force = new Set(String(process.argv.find(a => a.startsWith('--force='))?.slice(8) || '').split(',').filter(Boolean));
const list = readFileSync('assets/sfx/SFX_LIST.md', 'utf8').split('\n').map(l => l.split('|').map(s => s.trim())).filter(p => p.length === 3 && /^[a-z0-9_]+$/.test(p[0]));
const index = existsSync('assets/sfx/index.json') ? JSON.parse(readFileSync('assets/sfx/index.json', 'utf8')) : {};
for (const [name, text, secs] of list) {   // the API takes 0.5–30 s
  const key = createHash('sha1').update(text + secs).digest('hex').slice(0, 12);
  if (index[name] === key && existsSync(`assets/sfx/${name}.mp3`) && !force.has(name)) continue;
  const r = await eleven('/v1/sound-generation?output_format=mp3_44100_128', { text, duration_seconds: Math.min(30, Math.max(.5, +secs)), prompt_influence: .5, loop: /loopable/.test(text), model_id: 'eleven_text_to_sound_v2' }, name);
  writeFileSync(`assets/sfx/${name}.mp3`, Buffer.from(await r.arrayBuffer()));
  index[name] = key; writeFileSync('assets/sfx/index.json', JSON.stringify(index, null, 1));
  console.log(`generated ${name}`);
}
console.log(`${list.length} effects listed`);
