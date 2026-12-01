"""Pre-compute prose-cited numbers for Part F authoring."""
import numpy as np
from statistics import NormalDist, mean as pmean

z = NormalDist().inv_cdf(0.975)

print("=== A. daily sample (12) SD/SEM/CI ===")
daily = np.array([32, 45, 38, 51, 27, 60, 42, 48, 35, 55, 30, 44])
n = len(daily)
sd = daily.std(ddof=1)
sem = sd / n**0.5
print("n", n, "mean", daily.mean(), "median", np.median(daily))
print("sd ddof1", round(sd, 4), "sd ddof0", round(daily.std(ddof=0), 4))
print("sem", round(sem, 4))
print("ci95", round(daily.mean() - z*sem, 4), round(daily.mean() + z*sem, 4))
print("pi95 half-width", round(z*sd, 4))

print()
print("=== B. skew dataset: daily revenue (thousands) ===")
rev = np.array([18, 22, 25, 27, 31, 34, 36, 39, 45, 58, 72, 96])
m = rev.mean(); s = rev.std(ddof=0)
g1 = float(np.mean(((rev - m) / s) ** 3))
print("mean", m, "median", np.median(rev), "g1", round(g1, 4))
print("sd ddof0", round(s, 4))

print()
print("=== C. bimodal: orders per hour ===")
bimo = np.array([8, 10, 12, 14, 16, 18, 20, 22, 34, 36, 38, 40, 42, 44, 46, 48])
print("count", len(bimo), "min", bimo.min(), "max", bimo.max())

print()
print("=== D. colombo five-number ===")
colombo = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71, 56, 44, 59, 67, 51, 48])
kandy = np.array([38, 29, 41, 33, 27, 36, 44, 31, 25, 39, 34, 28, 42, 30, 37])
galle = np.array([45, 52, 48, 39, 57, 43, 50, 55, 41, 46, 58, 44, 49, 53, 42])
for name, arr in [("colombo", colombo), ("kandy", kandy), ("galle", galle)]:
    q1, med, q3 = np.percentile(arr, [25, 50, 75])
    iqr = q3 - q1
    lo, hi = q1 - 1.5*iqr, q3 + 1.5*iqr
    inl = arr[(arr >= lo) & (arr <= hi)]
    print(name, "q1", round(q1,4), "med", med, "q3", round(q3,4),
          "iqr", round(iqr,4), "fences", round(lo,4), round(hi,4),
          "whisk lo", inl.min(), "whisk hi", inl.max(),
          "fliers", arr[(arr < lo) | (arr > hi)].tolist(),
          "mean", round(arr.mean(),4), "sd", round(arr.std(ddof=1),4))

print()
print("=== E. KS distance colombo vs kandy ===")
def ecdf_vals(a):
    xs = np.sort(a)
    ys = np.arange(1, len(xs)+1) / len(xs)
    return xs, ys
xa, ya = ecdf_vals(colombo)
xb, yb = ecdf_vals(kandy)
allx = np.sort(np.concatenate([xa, xb]))
def ecdf_at(xs, ys, q):
    vals = np.zeros_like(q, dtype=float)
    for i, t in enumerate(q):
        below = xs[xs <= t]
        vals[i] = ys[len(below)-1] if len(below) else 0.0
    return vals
fa = ecdf_at(xa, ya, allx)
fb = ecdf_at(xb, yb, allx)
print("ks distance", round(float(np.max(np.abs(fa - fb))), 4))

print()
print("=== F. regression: price vs orders ===")
price = np.array([200, 212, 224, 236, 248, 260, 272, 284])
orders = np.array([245, 210, 214, 190, 188, 172, 158, 136])
r = float(np.corrcoef(price, orders)[0, 1])
slope, intercept = np.polyfit(price, orders, 1)
pred = slope*price + intercept
ssr = float(np.sum((orders - pred)**2))
sst = float(np.sum((orders - orders.mean())**2))
print("r", round(r, 6), "r2", round(1 - ssr/sst, 6), "r*r", round(r*r, 6))
print("slope", round(slope, 6), "intercept", round(intercept, 6))
print("mean price", price.mean(), "mean orders", round(orders.mean(), 4))
print("orders at price 230 (interp):", round(slope*230 + intercept, 4))
print("orders at price 350 (extrap):", round(slope*350 + intercept, 4))
print("residuals", [round(float(v), 2) for v in (orders - pred)])

print()
print("=== G. overlap trap: separate CIs overlap, diff CI excludes 0 ===")
# design: two weeks of daily orders, similar means, small SDs
week1 = np.array([42, 45, 44, 47, 43, 46, 44, 45, 43, 46, 44, 45])
week2 = np.array([45, 47, 46, 49, 45, 48, 46, 47, 45, 48, 46, 47])
m1, m2 = week1.mean(), week2.mean()
s1, s2 = week1.std(ddof=1), week2.std(ddof=1)
n1 = n2 = 12
ci1 = (m1 - z*s1/n1**0.5, m1 + z*s1/n1**0.5)
ci2 = (m2 - z*s2/n2**0.5, m2 + z*s2/n2**0.5)
se_d = float(np.sqrt(s1**2/n1 + s2**2/n2))
diff = float(m1 - m2)
print("m1", round(m1,4), "ci1", [round(v,4) for v in ci1])
print("m2", round(m2,4), "ci2", [round(v,4) for v in ci2])
print("overlap?", ci1[1] > ci2[0])
print("diff", round(diff,4), "se_d", round(se_d,4),
      "diff ci", [round(diff - z*se_d, 4), round(diff + z*se_d, 4)])

print()
print("=== H. FD rule on 30-day sample ===")
days = np.array([25, 31, 38, 42, 47, 44, 52, 58, 49, 41, 36, 33, 39, 46, 55,
                 61, 57, 48, 43, 37, 34, 40, 45, 50, 53, 59, 63, 54, 46, 35])
q1f, q3f = np.percentile(days, [25, 75])
iqrf = q3f - q1f
width = 2*iqrf/len(days)**(1/3)
print("n", len(days), "q1", q1f, "q3", q3f, "iqr", iqrf)
print("fd width", round(width, 4), "fd bins", int(np.ceil((days.max()-days.min())/width)))
print("np fd edges", np.histogram_bin_edges(days, bins="fd").shape)
print("sqrt-30", round(30**0.5, 4), "cbrt-30", round(30**(1/3), 4))

print()
print("=== I. violin KDE integral + Scott factor on colombo ===")
import matplotlib.mlab as mlab
kde = mlab.GaussianKDE(colombo, "scott")
print("factor", round(kde.factor, 6), "n^-1/5", round(15**(-1/5), 6))
grid = np.linspace(colombo.min()-1, colombo.max()+1, 400)
dens = kde.evaluate(grid)
print("integral", round(float(np.trapezoid(dens, grid)), 6))
print("max dens", round(float(dens.max()), 6))

print()
print("=== J. ecdf readback colombo first/last ===")
xs = np.sort(colombo)
print("first 3 x:", xs[:3].tolist(), "y:", [round(i/15, 4) for i in range(1, 4)])

print()
print("=== K. t-critical textbook values sanity (df 9, 2.262) ===")
# honest: these come from the t-distribution table, stdlib has no t quantile
print("z 0.975", round(z, 6))

print()
print("=== L. mean/median/SSD compare for a vs a-with-outlier ===")
a = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71, 56])
a_out = np.append(a, 250)
print("a mean", round(a.mean(),4), "median", np.median(a))
print("a_out mean", round(a_out.mean(),4), "median", np.median(a_out))
print("sd a", round(a.std(ddof=1),4), "sd a_out", round(a_out.std(ddof=1),4))
