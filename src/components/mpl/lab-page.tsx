"use client";

/**
 * MplLabView — the Matplotlib Lab (#/matplotlib/lab).
 *
 * A real plotting workbench: curated experiments (each a genuine, tested
 * matplotlib program), an editable code editor, and execution on the real
 * in-browser engine (Pyodide + vendored matplotlib 3.8.4). Figures the code
 * creates are rendered live and downloadable as PNG. Nothing here is
 * decorative — every Run executes real Python with real resource limits.
 */
import { useState } from "react";
import { ArrowRight, Beaker, Download, Info, MonitorPlay, Wand2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { PythonPlayground } from "@/components/playground/PythonPlayground";
import { MPL_PLAYGROUND_PROPS } from "./blocks";

interface LabPreset {
  id: string;
  title: string;
  blurb: string;
  tryThis: string;
  code: string;
}

export const PRESETS: LabPreset[] = [
  {
    id: "first-line",
    title: "First line chart",
    blurb: "The canonical start: one figure, one axes, one line — labeled, titled and gridded.",
    tryThis: "Change the marker to 's', the color to 'crimson', and add a second ax.plot line for mango.",
    code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]

fig, ax = plt.subplots(figsize=(6, 4))
ax.plot(weeks, durian, marker="o", color="teal", label="durian")
ax.set_title("Durian Delight — weekly orders")
ax.set_xlabel("Week")
ax.set_ylabel("Orders")
ax.grid(True, alpha=0.3)
ax.legend()
print("xlim:", ax.get_xlim())
print("figure size (inches):", fig.get_size_inches())`,
  },
  {
    id: "linestyles",
    title: "Line styles and markers",
    blurb: "Every visual channel of a line: style, width, marker, size, color, transparency.",
    tryThis: "Set alpha=0.4 on all lines to see transparency calm the chart down; try linewidth=4.",
    code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(0, 10, 40)
fig, ax = plt.subplots(figsize=(7, 4.5))
ax.plot(x, np.sin(x), linestyle="-",  marker="o", color="#0f766e", label="solid")
ax.plot(x, np.sin(x) + 0.6, linestyle="--", marker="s", color="#b45309", label="dashed")
ax.plot(x, np.sin(x) + 1.2, linestyle="-.", marker="^", color="#4338ca", label="dash-dot")
ax.plot(x, np.sin(x) + 1.8, linestyle=":",  marker="D", color="#9d174d", label="dotted")
ax.set_title("Four lines, four personalities")
ax.legend(ncol=2)
print("lines drawn:", len(ax.lines))`,
  },
  {
    id: "scatter-channels",
    title: "Scatter: size and color channels",
    blurb: "A scatter can carry THREE variables: x, y, and one more through size or color.",
    tryThis: "Swap the colormap to 'plasma' or 'cividis'; set s=prices*8 to exaggerate the size channel.",
    code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

# 12 products: price, weekly sales, margin
prices  = [3.0, 4.5, 6.0, 7.5, 9.0, 3.5, 5.0, 6.5, 8.0, 4.0, 5.5, 7.0]
sales   = [510, 480, 300, 210, 150, 460, 350, 280, 190, 420, 320, 240]
margin  = [12, 18, 27, 34, 41, 15, 22, 29, 37, 17, 24, 31]

fig, ax = plt.subplots(figsize=(6.5, 4.5))
sc = ax.scatter(prices, sales, c=margin, cmap="viridis",
                s=[m * 6 for m in margin], alpha=0.85, edgecolor="black", linewidth=0.5)
ax.set_xlabel("Price ($)")
ax.set_ylabel("Weekly sales")
ax.set_title("Products: price vs sales (color+size = margin %)")
fig.colorbar(sc, ax=ax, label="Margin %")
print("points drawn:", len(sc.get_offsets()))`,
  },
  {
    id: "bars",
    title: "Bar charts: grouped and stacked",
    blurb: "Two ways to compare categories side by side — and when each one lies.",
    tryThis: "Change bottom= to x-offsets to turn stacking into grouping; reorder the cities.",
    code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
durian = [180, 140, 95, 75]
mango  = [120, 160, 80, 60]

x = np.arange(len(cities))
w = 0.38

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(9, 4))
ax1.bar(x - w / 2, durian, w, label="durian", color="#0f766e")
ax1.bar(x + w / 2, mango,  w, label="mango",  color="#d97706")
ax1.set_xticks(x, cities)
ax1.set_title("Grouped: compare within a fruit")
ax1.legend()

ax2.bar(cities, durian, label="durian", color="#0f766e")
ax2.bar(cities, mango, bottom=durian, label="mango", color="#d97706")
ax2.set_title("Stacked: compare totals")
ax2.legend()
print("left bars:", len(ax1.patches), "| right bars:", len(ax2.patches))`,
  },
  {
    id: "hist-bins",
    title: "Histograms: bins change the story",
    blurb: "The same 200 delivery times, three bin counts — watch the shape of the story change.",
    tryThis: "Add density=True to all three; try bins=40 on the third panel.",
    code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(42)
minutes = rng.normal(28, 7, 200)

fig, axs = plt.subplots(1, 3, figsize=(10, 3.5), sharey=True)
for ax, bins in zip(axs, [5, 15, 50]):
    ax.hist(minutes, bins=bins, color="#0f766e", edgecolor="white")
    ax.set_title(f"bins={bins}")
print("counts with bins=15:", np.histogram(minutes, bins=15)[0].tolist()[:5], "...")`,
  },
  {
    id: "subplots",
    title: "Subplot grids",
    blurb: "One figure, four panels, shared axes — the 2x2 workhorse of exploratory analysis.",
    tryThis: "Flip sharex/sharey to False; add fig.suptitle('The whole story').",
    code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(0, 10, 100)
fig, axs = plt.subplots(2, 2, figsize=(8, 6), sharex=True)
axs[0, 0].plot(x, np.sin(x), color="#0f766e"); axs[0, 0].set_title("sin")
axs[0, 1].plot(x, np.cos(x), color="#b45309"); axs[0, 1].set_title("cos")
axs[1, 0].plot(x, np.exp(-x / 3), color="#4338ca"); axs[1, 0].set_title("decay")
axs[1, 1].plot(x, x**0.5, color="#9d174d"); axs[1, 1].set_title("sqrt")
fig.suptitle("Four curves, one figure")
print("axes in the grid:", len(axs.flat))`,
  },
  {
    id: "colormaps",
    title: "Colormaps side by side",
    blurb: "The same data painted by three maps — perceptual ordering vs decorative rainbows.",
    tryThis: "Swap in 'jet' and 'Greys'; which maps make the peak position hardest to read?",
    code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

# a smooth 2-D field: distance from the center, rippled
y, x = np.mgrid[-3:3:200j, -3:3:200j]
r = np.sqrt(x**2 + y**2)
field = np.sin(2 * r) / (r + 0.4)

fig, axs = plt.subplots(1, 3, figsize=(11, 3.6))
for ax, cmap in zip(axs, ["viridis", "coolwarm", "hsv"]):
    im = ax.imshow(field, cmap=cmap, extent=[-3, 3, -3, 3])
    ax.set_title(cmap)
    fig.colorbar(im, ax=ax, shrink=0.85)
print("field shape:", field.shape, "| peak:", round(float(field.max()), 3))`,
  },
  {
    id: "norms-colorbars",
    title: "Normalization and colorbars",
    blurb: "One anomaly grid, three rulers: linear, centered on zero, and binned into classes.",
    tryThis: "Change vcenter to 0.5 (a bogus reference) and watch the neutral center drift; edit the bounds to add a class; swap RdBu_r for coolwarm.",
    code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import matplotlib.colors as mcolors
import numpy as np

# anomalies around zero, one dead sensor masked
anom = np.array([
    [-2.4, -1.8, -1.1, -0.6, -0.2,  0.3,  0.9],
    [-1.7, -1.2, -0.8, -0.1,  0.4,  0.8,  1.3],
    [-0.9, -0.5, -0.2,  0.1,  0.7,  1.2,  1.7],
    [-0.4,  0.0,  0.3,  0.6,  1.0,  1.5,  2.0],
    [ 0.2,  0.5,  0.8,  1.1,  1.4,  1.8,  2.1],
])
grid = np.ma.masked_array(anom, mask=np.zeros_like(anom, dtype=bool))
grid[1, 5] = np.ma.masked

bounds = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5]
classes = mcolors.BoundaryNorm(bounds, ncolors=7, extend="both")
class_cmap = mcolors.ListedColormap(
    ["#8c510a", "#d8b365", "#f5f5f4", "#9ecfd8", "#31709d",
     "#5aa8a5", "#3f7f3f"])
class_cmap = class_cmap.copy()
class_cmap.set_bad(color="#9a8f98", alpha=1.0)

fig, axs = plt.subplots(1, 3, figsize=(13, 4))
im0 = axs[0].pcolormesh(grid, cmap="jet",
                        norm=mcolors.Normalize())
axs[0].set_title("jet: the trap")
fig.colorbar(im0, ax=axs[0], label="anomaly (deg C)")
im1 = axs[1].pcolormesh(grid, cmap="RdBu_r",
                        norm=mcolors.TwoSlopeNorm(vcenter=0))
axs[1].set_title("centered on zero")
fig.colorbar(im1, ax=axs[1], label="anomaly (deg C)")
im2 = axs[2].pcolormesh(grid, cmap=class_cmap, norm=classes)
axs[2].set_title("five classes + dead sensor")
fig.colorbar(im2, ax=axs[2], extend="both", label="class")
print("masked cells:", int(np.ma.count_masked(grid)))`,
  },
  {
    id: "annotations",
    title: "Annotations and reference lines",
    blurb: "Point at the spike, mark the target — turn a chart into an argument.",
    tryThis: "Move the arrow: change xy= and xytext=; add a second annotate for the dip in week 3.",
    code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6, 7, 8]
orders = [120, 145, 139, 180, 205, 232, 214, 260]

fig, ax = plt.subplots(figsize=(6.5, 4.2))
ax.plot(weeks, orders, marker="o", color="#0f766e")
ax.axhline(200, color="#b91c1c", linestyle="--", linewidth=1, alpha=0.7)
ax.annotate("target: 200", xy=(1.2, 203), color="#b91c1c", fontsize=9)
ax.annotate("festival week", xy=(6, 214), xytext=(4.1, 240),
            arrowprops=dict(arrowstyle="->", color="#333333"),
            fontsize=9)
ax.set_title("Weekly orders with context")
ax.set_xlabel("Week"); ax.set_ylabel("Orders")
print("spike week:", weeks[orders.index(max(orders))], "| max orders:", max(orders))`,
  },
  {
    id: "figsize",
    title: "Figure size and DPI",
    blurb: "Same chart, three canvases — design backwards from where the figure will live.",
    tryThis: "Try figsize=(3, 6) (a tall narrow poster) — notice how the curve flattens.",
    code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(0, 10, 100)
sizes = [(4, 2.5), (6, 4), (9, 3)]
fig, axs = plt.subplots(1, 3, figsize=(10, 3.2))
for ax, (w, h) in zip(axs, sizes):
    ax.plot(x, np.sin(x), color="#0f766e")
    ax.set_title(f"figsize=({w}, {h})")
    ax.grid(alpha=0.3)
print("outer figure inches:", fig.get_size_inches())
print("inner titles:", [ax.get_title() for ax in axs])`,
  },
  {
    id: "scales",
    title: "Axis scales: linear vs log",
    blurb: "Orders of magnitude demand log axes — and log axes silently drop nonpositive data.",
    tryThis: "Add a zero value to y and watch it vanish from the log panel; try 'symlog'.",
    code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

days = np.arange(1, 11)
cases = np.array([2, 5, 12, 30, 75, 180, 450, 1100, 2700, 6500])

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(9, 4))
ax1.plot(days, cases, marker="o", color="#0f766e")
ax1.set_title("linear: early days look empty")
ax2.plot(days, cases, marker="o", color="#b45309")
ax2.set_yscale("log")
ax2.set_title("log: growth rate becomes visible")
for ax in (ax1, ax2):
    ax.set_xlabel("Day"); ax.set_ylabel("Cases"); ax.grid(alpha=0.3)
print("y span:", cases.min(), "to", cases.max(), "=", round(cases.max() / cases.min(), 0), "x growth")`,
  },
  {
    id: "errorbars",
    title: "Error bars",
    blurb: "Averages without uncertainty are half a story — show the spread.",
    tryThis: "Change yerr to asymmetric error ([[lows], [highs]]); add capsize=6.",
    code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"]
mean = np.array([21, 22, 24, 26, 27, 27])
spread = np.array([1.2, 1.1, 1.6, 1.4, 0.9, 1.0])

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.errorbar(months, mean, yerr=spread, marker="o", color="#0f766e",
            ecolor="#b45309", capsize=4, linewidth=1.5)
ax.set_title("Monthly temperature, honestly")
ax.set_ylabel("Degrees C")
ax.grid(alpha=0.3)
print("May mean +/- spread:", float(mean[4]), "+/-", float(spread[4]))`,
  },
  {
    id: "timeseries",
    title: "Time series",
    blurb: "Plot real dates and tame the tick labels — rotation, formatters and range selection.",
    tryThis: "Change the slice to ['2024-03':]; rotate the labels 0 degrees.",
    code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
import datetime as dt

start = dt.date(2024, 1, 1)
dates = [start + dt.timedelta(days=d) for d in range(120)]
rng = np.random.default_rng(7)
sales = 100 + np.cumsum(rng.normal(0.5, 3, 120))

fig, ax = plt.subplots(figsize=(8, 4))
ax.plot(dates, sales, color="#0f766e", linewidth=1.6)
ax.set_title("Daily sales, one season")
ax.tick_params(axis="x", rotation=30)
ax.grid(alpha=0.3)
print("first date:", dates[0], "| last date:", dates[-1])`,
  },
  {
    id: "export",
    title: "Export: savefig to bytes",
    blurb: "The export path the browser lab actually uses: save the figure to an in-memory PNG.",
    tryThis: "Change dpi to 300 and watch the byte size grow; try format='svg'.",
    code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import io

fig, ax = plt.subplots(figsize=(5, 3.5), dpi=100)
ax.bar(["A", "B", "C"], [3, 7, 5], color="#0f766e")
ax.set_title("Saved to memory")

png = io.BytesIO()
fig.savefig(png, format="png", bbox_inches="tight")
svg = io.BytesIO()
fig.savefig(svg, format="svg", bbox_inches="tight")
print("png bytes:", png.getbuffer().nbytes)
print("svg bytes:", svg.getbuffer().nbytes)
print("dpi stored:", fig.dpi)`,
  },
  {
    id: "layouts",
    title: "Layouts: grids, mosaics, engines",
    blurb: "Compose a multi-panel page: spanning gridspec cells, a mosaic drawing, shared rulers and the constrained layout engine.",
    tryThis: "Redraw the mosaic so the trend spans BOTH rows of the left column; switch layout='constrained' to layout=None and watch the suptitle collide; set sharey='row' on the subplots call.",
    code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 9)
durian = np.array([120, 145, 139, 180, 205, 232, 210, 248])
mango = np.array([94, 110, 132, 128, 156, 149, 171, 188])

# --- spelling 1: GridSpec with a spanning top row ---
fig = plt.figure(figsize=(9, 5.5), layout="constrained")
gs = fig.add_gridspec(2, 2, width_ratios=[3, 1])
ax_main = fig.add_subplot(gs[0, :])
ax_side = fig.add_subplot(gs[1, :])
ax_main.plot(weeks, durian, marker="o", color="#0f766e")
ax_main.set_title("the season, full width")
ax_side.plot(weeks, mango, marker="s", color="#b45309")
ax_side.set_title("mango below")
fig.suptitle("GridSpec spelling: gs[0, :] spans")
print("main width:", round(ax_main.get_position().width, 3))

# --- spelling 2: the same idea drawn as letters ---
fig2, p = plt.subplot_mosaic("TT\\nBC", figsize=(8, 4.5),
                             layout="constrained")
p["T"].plot(weeks, durian, color="#0f766e")
p["B"].bar(["d", "m"], [1479, 1128],
           color=["#0f766e", "#b45309"])
p["C"].hist(np.array([32, 45, 38, 51, 27, 60, 42, 48]),
            bins=5, color="#4338ca")
p["T"].set_title("the mosaic spelling")
fig2.suptitle("T spans; B and C share the bottom row")
print("mosaic keys:", list(p.keys()))
print("engine:", type(fig2.get_layout_engine()).__name__)`,
  },
  {
    id: "statistics",
    title: "Statistics: distributions, boxes, violins, CIs",
    blurb: "The Part F toolkit on one page: density histograms with shared bins, box plots with mean markers, a violin, and means with 95% confidence intervals — every number computed from the data.",
    tryThis: "Switch the histogram to counts (drop density=True) and see the overlay stop being comparable; set showmeans=False and try to read the skewness from the boxes alone; change k in the whisker rule by passing whis=2.0 to boxplot.",
    code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from statistics import NormalDist

colombo = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71,
                    56, 44, 59, 67, 51, 48])
kandy = np.array([38, 29, 41, 33, 27, 36, 44, 31, 25,
                  39, 34, 28, 42, 30, 37])

# one binning for both, from the pooled data
edges = np.histogram_bin_edges(
    np.concatenate([colombo, kandy]), bins=8)

fig, axs = plt.subplots(1, 3, figsize=(11, 3.8))
axs[0].hist(colombo, bins=edges, density=True,
            histtype="step", linewidth=2.5,
            color="#0f766e", label="Colombo (n=15)")
axs[0].hist(kandy, bins=edges, density=True,
            histtype="step", linewidth=2.5,
            color="#b45309", label="Kandy (n=15)")
axs[0].legend(fontsize=8)
axs[0].set_title("density, shared bins")

bp = axs[1].boxplot([colombo, kandy], showmeans=True,
                    labels=["Colombo", "Kandy"])
axs[1].set_title("five numbers + means")
q1c, medc, q3c = np.percentile(colombo, [25, 50, 75])
print("colombo Q1/med/Q3:", q1c, medc, q3c)
print("drawn medians:",
      [ln.get_ydata()[0] for ln in bp["medians"]])

axs[2].violinplot([colombo, kandy], showmedians=True)
axs[2].set_xticks([1, 2], ["Colombo", "Kandy"])
axs[2].set_title("the shapes behind the boxes")

z = NormalDist().inv_cdf(0.975)
for name, d, x in [("Colombo", colombo, 1),
                   ("Kandy", kandy, 2)]:
    m, s, n = d.mean(), d.std(ddof=1), d.size
    sem = s / n ** 0.5
    print(name, "mean", round(m, 2),
          "95% CI", round(m - z * sem, 2), "to",
          round(m + z * sem, 2))
fig.suptitle("Two cities, the Part F toolkit")`,
  },
  {
    id: "annotations-design",
    title: "Annotations: arrows, regions, data labels",
    blurb: "The Part G toolkit on one page: a boxed callout with a curved arrow, a shaded post-launch window, a dotted event line keyed by proxy handles, and bar_label on every bar — every number computed from the data.",
    tryThis: "Change arrowstyle to \"fancy\" and the connection rad to -0.3; move the callout by editing the offset points (45, 18); widen the shaded window; switch the bar labels to label_type=\"center\" with color=\"white\".",
    code: `import matplotlib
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
print("bar labels on the right:", len(ax2.texts))`,
  },
  {
    id: "advanced-types",
    title: "Advanced types: contours, heatmap, wind rose",
    blurb: "The Part H toolkit on one page: the estate in filled contour with labeled boundary lines, the demand heatmap with ticks on cell centers, and the compass wind rose — every number read back from the live objects.",
    tryThis: "Add a level to the contour list (try 600) and watch the certificate's curve counts change; move the heatmap's ring labels by changing angle=75; flip the rose to the math convention (zero 'E', direction +1) and check the readback's screen angle moves with it.",
    code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

TERRAIN = np.array([
    [ 632,  637,  636,  635,  643,  642,  651,  660,  640,  633,  634,  627,  620,  607,  612,  616,  598,  605,  593,  599,  595],
    [ 619,  614,  633,  641,  649,  641,  663,  667,  663,  641,  640,  627,  623,  634,  618,  623,  631,  619,  623,  624,  624],
    [ 601,  618,  641,  636,  677,  692,  700,  724,  706,  675,  667,  657,  641,  644,  636,  643,  650,  633,  640,  634,  637],
    [ 594,  610,  635,  676,  717,  734,  763,  779,  744,  729,  701,  687,  666,  650,  647,  649,  665,  650,  651,  655,  648],
    [ 597,  608,  650,  697,  770,  822,  854,  867,  836,  804,  747,  712,  670,  670,  650,  648,  663,  660,  668,  683,  654],
    [ 590,  622,  670,  733,  815,  899,  948,  945,  920,  861,  785,  740,  694,  689,  677,  676,  673,  679,  663,  667,  674],
    [ 575,  628,  664,  766,  852,  957, 1013, 1010,  993,  922,  829,  760,  716,  686,  695,  682,  688,  684,  685,  676,  690],
    [ 585,  626,  677,  760,  867,  964, 1034, 1043, 1003,  917,  837,  786,  720,  694,  697,  707,  686,  698,  694,  681,  694],
    [ 579,  608,  657,  749,  840,  937,  992, 1004,  988,  904,  833,  767,  723,  704,  709,  703,  707,  709,  716,  707,  697],
    [ 566,  581,  645,  713,  787,  872,  928,  942,  916,  852,  809,  740,  731,  720,  725,  737,  735,  711,  701,  714,  689],
    [ 562,  583,  595,  641,  721,  780,  820,  837,  815,  777,  753,  724,  713,  738,  746,  756,  741,  733,  717,  705,  702],
    [ 550,  565,  584,  630,  644,  704,  727,  742,  727,  722,  722,  719,  740,  767,  804,  802,  772,  759,  724,  692,  697],
    [ 565,  555,  555,  575,  616,  635,  656,  669,  676,  685,  694,  719,  755,  820,  851,  873,  830,  797,  756,  713,  715],
    [ 567,  549,  562,  568,  559,  598,  611,  625,  627,  647,  673,  729,  788,  858,  922,  914,  880,  810,  780,  733,  707],
    [ 567,  558,  558,  559,  567,  579,  602,  606,  614,  629,  660,  730,  795,  871,  924,  926,  894,  836,  763,  719,  691],
    [ 570,  552,  562,  558,  576,  570,  589,  607,  604,  620,  657,  704,  764,  847,  910,  899,  863,  797,  751,  697,  674],
    [ 590,  568,  583,  587,  579,  586,  604,  594,  601,  610,  645,  694,  741,  780,  818,  827,  806,  759,  720,  690,  667],
    [ 591,  590,  586,  591,  604,  597,  597,  588,  612,  603,  623,  665,  696,  723,  734,  749,  731,  715,  702,  667,  648],
    [ 594,  602,  600,  592,  603,  595,  615,  618,  622,  615,  631,  638,  653,  670,  675,  676,  686,  665,  656,  653,  625],
    [ 611,  618,  620,  613,  625,  619,  608,  611,  625,  624,  608,  638,  638,  650,  640,  642,  632,  655,  629,  639,  619],
    [ 631,  618,  628,  639,  621,  639,  631,  619,  621,  619,  621,  615,  612,  616,  610,  607,  614,  619,  598,  610,  605],
])
DEMAND = np.array([
    [ 21,  28,  30,  29,  34,  38,  41,  34,  29,  16,  21,  15],
    [ 22,  24,  25,  30,  36,  38,  38,  35,  24,  16,  17,  13],
    [ 16,  23,  26,  27,  31,  40,  42,  34,  25,  22,  19,  14],
    [ 24,  29,  28,  29,  38,  42,  44,  33,  27,  20,  13,  16],
    [ 30,  32,  40,  42,  49,  54,  55,  43,  38,  29,  18,  21],
    [ 31,  39,  39,  45,  53,  57,  60,  51,  42,  30,  28,  24],
    [ 24,  30,  34,  39,  36,  48,  46,  39,  29,  27,  16,  19],
])
counts = np.array([31, 44, 58, 56, 32, 9, 13, 22,
                   24, 56, 38, 40, 26, 21, 16, 14])
compass = ["N", "NNE", "NE", "ENE", "E", "ESE",
           "SE", "SSE", "S", "SSW", "SW", "WSW",
           "W", "WNW", "NW", "NNW"]

fig = plt.figure(figsize=(12, 8.5),
                 layout="constrained")
gs = fig.add_gridspec(2, 2)
ax_t = fig.add_subplot(gs[:, 0])
ax_d = fig.add_subplot(gs[0, 1])
ax_w = fig.add_subplot(gs[1, 1],
                       projection="polar")

levels = [550, 650, 750, 850, 950, 1050]
gx = np.linspace(-1, 1, 21)
gy = np.linspace(-1, 1, 21)
cf = ax_t.contourf(gx, gy, TERRAIN, levels=levels,
                   cmap="terrain", extend="both")
cs = ax_t.contour(gx, gy, TERRAIN, levels=levels,
                  colors="#404040", linewidths=0.6)
cb = fig.colorbar(cf, ax=ax_t, label="elevation (m)")
cb.set_ticks(levels)
ax_t.set_title("the estate in shaded relief")

hours = np.arange(7, 19)
xc = np.arange(6.5, 19.5, 1)
yc = np.arange(-0.5, 7.5, 1)
pc = ax_d.pcolormesh(xc, yc, DEMAND,
                     shading="flat", cmap="viridis")
ax_d.set_xticks(hours)
ax_d.set_yticks(np.arange(7),
                labels=["Mon", "Tue", "Wed", "Thu",
                        "Fri", "Sat", "Sun"])
ax_d.set_title("orders by day and hour")

theta = np.arange(16) * 22.5 * np.pi / 180
ax_w.set_theta_zero_location("N")
ax_w.set_theta_direction(-1)
ax_w.bar(theta, counts,
         width=0.92 * 22.5 * np.pi / 180,
         color="#0f766e", edgecolor="white",
         alpha=0.9)
ax_w.set_thetagrids(np.arange(16) * 22.5,
                    labels=compass, fontsize=7)
ax_w.set_title("500 hours of estate wind")

fig.suptitle("The Part H toolkit on one page")

for k, segs in enumerate(cs.allsegs):
    print(f"{int(cs.levels[k]):4d} m :",
          len(segs), "curve(s)")
coords = pc.get_coordinates()
print("corner grid :", coords.shape)
print("rose total  :", int(counts.sum()))`,
  },
  {
    id: "images",
    title: "Images: the thermal survey atlas",
    blurb: "The Part I toolkit on one page: the orchard's thermal scan placed in the estate's kilometre world with a banded colorbar, the cloud gap masked and counted, and the terrain contours showing through the heat — every display parameter read back.",
    tryThis: "Flip the scan's origin to 'lower' and watch the hotspot move south (the alignment certificate prints False); move vmax to 30 and see the 28+ band swallow the west field; change the alpha to 0.85 and watch the contour skeleton fade.",
    code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.colors import BoundaryNorm

tx = np.linspace(0, 15, 16)
ty = np.linspace(0, 11, 12)
TX, TY = np.meshgrid(tx, ty)
THERMAL = (24.0 + 6.5 * np.exp(-((TX - 4.5) ** 2 + (TY - 3.5) ** 2) / 22.0)
           + 4.0 * np.exp(-((TX - 11.5) ** 2 + (TY - 8.5) ** 2) / 14.0)
           + 0.9 * np.sin(TX / 2.1) + 0.5 * np.cos(TY / 1.7))

CLOUD = np.zeros(THERMAL.shape, dtype=bool)
CLOUD[0:3, 0:4] = True
survey = np.ma.masked_where(CLOUD, THERMAL)

gy = np.linspace(-1, 1, 21)
base = np.add.outer(gy, np.zeros(21))

BOUNDS = [24, 26, 28, 32]
cmap = plt.get_cmap("YlOrRd").resampled(len(BOUNDS) - 1).copy()
cmap.set_bad(color=(0.2, 0.2, 0.2, 0.0))
norm = BoundaryNorm(BOUNDS, cmap.N)

fig, ax = plt.subplots(figsize=(7, 5.5))
cs = ax.contour(base, levels=[650, 750, 850, 950],
                colors="#5a5a5a", linewidths=0.8)
im = ax.imshow(survey, origin="upper", extent=(-1, 1, -1, 1),
               cmap=cmap, norm=norm, alpha=0.55,
               interpolation="nearest")
cb = fig.colorbar(im, ax=ax, spacing="proportional",
                  extend="max", ticks=BOUNDS,
                  label="canopy temperature (deg C)")
ax.clabel(cs, fmt="%d", fontsize=7)
ax.set_xlabel("x (km)")
ax.set_ylabel("y (km)")
ax.set_title("heat over land: dawn survey")

back = im.get_array()
print("extent readback :", im.get_extent())
print("origin          :", im.origin)
print("masked cells    :", int(np.ma.getmaskarray(back).sum()))
print("valid cells     :", np.ma.count(back))
print("ticks (min,max) :", (min(cb.get_ticks()),
                            max(cb.get_ticks())))`,
  },
  {
    id: "pandas-tables",
    title: "Pandas to plots: the table workbench",
    blurb:
      "The Part J pipeline on one page: a long-form ledger folded by groupby, reshaped with unstack, drawn as grouped bars through the ax= handshake — with the index contract, bar geometry and group sizes all read back.",
    tryThis:
      "Add a pineapple row per city (orders 30-70) and watch the bar width drop to 0.5/3 = 0.1667; switch .sum() to .mean() and compare the printed group sizes; set one orders value to np.nan and see the line chart's gap next to the bar chart's zero.",
    code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

raw = pd.DataFrame({
    "city":   ["Colombo", "Kandy", "Galle", "Jaffna",
               "Colombo", "Kandy", "Galle", "Jaffna"],
    "fruit":  ["durian", "durian", "durian", "durian",
               "mango", "mango", "mango", "mango"],
    "orders": [100, 60, 40, 45, 80, 110, 55, 60],
})

wide = raw.groupby(["city", "fruit"])["orders"].sum().unstack()

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11, 4))
wide.plot.bar(ax=ax1, title="grouped bars (one series per fruit)")
ax1.set_ylabel("orders")

daily = pd.Series(
    [180, 195, 240, np.nan, 188, 132, 98],
    index=pd.date_range("2026-03-02", periods=7, freq="D"),
)
daily.plot(ax=ax2, style="o-", title="a missing day, drawn as a gap")
ax2.set_ylabel("orders")

print("index order :", wide.index.tolist())
print("series      :", [c.get_label() for c in ax1.containers])
print("k=2 width   :", round(float(ax1.containers[0][0].get_width()), 4))
print("group sizes :", raw.groupby(["city", "fruit"])["orders"].size().tolist())
print("gap days    :", int(daily.isna().sum()))`,
  },
  {
    id: "rolling-windows",
    title: "Time series: windows and honest gaps",
    blurb:
      "The Part K workbench: the Kalu Ganga pump log with its 15-day outage — observation windows versus elapsed-time windows on the same irregular data, the honest NaN reindex, concise date ticks, and the annotated report.",
    tryThis:
      "Change rolling('7D') to rolling(7) and watch the orange line reach across the gap; widen the reindex grid to April and count the new NaN days; move the annotate text offset to (30, -30) and re-run.",
    code: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import matplotlib.transforms as mtransforms
import pandas as pd

# Synthetic Kalu Ganga pump log: 5 daily readings, a 15-day
# outage, then 2 more. The gap stays honest.
flow = pd.Series(
    [45.2, 44.8, 45.5, 38.1, 37.9],
    index=pd.to_datetime([
        "2026-03-01", "2026-03-02", "2026-03-03",
        "2026-03-20", "2026-03-21"]))

grid = pd.date_range("2026-03-01", "2026-03-31")
regular = flow.reindex(grid)  # outage days become NaN breaks

fig, ax = plt.subplots(figsize=(8, 4))
ax.plot(regular.index, regular.values, "o-", ms=4, lw=1.0,
        color="tab:blue", label="flow (raw, gaps honest)")
ax.plot(regular.index, regular.rolling("7D").mean().values,
        lw=1.8, color="tab:red", label="7-day mean (time window)")

locator = mdates.AutoDateLocator()
ax.xaxis.set_major_locator(locator)
ax.xaxis.set_major_formatter(mdates.ConciseDateFormatter(locator))
ax.axvspan(pd.Timestamp("2026-03-04"), pd.Timestamp("2026-03-19"),
           color="tab:grey", alpha=0.2)
trans = mtransforms.blended_transform_factory(ax.transData, ax.transAxes)
ax.text(pd.Timestamp("2026-03-11"), 0.05, "outage (no readings)",
        transform=trans, ha="center", fontsize=9, color="dimgray")
ax.annotate("service: flow drops",
            xy=(pd.Timestamp("2026-03-20"), 38.1),
            xytext=(-40, 28), textcoords="offset points",
            arrowprops=dict(arrowstyle="->"))
ax.legend(loc="lower left", fontsize=9)

print("obs window at 03-20 :", round(float(flow.rolling(5).mean().iloc[3]), 1))
print("time window at 03-20:", round(float(flow.rolling("5D").mean().iloc[3]), 1))
print("time counts         :", [int(v) for v in flow.rolling("5D").count()])
print("grid missing days   :", int(regular.isna().sum()))`,
  },
  {
    id: "threed-axes",
    title: "3D: the valley at your command",
    blurb:
      "The Part L workbench: the synthetic valley survey as a surface with its floor contour map and eight soil-moisture stations — plus the camera, box-aspect and lens controls that decide what the reader actually sees.",
    tryThis:
      "Change view_init to (90, -90) for a top-down map and to (10, -120) for the exaggerating low view; swap set_box_aspect((8, 8, 1.4)) for the default by deleting the line and watch the hills grow; set_proj_type('ortho') and compare the far markers.",
    code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

# Synthetic survey: two-Gaussian valley, 9x9 grid (10 m units)
x = np.arange(9.0)
y = np.arange(9.0)
X, Y = np.meshgrid(x, y)
Z = (1.2 * np.exp(-((X - 2.5) ** 2 + (Y - 2.5) ** 2) / 4.0)
     + 0.9 * np.exp(-((X - 6.5) ** 2 + (Y - 6.0) ** 2) / 5.0))
east  = [1.0, 3.5, 6.0, 7.5, 1.5, 4.0, 6.5, 7.0]
north = [1.0, 1.5, 1.0, 3.0, 5.5, 6.5, 6.0, 7.5]
elev  = [0.39, 0.73, 0.04, 0.12, 0.10, 0.26, 0.90, 0.55]
moist = [62, 45, 71, 66, 59, 48, 28, 52]

fig = plt.figure(figsize=(8.0, 6.0))
ax = fig.add_subplot(projection="3d")
ax.set_zlim(0, 1.4)
surf = ax.plot_surface(X, Y, Z, cmap="terrain", alpha=0.7)
floor = ax.contour(X, Y, Z, zdir="z", offset=0,
                   levels=[0.25, 0.5, 0.75],
                   colors="dimgray", linewidths=0.9)
sc = ax.scatter(east, north, elev, s=70, c=moist,
                cmap="viridis", depthshade=False)
fig.colorbar(sc, ax=ax, shrink=0.55, pad=0.08,
              label="soil moisture (%)")
ax.set_box_aspect((8, 8, 1.4))     # true proportions
ax.view_init(elev=32, azim=-55)    # deliberate camera
ax.set_xlabel("east (10 m)")
ax.set_ylabel("north (10 m)")
ax.set_zlabel("elevation (10 m)")

print("quads  :", len(surf.get_paths()))
print("levels :", [round(float(v), 2) for v in floor.levels])
print("camera : elev", ax.elev, "azim", ax.azim)`,
  },
  {
    id: "animation-frames",
    title: "Animation: frames you can inspect",
    blurb:
      "The Part M workbench: a real FuncAnimation over a seeded synthetic sensor stream, stepped with the same drawing loop anim.save() uses — no writer, no video. Every frame below was drawn by the update function you can edit.",
    tryThis:
      "Change frames=n to frames=12 and watch the reveal stop halfway; change interval=100 to interval=25 (display pacing only — the data time never changes); make the update show only the last 6 points (k = max(1, frame - 5)); swap the running mean for a rolling 4-point mean.",
    code: `import matplotlib
matplotlib.use("agg")
import base64, io
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.animation import FuncAnimation

# Seeded synthetic sensor stream (deterministic, not real data)
rng = np.random.default_rng(42)
n = 24
t = np.arange(n) * 0.5
signal = 20 + 2 * np.sin(t / 3) + rng.normal(0, 0.4, n)

fig, ax = plt.subplots(figsize=(6.4, 4.0))
line, = ax.plot([], [], "o-", color="teal")
mean_line, = ax.plot([], [], color="crimson", lw=2,
                     label="running mean")
ax.set_xlim(0, t.max())
ax.set_ylim(18.5, 23.5)
ax.set_xlabel("time (s)")
ax.set_title("Synthetic sensor stream (seeded)")
ax.legend(loc="lower right")

def init():
    line.set_data([], [])
    mean_line.set_data([], [])
    return (line, mean_line)

def update(frame):
    k = frame + 1
    line.set_data(t[:k], signal[:k])
    mean_line.set_data(t[:k], np.cumsum(signal[:k]) / k)
    return (line, mean_line)

anim = FuncAnimation(fig, update, init_func=init,
                     frames=n, interval=100)

# Step the frames exactly as Animation.save does internally —
# no writer required, so this runs in the browser too.
# Wake the animation's one-time start hook now: the draw_event it
# waits for fires once and disconnects. Woken early, its re-init
# cannot clear frame 0's artists mid-loop.
fig.canvas.draw()

anim._init_draw()
images, labels = [], []
for data in anim.new_saved_frame_seq():
    anim._draw_next_frame(data, blit=False)
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=80)
    images.append(base64.b64encode(buf.getvalue()).decode())
    labels.append("%d pts, running mean %.2f"
                  % (data + 1, signal[:data + 1].mean()))

plt.close(fig)
__anim_frames__ = {"images": images, "labels": labels,
                   "title": "sensor reveal"}

print("frames captured:", len(images))
print("final running mean: %.2f" % signal.mean())`,
  },
  {
    id: "interactive-dashboard",
    title: "Interactivity: a session you drive",
    blurb:
      "The Part N workbench: a real interactive session — pickable sensor dots, a threshold slider wired to a real matplotlib Slider, and a Next-reading button wired to a real Button. Your clicks and controls run your own callbacks in the Python engine; nothing here is a JavaScript mock.",
    tryThis:
      "Click each of the four sensor dots and watch the line, the rolling mean and the title follow your pick; drag the threshold slider down until readings trip it (the title's alarm count climbs); press Next reading to append five more points with an honest relim; then edit the picker tolerance from 6 to 15 and try clicking farther from the dots.",
    code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.widgets import Slider, Button

# Seeded synthetic ridge network (deterministic, not real data):
# a bounded stream of 40 readings per sensor; 20 shown, 5 more
# arrive with each Next-reading press
rng = np.random.default_rng(42)
levels = np.array([18.0, 21.0, 24.0, 20.0])
names = ["S1", "S2", "S3", "S4"]
n_total, n0 = 40, 20
data = {s: np.round(levels[s] + 0.05 * np.arange(n_total)
                    + rng.normal(0, 1.2, n_total), 2)
        for s in range(4)}
shown, selected, threshold = n0, 0, 30

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
plt.subplots_adjust(bottom=0.30)
sc = ax.scatter([0, 1, 2, 3], levels, s=140, color="teal",
                picker=6, zorder=3)
hl, = ax.plot([], [], "o", ms=20, mfc="none", mec="crimson", mew=2.5)
line, = ax.plot([], [], "o-", ms=3, lw=1.2, color="teal")
thr = ax.axhline(threshold, color="crimson", ls="--", lw=1.5)
roll, = ax.plot([], [], lw=2.2, color="darkorange",
                label="rolling mean (w=5)")
ax.set_xlim(-0.5, 3.5)
ax.set_ylim(14, 34)
ax.set_xticks([0, 1, 2, 3]); ax.set_xticklabels(names)
ax.set_xlabel("sensor (synthetic network)")
ax.set_ylabel("reading")
ax.legend(loc="upper right")

ax_s = fig.add_axes([0.10, 0.16, 0.45, 0.05])
ax_b = fig.add_axes([0.62, 0.155, 0.22, 0.06])
th = Slider(ax_s, "threshold", 15, 30, valinit=30, valstep=1,
            valfmt="%d")
nxt = Button(ax_b, "Next reading")

def rolling(vals, w):
    out = np.empty(len(vals))
    for i in range(len(vals)):
        out[i] = float(np.mean(vals[max(0, i - w + 1):i + 1]))
    return out

def refresh():
    vals = data[selected][:shown]
    line.set_data(np.arange(shown), vals)
    roll.set_data(np.arange(shown), rolling(vals, 5))
    n_alarm = int(np.sum(vals >= threshold))
    ax.set_title("%s: %d readings, %d at/above %d"
                 % (names[selected], shown, n_alarm, threshold))

def on_pick(event):
    global selected
    selected = int(event.ind[0])
    hl.set_data([selected], [levels[selected]])
    refresh()
    print("picked %s (sensor %d)" % (names[selected], selected))

def on_threshold(val):
    global threshold
    threshold = int(round(val))
    thr.set_ydata([threshold, threshold])
    refresh()
    print("threshold -> %d" % threshold)

def on_next(event):
    global shown
    shown = min(shown + 5, n_total)
    refresh()
    ax.relim()
    ax.autoscale_view()
    print("next reading: %d shown" % shown)

fig.canvas.mpl_connect("pick_event", on_pick)
th.on_changed(on_threshold)
nxt.on_clicked(on_next)
refresh()             # the initial dashboard state, rendered once
fig.canvas.draw()

print("session live: click a sensor dot, move the threshold,")
print("or press Next reading — every reaction below is your")
print("own Python callback running in the browser engine.")
__dv_interact__ = {"sliders": [th], "buttons": [nxt]}`,
  },
  {
    id: "publication-pack",
    title: "Publication: size, export, inspect",
    blurb:
      "The Part O workflow in one program: draw once, size for a destination, export PNG and SVG to memory at deliberate dpi, then inspect the REAL bytes — pixel dimensions parsed from the PNG header, the SVG canvas in points, text elements counted. Every printed number comes from the exported files, not from the calls that made them.",
    tryThis:
      "Change the journal figsize to (8.0, 6.0) and watch the PNG header report 2400 x 1800 at dpi=300 while the SVG canvas moves to 576 x 432 pt; switch svg.fonttype to 'none' and watch the text-element count jump from 0; set rasterized=True on the scatter and watch an <image> appear inside the SVG.",
    code: `import io
import matplotlib
import matplotlib.pyplot as plt
import numpy as np

# the spine dataset (Part O's own continuity)
weeks = [1, 2, 3, 4, 5, 6, 7, 8]
pineapple = [150, 168, 190, 240, 310, 402, 455, 510]

HOUSE = {
    "axes.titleweight": "bold",
    "axes.spines.top": False,
    "axes.spines.right": False,
    "axes.grid": True,
    "grid.alpha": 0.35,
}

with matplotlib.rc_context(HOUSE):
    fig, ax = plt.subplots(figsize=(3.5, 2.6), dpi=100)
    ax.plot(weeks, pineapple, color="#b45309", lw=1.8,
            marker="o", ms=3.5)
    ax.set_title("Pineapple weekly orders", fontsize=9.5)
    ax.set_xlabel("Week", fontsize=8.5)
    ax.set_ylabel("Orders", fontsize=8.5)
    ax.tick_params(labelsize=8)

png = io.BytesIO()
fig.savefig(png, format="png", dpi=300)
d = png.getvalue()
w = int.from_bytes(d[16:20], "big")
h = int.from_bytes(d[20:24], "big")
print("PNG header:", w, "x", h, "px | target 1050 x 780:",
      w == 1050 and h == 780)
print("PNG signature:", d[:8] == b"\\x89PNG\\r\\n\\x1a\\n",
      "| color type:", d[25], "(RGBA)")

svg_buf = io.BytesIO()
fig.savefig(svg_buf, format="svg")
svg = svg_buf.getvalue().decode()
start = svg.index("<svg ")
tag = svg[start:svg.index(">", start) + 1]
i = tag.index('width="') + 7
print("SVG canvas:", tag[i:tag.index('"', i)],
      "| text elements:", svg.count("<text"),
      "| images:", svg.count("<image"))
print("bytes: png", len(d), "| svg", len(svg))`,
  },
];

export function MplLabView() {
  const [active, setActive] = useState(PRESETS[0].id);
  const preset = PRESETS.find((p) => p.id === active) ?? PRESETS[0];

  return (
    <div className="space-y-8">
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-800 dark:bg-teal-950 dark:text-teal-300">
            <Beaker className="h-3.5 w-3.5" />
            The Matplotlib Lab
          </span>
          <span className="rounded-full bg-muted px-3 py-1 font-mono text-xs text-muted-foreground">
            real engine · matplotlib 3.8.4 in your browser
          </span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Draw. Change one thing. Draw again.
        </h1>
        <p className="max-w-3xl text-[15px] leading-7 text-foreground/85">
          A workbench of {PRESETS.length} experiments covering the course&apos;s core moves — line styles, scatter
          channels, bars, histograms, subplot grids, colormaps, annotations, sizing, scales, error bars, time series
          and export. Every experiment is a real matplotlib program: edit anything, press Run, and your figure
          renders on the genuine Python engine (Pyodide) with the same matplotlib build the lessons verify against.
          Download any figure as PNG.
        </p>
      </header>

      {/* preset picker */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PRESETS.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setActive(p.id)}
            aria-pressed={active === p.id}
            className={cn(
              "rounded-xl border p-4 text-left transition-colors",
              active === p.id
                ? "border-teal-500 bg-teal-50 dark:border-teal-700 dark:bg-teal-950/40"
                : "border-border bg-card hover:border-teal-300 hover:bg-muted/30",
            )}
          >
            <p className="flex items-center gap-2 text-[15px] font-semibold text-foreground">
              <span
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded-md text-[11px] font-bold",
                  active === p.id ? "bg-teal-600 text-white" : "bg-muted text-muted-foreground",
                )}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              {p.title}
            </p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{p.blurb}</p>
          </button>
        ))}
      </div>

      {/* the workbench */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
            <MonitorPlay className="h-5 w-5 text-teal-700 dark:text-teal-400" />
            {preset.title}
          </h2>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Download className="h-3.5 w-3.5" />
            every rendered figure downloads as PNG
          </p>
        </div>

        {/* remounting the playground per preset loads that preset's code */}
        <PythonPlayground
          key={preset.id}
          initialCode={preset.code}
          editorHeight="h-80"
          {...MPL_PLAYGROUND_PROPS}
        />

        <div className="flex items-start gap-3 rounded-xl border border-violet-200 bg-violet-50/60 px-4 py-3.5 dark:border-violet-900/60 dark:bg-violet-950/30">
          <Wand2 className="mt-0.5 h-5 w-5 shrink-0 text-violet-600 dark:text-violet-400" />
          <div>
            <p className="text-sm font-semibold text-foreground">Change one thing, then Run</p>
            <p className="mt-0.5 text-sm leading-relaxed text-foreground/85">{preset.tryThis}</p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border bg-muted/30 px-4 py-3.5">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" />
          <p className="text-sm leading-relaxed text-muted-foreground">
            The lab runs headless (the <code className="rounded bg-muted px-1 font-mono text-xs">agg</code> backend)
            — the same way the course verifies every example. <code className="rounded bg-muted px-1 font-mono text-xs">plt.show()</code>{" "}
            opens windows on your own computer, never here: figures appear after your program finishes, exactly as{" "}
            <code className="rounded bg-muted px-1 font-mono text-xs">savefig</code> would write them. Runs are
            time-limited and sandboxed.
          </p>
        </div>
      </section>
    </div>
  );
}
