"""Round 26 probe 1 — events, picking, callback lifecycle (local pinned venv).

Questions answered here:
  1. mpl_connect returns what kind of cid? duplicate callbacks?
  2. Synthesized MouseEvent(...)._process() — does the callback see x/y/xdata/ydata/inaxes?
  3. Click outside the axes — are xdata/ydata None?
  4. Does button_press_event trigger pick_event for a pickable Line2D (event.artist, event.ind)?
  5. Picker tolerance in what units?
  6. motion_notify_event / key_press_event behavior.
  7. mpl_disconnect stops the callback; cids are unique per connection.
  8. Does a slider/Button receive events through the same synthesized path?
"""
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.backend_bases import MouseEvent, KeyEvent

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
x = np.linspace(0, 10, 11)
y = np.array([0.0, 1.0, 0.5, 2.0, 1.5, 3.0, 2.5, 4.0, 3.5, 5.0, 4.5])
line, = ax.plot(x, y, "o-", picker=5)
canvas = fig.canvas

print("fig bbox (display px):", fig.bbox.width, "x", fig.bbox.height)
print("axes bbox (display):  [%.1f, %.1f] x [%.1f, %.1f]" % ax.bbox.bounds)

# --- 1. connect + event delivery -------------------------------------
seen = []
def on_press(event):
    seen.append((event.x, event.y, event.xdata, event.ydata,
                 event.inaxes is ax, event.button))
cid1 = canvas.mpl_connect("button_press_event", on_press)
print("cid type:", type(cid1).__name__, "value:", cid1)
cid2 = canvas.mpl_connect("button_press_event", on_press)
print("second cid:", cid2, "(unique:", cid1 != cid2, ")")

# click at display coords (200, 150) — inside the axes?
MouseEvent("button_press_event", canvas, 200, 150, 1)._process()
# a second identical click: BOTH callbacks fire (duplicates accumulate)
MouseEvent("button_press_event", canvas, 200, 150, 1)._process()
print("callbacks fired for 2 clicks x 2 connections:", len(seen))
print("first click fields:")
(e_x, e_y, e_xd, e_yd, e_in, e_btn) = seen[0]
print("  x=%r y=%r xdata=%r ydata=%r inaxes_is_ax=%s button=%r"
      % (e_x, e_y, round(e_xd, 4) if e_xd is not None else None,
         round(e_yd, 4) if e_yd is not None else None, e_in, e_btn))

# --- 2. click outside every axes --------------------------------------
seen.clear()
MouseEvent("button_press_event", canvas, 5, 5, 1)._process()   # bottom-left corner
print("outside-axes click: xdata=%r ydata=%r inaxes=%r"
      % (seen[0][2], seen[0][3], seen[0][4]))

# --- 3. picking --------------------------------------------------------
picked = []
def on_pick(event):
    picked.append((type(event.artist).__name__,
                   list(event.ind),
                   round(event.mouseevent.xdata, 3),
                   round(event.mouseevent.ydata, 3)))
cid_pick = canvas.mpl_connect("pick_event", on_pick)

# click near the data point (6, 3.0) — compute its display coords first
px, py = ax.transData.transform((6, 3.0))
print("point (6,3.0) display coords: %.1f, %.1f" % (px, py))
MouseEvent("button_press_event", canvas, int(px) + 3, int(py) + 2, 1)._process()
print("pick fired:", picked)

# click far from every point: no pick
picked.clear()
MouseEvent("button_press_event", canvas, int(px) + 40, int(py), 1)._process()
print("far click pick count:", len(picked))

# --- 4. motion + key events --------------------------------------------
moves = []
keys = []
canvas.mpl_connect("motion_notify_event", lambda e: moves.append(
    (e.xdata is None, round(e.x, 1))))
canvas.mpl_connect("key_press_event", lambda e: keys.append(e.key))
MouseEvent("motion_notify_event", canvas, 300, 200, None)._process()
KeyEvent("key_press_event", canvas, "g")._process()
print("motion seen:", len(moves), "keys:", keys)

# --- 5. disconnect ------------------------------------------------------
canvas.mpl_disconnect(cid2)
seen.clear()
MouseEvent("button_press_event", canvas, 200, 150, 1)._process()
print("after disconnecting one of two, callbacks fired:", len(seen))
canvas.mpl_disconnect(cid1)
seen.clear()
MouseEvent("button_press_event", canvas, 200, 150, 1)._process()
print("after disconnecting both, callbacks fired:", len(seen))

# --- 6. Line2D contains + tolerance semantics ---------------------------
# picker=5 -> tolerance in points; 5 pt at 100 dpi = ~6.9 px
d, props = line.contains(
    MouseEvent("probe", canvas, int(px) + 6, int(py) + 5, 1))
print("contains at +6,+5 px (inside 5pt tol):", d, "ind:", list(props.get("ind", [])))
d2, _ = line.contains(
    MouseEvent("probe", canvas, int(px) + 12, int(py) + 9, 1))
print("contains at +12,+9 px (outside):", d2)

plt.close("all")
print("ALL PROBES DONE")
