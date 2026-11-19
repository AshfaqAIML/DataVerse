#!/bin/bash
# dev-serve.sh — start the Next dev server, wait for readiness, run a command,
# then stop the server. The sandbox reaps processes between tool calls, so all
# server-dependent verification must happen inside ONE call (same pattern as
# scripts/with-server.sh).
#
#   bash scripts/dev-serve.sh '<shell command>'
set -u
cd /home/z/my-project

# start dev server (own process group so we can clean it up fully)
setsid bash -c 'bun run dev' > /dev/null 2>&1 < /dev/null &
SERVER_PGID=$!

cleanup() {
  kill -TERM -- -$SERVER_PGID 2>/dev/null
  sleep 1
  kill -KILL -- -$SERVER_PGID 2>/dev/null
}
trap cleanup EXIT

# wait for readiness (up to 120s)
for i in $(seq 1 120); do
  code=$(curl -s -o /dev/null -w "%{http_code}" -m 3 http://localhost:3000/ 2>/dev/null)
  if [ "$code" = "200" ]; then
    echo "[dev-serve] server ready after ${i}s"
    break
  fi
  sleep 1
done

if [ "${code:-}" != "200" ]; then
  echo "[dev-serve] SERVER FAILED TO START — dev.log tail:"
  tail -30 dev.log
  exit 1
fi

# run the payload
eval "$@"
exit $?
