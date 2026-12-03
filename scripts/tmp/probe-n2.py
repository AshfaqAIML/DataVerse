"""Round 26 probe 2 — Slider and Button on the pinned build (3.8.4).

Questions:
  1. Slider constructor signature as actually accepted; valstep coercion.
  2. set_val(v) fires on_changed observers with the value? (source says yes)
  3. Does the drawn slider polygon + handle move after set_val (before draw)?
  4. Button: does press-then-release INSIDE the button axes fire on_clicked?
     (source: press grabs mouse; release fires if still inside)
  5. The retention trap: unreferenced Slider/Button get GC'd -> callbacks
     silently dead (weakrefs in CallbackRegistry).
  6. Slider.reset() restores valinit and fires on_changed?
  7. draw_idle on agg: does it actually draw without an event loop?
"""
import gc
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.widgets import Slider, Button
from matplotlib.backend_bases import MouseEvent

fig, ax = plt.subplots(figsize=(6.4, 4.2), dpi=100)
plt.subplots_adjust(bottom=0.28)
t = np.linspace(0, 1, 500)
line, = ax.plot(t, np.sin(2 * np.pi * 2 * t))
ax.set_ylim(-1.4, 1.4)

ax_slider = fig.add_axes([0.15, 0.12, 0.7, 0.05])
ax_button = fig.add_axes([0.62, 0.03, 0.25, 0.06])

freq = Slider(ax_slider, "freq [Hz]", 0.5, 6.0, valinit=2.0, valstep=0.5)
reset = Button(ax_button, "Reset")

calls = []
def update_f(val):
    calls.append(val)
    line.set_ydata(np.sin(2 * np.pi * val * t))
freq.on_changed(update_f)

clicks = []
reset.on_clicked(lambda event: clicks.append("reset"))

# --- 1. set_val fires on_changed --------------------------------------
print("val before:", freq.val)
freq.set_val(3.5)
print("after set_val(3.5): val=%r calls=%r" % (freq.val, calls))
print("ydata max after update: %.4f (sin arg max=%.1f)" %
      (line.get_ydata().max(), 2 * np.pi * 3.5))

# --- 2. valstep coercion ----------------------------------------------
freq.set_val(3.3)
print("set_val(3.3) with valstep=0.5 -> val=%r" % freq.val)

# --- 3. drawn slider parts move ---------------------------------------
poly_x = [round(p[0], 2) for p in freq.poly.xy]
handle_x = round(freq._handle.get_xdata()[0], 2)
print("handle x at val 3.5-3.3 grid: %r (valmin=%r valmax=%r)" %
      (handle_x, freq.valmin, freq.valmax))

# --- 4. Button: press + release inside its axes ------------------------
bx, by = ax_button.bbox.x0 + ax_button.bbox.width / 2, ax_button.bbox.y0 + ax_button.bbox.height / 2
MouseEvent("button_press_event", fig.canvas, bx, by, 1)._process()
print("after press: clicks=%r  mouse_grabber is button ax: %s"
      % (clicks, fig.canvas.mouse_grabber is ax_button))
MouseEvent("button_release_event", fig.canvas, bx, by, 1)._process()
print("after release: clicks=%r  grabber: %r" % (clicks, fig.canvas.mouse_grabber))

# --- 5. Slider responds to a synthesized press+drag+release ------------
# a real drag: press at slider val 2.0 position, motion, release
sx = lambda v: ax_slider.bbox.x0 + (v - 0.5) / 5.5 * ax_slider.bbox.width
sy = ax_slider.bbox.y0 + ax_slider.bbox.height / 2
calls.clear()
MouseEvent("button_press_event", fig.canvas, sx(2.0), sy, 1)._process()
MouseEvent("motion_notify_event", fig.canvas, sx(4.0), sy, None)._process()
MouseEvent("button_release_event", fig.canvas, sx(4.0), sy, 1)._process()
print("after synthesized drag 2.0->4.0: val=%r calls=%r" % (freq.val, calls))

# --- 6. reset() --------------------------------------------------------
calls.clear()
freq.reset()
print("after reset: val=%r calls=%r (valinit=%r)" % (freq.val, calls, freq.valinit))
print("ydata restored to 2 Hz? max=%.4f" % line.get_ydata().max())

# --- 7. the retention trap (weakref GC) --------------------------------
fig2, ax2 = plt.subplots()
ax2.plot([0, 1], [0, 1])
ax_s2 = fig2.add_axes([0.2, 0.05, 0.6, 0.05])
s2 = Slider(ax_s2, "die", 0, 1, valinit=0.5)
s2_calls = []
s2.on_changed(lambda v: s2_calls.append(v))
s2.set_val(0.7)
print("referenced slider fires:", s2_calls)
drop = s2
del s2, drop
gc.collect()
try:
    ax_s2  # noqa
    # the axes still exists; the widget was dropped
    # trigger a drag through the widget's connected handler:
    bx2 = ax_s2.bbox.x0 + 0.5 * ax_s2.bbox.width
    by2 = ax_s2.bbox.y0 + 0.5 * ax_s2.bbox.height
    MouseEvent("button_press_event", fig2.canvas, bx2, by2, 1)._process()
    MouseEvent("motion_notify_event", fig2.canvas, bx2 + 10, by2, None)._process()
    MouseEvent("button_release_event", fig2.canvas, bx2 + 10, by2, 1)._process()
    print("after GC: s2_calls=%r (silently dead if empty)" % s2_calls)
    print("val after drag:", ax_s2.__dict__.get("val", "n/a — widget object gone"))
except Exception as exc:
    print("GC probe exception:", exc)

# --- 8. draw_idle on agg ------------------------------------------------
stale_before = line.stale
fig.canvas.draw_idle()
print("draw_idle: stale before=%s, canvas type=%s"
      % (stale_before, type(fig.canvas).__name__))

plt.close("all")
print("PROBE 2 DONE")
