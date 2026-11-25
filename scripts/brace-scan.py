#!/usr/bin/env python3
"""String-aware brace/bracket/paren scanner for TS files.

Walks the file character by character, tracking string literals
("..."), template literals (`...`), escapes, line comments and block
comments — then reports per-line net depth and flags lines where depth
goes negative. Prints a depth profile so structural damage is easy to
spot against sibling fragments.
"""
import sys


def scan(path):
    with open(path, encoding="utf-8") as f:
        src = f.read()

    depth = 0
    line = 1
    line_start_depth = 0
    mode = None  # None | "str" | "tpl" | "line_comment" | "block_comment"
    events = []  # (line, depth_at_line_start, depth_at_line_end)
    neg = []
    i = 0
    n = len(src)
    while i < n:
        c = src[i]
        nxt = src[i + 1] if i + 1 < n else ""
        if c == "\n":
            events.append((line, line_start_depth, depth))
            line += 1
            line_start_depth = depth
            if mode == "line_comment":
                mode = None
            i += 1
            continue
        if mode == "str":
            if c == "\\":
                i += 2
                continue
            if c == '"':
                mode = None
            i += 1
            continue
        if mode == "tpl":
            if c == "\\":
                i += 2
                continue
            if c == "`":
                mode = None
            i += 1
            continue
        if mode == "line_comment":
            i += 1
            continue
        if mode == "block_comment":
            if c == "*" and nxt == "/":
                mode = None
                i += 2
                continue
            i += 1
            continue
        # normal code
        if c == '"':
            mode = "str"
        elif c == "`":
            mode = "tpl"
        elif c == "/" and nxt == "/":
            mode = "line_comment"
            i += 2
            continue
        elif c == "/" and nxt == "*":
            mode = "block_comment"
            i += 2
            continue
        elif c in "{[(":
            depth += 1
        elif c in "}])":
            depth -= 1
            if depth < 0:
                neg.append(line)
                depth = 0  # resync to keep scanning
        i += 1
    events.append((line, line_start_depth, depth))
    return events, neg, depth


if __name__ == "__main__":
    for path in sys.argv[1:]:
        events, neg, final = scan(path)
        print(f"== {path}: final depth {final}, negative-depth lines: {neg[:20]}")
        # print depth transitions for lines with closers (structural map)
        prev = 0
        for ln, start, end in events:
            if end != prev or end < 0:
                pass
            prev = end
        # compact profile: lines where depth drops to a new local minimum
        for ln, start, end in events:
            if end == 0 and start != 0:
                print(f"   line {ln}: depth {start} -> 0 (closes a top-level block)")
