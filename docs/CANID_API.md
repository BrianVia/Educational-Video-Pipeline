# Canid rig: `src/cast/canid.js`

One parametric rig paints every wolf, dog, pup and fox. Model sheets: `src/cast/canid_sheets.js` (`--loop=canids|poses|faces|morph|pack`).

```js
const a = canid(x, y, u, { tr: CANIDS.ember, sit: 1, eyes: 'happy', mouth: 'smile' });
```

- `(x, y)`: ground point under the middle of the body. `u`: size unit. An adult wolf is ~12u nose to rump, ~9u tall at the ears
  (medium shot u ≈ 18–26, close-up u ≈ 40–60). Faces right; `flip: true` faces left.
- Pure function of its arguments and the global `T` (blinks, breathing, tail sway, ear flicks). No state, no Math.random.
- Returns anchors (see below). `canid()` seeds its own boil per part; give `boilKey` a stable id if animals come and go mid-shot.

## Traits (`o.tr`)

All numbers are in u (multiplied by `u` at draw time) unless marked. Start from a preset and override.

| trait | meaning | wolf |
|---|---|---|
| `len`, `chest` | torso length, chest depth | 7, 3.3 |
| `leg`, `legW` | leg length (belly to ground), leg thickness | 3.6, 1 |
| `neck` | neck length | 2.4 |
| `head` | skull size | 2.7 |
| `skull` 0..1 | 0 long wedge → 1 round (pronounced stop) | .3 |
| `snout`, `snoutW` 0..1 | snout length beyond the skull, snout thickness | 1.7, .55 |
| `earL`, `earW` | ear length and base width | 1.35, .95 |
| `earFlop`, `earFlop2` 0..1 | near / far ear: 0 upright, ~.35 tip folded over (collie), ≥ .85 hanging (hound) | 0, 0 |
| `tailL`, `tailBush`, `tailCurl` | tail length, bushiness (width ×), curl over the back 0..1 | 4.6, 1, 0 |
| `shag` 0..1 | painted tufts on chest, belly, cheeks, tail | .35 |
| `curly` 0..1 | scalloped poodle outline + topknot | 0 |
| `eye` (× head), `eyeRound` 0..1, `iris` | eye radius, almond → round, iris colour | .13, 0, amber |
| `brow` 0..1 | bristly eyebrow tufts (Biscuit) | 0 |
| `coat`, `dark`, `light` | hex colours: body; far legs/saddle/ear backs; blaze/muzzle/tips | see STYLE.md |
| `pat.saddle`, `pat.blaze`, `pat.mask`, `pat.patch`, `pat.tips` 0..1 | dark back; cream chest + muzzle; dark cap + light face; piebald patches + socks; silver tail/ear tips | 0 |

Presets in `CANIDS`: `wolf ember frost biscuit pup husky collie dachshund poodle greatDane chihuahua foxWild foxTame`
(`pup` = `pupOf(wolf)`; make your own with `pupOf`, e.g. `pupOf(CANIDS.ember)`).

- `mixTraits(a, b, k)`: interpolates everything, colours and patterns included (`mixTraits(CANIDS.ember, CANIDS.biscuit, k)`).
- `pupOf(tr)`: juvenile: bigger head and eyes, short legs and snout, fluffier, floppier ears. Keeps the coat and pattern (pups inherit the blaze).
- `vary(tr, seed, amt = .12)`: deterministic individual differences in proportions, coat tint and pattern amounts.

## Pose and acting (all optional, all continuous)

| option | values | notes |
|---|---|---|
| `walk` | cycle phase (1 = one stride) | legs cycle only when set. `walk: t * 1.2` for a walk, `t * 2` trot, `t * 3` run |
| `gait` | `'walk' 'trot' 'run' 'sneak'` | walk = lateral 4-beat, trot = diagonal pairs, run = bound, sneak = low and slow. Body bob, head counter-bob, tail stream included |
| `sit`, `lie`, `crouch` | 0..1 | blend freely. `lie` = sphinx, head up |
| `curl` | 0..1 | curled asleep (implies lie): round body, head resting on the front paws, tail wrapped along the belly to the chin. Past .5 the head drops onto the paws: cross .5 quickly or under a hold. Pair with `eyes: 'closed'` |
| `head` | −1..1 | −1 nose to the ground (sniff/eat), +1 nose to the sky (howl) |
| `tilt` | −1..1 | the head tilt, **front view only** |
| `look` | `[x, y]` or x, −1..1 | pupil direction |
| `earsBack`, `perk` | 0..1 | flattened back (fear) / forward and alert |
| `tail` | −1..1 | −1 tucked, 0 hanging, 1 held high. `tailCurl` trait curls a high tail over the back |
| `wag` | 0..1 | wag amount, ~5.5 Hz from `T` |
| `mouth` | `'closed' 'open' 'pant' 'howl' 'carry' 'smile'` | `mouthK` 0..1 scales the jaw opening (animate a bark). `howl` sets `earsBack` .35 unless you pass it |
| `mouthProp(u, sw)` | hook | called at the mouth in head space (+x along the snout, flipped with the body) so a bone follows the head |
| `eyes` | `'open' 'closed' 'happy' 'wide' 'sleepy' 'worried'` | auto blinks on open/wide/worried, offset by `seed` |
| `seed` | number | de-syncs blinks, breathing, tail sway, ear flicks between animals |
| `breathe` | `false` to disable | chest rise, on by default |
| `events` | `[t0, t1, …]` (in `T` time) | spring follow-through on the tail and ears after each event time |
| `emote`, `emoteK`, `emoteAge` | Clawd's set: `! ? !! !? zzz sweat spark heart hearts music dots stars bulb cloud` | placed by the head top; `emote(kind, x, y, s, k, age)` is also exported |
| `view` | `'side'` (default) or `'front'` | front is a separate drawing (below) |
| `flip`, `noShadow`, `swMul`, `boilKey` | | `swMul` scales the ink weight (default `clamp(u/16, .5, 2.2)`) |
| `sil` | hex colour | paint the whole pose as one flat silhouette in that colour: no outlines, eyes, mouth or tongue (wall shadows, distant figures) |

Travel speed while walking in place: the body should move `k · leg · u · cycles-per-second` px/s with
k = 1.53 (walk), 2.4 (trot), 4.5 (run), 0.8 (sneak), or the paws slide.

### Front view (`view: 'front'`)

For close-ups of a sitting (or standing) animal: `sit`, `crouch`, `head` (−1 down … +1 howling, nose on top, mouth O
below), `tilt`, `look`, `eyes`, `mouth` (+ `mouthProp` at the chin), `earsBack`, `perk`, `tail`/`wag` (curl peeks beside
the haunch, straight tails lie on the ground), `emote`. No gaits, `lie` or `curl` in this view (they read as `sit`).

### Turning around

`canidTurn(t, t0, toLeft, dur = .17)` returns `{ view, flip }`: side view, then the front view for `dur` seconds, then the
side view facing the other way. Never flip a side-view animal between two frames without it.

## Anchors (return value)

In the caller's coordinate space (use `toScreen()` if you need screen space under a camera):
`nose`, `mouth`, `eye`, `top` (crown), `head` (skull centre), `chest` (shoulder), `back` (withers), `tailTip`.
Teal inheritance threads: parent `chest` → pup `chest`. Labels: above `top`.

## Gotchas

- Everything visual is a trait: there is no `wolfness` switch. A wolf becomes a dog only through `mixTraits`.
- Ears: `earFlop` between .2 and .6 folds the tip (collie/dane), above .85 hangs. Both views agree.
- The front and side views are different drawings; cut between them or hide the switch under a turn/wipe.
- Sitting: chest up on straight front legs, back sloping to a rounded haunch on the ground, tail lying behind. For a
  slumped sit add `crouch: .2`; for a curled-round tail use a preset with `tailCurl`.
- `sneak` and `run` add their own crouch/neck offsets; `sit`/`lie` blend over a gait, so set `walk: undefined` when parked.
- Emotes ignore `flip` for their glyphs but are placed on the head's side.

## Cost (headless Chrome, GPU, 1920×1080)

Measured with `--loop=perf` (12 walking canids at u = 20, mixed presets): ~115–130 ms/frame; ~10 ms per canid at u = 13–20,
~25 ms at u = 60. Front view costs about the same as side.
