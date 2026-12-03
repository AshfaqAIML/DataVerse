#!/usr/bin/env bash
# Round 26 QA part C2 — the mpn-b1 exercise auto-graded end-to-end
# (the exercise id renders UPPERCASE in the card).
set -u
cd /home/z/my-project
LOG=scratch/mpl-qa-round26/c2-results.txt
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
agent-browser open "http://127.0.0.1:$PORT/?fresh=26c2#/matplotlib/part/N" >/dev/null 2>&1
sleep 6
agent-browser eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /^Exercises$/.test((x.textContent || '').replace(/[0-9()]/g, '').trim()));
  if (!b) return 'NO TAB';
  b.click();
  return 'exercises tab opened';
})()" 2>/dev/null | tee -a "$LOG"
sleep 2

echo "--- mpn-b1: reveal the worked solution ---" | tee -a "$LOG"
agent-browser eval "
(() => {
  const card = [...document.querySelectorAll('section, div')].find(e =>
    (e.textContent || '').includes('MPN-B1') && e.querySelector('textarea'));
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
    (e.textContent || '').includes('click %d: display') && e.querySelector('textarea'));
  if (!card) return 'NO CARD WITH SOLUTION';
  const pres = [...card.querySelectorAll('pre')];
  const sol = pres.map(p => p.textContent || '').find(t => t.includes('click %d: display'));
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
    (e.querySelector('textarea') && (e.querySelector('textarea').value || '').includes('click %d: display')));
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
for i in $(seq 1 40); do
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
echo "PART C2 DONE" | tee -a "$LOG"
