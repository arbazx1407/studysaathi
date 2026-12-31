/* v45 extras: Skelly 132-reaction port (index(11) export se surgical port),
 * W760 offscreen freeze, P0 transform-not-layout, P3 motion tokens,
 * aur export-regression locks (wo defects jo index(11) me wapas aaye the).
 * Static-source assertions — no jsdom needed. */
const fs = require('fs');
const path = require('path');
const target = process.env.SS_TARGET || process.argv[2] || path.join(__dirname, '..', 'index.html');
const raw = fs.readFileSync(target, 'utf8');
const s = raw.replace(/data:(?:image\/(?:png|webp|jpeg|gif)|font\/woff2);base64,[A-Za-z0-9+/=]+/g, 'BLOB');
const css = [...s.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');

let pass = 0, fail = 0;
function T(name, fn) { try { fn(); console.log('PASS ' + name); pass++; } catch (e) { console.log('FAIL ' + name + ' :: ' + e.message); fail++; } }
function assert(c, m) { if (!c) throw new Error(m); }

/* 1 · 132-reaction expression data ported */
T('Skelly 132-reaction data ported (skScores + copy)', () => {
  assert(/const skScores = \[/.test(s), 'skScores table missing');
  const groups = (s.match(/const skScores = \[([\s\S]*?)\n\];/)||[,''])[1];
  const rows = (groups.match(/^\s{4}"[A-Z][a-z]+",$/gm) || []).length;
  assert(rows === 12, 'expected 12 expression groups, got ' + rows);
  assert(s.includes('All 132 reactions'), 'moods button copy not 132');
  assert(s.includes('<b>132 reactions</b>') || s.includes('skShelf"><b>132 reactions</b>'), 'shelf label not 132');
});

/* 2 · reaction browser UI + filter wiring */
T('reaction browser: search + group select + dynamic grid wired', () => {
  assert(/function skFilter43\(panel, canvas\)/.test(s), 'skFilter43 missing');
  assert(/const refresh43=skFilter43\(panel,canvas\);/.test(s), 'refresh43 not wired at build');
  assert(/ui\("moods"\)\.onclick=\(\)=>\{refresh43\(\);/.test(s), 'moods button does not refresh');
  assert(/<input type="search" aria-label="Find reaction"/.test(s), 'search field missing');
  assert(/<select aria-label="Mood group">/.test(s), 'group select missing');
  assert(/panel\.querySelector\("\.skGrid"\)/.test(s), 'grid lookup missing');
});

/* 3 · five spell geometries drive the magic seal */
T('spells43 = 5 geometries gate the seal()', () => {
  assert(/const spells43 = \["spell", "shield", "frost", "storm", "nova"\];/.test(s), 'spells43 list wrong');
  assert(/const magic = spells43\.includes\(m\);/.test(s), 'magic predicate not spells43-based');
});

/* 4 · numeric-ink type bug lock (GPT export bug: addColorStop(number) throws) */
T('seal() uses string inkCss, never numeric ink in color APIs', () => {
  assert(/const inkCss = "#100e1a";/.test(s), 'inkCss const missing');
  assert(!/addColorStop\([^)]*,\s*ink\s*\)/.test(s), 'addColorStop still gets numeric ink');
  assert(!/glow\([^)]*,\s*ink\s*,/.test(s), 'glow still gets numeric ink');
});

/* 5 · W760 offscreen freeze for continuous canvas loops */
T('IntersectionObserver offscreen freeze wired into guru+skelly+live41', () => {
  assert(/"IntersectionObserver" in window/.test(s), 'IO feature-check missing (jsdom safety)');
  assert(/function ssSeen\(el\)/.test(s), 'ssSeen helper missing');
  assert(/ui\.anim===0 \|\| !ssSeen\(canvas\)/.test(s), 'guru frozen() not gated');
  assert(/dataset\.anim==="off" \|\| !ssSeen\(canvas\)/.test(s), 'skelly isFrozen() not gated');
  assert(/if \(ssSeen\(ring\)\)/.test(s), 'live41 ring writes not gated');
  assert((s.match(/canvas\.ssWake = \(\) =>/g) || []).length === 2, 'ssWake resume hooks != 2');
  assert(/e\.target\.ssWake\)/.test(s), 'IO callback does not resume loops');
});

/* 6 · P3 motion tokens present */
T('duration + easing tokens defined (--dur-1…5, --ease-out/in/ring)', () => {
  for (const t of ['--dur-1:', '--dur-2:', '--dur-3:', '--dur-4:', '--dur-5:', '--ease-out:', '--ease-in:', '--ease-ring:'])
    assert(css.includes(t), t + ' missing');
});

/* 7 · P0: zero layout-property transitions */
T('no transitions on layout properties (left/width/top/height/margin/padding)', () => {
  const tr = [...css.matchAll(/transition:\s*([^;}]+)/g)].map(m => m[1]);
  const bad = tr.filter(t => /(?:^|[\s,])(top|left|right|bottom|width|height|margin|padding)(?=$|[\s,(])/i.test(t));
  assert(bad.length === 0, 'layout transitions left: ' + bad.join(' | '));
});

/* 8 · shine + switch knob now transform-driven */
T('primary shine and .swt knob animate transform, not left', () => {
  assert(css.includes('.swt.on::after{transform:translateX(20px)}'), 'swt knob still left-based');
  assert(/\.primary:hover::after\{transform:skewX\(-18deg\) translateX\(455%\)\}/.test(css), 'shine still left-based');
  assert(/transition:transform var\(--dur-3\) var\(--ease-out\)/.test(css), 'swt transition not tokenized');
});

/* 9 · export-regression locks (defects index(11) tried to reintroduce) */
T('v43/v44 guards intact: manifest link, fonts guard, SW plumbing, contrast tokens', () => {
  assert(/<link rel="manifest" href="manifest\.webmanifest">/.test(s), 'manifest link missing');
  assert((s.match(/document\.fonts\?\.addEventListener\?\./g) || []).length === 2, 'fonts optional-chaining regressed');
  assert(/register\("sw\.js", \{ updateViaCache: "none" \}\)/.test(s), 'updateViaCache regressed');
  assert(/hadController43/.test(s) && /addEventListener\("controllerchange"/.test(s), 'SW deferral plumbing regressed');
  assert(s.includes('linear-gradient(rgba(15,17,26,.18),rgba(15,17,26,.18))'), 'CTA scrim regressed');
  assert(/:root\[data-mode="Dark"\] \.dot\.on/.test(s), 'dark dot.on override regressed');
  for (const hex of ['#137536', '#c92222', '#c81e43', '#9b5e07', '#0c7691', '#b05109'])
    assert(s.includes(hex), 'contrast token regressed: ' + hex);
  assert(!/ctx=cv\.getContext\("2d"\)\s*\n/.test(s), 'unguarded getContext reintroduced');
});

/* 10 · ported skFilter CSS obeys the type scale */
T('ported skFilter CSS tokenized (no px fonts, weight on scale)', () => {
  assert(!/font:500 14px|font:600 13px/.test(css), 'raw px font shorthand left in ported CSS');
  assert(/\.skStage \.skFilter :is\(input,select\)/.test(css), 'skFilter control styles missing');
  assert(/font:600 var\(--fs-14\) system-ui/.test(css), 'skFilter controls not on token scale');
});

console.log(`\n[v45extra] ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
