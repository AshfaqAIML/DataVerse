#!/bin/bash
# Diagnostic round — inspect the failing surfaces directly.
set -u
cd /home/z/my-project
AB="agent-browser"

$AB open "http://localhost:3000/#/dashboard" > /dev/null 2>&1
sleep 3
# login via the proven dialog path (retry if needed)
for attempt in 1 2 3; do
  $AB eval "
(() => {
  if (document.body.innerText.includes('Priya')) return 'already logged in';
  const b = [...document.querySelectorAll('button')].find(x => x.innerText.includes('Sign in / create account'));
  if (b) b.click();
  return 'opening dialog';
})()" > /dev/null 2>&1
  sleep 1.5
  out=$($AB eval "
(() => {
  const dlg = document.querySelector('[role=dialog]');
  if (!dlg) return 'no dialog';
  const email = dlg.querySelector('input[type=\"email\"]');
  const pass = dlg.querySelector('input[type=\"password\"]');
  if (!email || !pass) return 'missing inputs';
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  setter.call(email, 'student@dataverse.academy');
  email.dispatchEvent(new Event('input', { bubbles: true }));
  setter.call(pass, 'Student123!');
  pass.dispatchEvent(new Event('input', { bubbles: true }));
  dlg.querySelector('button[type=\"submit\"]').click();
  return 'submitted';
})()" 2>/dev/null | tail -1 | tr -d '"')
  echo "login attempt $attempt: $out"
  [ "$out" = "submitted" ] && break
  [ "$out" = "already logged in" ] && break
  sleep 2
done
sleep 5
$AB eval "document.body.innerText.includes('Priya') ? 'LOGGED IN' : 'NOT LOGGED IN'" 2>/dev/null | tail -1 | tr -d '"'

echo ""
echo "===== DIAG 1: dashboard — continue-learning panel ====="
$AB eval "window.location.hash = '#/dashboard'" > /dev/null 2>&1
sleep 4
$AB eval "
(() => {
  const t = document.body.innerText.toUpperCase();
  return JSON.stringify({
    continueLearning: t.includes('CONTINUE LEARNING'),
    statTiles: t.includes('LESSONS COMPLETED'),
    weekly: t.includes(\"THIS WEEK'S LEARNING\") || t.includes(\"THIS WEEK’S\"),
    goal: t.includes(\"TODAY'S GOAL\") || t.includes(\"TODAY’S\"),
    roadmap: t.includes('LEARNING ROADMAP'),
  });
})()" 2>/dev/null | tail -1 | tr -d '"'
echo "-- learning-paths API directly:"
$AB eval "fetch('/api/learning-paths?pageSize=20').then(r => r.json()).then(d => JSON.stringify({ok: d.success, count: d.data?.length ?? d.meta?.pagination?.total, firstCourse: d.data?.[0]?.courses?.length}))" 2>/dev/null | tail -1 | tr -d '"'

echo ""
echo "===== DIAG 2: quiz runner — what phase? ====="
# grab the first quiz id from the catalog API
QUIZID=$($AB eval "fetch('/api/assessments/catalog').then(r => r.json()).then(d => { const q = d.data.courses.flatMap(c => c.assessments).find(a => a.title.includes('Python Under Pressure')); return q ? q.id : 'none'; })" 2>/dev/null | tail -1 | tr -d '"')
echo "quiz id: $QUIZID"
$AB eval "window.location.hash = '#/assessment/$QUIZID'" > /dev/null 2>&1
sleep 4
$AB eval "document.querySelector('main').innerText.slice(0, 500)" 2>/dev/null | tail -8

echo ""
echo "===== DIAG 3: python lab — does Run work? ====="
$AB eval "window.location.hash = '#/lab/python'" > /dev/null 2>&1
sleep 3
$AB eval "!!document.querySelector('.cm-editor') ? 'CodeMirror mounted' : 'NO EDITOR'" 2>/dev/null | tail -1 | tr -d '"'
$AB eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => x.innerText.trim() === 'Run');
  if (!b) return 'no Run button';
  b.click();
  return 'Run clicked';
})()" 2>/dev/null | tail -1 | tr -d '"'
echo "  -- waiting 30s for engine boot…"
sleep 30
$AB eval "
(() => {
  const t = document.body.innerText;
  return JSON.stringify({
    consolePanel: t.includes('Console'),
    noOutput: t.includes('no output') || t.includes('Nothing was printed') || t.includes('Program finished'),
    hasError: t.includes('Traceback') || t.includes('Error'),
  });
})()" 2>/dev/null | tail -1 | tr -d '"'
echo "  -- lab main text (600 chars):"
$AB eval "document.querySelector('main').innerText.slice(0, 600)" 2>/dev/null | tail -12

echo ""
echo "===== DIAG 4: coding challenge — test cases + grading ====="
EXID=$($AB eval "fetch('/api/assessments/catalog').then(r => r.json()).then(d => { const e = d.data.courses.flatMap(c => c.codingChallenges).find(x => x.title.includes('Greet the learner')); return e ? e.id : 'none'; })" 2>/dev/null | tail -1 | tr -d '"')
echo "exercise id: $EXID"
echo "  -- exercise API shape (visible tests):"
$AB eval "fetch('/api/exercises/$EXID').then(r => r.json()).then(d => JSON.stringify({title: d.data.title, tests: d.data.testCases?.length, lang: d.data.language, lesson: !!d.data.lesson}))" 2>/dev/null | tail -1 | tr -d '"'
$AB eval "window.location.hash = '#/challenge/$EXID'" > /dev/null 2>&1
sleep 3
$AB eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => x.innerText.includes('Run in browser'));
  if (b) { b.click(); return 'Run clicked'; }
  return 'no Run button';
})()" 2>/dev/null | tail -1 | tr -d '"'
sleep 15
$AB eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => x.innerText.includes('Submit for grading'));
  if (b) { b.click(); return 'Submit clicked'; }
  return 'no Submit button';
})()" 2>/dev/null | tail -1 | tr -d '"'
sleep 6
echo "  -- challenge main text:"
$AB eval "document.querySelector('main').innerText.slice(0, 700)" 2>/dev/null | tail -16

echo ""
echo "===== DIAG 5: tutor — reply state ====="
$AB eval "window.location.hash = '#/tutor'" > /dev/null 2>&1
sleep 3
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
sleep 35
echo "  -- chat pane text (last 400 of main):"
$AB eval "document.querySelector('main').innerText.slice(-400)" 2>/dev/null | tail -10

echo ""
echo "===== PAGE ERRORS ====="
$AB errors 2>/dev/null | head -8
echo "===== DONE ====="
