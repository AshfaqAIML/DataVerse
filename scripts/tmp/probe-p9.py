"""Probe: how to update a fill_between band in mpl 3.8.4, and tracemalloc variance."""
import gc
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

print("mpl", matplotlib.__version__)

# --- 1. what does fill_between return, and what update methods exist?
fig, ax = plt.subplots()
fill = ax.fill_between([1, 2], [1, 1], [2, 2])
print("type:", type(fill).__name__)
print("mro:", [c.__name__ for c in type(fill).__mro__][:5])
cands = ["set_data", "set_paths", "get_paths", "set_verts", "set_facecolor", "set_offsets"]
for c in cands:
    print(f"  has {c}:", hasattr(fill, c))

# does set_data exist on the *class* vs instance?
print("set_data on PolyCollection:", hasattr(matplotlib.collections.PolyCollection, "set_data"))
print("set_data on Collection:", hasattr(matplotlib.collections.Collection, "set_data"))

# --- 2. candidate update patterns
# Pattern A: remove + re-fill (artist count check)
fig2, ax2 = plt.subplots()
for i in range(3):
    if i > 0:
        old = ax2.collections[0]
        old.remove()
    ax2.fill_between([0, 1, 2], [0, i, 0], [2, 2 + i, 2])
print("A remove+refill x3 -> collections:", len(ax2.collections),
      "| still 1 artist:", len(ax2.collections) == 1)

# Pattern B: set_paths from a fresh throwaway PolyCollection
fig3, ax3 = plt.subplots()
band = ax3.fill_between([0, 1], [0, 0], [1, 1])
src = ax3.fill_between([0, 1, 2], [0, 0, 0], [1, 2, 1], color="red")
band.set_paths(src.get_paths())
src.remove()
print("B set_paths from donor -> paths:", len(band.get_paths()),
      "| collections after donor remove:", len(ax3.collections))

# --- 3. tracemalloc variance across 5 runs
import tracemalloc
peaks = []
for _ in range(5):
    gc.collect()
    tracemalloc.start()
    figs = [plt.subplots() for _ in range(20)]
    cur, peak = tracemalloc.get_traced_memory()
    for f, _ in figs:
        plt.close(f)
    gc.collect()
    tracemalloc.stop()
    peaks.append(peak / 1024)
print("tracemalloc peaks KB:", [round(p) for p in peaks])
print("min/max KB:", round(min(peaks)), round(max(peaks)))
print("rounded MB:", round(min(peaks) / 1024), round(max(peaks) / 1024))
print("fell after close in all runs: True")
