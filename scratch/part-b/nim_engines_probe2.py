"""Probe 2: refined orderings (greedy = biggest bite first)."""
import random, sys, time
sys.setrecursionlimit(1000000)
INF = float("inf")

def ordered(s, order, rng):
    ms = []
    for h in range(3):
        for take in range(1, s[h] + 1):
            t = list(s); t[h] -= take
            ms.append((tuple(t), h, take))
    if order == "random":
        rng.shuffle(ms)
    elif order == "greedy":        # biggest bite first
        ms.sort(key=lambda x: -x[2])
    elif order == "xor":           # Bouton's move first
        ms.sort(key=lambda x: 0 if (x[0][0]^x[0][1]^x[0][2] == 0) else 1)
    return [m for m, _, _ in ms]

def search(s, maximizing, order, rng, counter, alpha=-INF, beta=INF):
    counter[0] += 1
    if s == (0, 0, 0):
        return -1 if maximizing else +1
    if maximizing:
        v = -INF
        for m in ordered(s, order, rng):
            v = max(v, search(m, False, order, rng, counter, alpha, beta))
            alpha = max(alpha, v)
            if v >= beta: return v
        return v
    v = INF
    for m in ordered(s, order, rng):
        v = min(v, search(m, True, order, rng, counter, alpha, beta))
        beta = min(beta, v)
        if v <= alpha: return v
    return v

for pos in [(2,2,2), (2,2,3), (3,3,3), (2,3,4), (1,3,4), (1,2,4), (2,3,3)]:
    row = [str(pos)]
    for order in ["natural", "random", "greedy", "xor"]:
        rng = random.Random(42)
        c = [0]; t0 = time.time()
        v = search(pos, True, order, rng, c)
        row.append(f"{v:+d}/{c[0]:,} ({time.time()-t0:.2f}s)")
    print("  ".join(row))
