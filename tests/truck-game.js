/* Pahaadi Truck headless gameplay test (jsdom + validating canvas stub).
 * Canvas stub browser-spec jaisa addColorStop colors validate karta hai —
 * numeric/invalid color par SyntaxError, jo real browser me throw hota hai. */
const fs = require('fs');
const path = require('path');
const { JSDOM } = require(path.join(__dirname, 'node_modules', 'jsdom'));

const file = process.env.TRUCK_TARGET || path.join(__dirname, '..', 'truck', 'index.html');
const html = fs.readFileSync(file, 'utf8');

let pass = 0, fail = 0;
function T(name, fn) { try { fn(); console.log('PASS ' + name); pass++; } catch (e) { console.log('FAIL ' + name + ' :: ' + e.message); fail++; } }
function assert(c, m) { if (!c) throw new Error(m); }

const COLOR = /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
function makeCtx() {
  const grad = () => ({ addColorStop(p, c) {
    if (typeof c !== 'string' || !(COLOR.test(c) || /^rgba?\(/.test(c))) throw new SyntaxError('addColorStop invalid color: ' + c);
    if (!(p >= 0 && p <= 1)) throw new SyntaxError('addColorStop offset: ' + p);
  } });
  const noop = () => {};
  return {
    scale: noop, save: noop, restore: noop, translate: noop, rotate: noop,
    fillRect: noop, clearRect: noop, strokeRect: noop, beginPath: noop, moveTo: noop,
    lineTo: noop, closePath: noop, fill: noop, stroke: noop, arc: noop, ellipse: noop,
    quadraticCurveTo: noop, fillText: noop, strokeText: noop,
    measureText: () => ({ width: 10 }),
    createLinearGradient: grad, createRadialGradient: grad, createPattern: () => ({}),
    fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, font: '', textAlign: 'left',
    globalAlpha: 1, globalCompositeOperation: 'source-over', lineJoin: '', lineCap: '',
  };
}

const swCalls = [];
const errors = [];
const dom = new JSDOM(html, {
  runScripts: 'dangerously',
  url: 'https://example.org/truck/',
  beforeParse(w) {
    w.__q = []; w.__qid = 0; w.__hidden = false;
    Object.defineProperty(w.document, 'hidden', { configurable: true, get: () => w.__hidden === true });
    Object.defineProperty(w.document, 'visibilityState', { configurable: true, get: () => (w.__hidden ? 'hidden' : 'visible') });
    w.matchMedia = w.matchMedia || ((q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, onchange: null }));
    w.requestAnimationFrame = (cb) => { w.__q.push(cb); return ++w.__qid; };
    w.cancelAnimationFrame = () => {};
    w.HTMLCanvasElement.prototype.getContext = function () { this.__ctx ||= makeCtx(); return this.__ctx; };
    Object.defineProperty(w.navigator, 'serviceWorker', { value: { register: (u, o) => { swCalls.push([u, o]); return Promise.resolve({}); } }, configurable: true });
    w.addEventListener('error', (e) => errors.push(String(e.message)));
  },
});
const w = dom.window, d = w.document;
const step = (n, dtms) => { for (let i = 0; i < n; i++) { const q = w.__q.splice(0); w.__t = (w.__t || w.performance.now() + 16.7) + (dtms || 16.7); for (const cb of q) cb(w.__t); } };
const G = () => w.eval('({st:G.st,d:G.d,v:G.v,ox:G.ox,fuel:G.fuel,cargo:G.cargo})');

T('boot: no runtime errors, canvas guard present', () => {
  step(3);
  assert(errors.length === 0, 'boot errors: ' + errors.slice(0, 3).join(' | '));
  assert(/if \(!ctx\)/.test(html), 'ctx null-guard missing');
});
T('SW registered with updateViaCache none (W843)', () => {
  assert(swCalls.length === 1 && swCalls[0][0] === 'sw.js', 'register call: ' + JSON.stringify(swCalls));
  assert(swCalls[0][1] && swCalls[0][1].updateViaCache === 'none', 'updateViaCache missing');
});
T('start button begins a run and hides overlay', () => {
  d.querySelector('#go').click(); step(2);
  assert(G().st === 'run', 'state ' + G().st);
  assert(d.querySelector('#start').hidden === true, 'start overlay visible');
});
T('300 frames: distance grows, no NaN, speed sane', () => {
  step(300);
  const g = G();
  assert(g.st === 'run', 'died early: ' + g.st);
  assert(g.d > 1000, 'distance too small: ' + g.d);
  assert(Number.isFinite(g.d) && Number.isFinite(g.ox) && Number.isFinite(g.v), 'NaN in state');
  assert(g.v > 100 && g.v <= 940, 'speed out of range: ' + g.v);
});
T('holding one direction eventually runs off the cliff', () => {
  const ev = new w.KeyboardEvent('keydown', { key: 'ArrowLeft' });
  let guard = 0;
  while (G().st === 'run' && guard++ < 6000) { w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowLeft' })); step(4); }
  assert(['fall', 'over'].includes(G().st), 'never left the road, state ' + G().st);
  step(120);   // fall animation → over
  assert(G().st === 'over', 'fall did not resolve to over');
  assert(/khai/i.test(d.querySelector('#why').textContent), 'reason not cliff: ' + d.querySelector('#why').textContent);
  assert(d.querySelector('#over').hidden === false, 'game-over overlay hidden');
});
T('best score persisted to localStorage', () => {
  assert(w.localStorage.getItem('truck.best') !== null, 'truck.best missing');
  assert(+w.localStorage.getItem('truck.runs') >= 1, 'runs counter missing');
});
T('restart + fuel-exhaustion game over path', () => {
  w.dispatchEvent(new w.KeyboardEvent('keyup', { key: 'ArrowLeft' }));   // cliff-test ka stuck key release
  d.querySelector('#again').click(); step(2);
  assert(G().st === 'run', 'restart failed');
  w.eval('G.fuel = 0.4; G.v = 5;');
  step(240);
  assert(G().st === 'over', 'fuel path did not end run: ' + G().st);
  assert(/Fuel/i.test(d.querySelector('#why').textContent), 'reason not fuel: ' + d.querySelector('#why').textContent);
});
T('pause via tab-hidden (visibilitychange) + resume button', () => {
  d.querySelector('#again').click(); step(2);
  w.__hidden = true; d.dispatchEvent(new w.Event('visibilitychange'));
  assert(G().st === 'pause', 'not paused');
  assert(d.querySelector('#pause').hidden === false, 'pause overlay hidden');
  d.querySelector('#resume').click(); step(2);
  assert(G().st === 'run', 'resume failed');
  w.__hidden = false;
});
T('mute toggle persists (M key)', () => {
  w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'm' }));
  assert(w.localStorage.getItem('truck.mute') === '1', 'mute not stored');
  w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'm' }));
  assert(w.localStorage.getItem('truck.mute') === '0', 'unmute not stored');
});
T('600 frames mixed steering: no crash, colors all valid (spec-validating stub)', () => {
  for (let i = 0; i < 600; i++) {
    if (i % 40 === 0) w.dispatchEvent(new w.KeyboardEvent('keydown', { key: i % 80 === 0 ? 'ArrowLeft' : 'ArrowRight' }));
    if (i % 40 === 20) w.dispatchEvent(new w.KeyboardEvent('keyup', { key: i % 80 === 20 ? 'ArrowLeft' : 'ArrowRight' }));
    if (G().st === 'over') { d.querySelector('#again').click(); }
    step(1);
  }
  assert(errors.length === 0, 'runtime errors: ' + errors.slice(0, 3).join(' | '));
});

console.log(`\n[truck-game] ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
