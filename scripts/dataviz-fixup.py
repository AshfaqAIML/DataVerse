#!/usr/bin/env python3
"""fixup — remaining raw palette sites after the first dataviz sweep."""
import sys
from pathlib import Path

ROOT = Path("/home/z/my-project/src/components")

PLAN = {
    "dataviz/lesson.tsx": [
        ("hover:border-teal-500", "hover:border-viz-10/60", 3),
        ("text-teal-600 dark:text-teal-300", "text-viz-10", 3),
    ],
    "dataviz/part.tsx": [
        ("hover:text-teal-700 dark:text-teal-300", "hover:text-viz-10", 2),
    ],
}

failed = False
for rel, pairs in PLAN.items():
    path = ROOT / rel
    text = path.read_text()
    for old, new, expected in pairs:
        count = text.count(old)
        if count != expected:
            print(f"MISMATCH {rel}: expected {expected}, found {count} :: {old[:80]}")
            failed = True
            continue
        text = text.replace(old, new)
    path.write_text(text)
    print(f"OK {rel}")
sys.exit(1 if failed else 0)
