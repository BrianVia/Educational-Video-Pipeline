# Learnings from episode 01 ("Biscuit's Wild Family")

What worked, what bit us, and the rule each lesson became. Read this before starting a new episode; the
`make-episode` skill (`.claude/skills/make-episode/SKILL.md`) turns it into steps.

## Timing: narration first, everything keyed to words

- **Record the narration before animating, and key every action to a word.** each episode's `episode.txt` holds
  lines and pauses; `tools/timeline.mjs` turns the recorded character timings into `cues.js`. Scenes call
  `word('s03c', 'this', 1)`, `L(id)`, `P(pauseId)`, `S(sceneId)`, never raw seconds. Payoff: we swapped the narrator,
  added 14 s of holds and re-timed the whole film without touching a single animation.
- **Kids need a "take it in" beat after every demonstration.** A 0.8 s gap is not enough to watch a sled cross or count
  pups. After a line that sets up a visual, hold 1.5–3.5 s (a `(2.5)` line in the script). Check the visual actually
  uses the time (the sled needed ~3 s more to cross the frame).
- **Participation pauses:** 3–4.5 s, both options visible, nothing that hints at the answer; pointers leave as the pause
  begins.
- **Point at what the narrator names.** "This one is bigger" needs a rose arrow (`pointer()`) on that animal, landing
  ~0.25 s before the word; when names come fast (a breed list), glide faster (`glide: .28`).

## Voice (ElevenLabs)

- **Stock voices are recognisable.** Bella is in lots of apps (including ours); use Voice Library voices cloned from real
  voice actors. Sample 4–5 on the same 3 lines, check each by speech-to-text, and let a human pick. Episode 01 uses
  Jessica Anne Bogart (`lxYfHSkYm1EzQzGhdbfc`) on `eleven_v3`.
- **`eleven_v3` sounds most human** and takes audio tags (`{curious}`, `{excited}` in our script format, sent as
  `[curious]`). Tags are stripped from word timings and captions. v3 has no request stitching and no speed setting.
- **Use `eleven_v4` (Oct 2026).** Same voices, takes the same audio tags, and its word timings are ~3× tighter than v3's
  (median 0.04 s vs 0.12 s off the heard audio, worst 0.6 s vs 1.1 s). The software-engineering series uses it.
- **v3's word timings drift around pauses inside a line** (median +0.1 s, worst 1.1 s on a word after a mid-line
  pause). Key actions to words that are not right after an internal pause, or switch cue times to speech-to-text
  timings if it matters.
- **Pace:** ~145–150 wpm reads well for ages 7–10. Slowing a voice with `speed` sounds more synthetic than choosing a
  calmer voice; bedtime-style voices (~112 wpm) would have pushed us past 8 minutes.
- **Always verify narration with Scribe speech-to-text** (word diff against the script) and verify sync on the final
  MP4 the same way (word times vs cue times).
- The free tier can be shut off mid-job ("unusual activity"); music needs a paid plan anyway. Creator plan was enough.

## Music, effects, mix

- **One score, one section per scene**, via a composition plan sized to the scene lengths (`tools/music.mjs`). When
  timing changes later, `tools/mix.mjs` time-stretches each section to its scene (pitch kept) instead of paying to
  re-compose.
- **Level every effect before mixing.** Generated effects vary wildly in loudness (one "server powering down" was as
  loud as the voice); `tools/mix.mjs` normalises each to the same RMS, then applies the cue's gain.
- **Duck both the score and the effects under the narration** (sidechain; effects need a fast attack, ~5 ms). Before ducking effects, a few puppy yips and
  barks landed within 2–5 dB of speech.
- Targets that held up: −16 LUFS integrated, −1.5 dBTP, in 0.2 s windows ≥97% of loud speech has the score ≥12 dB and
  effects ≥8 dB below it. Check the score for vocals with speech-to-text (`tag_audio_events`).
- ElevenLabs limits the tools handle: sound effects 0.5–30 s; a music composition chunk ≤120 s and a whole composition
  ≤10 min (`tools/music.mjs` splits long scenes into chunks and long episodes into parts at scene breaks, then joins
  them).
- Captions from word timings: ≤2 lines × 42 characters, break at punctuation, ≥1 s each.
- **Claude cannot hear.** Everything audio is measured (loudness, levels, transcripts); a person has to listen.

## Rendering

- **Use the GPU.** Headless Chrome on Linux needs the user in the `render` group, `libegl1`/`libegl-mesa0`, and
  `--no-sandbox --use-angle=gl-egl --enable-gpu`. 0.1 s/frame on the Radeon 8060S vs 13 s on SwiftShader. `render.mjs`
  re-runs itself under `sg render` when the session predates the group change.
- p5.brush can drop a wash from the first frame a fresh page paints: every render page paints two warm-up frames.
- Frames are resumable. To re-render one scene, delete its frame range and run `--frames` again. A timing change shifts
  every later frame, so re-render from the change onward.
- **Freeze a running render's inputs** (cues, mix, captions) until it has been encoded and delivered.
- Don't `pkill -f` a pattern that also matches your own shell command (it killed the tool call).

## Art and animation

- **One parametric rig for every canid** kept wolves, dogs and foxes on model for 7 minutes and made "wolf to dog" a
  literal interpolation (`mixTraits`). Its weakness: breeds differ mostly in proportion and colour, so poodle, collie and
  Dane don't read as distinct enough. Next time: stronger breed silhouettes (coat texture, head shapes), or generated
  breed art composited as cut-outs (fal.ai research: `nano-banana-2/edit` with our renders as references).
- **Decided: no generated realistic video.** A 7-minute episode would cost ~$250–800 in generation (≈1,700 s of video at
  $0.10–0.47/s on fal, 4 takes per shot), plus days of re-timing and fighting identity drift. Stay painted; if a breed or
  animal must read as real, use real photos (Wikimedia Commons / Unsplash, with attribution) or a few generated stills.
- Characters in wide shots need `u ≥ 22`; push the camera for the one being talked about. Pups ≈ 0.95 × parents' `u`.
- Nothing pops into existence; things that act are on screen first. Turn with `canidTurn()` (side → front → side), never
  a bare flip.
- Eyes need a catchlight; a dark ring reads as goggles. In the front view, a muzzle outline between the eyes reads as a
  glasses bridge.
- **Shadows are silhouettes.** A character recoloured grey still reads as a creature (eyes, mouth, outlines). Use
  `canid(..., { sil: colour })`.
- Colour language held up: amber = people, teal thread = inheritance, rose arrow = "this one", album page = one
  generation. Keep one meaning per colour.
- Text: only named labels (≥56 px cap height, top half, ≥2.5 s), plus album captions that match the narration.

## Process

- **Research first, with verdicts and kid-safe phrasings.** It caught "15,000 years" (safe: "more than 14,000"),
  "extinct ancestor" (safe: "not found yet"), and overselling the fox experiment's floppy ears.
- **Style test before fan-out.** A 46 s test of one scene caught sizing, prop, crowding and sync problems; its lessons
  went into `docs/ANIMATION_GUIDE.md` before four painters started.
- **Parallel scene painters in git worktrees** worked well. Pre-create every scene stub, script tag and SFX heading so
  branches never touch the same lines; keep helpers inside each scene's IIFE (global names collided: `_rot`, a local
  `pop` shadowing p5's `pop()`); after merging, render a sample sweep of every scene (a `const` reassignment only fired
  at one moment).
- **Seam contract:** a paper wipe split at the boundary (first half in the earlier scene, second half in the later one)
  lets different painters own neighbouring scenes.
- **Review the real frames:** contact sheets every 2 s, strips at every seam and key motion, crops of faces.
- **Versioned deliveries:** `tools/deliver.mjs` writes `out/final/vN/` and never overwrites, so earlier cuts stay
  reviewable.
