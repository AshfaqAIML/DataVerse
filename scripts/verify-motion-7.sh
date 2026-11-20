#!/bin/bash
# verify-motion-7.sh — final: portal fixes (mobile sheet height, search
# palette, header AuthDialog) + full-page mobile capture.
set -u
cd /home/z/my-project
mkdir -p /tmp/motion-verify
rm -f /tmp/motion-verify/r7-*.png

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

echo "===== 1 · mobile sheet height (should be ~780px on 844 viewport) ====="
$AB set viewport 390 844 >/dev/null
$AB open "http://localhost:3000/" >/dev/null
$AB wait --load networkidle >/dev/null
sleep 1
$AB eval "(() => {
  const b = document.querySelector('button[aria-label=\"Open menu\"]');
  if (b) b.click();
  return 'opened';
})()"
sleep 0.8
$AB eval "(() => {
  const s = document.querySelector('.dv-sheet');
  const r = s ? s.getBoundingClientRect() : null;
  return JSON.stringify({ sheet: !!s, w: r ? Math.round(r.width) : 0, h: r ? Math.round(r.height) : 0,
    inBody: s ? document.body.contains(s) && s.closest('header') === null : false,
    navItems: s ? s.querySelectorAll('button').length : 0 });
})()"
$AB screenshot /tmp/motion-verify/r7-01-mobile-fixed.png >/dev/null
$AB eval "(() => {
  const btns = [...document.querySelectorAll('.dv-sheet button')];
  const p = btns.find(b => b.textContent.includes('Programmes'));
  if (p) p.click();
  return 'programmes-opened';
})()"
sleep 0.5
$AB eval "(() => JSON.stringify({ expandPanels: document.querySelectorAll('.dv-expand').length }))()"
$AB screenshot /tmp/motion-verify/r7-02-mobile-expanded.png >/dev/null
$AB eval "(() => {
  const x = document.querySelector('button[aria-label=\"Close menu\"]');
  if (x) x.click();
  return 'closed';
})()"
sleep 0.5

echo "===== 2 · search palette geometry (desktop) ====="
$AB set viewport 1440 900 >/dev/null
$AB open "http://localhost:3000/" >/dev/null
$AB wait --load networkidle >/dev/null
$AB eval "window.dispatchEvent(new KeyboardEvent('keydown', {key: 'k', metaKey: true}))" >/dev/null
sleep 0.8
$AB eval "(() => {
  const d = document.querySelector('[aria-label=\"Search the academy\"]');
  const r = d ? d.getBoundingClientRect() : null;
  const input = d ? d.querySelector('input') : null;
  return JSON.stringify({ palette: !!d, w: r ? Math.round(r.width) : 0, h: r ? Math.round(r.height) : 0,
    inputFocused: input === document.activeElement,
    inBody: d ? d.closest('header') === null : false });
})()"
$AB screenshot /tmp/motion-verify/r7-03-palette.png >/dev/null
$AB press Escape >/dev/null; sleep 0.3

echo "===== 3 · AuthDialog from the header account control ====="
$AB eval "(() => {
  const b = document.querySelector('button[aria-label*=\"ccount\"], button[aria-label*=\"ign in\"]');
  if (b) { b.click(); return 'account-clicked'; }
  return 'not-found';
})()"
sleep 0.6
$AB eval "(() => {
  const d = document.querySelector('.dv-pop');
  const r = d ? d.getBoundingClientRect() : null;
  return JSON.stringify({ dialog: !!d, w: r ? Math.round(r.width) : 0, h: r ? Math.round(r.height) : 0,
    inBody: d ? d.closest('header') === null : false });
})()"
$AB screenshot /tmp/motion-verify/r7-04-header-auth.png >/dev/null
$AB press Escape >/dev/null

echo "===== 4 · console ====="
$AB console 2>/dev/null | rg -i "error|mismatch|hydrat" | head -5 || echo "(console clean)"
$AB errors 2>/dev/null | head -5 || true
ls /tmp/motion-verify/r7-*.png
