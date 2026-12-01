import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.lines import Line2D
from matplotlib.patches import Patch

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])
pre = durian[:6].mean()
post = durian[6:].mean()
jump = int(durian[6] - durian[5])
pct = 100 * (durian[6] - durian[5]) / durian[5]

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11, 4.5),
                               layout="constrained")

ax1.plot(weeks, durian, marker="o", color="#0f766e",
         zorder=3, label="weekly orders")
ax1.axvline(6.5, color="#404040", linestyle=":")
ax1.axvspan(6.5, 12.5, color="#0f766e", alpha=0.10)
ax1.annotate(
    f"loyalty launch: +{jump} (+{pct:.1f}%)",
    xy=(7, 232), xytext=(45, 18), textcoords="offset points",
    bbox=dict(boxstyle="round,pad=0.4", fc="#fef3c7",
              ec="#b45309"),
    arrowprops=dict(arrowstyle="-|>",
                    connectionstyle="arc3,rad=0.25",
                    mutation_scale=13))
ax1.text(12, 238, "record: 238", ha="center", va="bottom",
         fontsize=9)
event_key = Line2D([0], [0], color="#404040",
                   linestyle=":", linewidth=2)
band_key = Patch(facecolor="#0f766e", alpha=0.10)
ax1.legend(handles=[event_key, band_key],
           labels=["launch", "post-launch"], fontsize=8)
ax1.set_title("the annotated timeline")
ax1.set_xlabel("week")

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
x = np.arange(4)
b1 = ax2.bar(x - 0.19, [180, 140, 95, 75], 0.38,
             color="#0f766e", label="durian")
b2 = ax2.bar(x + 0.19, [120, 160, 80, 60], 0.38,
             color="#b45309", label="mango")
ax2.bar_label(b1, fmt="%g", padding=2, fontsize=8)
ax2.bar_label(b2, fmt="%g", padding=2, fontsize=8)
ax2.set_xticks(x, cities)
ax2.legend(fontsize=8)
ax2.set_title("the tagged bars")

fig.suptitle("The Part G toolkit on one page")
print("pre mean :", round(float(pre), 1),
      "| post mean:", round(float(post), 1))
print("jump     :", jump, f"({pct:.1f}%)")
print("bar labels on the right:", len(ax2.texts))
