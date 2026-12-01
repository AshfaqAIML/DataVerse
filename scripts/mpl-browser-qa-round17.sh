#!/usr/bin/env bash
# Round 17 Matplotlib Part F browser QA against the PRODUCTION server.
#
# Same doctrine as Rounds 13-16: the 4 GB sandbox cannot finish a cold dev
# compile reliably, so QA runs against the standalone production build.
# SPA rules: open ONCE, navigate by location.hash afterwards.
set -u
cd /home/z/my-project

OUT=scratch/mpl-qa-round17
rm -rf "$OUT"
mkdir -p "$OUT"

PORT=3114
NODE_ENV=production PORT=$PORT HOSTNAME=127.0.0.1 bun .next/standalone/server.js >/tmp/mpl-qa17-server.log 2>&1 &
SRV=$!

code=000
for i in $(seq 1 30); do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:$PORT/" 2>/dev/null || true)
  [ "$code" = "200" ] && break
  sleep 1
done
echo "production server: $code (after ${i}s)"
[ "$code" != "200" ] && { cat /tmp/mpl-qa17-server.log; exit 1; }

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
agent-browser get text "body" 2>/dev/null | grep -q "27 of 78" \
  && echo "home: honest published-state (27 of 78 lessons)" \
  || echo "published count check: inspect manually"

# --- Part F views --------------------------------------------------------
snap 02-part-f-light       "#/matplotlib/part/F" 3
snap 03-lesson-mp23-light  "#/matplotlib/lesson/mp-23" 4
snap 04-lesson-mp24-light  "#/matplotlib/lesson/mp-24" 4
snap 05-lesson-mp25-light  "#/matplotlib/lesson/mp-25" 4
snap 06-lesson-mp26-light  "#/matplotlib/lesson/mp-26" 4
snap 07-lesson-mp27-light  "#/matplotlib/lesson/mp-27" 4

# --- regression: Parts A-E still live -------------------------------------
snap 08-lesson-mp01-light  "#/matplotlib/lesson/mp-01" 3
snap 09-lesson-mp09-light  "#/matplotlib/lesson/mp-09" 3
snap 10-lesson-mp15-light  "#/matplotlib/lesson/mp-15" 3
snap 11-lesson-mp19-light  "#/matplotlib/lesson/mp-19" 3
snap 12-lab-light          "#/matplotlib/lab" 4
snap 13-subject-light      "#/subject/matplotlib" 3

echo "--- page errors so far ---"
agent-browser errors 2>&1 | tail -4 || true

# --- dark theme ----------------------------------------------------------
go "#/matplotlib/lesson/mp-24"
sleep 3
agent-browser eval "document.documentElement.classList.add('dark'); 'dark'" >/dev/null 2>&1
sleep 1
agent-browser screenshot "$OUT/14-lesson-mp24-dark.png" >/dev/null 2>&1
echo "captured 14-lesson-mp24-dark"
go "#/matplotlib/part/F"
sleep 2
agent-browser screenshot "$OUT/15-part-f-dark.png" >/dev/null 2>&1
echo "captured 15-part-f-dark"

# --- mobile ---------------------------------------------------------------
agent-browser eval "document.documentElement.classList.remove('dark'); 'light'" >/dev/null 2>&1
agent-browser set viewport 390 844 >/dev/null 2>&1
snap 16-home-mobile         "#/matplotlib" 3
snap 17-lesson-mp27-mobile  "#/matplotlib/lesson/mp-27" 3
snap 18-lab-mobile          "#/matplotlib/lab" 3
agent-browser set viewport 1440 900 >/dev/null 2>&1

# --- interactivity probes --------------------------------------------------
# probe 1: the NEW boxplot explorer in mp-24 (switch datasets, watch the math)
go "#/matplotlib/lesson/mp-24"
sleep 4
agent-browser find text "Revenue (right-skewed)" click >/dev/null 2>&1 && echo "boxplot: clicked the revenue dataset"
sleep 1
agent-browser screenshot "$OUT/19-boxplot-revenue.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -q "96" \
  && echo "boxplot explorer flags the revenue flier (96)" \
  || echo "flier check: inspect manually"
agent-browser get text "body" 2>/dev/null | grep -q "26.5" \
  && echo "boxplot explorer computes Q1 = 26.5 (numpy parity)" \
  || echo "Q1 check: inspect manually"
agent-browser find text "One bad sensor day" click >/dev/null 2>&1 && echo "boxplot: clicked the sensor dataset"
sleep 1
agent-browser screenshot "$OUT/20-boxplot-sensor.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -q "250" \
  && echo "boxplot explorer flags the sensor flier (250)" \
  || echo "sensor flier check: inspect manually"

# probe 2: move the whisker-rule slider (k) and watch fences recompute
agent-browser eval "var s = document.querySelector('input[type=range][aria-label*=whisker]'); if (s) { s.focus(); var setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; setter.call(s, '2.5'); s.dispatchEvent(new Event('input', { bubbles: true })); 'slider set to 2.5' } else { 'SLIDER NOT FOUND' }" 2>&1 | grep -q "slider set" && echo "boxplot: dragged the whisker rule k to 2.5"
sleep 1
agent-browser screenshot "$OUT/21-boxplot-k25.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -q "k = 2.50" \
  && echo "whisker rule k updated to 2.50 in the readout" \
  || echo "k readout check: inspect manually"

# probe 3: the three-city comparison explorer in mp-27
go "#/matplotlib/lesson/mp-27"
sleep 4
agent-browser find text "Kandy (n=15)" click >/dev/null 2>&1 && echo "boxplot(mp-27): clicked the Kandy dataset"
sleep 1
agent-browser screenshot "$OUT/22-boxplot-cities.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -q "29.5" \
  && echo "mp-27 explorer computes Kandy Q1 = 29.5" \
  || echo "Kandy Q1 check: inspect manually"

# probe 4: real in-browser execution — run the mp-23 four-bin demo
go "#/matplotlib/lesson/mp-23"
sleep 3
agent-browser eval "var b = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim().startsWith('Run this figure')); if (b) { b.scrollIntoView(); b.click(); 'clicked' } else { 'NOT FOUND' }" 2>&1 | grep -q clicked && echo "demo: clicked Run via JS (engine loading)"
for i in $(seq 1 90); do
  agent-browser eval "document.body.innerText.includes('x-limits shared')" 2>/dev/null | grep -q true && break
  sleep 2
done
agent-browser get text "body" 2>/dev/null | grep -q "x-limits shared" \
  && echo "plotDemo RAN in browser and printed its inspection" \
  || echo "demo output not found — check engine load"
agent-browser screenshot "$OUT/23-demo-executed.png" >/dev/null 2>&1

# probe 5: exercise auto-grading end-to-end (mpf-b2, pure numpy)
go "#/matplotlib/part/F"
sleep 2
agent-browser eval "var b = Array.from(document.querySelectorAll('button, [role=button], [role=tab]')).find(b => /^Exercises/.test(b.textContent.trim())); if (b) { b.scrollIntoView(); b.click(); 'tab clicked' } else { 'TAB NOT FOUND' }" 2>&1 | grep -q "tab clicked" && echo "part page: opened the Exercises tab"
sleep 3
SCOPE="var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('The five-number summary and the whisker rule')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } panel ? 'scoped' : 'NOT FOUND'"
agent-browser eval "$SCOPE" 2>&1 | grep -q scoped && echo "exercise: scoped to mpf-b2's panel"

agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('The five-number summary and the whisker rule')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = panel && Array.from(panel.querySelectorAll('button')).find(function(b) { return b.textContent.trim() === 'Check'; }); if (b) { b.scrollIntoView(); b.click(); 'clicked' } else { 'NO CHECK' }" 2>&1 | grep -q clicked && echo "exercise: clicked Check with starter code"
sleep 2
agent-browser screenshot "$OUT/24-exercise-starter-check.png" >/dev/null 2>&1

agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('The five-number summary and the whisker rule')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = panel && Array.from(panel.querySelectorAll('button')).find(function(b) { return /worked solution/i.test(b.textContent); }); if (b) { b.scrollIntoView(); b.click(); 'revealed' } else { 'NO SOLUTION BUTTON' }" 2>&1 | grep -q revealed && echo "exercise: revealed the worked solution"
sleep 2

# type the solution INTO the editor (React-controlled textarea: native setter + input event)
agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('The five-number summary and the whisker rule')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var pres = Array.from(panel.querySelectorAll('pre')); var pre = pres.find(function(p) { return p.textContent.trim().startsWith('import numpy'); }); var ta = panel.querySelector('textarea'); if (pre && ta) { var setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set; setter.call(ta, pre.textContent); ta.dispatchEvent(new Event('input', { bubbles: true })); 'solution typed (' + pre.textContent.length + ' chars)' } else { 'NO PRE OR TEXTAREA' }" 2>&1 | grep -q "solution typed" && echo "exercise: typed the solution into the editor"
sleep 3
agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('The five-number summary and the whisker rule')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = Array.from(panel.querySelectorAll('button')).find(function(b) { return b.textContent.trim() === 'Run' || b.textContent.trim().startsWith('Load engine'); }); b ? (b.scrollIntoView(), b.click(), 'run clicked') : 'NO RUN'" 2>&1 | grep -q "run clicked" && echo "exercise: ran the typed solution"
for i in $(seq 1 75); do
  agent-browser eval "document.body.innerText.includes('fliers      : [28]')" 2>/dev/null | grep -q true && { echo "solution ran and printed the flier list after ~$((i*2))s"; break; }
  sleep 2
done
agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('The five-number summary and the whisker rule')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = Array.from(panel.querySelectorAll('button')).find(function(b) { return b.textContent.trim() === 'Check'; }); b ? (b.scrollIntoView(), b.click(), 'check clicked') : 'NO CHECK'" 2>&1 | grep -q "check clicked" && echo "exercise: clicked Check with the solution"
for i in $(seq 1 40); do
  agent-browser eval "document.body.innerText.includes('solved')" 2>/dev/null | grep -q true && { echo "SOLVED BADGE APPEARED after ~$((i*2))s"; break; }
  sleep 2
done
sleep 2
agent-browser screenshot "$OUT/25-exercise-solved.png" >/dev/null 2>&1
agent-browser eval "var t = document.body.innerText; var k = t.search(/solved/); k >= 0 ? 'exercise auto-grading PASSED end-to-end: ' + t.slice(Math.max(0, k - 60), k + 40).replace(/\n/g, ' ') : 'solved badge check: inspect manually'" 2>&1

# probe 6: the 16th lab preset
go "#/matplotlib/lab"
sleep 4
agent-browser find text "Statistics: distributions, boxes, violins, CIs" click >/dev/null 2>&1 && echo "lab: clicked the statistics preset"
sleep 2
agent-browser screenshot "$OUT/26-lab-statistics.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -qi "density, shared bins\|histogram_bin_edges" \
  && echo "statistics preset loaded with real code" \
  || echo "preset check: inspect manually"

echo "--- final page errors ---"
agent-browser errors 2>&1 | tail -6 || true

kill $SRV 2>/dev/null
echo "QA capture complete"
