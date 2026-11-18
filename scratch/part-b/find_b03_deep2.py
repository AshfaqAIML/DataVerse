"""3-empty endgames: unique winning move that creates a threat (win at depth 3),
plus at least one losing alternative."""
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
        winners = [i for i, v2 in cvs if v2 == +1]
        if len(winners) != 1: continue
        wi = winners[0]
        wchild = b[:wi]+"X"+b[wi+1:]
        if terminal(wchild): continue
        if not any(v2 == -1 for _, v2 in cvs): continue
        found.append((b, cvs, wi))
print(f"candidates: {len(found)}")
for b, cvs, wi in found[:10]:
    print(pretty(b)); print(" move values:", cvs, " winning move:", wi); print()
