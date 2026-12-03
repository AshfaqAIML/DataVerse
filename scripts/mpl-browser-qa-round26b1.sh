#!/usr/bin/env bash
# Round 26 QA part B1 — mp-60 widget bridges, self-contained server.
set -u
cd /home/z/my-project

OUT=scratch/mpl-qa-round26
mkdir -p "$OUT"

# the container's dev-server supervisor must not compete for CPU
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
agent-browser open "http://127.0.0.1:$PORT/?fresh=26b1#/matplotlib/lesson/mp-60" >/dev/null 2>&1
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
  for i in $(seq 1 70); do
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

echo "--- demo 1: the frequency slider ---"
run_demo "The frequency slider"
wait_demo "The frequency slider"
agent-browser screenshot "$OUT/14-mp60-slider-live.png" >/dev/null 2>&1

echo "--- move the HTML slider to 4.5 ---"
agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('section')].filter(s => (s.textContent || '').includes('The frequency slider'));
  const card = cards[cards.length - 1];
  const s = card && card.querySelector('input[type=\"range\"]');
  if (!s) return 'NO RANGE INPUT';
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  setter.call(s, '4.5');
  s.dispatchEvent(new Event('input', {bubbles: true}));
  return 'slider moved to 4.5';
})()" 2>/dev/null
sleep 6
agent-browser get text "body" 2>/dev/null | grep -q "slider moved: 4.50 Hz" \
  && echo "SLIDER BRIDGE WORKS: set_val -> on_changed -> update printed" \
  || echo "SLIDER CHECK FAILED"
agent-browser screenshot "$OUT/15-mp60-slider-moved.png" >/dev/null 2>&1

echo "--- demo 2: the reset button ---"
run_demo "The reset button"
wait_demo "The reset button"
agent-browser screenshot "$OUT/16-mp60-reset-live.png" >/dev/null 2>&1

echo "--- flatten to 0.2, then press HTML Reset ---"
agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('section')].filter(s => (s.textContent || '').includes('The reset button'));
  const card = cards[cards.length - 1];
  const s = card.querySelector('input[type=\"range\"]');
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  setter.call(s, '0.2');
  s.dispatchEvent(new Event('input', {bubbles: true}));
  return 'amplitude flattened to 0.2';
})()" 2>/dev/null
sleep 6
agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('section')].filter(s => (s.textContent || '').includes('The reset button'));
  const card = cards[cards.length - 1];
  const b = [...card.querySelectorAll('button')].find(x => /^Reset$/.test((x.textContent || '').trim()));
  if (!b) return 'NO RESET BUTTON';
  b.click();
  return 'reset pressed';
})()" 2>/dev/null
sleep 6
BODY=$(agent-browser get text "body" 2>/dev/null)
echo "$BODY" | grep -q "amplitude -> 0.20" && echo "FLATTEN OK (slider at 0.2)" || echo "FLATTEN CHECK FAILED"
echo "$BODY" | grep -q "reset pressed" && echo "BUTTON BRIDGE WORKS: on_clicked fired" || echo "BUTTON CHECK FAILED"
echo "$BODY" | grep -q "amplitude -> 1.00" && echo "RESET RESTORED: callback re-ran at valinit" || echo "RESET STATE CHECK FAILED"
agent-browser screenshot "$OUT/17-mp60-reset-pressed.png" >/dev/null 2>&1

echo "console errors:"
agent-browser console 2>/dev/null | grep -iE "error|uncaught" | head -3 || echo "  (clean)"

kill $SRV >/dev/null 2>&1 || true
echo "PART B1 DONE"
