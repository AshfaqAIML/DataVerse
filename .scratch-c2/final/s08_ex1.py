import random
from statistics import mean, stdev

RENTS = [480, 505, 540, 560, 575, 590, 600, 630, 655, 690, 780, 950, 1120, 1380, 1750]
n = len(RENTS)
random.seed(505)
B = 5_000
means = sorted(mean(random.choices(RENTS, k=n)) for _ in range(B))
print(f"sample rents: n = {n}, mean {mean(RENTS):.0f}, s {stdev(RENTS):.1f}")
print(f"formula SE of the mean: s/sqrt(n) = {stdev(RENTS)/n**0.5:.2f}")
print(f"bootstrap SE of the mean: SD of the {B:,} resample means = {stdev(means):.2f}")
print(f"bootstrap 95% interval for the mean: ({means[int(0.025*B)]:.0f}, {means[int(0.975*B)-1]:.0f})")
