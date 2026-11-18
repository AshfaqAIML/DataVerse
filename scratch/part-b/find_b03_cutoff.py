"""Find a 4-empty tic-tac-toe position for the depth-2 cutoff example.

Requirements: X to move, no X win at depth 1, no O win at depth 2 anywhere,
and at least two distinct root-move eval values (a real choice).
Eval(s) = (lines free of O) - (lines free of X)   [open lines]
plus report threat-difference eval for comparison.
"""
from ttt_core import winner, moves, pretty, LINES

def value(b, player):
    w = winner(b)
    if w == "X": return +1
    if w == "O": return -1
    if "." not in b: return 0
    if player == "X":
        return max(value(b[:i]+"X"+b[i+1:], "O") for i in moves(b))
    return min(value(b[:i]+"O"+b[i+1:], "X") for i in moves(b))

def eval_open(b):
    x = sum(1 for ln in LINES if "O" not in [b[i] for i in ln])
    o = sum(1 for ln in LINES if "X" not in [b[i] for i in ln])
    return x - o

def eval_threat(b):
    xt = sum(1 for ln in LINES if sum(b[i]=="X" for i in ln)==2 and any(b[i]=="." for i in ln))
    ot = sum(1 for ln in LINES if sum(b[i]=="O" for i in ln)==2 and any(b[i]=="." for i in ln))
    return xt - ot

import itertools
cells = list(range(9))
found = []
for xs in itertools.combinations(cells, 3):
    for os in itertools.combinations([i for i in cells if i not in xs], 2):
        b = ["."]*9
        for i in xs: b[i] = "X"
        for i in os: b[i] = "O"
        b = "".join(b)
        if winner(b): continue
        # no immediate X win
        if any(winner(b[:i]+"X"+b[i+1:]) for i in moves(b)): continue
        # no O win anywhere at depth 2
        ok = True
        for i in moves(b):
            c = b[:i]+"X"+b[i+1:]
            for j in moves(c):
                if winner(c[:j]+"O"+c[j+1:]): ok = False; break
            if not ok: break
        if not ok: continue
        # depth-2 evals of root moves
        def d2(m):
            c = b[:m]+"X"+b[m+1:]
            return min(eval_open(c[:j]+"O"+c[j+1:]) for j in moves(c))
        evals = {m: d2(m) for m in moves(b)}
        if len(set(evals.values())) < 2: continue
        trues = {m: value(b[:m]+"X"+b[m+1:], "O") for m in moves(b)}
        found.append((b, evals, trues))
print(f"candidates: {len(found)}")
for b, evals, trues in found[:10]:
    print(pretty(b))
    print("  open-line depth-2 evals:", evals)
    print("  true values           :", trues)
    print()
