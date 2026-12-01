#!/usr/bin/env bash
# Round 18 follow-up probe: settle the three open QA questions with a
# FRESH browser session (demo execution, solved badge, lab preset).
set -u
cd /home/z/my-project

PORT=3116
NODE_ENV=production PORT=$PORT HOSTNAME=127.0.0.1 bun .next/standalone/server.js >/tmp/mpl-qa18b-server.log 2>&1 &
SRV=$!

code=000
for i in $(seq 1 30); do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:$PORT/" 2>/dev/null || true)
  [ "$code" = "200" ] && break
  sleep 1
done
echo "production server: $code (after ${i}s)"
[ "$code" != "200" ] && { cat /tmp/mpl-qa18b-server.log; exit 1; }

# --- probe A: the mp-29 launch demo, fresh session, verbose --------------
agent-browser open "http://127.0.0.1:$PORT/#/matplotlib/lesson/mp-29" >/dev/null 2>&1
sleep 5
agent-browser eval "var b = Array.from(document.querySelectorAll('button')).filter(b => b.textContent.trim().startsWith('Run this figure')); 'found ' + b.length + ' demo buttons'" 2>&1
agent-browser eval "var b = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim().startsWith('Run this figure')); if (b) { b.scrollIntoView({block: 'center'}); 'first demo button: ' + b.textContent.trim() } else { 'NOT FOUND' }" 2>&1
agent-browser eval "var b = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim().startsWith('Run this figure')); if (b) { b.click(); 'clicked' } else { 'NO BUTTON' }" 2>&1
for i in $(seq 1 120); do
  ok=$(agent-browser eval "document.body.innerText.includes('pct change') || document.body.innerText.includes('engine') && false" 2>/dev/null | grep -c true || true)
  [ "$ok" -ge 1 ] && { echo "demo output appeared after ~$((i*2))s"; break; }
  sleep 2
done
agent-browser eval "var t = document.body.innerText; var k = t.indexOf('pct change'); k >= 0 ? 'DEMO OUTPUT: ' + t.slice(k - 80, k + 60).replace(/\n/g, ' | ') : 'no pct-change line in body text'" 2>&1
agent-browser screenshot "scratch/mpl-qa-round18/25-demo-recheck.png" >/dev/null 2>&1
echo "captured 25-demo-recheck"

echo "--- page errors after demo ---"
agent-browser errors 2>&1 | tail -5 || true

# --- probe B: the solved badge (mpg-b1, same session, engine now warm) ----
agent-browser eval "location.hash = '#/matplotlib/part/G'; 'nav'" >/dev/null 2>&1
sleep 3
agent-browser eval "var b = Array.from(document.querySelectorAll('button, [role=button], [role=tab]')).find(b => /^Exercises/.test(b.textContent.trim())); if (b) { b.click(); 'tab clicked' } else { 'TAB NOT FOUND' }" 2>&1
sleep 3
SCOPE="var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('Label the record week, at the record week')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } panel ? 'scoped' : 'NOT FOUND'"
agent-browser eval "$SCOPE" 2>&1
agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('Label the record week, at the record week')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = panel && Array.from(panel.querySelectorAll('button')).find(function(b) { return /worked solution/i.test(b.textContent); }); if (b) { b.click(); 'revealed' } else { 'NO SOLUTION BUTTON' }" 2>&1
sleep 2
agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('Label the record week, at the record week')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var pres = Array.from(panel.querySelectorAll('pre')); var pre = pres.find(function(p) { return p.textContent.trim().startsWith('import matplotlib'); }); var ta = panel.querySelector('textarea'); if (pre && ta) { var setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set; setter.call(ta, pre.textContent); ta.dispatchEvent(new Event('input', { bubbles: true })); 'solution typed (' + pre.textContent.length + ' chars)' } else { 'NO PRE OR TEXTAREA' }" 2>&1
sleep 3
agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('Label the record week, at the record week')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = Array.from(panel.querySelectorAll('button')).find(function(b) { b.textContent.trim() === 'Run' || b.textContent.trim().startsWith('Load engine')); }); b ? (b.scrollIntoView(), b.click(), 'run clicked: ' + b.textContent.trim()) : 'NO RUN'" 2>&1
for i in $(seq 1 120); do
  agent-browser eval "document.body.innerText.includes('ax.text position')" 2>/dev/null | grep -q true && { echo "solution output after ~$((i*2))s"; break; }
  sleep 2
done
agent-browser eval "var heads = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,div,p,button')).filter(e => e.textContent.trim().startsWith('Label the record week, at the record week')); heads.sort(function(a, b) { return a.textContent.length - b.textContent.length; }); var panel = heads[0]; while (panel && !Array.from(panel.querySelectorAll('button')).some(function(b) { return b.textContent.trim() === 'Check'; })) { panel = panel.parentElement; } var b = Array.from(panel.querySelectorAll('button')).find(function(b) { return b.textContent.trim() === 'Check'; }); b ? (b.scrollIntoView(), b.click(), 'check clicked') : 'NO CHECK'" 2>&1
for i in $(seq 1 30); do
  agent-browser eval "document.body.innerText.toLowerCase().includes('solved')" 2>/dev/null | grep -q true && { echo "SOLVED BADGE after ~$((i*2))s"; break; }
  sleep 2
done
agent-browser eval "var t = document.body.innerText; var m = t.match(/[^\n]*[Ss]olved[^\n]*/); m ? 'SOLVED LINE: ' + m[0] : 'no solved line; check-result text: ' + (t.match(/[^\n]*(Correct|correct|match|Match|output)[^\n]*/) || ['none'])[0]" 2>&1
agent-browser screenshot "scratch/mpl-qa-round18/26-exercise-recheck.png" >/dev/null 2>&1
echo "captured 26-exercise-recheck"

# --- probe C: the annotations lab preset, JS click with scroll ------------
agent-browser eval "location.hash = '#/matplotlib/lab'; 'nav'" >/dev/null 2>&1
sleep 4
agent-browser eval "var els = Array.from(document.querySelectorAll('button, [role=button]')).filter(e => e.textContent.includes('Annotations: arrows, regions, data labels')); els.length ? (els[0].scrollIntoView({block: 'center'}), els[0].click(), 'preset clicked') : 'PRESET NOT FOUND'" 2>&1
sleep 3
agent-browser eval "var t = document.body.innerText; (t.includes('connectionstyle') ? 'annotations preset code LOADED (connectionstyle present) | ' : 'no connectionstyle | ') + (t.includes('loyalty launch') ? 'callout code present' : 'no callout text')" 2>&1
agent-browser screenshot "scratch/mpl-qa-round18/27-lab-annotations-recheck.png" >/dev/null 2>&1
echo "captured 27-lab-annotations-recheck"

echo "--- final page errors ---"
agent-browser errors 2>&1 | tail -6 || true

kill $SRV 2>/dev/null
echo "re-probe complete"
