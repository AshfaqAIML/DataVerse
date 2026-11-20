#!/bin/bash
# DataVerse Academy — final visual audit screenshot harness.
# Sweeps routes x viewport x theme using agent-browser, logs console errors.
set -u
cd /home/z/my-project
AB="agent-browser"
OUT="scripts/audit/shots"
ERRLOG="scripts/audit/console-errors.log"
mkdir -p "$OUT"
: > "$ERRLOG"

# ---------- helpers ----------
open_route() { # hash, wait-ms
  $AB open "http://localhost:3000/$1" > /dev/null 2>&1
  sleep "${2:-2.6}"
}
shot() { # filename
  $AB screenshot --full "$OUT/$1.png" > /dev/null 2>&1
  echo "  [shot] $1"
}
collect_errors() { # label
  local errs
  errs=$($AB errors 2>/dev/null | grep -vE "^\s*$" | head -6)
  if [ -n "$errs" ]; then
    echo "  [CONSOLE-ERRORS] $1" >> "$ERRLOG"
    echo "$errs" >> "$ERRLOG"
  fi
}
set_theme() { # light|dark
  $AB eval "localStorage.setItem('theme','$1')" > /dev/null 2>&1
  $AB reload > /dev/null 2>&1
  sleep 2
}

# ---------- 0. viewport: desktop ----------
$AB set viewport 1440 900 > /dev/null 2>&1

# ---------- 1. AUTH via the real UI dialog ----------
echo "== 1. sign-in UI =="
$AB open "http://localhost:3000/#/dashboard" > /dev/null 2>&1
sleep 3
in="false"
for i in 1 2 3; do
  $AB eval "
(() => {
  if (document.body.innerText.includes('Priya')) return 'in';
  const b = [...document.querySelectorAll('button')].find(x => x.innerText.includes('Sign in / create account'));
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
  return 'filled';
})()" 2>/dev/null | tail -1 | tr -d '"')
  if [ "$out" = "filled" ]; then
    $AB eval "(() => { const dlg = document.querySelector('[role=dialog]'); const btn = [...dlg.querySelectorAll('button')].find(b => b.innerText.trim() === 'Sign in'); if (btn) btn.click(); return 'submitted'; })()" > /dev/null 2>&1
    sleep 2.5
  fi
  in=$($AB eval "document.body.innerText.includes('Priya')" 2>/dev/null | tail -1 | tr -d '"')
  [ "$in" = "true" ] && break
done
echo "  auth: $in"
shot "31-dashboard-d-light"

# ---------- 2. desktop light sweep ----------
echo "== 2. desktop light =="
ROUTES=(
  "#/|01-home|2.8"
  "#/explore|02-explore|2.6"
  "#/projects|03-projects|2.6"
  "#/career|04-career|2.6"
  "#/labs|05-labs|2.6"
  "#/roadmap|06-roadmap|2.6"
  "#/placement|07-placement|2.6"
  "#/course|08-course|2.8"
  "#/part/a|09-part-a|2.8"
  "#/lesson/a-01|10-lesson-py|3.2"
  "#/playground|11-playground|6"
  "#/sql|12-sql-home|2.8"
  "#/sql/lesson/a-01|13-sql-lesson|3.2"
  "#/sql/lab|14-sql-lab|6"
  "#/sql/cases|15-sql-cases|2.6"
  "#/math|16-math-home|2.8"
  "#/math/lesson/a-01|17-math-lesson|3.6"
  "#/math/diagnostic|18-math-diagnostic|3.0"
  "#/numpy|19-numpy-home|2.8"
  "#/numpy/lesson/a-01|20-numpy-lesson|3.6"
  "#/numpy/playground|21-numpy-playground|6"
  "#/classical|22-classical-home|2.8"
  "#/classical/lesson/a-01|23-classical-lesson|3.6"
  "#/classical/lab|24-classical-lab|3.4"
  "#/viz|25-viz-home|2.8"
  "#/viz/lesson/a-01|26-viz-lesson|3.6"
  "#/viz/playground|27-viz-playground|4.5"
  "#/dap|28-dap-home|2.8"
  "#/school/programming|29-school|2.6"
  "#/subject/python|30-subject|2.6"
)
for r in "${ROUTES[@]}"; do
  IFS='|' read -r hash name wait <<< "$r"
  open_route "$hash" "$wait"
  shot "${name}-d-light"
  collect_errors "$name"
done
# auth-gated views (already signed in)
open_route "#/assessments" 3.0;  shot "32-assessments-d-light"; collect_errors "assessments"
open_route "#/tutor" 3.0;        shot "33-tutor-d-light";       collect_errors "tutor"
open_route "#/study/cmwohrnbd001qrhfj5832333i" 3.2; shot "34-study-d-light"; collect_errors "study"

# ---------- 3. desktop dark subset ----------
echo "== 3. desktop dark =="
open_route "#/" 2.8; set_theme dark
shot "01-home-d-dark"; collect_errors "home-dark"
DARK=(
  "#/explore|02-explore|2.6"
  "#/course|08-course|2.8"
  "#/lesson/a-01|10-lesson-py|3.2"
  "#/sql/lesson/a-01|13-sql-lesson|3.2"
  "#/sql/lab|14-sql-lab|5"
  "#/math/lesson/a-01|17-math-lesson|3.6"
  "#/classical/lesson/a-01|23-classical-lesson|3.6"
  "#/viz/lesson/a-01|26-viz-lesson|3.6"
  "#/numpy/lesson/a-01|20-numpy-lesson|3.6"
  "#/dashboard|31-dashboard|3.0"
  "#/tutor|33-tutor|3.0"
  "#/assessments|32-assessments|3.0"
  "#/playground|11-playground|6"
  "#/roadmap|06-roadmap|2.6"
  "#/placement|07-placement|2.6"
  "#/projects|03-projects|2.6"
  "#/career|04-career|2.6"
  "#/labs|05-labs|2.6"
)
for r in "${DARK[@]}"; do
  IFS='|' read -r hash name wait <<< "$r"
  open_route "$hash" "$wait"
  shot "${name}-d-dark"
  collect_errors "$name-dark"
done

# ---------- 4. tablet ----------
echo "== 4. tablet =="
set_theme light
$AB set viewport 834 1120 > /dev/null 2>&1
TABLET=(
  "#/|01-home|3.0"
  "#/course|08-course|3.0"
  "#/lesson/a-01|10-lesson-py|3.4"
  "#/sql/lab|14-sql-lab|5"
  "#/math/lesson/a-01|17-math-lesson|3.6"
  "#/dashboard|31-dashboard|3.2"
  "#/explore|02-explore|2.8"
)
for r in "${TABLET[@]}"; do
  IFS='|' read -r hash name wait <<< "$r"
  open_route "$hash" "$wait"
  shot "${name}-t-light"
done

# ---------- 5. mobile ----------
echo "== 5. mobile =="
$AB set viewport 390 844 > /dev/null 2>&1
MOBILE=(
  "#/|01-home|3.0"
  "#/course|08-course|3.0"
  "#/lesson/a-01|10-lesson-py|3.4"
  "#/sql/lab|14-sql-lab|5"
  "#/math/lesson/a-01|17-math-lesson|3.6"
  "#/dashboard|31-dashboard|3.2"
  "#/explore|02-explore|2.8"
  "#/playground|11-playground|6"
  "#/tutor|33-tutor|3.0"
  "#/sql|12-sql-home|2.8"
  "#/viz/lesson/a-01|26-viz-lesson|3.6"
  "#/roadmap|06-roadmap|2.8"
)
for r in "${MOBILE[@]}"; do
  IFS='|' read -r hash name wait <<< "$r"
  open_route "$hash" "$wait"
  shot "${name}-m-light"
done
# mobile dark home + mobile nav sheet
set_theme dark
open_route "#/" 3.0
shot "01-home-m-dark"
# open mobile menu sheet
$AB eval "(() => { const b = [...document.querySelectorAll('button')].find(x => (x.getAttribute('aria-label')||'').includes('menu') || x.innerHTML.includes('M4 6h16')); if (b) { b.click(); return 'opened'; } return 'no menu button'; })()" > /dev/null 2>&1
sleep 1.2
shot "35-mobile-nav-m-dark"

echo "DONE. shots: $(ls "$OUT" | wc -l)"
echo "--- console errors ---"
cat "$ERRLOG" | head -40
