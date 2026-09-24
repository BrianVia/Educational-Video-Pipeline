// canid_sheets.js: model sheets for the canid rig, as standalone loops (see LOOPS in timeline.js). Render with e.g.
//   node render.mjs --loop=canids --sheet=0 --cols=1 --w=1280 --out=out/check/canids.jpg
//   node render.mjs --loop=poses --strip=0:0.5 --cols=6 --out=out/check/poses_strip.jpg
(() => {
  const paper = () => paint(rectPts(-100, -100, W + 200, H + 200), { wash: PAL.paper, ink: null });
  const groundLine = yy => { boilSeed('ground' + yy); inkLine([[40, yy], [W / 2, yy + 1], [W - 40, yy]], .8, mixCol(PAL.ink, PAL.paper, .55), 'inkfine', .3); };
  // a bone, drawn at the mouth by the mouthProp hook (x runs forward along the snout)
  const bone = (u, sw) => {
    const L = 2.2 * u, r = .34 * u;
    paint(rrPts(-L / 2, -.22 * u, L, .44 * u, .15 * u, u * .03), { wash: PAL.cream, ink: PAL.ink, sw: sw * .7 });
    for (const s of [-1, 1]) for (const k of [-1, 1]) paint(ellPts(s * L / 2, k * .22 * u, r, r * .8, 12), { wash: PAL.cream, ink: PAL.ink, sw: sw * .7 });
  };

  // ---- canids: every preset standing, comparable scale ----
  const ROW1 = ['wolf', 'ember', 'frost', 'pup', 'husky', 'collie', 'greatDane'], ROW2 = ['biscuit', 'dachshund', 'poodle', 'chihuahua', 'foxWild', 'foxTame'];
  LOOPS.canids = t => {
    paper();
    [[ROW1, 470], [ROW2, 930]].forEach(([row, yy], r) => {
      groundLine(yy);
      row.forEach((name, i) => canid(180 + i * 260 + (r ? 120 : 0), yy, 16, { tr: CANIDS[name], seed: i + r * 7, boilKey: name, tail: name === 'foxWild' ? 0 : .1 }));
    });
  };
  LOOPS.canids.len = 2;

  // ---- poses: Ember and Biscuit through the acting vocabulary; a timed loop so the gaits cycle ----
  const POSES = t => [
    ['walk', { walk: t * 1.1, gait: 'walk' }], ['trot', { walk: t * 1.9, gait: 'trot', tail: .3 }], ['run', { walk: t * 2.7, gait: 'run', tail: .5, mouth: 'pant' }],
    ['sneak', { walk: t * .7, gait: 'sneak', earsBack: .3, tail: -.4 }], ['sit', { sit: 1, tail: .2, wag: .5 }], ['lie', { lie: 1, eyes: 'sleepy' }], ['curl', { curl: 1, eyes: 'closed', emote: 'zzz' }],
    ['crouch', { crouch: 1, earsBack: .5, eyes: 'wide', tail: -.3 }], ['howl', { sit: .6, head: 1, mouth: 'howl', eyes: 'closed', earsBack: .4, emote: 'music' }],
    ['sniff', { head: -1, crouch: .15, eyes: 'open', look: [0, .6] }], ['carry', { walk: t * 1.1, gait: 'walk', mouth: 'carry', mouthProp: bone, tail: .6 }],
    ['flinch', { crouch: .7, earsBack: 1, tail: -1, eyes: 'worried', mouth: 'closed', emote: 'sweat' }], ['happy', { tail: .9, wag: 1, mouth: 'pant', eyes: 'happy', perk: .6, emote: 'heart' }],
    ['tilt', { view: 'front', sit: 1, tilt: 1, eyes: 'wide', perk: 1, emote: '?' }]
  ];
  LOOPS.poses = t => {
    paper();
    const list = POSES(t), cols = 7;
    [['ember', 0], ['biscuit', 2]].forEach(([name, r0]) => {
      list.forEach(([label, pose], i) => {
        const r = r0 + Math.floor(i / cols), c = i % cols, yy = 250 + r * 265, x = 140 + c * 268;
        groundLine(yy);
        canid(x, yy, 13, { tr: CANIDS[name], seed: i, boilKey: name + i, ...pose });
      });
    });
  };
  LOOPS.poses.len = 4;

  // ---- faces: close-ups, side and front; eye states cycle with time, ear states too ----
  const EYES = ['open', 'happy', 'closed', 'wide', 'sleepy', 'worried'];
  LOOPS.faces = t => {
    paper();
    const i = Math.floor(t / .8) % EYES.length, eyes = EYES[i], ears = i === 3 ? { perk: 1 } : i === 5 ? { earsBack: 1 } : {};
    [['ember', 0], ['biscuit', 1]].forEach(([name, r]) => {
      const tr = CANIDS[name], yy = 500 + r * 540, u = 48, look = [Math.sin(t * 1.3) * .6, 0];
      canid(160, yy, u, { tr, seed: r, boilKey: name + 's', eyes, look, ...ears, mouth: i === 1 ? 'smile' : i === 3 ? 'open' : 'closed' });
      canid(830, yy + 60, u, { tr, seed: r, boilKey: name + 'f', view: 'front', sit: 1, eyes, look, ...ears, mouth: i === 1 ? 'smile' : i === 4 ? 'pant' : 'closed', tail: .3, wag: .6 });
      canid(1250, yy + 60, u, { tr, seed: r, boilKey: name + 'h', view: 'front', sit: 1, head: 1, mouth: 'howl', eyes: 'closed', earsBack: .5, emote: 'music' });
      canid(1650, yy + 60, u, { tr, seed: r, boilKey: name + 't', view: 'front', sit: 1, tilt: Math.sin(t * 1.5), eyes: 'wide', perk: .8, emote: '?', emoteK: seg(t, .1, .5) });
    });
  };
  LOOPS.faces.len = 4.8;

  // ---- morph: Ember → Biscuit and foxWild → foxTame, k = t / len ----
  LOOPS.morph = t => {
    paper();
    const k = ease(t / LOOPS.morph.len);
    groundLine(500); groundLine(930);
    canid(960, 500, 26, { tr: mixTraits(CANIDS.ember, CANIDS.biscuit, k), seed: 1, boilKey: 'm1', tail: lerp(0, .5, k), wag: k, mouth: k > .6 ? 'pant' : 'closed' });
    canid(960, 930, 26, { tr: mixTraits(CANIDS.foxWild, CANIDS.foxTame, k), seed: 2, boilKey: 'm2', tail: .1, wag: k * .8, mouth: k > .6 ? 'smile' : 'closed' });
  };
  LOOPS.morph.len = 4;

  // ---- pack: seven varied wolves and four pups of Ember (they inherit her chest blaze) ----
  const PACK = [0, 1, 2, 3, 4, 5, 6].map(i => vary(mixTraits(CANIDS.ember, CANIDS.frost, hash(i * 3.3)), i + 11, .16));
  const PUPS = [0, 1, 2, 3].map(i => vary(pupOf(CANIDS.ember), i + 40, .1));
  const PACK_POSE = [{ }, { sit: 1 }, { head: -.8, crouch: .1 }, { head: 1, mouth: 'howl', eyes: 'closed', sit: .5 }, { lie: 1 }, { walk: 0, gait: 'walk', flip: true }, { sit: 1, mouth: 'pant' }];
  LOOPS.pack = t => {
    paper();
    groundLine(480); groundLine(900);
    PACK.forEach((tr, i) => canid(170 + i * 265, 480, 15, { tr, seed: i, boilKey: 'w' + i, ...PACK_POSE[i], walk: PACK_POSE[i].walk != null ? t * 1.1 : undefined }));
    canid(300, 900, 15, { tr: CANIDS.ember, seed: 9, boilKey: 'mum', sit: 1, flip: true, eyes: 'happy', mouth: 'smile', look: [-.5, .3] });
    const PP = [{ walk: t * 1.6, gait: 'walk', tail: .5 }, { sit: 1, tilt: 1, view: 'front', eyes: 'wide' }, { curl: 1, eyes: 'closed', emote: 'zzz' }, { crouch: .4, tail: .8, wag: 1, mouth: 'pant', eyes: 'happy' }];
    PUPS.forEach((tr, i) => canid(620 + i * 300, 900, 15, { tr, seed: i + 20, boilKey: 'p' + i, ...PP[i] }));
  };
  LOOPS.pack.len = 4;

  // ---- scratch: big single poses for checking ----
  LOOPS.big = t => {
    paper(); groundLine(520); groundLine(960);
    canid(300, 520, 30, { tr: CANIDS.biscuit, seed: 1, boilKey: 'a', sit: 1, tail: .3, wag: .5, eyes: 'open', look: [.3, -.4] });
    canid(900, 520, 30, { tr: CANIDS.ember, seed: 2, boilKey: 'b', sit: 1, tail: .1 });
    canid(1500, 520, 30, { tr: CANIDS.foxTame, seed: 3, boilKey: 'c', sit: 1, mouth: 'smile' });
    canid(300, 960, 30, { tr: CANIDS.biscuit, seed: 4, boilKey: 'd', curl: 1, eyes: 'closed', emote: 'zzz' });
    canid(900, 960, 30, { tr: pupOf(CANIDS.ember), seed: 5, boilKey: 'e', curl: 1, eyes: 'closed' });
    canid(1500, 960, 30, { tr: CANIDS.ember, seed: 6, boilKey: 'f', lie: 1, eyes: 'sleepy' });
  };
  LOOPS.big.len = 2;
  LOOPS.gait = t => {
    paper(); groundLine(560); groundLine(1000);
    canid(420, 560, 30, { tr: CANIDS.ember, seed: 1, boilKey: 'g1', walk: t, gait: 'walk' });
    canid(1300, 560, 30, { tr: CANIDS.ember, seed: 2, boilKey: 'g2', walk: t, gait: 'trot', tail: .3 });
    canid(420, 1000, 30, { tr: CANIDS.biscuit, seed: 3, boilKey: 'g3', walk: t, gait: 'run', tail: .5, mouth: 'pant' });
    canid(1300, 1000, 30, { tr: CANIDS.biscuit, seed: 4, boilKey: 'g4', walk: t, gait: 'sneak', earsBack: .3, tail: -.4 });
  };
  LOOPS.gait.len = 1;
  // cost check: twelve canids at u = 20
  const NAMES = Object.keys(CANIDS);
  LOOPS.perf = t => { paper(); for (let i = 0; i < 12; i++) canid(200 + (i % 6) * 300, 450 + Math.floor(i / 6) * 450, 20, { tr: CANIDS[NAMES[i % NAMES.length]], seed: i, boilKey: 'p' + i, walk: t + i * .3, gait: ['walk', 'trot', 'run'][i % 3] }); };
  LOOPS.perf.len = 2;
})();
