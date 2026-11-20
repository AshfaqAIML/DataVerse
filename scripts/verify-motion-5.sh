#!/bin/bash
# verify-motion-5.sh — signed-in dashboard with real seeded data (student,
# mid-course): greeting gradient, ring draw, skill meters, reveals, toasts.
set -u
cd /home/z/my-project
mkdir -p /tmp/motion-verify
rm -f /tmp/motion-verify/r5-*.png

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

echo "===== 1 · sign in as the seeded mid-course student ====="
$AB eval "(async () => {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'student@dataverse.academy', password: 'Student123!' })
  });
  return 'login: ' + res.status;
})()"
sleep 1

echo "===== 2 · dashboard with real data ====="
$AB open "http://localhost:3000/#/dashboard" >/dev/null
$AB wait --load networkidle >/dev/null
sleep 3.5
$AB eval "(() => {
  const ring = document.querySelector('.dv-ring-arc');
  const grad = document.querySelector('.dv-gradient-text');
  const meters = document.querySelectorAll('.dv-meter');
  const prog = document.querySelectorAll('[data-slot=\"progress-indicator\"]');
  return JSON.stringify({
    greetingName: grad ? grad.textContent : null,
    gradientClip: grad ? getComputedStyle(grad).backgroundClip : null,
    ringArc: !!ring, ringAnim: ring ? getComputedStyle(ring).animationName : null,
    ringLabel: ring ? ring.parentElement.getAttribute('aria-label') : null,
    skillMeters: meters.length,
    progressBars: prog.length,
    progAnim: prog.length ? getComputedStyle(prog[0]).animationName : null,
    reveals: document.querySelectorAll('.dv-reveal').length,
    skeletons: document.querySelectorAll('.dv-skel').length,
    heading: document.querySelector('.t-display')?.textContent?.slice(0, 44)
  });
})()"
$AB screenshot /tmp/motion-verify/r5-01-dashboard.png >/dev/null
$AB scroll down 800 >/dev/null; sleep 0.6
$AB scroll down 800 >/dev/null; sleep 0.6
$AB scroll down 800 >/dev/null; sleep 0.6
$AB eval "(() => JSON.stringify({
  visibleReveals: document.querySelectorAll('.dv-reveal[data-visible=\"true\"]').length,
  total: document.querySelectorAll('.dv-reveal').length
}))()"
$AB screenshot /tmp/motion-verify/r5-02-dashboard-revealed.png >/dev/null

echo "===== 3 · dark theme check (Observatory) ====="
$AB eval "(() => {
  const t = document.querySelector('button[aria-label=\"Toggle dark mode\"]');
  if (t) t.click();
  return t ? 'toggled' : 'not-found';
})()"
sleep 0.8
$AB eval "(() => JSON.stringify({
  dark: document.documentElement.classList.contains('dark'),
  gradientTextStill: !!document.querySelector('.dv-gradient-text')
}))()"
$AB screenshot /tmp/motion-verify/r5-03-dark.png >/dev/null
$AB eval "(() => { const t = document.querySelector('button[aria-label=\"Toggle dark mode\"]'); if (t) t.click(); return 'back-to-light'; })()" >/dev/null

echo "===== 4 · tutor view (authed, real conversations) ====="
$AB open "http://localhost:3000/#/tutor" >/dev/null
$AB wait --load networkidle >/dev/null
sleep 2.5
$AB eval "(() => JSON.stringify({
  adaHeader: document.body.innerText.includes('Ada'),
  suggestions: [...document.querySelectorAll('button')].filter(b => b.className.includes('dv-card-hover')).length,
  skeletons: document.querySelectorAll('.dv-skel').length
}))()"

echo "===== 5 · console ====="
$AB console 2>/dev/null | rg -i "error|mismatch|hydrat" | head -5 || echo "(console clean)"
$AB errors 2>/dev/null | head -5 || true
ls /tmp/motion-verify/r5-*.png
