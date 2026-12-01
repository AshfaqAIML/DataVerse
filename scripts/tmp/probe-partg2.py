"""Round 18 probe batch 2: spans, transforms, bar_label, legend, mathtext."""
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.lines import Line2D
from matplotlib.patches import Patch

print("== 1. axvspan / axhspan corners ==")
fig, ax = plt.subplots()
ax.plot([0, 10], [0, 10])
sp = ax.axvspan(3, 5, ymin=0.25, ymax=0.75)
print("axvspan(3,5,ymin=.25,ymax=.75):", sp.get_xy().tolist())
sp2 = ax.axvspan(6, 8)
print("axvspan(6,8) default y:", sp2.get_xy().tolist())
hs = ax.axhspan(2, 4, xmin=0.1, xmax=0.5)
print("axhspan(2,4,xmin=.1,xmax=.5):", hs.get_xy().tolist())
plt.close(fig)

print()
print("== 2. transforms after draw ==")
fig, ax = plt.subplots(figsize=(6, 4))
ax.plot([0, 10], [0, 10])
fig.canvas.draw()
print("data (5,5) -> display:", ax.transData.transform((5, 5)).tolist())
print("axes (0.5,0.5) -> display:", ax.transAxes.transform((0.5, 0.5)).tolist())
print("data (8,8) after xlim 0..20:",
      ax.transData.transform((8, 8)).tolist())
ax.set_xlim(0, 20)
fig.canvas.draw()
print("data (8,8) after xlim 0..20 (redrawn):",
      ax.transData.transform((8, 8)).tolist())
print("axes (0.8,0.8) unchanged by xlim:",
      ax.transAxes.transform((0.8, 0.8)).tolist())
plt.close(fig)

print()
print("== 3. bar_label ==")
fig, ax = plt.subplots()
b = ax.bar(["A", "B", "C"], [3, 7, 5])
c = ax.bar_label(b, fmt="%.1f", padding=3)
print("edge texts:", [t.get_text() for t in c])
print("edge va/ha:", c[0].get_va(), c[0].get_ha())
c2 = ax.bar_label(b, label_type="center", fmt="%g pts")
print("center texts:", [t.get_text() for t in c2])
print("center va/ha:", c2[0].get_va(), c2[0].get_ha())
print("container:", type(b).__name__, "len", len(b))
plt.close(fig)

print()
print("== 4. custom legend handles ==")
fig, ax = plt.subplots()
ax.plot([1, 2, 3], [1, 2, 1], color="#0f766e")
handles = [
    Line2D([0], [0], color="#0f766e", lw=2, label="measured"),
    Patch(facecolor="#0f766e", alpha=0.25, label="promo window"),
    Line2D([0], [0], marker="o", color="none",
           markerfacecolor="#b45309", markersize=8,
           label="outlier day"),
]
leg = ax.legend(handles=handles, frameon=False, loc="upper left")
fig.canvas.draw()
print("texts:", [t.get_text() for t in leg.get_texts()])
print("handles:", [type(h).__name__ for h in leg.legend_handles])
plt.close(fig)

print()
print("== 5. HandlerTuple (one entry, two artists) ==")
from matplotlib.legend_handler import HandlerTuple
fig, ax = plt.subplots()
ax.plot([1, 2, 3], [1, 2, 1], color="#0f766e", lw=2)
ax.fill_between([1, 2, 3], [1, 2, 1], 0, color="#0f766e", alpha=0.25)
p = Line2D([0], [0], color="#0f766e", lw=2)
f = Patch(facecolor="#0f766e", alpha=0.25)
leg = ax.legend([(p, f)], ["line + band"], loc="upper left",
                handler_map={tuple: HandlerTuple(ndivide=1)})
fig.canvas.draw()
print("tuple legend texts:", [t.get_text() for t in leg.get_texts()])
plt.close(fig)

print()
print("== 6. fig.text and suptitle ==")
fig, ax = plt.subplots()
ft = fig.text(0.5, 0.01, "source: 12 weeks of stand records",
              ha="center", fontsize=8, color="#404040")
st = fig.suptitle("The stand, week by week")
print("fig.text position:", ft.get_position(), "ha:", ft.get_ha())
print("suptitle text:", st.get_text())
print("fig texts count:", len(fig.texts))
plt.close(fig)

print()
print("== 7. mathtext ==")
fig, ax = plt.subplots()
t1 = ax.set_title(r"fit: $y = 1.14x + 205.7$,  $r^2 = 0.954$")
t2 = ax.text(0.5, 0.5, r"$\bar{x} = 124.5$, $s = 18.2$")
t3 = ax.text(0.2, 0.2, r"$\sum_{i=1}^{n} w_i x_i$")
fig.canvas.draw()
print("t1:", t1.get_text())
print("t2:", t2.get_text())
print("t3:", t3.get_text())
plt.close(fig)

print()
print("== 8. text bbox readback ==")
fig, ax = plt.subplots()
t = ax.text(0.5, 0.5, "callout", ha="center", va="center",
            bbox=dict(boxstyle="round,pad=0.4", fc="#fef3c7",
                      ec="#b45309"))
fig.canvas.draw()
bb = t.get_bbox_patch()
print("bbox patch:", type(bb).__name__)
print("boxstyle:", bb.get_boxstyle())
print("fc:", bb.get_facecolor()[:3], "ec:", bb.get_edgecolor()[:3])
plt.close(fig)

print()
print("== 9. annotate clipping and arrowless ==")
fig, ax = plt.subplots()
an = ax.annotate("note", xy=(0.5, 0.5), xycoords="axes fraction")
print("arrowless annotate is text:", an.arrow_patch)
plt.close(fig)

print()
print("== 10. the spine dataset for Part G ==")
weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 205, 232, 218,
                   207, 213, 226, 238])
print("weeks:", weeks.tolist())
print("durian:", durian.tolist())
jump = durian[6] - durian[5]
print("week7 - week6:", int(jump))
pct = 100 * (durian[6] - durian[5]) / durian[5]
print("pct change week6->7:", round(float(pct), 1))
mean_before = durian[:6].mean(); mean_after = durian[6:].mean()
print("mean before:", round(float(mean_before), 2),
      "after:", round(float(mean_after), 2))
