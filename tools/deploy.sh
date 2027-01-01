#!/usr/bin/env bash
# StudySaathi deploy — workspace -> GitHub Pages (arbazx1407/studysaathi, branch main).
# Usage: GITHUB_PAT=ghp_xxx tools/deploy.sh ["commit message"]
#   ya:  tools/deploy.sh ghp_xxx ["commit message"]
# Karta hai: test gate -> repo clone sync -> commit -> push (PAT sirf push URL me, kabhi store/dump nahi)
#            -> live md5 + sw cache poll (8 x 15s).
set -u
cd "$(dirname "$0")/.."
PAT="${GITHUB_PAT:-${1:-}}"
MSG="${2:-${1:+}}"
[ -n "$PAT" ] || { case "${1:-}" in ghp_*|github_pat_*) PAT="$1"; MSG="${2:-}";; esac; }
[ -n "$PAT" ] || { echo "[deploy] FATAL: PAT chahiye (GITHUB_PAT env ya arg 1)"; exit 2; }
MSG="${MSG:-deploy: $(date -u +%Y-%m-%dT%H:%MZ) build}"
REPO="${REPO_DIR:-/tmp/sspages}"
REMOTE="https://arbazx1407:${PAT}@github.com/arbazx1407/studysaathi.git"
LIVE="https://arbazx1407.github.io/studysaathi/"

echo "[deploy] 1/5 test gate ..."
bash tools/check.sh || { echo "[deploy] ABORT: gate failed"; exit 1; }

echo "[deploy] 2/5 sync workspace -> $REPO ..."
[ -d "$REPO/.git" ] || { echo "[deploy] FATAL: $REPO clone missing"; exit 2; }
for f in index.html sw.js manifest.webmanifest REPORT.md PROMPT-CHATGPT.md PROMPT-V41-50WAVES.md BLUEPRINT-M1.md FEATURE_BACKLOG.md BACKLOG.md; do
  [ -f "$f" ] && cp "$f" "$REPO/$f"
done
cp -r assets/. "$REPO/assets/" 2>/dev/null
mkdir -p "$REPO/truck"
for f in truck/index.html truck/sw.js truck/README.md; do [ -f "$f" ] && cp "$f" "$REPO/truck/"; done
mkdir -p "$REPO/tests" "$REPO/tools"
cp tests/*.js "$REPO/tests/" 2>/dev/null
cp tools/devserver.js tools/check.sh tools/ingest-cg.sh tools/deploy.sh tools/_struct.py tools/_extract_engine.py tools/contrast.js tools/perf.js tools/baseline.json tools/contrast-allowlist.json "$REPO/tools/" 2>/dev/null
cd "$REPO"
git add -A
if git diff --cached --quiet; then echo "[deploy] nothing to commit (tree clean)"; else
  git -c user.name="arbazx1407" -c user.email="arbazx1407@users.noreply.github.com" commit -q -m "$MSG"
  echo "[deploy] committed: $(git log --oneline -1)"
fi

echo "[deploy] 3/5 push main ..."
git push -q "$REMOTE" main 2>/tmp/_push_err || { echo "[deploy] FATAL push:"; sed "s/$PAT/<PAT>/g" /tmp/_push_err | head -5; exit 1; }
echo "[deploy] pushed $(git rev-parse --short HEAD)"

echo "[deploy] 4/5 live verify (md5 + sw cache) ..."
WANT_MD5=$(md5sum index.html | cut -d' ' -f1)
WANT_SW=$(grep -o "ss-v[0-9]*-1" sw.js | head -1)
ok=""
for i in 1 2 3 4 5 6 7 8; do
  sleep 15
  GOT_MD5=$(curl -s "$LIVE" | md5sum | cut -d' ' -f1)
  GOT_SW=$(curl -s "${LIVE}sw.js" | grep -o "ss-v[0-9]*-1" | head -1)
  echo "  poll $i: md5=${GOT_MD5:0:8} sw=$GOT_SW"
  if [ "$GOT_MD5" = "$WANT_MD5" ] && [ "$GOT_SW" = "$WANT_SW" ]; then ok=1; break; fi
done
if [ -n "$ok" ]; then
  echo "[deploy] LIVE ✅ $LIVE md5=$WANT_MD5 sw=$WANT_SW (poll $i/8)"
else
  echo "[deploy] WARN: propagation incomplete after 2 min — md5 want=$WANT_MD5 got=$GOT_MD5"
  exit 3
fi
echo "[deploy] 5/5 done. Reminder: REPORT.md ki LIVE line update karna."
