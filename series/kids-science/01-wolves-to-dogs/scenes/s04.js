// s04 The camp: what many scientists think happened next, and the first prediction (which wolf gets more to eat?).
// One painted world for the whole camp sequence (the camera does the cutting), then spring, then the camp from afar.
(() => {
  const [S0, S1] = S('s04');
  const FX = 760, FY = 935, RING = 400;            // the fire, and how far its amber reaches across the snow
  const PILE = [1290, 990];                        // the scrap pile sits right at the edge of the light
  const BONE = [1360, 952];                        // where the tossed bone lands: the one Ember takes
  const U = 24, EY = 1000, FRY = 978;              // wolf size; Ember stands a little nearer the camera than Frost
  const GK = { walk: 1.53, trot: 2.4, run: 4.5, sneak: .8 };
  const wipeOut = (t, tb, o) => { if (t > tb - .55) { flushLetters(); paperWipe(seg(t, tb - .55, tb + .55), o); } };
  const wipeIn = (lt, o) => { if (lt < .55) paperWipe(.5 + lt / 1.1, o); };
  const spot = (x, y, k) => { if (k > .01) glow(x, y - 60, 230, PAL.cream, .55 * k); };
  // a wolf in the dark beyond the fire: its colours sink toward the night (the blaze and saddle stay readable)
  const dim = (tr, k) => ({ ...tr, coat: mixCol(tr.coat, PAL.night, k), dark: mixCol(tr.dark, PAL.night, k), light: mixCol(tr.light, PAL.night, k * .8) });
  const holdBone = (u, sw) => bone(u * .5, u * .3, u * 3.2, .2, { meat: .7, sw });
  // x along a straight move with eased speed; the walk phase is distance / stride so the paws never slide
  const move = (t, x0, x1, t0, t1, gait, tr = CANIDS.ember) => {
    const x = lerp(x0, x1, ease(seg(t, t0, t1))), moving = t > t0 && t < t1;
    return { x, walk: moving ? Math.abs(x - x0) / (GK[gait] * tr.leg * U) : undefined, gait: moving ? gait : undefined };
  };
  // cue times
  const tPeople = word('s04a', 'people'), tToss = word('s04b', 'leftovers') - .5, tRel = tToss + .66, tLand = tRel + .5;
  const tWolf = word('s04c', 'wolf'), tSniff = word('s04c', 'leftovers'), tCome = word('s04c', 'but');
  const tFrost = word('s04d', 'frost'), tWont = word('s04d', "won't"), tNear = word('s04d', 'near');
  const tCreep = word('s04e', 'creeps'), tFq = word('s04f', 'frost'), tEq = word('s04f', 'ember'), tQ = P('s04q');
  const tDart = word('s04g', 'ember'), tGrab = tDart + .62, tTurn = tDart + .95, tBack = tDart + 1.25, tRest = tDart + 3;
  const tCareful = word('s04h', 'careful'), tSafe = word('s04h', 'safe'), tPaid = word('s04h', 'calm');
  const tSpring = L('s04i').t0 - .3, tNight = word('s04j', 'scientists') - .3;

  function camp(t, lt, dur) {
    const cam = kf(t, [
      [S0, [840, 600, 1]], [word('s04a', 'come'), [840, 600, 1]], [tPeople, [800, 800, 1.35]],
      [tToss, [800, 800, 1.35]], [tLand, [940, 840, 1.3]],
      [L('s04c').t0, [940, 840, 1.3]], [L('s04c').t0 + 1.4, [1440, 860, 1.32]],
      [tFrost - .5, [1440, 860, 1.32]], [tFrost, [1560, 880, 1.6]],
      [L('s04f').t0, [1560, 880, 1.6]], [L('s04f').t0 + .8, [1520, 880, 1.5]],
      [tDart, [1520, 880, 1.5]], [tDart + .5, [1470, 880, 1.4]],
    ]);
    camBegin(cam[0] + 6 * Math.sin(t * .27), cam[1] + 4 * Math.sin(t * .21), cam[2]);
    iceAgeValley(t, { moon: [300, 170], snowfall: .2, framing: false });
    firelightRing(FX, FY, RING, t);
    hideTent(380, 880, 240, { fireX: FX }); hideTent(930, 750, 135, { fireX: FX }); hideTent(1100, 830, 185, { fireX: FX });
    scrapPile(...PILE, 210);
    // the tossed bone lies on the pile from its landing until Ember snatches it
    if (t >= tLand && t < tGrab) {
      bone(...BONE, 74, .35, { meat: .7 });
      const puff = seg(t, tLand, tLand + .5);
      if (puff < 1) for (let i = 0; i < 5; i++) { const a = Math.PI + i / 4 * Math.PI, r = 14 + 40 * easeOut(puff); paint(ellPts(BONE[0] + Math.cos(a) * r, BONE[1] + 6 + Math.sin(a) * r * .4, 6 * (1 - puff) + 2, 4 * (1 - puff) + 2, 8), { wash: PAL.snow, washOp: 220 * (1 - puff), ink: null }); }
    }
    // ---- people: eating by the fire; one tosses the leftover bone onto the pile
    const e = .5 + .5 * Math.sin(t * 2.2), eater = person(540, 915, 240, { pose: 'sit', seed: 1, fireX: FX, t, look: [.5, .1], hands: { R: [lerp(.21, .1, e), lerp(-.17, -.5, e)] }, mouth: e > .85 ? 'o' : 'smile' });
    bone(...eater.handR, 40, -.5, { meat: .5 });
    person(940, 915, 240, { pose: 'sit', seed: 2, fireX: FX, flip: true, kind: 'elder', t, look: [-.5, .1] });
    person(640, 862, 240, { pose: 'stand', seed: 3, fireX: FX, t, kind: 'child', look: [.6, .3 + .2 * Math.sin(t * .5)] });
    {
      const k = seg(t, tToss, tToss + 1.1), settle = ease(seg(t, tToss + 1.1, tToss + 1.6));
      const o = k < 1 ? { pose: 'toss', k, look: [.8, .2] } : { pose: 'stand', look: [.8, .1], hands: { R: [lerp(.28, .2, settle), lerp(-.62, -.33, settle)] } };
      const T4 = person(1060, 875, 240, { ...o, seed: 4, fireX: FX, t });
      if (t < tRel && !(k > .12 && k < .45)) bone(...T4.handR, 74, -.4 + k * 2, { meat: .7 });     // hidden while the arm winds back behind the body
      if (t >= tRel && t < tLand) { const q = seg(t, tRel, tLand), [bx, by] = arcPt([1060 + .42 * 240, 875 - .5 * 240], BONE, 150, q); bone(bx, by, 74, .8 + q * 6.5, { meat: .7 }); }
    }
    campfire(FX, FY, 130, t);
    person(770, 1015, 240, { pose: 'sit', seed: 5, fireX: FX, t, view: 'back' });

    // ---- the wolves, beyond the amber ring
    // Ember: waits in the dark, walks up with Frost, creeps to the edge, inches, darts in for the bone, trots back, lies down with it
    let E = t < tCreep ? move(t, 1950, 1620, tCome, tCome + 1.6, 'trot')
          : t < tQ[0] + 1 ? move(t, 1620, 1570, tCreep, tCreep + 1.5, 'sneak')
          : t < tDart ? move(t, 1570, 1550, tQ[0] + 1, tQ[0] + 1.7, 'sneak')
          : t < tBack ? move(t, 1550, 1500, tDart, tDart + .4, 'run')
          : move(t, 1500, 1640, tBack, tRest, 'trot');
    const sniffE = seg(t, tSniff - .1, tSniff + .3) * (1 - seg(t, tSniff + 1.4, tSniff + 1.9));
    const lowE = ease(seg(t, tCreep - .2, tCreep + .3)) * (1 - seg(t, tDart, tDart + .3));
    const down = seg(t, tDart + .4, tDart + .62) * (1 - seg(t, tDart + .75, tDart + 1.05));
    const lie = ease(seg(t, tRest + .1, tRest + .7));
    const dimE = kf(t, [[tCome, .62], [tCome + 1.8, .3], [tDart, .3], [tDart + .4, .12], [tBack, .12], [tRest, .3]]);
    const eo = { tr: dim(CANIDS.ember, dimE), seed: 4, boilKey: 'camp ember', ...E, ...canidTurn(t, tTurn, false),
      head: .4 * sniffE + .06 * Math.sin(t * 15) * sniffE - .3 * lowE - .85 * down - .2 * lie + (t > tBack && t < tRest ? .1 : 0),
      crouch: .35 * lowE, perk: .7 * lowE + .4 * seg(t, tWolf, tWolf + .3), tail: t < tDart ? -.2 * lowE : t < tRest ? .3 : .1,
      look: t < tQ[0] + 2.2 || t > tQ[0] + 3 ? [.5, .3] : [.1, -.3], events: [tSniff, tQ[0] + .4, tQ[0] + 2.9, tDart],
      eyes: t > tBack && t < tRest + 3 ? 'happy' : 'open', lie, wag: .5 * seg(t, tPaid, tPaid + .3) * (1 - seg(t, tPaid + 1.4, tPaid + 2)) };
    if (t > tDart + .45 && t < tGrab) { eo.mouth = 'open'; eo.mouthK = .7; }
    if (t >= tGrab) { eo.mouth = 'carry'; eo.mouthProp = holdBone; eo.mouthK = t > tRest + 1 ? .8 + .5 * Math.max(0, Math.sin(t * 9)) : 1; }
    spot(E.x, EY, seg(t, tEq - .1, tEq + .3) * (1 - seg(t, tEq + .9, tEq + 1.3)) + seg(t, tPaid - .1, tPaid + .3) * (1 - seg(t, tPaid + 1.6, tPaid + 2.2)));
    // Frost: comes up behind Ember, will not come near, backs off, shifts, watches Ember eat
    let F = t < tWont ? move(t, 2020, 1960, tCome + .4, tCome + 1.2, 'walk', CANIDS.frost)
          : t < tQ[0] + 2 ? { ...move(t, 1960, 2010, tWont, tWont + .7, 'sneak', CANIDS.frost) }
          : { ...move(t, 2010, 2020, tQ[0] + 2, tQ[0] + 2.5, 'sneak', CANIDS.frost) };
    if (F.walk != null && t >= tWont) F.walk = -F.walk;          // backing away: the legs cycle in reverse
    const sniffF = seg(t, tSniff + .2, tSniff + .6) * (1 - seg(t, tSniff + 1.5, tSniff + 2));
    const scared = ease(seg(t, tFrost, tFrost + .3)) * (1 - ease(seg(t, tCareful, tCareful + .6)));
    const startle = seg(t, tDart, tDart + .2) * (1 - seg(t, tDart + 1.2, tDart + 1.8));
    const fo = { tr: dim(CANIDS.frost, kf(t, [[tCome, .62], [tCome + 1.8, .35]])), seed: 3, boilKey: 'camp frost', flip: true, ...F,
      earsBack: .3 + .7 * scared - .5 * startle, crouch: .25 * scared, tail: -.2 - .6 * scared + .4 * seg(t, tCareful, tCareful + .5),
      head: .3 * sniffF + .05 * Math.sin(t * 13) * sniffF + .15 * seg(t, tCareful, tCareful + .5) - .1 * scared,
      perk: .4 * seg(t, tWolf, tWolf + .3) * (1 - scared) + .5 * startle + .5 * seg(t, tCareful, tCareful + .5),
      look: t > tDart && t < tRest ? [.6, .3] : t > tSafe ? [.6, .1] : t > tQ[0] + 2.2 && t < tQ[0] + 3.2 ? [.2, .1] : [.6, .2],
      eyes: t > tFrost && t < tCareful ? 'worried' : 'open', events: [tSniff + .2, tFrost, tQ[0] + 1.2, tQ[0] + 2.1, tDart, tSafe] };
    if (t > tNear && t < tNear + 1.6) Object.assign(fo, { emote: 'sweat', emoteK: seg(t, tNear, tNear + .3), emoteAge: t - tNear });
    spot(F.x, FRY, seg(t, tFq - .1, tFq + .3) * (1 - seg(t, tFq + .8, tFq + 1.2)) + seg(t, tCareful - .1, tCareful + .3) * (1 - seg(t, tCareful + 1.6, tCareful + 2.2)));
    const FA = canid(F.x, FRY, U, fo);
    const EA = canid(E.x, EY, U, eo);          // Ember after Frost: she stands nearer the camera
    // eyes glint in the dark until the wolves step into the fringe of the light
    const g = seg(t, tWolf, tWolf + .4) * (1 - seg(t, tCome + .4, tCome + 1.4)), g2 = seg(t, tWolf + .25, tWolf + .65) * (1 - seg(t, tCome + .6, tCome + 1.6));
    if (g > 0) { glow(...EA.eye, 22, PAL.amber, .9 * g); paint(ellPts(EA.eye[0], EA.eye[1], 3.5, 2.5, 8), { wash: PAL.glowC, washOp: 255 * g, ink: null }); }
    if (g2 > 0) { glow(...FA.eye, 22, PAL.amber, .9 * g2); paint(ellPts(FA.eye[0], FA.eye[1], 3.5, 2.5, 8), { wash: PAL.glowC, washOp: 255 * g2, ink: null }); }
    // "this one": the arrow names Frost, then Ember, then both again in the question; it leaves as the pause begins
    const over = a => [a.top[0], a.top[1] - 16];
    pointer(t, [[tFrost, over(FA)], [word('s04e', 'ember'), over(EA)], [tFq, over(FA)], [tEq, over(EA)]], { tOut: Math.max(tEq + 1.2, tQ[0] + .4), size: 150, key: 's04' });
    camEnd();
    wipeIn(lt);
    wipeOut(t, tSpring, { dir: -1 });
  }

  // Spring: Ember with four pups, Frost with two. A camp child holds out a hand to one of Ember's pups.
  const EPUPS = [0, 1, 2, 3].map(i => ({ tr: vary(pupOf(CANIDS.ember), 60 + i, .08), x: [800, 1000, 1200, 1400][i], seed: 40 + i }));   // spaced so the pups can be counted
  const FPUPS = [0, 1].map(i => ({ tr: vary(pupOf(CANIDS.frost), 70 + i, .08), x: [1600, 1770][i], seed: 44 + i }));
  function spring(t, lt, dur) {
    const tRaise = word('s04i', 'raise'), tMaybe = L('s04j').t0, tRaised = word('s04j', 'raised'), tWolfP = word('s04j', 'wolf'), tToo = word('s04j', 'too'), t14 = word('s04j', 'fourteen');
    const cam = kf(t, [[tMaybe - .7, [1010, 760, 1.0]], [tRaised + .3, [560, 850, 1.65]]]);
    camBegin(cam[0] + 5 * Math.sin(t * .2), cam[1], cam[2]);
    meadowDay(t, { flowers: 16, clouds: 3 });
    const PU = 20, GY = 968, watch = seg(t, tMaybe, tMaybe + .5);
    // Ember lies in the grass, calm, and watches the child come; Frost sits apart with his two
    const E = canid(560, 960, U, { tr: CANIDS.ember, lie: 1, seed: 4, boilKey: 'spring ember', head: .1 + .25 * watch, look: [.5, .2 - .3 * watch], eyes: t > tToo ? 'happy' : 'open', tail: .1, wag: .3 * seg(t, tToo, tToo + .4) });
    canid(1885, 960, U, { tr: CANIDS.frost, sit: 1, flip: true, seed: 3, boilKey: 'spring frost', head: .1 * Math.sin(t * .7), look: [.5, .2], tail: .1, perk: .3 });
    for (const [i, p] of FPUPS.entries()) canid(p.x, GY, PU, { tr: p.tr, seed: p.seed, boilKey: 'spring fpup' + i, flip: true, ...(i ? { lie: 1, eyes: 'sleepy', head: .1 } : { sit: 1, head: .2 * Math.sin(t * 1.1), eyes: 'open', wag: .3 }), tail: .3 });
    // the child walks in from the camp, crouches and offers a hand; one pup comes to sniff it
    const walkIn = seg(t, tMaybe - .7, tMaybe + .75), cx = lerp(-170, 230, ease(walkIn)), crouch = ease(seg(t, tRaised, tRaised + .5));
    let C = null;
    if (walkIn > 0) {
      const po = walkIn < 1 ? { pose: 'walk', walk: (cx + 170) / 150 } : crouch < 1 ? { pose: 'stand', hands: { R: [lerp(.2, .44, crouch), lerp(-.33, -.27, crouch)] } } : { pose: 'crouch', hands: { R: [.44, -.27] } };
      C = person(cx, 1010, 330, { ...po, kind: 'child', seed: 3, t, look: [.6, .3], key: 'spring child', browUp: .4 * crouch });
    }
    for (const [i, p] of EPUPS.entries()) {
      const hop = tRaise + .1 + i * .22, hk = seg(t, hop, hop + .45), o = { tr: p.tr, seed: p.seed, boilKey: 'spring epup' + i, tail: .6, wag: .5, eyes: 'open' };
      let x = p.x, y = GY - 26 * Math.sin(hk * Math.PI) * (hk > 0 && hk < 1 ? 1 : 0);
      if (i === 0) {   // the brave one trots over to the child, sniffs the hand, then sits and wags
        const M = move(t, p.x, 386, tWolfP, tWolfP + .9, 'trot', p.tr); x = M.x; Object.assign(o, M, { flip: true });
        const sniff = seg(t, tWolfP + .95, tWolfP + 1.2) * (1 - seg(t, tToo + .5, tToo + .8));
        o.head = -.8 * sniff + .05 * Math.sin(t * 14) * sniff + .1 * seg(t, tToo + .6, tToo + 1); o.crouch = .45 * sniff; o.sit = ease(seg(t, tToo + .5, tToo + 1)); o.wag = t > tToo ? 1 : .3;
        o.eyes = t > tToo + .8 ? 'happy' : 'open'; o.look = [.6, .3]; o.perk = .6 * seg(t, tWolfP - .3, tWolfP);
      } else if (i === 1) Object.assign(o, { sit: seg(t, tRaise + 1, tRaise + 1.4), mouth: 'pant', eyes: 'happy', look: [.3, -.2] });
      else if (i === 2) Object.assign(o, { crouch: .5 * Math.max(0, Math.sin(t * 2.6)), wag: 1, flip: true, look: [.5, .1] });
      else Object.assign(o, { lie: seg(t, tRaise + 1.5, tRaise + 2), eyes: t > tRaise + 2 ? 'sleepy' : 'open', head: .1 });
      canid(x, y, PU, o);
    }
    camEnd();
    label('MORE THAN 14,000 YEARS AGO', 960, 170, { t, tIn: t14, tOut: tNight - .5 });
    wipeIn(lt, { dir: -1 });
    wipeOut(t, tNight);
  }

  // The camp at night from afar: "scientists are still working out exactly how".
  function nightFar(t, lt, dur) {
    camBegin(960 + 10 * Math.sin(t * .2), 560, .96 + .05 * seg(t, tNight, S1));
    iceAgeValley(t, { moon: [1540, 190], snowfall: .3 });
    const cx = 930, cy = 905;
    firelightRing(cx, cy, 150, t);
    hideTent(840, 890, 92, { fireX: cx }); hideTent(1030, 880, 84, { fireX: cx });
    person(900, 912, 82, { pose: 'sit', seed: 1, fireX: cx, t, key: 'far a' }); person(965, 912, 82, { pose: 'sit', seed: 2, flip: true, fireX: cx, t, key: 'far b' });
    campfire(cx, cy, 46, t);
    scrapPile(1110, 925, 72);
    canid(1290, 936, 10, { tr: dim(CANIDS.ember, .4), flip: true, seed: 4, boilKey: 'far ember', sit: 1, head: .1 * Math.sin(t * .8) });
    canid(1370, 926, 10, { tr: dim(CANIDS.frost, .45), flip: true, seed: 3, boilKey: 'far frost', earsBack: .5, look: [.6, .2] });
    camEnd();
    wipeIn(lt);
    wipeOut(t, S1);
  }

  shots([[S0, camp], [tSpring, spring], [tNight, nightFar]]);
  sound('snow_wind', S0, { gain: -20, loop: true, dur: tSpring - S0, fade: 1.2 });
  sound('fire_crackle', S0 + .3, { gain: -16, loop: true, dur: tSpring - S0 - .3, fade: 1 });
  sound('bone_toss', tRel - .05, { gain: -10 });
  sound('paws_snow', tCome + .1, { gain: -16 });
  sound('paws_snow', tCreep, { gain: -18 });
  sound('paws_snow', tDart, { gain: -10 });
  sound('bone_snatch', tGrab - .05, { gain: -6 });
  sound('paws_snow', tBack, { gain: -12 });
  sound('spring_birds', tSpring - .3, { gain: -20, loop: true, dur: tNight - tSpring + .6, fade: 1 });
  sound('pup_yips', word('s04i', 'raise'), { gain: -12 });
  sound('pup_yips', word('s04j', 'too'), { gain: -16 });
  sound('label_pop', word('s04j', 'fourteen'), { gain: -14 });
  sound('snow_wind', tNight - .2, { gain: -20, loop: true, dur: S1 - tNight + .8, fade: .8 });
  sound('fire_crackle', tNight, { gain: -24, loop: true, dur: S1 - tNight + .5, fade: .8 });
})();
