#!/usr/bin/env bash
# Round 26 QA part B — the widget bridges live: the mp-60 frequency slider
# (set_val through the HTML range), the reset button (press+release pair),
# and the mp-61 dynamic updates (Next reading button, moving fleet slider).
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
agent-browser open "http://127.0.0.1:$PORT/?fresh=26b#/matplotlib/lesson/mp-60" >/dev/null 2>&1
sleep 5

run_demo () {  # $1 = unique text of the interactDemo card
  agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('section')].filter(s => (s.textContent || '').includes('$1'));
  const card = cards[cards.length - 1];
  if (!card) return 'NO CARD';
  const b = [...card.querySelectorAll('button')].find(x => /^Run and intersect$|^Run and interact$/.test((x.textContent || '').trim()));
  if (!b) return 'NO RUN';
  b.click();
  return 'run clicked';
})()" 2>/dev/null
}

wait_demo () {  # $1 = unique card text
  for i in $(seq 1 75); do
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

# --- mp-60 demo 1: the frequency slider ----------------------------------
echo "--- mp-60: run the frequency slider demo ---"
run_demo "The frequency slider"
wait_demo "The frequency slider"
agent-browser screenshot "$OUT/14-mp60-slider-live.png" >/dev/null 2>&1
echo "captured 14-mp60-slider-live"

echo "--- move the HTML slider -> real set_val -> on_changed ---"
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
sleep 5
agent-browser get text "body" 2>/dev/null | grep -q "slider moved: 4.50 Hz" \
  && echo "SLIDER BRIDGE WORKS: set_val fired on_changed, the update callback printed" \
  || echo "SLIDER CHECK FAILED"
agent-browser screenshot "$OUT/15-mp60-slider-moved.png" >/dev/null 2>&1
echo "captured 15-mp60-slider-moved"

# --- mp-60 demo 2: the reset button --------------------------------------
echo "--- mp-60: run the reset button demo ---"
run_demo "The reset button"
wait_demo "The reset button"
agent-browser screenshot "$OUT/16-mp60-reset-live.png" >/dev/null 2>&1
echo "captured 16-mp60-reset-live"

echo "--- flatten with the slider, then press the HTML Reset button ---"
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
sleep 5
agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('section')].filter(s => (s.textContent || '').includes('The reset button'));
  const card = cards[cards.length - 1];
  const b = [...card.querySelectorAll('button')].find(x => /^Reset$/.test((x.textContent || '').trim()));
  if (!b) return 'NO RESET BUTTON';
  b.click();
  return 'reset pressed';
})()" 2>/dev/null
sleep 5
BODY=$(agent-browser get text "body" 2>/dev/null)
echo "$BODY" | grep -q "reset pressed" && echo "BUTTON BRIDGE WORKS: press+release fired on_clicked" || echo "BUTTON CHECK FAILED"
echo "$BODY" | grep -q "amplitude -> 1.00" && echo "RESET RESTORED: the slider callback re-ran at valinit" || echo "RESET STATE CHECK FAILED"
agent-browser screenshot "$OUT/17-mp60-reset-pressed.png" >/dev/null 2>&1
echo "captured 17-mp60-reset-pressed"

# --- mp-61: the growing sensor line ---------------------------------------
agent-browser close >/dev/null 2>&1 || true
agent-browser open "http://127.0.0.1:$PORT/?fresh=26b2#/matplotlib/lesson/mp-61" >/dev/null 2>&1
sleep 5
echo "--- mp-61: run the growing sensor line ---"
run_demo "The growing sensor line"
wait_demo "The growing sensor line"
agent-browser screenshot "$OUT/18-mp61-line-live.png" >/dev/null 2>&1
echo "captured 18-mp61-line-live"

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
echo "$BODY" | grep -q "appended reading 7" && echo "APPEND 1 OK" || echo "APPEND 1 FAILED"
echo "$BODY" | grep -q "appended reading 9" && echo "APPEND 3 OK (set_data + relim + autoscale all ran in the engine)" || echo "APPEND 3 FAILED"
agent-browser screenshot "$OUT/19-mp61-appended.png" >/dev/null 2>&1
echo "captured 19-mp61-appended"

# --- mp-61: the moving fleet (set_offsets) --------------------------------
echo "--- mp-61: run the moving fleet ---"
run_demo "The moving fleet"
wait_demo "The moving fleet"
echo "--- move the step-size slider -> one on_changed step ---"
agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('section')].filter(s => (s.textContent || '').includes('The moving fleet'));
  const card = cards[cards.length - 1];
  const s = card.querySelector('input[type=\"range\"]');
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  setter.call(s, '1.5');
  s.dispatchEvent(new Event('input', {bubbles: true}));
  return 'step size 1.5';
})()" 2>/dev/null
sleep 5
agent-browser get text "body" 2>/dev/null | grep -q "step 1: offsets updated" \
  && echo "FLEET BRIDGE WORKS: set_offsets ran through the real slider callback" \
  || echo "FLEET CHECK FAILED"
agent-browser screenshot "$OUT/20-mp61-fleet-moved.png" >/dev/null 2>&1
echo "captured 20-mp61-fleet-moved"

# --- the tryIts: run one and see the interactive session ------------------
echo "--- mp-60 tryIt: run and verify the session appears ---"
agent-browser close >/dev/null 2>&1 || true
agent-browser open "http://127.0.0.1:$PORT/?fresh=26b3#/matplotlib/lesson/mp-60" >/dev/null 2>&1
sleep 5
agent-browser eval "
(() => {
  const cards = [...document.querySelectorAll('section, div')].filter(s => (s.textContent || '').includes('Your own slider and button'));
  const card = cards[cards.length - 1];
  const b = [...(card || document).querySelectorAll('button')].find(x => /^Run$|^Load engine & run$/.test((x.textContent || '').trim()));
  if (!b) return 'NO RUN';
  b.click();
  return 'tryIt run clicked';
})()" 2>/dev/null
for i in $(seq 1 75); do
  live=$(agent-browser eval "
  (() => {
    const cards = [...document.querySelectorAll('section, div')].filter(s => (s.textContent || '').includes('Your own slider and button'));
    const card = cards[cards.length - 1];
    return (card && card.querySelector('.cursor-crosshair, input[type=\"range\"]')) ? 'live' : 'no';
  })()" 2>/dev/null | tr -d '\n');
  [ "$live" = "live" ] && break
  sleep 2
done
echo "tryIt session live: $live (~$((i*2))s)"
agent-browser screenshot "$OUT/21-mp60-tryit-live.png" >/dev/null 2>&1
echo "captured 21-mp60-tryit-live"

echo "PART B DONE"
