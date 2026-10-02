// s05 When the leader dies: failover in three steps, the fate of write 42, the reused ID, split brain, the timeout, the rule.
(() => {
  const [S0, S1] = S('s05');
  const NS = 250, NY = 330, AX = 460, BX = 1040, CX = 1620;          // nodes A B C in a row
  const JP = [125, 545], MP = [1830, 700], SY = 630, ASX = 560, BSX = 1200;                // clients at the edges, the log strips' row
  const LAB = [960, 70];
  const ROW = { 37: 'id 37 · cy', 38: 'id 38 · al', 39: 'id 39 · bo', 40: 'id 40 · al', 41: 'id 41 · ed', 42: 'id 42 · jo' };
  const A_LOG = [39, 40, 41, 42].map(n => ({ n, txt: ROW[n], col: n === 42 ? PAL.rose : null }));
  const B_LOG = [38, 39, 40, 41].map(n => ({ n, txt: ROW[n] }));
  const wipeIn = lt => { if (lt < .55) paperWipe(.5 + lt / 1.1); };
  const wipeOut = (t, tb, o) => { if (t > tb - .55) { flushLetters(); paperWipe(seg(t, tb - .55, tb + .55), o); } };
  const pencil = mixCol(PAL.ink, PAL.paper, .55);

  // Night: the notebook, then whatever lies flat on the paper (links), then a dusk wash dims it all with a lamp pool;
  // nodes and cards go on top, lamp-lit. Paint order in every shot: notebook → links → nightOver → everything else.
  function nightOver() {
    boilSeed('s05 night'); paint(rectPts(-260, -200, W + 520, H + 400), { wash: PAL.night, washOp: 70, ink: null });
    glow(960, 300, 1000, PAL.glowC, .32);
  }
  function clockCard() { dataCard(250, 90, '02:00', { col: PAL.dusk, key: 'clock' }); }
  const lk = (a, b, o = {}) => { const f = o.fade ?? 0; if (f >= .98 || (o.k ?? 1) <= 0) return; link(a, b, { gap: 6, ...o, col: mixCol(o.col ?? mixCol(PAL.ink, PAL.paper, .3), PAL.paper, f) }); };
  const node = (x, name, o) => server(x, NY, NS, { name, key: name, ...o });
  const jo = o => client(JP[0], JP[1], 160, { name: 'Jo', key: 'Jo', ...o }), max = o => client(MP[0], MP[1], 160, { kind: 'phone', name: 'Max', key: 'Max', ...o });
  // fixed anchors, so links can be painted under the night wash before the nodes
  const portAt = (cx, cy, hw, hh, a) => { const c = Math.cos(a), s = Math.sin(a), tx = Math.abs(c) < 1e-6 ? 1e9 : hw / Math.abs(c), ty = Math.abs(s) < 1e-6 ? 1e9 : hh / Math.abs(s), d = Math.min(tx, ty); return [cx + c * d, cy + s * d]; };
  const anchors = x => ({ x, top: [x, NY - NS * .39], right: [x + NS / 2, NY], left: [x - NS / 2, NY], p: a => portAt(x, NY, NS / 2, NS * .39, a) });
  const A = anchors(AX), B = anchors(BX), C = anchors(CX);
  const JOUT = portAt(JP[0], JP[1], 80, 51, -.35), MOUT = [MP[0] - 37, MP[1]];

  // A log strip with fixed slots: card `head` sits in the rightmost slot, older cards to its left, so cards can leave or arrive
  // without the rest shifting. cards = [{ n, txt, col, a, k, dx, dy }]. o.newK slides everything left as a new head arrives.
  function strip(x, y, head, cards, o = {}) {
    const cw = o.cw ?? 160, ch = o.ch ?? 70, gap = o.gap ?? 10, max = o.max ?? 4, pitch = cw + gap, span = max * pitch - gap;
    const xl = x - span / 2, xr = x + span / 2, shift = (1 - ease(o.newK ?? 1)) * pitch, slot = n => xr - cw / 2 - (head - n) * pitch + shift;
    const rail = mixCol(PAL.dusk, PAL.paper, .3), ry = y + ch / 2 + 16;
    boilSeed('s05 strip ' + (o.key ?? x));
    inkLine([[xl - 16, ry], [x, ry + 2], [xr + 22, ry]], 1, rail, 'inkfine', .2);
    paint([[xr + 22, ry - 7], [xr + 36, ry], [xr + 22, ry + 7]], { wash: rail, ink: null });
    if (o.title) hand(o.title, xl - 4, y - ch / 2 - 20, 24, mixCol(PAL.ink, PAL.paper, .45), { align: 'left' });
    for (const c of cards) {
      const cx = slot(c.n) + (c.dx ?? 0), a = (c.a ?? 1) * seg(cx, xl + cw / 2 - pitch, xl + cw / 2);
      if (a <= .01) continue;
      _syLogCard(cx, y + (c.dy ?? 0), c.n, c.txt, { cw, ch, size: o.size ?? 21, k: c.k, sc: c.sc, alpha: a, col: c.col, rot: (c.rot ?? 0) + (hash(c.n * 3.1) - .5) * .04 });
    }
    (o.cursors ?? []).forEach((c, i) => {
      const off = head - c.at > max - .5, cx = off ? xl - 10 : slot(c.at), cy = ry + 22 + i * 36, col = c.col ?? PAL.dusk;
      boilSeed('s05 cursor ' + c.name);
      paint([[cx, cy - 12], [cx - 9, cy + 3], [cx + 9, cy + 3]], { wash: col, ink: PAL.ink, sw: .7 });
      hand((off ? '… ' : '') + c.name, cx, cy + 18, 22, col);
    });
    return { xl, xr, y, pitch, slot, cw, ch, ry };
  }
  const CURS = (b = 41, c = 39) => [{ at: b, name: 'B', col: PAL.teal }, { at: c, name: 'C', col: PAL.dusk }];
  const aStrip = (cards, o = {}) => strip(ASX, SY, o.head ?? 42, cards, { title: 'log on A', key: 'A', ...o });
  const bStrip = (head, cards, o = {}) => strip(BSX, SY, head, cards, { title: 'log on B', key: 'B', max: 3, ...o });
  // a green tick in the top-right corner of a card at (x, y): "confirmed to the client"
  const tick = (x, y, k, key) => checkMark(x + 62, y - 34, 34, k, { key: 'tick' + key, sw: 3.2 });

  // the fallen crown: drops off A at t0, lands tipped over on the paper beside A
  const CROWN_REST = [250, 470];
  function fallenCrown(t, t0) {
    const k = seg(t, t0, t0 + .75); if (k <= 0) return;
    const e = easeIn(k), b = Math.max(0, spring(t, t0 + .75, 7, 26)) * 18;
    crown(lerp(A.top[0], CROWN_REST[0], ease(k)), lerp(A.top[1] - 2, CROWN_REST[1], e) - b, NS * .42, { rot: lerp(0, -1.15, ease(k)) + .15 * spring(t, t0 + .75, 6, 20), key: 'fallen' });
  }
  // the crown in flight from p0 to a node top, k 0..1, then settling with a bounce (t ≥ tLand)
  function crownFly(t, p0, top, k, tLand, rot0 = 0) {
    if (k < 1) { const [cx, cy] = arcPt(p0, top, 150, ease(k)); crown(cx, cy - 2, NS * .42, { rot: lerp(rot0, 0, Math.min(1, k * 1.6)) + .2 * Math.sin(k * Math.PI), key: 'fly' }); }
    else { const bb = spring(t, tLand, 6, 22); crown(top[0], top[1] - 2 - Math.abs(bb) * 22, NS * .42, { k: 1 + .12 * bb, key: 'landed' }); }
  }
  // a heartbeat pulse: a small dusk dot along a bowed path a→b (h px below the chord), k 0..1, fizzles at the end unanswered
  function pulse(a, b, h, k, key) {
    if (k <= 0 || k >= 1) return;
    const [x, y] = arcPt(a, b, h, ease(k)), s = 7 * (1 - seg(k, .82, 1)) * backOut(seg(k, 0, .15));
    boilSeed('pulse ' + key);
    paint(ellPts(x, y, s, s, 10, .4), { wash: PAL.dusk, ink: null });
    if (k > .25 && k < .5) for (let i = 0; i < 2; i++) { const r = s * (1.9 + i * .9); paint(ellPts(x, y, r, r, 12, .6), { ink: mixCol(PAL.dusk, PAL.paper, .5 + .2 * i), sw: .6 }); }
  }
  // the timeout counter: a small clock and a dusk card with the seconds, counting toward 30
  function timer(t, n, k, x = 700, y = 150) {
    if (k <= 0) return;
    clock(x - 80, y, 60 * backOut(k), t, { key: 'timer', speed: .5 });
    dataCard(x + 10, y, `${String(n).padStart(2, ' ')} s`, { col: PAL.dusk, k, key: 'timer' });
  }
  // the ghost crown: a greyed, smaller crown for "it may still think it's in charge"; rub = 0..1 erases it
  function ghostCrown(x, y, k, rub) {
    if (k <= 0 || rub >= 1) return;
    crown(x, y, NS * .36, { k: k * (1 - ease(rub)), grey: .72, key: 'ghost' });
    if (rub > 0 && rub < 1) { boilSeed('rub'); for (let i = 0; i < 4; i++) inkLine([[x - 40 + i * 20, y - 46 + 10 * Math.sin(rub * 30 + i)], [x - 20 + i * 20, y - 2 - 8 * Math.sin(rub * 30 + i)]], 7 * Math.sin(rub * Math.PI), PAL.cream, 'dry', .2); }
  }
  // A's disk: a small drive beside the node, "one disk"; x = 0..1 inks a flame X over it
  function disk(x, y, k, hl, xk) {
    if (k <= 0) return;
    boilSeed('disk');
    if (hl > .01) paint(ellPts(x, y, 70, 46, 18, 4), { fill: mixCol(PAL.cream, PAL.ochre, .5), fillOp: 90 * hl, bleed: .4, tex: .3, border: 0, ink: null });
    push(); translate(x, y); scale(backOut(k));
    paint(rrPts(-40, -20, 80, 40, 7, 1), { wash: mixCol(PAL.snow, PAL.dusk, .25), ink: PAL.ink, sw: 1.1 });
    paint(rrPts(-32, -8, 64, 16, 6, .6), { wash: mixCol(PAL.dusk, PAL.ink, .3), ink: PAL.ink, sw: .6 });
    paint(ellPts(28, 12, 3.5, 3.5, 8), { wash: PAL.sap, ink: null });
    pop();
    crossMark(x, y, 70, xk, { sw: 4, key: 'diskx' });
  }

  // ---------- s05a–e: the leader is gone; failover in three steps ----------
  const tGone = word('s05a', 'gone') - .12, tFly = word('s05d', 'old'), tLand = word('s05d', 'log') + .3;
  const tWrites = word('s05e', 'writes'), tRet = word('s05e', 'returns'), tStep = word('s05e', 'step'), tJoinB = tStep + .7;
  const tPuzzle = L('s05f').t0 - .2;
  // links after the failover (shared by the next shots): clients and C point at B, A hangs off B as a follower
  function newLinks(t, o = {}) {
    lk(JOUT, B.p(2.5), { key: 'jb', bow: .06, k: o.jb ?? 1 });
    lk(MOUT, B.p(.6), { key: 'mb', bow: -.04, k: o.mb ?? 1 });
    lk(C.left, B.right, { key: 'cb', bow: .03, k: o.cb ?? 1 });
    lk(A.right, B.left, { key: 'ab', bow: -.03, k: o.ab ?? 1 });
  }
  function failover(t, lt, dur) {
    const tOne = word('s05c', 'one'), tDead = word('s05c', 'declared'), tCount = word('s05c', 'so'), tDeadInk = word('s05c', 'dead', 1), tNothing = word('s05c', 'nothing');
    const tVote = word('s05d', 'vote'), tFol = word('s05d', 'follower'), tMost = word('s05d', 'most');
    camBegin(960 + 5 * Math.sin(t * .3), 540 + 3 * Math.sin(t * .22), 1.0);
    notebook(t, { vignette: false });
    // links: to the old leader until "writes go to the new leader", then to B
    const oldF = ease(seg(t, tWrites, tWrites + .7)), oldF2 = ease(seg(t, tWrites + .9, tWrites + 1.5)), nk = i => seg(t, tWrites + .1 + i * .2, tWrites + .7 + i * .2);
    lk(JOUT, A.p(2.4), { key: 'ja', fade: oldF, bow: 0 });
    lk(MOUT, A.p(.6), { key: 'ma', fade: oldF, bow: -.04 });
    lk(C.p(2.5), A.p(.5), { key: 'ca', fade: oldF2, bow: -.2 });
    lk(B.left, A.right, { key: 'ba', fade: oldF2, bow: .03 });
    newLinks(t, { jb: nk(0), mb: nk(1), cb: seg(t, tWrites + 1.3, tWrites + 1.9), ab: seg(t, tJoinB, tJoinB + .6) });
    nightOver();
    clockCard();
    // the margin to-do list for "promoted, repointed, switched over": three pencil sketches, gone by "One"
    { const fade = 1 - seg(t, tOne - .6, tOne - .1), sk = (t0, y, f) => { const k = backOut(seg(t, t0, t0 + .35)) * fade; if (k > .02) { boilSeed('sketch ' + y); push(); translate(90, y); scale(k); f(); pop(); } };
      sk(word('s05b', 'promoted'), 300, () => crown(0, 16, 60, { grey: .85, key: 'sk1' }));
      sk(word('s05b', 'repointed'), 400, () => { inkLine([[-36, 18], [-4, -10], [30, -14]], 1.4, pencil, 'inkfine', .4); paint([[30, -14], [14, -22], [20, -4]], { wash: pencil, ink: null }); });
      sk(word('s05b', 'switched'), 500, () => { paint(ellPts(-30, 0, 9, 9, 10), { ink: pencil, sw: 1.2 }); paint(ellPts(30, 0, 9, 9, 10), { ink: pencil, sw: 1.2 }); inkLine([[-18, -2], [0, -12], [18, -2]], 1.4, pencil, 'inkfine', .4); paint([[18, -2], [8, -12], [6, 2]], { wash: pencil, ink: null }); }); }
    // nodes
    const ghostK = seg(t, tRet + .1, tRet + .5), rub = seg(t, tStep, tStep + .5);
    const aState = t < tGone ? 'ok' : t < tRet ? 'down' : 'recovering';
    node(AX, 'A', { leader: 1 - ease(seg(t, tGone, tGone + .5)), crown: false, state: aState, tDown: tGone, t });
    const bLead = ease(seg(t, tLand - .2, tLand + .2));
    const b = node(BX, 'B', { leader: bLead, crown: false, t, state: t > tWrites + 1.3 && t < tWrites + 1.9 ? 'busy' : 'ok', hl: seg(t, tLand, tLand + .2) * (1 - seg(t, tLand + 1.2, tLand + 1.8)) });
    node(CX, 'C', { state: 'lagging', t });
    jo(); max();
    dataCard(235, 250, 'sync: off', { size: 20, key: 'cfg', rot: .03 });
    // the leader's log, B and C's cursors
    const sa = aStrip(A_LOG, { cursors: CURS() });
    // the crown: on A, falls at "gone", rests on the paper, lifts and flies to B on "the most of the old leader's log"
    if (t < tGone) crown(A.top[0], A.top[1] - 2, NS * .42, { key: 'crownA' });
    else if (t < tFly) fallenCrown(t, tGone);
    else crownFly(t, CROWN_REST, b.top, seg(t, tFly, tLand), tLand, -1.15);
    // step one: heartbeats B→A and C→A go unanswered; "crash or slow network?"; the timer counts to 30; the X is inked firmly
    if (t > tOne && t < tDead) for (let i = 0; i < 12; i++) { const t0 = tOne + .2 + i * .9; pulse(B.left, A.right, -40, seg(t, t0, t0 + .7), 'b' + i); pulse(C.p(2.5), A.p(.5), -182, seg(t, t0 + .3, t0 + 1.4), 'c' + i); }
    { const q = seg(t, tNothing, tNothing + .3) * (1 - seg(t, tCount, tCount + .3)); if (q > 0) _syMark('?', 750, 270, 15, PAL.sky, q, t - tNothing); }
    { const k = seg(t, tCount, tCount + .35) * (1 - seg(t, L('s05d').t0, L('s05d').t0 + .4)), n = Math.min(30, Math.floor(lerp(18, 30.99, seg(t, tCount, tDead)))); timer(t, n, k); }
    if (t > tDeadInk) crossMark(AX, NY, NS * .7, seg(t, tDeadInk, tDeadInk + .45) * (1 - seg(t, tRet, tRet + .4)), { sw: 7, key: 'inked' });
    // step two: vote cards go up; the pointer compares the cursors (C at 39, B at 41)
    for (const [x, i] of [[BX, 0], [CX, 1]]) { const k = backOut(seg(t, tVote + i * .15, tVote + .35 + i * .15)) * (1 - seg(t, tLand - .3, tLand)); if (k > .02) dataCard(x + 80, NY - 160 - 20 * k, 'vote: B', { size: 20, k, key: 'vote' + i, rot: -.06 + i * .1 }); }
    pointer(t, [[tFol, [sa.slot(39), sa.ry + 22 + 36 + 34], Math.PI + .25], [tMost, [sa.slot(41), sa.ry + 22 + 34], Math.PI + .25]], { tOut: tLand - .15, key: 's05d', glide: .35 });
    // step three: a write goes to the new leader; the old one returns with a ghost crown, is rubbed out, joins as a follower
    packet(JOUT, B.p(2.5), seg(t, tWrites + .5, tWrites + 1.3), { kind: 'write', key: 'w1', arc: .08 });
    ghostCrown(AX, A.top[1] - 2, ghostK, rub);
    camEnd();
    label('FAILOVER', LAB[0], LAB[1], { t, tIn: word('s05b', 'failover'), tOut: tOne + 1.2, size: 64 });
    label('TIMEOUT', LAB[0], LAB[1], { t, tIn: word('s05c', 'timeout'), tOut: L('s05d').t0 + .3, size: 64 });
    wipeIn(lt);
  }

  // ---------- s05f–h: the puzzle. Write 42 lived on A only; B is promoted at 41; 42 is dropped ----------
  const [Q0, Q1] = P('s05q');
  const tDrop = word('s05g', 'dropped'), tNever = word('s05g', 'never'), tTaking = word('s05g', 'writes'), tDisc = word('s05g', 'discarded'), tRejoin = word('s05g', 'rejoins');
  const tLost = word('s05h', 'lost'), tOneDisk = word('s05h', 'one'), tDiskDied = word('s05h', 'died');
  const GHOST = [920, 520], CFG = [235, 250];
  const tReuse = L('s05i').t0;
  function puzzle(t, lt, dur) {
    const tAsync = word('s05f', 'asynchronous'), tConf = word('s05f', 'confirmed'), t42 = word('s05f', 'fortytwo'), tBest = word('s05f', 'best'), t41 = word('s05f', 'fortyone'), tProm = word('s05f', 'promoted'), t42q = word('s05f', 'fortytwo', 1);
    const cam = kf(t, [[tPuzzle, [960, 540, 1]], [tPuzzle + 1.6, [820, 560, 1.12]]]);
    camBegin(cam[0] + 4 * Math.sin(t * .3), cam[1] + 3 * Math.sin(t * .22), cam[2]);
    notebook(t, { vignette: false });
    newLinks(t);
    nightOver();
    clockCard();
    const joined = seg(t, tRejoin + .8, tRejoin + 1.2);
    node(AX, 'A', { state: joined >= 1 ? 'ok' : 'recovering', t, hl: seg(t, tDiskDied, tDiskDied + .3) * (1 - seg(t, tDiskDied + 1.2, tDiskDied + 1.8)) });
    const b = node(BX, 'B', { leader: true, t, state: t > tTaking - .1 && t < tTaking + .6 ? 'busy' : 'ok', hl: seg(t, tProm, tProm + .25) * (1 - seg(t, Q0 - .3, Q0)) });
    node(CX, 'C', { state: 'lagging', t });
    jo(); max();
    dataCard(CFG[0], CFG[1], 'sync: off', { size: 20, key: 'cfg', rot: .03, col: t > tAsync && t < tAsync + 1.5 ? PAL.rose : null });
    // A's log: 42 (confirmed, coral, a green tick) until "dropped", when it slides off the strip and fades to a ghost
    const dropK = seg(t, tDrop, tDrop + .9), copyK = seg(t, tRejoin + .1, tRejoin + .9);
    const aCards = A_LOG.filter(c => c.n !== 42);
    if (copyK >= 1) aCards.push({ n: 42, txt: 'id 42 · max', col: PAL.rose, k: seg(t, tRejoin + .9, tRejoin + 1.3) });
    const sa = aStrip(aCards, { cursors: CURS() });
    if (dropK < 1) {
      const e = ease(dropK), x = lerp(sa.slot(42), GHOST[0], e), y = lerp(SY, GHOST[1], e);
      _syLogCard(x, y, 42, ROW[42], { cw: 160, ch: 70, size: 21, col: dropK > 0 ? PAL.flame : PAL.rose, alpha: 1 - .55 * e, rot: -.25 * e });
      tick(sa.slot(42), SY, seg(t, tConf, tConf + .4) * (1 - dropK), '42');
    } else {
      // the ghost of the lost row: brightens on "the lost row", fades out on "the old forty-two is gone"
      const gone = seg(t, word('s05i', 'gone') - .2, word('s05i', 'gone') + .5), pulseK = seg(t, tLost, tLost + .3) * (1 - seg(t, tLost + 1.5, tLost + 2.2));
      dataCard(GHOST[0], GHOST[1], ROW[42], { col: PAL.flame, alpha: (.45 + .3 * pulseK) * (1 - gone), rot: -.25, key: 'ghost', sc: 1 + .06 * pulseK, size: 24 });
    }
    // B's log builds on "the best follower has up to forty-one"; a conflicting 42 lands on "taking writes"
    let sb = null;
    if (t > tBest) {
      const bCards = [], t0 = tBest + .1;
      for (const [i, n] of [38, 39, 40, 41].entries()) if (t > t0 + i * .22) bCards.push({ n, txt: ROW[n], k: seg(t, t0 + i * .22, t0 + i * .22 + .4) });
      const new42 = t > tTaking + .5;
      if (new42) bCards.push({ n: 42, txt: 'id 42 · max', col: PAL.rose, k: seg(t, tTaking + .5, tTaking + .9) });
      sb = bStrip(new42 ? 42 : 41, bCards, { newK: new42 ? seg(t, tTaking + .5, tTaking + .95) : null });
      packet(MOUT, B.p(.6), seg(t, tTaking - .3, tTaking + .5), { kind: 'write', label: 'id 42 · max', key: 'w42', side: 1 });
      // "discarded when it rejoins": B's 42 is copied to A's log
      if (copyK > 0 && copyK < 1) packet([sb.slot(42), SY], [sa.slot(42), SY], copyK, { kind: 'log', n: 42, label: 'id 42 · max', cardCol: PAL.rose, key: 'copy', s: 84, side: -1 });
    }
    // "one disk, and that disk died": A's drive, highlighted, then an X
    disk(650, 245, seg(t, tOneDisk - .2, tOneDisk + .2), seg(t, tOneDisk, tOneDisk + .3) * (1 - seg(t, tDiskDied + 1.6, tDiskDied + 2.2)), seg(t, tDiskDied, tDiskDied + .4));
    // the pointer follows the recap: the config card, write 42, B's 41, the crown, then "what happens to forty-two?"
    const bTop41 = [sb ? sb.slot(41) : 0, SY - 42];
    pointer(t, [[tAsync, [CFG[0] + 30, CFG[1] - 26], -.4], [t42, [sa.slot(42), SY - 42], -.4], [t41, bTop41, .45], [tProm, [b.top[0] + 36, b.top[1] - 60], .5], [t42q, [sa.slot(42), SY - 42], -.4]], { tOut: Q0 - .25, key: 's05f', glide: .4 });
    pointer(t, [[tNever, bTop41, .45]], { tOut: tNever + 1.2, key: 'never', glide: .3 });
    pointer(t, [[tLost, [GHOST[0] - 10, GHOST[1] - 38], -.4], [tOneDisk, [650, 245 - 26], -.5]], { tOut: tDiskDied + 1.4, key: 's05h', glide: .4 });
    // the duck asks; it winces when the answer comes
    if (t > Q0 + .1 && t < tLost + 3.1) duck(1520, 860 + 260 * easeIn(seg(t, tLost + 2.5, tLost + 3.1)), 85, { pose: t < tDrop + .3 ? 'think' : 'oops', t0: t < tDrop + .3 ? Q0 + .1 : tDrop + .3, flip: true, key: 'duck' });
    camEnd();
  }

  // ---------- s05i–j: the counter reissues 42; a cache outside the database still remembers the old 42 ----------
  const tCounter = word('s05i', 'counter'), tStopped = word('s05i', 'stopped'), tNext = word('s05i', 'next'), tIns = word('s05i', 'insert'), t42again = word('s05i', 'fortytwo'), tFine = word('s05i', 'fine'), tGone2 = word('s05i', 'gone');
  const tOutside = word('s05j', 'outside'), tRemem = word('s05j', 'remembered'), t2012 = word('s05j', '2012'), tIDs = word('s05j', 'ids'), tRedis = word('s05j', 'redis'), tDisagree = word('s05j', 'disagreed'), tSaw = word('s05j', 'saw'), tOutside2 = word('s05j', 'outside', 1);
  const CACHE = [1620, 790], tSplit = L('s05k').t0 - .3;
  const A_AFTER = [39, 40, 41].map(n => ({ n, txt: ROW[n] })).concat([{ n: 42, txt: 'id 42 · max' }]);
  const B_AFTER = [40, 41].map(n => ({ n, txt: ROW[n] })).concat([{ n: 42, txt: 'id 42 · max' }]);
  // a small cylinder (a Redis-like store, no logo) with "cache" lettered above it
  function cache(x, y, k) {
    if (k <= 0) return;
    boilSeed('cache');
    const e = backOut(k), w = 64 * e, h = 90 * e, ry = 16 * e, col = mixCol(PAL.cream, PAL.violet, .18);
    const body = [[x - w, y - h / 2], [x + w, y - h / 2]]; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI; body.push([x + Math.cos(a) * w, y + h / 2 + Math.sin(a) * ry]); }
    paint(body.map(([px, py]) => [px + 5, py + 6]), { wash: PAL.ink, washOp: 50, ink: null });
    paint(body, { wash: col, ink: PAL.ink, sw: 1.1, curv: .1 });
    paint(ellPts(x, y - h / 2, w, ry, 18, 1), { wash: mixCol(col, PAL.cream, .4), ink: PAL.ink, sw: 1.1 });
    hand('cache', x, y - h / 2 - 34, 26 * e, mixCol(PAL.ink, PAL.paper, .3));
  }
  function reuse(t, lt, dur) {
    const cam = kf(t, [[tReuse, [820, 560, 1.12]], [tReuse + 1.4, [1000, 560, 1.0]]]);
    camBegin(cam[0] + 4 * Math.sin(t * .3), cam[1] + 3 * Math.sin(t * .22), cam[2]);
    notebook(t, { vignette: false });
    newLinks(t);
    nightOver();
    clockCard();
    const wIn = seg(t, tIns, tIns + .9);
    node(AX, 'A', { t });
    node(BX, 'B', { leader: true, t, state: wIn >= 1 && t < tIns + 1.5 ? 'busy' : 'ok', hl: seg(t, tFine, tFine + .3) * (1 - seg(t, tFine + 1.4, tFine + 2)) });
    node(CX, 'C', { state: 'lagging', t });
    jo();
    const m = max();
    dataCard(235, 250, 'sync: off', { size: 20, key: 'cfg', rot: .03 });
    aStrip(A_AFTER, { cursors: CURS() });
    const pulseK = Math.sin(seg(t, t42again, t42again + .6) * Math.PI);
    const sb = bStrip(42, B_AFTER.map(c => c.n === 42 ? { ...c, col: PAL.rose, sc: 1 + .1 * pulseK } : c));
    // the ghost of the lost row fades out on "the old forty-two is gone"
    { const gone = seg(t, tGone2 - .2, tGone2 + .5); if (gone < 1) dataCard(GHOST[0], GHOST[1], ROW[42], { col: PAL.flame, alpha: .45 * (1 - gone), rot: -.25, key: 'ghost', size: 24 }); }
    // the counter card: "stopped at forty-one", then "next id: 42"
    { const flip = t >= tNext, k = flip ? seg(t, tNext, tNext + .35) : seg(t, tCounter, tCounter + .35); if (k > 0) dataCard(1250, 175, flip ? 'next id: 42' : 'last id: 41', { col: flip ? PAL.rose : null, k, key: 'counter' + (flip ? 1 : 0), rot: -.03 }); }
    // Max's insert flies to B; B's 42 pulses when it "gets ID forty-two again"
    packet(MOUT, B.p(.6), wIn, { kind: 'write', label: 'id 42 · max', key: 'wmax', side: 1 });
    // outside the database: the cache still maps 42 to jo
    cache(CACHE[0], CACHE[1], seg(t, tOutside - .1, tOutside + .4));
    { const ck = seg(t, tRemem, tRemem + .35); if (ck > 0) dataCard(CACHE[0], CACHE[1] + 8, '42 → jo', { k: ck, key: 'cachecard', size: 24, col: t > tDisagree ? PAL.flame : null }); }
    { const k = seg(t, t2012, t2012 + .4); if (k > 0) hand('2012', 92, 740, 30 * backOut(k), pencil, { rot: -.08 }); }
    // the two stores disagree: a crack between B's 42 and the cache card; Max's phone gets jo's row back
    partition([sb.slot(42), SY + 40], [CACHE[0], CACHE[1] - 60], seg(t, tDisagree, tDisagree + .6), { key: 'disagree', len: 120 });
    packet([CACHE[0], CACHE[1] - 70], m.top, seg(t, tSaw - .2, tSaw + .6), { kind: 'reply', label: 'jo', cardCol: PAL.flame, key: 'stale', side: -1 });
    { const k = seg(t, tSaw + .6, tSaw + .9); if (k > 0) dataCard(m.screen[0], m.screen[1] - 10, 'jo', { k, col: PAL.flame, key: 'onphone', size: 26 }); }
    pointer(t, [[tStopped, [1250, 175 - 26], .4], [t42again, [sb.slot(42), SY - 42], .4]], { tOut: t42again + 1.4, key: 's05i', glide: .4 });
    pointer(t, [[tIDs, [sb.slot(42), SY - 42], .4], [tRedis, [CACHE[0] + 10, CACHE[1] - 32], .4]], { tOut: tDisagree + 1.2, key: 's05j', glide: .4 });
    pointer(t, [[tOutside2, [CACHE[0] + 10, CACHE[1] - 32], .4]], { tOut: tOutside2 + 1.8, key: 'out2' });
    camEnd();
    wipeOut(t, tSplit, { dir: -1 });
  }

  // ---------- s05k: split brain. Two crowns, two diverging logs, a breaker that trips both ----------
  const tBoth = word('s05k', 'both'), tSplitW = word('s05k', 'split'), tBoth2 = word('s05k', 'both', 1), tRecon = word('s05k', 'reconciles'), tSafety = word('s05k', 'safety'), tShuts = word('s05k', 'shuts'), tBoth3 = word('s05k', 'both', 2);
  const tTimeout = L('s05l').t0 - .3, BRK = [750, 190];
  function breaker(x, y, k, trip) {
    if (k <= 0) return;
    boilSeed('breaker');
    push(); translate(x, y); scale(1.3 * backOut(k));
    paint(rrPts(-41, -24, 92, 60, 8, 1), { wash: PAL.ink, washOp: 50, ink: null });
    paint(rrPts(-46, -30, 92, 60, 8, 1.2), { wash: mixCol(PAL.snow, PAL.dusk, .3), ink: PAL.ink, sw: 1.2 });
    paint(rrPts(-34, -18, 68, 36, 5, .8), { wash: mixCol(PAL.dusk, PAL.ink, .4), ink: PAL.ink, sw: .7 });
    const a = lerp(-.9, .9, ease(trip)), lx = Math.sin(a) * 26, ly = -Math.cos(a) * 26;
    inkLine([[0, 0], [lx, ly]], 5, mixCol(PAL.snow, PAL.dusk, .1), 'ink', 0);
    paint(ellPts(lx, ly, 7, 7, 10), { wash: trip > .5 ? PAL.flame : PAL.sap, ink: PAL.ink, sw: .8 });
    paint(ellPts(0, 0, 4, 4, 8), { wash: PAL.ink, ink: null });
    pop();
  }
  // a jagged flame line from a to b, drawn on by k, with a spark at the tip
  function zap(a, b, k, key) {
    if (k <= 0) return;
    boilSeed('zap ' + key);
    const dx = b[0] - a[0], dy = b[1] - a[1], Ln = Math.hypot(dx, dy) || 1, n = 7, P = [];
    for (let i = 0; i <= n; i++) { const u = i / n, side = i === 0 || i === n ? 0 : (i % 2 ? 1 : -1) * (6 + 10 * hash(i + key.length)); P.push([a[0] + dx * u - dy / Ln * side, a[1] + dy * u + dx / Ln * side]); }
    const Q = _syPartial(P, easeOut(k)); if (Q.length > 1) inkLine(Q, 2.4, PAL.flame, 'ink', 0);
    if (k < 1) paint(starPts(Q[Q.length - 1][0], Q[Q.length - 1][1], 10, .4, 4), { wash: PAL.flame, ink: null });
  }
  function split(t, lt, dur) {
    camBegin(960 + 5 * Math.sin(t * .3), 540 + 3 * Math.sin(t * .22), 1.0);
    notebook(t, { vignette: false });
    const aLead = ease(seg(t, tBoth, tBoth + .5));
    newLinks(t);
    lk(JOUT, A.p(2.4), { key: 'ja2', bow: 0, k: seg(t, tBoth + .3, tBoth + .9) });   // in the fault, Jo's client still reaches A
    nightOver(); clockCard();
    const aDown = tShuts + .3, bDown = tBoth3 - .05;
    node(AX, 'A', { leader: aLead, crown: aLead, t, state: t > aDown ? 'down' : 'ok', tDown: aDown });
    node(BX, 'B', { leader: true, t, state: t > bDown ? 'down' : 'ok', tDown: bDown });
    node(CX, 'C', { state: 'lagging', t });
    jo(); max();
    dataCard(235, 250, 'sync: off', { size: 20, key: 'cfg', rot: .03 });
    // both take writes: the logs diverge at 43
    const wA = seg(t, tBoth2 + .1, tBoth2 + .9), wB = seg(t, tBoth2 + .3, tBoth2 + 1.1);
    packet(JOUT, A.p(2.4), wA, { kind: 'write', key: 'wa' });
    packet(MOUT, B.p(.6), wB, { kind: 'write', key: 'wb' });
    const a43 = wA >= 1, b43 = wB >= 1;
    const aCards = A_AFTER.slice(); if (a43) aCards.push({ n: 43, txt: 'id 43 · jo', col: PAL.rose, k: seg(t, tBoth2 + .9, tBoth2 + 1.3) });
    const sa = aStrip(aCards, { head: a43 ? 43 : 42, newK: a43 ? seg(t, tBoth2 + .9, tBoth2 + 1.35) : null });
    const bCards = B_AFTER.slice(); if (b43) bCards.push({ n: 43, txt: 'id 43 · max', col: PAL.rose, k: seg(t, tBoth2 + 1.1, tBoth2 + 1.5) });
    const sb = bStrip(b43 ? 43 : 42, bCards, { newK: b43 ? seg(t, tBoth2 + 1.1, tBoth2 + 1.55) : null });
    // nothing reconciles them: a flame X in the gap between the two logs
    { const k = seg(t, tRecon, tRecon + .4); if (k > 0) crossMark((sa.xr + sb.xl) / 2, SY, 44 * backOut(k), k, { sw: 3.5, key: 'norecon' }); }
    // the safety catch: a breaker that trips A, then, carelessly, B too
    breaker(BRK[0], BRK[1], seg(t, tSafety, tSafety + .35), seg(t, tShuts, tShuts + .3));
    zap([BRK[0] - 30, BRK[1] + 30], [AX + 60, NY - 80], seg(t, tShuts + .1, tShuts + .5), 'a');
    zap([BRK[0] + 30, BRK[1] + 30], [BX - 60, NY - 80], seg(t, tBoth3 - .35, tBoth3 + .05), 'b');
    camEnd();
    label('SPLIT BRAIN', LAB[0], LAB[1], { t, tIn: tSplitW, tOut: tSafety - .2, size: 64 });
    wipeIn(lt);
    wipeOut(t, tTimeout);
  }

  // ---------- s05l–m: the timeout has no right value; the one rule; seconds versus days ----------
  const tTO = word('s05l', 'timeout'), tValue = word('s05l', 'value'), tLong = word('s05l', 'long'), tFailure = word('s05l', 'failure'), tShort = word('s05l', 'short'), tSpike = word('s05l', 'spike'), tTrig = word('s05l', 'triggers'), tFail2 = word('s05l', 'failover'), tStrug = word('s05l', 'struggling');
  const tNoFix = word('s05m', 'no'), tMostF = word('s05m', 'most'), tSec = word('s05m', 'seconds'), tDays = word('s05m', 'days');
  const DIAL = [1400, 800];
  // the timeout slider: "short" at the left, "long" at the right, the knob at v 0..1 with its value lettered above it
  function dial(x, y, k, v, val) {
    if (k <= 0) return;
    boilSeed('dial');
    const w = 440, h = 110, sc = backOut(k), xl = -w / 2 + 76, xr = w / 2 - 76, ry = 16, kx = lerp(xl, xr, v);
    push(); translate(x, y); scale(sc);
    paint(rrPts(-w / 2 + 5, -h / 2 + 6, w, h, 10, 1), { wash: PAL.ink, washOp: 50, ink: null });
    paint(rrPts(-w / 2, -h / 2, w, h, 10, 1.2), { wash: PAL.cream, ink: PAL.ink, sw: 1.1 });
    inkLine([[xl, ry], [xr, ry]], 3, mixCol(PAL.dusk, PAL.paper, .2), 'ink', 0);
    for (const u of [0, .25, .5, .75, 1]) inkLine([[lerp(xl, xr, u), ry + 7], [lerp(xl, xr, u), ry + 15]], 1, PAL.dusk, 'inkfine', 0);
    paint(ellPts(kx, ry, 13, 13, 14, .5), { wash: mixCol(PAL.dusk, PAL.flame, Math.abs(v - .5) * 1.4), ink: PAL.ink, sw: 1 });
    pop();
    hand('short', x + (-w / 2 + 40) * sc, y + ry * sc, 22 * sc, PAL.dusk);
    hand('long', x + (w / 2 - 40) * sc, y + ry * sc, 22 * sc, PAL.dusk);
    mono(val, x + kx * sc, y + (ry - 32) * sc, 22 * sc, PAL.ink);
  }
  // how far behind the promoted follower was: a rail with "seconds" a step from the head and "days" far down it
  function lossScale(x, y, k, kSec, kDays) {
    if (k <= 0) return;
    boilSeed('loss');
    const xr = x + 280, xl = x - 280, e = ease(k), n = 14;
    for (let i = 0; i < n * e; i++) { const u0 = i / n, u1 = Math.min(e, (i + 1) / n); inkLine([[lerp(xr, xl, u0), y], [lerp(xr, xl, u1), y]], 2.2, mixCol(PAL.dusk, PAL.flame, u0 * u0), 'ink', 0); }
    paint([[xr + 2, y - 7], [xr + 16, y], [xr + 2, y + 7]], { wash: PAL.dusk, ink: null });
    for (let i = 0; i <= 14 * e; i++) inkLine([[xr - i * 40, y - 6], [xr - i * 40, y + 6]], .8, PAL.dusk, 'inkfine', 0);
    const flag = (fx, col, txt, q) => { const p = backOut(q); if (p < .02) return; paint([[fx, y + 8], [fx - 11 * p, y + 24 * p], [fx + 11 * p, y + 24 * p]], { wash: col, ink: PAL.ink, sw: .8 }); hand(txt, fx, y + 44 * p, 26 * p, col); };
    flag(xr - 40, PAL.sap, 'seconds', kSec);
    flag(xl + 40, PAL.flame, 'days', kDays);
  }
  function timeout(t, lt, dur) {
    camBegin(960 + 5 * Math.sin(t * .3), 540 + 3 * Math.sin(t * .22), 1.0);
    notebook(t, { vignette: false });
    const flyK = seg(t, tFail2, tFail2 + .8), tLand2 = tFail2 + .8, landed = t >= tLand2;
    lk(JOUT, A.p(2.4), { key: 'ja', bow: 0 });
    lk(MOUT, A.p(.6), { key: 'ma', bow: -.04 });
    lk(C.p(2.5), A.p(.5), { key: 'ca', bow: -.2 });
    lk(B.left, A.right, { key: 'ba', bow: .03 });
    nightOver(); clockCard();
    const longTake = t > tFailure - .2 && t < tShort, downA = tFailure - .2;
    const spike = seg(t, tSpike - .4, tSpike + .2) * (1 - seg(t, tNoFix, tNoFix + .8));
    const a = node(AX, 'A', { leader: 1 - ease(seg(t, tFail2, tFail2 + .4)), crown: t < tFail2, state: longTake ? 'down' : spike > .3 ? 'busy' : 'ok', tDown: downA, t });
    const b = node(BX, 'B', { leader: ease(seg(t, tLand2 - .2, tLand2 + .2)), crown: false, t, hl: seg(t, tMostF - .3, tMostF) * (1 - seg(t, tMostF + 1.6, tMostF + 2.2)) });
    node(CX, 'C', { state: 'lagging', t });
    const q = longTake ? seg(t, downA + .5, downA + .9) : 1 - seg(t, tShort, tShort + .3);
    const J = jo(), M = max();
    if (q > 0 && t > downA + .5) { _syMark('?', J.top[0] + 70, J.top[1] - 30, 16, PAL.sky, q, t - downA - .5); _syMark('?', M.top[0] - 60, M.top[1] - 20, 16, PAL.sky, q, t - downA - .6); }
    dataCard(235, 250, 'sync: off', { size: 20, key: 'cfg', rot: .03 });
    const sa = aStrip(A_LOG, { cursors: CURS() });
    if (flyK > 0) crownFly(t, a.top, b.top, flyK, tLand2);
    // the dial: wobbles on "no right value", slides long, then short; folds away on "no clean fix"
    const v = kf(t, [[tLong, .5], [tLong + .5, 1], [tShort, 1], [tShort + .5, .05]]), wobble = .13 * Math.sin((t - tValue) * 7) * seg(t, tValue, tValue + .3) * (1 - seg(t, tLong - .3, tLong));
    dial(DIAL[0], DIAL[1], seg(t, tTO - .1, tTO + .35) * (1 - seg(t, tNoFix, tNoFix + .4)), v + wobble, v > .75 ? '5 min' : v > .25 ? '30 s' : '2 s');
    // short: a load spike on A, the X inked anyway, the crown jumps, and the whole cluster's meters rise
    if (spike > 0) lagMeter(640, 200, 130, spike * (.4 + .55 * Math.max(0, Math.sin(t * 3))));
    if (t > tTrig) crossMark(AX, NY, NS * .7, seg(t, tTrig, tTrig + .4) * (1 - seg(t, tNoFix, tNoFix + .6)), { sw: 7, key: 'needless' });
    { const s = seg(t, tStrug - 1, tStrug + .3) * (1 - seg(t, tNoFix, tNoFix + .8)); if (s > 0) { lagMeter(1220, 200, 130, s * .75); lagMeter(1800, 200, 130, s * .6); } }
    // the rule: the follower whose cursor is at the head; seconds versus days
    pointer(t, [[tMostF - .25, [sa.slot(41), sa.ry + 22 + 34], Math.PI + .25]], { tOut: tSec - .4, key: 'rule' });
    lossScale(DIAL[0], DIAL[1] - 20, seg(t, tSec - .5, tSec + .3), seg(t, tSec, tSec + .35), seg(t, tDays, tDays + .35));
    camEnd();
    wipeIn(lt);
    wipeOut(t, S1);
  }

  shots([[S0, failover], [tPuzzle, puzzle], [tReuse, reuse], [tSplit, split], [tTimeout, timeout]]);

  // ---------- sound ----------
  sound('room_quiet', S0, { gain: -26, loop: true, dur: S1 - S0, fade: 1 });
  sound('node_down', tGone, { gain: -12 });
  sound('timer_tick', word('s05c', 'so'), { gain: -22, loop: true, dur: word('s05c', 'declared') - word('s05c', 'so'), fade: .3 });
  sound('alarm_soft', word('s05c', 'declared') - .1, { gain: -16 });
  sound('crown_move', tFly, { gain: -16 });
  sound('msg_send', tWrites + .5, { gain: -18 });
  sound('eraser_rub', tStep, { gain: -18 });
  sound('ack_click', word('s05f', 'confirmed'), { gain: -18 });
  sound('log_append', word('s05f', 'best') + .1, { gain: -20 });
  sound('duck_squeak', Q0 + .15, { gain: -16 });
  sound('card_crumple', tDrop, { gain: -14 });
  sound('msg_send', tTaking - .3, { gain: -18 });
  sound('log_append', tTaking + .55, { gain: -18 });
  sound('log_append', tRejoin + .95, { gain: -20 });
  sound('crack', tDiskDied, { gain: -18 });
  sound('msg_send', tIns, { gain: -18 });
  sound('crack', tDisagree, { gain: -14 });
  sound('msg_send', tSaw - .2, { gain: -20 });
  sound('crown_move', tBoth, { gain: -18 });
  sound('msg_send', tBoth2 + .1, { gain: -18 });
  sound('msg_send', tBoth2 + .3, { gain: -20 });
  sound('log_append', tBoth2 + .95, { gain: -18 });
  sound('log_append', tBoth2 + 1.15, { gain: -18 });
  sound('breaker_trip', tShuts, { gain: -12 });
  sound('node_down', tShuts + .3, { gain: -14 });
  sound('breaker_trip', tBoth3 - .3, { gain: -12 });
  sound('node_down', tBoth3, { gain: -14 });
  sound('node_down', tFailure - .2, { gain: -16 });
  sound('alarm_soft', tTrig, { gain: -18 });
  sound('crown_move', tFail2, { gain: -16 });
})();
