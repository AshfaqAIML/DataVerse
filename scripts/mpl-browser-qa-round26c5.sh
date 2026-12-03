#!/usr/bin/env bash
# Round 26 QA part C5 — assessment + mini-project, tab-bar-scoped clicks.
set -u
cd /home/z/my-project
LOG=scratch/mpl-qa-round26/c5-results.txt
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

agent-browser close >/dev/null 2>&1 || true
agent-browser open "http://127.0.0.1:$PORT/?fresh=26c5#/matplotlib/part/N" >/dev/null 2>&1
sleep 6

echo "--- open the Assessment tab (scoped to the tab bar) ---" | tee -a "$LOG"
agent-browser eval "
(() => {
  const mini = [...document.querySelectorAll('button')].find(x => /^Mini project/.test((x.textContent || '').trim()));
  if (!mini) return 'NO TAB BAR';
  const bar = mini.parentElement;
  const assess = [...bar.querySelectorAll('button')].find(x => (x.textContent || '').includes('Assessment'));
  if (!assess) return 'NO ASSESSMENT TAB';
  assess.click();
  return 'assessment tab opened';
})()" 2>/dev/null | tee -a "$LOG"
sleep 2
agent-browser screenshot "scratch/mpl-qa-round26/29-assessment-tab.png" >/dev/null 2>&1

declare -a PROMPTS=(
  "actually does"
  "white margin, outside every axes"
  "on a plotted line"
  "HTML slider moves"
  "long-running script stops responding"
  "the data exceeds the y-limits"
  "limits do not move. Why"
  "what is native matplotlib"
)
q=1
for p in "${PROMPTS[@]}"; do
  agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('div')].filter(d => {
    const t = d.textContent || '';
    return t.includes('$p') && d.querySelector('[role=group]');
  });
  const card = cards[cards.length - 1];
  if (!card) return 'q$q CARD NOT FOUND';
  const opt = card.querySelector('[role=group] button');
  if (!opt) return 'q$q NO OPTION';
  opt.click();
  return 'q$q answered (first option = correct)';
})()" 2>/dev/null | tee -a "$LOG"
  sleep 0.5
  q=$((q+1))
done
agent-browser screenshot "scratch/mpl-qa-round26/29b-assessment-answered.png" >/dev/null 2>&1
echo "--- submit ---" | tee -a "$LOG"
agent-browser eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /submit/i.test(x.textContent || ''));
  if (!b) return 'NO SUBMIT';
  b.click();
  return 'submitted';
})()" 2>/dev/null | tee -a "$LOG"
sleep 3
SCORE=$(agent-browser get text "body" 2>/dev/null | grep -oE "Passed|score[^.]{0,30}|8/8|You scored[^.]*" | head -3 | tr '\n' ' ')
echo "assessment result: $SCORE" | tee -a "$LOG"
agent-browser screenshot "scratch/mpl-qa-round26/30-assessment-score.png" >/dev/null 2>&1

echo "--- the Mini project tab ---" | tee -a "$LOG"
agent-browser eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /^Mini project/.test((x.textContent || '').trim()));
  if (!b) return 'NO MINI PROJECT TAB';
  b.click();
  return 'project tab opened';
})()" 2>/dev/null | tee -a "$LOG"
sleep 2
agent-browser get text "body" 2>/dev/null | grep -q "Interactive Sensor Monitoring Dashboard" \
  && echo "MINI-PROJECT present: Interactive Sensor Monitoring Dashboard" | tee -a "$LOG" \
  || echo "PROJECT CHECK FAILED" | tee -a "$LOG"
agent-browser get text "body" 2>/dev/null | grep -q "ALL CHECKS PASSED" \
  && echo "MINI-PROJECT solution carries its certification line" | tee -a "$LOG" \
  || echo "(certification line not visible on the default view)"
agent-browser screenshot "scratch/mpl-qa-round26/31-mini-project.png" >/dev/null 2>&1

echo "console errors:" | tee -a "$LOG"
agent-browser console 2>/dev/null | grep -iE "error|uncaught" | head -3 | tee -a "$LOG" || echo "  (clean)" | tee -a "$LOG"
kill $SRV >/dev/null 2>&1 || true
echo "PART C5 DONE" | tee -a "$LOG"
