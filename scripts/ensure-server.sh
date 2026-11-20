#!/usr/bin/env bash
# Ensure the dev server is up; restart it if it has died. Waits for HTTP 200.
cd /home/z/my-project
code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 http://localhost:3000/ 2>/dev/null)
if [ "$code" != "200" ]; then
  pkill -f "bun run dev" 2>/dev/null
  pkill -f "next dev" 2>/dev/null
  sleep 1
  (nohup bash -c 'bun run dev' > /tmp/dev.log 2>&1 &)
  for i in $(seq 1 30); do
    sleep 2
    code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 5 http://localhost:3000/ 2>/dev/null)
    if [ "$code" = "200" ]; then break; fi
  done
fi
echo "server: $code"
