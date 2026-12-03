"""Round 26 probe 5 — the six Part N demo programs, run exactly as the
verifier will run them (bridge tail included) PLUS a scripted interaction
drive (the same event synthesis the browser bridge performs) proving each
demo's callbacks really work.
"""
import sys

# ---- demo A (mp-59): the click inspector ------------------------------
DEMO_A = '''
import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.backend_bases import MouseEvent

hours = np.arange(6, 20, 2)
rng = np.random.default_rng(7)
temps = 18 + 6 * np.sin((hours - 6) / 14 * np.pi) + rng.normal(0, 0.4, len(hours))

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
ax.plot(hours, temps, "o-", color="teal")
ax.set_xlabel("hour of day")
ax.set_ylabel("temperature (deg C)")
ax.set_title("Valley station, one day (synthetic)")
fig.canvas.draw()

def on_click(event):
    if event.inaxes is None:
        print("click OUTSIDE the axes: display (%d, %d), data coords None"
              % (event.x, event.y))
    else:
        print("click INSIDE: display (%d, %d) -> data (%.2f, %.2f)"
              % (event.x, event.y, event.xdata, event.ydata))

cid = fig.canvas.mpl_connect("button_press_event", on_click)
print("connected, cid =", cid)
__dv_interact__ = {"sliders": [], "buttons": []}
'''

# ---- demo B (mp-59): pick the checkpoint -------------------------------
DEMO_B = '''
import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.backend_bases import MouseEvent

# SYNTHETIC maintenance checkpoints (no real ridge, no real sensors)
rng = np.random.default_rng(11)
x = np.sort(rng.uniform(1, 9, 9))
y = rng.uniform(2, 8, 9)
tags = ["CP-%d" % (i + 1) for i in range(9)]
volts = np.round(3.0 + rng.uniform(-0.4, 0.4, 9), 2)

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
ax.scatter(x, y, s=110, color="teal", picker=6, zorder=3)
ax.set_xlim(0, 10)
ax.set_ylim(0, 10)
ax.set_xlabel("grid east (synthetic units)")
ax.set_ylabel("grid north (synthetic units)")
ax.set_title("Click near a dot to pick it (tolerance 6 pt)")
hl, = ax.plot([], [], "o", ms=18, mfc="none", mec="crimson", mew=2.5)
fig.canvas.draw()

def on_pick(event):
    ind = int(event.ind[0])
    hl.set_data([x[ind]], [y[ind]])
    ax.set_title("picked %s: (%.2f, %.2f), battery %.2f V"
                 % (tags[ind], x[ind], y[ind], volts[ind]))
    print("picked %s -> battery %.2f V at (%.2f, %.2f)"
          % (tags[ind], volts[ind], x[ind], y[ind]))

fig.canvas.mpl_connect("pick_event", on_pick)
print("9 checkpoints, pickable scatter ready")
__dv_interact__ = {"sliders": [], "buttons": []}
'''

# ---- demo C (mp-60): the frequency slider ------------------------------
DEMO_C = '''
import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.widgets import Slider

t = np.linspace(0, 1, 500)
fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
plt.subplots_adjust(bottom=0.26)
line, = ax.plot(t, np.sin(2 * np.pi * 2 * t), lw=2, color="teal")
ax.set_ylim(-1.3, 1.3)
ax.set_xlabel("time (s)")
ax.set_ylabel("signal")
ax.set_title("sine at 2.00 Hz")
ax_slider = fig.add_axes([0.15, 0.10, 0.70, 0.05])
freq = Slider(ax_slider, "frequency [Hz]", 0.5, 6.0,
              valinit=2.0, valstep=0.25)

def update(val):
    line.set_ydata(np.sin(2 * np.pi * val * t))
    ax.set_title("sine at %.2f Hz" % val)
    print("slider moved: %.2f Hz -> line redrawn with %d points"
          % (val, line.get_ydata().size))

freq.on_changed(update)
fig.canvas.draw()
__dv_interact__ = {"sliders": [freq], "buttons": []}
'''

# ---- demo D (mp-60): the reset button -----------------------------------
DEMO_D = '''
import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.widgets import Slider, Button

t = np.linspace(0, 1, 500)
fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
plt.subplots_adjust(bottom=0.30)
line, = ax.plot(t, np.sin(2 * np.pi * 2 * t), lw=2, color="teal")
ax.set_ylim(-1.3, 1.3)
ax.set_title("sine at 2.00 Hz")
ax_slider = fig.add_axes([0.15, 0.16, 0.62, 0.05])
ax_button = fig.add_axes([0.80, 0.16, 0.14, 0.055])
amp = Slider(ax_slider, "amplitude", 0.2, 1.2, valinit=1.0, valstep=0.05)
reset = Button(ax_button, "Reset")

def update(val):
    line.set_ydata(amp.val * np.sin(2 * np.pi * 2 * t))
    ax.set_title("sine, amplitude %.2f" % val)
    print("amplitude -> %.2f" % val)

def do_reset(event):
    amp.reset()
    print("reset pressed: amplitude back to %.2f" % amp.val)

amp.on_changed(update)
reset.on_clicked(do_reset)
fig.canvas.draw()
__dv_interact__ = {"sliders": [amp], "buttons": [reset]}
'''

# ---- demo E (mp-61): the growing sensor line (auto axes) ----------------
DEMO_E = '''
import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.widgets import Button

# SYNTHETIC readings (seeded; no real station)
rng = np.random.default_rng(21)
readings = np.round(20 + 3.0 * np.sin(np.arange(24) / 24 * 2 * np.pi)
                    + rng.normal(0, 0.5, 24), 2)
shown = 6

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
plt.subplots_adjust(bottom=0.24)
line, = ax.plot(np.arange(shown), readings[:shown], "o-", color="teal")
ax.set_xlabel("reading number (synthetic)")
ax.set_ylabel("temperature (deg C)")
ax.set_title("%d readings shown" % shown)
ax_button = fig.add_axes([0.35, 0.08, 0.30, 0.06])
nxt = Button(ax_button, "Next reading")

def on_next(event):
    global shown
    shown = min(shown + 1, len(readings))
    line.set_data(np.arange(shown), readings[:shown])
    ax.relim()
    ax.autoscale_view()
    ax.set_title("%d readings shown, last = %.2f"
                 % (shown, readings[shown - 1]))
    print("appended reading %d: %.2f -> artists updated, limits re-fit"
          % (shown, readings[shown - 1]))

nxt.on_clicked(on_next)
fig.canvas.draw()
print("6 of 24 readings shown; press the button to append")
__dv_interact__ = {"sliders": [], "buttons": [nxt]}
'''

# ---- demo F (mp-61): the moving fleet (set_offsets, fixed limits) -------
DEMO_F = '''
import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.widgets import Slider

rng = np.random.default_rng(5)
pos = np.column_stack([rng.uniform(1, 9, 5), rng.uniform(1, 9, 5)])
steps = np.column_stack([rng.uniform(-1.2, 1.2, 40),
                         rng.uniform(-1.2, 1.2, 40)])
k = 0

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
plt.subplots_adjust(bottom=0.24)
sc = ax.scatter(pos[:, 0], pos[:, 1], s=120, color="teal", zorder=3)
ax.set_xlim(0, 10)
ax.set_ylim(0, 10)
ax.set_xlabel("grid east (synthetic)")
ax.set_ylabel("grid north (synthetic)")
ax.set_title("5 synthetic couriers, step 0")
ax_slider = fig.add_axes([0.15, 0.08, 0.70, 0.05])
speed = Slider(ax_slider, "step size", 0.0, 2.0, valinit=1.0, valstep=0.25)

def move(val):
    global k
    k += 1
    d = steps[(k - 1) % len(steps)] * speed.val
    pos[:, 0] = np.clip(pos[:, 0] + d[0], 0.2, 9.8)
    pos[:, 1] = np.clip(pos[:, 1] + d[1], 0.2, 9.8)
    sc.set_offsets(pos)
    ax.set_title("5 synthetic couriers, step %d (size %.2f)" % (k, speed.val))
    print("step %d: offsets updated, fixed limits keep the frame" % k)

speed.on_changed(move)
fig.canvas.draw()
__dv_interact__ = {"sliders": [speed], "buttons": []}
'''


def drive_a(ns):
    import matplotlib.pyplot as plt
    from matplotlib.backend_bases import MouseEvent
    fig = plt.figure(1)
    ax = fig.axes[0]
    px, py = ax.transData.transform((10, 21))
    MouseEvent("button_press_event", fig.canvas, px, py, 1)._process()
    MouseEvent("button_press_event", fig.canvas, 8, 8, 1)._process()


def drive_b(ns):
    import matplotlib.pyplot as plt
    from matplotlib.backend_bases import MouseEvent
    fig = plt.figure(1)
    ax = fig.axes[0]
    px, py = ax.transData.transform((ns["x"][3], ns["y"][3]))
    MouseEvent("button_press_event", fig.canvas, int(px), int(py), 1)._process()


def drive_c(ns):
    ns["freq"].set_val(4.5)


def drive_d(ns):
    ns["amp"].set_val(0.3)
    bx = ns["reset"].ax
    from matplotlib.backend_bases import MouseEvent
    c = bx.figure.canvas
    MouseEvent("button_press_event", c, bx.bbox.x0 + bx.bbox.width / 2,
               bx.bbox.y0 + bx.bbox.height / 2, 1)._process()
    MouseEvent("button_release_event", c, bx.bbox.x0 + bx.bbox.width / 2,
               bx.bbox.y0 + bx.bbox.height / 2, 1)._process()


def drive_e(ns):
    bx = ns["nxt"].ax
    from matplotlib.backend_bases import MouseEvent
    c = bx.figure.canvas
    for _ in range(3):
        MouseEvent("button_press_event", c, bx.bbox.x0 + bx.bbox.width / 2,
                   bx.bbox.y0 + bx.bbox.height / 2, 1)._process()
        MouseEvent("button_release_event", c, bx.bbox.x0 + bx.bbox.width / 2,
                   bx.bbox.y0 + bx.bbox.height / 2, 1)._process()
    print("line now carries %d points, xlim = %s"
          % (ns["line"].get_xdata().__len__(), ns["ax"].get_xlim()))


def drive_f(ns):
    ns["speed"].set_val(0.5)


DEMOS = [
    ("A click inspector", DEMO_A, drive_a),
    ("B pick the checkpoint", DEMO_B, drive_b),
    ("C frequency slider", DEMO_C, drive_c),
    ("D reset button", DEMO_D, drive_d),
    ("E growing sensor line", DEMO_E, drive_e),
    ("F moving fleet", DEMO_F, drive_f),
]

import matplotlib
matplotlib.use("agg", force=True)

for title, code, drive in DEMOS:
    print("=" * 60)
    print("DEMO", title)
    print("=" * 60)
    g = {"__name__": "__demo__"}
    exec(compile(code, "<demo>", "exec"), g)
    # the verifier's bridge tail equivalent: figures must still be open
    import matplotlib.pyplot as plt
    assert len(plt.get_fignums()) >= 1, "no open figures"
    # drive the interaction exactly as the browser bridge would
    import matplotlib.pyplot as _plt
    _plt.close("all")
    g2 = {"__name__": "__demo__"}
    exec(compile(code, "<demo>", "exec"), g2)
    drive(g2)
    _plt.close("all")
    print()

print("ALL SIX DEMOS VERIFIED (build + drive)")
