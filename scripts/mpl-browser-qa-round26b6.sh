#!/usr/bin/env bash
# Round 26 QA part B6 — the two remaining checks, fixed lookups.
set -u
cd /home/z/my-project
LOG=scratch/mpl-qa-round26/b6-results.txt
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

# --- 1. the mp-59 tryIt (lookup by TASK text, not the unrendered title) ---
agent-browser close >/dev/null 2>&1 || true
agent-browser open "http://127.0.0.1:$PORT/?fresh=26b6#/matplotlib/lesson/mp-59" >/dev/null 2>&1
sleep 7
echo "--- tryIt: run (lookup: 'five station dots') ---" | tee -a "$LOG"
agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('section, div')].filter(s => (s.textContent || '').includes('five station dots'));
  const card = cards[cards.length - 1];
  if (!card) return 'NO TRYIT CARD';
  const b = [...card.querySelectorAll('button')].find(x => /^Run$|^Load engine & run$/.test((x.textContent || '').trim()));
  if (!b) return 'NO RUN';
  b.click();
  return 'tryIt run clicked';
})()" 2>/dev/null | tee -a "$LOG"
for i in $(seq 1 100); do
  live=$(agent-browser eval "
  (() => {
    const cards = [...document.querySelectorAll('section, div')].filter(s => (s.textContent || '').includes('five station dots'));
    const card = cards[cards.length - 1];
    return (card && card.querySelector('.cursor-crosshair')) ? 'live' : 'no';
  })()" 2>/dev/null | tr -d '\n');
  [ "$live" = "live" ] && break
  sleep 2
done
echo "tryIt session live: $live (~$((i*2))s)" | tee -a "$LOG"
agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('section, div')].filter(s => (s.textContent || '').includes('five station dots'));
  const card = cards[cards.length - 1];
  const el = card && card.querySelector('.cursor-crosshair');
  if (!el) return 'NO FIGURE';
  const r = el.getBoundingClientRect();
  el.dispatchEvent(new MouseEvent('click', {
    clientX: r.left + 0.5634 * r.width,
    clientY: r.top + 0.3966 * r.height,
    bubbles: true,
  }));
  return 'tryIt click delivered at station 4';
})()" 2>/dev/null | tee -a "$LOG"
sleep 6
agent-browser get text "body" 2>/dev/null | grep -q "station .: hour" \
  && echo "TRYIT INTERACTIVE: the station row printed from the pick callback" | tee -a "$LOG" \
  || echo "TRYIT PICK CHECK FAILED" | tee -a "$LOG"
agent-browser screenshot "scratch/mpl-qa-round26/21-mp59-tryit-live.png" >/dev/null 2>&1

# --- 2. the lab Next-reading button (check disabled state, longer wait) --
agent-browser close >/dev/null 2>&1 || true
agent-browser open "http://127.0.0.1:$PORT/?fresh=26b6b#/matplotlib/lab" >/dev/null 2>&1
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
  if (!b) return 'NO RUN';
  b.click();
  return 'preset run clicked';
})()" 2>/dev/null | tee -a "$LOG"
for i in $(seq 1 100); do
  live=$(agent-browser eval "
  (() => document.querySelector('.cursor-crosshair') ? 'live' : 'no')()" 2>/dev/null | tr -d '\n');
  [ "$live" = "live" ] && break
  sleep 2
done
echo "lab session live: $live (~$((i*2))s)" | tee -a "$LOG"

echo "--- click S3 then press Next reading (with disabled-state check) ---" | tee -a "$LOG"
agent-browser eval "
(() => {
  const el = document.querySelector('.cursor-crosshair');
  const r = el.getBoundingClientRect();
  el.dispatchEvent(new MouseEvent('click', {
    clientX: r.left + 0.6094 * r.width,
    clientY: r.top + 0.4100 * r.height,
    bubbles: true,
  }));
  return 'S3 click delivered';
})()" 2>/dev/null | tee -a "$LOG"
sleep 6
agent-browser get text "body" 2>/dev/null | grep -q "picked S3" \
  && echo "LAB PICK WORKS" | tee -a "$LOG" || echo "LAB PICK CHECK FAILED" | tee -a "$LOG"

# the button state before clicking
agent-browser eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /^Next reading$/.test((x.textContent || '').trim()));
  if (!b) return 'NO BUTTON';
  return 'button disabled: ' + b.disabled;
})()" 2>/dev/null | tee -a "$LOG"
agent-browser eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /^Next reading$/.test((x.textContent || '').trim()));
  b.click();
  return 'next pressed';
})()" 2>/dev/null | tee -a "$LOG"
sleep 8
agent-browser get text "body" 2>/dev/null | grep -q "next reading: 25 shown" \
  && echo "LAB APPEND WORKS: set_data + relim + autoscale in the engine" | tee -a "$LOG" \
  || echo "LAB APPEND CHECK FAILED" | tee -a "$LOG"
agent-browser screenshot "scratch/mpl-qa-round26/24-lab-interacted.png" >/dev/null 2>&1
echo "console errors:" | tee -a "$LOG"
agent-browser console 2>/dev/null | grep -iE "error|uncaught" | head -3 | tee -a "$LOG" || echo "  (clean)" | tee -a "$LOG"

kill $SRV >/dev/null 2>&1 || true
echo "PART B6 DONE" | tee -a "$LOG"
