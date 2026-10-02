// s03 Does the leader wait? A sequence diagram (time running down) with one synchronous and one asynchronous follower,
// the lag, what synchronous buys; a fresh page for the cost (the synchronous follower goes quiet: predict, then the
// write blocks and the queue grows); then the cluster again for semi-synchronous and fully asynchronous replication.
(() => {
  const [S0] = S('s03'), TB4 = S('s04')[0];
  const tCost = L('s03f').t0, tH = L('s03h').t0;                 // page boundaries inside the scene
  const [P0, P1] = P('s03q');
  const X = { J: 420, A: 860, B: 1240, C: 1620 }, Y0 = 330, Y1 = 820, HS = 150;   // lifelines; server headers at s 150
  const ACTORS = [{ name: 'client', initial: 'J', x: X.J, kind: 'client', s: 165 }, { name: 'A', x: X.A, kind: 'leader', s: HS }, { name: 'B', x: X.B, s: HS }, { name: 'C', x: X.C, s: HS }];
  const HEAD = x => ({ cx: x, cy: Y0 - 132, top: [x, Y0 - 132 - HS * .39], left: [x - HS / 2, Y0 - 132], w: HS, h: HS * .78, badge: [x + HS / 2 + 1, Y0 - 132 - HS * .39] });   // a server header's box
  const arrow = (g, a, b, tA, tB, o = {}) => seqArrow(g, a, b, tA, tB, { sw: 3, head: 20, ...o });
  const seqCam = t => camBegin(945 + 3 * Math.sin(t * .27), 520 + 2 * Math.sin(t * .19), 1.1);
  const pencil = mixCol(PAL.ink, PAL.paper, .45), lin = x => clamp(x);
  const qmark = (x, y, q, k, age) => _syMark('?', x, y, q, PAL.sky, k, age);
  const wipeIn = lt => { if (lt < .55) { flushLetters(); paperWipe(.5 + lt / 1.1); } };
  const wipeOut = (t, tb) => { if (t > tb - .55) { flushLetters(); paperWipe(seg(t, tb - .55, tb + .55)); } };

  // where seqArrow rests its card (same placement as the kit), so ticks and pointers can find it
  function cardPos(g, from, to, tA, tB, txt) {
    const p0 = [g.x[from], g.y(tA)], p1 = [g.x[to], g.y(tB)], dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const n = uy > 0 ? [uy, -ux] : [-uy, ux], cw = _syMeasure(txt, _syFont(22)) + 24;
    return [p1[0] - ux * (cw / 2 + 18) + n[0] * 26, p1[1] - uy * (cw / 2 + 18) + n[1] * 26];
  }
  // the leader's waiting bracket: an activation bar on its lifeline from story time a until b (or until now)
  function waitBar(g, a, b, o = {}) {
    const ya = g.y(a), yb = Math.min(g.y(b), g.yNow); if (yb <= ya + 2) return;
    boilSeed('wait ' + a);
    paint(rrPts(g.x[1] - 11, ya, 22, yb - ya, 7, 1), { wash: mixCol(PAL.dusk, PAL.cream, .55), ink: PAL.dusk, sw: 1.2 });
  }
  // a node greyed without an X (crashed or unreachable, nobody can tell): a paper wash over the box and a '?'
  function quiet(box, k, t0, t) {
    if (k <= 0) return;
    boilSeed('quiet ' + box.left[0]);
    paint(rrPts(box.left[0] - 6, box.top[1] - 6, box.w + 12, box.h + 12, 18, 1), { wash: mixCol(PAL.paper, _syGrey, .55), washOp: 175 * k, ink: null });
    qmark(box.badge[0] + 14, box.badge[1] - 14, 20, k, t - t0);
  }
  function spinner(x, y, r, t, k) {
    if (k <= 0) return;
    boilSeed('spin');
    const P = []; for (let i = 0; i <= 14; i++) { const a = t * 5 + i / 14 * TAU * .72; P.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
    inkLine(P, 3.2 * k, PAL.dusk, 'ink', 0);
  }
  const clientScreen = [X.J, Y0 - 132 - 10.6];   // the client header's screen centre (laptop s 165)

  // ---------- page 1: one write, two followers, the lag, what synchronous buys ----------
  const tWrite1 = word('s03a', 'write'), tArr = word('s03a', 'arrives'), tTime = word('s03a', 'time'), tDownW = word('s03a', 'down');
  const tFol1 = word('s03b', 'follower'), tSyncB = word('s03b', 'synchronous'), tSends = word('s03b', 'sends'), tWaits = word('s03b', 'waits'), tConfirm = word('s03b', 'confirm'), tTelling = word('s03b', 'telling'), tSuccess = word('s03b', 'success');
  const tFol2 = word('s03c', 'follower'), tAsyncC = word('s03c', 'asynchronous'), tSend2 = word('s03c', 'send'), tMove = word('s03c', 'move');
  const tNormally = word('s03d', 'normally'), tSecond = word('s03d', 'second'), tRecov = word('s03d', 'recovering'), tFall = word('s03d', 'fall'), tBehind = word('s03d', 'behind');
  const tHears = word('s03e', 'hears'), tOn = word('s03e', 'on'), tMachines = word('s03e', 'machines'), tLose = word('s03e', 'lose'), tStill = word('s03e', 'still'), tHas = word('s03e', 'has');
  // story time (0..100 = top..bottom of the page) as a function of narration time: the page advances with the words
  const SN1 = [[tWrite1 - .1, 0], [tArr + .5, 6], [tTime, 8], [tDownW + 1.1, 13], [tSends - .05, 14], [tSends + 1.0, 20], [tConfirm - .15, 22], [tConfirm + .55, 28], [tTelling - .25, 29], [tSuccess, 35],
    [L('s03c').t0, 37], [tSend2, 39], [tMove + .35, 46], [tNormally - .3, 47], [tNormally + .3, 51], [tSecond + .7, 62], [tRecov - .1, 66], [tBehind + .05, 96], [L('s03e').t0, 100]];

  function page1(t, lt) {
    const sn = kf(t, SN1, lin);
    seqCam(t);
    notebook(t);
    const actors = ACTORS.map(a => a.name === 'C' && t > tFall ? { ...a, state: 'lagging' } : a);
    const g = lifelines(actors, 0, 100, { t: sn, y0: Y0, y1: Y1 });
    // the follower's copy, highlighted when "the follower still has it"
    const cB = cardPos(g, 1, 2, 14, 20, 'id 7'), cA = cardPos(g, 0, 1, 0, 6, 'id 7');
    const hlB = seg(t, tStill - .3, tStill + .2);
    if (hlB > 0) { boilSeed('hlB'); paint(ellPts(cB[0], cB[1] + 2, 72, 42, 20, 6), { fill: mixCol(PAL.cream, PAL.ochre, .5), fillOp: 110 * hlB, bleed: .4, tex: .3, border: 0, ink: null }); }
    // write 1: synchronous to B (the leader waits for the ack before telling the client), asynchronous to C
    arrow(g, 0, 1, 0, 6, { kind: 'write', card: 'id 7' });
    waitBar(g, 20, 29);
    arrow(g, 1, 2, 14, 20, { kind: 'write', card: 'id 7' });
    arrow(g, 1, 3, 14, 44, { kind: 'write', card: 'id 7' });
    arrow(g, 2, 1, 22, 28, { kind: 'ack' });
    arrow(g, 1, 0, 29, 35, { kind: 'ack' });
    // write 2: the same shape, but the asynchronous follower falls minutes behind
    arrow(g, 0, 1, 47, 51, { kind: 'write', card: 'id 8' });
    waitBar(g, 55, 60);
    arrow(g, 1, 2, 51, 55, { kind: 'write', card: 'id 8' });
    arrow(g, 1, 3, 51, 96, { kind: 'write', card: 'id 8' });
    arrow(g, 2, 1, 56, 59, { kind: 'ack' });
    arrow(g, 1, 0, 60, 62, { kind: 'ack' });
    // what synchronous buys: the write is on two machines when the client hears "committed"
    checkMark(cA[0] + 58, cA[1] - 6, 40, seg(t, tOn - .1, tOn + .25), { key: 'okA' });
    checkMark(cB[0] + 58, cB[1] - 6, 40, seg(t, tMachines - .1, tMachines + .25), { key: 'okB' });
    // "lose the leader": a what-if, greyed over A, gone before the page turns
    const lose = seg(t, tLose, tLose + .5) * (1 - seg(t, tCost - 1.0, tCost - .6));
    if (lose > 0) {
      const hb = HEAD(X.A); boilSeed('lose');
      paint(rrPts(hb.left[0] - 8, hb.top[1] - 36, hb.w + 16, hb.h + 44, 18, 1), { wash: mixCol(PAL.paper, _syGrey, .6), washOp: 190 * lose, ink: null });
      paint(rectPts(X.A - 14, Y0, 28, g.yNow - Y0), { wash: mixCol(PAL.paper, _syGrey, .6), washOp: 150 * lose, ink: null });
      crossMark(hb.cx, hb.cy, 104, lose, { sw: 4.5, key: 'loseX' });
    }
    // pointers: follower one, the wait; follower two, its arrow in flight; committed → on A → on B → still on B
    pointer(t, [[tFol1 - .25, [X.B, HEAD(X.B).top[1] - 6]], [tWaits - .25, [X.A - 16, g.y(21.5)], -1.3]], { tOut: tConfirm + .8, size: 130, key: 'p1' });
    pointer(t, [[tFol2 - .25, [X.C, HEAD(X.C).top[1] - 6]], [tSend2 - .2, [lerp(X.A, X.C, .62), g.y(14 + 30 * .62) - 6], -.7]], { tOut: tMove + 1.4, size: 130, key: 'p2' });
    pointer(t, [[tHears - .25, [X.J + 14, g.y(35) - 4], .9], [tOn - .3, [cA[0], cA[1] - 24]], [tMachines - .25, [cB[0], cB[1] - 24]], [tStill - .3, [cB[0], cB[1] - 24]]], { tOut: tHas + .9, size: 130, key: 'p3' });
    camEnd();
    label('SYNC', X.B, 80, { t, tIn: tSyncB, size: 64 });
    label('ASYNC', X.C, 80, { t, tIn: tAsyncC, size: 64 });
    wipeIn(lt);
    wipeOut(t, tCost);
  }

  // ---------- page 2: the cost. Follower one goes quiet; the next write blocks; the queue grows ----------
  const tFol1b = word('s03f', 'follower'), tStops = word('s03f', 'stops'), tResp = word('s03f', 'responding'), tWhat = word('s03f', 'what'), tNextW = word('s03f', 'write');
  const tBlocks = word('s03g', 'blocks'), tCant = word('s03g', "can't"), tOne = word('s03g', 'one'), tQuiet = word('s03g', 'quiet'), tWhole = word('s03g', 'whole'), tStops2 = word('s03g', 'stops');
  const SN2 = [[tCost + .3, 0], [tStops, 6], [tResp + .2, 8], [tWhat + .1, 10], [tNextW - .3, 16], [tNextW - .1, 17], [P1, 17], [tCant + .7, 42], [tOne, 50], [tQuiet + .7, 56], [tWhole + .3, 62], [tStops2 + .2, 68], [tH, 100]];

  function page2(t, lt) {
    const sn = kf(t, SN2, lin);
    seqCam(t);
    notebook(t);
    const g = lifelines(ACTORS, 0, 100, { t: sn, y0: Y0, y1: Y1 });
    // follower one stops responding: its lifeline goes grey and dashed, a '?' on the machine (crash or network?)
    const qk = seg(t, tStops, tStops + .6);
    if (qk > 0 && g.yNow > g.y(8) + 4) {
      const ya = g.y(8), yb = g.yNow; boilSeed('brail');
      paint(rectPts(X.B - 5, ya, 10, yb - ya + 6), { wash: PAL.paper, washOp: 255 * qk, ink: null });
      _syDashes([[X.B, ya], [X.B, yb]], 10, 9, 1.4, mixCol(_syGrey, PAL.paper, 1 - qk));
    }
    quiet(HEAD(X.B), qk, tStops, t);
    // the next write arrives at the leader and waits for an answer that never comes
    arrow(g, 0, 1, 10, 16, { kind: 'write', card: 'id 9' });
    waitBar(g, 16, 200);
    arrow(g, 1, 2, 17, 23, { kind: 'write', col: mixCol(PAL.rose, PAL.paper, .25) });
    // the whole database stops taking writes: more writes queue up at the leader, the client spins
    arrow(g, 0, 1, 50, 56, { kind: 'write', card: 'id 10' });
    arrow(g, 0, 1, 62, 68, { kind: 'write', card: 'id 11' });
    spinner(clientScreen[0] + 48, clientScreen[1] - 34, 15, t, seg(t, tCant, tCant + .4));
    pointer(t, [[tFol1b - .25, [X.B, HEAD(X.B).top[1] - 6]]], { tOut: tResp + .1, size: 130, key: 'p4' });
    // the duck: a question for the whole pause, a nod when the answer lands
    if (t >= P0) duck(1730, 820, 85, { pose: t < tBlocks + .1 ? 'think' : t < tBlocks + 1.6 ? 'aha' : 'idle', t0: t < tBlocks + .1 ? P0 : tBlocks + .1, flip: true, key: 'd' });
    camEnd();
    label('SYNC', X.B, 80, { t, size: 64 });
    label('ASYNC', X.C, 80, { t, size: 64 });
    wipeIn(lt);
    wipeOut(t, tH);
  }

  // ---------- the cluster: semi-synchronous, then fully asynchronous and its price ----------
  const NY = 400, NS = 270, AX = 560, BX = 960, CX = 1360, ROLE_Y = 640, CARD_Y = 745, FAN = [44, -12];
  const tEveryH = word('s03h', 'every'), tUsual = word('s03h', 'usual'), tOneH = word('s03h', 'one'), tRest = word('s03h', 'rest'), tAsyncH = word('s03h', 'asynchronous'), tQuietH = word('s03h', 'quiet'), tTakes = word('s03h', 'takes');
  const tI0 = L('s03i').t0, tConfirmed = word('s03i', 'confirmed'), tLives = word('s03i', 'lives'), tTwo = word('s03i', 'two'), tNodes = word('s03i', 'nodes'), tSemi = word('s03i', 'semisynchronous');
  const tFully = word('s03j', 'fully'), tAsyncJ = word('s03j', 'asynchronous'), tKeeps = word('s03j', 'keeps'), tWritesJ = word('s03j', 'writes'), tEveryJ = word('s03j', 'every');
  const tOneDisk = word('s03k', 'one'), tDies = word('s03k', 'dies'), tGone = word('s03k', 'gone'), tCommK = word('s03k', 'committed'), tNotD = word('s03k', 'not');
  // row cards under a node: [{ txt, t (lands), tick (time), ghost (time it dissolves), out (time it fades) }]
  function rows(x, cards, t) {
    let i = 0, top = null;
    for (const c of cards) {
      if (t < c.t || (c.out != null && t > c.out + .5)) continue;
      const cx = x - 20 + i * FAN[0], cy = CARD_Y + i++ * FAN[1], k = seg(t, c.t, c.t + .35), fresh = 1 - seg(t, c.t + .7, c.t + 1.6);
      const gh = c.ghost == null ? 0 : seg(t, c.ghost, c.ghost + .9), out = c.out == null ? 0 : seg(t, c.out, c.out + .5);
      const col = gh > 0 ? PAL.flame : fresh > 0 ? mixCol(PAL.cream, PAL.rose, fresh) : null;
      dataCard(cx, cy, c.txt, { k, col, size: 26, alpha: (1 - .6 * gh) * (1 - out), rot: (hash(i * 5 + x) - .5) * .04, key: 'row' + x + c.txt });
      if (c.tick != null) checkMark(cx + 62, cy - 10, 40, seg(t, c.tick, c.tick + .3) * (1 - out), { key: 'tick' + x + c.txt });
      top = [cx, cy];
    }
    return top;
  }

  function cluster(t, lt) {
    camBegin(960 + 4 * Math.sin(t * .3), 540 + 3 * Math.sin(t * .21), 1);
    notebook(t);
    const J = client(200, NY, 190, { name: 'J', key: 'J' }), M = client(1740, NY, 190, { kind: 'phone', name: 'M', key: 'M' });
    const lag = t > tEveryJ, bQuiet = seg(t, tQuietH - .3, tQuietH + .3) * (1 - seg(t, tFully, tFully + .5));
    const A = server(AX, NY, NS, { name: 'A', key: 'A', leader: true, state: t >= tDies ? 'down' : 'ok', tDown: tDies });
    const B = server(BX, NY, NS, { name: 'B', key: 'B', state: lag && bQuiet <= 0 ? 'lagging' : 'ok' });
    const C = server(CX, NY, NS, { name: 'C', key: 'C', state: lag ? 'lagging' : 'ok', hl: .8 * seg(t, tTakes + .4, tTakes + .7) * (1 - seg(t, tI0 + 1.2, tI0 + 2)) });
    quiet({ left: B.left, top: B.top, w: B.w, h: B.h, badge: B.badge }, bQuiet, tQuietH - .3, t);
    link(J.right, A.left, { gap: 6, key: 'ja' });
    link(A.right, B.left, { gap: 6, key: 'ab', style: lag ? 'slow' : 'solid' });
    link(B.right, C.left, { gap: 6, key: 'bc', style: lag ? 'slow' : 'solid' });
    link(C.right, M.left, { gap: 6, key: 'cm' });
    // the rows: semi-sync puts the write on A and C with ticks; fully async leaves confirmed writes on A alone
    const topA = rows(AX, [{ txt: 'id 12', t: tI0 + .7, tick: tTwo - .1, out: tFully }, { txt: 'id 13', t: tKeeps + .15, ghost: tGone - .9 }, { txt: 'id 14', t: tWritesJ + .35, ghost: tGone - .75 }], t);
    rows(CX, [{ txt: 'id 12', t: tConfirmed + .05, tick: tNodes - .1, out: tFully }], t);
    // messages: the semi-synchronous replay, then the leader taking writes without waiting
    packet(J.right, A.left, seg(t, tI0 + .05, tI0 + .7), { kind: 'write', label: 'id 12', s: 72, key: 'w12' });
    packet(A.right, C.left, seg(t, tI0 + .8, tConfirmed + .05), { kind: 'write', label: 'id 12', s: 72, arc: .3, key: 'w12c' });
    packet(C.left, A.right, seg(t, tConfirmed + .2, tConfirmed + .9), { kind: 'ack', s: 72, arc: .3, key: 'a12' });
    packet(A.left, J.right, seg(t, tLives + .15, tLives + .75), { kind: 'ack', s: 72, key: 'a12j' });
    packet(J.right, A.left, seg(t, tKeeps - .45, tKeeps + .15), { kind: 'write', label: 'id 13', s: 72, key: 'w13' });
    packet(A.left, J.right, seg(t, tKeeps + .3, tKeeps + .85), { kind: 'ack', s: 72, key: 'a13' });
    packet(M.left, A.right, seg(t, tWritesJ - .3, tWritesJ + .35), { kind: 'write', label: 'id 14', s: 72, arc: .26, key: 'w14' });
    packet(A.right, M.left, seg(t, tWritesJ + .5, tWritesJ + 1.1), { kind: 'ack', s: 72, arc: .26, key: 'a14' });
    // the clients' green checks: "committed", as far as they know
    const jOk = [J.top[0] + 70, J.top[1] - 30], mOk = [M.top[0] - 60, M.top[1] - 30];
    checkMark(jOk[0], jOk[1], 60, seg(t, tLives + .75, tLives + 1.05) * (1 - seg(t, tFully, tFully + .4)), { key: 'jok1' });
    checkMark(jOk[0], jOk[1], 60, seg(t, tKeeps + .85, tKeeps + 1.15), { key: 'jok2' });
    checkMark(mOk[0], mOk[1], 60, seg(t, tWritesJ + 1.1, tWritesJ + 1.4), { key: 'mok' });
    // the config card from the hook, beside the ghost
    dataCard(AX + 170, CARD_Y + 8, 'sync: off', { k: seg(t, tNotD + .6, tNotD + .95), size: 26, rot: .03, key: 'cfg' });
    pointer(t, [[tOneH - .25, [BX, B.top[1] - 14]]], { tOut: tRest - .4, size: 130, key: 'p5' });
    if (topA) pointer(t, [[tOneDisk - .3, [topA[0] + 10, topA[1] - 26]]], { tOut: tDies - .4, size: 130, key: 'p6' });
    pointer(t, [[tCommK - .25, [jOk[0] + 6, jOk[1] - 30]]], { tOut: tNotD - .3, size: 130, key: 'p7' });
    camEnd();
    // role tags under the followers: SYNC slides from B to C when B goes quiet; both read ASYNC for "fully asynchronous"
    label('SYNC', lerp(BX, CX, ease(seg(t, tTakes - .1, tTakes + .7))), ROLE_Y, { t, tIn: tEveryH, tOut: tFully + .1, size: 44 });
    label('SYNC', CX, ROLE_Y, { t, tIn: tEveryH + .15, tOut: tUsual - .2, size: 44 });
    label('ASYNC', CX, ROLE_Y, { t, tIn: tAsyncH, tOut: tTakes - .2, size: 44 });
    label('ASYNC', CX, ROLE_Y, { t, tIn: tAsyncJ, size: 44 });
    label('ASYNC', BX, ROLE_Y, { t, tIn: tAsyncJ + .15, size: 44 });
    label('SEMI-SYNC', 960, 100, { t, tIn: tSemi, tOut: tFully - .3, size: 70 });
    label('NOT DURABLE', 960, 100, { t, tIn: tNotD, size: 70 });
    wipeIn(lt);
    wipeOut(t, TB4);
  }

  shots([[S0, page1], [tCost, page2], [tH, cluster]]);

  // ---------- sound ----------
  sound('room_quiet', S0, { gain: -30, dur: TB4 - S0, fade: 1, loop: true });
  sound('msg_send', tWrite1 - .1, { gain: -16 });
  sound('msg_send', tSends - .05, { gain: -18 });
  sound('ack_click', tConfirm + .55, { gain: -18 });
  sound('ack_click', tSuccess, { gain: -16 });
  sound('msg_send', tNormally - .3, { gain: -18 });
  sound('msg_send', tWhat + .1, { gain: -16 });
  sound('duck_squeak', P0, { gain: -14 });
  sound('alarm_soft', tBlocks + .1, { gain: -22 });
  sound('msg_send', tI0 + .05, { gain: -18 });
  sound('ack_click', tLives + .75, { gain: -16 });
  sound('msg_send', tKeeps - .45, { gain: -18 });
  sound('node_down', tDies, { gain: -14 });
})();
