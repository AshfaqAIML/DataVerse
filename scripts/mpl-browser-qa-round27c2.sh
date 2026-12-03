#!/usr/bin/env bash
# Round 27 QA part C2 — the mp-63 tryIt, found by its TASK text (the tryIt
# title is not rendered — Round 26's finding), run live in the engine.
set -u
cd /home/z/my-project

OUT=scratch/mpl-qa-round27
LOG=$OUT/c2-results.txt
: > "$LOG"

PORT=3127
code=000
for i in $(seq 1 30); do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:$PORT/" 2>/dev/null || true)
  [ "$code" = "200" ] && break; sleep 1
done
echo "server: $code" | tee -a "$LOG"

agent-browser close >/dev/null 2>/dev/null || true
agent-browser open "http://127.0.0.1:$PORT/?fresh=27c2#/matplotlib/lesson/mp-63" >/dev/null 2>&1
sleep 6

TASK="Run the starter, then make these changes"
CLICKED=no
for i in $(seq 1 40); do
  out=$(agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('div')].filter(d => {
    const t = d.textContent || '';
    return t.includes('$TASK') && d.querySelector('button');
  });
  const card = cards[cards.length - 1];
  if (!card) return 'NO CARD';
  const b = [...card.querySelectorAll('button')].find(x => /^Run$/.test((x.textContent || '').trim()) || /Load engine & run/.test((x.textContent || '').trim()));
  if (!b) return 'NO RUN';
  b.click();
  return 'clicked';
})()" 2>/dev/null | tr -d '\n')
  [ "$out" = "clicked" ] && { CLICKED=yes; break; }
  sleep 2
done
echo "tryIt run click: $CLICKED ($out)" | tee -a "$LOG"

for i in $(seq 1 150); do
  done=$(agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('div')].filter(d => {
    const t = d.textContent || '';
    return t.includes('$TASK');
  });
  const card = cards[cards.length - 1];
  if (!card) return 'no';
  return (card.textContent || '').includes('PNG: (960, 660)') ? 'yes' : 'no';
})()" 2>/dev/null | tr -d '\n')
  [ "$done" = "yes" ] && break
  sleep 3
done
echo "tryIt export output appeared: $done (~$((i*3))s)" | tee -a "$LOG"
agent-browser screenshot "$OUT/25-mp63-tryit-live.png" >/dev/null 2>&1
echo "captured 25" | tee -a "$LOG"

# --- mp-64 and mp-65 tryIts (dimensions + rc_context) ---------------------
agent-browser eval "location.hash = '#/matplotlib/lesson/mp-64'; 'nav'" >/dev/null 2>&1
sleep 4
TASK64="The starter draws a small figure with no explicit export"
CLICKED64=no
for i in $(seq 1 40); do
  out=$(agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('div')].filter(d => {
    const t = d.textContent || '';
    return t.includes('$TASK64') && d.querySelector('button');
  });
  const card = cards[cards.length - 1];
  if (!card) return 'NO CARD';
  const b = [...card.querySelectorAll('button')].find(x => /^Run$/.test((x.textContent || '').trim()) || /Load engine & run/.test((x.textContent || '').trim()));
  if (!b) return 'NO RUN';
  b.click();
  return 'clicked';
})()" 2>/dev/null | tr -d '\n')
  [ "$out" = "clicked" ] && { CLICKED64=yes; break; }
  sleep 2
done
echo "mp-64 tryIt run click: $CLICKED64" | tee -a "$LOG"
for i in $(seq 1 150); do
  done=$(agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('div')].filter(d => {
    return (d.textContent || '').includes('$TASK64');
  });
  const card = cards[cards.length - 1];
  if (!card) return 'no';
  return (card.textContent || '').includes('journal target hit: False') ? 'yes' : 'no';
})()" 2>/dev/null | tr -d '\n')
  [ "$done" = "yes" ] && break
  sleep 3
done
echo "mp-64 tryIt output (starter, target False as expected pre-edit): $done (~$((i*3))s)" | tee -a "$LOG"
agent-browser screenshot "$OUT/26-mp64-tryit-live.png" >/dev/null 2>&1
echo "captured 26" | tee -a "$LOG"

agent-browser eval "location.hash = '#/matplotlib/lesson/mp-65'; 'nav'" >/dev/null 2>&1
sleep 4
TASK65="Run the starter: it snapshots three rcParams"
CLICKED65=no
for i in $(seq 1 40); do
  out=$(agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('div')].filter(d => {
    const t = d.textContent || '';
    return t.includes('$TASK65') && d.querySelector('button');
  });
  const card = cards[cards.length - 1];
  if (!card) return 'NO CARD';
  const b = [...card.querySelectorAll('button')].find(x => /^Run$/.test((x.textContent || '').trim()) || /Load engine & run/.test((x.textContent || '').trim()));
  if (!b) return 'NO RUN';
  b.click();
  return 'clicked';
})()" 2>/dev/null | tr -d '\n')
  [ "$out" = "clicked" ] && { CLICKED65=yes; break; }
  sleep 2
done
echo "mp-65 tryIt run click: $CLICKED65" | tee -a "$LOG"
for i in $(seq 1 150); do
  done=$(agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('div')].filter(d => {
    return (d.textContent || '').includes('$TASK65');
  });
  const card = cards[cards.length - 1];
  if (!card) return 'no';
  const t = card.textContent || '';
  return t.includes('restored exactly: True') ? 'yes' : 'no';
})()" 2>/dev/null | tr -d '\n')
  [ "$done" = "yes" ] && break
  sleep 3
done
echo "mp-65 tryIt restoration proof in browser: $done (~$((i*3))s)" | tee -a "$LOG"
agent-browser screenshot "$OUT/27-mp65-tryit-live.png" >/dev/null 2>&1
echo "captured 27" | tee -a "$LOG"

echo "PART C2 DONE" | tee -a "$LOG"
