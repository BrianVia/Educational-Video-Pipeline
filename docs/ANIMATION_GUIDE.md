# Animation guide for scene painters

Read this, then your episode's `docs/STYLE.md` and `docs/STORYBOARD.md`, the shared `docs/CANID_API.md` and
`docs/WORLD_API.md`, and the episode's timed script `docs/SCRIPT_TIMED.md`. Facts live in the episode's
`docs/research.md`: never show anything that contradicts it. Paths below starting with `series/<series>/NN-slug/` are inside your
episode folder; `src/`, `docs/`, `tools/` and `render.mjs` are shared at the repo root.

The engine and its animation principles come from ClaudeAnimationBase. Its guide
(`docs/reference/BASE_ANIMATION_GUIDE.md`) is worth reading for the principles (timing reads, anticipation, arcs,
overlap, no twinning, boil seeds). Where it disagrees with this file, this file wins. In particular, this episode
**does** use short on-screen labels, and its star is not Clawd.

## The job

This is an educational episode for ages 7–10. Every shot exists to make one idea visible while the narrator says it.
Picture the child watching once, on a tablet: where is their eye, and do they understand yet?

- **Show the thing the narrator is talking about, at the moment they say it.** Key the action to the word with
  `word(lineId, 'word')`. A cause lands on its word, and its reaction follows after it.
- **One read at a time.** Don't start a new read while the last is still landing. A shot is as long as its reads need.
- **Participation pauses** (`P('s04q')` etc.) keep the question's subjects on screen with gentle life (breathing, an
  ear flick, a slow push). Nothing that gives the answer away. The answer arrives with the next line.
- **Accuracy is part of the art.** Counts, colours and who-does-what must match the narration and the storyboard.
  Ember always has the cream chest blaze, Frost the dark saddle. Teal threads only ever mean inheritance.

## Files and structure

- One file per scene: `series/<series>/NN-slug/scenes/s03.js`, wrapped in an IIFE, ending with `shots([...])`. Add its script tag
  in the episode's `studio.html` at `<!-- SCENES -->`, in scene order. Only edit your own scene files. If a shared helper is missing
  or broken, write a private one in your file and report it.
- Shot start times come from cues: `shots([[S('s03')[0], pack], [L('s03e').t0 - .3, pinecone], ...])`. A shot function
  is `fn(t, lt, dur)` and paints the whole frame. Frames render in parallel and out of order: pure functions of `t`,
  no state, no `Math.random()`. Use `hash(i)` for fixed randomness and `boilSeed(key)` before each separate element.
- Sound effects are declared once at load time with `sound(name, time, { gain, dur, fade })`, next to the shot that
  motivates them (see `src/timeline.js`). Name them from the episode's `assets/sfx/SFX_LIST.md`; if you need a new one, add a line
  there (name, one-sentence description, length) and use it. Keep effects sparse: they clarify actions or land a
  joke; they are never attached to every movement.

## Frame rules

- 1920×1080, 24 fps. Captions are drawn by the player over the bottom band: keep labels and story faces above
  y 880.
- Labels: `label()` from props.js, only the ones the storyboard names, popping in on the spoken word and holding
  at least 2.5 s. Never other text. The title card in s01 is the one exception.
- Characters that carry the story are big (see STYLE.md). One focal point per shot.
- Transitions at every seam: page turns, paper wipes, match cuts, irises, camera moves that carry across. A plain cut
  only on action. Scene boundaries: coordinate with the neighbouring scene's first/last shot as the storyboard says.
- Gentle motion: slow camera drifts and pushes, no shakes, no flashing, no rapid cutting, no constant bouncing.
- Performance: aim under 1 s per frame; the renderer prints ms/frame.

## The review loop (required)

You can't see motion by reading code. For every shot:

```bash
node render.mjs --ep=<series>/NN --sheet=<first, middle, last and key-word times> --cols=4 --w=480 --out=out/check/s03_a.jpg
node render.mjs --ep=<series>/NN --strip=<a>:<b> --cols=6 --w=320 --out=out/check/s03_strip.jpg   # every frame of a key motion
node render.mjs --ep=<series>/NN --sheet=<t> --crop=x,y,w,h --w=600 --out=out/check/s03_face.jpg  # details
node render.mjs --ep=<series>/NN --clip=<a>:<b> --out=out/check/s03.mp4                             # with narration, to check sync
```

Open every image with the Read tool and look. Check: does each read land on its word; is the focal thing big and
clear; do feet touch the ground and held things touch mouths; any pops, snaps, twinning or jitter; any text other
than the named labels; anything under the caption band; every seam transitions. Fix and look again. Budget at least
one sheet per shot, a strip for every key motion and transition, and a crop for every face that carries the story.

## Pointing and holds

- When the narrator names one of several things ("this one", a list of breeds, a trait), point at it with `pointer()`
  from props.js: land ~0.25 s before the word, one thing at a time, gone before any participation pause.
- After a line that sets up something to look at, the script has a 1.5–3.5 s hold. Use it: keep the demonstration
  going (the sled keeps crossing) or hold on the result with gentle life. Don't wipe away early.

## Seams between scenes

Scene files are owned by different painters, so seams follow one rule. At a boundary time `tb = S('sNN')[0]`:
- the earlier scene's last shot, for `t > tb - .55`: `flushLetters(); paperWipe(seg(t, tb - .55, tb + .55));`
- the later scene's first shot, for `t < tb + .55`: `paperWipe(.5 + (t - tb) / 1.1);` (after `camEnd()`, last).

Exceptions in episode 01 (both sides owned by the same painter, or specified here):
- s02 → s03: s02 ends by pushing the camera into the last album page's photo until it fills the frame. That photo is a
  simple painting of the same night valley (dark blue sky, moon upper right near [1540, 190], pale snowy hills). s03
  opens on the real valley at zoom 1.14 settling to 1.0, so the cut reads as entering the picture. No wipe.
- s03 → s04, s06 → s07: the owning painter chooses.
- The first frame of s01 opens with an iris from paper; the last frame of s08 ends with an iris out to paper.

## Lessons from the test scene (s03)

`series/kids-science/01-wolves-to-dogs/scenes/s03.js` is the reference scene: read it before writing yours. What the test taught us:
- **Size.** Adult canids need `u` ≥ 22 even in wide shots; push the camera (zoom 1.8–2.2) for the character a line is
  about. A row of adults needs ~14u between centres. Pups: `pupOf(...)` at about 0.95 × the parents' `u`.
- **Nothing pops into existence.** A thing that is about to act is on screen before it acts (the pinecone hangs on the
  branch and wobbles before it drops). Characters enter by walking, running, hopping out of something, or a camera move.
- **Turning around** uses `canidTurn()`, never a bare `flip` change.
- **Readable demonstrations.** Teal threads at `sw: 2.4`. A highlight is a soft `glow()` pool under the character plus
  a small action (stand tall, puff the chest), keyed to the word.
- **Cause, then reaction.** Offset reactions 0.1–0.4 s after the cause, and stagger characters with `hash(i)` so
  nobody reacts in unison.
- **Keep every helper inside your IIFE.** Top-level names collide across files (`_rot` did).
- **Walking speed matches the legs:** `walk: distance / (k * tr.leg * u)` with k from CANID_API.md, so paws don't slide.
- Frames cost 130–210 ms here. Stay under ~1 s.
- **Sound:** `sound(...)` calls at the end of the file, not inside shots. Ambience loops with `{ loop: true, dur }`.
  Existing effects are in the episode's `assets/sfx/SFX_LIST.md`. For a new effect, add a line under your scene's heading there
  (`name | description | seconds`) and use it; it gets generated after merge. You can't hear anything: don't try to
  build the mix. Render clips without sound.
