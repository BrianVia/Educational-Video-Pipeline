// props.js: environments, props, labels and transitions. See docs/STYLE.md and docs/WORLD_API.md.
// Everything here is a pure function of its arguments (and T for boil). Private helpers start with an underscore.

// ---------- private helpers ----------
const _bleed = (col, op = 255) => paint(rectPts(-260, -200, W + 520, H + 400), { wash: col, washOp: op, ink: null });
const _pick = (arr, k) => arr[Math.floor(hash(k) * arr.length) % arr.length];
const _prot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
// Fixed twinkling stars: positions from hash (never move), each on its own clock and boil seed.
function _stars(t, o = {}) {
  const n = o.n ?? 60, x0 = o.x0 ?? -200, x1 = o.x1 ?? W + 200, y0 = o.y0 ?? -150, y1 = o.y1 ?? H * .55, key = o.key ?? 'st', sz = o.size ?? 1;
  for (let i = 0; i < n; i++) {
    boilSeed(key + i);
    const x = x0 + hash(i + 11) * (x1 - x0), y = y0 + hash(i + 101) * (y1 - y0), tw = .55 + .45 * Math.sin(t * (1.6 + 2 * hash(i + 300)) + i);
    paint(starPts(x, y, (2.5 + 4.5 * hash(i + 200)) * tw * sz, .35, 4), { wash: PAL.cream, washOp: Math.min(255, (o.op ?? 1) * (140 + 110 * tw)), ink: null });
  }
}
function _moon(x, y, r, o = {}) {
  boilSeed('moon ' + Math.round(x));
  glow(x, y, r * 2.8, '#FFF1C4', o.glow ?? .5);
  paint(ellPts(x, y, r, r, 26, r * .02), { wash: PAL.cream, fill: PAL.ochre, fillOp: 38, bleed: .1, tex: .4, ink: PAL.ink, sw: .7 });
  paint(ellPts(x - r * .25, y - r * .3, r * .22, r * .17, 10), { fill: mixCol(PAL.cream, PAL.ochre, .55), fillOp: 120, ink: null });
  paint(ellPts(x + r * .3, y + r * .2, r * .14, r * .12, 10), { fill: mixCol(PAL.cream, PAL.ochre, .55), fillOp: 100, ink: null });
}
// A jagged ridge from x0 to x1: peaks amp high above base, closed far below (for mountain silhouettes).
function _ridgePts(x0, x1, base, amp, n, key) {
  const p = [[x0, H + 400]]; let k = 0;
  for (let i = 0; i <= n; i++) {
    const x = lerp(x0, x1, i / n), h = amp * (.45 + .55 * hash(k++ + key.length * 37));
    p.push([x - (x1 - x0) / n * .28, base - h * .55], [x, base - h], [x + (x1 - x0) / n * .22, base - h * .6]);
  }
  p.push([x1, H + 400]); return p;
}
// A pine: one zigzag polygon (3 tiers) plus a trunk. (x, y) = trunk base, h = height.
function _pine(x, y, h, col, o = {}) {
  const w = h * (o.w ?? .42), P = [[x, y - h]];
  for (let s = 0; s < 3; s++) { const ty = y - h + h * (.3 + s * .25), tw = w * (.45 + s * .3); P.push([x + tw * .55, ty - h * .04], [x + tw * .3, ty + h * .02], [x + tw, ty + h * .08]); }
  P.push([x + w * .12, y - h * .1]); P.push([x - w * .12, y - h * .1]);
  for (let s = 2; s >= 0; s--) { const ty = y - h + h * (.3 + s * .25), tw = w * (.45 + s * .3); P.push([x - tw, ty + h * .08], [x - tw * .3, ty + h * .02], [x - tw * .55, ty - h * .04]); }
  paint(P, { wash: col, ink: o.ink === undefined ? null : o.ink, sw: o.sw ?? .7 });
  if (h > 60) paint(rectPts(x - h * .025, y - h * .12, h * .05, h * .13), { wash: mixCol(col, PAL.ink, .3), ink: null });
  if (o.snow) for (let s = 0; s < 3; s++) { const ty = y - h + h * (.3 + s * .25), tw = w * (.45 + s * .3); inkLine([[x - tw * .8, ty + h * .05], [x - tw * .3, ty], [x + tw * .3, ty], [x + tw * .8, ty + h * .05]], clamp(h / 500, .3, .6), o.snow, 'dry', .3); }
}
// Snowy hill: a lit ellipse with a soft shadow on the side away from lightX.
function _snowHill(cx, cy, rx, ry, lit, sh, lightX, key) {
  boilSeed('hill ' + key);
  paint(ellPts(cx, cy, rx, ry, 40, 2), { wash: lit, ink: null });
  const dir = lightX < cx ? 1 : -1, P = [[cx, cy + ry * .2]];
  for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 + dir * (i / 14) * Math.PI * .95; P.push([cx + Math.cos(a) * rx * .96, cy + Math.sin(a) * ry * .96]); }
  paint(P, { fill: sh, fillOp: 95, bleed: .3, tex: .5, ink: null, curv: .4 });
}
// Distant woolly mammoth silhouette, facing left, plodding: legs swing on a slow walk, the head nods.
function _mammoth(x, y, s, t, col, ph = 0) {
  boilSeed('mammoth ' + ph);
  const w = t * 1.6 + ph, bob = Math.sin(w * 2) * s * .015;
  for (const [lx, phase] of [[.42, 0], [-.32, Math.PI], [.28, Math.PI], [-.46, 0]]) {
    const sw = Math.sin(w + phase) * s * .1;
    paint(rectPts(x + lx * s + sw - s * .075, y - s * .5, s * .15, s * .5 + Math.max(0, Math.cos(w + phase)) * s * .02), { wash: col, ink: null });
  }
  const P = [];   // body with hump, head dome, hair fringe underneath
  [[.75, -.35], [.7, -.72], [.5, -1.02], [.15, -1.12], [-.25, -1.06], [-.5, -.98], [-.7, -.92], [-.8, -.75], [-.86, -.55], [-.8, -.35], [-.7, -.28], [-.5, -.33], [-.3, -.27], [-.1, -.33], [.1, -.27], [.3, -.32], [.5, -.26], [.7, -.3]]
    .forEach(([px, py]) => P.push([x + px * s, y + py * s + bob]));
  paint(P, { wash: col, ink: null, curv: .35 });
  // head dome, trunk, tusk
  paint(ellPts(x - s * .78, y - s * .86 + bob, s * .26, s * .24, 18), { wash: col, ink: null });
  const tr = [[x - s * .96, y - s * .8 + bob], [x - s * 1.06, y - s * .55 + bob], [x - s * 1.02, y - s * .3 + bob + Math.sin(w) * s * .03], [x - s * 1.12, y - s * .08 + bob + Math.sin(w) * s * .05]];
  paint(ribbon(tr, s * .13, s * .05), { wash: col, ink: null });
  inkLine([[x - s * .9, y - s * .62 + bob], [x - s * 1.12, y - s * .5 + bob], [x - s * 1.22, y - s * .68 + bob]], s * .012, mixCol(PAL.cream, col, .35), 'inkfine', .6);
  inkLine([[x + s * .74, y - s * .62 + bob], [x + s * .86, y - s * .4 + bob]], s * .01, col, 'inkfine', .3);
}
function _snowfall(t, k, key = 'snow') {
  if (!k) return;
  const n = Math.round(46 * k);
  for (let i = 0; i < n; i++) {
    const sp = 30 + 40 * hash(i + 5), y = ((hash(i + 1) * (H + 300) + t * sp) % (H + 300)) - 150, x = hash(i + 2) * (W + 300) - 150 + Math.sin(t * .8 + i) * 22, r = 2 + 3 * hash(i + 3);
    boilSeed(key + i); paint(ellPts(x, y, r, r, 8), { wash: PAL.cream, washOp: 150 + 80 * hash(i + 4), ink: null });
  }
}
function _cloudPts(x, y, w, h, key) {
  const P = [], n = 7;
  for (let i = 0; i <= n; i++) { const u = i / n, bump = Math.sin(u * Math.PI) * h * (.6 + .5 * hash(key + i)) + h * .15 * Math.sin(u * 19 + key); P.push([x - w / 2 + u * w, y - bump]); }
  P.push([x + w * .46, y + h * .12], [x, y + h * .18], [x - w * .46, y + h * .1]);
  return P;
}
function _cloud(x, y, w, h, key, o = {}) {
  boilSeed('cloud ' + key);
  paint(_cloudPts(x, y, w, h, key), { wash: o.col ?? PAL.cream, washOp: o.op ?? 235, ink: null, curv: .5 });
  paint(ellPts(x, y + h * .05, w * .42, h * .16, 18), { fill: o.sh ?? mixCol(PAL.sky, PAL.cream, .5), fillOp: 55, bleed: .3, tex: .5, ink: null });
}
function _roundTree(x, y, r, col, key) {
  boilSeed('tree ' + key);
  paint(rectPts(x - r * .12, y - r * .9, r * .24, r), { wash: mixCol(col, PAL.ink, .45), ink: null });
  paint(ellPts(x, y - r * 1.3, r, r * .9, 16, r * .06), { wash: col, ink: null });
  paint(ellPts(x - r * .25, y - r * 1.5, r * .45, r * .32, 10), { fill: mixCol(col, PAL.cream, .35), fillOp: 90, bleed: .2, ink: null });
}
function _birch(x, y, h, key, o = {}) {
  boilSeed('birch ' + key);
  const bark = mixCol(PAL.cream, PAL.snow, .5), lean = (hash(key) - .5) * .12;
  const P = [[x, y], [x + h * lean * .4, y - h * .45], [x + h * lean, y - h]];
  paint(ribbon(P, h * .06, h * .02), { wash: bark, ink: PAL.ink, sw: .5 });
  for (let i = 0; i < 6; i++) { const u = .12 + i * .13, px = lerp(x, x + h * lean, u), py = y - h * u; inkLine([[px - h * .02, py], [px + h * .012, py + 2]], .9, mixCol(PAL.ink, bark, .3), 'inkfine', 0); }
  for (let i = 0; i < 5; i++) {
    const u = .5 + i * .11, side = i % 2 ? 1 : -1, px = lerp(x, x + h * lean, u), py = y - h * u;
    inkLine([[px, py], [px + side * h * .12, py - h * .12], [px + side * h * .2, py - h * .3 + hash(key + i) * h * .1]], .7, mixCol(bark, PAL.ink, .25), 'inkfine', .5);
    inkLine([[px + side * h * .12, py - h * .12], [px + side * h * .22, py - h * .14]], .5, mixCol(bark, PAL.ink, .25), 'inkfine', .3);
  }
}
const _flick = t => { const f = onTwos(t); return 1 + .05 * Math.sin(f * 23) + .04 * Math.sin(f * 41 + 1); };

// ============================================================ environments ============================================================
// Every environment paints a full backdrop (with ~15% bleed for camera drift) and returns useful anchors.

// Cozy present-day living room at night. o: moon [x,y] (kept inside the window pane), moonR, stars, lampOn 0..1,
// window/shelf/bed/rug/picture/lamp booleans, dark 0..1 (how much night is in the wall). Stage: the rug, centre-bottom.
function homeNight(t, o = {}) {
  const FLOOR = 780, wallC = mixCol(PAL.wall, PAL.night, o.dark ?? .3), floorC = mixCol('#8A5A3B', PAL.night, .42), lampOn = o.lampOn ?? 1;
  const WIN = [520, 120, 560, 520], LAMP = [1560, 330];
  boilSeed('home wall'); _bleed(wallC);
  paint(ellPts(-60, 60, 760, 640, 24, 8), { fill: mixCol(wallC, PAL.night, .55), fillOp: 60, bleed: .3, tex: .3, border: 0, ink: null });
  paint(ellPts(W + 60, -40, 700, 560, 24, 8), { fill: mixCol(wallC, PAL.night, .55), fillOp: 55, bleed: .3, tex: .3, border: 0, ink: null });
  // ---- window: night sky, stars, the moon, mullions, frame, sill, curtains
  let moon = null;
  if (o.window !== false) {
    const [wx, wy, ww, wh] = WIN, px = wx + 22, py = wy + 22, pw = ww - 44, ph = wh - 44, mr = o.moonR ?? 48;
    boilSeed('home window');
    paint(rectPts(px, py, pw, ph), { wash: PAL.night, ink: null });
    paint(ellPts(px + pw * .42, py + ph * .45, pw * .4, ph * .33, 20, 4), { fill: PAL.indigo, fillOp: 90, bleed: .15, tex: .4, ink: null });
    _stars(t, { n: o.stars ?? 14, x0: px + 28, x1: px + pw - 28, y0: py + 24, y1: py + ph * .75, key: 'hst', size: .8 });
    // a sleeping neighbourhood beyond the glass: a tree and two roofs, one window lit
    boilSeed('home outside');
    const far = mixCol(PAL.night, PAL.ink, .35);
    paint([[px, py + ph], [px, py + ph * .78], [px + pw * .16, py + ph * .78], [px + pw * .3, py + ph * .64], [px + pw * .44, py + ph * .78], [px + pw * .5, py + ph * .78], [px + pw * .5, py + ph]], { wash: far, ink: null });
    paint([[px + pw * .62, py + ph], [px + pw * .62, py + ph * .84], [px + pw * .82, py + ph * .7], [px + pw, py + ph * .84], [px + pw, py + ph]], { wash: far, ink: null });
    paint(ellPts(px + pw * .74, py + ph * .66, pw * .1, ph * .12, 14, 2), { wash: far, ink: null }); paint(rectPts(px + pw * .73, py + ph * .74, pw * .02, ph * .12), { wash: far, ink: null });
    paint(rectPts(px + pw * .34, py + ph * .84, pw * .04, ph * .05), { wash: mixCol(PAL.amber, PAL.cream, .3), ink: null });
    const m = o.moon ?? [900, 250];
    moon = [clamp(m[0], px + mr + 6, px + pw - mr - 6), clamp(m[1], py + mr + 6, py + ph - mr - 6)];
    _moon(moon[0], moon[1], mr, { glow: .45 });
    boilSeed('home frame');
    const frameC = mixCol(PAL.cream, wallC, .3);
    paint(rectPts(wx + ww / 2 - 9, py, 18, ph), { wash: frameC, ink: PAL.ink, sw: .6 });
    paint(rectPts(px, wy + wh * .52 - 8, pw, 16), { wash: frameC, ink: PAL.ink, sw: .6 });
    for (const r of [[wx, wy, ww, 22], [wx, wy + wh - 22, ww, 22], [wx, wy, 22, wh], [wx + ww - 22, wy, 22, wh]]) paint(rectPts(...r, 1), { wash: frameC, ink: null });
    paint(rectPts(wx, wy, ww, wh, 1.5), { ink: PAL.ink, sw: 1 });
    paint(rectPts(wx - 24, wy + wh, ww + 48, 26, 1.5), { wash: mixCol(frameC, PAL.ochre, .25), ink: PAL.ink, sw: .9 });
    boilSeed('home curtains');
    const curC = mixCol(PAL.rose, PAL.night, .35);
    for (const s of [-1, 1]) {
      const cx = wx + ww / 2 + s * (ww / 2 + 10), P = [];
      for (let i = 0; i <= 6; i++) P.push([cx + s * (34 + 14 * Math.sin(i * 2.1)) , wy - 30 + i * (wh + 100) / 6]);
      P.push([cx - s * 70, wy + wh + 80], [cx - s * 40, wy + wh * .5], [cx - s * 60, wy - 30]);
      paint(P, { wash: curC, ink: PAL.ink, sw: .9, curv: .4 });
      for (let i = 0; i < 2; i++) inkLine([[cx - s * (15 + i * 26), wy + 10], [cx - s * (10 + i * 30), wy + wh * .5], [cx - s * (18 + i * 26), wy + wh + 60]], .6, mixCol(curC, PAL.ink, .4), 'inkfine', .4);
    }
    paint(rectPts(wx - 90, wy - 44, ww + 180, 28, 1.5), { wash: mixCol(curC, PAL.ink, .2), ink: PAL.ink, sw: .8 });
  }
  // ---- a small framed picture (a hill and a sun, someone's holiday)
  if (o.picture !== false) {
    boilSeed('home picture');
    paint(rectPts(1215, 240, 170, 136, 1.5), { wash: mixCol(PAL.ochre, PAL.ink, .45), ink: PAL.ink, sw: .9 });
    paint(rectPts(1231, 256, 138, 104), { wash: mixCol(PAL.sky, PAL.cream, .3), ink: null });
    paint(ellPts(1300, 372, 80, 34, 16), { wash: mixCol(PAL.sap, PAL.cream, .2), ink: null });
    paint(ellPts(1335, 285, 13, 13, 12), { wash: mixCol(PAL.ochre, PAL.cream, .3), ink: null });
    paint(rectPts(1215, 358, 170, 18, 1), { wash: mixCol(PAL.ochre, PAL.ink, .45), ink: null });
    paint(rectPts(1231, 256, 138, 104), { ink: PAL.ink, sw: .6 });
  }
  // ---- bookshelf with a plant on top
  if (o.shelf !== false) {
    boilSeed('home shelf');
    const caseC = mixCol('#8A5A3B', PAL.night, .3), bx = 110, by = 400, bw = 330, bh = FLOOR - by;
    paint(rectPts(bx, by, bw, bh, 1.5), { wash: caseC, ink: PAL.ink, sw: 1 });
    const cols = [PAL.rose, PAL.ochre, PAL.pine, PAL.dusk, PAL.cream, PAL.clay, PAL.sap];
    for (let sh = 0; sh < 3; sh++) {
      const sy = by + 20 + sh * 118, shelfY = sy + 104;
      paint(rectPts(bx + 12, sy, bw - 24, 104), { wash: mixCol(caseC, PAL.night, .5), ink: null });
      let x = bx + 20;
      for (let i = 0; i < 9 && x < bx + bw - 44; i++) {
        const k = sh * 10 + i, w = 20 + 22 * hash(k + 40), h = 68 + 32 * hash(k + 60), lean = i === 5 && sh === 1;
        push(); if (lean) { translate(x + w, shelfY); rotate(-.18); translate(-(x + w), -shelfY); }
        paint(rectPts(x, shelfY - h, w, h, 1), { wash: mixCol(_pick(cols, k + 3), PAL.night, .15), ink: PAL.ink, sw: .7 });
        inkLine([[x + 4, shelfY - h + 10], [x + w - 4, shelfY - h + 10]], .5, mixCol(PAL.cream, PAL.ink, .2), 'inkfine', 0);
        pop(); x += w + 3;
      }
      paint(rectPts(bx + 6, shelfY, bw - 12, 12, 1), { wash: caseC, ink: PAL.ink, sw: .7 });
    }
    paint(rectPts(bx + 6, by, bw - 12, 14, 1), { wash: caseC, ink: PAL.ink, sw: .7 });
    // plant
    paint([[bx + 232, by - 4], [bx + 288, by - 4], [bx + 282, by - 60], [bx + 238, by - 60]], { wash: mixCol(PAL.clay, PAL.night, .2), ink: PAL.ink, sw: .8 });
    for (const [dx, dy, r] of [[-30, -100, 24], [4, -125, 28], [40, -104, 22]]) paint(ellPts(bx + 260 + dx, by + dy, r, r * 1.35, 12, 1, .3 * Math.sign(dx)), { wash: mixCol(PAL.sap, PAL.night, .25), ink: PAL.ink, sw: .7 });
  }
  // ---- floor, baseboard, rug
  boilSeed('home floor');
  paint(rectPts(-260, FLOOR, W + 520, H - FLOOR + 300, 3), { wash: floorC, ink: null });
  for (let i = 0; i < 5; i++) inkLine([[-200, FLOOR + 46 + i * 68], [W / 2, FLOOR + 50 + i * 68], [W + 200, FLOOR + 44 + i * 68]], .6, mixCol(floorC, PAL.ink, .35), 'inkfine', .2);
  paint(rectPts(-260, FLOOR - 26, W + 520, 28, 2), { wash: mixCol(PAL.cream, wallC, .5), ink: PAL.ink, sw: .7 });
  if (o.rug !== false) {
    boilSeed('home rug');
    paint(ellPts(960, 940, 600, 150, 40, 3), { wash: PAL.rose, ink: PAL.ink, sw: .9 });
    paint(ellPts(960, 940, 500, 118, 36, 3), { wash: mixCol(PAL.rose, PAL.cream, .4), ink: null });
    paint(ellPts(960, 940, 400, 88, 32, 3), { wash: PAL.rose, ink: null });
    paint(ellPts(960, 950, 560, 130, 30, 6), { fill: mixCol(PAL.rose, PAL.ink, .4), fillOp: 40, bleed: .3, tex: .5, ink: null });
  }
  // ---- lamp light (additive, before the lamp and anything in front of it)
  if (o.lamp !== false && lampOn > 0) {
    glow(LAMP[0], LAMP[1] + 20, 560 * lampOn, PAL.glowC, .95);
    glow(LAMP[0] - 80, 820, 420 * lampOn, PAL.glowC, .55);
  }
  if (o.lamp !== false) {
    boilSeed('home lamp');
    const [lx, ly] = LAMP;
    paint(ellPts(lx, FLOOR - 6, 62, 16, 18), { wash: mixCol(PAL.ochre, PAL.ink, .6), ink: PAL.ink, sw: .8 });
    paint(rectPts(lx - 6, ly + 30, 12, FLOOR - ly - 36), { wash: mixCol(PAL.ochre, PAL.ink, .55), ink: PAL.ink, sw: .7 });
    paint([[lx - 62, ly - 80], [lx + 62, ly - 80], [lx + 118, ly + 40], [lx - 118, ly + 40]], { wash: mixCol(PAL.ochre, PAL.cream, .5), ink: PAL.ink, sw: 1 });
    paint([[lx - 100, ly + 24], [lx + 100, ly + 24], [lx + 112, ly + 40], [lx - 112, ly + 40]], { fill: PAL.ochre, fillOp: 110 * lampOn, bleed: .15, ink: null });
  }
  // ---- Biscuit's bed: a big squashy cushion
  if (o.bed !== false) {
    boilSeed('home bed');
    const bc = mixCol(PAL.dusk, PAL.cream, .5);
    paint(ellPts(1520, 850, 200, 82, 30, 3), { wash: bc, ink: PAL.ink, sw: 1 });
    paint(ellPts(1520, 860, 150, 48, 26, 3), { wash: mixCol(PAL.cream, PAL.dusk, .22), ink: PAL.ink, sw: .7 });
    paint(ellPts(1520, 892, 190, 30, 20, 4), { fill: mixCol(bc, PAL.ink, .5), fillOp: 60, bleed: .25, ink: null });
    for (const [a, b] of [[-150, -40], [150, -40]]) inkLine([[1520 + a, 850 + b + 60], [1520 + a * 1.05, 850 + b + 74]], .6, mixCol(bc, PAL.ink, .4), 'inkfine', 0);
  }
  return { floor: FLOOR, stage: [960, 950], window: WIN, moon, lamp: LAMP, bed: [1520, 866], rug: [960, 940] };
}
// A soft shadow on the wall behind a character: pass the outline points (world coords). o: op, col, bleed.
function homeWallShadow(pts, o = {}) {
  boilSeed('wallshadow ' + (o.key ?? 0));
  paint(pts, { fill: o.col ?? mixCol(PAL.wall, PAL.ink, .6), fillOp: o.op ?? 70, bleed: o.bleed ?? .3, tex: .5, ink: null, curv: o.curv ?? .5 });
}

// Ice Age valley, winter night. o: moon [x,y] or null (default [1520, 200]), moonR, lightX, stars, mammoths (bool, or
// {x, speed}), aurora, snowfall 0..1, framing (foreground pines), pines. Returns { groundY(x), stage }.
function iceAgeValley(t, o = {}) {
  const moon = o.moon === undefined ? [1520, 200] : o.moon, lightX = o.lightX ?? (moon ? moon[0] : 1400);
  boilSeed('ice sky'); _bleed(PAL.night);
  paint(ellPts(W * .3, -120, W * .75, H * .6, 30, 10), { fill: PAL.indigo, fillOp: 80, bleed: .15, tex: .2, border: 0, ink: null });
  paint(ellPts(W * .55, 690, W * .95, 190, 30, 10), { fill: PAL.dusk, fillOp: 70, bleed: .2, tex: .2, border: 0, ink: null });
  _stars(t, { n: o.stars ?? 70, y1: 560, key: 'ice' });
  if (o.aurora) {
    for (let i = 0; i < 3; i++) {
      boilSeed('aurora ' + i);
      const P = []; for (let k = 0; k <= 8; k++) { const u = k / 8; P.push([-100 + u * (W + 200) + i * 90, 150 + i * 60 + Math.sin(u * 5 + t * .5 + i) * 60]); }
      paint(ribbon(P, 30, 110 + 30 * Math.sin(t * .4 + i)), { fill: mixCol(PAL.sap, PAL.sky, .55), fillOp: 45, bleed: .45, tex: .3, ink: null });
    }
  }
  if (moon) _moon(moon[0], moon[1], o.moonR ?? 54, { glow: .5 });
  // mountains: two ridges, farther = paler and bluer
  boilSeed('ice mtn a'); paint(_ridgePts(-300, W + 300, 600, 170, 7, 'mtnA'), { wash: mixCol(PAL.dusk, PAL.snowSh, .55), ink: null });
  boilSeed('ice mtn b'); paint(_ridgePts(-300, W + 300, 650, 110, 5, 'ridgeB'), { wash: mixCol(PAL.dusk, PAL.snowSh, .3), fill: PAL.indigo, fillOp: 45, bleed: .2, tex: .5, ink: null });
  // far hills with tiny pines, then the mammoths on their ridge
  const litF = mixCol(PAL.snow, PAL.dusk, .5), shF = mixCol(PAL.snowSh, PAL.indigo, .5);
  _snowHill(260, 780, 760, 120, litF, shF, lightX, 'f1'); _snowHill(1120, 760, 820, 130, litF, shF, lightX, 'f2'); _snowHill(1800, 790, 640, 110, litF, shF, lightX, 'f3');
  boilSeed('ice pines far');
  for (let i = 0; i < (o.pines ?? 1) * 14; i++) { const x = hash(i + 500) * (W + 300) - 150, cx = x < 700 ? 260 : x < 1500 ? 1120 : 1800, cy = x < 700 ? 780 : x < 1500 ? 760 : 790, rx = x < 700 ? 760 : x < 1500 ? 820 : 640, ry = x < 700 ? 120 : x < 1500 ? 130 : 110; const y = cy - ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)) + 6; _pine(x, y, 34 + 30 * hash(i + 520), mixCol(PAL.pine, PAL.night, .55)); }
  if (o.mammoths) {
    const m = typeof o.mammoths === 'object' ? o.mammoths : {}, mx = (m.x ?? 1250) - t * (m.speed ?? 11), col = mixCol(PAL.indigo, PAL.ink, .45);
    _mammoth(mx, 690, 78, t, col, 0); _mammoth(mx + 190, 700, 66, t, col, 2.1); _mammoth(mx + 330, 686, 52, t, col, 4.2);
  }
  // mid hills and pines
  const litM = mixCol(PAL.snow, PAL.dusk, .32), shM = mixCol(PAL.snowSh, PAL.indigo, .3);
  _snowHill(180, 870, 780, 140, litM, shM, lightX, 'm1'); _snowHill(1560, 880, 940, 150, litM, shM, lightX, 'm2');
  boilSeed('ice pines mid');
  for (let i = 0; i < (o.pines ?? 1) * 9; i++) { const x = hash(i + 600) * (W + 200) - 100, left = x < 900, cx = left ? 180 : 1560, cy = left ? 870 : 880, rx = left ? 780 : 940, ry = left ? 140 : 150; const y = cy - ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)) + 8; _pine(x, y, 70 + 80 * hash(i + 620), mixCol(PAL.pine, PAL.night, .4), { snow: mixCol(PAL.snow, PAL.dusk, .45) }); }
  // the near plain: the stage
  const G = [960, 1420, 1800, 590], groundY = x => G[1] - G[3] * Math.sqrt(Math.max(0, 1 - ((x - G[0]) / G[2]) ** 2));
  boilSeed('ice ground');
  paint(ellPts(G[0], G[1], G[2], G[3], 48, 2), { wash: mixCol(PAL.snow, PAL.dusk, .18), ink: null });
  paint(ellPts(lightX < 960 ? 1500 : 420, 1010, 800, 150, 24, 8), { fill: mixCol(PAL.snowSh, PAL.indigo, .25), fillOp: 45, bleed: .2, tex: .2, border: 0, ink: null });
  for (let i = 0; i < 4; i++) paint(ellPts(300 + i * 450 + hash(i) * 200, 900 + hash(i + 3) * 140, 160 + 80 * hash(i + 7), 12, 14, 3), { fill: mixCol(PAL.snowSh, PAL.indigo, .2), fillOp: 60, bleed: .35, ink: null });
  if (o.framing !== false) {
    boilSeed('ice framing');
    const c = mixCol(PAL.pine, PAL.night, .3), sn = mixCol(PAL.snow, PAL.dusk, .3);
    _pine(100, 1060, 470, c, { snow: sn, w: .5 }); _pine(-40, 1120, 380, c, { snow: sn, w: .5 });
    _pine(1830, 1090, 420, c, { snow: sn, w: .5 }); _pine(1960, 1120, 330, c, { snow: sn, w: .5 });
  }
  _snowfall(t, o.snowfall ?? .35, 'icesnow');
  return { groundY, stage: [960, 920], moon, lightX };
}

// ---------- camp pieces (place them in the valley; paint firelightRing on the snow first, then tents, people, then campfire)
// Warm pool of light on the snow around the fire. r = how far the amber reaches (the distance a wolf dares come).
function firelightRing(x, y, r, t) {
  boilSeed('firering'); const f = _flick(t);
  glow(x, y, r * 1.15 * f, PAL.glowC, .35);
  paint(ellPts(x, y, r * f, r * .36 * f, 32, 6), { fill: PAL.amber, fillOp: 75, bleed: .35, tex: .5, ink: null });
  paint(ellPts(x, y, r * .5 * f, r * .18 * f, 24, 4), { fill: PAL.glowC, fillOp: 60, bleed: .3, ink: null });
  return r;
}
function _flamePts(x, y, w, h, seed, lean) {
  const P = [[x - w * .5, y]], n = 4;
  for (let i = 1; i <= n; i++) { const u = i / (n + 1), ww = w * .5 * (1 - u * u) * (1 + .35 * (hash(seed + i) - .5)); P.push([x - ww + lean * h * u * u, y - h * u * .92]); }
  P.push([x + lean * h * .9, y - h * (1 + .12 * hash(seed + 9))]);
  for (let i = n; i >= 1; i--) { const u = i / (n + 1), ww = w * .5 * (1 - u * u) * (1 + .35 * (hash(seed + i + 20) - .5)); P.push([x + ww + lean * h * u * u, y - h * u * .92]); }
  P.push([x + w * .5, y]); return P;
}
// A campfire: stone ring, crossed logs, flat flames flickering on twos, embers, rising sparks and its own glow. s = flame height.
function campfire(x, y, s, t) {
  const ft = onTwos(t), fs = Math.floor(ft * 12), f = _flick(t), lean = .12 * Math.sin(ft * 5.1) + .06 * Math.sin(ft * 13);
  boilSeed('campfire');
  glow(x, y - s * .45, s * 2.4 * f, PAL.glowC, .95); glow(x, y - s * .3, s * 1.0 * f, '#FFE6A8', .6);
  const stone = mixCol(PAL.snowSh, PAL.ink, .55);
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .4, r = s * .55; paint(ellPts(x + Math.cos(a) * r, y + Math.sin(a) * r * .36, s * .1 + s * .04 * hash(i), s * .07, 10, 1), { wash: mixCol(stone, PAL.amber, .25 * (1 - Math.abs(Math.sin(a)) * .5)), ink: PAL.ink, sw: .6 }); }
  const log = mixCol('#5A3A28', PAL.amber, .15);
  for (const [a, dx] of [[.35, -s * .1], [-.4, s * .08]]) { push(); translate(x + dx, y - s * .08); rotate(a); paint(rrPts(-s * .38, -s * .06, s * .76, s * .12, s * .05, 1), { wash: log, ink: PAL.ink, sw: .8 }); pop(); }
  paint(_flamePts(x, y - s * .06, s * .8, s, fs, lean), { wash: PAL.flame, ink: PAL.ink, sw: .6, curv: .35 });
  paint(_flamePts(x + s * .02, y - s * .05, s * .52, s * .68, fs + 40, lean * 1.2), { wash: PAL.amber, ink: null, curv: .35 });
  paint(_flamePts(x + s * .03, y - s * .04, s * .28, s * .38, fs + 80, lean * 1.4), { wash: mixCol(PAL.cream, PAL.glowC, .4), ink: null, curv: .35 });
  for (let i = 0; i < 5; i++) paint(ellPts(x + (hash(i + 3) - .5) * s * .6, y - s * .02 - hash(i + 7) * s * .05, s * .025, s * .02, 8), { wash: mixCol(PAL.amber, PAL.cream, .5 + .5 * Math.sin(ft * 9 + i * 2)), ink: null });
  for (let i = 0; i < 8; i++) {
    const sp = .5 + .5 * hash(i + 30), k = frac(t * sp + hash(i + 40)), sx = x + (hash(i + 50) - .5) * s * .5 + Math.sin(k * 9 + i) * s * .12, sy = y - s * .5 - k * s * 2.3;
    paint(ellPts(sx, sy, (3 - 2 * k) * s / 100 + 1, (3 - 2 * k) * s / 100 + 1, 6), { wash: k < .5 ? PAL.glowC : PAL.amber, washOp: 255 * (1 - k * k), ink: null });
  }
}
// Conical hide-and-pole tent. (x, y) = ground centre, s = height. o: fireX (the side facing it is warm-lit), lit 0..1, door.
function hideTent(x, y, s, o = {}) {
  boilSeed('tent ' + Math.round(x));
  const dir = o.fireX == null ? 0 : Math.sign(o.fireX - x), lit = o.lit ?? (dir ? 1 : 0);
  const hide = mixCol('#7A5237', PAL.night, .45), litC = mixCol(mixCol('#8A5A3B', PAL.amber, .45), hide, 1 - lit);
  const hw = s * .62, bl = [x - hw, y + s * .03], br = [x + hw, y + s * .03], apex = [x, y - s];
  paint([bl, [x - hw * .55, y - s * .48], apex, [x + hw * .55, y - s * .48], br, [x, y + s * .06]], { wash: hide, ink: PAL.ink, sw: 1, curv: .25 });
  if (dir) paint([apex, [x + dir * hw * .55, y - s * .48], [x + dir * hw, y + s * .03], [x + dir * hw * .15, y + s * .05]], { wash: litC, ink: null, curv: .2 });
  for (const u of [.32, .68]) inkLine([[lerp(apex[0], bl[0], u) + hw * .1, lerp(apex[1], bl[1], u)], [x + (u - .5) * hw * 1.2, y + s * .04]], .5, mixCol(hide, PAL.ink, .4), 'inkfine', .2);
  paint([[x + hw * .1, y - s * .55], [x + hw * .38, y - s * .48], [x + hw * .48, y - s * .2], [x + hw * .2, y - s * .18]], { wash: mixCol(hide, PAL.amber, .18 * lit + .06), ink: mixCol(hide, PAL.ink, .5), sw: .5, curv: .3 });
  if (o.door !== false) { const d = dir || 1; paint([[x + d * hw * .28, y + s * .04], [x + d * hw * .16, y - s * .34], [x + d * hw * .05, y - s * .32], [x + d * hw * .02, y + s * .04]], { wash: mixCol(PAL.ink, PAL.amber, .35 * lit), ink: PAL.ink, sw: .6, curv: .2 }); }
  for (const a of [-.5, -.15, .25, .55]) inkLine([[x, y - s * .9], [x + Math.sin(a) * s * .26, y - s * 1.2 - Math.cos(a) * s * .08]], s * .012, mixCol('#5A3A28', PAL.ink, .3), 'ink', 0);
  return { top: apex, base: [x, y] };
}
// A cartoon bone (shaft with two knobbed ends). s = length, rot = radians. o.meat 0..1 adds a chunk of meat.
function bone(x, y, s, rot = 0, o = {}) {
  boilSeed('bone ' + Math.round(x + y));
  push(); translate(x, y); rotate(rot); const u = s / 124;
  const P = [[-42, -8], [-52, -20], [-62, -16], [-63, -4], [-57, 0], [-63, 4], [-62, 16], [-52, 20], [-42, 8], [0, 6], [42, 8], [52, 20], [62, 16], [63, 4], [57, 0], [63, -4], [62, -16], [52, -20], [42, -8], [0, -6]].map(([a, b]) => [a * u, b * u]);
  paint(P, { wash: o.col ?? mixCol(PAL.cream, PAL.snowSh, .12), ink: PAL.ink, sw: o.sw ?? clamp(s / 120, .5, 1.2), curv: .45 });
  if (o.meat) { paint(ellPts(10 * u, 0, 36 * u * o.meat, 19 * u, 16, u * 1.5, .1), { wash: mixCol(PAL.clay, PAL.rose, .35), ink: PAL.ink, sw: o.sw ?? clamp(s / 120, .5, 1.2), curv: .3 }); paint(ellPts(2 * u, -6 * u, 12 * u * o.meat, 5 * u, 10), { wash: mixCol(PAL.clay, PAL.cream, .5), ink: null }); }
  pop();
}
// Leftover bones and scraps at the edge of camp. s = width.
function scrapPile(x, y, s) {
  boilSeed('scraps ' + Math.round(x));
  const dark = mixCol('#6B4A36', PAL.night, .5);
  paint(ellPts(x, y - s * .06, s * .5, s * .16, 22, s * .02), { wash: dark, ink: PAL.ink, sw: .9 });
  paint(ellPts(x - s * .12, y - s * .14, s * .24, s * .1, 14, s * .015), { wash: mixCol(dark, PAL.amber, .18), ink: PAL.ink, sw: .7 });
  for (const [dx, dy, w] of [[.25, -.12, .16], [-.3, -.05, .13]]) paint([[x + (dx - w / 2) * s, y + dy * s], [x + (dx + w / 2) * s, y + (dy - .04) * s], [x + (dx + w * .3) * s, y + (dy + .07) * s], [x + (dx - w * .4) * s, y + (dy + .05) * s]], { wash: mixCol('#8A5A3B', PAL.night, .35), ink: PAL.ink, sw: .6, curv: .3 });
  bone(x - s * .18, y - s * .22, s * .34, -.25, { meat: .8 }); bone(x + s * .2, y - s * .1, s * .28, .5, { meat: .5 }); bone(x + s * .02, y - s * .02, s * .24, -.05);
  for (let i = 0; i < 5; i++) paint(ellPts(x + (hash(i + 9) - .5) * s * .9, y + (hash(i + 19) - .3) * s * .1, s * .02, s * .015, 8), { wash: mixCol(dark, PAL.cream, .25), ink: null });
}

// 1959 fox farm in the Siberian snow, overcast day. o: pens, snowfall 0..1, shed, lit (the shed window), birches, fence.
function foxFarm(t, o = {}) {
  const wood = mixCol('#8A5A3B', PAL.snowSh, .35), woodDk = mixCol(wood, PAL.ink, .35);
  boilSeed('farm sky'); _bleed(mixCol(PAL.snow, PAL.dusk, .16));
  for (let i = 0; i < 3; i++) paint(ellPts(300 + i * 700 + Math.sin(t * .1 + i) * 8, 120 + i * 70, 640, 130, 22, 10), { fill: mixCol(PAL.snow, PAL.cream, .45), fillOp: 90, bleed: .45, tex: .4, ink: null });
  paint(ellPts(1200, 330, 900, 90, 22, 10), { fill: PAL.snowSh, fillOp: 45, bleed: .45, tex: .4, ink: null });
  // distant birch woods
  boilSeed('farm woods');
  const wp = []; for (let i = 0; i <= 20; i++) wp.push([-200 + i * (W + 400) / 20, 520 + 40 * hash(i + 77)]); wp.push([W + 200, 620], [-200, 620]);
  paint(wp, { fill: mixCol(PAL.snowSh, PAL.cream, .4), fillOp: 150, bleed: .3, tex: .5, ink: null, curv: .3 });
  for (let i = 0; i < 34; i++) { const x = -100 + hash(i + 300) * (W + 200), h = 60 + 70 * hash(i + 310); inkLine([[x, 612], [x + 3, 612 - h]], .8, mixCol(PAL.cream, PAL.snowSh, .35), 'inkfine', 0); if (i % 3 === 0) inkLine([[x - 3, 612 - h * .4], [x + 5, 612 - h * .42]], .6, mixCol(PAL.ink, PAL.snowSh, .5), 'inkfine', 0); }
  // snow ground
  boilSeed('farm ground');
  paint(rectPts(-260, 600, W + 520, H, 2), { wash: PAL.snow, ink: null });
  for (let i = 0; i < 5; i++) paint(ellPts(200 + i * 400 + hash(i) * 150, 700 + hash(i + 3) * 300, 220 + 120 * hash(i + 6), 16 + 10 * hash(i + 9), 16, 4), { fill: PAL.snowSh, fillOp: 60, bleed: .4, ink: null });
  paint(ellPts(960, 1120, 1300, 200, 26, 8), { fill: PAL.snowSh, fillOp: 50, bleed: .45, tex: .4, ink: null });
  // back fence
  if (o.fence !== false) {
    boilSeed('farm fence');
    for (const yy of [656, 676]) inkLine([[-200, yy], [W / 2, yy + 3], [W + 200, yy]], 1.4, wood, 'ink', .2);
    for (let x = -100; x < W + 200; x += 150) { paint(rectPts(x - 7, 628, 14, 60, 1), { wash: wood, ink: PAL.ink, sw: .6 }); paint(ellPts(x, 627, 9, 4, 8), { wash: PAL.snow, ink: null }); }
  }
  // shed with a lit window and a wisp of smoke
  if (o.shed !== false) {
    boilSeed('farm shed');
    const sx = 130, sy = 330, sw = 470, sh = 320;
    paint(rectPts(sx, sy + 60, sw, sh - 60, 2), { wash: wood, ink: PAL.ink, sw: 1 });
    for (let i = 1; i < 7; i++) inkLine([[sx + 6, sy + 60 + i * 37], [sx + sw - 6, sy + 62 + i * 37]], .5, woodDk, 'inkfine', 0);
    paint([[sx - 30, sy + 64], [sx + sw / 2, sy - 40], [sx + sw + 30, sy + 64]], { wash: woodDk, ink: PAL.ink, sw: 1 });
    paint([[sx - 36, sy + 52], [sx + sw / 2, sy - 62], [sx + sw + 36, sy + 52], [sx + sw + 10, sy + 40], [sx + sw / 2, sy - 30], [sx - 10, sy + 40]], { wash: PAL.snow, ink: PAL.ink, sw: .9, curv: .2 });
    paint(rectPts(sx + sw - 120, sy - 40, 34, 60, 1), { wash: woodDk, ink: PAL.ink, sw: .8 });
    paint(rectPts(sx + 300, sy + 140, 110, 170, 1.5), { wash: mixCol(woodDk, PAL.ink, .5), ink: PAL.ink, sw: .9 });
    if (o.lit !== false) { paint(rectPts(sx + 70, sy + 130, 120, 100, 1), { wash: mixCol(PAL.amber, PAL.cream, .45), ink: PAL.ink, sw: .9 }); glow(sx + 130, sy + 180, 150, PAL.glowC, .5); }
    else paint(rectPts(sx + 70, sy + 130, 120, 100, 1), { wash: mixCol(PAL.dusk, PAL.ink, .4), ink: PAL.ink, sw: .9 });
    inkLine([[sx + 130, sy + 132], [sx + 130, sy + 228]], .8, PAL.ink, 'inkfine', 0); inkLine([[sx + 72, sy + 180], [sx + 188, sy + 180]], .8, PAL.ink, 'inkfine', 0);
    for (let i = 0; i < 3; i++) { const k = frac(t * .12 + i * .33), px = sx + sw - 103 + k * 60 + Math.sin(k * 6) * 14, py = sy - 60 - k * 150, r = 14 + k * 30; paint(ellPts(px, py, r, r * .7, 12, 2), { fill: mixCol(PAL.snowSh, PAL.cream, .5), fillOp: 90 * (1 - k), bleed: .4, ink: null }); }
  }
  // pens: raised boxes with wire fronts; back row paler and smaller
  const pen = (x, y, w, h, far, key) => {
    boilSeed('pen ' + key);
    const wc = far ? mixCol(wood, PAL.snow, .25) : wood, dk = far ? mixCol(woodDk, PAL.snow, .2) : woodDk, legs = h * .32;
    for (const lx of [x + w * .08, x + w * .88]) paint(rectPts(lx, y - legs, w * .05, legs, 1), { wash: dk, ink: PAL.ink, sw: .6 });
    paint(rectPts(x, y - legs - h, w, h, 1.5), { wash: wc, ink: PAL.ink, sw: .9 });
    paint(rectPts(x + w * .05, y - legs - h * .9, w * .58, h * .8, 1), { wash: mixCol(PAL.ink, wc, .4), ink: PAL.ink, sw: .6 });
    paint(rectPts(x + w * .05, y - legs - h * .9, w * .58, h * .8), { hatch: { d: h * .11, a: 0, o: { rand: .02 }, b: 'inkfine', c: mixCol(PAL.snowSh, PAL.cream, .4), w: .5 }, ink: null });
    paint(rectPts(x + w * .05, y - legs - h * .9, w * .58, h * .8), { hatch: { d: h * .11, a: 90, o: { rand: .02 }, b: 'inkfine', c: mixCol(PAL.snowSh, PAL.cream, .4), w: .5 }, ink: null });
    paint(rectPts(x + w * .68, y - legs - h * .85, w * .26, h * .7, 1), { wash: dk, ink: PAL.ink, sw: .6 });
    paint(rectPts(x - w * .04, y - legs - h - h * .16, w * 1.08, h * .18, 1.5), { wash: PAL.snow, ink: PAL.ink, sw: .8 });
  };
  const nBack = o.pens ?? 5;
  for (let i = 0; i < nBack; i++) pen(700 + i * 250, 700, 180, 110, true, 'b' + i);
  boilSeed('farm path');   // footprints from the shed door to the pens
  for (let i = 0; i < 16; i++) { const u = i / 16, px = lerp(470, 1180, u) + Math.sin(u * 7) * 20, py = lerp(700, 860, u * u); paint(ellPts(px + (i % 2 ? 9 : -9), py, 7, 4, 8), { wash: PAL.snowSh, ink: null }); }
  for (let i = 0; i < Math.min(3, nBack); i++) pen(1140 + i * 270, 840, 230, 150, false, 'f' + i);
  if (o.birches !== false) { _birch(1540, 640, 420, 1); _birch(1700, 650, 470, 2); _birch(1860, 645, 390, 3); _birch(60, 640, 400, 4); }
  _snowfall(t, o.snowfall ?? .25, 'farmsnow');
  return { ground: 900, stage: [760, 960] };
}

// Bright day meadow with rolling hills and room for a long lineup. o: sun [x,y], clouds, flowers, trees, wind.
function meadowDay(t, o = {}) {
  boilSeed('meadow sky'); _bleed(PAL.sky);
  paint(ellPts(W * .5, -260, W * 1.1, 560, 30, 10), { fill: mixCol(PAL.sky, PAL.dusk, .35), fillOp: 70, bleed: .12, tex: .2, border: 0, ink: null });
  paint(ellPts(W * .5, 720, W * 1.1, 150, 26, 10), { fill: PAL.cream, fillOp: 60, bleed: .15, tex: .2, border: 0, ink: null });
  const sun = o.sun ?? [1560, 170];
  boilSeed('meadow sun');
  paint(ellPts(sun[0], sun[1], 200, 200, 24, 8), { fill: PAL.cream, fillOp: 90, bleed: .18, tex: .2, border: 0, ink: null });
  paint(ellPts(sun[0], sun[1], 68, 68, 24, 1.5), { wash: mixCol(PAL.cream, PAL.ochre, .3), ink: mixCol(PAL.ochre, PAL.cream, .3), sw: .8 });
  const nc = o.clouds ?? 4;
  for (let i = 0; i < nc; i++) _cloud(200 + i * 520 + hash(i) * 150 + t * (5 + 4 * hash(i + 2)), 150 + hash(i + 1) * 200, 300 + 120 * hash(i + 3), 70 + 30 * hash(i + 4), i);
  // hills, far to near
  const far = mixCol(PAL.sap, PAL.sky, .55), mid = mixCol(PAL.sap, PAL.sky, .28);
  boilSeed('meadow far');
  paint(ellPts(420, 780, 920, 180, 40, 2), { wash: far, ink: null }); paint(ellPts(1520, 800, 1040, 200, 40, 2), { wash: far, ink: null });
  paint(ellPts(420, 760, 700, 90, 24, 8), { fill: mixCol(far, PAL.cream, .3), fillOp: 80, bleed: .3, ink: null });
  const nt = o.trees ?? 6;
  for (let i = 0; i < nt; i++) { const x = 120 + hash(i + 40) * 1700, cx = x < 900 ? 420 : 1520, cy = x < 900 ? 780 : 800, rx = x < 900 ? 920 : 1040, ry = x < 900 ? 180 : 200; _roundTree(x, cy - ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)) + 6, 14 + 12 * hash(i + 41), mixCol(PAL.sap, PAL.pine, .5), 'f' + i); }
  boilSeed('meadow mid');
  paint(ellPts(200, 900, 900, 210, 40, 2), { wash: mid, ink: null }); paint(ellPts(1500, 890, 1150, 220, 40, 2), { wash: mid, ink: null });
  paint(ellPts(1500, 880, 800, 90, 24, 8), { fill: mixCol(mid, PAL.cream, .3), fillOp: 70, bleed: .3, ink: null });
  _roundTree(300, 900 - 210 * Math.sqrt(1 - ((300 - 200) / 900) ** 2) + 10, 36, mixCol(PAL.sap, PAL.pine, .35), 'm1');
  _roundTree(1750, 890 - 220 * Math.sqrt(1 - ((1750 - 1500) / 1150) ** 2) + 10, 42, mixCol(PAL.sap, PAL.pine, .35), 'm2');
  _roundTree(1640, 890 - 220 * Math.sqrt(1 - ((1640 - 1500) / 1150) ** 2) + 10, 30, mixCol(PAL.sap, PAL.pine, .45), 'm3');
  // near ground: flat enough for a lineup
  const G = [960, 1520, 2000, 660], groundY = x => G[1] - G[3] * Math.sqrt(Math.max(0, 1 - ((x - G[0]) / G[2]) ** 2));
  boilSeed('meadow near');
  paint(ellPts(G[0], G[1], G[2], G[3], 48, 2), { wash: PAL.sap, ink: null });
  paint(ellPts(960, 896, 1100, 46, 26, 6), { fill: mixCol(PAL.sap, PAL.cream, .4), fillOp: 80, bleed: .12, tex: .3, ink: null });
  paint(ellPts(960, 1140, 1400, 150, 26, 8), { fill: mixCol(PAL.sap, PAL.pine, .5), fillOp: 60, bleed: .2, tex: .3, ink: null });
  const wind = o.wind ?? 1;
  for (let i = 0; i < 16; i++) { const x = -60 + hash(i + 70) * (W + 120), y = groundY(x) + 6, sw = wob(t, .45, hash(i) * 3) * 6 * wind; for (const k of [-1, 0, 1]) inkLine([[x + k * 7, y], [x + k * 10 + sw, y - 24 - 10 * hash(i + k + 3)]], .7, mixCol(PAL.sap, PAL.cream, .4), 'inkfine', .4); }
  const nf = o.flowers ?? 22;
  for (let i = 0; i < nf; i++) {
    const x = 40 + hash(i + 90) * (W - 80), y = 930 + hash(i + 91) * 120, c = _pick([PAL.rose, PAL.cream, PAL.ochre, mixCol(PAL.rose, PAL.cream, .5)], i + 92), sway = wob(t, .5, hash(i + 93) * 4) * 3 * wind;
    inkLine([[x, y], [x + sway, y - 22]], .7, mixCol(PAL.sap, PAL.pine, .4), 'inkfine', .3);
    paint(ellPts(x + sway, y - 26, 7, 7, 10, .5), { wash: c, ink: null }); paint(ellPts(x + sway, y - 26, 2.5, 2.5, 6), { wash: PAL.ochre, ink: null });
  }
  return { groundY, ground: 940, stage: [960, 960] };
}

// Daylight snowy plain for the sled. o: sun [x,y], tracks, wisps.
function sledSnow(t, o = {}) {
  boilSeed('sled sky'); _bleed(mixCol(PAL.sky, PAL.snow, .45));
  paint(ellPts(W * .5, -220, W * 1.1, 540, 30, 10), { fill: PAL.sky, fillOp: 80, bleed: .12, tex: .2, border: 0, ink: null });
  paint(ellPts(W * .5, 570, W * 1.1, 130, 26, 10), { fill: PAL.snow, fillOp: 110, bleed: .15, tex: .2, border: 0, ink: null });
  const sun = o.sun ?? [380, 250];
  paint(ellPts(sun[0], sun[1], 170, 170, 24, 8), { fill: PAL.cream, fillOp: 100, bleed: .18, tex: .2, border: 0, ink: null });
  paint(ellPts(sun[0], sun[1], 56, 56, 24, 1.5), { wash: mixCol(PAL.cream, PAL.ochre, .15), ink: null });
  boilSeed('sled mtn'); paint(_ridgePts(-300, W + 300, 610, 200, 8, 'sledA'), { wash: mixCol(PAL.dusk, PAL.snow, .5), ink: null });
  const rp = _ridgePts(-300, W + 300, 610, 200, 8, 'sledA');
  for (let i = 2; i < rp.length - 1; i += 3) paint([[rp[i][0] - 34, rp[i][1] + 30], rp[i], [rp[i][0] + 30, rp[i][1] + 28], [rp[i][0], rp[i][1] + 40]], { wash: PAL.snow, ink: null });
  boilSeed('sled treeline');
  for (let i = 0; i < 22; i++) _pine(-100 + hash(i + 700) * (W + 200), 612, 18 + 26 * hash(i + 710), mixCol(PAL.pine, PAL.dusk, .5));
  boilSeed('sled plain');
  paint(rectPts(-260, 600, W + 520, H, 2), { wash: PAL.snow, ink: null });
  for (let i = 0; i < 6; i++) paint(ellPts(hash(i + 20) * (W + 400) - 200, 660 + hash(i + 21) * 400, 200 + 200 * hash(i + 22), 10 + 12 * hash(i + 23), 16, 4), { fill: PAL.snowSh, fillOp: 70, bleed: .45, ink: null });
  paint(ellPts(960, 1180, 1500, 240, 26, 8), { fill: PAL.snowSh, fillOp: 60, bleed: .45, tex: .4, ink: null });
  if (o.tracks !== false) for (const d of [0, 26]) inkLine([[W + 200, 760 + d], [1500, 790 + d], [1100, 850 + d], [700, 880 + d], [200, 950 + d], [-200, 960 + d]], 1.3, PAL.snowSh, 'ink', .5);
  if (o.wisps !== false) for (let i = 0; i < 3; i++) {
    boilSeed('wisp ' + i);
    const x0 = ((hash(i + 60) * 2400 - t * (120 + 40 * i)) % 2600 + 2600) % 2600 - 400, y0 = 700 + i * 110 + hash(i + 61) * 80, P = [];
    for (let k = 0; k <= 6; k++) P.push([x0 + k * 70, y0 + Math.sin(k * 1.3 + t * 2 + i) * 9]);
    paint(ribbon(P, 4, 18), { fill: PAL.cream, fillOp: 130, bleed: .35, ink: null });
  }
  return { ground: 900, stage: [960, 920] };
}
// A wooden dog sled, side view, facing +x (o.flip faces left). (x, y) = ground point under the sled's middle, s = length.
// o: dogs (tug lines, default 3), lineLen, cargo. Returns anchors: front, back, stand (musher's feet), handle, tugs[].
function sled(x, y, s, o = {}) {
  boilSeed('sled ' + Math.round(x));
  const f = o.flip ? -1 : 1, wood = '#B98A5A', dk = mixCol(wood, PAL.ink, .4), Wp = (px, py) => [x + px * s * f, y + py * s];
  const runner = (dx, dy, col) => paint(ribbon([Wp(-.5 + dx, dy), Wp(.1 + dx, dy), Wp(.45 + dx, dy), Wp(.56 + dx, -.06 + dy), Wp(.62 + dx, -.17 + dy)], s * .04, s * .03), { wash: col, ink: PAL.ink, sw: .9 });
  runner(-.03, -.05, dk);
  for (const px of [-.34, -.04, .26]) paint(rectPts(x + (px * f - .012) * s, y - s * .2, s * .024, s * .18), { wash: dk, ink: PAL.ink, sw: .6 });
  runner(0, 0, wood);
  paint(rrPts(x + (f > 0 ? -.44 : -.36) * s, y - s * .2, s * .8, s * .04, s * .01, 1), { wash: wood, ink: PAL.ink, sw: .8 });
  if (o.cargo !== false) { paint(rrPts(x + (f > 0 ? -.3 : -.2) * s, y - s * .37, s * .5, s * .18, s * .06, 1.5), { wash: PAL.rose, ink: PAL.ink, sw: .9 }); for (const px of [-.18, .02]) paint(rectPts(x + (px * f) * s - s * .012, y - s * .38, s * .024, s * .2), { wash: PAL.cream, ink: PAL.ink, sw: .5 }); }
  paint(rrPts(x + (f > 0 ? -.44 : -.36) * s, y - s * .3, s * .8, s * .03, s * .01, 1), { wash: wood, ink: PAL.ink, sw: .7 });
  for (const px of [-.4, -.2, 0, .2]) paint(rectPts(x + (px * f - .01) * s, y - s * .3, s * .02, s * .1), { wash: dk, ink: PAL.ink, sw: .5 });
  paint(ribbon([Wp(.36, -.2), Wp(.5, -.2), Wp(.6, -.18)], s * .028, s * .024), { wash: wood, ink: PAL.ink, sw: .7 });
  if (o.handle !== false) sledHandle(x, y, s, o);
  for (const [px, py] of [[-.34, -.2], [-.04, -.2], [.26, -.2], [-.44, -.3]]) paint(ellPts(...Wp(px, py), s * .018, s * .014, 8), { wash: PAL.ink, ink: null });
  // harness: bridle to the gang line, with a tug line per dog
  const L = o.lineLen ?? s * 2.4, n = o.dogs ?? 3, g0 = Wp(.62, -.14), g1 = Wp(.62 + L / s, -.16), line = mixCol('#8A5A3B', PAL.ink, .25);
  inkLine([Wp(.58, -.05), Wp(.7, -.12), g0], 1, line, 'inkfine', .2); inkLine([Wp(.6, -.19), Wp(.72, -.14)], .8, line, 'inkfine', .2);
  inkLine([g0, [lerp(g0[0], g1[0], .5), g0[1] + s * .01], g1], 1.2, line, 'inkfine', .2);
  const tugs = [];
  for (let i = 0; i < n; i++) { const u = (i + .6) / n, tx = lerp(g0[0], g1[0], u), ty = lerp(g0[1], g1[1], u); inkLine([[tx, ty], [tx + f * s * .1, ty + s * .07]], 1, line, 'inkfine', .2); tugs.push([tx + f * s * .1, ty + s * .07]); }
  return { front: Wp(.62, -.17), back: Wp(-.5, 0), stand: Wp(-.46, -.02), handle: Wp(-.28, -.58), line: [g0, g1], tugs };
}
// The sled's handlebar alone: pass handle:false to sled(), paint the musher, then this, so the hand grips a visible bar.
function sledHandle(x, y, s, o = {}) {
  boilSeed('sledhandle ' + Math.round(x));
  const f = o.flip ? -1 : 1, Wp = (px, py) => [x + px * s * f, y + py * s];
  paint(ribbon([Wp(-.44, -.2), Wp(-.45, -.4), Wp(-.4, -.54), Wp(-.28, -.58)], s * .032, s * .028), { wash: '#B98A5A', ink: PAL.ink, sw: .8 });
}

// ---------- the family album: one page = one generation ----------
function _albumGeo(o = {}) {
  const cx = o.cx ?? 960, cy = o.cy ?? 560, w = o.w ?? 520, h = o.h ?? 760, gap = o.gap ?? 10, rot = o.rot ?? -.03;
  return { cx, cy, w, h, gap, rot, L: [cx - gap - w, cy - h / 2, w, h], R: [cx + gap, cy - h / 2, w, h] };
}
// Photo window inside a page (x, y, w, h): [px, py, pw, ph].
const _photoRect = (x, y, w, h) => { const pw = w * .74, ph = Math.min(pw * 1.15, h * .64); return [x + (w - pw) / 2, y + h * .11, pw, ph]; };
function _photoTabs(px, py, pw, ph, s) {
  const c = mixCol(PAL.ink, PAL.ochre, .35);
  for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const cx = px + sx * pw, cy = py + sy * ph, dx = sx ? -1 : 1, dy = sy ? -1 : 1; paint([[cx - dx * s * .25, cy - dy * s * .25], [cx + dx * s, cy - dy * s * .25], [cx - dx * s * .25, cy + dy * s]], { wash: c, ink: PAL.ink, sw: .6 }); }
}
// One album page: cream with an ochre edge and a photo window with photo-corner tabs. o.photo(px, py, pw, ph) paints the
// portrait inside the window (the tabs go on after it); o.blank=false skips the empty window; o.caption (unrotated only).
function albumPage(x, y, w, h, o = {}) {
  boilSeed('page ' + Math.round(x));
  paint(rrPts(x, y, w, h, 10, 1.5), { wash: PAL.ochre, ink: PAL.ink, sw: .9 });
  paint(rrPts(x + 12, y + 12, w - 24, h - 24, 6, 1), { wash: PAL.cream, ink: mixCol(PAL.ochre, PAL.ink, .4), sw: .5 });
  const [px, py, pw, ph] = _photoRect(x, y, w, h);
  if (o.blank !== false) paint(rectPts(px, py, pw, ph, 1), { wash: mixCol(PAL.paper, PAL.snowSh, .3), ink: PAL.ink, sw: .6 });
  if (o.photo) { o.photo(px, py, pw, ph); boilSeed('page tabs ' + Math.round(x)); }
  _photoTabs(px, py, pw, ph, Math.max(10, w * .045));
  if (o.caption) letter(o.caption, px + pw / 2, py + ph + h * .07, w * .075, PAL.ink, { ink: false, alpha: .85 });
  return [px, py, pw, ph];
}
// The open album on the rug, seen from above. o: cx, cy, w, h, gap, rot, L/R (portrait painters), capL/capR (captions),
// pages (false = cover only), floor (false = no rug/floor), lamp 0..1. Returns the geometry.
function album(t, o = {}) {
  const g = _albumGeo(o);
  if (o.floor !== false) {
    boilSeed('album floor'); _bleed(mixCol('#8A5A3B', PAL.night, .35));
    for (let i = 0; i < 9; i++) inkLine([[-200, -100 + i * 150], [W + 200, -96 + i * 150]], .6, mixCol('#8A5A3B', PAL.ink, .55), 'inkfine', .1);
    paint(ellPts(960, 600, 1040, 640, 44, 3), { wash: PAL.rose, ink: PAL.ink, sw: 1 });
    paint(ellPts(960, 600, 900, 540, 40, 3), { wash: mixCol(PAL.rose, PAL.cream, .4), ink: null });
    paint(ellPts(960, 600, 760, 440, 36, 3), { wash: PAL.rose, ink: null });
    paint(ellPts(960, 620, 1000, 600, 30, 10), { fill: mixCol(PAL.rose, PAL.ink, .45), fillOp: 45, bleed: .4, tex: .5, ink: null });
    glow(1500, 120, 760 * (o.lamp ?? .8), PAL.glowC, .6);
  }
  push(); translate(g.cx, g.cy); rotate(g.rot); translate(-g.cx, -g.cy);
  boilSeed('album cover');
  const cov = mixCol(PAL.clayDk, PAL.ink, .35), cw = 2 * g.w + 2 * g.gap + 70, ch = g.h + 60;
  paint(ellPts(g.cx + 14, g.cy + 24, cw * .55, ch * .55, 30, 8), { fill: mixCol(PAL.rose, PAL.ink, .6), fillOp: 70, bleed: .35, tex: .5, ink: null });
  paint(rrPts(g.cx - cw / 2, g.cy - ch / 2, cw, ch, 18, 2), { wash: cov, ink: PAL.ink, sw: 1.3 });
  inkLine([[g.cx - cw / 2 + 16, g.cy - ch / 2 + 16], [g.cx + cw / 2 - 16, g.cy - ch / 2 + 16], [g.cx + cw / 2 - 16, g.cy + ch / 2 - 16], [g.cx - cw / 2 + 16, g.cy + ch / 2 - 16], [g.cx - cw / 2 + 16, g.cy - ch / 2 + 16]], .6, mixCol(PAL.ochre, cov, .4), 'inkfine', 0);
  paint(rectPts(g.cx - 6, g.cy - ch / 2 + 8, 12, ch - 16, 1), { wash: mixCol(cov, PAL.ink, .4), ink: null });
  for (const s of [-1, 1]) for (let i = 1; i <= 3; i++) { const ex = g.cx + s * (g.gap + g.w + i * 4); inkLine([[ex, g.cy - g.h / 2 + 6 + i * 2], [ex, g.cy + g.h / 2 - 6 - i * 2]], .6, mixCol(PAL.cream, PAL.ink, .35), 'inkfine', 0); }
  if (o.pages !== false) { albumPage(...g.L, { photo: o.L, blank: o.blankL }); albumPage(...g.R, { photo: o.R, blank: o.blankR }); }
  pop();
  for (const [cap, r] of [[o.capL, g.L], [o.capR, g.R]]) if (cap) {
    const [px, py, pw, ph] = _photoRect(...r), [dx, dy] = _prot(px + pw / 2 - g.cx, py + ph + g.h * .07 - g.cy, g.rot);
    letter(cap, g.cx + dx, g.cy + dy, g.w * .075, PAL.ink, { rot: g.rot, ink: false, alpha: .85 });
  }
  return g;
}
// One turning leaf, in the album's rotated frame. p 0..1: lifts off the right, crosses the spine edge-on at .5, lands on the left.
function _leaf(p, front, back, g, ghost) {
  const c = Math.cos(p * Math.PI), lift = Math.sin(p * Math.PI), top = g.cy - g.h / 2, w = g.w, h = g.h, spine = g.cx + (c >= 0 ? g.gap : -g.gap);
  const ex = spine + w * c, dyT = -lift * h * .16, dyB = -lift * h * .09, bul = (c >= 0 ? 1 : -1) * lift * w * .1;
  boilSeed('leaf ' + Math.round(p * 100));
  const sh = 26 * lift, P = [[spine + sh, top + sh * 1.4], [ex + sh, top + dyT + sh * 1.4], [ex + bul + sh, top + h * .5 + (dyT + dyB) * .5 + sh], [ex + sh, top + h + dyB + sh], [spine + sh, top + h + sh]];
  paint(P, { fill: mixCol(PAL.ochre, PAL.ink, .6), fillOp: 70 * lift, bleed: .35, tex: .4, ink: null, curv: .3 });
  if (Math.abs(c) > .05) {
    push();
    if (c >= 0) applyMatrix(c, dyT / w, 0, 1, spine, top); else applyMatrix(-c, -dyT / w, 0, 1, spine + w * c, top + dyT);
    albumPage(0, 0, w, h, { photo: c >= 0 ? front : back, blank: !ghost });
    if (ghost) paint(rectPts(w * .13, h * .11, w * .74, h * .6, 2), { wash: mixCol(PAL.paper, PAL.snowSh, .5), ink: null });
    paint([[w * .3, 0], [0, 0], [0, h], [w * .3, h]], { fill: mixCol(PAL.ochre, PAL.ink, .5), fillOp: 55 * lift, bleed: .4, tex: .3, ink: null });
    pop();
  }
  // the curl: a sliver along the free edge
  paint([[ex, top + dyT], [ex + bul, top + h * .5 + (dyT + dyB) * .5], [ex, top + h + dyB], [ex - bul * .25, top + h * .5 + (dyT + dyB) * .5]], { wash: mixCol(PAL.cream, PAL.ochre, .35), ink: PAL.ink, sw: .7, curv: .5 });
}
// Page-flip transition. drawUnder() paints the album as it is beneath the leaf (old left page, new right page);
// drawFront(px,py,pw,ph) / drawBack(...) paint the portraits on the turning leaf's faces, in page-local coords
// (0,0 = the page's top-left as it lies flat). o = album geometry options. No text inside the leaf callbacks.
function pageTurn(p, drawUnder, drawFront, drawBack, o = {}) {
  if (drawUnder) drawUnder();
  if (p <= 0 || p >= 1) return;
  flushLetters();   // captions on the pages beneath must sit under the leaf
  const g = _albumGeo(o);
  push(); translate(g.cx, g.cy); rotate(g.rot); translate(-g.cx, -g.cy);
  _leaf(p, drawFront, drawBack, g, false);
  pop();
}
// A fast riffle of many pages: `rate` pages per second, with o.leaves (3) in the air at once. Portraits are ghosts.
function flipStack(t, rate, drawUnder, o = {}) {
  if (drawUnder) drawUnder();
  flushLetters();
  const g = _albumGeo(o), n = o.leaves ?? 3, ph = frac(t * rate);
  push(); translate(g.cx, g.cy); rotate(g.rot); translate(-g.cx, -g.cy);
  const ps = []; for (let i = 0; i < n; i++) ps.push(frac(ph + i / n)); ps.sort((a, b) => b - a);
  for (const p of ps) if (p > .02 && p < .98) _leaf(p, null, null, g, true);
  pop();
}

// ============================================================ labels and graphics ============================================================
function _tornPts(x, y, w, h, key) {
  const P = [], tear = Math.min(h * .07, 9), s = key.length * 13, nx = Math.max(6, Math.round(w / 60)), ny = 4;
  for (let i = 0; i < nx; i++) P.push([x + w * i / nx, y + (hash(s + i) - .5) * tear + jit(1.2)]);
  for (let i = 0; i < ny; i++) P.push([x + w + (hash(s + 40 + i) - .5) * tear + jit(1.2), y + h * i / ny]);
  for (let i = nx; i > 0; i--) P.push([x + w * i / nx, y + h + (hash(s + 80 + i) - .5) * tear + jit(1.2)]);
  for (let i = ny; i > 0; i--) P.push([x + (hash(s + 120 + i) - .5) * tear + jit(1.2), y + h * i / ny]);
  return P;
}
// Key-term label: ink Baloo 2 on a tilted cream torn-paper card. o: t/tIn/tOut (pop in with overshoot, fold out),
// size (font px; cap height ≈ .61 × size, default 98 → 60 px), sub (smaller second line), rot, col, card, w (fixed width).
function label(txt, x, y, o = {}) {
  const t = o.t ?? 0, tIn = o.tIn ?? -1e9, tOut = o.tOut ?? 1e9;
  if (t < tIn || t > tOut + .45) return;
  const size = o.size ?? 98, sub = o.sub, subSize = size * .5;
  const kIn = backOut(seg(t, tIn, tIn + .35)), a = seg(t, tOut, tOut + .42);
  const txtA = 1 - seg(a, 0, .4), foldY = 1 - ease(seg(a, .15, 1)), cardA = 1 - seg(a, .75, 1);
  if (kIn <= .01 || foldY <= .01) return;
  outX.font = `800 ${size}px "Baloo 2"`; const tw = outX.measureText(txt).width;
  let sw2 = 0; if (sub) { outX.font = `800 ${subSize}px "Baloo 2"`; sw2 = outX.measureText(sub).width; }
  const padX = size * .4, padY = size * .22, cw = o.w ?? Math.max(tw, sw2) + 2 * padX, ch = size * .8 + (sub ? subSize * .95 : 0) + 2 * padY;
  const rot = (o.rot ?? -.045) + spring(t, tIn, 5, 16) * .05, sc = kIn;
  boilSeed('label ' + txt);
  push(); translate(x, y); rotate(rot); scale(sc, sc * foldY);
  paint(_tornPts(-cw / 2 + 9, -ch / 2 + 13, cw, ch, txt), { wash: PAL.ink, washOp: 70 * cardA, ink: null });
  paint(_tornPts(-cw / 2, -ch / 2, cw, ch, txt), { wash: o.card ?? PAL.cream, washOp: 255 * cardA, ink: PAL.ink, sw: 1.15 });
  pop();
  const ty = sub ? -subSize * .5 : 0, [dx, dy] = _prot(0, ty * sc * foldY, rot);
  letter(txt, x + dx, y + dy, size * sc, o.col ?? PAL.ink, { rot, alpha: txtA, ink: false });
  if (sub) { const [sx, sy] = _prot(0, (size * .48) * sc * foldY, rot); letter(sub, x + sx, y + sy, subSize * sc, o.col ?? PAL.ink, { rot, alpha: txtA, ink: false }); }
}
// The inheritance thread: a soft painted teal line drawing on from p0 (parent) to p1 (pup) as k goes 0→1, knots at both ends.
// o: sag (bulge, fraction of length, signed), wave, sw, key.
function thread(p0, p1, k, o = {}) {
  if (k <= 0) return;
  boilSeed('thread ' + (o.key ?? Math.round(p0[0] + p1[1])));
  const [x0, y0] = p0, [x1, y1] = p1, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, sag = (o.sag ?? .16) * L, sw = o.sw ?? 1.5, n = 26;
  const P = []; for (let i = 0; i <= n; i++) { const u = i / n, b = Math.sin(u * Math.PI) * sag + Math.sin(u * TAU * 1.3 + 1) * (o.wave ?? .015) * L; P.push([x0 + dx * u + nx * b, y0 + dy * u + ny * b]); }
  const kk = ease(k) * n, m = Math.floor(kk), Q = P.slice(0, m + 1); if (m < n) { const u = kk - m; Q.push([lerp(P[m][0], P[m + 1][0], u), lerp(P[m][1], P[m + 1][1], u)]); }
  const r = sw * 4;
  if (Q.length > 2) { paint(ribbon(Q, sw * 5, sw * 5), { fill: PAL.teal, fillOp: 60, bleed: .3, tex: .3, ink: null }); inkLine(Q, sw, PAL.teal, 'ink', .5); }
  const knot = (x, y, q) => { if (q > 0) paint(ellPts(x, y, r * q, r * q, 12, .4), { wash: PAL.teal, ink: null }); };
  knot(x0, y0, backOut(seg(k, 0, .2)));
  if (k < 1) { const tip = Q[Q.length - 1]; paint(ellPts(tip[0], tip[1], sw * 1.6, sw * 1.6, 8), { wash: mixCol(PAL.teal, PAL.cream, .5), ink: null }); }
  knot(x1, y1, backOut(seg(k, .86, 1)));
}
// One parent to several pups, threads staggered slightly. pts = [[x, y], ...].
function threads(p0, pts, k, o = {}) {
  const n = pts.length, st = o.stagger ?? .12, span = 1 - st * (n - 1);
  pts.forEach((p, i) => thread(p0, p, seg(k, i * st, i * st + span), { ...o, key: (o.key ?? 't') + i, sag: (o.sag ?? .16) * (i % 2 ? -1 : 1) }));
}
// Paper wipe: a torn sheet of cream paper slides across (cover at p=.5, gone by p=1). o.dir: 1 (left→right, default) or -1.
function paperWipe(p, o = {}) {
  if (p <= 0 || p >= 1) return;
  const d = o.dir ?? 1, X = x => d > 0 ? x : W - x;
  boilSeed('paperwipe');
  const lead = p < .5 ? lerp(-140, W + 260, easeOut(p * 2)) : W + 260, trail = p < .5 ? -500 : lerp(-500, W + 260, ease((p - .5) * 2));
  const n = 14, P = [], tear = k => 50 * (hash(k * 7 + 3) - .5) + 18 * Math.sin(k * 2.7) + jit(4);
  for (let k = 0; k <= n; k++) P.push([X(lead + tear(k)), -120 + (H + 240) * k / n]);
  for (let k = n; k >= 0; k--) P.push([X(trail - tear(k + 30)), -120 + (H + 240) * k / n]);
  const S = P.map(([x, y]) => [x + d * 34, y + 26]);
  paint(S, { wash: PAL.ink, washOp: 60, ink: null });
  paint(P, { wash: PAL.cream, washOp: 255, fill: PAL.paper, fillOp: 70, bleed: .04, tex: .8, border: .3, ink: null });
  inkLine(P.slice(0, n + 1), .7, mixCol(PAL.cream, PAL.ink, .25), 'inkfine', .3);
  if (p > .5) inkLine(P.slice(n + 1), .7, mixCol(PAL.cream, PAL.ink, .25), 'inkfine', .3);
}

// ---------- pointer: the arrow for "this one" ----------
// pointer(t, stops, o): a painted rose arrow that points at whatever the narrator is naming. stops = [[t, [x, y], ang?], ...] in
// time order, where [x, y] is the spot the tip touches (just above a head, at an ear). It pops in at the first stop,
// glides on a small arc to each next stop, bobs while it waits, and folds away at o.tOut (default last stop + 2.2 s).
// Pass positions from this frame's anchors so it follows a moving animal. Works inside a camera (world coords).
// o.size (px, default 120), o.from (angle the arrow comes from, radians from straight up; default −.5 = upper left);
// a stop's optional third value overrides the angle for that stop.
function pointer(t, stops, o = {}) {
  if (!stops.length || t < stops[0][0]) return;
  const tOut = o.tOut ?? stops[stops.length - 1][0] + 2.2, out = seg(t, tOut, tOut + .3);
  if (out >= 1) return;
  let i = 0; while (i + 1 < stops.length && t >= stops[i + 1][0]) i++;
  const glide = o.glide ?? .45, g = i > 0 ? ease(seg(t, stops[i][0], stops[i][0] + glide)) : 1;
  const a = stops[Math.max(0, i - (g < 1 ? 1 : 0))][1], b = stops[i][1];
  const [x, y] = g < 1 ? arcPt(a, b, 60, g) : b;
  const size = o.size ?? 120, appear = backOut(seg(t, stops[0][0], stops[0][0] + .3)) * (1 - ease(out));
  const land = spring(t, stops[i][0] + (i > 0 ? glide : .3), 7, 16), bob = 7 * Math.sin((t - stops[0][0]) * TAU * 1.2);
  const angOf = k => stops[k][2] ?? o.from ?? -.5, ang = lerp(angOf(Math.max(0, i - (g < 1 ? 1 : 0))), angOf(i), g) + .08 * land;
  boilSeed('pointer ' + (o.key ?? ''));
  push(); translate(x, y - Math.abs(bob) - 6); rotate(ang); scale(appear);
  // the shaft: a tapered, slightly bent ribbon ending at the head; the tip sits at (0, 0) and the arrow rises above it
  const shaft = [[0, -size * .3], [size * .06, -size * .6], [0, -size]];
  paint(ribbon(shaft, size * .16, size * .11), { wash: PAL.rose, ink: PAL.ink, sw: 1.1, curv: .3 });
  paint([[0, 0], [size * .21, -size * .34], [-size * .21, -size * .34]], { wash: PAL.rose, ink: PAL.ink, sw: 1.1 });
  paint(ribbon([[-size * .02, -size * .38], [size * .03, -size * .62], [-size * .01, -size * .9]], size * .04, size * .03), { wash: mixCol(PAL.rose, PAL.cream, .55), ink: null });
  pop();
}
