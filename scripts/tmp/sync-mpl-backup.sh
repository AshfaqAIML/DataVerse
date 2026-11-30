#!/bin/bash
# Sync all Round-13 (matplotlib) artifacts to the recycle-surviving /tmp backup.
set -e
B=/tmp/my-project
mkdir -p $B/src/content $B/src/components $B/src/lib $B/scripts/tmp $B/agent-ctx $B/src/components/routes $B/src/app $B/src/components/playground
cp -r /home/z/my-project/src/content/matplotlib $B/src/content/
cp -r /home/z/my-project/src/components/mpl $B/src/components/
cp -r /home/z/my-project/src/lib/mplcourse $B/src/lib/
cp /home/z/my-project/src/components/routes/matplotlib.tsx /home/z/my-project/src/components/routes/route-types.ts $B/src/components/routes/
cp /home/z/my-project/src/app/page.tsx $B/src/app/
cp /home/z/my-project/src/components/playground/PythonPlayground.tsx $B/src/components/playground/
cp /home/z/my-project/scripts/verify-mpl-outputs.ts $B/scripts/
cp /home/z/my-project/scripts/tmp/extract-mpl-colormaps.py /home/z/my-project/scripts/tmp/gen-mpl-colormaps.ts $B/scripts/tmp/ 2>/dev/null || true
cp /home/z/my-project/agent-ctx/MPL-AUTHORING-BRIEF.md $B/agent-ctx/
# pandas recovery pieces (in case of another rollback)
cp /home/z/my-project/src/content/pandas/part-{a,b,d,e,g}.ts $B/src/content/pandas/ 2>/dev/null || true
cp /home/z/my-project/src/components/pandas/{FrameViz,blocks,lesson,part,playground-page,quiz}.tsx $B/src/components/pandas/ 2>/dev/null || true
cp /home/z/my-project/src/lib/pandascourse/{progress,vizlogic}.ts $B/src/lib/pandascourse/ 2>/dev/null || true
cp /home/z/my-project/src/components/academy/preview.tsx $B/src/components/academy/ 2>/dev/null || true
echo "backup synced: $(ls $B/src/content/matplotlib | wc -l) parts"
