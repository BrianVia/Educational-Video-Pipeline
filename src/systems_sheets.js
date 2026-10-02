// systems_sheets.js: model sheets for the systems-diagram kit (src/systems.js), as standalone loops.
//   node render.mjs --ep=software-engineering/00 --loop=sysCluster --sheet=0.5,1,2,3 --cols=2 --w=960 --out=out/check/cluster.jpg
// Loops: sysParts (every piece side by side), sysCluster (a write replicates), sysFailover (leader dies, crown moves),
// sysSequence (replication lag as a sequence diagram).
(() => {
  const cap = (txt, x, y) => hand(txt, x, y, 22, mixCol(PAL.ink, PAL.paper, .3), { weight: 600 });

  // ---------- every piece ----------
  LOOPS.sysParts = t => {
    notebook(t, { zones: [{ x: 1180, y: 40, w: 700, h: 220, name: 'zone', col: PAL.sky }] });
    const k = frac(t / 2);
    // row 1: icons and links
    crown(120, 130, 90); cap('crown', 120, 190);
    clock(260, 110, 70, t); cap('clock', 260, 190);
    checkMark(400, 110, 70, k); cap('checkMark', 400, 190);
    crossMark(540, 110, 64, k); cap('crossMark', 540, 190);
    lagMeter(740, 110, 170, .5 + .5 * Math.sin(t * 1.5)); cap('lagMeter', 740, 190);
    lagMeter(980, 110, 170, 1); cap('lagMeter v=1', 980, 190);
    link([1240, 80], [1500, 80]); cap('link solid', 1370, 110);
    link([1240, 150], [1500, 150], { style: 'slow' }); cap('link slow', 1370, 185);
    link([1240, 220], [1500, 220], { style: 'broken' }); cap('link broken', 1370, 255);
    link([1580, 80], [1840, 220], { k: seg(frac(t / 4), 0, .35), label: 'draw-on' }); partition([1580, 80], [1840, 220], seg(frac(t / 4), .4, .65)); cap('partition k', 1710, 255);
    // row 2: cards and packets
    dataCard(150, 330, 'x = 3'); cap('dataCard', 150, 390);
    dataCard(330, 330, 'x = 3', { col: PAL.rose }); cap('col rose', 330, 390);
    dataCard(500, 330, 'v7', { k: frac(t / 1.5) }); cap('k pop-in', 500, 390);
    codeCard(800, 330, ['UPDATE users', '  SET seen = NOW()', '  WHERE id = 42;'], { hl: 1 }); cap('codeCard hl: 1', 800, 420);
    const kinds = [['write', { label: 'x = 3' }], ['read', { label: 'x?' }], ['reply', { label: 'x = 2' }], ['ack', {}], ['log', { n: 8, label: 'x = 3' }]];
    kinds.forEach(([kind, o], i) => { const x = 1130 + i * 170; packet([x - 50, 380], [x + 50, 300], frac(t / 2 + i * .13), { kind, key: 'p' + i, ...o }); cap(kind, x, 420); });
    // row 3: nodes
    const S = 170, Y = 590;
    server(150, Y, S, { name: 'ok', state: 'ok' });
    server(420, Y, S, { name: 'busy', state: 'busy' });
    server(690, Y, S, { name: 'down', state: 'down', tDown: 1 });
    server(960, Y, S, { name: 'lagging', state: 'lagging' });
    server(1230, Y, S, { name: 'recovering', state: 'recovering' });
    server(1500, Y, S, { name: 'leader', leader: true });
    server(1770, Y, S, { name: 'hl', hl: .5 + .5 * Math.sin(t * 2) });
    // row 4: clients, the duck, a log strip
    client(170, 870, 170, { name: 'ada' }); cap('client laptop', 170, 1020);
    client(380, 870, 150, { kind: 'phone', name: 'bo' }); cap('phone', 380, 1020);
    [['idle', {}], ['think', {}], ['aha', { t0: 1 }], ['oops', {}], ['idle', { flip: true }]].forEach(([pose, o], i) => { const x = 560 + i * 150; duck(x, 940, 80, { pose, key: 'd' + i, ...o }); cap(pose + (o.flip ? ' flip' : ''), x, 990); });
    logStrip(1560, 880, [{ n: 5, txt: 'x = 1' }, { n: 6, txt: 'y = 9' }, { n: 7, txt: 'x = 2' }, { n: 8, txt: 'x = 3', col: PAL.rose }], { max: 4, newK: seg(frac(t / 4), .2, .35), cursors: [{ at: 8, name: 'f1', col: PAL.teal }, { at: 6 + ease(seg(frac(t / 4), .5, .8)), name: 'f2', col: PAL.dusk }] });
    cap('logStrip newK, cursors', 1560, 1010);
  };
  LOOPS.sysParts.len = 4;

  // ---------- a write replicates: client → leader → log → followers → acks → the client's green check ----------
  LOOPS.sysCluster = t => {
    camBegin(960 + 6 * Math.sin(t * .4), 540 + 4 * Math.sin(t * .3), 1.02 + .02 * seg(t, 1, 5));
    notebook(t, { zones: [{ x: 620, y: 110, w: 560, h: 420, name: 'zone a', col: PAL.sky }, { x: 1270, y: 110, w: 540, h: 760, name: 'zone b', col: PAL.sap }] });
    const tW = .4, tArr = 1.3, tLog = 1.35, tRep = 1.9, tAck = 2.85, tReply = 3.6, tCheck = 4.35;
    const busy = t > tArr && t < tRep + .4;
    const C = client(300, 540, 190, { name: 'ada', key: 'ada', hl: seg(t, tCheck, tCheck + .3) * (1 - seg(t, 6, 6.6)) });
    const Ld = server(900, 330, 230, { name: 'leader', leader: true, key: 'leader', state: busy ? 'busy' : 'ok', hl: seg(t, tArr, tArr + .2) * (1 - seg(t, 2.4, 3)) });
    const F1 = server(1540, 300, 230, { name: 'follower 1', key: 'f1', hl: seg(t, 2.7, 2.9) * (1 - seg(t, 3.4, 3.9)) });
    const F2 = server(1540, 700, 230, { name: 'follower 2', key: 'f2', state: 'lagging' });
    link(C.right, Ld.left, { gap: 6, key: 'cl' });
    link(Ld.right, F1.left, { gap: 6, key: 'lf1' });
    link(Ld.port(.55), F2.port(.55 + Math.PI), { gap: 6, key: 'lf2', style: 'slow' });
    link(Ld.bottom, [900, 640], { gap: 6, key: 'llog', sw: 1, bow: 0, col: mixCol(PAL.dusk, PAL.paper, .3) });
    // the leader's log, with both followers' cursors
    const entries = [{ n: 5, txt: 'x = 1' }, { n: 6, txt: 'y = 9' }, { n: 7, txt: 'x = 2' }];
    if (t >= tLog) entries.push({ n: 8, txt: 'x = 3', col: t < 5 ? PAL.rose : null });
    logStrip(900, 700, entries, { max: 5, newK: t >= tLog ? seg(t, tLog, tLog + .45) : null, key: 'log',
      cursors: [{ at: 7 + ease(seg(t, 2.7, 3.0)), name: 'follower 1', col: PAL.teal }, { at: 5 + ease(seg(t, 3.9, 4.3)), name: 'follower 2', col: PAL.dusk }] });
    // messages: write in, log cards out (follower 2 is slow), acks back, the ack to the client, its green check
    packet(C.right, Ld.left, seg(t, tW, tArr), { kind: 'write', label: 'x = 3', key: 'w' });
    packet(Ld.right, F1.left, seg(t, tRep, tRep + .8), { kind: 'log', n: 8, label: 'x = 3', key: 'r1' });
    packet(Ld.port(.55), F2.port(.55 + Math.PI), seg(t, tRep + .15, tRep + 2.0), { kind: 'log', n: 8, label: 'x = 3', key: 'r2', side: -1 });
    packet(F1.left, Ld.right, seg(t, tAck, tAck + .7), { kind: 'ack', key: 'a1', side: -1 });
    packet(F2.port(.55 + Math.PI), Ld.port(.55), seg(t, 4.1, 4.8), { kind: 'ack', key: 'a2' });
    packet(Ld.left, C.right, seg(t, tReply, tCheck), { kind: 'ack', key: 'a3', side: -1 });
    checkMark(C.top[0] + 70, C.top[1] - 30, 70, seg(t, tCheck, tCheck + .35) * (1 - seg(t, 6.2, 6.6)), { key: 'ok' });
    // the duck turns up to ask what follower 2 will answer, then gets it
    if (t > 4.6) duck(330, 900, 90, { pose: t < 6.6 ? 'think' : 'aha', t0: t < 6.6 ? 4.6 : 6.6, key: 'd' });
    camEnd();
    label('REPLICATION', 960, 60, { t, tIn: .1, size: 64 });
  };
  LOOPS.sysCluster.len = 8;

  // ---------- failover: the leader dies, the crown moves to a follower, clients reconnect; a link partitions ----------
  LOOPS.sysFailover = t => {
    const tDown = 1.2, tFly = 2.2, tLand = 3.1, tRe = 3.7, tCrack = 4.8;
    camBegin(960 + 5 * Math.sin(t * .35), 540, 1.02);
    notebook(t);
    const fly = seg(t, tFly, tLand), landed = t >= tLand;
    const A = client(250, 300, 180, { name: 'ada', key: 'ada' }), B = client(250, 720, 160, { kind: 'phone', name: 'bo', key: 'bo' });
    const Ld = server(760, 330, 230, { name: 'leader', leader: 1 - ease(seg(t, tFly, tFly + .4)), crown: t < tFly, state: t >= tDown ? 'down' : 'ok', tDown, key: 'old' });
    const F1 = server(1420, 330, 230, { name: 'follower 1', leader: ease(seg(t, tLand - .2, tLand + .2)), crown: false, key: 'f1', hl: seg(t, tLand, tLand + .2) * (1 - seg(t, 4, 4.6)) });
    const F2 = server(1420, 730, 230, { name: 'follower 2', key: 'f2', state: t > tCrack + .9 ? 'lagging' : 'ok' });
    // old links fade once the leader is gone; new ones draw on to the new leader
    const old = 1 - .8 * ease(seg(t, tDown + .5, tDown + 1.2)), oc = mixCol(PAL.paper, mixCol(PAL.ink, PAL.paper, .3), old);
    link(A.right, Ld.left, { gap: 6, key: 'al', col: oc, style: t > tDown + .3 ? 'broken' : 'solid' });
    link(B.right, Ld.port(2.6), { gap: 6, key: 'bl', col: oc });
    link(A.port(-.1), F1.port(Math.PI + .2), { gap: 6, key: 'af', k: seg(t, tRe, tRe + .6), bow: -.06 });
    link(B.right, F1.port(Math.PI - .5), { gap: 6, key: 'bf', k: seg(t, tRe + .15, tRe + .75), bow: .06 });
    link(Ld.port(.6), F2.port(.6 + Math.PI), { gap: 6, key: 'l2', col: oc });
    link(F1.bottom, F2.top, { gap: 6, key: 'ff', style: t > tCrack + .5 ? 'broken' : 'solid' });
    if (t > tCrack && t <= tCrack + .5) partition(F1.bottom, F2.top, seg(t, tCrack, tCrack + .5), { key: 'bkff' });
    // the crown: lifts off the dead leader, flies on an arc, lands on follower 1 with a small bounce
    if (fly > 0 && !landed) { const [cx, cy] = arcPt(Ld.top, F1.top, 110, ease(fly)); crown(cx, cy - 4, 230 * .42 * (1 + .25 * Math.sin(fly * Math.PI)), { rot: .25 * Math.sin(fly * Math.PI), key: 'fly' }); }
    if (landed) { const b = spring(t, tLand, 6, 22); crown(F1.top[0], F1.top[1] - 2 - Math.abs(b) * 22, 230 * .42, { k: 1 + .12 * b, key: 'landed' }); }
    // clients: a '?' while they have no leader, a check when reconnected
    for (const [c, i] of [[A, 0], [B, 1]]) {
      if (t > tDown + .4 && t < tRe + .3 + i * .15) _syMark('?', c.top[0] + 70, c.top[1] - 20, 16, PAL.sky, seg(t, tDown + .4 + i * .1, tDown + .75 + i * .1), t - tDown - .4);
      checkMark(c.top[0] + 70, c.top[1] - 20, 56, seg(t, tRe + .6 + i * .15, tRe + .95 + i * .15) * (1 - seg(t, 6.5, 7)), { key: 'ck' + i });
    }
    camEnd();
    label('FAILOVER', 960, 60, { t, tIn: tLand + .3, size: 64 });
  };
  LOOPS.sysFailover.len = 8;

  // ---------- replication lag as a sequence diagram: a write, a late replication, a stale read ----------
  LOOPS.sysSequence = t => {
    camBegin(960, 540, 1.02);
    notebook(t, { grid: 60 });
    const g = lifelines([{ name: 'ada', x: 420, kind: 'client' }, { name: 'leader', x: 960, kind: 'leader' }, { name: 'follower', x: 1500 }], 0, 7, { t, y0: 330, y1: 840 });
    seqArrow(g, 0, 1, .5, 1.1, { kind: 'write', label: 'write', card: 'x = 3' });
    seqArrow(g, 1, 0, 1.3, 1.9, { kind: 'ack', label: 'ok' });
    seqArrow(g, 1, 2, 1.25, 4.6, { kind: 'log', label: 'replicate #8' });
    seqArrow(g, 0, 2, 2.4, 3.0, { kind: 'read', label: 'read x' });
    seqArrow(g, 2, 0, 3.2, 4.0, { kind: 'reply', label: 'reply', card: 'x = 2', cardCol: t > 4 ? PAL.flame : null });
    if (t > 4.05) { const k = seg(t, 4.05, 4.4); crossMark(g.x[0] - 190, g.y(4.0) - 26, 36 * backOut(k), k, { key: 'stale' }); hand('stale', g.x[0] - 190, g.y(4.0) + 16, 26 * backOut(k), PAL.flame); }
    if (t > 4.6) dataCard(g.x[2] + 80, g.y(4.6) + 6, 'x = 3', { col: PAL.rose, k: seg(t, 4.6, 4.9), key: 'applied' });
    if (t > 4.3) duck(1760, 900, 85, { pose: t < 6 ? 'think' : 'aha', t0: t < 6 ? 4.3 : 6, flip: true, key: 'd' });
    camEnd();
    label('REPLICATION LAG', 960, 60, { t, tIn: 3.2, size: 64 });
  };
  LOOPS.sysSequence.len = 8;
})();
