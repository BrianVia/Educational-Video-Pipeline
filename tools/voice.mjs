// voice.mjs: record every narration line with ElevenLabs, with character timings.
//   node tools/voice.mjs            record new or changed lines (cached by voice + model + settings + text)
//   node tools/voice.mjs --force=s01a,s03b   re-record these lines (a new take)
// Writes assets/vo/<id>.mp3 and assets/vo/<id>.json ({ key, text, alignment }). Reads ELEVENLABS_API_KEY from .env.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { parseScript, forModel } from './script.mjs';

export const VOICE = {
  id: 'hpp4J3VqNfWAUOO0d1Us', // Bella: warm, bright, American, educational
  model: 'eleven_multilingual_v2',
  settings: { stability: 0.5, similarity_boost: 0.75, style: 0.25, use_speaker_boost: true, speed: 0.92 },
};

const args = Object.fromEntries(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const force = new Set(String(args.force || '').split(',').filter(Boolean));
const KEY = process.env.ELEVENLABS_API_KEY || readFileSync('.env', 'utf8').match(/^ELEVENLABS_API_KEY=(.+)$/m)?.[1];
if (!KEY) throw new Error('ELEVENLABS_API_KEY missing (.env)');

const lines = parseScript().flatMap(s => s.items).filter(i => i.kind === 'line');
const keyOf = (l, take) => createHash('sha1').update(JSON.stringify([VOICE, forModel(l.text, VOICE.model), take])).digest('hex').slice(0, 16);
mkdirSync('assets/vo', { recursive: true });

async function record(l, i) {
  const f = `assets/vo/${l.id}`, old = existsSync(f + '.json') ? JSON.parse(readFileSync(f + '.json', 'utf8')) : null;
  const take = force.has(l.id) ? (old?.take || 0) + 1 : old?.take || 0, key = keyOf(l, take);
  if (old?.key === key && existsSync(f + '.mp3')) return false;
  const body = { text: forModel(l.text, VOICE.model), model_id: VOICE.model, voice_settings: VOICE.settings, seed: 1000 + take };
  if (VOICE.model !== 'eleven_v3') Object.assign(body, { previous_text: lines[i - 1] && forModel(lines[i - 1].text, VOICE.model), next_text: lines[i + 1] && forModel(lines[i + 1].text, VOICE.model) });
  for (let attempt = 1; ; attempt++) {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE.id}/with-timestamps?output_format=mp3_44100_128`,
      { method: 'POST', headers: { 'xi-api-key': KEY, 'content-type': 'application/json' }, body: JSON.stringify(body) });
    if (r.ok) {
      const d = await r.json();
      writeFileSync(f + '.mp3', Buffer.from(d.audio_base64, 'base64'));
      writeFileSync(f + '.json', JSON.stringify({ key, take, text: l.text, alignment: d.alignment }));
      console.log(`recorded ${l.id}  ${d.alignment.character_end_times_seconds.at(-1).toFixed(2)} s`);
      return true;
    }
    if (r.status !== 429 && r.status < 500 || attempt === 4) throw new Error(`${l.id}: ${r.status} ${await r.text()}`);
    await new Promise(ok => setTimeout(ok, 2000 * attempt));
  }
}

let next = 0, n = 0;
await Promise.all(Array.from({ length: 3 }, async () => { while (next < lines.length) { const i = next++; if (await record(lines[i], i)) n++; } }));
console.log(`${n} recorded, ${lines.length - n} cached`);
