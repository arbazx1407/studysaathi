const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs');
const html = fs.readFileSync(process.env.SS_TARGET || process.argv[2] || (__dirname + '/../index.html'), 'utf8');
const { webcrypto } = require('crypto');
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
  w.print = () => { w.__printed = true; };
  w.HTMLDialogElement.prototype.close = function(){ this.open = false; };
  w.HTMLDialogElement.prototype.showModal = function(){ this.open = true; };

    if (!w.matchMedia) w.matchMedia = (q) => ({ matches: false, media: q, addListener(){}, removeListener(){}, addEventListener(){}, removeEventListener(){}, onchange: null });
  }
});
const w = dom.window, d = w.document;
const click = (sel) => { const b = d.querySelector(sel); if (!b) throw new Error('no element ' + sel); b.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); return b; };
const txt = () => (d.getElementById('app') || d.body).innerHTML;
const T = async (name, fn) => { try { await fn(); console.log('PASS', name); } catch (e) { console.log('FAIL', name, '-', e.message); process.exitCode = 1; } };
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));

setTimeout(async () => {
  await T('onboarding hero + 5 steps', async () => {
    const nx = d.querySelector('button[data-a="next"]');
    if (nx) nx.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    for (let i = 0; i < 6; i++) {
      const f = d.getElementById('setup');
      if (!f) break;
      f.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
      await sleep(120);
    }
    if (d.getElementById('setup')) throw new Error('stuck on setup: ' + (d.querySelector('output')||{}).textContent);
  });
  await T('v39 offline: no external network deps', () => {
    const refs = html.match(/(?:src|href)="(https?:)?\/\/[^"]+"/g) || [];
    const bad = refs.filter(r => /^src=/.test(r) || !/w3\.org|scripts\.sil\.org|github\.com\/itfoundry|arbazx1407\.github\.io/.test(r));
    if (bad.length) throw new Error('external refs: ' + bad.join(', '));
    if (!/@font-face/.test(html)) throw new Error('embedded fonts missing');
    if (/cdn\.|unpkg|jsdelivr|googleapis/.test(html)) throw new Error('CDN reference found');
  });
  await T('v39 embedded artwork is a valid decodable image (PNG→WebP v44)', () => {
    const art = w.eval('offlineArt');
    for (const k of ['guru', 'manager']) {
      if (!/^data:image\/(png|webp);base64,[A-Za-z0-9+/=\s]{1000,}$/.test(art[k])) throw new Error(k + ' art not a png/webp data uri');
      const bin = w.eval("atob(offlineArt." + k + ".split(',')[1].replace(/\\s/g,''))");
      const isPng = bin.charCodeAt(0) === 0x89 && bin.substr(1, 3) === 'PNG';
      const isWebp = bin.substr(0, 4) === 'RIFF' && bin.substr(8, 4) === 'WEBP';
      if (!isPng && !isWebp) throw new Error(k + ' not a real PNG/WebP (bad magic bytes)');
      if (bin.length < 10000) throw new Error(k + ' art suspiciously small: ' + bin.length);
    }
  });
  await T('v39 manifest + PWA shell intact', () => {
    if (!/<link rel="manifest" href="manifest.webmanifest">/.test(html)) throw new Error('manifest link missing');
    if (!/<meta name="theme-color"/.test(html)) throw new Error('theme-color missing');
    if (/foreignObject/.test(html)) throw new Error('stray foreignObject left in markup');
    if (!/serviceWorker/.test(html)) throw new Error('sw registration missing');
    if (!/hostname==="arbazx1407.github.io"/.test(html)) throw new Error('sw not gated to production host');
  });
  await T('v39 BANK 247 + 40 numericals well-formed', () => {
    const total = w.eval('BANK.length');
    if (total !== 247) throw new Error('total ' + total);
    const nums = w.eval('numericals.length');
    if (nums !== 40) throw new Error('numericals ' + nums);
    const bad = w.eval("numericals.filter(function(q){return !(q.length>=5 && Array.isArray(q[2]) && q[2].length===4 && q[3]>=0 && q[3]<4 && typeof q[4]==='string' && q[4].length>5);}).length");
    if (bad) throw new Error('malformed numericals ' + bad);
    const dupes = w.eval("numericals.length - new Set(numericals.map(function(q){return q[1];})).size");
    if (dupes) throw new Error('duplicate numerical questions ' + dupes);
  });
  await T('v39 step-by-step solutions map covers lab', () => {
    const n = w.eval('steps26.size');
    if (n < 30) throw new Error('steps26 only ' + n + ' entries');
    const missing = w.eval("numericals.filter(function(q){return !steps26.has(q[1]);}).length");
    if (missing) throw new Error(missing + ' numericals without steps');
    const sample = w.eval('steps26.get(numericals[0][1])');
    if (!sample || typeof sample !== 'object') throw new Error('solution missing for first numerical');
    for (const f of ['given', 'find', 'formula', 'calc', 'tip'])
      if (typeof sample[f] !== 'string' || sample[f].length < 3) throw new Error('solution field ' + f + ' bad');
    const incomplete = w.eval("numericals.filter(function(q){var s=steps26.get(q[1]);return !s||!s.formula||!s.calc;}).length");
    if (incomplete) throw new Error(incomplete + ' solutions incomplete');
  });
  await T('v39 Numerical Lab tab renders sets', async () => {
    click('[data-a="Practice"]'); await sleep(180);
    click('[data-a="pt:Lab"]'); await sleep(200);
    const h = txt();
    if (!/Numerical Lab/.test(h)) throw new Error('lab heading missing');
    for (let i = 0; i < 5; i++) if (!d.querySelector('[data-a="lab26:' + i + '"]')) throw new Error('lab set button ' + i + ' missing');
    click('[data-a="lab26:0"]'); await sleep(220);
    const q = w.eval('qz && qz.qs ? qz.qs.length : -1');
    if (q !== 8) throw new Error('lab set question count ' + q);
    if (w.eval('page') !== 'Practice') throw new Error('lab did not stay on practice');
  });
  await T('v39 quiz answers + solution steps render', async () => {
    const before = w.eval('qz.i');
    const opts = d.querySelectorAll('[data-a^="qz:"]');
    if (opts.length !== 4) throw new Error('answer options ' + opts.length);
    if (!d.querySelector('.hint26 summary')) throw new Error('guru hint missing before answering');
    const correct = w.eval('qz.qs[qz.i][3]');
    d.querySelector('[data-a="qz:' + correct + '"]').dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    await sleep(220);
    const h = txt();
    if (w.eval('qz.sel') !== correct) throw new Error('selection not recorded');
    if (!/Sahi!/.test(h)) throw new Error('correct-answer feedback missing');
    const steps = d.querySelectorAll('.steps26 li');
    if (steps.length !== 5) throw new Error('solution steps ' + steps.length);
    if (!/Formula/.test(h) || !/Substitution/.test(h)) throw new Error('step labels missing');
    if (!d.querySelector('[data-a="qznext"]')) throw new Error('next-question button missing');
    if (before !== 0) throw new Error('expected first question');
  });
  await T('v39 Reference tab: notes + formulas + pcb', async () => {
    click('[data-a="pt:Reference"]'); await sleep(220);
    const h = txt();
    if (!/Notes|formula|Formula/i.test(h)) throw new Error('reference content missing');
    if (d.querySelectorAll('.card').length < 3) throw new Error('reference cards too few');
  });
  await T('v39 home exam countdown banner', async () => {
    click('[data-a="Home"]'); await sleep(220);
    if (w.eval('typeof countdown26') !== 'function') throw new Error('countdown26 missing');
    const frag = w.eval('countdown26()');
    if (!/count26/.test(frag)) throw new Error('countdown markup missing');
    if (/<\/?script/i.test(frag)) throw new Error('unsafe markup in countdown');
  });
  await T('v39 Studies nav + More sheet', async () => {
    if (!d.querySelector('[data-a="Studies"]')) throw new Error('Studies nav button missing');
    click('[data-a="Studies"]'); await sleep(220);
    if (!/<h1>Studies<\/h1>/.test(txt())) throw new Error('Studies page did not render');
    click('.bnav button[data-a="More"]'); await sleep(220);
    if (!d.querySelector('dialog[open]')) throw new Error('more sheet not open');
    const sheet = d.querySelector('dialog[open]').innerHTML;
    if (!/Studies/.test(sheet)) throw new Error('Studies button missing from sheet');
    w.eval("document.querySelector('dialog[open]').close()");
    await sleep(150);
  });
  await T('v39 route change scrolls to top + hash routes', async () => {
    if (w.eval('HASHMAP["#skully"]') !== 'Skelly') throw new Error('#skully route missing');
    if (w.eval('HASHMAP["#guru"]') !== 'Guru') throw new Error('#guru route missing');
    const keys = w.eval('Object.keys(HASHMAP).length');
    if (keys < 8) throw new Error('hashmap too small: ' + keys);
    w.eval('document.scrollingElement && (document.scrollingElement.scrollTop = 400)');
    click('[data-a="Analytics"]'); await sleep(200);
    const st = w.eval('document.scrollingElement ? document.scrollingElement.scrollTop : 0');
    if (st !== 0) throw new Error('scroll not reset on route change: ' + st);
  });
  await T('v39 free time uses buffer-aware windows', () => {
    if (w.eval('typeof windowsFor') !== 'function') throw new Error('windowsFor missing');
    const k = w.eval('skelStats()');
    if (typeof k.free !== 'number' || k.free < 0) throw new Error('bad free time ' + k.free);
    if (typeof k.health !== 'number' || k.health < 0 || k.health > 100) throw new Error('bad health ' + k.health);
    const buf = w.eval('db.academic.buffer');
    if (typeof buf !== 'number') throw new Error('academic.buffer missing from schema');
    const wins = w.eval('windowsFor(today(), tasks(today()), db.academic.buffer).length');
    if (typeof wins !== 'number') throw new Error('windowsFor broken');
  });
  await T('v39 backup schema tolerance + export payload', async () => {
    if (w.eval('typeof loadBackup') !== 'function') throw new Error('loadBackup missing');
    if (!/payload\.schemaVersion === 3 && payload\.data\?\.schemaVersion === 6/.test(html)) throw new Error('legacy schema-3 tolerance missing');
    if (!/schemaVersion: data\.schemaVersion/.test(html)) throw new Error('export no longer stamps live schema version');
    const fresh = w.eval('(function(){var d=fresh();return d.schemaVersion;})()');
    if (fresh !== 6) throw new Error('fresh() schemaVersion ' + fresh);
    const live = w.eval('db.schemaVersion');
    if (live !== 6) throw new Error('live db schemaVersion ' + live);
    const mig = w.eval("(function(){var d=fresh();d.schemaVersion=3;delete d.frz;return migrate(d).schemaVersion;})()");
    if (mig !== 6) throw new Error('migrate from 3 gave ' + mig);
  });
  await T('v39 3D skully scene API present', async () => {
    for (const fn of ['mountSk', 'skStage', 'skReadout', 'skBrief', 'shuffle26', 'labView', 'questionView']) {
      if (w.eval('typeof ' + fn) !== 'function') throw new Error(fn + ' missing');
    }
    click('[data-a="Skelly"]'); await sleep(260);
    if (!/Skully|Skelly/.test(txt())) throw new Error('manager page heading missing');
    if (!d.querySelector('.skLayout')) throw new Error('skully layout missing');
  });
  await T('v39 no emoji regression beyond v38 baseline', () => {
    const n39 = (html.match(/\\u\{1F[0-9A-F]{3}\}/g) || []).length;
    if (n39 > 40) throw new Error('emoji escapes grew: ' + n39);
  });
  console.log(errors.length ? 'RUNTIME ERRORS:\n' + errors.join('\n') : 'NO RUNTIME ERRORS');
  process.exit(errors.length ? 1 : 0);
}, 1200);
