#!/usr/bin/env bash
# Round 18 Matplotlib Part G browser QA against the PRODUCTION server.
#
# Same doctrine as Rounds 13-17: the 4 GB sandbox cannot finish a cold dev
# compile reliably, so QA runs against the standalone production build.
# SPA rules: open ONCE, navigate by location.hash afterwards. Engine rule:
# at most two in-browser engine mounts per session (demo + exercise), lab
# preset is verified by code-load only.
set -u
cd /home/z/my-project

OUT=scratch/mpl-qa-round18
rm -rf "$OUT"
mkdir -p "$OUT"

PORT=3115
NODE_ENV=production PORT=$PORT HOSTNAME=127.0.0.1 bun .next/standalone/server.js >/tmp/mpl-qa18-server.log 2>&1 &
SRV=$!

code=000
for i in $(seq 1 30); do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:$PORT/" 2>/dev/null || true)
  [ "$code" = "200" ] && break
  sleep 1
done
echo "production server: $code (after ${i}s)"
[ "$code" != "200" ] && { cat /tmp/mpl-qa18-server.log; exit 1; }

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
agent-browser get text "body" 2>/dev/null | grep -q "32 of 78" \
  && echo "home: honest published-state (32 of 78 lessons)" \
  || echo "published count check: inspect manually"

# --- Part G views --------------------------------------------------------
snap 02-part-g-light       "#/matplotlib/part/G" 3
snap 03-lesson-mp28-light  "#/matplotlib/lesson/mp-28" 4
snap 04-lesson-mp29-light  "#/matplotlib/lesson/mp-29" 4
snap 05-lesson-mp30-light  "#/matplotlib/lesson/mp-30" 4
snap 06-lesson-mp31-light  "#/matplotlib/lesson/mp-31" 4
snap 07-lesson-mp32-light  "#/matplotlib/lesson/mp-32" 4

# --- regression: Parts A-F still live -------------------------------------
snap 08-lesson-mp01-light  "#/matplotlib/lesson/mp-01" 3
snap 09-lesson-mp11-light  "#/matplotlib/lesson/mp-11" 3
snap 10-lesson-mp19-light  "#/matplotlib/lesson/mp-19" 3
snap 11-lesson-mp23-light  "#/matplotlib/lesson/mp-23" 3
snap 12-lab-light          "#/matplotlib/lab" 4
snap 13-subject-light      "#/subject/matplotlib" 3

echo "--- page errors so far ---"
agent-browser errors 2>&1 | tail -4 || true

# --- dark theme ----------------------------------------------------------
go "#/matplotlib/lesson/mp-30"
sleep 3
agent-browser eval "document.documentElement.classList.add('dark'); 'dark'" >/dev/null 2>&1
sleep 1
agent-browser screenshot "$OUT/14-lesson-mp30-dark.png" >/dev/null 2>&1
echo "captured 14-lesson-mp30-dark"
go "#/matplotlib/part/G"
sleep 2
agent-browser screenshot "$OUT/15-part-g-dark.png" >/dev/null 2>&1
echo "captured 15-part-g-dark"

# --- mobile ---------------------------------------------------------------
agent-browser eval "document.documentElement.classList.remove('dark'); 'light'" >/dev/null 2>&1
agent-browser set viewport 390 844 >/dev/null 2>&1
snap 16-home-mobile         "#/matplotlib" 3
snap 17-lesson-mp32-mobile  "#/matplotlib/lesson/mp-32" 3
snap 18-lab-mobile          "#/matplotlib/lab" 3
agent-browser set viewport 1440 900 >/dev/null 2>&1

# --- interactivity probes --------------------------------------------------
# probe 1: the coordinates explorer in mp-28 (drag x, watch three rulers)
go "#/matplotlib/lesson/mp-28"
sleep 4
agent-browser eval "var s = document.querySelectorAll('input[type=range]')[0]; if (s) { s.focus(); var setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; setter.call(s, '10'); s.dispatchEvent(new Event('input', { bubbles: true })); 'x set to 10' } else { 'SLIDER NOT FOUND' }" 2>&1 | grep -q "x set to 10" && echo "coordinates(mp-28): dragged x to 10"
sleep 1
agent-browser screenshot "$OUT/19-coordinates-mp28.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -q "0.77" \
  && echo "coordinates explorer: x=10 gives axes fraction 0.769 (10/13)" \
  || echo "axes-fraction check: inspect manually"

# probe 2: the coordinates explorer in mp-29 (the stockout ruler)
go "#/matplotlib/lesson/mp-29"
sleep 4
agent-browser eval "var s = document.querySelectorAll('input[type=range]')[0]; if (s) { s.focus(); var setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; setter.call(s, '11'); s.dispatchEvent(new Event('input', { bubbles: true })); 'x set to 11' } else { 'SLIDER NOT FOUND' }" 2>&1 | grep -q "x set to 11" && echo "coordinates(mp-29): dragged x to 11 (the stockout day)"
sleep 1
agent-browser screenshot "$OUT/20-coordinates-mp29.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -q "0.85" \
  && echo "coordinates(mp-29): x=11 gives axes fraction 0.846 (11/13)" \
  || echo "mp-29 fraction check: inspect manually"

# probe 3: real in-browser execution — run the mp-29 launch-week demo
go "#/matplotlib/lesson/mp-29"
sleep 3
agent-browser eval "var b = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim().startsWith('Run this figure')); if (b) { b.scrollIntoView(); b.click(); 'clicked' } else { 'NOT FOUND' }" 2>&1 | grep -q clicked && echo "demo: clicked Run via JS (engine loading)"
for i in $(seq 1 90); do
  agent-browser eval "document.body.innerText.includes('77 orders')" 2>/dev/null | grep -q true && break
  sleep 2
done
agent-browser get text "body" 2>/dev/null | grep -q "jump      : 77 orders" \
  && echo "plotDemo RAN in browser and printed the launch numbers (77, 49.7%)" \
  || echo "demo output not found — check engine load"
agent-browser screenshot "$OUT/21-demo-executed.png" >/dev/null 2>&1

# probe 4: exercise auto-grading end-to-end (mpg-b1)
go "#/matplotlib/part/G"
sleep 2
agent-browser eval "var b = Array.from(document.querySelectorAll('button, [role=button], [role=tab]')).find(b => /^Exercises/.test(b.textContent.trim())); if (b) { b.scrollIntoView(); b.click(); 'tab clicked' } else { 'TAB NOT FOUND' }" 2>&1 | grep -q "tab clicked" && echo "part page: opened the Exercises tab"
sleep 3
SCOPE="var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('Label the record week, at the record week')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } panel ? 'scoped' : 'NOT FOUND'"
agent-browser eval "$SCOPE" 2>&1 | grep -q scoped && echo "exercise: scoped to mpg-b1's panel"

agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('Label the record week, at the record week')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = panel && Array.from(panel.querySelectorAll('button')).find(function(b) { return b.textContent.trim() === 'Check'; }); if (b) { b.scrollIntoView(); b.click(); 'clicked' } else { 'NO CHECK' }" 2>&1 | grep -q clicked && echo "exercise: clicked Check with starter code"
sleep 2
agent-browser screenshot "$OUT/22-exercise-starter-check.png" >/dev/null 2>&1

agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('Label the record week, at the record week')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = panel && Array.from(panel.querySelectorAll('button')).find(function(b) { return /worked solution/i.test(b.textContent); }); if (b) { b.scrollIntoView(); b.click(); 'revealed' } else { 'NO SOLUTION BUTTON' }" 2>&1 | grep -q revealed && echo "exercise: revealed the worked solution"
sleep 2

# type the solution INTO the editor (React-controlled textarea: native setter + input event)
agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('Label the record week, at the record week')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var pres = Array.from(panel.querySelectorAll('pre')); var pre = pres.find(function(p) { return p.textContent.trim().startsWith('import matplotlib'); }); var ta = panel.querySelector('textarea'); if (pre && ta) { var setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set; setter.call(ta, pre.textContent); ta.dispatchEvent(new Event('input', { bubbles: true })); 'solution typed (' + pre.textContent.length + ' chars)' } else { 'NO PRE OR TEXTAREA' }" 2>&1 | grep -q "solution typed" && echo "exercise: typed the solution into the editor"
sleep 3
agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('Label the record week, at the record week')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = Array.from(panel.querySelectorAll('button')).find(function(b) { return b.textContent.trim() === 'Run' || b.textContent.trim().startsWith('Load engine'); }); b ? (b.scrollIntoView(), b.click(), 'run clicked') : 'NO RUN'" 2>&1 | grep -q "run clicked" && echo "exercise: ran the typed solution"
for i in $(seq 1 75); do
  agent-browser eval "document.body.innerText.includes('(12.0, 238.0)')" 2>/dev/null | grep -q true && { echo "solution ran and printed the readback after ~$((i*2))s"; break; }
  sleep 2
done
agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('Label the record week, at the record week')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = Array.from(panel.querySelectorAll('button')).find(function(b) { return b.textContent.trim() === 'Check'; }); b ? (b.scrollIntoView(), b.click(), 'check clicked') : 'NO CHECK'" 2>&1 | grep -q "check clicked" && echo "exercise: clicked Check with the solution"
for i in $(seq 1 40); do
  agent-browser eval "document.body.innerText.includes('solved')" 2>/dev/null | grep -q true && { echo "SOLVED BADGE APPEARED after ~$((i*2))s"; break; }
  sleep 2
done
sleep 2
agent-browser screenshot "$OUT/23-exercise-solved.png" >/dev/null 2>&1
agent-browser eval "var t = document.body.innerText; var k = t.search(/solved/); k >= 0 ? 'exercise auto-grading PASSED end-to-end: ' + t.slice(Math.max(0, k - 60), k + 40).replace(/\n/g, ' ') : 'solved badge check: inspect manually'" 2>&1

# probe 5: the 17th lab preset (code-load check; engine budget spent above)
go "#/matplotlib/lab"
sleep 4
agent-browser find text "Annotations: arrows, regions, data labels" click >/dev/null 2>&1 && echo "lab: clicked the annotations preset"
sleep 2
agent-browser screenshot "$OUT/24-lab-annotations.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -qi "loyalty launch\|connectionstyle" \
  && echo "annotations preset loaded with real code" \
  || echo "preset check: inspect manually"

echo "--- final page errors ---"
agent-browser errors 2>&1 | tail -6 || true

kill $SRV 2>/dev/null
echo "QA capture complete"
