#!/usr/bin/env bash
# Round 27 QA part C — live engine runs: mp-62's BEFORE/AFTER plotDemos and
# mp-63's export tryIt, executing real matplotlib in the browser.
set -u
cd /home/z/my-project

OUT=scratch/mpl-qa-round27
LOG=$OUT/c-results.txt
: > "$LOG"

pkill -f "next dev" >/dev/null 2>&1 || true
pkill -f "standalone/server" >/dev/null 2>&1 || true
sleep 2

PORT=3127
NODE_ENV=production PORT=$PORT HOSTNAME=127.0.0.1 nohup bun .next/standalone/server.js >/tmp/mpl-qa27-server.log 2>&1 &
for i in $(seq 1 40); do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:$PORT/" 2>/dev/null || true)
  [ "$code" = "200" ] && break; sleep 1
done
echo "server: $code" | tee -a "$LOG"

agent-browser close >/dev/null 2>&1 || true
agent-browser open "http://127.0.0.1:$PORT/?fresh=27c#/matplotlib/lesson/mp-62" >/dev/null 2>&1
sleep 6

run_plot_demo () {
  agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('section,figure')].filter(s => (s.textContent || '').includes('$1'));
  const card = cards[cards.length - 1];
  if (!card) return 'NO CARD';
  const b = [...card.querySelectorAll('button')].find(x => /Run this figure/.test((x.textContent || '').trim()));
  if (!b) return 'NO RUN BUTTON';
  b.click();
  return 'clicked';
})()" 2>/dev/null | tee -a "$LOG"
}

wait_for_img () {
  for i in $(seq 1 100); do
    n=$(agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('section,figure')].filter(s => (s.textContent || '').includes('$1'));
  const card = cards[cards.length - 1];
  if (!card) return 0;
  return card.querySelectorAll('img').length;
})()" 2>/dev/null | tr -d '\n');
    [ "$n" -ge 1 ] 2>/dev/null && break
    sleep 3
  done
  echo "demo image ($1): $n img(s), ~$((i*3))s" | tee -a "$LOG"
}

echo "--- run the BEFORE figure demo ---" | tee -a "$LOG"
run_plot_demo "The BEFORE figure, rendered live"
wait_for_img "The BEFORE figure, rendered live"
agent-browser screenshot "$OUT/21-mp62-before-live.png" >/dev/null 2>&1

echo "--- run the AFTER figure demo ---" | tee -a "$LOG"
run_plot_demo "The AFTER figure, rendered live"
wait_for_img "The AFTER figure, rendered live"
agent-browser screenshot "$OUT/22-mp62-after-live.png" >/dev/null 2>&1

echo "--- run the dense-series demo (mp-62) ---" | tee -a "$LOG"
run_plot_demo "Dense series: opaque defaults vs tuned transparency"
wait_for_img "Dense series: opaque defaults vs tuned transparency"
agent-browser screenshot "$OUT/23-mp62-dense-live.png" >/dev/null 2>&1

echo "--- mp-63: the mixed vector/raster demo ---" | tee -a "$LOG"
agent-browser eval "location.hash = '#/matplotlib/lesson/mp-63'; 'nav'" >/dev/null 2>&1
sleep 4
run_plot_demo "One figure, deliberately mixed"
wait_for_img "One figure, deliberately mixed"
agent-browser screenshot "$OUT/24-mp63-mixed-live.png" >/dev/null 2>&1

echo "--- mp-63: the tryIt (export and inspect) ---" | tee -a "$LOG"
for i in $(seq 1 120); do
  out=$(agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('section,div')].filter(s => (s.textContent || '').includes('Export and inspect two formats yourself'));
  const card = cards[cards.length - 1];
  if (!card) return 'NO CARD';
  const b = [...card.querySelectorAll('button')].find(x => /^Run$/.test((x.textContent || '').trim()) || /Load engine & run/.test((x.textContent || '').trim()));
  if (!b) return 'NO RUN';
  b.click();
  return 'clicked';
})()" 2>/dev/null | tr -d '\n')
  [ "$out" = "clicked" ] && break
  sleep 3
done
echo "tryIt run: $out" | tee -a "$LOG"
for i in $(seq 1 120); do
  done=$(agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('section,div')].filter(s => (s.textContent || '').includes('Export and inspect two formats yourself'));
  const card = cards[cards.length - 1];
  if (!card) return 'no';
  return (card.textContent || '').includes('PNG: (960, 660)') ? 'yes' : 'no';
})()" 2>/dev/null | tr -d '\n')
  [ "$done" = "yes" ] && break
  sleep 3
done
echo "tryIt output ($1): $done (~$((i*3))s)" | tee -a "$LOG"
agent-browser screenshot "$OUT/25-mp63-tryit-live.png" >/dev/null 2>&1

echo "PART C DONE" | tee -a "$LOG"
