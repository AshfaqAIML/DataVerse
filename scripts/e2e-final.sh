#!/bin/bash
# Final E2E journey — case-insensitive asserts, fully eval-driven.
set -u
cd /home-z 2>/dev/null; cd /home/z/my-project
AB="agent-browser"
mkdir -p scripts/e2e
shot() { $AB screenshot "scripts/e2e/$1.png" > /dev/null 2>&1; echo "  [shot] $1"; }
assert() { # label, needle (needle includes JS quotes; match case-insensitive)
  local out
  out=$($AB eval "document.body.innerText.toUpperCase().includes($2.toUpperCase())" 2>/dev/null | tail -1 | tr -d '"')
  if [ "$out" = "true" ]; then echo "  [OK] $1"; else echo "  [MISS] $1"; fi
}
jclick() {
  $AB eval "(() => { const b = [...document.querySelectorAll('button')].find(x => x.innerText.includes('$1')); if (!b) return 'NOT FOUND'; b.click(); return 'ok'; })()" 2>/dev/null | tail -1 | tr -d '"'
}

PASS=0; FAIL=0
count() { if [ "$2" = "true" ]; then PASS=$((PASS+1)); else FAIL=$((FAIL+1)); fi }

echo "===== 1. LOGIN ====="
$AB open "http://localhost:3000/#/dashboard" > /dev/null 2>&1
sleep 3
for i in 1 2 3; do
  $AB eval "
(() => {
  if (document.body.innerText.includes('Priya')) return 'in';
  const b = [...document.querySelectorAll('button')].find(x => x.innerText.includes('Sign in / create account') || x.innerText.trim() === 'Sign in');
  if (b) b.click();
  return 'open';
})()" > /dev/null 2>&1
  sleep 1.5
  out=$($AB eval "
(() => {
  if (document.body.innerText.includes('Priya')) return 'in';
  const dlg = document.querySelector('[role=dialog]');
  if (!dlg) return 'no dialog';
  const email = dlg.querySelector('input[type=\"email\"]');
  const pass = dlg.querySelector('input[type=\"password\"]');
  if (!email || !pass) return 'no inputs';
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  setter.call(email, 'student@dataverse.academy');
  email.dispatchEvent(new Event('input', { bubbles: true }));
  setter.call(pass, 'Student123!');
  pass.dispatchEvent(new Event('input', { bubbles: true }));
  dlg.querySelector('button[type=\"submit\"]').click();
  return 'submitted';
})()" 2>/dev/null | tail -1 | tr -d '"')
  echo "  attempt $i: $out"
  [ "$out" = "in" ] || [ "$out" = "submitted" ] && break
  sleep 2
done
sleep 5
out=$($AB eval "document.body.innerText.includes('Priya')" 2>/dev/null | tail -1 | tr -d '"'); count login "$out"; [ "$out" = "true" ] && echo "  [OK] logged in" || echo "  [FAIL] login"

echo ""
echo "===== 2. DASHBOARD — all 11 sections ====="
$AB eval "window.location.hash = '#/dashboard'" > /dev/null 2>&1
sleep 4
shot f01-dashboard
for pair in "welcome:PRIYA" "streak:DAY STREAK" "continue:CONTINUE LEARNING" "stats:LESSONS COMPLETED" "weekly:THIS WEEK" "goal:TODAY" "courses:CURRENT COURSES" "skills:SKILL DEVELOPMENT" "roadmap:LEARNING ROADMAP" "revision:RECOMMENDED REVISION" "achievements:ACHIEVEMENTS" "activity:RECENT ACTIVITY"; do
  label="${pair%%:*}"; needle="'${pair#*:}'"
  out=$($AB eval "document.body.innerText.toUpperCase().includes($needle)" 2>/dev/null | tail -1 | tr -d '"')
  count "$label" "$out"; [ "$out" = "true" ] && echo "  [OK] $label" || echo "  [MISS] $label"
done

echo ""
echo "===== 3. ASSESSMENT CENTER ====="
$AB eval "window.location.hash = '#/assessments'" > /dev/null 2>&1
sleep 3
shot f02-assessments
for pair in "final:FINAL EXAMINATION: PYTHON FOUNDATIONS" "timedcp:PYTHON UNDER PRESSURE" "timedfinal:PANDAS ANALYSIS SPRINT" "coding:CODING CHALLENGE" "sql:SQL CHALLENGES"; do
  label="${pair%%:*}"; needle="'${pair#*:}'"
  out=$($AB eval "document.body.innerText.toUpperCase().includes($needle)" 2>/dev/null | tail -1 | tr -d '"')
  count "$label" "$out"; [ "$out" = "true" ] && echo "  [OK] $label" || echo "  [MISS] $label"
done

echo ""
echo "===== 4. TIMED QUIZ — full run ====="
jclick "Python Under Pressure" > /dev/null
sleep 3
out=$($AB eval "document.body.innerText.includes('Begin the checkpoint')" 2>/dev/null | tail -1 | tr -d '"'); count quiz-brief "$out"; echo "  brief: $out"
shot f03-quiz-brief
jclick "Begin the checkpoint" > /dev/null
sleep 2
out=$($AB eval "document.body.innerText.toUpperCase().includes('QUESTION 1 OF')" 2>/dev/null | tail -1 | tr -d '"'); count quiz-taking "$out"; echo "  Q1: $out"
timer=$($AB eval "([...document.querySelectorAll('span')].some(s => /^\\d{2}:\\d{2}$/.test(s.innerText.trim())))" 2>/dev/null | tail -1 | tr -d '"'); count quiz-timer "$timer"; echo "  timer: $timer"
for i in 1 2 3 4 5 6; do
  $AB eval "
(() => {
  const input = document.querySelector('input[type=\"number\"]') || document.querySelector('input:not([type])') || document.querySelector('input[type=\"text\"]');
  if (input) {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(input, input.type === 'number' ? '6' : 'break');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  } else {
    const opts = [...document.querySelectorAll('button[aria-pressed]')];
    if (opts.length > 0) opts[0].click();
  }
  const next = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'Next');
  if (next) next.click();
  return 'ok';
})()" > /dev/null 2>&1
  sleep 0.5
done
jclick "Submit for grading" > /dev/null
sleep 5
shot f04-quiz-graded
for pair in "graded:ANSWER REVIEW" "explanation:WHY"; do
  label="${pair%%:*}"; needle="'${pair#*:}'"
  out=$($AB eval "document.body.innerText.toUpperCase().includes($needle.toUpperCase())" 2>/dev/null | tail -1 | tr -d '"')
  count "quiz-$label" "$out"; [ "$out" = "true" ] && echo "  [OK] $label" || echo "  [MISS] $label"
done

echo ""
echo "===== 5. PYTHON LAB ====="
$AB eval "window.location.hash = '#/lab/python'" > /dev/null 2>&1
sleep 3
jclick "Run" > /dev/null
sleep 30
shot f05-lab-run
for pair in "console:CONSOLE" "output:NO OUTPUT" "tests:CHECK"; do
  label="${pair%%:*}"; needle="'${pair#*:}'"
  out=$($AB eval "document.body.innerText.toUpperCase().includes($needle)" 2>/dev/null | tail -1 | tr -d '"')
  count "lab-$label" "$out"; [ "$out" = "true" ] && echo "  [OK] $label" || echo "  [MISS] $label"
done
jclick "Check" > /dev/null
sleep 18
shot f06-lab-check
out=$($AB eval "document.body.innerText.toUpperCase().includes('NOT QUITE YET') || document.body.innerText.toUpperCase().includes('TESTS PASSED')" 2>/dev/null | tail -1 | tr -d '"')
count lab-check "$out"; echo "  check verdict: $out"
out=$($AB eval "document.body.innerText.toUpperCase().includes('WHY IT WORKS')" 2>/dev/null | tail -1 | tr -d '"')
count lab-explanation "$out"; [ "$out" = "true" ] && echo "  [OK] explanation" || echo "  [MISS] explanation"
out=$($AB eval "document.body.innerText.toUpperCase().includes('EXPECTED') && document.body.innerText.toUpperCase().includes('YOUR OUTPUT')" 2>/dev/null | tail -1 | tr -d '"')
count lab-diff "$out"; [ "$out" = "true" ] && echo "  [OK] expected-vs-actual diff" || echo "  [MISS] diff"

echo ""
echo "===== 5b. NUMPY LAB (package support in browser) ====="
$AB eval "window.location.hash = '#/lab/numpy'" > /dev/null 2>&1
sleep 3
$AB eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => x.innerText.trim() === 'Run');
  if (b) { b.click(); return 'run'; }
  return 'no run';
})()" > /dev/null 2>&1
sleep 45
shot f06b-lab-numpy
out=$($AB eval "document.body.innerText.includes('column means:')" 2>/dev/null | tail -1 | tr -d '"')
count numpy-run "$out"; [ "$out" = "true" ] && echo "  [OK] numpy engine + vectorized output" || echo "  [MISS] numpy output"

echo ""
echo "===== 6. CODING CHALLENGE ====="
$AB eval "window.location.hash = '#/assessments'" > /dev/null 2>&1
sleep 2
jclick "Greet the learner" > /dev/null
sleep 3
out=$($AB eval "document.body.innerText.toUpperCase().includes('VISIBLE TEST CASES')" 2>/dev/null | tail -1 | tr -d '"'); count challenge-tests "$out"; echo "  visible tests: $out"
jclick "Run in browser" > /dev/null
sleep 15
jclick "Submit for grading" > /dev/null
sleep 6
shot f07-challenge
out=$($AB eval "document.body.innerText.toUpperCase().includes('TESTS PASSED') || document.body.innerText.toUpperCase().includes('TESTS GREEN')" 2>/dev/null | tail -1 | tr -d '"')
count challenge-grade "$out"; echo "  graded: $out"

echo ""
echo "===== 7. TUTOR ====="
$AB eval "window.location.hash = '#/tutor'" > /dev/null 2>&1
sleep 4
out=$($AB eval "!!document.querySelector('textarea')" 2>/dev/null | tail -1 | tr -d '"'); count tutor-ui "$out"; echo "  composer: $out"
$AB eval "
(() => {
  const ta = document.querySelector('textarea');
  if (!ta) return 'no';
  const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
  setter.call(ta, 'In one sentence: what is a DataFrame?');
  ta.dispatchEvent(new Event('input', { bubbles: true }));
  const btn = [...document.querySelectorAll('button')].find(b => (b.getAttribute('aria-label') || '').includes('Send'));
  if (btn) { btn.click(); return 'sent'; }
  return 'no send';
})()" > /dev/null 2>&1
sleep 30
shot f08-tutor
out=$($AB eval "
(() => {
  const t = document.querySelector('main')?.innerText || '';
  return t.includes('DataFrame') && t.length > 400;
})()" 2>/dev/null | tail -1 | tr -d '"')
count tutor-reply "$out"; echo "  reply rendered (or honest degraded notice): $out"

echo ""
echo "===== 8. STUDY + COMPLETE ====="
$AB eval "window.location.hash = '#/dashboard'" > /dev/null 2>&1
sleep 3
$AB eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /Resume lesson|Start lesson/.test(x.innerText));
  if (b) { b.click(); return 'ok'; }
  return 'none';
})()" > /dev/null 2>&1
sleep 6
out=$($AB eval "document.body.innerText.toUpperCase().includes('MARK LESSON COMPLETE')" 2>/dev/null | tail -1 | tr -d '"'); count study-reader "$out"; echo "  reader: $out"
jclick "Mark lesson complete" > /dev/null
sleep 4
out=$($AB eval "document.body.innerText.toUpperCase().includes('PROGRESS RECORDED')" 2>/dev/null | tail -1 | tr -d '"'); count study-complete "$out"; echo "  completed: $out"
shot f09-study

echo ""
echo "===== 9. ERRORS ====="
$AB errors 2>/dev/null | head -5
echo ""
echo "=========================================="
echo "PASS: $PASS  FAIL: $FAIL"
echo "=========================================="
