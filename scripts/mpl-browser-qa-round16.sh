#!/usr/bin/env bash
# Round 16 Matplotlib Part E browser QA against the PRODUCTION server.
#
# Same doctrine as Rounds 13-15: the 4 GB sandbox cannot finish a cold dev
# compile reliably, so QA runs against the standalone production build.
# SPA rules: open ONCE, navigate by location.hash afterwards.
set -u
cd /home/z/my-project

OUT=scratch/mpl-qa-round16
rm -rf "$OUT"
mkdir -p "$OUT"

PORT=3113
NODE_ENV=production PORT=$PORT HOSTNAME=127.0.0.1 bun .next/standalone/server.js >/tmp/mpl-qa16-server.log 2>&1 &
SRV=$!

code=000
for i in $(seq 1 30); do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:$PORT/" 2>/dev/null || true)
  [ "$code" = "200" ] && break
  sleep 1
done
echo "production server: $code (after ${i}s)"
[ "$code" != "200" ] && { cat /tmp/mpl-qa16-server.log; exit 1; }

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

# --- Part E views -------------------------------------------------------
snap 02-part-e-light       "#/matplotlib/part/E" 3
snap 03-lesson-mp19-light  "#/matplotlib/lesson/mp-19" 4
snap 04-lesson-mp20-light  "#/matplotlib/lesson/mp-20" 4
snap 05-lesson-mp21-light  "#/matplotlib/lesson/mp-21" 4
snap 06-lesson-mp22-light  "#/matplotlib/lesson/mp-22" 4

# --- regression: Parts A-D still live ------------------------------------
snap 07-lesson-mp01-light  "#/matplotlib/lesson/mp-01" 3
snap 08-lesson-mp09-light  "#/matplotlib/lesson/mp-09" 3
snap 09-lesson-mp15-light  "#/matplotlib/lesson/mp-15" 3
snap 10-lab-light          "#/matplotlib/lab" 4
snap 11-subject-light      "#/subject/matplotlib" 3

echo "--- page errors so far ---"
agent-browser errors 2>&1 | tail -4 || true

# --- dark theme ----------------------------------------------------------
go "#/matplotlib/lesson/mp-21"
sleep 3
agent-browser eval "document.documentElement.classList.add('dark'); 'dark'" >/dev/null 2>&1
sleep 1
agent-browser screenshot "$OUT/12-lesson-mp21-dark.png" >/dev/null 2>&1
echo "captured 12-lesson-mp21-dark"
go "#/matplotlib/part/E"
sleep 2
agent-browser screenshot "$OUT/13-part-e-dark.png" >/dev/null 2>&1
echo "captured 13-part-e-dark"

# --- mobile ---------------------------------------------------------------
agent-browser eval "document.documentElement.classList.remove('dark'); 'light'" >/dev/null 2>&1
agent-browser set viewport 390 844 >/dev/null 2>&1
snap 14-home-mobile         "#/matplotlib" 3
snap 15-lesson-mp22-mobile  "#/matplotlib/lesson/mp-22" 3
snap 16-lab-mobile          "#/matplotlib/lab" 3
agent-browser set viewport 1440 900 >/dev/null 2>&1

# --- interactivity probes --------------------------------------------------
# probe 1: the NEW layout explorer in mp-21 (switch to the spanning pattern)
go "#/matplotlib/lesson/mp-21"
sleep 4
agent-browser find text "wide top, pair below" click >/dev/null 2>&1 && echo "layout: clicked wide-top pattern"
sleep 1
agent-browser screenshot "$OUT/17-layout-widetop.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -q "gs\[0, :]" \
  && echo "layout explorer shows the spanning spelling" \
  || echo "spanning code check: inspect manually"
agent-browser get text "body" 2>/dev/null | grep -q "0.775" \
  && echo "layout explorer computes the full-width span (0.775)" \
  || echo "span width check: inspect manually"
# the main + sidebar pattern (ratios)
agent-browser find text "main + sidebar" click >/dev/null 2>&1 && echo "layout: clicked main+sidebar"
sleep 1
agent-browser screenshot "$OUT/18-layout-sidebar.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -qi "width_ratios" \
  && echo "sidebar pattern shows the ratios spelling" \
  || echo "ratios check: inspect manually"

# probe 2: the layout explorer's spacing controls in mp-22
go "#/matplotlib/lesson/mp-22"
sleep 4
agent-browser find text "3x1, tall report" click >/dev/null 2>&1 && echo "layout: clicked 3x1 pattern"
sleep 1
agent-browser screenshot "$OUT/19-layout-3x1.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -q "lefts" \
  && echo "layout explorer prints the computed cell edges" \
  || echo "cell edges check: inspect manually"
agent-browser find text "widen panels" click >/dev/null 2>&1 && echo "layout: clicked widen panels"
sleep 1
agent-browser screenshot "$OUT/20-layout-widened.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -q "subplots_adjust" \
  && echo "layout explorer shows the live subplots_adjust call" \
  || echo "adjust line check: inspect manually"

# probe 3: the subplots explorer presets in mp-19 (indexing + squeeze)
go "#/matplotlib/lesson/mp-19"
sleep 4
agent-browser find text "1 x 3" click >/dev/null 2>&1 && echo "subplots: clicked 1x3 preset"
sleep 1
agent-browser screenshot "$OUT/21-subplots-1x3.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -qi "squeeze" \
  && echo "subplots explorer teaches the squeeze gotcha" \
  || echo "squeeze note check: inspect manually"

# probe 4: real in-browser execution — run the mp-19 three-chart-types demo
go "#/matplotlib/lesson/mp-19"
sleep 3
agent-browser eval "var b = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim().startsWith('Run this figure')); if (b) { b.scrollIntoView(); b.click(); 'clicked' } else { 'NOT FOUND' }" 2>&1 | grep -q clicked && echo "demo: clicked Run via JS (engine loading)"
for i in $(seq 1 90); do
  agent-browser eval "document.body.innerText.includes('panels: 3')" 2>/dev/null | grep -q true && break
  sleep 2
done
agent-browser get text "body" 2>/dev/null | grep -q "panels: 3" \
  && echo "plotDemo RAN in browser and printed its inspection (panels: 3)" \
  || echo "demo output not found — check engine load"
agent-browser screenshot "$OUT/22-demo-executed.png" >/dev/null 2>&1

# probe 5: exercise auto-grading end-to-end (mpe-b1)
go "#/matplotlib/part/E"
sleep 2
agent-browser eval "var b = Array.from(document.querySelectorAll('button, [role=button], [role=tab]')).find(b => /^Exercises/.test(b.textContent.trim())); if (b) { b.scrollIntoView(); b.click(); 'tab clicked' } else { 'TAB NOT FOUND' }" 2>&1 | grep -q "tab clicked" && echo "part page: opened the Exercises tab"
sleep 3
# scope to mpe-b1's panel: climb from its title to the container holding its buttons
SCOPE="var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('Predict the container')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } panel ? 'scoped' : 'NOT FOUND'"
agent-browser eval "$SCOPE" 2>&1 | grep -q scoped && echo "exercise: scoped to mpe-b1's panel"

agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('Predict the container')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = panel && Array.from(panel.querySelectorAll('button')).find(function(b) { return b.textContent.trim() === 'Check'; }); if (b) { b.scrollIntoView(); b.click(); 'clicked' } else { 'NO CHECK' }" 2>&1 | grep -q clicked && echo "exercise: clicked Check with starter code"
for i in $(seq 1 75); do
  agent-browser eval "var t = document.body.innerText; t.includes('inspected') || t.includes('not quite') || t.includes('mismatch')" 2>/dev/null | grep -q true && break
  sleep 2
done
agent-browser screenshot "$OUT/23-exercise-starter-check.png" >/dev/null 2>&1
agent-browser eval "var t = document.body.innerText; t.includes('inspected') ? 'starter printed its placeholder (honest pre-TODO state)' : 'starter output check: inspect manually'" 2>&1

agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('Predict the container')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = panel && Array.from(panel.querySelectorAll('button')).find(function(b) { return /worked solution/i.test(b.textContent); }); if (b) { b.scrollIntoView(); b.click(); 'revealed' } else { 'NO SOLUTION BUTTON' }" 2>&1 | grep -q revealed && echo "exercise: revealed the worked solution"
sleep 2

# type the solution INTO the editor (React-controlled textarea: native setter + input event)
agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('Predict the container')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var pres = Array.from(panel.querySelectorAll('pre')); var pre = pres.find(function(p) { return p.textContent.trim().startsWith('import matplotlib'); }); var ta = panel.querySelector('textarea'); if (pre && ta) { var setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set; setter.call(ta, pre.textContent); ta.dispatchEvent(new Event('input', { bubbles: true })); 'solution typed (' + pre.textContent.length + ' chars)' } else { 'NO PRE OR TEXTAREA' }" 2>&1 | grep -q "solution typed" && echo "exercise: typed the solution into the editor"
sleep 3
agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('Predict the container')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = Array.from(panel.querySelectorAll('button')).find(function(b) { return b.textContent.trim() === 'Run' || b.textContent.trim().startsWith('Load engine'); }); b ? (b.scrollIntoView(), b.click(), 'run clicked') : 'NO RUN'" 2>&1 | grep -q "run clicked" && echo "exercise: ran the typed solution"
for i in $(seq 1 75); do
  agent-browser eval "document.body.innerText.includes('RENDERED BY MATPLOTLIB')" 2>/dev/null | grep -q true && { echo "solution ran and its figure rendered after ~$((i*2))s"; break; }
  sleep 2
done
agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('Predict the container')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = Array.from(panel.querySelectorAll('button')).find(function(b) { return b.textContent.trim() === 'Check'; }); b ? (b.scrollIntoView(), b.click(), 'check clicked') : 'NO CHECK'" 2>&1 | grep -q "check clicked" && echo "exercise: clicked Check with the solution"
for i in $(seq 1 40); do
  agent-browser eval "document.body.innerText.includes('solved')" 2>/dev/null | grep -q true && { echo "SOLVED BADGE APPEARED after ~$((i*2))s"; break; }
  sleep 2
done
sleep 2
agent-browser screenshot "$OUT/24-exercise-solved.png" >/dev/null 2>&1
agent-browser eval "var t = document.body.innerText; var k = t.search(/solved/); k >= 0 ? 'exercise auto-grading PASSED end-to-end: ' + t.slice(Math.max(0, k - 60), k + 40).replace(/\n/g, ' ') : 'solved badge check: inspect manually'" 2>&1


# probe 6: the 15th lab preset
go "#/matplotlib/lab"
sleep 4
agent-browser find text "Layouts: grids, mosaics, engines" click >/dev/null 2>&1 && echo "lab: clicked the layouts preset"
sleep 2
agent-browser screenshot "$OUT/25-lab-layouts.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -qi "gridspec_kw\|mosaic" \
  && echo "layouts preset loaded with real code" \
  || echo "preset check: inspect manually"

echo "--- final page errors ---"
agent-browser errors 2>&1 | tail -6 || true

kill $SRV 2>/dev/null
echo "QA capture complete"
