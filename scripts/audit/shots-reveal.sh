#!/usr/bin/env bash
# Re-shoot key routes with a scroll-through first so Reveal sections become visible.
set -u
AB="agent-browser"
D="scripts/audit/shots-reveal"
mkdir -p "$D"
SCROLL="$(cat /tmp/scroll-reveal.js)"
open_scroll_shoot() { # $1=route $2=name
  $AB open "http://localhost:3000/$1" >/dev/null 2>&1
  sleep 2.5
  $AB eval "$SCROLL" >/dev/null 2>&1
  sleep 0.5
  $AB screenshot --full --path "$D/$2.png" 2>&1 | tail -1
}
$AB set viewport 1440 900 >/dev/null 2>&1
$AB eval "(() => { document.documentElement.classList.remove('dark'); localStorage.setItem('theme','light'); return 'light'; })()" >/dev/null 2>&1
open_scroll_shoot "#/" "home-d-light"
open_scroll_shoot "#/explore" "explore-d-light"
open_scroll_shoot "#/dashboard" "dashboard-d-light"
open_scroll_shoot "#/tutor" "tutor-d-light"
open_scroll_shoot "#/sql/lab" "sql-lab-d-light"
open_scroll_shoot "#/course" "course-d-light"
$AB eval "(() => { document.documentElement.classList.add('dark'); localStorage.setItem('theme','dark'); return 'dark'; })()" >/dev/null 2>&1
open_scroll_shoot "#/" "home-d-dark"
open_scroll_shoot "#/dashboard" "dashboard-d-dark"
$AB eval "(() => { document.documentElement.classList.remove('dark'); localStorage.setItem('theme','light'); return 'light'; })()" >/dev/null 2>&1
echo DONE
