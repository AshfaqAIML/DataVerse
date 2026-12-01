#!/usr/bin/env bash
# Round 22 Matplotlib Part J browser QA against the PRODUCTION server.
#
# Doctrine as Rounds 13-21: the 4 GB sandbox cannot finish a cold dev
# compile reliably, so QA runs against the standalone production build.
# SPA rules: open ONCE, navigate by location.hash afterwards. Engine rule:
# at most two in-browser engine mounts per session (one pandas demo + one
# exercise), lab preset verified by code-load only.
set -u
cd /home/z/my-project

OUT=scratch/mpl-qa-round22
rm -rf "$OUT"
mkdir -p "$OUT"

PORT=3123
NODE_ENV=production PORT=$PORT HOSTNAME=127.0.0.1 bun .next/standalone/server.js >/tmp/mpl-qa22-server.log 2>&1 &
SRV=$!

code=000
for i in $(seq 1 30); do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:$PORT/" 2>/dev/null || true)
  [ "$code" = "200" ] && break
  sleep 1
done
echo "production server: $code (after ${i}s)"
[ "$code" != "200" ] && { cat /tmp/mpl-qa22-server.log; exit 1; }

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
agent-browser get text "body" 2>/dev/null | grep -q "46 of 78" \
  && echo "home: honest published-state (46 of 78 lessons)" \
  || echo "published count check: inspect manually"

# --- Part J views --------------------------------------------------------
snap 02-part-j-light       "#/matplotlib/part/J" 3
snap 03-lesson-mp42-light  "#/matplotlib/lesson/mp-42" 4
snap 04-lesson-mp43-light  "#/matplotlib/lesson/mp-43" 4
snap 05-lesson-mp44-light  "#/matplotlib/lesson/mp-44" 4
snap 06-lesson-mp45-light  "#/matplotlib/lesson/mp-45" 4
snap 07-lesson-mp46-light  "#/matplotlib/lesson/mp-46" 4

# --- regression: Parts A-I still live ------------------------------------
snap 08-lesson-mp01-light  "#/matplotlib/lesson/mp-01" 3
snap 09-lesson-mp11-light  "#/matplotlib/lesson/mp-11" 3
snap 10-lesson-mp19-light  "#/matplotlib/lesson/mp-19" 3
snap 11-lesson-mp23-light  "#/matplotlib/lesson/mp-23" 3
snap 12-lesson-mp28-light  "#/matplotlib/lesson/mp-28" 3
snap 13-lesson-mp33-light  "#/matplotlib/lesson/mp-33" 3
snap 14-lesson-mp38-light  "#/matplotlib/lesson/mp-38" 3
snap 15-lab-light          "#/matplotlib/lab" 4
snap 16-subject-light      "#/subject/matplotlib" 3

echo "--- page errors so far ---"
agent-browser errors 2>&1 | tail -4 || true

# --- dark theme ----------------------------------------------------------
go "#/matplotlib/lesson/mp-44"
sleep 3
agent-browser eval "document.documentElement.classList.add('dark'); 'dark'" >/dev/null 2>&1
sleep 1
agent-browser screenshot "$OUT/17-lesson-mp44-dark.png" >/dev/null 2>&1
echo "captured 17-lesson-mp44-dark"
go "#/matplotlib/part/J"
sleep 2
agent-browser screenshot "$OUT/18-part-j-dark.png" >/dev/null 2>&1
echo "captured 18-part-j-dark"

# --- mobile ---------------------------------------------------------------
agent-browser eval "document.documentElement.classList.remove('dark'); 'light'" >/dev/null 2>&1
agent-browser set viewport 390 844 >/dev/null 2>&1
snap 19-home-mobile         "#/matplotlib" 3
snap 20-lesson-mp43-mobile  "#/matplotlib/lesson/mp-43" 3
snap 21-lab-mobile          "#/matplotlib/lab" 3
agent-browser set viewport 1440 900 >/dev/null 2>&1

# --- interactivity probes --------------------------------------------------

# probe 1: the dataplot explorer in mp-43 — switch to the frame, then bars
go "#/matplotlib/lesson/mp-43"
sleep 4
agent-browser eval "var b = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'DataFrame, 3 columns'); if (b) { b.click(); 'dataset -> frame' } else { 'FRAME BUTTON NOT FOUND' }" 2>&1 | tail -1
sleep 1
agent-browser eval "var b = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === \"kind='bar'\"); if (b) { b.click(); 'kind -> bar' } else { 'KIND BAR BUTTON NOT FOUND' }" 2>&1 | tail -1
sleep 1
agent-browser screenshot "$OUT/22-dataplot-frame-bar.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -q "width 0.1667" \
  && echo "dataplot explorer: frame + bar -> geometry width 0.1667 (k=3) live" \
  || echo "dataplot geometry check: inspect manually"
agent-browser get text "body" 2>/dev/null | grep -q "durian, mango, pineapple" \
  && echo "dataplot explorer: legend column names in the readback" \
  || echo "dataplot legend check: inspect manually"

# probe 2: switch to the city-index series, back to line — positions story
agent-browser eval "var b = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Series, city index'); if (b) { b.click(); 'dataset -> city series' } else { 'CITY BUTTON NOT FOUND' }" 2>&1 | tail -1
sleep 1
agent-browser eval "var b = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === \"kind='line'\"); if (b) { b.click(); 'kind -> line' } else { 'KIND LINE BUTTON NOT FOUND' }" 2>&1 | tail -1
sleep 1
agent-browser screenshot "$OUT/23-dataplot-city-line.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -q "positions 0..3" \
  && echo "dataplot explorer: string index -> positions 0..3 readback" \
  || echo "dataplot positions check: inspect manually"

# probe 3: real in-browser execution — run the mp-43 grouped-bars PANDAS demo
go "#/matplotlib/lesson/mp-43"
sleep 3
IMGS0=$(agent-browser eval "document.querySelectorAll('img').length" 2>/dev/null | tail -1 | tr -d '"')
agent-browser eval "var b = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim().startsWith('Run this figure')); if (b) { b.scrollIntoView(); b.click(); 'clicked' } else { 'NOT FOUND' }" 2>&1 | grep -q clicked && echo "demo: clicked Run via JS (engine + pandas wheel loading)"
for i in $(seq 1 150); do
  NOW=$(agent-browser eval "document.querySelectorAll('img').length" 2>/dev/null | tail -1 | tr -d '"')
  [ -n "$NOW" ] && [ "$NOW" -gt "$IMGS0" ] 2>/dev/null && { echo "demo: pandas figure rendered after ~$((i*2))s"; break; }
  sleep 2
done
agent-browser eval "document.body.innerText.includes('containers') && document.body.innerText.includes('durian')" 2>/dev/null | grep -q true \
  && echo "PANDAS demo RAN in browser: containers + container labels in the live stdout" \
  || echo "demo stdout check: inspect manually"
agent-browser screenshot "$OUT/24-demo-executed.png" >/dev/null 2>&1

# probe 4: exercise auto-grading end-to-end (mpj-b1)
go "#/matplotlib/part/J"
sleep 2
agent-browser eval "var b = Array.from(document.querySelectorAll('button, [role=button], [role=tab]')).find(b => /^Exercises/.test(b.textContent.trim())); if (b) { b.scrollIntoView(); b.click(); 'tab clicked' } else { 'TAB NOT FOUND' }" 2>&1 | grep -q "tab clicked" && echo "part page: opened the Exercises tab"
sleep 3

SCOPE="var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('The index becomes x')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } panel ? 'scoped' : 'NOT FOUND'"
agent-browser eval "$SCOPE" 2>&1 | grep -q scoped && echo "exercise: scoped to mpj-b1's panel"

agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('The index becomes x')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = panel && Array.from(panel.querySelectorAll('button')).find(function(b) { return /worked solution/i.test(b.textContent); }); if (b) { b.scrollIntoView(); b.click(); 'revealed' } else { 'NO SOLUTION BUTTON' }" 2>&1 | grep -q revealed && echo "exercise: revealed the worked solution"
sleep 2

agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('The index becomes x')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var pres = Array.from(panel.querySelectorAll('pre')); var pre = pres.find(function(p) { return p.textContent.trim().startsWith('import matplotlib'); }); var ta = panel.querySelector('textarea'); if (pre && ta) { var setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set; setter.call(ta, pre.textContent); ta.dispatchEvent(new Event('input', { bubbles: true })); 'solution typed (' + pre.textContent.length + ' chars)' } else { 'NO PRE OR TEXTAREA' }" 2>&1 | grep -q "solution typed" && echo "exercise: typed the solution into the editor"
sleep 3
IMGS1=$(agent-browser eval "document.querySelectorAll('img').length" 2>/dev/null | tail -1 | tr -d '"')
agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('The index becomes x')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = Array.from(panel.querySelectorAll('button')).find(function(b) { return b.textContent.trim() === 'Run' || b.textContent.trim().startsWith('Load engine'); }); b ? (b.scrollIntoView(), b.click(), 'run clicked') : 'NO RUN'" 2>&1 | grep -q "run clicked" && echo "exercise: ran the typed solution"
for i in $(seq 1 120); do
  NOW=$(agent-browser eval "document.querySelectorAll('img').length" 2>/dev/null | tail -1 | tr -d '"')
  [ -n "$NOW" ] && [ "$NOW" -gt "$IMGS1" ] 2>/dev/null && { echo "exercise: solution rendered its figure after ~$((i*2))s"; break; }
  sleep 2
done
agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('The index becomes x')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = Array.from(panel.querySelectorAll('button')).find(function(b) { return b.textContent.trim() === 'Check'; }); b ? (b.scrollIntoView(), b.click(), 'check clicked') : 'NO CHECK'" 2>&1 | grep -q "check clicked" && echo "exercise: clicked Check with the solution"
for i in $(seq 1 40); do
  agent-browser eval "document.body.innerText.includes('solved')" 2>/dev/null | grep -q true && { echo "SOLVED BADGE APPEARED after ~$((i*2))s"; break; }
  sleep 2
done
sleep 2
agent-browser screenshot "$OUT/25-exercise-solved.png" >/dev/null 2>&1

# probe 5: the 20th lab preset (code-load check; engine budget spent above)
go "#/matplotlib/lab"
sleep 4
agent-browser find text "Pandas to plots: the table workbench" click >/dev/null 2>&1 && echo "lab: clicked the pandas-tables preset"
sleep 2
agent-browser screenshot "$OUT/26-lab-pandas.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -q "The Part J pipeline on one page" \
  && echo "pandas-tables preset loaded (its blurb renders from the preset data)" \
  || echo "preset check: inspect manually"

echo "--- final page errors ---"
agent-browser errors 2>&1 | tail -6 || true

echo "--- auth regression (curl, no real consent) ---"
curl -s -o /dev/null -w "google-init: %{http_code} -> %{redirect_url}\n" "http://127.0.0.1:$PORT/api/auth/google" | sed -E 's/state=[^&]+/state=<present>/;s/client_id=[^&]+/client_id=<present>/'
curl -s -o /dev/null -w "callback forged state: %{http_code} -> %{redirect_url}\n" "http://127.0.0.1:$PORT/api/auth/google/callback?code=x&state=forged"
curl -s -o /dev/null -w "session route: %{http_code}\n" "http://127.0.0.1:$PORT/api/auth/session"

kill $SRV 2>/dev/null || true
echo "QA capture complete — captures in scratch/mpl-qa-round22"
