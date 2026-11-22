import random
from math import ceil, sqrt

p, z, B = 0.02, 1.96, 20_000
for n in (100, 1_000):
    random.seed(202)
    caught = negative = empty = 0
    for _ in range(B):
        phat = sum(random.random() < p for _ in range(n)) / n
        se = sqrt(phat * (1 - phat) / n)
        lo, hi = phat - z * se, phat + z * se
        caught += lo <= p <= hi
        negative += lo < 0
        empty += phat == 0
    print(f"n = {n}: standard interval caught p in {caught/B:.1%} of studies,")
    print(f"        lower bound dipped below zero in {negative/B:.1%}, empty samples {empty/B:.1%}")
n_need = (z / 0.005) ** 2 * p * (1 - p)
print(f"±0.5 points at p = 2%: n = {n_need:.1f} -> {ceil(n_need)}, expected defects {ceil(n_need)*p:.0f}")
