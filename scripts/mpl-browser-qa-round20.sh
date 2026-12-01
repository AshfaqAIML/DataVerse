#!/usr/bin/env bash
# Round 20 Matplotlib Part H browser QA against the PRODUCTION server.
#
# Doctrine as Rounds 13-19: the 4 GB sandbox cannot finish a cold dev
# compile reliably, so QA runs against the standalone production build.
# SPA rules: open ONCE, navigate by location.hash afterwards. Engine rule:
# at most two in-browser engine mounts per session (one demo + one
# exercise), lab preset verified by code-load only.
set -u
cd /home/z/my-project

OUT=scratch/mpl-qa-round20
rm -rf "$OUT"
mkdir -p "$OUT"

PORT=3121
NODE_ENV=production PORT=$PORT HOSTNAME=127.0.0.1 bun .next/standalone/server.js >/tmp/mpl-qa20-server.log 2>&1 &
SRV=$!

code=000
for i in $(seq 1 30); do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:$PORT/" 2>/dev/null || true)
  [ "$code" = "200" ] && break
  sleep 1
done
echo "production server: $code (after ${i}s)"
[ "$code" != "200" ] && { cat /tmp/mpl-qa20-server.log; exit 1; }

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
agent-browser get text "body" 2>/dev/null | grep -q "37 of 78" \
  && echo "home: honest published-state (37 of 78 lessons)" \
  || echo "published count check: inspect manually"

# --- Part H views --------------------------------------------------------
snap 02-part-h-light       "#/matplotlib/part/H" 3
snap 03-lesson-mp33-light  "#/matplotlib/lesson/mp-33" 4
snap 04-lesson-mp34-light  "#/matplotlib/lesson/mp-34" 4
snap 05-lesson-mp35-light  "#/matplotlib/lesson/mp-35" 4
snap 06-lesson-mp36-light  "#/matplotlib/lesson/mp-36" 4
snap 07-lesson-mp37-light  "#/matplotlib/lesson/mp-37" 4

# --- regression: Parts A-G still live -------------------------------------
snap 08-lesson-mp01-light  "#/matplotlib/lesson/mp-01" 3
snap 09-lesson-mp11-light  "#/matplotlib/lesson/mp-11" 3
snap 10-lesson-mp19-light  "#/matplotlib/lesson/mp-19" 3
snap 11-lesson-mp23-light  "#/matplotlib/lesson/mp-23" 3
snap 12-lesson-mp28-light  "#/matplotlib/lesson/mp-28" 3
snap 13-lab-light          "#/matplotlib/lab" 4
snap 14-subject-light      "#/subject/matplotlib" 3

echo "--- page errors so far ---"
agent-browser errors 2>&1 | tail -4 || true

# --- dark theme ----------------------------------------------------------
go "#/matplotlib/lesson/mp-34"
sleep 3
agent-browser eval "document.documentElement.classList.add('dark'); 'dark'" >/dev/null 2>&1
sleep 1
agent-browser screenshot "$OUT/15-lesson-mp34-dark.png" >/dev/null 2>&1
echo "captured 15-lesson-mp34-dark"
go "#/matplotlib/part/H"
sleep 2
agent-browser screenshot "$OUT/16-part-h-dark.png" >/dev/null 2>&1
echo "captured 16-part-h-dark"

# --- mobile ---------------------------------------------------------------
agent-browser eval "document.documentElement.classList.remove('dark'); 'light'" >/dev/null 2>&1
agent-browser set viewport 390 844 >/dev/null 2>&1
snap 17-home-mobile         "#/matplotlib" 3
snap 18-lesson-mp36-mobile  "#/matplotlib/lesson/mp-36" 3
snap 19-lab-mobile          "#/matplotlib/lab" 3
agent-browser set viewport 1440 900 >/dev/null 2>&1

# --- interactivity probes --------------------------------------------------
SLIDE () { # $1 = index among ranges, $2 = value, $3 = label
  agent-browser eval "var rs = document.querySelectorAll('input[type=range]'); var s = rs[$1]; if (s) { var setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; setter.call(s, '$2'); s.dispatchEvent(new Event('input', { bubbles: true })); 'set $3 to $2' } else { 'SLIDER $1 NOT FOUND (' + rs.length + ' ranges)' }" 2>&1 | tail -1
}

# probe 1: the hexbin lattice explorer in mp-33 (gridsize 4 -> 9)
go "#/matplotlib/lesson/mp-33"
sleep 4
SLIDE 0 9 gridsize
sleep 1
agent-browser screenshot "$OUT/20-hexbin-mp33.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -q "nx = 9" \
  && echo "hexbin explorer: gridsize 9 -> lattice re-derived (ny = int(9/sqrt(3)) = 5)" \
  || echo "hexbin lattice check: inspect manually"

# probe 2: the level-set explorer in mp-34 (level 0.8 -> 0.25)
go "#/matplotlib/lesson/mp-34"
sleep 4
SLIDE 0 0.25 level
sleep 1
agent-browser screenshot "$OUT/21-contour-mp34.png" >/dev/null 2>&1
agent-browser eval "var t = document.body.innerText; /level[\\s\\u00A0]*: 0\\.25/.test(t)" 2>/dev/null | grep -q true \
  && echo "contour explorer: level 0.25 -> the slice readout updated" \
  || echo "contour level check: inspect manually"

# probe 3: the vector-field explorer in mp-36 (probe sliders)
go "#/matplotlib/lesson/mp-36"
sleep 4
SLIDE 0 1.5 "probe x"
SLIDE 1 -1.2 "probe y"
sleep 1
agent-browser screenshot "$OUT/22-vectorfield-mp36.png" >/dev/null 2>&1
agent-browser eval "var t = document.body.innerText; t.includes('(u, v) = (1.20, 1.50)')" 2>/dev/null | grep -q true \
  && echo "vectorfield explorer: probe at (1.5, -1.2); rotation field recomputed to (u, v) = (1.20, 1.50)" \
  || echo "vectorfield probe check: inspect manually"

# probe 4: the polar explorer in mp-37 (theta 60 -> 200)
go "#/matplotlib/lesson/mp-37"
sleep 4
SLIDE 0 200 theta
sleep 1
agent-browser screenshot "$OUT/23-polar-mp37.png" >/dev/null 2>&1
agent-browser eval "var t = document.body.innerText; t.includes('angle = 250')" 2>/dev/null | grep -q true \
  && echo "polar explorer: theta 200 with N+clockwise -> screen angle 250 (90 - 200, wrapped +360)" \
  || echo "polar screen-angle check: inspect manually"

# probe 5: real in-browser execution — run the mp-34 estate relief map demo
go "#/matplotlib/lesson/mp-34"
sleep 3
IMGS0=$(agent-browser eval "document.querySelectorAll('img').length" 2>/dev/null | tail -1 | tr -d '"')
agent-browser eval "var b = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim().startsWith('Run this figure')); if (b) { b.scrollIntoView(); b.click(); 'clicked' } else { 'NOT FOUND' }" 2>&1 | grep -q clicked && echo "demo: clicked Run via JS (engine loading)"
for i in $(seq 1 120); do
  NOW=$(agent-browser eval "document.querySelectorAll('img').length" 2>/dev/null | tail -1 | tr -d '"')
  [ -n "$NOW" ] && [ "$NOW" -gt "$IMGS0" ] 2>/dev/null && { echo "demo: rendered figure appeared after ~$((i*2))s"; break; }
  sleep 2
done
agent-browser eval "var b = Array.from(document.querySelectorAll('button')).find(x => /Run again|Run this figure/.test(x.textContent.trim())); var el = b; for (var k=0;k<10&&el;k++){ el = el.parentElement; if (el && el.innerText && el.innerText.length > 800) break; } var t = el ? el.innerText : 'NO PANEL'; JSON.stringify(t.slice(-350))" 2>&1 | tail -1 > "$OUT/24-demo-panel-tail.txt"
cat "$OUT/24-demo-panel-tail.txt"; echo
grep -q "colorbar ticks == levels : True" "$OUT/24-demo-panel-tail.txt" \
  && echo "plotDemo RAN in browser and certified the relief map (bands/ticks True)" \
  || echo "demo execution incomplete — see panel tail above"
agent-browser screenshot "$OUT/24-demo-executed.png" >/dev/null 2>&1

# probe 6: exercise auto-grading end-to-end (mph-b1)
go "#/matplotlib/part/H"
sleep 2
agent-browser eval "var b = Array.from(document.querySelectorAll('button, [role=button], [role=tab]')).find(b => /^Exercises/.test(b.textContent.trim())); if (b) { b.scrollIntoView(); b.click(); 'tab clicked' } else { 'TAB NOT FOUND' }" 2>&1 | grep -q "tab clicked" && echo "part page: opened the Exercises tab"
sleep 3

SCOPE="var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('The delivery map, binned')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } panel ? 'scoped' : 'NOT FOUND'"
agent-browser eval "$SCOPE" 2>&1 | grep -q scoped && echo "exercise: scoped to mph-b1's panel"

agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('The delivery map, binned')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = panel && Array.from(panel.querySelectorAll('button')).find(function(b) { return /worked solution/i.test(b.textContent); }); if (b) { b.scrollIntoView(); b.click(); 'revealed' } else { 'NO SOLUTION BUTTON' }" 2>&1 | grep -q revealed && echo "exercise: revealed the worked solution"
sleep 2

agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('The delivery map, binned')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var pres = Array.from(panel.querySelectorAll('pre')); var pre = pres.find(function(p) { return p.textContent.trim().startsWith('import matplotlib'); }); var ta = panel.querySelector('textarea'); if (pre && ta) { var setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set; setter.call(ta, pre.textContent); ta.dispatchEvent(new Event('input', { bubbles: true })); 'solution typed (' + pre.textContent.length + ' chars)' } else { 'NO PRE OR TEXTAREA' }" 2>&1 | grep -q "solution typed" && echo "exercise: typed the solution into the editor"
sleep 3
IMGS1=$(agent-browser eval "document.querySelectorAll('img').length" 2>/dev/null | tail -1 | tr -d '"')
agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('The delivery map, binned')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = Array.from(panel.querySelectorAll('button')).find(function(b) { return b.textContent.trim() === 'Run' || b.textContent.trim().startsWith('Load engine'); }); b ? (b.scrollIntoView(), b.click(), 'run clicked') : 'NO RUN'" 2>&1 | grep -q "run clicked" && echo "exercise: ran the typed solution"
for i in $(seq 1 120); do
  NOW=$(agent-browser eval "document.querySelectorAll('img').length" 2>/dev/null | tail -1 | tr -d '"')
  [ -n "$NOW" ] && [ "$NOW" -gt "$IMGS1" ] 2>/dev/null && { echo "exercise: solution rendered its figure after ~$((i*2))s"; break; }
  sleep 2
done
agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('The delivery map, binned')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } JSON.stringify(panel.innerText.slice(-320))" 2>&1 | tail -1 > "$OUT/25-exercise-panel-tail.txt"
cat "$OUT/25-exercise-panel-tail.txt"; echo
agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('The delivery map, binned')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = Array.from(panel.querySelectorAll('button')).find(function(b) { return b.textContent.trim() === 'Check'; }); b ? (b.scrollIntoView(), b.click(), 'check clicked') : 'NO CHECK'" 2>&1 | grep -q "check clicked" && echo "exercise: clicked Check with the solution"
for i in $(seq 1 40); do
  agent-browser eval "document.body.innerText.includes('solved')" 2>/dev/null | grep -q true && { echo "SOLVED BADGE APPEARED after ~$((i*2))s"; break; }
  sleep 2
done
sleep 2
agent-browser screenshot "$OUT/25-exercise-solved.png" >/dev/null 2>&1
agent-browser eval "var t = document.body.innerText; var k = t.search(/solved/); k >= 0 ? 'exercise auto-grading PASSED end-to-end: ' + t.slice(Math.max(0, k - 60), k + 40).replace(/\n/g, ' ') : 'solved badge check: inspect manually'" 2>&1

# probe 7: the 18th lab preset (code-load check; engine budget spent above)
go "#/matplotlib/lab"
sleep 4
agent-browser find text "Advanced types: contours, heatmap, wind rose" click >/dev/null 2>&1 && echo "lab: clicked the advanced-types preset"
sleep 2
agent-browser screenshot "$OUT/26-lab-advanced.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -q "The Part H toolkit on one page" \
  && echo "advanced-types preset loaded (its blurb renders from the preset data)" \
  || echo "preset check: inspect manually"

echo "--- final page errors ---"
agent-browser errors 2>&1 | tail -6 || true

echo "--- auth regression (curl, no real consent) ---"
curl -s -o /dev/null -w "google-init: %{http_code} -> %{redirect_url}\n" "http://127.0.0.1:$PORT/api/auth/google" | sed -E 's/state=[^&]+/state=<present>/'
curl -s -o /dev/null -w "callback forged state: %{http_code} -> %{redirect_url}\n" "http://127.0.0.1:$PORT/api/auth/google/callback?code=x&state=forged"
curl -s -o /dev/null -w "session route: %{http_code}\n" "http://127.0.0.1:$PORT/api/auth/session"

kill $SRV 2>/dev/null
echo "QA capture complete — captures in $OUT"
