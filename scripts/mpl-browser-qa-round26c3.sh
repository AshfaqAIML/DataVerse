#!/usr/bin/env bash
# Round 26 QA part C3 — the 8-question Part N assessment (all correct),
# the mini-project view, and a Part A regression lesson.
set -u
cd /home/z/my-project
LOG=scratch/mpl-qa-round26/c3-results.txt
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

# --- 1. assessment: answer all 8 (correct answer is first in the data) ----
agent-browser close >/dev/null 2>&1 || true
agent-browser open "http://127.0.0.1:$PORT/?fresh=26c3#/matplotlib/part/N" >/dev/null 2>&1
sleep 6
echo "--- assessment: answer all 8 questions ---" | tee -a "$LOG"
for q in 1 2 3 4 5 6 7 8; do
  agent-browser eval "
(() => {
  // the assessment card: the last quiz group on the part page
  const groups = [...document.querySelectorAll('fieldset, div')].filter(g =>
    (g.textContent || '').includes('mpn-as-$q'));
  const group = groups[groups.length - 1];
  if (!group) return 'q$q GROUP NOT FOUND';
  const buttons = [...group.querySelectorAll('button, label')];
  const answer = buttons.find(el => /registers|None, and xdata|tolerance of 6|set_val\(v\), firing|last strong reference|Decide the strategy|does not process|Native: widgets/.test(el.textContent || ''));
  if (answer) { answer.click(); return 'q$q answered'; }
  return 'q$q NO ANSWER';
})()" 2>/dev/null | tee -a "$LOG"
  sleep 0.6
done
agent-browser screenshot "scratch/mpl-qa-round26/29-assessment-answered.png" >/dev/null 2>&1
agent-browser eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /Submit|submit/.test(x.textContent || ''));
  if (!b) return 'NO SUBMIT';
  b.click();
  return 'submitted';
})()" 2>/dev/null | tee -a "$LOG"
sleep 3
SCORE=$(agent-browser get text "body" 2>/dev/null | grep -oE "[0-9]+ *\/ *8|score[^,]*" | head -2 | tr '\n' ' ')
echo "assessment score line: $SCORE" | tee -a "$LOG"
agent-browser screenshot "scratch/mpl-qa-round26/30-assessment-score.png" >/dev/null 2>&1

# --- 2. the mini-project view ----------------------------------------------
echo "--- mini-project (project tab) ---" | tee -a "$LOG"
agent-browser eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /Project/i.test(x.textContent || ''));
  if (!b) return 'NO PROJECT TAB';
  b.click();
  return 'project tab opened';
})()" 2>/dev/null | tee -a "$LOG"
sleep 2
agent-browser get text "body" 2>/dev/null | grep -q "Interactive Sensor Monitoring Dashboard" \
  && echo "MINI-PROJECT present: Interactive Sensor Monitoring Dashboard" | tee -a "$LOG" \
  || echo "PROJECT CHECK FAILED" | tee -a "$LOG"
agent-browser screenshot "scratch/mpl-qa-round26/31-mini-project.png" >/dev/null 2>&1

# --- 3. Part A regression (a Part A lesson still renders) ------------------
agent-browser close >/dev/null 2>&1 || true
agent-browser open "http://127.0.0.1:$PORT/?fresh=26c4#/matplotlib/lesson/mp-01" >/dev/null 2>&1
sleep 5
agent-browser get text "body" 2>/dev/null | grep -q "mp-01" && echo "Part A lesson mp-01 renders" | tee -a "$LOG" || echo "PART A CHECK FAILED" | tee -a "$LOG"
agent-browser screenshot "scratch/mpl-qa-round26/32-part-a-regression.png" >/dev/null 2>&1

echo "console errors:" | tee -a "$LOG"
agent-browser console 2>/dev/null | grep -iE "error|uncaught" | head -3 | tee -a "$LOG" || echo "  (clean)" | tee -a "$LOG"
kill $SRV >/dev/null 2>&1 || true
echo "PART C3 DONE" | tee -a "$LOG"
