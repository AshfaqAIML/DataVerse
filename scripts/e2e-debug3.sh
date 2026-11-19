#!/bin/bash
# Targeted debug: quiz submit, lab explanation, study navigation.
set -u
cd /home/z/my-project
AB="agent-browser"

# login
$AB open "http://localhost:3000/#/dashboard" > /dev/null 2>&1
sleep 3
$AB eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => x.innerText.includes('Sign in / create account'));
  if (b) b.click();
  return 'x';
})()" > /dev/null 2>&1
sleep 1.5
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
})()" > /dev/null 2>&1
sleep 5

echo "=== A. QUIZ — full submit with text answers ==="
CATALOG=$(curl -s http://localhost:3000/api/assessments/catalog)
QUIZID=$(echo "$CATALOG" | python3 -c "
import json, sys
d = json.load(sys.stdin)['data']
for c in d['courses']:
    for a in c['assessments']:
        if 'Python Under Pressure' in a['title']:
            print(a['id']); break
")
$AB eval "window.location.hash = '#/assessment/$QUIZID'" > /dev/null 2>&1
sleep 3
$AB eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => x.innerText.includes('Begin'));
  if (b) { b.click(); return 'begin'; }
  return 'no begin';
})()" 2>/dev/null | tail -1 | tr -d '"'
sleep 2
for i in 1 2 3 4 5 6; do
  $AB eval "
(() => {
  // fill ANY input (number or text)
  const input = document.querySelector('input[type=\"number\"]') || document.querySelector('input:not([type])') || document.querySelector('input[type=\"text\"]');
  if (input) {
    const type = input.type;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    setter.call(input, type === 'number' ? '6' : 'break');
    input.dispatchEvent(new Event('input', { bubbles: true }));
    return type + ' filled';
  }
  const opts = [...document.querySelectorAll('button[aria-pressed]')];
  if (opts.length > 0) { opts[0].click(); return 'option'; }
  return 'nothing';
})()" 2>/dev/null | tail -1 | tr -d '"'
  sleep 0.4
  $AB eval "
(() => {
  const next = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'Next');
  if (next) { next.click(); return 'next'; }
  return 'last';
})()" 2>/dev/null | tail -1 | tr -d '"'
  sleep 0.4
done
echo "-- answered count / submit state:"
$AB eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => x.innerText.includes('Submit for grading'));
  return b ? (b.disabled ? 'submit DISABLED' : 'submit enabled') : 'no submit button';
})()" 2>/dev/null | tail -1 | tr -d '"'
$AB eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => x.innerText.includes('Submit for grading'));
  if (b && !b.disabled) { b.click(); return 'submitted'; }
  return 'not submitted';
})()" 2>/dev/null | tail -1 | tr -d '"'
sleep 6
echo "-- graded view text (first 300 of main):"
$AB eval "document.querySelector('main')?.innerText.slice(0, 300)" 2>/dev/null | tail -6
echo "-- review + explanation:"
$AB eval "document.body.innerText.toUpperCase().includes('ANSWER REVIEW')" 2>/dev/null | tail -1 | tr -d '"'
$AB eval "document.body.innerText.toUpperCase().includes('WHY')" 2>/dev/null | tail -1 | tr -d '"'

echo ""
echo "=== B. LAB — check verdict details ==="
$AB eval "window.location.hash = '#/lab/python'" > /dev/null 2>&1
sleep 3
$AB eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => x.innerText.trim() === 'Check');
  if (b) { b.click(); return 'check'; }
  return 'no check';
})()" 2>/dev/null | tail -1 | tr -d '"'
sleep 15
echo "-- verdict section text:"
$AB eval "
(() => {
  const el = [...document.querySelectorAll('section')].find(s => s.innerText.includes('quite yet') || s.innerText.includes('Tests passed'));
  return el ? el.innerText.slice(0, 250) : 'NO VERDICT SECTION';
})()" 2>/dev/null | tail -8

echo ""
echo "=== C. STUDY — continue-learning flow ==="
$AB eval "window.location.hash = '#/dashboard'" > /dev/null 2>&1
sleep 4
echo "-- continue button search:"
$AB eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /Resume lesson|Start lesson/.test(x.innerText));
  return b ? 'found: ' + b.innerText.trim() : 'NO CONTINUE BUTTON';
})()" 2>/dev/null | tail -1 | tr -d '"'
$AB eval "
(() => {
  const b = [...document.querySelectorAll('button')].find(x => /Resume lesson|Start lesson/.test(x.innerText));
  if (b) { b.click(); return 'clicked'; }
  return 'none';
})()" 2>/dev/null | tail -1 | tr -d '"'
sleep 4
echo "-- after click, main text (first 250):"
$AB eval "document.querySelector('main')?.innerText.slice(0, 250)" 2>/dev/null | tail -6
echo "-- study URL: $($AB get url 2>/dev/null | tail -1)"
