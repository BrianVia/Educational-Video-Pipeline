# Production notes: "Biscuit's Wild Family"

## At a glance

- **Target age:** 7–10 (no age was given; chosen because the topic needs inheritance and selection across
  generations, which this age can follow with concrete demonstrations).
- **Runtime:** 7:13.9. 1920×1080, 24 fps (10,413 frames), H.264 + AAC 48 kHz stereo, English caption track (mov_text)
  inside the MP4, plus separate SRT and VTT files.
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
- A 46-second test (the start of s03: pack, traits, Frost and Ember, pups inheriting) was rendered with final art,
  narration, labels, effects and score before full production (`out/test/s03_test.mp4`); its lessons are recorded in
  `docs/ANIMATION_GUIDE.md` ("Lessons from the test scene") and were given to the scene painters.
- Scenes were painted in parallel by four agents in separate worktrees against a shared guide, rig and world, each
  reviewing its own frames; every scene was then reviewed again after merging.
- Effects and score are both ducked under the narration (sidechain compression), after a measurement showed a few
  effects within 2–5 dB of speech.

## Verification

**Checked by looking at rendered frames** (contact sheets, frame strips and crops, opened and inspected):
- Every scene at its key narration words; the whole film as one-frame-every-2-seconds contact sheets; all seven scene
  seams frame by frame; the test clip's key motions (pinecone drop, Ember's turn, the den).
- Fixes made from that review: characters too small in wide shots, clutter and crowding in the den, a pinecone that
  popped into existence, goggle-like eyes on the dogs, a "glasses bridge" in front-view faces, Ember sitting in the
  campfire (s05), an opaque "ghost wolf" painted over the dogs (s07), a runtime error in s06 found by rendering sample frames after merging.

**Checked by automated analysis:**
- Narration: ElevenLabs speech-to-text of the narration track matched the script word for word (846/846 words);
  speech-to-text of the final MP4's audio matched 841 of 842 words, and word times sit within 0.1 s of the animation
  cues (median +0.02 s, worst 0.15 s), so actions keyed to words are in sync.
- Mix: integrated loudness −16.4 LUFS, true peak limited to −1.5 dBTP. Per line, speech sits ≥13 dB above the score
  and ≥12.8 dB above the effects (both are ducked under speech); in 0.2 s windows, 97% of loud speech has the score
  ≥12 dB below it.
- Captions: 105 cues, no overlaps, ≤2 lines of ≤42 characters, each ≥1 s, reading speed ≤18.2 characters/s (they
  follow the narrator's pace). Built from the recorded word timings, so they match what is said.
- Render: all 10,413 frames rendered with no page errors; the MP4 has 10,413 frames at 24 fps; audio and video
  durations agree to 0.02 s.

**Not checked:** nobody has listened to the audio or watched the film in real time. Claude cannot hear, so the
voice's warmth and pronunciation, the score's mood and fit per scene, and the feel of the sound effects were judged
only through transcription, loudness and level measurements. The score was checked for vocals by speech-to-text (none
found) but not for musical quality. Motion was judged from frame sequences, not from real-time playback.

## Attribution

- Engine adapted from ClaudeAnimationBase by John Heibel (MIT), from PDoomVideo.
- p5.js (LGPL-2.1) and p5.brush (MIT) are loaded from node_modules at render time.
- Font: Baloo 2 by Ek Type (SIL OFL 1.1).
- Narration (voice "Bella", eleven_multilingual_v2), 25 sound effects (`assets/sfx/SFX_LIST.md`) and the score
  (music_v2, `assets/music/plan.json`): generated with ElevenLabs under the account owner's Creator plan.
- Research sources: 46 opened sources listed in `docs/research.md` (primary papers in Nature, Science, PNAS, Current
  Biology and others; the Natural History Museum, International Wolf Center, AKC, UC Berkeley Understanding Evolution).

## Known limitations

- The score is a single ElevenLabs composition in 8 sections timed to the scenes; its moods per section were requested
  but not heard. If a section feels wrong, re-run `node tools/music.mjs` (it re-composes) and `node tools/mix.mjs`.
- Some rig limits show: the belly-up poses (Biscuit in s01, a fox in s06) are vertically mirrored lying poses; people's
  feet slide slightly when walking; the scientist's crouch is serviceable rather than lovely; the curled sleeping pose
  is the weakest canid pose.
- s05's "first page next to a page thousands of generations later" is an album cheat (a real album could not show
  both at once); it is presented as a comparison spread.
- The s08 riffle runs from a wolf to Biscuit through `mixTraits`; it is Biscuit's own family album, so it shows one line
  of ancestors. The family tree in s05 carries the "cousins, not a straight line" idea.
- The MP4 is a high-quality master (about 600 MB at ~11 Mb/s). Re-encode at a higher CRF for smaller files.
- Notion task tracking was unavailable in this session (no Notion tools), so the work is not logged on the board.
