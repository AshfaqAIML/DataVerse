import random
from statistics import mean, stdev

random.seed(104)
SD, RUNS, DELTA = 5.357, 4000, 4.0        # pilot s_d; experiments; effect to catch
formula = (1.96 + 0.84) ** 2 * SD ** 2 / DELTA ** 2
print(f"planning recipe: n = (1.96 + 0.84)^2 x s_d^2 / delta^2 = {formula:.1f} people")
TSTAR = {5: 2.776, 15: 2.145, 17: 2.120, 20: 2.093}
for n in (5, 15, 17, 20):
    hits = 0
    for _ in range(RUNS):
        d = [random.gauss(-DELTA, SD) for _ in range(n)]
        hits += abs(mean(d) / (stdev(d) / n ** 0.5)) > TSTAR[n]
    print(f"n = {n:>2} people: the paired test catches the 4-point drop {hits / RUNS:.1%} of the time")
