#!/usr/bin/env bash
# StudySaathi test gate — saari suites workspace ke index.html par chalata hai.
# Usage: tools/check.sh [path-to-index.html]   (default: repo ka index.html)
# Exit 0 = sab green. Deploy/merge se pehle yahi gate hai.
set -u
cd "$(dirname "$0")/.."
TARGET="${1:-$PWD/index.html}"
case "$TARGET" in /*) ;; *) TARGET="$PWD/$TARGET";; esac

# jsdom chahiye: node_modules snapshot me persist nahi hota, isliye on-demand install
if ! node -e "require('jsdom')" >/dev/null 2>&1; then
  if [ ! -d tests/node_modules/jsdom ]; then
    echo "[check] jsdom missing — installing into tests/ ..."
    (cd tests && npm install --no-save --no-audit --no-fund --loglevel=error jsdom >/dev/null 2>&1) || true
  fi
  for cand in "$PWD/tests/node_modules" /tmp/tst/node_modules; do
    if [ -d "$cand/jsdom" ]; then export NODE_PATH="$cand"; break; fi
  done
fi
if ! node -e "require('jsdom')" >/dev/null 2>&1; then
  echo "[check] FATAL: jsdom not available"; exit 2
fi

# 0) structural sanity: single-file/offline rules + script syntax
python3 tools/_struct.py "$TARGET" || exit 2
node --check /tmp/_chk_app.js || { echo "[check] FATAL: JS syntax error"; exit 2; }
echo "[check] node --check OK"

# target default se alag ho to SS3D engine source usi file se extract karo
if [ "$TARGET" != "$PWD/index.html" ]; then
  python3 tools/_extract_engine.py "$TARGET" /tmp/_eng_target.js || exit 2
  export SS_ENG=/tmp/_eng_target.js
fi
export SS_TARGET="$TARGET"

run() { # run <label> <file> <expected-pass>
  local out n
  out="$(node "$2" 2>&1)"
  n="$(printf '%s\n' "$out" | grep -c '^PASS')"
  if printf '%s' "$out" | grep -qE '^FAIL|RUNTIME ERRORS:'; then
    printf '%s\n' "$out" | grep -E '^FAIL|RUNTIME ERRORS:' | head -8
    echo "[check] FAIL: $1 ($n pass but errors present)"; return 1
  fi
  if [ "$n" -lt "$3" ]; then
    echo "[check] FAIL: $1 only $n/$3 pass"; printf '%s\n' "$out" | tail -5; return 1
  fi
  echo "[check] PASS: $1 — $n/$3"
}
rc=0
run "smoke (E2E jsdom)"      tests/smoke-v40.js    41 || rc=1
run "v40 feature extras"     tests/v40extra.js     16 || rc=1
run "v41 wave features"      tests/v41extra.js     14 || rc=1
run "software-3D renderers"  tests/render40.js     12 || rc=1
run "SS3D engine"            tests/engine3d-v40.js  9 || rc=1
run "v42 extras"             tests/v42extra.js      4 || rc=1
run "v43 a11y/SW contract"   tests/v43extra.js      6 || rc=1
run "v44 art/type tokens"     tests/v44extra.js     11 || rc=1
run "v45 skelly port + motion" tests/v45extra.js     10 || rc=1
run "truck game headless"      tests/truck-game.js     10 || rc=1
run "v46 sw scope + game contract" tests/v46extra.js  4 || rc=1

# quality gates (academy-backed, tools/baseline.json = ratchet)
if node tools/contrast.js "$TARGET"; then echo "[check] PASS: WCAG contrast gate"; else echo "[check] FAIL: WCAG contrast gate"; rc=1; fi
if node tools/perf.js "$TARGET"; then echo "[check] PASS: size/budget ratchet"; else echo "[check] FAIL: size/budget ratchet"; rc=1; fi

echo "[check] target: $TARGET"
if [ $rc -eq 0 ]; then echo "[check] ALL GREEN (137 tests + 2 gates)"; else echo "[check] GATE FAILED"; fi
exit $rc
