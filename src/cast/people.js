// people.js: Ice Age people and the 1959 scientist. See docs/STYLE.md and docs/WORLD_API.md.
// Round-headed storybook figures: flat washes, ink outlines, dot eyes. (x, y) = ground point between the feet.

const _SKIN = ['#F1D2B0', '#E2B892', '#C99470', '#A5714F', '#7A5038'];
const _PARKA = ['#8A5A3B', '#A9754F', '#6E4A33', '#B08860', '#7E5C48', '#95683F'];
const _HAIR = ['#2B2233', '#4A2F22', '#7A4A2A', '#1F1A22'];
// Simple face on a head of radius r at (0, 0), facing +f. look = [lx, ly] (−1..1), mouth: smile|flat|o|grin, brows −1..1
// (−1 worried, 1 stern), browUp 0..1, blink 0..1, tone.
function _face(r, o = {}) {
  const [lx, ly] = o.look ?? [0, 0], f = o.f ?? 1, ex = r * .36, ey = -r * .06, px = lx * r * .2 + f * r * .04, py = ly * r * .14, blink = o.blink ?? 0, bw = o.brows ?? 0, bu = o.browUp ?? 0, sw = clamp(r / 26, .5, 1.3);
  for (const s of [-1, 1]) {
    const cx = s * ex + px, cy = ey + py;
    if (o.eyes === 'happy') inkLine([[cx - r * .14, cy + r * .04], [cx, cy - r * .09], [cx + r * .14, cy + r * .04]], sw * 1.1, PAL.ink, 'ink', .6);
    else if (blink > .5) inkLine([[cx - r * .12, cy], [cx + r * .12, cy]], sw, PAL.ink, 'ink', 0);
    else paint(ellPts(cx, cy, r * .09 * (1 + bu * .3), r * .1 * (1 + bu * .4), 8), { wash: PAL.ink, ink: null });
    inkLine([[cx - r * .16, cy - r * .3 - bu * r * .1 + s * bw * r * .08], [cx + r * .16, cy - r * .3 - bu * r * .1 - s * bw * r * .08]], sw * .8, PAL.ink, 'ink', .3);
  }
  inkLine([[f * r * .05 + px * .5, ey + r * .15], [f * r * .1 + px * .5, ey + r * .3]], sw * .6, PAL.ink, 'inkfine', .6);   // nose
  const my = r * .42 + py * .5, mx = px * .6, m = o.mouth ?? 'smile';
  if (m === 'o') paint(ellPts(mx, my + r * .04, r * .09, r * .12, 10), { wash: PAL.ink, ink: null });
  else if (m === 'grin') paint([[mx - r * .22, my - r * .04], [mx, my + r * .16], [mx + r * .22, my - r * .04]], { wash: PAL.ink, ink: null, curv: .5 });
  else if (m === 'flat') inkLine([[mx - r * .14, my + r * .02], [mx + r * .14, my]], sw, PAL.ink, 'ink', .2);
  else inkLine([[mx - r * .18, my - r * .04], [mx, my + r * .08], [mx + r * .18, my - r * .04]], sw, PAL.ink, 'ink', .6);
  if (o.cheeks) for (const s of [-1, 1]) paint(ellPts(s * r * .55 + px * .5, r * .2, r * .16, r * .1, 8), { fill: PAL.rose, fillOp: o.cheeks * 120, bleed: .3, ink: null });
}
const _armPts = (sh, hand, bend, w0, w1) => { const mx = (sh[0] + hand[0]) / 2 + bend[0], my = (sh[1] + hand[1]) / 2 + bend[1]; return ribbon([sh, [mx, my], hand], w0, w1); };

// Ice Age person. s = standing height of an adult. o: kind adult|child|elder, seed, pose stand|sit|crouch|walk|toss|reach|
// point, k (toss phase 0..1, release at .6), walk (stride phase), aim (point angle, 0 = forward, −π/2 up), look [x,y],
// mouth, brows, browUp, flip, view front|back, fireX/fireK (warm rim on the fire side), hands {R:[x,y], L:[x,y]} in units of s
// (relative to the feet, +x forward), t (blinks), key (boil). Returns anchors: handR (acting hand), handL, head, top, hem.
function person(x, y, s, o = {}) {
  const kind = o.kind ?? 'adult', seed = o.seed ?? 0, pose = o.pose ?? 'stand', f = o.flip ? -1 : 1, t = o.t ?? T, back = o.view === 'back';
  const key = o.key ?? `${Math.round(x)},${Math.round(y)}`, rs = p => boilSeed('person ' + key + ' ' + p);
  const parka0 = _pick(_PARKA, seed * 3 + 1), skin = _pick(_SKIN, seed * 7 + 2), hair = kind === 'elder' ? '#C9C4BD' : _pick(_HAIR, seed * 5 + 3);
  const parka = back ? mixCol(parka0, PAL.ink, .22) : parka0, trim = mixCol(PAL.cream, parka0, .35), legC = mixCol(parka0, PAL.ink, .35), boot = mixCol(parka0, PAL.ink, .55);
  const hs = kind === 'child' ? .6 : kind === 'elder' ? .93 : 1, u = s * hs;   // u: this figure's own height
  const r = u * (kind === 'child' ? .135 : .105), wide = .9 + .25 * hash(seed + 9);
  const hood = o.hood ?? (hash(seed + 4) > .3);
  // pose: body drop (units of u), hands (units of u, +x forward), lean (rad), leg mode
  // hands are in units of u relative to the feet (+x forward, −y up); body parts drop with the pose
  let drop = 0, hR = [.2, -.33], hL = [-.2, -.33], bR = [.05, .04], bL = [-.05, .04], lean = 0, legs = 'stand', release = null;
  const wk = (o.walk ?? 0) * TAU;
  if (pose === 'walk') { legs = 'walk'; drop = .015 * Math.abs(Math.sin(wk)); hR = [.2 + .1 * Math.sin(wk), -.36 + .03 * Math.abs(Math.sin(wk))]; hL = [-.2 - .1 * Math.sin(wk), -.36]; lean = .04; }
  else if (pose === 'sit') { legs = 'sit'; drop = .3; hR = [.21, -.17]; hL = [-.21, -.17]; bR = [.08, .03]; bL = [-.08, .03]; }
  else if (pose === 'crouch') { legs = 'crouch'; drop = .2; hR = [.42, -.13]; hL = [-.17, -.23]; bR = [.06, -.03]; bL = [-.1, .04]; lean = .12; }
  else if (pose === 'toss') {
    const k = clamp(o.k ?? 0); legs = 'stand'; release = .6;
    hR = kf(k, [[0, [.2, -.33]], [.3, [-.16, -.3]], [.45, [-.05, -.2]], [.6, [.42, -.5]], [.8, [.36, -.74]], [1, [.28, -.62]]]);
    bR = kf(k, [[0, [.05, .04]], [.3, [-.1, .06]], [.6, [.02, .1]], [1, [.1, -.02]]]);
    lean = kf(k, [[0, 0], [.3, -.1], [.6, .14], [1, .06]]); drop = kf(k, [[0, 0], [.3, .04], [.6, 0], [1, 0]]);
    hL = [-.18, -.36 + .06 * Math.sin(k * Math.PI)];
  }
  else if (pose === 'reach') { hR = [.42, -.42]; bR = [.04, .06]; lean = .06; hL = [-.18, -.34]; }
  else if (pose === 'point') { const a = o.aim ?? -.2; hR = [.15 + Math.cos(a) * .42, -.66 + Math.sin(a) * .42]; bR = [Math.cos(a) * .02, .04]; hL = [-.18, -.34]; }
  if (o.hands) { if (o.hands.R) hR = o.hands.R; if (o.hands.L) hL = o.hands.L; }
  const P = (px, py) => [x + f * px * u, y + (py + drop) * u], Pw = (px, py) => [x + f * px * u, y + py * u];   // body space / feet space → world
  const hemY = -.3 + drop, shY = -.7 + drop, headY = -.86 + drop - (kind === 'elder' ? .02 : 0);
  push(); translate(x, y); rotate(f * lean); translate(-x, -y);
  // legs and boots
  rs('legs');
  if (legs === 'sit') {
    for (const sd of [-1, 1]) { paint(ellPts(...P(sd * .16, -.1), u * .12, u * .085, 14, 1), { wash: legC, ink: PAL.ink, sw: .8 }); paint(ellPts(...P(sd * .23, -.03), u * .075, u * .05, 10, 1), { wash: boot, ink: PAL.ink, sw: .7 }); }
  } else if (legs === 'crouch') {
    for (const sd of [-1, 1]) { paint(ellPts(...P(sd * .14, -.16), u * .11, u * .09, 14, 1), { wash: legC, ink: PAL.ink, sw: .8 }); paint(rectPts(x + f * (sd * .14 - .05) * u, y - .12 * u, u * .1, u * .12, 1), { wash: legC, ink: PAL.ink, sw: .7 }); paint(ellPts(x + f * sd * .16 * u, y - u * .03, u * .075, u * .045, 10, 1), { wash: boot, ink: PAL.ink, sw: .7 }); }
  } else {
    for (const sd of [-1, 1]) {
      const ph = wk + (sd > 0 ? 0 : Math.PI), stepX = legs === 'walk' ? .07 * Math.sin(ph) : 0, lift = legs === 'walk' ? .05 * Math.max(0, Math.cos(ph)) : 0;
      paint(rectPts(x + f * (sd * .09 + stepX) * u - u * .05, y + (hemY - .02 - lift) * u, u * .1, (-hemY + .02 + lift - .03) * u, 1), { wash: legC, ink: PAL.ink, sw: .7 });
      paint(ellPts(x + f * (sd * .09 + stepX) * u, y - u * .035 - lift * u, u * .075, u * .045, 10, 1), { wash: boot, ink: PAL.ink, sw: .7 });
    }
  }
  // the arm that goes behind the body (a wind-back), then the body
  const arm = (sh, hand, bend, near) => { rs('arm' + near); paint(_armPts(sh, hand, bend, u * .085, u * .07), { wash: near ? parka : mixCol(parka, PAL.ink, .15), ink: PAL.ink, sw: .8 }); };
  const shR = P(.15 * wide, shY), shL = P(-.15 * wide, shY), handR = Pw(...hR), handL = Pw(...hL), bendR = [f * bR[0] * u, bR[1] * u], bendL = [f * bL[0] * u, bL[1] * u];
  const behind = pose === 'toss' && (o.k ?? 0) < .45;
  if (behind) arm(shR, handR, bendR, true);
  rs('body');
  const bw = .17 * wide, hw = .24 * wide;
  paint([P(-bw, shY - .04), P(bw, shY - .04), P(bw + .04, shY + .12), P(hw, hemY), P(-hw, hemY), P(-bw - .04, shY + .12)], { wash: parka, ink: PAL.ink, sw: 1, curv: .25 });
  paint([P(-hw - .01, hemY - .05), P(hw + .01, hemY - .05), P(hw + .01, hemY + .01), P(-hw - .01, hemY + .01)], { wash: trim, ink: PAL.ink, sw: .6, curv: .2 });
  if (!back) { inkLine([P(0, shY + .04), P(0, hemY - .08)], .6, mixCol(parka, PAL.ink, .4), 'inkfine', .1); if (hash(seed + 12) > .5) for (let i = -1; i <= 1; i++) paint(ellPts(...P(i * .05, shY + .1), u * .012, u * .016, 6), { wash: PAL.cream, ink: null }); }
  if (o.fireX != null && !back) { const fd = Math.sign(o.fireX - x) * f, fk = o.fireK ?? 1; rs('rim'); paint(ribbon([P(fd * hw * .92, hemY - .02), P(fd * (bw + .03), shY + .12), P(fd * bw * .9, shY - .02)], u * .05, u * .035), { wash: mixCol(PAL.amber, parka, .4), washOp: 170 * fk, ink: null }); }
  // arms in front
  if (!behind) arm(shR, handR, bendR, true);
  arm(shL, handL, bendL, false);
  const mitt = (hand, near, open) => { rs('mitt' + near); paint(ellPts(hand[0], hand[1], u * (open ? .06 : .048), u * (open ? .045 : .052), 10, .8), { wash: near ? trim : mixCol(trim, PAL.ink, .12), ink: PAL.ink, sw: .7 }); };
  mitt(handL, false, false); mitt(handR, true, pose === 'reach' || pose === 'crouch');
  if (pose === 'point') { const a = o.aim ?? -.2; inkLine([handR, [handR[0] + f * Math.cos(a) * u * .07, handR[1] + Math.sin(a) * u * .07]], u * .02, trim, 'ink', 0); }
  // head: hood + fur trim + face (or hair)
  rs('head');
  const head = P(0, headY), look = o.look ?? [0, 0], hx = head[0] + f * look[0] * u * .02, hy = head[1];
  if (hood) {
    paint(ellPts(hx, hy - r * .1, r * 1.45, r * 1.5, 22, 1), { wash: parka, ink: PAL.ink, sw: .9 });
    paint(ellPts(hx, hy - r * .05, r * 1.24, r * 1.28, 20, 1.5), { wash: trim, ink: null });
    for (let i = 0; i < 7; i++) { const a = -Math.PI * .95 + i * Math.PI * .3 + .05; inkLine([[hx + Math.cos(a) * r * 1.2, hy - r * .05 + Math.sin(a) * r * 1.24], [hx + Math.cos(a) * r * 1.42, hy - r * .05 + Math.sin(a) * r * 1.5]], .5, mixCol(trim, PAL.ink, .35), 'inkfine', .2); }
  }
  if (back) { paint(ellPts(hx, hy, r * (hood ? 1 : 1.02), r * (hood ? 1.02 : 1.05), 18, 1), { wash: hood ? parka : hair, ink: PAL.ink, sw: .8 }); }
  else {
    paint(ellPts(hx, hy, r, r * 1.04, 20, .8), { wash: skin, ink: PAL.ink, sw: .9 });
    if (!hood) paint([[hx - r * 1.02, hy - r * .1], [hx - r * .9, hy - r * .8], [hx, hy - r * 1.12], [hx + r * .9, hy - r * .8], [hx + r * 1.02, hy - r * .1], [hx + r * .7, hy - r * .35], [hx, hy - r * .55], [hx - r * .7, hy - r * .3]], { wash: hair, ink: PAL.ink, sw: .8, curv: .4 });
    else for (const sd of [-1, 1]) inkLine([[hx + sd * r * .85, hy - r * .45], [hx + sd * r * .6, hy - r * .75]], .8, hair, 'ink', .3);
    if (kind === 'elder') for (const sd of [-1, 1]) inkLine([[hx + sd * r * .62, hy + r * .12], [hx + sd * r * .72, hy + r * .32]], .5, mixCol(skin, PAL.ink, .45), 'inkfine', .3);
    if (o.fireX != null) { const fd = Math.sign(o.fireX - x); paint(ellPts(hx + fd * r * .55, hy, r * .42, r * .9, 12), { wash: mixCol(skin, PAL.amber, .35), washOp: 120 * (o.fireK ?? 1), ink: null }); }
    push(); translate(hx, hy);
    _face(r, { f, look, mouth: o.mouth ?? (kind === 'child' ? 'grin' : 'smile'), brows: o.brows ?? 0, browUp: o.browUp ?? 0, blink: frac(t * .33 + hash(seed + 7)) < .05 ? 1 : 0, cheeks: kind === 'child' ? .8 : o.cheeks ?? .3 });
    pop();
  }
  pop();
  const top = [hx, hy - r * 1.6];
  return { handR, handL, head: [hx, hy], top, hem: P(0, hemY), r, u, release };
}

// The 1960s researcher: warm coat, headscarf, notebook and pencil. s = height. o: pose stand|crouch|write, face kind|smile|
// surprised, look [x,y], flip, t (blinks, pencil), key. Returns anchors: handR (pencil/offering hand), handL, notebook, head.
function scientist(x, y, s, o = {}) {
  const pose = o.pose ?? 'stand', face = o.face ?? 'kind', f = o.flip ? -1 : 1, t = o.t ?? T, key = o.key ?? `${Math.round(x)}`, rs = p => boilSeed('sci ' + key + ' ' + p);
  const coat = '#6E6A57', coatDk = mixCol(coat, PAL.ink, .35), scarf = mixCol(PAL.rose, PAL.clay, .35), skin = '#F1D2B0', boots = '#8C8880', book = '#3E3A4A', r = s * .1;
  let drop = 0, hR = [.2, -.36], hL = [-.19, -.4], bR = [.05, .04], bL = [-.05, .04], lean = 0, headTilt = 0;
  if (pose === 'crouch') { drop = .24; hR = [.42, -.14]; hL = [-.16, -.3]; bR = [.06, -.05]; bL = [-.1, .04]; lean = .07; headTilt = .12; }
  else if (pose === 'write') { hL = [.05, -.5]; hR = [.14 + .012 * Math.sin(t * 14), -.56 + .008 * Math.sin(t * 21)]; bL = [-.1, .08]; bR = [.12, .06]; headTilt = .18; }
  if (o.hands) { if (o.hands.R) hR = o.hands.R; if (o.hands.L) hL = o.hands.L; }
  const P = (px, py) => [x + f * px * s, y + (py + drop) * s];
  const hemY = -.16 + drop * .5, shY = -.72 + drop, headY = -.87 + drop;
  push(); translate(x, y); rotate(f * lean); translate(-x, -y);
  rs('boots');
  if (pose === 'crouch') for (const sd of [-1, 1]) { paint(ellPts(...P(sd * .15, -.15), s * .12, s * .09, 14, 1), { wash: coatDk, ink: PAL.ink, sw: .8 }); paint(rrPts(x + f * (sd * .15 - .05) * s, y - .13 * s, s * .1, s * .13, s * .02, 1), { wash: boots, ink: PAL.ink, sw: .7 }); }
  else for (const sd of [-1, 1]) paint(rrPts(x + f * (sd * .1 - .05) * s, y - .22 * s, s * .1, s * .22, s * .025, 1), { wash: boots, ink: PAL.ink, sw: .8 });
  rs('coat');
  const bw = .16, hw = pose === 'crouch' ? .34 : .25;
  paint([P(-bw, shY - .03), P(bw, shY - .03), P(bw + .04, shY + .14), P(hw, hemY), P(-hw, hemY), P(-bw - .04, shY + .14)], { wash: coat, ink: PAL.ink, sw: 1, curv: .2 });
  paint([P(-.2, shY + .26), P(.2, shY + .26), P(.2, shY + .31), P(-.2, shY + .31)], { wash: coatDk, ink: PAL.ink, sw: .6 });
  paint(rectPts(x - f * .015 * s, y + (shY + .29 + drop) * s - s * .02, s * .04, s * .04, .5), { wash: PAL.ochre, ink: PAL.ink, sw: .5 });
  for (let i = 0; i < 3; i++) paint(ellPts(...P(-.04, shY + .08 + i * .07), s * .014, s * .014, 8), { wash: PAL.cream, ink: PAL.ink, sw: .5 });
  paint([P(-.15, shY - .02), P(.15, shY - .02), P(.1, shY + .09), P(0, shY + .05), P(-.1, shY + .09)], { wash: mixCol(PAL.cream, PAL.snowSh, .4), ink: PAL.ink, sw: .7, curv: .4 });
  const shR = P(.15, shY), shL = P(-.15, shY), handR = P(...hR), handL = P(...hL);
  const arm = (sh, hand, bend, near) => { rs('arm' + near); paint(_armPts(sh, hand, [f * bend[0] * s, bend[1] * s], s * .08, s * .065), { wash: near ? coat : coatDk, ink: PAL.ink, sw: .8 }); };
  arm(shL, handL, bL, false); arm(shR, handR, bR, true);
  // hands, notebook and pencil
  rs('hands');
  const notebook = pose === 'crouch' ? P(-.2, shY + .2) : handL;
  if (pose === 'write' || pose === 'stand') paint(ellPts(handL[0], handL[1], s * .045, s * .04, 10, .6), { wash: skin, ink: PAL.ink, sw: .7 });
  push(); translate(notebook[0], notebook[1]); rotate(f * (pose === 'crouch' ? .5 : pose === 'write' ? -.15 : .1));
  paint(rrPts(-s * .07, -s * .05, s * .14, s * .1, s * .01, .8), { wash: book, ink: PAL.ink, sw: .8 });
  paint(rrPts(-s * .06, -s * .045, s * .125, s * .09, s * .006, .6), { wash: PAL.cream, ink: null });
  for (let i = 0; i < 3; i++) inkLine([[-s * .045, -s * .025 + i * s * .022], [s * .04, -s * .025 + i * s * .022]], .4, mixCol(PAL.ink, PAL.cream, .5), 'inkfine', 0);
  pop();
  paint(ellPts(handR[0], handR[1], s * (pose === 'crouch' ? .06 : .045), s * (pose === 'crouch' ? .045 : .04), 10, .6), { wash: skin, ink: PAL.ink, sw: .7 });
  if (pose !== 'crouch') { push(); translate(handR[0], handR[1]); rotate(f * (pose === 'write' ? -1 : -.6)); paint(rrPts(-s * .012, -s * .09, s * .024, s * .12, s * .006, .5), { wash: PAL.ochre, ink: PAL.ink, sw: .6 }); paint([[-s * .012, -s * .09], [s * .012, -s * .09], [0, -s * .12]], { wash: PAL.ink, ink: null }); pop(); }
  // head with headscarf
  rs('head');
  const look = o.look ?? (pose === 'write' ? [f * .3, .8] : [0, 0]), head = P(0, headY), hx = head[0], hy = head[1];
  push(); translate(hx, hy); rotate(f * headTilt);
  paint([[-r * 1.3, r * .3], [-r * 1.25, -r * .5], [-r * .7, -r * 1.2], [0, -r * 1.35], [r * .7, -r * 1.2], [r * 1.25, -r * .5], [r * 1.3, r * .3], [r * .5, r * 1.3], [r * .15, r * 1.55], [-r * .25, r * 1.5], [-r * .5, r * 1.3]], { wash: scarf, ink: PAL.ink, sw: .9, curv: .4 });
  for (let i = 0; i < 7; i++) { const a = -Math.PI * .9 + i * .3, rr = r * 1.12; paint(ellPts(Math.cos(a) * rr, -r * .3 + Math.sin(a) * rr * .9, r * .05, r * .05, 6), { wash: PAL.cream, ink: null }); }
  paint(ellPts(0, 0, r, r * 1.04, 20, .8), { wash: skin, ink: PAL.ink, sw: .9 });
  paint([[-r * .95, -r * .3], [-r * .6, -r * .85], [0, -r * .95], [r * .6, -r * .85], [r * .95, -r * .3], [r * .55, -r * .55], [0, -r * .62], [-r * .55, -r * .5]], { wash: '#4A2F22', ink: PAL.ink, sw: .7, curv: .4 });
  paint([[-r * .75, r * .1], [-r * .5, -r * .3], [0, -r * .38], [r * .5, -r * .3], [r * .75, r * .1], [r * .7, -r * .55], [0, -r * .95], [-r * .7, -r * .55]], { wash: scarf, ink: PAL.ink, sw: .8, curv: .3 });
  _face(r, { f, look, mouth: face === 'surprised' ? 'o' : 'smile', eyes: face === 'smile' ? 'happy' : null, browUp: face === 'surprised' ? 1 : 0, brows: 0, blink: frac(t * .3 + .4) < .05 ? 1 : 0, cheeks: face === 'smile' ? 1 : .6 });
  pop();
  pop();
  return { handR, handL, notebook, head: [hx, hy], top: [hx, hy - r * 1.5], r };
}
