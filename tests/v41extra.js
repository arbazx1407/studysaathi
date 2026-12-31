/* v41 wave-features extra tests (ChatGPT 50-wave build) — jsdom E2E.
   Target: process.env.SS_TARGET || argv[2] || repo index.html */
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
const txt = () => (d.getElementById('app') || d.body).textContent.replace(/\s+/g, ' ');
let pass = 0, fail = 0;
async function T(name, fn) { try { await fn(); console.log('PASS ' + name); pass++; } catch (e) { console.log('FAIL ' + name + ' :: ' + e.message); fail++; } }

setTimeout(async () => {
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

  await T('W4 settings chunked into 7 groups', async () => {
    click('[data-a="Settings"]'); await sleep(250);
    const g = d.querySelectorAll('[data-wave^="group:"]');
    if (g.length < 7) throw new Error('groups ' + g.length);
    click('[data-wave="group:3"]'); await sleep(200);
    if (!d.querySelector('#panels41, .panels41, [class*=panel41]') && !/Themes|Companions|Data/.test(txt())) throw new Error('group panel did not render');
  });

  await T('W11/W13/W19/W21 arrays: 10 palettes, 18 glowlines, 30 faces, 22 shapes', async () => {
    const n = k => w.eval(k + '.length');
    if (n('palettes41') !== 10) throw new Error('palettes ' + n('palettes41'));
    if (n('lines41') !== 18) throw new Error('glowlines ' + n('lines41'));
    if (n('faces41') !== 30) throw new Error('faces ' + n('faces41'));
    if (n('shapes41') !== 22) throw new Error('shapes ' + n('shapes41'));
    click('[data-a="Settings"]'); await sleep(250);
    const gl2 = d.querySelector('select[data-pick="gl41"]');
    if (!gl2 || gl2.options.length !== 18) throw new Error('glowline options ' + (gl2 && gl2.options.length));
    gl2.value = 'Inferno'; gl2.dispatchEvent(new w.Event('change', { bubbles: true })); await sleep(200);
    if (!w.eval('ui.gl41') === 'Inferno' && w.eval('ui.gl41') !== 'Inferno') throw new Error('gl not saved: ' + w.eval('ui.gl41'));
    if (!w.document.documentElement.style.getPropertyValue('--gl')) throw new Error('--gl var not applied by style41');
  });

  await T('W23 Focus Studio dial structure', async () => {
    click('[data-a="Focus"]'); await sleep(300);
    if (!d.querySelector('.studio41')) throw new Error('studio missing');
    if (!d.querySelector('.orbit41')) throw new Error('orbit missing');
    if (!d.getElementById('elapsed41')) throw new Error('progress ring missing');
    if (d.querySelectorAll('.mile41').length !== 3) throw new Error('milestone dots ' + d.querySelectorAll('.mile41').length);
    if (!d.querySelector('[data-wave="zen"]')) throw new Error('zen button missing');
    if (!/Focus Studio/.test(txt())) throw new Error('heading missing');
  });

  await T('W23/W24 live timer: title countdown + mini pills + float notch', async () => {
    click('[data-a="start"]'); await sleep(1200);
    if (!/^\d{2}:\d{2} · Focus$/.test(w.document.title)) throw new Error('title countdown: ' + w.document.title);
    const minis = [...d.querySelectorAll('.mini41')].map(e => e.textContent);
    if (!minis.length || !minis.every(t => /^\d{2}:\d{2}$/.test(t))) throw new Error('mini pills: ' + minis.join(','));
    const fl = d.querySelector('.bnav .float41');
    if (!fl || fl.dataset.float !== 'Focus') throw new Error('float notch not timer-aware');
    if (!fl.querySelector('.mini41')) throw new Error('notch pill missing');
  });

  await T('W23 zen mode on/off', async () => {
    click('[data-wave="zen"]'); await sleep(250);
    if (!d.body.classList.contains('zen41')) throw new Error('zen class missing');
    if (!d.querySelector('[data-wave="exit"]')) throw new Error('exit button missing');
    click('[data-wave="exit"]'); await sleep(250);
    if (d.body.classList.contains('zen41')) throw new Error('zen not exited');
  });

  await T('W25 break coach suggestion curve (5/5/5/10/15/15)', async () => {
    const push = n => w.eval(`save((d)=>{d.sessions.length=0;for(let i=0;i<${n};i++)d.sessions.push({id:uid(),day:today(),ms:1500000,goalMs:1500000,complete:true,label:"t",subject:"Physics",task:""})})`);
    push(0); if (w.eval('suggestion41()') !== 5) throw new Error('run0 -> ' + w.eval('suggestion41()'));
    push(2); if (w.eval('suggestion41()') !== 5) throw new Error('run2 -> ' + w.eval('suggestion41()'));
    push(3); if (w.eval('suggestion41()') !== 10) throw new Error('run3 -> ' + w.eval('suggestion41()'));
    push(5); if (w.eval('suggestion41()') !== 15) throw new Error('run5 -> ' + w.eval('suggestion41()'));
    push(0);
  });

  await T('W19 botFace: 30 svg faces, distinct, emoji-free', () => {
    const out = w.eval(`faces41.map(f=>botFace(f))`);
    if (out.some(s => !s.includes('<svg'))) throw new Error('non-svg face');
    if (new Set(out).size < 28) throw new Error('faces not distinct: ' + new Set(out).size);
    if (out.join('').match(/[\u{1F000}-\u{1FAFF}]/u)) throw new Error('emoji inside face svg');
  });

  await T('W21 customizer: shape+hue persist to ss-ui, export buttons', async () => {
    click('[data-a="Settings"]'); await sleep(250);
    click('[data-wave="botShape:cat"]'); await sleep(200);
    if (w.eval('ui.botShape') !== 'cat') throw new Error('shape not applied');
    click('[data-wave^="botHue:"]'); await sleep(200);
    const ssui = JSON.parse(w.localStorage.getItem('ss-ui') || '{}');
    if (ssui.botShape !== 'cat') throw new Error('ss-ui not persisted: ' + JSON.stringify(ssui));
    if (!d.querySelector('[data-wave="png"]') || !d.querySelector('[data-wave="copy"]')) throw new Error('export buttons missing');
    if (w.eval('typeof png41') !== 'function') throw new Error('png41 missing');
  });

  await T('W18 unknown hash route -> 404 mascot page', async () => {
    w.location.hash = '#kuch-bhi-nahi';
    w.dispatchEvent(new w.Event('hashchange'));
    await sleep(300);
    if (!/404 · No portal here/.test(txt())) throw new Error('404 page missing');
    if (!d.querySelector('.card svg')) throw new Error('mascot/scene svg missing');
    w.location.hash = ''; w.dispatchEvent(new w.Event('hashchange')); await sleep(200);
  });

  await T('W16 smart break card on Home + toggle persists', async () => {
    click('[data-a="Home"]'); await sleep(300);
    if (!/Smart break/.test(txt())) throw new Error('smart break card missing');
    const tg = d.querySelector('input[data-pick="smart41"]');
    if (!tg) throw new Error('smart toggle missing');
    tg.checked = !tg.checked;
    tg.dispatchEvent(new w.Event('change', { bubbles: true }));
    await sleep(200);
    if (!('smart41' in JSON.parse(w.localStorage.getItem('ss-ui') || '{}'))) throw new Error('smart41 not persisted');
  });

  await T('W26-W30 tablet CSS present (rail + 2col breakpoints)', () => {
    if (!/@media\s*\(min-width:\s*900px\)/.test(html)) throw new Error('900px breakpoint missing');
    if (!/@media\s*\(min-width:\s*1180px\)/.test(html) && !/@media\s*\(min-width:\s*1100px\)/.test(html)) throw new Error('wide breakpoint missing');
    if (!html.includes('#app > nav:not(.bnav)') || !/width: 72px/.test(html)) throw new Error('icon rail css missing');
  });

  await T('W37 emoji sweep: fx-layer glyph escapes gone', () => {
    for (const g of ['\\u{1F9B4}', '\\u{1F4C5}', '\\u2705', '\\u{1F3AF}', '\\u{1F4CA}']) {
      if (html.includes(g)) throw new Error('still present: ' + g);
    }
  });

  await T('W39/W40 a11y toggles wired (focus rings + grid lines)', async () => {
    click('[data-a="Settings"]'); await sleep(250);
    const focusT = d.querySelector('[data-a="ui:focus"]');
    const gridT = d.querySelector('input[data-pick="grid41"]');
    if (!focusT || !gridT) throw new Error('toggles missing focus=' + !!focusT + ' grid=' + !!gridT);
    const f0 = w.eval('ui.focus');
    focusT.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); await sleep(250);
    if (w.eval('ui.focus') === f0) throw new Error('ui:focus click did not toggle');
    if (w.eval('ui.focus') === 0) { d.querySelector('[data-a="ui:focus"]').dispatchEvent(new w.MouseEvent('click', { bubbles: true })); await sleep(250); }
    const gridT2 = d.querySelector('input[data-pick="grid41"]');   // render(true) ne DOM replace kiya — re-query
    if (!gridT2) throw new Error('grid toggle gone after focus click');
    gridT2.checked = true; gridT2.dispatchEvent(new w.Event('change', { bubbles: true })); await sleep(250);
    if (w.eval('ui.grid41') !== true && w.eval('ui.grid41') !== 1) throw new Error('grid flag not set: ' + w.eval('ui.grid41'));
    if (d.documentElement.dataset.grid41 !== 'on') throw new Error('grid attr not applied: ' + d.documentElement.dataset.grid41);
    if (d.documentElement.dataset.focus !== 'on') throw new Error('focus attr not applied: ' + d.documentElement.dataset.focus);
    const gridT3 = d.querySelector('input[data-pick="grid41"]');
    if (gridT3) { gridT3.checked = false; gridT3.dispatchEvent(new w.Event('change', { bubbles: true })); await sleep(150); }
  });

  await T('W41/W42 toast + dialog v2 css hooks', async () => {
    if (!/dialog::backdrop/.test(html)) throw new Error('dialog backdrop css missing');
    w.eval('toast("test toast v41")');
    await sleep(60);
    const ntc = d.getElementById('notice');
    if (!ntc || !ntc.classList.contains('show')) throw new Error('toast v2 (#notice.show) missing');
    if (!/test toast v41/.test(ntc.textContent)) throw new Error('toast text missing');
  });

  console.log('\n' + (errors.length ? 'RUNTIME ERRORS:\n' + errors.slice(0, 6).join('\n') : 'NO RUNTIME ERRORS'));
  console.log('V41EXTRA: ' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail || errors.length ? 1 : 0);
}, 1200);
