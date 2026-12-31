const fs = require('fs');
const src = fs.readFileSync(process.env.SS_ENG || (__dirname + '/eng3d-v40-src.js'), 'utf8');
global.offlineArt = { guru: 'data:image/png;base64,GURU', manager: 'data:image/png;base64,MGR' };
global.window = { devicePixelRatio: 1, innerHeight: 900 };
global.document = { hidden: false, createElement: () => ({ style: {} }) };
global.requestAnimationFrame = () => 0;
eval(src.replace('const SS3D =', 'global.SS3D ='));

function stubCtx() {
  const calls = { fill: [], nan: 0, colors: new Set() };
  return {
    calls,
    setTransform() { }, clearRect() { }, beginPath() { }, closePath() { }, fill() { }, fillText() { },
    save() { }, restore() { }, stroke() { }, arc() { }, rect() { }, translate() { }, rotate() { },
    set strokeStyle(v) { }, get strokeStyle() { return '#000'; },
    set lineWidth(v) { }, get lineWidth() { return 1; },
    _pts: [],
    moveTo(x, y) { this._pts.push([x, y]); if (!isFinite(x) || !isFinite(y)) calls.nan++; },
    lineTo(x, y) { this._pts.push([x, y]); if (!isFinite(x) || !isFinite(y)) calls.nan++; },
    set fillStyle(v) { calls.colors.add(v); }, get fillStyle() { return '#000'; },
    set globalAlpha(v) { }, get globalAlpha() { return 1; },
    set font(v) { }, get font() { return ''; }
  };
}
function mkCanvas(w, h) {
  return {
    width: w, height: h, style: {}, parentNode: null,
    getBoundingClientRect: () => ({ width: w, height: h, top: 0, bottom: h, left: 0 }),
    getContext: () => null, addEventListener() { }
  };
}
let pass = 0, fail = 0;
function T(n, f) { try { f(); console.log('PASS ' + n); pass++; } catch (e) { console.log('FAIL ' + n + ' - ' + e.message); fail++; } }

T('guru + skelly mount and render', () => {
  ['g', 's'].forEach((who) => {
    const c = mkCanvas(300, 320);
    const ctx = stubCtx();
    const inst = SS3D.mount(c, who, { ctx });
    if (!inst) throw new Error('mount returned null for ' + who);
    for (let i = 0; i < 40; i++) SS3D.frame(inst, 0.033);
    const f = ctx._pts;
    if (!f.length) throw new Error(who + ': nothing drawn');
    if (ctx.calls.nan) throw new Error(who + ': ' + ctx.calls.nan + ' NaN coords');
    if (ctx.calls.colors.size < 20) throw new Error(who + ': too few shading tones ' + ctx.calls.colors.size);
    const xs = f.map((p) => p[0]), ys = f.map((p) => p[1]);
    const mn = (a) => a.reduce((x, y) => (x < y ? x : y), 1e9), mx = (a) => a.reduce((x, y) => (x > y ? x : y), -1e9);
    const inX = xs.filter((x) => x >= -5 && x <= 305).length / xs.length;
    const inY = ys.filter((y) => y >= -5 && y <= 325).length / ys.length;
    if (inX < 0.9) throw new Error(who + ': ' + Math.round(inX * 100) + '% x in frame');
    if (inY < 0.9) throw new Error(who + ': ' + Math.round(inY * 100) + '% y in frame');
    const w0 = mx(xs) - mn(xs), h0 = mx(ys) - mn(ys);
    if (w0 < 100 || h0 < 140) throw new Error(who + ': model too small ' + Math.round(w0) + 'x' + Math.round(h0));
    if (w0 > 340 || h0 > 400) throw new Error(who + ': model overflows ' + Math.round(w0) + 'x' + Math.round(h0));
    if (inst.faces < 200) throw new Error(who + ': only ' + inst.faces + ' visible faces');
    console.log('   ' + who + ': parts=' + inst.model.parts.length + ' faces=' + inst.faces + ' tris=' + inst.drawn + ' size=' + Math.round(w0) + 'x' + Math.round(h0) + ' tones=' + ctx.calls.colors.size);
  });
});

T('all 9 motion states change the pose', () => {
  const c = mkCanvas(240, 260), ctx = stubCtx();
  const inst = SS3D.mount(c, 'g', { ctx });
  const sig = {};
  ['idle', 'think', 'teach', 'good', 'bad', 'done', 'focus', 'plan', 'level'].forEach((st) => {
    SS3D.setState(inst, st);
    for (let i = 0; i < 70; i++) SS3D.frame(inst, 0.033);
    const armR = inst.model.byName.shR ? inst.model.byName.shR.cur.rot : null;
    const head = inst.model.byName.head ? inst.model.byName.head.cur.rot : null;
    sig[st] = (head ? head.map((v) => v.toFixed(2)).join(',') : '') + '|' + (armR ? armR.map((v) => v.toFixed(2)).join(',') : '');
  });
  const uniq = new Set(Object.values(sig));
  if (uniq.size < 6) throw new Error('states not visually distinct: ' + uniq.size + '/9');
});

T('orbit drag changes projection', () => {
  const c = mkCanvas(240, 260), ctx = stubCtx();
  const inst = SS3D.mount(c, 's', { ctx });
  for (let i = 0; i < 20; i++) SS3D.frame(inst, 0.033);
  const before = ctx._pts.slice(-3).map((p) => p[0].toFixed(1)).join(',');
  inst.yaw += 1.2;
  ctx._pts.length = 0;
  for (let i = 0; i < 20; i++) SS3D.frame(inst, 0.033);
  const after = ctx._pts.slice(-3).map((p) => p[0].toFixed(1)).join(',');
  if (before === after) throw new Error('rotation did not change render');
});

T('poke reacts: squash + particles + line', () => {
  const c = mkCanvas(240, 260), ctx = stubCtx();
  const inst = SS3D.mount(c, 'g', { ctx });
  let got = null;
  inst.onPoke = (line) => { got = line; };
  SS3D.poke(inst);
  if (!inst.pokeSquash) throw new Error('no squash');
  if (!inst.particles.length) throw new Error('no particles');
  if (!got || got.length < 8) throw new Error('no reaction line');
  for (let i = 0; i < 30; i++) SS3D.frame(inst, 0.033);
  if (inst.speak <= 0) throw new Error('speak timer not running');
});

T('speaking animates mouth over time', () => {
  const c = mkCanvas(240, 260), ctx = stubCtx();
  const inst = SS3D.mount(c, 's', { ctx });
  SS3D.say(inst, 1500);
  const jaw = inst.model.byName.jaw;
  const seen = new Set();
  for (let i = 0; i < 60; i++) { SS3D.frame(inst, 0.033); seen.add(jaw.cur.rot[0].toFixed(3)); }
  if (seen.size < 6) throw new Error('jaw static while speaking: ' + seen.size);
});

T('blinking happens', () => {
  const c = mkCanvas(240, 260), ctx = stubCtx();
  const inst = SS3D.mount(c, 'g', { ctx });
  let blinks = 0;
  for (let i = 0; i < 400; i++) { SS3D.frame(inst, 0.033); if (inst.blinkT > 0) blinks++; }
  if (blinks < 3) throw new Error('blinks ' + blinks);
});

T('crystals orbit for skelly', () => {
  const c = mkCanvas(240, 260), ctx = stubCtx();
  const inst = SS3D.mount(c, 's', { ctx });
  const cry = inst.model.byName.cry0;
  const p0 = cry.cur.pos.slice();
  for (let i = 0; i < 30; i++) SS3D.frame(inst, 0.033);
  const d = Math.hypot(cry.cur.pos[0] - p0[0], cry.cur.pos[2] - p0[2]);
  if (d < 0.05) throw new Error('crystal not orbiting');
});

T('zoom clamp', () => {
  const c = mkCanvas(240, 260), ctx = stubCtx();
  const inst = SS3D.mount(c, 's', { ctx });
  inst.dist = 0.1; SS3D.frame(inst, 0.033);
  inst.dist = 99; SS3D.frame(inst, 0.033);
  if (!isFinite(inst.drawn)) throw new Error('bad render at extremes');
});

T('fallback to PNG when no 2d context', () => {
  const img = { style: {} };
  global.document.createElement = () => img;
  const parent = { replaceChild: (a, b) => { parent.swapped = a === img; } };
  const c = mkCanvas(200, 200); c.parentNode = parent;
  const r = SS3D.mount(c, 'g', {});
  if (r !== null) throw new Error('should return null');
  if (!parent.swapped) throw new Error('no img fallback');
  if (!/^data:image\/png;base64,/.test(img.src) && img.src.indexOf('guru-tutor.png') < 0) throw new Error('wrong src ' + img.src);
});

console.log(fail ? 'FAILURES: ' + fail : 'ALL ENGINE TESTS PASS (' + pass + ')');
process.exit(fail ? 1 : 0);
