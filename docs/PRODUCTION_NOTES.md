# Production notes: "Biscuit's Wild Family"

## At a glance

- **Target age:** 7–10 (no age was given; chosen because the topic needs inheritance and selection across
  generations, which this age can follow with concrete demonstrations).
- **Runtime:** see `docs/SCRIPT_TIMED.md` (7:14 at the last timeline build). 1920×1080, 24 fps, H.264 + AAC.
- **Central question:** how did wild wolves turn into dogs like Biscuit?
- **Learning goals:** see `docs/STORYBOARD.md` (teaching brief).
- **Facts and sources:** `docs/research.md` (46 sources opened and cited; verdicts per claim).

## Pipeline

1. Research brief → `docs/research.md`. Script checked against it (corrections: "more than 14,000 years ago" not
   "15,000"; ancestral wolves "not found yet", not "extinct"; how it began framed as "many scientists think", with pup
   adoption as a possibility; fox founders came from fur farms; floppy ears etc. in "a few" foxes, cause still studied).
2. Script (`script/episode.txt`) → ElevenLabs narration with character timings (voice "Bella", eleven_multilingual_v2,
   speed 0.92) → `tools/timeline.mjs` builds cues, captions, the timed script and the narration track.
3. Art: p5.brush watercolour and ink, painted in code and rendered headless on the GPU (Radeon 8060S via ANGLE/EGL).
   One parametric canine rig for every wolf, dog, pup and fox, so wolf-to-dog change is a change of traits.
4. Scenes key every action to narration word times, so re-recorded lines re-sync automatically.
5. Sound: ElevenLabs sound effects (`assets/sfx/SFX_LIST.md`) and a score composed in 8 sections sized to the 8 scenes;
   `tools/mix.mjs` ducks the score under speech and normalises to −16 LUFS.

## Decision log

- Painted-in-code animation instead of a video model: characters stay on model across 7 minutes, counts and diagrams
  are exact, and revisions are cheap. No image or video generation was used.
- ElevenLabs free tier was disabled mid-recording ("unusual activity"); the account was upgraded to Creator and the
  remaining lines recorded with the same voice and settings.
- Runtime trimmed from an estimated 7:48 to 7:14 by tightening holds and a few sentences; participation pauses kept
  at 3–4.5 s.

## Verification

(Filled in at the end: what was checked by frame inspection, by automated analysis, and what could not be checked.)

## Attribution

- Engine adapted from ClaudeAnimationBase by John Heibel (MIT), from PDoomVideo.
- p5.js (LGPL-2.1) and p5.brush (MIT) are loaded from node_modules at render time.
- Font: Baloo 2 by Ek Type (SIL OFL 1.1).
- Narration, sound effects and score: generated with ElevenLabs under the account owner's Creator plan.

## Known limitations

(Filled in at the end.)
