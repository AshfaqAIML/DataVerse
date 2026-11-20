#!/bin/bash
# Ensure dev server is up; restart if down.
cd /home/z/my-project
code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 http://localhost:3000/ 2>/dev/null)
if [ "$code" != "200" ]; then
  pkill -f "next dev" 2>/dev/null
  (nohup bun run dev > /dev/null 2>&1 &)
  for i in $(seq 1 30); do
    sleep 2
    code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 http://localhost:3000/ 2>/dev/null)
    [ "$code" = "200" ] && break
  done
fi
echo "server: $code"
