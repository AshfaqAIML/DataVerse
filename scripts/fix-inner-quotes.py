#!/usr/bin/env python3
"""Fix inner straight double-quotes in TS string literals -> typographic quotes.

Scans a .ts file line by line. Inside each double-quoted string literal,
straight quotes that do NOT close the literal are converted to alternating
typographic quotes (" then "). A quote closes the literal only when the
rest of the line is structurally valid TypeScript (end of line, trailing
comma/brace, or a following `key:` / `, key:` sequence).
"""
import re
import sys

STRUCTURAL_REST = [
    re.compile(r"^\s*[,)}\]:;]?\s*$"),                 # end / trailing structure
    re.compile(r'^\s*,\s*["\'`{[0-9]'),                 # , followed by another literal/bracket/number
    re.compile(r'^\s*,\s*(true|false|null|undefined)\b'),  # , boolean/null
    re.compile(r'^\s*,\s*[A-Za-z_]+(\(\))?:\s*'),      # , next_key:
    re.compile(r"^\s*\}\)?\s*,?\s*$"),                 # object/array close
    re.compile(r'^\s*\?\s*"'),                         # ternary then-string
]

def rest_is_structural(rest: str) -> bool:
    return any(p.match(rest) for p in STRUCTURAL_REST)

def fix_line(line: str) -> str:
    out = []
    i = 0
    in_str = False
    open_curly = True  # alternation for inner quotes within current string
    n = len(line)
    while i < n:
        ch = line[i]
        if ch != '"':
            out.append(ch)
            i += 1
            continue
        if not in_str:
            in_str = True
            open_curly = True
            out.append(ch)
            i += 1
            continue
        # inside a string: does this quote close it?
        rest = line[i + 1:]
        if rest_is_structural(rest):
            in_str = False
            out.append(ch)
            i += 1
        else:
            out.append("\u201c" if open_curly else "\u201d")
            open_curly = not open_curly
            i += 1
    return "".join(out)

def main(path: str) -> None:
    src = open(path, encoding="utf-8").read()
    fixed_lines = []
    in_template = 0
    for line in src.split("\n"):
        # skip template-literal lines (backtick-delimited content)
        if in_template == 0 and line.lstrip().startswith(("code:", "output:", "ascii:", "starter:", "solution:", "starterCode:", "solutionCode:")) and "`" in line:
            fixed_lines.append(line)
            continue
        fixed_lines.append(fix_line(line))
    open(path, "w", encoding="utf-8").write("\n".join(fixed_lines))
    print(f"fixed {path}")

if __name__ == "__main__":
    main(sys.argv[1])
