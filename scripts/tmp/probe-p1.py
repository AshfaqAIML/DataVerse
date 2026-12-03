"""Probe P1: downsampling + path simplification on matplotlib 3.8.4."""
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np

print("=== rcParams defaults (pinned 3.8.4) ===")
for k in ["path.simplify", "path.simplify_threshold", "agg.path.chunksize"]:
    print(k, "=", matplotlib.rcParams[k], type(matplotlib.rcParams[k]).__name__)

print("\n=== decimation / aggregation on a spiky series ===")
rng = np.random.default_rng(7)
n = 120
t = np.arange(n)
y = 20 + 8 * np.sin(t / 9) + rng.normal(0, 1.5, n)
y[37] += 30.0   # a short-lived spike
y[83] -= 25.0   # a negative spike
print("raw n:", n, "| raw min/max:", y.min(), y.max())

# A. decimation: every 10th
dec = y[::10]
print("decimated n:", len(dec), "| spike at 37 kept:", 37 in range(0, n, 10),
      "| decimated min/max:", round(dec.min(), 3), round(dec.max(), 3))

# B. window aggregation mean
means = y[: n // 10 * 10].reshape(n // 10, 10).mean(axis=1)
print("window-mean min/max:", round(means.min(), 3), round(means.max(), 3))

# C. min-max envelope over 10 windows
lo = y[: n // 10 * 10].reshape(n // 10, 10).min(axis=1)
hi = y[: n // 10 * 10].reshape(n // 10, 10).max(axis=1)
env = np.empty(2 * (n // 10))
env[0::2] = lo
env[1::2] = hi
print("envelope points:", len(env),
      "| keeps max spike:", env.max() == y.max(),
      "| keeps min spike:", env.min() == y.min())

print("\n=== markevery does NOT downsample data ===")
x = np.arange(50)
line, = plt.plot(x, np.sin(x / 5), marker="o", markevery=5)
plt.close("all")
print("xdata len with markevery=5:", len(line.get_xdata()))

print("\n=== line path vertex count: simplify on/off ===")
xs = np.linspace(0, 10, 20000)
ys = np.sin(xs) + np.sin(xs * 3) * 0.2
fig, ax = plt.subplots()
ln, = ax.plot(xs, ys)
fig.canvas.draw()
path = ln.get_path()
print("drawn path vertices (simplify default):", len(path.vertices))
matplotlib.rcParams["path.simplify"] = False
fig2, ax2 = plt.subplots()
ln2, = ax2.plot(xs, ys)
fig2.canvas.draw()
print("drawn path vertices (simplify off):", len(ln2.get_path().vertices))
matplotlib.rcParams["path.simplify"] = True
print("rcParams restored:", matplotlib.rcParams["path.simplify"] is True)
plt.close("all")
