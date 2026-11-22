import random
from statistics import mean, median, stdev

DATA = [12, 15, 16, 18, 20, 24, 31, 42, 75]
ratio = mean(DATA) / median(DATA)
print(f"sample: mean {mean(DATA):.1f} min, median {median(DATA)} min, ratio {ratio:.3f}")
random.seed(909)
B = 2_000
ratios = sorted(mean(r) / median(r) for r in (random.choices(DATA, k=9) for _ in range(B)))
print(f"bootstrap SE of the ratio: {stdev(ratios):.3f}")
print(f"95% percentile interval: ({ratios[int(0.025*B)]:.3f}, {ratios[int(0.975*B)-1]:.3f})")
print("no formula anywhere prices a ratio of a mean to a median -- the sketch does")
