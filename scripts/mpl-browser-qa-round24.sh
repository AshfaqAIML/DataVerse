#!/usr/bin/env bash
# Round 24 Matplotlib Part L browser QA — part A: visuals + explorer + demo.
# (Part B — exercise + assessment + lab — runs in mpl-browser-qa-round24b.sh
# so each script stays inside the 10-minute tool budget.)
set -u
cd /home/z/my-project

OUT=scratch/mpl-qa-round24
rm -rf "$OUT"
mkdir -p "$OUT"

agent-browser close >/dev/null 2>&1 || true

PORT=3126
NODE_ENV=production PORT=$PORT HOSTNAME=127.0.0.1 bun .next/standalone/server.js >/tmp/mpl-qa24-server.log 2>&1 &
SRV=$!

code=000
for i in $(seq 1 30); do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:$PORT/" 2>/dev/null || true)
  [ "$code" = "200" ] && break
  sleep 1
done
echo "production server: $code (after ${i}s)"
[ "$code" != "200" ] && { cat /tmp/mpl-qa24-server.log; exit 1; }

go () { agent-browser eval "location.hash = '$1'; 'nav'" >/dev/null 2>&1; }

snap () {
  go "$2"
  sleep "${3:-3}"
  agent-browser screenshot "$OUT/$1.png" >/dev/null 2>&1
  echo "captured $1"
}

# cache-busting query: the fresh browser must never reuse a previous
# build's chunks
agent-browser open "http://127.0.0.1:$PORT/?fresh=24a#/matplotlib" >/dev/null 2>&1
sleep 5
agent-browser get text "body" 2>/dev/null | head -c 80; echo
agent-browser screenshot "$OUT/01-home-light.png" >/dev/null 2>&1
echo "captured 01-home-light"
agent-browser get text "body" 2>/dev/null | grep -q "55 of 78" \
  && echo "home: honest published-state (55 of 78 lessons)" \
  || echo "published count check: inspect manually"

# --- Part L views --------------------------------------------------------
snap 02-part-l-light       "#/matplotlib/part/L" 3
snap 03-lesson-mp52-light  "#/matplotlib/lesson/mp-52" 4
snap 04-lesson-mp53-light  "#/matplotlib/lesson/mp-53" 4
snap 05-lesson-mp54-light  "#/matplotlib/lesson/mp-54" 4
snap 06-lesson-mp55-light  "#/matplotlib/lesson/mp-55" 4

# lesson h1 DOM verification against the pinned titles
for pair in "mp-52|3D Axes and Scatter Plots" "mp-53|Surface and Wireframe Plots" "mp-54|Contour Projections and 3D Bars" "mp-55|Viewing Angles and the Limits of 3D"; do
  slug="${pair%%|*}"; title="${pair#*|}"
  go "#/matplotlib/lesson/$slug"
  sleep 2
  agent-browser get text "h1" 2>/dev/null | grep -q "$title" \
    && echo "h1 verified: $slug -> $title" \
    || echo "H1 MISMATCH: $slug (expected '$title')"
done

# --- regression: Parts A-K still live ------------------------------------
snap 07-lesson-mp01-light  "#/matplotlib/lesson/mp-01" 3
snap 08-lesson-mp28-light  "#/matplotlib/lesson/mp-28" 3
snap 09-lesson-mp38-light  "#/matplotlib/lesson/mp-38" 3
snap 10-lesson-mp47-light  "#/matplotlib/lesson/mp-47" 3
snap 11-lab-light          "#/matplotlib/lab" 4
snap 12-subject-light      "#/subject/matplotlib" 3

echo "--- page errors so far ---"
agent-browser errors 2>&1 | tail -4 || true

# --- dark theme ----------------------------------------------------------
go "#/matplotlib/lesson/mp-55"
sleep 3
agent-browser eval "document.documentElement.classList.add('dark'); 'dark'" >/dev/null 2>&1
sleep 1
agent-browser screenshot "$OUT/13-lesson-mp55-dark.png" >/dev/null 2>&1
echo "captured 13-lesson-mp55-dark"
go "#/matplotlib/part/L"
sleep 2
agent-browser screenshot "$OUT/14-part-l-dark.png" >/dev/null 2>&1
echo "captured 14-part-l-dark"

# --- mobile ---------------------------------------------------------------
agent-browser eval "document.documentElement.classList.remove('dark'); 'light'" >/dev/null 2>&1
agent-browser set viewport 390 844 >/dev/null 2>&1
snap 15-home-mobile         "#/matplotlib" 3
snap 16-lesson-mp53-mobile  "#/matplotlib/lesson/mp-53" 3
snap 17-lab-mobile          "#/matplotlib/lab" 3
agent-browser set viewport 1440 900 >/dev/null 2>&1

# --- interactivity probe 1: the threed explorer in mp-55 ------------------
go "#/matplotlib/lesson/mp-55"
sleep 4
agent-browser get text "body" 2>/dev/null | grep -q "3D Projection Explorer" \
  && echo "threed explorer: renders" \
  || echo "threed explorer: inspect manually"
agent-browser get text "body" 2>/dev/null | grep -q "M row 0" \
  && echo "threed explorer: projection-matrix readback rendered" \
  || echo "matrix readback check: inspect manually"
agent-browser get text "body" 2>/dev/null | grep -q "draw order" \
  && echo "threed explorer: depth-sort readback rendered" \
  || echo "draw order check: inspect manually"
agent-browser get text "body" 2>/dev/null | grep -q "2D companion" \
  && echo "threed explorer: the 2D companion renders" \
  || echo "2D companion check: inspect manually"
# switch the lens to ortho: M row 3 becomes [0.0000, 0.0000, 0.0000, 20.0000]
agent-browser eval "var b = Array.from(document.querySelectorAll('button')).find(b => /lens:/.test(b.textContent)); if (b) { b.scrollIntoView(); b.click(); 'lens -> ortho' } else { 'LENS BUTTON NOT FOUND' }" 2>&1 | tail -1
sleep 1
agent-browser get text "body" 2>/dev/null | grep -q "0.0000, 0.0000, 0.0000, 20.0000" \
  && echo "threed explorer: ortho lens -> M row 3 is [0, 0, 0, 20] (matplotlib-exact)" \
  || echo "ortho M row 3 check: inspect manually"
agent-browser screenshot "$OUT/18-threed-ortho.png" >/dev/null 2>&1
# switch the box aspect preset to equal-to-data
agent-browser eval "var b = Array.from(document.querySelectorAll('button')).find(b => /box equal to data/.test(b.textContent)); if (b) { b.scrollIntoView(); b.click(); 'box -> equal' } else { 'BOX BUTTON NOT FOUND' }" 2>&1 | tail -1
sleep 1
agent-browser get text "body" 2>/dev/null | grep -q "8, 8, 1.4" \
  && echo "threed explorer: equal-data preset -> the simulated call shows (8, 8, 1.4)" \
  || echo "equal-aspect call check: inspect manually"
agent-browser screenshot "$OUT/19-threed-equal-box.png" >/dev/null 2>&1
# move the elevation slider to 90 (top-down map)
agent-browser eval "var sliders = Array.from(document.querySelectorAll('input[type=range]')); var s = sliders[0]; if (s) { var setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; setter.call(s, '90'); s.dispatchEvent(new Event('input', { bubbles: true })); 'elev -> 90' } else { 'NO SLIDER' }" 2>&1 | tail -1
sleep 1
agent-browser screenshot "$OUT/20-threed-topdown.png" >/dev/null 2>&1
echo "threed explorer: elevation slider swept to 90 (top-down view)"

# --- interactivity probe 2: real in-browser 3D execution ------------------
# run the mp-55 final report demo (the LAST 'Run this figure' button)
go "#/matplotlib/lesson/mp-55"
sleep 3
IMGS0=$(agent-browser eval "document.querySelectorAll('img').length" 2>/dev/null | tail -1 | tr -d '"')
agent-browser eval "var bs = Array.from(document.querySelectorAll('button')).filter(b => b.textContent.trim().startsWith('Run this figure')); var b = bs[bs.length - 1]; if (b) { b.scrollIntoView(); b.click(); 'clicked' } else { 'NOT FOUND' }" 2>&1 | grep -q clicked && echo "demo: clicked Run on the valley report demo (engine loading + 3D render)"
RENDERED="no"
for i in $(seq 1 90); do
  NOW=$(agent-browser eval "document.querySelectorAll('img').length" 2>/dev/null | tail -1 | tr -d '"')
  [ -n "$NOW" ] && [ "$NOW" -gt "$IMGS0" ] 2>/dev/null && { echo "demo: the 3D valley report figure RENDERED in browser after ~$((i*2))s"; RENDERED="yes"; break; }
  sleep 2
done
[ "$RENDERED" = "no" ] && echo "demo: figure did NOT render within 180s — investigate"
agent-browser get text "body" 2>/dev/null | grep -q "camera        : elev 32 azim -55" \
  && echo "mp-55 report demo RAN in browser: the camera readback is live stdout" \
  || agent-browser get text "body" 2>/dev/null | grep -q "floor levels" \
  && echo "mp-55 report demo RAN in browser: readbacks are live stdout" \
  || echo "demo stdout check: inspect manually"
agent-browser screenshot "$OUT/21-demo-executed.png" >/dev/null 2>&1

echo "--- final page errors ---"
agent-browser errors 2>&1 | tail -6 || true

echo "--- auth regression (curl, no real consent) ---"
curl -s -o /dev/null -w "google-init: %{http_code} -> %{redirect_url}\n" "http://127.0.0.1:$PORT/api/auth/google" | sed -E 's/state=[^&]+/state=<present>/;s/client_id=[^&]+/client_id=<present>/'
curl -s -o /dev/null -w "callback forged state: %{http_code} -> %{redirect_url}\n" "http://127.0.0.1:$PORT/api/auth/google/callback?code=x&state=forged"
curl -s -o /dev/null -w "session route: %{http_code}\n" "http://127.0.0.1:$PORT/api/auth/session"

kill $SRV 2>/dev/null || true
agent-browser close >/dev/null 2>&1 || true
echo "QA part A complete — captures in scratch/mpl-qa-round24"
