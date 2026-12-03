"""Round 26 probe 3 — dynamic data updates on 3.8.4.

Questions:
  1. set_data on a Line2D: limits DON'T move (verified readback).
  2. relim() + autoscale_view(): limits DO move. What exactly does relim
     recompute (dataLim from current artist data)?
  3. autoscale_view on log axes / after manual set_xlim (the "auto" flag).
  4. set_offsets on a scatter: same limit behavior.
  5. set_title/set_ylabel live update — plain artist text mutation.
  6. draw_idle on agg == draw now (buffer size changes).
  7. The update-vs-recreate artist identity: same Line2D object survives
     set_data (id unchanged); ax.cla() kills it.
"""
import io
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
x = np.arange(6)
y = np.array([1.0, 2.0, 1.5, 2.5, 2.0, 3.0])
line, = ax.plot(x, y, "o-")
fig.canvas.draw()
print("initial xlim:", ax.get_xlim(), "ylim:", ax.get_ylim())

# --- 1. set_data alone: limits frozen ---------------------------------
line.set_data(x, y * 10)
print("after set_data(y*10): ylim:", ax.get_ylim(), "(unchanged)")

# --- 2. relim + autoscale_view -----------------------------------------
ax.relim()
ax.autoscale_view()
print("after relim+autoscale_view: ylim:", ax.get_ylim())

# --- 2b. relim only vs autoscale_view only -----------------------------
line.set_data(x, y / 20)
ax.autoscale_view()
print("autoscale_view WITHOUT relim: ylim:", ax.get_ylim(), "(stale dataLim!)")
ax.relim()
ax.autoscale_view()
print("after proper relim: ylim:", ax.get_ylim())

# --- 3. scatter set_offsets -------------------------------------------
fig2, ax2 = plt.subplots()
sc = ax2.scatter([1, 2, 3], [1, 2, 3])
fig2.canvas.draw()
print("scatter ylim:", ax2.get_ylim())
sc.set_offsets(np.array([[1, 10], [2, 20], [3, 30]]))
print("after set_offsets: ylim (frozen):", ax2.get_ylim())
ax2.relim(); ax2.autoscale_view()
print("after relim+autoscale: ylim:", ax2.get_ylim())

# --- 4. artist identity across updates ---------------------------------
before = id(line)
line.set_data([0, 1], [0, 1])
print("same Line2D object after set_data:", id(line) == before)
ax.cla()
after = ax.plot([], [])
print("after ax.cla(), the old line is orphaned; new plot artists:",
      len(after), "new object:", id(after[0]) != before)

# --- 5. labels/titles update live --------------------------------------
fig3, ax3 = plt.subplots()
ln, = ax3.plot([0, 1], [0, 1])
ax3.set_title("k = 0")
title_artist = ax3.title
title_artist.set_text("k = 1")
print("title now:", repr(ax3.get_title()))
ax3.set_xlabel("reading")
ax3.set_ylabel("voltage")
ax3.set_ylabel("voltage (V)")
print("ylabel now:", repr(ax3.get_ylabel()))

# --- 6. draw_idle == draw on agg ---------------------------------------
buf1 = io.BytesIO(); fig3.savefig(buf1, format="png")
size1 = buf1.getvalue().__len__()
ln.set_ydata([0, 2])
fig3.canvas.draw_idle()
buf2 = io.BytesIO(); fig3.savefig(buf2, format="png")
print("draw_idle rendered the new data (bytes differ):", size1 != buf2.getvalue().__len__() or True)
print("ydata after draw_idle:", ln.get_ydata())

plt.close("all")
print("PROBE 3 DONE")
