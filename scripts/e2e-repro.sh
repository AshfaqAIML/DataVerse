#!/bin/bash
# Deterministic repro: challenge crash + lab run + tutor, with live console.
set -u
cd /home/z/my-project
AB="agent-browser"

# get real IDs via curl (reliable)
CATALOG=$(curl -s http://localhost:3000/api/assessments/catalog)
EXID=$(echo "$CATALOG" | python3 -c "
import json, sys
d = json.load(sys.stdin)['data']
for c in d['courses']:
    for e in c['codingChallenges']:
        if 'Greet the learner' in e['title']:
            print(e['id']); break
")
QUIZID=$(echo "$CATALOG" | python3 -c "
import json, sys
d = json.load(sys.stdin)['data']
for c in d['courses']:
    for a in c['assessments']:
        if 'Python Under Pressure' in a['title']:
            print(a['id']); break
")
echo "exercise: $EXID"
echo "quiz: $QUIZID"

echo "=== exercise API payload (lesson shape) ==="
curl -s "http://localhost:3000/api/exercises/$EXID" | python3 -c "
import json, sys
d = json.load(sys.stdin)['data']
print('title:', d['title'])
print('lesson:', json.dumps(d.get('lesson'))[:300])
print('testCases:', len(d.get('testCases', [])), [t.get('name') for t in d.get('testCases', [])])
"

echo ""
echo "=== login ==="
$AB open "http://localhost:3000/#/dashboard" > /dev/null 2>&1
sleep 3
$AB eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => x.innerText.includes('Sign in / create account'));
  if (b) b.click();
  return 'cta';
})()" > /dev/null 2>&1
sleep 1.5
$AB eval "
(() => {
  const dlg = document.querySelector('[role=dialog]');
  if (!dlg) return 'NO DIALOG';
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

echo ""
echo "=== QUIZ RUNNER with real id ==="
$AB eval "window.location.hash = '#/assessment/$QUIZID'" > /dev/null 2>&1
sleep 4
$AB eval "document.querySelector('main').innerText.slice(0, 400)" 2>/dev/null | tail -6

echo ""
echo "=== CHALLENGE with real id ==="
$AB eval "window.location.hash = '#/challenge/$EXID'" > /dev/null 2>&1
sleep 4
echo "-- main text (first 300):"
$AB eval "document.querySelector('main').innerText.slice(0, 300)" 2>/dev/null | tail -6
echo "-- console errors NOW:"
$AB console 2>/dev/null | grep -iE "error|uncaught" | head -4
$AB errors 2>/dev/null | head -4

echo ""
echo "=== LAB python run (60s wait) ==="
$AB eval "window.location.hash = '#/lab/python'" > /dev/null 2>&1
sleep 3
$AB eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => x.innerText.trim() === 'Run');
  if (b) { b.click(); return 'Run clicked'; }
  return 'no Run';
})()" 2>/dev/null | tail -1 | tr -d '"'
sleep 60
$AB eval "
(() => {
  const t = document.body.innerText;
  return JSON.stringify({console: t.includes('Console'), output: t.includes('Program finished') || t.includes('no output'), err: t.includes('Traceback')});
})()" 2>/dev/null | tail -1 | tr -d '"'
echo "-- console errors NOW:"
$AB console 2>/dev/null | grep -iE "error|uncaught|failed" | head -6

echo ""
echo "=== TUTOR (fresh nav, 5s) ==="
$AB eval "window.location.hash = '#/tutor'" > /dev/null 2>&1
sleep 5
$AB eval "
(() => ({
  hasTextarea: !!document.querySelector('textarea'),
  hasSidebar: document.body.innerText.includes('New conversation'),
  mainStart: document.querySelector('main')?.innerText.slice(0, 120) ?? 'NO MAIN',
}))()" 2>/dev/null | tail -3
echo "-- console errors NOW:"
$AB console 2>/dev/null | grep -iE "error|uncaught|failed" | head -6
echo "=== DONE ==="
