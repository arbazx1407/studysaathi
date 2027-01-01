/* v46 extras: shell-scoped navigate cache (sub-app hosting safe),
 * Pahaadi Truck game contract (offline discipline + a11y + no-CDN). */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const swPath = [path.join(path.dirname(process.env.SS_TARGET || root + '/index.html'), 'sw.js'), path.join(root, 'sw.js')]
  .find(p => { try { fs.accessSync(p); return true; } catch { return false; } });
const sw = fs.readFileSync(swPath, 'utf8');
const truckHtml = (() => { try { return fs.readFileSync(path.join(root, 'truck', 'index.html'), 'utf8'); } catch { return ''; } })();
const truckSw = (() => { try { return fs.readFileSync(path.join(root, 'truck', 'sw.js'), 'utf8'); } catch { return ''; } })();

let pass = 0, fail = 0;
function T(name, fn) { try { fn(); console.log('PASS ' + name); pass++; } catch (e) { console.log('FAIL ' + name + ' :: ' + e.message); fail++; } }
function assert(c, m) { if (!c) throw new Error(m); }

T('sw navigate put is shell-scoped (no sub-app clobber)', () => {
  assert(/const isShell = u\.pathname === scopePath \|\| u\.pathname === scopePath \+ 'index\.html';/.test(sw), 'isShell predicate missing');
  assert(/net\.ok && isShell/.test(sw), 'navigate put not gated by isShell');
});
T('sw offline fallback serves shell only for shell navigations', () => {
  assert(/return isShell \? \(shell \|\| Response\.error\(\)\) : Response\.error\(\);/.test(sw), 'fallback leaks shell to sub-apps');
  assert(/const CACHE = 'ss-v46-1'/.test(sw), 'CACHE not ss-v46-1');
});
T('truck game: own SW scope + cache, offline discipline', () => {
  assert(truckSw.includes("const CACHE = 'truck-v1'"), 'truck cache name missing');
  assert(/navigator\.serviceWorker\.register\("sw\.js", \{ updateViaCache: "none" \}\)/.test(truckHtml), 'truck SW register without updateViaCache none');
  assert(!/src="https?:\/\/|href="https?:\/\/|@import|cdn\./.test(truckHtml), 'truck has external/CDN reference');
});
T('truck game: a11y + guards + Hinglish shell', () => {
  assert(/<html lang="hi-Latn"/.test(truckHtml), 'truck lang tag missing');
  assert(/if \(!ctx\)/.test(truckHtml), 'canvas ctx null-guard missing');
  assert(/window\.matchMedia \?/.test(truckHtml), 'matchMedia unguarded');
  assert(/prefers-reduced-motion/.test(truckHtml), 'reduced-motion ignored');
  const emoji = truckHtml.match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u);
  assert(!emoji, 'emoji glyph found: ' + emoji);
  assert(/aria-label/.test(truckHtml) && /focus-visible/.test(truckHtml), 'a11y affordances missing');
});

console.log(`\n[v46extra] ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
