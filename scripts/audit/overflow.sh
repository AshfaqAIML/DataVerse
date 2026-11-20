#!/bin/bash
# Overflow & clipping detector — loads each route, reports horizontal scroll,
# elements exceeding viewport, and console errors.
set -u
cd /home/z/my-project
AB="agent-browser"
$AB set viewport 1440 900 > /dev/null 2>&1
$AB eval "localStorage.setItem('theme','light')" > /dev/null 2>&1

check() { # hash label
  $AB open "http://localhost:3000/$1" > /dev/null 2>&1
  sleep "${3:-2.8}"
  res=$($AB eval "
(() => {
  const doc = document.documentElement;
  const vw = doc.clientWidth;
  const overflowX = doc.scrollWidth - vw;
  const offenders = [];
  if (overflowX > 1) {
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.width > 4 && (r.right > vw + 8 || r.left < -8) && !el.closest('[data-allow-overflow]')) {
        const cls = (el.className && typeof el.className === 'string') ? el.className.split(' ').slice(0,3).join('.') : '';
        offenders.push(el.tagName + '.' + cls + ' left=' + Math.round(r.left) + ' right=' + Math.round(r.right));
        if (offenders.length >= 4) break;
      }
    }
  }
  return JSON.stringify({overflowX, vw, offenders});
})()" 2>/dev/null | tail -1)
  echo "$2 :: $res"
}

for r in "#/|home" "#/explore|explore" "#/projects|projects" "#/career|career" "#/labs|labs" "#/roadmap|roadmap" "#/placement|placement" \
  "#/course|course" "#/part/a|part-a" "#/lesson/a-01|lesson-py" "#/playground|playground" \
  "#/sql|sql-home" "#/sql/lesson/a-01|sql-lesson" "#/sql/lab|sql-lab" "#/sql/cases|sql-cases" \
  "#/math|math-home" "#/math/lesson/a-01|math-lesson" "#/math/diagnostic|math-diag" \
  "#/numpy|numpy-home" "#/numpy/lesson/a-01|numpy-lesson" "#/numpy/playground|numpy-play" \
  "#/classical|classical-home" "#/classical/lesson/a-01|classical-lesson" "#/classical/lab|classical-lab" \
  "#/viz|viz-home" "#/viz/lesson/a-01|viz-lesson" "#/viz/playground|viz-play" \
  "#/dap|dap-home" "#/school/programming|school" "#/subject/python|subject" \
  "#/dashboard|dashboard" "#/assessments|assessments" "#/tutor|tutor" "#/roadmap|roadmap2"; do
  hash="${r%%|*}"; label="${r##*|}"
  check "$hash" "$label"
done

# --- mobile overflow (390px) ---
echo "=== mobile 390 ==="
$AB set viewport 390 844 > /dev/null 2>&1
for r in "#/|home" "#/course|course" "#/lesson/a-01|lesson-py" "#/math/lesson/a-01|math-lesson" "#/sql/lab|sql-lab" "#/viz/lesson/a-01|viz-lesson" "#/dashboard|dashboard" "#/explore|explore" "#/roadmap|roadmap" "#/tutor|tutor"; do
  hash="${r%%|*}"; label="${r##*|}"
  check "$hash" "m-$label"
done

# --- tablet overflow (834px) ---
echo "=== tablet 834 ==="
$AB set viewport 834 1120 > /dev/null 2>&1
for r in "#/|home" "#/course|course" "#/lesson/a-01|lesson-py" "#/math/lesson/a-01|math-lesson" "#/sql/lab|sql-lab" "#/dashboard|dashboard"; do
  hash="${r%%|*}"; label="${r##*|}"
  check "$hash" "t-$label"
done
echo "=== console errors across session ==="
$AB errors 2>/dev/null | head -20
