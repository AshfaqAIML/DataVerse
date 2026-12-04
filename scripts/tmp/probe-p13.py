"""Round 28 project probe: verify the Part P mini-project solution."""
import io
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.collections import LineCollection

rng = np.random.default_rng(2024)
signal = 21.5 + rng.normal(0, 1.2, 50_000)
signal[30_000:30_040] = 30.0
signal[44_000:44_025] = 12.0
w = 2_500
n = signal.size // w
lo = np.array([signal[i * w:(i + 1) * w].min() for i in range(n)])
hi = np.array([signal[i * w:(i + 1) * w].max() for i in range(n)])
mids = (lo + hi) / 2

made = {"figs": 0}
_orig = plt.figure
def counting_figure(*a, **k):
    made["figs"] += 1
    return _orig(*a, **k)
plt.figure = counting_figure

fig, ax = plt.subplots(figsize=(7.0, 4.0), dpi=100)
x = (np.arange(n) + 0.5) * w
mean_line, = ax.plot([], [], color="#b45309", lw=1.6, label="window mean")
env = None
exports = {}
for batch in (1, 2, 3):
    upto = n * batch // 3
    mean_line.set_data(x[:upto], mids[:upto])
    if env is not None:
        env.remove()
    env = LineCollection([np.column_stack([x[:upto], lo[:upto]]),
                          np.column_stack([x[:upto], hi[:upto]])],
                         colors="#0ea5e9", linewidths=1.0, alpha=0.8,
                         label="min-max")
    ax.add_collection(env)
    ax.set_ylim(float(lo.min()) - 1, float(hi.max()) + 1)
    ax.set_xlim(0, signal.size)
    ax.set_title(f"Coolroom overnight — batches served: {batch}")
    buf = io.BytesIO()
    fig.savefig(buf, format="svg")
    exports[batch] = buf.getvalue()
plt.figure = _orig
svg_final = exports[3]
plt.close(fig)

print("reduction: raw", signal.size, "-> envelope", 2 * n, "points")
print("certified: fault kept:", float(hi.max()) >= 30.0,
      "| dip kept:", float(lo.min()) <= 12.0)
print("figures constructed for 3 batches:", made["figs"])
print("artists on the served axes: lines", len(ax.lines),
      "collections", len(ax.collections))
print("final export is svg:", svg_final[:5] == b"<?xml",
      "| images embedded:", svg_final.count(b"<image"))
print("early batch was smaller than final:", len(exports[1]) < len(exports[3]))
print("registry after close:", plt.get_fignums())
