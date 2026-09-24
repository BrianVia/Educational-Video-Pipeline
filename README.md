# Biscuit's Wild Family

A 7-minute hand-painted educational cartoon for ages 7–10: how wolves became dogs.
Everything is painted in code (p5.js + p5.brush watercolour and ink) and rendered frame by frame in headless Chrome.
Narration, sound effects and the score come from ElevenLabs.

## What's here

| path | what it is |
|---|---|
| `script/episode.txt` | The narration and its pauses. The one source of truth for words and timing. |
| `docs/research.md` | Fact sheet with sources. Every claim in the script is checked against it. |
| `docs/STORYBOARD.md` | Teaching brief, visual language, and the shot plan for every scene. |
| `docs/STYLE.md` | Palette, characters, typography, motion rules. |
| `docs/SCRIPT_TIMED.md` | The narration with real timings (generated). |
| `captions/` | English captions, SRT and VTT (generated from the narration's word timings). |
| `src/` | The engine (`core.js`, `timeline.js`), the cast, the world, and one file per scene in `src/scenes/`. |
| `tools/` | Narration, timeline, sound effects, score and mix tools. |
| `assets/` | Recorded narration, sound effects, score, font. |
| `render.mjs` | Headless renderer: contact sheets, strips, crops, clips, frames, MP4. |

## Make it

Needs Node.js, ffmpeg, and Chrome (`npx @puppeteer/browsers install chrome@stable --path ~/.cache/puppeteer-browsers`
works; `render.mjs` finds it). On Linux the GPU needs the `render` group; the renderer re-runs itself under `sg render`
if the session doesn't have it yet. Put `ELEVENLABS_API_KEY=...` in `.env` to regenerate audio.

```bash
npm install
node tools/voice.mjs          # record new or changed narration lines
node tools/timeline.mjs       # cues, narration track, captions, timed script
node tools/sfx.mjs            # sound effects from assets/sfx/SFX_LIST.md
node tools/music.mjs          # score, one section per scene
node render.mjs --sounds && node tools/mix.mjs            # final soundtrack → out/audio/mix.wav
node render.mjs --frames --workers=6                      # every frame → out/frames (resumable)
node tools/deliver.mjs [--to=host:path]                  # next version → out/final/vN/ (never overwrites)
```

Open `studio.html` in Chrome to scrub the episode (`?t=95` jumps to a time).

## Credits

Engine adapted from [ClaudeAnimationBase](https://github.com/JohnHeibel/ClaudeAnimationBase) by John Heibel (MIT,
`docs/LICENSE-ClaudeAnimationBase.txt`), itself from [PDoomVideo](https://github.com/JohnHeibel/PDoomVideo).
Font: Baloo 2 (SIL Open Font License, `assets/fonts/OFL-Baloo2.txt`).
