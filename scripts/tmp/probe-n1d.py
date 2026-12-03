"""Round 26 probe 1d — corrected aim: pick the REAL data point."""
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.backend_bases import MouseEvent

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
x = np.linspace(0, 10, 11)
y = np.array([0.0, 1.0, 0.5, 2.0, 1.5, 3.0, 2.5, 4.0, 3.5, 5.0, 4.5])
line, = ax.plot(x, y, "o-", picker=5)
fig.canvas.draw()
canvas = fig.canvas

picked = []
def on_pick(event):
    picked.append(("PickEvent", type(event.artist).__name__,
                   [int(i) for i in event.ind],
                   round(float(event.mouseevent.xdata), 3),
                   round(float(event.mouseevent.ydata), 3)))
canvas.mpl_connect("pick_event", on_pick)

# aim at the real vertex (6.0, 2.5)
px, py = ax.transData.transform((6.0, 2.5))
MouseEvent("button_press_event", canvas, round(px) + 3, round(py) + 2, 1)._process()
print("near click:", picked)
picked.clear()

# exact vertex
MouseEvent("button_press_event", canvas, round(px), round(py), 1)._process()
print("exact click:", picked)
picked.clear()

# a bit past tolerance: +6, +5 px -> 7.8 px > 6.94 px
MouseEvent("button_press_event", canvas, round(px) + 6, round(py) + 5, 1)._process()
print("just outside tolerance:", picked)
picked.clear()

# scatter picking (set_offsets-driven artist)
sc = ax.scatter([2, 4, 8], [1, 4, 2], s=120, picker=5)
picked.clear()
px2, py2 = ax.transData.transform((4, 4))
MouseEvent("button_press_event", canvas, round(px2), round(py2), 1)._process()
print("scatter pick:", picked)
print("scatter offsets at pick:", sc.get_offsets()[picked[0][2]] if picked else None)

# picking multiple nearby points with event.ind
line2, = ax.plot([0, 10], [3.0, 3.0], "-", picker=8, color="crimson")
picked.clear()
MouseEvent("button_press_event", canvas, round(px), round(py), 1)._process()
print("both artists pickable; picks fired:", [(p[1], p[2]) for p in picked])

plt.close("all")
print("PROBE 1D DONE")
