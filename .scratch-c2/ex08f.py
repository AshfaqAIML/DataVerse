import random
from statistics import mean, median, stdev

RENTS = [480, 505, 540, 560, 575, 590, 600, 630, 655, 690, 780, 950, 1120, 1380, 1750]
n = len(RENTS)

random.seed(505)
B = 5_000
means = sorted(mean(random.choices(RENTS, k=n)) for _ in range(B))
print(f"sample rents: n = {n}, mean {mean(RENTS):.0f}, s {stdev(RENTS):.1f}")
print(f"formula SE of the mean: s/sqrt(n) = {stdev(RENTS)/n**0.5:.2f}")
print(f"bootstrap SE of the mean: SD of the {B} resample means = {stdev(means):.2f}")
print(f"bootstrap 95% interval for the mean: ({means[int(0.025*B)]:.0f}, {means[int(0.975*B)-1]:.0f})")
print()
random.seed(630)
meds = sorted(median(random.choices(RENTS, k=n)) for _ in range(B))
print(f"sample median: {median(RENTS)} (the formula shelf is empty for medians)")
print(f"bootstrap SE of the median: {stdev(meds):.1f}")
print(f"95% percentile interval for the median: ({meds[int(0.025*B)]}, {meds[int(0.975*B)-1]})")

print()
print("=== beginner check ===")
sample = [3, 5, 8, 9, 12]
random.seed(1)
no_rep = sorted(random.sample(sample, 5))
with_rep = sorted(random.choices(sample, k=5))
print(f"without replacement: {no_rep} -> median {no_rep[2]}, every single time")
print(f"with replacement:    {with_rep} -> median {with_rep[2]}, a new answer every draw")

print()
print("=== intermediate: ratio bootstrap ===")
DATA = [12, 15, 16, 18, 20, 24, 31, 42, 75]
ratio = mean(DATA) / median(DATA)
print(f"sample: mean {mean(DATA):.1f}, median {median(DATA)}, ratio {ratio:.3f}")
random.seed(909)
ratios = sorted(mean(r)/median(r) for r in (random.choices(DATA, k=9) for _ in range(2_000)))
print(f"bootstrap SE of the ratio: {stdev(ratios):.3f}")
print(f"95% percentile interval: ({ratios[int(0.025*2000)]:.3f}, {ratios[int(0.975*2000)-1]:.3f})")
