// s08 Home again: Biscuit by the closed album, callbacks in album pages, the howl answered from far away, the wolf
// shadow again, Biscuit curls up on the sock, iris out. Rhymes with s01 (same room, sock and shadow, painted by HOME01).
(() => {
  const [S0, S1] = S('s08');
  if (!window.HOME01) throw new Error('s08.js needs s01.js loaded first (studio.html order)');
  const H1 = window.HOME01, { BED, U, SOCK, SH, SU, SHADOW } = H1;
  const tHowl = P('s08howl')[0], tEnd = P('s08end')[0];
  const ALBUM = [930, 905];                                          // the closed album on the rug, side-on
  const sil = tr => ({ ...tr, coat: H1.shadowC, dark: H1.shadowC, light: H1.shadowC, iris: H1.shadowC, pat: {} });

  // the closed album lying on the rug (foreshortened), dx = a nudge from Biscuit's nose
  function closedAlbum(dx = 0) {
    boilSeed('closed album');
    const [x, y] = ALBUM, cov = mixCol(PAL.clayDk, PAL.ink, .35);
    paint(ellPts(x + dx + 8, y + 26, 190, 34, 22, 4), { fill: mixCol(PAL.rose, PAL.ink, .5), fillOp: 60, bleed: .3, tex: .5, ink: null });
    paint(rrPts(x + dx - 170, y - 26, 350, 40, 6, 1.5), { wash: PAL.cream, ink: PAL.ink, sw: .8 });                  // the page block
    for (let i = 1; i < 4; i++) inkLine([[x + dx - 160, y - 26 + i * 9], [x + dx + 170, y - 24 + i * 9]], .5, mixCol(PAL.cream, PAL.ink, .35), 'inkfine', .1);
    paint(rrPts(x + dx - 180, y - 44, 370, 26, 8, 1.5), { wash: cov, ink: PAL.ink, sw: 1.1 });                       // the cover, seen edge-on
    inkLine([[x + dx - 168, y - 36], [x + dx + 178, y - 36]], .6, mixCol(PAL.ochre, cov, .4), 'inkfine', 0);
  }

  // ---------------- shot 1: Biscuit beside the closed album ----------------
  function beside(t, lt, dur) {
    const tWolves = word('s08a', 'wolves'), tQ = word('s08a', 'biscuit'), tOnce = word('s08b', 'once'), tLife = word('s08b', 'life');
    camBegin(1080 + 4 * Math.sin(t * .23), 770, 1.5 + .1 * seg(t, tLife - .4, tLife + .5));
    H1.room(t, { lampOn: .8 }); H1.lampGlow(.8); H1.lampBody(.8);
    H1.sock(SOCK[0], SOCK[1]);
    const nudge = 10 * ease(seg(t, tLife + .3, tLife + .6));
    closedAlbum(nudge);
    // sits looking at the album, sniffs it on "wolves", looks up at us on "Biscuit?", nose to the cover on "life"
    const sniff = seg(t, tWolves, tWolves + .4) * (1 - seg(t, tQ - .1, tQ + .3)), push = seg(t, tLife, tLife + .35) * (1 - seg(t, tLife + .7, tLife + 1.1));
    const up = seg(t, tQ, tQ + .4) * (1 - seg(t, tOnce - .3, tOnce + .2));
    canid(1180, 935, U, { tr: CANIDS.biscuit, seed: 1, boilKey: 'biscuit', flip: true, sit: 1, tail: .3, wag: .4 * up,
      head: -.55 * sniff - .7 * push + .3 * up, look: up > .5 ? [.6, -.4] : [-.6, .5], eyes: up > .5 ? 'happy' : 'open', events: [tWolves, tLife] });
    camEnd();
    // seam in from s07
    if (lt < .55) paperWipe(.5 + lt / 1.1);
  }

  // ---------------- shot 2: the album pages, from above ----------------
  // portraits: each is (px, py, pw, ph) in the page's frame
  const night = (px, py, pw, ph, k = .5) => { paint(rectPts(px, py, pw, ph, 1), { wash: mixCol(PAL.night, PAL.dusk, k), ink: null }); paint(rectPts(px, py + ph * .62, pw, ph * .38, 1), { wash: mixCol(PAL.snow, PAL.dusk, .3), ink: null }); };
  const big = { ...vary(CANIDS.wolf, 3, .06), coat: '#8F8C92', light: '#E3E0E4' };
  const dark = { ...vary(CANIDS.wolf, 7, .06), coat: '#5E5A66', dark: '#3E3A46', light: '#B9B4BE' };
  const young = vary(mixTraits(CANIDS.wolf, pupOf(CANIDS.wolf), .35), 11, .05);
  const rowL = t => (px, py, pw, ph) => {
    night(px, py, pw, ph);
    const tDiff = word('s08c', 'different'), d = seg(t, tDiff, tDiff + .5);
    [[big, .27, 1.3], [dark, .7, 1.2]].forEach(([tr, fx, s], i) => canid(px + pw * fx, py + ph * .84, 10 * s, { tr, seed: i, boilKey: 'row' + i, sit: 1, head: .3 * d * (i ? -1 : 1), look: [.4 - .8 * i, 0], tail: .1 }));
  };
  const rowR = t => (px, py, pw, ph) => {
    night(px, py, pw, ph);
    const tDiff = word('s08c', 'different'), d = seg(t, tDiff + .15, tDiff + .65);
    [[CANIDS.frost, .18, 1.05, 3], [CANIDS.ember, .52, 1.05, 4], [young, .84, .85, 5]].forEach(([tr, fx, s, seed], i) => canid(px + pw * fx, py + ph * .84 + (i === 2 ? 3 : 0), 10 * s, { tr, seed, boilKey: 'rowr' + i, sit: 1, perk: i === 1 ? d : 0, earsBack: i === 0 ? .5 * d : 0, look: [.3, .1], tail: .1 }));
  };
  const emberFire = t => (px, py, pw, ph) => {
    night(px, py, pw, ph, .3);
    const tCalm = word('s08c', 'calmer'), tAte = word('s08c', 'ate'), creep = ease(seg(t, tCalm, tCalm + 1.1)) * pw * .18;
    glow(px + pw * 1.05, py + ph * .7, pw * .8, PAL.glowC, .95);
    paint(ellPts(px + pw * 1.05, py + ph * .82, pw * .5, ph * .16, 20, 2), { wash: PAL.amber, washOp: 120, ink: null });
    const x = px + pw * .35 + creep, o = { tr: CANIDS.ember, seed: 4, boilKey: 'emberfire', crouch: .4, head: -.2, look: [.9, .2], tail: -.2, perk: .6 };
    if (creep > 0 && creep < pw * .18) { o.walk = creep / (.8 * CANIDS.ember.leg * 12); o.gait = 'sneak'; }
    if (t > tAte) { o.mouth = 'carry'; o.crouch = .1; o.head = 0; o.tail = .4; o.wag = .5; o.eyes = 'happy'; }
    const a = canid(x, py + ph * .84, 12, o);
    if (t > tAte) bone(a.mouth[0] + 8, a.mouth[1] + 2, 34, -.2, { meat: .6 });
  };
  const pupsPage = t => (px, py, pw, ph) => {
    night(px, py, pw, ph, .45);
    const tInh = word('s08c', 'inherited'), tCalm = word('s08c', 'calm'), calm = seg(t, tCalm, tCalm + .5);
    const E = canid(px + pw * .28, py + ph * .86, 11, { tr: CANIDS.ember, seed: 4, boilKey: 'pupmom', lie: 1, head: .1, look: [.6, .3], eyes: t > tCalm ? 'happy' : 'open', tail: .1 });
    const P = [.6, .77, .93].map((fx, i) => canid(px + pw * fx, py + ph * .88, 9, { tr: vary(pupOf(CANIDS.ember), 40 + i, .08), seed: 20 + i, boilKey: 'pup' + i, flip: true, sit: calm, crouch: .3 * (1 - calm) * Math.abs(Math.sin(t * 4 + i)), tail: .5, wag: .5, look: [-.5, .2], eyes: calm > .5 ? 'happy' : 'open' }));
    threads(E.chest, P.map(p => p.chest), seg(t, tInh, tInh + 1), { key: 'inh', sw: 2 });
  };
  const morph = k => (px, py, pw, ph) => {
    paint(rectPts(px, py, pw, ph, 1), { wash: mixCol(mixCol(PAL.night, PAL.dusk, .5), mixCol(PAL.wall, PAL.cream, .5), k), ink: null });
    paint(rectPts(px, py + ph * .62, pw, ph * .38, 1), { wash: mixCol(mixCol(PAL.snow, PAL.dusk, .3), mixCol(PAL.rose, PAL.cream, .4), k), ink: null });
    canid(px + pw * .5, py + ph * .84, lerp(15, 19, k), { tr: mixTraits(CANIDS.wolf, CANIDS.biscuit, k), seed: 9, boilKey: 'morph', tail: .2 + .3 * k, look: [.3, 0], eyes: 'open' });
  };
  const meadow = (px, py, pw, ph) => { paint(rectPts(px, py, pw, ph, 1), { wash: mixCol(PAL.sky, PAL.cream, .3), ink: null }); paint(rectPts(px, py + ph * .58, pw, ph * .42, 1), { wash: mixCol(PAL.sap, PAL.cream, .2), ink: null }); };
  const lineL = t => (px, py, pw, ph) => {
    meadow(px, py, pw, ph);
    const tShape = word('s08d', 'shape');
    [[CANIDS.chihuahua, .18, 11], [CANIDS.dachshund, .5, 8.5], [CANIDS.poodle, .84, 9]].forEach(([tr, fx, u], i) => canid(px + pw * fx, py + ph * .88, u, { tr, seed: 30 + i, boilKey: 'lineL' + i, tail: .4, wag: .6 * seg(t, tShape + i * .15, tShape + .3 + i * .15), look: [.3, 0], mouth: i === 1 ? 'pant' : 'closed', flip: i === 2 }));
  };
  const lineR = t => (px, py, pw, ph) => {
    meadow(px, py, pw, ph);
    const tSize = word('s08d', 'size');
    [[CANIDS.collie, .2, 8.5], [CANIDS.husky, .5, 8.5], [CANIDS.greatDane, .82, 9.5]].forEach(([tr, fx, u], i) => canid(px + pw * fx, py + ph * .88, u, { tr, seed: 34 + i, boilKey: 'lineR' + i, tail: .3, wag: .5 * seg(t, tSize + i * .15, tSize + .3 + i * .15), look: [-.3, 0], flip: i === 0, head: i === 2 ? .2 * seg(t, tSize, tSize + .4) : 0 }));
  };
  const GEO = { w: 640, h: 700, gap: 12 };
  function pages(t, lt, dur) {
    const tNear = word('s08c', 'near'), tPups = word('s08c', 'pups'), tGen = word('s08d', 'generations'), tUp = word('s08d', 'up'), tChoose = word('s08d', 'choosing');
    camBegin(960 + 5 * Math.sin(t * .2), 575 + 4 * Math.sin(t * .15), 1.36 + .1 * seg(t, tChoose + .9, tChoose + 2.5));
    const t1 = tNear - .15, t2 = tPups - .55, t3 = tChoose - .1;
    if (t < t1 + 1.2) pageTurn(seg(t, t1, t1 + 1.2), () => album(t, { ...GEO, L: rowL(t), R: t < t1 ? rowR(t) : null, blankR: t < t1 }), t < t1 ? null : rowR(t), emberFire(t));
    else if (t < t2 + 1.2) pageTurn(seg(t, t2, t2 + 1.2), () => album(t, { ...GEO, L: emberFire(t), R: null, blankR: true }), null, pupsPage(t));
    else if (t < tGen - .2) album(t, { ...GEO, L: pupsPage(t), R: null, blankR: true });
    else if (t < t3) {
      // the flipbook: quick page turns, each portrait a little more dog than the last, so the small changes add up
      const n = 8, per = (tUp - .1 - (tGen - .2)) / n, i = Math.min(n, Math.floor((t - (tGen - .2)) / per)), p = (t - (tGen - .2)) / per - i;
      const under = () => album(t, { ...GEO, L: morph(i / n), R: null, blankR: true });
      if (i < n) pageTurn(p, under, null, morph((i + 1) / n), GEO); else under();
    }
    else if (t < t3 + 1.2) pageTurn(seg(t, t3, t3 + 1.2), () => album(t, { ...GEO, L: morph(1), R: lineR(t) }), null, lineL(t));
    else album(t, { ...GEO, L: lineL(t), R: lineR(t) });
    camEnd();
    const tw = L('s08e').t0 - .55 - .5;
    if (t > tw) { flushLetters(); paperWipe(seg(t, tw, tw + 1.1), { dir: -1 }); }
  }

  // ---------------- shot 3: Biscuit at the window, the howl answered, the wolf shadow, curl up, iris out ----------------
  function act(t) {
    const tStory = word('s08e', 'story'), tOld = word('s08e', 'old'), tAns = tHowl + 1.55, tEvery = word('s08f', 'every');
    const o = { tr: CANIDS.biscuit, seed: 1, flip: true, boilKey: 'biscuit', sit: 1, tail: .2, eyes: 'open', events: [tOld, tAns] };
    const howl = seg(t, tHowl + .1, tHowl + .4) * (1 - seg(t, tHowl + 1.3, tHowl + 1.6)), listen = seg(t, tAns, tAns + .4);
    const lie = ease(seg(t, tEvery - .3, tEvery + .4)), curl = ease(seg(t, tEvery + .6, tEvery + 1.0));
    o.head = lerp(.35, .6, seg(t, tOld, tOld + .6)) + .4 * howl - .45 * listen - .25 * seg(t, tEvery - .5, tEvery);
    o.look = [-.6, -.6];
    o.perk = .4 * seg(t, S0, tStory) + .6 * listen;
    if (howl > 0) { o.mouth = 'howl'; o.mouthK = howl; o.eyes = 'closed'; }
    if (t > tHowl + .5) { o.emote = 'music'; o.emoteK = seg(t, tHowl + .5, tHowl + .9) * (1 - seg(t, tHowl + 1.3, tHowl + 1.6)); o.emoteAge = t - tHowl - .5; }
    if (listen > 0) { o.eyes = t > tEvery - .2 ? 'happy' : 'wide'; o.look = [-.9, -.3]; o.wag = .6 * seg(t, tAns + .5, tAns + .9); }
    if (lie > 0) { o.sit = 1 - lie; o.lie = lie; o.curl = curl; o.head = lerp(o.head, .05, lie); o.perk = 0; o.wag = .4 * (1 - curl); }
    if (curl > .6) { o.eyes = t > tEvery + 1.5 ? 'closed' : 'sleepy'; o.look = [-.4, .4]; }
    if (t > tEnd + .3) { o.emote = 'zzz'; o.emoteK = seg(t, tEnd + .3, tEnd + .7); o.emoteAge = t; }
    return o;
  }
  function shadow(t) {
    const lag = .3;
    const o = { ...act(t - lag), tr: SHADOW, sil: H1.shadowC, seed: 7, boilKey: 'shadow', noShadow: true, emote: null, eyes: 'closed' };
    return o;
  }
  function window_(t, lt, dur) {
    const tAns = tHowl + 1.55;
    camBegin(1290 + 4 * Math.sin(t * .27), 570 + 3 * Math.sin(t * .19), 1.25 + .08 * seg(t, tEnd - 1, S1));
    H1.room(t, { lampOn: .7 }); H1.lampGlow(.7);
    // far away, a wolf on the hill beyond the window answers
    {
      const k = seg(t, tAns, tAns + .5) * (1 - seg(t, tAns + 1.9, tAns + 2.3));
      boilSeed('far hill');
      paint([[812, 516], [852, 470], [892, 516]], { wash: mixCol(PAL.night, PAL.ink, .18), ink: null, curv: .3 });
      canid(852, 472, 5, { tr: CANIDS.wolf, sil: mixCol(PAL.night, PAL.ink, .45), seed: 5, boilKey: 'farwolf', noShadow: true, eyes: 'closed', sit: .6, head: k, mouth: k > 0 ? 'howl' : 'closed', mouthK: k, tail: .1, breathe: false });
      if (k > 0) glow(852, 450, 80, PAL.cream, .5 * k);
    }
    // the wall shadow: a wolf, sitting, howling with Biscuit, then curling up with Biscuit
    const so = shadow(t);
    canid(SH[0] - 55 * clamp(so.curl || 0), SH[1], SU, so);
    H1.lampBody(.7);
    closedAlbum();
    H1.sock(SOCK[0], SOCK[1]);
    canid(BED[0], BED[1], U, act(t));
    const at = toScreen(BED[0] - 30, BED[1] - 50);
    camEnd();
    if (lt < .55) paperWipe(.5 + lt / 1.1, { dir: -1 });
    // the end: a slow iris out to paper
    if (t > tEnd + .6) iris(at[0], at[1], lerp(1500, 0, ease(seg(t, tEnd + .6, S1 - .35))), PAL.paper);
  }

  shots([[S0, beside], [word('s08b', 'life') + .5, pages], [L('s08e').t0 - .5, window_]]);   // cut to the pages on the nose-push
  sound('room_tone_night', S0, { gain: -24, loop: true, dur: L('s08c').t0 - S0, fade: 1 });
  sound('page_turn', word('s08c', 'near') - .1, { gain: -12 });
  sound('page_turn', word('s08c', 'pups') - .5, { gain: -12 });
  sound('page_riffle', word('s08d', 'generations') - .3, { gain: -12 });
  sound('page_turn', word('s08d', 'choosing') - .05, { gain: -12 });
  sound('room_tone_night', L('s08e').t0 - .5, { gain: -24, loop: true, dur: S1 - L('s08e').t0 + .5, fade: 1.5 });
  sound('biscuit_howl', tHowl + .15, { gain: -8 });
  sound('wolf_howl_far', tHowl + 1.5, { gain: -14 });
  sound('dog_snore', tEnd + .5, { gain: -18 });
})();
