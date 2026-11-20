#!/bin/bash
# verify-motion-4.sh — final round: signed-in dashboard (ring, reveals,
# gradient greeting), accordion open animation.
set -u
cd /home/z/my-project
mkdir -p /tmp/motion-verify
rm -f /tmp/motion-verify/r4-*.png

setsid bash -c 'bun run dev' > /dev/null 2>&1 < /dev/null &
SERVER_PGID=$!
cleanup() { kill -TERM -- -$SERVER_PGID 2>/dev/null; sleep 1; kill -KILL -- -$SERVER_PGID 2>/dev/null; }
trap cleanup EXIT

for i in $(seq 1 120); do
  code=$(curl -s -o /dev/null -w "%{http_code}" -m 3 http://localhost:3000/ 2>/dev/null)
  [ "$code" = "200" ] && { echo "[ok] server ready after ${i}s"; break; }
  sleep 1
done
[ "${code:-}" = "200" ] || { echo "[FAIL] server did not start"; exit 1; }

AB="agent-browser"
$AB set viewport 1440 900 >/dev/null
$AB open http://localhost:3000/ >/dev/null
$AB wait --load networkidle >/dev/null

echo "===== 1 · register a real account (same-origin fetch) ====="
$AB eval "(async () => {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'motion-test-$(date +%s)@dv.test',
      password: 'TestPass123!',
      name: 'Motion Tester'
    })
  });
  return 'register: ' + res.status;
})()"
sleep 1

echo "===== 2 · signed-in dashboard ====="
$AB open "http://localhost:3000/#/dashboard" >/dev/null
$AB wait --load networkidle >/dev/null
sleep 3
$AB eval "(() => {
  const ring = document.querySelector('.dv-ring-arc');
  const grad = document.querySelector('.dv-gradient-text');
  const page = document.querySelector('.dv-page');
  return JSON.stringify({
    greeting: grad ? grad.textContent : null,
    gradientClip: grad ? getComputedStyle(grad).backgroundClip : null,
    ringArc: !!ring, ringAnim: ring ? getComputedStyle(ring).animationName : null,
    pageAnim: page ? getComputedStyle(page).animationName : null,
    reveals: document.querySelectorAll('.dv-reveal').length,
    skeletons: document.querySelectorAll('.dv-skel').length,
    heading: document.querySelector('.t-display')?.textContent?.slice(0, 40)
  });
})()"
$AB screenshot /tmp/motion-verify/r4-01-dashboard.png >/dev/null
# scroll to fire the reveals
$AB scroll down 900 >/dev/null; sleep 0.6
$AB scroll down 900 >/dev/null; sleep 0.6
$AB scroll down 900 >/dev/null; sleep 0.6
$AB eval "(() => JSON.stringify({
  visibleReveals: document.querySelectorAll('.dv-reveal[data-visible=\"true\"]').length,
  total: document.querySelectorAll('.dv-reveal').length
}))()"
$AB screenshot /tmp/motion-verify/r4-02-dashboard-revealed.png >/dev/null

echo "===== 3 · accordion open animation (module 2) ====="
$AB open "http://localhost:3000/#/subject/python" >/dev/null
$AB wait --load networkidle >/dev/null
sleep 2
$AB eval "(() => {
  const triggers = document.querySelectorAll('[data-slot=\"accordion-trigger\"]');
  if (triggers[1]) { triggers[1].click(); return 'module-2-clicked'; }
  return 'no-triggers';
})()"
sleep 0.5
$AB eval "(() => {
  const c = document.querySelector('[data-slot=\"accordion-content\"][data-state=\"open\"][data-slot=\"accordion-content\"]:not([hidden]) > div, [data-slot=\"accordion-content\"][data-state=\"open\"] > div');
  const all = [...document.querySelectorAll('[data-slot=\"accordion-content\"]')];
  const open = all.filter(x => x.getAttribute('data-state') === 'open');
  const cs = open.length ? getComputedStyle(open[open.length - 1].firstElementChild) : null;
  return JSON.stringify({
    openCount: open.length,
    innerAnim: cs ? cs.animationName : null
  });
})()"
$AB screenshot /tmp/motion-verify/r4-03-accordion.png >/dev/null

echo "===== 4 · console ====="
$AB console 2>/dev/null | rg -i "error|mismatch|hydrat" | head -5 || echo "(console clean)"
$AB errors 2>/dev/null | head -5 || true
ls /tmp/motion-verify/r4-*.png
