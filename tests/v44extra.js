/* v44 extras: art compression (P4 budget ≤400 KB), sw precache hygiene,
 * typography token scale + z-index scale locks (academy W101–W139, W275, W760).
 * Static-source assertions — no jsdom needed. */
const fs = require('fs');
const path = require('path');
const target = process.env.SS_TARGET || process.argv[2] || path.join(__dirname, '..', 'index.html');
const raw = fs.readFileSync(target, 'utf8');
const root = path.join(__dirname, '..');
const swPath = [path.join(path.dirname(target), 'sw.js'), path.join(root, 'sw.js')]
  .find(p => { try { fs.accessSync(p); return true; } catch { return false; } });
const sw = swPath ? fs.readFileSync(swPath, 'utf8') : '';

let pass = 0, fail = 0;
function T(name, fn) { try { fn(); console.log('PASS ' + name); pass++; } catch (e) { console.log('FAIL ' + name + ' :: ' + e.message); fail++; } }
function assert(c, m) { if (!c) throw new Error(m); }

/* --- CSS-only view of the file (style blocks, comments stripped) --- */
const styles = [...raw.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n')
  .replace(/\/\*[\s\S]*?\*\//g, '');

/* 1 · legacy PNG data-URI art fully migrated */
T('no legacy data:image/png;base64 art remains', () => {
  assert(!/data:image\/png;base64,/.test(raw), 'found data:image/png;base64 blob');
});

/* 2 · exactly two inline art blobs, now WebP */
T('exactly 2 inline webp art blobs', () => {
  const n = (raw.match(/data:image\/webp;base64,[A-Za-z0-9+/=]+/g) || []).length;
  assert(n === 2, 'expected 2 webp blobs, got ' + n);
});

/* 3 · P4 budget: decoded inline art ≤ 400 KB (was 801,582 B) */
T('inline art decoded ≤ 400 KB (P4 budget)', () => {
  const blobs = [...raw.matchAll(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/g)].map(m => m[1]);
  const bytes = blobs.reduce((a, b) => a + Math.floor(b.length * 3 / 4), 0);
  assert(bytes <= 400000, 'art bytes ' + bytes + ' > 400000');
});

/* 4 · on-disk art mirrors the inline blobs as .webp; fat .png dupes removed */
T('assets/*.webp present, assets/*.png dupes removed', () => {
  for (const f of ['assets/guru-tutor.webp', 'assets/skelly-manager.webp'])
    assert(fs.existsSync(path.join(root, f)), f + ' missing');
  for (const f of ['assets/guru-tutor.png', 'assets/skelly-manager.png'])
    assert(!fs.existsSync(path.join(root, f)), f + ' should be gone (801 KB dead weight)');
});

/* 5 · service worker must not precache files the app never fetches */
T('sw.js PRE list has no unreferenced asset duplicates', () => {
  const pre = (sw.match(/const PRE = \[([^\]]*)\]/) || [, ''])[1];
  assert(pre && !/assets\//.test(pre), 'PRE still precaches assets/: ' + pre);
  assert(/manifest\.webmanifest/.test(pre) && /icon-192\.png/.test(pre), 'PRE lost core entries');
});

/* 6 · cache name bumped for this release */
T('sw.js CACHE version matches index.html title version', () => {
  const swv = (sw.match(/const CACHE = 'ss-v(\d+)-\d+'/) || [])[1];
  const tiv = (raw.match(/<title>StudySaathi v(\d+)/) || [])[1];
  assert(swv && tiv && swv === tiv, 'sw v' + swv + ' vs title v' + tiv);
});

/* 7 · type scale: 10 rem tokens, zero literal px font-sizes in CSS.
 * Allowed exceptions (documented): `font-size:0` = icon-only / text-hide hack
 * (bnav buttons, .brand), fluid container units (cqw) = W275 responsive clock. */
T('type scale = 10 --fs tokens, 0 literal px font-size in <style>', () => {
  const toks = [...styles.matchAll(/--fs-(\d+)\s*:/g)].map(m => +m[1]);
  const uniq = [...new Set(toks)];
  assert(uniq.length === 10, 'expected 10 --fs tokens, got ' + uniq.length + ' ' + uniq.join(','));
  const lit = (styles.match(/font-size:[^;}]*\dpx/g) || []).length;   // clamp bounds bhi count hon
  assert(lit === 0, lit + ' literal px font-sizes left in CSS (incl. clamp bounds)');
  const decls = [...styles.matchAll(/font-size:\s*([^;}]+)/g)].map(m => m[1].trim());
  const ok = v => /^var\(--fs-\d+\)$/.test(v) || v === '0' || /(?:cqw|cqh|vw|vh|%|rem|em)/.test(v);
  const bad = decls.filter(v => !ok(v));
  assert(bad.length === 0, 'un-tokenized font-size decls: ' + bad.slice(0, 3).join(' | '));
  assert(decls.filter(v => v === '0').length === 2, 'icon-only font-size:0 hacks changed count');
});

/* 8 · weight scale: only the four documented weights. @font-face blocks are
 * excluded — `font-weight: 400 900` there is the variable-font RANGE descriptor. */
T('font-weight restricted to {400,600,700,800} or var(--fw-*)', () => {
  const ui = styles.replace(/@font-face\s*\{[^}]*\}/g, '');
  const ws = [...ui.matchAll(/font-weight:\s*([^;}]+)/g)].map(m => m[1].trim());
  const bad = ws.filter(w => !/^(400|600|700|800)$/.test(w) && !w.startsWith('var(--fw-'));
  assert(bad.length === 0, 'off-scale weights: ' + [...new Set(bad)].join(','));
  const ranges = (styles.match(/@font-face\s*\{[^}]*font-weight:\s*400 900/g) || []).length;
  assert(ranges >= 1, 'variable-font range descriptor missing from @font-face');
});

/* 9 · stacking scale: −1 … 100, nothing magical */
T('z-index bounded to −1…100', () => {
  const zs = [...styles.matchAll(/z-index:\s*(-?\d+)/g)].map(m => +m[1]);
  assert(zs.length > 0, 'no z-index found (parse bug?)');
  assert(Math.max(...zs) <= 100, 'zMax ' + Math.max(...zs));
  assert(Math.min(...zs) >= -1, 'zMin ' + Math.min(...zs));
});

/* 10 · copy language tag matches the Hinglish UI (manifest: hi-Latn) */
T('html lang declares hi-Latn (Hinglish copy)', () => {
  assert(/<html lang="hi-Latn"/.test(raw), 'html lang not hi-Latn');
  const mw = fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8');
  assert(/"lang":\s*"hi-Latn"/.test(mw), 'manifest lang disagrees');
});

/* 11 · manifest icon set intact on disk (install artwork) */
T('manifest icons exist on disk', () => {
  for (const f of ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png'])
    assert(fs.existsSync(path.join(root, f)), f + ' missing');
});

console.log(`\n[v44extra] ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
