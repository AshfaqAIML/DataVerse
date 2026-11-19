#!/usr/bin/env python3
"""Trim lesson-a-01.ts from 25 blocks to 16 (course contract) by merging
adjacent blocks — completes the trim the previous session started.
Every operation asserts its anchor appears exactly once."""
import sys

P = "src/content/classical-ai/part-a/lesson-a-01.ts"
src = open(P, encoding="utf-8").read()

def cut(start_anchor, end_anchor, label):
    """Remove [start_anchor .. end_anchor) — asserts each unique."""
    global src
    i = src.find(start_anchor)
    assert i != -1, f"[{label}] start anchor not found"
    assert src.find(start_anchor, i + 1) == -1, f"[{label}] start anchor not unique"
    j = src.find(end_anchor, i)
    assert j != -1, f"[{label}] end anchor not found"
    end = j + len(end_anchor)
    assert src.find(end_anchor, end) == -1, f"[{label}] end anchor not unique"
    src = src[:i] + src[end:]
    print(f"cut  {label}: removed {end - i} bytes")

def replace_once(old, new, label):
    global src
    n = src.count(old)
    assert n == 1, f"[{label}] expected 1 occurrence, found {n}"
    src = src.replace(old, new, 1)
    print(f"edit {label}: ok")

# ---- E1 was already applied by the earlier partial MultiEdit (tuple text block deleted)

# ---- E2: extend the definition-tuple math caption
replace_once(
    '"A solution is a sequence of actions from s\\u2080 to a goal state; an optimal solution is one of minimum total cost.",',
    '"A search problem is a small tuple of pieces — pure specification, no code yet — and every algorithm in the next two modules consumes exactly these five. '
    'A solution is a sequence of actions from s\\u2080 to a goal state; an optimal solution is one of minimum total cost.",',
    "E2 math caption")

# ---- E3: delete the 'Three problems, one object' heading
cut('    { kind: "heading", text: "Three problems, one object" },\n',
    '    { kind: "heading", text: "Three problems, one object" },\n', "E3 heading-three")

# ---- E4: replace the route-finding text with the merged specimen text
MERGED = '''    {
      kind: "text",
      text: "Three problems, one object. Route finding is the gentlest instance: the states are cities, the operators are the roads between them, the cost of a move is the distance on that road, and the goal test is `city == \\"Bucharest\\"` — the map below is the classical specimen. The eight-puzzle compresses the same idea into 3\\u00d73: the state is the full board (the blank is just a tile with no face), the operators slide the blank up, down, left or right when the walls allow, and every move costs 1, so an optimal solution is simply a shortest one. Its space is small enough to measure exactly — sliding a tile is an even permutation, so the parity of the board can never change: exactly half of the 9! = 362,880 arrangements are reachable (181,440), which is why the goal test is equality with one solved board, never \\u201clooks solved-ish\\u201d. Notice throughout what the state *is not*: not a single tile, not a set of tiles, not the sequence of past moves. States are whole configurations; the path between them is where moves live.",
    },
'''
cut('    {\n      kind: "text",\n      text: "Route finding is the gentlest instance.',
    'in straight-line disguise.",\n    },\n', "E4 route text")
i = src.find('    // ------------------------------------------------------------ three formulations\n')
assert i != -1
src = src[:i] + len('    // ------------------------------------------------------------ three formulations\n') * ' '[:0] + src[i:]
# insert merged block right after the section comment
marker = '    // ------------------------------------------------------------ three formulations\n'
j = src.find(marker) + len(marker)
src = src[:j] + MERGED + src[j:]
print("edit E4 merged specimen text: ok")

# ---- E5: extend the Romania map caption with the HNR 1968 provenance
replace_once(
    'step cost is road length. A solution is any Arad \\u2192 Bucharest path;',
    'step cost is road length — a specimen of the very map Hart, Nilsson and Raphael used when they introduced A* in 1968. A solution is any Arad \\u2192 Bucharest path;',
    "E5 map caption")

# ---- E6: delete the eight-puzzle text + the 9!/2 math block (folded into E4)
cut('    {\n      kind: "text",\n      text: "The eight-puzzle compresses',
    'never \\u201clooks solved-ish\\u201d.",\n    },\n', "E6 8puzzle+math")

# ---- E7: extend the pythonImpl walkthrough with the trace-reading bullet
replace_once(
    '"Eleven crossings is provably minimal: BFS explores the space level by level, so the first time it touches the goal, no shorter route exists.",\n      ],',
    '"Eleven crossings is provably minimal: BFS explores the space level by level, so the first time it touches the goal, no shorter route exists.",\n'
    '        "Read the trace against the advice every puzzle book gives — \\u201csend a cannibal back, bring two across, send two back\\u2026\\u201d The program has never read that sentence. It knows only states, operators and a queue — and that is the point of formulating before solving: once the space exists, solving is bookkeeping.",\n      ],',
    "E7 walkthrough bullet")

# ---- E8: delete the run-the-program text block (folded into E7)
cut('    {\n      kind: "text",\n      text: "Run the program and read the trace',
    'solving is bookkeeping.",\n    },\n', "E8 trace text")

# ---- E9: delete the nothing-forces text + the b^d math block (folded into table caption E10)
cut('    {\n      kind: "text",\n      text: "Nothing forces a problem',
    'not touching most of it.",\n    },\n', "E9 tradeoff+b^d")

# ---- E10: extend the table caption
replace_once(
    '"The right question at formulation time is never \\u201chow big is the space?\\u201d but \\u201chow big is the part a good search will touch?\\u201d",',
    '"Nothing forces a problem to have exactly one state space — the crossing problem could have tracked both banks explicitly (6 numbers per state, the same configurations) or bundled \\u201ctwo cross, one returns\\u201d into a single operator (half the depth, harder operators): every formulation trades state size against operator complexity. '
    'Behind all of it sits the adversary of the next two modules — a tree of branching factor b and depth d holds b^d paths, moves *considered* rather than states, and every algorithm in this school exists to avoid touching most of it. '
    'The right question at formulation time is never \\u201chow big is the space?\\u201d but \\u201chow big is the part a good search will touch?\\u201d",',
    "E10 table caption")

# ---- E11: delete the warning callout (folded into e1 explanation in E12)
cut('    {\n      kind: "callout",\n      tone: "warning",\n      title: "The formulation error',
    'The first exercise below is exactly this failure.",\n    },\n', "E11 warning callout")

# ---- E12: extend e1's explanation with the formulation-error wisdom
replace_once(
    '"This is the state-completeness criterion: the state must be a sufficient statistic for everything that happens next. We will re-use it when A*\'s closed list assumes one best path per state.",',
    '"This is the state-completeness criterion — the state must be a sufficient statistic for everything that happens next. Writing the state as the blank\'s position, or as the tiles already placed, changes the problem into a different, easier-looking one that has usually lost its solutions or gained false ones: when a search returns nonsense, the bug is in the formulation more often than in the algorithm. We will re-use this criterion when A*\'s closed list assumes one best path per state.",',
    "E12 e1 explanation")

# ---- E13: delete the 'Practice this formulation' heading
cut('    { kind: "heading", text: "Practice this formulation" },\n',
    '    { kind: "heading", text: "Practice this formulation" },\n', "E13 heading-practice")

open(P, "w", encoding="utf-8").write(src)
nblocks = src.count("kind: ") # rough
print(f"WROTE {P} ({len(src)} bytes)")

# quick structural count: blocks are entries of the blocks array
import re
m = re.search(r"blocks: \[(.*?)\n  \],", src, re.S)
body = m.group(1)
kinds = re.findall(r'kind: "([a-zA-Z]+)"', body)
print("blocks:", len(kinds))
print(" ".join(kinds))
