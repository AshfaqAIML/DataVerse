#!/bin/bash
# E2E journey — fully eval-driven (robust against React synthetic events).
set -u
cd /home/z/my-project
AB="agent-browser"
mkdir -p scripts/e2e
shot() { $AB screenshot "scripts/e2e/$1.png" > /dev/null 2>&1; echo "  [shot] $1"; }

# assert: body text contains needle (needle includes its own JS quotes)
assert() {
  local label="$1" needle="$2"
  local out
  out=$($AB eval "document.body.innerText.includes($needle)" 2>/dev/null | tail -1 | tr -d '"')
  if [ "$out" = "true" ]; then echo "  [OK] $label"; else echo "  [MISS] $label"; fi
}
# click the first button whose text contains needle
jclick() {
  $AB eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => x.innerText.includes('$1'));
  if (!b) return 'NOT FOUND: $1';
  b.click();
  return 'clicked: $1';
})()" 2>/dev/null | tail -1 | tr -d '"'
}

echo "===== 1. LOGIN ====="
$AB open "http://localhost:3000/#/dashboard" > /dev/null 2>&1
sleep 3
jclick "Sign in / create account" > /dev/null
sleep 1
$AB eval "
(() => {
  const dlg = document.querySelector('[role=dialog]');
  if (!dlg) return 'no dialog';
  const email = dlg.querySelector('input[type=\"email\"]');
  const pass = dlg.querySelector('input[type=\"password\"]');
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  setter.call(email, 'student@dataverse.academy');
  email.dispatchEvent(new Event('input', { bubbles: true }));
  setter.call(pass, 'Student123!');
  pass.dispatchEvent(new Event('input', { bubbles: true }));
  dlg.querySelector('button[type=\"submit\"]').click();
  return 'submitted';
})()" 2>/dev/null | tail -1 | tr -d '"'
sleep 5
assert "logged in (greeting)" "'Priya'"

echo ""
echo "===== 2. DASHBOARD (11 sections) ====="
$AB eval "window.location.hash = '#/dashboard'" > /dev/null 2>&1
sleep 4
shot d01-dashboard
assert "welcome + streak" "'day streak'"
assert "continue learning" "'Continue learning'"
assert "stat tiles" "'Lessons completed'"
assert "weekly chart" "'This week’s learning'"
assert "daily goal" "'Today’s goal'"
assert "current courses" "'Current courses'"
assert "skill development" "'Skill development'"
assert "roadmap" "'Learning roadmap'"
assert "revision" "'Recommended revision'"
assert "achievements" "'Achievements'"
assert "recent activity" "'Recent activity'"

echo ""
echo "===== 3. ASSESSMENT CENTER ====="
$AB eval "window.location.hash = '#/assessments'" > /dev/null 2>&1
sleep 3
shot d02-assessments
assert "final exam listed" "'Final Examination: Python Foundations'"
assert "timed checkpoint listed" "'Timed Checkpoint: Python Under Pressure'"
assert "timed final listed" "'Timed Final: pandas Analysis Sprint'"
assert "coding challenges listed" "'Coding challenge'"
assert "sql challenges listed" "'SQL challenges'"

echo ""
echo "===== 4. TIMED QUIZ — full run ====="
jclick "Timed Checkpoint: Python Under Pressure" > /dev/null
sleep 3
assert "brief screen" "'Begin the checkpoint'"
assert "timed badge" "'Timed'"
jclick "Begin the checkpoint" > /dev/null
sleep 2
assert "Q1 visible" "'Question 1 of'"
shot d03-quiz-q1
# timer visible?
$AB eval "
(() => {
  const el = [...document.querySelectorAll('span')].find(s => /^\\d{2}:\\d{2}$/.test(s.innerText.trim()));
  return el ? 'timer shows ' + el.innerText.trim() : 'NO TIMER';
})()" 2>/dev/null | tail -1 | tr -d '"'
# answer all 6 questions
for i in 1 2 3 4 5 6; do
  $AB eval "
(() => {
  const num = document.querySelector('input[type=\"number\"]');
  if (num) {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(num, '6');
    num.dispatchEvent(new Event('input', { bubbles: true }));
  } else {
    const opts = [...document.querySelectorAll('button[aria-pressed]')];
    if (opts.length > 0) opts[0].click();
  }
  const next = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'Next');
  if (next) { next.click(); return 'q$i done'; }
  return 'q$i last';
})()" 2>/dev/null | tail -1 | tr -d '"'
  sleep 0.5
done
jclick "Submit for grading" > /dev/null
sleep 5
shot d04-quiz-graded
assert "graded view" "'Answer review'"
assert "explanations" "'Why'"
assert "per-option feedback" "'your choice'"

echo ""
echo "===== 5. PYTHON LAB — run engine ====="
$AB eval "window.location.hash = '#/lab/python'" > /dev/null 2>&1
sleep 3
assert "exercise rail" "'Receipt formatter'"
assert "instructions panel" "'Store the item name'"
assert "editor present" "'editor · Python'"
echo "  -- running starter (pyodide boot)…"
jclick "Run" > /dev/null
sleep 25
shot d05-lab-run
assert "console rendered" "'Console'"
echo "  -- lab page tail (last 300):"
$AB eval "document.body.innerText.slice(-300)" 2>/dev/null | tail -8

echo ""
echo "===== 6. CODING CHALLENGE — browser run + server grading ====="
$AB eval "window.location.hash = '#/assessments'" > /dev/null 2>&1
sleep 2
jclick "Greet the learner" > /dev/null
sleep 3
assert "challenge brief" "'Greet the learner'"
assert "visible tests" "'Visible test cases'"
echo "  -- run in browser…"
jclick "Run in browser" > /dev/null
sleep 12
shot d06-challenge-run
echo "  -- submit for grading…"
jclick "Submit for grading" > /dev/null
sleep 6
shot d07-challenge-graded
$AB eval "document.body.innerText.slice(-700)" 2>/dev/null | head -18

echo ""
echo "===== 7. TUTOR — streaming message ====="
$AB eval "window.location.hash = '#/tutor'" > /dev/null 2>&1
sleep 3
assert "tutor sidebar" "'New conversation'"
assert "suggestions" "'Start with one of these'"
$AB eval "
(() => {
  const ta = document.querySelector('textarea');
  if (!ta) return 'no textarea';
  const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
  setter.call(ta, 'In one sentence: what is a DataFrame?');
  ta.dispatchEvent(new Event('input', { bubbles: true }));
  const btn = [...document.querySelectorAll('button')].find(b => (b.getAttribute('aria-label') || '').includes('Send'));
  if (btn) { btn.click(); return 'sent'; }
  return 'no send';
})()" 2>/dev/null | tail -1 | tr -d '"'
echo "  -- waiting for reply…"
sleep 30
shot d08-tutor-reply
echo "  -- tutor page tail:"
$AB eval "document.body.innerText.slice(-350)" 2>/dev/null | tail -9

echo ""
echo "===== 8. STUDY LESSON — mark complete ====="
$AB eval "window.location.hash = '#/dashboard'" > /dev/null 2>&1
sleep 3
echo "  -- continue target: $($AB eval \"document.body.innerText.match(/Resume lesson|Start lesson/)\" 2>/dev/null | tail -1)"
jclick "lesson" > /dev/null || true
$AB eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /Resume lesson|Start lesson/.test(x.innerText));
  if (b) { b.click(); return 'opened'; }
  return 'no continue button';
})()" 2>/dev/null | tail -1 | tr -d '"'
sleep 3
assert "lesson reader" "'Mark lesson complete'"
jclick "Mark lesson complete" > /dev/null
sleep 4
shot d09-study-complete
assert "progress recorded" "'progress recorded'"

echo ""
echo "===== 9. FINAL: DASHBOARD REFLECTS THE LESSON ====="
$AB eval "window.location.hash = '#/dashboard'" > /dev/null 2>&1
sleep 3
$AB eval "document.body.innerText.slice(0, 350)" 2>/dev/null | head -10

echo ""
echo "===== 10. PAGE ERRORS ====="
$AB errors --clear > /dev/null 2>&1 || true
$AB open "http://localhost:3000/" > /dev/null 2>&1
sleep 3
$AB errors 2>/dev/null | head -6
echo "===== DONE ====="
