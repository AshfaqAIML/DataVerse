import random
from statistics import median, stdev

base = [480, 505, 540, 560, 575, 590, 600, 630, 655, 690, 780, 950, 1120, 1380, 1750]
population = (base * 667)[:10_000]
B = 10_000

random.seed(303)
truth = sorted(median(random.choices(population, k=15)) for _ in range(B))
print(f"truth: the population's median is {median(population):.0f}")
print(f"(a) 10,000 honest samples of 15: SE of their medians {stdev(truth):.1f}, "
      f"middle 95% ({truth[int(0.025*B)]}, {truth[int(0.975*B)-1]})")

random.seed(77)
one = random.choices(population, k=15)
print(f"(b) one sample of 15 rents: {sorted(one)}, median {median(one):.0f}")
boot = sorted(median(random.choices(one, k=15)) for _ in range(B))
print(f"    bootstrap from that one sample: SE {stdev(boot):.1f}, "
      f"middle 95% ({boot[int(0.025*B)]}, {boot[int(0.975*B)-1]})")
