#!/bin/bash
# verify-motion-3.sh — eval-driven verification round: dropdown, AuthDialog,
# search palette, tabs + accordion on the subject page, mobile groups.
set -u
cd /home/z/my-project
mkdir -p /tmp/motion-verify
rm -f /tmp/motion-verify/r3-*.png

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
$AB open http://localhost:3000/ >/dev/null
$AB wait --load networkidle >/dev/null
$AB set viewport 1440 900 >/dev/null

echo "===== 1 · nav dropdown via eval click ====="
$AB eval "(() => {
  const btn = [...document.querySelectorAll('nav button')].find(b => b.textContent.includes('Learning Schools'));
  if (btn) btn.click();
  return btn ? 'clicked' : 'not-found';
})()"
sleep 0.6
$AB eval "(() => {
  const m = document.querySelector('.dv-menu');
  const cs = m ? getComputedStyle(m) : null;
  return JSON.stringify({ menuOpen: !!m, animation: cs ? cs.animationName : null,
    schoolItems: m ? m.querySelectorAll('button').length : 0 });
})()"
$AB screenshot /tmp/motion-verify/r3-01-dropdown.png >/dev/null
$AB press Escape >/dev/null; sleep 0.3

echo "===== 2 · search palette via window keydown ====="
$AB eval "window.dispatchEvent(new KeyboardEvent('keydown', {key: 'k', metaKey: true}))" >/dev/null
sleep 0.8
$AB eval "(() => {
  const input = document.querySelector('input[placeholder*=\"earch\"], input[type=\"text\"]');
  const overlay = [...document.querySelectorAll('div')].find(d => d.className && String(d.className).includes('fixed inset-0'));
  return JSON.stringify({ paletteInput: !!input, overlayFound: !!overlay,
    bodyHasSearch: document.body.innerText.includes('Search') });
})()"
$AB screenshot /tmp/motion-verify/r3-02-palette.png >/dev/null
$AB press Escape >/dev/null; sleep 0.3

echo "===== 3 · AuthDialog via eval click ====="
$AB open "http://localhost:3000/#/dashboard" >/dev/null
$AB wait --load networkidle >/dev/null
sleep 2
$AB eval "(() => {
  const btn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('Sign in / create account'));
  if (btn) btn.click();
  return btn ? 'clicked' : 'not-found';
})()"
sleep 0.6
$AB eval "(() => {
  const p = document.querySelector('.dv-pop');
  const f = document.querySelector('.dv-fade');
  return JSON.stringify({
    dialogPanel: !!p, panelAnim: p ? getComputedStyle(p).animationName : null,
    overlayAnim: f ? getComputedStyle(f).animationName : null,
    heading: document.querySelector('[role=\"dialog\"] h2')?.textContent
  });
})()"
$AB screenshot /tmp/motion-verify/r3-03-authdialog.png >/dev/null
$AB press Escape >/dev/null; sleep 0.3

echo "===== 4 · subject page — tabs + accordion ====="
$AB open "http://localhost:3000/#/subject/python" >/dev/null
$AB wait --load networkidle >/dev/null
sleep 2
$AB eval "(() => JSON.stringify({
  tabTriggers: document.querySelectorAll('[data-slot=\"tabs-trigger\"]').length,
  accordionItems: document.querySelectorAll('[data-slot=\"accordion-item\"]').length,
  h1: document.querySelector('h1')?.textContent?.slice(0, 40)
}))()"
# click the 2nd tab if present
$AB eval "(() => {
  const t = document.querySelectorAll('[data-slot=\"tabs-trigger\"]');
  if (t[1]) { t[1].click(); return 'tab-2-clicked'; }
  return 'no-tabs';
})()"
sleep 0.5
$AB eval "(() => {
  const active = document.querySelector('[data-slot=\"tabs-content\"][data-state=\"active\"]');
  const cs = active ? getComputedStyle(active) : null;
  return JSON.stringify({ activeContent: !!active, tabAnim: cs ? cs.animationName : null });
})()"
# open the first accordion item
$AB eval "(() => {
  const t = document.querySelector('[data-slot=\"accordion-trigger\"]');
  if (t) { t.click(); return 'accordion-clicked'; }
  return 'no-accordion';
})()"
sleep 0.6
$AB eval "(() => {
  const c = document.querySelector('[data-slot=\"accordion-content\"][data-state=\"open\"] > div');
  const cs = c ? getComputedStyle(c) : null;
  return JSON.stringify({ openContent: !!c, innerAnim: cs ? cs.animationName : null });
})()"
$AB screenshot /tmp/motion-verify/r3-04-subject.png >/dev/null

echo "===== 5 · mobile — sheet + programmes group ====="
$AB set viewport 390 844 >/dev/null
$AB open "http://localhost:3000/" >/dev/null
$AB wait --load networkidle >/dev/null
sleep 1
$AB eval "(() => {
  const b = document.querySelector('button[aria-label=\"Open menu\"]');
  if (b) b.click();
  return b ? 'menu-clicked' : 'not-found';
})()"
sleep 0.7
$AB eval "(() => {
  const s = document.querySelector('.dv-sheet');
  return JSON.stringify({ sheetOpen: !!s, animation: s ? getComputedStyle(s).animationName : null });
})()"
$AB eval "(() => {
  const btns = [...document.querySelectorAll('.dv-sheet button')];
  const p = btns.find(b => b.textContent.includes('Programmes'));
  if (p) { p.click(); return 'programmes-clicked'; }
  return 'not-found';
})()"
sleep 0.5
$AB eval "(() => JSON.stringify({ expandPanels: document.querySelectorAll('.dv-expand').length }))()"
$AB screenshot /tmp/motion-verify/r3-05-mobile.png >/dev/null

echo "===== 6 · final console check ====="
$AB console 2>/dev/null | rg -i "error|mismatch|hydrat" | head -6 || echo "(console clean)"
$AB errors 2>/dev/null | head -5 || true
ls /tmp/motion-verify/r3-*.png
