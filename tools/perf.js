#!/usr/bin/env node
/* tools/perf.js — size/budget ratchet gate (academy W789-W800, W713, W117, W139, W275, W431, W778).
 * Measures the mechanical quality numbers of the single-file build and fails if any
 * metric is WORSE than the recorded baseline in tools/baseline.json (ratchet: may only improve).
 *
 * Usage: node tools/perf.js [target] [--json] [--write-baseline]
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const target = process.argv.slice(2).find(a => !a.startsWith('-')) || process.env.SS_TARGET || path.join(__dirname, '..', 'index.html');
const asJson = process.argv.includes('--json');
const writeBaseline = process.argv.includes('--write-baseline');
const BPATH = path.join(__dirname, 'baseline.json');
const base = (() => { try { return JSON.parse(fs.readFileSync(BPATH, 'utf8')); } catch { return {}; } })();

const buf = fs.readFileSync(target);
const raw = buf.toString('utf8');
const nb = raw.replace(/data:(?:image\/(?:png|webp|jpeg|gif)|font\/woff2);base64,[A-Za-z0-9+/=]+/g, 'BLOB');
const css = [...nb.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
const js = ([...nb.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n'));

const cnt = (re, s = nb) => (s.match(re) || []).length;
const uniq = (re, s = nb) => new Set([...s.matchAll(re)].map(m => m[1])).size;

const artB64 = [...raw.matchAll(/data:image\/(?:png|webp|jpeg|gif);base64,([A-Za-z0-9+/=]+)/g)].map(m => m[1]);
const artBytes = artB64.reduce((a, x) => a + Math.floor(x.length * 3 / 4), 0);

/* font sizes: resolve px, rem/em and var(--fs-NN) tokens to a px-equivalent so the
 * ratchet keeps working after the v43 token migration (W112/W117). */
const FS_TOKEN = Object.fromEntries([...css.matchAll(/(--fs-\d+)\s*:\s*([\d.]+)rem/g)].map(m => [m[1], parseFloat(m[2]) * 16]));
const fontSizes = [...css.matchAll(/font-size:\s*([\d.]+)(px|rem|em)|font-size:\s*var\((--fs-\d+)\)/g)];
const resolved = fontSizes.map(m => m[3] ? (FS_TOKEN[m[3]] !== undefined ? FS_TOKEN[m[3]] : NaN) : (m[2] === 'px' ? parseFloat(m[1]) : parseFloat(m[1]) * 16));
const pxSizes = resolved.filter(x => !isNaN(x));
const literalPx = fontSizes.filter(m => m[2] === 'px').length;
const tokenized = fontSizes.filter(m => m[3]).length;
const weights = [...new Set([...css.matchAll(/font-weight:\s*([\w\d]+)/g)].map(m => m[1]))];
const zIdx = [...css.matchAll(/z-index:\s*(-?\d+)/g)].map(m => Number(m[1]));
const attr = [...nb.matchAll(/style="([^"]*)"/g)].map(m => m[1]).join(';');
const transitions = [...css.matchAll(/transition:\s*([^;}]+)/g)].map(m => m[1]);
const layoutPropTransitions = transitions.filter(t => /(?:^|[\s,])(top|left|right|bottom|width|height|margin|padding)(?=$|[\s,(])/i.test(t)).length;

const m = {
  bytes: buf.length,
  gzipBytes: zlib.gzipSync(buf, { level: 9 }).length,
  artBytes,
  artImages: artB64.length,
  fontFaces: cnt(/@font-face/g),
  fontSizeDecls: fontSizes.length,
  fontSizePx: literalPx,
  fontSizeTokenized: tokenized,
  fontSizeClamp: fontSizes.filter(x => x[2] === 'clamp').length,
  distinctPxSizes: new Set(pxSizes).size,
  sub14px: pxSizes.filter(x => x < 14).length,
  sub16px: pxSizes.filter(x => x < 16).length,
  distinctFontWeights: weights.length,
  lineHeightDecls: cnt(/line-height\s*:/g, css),
  /* T01 split: theme surface (CSS + inline style attrs) is ratcheted;
   * JS art data (character tone tables like skScores) is informational only —
   * expression palettes are content, not themeable UI surface. */
  hexLiteralsCss: cnt(/#[0-9a-fA-F]{3,8}\b/g, css + attr),
  hexUniqueCss: uniq(/(#[0-9a-fA-F]{6})\b/g, css + attr),
  hexLiteralsJs: cnt(/#[0-9a-fA-F]{3,8}\b/g, js),
  hexUniqueJs: uniq(/(#[0-9a-fA-F]{6})\b/g, js),
  oklchUses: cnt(/oklch\(/g),
  zMax: zIdx.length ? Math.max(...zIdx) : 0,
  zIndexOver9999: zIdx.filter(z => z > 9999).length,
  layoutPropTransitions,
  cubicBeziers: cnt(/cubic-bezier\(/g, css),
  keywordEase: cnt(/(?:^|[\s,])ease(?:-in|-out|-in-out)?(?=$|[\s,;])/gm, css),
  backdropFilters: cnt(/backdrop-filter/g, css),
  reducedMotionBlocks: cnt(/prefers-reduced-motion/g, css),
  hoverMediaGates: cnt(/\(hover:\s*hover\)/g, css),
  intersectionObservers: cnt(/IntersectionObserver/g, js),
  resizeObservers: cnt(/ResizeObserver/g, js),
  setIntervals: cnt(/setInterval\(/g, js),
  unguardedGetContext: (() => {
    let bad = 0;
    for (const g of js.matchAll(/\.getContext\("2d"[^)]*\)/g)) {
      const after = js.slice(g.index + g[0].length, g.index + g[0].length + 70);
      if (!/if\s*\(\s*!/.test(after) && !/\?\./.test(after) && !/\|\|\s*null/.test(after)) bad++;
    }
    return bad;
  })(),
  manifestLinked: /<link rel="manifest"|rel="manifest"/.test(raw) ? 1 : 0,
  cdnArtifacts: cnt(/rocket-loader|cdn-cgi|https?:\/\/cdn\./g),
  swCacheInIndex: (raw.match(/ss-v\d+-\d+/) || [null])[0],
  emojiGlyphs: cnt(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu)
};

const DIRECTION = {   // 'max' = lower is better, 'min' = higher is better
  bytes: 'max', gzipBytes: 'max', artBytes: 'max', artImages: 'max', fontFaces: 'max',
  fontSizePx: 'max', fontSizeTokenized: 'min', distinctPxSizes: 'max', sub14px: 'max', sub16px: 'max', distinctFontWeights: 'max',
  hexLiteralsCss: 'max', hexUniqueCss: 'max', zMax: 'max', zIndexOver9999: 'max', layoutPropTransitions: 'max',
  keywordEase: 'max', backdropFilters: 'max', setIntervals: 'max', unguardedGetContext: 'max',
  cdnArtifacts: 'max', emojiGlyphs: 'max',
  fontSizeClamp: 'min', lineHeightDecls: 'min', oklchUses: 'min',
  cubicBeziers: 'min', reducedMotionBlocks: 'min', hoverMediaGates: 'min',
  intersectionObservers: 'min', resizeObservers: 'min', manifestLinked: 'min'
};

if (writeBaseline) {
  const out = { ...base, perf: m };
  fs.writeFileSync(BPATH, JSON.stringify(out, null, 1));
  console.log('[perf] baseline written → ' + BPATH);
  process.exit(0);
}

const B = base.perf || {};
const regress = [], improved = [], info = [];
for (const k of Object.keys(m)) {
  const dir = DIRECTION[k];
  if (!dir || B[k] === undefined) { info.push(`${k}=${m[k]}`); continue; }
  const worse = dir === 'max' ? m[k] > B[k] : m[k] < B[k];
  const better = dir === 'max' ? m[k] < B[k] : m[k] > B[k];
  if (worse) regress.push(`${k}: ${B[k]} → ${m[k]} (limit ${dir === 'max' ? '≤' : '≥'}${B[k]})`);
  else if (better) improved.push(`${k}: ${B[k]} → ${m[k]}`);
}
const hard = [];
if (m.unguardedGetContext > 0) hard.push('unguarded getContext sites: ' + m.unguardedGetContext);
if (!m.manifestLinked) hard.push('manifest <link> missing');
if (m.cdnArtifacts > 0) hard.push('CDN/Cloudflare artifacts: ' + m.cdnArtifacts);
if (m.emojiGlyphs > 0) hard.push('raw emoji glyphs: ' + m.emojiGlyphs);

if (asJson) console.log(JSON.stringify({ metrics: m, regress, improved, hard }, null, 1));
else {
  console.log('[perf] ' + JSON.stringify({
    bytes: m.bytes, gzip: m.gzipBytes, art: `${m.artBytes} (${(100 * m.artBytes / m.bytes).toFixed(0)}%)`,
    fontFaces: m.fontFaces, pxSizes: `${m.fontSizePx}/${m.fontSizeDecls}`, distinctPx: m.distinctPxSizes,
    sub14: m.sub14px, weights: m.distinctFontWeights, hex: `${m.hexLiteralsCss}/${m.hexUniqueCss}u css (+${m.hexUniqueJs}u art-data)`, zMax: m.zMax,
    layoutTrans: m.layoutPropTransitions, ease: m.keywordEase, beziers: m.cubicBeziers, IO: m.intersectionObservers
  }));
  if (improved.length) console.log('[perf] improved: ' + improved.join(' · '));
  if (regress.length) console.log('[perf] REGRESSIONS:\n  ' + regress.join('\n  '));
  if (hard.length) console.log('[perf] HARD FAILS:\n  ' + hard.join('\n  '));
  if (info.length) console.log('[perf] untracked: ' + info.join(' '));
}
const ok = regress.length === 0 && hard.length === 0;
console.log(ok ? '[perf] OK — no budget regression' : '[perf] FAIL — budget regression or hard invariant broken');
process.exit(ok ? 0 : 1);
