// eleven.mjs: a tiny ElevenLabs client (key from .env), with retries on rate limits and server errors.
import { readFileSync } from 'node:fs';
import { ROOT } from './ep.mjs';

const KEY = process.env.ELEVENLABS_API_KEY || readFileSync(ROOT + '.env', 'utf8').match(/^ELEVENLABS_API_KEY=(.+)$/m)?.[1];
if (!KEY) throw new Error('ELEVENLABS_API_KEY missing (.env)');

export async function eleven(path, body, what) {
  for (let attempt = 1; ; attempt++) {
    const r = await fetch(`https://api.elevenlabs.io${path}`, { method: 'POST', headers: { 'xi-api-key': KEY, 'content-type': 'application/json' }, body: JSON.stringify(body) });
    if (r.ok) return r;
    if (r.status !== 429 && r.status < 500 || attempt === 4) throw new Error(`${what}: ${r.status} ${await r.text()}`);
    await new Promise(ok => setTimeout(ok, 2000 * attempt));
  }
}
