import random
from math import sqrt, erf

def phi(x): return 0.5*(1+erf(x/sqrt(2)))

random.seed(1)
n = 16
df = n - 1
lam = (4.0/5.3572)*sqrt(n)   # 2.986
tstar = 2.131
tot = 0.0
B = 200000
for _ in range(B):
    v = sum(random.gauss(0,1)**2 for _ in range(df))
    s = tstar*sqrt(v/df)
    tot += phi(lam - s) + phi(-s - lam)
print("MC power via conditioning:", tot/B)

# direct simulation of the t statistic for comparison
hits = 0
for _ in range(20000):
    d = [random.gauss(-4.0, 5.3572) for _ in range(n)]
    m = sum(d)/n
    sd = (sum((x-m)**2 for x in d)/(n-1))**0.5
    t = m/(sd/n**0.5)
    hits += abs(t) > tstar
print("direct simulation power:", hits/20000)
