"""Round 17 API probes for Part F — Statistical Visualization.

Grounds every teaching claim in the pinned build (mpl 3.8.4, np 2.0.2).
"""
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from statistics import NormalDist

print("=== 1. ax.hist density math ===")
data = np.array([2, 3, 3, 5, 5, 5, 7, 8, 9, 11])
counts, edges = np.histogram(data, bins=4)
print("counts:", counts.tolist(), "edges:", edges.tolist())
fig0, ax0 = plt.subplots()
n, b, patches = ax0.hist(data, bins=4)
print("hist counts:", n.tolist())
nd, bd, _ = plt.hist(data, bins=4, density=True)
print("hist density:", nd.tolist())
print("sum(density*width):", float(np.sum(nd * np.diff(bd))))
print("range:", float(data.max() - data.min()), "bin width:", float(bd[1] - bd[0]))

print()
print("=== 2. histtype='step' + stacked ===")
fig, ax = plt.subplots()
n1, _, _ = ax.hist(data, bins=4, histtype="step", label="a")
print("step counts:", n1.tolist())

print()
print("=== 3. percentiles / five-number summary ===")
sample = np.array([4, 8, 6, 5, 3, 9, 10, 12, 7, 21])  # one outlier
q = np.percentile(sample, [25, 50, 75])
print("sorted:", np.sort(sample).tolist())
print("q1,med,q3:", q.tolist())
iqr = float(q[2] - q[0])
print("iqr:", iqr, "lo fence:", q[0] - 1.5 * iqr, "hi fence:", q[2] + 1.5 * iqr)

print()
print("=== 4. ax.boxplot readbacks ===")
fig, ax = plt.subplots()
bp = ax.boxplot([sample, np.array([1, 2, 2, 3, 3, 4, 4, 5])])
print("bp keys:", sorted(bp.keys()))
print("whisker lo:", [ln.get_ydata()[1] for ln in bp["whiskers"]])
print("whisker hi:", [ln.get_ydata()[1] for ln in bp["whiskers"]])
print("caps:", [ln.get_ydata()[0] for ln in bp["caps"]])
print("medians:", [ln.get_ydata()[0] for ln in bp["medians"]])
print("boxes:", [float(min(patch.get_ydata())) for patch in bp["boxes"]])
print("fliers:", [ln.get_ydata().tolist() for ln in bp["fliers"]])
print("means marker if shown:")
bp2 = ax.boxplot([sample], showmeans=True)
print("means:", [ln.get_ydata()[0] for ln in bp2["means"]])

print()
print("=== 5. violinplot readbacks + mlab.GaussianKDE ===")
import matplotlib.mlab as mlab
rng = np.random.default_rng(3)
g = rng.normal(10, 2, 60)
kde = mlab.GaussianKDE(g, "scott")
print("kde factor:", kde.factor)
print("n**(-1/5):", 60 ** (-1 / 5))
fig, ax = plt.subplots()
vp = ax.violinplot([g, g * 2], showmedians=True)
print("vp keys:", sorted(vp.keys()))
print("bodies:", len(vp["bodies"]))
path = vp["bodies"][0].get_paths()[0]
print("body vertices:", len(path.vertices))
print("cmins:", [float(np.min(b.get_paths()[0].vertices[:, 1])) for b in vp["bodies"]])
print("cmaxes:", [float(np.max(b.get_paths()[0].vertices[:, 1])) for b in vp["bodies"]])

print()
print("=== 6. errorbar readbacks ===")
fig, ax = plt.subplots()
x = np.arange(3)
y = np.array([10.0, 12.0, 9.0])
eb = ax.errorbar(x, y, yerr=0.5, capsize=4, fmt="o")
print("eb type:", type(eb).__name__)
print("eb[0]:", type(eb[0]).__name__, "eb[1] caplines:", len(eb[1]), "eb[2] barcols:", len(eb[2]))
print("ydata:", eb[0].get_ydata().tolist())

print()
print("=== 7. corrcoef / polyfit / r2 ===")
xs = np.array([1, 2, 3, 4, 5, 6, 7, 8])
ys = np.array([2.1, 3.9, 6.2, 7.8, 10.3, 12.1, 13.7, 16.2])
r = np.corrcoef(xs, ys)
print("corrcoef matrix shape:", r.shape)
print("r:", float(r[0, 1]))
slope, intercept = np.polyfit(xs, ys, 1)
print("slope:", slope, "intercept:", intercept)
pred = slope * xs + intercept
ss_res = float(np.sum((ys - pred) ** 2))
ss_tot = float(np.sum((ys - ys.mean()) ** 2))
print("r2:", 1 - ss_res / ss_tot, "r**2:", float(r[0, 1]) ** 2)

print()
print("=== 8. NormalDist ===")
z = NormalDist().inv_cdf(0.975)
print("z 97.5%:", z)
nd_ = NormalDist(10, 2)
print("cdf(12):", nd_.cdf(12))

print()
print("=== 9. ax.ecdf (3.8 new?) ===")
fig, ax = plt.subplots()
try:
    line = ax.ecdf(data)
    print("ecdf OK:", type(line).__name__)
    ld = line.get_data()
    print("ecdf x:", np.round(ld[0], 2).tolist())
    print("ecdf y:", ld[1].tolist())
except Exception as e:
    print("ecdf FAILS:", type(e).__name__, str(e)[:100])

print()
print("=== 9b. violin xs range rule (min-7bw, max+7bw?) ===")
bw_g = 0.4409301031108602 * float(np.std(g, ddof=1))
print("std ddof=1:", float(np.std(g, ddof=1)), "bw:", bw_g)
print("data min/max:", float(g.min()), float(g.max()))
print("min-7bw:", float(g.min()) - 7 * bw_g, "max+7bw:", float(g.max()) + 7 * bw_g)

print()
print("=== 10. Freedman-Diaconis with plt.hist bins rule ===")
q1f, q3f = np.percentile(g, [25, 75])
iqr_f = q3f - q1f
width = 2 * iqr_f / len(g) ** (1 / 3)
print("fd width:", width, "fd bins:", int(np.ceil((g.max() - g.min()) / width)))
print("np.histogram fd:", np.histogram_bin_edges(g, bins="fd").shape)

print()
print("=== 11. violinplot single-value dataset graceful fallback ===")
fig, ax = plt.subplots()
vp1 = ax.violinplot([np.array([5.0, 5.0, 5.0, 5.0])])
print("const verts x range:", vp1["bodies"][0].get_paths()[0].vertices[:, 1].min(),
      vp1["bodies"][0].get_paths()[0].vertices[:, 1].max())

print()
print("=== 12. skewness via manual formula (Fisher-Pearson g1) ===")
d2 = np.array([1, 2, 2, 3, 3, 3, 4, 4, 5, 9, 12, 15])
m = d2.mean()
s = d2.std(ddof=0)
g1 = float(np.mean(((d2 - m) / s) ** 3))
print("mean:", m, "std:", s, "g1:", g1)
print("mean vs median:", m, float(np.median(d2)))

print()
print("=== 13. boxplot patchevent multi-group + positions ===")
fig, ax = plt.subplots()
bp = ax.boxplot([sample, sample * 0.5 + 3], positions=[1, 2.5], widths=0.35,
                labels=["a", "b"])
print("x pos of boxes:", [float(ln.get_xdata().mean()) for ln in bp["boxes"]])

print()
print("=== 13b. cbook.violin_stats range rule ===")
import matplotlib.cbook as cbook
vpst = cbook.violin_stats([g], lambda X, coords: mlab.GaussianKDE(X, "scott").evaluate(coords), points=100)
print("vpstats keys:", sorted(vpst[0].keys()))
print("vals[0] min/max:", float(vpst[0]["vals"].min()), float(vpst[0]["vals"].max()))
print("coords:", vpst[0]["coords"].shape, float(vpst[0]["coords"].min()), float(vpst[0]["coords"].max()))

print()
print("=== 14. fill_between for manual violin ===")
grid = np.linspace(g.min() - 1, g.max() + 1, 200)
dens = kde.evaluate(grid)
print("grid pts:", len(grid), "max density:", float(dens.max()))
print("integral approx:", float(np.trapezoid(dens, grid)))

print()
print("=== 15. statsmodels-free mean-diff CI ===")
a = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71, 56])
b = np.array([38, 29, 41, 33, 27, 36, 44, 31, 25, 39])
se_d = float(np.sqrt(a.var(ddof=1) / len(a) + b.var(ddof=1) / len(b)))
diff = float(a.mean() - b.mean())
lo, hi = diff - z * se_d, diff + z * se_d
print("diff:", round(diff, 4), "se_d:", round(se_d, 4), "ci:", round(lo, 4), round(hi, 4))
print("overlap of separate CIs?",
      (a.mean() - z * a.std(ddof=1) / 10 ** 0.5) < (b.mean() + z * b.std(ddof=1) / 10 ** 0.5))
