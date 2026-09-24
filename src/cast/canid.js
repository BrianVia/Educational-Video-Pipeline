// canid.js: the one rig for every wolf, dog, pup and fox. See docs/STYLE.md and docs/CANID_API.md.
//
//   canid(x, y, u, o)   (x, y) = ground point under the middle of the body, u = size unit (adult wolf ≈ 12u long,
//                       ≈ 9u tall at the ears). Faces right; o.flip faces left. Pure function of its arguments and T.
//   Everything visual comes from o.tr (traits, see CANIDS); everything acted comes from the pose options.
//   Returns the anchors (nose, mouth, eye, top, chest, tailTip, head) in the caller's space.

// ---------- traits ----------
// Numbers are in u unless noted. Colours are hex. pat = pattern amounts 0..1.
const CANIDS = {};
CANIDS.wolf = {
  len: 7, chest: 3.3, leg: 3.6, legW: 1, neck: 2.4,
  head: 2.7, skull: .3, snout: 1.7, snoutW: .55,
  earL: 1.35, earW: .95, earFlop: 0, earFlop2: 0,
  tailL: 4.6, tailBush: 1, tailCurl: 0, shag: .35,
  eye: .13, eyeRound: 0, iris: '#D89A3E', brow: 0, curly: 0,
  coat: '#989496', dark: '#57555E', light: '#E8E4DE',
  pat: { saddle: 0, blaze: 0, mask: 0, patch: 0, tips: 0 }
};
const _c = (base, over) => ({ ...base, ...over, pat: { ...base.pat, ...(over.pat || {}) } });
CANIDS.ember = _c(CANIDS.wolf, { coat: '#9C8877', dark: '#5E5048', light: '#F1E6D3', pat: { blaze: 1 }, shag: .45 });
CANIDS.frost = _c(CANIDS.wolf, { coat: '#95A0B4', dark: '#505A73', light: '#DCE2EC', pat: { saddle: 1 }, len: 7.2, chest: 3, earL: 1.5, tailBush: .9 });
CANIDS.biscuit = _c(CANIDS.wolf, {
  len: 5, chest: 2.5, leg: 2.3, legW: .8, neck: 1.5, head: 3.3, skull: .85, snout: 1.05, snoutW: .72,
  earL: 1.7, earW: 1.15, earFlop: .85, earFlop2: .85, tailL: 3, tailBush: .75, tailCurl: .9, shag: 1,
  eye: .15, eyeRound: 1, iris: '#3B2A22', brow: 1, coat: '#D9A86C', dark: '#8A5A3B', light: '#F6E7CC', pat: { blaze: 1 }
});
CANIDS.husky = _c(CANIDS.wolf, { len: 6.6, leg: 3.8, head: 2.7, skull: .4, snout: 1.5, snoutW: .6, earL: 1.3, earW: 1, tailL: 4.2, tailBush: 1.1, tailCurl: .9,
  shag: .6, eye: .12, eyeRound: .3, iris: '#8EC3E6', coat: '#7E8792', dark: '#4E5763', light: '#F0F2F4', pat: { mask: 1, blaze: 1 } });
CANIDS.collie = _c(CANIDS.wolf, { len: 6.8, chest: 3, leg: 3.9, legW: .8, neck: 2.8, head: 2.6, skull: .2, snout: 2.1, snoutW: .45, earL: 1.3, earW: .85, earFlop: .35, earFlop2: .35,
  tailL: 4.6, tailBush: 1.1, tailCurl: .15, shag: 1, eye: .12, eyeRound: .6, iris: '#4A3324', coat: '#C48A4A', dark: '#8A5A3B', light: '#F6EFE0', pat: { blaze: 1 } });
CANIDS.dachshund = _c(CANIDS.wolf, { len: 8, chest: 2.4, leg: 1.3, legW: .8, neck: 1.7, head: 2.5, skull: .3, snout: 2, snoutW: .5, earL: 1.8, earW: 1.1, earFlop: 1, earFlop2: 1,
  tailL: 3.2, tailBush: .35, tailCurl: .25, shag: .1, eye: .13, eyeRound: .9, iris: '#3B2A22', coat: '#9A5230', dark: '#5A2E1A', light: '#C9855A', pat: {} });
CANIDS.poodle = _c(CANIDS.wolf, { len: 6, chest: 2.8, leg: 3.8, legW: .7, neck: 2.8, head: 2.6, skull: .45, snout: 1.8, snoutW: .45, earL: 2.3, earW: 1.2, earFlop: 1, earFlop2: 1,
  tailL: 2, tailBush: 1.5, tailCurl: .3, shag: .2, curly: 1, eye: .12, eyeRound: 1, iris: '#3B2A22', coat: '#E6D9C2', dark: '#BDA88A', light: '#FFF6E6', pat: {} });
CANIDS.greatDane = _c(CANIDS.wolf, { len: 8.6, chest: 4.2, leg: 5.4, legW: 1.05, neck: 3, head: 3.4, skull: .45, snout: 2.2, snoutW: .7, earL: 1.6, earW: 1, earFlop: .65, earFlop2: .65,
  tailL: 4.8, tailBush: .35, tailCurl: 0, shag: .05, eye: .1, eyeRound: .8, iris: '#3B2A22', coat: '#B9A28A', dark: '#5A4A3F', light: '#E8DCC8', pat: { mask: .6 } });
CANIDS.chihuahua = _c(CANIDS.wolf, { len: 3, chest: 1.6, leg: 1.5, legW: .45, neck: 1, head: 2.3, skull: 1, snout: .65, snoutW: .6, earL: 1.7, earW: 1.15, earFlop: 0, earFlop2: 0,
  tailL: 2.2, tailBush: .5, tailCurl: .7, shag: .15, eye: .18, eyeRound: 1, iris: '#3B2A22', coat: '#D2B48C', dark: '#8C6E4E', light: '#F5EBDA', pat: { blaze: .5 } });
CANIDS.foxWild = _c(CANIDS.wolf, { len: 5.4, chest: 2.2, leg: 2.6, legW: .55, neck: 1.8, head: 2.4, skull: .2, snout: 1.7, snoutW: .42, earL: 1.55, earW: .95, earFlop: 0, earFlop2: 0,
  tailL: 5.2, tailBush: 1.45, tailCurl: 0, shag: .55, eye: .12, eyeRound: 0, iris: '#E0A83C', coat: '#3C3A44', dark: '#26242C', light: '#C8CCD6', pat: { tips: 1 } });
CANIDS.foxTame = _c(CANIDS.foxWild, { skull: .6, snoutW: .6, earFlop: .75, earFlop2: .1, tailCurl: .8, eye: .14, eyeRound: .5, pat: { tips: .4, patch: 1 } });

// Interpolate two trait sets (colours and patterns too): the wolf-to-dog morph is mixTraits(ember, biscuit, k).
function mixTraits(a, b, k) {
  const out = {}; k = clamp(k);
  for (const key in a) {
    const va = a[key], vb = b[key] ?? va;
    if (typeof va === 'number') out[key] = lerp(va, vb, k);
    else if (typeof va === 'string') out[key] = mixCol(va, vb, k);
    else if (key === 'pat') { out.pat = {}; for (const p in { ...va, ...vb }) out.pat[p] = lerp(va[p] || 0, vb[p] || 0, k); }
  }
  return out;
}
// A juvenile version of any traits: big head and eyes, short legs and snout, fluffier, ears a little floppy.
function pupOf(tr) {
  return { ...tr, head: tr.head * 1.25, eye: tr.eye * 1.45, eyeRound: Math.min(1, tr.eyeRound + .35), leg: tr.leg * .55, len: tr.len * .6, chest: tr.chest * .78,
    neck: tr.neck * .6, snout: tr.snout * .5, snoutW: Math.min(1, tr.snoutW * 1.2), earL: tr.earL * .85, earW: tr.earW * 1.05,
    earFlop: Math.min(1, tr.earFlop + .3), earFlop2: Math.min(1, tr.earFlop2 + .3), tailL: tr.tailL * .55, tailBush: tr.tailBush * .8,
    shag: Math.min(1.2, tr.shag + .35), legW: tr.legW * .9, pat: { ...tr.pat } };
}
CANIDS.pup = pupOf(CANIDS.wolf);
// Small deterministic individual differences (no two wolves alike). amt ≈ .1 is subtle, .25 is a clearly different animal.
function vary(tr, seed, amt = .12) {
  const r = i => (hash(seed * 7.31 + i * 3.17) - .5) * 2 * amt, o = { ...tr, pat: { ...tr.pat } };
  ['len', 'chest', 'leg', 'neck', 'head', 'snout', 'earL', 'earW', 'tailL', 'tailBush', 'shag', 'eye', 'legW'].forEach((k, i) => { o[k] = tr[k] * (1 + r(i)); });
  o.skull = clamp(tr.skull + r(20) * .5); o.tailCurl = clamp(tr.tailCurl + r(21) * .6);
  o.coat = mixCol(tr.coat, r(30) > 0 ? tr.light : tr.dark, Math.abs(r(30)) * 1.2);
  o.dark = mixCol(tr.dark, tr.coat, Math.abs(r(31)));
  for (const p in o.pat) o.pat[p] = clamp(o.pat[p] * (1 + r(40 + p.length)));
  return o;
}

// ---------- private geometry helpers ----------
// Closed Catmull-Rom loop through P, n samples per span.
function _loop(P, n = 4) {
  const m = P.length, out = [];
  for (let i = 0; i < m; i++) {
    const p0 = P[(i - 1 + m) % m], p1 = P[i], p2 = P[(i + 1) % m], p3 = P[(i + 2) % m];
    for (let k = 0; k < n; k++) {
      const u = k / n, u2 = u * u, u3 = u2 * u;
      out.push([0, 1].map(d => .5 * (2 * p1[d] + (p2[d] - p0[d]) * u + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * u2 + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * u3)));
    }
  }
  return out;
}
// Push points of a closed outline outward along their normals: fringe (zigzag tufts) on the spans listed in `where`
// (fractions 0..1 of the point list), and scallops (curly coat) everywhere.
function _fur(pts, amp, where, curl = 0, step = 1) {
  const n = pts.length, out = [];
  for (let i = 0; i < n; i++) {
    const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
    const f = i / n; let k = 0;
    for (const [s0, s1] of where) if (f >= s0 && f <= s1) k = Math.max(k, Math.sin((f - s0) / (s1 - s0) * Math.PI));
    let push = k * amp * (i % 2 ? 1 : .15) * (.7 + .6 * hash(i * 1.3));
    if (curl > 0) push += curl * amp * .9 * (.5 + .5 * Math.sin(i * 1.9 + hash(i) * .8));
    out.push([pts[i][0] + dy / d * push, pts[i][1] - dx / d * push]);
  }
  return out;
}
// Outline around a path with a width per point (w(s), s = 0..1) and a rounded tip: tails, floppy ears, tongues.
function _band(P, w, tipN = 4) {
  const C = through(P, 5), n = C.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = C[Math.max(0, i - 1)], b = C[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ww = w(i / (n - 1)) / 2;
    L.push([C[i][0] - dy / d * ww, C[i][1] + dx / d * ww]); R.push([C[i][0] + dy / d * ww, C[i][1] - dx / d * ww]);
  }
  const e = C[n - 1], p = C[n - 2], dx = e[0] - p[0], dy = e[1] - p[1], d = Math.hypot(dx, dy) || 1, r = w(1) / 2, tip = [];
  for (let k = 1; k < tipN; k++) { const a = k / tipN * Math.PI; tip.push([e[0] + (dx / d * Math.sin(a) - dy / d * Math.cos(a)) * r, e[1] + (dy / d * Math.sin(a) + dx / d * Math.cos(a)) * r]); }
  return L.concat(tip, R.reverse());
}
// Two-bone IK: joint position for a limb from root R to paw P with bone lengths l1, l2; bend = which side the joint bows to.
function _ik(R, P, l1, l2, bend) {
  let dx = P[0] - R[0], dy = P[1] - R[1], d = Math.hypot(dx, dy) || 1e-6;
  const max = (l1 + l2) * .995; if (d > max) { dx *= max / d; dy *= max / d; d = max; P = [R[0] + dx, R[1] + dy]; }
  const c = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1), a = Math.acos(c), ux = dx / d, uy = dy / d;
  const J = [R[0] + l1 * (ux * Math.cos(a) - bend * uy * Math.sin(a)), R[1] + l1 * (uy * Math.cos(a) + bend * ux * Math.sin(a))];
  return { J, P };
}
const _rot = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
const _add = (a, b) => [a[0] + b[0], a[1] + b[1]];
const _mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const _deg = Math.PI / 180;

// ---------- gaits ----------
// Four legs in order [near hind, near front, far hind, far front]. off = phase offsets, S = stride (× leg), duty = stance
// fraction of the cycle, lift = swing height (× leg), bob = body bob (× leg). Walk is the lateral sequence LH LF RH RF;
// trot moves diagonal pairs together; run is a bound (hinds together, fronts a beat later); sneak is a low slow walk.
const GAITS = {
  walk:  { S: .95, duty: .62, lift: .28, bob: .05, off: [0, .25, .5, .75], neck: 0, crouch: 0 },
  trot:  { S: 1.2, duty: .5, lift: .38, bob: .09, off: [.5, 0, 0, .5], neck: -6, crouch: 0 },
  run:   { S: 1.7, duty: .38, lift: .55, bob: .16, off: [0, .55, .12, .68], neck: -16, crouch: .05 },
  sneak: { S: .6, duty: .75, lift: .15, bob: .02, off: [0, .25, .5, .75], neck: -30, crouch: .55 }
};
// Paw offset [dx, dy] (× leg) for a leg at cycle phase ph (0..1): straight back on the ground, then an arc forward.
function _paw(G, ph) {
  ph = frac(ph);
  if (ph < G.duty) return [G.S / 2 - G.S * ph / G.duty, 0];
  const k = (ph - G.duty) / (1 - G.duty);
  return [lerp(-G.S / 2, G.S / 2, ease(k)), -G.lift * Math.sin(k * Math.PI)];
}

// ---------- pose solve (side view) ----------
// Skeleton in local px: origin = ground point, +x forward, y down. tr is already scaled to px.
function _solve(tr, o) {
  const { len, chest, leg, neck } = tr, L = leg + chest * .5, hl = len / 2;
  const G = GAITS[o.gait] || GAITS.walk, walking = o.walk != null, wk = walking ? o.walk : 0;
  const curl = clamp(o.curl || 0), lie = Math.max(clamp(o.lie || 0), curl), sit = clamp(o.sit || 0) * (1 - lie), crouch = clamp((o.crouch || 0) + (walking ? G.crouch : 0));
  const wst = 1 - sit - lie;
  // roots (hip Hp, shoulder Sp) for each base pose, blended
  const bob = walking ? -G.bob * leg * (o.gait === 'run' ? (.5 + .5 * Math.sin(wk * TAU)) : (.5 + .5 * Math.cos(wk * 2 * TAU))) : 0;
  const HpS = [-len * .34, -L + leg * .45 * crouch + bob], SpS = [len * .32, -L - len * .04 + leg * .5 * crouch + bob];
  const D = Math.hypot(SpS[0] - HpS[0], SpS[1] - HpS[1]);
  const HpQ = [-len * .42, -chest * .55], yS = leg * .85 + chest * .45, dyQ = yS - chest * .55, SpQ = [HpQ[0] + Math.sqrt(Math.max(.1, D * D - dyQ * dyQ)), -yS];
  const HpL = [-len * .36 + curl * len * .08, -chest * .42 - curl * chest * .16], SpL = [len * .3 - curl * len * .14, -chest * .45 - curl * chest * .14];
  const Hp = [HpS[0] * wst + HpQ[0] * sit + HpL[0] * lie, HpS[1] * wst + HpQ[1] * sit + HpL[1] * lie];
  const Sp = [SpS[0] * wst + SpQ[0] * sit + SpL[0] * lie, SpS[1] * wst + SpQ[1] * sit + SpL[1] * lie];
  if (o.gait === 'run' && walking) { const p = .06 * Math.sin(wk * TAU + 1); Sp[1] -= p * len; Hp[1] += p * len; }
  const pitch = Math.atan2(Sp[1] - Hp[1], Sp[0] - Hp[0]), M = _mix(Hp, Sp, .5);
  // paws: standing (with gait), sitting, lying; blended like the roots
  const idle = [-.1, .18, .3, -.26], legs = [];
  for (let i = 0; i < 4; i++) {
    const hind = i % 2 === 0, root = hind ? Hp : Sp, rootS = hind ? HpS : SpS;
    const g = walking ? _paw(G, wk + G.off[i]) : [idle[i], 0];
    const pS = [rootS[0] + g[0] * leg - (hind ? leg * .1 : 0), g[1] * leg];
    const pQ = hind ? [HpQ[0] + leg * (i === 0 ? .58 : .46) + len * .06, 0] : [SpQ[0] + leg * (i === 1 ? .08 : -.1), 0];
    const pL = hind ? [HpL[0] + leg * (i === 0 ? .4 : .25) * (1 - curl * .5), 0] : [SpL[0] + leg * (i === 1 ? .72 : .55) * (1 - curl * .75), 0];
    const paw = [pS[0] * wst + pQ[0] * sit + pL[0] * lie, pS[1] * wst + pQ[1] * sit + pL[1] * lie];
    const tot = L * (hind ? 1.13 : 1.05), l1 = tot * (hind ? .56 : .52), l2 = tot - l1, ik = _ik(root, paw, l1, l2, 1);
    legs.push({ root, joint: ik.J, paw: ik.P, hind, far: i >= 2 });
  }
  // neck and head
  let A = 38 * wst + 62 * sit + 30 * lie - 30 * crouch * wst + (walking ? G.neck : 0), hp = -12 * wst - 8 * sit - 6 * lie + 8 * crouch;
  const hd = clamp(o.head || 0, -1, 1);
  A += hd > 0 ? hd * 46 : hd * 82; hp += hd > 0 ? hd * 62 : hd * 46;
  A = lerp(A, -75, curl); hp = lerp(hp, -18, curl);
  const rl = lerp(hl, len * .43, curl), ch = chest * lerp(1, 1.18, curl), NB = _add(M, _rot([rl * .62, -ch * .18], pitch));
  const headBob = walking ? -bob * .5 : 0, nod = walking && o.gait !== 'run' ? Math.sin(wk * 2 * TAU + 1) * 2.5 : 0;
  const nk = neck * (1 - .35 * curl), tuck = curl > .5;
  const HC = tuck ? _add(M, [rl * .62, ch * .5 - tr.head * .4]) : [NB[0] + nk * Math.cos(A * _deg), NB[1] - nk * Math.sin(A * _deg) + headBob];
  if (tuck) hp = -24;
  const tailRoot = _add(M, _rot([-rl * .78, lerp(-ch * .2, ch * .34, curl)], pitch));
  return { Hp, Sp, M, pitch, hl, rl, ch, legs, NB, HC, A, headPitch: hp + nod, tailRoot, sit, lie, curl, tuck, crouch, wst, walking, G, wk };
}

// ---------- the rig ----------
let CANID_N = 0;
const _scaleTr = (tr, u) => { const t = { ...tr, pat: { ...tr.pat } }; for (const k of ['len', 'chest', 'leg', 'legW', 'neck', 'head', 'snout', 'earL', 'earW', 'tailL']) t[k] = tr[k] * u; return t; };
// A flat silhouette of any pose (shadows on walls, far-off figures): every filled part in one colour, no outlines, no
// face. The rig paints through the global paint()/inkLine(), so they are swapped for the length of one call.
function _silhouette(col, draw) {
  const P = paint, I = inkLine;
  paint = (pts, st = {}) => (st.wash || st.fill) ? P(pts, { wash: col, washOp: 255, ink: null, curv: st.curv }) : undefined;
  inkLine = () => {};
  try { return draw(); } finally { paint = P; inkLine = I; }
}
function canid(x, y, u, o = {}) {
  if (o.sil) return _silhouette(o.sil, () => canid(x, y, u, { ...o, sil: null, emote: null, noShadow: true }));
  const id = o.boilKey ?? ++CANID_N, rs = part => boilSeed(`canid ${id} ${part}`), tr0 = o.tr || CANIDS.wolf;
  const seed = o.seed || 0, breathe = o.breathe === false ? 0 : 1;
  const tr = _scaleTr({ ...tr0, chest: tr0.chest * (1 + .014 * breathe * Math.sin(T * TAU * .3 + seed * 2.1)) }, u);
  const sw = clamp(u / 16, .5, 2.2) * (o.swMul || 1), J = u * .045, dir = o.flip ? -1 : 1;
  const col = tr.coat, dark = tr.dark, light = tr.light, far = mixCol(col, dark, .45), shade = mixCol(col, dark, .32);
  const res = o.view === 'front' ? _front(x, y, u, o, tr, rs, sw, J, col, dark, light, far, shade, seed, dir)
                                : _side(x, y, u, o, tr, rs, sw, J, col, dark, light, far, shade, seed, dir);
  rs('after');
  return res;
}

function _side(x, y, u, o, tr, rs, sw, J, col, dark, light, far, shade, seed, dir) {
  const P = _solve(tr, o), { len, chest, legW, head, shag, curly, pat } = tr, hl = P.hl;
  rs('shadow');
  if (!o.noShadow) paint(ellPts(x + dir * len * .05, y + u * .12, len * .55 + head * .3, u * .4, 22), { fill: PAL.ink, fillOp: 60, bleed: .25, tex: .3, border: .1, ink: null });
  push(); translate(x, y); scale(dir, 1);
  // ----- legs -----
  const leg = (Lg, i) => {
    rs('leg' + i);
    const c = Lg.far ? far : col, w0 = legW * (Lg.hind ? 1.9 : 1.35), w1 = legW * .82, w2 = legW * .62;
    const rootIn = _mix(Lg.root, Lg.joint, -.15);
    const band = _band([rootIn, Lg.joint, Lg.paw], s => s < .5 ? lerp(w0, w1, s * 2) : lerp(w1, w2, (s - .5) * 2), 3);
    const pw = ellPts(Lg.paw[0] + legW * .32, Lg.paw[1] - legW * .26, legW * .66, legW * .3, 12, J * .3);
    const sock = pat.patch > .3 && (i % 3 === 0), hk = seg(P.sit + P.lie, .3, .75);
    if (Lg.hind && !Lg.far && hk > 0) {   // haunch: the folded thigh, a rounded shape resting on the ground
      const hc = [Lg.root[0] + legW * .5, Math.min(Lg.root[1] + chest * .12, -chest * .3)], hx = chest * .4, hy = chest * .3;
      const hp = _fur(ellPts(hc[0], hc[1], hx, hy, 18, J * .5, -.25), u * .1 * (.3 + shag), [[.3, .6]], curly);
      paint(hp, { wash: c, washOp: 255 * hk, ink: null }); if (hk > .35) inkLine(hp.concat([hp[0]]), sw * hk, PAL.ink, 'ink', .4);
    }
    paint(pw, { wash: sock ? light : c, washOp: 255, ink: PAL.ink, sw: sw * .75 });
    paint(band, { wash: c, washOp: 255, ink: null });
    inkLine(band, sw * (Lg.far ? .8 : 1), PAL.ink, 'ink', .4);
  };
  P.legs.filter(l => l.far).forEach((l, i) => leg(l, i + 2));
  // ----- tail (behind the body, or lying along its near side when curled up) -----
  const tailPts = _tail(P, tr, o, seed), tail = () => {
    rs('tail');
    const tw0 = legW * 1.9 * tr.tailBush, tailBand = _band(tailPts, s => tw0 * (.62 + .5 * Math.sin(Math.PI * (.1 + .8 * s))) * (1 - .35 * s * s), 5);
    const tailFur = _fur(tailBand, u * .11 * tr.tailBush * (.6 + shag), [[.05, .45], [.55, .95]], curly, 1);
    paint(tailFur, { wash: col, washOp: 255, ink: null });
    if (pat.tips > .01) { const e = tailPts[tailPts.length - 1]; paint(ellPts(e[0], e[1], tw0 * .5, tw0 * .42, 12, J), { wash: light, washOp: 255 * pat.tips, ink: null }); }
    paint(tailFur, { ink: PAL.ink, sw: sw * .9 });
  };
  if (P.curl <= .5) tail();
  // ----- body: one shape from rump to the head, neck included -----
  rs('body');
  const { rl, ch } = P;
  const F = q => _add(P.M, _rot([q[0] + jit(J), q[1] + jit(J)], P.pitch));
  const nA = P.A * _deg, wN = chest * .44;
  const nT = P.tuck ? F([rl * .92, -ch * .32]) : [P.HC[0] - Math.sin(nA) * wN * .5, P.HC[1] - Math.cos(nA) * wN * .5], nBt = P.tuck ? F([rl * 1.04, -ch * .08]) : [P.HC[0] + Math.sin(nA) * wN * .5, P.HC[1] + Math.cos(nA) * wN * .5];
  const ctrl = [F([-rl * .98, -ch * .1]), F([-rl * .72, -ch * .42]), F([-rl * .15, -ch * .5]), F([rl * .48, -ch * .56]), nT, nBt,
                F([rl * 1.02, ch * .06]), F([rl * .6, ch * .5]), F([-rl * .1, ch * .44]), F([-rl * .62, ch * .3]), F([-rl * .95, ch * .12])];
  const n = 5, dense = _loop(ctrl, n);
  const body = _fur(dense, u * .16 * (.3 + shag), [[6 / 11, 8.2 / 11], [8.6 / 11, 10.4 / 11], [4.9 / 11, 5.9 / 11]], curly);
  paint(body, { wash: col, washOp: 255, ink: null });
  const span = (a, b) => body.slice(Math.round(a * n), Math.round(b * n) + 1);
  if (pat.saddle > .01) paint(_loop(span(1, 3.4).concat([F([rl * .4, ch * .02]), F([-rl * .1, ch * .1]), F([-rl * .55, ch * .02])]), 3), { wash: dark, washOp: 235 * pat.saddle, ink: null });
  if (pat.blaze > .01) paint(_loop(span(5, 8.4).concat([F([-rl * .15, ch * .16]), F([rl * .55, -ch * .05])]), 3), { wash: light, washOp: 255 * pat.blaze, ink: null });
  if (pat.patch > .01) {
    paint(ellPts(...F([rl * .55, -ch * .05]), rl * .38, ch * .3, 16, J * 2, P.pitch - .3), { wash: light, washOp: 255 * pat.patch, ink: null });
    paint(ellPts(...F([-rl * .55, ch * .1]), rl * .3, ch * .26, 14, J * 2, P.pitch + .4), { wash: light, washOp: 255 * pat.patch, ink: null });
  }
  paint(span(7, 10.2).concat([F([-rl * .85, ch * .02]), F([-rl * .5, ch * .16]), F([rl * .1, ch * .28]), F([rl * .7, ch * .34])]), { wash: shade, washOp: 160 * (1 - pat.blaze * .5), ink: null });
  paint(body, { ink: PAL.ink, sw });
  // ----- near legs -----
  P.legs.filter(l => !l.far).forEach((l, i) => leg(l, i));
  if (P.curl > .5) tail();
  // ----- head -----
  const anch = _head(P, tr, o, rs, sw, J, col, dark, light, seed, u);
  pop();
  // emote by the head, in the caller's space
  rs('emote');
  const top = [x + dir * anch.top[0], y + anch.top[1]];
  if (o.emote) emote(o.emote, top[0] + dir * head * .7, top[1] - head * .75, u * .95, o.emoteK ?? 1, o.emoteAge ?? T);
  const S = p => [x + dir * p[0], y + p[1]], tip = tailPts[tailPts.length - 1];
  return { nose: S(anch.nose), mouth: S(anch.mouth), eye: S(anch.eye), top, head: S(P.HC), chest: S(P.Sp), tailTip: S(tip), back: S(_add(P.M, _rot([0, -chest * .5], P.pitch))) };
}

// Tail path: a chain of 5 segments from the rump. o.tail -1 tucked … 0 hanging … 1 high; tr.tailCurl curls it over the back.
function _tail(P, tr, o, seed) {
  const tp = clamp(o.tail ?? 0, -1, 1), curl = tr.tailCurl * (1 - clamp(-tp)), n = 5, segL = tr.tailL / n;
  let th = (tp < 0 ? lerp(156, 78, -tp) : lerp(156, 232, tp)) + curl * (60 - 40 * clamp(-tp)), turn = tp < 0 ? -8 : lerp(9, 0, tp);
  turn = lerp(turn, -40, curl);
  if (P.curl > 0) { th = lerp(th, 12, P.curl); turn = lerp(turn, -20, P.curl); }
  if (P.sit > 0) { th = lerp(th, 172, P.sit); turn = lerp(turn, -5, P.sit); }
  if (P.walking && o.gait === 'run') th = lerp(th, 195, .5);
  if (P.lie > 0 && P.curl < .5) th = lerp(th, 165, P.lie * .7);
  const wag = clamp(o.wag || 0) * 24 * Math.sin(T * TAU * 5.5 + seed), sway = 3.5 * Math.sin(T * TAU * .45 + seed * 1.3) + (P.walking ? 4 * Math.sin(P.wk * TAU) : 0);
  const kick = o.events ? ring(T, o.events, 5, 14) * 22 : 0;
  const pts = [P.tailRoot]; let p = P.tailRoot;
  for (let i = 0; i < n; i++) {
    const s = (i + 1) / n, a = (th + turn * i + (wag + sway + kick) * s * s * 1.6) * _deg;
    p = [p[0] + Math.cos(a) * segL, Math.min(p[1] + Math.sin(a) * segL, -tr.legW * .6 * tr.tailBush)]; pts.push(p);
  }
  return pts;
}

// Ear outline in ear space (+x from the base to the tip). hang 0..1 = the whole ear hangs; fold 0..1 = the tip folds over
// toward +y (the front in side view, outward in front view), like a collie's tipped ears.
function _earPts(len, w, hang, fold, dirY) {
  const p = lerp(1.35, 2.6, Math.max(hang, fold * .7)), S = [0, .15, .3, .45, .55, .68, .8, .9, .97, 1], hx = len * .5, fa = fold * 2.1 * dirY;
  const one = (s, side) => {
    let x = s * len, y = side * w / 2 * (1 - Math.pow(s, p)) - dirY * hang * len * .1 * s * s;
    if (s > .5 && fold > 0) { const k = ease((s - .5) / .5), a = fa * k * .6 + fa * .4 * (s > .5 ? 1 : 0) * k; const dx = x - hx, dy = y; x = hx + dx * Math.cos(a) - dy * Math.sin(a); y = dx * Math.sin(a) + dy * Math.cos(a); }
    return [x, y];
  };
  return S.map(s => one(s, -1)).concat(S.slice(0, -1).reverse().map(s => one(s, 1)));
}

// ---------- head (side view) ----------
// Head space: origin at the skull centre, +x toward the nose, y down, rotated by the head pitch. Returns anchors in local px.
const JAW = { closed: 0, smile: 0, open: .34, pant: .3, howl: .52, carry: .17 };
function _head(P, tr, o, rs, sw, J, col, dark, light, seed, u) {
  const h = tr.head, sk = tr.skull, sn = tr.snout, snW = tr.snoutW, pat = tr.pat, pr = -P.headPitch * _deg;
  const HS = p => _add(P.HC, _rot(p, pr));
  const tipX = h * .38 + sn, yTT = -h * (.06 + .12 * snW), yTB = yTT + h * .42 * snW, hinge = [h * .08, h * .2];
  const m = o.mouth || 'closed', open = (JAW[m] || 0) * (o.mouthK ?? 1);
  const jr = p => _add(hinge, _rot([p[0] - hinge[0], p[1] - hinge[1]], open));
  const ctrl = [[-h * .2, h * .36], [-h * .52, h * .05], [-h * .36, -h * (.36 + .08 * sk)], [h * .02, -h * (.46 + .06 * sk)], [h * (.3 - .04 * sk), -h * (.27 - .08 * sk)],
                [h * .34 + sn * .5, lerp(-h * (.27 - .08 * sk), yTT, .55)], [tipX, yTT], jr([tipX + h * .02, yTB]), jr([h * .36 + sn * .45, h * (.14 + .22 * snW)]), jr([h * .08, h * .34])];
  push(); translate(P.HC[0], P.HC[1]); rotate(pr);
  const jc = p => [p[0] + jit(J * .7), p[1] + jit(J * .7)];
  const dense = _loop(ctrl.map(jc), 5), face = _fur(dense, u * .13 * (.3 + tr.shag), [[0, .13], [.9, 1]], tr.curly);
  const ear = (base, flop, near, k) => {
    rs('ear' + k);
    const perk = clamp(o.perk || 0), back = clamp(o.earsBack ?? (o.mouth === 'howl' ? .35 : 0));
    const flick = Math.max(0, Math.sin(T * 1.9 + seed * 3 + k * 2) - .93) * 14 * 18, kick = o.events ? ring(T, o.events, 6, 16) * 12 : 0;
    const hang = ease(seg(flop, .55, 1)), fold = flop < .6 ? flop / .6 : Math.max(0, 1 - (flop - .6) / .25);
    const ang = lerp(-100 + perk * 22 - back * 70, -262 + back * 30, hang) + flick + kick + Math.sin(T * TAU * .3 + seed + k) * 2;
    const len = tr.earL * (1 - .25 * back * (1 - hang)) * (1 - .1 * perk * hang), w = tr.earW * (1 - hang * .15);
    const pts = _earPts(len, w, hang, fold, 1);
    push(); translate(base[0], base[1]); rotate(ang * _deg);
    const ec = mixCol(col, dark, flop * .75);
    paint(pts, { wash: ec, washOp: 255, ink: null, curv: .25 + flop * .2 });
    if (near && hang < .6) paint(pts.map(([a, b]) => [a * .6 + len * .08, b * .5]), { wash: mixCol(col, light, .55), washOp: 255 * (1 - hang / .6), ink: null });
    if (pat.tips > .01) paint(ellPts(len * .88, 0, len * .16, w * .18, 10), { wash: light, washOp: 200 * pat.tips, ink: null });
    inkLine(pts, sw * .85, PAL.ink, 'ink', .3 + flop * .2);
    pop();
  };
  ear([lerp(-h * .32, -h * .34, ease(seg(tr.earFlop2, .55, 1))), lerp(-h * .3, -h * .22, ease(seg(tr.earFlop2, .55, 1)))], tr.earFlop2, false, 2);
  rs('face');
  paint(face, { wash: col, washOp: 255, ink: null });
  const muz = Math.max(pat.blaze, pat.mask);
  if (muz > .01) paint(_loop([[h * .3, -h * .06], [tipX - h * .06, yTT + h * .05], [tipX, yTB - h * .02], jr([h * .36 + sn * .45, h * (.1 + .22 * snW)]), jr([h * .12, h * .3]), [h * .16, h * .1]].map(jc), 3), { wash: light, washOp: 255 * muz, ink: null });
  if (pat.mask > .01) paint(_loop(dense.slice(5, 24).concat([[h * .26, -h * .16], [h * .05, -h * .02], [-h * .4, h * .04]]), 3), { wash: dark, washOp: 235 * pat.mask, ink: null });
  if (pat.patch > .01) paint(ellPts(h * .12, -h * .2, h * .3, h * .15, 14, J, -.35), { wash: light, washOp: 255 * pat.patch, ink: null });
  if (pat.tips > .01) paint(ellPts(0, h * .18, h * .3, h * .13, 14, J), { wash: light, washOp: 110 * pat.tips, ink: null });
  if (open > .02) paint([hinge, [h * .35 + sn * .45, lerp(hinge[1], yTB, .5) + h * .03], [tipX + h * .02, yTB], jr([tipX + h * .02, yTB + h * .04]), jr([h * .35 + sn * .45, lerp(hinge[1], yTB, .5) + h * .08])], { wash: '#4A1F2A', ink: null, curv: .2 });
  paint(face, { ink: PAL.ink, sw });
  if (tr.curly > .3) { rs('topknot'); paint(_fur(ellPts(h * .02, -h * .5, h * .38, h * .24, 18), u * .12, [], tr.curly), { wash: col, washOp: 255, ink: PAL.ink, sw: sw * .9 }); }
  // mouth line (upper lip) and lip corner
  rs('mouth');
  const sm = m === 'smile' ? 1 : 0, corner = [h * .14, h * .2 - sm * h * .1];
  const lip = [[tipX - h * .02, yTB - h * .01], [h * .35 + sn * .45, lerp(hinge[1], yTB, .5) + h * .03], corner];
  if (sm) lip.push([h * .06, h * .1]);
  inkLine(lip, sw * .85, PAL.ink, 'ink', .5);
  if (m === 'pant') {
    rs('tongue');
    const jm = jr([h * .3 + sn * .5, h * (.12 + .2 * snW)]), wob = Math.sin(T * TAU * 2.2 + seed) * h * .04;
    paint(_band([jm, [jm[0] + h * .16, jm[1] + h * .14], [jm[0] + h * .2, jm[1] + h * .4 + wob]], s => h * .2 * (1 - .2 * s), 4), { wash: PAL.rose, washOp: 255, ink: PAL.ink, sw: sw * .6 });
  }
  // nose
  paint(ellPts(tipX - h * .05, yTT + h * .06, h * (.08 + .08 * snW), h * .09, 12, J * .5), { wash: PAL.ink, ink: null });
  paint(ellPts(tipX - h * .08, yTT + h * .03, h * .025, h * .02, 6), { wash: PAL.cream, washOp: 200, ink: null });
  // eye and brow
  rs('eye');
  push(); translate(h * .17, -h * .1); _eye(tr.eye * h, o, tr, sw, 1, seed, col); pop();
  ear([lerp(-h * .1, -h * .2, ease(seg(tr.earFlop, .55, 1))), lerp(-h * .38, -h * .26, ease(seg(tr.earFlop, .55, 1)))], tr.earFlop, true, 1);
  rs('prop');
  if (o.mouthProp) { push(); translate(tipX - h * .22, yTB + h * .05 + open * h * .3); o.mouthProp(u, sw); pop(); }
  pop();
  return { nose: HS([tipX - h * .04, yTT + h * .06]), mouth: HS([tipX - h * .22, yTB + h * .06]), eye: HS([h * .17, -h * .1]), top: HS([-h * .05, -h * .5]) };
}

// One eye around its centre. sx = +1 when the nose is toward +x (side view / front-view right eye), -1 for the mirror.
// eyes: open | closed | happy | wide | sleepy | worried. Blinks are seeded so no two animals blink together.
function _eye(r, o, tr, sw, sx, seed, col) {
  let e = o.eyes || 'open';
  const blink = ((T * .9 + seed * 1.7) % 3.4) < .11;
  if (blink && ['open', 'wide', 'worried'].includes(e)) e = 'closed';
  const rnd = tr.eyeRound, wide = e === 'wide' ? 1.3 : e === 'worried' ? 1.1 : 1;
  const rx = r * (1.4 - .4 * rnd) * wide, ry = r * (.62 + .38 * rnd) * wide;
  const lk = Array.isArray(o.look) ? o.look : [o.look || 0, 0];
  const line = (pts, w = 1, c = .5) => inkLine(pts, sw * w, PAL.ink, 'ink', c);
  if (e === 'closed') line([[-rx, ry * .05], [0, ry * .55], [rx, ry * .05]], 1.1, .6);
  else if (e === 'happy') line([[-rx, ry * .35], [0, -ry * .65], [rx, ry * .35]], 1.15, .6);
  else {
    // amber almond with a thin ring for wolves; round dog eyes are one dark disc with almost no ring
    paint(ellPts(0, 0, rx, ry, 16, 0, sx * .16 * (1 - rnd)), { wash: tr.iris, washOp: 255, ink: PAL.ink, sw: sw * (.55 - .38 * rnd) });
    const pr = r * (.42 + .3 * rnd) * (e === 'wide' ? .8 : 1), px = lk[0] * rx * .3 * sx, py = (lk[1] + (e === 'worried' ? -.3 : 0)) * ry * .3;
    paint(ellPts(px, py, pr * .8, pr, 12), { wash: mixCol(PAL.ink, tr.iris, rnd * .25), ink: null });
    // catchlights: one clear cream spot up-front, a tiny one opposite
    paint(ellPts(px - pr * .38 * sx, py - pr * .42, r * (.24 + .1 * rnd), r * (.2 + .08 * rnd), 10), { wash: PAL.cream, washOp: 250, ink: null });
    paint(ellPts(px + pr * .42 * sx, py + pr * .38, r * .1, r * .085, 6), { wash: PAL.cream, washOp: 210, ink: null });
    if (e === 'sleepy') {
      paint([[-rx * 1.2, -ry * 1.3], [rx * 1.2, -ry * 1.3], [rx * 1.15, ry * .05], [0, ry * .22], [-rx * 1.15, ry * .05]], { wash: col, washOp: 255, ink: null });
      line([[-rx * 1.05, ry * .02], [0, ry * .24], [rx * 1.05, ry * .02]], 1, .5);
    }
  }
  // brow: well above the eye, never across it. Worried raises the inner end (toward the nose). Round-eyed dogs get a
  // short light brow; tr.brow replaces it with 2–3 separate bristles fanning up.
  const by = -ry - r * (.8 + .35 * rnd), inner = e === 'worried' ? -r * .7 : e === 'happy' ? -r * .2 : 0, outer = e === 'worried' ? r * .15 : e === 'sleepy' ? r * .3 : 0;
  const bl = rx * (1.1 - .4 * rnd), b0 = [-sx * bl, by + outer], b1 = [sx * bl, by + inner - (e === 'sleepy' ? -r * .3 : 0)];
  if (tr.brow > .05) {
    for (let k = 0; k < 3; k++) { const p = _mix(b0, b1, .15 + k * .35), q = [p[0] - sx * r * (.25 + .2 * hash(k + seed)), p[1] - r * (.7 + .3 * hash(k * 3 + 1)) * tr.brow]; line([[p[0] + sx * r * .08, p[1] + r * .1], q], .95, 0); }
  } else line([b0, b1], .85 - .35 * rnd, .3);
}

// ---------- front view ----------
// A drawn key view for close-ups: sitting (sit 1) or standing, head up/down, the head tilt, both eyes and ears.
function _front(x, y, u, o, tr, rs, sw, J, col, dark, light, far, shade, seed, dir) {
  const { leg, chest, legW, neck, skull: sk, snoutW, pat } = tr, h = tr.head * 1.2, sn = tr.snout;
  const sit = Math.max(clamp(o.sit || 0), clamp(o.lie || 0)), crouch = clamp(o.crouch || 0) * (1 - sit), hd = clamp(o.head || 0, -1, 1);
  const yTop = -(leg * (1 - .12 * sit - .4 * crouch) + chest * .5), yBot = -(leg * .85 * (1 - sit) * (1 - .4 * crouch)) + chest * .12 * (1 - sit);
  const wS = chest * .56, wB = chest * .6 * (1 + .22 * sit), wBot = chest * .5 * (1 + .55 * sit), wN = chest * .4;
  const jc = p => [p[0] + jit(J), p[1] + jit(J)];
  rs('shadow');
  if (!o.noShadow) paint(ellPts(x, y + u * .12, chest * .9, u * .4, 22), { fill: PAL.ink, fillOp: 60, bleed: .25, tex: .3, border: .1, ink: null });
  push(); translate(x, y); scale(dir, 1);
  // tail (behind): a curl peeking out beside the haunch, or a straight tail lying on the ground
  rs('tail');
  const wag = clamp(o.wag || 0) * Math.sin(T * TAU * 5.5 + seed) * chest * .3 + Math.sin(T * TAU * .45 + seed) * chest * .05;
  const tw = legW * 1.2 * tr.tailBush, curlT = tr.tailCurl * (1 - clamp(-(o.tail || 0)));
  const tailP = curlT > .3 ? [[chest * .5, -chest * .12], [chest * .82 + wag * .5, -chest * .5], [chest * .6 + wag, -chest * .95]]
                           : [[chest * .5, -chest * .1], [chest * .95, chest * .05 - leg * .2 * (1 - sit)], [chest * 1.5 + wag, chest * .08 - leg * .35 * (1 - sit)]];
  const tailB = _fur(_band(tailP, s => tw * (.7 + .4 * Math.sin(Math.PI * (.1 + .8 * s))) * (1 - .3 * s * s), 5), u * .1 * tr.tailBush * (.6 + tr.shag), [[.05, .45], [.55, .95]], tr.curly);
  paint(tailB, { wash: col, washOp: 255, ink: PAL.ink, sw: sw * .9 });
  // hind legs: haunches when sitting, columns behind the front legs when standing
  for (const s of [-1, 1]) {
    rs('hind' + s);
    if (sit > .3) paint(_fur(ellPts(s * chest * .58 * sit, -chest * .3, chest * .4, chest * .36, 18, J), u * .12 * (.3 + tr.shag), [[.1, .4]], tr.curly), { wash: col, washOp: 255 * seg(sit, .3, .6), ink: PAL.ink, sw });
    if (sit < .7) paint(ribbon([[s * chest * .45, yTop + chest * .2], [s * chest * .5, -leg * .4], [s * chest * .5, -legW * .2]], legW * 1.1, legW * .9), { wash: far, washOp: 255 * (1 - seg(sit, .4, .7)), ink: PAL.ink, sw: sw * .8 });
  }
  // body: one shape, neck included
  rs('body');
  const yNeck = yTop - neck * .6;
  const ctrl = [[-wN, yNeck], [-wS, yTop + chest * .12], [-wB, lerp(yTop, yBot, .55)], [-wBot, yBot - chest * .05], [-wBot * .5, yBot + chest * .06], [wBot * .5, yBot + chest * .06],
                [wBot, yBot - chest * .05], [wB, lerp(yTop, yBot, .55)], [wS, yTop + chest * .12], [wN, yNeck]].map(jc);
  const body = _fur(_loop(ctrl, 5), u * .15 * (.3 + tr.shag), [[.25, .75]], tr.curly);
  paint(body, { wash: col, washOp: 255, ink: null });
  if (pat.blaze > .01) paint(_loop([[-wN * .55, yNeck + neck * .1], [wN * .55, yNeck + neck * .1], [wS * .55, lerp(yTop, yBot, .4)], [0, yBot - chest * .02], [-wS * .55, lerp(yTop, yBot, .4)]].map(jc), 4), { wash: light, washOp: 255 * pat.blaze, ink: null });
  if (pat.patch > .01) paint(ellPts(wS * .45, lerp(yTop, yBot, .35), wS * .38, chest * .3, 14, J * 2, .3), { wash: light, washOp: 255 * pat.patch, ink: null });
  paint(body, { ink: PAL.ink, sw });
  // front legs and paws
  for (const s of [-1, 1]) {
    rs('front' + s);
    const px = s * chest * .3, bendK = crouch * leg * .3;
    const band = ribbon([[px * .9, yTop + chest * .25], [px + s * bendK, -leg * .5 * (1 - sit * .1)], [px, -legW * .25]], legW * 1.25, legW * .9);
    const sock = pat.patch > .3 && s > 0;
    paint(ellPts(px, -legW * .28, legW * .7, legW * .32, 12, J * .3), { wash: sock ? light : col, washOp: 255, ink: PAL.ink, sw: sw * .75 });
    paint(band, { wash: col, washOp: 255, ink: null }); inkLine(band, sw, PAL.ink, 'ink', .4);
    if (sit > .3) paint(ellPts(s * chest * .62, -legW * .25, legW * .72, legW * .34, 12, J * .3), { wash: col, washOp: 255 * seg(sit, .3, .6), ink: PAL.ink, sw: sw * .75 });
  }
  // head group: pivots at the neck base for the tilt
  rs('head');
  const HC = [0, yNeck - h * .42 + hd * (hd > 0 ? -h * .12 : h * .1)], tilt = (o.tilt || 0) * .42;
  push(); translate(0, yNeck + neck * .1); rotate(tilt); translate(0, HC[1] - (yNeck + neck * .1));
  const hu = clamp(hd), hdn = clamp(-hd), mw = h * (.2 + .26 * snoutW), mY = -h * .08 - hu * h * .3 + hdn * h * .1, eyeY = -h * .19 + hu * h * .14 - hdn * h * .08, mB = h * .4 + sn * .3 * (1 - .4 * sk), noseY = mY + mB * lerp(.64, .1, hu);
  const cheek = h * (.5 + .04 * sk), chin = h * (.12 + .14 * sk);
  const faceC = [[0, -h * .5], [h * .42, -h * .36], [cheek, -h * .08], [h * (.36 + .06 * sk), h * .28], [chin, h * .46], [-chin, h * .46], [-h * (.36 + .06 * sk), h * .28], [-cheek, -h * .08], [-h * .42, -h * .36]].map(jc);
  const face = _fur(_loop(faceC, 5), u * .14 * (.4 + tr.shag), [[.2, .42], [.58, .8]], tr.curly);
  const ear = (s, flop, k) => {
    rs('ear' + k);
    const perk = clamp(o.perk || 0), back = clamp(o.earsBack ?? (o.mouth === 'howl' ? .35 : 0));
    const flick = Math.max(0, Math.sin(T * 1.9 + seed * 3 + k * 2) - .93) * 14 * 18 * s, kick = o.events ? ring(T, o.events, 6, 16) * 12 * s : 0;
    const hang = ease(seg(flop, .55, 1)), fold = flop < .6 ? flop / .6 : Math.max(0, 1 - (flop - .6) / .25);
    const up = -90 + s * (16 - perk * 10 + back * 62) + (s < 0 ? 360 : 0), down = 90 + s * (-18 + back * 45);   // each ear swings outward, never across the face
    const ang = lerp(up, down, ease(seg(flop, .5, .8))) + flick + kick;
    const len = tr.earL * .9 * (1 - .22 * back * (1 - hang)), w = tr.earW * (1 - hang * .15);
    const pts = _earPts(len, w, Math.max(hang, .12), fold, s);
    push(); translate(s * lerp(h * .33, h * .52, hang), lerp(-h * .36, -h * .16, hang)); rotate(ang * _deg);
    paint(pts, { wash: mixCol(col, dark, flop * .75), washOp: 255, ink: null, curv: .25 + flop * .2 });
    if (hang < .7) paint(pts.map(([a, b]) => [a * .62 + len * .1, b * .55]), { wash: mixCol(col, light, .55), washOp: 255 * (1 - hang / .7), ink: null });
    if (pat.tips > .01) paint(ellPts(len * .88, 0, len * .16, w * .18, 10), { wash: light, washOp: 200 * pat.tips, ink: null });
    inkLine(pts, sw * .85, PAL.ink, 'ink', .3 + flop * .2);
    pop();
  };
  if (tr.earFlop2 < .75) ear(-1, tr.earFlop2, 2);
  if (tr.earFlop < .75) ear(1, tr.earFlop, 1);
  paint(face, { wash: col, washOp: 255, ink: null });
  if (pat.mask > .01) paint(_loop([[-h * .46, -h * .2], [0, -h * .52], [h * .46, -h * .2], [h * .3, h * .02], [h * .15, -h * .16], [0, -h * .04], [-h * .15, -h * .16], [-h * .3, h * .02]].map(jc), 3), { wash: dark, washOp: 235 * pat.mask, ink: null });
  if (pat.patch > .01) paint(ellPts(h * .22, -h * .12, h * .24, h * .3, 14, J, .2), { wash: light, washOp: 255 * pat.patch, ink: null });
  paint(face, { ink: PAL.ink, sw });
  if (tr.curly > .3) { rs('topknot'); paint(_fur(ellPts(0, -h * .5, h * .42, h * .24, 18), u * .12, [], tr.curly), { wash: col, washOp: 255, ink: PAL.ink, sw: sw * .9 }); }
  // muzzle, nose, mouth
  rs('mouth');
  const m = o.mouth || 'closed', open = (JAW[m] || 0) * (o.mouthK ?? 1) / .34, muz = Math.max(pat.blaze, pat.mask);
  const mzC = [[0, mY + h * .05], [mw * .5, mY + h * .08], [mw * .9, mY + mB * .35], [mw, mY + mB * .66], [mw * .72, mY + mB * .94], [0, mY + mB + h * .02], [-mw * .72, mY + mB * .94], [-mw, mY + mB * .66], [-mw * .9, mY + mB * .35], [-mw * .5, mY + h * .02]].map(jc);
  paint(_loop(mzC, 4), { wash: muz > .01 ? mixCol(col, light, muz) : col, washOp: 255, ink: PAL.ink, sw: sw * .8 });
  if (open > .05) {
    if (m === 'howl') paint(ellPts(0, noseY + h * .21, mw * .3, h * .1 * Math.min(open, 1.2), 14, J * .5), { wash: '#4A1F2A', ink: PAL.ink, sw: sw * .6 });
    else paint(ellPts(0, noseY + h * .24, mw * .5, h * .12 * Math.min(open, 1), 14, J * .5), { wash: '#4A1F2A', ink: PAL.ink, sw: sw * .6 });
    if (m === 'pant') { rs('tongue'); const wob = Math.sin(T * TAU * 2.2 + seed) * h * .03; paint(_band([[0, noseY + h * .24], [0, noseY + h * .4], [wob, noseY + h * .62]], s => mw * .55 * (1 - .15 * s), 4), { wash: PAL.rose, washOp: 255, ink: PAL.ink, sw: sw * .6 }); }
  } else {
    const smile = m === 'smile' ? h * .08 : 0;
    inkLine([[-mw * .72, noseY + h * .2 - smile], [-mw * .3, noseY + h * .26], [0, noseY + h * .18], [mw * .3, noseY + h * .26], [mw * .72, noseY + h * .2 - smile]], sw * .8, PAL.ink, 'ink', .5);
    inkLine([[0, noseY + h * .07], [0, noseY + h * .18]], sw * .7, PAL.ink, 'ink', 0);
  }
  paint(ellPts(0, noseY, h * (.11 + .1 * snoutW), h * .095, 12, J * .5), { wash: PAL.ink, ink: null });
  paint(ellPts(-h * .04, noseY - h * .03, h * .03, h * .02, 6), { wash: PAL.cream, washOp: 200, ink: null });
  // eyes (the right eye's nose side is -x)
  rs('eyes');
  for (const s of [-1, 1]) { push(); translate(s * h * .29, eyeY); _eye(tr.eye * h, o, tr, sw, -s, seed + (s > 0 ? 0 : .01), col); pop(); }
  if (tr.earFlop2 >= .75) ear(-1, tr.earFlop2, 2);
  if (tr.earFlop >= .75) ear(1, tr.earFlop, 1);
  rs('prop');
  if (o.mouthProp) { push(); translate(0, noseY + h * .22); o.mouthProp(u, sw); pop(); }
  pop();
  pop();
  rs('emote');
  const top = [x, y + HC[1] - h * .5];
  if (o.emote) emote(o.emote, top[0] + dir * h * .75, top[1] - h * .6, u * .95, o.emoteK ?? 1, o.emoteAge ?? T);
  const S = p => [x + dir * p[0], y + p[1]], tp = tailP[tailP.length - 1];
  return { nose: S([0, HC[1] + noseY]), mouth: S([0, HC[1] + noseY + h * .2]), eye: S([h * .29, HC[1] + eyeY]), top, head: S(HC), chest: S([0, lerp(yTop, yBot, .4)]), tailTip: S(tp), back: S([0, yTop]) };
}

// ---------- emotes ----------
// Adapted from clawd.js (Claude Animation Base, MIT, (c) 2026 John Heibel): painted reaction marks that pop in by the head.
function emote(kind, x, y, s, k = 1, age = T) {
  const p = backOut(k); if (p < .02) return;
  const sw = clamp(s / 15, .4, 2), P = pts => pts.map(([a, b]) => [a * s, b * s]);
  const dot = (dx, col) => paint(ellPts(dx, 1.25 * s, .42 * s, .42 * s, 12), { wash: col, ink: PAL.ink, sw: sw * .7 });
  const bang = (dx, col) => {
    push(); translate(dx, 0); rotate(.1 + .08 * Math.sin(age * 16) * Math.exp(-age * 3));
    paint(P([[-.62, -2.3], [.62, -2.3], [.22, .45], [-.22, .45]]), { wash: col, fill: PAL.cream, fillOp: 70, ink: PAL.ink, sw: sw * .8, curv: .25 }); dot(0, col);
    pop();
  };
  const quest = (dx, col) => {
    push(); translate(dx, 0); rotate(-.08 + .08 * Math.sin(age * 12) * Math.exp(-age * 3));
    paint(ribbon(P([[-1, -1.3], [-.55, -2.15], [.35, -2.3], [1, -1.6], [.7, -.75], [.05, -.3], [0, .4]]), .75 * s, .5 * s), { wash: col, fill: PAL.cream, fillOp: 60, ink: PAL.ink, sw: sw * .8 });
    dot(0, col); pop();
  };
  push(); translate(x, y); scale(p);
  switch (kind) {
    case '!': bang(0, PAL.ochre); break;
    case '?': quest(0, PAL.sky); break;
    case '!!': bang(-.8 * s, PAL.ochre); bang(.9 * s, PAL.ochre); break;
    case '!?': bang(-.9 * s, PAL.ochre); quest(1 * s, PAL.sky); break;
    case 'zzz': for (let i = 0; i < 3; i++) {
      const ph = frac(age * .4 + i / 3), a = Math.sin(ph * Math.PI), zs = (.8 + ph * .7) * s * Math.min(1, a * 1.6);
      if (a < .12) continue;
      const zx = ph * 2.6 * s, zy = -ph * 4.2 * s, Z = [[-.6, -.6], [.6, -.6], [.6, -.28], [-.12, .3], [.6, .3], [.6, .6], [-.6, .6], [-.6, .28], [.12, -.3], [-.6, -.3]];
      push(); translate(zx, zy); rotate(-.15 + .1 * Math.sin(age * 2 + i));
      paint(Z.map(([a, b]) => [a * zs, b * zs]), { wash: PAL.cream, fill: PAL.sky, fillOp: 70, ink: PAL.ink, sw: sw * .7 });
      pop();
    } break;
    case 'sweat': for (const [dx, dy, r] of [[0, 0, 1], [1.6, 1.4, .7]])
      paint(P([[dx, dy - 1.6 * r], [dx + .9 * r, dy + .2], [dx, dy + .9 * r], [dx - .9 * r, dy + .2]]), { wash: PAL.sky, fill: '#FFFFFF', fillOp: 60, ink: PAL.ink, sw: sw * .6, curv: .7 });
      break;
    case 'spark': {
      const tw = 1 + .15 * Math.sin(age * 12);
      paint(starPts(0, 0, 1.6 * s * tw), { wash: PAL.cream, fill: PAL.ochre, fillOp: 80, ink: PAL.ink, sw: sw * .5 });
      paint(starPts(1.9 * s, 1.2 * s, .8 * s / tw), { wash: PAL.ochre, ink: PAL.ink, sw: sw * .4 });
      break;
    }
    case 'heart': paint(heartPts(0, 0, s * 1.8 * (1 + .12 * pulse(age + OFF))), { wash: '#E2476E', fill: PAL.rose, fillOp: 90, ink: PAL.ink, sw: sw * .6 }); break;
    case 'hearts': for (let i = 0; i < 3; i++) {
      const ph = frac(age * .55 + i / 3), a = Math.sin(ph * Math.PI); if (a < .1) continue;
      paint(heartPts((Math.sin(ph * 6 + i * 2) * .7 + i * .7 - .7) * s, -ph * 3.8 * s, s * (.5 + .6 * a)), { wash: '#E2476E', fill: PAL.rose, fillOp: 90, ink: PAL.ink, sw: sw * .5 });
    } break;
    case 'music': {
      const b = Math.sin(age * 5) * .3 * s;
      push(); translate(0, b); rotate(.1 * Math.sin(age * 5));
      paint(ellPts(0, 1.2 * s, .7 * s, .5 * s, 12, 0, -.3), { wash: PAL.ink, ink: null });
      inkLine(P([[.6, 1.1], [.6, -1.6], [1.6, -1]]), sw * .8, PAL.ink, 'ink', 0);
      pop();
      const b2 = Math.sin(age * 5 + 2) * .3 * s;
      paint(ellPts(2.2 * s, 2.2 * s + b2, .45 * s, .33 * s, 10, 0, -.3), { wash: PAL.ink, ink: null });
      inkLine([[2.6 * s, 2.15 * s + b2], [2.6 * s, .6 * s + b2]], sw * .6, PAL.ink, 'ink', 0);
      break;
    }
    case 'dots': for (let i = 0; i < 3; i++) {
      const ph = frac(age / 1.8), q = backOut(clamp((ph - i * .22) * 6)); if (q < .02) continue;
      paint(ellPts((i - 1) * 1.3 * s, 0, .42 * s * q, .42 * s * q, 10), { wash: PAL.ink, ink: null });
    } break;
    case 'stars': for (let i = 0; i < 3; i++) {
      const a = age * 5 + i * TAU / 3, d = .75 + .25 * Math.sin(a);
      paint(starPts(Math.cos(a) * 4.2 * s, Math.sin(a) * s, .75 * s * d, .45, 5, age * 3), { wash: PAL.ochre, fill: PAL.cream, fillOp: 60, ink: PAL.ink, sw: sw * .5 });
    } break;
    case 'bulb': {
      const gl = .5 + .5 * Math.sin(age * 10);
      glow(0, -1.4 * s, 4.5 * s, '#FFD27A', .75 + .25 * gl);
      for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .45, r0 = 1.6 * s, r1 = (2.2 + .4 * gl) * s; inkLine([[Math.cos(a) * r0, -1.4 * s + Math.sin(a) * r0], [Math.cos(a) * r1, -1.4 * s + Math.sin(a) * r1]], sw * .8, PAL.ochre, 'ink', 0); }
      paint(ellPts(0, -1.4 * s, 1.15 * s, 1.2 * s, 16), { wash: '#FFE68A', fill: PAL.cream, fillOp: 90, ink: PAL.ink, sw: sw * .7 });
      paint(rectPts(-.5 * s, -.3 * s, s, .8 * s), { wash: '#9A93A8', ink: PAL.ink, sw: sw * .6 });
      break;
    }
    case 'cloud': {
      const bob = Math.sin(age * 2) * .15 * s, c = [];
      for (let i = 0; i < 40; i++) {
        const a = i / 40 * TAU, up = Math.sin(a) < 0, r = up ? 1 + .38 * Math.pow(Math.abs(Math.sin(a * 3)), .6) : 1;
        c.push([Math.cos(a) * 2.8 * s * (up ? r * .92 : 1), bob - .2 * s + Math.sin(a) * (up ? 1.35 : .7) * s * r]);
      }
      for (let i = 0; i < 6; i++) { const ph = frac(age * 2.4 + hash(i)), rx = (-2 + i * .8) * s, ry = (.7 + ph * 2) * s; inkLine([[rx, ry], [rx - .12 * s, ry + .7 * s]], sw * 1.1, mixCol(PAL.sky, PAL.indigo, .3), 'ink', 0); }
      paint(c, { wash: '#A3A8C4', fill: PAL.indigo, fillOp: 70, bleed: .1, ink: PAL.ink, sw: sw * .8, curv: .4 });
      break;
    }
  }
  pop();
}
function heartPts(cx, cy, r, n = 22) {
  const p = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; p.push([cx + 16 * Math.pow(Math.sin(a), 3) * r / 16, cy - (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * r / 16]); } return p;
}

// A drawn turn for a side-view animal: side → front (for dur s) → side facing the other way, like a cartoon turnaround.
// Spread it into canid(): canid(x, y, u, { ...o, ...canidTurn(t, t0, true) }) turns to face left at t0.
function canidTurn(t, t0, toLeft, dur = .17) { return { view: t > t0 && t < t0 + dur ? 'front' : 'side', flip: t >= t0 + dur ? toLeft : !toLeft }; }
