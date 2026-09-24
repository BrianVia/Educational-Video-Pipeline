// s06 The fox experiment: 1959, a Siberian fur farm. Choosing only the calmest foxes as parents changes the whole group.
(() => {
  const [S0, S1] = S('s06');
  const Y = 1000, U = 26;                                   // the yard's ground line and the adult fox size
  const [Q0, Q1] = P('s06q');
  const tYear = word('s06a', '1959'), tStep = word('s06b', 'nervous');
  const tCr = L('s06c').t0 + .8;                            // she crouches while the camera is on the retreating foxes
  const tLet = word('s06c', 'let'), tFriend = word('s06c', 'friendliest'), tBecome = word('s06c', 'become'), tParents = word('s06c', 'parents');
  const tExit = L('s06d').t0 - .8;                          // the calm fox and her pups trot off to their pen
  const tWag = word('s06e', 'wagged'), tHalf = word('s06e', 'half'), tWhimper = word('s06e', 'whimpering');
  const tAsk = word('s06e', 'asking'), tPet = word('s06e', 'petted');
  const tFloppy = word('s06f', 'floppy'), tCurly = word('s06f', 'curly'), tSpotty = word('s06f', 'spotty'), tCalmness = word('s06f', 'calmness');
  const tCmp = L('s06g').t0 - .3;                           // wipe to the album comparison
  const tChange = word('s06g', 'change');
  const LEAVES = [[311.95, .9], [312.85, .78], [313.6, .62], [314.18, .52], [314.65, .48]].map(([a, d]) => [L('s06d').t0 + (a - 311.79), d]);

  // ---- cast ----
  const wild = i => vary(CANIDS.foxWild, 50 + i, .08);
  const F0 = { ...wild(0), iris: '#E8B04A' };                                       // the calm one (1959)
  const PUPTR = [0, 1, 2].map(i => vary(pupOf(F0), 80 + i, .06));
  // generations later: four friendly foxes (one with all the odd traits, one with only a curly tail) and four still shy
  const F1 = { ...wild(1), skull: .38, eyeRound: .3 }, F2 = { ...wild(2), coat: '#46404A' }, F3 = { ...CANIDS.foxTame }, F4 = { ...wild(4), tailCurl: .7 };
  const SHY = [5, 6, 7, 8].map(wild);

  const fence = (x0, x1, y, h) => {
    boilSeed('s06 fence');
    const wood = mixCol('#8A5A3B', PAL.snowSh, .35), wire = mixCol(PAL.ink, PAL.snowSh, .45);
    for (const k of [.24, .56, .88]) inkLine([[x0, y - h * k], [(x0 + x1) / 2, y - h * k + 3], [x1, y - h * k]], .8, wire, 'inkfine', .2);
    for (let x = x0; x <= x1; x += 240) { paint(rectPts(x - 7, y - h, 14, h, 1), { wash: wood, ink: PAL.ink, sw: .7 }); paint(ellPts(x, y - h, 10, 4, 8), { wash: PAL.snow, ink: null }); }
  };
  const spot = (x, y, k, r = 210) => { if (k > .01) glow(x, y, r, PAL.cream, .6 * k); };
  // a fox portrait for the turning pages: one generation each, all different, none giving the answer away
  const portrait = i => (px, py, pw, ph) => {
    boilSeed('s06 leaf bg ' + i);
    paint(rectPts(px, py, pw, ph * .62, 1), { wash: mixCol(PAL.snow, PAL.dusk, .12), ink: null });
    paint(rectPts(px, py + ph * .62, pw, ph * .38, 1), { wash: PAL.snow, ink: null });
    canid(px + pw * .5, py + ph * .84, 20, { tr: wild(20 + i), seed: 30 + i, boilKey: 'leaf' + i, flip: i % 2 === 0, tail: 0, look: [0, .3], breathe: false });
  };

  // a page lying flat where a turning leaf starts (right) or lands (left), in the album's frame, shifted by dx
  const G = { cx: 960, cy: 560, w: 520, h: 760, gap: 10, rot: -.03 };
  const flatPage = (side, dx, photo) => {
    push(); translate(G.cx, G.cy); rotate(G.rot); translate(-G.cx, -G.cy);
    albumPage(side > 0 ? G.cx + G.gap + dx : G.cx - G.gap - G.w + dx, G.cy - G.h / 2, G.w, G.h, { photo });
    pop();
  };

  function yard(t, lt) {
    const cam = kf(t, [
      [S0, [960, 560, 1]], [tYear + 3.4, [960, 560, 1]], [word('s06a', 'farms'), [1000, 660, 1.2]],
      [L('s06b').t0, [1000, 660, 1.2]], [tStep + .4, [1010, 700, 1.25]], [tStep + 2.3, [1500, 720, 1.45]],
      [tCr + .1, [1500, 720, 1.45]], [tLet - .4, [800, 780, 1.5]],
      [L('s06d').t0, [800, 780, 1.5]], [Q0, [880, 720, 1.3]],
      [tHalf - .7, [880, 720, 1.3]], [tHalf + .7, [1100, 700, 1]],
      [L('s06f').t0 - .7, [1100, 700, 1]], [L('s06f').t0 + .4, [1290, 800, 2]],
    ]);
    camBegin(cam[0] + 6 * Math.sin(t * .27), cam[1] + 4 * Math.sin(t * .21), cam[2]);
    foxFarm(t, { snowfall: .22 });
    const foxes = [];                                       // painted back to front
    const add = (y, fn) => foxes.push([y, fn]);

    if (t < tExit + 2.6) {
      // ---- 1959: eight farm foxes in the yard; they keep their distance and back away when she steps closer ----
      const A = [[880, 240, 0, 0, 0], [1110, 170, 1, .12, 1], [1360, 150, 0, .3, 0], [1600, 140, 2, .05, 1], [1850, 120, 3, .22, 0], [2080, 100, 0, .4, 1]];
      for (const [i, [x0, back, pose, d, lane]] of A.entries()) {
        const y = Y - 45 * lane + (hash(i + 3) - .5) * 12, react = tStep + .1 + d, s = ease(seg(t, react, react + 1.1)), dist = back * s;
        let x = x0 + dist, o = { tr: i ? wild(i) : F0, seed: i, boilKey: 'fa' + i, flip: true, tail: 0, look: [-.5, .2], head: .05 * Math.sin(t * .8 + i) };
        if (pose === 1) o.sit = 1 - seg(t, react - .1, react + .25);
        if (pose === 2) o.lie = 1 - seg(t, react - .1, react + .3);
        if (pose === 3) o.sit = 1 - seg(t, react - .1, react + .25);
        if (t > react - .15) {                             // ears first, then the body: flatten, crouch, sneak backwards
          const f = seg(t, react - .15, react + .25);
          o = { ...o, earsBack: f, crouch: .35 * f * (1 - seg(t, react + 1.5, react + 3)), tail: -.7 * f, eyes: f > .5 ? 'wide' : 'open', look: [-.8, .3] };
          if (s > 0 && s < 1) { o.walk = -dist / (.8 * o.tr.leg * U); o.gait = 'sneak'; }
          if (i === 3) Object.assign(o, { emote: 'sweat', emoteK: seg(t, react + .4, react + .7), emoteAge: t - react - .4 });
        }
        if (i === 0) {
          // the calm one: after backing off a little she watches, then comes forward to sniff the open hand
          const come = ease(seg(t, tLet + .1, tFriend + .45)), sniff = seg(t, tFriend + .3, tFriend + .8);
          o.earsBack = (o.earsBack || 0) * (1 - seg(t, tLet - .5, tLet + .4)); o.crouch = 0; o.eyes = 'open';
          x = lerp(x, 940, come); if (come > 0 && come < 1) { o.walk = (x0 + dist - 940) * come / (1.53 * F0.leg * U); o.gait = 'walk'; }
          o.head = lerp(o.head, -.88, sniff) + .05 * Math.sin(t * 13) * sniff * (1 - seg(t, tBecome, tBecome + .4));
          o.look = [-.6, .6 * sniff]; o.tail = lerp(o.tail, .45, seg(t, tFriend + .6, tBecome)); o.wag = .6 * seg(t, word('s06c', 'foxes'), word('s06c', 'foxes') + .4);
          if (t > tBecome + .5) o.eyes = 'happy';
          if (t > tExit) {                                  // off to the pen with her pups
            const go = ease(seg(t, tExit + .25, tExit + 2.1));
            x = lerp(940, 1800, go); Object.assign(o, canidTurn(t, tExit, false), { head: 0, sit: 0, look: [.5, .1] });
            if (go > 0 && go < 1) { o.walk = (x - 940) / (2.4 * F0.leg * U); o.gait = 'trot'; }
          }
          const yy = y;
          add(yy, () => {
            const a = canid(x, yy, U, o);
            // her pups run in from the right and gather at her side; the teal thread says they are hers
            const chests = [];
            PUPTR.forEach((tr, j) => {
              const t0 = tBecome - .1 + j * .17, k = ease(seg(t, t0, t0 + .9)), px = lerp(1750, 1085 + j * 88, k);
              let py = yy + 8 + (j - 1) * 5;
              if (k <= 0) return;
              let po = { tr, seed: 10 + j, boilKey: 'pup' + j, flip: true, tail: .5, wag: .5, look: [-.5, .2], eyes: t > tParents + .8 ? 'happy' : 'open' };
              if (k < 1) { po.walk = (1750 - px) / (4.5 * tr.leg * 24); po.gait = 'run'; }
              let x2 = px;
              if (t > tExit + .1) {
                const go = ease(seg(t, tExit + .35 + j * .12, tExit + 2.2 + j * .12));
                x2 = lerp(px, 1900 + j * 40, go); Object.assign(po, canidTurn(t, tExit + .1 + j * .12, false, .14));
                if (go > 0 && go < 1) { po.walk = (x2 - px) / (4.5 * tr.leg * 24); po.gait = 'run'; }
              } else if (t > t0 + 1.2) { const hop = t0 + 1.5 + hash(j) * 1.6; if (t > hop && t < hop + .4) py -= 18 * Math.sin(seg(t, hop, hop + .4) * Math.PI); }
              chests.push(canid(x2, py, 24, po).chest);
            });
            if (chests.length === 3 && t < tExit) threads(a.chest, chests, seg(t, tParents + .1, tParents + 1.1), { key: 'foxpups', sw: 2.4 });
          });
        } else add(y, () => canid(x, y, U, o));
      }
    }

    let HERO = null;
    if (t > Q1 - 1) {
      // ---- generations later: some foxes come to the fence wagging; about half act like dogs, the rest stay shy ----
      const friendly = [
        [F1, 1700, tWag - 1.55, tWag - .15, 860, 0], [F2, 2100, tHalf - 1.7, tHalf, 1050, 1], [F3, 2200, tHalf - 1.5, tHalf + .25, 1290, 2], [F4, 2300, tHalf - 1.3, tHalf + .45, 1520, 3]];
      for (const [tr, x0, t0, t1, x1, i] of friendly) {
        const k = ease(seg(t, t0, t1)), x = lerp(x0, x1, k), y = Y + 4 + (i % 2) * 6;
        if (k <= 0) continue;
        let o = { tr, seed: 60 + i, boilKey: 'fb' + i, flip: true, tail: .7, wag: .8, eyes: 'happy', mouth: i === 2 ? 'pant' : 'smile', look: [-.6, .2], perk: .4 };
        if (k < 1) { o.walk = (x0 - x) / (4.5 * tr.leg * U); o.gait = 'run'; }
        if (i === 1) o.sit = ease(seg(t, t1 + .2, t1 + .7));
        if (i === 2) {
          // the hero: floppy ear, curly tail and spots, each doing a little something on its word; calm and content at the end
          o.sit = ease(seg(t, t1 + .3, t1 + .8)) * (1 - ease(seg(t, tCurly - .6, tCurly - .2))) + ease(seg(t, tCalmness - .6, tCalmness - .1));
          o.tr = { ...tr, earFlop: .75 + .22 * spring(t, tFloppy, 4, 12), tailCurl: .8 + .2 * spring(t, tCurly, 4, 12) };
          o.events = [tFloppy, tCurly, tSpotty]; o.tail = .85;
          o.wag = .3 + .7 * seg(t, tCurly, tCurly + .2) * (1 - seg(t, tCurly + 1, tCurly + 1.5));
          const shake = seg(t, tSpotty, tSpotty + .1) * (1 - seg(t, tSpotty + .5, tSpotty + .8)); o.head = .12 * Math.sin(t * 28) * shake;
          o.mouth = t > tCalmness ? 'smile' : 'pant'; o.eyes = t > tCalmness + .3 ? 'closed' : 'happy';
          if (t > tCalmness + .4) { o.emote = 'heart'; o.emoteK = seg(t, tCalmness + .4, tCalmness + .7); o.emoteAge = t - tCalmness - .4; }
        }
        if (i === 3) { const hop = word('s06e', 'dogs'); if (t > hop && t < hop + .45) o.head = .2; }
        if (i === 0) {
          // the wagger: whimpers and hops for attention, then flops over for a belly rub
          o.wag = lerp(.2, 1, seg(t, tWag - .1, tWag + .3)); o.tail = lerp(.3, .9, seg(t, tWag - .1, tWag + .3));
          if (t > tWhimper - .1 && t < tAsk) { o.mouth = 'open'; o.mouthK = .35 + .25 * Math.sin(t * 22); o.eyes = 'worried'; o.emote = 'dots'; o.emoteK = seg(t, tWhimper, tWhimper + .3); o.emoteAge = t - tWhimper; }
        }
        add(y, () => {
          if (i === 0 && t > tAsk) {
            // the flop: drop to the ground, then a quick flip onto the back, wriggling with the paws in the air
            const drop = ease(seg(t, tAsk, tAsk + .3)), flip = 1 - 2 * ease(seg(t, tAsk + .32, tAsk + .6)), cy = y - 30;
            boilSeed('s06 flopshadow'); paint(ellPts(x + 10, y + 4, 90, 12, 18), { fill: PAL.ink, fillOp: 60, bleed: .25, ink: null });
            push(); translate(x, cy); scale(1, flip); rotate(.05 * Math.sin(t * 9) * seg(t, tAsk + .6, tAsk + .9)); translate(-x, -cy);
            canid(x, y, U, { ...o, lie: drop, sit: 0, head: .25 * drop, eyes: 'happy', mouth: 'smile', emote: null, mouthK: 1, tail: .6, wag: 1, noShadow: true, look: [-.3, -.6] });
            pop();
          } else { const a = canid(x, y, U, o); if (i === 2) HERO = a; }
        });
      }
      const shy = [[1730, 1, 0], [1850, 2, 1], [1960, 0, 0], [2060, 1, 1]];
      for (const [j, [x, pose, face]] of shy.entries()) {
        const y = Y - 26 + (hash(j + 9) - .5) * 10, o = { tr: SHY[j], seed: 70 + j, boilKey: 'fs' + j, flip: !face, earsBack: .8, tail: -.5, look: [face ? .6 : -.7, .3], eyes: 'worried', crouch: pose ? 0 : .4 };
        if (pose === 1) o.sit = 1; if (pose === 2) o.lie = 1;
        const flinch = word('s06e', 'dogs') + .2 + j * .15, b = ease(seg(t, flinch, flinch + .6)) * 30;
        add(y, () => canid(x + b, y, U, o));
      }
    }

    // the hero's highlights sit under her: pools at the ear, the tail and the spots
    const heroX = 1290, heroY = Y + 4;
    spot(heroX - 60, heroY - 150, seg(t, tFloppy - .1, tFloppy + .3) * (1 - seg(t, tCurly - .2, tCurly + .1)), 150);
    spot(heroX + 60, heroY - 120, seg(t, tCurly - .1, tCurly + .3) * (1 - seg(t, tSpotty - .2, tSpotty + .1)), 170);
    spot(heroX + 10, heroY - 80, seg(t, tSpotty - .1, tSpotty + .3) * (1 - seg(t, tSpotty + 1.3, tSpotty + 1.9)), 190);

    foxes.sort((a, b) => a[0] - b[0]).forEach(([, fn]) => fn());
    fence(200, 2300, Y + 4, 190);

    // the scientist: stands watching, one step closer on "nervous", then crouches with an open hand and waits
    {
      const step = 60 * ease(seg(t, tStep - .3, tStep + .4)), bob = 5 * Math.abs(Math.sin(seg(t, tStep - .3, tStep + .4) * Math.PI * 2));
      const laugh = seg(t, tPet + .1, tPet + .4) * (1 - seg(t, tPet + 1.6, tPet + 2.2)), giggle = 4 * Math.abs(Math.sin(t * 11)) * laugh;
      const rub = seg(t, tPet - .1, tPet + .3), hand = rub > 0 ? [lerp(.44, .78, rub), lerp(-.3, -.36, rub) + .02 * Math.sin(t * 12) * rub] : [.44, -.3];
      const surprised = t > tWag + .05 && t < tWag + .8, face = t > tPet ? 'smile' : surprised ? 'surprised' : t > tWag + .8 || (t > tFriend + .5 && t < tExit + 1) ? 'smile' : 'kind';
      const look = t < tCr ? [.7, .15] : t < Q0 ? [.6, .45] : t < Q1 ? kf(t, [[Q0, [.6, .45]], [Q0 + 1.6, [.8, .1]], [Q0 + 3, [.5, .5]], [Q1, [.7, .3]]]) : [.7, .35];
      scientist(620 + step, Y + 1.5 * Math.sin(t * 1.8) - bob - giggle, 300, { pose: t < tCr ? 'stand' : 'crouch', face, look, t, key: 'sci', hands: t < tCr ? null : { R: hand } });
    }
    // "this one": the arrow touches each changed trait on the hero fox as it's named: ear, tail, spots
    if (HERO) pointer(t, [[tFloppy - .15, [HERO.top[0], HERO.top[1] - 8], -.4], [tCurly - .15, [HERO.tailTip[0], HERO.tailTip[1] - 10], .5], [tSpotty - .15, [HERO.back[0], HERO.back[1] + 18], 0]],
      { tOut: tSpotty + 1.4, size: 130, key: 's06' });
    camEnd();
    label('1959', 1230, 250, { t, tIn: tYear, tOut: tYear + 4.2, sub: 'SIBERIA' });
    // "after many generations?": album pages blow in from the right, turn over the farm faster and faster, and fly off
    for (const [i, [t0, d]] of LEAVES.entries()) {
      const p = seg(t, t0, t0 + d);
      if (t > t0 - .3 && t < t0) flatPage(1, 1300 * (1 - easeOut(seg(t, t0 - .3, t0))), portrait(i));
      else if (p > 0 && p < 1) pageTurn(p, null, portrait(i), portrait(i + 1));
      else if (t >= t0 + d && t < t0 + d + .35) flatPage(-1, -1400 * easeIn(seg(t, t0 + d, t0 + d + .35)), portrait(i + 1));
    }
    if (lt < .55) paperWipe(.5 + lt / 1.1);
    if (t > tCmp - .55) { flushLetters(); paperWipe(seg(t, tCmp - .55, tCmp + .55), { dir: -1 }); }
  }

  // ---- s06g: the first page of wary foxes beside a late page of friendly ones ----
  const page = friendly => (px, py, pw, ph) => {
    boilSeed('s06 page ' + friendly);
    paint(rectPts(px, py, pw, ph * .6, 1), { wash: mixCol(PAL.snow, PAL.dusk, friendly ? .08 : .18), ink: null });
    paint(rectPts(px, py + ph * .6, pw, ph * .4, 1), { wash: PAL.snow, ink: null });
    const y = py + ph * .86, t = T, burst = seg(t, tChange, tChange + .3) * (1 - seg(t, tChange + 1.4, tChange + 2));
    if (!friendly) {
      canid(px + pw * .3, y, 21, { tr: wild(1), seed: 90, boilKey: 'pg0', flip: true, crouch: .5, earsBack: 1, tail: -.9, eyes: 'worried', look: [-.8, .3], emote: 'sweat', emoteK: 1, emoteAge: 1 });
      canid(px + pw * .72, y - 6, 21, { tr: wild(5), seed: 91, boilKey: 'pg1', earsBack: .8, tail: -.6, crouch: .25, eyes: 'wide', look: [-.9, .2] });
    } else {
      const hop = burst > 0 ? 14 * Math.abs(Math.sin(t * 9)) * burst : 0;
      canid(px + pw * .32, y, 21, { tr: F3, seed: 92, boilKey: 'pg2', flip: true, sit: 1, tail: .5, wag: 1, eyes: 'happy', mouth: 'pant', look: [-.5, .2], emote: burst > 0 ? 'heart' : null, emoteK: burst, emoteAge: t - tChange });
      canid(px + pw * .72, y - 4 - hop, 21, { tr: F1, seed: 93, boilKey: 'pg3', flip: true, tail: .9, wag: 1, eyes: 'happy', mouth: 'smile', look: [-.6, .1], perk: .5 });
    }
  };
  function compare(t, lt) {
    const z = kf(t, [[tChange - .6, [960, 560, 1.2]], [tChange + 1.4, [1000, 570, 1.3]]]);
    camBegin(z[0], z[1], z[2]);
    album(t, { L: page(false), R: page(true), w: 560, h: 780 });
    camEnd();
    if (lt < .55) paperWipe(.5 + lt / 1.1, { dir: -1 });
    if (t > S1 - .55) { flushLetters(); paperWipe(seg(t, S1 - .55, S1 + .55)); }
  }

  shots([[S0, yard], [tCmp, compare]]);
  sound('snow_wind', S0, { gain: -22, loop: true, dur: tCmp - S0, fade: 1.2 });
  sound('label_pop', tYear, { gain: -14 });
  sound('fox_yips', tStep + .2, { gain: -16 });
  sound('pup_yips', tBecome, { gain: -14 });
  for (const [t0] of LEAVES) sound('page_turn', t0, { gain: -14 });
  sound('tail_thump', tWag - .05, { gain: -14 });
  sound('fox_yips', tHalf + .1, { gain: -14 });
  sound('fox_whimper', tWhimper, { gain: -12 });
  sound('tail_thump', tAsk + .35, { gain: -14 });
  sound('room_tone_night', tCmp, { gain: -26, loop: true, dur: S1 - tCmp, fade: .8 });
})();
