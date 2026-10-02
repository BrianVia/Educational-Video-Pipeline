# Educational Video Pipeline

Hand-painted educational cartoons for kids, made in code. Every frame is painted with p5.js + p5.brush (watercolour
and ink) and rendered in headless Chrome on the GPU. Narration, sound effects and music come from ElevenLabs. Each
action is keyed to a narration word, so the voice, the pauses and the animation stay in sync through any revision.

## Series

| Series | Audience | Episodes |
|---|---|---|
| `series/kids-science/` | ages 7–10 | 01 · Biscuit's Wild Family: How Wolves Became Dogs (7:02, final v4) |
| `series/software-engineering/` | working engineers | in progress: *Designing Data-Intensive Applications* (2nd ed.) ch. 6, Replication |

Each series folder can hold a `series.json` and shared notes (audience, narrator, style) that its episodes follow.
Source books live in `library/` and are never committed.

## Layout

| path | what it is |
|---|---|
| `series/<series>/NN-slug/` | One episode: `episode.txt` (narration + pauses), `episode.json` (title, voice), `scenes/`, `assets/` (voice, effects, score), `captions/`, `docs/` (research, storyboard, style, timed script, production notes), `studio.html`. Renders go to its `out/` (not committed). |
| `src/` | Shared engine (`core.js`, `timeline.js`), the cast (`cast/canid.js` for every wolf, dog and fox; `cast/people.js`), the world (`props.js`: environments, album, labels, threads, pointer, wipes), and the systems kit (`systems.js`). |
| `tools/` | Narration, timeline, effects, score, mix and delivery tools. Each runs inside an episode (`--ep=<series>/NN`). |
| `render.mjs` | Headless renderer: contact sheets, strips, crops, clips, frames, sound cues. |
| `docs/` | Shared guides: `LEARNINGS.md` (read first), `ANIMATION_GUIDE.md`, and the kits: `CANID_API.md` + `WORLD_API.md` (animals, people, environments), `SYSTEMS_API.md` (servers, messages, logs, sequence diagrams). |
| `.claude/skills/make-episode/` | The step-by-step recipe for making or revising an episode. |

## Make or revise an episode

The full recipe is in [`.claude/skills/make-episode/SKILL.md`](.claude/skills/make-episode/SKILL.md). The commands:

```bash
npm install
node tools/voice.mjs --ep=kids-science/01          # record new or changed narration lines (cached)
node tools/timeline.mjs --ep=kids-science/01       # cues, narration track, captions, timed script
node tools/sfx.mjs --ep=kids-science/01            # effects listed in assets/sfx/SFX_LIST.md
node tools/music.mjs --ep=kids-science/01          # score, one section per scene
node render.mjs --ep=kids-science/01 --sounds && node tools/mix.mjs --ep=kids-science/01
node render.mjs --ep=kids-science/01 --frames --workers=4
node tools/deliver.mjs --ep=kids-science/01 [--to=host:path]   # → out/final/vN/, never overwrites
```

Open `series/<series>/NN-slug/studio.html` in Chrome to scrub an episode (`?t=95` jumps to a time).

## Setup

- Node.js, ffmpeg, and Chrome (`npx @puppeteer/browsers install chrome@stable --path ~/.cache/puppeteer-browsers`;
  `render.mjs` finds it).
- Linux GPU: the user needs the `render` group and `libegl1 libegl-mesa0`; the renderer re-runs itself under
  `sg render` if the session predates the group. Without a GPU, frames take ~13 s instead of ~0.1 s.
- `ELEVENLABS_API_KEY=...` in `.env` (a paid plan: music needs it, and the free tier can be switched off mid-job).

## Credits

Engine adapted from [ClaudeAnimationBase](https://github.com/JohnHeibel/ClaudeAnimationBase) by John Heibel (MIT,
`docs/LICENSE-ClaudeAnimationBase.txt`), itself from [PDoomVideo](https://github.com/JohnHeibel/PDoomVideo).
Font: Baloo 2 (SIL Open Font License, `assets/fonts/OFL-Baloo2.txt`).
