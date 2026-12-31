/* v42 extras: intro splash, embedded display fonts + type report, Skully sound toggle, clean removals. */
const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs');
const { webcrypto } = require('crypto');
const html = fs.readFileSync(process.env.SS_TARGET || process.argv[2] || (__dirname + '/../index.html'), 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push('jsdomError: ' + e.message));
vc.on('error', (...a) => errors.push('console.error: ' + a.join(' ')));
const dom = new JSDOM(html, {
  url: 'https://arbazx1407.github.io/studysaathi/',
  runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
  beforeParse(w) {
    Object.defineProperty(w, 'crypto', { value: webcrypto, configurable: true });
    Object.defineProperty(w, 'isSecureContext', { value: true, configurable: true });
    if (!w.structuredClone) w.structuredClone = w.eval('(x)=>JSON.parse(JSON.stringify(x))');
    w.HTMLCanvasElement.prototype.getContext = () => null;
    w.print = () => {};
    w.HTMLDialogElement.prototype.close = function () { this.open = false; };
    w.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
    if (!w.matchMedia) w.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, onchange: null });
  }
});
const w = dom.window, d = w.document;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const click = sel => { const b = d.querySelector(sel); if (!b) throw new Error('no element ' + sel); b.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); return b; };
let pass = 0, fail = 0;
async function T(name, fn) { try { await fn(); console.log('PASS ' + name); pass++; } catch (e) { console.log('FAIL ' + name + ' :: ' + e.message); fail++; } }

setTimeout(async () => {
  await T('v42 intro splash (#teaIntro) shows then dismisses on click', async () => {
    const intro = d.getElementById('teaIntro');
    if (!intro) throw new Error('intro splash missing on boot');
    intro.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(150);
    if (d.getElementById('teaIntro')) throw new Error('intro not dismissed');
  });

  const nx = d.querySelector('button[data-a="next"]');
  if (nx) nx.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
  for (let i = 0; i < 8; i++) {
    const dn = d.querySelector('[data-a="tour:done"]');
    if (dn) { dn.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); break; }
    const nb = d.querySelector('[data-a="tour:next"]'); if (!nb) break;
    nb.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); await sleep(110);
  }
  for (let i = 0; i < 6; i++) { const f = d.getElementById('setup'); if (!f) break; f.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true })); await sleep(130); }
  await sleep(400);

  await T('v42 embedded display fonts + type picker + live report', async () => {
    const faces = (html.match(/@font-face/g) || []).length;
    if (faces < 8) throw new Error('font faces ' + faces);
    click('[data-a="Settings"]'); await sleep(250);
    const fp = d.querySelector('select[data-pick="font41"]');
    if (!fp || fp.options.length < 6) throw new Error('font picker options ' + (fp && fp.options.length));
    fp.value = 'Ethnocentric'; fp.dispatchEvent(new w.Event('change', { bubbles: true })); await sleep(250);
    if (w.eval('ui.font41') !== 'Ethnocentric') throw new Error('font not saved: ' + w.eval('ui.font41'));
    const rep = d.getElementById('activeType43');
    if (!rep || !/Orbitron|Ethnocentric/.test(rep.textContent)) throw new Error('type report missing: ' + (rep && rep.textContent));
    fp.value = 'Inter'; fp.dispatchEvent(new w.Event('change', { bubbles: true })); await sleep(200);
  });

  await T('v42 skFX42/motion system present and callable', () => {
    if (w.eval('typeof skFX42') !== 'function') throw new Error('skFX42 missing');
    if (w.eval('typeof skMotion42') !== 'function' && w.eval('typeof skMotion42') !== 'object') throw new Error('skMotion42 missing');
    w.eval('try{skFX42("wave")}catch(e){}');
  });

  await T('v42 clean removals: load41 gone, no dangling refs', () => {
    if (/\bload41\b/.test(html.replace(/@font-face/g, ''))) throw new Error('load41 reference remains');
    if (d.getElementById('load41')) throw new Error('#load41 element remains');
  });

  console.log('\n' + (errors.length ? 'RUNTIME ERRORS:\n' + errors.slice(0, 6).join('\n') : 'NO RUNTIME ERRORS'));
  console.log('V42EXTRA: ' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail || errors.length ? 1 : 0);
}, 1200);
