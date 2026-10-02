// s07 Recap: the 2 a.m. incident replayed with the explanation, the semi-synchronous fix, a calm summary and the tease.
// Reuses the s01 layout and helpers (EP01HOOK, defined in s01.js). See docs/STORYBOARD.md.
(() => {
  const [S0, S1] = S('s07');
  const { LAY, night, clockCard, rows, ghost, spinner } = EP01HOOK;
  const { NS, NY, AX, BX, CX, ROWY } = LAY;
  const wipeOut = (t, tb, o) => { if (t > tb - .55) { flushLetters(); paperWipe(seg(t, tb - .55, tb + .55), o); } };
  const wipeIn = (lt, o) => { if (lt < .55) { flushLetters(); paperWipe(.5 + lt / 1.1, o); } };
  const TAG = 48, TAGY = 172;                                   // SYNC / ASYNC tags above a node

  // A small disk (one disk holds the write). (x, y) = centre, s = width, k pop-in.
  function disk(x, y, s, k) {
    if (k <= .01) return;
    boilSeed('disk');
    const w = s * backOut(k), h = w * 1.05, ry = w * .18;
    paint(ellPts(x, y + h / 2 - ry, w / 2, ry, 16, .5), { wash: mixCol(PAL.dusk, PAL.cream, .45), ink: PAL.ink, sw: .9 });
    paint(rectPts(x - w / 2, y - h / 2 + ry, w, h - 2 * ry, .6), { wash: mixCol(PAL.dusk, PAL.cream, .55), ink: null });
    inkLine([[x - w / 2, y - h / 2 + ry], [x - w / 2, y + h / 2 - ry]], .9, PAL.ink, 'inkfine', 0); inkLine([[x + w / 2, y - h / 2 + ry], [x + w / 2, y + h / 2 - ry]], .9, PAL.ink, 'inkfine', 0);
    paint(ellPts(x, y - h / 2 + ry, w / 2, ry, 16, .5), { wash: mixCol(PAL.dusk, PAL.cream, .3), ink: PAL.ink, sw: .9 });
    paint(ellPts(x, y + h * .12, w * .14, w * .1, 10), { wash: PAL.rose, ink: null });
  }
  // The cache outside the database: a painted cylinder with its own card for 42. stale tints the card flame.
  function cache(x, y, k, stale) {
    if (k <= .01) return;
    boilSeed('cache');
    const sc = backOut(k), w = 180 * sc, h = 130 * sc, ry = 20 * sc, body = mixCol(PAL.cream, PAL.dusk, .16);
    paint(ellPts(x, y + h / 2 - ry, w / 2, ry, 22, .6), { wash: mixCol(body, PAL.dusk, .2), ink: PAL.ink, sw: 1.1 });
    paint(rectPts(x - w / 2, y - h / 2 + ry, w, h - 2 * ry, .6), { wash: body, ink: null });
    inkLine([[x - w / 2, y - h / 2 + ry], [x - w / 2, y + h / 2 - ry]], 1.1, PAL.ink, 'ink', 0); inkLine([[x + w / 2, y - h / 2 + ry], [x + w / 2, y + h / 2 - ry]], 1.1, PAL.ink, 'ink', 0);
    paint(ellPts(x, y - h / 2 + ry, w / 2, ry, 22, .6), { wash: mixCol(body, PAL.dusk, .25), ink: PAL.ink, sw: 1.1 });
    hand('cache', x, y - h / 2 - 30 * sc, 30 * sc, mixCol(PAL.ink, PAL.paper, .3));
    dataCard(x, y + 14 * sc, '42 → jo', { size: 22, sc, col: stale ? PAL.flame : null, key: 'cachecard' });
  }
  // A follower that has gone quiet: a grey veil over the node and a pencil "?" (crash or network, nobody can tell).
  function quiet(N, k) {
    if (k <= .01) return;
    boilSeed('quiet');
    paint(rrPts(N.left[0] - 8, N.top[1] - 8, N.w + 16, N.h + 16, 24, 1), { wash: '#B5B1AC', washOp: 175 * ease(k), ink: null });
    hand('?', N.badge[0] + 4, N.badge[1] - 16, 60 * backOut(k), PAL.dusk);
  }
  const counter = (x, y, txt, k) => { if (k > .01) dataCard(x, y, txt, { size: 24, sc: backOut(k), rot: .05, key: 'counter' }); };
  const cluster = (t, o = {}) => {   // the three nodes, two clients and the A–B–C line, with per-node overrides
    const Jc = client(...LAY.J, 190, { name: 'J', key: 'J' }), Mc = client(...LAY.M, 190, { kind: 'phone', name: 'M', key: 'M' });
    const A = server(AX, NY, NS, { name: 'A', key: 'A', t, ...(o.A ?? {}) }), B = server(BX, NY, NS, { name: 'B', key: 'B', t, ...(o.B ?? {}) }), C = server(CX, NY, NS, { name: 'C', key: 'C', t, ...(o.C ?? {}) });
    link(A.right, B.left, { gap: 6, key: 'ab', col: o.A?.state === 'down' ? mixCol(PAL.ink, PAL.paper, .6) : undefined });
    link(B.right, C.left, { gap: 6, key: 'bc' });
    return { Jc, Mc, A, B, C };
  };
  const flyCrown = (t, from, to, t0, t1, key) => {   // the crown lifts off `from`, arcs to `to` and lands with a bounce
    const k = seg(t, t0, t1);
    if (k <= 0) return;
    if (k < 1) { const [x, y] = arcPt(from, to, 90, ease(k)); crown(x, y - 2, NS * .42 * (1 + .2 * Math.sin(k * Math.PI)), { rot: .25 * Math.sin(k * Math.PI), key: 'fly' + key }); }
    else { const b = spring(t, t1, 6, 22); crown(to[0], to[1] - 2 - Math.abs(b) * 22, NS * .42, { k: 1 + .12 * b, key: 'landed' + key }); }
  };

  // ---------- s07a–b: the incident again, now with the pieces named ----------
  const tAsync = word('s07b', 'asynchronous'), tDisk = word('s07b', 'disk'), tFail = word('s07b', 'failover'), tProm = word('s07b', 'promoted');
  const tNever = word('s07b', 'never'), tReuse = word('s07b', 'reused'), tCounter = word('s07b', 'counter'), tBehind = word('s07b', 'behind');
  const tCache = word('s07b', 'cache'), tOld = word('s07b', 'old');
  const tFix = word('s07c', 'what') + .3;                      // paper wipe: rewind to the fix
  function replay(t, lt, dur) {
    const cam = kf(t, [[S0, LAY.CAM], [tAsync - .3, LAY.CAM], [tAsync + .4, [1180, 440, 1.2]], [tDisk - .5, [1180, 440, 1.2]], [tDisk + .2, [780, 540, 1.3]],
      [tFail - .2, [780, 540, 1.3]], [tFail + .5, [960, 500, 1.12]], [tNever - .3, [960, 500, 1.12]], [tNever + .4, [1100, 560, 1.35]],
      [tCounter - .3, [1100, 560, 1.35]], [tCounter + .4, [1150, 460, 1.3]], [tCache - .3, [1150, 460, 1.3]], [tCache + .5, [1300, 560, 1.15]]]);
    camBegin(cam[0] + 5 * Math.sin(t * .3), cam[1] + 3 * Math.sin(t * .22), cam[2]);
    notebook(t, { vignette: false });
    night(1);
    clockCard('02:00', 0);
    label('ASYNC', BX, TAGY, { t, tIn: tAsync, tOut: tFail + .2, size: TAG });
    label('ASYNC', CX, TAGY, { t, tIn: tAsync + .12, tOut: tFail + .3, size: TAG });
    const down = t >= tFail + .1, tLift = tProm - .35, tLand = tProm + .35;
    const { Jc, Mc, A, B, C } = cluster(t, { A: { leader: down ? 1 - ease(seg(t, tFail + .1, tFail + .6)) : 1, crown: t < tLift, state: down ? 'down' : 'ok', tDown: tFail + .1 },
      B: { leader: ease(seg(t, tLand - .2, tLand + .2)), crown: false, hl: seg(t, tLand, tLand + .2) * (1 - seg(t, tLand + .9, tLand + 1.5)) } });
    flyCrown(t, A.top, B.top, tLift, tLand, 'r');
    const ax = rows(AX - NS / 2, ROWY, [{ txt: 'id 40' }, { txt: 'id 41' }, { txt: 'id 42 · jo', col: PAL.rose }]);
    const bx = rows(BX - NS / 2, ROWY, [{ txt: 'id 40' }, { txt: 'id 41' }, { txt: 'id 42 · jo', ghost: true, k: seg(t, tNever, tNever + .6) }]);
    rows(CX - NS / 2, ROWY, [{ txt: 'id 40' }, { txt: 'id 41' }]);
    checkMark(Jc.top[0] + 70, Jc.top[1] - 30, 64 * (1 - ease(seg(t, tFail, tFail + .3))), 1, { key: 'jok' });
    disk(ax[2] + 106, ROWY, 58, seg(t, tDisk, tDisk + .4));
    {   // Max's reused 42 lands on the ghost
      const k = seg(t, tReuse - .5, tReuse + .2), slot = [bx[2] + 18, ROWY + 14];
      if (k > 0) {
        const [x, y] = k < 1 ? arcPt([Mc.left[0] - 30, Mc.left[1] + 40], slot, 70, ease(k)) : slot, b = spring(t, tReuse + .2, 7, 22);
        dataCard(x, y - Math.abs(b) * 10, 'id 42 · max', { size: 22, col: PAL.rose, rot: lerp(.3, .07, ease(k)) + b * .08, key: 'max' });
      }
    }
    counter(1262, 252, 'next id: 42', seg(t, tCounter, tCounter + .4));
    cache(1700, 700, seg(t, tCache, tCache + .45), t > tOld);
    pointer(t, [[tDisk - .25, [ax[2], ROWY - 22]], [tNever - .2, [bx[2], ROWY - 22]]], { tOut: tReuse - .6, key: 'p1' });
    pointer(t, [[tBehind - .25, [1262, 252 - 24]]], { tOut: tCache - .3, key: 'p2', from: .5 });
    camEnd();
    wipeIn(lt);
    wipeOut(t, tFix, { dir: -1 });
  }

  // ---------- s07c: the fix. Semi-synchronous: the write reaches B before the ack; B is promoted; 42 survives ----------
  const tSync = word('s07c', 'semisynchronous') + .2, tW = word('s07c', 'no') + .1, tHas = word('s07c', 'has'), tConfirm = word('s07c', 'confirmed');
  const tPromote = word('s07c', 'promote'), tSurv = word('s07c', 'fortytwo'), tCnt = word('s07c', 'counter'), tPrice = word('s07c', 'price');
  const tStall = word('s07c', 'stall'), tQuiet = word('s07c', 'writes') - .4, tAnother = word('s07c', 'another');
  const tSum = L('s07d').t0 + .1;                              // paper wipe to the summary
  // timeline of the fix
  const tArrA = tW + .8, tArrB = tArrA + 1.0, tAckA = tArrB + .15, tAckJ = tAckA + .65, tJok = tAckJ + .65;       // write → A → B, ticks back
  const tDie = tPromote - 1.1, tLift2 = tPromote - .6, tLand2 = tPromote + .05;                                   // A dies, crown to B
  const tBack = tPrice - .4;                                                                                    // A returns as a follower
  const tW2 = tQuiet + .4, tArr2 = tW2 + .7, tTry = tArr2 + .1, tMove = tAnother - .1, tLog2 = tMove + .3, tArr3 = tLog2 + .6, tAck3 = tArr3 + .1, tAck4 = tAck3 + .55, tOk = tAck4 + .55;
  function fix(t, lt, dur) {
    const cam = kf(t, [[tFix, LAY.CAM], [tSurv - .3, LAY.CAM], [tSurv + .4, [1080, 520, 1.25]], [tPrice - .3, [1080, 520, 1.25]], [tPrice + .5, LAY.CAM]]);
    camBegin(cam[0] + 5 * Math.sin(t * .3), cam[1] + 3 * Math.sin(t * .22), cam[2]);
    notebook(t, { vignette: false });
    night(1);
    clockCard('02:00', 0);
    const tLift = tLift2, tLand = tLand2;
    const dead = t >= tDie && t < tBack, back = t >= tBack;
    // the SYNC tag: on B, then (B leads) on C, then (C quiet) on A
    label('SYNC', BX, TAGY, { t, tIn: tSync, tOut: tLand + 1.3, size: TAG });
    label('SYNC', CX, TAGY, { t, tIn: tLand + 1.8, tOut: tMove, size: TAG });
    label('SYNC', AX, TAGY, { t, tIn: tMove + .3, size: TAG });
    const { Jc, Mc, A, B, C } = cluster(t, {
      A: { leader: t < tDie ? 1 : 1 - ease(seg(t, tDie, tDie + .5)), crown: t < tLift, state: dead ? 'down' : back && t < tBack + .9 ? 'recovering' : t > tArrA && t < tArrA + .5 ? 'busy' : 'ok', tDown: tDie },
      B: { leader: ease(seg(t, tLand - .2, tLand + .2)), crown: false, state: t > tArr2 && t < tOk ? 'busy' : 'ok', hl: seg(t, tLand, tLand + .2) * (1 - seg(t, tLand + .9, tLand + 1.5)) },
    });
    flyCrown(t, A.top, B.top, tLift, tLand, 'f');
    const ax = rows(AX - NS / 2, ROWY, [{ txt: 'id 40' }, { txt: 'id 41' }, { txt: 'id 42 · jo', col: PAL.rose, k: seg(t, tArrA, tArrA + .35) }, { txt: 'id 43', col: PAL.rose, k: seg(t, tArr3, tArr3 + .35) }]);
    const bx = rows(BX - NS / 2, ROWY, [{ txt: 'id 40' }, { txt: 'id 41' }, { txt: 'id 42 · jo', col: PAL.rose, k: seg(t, tArrB, tArrB + .35) }, { txt: 'id 43', col: PAL.rose, k: seg(t, tArr2, tArr2 + .35) }]);
    rows(CX - NS / 2, ROWY, [{ txt: 'id 40' }, { txt: 'id 41' }, { txt: 'id 42 · jo', col: PAL.rose, k: seg(t, tArrB + 1.3, tArrB + 1.65) }]);
    packet(A.port(-.5), C.port(Math.PI + .5), seg(t, tArrB + .3, tArrB + 1.3), { kind: 'log', n: 42, label: 'id 42 · jo', key: 'l42c', arc: .1 });   // C gets it too, asynchronously
    // "one follower has it": green ticks on both copies of 42
    checkMark(ax[2] + 60, ROWY - 30, 36, seg(t, tHas, tHas + .35) * (1 - seg(t, tDie, tDie + .3)), { key: 'ok42a' });
    checkMark(bx[2] + 60, ROWY - 30, 36, seg(t, tHas + .1, tHas + .45), { key: 'ok42b' });
    // the write, the log hop to B, the ticks back, J's check
    packet(Jc.right, A.left, seg(t, tW, tArrA), { kind: 'write', label: 'id 42 · jo', key: 'w42' });
    packet(A.right, B.left, seg(t, tArrA + .15, tArrB), { kind: 'log', n: 42, label: 'id 42 · jo', key: 'l42' });
    packet(B.left, A.right, seg(t, tAckA, tAckJ), { kind: 'ack', key: 'a1', side: -1 });
    packet(A.left, Jc.right, seg(t, tAckJ, tJok), { kind: 'ack', key: 'a2', side: -1 });
    checkMark(Jc.top[0] + 70, Jc.top[1] - 30, 64 * (1 - ease(seg(t, tW2 - .3, tW2))), seg(t, tJok, tJok + .35), { key: 'jok' });
    counter(1262, 252, 'next id: 43', seg(t, tCnt, tCnt + .4));
    // the price: C (now the synchronous follower) goes quiet; J's next write stalls at B until A takes the role
    quiet(C, seg(t, tQuiet, tQuiet + .6));
    packet(Jc.port(-.35), B.port(Math.PI + .3), seg(t, tW2, tArr2), { kind: 'write', label: 'id 43', key: 'w43', arc: .22 });
    packet(B.right, C.left, seg(t, tTry, tTry + .7), { kind: 'log', n: 43, label: 'id 43', key: 'l43c' });
    spinner(Jc.top[0] + 70, Jc.top[1] - 30, t, seg(t, tArr2, tArr2 + .3) * (1 - seg(t, tOk, tOk + .2)));
    packet(B.left, A.right, seg(t, tLog2, tArr3), { kind: 'log', n: 43, label: 'id 43', key: 'l43a', side: -1 });
    packet(A.right, B.left, seg(t, tAck3, tAck4), { kind: 'ack', key: 'a3' });
    packet(B.port(Math.PI + .3), Jc.port(-.35), seg(t, tAck4, tOk), { kind: 'ack', key: 'a4', arc: .26 });
    checkMark(Jc.top[0] + 70, Jc.top[1] - 30, 64, seg(t, tOk, tOk + .35), { key: 'jok2' });
    pointer(t, [[tSurv - .25, [bx[2], ROWY - 22]]], { tOut: tCnt - .4, key: 'p3' });
    camEnd();
    wipeIn(lt, { dir: -1 });
    wipeOut(t, tSum);
  }

  // ---------- s07d–e: the calm summary, then the tease ----------
  const tOne = word('s07d', 'one'), tOrders = word('s07d', 'orders'), tReplay = word('s07d', 'replay'), tPos = word('s07d', 'position');
  const tJoins = word('s07d', 'joins'), tCatch = word('s07d', 'catches'), tChosen = word('s07d', 'chosen');
  const tHealthy = word('s07e', 'healthy'), tAlive = word('s07e', 'alive'), tUser = word('s07e', 'user'), tComment = word('s07e', 'comment'), tVanish = word('s07e', 'vanish'), tLag = word('s07e', 'replication');
  const [tEnd0, tEnd1] = P('s07end');
  const SX = 700, SY = 650;                                    // the log strip under A
  const tW1 = tOne - .2, tA1 = tW1 + .75, tW3 = tOne + .05, tA2 = tW3 + .75;                                    // two writes, in order
  const tRep = tReplay - .4, tRepB = tRep + .8, tRepC = tRep + 1.0;                                             // log cards to B and C
  const tCom = tUser, tComA = tCom + .6, tRead = tComA + .3, tReadC = tRead + .5, tReply = tReadC + .2, tReplyJ = tVanish;   // the tease
  function summary(t, lt, dur) {
    camBegin(900 + 5 * Math.sin(t * .3), 500 + 3 * Math.sin(t * .22), 1.1 - .07 * ease(seg(t, tEnd0, tEnd1)));
    notebook(t, { vignette: false });
    const Jc = client(260, 330, 190, { name: 'J', key: 'J' }), Mc = client(260, 640, 190, { kind: 'phone', name: 'M', key: 'M' });
    const A = server(SX, 360, NS, { name: 'A', key: 'A', t, leader: true, state: (t > tA1 && t < tA2 + .4) || (t > tComA && t < tComA + .4) ? 'busy' : 'ok', hl: seg(t, tOne, tOne + .25) * (1 - seg(t, tOrders + .6, tOrders + 1.1)) + seg(t, tHealthy, tHealthy + .25) * (1 - seg(t, tHealthy + .8, tHealthy + 1.3)) });
    const B = server(1380, 300, NS, { name: 'B', key: 'B', t, state: t > tReadC ? 'lagging' : 'ok', hl: seg(t, tAlive, tAlive + .25) * (1 - seg(t, tAlive + .8, tAlive + 1.3)) });
    const C = server(1380, 650, NS, { name: 'C', key: 'C', t, hl: seg(t, tAlive + .15, tAlive + .4) * (1 - seg(t, tAlive + .95, tAlive + 1.45)) });
    link(Jc.right, A.port(Math.PI + .15), { gap: 6, key: 'ja', bow: -.05 });
    link(Mc.right, A.port(Math.PI - .35), { gap: 6, key: 'ma', bow: .05 });
    link(A.port(-.2), B.port(Math.PI + .15), { gap: 6, key: 'ab', style: t > tReadC ? 'slow' : 'solid' });
    link(A.port(.45), C.port(Math.PI - .4), { gap: 6, key: 'ac' });
    // the leader's log: 40 41 42, then 43 and 44 arrive in order, then the comment (45); cursors for B and C
    const entries = [{ n: 40, txt: 'id 40' }, { n: 41, txt: 'id 41' }, { n: 42, txt: 'id 42' }];
    if (t >= tA1) entries.push({ n: 43, txt: 'id 43', col: t < tRepB ? PAL.rose : null });
    if (t >= tA2) entries.push({ n: 44, txt: 'id 44', col: t < tRepB ? PAL.rose : null });
    if (t >= tComA) entries.push({ n: 45, txt: 'comment', col: PAL.rose });
    const newK = t >= tComA ? seg(t, tComA, tComA + .45) : t >= tA2 ? seg(t, tA2, tA2 + .45) : t >= tA1 ? seg(t, tA1, tA1 + .45) : null;
    const cB = 42 + 2 * ease(seg(t, tRepB, tRepB + .5));   // B stays at 44: the comment (45) has not reached it when Jo reads
    const cC = 41 + ease(seg(t, tRepC, tRepC + .5)) + ease(seg(t, tCatch, tCatch + .6));   // C is a little behind; it catches up on "catches up"
    const g = logStrip(SX, SY, entries, { max: 5, cw: 118, ch: 66, newK, cursors: [{ at: cB, name: 'B', col: PAL.teal }, { at: cC, name: 'C', col: PAL.dusk }], key: 'log' });
    const curTip = (at, i) => [g.cxOf(entries[entries.length - 1].n - at) - 2, g.y + 56 + i * 36];
    // writes arrive in order; log cards go out to the followers
    packet(Mc.right, A.port(Math.PI - .35), seg(t, tW1, tA1), { kind: 'write', label: 'id 43', key: 'w43' });
    packet(Jc.right, A.port(Math.PI + .15), seg(t, tW3, tA2), { kind: 'write', label: 'id 44', key: 'w44' });
    packet(A.port(-.2), B.port(Math.PI + .15), seg(t, tRep, tRepB), { kind: 'log', n: 44, label: 'id 44', key: 'lb' });
    packet(A.port(.45), C.port(Math.PI - .4), seg(t, tRep + .2, tRepC), { kind: 'log', n: 44, label: 'id 44', key: 'lc' });
    // "a position in that log": C joins from a snapshot stamped with a position, catches up, and the most advanced follower is the one to choose
    pointer(t, [[tPos - .25, curTip(cC, 1)], [tChosen - .25, curTip(cB, 0)]], { tOut: tChosen + 1.4, key: 'p4', from: .6 });
    { const k = backOut(seg(t, tJoins, tJoins + .4)) * (1 - ease(seg(t, tCatch + 1.2, tCatch + 1.6))); if (k > .01) dataCard(1150, g.y + 92, 'pos 42', { size: 24, sc: k, rot: -.06, key: 'posstamp' }); }
    // the tease: Jo posts a comment, reads it back from C, and it is not there
    packet(Jc.right, A.port(Math.PI + .15), seg(t, tCom, tComA), { kind: 'write', label: 'comment', key: 'wc' });
    packet(Jc.port(-.4), B.port(Math.PI + .4), seg(t, tRead, tReadC), { kind: 'read', key: 'rd', arc: .17 });      // Jo reads from B, over the leader
    packet(B.port(Math.PI + .4), Jc.port(-.4), seg(t, tReply, tReplyJ), { kind: 'reply', label: '—', key: 'rp', arc: .17 });
    { const k = seg(t, tComA, tComA + .3) * (1 - seg(t, tReplyJ, tReplyJ + .35)); if (k > .01) dataCard(Jc.top[0] + 10, Jc.top[1] - 36, 'comment', { size: 22, sc: backOut(k), col: PAL.rose, rot: -.04, key: 'jcomment' }); }
    camEnd();
    { const k = seg(t, tLag, tLag + .5); if (k > 0) hand('Episode 2', 82, 540, 44, mixCol(PAL.ink, PAL.paper, .4), { rot: -Math.PI / 2, alpha: k }); }
    wipeIn(lt);
    if (t > tEnd0 + .9) { flushLetters(); iris(960, 520, lerp(1500, 0, ease(seg(t, tEnd0 + .9, tEnd1))), PAL.paper); }
  }

  shots([[S0, replay], [tFix, fix], [tSum, summary]]);
  sound('room_quiet', S0, { gain: -26, loop: true, dur: tSum - S0 + .5, fade: 1 });
  sound('node_down', tFail + .1, { gain: -12 });
  sound('crown_move', tProm - .35, { gain: -14 });
  sound('msg_send', tReuse - .5, { gain: -16 });
  sound('log_append', tReuse + .2, { gain: -14 });
  sound('page_turn', tFix - .5, { gain: -14 });
  sound('msg_send', tW, { gain: -16 });
  sound('log_append', tArrA, { gain: -14 });
  sound('log_append', tArrB, { gain: -14 });
  sound('ack_click', tJok, { gain: -12 });
  sound('node_down', tDie, { gain: -12 });
  sound('crown_move', tLift2, { gain: -14 });
  sound('msg_send', tW2, { gain: -16 });
  sound('ack_click', tOk, { gain: -12 });
  sound('page_turn', tSum - .5, { gain: -14 });
  sound('msg_send', tW1, { gain: -16 });
  sound('log_append', tA1, { gain: -14 });
  sound('log_append', tA2, { gain: -14 });
  sound('msg_send', tCom, { gain: -16 });
})();
