import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.lines import Line2D
from matplotlib.patches import Patch
from matplotlib.legend_handler import HandlerTuple

# --- the spine data ---
weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])
cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
city_durian = [180, 140, 95, 75]
city_mango = [120, 160, 80, 60]

pre = float(durian[:6].mean())
post = float(durian[6:].mean())
jump = int(durian[6] - durian[5])
pct = 100 * (durian[6] - durian[5]) / durian[5]
f_split = (6.5 - 0.5) / (12.5 - 0.5)

fig, (ax_t, ax_c) = plt.subplots(1, 2,
                                 figsize=(11, 4.8),
                                 layout="constrained")

# --- timeline panel ---
ax_t.plot(weeks, durian, marker="o", color="#0f766e",
          zorder=3, label="weekly orders")
ax_t.set_xlim(0.5, 12.5)
event = ax_t.axvline(6.5, color="#404040",
                     linestyle=":", linewidth=1.5)
span = ax_t.axvspan(6.5, 12.5, color="#0f766e",
                    alpha=0.10)
ax_t.axhline(pre, color="#b45309", linestyle="--",
             linewidth=1.2, xmax=f_split)
ax_t.axhline(post, color="#b45309", linestyle="--",
             linewidth=1.2, xmin=f_split)
ax_t.text(3.5, pre + 4, f"pre {pre:.1f}", fontsize=8,
          ha="center", color="#b45309")
ax_t.text(9.5, post + 4, f"post {post:.1f}", fontsize=8,
          ha="center", color="#b45309")

callout = ax_t.annotate(
    f"launch: +{jump} (+{pct:.1f}%)",
    xy=(7, 232), xytext=(50, -32),
    xycoords="data", textcoords="offset points",
    fontsize=9,
    bbox=dict(boxstyle="round,pad=0.4", fc="#fef3c7",
              ec="#b45309"),
    arrowprops=dict(arrowstyle="-|>",
                    connectionstyle="arc3,rad=0.25",
                    mutation_scale=13, color="#404040"))
record = ax_t.text(12, 238, "record: 238", ha="center",
                   va="bottom", fontsize=9,
                   color="#0f766e")
ax_t.set_title("the launch on the timeline")
ax_t.set_xlabel("week")
ax_t.set_ylabel("orders")

event_key = Line2D([0], [0], color="#404040",
                   linestyle=":", linewidth=2,
                   label="loyalty launch")
band_key = Patch(facecolor="#0f766e", alpha=0.10,
                 label="post-launch weeks")
line_key = Line2D([0], [0], color="#0f766e", lw=2)
era_key = Patch(facecolor="#b45309", alpha=0.5)
leg = ax_t.legend(
    handles=[line_key, event_key, band_key,
             (line_key, era_key)],
    labels=["weekly orders", "loyalty launch",
            "post-launch weeks", "line + era means"],
    fontsize=7, loc="upper left",
    handler_map={tuple: HandlerTuple(ndivide=1)})

# --- cities panel ---
x = np.arange(len(cities))
w = 0.38
b1 = ax_c.bar(x - w / 2, city_durian, w,
              color="#0f766e")
b2 = ax_c.bar(x + w / 2, city_mango, w,
              color="#b45309")
ax_c.set_xticks(x, cities)
lab1 = ax_c.bar_label(b1, fmt="%g", padding=2,
                      fontsize=8)
lab2 = ax_c.bar_label(b2, fmt="%g", padding=2,
                      fontsize=8)
ax_c.set_title("this quarter by city")
ax_c.set_ylabel("orders")

# --- figure-level text ---
fig.suptitle(
    "Launch week: " + r"$\bar{x}_{pre}$" + f" = {pre:.1f}, "
    + r"$\bar{x}_{post}$" + f" = {post:.1f} orders",
    fontsize=12)
fig.text(0.99, 0.01, "source: 12 weeks of stand records",
         ha="right", fontsize=8, color="#404040")

# --- certification block ---
c_xy = tuple(callout.xy) == (7, 232)
c_span = (span.get_xy()[0][0] == 6.5
          and span.get_xy()[2][0] == 12.5)
c_frac = abs(f_split - (6.5 - 0.5) / (12.5 - 0.5)) < 1e-12
c_labels = ([t.get_text() for t in lab1 + lab2]
            == [str(v) for v in city_durian + city_mango])
c_legend = ([t.get_text() for t in leg.get_texts()]
            == ["weekly orders", "loyalty launch",
                "post-launch weeks",
                "line + era means"])
c_means = (abs(pre - durian[:6].mean()) < 0.05
           and abs(post - durian[6:].mean()) < 0.05)

print("callout anchored at (7, 232):", c_xy)
print("span corners 6.5..12.5     :", c_span)
print("split fraction computed     :", c_frac,
      round(f_split, 4))
print("eight bar labels exact      :", c_labels)
print("legend entries complete     :", c_legend)
print("era means recompute         :", c_means)
checks = [c_xy, c_span, c_frac, c_labels, c_legend,
          c_means]
print("certified:", all(checks))
