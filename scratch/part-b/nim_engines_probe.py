"""Probe: plain-minimax TREE node counts + alpha-beta counts on nim."""
import random, sys, time
sys.setrecursionlimit(1000000)
INF = float("inf")

def moves(s):
    out = []
    for h in range(3):
        for take in range(1, s[h] + 1):
            t = list(s); t[h] -= take
            out.append(tuple(t))
    return out

def ordered(s, order, rng):
    ms = moves(s)
    if order == "random":
        rng.shuffle(ms)
    elif order == "xor":          # try the theoretically best move first
        ms.sort(key=lambda m: (0 if (m[0]^m[1]^m[2] == 0) else 1, -max(m)))
    elif order == "biggest":      # take from the largest pile first
        ms.sort(key=lambda m: -(max(s) - max(m)))
    return ms

def search(s, order, rng, counter, alpha=-INF, beta=INF):
    counter[0] += 1
    if s == (0, 0, 0):
        return -1                      # player to move loses (normal play)
    if s.count("x"): pass
    xtm = None
    return None

# simpler: explicit player parameter
def search2(s, maximizing, order, rng, counter, alpha=-INF, beta=INF):
    counter[0] += 1
    if s == (0, 0, 0):
        return +1 if not maximizing else -1   # mover with no move loses
    if maximizing:
        v = -INF
        for m in ordered(s, order, rng):
            v = max(v, search2(m, False, order, rng, counter, alpha, beta))
            alpha = max(alpha, v)
            if v >= beta: return v
        return v
    v = INF
    for m in ordered(s, order, rng):
        v = min(v, search2(m, True, order, rng, counter, alpha, beta))
        beta = min(beta, v)
        if v <= alpha: return v
    return v

rng = random.Random(42)
for pos in [(2,2,2), (2,2,3), (3,3,3), (2,3,4)]:
    row = [pos]
    for order in ["natural", "random", "biggest", "xor"]:
        rng2 = random.Random(42)
        c = [0]
        t0 = time.time()
        v = search2(pos, True, order, rng2, c)
        row.append((v, c[0], round(time.time()-t0, 2)))
    print(row)
