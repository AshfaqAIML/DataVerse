"""Final parity extraction for the Part H explorers.

Surfaces (these EXACT formulas go into types.ts as surfaceZ):
  peaks: 1.6*exp(-((x+0.9)^2+(y+0.7)^2)/1.1) + 1.2*exp(-((x-1.1)^2+(y-0.6)^2)/0.7)
  waves: sin(1.3x)*cos(1.1y) + 0.2x + 0.05
Grid: 41x41 on [-2, 2]^2 (step 0.1), meshgrid convention (X varies along
columns, i.e. Z[row, col] = f(x[col], y[row])).

Extracts, at full precision:
  - contour segment counts and point counts for both surfaces at the
    anchor levels
  - exact crossing anchors (y at given x columns)
  - the full-precision hexbin 24-point dataset and its 13 (center, count)
    cells, for the TS unit test
"""
import json

import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

gx = np.linspace(-2, 2, 41)
gy = np.linspace(-2, 2, 41)
X, Y = np.meshgrid(gx, gy)


def peaks(x, y):
    return (1.6 * np.exp(-((x + 0.9) ** 2 + (y + 0.7) ** 2) / 1.1)
            + 1.2 * np.exp(-((x - 1.1) ** 2 + (y - 0.6) ** 2) / 0.7))


def waves(x, y):
    return np.sin(1.3 * x) * np.cos(1.1 * y) + 0.2 * x + 0.05


for name, fn, levels in [
    ("peaks", peaks, [0.4, 0.8, 1.2]),
    ("waves", waves, [0.0]),
]:
    Z = fn(X, Y)
    print(f"--- {name}: z range [{Z.min():.6f}, {Z.max():.6f}] ---")
    for L in levels:
        fig, ax = plt.subplots()
        cs = ax.contour(X, Y, Z, levels=[L])
        segs = cs.allsegs[0]
        pts = np.concatenate(segs) if segs else np.zeros((0, 2))
        print(f"  level {L}: segments={len(segs)} points={len(pts)}")
        # crossings at fixed x columns
        for target in [-1.5, -0.5, 0.5, 1.5]:
            hits = []
            for s in segs:
                for k in range(len(s) - 1):
                    x0, x1 = s[k, 0], s[k + 1, 0]
                    if (x0 - target) * (x1 - target) < 0:
                        t = (target - x0) / (x1 - x0)
                        hits.append(s[k, 1] + t * (s[k + 1, 1] - s[k, 1]))
            print(f"    x={target:+.1f} crossings y={[round(float(h), 9) for h in sorted(hits)]}")
        plt.close(fig)

print("\n--- hexbin parity (full precision) ---")
rng = np.random.default_rng(42)
x = rng.uniform(-3, 3, 24)
y = rng.uniform(-3, 3, 24)
fig, ax = plt.subplots()
hb = ax.hexbin(x, y, gridsize=4, extent=(-3, 3, -3, 3), C=np.ones_like(x),
               reduce_C_function=np.sum, mincnt=1)
offs = np.asarray(hb.get_offsets())
cnts = np.asarray(hb.get_array())
cells = []
for i in range(len(offs)):
    cells.append([float(offs[i, 0]), float(offs[i, 1]), int(cnts[i])])
cells.sort(key=lambda c: (round(c[1], 9), round(c[0], 9)))
print("const HEXBIN_POINTS: Array<[number, number]> = [")
for xi, yi in zip(x, y):
    print(f"  [{xi!r}, {yi!r}],")
print("];")
print("expected cells (cx, cy, count):")
for c in cells:
    print(f"  ({c[0]:.6f}, {c[1]:.6f}, {c[2]})")

# hexagon vertices for gridsize 4 extent 6 (sx=1.5, sy=3)
print("\nhexagon at origin: width=1.5 height=2.0 -> vertices")
fig, ax = plt.subplots()
hb2 = ax.hexbin([0.0], [0.0], gridsize=4, extent=(-3, 3, -3, 3))
v = np.asarray(hb2.get_paths()[0].vertices)[:6]
print(np.round(v, 9).tolist())
plt.close(fig)

# sanity: hexbin count totals per gridsize for the in-lesson dataset
rng2 = np.random.default_rng(19680801)
dx = np.concatenate([rng2.normal(-0.8, 0.45, 700), rng2.normal(0.9, 0.5, 500)])
dy = np.concatenate([rng2.normal(-0.6, 0.5, 700), rng2.normal(0.5, 0.45, 500)])
print("\nlesson dataset: n =", len(dx))
for gs in [10, 20, 30]:
    fig, ax = plt.subplots()
    hb = ax.hexbin(dx, dy, gridsize=gs)
    a = np.asarray(hb.get_array(), float)
    print(f"  gridsize={gs}: nonempty={int(np.isfinite(a).sum())} total={float(np.nansum(a)):.1f}")
    plt.close(fig)
