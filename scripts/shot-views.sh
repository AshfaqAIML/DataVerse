#!/usr/bin/env bash
# Screenshot every SPA view in light+dark at desktop, scan for large black areas
set -u
VIEWS=(dashboard labs visuals playground sql/lab sql/cases numpy/playground assessments placement math/diagnostic tutor roadmap explore projects career dap docs math sql numpy classical course study)
mkdir -p /tmp/render/views
for theme in light dark; do
  for v in "${VIEWS[@]}"; do
    name="${v//\//_}"
    agent-browser eval "localStorage.setItem('theme','$theme'); 'ok'" >/dev/null 2>&1
    agent-browser open "http://localhost:3000/#/$v" >/dev/null 2>&1
    agent-browser wait 3500 >/dev/null 2>&1
    agent-browser screenshot "/tmp/render/views/${name}-${theme}.png" >/dev/null 2>&1
    echo "shot ${name}-${theme}"
  done
done
echo DONE
