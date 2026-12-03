#!/usr/bin/env bash
# Round 26 QA part A2 — the picker interactDemo, done with a long enough
# wait for the second engine boot and precise figure targeting.
set -u
cd /home/z/my-project

OUT=scratch/mpl-qa-round26
mkdir -p "$OUT"

PORT=3126
curl -s -o /dev/null -w "server: %{http_code}\n" "http://127.0.0.1:$PORT/" || {
  NODE_ENV=production PORT=$PORT HOSTNAME=127.0.0.1 nohup bun .next/standalone/server.js >/tmp/mpl-qa26-server.log 2>&1 &
  for i in $(seq 1 30); do
    code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:$PORT/" 2>/dev/null || true)
    [ "$code" = "200" ] && break; sleep 1
  done
  echo "server started: $code"
}

agent-browser close >/dev/null 2>&1 || true
agent-browser open "http://127.0.0.1:$PORT/?fresh=26a2#/matplotlib/lesson/mp-59" >/dev/null 2>&1
sleep 5

echo "--- run the checkpoint picker (second interactDemo) ---"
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

# wait for THE picker's own session (the card contains a live figure)
for i in $(seq 1 90); do
  live=$(agent-browser eval "
  (() => {
    const cards = [...document.querySelectorAll('section')].filter(s => (s.textContent || '').includes('Pick the checkpoint'));
    const card = cards[cards.length - 1];
    if (!card) return 'no';
    return card.querySelector('.cursor-crosshair') ? 'live' : 'no';
  })()" 2>/dev/null | tr -d '\n');
  [ "$live" = "live" ] && break
  sleep 2
done
echo "picker session live: $live (after ~$((i*2))s)"
agent-browser screenshot "$OUT/09a-mp59-picker-live.png" >/dev/null 2>&1
echo "captured 09a-mp59-picker-live"

echo "--- click AT data point CP-7 (5.81, 6.73) -> normalized (0.5754, 0.3719) ---"
agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('section')].filter(s => (s.textContent || '').includes('Pick the checkpoint'));
  const card = cards[cards.length - 1];
  const el = card && card.querySelector('.cursor-crosshair');
  if (!el) return 'NO PICKER FIGURE';
  const r = el.getBoundingClientRect();
  el.dispatchEvent(new MouseEvent('click', {
    clientX: r.left + 0.5754 * r.width,
    clientY: r.top + 0.3719 * r.height,
    bubbles: true,
  }));
  return 'CP-7 click delivered';
})()" 2>/dev/null
sleep 4
agent-browser get text "body" 2>/dev/null | grep -q "picked CP-" \
  && echo "PICK FIRED: the pick_event callback printed the checkpoint row" \
  || echo "PICK CHECK FAILED"
agent-browser screenshot "$OUT/09-mp59-picked.png" >/dev/null 2>&1
echo "captured 09-mp59-picked"

echo "--- second click at CP-1 (1.23, 5.73) -> normalized (0.2203, 0.4487) ---"
agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('section')].filter(s => (s.textContent || '').includes('Pick the checkpoint'));
  const card = cards[cards.length - 1];
  const el = card && card.querySelector('.cursor-crosshair');
  const r = el.getBoundingClientRect();
  el.dispatchEvent(new MouseEvent('click', {
    clientX: r.left + 0.2203 * r.width,
    clientY: r.top + 0.4487 * r.height,
    bubbles: true,
  }));
  return 'CP-1 click delivered';
})()" 2>/dev/null
sleep 4
picked=$(agent-browser get text "body" 2>/dev/null | grep -o "picked CP-[0-9]*" | tr '\n' ' ')
echo "picks seen in log: ${picked:-none}"

echo "--- rerun resets state (no stale picks) ---"
agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('section')].filter(s => (s.textContent || '').includes('Pick the checkpoint'));
  const card = cards[cards.length - 1];
  const b = [...card.querySelectorAll('button')].find(x => /^Run again$/.test((x.textContent || '').trim()));
  if (!b) return 'NO RERUN';
  b.click();
  return 'rerun clicked';
})()" 2>/dev/null
sleep 6
after=$(agent-browser get text "body" 2>/dev/null | grep -c "picked CP-")
echo "pick lines after rerun (log cleared): $after"

echo "PART A2 DONE"
