"""Probe P3: collections — constructors, return types, artist structure, set_array."""
import io
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.collections import (LineCollection, PolyCollection,
                                    PatchCollection, PathCollection)
from matplotlib.patches import Circle

print("=== scatter returns a PathCollection ===")
rng = np.random.default_rng(3)
x = rng.uniform(0, 10, 300)
y = rng.uniform(0, 10, 300)
fig, ax = plt.subplots()
sc = ax.scatter(x, y, c=y, cmap="viridis")
print("type:", type(sc).__name__, "| in ax.collections:", sc in ax.collections,
      "| in ax.lines:", any(sc is l for l in ax.lines))
print("get_array() len:", len(sc.get_array()), "| first 3:",
      np.round(sc.get_array()[:3], 3).tolist())
plt.close(fig)

print("\n=== LineCollection vs many ax.plot calls ===")
seg_start = rng.uniform(0, 8, (400, 2))
segs = [np.column_stack([np.linspace(s, s + 1.5, 8),
                         s + 0.4 * np.sin(np.linspace(0, 6, 8) + s)])
        for s in seg_start[:, 0]]
fig, ax = plt.subplots()
lc = LineCollection(segs, colors="#0ea5e9", lw=1.2)
ax.add_collection(lc)
ax.set_xlim(0, 10); ax.set_ylim(0, 10)
print("ax.lines:", len(ax.lines), "| ax.collections:", len(ax.collections),
      "| LineCollection segments:", len(lc.get_paths()))
fig.canvas.draw()
print("one artist, drawn segments:", len(lc.get_paths()))
plt.close(fig)

fig, ax = plt.subplots()
for seg in segs[:400]:
    ax.plot(seg[:, 0], seg[:, 1], color="#0ea5e9", lw=1.2)
print("400 plot calls -> ax.lines:", len(ax.lines),
      "| ax.collections:", len(ax.collections))
plt.close(fig)

print("\n=== PolyCollection ===")
hexes = [[(0, 0), (1, 0.2), (0.7, 1), (-0.2, 0.8)]]
polys = [[(2 * i, y0), (1 + 2 * i, y0 + 0.2),
          (0.7 + 2 * i, y0 + 1), (-0.2 + 2 * i, y0 + 0.8)]
         for i in range(3) for y0 in (0, 2.2)]
pc = PolyCollection(polys, array=np.arange(6), cmap="plasma")
fig, ax = plt.subplots()
ax.add_collection(pc)
ax.set_xlim(-1, 7); ax.set_ylim(-1, 4)
print("type:", type(pc).__name__, "| polys:", len(pc.get_paths()))
print("set_array works:", end=" ")
pc.set_array(np.arange(6) * 1.0)
print(len(pc.get_array()) == 6)
plt.close(fig)

print("\n=== PatchCollection ===")
patches = [Circle((i * 1.2, 0.5), 0.4) for i in range(5)]
pac = PatchCollection(patches, cmap="viridis", array=np.arange(5))
fig, ax = plt.subplots()
ax.add_collection(pac)
ax.set_xlim(-1, 6); ax.set_ylim(-1, 2)
print("type:", type(pac).__name__, "| paths:", len(pac.get_paths()))
plt.close(fig)

print("\n=== collection properties ===")
lc2 = LineCollection([[(0, 0), (1, 1)]], colors="#b45309", lw=2.0, alpha=0.5)
print("get_colors:", np.round(lc2.get_colors()[0], 3).tolist(),
      "| get_linewidth:", lc2.get_linewidth(), "| get_alpha:", lc2.get_alpha())
fig, ax = plt.subplots()
ax.add_collection(lc2)
fig.canvas.draw()
print("get_paths after draw:", len(lc2.get_paths()))
plt.close(fig)
