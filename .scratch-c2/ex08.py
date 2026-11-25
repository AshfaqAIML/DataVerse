import random
from statistics import mean, median, stdev

RENTS = [480, 505, 540, 560, 575, 590, 600, 630, 655, 690, 780, 950, 1120, 1380, 1750]
n = len(RENTS)
print("sample: n =", n, "mean", round(mean(RENTS),1), "median", median(RENTS), "s", round(stdev(RENTS),1))
print("formula SE of mean: s/sqrt(n) =", round(stdev(RENTS)/n**0.5, 2))

random.seed(505)
B = 5_000
means = sorted(mean(random.choices(RENTS, k=n)) for _ in range(B))
print("bootstrap SE of mean:", round(stdev(means),2))
print("bootstrap 95% interval for mean:", means[int(0.025*B)], means[int(0.975*B)-1])

random.seed(630)
meds = sorted(median(random.choices(RENTS, k=n)) for _ in range(B))
print("bootstrap SE of median:", round(stdev(meds),2))
print("bootstrap 95% interval for median:", meds[int(0.025*B)], meds[int(0.975*B)-1])
