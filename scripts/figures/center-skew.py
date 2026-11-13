"""Figure for the 'Mean, Median, and Mode' lesson (math archetype).

Draws an illustrative right-skewed distribution (synthetic, seeded) with the
mode, median and mean computed FROM the data and marked at their true
positions. Illustrative status is stated in the lesson caption.
"""
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

rng = np.random.default_rng(42)
data = rng.gamma(shape=4.0, scale=8.0, size=300) + 20  # right-skewed incomes (illustrative)

mean = float(np.mean(data))
median = float(np.median(data))
counts, edges = np.histogram(data, bins=28)
peak_bin = int(np.argmax(counts))
mode = (edges[peak_bin] + edges[peak_bin + 1]) / 2  # highest bar's midpoint

fig, ax = plt.subplots(figsize=(8.2, 4.4), constrained_layout=True)
ax.hist(data, bins=28, color="#a5b4fc", edgecolor="#6366f1", linewidth=0.5, alpha=0.9)

for value, color, label in [
    (mode, "#16a34a", "mode (most common region)"),
    (median, "#d97706", "median (middle of sorted data)"),
    (mean, "#dc2626", "mean (balance point)"),
]:
    ax.axvline(value, color=color, linewidth=2.0, linestyle="--")
    ax.text(value, ax.get_ylim()[1] * 0.98, f"{label}\n{value:.1f}", color=color,
            fontsize=9, va="top", ha="left", wrap=True,
            bbox=dict(facecolor="white", edgecolor=color, alpha=0.9, pad=2.0))

ax.set_title("A right-skewed distribution: mode < median < mean (illustrative data)", fontsize=11)
ax.set_xlabel("value (e.g. annual income in thousands)")
ax.set_ylabel("count of observations")

out = "/home/z/my-project/content/subjects/descriptive-statistics/m01/c01/01-mean-median-and-mode/assets/center-of-skew.svg"
fig.savefig(out, format="svg")
print("saved", out)
print(f"mode={mode:.1f} median={median:.1f} mean={mean:.1f}")
