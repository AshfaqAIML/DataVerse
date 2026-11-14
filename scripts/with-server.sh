#!/bin/bash
# Runs the production server + an agent-browser smoke test in ONE call
# (the sandbox reaps all processes between tool calls).
cd /home/z/my-project
env NODE_ENV=production bun .next/standalone/server.js > server.log 2>&1 &
SERVER_PID=$!
for i in $(seq 1 30); do
  curl -s -o /dev/null -m 2 http://localhost:3000/ && break
  sleep 0.5
done
echo "server ready (pid $SERVER_PID)"
eval "$@"
kill $SERVER_PID 2>/dev/null
echo "(server stopped)"
