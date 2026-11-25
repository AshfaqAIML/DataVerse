import math
from statistics import mean, stdev
from math import erf, sqrt

def t_p(t, df, n=3000):
    lg = math.lgamma((df + 1) / 2) - math.lgamma(df / 2) - 0.5 * math.log(df * math.pi)
    def pdf(x):
        return math.exp(lg - (df + 1) / 2 * math.log(1 + x * x / df))
    h = abs(t) / n
    s = pdf(abs(t)) + sum((4 if i % 2 else 2) * pdf(i * h) for i in range(1, n))
    return 2 * (0.5 - (pdf(0) + s) * h / 3)

def phi(x):
    return 0.5 * (1 + erf(x / sqrt(2)))

print("== sanity: t=2.776, df=4 ->", round(t_p(2.776, 4), 6), "(want ~0.05)")
print("== sanity: t=2.5, df=24 ->", round(t_p(2.5, 24), 6), "(want ~0.02)")
print("== high-res cross-check (n=60000) for the values used below")

print()
print("==== SD-03 DERIVATION: 5-person stress workshop ====")
before, after = [78, 65, 90, 72, 84], [71, 63, 78, 74, 77]
n = len(before)
d = [a - b for a, b in zip(after, before)]
print("before:", before, "mean", mean(before), "sd", round(stdev(before), 4))
print("after: ", after, "mean", mean(after), "sd", round(stdev(after), 4))
print("d = after - before:", d)
print("sum d:", sum(d), " dbar:", mean(d))
gaps = [x - mean(d) for x in d]
print("gaps from dbar:", gaps)
sq = [g * g for g in gaps]
print("squared:", sq, "sum:", sum(sq))
print("s_d^2 = sum/4 =", sum(sq) / 4, " s_d =", stdev(d))
se = stdev(d) / n ** 0.5
print("SE = s_d/sqrt(5) =", se)
t = mean(d) / se
print("t =", t, " df =", n - 1)
print("p (n=3000):", round(t_p(t, 4), 6), " p (n=60000):", round(t_p(t, 4, 60000), 6))
va, vb = stdev(before) ** 2 / n, stdev(after) ** 2 / n
se_w = (va + vb) ** 0.5
t_w = (mean(after) - mean(before)) / se_w
df_w = (va + vb) ** 2 / (va ** 2 / (n - 1) + vb ** 2 / (n - 1))
print("unpaired: SE_welch =", round(se_w, 4), " t_welch =", round(t_w, 4), " df_welch =", round(df_w, 2))
print("p welch (n=3000):", round(t_p(t_w, df_w), 6), " (n=60000):", round(t_p(t_w, df_w, 60000), 6))
print("SE ratio unpaired/paired:", se_w / se)
r_check = sum((x - mean(before)) * (y - mean(after)) for x, y in zip(before, after)) / (n - 1)
print("columns move together (covariance):", round(r_check, 2))

print()
print("==== SD-04 DERIVATION: Cohen's d on Workshop A couriers ====")
SWIFT = [15, 16, 17, 17, 18, 18, 19, 19, 20, 20, 21, 21, 22, 22, 23, 23, 24, 24, 25, 25,
         26, 26, 27, 28, 29, 30, 31, 32, 33, 35, 37, 39, 41, 44, 47, 52, 58, 64, 72, 86]
PARC = [21, 22, 22, 22, 23, 23, 23, 23, 24, 24, 24, 24, 24, 25, 25, 25, 25, 25, 26, 26,
        26, 26, 27, 27, 27, 27, 28, 28, 28, 29, 29, 30, 30, 31, 31, 32, 32, 33, 33, 34]
na = nb = 40
ma, mb = mean(SWIFT), mean(PARC)
sa, sb = stdev(SWIFT), stdev(PARC)
print(f"SwiftEx: n={na} mean={ma:.4f} sd={sa:.4f}")
print(f"ParcLine: n={nb} mean={mb:.4f} sd={sb:.4f}")
gap = ma - mb
print("gap =", round(gap, 4))
sp2 = ((na - 1) * sa ** 2 + (nb - 1) * sb ** 2) / (na + nb - 2)
sp = sp2 ** 0.5
print(f"s_pooled^2 = (39*{sa**2:.4f} + 39*{sb**2:.4f})/78 = {sp2:.4f}")
print(f"s_pooled = {sp:.4f}")
dd = gap / sp
print(f"d = {gap:.2f}/{sp:.2f} = {dd:.4f}")
print(f"overlap 2*Phi(-d/2) = {2 * phi(-dd / 2):.4f}")
print(f"P(random Parc faster than random Swift) = Phi(d/sqrt(2)) = {phi(dd / sqrt(2)):.4f}")
print("benchmarks: d=0.2 ->", f"{2*phi(-0.1):.0%}", " d=0.5 ->", f"{2*phi(-0.25):.0%}", " d=0.8 ->", f"{2*phi(-0.4):.0%}")
