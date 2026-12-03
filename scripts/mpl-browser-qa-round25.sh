#!/usr/bin/env bash
# Round 25 Matplotlib Part M browser QA — part A: visuals + frame inspector.
# (Part B — exercise + assessment + lab — runs in mpl-browser-qa-round25b.sh
# so each script stays inside the 10-minute tool budget.)
set -u
cd /home/z/my-project

OUT=scratch/mpl-qa-round25
rm -rf "$OUT"
mkdir -p "$OUT"

agent-browser close >/dev/null 2>&1 || true

PORT=3126
NODE_ENV=production PORT=$PORT HOSTNAME=127.0.0.1 nohup bun .next/standalone/server.js >/tmp/mpl-qa25-server.log 2>&1 &
SRV=$!

code=000
for i in $(seq 1 30); do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:$PORT/" 2>/dev/null || true)
  [ "$code" = "200" ] && break
  sleep 1
done
echo "production server: $code (after ${i}s)"
[ "$code" != "200" ] && { cat /tmp/mpl-qa25-server.log; exit 1; }

go () { agent-browser eval "location.hash = '$1'; 'nav'" >/dev/null 2>&1; }

snap () {
  go "$2"
  sleep "${3:-3}"
  agent-browser screenshot "$OUT/$1.png" >/dev/null 2>&1
  echo "captured $1"
}

# cache-busting query: the fresh browser must never reuse a previous
# build's chunks
agent-browser open "http://127.0.0.1:$PORT/?fresh=25a#/matplotlib" >/dev/null 2>&1
sleep 5
agent-browser get text "body" 2>/dev/null | grep -q "58 of 78" \
  && echo "home: honest published-state (58 of 78 lessons)" \
  || echo "PUBLISHED COUNT CHECK FAILED (expected 58 of 78)"
agent-browser screenshot "$OUT/01-home-light.png" >/dev/null 2>&1
echo "captured 01-home-light"

# --- Part M views --------------------------------------------------------
snap 02-part-m-light       "#/matplotlib/part/M" 3
snap 03-lesson-mp56-light  "#/matplotlib/lesson/mp-56" 4
snap 04-lesson-mp57-light  "#/matplotlib/lesson/mp-57" 4
snap 05-lesson-mp58-light  "#/matplotlib/lesson/mp-58" 4

# lesson h1 DOM verification against the pinned titles
for pair in "mp-56|FuncAnimation Fundamentals" "mp-57|Timing, Blitting and Saving" "mp-58|Animating Statistical Processes"; do
  slug="${pair%%|*}"; title="${pair#*|}"
  go "#/matplotlib/lesson/$slug"
  sleep 2
  agent-browser get text "h1" 2>/dev/null | grep -q "$title" \
    && echo "h1 verified: $slug -> $title" \
    || echo "H1 MISMATCH: $slug (expected '$title')"
done

# --- the frame inspector: run the mp-56 wave animDemo in the browser -----
go "#/matplotlib/lesson/mp-56"
sleep 3
echo "--- frame inspector: running the wave animDemo (first run boots the engine) ---"
agent-browser eval "
(() => {
  const btns = [...document.querySelectorAll('button')];
  const b = btns.find(x => /Run this animation/.test(x.textContent || ''));
  if (!b) return 'NO RUN BUTTON';
  b.click();
  return 'clicked';
})()" 2>/dev/null
# wait for the frame inspector (engine download + 12 frames)
for i in $(seq 1 45); do
  found=$(agent-browser eval "!!document.querySelector('[aria-label*=\"Frame selector\"]')" 2>/dev/null | tr -d '\n')
  [ "$found" = "true" ] && break
  sleep 2
done
echo "frame inspector appeared after ~$((i*2))s: $found"
sleep 2
agent-browser screenshot "$OUT/06-frameviewer-initial.png" >/dev/null 2>&1
echo "captured 06-frameviewer-initial"

# read the initial state: frame number and label
agent-browser eval "
(() => {
  const s = document.querySelector('[aria-label*=\"Frame selector\"]');
  const fig = document.querySelector('figure img');
  const lbl = [...document.querySelectorAll('figcaption span')].map(e => e.textContent).join(' | ');
  return JSON.stringify({slider: !!s, value: s && s.value, img: !!fig, label: lbl});
})()" 2>/dev/null | head -c 400; echo

# step forward 4 frames with the Next button
for k in 1 2 3 4; do
  agent-browser eval "document.querySelector('[aria-label=\"Next frame\"]').click(); 'next'" >/dev/null 2>&1
  sleep 0.6
done
agent-browser screenshot "$OUT/07-frameviewer-frame5.png" >/dev/null 2>&1
echo "captured 07-frameviewer-frame5"
agent-browser eval "
(() => {
  const s = document.querySelector('[aria-label*=\"Frame selector\"]');
  const lbl = [...document.querySelectorAll('figcaption span')].map(e => e.textContent).join(' | ');
  return JSON.stringify({value: s && s.value, label: lbl});
})()" 2>/dev/null | head -c 300; echo

# use the slider: jump to the last frame
agent-browser eval "
(() => {
  const s = document.querySelector('[aria-label*=\"Frame selector\"]');
  s.value = s.max;
  s.dispatchEvent(new Event('input', {bubbles: true}));
  s.dispatchEvent(new Event('change', {bubbles: true}));
  return 'slider->' + s.value;
})()" 2>/dev/null
sleep 1
agent-browser screenshot "$OUT/08-frameviewer-last.png" >/dev/null 2>&1
echo "captured 08-frameviewer-last"
agent-browser eval "
(() => {
  const lbl = [...document.querySelectorAll('figcaption span')].map(e => e.textContent).join(' | ');
  const next = document.querySelector('[aria-label=\"Next frame\"]');
  return JSON.stringify({label: lbl, nextDisabled: next && next.disabled});
})()" 2>/dev/null | head -c 300; echo

# keyboard stepping: focus the viewer and press ArrowLeft twice
agent-browser eval "
(() => {
  const box = document.querySelector('[aria-label*=\"frame inspector\" i], [aria-label*=\"Animation frame\" i]');
  if (!box) return 'NO VIEWER';
  box.focus();
  document.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowLeft', bubbles: true}));
  return 'focused+left';
})()" 2>/dev/null
sleep 0.8
agent-browser eval "
(() => {
  const s = document.querySelector('[aria-label*=\"Frame selector\"]');
  return 'after-left value=' + (s && s.value);
})()" 2>/dev/null

# rerun: old frames must be replaced, viewer restarts at frame 1
echo "--- rerun the animDemo: stale-frame check ---"
agent-browser eval "
(() => {
  const btns = [...document.querySelectorAll('button')];
  const b = btns.find(x => /Run again/.test(x.textContent || ''));
  if (!b) return 'NO RERUN BUTTON';
  b.click();
  return 'rerun clicked';
})()" 2>/dev/null
for i in $(seq 1 30); do
  found=$(agent-browser eval "!!document.querySelector('[aria-label*=\"Frame selector\"]')" 2>/dev/null | tr -d '\n')
  [ "$found" = "true" ] && break
  sleep 2
done
sleep 1
agent-browser eval "
(() => {
  const s = document.querySelector('[aria-label*=\"Frame selector\"]');
  return JSON.stringify({rerun_value: s && s.value, frames: s && s.max});
})()" 2>/dev/null | head -c 200; echo

# --- regression: earlier parts still live -------------------------------
snap 09-lesson-mp01-light  "#/matplotlib/lesson/mp-01" 3
snap 10-lesson-mp28-light  "#/matplotlib/lesson/mp-28" 3
snap 11-lesson-mp47-light  "#/matplotlib/lesson/mp-47" 3
snap 12-lesson-mp52-light  "#/matplotlib/lesson/mp-52" 3
snap 13-lab-light          "#/matplotlib/lab" 4

echo "--- page errors so far ---"
agent-browser errors 2>&1 | tail -4 || true

# --- dark theme ----------------------------------------------------------
go "#/matplotlib/lesson/mp-56"
sleep 3
agent-browser eval "document.documentElement.classList.add('dark'); 'dark'" >/dev/null 2>&1
sleep 1
agent-browser screenshot "$OUT/14-lesson-mp56-dark.png" >/dev/null 2>&1
echo "captured 14-lesson-mp56-dark"
go "#/matplotlib/lesson/mp-58"
sleep 3
agent-browser screenshot "$OUT/15-lesson-mp58-dark.png" >/dev/null 2>&1
echo "captured 15-lesson-mp58-dark"

# --- mobile --------------------------------------------------------------
agent-browser eval "document.documentElement.classList.remove('dark'); 'light'" >/dev/null 2>&1
go "#/matplotlib/lesson/mp-56"
sleep 2
agent-browser set viewport 390 844 >/dev/null 2>&1 || true
sleep 1
agent-browser screenshot "$OUT/16-lesson-mp56-mobile.png" >/dev/null 2>&1
echo "captured 16-lesson-mp56-mobile"
go "#/matplotlib/lesson/mp-58"
sleep 2
agent-browser screenshot "$OUT/17-lesson-mp58-mobile.png" >/dev/null 2>&1
echo "captured 17-lesson-mp58-mobile"

echo "--- final page errors ---"
agent-browser errors 2>&1 | tail -5 || true

ls "$OUT" | wc -l | xargs echo "captures in $OUT:"
kill $SRV >/dev/null 2>&1 || true
agent-browser close >/dev/null 2>&1 || true
echo "QA part A done"
