"""Probe P2: benchmark stage separation + simplify effect (local evidence)."""
import time
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np

def bench(n, simplify, reps=5):
    matplotlib.rcParams["path.simplify"] = simplify
    xs = np.linspace(0, 10, n)
    ys = np.sin(xs) + 0.3 * np.sin(xs * 17)
    # warm-up
    fig, ax = plt.subplots()
    ax.plot(xs, ys)
    fig.canvas.draw()
    plt.close(fig)
    t_draw = []
    for _ in range(reps):
        fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
        t0 = time.perf_counter()
        ax.plot(xs, ys)
        t1 = time.perf_counter()
        fig.canvas.draw()
        t2 = time.perf_counter()
        t_draw.append(t2 - t1)
        plt.close(fig)
    matplotlib.rcParams["path.simplify"] = True
    return min(t_draw)

for n in [10_000, 100_000, 1_000_000]:
    on = bench(n, True)
    off = bench(n, False)
    print(f"n={n:>9,} draw min(s): simplify on {on:.4f} | off {off:.4f} | ratio {off/on:.2f}x")

# stage separation on 1M points
matplotlib.rcParams["path.simplify"] = True
t0 = time.perf_counter()
xs = np.linspace(0, 10, 1_000_000)
ys = np.sin(xs) + 0.3 * np.sin(xs * 17)
t1 = time.perf_counter()
fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
ax.plot(xs, ys)
t2 = time.perf_counter()
fig.canvas.draw()
t3 = time.perf_counter()
import io
buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=100)
t4 = time.perf_counter()
plt.close(fig)
print(f"stages (1M pts): prep {t1-t0:.3f}s | plot {t2-t1:.3f}s | draw {t3-t2:.3f}s | save {t4-t3:.3f}s")
