import math, random, statistics
random.seed(11)
DF, N = 29, 10_000
C = math.exp(math.lgamma(15) - math.lgamma(14.5)) / math.sqrt(DF * math.pi)
def pdf(t): return C * (1 + t * t / DF) ** (-15)
def p_two(t, m=120):
    a, h = abs(t), (12 - abs(t)) / m
    s = pdf(a) + pdf(12) + 4 * sum(pdf(a + (i + .5) * h) for i in range(m)) + 2 * sum(pdf(a + i * h) for i in range(1, m))
    return 2 * s * h / 6
ps = []
for _ in range(N):
    xs = [random.gauss(0, 1) for _ in range(30)]
    ps.append(p_two(statistics.fmean(xs) / (statistics.stdev(xs) / math.sqrt(30))))
print(f"{N:,} experiments where NOTHING is going on - where do the p-values land?")
for lo, hi in ((0, .05), (.05, .1), (.1, .25), (.25, .5), (.5, 1.0)):
    n = sum(lo < p <= hi for p in ps)
    print(f"  p in ({lo:.2f}, {hi:.2f}]: {n:5,}   expected about {N * (hi - lo):,.0f}")
print(f"'significant at 5%': {sum(p <= 0.05 for p in ps) / N:.1%} - sd-01's false-alarm budget, cashed in full")
print(f"smallest p among {N:,} null runs: {min(ps):.4f} - a 'highly significant' night of nothing")
