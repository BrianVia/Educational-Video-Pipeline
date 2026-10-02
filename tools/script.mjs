// script.mjs: parse an episode's episode.txt, the one source of truth for narration and timing.
//
//   == s01 Title of scene            starts a scene
//   [s01a] Words the narrator says.  a narration line (id in brackets); {direction} tags are voice direction, not spoken
//   (1.5)                            silence after the previous item, in seconds
//   (4 s04q)                         a named silence (participation pauses, silent action beats), addressable as P('s04q')
//   # comment                        ignored
import { readFileSync } from 'node:fs';

export function parseScript(path = 'episode.txt') {
  const scenes = [];
  for (const [n, raw] of readFileSync(path, 'utf8').split('\n').entries()) {
    const s = raw.trim();
    if (!s || s.startsWith('#')) continue;
    let m;
    if ((m = s.match(/^==\s*(\S+)\s*(.*)$/))) scenes.push({ id: m[1], title: m[2], items: [] });
    else if ((m = s.match(/^\[(\S+)\]\s*(.+)$/))) scenes.at(-1).items.push({ kind: 'line', id: m[1], text: m[2] });
    else if ((m = s.match(/^\((\d+(?:\.\d+)?)(?:\s+(\S+))?\)$/))) scenes.at(-1).items.push({ kind: 'pause', dur: +m[1], id: m[2] });
    else throw new Error(`script line ${n + 1} not understood: ${s}`);
  }
  return scenes;
}

// What the narrator says: direction tags removed (they become audio tags only for eleven_v3).
export const spoken = text => text.replace(/\{[^}]*\}\s*/g, '').replace(/\s+/g, ' ').trim();
export const forModel = (text, model) => /^eleven_v[34]/.test(model) ? text.replace(/\{([^}]*)\}/g, '[$1]') : spoken(text);   // v3/v4 take audio tags
