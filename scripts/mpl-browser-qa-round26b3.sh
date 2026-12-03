#!/usr/bin/env bash
# Round 26 QA part B3 — the tryIt interactive session (mp-59), the 24th
# lab preset (interactive-dashboard), and a Part M regression check.
set -u
cd /home/z/my-project

OUT=scratch/mpl-qa-round26
mkdir -p "$OUT"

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
echo "server: $code"

# --- 1. the mp-59 tryIt: run + interact ----------------------------------
agent-browser close >/dev/null 2>&1 || true
agent-browser open "http://127.0.0.1:$PORT/?fresh=26b3#/matplotlib/lesson/mp-59" >/dev/null 2>&1
sleep 6
echo "--- mp-59 tryIt: run the picker program ---"
agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('section, div')].filter(s => (s.textContent || '').includes('Your own picker'));
  const card = cards[cards.length - 1];
  if (!card) return 'NO TRYIT CARD';
  const b = [...card.querySelectorAll('button')].find(x => /^Run$|^Load engine & run$/.test((x.textContent || '').trim()));
  if (!b) return 'NO RUN';
  b.click();
  return 'tryIt run clicked';
})()" 2>/dev/null
for i in $(seq 1 80); do
  live=$(agent-browser eval "
  (() => {
    const cards = [...document.querySelectorAll('section, div')].filter(s => (s.textContent || '').includes('Your own picker'));
    const card = cards[cards.length - 1];
    return (card && card.querySelector('.cursor-crosshair')) ? 'live' : 'no';
  })()" 2>/dev/null | tr -d '\n');
  [ "$live" = "live" ] && break
  sleep 2
done
echo "tryIt session live: $live (~$((i*2))s)"
agent-browser screenshot "$OUT/21-mp59-tryit-live.png" >/dev/null 2>&1

# click near the tryIt's station dots: stations rng(3), x[2]... compute:
# 5 dots, xlim/ylim 0-10, figsize (6.4, 4.4) -> same geometry as the picker
echo "--- click a station dot in the tryIt ---"
agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('section, div')].filter(s => (s.textContent || '').includes('Your own picker'));
  const card = cards[cards.length - 1];
  const el = card && card.querySelector('.cursor-crosshair');
  if (!el) return 'NO FIGURE';
  const r = el.getBoundingClientRect();
  el.dispatchEvent(new MouseEvent('click', {
    clientX: r.left + 0.5634 * r.width,
    clientY: r.top + 0.3966 * r.height,
    bubbles: true,
  }));
  return 'tryIt click delivered';
})()" 2>/dev/null
sleep 5
agent-browser get text "body" 2>/dev/null | grep -q "station .: hour" \
  && echo "TRYIT INTERACTIVE: the station row printed from the pick callback" \
  || echo "TRYIT PICK CHECK FAILED (click may have missed the dots)"

# --- 2. the lab: 24th preset ----------------------------------------------
echo "--- lab: the interactive-dashboard preset ---"
agent-browser close >/dev/null 2>&1 || true
agent-browser open "http://127.0.0.1:$PORT/?fresh=26b4#/matplotlib/lab" >/dev/null 2>&1
sleep 5
agent-browser eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /interactive-dashboard|Interactivity/.test((x.textContent || '')));
  if (!b) return 'NO PRESET TAB';
  b.click();
  return 'preset tab opened';
})()" 2>/dev/null
sleep 3
agent-browser get text "body" 2>/dev/null | grep -q "session you drive" \
  && echo "preset present: Interactivity — a session you drive" \
  || echo "PRESET TAB CHECK FAILED"
agent-browser screenshot "$OUT/22-lab-preset.png" >/dev/null 2>&1
echo "--- run the preset ---"
agent-browser eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /^Run$|^Load engine & run$/.test((x.textContent || '').trim()));
  if (!b) return 'NO RUN';
  b.click();
  return 'preset run clicked';
})()" 2>/dev/null
for i in $(seq 1 80); do
  live=$(agent-browser eval "
  (() => document.querySelector('.cursor-crosshair') ? 'live' : 'no')()" 2>/dev/null | tr -d '\n');
  [ "$live" = "live" ] && break
  sleep 2
done
echo "lab session live: $live (~$((i*2))s)"
agent-browser screenshot "$OUT/23-lab-session-live.png" >/dev/null 2>&1
echo "--- click a sensor dot (S3 at data (2, 24) of a 0-10/14-34 grid) ---"
agent-browser eval "
(() => {
  const el = document.querySelector('.cursor-crosshair');
  const r = el.getBoundingClientRect();
  el.dispatchEvent(new MouseEvent('click', {
    clientX: r.left + 0.6094 * r.width,
    clientY: r.top + 0.5050 * r.height,
    bubbles: true,
  }));
  return 'sensor click delivered';
})()" 2>/dev/null
sleep 5
agent-browser get text "body" 2>/dev/null | grep -q "picked S" \
  && echo "LAB PICK WORKS: the sensor row printed from the pick callback" \
  || echo "LAB PICK CHECK FAILED"
echo "--- press Next reading ---"
agent-browser eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /^Next reading$/.test((x.textContent || '').trim()));
  if (!b) return 'NO BUTTON';
  b.click();
  return 'next pressed';
})()" 2>/dev/null
sleep 5
agent-browser get text "body" 2>/dev/null | grep -q "next reading: 25 shown" \
  && echo "LAB APPEND WORKS" || echo "LAB APPEND CHECK FAILED"
agent-browser screenshot "$OUT/24-lab-interacted.png" >/dev/null 2>&1

# --- 3. Part M regression: the frame inspector still works ----------------
echo "--- Part M regression: mp-56 frame demo ---"
agent-browser close >/dev/null 2>&1 || true
agent-browser open "http://127.0.0.1:$PORT/?fresh=26b5#/matplotlib/lesson/mp-56" >/dev/null 2>&1
sleep 6
agent-browser eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /^Run this animation$/.test((x.textContent || '').trim()));
  if (!b) return 'NO ANIM RUN';
  b.click();
  return 'anim run clicked';
})()" 2>/dev/null
for i in $(seq 1 80); do
  frames=$(agent-browser eval "
  (() => document.body.innerText.includes('Frame inspector') ? 'yes' : 'no')()" 2>/dev/null | tr -d '\n');
  [ "$frames" = "yes" ] && break
  sleep 2
done
echo "Part M frame inspector still renders: $frames"
agent-browser screenshot "$OUT/25-part-m-regression.png" >/dev/null 2>&1

echo "console errors:"
agent-browser console 2>/dev/null | grep -iE "error|uncaught" | head -3 || echo "  (clean)"

kill $SRV >/dev/null 2>&1 || true
echo "PART B3 DONE"
