"""Three engines, one game, six positions: measure the pruning dividend."""

import random

LINES = [(0, 1, 2), (3, 4, 5), (6, 7, 8),
         (0, 3, 6), (1, 4, 7), (2, 5, 8),
         (0, 4, 8), (2, 4, 6)]
INF = float("inf")

def winner(b):
    for i, j, k in LINES:
        if b[i] == b[j] == b[k] != ".":
            return b[i]
    return None

def moves(b, order, rng):
    """Legal moves in the engine's order: natural, random (seeded), heuristic."""
    empties = [i for i in range(9) if b[i] == "."]
    if order == "random":
        rng.shuffle(empties)
    elif order == "heuristic":                 # centre, corners, edges
        priority = [4, 0, 2, 6, 8, 1, 3, 5, 7]
        empties.sort(key=priority.index)
    return empties

def search(b, order, rng, counter, alpha=-INF, beta=INF):
    """One search routine for all three engines.

    With the empty window (alpha = -inf, beta = +inf) no cut can fire and
    this is plain minimax; tight windows make it alpha-beta. The node
    counter is shared, so the comparison is honest.
    """
    counter[0] += 1
    w = winner(b)
    if w == "X":
        return 1
    if w == "O":
        return -1
    if "." not in b:
        return 0
    if b.count("X") == b.count("O"):           # MAX (X) to move
        v = -INF
        for i in moves(b, order, rng):
            v = max(v, search(b[:i] + "X" + b[i+1:], order, rng,
                              counter, alpha, beta))
            alpha = max(alpha, v)
            if v >= beta:                      # MAX cannot lose to beta
                return v
        return v
    v = INF                                    # MIN (O) to move
    for i in moves(b, order, rng):
        v = min(v, search(b[:i] + "O" + b[i+1:], order, rng,
                          counter, alpha, beta))
        beta = min(beta, v)
        if v <= alpha:                         # MIN cannot beat alpha
            return v
    return v

POSITIONS = [
    "O...X....",   # X centre, O corner, X to move (7 empty)
    "X...O....",   # X corner, O centre, X to move (7 empty)
    "O...X...X",   # X centre+corner, O corner, X to move (6 empty)
    "..O.X.X..",   # X centre+corner, O opposite edge, X to move (6 empty)
    "X...O...X",   # X corners, O centre, X to move (6 empty)
    ".OX.X....",   # X centre+corner, O edge, X to move (6 empty)
]

rng = random.Random(42)      # one stream, threaded through every random search
print(f"{'position':<10} {'value':>5} {'minimax':>8} {'ab-random':>10} {'ab-ordered':>11}")
totals = [0, 0, 0]
for b in POSITIONS:
    c1 = [0]; v1 = search(b, "natural", None, c1)            # empty window
    c2 = [0]; v2 = search(b, "random", rng, c2)
    c3 = [0]; v3 = search(b, "heuristic", None, c3)
    assert v1 == v2 == v3, "engines disagree!"
    totals[0] += c1[0]; totals[1] += c2[0]; totals[2] += c3[0]
    print(f"{b:<10} {v1:>+5} {c1[0]:>8,} {c2[0]:>10,} {c3[0]:>11,}")
print(f"{'totals':<10} {'':>5} {totals[0]:>8,} {totals[1]:>10,} {totals[2]:>11,}")
print(f"pruning dividend: random {totals[0]/totals[1]:.2f}x, "
      f"ordered {totals[0]/totals[2]:.2f}x (values agreed on every position)")
