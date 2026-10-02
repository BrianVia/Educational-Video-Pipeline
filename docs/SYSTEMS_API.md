# Systems API: the diagram kit for the software-engineering series

Reference for scene painters. Code: `src/systems.js`; model sheets: `src/systems_sheets.js` (loops `sysParts`, `sysCluster`,
`sysFailover`, `sysSequence`), rendered from the sandbox episode:

```bash
node render.mjs --ep=software-engineering/00 --loop=sysCluster --sheet=0.5,1.5,3,4.5 --cols=2 --w=960 --out=out/check/cluster.jpg
```

Look and colour meanings: `series/software-engineering/STYLE.md`. Engine rules: `docs/ANIMATION_GUIDE.md`, `docs/WORLD_API.md`
(reuse `label()`, `pointer()`, `paperWipe()`, `thread()` from props.js as they are).

General rules
- Pure functions of their arguments and `t` (boil comes from `T`; pass `o.t` when you have it). World coords, 1920×1080,
  y down. Everything works inside `camBegin()`/`camEnd()`, text included.
- Every element seeds its own boil from `o.key` (default `o.name`, else its position). Two elements with the same key boil
  in step; give moving things a stable key.
- Text goes through `letter()`: `mono(txt, x, y, size, col, o)` (JetBrains Mono, for data and code) and
  `hand(txt, x, y, size, col, o)` (Baloo 2, no card). Both take `align`, `rot`, `alpha`, `weight`. Letters are placed in
  screen space, so they ignore any `push()/translate()` you wrap them in (they do follow the camera): position text yourself.
- Costs are ms/frame on this GPU (the `ms/frame` column of `render.mjs`), measured on the sheets. A cluster frame
  (notebook, two zones, four nodes, four links, a log strip, three packets, a label) is ≈ 70–80 ms; sequence frames ≈ 50.

## Backdrop

`notebook(t, o)` ≈ 35 (vignette is 25 of that; `vignette: false` for cheap frames). Paper wash with bleed for camera moves,
a ruled grid, a pencil-red margin line at x 150, a soft vignette.
- `grid` 60 (px; 0 = none). The grid is a cached texture, not brush strokes: crisp, cheap, never boils.
- `margin` false, `marginX` 150, `vignette` false.
- `zones: [{ x, y, w, h, name, col, op, size }]` soft watercolour regions (`col` default `PAL.sky`, `op` 42) with a
  hand-lettered name at the top-left (`size` 34). ≈ 8 each. Paint nodes after; the name sits on top of everything.

## Nodes

`server(x, y, s, o)` ≈ 4. A rounded painted box, `w = s`, `h = .78 s`, centred on `(x, y)` (s 230 for a cluster of three,
170 for a row of seven, 100–130 for sequence headers). Screen, two drive bays, a status light, a name tag under the box.

| option | effect |
|---|---|
| `name` | name tag (a small `label()` card, size `.19 s`) under the box |
| `leader` | true or 0..1: gold rim and a gold crown on top. `crown: false` hides the crown (draw it yourself, e.g. while it flies); a number scales it |
| `state` | `'ok'` (green light) · `'busy'` (amber light blinks) · `'down'` (greyed, light off, flame X) · `'lagging'` (clock badge at the top-right corner) · `'recovering'` (half grey, pulsing light, spinning-arrow badge) |
| `tDown` | when it went down: a small shudder, grey ramps over .45 s, the X draws over .4 s. Without it a down node is simply down |
| `hl` | 0..1: a warm halo and a 3 % swell, for "the node we are talking about" |
| `t`, `key` | time (default `T`), boil key (default `name`) |

Returns `{ top, bottom, left, right, center, port(angle), badge, tag, light, w, h }`. `port(a)` is the point on the box
edge in direction `a` (radians, 0 = right, π/2 = down): use ports for links that leave at an angle. `badge` is the
top-right corner (where the clock sits), `tag` the name tag's centre.

`client(x, y, s, o)` ≈ 2. A laptop (`s` = width, h = .64 s) or a phone (`kind: 'phone'`: .46 s wide, s tall) showing a
user's initial (`initial`, else the first letter of `name`). `name` adds a tag, `hl` a halo. Returns
`{ top, bottom, left, right, center, port(angle), screen, tag, w, h }`.

## Links, partitions, packets

`link(a, b, o)` ≈ 1–2. A painted line between two points (pass anchors: `L.right`, `F.port(.5)`), with a gentle bow.
- `style` `'solid'` · `'slow'` (dashed dusk, an hourglass at the middle) · `'broken'` (a gap with a flame crack).
- `k` draw-on 0..1 (eased), `gap` px kept clear at both ends (6 keeps the line off the box outline), `bow` .04 of the
  length (negative bows the other way; 0 = straight), `col`, `sw` 1.6, `label` (mono, at the middle), `key`.
- Returns `{ mid, dir }`.

`partition(a, b, k, o)` ≈ 1. A flame crack across the a→b line at `o.at` (.5), `o.len` (100) long, drawing on as k 0→1
with a spark at the tip. A `'broken'` link draws the finished crack itself; animate the break with `partition()` on a
solid link, then switch the link to `'broken'`.

`packet(a, b, k, o)` ≈ 1–2. A message flying a→b along an arc, `k` 0..1 (eased inside; pops in over the first 12 %, shrinks
away over the last 14 %). Give a hop 0.5–1 s (`seg(t, t0, t0 + .8)`), stagger several by ≥ .15 s.
- `kind` `'write'` (coral envelope + coral data card) · `'read'` (teal envelope with an arrow tip) · `'reply'` (teal
  envelope + card) · `'ack'` (green check token) · `'log'` (numbered log card, `n`).
- `label` card text, `cardCol` card tint (`PAL.flame` for a stale value), `s` 64, `arc` .14 of the distance (`side: -1`
  bulges the other way; use it when two packets cross the same link), `key`.
- Returns `[x, y]` while in flight, else null.

## Cards and the log

`dataCard(x, y, txt, o)` ≈ 1.5. A paper card with one mono line, centred. `col` tint (`PAL.rose` = just changed,
`PAL.flame` = stale/lost), `k` pop-in with overshoot, `sc` raw scale, `alpha`, `rot` (−.02), `size` 26, `w`/`h`.
Returns `{ w, h, sc }`.

`codeCard(x, y, lines, o)` ≈ 3. Up to 4 short mono lines, left-aligned. `hl` highlighted line index (soft rose band;
`hlCol`), `k`, `size` 26, `rot` .015, `col`. Returns `{ w, h, sc }`.

`logStrip(x, y, entries, o)` ≈ 6. The replication log: numbered cards in a row, newest at the right, on a dusk rail with a
time arrow. `entries = [{ n, txt, col }]` oldest first; numbers must be consecutive (cursors are positioned from them).
- `max` 6 visible (older cards fade off the left), `newK` 0..1 animates the last entry arriving from the right while the
  rest slide left (pass `null` when nothing is arriving), `cursors: [{ at, name, col }]` triangles + names under the strip
  (`at` may be fractional to glide; off-strip positions show as "… name"), `title` 'log' (null = none), `cw` 128 `ch` 70
  `gap` 12 `size` 24.
- Returns `{ xl, xr, y, pitch, cxOf(j) }` (`j` = 0 is the newest card).

## Sequence diagrams

`lifelines(actors, t0, t1, o)` ≈ 10 with three actors. One vertical dusk rail per actor, time running down: story time
`t0..t1` maps to `o.y0` (330) .. `o.y1` (860). The rails draw down to now (`o.t`, default `T`), with a dot at now and a
"time" axis at `o.timeX` (150 px left of the first actor).
- `actors = [{ name, x, kind: 'client' | 'server' | 'leader', device, initial, state, s }]`; `x` defaults to an even
  spread 400..1520. Headers are a `client()` or `server()` (with its name tag) above `y0`.
- Returns `g = { x: [...], y(time), now, yNow, y0, y1, t0, t1 }`: use `g.y(storyTime)` to place your own marks.

`seqArrow(g, from, to, tA, tB, o)` ≈ 1–2. A message from actor index `from` at story time `tA` to actor `to` arriving
at `tB`, drawn on as `g.now` passes tA..tB (a steep diagonal is latency). `kind` colours it (`write` coral, `read`/`reply`
teal, reply dashed, `ack` green, `log` dusk), `label` (mono above the middle), `card` = a `dataCard` that rides the tip
and rests at the end (`cardCol`), `sw` 2, `head` 15, `col`. Returns `{ p0, p1, tip, k }`.

## Icons (≈ 1 each)

- `crown(x, y, s, o)`: `(x, y)` = base centre, `s` = width; `k` scale, `rot`, `grey` 0..1.
- `clock(x, y, s, t, o)`: diameter `s`, hands turn with `t` (`speed` .3 turns/s), `col` dusk, `face`.
- `checkMark(x, y, s, k, o)` / `crossMark(x, y, s, k, o)`: drawn on as `k` 0→1 (two strokes); `col`, `sw`.
- `lagMeter(x, y, s, v, o)`: a dusk pill of width `s` filling with `v` 0..1 (warms toward flame as it fills) with a tiny
  clock at its left end (`clock: false` to drop it).

## The duck

`duck(x, y, s, o)` ≈ 4 (+2 with a mark). The pause-and-predict mascot. `(x, y)` = ground point, `s` = body height (85–90).
`pose` `'idle'` (bobs and rocks) · `'think'` (head tilted, wing up, holds a painted `?`) · `'aha'` (hops at `t0`, with a `!`)
· `'oops'` (sweat drop, worried brow). `flip` faces left, `t0` = when the pose began (the mark pops in from there; the hop
starts there), `key`. Returns `{ head, top }`. Keep it ≈ 1.3 s per pose change and only at the marked moments.

## Gotchas

- Name tags, zone names, card text and cursor names are letters: they stay crisp under the camera but never scale with a
  `push()/scale()` you add around a call. Scale elements with their own `s`/`k`/`sc` options instead.
- `label()` (props.js) is the big key-term card; node name tags are the same card at `.19 s`. Keep key-term labels at
  y ≤ 880 and above the diagram (`label('FAILOVER', 960, 60, { t, tIn, size: 64 })` in the sheets).
- A flying crown goes behind a `label()` painted later in the frame: paint labels last, keep the arc below them.
- Packets vanish at `k ≥ 1`: the thing that receives it should react then (`hl`, a new log entry with `newK`, a check).
- `server()` passes `crown: false` while you fly the crown yourself; `leader` can ramp 0..1 so the gold rim fades in on
  landing.
- `logStrip` cursors sit under the rail, ≈ 50 px below the cards per cursor row: leave room above the caption band.
- `flushBrush()` is called inside `notebook()` (the grid texture must land over the wash): nothing to do, but paint the
  notebook first in a frame.
