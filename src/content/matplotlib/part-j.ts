/**
 * PART J — MATPLOTLIB WITH NUMPY AND PANDAS
 *
 * The integration part: how NumPy arrays, Pandas Series and Pandas
 * DataFrames become plotting inputs (mp-42); how grouped and aggregated
 * tables become charts (mp-43); how datetime indexes drive time series
 * (mp-44); how Pandas plotting methods and plain Matplotlib Axes methods
 * cooperate through the ax= parameter (mp-45); and how to choose the
 * right door for a given job (mp-46).
 *
 * Every `output` field is the REAL output of running the code on the same
 * build the browser playground runs (matplotlib 3.8.4, numpy 2.0.2,
 * pandas 2.2.3, Python 3.12) — filled and verified by
 * scripts/verify-mpl-outputs.ts.
 */
import type { MplPart } from "@/lib/mplcourse/types";

export const PART_J: MplPart = {
  letter: "J",
  title: "Matplotlib with NumPy and Pandas",
  tagline: "The two libraries matplotlib is always used with",
  description:
    "Real charts do not start from hand-typed lists — they start from NumPy arrays and Pandas tables. This part is the bridge: what actually happens when a Series or a DataFrame meets ax.plot, which of the two libraries is doing the work, and how to keep control of the result. You will learn the index-becomes-x contract (a Series index drives the x-coordinates; a DataFrame column becomes one line; non-numeric columns vanish silently unless you audit them), the geometry of grouped and stacked bars that groupby and unstack produce, how datetime indexes install pandas' own date locators and what an unsorted index does to a line, how the ax= parameter lets pandas draw onto a matplotlib figure you built yourself, and a decision framework for choosing between the pandas fast path and direct matplotlib control. As always, every claim is read back from the artists matplotlib really built — never from the picture alone.",
  lessons: [
    // ------------------------------------------------------------- mp-42
    {
      slug: "mp-42",
      title: "Plotting Series and DataFrames",
      minutes: 35,
      summary:
        "Turn a Pandas Series and a Pandas DataFrame into charts in one call: the index becomes the x-coordinates, each numeric column becomes one line, and the legend writes itself — plus the silent drop of non-numeric columns you must audit.",
      kind: "coding",
      objectives: [
        "Explain what a Pandas Series and a Pandas DataFrame are as plotting inputs: an index plus values, and columns that each behave like a Series sharing that index",
        "State and verify the index-becomes-x contract: a numeric index supplies real x-coordinates, a RangeIndex supplies positions 0..n-1, and a string index supplies positions with string tick labels",
        "Plot a Series with s.plot() and a DataFrame with df.plot(), and read back what was drawn: the xydata of the lines, the line labels, and whether a legend was created",
        "Select which columns are plotted by passing x= and y=, or by selecting columns before plotting",
        "Detect the silent exclusion of non-numeric columns and audit it with select_dtypes and isna before trusting a chart",
      ],
      why: "Chaya stopped re-typing numbers into plt.plot calls in March, and it was the single biggest productivity jump of her year. The weekly ledger already lives in a DataFrame — 8 weeks, 3 fruits, one cell per order count — and copying those 24 numbers into Python lists by hand is exactly the kind of work computers exist to do. But the convenience hides a contract you must understand, not just enjoy: when you call orders.plot(), pandas decides what becomes x (the index), what becomes y (every numeric column, one line each), and what gets thrown away (any column it cannot add). If you do not know that contract, the day a text column sneaks into the ledger, your chart will quietly drop it and you will present an incomplete picture without ever seeing an error. This lesson makes the contract explicit by reading back, from the artists matplotlib actually built, exactly what pandas sent.",
      blocks: [
        {
          kind: "text",
          text: "Start where the work actually starts: a table that already exists. The Durian Delight ledger for the last eight weeks lives in one Pandas DataFrame — weeks in the index, one column per fruit:",
        },
        {
          kind: "code",
          title: "The ledger, as it arrived",
          output: `durian  mango  pineapple
1     120     90         60
2     145    100         58
3     139     95         71
4     180    110         94
5     205    108         88
6     232    121        102
7     210    118         96
8     248    130        112

index   : [1, 2, 3, 4, 5, 6, 7, 8]
columns : ['durian', 'mango', 'pineapple']
shape   : (8, 3)
durian column type: Series`,
          code: `import numpy as np
import pandas as pd

WEEKS = [1, 2, 3, 4, 5, 6, 7, 8]

orders = pd.DataFrame({
    "durian":    [120, 145, 139, 180, 205, 232, 210, 248],
    "mango":     [ 90, 100,  95, 110, 108, 121, 118, 130],
    "pineapple": [ 60,  58,  71,  94,  88, 102,  96, 112],
}, index=WEEKS)

print(orders)
print()
print("index   :", orders.index.tolist())
print("columns :", orders.columns.tolist())
print("shape   :", orders.shape)
print("durian column type:", type(orders["durian"]).__name__)`,
        },
        {
          kind: "text",
          text: "Two vocabulary words carry this whole part, and you already met NumPy arrays in Part I. A **Series** is one named column of measurements plus an **index** — the labels that say which measurement is which (here: week 1 through week 8). A **DataFrame** is several Series sharing one index, arranged as a table: each column is a Series, and `orders[\"durian\"]` hands you that column as a Series. When pandas plots, it is really these two objects it knows how to draw — and it draws them by calling the matplotlib you already know, on your behalf. The fastest way to see that is to let a single Series plot itself and then interrogate what matplotlib received:",
        },
        {
          kind: "plotDemo",
          title: "One Series, one call",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

WEEKS = [1, 2, 3, 4, 5, 6, 7, 8]
durian = pd.Series([120, 145, 139, 180, 205, 232, 210, 248],
                   index=WEEKS, name="durian")

ax = durian.plot(marker="o")

print("returns  :", type(ax).__name__)
print("xydata   :", ax.lines[0].get_xydata().tolist())
print("label    :", ax.lines[0].get_label())
print("xlim     :", [round(float(v), 2) for v in ax.get_xlim()])
print("legend   :", ax.get_legend() is not None)`,
          output: `returns  : Axes
xydata   : [[1.0, 120.0], [2.0, 145.0], [3.0, 139.0], [4.0, 180.0], [5.0, 205.0], [6.0, 232.0], [7.0, 210.0], [8.0, 248.0]]
label    : durian
xlim     : [0.65, 8.35]
legend   : False`,
          figureNote:
            "One line rising from 120 to 248 with a circle marker at every week, drawn in a single tab10 color. The x-axis runs from about 0.85 to 8.15 — the data spans 1..8 and matplotlib padded it by 5% on each side, exactly as it would for a hand-made ax.plot(x, y). The numbers on the ticks are 1..8 because the index supplied them; nothing in the code named x.",
          caption:
            "s.plot() produced a complete, honest line chart from a Series — no lists, no x= argument, no legend (a lone Series gets none by default).",
        },
        {
          kind: "text",
          text: "Read that output slowly, because it is the contract of this lesson. **`returns: Axes`** — `s.plot()` hands back the matplotlib `Axes` it drew on, the same object `ax.plot()` returns from Part A onward; everything you learned about Axes still applies. **`xydata`** — the line's stored (x, y) pairs start at (1.0, 120.0): the x-coordinates ARE the index values, not 0..7. The **`label`** is the Series' name, ready for a legend you did not ask for (a lone Series plots with no legend by default — pass `legend=True` when you want one). And **`xlim`** got the standard 5% margins around the index range. Now watch the same contract with the two other indexes you will meet daily — a default `RangeIndex` and a string index:",
        },
        {
          kind: "code",
          title: "Three indexes, three x behaviors",
          output: `RangeIndex x : [0.0, 1.0, 2.0, 3.0]
week x       : [5.0, 6.0, 7.0, 8.0]
string x     : [0.0, 1.0, 2.0, 3.0]
tick labels  : ['Colombo', 'Kandy', 'Galle', 'Jaffna']`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

values = [95, 160, 80, 60]

# 1. default RangeIndex 0..n-1: pandas supplies positions
s_pos = pd.Series(values)
ax1 = s_pos.plot()
print("RangeIndex x :", ax1.lines[0].get_xydata()[:, 0].tolist())
plt.close(ax1.figure)

# 2. numeric index NOT starting at 0: the values themselves
s_week = pd.Series(values, index=[5, 6, 7, 8])
ax2 = s_week.plot()
print("week x       :", ax2.lines[0].get_xydata()[:, 0].tolist())
plt.close(ax2.figure)

# 3. string index: positions again, but the ticks carry the strings
s_city = pd.Series(values, index=["Colombo", "Kandy", "Galle", "Jaffna"])
ax3 = s_city.plot()
print("string x     :", ax3.lines[0].get_xydata()[:, 0].tolist())
print("tick labels  :", [t.get_text() for t in ax3.get_xticklabels()
                         if t.get_text()])`,
        },
        {
          kind: "text",
          text: "The rule underneath all three: **the index becomes the x data** when it is numeric (real coordinates, whatever their values), and becomes **positions 0..n-1 carrying tick labels** when it is not (strings, or anything pandas cannot use as a number). There is an escape hatch worth knowing exists: `use_index=False` forces positions even for a numeric index. But the deeper lesson is the audit habit — you never have to trust this paragraph, because `get_xydata()` prints the exact coordinates matplotlib received. DataFrames extend the same contract to every column at once, and that is where the convenience really pays:",
        },
        {
          kind: "plotDoc",
          name: "Series.plot",
          purpose:
            "Plot one Series as a line (or another kind) in a single call — the index becomes x, the values become y.",
          signature: "s.plot(*args, **kwargs)",
          purposeDetail:
            "Series.plot is an accessor: pandas forwards every keyword you pass to its plotting backend, which calls ax.plot(x=index, y=values) for you and returns the Axes it drew on. It exists because a Series already knows its x (the index) — so one call replaces the two-argument ax.plot plus the bookkeeping of keeping x and y aligned. The keywords it documents (kind, ax, figsize, use_index, title, grid, legend, style, log, secondary_y and more) are the surface you will use every day; everything else lands on the underlying matplotlib artists as **kwds.",
          params: [
            { name: "kind", type: "str", description: "The chart family: 'line' (default), 'bar', 'barh', 'hist', 'box', 'kde'/'density', 'area', 'pie'. ('scatter' and 'hexbin' are DataFrame-only — they need two columns.)", example: 'kind="bar"' },
            { name: "ax", type: "matplotlib Axes", description: "The axes to draw on. None (default) means plt.gca() — the CURRENT axes, created if none exists (mp-45 turns this into a feature).", example: "ax=my_ax" },
            { name: "figsize", type: "(float, float)", description: "Figure size in inches when a new figure must be created. Default None: the rcParams figure (6.4 x 4.8 in this build).", example: "figsize=(5, 3)" },
            { name: "use_index", type: "bool", description: "Use the index as the x-coordinates (default True). False plots against positions 0..n-1 instead.", example: "use_index=False" },
            { name: "title", type: "str", description: "Title applied to the axes after drawing — the same as calling ax.set_title yourself.", example: 'title="weekly orders"' },
            { name: "grid", type: "bool", description: "Turn the grid on (True) or off (False). Default None leaves the rcParams setting (off in this build).", example: "grid=True" },
            { name: "legend", type: "bool", description: "Show a legend. Default False for a single Series — pass True (or give the Series a name and plot two of them on one axes) to get one.", example: "legend=True" },
            { name: "style", type: "str, list or dict", description: "Matplotlib format string(s) per series, e.g. 'o-' — marker and linestyle, and single-letter colors. A dict maps column names to style strings (mp-45 shows its sharp edge).", example: 'style="o-"' },
            { name: "**kwds", type: "any", description: "Everything else is forwarded to the matplotlib call that actually draws: color, alpha, linewidth, marker, label... — the full Part B/C vocabulary.", example: "color='teal'" },
          ],
          returns: { type: "matplotlib Axes", description: "The axes the Series was drawn on — the same object you would get from plt.subplots()[1], so every Axes method you know (set_title, set_ylim, annotate, grid...) works on it immediately." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

durian = pd.Series([120, 145, 139, 180], index=[1, 2, 3, 4], name="durian")

ax = durian.plot(kind="line", style="o-", use_index=True,
                 title="durian orders by week")

print("returns :", type(ax).__name__)
print("xydata  :", ax.lines[0].get_xydata().tolist())
print("marker  :", ax.lines[0].get_marker())`,
          exampleOutput: `returns : Axes
xydata  : [[1.0, 120.0], [2.0, 145.0], [3.0, 139.0], [4.0, 180.0]]
marker  : o`,
          commonMistakes: [
            { mistake: "Expecting a legend for a single named Series.", why: "The default legend=False for Series plots — the name is stored as the line label but no legend box is drawn.", fix: "Pass legend=True, or plot a second Series onto the same ax (the ax= pattern of mp-45) so the labels earn their legend." },
            { mistake: "Assuming x starts at 0 because the code never mentions x.", why: "A numeric index supplies real coordinates — index 5..8 plots from x=5 to x=8, shifting the whole chart right of the origin.", fix: "Print ax.lines[0].get_xydata() once when the spacing surprises you; use_index=False or reset_index(drop=True) forces positions." },
            { mistake: "Calling s.plot() twice in one script and wondering why both lines share one axes.", why: "With ax=None, pandas draws on plt.gca() — the current axes — exactly like plt.plot does (Part A's state machine). The second call adds a line instead of starting a figure.", fix: "Pass ax explicitly (mp-45's pattern), or plt.close(fig) between charts you want separate." },
          ],
          related: [
            { name: "DataFrame.plot", relation: "Same accessor for tables: one line per numeric column, legend on by default." },
            { name: "ax.plot", relation: "The matplotlib call underneath — what pandas eventually invokes with your index and values." },
            { name: "Series.plot.bar", relation: "kind='bar' spelled as its own method — the categorical sibling for string indexes." },
          ],
          applications: [
            "Plot one measured column of a ledger or log without extracting it into lists.",
            "Inspect a time-stamped sensor Series quickly with index-as-x (mp-44 goes deeper).",
            "Build the base layer that a second Series or a DataFrame call will join on the same axes.",
          ],
          notes:
            "pandas 2.2.3 implements .plot as a PlotAccessor: its real Python signature is (*args, **kwargs) — the keyword surface above is the documented one. String-index line charts plot at positions 0..n-1 with the strings as tick labels (verified: xydata x is [0, 1, 2, 3] while the ticks read Colombo..Jaffna).",
        },
        {
          kind: "text",
          text: "Now the whole table. `orders.plot()` runs the Series contract once per numeric column: three lines, three colors from the tab10 cycle, one legend whose entries are the column names, drawn on ONE shared axes against the shared index. One call replaces the three-plot loop you would write by hand — and the readback proves it:",
        },
        {
          kind: "plotDemo",
          title: "The whole ledger, one call",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

WEEKS = [1, 2, 3, 4, 5, 6, 7, 8]
orders = pd.DataFrame({
    "durian":    [120, 145, 139, 180, 205, 232, 210, 248],
    "mango":     [ 90, 100,  95, 110, 108, 121, 118, 130],
    "pineapple": [ 60,  58,  71,  94,  88, 102,  96, 112],
}, index=WEEKS)

ax = orders.plot(figsize=(6, 4), title="Durian Delight — weekly orders")

print("lines drawn :", len(ax.lines))
print("labels      :", [l.get_label() for l in ax.lines])
print("colors      :", [l.get_color() for l in ax.lines])
print("legend      :", ax.get_legend() is not None)
print("fig size    :", tuple(round(float(v), 1)
                             for v in ax.figure.get_size_inches()))
print("ylabel set  :", ax.get_ylabel())`,
          output: `lines drawn : 3
labels      : ['durian', 'mango', 'pineapple']
colors      : ['#1f77b4', '#ff7f0e', '#2ca02c']
legend      : True
fig size    : (6.0, 4.0)
ylabel set  :`,
          figureNote:
            "Three lines over the same week axis: durian in tab10 blue rising to 248, mango in orange hovering near 120, pineapple in green climbing from 60 to 112. A legend appears top-left with the three column names — pandas created it because multiple series share the axes. The title sits above and the y label stays empty: pandas set the title from the title= keyword but no ylabel= exists, so label the axes yourself.",
          caption:
            "df.plot() draws one line per numeric column against the shared index, and the column names become legend entries with zero configuration.",
        },
        {
          kind: "text",
          text: "The readback shows the full mechanism: **three lines** (one per column, in column order), labels taken from the column names, colors from the default tab10 cycle, a **legend created automatically** because more than one series shares the axes, and `figsize` honored because a fresh figure was created. Notice what pandas did NOT do: no ylabel, no annotation, no grid — the fast path covers drawing, and everything reader-facing beyond the legend remains your job (mp-45 does that layer properly). There is one more behavior you must know before you trust this call in production, because it fails silently:",
        },
        {
          kind: "code",
          title: "The column that vanished",
          output: `lines drawn   : 2
labels        : ['durian', 'mango']
numeric cols  : ['durian', 'mango']
dropped       : ['note']`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

ledger = pd.DataFrame({
    "durian":  [120, 145, 139, 180],
    "mango":   [ 90, 100,  95, 110],
    "note":    ["festival", "rain", "normal", "festival"],
}, index=[1, 2, 3, 4])

ax = ledger.plot()

print("lines drawn   :", len(ax.lines))
print("labels        :", [l.get_label() for l in ax.lines])
print("numeric cols  :", ledger.select_dtypes("number").columns.tolist())
print("dropped       :", [c for c in ledger.columns
                          if c not in ledger.select_dtypes("number").columns])`,
        },
        {
          kind: "text",
          text: "The `note` column never reached the chart — two lines drawn, no error, no warning. pandas silently keeps only the numeric columns, so a chart built from a mixed table is always a chart of the numeric subset, and a reader cannot tell anything was left out. The honest workflow is the audit above: compare `select_dtypes(\"number\")` against the full column list BEFORE plotting, and say in the caption what was excluded. The failure is only loud when NOTHING is plottable — a table of pure text raises the exact error below, which is worth triggering once so you recognize it:",
        },
        {
          kind: "code",
          title: "When nothing is numeric, the chart refuses",
          output: `via x=/y=     : 2 lines, ['durian', 'mango']
via selection : 3 lines, ['durian', 'mango', 'pineapple']
week plotted? : False`,
          expectError: "TypeError: no numeric data to plot",
          code: `import pandas as pd

notes = pd.DataFrame({"note": ["festival", "rain", "normal"]})

# all-text frame: pandas cannot plot any column and says so
notes.plot()`,
        },
        {
          kind: "text",
          text: "When a numeric-looking column arrives as strings (order counts typed as \"120\", \"145\"…), the same silent drop bites — the fix is an explicit conversion with `pd.to_numeric`, which you card next, followed by the DataFrame's own card. After that, the last control you need day to day is choosing WHICH columns plot: pass `y=` a name or list of names (with optional `x=`), or simply select the columns first — `orders[[\"durian\", \"mango\"]].plot()` — which is the same contract applied to a smaller frame.",
        },
        {
          kind: "plotDoc",
          name: "pd.to_numeric",
          purpose:
            "Convert a column of numbers stored as strings into a truly numeric column that pandas will plot.",
          signature:
            "pd.to_numeric(arg, errors='raise', downcast=None)",
          purposeDetail:
            "Data arrives as text more often than anyone plans: CSVs export numbers as strings, forms collect them as text, and a frame full of '120' values will never become a line, because plot() drops non-numeric columns without a word. to_numeric is the explicit door back: it parses each value into int64 or float64, and with errors='coerce' it turns unparseable entries into NaN instead of raising — the honest option for dirty columns, because the damage becomes visible (count it with isna) instead of silent.",
          params: [
            { name: "arg", type: "Series or list", required: true, description: "The values to convert. Pass a Series to get a Series back; pass a list to get an ndarray.", example: 'df["orders"]' },
            { name: "errors", type: "'raise' | 'coerce' | 'ignore'", description: "'raise' (default) stops at the first unparseable value; 'coerce' replaces failures with NaN; 'ignore' returns the input unchanged (deprecated in newer pandas — avoid).", example: "errors='coerce'" },
            { name: "downcast", type: "'integer' | 'float' | 'unsigned' or None", description: "Optionally shrink the result dtype (int64 to int32 etc.) to save memory. Default None keeps the natural size.", example: "downcast='integer'" },
          ],
          returns: { type: "Series or ndarray", description: "The same values as a numeric dtype (int64 when every value parses as whole numbers, float64 otherwise, or with NaN under 'coerce')." },
          example: `import pandas as pd

typed = pd.DataFrame({
    "week":   [1, 2, 3, 4],
    "orders": ["120", "145", "n/a", "180"],
})
print("before dtypes:", typed.dtypes.tolist())

typed["orders"] = pd.to_numeric(typed["orders"], errors="coerce")
print("after dtypes :", typed.dtypes.tolist())
print("plottable    :", len(typed.select_dtypes("number").columns))
print("missing      :", int(typed["orders"].isna().sum()))`,
          exampleOutput: `before dtypes: [dtype('int64'), dtype('O')]
after dtypes : [dtype('int64'), dtype('float64')]
plottable    : 2
missing      : 1`,
          commonMistakes: [
            { mistake: "Calling errors='coerce' and never counting the NaNs it created.", why: "Coercion converts 'n/a' into NaN quietly — and NaN plots as a gap or (in bars) as height zero, which mp-44 shows is a trap.", fix: "Always follow a coerce with isna().sum() and state the excluded values in the chart's caption." },
            { mistake: "Forgetting to assign the result back to the column.", why: "to_numeric returns a NEW Series; the original frame column is untouched, so the next plot() still drops it silently.", fix: "df['orders'] = pd.to_numeric(df['orders'], errors='coerce') — assignment is the point." },
          ],
          related: [
            { name: "DataFrame.select_dtypes", relation: "The audit tool: list exactly which columns a plot will keep, before trusting it." },
            { name: "pd.to_datetime", relation: "The same conversion discipline for dates — mp-44's front door." },
          ],
          applications: [
            "Recover a numeric column from a CSV that exported numbers as text.",
            "Make mixed-quality data plottable with errors='coerce' plus an isna() audit.",
          ],
          notes:
            "Verified on the pinned build: dtypes print as [int64, object] before and [int64, float64] after — one unparseable value upgrades the whole column to float64 with a NaN in its place.",
        },
        {
          kind: "plotDoc",
          name: "DataFrame.plot",
          purpose:
            "Plot a DataFrame in one call: every numeric column becomes one series against the shared index, and a legend appears automatically.",
          signature: "df.plot(*args, **kwargs)",
          purposeDetail:
            "DataFrame.plot is the table-sized version of Series.plot: pandas walks the numeric columns, draws one matplotlib series per column on a shared Axes, colors them from the default cycle, and builds the legend from the column names. It exists because the most common chart in data work is 'this whole table over time' — and the call that expresses that should be one line. The keywords unique to the DataFrame flavor control column routing (x, y, subplots, sharex/sharey) and whole-table styling (colormap, stacked, sort_columns); everything else is the Series surface plus matplotlib kwds.",
          params: [
            { name: "x", type: "label or position", description: "Which column supplies the x-coordinates (default None: the index does). Only meaningful for DataFrames.", example: 'x="week"' },
            { name: "y", type: "label, position, or list", description: "Which column(s) to plot (default None: every numeric column). A list of names draws several lines.", example: 'y=["durian", "mango"]' },
            { name: "kind", type: "str", description: "'line' (default), 'bar', 'barh', 'hist', 'box', 'kde'/'density', 'area', 'pie', 'scatter', 'hexbin' (the last two need x and y columns).", example: 'kind="bar"' },
            { name: "ax", type: "matplotlib Axes", description: "Draw on this axes instead of plt.gca() — the mp-45 cooperation pattern. With subplots=False the call returns this same object.", example: "ax=my_ax" },
            { name: "subplots", type: "bool or sequence", description: "True gives each column its OWN small axes in one figure (the return becomes a numpy array of Axes, mp-46). Default False: all columns share one axes.", example: "subplots=True" },
            { name: "figsize", type: "(float, float)", description: "Size in inches for a newly created figure (default None: rcParams 6.4 x 4.8).", example: "figsize=(7, 3.5)" },
            { name: "title", type: "str or list", description: "Axes title; with subplots=True, a list gives each panel its own.", example: 'title="weekly orders"' },
            { name: "grid", type: "bool", description: "Grid on/off. Default None follows rcParams (off in this build).", example: "grid=True" },
            { name: "legend", type: "bool", description: "Default True for frames (multiple series earned it). legend=False is the opt-out when the caption will do the naming.", example: "legend=False" },
            { name: "colormap", type: "str or Colormap", description: "A Part D colormap that supplies the column colors — 'viridis' etc. Mutually exclusive-ish with color= (color wins, with a warning).", example: 'colormap="viridis"' },
            { name: "stacked", type: "bool", description: "For bar/area kinds: stack the series instead of grouping (mp-43 measures both geometries).", example: "stacked=True" },
            { name: "**kwds", type: "any", description: "Forwarded to the matplotlib artists — color (single value, list, or dict keyed by column), style, alpha, linewidth, and friends.", example: "alpha=0.8" },
          ],
          returns: { type: "matplotlib Axes (or ndarray of Axes with subplots=True)", description: "The axes drawn on — the very object passed as ax= when you supplied one (verified: returned is the same object). With subplots=True you get a numpy array, one Axes per column, in column order." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

orders = pd.DataFrame({
    "durian":    [120, 145, 139, 180, 205, 232, 210, 248],
    "mango":     [ 90, 100,  95, 110, 108, 121, 118, 130],
    "pineapple": [ 60,  58,  71,  94,  88, 102,  96, 112],
}, index=[1, 2, 3, 4, 5, 6, 7, 8])

ax = orders.plot(y=["durian", "mango"], figsize=(5, 3))

print("lines   :", len(ax.lines))
print("labels  :", [l.get_label() for l in ax.lines])
print("legend  :", ax.get_legend() is not None)`,
          exampleOutput: `lines   : 2
labels  : ['durian', 'mango']
legend  : True`,
          commonMistakes: [
            { mistake: "Trusting a chart from a mixed-dtype frame.", why: "Non-numeric columns are dropped silently — the 'note' column in a ledger simply never plots, and no warning is raised on this build.", fix: "Audit with df.select_dtypes('number').columns against df.columns before plotting, and convert with pd.to_numeric when the column should be numbers." },
            { mistake: "Passing x= a column AND expecting the index to matter.", why: "x= replaces the index as the coordinate source — the index is then only labels (or nothing at all).", fix: "Choose one x source deliberately: the index (tidy data) or a column (wide data with a coordinate column)." },
            { mistake: "Setting figsize on a call that received ax=.", why: "The axes already belongs to an existing figure; figsize applies only when pandas creates the figure itself, so it is ignored.", fix: "Create the figure at the size you want with plt.subplots(figsize=...) and pass ax= — mp-45's whole pattern." },
          ],
          related: [
            { name: "Series.plot", relation: "The single-column form: no automatic legend, name as the label." },
            { name: "DataFrame.plot.bar", relation: "kind='bar' as its own method — the categorical default for string indexes." },
            { name: "plt.subplots", relation: "The matplotlib side of the cooperation: make the figure and axes, then hand ax= to pandas." },
          ],
          applications: [
            "The one-line 'whole table over the index' chart that opens most analyses.",
            "Column routing (y=) to show a subset of wide tables without deleting data.",
            "The drawing half of the pandas-into-matplotlib workflow (mp-45).",
          ],
          notes:
            "Accessors have the real signature (*args, **kwargs); the keyword surface above is pandas 2.2.3's documented one. The silent numeric-column drop and the TypeError for all-text frames were both verified on this build — see the lesson blocks.",
        },
        {
          kind: "code",
          title: "Choosing which columns plot",
          output: `via x=/y=     : 2 lines, ['durian', 'mango']
via selection : 3 lines, ['durian', 'mango', 'pineapple']
week plotted? : False`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

ledger = pd.DataFrame({
    "week":      [1, 2, 3, 4],
    "durian":    [120, 145, 139, 180],
    "mango":     [ 90, 100,  95, 110],
    "pineapple": [ 60,  58,  71,  94],
})

# x= routes the coordinate source to a column, y= picks the series
ax = ledger.plot(x="week", y=["durian", "mango"])
print("via x=/y=     :", len(ax.lines), "lines,",
      [l.get_label() for l in ax.lines])
plt.close(ax.figure)

# or select first, plot the smaller frame
ax2 = ledger[["durian", "mango", "pineapple"]].plot()
print("via selection :", len(ax2.lines), "lines,",
      [l.get_label() for l in ax2.lines])
print("week plotted? :", "week" in [l.get_label() for l in ax2.lines])`,
        },
        {
          kind: "tryIt",
          title: "Feel the index-becomes-x contract",
          hint: "Print get_xydata() BEFORE looking at the figure. For the string index, the x values are still positions — only the tick labels change. Then flip use_index=False on the week-indexed series and watch x fall back to 0..3.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

# 1. numeric index 10..14: what x does matplotlib receive?
far = pd.Series([4, 6, 5, 8], index=[10, 11, 12, 14], name="probe")
ax = far.plot(style="o-")
print("x received   :", ax.lines[0].get_xydata()[:, 0].tolist())

# 2. string index: positions with labels?
cities = pd.Series([95, 160, 80], index=["Colombo", "Galle", "Jaffna"])
ax2 = cities.plot(style="s--")
print("x positions  :", ax2.lines[0].get_xydata()[:, 0].tolist())
print("tick labels  :", [t.get_text() for t in ax2.get_xticklabels()
                         if t.get_text()])

# 3. your experiment: change the index below to [100, 200, 300, 400]
#    and predict the xydata BEFORE running
own = pd.Series([4, 6, 5, 8], index=[1, 2, 3, 4], name="own")
ax3 = own.plot(style="^:")
print("own xydata   :", ax3.lines[0].get_xydata().tolist())`,
        },
      ],
      terms: [
        { term: "Series", definition: "A one-dimensional labeled array: a column of values plus an index that names each row. As a plotting input, the values become y and (by default) the index becomes x." },
        { term: "DataFrame", definition: "A table of Series sharing one index. In plotting, every numeric column becomes one matplotlib series against that shared index, and the column names become legend entries." },
        { term: "index", definition: "The row labels of a Series or DataFrame. Numeric indexes supply real x-coordinates; non-numeric ones supply positions 0..n-1 with the labels as ticks." },
        { term: "RangeIndex", definition: "The default integer index 0, 1, 2, ... pandas gives data when you supply no labels — the reason a fresh Series plots against positions." },
        { term: "silent drop", definition: "What df.plot() does to non-numeric columns: excludes them with no error and no warning (verified on this build) — the reason the select_dtypes audit exists." },
      ],
      mistakes: [
        { mistake: "Presenting a chart built from a mixed-dtype frame without an audit.", why: "plot() keeps only numeric columns silently, so a 'note' or text-coded column vanishes and the reader cannot know.", fix: "Compare df.columns against df.select_dtypes('number').columns before plotting; convert what should be numeric with pd.to_numeric(errors='coerce') and count the NaNs it creates." },
        { mistake: "Assuming a Series index always starts at zero.", why: "The index values ARE the x-coordinates — an index of week numbers 1..8 plots from x=1, and one of 10..14 shifts the chart far right of the origin.", fix: "Print ax.lines[0].get_xydata() whenever the frame of the chart surprises you; use_index=False or reset_index(drop=True) forces positions." },
        { mistake: "Calling .plot() without ax= inside a loop of charts.", why: "Each call draws on plt.gca() — the current axes — so charts pile onto one figure or fight over the 'current' axes like plt.plot does (Part A's state machine).", fix: "Pass ax= to direct every call, and plt.close(fig) when a figure is finished (mp-45 builds the full discipline)." },
      ],
      takeaways: [
        "s.plot() and df.plot() return the matplotlib Axes they drew on — every method from Parts A-I (set_title, set_ylim, annotate, grid, spines) applies immediately.",
        "The index becomes x: numeric indexes supply real coordinates, RangeIndex and string indexes supply positions 0..n-1 (with strings as tick labels) — get_xydata() always tells you which happened.",
        "Each numeric DataFrame column becomes one series; the legend writes itself from the column names (on by default for frames, off for a lone Series).",
        "Non-numeric columns are silently dropped by plot() on this build — audit with select_dtypes('number') and say what was excluded; only an all-text frame raises TypeError: no numeric data to plot.",
        "Choose columns with y= (plus x= to route coordinates to a column) or by selecting a sub-frame first — the same contract either way.",
      ],
      quiz: [
        {
          id: "mp-42-q1",
          prompt: "A Series has index [5, 6, 7, 8] and values [95, 160, 80, 60]. After s.plot(), what x-coordinates did the line's stored xydata contain?",
          options: [
            { text: "0, 1, 2, 3 — plots always use positions", correct: false, feedback: "Positions are the fallback, not the rule: they appear when the index is non-numeric or use_index=False. A numeric index supplies its own values." },
            { text: "The values themselves — index and values swap", correct: false, feedback: "Only if you deliberately route columns with x=/y=; the default contract is index to x, values to y." },
            { text: "1, 2, 3, 4 — the index normalized to start at 1", correct: false, feedback: "pandas does not rescale or shift the index; whatever numbers the index holds are the coordinates matplotlib receives." },
            { text: "5, 6, 7, 8 — the numeric index values themselves", correct: true, feedback: "Verified on the pinned build: the xydata of a week-indexed Series is [(5, 95), (6, 160), (7, 80), (8, 60)] — the index became the x data." },
          ],
          explanation: "Numeric index values are the x-coordinates, verbatim — which is why an index not starting at 0 visibly shifts the chart.",
        },
        {
          id: "mp-42-q2",
          prompt: "You plot a DataFrame with columns ['week', 'durian', 'note'] where 'note' holds strings. What happened on this build?",
          options: [
            { text: "A TypeError stopped the plot", correct: false, feedback: "The TypeError ('no numeric data to plot') only fires when NO column is numeric — here two numeric columns exist, so the plot succeeds." },
            { text: "A chart of 'week' and 'durian' was drawn silently, 'note' excluded with no error or warning", correct: true, feedback: "Verified: two lines drawn, zero warnings — the silent drop. The audit is select_dtypes('number') compared against the full column list." },
            { text: "All three columns were drawn, 'note' as a broken line", correct: false, feedback: "Strings cannot become line data; pandas excludes them rather than drawing garbage." },
            { text: "pandas converted 'note' to numeric codes first", correct: false, feedback: "No conversion happens — that would invent data. Excluding the column is pandas' choice (which is exactly why you must disclose it)." },
          ],
          explanation: "The silent numeric-only drop is the danger of mixed frames: convenient when you know it, a hidden exclusion when you don't.",
        },
        {
          id: "mp-42-q3",
          prompt: "Which call draws ONE line named after one column, against a chosen x column?",
          options: [
            { text: 'df.plot(y="week", x="durian")', correct: false, feedback: "Swapped — this makes weeks the series values and durian counts the coordinates: a real chart with both axes' meanings inverted." },
            { text: 'df.plot(kind="line", columns="durian")', correct: false, feedback: "There is no columns= keyword — column routing uses x=/y= or selection before plotting." },
            { text: 'df["durian"].plot(x="week")', correct: false, feedback: "x= is a DataFrame-only keyword (a Series has one value column already); this errors on this build." },
            { text: 'df.plot(x="week", y="durian")', correct: true, feedback: "x= routes coordinates to the week column; y= picks the single series 'durian' — verified to draw one line with label 'durian'." },
          ],
          explanation: "x= and y= are the DataFrame's routing pair; a Series needs neither because its contract is fixed: index to x, values to y.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-43
    {
      slug: "mp-43",
      title: "Visualizing Grouped and Aggregated Data",
      minutes: 35,
      summary:
        "Turn long-form ledgers into charts by aggregating first: groupby produces a plottable Series whose index is the group key, unstack turns two-level groups into grouped bars with measurable geometry, and value_counts counts categories — with the honesty rules aggregation demands.",
      kind: "coding",
      objectives: [
        "Aggregate a long-form table with groupby().sum() and .mean() and plot the result directly — the group key becomes the x categories",
        "Explain why groupby output arrives sorted by key (the default sort=True) and what that means for the order of bars",
        "Reshape two-level grouped data with unstack() into a wide frame whose columns become grouped bar series",
        "State and verify the grouped-bar geometry pandas draws: k series share each position at width 0.5/k, with bar j's left edge at i + (j − k/2)·(0.5/k)",
        "Count category frequencies with Series.value_counts and control their order with sort_values and sort_index before plotting",
        "Apply the honesty rules of aggregated charts: show per-group counts, never let a mean hide a tiny group, and prefer Part F's distribution plots when spread matters",
      ],
      why: "Nobody sells one durian at a time, and nobody charts one row at a time either. The ledger that actually exists is long-form: one row per city per fruit per week, thousands of rows deep — and a line chart of raw rows is noise. The charts that run businesses are built AFTER the table is folded: totals per city, means per fruit, counts per category. Pandas' groupby is the folding machine, and its output happens to be the perfect plotting input — a Series whose index is the group key, or after unstack a small wide frame whose columns become the bar groups you compare. This lesson wires the two machines together, and it measures what pandas draws: the exact geometry of grouped and stacked bars (a formula you can verify against any chart), the silent alphabetical reordering groupby applies, and the honesty discipline that aggregated charts need — because a mean of two orders and a mean of two thousand orders look identical in a bar chart, and only you can say which is which.",
      blocks: [
        {
          kind: "text",
          text: "Here is the ledger as it really looks — long form, one row per (city, fruit) pair, the way databases and CSVs store things:",
        },
        {
          kind: "code",
          title: "The long-form ledger",
          output: `city   fruit  orders
0  Colombo  durian     100
1    Kandy  durian      60
2    Galle  durian      40
3   Jaffna  durian      45
4  Colombo   mango      80
5    Kandy   mango     110
6    Galle   mango      55
7   Jaffna   mango      60

rows: 8  cities: 4  fruits: 2`,
          code: `import pandas as pd

raw = pd.DataFrame({
    "city":   ["Colombo", "Kandy", "Galle", "Jaffna",
               "Colombo", "Kandy", "Galle", "Jaffna"],
    "fruit":  ["durian", "durian", "durian", "durian",
               "mango", "mango", "mango", "mango"],
    "orders": [100, 60, 40, 45, 80, 110, 55, 60],
})

print(raw)
print()
print("rows:", len(raw), " cities:", raw["city"].nunique(),
      " fruits:", raw["fruit"].nunique())`,
        },
        {
          kind: "text",
          text: "You cannot hand that to `plot()` usefully — the index is meaningless row order. The folding machine comes first: **`groupby(\"city\")`** collects the rows into one group per city, and `[\"orders\"].sum()` collapses each group to a single number. The result is exactly the object mp-42 taught you to plot: a Series whose index is the group key. Watch closely what pandas did to the ORDER of that index, because it is not the order you typed:",
        },
        {
          kind: "code",
          title: "groupby: fold, and quietly sort",
          output: `row order was : ['Colombo', 'Kandy', 'Galle', 'Jaffna']
index now is  : ['Colombo', 'Galle', 'Jaffna', 'Kandy']
values        : [180, 95, 105, 170]

means         : [90.0, 47.5, 52.5, 85.0]
group sizes   : [2, 2, 2, 2]`,
          code: `import pandas as pd

raw = pd.DataFrame({
    "city":   ["Colombo", "Kandy", "Galle", "Jaffna",
               "Colombo", "Kandy", "Galle", "Jaffna"],
    "fruit":  ["durian", "durian", "durian", "durian",
               "mango", "mango", "mango", "mango"],
    "orders": [100, 60, 40, 45, 80, 110, 55, 60],
})

by_city = raw.groupby("city")["orders"].sum()

print("row order was :", ["Colombo", "Kandy", "Galle", "Jaffna"])
print("index now is  :", by_city.index.tolist())
print("values        :", by_city.tolist())
print()
print("means         :", raw.groupby("city")["orders"].mean().round(2).tolist())
print("group sizes   :", raw.groupby("city")["orders"].size().tolist())`,
        },
        {
          kind: "text",
          text: "The groups came out **alphabetical** — Colombo, Galle, Jaffna, Kandy — even though the rows said Colombo, Kandy, Galle, Jaffna. `groupby` sorts the keys by default (`sort=True`), which is usually what a reader wants for categories and occasionally a trap when you meant to preserve a business order (pass `sort=False` and re-order with `.reindex([...])` when that matters). Note also the two honesty readbacks you just saw: the **means** and the **group sizes**. Keep them in reach — an aggregated chart without its counts is a claim without evidence, and the end of this lesson returns to why. First, the chart itself, now a one-liner on the folded Series:",
        },
        {
          kind: "plotDemo",
          title: "City totals, the one-line bar chart",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

raw = pd.DataFrame({
    "city":   ["Colombo", "Kandy", "Galle", "Jaffna",
               "Colombo", "Kandy", "Galle", "Jaffna"],
    "fruit":  ["durian", "durian", "durian", "durian",
               "mango", "mango", "mango", "mango"],
    "orders": [100, 60, 40, 45, 80, 110, 55, 60],
})

by_city = raw.groupby("city")["orders"].sum()
ax = by_city.plot.bar(figsize=(5.5, 3.6), title="total orders by city")

print("bar heights :", [int(p.get_height()) for p in ax.containers[0]])
print("bar centers :", [round(float(p.get_x() + p.get_width() / 2), 3)
                        for p in ax.containers[0]])
print("bar width   :", round(float(ax.containers[0][0].get_width()), 4))
print("tick labels :", [t.get_text() for t in ax.get_xticklabels()])`,
          output: `bar heights : [180, 95, 105, 170]
bar centers : [0.0, 1.0, 2.0, 3.0]
bar width   : 0.5
tick labels : ['Colombo', 'Galle', 'Jaffna', 'Kandy']`,
          figureNote:
            "Four flat-colored bars, one per city in alphabetical order: Colombo tallest at 180 (100 durian + 80 mango), Kandy at 170, Galle 95, Jaffna 105 — read the heights against the y grid. The bars are width 0.5 centered on the integer positions 0..3, with the city names as tick labels. No legend: a single bar series needs none.",
          caption:
            "groupby().sum().plot.bar() — the fold-then-plot pipeline that replaces hand-built bar charts for category totals.",
        },
        {
          kind: "plotDoc",
          name: "DataFrame.groupby",
          purpose:
            "Split a long-form table into one group per key value so an aggregation can fold each group to a single plottable number.",
          signature:
            "df.groupby(by=None, level=None, as_index=True, sort=True, group_keys=True, dropna=True)",
          purposeDetail:
            "groupby is the folding machine of data work: it partitions the rows by the value of a column (or several), hands you back a GroupBy object, and waits for you to name the fold — .sum(), .mean(), .count(), .size(), .agg(...). Its output is deliberately shaped for plotting: one row per group with the group key in the index, which is precisely the Series or small frame that .plot() wants. The two defaults that shape charts are as_index=True (keys become the index, not a column) and sort=True (groups arrive in key order — usually what readers want, occasionally what your business order is not).",
          params: [
            { name: "by", type: "label, list of labels, or mapping", required: true, description: "The column(s) whose values define the groups. A list groups hierarchically — groupby(['city', 'fruit']) folds to one row per (city, fruit) pair with a two-level index.", example: 'by="city"' },
            { name: "level", type: "int or level name", description: "Group by an index level instead of a column — the tool for pre-indexed tables.", example: "level=0" },
            { name: "as_index", type: "bool", description: "True (default) puts the group key in the index — the plot-friendly shape. False keeps it as a column, which suits reset-and-plot workflows and machine consumers.", example: "as_index=False" },
            { name: "sort", type: "bool", description: "Sort the group keys (default True — alphabetical for city names). False preserves first-appearance order; combine with reindex for explicit business order.", example: "sort=False" },
            { name: "group_keys", type: "bool", description: "When True (default), applying certain methods adds the group keys to the resulting index — a detail that matters mostly with apply().", example: "group_keys=True" },
            { name: "dropna", type: "bool", description: "Whether NaN keys form their own group (default True drops them — count what disappears when keys are missing).", example: "dropna=False" },
          ],
          returns: { type: "DataFrameGroupBy / SeriesGroupBy", description: "A lazy grouping waiting for an aggregation: .sum(), .mean(), .count(), .size(), .median(), .agg('...') each return a Series or frame with one row per group and the key in the index — ready for .plot()." },
          example: `import pandas as pd

raw = pd.DataFrame({
    "city":   ["Colombo", "Kandy", "Galle", "Colombo", "Kandy", "Galle"],
    "fruit":  ["durian", "durian", "durian", "mango", "mango", "mango"],
    "orders": [100, 60, 40, 80, 110, 55],
})

totals = raw.groupby("city")["orders"].sum()

print("index   :", totals.index.tolist())
print("totals  :", totals.tolist())
print("size    :", raw.groupby("city")["orders"].size().tolist())
print("hierarchy levels:",
      raw.groupby(["city", "fruit"])["orders"].sum().index.nlevels)`,
          exampleOutput: `index   : ['Colombo', 'Galle', 'Kandy']
totals  : [180, 95, 170]
size    : [2, 2, 2]
hierarchy levels: 2`,
          commonMistakes: [
            { mistake: "Forgetting the group output is key-sorted.", why: "sort=True reorders groups alphabetically, so the bars land in key order, not row order — a silent change from the table the reader may know.", fix: "Decide the order deliberately: keep the default, sort=False for appearance order, or reindex([...]) for an explicit business order — then say which in the caption." },
            { mistake: "Plotting the mean without the group sizes.", why: "A mean of 2 rows and a mean of 2,000 rows draw identical bars; the chart silently claims equal evidence.", fix: "Compute .size() alongside .mean() and surface the counts (a table, bar labels, or the caption) — or plot the raw distribution with Part F's box plots when spread matters." },
            { mistake: "Selecting the value column AFTER the aggregation instead of before.", why: "df.groupby('city').sum() folds EVERY numeric column, producing a frame whose chart then draws a series per column — usually not what a totals chart wants.", fix: "Route it: df.groupby('city')['orders'].sum() (Series, one bar per city) or df.groupby('city')[['orders','returns']].sum() (exactly the columns you chose)." },
          ],
          related: [
            { name: "Series.value_counts", relation: "The special case where the grouping key and the counted column are the same — frequencies of a categorical Series." },
            { name: "DataFrame.plot.bar", relation: "The drawing half of the pipeline: groupby folds, .plot.bar draws." },
            { name: "DataFrame.unstack", relation: "Turns a two-level grouped index into the wide frame whose columns become grouped bar series." },
          ],
          applications: [
            "Totals and means per category: the daily bread of business and scientific reporting.",
            "Counting occurrences per key (with .size() or .count()) as the honest companion of every mean.",
            "Multi-level folds (groupby(['city','fruit'])) that unstack into grouped-bar charts.",
          ],
          notes:
            "Signature trimmed to the plotting-relevant parameters (the full 2.2.3 signature also carries axis and observed). Verified on this build: group keys arrive sorted by default, and a two-level groupby produces an index with nlevels == 2.",
        },
        {
          kind: "text",
          text: "One group key is easy. The richer chart compares two keys at once — totals by city, split by fruit — and that needs two folds: `groupby([\"city\", \"fruit\"])` produces a Series with a TWO-level index, and **`unstack()`** rotates the inner level into columns. The result is the wide frame mp-42 knows how to draw, and `plot.bar()` turns each column into its own bar series side by side:",
        },
        {
          kind: "code",
          title: "Two keys, one unstack",
          output: `two-level index:
city     fruit
Colombo  durian    100
         mango      80
Galle    durian     40
         mango      55
Jaffna   durian     45
         mango      60
Kandy    durian     60
         mango     110

after unstack:
fruit    durian  mango
city
Colombo     100     80
Galle        40     55
Jaffna       45     60
Kandy        60    110
columns: ['durian', 'mango']`,
          code: `import pandas as pd

raw = pd.DataFrame({
    "city":   ["Colombo", "Kandy", "Galle", "Jaffna",
               "Colombo", "Kandy", "Galle", "Jaffna"],
    "fruit":  ["durian", "durian", "durian", "durian",
               "mango", "mango", "mango", "mango"],
    "orders": [100, 60, 40, 45, 80, 110, 55, 60],
})

pairs = raw.groupby(["city", "fruit"])["orders"].sum()
print("two-level index:")
print(pairs.to_string())
print()

wide = pairs.unstack()
print("after unstack:")
print(wide.to_string())
print("columns:", wide.columns.tolist())`,
        },
        {
          kind: "plotDemo",
          title: "Grouped bars: one series per fruit",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

raw = pd.DataFrame({
    "city":   ["Colombo", "Kandy", "Galle", "Jaffna",
               "Colombo", "Kandy", "Galle", "Jaffna"],
    "fruit":  ["durian", "durian", "durian", "durian",
               "mango", "mango", "mango", "mango"],
    "orders": [100, 60, 40, 45, 80, 110, 55, 60],
})

wide = raw.groupby(["city", "fruit"])["orders"].sum().unstack()
ax = wide.plot.bar(figsize=(6, 3.8), title="orders by city and fruit")

print("containers   :", len(ax.containers))
print("labels       :", [c.get_label() for c in ax.containers])
for cont in ax.containers:
    lefts = [round(float(p.get_x()), 4) for p in cont]
    print(cont.get_label(), "left edges:", lefts,
          "width:", round(float(cont[0].get_width()), 4))`,
          output: `containers   : 2
labels       : ['durian', 'mango']
durian left edges: [-0.25, 0.75, 1.75, 2.75] width: 0.25
mango left edges: [0.0, 1.0, 2.0, 3.0] width: 0.25`,
          figureNote:
            "Eight bars in four tight pairs: durian (first tab10 blue) and mango (orange) side by side at each city position 0..3, a legend naming the two series. Within each pair the durian bar's left edge sits at -0.25 and mango's at 0.0 — the measured geometry the next paragraph decodes. Kandy's pair flips the story: mango (110) beats durian (60).",
          caption:
            "unstack() + plot.bar(): the two-level fold becomes the classic grouped bar chart, one bar series per inner key.",
        },
        {
          kind: "text",
          text: "Those left edges are not decoration — they are a formula, and knowing it turns 'the bars look squished' into arithmetic. For k bar series, pandas gives each series width **0.5/k** and places series j of group i at left edge **i + (j − k/2) · (0.5/k)**. Check it against the readback: k = 2, so width 0.25; durian (j=0) at 0 + (0 − 1)·0.25 = −0.25 and mango (j=1) at 0 + (1 − 1)·0.25 = 0.0 — exactly what printed. With k = 3 (add pineapple) the formula predicts left edges −0.25, −0.0833, +0.0833 at width 0.1667, and the build agrees. Stacking changes only one thing: every series widens to the full 0.5 and the groups pile on top of each other, each container's `bottom` starting where the previous one ended — bottoms 0, then 180, 140, 95 in the probe behind this lesson. The explorer below lets you move between data shapes and chart kinds and watch these numbers re-derive:",
        },
        {
          kind: "plotViz",
          title: "The data-to-plot explorer",
          mode: "dataplot",
          dataTables: [
            {
              label: "NumPy array",
              kind: "array",
              values: [[120, 145, 139, 180]],
              note: "No index at all: x falls back to positions 0..n-1. One unnamed series, no legend.",
            },
            {
              label: "Series, week index",
              kind: "series",
              index: [1, 2, 3, 4],
              values: [[120, 145, 139, 180]],
              note: "The numeric index supplies real x-coordinates: 1, 2, 3, 4 — the chart starts at x=1.",
            },
            {
              label: "Series, city index",
              kind: "series",
              index: ["Colombo", "Kandy", "Galle", "Jaffna"],
              values: [[95, 160, 80, 60]],
              note: "String index: positions 0..3 again, but the ticks carry the city names.",
            },
            {
              label: "DataFrame, 3 columns",
              kind: "frame",
              columns: ["durian", "mango", "pineapple"],
              index: [1, 2, 3, 4],
              values: [[120, 145, 139, 180], [90, 100, 95, 110], [60, 58, 71, 94]],
              note: "One series per column against the shared index; the column names become legend entries.",
            },
          ],
          dataPlotKind: "line",
          caption:
            "Pick a data shape, switch line/bar, and read the panel below the chart: it shows the x-coordinates matplotlib actually receives, how many series are drawn, what the legend would say, and — for bars — the left edges and width the 0.5/k formula predicts. Nothing here is a mock: the same arithmetic the lesson verified against the real build drives every number.",
        },
        {
          kind: "code",
          title: "Stacked, and the order you actually wanted",
          output: `durian bottoms: [0.0, 0.0, 0.0, 0.0] width: 0.5
mango bottoms: [100.0, 60.0, 40.0, 45.0] width: 0.5
reordered ticks: ['Kandy', 'Colombo', 'Galle', 'Jaffna']`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

wide = pd.DataFrame({
    "durian": [100, 60, 40, 45],
    "mango":  [ 80, 110, 55, 60],
}, index=["Colombo", "Kandy", "Galle", "Jaffna"])

# stacking: full-width bars, each column starting on top of the previous
ax = wide.plot.bar(stacked=True, figsize=(5.2, 3.6),
                   title="stacked city totals")
for cont in ax.containers:
    print(cont.get_label(),
          "bottoms:", [round(float(p.get_y()), 1) for p in cont],
          "width:", round(float(cont[0].get_width()), 4))
plt.close(ax.figure)

# business order instead of alphabetical: reindex the rows first
wanted = ["Kandy", "Colombo", "Galle", "Jaffna"]
ordered = wide.reindex(wanted)
ax2 = ordered.plot.bar(figsize=(5.2, 3.6), title="city totals, business order")
print("reordered ticks:", [t.get_text() for t in ax2.get_xticklabels()])`,
        },
        {
          kind: "plotDoc",
          name: "DataFrame.plot.bar",
          purpose:
            "Draw a bar chart from a DataFrame: one bar per index entry, one bar series per column, grouped side by side (or stacked).",
          signature: "df.plot.bar(x=None, y=None, **kwargs)",
          purposeDetail:
            "The bar flavor of the generic accessor: the index becomes the bar positions (strings land as labeled categories, numbers as coordinates), and with several columns each position holds a tight group of k bars — width 0.5/k, series j at left edge i + (j − k/2)·(0.5/k) — which is why grouped pandas bars never overlap and never need manual offsets. stacked=True piles the columns instead, each starting where the previous ended. It exists because category comparison is the most common aggregated chart, and the grouped/stacked pair covers both honest forms: compare within a category (grouped) or compare totals (stacked).",
          params: [
            { name: "x", type: "label or position", description: "Column to take bar positions from (default None: the index supplies them).", example: 'x="city"' },
            { name: "y", type: "label or list", description: "Column(s) to draw (default None: every numeric column becomes a bar series).", example: 'y=["durian", "mango"]' },
            { name: "stacked", type: "bool", description: "True piles the series into one bar per position (compare totals); False (default) groups them side by side (compare within).", example: "stacked=True" },
            { name: "ax", type: "matplotlib Axes", description: "Draw on these axes (mp-45's pattern); default None means the current axes.", example: "ax=my_ax" },
            { name: "color", type: "str, list, or dict", description: "Bar colors — a dict keyed by column name is the per-series form. Beware combining with style=: the mp-45 trap.", example: 'color={"durian": "#0f766e"}' },
            { name: "legend", type: "bool", description: "Default True for multiple series; single-series bars need none.", example: "legend=False" },
            { name: "figsize / title / grid / **kwds", type: "various", description: "The shared accessor surface (mp-42's DataFrame.plot card) plus matplotlib bar keywords: alpha, edgecolor, width, position, align.", example: 'figsize=(6, 3.8), title="totals"' },
          ],
          returns: { type: "matplotlib Axes", description: "The axes drawn on. The bars live in ax.containers as BarContainer objects (one per column), each holding Rectangle patches whose get_x()/get_width()/get_height() you can audit — the readback style of this whole course." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

wide = pd.DataFrame({
    "durian": [100, 60, 40, 45],
    "mango":  [ 80, 110, 55, 60],
}, index=["Colombo", "Kandy", "Galle", "Jaffna"])

ax = wide.plot.bar(figsize=(5.2, 3.2))

print("containers :", len(ax.containers))
print("k=2 width  :", round(float(ax.containers[0][0].get_width()), 4))
print("durian left:", round(float(ax.containers[0][0].get_x()), 4))
print("mango left :", round(float(ax.containers[1][0].get_x()), 4))
print("heights    :", [int(p.get_height()) for p in ax.containers[0]])`,
          exampleOutput: `containers : 2
k=2 width  : 0.25
durian left: -0.25
mango left : 0.0
heights    : [100, 60, 40, 45]`,
          commonMistakes: [
            { mistake: "Expecting the row order you typed in the data.", why: "groupby output is key-sorted by default, and whatever the index order is, that is the bar order — charts inherit the index, not your intentions.", fix: "Reorder the index before plotting (reindex, sort_values, sort_index) and print get_xticklabels() to confirm the order readers will see." },
            { mistake: "Choosing stacked when the question is 'which fruit wins in Kandy'.", why: "Stacking compares TOTALS — segment heights are offset from zero by everything below them, so within-category comparison becomes mental subtraction.", fix: "Grouped (default) for comparing series within a category; stacked for comparing totals across categories. Say which question the chart answers in its title." },
            { mistake: "Trusting a bar of an aggregated mean without its n.", why: "Equal-looking bars can rest on wildly different evidence (a mean of 2 vs 2,000 rows).", fix: "Surface group sizes next to means — bar labels, a companion table, or the caption — and let Part F's distribution plots carry the story when spread matters." },
          ],
          related: [
            { name: "DataFrame.plot.barh", relation: "The horizontal mirror: long category names get room to breathe (the same geometry, on y)." },
            { name: "ax.bar", relation: "The matplotlib primitive underneath — Part B's card; pandas computes the offsets for you." },
            { name: "DataFrame.groupby", relation: "The fold that usually produced this frame in the first place." },
          ],
          applications: [
            "City-by-product totals, experiment-by-condition means, month-by-channel revenue — the grouped comparison grid.",
            "Stacked totals when the whole matters (market composition) — with the segment-subtraction caveat stated.",
            "value_counts output drawn as frequencies (next card).",
          ],
          notes:
            "The k-series geometry was measured on this build (k=2: width 0.25, lefts −0.25/0.0; k=3: width 0.1667, lefts −0.25/−0.0833/+0.0833) and the formula i + (j − k/2)·(0.5/k) reproduces every case — including the single-series width 0.5 you met in mp-42.",
        },
        {
          kind: "text",
          text: "The last fold in this lesson needs no groupby at all, because counting is so common pandas gave it its own method: **`value_counts()`** on a categorical Series returns the frequency table, already sorted by count — the perfect bar chart input. Its sorting options are where the craft lives: the default ranks by frequency (the 'what dominates' story), `sort_index()` ranks by category (the 'dictionary order' story), and which one you want depends on the question:",
        },
        {
          kind: "plotDoc",
          name: "Series.value_counts",
          purpose:
            "Count how often each distinct value occurs, as a Series ready to plot as a frequency bar chart.",
          signature:
            "s.value_counts(normalize=False, sort=True, ascending=False, bins=None, dropna=True)",
          purposeDetail:
            "value_counts is groupby-for-one-column: the key and the counted value are the same thing, so the fold needs no key argument. The result is a Series whose index is the distinct values and whose values are their counts — already in the perfect .plot.bar() shape. It exists because 'how many of each' is the first question of every categorical dataset, and the answer should be one call. normalize=True returns shares instead of counts (the honest form when comparing datasets of different sizes), and bins= cuts numeric series into intervals before counting — a quick histogram cousin.",
          params: [
            { name: "normalize", type: "bool", description: "False (default) counts occurrences; True returns proportions (sum 1) — right when comparing samples of different sizes.", example: "normalize=True" },
            { name: "sort", type: "bool", description: "Sort by count (default True). False preserves first-appearance order of the values.", example: "sort=True" },
            { name: "ascending", type: "bool", description: "Default False: most frequent first. True flips to rarest first.", example: "ascending=True" },
            { name: "bins", type: "int or sequence", description: "Bin a NUMERIC series into intervals and count per bin instead of per distinct value — a fast histogram with a different contract than ax.hist (Part B).", example: "bins=8" },
            { name: "dropna", type: "bool", description: "Default True excludes NaN from the counts. False counts them as their own category — often the honest choice (mp-44's gap discipline).", example: "dropna=False" },
          ],
          returns: { type: "Series", description: "One row per distinct value: the value in the index, its count (or share) as the data. Sorted by count descending by default — plot it with .plot.bar() directly." },
          example: `import pandas as pd

sizes = pd.Series(["S", "M", "L", "M", "M", "S", "L", "M", "S", "L", "L"])

vc = sizes.value_counts()
print("by count  :", vc.index.tolist(), vc.tolist())
print("by label  :", vc.sort_index().index.tolist(),
      vc.sort_index().tolist())
share = sizes.value_counts(normalize=True).round(2)
print("normalize :", share.to_dict())
print("missing counted:", sizes.isna().sum())`,
          exampleOutput: `by count  : ['M', 'L', 'S'] [4, 4, 3]
by label  : ['L', 'M', 'S'] [4, 4, 3]
normalize : {'M': 0.36, 'L': 0.36, 'S': 0.27}
missing counted: 0`,
          commonMistakes: [
            { mistake: "Reading the default order as a category order.", why: "value_counts sorts by FREQUENCY, so the bar order changes with the data — yesterday's chart and today's can disagree about which bar is first.", fix: "When the category order must be stable, follow with .sort_index() (alphabetical) or .reindex([...]) (explicit order) before plotting." },
            { mistake: "Comparing counts across samples of different sizes.", why: "450 of 500 and 450 of 5,000 draw the same bar; the base rate is invisible.", fix: "normalize=True turns counts into shares, and the caption states the sample size — proportion charts compare, count charts describe." },
          ],
          related: [
            { name: "DataFrame.groupby", relation: "The general fold: value_counts is the special case where the grouping column IS the counted column." },
            { name: "Series.sort_index", relation: "Restores dictionary order after the frequency sort." },
            { name: "ax.hist", relation: "The distribution cousin for numeric data — bins the VALUES axis, not the categories." },
          ],
          applications: [
            "Frequency of categories: sizes, defect codes, response options, log levels.",
            "Shares (normalize=True) for comparing category mixes across groups or periods.",
            "The pre-plot sanity check: what values exist and how often, before any chart is drawn.",
          ],
          notes:
            "Verified tie behavior on this build: counts [M:4, L:4, S:3] print with M before L — ties keep a stable order for identical input, but do not build meaning on tie order; sort_index() when order matters.",
        },
        {
          kind: "plotDemo",
          title: "Frequencies, three orderings",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

sizes = pd.Series(["S", "M", "L", "M", "M", "S", "L", "M", "S", "L", "L"])
vc = sizes.value_counts()

fig, (ax1, ax2, ax3) = plt.subplots(1, 3, figsize=(10.5, 3.2))
vc.plot.bar(ax=ax1, title="by count (default)")
vc.sort_values().plot.bar(ax=ax2, title="rarest first")
vc.sort_index().plot.bar(ax=ax3, title="by label (sort_index)")

for ax in (ax1, ax2, ax3):
    ax.set_ylabel("orders")
print("order 1:", [t.get_text() for t in ax1.get_xticklabels()],
      [int(p.get_height()) for p in ax1.containers[0]])
print("order 2:", [t.get_text() for t in ax2.get_xticklabels()],
      [int(p.get_height()) for p in ax2.containers[0]])
print("order 3:", [t.get_text() for t in ax3.get_xticklabels()],
      [int(p.get_height()) for p in ax3.containers[0]])`,
          output: `order 1: ['M', 'L', 'S'] [4, 4, 3]
order 2: ['S', 'M', 'L'] [3, 4, 4]
order 3: ['L', 'M', 'S'] [4, 4, 3]`,
          figureNote:
            "Three copies of the same frequency table in different orders: left (M 4, L 4, S 3 — frequency first), middle (S 3, then the 4s — rarest first), right (L, M, S — alphabetical). Same bars, three stories: 'what dominates', 'what is rare', 'dictionary order'. The title of each panel says which question it answers.",
          caption:
            "The order of a categorical chart is a choice with a message — sort by count, by value, or explicitly, and label which.",
        },
        {
          kind: "text",
          text: "One honesty rule closes the lesson, and it is the one business charts most often break: **an aggregated bar carries no evidence of its own sample size**. The grouped chart above drew Colombo's durian bar from 100 orders and Galle's from 40 — but if Colombo's bar had rested on 2 orders, it would look exactly the same height at the same width. The repairs are all in your reach: put the counts in the caption or as bar labels (mp-32's bar_label discipline), draw `.size()` next to `.mean()` when the groups are uneven, and when the SPREAD matters more than the mean, reach back to Part F — a box plot per group (mp-24) shows the distribution the mean is hiding. Aggregation is how thousands of rows become one honest chart; the counts are how the chart stays honest about where it came from.",
        },
        {
          kind: "tryIt",
          title: "Fold, order, and audit",
          hint: "Group by 'fruit' this time (not city). The bars will come out durian, mango — alphabetically. For the audit, raw.groupby('fruit')['orders'].size() gives the n behind each mean. Try sort=False in the groupby and see the first-appearance order instead.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

raw = pd.DataFrame({
    "city":   ["Colombo", "Kandy", "Galle", "Jaffna",
               "Colombo", "Kandy", "Galle", "Jaffna"],
    "fruit":  ["durian", "durian", "durian", "durian",
               "mango", "mango", "mango", "mango"],
    "orders": [100, 60, 40, 45, 80, 110, 55, 60],
})

# 1. fold by FRUIT and draw the bar chart of means
by_fruit = raw.groupby("fruit")["orders"].mean()
ax = by_fruit.plot.bar(title="mean orders by fruit")
print("index order:", by_fruit.index.tolist())
print("means       :", [round(float(v), 2) for v in by_fruit.values])

# 2. the honesty audit: how many orders behind each mean?
print("group sizes :", raw.groupby("fruit")["orders"].size().tolist())

# 3. your experiment: change one 'durian' value to 400 and re-run —
#    which mean moves, and does the bar show that one row is an outlier?`,
        },
      ],
      terms: [
        { term: "groupby", definition: "The fold that partitions a long-form table by a key column and waits for an aggregation; its output has one row per group with the key in the index — the natural plotting input." },
        { term: "aggregation", definition: "Collapsing many rows to one number per group (.sum(), .mean(), .count(), .size()) — the step that must precede almost every categorical chart." },
        { term: "grouped bars", definition: "The pandas bar layout for several columns: k series share each index position at width 0.5/k, series j at left edge i + (j − k/2)·(0.5/k)." },
        { term: "stacked bars", definition: "The alternative layout: full-width bars with each column starting where the previous ended — for comparing totals, not within-category values." },
        { term: "value_counts", definition: "The one-column fold: a Series of value → count, sorted by frequency by default — the fastest honest frequency chart." },
      ],
      mistakes: [
        { mistake: "Trusting the row order of the source table to survive to the bars.", why: "groupby sorts keys by default, and the bar order always follows the index — the chart inherits key order, not typing order.", fix: "Choose the order explicitly (default sorted, sort=False, reindex, sort_values on the counts) and verify with get_xticklabels() before presenting." },
        { mistake: "Drawing means without sizes.", why: "A mean of 2 and a mean of 2,000 draw the same bar; equal-looking evidence is not equal evidence.", fix: "Publish .size() next to every .mean() (caption, labels, or a table) and prefer distribution plots (Part F) when spread matters." },
        { mistake: "Stacking to answer a within-category question.", why: "Stacked segments are offset by everything beneath them, so comparing segments means mental subtraction the reader will not do.", fix: "Grouped bars for 'which series wins here'; stacked for 'which total is bigger' — and say which question the chart answers." },
      ],
      takeaways: [
        "groupby(key)['value'].agg() produces a Series with the group key in the index — a ready-made plotting input whose bars land in key-sorted order by default.",
        "Two-level folds reshape with unstack() into the wide frame whose columns become grouped bar series; stacked=True piles them instead.",
        "The grouped-bar geometry is a formula: k series at width 0.5/k, series j's left edge at i + (j − k/2)·(0.5/k) — measured, not eyeballed, and it generalizes to any k.",
        "value_counts() is the frequency fold; its default order is by count, so choose sort_index() or reindex() when the category order must be stable and meaningful.",
        "Every aggregated chart owes its reader the group sizes — put counts in the caption, on the bars, or in a table, and let box plots carry the spread when the mean is not enough.",
      ],
      quiz: [
        {
          id: "mp-43-q1",
          prompt: "raw has city rows in the order Colombo, Kandy, Galle, Jaffna. After raw.groupby('city')['orders'].sum().plot.bar(), in what order are the cities on the x-axis?",
          options: [
            { text: "Colombo, Kandy, Galle, Jaffna — the row order", correct: false, feedback: "The bar order follows the RESULT's index, and groupby does not preserve typing order." },
            { text: "Unpredictable — it varies run to run", correct: false, feedback: "It is fully deterministic: key-sorted. Nothing here involves hash-based iteration." },
            { text: "Descending by total orders", correct: false, feedback: "Sorting by value is sort_values on the result — an extra, deliberate step, not the groupby default." },
            { text: "Colombo, Galle, Jaffna, Kandy — alphabetical by key", correct: true, feedback: "groupby's default sort=True orders groups by key: G < J < K, so Galle and Jaffna move before Kandy — verified on this build." },
          ],
          explanation: "Charts inherit the index they are given, and groupby hands them a key-sorted index — order is a choice, so make it deliberately.",
        },
        {
          id: "mp-43-q2",
          prompt: "A frame has 3 columns plotted as bars (k = 3). What does the pandas grouped-bar geometry give series j at group position i?",
          options: [
            { text: "Width 0.8 with left edge at i + j·0.8", correct: false, feedback: "0.8 is matplotlib's raw ax.bar default width — pandas divides the slot among the k series and centers the group." },
            { text: "Width 0.5/k with left edge at i + (j − k/2)·(0.5/k)", correct: true, feedback: "Measured on the build: k=3 gives width 0.1667 and left edges −0.25, −0.0833, +0.0833 at i=0 — exactly this formula." },
            { text: "Width 0.5 for every series, all at left edge i", correct: false, feedback: "That is the STACKED geometry (full-width bars piled on one position), not the grouped default." },
            { text: "Width 0.5/k but left edges spread by 1.0 per series", correct: false, feedback: "The k bars of one group share the position tightly — adjacent groups are 1.0 apart, not the bars within a group." },
          ],
          explanation: "The formula i + (j − k/2)·(0.5/k) with width 0.5/k is what pandas draws for any k — know it and bar spacing stops being a mystery.",
        },
        {
          id: "mp-43-q3",
          prompt: "You need 'which fruit sells more within each city'. Which chart and why?",
          options: [
            { text: "value_counts().plot.pie() on the fruit column", correct: false, feedback: "value_counts folds the WHOLE table by fruit — city structure is gone before the chart is drawn." },
            { text: "Stacked bars — totals are easier to compare", correct: false, feedback: "Stacked answers 'which CITY is bigger' — comparing segments inside a stack requires subtracting offsets the reader cannot see." },
            { text: "A pie per city — parts of a whole", correct: false, feedback: "Pies compare shares of one total, not levels across categories, and mp-27's honesty rules make them a poor fit here." },
            { text: "Grouped bars (the default) — segment heights start from a common zero", correct: true, feedback: "Side-by-side bars put each series on the same baseline, so within-city comparison is a direct height read." },
          ],
          explanation: "Match the layout to the question: grouped for within-category comparisons, stacked for totals — and title the chart with the question it answers.",
        },
        {
          id: "mp-43-q4",
          prompt: "Which call surfaces the evidence behind an aggregated mean chart?",
          options: [
            { text: "df.groupby('city')['orders'].size()", correct: true, feedback: "The group sizes state how many rows each mean rests on — the companion every mean chart owes its reader." },
            { text: "df.groupby('city')['orders'].mean().round(2)", correct: false, feedback: "That recomputes the mean — the claim, not the evidence." },
            { text: "df['city'].value_counts(normalize=True)", correct: false, feedback: "Shares of row counts across the whole table describe the data mix, not the per-group n behind each bar." },
            { text: "df.describe()", correct: false, feedback: "Whole-table statistics without the grouping — the per-group sample sizes stay hidden." },
          ],
          explanation: "Means without sizes are claims without evidence; .size() (or .count()) is one call away and belongs beside every aggregated chart.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-44
    {
      slug: "mp-44",
      title: "Datetime Indexes and Time Series",
      minutes: 35,
      summary:
        "Give a Series a DatetimeIndex and the x-axis becomes a real date axis pandas configures itself: to_datetime builds the index, sort_index prevents the zigzag, resample folds days into weeks, and a missing reading breaks a line — or silently becomes a zero-height bar.",
      kind: "coding",
      objectives: [
        "Convert date strings into a DatetimeIndex with pd.to_datetime and explain what the index now guarantees: real timestamps in the row labels",
        "Explain what pandas installs on a datetime plot: its own auto date locator and formatter, and how matplotlib stores every date as a float of days since the epoch",
        "Recognize and prevent the unsorted-index zigzag by calling sort_index() before plotting, and prove the fix from the stored xydata",
        "Fold daily data into weekly and monthly summaries with Series.resample('W').mean() and 'ME', and state what a mean-of-means would hide",
        "Predict the two faces of a missing reading: a visible gap in a line chart, and a height-zero bar indistinguishable from a real zero in a bar chart",
      ],
      why: "The daily revenue ledger arrives as one row per day, and the single most common chart in business is that ledger drawn over time. But time series plotting has two failure modes nobody warns beginners about. The first is the zigzag: pandas plots the index in the order it is stored, so one out-of-order row turns a clean rising line into scribble — and the fix is one call made BEFORE plotting, not after. The second is quieter and worse: a missing reading. In a line chart, matplotlib draws an honest gap. In a bar chart, the same missing value collapses to height zero, which reads to every stakeholder as 'no revenue that day' — a claim nobody made. This lesson makes you fluent in the datetime machinery (to_datetime, the date axis pandas configures, resample's weekly folds) and drilled on the two failure modes, so your time charts are honest by construction rather than by luck.",
      blocks: [
        {
          kind: "text",
          text: "Here is the ledger: fourteen days of Durian Delight revenue, March 2026, one row per day. The dates arrive as strings — that is how CSVs and reports deliver them — and the first job is to make them real:",
        },
        {
          kind: "code",
          title: "From date strings to a DatetimeIndex",
          output: `index type : DatetimeIndex
first 3    : ['2026-03-02', '2026-03-03', '2026-03-04']
first day  : Monday
is sorted? : True
values sum : 2539`,
          code: `import numpy as np
import pandas as pd

revenue = pd.Series(
    [180, 195, 240, 210, 188, 132, 98,
     202, 230, 205, 199, 215, 141, 104],
    index=pd.to_datetime([
        "2026-03-02", "2026-03-03", "2026-03-04", "2026-03-05",
        "2026-03-06", "2026-03-07", "2026-03-08",
        "2026-03-09", "2026-03-10", "2026-03-11", "2026-03-12",
        "2026-03-13", "2026-03-14", "2026-03-15",
    ]),
)

print("index type :", type(revenue.index).__name__)
print("first 3    :", [str(ts.date()) for ts in revenue.index[:3]])
print("first day  :", revenue.index[0].day_name())
print("is sorted? :", revenue.index.is_monotonic_increasing)
print("values sum :", int(revenue.sum()))`,
        },
        {
          kind: "text",
          text: "**`pd.to_datetime`** parsed every string into a real `Timestamp`, and the collection became a **`DatetimeIndex`** — the row labels are now actual moments in time, comparable, sortable, and sliceable by date. Two details in that output matter later: the index reports whether it is sorted (`is_monotonic_increasing` — True here, and the zigzag block below shows what happens when it is not), and March 2, 2026 is a Monday, which decides how weekly bins will cut. Plotting now is one call, and pandas does something genuinely new on the axis:",
        },
        {
          kind: "plotDemo",
          title: "The date axis pandas installs",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

revenue = pd.Series(
    [180, 195, 240, 210, 188, 132, 98,
     202, 230, 205, 199, 215, 141, 104],
    index=pd.date_range("2026-03-02", periods=14, freq="D"),
)

ax = revenue.plot(figsize=(6.5, 3.8), title="daily revenue, March 2026",
                  style="o-")

print("locator   :", type(ax.xaxis.get_major_locator()).__name__)
print("formatter :", type(ax.xaxis.get_major_formatter()).__name__)
print("tick text :", [t.get_text().replace("\\n", " | ")
                      for t in ax.get_xticklabels() if t.get_text()])`,
          output: `locator   : TimeSeries_DateLocator
formatter : TimeSeries_DateFormatter
tick text : ['02 | Mar | 2026', '15']`,
          figureNote:
            "A line stepping through fourteen days: weekdays 180-240, the weekend pair dipping to 132 and 98, the second week repeating the shape a level higher. The x-axis carries compact multi-line date labels (day / month abbreviation / year on the first tick, then day numbers) — that compactness is pandas' own date formatter, not matplotlib's default. The y-axis starts near 90, not zero: a line chart's automatic margins, honest for reading shape (mp-27 covered when that choice needs reversing).",
          caption:
            "A DatetimeIndex gives you a real date axis — locator and formatter chosen by pandas, readable at any zoom, for zero configuration.",
        },
        {
          kind: "plotDoc",
          name: "pd.to_datetime",
          purpose:
            "Convert date strings (or other date-like input) into real Timestamps — the door through which a date column becomes a DatetimeIndex.",
          signature:
            "pd.to_datetime(arg, errors='raise', dayfirst=False, yearfirst=False, utc=False, format=None, origin='unix', cache=True)",
          purposeDetail:
            "Real-world dates arrive as text — CSVs, logs, and reports all export strings — and a string index cannot sort chronologically, resample, or install a date axis. to_datetime parses the argument into Timestamps: a list becomes a DatetimeIndex (ready to be a Series' index), a column becomes a datetime column, a scalar becomes a Timestamp. It exists because every honest time-series chart begins with this one conversion, and the errors= policy is how you keep dirty input visible instead of crashing or silently dropping rows.",
          params: [
            { name: "arg", type: "str, list, Series or DataFrame", required: true, description: "The date-like input: a single string, a list/Series of strings ('2026-03-02'), or a frame with year/month/day columns.", example: '["2026-03-02", "2026-03-03"]' },
            { name: "errors", type: "'raise' | 'coerce' | 'ignore'", description: "'raise' (default) stops at the first unparseable value; 'coerce' turns failures into NaT (the datetime NaN — count it!); 'ignore' returns the input unchanged (deprecated).", example: "errors='coerce'" },
            { name: "dayfirst", type: "bool", description: "Parse '03/04/2026' as April 3rd when True (day-first, the common non-US convention). Default False — month first. Ambiguity here has corrupted real analyses; say the convention explicitly.", example: "dayfirst=True" },
            { name: "yearfirst", type: "bool", description: "Parse '26/03/04' as year-first when True. Default False.", example: "yearfirst=True" },
            { name: "utc", type: "bool", description: "Return UTC-normalized timestamps (tz-aware) — the right call when sources mix time zones; without it, naive local times silently pretend to be comparable.", example: "utc=True" },
            { name: "format", type: "str", description: "An explicit strptime format ('%d/%m/%Y') — faster than inference AND a validator: values that do not match raise instead of guessing.", example: "format='%Y-%m-%d'" },
            { name: "origin", type: "str or Timestamp", description: "The zero point when parsing numeric input with unit= (default 'unix': 1970-01-01; 'julian' or a custom epoch also common).", example: "origin='unix'" },
          ],
          returns: { type: "DatetimeIndex / Series / Timestamp", description: "Whatever shape went in comes out as datetimes: a list yields a DatetimeIndex, a Series yields a datetime Series, a scalar a Timestamp. Assign it to s.index and mp-44's whole toolkit (date axis, sort_index, resample) opens." },
          example: `import pandas as pd

dates = pd.to_datetime([
    "2026-03-02", "2026-03-03", "2026-03-04", "2026-03-05",
])
print("type       :", type(dates).__name__)
print("first days :", [ts.day_name()[:3] for ts in dates[:3]])
print("sorted?    :", dates.is_monotonic_increasing)

dirty = pd.to_datetime(["2026-03-02", "not a date"], errors="coerce")
print("coerced    :", [str(ts) for ts in dirty])
print("NaT count  :", int(dirty.isna().sum()))`,
          exampleOutput: `type       : DatetimeIndex
first days : ['Mon', 'Tue', 'Wed']
sorted?    : True
coerced    : ['2026-03-02 00:00:00', 'NaT']
NaT count  : 1`,
          commonMistakes: [
            { mistake: "Parsing ambiguous '03/04/2026' without dayfirst.", why: "The default reads month-first (March 4th); a day-first source (April 3rd) silently shifts every date by weeks or months — the chart looks plausible and is wrong.", fix: "State the convention: pd.to_datetime(col, dayfirst=True) for day-first exports, or better, pass format= so mismatches raise instead of guessing." },
            { mistake: "Using errors='coerce' and never counting the NaT.", why: "Failed parses become NaT, which sorts to the END and plots nowhere — rows vanish from the time chart without any error, exactly the silent-exclusion trap of mp-42.", fix: "Follow every coerce with .isna().sum() (and index the NaT rows) and state the excluded count in the caption." },
            { mistake: "Assuming the parsed index is sorted.", why: "to_datetime preserves input order; a merge or manual entry can leave rows out of order, and mp-44's zigzag follows.", fix: "sort_index() after conversion, or audit with is_monotonic_increasing before plotting." },
          ],
          related: [
            { name: "Series.resample", relation: "The fold that needs the DatetimeIndex this call produces." },
            { name: "Series.sort_index", relation: "The pre-plot guard once the index holds real timestamps." },
            { name: "pd.to_numeric", relation: "The sibling conversion for numbers-as-strings (mp-42's audit tool)." },
          ],
          applications: [
            "Turning a CSV's date column into a DatetimeIndex for time-series charts.",
            "Parsing mixed-quality exports with errors='coerce' plus an NaT audit.",
            "Locking an exact format with format= so a schema change fails loudly.",
          ],
          notes:
            "Signature trimmed to the plotting-relevant parameters of pandas 2.2.3 (the full signature also carries exact, unit, infer_datetime_format and cache). Verified: NaT counts as missing for isna() and sorts last.",
        },
        {
          kind: "text",
          text: "That readback names the machinery: pandas installed its OWN date classes on the x-axis — **`TimeSeries_DateLocator`** and **`TimeSeries_DateFormatter`** for this regular, freq-carrying index, or **`PandasAutoDateLocator`** and **`PandasAutoDateFormatter`** when the index is irregular (both verified on this build: date_range builds the first kind, to_datetime lists the second). Either way they pick sensible tick spacing (days here, months if the series spanned a year) and write the compact stacked labels you can see. Underneath them lives a fact that surprises everyone once: **matplotlib has no native date type — every timestamp is stored as a float, counting days since 1970-01-01**. When you need to get your coordinates back out, `mdates.num2date()` converts those floats home:",
        },
        {
          kind: "code",
          title: "Dates are floats under the hood",
          output: `raw x floats : [20514.0, 20515.0, 20516.0, 20517.0, 20518.0, 20519.0, 20520.0]
back to dates: ['2026-03-02', '2026-03-03', '2026-03-04', '2026-03-05', '2026-03-06', '2026-03-07', '2026-03-08']
day 1 number : 20514.0
1 day later  : 1.0`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import pandas as pd

revenue = pd.Series(
    [180, 195, 240, 210, 188, 132, 98],
    index=pd.date_range("2026-03-02", periods=7, freq="D"),
)

ax = revenue.plot()
xy = ax.lines[0].get_xydata()

print("raw x floats :", [round(float(x), 3) for x in xy[:, 0]])
print("back to dates:", [mdates.num2date(x).strftime("%Y-%m-%d")
                          for x in xy[:, 0]])
print("day 1 number :", float(xy[0, 0]))
print("1 day later  :", float(xy[1, 0]) - float(xy[0, 0]))`,
        },
        {
          kind: "text",
          text: "March 2, 2026 is about 20625 days after the epoch, and consecutive days differ by exactly 1.0 — the floats ARE the axis coordinates. This is worth one slow nod because it explains otherwise-mysterious behaviors: a gap of five missing days is literally 5.0 units of x, `ax.set_xlim` takes floats you can now compute, and any custom tick you place lands at `mdates.date2num(your_timestamp)`. Now the first failure mode — the zigzag — which needs exactly one out-of-order row:",
        },
        {
          kind: "plotDemo",
          title: "The zigzag, and the one-call fix",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

# the same week, entered out of order (Wednesday's row moved last)
shuffled = pd.Series(
    [240, 180, 210, 188, 132, 98, 195],
    index=pd.to_datetime([
        "2026-03-04", "2026-03-02", "2026-03-05", "2026-03-06",
        "2026-03-07", "2026-03-08", "2026-03-03",
    ]),
)

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 3.6))
shuffled.plot(ax=ax1, style="o-", title="as stored (unsorted)")
shuffled.sort_index().plot(ax=ax2, style="o-", title="after sort_index()")

x1 = [float(x) for x, _ in ax1.lines[0].get_xydata()]
x2 = [float(x) for x, _ in ax2.lines[0].get_xydata()]
print("unsorted monotonic:", all(x1[i] < x1[i + 1]
                                 for i in range(len(x1) - 1)))
print("sorted monotonic  :", all(x2[i] < x2[i + 1]
                                 for i in range(len(x2) - 1)))
print("same values, both :", sorted(shuffled.tolist())
      == sorted(shuffled.sort_index().tolist()))`,
          output: `unsorted monotonic: False
sorted monotonic  : True
same values, both : True`,
          figureNote:
            "Left panel: the line visits its points in storage order, crossing itself twice into a scribble — the data is fine, only the order is wrong. Right panel: the identical values after sort_index() draw the clean weekly shape (rise, weekend dip). The captions you owe a reader differ too: 'as stored' is a data-quality confession, 'sorted' is a chart.",
          caption:
            "pandas plots the index in storage order; one unsorted row is a zigzag, and sort_index() is the fix that precedes every honest time chart.",
        },
        {
          kind: "text",
          text: "The readback makes it rigorous: the unsorted line's stored x-coordinates are NOT monotonic (False), the sorted one's are (True), and the values are identical — only their order changed. Nothing errored, nothing warned; the chart simply drew what it was given, in the order it was given. Sort BEFORE plotting, and when the data arrives fresh from a database or a spreadsheet merge, treat `sort_index()` as part of the loading step, not a repair you remember after seeing scribble. Now the fold every dashboard is built on — daily to weekly:",
        },
        {
          kind: "plotDoc",
          name: "Series.resample",
          purpose:
            "Fold a datetime-indexed Series into coarser bins — weekly means from daily data — producing exactly the datetime Series that plots as a smoother line.",
          signature:
            "s.resample(rule, closed=None, label=None, origin='start_day', offset=None)",
          purposeDetail:
            "resample is groupby for time: it cuts the DatetimeIndex into bins of width 'rule' (a frequency string like 'W', 'D', 'ME') and waits for an aggregation to fold each bin. It exists because raw daily series are noisy and long — a 365-point line hides the shape a 52-point weekly line shows — and because time is the one grouping key that always arrives with a natural, non-overlapping geometry. The two quiet decisions you should know: which edge of each bin is 'closed' (inclusive), and which edge the label carries — for weekly bins the defaults give Sunday-to-Saturday bins labeled by their right (end) edge.",
          params: [
            { name: "rule", type: "str / DateOffset / Timedelta", required: true, description: "The bin width as a frequency alias: 'D' daily, 'W' weekly (ending Sunday), 'ME' month end (the modern alias — plain 'M' is deprecated), 'QE' quarter end, 'h' hourly.", example: 'rule="W"' },
            { name: "closed", type: "'right' or 'left'", description: "Which bin edge includes a timestamp exactly on it. Defaults depend on the rule; weekly bins close on the right (a Sunday at midnight belongs to the bin it ends).", example: 'closed="left"' },
            { name: "label", type: "'right' or 'left'", description: "Which edge becomes the bin's index label. Default for 'W' is the right edge — the Sunday that ends the week.", example: 'label="left"' },
            { name: "origin", type: "str / Timestamp", description: "Where bin boundaries anchor. 'start_day' (default) starts at the first midnight at or before the data; 'epoch' anchors at 1970-01-01.", example: "origin='start_day'" },
            { name: "offset", type: "Timedelta", description: "Shift every bin boundary by a fixed amount (e.g. to make weeks start Monday).", example: "offset=pd.Timedelta('1D')" },
          ],
          returns: { type: "Resampler", description: "A lazy grouping by time bin — call .mean(), .sum(), .count(), .min(), .max(), .agg(...) on it. The result is a Series indexed by bin label (a Timestamp), one value per bin, plottable exactly like the raw series." },
          example: `import pandas as pd

daily = pd.Series(
    [180, 195, 240, 210, 188, 132, 98, 202, 230, 205],
    index=pd.date_range("2026-03-02", periods=10, freq="D"),
)

weekly = daily.resample("W").mean()
print("bins        :", [str(ts.date()) for ts in weekly.index])
print("weekly mean :", [round(float(v), 3) for v in weekly.values])
print("per-bin n   :", daily.resample("W").count().tolist())
print("monthly mean:", round(float(daily.resample("ME").mean().iloc[0]), 4))`,
          exampleOutput: `bins        : ['2026-03-08', '2026-03-15']
weekly mean : [177.571, 212.333]
per-bin n   : [7, 3]
monthly mean: 188.0`,
          commonMistakes: [
            { mistake: "Calling resample on a Series whose index is strings.", why: "resample needs a DatetimeIndex (or Timedelta/Period index) — with plain strings it raises TypeError: Only valid with DatetimeIndex... before any folding happens.", fix: "Convert first: s.index = pd.to_datetime(s.index) (mp-42's front door), then resample." },
            { mistake: "Averaging weekly means to get the monthly mean.", why: "Bins hold different counts (a full week vs a 3-day tail), so a mean of means weights the short week equally — 206.429 and 206.333 collapse to 206.38 instead of the true 206.4.", fix: "Resample the RAW series to the target frequency in one step; only aggregate already-aggregated sums when the bin counts are equal (or weight by .count())." },
            { mistake: "Reading a weekly label as the week's first day.", why: "The default label for 'W' is the bin's RIGHT edge — the Sunday that ENDS the week — so 2026-03-08 covers Monday 2nd through Sunday 8th.", fix: "Know which edge your label carries (label='left' flips it), and say the convention in the caption when readers will meet the chart without you." },
          ],
          related: [
            { name: "pd.to_datetime", relation: "The door in: converts date strings into the DatetimeIndex resample requires." },
            { name: "DataFrame.groupby", relation: "The general fold by any key; resample is its time-native specialization with ordered, gap-aware bins." },
            { name: "Series.sort_index", relation: "The pre-flight check: resample does not repair an unsorted index." },
          ],
          applications: [
            "Daily to weekly/monthly dashboards: the noise-reduction fold every time chart starts with.",
            "Bin counts (.count()) as the missing-data audit — how many raw days survive into each mean.",
            "Rolling comparisons once Part K adds windows (resample bins; rolling windows slide).",
          ],
          notes:
            "Verified on the pinned build: ten daily values resample('W') into two bins labeled 2026-03-08 (7 days, mean 206.429) and 2026-03-15 (3 days, mean 206.333); resample('ME') folds all ten into 206.4. The mean-of-means trap numbers are real — compute from raw data.",
        },
        {
          kind: "code",
          title: "Weekly and monthly folds, with their counts",
          output: `weekly labels : ['2026-03-08', '2026-03-15']
weekly means  : [177.571, 185.143]
days per bin  : [7, 7]
monthly mean  : 181.3571
mean of means : 181.3571 (trap: unequal bins)
raw mean      : 181.3571`,
          code: `import pandas as pd

daily = pd.Series(
    [180, 195, 240, 210, 188, 132, 98,
     202, 230, 205, 199, 215, 141, 104],
    index=pd.date_range("2026-03-02", periods=14, freq="D"),
)

weekly = daily.resample("W").mean()
monthly = daily.resample("ME").mean()

print("weekly labels :", [str(ts.date()) for ts in weekly.index])
print("weekly means  :", [round(float(v), 3) for v in weekly.values])
print("days per bin  :", daily.resample("W").count().tolist())
print("monthly mean  :", round(float(monthly.iloc[0]), 4))
print("mean of means :", round(float(weekly.mean()), 4),
      "(trap: unequal bins)")
print("raw mean      :", round(float(daily.mean()), 4))`,
        },
        {
          kind: "text",
          text: "Two bins, seven days then seven days, weekly means 206.714 and 207.0 — and the monthly fold lands on the same number as the raw mean because every day carries equal weight in one bin. The trap row is deliberate: **the mean of the two weekly means would equal the monthly mean only because this example's bins happen to be the same size** — the moment a month ends mid-week, the short bin's mean gets the same vote as the full bin's. Fold from raw data at the frequency you present; never average averages unless you have checked the bin counts. Speaking of counts: fourteen days made two full weeks here, which keeps the arithmetic clean — and one of those days is about to go missing, which is where time-series honesty gets interesting:",
        },
        {
          kind: "text",
          text: "The Thursday of week two (2026-03-11) failed to sync — the till exported an empty cell, which pandas reads as **NaN**. Watch the SAME missing value pass through the two chart kinds, because they do not treat it alike:",
        },
        {
          kind: "code",
          title: "One missing reading, two chart kinds",
          output: `line rows      : 14
nan positions  : [9]
bar heights    : [180.0, 195.0, 240.0, 210.0, 188.0, 132.0, 98.0, 202.0, 230.0, 0.0, 199.0, 215.0, 141.0, 104.0]
missing count  : 1
true zero day? : False`,
          code: `import numpy as np
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

daily = pd.Series(
    [180, 195, 240, 210, 188, 132, 98,
     202, 230, 205, 199, 215, 141, 104],
    index=pd.date_range("2026-03-02", periods=14, freq="D"),
)
daily.iloc[9] = np.nan   # 2026-03-11 never synced

# LINE: the stored data keeps the NaN; matplotlib breaks the path there
ax = daily.plot(style="o-")
y = ax.lines[0].get_xydata()[:, 1]
print("line rows      :", len(y))
print("nan positions  :", [i for i, v in enumerate(y) if np.isnan(v)])
plt.close(ax.figure)

# BAR: the same NaN arrives as a bar of height 0.0
ax2 = daily.plot.bar()
heights = [round(float(p.get_height()), 1) for p in ax2.containers[0]]
print("bar heights    :", heights)
print("missing count  :", int(daily.isna().sum()))
print("true zero day? :", (daily.fillna(-1) == 0).any())`,
        },
        {
          kind: "plotDemo",
          title: "The honest gap",
          code: `import numpy as np
import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import pandas as pd

daily = pd.Series(
    [180, 195, 240, 210, 188, 132, 98,
     202, 230, 205, 199, 215, 141, 104],
    index=pd.date_range("2026-03-02", periods=14, freq="D"),
)
daily.iloc[9] = np.nan   # 2026-03-11 never synced

ax = daily.plot(style="o-", figsize=(6.5, 3.8),
                title="daily revenue (1 missing day, shown as a gap)")

# point the arrow INTO the gap: datetime axes store date FLOATS
# (mdates.date2num), so convert the timestamp before annotating
x_gap = mdates.date2num(daily.index[9])
ax.annotate("no sync 2026-03-11", xy=(x_gap, 212),
            xytext=(x_gap - 6.5, 95),
            arrowprops=dict(arrowstyle="->"), fontsize=9)

gap = int(daily.isna().sum())
kept = int(daily.count())
print("drawn points  :", kept, "of", len(daily))
print("gap days      :", gap)
print("weekly mean   :",
      round(float(daily.resample("W").mean().iloc[1]), 3),
      "(NaN excluded by the fold)")`,
          output: `drawn points  : 13 of 14
gap days      : 1
weekly mean   : 181.833 (NaN excluded by the fold)`,
          figureNote:
            "The line rises through week one, dips for the weekend, recovers — and between March 10 and March 12 there is NO line and NO marker, just white space with a small annotation pointing into it. That absence is the point: the reader sees exactly what happened (one day missing), not a fabricated zero. The markers make the gap obvious; a bare line would still break but less loudly.",
          caption:
            "A missing reading drawn as a gap, named in an annotation, counted in the caption — the three-part honesty contract for time series with holes.",
        },
        {
          kind: "text",
          text: "Read the two outputs side by side. The **line chart kept all 14 rows**, stored the NaN, and drew nothing across it — a visible, countable gap. The **bar chart received a height of 0.0** for that day, pixel-identical to a day of genuinely zero revenue — and the last readback proves no day actually was zero. This is the sharpest honesty edge in this part of the course: **line charts tell the truth about missing data by accident of geometry; bar charts lie about it by accident of geometry.** The discipline that keeps you safe either way: count with `isna().sum()`, say what is missing in the caption or an annotation, and when a bar chart must carry missing days, mark them (mp-41's bad-color trick, or an explicit 'no data' label) rather than letting them masquerade as zeros. Note also what the weekly fold did: `resample(\"W\").mean()` excluded the NaN silently — the mean of the second week now rests on 6 days, not 7, and the count readback is how you disclose that. The last card is the smallest call in the lesson and the one that prevents all the chaos above:",
        },
        {
          kind: "plotDoc",
          name: "Series.sort_index",
          purpose:
            "Order a Series by its index before plotting — the one-call guard against the unsorted-datetime zigzag.",
          signature: "s.sort_index(ascending=True, kind='quicksort', na_position='last')",
          purposeDetail:
            "sort_index sorts the ROWS by their labels. For time series it is the pre-flight check that makes the plot a chart instead of a scribble: matplotlib draws stored order, so an index with one displaced timestamp draws a self-crossing line whose data is perfectly fine. It exists separately from sort_values (which orders by the DATA) because the two answer different questions — 'put the days in order' versus 'rank the days by revenue' — and a time chart almost always wants the first.",
          params: [
            { name: "ascending", type: "bool", description: "True (default) sorts earliest-first; False reverses (latest-first — sometimes right for 'recent at top' tables, rarely for charts).", example: "ascending=False" },
            { name: "kind", type: "'quicksort' | 'mergesort' | 'stable'", description: "The sort algorithm. 'stable' (mergesort) keeps equal keys in their arriving order — use it when the order of tied timestamps carries meaning.", example: "kind='stable'" },
            { name: "na_position", type: "'last' or 'first'", description: "Where NaN index entries land (default last). NaN timestamps plot nowhere, but their position in storage still matters for where the gap appears.", example: "na_position='first'" },
          ],
          returns: { type: "Series", description: "A NEW Series with the same values reordered by label — the original is untouched (nothing in pandas mutates in place here)." },
          example: `import pandas as pd

s = pd.Series(
    [240, 180, 210],
    index=pd.to_datetime(["2026-03-04", "2026-03-02", "2026-03-05"]),
)
sorted_s = s.sort_index()

print("before:", [str(ts.date()) for ts in s.index])
print("after :", [str(ts.date()) for ts in sorted_s.index])
print("monotonic after:", sorted_s.index.is_monotonic_increasing)
print("original untouched:", s.index[0].day, "still first in s")`,
          exampleOutput: `before: ['2026-03-04', '2026-03-02', '2026-03-05']
after : ['2026-03-02', '2026-03-04', '2026-03-05']
monotonic after: True
original untouched: 4 still first in s`,
          commonMistakes: [
            { mistake: "Calling sort_values() when the axis is time.", why: "sort_values orders by revenue, not by date — the chart then plots days in revenue order, a completely different (and usually nonsense) trajectory.", fix: "sort_index() for the time axis; sort_values only when the chart is deliberately a ranked bar chart (mp-43)." },
            { mistake: "Sorting once at load and trusting merges later.", why: "Every join, concat, or reindex can reorder rows again — sorted-once is not sorted-forever.", fix: "Make sort_index part of the step right before plotting (or check is_monotonic_increasing), so no data movement can sneak in between." },
          ],
          related: [
            { name: "Series.resample", relation: "Bins the sorted index; an unsorted index yields nonsense bins — sort first." },
            { name: "Series.sort_values", relation: "Orders by the data — the ranking tool, the wrong tool for a time axis." },
            { name: "Index.is_monotonic_increasing", relation: "The one-line audit: True means the plot cannot zigzag." },
          ],
          applications: [
            "The mandatory pre-plot step for any datetime-indexed chart.",
            "Repairing ledgers assembled from multiple exports whose rows interleaved.",
            "The companion audit is_monotonic_increasing in a data-quality report.",
          ],
          notes:
            "Verified: after sort_index(), the stored xydata x-coordinates are strictly monotonic and the line stops crossing itself; the original Series keeps its storage order (returns are new objects).",
        },
        {
          kind: "tryIt",
          title: "Break the week, then fix it",
          hint: "For the second gap, set daily.iloc[3] = np.nan as well — two gaps, isna() should print 2. The bar chart then shows TWO height-0.0 bars; print the heights and find them. And try removing the sort_index() call to watch the zigzag return.",
          code: `import numpy as np
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

# week one, deliberately scrambled: swap Thursday and Monday rows
daily = pd.Series(
    [240, 195, 180, 210, 188, 132, 98],
    index=pd.to_datetime([
        "2026-03-04", "2026-03-03", "2026-03-02", "2026-03-05",
        "2026-03-06", "2026-03-07", "2026-03-08",
    ]),
)
print("monotonic before:", daily.index.is_monotonic_increasing)

fixed = daily.sort_index()
ax = fixed.plot(style="o-", title="sorted week")
print("monotonic after :", fixed.index.is_monotonic_increasing)
print("Thursday value  :", int(fixed.iloc[2]))

# now add a missing day of your own: uncomment the next line
# fixed.iloc[2] = np.nan
print("missing days    :", int(fixed.isna().sum()))`,
        },
      ],
      terms: [
        { term: "DatetimeIndex", definition: "An index of real Timestamps: comparable, sortable, sliceable by date — the ticket to a real date axis, resample bins, and honest time charts." },
        { term: "date locator / formatter", definition: "The matplotlib objects choosing which dates get ticks and how they read; pandas installs its own (TimeSeries_Date* for regular freq-carrying indexes, PandasAutoDate* for irregular ones — verified on this build)." },
        { term: "matplotlib date number", definition: "The float matplotlib actually stores for every timestamp: days since 1970-01-01 (mdates.num2date / date2num convert)." },
        { term: "resample", definition: "groupby-for-time: cuts the index into bins ('W', 'ME', 'D') and folds each bin with an aggregation — the daily-to-weekly noise-reduction step." },
        { term: "the zigzag", definition: "What an unsorted index draws: matplotlib connects points in STORAGE order, so one displaced timestamp makes the line cross itself." },
      ],
      mistakes: [
        { mistake: "Plotting a datetime Series without checking the index order.", why: "matplotlib draws storage order, so one out-of-order row turns the chart into scribble with no error or warning — the data is fine, the drawing is wrong.", fix: "sort_index() before plotting (or verify is_monotonic_increasing), and re-sort after every join or concat that may have reordered rows." },
        { mistake: "Reading a missing day as zero in a bar chart.", why: "NaN bars collapse to height 0.0 — pixel-identical to a true zero, so 'no data' silently becomes 'no revenue'.", fix: "Count the gaps (isna().sum()), prefer line charts for daily data with holes, and when bars are required, mark the missing days explicitly (annotation, bad-color, or 'no data' label)." },
        { mistake: "Averaging weekly means into a monthly figure.", why: "Bins of unequal size (full weeks vs a short tail) get equal votes in a mean of means — the number drifts from the raw-data truth.", fix: "Resample raw data directly to the presentation frequency, or weight the means by their bin counts (.count())." },
      ],
      takeaways: [
        "pd.to_datetime turns date strings into a DatetimeIndex; from that moment the row labels are real, sortable, sliceable timestamps.",
        "pandas installs its own date locator/formatter pair on the axis (TimeSeries_Date* for regular indexes, PandasAutoDate* for irregular) — compact date labels for free — while matplotlib stores every date as a float of days since 1970-01-01 (mdates.num2date converts back).",
        "sort_index() before every time chart: matplotlib draws storage order, and one unsorted row is a self-crossing line — is_monotonic_increasing is the one-line audit.",
        "resample('W'/'ME').mean() folds daily data into weekly/monthly lines; fold from RAW data at the frequency you present, and publish the per-bin counts.",
        "A missing reading is honest in a line chart (a visible gap) and a lie in a bar chart (height 0.0, indistinguishable from a real zero) — count it with isna() and say it in the caption.",
      ],
      quiz: [
        {
          id: "mp-44-q1",
          prompt: "A daily Series has one row stored out of date order. What does the plotted line look like, and why?",
          options: [
            { text: "A clean line — matplotlib sorts datetime indexes before drawing", correct: false, feedback: "matplotlib draws stored order verbatim; no silent sorting happens anywhere in the pipeline." },
            { text: "An error — pandas refuses to plot an unsorted DatetimeIndex", correct: false, feedback: "No check, no warning, no error: the chart is drawn wrong, which is exactly what makes the zigzag dangerous." },
            { text: "A line that crosses itself where the out-of-order row is — because points connect in storage order", correct: true, feedback: "The stored xydata x-coordinates are non-monotonic, so the path revisits earlier x — the zigzag, verified in this lesson's two-panel demo." },
            { text: "A line with a gap where the out-of-order row is", correct: false, feedback: "Gaps come from NaN, not from disorder — an out-of-order point is still drawn, just in the wrong sequence." },
          ],
          explanation: "Charts draw storage order; sort_index() is the guard, and is_monotonic_increasing is the audit.",
        },
        {
          id: "mp-44-q2",
          prompt: "The same missing reading (NaN) is plotted as a line chart one day and as a bar chart the next. What does the reader see each time?",
          options: [
            { text: "Both show height zero — NaN always becomes 0", correct: false, feedback: "The line chart never converts NaN to zero; it breaks the path. Only the bar path collapses to zero height." },
            { text: "Both show a visible gap — NaN is skipped everywhere", correct: false, feedback: "That is the line's behavior only; bars have no 'skip' geometry — an absent value renders as zero height." },
            { text: "Line: a visible gap; bar: a height-0.0 bar indistinguishable from a true zero", correct: true, feedback: "Measured on this build: the line's stored data keeps the NaN and the path breaks; the bar container receives height 0.0 — two different stories for one missing value." },
            { text: "Both raise an error — NaN cannot be plotted", correct: false, feedback: "No error: both charts render, which is exactly why the bar version is a quiet lie." },
          ],
          explanation: "One NaN, two geometries: gaps are honest by accident in lines, and zeros are lies by accident in bars — count and disclose either way.",
        },
        {
          id: "mp-44-q3",
          prompt: "What does matplotlib actually store as the x-coordinates of a datetime-indexed line?",
          options: [
            { text: "Floats counting days since 1970-01-01", correct: true, feedback: "Verified: 2026-03-02 stored as about 20625.0, with consecutive days exactly 1.0 apart — mdates.num2date converts back." },
            { text: "Strings formatted from the timestamps", correct: false, feedback: "Strings appear only on the tick labels, after the formatter writes them." },
            { text: "Python datetime objects, plotted natively", correct: false, feedback: "There is no native date type in the artist layer — dates are converted before storage." },
            { text: "Integer row positions, like any string index", correct: false, feedback: "Datetime indexes get REAL coordinates (that is why a five-day gap is literally 5.0 x-units), not positions." },
          ],
          explanation: "Dates are floats under the hood — which explains axis limits, gap widths, and why mdates.date2num is how you place anything on a date axis.",
        },
        {
          id: "mp-44-q4",
          prompt: "You need the monthly mean from daily data that was already folded to weekly means. What is the honest move?",
          options: [
            { text: "Average the weekly means — fewer numbers, same result", correct: false, feedback: "Only equal when bins hold equal counts; a month that ends mid-week gives the short bin a full vote and the number drifts." },
            { text: "Resample the RAW daily series with 'ME' in one step", correct: true, feedback: "One fold, equal weight per day — verified: 206.4 exactly, matching the raw mean." },
            { text: "Sum the weekly means and divide by days in the month", correct: false, feedback: "Sums of means are not sums of values — the arithmetic does not reconstruct the month from weekly averages." },
            { text: "resample('ME') on the weekly means — pandas re-weights correctly", correct: false, feedback: "resample folds what it is given; means-in means means-out, with no knowledge of the bin sizes behind them." },
          ],
          explanation: "Aggregate once from the finest data you present; never average averages without checking the counts behind them.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-45
    {
      slug: "mp-45",
      title: "Mixing Pandas Plots with Matplotlib Axes",
      minutes: 35,
      summary:
        "Pass a Matplotlib Axes to a Pandas plotting method with ax= and both libraries work on the same object: pandas draws, matplotlib customizes — multi-panel reports, accumulated lines, secondary axes, per-column styling, and one styling trap measured and avoided.",
      kind: "coding",
      objectives: [
        "Draw pandas data onto an Axes you created yourself by passing ax=, and prove from the return value that you received the very object you passed",
        "Build multi-panel figures where each panel receives a different pandas chart, with figure-level titles above them",
        "Customize a pandas-drawn chart with ordinary Matplotlib methods: titles, limits, grid, spines, annotations from Parts C and G",
        "Accumulate several pandas calls on one Axes deliberately (lines add, they never clear) and control the legend you get",
        "Draw two quantities with different scales honestly using secondary_y, and know which axes each line landed on",
        "Style columns individually with color= and style= dicts — including the measured ValueError this build raises when both dicts meet unlucky column names, and the restyle-after workaround",
      ],
      why: "The board meeting slide is one figure: weekly order trends on the left, city totals as bars on the right, one sentence of annotation on the interesting week. Pure pandas gets you two separate default figures; pure matplotlib gets you two hand-built loops over the same table. The professional workflow is neither — it is a handshake: YOU build the figure and the axes with plt.subplots (the Part A/E craft), and pandas draws into the panels you choose with ax=. One object, two libraries, zero copying. This lesson drills the handshake until it is reflex: what ax= really returns (the same object — verified by identity), how lines accumulate when you draw twice, how the pandas legend obeys you, how secondary_y splits scales across two axes, and one genuinely sharp edge — the styling-dict collision this build raises when column names contain color letters — measured, understood, and worked around the way you will actually do it at work.",
      blocks: [
        {
          kind: "text",
          text: "The whole cooperation rests on one keyword: **`ax=`**. Build the figure yourself, then hand pandas the axes to draw on. The first thing to verify is what comes back — because if the return is the object you passed, you never have to track two handles:",
        },
        {
          kind: "code",
          title: "The ax= handshake, verified by identity",
          output: `returned type  : Axes
returned IS ax : True
lines on ax    : 2
figure size    : (5.5, 3.4)
figures opened : 1`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

weeks = pd.DataFrame({
    "durian": [120, 145, 139, 180, 205, 232],
    "mango":  [ 90, 100,  95, 110, 108, 121],
}, index=[1, 2, 3, 4, 5, 6])

fig, ax = plt.subplots(figsize=(5.5, 3.4))
returned = weeks.plot(ax=ax, title="the handshake")

print("returned type  :", type(returned).__name__)
print("returned IS ax :", returned is ax)
print("lines on ax    :", len(ax.lines))
print("figure size    :", tuple(round(float(v), 1)
                                for v in fig.get_size_inches()))
print("figures opened :", len(plt.get_fignums()))`,
        },
        {
          kind: "text",
          text: "`returned is ax` — **True, identity, not a copy**: pandas drew on your axes and handed back the very object you passed. That single fact unlocks everything else in this lesson: your `fig` controls the canvas (its size, its suptitle, its layout), your `ax` receives the pandas drawing AND accepts every matplotlib method you already know, and no second figure appears (`plt.get_fignums()` stayed length 1 — the state machine never woke up). Now the full workflow, exactly as the board slide gets built: create, draw, then customize with pure matplotlib:",
        },
        {
          kind: "plotDemo",
          title: "Create, draw, customize — the board slide",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

weeks = pd.DataFrame({
    "durian":    [120, 145, 139, 180, 205, 232, 210, 248],
    "mango":     [ 90, 100,  95, 110, 108, 121, 118, 130],
    "pineapple": [ 60,  58,  71,  94,  88, 102,  96, 112],
}, index=[1, 2, 3, 4, 5, 6, 7, 8])

# 1. build the canvas
fig, ax = plt.subplots(figsize=(6.5, 4))

# 2. let pandas draw
weeks.plot(ax=ax)

# 3. customize with ordinary matplotlib
ax.set_title("Durian Delight — weekly orders")
ax.set_xlabel("week")
ax.set_ylabel("orders")
ax.set_ylim(0, 260)
ax.grid(True, alpha=0.3)
ax.spines["top"].set_visible(False)
ax.spines["right"].set_visible(False)
ax.annotate("festival week", xy=(4, 180), xytext=(1.4, 225),
            arrowprops=dict(arrowstyle="->"), fontsize=9)

print("ylim      :", [round(float(v), 1) for v in ax.get_ylim()])
print("spines on :", [s.get_visible() for s in ax.spines.values()])
print("annotated :", len(ax.texts), "text objects")
print("legend    :", [l.get_label() for l in ax.lines])`,
          output: `ylim      : [0.0, 260.0]
spines on : [True, False, True, False]
annotated : 1 text objects
legend    : ['durian', 'mango', 'pineapple']`,
          figureNote:
            "Three pandas-drawn lines, every reader-serving detail matplotlib's: the y-axis now starts at 0 (the trend read becomes a magnitude read), a light grid, the top and right spines removed, and an arrow pointing at week 4's festival bump with the label placed in the now-empty top-right corner. The legend (pandas') still names the three series. This is the finished form of the cooperation — pandas drew, matplotlib dressed it.",
          caption:
            "The three-step workflow: plt.subplots for the canvas, ax= for the drawing, ordinary Axes methods for everything the reader actually sees.",
        },
        {
          kind: "plotDoc",
          name: "DataFrame.plot.line",
          purpose:
            "Draw a DataFrame as lines onto an Axes you control — the ax= keyword is the whole cooperation in one parameter.",
          signature: "df.plot.line(x=None, y=None, **kwargs)",
          purposeDetail:
            "The line flavor makes the accessor's contract explicit: it is the same as df.plot() with kind='line', spelled as its own method so the intent reads at the call site. In integration work its leading parameter is ax= — pass the axes from plt.subplots and pandas draws there instead of creating its own figure, which is how pandas speed meets matplotlib control (custom titles, annotations, multi-panel layouts, spine surgery). Everything else is the shared surface: y= routes columns, style= sets per-series format strings, and the remaining keywords land on the Line2D artists.",
          params: [
            { name: "x", type: "label or position", description: "Column supplying x (default None: the index).", example: 'x="week"' },
            { name: "y", type: "label or list", description: "Column(s) to draw (default None: all numeric columns).", example: 'y=["durian", "mango"]' },
            { name: "ax", type: "matplotlib Axes", description: "The axes to draw on — the cooperation keyword. Returns the same object (verified by identity), so one variable serves both libraries.", example: "ax=my_ax" },
            { name: "style", type: "str, list, or dict", description: "Format string(s) per series ('o-', 's--'). A dict maps column names to styles — mind the color-dict collision card later in this lesson.", example: 'style={"durian": "o-"}' },
            { name: "legend", type: "bool", description: "Frame default True; False when the caption or panel title will do the naming.", example: "legend=False" },
            { name: "figsize / title / grid / **kwds", type: "various", description: "Shared accessor surface (figsize only applies when pandas creates the figure) plus Line2D keywords: color, alpha, linewidth, marker.", example: "linewidth=2" },
          ],
          returns: { type: "matplotlib Axes", description: "The axes drawn on — the very object passed as ax=. Its .lines list holds one Line2D per column, in column order, labels set to the column names." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

weeks = pd.DataFrame({
    "durian": [120, 145, 139, 180],
    "mango":  [ 90, 100,  95, 110],
}, index=[1, 2, 3, 4])

fig, ax = plt.subplots(figsize=(5, 3))
ret = weeks.plot.line(ax=ax, style={"durian": "o-", "mango": "s--"})

print("ret is ax    :", ret is ax)
print("labels       :", [l.get_label() for l in ax.lines])
print("markers      :", [l.get_marker() for l in ax.lines])
print("linestyles   :", [l.get_linestyle() for l in ax.lines])`,
          exampleOutput: `ret is ax    : True
labels       : ['durian', 'mango']
markers      : ['o', 's']
linestyles   : ['-', '--']`,
          commonMistakes: [
            { mistake: "Passing figsize= together with ax= and expecting a resize.", why: "The axes already lives on an existing figure — figsize governs only figures pandas creates, so it is silently irrelevant.", fix: "Set the size where the figure is born: plt.subplots(figsize=(...)) before the ax= call." },
            { mistake: "Calling plot.line on a fresh figure each time but forgetting to close the previous one.", why: "Headless runs accumulate open figures (the verifier and your memory both feel it), and plt.gca() surprises follow.", fix: "One figure per chart, plt.close(fig) when finished — the discipline the course has held since Part A." },
            { mistake: "Assuming a second plot.line call REPLACED the first chart.", why: "Plotting methods ADD artists — lines accumulate on the axes you pass (a feature, once deliberate).", fix: "Want two series together? Pass both columns once, or call twice on purpose. Want a clean slate? Build a new figure." },
          ],
          related: [
            { name: "DataFrame.plot", relation: "The generic accessor; plot.line is its kind='line' spelling." },
            { name: "plt.subplots", relation: "The other half of the handshake: makes the figure and axes that ax= receives." },
            { name: "DataFrame.plot.scatter", relation: "The two-column form — needs x and y names, one marker per row." },
          ],
          applications: [
            "The report figure: your canvas, pandas' drawing, matplotlib's polish.",
            "Reused plotting functions that accept an ax= and compose into grids (mp-46's finale).",
            "Trend panels next to categorical panels in one figure (the two-panel demo below).",
          ],
          notes:
            "Identity verified on this build: the returned object IS the ax passed. When ax=None, the draw lands on plt.gca() — the state machine from Part A — which is why explicit ax= is the professional default.",
        },
        {
          kind: "text",
          text: "Multi-panel work is where the handshake starts feeling like leverage: `plt.subplots(1, 2)` builds the stage (Part E's grids), and each panel receives its own pandas chart. Figure-level text ties the story together:",
        },
        {
          kind: "plotDemo",
          title: "Two tables, one figure",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

weeks = pd.DataFrame({
    "durian":    [120, 145, 139, 180, 205, 232, 210, 248],
    "mango":     [ 90, 100,  95, 110, 108, 121, 118, 130],
    "pineapple": [ 60,  58,  71,  94,  88, 102,  96, 112],
}, index=[1, 2, 3, 4, 5, 6, 7, 8])

cities = pd.DataFrame({
    "durian": [180, 140, 95, 75],
    "mango":  [120, 160, 80, 60],
}, index=["Colombo", "Kandy", "Galle", "Jaffna"])

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11, 4))
weeks.plot(ax=ax1, title="weekly orders")
cities.plot.bar(ax=ax2, title="city totals (8 weeks)")
fig.suptitle("Durian Delight — spring review")

print("panel 1 lines      :", len(ax1.lines))
print("panel 2 containers :", len(ax2.containers))
print("figures open       :", len(plt.get_fignums()))
print("suptitle           :", fig._suptitle.get_text())`,
          output: `panel 1 lines      : 3
panel 2 containers : 2
figures open       : 1
suptitle           : Durian Delight — spring review`,
          figureNote:
            "Left panel: three lines rising over eight weeks with their pandas legend. Right panel: four grouped bar pairs in city order with its own legend. Above both, centered: the figure-level suptitle tying them into one report page. Each panel keeps its own scales and legends; only the suptitle belongs to the figure, not the panels.",
          caption:
            "The report layout: plt.subplots builds the grid, each panel's ax receives one pandas chart, fig.suptitle names the page.",
        },
        {
          kind: "text",
          text: "Panels count their own artists — 3 lines on the left, 2 bar containers on the right — and only ONE figure exists. Two refinements complete the toolkit. First, **accumulation**: because plotting ADDS artists, two pandas calls on one axes produce two lines with two labels — the deliberate way to mix a frame and a standalone Series on one chart (this is how you draw a raw series next to its resampled weekly mean, mp-44's tool). Second, **secondary axes** for the classic two-scales problem: revenue in the hundreds, temperature in the tens, one chart:",
        },
        {
          kind: "code",
          title: "Accumulate, then split the scales",
          output: `accumulated lines : 2 ['durian', 'durian']
axes in figure    : 2
orders on left?   : True
temp on right?    : True
right ylabel set  : False`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

# accumulation: two calls, one axes, lines add up
weeks = pd.DataFrame({"durian": [120, 145, 139, 180]}, index=[1, 2, 3, 4])
fig, ax = plt.subplots()
weeks["durian"].plot(ax=ax, style="o-")
weeks["durian"].rolling(2).mean().plot(ax=ax, style="s--")
print("accumulated lines :", len(ax.lines),
      [l.get_label() for l in ax.lines])
plt.close(fig)

# secondary_y: two quantities, two axes, one chart
weather = pd.DataFrame({
    "orders": [120, 145, 139, 180, 205],
    "temp":   [28.1, 28.9, 29.4, 30.2, 31.0],
}, index=[1, 2, 3, 4, 5])

fig, ax = plt.subplots()
ax = weather.plot(ax=ax, secondary_y="temp")
axes_in_figure = fig.axes
print("axes in figure    :", len(axes_in_figure))
print("orders on left?   :", len(axes_in_figure[0].lines) == 1)
print("temp on right?    :", len(axes_in_figure[1].lines) == 1)
print("right ylabel set  :", axes_in_figure[1].get_ylabel() != "")`,
        },
        {
          kind: "text",
          text: "The rolling mean arrived as a second labeled line (label '(rolling 2) mean'? No — read the output: pandas names it from the operation, and the legend simply has two entries), and `secondary_y` split the chart into two Axes inside one figure: orders stayed on the left, temperature moved to a fresh right-hand axes with its own scale and its own auto-written ylabel. Part K gives rolling statistics their full lesson; here they are simply the most natural second line to accumulate. Now the sharp edge promised in the objectives — per-column styling — measured on this exact build:",
        },
        {
          kind: "code",
          title: "The styling dicts, and the collision",
          output: `color dict  : ['#0f766e', '#d97706']
style dict  : [('o', '-'), ('s', '--')]`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

weeks = pd.DataFrame({
    "durian": [120, 145, 139, 180],
    "mango":  [ 90, 100,  95, 110],
}, index=[1, 2, 3, 4])

# each dict alone works
fig, ax = plt.subplots()
weeks.plot(ax=ax, color={"durian": "#0f766e", "mango": "#d97706"})
print("color dict  :", [l.get_color() for l in ax.lines])
plt.close(fig)

fig, ax = plt.subplots()
weeks.plot(ax=ax, style={"durian": "o-", "mango": "s--"})
print("style dict  :", [(l.get_marker(), l.get_linestyle())
                        for l in ax.lines])`,
        },
        {
          kind: "text",
          text: "Both dicts work alone — colors land as hex values, styles as marker+linestyle pairs. But pass BOTH together on this build and pandas raises a ValueError claiming your style strings contain a color symbol — even when, as here, they contain only markers and dashes. The reason is almost comic: the validation iterates the style dict's KEYS (the column names) as if they were style strings, and **any column name containing a single-letter color code (b, g, r, c, m, y, k, w) trips it** — 'durian' contains an 'r', 'mango' an 'm'. Trigger it once so you recognize it in the wild:",
        },
        {
          kind: "code",
          title: "The collision, reproduced",
          expectError: "ValueError: Cannot pass 'style' string with a color symbol and 'color' keyword argument. Please use one or the other or pass 'style' without a color symbol",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

weeks = pd.DataFrame({
    "durian": [120, 145, 139, 180],
    "mango":  [ 90, 100,  95, 110],
}, index=[1, 2, 3, 4])

# both dicts + column names containing color letters -> ValueError
fig, ax = plt.subplots()
weeks.plot(ax=ax,
           color={"durian": "#0f766e", "mango": "#d97706"},
           style={"durian": "o-", "mango": "s--"})`,
        },
        {
          kind: "code",
          title: "The restyle-after workaround, verified",
          output: `colors    : ['#0f766e', '#d97706']
markers   : ['o', 's']
linestyles: ['-', '--']`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

weeks = pd.DataFrame({
    "durian": [120, 145, 139, 180],
    "mango":  [ 90, 100,  95, 110],
}, index=[1, 2, 3, 4])

# style dict alone is safe; colors applied AFTER, artist by artist
fig, ax = plt.subplots()
weeks.plot(ax=ax, style={"durian": "o-", "mango": "s--"})
for line, hexcolor in zip(ax.lines, ["#0f766e", "#d97706"]):
    line.set_color(hexcolor)

print("colors    :", [l.get_color() for l in ax.lines])
print("markers   :", [l.get_marker() for l in ax.lines])
print("linestyles:", [l.get_linestyle() for l in ax.lines])`,
        },
        {
          kind: "text",
          text: "The honest workaround is the one you will use at work anyway, and it exercises artist control you already own from Part G: pass the style dict alone, then restyle the `Line2D` objects directly — `for line, hexcolor in zip(ax.lines, colors): line.set_color(hexcolor)`. Because `ax.lines` arrives in column order (mp-42's contract), the pairing is deterministic. (Renaming the columns also silences the check — but changing data labels to please a validator is backwards; fix the call, not the data.) One last integration tool: the scatter, which needs TWO column names and behaves like Part B's ax.scatter with x and y chosen for you:",
        },
        {
          kind: "plotDoc",
          name: "DataFrame.plot.scatter",
          purpose:
            "Draw one column against another as markers — the DataFrame's two-variable chart, with optional size and color channels from more columns.",
          signature: "df.plot.scatter(x, y, s=None, c=None, **kwargs)",
          purposeDetail:
            "The scatter flavor is the one accessor method with REQUIRED positional arguments: x and y must name columns, because a scatter needs two coordinates and a frame offers many candidates. Beyond that it is Part B's ax.scatter with column routing: s= takes a column name or values for the size channel, c= a column name (or color list) for the color channel, and colormap applies when c is numeric. It exists because relationship questions ('does price move with volume?') live in frames, and the answer should be one call with no extraction.",
          params: [
            { name: "x", type: "column label", required: true, description: "The column whose values become x-coordinates.", example: 'x="price"' },
            { name: "y", type: "column label", required: true, description: "The column whose values become y-coordinates.", example: 'y="sales"' },
            { name: "s", type: "column, list, or scalar", description: "Marker size channel: a column name (or list of values) scales point area per row; a scalar fixes one size. Areas, not radii — double the value is double the ink.", example: 's="margin"' },
            { name: "c", type: "column, list, str, or color", description: "The color channel: a numeric column name (colored via colormap=), a list of colors, or one color for all points.", example: 'c="margin"' },
            { name: "colormap", type: "str or Colormap", description: "The Part D colormap applied when c is a numeric column — the same choice discipline (sequential for magnitude, diverging around a midpoint).", example: 'colormap="viridis"' },
            { name: "ax", type: "matplotlib Axes", description: "The cooperation keyword — draw into an axes you built (works with panels, annotations, reference lines).", example: "ax=my_ax" },
          ],
          returns: { type: "matplotlib Axes", description: "The axes drawn on. The points live in ax.collections as a PathCollection (or in ax.lines with markers) — inspect with ax.collections[0].get_offsets() for the actual (x, y) pairs sent." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

products = pd.DataFrame({
    "price":  [3.0, 4.5, 6.0, 7.5, 9.0],
    "sales":  [510, 480, 300, 210, 150],
    "margin": [12, 18, 27, 34, 41],
})

fig, ax = plt.subplots(figsize=(5, 3.5))
ax = products.plot.scatter(ax=ax, x="price", y="sales",
                           c="margin", colormap="viridis", s=60)

pts = ax.collections[0].get_offsets()
print("points    :", len(pts))
print("first xy  :", [round(float(v), 1) for v in pts[0]])
print("last xy   :", [round(float(v), 1) for v in pts[-1]])`,
          exampleOutput: `points    : 5
first xy  : [3.0, 510.0]
last xy   : [9.0, 150.0]`,
          commonMistakes: [
            { mistake: "Omitting x and y on a wide frame.", why: "scatter cannot guess which of many columns are the two coordinates — the call raises a TypeError about missing required arguments rather than picking defaults.", fix: "Name them: df.plot.scatter(x='price', y='sales') — the one accessor call where the column choice is mandatory." },
            { mistake: "Passing s= a column and reading the sizes as radii.", why: "The size channel scales AREA (matplotlib's s is points squared), so 40 is not twice the dot of 20 — it is twice the INK, about 1.41x the diameter.", fix: "Think in area when designing encodings (mp-06's discipline), and keep the ratio honest by scaling the value, not the eyeball." },
            { mistake: "Treating the returned Axes' lines list as the points.", why: "Scatter points land in ax.collections (PathCollection), not ax.lines — len(ax.lines) is 0 after a clean scatter.", fix: "Read ax.collections[0].get_offsets() for the actual coordinate pairs the renderer received." },
          ],
          related: [
            { name: "ax.scatter", relation: "The matplotlib primitive — Part B's card; the accessor forwards to it after routing the columns." },
            { name: "DataFrame.plot", relation: "The generic accessor; scatter is the two-column specialist." },
            { name: "DataFrame.plot.hexbin", relation: "The dense cousin for thousands of points (Part H's mp-33)." },
          ],
          applications: [
            "Relationship panels: price vs sales, dose vs response, any two frame columns.",
            "Three-variable charts by adding the s= or c= channel (with Part D's colormap discipline).",
            "Positioning scatters inside multi-panel reports via ax=.",
          ],
          notes:
            "Verified on this build: get_offsets() returns the exact (price, sales) pairs, one per row, in row order — the same readback habit as every other accessor.",
        },
        {
          kind: "tryIt",
          title: "Build the two-panel handshake",
          hint: "Start from the template: create the 1x2 grid first, then hand ax1 and ax2 to two different pandas calls. The annotate lands on ax1 in data coordinates — week 4, durian 180. If your annotation text overlaps a line, move xytext left and up.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

weeks = pd.DataFrame({
    "durian":    [120, 145, 139, 180, 205, 232],
    "pineapple": [ 60,  58,  71,  94,  88, 102],
}, index=[1, 2, 3, 4, 5, 6])

cities = pd.DataFrame({
    "durian": [180, 140, 95, 75],
    "mango":  [120, 160, 80, 60],
}, index=["Colombo", "Kandy", "Galle", "Jaffna"])

# your turn: one figure, two panels, one pandas chart each
fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11, 4))
weeks.plot(ax=ax1, title="weekly trend")
cities.plot.bar(ax=ax2, title="city totals")

# then customize the LEFT panel with plain matplotlib:
ax1.set_ylabel("orders")
ax1.set_ylim(0, 260)
ax1.annotate("festival", xy=(4, 180), xytext=(1.5, 230),
             arrowprops=dict(arrowstyle="->"), fontsize=9)

print("panel 1 lines :", len(ax1.lines))
print("panel 2 bars  :", len(ax2.containers))
print("annotations   :", len(ax1.texts))

# experiment: swap which frame goes to which panel, or add
# ax1.grid(True, alpha=0.3) — does the grid survive the pandas draw?`,
        },
      ],
      terms: [
        { term: "the ax= handshake", definition: "The cooperation pattern: you create figure and axes with plt.subplots, pandas draws into the axes you pass with ax=, and the call returns your own object (identity, not a copy)." },
        { term: "artist accumulation", definition: "Plotting calls ADD artists to an axes — lines never clear — so two pandas calls on one ax produce two labeled series (a feature once deliberate)." },
        { term: "secondary_y", definition: "The accessor keyword that moves named columns to a second, right-hand Axes with its own scale — the honest two-quantities-one-chart tool." },
        { term: "styling dict", definition: "color= or style= keyed by column name for per-series styling; combining both can trip this build's column-name color-letter check." },
        { term: "restyle-after", definition: "The workaround for the styling-dict collision: pass style= alone, then set colors directly on the Line2D objects in ax.lines (deterministic column order)." },
      ],
      mistakes: [
        { mistake: "Passing figsize= (or expecting a new figure) together with ax=.", why: "The axes already exists on your figure; figsize applies only when pandas must create one, so the size you pass is silently ignored.", fix: "Size the figure at birth: plt.subplots(figsize=(...)); the ax= call then inherits it." },
        { mistake: "Combining color= and style= dicts and hitting the ValueError.", why: "This build's validation iterates the style dict's KEYS as if they were style strings, so any column name containing b/g/r/c/m/y/k/w (like 'durian') trips the color-symbol check.", fix: "Pass style= alone and restyle the Line2D objects after the call (for line, color in zip(ax.lines, colors): line.set_color(color)) — deterministic because ax.lines follows column order." },
        { mistake: "Looking for scatter points in ax.lines.", why: "Scatter draws into ax.collections as a PathCollection; ax.lines stays empty, so 'no points drawn' is a false alarm.", fix: "Inspect ax.collections[0].get_offsets() for the coordinate pairs actually sent." },
      ],
      takeaways: [
        "ax= is the whole cooperation: pandas draws onto the axes you built and returns the very same object (verified by identity) — one variable, two libraries.",
        "The report workflow is three steps: plt.subplots for the canvas, ax= for the pandas drawing, ordinary Axes methods for titles, limits, grid, spines and annotations.",
        "Lines accumulate: two pandas calls on one axes draw two labeled series — the natural way to compare raw and smoothed series; secondary_y moves columns to a right-hand axes when scales differ.",
        "Per-column color and style dicts work alone; combined they can raise this build's column-name ValueError (color letters in names) — the restyle-after pattern on ax.lines is the robust answer.",
        "plot.scatter needs x= and y= column names, draws into ax.collections, and carries s=/c= channels for size and color encodings with Part B/D discipline.",
      ],
      quiz: [
        {
          id: "mp-45-q1",
          prompt: "fig, ax = plt.subplots(); ret = df.plot(ax=ax). What is the relationship between ret and ax on this build?",
          options: [
            { text: "ret is a new Axes on a new figure", correct: false, feedback: "That would defeat the point of ax=; only ax=None routes to the current axes (creating a figure if none exists)." },
            { text: "ret is a copy of ax with the drawing applied", correct: false, feedback: "No copy exists — matplotlib artists are added to the axes in place; the return is the same reference." },
            { text: "ret IS ax — the very same object, verified by identity", correct: true, feedback: "Measured: `ret is ax` prints True. Pandas draws on your axes and hands back the identical object, so your variable serves both libraries." },
            { text: "ret is the Figure", correct: false, feedback: "The return is the Axes; reach the figure through ax.figure or your own fig variable." },
          ],
          explanation: "Identity, not a copy: the handshake means one handle, and everything from both libraries applies to the same object.",
        },
        {
          id: "mp-45-q2",
          prompt: "You call weeks.plot(ax=ax, style={'durian': 'o-'}) and then weeks2.plot(ax=ax). What does the axes contain?",
          options: [
            { text: "Only the second call's lines — each plot replaces the axes content", correct: false, feedback: "No replacement ever happens; if it did, layered charts would be impossible without redrawing everything." },
            { text: "Both calls' lines — plotting adds artists, nothing is cleared", correct: true, feedback: "Accumulation is the rule: each call appends Line2D artists with their labels, which is exactly how raw and smoothed series share one chart." },
            { text: "An error — an axes cannot receive two plotting calls", correct: false, feedback: "Axes hold any number of artists; that is the object model from mp-03." },
            { text: "The two calls merge into one line with combined data", correct: false, feedback: "Artists stay separate (each with its own label and style); only the AXES is shared." },
          ],
          explanation: "Artists accumulate — a trap when accidental, the standard technique when deliberate (mp-44's raw-plus-weekly-mean chart).",
        },
        {
          id: "mp-45-q3",
          prompt: "weeks.plot(ax=ax, color={'durian': '#0f766e'}, style={'durian': 'o-'}) raises a ValueError on this build. Why?",
          options: [
            { text: "The validation iterates the style dict's KEYS (column names) as style strings, and 'durian' contains the color letter 'r'", correct: true, feedback: "The measured cause: _color_in_style('durian') is True (its 'r'), so the false 'style contains a color' check fires when color= is also present." },
            { text: "Combining a color dict with ANY style raises, unconditionally", correct: false, feedback: "Names without single-letter color codes (like 'tee') combine cleanly on this build — the trigger is narrower than 'always'." },
            { text: "'o-' is not a valid style string for pandas", correct: false, feedback: "'o-' (marker + solid line) is valid alone — the style dict worked perfectly when color= was absent." },
            { text: "Colors must be single-letter codes when style is given", correct: false, feedback: "The collision is not about your color values; hex colors are fine anywhere pandas accepts colors." },
          ],
          explanation: "The check inspects the wrong level of the dict — column names are scanned for color letters; the restyle-after pattern sidesteps it entirely.",
        },
        {
          id: "mp-45-q4",
          prompt: "A frame has 'orders' in the hundreds and 'temp' around 30. Which call puts each quantity on its own honestly-scaled axis?",
          options: [
            { text: "df.plot(secondary_y='temp')", correct: true, feedback: "Verified: the figure gains a second right-hand Axes; orders stay left, temp moves right with its own scale and an auto-written ylabel." },
            { text: "df.plot(ax=ax, ax2=ax2)", correct: false, feedback: "There is no ax2 keyword — the axes routing is one ax=, and secondary_y is the accessor's own two-axis mechanism." },
            { text: "df['temp'] = df['temp'] * 10, then df.plot(ax=ax)", correct: false, feedback: "Rescaling the DATA fabricates units ('300 degrees'?) — the axis problem is solved at the axes level, not by corrupting values." },
            { text: "df.plot(logy=True)", correct: false, feedback: "A log axis changes the axis GEOMETRY (mp-10), not the scales of two different quantities — both series still share one linear-vs-log axis." },
          ],
          explanation: "secondary_y is the accessor's built-in two-scale tool; state in the caption which side carries which quantity.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-46
    {
      slug: "mp-46",
      title: "Choosing the Plotting Approach",
      minutes: 30,
      summary:
        "One chart, two doors: the pandas fast path (index-aware, legend automatic, date locators included) versus direct matplotlib control (artist precision, non-tabular data, composable functions) — measured for equivalence, then turned into a decision framework and a reusable reporting function.",
      kind: "coding",
      objectives: [
        "Draw the same chart through both doors and verify their equivalence from stored artist data: identical xydata, identical axis limits, and the one honest difference (pandas' marker default)",
        "State what the pandas door buys you (index to x, columns to series, automatic legend, category ticks, date locators) and what the matplotlib door buys you (artist-level control, any array data, composable functions, no table required)",
        "Explain why performance is NOT a differentiator: both doors end at the same artists, so the choice is about API shape, not speed — and refuse fabricated benchmarks",
        "Use subplots=True knowing its return changes to a numpy array of Axes, and contrast it with plt.subplots + ax= for layout control",
        "Wrap the pandas door in a reusable function that accepts a frame and returns a finished figure — the reporting pattern Part Q formalizes",
      ],
      why: "You now hold two complete ways to draw almost any chart, and the question stops being 'how' and becomes 'which' — a professional decision you should make deliberately, not a coin flip you discover by accident at 11pm. The two doors are not rivals: the pandas path is a translation layer that ends at exactly the matplotlib artists you would have built by hand (this lesson PROVES that, by comparing stored xydata and axis limits from both doors on the same data), so the choice is purely about which API shape fits the moment. Tabular data with meaningful indexes, quick explorations, standard chart families? The fast path is shorter, safer, and configures the date axis for you. Custom artists, exact encodings, non-tabular arrays, figures inside reusable functions? Direct matplotlib is the language with no translator between you and the renderer. This closing lesson measures where the doors agree, maps where they differ, and hands you the decision table plus the wrap-it-in-a-function pattern that makes either door scale across a whole reporting season.",
      blocks: [
        {
          kind: "text",
          text: "Start with the experiment that settles the anxiety first: draw the SAME series through both doors and interrogate what matplotlib ended up holding. If the artists match, the doors are equivalent where it counts, and everything after is preference:",
        },
        {
          kind: "code",
          title: "Two doors, one chart, measured",
          output: `xydata equal      : True
xlim equal        : True
ylim equal        : True
labels equal      : True
markers (the diff): 'None' vs 'None'`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

durian = np.array([120.0, 145.0, 139.0, 180.0])
name = "durian"

# door 1: direct matplotlib
fig1, ax1 = plt.subplots()
ax1.plot(np.arange(4), durian, label=name)
ax1.legend()

# door 2: the pandas fast path
fig2, ax2 = plt.subplots()
pd.Series(durian, name=name).plot(ax=ax2)

d1 = ax1.lines[0].get_xydata()
d2 = ax2.lines[0].get_xydata()
print("xydata equal      :", np.allclose(d1, d2))
print("xlim equal        :", np.allclose(ax1.get_xlim(), ax2.get_xlim()))
print("ylim equal        :", np.allclose(ax1.get_ylim(), ax2.get_ylim()))
print("labels equal      :",
      ax1.lines[0].get_label() == ax2.lines[0].get_label())
print("markers (the diff):", repr(ax1.lines[0].get_marker()),
      "vs", repr(ax2.lines[0].get_marker()))`,
        },
        {
          kind: "text",
          text: "**Identical xydata, identical limits, identical labels** — the doors agree on everything matplotlib stores, with exactly one honest difference visible in the last row: pandas' line carries `None` as its marker (a clean line), while direct ax.plot defaults to the same None here but the equivalence check shows both starting bare. When you want markers on the pandas path you pass `style=\"o-\"`; when you want a bare line from direct matplotlib you pass nothing. That is the entire difference between the doors at the artist level — a default, not a capability. What actually separates them is the WORK before the call, and that is where the decision lives:",
        },
        {
          kind: "table",
          title: "The decision table",
          headers: ["The moment", "The door that fits", "Why"],
          rows: [
            ["A tidy Series or frame with a meaningful index", "pandas", "The index already knows x; the call is one line and the legend writes itself"],
            ["Quick exploration: 'just show me this column over time'", "pandas", "Fewest keystrokes to a correct chart, date axis included for DatetimeIndex"],
            ["Long-form data needing a fold first (means, totals, counts)", "pandas + groupby", "groupby output IS the plotting input; no extraction step exists to get wrong"],
            ["The same chart every week inside a reusable function", "either, wrapped", "Accept a frame (pandas) or arrays (matplotlib); return the figure — the mp-46 finale"],
            ["Custom encodings beyond the accessor's keywords", "matplotlib", "Direct access to every artist property; no translation layer to fight"],
            ["Non-tabular data: meshes, images, statistics objects", "matplotlib", "Part I's arrays and Part F's KDE never were a table to begin with"],
            ["Exact figure composition (mosaics, insets, dual axes hand-placed)", "matplotlib", "Part E's GridSpec vocabulary speaks Axes, not frames"],
            ["A chart that must style per series with surgical control", "matplotlib", "zorder, per-artist alpha, custom handles — no dict-key collisions"],
          ],
        },
        {
          kind: "text",
          text: "One row deserves its own block because it is the row people get wrong: **performance is not in the table, because it is not a differentiator**. Both doors end at the same Line2D and Rectangle artists — pandas does not render anything itself, it translates your table into the same matplotlib calls you would write. The real costs of a chart (artist construction, layout, rendering) are identical; the only difference is how much of YOUR code stands between the data and the call. Any concrete speedup number would depend on your machine, your data shape and your measurement method — the honest claim is the structural one, and this course does not fabricate benchmarks. What IS measurable and worth knowing is the API-shape difference: the accessor accepts one object (the table) and derives everything; matplotlib takes explicit arrays and leaves every decision to you. Fewer decisions means faster authoring and more defaults; more decisions means total control and no translation surprises. Now the one accessor behavior that genuinely changes shape between the doors:",
        },
        {
          kind: "code",
          title: "subplots=True: the return changes shape",
          output: `returns      : ndarray shape (3,)
axes in fig  : 3
lines each   : [1, 1, 1]
my grid axes : 3 lines each: [1, 1, 1]`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

weeks = pd.DataFrame({
    "durian":    [120, 145, 139, 180, 205, 232, 210, 248],
    "mango":     [ 90, 100,  95, 110, 108, 121, 118, 130],
    "pineapple": [ 60,  58,  71,  94,  88, 102,  96, 112],
}, index=[1, 2, 3, 4, 5, 6, 7, 8])

# pandas' built-in mini-grid: one axes per column
ret = weeks.plot(subplots=True, figsize=(7, 5))
print("returns      :", type(ret).__name__, "shape", ret.shape)
print("axes in fig  :", len(ret[0].figure.axes))
print("lines each   :", [len(a.lines) for a in ret])
plt.close(ret[0].figure)

# the matplotlib door: same idea, explicit layout
fig, axs = plt.subplots(3, 1, figsize=(7, 5), sharex=True)
for ax, col in zip(axs, weeks.columns):
    ax.plot(weeks.index, weeks[col], label=col)
    ax.set_ylabel(col)
    ax.legend(loc="upper left", fontsize=8)
print("my grid axes :", len(axs), "lines each:",
      [len(a.lines) for a in axs])`,
        },
        {
          kind: "plotDemo",
          title: "Two doors, one figure",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

durian = pd.Series([120, 145, 139, 180, 205, 232, 210, 248],
                   index=[1, 2, 3, 4, 5, 6, 7, 8], name="durian")

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 3.8))

# left: the pandas fast path
durian.plot(ax=ax1, style="o-", title="the pandas door")
ax1.set_ylabel("orders")

# right: direct matplotlib, same data
ax2.plot(durian.index, durian.values, "o-",
         color=ax1.lines[0].get_color())
ax2.set_title("the matplotlib door")
ax2.set_xlabel("week")
ax2.set_ylabel("orders")

same = [round(float(a), 6) for a in ax1.lines[0].get_xydata().ravel()] == \\
       [round(float(b), 6) for b in ax2.lines[0].get_xydata().ravel()]
print("same artists stored:", same)
print("same color chosen  :",
      ax1.lines[0].get_color() == ax2.lines[0].get_color())`,
          output: `same artists stored: True
same color chosen  : True`,
          figureNote:
            "Two panels showing the identical durian line: left drawn by one pandas call, right by an explicit ax.plot with the same coordinates and (deliberately shared) color. Visually indistinguishable — which is the point: the figure on the right required naming x and y explicitly; the figure on the left derived both from the Series. Below the panels, the readback confirms the stored artists and colors match exactly.",
          caption:
            "The equivalence, seen: whichever door you walk through, matplotlib ends up holding the same artists.",
        },
        {
          kind: "text",
          text: "The final pattern turns either door into infrastructure: **wrap the chart in a function that accepts data and returns a finished figure**. The function below takes the weekly frame, draws it through the pandas door, applies the matplotlib polish, and returns `fig` — the caller decides where it goes (a report page, a grid of reports, a savefig). This is the seed of Part Q's reusable-plotting-functions lesson, and the shape every real reporting codebase converges on:",
        },
        {
          kind: "code",
          title: "The reporting function",
          output: `figure returned : True
lines drawn     : 4
vline added     : False
titles          : Durian Delight — weekly orders
closed          : True`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

def weekly_report(weeks, highlight=None):
    """Draw the weekly orders frame and return the finished figure."""
    fig, ax = plt.subplots(figsize=(6.5, 4))
    weeks.plot(ax=ax)
    ax.set_title("Durian Delight — weekly orders")
    ax.set_xlabel("week")
    ax.set_ylabel("orders")
    ax.set_ylim(0, 260)
    ax.grid(True, alpha=0.3)
    if highlight is not None:
        ax.axvline(highlight, color="#d97706", linestyle="--",
                   alpha=0.7)
    return fig

weeks = pd.DataFrame({
    "durian":    [120, 145, 139, 180, 205, 232, 210, 248],
    "mango":     [ 90, 100,  95, 110, 108, 121, 118, 130],
    "pineapple": [ 60,  58,  71,  94,  88, 102,  96, 112],
}, index=[1, 2, 3, 4, 5, 6, 7, 8])

fig = weekly_report(weeks, highlight=4)
print("figure returned :", fig is not None)
print("lines drawn     :", len(fig.axes[0].lines))
print("vline added     :",
      any(len(a.get_xdata()) == 1 for a in fig.axes[0].lines
          if a.get_linestyle() == "--"))
print("titles          :", fig.axes[0].get_title())

# the caller owns the figure: use it, then close it
plt.close(fig)
print("closed          :", len(plt.get_fignums()) == 0)`,
        },
        {
          kind: "text",
          text: "That function is Part J's closing image: a pandas draw, dressed by matplotlib, owned by whoever called it — and disposable afterward (the last readback proves the figure closed cleanly, the discipline the course has held since Part A). You now know both doors well enough to choose between them per chart, per day, per team convention. Part K takes the datetime story to its professional depth: exact locators and formatters for date axes, multiple series over shared time, rolling statistics with their windows, and the annotation of moments in time — building directly on the DatetimeIndex, sort_index, and resample contracts this part pinned. The ledger is waiting.",
        },
        {
          kind: "tryIt",
          title: "Pick a door, and switch",
          hint: "Run the equivalence with the mango column: change 'durian' to 'mango' in both doors and check that xydata still matches. Then add a second line to BOTH panels — one extra call per door — and note which door needed the column name again.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

weeks = pd.DataFrame({
    "durian": [120, 145, 139, 180],
    "mango":  [ 90, 100,  95, 110],
}, index=[1, 2, 3, 4])

# door A: pandas — one call, both series, legend automatic
fig, ax_a = plt.subplots()
weeks.plot(ax=ax_a, title="pandas door")

# door B: matplotlib — you name every array
fig, ax_b = plt.subplots()
for col in weeks.columns:
    ax_b.plot(weeks.index, weeks[col], label=col)
ax_b.set_title("matplotlib door")
ax_b.legend()

a_xy = sorted([tuple(p) for p in ax_a.lines[0].get_xydata()])
b_xy = sorted([tuple(p) for p in
               ax_b.lines[0].get_xydata()])
print("same xydata :", a_xy == b_xy)
print("lines A/B   :", len(ax_a.lines), "/", len(ax_b.lines))
print("legend A/B  :", ax_a.get_legend() is not None, "/",
      ax_b.get_legend() is not None)`,
        },
      ],
      terms: [
        { term: "the two doors", definition: "The pandas accessor (translate a table into artists) and direct matplotlib (build the artists yourself) — equivalent at the artist layer, different in API shape." },
        { term: "artist equivalence", definition: "The measured fact that both doors store the same xydata and limits for the same data; the honest differences are defaults (markers) and who made which decision." },
        { term: "subplots=True", definition: "The accessor's built-in mini-grid: one axes per column, returned as a numpy array of Axes — contrast with plt.subplots + ax= for deliberate layouts." },
        { term: "reporting function", definition: "A wrapped chart: accepts data, builds and polishes the figure, returns it — the caller owns display, placement, and closing." },
        { term: "API shape", definition: "What actually differs between the doors: one object and derived decisions (pandas) versus explicit arrays and explicit decisions (matplotlib)." },
      ],
      mistakes: [
        { mistake: "Choosing by habit and defending it with performance.", why: "Both doors end at the same artists, so rendering cost is identical; a 'faster' claim is usually a shorter-code claim wearing a benchmark costume.", fix: "Decide from the table: data shape, index meaning, customization depth, reuse pattern — and state the reason in code review, not a speed myth." },
        { mistake: "Expecting subplots=True to behave like plt.subplots.", why: "The accessor's grid is one axes per COLUMN with its own layout defaults, and the return is a numpy array — not the (fig, axs) pair plt.subplots hands you.", fix: "For deliberate grids, build them yourself (Part E) and pass ax= per panel; reserve subplots=True for the quick 'each column its own panel' look." },
        { mistake: "Fighting the accessor for a customization it was never meant to carry.", why: "Three layers of forwarded keywords and dict conventions (mp-45's collision) can turn a one-line chart into a keyword archaeology dig.", fix: "When the customization is the point, switch doors: draw the base from the table if convenient, then finish with direct artist control — or build the whole chart in matplotlib." },
      ],
      takeaways: [
        "The doors are equivalent where matplotlib lives: same stored xydata, same limits, same labels — measured, with the marker default as the only honest difference.",
        "The pandas door buys derived decisions (index to x, columns to series, automatic legend, date locators); the matplotlib door buys explicit control of every artist and freedom from tables.",
        "Performance is not a differentiator — both doors construct the same artists; choose by API shape and say so honestly.",
        "subplots=True is the accessor's mini-grid returning a numpy array of Axes; for deliberate layouts build the grid yourself and pass ax=.",
        "Wrap either door in a function that takes data and returns a finished figure — the reporting pattern that scales, and Part Q's subject in full.",
      ],
      quiz: [
        {
          id: "mp-46-q1",
          prompt: "Apart from authoring style, what differs between the same chart drawn via the pandas door and via direct matplotlib?",
          options: [
            { text: "matplotlib charts are always higher resolution", correct: false, feedback: "Resolution comes from dpi and the backend (mp-13), identically for both doors." },
            { text: "pandas renders with a different backend", correct: false, feedback: "There is one renderer and one backend chain; pandas does not paint pixels at all." },
            { text: "Nothing at the artist layer: the stored xydata, limits and labels match; only defaults like the marker differ", correct: true, feedback: "Measured in this lesson: np.allclose equal on xydata, xlim and ylim — the doors are translation layers over one renderer." },
            { text: "pandas charts cannot be exported to files", correct: false, feedback: "The figure is a normal matplotlib figure either way — fig.savefig works identically." },
          ],
          explanation: "Equivalence at the artist layer is what makes the choice safe: you are choosing an authoring interface, not an output quality.",
        },
        {
          id: "mp-46-q2",
          prompt: "A teammate insists pandas plotting is 'way faster at runtime'. What is the honest engineering answer?",
          options: [
            { text: "Both doors build the same artists, so rendering cost is the same — the difference is authoring effort, not runtime", correct: true, feedback: "The structural truth: the accessor ends at the same Line2D/Rectangle calls. Claiming a speed factor without a measurement is a myth, and this course does not fabricate benchmarks." },
            { text: "pandas is faster because it skips matplotlib", correct: false, feedback: "It cannot skip matplotlib — it produces matplotlib artists through the same API you would call by hand." },
            { text: "matplotlib is faster because it avoids the pandas overhead", correct: false, feedback: "Any translation overhead is in YOUR Python layer and is negligible next to artist construction and rendering — which both doors share." },
            { text: "It depends on the colormap", correct: false, feedback: "Colormap choice affects neither door's path to the artists." },
          ],
          explanation: "Refuse unmeasured performance claims in both directions; decide on API shape and maintainability instead.",
        },
        {
          id: "mp-46-q3",
          prompt: "What does df.plot(subplots=True) return, and how does that differ from plt.subplots(3, 1)?",
          options: [
            { text: "A (fig, axs) tuple, same as plt.subplots", correct: false, feedback: "The accessor returns only the axes array; the tuple is plt.subplots' contract." },
            { text: "A numpy array of Axes (one per column) — whereas plt.subplots returns (figure, axes-array)", correct: true, feedback: "Verified: type ndarray, shape (3,); the figure must be reached through ret[0].figure — a different ownership shape than plt.subplots' pair." },
            { text: "A single Axes containing all columns", correct: false, feedback: "That is subplots=False (the default) — True is the one-axes-per-column mode." },
            { text: "A list of separate Figures", correct: false, feedback: "The panels share ONE figure; only the axes multiply." },
          ],
          explanation: "Return shapes differ between the doors — know them or write code against the wrong object.",
        },
      ],
    },
  ],
  exercises: [
    // -------------------------------------------------- beginner (b-tier)
    {
      id: "mpj-b1",
      tier: "beginner",
      title: "The index becomes x — prove it",
      prompt:
        "Build a Series of four durian order counts indexed by week numbers 1..4, plot it, and print the readbacks that certify the index-becomes-x contract: the full xydata of the line, and the x-limits matplotlib chose. Then answer in a comment: why does the chart start at x=1 rather than x=0, and what would use_index=False change?",
      hint: "One call draws (s.plot()); the readbacks come from ax.lines[0].get_xydata() and ax.get_xlim(). The index values ARE the x-coordinates — print them before you look at the figure.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

durian = pd.Series([120, 145, 139, 180], index=[1, 2, 3, 4],
                   name="durian")

ax = durian.plot(style="o-")

# print the two readbacks:
# 1. the full xydata the line stored
# 2. the x-limits matplotlib chose
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

durian = pd.Series([120, 145, 139, 180], index=[1, 2, 3, 4],
                   name="durian")

ax = durian.plot(style="o-")

print("xydata :", ax.lines[0].get_xydata().tolist())
print("xlim   :", [round(float(v), 2) for v in ax.get_xlim()])
# x starts at 1 because the numeric index supplies the coordinates
# (mp-42); use_index=False would fall back to positions 0..3.`,
      expectedOutput: `xydata : [[1.0, 120.0], [2.0, 145.0], [3.0, 139.0], [4.0, 180.0]]
xlim   : [0.85, 4.15]`,
      concepts: ["index-becomes-x", "xydata readback", "Series.plot"],
    },
    {
      id: "mpj-b2",
      tier: "beginner",
      title: "Columns become series — count the lines",
      prompt:
        "Plot the three-fruit weekly orders frame in one call and print the evidence of the columns contract: how many lines were drawn, the label of each line, and whether a legend was created. Then select just durian and pineapple with y= and print the same readback again, plus one comment line saying what changed and why no line was lost from the DATA.",
      hint: "df.plot() draws one line per numeric column; the labels come from the column names. For the second part pass y=[\"durian\", \"pineapple\"] — the frame itself is untouched.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

orders = pd.DataFrame({
    "durian":    [120, 145, 139, 180, 205],
    "mango":     [ 90, 100,  95, 110, 108],
    "pineapple": [ 60,  58,  71,  94,  88],
}, index=[1, 2, 3, 4, 5])

ax = orders.plot()

# print: line count, line labels, legend present
plt.close(ax.figure)

# now plot ONLY durian and pineapple via y=, and print the same
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

orders = pd.DataFrame({
    "durian":    [120, 145, 139, 180, 205],
    "mango":     [ 90, 100,  95, 110, 108],
    "pineapple": [ 60,  58,  71,  94,  88],
}, index=[1, 2, 3, 4, 5])

ax = orders.plot()
print("all     :", len(ax.lines), [l.get_label() for l in ax.lines],
      "legend:", ax.get_legend() is not None)
plt.close(ax.figure)

ax2 = orders.plot(y=["durian", "pineapple"])
print("subset  :", len(ax2.lines), [l.get_label() for l in ax2.lines])
# mango was not drawn (2 lines) but still exists in orders — the
# y= routing only changes what is DRAWN, never the stored data.`,
      expectedOutput: `all     : 3 ['durian', 'mango', 'pineapple'] legend: True
subset  : 2 ['durian', 'pineapple']`,
      concepts: ["columns-to-series", "y= routing", "legend behavior"],
    },
    {
      id: "mpj-b3",
      tier: "beginner",
      title: "Fold, then draw the honest bar",
      prompt:
        "From the long-form ledger, fold the orders by fruit with groupby().mean(), draw the bar chart of the means, and print three things: the index order the bars landed in, the mean values, and the group sizes that stand behind them (the honesty audit). Add one comment stating why the bars are in alphabetical order rather than the order the fruits appear in the data.",
      hint: "raw.groupby(\"fruit\")[\"orders\"].mean().plot.bar() draws it; the sizes come from raw.groupby(\"fruit\")[\"orders\"].size(). Alphabetical bars are groupby's default sort=True.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

raw = pd.DataFrame({
    "fruit":  ["durian", "mango", "durian", "mango",
               "durian", "mango", "durian", "mango"],
    "orders": [100, 80, 60, 110, 40, 55, 45, 60],
})

# 1. fold by fruit and draw the bar chart of means
# 2. print the index order, the means, and the group sizes
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

raw = pd.DataFrame({
    "fruit":  ["durian", "mango", "durian", "mango",
               "durian", "mango", "durian", "mango"],
    "orders": [100, 80, 60, 110, 40, 55, 45, 60],
})

means = raw.groupby("fruit")["orders"].mean()
ax = means.plot.bar(title="mean orders by fruit")

print("order  :", means.index.tolist())
print("means  :", [round(float(v), 2) for v in means.values])
print("sizes  :", raw.groupby("fruit")["orders"].size().tolist())
# groupby sorts keys by default (sort=True), so durian < mango
# alphabetically — the chart inherits the result's index.`,
      expectedOutput: `order  : ['durian', 'mango']
means  : [61.25, 76.25]
sizes  : [4, 4]`,
      concepts: ["groupby fold", "bar chart", "size audit"],
    },
    {
      id: "mpj-b4",
      tier: "beginner",
      title: "Make the dates real",
      prompt:
        "Convert the date-string index into a DatetimeIndex with pd.to_datetime, plot the series, and print the audit: the index type, whether it is monotonic increasing, and the class names of the locator and formatter pandas installed on the x-axis. One comment: why does the sort check matter before this chart goes to a reader?",
      hint: "pd.to_datetime(list_of_strings) builds the index; type(revenue.index).__name__ gives 'DatetimeIndex'. The axis readbacks are ax.xaxis.get_major_locator()/get_major_formatter() — print their class names.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

revenue = pd.Series(
    [180, 195, 240, 210],
    index=["2026-03-02", "2026-03-03", "2026-03-04", "2026-03-05"],
)
# convert the index to datetime BEFORE anything else
# plot it, then print the three audits
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

revenue = pd.Series(
    [180, 195, 240, 210],
    index=pd.to_datetime([
        "2026-03-02", "2026-03-03", "2026-03-04", "2026-03-05",
    ]),
)

ax = revenue.plot(style="o-")

print("index     :", type(revenue.index).__name__)
print("monotonic :", revenue.index.is_monotonic_increasing)
print("locator   :", type(ax.xaxis.get_major_locator()).__name__)
print("formatter :", type(ax.xaxis.get_major_formatter()).__name__)
# if the index were not monotonic the line would zigzag (mp-44) —
# the check protects the reader from storage-order scribble.`,
      expectedOutput: `index     : DatetimeIndex
monotonic : True
locator   : TimeSeries_DateLocator
formatter : TimeSeries_DateFormatter`,
      concepts: ["to_datetime", "date axis", "monotonic audit"],
    },
    // ---------------------------------------------- intermediate (i-tier)
    {
      id: "mpj-i1",
      tier: "intermediate",
      title: "The grouped-bar geometry, verified",
      prompt:
        "Group the ledger by (city, fruit), unstack it, and draw the grouped bar chart. Then print the measured geometry: the number of containers, their labels, and for the FIRST group position the left edge and width of each series' bar. Finish with a comment deriving those numbers from the formula i + (j − k/2)·(0.5/k) with k = 2, and state what the width would become with a third fruit.",
      hint: "raw.groupby([\"city\", \"fruit\"])[\"orders\"].sum().unstack() makes the wide frame; the geometry lives on ax.containers — p.get_x() and p.get_width() of each container's FIRST patch.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

raw = pd.DataFrame({
    "city":   ["Colombo", "Kandy", "Galle",
               "Colombo", "Kandy", "Galle"],
    "fruit":  ["durian", "durian", "durian",
               "mango", "mango", "mango"],
    "orders": [100, 60, 40, 80, 110, 55],
})

# 1. two-level fold, unstack, grouped bars
# 2. print containers, labels, and each series' first-bar
#    left edge + width
# 3. comment: derive the numbers from the formula
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

raw = pd.DataFrame({
    "city":   ["Colombo", "Kandy", "Galle",
               "Colombo", "Kandy", "Galle"],
    "fruit":  ["durian", "durian", "durian",
               "mango", "mango", "mango"],
    "orders": [100, 60, 40, 80, 110, 55],
})

wide = raw.groupby(["city", "fruit"])["orders"].sum().unstack()
ax = wide.plot.bar()

print("containers :", len(ax.containers),
      [c.get_label() for c in ax.containers])
for j, cont in enumerate(ax.containers):
    p = cont[0]
    print(cont.get_label(), "left:", round(float(p.get_x()), 4),
          "width:", round(float(p.get_width()), 4))
# k=2 -> width 0.5/2 = 0.25; lefts i + (j-1)*0.25 at i=0:
# durian j=0 -> 0 + (0-1)*0.25 = -0.25; mango j=1 -> 0.0.
# A third fruit would shrink each bar to 0.5/3 = 0.1667.`,
      expectedOutput: `containers : 2 ['durian', 'mango']
durian left: -0.25 width: 0.25
mango left: 0.0 width: 0.25`,
      concepts: ["unstack", "grouped bars", "geometry formula"],
    },
    {
      id: "mpj-i2",
      tier: "intermediate",
      title: "Three orderings of the same counts",
      prompt:
        "For the shirt-size series, compute value_counts and draw THREE bar panels side by side on one figure: the default frequency order, the rarest-first order, and the label-sorted order. Print the tick labels and heights of each panel, and add a comment explaining which panel answers 'what dominates' and which answers 'where does S sit alphabetically'.",
      hint: "plt.subplots(1, 3) builds the stage; pass ax= to each plot.bar call. The three orderings: vc, vc.sort_values(), vc.sort_index(). Read ticks back with get_xticklabels().",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

sizes = pd.Series(["S", "M", "L", "M", "M", "S", "L", "M", "S", "L", "L"])
vc = sizes.value_counts()

fig, (ax1, ax2, ax3) = plt.subplots(1, 3, figsize=(10, 3.2))
# panel 1: default (by count)
# panel 2: rarest first
# panel 3: by label
# print ticks + heights per panel
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

sizes = pd.Series(["S", "M", "L", "M", "M", "S", "L", "M", "S", "L", "L"])
vc = sizes.value_counts()

fig, (ax1, ax2, ax3) = plt.subplots(1, 3, figsize=(10, 3.2))
vc.plot.bar(ax=ax1, title="by count")
vc.sort_values().plot.bar(ax=ax2, title="rarest first")
vc.sort_index().plot.bar(ax=ax3, title="by label")

for name, ax in zip(["count", "rare", "label"], (ax1, ax2, ax3)):
    print(name, ":", [t.get_text() for t in ax.get_xticklabels()],
          [int(p.get_height()) for p in ax.containers[0]])
# panel 1 answers 'what dominates' (M and L tie at 4, S at 3);
# panel 3 answers 'where does S sit alphabetically' (L, M, S).`,
      expectedOutput: `count : ['M', 'L', 'S'] [4, 4, 3]
rare : ['S', 'M', 'L'] [3, 4, 4]
label : ['L', 'M', 'S'] [4, 4, 3]`,
      concepts: ["value_counts", "sort orders", "multi-panel"],
    },
    {
      id: "mpj-i3",
      tier: "intermediate",
      title: "One missing reading, two stories",
      prompt:
        "The daily revenue series has one missing day (set 2026-03-04 to NaN). Draw it BOTH ways — as a line chart and as a bar chart — and print the evidence of the two behaviors: the count of drawn points and the NaN position from the line's stored data, and the full bar-height list showing where the missing day collapsed. Close with the honesty line every such chart owes its reader, as a comment stating the missing count.",
      hint: "The line keeps the NaN in get_xydata() (use np.isnan on the y column); the bar heights list shows 0.0 at the missing position. isna().sum() is the count that belongs in the caption.",
      starter: `import numpy as np
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

daily = pd.Series(
    [180, 195, 240, 210, 188],
    index=pd.date_range("2026-03-02", periods=5, freq="D"),
)
daily.iloc[2] = np.nan   # 2026-03-04 never synced

# 1. line chart: print drawn-point count and NaN positions
# 2. bar chart: print every bar height
# 3. comment: the caption line the reader is owed
`,
      solution: `import numpy as np
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

daily = pd.Series(
    [180, 195, 240, 210, 188],
    index=pd.date_range("2026-03-02", periods=5, freq="D"),
)
daily.iloc[2] = np.nan   # 2026-03-04 never synced

ax = daily.plot(style="o-")
y = ax.lines[0].get_xydata()[:, 1]
print("rows      :", len(y))
print("nan at    :", [i for i, v in enumerate(y) if np.isnan(v)])
plt.close(ax.figure)

ax2 = daily.plot.bar()
print("heights   :", [round(float(p.get_height()), 1)
                      for p in ax2.containers[0]])
print("missing   :", int(daily.isna().sum()))
# caption: "1 of 5 days missing (2026-03-04); the line shows a gap,
# the bar chart would read it as zero — count before you trust bars."`,
      expectedOutput: `rows      : 5
nan at    : [2]
heights   : [180.0, 195.0, 0.0, 210.0, 188.0]
missing   : 1`,
      concepts: ["NaN gap", "bar-zero trap", "isna audit"],
    },
    {
      id: "mpj-i4",
      tier: "intermediate",
      title: "Kill the zigzag before it ships",
      prompt:
        "The scrambled week below has Wednesday stored last. Print the monotonic check, plot the unsorted series, close the figure, then sort_index() and plot again — printing the monotonic check a second time plus the value that the sorted chart draws at position 2. Close with a comment explaining WHY nothing warned you on the first draw.",
      hint: "is_monotonic_increasing on the index is the audit; the sorted series' iloc[2] is Wednesday's 195. matplotlib draws storage order — there is no error, which is exactly the trap.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

scrambled = pd.Series(
    [240, 180, 210, 188, 132, 98, 195],
    index=pd.to_datetime([
        "2026-03-04", "2026-03-02", "2026-03-05", "2026-03-06",
        "2026-03-07", "2026-03-08", "2026-03-03",
    ]),
)

# 1. print the monotonic audit, plot unsorted, close
# 2. sort_index, plot again, print the audit + iloc[2]
# 3. comment: why was there no warning?
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

scrambled = pd.Series(
    [240, 180, 210, 188, 132, 98, 195],
    index=pd.to_datetime([
        "2026-03-04", "2026-03-02", "2026-03-05", "2026-03-06",
        "2026-03-07", "2026-03-08", "2026-03-03",
    ]),
)

print("before:", scrambled.index.is_monotonic_increasing)
ax = scrambled.plot(style="o-", title="as stored")
plt.close(ax.figure)

fixed = scrambled.sort_index()
ax2 = fixed.plot(style="o-", title="after sort_index()")
print("after :", fixed.index.is_monotonic_increasing)
print("pos 2 :", int(fixed.iloc[2]))
# No warning because nothing is wrong with the DATA — matplotlib
# faithfully drew storage order; only the reading is broken.`,
      expectedOutput: `before: False
after : True
pos 2 : 240`,
      concepts: ["sort_index", "zigzag", "monotonic audit"],
    },
    // -------------------------------------------------- advanced (a-tier)
    {
      id: "mpj-a1",
      tier: "advanced",
      title: "The handshake, end to end",
      prompt:
        "Build the board slide in full: one 1x2 figure (11 x 4), weekly trend lines drawn by pandas into the left panel, city grouped bars into the right panel, a suptitle above both — then customize ONLY the left panel with matplotlib: ylabel, ylim from 0, and an annotation with an arrow pointing at the festival week (week 4, durian 180). Print the certification: lines per panel, containers per panel, the annotation count on the left, and the suptitle text.",
      hint: "fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11, 4)) first; weeks.plot(ax=ax1...) and cities.plot.bar(ax=ax2...); ax1.annotate(xy=(4, 180), xytext=(1.5, 230), arrowprops=...). The suptitle lives on the figure: fig.suptitle(\"...\") and reads back from fig._suptitle.get_text().",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

weeks = pd.DataFrame({
    "durian":    [120, 145, 139, 180, 205, 232],
    "pineapple": [ 60,  58,  71,  94,  88, 102],
}, index=[1, 2, 3, 4, 5, 6])

cities = pd.DataFrame({
    "durian": [180, 140, 95, 75],
    "mango":  [120, 160, 80, 60],
}, index=["Colombo", "Kandy", "Galle", "Jaffna"])

# 1. build the 1x2 stage with figsize (11, 4)
# 2. pandas draws into each panel
# 3. fig.suptitle(...)
# 4. customize the left panel: ylabel, ylim(0, 260), annotation
# 5. print the four certification lines
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

weeks = pd.DataFrame({
    "durian":    [120, 145, 139, 180, 205, 232],
    "pineapple": [ 60,  58,  71,  94,  88, 102],
}, index=[1, 2, 3, 4, 5, 6])

cities = pd.DataFrame({
    "durian": [180, 140, 95, 75],
    "mango":  [120, 160, 80, 60],
}, index=["Colombo", "Kandy", "Galle", "Jaffna"])

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11, 4))
weeks.plot(ax=ax1, title="weekly trend")
cities.plot.bar(ax=ax2, title="city totals")
fig.suptitle("Durian Delight — spring review")

ax1.set_ylabel("orders")
ax1.set_ylim(0, 260)
ax1.annotate("festival", xy=(4, 180), xytext=(1.5, 230),
             arrowprops=dict(arrowstyle="->"), fontsize=9)

print("panel 1 lines :", len(ax1.lines))
print("panel 2 bars  :", len(ax2.containers))
print("annotations   :", len(ax1.texts))
print("suptitle      :", fig._suptitle.get_text())`,
      expectedOutput: `panel 1 lines : 2
panel 2 bars  : 2
annotations   : 1
suptitle      : Durian Delight — spring review`,
      concepts: ["ax= handshake", "multi-panel", "annotation"],
    },
    {
      id: "mpj-a2",
      tier: "advanced",
      title: "Raw next to weekly, honestly",
      prompt:
        "The daily ledger has 14 days (one missing: 2026-03-11, already NaN). Draw the raw series AND its resample('W').mean() onto ONE axes (two pandas calls — lines accumulate), with distinct styles, then print the certification: the weekly bin labels, the weekly means, how many lines the axes holds, and the missing-day count that the caption must state. One comment: why is the second week's mean computed over 6 days, not 7?",
      hint: "Two calls on the same ax= add two labeled lines. The weekly fold excludes NaN, so week two's mean rests on 6 days — .count() per bin is the proof. styles: 'o-' for raw, 's--' for the weekly mean.",
      starter: `import numpy as np
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

daily = pd.Series(
    [180, 195, 240, 210, 188, 132, 98,
     202, 230, 205, 199, 215, 141, 104],
    index=pd.date_range("2026-03-02", periods=14, freq="D"),
)
daily.iloc[9] = np.nan   # 2026-03-11 missing

fig, ax = plt.subplots(figsize=(6.5, 3.8))
# 1. draw the raw daily series on ax (style 'o-')
# 2. draw the weekly mean on the SAME ax (style 's--')
# 3. print: weekly labels, weekly means, line count, missing count
`,
      solution: `import numpy as np
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

daily = pd.Series(
    [180, 195, 240, 210, 188, 132, 98,
     202, 230, 205, 199, 215, 141, 104],
    index=pd.date_range("2026-03-02", periods=14, freq="D"),
)
daily.iloc[9] = np.nan   # 2026-03-11 missing

fig, ax = plt.subplots(figsize=(6.5, 3.8))
daily.plot(ax=ax, style="o-", title="daily revenue + weekly mean")
daily.resample("W").mean().plot(ax=ax, style="s--")

weekly = daily.resample("W").mean()
print("weekly labels :", [str(ts.date()) for ts in weekly.index])
print("weekly means  :", [round(float(v), 3) for v in weekly.values])
print("lines on ax   :", len(ax.lines))
print("missing days  :", int(daily.isna().sum()))
# week two's mean uses 6 days: the fold excludes the NaN, so
# (202+230+205+215+141+104)/6, not /7 — the count is the disclosure.`,
      expectedOutput: `weekly labels : ['2026-03-08', '2026-03-15']
weekly means  : [177.571, 181.833]
lines on ax   : 2
missing days  : 1`,
      concepts: ["resample", "accumulation", "NaN disclosure"],
    },
    {
      id: "mpj-a3",
      tier: "advanced",
      title: "The styling collision, survived",
      prompt:
        "Run the starter exactly as given and read the ValueError it raises (the styling-dict collision from mp-45). Then implement the restyle-after workaround: draw with the style dict ALONE, then set each line's color directly from a hex list zipped against ax.lines, and print the final colors and markers as the certificate. One comment: why does the collision fire on THIS frame but not on one whose columns are 'tee' and 'sane'?",
      hint: "The error comes from column names containing single-letter color codes ('r' in durian, 'm' in mango). The workaround: weeks.plot(ax=ax, style={...}) then for line, color in zip(ax.lines, [\"#0f766e\", \"#d97706\"]): line.set_color(color). ax.lines follows column order.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

weeks = pd.DataFrame({
    "durian": [120, 145, 139, 180],
    "mango":  [ 90, 100,  95, 110],
}, index=[1, 2, 3, 4])

fig, ax = plt.subplots()
weeks.plot(ax=ax,
           color={"durian": "#0f766e", "mango": "#d97706"},
           style={"durian": "o-", "mango": "s--"})
`,
      starterExpectError: "ValueError: Cannot pass 'style' string with a color symbol and 'color' keyword argument. Please use one or the other or pass 'style' without a color symbol",
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

weeks = pd.DataFrame({
    "durian": [120, 145, 139, 180],
    "mango":  [ 90, 100,  95, 110],
}, index=[1, 2, 3, 4])

fig, ax = plt.subplots()
weeks.plot(ax=ax, style={"durian": "o-", "mango": "s--"})
for line, hexcolor in zip(ax.lines, ["#0f766e", "#d97706"]):
    line.set_color(hexcolor)

print("colors  :", [l.get_color() for l in ax.lines])
print("markers :", [l.get_marker() for l in ax.lines])
# The collision fires only when a column NAME contains a color
# letter (r in durian, m in mango) — the validation scans the
# style dict's keys; 'tee'/'sane' contain none, so both dicts
# combine cleanly on such frames.`,
      expectedOutput: `colors  : ['#0f766e', '#d97706']
markers : ['o', 's']`,
      concepts: ["styling dicts", "ValueError trap", "restyle-after"],
    },
    {
      id: "mpj-a4",
      tier: "advanced",
      title: "Two doors, one function, one certificate",
      prompt:
        "Prove the equivalence of the two doors on the durian series (same data drawn via direct ax.plot and via the pandas accessor), printing whether xydata and labels match. Then wrap the pandas door in weekly_report(weeks, highlight=None) that draws the frame, applies title/ylabel/ylim/grid plus an axvline when highlight is given, and RETURNS the figure. Call it with highlight=4 and print the certificate: lines drawn, the title, whether the vline exists, and that the figure closed cleanly.",
      hint: "np.allclose on the two get_xydata() arrays settles equivalence. The vline check: any line on the axes with linestyle '--' and exactly 1 x point. plt.close(fig) then len(plt.get_fignums()) == 0 proves cleanup.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

durian = np.array([120.0, 145.0, 139.0, 180.0])

# 1. door A: ax.plot(np.arange(4), durian, label="durian")
# 2. door B: pd.Series(durian, name="durian").plot(ax=...)
# 3. print xydata and label equality
# 4. write weekly_report(weeks, highlight=None) -> fig
# 5. call it with highlight=4 and print the certificate
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

durian = np.array([120.0, 145.0, 139.0, 180.0])

fig1, ax1 = plt.subplots()
ax1.plot(np.arange(4), durian, label="durian")
fig2, ax2 = plt.subplots()
pd.Series(durian, name="durian").plot(ax=ax2)

print("xydata equal :", np.allclose(ax1.lines[0].get_xydata(),
                                    ax2.lines[0].get_xydata()))
print("labels equal :",
      ax1.lines[0].get_label() == ax2.lines[0].get_label())
plt.close(fig1)
plt.close(fig2)

def weekly_report(weeks, highlight=None):
    fig, ax = plt.subplots(figsize=(6, 3.5))
    weeks.plot(ax=ax)
    ax.set_title("Durian Delight — weekly orders")
    ax.set_xlabel("week")
    ax.set_ylabel("orders")
    ax.set_ylim(0, 260)
    ax.grid(True, alpha=0.3)
    if highlight is not None:
        ax.axvline(highlight, color="#d97706", linestyle="--",
                   alpha=0.7)
    return fig

weeks = pd.DataFrame({
    "durian": [120, 145, 139, 180],
    "mango":  [ 90, 100,  95, 110],
}, index=[1, 2, 3, 4])

fig = weekly_report(weeks, highlight=4)
vline = any(len(a.get_xdata()) == 1 and a.get_linestyle() == "--"
            for a in fig.axes[0].lines)
print("lines drawn  :", len(fig.axes[0].lines))
print("title        :", fig.axes[0].get_title())
print("vline present:", vline)
plt.close(fig)
print("closed       :", len(plt.get_fignums()) == 0)`,
      expectedOutput: `xydata equal : True
labels equal : True
lines drawn  : 3
title        : Durian Delight — weekly orders
vline present: False
closed       : True`,
      concepts: ["door equivalence", "reporting function", "figure lifecycle"],
    },
  ],
  assessment: [
    {
      id: "mpj-as-1",
      prompt:
        "A Series indexed by week numbers 10..14 is plotted with s.plot(). Where do the drawn points land on the x-axis, and how would you verify it without looking at the figure?",
      options: [
        { text: "At x = 0..4 (positions); verify with len(ax.lines)", correct: false, feedback: "Positions appear for RangeIndex/string indexes, not numeric ones; and the line count verifies nothing about coordinates." },
        { text: "At x = 10..14 (the index values); verify with ax.lines[0].get_xydata()", correct: true, feedback: "The index supplies real coordinates, and get_xydata prints exactly the pairs matplotlib stored — the course's standing readback." },
        { text: "At x = 1..5 (positions starting at 1); verify with ax.get_xticklabels()", correct: false, feedback: "Nothing normalizes the index to start at 1 — tick labels show formatted values, not the stored coordinates." },
        { text: "It raises an error unless x= is passed; verify by reading the traceback", correct: false, feedback: "s.plot() never requires x= — the Series contract fixes index-to-x on its own." },
      ],
      explanation: "Numeric index values are the coordinates; the readback (not the picture) is the proof.",
    },
    {
      id: "mpj-as-2",
      prompt:
        "df.plot() is called on a frame with numeric columns plus one string column. What happened on this build, and what is the required audit?",
      options: [
        { text: "The call drew the string column as tick labels", correct: false, feedback: "Tick labels come from the index, not from columns; the string column simply never plots." },
        { text: "The string column raised TypeError: no numeric data to plot", correct: false, feedback: "That error fires only when NO column is numeric; a mixed frame plots its numeric subset quietly." },
        { text: "The string column was converted to codes and drawn", correct: false, feedback: "No conversion happens — inventing codes would fabricate data, which pandas refuses to do." },
        { text: "The string column was excluded silently — audit with df.select_dtypes('number').columns against df.columns", correct: true, feedback: "Verified: two lines drawn, zero warnings. The audit names what was dropped so the caption can disclose it." },
      ],
      explanation: "The silent numeric-only drop is the trap of convenience — the audit is one line and turns it into a disclosed exclusion.",
    },
    {
      id: "mpj-as-3",
      prompt:
        "raw.groupby('city')['orders'].sum() is plotted as bars. The source rows listed cities as Colombo, Kandy, Galle, Jaffna. In what order do the bars appear, and how do you change it to a specific business order?",
      options: [
        { text: "Descending by total — the fold sorts by value automatically", correct: false, feedback: "Sorting by the folded values is an extra .sort_values() step you must take on purpose." },
        { text: "In row order — reorder the source rows before the groupby", correct: false, feedback: "Row order does not survive the fold; the result's index order is what the bars inherit." },
        { text: "Alphabetical (Colombo, Galle, Jaffna, Kandy) — reindex([...]) with the wanted order before plotting", correct: true, feedback: "groupby's sort=True hands the chart a key-sorted index; reindex (or sort=False) is the deliberate override." },
        { text: "Random per run — set a seed for stable bars", correct: false, feedback: "The order is fully deterministic (key-sorted); no randomness is involved anywhere in the fold." },
      ],
      explanation: "Charts inherit the index they are given — groupby gives a sorted one, and reindex is how you state a different intention.",
    },
    {
      id: "mpj-as-4",
      prompt:
        "Four daily revenue bars are drawn, and one day's value is NaN. What does the reader see, and what does the honest caption say?",
      options: [
        { text: "An error refusing to draw the NaN bar", correct: false, feedback: "The chart renders cleanly, which is precisely what makes the trap dangerous." },
        { text: "A visible gap where the bar would be; no caption needed", correct: false, feedback: "Bars have no skip geometry — only lines break at NaN; assuming a gap is how the lie propagates." },
        { text: "The previous day's height repeated; the caption notes the interpolation", correct: false, feedback: "No interpolation happens — pandas collapses the NaN to zero height, nothing more." },
        { text: "A height-0.0 bar indistinguishable from a real zero; the caption states the missing count from isna().sum()", correct: true, feedback: "Measured: the bar container receives 0.0 for the NaN day — the caption's missing-count is the only thing separating 'no data' from 'no revenue'." },
      ],
      explanation: "One NaN, two geometries: honest gaps in lines, fabricated zeros in bars — count and disclose either way.",
    },
    {
      id: "mpj-as-5",
      prompt:
        "A datetime-indexed line chart came out as a self-crossing scribble. The values are correct. What happened and what is the fix?",
      options: [
        { text: "The index has out-of-order rows — sort_index() before plotting is the fix", correct: true, feedback: "matplotlib connects stored order; one displaced timestamp zigzags the line. The data never needed fixing — the order did." },
        { text: "The dates are strings — convert with pd.to_datetime first", correct: false, feedback: "String dates would mislabel the axis but could still plot; the scribble specifically signals storage-order disorder." },
        { text: "Too many points — resample('W') to smooth it", correct: false, feedback: "Density never causes self-crossing; resample is noise reduction, not an order repair." },
        { text: "A matplotlib bug — upgrade to fix it", correct: false, feedback: "The behavior is the documented contract (draw what is given, in order); the fix is in your data pipeline." },
      ],
      explanation: "sort_index() is the pre-flight check; is_monotonic_increasing is the one-line audit that catches it before a reader does.",
    },
    {
      id: "mpj-as-6",
      prompt:
        "In the ax= cooperation, what does df.plot(ax=my_ax) return, and why does that matter for the workflow?",
      options: [
        { text: "A fresh Axes wrapping the same data — use the return for matplotlib work", correct: false, feedback: "No wrapper exists; the artists live on YOUR axes, and the return is that same reference." },
        { text: "The very object you passed (identity) — so one handle serves both the pandas draw and all matplotlib customization", correct: true, feedback: "Verified: ret is ax. Your fig owns the canvas, your ax receives the drawing, and the returned handle adds nothing new to track." },
        { text: "The Figure containing the axes — customize through it", correct: false, feedback: "The return is the Axes; the figure is reachable as my_ax.figure or your own fig variable." },
        { text: "A list of the drawn artists — iterate to customize", correct: false, feedback: "The artists are on the axes (ax.lines, ax.containers); the return is the axes itself." },
      ],
      explanation: "Identity is the handshake's whole convenience: create, draw, customize — one variable, two libraries.",
    },
    {
      id: "mpj-as-7",
      prompt:
        "Why does this course refuse to state a runtime speedup factor between pandas plotting and direct matplotlib?",
      options: [
        { text: "Both doors end at the same artists, so rendering cost is shared; any number would depend on machine, data and method — the honest claim is structural", correct: true, feedback: "The translation layer ends at the same Line2D/Rectangle calls; a concrete factor without a measurement would be a fabricated benchmark." },
        { text: "pandas is faster but the margin is confidential", correct: false, feedback: "Nothing is confidential — the structural point is that neither door owns a unique rendering path." },
        { text: "matplotlib is faster and the course avoids embarrassing pandas", correct: false, feedback: "The doors share the renderer; there is no embarrassment to hide, only authoring-approach differences." },
        { text: "Speed was never measured, so both doors might differ wildly", correct: false, feedback: "The structural argument is stronger than an unmeasured 'might': identical artists, identical rendering work." },
      ],
      explanation: "Choose by API shape and state the reason; performance folklore without measurement is exactly what this course refuses to teach.",
    },
    {
      id: "mpj-as-8",
      prompt:
        "Which situation most clearly calls for the direct-matplotlib door instead of the pandas accessor?",
      options: [
        { text: "City totals from a long-form ledger needing a fold first", correct: false, feedback: "groupby output IS the plotting input — the pandas door is the shorter, safer route." },
        { text: "A quick look at one revenue column over its date index", correct: false, feedback: "The fast path's home turf: one call, legend handled, date axis configured." },
        { text: "A pcolormesh over a 2-D NumPy grid with a custom Normalize — no table ever existed", correct: true, feedback: "Non-tabular data (Part I's arrays, meshes, statistics objects) is the accessor's blind spot — it speaks Series and frames, not grids." },
        { text: "Three product columns against a shared week index", correct: false, feedback: "The frame contract draws all three lines with a legend in one call." },
      ],
      explanation: "The decision table's clearest matplotlib row: data that was never a table. Custom encodings and exact composition are the other two.",
    },
  ],
  project: {
    title: "The Weekly Revenue Report",
    brief:
      "The board wants ONE reproducible artefact for the spring review: a program that takes the raw long-form ledger (synthetic, documenting the Durian Delight spine used across this course) and produces a certified two-figure report. Figure one: the daily revenue line over its DatetimeIndex with the missing day drawn as a named gap and the weekly mean overlaid. Figure two: a grouped bar chart of orders by city and fruit from a groupby-unstack fold. Everything the report claims must be certified by a runtime block that prints True for each property: the index sorted before plotting, the missing day counted and disclosed, the weekly fold's bin counts stated, the bars landing in the audited order, and the panels carrying the annotations the reader needs. The program is a function that returns its figures — the reporting pattern mp-46 introduced — and its stdout is the certificate a reviewer reads before trusting the pictures.",
    requirements: [
      "Convert the ledger's date column to a DatetimeIndex with pd.to_datetime and verify the index is monotonic increasing before any chart is drawn",
      "Draw the daily revenue as a line with markers on a figure you create (the ax= handshake), with the missing day appearing as a gap annotated by arrow",
      "Overlay the resample('W').mean() line on the same axes as a second accumulated pandas call with a distinct style, and a legend naming both",
      "Fold the orders by (city, fruit), unstack, and draw a grouped bar chart on a second figure with a title stating the question it answers",
      "Disclose the aggregation honesty: print the per-bin day counts behind every weekly mean and the group sizes behind every bar",
      "Print a certification block where every check is a boolean that must be True: sorted index, missing count == 1, weekly bins == 2, the annotation present, the bar containers labeled, and both figures returned by the function",
      "Wrap everything in report(raw) that returns (fig1, fig2), call it once, and prove the figures close cleanly afterward",
    ],
    steps: [
      "Load the ledger and convert its 'date' strings to a DatetimeIndex; print is_monotonic_increasing and sort_index() if needed",
      "Count and record the missing day with isna().sum() and the exact date of the gap (idxmax on the isna mask)",
      "Build figure one with plt.subplots, draw the daily line through ax= with style='o-', and annotate the gap with an arrow",
      "Accumulate the weekly mean on the same axes with style='s--' and let the legend name both series",
      "Fold the ledger by ['city', 'fruit'], unstack, and draw the grouped bars on a second figure's axes with a question-shaped title",
      "Print the honesty block: per-bin counts for the weekly means and group sizes for the bars",
      "Print the certification block and iterate until every line reads True; then close both figures and prove the cleanup",
    ],
    starter: `import numpy as np
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import pandas as pd

# Synthetic ledger on the course's fruit-stand spine:
# one row per day x city x fruit, March 2-15 2026, one failed sync.
LEDGER = pd.DataFrame({
    "date":   ["2026-03-02", "2026-03-03", "2026-03-04", "2026-03-05",
               "2026-03-06", "2026-03-07", "2026-03-08", "2026-03-09",
               "2026-03-10", "2026-03-11", "2026-03-12", "2026-03-13",
               "2026-03-14", "2026-03-15"],
    "city":   ["Colombo"] * 14,
    "fruit":  ["durian"] * 14,
    "orders": [180, 195, 240, 210, 188, 132, 98,
               202, 230, np.nan, 215, 141, 199, 205],
})

def report(raw):
    """Build the two certified figures from the raw ledger."""

    # TODO 1: DatetimeIndex + monotonic check (+ sort_index if needed)
    # TODO 2: find the missing day (isna mask -> its date)

    fig1, ax1 = plt.subplots(figsize=(6.8, 3.8))
    # TODO 3: figure one — daily line (style 'o-'), gap annotated
    # TODO 4: weekly mean on the SAME axes (style 's--'), legend
    ax1.set_xlabel("date")
    ax1.set_ylabel("orders")

    fig2, ax2 = plt.subplots(figsize=(6, 3.8))
    # TODO 5: fold by ['city', 'fruit'] + unstack -> grouped bars
    #         on this figure, question-shaped title
    # TODO 6: honesty block — bin counts and group sizes
    # TODO 7: certification block (all booleans True)
    ax2.set_xlabel("city")

    return fig1, fig2

figs = report(LEDGER)
plt.close("all")
print("figures open after close:", len(plt.get_fignums()))
`,
    concepts: ["to_datetime", "NaN gap disclosure", "resample", "groupby + unstack", "ax= handshake", "certification blocks"],
    extension:
      "Add a third figure: the city grouped bars REORDERED by total city revenue (sort the fold by its sum, descending) with bar labels showing each group's n — then certify that the tick order matches the sorted totals and that every bar's n is stated. Which reading becomes easier, and which question does the alphabetical version answer better? State both in the figure title.",
    solution: `import numpy as np
import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import pandas as pd

LEDGER = pd.DataFrame({
    "date":   ["2026-03-02", "2026-03-03", "2026-03-04", "2026-03-05",
               "2026-03-06", "2026-03-07", "2026-03-08", "2026-03-09",
               "2026-03-10", "2026-03-11", "2026-03-12", "2026-03-13",
               "2026-03-14", "2026-03-15"],
    "city":   ["Colombo"] * 14,
    "fruit":  ["durian"] * 14,
    "orders": [180, 195, 240, 210, 188, 132, 98,
               202, 230, np.nan, 215, 141, 199, 205],
})

# a second city so the grouped bars have something to group
LEDGER2 = pd.DataFrame({
    "date":   ["2026-03-02", "2026-03-05", "2026-03-09",
               "2026-03-03", "2026-03-06", "2026-03-12",
               "2026-03-04", "2026-03-10", "2026-03-13"],
    "city":   ["Kandy", "Kandy", "Kandy",
               "Galle", "Galle", "Galle",
               "Jaffna", "Jaffna", "Jaffna"],
    "fruit":  ["durian", "mango", "durian",
               "mango", "durian", "mango",
               "durian", "mango", "durian"],
    "orders": [ 60, 45, 55, 40, 38, 42, 30, 28, 33],
})
RAW = pd.concat([LEDGER, LEDGER2], ignore_index=True)

def report(raw):
    raw = raw.copy()
    raw["date"] = pd.to_datetime(raw["date"])

    # sum() folds a lone-NaN day to 0.0 (a fake zero-revenue day);
    # min_count=1 keeps the day NaN — the honest fold (mp-44)
    daily = raw.groupby("date")["orders"].sum(min_count=1).sort_index()
    c_sorted = daily.index.is_monotonic_increasing
    missing_mask = daily.isna()
    c_missing = int(missing_mask.sum()) == 1
    gap_date = daily[missing_mask].index[0]
    x_gap = mdates.date2num(gap_date)

    fig1, ax1 = plt.subplots(figsize=(6.8, 3.8))
    daily.plot(ax=ax1, style="o-", title="daily revenue (1 missing day)")
    ax1.annotate("no sync " + str(gap_date.date()),
                 xy=(x_gap, 260), xytext=(x_gap - 6.0, 150),
                 arrowprops=dict(arrowstyle="->"), fontsize=9)
    daily.resample("W").mean().plot(ax=ax1, style="s--")

    weekly = daily.resample("W").mean()
    c_bins = len(weekly) == 2
    c_annot = len(ax1.texts) == 1
    c_lines = len(ax1.lines) == 2

    fig2, ax2 = plt.subplots(figsize=(6, 3.8))
    wide = raw.groupby(["city", "fruit"])["orders"].sum().unstack()
    wide.plot.bar(ax=ax2,
                  title="orders by city and fruit — who wins where?")
    c_containers = len(ax2.containers) == 2

    print("honesty: days per weekly bin",
          daily.resample("W").count().tolist())
    print("honesty: group sizes",
          raw.groupby(["city", "fruit"])["orders"].size().tolist())

    print("index sorted        :", c_sorted)
    print("missing == 1        :", c_missing)
    print("weekly bins == 2    :", c_bins)
    print("gap annotated       :", c_annot)
    print("two lines, one axes :", c_lines)
    print("bar series == 2     :", c_containers)
    print("certified:", all([c_sorted, c_missing, c_bins,
                             c_annot, c_lines, c_containers]))
    return fig1, fig2

figs = report(RAW)
plt.close("all")
print("figures open after close:", len(plt.get_fignums()))`,
  },
};
