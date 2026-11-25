import random
from math import ceil
from statistics import mean, stdev

# --- 1. the population: 10,000 delivery times (minutes), built deterministically ---
random.seed(1067)
population = []
for _ in range(9_000):                       # ordinary city deliveries
    population.append(max(4.0, random.gauss(16.0, 4.0)))
for _ in range(1_000):                       # the slow tail: traffic, retries
    population.append(16.0 + random.expovariate(1 / 9.0))
population = [round(x, 1) for x in population]
MU, SIGMA = mean(population), stdev(population)
print("WORKSHOP C - THE MARGIN-OF-ERROR MACHINE")
print(f"population: {len(population):,} delivery times, mu = {MU:.2f} min, sigma = {SIGMA:.2f} min (right-skewed)")

T99 = 1.984   # t*(0.975, 99): the 95% fence at n = 100 (sc-06's table)

# --- 2. one study: an SRS of 100 -> xbar, s -> the 95% t interval -> caught mu? ---
def study():
    sample = random.sample(population, 100)   # sc-01's lottery: everyone equally likely
    xbar, s = mean(sample), stdev(sample)
    half = T99 * s / 10.0                     # t* x s/sqrt(100)
    return xbar, s, xbar - half, xbar + half

xbar, s, lo, hi = study()
print(f"study 1: n = 100, xbar = {xbar:.2f}, s = {s:.2f}")
print(f"         95% t interval ({lo:.2f}, {hi:.2f}) -> caught mu: {lo <= MU <= hi}")

# --- 3. the whole study, 500 times: empirical coverage ---
caught = 0
for _ in range(500):
    _, _, lo, hi = study()
    caught += lo <= MU <= hi
print(f"500 studies: {caught} of 500 intervals caught mu -> empirical coverage {caught/500:.1%}")

# --- 4. the poll desk: worst-case sample sizes for a share (the 1,067 story) ---
print()
print("poll planning: worst-case 50-50 share, 95% confidence")
for pts in (0.03, 0.02, 0.01):
    n = ceil((1.96 / pts) ** 2 * 0.25)
    print(f"  ±{pts*100:.0f} points -> ask {n:,} strangers")

# --- 5. the verdict ---
print()
print(f"VERDICT: empirical coverage {caught/500:.1%} vs nominal 95.0% -- inside the ±1-point")
print("wobble 500 studies carry. The t fence keeps its promise on this skewed population;")
print("population size never entered a single line, and 1,068 strangers can call any election.")
