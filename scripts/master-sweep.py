#!/usr/bin/env python3
"""
master palette sweep — finish the v1→v2 style migration platform-wide.

Transforms, in order:
  1. STATE HUES → semantic tokens
     emerald|green → success · amber|yellow → warning · rose|red → danger
     - paired `dark:` variants of these hues are dropped (the semantic tokens
       are already theme-aware);
     - remaining light tokens map by utility and step:
         text-*        → text-<sem>-text
         bg-<50..300>  → bg-<sem>-bg        (tint backgrounds)
         bg-<400+>     → bg-<sem>-text      (solid / translucent accents)
         border-<300-> → border-<sem>-border
         border-<400+> → border-<sem>-text
         ring/fill/stroke/accent → <sem>-text
         divide → divide-<sem>-border
       opacity modifiers are preserved; variant prefixes (hover:, group-hover:…)
       are preserved.
  2. SKY → BLUE (SQL school identity; the blue ramp is bridged with dark
     lifting — a pure rename of every occurrence, dark: variants included).
  3. Report any leftovers for manual follow-up.
"""
import re
import sys
from pathlib import Path

ROOT = Path("/home/z/my-project/src")
FILES = [
    *sorted((ROOT / "components").rglob("*.tsx")),
    ROOT / "app" / "page.tsx",
]
FILES = [f for f in FILES if "/components/ui/" not in str(f)]

STATE = {"emerald": "success", "green": "success",
         "amber": "warning", "yellow": "warning",
         "rose": "danger", "red": "danger"}

# --- 1. drop dark: state-hue variants (they pair with a light token) --------
DROP_DARK = re.compile(
    r"\s?dark:[a-z:()-]*(?:emerald|green|amber|yellow|rose|red)-\d+(?:/\d+)?"
)

# --- 2. convert light state tokens ------------------------------------------
PRE = r"(?:hover|focus|focus-visible|group-hover|active|disabled|peer-checked)?:"
UTIL = r"(text|bg|border|border-l|border-t|border-b|divide|ring|ring-offset|fill|stroke|accent|decoration|from|to|via)"
HUE = r"(emerald|green|amber|yellow|rose|red)"
STEP = r"(\d{2,3})(/(\d+))?"

STATE_TOKEN = re.compile(rf"(?<![-\w])({PRE})?{UTIL}-{HUE}-{STEP}")

def map_state(m):
    pre, util, hue, step, op = m.group(1), m.group(2), m.group(3), int(m.group(4)), m.group(5)
    sem = STATE[hue]
    pre = pre or ""
    if util == "text":
        cls = f"text-{sem}-text"
    elif util == "bg":
        cls = f"bg-{sem}-bg" if step <= 300 else f"bg-{sem}-text"
    elif util.startswith("border"):
        cls = f"{util}-{sem}-border" if step <= 300 else f"{util}-{sem}-text"
    elif util == "divide":
        cls = f"divide-{sem}-border"
    elif util == "ring-offset":
        cls = f"ring-offset-{sem}-bg"
    else:  # ring, fill, stroke, accent, decoration, from, to, via
        cls = f"{util}-{sem}-text"
    return f"{pre}{cls}{op or ''}"

# --- 3. sky → blue rename -----------------------------------------------------
SKY = re.compile(rf"(?<![-\w])({PRE})?([a-z-]+)-sky-(\d{{2,3}})(/(\d+))?")
def map_sky(m):
    pre, util, step, op = m.group(1) or "", m.group(2), m.group(3), m.group(5)
    return f"{pre}{util}-blue-{step}{('/' + op) if op else ''}"

stats = {"state_dark": 0, "state": 0, "sky": 0, "files": 0}
for path in FILES:
    text = path.read_text()
    orig = text

    text, n = DROP_DARK.subn("", text)
    stats["state_dark"] += n

    text, n = STATE_TOKEN.subn(map_state, text)
    stats["state"] += n

    text, n = SKY.subn(map_sky, text)
    stats["sky"] += n

    if text != orig:
        path.write_text(text)
        stats["files"] += 1

print(f"files touched: {stats['files']}")
print(f"dark: state variants dropped: {stats['state_dark']}")
print(f"state tokens converted: {stats['state']}")
print(f"sky → blue renames: {stats['sky']}")

# --- 4. report leftovers ------------------------------------------------------
LEFT = re.compile(
    r"(?:emerald|green|amber|yellow|rose|red|sky|orange|lime|pink|fuchsia|purple|slate|zinc|gray|stone|neutral)-\d+"
)
left = []
for path in FILES:
    for i, line in enumerate(path.read_text().splitlines(), 1):
        if LEFT.search(line) and "translate" not in line:
            left.append(f"{path.relative_to(ROOT)}:{i}: {line.strip()[:110]}")
print(f"\nleftovers for manual review: {len(left)}")
for l in left[:40]:
    print(" ", l)
