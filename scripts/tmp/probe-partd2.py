"""Round 15 Part D probe #2 — remaining facts: registry, lut sampling,
BoundaryNorm+extend colorbar, grayscale string spec, HSV, copy semantics."""
import matplotlib
import matplotlib.colors as mcolors
import matplotlib.pyplot as plt
import numpy as np

matplotlib.use("agg", force=True)

print("registry size:", len(matplotlib.colormaps))
print("rcParams image.cmap:", plt.rcParams["image.cmap"])
print("get_cmap('viridis', 8).N:", plt.get_cmap("viridis", 8).N)

print("\n=== qualitative map on continuous values (plateaus) ===")
tab10 = plt.get_cmap("tab10")
samples = [tab10(x) for x in np.linspace(0, 1, 21)]
uniq = []
for s in samples:
    if not uniq or s != uniq[-1]:
        uniq.append(s)
print("21 samples across tab10 ->", len(uniq), "distinct colors (N=10 expected)")

print("\n=== grayscale string spec + HSV ===")
print("to_rgba('0.5'):", mcolors.to_rgba("0.5"))
try:
    mcolors.to_rgba(0.25)
except ValueError as e:
    print("to_rgba(0.25) ValueError:", e)
print("rgb_to_hsv(#D55E00):", mcolors.rgb_to_hsv(mcolors.to_rgb("#D55E00")))
print("rgb_to_hsv(#009E73):", mcolors.rgb_to_hsv(mcolors.to_rgb("#009E73")))
print("rgb_to_hsv(#F0E442):", mcolors.rgb_to_hsv(mcolors.to_rgb("#F0E442")))

print("\n=== copy / mutation semantics ===")
vir = plt.get_cmap("viridis")
snapshot = vir(np.ma.masked_array([0.5], mask=[True]))
print("original bad (before any set):", snapshot)
mutated = vir.copy()
mutated.set_bad(color="rebeccapurple", alpha=1.0)
print("after set_bad on a COPY — copy bad:", mutated(np.ma.masked_array([0.5], mask=[True])))
print("                     original bad:", vir(np.ma.masked_array([0.5], mask=[True])))
we = vir.with_extremes(under="blue")
print("with_extremes returns new:", we(-0.5), "original still:", vir(-0.5))

print("\n=== BoundaryNorm + extend + colorbar end-to-end ===")
bounds = [-2, -1, 0, 1, 2]
cmap6 = plt.get_cmap("coolwarm", 6)
bn = mcolors.BoundaryNorm(bounds, ncolors=6, extend="both")
fig, ax = plt.subplots(figsize=(5, 4))
data = np.array([[-2.0, -1.5, -0.5], [0.5, 1.5, 2.0]])
im = ax.pcolormesh(data, cmap=cmap6, norm=bn)
cbar = fig.colorbar(im, ax=ax, extend="both")
print("cbar extend:", cbar.extend, "norm type:", type(im.norm).__name__)
print("norm call ([−2.5, 0, 2.5]):", bn(np.array([-2.5, 0.0, 2.5])))
print("im.norm is bn:", im.norm is bn)

print("\n=== LogNorm edge: zero and negative ===")
ln = mcolors.LogNorm(vmin=1, vmax=1000)
with np.errstate(divide="ignore"):
    print("LogNorm(1,1000)(0):", ln(np.array([0.0])))
try:
    mcolors.LogNorm(vmin=0, vmax=10)
    print("LogNorm(0,10) constructed; calling:")
    mcolors.LogNorm(vmin=0, vmax=10)(np.array([0.5]))
except ValueError as e:
    print("LogNorm(0,10) ValueError:", e)

print("\n=== TwoSlope misuse ===")
try:
    mcolors.TwoSlopeNorm(vcenter=30, vmin=-20, vmax=20)(np.array([0.0]))
except ValueError as e:
    print("TwoSlopeNorm vcenter outside ValueError:", e)

print("\n=== scatter c= channel with norm ===")
fig2, ax2 = plt.subplots(figsize=(5, 4))
xs = np.linspace(0, 10, 8)
vals = np.array([-1.0, -0.5, -0.2, 0.0, 0.3, 0.7, 1.2, 2.0])
sc = ax2.scatter(xs, xs, c=vals, cmap="coolwarm", norm=mcolors.TwoSlopeNorm(vcenter=0))
print("scatter norm type:", type(sc.norm).__name__)
print("scatter cmap name:", sc.cmap.name)
print("first/last facecolor:", mcolors.to_hex(sc.cmap(sc.norm(vals[0]))), mcolors.to_hex(sc.cmap(sc.norm(vals[-1]))))

print("\n=== pcolormesh + TwoSlopeNorm + colorbar ticks ===")
fig3, ax3 = plt.subplots(figsize=(5.5, 4))
anom = np.array([[-1.8, -1.2, -0.4], [0.3, 0.9, 1.6], [2.1, 0.1, -0.7]])
norm3 = mcolors.TwoSlopeNorm(vmin=-2.0, vcenter=0.0, vmax=2.0)
im3 = ax3.pcolormesh(anom, cmap="RdBu_r", norm=norm3)
cb3 = fig3.colorbar(im3, ax=ax3, label="anomaly (deg C)")
print("norm(-2,0,2):", norm3(np.array([-2.0, 0.0, 2.0])))
print("cb3 locator ticks:", type(cb3.locator).__name__)
print("cb3 label:", cb3.ax.get_ylabel())

print("\n=== discrete ListedColormap + BoundaryNorm colorbar ===")
fig4, ax4 = plt.subplots(figsize=(5, 4))
bin_cmap = mcolors.ListedColormap(["#052f5f", "#3b6ea5", "#d9d9d9", "#e6b95c", "#8c510a"])
bn4 = mcolors.BoundaryNorm([-30, -10, -2, 2, 10, 30], ncolors=bin_cmap.N)
im4 = ax4.pcolormesh(np.array([[-25.0, -5.0, 0.0], [5.0, 15.0, 28.0]]), cmap=bin_cmap, norm=bn4)
cb4 = fig4.colorbar(im4, ax=ax4, extend="neither", spacing="uniform")
print("im4 norm type:", type(im4.norm).__name__, "cmap N:", im4.cmap.N)
print("bn4([-25,-5,0,5,15,28]):", bn4(np.array([-25.0, -5.0, 0.0, 5.0, 15.0, 28.0])))

print("\n=== alpha stacking demo feasibility ===")
fig5, ax5 = plt.subplots(figsize=(4.8, 4))
rng = np.random.default_rng(4)
pts = rng.normal(0, 1, (150, 2))
sc5 = ax5.scatter(pts[:, 0], pts[:, 1], s=42, c="#0f766e", alpha=0.25, lw=0)
print("n points:", len(sc5.get_offsets()), "alpha:", sc5.get_alpha())

print("\n=== get_cmap deprecation check (3.8.4) ===")
import warnings
with warnings.catch_warnings(record=True) as w:
    warnings.simplefilter("always")
    plt.get_cmap("viridis")
    print("warnings:", [str(x.message) for x in w])
