#!/usr/bin/env bash
# Round 26 Matplotlib Part N browser QA — part A: visuals + the live
# interaction sessions on mp-59 (the click inspector and the picker),
# light + dark + mobile.
set -u
cd /home/z/my-project

OUT=scratch/mpl-qa-round26
rm -rf "$OUT"
mkdir -p "$OUT"

agent-browser close >/dev/null 2>&1 || true

PORT=3126
NODE_ENV=production PORT=$PORT HOSTNAME=127.0.0.1 nohup bun .next/standalone/server.js >/tmp/mpl-qa26-server.log 2>&1 &
SRV=$!

code=000
for i in $(seq 1 30); do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:$PORT/" 2>/dev/null || true)
  [ "$code" = "200" ] && break
  sleep 1
done
echo "production server: $code (after ${i}s)"
[ "$code" != "200" ] && { cat /tmp/mpl-qa26-server.log; exit 1; }

go () { agent-browser eval "location.hash = '$1'; 'nav'" >/dev/null 2>&1; }

snap () {
  go "$2"
  sleep "${3:-3}"
  agent-browser screenshot "$OUT/$1.png" >/dev/null 2>&1
  echo "captured $1"
}

# cache-busting query: the fresh browser must never reuse a previous
# build's chunks
agent-browser open "http://127.0.0.1:$PORT/?fresh=26a#/matplotlib" >/dev/null 2>&1
sleep 5
agent-browser get text "body" 2>/dev/null | grep -q "61 of 78" \
  && echo "home: honest published-state (61 of 78 lessons)" \
  || echo "PUBLISHED COUNT CHECK FAILED (expected 61 of 78)"
agent-browser screenshot "$OUT/01-home-light.png" >/dev/null 2>&1
echo "captured 01-home-light"

# --- Part N views --------------------------------------------------------
snap 02-part-n-light       "#/matplotlib/part/N" 3
snap 03-lesson-mp59-light  "#/matplotlib/lesson/mp-59" 4
snap 04-lesson-mp60-light  "#/matplotlib/lesson/mp-60" 4
snap 05-lesson-mp61-light  "#/matplotlib/lesson/mp-61" 4

# --- THE core: mp-59 live interaction, click inspector -------------------
echo "--- mp-59 interactDemo 1: run the click inspector ---"
go "#/matplotlib/lesson/mp-59"
sleep 4
agent-browser eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /^Run and interact$/.test((x.textContent || '').trim()));
  if (!b) return 'NO RUN BUTTON';
  b.click();
  return 'run clicked';
})()" 2>/dev/null
# wait for the live session (engine boot ~15-25s)
for i in $(seq 1 40); do
  live=$(agent-browser eval "
    (() => !!document.querySelector('.cursor-crosshair') ? 'live' : 'no')()" 2>/dev/null | tr -d '\n');
  [ "$live" = "live" ] && break
  sleep 2
done
echo "click-inspector session live: $live (after ~$((i*2))s)"
agent-browser screenshot "$OUT/06-mp59-session-live.png" >/dev/null 2>&1
echo "captured 06-mp59-session-live"

echo "--- click INSIDE the figure at a data location ---"
agent-browser eval "
(() => {
  const el = document.querySelector('.cursor-crosshair');
  if (!el) return 'NO FIGURE';
  const r = el.getBoundingClientRect();
  const ev = new MouseEvent('click', {
    clientX: r.left + 0.50 * r.width,
    clientY: r.top + 0.40 * r.height,
    bubbles: true,
  });
  el.dispatchEvent(ev);
  return 'click delivered at (0.50, 0.40)';
})()" 2>/dev/null
sleep 3
agent-browser get text "body" 2>/dev/null | grep -q "click INSIDE" \
  && echo "CALLBACK RAN: the learner's on_click printed (click INSIDE)" \
  || echo "CALLBACK CHECK FAILED"
agent-browser screenshot "$OUT/07-mp59-click-inside.png" >/dev/null 2>&1
echo "captured 07-mp59-click-inside"

echo "--- click OUTSIDE the axes (the None guard) ---"
agent-browser eval "
(() => {
  const el = document.querySelector('.cursor-crosshair');
  const r = el.getBoundingClientRect();
  el.dispatchEvent(new MouseEvent('click', {
    clientX: r.left + 0.02 * r.width,
    clientY: r.top + 0.03 * r.height,
    bubbles: true,
  }));
  return 'margin click delivered';
})()" 2>/dev/null
sleep 3
agent-browser get text "body" 2>/dev/null | grep -q "click OUTSIDE" \
  && echo "GUARD RAN: the outside branch printed (xdata None path)" \
  || echo "OUTSIDE CHECK FAILED"
agent-browser screenshot "$OUT/08-mp59-click-outside.png" >/dev/null 2>&1
echo "captured 08-mp59-click-outside"

# --- mp-59 interactDemo 2: the picker ------------------------------------
echo "--- mp-59 interactDemo 2: run the checkpoint picker ---"
agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('section')].filter(s => (s.textContent || '').includes('Pick the checkpoint'));
  const card = cards[cards.length - 1];
  if (!card) return 'NO PICKER CARD';
  const b = [...card.querySelectorAll('button')].find(x => /^Run and interact$/.test((x.textContent || '').trim()));
  if (!b) return 'NO RUN';
  b.click();
  return 'picker run clicked';
})()" 2>/dev/null
for i in $(seq 1 40); do
  sessions=$(agent-browser eval "
    (() => document.querySelectorAll('.cursor-crosshair').length)" 2>/dev/null | tr -d '\n');
  [ "$sessions" = "2" ] && break
  sleep 2
done
echo "picker session live (sessions visible: $sessions)"

echo "--- click AT data point CP-7 (5.81, 6.73) ---"
# display (368, 244) on the 640x440 figure -> normalized (0.5754, 0.4459)
agent-browser eval "
(() => {
  const els = document.querySelectorAll('.cursor-crosshair');
  const el = els[els.length - 1];
  if (!el) return 'NO PICKER FIGURE';
  const r = el.getBoundingClientRect();
  el.dispatchEvent(new MouseEvent('click', {
    clientX: r.left + 0.5754 * r.width,
    clientY: r.top + 0.4459 * r.height,
    bubbles: true,
  });
  return 'CP-7 click delivered';
})()" 2>/dev/null
sleep 3
agent-browser get text "body" 2>/dev/null | grep -q "picked CP-" \
  && echo "PICK FIRED: the pick_event callback printed the checkpoint row" \
  || echo "PICK CHECK FAILED"
agent-browser screenshot "$OUT/09-mp59-picked.png" >/dev/null 2>&1
echo "captured 09-mp59-picked"

# --- dark theme ----------------------------------------------------------
echo "--- dark theme ---"
go "#/matplotlib/lesson/mp-59"
sleep 3
agent-browser eval "document.documentElement.classList.add('dark'); 'dark'" >/dev/null 2>&1
agent-browser screenshot "$OUT/10-lesson-mp59-dark.png" >/dev/null 2>&1
echo "captured 10-lesson-mp59-dark"
go "#/matplotlib/lesson/mp-60"
sleep 3
agent-browser screenshot "$OUT/11-lesson-mp60-dark.png" >/dev/null 2>&1
echo "captured 11-lesson-mp60-dark"

# --- mobile --------------------------------------------------------------
agent-browser eval "document.documentElement.classList.remove('dark'); 'light'" >/dev/null 2>&1
agent-browser set viewport 390 844 >/dev/null 2>&1 || true
go "#/matplotlib/lesson/mp-59"
sleep 3
agent-browser screenshot "$OUT/12-lesson-mp59-mobile.png" >/dev/null 2>&1
echo "captured 12-lesson-mp59-mobile"
go "#/matplotlib/lesson/mp-61"
sleep 3
agent-browser screenshot "$OUT/13-lesson-mp61-mobile.png" >/dev/null 2>&1
echo "captured 13-lesson-mp61-mobile"
agent-browser set viewport 1280 900 >/dev/null 2>&1 || true

# --- console errors ------------------------------------------------------
echo "--- console errors ---"
agent-browser console 2>/dev/null | grep -iE "error|uncaught" | grep -v "Failed to load resource.*404" | head -5 || true
echo "(console output above; empty means clean)"

kill $SRV >/dev/null 2>&1 || true
echo "PART A DONE"
