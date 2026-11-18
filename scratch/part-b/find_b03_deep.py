"""3-empty endgames where X's unique winning move creates a threat (win at depth 3)."""
from ttt_core import winner, moves, terminal, pretty

def value(b, player):
    w = winner(b)
    if w == "X": return +1
    if w == "O": return -1
    if "." not in b: return 0
    if player == "X":
        return max(value(b[:i]+"X"+b[i+1:], "O") for i in moves(b))
    return min(value(b[:i]+"O"+b[i+1:], "X") for i in moves(b))

import itertools
cells = list(range(9))
found = []
for xs in itertools.combinations(cells, 3):
    for os in itertools.combinations([i for i in cells if i not in xs], 3):
        b = ["."]*9
        for i in xs: b[i] = "X"
        for i in os: b[i] = "O"
        b = "".join(b)
        if winner(b): continue
        if value(b, "X") != +1: continue
        cvs = [(i, value(b[:i]+"X"+b[i+1:], "O")) for i in moves(b)]
        winners = [(i, v2) for i, v2 in cvs if v2 == +1]
        if len(winners) != 1: continue
        wi = winners[0][0]
        wchild = b[:wi]+"X"+b[wi+1:]
        if terminal(wchild): continue          # want a threat, not an instant win
        vals = sorted(set(v for _, v in cvs))
        if vals != [-1, 0, 1]: continue        # want draw and loss available too
        found.append((b, cvs))
print(f"candidates: {len(found)}")
for b, cvs in found[:8]:
    print(pretty(b)); print(" move values:", cvs); print()
