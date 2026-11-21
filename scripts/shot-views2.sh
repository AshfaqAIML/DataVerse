#!/usr/bin/env bash
# Screenshot every SPA view in light+dark at desktop using the in-app toggle.
# Verifies server health between views, restarts if needed.
set -u
cd /home/z/my-project
VIEWS=(dashboard labs visuals playground sql/lab sql/cases numpy/playground assessments placement math/diagnostic tutor roadmap explore projects career dap docs math sql numpy classical course study)
OUT=/tmp/render/views2
mkdir -p $OUT

health() { curl -s -o /dev/null -m 8 -w "%{http_code}" http://localhost:3000/ ; }
restart() {
  echo "  [server down - restarting]"
  (nohup bun run dev > /dev/null 2>&1 &)
  for i in $(seq 1 30); do sleep 3; [ "$(health)""X" = "200X" ] && return 0; done
  return 1
}

[ "$(health)""X" = "200X" ] || restart

for v in "${VIEWS[@]}"; do
  name="${v//\//_}"
  agent-browser open "http://localhost:3000/#/$v" >/dev/null 2>&1
  agent-browser wait 4000 >/dev/null 2>&1
  # make sure light first
  state=$(agent-browser eval "document.documentElement.classList.contains('dark') ? 'dark':'light'" 2>/dev/null | tail -1)
  if [ "$state" = "dark" ]; then
    agent-browser find role button click --name "Toggle dark mode" >/dev/null 2>&1
    agent-browser wait 800 >/dev/null 2>&1
  fi
  agent-browser screenshot "$OUT/${name}-light.png" >/dev/null 2>&1
  # toggle to dark
  agent-browser find role button click --name "Toggle dark mode" >/dev/null 2>&1
  agent-browser wait 800 >/dev/null 2>&1
  agent-browser screenshot "$OUT/${name}-dark.png" >/dev/null 2>&1
  echo "shot $name  [health $(health)]"
done
echo DONE
