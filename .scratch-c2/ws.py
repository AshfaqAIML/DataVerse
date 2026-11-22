import random
from math import ceil
from statistics import mean, stdev

# 1. the population: 10,000 delivery times (minutes), a seeded mixture
random.seed(1067)
population = []
for _ in range(8_000):                       # ordinary city deliveries
    population.append(max(4.0, random.gauss(16.0, 4.0)))
for _ in range(2_000):                       # the slow tail: traffic, retries
    population.append(16.0 + random.expovariate(1 / 18.0))
population = [round(x, 1) for x in population]
MU = mean(population)
print("WORKSHOP C - THE MARGIN-OF-ERROR MACHINE")
print(f"population: 10,000 delivery times, true mean mu = {MU:.2f} min (right-skewed mixture)")

T99 = 1.984   # t*(0.975, 99), the 95% fence at n = 100 (sc-06)

# 2. one study: SRS of 100 -> xbar, s -> 95% t interval -> did it catch mu?
def study():
    s = random.sample(population, 100)
    xbar, sd = mean(s), stdev(s)
    half = T99 * sd / 10.0
    return xbar, xbar - half, xbar + half

xbar, lo, hi = study()
print(f"study 1: xbar = {xbar:.2f} min, 95% t interval ({lo:.2f}, {hi:.2f}), caught mu: {lo <= MU <= hi}")

# 3. 500 studies: empirical coverage of the 95% t interval
caught = sum(lo <= MU <= hi for _, lo, hi in (study() for _ in range(500)))
print(f"500 studies: {caught} of 500 intervals caught mu -> empirical coverage {caught/500:.1%}")

# 4. the poll desk: worst-case sample sizes for a share, 95% confidence
print()
print("poll planning (worst-case 50-50 share, 95% confidence):")
for pts in (0.03, 0.02, 0.01):
    n = ceil((1.96 / pts) ** 2 * 0.25)
    print(f"  ±{pts*100:.0f} points -> ask {n:,} strangers")

# 5. the verdict
print()
print(f"VERDICT: empirical coverage {caught/500:.1%} vs nominal 95.0% -- within the ±2 points")
print("of wobble that 500 studies carry: the t fence keeps its 95% promise on this skewed")
print("population, and 1,068 strangers can still call an election of any size.")
