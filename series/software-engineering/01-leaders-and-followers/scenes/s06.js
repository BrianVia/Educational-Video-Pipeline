// s06 What's in the log: statements (and how NOW() diverges across replicas), write-ahead-log bytes (tied to the storage
// engine and its version), and a logical row log (engine-independent, readable by other systems: change data capture).
(() => {
  const [S0, S1] = S('s06');
  const [Q0, Q1] = P('s06q');
  // layout: A (leader) · B · C in a row; the leader's log rail under A with the current entry as one big card on it;
  // the followers' copies in slots under B and C; results under those; the stream links leave the rail's arrow end
  const NY = 250, NS = 220, AX = 430, BX = 1010, CX = 1560, CARD = [480, 540], RAIL = { x0: 240, x1: 740, y: 650 }, END = [762, 650];
  const SLOT = [[AX + 50, 745], [BX, 560], [CX, 560]], ROWY = [745, 700, 700];
  const pencil = mixCol(PAL.ink, PAL.paper, .5);

  // ---- cue times
  const tWhat = word('s06a', 'what'), tOne = word('s06b', 'one'), tShipped = word('s06b', 'shipped'), tRuns = word('s06b', 'runs');
  const tInsert = word('s06c', 'insert'), tNow = word('s06c', 'now'), tLeaderRuns = word('s06c', 'runs'), tLogs = word('s06c', 'logs'), tShips = word('s06c', 'ships'), tStore = word('s06c', 'what');
  const tEach = L('s06d').t0, tReplicas = word('s06d', 'replicas'), tThree2 = word('s06d', 'three', 1), tValues = word('s06d', 'values');
  const tBreak = word('s06d', 'break'), tNOW = word('s06d', 'now'), tRAND = word('s06d', 'rand'), tTrig = word('s06d', 'triggers');
  const tStmt = word('s06d', 'statement'), tEverywhere = word('s06d', 'everywhere'), tOrder = word('s06d', 'order');
  const tMySQL = L('s06e').t0, tSwitch = word('s06e', 'switches');
  const tWAL = word('s06f', 'writeahead'), tAppends = word('s06f', 'appends'), tSend = word('s06f', 'send'), tRebuilds = word('s06f', 'rebuilds'), tIdentical = word('s06f', 'identical');
  const tBlocks = word('s06g', 'blocks'), tEngine = word('s06g', 'engine'), tUpgrade = word('s06g', 'upgrade'), tDowntime = word('s06g', 'downtime');
  const tOpt3 = L('s06h').t0, tLogical = word('s06h', 'logical'), tIns = word('s06h', 'insert'), tDel = word('s06h', 'delete'), tUpd = word('s06h', 'update'), tCommit = word('s06h', 'commit');
  const tDiffer = word('s06i', 'differ'), tRoll = word('s06i', 'roll'), tWare = word('s06i', 'warehouse'), tSearch = word('s06i', 'search'), tCache = word('s06i', 'cache'), tCDC = word('s06i', 'change');
  const tDuckIn = Q0 - .5, tOops = tEach + .3, tDuckOut = tBreak - .3;

  // ---- the cards
  const STMT = ['UPDATE users', "   SET name = 'jo m'", ' WHERE id = 42;'];
  const INS = ['INSERT INTO users', '  (id, name, seen)', "VALUES (42, 'jo', NOW());"];
  const WAL = ['blk 8174: +4 bytes', 'blk 8175: +12 bytes', 'blk 9031: +4 bytes'];
  const LOGI = ['INSERT users {id:42, name:"jo"}', 'DELETE users id=17', 'UPDATE users id=42 {name:"jo m"}', 'COMMIT'];
  const TS = ['09:41:07', '09:41:09', '09:41:14'], SEC = [7, 9, 14];
  const row = i => `id 42 · jo · ${TS[i]}`;
  const FILES = ['users', 'orders', 'index'];

  // ---- helpers
  const wipeIn = t => { if (t < S0 + .55) paperWipe(.5 + (t - S0) / 1.1); };
  const wipeOut = t => { if (t > S1 - .55) { flushLetters(); paperWipe(seg(t, S1 - .55, S1 + .55)); } };
  // (the highlight band has no alpha of its own, so it goes before the card fades)
  const code = (lines, key, o = {}) => (x, y, k, a, t) => { const oo = typeof o === 'function' ? o(t) : o; codeCard(x, y, lines, { k, alpha: a, size: 24, key, ...oo, hl: a >= .6 ? oo.hl : null }); };
  // the entries that take their turn on the leader's rail: [tIn, painter(x, y, k, alpha, t)]
  const ENTRIES = [
    [S0, (x, y, k, a, t) => { codeCard(x, y, ['', '', ''], { w: 300, k, alpha: a, size: 24, key: 'e0' }); if (t > tWhat - .1) _syMark('?', x, y + 22, 26, PAL.sky, seg(t, tWhat - .1, tWhat + .3) * a, t - tWhat); }],
    [tOne + .1, code(STMT, 'e1')],
    [tInsert - .05, code(INS, 'e2', t => ({ hl: 2, hlCol: mixCol(PAL.cream, PAL.rose, seg(t, tNow - .2, tNow + .3)), col: mixCol(PAL.cream, PAL.rose, Math.sin(seg(t, tLogs, tLogs + .9) * Math.PI)) }))],
    [tSwitch + .05, (x, y, k, a) => dataCard(x, y, row(0), { k, alpha: a, size: 24, key: 'e3' })],
    [tWAL - .05, code(WAL, 'e4')],
    [tLogical - .05, (x, y, k, a, t) => { const n = [tIns, tDel, tUpd, tCommit].filter(tt => t >= tt).length; codeCard(x, y, LOGI.map((l, i) => i < n ? l : ''), { k, alpha: a, size: 24, w: 500, key: 'e5', hl: n ? n - 1 : null }); }],
  ];
  function rail(t) {
    boilSeed('rail'); const col = mixCol(PAL.dusk, PAL.paper, .3);
    inkLine([[RAIL.x0, RAIL.y], [(RAIL.x0 + RAIL.x1) / 2, RAIL.y + 2], [RAIL.x1, RAIL.y]], 1.2, col, 'inkfine', .2);
    paint([[RAIL.x1, RAIL.y - 8], [RAIL.x1 + 16, RAIL.y], [RAIL.x1, RAIL.y + 8]], { wash: col, ink: null });
    hand('log', RAIL.x0 + 4, RAIL.y + 26, 24, mixCol(PAL.ink, PAL.paper, .45), { align: 'left' });
    let i = 0; while (i + 1 < ENTRIES.length && t >= ENTRIES[i + 1][0]) i++;
    if (i === 0) return ENTRIES[0][1](CARD[0], CARD[1], 1, 1, t);
    const tIn = ENTRIES[i][0], s = ease(seg(t, tIn, tIn + .6));
    if (s < 1) ENTRIES[i - 1][1](lerp(CARD[0], CARD[0] - 460, s), CARD[1], 1, 1 - seg(s, 0, .8), t);
    ENTRIES[i][1](lerp(CARD[0] + 560, CARD[0], s), CARD[1], seg(t, tIn, tIn + .45), 1, t);
  }
  // a copy of the current entry flies from the leader's card to a slot, sits there, and fades out at tOut
  function copy(t, t0, to, painter, tOut = 1e9) {
    if (t < t0 || t > tOut + .5) return;
    const k = seg(t, t0, t0 + .9), [x, y] = arcPt(CARD, to, 150, ease(k));
    painter(x, y, seg(k, 0, .2), 1 - seg(t, tOut, tOut + .5), t);
  }
  // a follower's small terminal typing the statement it received
  function terminal(x, y, t, t0, a) {
    if (a <= .02) return;
    const w = 330, h = 56; boilSeed('term ' + x);
    paint(rrPts(x - w / 2, y - h / 2, w, h, 8, 1), { wash: mixCol(PAL.ink, PAL.dusk, .3), washOp: 255 * a, ink: mixCol(PAL.ink, PAL.paper, 1 - a), sw: 1 });
    const n = Math.floor(clamp((t - t0) / 1.6) * 22), cur = Math.floor(t * 3) % 2 ? '_' : ' ';
    mono('> ' + 'UPDATE users SET name='.slice(0, n) + cur, x - w / 2 + 14, y + 1, 20, mixCol(PAL.cream, PAL.sap, .3), { align: 'left', alpha: a });
  }
  // a node's clock: a blank face (k), whose hands grow in as it is read (res), each replica reading a different second
  function nodeClock(N, i, k, res) {
    if (k <= .01) return;
    const x = N.badge[0] + 4, y = N.badge[1] - 2, s = 66 * backOut(k), r = s / 2;
    boilSeed('nclock ' + i);
    paint(ellPts(x, y, r, r, 22, r * .02), { wash: PAL.cream, ink: PAL.dusk, sw: 1.3 });
    for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2; inkLine([[x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7], [x + Math.cos(a) * r * .84, y + Math.sin(a) * r * .84]], 1, PAL.dusk, 'inkfine', 0); }
    if (res > 0) {
      const e = easeOut(res), H = 9 + 41 / 60, M = 41 / 60, ah = -Math.PI / 2 + H / 12 * TAU, am = -Math.PI / 2 + M * TAU, as = -Math.PI / 2 + SEC[i] / 60 * TAU;
      inkLine([[x, y], [x + Math.cos(ah) * r * .42 * e, y + Math.sin(ah) * r * .42 * e]], 1.8, PAL.dusk, 'ink', 0);
      inkLine([[x, y], [x + Math.cos(am) * r * .66 * e, y + Math.sin(am) * r * .66 * e]], 1.4, PAL.dusk, 'ink', 0);
      inkLine([[x, y], [x + Math.cos(as) * r * .76 * e, y + Math.sin(as) * r * .76 * e]], 1.1, PAL.flame, 'ink', 0);
    }
    paint(ellPts(x, y, 2, 2, 8), { wash: PAL.dusk, ink: null });
  }
  function disk(x, y, s, a = 1) {
    if (a <= .02) return;
    boilSeed('disk ' + x + y); const c = mixCol(PAL.snow, PAL.dusk, .25), ink = mixCol(PAL.ink, PAL.paper, 1 - a);
    paint([[x - s / 2, y - s * .3], [x + s / 2, y - s * .3], [x + s / 2, y + s * .3], [x - s / 2, y + s * .3]], { wash: c, washOp: 255 * a, ink, sw: 1 });
    paint(ellPts(x, y + s * .3, s / 2, s * .16, 16), { wash: mixCol(c, PAL.ink, .15), washOp: 255 * a, ink, sw: 1 });
    paint(ellPts(x, y - s * .3, s / 2, s * .16, 16), { wash: mixCol(c, PAL.cream, .4), washOp: 255 * a, ink, sw: 1 });
  }
  // three file cards (the storage engine's files); identical on every node
  function files(x, y, k, a, key) {
    if (a <= .02) return;
    FILES.forEach((f, i) => { const kk = seg(k, i * .22, i * .22 + .56); if (kk > 0) dataCard(x + (i - 1) * 4, y + i * 36, f, { size: 20, k: kk, alpha: a, w: 120, rot: -.02 + .012 * (i - 1), key: key + f }); });
  }
  // a version tag at a node's corner; swaps v15 → v16 at tUp
  function vtag(N, t, tIn, tUp, key) {
    if (t < tIn) return;
    const x = N.badge[0] + 4, y = N.badge[1] - 2;
    if (tUp == null || t < tUp + .22) dataCard(x, y, 'v15', { size: 22, k: seg(t, tIn, tIn + .35) * (tUp == null ? 1 : 1 - seg(t, tUp, tUp + .22)), rot: .05, key: key + '15' });
    else dataCard(x, y, 'v16', { size: 22, k: seg(t, tUp + .22, tUp + .6), rot: -.04, col: PAL.sky, key: key + '16' });
  }
  // the three other systems that consume the log
  function warehouse(x, y, k) { const s = backOut(k); if (s < .02) return; boilSeed('ware'); push(); translate(x, y); scale(s); paint([[-66, 44], [-66, -8], [0, -46], [66, -8], [66, 44]], { wash: PAL.wall, ink: PAL.ink, sw: 1.1 }); paint(rrPts(-18, 6, 36, 38, 4, 1), { wash: mixCol(PAL.wall, PAL.ink, .35), ink: PAL.ink, sw: .8 }); pop(); hand('warehouse', x, y + 72 * s, 22 * s, pencil); }
  function searchIndex(x, y, k) { const s = backOut(k); if (s < .02) return; boilSeed('search'); push(); translate(x, y); scale(s); paint(rrPts(-62, -36, 124, 76, 8, 1), { wash: mixCol(PAL.cream, PAL.sky, .35), ink: PAL.ink, sw: 1.1 }); for (let i = 0; i < 3; i++) inkLine([[-46, -18 + i * 16], [-46 + 40 + 14 * i, -18 + i * 16]], 1, mixCol(PAL.ink, PAL.paper, .3), 'inkfine', 0); paint(ellPts(26, -4, 16, 16, 16), { wash: PAL.cream, ink: PAL.ink, sw: 1.6 }); inkLine([[37, 8], [52, 24]], 3, PAL.ink, 'ink', 0); pop(); hand('search index', x, y + 72 * s, 22 * s, pencil); }
  function cacheBox(x, y, k) { const s = backOut(k); if (s < .02) return; disk(x, y + 2, 92 * s, 1); hand('cache', x, y + 72 * s, 22 * s, pencil); }
  // the "closed" sign hung on B during the upgrade
  function closedSign(x, y, k) { const s = backOut(k); if (s < .02) return; boilSeed('closed'); push(); translate(x, y); rotate(.06); scale(s); inkLine([[-34, -30], [0, -56], [34, -30]], 1, PAL.ink, 'inkfine', 0); paint(rrPts(-84, -30, 168, 60, 6, 1), { wash: mixCol(PAL.cream, PAL.flame, .18), ink: PAL.ink, sw: 1.2 }); pop(); hand('closed', x, y + 1, 36 * s, PAL.flame, { rot: .06 }); }

  // ---- the frame
  function main(t, lt) {
    const cam = kf(t, [[S0, [960, 540, 1]], [tLogical - .5, [960, 540, 1]], [tLogical + .7, [720, 520, 1.14]], [tCommit + 1.3, [720, 520, 1.14]], [L('s06i').t0 + .7, [960, 540, 1]]]);
    camBegin(cam[0] + 6 * Math.sin(t * .37), cam[1] + 4 * Math.sin(t * .29), cam[2]);
    notebook(t);

    // ---------- links from the rail's arrow end to the followers; B's cracks during the mismatched upgrade ----------
    const Bp = [BX - 77, NY + 86], Cp = [CX - 110, NY + 66];
    const bBroken = t >= tUpgrade + .5 && t < tDiffer + .1, heal = t >= tDiffer + .1 ? seg(t, tDiffer + .1, tDiffer + .7) : 1;
    link(END, Bp, { gap: 8, key: 'sB', bow: .04, style: bBroken ? 'broken' : 'solid', k: heal });
    if (t > tUpgrade + .5 && t < tUpgrade + 1) partition(END, Bp, seg(t, tUpgrade + .5, tUpgrade + 1), { key: 'pB' });
    link(END, Cp, { gap: 8, key: 'sC', bow: -.12 });
    // the log forks to other systems (change data capture)
    const boxes = [[1010, 790, tWare], [1290, 790, tSearch], [1570, 790, tCache]];
    boxes.forEach(([x, y, t0], i) => { if (t > t0 - .3) link(END, [x, y - [52, 40, 30][i]], { gap: 8, key: 'cdc' + i, bow: [.06, -.1, -.16][i], k: seg(t, t0 - .3, t0 + .4), col: mixCol(PAL.teal, PAL.paper, .25) }); });

    // ---------- the leader's rail and the entry on it ----------
    rail(t);
    if (t > tAppends - .1) { const a = seg(t, tAppends - .1, tAppends + .4) * (1 - seg(t, tOpt3, tOpt3 + .5)); disk(286, 540, 44, a); if (a > .02) link([310, 540], [CARD[0] - 190, 540], { gap: 4, key: 'dk', bow: 0, sw: 1.2, col: mixCol(pencil, PAL.paper, 1 - a) }); }
    if (t > tBlocks - .3) pointer(t, [[tBlocks - .25, [CARD[0] - 130, CARD[1] - 54]]], { size: 100, tOut: tEngine - .4, key: 'blk' });

    // ---------- statements: copies, terminals, the NOW() divergence, nondeterminism, order ----------
    copy(t, tShipped, SLOT[1], code(STMT, 'c1B'), tInsert - .6);
    copy(t, tShipped + .25, SLOT[2], code(STMT, 'c1C'), tInsert - .6);
    for (const i of [1, 2]) terminal(SLOT[i][0], ROWY[i], t, tRuns + .7 + i * .2, seg(t, tRuns + .4 + i * .2, tRuns + .8 + i * .2) * (1 - seg(t, tInsert - .6, tInsert - .1)));
    const insOut = tStmt;
    copy(t, tShips, SLOT[1], code(INS, 'c2B', { hl: 2 }), insOut);
    copy(t, tShips + .25, SLOT[2], code(INS, 'c2C', { hl: 2 }), insOut);
    // each replica stores its own NOW(): three row cards, the followers' in flame
    for (const i of [0, 1, 2]) {
      const tIn = [tReplicas, tThree2, tValues][i], tOut = i === 0 ? tBreak + 2.9 : insOut;
      if (t > tIn && t < tOut + .5) dataCard(i === 0 ? CARD[0] : SLOT[i][0], ROWY[i], row(i), { size: 22, k: seg(t, tIn, tIn + .4), alpha: 1 - seg(t, tOut, tOut + .5), col: i ? PAL.flame : null, key: 'row' + i });
    }
    // NOW, RAND, triggers: three cards struck through as they are named
    [['NOW()', tNOW], ['RAND()', tRAND], ['TRIGGER', tTrig]].forEach(([txt, t0], i) => {
      if (t < t0 - .3 || t > tMySQL + 1) return;
      const x = 330 + i * 150, y = 770, a = 1 - seg(t, tMySQL + .4, tMySQL + 1), d = dataCard(x, y, txt, { size: 20, k: seg(t, t0 - .3, t0 + .1), alpha: a, key: 'nd' + i });
      if (t > t0 && d.sc) { boilSeed('strike' + i); const e = easeOut(seg(t, t0, t0 + .3)); inkLine([[x - d.w / 2 + 6, y + 4], [x - d.w / 2 + 6 + (d.w - 12) * e, y - 3]], 3 * a + .1, mixCol(PAL.flame, PAL.paper, 1 - a), 'ink', 0); }
    });
    // a statement that depends on existing data: B runs 1 then 2 like the leader; C runs them swapped and differs
    if (t > tStmt && t < tMySQL + 1) {
      const a = 1 - seg(t, tMySQL + .4, tMySQL + 1), kIn = seg(t, tStmt, tStmt + .4), sw = ease(seg(t, tEverywhere, tEverywhere + .55));
      for (const i of [1, 2]) {
        const x = SLOT[i][0], ys = i === 1 ? [520, 582] : [lerp(520, 582, sw), lerp(582, 520, sw)], xs = i === 1 ? [0, 0] : [34 * Math.sin(sw * Math.PI), -34 * Math.sin(sw * Math.PI)];
        _syLogCard(x + xs[0], ys[0], 1, 'x = x + 1', { cw: 170, ch: 50, size: 20, k: kIn, alpha: a, key: 'ord1' + i });
        _syLogCard(x + xs[1], ys[1], 2, 'x = x * 2', { cw: 170, ch: 50, size: 20, k: seg(kIn, .25, 1), alpha: a, key: 'ord2' + i });
        if (t > tOrder - .1) dataCard(x, ROWY[i], i === 1 ? 'x = 4' : 'x = 3', { size: 24, k: seg(t, tOrder - .1 + (i - 1) * .2, tOrder + .3 + (i - 1) * .2), alpha: a, col: i === 2 ? PAL.flame : null, key: 'ordres' + i });
      }
    }

    // ---------- WAL: copies, identical files; logical: nothing to copy, the rail forks ----------
    copy(t, tSend, SLOT[1], code(WAL, 'c3B'), tOpt3 - .3);
    copy(t, tSend + .25, SLOT[2], code(WAL, 'c3C'), tOpt3 - .3);
    if (t > tRebuilds - .8) {
      const a = 1 - seg(t, tOpt3 - .3, tOpt3 + .3);
      files(CARD[0], 745, seg(t, tRebuilds - .8, tRebuilds + .2), a, 'fA');
      files(SLOT[1][0], ROWY[1], seg(t, tRebuilds, tRebuilds + 1), a, 'fB');
      files(SLOT[2][0], ROWY[2], seg(t, tRebuilds + .3, tRebuilds + 1.3), a, 'fC');
      disk(SLOT[1][0] + 120, ROWY[1] + 36, 40, seg(t, tIdentical, tIdentical + .4) * a);
      disk(SLOT[2][0] + 120, ROWY[2] + 36, 40, seg(t, tIdentical + .15, tIdentical + .55) * a);
    }
    boxes.forEach(([x, y, t0], i) => { if (t > t0 - .1) [warehouse, searchIndex, cacheBox][i](x, y, seg(t, t0 - .1, t0 + .35)); });

    // ---------- nodes, clocks, version tags ----------
    const busyA = t > tLeaderRuns && t < tLeaderRuns + .7;
    const A = server(AX, NY, NS, { name: 'A', leader: true, key: 'A', t, state: busyA ? 'busy' : 'ok', hl: Math.sin(seg(t, tLeaderRuns, tLeaderRuns + .9) * Math.PI) });
    const B = server(BX, NY, NS, { name: 'B', key: 'B', t });
    const C = server(CX, NY, NS, { name: 'C', key: 'C', t });
    const clkK = seg(t, tStore, tStore + .4) * (1 - seg(t, tMySQL + .4, tMySQL + .8));
    [A, B, C].forEach((N, i) => nodeClock(N, i, clkK, seg(t, tEach + .25 + i * .25, tEach + .85 + i * .25)));
    vtag(A, t, tEngine, tRoll + .9, 'vA');
    vtag(B, t, tEngine + .15, tUpgrade, 'vB');
    vtag(C, t, tEngine + .3, tRoll + .1, 'vC');
    if (t > tDowntime - .25) closedSign(BX, 452, seg(t, tDowntime - .25, tDowntime + .15) * (1 - seg(t, tOpt3, tOpt3 + .3)));
    camEnd();

    // ---------- the duck (screen space), labels, seams ----------
    if (t > tDuckIn && t < tDuckOut + .7) {
      const dy = 250 * (1 - ease(seg(t, tDuckIn, tDuckIn + .45))) + 300 * easeIn(seg(t, tDuckOut, tDuckOut + .7));
      duck(1760, 858 + dy, 85, { pose: t < tOops ? 'think' : 'oops', t0: t < tOops ? Q0 : tOops, flip: true, key: 'duck', t });
    }
    label('STATEMENT', 960, 60, { t, tIn: word('s06b', 'statements'), tOut: L('s06e').t1 + .6, size: 64 });
    label('WAL', 960, 60, { t, tIn: tWAL, tOut: tOpt3 - .3, size: 64 });
    label('LOGICAL LOG', 960, 60, { t, tIn: tLogical, tOut: tCDC - .5, size: 64 });
    label('CDC', 960, 60, { t, tIn: tCDC, size: 64 });
    wipeIn(t);
    wipeOut(t);
  }

  shots([[S0, main]]);
  sound('room_quiet', S0, { gain: -26, loop: true, dur: S1 - S0, fade: 1 });
  for (const tt of [tOne + .1, tInsert, tSwitch + .05, tWAL, tLogical]) sound('log_append', tt + .3, { gain: -18 });
  for (const tt of [tShipped, tShips, tSend]) { sound('msg_send', tt, { gain: -18 }); sound('msg_send', tt + .25, { gain: -20 }); }
  sound('keyboard', tRuns + .9, { gain: -20 });
  sound('duck_squeak', Q0 - .25, { gain: -14 });
  sound('crack', tUpgrade + .55, { gain: -16 });
  for (const tt of [tWare, tSearch, tCache]) sound('msg_send', tt - .3, { gain: -22 });
})();
