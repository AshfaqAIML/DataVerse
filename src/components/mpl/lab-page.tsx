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
