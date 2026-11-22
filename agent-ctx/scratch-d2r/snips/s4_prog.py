import random
from statistics import mean
random.seed(4)
SD, D, RUNS = 15.0, 0.5, 5000              # known noise, true shift in sd units, runs

def rejection_rate(n, shift):              # share of experiments whose test clears |z| > 1.96
    hits = 0
    for _ in range(RUNS):
        a = [random.gauss(100, SD) for _ in range(n)]
        b = [random.gauss(100 + shift, SD) for _ in range(n)]
        z = (mean(b) - mean(a)) / (SD * (2 / n) ** 0.5)
        hits += abs(z) > 1.96
    return hits / RUNS

print(f"planning recipe for d = {D}: n per group = 2*(1.96 + 0.84)^2/d^2 = {2 * 2.8 ** 2 / D ** 2:.1f}")
for n in (16, 32, 64):
    alarm = rejection_rate(n, 0.0)
    power = rejection_rate(n, D * SD)
    print(f"n = {n:>2} per group: false alarms {alarm:.1%}   power {power:.1%}")
