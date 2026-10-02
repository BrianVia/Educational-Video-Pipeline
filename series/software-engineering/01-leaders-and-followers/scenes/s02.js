// s02 One leader, many copies: three machines with the same data, the three reasons, the leader and its crown, the
// write path, the replication log with cursors, reads anywhere, "copies are not backups", and the question that splits
// the designs: does the leader wait?
(() => {
  const [S0] = S('s02'), TB3 = S('s03')[0];
  const NY = 330, NS = 270, AX = 560, BX = 960, CX = 1360, STK = 672, FAN = [18, -11];   // nodes; the fanned data stacks under them
  const LOG = { x: 760, y: 790, cw: 150, ch: 74, max: 6, size: 28 };                // the replication log under A and B
  const pencil = mixCol(PAL.ink, PAL.paper, .45);
  const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const qmark = (x, y, q, k, age) => _syMark('?', x, y, q, PAL.sky, k, age);

  // ---------- cue times ----------
  const tData = word('s02a', 'data'), tTalk = word('s02a', 'talk');
  const tNear = word('s02b', 'near'), tFail = word('s02b', 'failing'), tSurv = word('s02b', 'survives'), tShare = word('s02b', 'share');
  const tOnce = word('s02c', 'copy'), tHandling = word('s02c', 'handling');
  const tLeader = word('s02d', 'leader'), tPrimary = word('s02d', 'primary'), tSource = word('s02d', 'source');
  const tWrite = word('s02e', 'write'), tA4 = word('s02e', 'leader'), tDisk = word('s02e', 'disk'), tStream = word('s02e', 'streams'), tFollowers = word('s02e', 'followers');
  const tF0 = L('s02f').t0, tRepl = word('s02f', 'replication'), tEach = word('s02f', 'follower'), tEvery = word('s02f', 'every');
  const tReads = word('s02g', 'reads'), tWrites = word('s02g', 'writes'), tOnlyL = word('s02g', 'leader', 1);
  const tNot = word('s02h', 'not'), tRow = word('s02h', 'row'), tDelete = word('s02h', 'delete', 1), tRepl2 = word('s02h', 'replicates');
  const tNames = ['postgres', 'mysql', 'kafka', 'raftbased'].map(w => word('s02i', w)), tShape = word('s02i', 'shape'), tDoes = word('s02i', 'does');
  const tC = S0 + 19.2, tC1 = S0 + 19.8;                                             // small clients fold away as s02c starts

  // ---------- the data: entries 1..7 and when each lands on each node ----------
  const E = [{ n: 1, txt: 'ada' }, { n: 2, txt: 'bo' }, { n: 3, txt: 'cy' }, { n: 4, txt: 'jo' }, { n: 5, txt: 'kai' }, { n: 6, txt: 'max' }, { n: 7, txt: 'del 6' }];
  const tA6 = tOnlyL + .15;
  const ST = {   // n → { A: lands on the leader, B/C: [log packet leaves, lands] }
    4: { A: tA4, B: [tStream, tStream + .9], C: [tStream + .15, tStream + 1.2] },
    5: { A: tEvery, B: [tEvery + .35, tEvery + 1.1], C: [tEvery + .5, tEvery + 1.35] },
    6: { A: tA6, B: [tA6 + .3, tA6 + 1.0], C: [tA6 + .45, tA6 + 1.25] },
    7: { A: tDelete, B: [tRepl2, tRepl2 + .8], C: [tRepl2 + .15, tRepl2 + 1.05] },
  };
  const landT = (n, X) => n <= 3 ? tData + (n - 1) * .12 + { A: 0, B: .18, C: .36 }[X] : X === 'A' ? ST[n].A : ST[n][X][1];
  const STRIP_T = { 1: tF0 + .05, 2: tF0 + .3, 3: tF0 + .55, 4: tRepl, 5: ST[5].A + .05, 6: ST[6].A + .05, 7: tDelete };
  const curAt = (X, t) => 4 + [5, 6, 7].reduce((s, n) => s + ease(seg(t, ST[n][X][1], ST[n][X][1] + .3)), 0);

  // A node's rows: a stack of cards, newest on top. Entry 7 is the delete: it strikes card 6 instead of adding one.
  function stack(x, X, t, o = {}) {
    const struck = X === 'A' ? tRow : ST[7][X][1];
    let i = 0, strike = null;
    const shown = E.filter(e => e.n !== 7 && t >= landT(e.n, X));
    for (const e of shown) {
      const tl = landT(e.n, X);
      const cx = x - 45 + i * FAN[0], y = STK + i++ * FAN[1], k = seg(t, tl, tl + .35), fresh = e.n >= 4 ? 1 - seg(t, tl + .7, tl + 1.6) : 0;
      const sk = e.n === 6 ? seg(t, struck, struck + .55) : 0;
      const col = sk > 0 ? mixCol(PAL.flame, PAL.cream, 1 - sk) : fresh > 0 ? mixCol(PAL.cream, PAL.rose, fresh) : null;
      // only the top card is written on; the ones beneath show as card edges (same width, so the fan stays even)
      const txt = `${e.n} · ${e.txt}`, top = e === shown[shown.length - 1];
      dataCard(cx, y, top ? txt : ' '.repeat(txt.length), { k, col, size: 26, rot: (hash(e.n * 7 + x) - .5) * .04, alpha: o.alpha, key: 'stk' + X + e.n });
      if (sk > 0) strike = [cx, y, sk];
    }
    return { top: [x - 45 + (i - 1) * FAN[0], STK + (i - 1) * FAN[1]], strike };   // centre of the top card; a strike in progress
  }
  function strip(t) {
    const ents = []; let last = -1;
    for (const e of E) if (t >= STRIP_T[e.n]) { ents.push({ n: e.n, txt: e.txt, col: e.n >= 4 && t < STRIP_T[e.n] + 1.6 ? PAL.rose : null }); last = STRIP_T[e.n]; }
    if (!ents.length) return;
    const newK = t < last + .45 ? seg(t, last, last + .45) : null;
    const g = logStrip(LOG.x, LOG.y, ents, { max: LOG.max, cw: LOG.cw, ch: LOG.ch, size: LOG.size, newK, title: null, key: 'log' });
    hand('log', g.xl - 30, LOG.y + LOG.ch / 2 + 16, 26, pencil, { align: 'right' });
    // each follower's cursor sits above the strip, on the last entry it applied
    if (t >= tEach) for (const [X, col, off] of [['B', PAL.teal, -16], ['C', PAL.dusk, 16]]) {
      const cx = g.cxOf(ents[ents.length - 1].n - curAt(X, t)) + off, cy = LOG.y - LOG.ch / 2 - 12;
      boilSeed('cur ' + X); paint([[cx, cy], [cx - 9, cy - 15], [cx + 9, cy - 15]], { wash: col, ink: PAL.ink, sw: .7 });
      hand(X, cx, cy - 30, 24, col);
    }
  }
  // a small disk icon with a green tick: "writes to its own disk"
  function disk(x, y, k, t) {
    const sc = backOut(k); if (sc < .02) return;
    boilSeed('disk');
    push(); translate(x, y); scale(sc);
    paint(rrPts(-16, -14, 32, 30, 4, 1), { wash: mixCol(PAL.dusk, PAL.cream, .55), ink: PAL.ink, sw: 1 });
    paint(ellPts(0, -14, 16, 6, 14, .5), { wash: mixCol(PAL.dusk, PAL.cream, .35), ink: PAL.ink, sw: 1 });
    paint(ellPts(0, 16, 16, 6, 14, .5), { wash: mixCol(PAL.dusk, PAL.cream, .35), ink: PAL.ink, sw: 1 });
    pop();
    checkMark(x + 22, y - 20, 30 * sc, seg(t, tDisk + .25, tDisk + .55), { key: 'diskok' });
  }

  function cluster(t, lt) {
    const push_ = ease(seg(t, tDoes - .7, tDoes + 1.2));
    camBegin(lerp(960, 860, push_) + 4 * Math.sin(t * .3), lerp(540, 520, push_) + 3 * Math.sin(t * .21), lerp(1, 1.06, push_));
    // the three reasons: soft region washes behind each node and its nearby user
    const zk = ease(seg(t, tNear, tNear + .7)) * (1 - seg(t, tC, tC + .6));
    notebook(t, { zones: zk > .01 ? [{ x: 90, y: 60, w: 640, h: 470, name: '', col: PAL.sky, op: 40 * zk }, { x: 780, y: 60, w: 360, h: 470, name: '', col: PAL.sap, op: 34 * zk }, { x: 1190, y: 60, w: 650, h: 470, name: '', col: PAL.violet, op: 30 * zk }] : [] });

    // clients: Jo's laptop at the left edge, Max's phone at the right; three small users near the nodes for "latency"
    const J = client(200, NY, 190, { name: 'J', key: 'J' }), M = client(1740, NY, 190, { kind: 'phone', name: 'M', key: 'M' });
    const U = [AX, BX, CX].map((x, i) => {
      const k = backOut(seg(t, tNear + i * .12, tNear + .35 + i * .12)) * (1 - ease(seg(t, tC + i * .08, tC1 + i * .08)));
      return k > .02 ? client(x, 148, 130 * k, { initial: 'KPR'[i], key: 'u' + i }) : null;
    });

    // nodes: A gets the crown on "leader"; C fails and recovers during "a machine failing"
    const cState = t >= tFail && t < tSurv - .3 ? 'down' : t < tSurv + .8 && t >= tSurv - .3 ? 'recovering' : t > tWrites + .7 && t < tWrites + 1.1 ? 'busy' : 'ok';
    const leadK = ease(seg(t, tLeader - .1, tLeader + .3)), landed = t >= tLeader;
    const cShake = 7 * spring(t, tWrites + .75, 8, 40);
    const A = server(AX, NY, NS, { name: 'A', key: 'A', leader: leadK, crown: t > tLeader + .8, state: t >= tA4 && t < tStream + .4 ? 'busy' : 'ok', hl: seg(t, tA4, tA4 + .2) * (1 - seg(t, tDisk + .6, tDisk + 1.2)) });
    const B = server(BX, NY, NS, { name: 'B', key: 'B', hl: .5 * seg(t, ST[4].B[1], ST[4].B[1] + .2) * (1 - seg(t, ST[4].B[1] + .8, ST[4].B[1] + 1.4)) });
    const C = server(CX + cShake, NY, NS, { name: 'C', key: 'C', state: cState, tDown: tFail, hl: .5 * seg(t, ST[4].C[1], ST[4].C[1] + .2) * (1 - seg(t, ST[4].C[1] + .8, ST[4].C[1] + 1.4)) });
    // the crown flies in from above and lands on A with a bounce
    if (t > tLeader - .8 && t <= tLeader + .8) {
      const f = seg(t, tLeader - .8, tLeader);
      if (f < 1) { const [cx, cy] = arcPt([AX - 300, -60], A.top, 120, ease(f)); crown(cx, cy, NS * .42 * (1 + .2 * Math.sin(f * Math.PI)), { rot: -.3 * (1 - f), key: 'fly' }); }
      else { const b = spring(t, tLeader, 6, 22); crown(A.top[0], A.top[1] - 2 - Math.abs(b) * 22, NS * .42, { k: 1 + .12 * b, key: 'landed' }); }
    }
    // the network: a line between the machines, drawn on at "talk over a network"
    const netK = seg(t, tTalk, tTalk + 1.1);
    link(J.right, A.left, { gap: 6, k: netK, key: 'ja' });
    link(A.right, B.left, { gap: 6, k: seg(netK, .2, 1), key: 'ab' });
    link(B.right, C.left, { gap: 6, k: seg(netK, .4, 1), key: 'bc' });
    link(C.right, M.left, { gap: 6, k: seg(netK, .6, 1), key: 'cm' });
    // the same data under each machine
    const sA = stack(AX, 'A', t), sB = stack(BX, 'B', t), sC = stack(CX, 'C', t, { alpha: cState === 'down' ? .55 : 1 }), topA = sA.top, topB = sB.top, topC = sC.top;
    // the mistaken delete: a coral strike across the row, over its text (letters are composited first)
    const strikes = [sA, sB, sC].filter(s => s.strike);
    if (strikes.length) { flushLetters(); strikes.forEach(({ strike: [cx, y, sk] }, i) => { boilSeed('strike ' + i); const x1 = cx - 66 + 132 * easeOut(sk); inkLine([[cx - 66, y + 7], [(cx - 66 + x1) / 2, y + 1], [x1, y - 6]], 1.8, mixCol(PAL.rose, PAL.ink, .35), 'ink', 0); }); }
    // "data survives": green ticks over A's and B's stacks while C is down
    for (const [p, d] of [[topA, 0], [topB, .15]]) checkMark(p[0] + 110, p[1] - 30, 48, seg(t, tSurv - .35 + d, tSurv + d) * (1 - seg(t, tSurv + 1.3, tSurv + 1.7)), { key: 'surv' + d });
    // "copy it once": one pencil arc from A's data to B's and C's; "handling change": a coral card on A and the question
    const onceK = seg(t, tOnce, tOnce + .9) * (1 - seg(t, tHandling + .3, tHandling + .8));
    if (onceK > 0) {
      link([topA[0] + 70, topA[1] - 10], [topB[0] - 70, topB[1] - 10], { k: onceK, col: pencil, sw: 1.3, bow: -.18, gap: 10, key: 'once1' });
      link([topA[0] + 70, topA[1] - 22], [topC[0] - 70, topC[1] - 22], { k: seg(onceK, .15, 1), col: pencil, sw: 1.3, bow: -.3, gap: 10, key: 'once2' });
    }
    const qK = seg(t, tHandling - .1, tHandling + .3), qOut = seg(t, tLeader - 1.2, tLeader - .7);
    if (qK > 0 && qOut < 1) {
      const qx = topA[0] + FAN[0], qy = topA[1] + FAN[1];
      dataCard(qx, qy, '4 · jo', { k: qK, col: PAL.rose, size: 26, alpha: 1 - qOut, key: 'qcard' });
      qmark(760, 275, 24, seg(t, tHandling + .3, tHandling + .6) * (1 - qOut), t - tHandling - .3);
      qmark(1160, 275, 24, seg(t, tHandling + .45, tHandling + .75) * (1 - qOut), t - tHandling - .45);
      pointer(t, [[tHandling - .25, [qx + 40, qy - 24]]], { tOut: tHandling + 1.6, size: 140, from: .6, key: 'q' });
    }
    // the log strip and the disk tick
    strip(t);
    disk(topA[0] + 122, topA[1] - 4, seg(t, tDisk - .1, tDisk + .25) * (1 - seg(t, tStream + .8, tStream + 1.2)), t);

    // ---------- messages ----------
    // latency: each nearby user reads from its own node and gets a quick reply
    U.forEach((u, i) => {
      if (!u) return;
      const n = [A, B, C][i], d = i * .1, t0 = tNear + .45 + d;
      packet(u.bottom, n.top, seg(t, t0, t0 + .5), { kind: 'read', s: 48, key: 'lr' + i, side: i === 1 ? 1 : -1 });
      packet(n.top, u.bottom, seg(t, t0 + .75, t0 + 1.25), { kind: 'reply', s: 48, key: 'lp' + i, side: i === 1 ? -1 : 1 });
    });
    // the system stays up: Max reads from B while C is down
    packet(M.left, B.right, seg(t, tFail + .7, tFail + 1.5), { kind: 'read', s: 56, arc: .26, key: 'mb' });
    packet(B.right, M.left, seg(t, tFail + 1.7, tFail + 2.5), { kind: 'reply', s: 56, arc: .26, side: -1, key: 'bm' });
    // share the read load: a fan of reads from every user to every node
    [[J, A, 0, 0], [U[0], A, .18, 1], [U[1], B, .36, 0], [M, C, .5, 0], [U[2], C, .66, -1], [J, B, .84, 0], [U[0], B, 1.0, 1], [M, B, 1.16, 0], [U[2], B, 1.32, -1], [U[1], C, 1.5, 1]].forEach(([u, n, d, side], i) => {
      if (!u) return;
      const a = u === J ? J.right : u === M ? M.left : u.bottom, b = u === J || u === M ? (n === A ? A.left : n === C ? C.right : n.top) : n.top;
      packet(a, b, seg(t, tShare + d, tShare + d + .7), { kind: 'read', s: 46, arc: u === M || u === J ? .22 : .18, side: side || 1, key: 'share' + i });
    });
    // every write goes to the leader
    packet(J.right, A.left, seg(t, tWrite - .1, tA4), { kind: 'write', label: '4 · jo', s: 72, key: 'w4' });
    packet(J.right, A.left, seg(t, tEvery - .7, tEvery), { kind: 'write', label: '5 · kai', s: 72, key: 'w5' });
    // Max's write heads for C, is turned away, and reroutes to the leader over B
    const k6a = seg(t, tWrites, tWrites + .75), k6b = seg(t, tWrites + .75, tA6);
    if (k6a > 0 && k6a < 1) packet(M.left, C.right, k6a * .86, { kind: 'write', label: '6 · max', s: 72, key: 'w6' });
    if (k6b > 0) packet(arcPt(M.left, C.right, .14 * dist(M.left, C.right), ease(.86)), A.right, .12 + k6b * .88, { kind: 'write', label: '6 · max', s: 72, arc: .24, key: 'w6b' });
    // the leader streams each entry to the followers, in order
    for (const n of [4, 5, 6, 7]) {
      const e = E[n - 1], lbl = n === 7 ? 'del' : e.txt;
      packet(A.right, B.left, seg(t, ...ST[n].B), { kind: 'log', n, label: lbl, s: 72, key: 'lb' + n });
      packet(A.right, C.left, seg(t, ...ST[n].C), { kind: 'log', n, label: lbl, s: 72, arc: .3, key: 'lc' + n });
    }
    // reads can go anywhere: Jo reads from the leader, Max from a follower; replies come back
    packet(J.right, A.left, seg(t, tReads - .05, tReads + .6), { kind: 'read', key: 'rj' });
    packet(A.left, J.right, seg(t, tReads + .8, tReads + 1.45), { kind: 'reply', side: -1, key: 'pj' });
    packet(M.left, C.right, seg(t, tReads + .2, tReads + .85), { kind: 'read', key: 'rm' });
    packet(C.right, M.left, seg(t, tReads + 1.05, tReads + 1.7), { kind: 'reply', side: -1, key: 'pm' });
    // the question that splits them
    qmark(760, 270, 28, seg(t, tDoes, tDoes + .35), t - tDoes);
    camEnd();

    // ---------- labels (screen space, painted last) ----------
    label('LEADER', AX, 100, { t, tIn: tLeader, tOut: tRepl - .8, size: 70 });
    hand('primary', 720, 168, 34, pencil, { alpha: seg(t, tPrimary, tPrimary + .3) * (1 - seg(t, tWrite + .4, tWrite + .9)) });
    hand('source', 865, 168, 34, pencil, { alpha: seg(t, tSource, tSource + .3) * (1 - seg(t, tWrite + .4, tWrite + .9)) });
    label('FOLLOWER', 1160, 100, { t, tIn: tFollowers, tOut: tRepl - .6, size: 70 });
    label('REPLICATION LOG', 960, 100, { t, tIn: tRepl, tOut: tReads - .9, size: 70 });
    label('NOT A BACKUP', 960, 100, { t, tIn: tNot, tOut: tNames[0] - .5, size: 70 });
    ['Postgres', 'MySQL', 'Kafka', 'Raft'].forEach((n, i) => label(n, [470, 760, 1040, 1300][i], 100, { t, tIn: tNames[i], tOut: tShape + .5, size: 48, rot: (hash(i + 2) - .5) * .1 }));
    if (lt < .55) { flushLetters(); paperWipe(.5 + lt / 1.1); }
    if (t > TB3 - .55) { flushLetters(); paperWipe(seg(t, TB3 - .55, TB3 + .55)); }
  }

  shots([[S0, cluster]]);

  // ---------- sound ----------
  sound('room_quiet', S0, { gain: -30, dur: TB3 - S0, fade: 1, loop: true });
  sound('node_down', tFail, { gain: -16 });
  sound('crown_move', tLeader - .7, { gain: -14 });
  sound('msg_send', tWrite - .1, { gain: -16 });
  sound('log_append', tA4, { gain: -14 });
  sound('ack_click', tDisk + .25, { gain: -16 });
  sound('msg_send', tStream, { gain: -18 });
  sound('msg_send', tEvery - .7, { gain: -18 });
  sound('log_append', tEvery, { gain: -16 });
  sound('msg_send', tWrites, { gain: -16 });
  sound('log_append', tA6, { gain: -16 });
  sound('log_append', tDelete, { gain: -14 });
  sound('msg_send', tRepl2, { gain: -18 });
})();
