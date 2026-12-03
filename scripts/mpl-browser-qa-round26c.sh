#!/usr/bin/env bash
# Round 26 QA part C — the fixed lab preset (Next reading), the exercise
# auto-grading end-to-end, the 8-question assessment, the mini-project view.
set -u
cd /home/z/my-project
LOG=scratch/mpl-qa-round26/c-results.txt
: > "$LOG"

pkill -f "next dev" >/dev/null 2>&1 || true
pkill -f "standalone/server" >/dev/null 2>&1 || true
sleep 2

PORT=3126
NODE_ENV=production PORT=$PORT HOSTNAME=127.0.0.1 nohup bun .next/standalone/server.js >/tmp/mpl-qa26-server.log 2>&1 &
SRV=$!
for i in $(seq 1 30); do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:$PORT/" 2>/dev/null || true)
  [ "$code" = "200" ] && break; sleep 1
done
echo "server: $code" | tee -a "$LOG"

# --- 1. the FIXED lab preset: pick + Next reading --------------------------
agent-browser close >/dev/null 2>&1 || true
agent-browser open "http://127.0.0.1:$PORT/?fresh=26c#/matplotlib/lab" >/dev/null 2>&1
sleep 6
agent-browser eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /interactive-dashboard|Interactivity/.test((x.textContent || '')));
  if (!b) return 'NO PRESET TAB';
  b.click();
  return 'preset tab opened';
})()" 2>/dev/null | tee -a "$LOG"
sleep 3
agent-browser eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /^Run$|^Load engine & run$/.test((x.textContent || '').trim()));
  b.click();
  return 'preset run clicked';
})()" 2>/dev/null | tee -a "$LOG"
for i in $(seq 1 110); do
  live=$(agent-browser eval "
  (() => document.querySelector('.cursor-crosshair') ? 'live' : 'no')()" 2>/dev/null | tr -d '\n');
  [ "$live" = "live" ] && break
  sleep 2
done
echo "lab session live: $live (~$((i*2))s)" | tee -a "$LOG"
agent-browser eval "
(() => {
  const el = document.querySelector('.cursor-crosshair');
  const r = el.getBoundingClientRect();
  el.dispatchEvent(new MouseEvent('click', {
    clientX: r.left + 0.6094 * r.width,
    clientY: r.top + 0.4100 * r.height,
    bubbles: true,
  }));
  return 'S3 click';
})()" 2>/dev/null | tee -a "$LOG"
sleep 6
agent-browser get text "body" 2>/dev/null | grep -q "picked S3" && echo "LAB PICK WORKS" | tee -a "$LOG" || echo "LAB PICK FAILED" | tee -a "$LOG"
agent-browser eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /^Next reading$/.test((x.textContent || '').trim()));
  b.click();
  return 'next pressed';
})()" 2>/dev/null | tee -a "$LOG"
sleep 8
agent-browser get text "body" 2>/dev/null | grep -q "next reading: 25 shown" \
  && echo "LAB APPEND WORKS: set_data + relim + autoscale ran in the engine" | tee -a "$LOG" \
  || echo "LAB APPEND FAILED" | tee -a "$LOG"
agent-browser screenshot "scratch/mpl-qa-round26/24-lab-interacted.png" >/dev/null 2>&1

# --- 2. the exercise mpn-b1 end-to-end ------------------------------------
agent-browser close >/dev/null 2>&1 || true
agent-browser open "http://127.0.0.1:$PORT/?fresh=26c2#/matplotlib/part/N" >/dev/null 2>&1
sleep 6
echo "--- exercises tab ---" | tee -a "$LOG"
agent-browser eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /^Exercises$/.test((x.textContent || '').replace(/[0-9()]/g, '').trim()));
  if (!b) return 'NO TAB';
  b.click();
  return 'exercises tab opened';
})()" 2>/dev/null | tee -a "$LOG"
sleep 2
agent-browser screenshot "scratch/mpl-qa-round26/26-exercises-tab.png" >/dev/null 2>&1
echo "--- mpn-b1: reveal + type the worked solution ---" | tee -a "$LOG"
agent-browser eval "
(() => {
  const card = [...document.querySelectorAll('section, div')].find(e =>
    (e.textContent || '').includes('mpn-b1') && e.querySelector('textarea'));
  if (!card) return 'NO CARD';
  const btn = [...card.querySelectorAll('button')].find(x => /Show the worked solution/i.test(x.textContent || ''));
  if (!btn) return 'NO REVEAL';
  btn.click();
  return 'revealed';
})()" 2>/dev/null | tee -a "$LOG"
sleep 1
agent-browser eval "
(() => {
  const card = [...document.querySelectorAll('div')].find(e =>
    (e.textContent || '').includes('click 1: display') && e.querySelector('textarea'));
  if (!card) return 'NO CARD WITH SOLUTION';
  const pres = [...card.querySelectorAll('pre')];
  const sol = pres.map(p => p.textContent || '').find(t => t.includes('click 1: display'));
  if (!sol) return 'SOLUTION PRE NOT FOUND';
  const ta = card.querySelector('textarea');
  const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
  setter.call(ta, sol.trimEnd());
  ta.dispatchEvent(new Event('input', {bubbles: true}));
  return 'solution typed (' + sol.length + ' chars)';
})()" 2>/dev/null | tee -a "$LOG"
agent-browser eval "
(() => {
  const card = [...document.querySelectorAll('div')].find(e =>
    (e.querySelector('textarea') && (e.querySelector('textarea').value || '').includes('click 1: display')));
  const scope = card || document;
  const b = [...scope.querySelectorAll('button')].find(x => /^Run$|^Load engine & run$/.test((x.textContent || '').trim()));
  if (!b) return 'NO RUN BUTTON';
  b.click();
  return 'run clicked';
})()" 2>/dev/null | tee -a "$LOG"
for i in $(seq 1 110); do
  ran=$(agent-browser eval "
  (() => document.body.innerText.includes('callbacks fired: 2') ? 'ran' : 'no')()" 2>/dev/null | tr -d '\n');
  [ "$ran" = "ran" ] && break
  sleep 2
done
echo "exercise solution ran: $ran (~$((i*2))s)" | tee -a "$LOG"
agent-browser screenshot "scratch/mpl-qa-round26/27-exercise-ran.png" >/dev/null 2>&1
agent-browser eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /^Check$/.test((x.textContent || '').trim()));
  if (!b) return 'NO CHECK BUTTON';
  b.click();
  return 'check clicked';
})()" 2>/dev/null | tee -a "$LOG"
for i in $(seq 1 30); do
  solved=$(agent-browser eval "
  (() => document.body.innerText.includes('Output matches — solved!'))()" 2>/dev/null | tr -d '\n');
  [ "$solved" = "true" ] && break
  sleep 2
done
echo "exercise auto-graded SOLVED: $solved" | tee -a "$LOG"
agent-browser screenshot "scratch/mpl-qa-round26/28-exercise-solved.png" >/dev/null 2>&1

echo "console errors:" | tee -a "$LOG"
agent-browser console 2>/dev/null | grep -iE "error|uncaught" | head -3 | tee -a "$LOG" || echo "  (clean)" | tee -a "$LOG"
kill $SRV >/dev/null 2>&1 || true
echo "PART C DONE" | tee -a "$LOG"
