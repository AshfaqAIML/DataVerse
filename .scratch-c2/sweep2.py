import random
from statistics import mean, stdev

def build(seed, n_fast, tail_scale):
    random.seed(seed)
    n_tail = 10_000 - n_fast
    pop = [max(4.0, random.gauss(16.0, 4.0)) for _ in range(n_fast)]
    pop += [16.0 + random.expovariate(1 / tail_scale) for _ in range(n_tail)]
    return [round(x, 1) for x in pop]

def coverage(pop, reps, n=100, T=1.984, seed=1067):
    MU = mean(pop)
    random.seed(seed)
    caught = 0
    for _ in range(reps):
        s = random.sample(pop, n)
        xbar, sd = mean(s), stdev(s)
        half = T * sd / 10.0
        caught += (xbar - half) <= MU <= (xbar + half)
    return caught / reps

for n_fast, tail in ((8_500, 12.0), (9_000, 9.0), (9_000, 7.0), (9_200, 8.0)):
    pop = build(1067, n_fast, tail)
    c2000 = coverage(pop, 2_000)
    c500 = coverage(pop, 500)
    print(f"fast {n_fast} tail {tail}: true-ish coverage (2000 reps) {c2000:.1%}; 500-rep run {c500:.1%}")
