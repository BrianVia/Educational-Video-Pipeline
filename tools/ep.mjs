// ep.mjs: every tool works inside one episode folder (episodes/NN-slug). Pick it with --ep=NN (or a folder name) or
// EPISODE=NN; running from inside an episode folder, or having only one episode, needs neither.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));

export function enterEpisode() {
  const want = process.argv.find(a => a.startsWith('--ep='))?.slice(5) ?? process.env.EPISODE;
  if (!want && process.cwd().startsWith(ROOT + 'episodes/')) return process.cwd();
  const all = readdirSync(ROOT + 'episodes').filter(d => /^\d+-/.test(d)).sort();
  const hit = want ? all.filter(d => d === want || d.startsWith(String(want).padStart(2, '0') + '-')) : all.length === 1 ? all : [];
  if (hit.length !== 1) throw new Error(`pick an episode with --ep=NN (have: ${all.join(', ')})`);
  process.chdir(ROOT + 'episodes/' + hit[0]);
  return process.cwd();
}

// The episode's settings (title, slug, narrator voice): episode.json in the episode folder.
export const episode = () => JSON.parse(readFileSync('episode.json', 'utf8'));
