#!/bin/bash
# verify-motion-8.sh — header AuthDialog (portal) geometry.
set -u
cd /home/z/my-project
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
$AB set viewport 1440 900 >/dev/null
$AB open "http://localhost:3000/" >/dev/null
$AB wait --load networkidle >/dev/null
sleep 1
$AB eval "(() => {
  const b = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Sign in');
  if (b) { b.click(); return 'signin-clicked'; }
  return 'not-found';
})()"
sleep 0.7
$AB eval "(() => {
  const d = document.querySelector('.dv-pop');
  const o = document.querySelector('.dv-fade');
  const r = d ? d.getBoundingClientRect() : null;
  const vh = window.innerHeight, vw = window.innerWidth;
  return JSON.stringify({
    dialog: !!d, w: r ? Math.round(r.width) : 0, h: r ? Math.round(r.height) : 0,
    centeredX: r ? Math.abs((r.x + r.width / 2) - vw / 2) < 40 : false,
    centeredY: r ? Math.abs((r.y + r.height / 2) - vh / 2) < 120 : false,
    overlay: !!o, inBody: d ? d.closest('header') === null : false
  });
})()"
$AB screenshot /tmp/motion-verify/r8-01-header-auth.png >/dev/null
$AB press Escape >/dev/null
$AB console 2>/dev/null | rg -i "error|mismatch" | head -4 || echo "(console clean)"
