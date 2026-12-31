#!/usr/bin/env bash
# ChatGPT export ingest — sanitize + verify, promote NAHI karta (wo main manually karta hoon).
# Usage: tools/ingest-cg.sh <exported.html> [outdir]
# Karta hai: Cloudflare/rocket-loader artifacts hatana, manifest link ensure,
#            JS syntax check, identifier diff vs current index.html, poora test gate.
set -u
cd "$(dirname "$0")/.."
SRC="${1:?exported html path chahiye}"
OUT="${2:-/tmp/ingest-$(date +%H%M%S)}"
mkdir -p "$OUT"
python3 - "$SRC" "$OUT/index.html" <<'PY'
import re,sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf8',errors='replace').read()
orig=len(s)
s=re.sub(r'<script type="[0-9a-f-]+-text/javascript">','<script>',s)          # rocket-loader type wrap
s=re.sub(r'<script src="/cdn-cgi/scripts/[^>]*></script>','',s)               # rocket-loader bootstrap
s=re.sub(r'<foreignObject>\s*</foreignObject>','',s)
s=re.sub(r'\s*data-cf-settings="[^"]*"','',s)
s=re.sub(r'<script[^>]*data-cf-beacon[^>]*></script>','',s)
if '<link rel="manifest"' not in s:                                           # PWA link restore
    a='<meta name="viewport" content="width=device-width, initial-scale=1,viewport-fit=cover" />'
    if a in s: s=s.replace(a,a+'\n    <link rel="manifest" href="manifest.webmanifest">',1)
    else: s=s.replace('</head>','    <link rel="manifest" href="manifest.webmanifest">\n  </head>',1)
open(dst,'w',encoding='utf8').write(s)
print(f'[ingest] sanitized {orig} -> {len(s)} chars -> {dst}')
PY
[ -f "$OUT/index.html" ] || { echo "[ingest] FATAL: sanitize failed"; exit 2; }
md5sum "$SRC" "$OUT/index.html"
python3 - "$OUT/index.html" index.html <<'PY'
import re,sys
new=re.sub(r'data:(?:image/png|font/woff2);base64,[A-Za-z0-9+/=]+','BLOB',open(sys.argv[1],encoding='utf8',errors='replace').read())
old=re.sub(r'data:(?:image/png|font/woff2);base64,[A-Za-z0-9+/=]+','BLOB',open(sys.argv[2],encoding='utf8').read())
ids=lambda s:set(re.findall(r'\b(?:const|let|var|function)\s+([A-Za-z_$][\w$]*)',s))
a,b=ids(old),ids(new)
print(f'[ingest] code size: current {len(old)} -> incoming {len(new)} ({len(new)-len(old):+d})')
print('[ingest] NEW identifiers:', len(b-a), sorted(b-a)[:24])
lost=sorted(a-b)
print('[ingest] LOST identifiers:', lost if lost else 'none')
for k in ['SS3D','guruRaster','skRaster','mountRobot','mountSk','schemaVersion','BANK','offlineArt']:
    print(f'   {k:14} current={old.count(k):3d} incoming={new.count(k):3d}')
PY
echo "[ingest] running full test gate on sanitized file ..."
bash tools/check.sh "$OUT/index.html" || { echo "[ingest] GATE FAILED — promote mat karna"; exit 1; }
echo "[ingest] OK: $OUT/index.html promote ke liye ready (sw CACHE bump + assets extract main karunga)"
