// s03 Traits: a wolf family, what traits are, Frost and Ember, and pups inheriting traits.
(() => {
  const [S0, S1] = S('s03');
  const Y = 955, U = 23;
  // The family: two parents and three young. Ember and Frost are siblings, and they differ in temperament.
  const big = { ...vary(CANIDS.wolf, 3, .06), coat: '#8F8C92', light: '#E3E0E4' };
  const dark = { ...vary(CANIDS.wolf, 7, .06), coat: '#5E5A66', dark: '#3E3A46', light: '#B9B4BE' };
  const young = vary(mixTraits(CANIDS.wolf, pupOf(CANIDS.wolf), .35), 11, .05);
  const PACK = [
    { id: 'big', tr: big, x: 290, u: U * 1.12, seed: 1 },
    { id: 'dark', tr: dark, x: 610, u: U, seed: 2 },
    { id: 'frost', tr: CANIDS.frost, x: 905, u: U, seed: 3 },
    { id: 'ember', tr: CANIDS.ember, x: 1345, u: U, seed: 4 },
    { id: 'young', tr: young, x: 1650, u: U * .82, seed: 5 },
  ];
  const cone = [1125, 975];                    // where the pinecone lands, between Frost and Ember
  const tDrop = word('s03e', 'nervous') - .5, tLand = tDrop + .5;

  // A soft pool of moonlight on the snow under whoever the narrator is pointing at.
  const spot = (x, k) => { if (k > .01) glow(x, Y - 60, 230, PAL.cream, .55 * k); };
  // paper wipes at a boundary time tb (cover at tb): the earlier shot calls wipeOut, the later one wipeIn
  const wipeOut = (t, tb, o) => { if (t > tb - .55) { flushLetters(); paperWipe(seg(t, tb - .55, tb + .55), o); } };
  const wipeIn = (lt, o) => { if (lt < .55) paperWipe(.5 + lt / 1.1, o); };

  function valley(t, lt, dur) {
    const tBig = word('s03c', 'bigger'), tDark = word('s03c', 'darker'), tWhite = word('s03c', 'white');
    const tFrost = word('s03f', 'frost'), tEmber = word('s03g', 'ember');
    // camera: arrive (continuing s02's push into the page), widen for the row, then close on Frost and on Ember
    const cam = kf(t, [
      [S0, [930, 640, 1.14]], [S0 + 1.6, [960, 620, 1]], [L('s03b').t0, [960, 620, 1]], [L('s03b').t1, [980, 690, 1.12]],
      [tBig - .3, [980, 690, 1.12]], [L('s03d').t0, [960, 650, 1.03]], [L('s03e').t0 + .6, [1060, 700, 1.25]],
      [tFrost - .7, [1060, 700, 1.25]], [tFrost - .1, [960, 790, 1.85]], [tEmber - .6, [960, 790, 1.85]], [tEmber + .1, [1230, 790, 1.85]],
    ]);
    camBegin(cam[0] + 8 * Math.sin(t * .31), cam[1] + 5 * Math.sin(t * .23), cam[2]);
    iceAgeValley(t, { moon: [1540, 190], mammoths: { x: 1400, speed: 9 }, snowfall: .25 });

    // a near pine behind the row that drops the pinecone
    boilSeed('s03 pine');
    const pine = [[1065, 850], [1185, 850], [1155, 760], [1175, 760], [1140, 650], [1160, 650], [1125, 520], [1090, 650], [1110, 650], [1075, 760], [1095, 760]];
    paint(pine, { wash: mixCol(PAL.pine, PAL.night, .4), ink: mixCol(PAL.ink, PAL.night, .3), sw: .7 });
    for (const [a, b, c] of [[[1095, 760], [1125, 740], [1155, 760]], [[1105, 650], [1125, 630], [1145, 650]]]) paint([a, b, c, [c[0] - 10, c[1] + 10], [a[0] + 10, a[1] + 10]], { wash: mixCol(PAL.snow, PAL.dusk, .35), ink: null });
    spot(PACK[0].x, seg(t, tBig - .2, tBig + .3) * (1 - seg(t, tDark - .2, tDark + .2)));
    spot(PACK[1].x, seg(t, tDark - .2, tDark + .3) * (1 - seg(t, tWhite - .2, tWhite + .2)));
    spot(PACK[3].x, seg(t, tWhite - .2, tWhite + .3) * (1 - seg(t, L('s03d').t0 + .5, L('s03d').t0 + 1)));

    // the pinecone: falls, bounces once, lands with a puff of snow
    {
      // it hangs on the branch from the start, wobbles, then drops
      const k = seg(t, tDrop, tLand), wob0 = t < tDrop ? .25 * Math.sin(t * 40) * seg(t, tDrop - .5, tDrop) : 0, b = t > tLand ? Math.max(0, Math.sin(seg(t, tLand, tLand + .3) * Math.PI)) * 18 : 0;
      const px = cone[0] + (t > tLand ? 6 * seg(t, tLand, tLand + .3) : 0), py = lerp(655, cone[1], easeIn(k)) - b;
      boilSeed('s03 cone');
      paint(ellPts(px, py - 26, 20, 30, 14, 1.5, wob0 + .3 * Math.sin(t * 3) * seg(t, tDrop, tLand) * (1 - seg(t, tLand, tLand + .4))), { wash: '#8A5A36', ink: PAL.ink, sw: 1 });
      for (let i = 0; i < 4; i++) inkLine([[px - 16, py - 44 + i * 12], [px, py - 36 + i * 12], [px + 16, py - 44 + i * 12]], .6, PAL.ink, 'inkfine', .3);
      const puff = seg(t, tLand, tLand + .7);
      if (puff > 0 && puff < 1) for (let i = 0; i < 7; i++) {
        const a = Math.PI + i / 6 * Math.PI, r = 20 + 60 * easeOut(puff);
        paint(ellPts(px + Math.cos(a) * r, py + Math.sin(a) * r * .5 - 6, 7 * (1 - puff) + 2, 5 * (1 - puff) + 2, 8), { wash: PAL.snow, washOp: 255 * (1 - puff), ink: null });
      }
    }

    // the pack trots in, stops, and sits in a row
    const tArrive = S0 + 3.4, A = {};
    for (const [i, w] of PACK.entries()) {
      const d = hash(i * 13) * .5, k = seg(t, S0 - .3 + d * .3, tArrive + d), dist = (1 - ease(k)) * 1900;
      const moving = k < 1, x0 = w.x - dist;
      let o = { tr: w.tr, seed: w.seed, boilKey: 'pack' + i };
      if (moving) o = { ...o, walk: -dist / (2.4 * w.tr.leg * w.u), gait: 'trot', tail: .1 };
      else o.sit = ease(seg(t, tArrive + d + .1, tArrive + d + .7));
      // everyone keeps small, different idles: ears, heads, glances
      o.head = .1 * Math.sin(t * .7 + i * 2) ; o.look = [.3 * Math.sin(t * .4 + i), 0];
      let x = x0;
      if (w.id === 'big') {                                // "this one is bigger": stands tall
        const a = seg(t, tBig - .1, tBig + .4) * (1 - seg(t, tDark, tDark + .5));
        o.sit = (o.sit ?? 0) * (1 - a); o.head = .35 * a; o.perk = a; o.tail = .5 * a;
      }
      if (w.id === 'dark') {                               // "darker coat": shakes snow off
        const a = seg(t, tDark + .05, tDark + .9);
        o.rot = a > 0 && a < 1 ? .06 * Math.sin(a * 30) * (1 - a) : 0; o.events = [tDark + .05];
      }
      if (w.id === 'ember') {                              // "white patch on its chest": puffs it out
        const a = seg(t, tWhite, tWhite + .4) * (1 - seg(t, L('s03d').t0 + .4, L('s03d').t0 + 1));
        o.head = .3 * a + o.head * (1 - a); o.perk = a;
      }
      // the pinecone lands: some flinch, some lean in
      const r = t - tLand;
      if (r > 0) {
        if (w.id === 'frost') {
          const f = seg(t, tLand + .05, tLand + .3), back = ease(seg(t, tFrost + .3, tFrost + 1.2)) * 45;
          o = { ...o, sit: (o.sit ?? 0) * (1 - f), crouch: .55 * f, earsBack: f, tail: -.8 * f, look: [.6, .3], head: -.1 * f, eyes: f > .5 ? 'wide' : 'open' };
          x -= back; if (back > 0 && back < 45) { o.walk = -back / (.8 * w.tr.leg * w.u); o.gait = 'sneak'; }
          if (t > word('s03f', 'careful')) Object.assign(o, { emote: 'sweat', emoteK: seg(t, word('s03f', 'careful'), word('s03f', 'careful') + .3), emoteAge: t - word('s03f', 'careful') });
        } else if (w.id === 'ember') {
          const f = seg(t, tLand + .3, tLand + .7), stand = seg(t, tEmber + .32, tEmber + .8), step = ease(seg(t, tEmber + .6, tEmber + 1.6)) * -80;
          // a drawn turn toward the pinecone: side → front → side facing left
          const tt = tEmber + .15;
          o = { ...o, sit: (o.sit ?? 0) * (1 - stand), perk: f, look: [t > tt ? -.2 : -.8, .6], head: -.25 * f, ...canidTurn(t, tt, true) };
          if (stand > 0) {
            x += step; if (step < 0 && step > -80) { o.walk = -step / (1.53 * w.tr.leg * w.u); o.gait = 'walk'; }
            const sniff = seg(t, word('s03g', 'calmer') - .1, word('s03g', 'calmer') + .4);
            o.head = lerp(-.25, -.85, sniff) + .06 * Math.sin(t * 14) * sniff; o.wag = .5 * seg(t, word('s03g', 'curious'), word('s03g', 'curious') + .4);
            o.tail = .3; o.eyes = t > word('s03g', 'curious') + .3 ? 'happy' : 'open';
          }
        } else if (w.id === 'young') o = { ...o, crouch: .4 * seg(t, tLand, tLand + .2) * (1 - seg(t, tLand + 1.5, tLand + 2.5)), earsBack: .6 * (1 - seg(t, tLand + 1, tLand + 2.5)), look: [-.8, .2] };
        else o = { ...o, perk: seg(t, tLand, tLand + .3), look: [.9, .3] };
      }
      A[w.id] = canid(x, Y + (w.id === 'young' ? 6 : 0), w.u, o);
    }
    // "this one": the rose arrow touches each wolf as it's named (head, back, then the white chest patch)
    const up = (p, d = 14) => [p[0], p[1] - d];
    pointer(t, [[word('s03c', 'this', 0), up(A.big.top)], [word('s03c', 'this', 1), up(A.dark.back, 6), -.35], [word('s03c', 'this', 2), [A.ember.chest[0] + 18, A.ember.chest[1] - 6], .75]],
      { tOut: word('s03d', 'traits') - .35, size: 150, key: 's03' });
    camEnd();
    label('TRAITS', 960, 170, { t, tIn: word('s03d', 'traits'), tOut: L('s03e').t0 + 1.2 });
    // out: a paper wipe into the next generation
    const tw = L('s03h').t0 - .55;
    if (t > tw) { flushLetters(); paperWipe(seg(t, tw, tw + 1.1)); }
  }

  // Next spring at the den: Ember, her mate, and four pups that each got a mix of traits.
  const PUPS = [.1, .3, .72, .9].map((k, i) => ({ tr: vary(pupOf(mixTraits(CANIDS.ember, dark, k)), 40 + i, .08), k, x: [880, 1060, 1260, 1440][i], seed: 20 + i }));
  function den(t, lt, dur) {
    const tPups = word('s03h', 'pups'), tInh = word('s03h', 'inheriting'), tMom = word('s03i', 'mom'), tDad = word('s03i', 'dad'), tDiff = word('s03i', 'different');
    camBegin(1080 + 15 * Math.sin(t * .2), 760, 1.22 + .04 * seg(t, L('s03h').t0, S1));
    iceAgeValley(t, { moon: [300, 170], snowfall: .12, mammoths: false });
    // the den: a low earth-and-rock mound under a pine root, dark mouth on the left
    boilSeed('s03 den');
    paint([[40, 960], [70, 850], [150, 780], [270, 765], [360, 805], [410, 885], [430, 965]], { wash: '#6B5B55', fill: '#4E423F', fillOp: 90, bleed: .1, tex: .6, ink: PAL.ink, sw: 1, curv: .4 });
    paint(ellPts(300, 925, 62, 44, 18, 2), { wash: '#2A2230', ink: PAL.ink, sw: .8 });
    const E = canid(600, Y, U * 1.2, { tr: CANIDS.ember, lie: 1, head: .1, seed: 4, look: [.5, .2], eyes: t > tDiff ? 'happy' : 'open', tail: .1, boilKey: 'den ember' });
    const D = canid(1700, Y - 6, U * 1.2, { tr: dark, seed: 2, flip: true, head: .05, look: [-.4, .3], tail: .2, wag: .3 * seg(t, tDad, tDad + .4), boilKey: 'den dad' });
    const pupAt = [];
    for (const [i, p] of PUPS.entries()) {
      const t0 = tPups - .4 + i * .28, k = seg(t, t0, t0 + .8);
      if (k <= 0) continue;
      const [x, y] = arcPt([300, Y + 14], [p.x, Y + 14], 25, easeOut(k)), hop = t0 + 1.2 + hash(i) * 2;
      // the two with Mom's blaze turn to face her (a drawn turn through the front view); the others face Dad
      const tt = t0 + .85, faceMom = i < 2;
      let o = { tr: p.tr, seed: p.seed, boilKey: 'pup' + i, tail: .5, wag: .4, look: [faceMom ? .3 : .6, .2],
        ...(faceMom ? canidTurn(t, tt, true, .12) : {}) };
      if (k < 1) o = { ...o, walk: (p.x - 300) * easeOut(k) / (4.5 * p.tr.leg * U * .95), gait: 'run' };
      // "every pup is a little different": each one does its own thing
      if (t > tDiff - .3) {
        const d = t - tDiff + .3;
        if (i === 0) o = { ...o, sit: 1, eyes: 'happy', mouth: 'pant' };
        if (i === 1) o = { ...o, crouch: .6 * Math.max(0, Math.sin(d * 5)), tail: .9, wag: 1 };
        if (i === 2) o = { ...o, head: .9 * seg(d, 0, .4), mouth: 'howl', eyes: 'closed' };
        if (i === 3) o = { ...o, lie: seg(d, 0, .5), eyes: 'sleepy', emote: 'zzz', emoteK: seg(d, .5, .9), emoteAge: d };
      }
      pupAt.push(canid(x, y - (t > hop && t < hop + .5 ? 30 * Math.sin(seg(t, hop, hop + .5) * Math.PI) : 0), U * .95, o));
    }
    // teal threads: Ember to the pups with her blaze, then Dad to the darker pups
    if (pupAt.length === 4) {
      threads(E.chest, [pupAt[0].chest, pupAt[1].chest], seg(t, tInh + .3, tInh + 1.3), { key: 'mom', sw: 2.4 });
      threads(D.chest, [pupAt[2].chest, pupAt[3].chest], seg(t, tDad - .1, tDad + .9), { key: 'dad', sw: 2.4 });
      if (t > tMom - .2 && t < tMom + .5) glow(...E.chest, 90, PAL.teal, .6 * Math.sin(seg(t, tMom - .2, tMom + .5) * Math.PI));
    }
    camEnd();
    label('INHERIT', 960, 170, { t, tIn: tInh, tOut: tHome - 1.3 });
    if (lt < .55) paperWipe(.5 + lt / 1.1);
    wipeOut(t, tHome, { dir: -1 });
  }

  // ---------- s03j–l: back home. What Biscuit learned (sit for cheese) is not inherited; floppy ears are. ----------
  const tHome = L('s03j').t0;                                   // paper wipe back to the living room
  const tRet = word('s03l', 'calm') - .3;                        // ...and back to Ember's calm pups
  const BX = 760, BY = 950, BU = 48;                             // Biscuit, big, on the rug
  const CLOUD = [1380, 430, 860, 440], CG = 588;                 // the thought cloud (centre, size) and its ground line
  const CPUPS = [0, 1, 2].map(i => ({ tr: vary(pupOf(CANIDS.biscuit), 50 + i, .08), x: [1090, 1380, 1620][i], seed: 30 + i }));
  const tHand = word('s03k', 'biscuit') - 1.4, tSit = word('s03k', 'sit'), tCheese = word('s03k', 'cheese'), tEat = tCheese + .45;
  const tPups = word('s03k', 'puppies'), tTry = word('s03k', 'born'), tWob = word('s03k', 'knowing'), tFall = word('s03k', 'how'), tUp = word('s03k', 'learn');
  const tLearn = word('s03l', 'learn'), tPassed = word('s03l', 'passed'), tDown = word('s03l', 'down'), tBorn = word('s03l', 'born'), tBe = word('s03l', 'be');

  // A sleeve and hand from the right edge, pinching a wedge of cheese at (hx, hy). ck = cheese scale (0 = eaten).
  function hand(hx, hy, ck) {
    boilSeed('s03 hand');
    const sleeve = mixCol(PAL.dusk, PAL.cream, .3), skin = '#E9C3A0';
    paint(ribbon([[hx + 960, hy - 60], [hx + 520, hy - 12], [hx + 96, hy + 8]], 126, 84), { wash: sleeve, ink: PAL.ink, sw: 1.2 });
    paint(ellPts(hx + 92, hy + 8, 15, 44, 14, 1), { wash: mixCol(sleeve, PAL.cream, .35), ink: PAL.ink, sw: .9 });
    paint(ellPts(hx + 52, hy + 4, 42, 34, 18, 1.2, .1), { wash: skin, ink: PAL.ink, sw: 1.1 });
    paint(ribbon([[hx + 52, hy - 14], [hx + 24, hy - 16], [hx + 4, hy - 6]], 20, 13), { wash: skin, ink: PAL.ink, sw: 1 });
    paint(ribbon([[hx + 52, hy + 16], [hx + 26, hy + 20], [hx + 6, hy + 10]], 20, 13), { wash: skin, ink: PAL.ink, sw: 1 });
    if (ck > .02) {
      push(); translate(hx, hy); scale(ck);
      paint([[2, -8], [-58, 30], [4, 34]], { wash: mixCol(PAL.ochre, PAL.cream, .4), ink: PAL.ink, sw: 1, curv: .1 });
      for (const [cx, cy, r] of [[-28, 18, 6], [-8, 24, 4.5], [-14, 8, 3.5]]) paint(ellPts(cx, cy, r, r * .8, 10), { wash: mixCol(PAL.ochre, PAL.ink, .25), ink: null });
      pop();
    }
  }
  // Thought cloud: a bumpy cream loop (o.k scales it in around its bottom-left, toward Biscuit), returns nothing.
  function cloudShape([cx, cy, w, h]) {
    const P = [], n = 44;
    for (let i = 0; i < n; i++) { const a = i / n * TAU, b = 1 + .11 * Math.abs(Math.sin(a * 5.5 + .4)) + .03 * Math.sin(a * 13); P.push([cx + Math.cos(a) * w / 2 * b, cy + Math.sin(a) * h / 2 * b]); }
    return P;
  }
  // A thread that starts like an inheritance thread but only reaches part way, then frays and falls (f 0→1).
  function fray(p0, p1, k, f, key) {
    if (k <= 0 || f >= 1) return;
    boilSeed('fray ' + key);
    const [x0, y0] = p0, [x1, y1] = p1, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, n = 26;
    const P = []; for (let i = 0; i <= n; i++) { const u = i / n, b = -Math.sin(u * Math.PI) * .16 * L + Math.sin(u * TAU * 1.3 + 1) * .015 * L; P.push([x0 + dx * u + nx * b, y0 + dy * u + ny * b]); }
    const fe = ease(f), reach = .6 * ease(k) * (1 - .3 * fe), m = Math.max(1, Math.floor(reach * n)), Q = P.slice(0, m + 1), col = mixCol(PAL.teal, PAL.wall, fe * .85);
    if (Q.length > 2) { paint(ribbon(Q, 12, 12), { fill: PAL.teal, fillOp: 60 * (1 - fe), bleed: .3, tex: .3, ink: null }); inkLine(Q, 2.4 * (1 - .4 * fe), col, 'ink', .5); }
    const q0 = backOut(seg(k, 0, .2)) * (1 - fe); if (q0 > 0) paint(ellPts(x0, y0, 9.6 * q0, 9.6 * q0, 12, .4), { wash: PAL.teal, ink: null });
    const tip = Q[Q.length - 1], nx2 = P[Math.min(n, m + 3)], d = [(nx2[0] - tip[0]) * .5, (nx2[1] - tip[1]) * .5];
    if (f <= 0) paint(ellPts(tip[0], tip[1], 4, 4, 8), { wash: mixCol(PAL.teal, PAL.cream, .5), ink: null });
    else for (let w = 0; w < 3; w++) {   // loose strands: they reach on a little, then droop and fade
      const s = w - 1, drop = fe * fe * (90 + 50 * hash(w + 3));
      inkLine([tip, [tip[0] + d[0] * .7 + s * 9, tip[1] + d[1] * .7 + s * 8 + drop * .2], [tip[0] + d[0] * 1.6 + s * 26, tip[1] + d[1] * 1.6 + s * 22 + drop]], 1.8 * (1 - .5 * fe), col, 'inkfine', .5);
    }
  }
  // Mid-point of the near floppy ear, from the rig's head anchor (the ear hangs just behind the skull centre).
  const earOf = (a, u, tr, dir) => [a.head[0] - dir * .22 * tr.head * u, a.head[1] + .05 * tr.head * u];

  function home(t, lt, dur) {
    camBegin(960 + 5 * Math.sin(t * .2), 640, 1.1);
    homeNight(t, { moon: [900, 250] });
    // Biscuit: standing on the rug, notices the hand, sits on "sit", eats on "cheese", then looks up at the thought cloud
    const notice = ease(seg(t, tHand + .7, tHand + 1.1)), sit = ease(seg(t, tSit - .05, tSit + .45)), eat = seg(t, tEat - .15, tEat + .1) * (1 - seg(t, tEat + .15, tEat + .4));
    const up = ease(seg(t, tPups - .2, tPups + .3));
    const bo = { tr: CANIDS.biscuit, seed: 9, boilKey: 'home biscuit', sit, tail: .8, wag: .35 * notice + .5 * seg(t, tSit, tSit + .3) * (1 - seg(t, tPups, tPups + .5)) + .3 * seg(t, tBe, tBe + .3),
      head: .1 * Math.sin(t * .8) * (1 - notice) + .35 * notice * (1 - up) + .3 * up, look: [.4 + .3 * notice, -.5 * notice * (1 - up) - .7 * up],
      eyes: t > tEat + .3 && t < tPups + .2 ? 'happy' : notice > .5 && t < tEat ? 'wide' : 'open', mouth: eat > .3 ? 'open' : t > tEat + .3 && t < tPups ? 'smile' : 'closed', mouthK: .55,
      perk: .6 * notice, events: [tHand + .75, tSit] };
    if (t > tCheese + .7 && t < tCheese + 1.4) Object.assign(bo, { emote: 'heart', emoteK: seg(t, tCheese + .7, tCheese + 1), emoteAge: t - tCheese - .7 });
    const B = canid(BX, BY, BU, bo);
    // the hand: slides in from the right, dips the cheese to the nose, then withdraws
    const hin = ease(seg(t, tHand, tHand + 1)), dip = ease(seg(t, tCheese - .05, tCheese + .4)), out = ease(seg(t, tEat + .5, tEat + 1.3));
    if (hin > 0 && out < 1) {
      const hold = [B.nose[0] + 150, B.nose[1] - 170], near = [B.nose[0] + 34, B.nose[1] - 6];
      const p = [lerp(hold[0], near[0], dip) + (1 - hin) * 760 + out * 900, lerp(hold[1], near[1], dip) - out * 120];
      hand(p[0], p[1], 1 - seg(t, tEat - .1, tEat + .1));
    }
    // the thought cloud: three bubbles from Biscuit's head, then the cloud with three imagined Biscuit puppies
    const ck = backOut(seg(t, tPups, tPups + .5));
    for (let i = 0; i < 3; i++) {
      const bk = backOut(seg(t, tPups - .45 + i * .15, tPups - .15 + i * .15)), u = (i + 1) / 4;
      if (bk > 0) { boilSeed('s03 bubble ' + i); paint(ellPts(lerp(B.top[0] + 20, 990, u), lerp(B.top[1] - 30, 610, u) - 4 * Math.sin(t * 2 + i), (10 + 9 * i) * bk, (9 + 7 * i) * bk, 14, .8), { wash: PAL.cream, ink: PAL.ink, sw: 1 }); }
    }
    let pupAt = [];
    if (ck > 0) {
      const [cx, cy, cw, chh] = CLOUD;
      push(); translate(cx - cw / 2, cy + chh / 2); scale(ck); translate(-(cx - cw / 2), -(cy + chh / 2));
      boilSeed('s03 cloud');
      paint(cloudShape(CLOUD), { wash: PAL.cream, ink: PAL.ink, sw: 1.3, curv: .5 });
      paint(ellPts(cx, CG + 8, cw * .4, 16, 20, 3), { fill: mixCol(PAL.snowSh, PAL.cream, .5), fillOp: 70, bleed: .35, ink: null });
      for (const [i, p] of CPUPS.entries()) {
        const d = t - tPups, o = { tr: p.tr, seed: p.seed, boilKey: 'cloud pup ' + i, tail: .8, wag: .5, eyes: 'open', swMul: 1.1 };
        let x = p.x, y = CG, rot = 0, pivot = null;
        if (i === 0) {   // tumbles about: a play bow, then little hops
          const hop = Math.max(0, Math.sin(d * 4.2)), bow = .5 + .5 * Math.sin(d * 1.3);
          o.crouch = .6 * bow; o.wag = 1; o.eyes = 'happy'; o.mouth = 'pant'; y -= 22 * hop * hop * seg(d, .8, 1.2);
        } else if (i === 1) {   // tries to sit like Biscuit, wobbles, topples over backward, rights itself and tries again
          const fall = ease(seg(t, tFall, tFall + .45)) * (1 - ease(seg(t, tUp, tUp + .5))), wob = .1 * Math.sin((t - tWob) * 22) * seg(t, tWob, tFall) * (1 - seg(t, tFall, tFall + .3));
          o.sit = ease(seg(t, tTry, tTry + .45)) * (1 - seg(t, tUp + .5, tUp + .6)) + ease(seg(t, tUp + .6, tUp + 1.05));
          o.look = [.4, -.6]; o.head = .35 * seg(t, tTry, tTry + .45) * (1 - fall) - .3 * fall; o.eyes = fall > .5 ? 'wide' : 'open'; o.tail = .5; o.wag = .6 * (1 - fall);
          rot = wob - 1.55 * fall; pivot = [x - 1.5 * U, y]; if (fall > .01) o.noShadow = true;
          if (t > tFall + .4 && t < tUp + .2) Object.assign(o, { emote: '!?', emoteK: seg(t, tFall + .4, tFall + .7), emoteAge: t - tFall - .4 });
          if (t > tUp + .9) o.eyes = 'happy';
        } else {   // rolls onto its back and kicks, then sits up to watch
          const roll = ease(seg(d, .6, 1.1)) * (1 - ease(seg(t, tFall + .6, tFall + 1.1)));
          o.lie = roll; o.tail = .4; o.wag = .8; o.head = -.2 * roll; o.look = [-.2, -.4]; o.flip = true; o.sit = ease(seg(t, tFall + 1.1, tFall + 1.5)); o.eyes = t > tFall + .5 ? 'wide' : 'happy';
          if (t > tUp + .6) o.eyes = 'happy';
        }
        if (pivot) { push(); translate(...pivot); rotate(rot); translate(-pivot[0], -pivot[1]); }
        pupAt.push(canid(x, y, U * 1.05, o));
        if (pivot) pop();
      }
      pop();
    }
    // s03l: the "sit" thread frays and falls short; the ear thread arrives
    if (ck >= 1 && pupAt.length === 3) {
      fray(B.back, pupAt[1].chest, seg(t, tLearn, tPassed), seg(t, tPassed, tDown + .55), 'sit');
      const ears = pupAt.map((a, i) => earOf(a, U * 1.05, CPUPS[i].tr, i === 2 ? -1 : 1)), eB = earOf(B, BU, CANIDS.biscuit, 1);
      if (t > tBorn - .2 && t < tBorn + .6) glow(...eB, 80, PAL.teal, .6 * Math.sin(seg(t, tBorn - .2, tBorn + .6) * Math.PI));
      threads(eB, ears, seg(t, tBorn - .05, tBe + .25), { key: 'ears', sw: 2.4, sag: -.2 });
    }
    camEnd();
    wipeIn(lt, { dir: -1 });
    wipeOut(t, tRet);
  }

  // A brief return to Ember's calm pups: "being calm or nervous is partly something an animal is born with".
  function calmPups(t, lt, dur) {
    const tCalm = word('s03l', 'calm'), tBornW = word('s03l', 'born', 1);
    camBegin(1010 + 10 * Math.sin(t * .2), 800, 1.4 + .05 * seg(t, tRet, S1));
    iceAgeValley(t, { moon: [300, 170], snowfall: .12, mammoths: false });
    boilSeed('s03 den');
    paint([[40, 960], [70, 850], [150, 780], [270, 765], [360, 805], [410, 885], [430, 965]], { wash: '#6B5B55', fill: '#4E423F', fillOp: 90, bleed: .1, tex: .6, ink: PAL.ink, sw: 1, curv: .4 });
    paint(ellPts(300, 925, 62, 44, 18, 2), { wash: '#2A2230', ink: PAL.ink, sw: .8 });
    spot(600, seg(t, tCalm - .1, tCalm + .3) * (1 - seg(t, tCalm + 1.2, tCalm + 1.8)));
    const E = canid(600, Y, U * 1.2, { tr: CANIDS.ember, lie: 1, head: .15, seed: 4, look: [.5, .2], eyes: t > tCalm ? 'happy' : 'open', tail: .1, wag: .3 * seg(t, tCalm, tCalm + .4), boilKey: 'calm ember' });
    const pupAt = [];
    for (const [i, p] of PUPS.entries()) {
      const o = { tr: p.tr, seed: p.seed, boilKey: 'calm pup' + i, tail: .3, look: [.3, .2], events: [tCalm + .3 + hash(i) * .8] };
      if (i === 0) Object.assign(o, { sit: 1, eyes: 'happy', mouth: 'smile' });
      if (i === 1) Object.assign(o, { lie: 1, head: .1, eyes: 'open', wag: .3 });
      if (i === 2) Object.assign(o, { curl: 1, eyes: 'closed' });
      if (i === 3) Object.assign(o, { sit: 1, head: .2 * Math.sin(t * .9), eyes: 'sleepy' });
      pupAt.push(canid(p.x, Y + 14, U * .95, o));
    }
    if (t > tBornW - .2 && t < tBornW + .5) glow(...E.chest, 90, PAL.teal, .6 * Math.sin(seg(t, tBornW - .2, tBornW + .5) * Math.PI));
    threads(E.chest, pupAt.map(a => a.chest), seg(t, tBornW - .1, tBornW + 1.1), { key: 'calm', sw: 2.4 });
    camEnd();
    wipeIn(lt);
    wipeOut(t, S1);
  }

  shots([[S0, valley], [L('s03h').t0, den], [tHome, home], [tRet, calmPups]]);
  sound('snow_wind', S0, { gain: -20, loop: true, dur: tHome - S0, fade: 1.2 });
  sound('paws_snow', S0 + .2, { gain: -12 });
  sound('pinecone_plop', tLand - .05, { gain: -6 });
  sound('label_pop', word('s03d', 'traits'), { gain: -14 });
  sound('pup_yips', word('s03h', 'pups') - .1, { gain: -12 });
  sound('label_pop', word('s03h', 'inheriting'), { gain: -14 });
  sound('pup_yips', word('s03i', 'different') - .2, { gain: -16 });
  sound('room_tone_night', tHome, { gain: -24, loop: true, dur: tRet - tHome + .4, fade: .8 });
  sound('cheese_munch', tEat - .05, { gain: -14 });
  sound('pup_yips', tPups + .3, { gain: -14 });
  sound('pup_yips', tFall + .3, { gain: -12 });
  sound('snow_wind', tRet - .2, { gain: -22, loop: true, dur: S1 - tRet + .6, fade: 1 });
})();
