#!/usr/bin/env bash
# Final verification: console errors + layout checks on key routes post-fix.
set -u
cd /home/z/my-project
bash scripts/ensure-server.sh > /dev/null
AB="agent-browser"
LC="$(cat scripts/audit/layout-check.js)"
$AB set viewport 1440 900 >/dev/null 2>&1
for route in "#/" "#/dashboard" "#/explore" "#/lesson/a-01" "#/labs" "#/projects" "#/math/lesson/a-01" "#/tutor"; do
  $AB open "http://localhost:3000/$route" >/dev/null 2>&1
  sleep 2.5
  echo "=== $route"
  $AB eval "$LC" 2>&1 | tail -1 | head -c 260
  echo
  $AB errors 2>&1 | tail -2
done
