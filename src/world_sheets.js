// world_sheets.js: style frames for the environments, props, people and labels, as standalone loops.
//   node render.mjs --loop=envCamp --sheet=0,2 --cols=2 --w=960 --out=out/check/envCamp.jpg
// Animals here are flat placeholder silhouettes: the real rig lives in src/cast/canid.js.
(() => {
  const cap = (txt, x, y, size = 22) => letter(txt, x, y, size, PAL.ink, { ink: false, alpha: .8 });
  // Placeholder canid silhouette, side view facing +x. s = shoulder height. o: dog (floppy ears, curly tail), col, eyes.
  function sil(x, y, s, o = {}) {
    boilSeed('sil ' + Math.round(x));
    const f = o.flip ? -1 : 1, d = o.dog ? 1 : 0, P = [
      [-.55, -1], [-.3, -1.08 - d * .05], [.1, -1.05], [.42, -1.12], [.6, -1.22 + d * .02], [.66, -1.44 + d * .2], [.76, -1.2], [.86, -1.34 + d * .18], [.92, -1.1],
      [1.2 - d * .25, -.98], [1.18 - d * .25, -.86], [.86, -.8], [.64, -.7], [.48, -.55], [.42, 0], [.3, 0], [.28, -.5], [.15, -.5], [.12, 0], [.02, 0], [.05, -.55],
      [-.25, -.6], [-.3, 0], [-.42, 0], [-.4, -.5], [-.52, -.5], [-.6, 0], [-.7, 0], [-.62, -.55], [-.72, -.78],
      ...(o.dog ? [[-.85, -1.05], [-.95, -1.2], [-.8, -1.25], [-.7, -1.05]] : [[-.95, -.72], [-1.08, -.45], [-1.0, -.4], [-.85, -.6]])];
    paint(P.map(([px, py]) => [x + f * px * s, y + py * s]), { wash: o.col ?? mixCol(PAL.night, PAL.ink, .4), ink: o.ink ?? null, sw: .8, curv: .3 });
    if (o.eyes) for (const dx of [.62, .78]) paint(ellPts(x + f * dx * s, y - 1.02 * s, s * .025, s * .02, 6), { wash: PAL.amber, ink: null });
  }

  LOOPS.envHome = t => {
    const home = homeNight(t, { moon: [900 + 30 * Math.sin(t), 250] });
    homeWallShadow(ellPts(1000, 700, 170, 120, 16, 4));
    sil(960, 950, 120, { dog: true, col: '#D9A86C', ink: PAL.ink });
  };
  LOOPS.envHome.len = 4;

  LOOPS.envAlbum = t => {
    const wolf = (px, py, pw, ph) => { paint(rectPts(px, py, pw, ph, 1), { wash: mixCol(PAL.dusk, PAL.snow, .5), ink: null }); sil(px + pw / 2 - 10, py + ph * .82, ph * .34, { col: mixCol(PAL.night, PAL.ink, .2), ink: PAL.ink }); };
    const dog = (px, py, pw, ph) => { paint(rectPts(px, py, pw, ph, 1), { wash: mixCol(PAL.wall, PAL.cream, .5), ink: null }); sil(px + pw / 2 - 10, py + ph * .82, ph * .3, { dog: true, col: '#D9A86C', ink: PAL.ink }); };
    const p = seg(t, .9, 2.7);
    if (p >= 1) album(t, { L: dog, R: null, blankR: true, capL: 'grandma' });
    else pageTurn(p, () => album(t, { L: wolf, R: null, blankR: true, capL: 'great-great…' }), wolf, dog);
  };
  LOOPS.envAlbum.len = 4;

  LOOPS.envIce = t => { iceAgeValley(t, { mammoths: true }); };
  LOOPS.envIce.len = 4;

  LOOPS.envCamp = t => {
    const v = iceAgeValley(t, { moon: [1560, 180], snowfall: .25 });
    const fx = 960, fy = 930;
    firelightRing(fx, fy, 430, t);
    sil(1450, 700, 34, { col: mixCol(PAL.dusk, PAL.ink, .35), eyes: true, flip: true });
    hideTent(560, 870, 230, { fireX: fx }); hideTent(1180, 740, 130, { fireX: fx }); hideTent(1400, 820, 190, { fireX: fx });
    sil(1760, 800, 56, { col: mixCol(PAL.indigo, PAL.ink, .5), eyes: true, flip: true });
    scrapPile(1660, 990, 200);
    person(700, 905, 240, { pose: 'sit', seed: 1, fireX: fx, t, look: [.5, .1] });
    person(1230, 905, 240, { pose: 'sit', seed: 2, fireX: fx, flip: true, kind: 'elder', t, look: [-.5, .1] });
    person(860, 850, 240, { pose: 'stand', seed: 3, fireX: fx, t, kind: 'child', look: [.6, .3] });
    person(1090, 860, 240, { pose: 'toss', seed: 4, fireX: fx, t, k: frac(t / 2), flip: false });
    person(960, 1010, 240, { pose: 'sit', seed: 5, fireX: fx, t, view: 'back' });
    campfire(fx, fy, 130, t);
    sil(260, 1010, 110, { col: mixCol(PAL.night, PAL.ink, .5), eyes: true });
  };
  LOOPS.envCamp.len = 4;

  LOOPS.envFarm = t => {
    foxFarm(t);
    scientist(640, 960, 300, { pose: 'crouch', t, face: 'smile' });
    sil(900, 965, 60, { col: '#3C3A44', ink: PAL.ink, flip: true });
  };
  LOOPS.envFarm.len = 4;

  LOOPS.envMeadow = t => {
    meadowDay(t);
    const sizes = [26, 38, 52, 66, 84, 104, 128, 150]; let x = 180;
    sizes.forEach((s, i) => { sil(x, 962 + i * 2, s, { dog: true, col: _pick(['#D9A86C', '#8A5A3B', '#F1E6D3', '#3C3A44', '#95A0B4'], i), ink: PAL.ink }); x += s * 1.9 + 40; });
  };
  LOOPS.envMeadow.len = 4;

  LOOPS.envSled = t => {
    sledSnow(t);
    const sl = sled(1320, 930, 340, { dogs: 3, flip: true, handle: false });
    sl.tugs.forEach(([tx, ty], i) => sil(tx - 40, ty + 60 + i * 2, 74, { col: '#95A0B4', ink: PAL.ink, dog: true, flip: true }));
    const [sx, sy] = sl.stand, u = 260;   // the musher's near hand on the handlebar (hands are in units of s, +x forward)
    person(sx, sy, u, { pose: 'stand', seed: 6, t, flip: true, hands: { R: [(sx - sl.handle[0]) / u, (sl.handle[1] - sy) / u], L: [-.18, -.36] } });
    sledHandle(1320, 930, 340, { flip: true });
  };
  LOOPS.envSled.len = 4;

  LOOPS.people = t => {
    _bleed(PAL.paper);
    paint(rectPts(-100, 560, W + 200, 600), { wash: mixCol(PAL.snow, PAL.dusk, .15), ink: null });
    const G = 470, s = 250, row = [
      ['stand', { pose: 'stand', seed: 0 }], ['walk', { pose: 'walk', seed: 1, walk: t * 1.2 }], ['sit', { pose: 'sit', seed: 2 }], ['crouch', { pose: 'crouch', seed: 3 }],
      ['toss', { pose: 'toss', seed: 4, k: frac(t / 2) }], ['reach', { pose: 'reach', seed: 5 }], ['point', { pose: 'point', seed: 6, aim: -.5 }],
      ['child', { pose: 'stand', seed: 7, kind: 'child', look: [.6, -.4] }], ['elder', { pose: 'stand', seed: 8, kind: 'elder', mouth: 'flat', brows: -.5 }], ['back', { pose: 'sit', seed: 9, view: 'back' }]];
    row.forEach(([name, o], i) => { const x = 110 + i * 188; const a = person(x, G, s, { ...o, t, fireX: 960, key: name }); if (name === 'toss') bone(a.handR[0], a.handR[1], 40, .3); cap(name, x, G + 34); });
    inkLine([[40, G + 6], [W - 40, G + 8]], .6, mixCol(PAL.paper, PAL.ink, .35), 'inkfine', .2);
    const G2 = 1010, row2 = [['stand', { pose: 'stand', face: 'kind' }], ['crouch + offer', { pose: 'crouch', face: 'smile' }], ['write', { pose: 'write' }], ['surprised', { pose: 'stand', face: 'surprised', look: [.6, -.5] }], ['smile', { pose: 'stand', face: 'smile', flip: true }]];
    row2.forEach(([name, o], i) => { const x = 260 + i * 330; scientist(x, G2, 380, { ...o, t, key: name }); cap(name, x, G2 + 34); });
    inkLine([[40, G2 + 6], [W - 40, G2 + 8]], .6, mixCol(PAL.paper, PAL.ink, .35), 'inkfine', .2);
  };
  LOOPS.people.len = 4;

  LOOPS.labels = t => {
    iceAgeValley(t, { snowfall: 0, framing: false });
    label('TRAITS', 400, 200, { t, tIn: .2 });
    label('INHERIT', 1060, 200, { t, tIn: .7, tOut: 3.2 });
    label('GENERATION', 640, 420, { t, tIn: 1.2, rot: .03 });
    label('EVOLUTION', 1420, 420, { t, tIn: 1.7, tOut: 3.6 });
    label('15,000+ YEARS AGO', 720, 660, { t, tIn: 2.2 });
    label('1959', 1500, 660, { t, tIn: 2.6, sub: 'SIBERIA' });
    camBegin(960, 540, 1.3, .05);
    label('in a camera', 560, 800, { t, tIn: 3.0, size: 60 });
    camEnd();
    thread([120, 900], [500, 1000], seg(t, .5, 2.2), { key: 'a' });
    threads([1000, 880], [[1300, 1000], [1420, 960], [1560, 1010]], seg(t, 1.5, 3.4), { key: 'b' });
    flushLetters();
    paperWipe(seg(t, 3.5, 4.5));
  };
  LOOPS.labels.len = 4;

  LOOPS.wipe = t => { meadowDay(t); label('EVOLUTION', 960, 300, { t, tIn: 0 }); flushLetters(); paperWipe(frac(t / 2), { dir: 1 }); };
  LOOPS.wipe.len = 2;
})();
