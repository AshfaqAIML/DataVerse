import random
from statistics import median, stdev

RENTS = [480, 505, 540, 560, 575, 590, 600, 630, 655, 690, 780, 950, 1120, 1380, 1750]
random.seed(630)
B = 5_000
meds = sorted(median(random.choices(RENTS, k=15)) for _ in range(B))
print(f"sample median: {median(RENTS)} (the formula shelf is empty for medians)")
print(f"bootstrap SE of the median: {stdev(meds):.1f}")
print(f"95% percentile interval for the median: ({meds[int(0.025*B)]}, {meds[int(0.975*B)-1]})")
print("vs the mean's interval topping out near 992: the tail drags the mean, not the median")
