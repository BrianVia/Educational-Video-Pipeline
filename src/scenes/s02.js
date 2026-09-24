// s02 The family album: Biscuit's album on the rug. A page = one generation. The first teal thread (Mom's ear to the
// puppy's ear), a page turn per named ancestor, then a riffle of hundreds of pages back to the Ice Age. The riffle
// stops on a snowy night page and the camera pushes into that photo until it fills the frame; s03 takes over there.
(() => {
  const [S0, S1] = S('s02');
  // ---- album geometry (matches album()/_photoRect in props.js) ----
  const A = { cx: 1150, cy: 600 }, PW = 520, PH = 760, GAP = 10, ROT = -.03;
  const PAGE_R = [A.cx + GAP, A.cy - PH / 2];
  const photoRect = ([x, y]) => [x + PW * .13, y + PH * .11, PW * .74, Math.min(PW * .74 * 1.15, PH * .64)];
  const albumRot = ([x, y]) => { const c = Math.cos(ROT), s = Math.sin(ROT), dx = x - A.cx, dy = y - A.cy; return [A.cx + dx * c - dy * s, A.cy + dx * s + dy * c]; };
  const inAlbum = fn => { push(); translate(A.cx, A.cy); rotate(ROT); translate(-A.cx, -A.cy); fn(); pop(); };

  // ---- words ----
  const tLook = word('s02a', 'look'), tAlbum = word('s02a', 'album'), tPuppy = word('s02b', 'puppy'), tMomB = word('s02b', 'mom');
  const tFloppy = word('s02c', 'floppy'), tGot = word('s02c', 'got'), tHer = word('s02c', 'her', 1), tGen = word('s02d', 'generation');
  const tMom = word('s02e', 'mom'), tGma = word('s02e', 'grandma'), tGGma = word('s02e', 'greatgrandma');
  const tFlip = word('s02f', 'flip'), tHund = word('s02f', 'hundreds'), tGoing = word('s02g', 'going'), tIce = word('s02g', 'ice');
  const tNoDogs = word('s02g', 'no'), tOnly = word('s02g', 'only'), tWolves = word('s02g', 'wolves');

  // ---- the family: Biscuit's mom is a floppy-eared dog with a different coat; each page back blends a little further
  // toward an ancient wolf, so the riffle drifts from dog-like to wolf-like ----
  const ANC = { ...CANIDS.wolf, coat: '#8E8478', dark: '#4E4640', light: '#E6E0D6' };
  const MOM = { ...vary(CANIDS.biscuit, 5, .05), coat: '#A8784A', dark: '#6A452A', light: '#F3E4C8', pat: { blaze: .9, patch: .4, saddle: 0, mask: 0, tips: 0 } };
  const PUP = pupOf(CANIDS.biscuit);

  // ---- the leaves: three named turns, then the riffle. Launch times come from a launch-rate profile (leaves/s)
  // integrated at load time, so pages fly thick and fast in the middle and the last leaf lands alone on "Ice". ----
  const TURN = .72;
  const R0 = tFlip - .4, R1 = tHund, R2 = tGoing, R3 = tIce - .47, RATE = 18;
  const rate = t => t < R0 ? 0 : t < R1 ? RATE * ease(seg(t, R0, R1)) : t < R2 ? RATE : RATE * (1 - seg(t, R2, R3));
  const LEAVES = [tMom, tGma, tGGma].map(t => ({ t: t - .12, d: TURN }));
  { const dt = 1 / 240; let c = 0, n = 1; for (let t = R0; t < R3; t += dt) { c += rate(t) * dt; if (c >= n) { LEAVES.push({ t, d: clamp(3 / rate(t), .12, .8) }); n++; } } }
  const NL = LEAVES.length, tLand = Math.max(...LEAVES.map(l => l.t + l.d));
  const NAMES = ['Mom', 'Grandma', 'Great-grandma'];
  // generation g: 1 = Mom, 2 = Grandma, 3 = Great-grandma, then the riffle pages up to the last wolf page (g = NL)
  const gen = g => g === 1 ? MOM : vary(mixTraits(MOM, ANC, g === 2 ? .12 : g === 3 ? .26 : lerp(.36, 1, ease(seg(g, 4, NL)))), 100 + g, .07);
  const bgOf = g => mixCol(mixCol(PAL.wall, PAL.cream, .5), mixCol(PAL.dusk, PAL.snow, .55), seg(g, 3, 3 + NL * .45));
  const photoBg = (px, py, pw, ph, col) => paint(rectPts(px, py, pw, ph, 1), { wash: col, ink: null });

  // portrait of generation g inside a photo window; flip = facing the spine from the right page
  let momAt = null, pupAt = null;
  const portrait = (g, flip, o = {}) => (px, py, pw, ph) => {
    boilSeed('photo ' + g + (flip ? 'R' : 'L'));
    photoBg(px, py, pw, ph, bgOf(g));
    const u = pw / 10, a = canid(px + pw * (flip ? .55 : .45), py + ph * .86, u, { tr: gen(g), sit: 1, seed: g * 3, boilKey: 'photo ' + g + (flip ? 'R' : 'L'), flip, tail: .25, look: [flip ? -.35 : .35, .15], ...o });
    if (g === 1 && flip) momAt = { ...a, ear: [a.head[0] + .3 * MOM.head * u, a.head[1] + .12 * MOM.head * u] };
    return a;
  };
  const pupPhoto = (px, py, pw, ph) => {
    boilSeed('photo pup');
    photoBg(px, py, pw, ph, bgOf(0));
    const u = pw / 10, a = canid(px + pw * .45, py + ph * .86, u, { tr: PUP, sit: 1, seed: 9, boilKey: 'photo pup', eyes: 'happy', mouth: 'smile', tail: .6, wag: .25, look: [.4, .1] });
    pupAt = { ...a, ear: [a.head[0] - .3 * PUP.head * u, a.head[1] + .1 * PUP.head * u] };
  };

  // ---- the last page: a small painting of the s03 valley, clipped to the photo window, so pushing the camera into it
  // lands exactly on s03's first frame (same sky, moon, ridges, hills and mammoths at s03's scale) ----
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
  const S3 = 1.14, CAM3 = t => [930 + 8 * Math.sin(t * .31), 640 + 5 * Math.sin(t * .23)];   // s03's opening camera
  function valleyPage(px, py, pw, ph) {
    const t = T, s = pw / (W / S3), M = ([x, y]) => [px + pw / 2 + (x - 930) * s, py + ph / 2 + (y - 640) * s];
    const P = (pts, st) => { const c = clipRect(pts.map(M), px, py, pw, ph); if (c.length > 2) paint(c, { ink: null, ...st }); };
    boilSeed('valley page');
    paint(rectPts(px, py, pw, ph, 1), { wash: PAL.night, ink: null });
    P(ellPts(W * .3, -120, W * .75, H * .6, 30), { wash: PAL.indigo, washOp: 110 });
    P(ellPts(W * .55, 690, W * .95, 190, 30), { wash: PAL.dusk, washOp: 90 });
    for (let i = 0; i < 26; i++) {
      const x = -200 + hash(i + 11) * (W + 400), y = -150 + hash(i + 101) * 710, tw = .55 + .45 * Math.sin(t * (1.6 + 2 * hash(i + 300)) + i);
      P(starPts(x, y, Math.max(1.6 / s, (2.5 + 4.5 * hash(i + 200)) * tw), .35, 4), { wash: PAL.cream, washOp: 140 + 110 * tw });
    }
    const [mx, my] = M([1540, 190]), mr = 54 * s;
    glow(mx, my, mr * 2.8, '#FFF1C4', .5);
    paint(ellPts(mx, my, mr, mr, 20), { wash: PAL.cream, ink: PAL.ink, sw: .35 });
    const ridge = (base, amp, n, key) => { const R = [[-300, H + 400]]; let k = 0; for (let i = 0; i <= n; i++) { const x = lerp(-300, W + 300, i / n), h = amp * (.45 + .55 * hash(k++ + key.length * 37)); R.push([x - (W + 600) / n * .28, base - h * .55], [x, base - h], [x + (W + 600) / n * .22, base - h * .6]); } R.push([W + 300, H + 400]); return R; };
    P(ridge(600, 170, 7, 'mtnA'), { wash: mixCol(PAL.dusk, PAL.snowSh, .55) });
    P(ridge(650, 110, 5, 'ridgeB'), { wash: mixCol(PAL.dusk, PAL.snowSh, .3) });
    // mammoths on the far hills, where s03 has them at this moment
    const mm = 1400 - t * 9, mc = mixCol(PAL.indigo, PAL.ink, .45);
    const mammoths = () => { for (const [dx, dy, ms] of [[0, 690, 78], [190, 700, 66], [330, 686, 52]]) {
      P([[mm + dx - ms * .8, dy], [mm + dx - ms * .86, dy - ms * .55], [mm + dx - ms * .7, dy - ms * .92], [mm + dx - ms * .25, dy - ms * 1.06], [mm + dx + .5 * ms, dy - ms * 1.02], [mm + dx + .75 * ms, dy - ms * .35], [mm + dx + .75 * ms, dy]], { wash: mc });
      P([[mm + dx - ms * .9, dy - ms * .95], [mm + dx - ms * 1.1, dy - ms * .6], [mm + dx - ms * 1.1, dy - ms * .05], [mm + dx - ms * .95, dy - ms * .1], [mm + dx - ms * .95, dy - ms * .6], [mm + dx - ms * .6, dy - ms * .8]], { wash: mc });
    } };
    const hill = (cx, cy, rx, ry, col, sh) => { P(ellPts(cx, cy, rx, ry, 40), { wash: col }); const Q = [[cx, cy + ry * .2]]; for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 + (i / 14) * Math.PI * .95; Q.push([cx + Math.cos(a) * rx * .96, cy + Math.sin(a) * ry * .96]); } P(Q, { wash: sh, washOp: 120 }); };
    const litF = mixCol(PAL.snow, PAL.dusk, .5), shF = mixCol(PAL.snowSh, PAL.indigo, .5), litM = mixCol(PAL.snow, PAL.dusk, .32), shM = mixCol(PAL.snowSh, PAL.indigo, .3);
    hill(260, 780, 760, 120, litF, shF); hill(1120, 760, 820, 130, litF, shF); hill(1800, 790, 640, 110, litF, shF);
    for (let i = 0; i < 14; i++) { const x = hash(i + 500) * (W + 300) - 150, cx = x < 700 ? 260 : x < 1500 ? 1120 : 1800, cy = x < 700 ? 780 : x < 1500 ? 760 : 790, rx = x < 700 ? 760 : x < 1500 ? 820 : 640, ry = x < 700 ? 120 : x < 1500 ? 130 : 110, y = cy - ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)) + 6, h = 34 + 30 * hash(i + 520); P([[x, y - h], [x + h * .2, y], [x - h * .2, y]], { wash: mixCol(PAL.pine, PAL.night, .55) }); }
    mammoths();
    hill(180, 870, 780, 140, litM, shM); hill(1560, 880, 940, 150, litM, shM);
    for (let i = 0; i < 9; i++) { const x = hash(i + 600) * (W + 200) - 100, left = x < 900, cx = left ? 180 : 1560, cy = left ? 870 : 880, rx = left ? 780 : 940, ry = left ? 140 : 150, y = cy - ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2)) + 8, h = 70 + 80 * hash(i + 620); P([[x, y - h], [x + h * .2, y], [x - h * .2, y]], { wash: mixCol(PAL.pine, PAL.night, .4) }); }
    P(ellPts(960, 1420, 1800, 590, 48), { wash: mixCol(PAL.snow, PAL.dusk, .18) });
    P(ellPts(420, 1010, 800, 150, 24), { wash: mixCol(PAL.snowSh, PAL.indigo, .25), washOp: 80 });
    for (let i = 0; i < 4; i++) P(ellPts(300 + i * 450 + hash(i) * 200, 900 + hash(i + 3) * 140, 160 + 80 * hash(i + 7), 12, 14), { wash: mixCol(PAL.snowSh, PAL.indigo, .2), washOp: 110 });
    // the framing pines at the edges (same shape as _pine, w .5)
    const pine = (x, y, h, col) => { const w = h * .21, Q = [[x, y - h]]; for (let k = 0; k < 3; k++) { const ty = y - h + h * (.3 + k * .25), tw = w * (.45 + k * .3); Q.push([x + tw * .55, ty - h * .04], [x + tw * .3, ty + h * .02], [x + tw, ty + h * .08]); } Q.push([x + w * .12, y - h * .1], [x - w * .12, y - h * .1]); for (let k = 2; k >= 0; k--) { const ty = y - h + h * (.3 + k * .25), tw = w * (.45 + k * .3); Q.push([x - tw, ty + h * .08], [x - tw * .3, ty + h * .02], [x - tw * .55, ty - h * .04]); } P(Q, { wash: col }); };
    const fc = mixCol(PAL.pine, PAL.night, .3);
    pine(100, 1060, 470, fc); pine(-40, 1120, 380, fc); pine(1830, 1090, 420, fc); pine(1960, 1120, 330, fc);
    // a wolf family on the near snow, below the band s03 will show, so nothing vanishes at the cut; they howl on "wolves"
    const howl = seg(t, tWolves - .05, tWolves + .35);
    for (const [i, wx] of [[0, 640], [1, 900], [2, 1130]]) {
      const [x, y] = M([wx, 1430 + 20 * hash(i)]), h = i === 1 ? howl : howl * seg(t, tWolves + .25 + i * .15, tWolves + .6 + i * .15);
      canid(x, y, 30 * s * (i === 2 ? .8 : 1), { noShadow: true, tr: vary(ANC, 300 + i, .08), sit: 1, seed: 30 + i, boilKey: 'valley wolf ' + i, head: h, mouth: h > .5 ? 'howl' : 'closed', eyes: h > .5 ? 'closed' : 'open', tail: .1 });
    }
  }

  // ---- state of the album at t: which leaves have landed, which are in the air (sorted so the freshest is on top) ----
  function spread(t) {
    let landed = -1, next = NL; const air = [];
    for (let j = 0; j < NL; j++) { const { t: tj, d } = LEAVES[j]; if (t < tj) { next = j; break; } if (t >= tj + d) landed = j; else air.push([j, (t - tj) / d]); }
    return { landed, next, air: air.sort((a, b) => b[1] - a[1]) };
  }

  function shot(t, lt, dur) {
    const { landed, next, air } = spread(t);
    // camera: wide as Biscuit arrives, in on the pages, a little wider for the riffle, then into the last photo
    const c = kf(t, [[S0, [1000, 600, 1]], [tAlbum + 1, [1000, 600, 1]], [tAlbum + 1.9, [900, 580, 1.25]], [tFlip - .5, [900, 580, 1.25]], [tFlip + .6, [980, 590, 1.15]],
      [tLand, [980, 590, 1.15]], [tLand + 1, [1060, 580, 1.3]]]);
    const tPush = tOnly - .05, kp = ease(seg(t, tPush, S1)), kc = ease(seg(t, tPush, tPush + (S1 - tPush) * .72)), s3 = (PW * .74) / (W / S3);
    const [pxR, pyR, pwR, phR] = photoRect(PAGE_R), c3 = CAM3(t), end = albumRot([pxR + pwR / 2 + (c3[0] - 930) * s3, pyR + phR / 2 + (c3[1] - 640) * s3]);
    const cx = lerp(c[0] + 6 * Math.sin(t * .27), end[0], kc), cy = lerp(c[1] + 4 * Math.sin(t * .21), end[1], kc), zoom = Math.exp(lerp(Math.log(c[2]), Math.log(S3 / s3), kp));
    camBegin(cx, cy, zoom, -ROT * kp);

    // the album: left page = the last landed leaf's back (or the puppy), right page = the next leaf's front (or the Ice Age page)
    momAt = pupAt = null;
    const L = landed < 0 ? pupPhoto : portrait(landed + 1, false), R = next < NL ? portrait(next + 1, true) : valleyPage;
    album(t, { ...A, L, R, capL: landed < 0 ? 'Biscuit' : NAMES[landed], capR: next === 0 ? 'Mom' : null });
    // s02c: her floppy ears glow, then the thread draws from Mom's ear to the puppy's ear
    if (momAt && pupAt) inAlbum(() => {
      const gl = seg(t, tFloppy, tFloppy + .3) * (1 - seg(t, tGot + .6, tGot + 1.2));
      glow(...momAt.ear, 70, PAL.teal, .7 * gl);
      thread(momAt.ear, pupAt.ear, seg(t, tGot - .1, tHer + .3) * (1 - seg(t, tMom - 1.1, tMom - .25)), { sw: 2.4, key: 'ears', sag: .3 });
    });
    for (const [j, p] of air) pageTurn(p, null, portrait(j + 1, true), portrait(j + 1, false), A);

    // Biscuit trots in, hops up at the album's edge, and reacts to every page
    {
      const U = 40, X0 = 400, Y0 = 940, BT = CANIDS.biscuit;
      const k = ease(seg(t, tLook - 1.1, tLook + .3)), x = lerp(-360, X0, k), hop = seg(t, tLook + .45, tLook + .78);
      const sit = ease(seg(t, tLook + .85, tLook + 1.45)), y = Y0 - 46 * Math.sin(hop * Math.PI);
      const draft = ease(seg(t, R0 + .3, R1)) * (1 - ease(seg(t, R2 + .4, tLand + .2)));
      const up = seg(t, tGen + .1, tGen + .5) * (1 - seg(t, tGen + 1.8, tGen + 2.3)) + seg(t, tIce + .1, tIce + .5) * (1 - seg(t, tIce + 1.6, tIce + 2.1));
      const wag = .5 * seg(t, tPuppy, tPuppy + .3) * (1 - seg(t, tMomB + 1, tMomB + 2)) + .6 * seg(t, tGot, tGot + .3) * (1 - seg(t, tHer + 1.2, tHer + 2));
      let look = [.75, .5], head = -.3 * sit;
      if (t > tPuppy) look = [.55, .45]; if (t > tMomB) look = [.95, .3]; if (t > tGen - .3) look = [.7, .4];
      if (t > tMom - .1) look = [lerp(.95, .4, seg(t, tMom, tMom + TURN)), .4];
      if (t > tGma - .1) look = [lerp(.95, .4, seg(t, tGma, tGma + TURN)), .4];
      if (t > tGGma - .1) look = [lerp(.95, .4, seg(t, tGGma, tGGma + TURN)), .4];
      if (t > R0) look = [.8, .3];
      look = [lerp(look[0], .3, up), lerp(look[1], -.75, up)];
      head = lerp(head, .35, up) - .15 * draft;
      const o = { tr: BT, seed: 1, boilKey: 'biscuit', sit, look, head, tail: .5, wag, events: [tFloppy, tLand + .1],
        earsBack: .9 * draft, crouch: .25 * draft, eyes: draft > .5 ? 'wide' : t > tNoDogs && t < tOnly + 1 ? 'worried' : (wag > .2 ? 'happy' : 'open'),
        perk: seg(t, tFloppy, tFloppy + .2) * (1 - seg(t, tFloppy + .8, tFloppy + 1.4)) };
      if (k < 1) { o.walk = (x + 360) / (2.4 * BT.leg * U); o.gait = 'trot'; }
      if (t > tPuppy + .1 && t < tPuppy + 1.6) { o.emote = 'heart'; o.emoteK = seg(t, tPuppy + .1, tPuppy + .4); o.emoteAge = t - tPuppy - .1; }
      if (t > tNoDogs + .3 && t < tNoDogs + 1.6) { o.emote = '?'; o.emoteK = seg(t, tNoDogs + .3, tNoDogs + .6); o.emoteAge = t - tNoDogs - .3; }
      canid(x, y, U, o);
    }
    camEnd();
    label('GENERATION', 960, 110, { t, tIn: tGen, tOut: word('s02e', 'back', 1) + .5 });
    label('ICE AGE', 960, 110, { t, tIn: tIce, tOut: tPush - .1 });
    if (lt < .55) { flushLetters(); paperWipe(.5 + lt / 1.1); }
  }

  shots([[S0, shot]]);
  sound('room_tone_night', S0, { gain: -24, loop: true, dur: tOnly - S0, fade: 1.5 });
  sound('dog_hop_rug', tLook + .75, { gain: -14 });
  sound('dog_sniff', tAlbum + .3, { gain: -16 });
  for (const j of [0, 1, 2]) sound('page_turn', LEAVES[j].t, { gain: -10 });
  sound('page_riffle', R0 + .2, { gain: -10 });
  sound('page_riffle', R0 + 3.2, { gain: -12 });
  sound('page_riffle', R2 - .6, { gain: -10 });
  sound('label_pop', tGen, { gain: -14 });
  sound('label_pop', tIce, { gain: -14 });
  sound('wolf_howl_far', tWolves + .2, { gain: -18 });
})();
