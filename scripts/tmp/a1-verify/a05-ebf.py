"""Effective branching factor: solve 1 + b + ... + b^d = N + 1 for b."""


def nodes(b, d):
    return sum(b ** k for k in range(d + 1))


def ebf(n, d):
    lo, hi = 1.0, max(2.0, float(n))
    for _ in range(200):
        mid = (lo + hi) / 2
        if nodes(mid, d) < n + 1:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2


for label, n, d in [
    ("BFS (no heuristic)", 3_644_035, 12),
    ("A* with misplaced tiles", 397, 12),
    ("A* with Manhattan distance", 73, 12),
]:
    print(f"{label:<28} N={n:>9,}  d={d}  ->  b* = {ebf(n, d):.2f}")

# sanity: what b gives 1+b+...+b^12 = 3,644,036?
print()
print("check: nodes(3.44, 12) =", round(nodes(3.44, 12)))

# a-05 example board: misplaced tiles and Manhattan distance
GOAL = {1: (0, 0), 2: (0, 1), 3: (0, 2), 4: (1, 0), 5: (1, 1), 6: (1, 2), 7: (2, 0), 8: (2, 1)}
start = [[7, 2, 4], [5, 0, 6], [8, 3, 1]]
misplaced = sum(
    1 for r in range(3) for c in range(3)
    if start[r][c] != 0 and (r, c) != GOAL[start[r][c]]
)
manhattan = sum(
    abs(r - GOAL[t][0]) + abs(c - GOAL[t][1])
    for r in range(3) for c in range(3)
    if (t := start[r][c]) != 0
)
print()
print("board 7 2 4 / 5 _ 6 / 8 3 1 : misplaced =", misplaced, " manhattan =", manhattan)

# the one-move-from-goal board for the exercise
b2 = [[1, 2, 3], [4, 5, 6], [0, 7, 8]]
m2 = sum(1 for r in range(3) for c in range(3) if b2[r][c] != 0 and (r, c) != GOAL[b2[r][c]])
h2 = sum(abs(r - GOAL[t][0]) + abs(c - GOAL[t][1]) for r in range(3) for c in range(3) if (t := b2[r][c]) != 0)
print("board 1 2 3 / 4 5 6 / _ 7 8 : misplaced =", m2, " manhattan =", h2, " h* = 2")
