#!/usr/bin/env bash
# Round 24 Matplotlib Part L browser QA — part B: exercise auto-grading,
# assessment interaction, and the 22nd lab preset. (Part A lives in
# mpl-browser-qa-round24.sh; each script is self-contained so it stays
# inside the 10-minute tool budget.)
set -u
cd /home/z/my-project

OUT=scratch/mpl-qa-round24
mkdir -p "$OUT"

agent-browser close >/dev/null 2>&1 || true

PORT=3127
NODE_ENV=production PORT=$PORT HOSTNAME=127.0.0.1 bun .next/standalone/server.js >/tmp/mpl-qa24b-server.log 2>&1 &
SRV=$!

code=000
for i in $(seq 1 30); do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:$PORT/" 2>/dev/null || true)
  [ "$code" = "200" ] && break
  sleep 1
done
echo "production server: $code (after ${i}s)"
[ "$code" != "200" ] && { cat /tmp/mpl-qa24b-server.log; exit 1; }

go () { agent-browser eval "location.hash = '$1'; 'nav'" >/dev/null 2>&1; }

agent-browser open "http://127.0.0.1:$PORT/?fresh=24b#/matplotlib/part/L" >/dev/null 2>&1
sleep 5

# --- probe 1: exercise auto-grading end-to-end (mpl-b1) --------------------
agent-browser eval "var b = Array.from(document.querySelectorAll('button, [role=button], [role=tab]')).find(b => /^Exercises/.test(b.textContent.trim())); if (b) { b.scrollIntoView(); b.click(); 'tab clicked' } else { 'TAB NOT FOUND' }" 2>&1 | grep -q "tab clicked" && echo "part page: opened the Exercises tab"
sleep 3

SCOPE="var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('The first 3D axes, read back')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } panel ? 'scoped' : 'NOT FOUND'"
agent-browser eval "$SCOPE" 2>&1 | grep -q scoped && echo "exercise: scoped to mpl-b1's panel"

agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('The first 3D axes, read back')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = panel && Array.from(panel.querySelectorAll('button')).find(function(b) { return /worked solution/i.test(b.textContent); }); if (b) { b.scrollIntoView(); b.click(); 'revealed' } else { 'NO SOLUTION BUTTON' }" 2>&1 | grep -q revealed && echo "exercise: revealed the worked solution"
sleep 2

agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('The first 3D axes, read back')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var pres = Array.from(panel.querySelectorAll('pre')); var pre = pres.find(function(p) { return p.textContent.trim().startsWith('import matplotlib'); }); var ta = panel.querySelector('textarea'); if (pre && ta) { var setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set; setter.call(ta, pre.textContent); ta.dispatchEvent(new Event('input', { bubbles: true })); 'solution typed (' + pre.textContent.length + ' chars)' } else { 'NO PRE OR TEXTAREA' }" 2>&1 | grep -q "solution typed" && echo "exercise: typed the solution into the editor"
sleep 3
IMGS1=$(agent-browser eval "document.querySelectorAll('img').length" 2>/dev/null | tail -1 | tr -d '"')
agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('The first 3D axes, read back')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = Array.from(panel.querySelectorAll('button')).find(function(b) { return b.textContent.trim() === 'Run' || b.textContent.trim().startsWith('Load engine'); }); b ? (b.scrollIntoView(), b.click(), 'run clicked') : 'NO RUN'" 2>&1 | grep -q "run clicked" && echo "exercise: ran the typed solution (3D scatter on the browser engine)"
EXFIG="no"
for i in $(seq 1 90); do
  NOW=$(agent-browser eval "document.querySelectorAll('img').length" 2>/dev/null | tail -1 | tr -d '"')
  [ -n "$NOW" ] && [ "$NOW" -gt "$IMGS1" ] 2>/dev/null && { echo "exercise: solution rendered its 3D figure after ~$((i*2))s"; EXFIG="yes"; break; }
  sleep 2
done
[ "$EXFIG" = "no" ] && echo "exercise: figure did NOT render within 180s — investigate"
agent-browser get text "body" 2>/dev/null | grep -q "class   : Axes3D" \
  && echo "exercise: solution stdout is live (the Axes3D readback rendered)" \
  || echo "exercise stdout check: inspect manually"
agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('The first 3D axes, read back')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = Array.from(panel.querySelectorAll('button')).find(function(b) { return b.textContent.trim() === 'Check'; }); b ? (b.scrollIntoView(), b.click(), 'check clicked') : 'NO CHECK'" 2>&1 | grep -q "check clicked" && echo "exercise: clicked Check with the solution"
SOLVED="no"
for i in $(seq 1 40); do
  agent-browser eval "document.body.innerText.toLowerCase().includes('solved')" 2>/dev/null | grep -q true && { echo "SOLVED BADGE APPEARED after ~$((i*2))s"; SOLVED="yes"; break; }
  sleep 2
done
[ "$SOLVED" = "no" ] && echo "exercise: SOLVED badge did NOT appear — investigate"
sleep 2
agent-browser screenshot "$OUT/22-exercise-solved.png" >/dev/null 2>&1

# --- probe 2: assessment interaction — answer all 8 (correct options) ------
go "#/matplotlib/part/L"
sleep 2
agent-browser eval "var b = Array.from(document.querySelectorAll('button, [role=button], [role=tab]')).find(b => /^Assessment/.test(b.textContent.trim())); if (b) { b.scrollIntoView(); b.click(); 'assessment tab clicked' } else { 'ASSESSMENT TAB NOT FOUND' }" 2>&1 | grep -q "assessment tab clicked" && echo "part page: opened the Assessment tab"
sleep 3
# each mpl-as question's correct option is the FIRST option in its panel
agent-browser eval "var panels = Array.from(document.querySelectorAll('div.rounded-xl.border.bg-card')); var answered = 0; panels.forEach(function(p) { var b = p.querySelector('button'); if (b) { b.click(); answered++; } }); 'answered ' + answered + ' questions'" 2>&1 | tail -1
sleep 1
agent-browser eval "var b = Array.from(document.querySelectorAll('button')).find(function(b) { return /submit/i.test(b.textContent); }); if (b) { b.scrollIntoView(); b.click(); 'submitted' } else { 'NO SUBMIT' }" 2>&1 | grep -q submitted && echo "assessment: submitted all 8 answers"
sleep 3
agent-browser screenshot "$OUT/23-assessment-answer.png" >/dev/null 2>&1
agent-browser eval "document.body.innerText.replace(/\\s+/g,' ').includes('8/8')" 2>/dev/null | grep -q true \
  && echo "assessment: score 8/8 recorded" \
  || echo "assessment score check: inspect manually"
agent-browser get text "body" 2>/dev/null | grep -q "The first question is always about structure" \
  && echo "assessment: explanations rendered after submission" \
  || echo "assessment feedback check: inspect manually"

# --- probe 3: the 22nd lab preset (code-load check) ------------------------
go "#/matplotlib/lab"
sleep 4
agent-browser eval "var b = Array.from(document.querySelectorAll('button')).find(b => /3D: the valley/.test(b.textContent)); if (b) { b.scrollIntoView(); b.click(); 'clicked' } else { 'BUTTON NOT FOUND' }" 2>&1 | grep -q clicked && echo "lab: clicked the threed-axes preset"
sleep 3
agent-browser eval "var t = document.querySelector('textarea'); t ? 'editor: ' + t.value.length + ' chars, projection: ' + t.value.includes('projection') : 'no editor'" 2>&1 | grep -q "projection: true" \
  && echo "lab: the preset code loads in the editor (projection='3d' present)" \
  || echo "preset editor check: inspect manually"
agent-browser screenshot "$OUT/24-lab-threed.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -q "The Part L workbench" \
  && echo "threed-axes preset loaded (its blurb renders from the preset data)" \
  || echo "preset check: inspect manually"
agent-browser get text "body" 2>/dev/null | grep -q 'projection="3d"' \
  && echo "preset code shows the 3D projection call" \
  || echo "preset code check: inspect manually"

echo "--- final page errors ---"
agent-browser errors 2>&1 | tail -6 || true

kill $SRV 2>/dev/null || true
agent-browser close >/dev/null 2>&1 || true
echo "QA part B complete — captures appended in scratch/mpl-qa-round24"
