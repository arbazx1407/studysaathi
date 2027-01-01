/* v43 extras: WCAG contrast fixes, SW update plumbing, version consistency.
 * Static-source assertions (no jsdom needed) — ye sab wo defects hain jo academy
 * audit me mile the; dobara regress na hon isliye gate me locked. */
const fs = require('fs');
const path = require('path');
const target = process.env.SS_TARGET || process.argv[2] || path.join(__dirname, '..', 'index.html');
const raw = fs.readFileSync(target, 'utf8');
const s = raw.replace(/data:(?:image\/(?:png|webp|jpeg|gif)|font\/woff2);base64,[A-Za-z0-9+/=]+/g, 'BLOB');   // base64 me bhi "v42" aata hai
const swPath = [path.join(path.dirname(target), 'sw.js'), path.join(__dirname, '..', 'sw.js')]
  .find(p => { try { fs.accessSync(p); return true; } catch { return false; } });
const sw = swPath ? fs.readFileSync(swPath, 'utf8') : '';

let pass = 0, fail = 0;
function T(name, fn) { try { fn(); console.log('PASS ' + name); pass++; } catch (e) { console.log('FAIL ' + name + ' :: ' + e.message); fail++; } }
function assert(c, m) { if (!c) throw new Error(m); }

/* --- WCAG luminance math (W021) --- */
const hx = h => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
const lum = c => { const a = c.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; };
const ratio = (a, b) => { const l1 = lum(hx(a)), l2 = lum(hx(b)), hi = Math.max(l1, l2), lo = Math.min(l1, l2); return (hi + 0.05) / (lo + 0.05); };
const LIGHT_SURFACES = ['#f2effc', '#eef1fa', '#ffffff', '#f6f7fd', '#f8f6ff'];   // --sidebar/--bg/--card/--input/--elevated
const worst = c => Math.min(...LIGHT_SURFACES.map(b => ratio(c, b)));

T('v43 light semantic tokens all ≥4.5:1 on the worst light surface', () => {
  const want = { '--now': null, '--error': null, '--success': null, '--ice': null, '--biology': null, '--pw': null, '--bone': null };
  for (const k of Object.keys(want)) {
    const m = s.match(new RegExp(k.replace('--', '--') + ':\\s*(#[0-9a-fA-F]{6})'));
    assert(m, k + ' token not found');
    const r = worst(m[1]);
    assert(r >= 4.5, `${k}=${m[1]} worst ${r.toFixed(2)}:1 < 4.5:1`);
  }
  // purane failing values wapas na aayein
  for (const bad of ['#e11d48', '#dc2626', '#15803d', '#0891b2', '#087eaa', '#a16207', '#b45309'])
    assert(!new RegExp('--(?:now|error|success|ice|biology|pw|bone):\\s*' + bad).test(s), 'regressed token value ' + bad);
});

T('v43 dark-theme on-colours: white never sits on light success/brand fills', () => {
  assert(/:root\[data-mode="Dark"\] \.dot\.on \{[^}]*color: #0f111a/.test(s), 'dark .dot.on on-colour override missing (white on #4ade80 = 1.74:1)');
  assert(/:root\[data-mode="Dark"\] #app > nav:not\(\.bnav\) \.active \{[^}]*color: #0f111a/.test(s), 'dark rail .active on-colour override missing (white on #a78bfa = 2.72:1)');
  assert(ratio('#0f111a', '#4ade80') >= 4.5 && ratio('#0f111a', '#a78bfa') >= 4.5, 'replacement on-colour itself fails');
});

T('v43 primary CTA: gradient carries a scrim and both themes use a passing label colour', () => {
  const m = s.match(/background:linear-gradient\(rgba\(15,17,26,(\.\d+)\),rgba\(15,17,26,\1\)\),linear-gradient\(100deg,var\(--g1\),var\(--g2\) 52%,var\(--g3\)\)/);
  assert(m, 'CTA scrim layer missing (white on raw g1 #e14fae = 3.54:1)');
  const scrimmed = ['#e14fae', '#7c3aed', '#0891b2'].map(c => {
    const rgb = hx(c).map(v => Math.round(v * (1 - parseFloat(m[1]))));
    return '#' + rgb.map(v => v.toString(16).padStart(2, '0')).join('');
  });
  const w = Math.min(...scrimmed.map(c => ratio('#ffffff', c)));
  assert(w >= 4.5, `white on scrimmed gradient worst ${w.toFixed(2)}:1 < 4.5:1`);
  assert(/:root\[data-mode="Dark"\] \.primary \{[^}]*color: #fff/.test(s), 'dark CTA label should be #fff (with scrim), not #0f111a (2.48:1)');
});

T('v43 small-text accent uses --brand (theme-aware) not the raw violet fallback', () => {
  assert(!/color:var\(--accent,#7c3aed\)/.test(s), 'color:var(--accent,#7c3aed) still present — dark theme gives 2.49:1');
  assert((s.match(/color:var\(--brand,#7c3aed\)/g) || []).length >= 5, 'expected ≥5 --brand text usages');
});

T('v43 service worker: cache bumped, navigation guarded by net.ok, no stale caches', () => {
  assert(/const CACHE = 'ss-v\d+-\d+'/.test(sw), 'sw.js CACHE pattern broken (expected ss-vNN-N)');
  assert(/if \(net && net\.ok\b[^)]*\)/.test(sw), 'navigation handler must not cache non-OK responses (W857)');
  assert(/c\.put\('\.\/index\.html', net\.clone\(\)\)/.test(sw), 'navigation precache write missing');
  assert(/for \(const k of await caches\.keys\(\)\) if \(k !== CACHE\) await caches\.delete\(k\)/.test(sw), 'activate must delete old caches (W848)');
  assert(/self\.skipWaiting\(\)/.test(sw) && /clients\.claim\(\)/.test(sw), 'skipWaiting/claim pair missing');
});

T('v43 SW update plumbing + version consistency across all five places', () => {
  assert(/register\("sw\.js", \{ updateViaCache: "none" \}\)/.test(s), 'register() must pass updateViaCache:"none" (W843)');
  assert(/addEventListener\("controllerchange"/.test(s), 'controllerchange handler missing (W841)');
  assert(/swReg43\.update\(\)/.test(s), 'registration.update() on visibilitychange missing (W844)');
  assert(/hadController43/.test(s), 'first-claim guard missing — would reload on first visit');
  assert(/db\.timer/.test(s) && /swUpdatePending43/.test(s), 'focus-session-safe deferral missing');
  const ver = (sw.match(/const CACHE = 'ss-v(\d+)-\d+'/) || [])[1];
  assert(ver, 'sw CACHE version unreadable');
  assert(s.includes('<!-- StudySaathi v' + ver + ' -->'), 'version comment not bumped to v' + ver);
  assert(s.includes('<title>StudySaathi v' + ver + ' · Study & practice</title>'), 'title not bumped to v' + ver);
  const all = s.match(/StudySaathi v\d+/g) || [];
  assert(all.length >= 4, 'expected ≥4 version strings, got ' + all.length);
  assert(all.every(x => x === 'StudySaathi v' + ver), 'stale/mismatched version strings: ' + [...new Set(all)].join(','));
});

console.log('V43EXTRA: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
