import random
from statistics import mean, stdev

random.seed(104)
SD, B = 5.357, 4_000                    # pilot s_d; experiments per design
TSTAR = {5: 2.776, 15: 2.145, 16: 2.131, 17: 2.120}   # t*(0.975, n-1)
for n in (5, 15, 16, 17):
    hits = 0
    for _ in range(B):
        d = [random.gauss(-4.0, SD) for _ in range(n)]  # true 4-point improvement
        t = mean(d) / (stdev(d) / n ** 0.5)
        hits += abs(t) > TSTAR[n]
    print(f'n = {n:>2} people: the paired test detects the 4-point effect {hits / B:.1%} of the time')
