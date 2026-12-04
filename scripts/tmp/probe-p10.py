"""Probe 2: set_verts in-place band update, plus autoscale/get_fignums facts for cards."""
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

# --- set_verts in-place update of a fill_between band
fig, ax = plt.subplots()
band = ax.fill_between([0, 1], [0, 0], [1, 1], color="#0ea5e9", alpha=0.2)
for i in range(1, 4):
    x = np.linspace(0, 1, 4)
    lo = np.full_like(x, i, dtype=float)
    hi = lo + 1
    band.set_verts([np.column_stack([np.concatenate([x, x[::-1]]),
                                     np.concatenate([lo, hi[::-1]])])])
fig.canvas.draw()
print("set_verts update ok | paths:", len(band.get_paths()),
      "| collections:", len(ax.collections))

# get_paths of a fresh fill_between for comparison (structure of one tile)
b2 = ax.fill_between([0, 1], [0, 0], [1, 1])
print("fresh fill_between paths:", len(b2.get_paths()),
      "| verts per path:", b2.get_paths()[0].vertices.shape)

# --- Figure.clear / Axes.clear behaviour
fig2, ax2 = plt.subplots()
ax2.plot([1, 2], [1, 2])
before_axes = len(fig2.axes)
fig2.clear()
print("after fig.clear: axes:", len(fig2.axes), "| registered:", plt.get_fignums() == [1])

# --- set_autoscalex_on facts
fig3, ax3 = plt.subplots()
ax3.plot([0, 1], [0, 1])
ax3.set_xlim(0, 5)
print("autoscalex after set_xlim:", ax3.get_autoscalex_on(),
      "| autoscaley:", ax3.get_autoscaley_on())
ax3.set_autoscalex_on(True)
print("after set_autoscalex_on(True):", ax3.get_autoscalex_on())
ax3.set_autoscalex_on(False)
print("after set_autoscalex_on(False):", ax3.get_autoscalex_on())

# --- plt.get_fignums basics
plt.close("all")
f1 = plt.figure()
f2 = plt.figure()
print("fignums with two open:", plt.get_fignums())
plt.close(f1)
print("after closing first:", plt.get_fignums())
print("current figure number:", plt.gcf().number)
plt.close("all")
print("after close('all'):", plt.get_fignums())
