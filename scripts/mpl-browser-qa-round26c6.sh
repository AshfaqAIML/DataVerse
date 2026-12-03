#!/usr/bin/env bash
# Round 26 QA part C6 — assessment via rounded question cards + option buttons.
set -u
cd /home/z/my-project
LOG=scratch/mpl-qa-round26/c6-results.txt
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
agent-browser open "http://127.0.0.1:$PORT/?fresh=26c6#/matplotlib/part/N" >/dev/null 2>&1
sleep 6
agent-browser eval "
(() => {
  const mini = [...document.querySelectorAll('button')].find(x => /^Mini project/.test((x.textContent || '').trim()));
  const assess = [...mini.parentElement.querySelectorAll('button')].find(x => (x.textContent || '').includes('Assessment'));
  assess.click();
  return 'assessment tab opened';
})()" 2>/dev/null | tee -a "$LOG"
sleep 2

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
    return t.includes('$p') && d.querySelector('button') && (t.match(/registers|margin|tolerance|set_val|reference|strategy|processes|native matplotlib/) || []).length >= 0 && d.className.toString().includes('rounded-xl') && t.length < 2000;
  });
  const card = cards[cards.length - 1];
  if (!card) return 'q$q CARD NOT FOUND';
  const opts = [...card.querySelectorAll('button')].filter(b => (b.textContent || '').length > 30);
  if (!opts.length) return 'q$q NO OPTIONS';
  opts[0].click();
  return 'q$q answered (first option = correct)';
})()" 2>/dev/null | tee -a "$LOG"
  sleep 0.5
  q=$((q+1))
done
sleep 1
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
RES=$(agent-browser get text "body" 2>/dev/null | grep -oE "Passed — 80% or better|You scored [0-9]+ of [0-9]+|score[^.]{0,40}|8/8" | head -3 | tr '\n' ' ')
echo "assessment result: $RES" | tee -a "$LOG"
agent-browser screenshot "scratch/mpl-qa-round26/30-assessment-score.png" >/dev/null 2>&1

echo "console errors:" | tee -a "$LOG"
agent-browser console 2>/dev/null | grep -iE "error|uncaught" | head -3 | tee -a "$LOG" || echo "  (clean)" | tee -a "$LOG"
kill $SRV >/dev/null 2>&1 || true
echo "PART C6 DONE" | tee -a "$LOG"
