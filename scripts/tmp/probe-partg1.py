"""Round 18 (Part G) API behavior probes — all against matplotlib 3.8.4."""
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np

print("== 1. axvspan / axhspan coordinate semantics ==")
fig, ax = plt.subplots()
ax.plot([0, 10], [0, 10])
sp = ax.axvspan(3, 5, ymin=0.25, ymax=0.75, alpha=0.3)
r = sp.get_xy()
print("axvspan(3,5,ymin=.25,ymax=.75) corners:", r.tolist())

# default axvspan spans the FULL y of the axes (0..1 fraction)
sp2 = ax.axvspan(6, 8)
print("axvspan(6,8) corners:", sp2.get_xy().tolist())

hs = ax.axhspan(2, 4, xmin=0.1, xmax=0.5)
print("axhspan(2,4,xmin=.1,xmax=.5) corners:", hs.get_xy().tolist())
plt.close(fig)

print()
print("== 2. annotate offsets and readback ==")
fig, ax = plt.subplots()
ax.plot([1, 2, 3, 4], [2, 4, 1, 5], marker="o")
an = ax.annotate("peak", xy=(4, 5), xytext=(3, 5.4),
                 arrowprops=dict(arrowstyle="->"))
print("xy:", an.xy, "xytext:", an.xytext)
print("xycoords:", an.xycoords, "textcoords:", an.textcoords)
an2 = ax.annotate("offset", xy=(2, 4), xytext=(30, -25),
                  textcoords="offset points",
                  arrowprops=dict(arrowstyle="-|>",
                                  connectionstyle="arc3,rad=0.2",
                                  mutation_scale=15))
print("an2 textcoords:", an2.textcoords)
arrow = an2.arrow_patch
print("arrow class:", type(arrow).__name__)
print("arrowstyle:", arrow.get_arrowstyle()["arrowstyle"] if hasattr(arrow.get_arrowstyle(), "get") else arrow.get_arrowstyle())
plt.close(fig)

print()
print("== 3. transforms after draw ==")
fig, ax = plt.subplots(figsize=(6, 4))
ax.plot([0, 10], [0, 10])
fig.canvas.draw()
disp = ax.transData.transform((5, 5))
print("data (5,5) -> display:", disp.tolist())
print("axes frac (0.5,0.5) -> display:", ax.transAxes.transform((0.5, 0.5)).tolist())
print("display -> data inverse:", ax.transData.inverted().transform(disp).tolist())
print("fig size px:", fig.get_size_inches() * fig.dpi)
plt.close(fig)

print()
print("== 4. same annotate, different xycoords, changed limits ==")
fig, ax = plt.subplots()
ax.plot([0, 10], [0, 10])
t_data = ax.annotate("data", xy=(8, 8), xycoords="data")
t_axes = ax.annotate("axes", xy=(0.8, 0.8), xycoords="axes fraction")
ax.set_xlim(0, 20)   # data limits change AFTER placement
fig.canvas.draw()
print("data-anchored at (8,8):", t_data.xy,
      "-> display", ax.transData.transform((8, 8)).tolist())
print("axes-anchored at (0.8,0.8):", t_axes.xy,
      "-> display", ax.transAxes.transform((0.8, 0.8)).tolist())
plt.close(fig)

print()
print("== 5. bar_label ==")
fig, ax = plt.subplots()
b = ax.bar(["A", "B", "C"], [3, 7, 5])
c = ax.bar_label(b, fmt="%.1f", padding=3)
print("label texts:", [t.get_text() for t in c])
print("label positions:", [(round(t.get_x(), 1), round(t.get_y(), 2)) for t in c])
c2 = ax.bar_label(b, label_type="center", fmt="%g pts")
print("center texts:", [t.get_text() for t in c2])
print("va:", c2[0].get_va(), "ha:", c2[0].get_ha())
plt.close(fig)

print()
print("== 6. custom legend handles ==")
from matplotlib.lines import Line2D
from matplotlib.patches import Patch
fig, ax = plt.subplots()
ax.plot([1, 2, 3], [1, 2, 1], color="#0f766e")
handles = [
    Line2D([0], [0], color="#0f766e", lw=2, label="measured"),
    Patch(facecolor="#0f766e", alpha=0.25, label="promo window"),
    Line2D([0], [0], marker="o", color="none", markerfacecolor="#b45309",
           markersize=8, label="outlier day"),
]
leg = ax.legend(handles=handles, frameon=False, loc="upper left")
print("legend texts:", [t.get_text() for t in leg.get_texts()])
print("handle types:", [type(h).__name__ for h in leg.legend_handles])
print("legend loc:", leg.get_loc())
