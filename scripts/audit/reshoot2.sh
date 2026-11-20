#!/bin/bash
# Re-shoot all remaining stub screenshots (hydration-aware).
set -u
cd /home/z/my-project
AB="agent-browser"
OUT="scripts/audit/shots"
shot() { $AB screenshot --full "$OUT/$1.png" > /dev/null 2>&1; echo "  [shot] $1"; }
ensure() { bash scripts/audit/ensure-server.sh > /dev/null; }
wait_content() {
  for i in $(seq 1 18); do
    n=$($AB eval "(() => { const m = document.querySelector('main'); return m ? m.innerText.replace(/\\s/g,'').length : 0; })()" 2>/dev/null | tail -1 | tr -d '"')
    [ "${n:-0}" -gt 400 ] 2>/dev/null && return 0
    sleep 1
  done
  return 1
}
cap() { # hash name vp theme
  ensure
  case "${3:-d}" in
    d) $AB set viewport 1440 900 > /dev/null 2>&1;;
    t) $AB set viewport 834 1120 > /dev/null 2>&1;;
    m) $AB set viewport 390 844 > /dev/null 2>&1;;
  esac
  if [ "${4:-light}" = "dark" ]; then t="dark"; else t="light"; fi
  $AB eval "localStorage.setItem('theme','$t')" > /dev/null 2>&1
  $AB open "http://localhost:3000/$1" > /dev/null 2>&1
  wait_content
  sleep 1.2
  shot "$2"
}

echo "== desktop light stubs =="
cap "#/" "01-home-d-light"
cap "#/assessment/cmwohrnbw002wrhfjw48gd1uh" "36-assessment-runner-d-light"
ensure
echo "== desktop dark stubs =="
cap "#/" "01-home-d-dark" d dark
cap "#/explore" "02-explore-d-dark" d dark
cap "#/projects" "03-projects-d-dark" d dark
ensure
cap "#/career" "04-career-d-dark" d dark
cap "#/labs" "05-labs-d-dark" d dark
cap "#/roadmap" "06-roadmap-d-dark" d dark
ensure
cap "#/placement" "07-placement-d-dark" d dark
cap "#/course" "08-course-d-dark" d dark
cap "#/playground" "11-playground-d-dark" d dark
ensure
cap "#/sql/lab" "14-sql-lab-d-dark" d dark
cap "#/assessments" "32-assessments-d-dark" d dark
cap "#/tutor" "33-tutor-d-dark" d dark
ensure
echo "== tablet stubs =="
cap "#/" "01-home-t-light" t
cap "#/course" "08-course-t-light" t
cap "#/lesson/a-01" "10-lesson-py-t-light" t
ensure
cap "#/sql/lab" "14-sql-lab-t-light" t
cap "#/math/lesson/a-01" "17-math-lesson-t-light" t
cap "#/explore" "02-explore-t-light" t
cap "#/dashboard" "31-dashboard-t-light" t
ensure
echo "== mobile stubs =="
cap "#/" "01-home-m-light" m
cap "#/course" "08-course-m-light" m
cap "#/lesson/a-01" "10-lesson-py-m-light" m
ensure
cap "#/math/lesson/a-01" "17-math-lesson-m-light" m
cap "#/viz/lesson/a-01" "26-viz-lesson-m-light" m
cap "#/sql/lab" "14-sql-lab-m-light" m
ensure
cap "#/explore" "02-explore-m-light" m
cap "#/roadmap" "06-roadmap-m-light" m
cap "#/sql" "12-sql-home-m-light" m
cap "#/playground" "11-playground-m-light" m
ensure
echo "== mobile dark home + nav sheet =="
cap "#/" "01-home-m-dark" m dark
$AB eval "(() => { const b = [...document.querySelectorAll('button')].find(x => (x.getAttribute('aria-label')||'') === 'Open menu'); if (b) { b.click(); return 'opened'; } return 'no menu button'; })()" > /dev/null 2>&1
sleep 1.4
shot "35-mobile-nav-m-dark"
echo "DONE reshoot2"
