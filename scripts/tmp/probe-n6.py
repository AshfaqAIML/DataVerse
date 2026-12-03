"""Verify the before/after-draw event block for mp-59."""
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.backend_bases import MouseEvent

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
ax.plot(np.arange(6), [1, 2, 1.5, 2.5, 2, 3], "o-")

seen = []
def on_click(event):
    seen.append((event.xdata, event.ydata))
fig.canvas.mpl_connect("button_press_event", on_click)

MouseEvent("button_press_event", fig.canvas, 200, 150, 1)._process()
print("click BEFORE draw: xdata = %s"
      % (None if seen[0][0] is None else round(float(seen[0][0]), 4),))
fig.canvas.draw()
MouseEvent("button_press_event", fig.canvas, 200, 150, 1)._process()
print("click AFTER draw:  xdata = %s"
      % (None if seen[1][0] is None else round(float(seen[1][0]), 4),))
plt.close("all")
