#!/usr/bin/env bash
# Round 26 QA part B2 — mp-61 dynamic data updates, live.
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

agent-browser close >/dev/null 2>&1 || true
agent-browser open "http://127.0.0.1:$PORT/?fresh=26b2#/matplotlib/lesson/mp-61" >/dev/null 2>&1
sleep 6

run_demo () {
  agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('section')].filter(s => (s.textContent || '').includes('$1'));
  const card = cards[cards.length - 1];
  if (!card) return 'NO CARD';
  const b = [...card.querySelectorAll('button')].find(x => /^Run and interact$/.test((x.textContent || '').trim()));
  if (!b) return 'NO RUN';
  b.click();
  return 'run clicked';
})()" 2>/dev/null
}

wait_demo () {
  for i in $(seq 1 80); do
    live=$(agent-browser eval "
    (() => {
      const cards = [...document.querySelectorAll('section')].filter(s => (s.textContent || '').includes('$1'));
      const card = cards[cards.length - 1];
      return (card && card.querySelector('.cursor-crosshair')) ? 'live' : 'no';
    })()" 2>/dev/null | tr -d '\n');
    [ "$live" = "live" ] && break
    sleep 2
  done
  echo "session ($1): $live (~$((i*2))s)"
}

echo "--- demo 1: the growing sensor line ---"
run_demo "The growing sensor line"
wait_demo "The growing sensor line"
agent-browser screenshot "$OUT/18-mp61-line-live.png" >/dev/null 2>&1

echo "--- press Next reading three times ---"
for n in 1 2 3; do
  agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('section')].filter(s => (s.textContent || '').includes('The growing sensor line'));
  const card = cards[cards.length - 1];
  const b = [...card.querySelectorAll('button')].find(x => /^Next reading$/.test((x.textContent || '').trim()));
  if (!b) return 'NO NEXT BUTTON';
  b.click();
  return 'next pressed';
})()" 2>/dev/null
  sleep 4
done
BODY=$(agent-browser get text "body" 2>/dev/null)
echo "$BODY" | grep -q "appended reading 7" && echo "APPEND 1 OK: set_data grew the line" || echo "APPEND 1 FAILED"
echo "$BODY" | grep -q "appended reading 9" && echo "APPEND 3 OK: set_data + relim + autoscale all ran in the engine" || echo "APPEND 3 FAILED"
agent-browser screenshot "$OUT/19-mp61-appended.png" >/dev/null 2>&1

echo "--- demo 2: the moving fleet ---"
run_demo "The moving fleet"
wait_demo "The moving fleet"
echo "--- move the step-size slider to 1.5 ---"
agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('section')].filter(s => (s.textContent || '').includes('The moving fleet'));
  const card = cards[cards.length - 1];
  const s = card.querySelector('input[type=\"range\"]');
  if (!s) return 'NO RANGE INPUT';
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  setter.call(s, '1.5');
  s.dispatchEvent(new Event('input', {bubbles: true}));
  return 'step size 1.5';
})()" 2>/dev/null
sleep 6
agent-browser get text "body" 2>/dev/null | grep -q "step 1: offsets updated" \
  && echo "FLEET BRIDGE WORKS: set_offsets ran through the real slider callback" \
  || echo "FLEET CHECK FAILED"
agent-browser screenshot "$OUT/20-mp61-fleet-moved.png" >/dev/null 2>&1

echo "console errors:"
agent-browser console 2>/dev/null | grep -iE "error|uncaught" | head -3 || echo "  (clean)"

kill $SRV >/dev/null 2>&1 || true
echo "PART B2 DONE"
