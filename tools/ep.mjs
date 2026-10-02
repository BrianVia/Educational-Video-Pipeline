// ep.mjs: every tool works inside one episode folder, series/<series>/<NN-slug>. Pick it with --ep (or EPISODE=):
//   --ep=software-engineering/01   series + episode number      --ep=01-wolves-to-dogs   a unique episode folder name
//   --ep=kids-science/01-wolves-to-dogs                          running from inside an episode folder needs nothing.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));

export function enterEpisode() {
  const want = process.argv.find(a => a.startsWith('--ep='))?.slice(5) ?? process.env.EPISODE;
  if (!want) for (let d = process.cwd(); d.startsWith(ROOT + 'series/'); d = dirname(d)) if (existsSync(d + '/episode.json')) { process.chdir(d); return d; }
  const all = readdirSync(ROOT + 'series').flatMap(s => readdirSync(ROOT + 'series/' + s).filter(e => /^\d+-/.test(e)).map(e => `${s}/${e}`));
  const num = n => String(n).padStart(2, '0') + '-';
  const hit = !want ? [] : all.filter(p => {
    const [s, e] = p.split('/'), [ws, we] = String(want).includes('/') ? String(want).split('/') : [null, String(want)];
    return (!ws || ws === s) && (e === we || e.startsWith(num(we)));
  });
  if (hit.length !== 1) throw new Error(`pick one episode with --ep=<series>/<NN> (have: ${all.join(', ')})`);
  process.chdir(ROOT + 'series/' + hit[0]);
  return process.cwd();
}

// The episode's settings (title, slug, narrator voice): its series' series.json, overridden by its own episode.json.
const json = f => existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {};
export const episode = () => ({ ...json('../series.json'), ...json('episode.json') });
