#!/usr/bin/env bash
# Round 27 Matplotlib Part O browser QA — part A: visuals for all four
# lessons + the home page's honest published-state, light + dark + mobile.
set -u
cd /home/z/my-project

OUT=scratch/mpl-qa-round27
rm -rf "$OUT"
mkdir -p "$OUT"

agent-browser close >/dev/null 2>&1 || true

PORT=3127
pkill -f "standalone/server" >/dev/null 2>&1 || true
sleep 1
NODE_ENV=production PORT=$PORT HOSTNAME=127.0.0.1 nohup bun .next/standalone/server.js >/tmp/mpl-qa27-server.log 2>&1 &

code=000
for i in $(seq 1 40); do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:$PORT/" 2>/dev/null || true)
  [ "$code" = "200" ] && break
  sleep 1
done
echo "production server: $code (after ${i}s)"
[ "$code" != "200" ] && { cat /tmp/mpl-qa27-server.log; exit 1; }

go () { agent-browser eval "location.hash = '$1'; 'nav'" >/dev/null 2>&1; }

snap () {
  go "$2"
  sleep "${3:-4}"
  agent-browser screenshot "$OUT/$1.png" >/dev/null 2>&1
  echo "captured $1"
}

# cache-busting query: the fresh browser must never reuse a previous
# build's chunks
agent-browser open "http://127.0.0.1:$PORT/?fresh=27a#/matplotlib" >/dev/null 2>&1
sleep 6
agent-browser get text "body" 2>/dev/null | grep -q "65 of 78" \
  && echo "home: honest published-state (65 of 78 lessons)" \
  || echo "PUBLISHED COUNT CHECK FAILED (expected 65 of 78)"
agent-browser screenshot "$OUT/01-home-light.png" >/dev/null 2>&1
echo "captured 01-home-light"

# --- Part O views --------------------------------------------------------
snap 02-part-o-light       "#/matplotlib/part/O" 3
snap 03-lesson-mp62-light  "#/matplotlib/lesson/mp-62" 5
snap 04-lesson-mp63-light  "#/matplotlib/lesson/mp-63" 5
snap 05-lesson-mp64-light  "#/matplotlib/lesson/mp-64" 5
snap 06-lesson-mp65-light  "#/matplotlib/lesson/mp-65" 5

# --- dark theme ----------------------------------------------------------
agent-browser eval "localStorage.setItem('dataverse-theme', 'dark'); 'set'" >/dev/null 2>&1
agent-browser open "http://127.0.0.1:$PORT/?fresh=27d#/matplotlib" >/dev/null 2>&1
sleep 5
snap 07-home-dark          "#/matplotlib" 2
snap 08-lesson-mp62-dark   "#/matplotlib/lesson/mp-62" 4
snap 09-lesson-mp63-dark   "#/matplotlib/lesson/mp-63" 4
snap 10-lesson-mp64-dark   "#/matplotlib/lesson/mp-64" 4
snap 11-lesson-mp65-dark   "#/matplotlib/lesson/mp-65" 4

# --- mobile viewport -----------------------------------------------------
agent-browser eval "localStorage.setItem('dataverse-theme', 'light'); 'set'" >/dev/null 2>&1
agent-browser set viewport 390 844 >/dev/null 2>&1
snap 12-home-mobile        "#/matplotlib" 3
snap 13-lesson-mp62-mobile "#/matplotlib/lesson/mp-62" 4
snap 14-lesson-mp63-mobile "#/matplotlib/lesson/mp-63" 4
agent-browser set viewport 1280 900 >/dev/null 2>&1

echo "PART A DONE"
