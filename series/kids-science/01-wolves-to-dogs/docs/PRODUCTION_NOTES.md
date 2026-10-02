# Production notes: "Biscuit's Wild Family"

## At a glance

- **Target age:** 7–10 (no age was given; chosen because the topic needs inheritance and selection across
  generations, which this age can follow with concrete demonstrations).
- **Runtime:** 7:02.4 (v4). 1920×1080, 24 fps, H.264 + AAC 48 kHz stereo, English caption track (mov_text)
  inside the MP4, plus separate SRT and VTT files.
- **Central question:** how did wild wolves turn into dogs like Biscuit?
- **Learning goals:** see `docs/STORYBOARD.md` (teaching brief).
- **Facts and sources:** `docs/research.md` (46 sources opened and cited; verdicts per claim).

## Versions

- **v1** (7:14): first full cut, stock voice "Bella" on eleven_multilingual_v2. Not kept as a file; rebuildable from
  commit `3c5e4c1`.
- **v2** (6:48): narrator changed to Jessica Anne Bogart on eleven_v3, score re-composed for the new timing, wall shadows
  in s01/s08 redrawn as true silhouettes.
- **v3** (6:48): a rose "this one" arrow names each thing as the narrator points it out: the three wolves in s03, Frost and
  Ember in s04 (gone before the prediction pause), the tame fox's ear, tail and spots in s06, and each breed in s07.
  Same narration and score as v2.
- **v4** (7:02): about 14 s of holds after lines that set up something to look at (the sled crossing, pups to count,
  the evolution flipbook, the family tree, the ghost wolf behind the breeds, and six more), from the same recordings;
  the score's sections are time-stretched 0–10% to the new scene lengths. Spring pups spaced so they can be counted.

**v4 is the approved final** (approved 2026-10-01). Git tag `ep01-v4` marks the source that renders it.

## Pipeline

1. Research brief → `docs/research.md`. Script checked against it (corrections: "more than 14,000 years ago" not
   "15,000"; ancestral wolves "not found yet", not "extinct"; how it began framed as "many scientists think", with pup
   adoption as a possibility; fox founders came from fur farms; floppy ears etc. in "a few" foxes, cause still studied).
2. Script (`script/episode.txt`) → ElevenLabs narration with character timings (Voice Library voice "Jessica Anne
   Bogart", a credited voice actor's clone, on eleven_v3 with a few audio tags such as {curious} and {excited}) → `tools/timeline.mjs` builds cues, captions, the timed script and the narration track.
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
- After review, the narrator was changed from the stock voice "Bella" (too recognisable from other apps) to a Voice
  Library voice on eleven_v3; five candidates were sampled and checked by speech-to-text first. The score was
  re-composed for the new scene lengths, and the wall shadows in s01/s08 became true silhouettes (`canid({ sil })`)
  because the first version drew them as grey wolves with faces.

## Verification

**Checked by looking at rendered frames** (contact sheets, frame strips and crops, opened and inspected):
- Every scene at its key narration words; the whole film as one-frame-every-2-seconds contact sheets; all seven scene
  seams frame by frame; the test clip's key motions (pinecone drop, Ember's turn, the den).
- Fixes made from that review: characters too small in wide shots, clutter and crowding in the den, a pinecone that
  popped into existence, goggle-like eyes on the dogs, a "glasses bridge" in front-view faces, Ember sitting in the
  campfire (s05), an opaque "ghost wolf" painted over the dogs (s07), a runtime error in s06 found by rendering sample frames after merging.

**Checked by automated analysis:**
- Narration: speech-to-text of the narration track matched the script (the only difference is "1959" heard as
  "nineteen fifty-nine"); speech-to-text of the final MP4's audio matched 836 of 842 words. Heard words land a median
  0.11 s after their animation cues (95% within 0.3 s). eleven_v3's word timings drift around pauses inside a line (worst:
  "And" in s05c, 1.1 s; "People" in s04a, 0.7 s early), while the words scenes key to (e.g. each "next" in s05c) are
  within 0.05 s.
- Mix: integrated loudness −16.1 LUFS, true peak limited to −1.5 dBTP. Score and effects are ducked under speech; in
  0.2 s windows, 98% of loud speech has the score ≥12 dB and the effects ≥8 dB below it. The re-composed score was
  checked for vocals by speech-to-text (none).
- Captions: 105 cues, no overlaps, ≤2 lines of ≤42 characters, each ≥1 s, reading speed ≤18.2 characters/s (they
  follow the narrator's pace). Built from the recorded word timings, so they match what is said.
- Render: all 9,802 frames rendered with no page errors; the MP4 has 9,802 frames at 24 fps; audio and video
  durations agree to 0.02 s.

**Not checked:** nobody has listened to the audio or watched the film in real time. Claude cannot hear, so the
voice's warmth and pronunciation, the score's mood and fit per scene, and the feel of the sound effects were judged
only through transcription, loudness and level measurements. The score was checked for vocals by speech-to-text (none
found) but not for musical quality. Motion was judged from frame sequences, not from real-time playback.

## Attribution

- Engine adapted from ClaudeAnimationBase by John Heibel (MIT), from PDoomVideo.
- p5.js (LGPL-2.1) and p5.brush (MIT) are loaded from node_modules at render time.
- Font: Baloo 2 by Ek Type (SIL OFL 1.1).
- Narration (Voice Library voice "Jessica Anne Bogart", eleven_v3), 25 sound effects (`assets/sfx/SFX_LIST.md`) and the score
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
- eleven_v3's word timings are less exact around pauses than v2's (see Verification). If a moment feels early, the
  fix is to take cue times from speech-to-text of the recorded lines instead of the voice's own alignment.
- Breeds differ mostly in proportion and colour; some (poodle, collie) don't read as distinct enough yet. Fal image
  models could paint breed portraits from our renders as references (see the research summary in the session).
- Notion task tracking was unavailable in this session (no Notion tools), so the work is not logged on the board.
