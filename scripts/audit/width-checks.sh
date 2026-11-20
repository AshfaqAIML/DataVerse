#!/usr/bin/env bash
# Check header clipping + overflow at tricky viewport widths.
set -u
cd /home/z/my-project
bash scripts/ensure-server.sh > /dev/null
AB="agent-browser"
LC="$(cat scripts/audit/layout-check.js)"
$AB open "http://localhost:3000/#/" >/dev/null 2>&1; sleep 2.5
for w in 1536 1280 1024 768 390 360; do
  $AB set viewport "$w" 900 >/dev/null 2>&1
  sleep 1
  echo "=== viewport $w"
  $AB eval "$LC" 2>&1 | tail -1
done
$AB set viewport 1440 900 >/dev/null 2>&1
