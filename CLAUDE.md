# Educational Video Pipeline

To make or revise an episode, follow `.claude/skills/make-episode/SKILL.md`. Read `docs/LEARNINGS.md` before
changing timing, voice, sound or scenes.

- Shared code lives at the root (`src/`, `tools/`, `render.mjs`); each episode lives in `series/<series>/NN-slug/`. Every
  tool and the renderer take `--ep=<series>/NN`.
- Never overwrite a delivered version: `tools/deliver.mjs` writes the next `out/final/vN/`.
- Don't re-record narration or re-compose music unless asked: holds and timing changes re-use the recordings, and
  `tools/mix.mjs` stretches the score to new scene lengths.
- Scene code keys actions to narration words (`word()`, `L()`, `P()`, `S()`), never to raw seconds.
- Claude can't hear. Verify audio by measurement (speech-to-text, loudness, speech-to-music margins) and ask a human to
  listen.
