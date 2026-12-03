"""Probe P5: figure lifecycle, artist management, repeated execution, tracemalloc."""
import gc
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np

print("=== pyplot figure-manager registry ===")
print("fignums at start:", plt.get_fignums())
fig1 = plt.figure()
fig2 = plt.figure()
print("after two figure():", plt.get_fignums())
plt.close(fig1)
print("after close(fig1):", plt.get_fignums())
print("fig1 object still alive:", fig1 is not None, "| axes:", len(fig1.axes))
plt.close("all")
print("after close('all'):", plt.get_fignums())

print("\n=== clear vs close vs remove ===")
fig, ax = plt.subplots()
ln, = ax.plot([1, 2, 3], [1, 4, 9], label="sq")
ax.plot([1, 2, 3], [1, 8, 27], label="cube")
ax.legend()
print("lines before:", len(ax.lines), "| texts (legend):", len(ax.texts),
      "| children:", len(ax.get_children()))
ln.remove()
print("after ln.remove():", len(ax.lines))
ax.clear()
print("after ax.clear():", "lines", len(ax.lines), "children", len(ax.get_children()),
      "fig axes still:", len(fig.axes))
fig.clear()
print("after fig.clear():", "fig axes:", len(fig.axes), "| in registry:",
      fig.number in plt.get_fignums())
plt.close("all")

print("\n=== set_data update keeps identity (Part N cross-ref) ===")
fig, ax = plt.subplots()
ln, = ax.plot([], [])
x = np.linspace(0, 6, 5)
ln.set_data(x, np.sin(x))
print("same artist object:", len(ax.lines) == 1, "| n:", len(ln.get_xdata()))
ln.set_data(x, np.sin(x) * 2)
print("still one artist:", len(ax.lines) == 1, "| new n:", len(ln.get_ydata()))

print("\n=== relim + autoscale after set_data ===")
ax.set_xlim(0, 1); ax.set_ylim(0, 1)
x2 = np.linspace(0, 20, 10)
ln.set_data(x2, np.cos(x2))
ax.relim()
ax.autoscale_view()
print("xlim after relim/autoscale:", tuple(round(v, 3) for v in ax.get_xlim()))
print("ylim after relim/autoscale:", tuple(round(v, 3) for v in ax.get_ylim()))
plt.close("all")

print("\n=== set_offsets updates a PathCollection ===")
fig, ax = plt.subplots()
pts = ax.scatter([0, 1, 2], [0, 1, 0], s=40)
print("offsets before:", pts.get_offsets().tolist())
pts.set_offsets([[0, 0], [1, 3], [2, 0]])
print("offsets after:", pts.get_offsets().tolist())
plt.close("all")

print("\n=== legend duplication trap ===")
fig, ax = plt.subplots()
ax.plot([1, 2], [1, 2], label="a")
ax.legend()
ax.legend()
print("legends on axes:", len([c for c in ax.get_children()
      if type(c).__name__ == "Legend"]))
plt.close("all")

print("\n=== repeated execution: recreate vs reuse (counts only) ===")
figs_made = {"n": 0}
orig = plt.figure
def counting_figure(*a, **k):
    figs_made["n"] += 1
    return orig(*a, **k)
plt.figure = counting_figure
for i in range(3):            # recreate every time
    f, a = plt.subplots()
    a.plot([1, 2], [i, i + 1])
    plt.close(f)
print("recreate x3 -> figures created:", figs_made["n"])
f, a = plt.subplots()
ln, = a.plot([1], [1])
for i in range(3):            # reuse
    ln.set_data([1, 2], [i, i + 1])
    f.canvas.draw()
plt.close(f)
print("reuse x3 -> figures created:", figs_made["n"])
plt.figure = orig

print("\n=== tracemalloc on repeated figure creation ===")
import tracemalloc
tracemalloc.start()
snap0 = tracemalloc.take_snapshot()
figs = [plt.subplots() for _ in range(20)]
snap1 = tracemalloc.take_snapshot()
for f, _ in figs:
    plt.close(f)
gc.collect()
snap2 = tracemalloc.take_snapshot()
top = snap2.compare_to(snap1, "lineno")[0]
print("20 subplots peak vs after close+gc: python-tracked diff (KB):",
      round(top.size_diff / 1024, 1), "at", top.traceback.format()[-1].strip())
tracemalloc.stop()
print("fignums now:", plt.get_fignums())
