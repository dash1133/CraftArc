#!/usr/bin/env bash
# Runs the automated steps of the website change checklist (CLAUDE.md) in order.
# Usage: bash website/tests/check_all.sh     Exit code is non-zero if any required step fails.
# The launch check is informational: it reports NOT READY while placeholders are on the site.
set -u
cd "$(dirname "$0")/../.."
fail=0
step() { echo; echo "== $1"; }

step "0. Code lint and static build (Next.js export to website/out)"
[ -d website/node_modules ] || (cd website && npm ci --no-audit --no-fund >/dev/null) || fail=1
(cd website && npm run lint --silent) || fail=1
out=$(cd website && npm run build 2>&1); rc=$?
echo "$out" | grep -E "Compiled|Exporting|rror" ; [ "$rc" -eq 0 ] || { echo "$out" | tail -30; fail=1; }
node website/tests/check_build_fresh.mjs || fail=1
if [ -n "$(git status --porcelain website/out)" ]; then
  echo "NOTE: website/out changed. Commit it with the source changes: Vercel serves exactly these files and builds nothing."
fi

step "1. AI-writing fingerprints and word rules: the checks themselves still work"
python3 website/tests/copy_lint.py --self-test || fail=1

step "1-3. Copy lint: the page against Dash's final copy (both ways), client name and price, then the writing rules"
out=$(python3 website/tests/copy_lint.py 2>&1); rc=$?
echo "$out" | grep -v "  WARN " ; [ "$rc" -eq 0 ] || fail=1

step "5. Browser tests: the six sections, the video slot, the tabs, How it works, image slots, the discovery call form and its routing, the footer"
out=$(node website/tests/e2e.mjs 2>&1); rc=$?
echo "$out" | grep -E "FAIL|passed, " ; [ "$rc" -eq 0 ] || fail=1

step "5b. Preview website: one self-contained page for the claude.ai artifact, checked under the artifact's rules"
(cd website && npm run preview:build --silent) || fail=1
out=$(node website/tests/preview_check.mjs 2>&1); rc=$?
echo "$out" | grep -E "FAIL|passed, " ; [ "$rc" -eq 0 ] || fail=1

step "10. Launch check (informational)"
python3 website/tests/launch_check.py | tail -1

echo
if [ "$fail" -eq 0 ]; then echo "AUTOMATED CHECKS PASSED. Now finish the manual items in CLAUDE.md (visual check, docs, report)."; else echo "AUTOMATED CHECKS FAILED. Fix them before completing the request."; fi
exit $fail
