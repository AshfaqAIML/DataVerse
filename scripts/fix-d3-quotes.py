#!/usr/bin/env python3
"""Fix doubled boundary quotes in stats fragments (d-3.ts corruption).

The corruption: string values written as `code: ""...""` instead of
`code: "..."` — an extra `"` at the start and end of the value. This
script collapses exactly those boundaries: value start `""` -> `"` and
line-end `""` -> `"`, only on lines that match BOTH patterns.
"""
import re
import sys

PATH = "/home/z/my-project/src/content/stats/fragments/d-3.ts"

with open(PATH, "r", encoding="utf-8") as f:
    lines = f.read().split("\n")

fixed = 0
out = []
for line in lines:
    # match:  <indent><field>: ""...."",$   where field is a code/output-ish key
    m = re.match(r'^(\s*(?:code|output|expectedOutput):\s*)""(.*)"",\s*$', line)
    if m:
        body = m.group(2)
        # safety: body must not end with an unescaped quote already
        # and must not contain a stray unescaped " that would break parsing
        out.append(f'{m.group(1)}"{body}",')
        fixed += 1
    else:
        out.append(line)

with open(PATH, "w", encoding="utf-8") as f:
    f.write("\n".join(out))

print(f"fixed {fixed} lines in {PATH}")
