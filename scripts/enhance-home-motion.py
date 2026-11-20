#!/usr/bin/env python3
"""Visual-experience pass: transform academy/home.tsx.

- Hero: ambient aurora layer.
- The three italic accent words: gradient text.
- All hover-lifting buttons/cards: transition-all -> .dv-lift timing.
- The 12 below-hero sections: <section> -> <Reveal as="section"> (the hero
  keeps its plain <section>; its entrance is the page transition itself).
"""
import re
import sys

PATH = "/home/z/my-project/src/components/academy/home.tsx"

with open(PATH, "r", encoding="utf-8") as f:
    src = f.read()

orig = src

# 1. Import the Reveal primitive (after the cn import line).
if 'from "./motion"' not in src:
    src = src.replace(
        'import { cn } from "@/lib/utils";',
        'import { cn } from "@/lib/utils";\nimport { Reveal } from "./motion";',
        1,
    )

# 2. Hero: add the ambient aurora layer.
src = src.replace(
    '<section className="dv-wash relative overflow-hidden border-b border-border-subtle">',
    '<section className="dv-wash dv-aurora relative overflow-hidden border-b border-border-subtle">',
    1,
)

# 3. Gradient text on the three accent words of the hero headline.
src = src.replace(
    '<em className="font-display italic text-primary">',
    '<em className="dv-gradient-text font-display italic">',
)

# 4. Lift timing everywhere the old pattern was used (hero CTAs, feature
#    cards, path cards, arrows, final CTA).
src = src.replace("transition-all duration-150", "dv-lift")

# 5. Convert the twelve non-hero sections to Reveal (they all carry
#    dv-section or the final-CTA container class; the hero does not).
section_opens = [
    ('<section className="dv-container dv-section">',
     '<Reveal as="section" className="dv-container dv-section">'),
    ('<section className="dv-band border-y border-border-subtle dv-section">',
     '<Reveal as="section" className="dv-band border-y border-border-subtle dv-section">'),
    ('<section className="dv-container pb-16">',
     '<Reveal as="section" className="dv-container pb-16">'),
]
converted = 0
for old, new in section_opens:
    converted += src.count(old)
    src = src.replace(old, new)

# 6. Close tags: replace every </section> EXCEPT the hero's (the first).
parts = src.split("</section>")
assert len(parts) >= 2, "expected at least two </section> closings"
# Re-join: first closing stays </section>, the rest become </Reveal>.
src = parts[0] + "</section>" + "</Reveal>".join(parts[1:])

closings = len(parts) - 1
print(f"converted {converted} section opens; {closings - 1} closings became </Reveal> (hero kept)")

if src == orig:
    print("NO CHANGES — inspect manually", file=sys.stderr)
    sys.exit(1)

with open(PATH, "w", encoding="utf-8") as f:
    f.write(src)
print("home.tsx transformed OK")
