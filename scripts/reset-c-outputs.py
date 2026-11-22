#!/usr/bin/env python3
"""Reset misaligned output fields in part-c.ts (from c-06-e2 onward) to COMPUTE."""
import re

PATH = "/home/z/my-project/src/content/math/part-c.ts"
with open(PATH, encoding="utf-8") as f:
    text = f.read()

start = text.index('id: "c-06-e2"')
head, tail = text[:start], text[start:]

# Reset every TS `output: "..."` field line to the placeholder.
# Workshop keeps its (correct) expectedOutput; code/starter/solution strings
# are single-line and never match ^\s*output:.
tail, n = re.subn(r'^(\s*)output: ".*",\s*$', r'\1output: "COMPUTE",', tail, flags=re.M)
with open(PATH, "w", encoding="utf-8") as f:
    f.write(head + tail)
print(f"reset {n} output fields to COMPUTE")
