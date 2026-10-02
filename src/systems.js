// systems.js: the systems-diagram kit for the software-engineering series: the notebook backdrop, nodes, clients,
// links, packets, data/code cards, the replication log, sequence diagrams, small icons and the rubber duck.
// Reference for scene painters: docs/SYSTEMS_API.md. Look and colour meanings: series/software-engineering/STYLE.md.
// Everything is a pure function of its arguments (and T for boil), in world coordinates, and works inside a camera.
// Private helpers start with _sy.

// ---------- text and small helpers ----------
const _syFont = (px, w = 700) => `${w} ${px}px "JetBrains Mono"`;
function _syMeasure(txt, font) { outX.font = font; return outX.measureText(txt).width; }
// Monospace text (data, code, log entries) through letter(), no drop shadow. o: weight, align, rot, alpha.
function mono(txt, x, y, size, col = PAL.ink, o = {}) { letter(txt, x, y, size, col, { font: _syFont(size, o.weight ?? 700), ink: false, ...o }); }
// Hand-lettered Baloo 2 without a card (zone names, cursor names, captions). o: weight (700), align, rot, alpha.
function hand(txt, x, y, size, col = PAL.ink, o = {}) { letter(txt, x, y, size, col, { font: `${o.weight ?? 700} ${size}px "Baloo 2"`, ink: false, ...o }); }
const _syRot = (ox, oy, rot = 0, sc = 1) => { const c = Math.cos(rot), s = Math.sin(rot); return [(ox * c - oy * s) * sc, (ox * s + oy * c) * sc]; };
const _syLerp = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)];
const _syKey = (o, x, y) => String(o.key ?? o.name ?? (Math.round(x) + ',' + Math.round(y)));
const _syGrey = '#B5B1AC';
// The first `e` (0..1) of a polyline, with the partial last segment.
function _syPartial(P, e) {
  const m = clamp(e) * (P.length - 1), mi = Math.floor(m), Q = P.slice(0, mi + 1);
  if (mi < P.length - 1) Q.push(_syLerp(P[mi], P[mi + 1], m - mi));
  return Q;
}
// Dashes along a polyline: dash px on, gap px off.
function _syDashes(P, dash, gap, sw, col) {
  const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const total = cum[cum.length - 1], at = s => { let i = 1; while (i < cum.length - 1 && cum[i] < s) i++; const u = (s - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]); return _syLerp(P[i - 1], P[i], clamp(u)); };
  for (let s = 0; s < total; s += dash + gap) inkLine([at(s), at(Math.min(total, s + dash))], sw, col, 'ink', 0);
}

// ---------- the notebook ----------
// The ruled grid is static, so it is drawn once per spacing into a 2D layer (like the paper itself in core.js) and
// placed with image(): ~60 page-long p5.brush strokes per frame cost ~70 ms and came out broken on some GPU frames.
const _syGridCache = {};
function _syGridTex(grid) {
  if (_syGridCache[grid]) return _syGridCache[grid];
  const g = createGraphics(W + 520, H + 400); g.pixelDensity(1); const c = g.drawingContext, rnd = lcg(grid + 3);
  c.strokeStyle = 'rgba(74,92,149,.17)'; c.lineWidth = 2.6; c.lineCap = 'round';
  const line = (x0, y0, x1, y1) => { c.beginPath(); c.moveTo(x0, y0); for (let i = 1; i <= 8; i++) { const u = i / 8; c.lineTo(lerp(x0, x1, u) + (rnd() - .5) * 1.4, lerp(y0, y1, u) + (rnd() - .5) * 1.4); } c.stroke(); };
  for (let y = 20; y < H + 400; y += grid) line(0, y, W + 520, y);
  for (let x = 20; x < W + 520; x += grid) line(x, 0, x, H + 400);
  return _syGridCache[grid] = g;
}
// Series backdrop: warm paper (with bleed for camera moves), a faint ruled grid, a pencil margin line, a soft vignette.
// o.zones = [{x, y, w, h, name, col, op}]: soft watercolour regions (availability zones, datacenters) with a hand-lettered
// name at the top-left. o.grid (60 px; 0 = none), o.margin (false = none), o.vignette (false = none).
function notebook(t, o = {}) {
  boilSeed('notebook');
  const B = rectPts(-260, -200, W + 520, H + 400);
  paint(B, { wash: PAL.paper, ink: null });
  const grid = o.grid ?? 60;
  if (grid) { flushBrush(); image(_syGridTex(grid), -260, -200); }   // the wash lands first, the ruling goes over it, paints go on top
  if (o.margin !== false) { const mx = o.marginX ?? 150; inkLine([[mx, -200], [mx + 2, 420], [mx - 1, H + 200]], 1, mixCol(PAL.paper, PAL.rose, .45), 'inkfine', .3); }
  for (const z of o.zones ?? []) {
    boilSeed('zone ' + z.name);
    const col = z.col ?? PAL.sky;
    paint(rrPts(z.x, z.y, z.w, z.h, Math.min(44, z.w / 3, z.h / 3), 6), { fill: col, fillOp: z.op ?? 42, bleed: .3, tex: .4, border: .2, ink: null, curv: .3 });
    if (z.name) hand(z.name, z.x + 30, z.y + 36, z.size ?? 34, mixCol(col, PAL.ink, .55), { align: 'left', rot: -.02 });
  }
  if (o.vignette !== false) {
    boilSeed('vignette');
    const vc = mixCol(PAL.paper, '#7A5A3C', .6);
    for (const [cx, cy] of [[-80, -60], [W + 80, -60], [-80, H + 60], [W + 80, H + 60]]) paint(ellPts(cx, cy, 520, 360, 20, 10), { fill: vc, fillOp: 26, bleed: .5, tex: .3, border: 0, ink: null });
  }
}

// ---------- cards ----------
// A paper card centred at (x, y): soft shadow, cream wash (o.col tints it), ink outline. o.rot, o.sc (raw scale),
// o.k (pop-in with overshoot), o.alpha, o.r (corner). Returns the scale drawn (0 = nothing).
function _syCard(x, y, w, h, o = {}) {
  const sc = (o.sc ?? 1) * (o.k == null ? 1 : backOut(o.k)); if (sc < .02) return 0;
  const a = o.alpha ?? 1, col = o.col ? mixCol(PAL.cream, o.col, o.tint ?? .35) : PAL.cream, r = Math.min(o.r ?? 6, w / 2 - 1, h / 2 - 1);
  push(); translate(x, y); rotate(o.rot ?? 0); scale(sc);
  if (o.shadow !== false) paint(rrPts(-w / 2 + 5, -h / 2 + 6, w, h, r, 1), { wash: PAL.ink, washOp: 50 * a, ink: null });
  paint(rrPts(-w / 2, -h / 2, w, h, r, 1.2), { wash: col, washOp: 255 * a, ink: mixCol(PAL.ink, PAL.paper, 1 - a), sw: o.sw ?? 1 });
  pop();
  return sc;
}
// A small paper card with one line of monospace text (`x = 3`, `v7`). (x, y) = centre. o.col tint (PAL.rose = just
// changed, PAL.flame = stale), o.k pop-in, o.sc, o.alpha, o.rot (−.02), o.size (26), o.w/o.h fixed. Returns { w, h, sc }.
function dataCard(x, y, txt, o = {}) {
  const size = o.size ?? 26, w = o.w ?? _syMeasure(txt, _syFont(size)) + size * 1.1, h = o.h ?? size * 1.85, rot = o.rot ?? -.02;
  boilSeed('dcard ' + _syKey(o, x, y) + txt);
  const sc = _syCard(x, y, w, h, { ...o, rot });
  if (sc) mono(txt, x, y, size * sc, o.txtCol ?? PAL.ink, { rot, alpha: o.alpha });
  return { w, h, sc };
}
// A paper card with up to 4 short lines of code. (x, y) = centre. o.hl = index of the highlighted line (soft rose band;
// o.hlCol), o.k pop-in, o.size (26), o.rot (.015), o.col tint. Returns { w, h, sc }.
function codeCard(x, y, lines, o = {}) {
  const size = o.size ?? 26, lh = size * 1.4, padX = size * .75, padY = size * .5, rot = o.rot ?? .015;
  const L = lines.slice(0, 4), w = o.w ?? Math.max(...L.map(l => _syMeasure(l, _syFont(size)))) + 2 * padX, h = L.length * lh + 2 * padY;
  boilSeed('ccard ' + _syKey(o, x, y));
  const sc = _syCard(x, y, w, h, { ...o, rot });
  if (!sc) return { w, h, sc };
  const y0 = -h / 2 + padY + lh / 2;
  if (o.hl != null && L[o.hl] != null) {
    push(); translate(x, y); rotate(rot); scale(sc);
    paint(rrPts(-w / 2 + padX * .4, y0 + o.hl * lh - lh * .5, w - padX * .8, lh, 5, 1), { wash: mixCol(PAL.cream, o.hlCol ?? PAL.rose, .45), ink: null });
    pop();
  }
  L.forEach((l, i) => { const [dx, dy] = _syRot(-w / 2 + padX, y0 + i * lh, rot, sc); mono(l, x + dx, y + dy, size * sc, PAL.ink, { rot, align: 'left', alpha: o.alpha }); });
  return { w, h, sc };
}
// One replication-log card: a dusk number badge and mono text. (x, y) = centre. o: cw, ch, size, sc, k, alpha, col, rot.
function _syLogCard(x, y, n, txt, o = {}) {
  const cw = o.cw ?? 118, ch = o.ch ?? 66, size = o.size ?? 22, rot = o.rot ?? 0, a = o.alpha ?? 1;
  const sc = _syCard(x, y, cw, ch, { sc: o.sc, k: o.k, col: o.col, rot, alpha: a, r: 7 });
  if (!sc) return 0;
  const br = size * .52, [bx, by] = _syRot(-cw / 2 + br * .45, -ch / 2 + br * .45, rot, sc);
  push(); translate(x + bx, y + by); rotate(rot); scale(sc);
  paint(ellPts(0, 0, br, br, 14, .5), { wash: mixCol(PAL.dusk, PAL.paper, (1 - a) * .8), ink: null });
  pop();
  hand(String(n), x + bx, y + by + size * .05 * sc, size * .78 * sc, PAL.cream, { alpha: a, rot });
  const [tx, ty] = _syRot(size * .25, size * .2, rot, sc);
  mono(txt, x + tx, y + ty, size * sc, PAL.ink, { alpha: a, rot });
  return sc;
}
// The replication log: a row of numbered cards, newest at the right. (x, y) = centre of the strip. entries = [{n, txt, col}].
// o.max visible cards (6; older ones fade off the left), o.newK animates the last entry arriving from the right (older
// cards slide left), o.cursors = [{at, name, col}] mark positions under the strip (`at` may be fractional to glide),
// o.title ('log'; null = none), o.cw/ch/gap card size, o.t. Returns { xl, xr, y, pitch, cxOf(j) } (j = 0 newest).
function logStrip(x, y, entries, o = {}) {
  const cw = o.cw ?? 128, ch = o.ch ?? 70, gap = o.gap ?? 12, max = o.max ?? 6, pitch = cw + gap, n = entries.length;
  const span = max * pitch - gap, xr = x + span / 2, xl = x - span / 2, slide = ease(o.newK ?? 1), shift = (1 - slide) * pitch;
  const cxOf = j => xr - cw / 2 - j * pitch + shift, rail = mixCol(PAL.dusk, PAL.paper, .3), ry = y + ch / 2 + 16;
  boilSeed('log ' + _syKey(o, x, y));
  inkLine([[xl - 16, ry], [x, ry + 2], [xr + 22, ry]], 1, rail, 'inkfine', .2);
  paint([[xr + 22, ry - 7], [xr + 36, ry], [xr + 22, ry + 7]], { wash: rail, ink: null });
  if (o.title !== null) hand(o.title ?? 'log', xl - 4, y - ch / 2 - 20, 24, mixCol(PAL.ink, PAL.paper, .45), { align: 'left' });
  for (let i = Math.max(0, n - max - 1); i < n; i++) {
    const j = n - 1 - i, cx = cxOf(j), e = entries[i], a = seg(cx, xl + cw / 2 - pitch, xl + cw / 2);
    if (a <= 0) continue;
    _syLogCard(cx, y, e.n, e.txt, { cw, ch, size: o.size ?? 24, k: j === 0 && o.newK != null ? o.newK : null, alpha: a, col: e.col, rot: (hash(e.n * 3.1) - .5) * .04 });
  }
  const nNew = n ? entries[n - 1].n : 0;
  (o.cursors ?? []).forEach((c, i) => {
    const off = nNew - c.at > max - .5, cx = off ? xl - 10 : cxOf(nNew - c.at), cy = ry + 22 + i * 36, col = c.col ?? PAL.dusk;
    boilSeed('cursor ' + c.name);
    paint([[cx, cy - 12], [cx - 9, cy + 3], [cx + 9, cy + 3]], { wash: col, ink: PAL.ink, sw: .7 });
    hand((off ? '… ' : '') + c.name, cx, cy + 18, 22, col);
  });
  return { xl, xr, y, pitch, cxOf };
}

// ---------- icons ----------
// Gold crown, (x, y) = base centre, s = width. o.k scale 0..1, o.rot, o.grey 0..1 (desaturate).
function crown(x, y, s, o = {}) {
  const k = o.k ?? 1; if (k <= .01) return;
  const grey = o.grey ?? 0, gold = mixCol(PAL.ochre, _syGrey, grey), ink = mixCol(PAL.ink, _syGrey, grey * .5), w = s / 2, h = s * .6;
  boilSeed('crown ' + _syKey(o, x, y));
  push(); translate(x, y); rotate(o.rot ?? 0); scale(k);
  paint([[-w, 0], [-w, -h * .62], [-w * .5, -h * .34], [0, -h], [w * .5, -h * .34], [w, -h * .62], [w, 0]], { wash: gold, ink, sw: clamp(s / 70, .8, 1.5) });
  paint(rectPts(-w, -h * .2, 2 * w, h * .2, .4), { wash: mixCol(gold, PAL.ink, .22), ink: null });
  for (const [px, py] of [[-w, -h * .62], [0, -h], [w, -h * .62]]) paint(ellPts(px, py, s * .055, s * .055, 8), { wash: mixCol(PAL.cream, gold, .3), ink, sw: .6 });
  pop();
}
// Clock face (dusk = time/lag), s = diameter; the hands turn with t (o.speed turns of the minute hand per second, .3).
function clock(x, y, s, t = T, o = {}) {
  const r = s / 2, col = o.col ?? PAL.dusk, sw = clamp(s / 36, .7, 1.6);
  boilSeed('clock ' + _syKey(o, x, y));
  paint(ellPts(x, y, r, r, 22, r * .02), { wash: o.face ?? PAL.cream, ink: col, sw });
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; inkLine([[x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7], [x + Math.cos(a) * r * .84, y + Math.sin(a) * r * .84]], sw * .7, col, 'inkfine', 0); }
  const sp = o.speed ?? .3, am = -Math.PI / 2 + t * sp * TAU, ah = -Math.PI / 2 + (o.hour ?? 2) + t * sp * TAU / 12;
  inkLine([[x, y], [x + Math.cos(ah) * r * .42, y + Math.sin(ah) * r * .42]], sw * 1.1, col, 'ink', 0);
  inkLine([[x, y], [x + Math.cos(am) * r * .66, y + Math.sin(am) * r * .66]], sw * .9, col, 'ink', 0);
  paint(ellPts(x, y, Math.max(1.5, r * .08), Math.max(1.5, r * .08), 8), { wash: col, ink: null });
}
// Green check, drawn on as k 0→1. (x, y) = centre, s = width. o.col, o.sw.
function checkMark(x, y, s, k = 1, o = {}) {
  if (k <= 0) return;
  boilSeed('check ' + _syKey(o, x, y));
  const P = [[-.46, .02], [-.14, .36], [.5, -.4]].map(([a, b]) => [x + a * s, y + b * s]), e = easeOut(k);
  const Q = e < .38 ? [P[0], _syLerp(P[0], P[1], e / .38)] : [P[0], P[1], _syLerp(P[1], P[2], (e - .38) / .62)];
  inkLine(Q, o.sw ?? clamp(s / 16, 1.2, 4), o.col ?? PAL.sap, 'ink', 0);
}
// Flame X, drawn on as k 0→1 (first stroke, then the second). (x, y) = centre, s = width. o.col, o.sw.
function crossMark(x, y, s, k = 1, o = {}) {
  if (k <= 0) return;
  boilSeed('cross ' + _syKey(o, x, y));
  const e = easeOut(k), sw = o.sw ?? clamp(s / 16, 1.2, 4), col = o.col ?? PAL.flame, p = (a, b) => [x + a * s, y + b * s];
  inkLine([p(-.5, -.5), _syLerp(p(-.5, -.5), p(.5, .5), Math.min(1, e / .5))], sw, col, 'ink', 0);
  if (e > .5) inkLine([p(.5, -.5), _syLerp(p(.5, -.5), p(-.5, .5), (e - .5) / .5)], sw, col, 'ink', 0);
}
// Lag gauge: a dusk pill filling from the left with v 0..1 (the fill warms toward flame as v → 1), a tiny clock at the
// left end (o.clock false = none). (x, y) = centre of the pill, s = its width.
function lagMeter(x, y, s, v, o = {}) {
  const w = s, h = s * .26, r = h / 2, vv = clamp(v);
  boilSeed('lag ' + _syKey(o, x, y));
  paint(rrPts(x - w / 2, y - h / 2, w, h, r, 1), { wash: PAL.cream, ink: PAL.dusk, sw: clamp(s / 90, .8, 1.5) });
  if (vv > .02) paint(rrPts(x - w / 2 + 3, y - h / 2 + 3, Math.max(h - 6, (w - 6) * vv), h - 6, r - 3, .5), { wash: mixCol(PAL.dusk, PAL.flame, vv * vv), ink: null });
  for (const u of [.25, .5, .75]) inkLine([[x - w / 2 + w * u, y + h / 2 + 1], [x - w / 2 + w * u, y + h / 2 + 7]], .7, PAL.dusk, 'inkfine', 0);
  if (o.clock !== false) clock(x - w / 2 - s * .17, y, s * .24, o.t ?? T, { speed: .2 + .5 * vv, key: 'lagclock' + _syKey(o, x, y) });
}
// Spinning circular arrow (the "recovering" badge), s = diameter.
function _syRecycle(x, y, s, t) {
  boilSeed('recycle ' + Math.round(x + y));
  paint(ellPts(x, y, s / 2, s / 2, 16, .6), { wash: PAL.cream, ink: PAL.ink, sw: .7 });
  const r = s * .27, a0 = t * 3, P = []; for (let i = 0; i <= 10; i++) { const a = a0 + i / 10 * TAU * .78; P.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
  inkLine(P, clamp(s / 22, .9, 2), PAL.sap, 'ink', .5);
  const a1 = a0 + TAU * .78, tx = -Math.sin(a1), ty = Math.cos(a1), tip = P[10];
  paint([[tip[0] + tx * s * .17, tip[1] + ty * s * .17], [tip[0] - Math.cos(a1) * s * .11, tip[1] - Math.sin(a1) * s * .11], [tip[0] + Math.cos(a1) * s * .11, tip[1] + Math.sin(a1) * s * .11]], { wash: PAL.sap, ink: null });
}
// Painted reaction marks for the duck: '?', '!' or 'sweat'. q = unit size, k 0..1, age s.
function _syMark(kind, x, y, q, col, k = 1, age = 0) {
  const p = backOut(k); if (p < .02) return;
  const P = pts => pts.map(([a, b]) => [a * q, b * q]), sw = clamp(q / 14, .5, 1.6);
  push(); translate(x, y); scale(p); rotate((kind === '?' ? -.08 : .1) + .08 * Math.sin(age * 12) * Math.exp(-age * 3));
  if (kind === '?') { paint(ribbon(P([[-1, -1.3], [-.55, -2.15], [.35, -2.3], [1, -1.6], [.7, -.75], [.05, -.3], [0, .4]]), .75 * q, .5 * q), { wash: col, fill: PAL.cream, fillOp: 60, ink: PAL.ink, sw: sw * .8 }); paint(ellPts(0, 1.25 * q, .42 * q, .42 * q, 12), { wash: col, ink: PAL.ink, sw: sw * .7 }); }
  else if (kind === '!') { paint(P([[-.62, -2.3], [.62, -2.3], [.22, .45], [-.22, .45]]), { wash: col, fill: PAL.cream, fillOp: 70, ink: PAL.ink, sw: sw * .8, curv: .25 }); paint(ellPts(0, 1.25 * q, .42 * q, .42 * q, 12), { wash: col, ink: PAL.ink, sw: sw * .7 }); }
  else for (const [dx, dy, r] of [[0, 0, 1], [1.6, 1.4, .7]]) paint(P([[dx, dy - 1.6 * r], [dx + .9 * r, dy + .2], [dx, dy + .9 * r], [dx - .9 * r, dy + .2]]), { wash: PAL.sky, fill: '#FFFFFF', fillOp: 60, ink: PAL.ink, sw: sw * .6, curv: .7 });
  pop();
}

// ---------- nodes ----------
// A node: rounded painted box (w = s, h = .78 s) with a screen, two drive bays, a status light and a name tag below.
// (x, y) = box centre. o.name, o.leader (true or 0..1: gold crown + gold rim; o.crown false hides the crown, a number
// scales it), o.state 'ok' | 'busy' | 'down' | 'lagging' | 'recovering', o.tDown (when it went down: shudder, grey and X
// animate from there), o.hl 0..1 highlight, o.t, o.key. Returns anchors { top, bottom, left, right, center, port(angle),
// badge, tag, light, w, h }.
function server(x, y, s, o = {}) {
  const t = o.t ?? T, w = s, h = s * .78, r = s * .09, key = _syKey(o, x, y), st = o.state ?? 'ok';
  const downK = st === 'down' ? (o.tDown == null ? 1 : ease(seg(t, o.tDown, o.tDown + .45))) : 0;
  const grey = st === 'recovering' ? .45 : downK * .9, shud = st === 'down' && o.tDown != null ? spring(t, o.tDown, 9, 48) * s * .035 : 0;
  const hl = o.hl ?? 0, leadK = o.leader === true ? 1 : +(o.leader || 0);
  const face = mixCol(mixCol(PAL.snow, PAL.dusk, .16), _syGrey, grey), dark = mixCol(mixCol(PAL.dusk, PAL.ink, .3), _syGrey, grey * .8), ink = mixCol(PAL.ink, _syGrey, grey * .5);
  boilSeed('srv ' + key);
  if (hl > .01) paint(ellPts(x, y + h * .05, w * 1.05, h * 1.12, 24, 6), { fill: mixCol(PAL.cream, PAL.ochre, .5), fillOp: 95 * hl, bleed: .4, tex: .3, border: 0, ink: null });
  push(); translate(x + shud, y); scale(1 + .03 * hl);
  paint(rrPts(-w / 2 + 7, -h / 2 + 9, w, h, r, 1.5), { wash: PAL.ink, washOp: 50, ink: null });
  paint(rrPts(-w / 2, -h / 2, w, h, r, 1.5), { wash: face, ink, sw: clamp(s / 170, .8, 1.6) });
  if (leadK > .01) paint(rrPts(-w / 2 + s * .04, -h / 2 + s * .04, w - s * .08, h - s * .08, r * .65, 1), { ink: mixCol(mixCol(PAL.paper, PAL.ochre, leadK), _syGrey, grey), sw: clamp(s / 130, 1, 2.2) });
  const sx = -w / 2 + s * .1, sy = -h / 2 + s * .1, sw2 = s * .5, sh = s * .3;    // screen with three scribble lines
  paint(rrPts(sx, sy, sw2, sh, s * .03, 1), { wash: dark, ink, sw: .7 });
  for (let i = 0; i < 3; i++) { const ly = sy + sh * (.25 + i * .25), lw = sw2 * (.4 + .4 * hash(i * 3 + key.length)); inkLine([[sx + s * .05, ly], [sx + s * .05 + lw, ly]], clamp(s / 220, .5, 1.1), mixCol(mixCol(PAL.cream, PAL.sky, .3), _syGrey, grey), 'inkfine', 0); }
  const lx = w / 2 - s * .13, ly = -h / 2 + s * .13, lr = s * .045;                // status light
  const on = st === 'ok' || st === 'lagging' ? 1 : st === 'busy' ? Math.floor(t * 8) % 2 : st === 'recovering' ? .5 + .5 * Math.sin(t * 5) : 0;
  const lc = st === 'busy' ? PAL.ochre : PAL.sap, lightCol = mixCol(_syGrey, lc, on);
  if (on > .3) paint(ellPts(lx, ly, lr * 2.2, lr * 2.2, 12), { wash: mixCol(face, lc, .3 * on), ink: null });
  paint(ellPts(lx, ly, lr, lr, 12, .4), { wash: lightCol, ink, sw: .6 });
  for (let i = 0; i < 2; i++) {                                                      // drive bays
    const by = h * .1 + i * s * .13, bh = s * .09;
    paint(rrPts(-w / 2 + s * .1, by, w - s * .2, bh, bh / 2, 1), { wash: mixCol(face, ink, .18), ink, sw: .6 });
    paint(ellPts(w / 2 - s * .17, by + bh / 2, bh * .22, bh * .22, 8), { wash: mixCol(face, lightCol, .5), ink: null });
  }
  pop();
  if (downK > 0) crossMark(x + shud, y, h * .9, o.tDown == null ? 1 : seg(t, o.tDown + .08, o.tDown + .5), { sw: clamp(s / 60, 1.5, 5), key: 'x' + key });
  const badge = [x + w / 2 + s * .01, y - h / 2 - s * .01];
  if (st === 'lagging') clock(badge[0], badge[1], s * .28, t, { key: 'badge' + key });
  if (st === 'recovering') _syRecycle(badge[0], badge[1], s * .28, t);
  if (leadK > .01 && o.crown !== false) crown(x + shud, y - h / 2 - s * .01, s * .42, { k: typeof o.crown === 'number' ? o.crown : leadK, grey, key: 'crown' + key });
  const tag = [x, y + h / 2 + s * .17];
  if (o.name) label(o.name, tag[0], tag[1], { size: s * .19, rot: (hash(x * .013 + 3) - .5) * .07, card: mixCol(PAL.cream, _syGrey, grey * .5), col: mixCol(PAL.ink, _syGrey, grey * .5) });
  const port = a => { const c = Math.cos(a), sn = Math.sin(a), tx = Math.abs(c) < 1e-6 ? 1e9 : w / 2 / Math.abs(c), ty = Math.abs(sn) < 1e-6 ? 1e9 : h / 2 / Math.abs(sn), d = Math.min(tx, ty); return [x + c * d, y + sn * d]; };
  return { top: [x, y - h / 2], bottom: [x, y + h / 2], left: [x - w / 2, y], right: [x + w / 2, y], center: [x, y], port, badge, tag, light: [x + lx, y + ly], w, h };
}
// A client: laptop (default) or phone (o.kind) with the user's initial on the screen (o.initial, else o.name's first
// letter). (x, y) = device centre, s = laptop width (a phone is .46 s wide, s tall). o.name adds a name tag, o.hl,
// o.key. Returns { top, bottom, left, right, center, port(angle), screen, tag, w, h }.
function client(x, y, s, o = {}) {
  const kind = o.kind ?? 'laptop', key = _syKey(o, x, y), init = o.initial ?? (o.name ? o.name[0].toUpperCase() : 'A'), hl = o.hl ?? 0;
  const shell = mixCol(PAL.snow, PAL.dusk, .28), screenC = mixCol(PAL.cream, PAL.sky, .22), ink = PAL.ink;
  boilSeed('client ' + key);
  let w, h, screen;
  if (kind === 'phone') {
    w = s * .46; h = s;
    if (hl > .01) paint(ellPts(x, y + h * .05, w * 1.1, h * .62, 24, 6), { fill: mixCol(PAL.cream, PAL.ochre, .4), fillOp: 80 * hl, bleed: .45, tex: .3, border: 0, ink: null });
    paint(rrPts(x - w / 2 + 5, y - h / 2 + 7, w, h, s * .07, 1), { wash: PAL.ink, washOp: 50, ink: null });
    paint(rrPts(x - w / 2, y - h / 2, w, h, s * .07, 1.2), { wash: shell, ink, sw: 1.2 });
    paint(rrPts(x - w * .42, y - h * .42, w * .84, h * .78, s * .025, 1), { wash: screenC, ink, sw: .7 });
    paint(ellPts(x, y + h * .44, w * .07, w * .07, 10), { wash: mixCol(shell, ink, .3), ink: null });
    screen = [x, y - h * .03];
  } else {
    w = s; h = s * .64;
    const lidH = h * .76, top = y - h / 2, lid = [[x - w * .4, top], [x + w * .4, top], [x + w * .45, top + lidH], [x - w * .45, top + lidH]];
    if (hl > .01) paint(ellPts(x, y + h * .05, w * .7, h * .7, 24, 6), { fill: mixCol(PAL.cream, PAL.ochre, .4), fillOp: 80 * hl, bleed: .45, tex: .3, border: 0, ink: null });
    paint(lid.map(([a, b]) => [a + 5, b + 7]), { wash: PAL.ink, washOp: 50, ink: null });
    paint(lid, { wash: shell, ink, sw: 1.2 });
    paint([[x - w * .35, top + h * .08], [x + w * .35, top + h * .08], [x + w * .39, top + lidH - h * .07], [x - w * .39, top + lidH - h * .07]], { wash: screenC, ink, sw: .7 });
    paint(rrPts(x - w / 2, top + lidH, w, h * .24, s * .03, 1), { wash: mixCol(shell, ink, .15), ink, sw: 1.1 });
    for (let i = 0; i < 2; i++) inkLine([[x - w * .34, top + lidH + h * (.08 + i * .07)], [x + w * .34, top + lidH + h * (.08 + i * .07)]], .7, mixCol(shell, ink, .5), 'inkfine', 0);
    paint(rrPts(x - w * .1, top + lidH + h * .17, w * .2, h * .035, h * .015, .5), { wash: mixCol(shell, ink, .5), ink: null });
    screen = [x, top + lidH * .5 + h * .02];
  }
  letter(init, screen[0], screen[1], (kind === 'phone' ? .55 : .36) * s, mixCol(PAL.ink, PAL.dusk, .4), { ink: false });
  const tag = [x, y + h / 2 + s * .17];
  if (o.name) label(o.name, tag[0], tag[1], { size: s * .19, rot: (hash(x * .017 + 1) - .5) * .07 });
  const port = a => { const c = Math.cos(a), sn = Math.sin(a), tx = Math.abs(c) < 1e-6 ? 1e9 : w / 2 / Math.abs(c), ty = Math.abs(sn) < 1e-6 ? 1e9 : h / 2 / Math.abs(sn), d = Math.min(tx, ty); return [x + c * d, y + sn * d]; };
  return { top: [x, y - h / 2], bottom: [x, y + h / 2], left: [x - w / 2, y], right: [x + w / 2, y], center: [x, y], port, screen, tag, w, h };
}

// ---------- links, partitions, packets ----------
// A painted connection between two points (pass node anchors). o.style 'solid' | 'slow' (dashed dusk with an hourglass)
// | 'broken' (a gap with a flame crack), o.k draw-on 0..1, o.gap px kept clear at each end, o.bow (.04, hand-drawn bow;
// sign flips side), o.col, o.sw (1.6), o.label (mono, at the middle), o.key. Returns { mid, dir }.
function link(a, b, o = {}) {
  const k = o.k ?? 1; if (k <= 0) return null;
  const style = o.style ?? 'solid', gap = o.gap ?? 0, sw = o.sw ?? 1.6;
  const col = o.col ?? (style === 'slow' ? mixCol(PAL.dusk, PAL.paper, .2) : mixCol(PAL.ink, PAL.paper, .3));
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const x0 = a[0] + ux * gap, y0 = a[1] + uy * gap, len = Math.max(1, L - 2 * gap), bow = (o.bow ?? .04) * len, n = Math.max(6, Math.round(len / 40)), P = [];
  for (let i = 0; i <= n; i++) { const u = i / n, s = Math.sin(u * Math.PI) * bow; P.push([x0 + ux * len * u - uy * s, y0 + uy * len * u + ux * s]); }
  boilSeed('link ' + _syKey(o, x0 + b[0], y0 + b[1]));
  const Q = _syPartial(P, ease(k)), mid = P[n >> 1];
  if (style === 'slow') {
    _syDashes(Q, o.dash ?? 16, 11, sw, col);
    const hx = mid[0] - uy * 2, hy = mid[1] + ux * 2;
    paint(ellPts(hx, hy, 15, 15, 14, .5), { wash: PAL.cream, ink: PAL.dusk, sw: .8 });
    paint([[hx - 6, hy - 8], [hx + 6, hy - 8], [hx, hy - 1]], { wash: PAL.cream, ink: PAL.dusk, sw: .6 });
    paint([[hx - 6, hy + 8], [hx + 6, hy + 8], [hx, hy + 1]], { wash: PAL.dusk, ink: PAL.dusk, sw: .6 });
  } else if (style === 'broken') {
    const A = Q.slice(0, Math.floor(n * .44)), B = Q.slice(Math.ceil(n * .56));
    if (A.length > 1) inkLine(A.map(([px, py], i) => i === A.length - 1 ? [px - uy * 4, py + ux * 4] : [px, py]), sw, col, 'ink', .4);
    if (B.length > 1) inkLine(B.map(([px, py], i) => i === 0 ? [px + uy * 4, py - ux * 4] : [px, py]), sw, col, 'ink', .4);
    partition(a, b, 1, { key: 'bk' + _syKey(o, x0, y0) });
  } else if (Q.length > 1) inkLine(Q, sw, col, 'ink', .4);
  if (o.label) mono(o.label, mid[0] - uy * 22 * (uy > 0 ? -1 : 1) * -1, mid[1] + ux * 22 * (uy > 0 ? -1 : 1) * -1, 20, mixCol(PAL.ink, PAL.paper, .35));
  return { mid, dir: [ux, uy] };
}
// A flame crack across a link, drawn as k 0→1 (a zigzag perpendicular to a→b at o.at (.5), o.len (100) long).
function partition(a, b, k, o = {}) {
  if (k <= 0) return;
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const at = o.at ?? .5, mx = a[0] + dx * at, my = a[1] + dy * at, len = o.len ?? 100, e = easeOut(k), t = o.t ?? T;
  boilSeed('crack ' + _syKey(o, mx, my));
  const zig = (amp, segs, ph) => { const P = []; for (let i = 0; i <= segs; i++) { const u = i / segs - .5, side = i === 0 || i === segs ? 0 : (i % 2 ? 1 : -1) * (.6 + .4 * hash(i + ph)); P.push([mx + nx * u * len + ux * side * amp, my + ny * u * len + uy * side * amp]); } return P; };
  const draw = (P, sw, col) => { const Q = _syPartial(P, e); if (Q.length > 1) inkLine(Q, sw, col, 'ink', 0); return Q[Q.length - 1]; };
  draw(zig(len * .16, 7, 11), 2.2, PAL.flame);
  const tip = draw(zig(len * .1, 5, 23).map(p => [p[0] + ux * 7, p[1] + uy * 7]), 1.2, mixCol(PAL.flame, PAL.ochre, .4));
  if (e < 1) paint(starPts(tip[0], tip[1], 9 + 4 * Math.sin(t * 30), .4, 4), { wash: PAL.flame, ink: null });
}
// Envelope centred at (0, 0), w = s. dir = direction of travel (±1); arrow adds a tip on the leading side.
function _syEnvelope(s, col, dir, arrow) {
  const w = s, h = s * .64, r = s * .06;
  paint(rrPts(-w / 2 + 4, -h / 2 + 5, w, h, r, 1), { wash: PAL.ink, washOp: 50, ink: null });
  paint(rrPts(-w / 2, -h / 2, w, h, r, 1.2), { wash: col, ink: PAL.ink, sw: 1 });
  paint([[-w / 2 + 2, -h / 2 + 2], [w / 2 - 2, -h / 2 + 2], [0, h * .14]], { wash: mixCol(col, PAL.cream, .3), ink: null });
  inkLine([[-w / 2 + 2, -h / 2 + 2], [0, h * .14], [w / 2 - 2, -h / 2 + 2]], .9, PAL.ink, 'inkfine', 0);
  if (arrow) paint([[dir * (w / 2 - 2), -h * .32], [dir * (w / 2 + s * .24), 0], [dir * (w / 2 - 2), h * .32]], { wash: col, ink: PAL.ink, sw: 1 });
}
// A message from a to b along a gentle arc at progress k (0..1, eased inside; pops in and out at the ends).
// o.kind 'write' (coral envelope + data card) | 'read' (teal arrow-tipped envelope) | 'reply' (teal envelope + card) |
// 'ack' (green check token) | 'log' (numbered log card: o.n), o.label = card text, o.cardCol (card tint; a write's card
// is coral, pass PAL.flame for stale), o.s size (64), o.arc (.14 × distance; o.side −1 bulges the other way), o.key.
// Returns the packet's position, or null when not in flight.
function packet(a, b, k, o = {}) {
  if (k <= 0 || k >= 1) return null;
  const kind = o.kind ?? 'write', s = o.s ?? 64, e = ease(k), dir = b[0] >= a[0] ? 1 : -1;
  const dist = Math.hypot(b[0] - a[0], b[1] - a[1]), [x, y] = arcPt(a, b, (o.arc ?? .14) * dist * (o.side ?? 1), e);
  const sc = backOut(seg(k, 0, .12)) * (1 - easeIn(seg(k, .86, 1))), lean = dir * .1 * Math.sin(e * Math.PI) * (o.lean ?? 1);
  if (sc < .02) return [x, y];
  boilSeed('pkt ' + _syKey(o, a[0] + b[0], a[1] + b[1]) + kind);
  const col = kind === 'write' ? PAL.rose : kind === 'ack' ? PAL.sap : PAL.teal;
  if (kind === 'log') { _syLogCard(x, y, o.n ?? '', o.label ?? '', { sc, rot: lean, cw: s * 1.3, ch: s * .74, size: s * .34, col: o.cardCol }); return [x, y]; }
  push(); translate(x, y); rotate(lean); scale(sc);
  if (kind === 'ack') {
    paint(ellPts(4, 5, s * .34, s * .34, 16), { wash: PAL.ink, washOp: 50, ink: null });
    paint(ellPts(0, 0, s * .34, s * .34, 18, .6), { wash: mixCol(col, PAL.cream, .35), ink: PAL.ink, sw: 1 });
    checkMark(0, 2, s * .44, 1, { col: mixCol(col, PAL.ink, .25), sw: clamp(s / 18, 2, 4.5), key: 'ackchk' });
  } else _syEnvelope(s, col, dir, kind === 'read');
  pop();
  if (o.label && kind !== 'ack') { const [cx, cy] = _syRot(s * .2 * dir, s * .3, lean, sc); dataCard(x + cx, y + cy, o.label, { sc, rot: lean, size: s * .34, col: o.cardCol ?? (kind === 'write' ? PAL.rose : null), key: 'pkcard' }); }
  return [x, y];
}

// ---------- sequence diagrams ----------
// Vertical lifelines, one per actor, time running down: story time t0..t1 maps to y0..y1 (o.y0 330, o.y1 860); the rails
// draw down to "now" (o.t, default T). actors = [{ name, x, kind: 'client' | 'server' | 'leader', device, initial, state, s }].
// A pencil time axis sits at o.timeX (150 px left of the first actor). Returns g = { x[], y(time), now, yNow, y0, y1 }.
function lifelines(actors, t0, t1, o = {}) {
  const t = o.t ?? T, y0 = o.y0 ?? 330, y1 = o.y1 ?? 860, yOf = tt => lerp(y0, y1, clamp((tt - t0) / (t1 - t0)));
  const now = yOf(t), rail = mixCol(PAL.dusk, PAL.paper, .25), xs = [];
  actors.forEach((ac, i) => {
    const x = ac.x ?? lerp(400, 1520, actors.length > 1 ? i / (actors.length - 1) : .5), kind = ac.kind ?? 'server'; xs.push(x);
    if (kind === 'client') client(x, y0 - 132, ac.s ?? 140, { name: ac.name, kind: ac.device, initial: ac.initial, key: 'll' + i });
    else server(x, y0 - 132, ac.s ?? 130, { name: ac.name, leader: kind === 'leader', key: 'll' + i, t, state: ac.state });
    boilSeed('rail ' + i);
    if (now > y0 + 2) inkLine([[x, y0], [x + 1.5, lerp(y0, now, .5)], [x, now]], 1.3, rail, 'inkfine', .3);
    paint(ellPts(x, now, 4, 4, 8), { wash: PAL.dusk, ink: null });
  });
  boilSeed('rail time');
  const ax = o.timeX ?? xs[0] - 150;
  if (now > y0 + 2) inkLine([[ax, y0], [ax, now]], 1, rail, 'inkfine', 0);
  if (now > y0 + 20) paint([[ax - 7, now - 10], [ax + 7, now - 10], [ax, now + 4]], { wash: rail, ink: null });
  hand('time', ax, y0 - 22, 24, rail);
  return { x: xs, y: yOf, now: t, yNow: now, y0, y1, t0, t1 };
}
// A message arrow on a lifelines diagram g, from actor index `from` sent at story time tA to actor `to` arriving at tB;
// it draws on as g.now passes tA..tB (a steep diagonal = latency). o.kind 'write' | 'read' | 'reply' (dashed) | 'ack' |
// 'log' colours it; o.label (mono, above the middle); o.card = a dataCard that rides the tip and rests at the end
// (o.cardCol tint, e.g. PAL.flame for stale); o.sw (2); o.col. Returns { p0, p1, tip, k }.
function seqArrow(g, from, to, tA, tB, o = {}) {
  const k = seg(g.now, tA, tB); if (k <= 0) return null;
  const kind = o.kind ?? 'write', col = o.col ?? (kind === 'write' ? PAL.rose : kind === 'ack' ? PAL.sap : kind === 'log' ? PAL.dusk : PAL.teal);
  const p0 = [g.x[from], g.y(tA)], p1 = [g.x[to], g.y(tB)], e = ease(k), tip = _syLerp(p0, p1, e);
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, sw = o.sw ?? 2;
  boilSeed('seq ' + from + '-' + to + '@' + tA);
  const P = [p0, [lerp(p0[0], tip[0], .5) - uy * 3, lerp(p0[1], tip[1], .5) + ux * 3], tip];
  if (kind === 'reply') _syDashes(P, 14, 9, sw, col); else inkLine(P, sw, col, 'ink', .3);
  const hs = o.head ?? 15;
  paint([[tip[0] + ux * 2, tip[1] + uy * 2], [tip[0] - ux * hs - uy * hs * .5, tip[1] - uy * hs + ux * hs * .5], [tip[0] - ux * hs + uy * hs * .5, tip[1] - uy * hs - ux * hs * .5]], { wash: col, ink: PAL.ink, sw: .7 });
  const n = uy > 0 ? [uy, -ux] : [-uy, ux];   // the perpendicular that points up the page
  if (o.label) mono(o.label, lerp(p0[0], p1[0], .5) + n[0] * 20, lerp(p0[1], p1[1], .5) + n[1] * 20, 22, mixCol(col, PAL.ink, .35), { alpha: seg(k, 0, .3) });
  if (o.card) { const cw = _syMeasure(o.card, _syFont(22)) + 24; dataCard(tip[0] - ux * (cw / 2 + 18) + n[0] * 26, tip[1] - uy * (cw / 2 + 18) + n[1] * 26, o.card, { size: 22, col: o.cardCol ?? (kind === 'write' ? PAL.rose : null), key: 'seqcard' + tA }); }
  return { p0, p1, tip, k };
}

// ---------- the rubber duck ----------
// The series mascot. (x, y) = ground point under it, s = body height (90). o.pose 'idle' (bobs) | 'think' (head tilted,
// wing up, holds a painted ?) | 'aha' (hops at o.t0, with a !) | 'oops' (sweat drop, worried brow); o.flip faces left,
// o.t0 = when the pose began (marks pop in from there), o.t, o.key.
function duck(x, y, s, o = {}) {
  const t = o.t ?? T, pose = o.pose ?? 'idle', f = o.flip ? -1 : 1, t0 = o.t0 ?? -10, age = t - t0, key = _syKey(o, x, y);
  const yel = mixCol(PAL.ochre, PAL.cream, .32), yelDk = mixCol(PAL.ochre, PAL.clay, .25), billC = mixCol(PAL.flame, PAL.amber, .55);
  const bob = pose === 'aha' ? 0 : Math.sin(t * 2.4 + key.length) * s * .025, hop = pose === 'aha' ? jump(t, t0, t0 + .42, s * .55) : { dy: 0, sq: 0 };
  const rock = pose === 'idle' ? .05 * Math.sin(t * 1.2) : 0, headTilt = pose === 'think' ? -.22 : pose === 'oops' ? .2 : 0, wingUp = pose === 'think' ? 1 : 0;
  boilSeed('duck ' + key);
  paint(ellPts(x, y + 2, s * .58, s * .09, 16, 1.5), { wash: mixCol(PAL.paper, PAL.ink, .5), washOp: 60, ink: null });
  push(); translate(x, y + bob + hop.dy); scale(f * (1 + hop.sq), 1 - hop.sq); rotate(rock);
  paint([[-s * .5, -s * .5], [-s * .8, -s * .74], [-s * .62, -s * .38]], { wash: yel, ink: PAL.ink, sw: 1, curv: .2 });
  paint(ellPts(0, -s * .4, s * .62, s * .38, 26, 1.5), { wash: yel, ink: PAL.ink, sw: 1.1 });
  push(); translate(-s * .05, -s * .45); rotate(-wingUp * 1.3); paint(ellPts(s * .05, s * .03, s * .3, s * .17, 16, 1, .15), { wash: yelDk, ink: PAL.ink, sw: .9 }); pop();
  push(); translate(s * .28, -s * .8); rotate(headTilt);
  paint(ellPts(0, -s * .16, s * .33, s * .31, 22, 1.2), { wash: yel, ink: PAL.ink, sw: 1.1 });
  paint([[s * .22, -s * .2], [s * .62, -s * .22], [s * .66, -s * .1], [s * .56, -s * .02], [s * .22, -s * .04]], { wash: billC, ink: PAL.ink, sw: .9, curv: .3 });
  inkLine([[s * .3, -s * .12], [s * .58, -s * .13]], .7, PAL.ink, 'inkfine', .2);
  paint(ellPts(s * .14, -s * .26, s * .05, s * .055, 10), { wash: PAL.ink, ink: null }); paint(ellPts(s * .16, -s * .285, s * .016, s * .016, 6), { wash: PAL.cream, ink: null });
  if (pose === 'oops') inkLine([[s * .04, -s * .4], [s * .2, -s * .36]], .9, PAL.ink, 'inkfine', 0);
  pop(); pop();
  const pop_ = backOut(seg(age, 0, .35));
  if (pose === 'think') _syMark('?', x - f * s * .12, y - s * 1.5 + bob + Math.sin(t * 2) * 3, s * .2, PAL.sky, pop_, age);
  if (pose === 'aha') _syMark('!', x + f * s * .35, y - s * 1.7 + hop.dy, s * .2, PAL.ochre, pop_, age);
  if (pose === 'oops') _syMark('sweat', x - f * s * .08, y - s * 1.25 + bob, s * .16, PAL.sky, pop_, age);
  return { head: [x + f * s * .28, y - s * .96 + bob + hop.dy], top: [x + f * s * .28, y - s * 1.28 + bob + hop.dy] };
}
