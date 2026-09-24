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
    const tArrive = S0 + 3.4;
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
      canid(x, Y + (w.id === 'young' ? 6 : 0), w.u, o);
    }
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
    label('INHERIT', 960, 170, { t, tIn: tInh, tOut: S1 - 1.2 });
    if (lt < .55) paperWipe(.5 + lt / 1.1);
  }

  shots([[S0, valley], [L('s03h').t0, den]]);
  sound('snow_wind', S0, { gain: -20, loop: true, dur: L('s03j').t0 - S0, fade: 1.2 });
  sound('paws_snow', S0 + .2, { gain: -12 });
  sound('pinecone_plop', tLand - .05, { gain: -6 });
  sound('label_pop', word('s03d', 'traits'), { gain: -14 });
  sound('pup_yips', word('s03h', 'pups') - .1, { gain: -12 });
  sound('label_pop', word('s03h', 'inheriting'), { gain: -14 });
  sound('pup_yips', word('s03i', 'different') - .2, { gain: -16 });
})();
