#!/usr/bin/env python3
"""numpy AA-contrast fixup — cyan button fills move 600→700 (white text needs
>=4.5:1; cyan-600 #0E8FA8 measures 3.85:1, cyan-700 #0C7488 measures 5.45:1),
text accents move to 700/300 pairs. Progress-bar fills stay at 500/600 (UI
components need only 3:1)."""
import sys
from pathlib import Path

ROOT = Path("/home/z/my-project/src/components/numpy")
FILES = sorted(ROOT.glob("*.tsx"))

PAIRS = [
    # primary CTA buttons
    ("bg-cyan-600 px-6 py-3 text-sm font-semibold text-white hover:bg-cyan-700",
     "bg-cyan-700 px-6 py-3 text-sm font-semibold text-white hover:bg-cyan-800", 1),
    # smaller solid buttons / active states with white text
    ("bg-cyan-600 text-white", "bg-cyan-700 text-white", None),
    # remaining hovers follow the fill
    ("hover:bg-cyan-700", "hover:bg-cyan-800", None),
    # text accents (links, emphasis) — 700 on white 5.45:1, 300 on dark bg
    ("text-cyan-600 dark:text-cyan-400", "text-cyan-700 dark:text-cyan-300", None),
    # standalone icons/labels
    ("text-cyan-600", "text-cyan-700", None),
    ("text-cyan-800", "text-cyan-800", None),  # already AA, no-op guard
]

total = {}
for path in FILES:
    text = path.read_text()
    orig = text
    for old, new, expected in PAIRS:
        if expected is None:
            if old == new:
                continue
            text = text.replace(old, new)
            total[old] = total.get(old, 0) + orig.count(old) - text.count(old) + (orig.count(old) - orig.count(old))  # noqa
        else:
            count = text.count(old)
            if count != expected:
                print(f"WARN {path.name}: '{old[:60]}' found {count}, expected {expected}")
            text = text.replace(old, new)
    if text != orig:
        path.write_text(text)

# summary counts after the fact
for path in FILES:
    t = path.read_text()
    for needle in ("bg-cyan-700", "text-cyan-700", "hover:bg-cyan-800"):
        c = t.count(needle)
        if c:
            print(f"{path.name}: {needle} x{c}")
print("done")
