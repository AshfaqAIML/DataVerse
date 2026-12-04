"""Round 28 exercise probe: verify all 12 Part P exercise solutions + project solution.

Every print below is engine-stable (structural facts, seeded data, header parses,
booleans) — no timings, no memory numbers, no byte lengths.
"""
import io
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.collections import LineCollection

print("=== mpp-b1: decimate, then tell the truth ===")
rng = np.random.default_rng(7)
signal = 20.0 + rng.normal(0, 0.5, 600)
signal[401:405] = 28.0
decimated = signal[::10]
print("raw length:", signal.size)
print("decimated length:", decimated.size)
print("raw max:", round(float(signal.max()), 2))
print("decimated max:", round(float(decimated.max()), 2))
print("spike survived decimation:", float(decimated.max()) > 27.0)

print("=== mpp-b2: min-max envelope ===")
rng = np.random.default_rng(7)
signal = 20.0 + rng.normal(0, 0.5, 600)
signal[401:405] = 28.0
w = 50
n = signal.size // w
lo = np.array([signal[i * w:(i + 1) * w].min() for i in range(n)])
hi = np.array([signal[i * w:(i + 1) * w].max() for i in range(n)])
print("windows:", n, "| envelope points:", lo.size + hi.size)
print("global max kept:", float(hi.max()) == float(signal.max()))
print("global min kept:", float(lo.min()) == float(signal.min()))
print("spike survives the envelope:", float(hi.max()) > 27.0)

print("=== mpp-b3: twelve sensors, one artist ===")
rng = np.random.default_rng(3)
segments = []
for s in range(12):
    x = np.arange(40)
    y = 20 + s * 0.4 + rng.normal(0, 0.3, 40)
    segments.append(np.column_stack([x, y]))
lc = LineCollection(segments, linewidths=1.2, colors="#0ea5e9")
fig, ax = plt.subplots()
ax.add_collection(lc)
ax.autoscale_view()
print("type:", type(lc).__name__)
print("segments held:", len(lc.get_segments()))
print("lines on axes:", len(ax.lines))
print("collections on axes:", len(ax.collections))
print("points in segment 0:", len(lc.get_segments()[0]))
plt.close(fig)

print("=== mpp-b4: headless export, header parse ===")
fig, ax = plt.subplots(figsize=(4.8, 3.2), dpi=100)
ax.plot([1, 2, 3], [1, 4, 9])
ax.set_title("headless export")
buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=150)
data = buf.getvalue()
width = int.from_bytes(data[16:20], "big")
height = int.from_bytes(data[20:24], "big")
print("width x height:", width, "x", height)
print("inches x dpi verified:", (width, height) == (720, 480))
print("PNG signature:", data[:8] == b"\x89PNG\r\n\x1a\n")
print("color type:", data[25], "(6 = RGBA)")
plt.close(fig)

print("=== mpp-i1: name the lever ===")
x = np.linspace(0, 9, 96)
fig, ax = plt.subplots()
ln, = ax.plot(x, np.sin(x), marker="o", markevery=8)
print("line data points:", len(ln.get_xdata()))
print("marker rule:", ln.get_markevery())
print("data unchanged by markevery:", len(ln.get_xdata()) == 96)
print("decimation to every 3rd would give:", x[::3].size)
plt.close(fig)

print("=== mpp-i2: one bitmap inside a vector file ===")
rng = np.random.default_rng(5)
xs = rng.normal(0, 1, 4000)
ys = rng.normal(0, 1, 4000)
fig, ax = plt.subplots(figsize=(6.0, 4.0), dpi=100)
ax.scatter(xs, ys, s=4, rasterized=True)
ax.set_title("dense layer, vector frame")
buf = io.BytesIO()
fig.savefig(buf, format="svg")
svg = buf.getvalue()
print("is svg:", svg[:5] == b"<?xml")
print("embedded images:", svg.count(b"<image"))
plt.close(fig)
fig2, ax2 = plt.subplots(figsize=(6.0, 4.0), dpi=100)
ax2.scatter(xs, ys, s=4)
buf2 = io.BytesIO()
fig2.savefig(buf2, format="svg")
svg2 = buf2.getvalue()
print("twin without rasterized, images:", svg2.count(b"<image"))
plt.close(fig2)

print("=== mpp-i3: unfreeze the view ===")
fig, ax = plt.subplots()
ln, = ax.plot([0, 1], [0, 1])
ax.set_xlim(0, 1)
print("frozen:", ax.get_autoscalex_on())
x = np.linspace(0, 20, 6)
ln.set_data(x, np.cos(x))
ax.relim()
ax.autoscale_view()
print("naive refit xlim:", tuple(round(float(v), 2) for v in ax.get_xlim()))
ax.set_autoscalex_on(True)
ax.autoscale_view()
print("unfrozen xlim:", tuple(round(float(v), 2) for v in ax.get_xlim()))
plt.close(fig)

print("=== mpp-i4: recolor without rebuilding ===")
rng = np.random.default_rng(5)
xs = rng.normal(0, 1, 60)
ys = rng.normal(0, 1, 60)
values = np.linspace(0, 1, 60)
fig, ax = plt.subplots()
sc = ax.scatter(xs, ys, c=values, cmap="viridis", vmin=0, vmax=1)
print("type:", type(sc).__name__)
before = len(sc.get_offsets())
sc.set_array(np.linspace(1, 0, 60))
print("positions kept:", len(sc.get_offsets()) == before)
print("collections on axes:", len(ax.collections))
print("new first value:", round(float(sc.get_array()[0]), 2))
print("values reversed:", float(sc.get_array()[0]) > float(sc.get_array()[-1]))
plt.close(fig)

print("=== mpp-a1: the certified reduction ===")
rng = np.random.default_rng(2024)
signal = 21.5 + rng.normal(0, 1.2, 50_000)
signal[30_000:30_040] = 30.0
signal[44_000:44_025] = 12.0
w = 2_500
n = signal.size // w
lo = np.array([signal[i * w:(i + 1) * w].min() for i in range(n)])
hi = np.array([signal[i * w:(i + 1) * w].max() for i in range(n)])
print("raw observations:", signal.size)
print("envelope points:", lo.size + hi.size, f"({n} windows x 2)")
print("reduction ratio:", round(signal.size / (lo.size + hi.size), 1))
print("fault survives:", float(hi.max()) >= 30.0)
print("dip survives:", float(lo.min()) <= 12.0)
print("raw untouched:", signal.size == 50_000 and signal[30_000] == 30.0)
print("every window exact:", all(lo[i] == signal[i * w:(i + 1) * w].min()
      and hi[i] == signal[i * w:(i + 1) * w].max() for i in range(n)))

print("=== mpp-a2: leak-free headless batch service ===")
made = {"figs": 0}
_orig = plt.figure
def counting_figure(*a, **k):
    made["figs"] += 1
    return _orig(*a, **k)
plt.figure = counting_figure
exported = []
for batch in range(25):
    fig, ax = plt.subplots(figsize=(4.0, 2.5), dpi=100)
    ax.plot([0, 1, 2], [batch, batch + 1, batch + 2])
    ax.set_title(f"batch {batch}")
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=100)
    exported.append(buf.getvalue())
    plt.close(fig)
plt.figure = _orig
data = exported[7]
w7 = int.from_bytes(data[16:20], "big")
h7 = int.from_bytes(data[20:24], "big")
print("batches:", len(exported))
print("figures created:", made["figs"])
print("registry after the run:", plt.get_fignums())
print("every export parses:", all(int.from_bytes(d[16:20], "big") == 400 for d in exported))
print("one header check:", (w7, h7) == (400, 250))

print("=== mpp-a3: bounded update loop, certified ===")
made = {"figs": 0}
_orig = plt.figure
def counting_figure(*a, **k):
    made["figs"] += 1
    return _orig(*a, **k)
plt.figure = counting_figure
fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
ln, = ax.plot([], [], color="#0ea5e9", lw=1.4)
fill = ax.fill_between([], [], [], color="#0ea5e9", alpha=0.2)
ax.set_xlim(0, 9)
ax.set_ylim(15, 30)
for batch in range(1, 9):
    x = np.arange(1, batch + 1)
    means = 21.5 + 0.4 * np.sin(x / 2.0)
    ln.set_data(x, means)
    fill.remove()
    fill = ax.fill_between(x, means - 1.8, means + 1.8, color="#0ea5e9", alpha=0.2)
fig.canvas.draw()
plt.figure = _orig
print("batches served:", 8)
print("figures created:", made["figs"])
print("lines on axes:", len(ax.lines))
print("collections on axes:", len(ax.collections))
print("registry holds:", plt.get_fignums())
plt.close(fig)
print("registry after close:", plt.get_fignums())

print("=== mpp-a4: coolroom report, end to end ===")
rng = np.random.default_rng(2024)
signal = 21.5 + rng.normal(0, 1.2, 50_000)
signal[30_000:30_040] = 30.0
w = 2_500
n = signal.size // w
lo = np.array([signal[i * w:(i + 1) * w].min() for i in range(n)])
hi = np.array([signal[i * w:(i + 1) * w].max() for i in range(n)])
mids = (lo + hi) / 2
fig, ax = plt.subplots(figsize=(7.0, 4.0), dpi=100)
x = (np.arange(n) + 0.5) * w
mean_line, = ax.plot(x, mids, color="#b45309", lw=1.6, label="window mean")
env = LineCollection([np.column_stack([x, lo]), np.column_stack([x, hi])],
                     colors="#0ea5e9", linewidths=1.0, alpha=0.8, label="min-max")
ax.add_collection(env)
ax.set_ylim(float(lo.min()) - 1, float(hi.max()) + 1)
ax.set_title("Coolroom overnight: 50,000 readings, 40 points")
ax.legend(loc="upper right", fontsize=9)
buf = io.BytesIO()
fig.savefig(buf, format="svg")
svg = buf.getvalue()
print("envelope windows:", n, "| drawn points:", 2 * n)
print("fault survived the reduction:", float(hi.max()) >= 30.0)
print("artists: lines", len(ax.lines), "collections", len(ax.collections))
print("svg embedded images:", svg.count(b"<image"))
print("registry before close:", plt.get_fignums())
plt.close(fig)
print("registry after close:", plt.get_fignums())
