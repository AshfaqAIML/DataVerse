#!/usr/bin/env bash
# Round 14 Matplotlib Part C browser QA against the PRODUCTION server.
#
# Same doctrine as Round 13: the 4 GB sandbox cannot finish a cold dev
# compile, so QA runs against the standalone production build, which is
# exactly the artifact users receive. SPA rules: open ONCE, navigate by
# location.hash afterwards.
set -u
cd /home/z/my-project

OUT=scratch/mpl-qa-round14
rm -rf "$OUT"
mkdir -p "$OUT"

PORT=3111
NODE_ENV=production PORT=$PORT HOSTNAME=127.0.0.1 bun .next/standalone/server.js >/tmp/mpl-qa14-server.log 2>&1 &
SRV=$!

code=000
for i in $(seq 1 30); do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:$PORT/" 2>/dev/null || true)
  [ "$code" = "200" ] && break
  sleep 1
done
echo "production server: $code (after ${i}s)"
[ "$code" != "200" ] && { cat /tmp/mpl-qa14-server.log; exit 1; }

go () { agent-browser eval "location.hash = '$1'; 'nav'" >/dev/null 2>&1; }

snap () {
  go "$2"
  sleep "${3:-3}"
  agent-browser screenshot "$OUT/$1.png" >/dev/null 2>&1
  echo "captured $1"
}

agent-browser open "http://127.0.0.1:$PORT/#/matplotlib" >/dev/null 2>&1
sleep 4
agent-browser screenshot "$OUT/01-home-light.png" >/dev/null 2>&1
echo "captured 01-home-light"

# --- Part C views -----------------------------------------------------
snap 02-part-c-light       "#/matplotlib/part/C" 3
snap 03-lesson-mp09-light  "#/matplotlib/lesson/mp-09" 3
snap 04-lesson-mp10-light  "#/matplotlib/lesson/mp-10" 3
snap 05-lesson-mp11-light  "#/matplotlib/lesson/mp-11" 3
snap 06-lesson-mp12-light  "#/matplotlib/lesson/mp-12" 3
snap 07-lesson-mp13-light  "#/matplotlib/lesson/mp-13" 3
snap 08-lesson-mp14-light  "#/matplotlib/lesson/mp-14" 3

# --- regression: Parts A and B still live ------------------------------
snap 09-lesson-mp01-light  "#/matplotlib/lesson/mp-01" 3
snap 10-lesson-mp05-light  "#/matplotlib/lesson/mp-05" 3
snap 11-lesson-mp08-light  "#/matplotlib/lesson/mp-08" 3
snap 12-lab-light          "#/matplotlib/lab" 3
snap 13-subject-light      "#/subject/matplotlib" 3

echo "--- page errors so far ---"
agent-browser errors 2>&1 | tail -4 || true

# --- dark theme --------------------------------------------------------
go "#/matplotlib/lesson/mp-10"
sleep 3
agent-browser eval "document.documentElement.classList.add('dark'); 'dark'" >/dev/null 2>&1
sleep 1
agent-browser screenshot "$OUT/14-lesson-mp10-dark.png" >/dev/null 2>&1
echo "captured 14-lesson-mp10-dark"
go "#/matplotlib/part/C"
sleep 2
agent-browser screenshot "$OUT/15-part-c-dark.png" >/dev/null 2>&1
echo "captured 15-part-c-dark"

# --- mobile ------------------------------------------------------------
agent-browser eval "document.documentElement.classList.remove('dark'); 'light'" >/dev/null 2>&1
agent-browser set viewport 390 844 >/dev/null 2>&1
snap 16-home-mobile         "#/matplotlib" 3
snap 17-lesson-mp14-mobile  "#/matplotlib/lesson/mp-14" 3
snap 18-lab-mobile          "#/matplotlib/lab" 3
agent-browser set viewport 1440 900 >/dev/null 2>&1

# --- interactivity probes ----------------------------------------------
# probe 1: the scale explorer in mp-10 (switch to log)
go "#/matplotlib/lesson/mp-10"
sleep 3
agent-browser find text "log" click >/dev/null 2>&1 && echo "scale: clicked log"
sleep 1
agent-browser screenshot "$OUT/19-scale-log.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -qi "decade" \
  && echo "scale explorer note mentions decades after log switch" \
  || echo "note check: no decade text found (inspect manually)"

# probe 2: the coordinates explorer in mp-14 renders with its three systems
go "#/matplotlib/lesson/mp-14"
sleep 3
agent-browser get text "body" 2>/dev/null | grep -qi "data coordinates" \
  && echo "coordinates explorer present" \
  || echo "MISSING coordinates explorer text"

# probe 3: real in-browser execution — run the mp-11 tryIt (Pyodide + agg)
agent-browser find text "Run" click >/dev/null 2>&1 && echo "tryIt: clicked Run (engine loading)"
for i in $(seq 1 45); do
  agent-browser get text "body" 2>/dev/null | grep -q "top hidden" && break
  sleep 2
done
agent-browser get text "body" 2>/dev/null | grep -q "top hidden" \
  && echo "tryIt RAN in browser and printed its audit (top hidden...)" \
  || echo "tryIt output not found — check engine load"
agent-browser screenshot "$OUT/20-tryit-executed.png" >/dev/null 2>&1

echo "--- final page errors ---"
agent-browser errors 2>&1 | tail -6 || true

kill $SRV 2>/dev/null
echo "QA capture complete"
