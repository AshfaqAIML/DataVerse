#!/usr/bin/env bash
# Resilient view scan: every SPA view, light+dark, with memory sampling.
cd /home/z/my-project
VIEWS=(dashboard labs visuals playground sql/lab sql/cases numpy/playground assessments placement math/diagnostic tutor roadmap explore projects career dap docs math sql numpy classical course study)
OUT=/tmp/render/views3
mkdir -p $OUT
MEMLOG=/tmp/render/views3-mem.log
: > $MEMLOG

for v in "${VIEWS[@]}"; do
  name="${v//\//_}"
  agent-browser open "http://localhost:3000/#/$v" >/dev/null 2>&1
  agent-browser wait 4000 >/dev/null 2>&1
  state=$(agent-browser eval "document.documentElement.classList.contains('dark') ? 'dark':'light'" 2>/dev/null | tail -1)
  if [ "$state" = "dark" ]; then
    agent-browser find role button click --name "Toggle dark mode" >/dev/null 2>&1
    agent-browser wait 800 >/dev/null 2>&1
  fi
  agent-browser screenshot "$OUT/${name}-light.png" >/dev/null 2>&1
  agent-browser find role button click --name "Toggle dark mode" >/dev/null 2>&1
  agent-browser wait 800 >/dev/null 2>&1
  agent-browser screenshot "$OUT/${name}-dark.png" >/dev/null 2>&1
  code=$(curl -s -o /dev/null -m 8 -w "%{http_code}" http://localhost:3000/)
  rss=$(ps -o rss= -p "$(ss -ltnp 2>/dev/null | grep ':3000 ' | grep -o 'pid=[0-9]*' | head -1 | cut -d= -f2)" 2>/dev/null | awk '{printf "%.0fMB", $1/1024}')
  echo "$(date +%H:%M:%S) $name health=$code server_rss=$rss" | tee -a $MEMLOG
done
echo SCAN_DONE
