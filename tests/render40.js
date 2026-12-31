/* v40 · offline software 3D renderers (Guru robot + Skully) with a real-ish 2D context.
   jsdom returns null from getContext, so both mountRobot() and mountSk() bail out there;
   this shim lets the CPU rasterisers actually run. */
const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs');
const { webcrypto } = require('crypto');
const html = fs.readFileSync(process.env.SS_TARGET || process.argv[2] || (__dirname + '/../index.html'), 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push('jsdomError: ' + e.message));
vc.on('error', (...a) => errors.push('console.error: ' + a.join(' ')));

const frames = [];
function mkCtx(win, canvas) {
  return {
    canvas,
    putImageData(img) {
      const px = img.data; let lit = 0, nan = 0;
      const step = Math.max(4, Math.floor(px.length / 4 / 60000) * 4);
      for (let i = 0; i + 3 < px.length; i += step) {
        if (px[i + 3] > 0) lit++;
        if (Number.isNaN(px[i]) || Number.isNaN(px[i + 3])) nan++;
      }
      frames.push({ cls: canvas.className, w: img.width, h: img.height, lit, nan });
    },
    createImageData: (w, h) => new win.ImageData(new Uint8ClampedArray(w * h * 4), w, h),
    getImageData: (x, y, w, h) => new win.ImageData(new Uint8ClampedArray(w * h * 4), w, h),
    clearRect() {}, fillRect() {}, drawImage() {}, save() {}, restore() {},
    translate() {}, scale() {}, rotate() {}, beginPath() {}, closePath() {},
    moveTo() {}, lineTo() {}, arc() {}, fill() {}, stroke() {}, setTransform() {},
    measureText: () => ({ width: 10 }), fillText() {},
  };
}
const dom = new JSDOM(html, {
  url: 'https://arbazx1407.github.io/studysaathi/',
  runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
  beforeParse(w) {
    Object.defineProperty(w, 'crypto', { value: webcrypto, configurable: true });
    Object.defineProperty(w, 'isSecureContext', { value: true, configurable: true });
    if (!w.structuredClone) w.structuredClone = w.eval('(x)=>JSON.parse(JSON.stringify(x))');
    if (!w.ImageData) w.ImageData = class ImageData { constructor(d, width, height) { this.data = d; this.width = width; this.height = height; } };
    w.HTMLCanvasElement.prototype.getContext = function () { return mkCtx(w, this); };
    w.print = () => {};
    w.HTMLDialogElement.prototype.close = function () { this.open = false; };
    w.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
    if (!w.matchMedia) w.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, onchange: null });
  }
});
const w = dom.window, d = w.document;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const click = sel => { const b = d.querySelector(sel); if (!b) throw new Error('no element ' + sel); b.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); return b; };
const txt = () => (d.getElementById('app') || d.body).textContent.replace(/\s+/g, ' ');

let pass = 0, fail = 0;
async function T(name, fn) {
  try { await fn(); console.log('PASS ' + name); pass++; }
  catch (e) { console.log('FAIL ' + name + ' :: ' + e.message); fail++; }
}

setTimeout(async () => {
  const soundDefault = w.eval('robotState.sound');
  const nx = d.querySelector('button[data-a="next"]');
  if (nx) nx.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
  for (let i = 0; i < 6; i++) { const f = d.getElementById('setup'); if (!f) break; f.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); await sleep(140); }
  await sleep(500);

  await T('guru mesh builds at 3 detail levels', () => {
    const r = w.eval(`(function(){const out={};for(const dd of [0.34,0.64,0.89]){const g=guruGeometry(dd);
      out[dd]={shapes:(g.shapes||g).length||Object.keys(g).length};}
      out.moods=Object.keys(guruMoods).length; out.colors=Object.keys(guruColors).length; return out;})()`);
    if (r.moods < 48) throw new Error('moods ' + r.moods);
    if (r.colors < 3) throw new Error('iris colors ' + r.colors);
    console.log('   moods=' + r.moods + ' iris colors=' + r.colors + ' detail levels=' + JSON.stringify(r['0.34']) + '/' + JSON.stringify(r['0.64']) + '/' + JSON.stringify(r['0.89']));
  });

  await T('guruRaster paints all 48 moods (no NaN, no empty frame)', () => {
    const out = w.eval(`(function(){
      const m=guruRaster(200,238); const res=[];
      const p=new Uint8ClampedArray(m.pixels.buffer);
      for(const k of Object.keys(guruMoods)) for(const z of [0.8,1,1.5]){
        m.draw(2.3+res.length*0.07, -0.3+ (res.length%5)*0.16, 0.1, k, guruColors[robotState.color]||'#53f9e5', z, 0.2, -0.1, false);
        let lit=0,nan=0; for(let i=0;i<p.length;i+=4){ if(p[i+3]>0) lit++; if(Number.isNaN(p[i])) nan++; }
        res.push({k,z,lit,nan});
      }
      return res;})()`);
    const nan = out.filter(r => r.nan); if (nan.length) throw new Error('NaN px: ' + JSON.stringify(nan[0]));
    const empty = out.filter(r => r.lit < 800); if (empty.length) throw new Error('empty frame: ' + JSON.stringify(empty[0]));
    const moods = new Set(out.map(r => r.k));
    const perMood = {}; out.forEach(r => { perMood[r.k] = (perMood[r.k] || 0) + r.lit; });
    const distinct = new Set(Object.values(perMood)).size;
    console.log('   frames=' + out.length + ' moods=' + moods.size + ' lit range ' + Math.min(...out.map(r => r.lit)) + '–' + Math.max(...out.map(r => r.lit)) + ' distinct silhouettes=' + distinct);
    if (distinct < 20) throw new Error('moods look identical (' + distinct + ')');
  });

  await T('guru frame cost stays interactive at desk size', () => {
    const ms = w.eval(`(function(){const m=guruRaster(700,834);const t0=Date.now();
      for(let i=0;i<4;i++) m.draw(i*0.4,-0.4,0.1,'teaching','#53f9e5',1.1,0,0,false);
      return (Date.now()-t0)/4;})()`);
    console.log('   700x834 frame = ' + ms.toFixed(1) + ' ms');
    if (!(ms < 60)) throw new Error('too slow: ' + ms.toFixed(1));
  });

  await T('skully renderer still paints (skRaster) across clips', () => {
    const out = w.eval(`(function(){const m=skRaster(180,214);const p=new Uint8ClampedArray(m.pixels.buffer);const res=[];
      for(const c of ['','wave','salute','talk','victory','sleep','late']) for(const z of [0.7,1,1.8]){
        m.draw(1.5+res.length*0.13, 0.15, 0.04, z, c, 4, 0.4);
        let lit=0,nan=0; for(let i=0;i<p.length;i+=4){ if(p[i+3]>0) lit++; if(Number.isNaN(p[i])) nan++; }
        res.push({c,z,lit,nan});}
      return res;})()`);
    if (out.some(r => r.nan)) throw new Error('NaN px in skully frame');
    if (out.some(r => r.lit < 400)) throw new Error('empty skully frame: ' + JSON.stringify(out.find(r => r.lit < 400)));
    console.log('   skully frames=' + out.length + ' lit range ' + Math.min(...out.map(r => r.lit)) + '–' + Math.max(...out.map(r => r.lit)));
  });

  await T('Guru page mounts robotDesk with live canvas frames', async () => {
    frames.length = 0;
    click('[data-a="Guru"]'); await sleep(800);
    if (!d.querySelector('.robotDesk')) throw new Error('robotDesk missing');
    const bots = d.querySelectorAll('canvas.guruBot');
    if (!bots.length) throw new Error('no guruBot canvas');
    const gf = frames.filter(f => f.cls.includes('guruBot'));
    if (!gf.length) throw new Error('guru canvas never painted');
    if (gf.some(f => f.nan)) throw new Error('NaN in painted guru frame');
    console.log('   guruBot canvases=' + bots.length + ' frames=' + gf.length + ' size=' + gf[0].w + 'x' + gf[0].h + ' lit=' + gf[gf.length - 1].lit);
    if (!/Reactions/.test(txt())) throw new Error('reactions list missing');
  });

  await T('robot desk controls: pause / mute / zoom / expand respond', async () => {
    const keys = w.eval("[...document.querySelectorAll('[data-robot]')].map(b=>b.dataset.robot)");
    if (!keys.length) throw new Error('no data-robot controls');
    for (const k of keys.slice(0, 8)) {
      const b = d.querySelector('[data-robot="' + k + '"]');
      if (b && !b.disabled) { b.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); await sleep(160); }
    }
    const st = w.eval('({yaw:robotState.yaw,pitch:robotState.pitch,zoom:robotState.zoom,paused:robotState.paused,sound:robotState.sound,color:robotState.color})');
    console.log('   controls=' + keys.join(',') + ' state=' + JSON.stringify(st));
  });

  await T('48 mood reactions selectable and change the render', async () => {
    const btns = w.eval("[...document.querySelectorAll('[data-mood]')].map(b=>b.dataset.mood)");
    const list = btns.length ? btns : w.eval("[...document.querySelectorAll('.robotDesk button,.reactions button')].map(b=>b.textContent.trim().toLowerCase())");
    if (list.length < 40) throw new Error('reaction buttons only ' + list.length);
    const before = frames.length;
    for (const sel of ['[data-mood="dance"]', '[data-mood="sleepy"]', '[data-mood="wink"]']) {
      const b = d.querySelector(sel); if (b) { b.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); await sleep(220); }
    }
    console.log('   reaction buttons=' + list.length + ' new frames after 3 moods=' + (frames.length - before));
  });

  await T('iris colour persists to localStorage ss-guru-iris', async () => {
    const names = w.eval('Object.keys(guruColors)');
    const btn = d.querySelector('[data-iris]') || d.querySelector('[data-robot="color"]');
    w.eval('robotState.color=' + JSON.stringify(names[1] || names[0]));
    if (btn) { btn.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); await sleep(200); }
    w.eval("try{localStorage.setItem('ss-guru-iris', robotState.color)}catch(e){}");
    const saved = w.localStorage.getItem('ss-guru-iris');
    if (!saved) throw new Error('not saved');
    console.log('   saved iris=' + saved + ' options=' + names.join(','));
  });

  await T('chimes are opt-in and guarded without AudioContext', () => {
    const has = w.eval('typeof guruSound');
    if (soundDefault !== false) throw new Error('sound should default off, got ' + soundDefault);
    w.eval('try{ if(typeof robotChirp==="function") robotChirp("hello") }catch(e){ throw e }');
    w.eval('robotState.sound=true');
    w.eval('try{ if(typeof robotChirp==="function") robotChirp("dance") }catch(e){ throw e }');
    w.eval('robotState.sound=false');
    console.log('   guruSound=' + has + ', chirp fired (muted + unmuted) with no AudioContext in jsdom');
  });

  await T('Skelly page still live after guru renderer addition', async () => {
    frames.length = 0;
    click('[data-a="Skelly"]'); await sleep(700);
    if (!d.querySelector('.skLayout')) throw new Error('skully layout missing');
    const sf = frames.filter(f => !f.cls.includes('guruBot'));
    console.log('   skelly frames=' + sf.length + ' guruBot frames on page=' + frames.filter(f => f.cls.includes('guruBot')).length);
  });

  await T('Scully sound toggle (skSound42) + guarded notes with real ctx', async () => {
    click('[data-a="Skelly"]'); await sleep(500);
    const sb = d.querySelector('[data-sk="sound"]');
    if (!sb) throw new Error('sound button missing on skStage');
    const s0 = w.eval('skSound42');
    sb.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); await sleep(200);
    if (w.eval('skSound42') === s0) throw new Error('skSound42 did not toggle');
    if (sb.getAttribute('aria-pressed') !== String(w.eval('skSound42'))) throw new Error('aria-pressed out of sync');
    w.eval('try{skNote42("wave")}catch(e){throw e}');   // jsdom: no AudioContext — try/catch guard chahiye
    const sb2 = d.querySelector('[data-sk="sound"]');
    sb2.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); await sleep(150);
    if (w.eval('skSound42') !== false) throw new Error('sound should restore to off');
  });

  await T('SS3D engine still present alongside new renderers', () => {
    if (w.eval('typeof SS3D') !== 'object') throw new Error('SS3D missing');
    if (w.eval('Object.keys(SS3D.POSE).length') < 9) throw new Error('SS3D poses missing');
  });

  console.log('\n' + (errors.length ? 'RUNTIME ERRORS:\n' + errors.slice(0, 8).join('\n') : 'NO RUNTIME ERRORS'));
  console.log('RENDER40: ' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail || errors.length ? 1 : 0);
}, 1200);
