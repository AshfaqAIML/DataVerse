#!/usr/bin/env bash
# Round 23 Matplotlib Part K browser QA against the PRODUCTION server.
#
# Doctrine as Rounds 13-22: the 4 GB sandbox cannot finish a cold dev
# compile reliably, so QA runs against the standalone production build.
# SPA rules: open ONCE, navigate by location.hash afterwards. Engine rule:
# at most two in-browser engine mounts per session (one demo + one
# exercise), lab preset verified by code-load only.
set -u
cd /home/z/my-project

OUT=scratch/mpl-qa-round23
rm -rf "$OUT"
mkdir -p "$OUT"

PORT=3124
NODE_ENV=production PORT=$PORT HOSTNAME=127.0.0.1 bun .next/standalone/server.js >/tmp/mpl-qa23-server.log 2>&1 &
SRV=$!

code=000
for i in $(seq 1 30); do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:$PORT/" 2>/dev/null || true)
  [ "$code" = "200" ] && break
  sleep 1
done
echo "production server: $code (after ${i}s)"
[ "$code" != "200" ] && { cat /tmp/mpl-qa23-server.log; exit 1; }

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
agent-browser get text "body" 2>/dev/null | grep -q "51 of 78" \
  && echo "home: honest published-state (51 of 78 lessons)" \
  || echo "published count check: inspect manually"

# --- Part K views --------------------------------------------------------
snap 02-part-k-light       "#/matplotlib/part/K" 3
snap 03-lesson-mp47-light  "#/matplotlib/lesson/mp-47" 4
snap 04-lesson-mp48-light  "#/matplotlib/lesson/mp-48" 4
snap 05-lesson-mp49-light  "#/matplotlib/lesson/mp-49" 4
snap 06-lesson-mp50-light  "#/matplotlib/lesson/mp-50" 4
snap 07-lesson-mp51-light  "#/matplotlib/lesson/mp-51" 4

# lesson h1 DOM verification against the pinned titles
for pair in "mp-47|Date Axes: Locators and Formatters" "mp-48|Multiple Series and Range Selection" "mp-49|Rolling Statistics and Trends" "mp-50|Irregular Timestamps and Gaps" "mp-51|Time-Based Annotations"; do
  slug="${pair%%|*}"; title="${pair#*|}"
  go "#/matplotlib/lesson/$slug"
  sleep 2
  agent-browser get text "h1" 2>/dev/null | grep -q "$title" \
    && echo "h1 verified: $slug -> $title" \
    || echo "H1 MISMATCH: $slug (expected '$title')"
done

# --- regression: Parts A-J still live ------------------------------------
snap 08-lesson-mp01-light  "#/matplotlib/lesson/mp-01" 3
snap 09-lesson-mp11-light  "#/matplotlib/lesson/mp-11" 3
snap 10-lesson-mp19-light  "#/matplotlib/lesson/mp-19" 3
snap 11-lesson-mp23-light  "#/matplotlib/lesson/mp-23" 3
snap 12-lesson-mp28-light  "#/matplotlib/lesson/mp-28" 3
snap 13-lesson-mp33-light  "#/matplotlib/lesson/mp-33" 3
snap 14-lesson-mp38-light  "#/matplotlib/lesson/mp-38" 3
snap 15-lesson-mp42-light  "#/matplotlib/lesson/mp-42" 3
snap 16-lab-light          "#/matplotlib/lab" 4
snap 17-subject-light      "#/subject/matplotlib" 3

echo "--- page errors so far ---"
agent-browser errors 2>&1 | tail -4 || true

# --- dark theme ----------------------------------------------------------
go "#/matplotlib/lesson/mp-50"
sleep 3
agent-browser eval "document.documentElement.classList.add('dark'); 'dark'" >/dev/null 2>&1
sleep 1
agent-browser screenshot "$OUT/18-lesson-mp50-dark.png" >/dev/null 2>&1
echo "captured 18-lesson-mp50-dark"
go "#/matplotlib/part/K"
sleep 2
agent-browser screenshot "$OUT/19-part-k-dark.png" >/dev/null 2>&1
echo "captured 19-part-k-dark"

# --- mobile ---------------------------------------------------------------
agent-browser eval "document.documentElement.classList.remove('dark'); 'light'" >/dev/null 2>&1
agent-browser set viewport 390 844 >/dev/null 2>&1
snap 20-home-mobile         "#/matplotlib" 3
snap 21-lesson-mp49-mobile  "#/matplotlib/lesson/mp-49" 3
snap 22-lab-mobile          "#/matplotlib/lab" 3
agent-browser set viewport 1440 900 >/dev/null 2>&1

# --- interactivity probes --------------------------------------------------

# probe 1: the timeseries explorer in mp-50 — verify the readbacks, then
# switch the rolling mode to obs-only (the obs line goes null across 5
# readings) and back; check the dataset-facts panel is computed.
go "#/matplotlib/lesson/mp-50"
sleep 4
agent-browser get text "body" 2>/dev/null | grep -q "readings :" \
  && echo "timeseries explorer: dataset facts panel renders" \
  || echo "dataset facts check: inspect manually"
agent-browser get text "body" 2>/dev/null | grep -q "17 days, no readings" \
  && echo "timeseries explorer: computed 17-day gap shading rendered" \
  || echo "gap shading check: inspect manually"
agent-browser get text "body" 2>/dev/null | grep -q "rolling('7D')" \
  && echo "timeseries explorer: the call readback shows the time window" \
  || echo "call readback check: inspect manually"
# switch rolling mode: both windows -> obs only
agent-browser eval "var b = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'rolling(5)'); if (b) { b.click(); 'rolling -> obs' } else { 'OBS BUTTON NOT FOUND' }" 2>&1 | tail -1
sleep 1
agent-browser screenshot "$OUT/23-timeseries-obs-mode.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -q "flow.rolling(5).mean().plot(ax=ax)" \
  && echo "timeseries explorer: obs-mode call readback updated" \
  || echo "obs-mode call readback: inspect manually"
# switch dataset: regular daily — gap count should drop to 0
agent-browser eval "var b = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Daily (regular, 31 days)'); if (b) { b.click(); 'dataset -> daily' } else { 'DAILY BUTTON NOT FOUND' }" 2>&1 | tail -1
sleep 1
agent-browser eval "document.body.innerText.replace(/\\s+/g,' ').includes('gaps : 0 (regular)')" 2>/dev/null | grep -q true \
  && echo "timeseries explorer: regular dataset -> 0 gaps (computed live)" \
  || echo "regular-dataset gap count: inspect manually"
agent-browser screenshot "$OUT/24-timeseries-regular.png" >/dev/null 2>&1
agent-browser eval "var b = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Pump station (irregular, gap)'); if (b) { b.click(); 'dataset -> pump' } else { 'PUMP BUTTON NOT FOUND' }" >/dev/null 2>&1
sleep 1

# probe 2: real in-browser execution — run the mp-51 final report demo
# (the LAST 'Run this figure' button on the page)
go "#/matplotlib/lesson/mp-51"
sleep 3
IMGS0=$(agent-browser eval "document.querySelectorAll('img').length" 2>/dev/null | tail -1 | tr -d '"')
agent-browser eval "var bs = Array.from(document.querySelectorAll('button')).filter(b => b.textContent.trim().startsWith('Run this figure')); var b = bs[bs.length - 1]; if (b) { b.scrollIntoView(); b.click(); 'clicked' } else { 'NOT FOUND' }" 2>&1 | grep -q clicked && echo "demo: clicked Run on the Part K report demo (engine + pandas wheel loading)"
for i in $(seq 1 150); do
  NOW=$(agent-browser eval "document.querySelectorAll('img').length" 2>/dev/null | tail -1 | tr -d '"')
  [ -n "$NOW" ] && [ "$NOW" -gt "$IMGS0" ] 2>/dev/null && { echo "demo: Part K report figure rendered after ~$((i*2))s"; break; }
  sleep 2
done
agent-browser eval "document.body.innerText.replace(/\\s+/g,' ').includes('missing : 5 of 32 days')" 2>/dev/null | grep -q true \
  && echo "mp-51 report demo RAN in browser: the 5-of-32 honesty readback is live stdout" \
  || echo "demo stdout check: inspect manually"
agent-browser screenshot "$OUT/25-demo-executed.png" >/dev/null 2>&1

# probe 3: exercise auto-grading end-to-end (mpk-b1)
go "#/matplotlib/part/K"
sleep 2
agent-browser eval "var b = Array.from(document.querySelectorAll('button, [role=button], [role=tab]')).find(b => /^Exercises/.test(b.textContent.trim())); if (b) { b.scrollIntoView(); b.click(); 'tab clicked' } else { 'TAB NOT FOUND' }" 2>&1 | grep -q "tab clicked" && echo "part page: opened the Exercises tab"
sleep 3

SCOPE="var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('Tame the hourly axis')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } panel ? 'scoped' : 'NOT FOUND'"
agent-browser eval "$SCOPE" 2>&1 | grep -q scoped && echo "exercise: scoped to mpk-b1's panel"

agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('Tame the hourly axis')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = panel && Array.from(panel.querySelectorAll('button')).find(function(b) { return /worked solution/i.test(b.textContent); }); if (b) { b.scrollIntoView(); b.click(); 'revealed' } else { 'NO SOLUTION BUTTON' }" 2>&1 | grep -q revealed && echo "exercise: revealed the worked solution"
sleep 2

agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('Tame the hourly axis')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var pres = Array.from(panel.querySelectorAll('pre')); var pre = pres.find(function(p) { return p.textContent.trim().startsWith('import matplotlib'); }); var ta = panel.querySelector('textarea'); if (pre && ta) { var setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set; setter.call(ta, pre.textContent); ta.dispatchEvent(new Event('input', { bubbles: true })); 'solution typed (' + pre.textContent.length + ' chars)' } else { 'NO PRE OR TEXTAREA' }" 2>&1 | grep -q "solution typed" && echo "exercise: typed the solution into the editor"
sleep 3
IMGS1=$(agent-browser eval "document.querySelectorAll('img').length" 2>/dev/null | tail -1 | tr -d '"')
agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('Tame the hourly axis')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = Array.from(panel.querySelectorAll('button')).find(function(b) { return b.textContent.trim() === 'Run' || b.textContent.trim().startsWith('Load engine'); }); b ? (b.scrollIntoView(), b.click(), 'run clicked') : 'NO RUN'" 2>&1 | grep -q "run clicked" && echo "exercise: ran the typed solution"
for i in $(seq 1 120); do
  NOW=$(agent-browser eval "document.querySelectorAll('img').length" 2>/dev/null | tail -1 | tr -d '"')
  [ -n "$NOW" ] && [ "$NOW" -gt "$IMGS1" ] 2>/dev/null && { echo "exercise: solution rendered its figure after ~$((i*2))s"; break; }
  sleep 2
done
agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('Tame the hourly axis')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = Array.from(panel.querySelectorAll('button')).find(function(b) { return b.textContent.trim() === 'Check'; }); b ? (b.scrollIntoView(), b.click(), 'check clicked') : 'NO CHECK'" 2>&1 | grep -q "check clicked" && echo "exercise: clicked Check with the solution"
for i in $(seq 1 40); do
  agent-browser eval "document.body.innerText.toLowerCase().includes('solved')" 2>/dev/null | grep -q true && { echo "SOLVED BADGE APPEARED after ~$((i*2))s"; break; }
  sleep 2
done
sleep 2
agent-browser screenshot "$OUT/26-exercise-solved.png" >/dev/null 2>&1

# probe 4: assessment interaction — answer all 8 (correct options), submit
go "#/matplotlib/part/K"
sleep 2
agent-browser eval "var b = Array.from(document.querySelectorAll('button, [role=button], [role=tab]')).find(b => /^Assessment/.test(b.textContent.trim())); if (b) { b.scrollIntoView(); b.click(); 'assessment tab clicked' } else { 'ASSESSMENT TAB NOT FOUND' }" 2>&1 | grep -q "assessment tab clicked" && echo "part page: opened the Assessment tab"
sleep 3
# each mpk-as question's correct option is the FIRST option in its panel
agent-browser eval "var panels = Array.from(document.querySelectorAll('div.rounded-xl.border.bg-card')); var answered = 0; panels.forEach(function(p) { var b = p.querySelector('button'); if (b) { b.click(); answered++; } }); 'answered ' + answered + ' questions'" 2>&1 | tail -1
sleep 1
agent-browser eval "var b = Array.from(document.querySelectorAll('button')).find(function(b) { return /submit/i.test(b.textContent); }); if (b) { b.scrollIntoView(); b.click(); 'submitted' } else { 'NO SUBMIT' }" 2>&1 | grep -q submitted && echo "assessment: submitted all 8 answers"
sleep 3
agent-browser screenshot "$OUT/27-assessment-answer.png" >/dev/null 2>&1
agent-browser eval "document.body.innerText.replace(/\\s+/g,' ').includes('Locators place, formatters phrase')" 2>/dev/null | grep -q true \
  && echo "assessment: explanations + per-answer feedback rendered after submission" \
  || echo "assessment feedback check: inspect manually"
agent-browser eval "document.body.innerText.replace(/\\s+/g,' ').includes('8/8')" 2>/dev/null | grep -q true \
  && echo "assessment: score 8/8 recorded" \
  || echo "assessment score check: inspect manually"

# probe 5: the 21st lab preset (code-load check; engine budget spent above)
go "#/matplotlib/lab"
sleep 4
agent-browser find text "Time series: windows and honest gaps" click >/dev/null 2>&1 && echo "lab: clicked the rolling-windows preset"
sleep 2
agent-browser screenshot "$OUT/28-lab-rolling.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -q "The Part K workbench" \
  && echo "rolling-windows preset loaded (its blurb renders from the preset data)" \
  || echo "preset check: inspect manually"

echo "--- final page errors ---"
agent-browser errors 2>&1 | tail -6 || true

echo "--- auth regression (curl, no real consent) ---"
curl -s -o /dev/null -w "google-init: %{http_code} -> %{redirect_url}\n" "http://127.0.0.1:$PORT/api/auth/google" | sed -E 's/state=[^&]+/state=<present>/;s/client_id=[^&]+/client_id=<present>/'
curl -s -o /dev/null -w "callback forged state: %{http_code} -> %{redirect_url}\n" "http://127.0.0.1:$PORT/api/auth/google/callback?code=x&state=forged"
curl -s -o /dev/null -w "session route: %{http_code}\n" "http://127.0.0.1:$PORT/api/auth/session"

kill $SRV 2>/dev/null || true
echo "QA capture complete — captures in scratch/mpl-qa-round23"
