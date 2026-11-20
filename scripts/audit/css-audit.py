#!/usr/bin/env python3
"""Find (a) duplicate selectors in globals.css, (b) custom classes defined
in globals.css but never referenced by any component (obsolete)."""
import re, subprocess, os

CSS = "/home/z/my-project/src/app/globals.css"
css = open(CSS).read()

# --- strip comments for analysis
css_nc = re.sub(r"/\*.*?\*/", "", css, flags=re.S)

# --- collect top-level class selectors defined in the file
class_defs = {}   # class -> [line numbers]
dup_selectors = []
for i, line in enumerate(css_nc.split("\n"), 1):
    m = re.match(r"^\s*(\.[\w-]+(?:\s*[,>~]\s*[^{]*)?)\s*\{", line)
    if m:
        sel = m.group(1).strip()
        # only single-class selectors starting with a dot
        first = re.match(r"^\.([A-Za-z][\w-]*)", sel)
        if first:
            name = first.group(1)
            class_defs.setdefault(name, []).append(i)
            if len(class_defs[name]) > 1:
                dup_selectors.append((name, class_defs[name]))

print("=== classes defined in globals.css:", len(class_defs))
print("\n=== duplicate .class definitions (same class defined multiple times) ===")
for name, lines in sorted(dup_selectors):
    print(f"  .{name}: lines {lines}")

# --- check usage across src/
print("\n=== candidate-unused classes (defined but never referenced in src/**) ===")
unused = []
for name, lines in sorted(class_defs.items()):
    if name in ("dark",):  # theme class on html
        continue
    # grep for the class name in tsx/ts files
    r = subprocess.run(
        ["rg", "-l", "--glob", "*.{tsx,ts,jsx,js,mdx}", f"\\b{name}\\b", "src/"],
        capture_output=True, text=True)
    hits = [f for f in r.stdout.split("\n") if f and not f.endswith("globals.css")]
    if not hits:
        unused.append((name, lines))
for name, lines in unused:
    print(f"  .{name} (line {lines[0]})")

print(f"\ntotal unused candidates: {len(unused)}")
