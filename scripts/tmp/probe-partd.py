"""Round 15 Part D probe — verify every color/colormap/norm API fact
against the pinned build (matplotlib 3.8.4, numpy 2.0.2)."""
import inspect
import matplotlib
import matplotlib.colors as mcolors
import matplotlib.pyplot as plt
import numpy as np

matplotlib.use("agg", force=True)

print("=== VERSIONS ===")
print(matplotlib.__version__, np.__version__)

print("\n=== SIGNATURES ===")
for f in [
    mcolors.to_rgb, mcolors.to_rgba, mcolors.to_hex, mcolors.is_color_like,
    plt.get_cmap,
    mcolors.ListedColormap.__init__,
    mcolors.LinearSegmentedColormap.from_list,
    mcolors.Colormap.resampled,
    mcolors.Colormap.reversed,
    mcolors.Normalize.__init__,
    mcolors.LogNorm.__init__,
    mcolors.SymLogNorm.__init__,
    mcolors.TwoSlopeNorm.__init__,
    mcolors.BoundaryNorm.__init__,
    mcolors.PowerNorm.__init__,
    matplotlib.figure.Figure.colorbar,
]:
    print(f"{f.__qualname__}{inspect.signature(f)}")

print("\n=== EXISTENCE CHECKS ===")
cmap = plt.get_cmap("viridis")
print("has with_extremes:", hasattr(cmap, "with_extremes"))
print("has set_under/over/bad:", all(hasattr(cmap, m) for m in ("set_under", "set_over", "set_bad")))
print("has matplotlib.colormaps registry:", hasattr(matplotlib, "colormaps"))
print("colormaps['viridis'] is same:", matplotlib.colormaps["viridis"] is cmap)
print("cmap.N:", cmap.N, "cmap.name:", cmap.name)

print("\n=== COLOR SPEC CONVERSIONS ===")
print("to_rgba('teal'):", mcolors.to_rgba("teal"))
print("to_rgba('tab:blue'):", mcolors.to_rgba("tab:blue"))
print("to_rgb('#0f766e'):", mcolors.to_rgb("#0f766e"))
print("to_hex((0.0, 0.5, 0.5)):", mcolors.to_hex((0.0, 0.5, 0.5)))
print("to_hex('#0f766e80', keep_alpha=True):", mcolors.to_hex("#0f766e80", keep_alpha=True))
print("to_hex('#0f766e'):", mcolors.to_hex("#0f766e"))
print("to_rgba('C0'):", mcolors.to_rgba("C0"))
print("to_rgba('r', alpha=0.3):", mcolors.to_rgba("r", alpha=0.3))
print("to_rgba('red', alpha=0.5):", mcolors.to_rgba("red", alpha=0.5))
print("is_color_like('notacolor'):", mcolors.is_color_like("notacolor"))
print("is_color_like('#0f766e'):", mcolors.is_color_like("#0f766e"))
try:
    mcolors.to_rgba("notacolor")
except ValueError as e:
    print("to_rgba('notacolor') ValueError:", e)

print("\n=== NAMED COLOR COUNTS ===")
print("BASE_COLORS:", len(mcolors.BASE_COLORS))
print("TABLEAU_COLORS:", len(mcolors.TABLEAU_COLORS))
print("CSS4_COLORS:", len(mcolors.CSS4_COLORS))
print("XKCD_COLORS:", len(mcolors.XKCD_COLORS))
print("named mapping:", len(mcolors.get_named_colors_mapping()))
print("tab:blue in CSS4:", "tab:blue" in mcolors.CSS4_COLORS)

print("\n=== COLORMAP SAMPLING ===")
print("viridis(0.5):", cmap(0.5))
print("viridis(0.0):", cmap(0.0))
print("viridis(1.0):", cmap(1.0))
print("viridis(-0.5) [under default]:", cmap(-0.5))
print("viridis(1.5) [over default]:", cmap(1.5))
masked = np.ma.masked_array([0.2, 0.8], mask=[False, True])
print("viridis(masked) [bad default]:", cmap(masked))
cmap2 = cmap.with_extremes(bad="red", under="blue", over="yellow") if hasattr(cmap, "with_extremes") else cmap
print("with_extremes bad/under/over:", cmap2(np.ma.masked_array([0.2], mask=[True])), cmap2(-0.5), cmap2(1.5))
rv = cmap.reversed()
print("reversed name:", rv.name, "viridis_r(0.5)==rv(0.5):", plt.get_cmap("viridis_r")(0.5) == rv(0.5))
res = cmap.resampled(8)
print("resampled(8).N:", res.N, "N:", res.N)

print("\n=== LISTED / LINEAR SEGMENTED ===")
lc = mcolors.ListedColormap(["#0f766e", "tab:orange", "#4338ca"])
print("ListedColormap N:", lc.N, "colors:", lc.colors)
print("lc(0.0), lc(0.5), lc(0.99):", lc(0.0), lc(0.5), lc(0.99))
ls = mcolors.LinearSegmentedColormap.from_list("duo", ["#0f766e", "#b45309"])
print("from_list(0.5):", ls(0.5))
ls3 = mcolors.LinearSegmentedColormap.from_list("tri", ["#0f766e", "#f5f5f4", "#b45309"])
print("from_list 3-stop mid:", ls3(0.5))

print("\n=== NORMALIZATION ===")
n = mcolors.Normalize(vmin=0, vmax=10)
print("Normalize(0,10)([0,5,10]):", n(np.array([0, 5, 10.0])))
print("Normalize clip out-of-range ([−5,15]):", n(np.array([-5.0, 15.0])))
n2 = mcolors.Normalize()  # lazy autoscale
print("autoscale on first call:", n2(np.array([3.0, 7.0])), "vmin/vmax:", n2.vmin, n2.vmax)
ln = mcolors.LogNorm(vmin=1, vmax=1000)
print("LogNorm(1,1000)([1,10,100,1000]):", ln(np.array([1.0, 10.0, 100.0, 1000.0])))
try:
    mcolors.LogNorm(vmin=-5, vmax=10)(np.array([-5.0]))
except ValueError as e:
    print("LogNorm negative ValueError:", e)
ts = mcolors.TwoSlopeNorm(vcenter=0, vmin=-20, vmax=20)
print("TwoSlopeNorm(-20..0..20)([-20,-10,0,10,20]):", ts(np.array([-20.0, -10.0, 0.0, 10.0, 20.0])))
ts2 = mcolors.TwoSlopeNorm(vcenter=0)
ts2.autoscale_None(np.array([-30.0, 50.0]))
print("TwoSlopeNorm autoscaled vmin/vmax:", ts2.vmin, ts2.vmax, "->", ts2(np.array([-30.0, 0.0, 50.0])))
sl = mcolors.SymLogNorm(linthresh=1, vmin=-100, vmax=100)
print("SymLogNorm(-100..100)([-100,-10,-1,0,1,10,100]):", sl(np.array([-100.0, -10.0, -1.0, 0.0, 1.0, 10.0, 100.0])))
bn = mcolors.BoundaryNorm([-2, -1, 0, 1, 2], ncolors=5)
print("BoundaryNorm([-2..2], 5)([-2,-1.5,0.5,1.9]):", bn(np.array([-2.0, -1.5, 0.5, 1.9])))
print("BoundaryNorm out-of-range ([−3, 3]):", bn(np.array([-3.0, 3.0])))
try:
    mcolors.BoundaryNorm([-2, -1, 0], ncolors=5)
except ValueError as e:
    print("BoundaryNorm len mismatch ValueError:", e)
pn = mcolors.PowerNorm(gamma=0.5, vmin=0, vmax=100)
print("PowerNorm(0.5)([0,25,100]):", pn(np.array([0.0, 25.0, 100.0])))

print("\n=== COLORBAR BASICS ===")
fig, ax = plt.subplots(figsize=(5, 4))
data = np.arange(12).reshape(3, 4)
im = ax.pcolormesh(data, cmap="viridis")
cbar = fig.colorbar(im, ax=ax, extend="both", label="visitors (count)")
print("cbar label text:", cbar.ax.get_ylabel())
print("cbar ax is child of fig:", cbar.ax in fig.axes)
print("extend stored:", cbar.extend)
print("locator:", type(cbar.locator).__name__)
fig2, (ax1, ax2) = plt.subplots(1, 2)
im1 = ax1.pcolormesh(data, cmap="viridis", vmin=0, vmax=11)
im2 = ax2.pcolormesh(data * 2, cmap="viridis", vmin=0, vmax=22)
shared = fig2.colorbar(im1, ax=[ax1, ax2])
print("shared colorbar axes count:", len(fig2.axes))
cbar2 = fig2.colorbar(im2, ax=ax2, orientation="horizontal", fraction=0.05)
print("orientation:", cbar2.orientation, "fig2 axes count:", len(fig2.axes))

print("\n=== MASKED + BAD ===")
grid = np.ma.masked_array([[1.0, 2.0], [np.nan, 4.0]], mask=[[False, True], [False, False]])
print("grid mask:", grid.mask)
print("to_rgba of nan:", mcolors.to_rgba(np.nan) if mcolors.is_color_like(np.nan) else "nan not color-like")
cmap_bad = plt.get_cmap("viridis").copy()
cmap_bad.set_bad(color="rebeccapurple", alpha=1.0)
print("bad color set:", cmap_bad(np.ma.masked_array([0.5], mask=[True])))

print("\n=== GRAYSCALE / LUMINANCE MATH (mirror of TS tests) ===")
def rel_lum(hexstr):
    def lin(c):
        c = c / 255.0
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (int(hexstr[i:i+2], 16) for i in (1, 3, 5))
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)

def cmap_lums(name, n=64):
    m = plt.get_cmap(name)
    return [rel_lum(mcolors.to_hex(m(i / (n - 1)))) for i in range(n)]

for name in ["viridis", "plasma", "Greys", "Blues", "coolwarm", "RdBu", "jet", "hsv", "twilight", "terrain", "cividis", "inferno", "magma"]:
    lums = cmap_lums(name)
    rises = sum(1 for a, b in zip(lums, lums[1:]) if b > a + 1e-4)
    falls = sum(1 for a, b in zip(lums, lums[1:]) if b < a - 1e-4)
    mono = all(b >= a - 1e-4 for a, b in zip(lums, lums[1:]))
    print(f"{name:10} monotonic={mono} rises={rises} falls={falls} first={lums[0]:.4f} mid={lums[32]:.4f} last={lums[-1]:.4f}")

print("\n=== OKABE-ITO CVD SEPARATION (Viénot-style, mirror of PlotViz) ===")
OKABE_ITO = ["#E69F00", "#56B4E9", "#009E73", "#F0E442", "#0072B2", "#D55E00", "#CC79A7", "#000000"]
TAB10 = [mcolors.to_hex(c) for c in plt.get_cmap("tab10").colors]
def srgb_to_lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
def lin_to_srgb(c):
    return c * 12.92 if c <= 0.0031308 else 1.055 * (c ** (1 / 2.4)) - 0.055
MATS = {
    "deut": [[0.625, 0.375, 0.0], [0.7, 0.3, 0.0], [0.0, 0.3, 0.7]],
    "prot": [[0.567, 0.433, 0.0], [0.558, 0.442, 0.0], [0.0, 0.242, 0.758]],
    "trit": [[0.95, 0.05, 0.0], [0.0, 0.433, 0.567], [0.0, 0.475, 0.525]],
}
def sim_cvd(hexstr, kind):
    h = hexstr.lstrip("#")
    lin = [srgb_to_lin(int(h[i:i+2], 16) / 255) for i in (0, 2, 4)]
    m = MATS[kind]
    s = [min(1, max(0, lin_to_srgb(sum(m[i][j] * lin[j] for j in range(3))))) for i in range(3)]
    return "#%02x%02x%02x" % tuple(round(v * 255) for v in s)
for pal_name, pal in [("Okabe-Ito", OKABE_ITO), ("tab10", TAB10)]:
    for kind in MATS:
        sims = [sim_cvd(c, kind) for c in pal]
        min_dist = min(
            abs(int(a[1:3], 16) - int(b[1:3], 16)) + abs(int(a[3:5], 16) - int(b[3:5], 16)) + abs(int(a[5:7], 16) - int(b[5:7], 16))
            for i, a in enumerate(sims) for b in sims[i + 1:]
        )
        print(f"{pal_name} {kind}: min pairwise hex distance = {min_dist}")
print("\nOKABE_ITO vermillion/sky under deuteranopia:",
      sim_cvd("#D55E00", "deut"), sim_cvd("#56B4E9", "deut"))
print("tab10 slot0/slot1 under deuteranopia:",
      sim_cvd(TAB10[0], "deut"), sim_cvd(TAB10[1], "deut"))

print("\n=== ALPHA / OVERPLOTTING ===")
fig3, ax3 = plt.subplots()
ax3.scatter([1, 1.05, 1.1], [1, 1, 1], s=400, alpha=0.3)
coll = ax3.collections[0]
print("scatter alpha readback:", coll.get_alpha())
print("to_rgba('tab:blue', alpha=0.25):", mcolors.to_rgba("tab:blue", alpha=0.25))
