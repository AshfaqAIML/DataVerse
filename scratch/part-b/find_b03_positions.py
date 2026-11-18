"""Search for a 3-empty tic-tac-toe endgame: X wins with exactly one winning move."""
from ttt_core import winner, moves, pretty

def value(b, player):
    w = winner(b)
    if w == "X": return +1
    if w == "O": return -1
    if "." not in b: return 0
    if player == "X":
        return max(value(b[:i]+"X"+b[i+1:], "O") for i in moves(b))
    return min(value(b[:i]+"O"+b[i+1:], "X") for i in moves(b))

def child_values(b, player="X"):
    out = []
    for i in moves(b):
        c = b[:i]+player+b[i+1:]
        out.append((i, value(c, "O" if player=="X" else "X")))
    return out

# enumerate 6-mark positions (X to move) with exactly 3 empties, no current win
import itertools
cells = [i for i in range(9)]
found = []
for xs in itertools.combinations(cells, 3):
    for os in itertools.combinations([i for i in cells if i not in xs], 3):
        b = ["."]*9
        for i in xs: b[i] = "X"
        for i in os: b[i] = "O"
        b = "".join(b)
        if winner(b): continue
        v = value(b, "X")
        cvs = child_values(b)
        winners = [(i, v2) for i, v2 in cvs if v2 == +1]
        if v == +1 and len(winners) == 1:
            vals = sorted(set(v2 for _, v2 in cvs))
            if vals == [-1, 0, 1]:
                found.append((b, cvs))
print(f"candidates: {len(found)}")
for b, cvs in found[:12]:
    print(pretty(b)); print(" move values:", cvs); print()
