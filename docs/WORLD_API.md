# World API: environments, props, people, labels

Reference for scene animators. Code: `src/props.js`, `src/cast/people.js`; style frames: `src/world_sheets.js`
(`node render.mjs --ep=kids-science/01 --loop=envCamp --sheet=0,2 --cols=2 --w=960 --out=out/check/envCamp.jpg`; loops: envHome, envAlbum,
envIce, envCamp, envFarm, envMeadow, envSled, people, labels, wipe).

General rules
- Everything is a pure function of its arguments and `t` (boil comes from `T`). World coords, 1920×1080, y down.
- Environments paint the whole backdrop with ≥ 15% bleed (−260..2180 × −200..1280), so a camera may drift/zoom ~1.1×.
- Each environment seeds its own boil (`boilSeed`). Paint characters after it; call `boilSeed` for your own things.
- Costs below are ms/frame on this GPU (`ms/frame` column of `render.mjs`), measured from the style frames.
- Engine quirk (not fixable here): **the first frame a fresh page renders may drop one wash** (a sun disc, a floor). Put a
  throw-away time first in `--sheet` lists; in `--frames` runs each worker's first frame may be affected.

## Environments (all take `(t, o)`, return anchors)

| function | what | cost | options (defaults) | returns |
|---|---|---|---|---|
| `homeNight(t, o)` | living room at night: warm wall, window with moon + stars + sleeping street, curtains, bookshelf, picture, floor, round rug, lamp glow, dog bed | 112 | `moon:[x,y]` ([900,250], clamped inside the pane), `moonR` 48, `stars` 14, `lampOn` 0..1, `dark` .3 (night in the wall), booleans `window shelf bed rug picture lamp` | `{ floor:780, stage:[960,950], window:[520,120,560,520], moon, lamp:[1560,330], bed:[1520,866], rug:[960,940] }` |
| `iceAgeValley(t, o)` | winter night valley: night sky, fixed twinkling stars, moon, two mountain ridges, far/mid snowy hills with pines, near plain (the stage), framing pines, snowfall | 115 | `moon:[x,y]` ([1520,200]; `null` = none), `moonR` 54, `lightX` (moon x; hills shade away from it), `stars` 70, `mammoths` false (true or `{x:1250, speed:11}` px/s leftwards on the far ridge), `aurora` false, `snowfall` .35, `framing` true, `pines` 1 (multiplier) | `{ groundY(x), stage:[960,920], moon, lightX }` — `groundY` = top of the near plain (≈830 centre) |
| `foxFarm(t, o)` | 1959 farm, overcast day: pale sky, birch woods, snow, back fence, shed with lit window and smoke, 2 rows of raised wire pens, footprints, bare birches | 164* | `pens` 5, `snowfall` .25, `shed` `lit` `birches` `fence` booleans | `{ ground:900, stage:[760,960] }` (stage = clear snow front-left, in front of the pens) |
| `meadowDay(t, o)` | bright day: sky, sun, drifting clouds, far/mid/near green hills, round trees, tufts, flowers | 120 | `sun:[x,y]` ([1560,170]), `clouds` 4, `trees` 6, `flowers` 22, `wind` 1 | `{ groundY(x), ground:940, stage:[960,960] }` — flat near ground from y≈850 down, full width, for the lineup |
| `sledSnow(t, o)` | snowy day plain: pale sky, low sun, blue mountains, treeline, drifts, sled tracks, blowing snow | 114* | `sun:[x,y]` ([380,250]), `tracks` true, `wisps` true | `{ ground:900, stage:[960,920] }` |
| `album(t, o)` | the open album from above on the rug, cover, two pages | 40 | `cx` 960, `cy` 560, `w` 520 (page), `h` 760, `gap` 10, `rot` −.03, `L(px,py,pw,ph)` / `R(...)` portrait painters called inside each photo window (in the book's rotated frame), `capL`/`capR` caption text, `blankL`/`blankR` (false = no grey window), `pages` true, `floor` true (rug + lamp glow), `lamp` .8 | geometry `{ cx, cy, w, h, gap, rot, L:[x,y,w,h], R:[x,y,w,h] }` |

\* measured with the sheet's placeholder characters included.

`homeWallShadow(pts, o)`: soft shadow on the wall behind a character; you pass the outline (world points), it paints
the look. `o.op` 70, `o.col`, `o.bleed` .3, `o.curv` .5, `o.key` (boil). Paint it after `homeNight`, before the character.

## Camp pieces (place in `iceAgeValley`)

Paint order: valley → `firelightRing` → tents, scrap pile, people (fire side warm: pass `fireX`) → `campfire` → foreground.

| function | notes | cost |
|---|---|---|
| `firelightRing(x, y, r, t)` | amber pool of light on the snow (additive glow + amber wash), flickers on twos. `r` = radius of the amber zone (how close a wolf dares come); returns `r` | 8 |
| `campfire(x, y, s, t)` | stone ring, crossed logs, three flat flame tongues that change drawing at 12 fps, embers, 8 rising sparks, its own glow. `(x,y)` = fire base centre, `s` = flame height (130 in the sheet). Glow reaches ~2.4 s | 12 |
| `hideTent(x, y, s, o)` | conical hide tent, `(x,y)` = ground centre, `s` = height, base width 1.24 s, poles stick 0.2 s above. `o.fireX` lights the facing side (`o.lit` 0..1 overrides), `o.door` true. Returns `{ top, base }` | 5 |
| `scrapPile(x, y, s)` | mound of scraps + three bones (two with meat), `s` = width, `(x,y)` = ground centre | 8 |
| `bone(x, y, s, rot, o)` | cartoon bone, `s` = length, `rot` radians, `o.meat` 0..1 adds a chunk of meat, `o.col`, `o.sw`. Centred on (x,y) | 2 |

## Sled

`sled(x, y, s, o)`: side view facing +x (`o.flip` faces −x). `(x,y)` = ground under the middle, `s` = length (340).
`o.dogs` 3 tug lines, `o.lineLen` 2.4 s (gang line), `o.cargo` true, `o.handle` true. Returns
`{ front, back, stand, handle, line:[g0,g1], tugs:[[x,y]…] }` — `stand` = the musher's feet on the runners, `tugs` =
where each dog's harness attaches (paint the dog with its chest there). To have the musher grip the bar: `sled(..., {handle:false})`,
paint the person with `hands.R` on `handle`, then `sledHandle(x, y, s, {flip})`. Cost ≈ 10.

## Album pages and page turns

- `albumPage(x, y, w, h, o)`: cream page with ochre edge and a photo window with corner tabs. `o.photo(px,py,pw,ph)`
  paints the portrait inside the window (tabs go on after it), `o.blank` false skips the grey window, `o.caption`
  (unrotated pages only). Returns the window `[px,py,pw,ph]` (window = 74% of w, top at 11% of h).
- `pageTurn(p, drawUnder, drawFront, drawBack, o)`: p 0..1. Calls `drawUnder()` (paint the album as it lies beneath:
  old left page, new right page, e.g. `() => album(t, {L: oldLeft, R: null, blankR: true})`), then the leaf: it lifts off
  the right page, narrows with a sheared lift and a curled edge, passes edge-on at p=.5 and lands on the left.
  `drawFront/drawBack(px,py,pw,ph)` paint the leaf's faces in page-local coords (page top-left = 0,0 as it lies flat).
  `o` = album geometry options. At p ≥ 1 paint the new state yourself (`album(t, {L: back, ...})`). Time it over ~1.5 s
  for a read, faster for a flick. Cost ≈ 60 with the album. Gotchas: letters don't transform, so no `letter()` inside
  the leaf callbacks; captions under the leaf are flushed (`flushLetters`) automatically.
- `flipStack(t, rate, drawUnder, o)`: a riffle of `o.leaves` (3) blank ghost pages at `rate` pages/s over the album.

## Labels and graphics

- `label(txt, x, y, o)`: Baloo 2 ExtraBold ink text on a tilted cream torn-paper card with an ink outline and a soft
  shadow. `(x,y)` = card centre. `o.t` current time; `o.tIn` pop-in with overshoot (0.35 s), `o.tOut` fold/fade out
  (0.42 s: text fades first, the card folds flat). `o.size` font px (98 → cap height 60; keep ≥ 92 = 56 px cap),
  `o.sub` smaller second line, `o.rot` (−.045), `o.col`, `o.card`, `o.w` fixed card width. Works inside a camera
  (card follows the camera, text is placed through it). Card width ≈ text width + .8 size. "15,000+ YEARS AGO" is ~940 px
  wide at the default size. Cost ≈ 3.
- `thread(p0, p1, k, o)`: teal inheritance thread from a parent point to a pup point, draws on as k 0→1 (eased), knot at
  p0 pops at the start, at p1 when k ≥ .86, a bright tip while drawing. `o.sag` .16 (bulge, fraction of length, sign
  flips side), `o.wave` .015, `o.sw` 1.5, `o.key`. `threads(p0, [[x,y]…], k, o)`: one parent to several pups, threads
  staggered by `o.stagger` .12, sag alternating sides. Cost ≈ 3 each.
- `pointer(t, stops, o)`: the rose "this one" arrow. `stops = [[t, [x, y]], ...]` (tip positions from this frame's
  anchors), pops in at the first stop, glides on an arc between stops, bobs, folds away at `o.tOut` (last stop + 2.2 s).
  `o.size` 120, `o.from` (approach angle, radians from straight up, −.5), `o.key`. World coords, works in a camera.
- `paperWipe(p, o)`: a torn cream sheet slides across, `o.dir` 1 (from the left) or −1. Cover at p=.5, gone by p=1.
  Screen space, outside a camera; call `flushLetters()` first if the shot has labels. Cost ≈ 4.
- Years and dates: use `label('15,000+ YEARS AGO', …)` and `label('1959', …, {sub: 'SIBERIA'})`.

## People (`src/cast/people.js`)

`person(x, y, s, o)`: `(x,y)` = ground point between the feet, `s` = adult standing height (240 in the camp sheet;
child = .6 s, elder = .93 s). Cost ≈ 15.

| option | values |
|---|---|
| `kind` | `adult` (default), `child` (bigger head, rosy), `elder` (grey hair, stooped, cheek lines) |
| `seed` | picks parka, skin, hair, hood on/off, body width, chest beads |
| `pose` | `stand`, `sit` (on the ground, knees up, hands on knees), `crouch` (low, near hand offered forward palm-open), `walk` (+ `walk` = stride phase in cycles), `toss` (+ `k` 0..1: wind-back to .35, swing, **release at .6**, follow-through), `reach` (hand forward, palm open), `point` (+ `aim` angle: 0 forward, −π/2 up) |
| `hands` | `{ R:[x,y], L:[x,y] }` in units of s relative to the feet, +x forward, −y up; overrides the pose's hands (R = acting hand) |
| face | `look:[x,y]` (−1..1), `mouth` smile/flat/o/grin, `brows` −1..1 (worried → stern), `browUp` 0..1, `cheeks` 0..1, blinks from `t` (default `T`) |
| `flip` | faces −x (the acting hand is on the facing side) |
| `view` | `back` = seen from behind (no face, darker) |
| `fireX`, `fireK` | warm rim on the side facing the fire (K 0..1) |
| `hood` | force the hood on/off |
| `key` | boil key (default position) |

Returns `{ handR, handL, head:[x,y], top:[x,y], hem:[x,y], r (head radius), u (this figure's height), release }`.
Props go in the hand after the call (`bone(...a.handR, 40, .3)`); the wind-back arm is drawn behind the body.

`scientist(x, y, s, o)`: the 1960s researcher, `s` = height (300–380). `pose`: `stand` (notebook at the hip, pencil in
hand), `crouch` (low, right hand offered forward palm-up, notebook under the arm), `write` (notebook up, pencil
scribbling with `t`, looking down). `face`: `kind` (default), `smile` (happy eyes), `surprised` (round mouth, brows up).
`look`, `flip`, `hands`, `key`, `t`. Returns `{ handR, handL, notebook, head, top, r }`. Cost ≈ 18.

## Placeholders

Animals in the style frames are flat silhouettes private to `src/world_sheets.js` (`sil`); the rig in `src/cast/canid.js`
replaces them.
