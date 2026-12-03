"""Probe P7: add_collection autolim, export byte determinism, LTTB hand-check."""
import io
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.collections import LineCollection

print("=== add_collection autolim ===")
segs = [[(1, 1), (2, 5)], [(3, 2), (4, 9)]]
fig, ax = plt.subplots()
lc = LineCollection(segs)
ax.add_collection(lc)
print("xlim right after add_collection:", ax.get_xlim())
ax.autoscale_view()
print("xlim after autoscale_view (no relim):", ax.get_xlim())
ax.relim()
print("datalim updated by relim?", ax.dataLim.bounds)
ax.autoscale_view()
print("xlim after relim+autoscale_view:", ax.get_xlim())
plt.close(fig)

fig, ax = plt.subplots()
lc2 = LineCollection(segs)
ax.add_collection(lc2, autolim=True)
print("xlim after add_collection(autolim=True):", ax.get_xlim())
plt.close(fig)

print("\n=== export byte determinism (same code, same build) ===")
rng = np.random.default_rng(3)
x = rng.uniform(0, 10, 2_000)
y = rng.uniform(0, 10, 2_000)
sizes = []
for _ in range(3):
    fig, ax = plt.subplots(figsize=(5.0, 3.6), dpi=100)
    ax.scatter(x, y, s=4, c=y, cmap="viridis", rasterized=True)
    buf = io.BytesIO()
    fig.savefig(buf, format="svg")
    sizes.append(buf.getbuffer().nbytes)
    plt.close(fig)
print("svg sizes across 3 runs:", sizes, "| identical:", len(set(sizes)) == 1)

print("\n=== LTTB hand-check (11 points, 3 buckets) ===")
xs = np.arange(11, dtype=float)
ys = np.array([0, 1, 0, 3, 1, 5, 0, 1, 4, 2, 1], dtype=float)

def lttb(x, y, threshold):
    n = len(x)
    if threshold >= n or threshold < 3:
        return np.arange(n)
    out = np.empty((threshold, 2))
    out[0] = [x[0], y[0]]
    out[-1] = [x[-1], y[-1]]
    every = (n - 2) / (threshold - 2)
    for i in range(1, threshold - 1):
        a = np.array([x[i - 1], y[i - 1]])
        c = np.array([x[-1], y[-1]])
        start = int(np.floor((i - 1) * every)) + 1
        stop = int(np.floor(i * every)) + 1
        stop = min(stop, n - 1)
        best, best_area = start, -1.0
        for j in range(start, stop):
            b = np.array([x[j], y[j]])
            area = abs((b[0] - a[0]) * (c[1] - a[1]) - (b[0] - c[0]) * (b[1] - a[1]))
            if area > best_area:
                best, best_area = j, area
        out[i] = [x[best], y[best]]
    return out

sel = lttb(xs, ys, 5)
print("selected:", [int(v) for v in sel[:, 0]])
print("y values:", [float(v) for v in sel[:, 1]])
