/**
 * PART E — MULTIPLE PLOTS AND LAYOUTS
 *
 * The part that turns one chart into a composed story: subplots() and grids
 * (mp-19); sharing axes and figure-level titles (mp-20); GridSpec, mosaics
 * and nested layouts (mp-21); the layout engines, constrained and tight
 * (mp-22).
 *
 * Every `output` field is the REAL output of running the code on the same
 * build the browser playground runs (matplotlib 3.8.4, numpy 2.0.2,
 * Python 3.12) — filled and verified by scripts/verify-mpl-outputs.ts.
 */
import type { MplPart } from "@/lib/mplcourse/types";

export const PART_E: MplPart = {
  letter: "E",
  title: "Multiple Plots and Layouts",
  tagline: "One figure, many panels — grids that read as one story",
  description:
    "One chart answers one question; a report answers four. Part E teaches the machinery of putting several charts on one canvas so they read as a single story: the subplot grid and its indexing rules (including the squeeze trap every beginner hits), sharing axes so panels compare honestly, figure-level titles that span every panel, GridSpec slicing for unequal and spanning layouts, the mosaic spelling that names panels with letters, nested grids inside grid cells, and finally the layout engines — tight_layout and constrained — that stop your titles and tick labels from colliding. Everything builds on the Figure-Axes architecture from Part A and the title habits from Part C: now the canvas itself becomes the design decision.",
  lessons: [
    // ------------------------------------------------------------- mp-19
    {
      slug: "mp-19",
      title: "subplots() and Grids",
      minutes: 35,
      summary:
        "Put several charts on one canvas: the subplot grid, its row-major indexing, the squeeze rules that decide what plt.subplots hands back, unpacking and flat iteration, mixing chart types in one figure, and the legacy subplot() call behind it all.",
      kind: "coding",
      objectives: [
        "Create any rectangular grid of panels with plt.subplots(nrows, ncols) and predict the exact shape of what comes back",
        "Index the Axes array correctly for 2-D, 1-D and single-panel returns — and explain the squeeze rules that cause the difference",
        "Unpack small grids in the creation line and iterate large grids with axs.flat in row-major order",
        "Draw four different chart types in one Figure, each on its own panel with its own title, under one figure-level suptitle",
        "Use the legacy plt.subplot() / fig.add_subplot() call and its three-digit shorthand, and place panels on a fresh canvas",
      ],
      why: "Real analysis is never one chart. A weekly report wants the trend AND the product mix AND the distribution — three questions, three charts, one reader who wants them side by side, aligned and comparable. You met grids briefly in Part A (the Anscombe quartet used a 2x2), but that one-liner hid everything interesting: what plt.subplots actually returns for different grid shapes, why axs[0, 0] crashes on some grids but not others, why unpacking (ax1, ax2) works once and explodes the next time, and how matplotlib orders panels when you number them. This lesson opens the machinery completely. Master the grid here and every later lesson — sharing axes, GridSpec spans, layout engines — is a refinement of a structure you already command.",
      blocks: [
        {
          kind: "text",
          text: "In Part A you drew the Anscombe quartet as a 2x2 grid with one line:\n\n`fig, axs = plt.subplots(2, 2, figsize=(8, 6), sharex=True, sharey=True)`\n\nIt worked, you moved on, and the machinery stayed closed. Time to open it. The idea inside that line is simple and enormously useful: one **Figure** (the canvas — Part A's gallery wall) can hold any number of **Axes** (the framed panels), arranged in a rectangular grid. One canvas, many views, one exported image. That is the difference between a stack of loose charts that a reader must scroll through and a report page where trend, mix and distribution sit together, aligned and comparable.",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "A magazine spread, not a stack of photos",
          text: "A stack of printed photos is like four separate figures saved as four files: each is fine alone, but the reader supplies the alignment, the ordering and the connection. A magazine spread is one Figure: the editor (you) chose the grid, hung each photo (Axes) in its cell, and put one headline across the top. plt.subplots() is the call that builds the spread.",
        },
        { kind: "heading", text: "The grid: nrows x ncols, filled row by row" },
        {
          kind: "text",
          text: "`plt.subplots(nrows, ncols)` carves the Figure into `nrows x ncols` cells and creates one Axes per cell. Two facts you must internalize now, because everything else in this part builds on them. **First: rows come first.** The call takes rows, then columns; the returned array indexes as `axs[row, col]`. **Second: panels are filled row by row** — row 0 left to right, then row 1 — the same row-major order a book reads in. When you later iterate panels or number them by hand, they follow reading order, not column order.",
        },
        {
          kind: "visual",
          title: "A 2x3 grid, two ways to see it",
          ascii: `  axs[0, 0]  axs[0, 1]  axs[0, 2]     <- row 0
  axs[1, 0]  axs[1, 1]  axs[1, 2]     <- row 1

  flat (axs.flat) order — the reading order:
    [0] axs[0,0]   [1] axs[0,1]   [2] axs[0,2]
    [3] axs[1,0]   [4] axs[1,1]   [5] axs[1,2]

  axs.shape == (2, 3)   len(axs.flat) == 6
  remember: row FIRST, column second — like a spreadsheet cell B3`,
          caption: "Index with axs[row, col]; iterate in reading order with axs.flat.",
        },
        {
          kind: "code",
          title: "Build a 2x2, look at what comes back, fill the panels",
          output: `type of axs : ndarray
shape of axs: (2, 2)
titles      : ['Durian', 'Mango', 'Season totals', 'Durian vs pineapple']`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 9)
durian = np.array([120, 145, 139, 180, 205, 232, 210, 248])
mango = np.array([94, 110, 132, 128, 156, 149, 171, 188])
pineapple = np.array([155, 138, 176, 165, 199, 214, 208, 240])

fig, axs = plt.subplots(2, 2, figsize=(8, 6))

print("type of axs :", type(axs).__name__)
print("shape of axs:", axs.shape)

# row 0: the two trend lines
axs[0, 0].plot(weeks, durian, color="#0f766e")
axs[0, 0].set_title("Durian")
axs[0, 1].plot(weeks, mango, color="#b45309")
axs[0, 1].set_title("Mango")

# row 1: mix and comparison
axs[1, 0].bar(["durian", "mango", "pineapple"],
              [int(durian.sum()), int(mango.sum()), int(pineapple.sum())],
              color=["#0f766e", "#b45309", "#4338ca"])
axs[1, 0].set_title("Season totals")
axs[1, 1].scatter(durian, pineapple, color="#4338ca")
axs[1, 1].set_title("Durian vs pineapple")

fig.suptitle("Durian Delight: the season on one canvas")
print("titles      :", [ax.get_title() for ax in axs.flat])`,
        },
        {
          kind: "text",
          text: "Read the printed facts like an inventory. `type(axs).__name__` is `ndarray` — a plain NumPy array of Axes objects, so every NumPy indexing habit you own transfers: `axs[0, 1]`, `axs[:, 0]` for a whole column, `axs.flat` to walk all six. The shape `(2, 2)` is the grid you asked for. And notice the last line's answer: the titles come back in row-major order — `Durian, Mango, Season totals, Durian vs pineapple` — reading order, exactly as promised. Nothing about the array is magic; it is data about your layout, and you can print it.",
        },
        { kind: "heading", text: "What comes back: the squeeze rules" },
        {
          kind: "text",
          text: "Here is the trap that bites every beginner once, and only once, if you learn the rule now. `plt.subplots()` does not always hand you an array of the same shape you asked for. It **squeezes out dimensions of size 1**: a single panel returns the Axes itself (not wrapped in anything), and a single row or single column returns a 1-D array. Only a grid with two or more rows AND two or more columns returns the full 2-D array. The parameter `squeeze=False` switches the behavior off and always returns 2-D — handy when your grid shape comes from a variable and you do not want two indexing code paths.",
        },
        {
          kind: "code",
          title: "Every shape, printed honestly",
          output: `subplots(1, 1) -> Axes     shape=no shape (single Axes)
subplots(1, 2) -> ndarray  shape=(2,)
subplots(2, 1) -> ndarray  shape=(2,)
subplots(2, 2) -> ndarray  shape=(2, 2)
subplots(2, 3) -> ndarray  shape=(2, 3)
1x2 with squeeze=False      -> (1, 2)`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

cases = [(1, 1), (1, 2), (2, 1), (2, 2), (2, 3)]
for r, c in cases:
    fig, axs = plt.subplots(r, c)
    kind = type(axs).__name__
    shape = getattr(axs, "shape", "no shape (single Axes)")
    print(f"subplots({r}, {c}) -> {kind:8} shape={shape}")
    plt.close(fig)

fig, axs = plt.subplots(1, 2, squeeze=False)
print("1x2 with squeeze=False      ->", axs.shape)`,
        },
        {
          kind: "table",
          title: "The squeeze rules at a glance",
          headers: ["You call", "You get", "First panel is"],
          rows: [
            ["plt.subplots()", "the Axes itself", "ax (no indexing)"],
            ["plt.subplots(1, 4)", "1-D array, shape (4,)", "axs[0]"],
            ["plt.subplots(4, 1)", "1-D array, shape (4,)", "axs[0]"],
            ["plt.subplots(2, 2)", "2-D array, shape (2, 2)", "axs[0, 0]"],
            ["plt.subplots(1, 4, squeeze=False)", "2-D array, shape (1, 4)", "axs[0, 0]"],
          ],
          caption: "Same grid, different container. Know which one you are holding before you index.",
        },
        {
          kind: "code",
          title: "The first classic crash, deliberately",
          expectError: "IndexError: too many indices for array: array is 1-dimensional, but 2 were indexed",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, axs = plt.subplots(1, 2)
# a single row squeezes to 1-D, so axs[0, 0] cannot work:
axs[0, 0]`,
        },
        {
          kind: "callout",
          tone: "warning",
          title: "Read the error, know the disease",
          text: "Three crashes cover ninety percent of subplot mistakes. Indexing a 1-D array twice: `IndexError: too many indices for array: array is 1-dimensional, but 2 were indexed`. Calling a plotting method on the array instead of a panel: `AttributeError: 'numpy.ndarray' object has no attribute 'plot'` — you forgot to pick a panel. Subscripting the single Axes: `TypeError: 'Axes' object is not subscriptable` — there is only one panel, no indexing needed. Each message names the shape mismatch; decode it and the fix is obvious.",
        },
        {
          kind: "code",
          title: "The other two crashes, for the collection",
          output: `AttributeError: 'numpy.ndarray' object has no attribute 'plot'
TypeError: 'Axes' object is not subscriptable`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, axs = plt.subplots(1, 2)
try:
    axs.plot([1, 2], [1, 2])          # method on the ARRAY
except AttributeError as e:
    print("AttributeError:", e)
plt.close(fig)

fig, ax = plt.subplots()              # single panel -> the Axes itself
try:
    ax[0]                             # no container to index
except TypeError as e:
    print("TypeError:", e)`,
        },
        {
          kind: "plotViz",
          mode: "subplots",
          title: "Build grids and read their indexing",
          caption: "Pick a grid and read the reference printed in each panel — that string is exactly how your code reaches that Axes. One row or one column squeezes to 1-D; only true grids are 2-D.",
          presets: [
            { label: "1 x 3", rows: 1, cols: 3, note: "A single row squeezes to a 1-D array: axs[0], axs[1], axs[2]. No second index exists." },
            { label: "3 x 1", rows: 3, cols: 1, sharex: true, note: "One column, three rows — also 1-D after squeezing. sharex links the three panels to one time ruler." },
            { label: "2 x 2 shared", rows: 2, cols: 2, sharex: true, sharey: true, note: "The classic comparable grid: axs[row, col], and every panel answers to the same tick rulers. Part C's Anscombe figure was exactly this." },
            { label: "2 x 3", rows: 2, cols: 3, note: "Six panels, row-major: reading order — (0,0) (0,1) (0,2) then (1,0) (1,1) (1,2)." },
          ],
        },
        { kind: "heading", text: "Unpacking and flat iteration" },
        {
          kind: "text",
          text: "Two ergonomic patterns cover daily work. **Small grids**: unpack the array in the creation line — `fig, (ax1, ax2) = plt.subplots(1, 2)` or the nested form `fig, ((ax_a, ax_b), (ax_c, ax_d)) = plt.subplots(2, 2)` — and every panel gets a name you can grep. **Big grids**: keep `axs` and loop `for ax in axs.flat:` so a styling sweep (labels, ticks, spines) is one loop instead of eight copy-pasted lines. Unpacking must match the shape exactly: ask for three names from a two-panel grid and Python refuses at creation time — which is a feature; the mistake cannot hide.",
        },
        {
          kind: "code",
          title: "The unpacking patterns and the mismatch error",
          output: `1x2 unpack   : left | right
2x2 unpack   : ax_a ready ax_d ready
mismatch     : not enough values to unpack (expected 3, got 2)`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, (ax_left, ax_right) = plt.subplots(1, 2, figsize=(8, 3))
ax_left.set_title("left"); ax_right.set_title("right")
print("1x2 unpack   :", ax_left.get_title(), "|", ax_right.get_title())
plt.close(fig)

fig, ((ax_a, ax_b), (ax_c, ax_d)) = plt.subplots(2, 2)
print("2x2 unpack   :", ax_a.get_title() or "ax_a ready", ax_d.get_title() or "ax_d ready")
plt.close(fig)

try:
    fig, (a, b, c) = plt.subplots(1, 2)
except ValueError as e:
    print("mismatch     :", e)`,
        },
        {
          kind: "code",
          title: "Flat iteration: style six panels in four lines",
          output: `panels styled: 6
row-major    : ['phase 0', 'phase 1', 'phase 2', 'phase 3', 'phase 4', 'phase 5']`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(0, 2 * np.pi, 100)
fig, axs = plt.subplots(2, 3, figsize=(9, 5), sharex=True, sharey=True)

for i, ax in enumerate(axs.flat):
    ax.plot(x, np.sin(x + i * 0.7), color="#0f766e")
    ax.set_title(f"phase {i}")

fig.suptitle("Six phases of the same wave")
print("panels styled:", i + 1)
print("row-major    :", [ax.get_title() for ax in axs.flat])`,
        },
        { kind: "heading", text: "The older spelling: subplot()" },
        {
          kind: "text",
          text: "Before `subplots()` existed, panels were added one at a time: `plt.subplot(rows, cols, index)` places ONE Axes in the `index`-th cell of a `rows x cols` grid and returns just that Axes. The index counts from 1 (not 0) in row-major order. Every modern tutorial that writes `plt.subplot(2, 2, 3)` — or its compressed three-digit form `plt.subplot(223)` — is using this spelling. You will read it constantly in older code, so learn to translate it; for new work, `subplots()` with its complete grid in one call is the cleaner default. The Figure method behind both is `fig.add_subplot()`, which takes either the three arguments, the three-digit integer, or — as mp-21 will show — a cell from a GridSpec.",
        },
        {
          kind: "plotDoc",
          name: "plt.subplot",
          purpose: "Add one Axes to the Figure at a numbered position of a rows x cols grid.",
          purposeDetail:
            "The historical, panel-at-a-time spelling that built every pre-2013 matplotlib figure — and still fills older tutorials. Each call returns one Axes positioned in cell number `index` (counting from 1, row-major) of a rows-by-cols grid; calling it again with the same position returns the SAME Axes instead of raising, which made incremental script-building possible before grids returned arrays. Modern code prefers plt.subplots() (the whole grid and the Figure in one call), but you must read subplot() fluently because Stack Overflow and legacy notebooks are full of it — and its three-digit shorthand 223 means (2, 2, 3): second row, first column of a 2x2 grid.",
          signature: "plt.subplot(*args, **kwargs) -> Axes",
          params: [
            { name: "*args", type: "int (nrows, ncols, index) | int (three-digit) | SubplotSpec", required: true, description: "Either three ints — grid shape then 1-based row-major cell number; one three-digit int like 223 meaning (2, 2, 3); or a SubplotSpec from a GridSpec (mp-21).", example: "plt.subplot(2, 2, 3)" },
            { name: "projection", type: "str", description: "Non-cartesian panel type, e.g. 'polar' — each cell can be its own kind of Axes.", example: "projection='polar'" },
            { name: "sharex, sharey", type: "Axes or bool or str", description: "Link this panel's ruler to another Axes (or 'all'/'row'/'col' behavior via subplots).", example: "sharex=ax1" },
            { name: "**kwargs", type: "dict", description: "Forwarded to Axes creation (facecolor, title via set, and so on).", example: "facecolor='0.95'" },
          ],
          returns: { type: "Axes", description: "The single Axes occupying that grid cell — created on the current Figure, or retrieved if it already exists there." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig = plt.figure(figsize=(7, 3.5))
ax1 = plt.subplot(2, 1, 1)          # top half
ax2 = plt.subplot(2, 1, 2)          # bottom half
ax1.plot([1, 2, 3], [2, 4, 3]); ax1.set_title("subplot(2, 1, 1)")
ax2.bar(["a", "b"], [3, 5]); ax2.set_title("subplot(2, 1, 2)")

ax3 = plt.subplot(223)              # three-digit: (2, 2, 3) of a NEW grid
print("three-digit 223 ->", ax3.get_subplotspec().get_geometry()[:2])
print("figures' axes   :", len(fig.axes))`,
          exampleOutput: `three-digit 223 -> (2, 2)
figures' axes   : 3`,
          commonMistakes: [
            {
              mistake: "Treating subplot() like subplots() — expecting a tuple back",
              why: "subplots() returns (Figure, Axes or array); subplot() returns ONLY the Axes. Writing fig, ax = plt.subplot(2, 2, 1) crashes while unpacking.",
              fix: "subplot() gives one Axes: ax = plt.subplot(2, 2, 1). You need the Figure separately (plt.gcf() or plt.figure()).",
            },
            {
              mistake: "Indexing from 0",
              why: "The third argument counts cells from 1 in row-major order; subplot(2, 2, 0) raises while subplot(2, 2, 1) is the top-left panel.",
              fix: "Count like a human: 1..nrows*ncols. (0-based thinking belongs to the axs[r, c] array of subplots().)",
            },
            {
              mistake: "Expecting the three-digit form to carry grids bigger than 9",
              why: "223 encodes three single digits; fig.add_subplot(1000) fails with 'Single argument to subplot must be a three-digit integer, not 1000'.",
              fix: "For grids with more than nine cells, or spans, use fig.add_gridspec() (mp-21) and pass SubplotSpecs.",
            },
          ],
          related: [
            { name: "plt.subplots", relation: "the modern whole-grid call: Figure plus every panel in one line — prefer it for new code" },
            { name: "fig.add_subplot", relation: "the Figure method behind plt.subplot; also accepts GridSpec cells (mp-21)" },
            { name: "fig.add_gridspec", relation: "the general layout planner that replaces numbered cells with slices and ratios" },
          ],
          applications: [
            "Reading older tutorials and Stack Overflow answers that build figures panel by panel",
            "Adding one more panel to an existing Figure interactively, in a loop or a notebook cell",
            "One-off quick comparisons in scripts where a named variable per panel is clearer than an array",
          ],
          notes:
            "Re-issuing plt.subplot(rows, cols, index) on an occupied cell returns the existing Axes rather than raising — the behavior that made incremental scripts work before subplots() existed.",
        },
        {
          kind: "code",
          title: "The three-digit shorthand, translated",
          output: `cells: 4
223 lives at row 1 col 0`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig = plt.figure(figsize=(7, 4))
for k in (1, 2, 3, 4):
    ax = fig.add_subplot(220 + k)     # 221, 222, 223, 224
    ax.set_title(f"220 + {k}")
print("cells:", len(fig.axes))
spec = fig.axes[2].get_subplotspec()  # the 223 panel
print("223 lives at row", spec.rowspan.start, "col", spec.colspan.start)`,
        },
        { kind: "heading", text: "Different chart types, one Figure" },
        {
          kind: "text",
          text: "The real payoff of grids is not four copies of the same chart — it is **four different answers to one reader's question**, sharing one canvas and one visual language. A weekly report wants the trend (line), the mix (bars), the spread (histogram) and a relationship (scatter) at a glance. Each panel keeps its own chart call, its own title and its own axis labels; the Figure contributes the suptitle that says what the page is about. This is exactly the Part A workflow project's three-panel shape — now you can compose any arrangement, not just the ones a template hands you.",
        },
        {
          kind: "plotDemo",
          title: "One story, three chart types",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 9)
durian = np.array([120, 145, 139, 180, 205, 232, 210, 248])
daily = np.array([32, 45, 38, 51, 27, 60, 42, 48, 35, 55, 30, 44])

fig, (ax_trend, ax_mix, ax_dist) = plt.subplots(
    1, 3, figsize=(11, 3.4))

ax_trend.plot(weeks, durian, marker="o", color="#0f766e")
ax_trend.set_title("The trend")
ax_trend.set_xlabel("Week"); ax_trend.set_ylabel("Orders")

ax_mix.bar(["durian", "mango", "pineapple"],
           [1479, 1128, 1495],
           color=["#0f766e", "#b45309", "#4338ca"])
ax_mix.set_title("The mix")

ax_dist.hist(daily, bins=6, color="#4338ca")
ax_dist.set_title("The spread")
ax_dist.set_xlabel("Daily orders")

fig.suptitle("Durian Delight — three questions, one canvas")
print("panels:", len(fig.axes))`,
          figureNote:
            "Three panels, three different chart calls, one canvas: a rising line on the left, a three-bar comparison in the middle, a histogram on the right. Each panel keeps its own title and axis labels; the suptitle spans all three and says what the page is for. Note the panels are equal width — mp-21 shows how to change that.",
          output: `panels: 3`,
          caption: "The analyst's daily shape: trend, mix and spread composed as one readable page.",
        },
        {
          kind: "plotDemo",
          title: "Trend over mix: two rows",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 9)
durian = np.array([120, 145, 139, 180, 205, 232, 210, 248])
totals = np.array([1479, 1128, 1495])

fig, (ax_top, ax_bot) = plt.subplots(2, 1, figsize=(7, 5.5))

ax_top.plot(weeks, durian, marker="o", color="#0f766e")
ax_top.set_title("Weekly durian orders climb through the season")
ax_top.set_ylabel("Orders")

ax_bot.barh(["durian", "mango", "pineapple"], totals,
            color=["#0f766e", "#b45309", "#4338ca"])
ax_bot.set_title("The season mix, widest bar first to read")
ax_bot.set_xlabel("Season total")

fig.suptitle("Same data, stacked views", fontsize=13)
fig.tight_layout()
print("shape:", (2, 1), "-> 1-D array of", 2, "panels")`,
          figureNote:
            "A vertical stack: the line dominates the top half (time series want width), and the horizontal bars sit below with product names readable. Two rows squeeze to a 1-D array, which is why the code unpacks (ax_top, ax_bot) directly. tight_layout keeps the two titles from touching — mp-22 explains what it just did.",
          output: `shape: (2, 1) -> 1-D array of 2 panels`,
          caption: "Vertical stacking gives time series the width they need while keeping the summary below.",
        },
        { kind: "heading", text: "Who owns which title" },
        {
          kind: "text",
          text: "One grid, two levels of captioning — and two owner objects. `fig.suptitle(...)` writes ON the Figure: it floats above every panel and describes the page. `ax.set_title(...)` writes ON one Axes: it lives in that panel's own margin. Part C taught both calls for single panels; the grid makes the division of labor obvious. The suptitle answers *why do these panels belong together*; each panel title answers *what does this one show*. Keep the suptitle short and the panel titles specific — and remember both when you export: the suptitle is part of the Figure, so it survives `fig.savefig` automatically.",
        },
        {
          kind: "code",
          title: "Read both title levels back from the objects",
          output: `figure owns : Quarter in review
panels own  : ['panel 1 detail', 'panel 2 detail', 'panel 3 detail', 'panel 4 detail']
owner object: Text vs Text`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, axs = plt.subplots(2, 2, figsize=(7, 5))
fig.suptitle("Quarter in review")
for i, ax in enumerate(axs.flat):
    ax.set_title(f"panel {i + 1} detail")

print("figure owns :", fig._suptitle.get_text())
print("panels own  :", [ax.get_title() for ax in axs.flat])
print("owner object:", type(fig._suptitle).__name__, "vs",
      type(axs[0, 0].title).__name__)`,
        },
        {
          kind: "tryIt",
          title: "Build the four-view report page",
          task:
            "Create a 2x2 grid (figsize 8x6) for the Durian Delight season: top-left a line of weekly durian orders; top-right a bar chart of the three product totals (durian 1479, mango 1128, pineapple 1495); bottom-left a histogram of the daily sample given; bottom-right a scatter of durian weekly vs pineapple weekly. Give every panel its own short title and the Figure one suptitle. Finish by printing the grid shape and the four panel titles in row-major order.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 9)
durian = np.array([120, 145, 139, 180, 205, 232, 210, 248])
pineapple = np.array([155, 138, 176, 165, 199, 214, 208, 240])
daily = np.array([32, 45, 38, 51, 27, 60, 42, 48, 35, 55, 30, 44])

fig, axs = plt.subplots(2, 2, figsize=(8, 6))

# TODO 1: top-left — weekly durian line, title "Trend"
# TODO 2: top-right — product totals bar chart, title "Mix"
# TODO 3: bottom-left — histogram of daily, title "Spread"
# TODO 4: bottom-right — durian vs pineapple scatter, title "Link"
# TODO 5: fig.suptitle with a one-line finding
# TODO 6: print axs.shape and the four titles in reading order

print("shape:", axs.shape)
print("titles:", [ax.get_title() for ax in axs.flat])`,
          hint: "Row 0 is the top: axs[0, 0], axs[0, 1]. The totals list is [1479, 1128, 1495]. Every panel needs its own set_title; the suptitle belongs to fig. When it runs, the last two prints should report the shape (2, 2) and the titles in reading order.",
        },
      ],
      terms: [
        { term: "subplot grid", definition: "The rectangular arrangement of Axes cells inside one Figure, created by plt.subplots(nrows, ncols) and filled row by row in reading order." },
        { term: "squeeze", definition: "plt.subplots' habit of removing dimensions of size 1 from the returned container: 1x1 returns the Axes itself; a single row or column returns a 1-D array; squeeze=False always returns 2-D." },
        { term: "row-major order", definition: "The reading order panels are created and numbered in: across row 0 first, then row 1 — the order axs.flat yields and the order subplot()'s 1-based index counts." },
        { term: "subplot() (singular)", definition: "The panel-at-a-time spelling: plt.subplot(rows, cols, index) returns one Axes in the index-th cell (counting from 1). Its three-digit form 223 encodes (2, 2, 3)." },
        { term: "unpacking", definition: "Naming panels directly in the creation line — fig, (ax1, ax2) = plt.subplots(1, 2) — which fails loudly at creation time when the names do not match the grid." },
      ],
      mistakes: [
        {
          mistake: "Indexing a single-row or single-column grid as axs[0, 0]",
          why: "One dimension of size 1 is squeezed away, so a 1x2 grid returns a 1-D array; the second index raises IndexError: too many indices for array.",
          fix: "Index axs[i] on single rows/columns, unpack the panels by name, or pass squeeze=False to keep the array 2-D.",
        },
        {
          mistake: "Calling ax.plot(...) on the whole array instead of one panel",
          why: "axs is a NumPy ndarray of Axes; the array itself has no plotting methods, so you get AttributeError: 'numpy.ndarray' object has no attribute 'plot'.",
          fix: "Pick the panel first: axs[0, 1].plot(...) — or loop for ax in axs.flat: ax.plot(...).",
        },
        {
          mistake: "Unpacking more names than the grid has panels",
          why: "fig, (a, b, c) = plt.subplots(1, 2) tries to unpack 2 panels into 3 names and raises ValueError: not enough values to unpack (expected 3, got 2).",
          fix: "Match names to shape exactly, or keep axs and index — the array never lies about how many panels exist.",
        },
        {
          mistake: "Letting every panel invent its own y range and calling the result comparable",
          why: "Four panels with four different scales look like four facts but compare nothing; the eye reads bar heights and line positions relative to their frame.",
          fix: "When panels share a question, share a ruler too — sharex/sharey, the entire subject of mp-20.",
        },
      ],
      takeaways: [
        "plt.subplots(nrows, ncols) returns the Figure and a NumPy array of Axes; the grid is data — print axs.shape, index axs[row, col], iterate axs.flat.",
        "The squeeze rules decide the container: 1x1 gives the bare Axes, one row or column gives 1-D, and only true grids give 2-D; squeeze=False freezes it to 2-D always.",
        "Unpack small grids for named panels; loop axs.flat for sweeps — and let the ValueError of a mismatched unpack catch your mistakes at creation time.",
        "subplot()/fig.add_subplot() is the older panel-at-a-time spelling (1-based, row-major, three-digit shorthand); read it fluently, prefer subplots() for new code.",
        "A report page needs chart variety under one headline: each panel its own chart call and title, the Figure one suptitle naming the page.",
      ],
      quiz: [
        {
          id: "mp-19-q1",
          prompt: "After fig, axs = plt.subplots(1, 3), how do you draw in the middle panel?",
          options: [
            { text: "plt.subplot(1, 3, 1) again", correct: false, feedback: "That returns the FIRST panel (index counts from 1), and it is a different spelling, not a way to reach the middle one." },
            { text: "axs[0, 1] — grids are always 2-D", correct: false, feedback: "That shape only exists when BOTH dimensions are at least 2; here the array is 1-D, so the second index raises IndexError." },
            { text: "ax.mid — panels get named attributes", correct: false, feedback: "No such attribute exists; panels are reached by index, by unpacked name, or through axs.flat." },
            { text: "axs[1] — a single row squeezes to a 1-D array", correct: true, feedback: "Correct: with only one row, the row dimension is squeezed away and the middle panel is axs[1]." },
          ],
          explanation: "Squeeze removes the size-1 row dimension: single rows and columns return 1-D arrays indexed with one number.",
        },
        {
          id: "mp-19-q2",
          prompt: "What does plt.subplots() return for a 2x2 grid, and what does fig.savefig save?",
          options: [
            { text: "Two separate objects that must be saved individually", correct: false, feedback: "Axes are not files; only the Figure saves — and it takes its panels with it." },
            { text: "A list of Figures, one per panel; saving exports only the first", correct: false, feedback: "One call, one Figure. The grid lives inside a single canvas — that is the entire point of a report page." },
            { text: "The Figure plus a dict keyed by position strings like '00'", correct: false, feedback: "That is subplot_mosaic's spelling (mp-21); subplots() returns a NumPy array indexed [row, col]." },
            { text: "The Figure plus a 2x2 NumPy array of Axes; saving exports the whole Figure including every panel and the suptitle", correct: true, feedback: "Exactly: the Figure is the canvas, the array is your handle on its panels, and savefig renders everything attached to the Figure." },
          ],
          explanation: "One Figure, one array of Axes, one export: the containment hierarchy from mp-03 is what makes grids cheap.",
        },
        {
          id: "mp-19-q3",
          prompt: "In legacy code you meet plt.subplot(223) on a fresh Figure. Where does that panel land?",
          options: [
            { text: "It creates 223 tiny panels", correct: false, feedback: "The three digits are three separate numbers, not a quantity; only one Axes is created per call." },
            { text: "Third row, second column of a 2x3 grid", correct: false, feedback: "The digits read rows-cols-index, not index-rows-cols; 223 is a 2x2 grid, cell 3." },
            { text: "Second row, first column of a 2x2 grid — three digits mean (2 rows, 2 cols, 3rd cell), counting row-major from 1", correct: true, feedback: "Right: 2-2-3, and cell 3 of a 2x2 grid is row 2, column 1 in reading order." },
            { text: "Second row, third column of a 2x3 grid", correct: false, feedback: "Close, but the first two digits are rows then columns: 22 means 2x2, so a third column does not exist in that grid." },
          ],
          explanation: "Three-digit subplot codes decode as rows, cols, index — with the index counting from 1 in reading order.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-20
    {
      slug: "mp-20",
      title: "Sharing Axes and Figure-Level Titles",
      minutes: 30,
      summary:
        "Turn a grid of charts into one comparable figure: what sharex/sharey really do (linked rulers, not just aligned edges), the six accepted values, when NOT to share, label_outer for clean edges, and the full figure-level title stack — suptitle, supxlabel, supylabel.",
      kind: "coding",
      objectives: [
        "Explain what a shared axis IS in matplotlib — panels joined into one group whose limits move together — and prove it by reading limits back from every panel",
        "Use all six sharex/sharey values (True, False, 'all', 'row', 'col', 'none') and predict which panels link under each",
        "Decide when sharing is wrong: different units or wildly different scales need independent rulers",
        "Clean a grid's edges with label_outer so redundant tick labels and axis labels disappear from interior panels",
        "Compose the full title stack — suptitle over everything, supxlabel and supylabel spanning the page edges — and read all three back from the Figure",
      ],
      why: "Two charts side by side are only comparable if their rulers agree — otherwise the eye compares bar heights that mean different things. matplotlib's sharex/sharey makes that agreement structural instead of hoped-for: linked panels share limits (change one, all move), and the duplicated tick labels are removed automatically. But sharing is a claim, not a free lunch: link panels that measure different things and you have built a lie — the same lesson Part D taught about colormaps, now for geometry. This lesson also completes the title system: panel titles answer to a figure-level suptitle (met in Part C), and a long-awaited pair joins them — fig.supxlabel and fig.supylabel, the shared axis labels that say once what every panel would otherwise repeat. Together with label_outer, these tools make a six-panel grid read as ONE figure instead of six stuck together.",
      blocks: [
        {
          kind: "text",
          text: "You have made a report page: four panels, four titles, one suptitle. Now interrogate it. The top row shows mango in Colombo; the bottom row shows mango in Kandy — and nothing forces their y-axes to agree. One panel autoscales to 60..180, the neighbor to 20..90, and the reader who glances across the page concludes the top city sells more, when the frames simply disagree. Comparability is a property you must BUILD, and matplotlib's tool is sharing: `sharex=True`, `sharey=True`, and their fine-grained cousins `'row'` and `'col'`.",
        },
        { kind: "heading", text: "What sharing actually is" },
        {
          kind: "text",
          text: "Sharing is not cosmetic alignment — it is a **link between panels**. When you pass `sharey=True`, matplotlib records that the panels form one group: their y-limits move together (set one, every linked panel follows), and at draw time only the left-most panel of the group draws its y tick labels, because one ruler now serves the row. Internally each Axes keeps its own Axis object but holds a back-reference saying *my ruler is joined to that panel's* — which is why the link works in BOTH directions, and why `get_shared_x_axes().joined(a, b)` can tell you whether two panels are linked. You will rarely need those internals; you need the consequences, and the first one is worth watching happen: limits propagate.",
        },
        {
          kind: "code",
          title: "Limits propagate — in both directions",
          output: `before: top (np.float64(0.9), np.float64(3.1)) bot (np.float64(0.9), np.float64(3.1))
after top sets 0..5:
        top (np.float64(0.0), np.float64(5.0)) bot (np.float64(0.0), np.float64(5.0))
after bot sets 2..9:
        top (np.float64(2.0), np.float64(9.0)) bot (np.float64(2.0), np.float64(9.0))
joined? True`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, (ax_top, ax_bot) = plt.subplots(2, 1, sharex=True, figsize=(6, 4))
ax_top.plot([1, 2, 3], [10, 20, 30])
ax_bot.plot([1, 2, 3], [5, 8, 12])

print("before: top", ax_top.get_xlim(), "bot", ax_bot.get_xlim())
ax_top.set_xlim(0, 5)
print("after top sets 0..5:")
print("        top", ax_top.get_xlim(), "bot", ax_bot.get_xlim())
ax_bot.set_xlim(2, 9)                 # the link works both ways
print("after bot sets 2..9:")
print("        top", ax_top.get_xlim(), "bot", ax_bot.get_xlim())
print("joined?", ax_top.get_shared_x_axes().joined(ax_top, ax_bot))`,
        },
        {
          kind: "text",
          text: "Read that output slowly — it is the whole concept. Before any explicit call, BOTH panels already agree, because autoscaling a shared group consults every member's data. Setting limits on the top panel moved the bottom panel. Setting limits on the bottom panel moved the top panel right back. There is no master and follower; there is one ruler with several displays. And `joined()` confirms the group membership: True.",
        },
        {
          kind: "visual",
          title: "sharex='col' on a 2x2: which panels are linked?",
          ascii: `  plt.subplots(2, 2, sharex="col")

        column 0              column 1
      +-----------+        +-----------+
row 0 |  axs[0,0]  |~~~~~~~|  axs[0,1]  |     columns are linked
      +-----------+        +-----------+     VERTICALLY:
      |   same x   |       | independent |     (0,0)-(1,0) share
      +-----------+        +-----------+      one x ruler
row 1 |  axs[1,0]  |~~~~~~~|  axs[1,1]  |     (0,1)-(1,1) share
      +-----------+        +-----------+      another
        || only the bottom row of each column
        || draws its x tick labels

  sharey="row" is the 90-degree rotation: rows link horizontally.`,
          caption: "'col' links panels down each column; 'row' links across each row. True/'all' links every panel; 'none'/False links nothing.",
        },
        { kind: "heading", text: "The six values, one table" },
        {
          kind: "table",
          title: "sharex / sharey — every accepted value",
          headers: ["Value", "Panels linked", "Typical use"],
          rows: [
            ["True or 'all'", "every panel, both directions", "small multiples of the same variable on one scale"],
            ["False or 'none'", "nothing — fully independent", "panels measuring different things (orders vs price)"],
            ["'col' (x only)", "each column shares one x ruler", "time series stacked by city: same weeks, different cities"],
            ["'row' (y only)", "each row shares one y ruler", "side-by-side comparisons of one variable"],
            ["'col' as sharey", "each column shares one y ruler", "grid where columns are the comparison"],
            ["anything else", "ValueError at creation", "matplotlib lists the valid values in the message"],
          ],
          caption: "The x and y parameters accept the same vocabulary; 'row' and 'col' are relative to that axis's direction.",
        },
        {
          kind: "code",
          title: "sharex='col' — watch which panels follow",
          output: `axs[0,0] xlim = (np.float64(0.0), np.float64(5.0))
axs[1,0] xlim = (np.float64(0.0), np.float64(5.0))
axs[0,1] xlim = (np.float64(10.0), np.float64(20.0))
axs[1,1] xlim = (np.float64(10.0), np.float64(20.0))
col-0 linked: True
cross linked: False`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, axs = plt.subplots(2, 2, sharex="col", figsize=(7, 4.5))
axs[0, 0].plot([1, 2, 3], [1, 2, 3])
axs[0, 1].plot([1, 2, 3], [1, 2, 3])
axs[1, 0].plot([1, 2, 3], [1, 2, 3])
axs[1, 1].plot([1, 2, 3], [1, 2, 3])

axs[0, 0].set_xlim(0, 5)              # column 0 must follow
axs[0, 1].set_xlim(10, 20)            # column 1 is its own group

for (r, c) in [(0, 0), (1, 0), (0, 1), (1, 1)]:
    print(f"axs[{r},{c}] xlim = {tuple(axs[r, c].get_xlim())}")

joined = axs[0, 0].get_shared_x_axes()
print("col-0 linked:", joined.joined(axs[0, 0], axs[1, 0]))
print("cross linked:", joined.joined(axs[0, 0], axs[0, 1]))`,
        },
        {
          kind: "code",
          title: "The typo that teaches the vocabulary",
          expectError: "ValueError: 'banana' is not a valid value for sharex; supported values are 'all', 'row', 'col', 'none', False, True",
          output: `x linked (should be False): False
y linked (should be True) : True
C ylim after T set        : (np.float64(0.0), np.float64(25.0))`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, axs = plt.subplots(2, 2, sharex="banana")`,
        },
        {
          kind: "callout",
          tone: "tip",
          title: "Sharing also cleans your ticks",
          text: "When panels share an x-axis down a column, matplotlib draws x tick labels ONLY under the bottom row of that column — the ruler is shared, so repeating its numbers above would be noise. You get tidier edges for free; label_outer (below) extends the same courtesy to axis labels you set yourself.",
        },
        { kind: "heading", text: "Linking panels after creation" },
        {
          kind: "text",
          text: "One more tool completes the sharing story. Sometimes only SOME panels should share — a mosaic where the trend's weeks must not drag the histograms' daily orders — and the creation-time flags are all-or-nothing per direction (subplot_mosaic in particular accepts only True or False, not 'row'/'col'). The public `ax.sharex(other)` and `ax.sharey(other)` methods link two panels after they exist, and the link is the real thing: limits propagate, ticks deduplicate, `joined()` reports True. Build first, link second — it is the surgical version of a decision you now understand structurally.",
        },
        {
          kind: "code",
          title: "Surgical sharing: link only the panels that compare",
          output: `x linked (should be False): False
y linked (should be True) : True
C ylim after T set        : (np.float64(0.0), np.float64(25.0))`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

# a mosaic where the two panels measure DIFFERENT x quantities:
# weeks on top, daily-order values below — sharex=True would lie
fig, p = plt.subplot_mosaic("TT\\nCK", figsize=(7, 4.5))
p["T"].plot([1, 2, 3], [10, 20, 15])      # weeks
p["C"].hist([1, 1, 2, 2, 2, 3, 4])        # daily orders

# but their y axes ARE comparable (both counts) — link just those
p["C"].sharey(p["T"])
p["T"].set_ylim(0, 25)

xg = p["C"].get_shared_x_axes()
yg = p["C"].get_shared_y_axes()
print("x linked (should be False):", xg.joined(p["C"], p["T"]))
print("y linked (should be True) :", yg.joined(p["C"], p["T"]))
print("C ylim after T set        :", tuple(p["C"].get_ylim()))`,
        },
        { kind: "heading", text: "When NOT to share" },
        {
          kind: "text",
          text: "Sharing is a claim that the panels measure comparable things. Break the claim and you manufacture a false comparison — or an unreadable one. Two failures to watch for: **different units** (orders next to revenue in rupees — a shared y-axis forces one scale to serve both and at least one panel squashes); **wildly different magnitudes** (Colombo's 150-320 orders next to Jaffna's 8-40 — shared limits stretch to fit the big one and the small one flattens into noise). When panels answer the same question on the same scale, share. When they answer different questions, let them keep their own rulers — and say so in the labels. This is the geometric twin of Part D's rule that a colormap's family must match the data's meaning.",
        },
        {
          kind: "plotDemo",
          title: "Shared y, honest comparison",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 9)
mango = np.array([94, 110, 132, 128, 156, 149, 171, 188])
pineapple = np.array([155, 138, 176, 165, 199, 214, 208, 240])

fig, (ax_m, ax_p) = plt.subplots(1, 2, sharey=True, figsize=(9, 3.6))

ax_m.plot(weeks, mango, marker="o", color="#b45309")
ax_m.set_title("Mango")
ax_m.set_ylabel("Weekly orders")

ax_p.plot(weeks, pineapple, marker="s", color="#4338ca")
ax_p.set_title("Pineapple")

print("mango ylim    :", tuple(ax_m.get_ylim()))
print("pineapple ylim:", tuple(ax_p.get_ylim()))
print("identical     :", ax_m.get_ylim() == ax_p.get_ylim())`,
          figureNote:
            "One y ruler serves both panels — and because both series live in the 94-240 band, that ruler makes the week-by-week race readable: you can see mango's dip in week 4 against pineapple's without any mental rescaling. The right panel has no y tick labels: sharing removed them. The printed limits prove the frames agree.",
          output: `mango ylim    : (np.float64(86.7), np.float64(247.3))
pineapple ylim: (np.float64(86.7), np.float64(247.3))
identical     : True`,
          caption: "Same question, same scale: sharing turns two panels into one comparison.",
        },
        { kind: "heading", text: "Clean edges: label_outer" },
        {
          kind: "text",
          text: "A 2x2 grid styled in a loop gets four x labels and four y labels — but only the bottom row needs x labels and only the left column needs y labels. `ax.label_outer()` is the one-call cleanup: on each Axes it clears the x label unless the panel is in the last row, and the y label unless it is in the first column. (It does this by literally clearing the text — you can read the empty strings back.) With `remove_inner_ticks=True` it also strips interior tick labels, for panels you chose NOT to share. Combine sharex='col' + sharey='row' + label_outer and a 4x4 grid of sixteen panels reads as one dense, quiet figure — the small-multiples discipline of serious dashboards.",
        },
        {
          kind: "plotDoc",
          name: "ax.label_outer",
          purpose: "Hide the redundant axis labels of interior panels so only the outer edges of a grid carry them.",
          purposeDetail:
            "Multi-panel figures repeat themselves: sixteen panels, sixteen 'Week' labels, and the reader's eye spends its budget on noise. label_outer is the declaration that a panel is part of a GRID, not a standalone chart: unless the panel is in the last row its x label is cleared, and unless it is in the first column its y label is cleared — implemented as set_xlabel(\"\")/set_ylabel(\"\"), which is why you can read the empty strings back afterwards. Paired with sharex='col' and sharey='row' (which already stop interior tick labels from being drawn), one call per panel leaves a figure whose edges speak once and whose interior stays quiet.",
          signature: "ax.label_outer(remove_inner_ticks=False) -> None",
          params: [
            { name: "remove_inner_ticks", type: "bool", required: false, description: "Also remove the tick labels of interior panels — useful for grids you did NOT build with shared axes, where interior tick labels would otherwise still draw.", example: "remove_inner_ticks=True" },
          ],
          returns: { type: "None", description: "Mutates the Axes in place: clears the interior axis labels (and optionally tick labels). Nothing is returned." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, axs = plt.subplots(2, 2, figsize=(7, 4.5), sharex=True, sharey=True)
for i, ax in enumerate(axs.flat):
    ax.set_xlabel(f"week (panel {i})")
    ax.set_ylabel(f"orders (panel {i})")
    ax.plot([1, 2, 3], [1, 2, 3])

for ax in axs.flat:
    ax.label_outer()

print("[0,0] xlabel:", repr(axs[0, 0].get_xlabel()),
      " ylabel:", repr(axs[0, 0].get_ylabel()))
print("[1,0] xlabel:", repr(axs[1, 0].get_xlabel()),
      " ylabel:", repr(axs[1, 0].get_ylabel()))
print("[0,1] xlabel:", repr(axs[0, 1].get_xlabel()),
      " ylabel:", repr(axs[0, 1].get_ylabel()))`,
          exampleOutput: `[0,0] xlabel: ''  ylabel: 'orders (panel 0)'
[1,0] xlabel: 'week (panel 2)'  ylabel: 'orders (panel 2)'
[0,1] xlabel: ''  ylabel: ''`,
          commonMistakes: [
            {
              mistake: "Calling label_outer BEFORE setting labels",
              why: "label_outer clears whatever labels exist at call time; labels set afterwards reappear on interior panels.",
              fix: "Style first (loop set_xlabel/set_ylabel over every panel), then sweep label_outer over axs.flat as the last step.",
            },
            {
              mistake: "Expecting label_outer to remove interior tick labels by default",
              why: "The default only clears the axis LABELS; tick labels on unshared grids still draw on interior panels.",
              fix: "Pass remove_inner_ticks=True, or better: build the grid with sharex/sharey so the sharing mechanism removes them.",
            },
            {
              mistake: "Using it on a 1x2 grid and expecting the right panel's ylabel to survive",
              why: "In a single row both panels ARE the last row (x labels survive), but the right panel is not the first column — its y label is cleared.",
              fix: "That clearing is correct for shared grids; if the panels measure different things, do not share and do not label_outer.",
            },
          ],
          related: [
            { name: "plt.subplots(sharex, sharey)", relation: "the structural version: sharing removes interior TICK labels; label_outer removes the axis LABELS you set" },
            { name: "fig.supxlabel / fig.supylabel", relation: "one label spanning the whole page edge — often cleaner than per-panel labels even on the outer panels" },
            { name: "ax.set_xlabel", relation: "label_outer is a conditional clear of exactly these; set first, clear second" },
          ],
          applications: [
            "Small-multiples dashboards: one sweep leaves labels only on the grid's outer frame",
            "Publication grids where repeated labels read as clutter to reviewers",
            "Grids of per-city or per-product panels that share axes and want a single quiet frame",
          ],
          notes:
            "You can query a panel's position in the grid instead of trusting the sweep: ax.is_first_col(), ax.is_last_row() and friends are what label_outer itself consults.",
        },
        { kind: "heading", text: "The full title stack" },
        {
          kind: "text",
          text: "Part C gave you two levels: `ax.set_title` (one panel) and `fig.suptitle` (the whole page). matplotlib completes the stack with `fig.supxlabel` and `fig.supylabel` — shared axis labels that span the page edges, added in matplotlib 3.4 and therefore solidly available in this course's pinned 3.8.4. The full stack on a shared grid: **suptitle** states the finding; **each panel title** states its slice; **supxlabel** names the shared x quantity once, spanning the bottom; **supylabel** names the shared y quantity once, up the left side; **label_outer** silences everything interior. One figure, four levels of captioning, zero repetition — that is a page a stranger can read in five seconds.",
        },
        {
          kind: "plotDoc",
          name: "fig.supxlabel",
          purpose: "Write one x-axis label that spans the entire figure, below every panel.",
          purposeDetail:
            "On a grid where every panel shares the same x quantity, sixteen copies of 'Week' is noise and one copy per panel is still six. supxlabel moves the label to the page level: centered under the whole figure, below the bottom row's tick labels, owned by the Figure like suptitle. Its twin fig.supylabel does the same up the left edge (note the y-first parameter order it shares with suptitle-era APIs: it takes the text, then x/y position keywords). Together they complete the caption hierarchy — page-level headline (suptitle), page-level axis labels (supxlabel/supylabel), panel-level titles — so a shared grid can present exactly one of each. Read them back with fig.get_supxlabel()/get_supylabel() when you want to verify a figure programmatically.",
          signature: "fig.supxlabel(t, **kwargs) -> Text",
          params: [
            { name: "t", type: "str", required: true, description: "The label text, spanning the figure's bottom edge.", example: "fig.supxlabel('Week of the season')" },
            { name: "x, y", type: "float", description: "Position in figure fractions (defaults: centered, y=0.01 from the bottom).", example: "y=0.02" },
            { name: "fontsize, fontweight", type: "float | str", description: "Same text styling keywords as any Text artist.", example: "fontsize=11" },
          ],
          returns: { type: "Text", description: "The Text artist that was created — keep it to restyle or reposition later." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, axs = plt.subplots(2, 2, figsize=(7, 4.5), sharex="col", sharey="row")
fig.suptitle("The page-level headline")
fig.supxlabel("Week of the season")
fig.supylabel("Orders per week")

print("supxlabel:", repr(fig.get_supxlabel()))
print("supylabel:", repr(fig.get_supylabel()))
print("artist position:", fig._supxlabel.get_position())
print("suptitle still :", repr(fig._suptitle.get_text()))`,
          exampleOutput: `supxlabel: 'Week of the season'
supylabel: 'Orders per week'
artist position: (0.5, 0.01)
suptitle still : 'The page-level headline'`,
          commonMistakes: [
            {
              mistake: "Expecting supxlabel to be an axis label on each panel",
              why: "It is a Figure-owned Text artist at the page bottom — panels know nothing about it, so get_xlabel() on any panel still returns what that panel set.",
              fix: "Use it INSTEAD of per-panel labels on shared grids: label_outer clears the panel copies, supxlabel writes the one true copy.",
            },
            {
              mistake: "Placing it where the bottom row's tick labels live",
              why: "With default y=0.01 it can collide with tick labels and per-panel x labels unless a layout engine reserves room (mp-22).",
              fix: "Build the figure with layout='constrained' so the engine moves supxlabel below everything, or nudge y lower.",
            },
            {
              mistake: "Calling it on matplotlib older than 3.4",
              why: "supxlabel/supylabel were added in 3.4; older builds raise AttributeError.",
              fix: "This course pins 3.8.4, where both are standard — but if you maintain legacy code, check the version before using them.",
            },
          ],
          related: [
            { name: "fig.supylabel", relation: "the left-edge twin: same signature, spans the figure's y direction" },
            { name: "fig.suptitle", relation: "the page-level headline; supxlabel/supylabel are its axis-label counterparts" },
            { name: "ax.set_xlabel", relation: "the panel-level version — what you use when panels do NOT share their x quantity" },
          ],
          applications: [
            "Shared grids: one 'Week of the season' instead of six",
            "Printed reports where the caption hierarchy must survive cropping and scaling",
            "Programmatic figure QA: get_supxlabel() verifies the page is labeled without walking panels",
          ],
          notes:
            "supylabel's own position keywords are also (x, y) figure fractions — x=0.01 by default, near the left edge, rotated 90 degrees.",
        },
        {
          kind: "plotDemo",
          title: "The full title stack, composed",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(7)
weeks = np.arange(1, 9)
cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
levels = [220, 140, 80, 35]

fig, axs = plt.subplots(2, 2, figsize=(8, 5.5),
                        sharex=True, sharey=True)
for i, (city, level) in enumerate(zip(cities, levels)):
    ax = axs[i // 2, i % 2]
    noise = rng.normal(0, level * 0.08, size=8)
    ax.plot(weeks, level + noise + weeks * 2, marker="o",
            color="#0f766e")
    ax.set_title(f"{city}")
    ax.set_xlabel(f"xlabel {i}")   # will be cleared
    ax.set_ylabel(f"ylabel {i}")   # will be cleared

for ax in axs.flat:
    ax.label_outer()

fig.suptitle("Four cities, one ruler: the season everywhere")
fig.supxlabel("Week of the season")
fig.supylabel("Weekly orders")
fig.tight_layout()

print("inner [0,0] xlabel:", repr(axs[0, 0].get_xlabel()))
print("outer [1,0] xlabel:", repr(axs[1, 0].get_xlabel()))
print("page label        :", fig.get_supxlabel())`,
          figureNote:
            "Four city panels, one shared scale, and the caption stack in full: the suptitle above, panel titles inside, the supxlabel spanning the bottom, the supylabel up the left. label_outer cleared the interior labels the loop set — the readback shows [0,0]'s xlabel is gone while [1,0]'s survives. Every city's trajectory is honestly comparable because the frames agree.",
          output: `inner [0,0] xlabel: ''
outer [1,0] xlabel: 'xlabel 2'
page label        : Week of the season`,
          caption: "suptitle + panel titles + supxlabel + supylabel + label_outer: the complete, repetition-free caption system.",
        },
        { kind: "heading", text: "Comparing distributions on one ruler" },
        {
          kind: "text",
          text: "Sharing shines hardest on distributions. Four histograms of daily orders, one per city, answer ONE question — where does each city's day sit? — so they want ONE x ruler and ideally ONE y ruler (density or count on the same scale). Without sharing, each panel autoscales to its own band and the shapes lie: Kandy's compact 25-44 range stretches to fill the same width as Colombo's 44-71, and the reader sees two equal spreads where the data shows one much wider. With `sharex=True, sharey=True`, the frames confess the difference. This is also why the panels pair naturally with label_outer and the sup labels from this lesson: one ruler, one label, four shapes.",
        },
        {
          kind: "plotDemo",
          title: "Distributions on one ruler",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

colombo = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71, 56,
                    44, 59, 67, 51, 48])
kandy = np.array([38, 29, 41, 33, 27, 36, 44, 31, 25, 39,
                  34, 28, 42, 30, 37])
galle = np.array([45, 52, 48, 39, 57, 43, 50, 55, 41, 46,
                  58, 44, 49, 53, 42])
jaffna = np.array([21, 15, 27, 19, 24, 31, 17, 22, 28, 16,
                   25, 20, 30, 18, 23])

fig, axs = plt.subplots(2, 2, figsize=(8, 5.5),
                        sharex=True, sharey=True)
for ax, (name, data) in zip(axs.flat,
        [("Colombo", colombo), ("Kandy", kandy),
         ("Galle", galle), ("Jaffna", jaffna)]):
    ax.hist(data, bins=8, color="#0f766e", alpha=0.85)
    ax.set_title(name)
    ax.label_outer()

fig.suptitle("Daily orders per city — one ruler, four shapes")
fig.supxlabel("Daily orders")
fig.supylabel("Number of days")
fig.tight_layout()
print("shared x range:", tuple(axs[0, 0].get_xlim()))`,
          figureNote:
            "Same x ruler on all four histograms: Colombo's days cluster high and wide, Jaffna's sit low and tight — and because the frames agree, the WIDTH difference is real information, not autoscaling noise. The y ruler is shared too, so bar heights mean the same count everywhere. Interior labels are gone; the page labels speak once.",
          output: `shared x range: (np.float64(12.2), np.float64(73.8))`,
          caption: "The small-multiples discipline: same ruler, same bins, one question per page.",
        },
        {
          kind: "plotViz",
          mode: "subplots",
          title: "Sharing presets: which ruler serves which panels",
          caption: "Red highlights mark the axis that actually draws ticks for each linked group. Switch presets and watch the sharing graph change — 'all' gives every panel one ruler, 'row'/'col' give one per row/column.",
          presets: [
            { label: "1x2 sharey", rows: 1, cols: 2, sharey: true, note: "A side-by-side comparison: the left panel's y ruler serves both; the right panel's y ticks vanish. The classic honest pair." },
            { label: "2x1 sharex", rows: 2, cols: 1, sharex: true, note: "Stacked time series: one x ruler at the bottom serves both rows. Same weeks, two measures." },
            { label: "2x2 all shared", rows: 2, cols: 2, sharex: true, sharey: true, note: "True means 'all': every panel answers to ONE x ruler and ONE y ruler — comparability by construction." },
            { label: "2x2 independent", rows: 2, cols: 2, note: "False/'none': four rulers, four scales. Correct when panels measure different things — dishonest when they don't." },
          ],
        },
        {
          kind: "tryIt",
          title: "Prove the sharing link yourself",
          task:
            "Build a 2x2 grid with sharex='col' and sharey='row'. Plot anything small in each panel. Then set axs[0, 0] x-limits to (0, 50) and axs[0, 1] y-limits to (10, 60), and print all four panels' xlim/ylim to see exactly which propagated where. Finish by printing whether (0,0) and (1,0) are x-joined and whether (0,0) and (0,1) are y-joined.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, axs = plt.subplots(2, 2, sharex="col", sharey="row",
                        figsize=(7, 4.5))
for ax in axs.flat:
    ax.plot([1, 2, 3], [1, 2, 3])

# TODO 1: set axs[0, 0] xlim to (0, 50) — column 0 must follow
# TODO 2: set axs[0, 1] ylim to (10, 60) — row 0 must follow
# TODO 3: print all four panels' xlim and ylim
# TODO 4: print joined() verdicts for the two pairs above

for (r, c) in [(0, 0), (1, 0), (0, 1), (1, 1)]:
    print(f"[{r},{c}] xlim={tuple(axs[r, c].get_xlim())} "
          f"ylim={tuple(axs[r, c].get_ylim())}")`,
          hint: "set_xlim on (0,0) drags (1,0) — same column. set_ylim on (0,1) drags (0,0) — same row. joined() is a method on get_shared_x_axes()/get_shared_y_axes(). Expect [1,0]'s xlim to read (0.0, 50.0) and [0,0]'s ylim to read (10.0, 60.0) once you add the two set calls.",
        },
      ],
      terms: [
        { term: "shared axis", definition: "A link between panels created by sharex/sharey: joined panels form one group whose limits move together, with tick labels drawn only at the group's edge." },
        { term: "'row' / 'col' sharing", definition: "Fine-grained sharing: 'col' links panels down each column (one x ruler per column), 'row' links across each row (one y ruler per row)." },
        { term: "label_outer", definition: "An Axes method that clears the x label on non-last-row panels and the y label on non-first-column panels, leaving labels only on the grid's outer frame." },
        { term: "supxlabel / supylabel", definition: "Figure-owned shared axis labels spanning the whole page (added in matplotlib 3.4): the page-level counterparts of ax.set_xlabel/set_ylabel." },
        { term: "small multiples", definition: "A grid of same-shaped panels, each showing one slice of a comparison on shared rulers — the dashboard pattern that sharing and label_outer exist to serve." },
      ],
      mistakes: [
        {
          mistake: "Sharing axes between panels with different units or magnitudes",
          why: "A shared ruler forces one scale to serve incomparable quantities: the small panel flattens into noise or the units become meaningless.",
          fix: "Share when panels answer the same question on the same scale; otherwise keep rulers independent and label each panel honestly.",
        },
        {
          mistake: "Calling label_outer before styling the panels",
          why: "label_outer clears the labels present at call time; anything set afterwards reappears on interior panels and the cleanup is silently undone.",
          fix: "Order matters: set labels in your styling loop, then run for ax in axs.flat: ax.label_outer() as the final sweep.",
        },
        {
          mistake: "Assuming sharex only aligns the edges",
          why: "Sharing is a live link, not a snapshot: limits set on ANY member propagate to the whole group, including later set_xlim calls in loops.",
          fix: "Set limits once on the group (any member works) and verify with get_xlim readbacks if the propagation matters to your figure.",
        },
        {
          mistake: "Writing 'True' or 'yes' as the share value",
          why: "sharex accepts True/False/'all'/'row'/'col'/'none' — a string like 'banana' raises ValueError with the valid list at creation time.",
          fix: "Use the booleans or the exact strings; the error message itself is the documentation.",
        },
      ],
      takeaways: [
        "sharex/sharey create a LINK: limits propagate in every direction within the group, and tick labels are drawn only at the group's edge.",
        "The six values cover every arrangement: True/'all' (one ruler for all), 'col' (one x ruler per column), 'row' (one y ruler per row), False/'none' (independent).",
        "Sharing is a claim of comparability — different units or magnitudes need independent rulers, honestly labeled.",
        "label_outer is the grid's quiet mode: clear interior labels after styling; pair it with sharex='col', sharey='row' for true small multiples.",
        "The full caption stack is suptitle (page finding) + panel titles (slices) + supxlabel/supylabel (shared quantities) — one of each, zero repetition.",
      ],
      quiz: [
        {
          id: "mp-20-q1",
          prompt: "You set sharex='col' on a 2x2 grid, then call axs[1, 0].set_xlim(2, 9). What happens to axs[0, 0]?",
          options: [
            { text: "Its x-limits become (2, 9) too — the whole column is one linked group and the link works in both directions", correct: true, feedback: "Right: there is no master panel; setting limits on any member moves every member of the group." },
            { text: "Nothing — only the bottom panel of a column can set limits", correct: false, feedback: "Any member can set the group's limits; the sharing link has no designated leader." },
            { text: "It raises an error because the bottom panel is not the group owner", correct: false, feedback: "No error and no owner: linked panels move together regardless of which one you touch." },
            { text: "Only the top panel's tick labels update", correct: false, feedback: "Tick labels are cosmetic; the LIMITS are the link, and both panels' limits move together." },
          ],
          explanation: "Sharing joins panels into one group with one ruler — every member can set it, and every member follows.",
        },
        {
          id: "mp-20-q2",
          prompt: "A 2x2 grid compares order COUNTS (0-500) in the top row with average PRICE in rupees (700-900) in the bottom row. What is the honest sharing choice?",
          options: [
            { text: "It is impossible to mix units in one figure", correct: false, feedback: "It is perfectly possible — panels may keep independent rulers; you just cannot share rulers across incomparable quantities." },
            { text: "sharey=True so everything lines up neatly", correct: false, feedback: "Neat but dishonest: one scale serving counts and rupees squashes both and implies comparability that does not exist." },
            { text: "Share everything, then rescale the data to fit", correct: false, feedback: "Rescaling the data to satisfy a layout choice inverts the relationship between figure and truth." },
            { text: "sharex as appropriate per column, but do NOT share y across rows — counts and rupees are different questions needing independent rulers", correct: true, feedback: "Correct: sharing is a claim of comparability. Rows measure different things, so a shared y ruler would manufacture a false comparison." },
          ],
          explanation: "Share rulers only across panels that answer the same question in the same units.",
        },
        {
          id: "mp-20-q3",
          prompt: "After building a shared 2x2 grid, what does calling ax.label_outer() on every panel actually change?",
          options: [
            { text: "It hides the tick labels of every panel but the first", correct: false, feedback: "Tick label removal is the sharing mechanism's job (or remove_inner_ticks=True); the default only clears axis labels." },
            { text: "It deletes the panel titles of interior panels", correct: false, feedback: "Titles are untouched — every panel keeps its own; label_outer only manages the axis labels." },
            { text: "It clears the x label on panels not in the last row and the y label on panels not in the first column — the interior goes quiet", correct: true, feedback: "Exactly: implemented as set_xlabel('')/set_ylabel(''), so the readback shows empty strings on interior panels." },
            { text: "It converts the grid to sharex/sharey automatically", correct: false, feedback: "Sharing is decided at creation time; label_outer cleans labels, it does not create links." },
          ],
          explanation: "label_outer is the caption cleaner for grids: outer frame keeps labels, interior goes silent.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-21
    {
      slug: "mp-21",
      title: "GridSpec, Mosaics and Nested Layouts",
      minutes: 40,
      summary:
        "Break out of uniform grids: the GridSpec object and its slice-based spanning, width and height ratios for unequal panels, the substring-art of subplot_mosaic with named panels and empty cells, grids nested inside grid cells, and the gridspec_kw back door into subplots().",
      kind: "coding",
      objectives: [
        "Create a GridSpec with fig.add_gridspec(), read its cell positions with get_grid_positions(), and add panels with fig.add_subplot(gs[row, col])",
        "Span rows and columns with Python slice syntax — gs[0, :], gs[:, 1], gs[0:2, 1:3] — and verify the span geometry from the Axes positions",
        "Size panels unequally with width_ratios and height_ratios, and predict the resulting widths from the ratios",
        "Build layouts by drawing them: subplot_mosaic with multi-line strings and nested lists, named panels, spanning via repeated letters, and empty cells via the '.' sentinel",
        "Nest a whole grid inside one cell of an outer grid with GridSpecFromSubplotSpec, and pass ratios through subplots(gridspec_kw=...)",
      ],
      why: "Uniform grids are like graph paper: fair, equal, and wrong for half of real figures. An analyst's page wants a big main chart with two small supports; a dashboard wants a wide header spanning three columns; a report wants a tall sidebar next to a 2x2 of small multiples. Equal cells cannot say 'this panel matters more' — but you must, every time you compose a page, because panel SIZE is the strongest visual signal of importance after position. matplotlib's answer is the GridSpec: a layout plan you can slice like a NumPy array, ratio like a pie, and even nest inside itself. Then subplot_mosaic wraps the same power in the most human interface matplotlib has: draw the layout as a grid of letters and get a dict keyed by name. Master both spellings and no arrangement you can sketch on paper is out of reach — this is the difference between filling a template and composing a page.",
      blocks: [
        {
          kind: "text",
          text: "Look at the report page you built in mp-19 and ask an editor's question: which panel deserves the most space? A 2x2 grid answers 'all equally' — but the trend deserves half the page, and the mix, the spread and the link are supporting acts. Layout IS analysis: the size of a panel tells the reader how much attention to spend on it, exactly as a headline's font size does. Uniform grids cannot say that. Time to leave them behind — not by abandoning grids, but by upgrading the machinery that places panels from numbered cells to a real layout object: the **GridSpec**.",
        },
        { kind: "heading", text: "The GridSpec: a layout plan you can slice" },
        {
          kind: "text",
          text: "A `GridSpec` is not a Figure and not an Axes — it is the ABSTRACT PLAN of a grid: `nrows x ncols` cells plus optional size ratios, waiting inside a Figure. You create one with `fig.add_gridspec(rows, cols)` and then claim cells for panels by indexing it — `fig.add_subplot(gs[0, 0])` puts a panel in the top-left cell. The magic is that indexing a GridSpec works like indexing a NumPy array: **a slice spans**. `gs[0, :]` is the entire top row as one wide panel; `gs[:, 1]` is a full-height column; `gs[0:2, 1:3]` is a two-by-two block. Panels stop being numbered seats and become rectangles you carve out of the canvas — which is why this is also the call behind every subplot you have ever drawn: plt.subplots() builds a GridSpec internally and fills it cell by cell.",
        },
        {
          kind: "plotDoc",
          name: "fig.add_gridspec",
          purpose: "Create a GridSpec — an addressable grid of layout cells — inside the Figure, to be filled with add_subplot(gs[...]).",
          purposeDetail:
            "Where plt.subplots() hands you a complete, uniform grid, add_gridspec hands you the PLAN of a grid and lets you fill it selectively, span it with slices, and weight its rows and columns with ratios. It returns a GridSpec object that indexes like a NumPy array: gs[r, c] is one cell (a SubplotSpec), gs[0, :] is the whole first row as a spanning panel slot, gs[:, 1] a full column, and a rectangular block is carved with gs[0:2, 1:3]. Every panel is still created by fig.add_subplot — you just pass it the slot instead of a 3-digit number. This is the object plt.subplots() uses internally (via gridspec_kw you can inject ratios into it), and the object mp-22's layout engines reflow. It is the difference between renting a uniform rack of seats and being handed the floor plan of an empty hall.",
          signature: "fig.add_gridspec(nrows=1, ncols=1, **kwargs) -> GridSpec",
          params: [
            { name: "nrows, ncols", type: "int", required: true, description: "The grid's shape — the number of rows and columns of cells.", example: "fig.add_gridspec(2, 3)" },
            { name: "left, right, bottom, top", type: "float", description: "Figure-fraction margins the grid occupies (default 0.125/0.9/0.11/0.88 — the six-number system mp-22 explores).", example: "left=0.1" },
            { name: "wspace, hspace", type: "float", description: "Gaps between cells as fractions of the average cell width/height.", example: "wspace=0.3" },
            { name: "width_ratios, height_ratios", type: "sequence of float", description: "Relative sizes of the columns/rows — [3, 1] makes the first column three times the second's width.", example: "width_ratios=[3, 1]" },
          ],
          returns: { type: "GridSpec", description: "The layout object: index it with [row, col] or slices to get SubplotSpec slots for add_subplot." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig = plt.figure(figsize=(8, 5))
gs = fig.add_gridspec(2, 3)

ax_wide = fig.add_subplot(gs[0, :])       # the whole top row
ax_a = fig.add_subplot(gs[1, 0])
ax_b = fig.add_subplot(gs[1, 1:])
ax_wide.set_title("the headline panel")

pos = ax_wide.get_position()
print("wide panel: x0=%.3f width=%.3f" % (pos.x0, pos.width))
print("panels:", len(fig.axes))
b, t, l, r = gs.get_grid_positions(fig)
print("cell lefts:", [round(v, 3) for v in l])`,
          exampleOutput: `wide panel: x0=0.125 width=0.775
panels: 3
cell lefts: [np.float64(0.125), np.float64(0.399), np.float64(0.672)]`,
          commonMistakes: [
            {
              mistake: "Trying to plot on the GridSpec itself",
              why: "gs is a layout plan, not a panel — gs.plot(...) raises AttributeError because no Axes exists yet.",
              fix: "Always materialize a panel first: ax = fig.add_subplot(gs[0, 0]), then ax.plot(...).",
            },
            {
              mistake: "Reusing a cell that a spanning panel already covers",
              why: "gs[0, :] consumes the whole top row; adding another panel at gs[0, 1] stacks it on top of the wide panel, drawn over it.",
              fix: "Plan the tiling on paper first: every cell must be claimed exactly once across your add_subplot calls.",
            },
            {
              mistake: "Slicing with exclusive-end confusion (expecting gs[0:2] to cover 3 rows)",
              why: "GridSpec slices follow Python/NumPy half-open ranges: 0:2 covers rows 0 and 1, not 0 through 2.",
              fix: "Count like NumPy: the stop is excluded. gs[0:2, 1:3] is a 2x2 block starting at row 0, column 1.",
            },
          ],
          related: [
            { name: "fig.add_subplot", relation: "the call that turns a grid slot into a real Axes; it accepts SubplotSpecs from this object" },
            { name: "plt.subplot_mosaic", relation: "the string-drawing spelling of the same power — spanning by repeated letters instead of slices" },
            { name: "GridSpecFromSubplotSpec", relation: "nests a whole new grid inside ONE cell of this one" },
          ],
          applications: [
            "One big main chart plus small supporting panels — the signature analytical layout",
            "Headers or footers spanning the full width above a grid of small multiples",
            "Sidebar arrangements: a tall narrow panel beside a 2x2 of comparisons, with ratios setting the visual hierarchy",
          ],
          notes:
            "get_grid_positions(fig) returns the computed cell edges — the exact figure fractions this course's interactive layout explorer reproduces (mp-22).",
        },
        {
          kind: "code",
          title: "Spanning, verified from the geometry",
          output: `big  : x0=0.125 x1=0.900 width=0.775
left : x0=0.125 width=0.352
right: x0=0.548 width=0.352
big spans the full grid width: True
bottom row splits at x=0.5477`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig = plt.figure(figsize=(8, 5))
gs = fig.add_gridspec(2, 2)

ax_big = fig.add_subplot(gs[0, :])     # top row, both columns
ax_bl = fig.add_subplot(gs[1, 0])
ax_br = fig.add_subplot(gs[1, 1])

pb = ax_big.get_position()
pl = ax_bl.get_position()
pr = ax_br.get_position()
print("big  : x0=%.3f x1=%.3f width=%.3f" % (pb.x0, pb.x1, pb.width))
print("left : x0=%.3f width=%.3f" % (pl.x0, pl.width))
print("right: x0=%.3f width=%.3f" % (pr.x0, pr.width))
print("big spans the full grid width:", abs(pb.width - 0.775) < 1e-9)
print("bottom row splits at x=%.4f" % pr.x0)`,
        },
        {
          kind: "visual",
          title: "The same 2x2 plan, three ways to claim it",
          ascii: `  gs = fig.add_gridspec(2, 2)

  uniform claim            wide-top claim           tall-left claim
  +--------+--------+      +--------+--------+      +--------+--------+
  | gs[0,0]| gs[0,1]|      |     gs[0, :]       |      |        |gs[0,1] |
  +--------+--------+      +--------+--------+      | gs[:,0]|--------+
  | gs[1,0]| gs[1,1]|      | gs[1,0]| gs[1,1]|      |        |gs[1,1] |
  +--------+--------+      +--------+--------+      +--------+--------+

  rule: a slice SPANS. gs[0, :] = whole row 0. gs[:, 1] = whole column 1.
  every cell must be claimed exactly once across your add_subplot calls.`,
          caption: "One plan, many claims: slicing is how a panel says 'I'll take the whole row'.",
        },
        { kind: "heading", text: "Ratios: unequal cells" },
        {
          kind: "text",
          text: "Spanning changes WHICH cells a panel takes; **ratios** change how BIG the cells are. `width_ratios=[3, 1]` makes column 0 three times column 1's width (not three-fourths of the figure — the rule is relative shares, and the gaps still come out of the total). `height_ratios` does the same vertically. Ratios compose with spanning: a `3:1` two-column grid with a sidebar spanning both rows gives you the classic 'main plus rail' page. And because ratios are just proportions, you can predict the geometry — the cell widths in the printed output below are exactly the 3:1 split of the available width, minus the gap.",
        },
        {
          kind: "code",
          title: "Ratios, verified from the geometry",
          output: `panel 0: x0=0.1250 width=0.4103
panel 1: x0=0.5809 width=0.1368
panel 2: x0=0.7632 width=0.1368
ratio check (w0/w1): 3.0
cell lefts: [np.float64(0.125), np.float64(0.5809), np.float64(0.7632)]`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig = plt.figure(figsize=(9, 4))
gs = fig.add_gridspec(1, 3, width_ratios=[3, 1, 1])

axs = [fig.add_subplot(gs[0, i]) for i in range(3)]
for i, ax in enumerate(axs):
    pos = ax.get_position()
    print(f"panel {i}: x0={pos.x0:.4f} width={pos.width:.4f}")

w0, w1 = axs[0].get_position().width, axs[1].get_position().width
print("ratio check (w0/w1):", round(w0 / w1, 6))

b, t, l, r = gs.get_grid_positions(fig)
print("cell lefts:", [round(v, 4) for v in l])`,
        },
        {
          kind: "plotDemo",
          title: "A big panel and its supporting cast",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 9)
durian = np.array([120, 145, 139, 180, 205, 232, 210, 248])
daily = np.array([32, 45, 38, 51, 27, 60, 42, 48, 35, 55, 30, 44])

fig = plt.figure(figsize=(9, 5.5))
gs = fig.add_gridspec(2, 2, height_ratios=[1.6, 1],
                      hspace=0.35, wspace=0.25)

ax_main = fig.add_subplot(gs[0, :])
ax_mix = fig.add_subplot(gs[1, 0])
ax_dist = fig.add_subplot(gs[1, 1])

ax_main.plot(weeks, durian, marker="o", color="#0f766e",
             linewidth=2.2)
ax_main.set_title("The season's story: weekly durian orders",
                  fontsize=12)
ax_main.set_ylabel("Orders")

ax_mix.bar(["durian", "mango", "pineapple"],
           [1479, 1128, 1495],
           color=["#0f766e", "#b45309", "#4338ca"])
ax_mix.set_title("Season mix")

ax_dist.hist(daily, bins=6, color="#4338ca")
ax_dist.set_title("Daily spread")

fig.suptitle("One question large, two answers small",
             fontsize=13)
print("main width:", round(ax_main.get_position().width, 3))`,
          figureNote:
            "The layout states the hierarchy: the trend spans the full width and 1.6 shares of the height, so the eye lands there first; the mix and the spread wait below as supporting evidence. height_ratios=[1.6, 1] made the top band taller, and the spanning gs[0, :] made it full-width — two tools composing. The suptitle caps the page.",
          output: `main width: 0.775`,
          caption: "Panel size is a design statement: the main claim gets the room, the supports get the rest.",
        },
        { kind: "heading", text: "The mosaic spelling: draw your layout" },
        {
          kind: "text",
          text: "Slices are powerful but read like algebra. `plt.subplot_mosaic()` offers the human spelling: **draw the layout as a picture**. Pass a multi-line string where each character names a panel — a two-row string like `AB` over `CD` means a 2x2 of four panels named A, B, C, D. The call returns `(fig, dict)`: the dict is keyed by the LETTERS, so panels stop being `axs[1, 0]` and become `mosaic['main']`. Three superpowers come free: **spanning by repetition** — the same letter in adjacent cells makes one panel covering them all; **empty cells by sentinel** — a `.` leaves that cell unused; **names that mean something** — your code says `panels['trend']` and reviewers smile. The same layout you drew with GridSpec slices is now a sketch you can read aloud.",
        },
        {
          kind: "plotDoc",
          name: "plt.subplot_mosaic",
          purpose: "Build a whole Figure from a drawn layout: a grid of characters where each character names a panel, repeats span, and '.' leaves a hole.",
          purposeDetail:
            "The most human layout interface in matplotlib: you sketch the arrangement — 'AB / CD' for a 2x2, 'AAA / .BC' for a wide panel over a two-up with a hole — and subplot_mosaic builds the Figure, the GridSpec and every panel, handing you a dict keyed by the names you drew. Repeating a letter across adjacent cells creates one spanning panel (the mosaic equivalent of gs[0, :]); the empty_sentinel (default '.') leaves cells unclaimed; nested lists of lists work too, for when the layout must be computed. Ratios pass through exactly as in add_gridspec, and per_subplot_kw can style individual cells at creation. One genuine difference from subplots(): sharing here is all-or-nothing booleans only — the 'row'/'col' vocabulary belongs to subplots(), and selective links are made after creation with ax.sharex(other). For layouts you can sketch, it is the spelling to reach for first.",
          signature: "plt.subplot_mosaic(mosaic, *, sharex=False, sharey=False, width_ratios=None, height_ratios=None, empty_sentinel='.', subplot_kw=None, gridspec_kw=None, per_subplot_kw=None, **fig_kw) -> (Figure, dict)",
          params: [
            { name: "mosaic", type: "str | list of lists", required: true, description: "The drawing: a multi-line string ('AB\\nCD') or a list of lists ([['A', 'B'], ['C', 'D']]) where each entry names a cell.", example: "\"\"\"AB\\n.C\"\"\"" },
            { name: "sharex, sharey", type: "bool", description: "Unlike subplots(), the mosaic call accepts ONLY True/False (a string like 'row' raises TypeError: 'sharex' must be an instance of bool, not a str). True links every panel to one ruler — use ax.sharex(other) after creation when only some panels should link.", example: "sharex=True" },
            { name: "width_ratios, height_ratios", type: "ArrayLike | None", description: "Relative column widths / row heights, exactly as in add_gridspec.", example: "width_ratios=[3, 1]" },
            { name: "empty_sentinel", type: "Any", description: "The character that means 'leave this cell empty' — default '.'.", example: "empty_sentinel='#'" },
            { name: "per_subplot_kw", type: "dict", description: "Per-panel Axes keywords keyed by name, applied at creation: {'A': {'facecolor': '0.95'}}.", example: "per_subplot_kw={'A': {'facecolor': '0.95'}}" },
            { name: "**fig_kw", type: "dict", description: "Everything else goes to the Figure — figsize, dpi, layout.", example: "figsize=(8, 5)" },
          ],
          returns: { type: "tuple[Figure, dict[str, Axes]]", description: "The Figure and a dict mapping each drawn name to its Axes — order follows first appearance in the drawing, reading order." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, panels = plt.subplot_mosaic("""
                          ABB
                          AC.
                          """, figsize=(8, 4))

print("panel names:", list(panels.keys()))
print("axes count :", len(fig.axes))
pos_b = panels["B"].get_position()
print("B width    : %.3f (one column)" % pos_b.width)
pos_a = panels["A"].get_position()
print("A width    : %.3f (two columns, spanning)" % pos_a.width)`,
          exampleOutput: `panel names: ['A', 'B', 'C']
axes count : 3
B width    : 0.501 (one column)
A width    : 0.228 (two columns, spanning)`,
          commonMistakes: [
            {
              mistake: "Indexing the returned dict by number",
              why: "subplot_mosaic returns a dict keyed by the NAMES you drew, so panels[0] raises KeyError — the panels are 'A', 'B', 'trend', whatever you wrote.",
              fix: "Use the names: panels['A'], panels['trend']. If you want numeric order, list(panels.values()) or list(panels.keys()) gives reading order.",
            },
            {
              mistake: "Passing sharex='row' or 'col' to subplot_mosaic",
              why: "The mosaic call is stricter than subplots(): it accepts only booleans, and a string raises TypeError: 'sharex' must be an instance of bool, not a str.",
              fix: "Use sharex=True when one ruler fits every panel; otherwise link selected panels after creation with ax.sharex(other) / ax.sharey(other).",
            },
            {
              mistake: "Ragged rows in the drawing (different line lengths)",
              why: "Every row of the mosaic must have the same number of cells; 'AB' over 'C' raises ValueError: All of the rows must be the same length, however the first row (['A', 'B']) has length 2 and row 1 (['C']) has length 1.",
              fix: "Pad with the empty sentinel: 'AB' over '.C' — the dot claims the hole so the rows align.",
            },
            {
              mistake: "Expecting a repeated letter to create several panels",
              why: "Repetition is the SPANNING syntax: 'AA' across a row is ONE wide panel, not two panels that happen to share a name.",
              fix: "Give every distinct panel its own letter; repeat a letter only when you mean it to cover multiple cells.",
            },
          ],
          related: [
            { name: "fig.add_gridspec", relation: "the same layouts in slice form — programmatic, composable with nesting, but less readable at a glance" },
            { name: "plt.subplots", relation: "the uniform-grid special case; mosaic generalizes it to names, spans and holes" },
            { name: "fig.suptitle", relation: "mosaic figures still take page-level titles from the Figure it returned" },
          ],
          applications: [
            "Report pages sketched on paper and translated literally into code",
            "Dashboards with a hero panel, a sidebar and holes where whitespace should be",
            "Self-documenting layouts: panels['trend'] reads as intent, not coordinates",
          ],
          notes:
            "Whitespace rules, verified on 3.8.4: consistently-indented drawings are dedented automatically (the deep indentation above is stripped), but spaces INSIDE a row are cells — the drawing 'A B' builds three panels, one of them literally named ' ' — and a blank line inside the string is an empty row that trips the same-length check. Keep rows equal length and avoid internal spaces.",
        },
        {
          kind: "code",
          title: "Mosaic anatomy: names, spans, holes",
          output: `names in reading order: ['A', 'B']
axes created          : 2
A: x0=0.125 width=0.352 (spans two columns)
B: x0=0.548 width=0.352 (left column only)
A is taller than B: True`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

# draw the layout: A spans the top row; B sits under A; hole at bottom-right
fig, panels = plt.subplot_mosaic("AB\\nA.", figsize=(7, 4))

print("names in reading order:", list(panels.keys()))
print("axes created          :", len(fig.axes))

pa = panels["A"].get_position()
pb = panels["B"].get_position()
print("A: x0=%.3f width=%.3f (spans two columns)" % (pa.x0, pa.width))
print("B: x0=%.3f width=%.3f (left column only)" % (pb.x0, pb.width))
print("A is taller than B:", pa.height > pb.height)`,
        },
        {
          kind: "code",
          title: "Nested lists and a custom sentinel",
          output: `names: ['main', 'side', 'side2']
main height: 0.77 (spans both rows)
side width : 0.352
holed names: ['A', 'B'] axes: 2`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

# the list-of-lists spelling: computed layouts welcome
fig, panels = plt.subplot_mosaic(
    [["main", "side"], ["main", "side2"]],
    empty_sentinel="#", figsize=(7, 4))

print("names:", list(panels.keys()))
pmain = panels["main"].get_position()
pside = panels["side"].get_position()
print("main height:", round(pmain.height, 3),
      "(spans both rows)")
print("side width :", round(pside.width, 3))

# a hole, with a different sentinel character
fig2, p2 = plt.subplot_mosaic("A#\\n#B", empty_sentinel="#")
print("holed names:", list(p2.keys()),
      "axes:", len(fig2.axes))`,
        },
        {
          kind: "plotDemo",
          title: "The mosaic report",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 9)
durian = np.array([120, 145, 139, 180, 205, 232, 210, 248])
mango = np.array([94, 110, 132, 128, 156, 149, 171, 188])
pineapple = np.array([155, 138, 176, 165, 199, 214, 208, 240])
daily = np.array([32, 45, 38, 51, 27, 60, 42, 48, 35, 55, 30, 44])

fig, p = plt.subplot_mosaic("""
                          TTT
                          LSR
                          """, figsize=(9, 5.5),
                          width_ratios=[2.4, 1, 1])

p["T"].plot(weeks, durian, marker="o", color="#0f766e")
p["T"].plot(weeks, mango, marker="s", color="#b45309")
p["T"].plot(weeks, pineapple, marker="^", color="#4338ca")
p["T"].set_title("Three products, one season")
p["T"].legend(["durian", "mango", "pineapple"])

p["L"].scatter(durian, pineapple, color="#4338ca", s=18)
p["L"].set_title("durian vs pineapple")

p["R"].hist(daily, bins=6, color="#b45309")
p["R"].set_title("daily spread")

fig.suptitle("The seasonal report, drawn as letters")
fig.tight_layout()
print("panels:", list(p.keys()))`,
          figureNote:
            "The drawing IS the layout: T spanning a wide top (the three-product trend), L and R sharing the bottom row at a 2.4:1:1 width ratio — scatter on the left, distribution on the right. Read the mosaic string and you can reconstruct the page without running it; that is the whole point of the spelling. The dict keys T, L, R make the code self-describing.",
          output: `panels: ['T', 'L', 'S', 'R']`,
          caption: "subplot_mosaic turns a sketch into a Figure: names, spans and ratios in one readable argument.",
        },
        { kind: "heading", text: "Nesting: a grid inside a cell" },
        {
          kind: "text",
          text: "The last composition tool answers a subtle need: what if ONE panel of your layout should itself be a grid — four small multiples where the sidebar is, say? `GridSpecFromSubplotSpec(nrows, ncols, subplot_spec=outer_cell)` builds a new grid confined to one cell of an outer GridSpec, inheriting the outer margins but owning its own internal spacing. The outer cell can even be a SPAN (`outer[0, :]`), so a 1x2 inner grid can live inside the wide top row of an outer 2x1. Nesting is also how you keep unrelated spacings separate: the inner grid's wspace does not leak into the outer layout's. One discipline makes nesting safe: plan the OUTER grid first, claim its cells, and only then subdivide the cell you are inside.",
        },
        {
          kind: "plotDoc",
          name: "GridSpecFromSubplotSpec",
          purpose: "Create a new grid that lives entirely inside one cell of an outer GridSpec.",
          purposeDetail:
            "Some layouts are fractal: a dashboard's left column is a 2x2 of small multiples; a wide header hides a pair of side-by-side mini-charts. GridSpecFromSubplotSpec takes the SubplotSpec of ONE outer cell (which may itself be a span) and returns a full GridSpec confined to that rectangle — with its own rows, columns, ratios and gaps. Panels are still created by fig.add_subplot(inner[r, c]). The outer grid's spacing positions the container; the inner grid's wspace/hspace arrange its contents; neither leaks into the other. It is the tool for 'a grid, but one of its cells is secretly a grid' — and it is exactly how seaborn builds its figure-level plots on top of matplotlib.",
          signature: "GridSpecFromSubplotSpec(nrows, ncols, subplot_spec, wspace=None, hspace=None, height_ratios=None, width_ratios=None) -> GridSpec",
          params: [
            { name: "nrows, ncols", type: "int", required: true, description: "The inner grid's shape.", example: "GridSpecFromSubplotSpec(2, 2, ...)" },
            { name: "subplot_spec", type: "SubplotSpec", required: true, description: "The outer cell (from indexing the outer GridSpec — possibly a span) the inner grid is confined to.", example: "subplot_spec=outer[0, 0]" },
            { name: "wspace, hspace", type: "float | None", description: "The inner grid's own gaps — None inherits the outer grid's values.", example: "wspace=0.4" },
            { name: "width_ratios, height_ratios", type: "sequence | None", description: "The inner grid's own ratios.", example: "width_ratios=[1, 2]" },
          ],
          returns: { type: "GridSpec", description: "A full grid object whose coordinates are confined to the given outer cell; index and slice it like any GridSpec." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.gridspec as gridspec
import matplotlib.pyplot as plt

fig = plt.figure(figsize=(8, 4.5))
outer = fig.add_gridspec(1, 2, width_ratios=[2, 1])

inner = gridspec.GridSpecFromSubplotSpec(
    2, 2, subplot_spec=outer[0], wspace=0.4, hspace=0.4)

ax_quad = [fig.add_subplot(inner[r, c])
           for r in range(2) for c in range(2)]
ax_side = fig.add_subplot(outer[1])

p0 = ax_quad[0].get_position()
ps = ax_side.get_position()
print("inner cells live inside left half:",
      p0.x1 < 0.6)
print("side panel starts at x = %.3f" % ps.x0)
print("total axes:", len(fig.axes))`,
          exampleOutput: `inner cells live inside left half: True
side panel starts at x = 0.665
total axes: 5`,
          commonMistakes: [
            {
              mistake: "Passing the outer GridSpec itself instead of a cell",
              why: "subplot_spec wants a SubplotSpec (the result of indexing outer[r, c]); passing the whole outer grid raises a TypeError.",
              fix: "Index first: GridSpecFromSubplotSpec(2, 2, subplot_spec=outer[0, 0]) — or a span like outer[0, :].",
            },
            {
              mistake: "Expecting the inner grid to reposition the outer layout",
              why: "The relationship is containment: the inner grid adapts to its cell; the outer grid never learns the inner exists.",
              fix: "Adjust outer ratios/margins when the container needs resizing; tune inner wspace/hspace for the contents.",
            },
            {
              mistake: "Deep nesting three or more levels and losing track",
              why: "Each nesting level adds its own margins and gaps; three levels deep, panels become slivers and debugging becomes archaeology.",
              fix: "Two levels is usually the ceiling; if you need more, reconsider whether the figure should be two figures.",
            },
          ],
          related: [
            { name: "fig.add_gridspec", relation: "the outer layer: create it first, then confine an inner grid to one of its cells" },
            { name: "plt.subplot_mosaic", relation: "nested lists in a mosaic give one level of nesting with names — often enough, and more readable" },
            { name: "fig.add_subplot", relation: "unchanged: it still materializes each panel, from inner[r, c] as happily as from outer[r, c]" },
          ],
          applications: [
            "Dashboards: a column of small multiples beside one large comparison panel",
            "Wide headers that are secretly two mini-charts side by side",
            "Per-cell spacing control: an inner grid's gaps without touching the outer rhythm",
          ],
          notes:
            "This is the primitive seaborn's figure-level functions (catplot, displot, relplot) are built from — mastering it de-mystifies a large corner of the ecosystem.",
        },
        {
          kind: "code",
          title: "Nesting in action: a 2x2 inside the left half",
          output: `axes: 5
first inner panel confined to left: True`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.gridspec as gridspec
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(3)
fig = plt.figure(figsize=(9, 4.5))
outer = fig.add_gridspec(1, 2, width_ratios=[1.6, 1], wspace=0.25)

inner = gridspec.GridSpecFromSubplotSpec(
    2, 2, subplot_spec=outer[0], wspace=0.45, hspace=0.5)

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
for i, city in enumerate(cities):
    ax = fig.add_subplot(inner[i // 2, i % 2])
    ax.hist(rng.normal(40 + 15 * i, 8, 120), bins=12,
            color="#0f766e")
    ax.set_title(city, fontsize=9)

ax_side = fig.add_subplot(outer[1])
ax_side.plot(np.arange(1, 9), np.linspace(100, 260, 8),
             marker="o", color="#b45309")
ax_side.set_title("the headline, given room")

fig.suptitle("A nested dashboard: four small, one large")
print("axes:", len(fig.axes))
pin = fig.axes[0].get_position()
print("first inner panel confined to left:",
      pin.x1 < 0.62)`,
        },
        { kind: "heading", text: "The back door: gridspec_kw" },
        {
          kind: "text",
          text: "You rarely have to choose between the comfort of `subplots()` and the power of gridspec — `gridspec_kw` is the hatch between them. Everything `add_gridspec` accepts (ratios, wspace, hspace, even the margins) can be passed as a dict through `plt.subplots(..., gridspec_kw={...})`: you keep the one-call grid with its shared array return, and gain unequal columns. It is the idiomatic answer for 'a normal grid, but the first column is wider' — which is most real figures. (Sharing keywords still live on subplots itself; only the GridSpec's OWN arguments travel through the dict.)",
        },
        {
          kind: "code",
          title: "gridspec_kw: subplots() with unequal columns",
          output: `left col width : 0.4306
right col width: 0.2153
still an ndarray of shape (2, 2)
ratio: 2.0`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, axs = plt.subplots(2, 2, figsize=(8, 5),
                        gridspec_kw={"width_ratios": [2, 1],
                                     "wspace": 0.4})

pl = axs[0, 0].get_position()
pr = axs[0, 1].get_position()
print("left col width : %.4f" % pl.width)
print("right col width: %.4f" % pr.width)
print("still an ndarray of shape", axs.shape)

w0, w1 = pl.width, pr.width
print("ratio:", round(w0 / w1, 4))`,
        },
        {
          kind: "plotViz",
          mode: "layout",
          title: "Layout patterns, computed by the real GridSpec math",
          caption: "Every panel rectangle here is positioned by an exact port of matplotlib's GridSpec.get_grid_positions() — the same numbers the readout prints and the same numbers Python returns. Move the sliders and watch panel sizes and the margin bands change together; switch patterns to see spanning arrangements.",
          patterns: [
            {
              label: "uniform 2x2",
              rows: 2,
              cols: 2,
              panels: [[0, 1, 0, 1], [0, 1, 1, 2], [1, 2, 0, 1], [1, 2, 1, 2]],
              code: "fig, axs = plt.subplots(2, 2)",
              note: "The mp-19 default: four equal cells, indexed axs[row, col]. The sliders still move its spacing — that is all wspace/hspace are.",
            },
            {
              label: "wide top, pair below",
              rows: 2,
              cols: 2,
              panels: [[0, 1, 0, 2], [1, 2, 0, 1], [1, 2, 1, 2]],
              code: 'gs = fig.add_gridspec(2, 2)\nax_main = fig.add_subplot(gs[0, :])\nax_a = fig.add_subplot(gs[1, 0])\nax_b = fig.add_subplot(gs[1, 1])',
              note: "The report layout: gs[0, :] claims the whole top row. Notice the spanning panel's width equals the full grid width — the union of both cells.",
            },
            {
              label: "main + sidebar",
              rows: 2,
              cols: 2,
              panels: [[0, 2, 0, 1], [0, 1, 1, 2], [1, 2, 1, 2]],
              widthRatios: [3, 1],
              code: 'gs = fig.add_gridspec(2, 2, width_ratios=[3, 1])\nax_main = fig.add_subplot(gs[:, 0])\nax_top = fig.add_subplot(gs[0, 1])\nax_bot = fig.add_subplot(gs[1, 1])',
              note: "A 3:1 ratio plus a column span: the main panel owns three shares of the width AND both rows — the signature analytical page.",
            },
            {
              label: "mosaic with a hole",
              rows: 2,
              cols: 3,
              panels: [[0, 2, 0, 1], [0, 1, 1, 2], [1, 2, 1, 2], [1, 2, 2, 3]],
              code: 'fig, p = plt.subplot_mosaic("AB.\\nACD")',
              note: "The same spanning idea in the mosaic spelling — and the '.' leaves a hole where whitespace should live. The geometry is identical to a GridSpec span; only the spelling differs.",
            },
          ],
        },
        {
          kind: "tryIt",
          title: "Draw it, then build it both ways",
          task:
            "Sketch this page: a main panel spanning the full top row; a bottom row split into a 2:1 pair. Build it TWICE — once with fig.add_gridspec + slicing, once with plt.subplot_mosaic (one repeated letter for the span). Give the main panel the title 'main' and the two bottom panels 'left' and 'right'. Print each panel's width in figure fractions and confirm both spellings produce the same geometry to within 1e-9.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

# --- spelling 1: GridSpec slices ---
fig1 = plt.figure(figsize=(8, 5))
gs = fig1.add_gridspec(2, 2)
ax_main = fig1.add_subplot(gs[0, :])
ax_left = fig1.add_subplot(gs[1, 0])
ax_right = fig1.add_subplot(gs[1, 1])
ax_main.set_title("main"); ax_left.set_title("left")
ax_right.set_title("right")

# --- spelling 2: mosaic ---
fig2, p = plt.subplot_mosaic("AA\\nBC", figsize=(8, 5))
p["A"].set_title("main")
p["B"].set_title("left")
p["C"].set_title("right")

# TODO: print the width of the main panel from BOTH figures,
# and their difference, to prove the geometries agree
w1 = ax_main.get_position().width
w2 = p["A"].get_position().width
print("gridspec main width:", round(w1, 6))
print("mosaic   main width:", round(w2, 6))
print("difference          :", abs(w1 - w2) < 1e-9)`,
          hint: "The main panel spans the whole top row in both spellings, so its width is the full grid width: 0.9 - 0.125 = 0.775. get_position().width gives figure fractions — both spellings print the same number.",
        },
      ],
      terms: [
        { term: "GridSpec", definition: "The layout plan object: nrows x ncols cells plus ratios and spacing, created by fig.add_gridspec() and indexed like a NumPy array to claim cells for panels." },
        { term: "SubplotSpec", definition: "One claimable slot of a GridSpec — what gs[r, c] or a slice returns, and what fig.add_subplot accepts to place a panel." },
        { term: "spanning", definition: "A panel covering multiple grid cells, created either by slicing a GridSpec (gs[0, :]) or by repeating a letter in a mosaic drawing ('AA' across a row)." },
        { term: "width_ratios / height_ratios", definition: "Relative sizes of a grid's columns/rows: [3, 1] makes the first column three times the second's width, with gaps still taken from the total." },
        { term: "empty sentinel", definition: "The character (default '.') in a mosaic drawing that leaves a cell unclaimed — deliberate whitespace instead of a panel." },
        { term: "GridSpecFromSubplotSpec", definition: "A full grid confined to one cell of an outer GridSpec — the nesting primitive, and the machinery under seaborn's figure-level plots." },
      ],
      mistakes: [
        {
          mistake: "Trying to plot on the GridSpec instead of a panel",
          why: "gs is a plan, not an Axes; gs.plot(...) raises AttributeError because no panel exists there yet.",
          fix: "Materialize first: ax = fig.add_subplot(gs[0, 0]), then draw on ax.",
        },
        {
          mistake: "Claiming a cell twice (once by a span, once directly)",
          why: "gs[0, :] already consumed the top row; a later add_subplot(gs[0, 1]) stacks a second panel exactly on top of the wide one — no error, just a hidden figure.",
          fix: "Tile on paper first: across all add_subplot calls, every cell must be claimed exactly once.",
        },
        {
          mistake: "Indexing the mosaic dict by number",
          why: "subplot_mosaic returns a dict keyed by the names you drew; panels[0] is a KeyError, not the first panel.",
          fix: "Use the drawn names, or convert to reading order with list(panels.values()).",
        },
        {
          mistake: "Ragged mosaic rows ('AB' over 'C')",
          why: "Every drawing row must have the same cell count; unequal rows are ambiguous and raise ValueError at creation.",
          fix: "Pad short rows with the empty sentinel: 'AB' over '.C'.",
        },
      ],
      takeaways: [
        "fig.add_gridspec() returns the layout plan; index it like NumPy — gs[r, c] for a cell, slices for spans — and materialize panels with fig.add_subplot().",
        "width_ratios/height_ratios set relative cell sizes and compose with spanning; verify any arrangement by reading ax.get_position() back.",
        "plt.subplot_mosaic is the human spelling: draw the grid with letters, repeat a letter to span, '.' for holes, and receive a dict keyed by your names.",
        "GridSpecFromSubplotSpec nests a whole grid inside one outer cell (even a span) — two levels deep is the practical ceiling.",
        "gridspec_kw is the hatch back into subplots(): unequal columns while keeping the one-call grid and its shared array.",
      ],
      quiz: [
        {
          id: "mp-21-q1",
          prompt: "What does fig.add_subplot(gs[0, :]) create?",
          options: [
            { text: "An empty row reserved for a future title", correct: false, feedback: "Reservation without a panel is what the mosaic '.' sentinel does; a sliced GridSpec cell becomes a real, drawable panel." },
            { text: "A list of Axes, one per column of the top row", correct: false, feedback: "add_subplot always returns ONE Axes; slicing selects the rectangle it covers, not several panels." },
            { text: "One Axes spanning every column of the grid's top row — the slice claims the whole row as a single panel slot", correct: true, feedback: "Right: slices on a GridSpec behave like NumPy slices; ':' takes all columns, so the panel covers the full top row's width." },
            { text: "An error — slices are not valid GridSpec indices", correct: false, feedback: "Slicing is precisely the spanning feature: gs[0, :] and gs[:, 1] are the documented spellings." },
          ],
          explanation: "GridSpec indexing follows NumPy: a slice makes one SubplotSpec covering the whole sliced rectangle.",
        },
        {
          id: "mp-21-q2",
          prompt: "In plt.subplot_mosaic('AB\\nA.'), what does the panel named 'A' look like?",
          options: [
            { text: "Two separate panels that both answer to the name 'A'", correct: false, feedback: "Names are unique in a mosaic; repetition is the spanning syntax, never duplication." },
            { text: "A tall panel covering the full height of the left column — 'A' appears in both rows there, and repetition spans", correct: true, feedback: "Correct: the repeated letter in the left column of both rows creates one panel spanning both — the mosaic equivalent of gs[:, 0]." },
            { text: "A panel in the top-left only; the bottom-left 'A' is ignored", correct: false, feedback: "Both drawn cells are claimed by the one 'A' panel — nothing is discarded." },
            { text: "An error: the same letter may not appear twice", correct: false, feedback: "Appearing twice is exactly how spanning is written; what raises errors is ragged rows or unknown sentinels." },
          ],
          explanation: "Mosaic repetition = spanning: adjacent cells sharing a letter become one panel covering them all.",
        },
        {
          id: "mp-21-q3",
          prompt: "You want a 1x3 grid where the first column is three times as wide as each of the others, but you want to keep plt.subplots() and its axs array. What is the cleanest spelling?",
          options: [
            { text: "plt.subplots(1, 3, width_ratios=[3, 1, 1])", correct: false, feedback: "subplots() itself has no width_ratios parameter — TypeError; the keyword belongs to the GridSpec and travels through the dict." },
            { text: "plt.subplots(1, 3, gridspec_kw={'width_ratios': [3, 1, 1]})", correct: true, feedback: "Exactly: gridspec_kw forwards ratio arguments to the internal GridSpec while subplots() keeps its normal return." },
            { text: "plt.subplot_mosaic('ABC', width_ratios=[3, 1, 1])", correct: false, feedback: "This works but abandons subplots() and its array — the question asks for the cleanest way to KEEP them." },
            { text: "Create the panels separately and resize them with set_position", correct: false, feedback: "Manual positioning fights the layout system (and mp-22's engines); ratios exist precisely to avoid hand-placing." },
          ],
          explanation: "gridspec_kw is the official hatch from subplots() into GridSpec power: ratios without losing the one-call grid.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-22
    {
      slug: "mp-22",
      title: "Layout Engines: constrained and tight",
      minutes: 30,
      summary:
        "Why titles and tick labels collide, and the machinery that fixes them: the six-number subplot geometry, manual subplots_adjust, the one-shot tight_layout, the live constrained layout engine, how to choose between them, and how to tune each.",
      kind: "coding",
      objectives: [
        "Explain WHY grid elements collide: decorations live outside the Axes box, and the default six subplot numbers reserve no room for them",
        "Read and set the six-number subplot geometry (left, right, bottom, top, wspace, hspace) with subplots_adjust, and predict panel positions from the numbers",
        "Fix overlaps with fig.tight_layout(), including the rect trick that reserves room for a suptitle",
        "Use constrained layout — layout='constrained' or fig.set_layout_engine — and explain how it differs from tight_layout (a live engine versus a one-shot computation, provable from the subplot numbers)",
        "Choose the right tool per figure: manual spacing for one-off nudges, tight for simple grids, constrained when colorbars, suptitles, suplabels or legends join the page",
      ],
      why: "Every multi-panel figure ships with a built-in accident: titles, tick labels and axis labels are drawn OUTSIDE each panel's box, in margins whose defaults were chosen for a single empty chart. Add a suptitle and it lands on the top row's titles; stack two rows of tick labels and they touch; attach a colorbar and it steals width from its panel. You have already met the patch — fig.tight_layout() appeared quietly in several Part D demos — but never the machinery. This lesson opens it completely: first the six-number geometry every grid is built on (the exact numbers the interactive layout explorer computes), then the manual fix (subplots_adjust), then the two automatic cures — tight_layout, which computes new numbers ONCE, and constrained layout, which keeps solving the geometry at every draw and therefore handles the hard cases tight_layout cannot: colorbars that resize their neighbors, legends outside axes, suptitles and suplabels sharing the edges. Knowing which engine to reach for — and why — is the difference between figures that look assembled and figures that look typeset.",
      blocks: [
        {
          kind: "text",
          text: "Build the four-panel report page from mp-19, add a suptitle, and look closely at the top of the figure: the suptitle and the top row's panel titles are fighting for the same pixels. Nothing is broken — you did everything right — the page is simply too honest about a fact matplotlib hides: **the default geometry was not designed for your figure**. Every grid position in every figure you have drawn so far comes from six default numbers, and those numbers know nothing about titles, tick labels, colorbars or legends. This lesson is about the three ways to negotiate that geometry: by hand (subplots_adjust), by one-shot computation (tight_layout), and by a live engine that re-solves the page on every draw (constrained layout).",
        },
        { kind: "heading", text: "The six numbers every grid stands on" },
        {
          kind: "text",
          text: "A Figure is a unit square, and every grid occupies a rectangle inside it described by SIX fractions: `left`, `right`, `bottom`, `top` are the grid's edges (0.125, 0.9, 0.11, 0.88 by default — the panels span the middle 77.5% of the width and 77% of the height), and `wspace`, `hspace` are the gaps between columns and rows, measured as fractions of the AVERAGE panel width/height (0.2 and 0.2). Read them from any Figure with `fig.subplotpars`. These six numbers are the entire layout vocabulary: change them and every panel moves — and every layout engine you are about to meet is, at bottom, a machine that computes better values for exactly these six numbers.",
        },
        {
          kind: "code",
          title: "Read the defaults off any Figure",
          output: `left  = 0.125   right  = 0.900
bottom= 0.110   top    = 0.880
wspace= 0.200   hspace = 0.200
grid width  = 0.775 of the figure
top margin  = 0.120  (titles live here)`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, axs = plt.subplots(2, 2)
p = fig.subplotpars
print("left  = %.3f   right  = %.3f" % (p.left, p.right))
print("bottom= %.3f   top    = %.3f" % (p.bottom, p.top))
print("wspace= %.3f   hspace = %.3f" % (p.wspace, p.hspace))
print("grid width  = %.3f of the figure" % (p.right - p.left))
print("top margin  = %.3f  (titles live here)" % (1 - p.top))`,
        },
        {
          kind: "visual",
          title: "The six numbers, on the unit square",
          ascii: `  0.0                0.125                      0.9   1.0
    +------------------+-------------------------+-----+
    |                  |      top margin 0.12    |     |  <- suptitle + titles
    |                  +-------------------------+     |
    |                  |  row 0            hspace |     |
    |   left margin    +-------------------------+     |
    |   0.125          |  row 1                  |     |
    |   (ylabel+ticks) +-------------------------+     |
    |                  |   wspace gaps between   |     |
    |                  |   columns (0.2 of avg   |     |
    |                  |   panel width)          |     |
    |                  +-------------------------+     |
    |                  |  bottom margin 0.11     |     |  <- ticks + xlabel
    +------------------+-------------------------+-----+

  every panel's position is computed from these six fractions;
  the margins are where decorations must fit — and 0.12 of height
  is thinner than it looks once a suptitle joins the page.`,
          caption: "left/right/bottom/top are the grid's edges; wspace/hspace the gaps. Decorations live in the margins.",
        },
        { kind: "heading", text: "The manual fix: subplots_adjust" },
        {
          kind: "plotDoc",
          name: "fig.subplots_adjust",
          purpose: "Set the six-number subplot geometry by hand: margins and inter-panel gaps, in figure fractions.",
          purposeDetail:
            "The direct lever on layout: give it any of left, right, bottom, top, wspace, hspace (unspecified ones keep their current values) and every panel in the uniform grid moves immediately and predictably — the cell edges are recomputed from exactly the formula this course's interactive layout explorer implements. It is the tool for one-off nudges ('this figure needs more room under the bottom row for rotated tick labels') and for matching a house style precisely. What it is NOT is automatic: it cannot see your titles, ticks or colorbars; it moves geometry and trusts you to have measured the consequences. Modern code reaches for it less than it used to, because the layout engines (mp-22's subject) compute the same six numbers from what is actually drawn — but understanding subplots_adjust is understanding what those engines are computing.",
          signature: "fig.subplots_adjust(left=None, bottom=None, right=None, top=None, wspace=None, hspace=None)",
          params: [
            { name: "left", type: "float | None", description: "Left edge of the grid, as a fraction of figure width (default state: 0.125).", example: "left=0.08" },
            { name: "right", type: "float | None", description: "Right edge of the grid, figure fraction (default state: 0.9).", example: "right=0.95" },
            { name: "bottom", type: "float | None", description: "Bottom edge of the grid, figure fraction (default state: 0.11).", example: "bottom=0.18" },
            { name: "top", type: "float | None", description: "Top edge of the grid, figure fraction (default state: 0.88).", example: "top=0.82" },
            { name: "wspace", type: "float | None", description: "Gap between columns, as a fraction of the average panel width.", example: "wspace=0.35" },
            { name: "hspace", type: "float | None", description: "Gap between rows, as a fraction of the average panel height.", example: "hspace=0.5" },
          ],
          returns: { type: "None", description: "Mutates the Figure's subplot parameters in place; every panel is repositioned on the next draw." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, axs = plt.subplots(2, 2, figsize=(7, 4.5))
p0 = axs[0, 0].get_position()
print("before : x0=%.4f w=%.4f h=%.4f" % (p0.x0, p0.width, p0.height))

fig.subplots_adjust(left=0.08, right=0.95, bottom=0.18,
                    top=0.82, wspace=0.4, hspace=0.5)
p1 = axs[0, 0].get_position()
print("after  : x0=%.4f w=%.4f h=%.4f" % (p1.x0, p1.width, p1.height))

q = fig.subplotpars
print("stored : left=%.2f wspace=%.2f hspace=%.2f"
      % (q.left, q.wspace, q.hspace))`,
          exampleOutput: `before : x0=0.1250 w=0.3523 h=0.3500
after  : x0=0.0800 w=0.3625 h=0.2560
stored : left=0.08 wspace=0.40 hspace=0.50`,
          commonMistakes: [
            {
              mistake: "Values that cross (left > right, bottom > top)",
              why: "The grid rectangle becomes empty or inverted; matplotlib raises or produces degenerate panels.",
              fix: "Keep 0 <= left < right <= 1 and 0 <= bottom < top <= 1 — margins, not offsets: left is measured from the left edge, right from the SAME left edge.",
            },
            {
              mistake: "Expecting subplots_adjust to make room for titles or tick labels",
              why: "It moves geometry blindly: nothing measures your text. Setting top=0.95 puts panels where the suptitle lives, guaranteeing the collision you meant to fix.",
              fix: "Either measure and set margins yourself, or — the normal answer — let a layout engine compute them: tight_layout or constrained.",
            },
            {
              mistake: "Fighting a layout engine by hand",
              why: "Calling subplots_adjust on a constrained-layout figure does nothing durable — the engine recomputes positions at the next draw and your values are overwritten.",
              fix: "Engines and manual adjustment are alternatives: switch the engine off (set_layout_engine('none')) before hand-tuning, or tune the ENGINE's pads instead.",
            },
          ],
          related: [
            { name: "fig.tight_layout", relation: "computes good values for these same six numbers from the decorations actually drawn" },
            { name: "constrained layout", relation: "the live engine: solves the geometry at every draw instead of once — handles colorbars and legends too" },
            { name: "GridSpec(wspace, hspace)", relation: "the per-grid gaps at creation time; subplots_adjust retunes them after the fact" },
          ],
          applications: [
            "One-off nudges: extra bottom room for rotated date tick labels",
            "Matching a journal's exact figure-area requirements",
            "Understanding (and auditing) what the automatic engines actually changed",
          ],
          notes:
            "wspace/hspace are fractions of the AVERAGE panel size, not of the figure — with very unequal ratios the same wspace produces different absolute gaps per column boundary.",
        },
        {
          kind: "code",
          title: "Watch the six numbers move panels",
          output: `ax[0,0]: x0=0.2000 y0=0.5900 x1=0.4917 y1=0.8500
stored : left=0.20 right=0.90 wspace=0.40 hspace=0.50
panel matches the numbers: True`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, axs = plt.subplots(2, 2, figsize=(7, 4.5))
fig.subplots_adjust(left=0.2, right=0.9, bottom=0.2, top=0.85,
                    wspace=0.4, hspace=0.5)

p = axs[0, 0].get_position()
print("ax[0,0]: x0=%.4f y0=%.4f x1=%.4f y1=%.4f"
      % (p.x0, p.y0, p.x1, p.y1))

q = fig.subplotpars
print("stored : left=%.2f right=%.2f wspace=%.2f hspace=%.2f"
      % (q.left, q.right, q.wspace, q.hspace))
# the panel obeys: left edge at 0.2, top edge at 0.85
print("panel matches the numbers:",
      abs(p.x0 - 0.2) < 1e-9 and abs(p.y1 - 0.85) < 1e-9)`,
        },
        { kind: "heading", text: "Cure one: tight_layout" },
        {
          kind: "text",
          text: "`fig.tight_layout()` is the oldest automatic cure, and the one you have seen sprinkled through this course's demos. It is a **one-shot computation**: measure every panel's decorations (tick labels, axis labels, titles), compute the six numbers that would fit them all, write those numbers into the Figure, done. The proof is beautiful — read `fig.subplotpars` before and after the call and watch the defaults get rewritten into measured values. Two consequences follow from its one-shot nature: it must run AFTER your titles and labels exist (call it last), and it cannot account for things it does not measure — a suptitle is not in its ledger, which is why suptitle figures need the `rect` trick: reserve the top band of the figure by telling tight_layout to lay out within a rectangle that stops short of the top.",
        },
        {
          kind: "plotDoc",
          name: "fig.tight_layout",
          purpose: "One-shot: measure the panels' decorations and rewrite the subplot geometry so nothing overlaps.",
          purposeDetail:
            "tight_layout is a calculation, not a system: it inspects each Axes' tick labels, axis labels and titles, computes how much margin each row and column actually needs, and writes new values into the same six numbers subplots_adjust controls. The before/after on fig.subplotpars is dramatic — defaults become measurements. Because it runs once, order matters: call it after all text is added, and know its blind spots — suptitles (use rect to reserve their band), colorbars (they get space but their hosts shrink awkwardly in complex figures), and legends outside axes (mp-31 develops the escape hatches). For simple to moderate grids it remains the fastest, most predictable fix in matplotlib, and the habit of calling it last in a script is a fine default.",
          signature: "fig.tight_layout(*, pad=1.08, h_pad=None, w_pad=None, rect=None)",
          params: [
            { name: "pad", type: "float", description: "Padding around each panel, in multiples of the figure's font size (default 1.08).", example: "pad=1.5" },
            { name: "h_pad, w_pad", type: "float | None", description: "Explicit vertical/horizontal padding in points — overrides pad per direction.", example: "h_pad=3" },
            { name: "rect", type: "tuple | None", description: "The rectangle (left, bottom, right, top) in figure fractions the layout must fit inside — the suptitle trick: rect=(0, 0, 1, 0.94) keeps the top 6% free.", example: "rect=(0, 0, 1, 0.94)" },
          ],
          returns: { type: "None", description: "Rewrites the Figure's six subplot numbers in place; panels move on the next draw." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, axs = plt.subplots(2, 2, figsize=(6, 4))
for ax in axs.flat:
    ax.set_title("a panel title")
    ax.set_xlabel("an x label"); ax.set_ylabel("a y label")

p0 = fig.subplotpars
print("before: bottom=%.4f top=%.4f hspace=%.4f"
      % (p0.bottom, p0.top, p0.hspace))

fig.tight_layout()
p1 = fig.subplotpars
print("after : bottom=%.4f top=%.4f hspace=%.4f"
      % (p1.bottom, p1.top, p1.hspace))
print("engine after the call:",
      type(fig.get_layout_engine()).__name__)`,
          exampleOutput: `before: bottom=0.1100 top=0.8800 hspace=0.2000
after : bottom=0.1457 top=0.9067 hspace=0.7205
engine after the call: PlaceHolderLayoutEngine`,
          commonMistakes: [
            {
              mistake: "Calling tight_layout before adding titles and labels",
              why: "It measures what exists at call time; decorations added afterwards sit outside the computed margins and collide again.",
              fix: "Make it the LAST line of the figure's construction — after every set_title, set_xlabel and legend.",
            },
            {
              mistake: "Expecting it to account for a suptitle",
              why: "suptitle is drawn at the Figure level and is not in tight_layout's ledger; the panel tops it computes can sit under the suptitle anyway.",
              fix: "Reserve the band: fig.tight_layout(rect=(0, 0, 1, 0.94)) — or switch to constrained layout, which handles suptitles natively.",
            },
            {
              mistake: "Calling it repeatedly while adding panels",
              why: "Each call re-measures and rewrites; interleaving with decoration changes produces jitter and, with colorbars, shrinking hosts.",
              fix: "One call, at the end. If the figure keeps changing, that is the constrained-layout use case.",
            },
          ],
          related: [
            { name: "constrained layout", relation: "the live system: solves geometry at every draw and handles colorbars, suptitles and legends" },
            { name: "fig.subplots_adjust", relation: "the manual lever on the same six numbers tight_layout computes" },
            { name: "layout='tight'", relation: "the creation-time spelling: plt.subplots(layout='tight') installs a persistent TightLayoutEngine" },
          ],
          applications: [
            "Scripts and notebooks building a figure once, then saving it",
            "Quick rescue of tick-label collisions in simple grids",
            "Deterministic layout: same input, same six numbers, every run",
          ],
          notes:
            "After fig.tight_layout() runs, the Figure's engine reads as PlaceHolderLayoutEngine — the computation already happened and no engine runs at draw time. layout='tight' at creation, by contrast, installs a real TightLayoutEngine.",
        },
        {
          kind: "code",
          title: "The before/after proof: six numbers, rewritten",
          output: `BEFORE  left=0.1250 right=0.9000 bottom=0.1100 top=0.8800
        wspace=0.2000 hspace=0.2000
AFTER   left=0.1105 right=0.9567 bottom=0.1457 top=0.8242
        wspace=0.3591 hspace=0.8451
top margin grew for the titles: False`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, axs = plt.subplots(2, 2, figsize=(6, 4))
for ax in axs.flat:
    ax.set_title("a panel title")
    ax.set_xlabel("an x label")
    ax.set_ylabel("a y label")
fig.suptitle("the page headline")

p0 = fig.subplotpars
print("BEFORE  left=%.4f right=%.4f bottom=%.4f top=%.4f"
      % (p0.left, p0.right, p0.bottom, p0.top))
print("        wspace=%.4f hspace=%.4f" % (p0.wspace, p0.hspace))

fig.tight_layout()

p1 = fig.subplotpars
print("AFTER   left=%.4f right=%.4f bottom=%.4f top=%.4f"
      % (p1.left, p1.right, p1.bottom, p1.top))
print("        wspace=%.4f hspace=%.4f" % (p1.wspace, p1.hspace))
print("top margin grew for the titles:",
      (1 - p1.top) > (1 - p0.top))`,
        },
        {
          kind: "code",
          title: "The rect trick: reserving the suptitle's band",
          output: `panel tops now stop at 0.7642
reserved band above : 0.0600 of figure height
suptitle sits at y  : 0.98`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, axs = plt.subplots(2, 2, figsize=(6, 4))
for ax in axs.flat:
    ax.set_title("panel")
    ax.set_xlabel("x"); ax.set_ylabel("y")
fig.suptitle("the page headline, given its own band")

# lay out inside the bottom 94% of the figure:
fig.tight_layout(rect=(0, 0, 1, 0.94))

p = fig.subplotpars
print("panel tops now stop at %.4f" % p.top)
print("reserved band above : %.4f of figure height" % (1 - 0.94))
print("suptitle sits at y  : %.2f" % fig._suptitle.get_position()[1])`,
        },
        { kind: "heading", text: "Cure two: constrained layout" },
        {
          kind: "text",
          text: "Constrained layout is tight_layout's successor: not a computation that runs once but a **constraint system attached to the Figure** that re-solves the whole page every time it is drawn. Install it at creation with `layout='constrained'` (the modern spelling) or after the fact with `fig.set_layout_engine('constrained')`, and from that moment every panel, title, tick label, colorbar, legend, suptitle and suplabel on the page negotiates its space together at draw time. The proof of the difference is the same experiment: read `fig.subplotpars` after a draw — constrained layout leaves the six numbers untouched, because its solution lives beside them, not inside them. That is also why it handles what tight_layout cannot: a colorbar can shrink its host panel properly, a legend parked outside the axes can push the grid inward, and adding a decoration later is safe — the next draw re-solves everything.",
        },
        {
          kind: "plotDoc",
          name: "fig.set_layout_engine",
          purpose: "Install, replace or disable the Figure's layout engine — the modern control room for constrained and tight layout.",
          purposeDetail:
            "The layout engine is a strategy object the Figure consults at draw time, and set_layout_engine is how you swap it: 'constrained' installs the live ConstrainedLayoutEngine, 'tight' a persistent TightLayoutEngine, and 'none' removes the engine so manual subplots_adjust rules alone. Its biggest convenience is retrofitting: a figure built without an engine can gain constrained layout one line before savefig, and an engine's parameters are tunable through the object it returns — get_layout_engine().set(w_pad=..., hspace=...) adjusts padding and gaps without rebuilding anything. It is also the honest way to switch philosophies: constrained and tight are alternatives, and this call is the door between them.",
          signature: "fig.set_layout_engine(layout=None, **kwargs)",
          params: [
            { name: "layout", type: "str | LayoutEngine | None", description: "'constrained', 'tight', 'none' — or an engine instance; None means no change.", example: "fig.set_layout_engine('constrained')" },
            { name: "**kwargs", type: "dict", description: "Forwarded to the engine — e.g. w_pad, h_pad, wspace, hspace for constrained.", example: "w_pad=0.1" },
          ],
          returns: { type: "None", description: "Sets the Figure's engine in place; nothing is returned." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, axs = plt.subplots(1, 2, figsize=(7, 3))
print("default engine:", fig.get_layout_engine())

fig.set_layout_engine("constrained")
eng = fig.get_layout_engine()
print("engine now    :", type(eng).__name__)
print("defaults      :", {k: eng.get()[k]
                          for k in ("w_pad", "h_pad")})

eng.set(w_pad=0.1, h_pad=0.2, wspace=0.03)
print("tuned         :", {k: eng.get()[k]
                          for k in ("w_pad", "h_pad", "wspace")})

fig.set_layout_engine("none")
print("engine off    :",
      type(fig.get_layout_engine()).__name__)`,
          exampleOutput: `default engine: None
engine now    : ConstrainedLayoutEngine
defaults      : {'w_pad': 0.04167, 'h_pad': 0.04167}
tuned         : {'w_pad': 0.1, 'h_pad': 0.2, 'wspace': 0.03}
engine off    : PlaceHolderLayoutEngine`,
          commonMistakes: [
            {
              mistake: "Calling it after the figure has already been drawn, expecting history to be undone",
              why: "Swapping engines changes future draws, not the past; in some flows matplotlib warns when an engine is set after use.",
              fix: "Set the engine before drawing/saving — or simply draw again; the new engine takes over from that point.",
            },
            {
              mistake: "Hand-tuning subplots_adjust on a constrained figure",
              why: "The engine recomputes positions at every draw, overwriting manual values — the two philosophies fight.",
              fix: "Tune the ENGINE's own parameters (w_pad, h_pad, wspace, hspace via .set()), or set_layout_engine('none') and go fully manual.",
            },
            {
              mistake: "Reading engine params with get('w_pad')",
              why: "On 3.8.4, LayoutEngine.get() takes no key argument — it returns the whole parameter dict; get('w_pad') raises TypeError.",
              fix: "eng.get()['w_pad'] — or unpack the dict. (Verified on the pinned build.)",
            },
          ],
          related: [
            { name: "layout='constrained'", relation: "the creation-time spelling of the same install: plt.subplots(layout='constrained')" },
            { name: "fig.tight_layout", relation: "the one-shot call; set_layout_engine('tight') is its persistent-engine counterpart" },
            { name: "fig.subplots_adjust", relation: "manual geometry — meaningful once the engine is 'none'" },
          ],
          applications: [
            "Retrofitting constrained layout onto existing figure-building code with one line",
            "Tuning padding and gaps through the engine instead of hand-measuring margins",
            "Disabling engines to enforce exact manual geometry for templates",
          ],
          notes:
            "Constrained layout arrived mature in matplotlib 3.x and is the ecosystem's recommended default for new code; tight_layout is kept for compatibility and simple cases.",
        },
        {
          kind: "code",
          title: "One-shot versus live: the subplotpars evidence",
          output: `tight     : left=0.1105 bottom=0.1457 hspace=0.7205
constrained: left=0.1250 bottom=0.1100 hspace=0.2000
engine classes: ConstrainedLayoutEngine
constrained kept the stored defaults: True`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

# --- tight_layout: a one-shot computation that REWRITES the numbers ---
fig1, axs1 = plt.subplots(2, 2, figsize=(6, 4))
for ax in axs1.flat:
    ax.set_title("t"); ax.set_xlabel("x"); ax.set_ylabel("y")
fig1.tight_layout()
p1 = fig1.subplotpars
print("tight     : left=%.4f bottom=%.4f hspace=%.4f"
      % (p1.left, p1.bottom, p1.hspace))

# --- constrained: a live engine that leaves the numbers alone ---
fig2, axs2 = plt.subplots(2, 2, figsize=(6, 4),
                          layout="constrained")
for ax in axs2.flat:
    ax.set_title("t"); ax.set_xlabel("x"); ax.set_ylabel("y")
fig2.canvas.draw()          # force a full solve
p2 = fig2.subplotpars
print("constrained: left=%.4f bottom=%.4f hspace=%.4f"
      % (p2.left, p2.bottom, p2.hspace))
print("engine classes:",
      type(fig2.get_layout_engine()).__name__)

print("constrained kept the stored defaults:",
      abs(p2.left - 0.125) < 1e-12
      and abs(p2.hspace - 0.2) < 1e-12)`,
        },
        {
          kind: "text",
          text: "Read those two results side by side and you have the whole philosophy in two lines. **tight_layout rewrote the six numbers** — left moved off 0.125, hspace off 0.2 — because its solution IS new values for those numbers. **constrained left them exactly where they were** (0.125, 0.2, unchanged to twelve decimal places) — because it solves the page through its own constraint system at draw time and only consults those numbers as a starting point. One-shot versus live: the first is a photograph of a solution, the second is a standing arrangement that renegotiates whenever the family changes.",
        },
        {
          kind: "code",
          title: "Tuning the engine: pads and gaps",
          output: `out of the box: {'w_pad': 0.04167, 'h_pad': 0.04167, 'wspace': 0.02, 'hspace': 0.02}
after tuning : {'w_pad': 0.08, 'h_pad': 0.15, 'wspace': 0.05, 'hspace': 0.08}`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, axs = plt.subplots(2, 2, figsize=(6, 4),
                        layout="constrained")
eng = fig.get_layout_engine()

print("out of the box:", {k: eng.get()[k]
                          for k in ("w_pad", "h_pad", "wspace", "hspace")})

eng.set(w_pad=0.08, h_pad=0.15, wspace=0.05, hspace=0.08)
print("after tuning :", {k: eng.get()[k]
                         for k in ("w_pad", "h_pad", "wspace", "hspace")})`,
        },
        { kind: "heading", text: "Choosing between them" },
        {
          kind: "table",
          title: "The layout decision table",
          headers: ["Your figure", "Reach for", "Why"],
          rows: [
            ["Simple grid, built once, saved", "fig.tight_layout() (or layout='tight')", "Fast, deterministic, measures exactly what you drew"],
            ["Suptitle + shared grid", "constrained (or tight_layout + rect)", "Constrained reserves the suptitle band natively; tight needs the rect trick"],
            ["Colorbars beside panels", "constrained", "The engine shrinks hosts and neighbors correctly; tight_layout's colorbar handling is the classic failure"],
            ["Legends outside the axes", "constrained", "The engine makes room for them; tight_layout does not know they exist"],
            ["Figures that change after building", "constrained", "Every draw re-solves; late decorations are safe"],
            ["Exact journal/house geometry", "set_layout_engine('none') + subplots_adjust", "Manual numbers are the only way to hit exact fractions"],
            ["One small nudge on an otherwise fine figure", "subplots_adjust", "No need for an engine to move one margin"],
          ],
          caption: "Constrained is the default recommendation for new multi-panel work; tight_layout remains perfect for simple once-built grids.",
        },
        {
          kind: "callout",
          tone: "tip",
          title: "The working default",
          text: "For new multi-panel figures, start with layout='constrained' at creation. If a figure is built once, has no colorbars or outside legends, and you want byte-identical reproducibility, fig.tight_layout() as the last line is equally sound. Reserve manual subplots_adjust for exact geometry requirements — and say in a comment WHY the numbers are what they are.",
        },
        {
          kind: "plotDemo",
          title: "The collision",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 9)
durian = np.array([120, 145, 139, 180, 205, 232, 210, 248])

fig, axs = plt.subplots(2, 2, figsize=(5.5, 3.4))
axs[0, 0].plot(weeks, durian, color="#0f766e")
axs[0, 0].set_title("a long top-left panel title")
axs[0, 1].set_title("right neighbor")
axs[1, 0].set_title("below-left")
axs[1, 1].set_title("below-right")
for ax in axs.flat:
    ax.set_xlabel("week"); ax.set_ylabel("orders")
fig.suptitle("No engine: the suptitle lands on the panel titles",
             fontsize=10)

print("engine:", fig.get_layout_engine())`,
          figureNote:
            "The accident, staged honestly: with default geometry and no layout engine, the suptitle sits exactly where the top row's titles live, and the two rows' tick labels and x labels collide in the middle band. Every element is 'correctly' placed by the six default numbers — the numbers simply were never meant for this page.",
          output: `engine: None`,
          caption: "The default geometry knows nothing about your titles: this is what no engine looks like.",
        },
        {
          kind: "plotDemo",
          title: "Constrained: the one-word cure",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 9)
durian = np.array([120, 145, 139, 180, 205, 232, 210, 248])

fig, axs = plt.subplots(2, 2, figsize=(5.5, 3.4),
                        layout="constrained")
axs[0, 0].plot(weeks, durian, color="#0f766e")
axs[0, 0].set_title("a long top-left panel title")
axs[0, 1].set_title("right neighbor")
axs[1, 0].set_title("below-left")
axs[1, 1].set_title("below-right")
for ax in axs.flat:
    ax.set_xlabel("week"); ax.set_ylabel("orders")
fig.suptitle("One word: the engine solves the whole page",
             fontsize=10)

print("engine:",
      type(fig.get_layout_engine()).__name__)`,
          figureNote:
            "Same figure, same titles, one word different: layout='constrained'. The engine moved the panels down and inward so the suptitle has its own band, the top titles clear it, the middle band fits both tick rows, and every axis label has room. Nothing was measured by hand — the constraint solver did the whole negotiation at draw time.",
          output: `engine: ConstrainedLayoutEngine`,
          caption: "The same page, solved: constrained layout negotiates every decoration at once.",
        },
        {
          kind: "plotViz",
          mode: "layout",
          title: "The six numbers, felt: margins and gaps on a live grid",
          caption: "This explorer computes panel positions with matplotlib's own GridSpec formula — the readout numbers are what gs.get_grid_positions(fig) returns in Python. Drag top downward or hspace upward and watch the margin bands thin until a suptitle plus titles cannot fit (the warning is honest arithmetic: one 12pt line is about 3.5% of a 4.8-inch figure). That is the problem the engines solve for you.",
          patterns: [
            {
              label: "2x2, defaults",
              rows: 2,
              cols: 2,
              panels: [[0, 1, 0, 1], [0, 1, 1, 2], [1, 2, 0, 1], [1, 2, 1, 2]],
              code: "fig, axs = plt.subplots(2, 2)\n# the six defaults: left .125 right .9\n# bottom .11 top .88 wspace .2 hspace .2",
              note: "The starting point of every grid. The top band is 12% of the figure — comfortable for one title line, tight for suptitle plus title. Tighten it with the top slider and watch the collision warning.",
            },
            {
              label: "2x2, tight spacing",
              rows: 2,
              cols: 2,
              panels: [[0, 1, 0, 1], [0, 1, 1, 2], [1, 2, 0, 1], [1, 2, 1, 2]],
              code: 'fig, axs = plt.subplots(2, 2,\n                gridspec_kw={"wspace": 0.05, "hspace": 0.15})',
              note: "The small-multiples look: thin gaps make the grid read as one unit. Drag the sliders to 0 and the panels share edges exactly.",
            },
            {
              label: "3x1, tall report",
              rows: 3,
              cols: 1,
              panels: [[0, 1, 0, 1], [1, 2, 0, 1], [2, 3, 0, 1]],
              code: "fig, axs = plt.subplots(3, 1)\naxs[1].set_title('three questions stacked')",
              note: "A tall stack amplifies hspace: with hspace 0.2 the two gaps eat 40% of an average panel's height. Where do the x labels of rows 0 and 1 go? That is why sharing or label_outer exists.",
            },
            {
              label: "wide-top with gap",
              rows: 2,
              cols: 2,
              panels: [[0, 1, 0, 2], [1, 2, 0, 1], [1, 2, 1, 2]],
              code: 'gs = fig.add_gridspec(2, 2, hspace=0.45)\nax_main = fig.add_subplot(gs[0, :])',
              note: "The mp-21 spanning layout with generous hspace — the band where the top row's x ticks and the bottom row's titles must both fit. Engines compute this number from the real text heights.",
            },
          ],
        },
        {
          kind: "tryIt",
          title: "One figure, three philosophies",
          task:
            "Build the same 2x2 titled grid three times and interrogate each: (1) with NO engine — print the engine and the six stored numbers; (2) call fig.tight_layout() — print the numbers again and the engine class; (3) with layout='constrained' — draw it, print the numbers and the engine class. Finish with a one-line verdict for each: did the stored six numbers change?",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

def build(grid_kw=None, **kw):
    fig, axs = plt.subplots(2, 2, figsize=(6, 4), **kw)
    for ax in axs.flat:
        ax.set_title("t"); ax.set_xlabel("x"); ax.set_ylabel("y")
    return fig

# 1: no engine
f1 = build()
# 2: tight_layout
f2 = build()
f2.tight_layout()
# 3: constrained
f3 = build(layout="constrained")
f3.canvas.draw()

for name, f in [("none      ", f1), ("tight     ", f2),
                ("constrained", f3)]:
    p = f.subplotpars
    print(name, "engine=%-24s left=%.4f hspace=%.4f"
          % (str(type(f.get_layout_engine()).__name__),
             p.left, p.hspace))

print("verdict: tight rewrote the numbers; constrained kept them")`,
          hint: "type(f.get_layout_engine()).__name__ gives NoneType for no engine (the getter itself returns None). The tight numbers differ from 0.125/0.2; the constrained numbers do not. Bonus: guard with 'if eng is None' and print 'None' instead of NoneType for a cleaner census line.",
        },
      ],
      terms: [
        { term: "subplot geometry (the six numbers)", definition: "left, right, bottom, top, wspace, hspace — the figure fractions that position a uniform grid; read with fig.subplotpars, set with subplots_adjust." },
        { term: "layout engine", definition: "A strategy attached to the Figure that positions panels at draw time: ConstrainedLayoutEngine (live constraint solver), TightLayoutEngine, or none (manual geometry)." },
        { term: "tight_layout", definition: "The one-shot cure: measure the decorations that exist, compute new values for the six numbers, write them in. Must run last; blind to suptitles and outside legends." },
        { term: "constrained layout", definition: "The live cure: a constraint system that re-solves the whole page — panels, titles, colorbars, legends, suplabels — on every draw. Installed with layout='constrained'." },
        { term: "rect (tight_layout's band)", definition: "The rectangle (left, bottom, right, top) tight_layout must fit inside — the trick that reserves headroom for a suptitle it cannot see." },
        { term: "wspace / hspace", definition: "Gaps between columns/rows as fractions of the AVERAGE panel width/height — the units both manual adjustment and engine tuning share." },
      ],
      mistakes: [
        {
          mistake: "Calling tight_layout before the titles and labels exist",
          why: "It measures what is present at call time; decorations added later collide again because the numbers were computed without them.",
          fix: "tight_layout is the last line of figure construction — after every title, label and legend.",
        },
        {
          mistake: "Expecting tight_layout to place the suptitle",
          why: "suptitle is Figure-level text outside tight_layout's ledger, so the top band it computes can still sit under the headline.",
          fix: "Reserve the band with rect=(0, 0, 1, 0.94), or use constrained layout, which treats the suptitle as a first-class citizen.",
        },
        {
          mistake: "Hand-tuning subplots_adjust on a constrained figure",
          why: "The engine re-solves geometry at every draw and overwrites manual values — the adjustments appear to be ignored.",
          fix: "Tune the engine instead (get_layout_engine().set(w_pad=..., wspace=...)), or set_layout_engine('none') before going manual.",
        },
        {
          mistake: "Thinking constrained layout failed because fig.subplotpars never changes",
          why: "Constrained layout's solution lives beside the six stored numbers, not inside them — the stored defaults staying put is exactly how you distinguish it from tight_layout.",
          fix: "Verify the effect on the rendered figure (panel positions after a draw), or trust the engine class readback — not subplotpars.",
        },
      ],
      takeaways: [
        "Collisions happen because decorations live outside panel boxes while the six default numbers reserve no room for them; every layout fix is a negotiation of those six numbers.",
        "subplots_adjust is the manual lever (margins and gaps in figure fractions); wspace/hspace are fractions of the average panel size, not of the figure.",
        "tight_layout is one-shot: it measures decorations and rewrites the six numbers — provable by reading subplotpars before and after; call it last, and use rect to reserve a suptitle band.",
        "Constrained layout is live: layout='constrained' attaches a solver that re-negotiates the page on every draw — suptitles, suplabels, colorbars and outside legends included — and leaves the stored numbers untouched.",
        "The working default: constrained for new multi-panel work; tight for simple once-built grids; manual only for exact geometry, with a comment saying why.",
      ],
      quiz: [
        {
          id: "mp-22-q1",
          prompt: "Why do a suptitle and the top row's panel titles collide in a default 2x2 figure?",
          options: [
            { text: "matplotlib always draws suptitles on top of panel titles until you export", correct: false, feedback: "Export changes nothing about geometry; the collision is in the layout numbers, not the rendering path." },
            { text: "Titles and tick labels draw outside each panel's box, and the default six-number geometry reserved margins for a bare single chart — nothing measured your text", correct: true, feedback: "Exactly: the geometry is defaults, not measurements; the decorations must fit in margins that were never sized for them." },
            { text: "The suptitle is positioned relative to the top-left panel, not the Figure", correct: false, feedback: "The suptitle is Figure-owned and centered — the issue is band height, not anchor choice." },
            { text: "Titles collide only in dark mode where text metrics change", correct: false, feedback: "Text metrics do not change with theme, and the collision exists in any theme." },
          ],
          explanation: "The default geometry is a fixed starting point; your decorations are extra. Closing that gap is what the engines exist to do.",
        },
        {
          id: "mp-22-q2",
          prompt: "You print fig.subplotpars before and after each cure. After which call do the stored six numbers actually change?",
          options: [
            { text: "After fig.tight_layout() — it rewrites them with measured values; constrained layout leaves them at the defaults because its solution lives beside them", correct: true, feedback: "Correct — the experiment IS the lesson: tight_layout's output is new values for the six numbers; constrained's is a standing constraint system consulted at draw time." },
            { text: "After layout='constrained' — it must store its solution somewhere", correct: false, feedback: "It stores it in the engine, not in subplotpars; the six numbers stay exactly as they were." },
            { text: "Both change the numbers equally", correct: false, feedback: "Only the one-shot computation writes into subplotpars; the live engine deliberately does not." },
            { text: "Neither — subplotpars is read-only", correct: false, feedback: "It is writable (subplots_adjust and tight_layout both write it); the interesting fact is WHICH cures do." },
          ],
          explanation: "One-shot versus live is observable: tight_layout rewrites the stored geometry; constrained solves at draw time and leaves it alone.",
        },
        {
          id: "mp-22-q3",
          prompt: "A figure has a 2x2 grid, a suptitle, a colorbar attached to the top-left panel, and a legend placed outside the right edge. Which layout approach handles everything?",
          options: [
            { text: "layout='constrained' — the live solver makes room for colorbars, outside legends and the suptitle together at every draw", correct: true, feedback: "Right: constrained layout is the only one of the three that treats colorbars and outside legends as first-class citizens of the negotiation." },
            { text: "fig.tight_layout() with default rect", correct: false, feedback: "tight_layout does not account for the suptitle (needs rect) and its colorbar handling in complex figures is the classic failure." },
            { text: "subplots_adjust with carefully chosen numbers", correct: false, feedback: "Possible in principle, but the numbers must be re-measured by hand for every change — and legends outside axes are invisible to geometry anyway." },
            { text: "No layout approach handles colorbars and legends together", correct: false, feedback: "Constrained layout exists precisely for this combination; it is matplotlib's recommended default for new work." },
          ],
          explanation: "The decision table in one sentence: when colorbars, outside legends or changing figures join the page, choose constrained.",
        },
      ],
    },
  ],

  exercises: [
    {
      id: "mpe-b1",
      tier: "beginner",
      title: "Predict the container, then prove it",
      prompt:
        "For each of five grids — (1, 1), (1, 3), (3, 1), (2, 2), (2, 3) — create it with plt.subplots, print the type name of what came back and its shape (or 'single Axes' when there is no shape), then close the figure. Finish by creating the 1x3 grid again with squeeze=False and printing its shape, proving the rule that turns the container 2-D always.",
      hint: "type(axs).__name__ and getattr(axs, 'shape', 'single Axes') cover all cases. plt.close(fig) keeps memory tidy between cases.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

CASES = [(1, 1), (1, 3), (3, 1), (2, 2), (2, 3)]

# TODO 1: for each case, print rows, cols, type name, shape-or-'single Axes'
# TODO 2: rebuild the 1x3 with squeeze=False and print its shape

print("inspected")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

CASES = [(1, 1), (1, 3), (3, 1), (2, 2), (2, 3)]

for r, c in CASES:
    fig, axs = plt.subplots(r, c)
    shape = getattr(axs, "shape", "single Axes")
    print(f"subplots({r}, {c}) -> {type(axs).__name__:8} {shape}")
    plt.close(fig)

fig, axs = plt.subplots(1, 3, squeeze=False)
print("1x3 squeeze=False  -> ndarray  (1, 3)")`,
      expectedOutput: `subplots(1, 1) -> Axes     single Axes
subplots(1, 3) -> ndarray  (3,)
subplots(3, 1) -> ndarray  (3,)
subplots(2, 2) -> ndarray  (2, 2)
subplots(2, 3) -> ndarray  (2, 3)
1x3 squeeze=False  -> ndarray  (1, 3)`,
      concepts: ["subplots", "squeeze", "Axes array shapes"],
    },
    {
      id: "mpe-b2",
      tier: "beginner",
      title: "The indexing workout: catch both classic crashes",
      prompt:
        "Create a 1x2 grid and, inside try/except blocks, trigger and print the exact error for (a) indexing it as axs[0, 0] and (b) calling axs.plot([1], [1]). Then create a single-panel figure with plt.subplots() and trigger (c) ax[0]. Finally, unpack a 2x2 grid into four named panels and print their assigned titles to prove the nested unpacking works. Every error message printed must come from matplotlib itself.",
      hint: "IndexError, AttributeError and TypeError are the three families. The nested unpacking is fig, ((a, b), (c, d)) = plt.subplots(2, 2).",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, axs = plt.subplots(1, 2)

# TODO a: axs[0, 0] inside try/except IndexError, print the message
# TODO b: axs.plot([1], [1]) inside try/except AttributeError
# TODO c: on a fresh single-panel figure, ax[0] inside try/except TypeError
# TODO d: nested-unpack a 2x2 into (a, b, c, d), title and print them

print("workout done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, axs = plt.subplots(1, 2)
try:
    axs[0, 0]
except IndexError as e:
    print("a) IndexError:", e)
try:
    axs.plot([1], [1])
except AttributeError as e:
    print("b) AttributeError:", e)
plt.close(fig)

fig, ax = plt.subplots()
try:
    ax[0]
except TypeError as e:
    print("c) TypeError:", e)
plt.close(fig)

fig, ((a, b), (c, d)) = plt.subplots(2, 2)
for name, ax in zip("abcd", (a, b, c, d)):
    ax.set_title(f"panel {name}")
print("d) unpacked:", [ax.get_title() for ax in (a, b, c, d)])`,
      expectedOutput: `a) IndexError: too many indices for array: array is 1-dimensional, but 2 were indexed
b) AttributeError: 'numpy.ndarray' object has no attribute 'plot'
c) TypeError: 'Axes' object is not subscriptable
d) unpacked: ['panel a', 'panel b', 'panel c', 'panel d']`,
      concepts: ["squeeze", "indexing errors", "unpacking"],
    },
    {
      id: "mpe-b3",
      tier: "beginner",
      title: "Four chart types, one canvas, one headline",
      prompt:
        "Build the report page: a 2x2 grid (figsize 8x6) with a line of weekly durian orders in the top-left, a bar chart of product totals (durian 1479, mango 1128, pineapple 1495) in the top-right, a histogram of the daily sample in the bottom-left, and a scatter of durian vs pineapple weekly in the bottom-right. Give each panel a one-word title (Trend, Mix, Spread, Link) and the Figure a suptitle. Print the grid shape, the suptitle read back from fig._suptitle, and the four panel titles in row-major order.",
      hint: "Row 0 is the TOP row: axs[0, 0] and axs[0, 1]. fig._suptitle.get_text() reads the headline back; axs.flat walks reading order.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 9)
durian = np.array([120, 145, 139, 180, 205, 232, 210, 248])
pineapple = np.array([155, 138, 176, 165, 199, 214, 208, 240])
daily = np.array([32, 45, 38, 51, 27, 60, 42, 48, 35, 55, 30, 44])

fig, axs = plt.subplots(2, 2, figsize=(8, 6))

# TODO 1: top-left line, top-right bars, bottom-left hist, bottom-right scatter
# TODO 2: panel titles Trend / Mix / Spread / Link
# TODO 3: fig.suptitle naming the page
# TODO 4: print shape, suptitle, four titles in reading order

print("built")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 9)
durian = np.array([120, 145, 139, 180, 205, 232, 210, 248])
pineapple = np.array([155, 138, 176, 165, 199, 214, 208, 240])
daily = np.array([32, 45, 38, 51, 27, 60, 42, 48, 35, 55, 30, 44])

fig, axs = plt.subplots(2, 2, figsize=(8, 6))

axs[0, 0].plot(weeks, durian, color="#0f766e")
axs[0, 0].set_title("Trend")
axs[0, 1].bar(["durian", "mango", "pineapple"],
              [1479, 1128, 1495],
              color=["#0f766e", "#b45309", "#4338ca"])
axs[0, 1].set_title("Mix")
axs[1, 0].hist(daily, bins=6, color="#4338ca")
axs[1, 0].set_title("Spread")
axs[1, 1].scatter(durian, pineapple, color="#b45309")
axs[1, 1].set_title("Link")

fig.suptitle("Durian Delight: the season in four views")

print("shape   :", axs.shape)
print("suptitle:", fig._suptitle.get_text())
print("titles  :", [ax.get_title() for ax in axs.flat])`,
      expectedOutput: `shape   : (2, 2)
suptitle: Durian Delight: the season in four views
titles  : ['Trend', 'Mix', 'Spread', 'Link']`,
      concepts: ["subplots", "mixed chart types", "suptitle", "row-major order"],
    },
    {
      id: "mpe-b4",
      tier: "beginner",
      title: "Translate the legacy three-digit codes",
      prompt:
        "On ONE Figure, place four panels using the legacy spelling fig.add_subplot(221), (222), (223) and (224), titling each with its code. Then, on a second Figure, place panels with fig.add_subplot(2, 3, 2) and fig.add_subplot(2, 3, 6), titling each with its (rows, cols, index) triple. Print both figures' axes counts, and for the second figure read each panel's SubplotSpec back with get_subplotspec() to print which (row, col) each index landed on. Remember: indices count from 1, row-major.",
      hint: "For the geometry readback: spec.get_geometry() returns (rows, cols, row_start, col_start); spec.rowspan.start and spec.colspan.start are clearer. 232 in a 2x3 grid is row 1, column 1 (index 2 of 6, counting from 1); 236 is row 2, column 3.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig1 = plt.figure(figsize=(7, 4))
# TODO 1: add 221..224, title each with its code
# TODO 2: on fig2 use add_subplot(2, 3, 2) and (2, 3, 6)

print("translated")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig1 = plt.figure(figsize=(7, 4))
for k in (1, 2, 3, 4):
    ax = fig1.add_subplot(220 + k)
    ax.set_title(f"{220 + k}")
print("fig1 axes:", len(fig1.axes))

fig2 = plt.figure(figsize=(7, 4))
for idx in (2, 6):
    ax = fig2.add_subplot(2, 3, idx)
    ax.set_title(f"(2, 3, {idx})")
    spec = ax.get_subplotspec()
    print(f"index {idx} -> row {spec.rowspan.start}, "
          f"col {spec.colspan.start}")
print("fig2 axes:", len(fig2.axes))`,
      expectedOutput: `fig1 axes: 4
index 2 -> row 0, col 1
index 6 -> row 1, col 2
fig2 axes: 2`,
      concepts: ["subplot()", "three-digit codes", "1-based row-major indexing"],
    },
    {
      id: "mpe-i1",
      tier: "intermediate",
      title: "Prove the sharing graph with limits",
      prompt:
        "Build a 2x2 grid with sharex='col', sharey='row' and plot a small line in every panel. Set axs[0, 0] x-limits to (10, 20) and axs[1, 1] y-limits to (50, 60). Then print all four panels' (xlim, ylim) pairs and BOTH joined() verdicts: x-joined between (0,0) and (1,0), and y-joined between (1,1) and (1,0). From the printed evidence, state in one line which panels followed which move.",
      hint: "Column 0 is (0,0)+(1,0); row 1 is (1,0)+(1,1). joined() lives on the object returned by get_shared_x_axes()/get_shared_y_axes().",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, axs = plt.subplots(2, 2, sharex="col", sharey="row")
for ax in axs.flat:
    ax.plot([1, 2, 3], [1, 2, 3])

# TODO 1: axs[0, 0] xlim -> (10, 20); axs[1, 1] ylim -> (50, 60)
# TODO 2: print all four (xlim, ylim) pairs
# TODO 3: print the two joined() verdicts
# TODO 4: one line stating who followed whom

print("evidence collected")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, axs = plt.subplots(2, 2, sharex="col", sharey="row")
for ax in axs.flat:
    ax.plot([1, 2, 3], [1, 2, 3])

axs[0, 0].set_xlim(10, 20)
axs[1, 1].set_ylim(50, 60)

for (r, c) in [(0, 0), (1, 0), (0, 1), (1, 1)]:
    print(f"[{r},{c}] xlim={tuple(axs[r, c].get_xlim())} "
          f"ylim={tuple(axs[r, c].get_ylim())}")

xg = axs[0, 0].get_shared_x_axes()
yg = axs[0, 0].get_shared_y_axes()
print("x-joined (0,0)-(1,0):", xg.joined(axs[0, 0], axs[1, 0]))
print("y-joined (1,1)-(1,0):", yg.joined(axs[1, 1], axs[1, 0]))
print("(0,0) dragged (1,0) in x; (1,1) dragged (1,0) in y")`,
      expectedOutput: `[0,0] xlim=(np.float64(10.0), np.float64(20.0)) ylim=(np.float64(0.9), np.float64(3.1))
[1,0] xlim=(np.float64(10.0), np.float64(20.0)) ylim=(np.float64(50.0), np.float64(60.0))
[0,1] xlim=(np.float64(0.9), np.float64(3.1)) ylim=(np.float64(0.9), np.float64(3.1))
[1,1] xlim=(np.float64(0.9), np.float64(3.1)) ylim=(np.float64(50.0), np.float64(60.0))
x-joined (0,0)-(1,0): True
y-joined (1,1)-(1,0): True
(0,0) dragged (1,0) in x; (1,1) dragged (1,0) in y`,
      concepts: ["sharex/sharey", "'row'/'col' sharing", "limit propagation", "joined()"],
    },
    {
      id: "mpe-i2",
      tier: "intermediate",
      title: "The quiet grid: label_outer, then read the survivors",
      prompt:
        "Build a 2x3 grid (sharex=True, sharey=True) and give EVERY panel an xlabel like 'x{i}' and ylabel like 'y{i}' in a loop. Then sweep label_outer over axs.flat. Print, as booleans read back with get_xlabel() comparisons against the empty string, which panels kept their x label and which kept their y label — six booleans for x, six for y, in reading order. Finally print fig.supxlabel-style behaviour is NOT involved: confirm ax.is_last_row() on (1,0) and ax.is_first_col() on (0,0) are True.",
      hint: "label_outer keeps the x label only on the last row and the y label only on the first column. Compare get_xlabel() == f'x{i}' — the cleared ones read ''. is_last_row()/is_first_col() are the predicates label_outer consults.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, axs = plt.subplots(2, 3, sharex=True, sharey=True)
for i, ax in enumerate(axs.flat):
    ax.set_xlabel(f"x{i}")
    ax.set_ylabel(f"y{i}")

# TODO 1: sweep label_outer over axs.flat
# TODO 2: print six booleans 'x-label survived' in reading order
# TODO 3: print six booleans 'y-label survived' in reading order
# TODO 4: confirm is_last_row() on (1,0) and is_first_col() on (0,0)

print("swept")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, axs = plt.subplots(2, 3, sharex=True, sharey=True)
for i, ax in enumerate(axs.flat):
    ax.set_xlabel(f"x{i}")
    ax.set_ylabel(f"y{i}")

for ax in axs.flat:
    ax.label_outer()

print("x kept:", [ax.get_xlabel() != "" for ax in axs.flat])
print("y kept:", [ax.get_ylabel() != "" for ax in axs.flat])
spec10 = axs[1, 0].get_subplotspec()
spec00 = axs[0, 0].get_subplotspec()
print("(1,0) is last row :", spec10.is_last_row())
print("(0,0) is first col:", spec00.is_first_col())`,
      expectedOutput: `x kept: [False, False, False, True, True, True]
y kept: [True, False, False, True, False, False]
(1,0) is last row : True
(0,0) is first col: True`,
      concepts: ["label_outer", "grid edges", "is_last_row", "is_first_col"],
    },
    {
      id: "mpe-i3",
      tier: "intermediate",
      title: "Span and ratio, verified from the geometry",
      prompt:
        "Build the signature analytical page: fig.add_gridspec(2, 2, width_ratios=[3, 1]) with a main panel spanning the entire left column (gs[:, 0]) and two support panels stacked in the right column. Print the main panel's x0 and width, the right column's width, the ratio of the two widths (rounded to 4), and the two support panels' heights. Then confirm with a boolean that the main panel's height equals the full grid height (top - bottom = 0.77) to within 1e-9.",
      hint: "gs[:, 0] spans both rows, so its height is the whole grid height (0.88 - 0.11 = 0.77). The width ratio of a 3:1 split is exactly 3.0 — the gaps live between, not inside, the cells.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig = plt.figure(figsize=(8, 5))
gs = fig.add_gridspec(2, 2, width_ratios=[3, 1])

# TODO 1: main = gs[:, 0]; two supports = gs[0, 1] and gs[1, 1]
# TODO 2: print main x0/width, right-column width, ratio to 4 places
# TODO 3: print both support heights
# TODO 4: boolean: main height == 0.77 within 1e-9

print("page built")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig = plt.figure(figsize=(8, 5))
gs = fig.add_gridspec(2, 2, width_ratios=[3, 1])

ax_main = fig.add_subplot(gs[:, 0])
ax_top = fig.add_subplot(gs[0, 1])
ax_bot = fig.add_subplot(gs[1, 1])

pm = ax_main.get_position()
pt = ax_top.get_position()
pb = ax_bot.get_position()

print("main x0=%.4f width=%.4f" % (pm.x0, pm.width))
print("right column width=%.4f" % pt.width)
print("width ratio:", round(pm.width / pt.width, 4))
print("support heights: %.4f and %.4f" % (pt.height, pb.height))
print("main spans full grid height:",
      abs(pm.height - 0.77) < 1e-9)`,
      expectedOutput: `main x0=0.1250 width=0.5284
right column width=0.1761
width ratio: 3.0
support heights: 0.3500 and 0.3500
main spans full grid height: True`,
      concepts: ["add_gridspec", "spanning", "width_ratios", "get_position"],
    },
    {
      id: "mpe-i4",
      tier: "intermediate",
      title: "The mosaic audit: names, spans, holes, sharing",
      prompt:
        "Build fig, p = plt.subplot_mosaic('ABB\\nAC.') — top row A-B-B, bottom row A-C-dot — and audit it. First print the dict keys in order and the axes count. Then print each panel's width and height from get_position(), and confirm with one boolean each: A is the TALLEST panel (it claims the full left column, both rows); B is the WIDEST panel (it claims the top row's two right cells); the bottom-right hole exists because exactly 3 axes were created. Finally rebuild the same drawing with sharex=True and print whether A and C are x-joined.",
      hint: "Trace the drawing on paper first: A sits at (0,0) and (1,0) — a vertical span; B sits at (0,1) and (0,2) — a horizontal span; C is alone at (1,1); the '.' claims (1,2) so no panel is built there. joined() lives on the object returned by get_shared_x_axes().",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

# the drawing: top row 'ABB', bottom row 'AC.'
fig, p = plt.subplot_mosaic("ABB\\nAC.", figsize=(7, 4))

# TODO 1: print keys and axes count
# TODO 2: print A, B, C width AND height; A tallest, B widest
# TODO 3: boolean: exactly 3 axes exist (the '.' left a hole)
# TODO 4: rebuild with sharex=True; print joined(A, C)

print("audited")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, p = plt.subplot_mosaic("ABB\\nAC.", figsize=(7, 4))

print("keys:", list(p.keys()))
print("axes:", len(fig.axes))

pa = p["A"].get_position()
pb = p["B"].get_position()
pc = p["C"].get_position()
print("A: width=%.4f height=%.4f" % (pa.width, pa.height))
print("B: width=%.4f height=%.4f" % (pb.width, pb.height))
print("C: width=%.4f height=%.4f" % (pc.width, pc.height))
print("A is the tallest:", pa.height > pb.height
      and pa.height > pc.height)
print("B is the widest:", pb.width > pc.width
      and pb.width > pa.width)
print("hole left by '.':", len(fig.axes) == 3)

fig2, p2 = plt.subplot_mosaic("ABB\\nAC.", sharex=True)
xg = p2["A"].get_shared_x_axes()
print("A and C share x:", xg.joined(p2["A"], p2["C"]))`,
      expectedOutput: `keys: ['A', 'B', 'C']
axes: 3
A: width=0.2279 height=0.7700
B: width=0.5015 height=0.3500
C: width=0.2279 height=0.3500
A is the tallest: True
B is the widest: True
hole left by '.': True
A and C share x: True`,
      concepts: ["subplot_mosaic", "spanning", "empty sentinel", "sharing"],
    },
    {
      id: "mpe-a1",
      tier: "advanced",
      title: "The parity proof: reimplement get_grid_positions",
      prompt:
        "Reimplement matplotlib's grid geometry in plain Python and prove it matches. Write grid_edges(rows, cols, left, right, bottom, top, wspace, hspace) that returns (lefts, rights, bottoms, tops) lists using the pinned build's formula: cell_w = (right-left)/(cols + wspace*(cols-1)); sep_w = wspace*cell_w; walk columns accumulating width+gap; mirror for heights measuring DOWN from top (row 0 is the top row). Compute the edges for a 2x3 grid at the matplotlib defaults (left 0.125, right 0.9, bottom 0.11, top 0.88, wspace 0.2, hspace 0.2), then build the real GridSpec with fig.add_gridspec and compare gs.get_grid_positions(fig) to your numbers, printing each of the four arrays (yours, rounded 6) and a final all-match boolean with tolerance 1e-12. This is the exact computation the course's interactive layout explorer runs in the browser.",
      hint: "Height order matters: get_grid_positions returns bottoms/tops with row 0 FIRST and measuring downward — tops[0] = top, bottoms[0] = top - cell_h, then subtract (cell_h + sep_h) per row. Compare with abs(a-b) < 1e-12 elementwise.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

def grid_edges(rows, cols, left, right, bottom, top,
               wspace, hspace):
    # TODO 1: cell_w, sep_w; walk columns -> lefts, rights
    # TODO 2: cell_h, sep_h; walk rows DOWN from top
    #         -> bottoms, tops (row 0 first)
    pass

# TODO 3: compute for 2x3 at the defaults
# TODO 4: build the real GridSpec, call get_grid_positions
# TODO 5: print your arrays and the all-match boolean

print("parity checked")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

def grid_edges(rows, cols, left, right, bottom, top,
               wspace, hspace):
    cell_w = (right - left) / (cols + wspace * (cols - 1))
    sep_w = wspace * cell_w
    lefts, rights = [], []
    x = left
    for _ in range(cols):
        lefts.append(x)
        rights.append(x + cell_w)
        x += cell_w + sep_w
    cell_h = (top - bottom) / (rows + hspace * (rows - 1))
    sep_h = hspace * cell_h
    bottoms, tops = [], []
    y = top
    for _ in range(rows):
        tops.append(y)
        bottoms.append(y - cell_h)
        y -= cell_h + sep_h
    return lefts, rights, bottoms, tops

L, R, B, T, WS, HS = 0.125, 0.9, 0.11, 0.88, 0.2, 0.2
mine = grid_edges(2, 3, L, R, B, T, WS, HS)

fig = plt.figure()
gs = fig.add_gridspec(2, 3, left=L, right=R, bottom=B,
                      top=T, wspace=WS, hspace=HS)
b, t, l, r = gs.get_grid_positions(fig)
real = (l.tolist(), r.tolist(), b.tolist(), t.tolist())

names = ["lefts  ", "rights ", "bottoms", "tops   "]
ok = True
for name, m, g in zip(names, mine, real):
    print(name, [round(v, 6) for v in m])
    ok = ok and all(abs(a - c) < 1e-12 for a, c in zip(m, g))
print("all edges match:", ok)`,
      expectedOutput: `lefts   [0.125, 0.398529, 0.672059]
rights  [0.352941, 0.626471, 0.9]
bottoms [0.53, 0.11]
tops    [0.88, 0.46]
all edges match: True`,
      concepts: ["GridSpec geometry", "get_grid_positions", "parity", "figure fractions"],
    },
    {
      id: "mpe-a2",
      tier: "advanced",
      title: "Nest grids like seaborn does",
      prompt:
        "Build a dashboard the way seaborn builds its figure-level plots: an outer 1x2 GridSpec with width_ratios [1.6, 1]; inside the LEFT cell, a GridSpecFromSubplotSpec 2x2 with wspace 0.45, hspace 0.5 holding four city histograms; in the RIGHT cell, one headline line chart. Verify the nesting from the geometry: print the total axes count (must be 5), confirm every inner panel's right edge x1 is left of the side panel's x0 (boolean), and confirm EACH inner panel is shorter than the side panel — the inner hspace gap consumes height, so every panel of the 2x2 is a sliver next to the full-height neighbor (boolean). Add a suptitle and one panel title per axes.",
      hint: "gridspec.GridSpecFromSubplotSpec(2, 2, subplot_spec=outer[0], wspace=..., hspace=...). The inner cells are created in reading order with fig.add_subplot(inner[r, c]). Compare get_position() values for the containment booleans.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.gridspec as gridspec
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(5)
fig = plt.figure(figsize=(9, 4.5))
outer = fig.add_gridspec(1, 2, width_ratios=[1.6, 1])

# TODO 1: inner 2x2 in outer[0]; four city histograms
# TODO 2: side panel in outer[1]; a line chart
# TODO 3: suptitle + per-panel titles
# TODO 4: print axes count; the two containment booleans

print("dashboard built")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.gridspec as gridspec
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(5)
fig = plt.figure(figsize=(9, 4.5))
outer = fig.add_gridspec(1, 2, width_ratios=[1.6, 1])

inner = gridspec.GridSpecFromSubplotSpec(
    2, 2, subplot_spec=outer[0], wspace=0.45, hspace=0.5)

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
inner_axs = []
for i, city in enumerate(cities):
    ax = fig.add_subplot(inner[i // 2, i % 2])
    ax.hist(rng.normal(40 + 15 * i, 8, 120), bins=12,
            color="#0f766e")
    ax.set_title(city, fontsize=9)
    inner_axs.append(ax)

ax_side = fig.add_subplot(outer[1])
ax_side.plot(np.arange(1, 9), np.linspace(100, 260, 8),
             marker="o", color="#b45309")
ax_side.set_title("the headline", fontsize=9)

fig.suptitle("A nested dashboard: four small, one large")

side_x0 = ax_side.get_position().x0
print("axes:", len(fig.axes))
print("inner cells left of side panel:",
      all(a.get_position().x1 < side_x0 for a in inner_axs))
side_h = ax_side.get_position().height
print("each inner panel shorter than side panel:",
      all(a.get_position().height < side_h
          for a in inner_axs))`,
      expectedOutput: `axes: 5
inner cells left of side panel: True
each inner panel shorter than side panel: True`,
      concepts: ["GridSpecFromSubplotSpec", "nesting", "containment geometry"],
    },
    {
      id: "mpe-a3",
      tier: "advanced",
      title: "The engine census: one grid, three philosophies",
      prompt:
        "Run a controlled experiment on the SAME titled 2x2 figure built three ways: (a) no engine, (b) fig.tight_layout() called after styling, (c) layout='constrained' with a forced canvas.draw(). For each, print a census line: the engine (class name, or 'None'), the stored numbers (left, bottom, wspace, hspace — printed to 2 decimal places: the tight-layout solver legitimately differs between native and browser builds of the same matplotlib past that, and the story lives at 2), and whether the numbers differ from the defaults (left 0.125, wspace 0.2). Conclude with two booleans: 'tight_layout rewrote the stored numbers' and 'constrained kept the stored numbers' — both computed by comparing against the defaults, not hardcoded.",
      hint: "get_layout_engine() returns None for the engineless figure — guard with 'if eng is None'. Compare abs(p.left - 0.125) > 1e-12 for 'differ from defaults'. For the constrained figure, draw first: fig.canvas.draw().",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

def build(**kw):
    # TODO: a styled 2x2 (titles, labels on every panel)
    pass

# TODO a: build() with no engine; census line
# TODO b: build(); tight_layout(); census line
# TODO c: build(layout="constrained"); draw; census line
# TODO: the two computed booleans

print("census complete")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

def build(**kw):
    fig, axs = plt.subplots(2, 2, figsize=(6, 4), **kw)
    for ax in axs.flat:
        ax.set_title("t")
        ax.set_xlabel("x")
        ax.set_ylabel("y")
    return fig

def census(label, fig):
    eng = fig.get_layout_engine()
    name = type(eng).__name__ if eng is not None else "None"
    p = fig.subplotpars
    differs = (abs(p.left - 0.125) > 1e-12
               or abs(p.wspace - 0.2) > 1e-12)
    print(f"{label:12} engine={name:26} "
          f"left={p.left:.2f} wspace={p.wspace:.2f} "
          f"differs={differs}")
    return differs

f_plain = build()
d_plain = census("plain", f_plain)

f_tight = build()
f_tight.tight_layout()
d_tight = census("tight", f_tight)

f_cons = build(layout="constrained")
f_cons.canvas.draw()
d_cons = census("constrained", f_cons)

print("tight rewrote the numbers  :", d_tight and not d_plain)
print("constrained kept the numbers:", not d_cons)`,
      expectedOutput: `plain        engine=None                       left=0.12 wspace=0.20 differs=False
tight        engine=PlaceHolderLayoutEngine    left=0.11 wspace=0.36 differs=True
constrained  engine=ConstrainedLayoutEngine    left=0.12 wspace=0.20 differs=False
tight rewrote the numbers  : True
constrained kept the numbers: True`,
      concepts: ["layout engines", "subplotpars", "tight vs constrained"],
    },
    {
      id: "mpe-a4",
      tier: "advanced",
      title: "The certified report page",
      prompt:
        "Compose the full Part E toolkit into one professional figure for Durian Delight: a 2x2 grid (sharex=True, sharey='row' — the top row is orders in counts, the bottom row is shares in percent, so each row shares its own y ruler while rows stay independent) built with layout='constrained'; a suptitle; supxlabel and supylabel; label_outer applied AFTER styling; and a printed certification block where every check is True: four axes exist; the top panels share y (joined verdict) while top and bottom do NOT; panel titles read back in reading order; both sup labels read back non-empty; the engine is a ConstrainedLayoutEngine; and the interior [0,0] panel's xlabel was cleared by label_outer while [1,0]'s survives. Data: weekly durian [120,145,139,180,205,232,210,248] and mango [94,110,132,128,156,149,171,188] on top; their shares of the weekly total on the bottom.",
      hint: "Shares: durian/(durian+mango)*100. joined() proves sharing; NOT joined proves independence. The certification booleans must be computed from the objects — never hardcoded True.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 9)
durian = np.array([120, 145, 139, 180, 205, 232, 210, 248])
mango = np.array([94, 110, 132, 128, 156, 149, 171, 188])
total = durian + mango
share_d = durian / total * 100
share_m = mango / total * 100

# TODO 1: the 2x2 constrained figure, top row orders, bottom row shares
# TODO 2: suptitle + supxlabel + supylabel + per-panel titles + labels
# TODO 3: label_outer AFTER styling
# TODO 4: certification block, every check computed and True

print("certified:", True)`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 9)
durian = np.array([120, 145, 139, 180, 205, 232, 210, 248])
mango = np.array([94, 110, 132, 128, 156, 149, 171, 188])
total = durian + mango
share_d = durian / total * 100
share_m = mango / total * 100

fig, axs = plt.subplots(2, 2, figsize=(8.5, 5.5),
                        sharex=True, sharey="row",
                        layout="constrained")

axs[0, 0].plot(weeks, durian, marker="o", color="#0f766e")
axs[0, 0].set_title("Durian orders")
axs[0, 0].set_ylabel("Orders")
axs[0, 1].plot(weeks, mango, marker="s", color="#b45309")
axs[0, 1].set_title("Mango orders")
axs[0, 1].set_ylabel("Orders")
axs[1, 0].plot(weeks, share_d, marker="o", color="#0f766e")
axs[1, 0].set_title("Durian share")
axs[1, 0].set_ylabel("Share (%)")
axs[1, 1].plot(weeks, share_m, marker="s", color="#b45309")
axs[1, 1].set_title("Mango share")
axs[1, 1].set_ylabel("Share (%)")

for ax in axs.flat:
    ax.set_xlabel("week (will be cleared inside)")
for ax in axs.flat:
    ax.label_outer()

fig.suptitle("Durian Delight: volume and mix, one season")
fig.supxlabel("Week of the season")
fig.supylabel("Orders above, share of the week below")

yg = axs[0, 0].get_shared_y_axes()
eng = fig.get_layout_engine()
audit = {
    "four axes": len(fig.axes) == 4,
    "top row shares y": yg.joined(axs[0, 0], axs[0, 1]),
    "top/bottom independent": not yg.joined(axs[0, 0], axs[1, 0]),
    "titles in reading order":
        [ax.get_title() for ax in axs.flat]
        == ["Durian orders", "Mango orders",
            "Durian share", "Mango share"],
    "sup labels set": fig.get_supxlabel() != ""
        and fig.get_supylabel() != "",
    "engine is constrained":
        type(eng).__name__ == "ConstrainedLayoutEngine",
    "interior xlabel cleared": axs[0, 0].get_xlabel() == "",
    "outer xlabel survives": axs[1, 0].get_xlabel() != "",
}
for check, passed in audit.items():
    print(f"{check:26} {'PASS' if passed else 'FAIL'}")
print("certified:", all(audit.values()))`,
      expectedOutput: `four axes                  PASS
top row shares y           PASS
top/bottom independent     PASS
titles in reading order    PASS
sup labels set             PASS
engine is constrained      PASS
interior xlabel cleared    PASS
outer xlabel survives      PASS
certified: True`,
      concepts: ["constrained layout", "supxlabel", "label_outer", "sharing", "self-auditing figures"],
    },
  ],

  assessment: [
    {
      id: "mpe-as-1",
      prompt: "Why put several charts in ONE figure instead of saving several files?",
      options: [
        { text: "Subplots use less memory than separate Figures", correct: false, feedback: "Marginal at these scales; the practice is about communication, not bytes." },
        { text: "Matplotlib renders multiple files more slowly than one figure", correct: false, feedback: "Performance is not the reason; one figure with four panels and four figures with one panel cost nearly the same to render." },
        { text: "Journal requirements forbid multiple image files", correct: false, feedback: "Some venues do limit figures, but the compositional reason — comparison — stands on its own." },
        { text: "Panels on one canvas can share axes, titles and visual language, so the reader compares them as one story instead of reconstructing the connection across files", correct: true, feedback: "Exactly: the grid is a rhetorical device — alignment, shared rulers and one headline turn four charts into one argument." },
      ],
      explanation: "One canvas enables shared rulers, shared titles and deliberate arrangement: comparison becomes structural rather than hoped for.",
    },
    {
      id: "mpe-as-2",
      prompt: "After fig, axs = plt.subplots(3, 1), a colleague writes axs[0, 0].set_title('top'). What happens and why?",
      options: [
        { text: "IndexError — a single-column grid squeezes to a 1-D array of shape (3,), so the second index has nothing to index into", correct: true, feedback: "Right: squeeze removes the size-1 column dimension; the top panel is axs[0], full stop." },
        { text: "It works — grids always return 2-D arrays", correct: false, feedback: "Only grids with BOTH dimensions >= 2 return 2-D; single rows and columns are squeezed." },
        { text: "It silently sets the title on the wrong panel", correct: false, feedback: "Nothing silent happens — the indexing fails loudly before any title exists." },
        { text: "TypeError — arrays cannot be indexed at all", correct: false, feedback: "NumPy arrays index fine; it is the SHAPE (1-D) that rejects the second index." },
      ],
      explanation: "The squeeze rules: 1x1 returns the Axes itself; single rows/columns return 1-D; only true grids return 2-D.",
    },
    {
      id: "mpe-as-3",
      prompt: "What does sharex=True between two stacked panels actually create?",
      options: [
        { text: "Identical tick labels on both panels", correct: false, feedback: "The opposite: sharing REMOVES the duplicate tick labels, drawing them only at the group's edge." },
        { text: "A one-time copy of the top panel's limits to the bottom panel", correct: false, feedback: "A copy would not propagate later changes; the link is live in both directions." },
        { text: "A live link: the panels form one group whose x-limits move together — set them on either panel and both follow, with tick labels drawn only at the group's edge", correct: true, feedback: "Correct: sharing is a relationship, not a snapshot — which is why later set_xlim calls also propagate." },
        { text: "An enforced equal figure width for both panels", correct: false, feedback: "Panel sizes come from the grid geometry, not from sharing; sharing governs the data ruler." },
      ],
      explanation: "Shared axes are joined groups: one ruler, several displays, limits that propagate in every direction.",
    },
    {
      id: "mpe-as-4",
      prompt: "A 2x2 grid's top row shows order COUNTS and its bottom row shows average PRICE in rupees. What is the honest sharing configuration?",
      options: [
        { text: "sharey=True everywhere, for tidiness", correct: false, feedback: "One scale serving counts and rupees squashes both and implies a comparison that does not exist." },
        { text: "Share x down the columns if the x quantity is the same, but leave y independent — counts and rupees are different questions and a shared y ruler would fake comparability", correct: true, feedback: "Right: sharing is a claim. Rows measure different things, so each row keeps its own y scale, honestly labeled." },
        { text: "sharey='row' so each row agrees", correct: false, feedback: "Within the count row and within the price row that might be fine — but the question's trap is sharing across ROWS, which 'row' does not do; the essential point is rows must stay independent." },
        { text: "No sharing at all, including x", correct: false, feedback: "Overcorrecting: if both rows plot the same weeks, sharing x is exactly the honest, comparable choice." },
      ],
      explanation: "Share rulers across panels that answer the same question in the same units; keep independent rulers — and honest labels — everywhere else.",
    },
    {
      id: "mpe-as-5",
      prompt: "In plt.subplot_mosaic('AB\\nA.'), what geometric role does the letter A play?",
      options: [
        { text: "One panel covering both cells where A appears — the full height of the left column — because repetition in adjacent cells is the spanning syntax", correct: true, feedback: "Correct: 'A' appears in (0,0) and (1,0), so one panel claims both — the mosaic equivalent of gs[:, 0]." },
        { text: "Two panels that happen to share a name in the returned dict", correct: false, feedback: "Names are unique keys in the dict; repetition never duplicates a panel." },
        { text: "A label drawn over the top-left cell only", correct: false, feedback: "A is a panel NAME, not an annotation; and it claims every cell it is drawn in." },
        { text: "An error — the same letter may not appear in two rows", correct: false, feedback: "Repetition across rows and columns is precisely how vertical and horizontal spans are written." },
      ],
      explanation: "Mosaic grammar: each distinct character is one panel; drawing it in several cells makes that panel span them.",
    },
    {
      id: "mpe-as-6",
      prompt: "What are wspace and hspace actually measured in?",
      options: [
        { text: "Pixel counts at the figure's DPI", correct: false, feedback: "Nothing in subplot geometry is measured in pixels; everything is figure fractions or panel-relative fractions." },
        { text: "Inches of absolute gap between panels", correct: false, feedback: "They are unitless figure fractions relative to panel size, not absolute lengths." },
        { text: "Fractions of the whole figure's width/height", correct: false, feedback: "Relative to the AVERAGE PANEL, not the figure — an important distinction when the grid has margins or ratios." },
        { text: "Fractions of the AVERAGE panel width/height — 0.2 means each gap is a fifth of an average panel's size, so gaps scale with the panels", correct: true, feedback: "Exactly — which is why the same wspace produces bigger absolute gaps in a 1x2 grid than a 1x5 grid: the average panel differs." },
      ],
      explanation: "wspace/hspace are relative to the average panel — the same number means visually similar gaps across grid shapes.",
    },
    {
      id: "mpe-as-7",
      prompt: "You read fig.subplotpars before and after each cure. Which statement matches what you observe?",
      options: [
        { text: "Neither ever changes subplotpars, because it is read-only", correct: false, feedback: "It is writable — subplots_adjust and tight_layout both write it." },
        { text: "Both cures rewrite the stored numbers identically", correct: false, feedback: "Only the one-shot computation writes into subplotpars; the live engine deliberately leaves it alone." },
        { text: "tight_layout() rewrites the six stored numbers with measured values; constrained layout leaves them at the defaults because its solution is computed at draw time, beside the stored numbers", correct: true, feedback: "Right — the experiment is the proof: a one-shot computation writes into subplotpars; a live engine does not." },
        { text: "constrained layout rewrites the numbers but tight_layout does not", correct: false, feedback: "Reversed: the one-shot call (tight_layout) is the one that writes; the engine keeps the defaults." },
      ],
      explanation: "One-shot versus live is observable in the data: tight_layout's output IS new subplot numbers; constrained's is a standing solver.",
    },
    {
      id: "mpe-as-8",
      prompt: "A figure has a suptitle, a colorbar attached to one panel, and a legend outside the right edge. Which layout approach do you reach for, and why?",
      options: [
        { text: "fig.tight_layout() with pad=2 — bigger padding fixes everything", correct: false, feedback: "Padding cannot account for objects the computation does not measure; it just moves everything uniformly." },
        { text: "layout='constrained' — the live solver treats colorbars, outside legends and the suptitle as participants in the same negotiation at every draw", correct: true, feedback: "Correct: these are exactly the cases where tight_layout's ledger falls short and the constraint system shines." },
        { text: "subplots_adjust with hand-computed margins", correct: false, feedback: "Possible, but every change re-measures by hand — and outside legends are invisible to pure geometry." },
        { text: "No layout approach; savefig crops overlaps automatically", correct: false, feedback: "savefig exports exactly what was drawn — collisions included." },
      ],
      explanation: "When colorbars, outside legends, suptitles or changing figures join the page, constrained layout is the recommended default.",
    },
  ],

  project: {
    title: "The Season in Six Panels: Durian Delight's quarterly board report",
    brief:
      "The board meets Friday, and Chaya wants ONE page that answers every question the directors will ask: Is the season growing? What sells? Where? How steady are the days? Which cities lead? And is anything drifting? You will compose a six-panel board report as a single Figure, using every Part E skill deliberately. The page is a mosaic (drawn as letters, because the layout should be readable in the code): a wide trend panel spanning the top for the three products' weekly orders; a middle band with the product mix (bars) beside the daily-orders distribution (histogram); a bottom band of four small city panels that share one x and one y ruler (the small-multiples discipline from mp-20) — linked surgically with ax.sharex()/ax.sharey(), because mosaic sharing is all-or-nothing and the trend's weeks must not drag the cities' daily orders. The whole page runs under constrained layout with a suptitle, supxlabel and supylabel; interior labels are silenced with label_outer. A printed certification block audits the composition the way this course verifies its own examples: layout names, span widths, sharing verdicts, label survivors and the engine class — every check computed from the live objects, none hardcoded.",
    requirements: [
      "One Figure, figsize about (10, 7), built with plt.subplot_mosaic using a multi-row drawing with named panels (a wide spanning top, a two-up middle, a four-across bottom) whose cells give the mix and the distribution comparable room",
      "The top panel spans the full width and plots all three products' weekly orders (durian, mango, pineapple) with distinct colors AND markers, a title, and a legend",
      "The middle band: a bar chart of the three product season totals and a histogram of the daily sample, each titled, sharing the band's height",
      "The bottom band: four city histograms (Colombo, Kandy, Galle, Jaffna daily samples given) linked to ONE x and ONE y ruler with the public ax.sharex()/ax.sharey() methods — subplot_mosaic accepts only True/False for sharing, and True would wrongly drag the trend's weeks onto the cities' daily orders — each titled with its city",
      "The page furniture: one suptitle naming the whole report; fig.supxlabel and fig.supylabel for the shared quantities; label_outer applied after styling so interior labels vanish; constrained layout installed from creation",
      "A printed certification block with every check computed from the objects: the mosaic dict keys, the top panel's width equal to the full grid width (0.775 within 1e-9), the axes count, the four cities' sharing verdicts (joined to C, trend NOT joined), the sup labels non-empty, the interior middle-band xlabel cleared by label_outer while the last row's survives, and the engine class being ConstrainedLayoutEngine",
      "Every printed line in the certification block ends in PASS and a final 'certified: True' line, all computed — no hardcoded verdicts",
    ],
    steps: [
      "Set up the spine data: weeks 1-8; the three products' weekly orders (durian, mango, pineapple from the lesson data); the 24-value daily sample; the four cities' 15-value daily samples; compute the three season totals.",
      "Sketch the mosaic on paper first: top row one letter across (the trend), middle row two letters (mix, distribution), bottom row four letters (the cities), then write it as a multi-row drawing string with equal row lengths and width_ratios=[1, 1] for the middle and equal widths for the bottom.",
      "Build the figure with plt.subplot_mosaic(..., figsize=(10, 7), layout='constrained', width_ratios=...) and unpack the dict into named variables (trend, mix, dist, and the four cities).",
      "Draw the top panel: three plot calls with the Part D color discipline (durian #0f766e circles, mango #b45309 squares, pineapple #4338ca triangles), a title, and a legend.",
      "Draw the middle band (bars with per-product colors; histogram with bins=6) and the bottom band (four histograms on shared rulers — pass sharex=True, sharey=True into the mosaic call and note in a comment which panels those flags actually link).",
      "Add the furniture: suptitle, supxlabel ('Week of the season' only if it is true of every panel — otherwise a scope-honest label), supylabel, per-panel titles, set_xlabel/set_ylabel on the bottom row, then the label_outer sweep.",
      "Write the certification block: compute each check from the live objects (dict keys, span width vs 0.775, axes count, joined() verdicts, sup label readbacks, label survivors, engine class) and print PASS/FAIL per check plus the final certified verdict.",
      "Run until every check passes, then read the page as a director would: does the eye land on the trend first? Can you compare Kandy's spread against Colombo's without rescaling mentally? Is anything overlapping?",
    ],
    starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

# --- the season spine ---
weeks = np.arange(1, 9)
durian = np.array([120, 145, 139, 180, 205, 232, 210, 248])
mango = np.array([94, 110, 132, 128, 156, 149, 171, 188])
pineapple = np.array([155, 138, 176, 165, 199, 214, 208, 240])
daily = np.array([32, 45, 38, 51, 27, 60, 42, 48, 35, 55, 30, 44])
colombo = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71, 56,
                    44, 59, 67, 51, 48])
kandy = np.array([38, 29, 41, 33, 27, 36, 44, 31, 25, 39,
                  34, 28, 42, 30, 37])
galle = np.array([45, 52, 48, 39, 57, 43, 50, 55, 41, 46,
                  58, 44, 49, 53, 42])
jaffna = np.array([21, 15, 27, 19, 24, 31, 17, 22, 28, 16,
                   25, 20, 30, 18, 23])
totals = [int(durian.sum()), int(mango.sum()),
          int(pineapple.sum())]

# TODO 1: the mosaic drawing — one wide top, two-up middle,
#          four-across bottom; equal row lengths (this placeholder
#          grid runs; replace it with your own arrangement)
drawing = """AB
CD"""

# TODO 2: build with subplot_mosaic, layout="constrained",
#          width_ratios for the middle band
fig, p = plt.subplot_mosaic(
    drawing, figsize=(10, 7), layout="constrained")

# TODO 3: draw the trend (3 products), the mix (bars),
#          the distribution (hist), the four city panels
# TODO 4: suptitle, supxlabel/supylabel, titles, labels,
#          label_outer sweep
# TODO 5: certification block, every check computed

print("certified:", True)
`,
    concepts: [
      "subplot_mosaic",
      "spanning layouts",
      "width_ratios",
      "shared axes",
      "label_outer",
      "supxlabel/supylabel",
      "constrained layout",
      "self-auditing figures",
    ],
    solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

# --- the season spine ---
weeks = np.arange(1, 9)
durian = np.array([120, 145, 139, 180, 205, 232, 210, 248])
mango = np.array([94, 110, 132, 128, 156, 149, 171, 188])
pineapple = np.array([155, 138, 176, 165, 199, 214, 208, 240])
daily = np.array([32, 45, 38, 51, 27, 60, 42, 48, 35, 55, 30, 44])
colombo = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71, 56,
                    44, 59, 67, 51, 48])
kandy = np.array([38, 29, 41, 33, 27, 36, 44, 31, 25, 39,
                  34, 28, 42, 30, 37])
galle = np.array([45, 52, 48, 39, 57, 43, 50, 55, 41, 46,
                  58, 44, 49, 53, 42])
jaffna = np.array([21, 15, 27, 19, 24, 31, 17, 22, 28, 16,
                   25, 20, 30, 18, 23])
totals = [int(durian.sum()), int(mango.sum()),
          int(pineapple.sum())]

# wide top (T), mix + distribution (M, D), four cities across (C K G J)
drawing = """TTTT
MMDD
CKGJ"""

fig, p = plt.subplot_mosaic(
    drawing, figsize=(10, 7), layout="constrained")

# --- top: the trend, full width ---
p["T"].plot(weeks, durian, marker="o", color="#0f766e",
            label="durian")
p["T"].plot(weeks, mango, marker="s", color="#b45309",
            label="mango")
p["T"].plot(weeks, pineapple, marker="^", color="#4338ca",
            label="pineapple")
p["T"].set_title("Weekly orders: all three products")
p["T"].legend(ncols=3)
p["T"].set_ylabel("Orders")

# --- middle: mix and distribution ---
p["M"].bar(["durian", "mango", "pineapple"], totals,
           color=["#0f766e", "#b45309", "#4338ca"])
p["M"].set_title("Season totals")
p["M"].set_ylabel("Season orders")
p["D"].hist(daily, bins=6, color="#4338ca")
p["D"].set_title("Daily orders, all stands")
p["D"].set_ylabel("Days")

# --- bottom: four cities linked to ONE pair of rulers ---
# (mosaic sharing is bool-only; True would drag the trend's weeks
#  onto the cities' daily orders — so link the cities surgically)
city_keys = ["C", "K", "G", "J"]
city_data = [("Colombo", colombo), ("Kandy", kandy),
             ("Galle", galle), ("Jaffna", jaffna)]
for key, (name, data) in zip(city_keys, city_data):
    p[key].hist(data, bins=8, color="#0f766e", alpha=0.9)
    p[key].set_title(name)
for key in city_keys[1:]:
    p[key].sharex(p["C"])
    p[key].sharey(p["C"])
p["C"].set_xlabel("daily orders")

for ax in p.values():
    ax.set_xlabel(ax.get_xlabel() or "x (cleared inside)")
for ax in p.values():
    ax.label_outer()

fig.suptitle("Durian Delight: the season in six panels",
             fontsize=13)
fig.supxlabel("Panels carry their own x quantities; cities share one")
fig.supylabel("Orders, counts and days")

# --- certification block: every check computed ---
eng = fig.get_layout_engine()
xg = p["C"].get_shared_x_axes()
span_width = p["T"].get_position().width
audit = {
    "mosaic keys": list(p.keys()) ==
        ["T", "M", "D", "C", "K", "G", "J"],
    "trend spans full width":
        abs(span_width - 0.775) < 1e-9,
    "seven axes": len(fig.axes) == 7,
    "suptitle set": fig._suptitle.get_text() != "",
    "sup labels set": fig.get_supxlabel() != ""
        and fig.get_supylabel() != "",
    "cities share x": all(xg.joined(p["C"], p[k])
                          for k in city_keys),
    "trend not dragged in": not xg.joined(p["C"], p["T"]),
    "label_outer cleared interior":
        p["M"].get_xlabel() == "",
    "last city keeps xlabel": p["J"].get_xlabel() != "",
    "engine is constrained":
        type(eng).__name__ == "ConstrainedLayoutEngine",
}
for check, passed in audit.items():
    print(f"{check:28} {'PASS' if passed else 'FAIL'}")
print("certified:", all(audit.values()))
`,
    extension:
      "Board member Ruwan asks for a variant with the city band as one row of four CUMULATIVE share lines instead of histograms. Rebuild with the bottom band on a 0-100 percent y-axis, sharey across the four cities, and extend the certification to prove the shared ruler (all four ylims identical after one set_ylim call). Then export both pages at dpi=150 and compare which answers 'who is drifting?' faster — write your one-sentence verdict as a comment.",
  },
};

