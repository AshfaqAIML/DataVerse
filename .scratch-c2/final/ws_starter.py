import random
from math import ceil
from statistics import mean, stdev

# 1. the population: 10,000 delivery times (minutes), a seeded mixture
random.seed(1067)
population = []
for _ in range(9_000):   # ordinary city deliveries
    population.append(max(4.0, random.gauss(16.0, 4.0)))
for _ in range(1_000):   # the slow tail: traffic, retries, lost parcels
    population.append(16.0 + random.expovariate(1 / 9.0))
population = [round(x, 1) for x in population]
# TODO 1: MU = the population's mean; print the opening line (n, mu, sd, shape)

T99 = 1.984  # t*(0.975, 99): the 95% fence at n = 100 (sc-06's table)

# 2. one study: an SRS of 100 -> xbar, s -> the 95% t interval -> caught mu?
# TODO 2: def study(): random.sample(population, 100); mean, stdev;
#         half = T99 * s / 10.0; return xbar, s, xbar - half, xbar + half
#         run once; print xbar, s, the interval, and whether it caught MU

# 3. the whole study, 500 times: empirical coverage of the 95% t interval
# TODO 3: loop 500 times; count the catches; print "N of 500 intervals caught mu"

# 4. the poll desk: worst-case sample sizes for a share at 95% confidence
# TODO 4: for pts in (0.03, 0.02, 0.01): n = ceil((1.96/pts)**2 * 0.25); print the table

# 5. the verdict
# TODO 5: print empirical coverage vs nominal 95.0%, the wobble 500 studies
#         carry, and the closing sentence about population size
