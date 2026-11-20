#!/bin/bash
# verify-motion-6.sh — measure the mobile sheet geometry (fixed-inside-
# backdrop-filtered-header suspicion) and re-capture.
set -u
cd /home/z/my-project
mkdir -p /tmp/motion-verify
rm -f /tmp/motion-verify/r6-*.png

setsid bash -c 'bun run dev' > /dev/null 2>&1 < /dev/null &
SERVER_PGID=$!
cleanup() { kill -TERM -- -$SERVER_PGID 2>/dev/null; sleep 1; kill -KILL -- -$SERVER_PGID 2>/dev/null; }
trap cleanup EXIT

for i in $(seq 1 120); do
  code=$(curl -s -o /dev/null -w "%{http_code}" -m 3 http://localhost:3000/ 2>/dev/null)
  [ "$code" = "200" ] && break; sleep 1
done
[ "${code:-}" = "200" ] || { echo "[FAIL]"; exit 1; }

AB="agent-browser"
$AB set viewport 390 844 >/dev/null
$AB open "http://localhost:3000/" >/dev/null
$AB wait --load networkidle >/dev/null
sleep 1
$AB eval "(() => {
  const b = document.querySelector('button[aria-label=\"Open menu\"]');
  if (b) b.click();
  return 'clicked';
})()"
sleep 0.8
$AB eval "(() => {
  const s = document.querySelector('.dv-sheet');
  if (!s) return JSON.stringify({ sheet: false });
  const r = s.getBoundingClientRect();
  const header = document.querySelector('header').getBoundingClientRect();
  return JSON.stringify({
    sheet: true,
    rect: { x: r.x, y: r.y, w: r.width, h: Math.round(r.height) },
    headerRect: { y: header.y, h: Math.round(header.height) },
    viewport: { w: window.innerWidth, h: window.innerHeight },
    childCount: s.querySelectorAll('button').length,
    cs: { position: getComputedStyle(s).position, top: getComputedStyle(s).top, bottom: getComputedStyle(s).bottom }
  });
})()"
$AB screenshot /tmp/motion-verify/r6-01-mobile-sheet.png >/dev/null
$AB screenshot --full /tmp/motion-verify/r6-02-mobile-full.png >/dev/null
echo "captured"
