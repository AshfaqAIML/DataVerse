import random
from statistics import mean
random.seed(4)
D, SIG, B = 0.5, 15.0, 5_000                # true shift (in sd units), known spread, runs
MU = 100.0                                  # control-group centre

def rejection_rate(n, shift):
    hits = 0
    for _ in range(B):
        a = [random.gauss(MU, SIG) for _ in range(n)]
        b = [random.gauss(MU + shift, SIG) for _ in range(n)]
        z = (mean(b) - mean(a)) / (SIG * (2 / n) ** 0.5)
        hits += abs(z) > 1.96
    return hits / B

print(f'design formula: n per group = 2*(1.96 + 0.84)^2/d^2 = {2 * 2.8 ** 2 / D ** 2:.1f}')
for n in (16, 32, 64):
    alarm = rejection_rate(n, 0.0)
    power = rejection_rate(n, D * SIG)
    print(f'n = {n:>2} per group: false alarms {alarm:.1%}   power {power:.1%}')
