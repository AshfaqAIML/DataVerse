#!/bin/bash
# Round 31 QA wrapper v5 — memory-stable production QA.
#
# The platform preview runs `scripts/serve.sh`, which restarts and RE-WARMS
# `next dev` whenever it dies; under QA load that warmup cycle (Turbopack
# ~2.5GB) collides with the standalone + Chromium and OOM-kills everything.
# Fix: FREEZE the dev tree (SIGSTOP right after respawn, ~70MB held) for the
# duration of the QA run and SIGCONT it afterwards. The QA server itself is
# the production standalone on :3100, restarted by a process-scoped watchdog.
# Usage: bash scripts/tmp/qa-r31-run.sh <script.cjs> [args...]
cd /home/z/my-project

freeze_dev() {
  # unfreeze anything left over from a previous run
  pkill -CONT -f "next dev" 2>/dev/null
  pkill -CONT -f "next-server" 2>/dev/null
  pkill -CONT -f "postcss.js" 2>/dev/null
  # kill the current dev tree (dev parent, next-server child, postcss)
  pkill -KILL -f "next dev -p 3000" 2>/dev/null
  pkill -KILL -f "next-server" 2>/dev/null
  pkill -KILL -f "postcss.js" 2>/dev/null
  sleep 1
  # serve.sh respawns within seconds: catch the fresh tree and STOP it
  # before its homepage warmup compiles
  for i in $(seq 1 20); do
    NEW=$(pgrep -f "next dev -p 3000" 2>/dev/null | head -1)
    if [ -n "$NEW" ]; then
      kill -STOP $NEW 2>/dev/null
      for c in $(pgrep -P $NEW 2>/dev/null); do
        kill -STOP $c 2>/dev/null
        for gc in $(pgrep -P $c 2>/dev/null); do kill -STOP $gc 2>/dev/null; done
      done
      # next-server may appear a beat after the parent: freeze it too
      sleep 1
      for c in $(pgrep -P $NEW 2>/dev/null); do kill -STOP $c 2>/dev/null; for gc in $(pgrep -P $c 2>/dev/null); do kill -STOP $gc 2>/dev/null; done; done
      echo "(dev tree frozen at pid $NEW)" >> /tmp/qa-watchdog.log
      return 0
    fi
    sleep 1
  done
  echo "(no dev tree to freeze)" >> /tmp/qa-watchdog.log
}
thaw_dev() {
  pkill -CONT -f "next dev" 2>/dev/null
  pkill -CONT -f "next-server" 2>/dev/null
  pkill -CONT -f "postcss.js" 2>/dev/null
}
freeze_dev

kill_all_next() {
  pkill -f "node server.js" 2>/dev/null
  sleep 1
}
kill_all_next

cd .next/standalone
PORT=3100 HOSTNAME=127.0.0.1 nohup node server.js > /tmp/standalone-r31.log 2>&1 &
SRV=$!

wait_up() {
  for i in $(seq 1 40); do
    code=$(curl -s -o /dev/null -m 3 -w "%{http_code}" http://127.0.0.1:3100/ 2>/dev/null)
    [ "$code" = "200" ] && return 0
    sleep 1
  done
  return 1
}

if ! wait_up; then echo "FATAL: standalone did not start"; cat /tmp/standalone-r31.log; kill_all_next; thaw_dev; exit 2; fi
echo "standalone up (pid $SRV)"

# watchdog: our server only — process-scoped, tolerant of slow big-chunk
# responses (restart after 4 consecutive unresponsive checks)
(
  misses=0
  while true; do
    alive=1
    [ -d /proc/$SRV ] || alive=0
    code=$(curl -s -o /dev/null -m 8 -w "%{http_code}" http://127.0.0.1:3100/ 2>/dev/null)
    if [ "$code" = "200" ]; then misses=0; else misses=$((misses+1)); fi
    if [ "$alive" = "0" ] || [ "$misses" -ge 4 ]; then
      kill $SRV 2>/dev/null
      pkill -P $SRV 2>/dev/null
      pkill -f "node server.js" 2>/dev/null
      sleep 1
      cd /home/z/my-project/.next/standalone
      PORT=3100 HOSTNAME=127.0.0.1 nohup node server.js > /tmp/standalone-r31.log 2>&1 &
      SRV=$!
      misses=0
      echo "(watchdog restarted server pid $SRV at $(date +%H:%M:%S))" >> /tmp/qa-watchdog.log
      cd /home/z/my-project
      wait_up || true
    fi
    sleep 3
  done
) &
DOG=$!

cd /home/z/my-project
node "$@"
QA_EXIT=$?
kill $DOG 2>/dev/null
kill $SRV 2>/dev/null
pkill -P $SRV 2>/dev/null
pkill -f "node server.js" 2>/dev/null
thaw_dev
echo "server stopped, dev thawed; qa exit: $QA_EXIT"
exit $QA_EXIT
