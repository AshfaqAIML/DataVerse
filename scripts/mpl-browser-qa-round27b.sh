#!/usr/bin/env bash
# Round 27 QA part B — the dark theme properly applied (the class on the
# document element, the mechanism Round 26 used) for all four lessons.
set -u
cd /home/z/my-project

OUT=scratch/mpl-qa-round27
agent-browser close >/dev/null 2>&1 || true

PORT=3127
code=000
for i in $(seq 1 30); do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:$PORT/" 2>/dev/null || true)
  [ "$code" = "200" ] && break
  sleep 1
done
echo "server: $code"

agent-browser open "http://127.0.0.1:$PORT/?fresh=27b#/matplotlib" >/dev/null 2>&1
sleep 5

snap_dark () {
  agent-browser eval "location.hash = '$2'; 'nav'" >/dev/null 2>&1
  sleep "${3:-4}"
  agent-browser eval "document.documentElement.classList.add('dark'); 'dark'" >/dev/null 2>&1
  sleep 1
  agent-browser screenshot "$OUT/$1.png" >/dev/null 2>&1
  echo "captured $1"
}

snap_dark 15-lesson-mp62-dark2  "#/matplotlib/lesson/mp-62" 4
snap_dark 16-lesson-mp63-dark2  "#/matplotlib/lesson/mp-63" 4
snap_dark 17-lesson-mp64-dark2  "#/matplotlib/lesson/mp-64" 4
snap_dark 18-lesson-mp65-dark2  "#/matplotlib/lesson/mp-65" 4
snap_dark 19-part-o-dark2       "#/matplotlib/part/O" 3
snap_dark 20-home-dark2         "#/matplotlib" 2

echo "PART B DONE"
