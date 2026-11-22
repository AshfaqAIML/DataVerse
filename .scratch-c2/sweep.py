import random
from statistics import mean, stdev

def build(seed, n_fast, mu_fast, sd_fast, tail_scale, tail_share_denom=10_000):
    random.seed(seed)
    n_tail = 10_000 - n_fast
    pop = [max(4.0, random.gauss(mu_fast, sd_fast)) for _ in range(n_fast)]
    pop += [mu_fast + random.expovariate(1 / tail_scale) for _ in range(n_tail)]
    return [round(x, 1) for x in pop]

def coverage(pop, reps=500, n=100, T=1.984, seed=1067):
    MU = mean(pop)
    random.seed(seed)
    caught = 0
    for _ in range(reps):
        s = random.sample(pop, n)
        xbar, sd = mean(s), stdev(s)
        half = T * sd / 10.0
        caught += (xbar - half) <= MU <= (xbar + half)
    return MU, stdev(pop), caught / reps

for n_fast, tail in ((8_000, 18.0), (8_000, 12.0), (8_000, 9.0), (8_500, 12.0), (9_000, 9.0)):
    pop = build(1067, n_fast, 16.0, 4.0, tail)
    MU, SD, cov = coverage(pop)
    print(f"fast {n_fast}, tail scale {tail}: mu {MU:.2f}, sd {SD:.2f}, coverage {cov:.1%}")
