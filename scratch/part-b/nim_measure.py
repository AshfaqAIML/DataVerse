"""Measure minimax tree sizes for small nim positions (normal play)."""
import sys
sys.setrecursionlimit(100000)

def moves(s):
    out = []
    for h in range(3):
        for take in range(1, s[h] + 1):
            t = list(s); t[h] -= take
            out.append(tuple(t))
    return out

def size(s, memo=None):
    if memo is None: memo = {}
    if s in memo: return memo[s]
    if s == (0, 0, 0): return 1
    n = 1 + sum(size(m) for m in moves(s))
    memo[s] = n
    return n

for pos in [(3,4,5), (2,3,4), (3,3,3), (2,2,2), (4,4,4), (1,2,3), (2,2,3)]:
    print(pos, "tree nodes (with transposition dedup, DAG size):", size(tuple(sorted(pos))))
