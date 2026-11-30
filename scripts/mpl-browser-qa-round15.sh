#!/usr/bin/env bash
# Round 15 Matplotlib Part D browser QA against the PRODUCTION server.
#
# Same doctrine as Rounds 13-14: the 4 GB sandbox cannot finish a cold dev
# compile, so QA runs against the standalone production build, which is
# exactly the artifact users receive. SPA rules: open ONCE, navigate by
# location.hash afterwards.
set -u
cd /home/z/my-project

OUT=scratch/mpl-qa-round15
rm -rf "$OUT"
mkdir -p "$OUT"

PORT=3112
NODE_ENV=production PORT=$PORT HOSTNAME=127.0.0.1 bun .next/standalone/server.js >/tmp/mpl-qa15-server.log 2>&1 &
SRV=$!

code=000
for i in $(seq 1 30); do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:$PORT/" 2>/dev/null || true)
  [ "$code" = "200" ] && break
  sleep 1
done
echo "production server: $code (after ${i}s)"
[ "$code" != "200" ] && { cat /tmp/mpl-qa15-server.log; exit 1; }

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

# --- Part D views ------------------------------------------------------
snap 02-part-d-light       "#/matplotlib/part/D" 3
snap 03-lesson-mp15-light  "#/matplotlib/lesson/mp-15" 3
snap 04-lesson-mp16-light  "#/matplotlib/lesson/mp-16" 4
snap 05-lesson-mp17-light  "#/matplotlib/lesson/mp-17" 4
snap 06-lesson-mp18-light  "#/matplotlib/lesson/mp-18" 3

# --- regression: Parts A-C still live -----------------------------------
snap 07-lesson-mp01-light  "#/matplotlib/lesson/mp-01" 3
snap 08-lesson-mp09-light  "#/matplotlib/lesson/mp-09" 3
snap 09-lesson-mp12-light  "#/matplotlib/lesson/mp-12" 3
snap 10-lab-light          "#/matplotlib/lab" 4
snap 11-subject-light      "#/subject/matplotlib" 3

echo "--- page errors so far ---"
agent-browser errors 2>&1 | tail -4 || true

# --- dark theme ---------------------------------------------------------
go "#/matplotlib/lesson/mp-17"
sleep 3
agent-browser eval "document.documentElement.classList.add('dark'); 'dark'" >/dev/null 2>&1
sleep 1
agent-browser screenshot "$OUT/12-lesson-mp17-dark.png" >/dev/null 2>&1
echo "captured 12-lesson-mp17-dark"
go "#/matplotlib/part/D"
sleep 2
agent-browser screenshot "$OUT/13-part-d-dark.png" >/dev/null 2>&1
echo "captured 13-part-d-dark"

# --- mobile --------------------------------------------------------------
agent-browser eval "document.documentElement.classList.remove('dark'); 'light'" >/dev/null 2>&1
agent-browser set viewport 390 844 >/dev/null 2>&1
snap 14-home-mobile         "#/matplotlib" 3
snap 15-lesson-mp18-mobile  "#/matplotlib/lesson/mp-18" 3
snap 16-lab-mobile          "#/matplotlib/lab" 3
agent-browser set viewport 1440 900 >/dev/null 2>&1

# --- interactivity probes -------------------------------------------------
# probe 1: the colormap explorer in mp-16 (switch to jet)
go "#/matplotlib/lesson/mp-16"
sleep 4
agent-browser find text "jet" click >/dev/null 2>&1 && echo "colormap: clicked jet"
sleep 1
agent-browser screenshot "$OUT/17-colormap-jet.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -qi "misc" \
  && echo "colormap explorer shows jet family note" \
  || echo "family note check: inspect manually"

# probe 2: the NEW norm explorer in mp-17 (switch to two-slope)
go "#/matplotlib/lesson/mp-17"
sleep 4
agent-browser find text "Two-slope (TwoSlopeNorm)" click >/dev/null 2>&1 && echo "norm: clicked two-slope"
sleep 1
agent-browser screenshot "$OUT/18-norm-twoslope.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -qi "pinned at" \
  && echo "norm explorer shows the pinned center note" \
  || echo "center note: inspect manually"
# switch to log and look for the bad/masked tagging
agent-browser find text "Log (LogNorm)" click >/dev/null 2>&1 && echo "norm: clicked log"
sleep 1
agent-browser screenshot "$OUT/19-norm-log.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -qi "masked" \
  && echo "norm explorer flags masked values under log" \
  || echo "masked flags: inspect manually"

# probe 3: the colorblind explorer in mp-18 (grayscale print test)
go "#/matplotlib/lesson/mp-18"
sleep 4
agent-browser find text "Grayscale (print test)" click >/dev/null 2>&1 && echo "cvd: clicked grayscale"
sleep 1
agent-browser screenshot "$OUT/20-cvd-grayscale.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -qi "Okabe-Ito" \
  && echo "colorblind explorer present with palettes" \
  || echo "palette check: inspect manually"

# probe 4: real in-browser execution — run the mp-16 family gallery demo
go "#/matplotlib/lesson/mp-16"
sleep 3
agent-browser find text "Run this figure" click >/dev/null 2>&1 && echo "demo: clicked Run (engine loading)"
for i in $(seq 1 60); do
  agent-browser get text "body" 2>/dev/null | grep -q "field range:" && break
  sleep 2
done
agent-browser get text "body" 2>/dev/null | grep -q "field range:" \
  && echo "plotDemo RAN in browser and printed its inspection (field range...)" \
  || echo "demo output not found — check engine load"
agent-browser screenshot "$OUT/21-demo-executed.png" >/dev/null 2>&1

# probe 5: exercise auto-grading end-to-end (mpd-b1)
go "#/matplotlib/part/D"
sleep 2
agent-browser find text "Decode a hex code by hand" click >/dev/null 2>&1
sleep 3
agent-browser find text "Check" click >/dev/null 2>&1 && echo "exercise: clicked Check with starter code"
for i in $(seq 1 60); do
  agent-browser get text "body" 2>/dev/null | grep -qi "decoded\|not quite\|mismatch\|does not match" && break
  sleep 2
done
agent-browser screenshot "$OUT/22-exercise-starter-check.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -qi "decoded" \
  && echo "starter printed its placeholder (honest pre-TODO state)" \
  || echo "starter output check: inspect manually"
agent-browser find text "Show solution" click >/dev/null 2>&1 && echo "exercise: revealed solution"
sleep 2
agent-browser find text "Check" click >/dev/null 2>&1 && echo "exercise: clicked Check with solution"
for i in $(seq 1 60); do
  agent-browser get text "body" 2>/dev/null | grep -qi "solved\|match\|passed" && break
  sleep 2
done
agent-browser screenshot "$OUT/23-exercise-solved.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -qi "solved" \
  && echo "exercise auto-grading PASSED end-to-end (solved badge)" \
  || echo "solved badge check: inspect manually"

echo "--- final page errors ---"
agent-browser errors 2>&1 | tail -6 || true

kill $SRV 2>/dev/null
echo "QA capture complete"
