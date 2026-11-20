#!/usr/bin/env bash
# Run the programmatic layout audit across key routes.
set -u
cd /home/z/my-project
bash scripts/ensure-server.sh > /dev/null
AB="agent-browser"
LC="$(cat scripts/audit/layout-check.js)"
$AB set viewport 1440 900 >/dev/null 2>&1
for route in "#/" "#/explore" "#/course" "#/part/a" "#/lesson/a-01" "#/dashboard" "#/tutor" "#/sql/lab" "#/math/lesson/a-01" "#/labs" "#/career" "#/roadmap" "#/projects" "#/assessments" "#/playground"; do
  $AB open "http://localhost:3000/$route" >/dev/null 2>&1
  sleep 2.5
  echo "=== $route"
  $AB eval "$LC" 2>&1 | tail -1
done
