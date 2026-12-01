#!/usr/bin/env bash
# Round 21 Matplotlib Part I browser QA against the PRODUCTION server.
#
# Doctrine as Rounds 13-20: the 4 GB sandbox cannot finish a cold dev
# compile reliably, so QA runs against the standalone production build.
# SPA rules: open ONCE, navigate by location.hash afterwards. Engine rule:
# at most two in-browser engine mounts per session (one demo + one
# exercise), lab preset verified by code-load only.
set -u
cd /home/z/my-project

OUT=scratch/mpl-qa-round21
rm -rf "$OUT"
mkdir -p "$OUT"

PORT=3122
NODE_ENV=production PORT=$PORT HOSTNAME=127.0.0.1 bun .next/standalone/server.js >/tmp/mpl-qa21-server.log 2>&1 &
SRV=$!

code=000
for i in $(seq 1 30); do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:$PORT/" 2>/dev/null || true)
  [ "$code" = "200" ] && break
  sleep 1
done
echo "production server: $code (after ${i}s)"
[ "$code" != "200" ] && { cat /tmp/mpl-qa21-server.log; exit 1; }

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
agent-browser get text "body" 2>/dev/null | grep -q "41 of 78" \
  && echo "home: honest published-state (41 of 78 lessons)" \
  || echo "published count check: inspect manually"

# --- Part I views --------------------------------------------------------
snap 02-part-i-light       "#/matplotlib/part/I" 3
snap 03-lesson-mp38-light  "#/matplotlib/lesson/mp-38" 4
snap 04-lesson-mp39-light  "#/matplotlib/lesson/mp-39" 4
snap 05-lesson-mp40-light  "#/matplotlib/lesson/mp-40" 4
snap 06-lesson-mp41-light  "#/matplotlib/lesson/mp-41" 4

# --- regression: Parts A-H still live ------------------------------------
snap 07-lesson-mp01-light  "#/matplotlib/lesson/mp-01" 3
snap 08-lesson-mp11-light  "#/matplotlib/lesson/mp-11" 3
snap 09-lesson-mp19-light  "#/matplotlib/lesson/mp-19" 3
snap 10-lesson-mp23-light  "#/matplotlib/lesson/mp-23" 3
snap 11-lesson-mp28-light  "#/matplotlib/lesson/mp-28" 3
snap 12-lesson-mp33-light  "#/matplotlib/lesson/mp-33" 3
snap 13-lab-light          "#/matplotlib/lab" 4
snap 14-subject-light      "#/subject/matplotlib" 3

echo "--- page errors so far ---"
agent-browser errors 2>&1 | tail -4 || true

# --- dark theme ----------------------------------------------------------
go "#/matplotlib/lesson/mp-39"
sleep 3
agent-browser eval "document.documentElement.classList.add('dark'); 'dark'" >/dev/null 2>&1
sleep 1
agent-browser screenshot "$OUT/15-lesson-mp39-dark.png" >/dev/null 2>&1
echo "captured 15-lesson-mp39-dark"
go "#/matplotlib/part/I"
sleep 2
agent-browser screenshot "$OUT/16-part-i-dark.png" >/dev/null 2>&1
echo "captured 16-part-i-dark"

# --- mobile ---------------------------------------------------------------
agent-browser eval "document.documentElement.classList.remove('dark'); 'light'" >/dev/null 2>&1
agent-browser set viewport 390 844 >/dev/null 2>&1
snap 17-home-mobile         "#/matplotlib" 3
snap 18-lesson-mp40-mobile  "#/matplotlib/lesson/mp-40" 3
snap 19-lab-mobile          "#/matplotlib/lab" 3
agent-browser set viewport 1440 900 >/dev/null 2>&1

# --- interactivity probes --------------------------------------------------
SLIDE () { # $1 = index among ranges, $2 = value, $3 = label
  agent-browser eval "var rs = document.querySelectorAll('input[type=range]'); var s = rs[$1]; if (s) { var setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; setter.call(s, '$2'); s.dispatchEvent(new Event('input', { bubbles: true })); 'set $3 to $2' } else { 'SLIDER $1 NOT FOUND (' + rs.length + ' ranges)' }" 2>&1 | tail -1
}

# probe 1: the image explorer in mp-38 — click a pixel, read the inspector
go "#/matplotlib/lesson/mp-38"
sleep 4
CLICKPIX () {
  agent-browser eval "var rects = document.querySelectorAll('svg rect[fill=\\\"transparent\\\'][class*=cursor-crosshair]'); if (rects.length > $2) { rects[$2].dispatchEvent(new MouseEvent('click', {bubbles: true})); 'clicked pixel slot $2' } else { 'PIXEL $2 NOT FOUND (' + rects.length + ' hit rects)' }" 2>&1 | tail -1
}
CLICKPIX 0 14
sleep 1
agent-browser screenshot "$OUT/20-image-mp38.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -q "data\[5, 6\]" \
  && echo "image explorer: pixel (5, 6) inspected -> row/col/value readback live" \
  || echo "image pixel inspection: inspect manually"

# probe 2: the display-control explorer in mp-39 — switch origin + bilinear
go "#/matplotlib/lesson/mp-39"
sleep 4
agent-browser eval "var b = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'origin=\"lower\"'); if (b) { b.click(); 'origin -> lower' } else { 'ORIGIN BUTTON NOT FOUND' }" 2>&1 | tail -1
sleep 1
agent-browser eval "var b = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'bilinear'); if (b) { b.click(); 'interp -> bilinear' } else { 'INTERP BUTTON NOT FOUND' }" 2>&1 | tail -1
sleep 1
agent-browser screenshot "$OUT/21-image-mp39-lower-bilinear.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -q "near the bottom" \
  && echo "image explorer: origin lower -> row 0 renders near the bottom (readback updated)" \
  || echo "origin readback: inspect manually"

# probe 3: the rgb explorer in mp-41 — alpha slider + channel toggle
go "#/matplotlib/lesson/mp-41"
sleep 4
SLIDE 0 0.25 alpha
sleep 1
agent-browser eval "var b = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'G channel on'); if (b) { b.click(); 'G channel -> off' } else { 'G BUTTON NOT FOUND' }" 2>&1 | tail -1
sleep 1
agent-browser screenshot "$OUT/22-rgb-mp41.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -q "alpha 0.25" \
  && echo "rgb explorer: alpha 0.25 + G off -> composite readback live" \
  || echo "rgb composite check: inspect manually"

# probe 4: real in-browser execution — run the mp-40 honest colorbar demo
go "#/matplotlib/lesson/mp-40"
sleep 3
IMGS0=$(agent-browser eval "document.querySelectorAll('img').length" 2>/dev/null | tail -1 | tr -d '"')
agent-browser eval "var b = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim().startsWith('Run this figure')); if (b) { b.scrollIntoView(); b.click(); 'clicked' } else { 'NOT FOUND' }" 2>&1 | grep -q clicked && echo "demo: clicked Run via JS (engine loading)"
for i in $(seq 1 120); do
  NOW=$(agent-browser eval "document.querySelectorAll('img').length" 2>/dev/null | tail -1 | tr -d '"')
  [ -n "$NOW" ] && [ "$NOW" -gt "$IMGS0" ] 2>/dev/null && { echo "demo: rendered figure appeared after ~$((i*2))s"; break; }
  sleep 2
done
agent-browser eval "document.body.innerText.includes('clim') && document.body.innerText.includes('canopy temperature (deg C)')" 2>/dev/null | grep -q true \
  && echo "plotDemo RAN in browser: clim + colorbar label in the live stdout" \
  || echo "demo stdout check: inspect manually"
agent-browser screenshot "$OUT/23-demo-executed.png" >/dev/null 2>&1

# probe 5: exercise auto-grading end-to-end (mpi-b1)
go "#/matplotlib/part/I"
sleep 2
agent-browser eval "var b = Array.from(document.querySelectorAll('button, [role=button], [role=tab]')).find(b => /^Exercises/.test(b.textContent.trim())); if (b) { b.scrollIntoView(); b.click(); 'tab clicked' } else { 'TAB NOT FOUND' }" 2>&1 | grep -q "tab clicked" && echo "part page: opened the Exercises tab"
sleep 3

SCOPE="var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('The first picture, read back')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } panel ? 'scoped' : 'NOT FOUND'"
agent-browser eval "$SCOPE" 2>&1 | grep -q scoped && echo "exercise: scoped to mpi-b1's panel"

agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('The first picture, read back')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = panel && Array.from(panel.querySelectorAll('button')).find(function(b) { return /worked solution/i.test(b.textContent); }); if (b) { b.scrollIntoView(); b.click(); 'revealed' } else { 'NO SOLUTION BUTTON' }" 2>&1 | grep -q revealed && echo "exercise: revealed the worked solution"
sleep 2

agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('The first picture, read back')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var pres = Array.from(panel.querySelectorAll('pre')); var pre = pres.find(function(p) { return p.textContent.trim().startsWith('import matplotlib'); }); var ta = panel.querySelector('textarea'); if (pre && ta) { var setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set; setter.call(ta, pre.textContent); ta.dispatchEvent(new Event('input', { bubbles: true })); 'solution typed (' + pre.textContent.length + ' chars)' } else { 'NO PRE OR TEXTAREA' }" 2>&1 | grep -q "solution typed" && echo "exercise: typed the solution into the editor"
sleep 3
IMGS1=$(agent-browser eval "document.querySelectorAll('img').length" 2>/dev/null | tail -1 | tr -d '"')
agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('The first picture, read back')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = Array.from(panel.querySelectorAll('button')).find(function(b) { return b.textContent.trim() === 'Run' || b.textContent.trim().startsWith('Load engine'); }); b ? (b.scrollIntoView(), b.click(), 'run clicked') : 'NO RUN'" 2>&1 | grep -q "run clicked" && echo "exercise: ran the typed solution"
for i in $(seq 1 120); do
  NOW=$(agent-browser eval "document.querySelectorAll('img').length" 2>/dev/null | tail -1 | tr -d '"')
  [ -n "$NOW" ] && [ "$NOW" -gt "$IMGS1" ] 2>/dev/null && { echo "exercise: solution rendered its figure after ~$((i*2))s"; break; }
  sleep 2
done
agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('The first picture, read back')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = Array.from(panel.querySelectorAll('button')).find(function(b) { return b.textContent.trim() === 'Check'; }); b ? (b.scrollIntoView(), b.click(), 'check clicked') : 'NO CHECK'" 2>&1 | grep -q "check clicked" && echo "exercise: clicked Check with the solution"
for i in $(seq 1 40); do
  agent-browser eval "document.body.innerText.includes('solved')" 2>/dev/null | grep -q true && { echo "SOLVED BADGE APPEARED after ~$((i*2))s"; break; }
  sleep 2
done
sleep 2
agent-browser screenshot "$OUT/24-exercise-solved.png" >/dev/null 2>&1

# probe 6: the 19th lab preset (code-load check; engine budget spent above)
go "#/matplotlib/lab"
sleep 4
agent-browser find text "Images: the thermal survey atlas" click >/dev/null 2>&1 && echo "lab: clicked the images preset"
sleep 2
agent-browser screenshot "$OUT/25-lab-images.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -q "The Part I toolkit on one page" \
  && echo "images preset loaded (its blurb renders from the preset data)" \
  || echo "preset check: inspect manually"

echo "--- final page errors ---"
agent-browser errors 2>&1 | tail -6 || true

echo "--- auth regression (curl, no real consent) ---"
curl -s -o /dev/null -w "google-init: %{http_code} -> %{redirect_url}\n" "http://127.0.0.1:$PORT/api/auth/google" | sed -E 's/state=[^&]+/state=<present>/;s/client_id=[^&]+/client_id=<present>/'
curl -s -o /dev/null -w "callback forged state: %{http_code} -> %{redirect_url}\n" "http://127.0.0.1:$PORT/api/auth/google/callback?code=x&state=forged"
curl -s -o /dev/null -w "session route: %{http_code}\n" "http://127.0.0.1:$PORT/api/auth/session"

kill $SRV 2>/dev/null || true
echo "QA capture complete — captures in scratch/mpl-qa-round21"
