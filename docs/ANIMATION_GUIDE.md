# Animation guide for scene painters

Read this, then `docs/STYLE.md`, `docs/STORYBOARD.md`, `docs/CANID_API.md`, `docs/WORLD_API.md`, and the timed script
`docs/SCRIPT_TIMED.md`. Facts live in `docs/research.md`: never show anything that contradicts it.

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

- One file per scene: `src/scenes/s03.js`, wrapped in an IIFE, ending with `shots([...])`. Add its script tag in
  `studio.html` at `<!-- SCENES -->`, in scene order. Only edit your own scene files. If a shared helper is missing
  or broken, write a private one in your file and report it.
- Shot start times come from cues: `shots([[S('s03')[0], pack], [L('s03e').t0 - .3, pinecone], ...])`. A shot function
  is `fn(t, lt, dur)` and paints the whole frame. Frames render in parallel and out of order: pure functions of `t`,
  no state, no `Math.random()`. Use `hash(i)` for fixed randomness and `boilSeed(key)` before each separate element.
- Sound effects are declared once at load time with `sound(name, time, { gain, dur, fade })`, next to the shot that
  motivates them (see `src/timeline.js`). Name them from `assets/sfx/SFX_LIST.md`; if you need a new one, add a line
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
node render.mjs --sheet=<first, middle, last and key-word times> --cols=4 --w=480 --out=out/check/s03_a.jpg
node render.mjs --strip=<a>:<b> --cols=6 --w=320 --out=out/check/s03_strip.jpg     # every frame of a key motion
node render.mjs --sheet=<t> --crop=x,y,w,h --w=600 --out=out/check/s03_face.jpg    # details
node render.mjs --clip=<a>:<b> --out=out/check/s03.mp4                               # with narration, to check sync
```

Open every image with the Read tool and look. Check: does each read land on its word; is the focal thing big and
clear; do feet touch the ground and held things touch mouths; any pops, snaps, twinning or jitter; any text other
than the named labels; anything under the caption band; every seam transitions. Fix and look again. Budget at least
one sheet per shot, a strip for every key motion and transition, and a crop for every face that carries the story.
