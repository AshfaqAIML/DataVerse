#!/bin/bash
# verify-motion.sh — end-to-end verification of the visual-experience layer.
# Starts the dev server and drives agent-browser through the golden paths,
# all inside ONE tool call (the sandbox reaps processes between calls).
set -u
cd /home/z/my-project
mkdir -p /tmp/motion-verify
rm -f /tmp/motion-verify/*.png

# ---------------------------------------------------------------- server up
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
report() { echo ""; echo "===== $1 ====="; }

# ---------------------------------------------------------------- 1 · home
report "HOME — hero, gradient text, reveals, aurora"
$AB open http://localhost:3000/ >/dev/null
$AB wait --load networkidle >/dev/null
$AB set viewport 1440 900 >/dev/null
echo "title: $($AB get title)"
$AB eval "(() => {
  const g = document.querySelector('.dv-gradient-text');
  const cs = g ? getComputedStyle(g) : null;
  const hero = document.querySelector('.dv-aurora');
  const heroCs = hero ? getComputedStyle(hero, '::before') : null;
  const reveals = document.querySelectorAll('.dv-reveal').length;
  return JSON.stringify({
    gradientFound: !!g,
    gradientColor: cs ? cs.color : null,
    clip: cs ? cs.webkitBackgroundClip || cs.backgroundClip : null,
    auroraFound: !!hero,
    auroraAnimating: heroCs ? heroCs.animationName : null,
    revealCount: reveals,
    h1: document.querySelector('.t-hero')?.textContent?.slice(0, 60)
  });
})()"
$AB screenshot /tmp/motion-verify/01-home-hero.png >/dev/null

# scroll to trigger reveals
$AB scroll down 1400 >/dev/null; sleep 0.7
$AB scroll down 1400 >/dev/null; sleep 0.7
$AB eval "(() => {
  const r = document.querySelectorAll('.dv-reveal');
  const vis = document.querySelectorAll('.dv-reveal[data-visible=\"true\"]').length;
  return JSON.stringify({ total: r.length, visible: vis });
})()"
$AB screenshot /tmp/motion-verify/02-home-revealed.png >/dev/null

# ------------------------------------------------------- 2 · nav dropdown
report "NAV DROPDOWN — dv-menu enter animation"
$AB find text "Learning Schools" hover >/dev/null 2>&1 || $AB eval "document.querySelectorAll('nav button')[4]?.dispatchEvent(new MouseEvent('mouseenter',{bubbles:true}))" >/dev/null
sleep 0.5
$AB eval "(() => {
  const m = document.querySelector('.dv-menu');
  const cs = m ? getComputedStyle(m) : null;
  return JSON.stringify({ menuOpen: !!m, animation: cs ? cs.animationName : null });
})()"

# ------------------------------------------------- 3 · page transition labs
report "PAGE TRANSITION → #/labs"
$AB find text "Resources" click >/dev/null 2>&1
sleep 0.4
$AB find text "Learning Laboratories" click >/dev/null 2>&1
sleep 1.2
$AB eval "(() => {
  const p = document.querySelector('.dv-page');
  const cards = document.querySelectorAll('.dv-card-topline').length;
  const visible = document.querySelectorAll('.dv-reveal[data-visible=\"true\"]').length;
  return JSON.stringify({
    pageWrapper: !!p, pageAnim: p ? getComputedStyle(p).animationName : null,
    labCards: cards, visibleReveals: visible,
    h1: document.querySelector('h1')?.textContent
  });
})()"
$AB screenshot /tmp/motion-verify/03-labs.png >/dev/null

# ------------------------------------------------------------- 4 · lab work
report "LAB WORKSPACE — #/lab/python still functional"
$AB open "http://localhost:3000/#/lab/python" >/dev/null
sleep 4
$AB eval "(() => {
  const btns = [...document.querySelectorAll('button')].map(b => b.textContent?.trim());
  const hasRun = btns.some(t => t && /run/i.test(t));
  return JSON.stringify({
    h1: document.querySelector('h1')?.textContent?.slice(0, 50),
    runButton: hasRun,
    bodySnippet: document.body.innerText.slice(0, 120).replace(/\n/g, ' | ')
  });
})()"
$AB screenshot /tmp/motion-verify/04-lab-python.png >/dev/null

# -------------------------------------------------------- 5 · assessments
report "ASSESSMENTS — cards, skeletons, reveals"
$AB open "http://localhost:3000/#/assessments" >/dev/null
$AB wait --load networkidle >/dev/null
sleep 1.5
$AB eval "(() => JSON.stringify({
  h1: document.querySelector('h1')?.textContent,
  toplineCards: document.querySelectorAll('.dv-card-topline').length,
  visibleReveals: document.querySelectorAll('.dv-reveal[data-visible=\"true\"]').length,
  skels: document.querySelectorAll('.dv-skel').length
}))()"
$AB screenshot /tmp/motion-verify/05-assessments.png >/dev/null

# ---------------------------------------------------------- 6 · dashboard
report "DASHBOARD — signed-out state + dialog animation"
$AB open "http://localhost:3000/#/dashboard" >/dev/null
$AB wait --load networkidle >/dev/null
sleep 1.5
$AB find text "Sign in / create account" click >/dev/null 2>&1
sleep 0.6
$AB eval "(() => {
  const d = document.querySelector('.dv-dialog-content');
  const o = document.querySelector('.dv-dialog-overlay');
  return JSON.stringify({
    dialogOpen: !!d,
    state: d ? d.getAttribute('data-state') : null,
    dialogAnim: d ? getComputedStyle(d).animationName : null,
    overlayAnim: o ? getComputedStyle(o).animationName : null,
    heading: document.querySelector('.t-display')?.textContent
  });
})()"
$AB screenshot /tmp/motion-verify/06-dashboard-dialog.png >/dev/null
$AB press Escape >/dev/null

# ------------------------------------------------------------- 7 · mobile
report "MOBILE SHEET — dv-sheet slide-in"
$AB set viewport 390 844 >/dev/null
$AB open "http://localhost:3000/" >/dev/null
$AB wait --load networkidle >/dev/null
$AB find role button click --name "Open menu" >/dev/null 2>&1
sleep 0.6
$AB eval "(() => {
  const s = document.querySelector('.dv-sheet');
  return JSON.stringify({ sheetOpen: !!s, animation: s ? getComputedStyle(s).animationName : null });
})()"
$AB screenshot /tmp/motion-verify/07-mobile-sheet.png >/dev/null
# expand the programmes group
$AB find text "Programmes" click >/dev/null 2>&1
sleep 0.5
$AB eval "(() => JSON.stringify({ expandPanels: document.querySelectorAll('.dv-expand').length }))()"
$AB screenshot /tmp/motion-verify/08-mobile-expanded.png >/dev/null

# ------------------------------------------------------------ 8 · errors
report "CONSOLE / PAGE ERRORS"
echo "-- page errors:"; $AB errors 2>/dev/null | head -15
echo "-- console (errors only):"; $AB console 2>/dev/null | rg -i "error|warn" | head -15 || echo "(none)"

report "DONE — screenshots in /tmp/motion-verify"
ls -la /tmp/motion-verify/
