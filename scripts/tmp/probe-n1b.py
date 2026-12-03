"""Round 26 probe 1b — the same probes AFTER a full draw, plus the
savefig/dpi coordinate contract that the browser bridge will rely on.

Discovery from probe 1: events synthesized before the figure's first
draw see stale view limits (viewLim still the identity 0-1 view), so
xdata is wrong and picking misses. Always draw first.
"""
import io
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.backend_bases import MouseEvent

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
x = np.linspace(0, 10, 11)
y = np.array([0.0, 1.0, 0.5, 2.0, 1.5, 3.0, 2.5, 4.0, 3.5, 5.0, 4.5])
line, = ax.plot(x, y, "o-", picker=5)
canvas = fig.canvas

canvas.draw()  # settle transforms BEFORE any event

seen = []
def on_press(event):
    seen.append((event.x, event.y,
                 round(float(event.xdata), 4), round(float(event.ydata), 4),
                 event.inaxes is ax))
canvas.mpl_connect("button_press_event", on_press)

# --- click inside the axes, expect sane xdata now ----------------------
MouseEvent("button_press_event", canvas, 200, 150, 1)._process()
print("after-draw click:", seen[-1])

# --- picking near the data point (6, 3.0) -------------------------------
picked = []
def on_pick(event):
    picked.append((type(event.artist).__name__,
                   [int(i) for i in event.ind],
                   round(float(event.mouseevent.xdata), 3),
                   round(float(event.mouseevent.ydata), 3)))
canvas.mpl_connect("pick_event", on_pick)
px, py = ax.transData.transform((6, 3.0))
print("point (6, 3.0) display coords: %.1f, %.1f" % (px, py))
MouseEvent("button_press_event", canvas, int(px) + 3, int(py) + 2, 1)._process()
print("near click pick:", picked)
picked.clear()
MouseEvent("button_press_event", canvas, int(px) + 40, int(py), 1)._process()
print("far click pick:", picked)

# exact-position click: single index
picked.clear()
MouseEvent("button_press_event", canvas, round(px), round(py), 1)._process()
print("exact click pick:", picked)

# --- the savefig coordinate contract (no tight bbox, dpi = fig.dpi) -----
buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=fig.dpi)
import struct
buf.seek(0)
w, h = struct.unpack(">II", buf.read(33)[16:24 + 1][:8])
print("saved PNG size: %d x %d (fig.bbox: %d x %d)"
      % (w, h, fig.bbox.width, fig.bbox.height))

# --- the mouse event str() for teaching -------------------------------
ev = MouseEvent("button_press_event", canvas, int(px), round(py), 1)
print("str(MouseEvent):", str(ev).split(": ")[1])

# --- same-func connect dedup (the surprising cid fact) ----------------
f = lambda e: None
c1 = canvas.mpl_connect("button_press_event", f)
c2 = canvas.mpl_connect("button_press_event", f)
g = lambda e: None
c3 = canvas.mpl_connect("button_press_event", g)
print("same-func cids equal:", c1 == c2, "| different-func cid:", c3)
canvas.mpl_disconnect(c3)

plt.close("all")
print("PROBE 1B DONE")
