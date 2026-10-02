// s01: the 2 a.m. hook. See docs/STORYBOARD.md. The layout and the night/clock/row helpers are shared with s07 (which
// replays this incident) through EP01HOOK; nothing else in this file is global.
const EP01HOOK = {};
(() => {
  const [S0, S1] = S('s01');
  // layout: three nodes in a row, laptop J at the left, phone M at the right, row cards under each node, a clock top-right
  const LAY = EP01HOOK.LAY = { NS: 230, NY: 400, AX: 630, BX: 1040, CX: 1450, ROWY: 612, J: [240, 430], M: [1730, 430], CLK: [1700, 96], CAM: [960, 500, 1.12] };
  const mw = (txt, size) => { outX.font = `700 ${size}px "JetBrains Mono"`; return outX.measureText(txt).width; };
  const pad = n => String(Math.floor(n)).padStart(2, '0');

  // Night: a cool wash over the paper and a warm desk-lamp pool in the middle. k = how dark (0 = day), lamp 0..1.
  const night = EP01HOOK.night = (k, lamp = 1) => {
    if (k <= .01) return;
    boilSeed('night');
    paint(rectPts(-260, -200, W + 520, H + 400), { wash: PAL.night, washOp: 66 * k, ink: null });
    glow(960, 480, 1200, '#FFB866', .22 * k * lamp);
    glow(960, 480, 700, '#FFD9A0', .16 * k * lamp);
  };
  // The wall clock: a time card and a dusk clock whose hands whirr forward on each time jump (phase = turns of the minute hand).
  const clockCard = EP01HOOK.clockCard = (txt, phase) => {
    const [x, y] = LAY.CLK;
    dataCard(x, y, txt, { size: 34, w: 236, key: 'clockcard' });
    clock(x - 164, y, 46, phase, { key: 'wallclock', speed: 1, hour: TAU / 6 });
  };
  // Row cards under a node, left-aligned at x0: items = [{ txt, col, k, ghost }]. Returns each slot's centre x.
  const rows = EP01HOOK.rows = (x0, y, items) => {
    let x = x0; const cx = [];
    for (const it of items) {
      const w = mw(it.txt, 22) + 24.2, c = x + w / 2; cx.push(c);
      if (it.ghost) ghost(c, y, it.txt, it.k ?? 1);
      else if ((it.k ?? 1) > 0) dataCard(c, y, it.txt, { size: 22, col: it.col, k: it.k ?? 1, key: 'row ' + it.txt + x0 });
      x += w + 10;
    }
    return cx;
  };
  // A flame-dashed outline where a card should be, with the lost card's text faint inside it.
  const ghost = EP01HOOK.ghost = (x, y, txt, k) => {
    if (k <= .01) return;
    const a = ease(k), w = mw(txt, 22) + 24.2, h = 40.7;
    boilSeed('ghost ' + txt);
    const P = rrPts(x - w / 2, y - h / 2, w, h, 6, .8); P.push(P[0]);
    const Q = _syPartial(P, a), cum = [0];   // fine dashes along the outline (by arc length), drawn on with a
    for (let i = 1; i < Q.length; i++) cum.push(cum[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]));
    const at = d => { let i = 1; while (i < cum.length - 1 && cum[i] < d) i++; const u = clamp((d - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1])); return [lerp(Q[i - 1][0], Q[i][0], u), lerp(Q[i - 1][1], Q[i][1], u)]; };
    for (let d = 0; d < cum[cum.length - 1]; d += 16) inkLine([at(d), at(Math.min(cum[cum.length - 1], d + 9))], 1.2, PAL.flame, 'inkfine', 0);
    mono(txt, x, y, 22, PAL.flame, { alpha: .5 * a, rot: -.02 });
  };
  // A small status panel: three green lights with a flat line each.
  const dashboard = EP01HOOK.dashboard = (x, y, k) => {
    if (k <= .01) return;
    boilSeed('dashboard');
    const w = 250, h = 72, sc = backOut(k);
    push(); translate(x, y); rotate(-.03); scale(sc);
    paint(rrPts(-w / 2 + 5, -h / 2 + 6, w, h, 8, 1), { wash: PAL.ink, washOp: 50, ink: null });
    paint(rrPts(-w / 2, -h / 2, w, h, 8, 1.2), { wash: PAL.cream, ink: PAL.ink, sw: 1 });
    for (let i = 0; i < 3; i++) {
      const cx = -w / 2 + 38 + i * 80;
      paint(ellPts(cx, 0, 19, 19, 14), { wash: mixCol(PAL.cream, PAL.sap, .35), ink: null });
      paint(ellPts(cx, 0, 11, 11, 14, .5), { wash: PAL.sap, ink: PAL.ink, sw: .7 });
      inkLine([[cx + 20, 0], [cx + 54, 0]], 1.3, mixCol(PAL.ink, PAL.cream, .45), 'inkfine', 0);
    }
    pop();
  };
  // A waiting spinner (a client whose write has not been confirmed).
  EP01HOOK.spinner = (x, y, t, k) => {
    if (k <= .01) return;
    boilSeed('spinner');
    const r = 22 * backOut(k), P = [];
    for (let i = 0; i <= 10; i++) { const a = t * 6 + i / 10 * TAU * .72; P.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
    inkLine(P, 4, PAL.dusk, 'ink', .5);
  };

  // ---------- cue times ----------
  const tWrite = word('s01a', 'writes') + .05, tArr = word('s01a', 'row') + .45, tAck0 = word('s01a', 'answers') + .3, tAck = word('s01a', 'committed');
  const tSpin1 = L('s01b').t0, tDown = word('s01b', 'dies');
  const tSpin2 = word('s01c', 'minute') - .1, tLift = word('s01c', 'back') - .3, tLand = word('s01c', 'different') + .05;
  const tDash = word('s01c', 'dashboards'), tSleep = word('s01c', 'sleep');
  const tPan = L('s01d').t0, tGone = word('s01d', 'gone'), tMorning = word('s01d', 'morning'), tSlide = word('s01d', 'belongs'), tLandMax = word('s01d', 'record');
  const tOut = L('s01e').t0, tApp = word('s01e', 'application'), tConf = word('s01e', 'configured'), tEase = L('s01f').t0;
  const [tT0, tT1] = P('s01title');
  const CROWN_DROP = [430, 600];                 // where the crown lands on the paper when A dies

  function clockTxt(t) {
    const e1 = ease(seg(t, tSpin1, tSpin1 + 1.4)), e2 = ease(seg(t, tSpin2, tSpin2 + .8)), e3 = seg(t, tMorning, tMorning + .95);
    if (t < tSpin1) return '02:00';
    if (e3 > 0) { const m = lerp(121, 450, e3); return pad(m / 60) + ':' + pad(m % 60); }
    const s = Math.round(40 * e1 + 60 * e2);
    return '02:0' + Math.floor(s / 60) + ':' + pad(s % 60);
  }
  const clockPhase = t => .5 * ease(seg(t, tSpin1, tSpin1 + 1.4)) + .5 * ease(seg(t, tSpin2, tSpin2 + .8)) + 5.4 * ease(seg(t, tMorning, tMorning + .95));

  function hook(t, lt, dur) {
    const cam = kf(t, [[S0, LAY.CAM], [tPan, LAY.CAM], [tPan + .8, [1100, 540, 1.4]], [tOut, [1100, 540, 1.4]], [tOut + 1, LAY.CAM], [tEase, LAY.CAM], [tT0, [960, 500, 1.02]]]);
    camBegin(cam[0] + 6 * Math.sin(t * .3), cam[1] + 4 * Math.sin(t * .22), cam[2]);
    notebook(t, { vignette: false });
    night(1 - ease(seg(t, tMorning, tMorning + 1.1)), 1 - .35 * ease(seg(t, tSleep, tSleep + .9)));
    clockCard(clockTxt(t), clockPhase(t));

    const { NS, NY, AX, BX, CX, ROWY } = LAY;
    const Jc = client(...LAY.J, 190, { name: 'J', key: 'J' }), Mc = client(...LAY.M, 190, { kind: 'phone', name: 'M', key: 'M' });
    const down = t >= tDown, dropK = seg(t, tDown + .15, tDown + .6), fly = seg(t, tLift, tLand), landed = t >= tLand;
    const A = server(AX, NY, NS, { name: 'A', key: 'A', leader: down ? 1 - ease(seg(t, tDown, tDown + .5)) : 1, crown: t < tDown + .15, state: down ? 'down' : t > tArr && t < tArr + .6 ? 'busy' : 'ok', tDown, t,
      hl: seg(t, tArr, tArr + .2) * (1 - seg(t, tArr + .8, tArr + 1.3)) });
    const B = server(BX, NY, NS, { name: 'B', key: 'B', leader: ease(seg(t, tLand - .2, tLand + .2)), crown: false, t, hl: seg(t, tLand, tLand + .2) * (1 - seg(t, tLand + .9, tLand + 1.5)) });
    const C = server(CX, NY, NS, { name: 'C', key: 'C', t });
    link(A.right, B.left, { gap: 6, key: 'ab', col: down ? mixCol(PAL.ink, PAL.paper, .6) : undefined });
    link(B.right, C.left, { gap: 6, key: 'bc' });

    // row cards: 40 and 41 everywhere; 42 lands on A only; B's missing 42 is a flame ghost, then Max's reused 42 lands on it
    rows(AX - NS / 2, ROWY, [{ txt: 'id 40' }, { txt: 'id 41' }, { txt: 'id 42 · jo', col: PAL.rose, k: seg(t, tArr, tArr + .35) }]);
    const bx = rows(BX - NS / 2, ROWY, [{ txt: 'id 40' }, { txt: 'id 41' }, { txt: 'id 42 · jo', ghost: true, k: seg(t, tGone, tGone + .6) }]);
    rows(CX - NS / 2, ROWY, [{ txt: 'id 40' }, { txt: 'id 41' }]);
    {
      const k = seg(t, tSlide, tLandMax), slot = [bx[2] + 18, ROWY + 14];
      if (k > 0) {
        const [x, y] = k < 1 ? arcPt([Mc.left[0] - 30, Mc.left[1] + 40], slot, 70, ease(k)) : slot, b = spring(t, tLandMax, 7, 22);
        dataCard(x, y - Math.abs(b) * 10, 'id 42 · max', { size: 22, col: PAL.rose, rot: lerp(.3, .07, ease(k)) + b * .08, key: 'max' });
      }
    }

    // the write: envelope J → A, the row lands on A, the ack comes back, J gets its green check
    packet(Jc.right, A.left, seg(t, tWrite, tArr), { kind: 'write', label: 'id 42 · jo', key: 'w42' });
    packet(A.left, Jc.right, seg(t, tAck0, tAck), { kind: 'ack', key: 'ack42', side: -1 });
    checkMark(Jc.top[0] + 70, Jc.top[1] - 30, 64 * (1 - ease(seg(t, tDown, tDown + .3))), seg(t, tAck, tAck + .35), { key: 'jok' });

    // the crown: shudders off the dead leader, falls to the paper; a minute later it lifts and lands on B
    if (dropK > 0 && fly <= 0) {
      const shud = spring(t, tDown, 9, 48) * NS * .035, x = lerp(A.top[0] + shud, CROWN_DROP[0], ease(dropK)), y = lerp(A.top[1] - NS * .01, CROWN_DROP[1], easeIn(dropK));
      const b = spring(t, tDown + .6, 7, 24);
      crown(x, y - Math.abs(b) * 18, NS * .42, { rot: lerp(0, -.75, ease(dropK)) + b * .1, grey: .4 * ease(seg(t, tDown + .6, tDown + 1.5)), key: 'dropped' });
    }
    if (fly > 0 && !landed) { const [x, y] = arcPt(CROWN_DROP, B.top, 170, ease(fly)); crown(x, y - 2, NS * .42 * (1 + .2 * Math.sin(fly * Math.PI)), { rot: lerp(-.75, 0, ease(fly)) + .2 * Math.sin(fly * Math.PI), grey: .4 * (1 - ease(fly)), key: 'flying' }); }
    if (landed) { const b = spring(t, tLand, 6, 22); crown(B.top[0], B.top[1] - 2 - Math.abs(b) * 22, NS * .42, { k: 1 + .12 * b, key: 'landed' }); }

    dashboard(330, 180, seg(t, tDash, tDash + .4));
    // "No bug in the application": a clean app card. "exactly as configured": the config card, pinned beside B, unread for now
    codeCard(262, 690, ['db.insert(row)', 'await db.commit()', 'return ok'], { k: seg(t, tApp, tApp + .4), size: 22, key: 'app' });
    checkMark(262 + 92, 690 - 70, 40, seg(t, tApp + .5, tApp + .85), { key: 'appok' });
    {
      const k = backOut(seg(t, tConf, tConf + .4));
      if (k > .01) { dataCard(1262, 252, 'sync: off', { size: 24, sc: k, rot: .06, key: 'cfg' }); boilSeed('pin'); paint(ellPts(1262 - 66, 252 - 22, 7 * k, 7 * k, 10), { wash: PAL.ochre, ink: PAL.ink, sw: .7 }); }
    }
    camEnd();
    // title card: the cluster fades under a cream sheet, the title pops in on it
    if (t > tT0) { flushLetters(); paint(rectPts(-60, -60, W + 120, H + 120), { wash: PAL.paper, washOp: 215 * ease(seg(t, tT0, tT0 + .6)), ink: null }); }
    label('Leaders and Followers', 960, 450, { t, tIn: tT0 + .3, size: 118, sub: 'Replication, part 1' });
    if (t < S0 + 1.2) { flushLetters(); iris(960, 520, lerp(0, 1500, easeOut(seg(t, S0, S0 + 1.2))), PAL.paper); }
    if (t > S1 - .55) { flushLetters(); paperWipe(seg(t, S1 - .55, S1 + .55)); }
  }

  shots([[S0, hook]]);
  sound('room_quiet', S0, { gain: -26, loop: true, dur: S1 - S0 + .5, fade: 1 });
  sound('keyboard', tWrite - .5, { gain: -18 });
  sound('msg_send', tWrite, { gain: -16 });
  sound('log_append', tArr, { gain: -14 });
  sound('ack_click', tAck, { gain: -12 });
  sound('clock_spin', tSpin1, { gain: -18 });
  sound('node_down', tDown, { gain: -10 });
  sound('alarm_soft', tDown + .7, { gain: -16 });
  sound('clock_spin', tSpin2, { gain: -18 });
  sound('crown_move', tLift, { gain: -14 });
  sound('clock_spin', tMorning, { gain: -18 });
  sound('msg_send', tSlide, { gain: -16 });
  sound('log_append', tLandMax, { gain: -14 });
})();
