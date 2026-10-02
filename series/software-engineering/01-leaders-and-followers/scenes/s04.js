// s04 Joining late, catching up: a new follower is a consistent snapshot plus a log position; a returning follower
// sends its own position and catches up; the two catches (catch-up load, and the leader must keep the backlog).
(() => {
  const [S0, S1] = S('s04');
  const [Q0, Q1] = P('s04q');
  // layout: client J · A (leader) · B · C in a row; the leader's log strip under A; followers stream from its arrow end
  const NY = 330, NS = 250, JX = 180, AX = 500, BX = 1010, CX = 1520, LX = 790, LY = 720, CW = 140, CH = 76, SRC = [1284, 776];
  const pencil = mixCol(PAL.ink, PAL.paper, .5);
  const ROW = n => ['ins', 'upd', 'set', 'del', 'ins'][n % 5] + ' ' + (n * 7 % 89 + 10);
  const FILES = ['users', 'orders', 'index'];

  // ---- cue times
  const tNew = word('s04a', 'one'), tQ = word('s04a', 'how');
  const tCopy = word('s04b', 'copying'), tNever = word('s04b', 'never');
  const tInstead = L('s04c').t0, tConsist = word('s04c', 'consistent'), tSnap = word('s04c', 'snapshot'), tShip = word('s04c', 'ship'), tNode = word('s04c', 'node');
  const tStamp = word('s04d', 'exact'), tPosLabel = word('s04d', 'position'), tRepl = word('s04d', 'replication'), tLSN = word('s04d', 'log', 1), tBin = word('s04d', 'binlog');
  const tConn = word('s04e', 'connects'), tAsk = word('s04e', 'asks'), tAfter = word('s04e', 'after'), tCaught = word('s04e', 'caught');
  const tAway = L('s04f').t0, tLost = word('s04f', 'lost'), tHours = word('s04f', 'three'), tBack = word('s04f', "what's");
  const tIts = L('s04g').t0, tKeeps = word('s04g', 'keeps'), tLast = word('s04g', 'last'), tAsks2 = word('s04g', 'asks');
  const tHeavy = word('s04h', 'heavy'), tLeader = word('s04h', 'leader'), tFollower = word('s04h', 'follower'), tOnce = word('s04h', 'once');
  const tBacklog = word('s04i', 'backlog'), tConfirms = word('s04i', 'confirms'), tDeletes = word('s04i', 'deletes'), tEarly = word('s04i', 'delete');
  const tReturn = word('s04i', 'returning'), tRecover = word('s04i', 'recover'), tRebuilt = word('s04i', 'rebuilt');

  // ---- the write schedule: [n, when it lands on A]; a few are torn off the strip in s04i
  const WR = [[117, 250.8], [118, 252.9], [119, tInstead + .45], [120, 264.3], [121, 265.1], [122, L('s04d').t1 - .3]];
  for (let i = 0; i < 18; i++) WR.push([123 + i, tLost + .2 + i * .112]);
  WR.push([141, tEarly + .4], [142, tEarly + .75]);
  const DEL = { 135: tDeletes, 136: tDeletes + .15, 137: tDeletes + .3, 138: tEarly + .93, 139: tEarly + 1.03, 140: tEarly + 1.13, 141: tEarly + 1.23 };
  const TICK = { 135: tConfirms, 136: tConfirms + .17, 137: tConfirms + .34 };
  const headAt = t => { let h = 116; for (const [n, ta] of WR) if (t >= ta) h = n; return h; };
  const ENV = WR.filter(([n]) => n < 123 || n > 140 || (n - 123) % 3 === 0);   // envelopes J → A (every third one in the flurry)
  // the catch-up stream to B: [n, send time]; a hop takes HOP
  const HOP = .8, CATCH = []; for (let i = 0; i < 18; i++) CATCH.push([123 + i, i < 8 ? tAsks2 + 1.15 + i * .5 : tHeavy - .95 + (i - 8) * .42]);
  const tCaughtB = CATCH[17][1] + HOP + .3;
  // the first copy (s04b): file i leaves A at tC[i], lands on C .9 s later; the jumble is struck out and fades
  const tC = [tCopy + .75, tCopy + 2.75, tCopy + 4.75], tJumbleOut = tInstead - 1.1;
  // the duck
  const tDuckIn = Q0 - .5, tAha = tIts + .2, tDuckOut = tKeeps - .1;

  // ---- small helpers
  const wipeIn = t => { if (t < S0 + .55) paperWipe(.5 + (t - S0) / 1.1); };
  const wipeOut = t => { if (t > S1 - .55) { flushLetters(); paperWipe(seg(t, S1 - .55, S1 + .55)); } };
  const partial = (P, k) => { const m = clamp(k) * (P.length - 1), i = Math.floor(m), Q = P.slice(0, i + 1); if (i < P.length - 1) Q.push([lerp(P[i][0], P[i + 1][0], m - i), lerp(P[i][1], P[i + 1][1], m - i)]); return Q; };
  // a light switched off: a grey dot over the node's status light
  const lightOff = (N, k) => { if (k > .01) { boilSeed('off ' + N.light[0]); paint(ellPts(N.light[0], N.light[1], NS * .05, NS * .05, 12, .4), { wash: mixCol('#B5B1AC', PAL.sap, 1 - k), ink: PAL.ink, sw: .6 }); } };
  // a node gone dull (no power): a grey wash over the box
  const dull = (x, k) => { if (k > .01) { boilSeed('dull ' + x); paint(rrPts(x - NS / 2, NY - NS * .39, NS, NS * .78, NS * .09, 1), { wash: '#B5B1AC', washOp: 120 * k, ink: null }); } };
  // the thick snapshot card, with its position stamp (kStamp 0..1)
  function snapCard(x, y, k, o = {}) {
    const a = o.alpha ?? 1; if (k <= .01 || a <= .02) return;
    const sc = backOut(k), w = 176, h = 62, rot = o.rot ?? -.03;
    boilSeed('snap ' + (o.key ?? ''));
    push(); translate(x, y); rotate(rot); scale(sc);
    paint(rrPts(-w / 2 + 6, -h / 2 + 7, w, h, 7, 1), { wash: PAL.ink, washOp: 55 * a, ink: null });
    for (const d of [8, 4, 0]) paint(rrPts(-w / 2 + d, -h / 2 - d, w, h, 7, 1.2), { wash: mixCol(PAL.cream, PAL.ochre, .12), washOp: 255 * a, ink: mixCol(PAL.ink, PAL.paper, 1 - a), sw: 1 });
    pop();
    mono('snapshot', x, y + 2 * sc, 24 * sc, PAL.ink, { rot, alpha: a });
    const ks = o.stamp ?? 0;
    if (ks > .01) {
      const ss = backOut(ks), sx = x + 62 * sc, sy = y - 30 * sc, sr = rot - .16, sw = 104, sh = 34;
      push(); translate(sx, sy); rotate(sr); scale(ss * sc);
      paint(rrPts(-sw / 2, -sh / 2, sw, sh, 5, 1), { wash: PAL.cream, washOp: 200 * a, ink: PAL.rose, sw: 1.8 });
      pop();
      mono(o.pos ?? 'pos 119', sx, sy + 1, 22 * ss * sc, PAL.rose, { rot: sr, alpha: a });
    }
  }
  // three file cards under a node: `users @n` …; o.alpha, o.k pop-in (staggered), o.col tint
  function files(x, y, n, o = {}) {
    if ((o.alpha ?? 1) <= .02) return;
    FILES.forEach((f, i) => {
      const k = o.k == null ? 1 : seg(o.k, i * .22, i * .22 + .56); if (k <= 0) return;
      dataCard(x + (i - 1) * 4, y + i * 36, `${f} @${n}`, { size: 20, k, alpha: o.alpha, col: o.col, rot: -.02 + .012 * (i - 1), key: 'file' + f + x });
    });
  }
  // a small disk (cylinder) icon
  function disk(x, y, s, a = 1) {
    boilSeed('disk ' + x); const c = mixCol(PAL.snow, PAL.dusk, .25), ink = mixCol(PAL.ink, PAL.paper, 1 - a);
    paint([[x - s / 2, y - s * .3], [x + s / 2, y - s * .3], [x + s / 2, y + s * .3], [x - s / 2, y + s * .3]], { wash: c, washOp: 255 * a, ink, sw: 1 });
    paint(ellPts(x, y + s * .3, s / 2, s * .16, 16), { wash: mixCol(c, PAL.ink, .15), washOp: 255 * a, ink, sw: 1 });
    paint(ellPts(x, y - s * .3, s / 2, s * .16, 16), { wash: mixCol(c, PAL.cream, .4), washOp: 255 * a, ink, sw: 1 });
  }

  // ---- the frame
  function main(t, lt) {
    const head = headAt(t);
    const cam = kf(t, [[S0, [960, 540, 1]], [tStamp - 1.8, [960, 540, 1]], [tStamp - .3, [980, 580, 1.08]], [L('s04d').t1, [980, 580, 1.08]], [L('s04e').t0 + .5, [960, 540, 1]],
      [tBack - .6, [960, 540, 1]], [tBack + .9, [880, 490, 1.07]], [L('s04g').t1, [880, 490, 1.07]], [L('s04h').t0 + .8, [960, 540, 1]]]);
    camBegin(cam[0] + 6 * Math.sin(t * .37), cam[1] + 4 * Math.sin(t * .29), cam[2]);
    notebook(t);

    // ---------- state of the nodes ----------
    const cIn = seg(t, tNew, tNew + .6), cLit = t >= tCaught;                       // C materialises, then its light comes on when caught up
    const bOff = seg(t, tLost, tLost + .4) * (1 - seg(t, tBack, tBack + .5)) + seg(t, tEarly, tEarly + .35) * (1 - seg(t, tReturn, tReturn + .5));
    const bBroken = (t >= tLost && t < tBack + .1) || (t >= tEarly && t < tReturn + .1);
    const cCursor = t >= tConn;

    // ---------- links from the log's arrow end to the followers ----------
    const Bp = [BX + 78, NY + 97], Cp = [CX - 87, NY + 97];
    const healB = t >= tBack + .1 && t < tBack + .7 ? seg(t, tBack + .1, tBack + .7) : t >= tReturn + .1 && t < tReturn + .7 ? seg(t, tReturn + .1, tReturn + .7) : 1;
    link(SRC, Bp, { gap: 8, key: 'sB', bow: -.05, style: bBroken ? 'broken' : 'solid', k: healB });
    if ((t > tLost && t < tLost + .5) || (t > tEarly && t < tEarly + .5)) partition(SRC, Bp, seg(t, t > tEarly ? tEarly : tLost, (t > tEarly ? tEarly : tLost) + .5), { key: 'pB' });
    if (t >= tConn) link(SRC, Cp, { gap: 8, key: 'sC', bow: .05, k: seg(t, tConn, tConn + .7) });
    link([JX + 65, NY], [AX - NS / 2, NY], { gap: 6, key: 'jA', bow: 0 });

    // ---------- the leader's log strip ----------
    const E = [], ticks = [];
    for (let n = 111; n <= 116; n++) E.push({ n, txt: ROW(n) });
    let lastArr = null;
    for (const [n, ta] of WR) if (t >= ta) { E.push({ n, txt: ROW(n), col: mixCol(PAL.rose, PAL.cream, seg(t, ta + .5, ta + 1.3)) }); lastArr = ta; }
    // the leader deletes from the old end: everything up to the newest torn-off entry is gone
    const cut = Object.entries(DEL).reduce((m, [n, td]) => t >= td ? Math.max(m, +n) : m, 0), live = E.filter(e => e.n > cut);
    // cursors: B follows the head until it loses power, waits at 122, catches up, then is left behind again at 140
    let bAt = head;
    if (t >= tLost) { bAt = 122; if (t >= CATCH[0][1]) { for (const [, ts] of CATCH) bAt += ease(seg(t, ts + HOP, ts + HOP + .3)); bAt = Math.min(140, bAt); } }
    const cursors = [];
    if (cCursor) {
      let cAt = 113 + 6 * ease(seg(t, tAsk - .5, tAsk + .4));
      if (t >= tAfter + .5) { cAt = 119; for (const ta of [tAfter + .9, tAfter + 1.4, tAfter + 1.9]) cAt += ease(seg(t, ta, ta + .3)); if (t >= tCaught) cAt = Math.max(cAt, head); }
      cursors.push({ at: cAt, name: 'C', col: PAL.dusk });
    }
    const gapK = t >= tReturn + .4 ? 1 : 0;
    cursors.unshift({ at: bAt, name: 'B', col: gapK ? PAL.flame : PAL.dusk });
    const G = logStrip(LX, LY, live, { max: 6, cw: CW, ch: CH, size: 26, newK: lastArr == null ? null : seg(t, lastArr, lastArr + Math.min(.4, .112)), cursors, key: 'log' });
    const nNew = live[live.length - 1].n;
    // B's number beside its off-strip marker, and the gap it points at after the early delete
    if (nNew - bAt > 5.5) mono(String(Math.round(bAt)), G.xl + 24, G.y + CH / 2 + 16 + 22 + 18, 20, gapK ? PAL.flame : PAL.dusk, { align: 'left' });
    if (gapK) {
      const gx = G.cxOf(nNew - bAt); boilSeed('gap');
      const Pg = rrPts(gx - CW / 2, LY - CH / 2, CW, CH, 7, 1); Pg.push(Pg[0]);
      _syDashes(Pg, 9, 7, 1.3, mixCol(PAL.flame, PAL.paper, .25));
      if (t > tRecover) crossMark(gx, LY, 44, seg(t, tRecover, tRecover + .4), { key: 'gapx' });
    }
    // green ticks on confirmed entries; torn-off entries fall away
    for (const e of E) {
      const j = nNew - e.n, cx = G.cxOf(j);
      if (TICK[e.n] != null && t >= TICK[e.n] && (DEL[e.n] == null || t < DEL[e.n])) checkMark(cx + 48, LY - 24, 32, seg(t, TICK[e.n], TICK[e.n] + .3), { key: 'tick' + e.n });
      if (DEL[e.n] != null && t >= DEL[e.n] && t < DEL[e.n] + .8) {
        const f = seg(t, DEL[e.n], DEL[e.n] + .8);
        _syLogCard(cx + 20 * f, LY + 150 * easeIn(f) + 10 * f, e.n, e.txt, { cw: CW, ch: CH, size: 26, alpha: 1 - seg(f, .35, 1), rot: -.35 * f, key: 'fall' + e.n });
      }
    }
    // a pencil bracket over the backlog
    if (t > tBacklog - .3 && t < tConfirms + 2.2) {
      const y = LY - CH / 2 - 10, k = seg(t, tBacklog - .3, tBacklog + .4) * (1 - seg(t, tConfirms + 1.8, tConfirms + 2.2));
      boilSeed('bracket'); inkLine(partial([[G.xl + 70, y + 8], [G.xl + 70, y], [G.xr, y], [G.xr, y + 8]], k), 1.8, mixCol(pencil, PAL.ink, .3), 'inkfine', 0);
    }

    // ---------- the data on A, and the first (naive) copy ----------
    const stacksA = 1 - seg(t, tAway - .4, tAway + .3);
    if (stacksA > 0) {
      // the files flash rose for a moment when a write lands (the data changed)
      const dt = lastArr == null ? 9 : t - lastArr, col = dt < 1 ? mixCol(PAL.rose, PAL.cream, seg(dt, .3, 1)) : null;
      files(AX, 540, head, { alpha: stacksA, col });
      // the viewfinder before the snapshot
      if (t > tConsist && t < tSnap + .5) { const k = seg(t, tConsist, tConsist + .4) * (1 - seg(t, tSnap + .2, tSnap + .5)); boilSeed('finder'); if (k > .02) { const Pf = rrPts(AX - 100, 514, 200, 134, 10, 1); Pf.push(Pf[0]); _syDashes(Pf, 12, 8, 1.4 * k, mixCol(PAL.ochre, PAL.ink, .3)); } }
    }
    // naive copy: each file flies to C at a different moment, carrying the position it was caught at
    if (t > tC[0] && t < tJumbleOut + .7) {
      const a = 1 - seg(t, tJumbleOut, tJumbleOut + .7);
      tC.forEach((t0, i) => {
        if (t < t0) return;
        const k = seg(t, t0, t0 + .9), p0 = [AX + (i - 1) * 4, 540 + i * 36], p1 = [CX + [-12, 10, -4][i], 540 + i * 38 + [0, 6, -4][i]];
        const [x, y] = arcPt(p0, p1, 150, ease(k)), rot = k < 1 ? -.02 : [-.08, .07, -.05][i];
        dataCard(x, y, `${FILES[i]} @${headAt(t0)}`, { size: 20, k: seg(k, 0, .15), alpha: a, rot, key: 'copy' + i });
      });
      if (t > tNever - .1) crossMark(CX, 578, 170, seg(t, tNever - .1, tNever + .5), { key: 'jumble', col: mixCol(PAL.flame, PAL.paper, 1 - a), sw: 5 });
    }
    // the consistent snapshot: one flash captures all three files into a single thick card, which ships to C and unpacks
    const snapAt = [AX + 200, 580];
    if (t > tSnap - .05) {
      const kIn = seg(t, tSnap + .05, tSnap + .5);
      const fly = seg(t, tShip + .05, tShip + 1.15), [sx, sy] = fly < 1 ? arcPt(snapAt, [CX, 540], 160, ease(fly)) : [CX, 540];
      const stamp = seg(t, tStamp - .1, tStamp + .35);
      snapCard(sx, sy, kIn, { stamp, key: 'snap', alpha: 1 - seg(t, tAway - .4, tAway + .3) });
      if (t > tStamp + .2) pointer(t, [[tStamp + .25, [sx + 64, sy - 46]], [tRepl - .2, [G.cxOf(nNew - 119) + 10, LY - CH / 2 - 4]]], { size: 100, tOut: tLSN - .3, key: 'stamp', from: -.35 });
      if (t > tNode) files(CX, 596, 119, { k: seg(t, tNode, tNode + 1), alpha: 1 - seg(t, tAway - .4, tAway + .3) });
      if (t > tLSN - .1) hand('LSN 0/16B3748', CX + 112, 566, 22, mixCol(pencil, PAL.ink, .2), { align: 'left', alpha: seg(t, tLSN - .1, tLSN + .3) * (1 - seg(t, L('s04e').t0 + .6, L('s04e').t0 + 1.1)) });
      if (t > tBin - .1) hand('binlog / GTID', CX + 112, 596, 22, mixCol(pencil, PAL.ink, .2), { align: 'left', alpha: seg(t, tBin - .1, tBin + .3) * (1 - seg(t, L('s04e').t0 + .6, L('s04e').t0 + 1.1)) });
    }
    // the three files converging into the snapshot card during the flash
    if (t > tSnap - .25 && t < tSnap + .5) FILES.forEach((f, i) => { const k = ease(seg(t, tSnap - .2, tSnap + .35)); dataCard(lerp(AX + (i - 1) * 4, snapAt[0], k), lerp(540 + i * 36, snapAt[1], k), `${f} @119`, { size: 20, alpha: 1 - seg(k, .6, 1), col: mixCol(PAL.ochre, PAL.cream, .5), key: 'conv' + i }); });

    // ---------- the second catch: B's own log, load meters ----------
    if (t > tKeeps) {
      // B's own copy of the log on disk: its last four entries, following its position; it fades once the leader's
      // log can no longer serve it
      const a = 1 - seg(t, tRecover + .3, tRecover + .9);
      if (a > .02) {
        const cw = 70, ch = 42, pitch = 76, xr = 950 + (4 * pitch - 6) / 2, xl = xr - (4 * pitch - 6), y = 600, nb = Math.floor(bAt + 1e-6), fr = bAt - nb, n1 = fr > 0 ? nb + 1 : nb, shift = fr > 0 ? (1 - ease(fr)) * pitch : 0;
        boilSeed('logB rail'); const rail = mixCol(mixCol(PAL.dusk, PAL.paper, .3), PAL.paper, 1 - a), ry = y + ch / 2 + 14;
        inkLine([[xl - 10, ry], [xr + 18, ry]], 1, rail, 'inkfine', .2); paint([[xr + 18, ry - 6], [xr + 30, ry], [xr + 18, ry + 6]], { wash: rail, ink: null });
        for (let n = n1 - 4; n <= n1; n++) {
          const j = n1 - n, cx = xr - cw / 2 - j * pitch + shift, pos = seg(cx, xl + cw / 2 - pitch, xl + cw / 2); if (pos <= 0) continue;
          const k = n === n1 && fr > 0 ? fr : seg(t, tKeeps + (n - 119) * .16, tKeeps + (n - 119) * .16 + .4);
          _syLogCard(cx, y, n, ROW(n), { cw, ch, size: 16, k, alpha: pos * a, key: 'logB' + n });
        }
        disk(758, 600, 38, seg(t, tKeeps + .9, tKeeps + 1.3) * a);
      }
      if (t > tLast - .3) pointer(t, [[tLast - .25, [1056, 581]]], { size: 90, tOut: tAsks2 - .2, key: 'last' });
    }
    if (t > tHeavy - .2) {
      const fade = 1 - seg(t, L('s04i').t0 + .8, L('s04i').t0 + 1.4);
      if (fade > 0) {
        lagMeter(AX, 522, 150 * (.2 + .8 * seg(t, tHeavy - .2, tHeavy + .2)), .85 * ease(seg(t, tHeavy, tLeader + .2)) * fade, { clock: false, key: 'loadA' });
        lagMeter(BX, 522, 150 * (.2 + .8 * seg(t, tHeavy - .1, tHeavy + .3)), .9 * ease(seg(t, tHeavy + .1, tFollower + .2)) * fade, { clock: false, key: 'loadB' });
      }
    }

    // ---------- nodes ----------
    client(JX, NY, 130, { name: 'J', key: 'J' });
    const A = server(AX, NY, NS, { name: 'A', leader: true, key: 'A', t, hl: (t > tIts + .9 && t < tIts + 1.9 ? Math.sin(seg(t, tIts + .9, tIts + 1.9) * Math.PI) : 0) });
    const B = server(BX, NY, NS, { name: 'B', key: 'B', t });
    dull(BX, bOff); lightOff(B, bOff);
    if (t > tHours - .1 && t < tCaughtB + .6) {
      const a = seg(t, tHours - .1, tHours + .3) * (1 - seg(t, tCaughtB, tCaughtB + .6)), k = backOut(a);
      clock(B.badge[0] + 6, B.badge[1] - 4, 66 * k, t, { key: 'b3h', speed: .5 });
      hand('3 h', B.badge[0] + 52, B.badge[1] - 4, 30 * k, PAL.dusk, { align: 'left', alpha: a });
    }
    // C: a dotted outline, then the fresh node materialises in it
    if (cIn < 1) { boilSeed('cdots'); const Pc = rrPts(CX - NS / 2, NY - NS * .39, NS, NS * .78, NS * .09, 1); Pc.push(Pc[0]); _syDashes(Pc, 14, 10, 1.3, mixCol(pencil, PAL.paper, cIn)); }
    let Cn = null;
    if (cIn > 0) {
      const sc = backOut(cIn);
      push(); translate(CX, NY); scale(sc); translate(-CX, -NY);
      Cn = server(CX, NY, NS, { key: 'C', t });
      pop();
      lightOff({ light: [CX + (Cn.light[0] - CX) * sc, NY + (Cn.light[1] - NY) * sc] }, 1 - seg(t, tCaught, tCaught + .3));
      if (cIn >= 1) label('C', Cn.tag[0], Cn.tag[1], { size: NS * .19, rot: (hash(CX * .013 + 3) - .5) * .07, t, tIn: tNew + .55 });
      if (t > tQ - .1 && t < tCopy + .3) _syMark('?', CX + 8, NY - 170, 24, PAL.sky, seg(t, tQ - .1, tQ + .3) * (1 - seg(t, tCopy - .2, tCopy + .3)), t - tQ);
    }

    // ---------- packets ----------
    for (const [n, ta] of ENV) packet([JX + 65, NY], [AX - NS / 2, NY], seg(t, ta - .6, ta), { kind: 'write', label: ROW(n), key: 'w' + n, s: 52, arc: .3 });
    // C asks for everything after 119, then 120 121 122 stream down the link
    packet(Cp, SRC, seg(t, tAsk, tAsk + .8), { kind: 'read', label: '> 119', key: 'askC', side: -1 });
    [120, 121, 122].forEach((n, i) => packet(SRC, Cp, seg(t, tAfter + .1 + i * .5, tAfter + .9 + i * .5), { kind: 'log', n, label: ROW(n), key: 'c' + n }));
    // the returning follower: a blank speech card that hangs mid-way during the pause, then fills with its position
    if (t > tBack + .5 && t < tIts + 1.3) {
      const k1 = ease(seg(t, tBack + .5, tBack + 1.2)) * .5, k2 = .5 + .5 * ease(seg(t, tIts + .3, tIts + 1.0)), k = t < tIts + .3 ? k1 : k2;
      const [x, y] = arcPt(B.left, A.right, 90, k), bob = t < tIts + .3 ? 4 * Math.sin((t - tBack) * 2.2) : 0;
      dataCard(x, y + bob, '', { w: 96, h: 48, k: seg(t, tBack + .5, tBack + .8) * (1 - seg(t, tIts + 1.05, tIts + 1.3)), key: 'speech' });
      if (t > tIts) mono('122', x, y + bob + 1, 26, PAL.ink, { alpha: seg(t, tIts, tIts + .3) * (1 - seg(t, tIts + 1.05, tIts + 1.3)) });
    }
    // B asks for everything since 122, then the backlog streams down; the stream thickens during "catch-up is heavy"
    packet(Bp, SRC, seg(t, tAsks2, tAsks2 + .8), { kind: 'read', label: '> 122', key: 'askB', side: -1 });
    for (const [n, ts] of CATCH) packet(SRC, Bp, seg(t, ts, ts + HOP), { kind: 'log', n, label: ROW(n), key: 'b' + n, side: n % 2 ? 1 : -1 });
    // rebuilt from a backup: a snapshot card arrives for B, slowly
    if (t > tRebuilt - .1) {
      const k = seg(t, tRebuilt - .1, tRebuilt + 1.6), [x, y] = arcPt([AX + 130, NY + 170], [BX, 600], -60, ease(k));
      snapCard(x, y, seg(t, tRebuilt - .1, tRebuilt + .3), { stamp: seg(t, tRebuilt + 1.5, tRebuilt + 1.9), pos: 'pos 142', key: 'snap2', rot: -.03 - .05 * Math.sin(k * Math.PI) });
    }
    // the camera flash that takes the snapshot
    flash(.35 * Math.sin(seg(t, tSnap - .04, tSnap + .3) * Math.PI));
    camEnd();

    // ---------- the duck (screen space, bottom right), the labels, the seams ----------
    if (t > tDuckIn && t < tDuckOut + .7) {
      const dy = 250 * (1 - ease(seg(t, tDuckIn, tDuckIn + .45))) + 300 * easeIn(seg(t, tDuckOut, tDuckOut + .7));
      duck(1760, 858 + dy, 85, { pose: t < tAha ? 'think' : 'aha', t0: t < tAha ? Q0 : tAha, flip: true, key: 'duck', t });
    }
    label('SNAPSHOT', 960, 60, { t, tIn: tSnap, tOut: tPosLabel - .5, size: 64 });
    label('LOG POSITION', 960, 60, { t, tIn: tPosLabel, tOut: L('s04d').t1 + .4, size: 64 });
    label('CAUGHT UP', 960, 60, { t, tIn: tCaught, tOut: tAway - .4, size: 64 });
    wipeIn(t);
    wipeOut(t);
  }

  shots([[S0, main]]);
  sound('room_quiet', S0, { gain: -26, loop: true, dur: S1 - S0, fade: 1 });
  for (const [n, ta] of ENV) if (n < 123 || n > 140) sound('msg_send', ta - .6, { gain: -20 });
  for (const [n, ta] of WR) if (n < 123 || n > 140) sound('log_append', ta, { gain: -18 });
  sound('shutter', tSnap - .05, { gain: -12 });
  sound('msg_send', tShip, { gain: -16 });
  sound('msg_send', tAsk, { gain: -18 });
  sound('ack_click', tCaught, { gain: -14 });
  sound('node_down', tLost, { gain: -14 });
  sound('crack', tLost + .05, { gain: -16 });
  sound('duck_squeak', Q0 - .25, { gain: -14 });
  sound('msg_send', tIts + .3, { gain: -18 });
  sound('ack_click', tIts + 1.0, { gain: -14 });
  sound('msg_send', tAsks2, { gain: -18 });
  for (const n of [135, 138]) sound('paper_tear', DEL[n], { gain: -16 });
  sound('node_down', tEarly, { gain: -16 });
  sound('crack', tEarly + .05, { gain: -18 });
  sound('msg_send', tRebuilt, { gain: -16 });
})();
