#!/usr/bin/env bash
# Round 13 Matplotlib course browser QA against the PRODUCTION server.
#
# Why production: the sandbox's 4 GB RAM cannot complete a cold Turbopack
# dev compile of the page (the dev supervisor had already OOM-cycled 27x
# before this round began), while the standalone production build boots in
# ~1 s at ~150 MB and serves exactly the code that passed the build. QA
# against it verifies the artifact users actually receive.
#
# SPA rules: no `networkidle` (irrelevant here), and `open` ONCE — later
# navigation via location.hash (hash changes never fire `load`).
set -u
cd /home/z/my-project

OUT=scratch/mpl-qa
rm -rf "$OUT"
mkdir -p "$OUT"

PORT=3111
NODE_ENV=production PORT=$PORT HOSTNAME=127.0.0.1 bun .next/standalone/server.js >/tmp/mpl-qa-server.log 2>&1 &
SRV=$!

code=000
for i in $(seq 1 30); do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:$PORT/" 2>/dev/null || true)
  [ "$code" = "200" ] && break
  sleep 1
done
echo "production server: $code (after ${i}s)"
[ "$code" != "200" ] && { cat /tmp/mpl-qa-server.log; exit 1; }

go () { agent-browser eval "location.hash = '$1'; 'nav'" >/dev/null 2>&1; }

snap () {
  go "$2"
  sleep "${3:-3}"
  agent-browser screenshot "$OUT/$1.png" >/dev/null 2>&1
  echo "captured $1"
}

agent-browser open "http://127.0.0.1:$PORT/#/matplotlib" >/dev/null 2>&1
sleep 4
agent-browser screenshot "$OUT/01-home-light.png" >/dev/null 2>&1
echo "captured 01-home-light"

snap 02-part-a-light      "#/matplotlib/part/A" 3
snap 03-lesson-mp01-light "#/matplotlib/lesson/mp-01" 3
snap 04-lesson-mp03-light "#/matplotlib/lesson/mp-03" 3
snap 05-lesson-mp06-light "#/matplotlib/lesson/mp-06" 3
snap 06-lesson-mp08-light "#/matplotlib/lesson/mp-08" 3
snap 07-lab-light         "#/matplotlib/lab" 3
snap 08-subject-light     "#/subject/matplotlib" 3
snap 09-school-e-light    "#/school/python-libraries" 3

echo "--- page errors ---"
agent-browser errors 2>&1 | tail -4 || true

# dark theme
go "#/matplotlib/lesson/mp-03"
sleep 3
agent-browser eval "document.documentElement.classList.add('dark'); 'dark'" >/dev/null 2>&1
sleep 1
agent-browser screenshot "$OUT/10-lesson-mp03-dark.png" >/dev/null 2>&1
echo "captured 10-lesson-mp03-dark"

# mobile
agent-browser set viewport 390 844 >/dev/null 2>&1
agent-browser eval "document.documentElement.classList.remove('dark'); 'light'" >/dev/null 2>&1
snap 11-home-mobile        "#/matplotlib" 3
snap 12-lesson-mp03-mobile "#/matplotlib/lesson/mp-03" 3
snap 13-lab-mobile         "#/matplotlib/lab" 3
agent-browser set viewport 1440 900 >/dev/null 2>&1

# interactivity probe: anatomy explorer (click the legend part)
go "#/matplotlib/lesson/mp-03"
sleep 3
agent-browser find text "— durian" click >/dev/null 2>&1 && echo "anatomy: clicked the legend part"
sleep 1
agent-browser screenshot "$OUT/14-anatomy-legend-selected.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -q "maps labels to artists" \
  && echo "anatomy explanation UPDATED after click" \
  || echo "MISSING legend explanation after click"

# plotViz subplots probe: switch to the 2x3 preset
agent-browser find text "2 x 3" click >/dev/null 2>&1 && echo "subplots: clicked 2x3 preset"
sleep 1
agent-browser screenshot "$OUT/15-subplots-2x3.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -q "dashboard grid" \
  && echo "subplots note updated for 2x3" \
  || echo "MISSING 2x3 note"

# colormap explorer probe: switch to jet
agent-browser find text "jet" click >/dev/null 2>&1 && echo "colormap: clicked jet"
sleep 1
agent-browser get text "body" 2>/dev/null | grep -q "Famous, and a bad choice" \
  && echo "jet note displayed" \
  || echo "MISSING jet note"

kill $SRV 2>/dev/null
echo "QA capture complete"
