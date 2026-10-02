---
name: make-episode
description: Make or revise an episode of the painted educational cartoon series in this repo (p5.brush animation + ElevenLabs narration, music and effects). Use when asked to create a new episode on a topic, change narration, holds, voice, music or scenes of an existing episode, re-render, or deliver a new version.
---

# Make an episode

The pipeline turns a topic into a finished 5–8 minute MP4 with captions. Shared machinery lives at the repo root
(`src/`, `tools/`, `render.mjs`); each episode lives in `series/<series>/NN-slug/`. Every tool runs inside one episode:
pass `--ep=<series>/NN` (or `EPISODE=NN`, or run from inside the episode folder).

Read first: `docs/LEARNINGS.md` (what went wrong last time), `docs/ANIMATION_GUIDE.md` (rules for scene code), the
series' `STYLE.md` and `series.json` (audience, narrator, visual language), and the kit the series draws with:
`docs/CANID_API.md` + `docs/WORLD_API.md` (kids-science: animals, people, environments) or `docs/SYSTEMS_API.md`
(software-engineering: nodes, messages, logs, sequence diagrams, the duck). Book-based series: the source book lives
in `library/` (git-ignored); research = a brief from the chapter (`docs/BRIEF.md`, `docs/QUIZ.md` for `/teach-me`),
written in our own words. Episode 01 (`series/kids-science/01-wolves-to-dogs`) is
the worked example for every file below.

## New episode

1. **Folder.** `series/<series>/NN-slug/` with `episode.json` (`title`, `slug`; `voice` only to override the series'),
   `music.json` (score styles per scene), `config.js`, `studio.html`, `scenes/`,
   `assets/{vo,sfx,music}`, `captions/`, `docs/`. Copy the shape of episode 01; start `scenes/` as empty IIFE stubs
   and list them in `studio.html` in order.
2. **Research** (a subagent with web access): a fact sheet with a verdict and a kid-safe sentence per claim, sources
   opened and cited → `docs/research.md`. Nothing goes in the script that it doesn't support.
3. **Teaching brief and storyboard** → `docs/STORYBOARD.md`: central question, 2–4 learning goals, misconceptions,
   demonstrations, 2–4 participation pauses, the visual language (one meaning per colour), then a shot plan per scene.
   Art direction → `docs/STYLE.md` (palette, characters, typography, motion).
4. **Script** → `episode.txt` (format in `tools/script.mjs`): short lines at ~145–150 wpm for ages 7–10, a named pause
   for each participation moment, and a 1.5–3.5 s hold after every line that sets up something to look at.
5. **Voice.** Pick a Voice Library actor voice (not a stock voice), sample 4–5 on the same lines, check each by
   speech-to-text, let the human choose; set it in the episode's `episode.json` (`voice`). Then:
   `node tools/voice.mjs --ep=<series>/NN && node tools/timeline.mjs --ep=<series>/NN`. Verify the transcript against the script.
6. **Cast and world.** Reuse `canid()`, `person()`, environments and `label()`/`thread()`/`pointer()`; add what's
   missing to the shared files with a model-sheet loop and a doc entry.
7. **Style test.** Build ~30–45 s of one representative scene with final art, labels, effects and sound, render it
   (`node render.mjs --ep=<series>/NN --clip=a:b --out=out/test/test.mp4`), review, and write its lessons into
   `docs/ANIMATION_GUIDE.md` before fanning out.
8. **Scenes.** One painter per 1–2 scenes, each in its own git worktree, owning only its scene files and its heading in
   `assets/sfx/SFX_LIST.md`. Seams follow the paper-wipe contract in `ANIMATION_GUIDE.md`. Each painter reviews its own
   frames. Merge, then render a sample sweep of every scene to catch runtime errors.
9. **Sound.** `node tools/sfx.mjs --ep=<series>/NN` (new effects from SFX_LIST), `node tools/music.mjs --ep=<series>/NN` (one score section
   per scene), `node render.mjs --ep=<series>/NN --sounds && node tools/mix.mjs --ep=<series>/NN`. Check loudness and speech-to-music
   margins (targets in LEARNINGS).
10. **Render and review.** `node render.mjs --ep=<series>/NN --frames --workers=4`, then contact sheets every 2 s, strips at every
    seam, crops of faces. Fix, re-render only what changed.
11. **Deliver.** `node tools/deliver.mjs --ep=<series>/NN [--to=host:path]` → `out/final/vN/` (never overwrites). Verify sync on
    the MP4 with speech-to-text, update `docs/PRODUCTION_NOTES.md` (versions, verification, limitations), and ask a
    human to listen: Claude can't hear.

## Common revisions (no re-recording)

- **Add or lengthen a hold:** edit the `(seconds)` line in `episode.txt`, run `tools/timeline.mjs`, check that the
  visual uses the extra time, `render.mjs --sounds`, `tools/mix.mjs` (the score stretches per scene), re-render from the
  first changed scene onward, deliver.
- **Change one line of narration:** edit it, `tools/voice.mjs` (records only changed lines), then as above.
- **Fix one scene's art:** delete that scene's frame range in `out/frames`, re-run `--frames`, deliver.
- **New narrator:** change `voice` in `episode.json`, re-record all, `tools/music.mjs` (scene lengths moved), full
  re-render.
