#!/usr/bin/env node
/* tools/contrast.js — theme-aware WCAG contrast gate (academy W021/W024/W084/W017/W018).
 *
 * Model: the app has TWO themes — `:root` (light, color-scheme:light) and
 * `:root[data-mode="Dark"]` (dark). A rule that is not theme-qualified applies to BOTH,
 * so its colour is evaluated once per theme with that theme's resolved tokens and that
 * theme's surface set (bg/card/input/elevated/sidebar/modal/tint2). Worst case wins.
 *
 * Rules whose own background is a gradient/image are reported as `unverifiable`
 * (not failures) because the effective pixel colour cannot be computed statically.
 *
 * Usage: node tools/contrast.js [target] [--json] [--max-fail N] [--theme light|dark]
 * Exit 1 when failing pairs exceed the baseline in tools/baseline.json (ratchet).
 */
const fs = require('fs');
const path = require('path');

const target = process.argv.slice(2).find(a => !a.startsWith('-')) || process.env.SS_TARGET || path.join(__dirname, '..', 'index.html');
const asJson = process.argv.includes('--json');
const onlyTheme = (() => { const i = process.argv.indexOf('--theme'); return i > 0 ? process.argv[i + 1] : null; })();
const maxFailArg = process.argv.indexOf('--max-fail');
const maxFail = maxFailArg > 0 ? Number(process.argv[maxFailArg + 1]) : null;

const BASE = (() => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'baseline.json'), 'utf8')).contrast || {}; } catch { return {}; } })();
const ALLOWED = maxFail !== null ? maxFail : (BASE.failPairs !== undefined ? BASE.failPairs : 0);

const raw = fs.readFileSync(target, 'utf8');
const noBlob = raw.replace(/data:(?:image\/png|font\/woff2);base64,[A-Za-z0-9+/=]+/g, 'BLOB');
const styles = [...noBlob.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n').replace(/\/\*[\s\S]*?\*\//g, ' ');   // comments pollute selectors

/* ---------------- colour maths ---------------- */
function hexToRgb(h) {
  h = h.trim().replace('#', '');
  let alpha = 1;
  if (h.length === 4 || h.length === 8) { alpha = parseInt(h.slice(-1).length === 1 ? h.slice(-1) + h.slice(-1) : h.slice(-2), 16) / 255; h = h.slice(0, h.length === 4 ? 3 : 6); }
  if (h.length === 3) h = [...h].map(c => c + c).join('');
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
  return { rgb: [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)], alpha };
}
function parseColor(str) {
  if (!str) return null;
  str = str.trim();
  if (/^(inherit|currentColor|initial|unset|none)$/i.test(str)) return null;
  let m = str.match(/^#([0-9a-fA-F]{3,8})$/);
  if (m) { const r = hexToRgb('#' + m[1]); return r ? { ...r, src: str } : null; }
  m = str.match(/^rgba?\(([^)]+)\)$/i);
  if (m) {
    const p = m[1].split(/[,\s/]+/).filter(Boolean).map(v => (v.endsWith('%') ? String(Math.round(parseFloat(v) * 2.55)) : v));
    const n = p.map(parseFloat);
    if (n.length >= 3 && n.slice(0, 3).every(x => !isNaN(x)))
      return { rgb: n.slice(0, 3).map(x => Math.max(0, Math.min(255, Math.round(x)))), alpha: n.length > 3 && !isNaN(n[3]) ? n[3] : 1, src: str };
    return null;
  }
  const NAMED = { white: [255, 255, 255], black: [0, 0, 0] };
  if (NAMED[str.toLowerCase()]) return { rgb: NAMED[str.toLowerCase()], alpha: 1, src: str };
  return null;
}
const lum = c => { const a = c.rgb.map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; };
function ratio(a, b) { const l1 = lum(a), l2 = lum(b), hi = Math.max(l1, l2), lo = Math.min(l1, l2); return (hi + 0.05) / (lo + 0.05); }
const over = (fg, bg) => fg.alpha >= 1 ? fg : { rgb: fg.rgb.map((v, i) => Math.round(v * fg.alpha + bg.rgb[i] * (1 - fg.alpha))), alpha: 1, src: fg.src + '/' + bg.src };

/* ---------------- rules + tokens ---------------- */
const rules = [];
for (const m of styles.matchAll(/([^{}]+)\{([^{}]*)\}/g)) rules.push({ sel: m[1].trim().replace(/\s+/g, ' '), body: m[2] });

const THEME_SEL = /data-mode="Dark"|data-mode=Dark|\[data-theme="dark"\]|\.dark\b/;
const tokens = { light: {}, dark: {} };
for (const { sel, body } of rules) {
  const isRoot = /(^|[\s,]):root/.test(sel);
  if (!isRoot) continue;
  const t = THEME_SEL.test(sel) ? 'dark' : 'light';
  for (const d of body.matchAll(/(--[\w-]+)\s*:\s*([^;}]+)/g)) tokens[t][d[1]] = d[2].trim();   // last wins = CSS cascade
}
function resolveVar(v, theme, depth = 0) {
  if (!v || depth > 5) return v || '';
  return v.replace(/var\(\s*(--[\w-]+)\s*(?:,([^)]*))?\)/g, (_, name, fb) => {
    const hit = tokens[theme][name];
    if (hit !== undefined) return resolveVar(hit, theme, depth + 1);
    return fb ? resolveVar(fb, theme, depth + 1) : '';
  });
}
const SURFACE_KEYS = ['--bg', '--card', '--input', '--elevated', '--sidebar', '--modal', '--tint2'];
const surfaces = {};
for (const t of ['light', 'dark']) {
  surfaces[t] = SURFACE_KEYS.map(k => ({ key: k, c: parseColor(resolveVar(tokens[t][k], t)) })).filter(x => x.c && x.c.alpha >= 0.6);
}

/* ---------------- ancestor background map ----------------
 * A rule's effective background often comes from an ancestor selector declared in
 * another rule (e.g. `.skStage .skHint` sits on `.skStage`'s dark art panel).
 * Index every rule that declares a background so descendants can inherit it. */
const bgBySel = new Map();   // sel@theme -> [entries in document order]
for (const { sel, body } of rules) {
  const decls = {};
  for (const d of body.matchAll(/([\w-]+)\s*:\s*([^;}]+?)(\s*!important)?(?=;|$)/g)) decls[d[1].toLowerCase()] = { v: d[2].trim(), imp: !!d[3] };
  const bgD = decls['background-color'] || decls.background;
  if (!bgD) continue;
  const bg = bgD.v;
  const theme = THEME_SEL.test(sel) ? 'dark' : (/data-mode/.test(sel) ? 'light' : 'both');
  const key = sel.trim().replace(/\s+/g, ' ') + '@' + theme;
  const entry = { gradient: /gradient|url\(|color-mix/i.test(bg), solid: /gradient|url\(|color-mix/i.test(bg) ? null : bg, imp: bgD.imp };
  if (!bgBySel.has(key)) bgBySel.set(key, []);
  bgBySel.get(key).push(entry);
}
function pick(list) {
  if (!list || !list.length) return null;
  const imp = list.filter(e => e.imp);
  const e = imp.length ? imp[imp.length - 1] : list[list.length - 1];
  // `background: none|transparent` paints nothing — keep walking outward
  if (!e.gradient && (!e.solid || /^(none|transparent)$/i.test(e.solid))) return null;
  return e;
}
const bgByLast = new Map();      // last-compound@theme -> entries (bg declared on the same element elsewhere)
for (const [k, list] of bgBySel) {
  const selPart = k.slice(0, k.lastIndexOf('@')), th = k.slice(k.lastIndexOf('@') + 1);
  const parts = selPart.split(/\s+|>/).map(p => p.trim()).filter(p => p && !/^:/.test(p));
  const last = parts[parts.length - 1];
  if (!last) continue;
  const kk = last + '@' + th;
  if (!bgByLast.has(kk)) bgByLast.set(kk, []);
  bgByLast.get(kk).push(...list);
}
function ancestorBg(sel, theme) {
  const norm = sel.trim().replace(/\s+/g, ' ');
  const cleaned = norm.split(/\s+|>/).map(p => p.trim()).filter(p => p && !/^:/.test(p));
  const last = cleaned[cleaned.length - 1];
  // 1. same selector, background declared in another rule
  for (const t of [theme, 'both']) { const hit = pick(bgBySel.get(norm + '@' + t)); if (hit) return hit; }
  // 1b. same element (last compound), background declared in another rule
  if (last) for (const t of [theme, 'both']) { const hit = pick(bgByLast.get(last + '@' + t)); if (hit) return hit; }
  // 2. outermost → innermost ancestor prefixes
  for (let i = cleaned.length - 1; i >= 1; i--) {
    const cand = cleaned.slice(0, i).join(' ');
    for (const t of [theme, 'both']) {
      const hit = pick(bgBySel.get(cand + '@' + t)) || pick(bgByLast.get(cand.split(' ').pop() + '@' + t)) || pick(bgBySel.get(cleaned[i - 1] + '@' + t));
      if (hit) return hit;
    }
  }
  return null;
}

/* ---------------- cascade winner per (theme, target) ----------------
 * `.dot.on{color:#fff}` and `:root[data-mode="Dark"] .dot.on{color:#0f111a}` target the
 * same element; only the higher-specificity one actually paints. Audit losers are noise. */
function specificity(sl) {
  const a = (sl.match(/#[\w-]+/g) || []).length;
  const b = (sl.match(/\.[\w-]+|\[[^\]]*\]|:(?!:)[\w-]+/g) || []).length;
  const c = (sl.match(/(?:^|[\s>+~])[a-zA-Z][\w-]*/g) || []).length;
  return a * 100 + b * 10 + c;
}
function lastCompound(sl) {
  const parts = sl.split(/\s+|>/).map(p => p.trim()).filter(Boolean);
  return (parts[parts.length - 1] || sl).replace(/::?[\w-]+(?:\([^)]*\))?/g, '');
}
const winners = new Map();
rules.forEach(({ sel, body }, idx) => {
  if (!/(?:^|[;{\s])color\s*:/.test(body)) return;
  for (const one of sel.split(',')) {
    const s1 = one.trim().replace(/\s+/g, ' ');
    if (!s1) continue;
    const themes = THEME_SEL.test(s1) ? ['dark'] : (/data-mode/.test(s1) ? ['light'] : ['light', 'dark']);
    const key0 = lastCompound(s1);
    for (const t of themes) {
      const k = t + '|' + key0, sp = specificity(s1);
      const prev = winners.get(k);
      if (!prev || sp > prev.sp || (sp === prev.sp && idx >= prev.idx)) winners.set(k, { sp, idx, sel: s1 });
    }
  }
});

/* ---------------- audit ---------------- */
const fails = [], passes = [], unverifiable = [];
let exempt = 0;
const seen = new Set();
for (const { sel, body } of rules) {
  const decls = {};
  for (const d of body.matchAll(/([\w-]+)\s*:\s*([^;}]+)/g)) decls[d[1].toLowerCase()] = d[2].trim();
  if (!decls.color) continue;
  if (/:disabled|\[disabled\]|::placeholder|\.inactive|\[aria-disabled="true"\]/.test(sel)) { exempt++; continue; }   // W026
  const ownBg = decls['background-color'] || decls.background || '';
  const ownIsGradient = /gradient|url\(|color-mix/i.test(ownBg);
  const themes = THEME_SEL.test(sel) ? ['dark'] : (/data-mode/.test(sel) ? ['light'] : ['light', 'dark']);
  for (const theme of themes) {
    if (onlyTheme && theme !== onlyTheme) continue;
    const fgRaw = resolveVar(decls.color, theme);
    const fg = parseColor(fgRaw);
    if (!fg) { unverifiable.push({ sel: sel.slice(0, 70), theme, why: 'colour not statically resolvable (' + decls.color.slice(0, 24) + ')' }); continue; }
    let bgs;
    if (ownIsGradient) { unverifiable.push({ sel: sel.slice(0, 70), theme, why: 'own background is a gradient/image' }); continue; }
    const ownSolid = parseColor(resolveVar(ownBg, theme));
    const anc = ownIsGradient ? null : ancestorBg(sel, theme);
    if (anc && anc.gradient) { unverifiable.push({ sel: sel.slice(0, 70), theme, why: 'ancestor background is a gradient/image (art panel)' }); continue; }
    const ancSolid = anc && anc.solid ? parseColor(resolveVar(anc.solid, theme)) : null;
    if (ownSolid) bgs = [{ key: 'own ' + ownBg.slice(0, 14), c: ownSolid.alpha < 1 ? null : ownSolid }];
    else if (ancSolid) bgs = [{ key: 'anc ' + (anc.solid || '').slice(0, 14), c: ancSolid.alpha < 1 ? null : ancSolid }];
    else bgs = surfaces[theme].map(s => ({ key: s.key, c: s.c }));
    const layer = ownSolid && ownSolid.alpha < 1 ? ownSolid : (ancSolid && ancSolid.alpha < 1 ? ancSolid : null);
    bgs = bgs.filter(b => b.c).map(b => (layer ? { key: b.key, c: over(layer, b.c) } : b));
    if (layer && !bgs.length) bgs = surfaces[theme].map(s => ({ key: s.key + '+overlay', c: over(layer, s.c) }));
    if (!bgs.length) { unverifiable.push({ sel: sel.slice(0, 70), theme, why: 'no resolvable background' }); continue; }
    const fsPx = parseFloat(decls['font-size']) || (decls.font ? parseFloat((decls.font.match(/(\d+(?:\.\d+)?)px/) || [])[1]) || 16 : 16);
    const wt = (decls['font-weight'] || (decls.font ? (decls.font.match(/(\d{3})\s/) || [])[1] : '') || '');
    const bold = /^(6[5-9]0|[7-9]00|bold|bolder)$/.test(String(wt));
    const large = fsPx >= 24 || (bold && fsPx >= 18.66);            // W021
    const need = large ? 3 : 4.5;
    const fgC = fg.alpha < 1 ? null : fg;
    const worst = bgs.map(b => ({ key: b.key, r: ratio(fgC || over(fg, b.c), b.c) })).sort((a, b) => a.r - b.r)[0];
    const key = sel + '|' + theme + '|' + decls.color;
    if (seen.has(key)) continue;
    seen.add(key);
    const rec = { sel: sel.slice(0, 88), theme, fg: decls.color.slice(0, 26), resolved: fgRaw.slice(0, 22), bg: worst.key, ratio: +worst.r.toFixed(2), need, fsPx, large , cascadeKey: theme + '|' + lastCompound(sel), cascadeSel: sel };
    (worst.r < need ? fails : passes).push(rec);
  }
}
/* allowlist: human-triaged entries (false positives from static analysis, or accepted
 * risks). Key = `sel|theme|fg`. Each needs a reason; the gate prints unknown keys. */
const ALLOWLIST = (() => {
  try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'contrast-allowlist.json'), 'utf8')); } catch { return {}; }
})();
const suppressed = [], live = [];
for (const f of fails) {
  const k = f.sel + '|' + f.theme + '|' + f.fg;
  const hit = ALLOWLIST[k] || ALLOWLIST[f.sel + '|' + f.theme] || ALLOWLIST[f.sel];
  if (hit) { f.reason = typeof hit === 'string' ? hit : hit.reason; suppressed.push(f); } else live.push(f);
}
fails.length = 0; fails.push(...live);
/* drop declarations that a higher-specificity rule overrides in the same theme */
const superseded = [];
for (let i = fails.length - 1; i >= 0; i--) {
  const f = fails[i], w = winners.get(f.cascadeKey);
  if (w && w.sel !== f.cascadeSel) { superseded.push(f); fails.splice(i, 1); }
}
fails.sort((a, b) => a.ratio - b.ratio);

/* borders below 3:1 (W024) — only a defect when the border is the sole cue */
const borderLow = [];
for (const { sel, body } of rules) {
  const decls = {};
  for (const d of body.matchAll(/([\w-]+)\s*:\s*([^;}]+)/g)) decls[d[1].toLowerCase()] = d[2].trim();
  const bcRaw = decls['border-color'] || decls.border || decls['border-top'] || '';
  const hex = (bcRaw.match(/#[0-9a-fA-F]{3,8}|rgba?\([^)]+\)/) || [])[0];
  if (!hex) continue;
  for (const theme of (THEME_SEL.test(sel) ? ['dark'] : ['light', 'dark'])) {
    const c = parseColor(resolveVar(hex, theme));
    if (!c || c.alpha < 0.6) continue;
    const worst = surfaces[theme].map(s => ratio(c.alpha < 1 ? over(c, s.c) : c, s.c)).sort((a, b) => a - b)[0];
    if (worst !== undefined && worst < 3) borderLow.push({ sel: sel.slice(0, 60), theme, bc: hex.slice(0, 20), ratio: +worst.toFixed(2) });
  }
}

const summary = {
  target: path.basename(target), failPairs: fails.length, passPairs: passes.length,
  unverifiable: unverifiable.length, exemptDisabled: exempt, cascadeSuperseded: superseded.length, suppressedByAllowlist: suppressed.length, uniqueFailingColours: new Set(fails.map(f => f.resolved)).size,
  bordersBelow3to1: borderLow.length, allowedFailPairs: ALLOWED,
  surfaces: { light: surfaces.light.length, dark: surfaces.dark.length }
};
if (asJson) console.log(JSON.stringify({ summary, fails, suppressed, borderLow: borderLow.slice(0, 60), unverifiable: unverifiable.slice(0, 40) }, null, 1));
else {
  console.log('[contrast] ' + JSON.stringify(summary));
  console.log('[contrast] worst ' + Math.min(20, fails.length) + ' failing text pairs:');
  fails.slice(0, 20).forEach(f => console.log(`   ${String(f.ratio).padStart(5)} need ${f.need}  ${f.theme.padEnd(5)} ${f.fg.padEnd(20)}→${f.resolved.padEnd(10)} on ${f.bg.padEnd(12)} ${f.sel}`));
}
const ok = summary.failPairs <= ALLOWED;
console.log(ok ? `[contrast] OK — ${summary.failPairs} failing pairs ≤ baseline ${ALLOWED}` : `[contrast] FAIL — ${summary.failPairs} failing pairs > baseline ${ALLOWED}`);
process.exit(ok ? 0 : 1);
