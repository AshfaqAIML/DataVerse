#!/bin/bash
# verify-motion-2.sh — focused re-verification: hydration, nav dropdown,
# assessments content, AuthDialog animation, mobile sheet, search palette.
set -u
cd /home/z/my-project
mkdir -p /tmp/motion-verify
rm -f /tmp/motion-verify/r2-*.png

setsid bash -c 'bun run dev' > /dev/null 2>&1 < /dev/null &
SERVER_PGID=$!
cleanup() {
  kill -TERM -- -$SERVER_PGID 2>/dev/null
  sleep 1
  kill -KILL -- -$SERVER_PGID 2>/dev/null
}
trap cleanup EXIT

for i in $(seq 1 120); do
  code=$(curl -s -o /dev/null -w "%{http_code}" -m 3 http://localhost:3000/ 2>/dev/null)
  [ "$code" = "200" ] && { echo "[ok] server ready after ${i}s"; break; }
  sleep 1
done
[ "${code:-}" = "200" ] || { echo "[FAIL] server did not start"; tail -20 dev.log; exit 1; }

AB="agent-browser"
$AB open http://localhost:3000/ >/dev/null
$AB wait --load networkidle >/dev/null
$AB set viewport 1440 900 >/dev/null
$AB console --clear >/dev/null 2>&1
$AB reload >/dev/null
$AB wait --load networkidle >/dev/null
sleep 1

echo "===== 1 · hydration / console after fix ====="
$AB console 2>/dev/null | rg -i "error|hydrat|mismatch|warn" | head -8 || echo "(clean — no errors or hydration warnings)"
$AB eval "(() => JSON.stringify({
  reveals: document.querySelectorAll('.dv-reveal').length,
  ssrVisibleAttr: document.querySelector('.dv-reveal')?.getAttribute('data-visible')
}))()"

echo "===== 2 · nav dropdown (hover) ====="
$AB snapshot -i 2>/dev/null | rg -i "learning schools|resources" | head -3
SCHOOLS_REF=$($AB snapshot -i --json 2>/dev/null | python3 -c "
import json,sys
try:
    data = json.load(sys.stdin)
    items = data if isinstance(data, list) else data.get('elements', data.get('snapshot', []))
    for el in items:
        name = str(el.get('name', el.get('text', '')))
        if 'Learning Schools' in name:
            print(el.get('ref', el.get('ref', '')))
            break
except Exception as e:
    print('', end='')
")
echo "schools ref: $SCHOOLS_REF"
if [ -n "$SCHOOLS_REF" ]; then $AB hover "$SCHOOLS_REF" >/dev/null; fi
sleep 0.6
$AB eval "(() => {
  const m = document.querySelector('.dv-menu');
  const cs = m ? getComputedStyle(m) : null;
  return JSON.stringify({ menuOpen: !!m, animation: cs ? cs.animationName : null,
    items: m ? m.querySelectorAll('button').length : 0 });
})()"
$AB screenshot /tmp/motion-verify/r2-01-dropdown.png >/dev/null

echo "===== 3 · assessments — wait for real content ====="
$AB open "http://localhost:3000/#/assessments" >/dev/null
for i in $(seq 1 20); do
  N=$($AB eval "document.querySelectorAll('.dv-card-topline').length" 2>/dev/null | tr -d '"')
  [ "${N:-0}" -gt 0 ] 2>/dev/null && break
  sleep 1
done
$AB eval "(() => JSON.stringify({
  toplineCards: document.querySelectorAll('.dv-card-topline').length,
  visibleReveals: document.querySelectorAll('.dv-reveal[data-visible=\"true\"]').length,
  skels: document.querySelectorAll('.dv-skel').length,
  h1: document.querySelector('h1')?.textContent
}))()"
$AB screenshot /tmp/motion-verify/r2-02-assessments.png >/dev/null

echo "===== 4 · dashboard AuthDialog (dv-pop) ====="
$AB open "http://localhost:3000/#/dashboard" >/dev/null
$AB wait --load networkidle >/dev/null
sleep 2
$AB find text "Sign in / create account" click >/dev/null 2>&1
sleep 0.6
$AB eval "(() => {
  const p = document.querySelector('.dv-pop');
  const f = document.querySelector('.dv-fade');
  return JSON.stringify({
    dialogPanel: !!p, panelAnim: p ? getComputedStyle(p).animationName : null,
    overlay: !!f, overlayAnim: f ? getComputedStyle(f).animationName : null,
    heading: document.querySelector('[role=\"dialog\"] h2')?.textContent
  });
})()"
$AB screenshot /tmp/motion-verify/r2-03-authdialog.png >/dev/null
$AB press Escape >/dev/null

echo "===== 5 · search palette (CommandDialog timing) ====="
$AB open "http://localhost:3000/" >/dev/null
$AB wait --load networkidle >/dev/null
$AB eval "document.dispatchEvent(new KeyboardEvent('keydown', {key: 'k', metaKey: true, bubbles: true}))" >/dev/null
sleep 0.8
$AB eval "(() => {
  const c = document.querySelector('[cmdk-root], [data-slot=\"command-dialog\"]');
  return JSON.stringify({ paletteOpen: !!c, snippet: document.body.innerText.slice(0, 80) });
})()"

echo "===== 6 · mobile sheet ====="
$AB set viewport 390 844 >/dev/null
$AB open "http://localhost:3000/" >/dev/null
$AB wait --load networkidle >/dev/null
sleep 1
$AB find role button click --name "Open menu" >/dev/null 2>&1
sleep 0.7
$AB eval "(() => {
  const s = document.querySelector('.dv-sheet');
  return JSON.stringify({ sheetOpen: !!s, animation: s ? getComputedStyle(s).animationName : null });
})()"
$AB screenshot /tmp/motion-verify/r2-04-mobile.png >/dev/null
$AB find text "Programmes" click >/dev/null 2>&1
sleep 0.5
$AB eval "(() => JSON.stringify({ expandPanels: document.querySelectorAll('.dv-expand').length }))()"

echo "===== 7 · page errors ====="
$AB errors 2>/dev/null | head -8 || true
echo "===== screenshots ====="
ls /tmp/motion-verify/r2-*.png
