"""Round 26 probe 1c — why does Line2D.contains miss at the exact vertex?
Read the rest of contains() and test it directly.
"""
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

px, py = ax.transData.transform((6, 3.0))
print("aim display:", px, py)
ev = MouseEvent("button_press_event", canvas, round(px), round(py), 1)

print("pickable():", line.pickable())
print("picker:", line.get_picker(), "| pickradius:", line.get_pickradius())

inside, props = line.contains(ev)
print("contains at exact vertex:", inside, props)

# Inspect the transformed path the containment uses
tp = line._get_transformed_path()
path, affine = tp.get_transformed_path_and_affine()
disp = affine.transform_path(path).vertices
d = np.hypot(disp[:, 0] - ev.x, disp[:, 1] - ev.y)
print("min distance from event to polyline vertices: %.2f px" % d.min())
print("closest vertex index:", int(d.argmin()), "at", disp[d.argmin()])

# Direct manual test of the default figure pick hookup
print("canvas widgetlock locked:", canvas.widgetlock.locked())
picked = []
canvas.mpl_connect("pick_event", lambda e: picked.append(e.ind))
fig.pick(ev)
print("manual fig.pick(event) fired:", picked)

# Does the callback registry actually still hold the pick hookup?
print("pick hookup callbacks on button_press_event:",
      len(fig._canvas_callbacks.callbacks.get("button_press_event", {})))

# Try firing through the registry directly with an event whose name matches
fig._canvas_callbacks.process("button_press_event", ev)
print("registry.process fired picks:", picked)
