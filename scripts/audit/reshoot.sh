#!/bin/bash
# Re-shoot content routes with hydration-aware waits.
set -u
cd /home/z/my-project
AB="agent-browser"
OUT="scripts/audit/shots"
mkdir -p "$OUT"

shot() { $AB screenshot --full "$OUT/$1.png" > /dev/null 2>&1; echo "  [shot] $1"; }
ensure() { bash scripts/audit/ensure-server.sh > /dev/null; }

wait_content() { # wait until main has real content, max ~18s
  for i in $(seq 1 18); do
    n=$($AB eval "(() => { const m = document.querySelector('main'); return m ? m.innerText.replace(/\\s/g,'').length : 0; })()" 2>/dev/null | tail -1 | tr -d '"')
    [ "${n:-0}" -gt 400 ] 2>/dev/null && return 0
    sleep 1
  done
  return 1
}

capture() { # hash name
  ensure
  $AB set viewport 1440 900 > /dev/null 2>&1
  $AB open "http://localhost:3000/$1" > /dev/null 2>&1
  wait_content
  sleep 1.2
  shot "$2"
}

echo "== batch 1: python + parts =="
capture "#/lesson/a-01" "10-lesson-py-d-light"
capture "#/part/a" "09-part-a-d-light"
capture "#/playground" "11-playground-d-light"
ensure
echo "== batch 2: sql =="
capture "#/sql" "12-sql-home-d-light"
capture "#/sql/lesson/a-01" "13-sql-lesson-d-light"
capture "#/sql/lab" "14-sql-lab-d-light"
capture "#/sql/cases" "15-sql-cases-d-light"
ensure
echo "== batch 3: math =="
capture "#/math" "16-math-home-d-light"
capture "#/math/lesson/a-01" "17-math-lesson-d-light"
capture "#/math/diagnostic" "18-math-diagnostic-d-light"
ensure
echo "== batch 4: numpy =="
capture "#/numpy" "19-numpy-home-d-light"
capture "#/numpy/lesson/a-01" "20-numpy-lesson-d-light"
ensure
echo "== batch 5: classical + viz =="
capture "#/classical" "22-classical-home-d-light"
capture "#/classical/lesson/a-01" "23-classical-lesson-d-light"
ensure
capture "#/viz" "25-viz-home-d-light"
capture "#/viz/lesson/a-01" "26-viz-lesson-d-light"
ensure
echo "== batch 6: heavy playgrounds (one at a time) =="
capture "#/numpy/playground" "21-numpy-playground-d-light"
ensure
capture "#/classical/lab" "24-classical-lab-d-light"
ensure
capture "#/viz/playground" "27-viz-playground-d-light"
ensure
echo "== batch 7: dark lesson set =="
$AB eval "localStorage.setItem('theme','dark')" > /dev/null 2>&1
for r in "#/lesson/a-01|10-lesson-py" "#/sql/lesson/a-01|13-sql-lesson" "#/math/lesson/a-01|17-math-lesson" "#/classical/lesson/a-01|23-classical-lesson" "#/viz/lesson/a-01|26-viz-lesson" "#/numpy/lesson/a-01|20-numpy-lesson"; do
  hash="${r%%|*}"; name="${r##*|}"
  capture "$hash" "${name}-d-dark"
  ensure
done
$AB eval "localStorage.setItem('theme','light')" > /dev/null 2>&1
echo "== batch 8: remaining light =="
capture "#/roadmap" "06-roadmap-d-light"
capture "#/placement" "07-placement-d-light"
ensure
capture "#/career" "04-career-d-light"
capture "#/projects" "03-projects-d-light"
capture "#/labs" "05-labs-d-light"
capture "#/dap" "28-dap-home-d-light"
ensure
capture "#/school/programming" "29-school-d-light"
capture "#/subject/python" "30-subject-d-light"
echo "DONE reshoot"
