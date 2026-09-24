// s01 Hook: Biscuit asleep on the sock, the howl, the wolf shadow on the wall, the pack shadow-play, Ember in the snow,
// Biscuit belly-up, the two side by side, the title card. Rhymes with s08 (same room, sock, shadow gag).
(() => {
  const [S0, S1] = S('s01');
  const BED = [1520, 866], U = 40, MOON = [1010, 200];             // Biscuit's ground point on the cushion, size, the moon in the pane
  const SOCK = [1448, 872];                                          // the striped sock, under Biscuit's chin
  const SH = [1300, 745], SU = 48;                                   // the wall shadow's ground point and size
  const LAMP = [1560, 330], FLOOR = 780;
  const wallC = mixCol(PAL.wall, PAL.night, .3), shadowC = mixCol(wallC, PAL.ink, .58);
  // a wolf recoloured to one flat shadow colour: the rig paints it, the wall reads it as a shadow
  const SHADOW = { ...CANIDS.wolf, coat: shadowC, dark: shadowC, light: shadowC, iris: shadowC, shag: .3, pat: {} };
  const tHowl = P('s01howl')[0], tTitle = P('s01title')[0];

  // ---- the room, with the lamp split so wall shadows can pass behind it (homeNight paints the lamp in one go)
  const room = (t, o = {}) => homeNight(t, { moon: MOON, picture: false, lamp: false, ...o });
  const lampGlow = (k = 1) => { glow(LAMP[0], LAMP[1] + 20, 560 * k, PAL.glowC, .95); glow(LAMP[0] - 80, 820, 420 * k, PAL.glowC, .55); };
  function lampBody(k = 1) {
    boilSeed('home lamp');
    const [lx, ly] = LAMP;
    paint(ellPts(lx, FLOOR - 6, 62, 16, 18), { wash: mixCol(PAL.ochre, PAL.ink, .6), ink: PAL.ink, sw: .8 });
    paint(rectPts(lx - 6, ly + 30, 12, FLOOR - ly - 36), { wash: mixCol(PAL.ochre, PAL.ink, .55), ink: PAL.ink, sw: .7 });
    paint([[lx - 62, ly - 80], [lx + 62, ly - 80], [lx + 118, ly + 40], [lx - 118, ly + 40]], { wash: mixCol(PAL.ochre, PAL.cream, .5), ink: PAL.ink, sw: 1 });
    paint([[lx - 100, ly + 24], [lx + 100, ly + 24], [lx + 112, ly + 40], [lx - 112, ly + 40]], { fill: PAL.ochre, fillOp: 110 * k, bleed: .15, ink: null });
  }
  // the striped sock, lying on the cushion. sq = squash (a nuzzle), rot = tilt
  function sock(x, y, sq = 0, rot = -.18) {
    boilSeed('sock');
    push(); translate(x, y); rotate(rot); scale(1 + sq, 1 - sq);
    const P = [[-70, -2], [-20, 4], [30, 12], [64, 30]], body = ribbon(P, 34, 30);
    paint(body, { wash: PAL.cream, ink: PAL.ink, sw: 1 });
    for (let i = 0; i < 4; i++) { const a = _pt(P, .12 + i * .2), b = _pt(P, .2 + i * .2); paint([[a[0], a[1] - 16], [b[0], b[1] - 16], [b[0], b[1] + 16], [a[0], a[1] + 16]], { wash: PAL.rose, ink: null }); }
    paint(body, { ink: PAL.ink, sw: 1 });
    paint(ribbon([[-74, -8], [-70, 6]], 30, 34), { wash: mixCol(PAL.rose, PAL.cream, .5), ink: PAL.ink, sw: .8 });
    pop();
  }
  const _pt = (P, s) => { const i = Math.min(P.length - 2, Math.floor(s * (P.length - 1))), u = s * (P.length - 1) - i; return [lerp(P[i][0], P[i + 1][0], u), lerp(P[i][1], P[i + 1][1], u)]; };

  // ---- Biscuit's acting through the first three lines and the howl, as a pure function of time. The shadow replays
  // it (with a lag after the howl), so the pose lives in one place.
  function act(t) {
    const tB = word('s01a', 'biscuit'), tNap = word('s01b', 'naps'), tCheese = word('s01b', 'cheese'), tSock = word('s01b', 'socks');
    const tWolf = word('s01c', 'wolf'), tHow = word('s01c', 'how', 1), tQ = word('s01c', 'howl');
    const o = { tr: CANIDS.biscuit, seed: 1, flip: true, boilKey: 'biscuit', events: [tB, tSock + .05, tHowl] };
    if (t < tHowl) {
      // asleep, curled on the sock: an ear flick and one eye at "Biscuit", a dream of cheese, a nuzzle at "socks"
      o.curl = 1; o.eyes = t > tB + .25 && t < tNap + .1 ? 'sleepy' : 'closed';
      o.look = [-.4, .4];
      if (t < tB || t > tNap + .4) { o.emote = 'zzz'; o.emoteK = t < tB ? 1 - seg(t, tB - .3, tB) : seg(t, tNap + .4, tNap + .8) * (1 - seg(t, tHowl - .5, tHowl - .2)); o.emoteAge = t; }
      if (t > tCheese && t < tCheese + .9) { o.mouth = 'pant'; o.mouthK = Math.sin(seg(t, tCheese, tCheese + .9) * Math.PI); }
      o.sq = .07 * spring(t, tSock + .05, 5, 16);
      return o;
    }
    // the howl beat: ears up, head up, sit, nose to the moon, howl; then stop, turn to us, notice the shadow, tilt, "?"
    const up = seg(t, tHowl + .15, tHowl + .45), sit = ease(seg(t, tHowl + .9, tHowl + 1.5)), toMoon = seg(t, tHowl + 1.5, tHowl + 1.9);
    const howl = seg(t, tHowl + 1.7, tHowl + 2.0) * (1 - seg(t, tHowl + 3.4, tHowl + 3.7)), down = seg(t, tHowl + 3.5, tHowl + 3.9);
    o.curl = 1 - up; o.lie = 1 - sit; o.sit = sit;
    o.perk = seg(t, tHowl, tHowl + .3) * (1 - toMoon * .5);
    o.eyes = howl > .3 ? 'closed' : t < tHowl + .1 ? 'closed' : 'wide';
    o.look = [-.6, -.6 * sit];
    o.head = lerp(.1 * sit, .55, toMoon) + .45 * howl - .5 * down;
    if (howl > 0) { o.mouth = 'howl'; o.mouthK = howl; }
    if (t > tHowl + 2.1) { o.emote = 'music'; o.emoteK = seg(t, tHowl + 2.1, tHowl + 2.5) * (1 - seg(t, tHowl + 3.3, tHowl + 3.6)); o.emoteAge = t - tHowl - 2.1; }
    o.tail = .2;
    // after the howl: turn to face us (the front view), glance at the shadow, tilt, "?"
    const tTurn = L('s01c').t0 + .25;
    if (t > tTurn) {
      o.view = 'front'; o.flip = false; o.sit = 1; o.lie = 0; o.curl = 0;
      o.head = .3 * (1 - seg(t, tTurn, tTurn + .5));
      o.eyes = 'open'; o.look = t > tWolf + .3 ? [-.8, -.35] : [0, 0];
      o.perk = seg(t, tWolf + .3, tWolf + .6);
      o.tilt = ease(seg(t, tHow, tHow + .35));
      if (t > tQ) { o.emote = '?'; o.emoteK = seg(t, tQ, tQ + .35) * (1 - seg(t, L('s01d').t0 + .8, L('s01d').t0 + 1.2)); o.emoteAge = t - tQ; }
      o.wag = .3 * seg(t, tQ + .5, tQ + 1);
      o.events = [tWolf + .3];
    }
    return o;
  }
  // draw Biscuit at the bed from an act() pose (the nuzzle squash is a scale about the ground point)
  function biscuit(o, x = BED[0], y = BED[1], u = U) {
    const sq = o.sq || 0;
    push(); translate(x, y); scale(1 + sq, 1 - sq); translate(-x, -y);
    const a = canid(x, y, u, o);
    pop();
    return a;
  }
  // the wall shadow copies Biscuit, with wolf traits, in sync during the howl and a beat late afterwards
  function shadow(t) {
    const lag = .35 * seg(t, tHowl + 3.2, tHowl + 3.9);
    const o = { ...act(t - lag), tr: SHADOW, sil: shadowC, seed: 7, boilKey: 'shadow', noShadow: true, emote: null, eyes: 'closed', mouthK: undefined };
    if (o.mouth === 'howl') o.mouthK = act(t - lag).mouthK;
    if (o.mouth === 'pant') o.mouth = 'closed';
    delete o.sq;
    return o;
  }

  // ---------------- shot 1: the room, asleep, the howl, the shadow (0 → the wall push) ----------------
  function home(t, lt, dur) {
    const cam = kf(t, [[S0, [1300, 590, 1.15]], [L('s01b').t0, [1400, 660, 1.5]], [L('s01b').t1 + .3, [1400, 660, 1.5]], [tHowl + .9, [1290, 570, 1.25]],
      [L('s01d').t0 + 1.6, [1290, 570, 1.25]], [L('s01d').t0 + 3.3, [1440, 590, 2.3]]]);
    camBegin(cam[0] + 4 * Math.sin(t * .27), cam[1] + 3 * Math.sin(t * .19), cam[2]);
    room(t);
    lampGlow();
    // the big shadow: Biscuit's pose in wolf traits. At "clue" it turns and trots off to the right, shrinking into the wall
    const tGo = word('s01d', 'clue') + .35, go = seg(t, tGo, tGo + 1.5);
    if (go < 1) {
      let o = shadow(t), x = SH[0] - 55 * clamp(o.curl || 0), y = SH[1], u = SU;
      if (t > tGo) {
        const k = ease(go), dist = 1150 * k;
        o = { ...o, view: 'side', flip: false, sit: 1 - seg(t, tGo, tGo + .3), lie: 0, curl: 0, tilt: 0, head: .1, walk: dist / (2.4 * SHADOW.leg * u), gait: 'trot', tail: .2, emote: null };
        x += dist; y -= 150 * k; u = lerp(SU, 20, k);
      }
      canid(x, y, u, o);
    }
    // the shadow-play: a wolf family trots across the wall, right to left, higher and smaller (further away)
    const packT0 = word('s01d', 'ago') - .1, PACK = [[13, 0], [9, 150], [12, 330], [10, 480]];
    for (const [i, [u, off]] of PACK.entries()) {
      const tr = i % 2 ? mixTraits(CANIDS.wolf, pupOf(CANIDS.wolf), .5) : vary(CANIDS.wolf, i + 3, .08);
      const trS = { ...tr, coat: shadowC, dark: shadowC, light: shadowC, iris: shadowC, pat: {} };
      const v = 320, x = 1830 + 7 * u + off - v * (t - packT0);
      if (x + 8 * u < 1010 || x > 2000) continue;
      canid(x, 540 + 4 * Math.sin(i * 2), u, { tr: trS, sil: shadowC, seed: 20 + i, boilKey: 'packshadow' + i, noShadow: true, eyes: 'closed', flip: true, walk: -x / (2.4 * tr.leg * u), gait: 'trot', tail: .15, head: i % 2 ? .1 : 0 });
    }
    lampBody();
    const a = act(t);
    if (t > packT0 && t < packT0 + 4.2) a.look = [clamp((1921 - 320 * (t - packT0) - 1520) / 500, -1, 1), -.7];   // eyes follow the lead wolf
    sock(SOCK[0], SOCK[1], .12 * spring(t, word('s01b', 'socks') + .05, 5, 16));
    biscuit(a);
    const irisAt = toScreen(BED[0] - 30, BED[1] - 50);
    camEnd();
    // iris in from paper
    if (lt < 1.4) iris(irisAt[0], irisAt[1], lerp(0, 1500, easeIn(lt / 1.4)), PAL.paper);
    // out: paper wipe to the snowy night
    const tw = L('s01e').t0 - .55 - .55;
    if (t > tw) { flushLetters(); paperWipe(seg(t, tw, tw + 1.1), { dir: -1 }); }
  }

  // ---------------- shot 2: Ember in the snow, big, alert and wary ----------------
  function wild(t, lt, dur) {
    const tBig = word('s01e', 'big'), tWild = word('s01e', 'wild'), tCare = word('s01e', 'careful'), tPeople = word('s01e', 'people');
    camBegin(960 + 6 * Math.sin(t * .3), 760, 1.3 + .06 * seg(t, L('s01e').t0, L('s01e').t1));
    iceAgeValley(t, { moon: [1540, 190], snowfall: .3, mammoths: false });
    const big = seg(t, tBig, tBig + .4), care = seg(t, tCare, tCare + .5), back = ease(seg(t, tPeople, tPeople + .9)) * 70;
    const o = { tr: CANIDS.ember, seed: 4, boilKey: 'ember', perk: 1 - care * .6, head: .3 * big - .15 * care, tail: .3 - .5 * care, earsBack: .45 * care,
      look: t < tWild ? [.3, -.2] : t < tCare ? [-.9, .1] : [.6, .2], eyes: t > tCare ? 'worried' : 'open', events: [tWild, tCare] };
    if (back > 0 && back < 70) { o.walk = -back / (.8 * CANIDS.ember.leg * 44); o.gait = 'sneak'; o.crouch = .3; }
    else if (care > 0) o.crouch = .3 * care;
    canid(960 - back, 930, 44, o);
    camEnd();
    if (lt < .55) paperWipe(.5 + lt / 1.1, { dir: -1 });
    const tw = L('s01f').t0 - .55 - .5;
    if (t > tw) { flushLetters(); paperWipe(seg(t, tw, tw + 1.1)); }
  }

  // ---------------- shot 3: Biscuit belly-up on the sock, tongue out ----------------
  function bellyUp(t, lt, dur) {
    const tNot = word('s01f', 'not');
    camBegin(1460 + 3 * Math.sin(t * .3), 740, 1.7 + .05 * seg(t, L('s01f').t0, L('s01f').t1 + 1));
    room(t); lampGlow(); lampBody();
    sock(SOCK[0] + 20, SOCK[1] - 4, 0, -.1);
    boilSeed('belly shadow');
    paint(ellPts(1490, 872, 150, 16, 22), { fill: PAL.ink, fillOp: 50, bleed: .25, tex: .3, border: .1, ink: null });
    // the rig upside down: back on the sock, legs in the air paddling slowly, head flopped back, tongue out
    const y0 = BED[1] - 5 * U, kick = spring(t, tNot + .05, 5, 14);
    push(); translate(0, 2 * y0); scale(1, -1);
    canid(1470, y0 + 8 * Math.sin(t * 1.3), U, { tr: CANIDS.biscuit, seed: 1, boilKey: 'biscuit up', flip: true, noShadow: true, walk: t * .5 + .3 * kick, gait: 'walk',
      head: -.55, mouth: 'pant', eyes: t > tNot + .1 ? 'happy' : 'open', look: [.2, -.6], tail: .9, wag: .8, events: [tNot + .05] });
    pop();
    camEnd();
    // heart at "not"
    const hk = seg(t, tNot + .1, tNot + .45) * (1 - seg(t, L('s01g').t0 - .8, L('s01g').t0 - .5));
    if (hk > 0) { boilSeed('heart'); emote('heart', 1290, 500, 46, hk, t - tNot); }
    if (lt < .55) paperWipe(.5 + lt / 1.1);
    const tw = L('s01g').t0 - .55 - .3;
    if (t > tw) { flushLetters(); paperWipe(seg(t, tw, tw + 1.1), { dir: -1 }); }
  }

  // ---------------- shot 4: wolf and dog side by side on paper, then the title card ----------------
  function question(t, lt, dur) {
    const tWolves = word('s01g', 'wolves'), tDogs = word('s01g', 'dogs'), tQ = word('s01g', 'biscuit'), Y = 940;
    camBegin(960, 695 + 4 * Math.sin(t * .25), 1.2);
    boilSeed('paper bg');
    paint(rectPts(-100, -100, W + 200, H + 200), { wash: PAL.paper, ink: null });
    paint(ellPts(560, 560, 620, 520, 30, 12), { fill: PAL.dusk, fillOp: 70, bleed: .35, tex: .5, border: .2, ink: null });
    paint(ellPts(1400, 560, 560, 500, 30, 12), { fill: PAL.ochre, fillOp: 60, bleed: .35, tex: .5, border: .2, ink: null });
    inkLine([[60, Y + 4], [960, Y + 8], [W - 60, Y + 2]], 1, mixCol(PAL.ink, PAL.paper, .45), 'ink', .3);
    // they trot in from either side on their words and stop facing each other
    const kw = ease(seg(t, tWolves - .9, tWolves + .1)), xw = lerp(-360, 600, kw), uw = 42;
    const kd = ease(seg(t, tDogs - .7, tDogs + .2)), xd = lerp(2200, 1330, kd), ud = 27;
    const look = seg(t, tQ, tQ + .4), title = seg(t, tTitle, tTitle + .6);
    const ow = { tr: CANIDS.ember, seed: 4, boilKey: 'q ember', tail: .2, perk: look, head: .3 * title - .1 * look, look: [1 - title, -.2 - .8 * title] };
    if (kw < 1) { ow.walk = (xw + 360) / (2.4 * CANIDS.ember.leg * uw); ow.gait = 'trot'; }
    if (t > tQ + .15) { ow.emote = '?'; ow.emoteK = seg(t, tQ + .15, tQ + .5) * (1 - title); ow.emoteAge = t - tQ; }
    canid(xw, Y, uw, ow);
    const od = { tr: CANIDS.biscuit, seed: 1, boilKey: 'q biscuit', flip: true, tail: .6, wag: .4 * look, head: .35 * title + .15 * look, look: [-(1 - title), -.3 - .7 * title], events: [tQ] };
    if (kd < 1) { od.walk = (2200 - xd) / (2.4 * CANIDS.biscuit.leg * ud); od.gait = 'trot'; }
    if (t > tQ) { od.emote = '?'; od.emoteK = seg(t, tQ, tQ + .35) * (1 - title); od.emoteAge = t - tQ; }
    canid(xd, Y, ud, od);
    camEnd();
    // the title card: the one allowed text
    label("Biscuit's Wild Family", 960, 240, { t, tIn: tTitle, size: 132, sub: 'How wolves became dogs', rot: -.03 });
    if (lt < .55) paperWipe(.5 + lt / 1.1, { dir: -1 });
    // seam: wipe into s02
    if (t > S1 - .55) { flushLetters(); paperWipe(seg(t, S1 - .55, S1 + .55)); }
  }

  shots([[S0, home], [L('s01e').t0 - .55, wild], [L('s01f').t0 - .5, bellyUp], [L('s01g').t0 - .3, question]]);
  // s08 paints the same room, sock and shadow (the bookends rhyme); one namespaced global keeps helpers out of the top level
  window.HOME01 = { BED, U, SOCK, SH, SU, SHADOW, shadowC, room, lampGlow, lampBody, sock };
  sound('room_tone_night', S0, { gain: -24, loop: true, dur: L('s01e').t0 - .55 - S0, fade: 1.5 });
  sound('dog_snore', S0 + .4, { gain: -18 });
  sound('biscuit_howl', tHowl + 1.75, { gain: -8 });
  sound('snow_wind', L('s01e').t0 - .55, { gain: -20, loop: true, dur: L('s01f').t0 - L('s01e').t0 + .1, fade: .8 });
  sound('room_tone_night', L('s01f').t0 - .5, { gain: -24, loop: true, dur: L('s01g').t0 - L('s01f').t0 + .3, fade: .8 });
  sound('label_pop', tTitle, { gain: -10 });
})();
