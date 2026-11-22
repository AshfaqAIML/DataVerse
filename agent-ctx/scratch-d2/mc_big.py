import random

random.seed(777)
SD = 5.3572
TSTAR = {15: 2.145, 16: 2.131, 17: 2.120}
for n in (15, 16, 17):
    hits = 0
    B = 100000
    for _ in range(B):
        d = [random.gauss(-4.0, SD) for _ in range(n)]
        m = sum(d)/n
        sd = (sum((x-m)**2 for x in d)/(n-1))**0.5
        t = m/(sd/n**0.5)
        hits += abs(t) > TSTAR[n]
    print(f"n={n}: big-MC power {hits/B:.3f}")
