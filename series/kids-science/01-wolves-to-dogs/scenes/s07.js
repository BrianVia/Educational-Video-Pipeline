// s07 People start choosing: dogs at work, selective breeding, the breeds, and the wolf behind every one of them.
(() => {
  const [S0, S1] = S('s07');
  const tSled = L('s07b').t0 - .25, tMeadow = L('s07c').t0 - .25;         // shot boundaries (paper wipes)
  const tHerd = word('s07c', 'herd'), tHunt = word('s07c', 'hunt'), tGuard = word('s07c', 'guard');
  const tPick = word('s07c', 'picked'), tWhich = word('s07c', 'which'), tHave = word('s07c', 'have');
  const tSel = word('s07d', 'selective'), tBreeds = word('s07e', 'breeds');
  const tTiny = word('s07f', 'tiny'), tGiant = word('s07f', 'giant'), tCurly = word('s07f', 'curly'), tFluffy = word('s07f', 'fluffy');
  const tStretchy = word('s07f', 'stretchy'), tSpeedy = word('s07f', 'speedy');
  const tBut = L('s07g').t0, tEvery = word('s07g', 'every'), tWolves = word('s07g', 'wolves');

  // ---- cast ----
  const early = k => vary({ ...mixTraits(CANIDS.wolf, CANIDS.biscuit, .42), coat: '#B99B79', dark: '#6E5642', light: '#F1E6D3', pat: { blaze: .8, patch: .35 } }, k, .1);
  const HUSKIES = [vary(CANIDS.husky, 1, .07), { ...vary(CANIDS.husky, 2, .07), coat: '#A88A78', dark: '#6E5040' }, { ...vary(CANIDS.husky, 3, .07), coat: '#D8D8DC', dark: '#8A8A94' }];
  const hound = { ...CANIDS.wolf, len: 7, chest: 3.2, leg: 3.9, legW: .8, neck: 2.5, head: 2.6, skull: .35, snout: 2, snoutW: .5, earL: 2, earW: 1, earFlop: 1, earFlop2: 1,
    tailL: 4.2, tailBush: .35, shag: .1, eye: .12, eyeRound: .7, iris: '#3B2A22', coat: '#C89A6A', dark: '#7A5638', light: '#F1E6D3', pat: { blaze: .8, patch: .4 } };
  const guard = { ...CANIDS.wolf, len: 6.6, chest: 3.9, leg: 3.2, legW: 1.35, neck: 2.2, head: 3, skull: .55, snout: 1.6, snoutW: .7, earL: 1.2, earW: 1, earFlop: .5, earFlop2: .5,
    tailL: 4, tailBush: .6, tailCurl: .4, shag: .3, eye: .11, eyeRound: .6, iris: '#3B2A22', coat: '#5A4A44', dark: '#3A2E2B', light: '#D9C9B5', pat: { mask: .5, blaze: .5 } };
  // a greyhound type built from traits: long legs, deep chest, long snout, thin tail
  const greyhound = { ...CANIDS.wolf, len: 7.2, chest: 4, leg: 4.6, legW: .6, neck: 2.9, head: 2.4, skull: .15, snout: 2.2, snoutW: .38, earL: 1.1, earW: .7, earFlop: .45, earFlop2: .45,
    tailL: 5, tailBush: .25, tailCurl: 0, shag: .05, eye: .11, eyeRound: .6, iris: '#3B2A22', coat: '#B9B0A8', dark: '#7C736C', light: '#EEE8E0', pat: { blaze: .4 } };
  const GHOST = { ...CANIDS.wolf, coat: mixCol(PAL.sky, PAL.cream, .45), dark: mixCol(PAL.sky, PAL.cream, .3), light: mixCol(PAL.sky, PAL.cream, .7), iris: mixCol(PAL.sky, PAL.cream, .6), pat: {} };   // sky-pale, so it reads as a memory behind the dogs
  const dogA = early(1), dogB = early(2), PUPS = [0, 1, 2].map(j => vary(pupOf(dogB), 30 + j, .07));

  // ---- s07a: the camp. Two people and their dogs come home to the fire. ----
  function camp(t, lt) {
    camBegin(900 + 100 * ease(seg(t, S0 + .5, tSled)), 600, 1.15);
    iceAgeValley(t, { moon: [1540, 190], snowfall: .15, mammoths: false });
    firelightRing(1300, 935, 380, t);
    hideTent(1720, 925, 300, { fireX: 1300, door: true });
    hideTent(1950, 900, 230, { fireX: 1300 });
    person(1470, 952, 240, { pose: 'sit', seed: 4, t, flip: true, fireX: 1300, look: [-.5, .2], key: 'sitter' });
    canid(1620, 948, 24, { tr: early(3), seed: 9, boilKey: 'firedog', flip: true, curl: .3, lie: 1, eyes: 'sleepy', look: [-.6, .2] });
    // the walkers, at a steady pace, so the dogs trot beside them; they stop at the edge of the firelight
    const t0 = S0 + .2, k = seg(t, t0, tSled - .2), X = lerp(-220, 780, k), moving = k > 0 && k < 1, ph = (t - t0) * 1.5;
    person(X, 952, 240, { pose: 'walk', seed: 2, t, walk: moving ? ph : 0, fireX: 1300, look: [.6, .1], key: 'walker' });
    person(X - 160, 956, 240, { pose: 'walk', seed: 7, kind: 'child', t, walk: moving ? ph + .4 : 0, fireX: 1300, look: [.5, -.2], key: 'kid' });
    for (const [i, [dx, tr, u]] of [[240, dogA, 25], [-60, dogB, 22]].entries()) {
      const o = { tr, seed: 5 + i, boilKey: 'campdog' + i, tail: .5, look: [.4, .1], mouth: i ? 'pant' : 'closed', eyes: 'happy' };
      if (moving) { o.gait = 'trot'; o.walk = (X + 220) / (2.4 * tr.leg * u) + i * .4; } else o.wag = .6;
      canid(X + dx, 958 + i * 4, u, o);
    }
    campfire(1300, 935, 130, t);
    camEnd();
    if (lt < .55) paperWipe(.5 + lt / 1.1);
    if (t > tSled - .55) paperWipe(seg(t, tSled - .55, tSled + .55), { dir: -1 });
  }

  // ---- s07b: a dog team pulls a sled across the snow ----
  function sledRun(t, lt) {
    camBegin(1000 - 60 * seg(t, tSled, tMeadow), 620, 1.1);
    sledSnow(t);
    const X = 3318 - 330 * (t - tSled - .1), y = 930 + 1.5 * Math.sin(t * 11), s = 340;
    const sl = sled(X, y, s, { dogs: 0, flip: true, handle: false, lineLen: 1150 }), line = mixCol('#8A5A3B', PAL.ink, .25);
    for (let i = 0; i < 3; i++) {
      const tr = HUSKIES[i], dx = X - 441 - i * 383, dy = 938 + (i % 2) * 4, gy = lerp(sl.line[0][1], sl.line[1][1], (i + .6) / 3);
      boilSeed('tug ' + i); inkLine([[dx + 20, gy], [dx - 40, dy - 118]], 1, line, 'inkfine', .2);          // tug line up to the harness
      canid(dx, dy, 24, { tr, seed: i, boilKey: 'husky' + i, flip: true, gait: 'trot', walk: (3318 - X) / (2.4 * tr.leg * 24) + i * .37, tail: .6, mouth: 'pant', look: [-.5, 0] });
    }
    const [sx, sy] = sl.stand, u = 260;
    person(sx, sy, u, { pose: 'stand', seed: 6, t, flip: true, look: [-.6, .1], key: 'musher', hands: { R: [(sx - sl.handle[0]) / u, (sl.handle[1] - sy) / u], L: [-.18, -.36] } });
    sledHandle(X, y, s, { flip: true });
    camEnd();
    if (lt < .55) paperWipe(.5 + lt / 1.1, { dir: -1 });
    if (t > tMeadow - .55) paperWipe(seg(t, tMeadow - .55, tMeadow + .55));
  }

  // ---- s07c–g: the meadow. Three jobs in inset pictures, a person picks a parent, then the breeds gather. ----
  const sheep = (x, y, s, o) => {
    boilSeed('sheep ' + o.key);
    const wk = o.walk ?? 0, bob = 2 * Math.abs(Math.sin(wk * Math.PI));
    for (const [dx, ph] of [[-.3, 0], [-.12, .5], [.14, .25], [.3, .75]]) { const sw = Math.sin((wk + ph) * TAU); inkLine([[x + dx * s, y - s * .3 - bob], [x + (dx - .06 * sw) * s, y - Math.max(0, sw) * s * .05]], s * .045, PAL.ink, 'ink', 0); }
    const pts = []; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = 1 + .09 * Math.abs(Math.sin(a * 6)); pts.push([x + Math.cos(a) * s * .5 * r, y - s * .42 - bob + Math.sin(a) * s * .3 * r]); }
    paint(pts, { wash: PAL.cream, ink: PAL.ink, sw: .9, curv: .5 });
    const hx = x - s * .52, hy = y - s * .52 - bob;
    paint(ellPts(hx, hy, s * .14, s * .11, 12, .5, -.3), { wash: '#3A3038', ink: PAL.ink, sw: .8 });
    paint(ellPts(hx + s * .07, hy - s * .1, s * .07, s * .035, 8, .3, .6), { wash: '#3A3038', ink: PAL.ink, sw: .6 });
    paint(ellPts(hx - s * .06, hy - s * .02, s * .02, s * .02, 6), { wash: PAL.cream, ink: null });
  };
  // an inset picture on a cream card, in screen space; content(x, y, w, h) paints inside the picture
  const panel = (cx, cy, w, h, rot, k, key, content) => {
    if (k <= .01) return;
    push(); translate(cx, cy); rotate(rot); scale(k, k);
    boilSeed('panel ' + key);
    const m = 18, pw = w - 2 * m, ph = h - 2 * m, px = -w / 2 + m, py = -h / 2 + m;
    paint(rrPts(-w / 2 + 10, -h / 2 + 14, w, h, 12, 2), { wash: PAL.ink, washOp: 70, ink: null });
    paint(rrPts(-w / 2, -h / 2, w, h, 12, 2), { wash: PAL.cream, ink: PAL.ink, sw: 1.3 });
    paint(rectPts(px, py, pw, ph * .62, 1), { wash: PAL.sky, ink: null });
    paint(rectPts(px, py + ph * .62, pw, ph * .38, 1), { wash: PAL.sap, ink: null });
    content(px, py, pw, ph);
    paint(rrPts(px, py, pw, ph, 4, 1), { ink: PAL.ink, sw: .8 });
    pop();
  };
  const herd = (x, y, w, h) => {                                  // a collie creeps behind three sheep and steers them
    const gy = y + h * .8, tt = T - tHerd, drift = 34 * ease(seg(tt, 0, 1.3));
    for (let i = 0; i < 3; i++) sheep(x + w * (.24 + i * .13) - drift + 4 * Math.sin(tt * 3 + i), gy - i * 5, 84, { key: i, walk: tt * 1.3 + i * .3 });
    canid(x + w * .74 - drift * .9, gy + 6, 16, { tr: CANIDS.collie, seed: 1, boilKey: 'herdcollie', flip: true, gait: 'sneak', walk: drift * .9 / (.8 * CANIDS.collie.leg * 16), tail: .3, look: [-.7, .3], perk: .6 });
  };
  const hunt = (x, y, w, h) => {                                  // a hound runs flat out through the grass; a bird gets up ahead
    const gy = y + h * .8, tt = T - tHunt;
    boilSeed('hunt grass');
    for (let i = 0; i < 5; i++) { const gx = x + (((i * 131 + 60 - tt * 300) % w) + w) % w; for (const k of [-1, 0, 1]) inkLine([[gx + k * 6, gy + 4], [gx + k * 9 - 4, gy - 22 - 8 * hash(i + k)]], .8, mixCol(PAL.sap, PAL.pine, .5), 'inkfine', .4); }
    const bx = x + w * .78 + tt * 40, by = y + h * .42 - tt * 70, fl = Math.sin(tt * 30) * 6;
    inkLine([[bx - 14, by - fl], [bx, by + 4], [bx + 14, by - fl]], 1.2, PAL.ink, 'ink', .4);
    canid(x + w * .42, gy + 4, 16, { tr: hound, seed: 2, boilKey: 'hound', gait: 'run', walk: tt * 3.2, tail: .4, mouth: 'pant', look: [.8, -.2], earsBack: .3 });
  };
  const guardDog = (x, y, w, h) => {                              // a stocky dog at a hut door gives one bark
    const gy = y + h * .8, tt = T - tGuard, bark = Math.max(0, Math.sin(seg(tt, .05, .3) * Math.PI)) + Math.max(0, Math.sin(seg(tt, .38, .62) * Math.PI));
    hideTent(x + w * .34, gy + 2, 210, { door: true, lit: .35 });
    canid(x + w * .7, gy + 6, 16, { tr: guard, seed: 3, boilKey: 'guarddog', flip: true, perk: 1, tail: .4, mouth: bark > .1 ? 'open' : 'closed', mouthK: bark, head: .15 * bark, look: [-.8, 0],
      emote: tt > .1 ? '!' : null, emoteK: seg(tt, .1, .35), emoteAge: tt - .1 });
  };

  const LINEUP = [ // name, traits, spot, from (side), start time, run cycles per second
    ['chi', CANIDS.chihuahua, 300, -1, tBreeds + 1.7, 3.5], ['dane', CANIDS.greatDane, 570, -1, tBreeds - .1, 1.4], ['poodle', CANIDS.poodle, 840, -1, tBreeds + 1, 1.8],
    ['collie', CANIDS.collie, 1100, -1, tBreeds - .5, 1.8], ['dachs', CANIDS.dachshund, 1360, 1, tBreeds + .9, 3], ['grey', greyhound, 1660, 1, tBreeds - .55, 2.2]];
  function meadow(t, lt) {
    const cam = kf(t, [
      [tMeadow, [1410, 560, 1.25]], [tPick - .1, [1410, 560, 1.25]], [tPick + .6, [1420, 740, 1.3]],
      [tSel + .3, [1420, 740, 1.3]], [tSel + 2.7, [960, 600, 1]],
      [tTiny - .5, [960, 600, 1]], [tTiny - .05, [760, 700, 1.25]], [tSpeedy, [1180, 700, 1.25]],
      [tBut + 1, [960, 600, 1]], [tEvery + 1.3, [960, 580, .95]],
    ]);
    camBegin(cam[0] + 5 * Math.sin(t * .23), cam[1] + 3 * Math.sin(t * .19), cam[2]);
    meadowDay(t);
    const GY = 950;

    const ghostK = easeOut(seg(t, tEvery, tWolves + .25));
    if (ghostK > .02) {
      // the ghost of the ancestor rises behind them all
      const k = ghostK;
      push(); translate(960, 912); scale(1, k); translate(-960, -912);
      canid(960, 912, 64, { tr: GHOST, seed: 99, boilKey: 'ghost', noShadow: true, swMul: .22, eyes: 'closed', tail: .15, head: .12, breathe: false });
      pop();
    }

    if (t < tSel + 3.2) {
      // choosing: a person between two dogs points at one; that one's pups run in, and off the family goes
      const exit = t > tSel - .4, go = ease(seg(t, tSel - .3, tSel + 3.4)), vx = 900;
      const px = 1380 + vx * go, walking = go > 0 && go < 1, hand = kf(t, [[tWhich - .05, [.2, -.33]], [tWhich + .3, [.15 + Math.cos(.3) * .42, -.66 + Math.sin(.3) * .42]]]);
      const look = t < tPick - .5 ? [.6, .3] : kf(t, [[tPick - .5, [.6, .3]], [tPick - .1, [-.9, .3]], [tPick + .3, [.9, .3]]]);
      // dog B (chosen) and the pups
      const bx = 1680 + vx * go, bo = { tr: dogB, seed: 12, boilKey: 'dogB', sit: 1 - seg(t, tSel - .8, tSel - .5), tail: .5, wag: .5 + .5 * seg(t, tHave, tHave + .3), eyes: t > tWhich + .3 ? 'happy' : 'open', mouth: t > tWhich + .3 ? 'pant' : 'closed', look: [-.6, .2], ...canidTurn(t, tSel - .55, false) };
      if (walking) { bo.gait = 'trot'; bo.walk = (bx - 1680) / (2.4 * dogB.leg * 25); }
      canid(bx, GY + 4, 25, bo);
      PUPS.forEach((tr, j) => {
        const t0 = tHave - .15 + j * .18, k = ease(seg(t, t0, t0 + .8)), x0 = lerp(2400, 1800 + j * 85, k), x = x0 + vx * go, y = GY + 10 + (j - 1) * 4;
        if (k <= 0) return;
        const o = { tr, seed: 20 + j, boilKey: 'pupB' + j, tail: .6, wag: .7, eyes: 'happy', look: [-.5, .2], ...canidTurn(t, tSel - .45 + j * .1, false, .14) };
        if (k < 1) { o.gait = 'run'; o.walk = (2400 - x0) / (4.5 * tr.leg * 24); } else if (walking) { o.gait = 'run'; o.walk = (x - x0) / (4.5 * tr.leg * 24); }
        const hop = t0 + 1.1 + hash(j) * 1.4, dy = t > hop && t < hop + .4 && !exit ? 16 * Math.sin(seg(t, hop, hop + .4) * Math.PI) : 0;
        canid(x, y - dy, 24, o);
      });
      // dog A: not picked this time; it naps, then wakes and runs after everyone
      {
        const nap = ease(seg(t, tHave + .6, tHave + 1.1)), chase = ease(seg(t, tSel + .3, tSel + 2.7)), ax = 1130 + 1350 * chase;
        const ao = { tr: dogA, seed: 11, boilKey: 'dogA', sit: (1 - nap) * (1 - seg(t, tSel + .1, tSel + .3)), lie: nap * (1 - seg(t, tSel + .1, tSel + .3)), tail: .3, look: [.7, .2], eyes: nap > .5 && t < tSel ? 'sleepy' : 'open' };
        if (nap > .9 && t < tSel) { ao.emote = 'zzz'; ao.emoteK = seg(t, tHave + 1.4, tHave + 1.7); ao.emoteAge = t - tHave - 1.4; }
        if (chase > 0 && chase < 1) { ao.gait = 'run'; ao.walk = (ax - 1130) / (4.5 * dogA.leg * 25); ao.mouth = 'pant'; ao.tail = .6; }
        canid(ax, GY + 2, 25, ao);
      }
      person(px, GY, 240, { pose: walking ? 'walk' : t > tWhich ? 'point' : 'stand', aim: .3, hands: walking ? null : { R: hand }, walk: walking ? (t - tSel + .3) * 1.7 : 0, seed: 3, t, look: walking ? [.6, .1] : look, mouth: t > tWhich ? 'grin' : 'smile', key: 'picker' });
    }

    if (t > tBreeds - .8) {
      // the breeds gather from both sides, then each gets its word
      const dogs = [], A = {};
      for (const [i, [name, tr, spot, side, t0, cps]] of LINEUP.entries()) {
        const from = side < 0 ? -320 : 2240, speed = 4.5 * tr.leg * 26 * cps, dur = Math.abs(spot - from) / speed, k = seg(t, t0, t0 + dur);
        if (k <= 0) continue;
        let x = lerp(from, spot, ease(k)), y = GY + (name === 'dachs' ? 8 : 0) + (i % 2) * 3, o = { tr, seed: 40 + i, boilKey: 'breed' + i, flip: side > 0, tail: .4, look: [side > 0 ? -.4 : .4, .1], head: .04 * Math.sin(t * .9 + i) };
        if (k < 1) { o.gait = 'run'; o.walk = Math.abs(x - from) / (4.5 * tr.leg * 26); o.mouth = 'pant'; }
        const read = (tw, len = 1.2) => seg(t, tw - .05, tw + .25) * (1 - seg(t, tw + len, tw + len + .5));
        if (name === 'chi') { const r = read(tTiny); const hop = h0 => t > h0 && t < h0 + .32 ? 20 * Math.sin(seg(t, h0, h0 + .32) * Math.PI) : 0; y -= hop(tTiny) + hop(tTiny + .38); o.perk = r; o.eyes = r > .5 ? 'wide' : 'open'; if (r > .3) o.mouth = 'open', o.mouthK = .5 * Math.abs(Math.sin(t * 20)); spotAt(x, y, r); }
        if (name === 'dane') { const r = read(tGiant, 1.4); o.head = .35 * r; o.perk = r; o.tail = .4 + .3 * r; spotAt(x, y, r, 300); }
        if (name === 'poodle') { const r = read(tCurly); o.events = [tCurly]; o.head = .12 * Math.sin(t * 26) * r * (1 - seg(t, tCurly + .5, tCurly + .8)); o.wag = r; o.tail = .6; spotAt(x, y, r); }
        if (name === 'collie') { const r = read(tFluffy); o.tr = { ...tr, shag: 1 + .6 * Math.max(0, spring(t, tFluffy, 3, 10)) * 3 }; o.events = [tFluffy]; o.wag = r; spotAt(x, y, r); }
        if (name === 'dachs') { const r = read(tStretchy); const st = seg(t, tStretchy, tStretchy + .3) * (1 - seg(t, tStretchy + .7, tStretchy + 1.1)); o.tr = { ...tr, len: 8 + 3 * st }; o.eyes = st > .5 ? 'wide' : 'open'; spotAt(x, y, r, 260); }
        if (name === 'grey') {
          const r = read(tSpeedy, .5), ant = seg(t, tSpeedy - .3, tSpeedy) * (1 - seg(t, tSpeedy, tSpeedy + .1));
          o.crouch = .35 * ant; o.perk = ant; spotAt(x, y, r);
          if (t > tSpeedy) {                                    // the sprint: off to the left, then back in from the left to its spot
            const d = 2000 * seg(t, tSpeedy, tSpeedy + 1);
            x = spot - d; o.gait = 'run'; o.walk = d / (4.5 * tr.leg * 26); o.mouth = 'pant'; o.tail = 0; y = GY + 8;
            if (t > tSpeedy + 1) { const back = ease(seg(t, tBut - .1, tBut + 1.5)); x = lerp(-340, spot, back); o.flip = false; o.walk = (x + 340) / (4.5 * tr.leg * 26); if (back >= 1) { o.gait = undefined; o.walk = undefined; o.tail = .4; } }
            if (x < -340) continue;
          }
        }
        dogs.push([y, () => { A[name] = canid(x, y, 26, o); }]);
      }
      dogs.sort((a, b) => a[0] - b[0]).forEach(([, fn]) => fn());
      // "this one": the arrow names each breed on its word, and leaves as the greyhound sprints off
      if (t > tTiny - .1 && t < tSpeedy + .8 && A.grey) {
        const over = (a, d = 14) => [a.top[0], a.top[1] - d];
        const e = .25;   // the names come fast: land a beat before each word
        pointer(t, [[tTiny - e, over(A.chi)], [tGiant - e, over(A.dane)], [tCurly - e, over(A.poodle)], [tFluffy - e, over(A.collie)], [tStretchy - e, over(A.dachs)], [tSpeedy - .35, over(A.grey)]],
          { tOut: tSpeedy + .1, size: 140, glide: .28, key: 's07' });
      }
    }
    camEnd();
    // three jobs, one picture each, popping in on the word and folding away on "picked"
    const inset = [[tHerd, 400, -.03, 'herd', herd], [tHunt, 960, .02, 'hunt', hunt], [tGuard, 1520, -.025, 'guard', guardDog]];
    for (const [i, [tw, cx, rot, key, fn]] of inset.entries()) panel(cx, 330, 600, 440, rot, backOut(seg(t, tw, tw + .35)) * (1 - ease(seg(t, tPick + i * .08, tPick + i * .08 + .3))), key, fn);
    label('SELECTIVE BREEDING', 960, 175, { t, tIn: tSel, tOut: tSel + 3.2 });
    if (lt < .55) paperWipe(.5 + lt / 1.1);
    if (t > S1 - .55) { flushLetters(); paperWipe(seg(t, S1 - .55, S1 + .55)); }
  }
  const spotAt = (x, y, k, r = 230) => { if (k > .01) glow(x, y - 40, r, PAL.cream, .7 * k); };

  shots([[S0, camp], [tSled, sledRun], [tMeadow, meadow]]);
  sound('fire_crackle', S0, { gain: -20, loop: true, dur: tSled - S0, fade: .8 });
  sound('paws_snow', S0 + .8, { gain: -14 });
  sound('snow_wind', tSled, { gain: -22, loop: true, dur: tMeadow - tSled, fade: .8 });
  sound('sled_run', tSled + .2, { gain: -12, loop: true, dur: tMeadow - tSled - .2, fade: .6 });
  sound('meadow_birds', tMeadow, { gain: -20, loop: true, dur: S1 - tMeadow, fade: 1 });
  sound('sheep_bleats', tHerd + .05, { gain: -12 });
  sound('bark_friendly', tGuard + .1, { gain: -10 });
  sound('pup_yips', tHave + .2, { gain: -14 });
  sound('label_pop', tSel, { gain: -14 });
  sound('pup_yips', tTiny, { gain: -16 });
})();
