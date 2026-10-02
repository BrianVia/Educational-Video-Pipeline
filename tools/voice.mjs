// voice.mjs: record every narration line with ElevenLabs, with character timings.
//   node tools/voice.mjs --ep=NN            record new or changed lines (cached by voice + model + settings + text)
//   node tools/voice.mjs --ep=NN --force=s01a,s03b   re-record these lines (a new take)
// The narrator is set per episode in episode.json ("voice": { id, model, settings }).
// Writes assets/vo/<id>.mp3 and assets/vo/<id>.json ({ key, text, alignment }).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { parseScript, forModel } from './script.mjs';
import { eleven } from './eleven.mjs';
import { enterEpisode, episode } from './ep.mjs';

enterEpisode();
const { name, ...VOICE } = episode().voice;   // v3 stability: 0 creative, .5 natural, 1 robust

const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const force = new Set(String(args.force || '').split(',').filter(Boolean));

const lines = parseScript().flatMap(s => s.items).filter(i => i.kind === 'line');
const keyOf = (l, take) => createHash('sha1').update(JSON.stringify([VOICE, forModel(l.text, VOICE.model), take])).digest('hex').slice(0, 16);
mkdirSync('assets/vo', { recursive: true });

async function record(l, i) {
  const f = `assets/vo/${l.id}`, old = existsSync(f + '.json') ? JSON.parse(readFileSync(f + '.json', 'utf8')) : null;
  const take = force.has(l.id) ? (old?.take || 0) + 1 : old?.take || 0, key = keyOf(l, take);
  if (old?.key === key && existsSync(f + '.mp3')) return false;
  const body = { text: forModel(l.text, VOICE.model), model_id: VOICE.model, voice_settings: VOICE.settings, seed: 1000 + take };
  if (/^eleven_(multilingual|turbo|flash)/.test(VOICE.model)) Object.assign(body, { previous_text: lines[i - 1] && forModel(lines[i - 1].text, VOICE.model), next_text: lines[i + 1] && forModel(lines[i + 1].text, VOICE.model) });
  const r = await eleven(`/v1/text-to-speech/${VOICE.id}/with-timestamps?output_format=mp3_44100_128`, body, l.id), d = await r.json();
  writeFileSync(f + '.mp3', Buffer.from(d.audio_base64, 'base64'));
  writeFileSync(f + '.json', JSON.stringify({ key, take, text: l.text, alignment: d.alignment }));
  console.log(`recorded ${l.id}  ${d.alignment.character_end_times_seconds.at(-1).toFixed(2)} s`);
  return true;
}

let next = 0, n = 0;
await Promise.all(Array.from({ length: 3 }, async () => { while (next < lines.length) { const i = next++; if (await record(lines[i], i)) n++; } }));
console.log(`${n} recorded, ${lines.length - n} cached`);
