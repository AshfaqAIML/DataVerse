import math
import random
from statistics import mean, stdev

def phi(x):
    return 0.5 * (1 + math.erf(x / math.sqrt(2)))

def t_pdf(x, df):
    lg = math.lgamma((df + 1) / 2) - math.lgamma(df / 2) - 0.5 * math.log(df * math.pi)
    return math.exp(lg - (df + 1) / 2 * math.log(1 + x * x / df))

def chi2_pdf(v, k):
    return (v ** (k / 2 - 1) * math.exp(-v / 2)) / (2 ** (k / 2) * math.gamma(k / 2))

def exact_power_two_sided(ncp, df, crit):
    """P(|T| > crit) for T noncentral t with df, ncp — integrate over V ~ chi2_df."""
    # integrate over v in (0, 60*df]; tail beyond is negligible
    hi = 80 * df
    N = 20000
    h = hi / N
    total = 0.0
    for i in range(N + 1):
        v = i * h
        w = 1 if i in (0, N) else (4 if i % 2 else 2)
        thresh = crit * math.sqrt(v / df)
        p = (1 - phi(thresh - ncp)) + phi(-thresh - ncp)  # upper + lower tail
        total += w * p * chi2_pdf(v, df)
    return total * h / 3

SD, DELTA = 5.357, 4.0
TSTAR = {5: 2.776, 15: 2.145, 17: 2.120, 20: 2.093}
for n, crit in TSTAR.items():
    df = n - 1
    ncp = DELTA / (SD / math.sqrt(n))
    exact = exact_power_two_sided(ncp, df, crit)
    zapprox = phi(ncp - crit) + phi(-ncp - crit)
    print(f"n = {n:>2}: ncp = {ncp:.3f}  exact two-sided power = {exact:.4f}   z-approx = {zapprox:.4f}")

print()
print("== seed stability for the s4_ex2_plan simulation (seeds 104, 7, 2024) ==")
for seed in (104, 7, 2024):
    random.seed(seed)
    powers = {}
    for n in (5, 15, 17, 20):
        hits = 0
        for _ in range(4000):
            d = [random.gauss(-DELTA, SD) for _ in range(n)]
            hits += abs(mean(d) / (stdev(d) / n ** 0.5)) > TSTAR[n]
        powers[n] = hits / 4000
    print(f"seed {seed}: " + "  ".join(f"n={n}:{p:.1%}" for n, p in powers.items()))

print()
print("== coffee p precision (Simpson 3000 vs 60000) ==")
lg = math.lgamma(4.5) - math.lgamma(4) - 0.5 * math.log(8 * math.pi)
def pdf(x):
    return math.exp(lg - 4.5 * math.log(1 + x * x / 8))
def t_p(t, N):
    h = abs(t) / N
    s = pdf(abs(t)) + sum((4 if i % 2 else 2) * pdf(i * h) for i in range(1, N))
    return 2 * (0.5 - (pdf(0) + s) * h / 3)
print(f"t=-10.44: p(3000) = {t_p(-10.44, 3000):.3e}   p(60000) = {t_p(-10.44, 60000):.3e}")
print(f"t=-2.1704, df=4: p(3000) = {t_p(-2.1704, 4):.6f}")
