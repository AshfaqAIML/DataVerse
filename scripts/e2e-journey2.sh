#!/bin/bash
# E2E verification round 2 — DOM-assertive, verbose.
set -u
cd /home/z/my-project

AB="agent-browser"
shot() { $AB screenshot "scripts/e2e/$1.png" > /dev/null 2>&1; echo "  [shot] $1"; }

# helper: assert text present in body via JS
assert_text() {
  local label="$1"; local needle="$2"
  local out
  out=$($AB eval "document.body.innerText.includes(${needle@Q})" 2>/dev/null | tail -1 | tr -d '"')
  if [ "$out" = "true" ]; then echo "  [OK] $label"; else echo "  [MISS] $label (got: $out)"; fi
}

echo "===== 1. SIGN IN (fresh session) ====="
$AB open "http://localhost:3000/" > /dev/null 2>&1
$AB wait --load networkidle > /dev/null 2>&1
$AB cookies clear > /dev/null 2>&1
$AB open "http://localhost:3000/#/dashboard" > /dev/null 2>&1
sleep 3
assert_text "signed-out hero" "'Your learning dashboard'"
$AB find role button click --name "Sign in / create account" 2>&1 | head -2
sleep 1
$AB find first 'input[type="email"]' fill "student@dataverse.academy" 2>&1 | head -1
$AB find first 'input[type="password"]' fill "Student123!" 2>&1 | head -1
$AB find first 'button[type="submit"]' click 2>&1 | head -2
sleep 5
echo "  -- after login, url: $($AB get url 2>/dev/null)"

echo ""
echo "===== 2. DASHBOARD CONTENT (DOM) ====="
$AB eval "window.location.hash = '#/dashboard'" > /dev/null 2>&1
sleep 4
shot 05-dashboard
assert_text "greeting" "'Good '" 
assert_text "continue learning" "'Continue learning'"
assert_text "stat tiles" "'Lessons completed'"
assert_text "weekly chart" "'This week'"
assert_text "daily goal" "'Today’s goal'"
assert_text "skills" "'Skill development'"
assert_text "roadmap" "'Learning roadmap'"
assert_text "revision" "'Recommended revision'"
assert_text "achievements" "'Achievements'"
assert_text "activity" "'Recent activity'"
assert_text "courses" "'Current courses'"
echo "  -- page text excerpt:"
$AB eval "document.body.innerText.slice(0, 400)" 2>/dev/null | head -12

echo ""
echo "===== 3. TIMED QUIZ FULL RUN (DOM-driven) ====="
$AB eval "window.location.hash = '#/assessments'" > /dev/null 2>&1
sleep 3
assert_text "center has finals" "'Final Examination'"
# click the timed checkpoint card via JS (robust against ref churn)
$AB eval "
(() => {
  const cards = [...document.querySelectorAll('button')];
  const card = cards.find(b => b.innerText.includes('Python Under Pressure'));
  if (card) { card.click(); return 'clicked'; }
  return 'card not found';
})()" 2>/dev/null
sleep 2
assert_text "brief screen" "'Begin'"
$AB eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => x.innerText.toLowerCase().includes('begin'));
  if (b) { b.click(); return 'begin clicked'; }
  return 'no begin';
})()" 2>/dev/null
sleep 2
assert_text "taking — Q1" "'Question 1 of'"
# answer every question then submit, driven from JS
for i in 1 2 3 4 5 6; do
  $AB eval "
(() => {
  const inputs = [...document.querySelectorAll('input')];
  const num = inputs.find(i2 => i2.type === 'number');
  if (num) {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(num, '6');
    num.dispatchEvent(new Event('input', { bubbles: true }));
    return 'numeric filled';
  }
  const opts = [...document.querySelectorAll('button[aria-pressed]')];
  if (opts.length > 0) { opts[0].click(); return 'option picked'; }
  return 'no input';
})()" 2>/dev/null
  sleep 0.4
  $AB eval "
(() => {
  const next = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'Next');
  if (next) { next.click(); return 'next'; }
  return 'no next';
})()" 2>/dev/null
  sleep 0.4
done
echo "  -- submit:"
$AB eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => x.innerText.includes('Submit for grading'));
  if (b) { b.click(); return 'submitted'; }
  return 'submit not found/disabled';
})()" 2>/dev/null
sleep 5
shot 09-graded
assert_text "score display" "'score'"
assert_text "answer review" "'Answer review'"
assert_text "explanations" "'Why'"

echo ""
echo "===== 4. PYTHON LAB (run + check, DOM-driven) ====="
$AB eval "window.location.hash = '#/lab/python'" > /dev/null 2>&1
sleep 2
assert_text "instructions" "'Receipt formatter'"
echo "  -- type the solution into CodeMirror via the clipboard API is complex; use starter + append prints"
# Run the starter: should boot the engine and show a console
$AB eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => x.innerText.trim() === 'Run');
  if (b) { b.click(); return 'run clicked'; }
  return 'no run';
})()" 2>/dev/null
echo "  -- waiting for pyodide boot + run (25s)…"
sleep 25
shot 11-lab-run
assert_text "console appears" "'Console'"
echo "  -- page tail:"
$AB eval "document.body.innerText.slice(-500)" 2>/dev/null | head -14

echo ""
echo "===== 5. CODING CHALLENGE (server grading) ====="
$AB eval "window.location.hash = '#/assessments'" > /dev/null 2>&1
sleep 2
$AB eval "
(() => {
  const card = [...document.querySelectorAll('button')].find(b => b.innerText.includes('Greet the learner'));
  if (card) { card.click(); return 'challenge opened'; }
  return 'challenge card not found';
})()" 2>/dev/null
sleep 2
assert_text "challenge brief" "'Greet the learner'"
assert_text "test cases heading" "'Visible test cases'"
echo "  -- run in browser (engine already warm):"
$AB eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => x.innerText.includes('Run in browser'));
  if (b) { b.click(); return 'run'; }
  return 'no run btn';
})()" 2>/dev/null
sleep 12
shot 14-challenge-run
echo "  -- submit for grading:"
$AB eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => x.innerText.includes('Submit for grading'));
  if (b) { b.click(); return 'submit'; }
  return 'no submit';
})()" 2>/dev/null
sleep 6
shot 15-challenge-graded
$AB eval "document.body.innerText.slice(-600)" 2>/dev/null | head -16

echo ""
echo "===== 6. TUTOR — send a message ====="
$AB eval "window.location.hash = '#/tutor'" > /dev/null 2>&1
sleep 3
assert_text "tutor sidebar" "'New conversation'"
$AB eval "
(() => {
  const ta = document.querySelector('textarea');
  if (!ta) return 'no textarea';
  const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
  setter.call(ta, 'In one sentence: what is a DataFrame?');
  ta.dispatchEvent(new Event('input', { bubbles: true }));
  return 'typed';
})()" 2>/dev/null
$AB eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => (x.getAttribute('aria-label') || '').includes('Send'));
  if (b) { b.click(); return 'sent'; }
  return 'no send';
})()" 2>/dev/null
echo "  -- waiting for stream (30s)…"
sleep 30
shot 17-tutor-reply
$AB eval "document.body.innerText.slice(-500)" 2>/dev/null | head -12

echo ""
echo "===== 7. STUDY A LESSON + COMPLETE ====="
$AB eval "window.location.hash = '#/dashboard'" > /dev/null 2>&1
sleep 3
$AB eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /Resume lesson|Start lesson/.test(x.innerText));
  if (b) { b.click(); return 'opened lesson'; }
  return 'no continue button';
})()" 2>/dev/null
sleep 3
assert_text "lesson reader" "'Mark lesson complete'"
$AB eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => x.innerText.includes('Mark lesson complete'));
  if (b) { b.click(); return 'completing'; }
  return 'no button';
})()" 2>/dev/null
sleep 4
assert_text "recorded" "'Completed — progress recorded'"

echo ""
echo "===== 8. ERRORS ====="
$AB errors 2>/dev/null | head -10
echo "-- console --"
$AB console 2>/dev/null | grep -iE "error|failed" | head -8
echo "===== DONE ====="
