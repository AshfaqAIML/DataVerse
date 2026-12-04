#!/bin/bash
# Round 31 production build — Round 30's OOM protocol with a respawn guard:
# while the build runs, any auto-respawned `next dev` is killed immediately
# so the build keeps the memory it needs.
cd /home/z/my-project

pkill -f "next dev" 2>/dev/null
pkill -f "next-server" 2>/dev/null
sleep 2

export NODE_OPTIONS=--max-old-space-size=2200
npx next build --experimental-debug-memory-usage > /tmp/build-r31.log 2>&1 &
BUILD_PID=$!

while kill -0 $BUILD_PID 2>/dev/null; do
  sleep 5
  # kill any respawned dev server while the build owns the machine
  pkill -f "next dev -p 3000" 2>/dev/null
  pkill -f "next-server (v16" 2>/dev/null
done

wait $BUILD_PID
EXIT=$?
echo "build exit: $EXIT"
tail -6 /tmp/build-r31.log
exit $EXIT
