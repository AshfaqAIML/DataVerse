"""Probe 2: polar transform formula + full hexbin lattice + clean contour
crossings — the exact parity anchors for the Part H TS explorers."""
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

print("=== POLAR transScale (pure polar -> cartesian, no box scaling) ===")
fig = plt.figure()
axp = fig.add_subplot(projection="polar")
cases = [
    ("E, ccw (default)", {}, np.deg2rad(30), 1.0),
    ("N, ccw", {"zero": "N"}, np.deg2rad(30), 1.0),
    ("W, ccw", {"zero": "W"}, np.deg2rad(30), 1.0),
    ("S, ccw", {"zero": "S"}, np.deg2rad(30), 1.0),
    ("N, cw", {"zero": "N", "dir": -1}, np.deg2rad(30), 1.0),
    ("E, cw", {"dir": -1}, np.deg2rad(30), 1.0),
    ("N+45 offset, ccw", {"zero": "N", "offset": 45}, np.deg2rad(30), 1.0),
]
for label, cfg, th, r in cases:
    if "zero" in cfg:
        axp.set_theta_zero_location(cfg["zero"], cfg.get("offset", 0.0))
    else:
        axp.set_theta_zero_location("E")
    if "dir" in cfg:
        axp.set_theta_direction(cfg["dir"])
    else:
        axp.set_theta_direction(1)
    fig.canvas.draw()  # ensure transforms are finalized
    xy = axp.transScale.transform((th, r))
    ang = np.degrees(np.arctan2(xy[1], xy[0])) % 360
    print(f"{label:20s} theta=30 r=1 -> xy=({xy[0]:+.6f}, {xy[1]:+.6f})  screen angle={ang:7.3f}")
plt.close(fig)

print("\n=== FULL HEXBIN LATTICE (gridsize=4, extent -3..3) ===")
rng = np.random.default_rng(42)
x = rng.uniform(-3, 3, 24)
y = rng.uniform(-3, 3, 24)
print("x:", np.round(x, 6).tolist())
print("y:", np.round(y, 6).tolist())
fig, ax = plt.subplots()
hb = ax.hexbin(x, y, gridsize=4, extent=(-3, 3, -3, 3), C=np.ones_like(x),
               reduce_C_function=np.sum, mincnt=1)
offs = np.asarray(hb.get_offsets())
cnts = np.asarray(hb.get_array())
order = np.lexsort((offs[:, 0], offs[:, 1]))
for i in order:
    print(f"  center=({offs[i,0]:+.6f}, {offs[i,1]:+.6f})  count={int(cnts[i])}")
print("spacing sanity: dx within a row, dy between rows")
plt.close(fig)

# hexagon geometry: one hexagon's vertices from the compound path
fig, ax = plt.subplots()
hb2 = ax.hexbin([0.0], [0.0], gridsize=4, extent=(-3, 3, -3, 3))
v = np.asarray(hb2.get_paths()[0].vertices)[:6]
print("\nvertices of the (0,0) cell's hexagon:")
print(np.round(v, 6).tolist())
print("width (max x - min x):", float(v[:, 0].ptp()))
print("height (max y - min y):", float(v[:, 1].ptp()))
plt.close(fig)

print("\n=== CLEAN CONTOUR CROSSINGS (no degenerate exact lines) ===")
def f(xs, ys):
    return np.sin(1.3 * xs) * np.cos(1.1 * ys) + 0.2 * xs + 0.05
gx = np.linspace(-2, 2, 41)
gy = np.linspace(-2, 2, 41)
X, Y = np.meshgrid(gx, gy)
Z = f(X, Y)
fig, ax = plt.subplots()
cs = ax.contour(X, Y, Z, levels=[0.0])
segs = cs.allsegs[0]
print("n segments:", len(segs), "n points:", sum(len(s) for s in segs))
allpts = np.concatenate(segs)
print("max |f| on contour points:", float(np.abs(f(allpts[:, 0], allpts[:, 1])).max()))
# crossings at the exact grid column x = 0.4 (grid index 24.5? gx step = 4/40 = 0.1)
# pick a column that Python's contour crosses: find y-values where the curve is near x=0.4
for target in [-1.2, -0.4, 0.6, 1.4]:
    hits = []
    for s in segs:
        for k in range(len(s) - 1):
            x0, x1 = s[k, 0], s[k + 1, 0]
            if (x0 - target) * (x1 - target) < 0:
                t = (target - x0) / (x1 - x0)
                hits.append(s[k, 1] + t * (s[k + 1, 1] - s[k, 1]))
    print(f"curve crosses x={target:+.1f} at y =", [round(h, 6) for h in sorted(hits)])
plt.close(fig)
