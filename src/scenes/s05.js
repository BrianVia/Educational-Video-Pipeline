// s05 Generation after generation: the whole scene lives in Biscuit's album. Ember's grown pups are a page; every page
// turn is one generation. Camp pages show the wolves sitting a little closer to the fire on average (a few careful ones
// always stay out in the dark), then portrait pages change so slightly that two neighbours look the same, until the
// first page (a wolf) sits beside a page thousands of generations later (an early village dog). EVOLUTION, a flipbook
// of the pages between, then a painted family tree: one trunk of ancient wolves, wild wolves on one branch, dogs on the
// other, ending with a small Biscuit. Today's wolves are cousins, not ancestors.
(() => {
  const [S0, S1] = S('s05');
  // ---- album geometry (matches album()/_photoRect in props.js; same placement as s02) ----
  const A = { cx: 1150, cy: 600 }, PW = 520, PH = 760, GAP = 10, ROT = -.03;
  const PAGE_L = [A.cx - GAP - PW, A.cy - PH / 2], PAGE_R = [A.cx + GAP, A.cy - PH / 2];
  const photoRect = ([x, y]) => [x + PW * .13, y + PH * .11, PW * .74, Math.min(PW * .74 * 1.15, PH * .64)];
  const albumRot = ([x, y]) => { const c = Math.cos(ROT), s = Math.sin(ROT), dx = x - A.cx, dy = y - A.cy; return [A.cx + dx * c - dy * s, A.cy + dx * s + dy * c]; };
  const [pxR, pyR, pwR, phR] = photoRect(PAGE_R), [pxL, pyL] = photoRect(PAGE_L);
  const RC = albumRot([pxR + pwR / 2, pyR + phR / 2]), SC = albumRot([(pxL + pxR + pwR) / 2, pyR + phR / 2]);   // right photo centre, spread centre

  // ---- words ----
  const tInherit = word('s05a', 'inherit'), tCalm = word('s05a', 'calm'), tNext = word('s05b', 'next'), tMore = word('s05b', 'more');
  const tNext2 = word('s05c', 'next'), tNext3 = word('s05c', 'next', 1), tNobody = word('s05d', 'nobody'), tPups = word('s05d', 'pups');
  const tAgain = word('s05d', 'again'), tAgain2 = word('s05d', 'again', 1), tLittle = word('s05e', 'little'), tLittle2 = word('s05e', 'little', 1);
  const tTraits = word('s05e', 'traits'), tChanged = word('s05e', 'changed'), tSpot = word('s05f', 'spot'), tHard = word('s05g', 'hard'), tSame = word('s05g', 'same');
  const tCompare = word('s05h', 'compare'), tFirst = word('s05h', 'first'), tThou = word('s05h', 'thousands'), tLater = word('s05h', 'later');
  const tDiff = word('s05i', 'difference'), tEvo = word('s05j', 'evolution'), tSmall = word('s05j', 'small'), tGens = word('s05j', 'generations');
  const tMean = word('s05k', 'meanwhile'), tWild0 = word('s05k', 'wolves'), tWild = word('s05k', 'wild'), tSo = word('s05k', 'so'), tBisc = word('s05k', "biscuit's"), tCous = word('s05k', 'cousins');

  // ---- traits: ancient wolves, and the early village dog they slowly become (smaller, rounder face, softer ears,
  // curled tail, patchy coat; not Biscuit, not a breed) ----
  const ANC = { ...CANIDS.wolf, coat: '#8E8478', dark: '#4E4640', light: '#E6E0D6' };
  const VILLAGE = { ...CANIDS.wolf, len: 6, chest: 2.9, leg: 3, legW: .9, neck: 2.1, head: 2.8, skull: .6, snout: 1.35, snoutW: .62, earL: 1.4, earW: 1, earFlop: .5, earFlop2: .45,
    tailL: 4, tailBush: .85, tailCurl: .75, shag: .4, eye: .14, eyeRound: .5, iris: '#6B4A2A', coat: '#B9946A', dark: '#5C4632', light: '#EFE3CF', pat: { patch: .8, blaze: .5, saddle: 0, mask: 0, tips: 0 } };
  const pK = k => vary(mixTraits(ANC, VILLAGE, k), 7, .04);          // one lineage: only k changes between pages
  const GROWN = [0, 1, 2].map(i => vary({ ...CANIDS.ember, pat: { ...CANIDS.ember.pat, blaze: .9 } }, 50 + i, .08));

  // ---- shared painting helpers ----
  function clipRect(P, x, y, w, h) {
    let out = P;
    for (const [ax, v, sg] of [[0, x, 1], [0, x + w, -1], [1, y, 1], [1, y + h, -1]]) {
      const inp = out; out = [];
      const inside = p => sg * (p[ax] - v) >= 0, cross = (a, b) => { const k = (v - a[ax]) / (b[ax] - a[ax]); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; };
      for (let i = 0; i < inp.length; i++) { const a = inp[(i + inp.length - 1) % inp.length], b = inp[i]; if (inside(b)) { if (!inside(a)) out.push(cross(a, b)); out.push(b); } else if (inside(a)) out.push(cross(a, b)); }
      if (!out.length) return out;
    }
    return out;
  }
  // a night valley inside a photo window: sky, stars, far hills, snow. Everything clipped to the window (flat washes).
  function backdrop(px, py, pw, ph, key) {
    boilSeed('backdrop ' + key);
    const P = (pts, st) => { const c = clipRect(pts, px, py, pw, ph); if (c.length > 2) paint(c, { ink: null, ...st }); };
    paint(rectPts(px, py, pw, ph, 1), { wash: PAL.night, ink: null });
    P(ellPts(px + pw * .3, py - ph * .1, pw * .8, ph * .35, 24), { wash: PAL.indigo, washOp: 110 });
    for (let i = 0; i < 12; i++) { const x = px + hash(i + 11) * pw, y = py + hash(i + 101) * ph * .25, tw = .55 + .45 * Math.sin(T * (1.6 + 2 * hash(i + 300)) + i); P(starPts(x, y, 1.6 + 2 * hash(i + 200) * tw, .35, 4), { wash: PAL.cream, washOp: 140 + 110 * tw }); }
    P(ellPts(px + pw * .2, py + ph * .34, pw * .55, ph * .07, 30), { wash: mixCol(PAL.dusk, PAL.snowSh, .5) });
    P(ellPts(px + pw * .8, py + ph * .33, pw * .6, ph * .08, 30), { wash: mixCol(PAL.dusk, PAL.snowSh, .4) });
    for (let i = 0; i < 9; i++) { const x = px + hash(i + 600) * pw, h = ph * (.03 + .03 * hash(i + 620)), y = py + ph * (.3 + .03 * hash(i + 640)); P([[x, y - h], [x + h * .25, y], [x - h * .25, y]], { wash: mixCol(PAL.pine, PAL.night, .45) }); }
    P(ellPts(px + pw * .5, py + ph * 1.3, pw * 1.2, ph, 40), { wash: mixCol(PAL.snow, PAL.dusk, .18) });
    P(ellPts(px + pw * .5, py + ph * .55, pw * .7, ph * .12, 30), { wash: mixCol(PAL.snowSh, PAL.indigo, .25), washOp: 70 });
  }
  // amber pool of firelight, clipped to the window (firelightRing's bleed would spill onto the page)
  const firePool = (px, py, pw, ph, fx, fy, r, t) => { const f = 1 + .03 * Math.sin(onTwos(t) * 23); glow(fx, fy, r * 1.1 * f, PAL.glowC, .35); for (const [k, col, op] of [[1, PAL.amber, 90], [.5, PAL.glowC, 70]]) { const c = clipRect(ellPts(fx, fy, r * k * f, r * k * .36 * f, 32), px, py, pw, ph); if (c.length > 2) paint(c, { wash: col, washOp: op, ink: null }); } };
  // three flat flame tongues that change drawing on twos (the same silhouette as campfire's, without curved strokes)
  const flames = (x, y, s, t) => {
    const ft = onTwos(t), fs = Math.floor(ft * 12), lean = .12 * Math.sin(ft * 5.1) + .06 * Math.sin(ft * 13);
    const tongue = (x, y, w, h, seed, lean) => { const P = [[x - w * .5, y]], n = 4; for (let i = 1; i <= n; i++) { const u = i / (n + 1), ww = w * .5 * (1 - u * u) * (1 + .35 * (hash(seed + i) - .5)); P.push([x - ww + lean * h * u * u, y - h * u * .92]); } P.push([x + lean * h * .9, y - h * (1 + .12 * hash(seed + 9))]); for (let i = n; i >= 1; i--) { const u = i / (n + 1), ww = w * .5 * (1 - u * u) * (1 + .35 * (hash(seed + i + 20) - .5)); P.push([x + ww + lean * h * u * u, y - h * u * .92]); } P.push([x + w * .5, y]); return P; };
    boilSeed('flames');
    paint(tongue(x, y - s * .06, s * .8, s, fs, lean), { wash: PAL.flame, ink: PAL.ink, sw: .6 });
    paint(tongue(x + s * .02, y - s * .05, s * .52, s * .68, fs + 40, lean * 1.2), { wash: PAL.amber, ink: null });
    paint(tongue(x + s * .03, y - s * .04, s * .28, s * .38, fs + 80, lean * 1.4), { wash: mixCol(PAL.cream, PAL.glowC, .4), ink: null });
  };
  const flatShadow = (x, y, u) => paint(ellPts(x, y + u * .12, u * 3.2, u * .55, 14), { wash: mixCol(PAL.snowSh, PAL.indigo, .35), washOp: 110, ink: null });

  // ---- page 0: Ember with her grown pups near the camp; teal threads on "inherit", they settle on "calm" ----
  function emberPage(px, py, pw, ph) {
    const t = T;
    backdrop(px, py, pw, ph, 'ember');
    const fx = px + pw * .07, fy = py + ph * .52;   // the fire sits back and to the left, well clear of Ember
    firePool(px, py, pw, ph, fx, fy, pw * .2, t);
    hideTent(px + pw * .02, py + ph * .44, ph * .1, { fireX: fx });
    campfire(fx, fy, ph * .08, t);
    flames(fx, fy - ph * .005, ph * .08, t);   // campfire()'s curved flame shapes don't paint under this zoom, so paint plain ones
    const u = pw / 62, gy = py + ph * .51, calm = seg(t, tCalm - .1, tCalm + .5);
    const at = [];
    for (let i = 0; i < 3; i++) {
      const x = px + pw * (.5 + i * .17), d = hash(i * 5) * .2;
      let o = { tr: GROWN[i], sit: 1, flip: true, seed: 60 + i, boilKey: 'grown' + i, noShadow: true, look: [-.5, .2], tail: .2 };
      if (i === 0) o = { ...o, sit: 1 - calm, lie: calm, eyes: calm > .5 ? 'sleepy' : 'open' };
      if (i === 1) o = { ...o, eyes: calm > .3 ? 'happy' : 'open', wag: .4 * calm, tail: .4 };
      if (i === 2) o = { ...o, mouth: calm > .2 && calm < .9 ? 'open' : 'closed', mouthK: Math.sin(calm * Math.PI), head: -.1 + .15 * Math.sin(calm * Math.PI), events: [tCalm + d] };
      flatShadow(x, gy, u); at.push(canid(x, gy, u, o));
    }
    flatShadow(px + pw * .3, gy, u * 1.1);
    const E = canid(px + pw * .3, gy, u * 1.1, { tr: CANIDS.ember, sit: 1, seed: 4, boilKey: 'ember5', noShadow: true, look: [.7, .2], head: .05, tail: .2, eyes: t > tCalm ? 'happy' : 'open' });
    threads(E.chest, at.map(a => a.chest), seg(t, tInherit + .1, tInherit + 1.3), { key: 'inh', sw: .5, sag: .22 });
  }

  // ---- camp pages: the camp's firelight at the lower left, eight wolves sitting at different distances out into the
  // dark. Each page is a new generation of new individuals; on average they sit closer, but two careful ones stay out. ----
  const TEMP = [.4, .5, .58, .66, .74, .82, .9, .97];
  const dist = (g, i) => clamp(TEMP[i] * (i >= 6 ? 1 - .012 * (g - 1) : 1 - .12 * (g - 1)) + (hash(g * 31 + i * 7) - .5) * .06, .04, 1);
  function campPage(g) {
    return (px, py, pw, ph) => {
      const t = T;
      backdrop(px, py, pw, ph, 'camp' + g);
      const fx = px + pw * .17, fy = py + ph * .93;
      firePool(px, py, pw, ph, fx, fy, pw * .4, t);
      hideTent(px + pw * .13, py + ph * .8, ph * .16, { fireX: fx });
      person(px + pw * .31, py + ph * .9, ph * .13, { pose: 'sit', seed: 3 + g, fireX: fx, t, flip: true, look: [-.4, .2] });
      campfire(fx, fy, ph * .085, t);
      const N = [px + pw * .6, py + ph * .84], F = [px + pw * .68, py + ph * .3];
      const W8 = [];
      for (let i = 0; i < 8; i++) {
        const d = dist(g, i), lane = ((i * 5) % 8 - 3.5) / 3.5, lat = lane * pw * lerp(.24, .3, d) + (hash(i * 13 + g * 3) - .5) * pw * .04;
        W8.push({ i, d, x: lerp(N[0], F[0], d) + lat, y: lerp(N[1], F[1], d) + lane * ph * .07 * (1 - d), u: pw / 38 * (1 - .4 * d) });
      }
      W8.sort((a, b) => a.d - b.d).reverse();
      for (const w of W8) {
        const r = hash(w.i * 17 + g * 5), tr0 = vary(mixTraits(ANC, VILLAGE, .006 * g), 1000 * g + w.i, .1), dk = .45 * w.d;
        const tr = { ...tr0, coat: mixCol(tr0.coat, PAL.night, dk), dark: mixCol(tr0.dark, PAL.night, dk), light: mixCol(tr0.light, PAL.night, dk * .7) };
        let o = { tr, flip: true, seed: 100 * g + w.i, boilKey: 'camp' + g + '-' + w.i, noShadow: true, look: [-.5, .3], head: -.05 + .1 * Math.sin(t * .5 + w.i), tail: .1 };
        if (r < .6) o.sit = 1; else if (r < .8) o.lie = 1;
        if (g === 4 && w.d < .35) {   // s05d: wolves simply living near camp: one asleep, one eating, pups at play
          if (w.i === 0) o = { ...o, curl: 1, eyes: 'closed', sit: 0, lie: 0 };
          if (w.i === 1) { o = { ...o, sit: 0, lie: 0, head: -.9 + .08 * Math.sin(t * 9), look: [-.6, .8] }; bone(w.x - w.u * 5.2, w.y - w.u * .2, w.u * 2.2, .2, { meat: .6 }); }
        }
        flatShadow(w.x, w.y, w.u); canid(w.x, w.y, w.u, o);
      }
      if (g === 4) for (let i = 0; i < 2; i++) {   // two pups tumbling by the nearest wolves
        const b = frac(t * .9 + i * .5), hop = Math.max(0, Math.sin(b * TAU)) * pw * .03, x = px + pw * (.6 + i * .09) + Math.sin(t * .8 + i * 2) * pw * .04, y = py + ph * (.86 + i * .04);
        flatShadow(x, y, pw / 70); canid(x, y - hop, pw / 70, { tr: vary(pupOf(ANC), 700 + i, .08), seed: 80 + i, boilKey: 'pup' + i, noShadow: true, flip: i === 1, tail: .8, wag: 1, eyes: 'happy', mouth: 'pant', walk: t * 3, gait: 'run' });
      }
    };
  }

  // ---- portrait pages: one individual of the lineage at k, facing right (so neighbouring pages compare directly) ----
  const portrait = (k, key) => (px, py, pw, ph) => {
    boilSeed('portrait ' + key);
    paint(rectPts(px, py, pw, ph, 1), { wash: mixCol(mixCol(PAL.dusk, PAL.snow, .55), mixCol(PAL.wall, PAL.cream, .5), k), ink: null });
    canid(px + pw * .46, py + ph * .86, pw / 10, { tr: pK(k), sit: 1, seed: 21, boilKey: 'portrait ' + key, tail: .25, look: [.35, .15], eyes: 'open' });
  };
  const page = p => p === 0 ? emberPage : p <= 6 ? campPage(p) : portrait(.1 + .01 * (p - 7), 'p' + p);

  // ---- the leaves. Real turns carry page j from the right to the left; ghost riffles (blank leaves) step the pages
  // beneath: back to the first page, forward thousands of generations, and the slow flipbook of the steps between. ----
  const REAL = [[tNext - .1, .8], [tNext2 - .12, .72], [tNext3 - .12, .72], [231.45, .72], [tAgain - .12, .72], [tAgain2 - .12, .72],
    [tLittle - .12, .6], [tLittle2 - .12, .6], [tTraits - .12, .6], [tChanged - .12, .6]].map(([t, d]) => ({ t, d }));
  const launches = (t0, t1, rate, o = {}) => { const out = [], dt = 1 / 240; let c = 0, n = 1; for (let t = t0; t < t1; t += dt) { c += rate(t) * dt; if (c >= n) { out.push({ t, d: o.d ?? clamp((o.air ?? 3) / rate(t), .12, o.dMax ?? .6) }); n++; } } return out; };
  const REV = { t0: tCompare - .55, t1: tCompare + .5, rev: true }, FWD = { t0: tThou - .55, t1: tLater - .25 }, FLIP = { t0: tSmall - .1, t1: tGens + .9 };
  REV.L = launches(REV.t0, REV.t1, t => 14 * Math.sin(seg(t, REV.t0, REV.t1) * Math.PI), { dMax: .45 });
  FWD.L = launches(FWD.t0, FWD.t1, t => 16 * ease(seg(t, FWD.t0, FWD.t0 + .35)) * (1 - seg(t, FWD.t1 - .7, FWD.t1)), { air: 2, dMax: .5 });
  FLIP.L = launches(FLIP.t0, FLIP.t1, t => 5 * ease(seg(t, FLIP.t0, FLIP.t0 + .3)) * (1 - seg(t, FLIP.t1 - .3, FLIP.t1)), { d: .2 });
  const state = (leaves, t) => { let landed = -1, next = leaves.length; const air = []; for (let j = 0; j < leaves.length; j++) { const { t: tj, d } = leaves[j]; if (t < tj) { next = j; break; } if (t >= tj + d) landed = j; else air.push([j, (t - tj) / d]); } return { landed, next, air: air.sort((a, b) => b[1] - a[1]) }; };
  const tEnd = Math.max(...REAL.map(l => l.t + l.d));

  function paintAlbum(t) {
    let L, R, air = [], real = false;
    if (t < REV.t0) { const s = state(REAL, t); real = true; L = s.landed < 0 ? portrait(0, 'first') : page(s.landed); R = s.next < REAL.length ? page(s.next) : page(10); air = s.air; }
    else if (t < FWD.t0) { const s = state(REV.L, t), f = s.next / REV.L.length; L = portrait(lerp(.12, 0, f), 'rl' + s.next); R = portrait(lerp(.13, .01, f), 'rr' + s.next); air = s.air.map(([j, p]) => [j, 1 - p]).filter(([, p]) => p > .1 && p < .9); }
    else if (t < FLIP.t0) { const s = state(FWD.L, t), f = s.next / FWD.L.length; L = portrait(0, 'first'); R = portrait(lerp(.01, 1, ease(f)), 'fw' + s.next); air = s.air.filter(([, p]) => p > .15 && p < .85); }
    else { const s = state(FLIP.L, t), f = s.next / FLIP.L.length, n = FLIP.L.length; L = portrait(0, 'first'); R = portrait(f, 'fb' + s.next); air = s.air.map(([j, p]) => [j, p, portrait(j / n, 'fb' + j), portrait(0, 'first')]); }
    album(t, { ...A, L, R });
    for (const [j, p, fr, bk] of air) pageTurn(p, null, real ? page(j) : fr ?? null, real ? page(j) : bk ?? null, A);
  }

  // Biscuit at the album's edge, as in s02: peering, puzzled by the twins, delighted by the difference
  function biscuit(t) {
    const U = 40, X0 = 400, Y0 = 940, BT = CANIDS.biscuit;
    const up = seg(t, tEvo + .1, tEvo + .5) * (1 - seg(t, tEvo + 1.6, tEvo + 2.1));
    const hop = seg(t, tDiff, tDiff + .32), wow = seg(t, tDiff, tDiff + .3) * (1 - seg(t, tDiff + 2.2, tDiff + 2.8));
    let look = [.75, .45];
    if (t > tHard) look = [lerp(.5, .95, .5 + .5 * Math.sin((t - tHard) * 4)), .4];     // eyes go back and forth between the twins
    if (t > tCompare) look = [.75, .4];
    look = [lerp(look[0], .3, up), lerp(look[1], -.75, up)];
    const o = { tr: BT, seed: 1, boilKey: 'biscuit', sit: 1, look, head: lerp(-.3, .35, up) + .2 * wow, tail: .5, wag: wow, events: [tDiff],
      earsBack: .35 * seg(t, tSame - .1, tSame + .3) * (1 - seg(t, tCompare - .5, tCompare)), perk: wow,
      eyes: wow > .3 ? 'wide' : t > tHard && t < tCompare ? 'worried' : 'open', mouth: wow > .3 ? 'smile' : 'closed' };
    if (t > tHard + .1 && t < tHard + 1.8) { o.emote = '?'; o.emoteK = seg(t, tHard + .1, tHard + .4); o.emoteAge = t - tHard - .1; }
    if (t > tDiff + .05 && t < tDiff + 1.8) { o.emote = '!!'; o.emoteK = seg(t, tDiff + .05, tDiff + .35); o.emoteAge = t - tDiff - .05; }
    canid(X0, Y0 - 34 * Math.sin(hop * Math.PI), U, o);
  }

  function albumShot(t, lt, dur) {
    const lz = z => Math.log(z), BX = [990, 580];
    const c = kf(t, [
      [S0, [RC[0], RC[1] - 8, lz(5), .03]], [tNext - 1, [RC[0], RC[1] - 8, lz(5), .03]], [tNext + .05, [RC[0], RC[1], lz(1.9), 0]],
      [tNobody - .3, [RC[0], RC[1], lz(1.9), 0]], [tNobody + 1.3, [RC[0] - 70, RC[1] + 95, lz(2.6), 0]],
      [tAgain - 1.1, [RC[0] - 70, RC[1] + 95, lz(2.6), 0]], [tAgain - .25, [RC[0], RC[1], lz(1.9), 0]],
      [tLittle - .7, [RC[0], RC[1], lz(1.9), 0]], [tLittle - .1, [SC[0], SC[1], lz(1.45), 0]],
      [tHard - .6, [SC[0], SC[1], lz(1.45), 0]], [tHard - .05, [...BX, lz(1.25), 0]],
      [tCompare - .9, [...BX, lz(1.25), 0]], [tCompare - .15, [SC[0], SC[1], lz(1.45), 0]],
      [tDiff - .7, [SC[0], SC[1], lz(1.45), 0]], [tDiff - .1, [...BX, lz(1.25), 0]],
      [tSmall - .8, [...BX, lz(1.25), 0]], [tSmall - .1, [SC[0], SC[1], lz(1.45), 0]],
    ]);
    const drift = t > tNext ? 1 : .15;
    camBegin(c[0] + 5 * drift * Math.sin(t * .27), c[1] + 4 * drift * Math.sin(t * .21), Math.exp(c[2]), c[3]);
    paintAlbum(t);
    biscuit(t);
    camEnd();
    label('EVOLUTION', 960, 110, { t, tIn: tEvo, tOut: tGens + 1.2 });
    if (lt < .55) { flushLetters(); paperWipe(.5 + lt / 1.1); }
    const tw = tMean - .55;
    if (t > tw) { flushLetters(); paperWipe(seg(t, tw, tw + 1.1), { dir: -1 }); }
  }

  // ---- the family tree: one trunk of ancient wolves; the wild branch (a mountain, howling) and the dog branch (home,
  // ending with a small Biscuit). Branches draw on as the narrator follows them; today's wolves are cousins. ----
  const limb = (P, w0, w1, k) => { if (k <= 0) return; const C = through(P, 8), n = Math.max(2, Math.round(C.length * ease(k))); paint(ribbon(C.slice(0, n), w0, lerp(w0, w1, n / C.length)), { wash: '#6B4A32', ink: PAL.ink, sw: 1.1 }); };
  const grow = (t, t0) => backOut(seg(t, t0, t0 + .35));
  function tree(t, lt, dur) {
    boilSeed('tree bg');
    paint(ellPts(380, 300, 680, 460, 30, 12), { fill: mixCol(PAL.dusk, PAL.paper, .15), fillOp: 120, bleed: .3, tex: .3, border: 0, ink: null });
    paint(ellPts(1540, 320, 660, 440, 30, 12), { fill: mixCol(PAL.amber, PAL.paper, .25), fillOp: 110, bleed: .3, tex: .3, border: 0, ink: null });
    boilSeed('tree moon'); glow(150, 140, 140, '#FFF1C4', .4); paint(ellPts(150, 140, 50, 50, 22, 1), { wash: PAL.cream, ink: PAL.ink, sw: .8 });
    // the wild: a snowy peak the left branch reaches; home: a rug the right branch reaches
    boilSeed('tree peak'); paint([[140, 440], [260, 260], [340, 300], [430, 190], [520, 300], [660, 440]], { wash: mixCol(PAL.snow, PAL.dusk, .25), fill: PAL.snowSh, fillOp: 60, bleed: .2, ink: PAL.ink, sw: 1, curv: .1 });
    paint([[220, 320], [260, 260], [340, 300], [430, 190], [520, 300], [560, 340], [480, 330], [430, 250], [350, 340], [270, 300]], { wash: PAL.snow, ink: null, curv: .1 });
    boilSeed('tree rug'); paint(ellPts(1560, 400, 250, 65, 28, 2), { wash: PAL.rose, ink: PAL.ink, sw: 1 }); paint(ellPts(1560, 400, 165, 40, 24, 2), { wash: mixCol(PAL.rose, PAL.cream, .4), ink: null });
    glow(1560, 300, 320, PAL.glowC, .5);
    // roots in a snowy mound, the trunk, the fork
    boilSeed('tree trunk');
    paint(ellPts(960, 945, 420, 78, 30, 3), { wash: mixCol(PAL.snow, PAL.dusk, .2), fill: PAL.snowSh, fillOp: 50, bleed: .25, ink: PAL.ink, sw: .9 });
    limb([[960, 975], [948, 820], [966, 700], [960, 580]], 92, 70, 1);
    paint(ellPts(960, 600, 47, 36, 18, 2), { wash: '#6B4A32', ink: null });   // a rounded cap over the trunk's flat end at the fork
    const kL = seg(t, tWild0 - .15, tWild0 + 1.7), kR = seg(t, tSo - .1, tSo + 1.5);
    limb([[960, 650], [860, 530], [700, 450], [520, 405], [370, 385]], 70, 34, kL);
    limb([[960, 650], [1060, 530], [1220, 450], [1400, 405], [1560, 385]], 70, 34, kR);
    // twigs
    for (const [P, k] of [[[[720, 455], [700, 370], [650, 320]], kL], [[[1200, 455], [1230, 370], [1280, 325]], kR], [[[960, 740], [1020, 700], [1070, 710]], 1]]) { const kk = seg(k, .35, .75); if (kk > 0) inkLine(through(P, 6).slice(0, Math.max(2, Math.round(13 * kk))), 2.6, '#6B4A32', 'ink', .4); }
    // ancient wolves at the roots (they were here all along)
    for (const [i, x] of [[0, 745], [1, 960], [2, 1170]]) canid(x, 908, 18, { tr: vary(ANC, 400 + i, .09), sit: i === 1 ? 1 : 0, flip: i === 2, seed: 90 + i, boilKey: 'root' + i, look: [i === 2 ? -.4 : .4, -.3], tail: .1, head: .1 });
    // the wild branch: wolves on the peak; one howls on "wild", all look toward the cousin on "cousins"
    const howl = seg(t, tWild - .05, tWild + .4) * (1 - seg(t, tCous - .3, tCous + .2)), cous = seg(t, tCous - .1, tCous + .4);
    for (const [i, x, y, t0] of [[0, 250, 282, tWild0 + .9], [1, 430, 200, tWild0 + 1.2], [2, 570, 345, tWild0 + 1.5]]) {
      const k = grow(t, t0); if (k <= 0) continue;
      const h = i === 1 ? howl : howl * seg(t, tWild + .3 + i * .1, tWild + .7 + i * .1);
      canid(x, y, (i === 1 ? 22 : 19) * lerp(.45, 1, k), { tr: vary(ANC, 500 + i, .1), sit: i !== 0, flip: i === 0, seed: 110 + i, boilKey: 'wild' + i, noShadow: true, head: lerp(0, 1, h) + .1 * cous, mouth: h > .5 ? 'howl' : 'closed', eyes: h > .5 ? 'closed' : 'open', look: [.9 * cous + .3, -.3], tail: .2, wag: .5 * cous });
    }
    // the dog branch: early dogs along it, then a small Biscuit at home
    for (const [i, x, y, k0, t0] of [[0, 1150, 470, .45, tSo + .45], [1, 1360, 425, .8, tSo + .95]]) {
      const k = grow(t, t0); if (k <= 0) continue;
      canid(x, y, 17 * lerp(.45, 1, k), { tr: vary(mixTraits(ANC, VILLAGE, k0), 600 + i, .08), sit: i === 1, seed: 120 + i, boilKey: 'dog' + i, noShadow: true, look: [.5, -.2], tail: .5, wag: .3 });
    }
    { const k = grow(t, tBisc); if (k > 0) canid(1585, 390, 22 * lerp(.45, 1, k), { tr: CANIDS.biscuit, sit: 1, flip: true, seed: 1, boilKey: 'biscuit tree', noShadow: true, look: [-.9 * cous - .1, -.2], head: .1 + .15 * cous, tail: .6, wag: .4 + .6 * cous, eyes: 'happy', mouth: 'smile' }); }
    glow(430, 300, 220, PAL.cream, .5 * cous); glow(1585, 330, 220, PAL.cream, .5 * cous);
    if (lt < .55) paperWipe(.5 + lt / 1.1, { dir: -1 });
    if (t > S1 - .55) { flushLetters(); paperWipe(seg(t, S1 - .55, S1 + .55)); }
  }

  shots([[S0, albumShot], [tMean - .55, tree]]);
  sound('fire_crackle', S0, { gain: -24, loop: true, dur: tLittle - S0, fade: 1.5 });
  sound('room_tone_night', tNext - 1, { gain: -24, loop: true, dur: S1 - tNext + 1, fade: 1.5 });
  for (const l of REAL) sound('page_turn', l.t, { gain: -10 });
  sound('page_riffle', REV.t0, { gain: -12 });
  sound('page_riffle', FWD.t0, { gain: -10 });
  sound('page_riffle', FLIP.t0, { gain: -14 });
  sound('pup_yips', tPups - .2, { gain: -18 });
  sound('label_pop', tEvo, { gain: -14 });
  sound('wolf_howl_far', tWild, { gain: -16 });
})();
