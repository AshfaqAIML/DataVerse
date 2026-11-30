/**
 * PART B — THE CORE CHART CALLS
 *
 * The four chart calls everything else builds on, each taught properly:
 * lines (trend), points (relationship), bars (comparison) and histograms
 * (distribution). For each: purpose, suitable data, the full parameter
 * tour, verified examples, the interpretation skill, and the classic
 * mistakes.
 *
 * Every `output` field is the REAL output of running the code on the same
 * build the browser playground runs (matplotlib 3.8.4, numpy 2.0.2,
 * Python 3.12) — filled and verified by scripts/verify-mpl-outputs.ts.
 */
import type { MplPart } from "@/lib/mplcourse/types";

export const PART_B: MplPart = {
  letter: "B",
  title: "The Core Chart Calls",
  tagline: "Lines, points, bars and histograms — the four charts everything builds on",
  description:
    "Four drawing calls cover most charts you will ever make: ax.plot for trends over ordered positions, ax.scatter for relationships between two variables, ax.bar for comparisons across categories, ax.hist for the shape of a distribution. This part takes each one seriously — the parameters that matter, the visual channels they encode, how to read what you drew, and the honest mistakes people make with each.",
  lessons: [
    // ------------------------------------------------------------- mp-05
    {
      slug: "mp-05",
      title: "Line Charts in Depth",
      minutes: 40,
      summary:
        "The full parameter tour of ax.plot: linestyles, markers, colors, widths and transparency; drawing multiple series; when a line chart misleads; and how to read slope honestly.",
      kind: "coding",
      objectives: [
        "Draw single and multiple line series with deliberately chosen style, color, width and markers",
        "Explain which visual questions line charts answer well and which they distort",
        "Use the fmt shorthand and the keyword spellings interchangeably",
        "Style a Line2D artist after drawing it, via its getter/setter methods",
        "Recognize the two classic line-chart lies: connecting categories, and unequal x spacing",
      ],
      why: "The line chart is the first chart everyone learns and the first one everyone misuses. It looks simple — connect the dots — but that connecting is a claim: it says 'values between these points follow this path', which is true for weekly sales and false for products, cities or any unordered categories. Meanwhile the styling parameters (linestyle, marker, color, linewidth, alpha) are not decoration: dashed versus solid separates measured from forecast, markers expose how many observations actually exist, and color is your series-identity system. This lesson makes both halves deliberate — what lines mean, and how to control every mark you put on one.",
      blocks: [
        {
          kind: "text",
          text: "You drew your first line in Part A. Now we take the line apart. A **line chart** draws a sequence of (x, y) points and connects them with straight segments — and that connection is the entire meaning: it asserts continuity. When x is genuinely ordered and evenly meaningful (time, distance, temperature), the line interpolates sensibly: week 3.5's orders probably sit between week 3's and week 4's. When x is not that kind of variable, the line lies.",
        },
        {
          kind: "heading",
          text: "When lines lie",
        },
        {
          kind: "visual",
          title: "Two datasets, one wrong chart",
          ascii: `  RIGHT: orders over weeks (ordered x)      WRONG: orders per product (unordered x)

  232 |                    __--*              232 |        durian
  180 |          __--*--'                   180 |  *     mango
  120 |*--*--'                                120 |     *  pineapple
      +--1--2--3--4--5--6-- week                 +--durian--mango--pineapple

  slope = "change per week"                  the connecting segments imply a
  (meaningful)                               journey BETWEEN products that
                                             does not exist`,
          caption: "Line charts assert continuity. Ask of every x: do values between the ticks mean anything?",
        },
        {
          kind: "text",
          text: "The second classic lie is subtler: lines assume x values are evenly spaced *along the axis*. If your x values are 1, 2, 3, 9, 10 (a gap), matplotlib still spaces them by VALUE — correctly — but if you plot a list of y values *without* x, points are spaced by INDEX, and a gap in time becomes a gap that does not exist. Always pass the real x. We will prove both behaviors in code below.",
        },
        {
          kind: "heading",
          text: "The call, in full",
        },
        {
          kind: "plotDoc",
          name: "ax.plot",
          purpose: "Draw a connected sequence of (x, y) points as a line, with optional markers, on this Axes.",
          signature: "ax.plot(*args, scalex=True, scaley=True, data=None, **kwargs)",
          purposeDetail:
            "The workhorse. Each call adds one Line2D artist (or several, if you pass multiple pairs) and returns it, so you can restyle or inspect the line afterwards. The keyword arguments control every visual property: linestyle for the stroke pattern, marker for point symbols, color, linewidth, alpha for transparency, label for the legend, zorder for stacking. Because the returned object is yours, 'change the chart' can mean 'change the artist' without redrawing anything.",
          params: [
            { name: "x, y", type: "array-like", required: true, description: "Coordinates, in pairs. Pass y alone to use x = 0..N-1 (index spacing — usually not what time series need).", example: "ax.plot(weeks, orders)" },
            { name: "fmt", type: "str", description: "Positional shorthand '[color][marker][line]': 'o' markers only, '--' dashed line, 'rs--' red squares dashed.", example: "ax.plot(x, y, 'o--')" },
            { name: "color", type: "color", description: "Stroke (and marker edge) color: name, hex, or 'C0'-'C9' cycle slot.", example: "color='#0f766e'" },
            { name: "linestyle / ls", type: "str", description: "'-' (solid), '--' (dashed), '-.' (dash-dot), ':' (dotted), 'None'/' ' (markers only).", example: "ls='--'" },
            { name: "marker", type: "str", description: "Per-point symbol: 'o' '.' 's' '^' 'v' 'D' '*' '+' 'x' — or 'None' for no markers.", example: "marker='o'" },
            { name: "markersize / ms", type: "float", description: "Marker diameter in points.", example: "ms=7" },
            { name: "linewidth / lw", type: "float", description: "Stroke thickness in points (default 1.5).", example: "lw=2.5" },
            { name: "alpha", type: "float 0-1", description: "Transparency of the whole line+markers.", example: "alpha=0.6" },
            { name: "label", type: "str", description: "Series name for the legend.", example: "label='durian'" },
            { name: "zorder", type: "float", description: "Draw order: higher paints on top (grid ~0, data ~2 by default).", example: "zorder=3" },
          ],
          returns: {
            type: "list of Line2D",
            description: "The artists drawn (one per x/y pair). Getters and setters on each: get_color/set_color, get_linestyle/set_linestyle, get_marker/set_marker, get_xdata/get_ydata ...",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]

fig, ax = plt.subplots()
(lines,) = ax.plot(weeks, durian, color="#0f766e", lw=2.5, marker="o",
                   label="durian")
ax.legend()

print("color:    ", lines.get_color())
print("linestyle:", lines.get_linestyle())
print("marker:   ", lines.get_marker())
print("n points: ", len(lines.get_xdata()))

# restyle the SAME artist, no redraw call needed
lines.set_linestyle("--")
lines.set_marker("s")
print("after restyle:", lines.get_linestyle(), lines.get_marker())`,
          exampleOutput: `color:     #0f766e
linestyle: -
marker:    o
n points:  6
after restyle: -- s`,
          commonMistakes: [
            {
              mistake: "Plotting y only (ax.plot(orders)) for irregular time series",
              why: "Without x, points are spaced by position in the list (0, 1, 2, ...), so a two-week gap looks identical to a one-week step.",
              fix: "Always pass the real x: ax.plot(dates, orders). Index spacing is only honest for equally spaced observations.",
            },
            {
              mistake: "Connecting unordered categories with lines",
              why: "Segments between categories assert a continuum between them; 'halfway between durian and mango' does not exist.",
              fix: "Use ax.bar for one number per category (lesson mp-07).",
            },
            {
              mistake: "Using markers='False' or marker=False expecting no markers",
              why: "The sentinel for 'no marker' is the STRING 'None' (or 'None' via marker='None'); booleans are not the marker vocabulary.",
              fix: "marker='None' or omit marker entirely; the fmt ':' already means dotted LINE, not 'no marker'.",
            },
          ],
          related: [
            { name: "ax.scatter", relation: "points without connecting segments; per-point size and color (next lesson)" },
            { name: "ax.step", relation: "horizontal-then-vertical connection for values that hold until the next point (prices, thresholds)" },
            { name: "ax.errorbar", relation: "plot plus uncertainty whiskers — the honest upgrade for noisy series (Part F)" },
          ],
          applications: [
            "Time series of any kind: sales, sensors, model loss per epoch",
            "Mathematical functions sampled over a range",
            "Measured vs forecast in one call each (solid vs dashed) with a shared legend",
          ],
          notes:
            "All signatures and behaviors verified on matplotlib 3.8.4. linewidth default is 1.5; the 'C0'-'C9' color cycle is the tab10 palette you will meet in Part D.",
        },
        {
          kind: "heading",
          text: "One figure, four personalities",
        },
        {
          kind: "plotDemo",
          title: "The styling channels of a line",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(0, 10, 40)
fig, ax = plt.subplots(figsize=(8, 4.5))

ax.plot(x, np.sin(x) + 0.0, ls="-",  marker="o", color="#0f766e", label="solid + circles")
ax.plot(x, np.sin(x) + 0.7, ls="--", marker="s", color="#b45309", label="dashed + squares")
ax.plot(x, np.sin(x) + 1.4, ls="-.", marker="^", color="#4338ca", label="dash-dot + triangles")
ax.plot(x, np.sin(x) + 2.1, ls=":",  marker="D", color="#9d174d", label="dotted + diamonds")

ax.set_title("linestyle and marker are meaning, not decoration")
ax.set_xlabel("x")
ax.legend(ncol=2)

print("series count:", len(ax.lines))
print("styles:", [l.get_linestyle() for l in ax.lines])`,
          figureNote:
            "Four identical waves separated only by style channels: stroke pattern, marker shape and color. Read the legend and notice you can identify each series WITHOUT the legend — that is the point of deliberate styling. Dashed reads as 'estimated', solid as 'measured'; markers show how many observations exist.",
          caption: "The style strings: '-' solid, '--' dashed, '-.' dash-dot, ':' dotted; markers 'o' 's' '^' 'D'.",
        },
        {
          kind: "heading",
          text: "Index spacing vs value spacing, proven",
        },
        {
          kind: "code",
          title: "Why you must pass the real x",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

# weeks with a two-week gap: weeks 3 and 6 are missing
weeks_gapped = [1, 2, 3, 6, 7]
orders = [120, 145, 139, 205, 232]

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(9, 3.6), sharey=True)

ax1.plot(orders, marker="o")
ax1.set_title("ax.plot(orders) — index spacing")

ax2.plot(weeks_gapped, orders, marker="o")
ax2.set_title("ax.plot(weeks, orders) — value spacing")

print("left x data :", list(ax1.lines[0].get_xdata()))
print("right x data:", list(ax2.lines[0].get_xdata()))`,
          output: `left x data : [np.float64(0.0), np.float64(1.0), np.float64(2.0), np.float64(3.0), np.float64(4.0)]
right x data: [np.int64(1), np.int64(2), np.int64(3), np.int64(6), np.int64(7)]`,
          explain: [
            "Left panel: no x passed, so matplotlib invents 0..4 — the gap between week 3 and week 6 is invisible, and the slope looks constant.",
            "Right panel: the real weeks stretch the 139-to-205 segment across the gap, showing the true acceleration.",
            "The printed xdata proves the difference: [0.0, 1.0, 2.0, 3.0, 4.0] versus [1, 2, 3, 6, 7].",
            "Same y values, same marker, different story — the x you pass is part of the chart's honesty.",
          ],
        },
        {
          kind: "heading",
          text: "Multiple series: one call each, one legend",
        },
        {
          kind: "text",
          text: "Drawing a second line is a second `ax.plot` call. Two habits keep multi-series panels honest: give every series a `label` (the legend is built from them), and distinguish series by MORE than color if you can — different markers or linestyles keep the chart readable in greyscale print and for colorblind readers (Part D covers the palette science).",
        },
        {
          kind: "code",
          title: "Two products, one panel, full context",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]

fig, ax = plt.subplots(figsize=(7, 4.2))
ax.plot(weeks, durian, marker="o", color="#0f766e", label="durian")
ax.plot(weeks, mango, marker="s", ls="--", color="#b45309", label="mango")
ax.set_title("Weekly orders — two products, one story")
ax.set_xlabel("Week")
ax.set_ylabel("Orders")
ax.legend()
ax.grid(True, alpha=0.3)

d_growth = durian[-1] / durian[0]
m_growth = mango[-1] / mango[0]
print("durian growth: %.2fx" % d_growth)
print("mango growth:  %.2fx" % m_growth)
print("gap in week 6:", durian[-1] - mango[-1])`,
          output: `durian growth: 1.93x
mango growth:  1.58x
gap in week 6: 82`,
          explain: [
            "One ax.plot call per series, each with label= — the legend assembles itself.",
            "The two series differ in marker AND linestyle AND color: three redundant channels, so the chart survives greyscale and color-vision differences.",
            "The printed numbers back the visual story: durian nearly doubled while mango grew half as fast; the week-6 gap is 82 orders.",
          ],
        },
        {
          kind: "callout",
          tone: "tip",
          title: "Reading slope honestly",
          text: "On a line chart, slope IS the message: a steeper segment means faster change per unit of x. Two habits protect you: (1) check the y-axis range — a chart stretched to fill tall canvas exaggerates slopes; (2) compare growth as RATIOS, not pixel steepness, when series start at different levels. The code above prints the ratios precisely because eyes are bad at this.",
        },
        {
          kind: "tryIt",
          title: "Style it three ways",
          task:
            "The starter draws one plain line. Make it (1) red dashed with triangle markers, then (2) thick solid with NO markers but alpha=0.5, then (3) markers only (no line) — run after each change and watch the same data read differently. Finish with your favorite combination and print its linestyle and marker.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]

fig, ax = plt.subplots()
line, = ax.plot(weeks, durian)
ax.set_title("Same data, changing clothes")

# experiment here: color, ls, marker, lw, alpha ...

print("linestyle:", line.get_linestyle())
print("marker:   ", line.get_marker())
print("color:    ", line.get_color())`,
          hint: "Try line.set_linestyle('--'), line.set_marker('^'), line.set_color('crimson') — or set the same properties as plot(...) keyword arguments.",
        },
      ],
      terms: [
        {
          term: "line chart",
          definition: "A sequence of (x, y) points connected by segments; the connection asserts that values between points follow the drawn path.",
        },
        {
          term: "linestyle",
          definition: "The stroke pattern: '-' solid, '--' dashed, '-.' dash-dot, ':' dotted. Convention: solid = measured, dashed = estimated or forecast.",
        },
        {
          term: "marker",
          definition: "The per-point symbol ('o', 's', '^', 'D' ...). Markers reveal how many observations exist and where.",
        },
        {
          term: "index spacing",
          definition: "What you get when y is plotted without x: points spaced 0, 1, 2... — honest only for equally spaced observations.",
        },
        {
          term: "zorder",
          definition: "The paint order of artists: higher draws on top. Use it to keep data above gridlines and highlights below data.",
        },
      ],
      mistakes: [
        {
          mistake: "Reading slope steepness as growth rate when series start at different levels",
          why: "A series starting at 100 rising to 150 looks steeper than one rising 10 to 60 on the same axes, but grew less in relative terms.",
          fix: "Compute and report ratios (end/start) alongside the chart; consider a second panel with normalized values.",
        },
        {
          mistake: "Distinguishing series by color alone",
          why: "Greyscale printing and the common color-vision deficiencies collapse some color pairs into one.",
          fix: "Redundant encoding: color + marker + linestyle. Part D makes this systematic.",
        },
        {
          mistake: "marker='False' or marker=False to remove markers",
          why: "Markers are selected by strings; the no-marker sentinel is 'None'. A boolean is not in that vocabulary and produces something you did not ask for.",
          fix: "Omit marker= entirely, or pass marker='None'.",
        },
      ],
      takeaways: [
        "A line chart's segments are a claim of continuity — true for ordered x (time, distance), false for categories.",
        "Always pass the real x; index spacing silently erases gaps and fabricates constant slopes.",
        "linestyle, marker, color, linewidth and alpha are meaning-bearing channels: dashed for estimates, markers to show observation count, alpha to let overlaps read.",
        "One ax.plot call per series, label on every call, legend assembles itself.",
        "The returned Line2D is yours: set_linestyle/set_color restyle the chart without redrawing.",
      ],
      quiz: [
        {
          id: "mp-05-q1",
          prompt: "Which dataset belongs on a line chart?",
          options: [
            {
              text: "Hourly temperature over a day — x is ordered and continuous",
              correct: true,
              feedback: "Exactly: between 2pm and 3pm there really was a temperature, so connecting the points interpolates honestly.",
            },
            {
              text: "Total sales per product category",
              correct: false,
              feedback: "Categories have no order or in-between; bars are the honest choice.",
            },
            {
              text: "Population of each of five cities",
              correct: false,
              feedback: "No journey between cities exists; connecting them fabricates one.",
            },
            {
              text: "Favorite color of each student in a class",
              correct: false,
              feedback: "Unordered labels, and not even numerical — nothing to connect.",
            },
          ],
          explanation: "Ask: do values BETWEEN the x ticks exist? If yes, lines interpolate; if no, lines fabricate.",
        },
        {
          id: "mp-05-q2",
          prompt: "ax.plot(y_values) was used for sensor readings taken at irregular times (some gaps). What is the risk?",
          options: [
            {
              text: "Points get index spacing (0, 1, 2, ...), so time gaps vanish and slopes look evenly earned",
              correct: true,
              feedback: "Right — the missing hours leave no trace, and the eye reads constant sampling.",
            },
            {
              text: "matplotlib refuses to plot without x",
              correct: false,
              feedback: "It happily invents 0..N-1; that silent invention is the trap.",
            },
            {
              text: "The gaps become NaN and break the line",
              correct: false,
              feedback: "Gaps in TIME are not missing values in the array; nothing becomes NaN.",
            },
            {
              text: "Nothing — lines ignore x spacing entirely",
              correct: false,
              feedback: "Lines are built ON x spacing; that is exactly why passing the true x matters.",
            },
          ],
          explanation: "Index spacing is a silent fabrication. Pass the real timestamps and the gaps stretch the segments honestly.",
        },
        {
          id: "mp-05-q3",
          prompt: "Which combination distinguishes two series MOST robustly for all readers?",
          options: [
            {
              text: "Different color + different marker + different linestyle (redundant channels)",
              correct: true,
              feedback: "Correct — redundancy survives greyscale print, photocopies and color-vision differences.",
            },
            {
              text: "Different colors only, chosen for maximum contrast",
              correct: false,
              feedback: "Better than one color, but the most common color pairs (red/green) collapse for many readers and in greyscale.",
            },
            {
              text: "Same style, distinguished only by the legend",
              correct: false,
              feedback: "Readers must constantly cross-reference; the chart fails the glance test.",
            },
            {
              text: "Different linewidths only (2 vs 2.1)",
              correct: false,
              feedback: "A 0.1-point difference is imperceptible at reading distance.",
            },
          ],
          explanation: "Encode identity redundantly: color AND shape AND pattern. Cheap to do, robust everywhere.",
        },
      ],
    },

    // ------------------------------------------------------------- mp-06
    {
      slug: "mp-06",
      title: "Scatter Plots",
      minutes: 35,
      summary:
        "Points without connections: ax.scatter for relationships between two numerical variables, the size and color channels for third variables, alpha for dense clouds, and how to read correlation without inventing causation.",
      kind: "coding",
      objectives: [
        "Draw scatter plots and control marker size, color, edge and transparency",
        "Encode a third variable through the size or color channel and label it with a colorbar",
        "Use alpha and edge styling to keep dense clouds readable",
        "Read a scatter for direction, strength, linearity and outliers",
        "State what correlation does and does not imply, and check the axes before believing any pattern",
      ],
      why: "The scatter plot is the only chart that shows two numerical variables at once, which makes it the workhorse of exploration: price versus sales, study time versus score, dose versus response. It is also the chart people misread most confidently — collapsing a cloud into 'they're related' without checking axes, outliers or the possibility that both variables are driven by a third. This lesson teaches the mechanics (including the two channels scatter has that lines do not: per-point size and per-point color) and the reading discipline together, because a scatter you cannot read honestly is a scatter you should not draw.",
      blocks: [
        {
          kind: "text",
          text: "Take away the connecting segments and what remains is the most honest mark in statistics: one dot per observation, positioned by two of its values. A **scatter plot** maps one numerical variable to x and another to y, so every point says 'this observation had THESE two values'. Twelve products become twelve dots; the shape of the cloud — rising, falling, tight, loose, curved, streaked with outliers — is the relationship, visible at a glance and immune to summary statistics (you already met four datasets whose summaries lied; scatter is where you catch them).",
        },
        {
          kind: "heading",
          text: "The call, and its two extra channels",
        },
        {
          kind: "plotDoc",
          name: "ax.scatter",
          purpose: "Draw unconnected points, with per-point size and color channels, on this Axes.",
          signature: "ax.scatter(x, y, s=None, c=None, marker=None, cmap=None, norm=None, vmin=None, vmax=None, alpha=None, linewidths=None, edgecolors=None, *, plotnonfinite=False, data=None, **kwargs)",
          purposeDetail:
            "scatter's superpower over plot is its two extra encodings: s (size) and c (color) accept one value PER POINT, so a single scatter can show three or four variables at once — x, y, size, color. c plus a colormap plus a colorbar is the standard way to add a continuous third variable; s does the same with area (use it sparingly — humans judge area badly). alpha dissolves dense clouds into density maps. The call returns a PathCollection whose get_offsets() exposes the drawn points.",
          params: [
            { name: "x, y", type: "array-like", required: true, description: "Point coordinates, equal lengths.", example: "ax.scatter(prices, sales)" },
            { name: "s", type: "float or array-like", description: "Marker size in points SQUARED (area). One value or one per point.", example: "s=40 / s=sizes" },
            { name: "c", type: "color or array-like", description: "Point colors: one color, or one value per point mapped through cmap.", example: "c=margins" },
            { name: "cmap", type: "Colormap or str", description: "The colormap for numeric c: 'viridis', 'plasma', 'coolwarm' ... (Part D is the full tour).", example: "cmap='viridis'" },
            { name: "vmin, vmax", type: "float", description: "The data range mapped to the colormap's ends — share them across panels for comparable colors.", example: "vmin=0, vmax=50" },
            { name: "alpha", type: "float 0-1", description: "Transparency — the dense-cloud fix. Overlaps darken into visible density.", example: "alpha=0.5" },
            { name: "edgecolors", type: "color or 'face'", description: "Point outline: 'black' for crisp separation, 'face' to match the fill.", example: "edgecolors='black'" },
            { name: "marker", type: "str", description: "One symbol for ALL points ('o' default, 's', '^', 'D' ...) — shape is NOT per-point in scatter.", example: "marker='o'" },
          ],
          returns: {
            type: "PathCollection",
            description: "The artist holding all points. get_offsets() returns the drawn (x, y) pairs; set_offsets() can move them (animations, Part M).",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

# 8 products: price, weekly sales, margin %
prices = [3.0, 4.5, 6.0, 7.5, 9.0, 3.5, 5.0, 6.5]
sales = [510, 480, 300, 210, 150, 460, 350, 280]
margins = [12, 18, 27, 34, 41, 15, 22, 29]

fig, ax = plt.subplots()
sc = ax.scatter(prices, sales, c=margins, cmap="viridis",
                s=[m * 8 for m in margins], alpha=0.85,
                edgecolors="black", linewidth=0.5)
fig.colorbar(sc, ax=ax, label="Margin %")
ax.set_xlabel("Price ($)")
ax.set_ylabel("Weekly sales")

pts = sc.get_offsets()
print("points drawn:", len(pts))
print("first point (price, sales):", pts[0].tolist())`,
          exampleOutput: `points drawn: 8
first point (price, sales): [3.0, 510.0]`,
          commonMistakes: [
            {
              mistake: "Reading s as diameter",
              why: "s is marker AREA in points squared: s=100 is a 10-point-diameter circle, not a 100-point one.",
              fix: "Think in area, scale conservatively (40-200 covers most uses), and let a colorbar do the precise work.",
            },
            {
              mistake: "Choosing jet or a rainbow map for a positive-only variable",
              why: "Rainbow maps are not perceptually ordered: yellow-green regions outshine the deep reds that represent larger values, distorting the message (Part D proves it with the lightness curve).",
              fix: "Sequential data -> perceptually uniform sequential map (viridis, plasma, cividis); diverging data -> coolwarm/RdBu.",
            },
            {
              mistake: "Dense cloud of 10,000 solid dots",
              why: "Opaque dots stack into a black blob; the interior structure (where MOST of the data lives) disappears.",
              fix: "alpha=0.3-0.5 plus small markers; overlaps darken honestly into density. (For truly huge data, Part P covers hexbin and rasterization.)",
            },
          ],
          related: [
            { name: "ax.plot", relation: "also draws markers, but one style for the whole series and no per-point size/color channels" },
            { name: "ax.hexbin", relation: "bins the plane into hexagons and colors by count — the dense-cloud successor (Part H)" },
            { name: "fig.colorbar", relation: "the legend for a color channel; without it, colors are uninterpretable" },
          ],
          applications: [
            "Relationship exploration: price vs sales, dose vs response, hours vs score",
            "Adding a third variable without a third dimension (color = margin, size = volume)",
            "Quality control: spotting the outlier that summary statistics averaged away",
          ],
          notes:
            "Verified on matplotlib 3.8.4: get_offsets() returns an Nx2 array of the drawn points; s is area in points^2.",
        },
        {
          kind: "heading",
          text: "Choosing the colormap is choosing the meaning",
        },
        {
          kind: "text",
          text: "The moment you pass `c=` with numbers, you are delegating meaning to a colormap — and maps differ enormously in how honestly they encode order. The explorer below uses REAL color stops extracted from the pinned matplotlib build, and computes each map's luminance curve from those exact stops: a steady climb encodes order fairly; dips and jumps distort it. Play with it before you pick a map for real work — Part D turns this into a full discipline.",
        },
        {
          kind: "plotViz",
          title: "Colormaps, judged by their luminance curves",
          mode: "colormap",
          colormapNames: ["viridis", "plasma", "cividis", "coolwarm", "hsv", "jet"],
          caption:
            "Every gradient is rendered from the actual 64 stops matplotlib 3.8.4 produces; the curve is relative luminance computed from those stops. viridis climbs steadily (order preserved); jet rises-falls-rises (order distorted); hsv's luminance swings up and down around the hue wheel — it encodes no order at all (cyclic use only).",
        },
        {
          kind: "heading",
          text: "Reading a scatter: the four questions",
        },
        {
          kind: "steps",
          title: "Ask these of every cloud",
          items: [
            "DIRECTION: does the cloud rise, fall, or drift sideways with x?",
            "STRENGTH: how tightly do points hug a path — or is it a shapeless fog?",
            "FORM: straight, curved, clustered, streaked? (Curvature means 'no single line tells this story'.)",
            "OUTLIERS: which points stand apart, and do they carry the pattern or break it?",
          ],
        },
        {
          kind: "text",
          text: "Then — before you say the word 'relationship' — check the axes: their ranges, their units, and whether both variables might be driven by something else entirely. Ice cream sales and drowning deaths both rise in summer; the scatter is real, the causation is the season. **Correlation is a description of the cloud, not an explanation of the world.**",
        },
        {
          kind: "plotDemo",
          title: "One scatter, three variables, honestly labeled",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(42)
n = 120
# simulated shop data: advertising -> visitors -> sales
ads = rng.uniform(50, 500, n)
visitors = 0.9 * ads + rng.normal(0, 60, n) + 120
sales = 0.06 * visitors + rng.normal(0, 3, n) + 5

fig, ax = plt.subplots(figsize=(7, 4.5))
sc = ax.scatter(ads, sales, c=visitors, cmap="viridis",
                s=45, alpha=0.75, edgecolors="black", linewidth=0.4)
fig.colorbar(sc, ax=ax, label="Store visitors")
ax.set_xlabel("Advertising spend ($)")
ax.set_ylabel("Sales ($ hundreds)")
ax.set_title("Ad spend vs sales, colored by traffic")
ax.grid(True, alpha=0.25)

corr = np.corrcoef(ads, sales)[0, 1]
print("corr(ads, sales) =", round(corr, 3))
print("strongest ad spender:", round(float(ads.max()), 1))`,
          figureNote:
            "The cloud rises to the right (positive direction) with visible but imperfect tightness — and the color channel adds the third variable: high-traffic stores (yellow) sit high for their ad spend. Note the colorbar: without its label, the colors would be decoration. The printed correlation quantifies what your eye already saw.",
          caption:
            "Seeded randomness makes this reproducible: the same cloud appears on every run, in the lesson and in your browser.",
        },
        {
          kind: "heading",
          text: "Dense clouds: alpha is not optional",
        },
        {
          kind: "code",
          title: "The same 2000 points, three ways",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(7)
x = rng.normal(0, 1, 2000)
y = 0.6 * x + rng.normal(0, 0.8, 2000)

fig, axs = plt.subplots(1, 3, figsize=(11, 3.4), sharex=True, sharey=True)
axs[0].scatter(x, y)
axs[0].set_title("opaque: a black blob")
axs[1].scatter(x, y, alpha=0.15)
axs[1].set_title("alpha=0.15: density appears")
axs[2].scatter(x, y, s=8, alpha=0.15, edgecolors="none")
axs[2].set_title("small + alpha + no edge")

print("points per panel:", len(axs[2].collections[0].get_offsets()))`,
          output: `points per panel: 2000`,
          explain: [
            "Panel 1: 2000 solid dots stack into an ink blot; the dense core (where the data lives) is invisible.",
            "Panel 2: alpha=0.15 lets overlaps accumulate darkness — the ellipse of density emerges.",
            "Panel 3: smaller markers with no edge stroke resolve the core's structure.",
            "The print confirms all panels carry the same 2000 points — only the ink changed.",
          ],
        },
        {
          kind: "tryIt",
          title: "Add the third variable yourself",
          task:
            "The starter draws price vs sales with plain dots. Add a color channel for the margins list (cmap='plasma'), a matching colorbar labeled 'Margin %', and enough alpha to see the points separately. Then print how many points the collection holds.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

prices = [3.0, 4.5, 6.0, 7.5, 9.0, 3.5, 5.0, 6.5]
sales = [510, 480, 300, 210, 150, 460, 350, 280]
margins = [12, 18, 27, 34, 41, 15, 22, 29]

fig, ax = plt.subplots()
# TODO: scatter with c=margins, a colormap, alpha and a colorbar
sc = ax.scatter(prices, sales, alpha=0.8, edgecolors="black")

ax.set_xlabel("Price ($)")
ax.set_ylabel("Weekly sales")

# TODO: print the number of points drawn
print("points:", 0)`,
          hint: "sc = ax.scatter(prices, sales, c=margins, cmap='plasma', alpha=0.8); fig.colorbar(sc, ax=ax, label='Margin %'). The count: len(sc.get_offsets()).",
        },
      ],
      terms: [
        {
          term: "scatter plot",
          definition: "One unconnected point per observation, positioned by two numerical variables; the shape of the cloud IS the relationship.",
        },
        {
          term: "size channel (s)",
          definition: "Per-point marker area in points squared — scatter's way of encoding a third variable; judged poorly by humans, use sparingly.",
        },
        {
          term: "color channel (c)",
          definition: "Per-point color mapped through a colormap; the standard third-variable encoding, always paired with a colorbar.",
        },
        {
          term: "alpha",
          definition: "Transparency (0-1): overlapping marks accumulate darkness, turning dense clouds into visible density.",
        },
        {
          term: "correlation",
          definition: "A description of how tightly two variables move together — never by itself an explanation of why.",
        },
      ],
      mistakes: [
        {
          mistake: "Announcing causation from a rising cloud",
          why: "Both variables may be driven by a third (season, size, time); the scatter cannot distinguish cause from coincidence.",
          fix: "Report the relationship as association; look for confounders and, if a causal claim matters, design an experiment rather than a chart.",
        },
        {
          mistake: "Skipping the colorbar because 'the colors are obvious'",
          why: "Colors without a scale are uninterpretable decoration; readers cannot recover the values.",
          fix: "fig.colorbar(sc, ax=ax, label='units of the variable') every time c= carries numbers.",
        },
        {
          mistake: "Setting shared color scales per panel by accident (each colorbar normalizes its own data)",
          why: "Two panels with the same cmap but different value ranges paint the same color with different meanings.",
          fix: "Pass vmin/vmax explicitly (computed from ALL panels) so one color means one value everywhere.",
        },
      ],
      takeaways: [
        "Scatter shows two numerical variables per point; the cloud's direction, strength, form and outliers are the story.",
        "s (area, points squared) and c (value through a colormap) add third and fourth variables; a colorbar makes c readable.",
        "alpha plus small markers is mandatory for dense clouds — overlaps become density instead of ink.",
        "Choose colormaps for the data: sequential for ordered values, never rainbow for order.",
        "Correlation describes the cloud; causation requires more than the cloud.",
      ],
      quiz: [
        {
          id: "mp-06-q1",
          prompt: "In ax.scatter(x, y, s=values), what does s represent?",
          options: [
            {
              text: "Marker AREA in points squared, one value per point",
              correct: true,
              feedback: "Right — area, not diameter: s=100 means a 10-point-diameter circle.",
            },
            {
              text: "Marker diameter in points",
              correct: false,
              feedback: "Diameter would be the square root relationship; s is area.",
            },
            {
              text: "The number of points to draw",
              correct: false,
              feedback: "The number of points comes from the lengths of x and y.",
            },
            {
              text: "Transparency of each point",
              correct: false,
              feedback: "That is alpha; s is size.",
            },
          ],
          explanation: "s is area in points^2 — which is also why humans judge the size channel imperfectly.",
        },
        {
          id: "mp-06-q2",
          prompt: "A scatter of 5,000 points renders as a solid black blob. The standard first fix is:",
          options: [
            {
              text: "alpha around 0.1-0.3 with smaller markers, so overlaps become visible density",
              correct: true,
              feedback: "Correct — transparency turns stacking into information.",
            },
            {
              text: "Increase the figure size until points separate",
              correct: false,
              feedback: "Most clouds stay dense at any practical size; you only make a bigger blob.",
            },
            {
              text: "Connect the points with lines to show the trend",
              correct: false,
              feedback: "That fabricates an order the data may not have, and 5,000 segments is unreadable.",
            },
            {
              text: "Remove the axes for a cleaner look",
              correct: false,
              feedback: "Hiding the axes hides the problem, not the blob — and destroys the scale.",
            },
          ],
          explanation: "alpha is the dense-cloud tool; for extreme sizes, Part H's hexbin and Part P's rasterization take over.",
        },
        {
          id: "mp-06-q3",
          prompt: "Ice cream sales and drowning deaths rise together across months. What does the scatter establish?",
          options: [
            {
              text: "An association — most likely both driven by summer — with no causal link between the two",
              correct: true,
              feedback: "Exactly: a confounder (hot weather) drives both; the cloud is real, the causal story is the season's.",
            },
            {
              text: "That ice cream causes drowning",
              correct: false,
              feedback: "The scatter cannot establish that direction; nothing in the cloud does.",
            },
            {
              text: "That drowning causes ice cream sales",
              correct: false,
              feedback: "Same fallacy, mirrored.",
            },
            {
              text: "Nothing at all — scatter plots cannot show relationships",
              correct: false,
              feedback: "It shows the association clearly; it just does not explain it.",
            },
          ],
          explanation: "Correlation describes; confounders explain; causation needs design. The chart is the beginning of the question, not the end.",
        },
      ],
    },

    // ------------------------------------------------------------- mp-07
    {
      slug: "mp-07",
      title: "Bar Charts",
      minutes: 40,
      summary:
        "The comparison chart: ax.bar and ax.barh, one number per category; grouped and stacked arrangements; baselines, ordering and the mistakes that make bars lie.",
      kind: "coding",
      objectives: [
        "Draw vertical and horizontal bar charts with categories and values",
        "Build grouped and stacked arrangements deliberately, knowing what each compares",
        "Explain why bar lengths must start at zero and what happens when they do not",
        "Order categories by a principle (value, time, convention) instead of alphabetically by accident",
        "Read a stacked bar for totals and a grouped bar for within-group comparison",
      ],
      why: "The bar chart is the chart people see most and trust most — which makes its failure modes the most expensive in practice. A bar's length encodes the value, so a y-axis that starts anywhere but zero turns honest data into a visual lie; a stacked bar answers 'what is the total' while quietly hiding 'how do parts compare'; alphabetical category order buries the ranking the reader came for. This lesson teaches ax.bar properly — including the offset arithmetic for grouped bars and the bottom= mechanics of stacking — but the through-line is judgment: what is being compared, and does every choice (baseline, order, arrangement) serve that comparison?",
      blocks: [
        {
          kind: "text",
          text: "One number per category: that is the bar chart's contract. Four cities, four totals; five products, five revenues. Each category gets a lane, and a bar whose LENGTH encodes the value. Because length is one of the most accurately judged visual channels, bars are the right tool whenever the question is 'how do these amounts compare?' — provided you keep the contract honest.",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "The one rule with no exceptions: bars start at zero",
          text: "Length encodes the value. Cut the axis (start at 900 instead of 0) and you cut the bar — the visible length no longer represents the data, and small differences look enormous. Truncated axes are legitimate for LINES (position, not length, is the encoding there) but a genuine distortion for bars. If a colleague's bar chart starts at a nonzero baseline, distrust the picture and read the numbers.",
        },
        {
          kind: "heading",
          text: "The calls",
        },
        {
          kind: "plotDoc",
          name: "ax.bar",
          purpose: "Draw vertical bars: one bar per category, height encoding the value.",
          signature: "ax.bar(x, height, width=0.8, bottom=None, *, align='center', color=None, edgecolor=None, linewidth=None, tick_label=None, label=None, **kwargs)",
          purposeDetail:
            "bar draws a Rectangle per category: x gives the lane positions (categories, or numeric positions when you are offsetting groups yourself), height the values. width and bottom are the two parameters that unlock everything beyond the basics: two series at x - w/2 and x + w/2 make grouped bars; a second call with bottom=first_series stacks. The returned BarContainer holds the Rectangle patches, so heights and positions are inspectable after the fact.",
          params: [
            { name: "x", type: "array-like", required: true, description: "Lane positions: category labels, or numbers you offset for grouping.", example: "ax.bar(cities, totals)" },
            { name: "height", type: "array-like", required: true, description: "Bar heights (the values).", example: "height=totals" },
            { name: "width", type: "float or array-like", description: "Bar width as a fraction of the lane (default 0.8).", example: "width=0.4" },
            { name: "bottom", type: "float or array-like", description: "Where bars start (default 0). Pass a series to stack on top of it.", example: "bottom=durian" },
            { name: "color / edgecolor", type: "color or list", description: "Fill and outline; a list colors bars individually.", example: "color='#0f766e'" },
            { name: "tick_label", type: "list", description: "Lane labels when x is numeric positions.", example: "tick_label=cities" },
            { name: "label", type: "str", description: "Series name for the legend (a stacked/grouped call each needs one).", example: "label='durian'" },
          ],
          returns: {
            type: "BarContainer",
            description: "Holds the Rectangle patches: container.patches[i].get_height() / get_x() / get_width() — how you verify what was drawn.",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
totals = [1021, 912, 634, 498]

fig, ax = plt.subplots()
bars = ax.bar(cities, totals, color="#0f766e", width=0.6)
ax.set_title("Durian Delight — total orders by city")
ax.set_ylabel("Orders")

for b, v in zip(bars, totals):
    print(b.get_x() + b.get_width() / 2, "->", b.get_height(), "(drawn:", v, ")")`,
          exampleOutput: `0.0 -> 1021 (drawn: 1021 )
1.0 -> 912 (drawn: 912 )
2.0 -> 634 (drawn: 634 )
3.0 -> 498 (drawn: 498 )`,
          commonMistakes: [
            {
              mistake: "Setting ylim to 'zoom in' on bar differences (ax.set_ylim(400, 1100))",
              why: "Bars encode value by LENGTH; cutting the baseline cuts the bar and exaggerates differences wildly.",
              fix: "Keep the zero baseline. If the differences matter but are small, say so in text, or use a table alongside.",
            },
            {
              mistake: "Passing bins to bar the way you pass them to hist",
              why: "bar takes (categories, values) — pre-counted data. It never bins anything.",
              fix: "For raw values that need binning, use ax.hist (lesson mp-08).",
            },
            {
              mistake: "Forgetting tick labels after grouping by numeric positions",
              why: "Grouped bars use np.arange positions; without set_xticks(x, labels) the lanes show raw numbers.",
              fix: "ax.set_xticks(x, categories) after drawing.",
            },
          ],
          related: [
            { name: "ax.barh", relation: "the horizontal spelling — better when category names are long" },
            { name: "ax.bar_label", relation: "writes the values on/above the bars (Part G's data-label lesson)" },
            { name: "ax.hist", relation: "bins raw numerical values into bars — counts by bin, not one bar per category" },
          ],
          applications: [
            "Comparing totals across categories (sales by city, votes by party)",
            "Grouped comparison: two series side by side per category",
            "Stacked totals with part-of-whole reading (carefully — see below)",
          ],
          notes:
            "Verified on matplotlib 3.8.4: BarContainer.patches carries the Rectangles in draw order; width is a lane fraction, not data units.",
        },
        {
          kind: "plotDoc",
          name: "ax.barh",
          purpose: "Draw horizontal bars: value encoded by length along x, categories stacked down y.",
          signature: "ax.barh(y, width, height=0.8, left=None, *, align='center', color=None, edgecolor=None, tick_label=None, label=None, **kwargs)",
          purposeDetail:
            "barh is bar rotated 90 degrees, and that rotation is a readability upgrade whenever category names are long: 'Machine learning engineer' fits on a row, but rotated 45 degrees under a vertical bar it becomes noise. The first category draws at the BOTTOM by default (y grows upward), so reverse your lists (or pass y positions) when the natural reading is top-down. left= is bottom= rotated: it stacks bars to the right.",
          params: [
            { name: "y", type: "array-like", required: true, description: "Row positions: category labels or numeric indices.", example: "ax.barh(jobs, counts)" },
            { name: "width", type: "array-like", required: true, description: "Bar lengths (the values).", example: "width=counts" },
            { name: "height", type: "float", description: "Bar thickness as a fraction of the row (default 0.8).", example: "height=0.6" },
            { name: "left", type: "float or array-like", description: "Where bars start (default 0); pass a series to stack rightwards.", example: "left=first_series" },
            { name: "color", type: "color or list", description: "Fill color(s).", example: "color='#0f766e'" },
          ],
          returns: {
            type: "BarContainer",
            description: "Same as ax.bar: the Rectangle patches, inspectable.",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

# long category names: the barh use case
paths = ["Data analyst", "Data scientist", "ML engineer",
         "Analytics consultant", "Research scientist"]
learners = [420, 355, 280, 140, 95]

fig, ax = plt.subplots(figsize=(7, 3.8))
# reverse so the biggest bar reads first, at the TOP
ax.barh(paths[::-1], learners[::-1], color="#0f766e")
ax.set_xlabel("Learners")

bars = ax.patches
print("top bar (first shown):", bars[-1].get_height(), "value", bars[-1].get_width())
print("bars drawn:", len(bars))`,
          exampleOutput: `top bar (first shown): 0.8 value 420
bars drawn: 5`,
          commonMistakes: [
            {
              mistake: "Expecting the first list item at the top",
              why: "barh draws from the bottom up; unsorted data reads 'backwards'.",
              fix: "Reverse the lists (as above) or sort so the largest value lands on top.",
            },
            {
              mistake: "Labeling the wrong axis",
              why: "In barh the VALUES run along x — the axis label belongs on ax.set_xlabel.",
              fix: "ax.set_xlabel('the value + unit'); the categories need no axis title (they label themselves).",
            },
          ],
          related: [
            { name: "ax.bar", relation: "the vertical spelling — same contract, rotated" },
          ],
          applications: [
            "Ranked lists with long labels (job titles, product names, survey options)",
            "Surveys and poll results read top-to-bottom",
          ],
          notes: "Verified on matplotlib 3.8.4: ax.patches lists Rectangles in draw order (bottom-up in barh).",
        },
        {
          kind: "heading",
          text: "Grouped or stacked? Choose by the question",
        },
        {
          kind: "text",
          text: "Two series across the same categories can be arranged two ways, and they answer DIFFERENT questions. **Grouped** bars put the series side by side in each lane: within-lane comparison is easy (durian vs mango in Kandy), total comparison is hard. **Stacked** bars pile the series in one bar: the total reads instantly, but the upper segment's baseline floats, making part-to-part comparison shaky. Rule of thumb: if the totals matter, stack; if the parts matter, group; if both matter, group AND print the totals.",
        },
        {
          kind: "plotDemo",
          title: "Grouped and stacked, side by side",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
durian = [412, 355, 260, 190]
mango = [380, 401, 214, 149]

x = np.arange(len(cities))
w = 0.38

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 4))

ax1.bar(x - w / 2, durian, w, label="durian", color="#0f766e")
ax1.bar(x + w / 2, mango, w, label="mango", color="#d97706")
ax1.set_xticks(x, cities)
ax1.set_title("Grouped: compare within a city")
ax1.set_ylabel("Orders")
ax1.legend()

ax2.bar(cities, durian, label="durian", color="#0f766e")
ax2.bar(cities, mango, bottom=durian, label="mango", color="#d97706")
ax2.set_title("Stacked: compare city totals")
ax2.set_ylabel("Orders (total)")
ax2.legend()

print("grouped bars:", len(ax1.patches))
print("stacked bars:", len(ax2.patches))
print("Kandy total:", durian[1] + mango[1])`,
          figureNote:
            "Left: two bars per city — your eye compares durian vs mango INSIDE each lane, and Kandy's mango edge over its durian is visible. Right: one bar per city — totals read instantly (Kandy tallest), but comparing the orange segments across cities is harder because each orange block starts at a different height. Same data, different question.",
          caption: "Grouping arithmetic: positions x - w/2 and x + w/2 with width w leave a small gap inside each lane.",
        },
        {
          kind: "heading",
          text: "Order is meaning",
        },
        {
          kind: "text",
          text: "Matplotlib draws categories in the order you list them — and default orders (alphabetical, arrival order) are usually accidents. Decide the principle: **by value** (ranking, most to least), **by time or convention** (months in calendar order, sizes S-M-L), or **by an external logic** (process steps). Then say so in the title, because a sorted bar chart invites a 'ranked' reading whether you meant it or not.",
        },
        {
          kind: "code",
          title: "Sorting a bar chart by value",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
totals = [1021, 912, 634, 498]

# rank: pair, sort by value, unzip
pairs = sorted(zip(cities, totals), key=lambda p: p[1])
ranked_cities, ranked_totals = zip(*pairs)

fig, ax = plt.subplots()
ax.bar(ranked_cities, ranked_totals, color="#0f766e")
ax.set_title("Total orders by city (ranked)")

print("draw order:", list(ranked_cities))
print("top city:", ranked_cities[-1], "with", ranked_totals[-1])`,
          output: `draw order: ['Jaffna', 'Galle', 'Kandy', 'Colombo']
top city: Colombo with 1021`,
          explain: [
            "zip(cities, totals) pairs each label with its value; sorted(..., key=...) sorts the pairs by value.",
            "zip(*pairs) unzips back into two tuples, now in ranked order — a pattern you will reuse forever.",
            "The bar chart now reads as a ranking: shortest to tallest, left to right.",
          ],
        },
        {
          kind: "tryIt",
          title: "Bars under your control",
          task:
            "Draw the city totals, then: (1) make it horizontal with barh so labels never rotate; (2) color the best city differently to highlight it; (3) print the height of every bar from the BarContainer to prove what was drawn.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
totals = [1021, 912, 634, 498]

fig, ax = plt.subplots()
# TODO: start vertical, then try barh; highlight the best city's color
bars = ax.bar(cities, totals, color="#0f766e")
ax.set_title("Total orders by city")

# TODO: print every bar's height
print("heights:", [])`,
          hint: "colors = ['#0f766e'] * 4; colors[totals.index(max(totals))] = '#b45309' — then pass color=colors. Heights: [b.get_height() for b in bars].",
        },
      ],
      terms: [
        {
          term: "bar chart",
          definition: "One bar per category, value encoded by length from a zero baseline — the comparison chart.",
        },
        {
          term: "baseline",
          definition: "Where bar length starts counting: zero. A nonzero baseline on a bar chart fabricates proportion.",
        },
        {
          term: "grouped bars",
          definition: "Series drawn side by side within each category lane — optimizes part-to-part comparison.",
        },
        {
          term: "stacked bars",
          definition: "Series piled with bottom= so each lane shows one total bar — optimizes total comparison.",
        },
        {
          term: "BarContainer",
          definition: "What ax.bar returns: the Rectangle patches, inspectable via get_height/get_x/get_width.",
        },
      ],
      mistakes: [
        {
          mistake: "Truncating the y-axis to make bar differences visible",
          why: "Bar length is the value encoding; cutting the base cuts the data and multiplies tiny differences into dramatic ones.",
          fix: "Bars always start at zero. Show small differences with exact numbers (bar labels, a table) instead.",
        },
        {
          mistake: "Stacking many series and asking 'which series is biggest in lane 3?'",
          why: "Above the first segment, every stacked segment floats on a different baseline; mid-stack comparisons mislead.",
          fix: "Group instead of stack when parts matter; keep stacks to two or three series and put the key segment on the bottom.",
        },
        {
          mistake: "Leaving categories in arbitrary order",
          why: "Readers assume order means something; accidental order wastes their attention hunting for one.",
          fix: "Sort by value (ranking), time, or convention — and if the order IS the finding, say it in the title.",
        },
      ],
      takeaways: [
        "Bars compare one number per category; length from a ZERO baseline is the encoding — never truncate it.",
        "Grouped bars compare parts within a lane; stacked bars compare totals — pick by the question.",
        "Grouping is arithmetic: np.arange positions, x ± width/2, then set_xticks back to labels.",
        "barh wins whenever category names are long; remember it draws bottom-up.",
        "Order categories by a principle; accidental order is unread meaning.",
      ],
      quiz: [
        {
          id: "mp-07-q1",
          prompt: "Why is a nonzero y-axis baseline acceptable for line charts but not bar charts?",
          options: [
            {
              text: "Lines encode by POSITION along a scale, but bars encode by LENGTH from the baseline — cutting the base cuts the data",
              correct: true,
              feedback: "Exactly: position survives axis cuts; length does not.",
            },
            {
              text: "It is never acceptable for either chart type",
              correct: false,
              feedback: "For lines, zooming the axis is a legitimate way to see variation — the position encoding stays honest.",
            },
            {
              text: "Because matplotlib forbids it for bars",
              correct: false,
              feedback: "The library happily draws truncated bars; this is a design law, not an API restriction.",
            },
            {
              text: "Because bars are always about percentages",
              correct: false,
              feedback: "Bars show any per-category value; the baseline rule comes from the length encoding, not the data type.",
            },
          ],
          explanation: "Know your encoding: position (lines, dots) tolerates zoom; length (bars, areas) demands a zero base.",
        },
        {
          id: "mp-07-q2",
          prompt: "You must emphasize comparing two products WITHIN each city. Which arrangement?",
          options: [
            {
              text: "Grouped bars — the two series sit side by side in every lane",
              correct: true,
              feedback: "Right: within-lane comparison is exactly what grouping optimizes.",
            },
            {
              text: "Stacked bars — the segments stack in every lane",
              correct: false,
              feedback: "Stacking optimizes total reading; the floating upper baseline weakens part-to-part comparison.",
            },
            {
              text: "Two separate figures, one per product",
              correct: false,
              feedback: "Possible, but forces readers to hold and compare across pages — grouping does it in one glance.",
            },
            {
              text: "A pie chart per city",
              correct: false,
              feedback: "Angles are judged worse than lengths, and pies only show shares of a total.",
            },
          ],
          explanation: "Match arrangement to question: parts -> grouped, totals -> stacked.",
        },
        {
          id: "mp-07-q3",
          prompt: "What does the bottom= parameter of ax.bar do?",
          options: [
            {
              text: "Sets where each bar starts, enabling stacking when given the previous series",
              correct: true,
              feedback: "Correct — the second series rides on top: ax.bar(x, b, bottom=a).",
            },
            {
              text: "Sets the y-axis minimum (like ylim)",
              correct: false,
              feedback: "It positions the bars, not the axis; the axis follows the data.",
            },
            {
              text: "Adds a margin below the chart",
              correct: false,
              feedback: "Margins come from layout settings, not bar geometry.",
            },
            {
              text: "Nothing — it is a legacy alias for align",
              correct: false,
              feedback: "It is the stacking primitive, actively used in every stacked bar chart.",
            },
          ],
          explanation: "bottom= is stacking: series two grows from the top of series one.",
        },
      ],
    },

    // ------------------------------------------------------------- mp-08
    {
      slug: "mp-08",
      title: "Histograms and Distributions",
      minutes: 40,
      summary:
        "The shape of one numerical variable: ax.hist, how bins carve the axis, why the bin count changes the story, density versus counts, and reading shape words — modes, skew, tails, outliers.",
      kind: "coding",
      objectives: [
        "Histogram raw data and control bin count and bin edges deliberately",
        "Predict how bin count changes the picture and verify it in the drawn counts",
        "Use density=True and explain what the y axis then means",
        "Describe a distribution's shape with precise words: modes, skew, tails, outliers",
        "Distinguish histogram (distribution of one variable) from bar chart (comparison across categories)",
      ],
      why: "'What does this variable look like?' is the first question of every analysis, and the histogram is its answer: bin the axis, count observations per bin, and the bars draw the shape — where values concentrate, whether there are two customer populations or one, whether delivery times have a long tail of disasters. But the histogram has a parameter that silently rewrites the story: the bin count. Too few bins merge populations; too many shred the shape into noise; and nothing in the output warns you. This lesson makes bins deliberate, teaches the density scale (so distributions with different sample sizes become comparable), and builds the vocabulary of shape that every later statistics course assumes.",
      blocks: [
        {
          kind: "text",
          text: "You have a column of numbers: 250 delivery times, say. A **histogram** carves the value axis into consecutive intervals — **bins** — and draws one bar per bin whose height is the COUNT of observations falling inside. The result is the distribution's silhouette: one hill for 'deliveries cluster around 28 minutes', two hills for 'there are fast and slow routes', a long right tail for 'occasionally everything goes wrong'. No summary number can tell you these stories; only the shape can.",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "Histogram = sorting mail into shelves",
          text: "Imagine every delivery time is a letter. The value axis is a row of shelves, each covering a range of minutes (0-5, 5-10, 10-15...). Drop each letter on its shelf, then count per shelf: tall stacks where times concentrate, empty shelves where they never land. The bar heights ARE those stack counts. Nobody connects the shelves — they are bins, not points on a journey (that is why a histogram is not a line chart, and why its bars have no gaps to close).",
        },
        {
          kind: "heading",
          text: "Histogram is not bar chart",
        },
        {
          kind: "table",
          title: "Two charts that beginners swap",
          headers: ["", "Bar chart", "Histogram"],
          rows: [
            ["x axis", "categories (no order required)", "a numerical scale, cut into consecutive bins"],
            ["bar meaning", "one number per category", "count of observations inside each bin"],
            ["bar width", "styling choice", "the bin width — meaningful, usually equal"],
            ["gaps", "cosmetic", "not allowed (the axis is continuous)"],
            ["question answered", "\"how do these groups compare?\"", "\"how are these values spread?\""],
          ],
          caption: "Same drawing primitive (Rectangles), different contract. Calling a histogram a 'bar chart of counts' is true but hides the axis difference.",
        },
        {
          kind: "heading",
          text: "The call",
        },
        {
          kind: "plotDoc",
          name: "ax.hist",
          purpose: "Bin a numerical variable along the x axis and draw one bar per bin with the count (or density) inside.",
          signature: "ax.hist(x, bins=None, range=None, density=False, weights=None, cumulative=False, bottom=None, histtype='bar', align='mid', color=None, edgecolor=None, **kwargs)",
          purposeDetail:
            "hist is the only core call that TRANSFORMS your data before drawing: it bins x, counts per bin, then bars the counts. bins is the knob that rewrites the story — an int is a suggestion for the number of bins, a sequence is the exact edges. density=True switches the y axis from counts to density (bar AREA sums to 1), which makes different-sized samples comparable. The call returns (counts, bin_edges, patches): the numbers behind the picture, which is how you verify what you drew.",
          params: [
            { name: "x", type: "array-like", required: true, description: "The raw values to bin — one observation each, NOT pre-counted totals.", example: "ax.hist(delivery_minutes)" },
            { name: "bins", type: "int or sequence", description: "Int: number of bins (matplotlib picks edges). Sequence: your exact edges. Default: 10.", example: "bins=20 / bins=[0, 10, 20, 30]" },
            { name: "range", type: "(min, max)", description: "The span to bin within; values outside are ignored (not drawn, still counted by the returned arrays' totals? no — excluded entirely).", example: "range=(0, 60)" },
            { name: "density", type: "bool", description: "True: y axis becomes density so total bar AREA is 1 — compare samples of different sizes.", example: "density=True" },
            { name: "cumulative", type: "bool", description: "True: each bar includes everything to its left — the running-total shape.", example: "cumulative=True" },
            { name: "histtype", type: "str", description: "'bar' (default), 'barstacked', 'step' (outline), 'stepfilled'.", example: "histtype='step'" },
            { name: "edgecolor", type: "color", description: "Bar outline — white edges separate adjacent bins visually.", example: "edgecolor='white'" },
          ],
          returns: {
            type: "(counts, bin_edges, patches)",
            description: "counts: the value per bin; bin_edges: len(counts)+1 edges; patches: the Rectangles. The numbers behind the picture.",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(11)
minutes = rng.normal(28, 7, 250)

fig, ax = plt.subplots()
counts, edges, patches = ax.hist(minutes, bins=12, color="#0f766e",
                                 edgecolor="white")
ax.set_title("Delivery times")
ax.set_xlabel("Minutes")
ax.set_ylabel("Orders")

print("bins drawn:", len(patches))
print("counts sum:", int(counts.sum()))
print("first bin [%.1f, %.1f): %d" % (edges[0], edges[1], counts[0]))
print("tallest bin count:", int(counts.max()))`,
          exampleOutput: `bins drawn: 12
counts sum: 250
first bin [11.8, 14.6): 5
tallest bin count: 41`,
          commonMistakes: [
            {
              mistake: "Passing pre-counted values to hist",
              why: "hist expects RAW observations (it counts them itself); passing totals double-counts and invents a shape.",
              fix: "Already-counted data? Use ax.bar(bin_centers, counts) with your own bin edges as the lane positions.",
            },
            {
              mistake: "Accepting the default bins=10 for every dataset",
              why: "Ten bins is a starting point, not a finding; too few merges populations, too many shred the shape into sampling noise.",
              fix: "Try several counts (the demo below shows 5/15/50) and prefer the simplest shape that survives all of them.",
            },
            {
              mistake: "Reading density=True output as counts",
              why: "With density, heights are tiny fractions (area, not height, sums to 1); 'about 0.04 orders' is meaningless.",
              fix: "Label the axis 'Density' and compare SHAPES, or stay with counts when sample sizes match.",
            },
          ],
          related: [
            { name: "ax.bar", relation: "draws bars from pre-counted values — use it when you already did the counting" },
            { name: "np.histogram", relation: "the same binning without drawing — compute first, plot if interesting" },
            { name: "ax.boxplot", relation: "the distribution summary in one glyph (Part F covers what it shows and hides)" },
          ],
          applications: [
            "First contact with any numerical column: shape, center, spread, outliers",
            "Comparing two groups' distributions (overlaid hists with density=True, or Part F's box plots)",
            "Sanity-checking model outputs and residuals",
          ],
          notes:
            "Verified on matplotlib 3.8.4: the returned counts sum to the number of observations inside range; bins=n is a suggestion (matplotlib may adjust), a sequence is exact.",
        },
        {
          kind: "heading",
          text: "Bins change the story",
        },
        {
          kind: "text",
          text: "The histogram's hidden parameter is its power and its danger. Five bins: a single vague hill. Fifty bins: a spiky comb where every gap looks meaningful. There is no single right count — the honest move is to look at several and report the shape that is STABLE across them. The axis explorer below makes the same idea tangible for scales and limits; the demo after it shows bin counts on real data.",
        },
        {
          kind: "plotViz",
          title: "Axis scales and limits, felt",
          mode: "scale",
          dataRange: { lo: 1, hi: 1000 },
          caption:
            "Drag the limit sliders and switch linear to log: the same data values (teal dots, evenly spaced in VALUE) land at wildly different positions. Log axes compress orders of magnitude — and silently drop nonpositive values, which is why a chart can 'lose' data after set_xscale('log').",
        },
        {
          kind: "plotDemo",
          title: "One dataset, three bin counts",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(42)
minutes = rng.normal(28, 7, 200)

fig, axs = plt.subplots(1, 3, figsize=(11, 3.4), sharey=True)
for ax, bins in zip(axs, [5, 15, 50]):
    counts, edges, patches = ax.hist(minutes, bins=bins,
                                     color="#0f766e", edgecolor="white")
    ax.set_title(f"bins={bins}  (bars: {len(patches)})")
    ax.set_xlabel("Minutes")
axs[0].set_ylabel("Orders")

c15, _ = np.histogram(minutes, bins=15)
print("bins=5  ->", len(np.histogram(minutes, bins=5)[0]), "bars")
print("bins=15 -> tallest count", int(c15.max()))
print("bins=50 ->", len(np.histogram(minutes, bins=50)[0]), "bars")`,
          figureNote:
            "Same 200 delivery times, three bin counts. At 5 bins: one broad hill. At 15: the bell emerges with visible scatter. At 50: spikes and gaps that are sampling noise, not structure. The shape that survives across counts — a single peak near 28 minutes — is the finding; the rest is the parameter talking.",
          caption: "Rule of thumb: report the simplest shape that appears at several bin counts near your choice.",
        },
        {
          kind: "heading",
          text: "Counts versus density",
        },
        {
          kind: "text",
          text: "Counts answer 'how many orders took 25-30 minutes?'. But comparing THIS week (250 orders) with LAST week (2,500) on counts is unfair: the bigger sample is taller everywhere, even if the shapes are identical. `density=True` rescales so each bar's HEIGHT times its WIDTH (its area) makes the total area 1 — shapes become comparable regardless of sample size. The cost: heights stop being counts. Label the axis honestly ('Density') or keep counts when sizes match.",
        },
        {
          kind: "code",
          title: "Two sample sizes, comparable shapes",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(9)
this_week = rng.normal(28, 7, 250)
last_week = rng.normal(28, 7, 2500)

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 3.8), sharex=True)

ax1.hist(this_week, bins=20, alpha=0.6, label="this week (n=250)")
ax1.hist(last_week, bins=20, alpha=0.6, label="last week (n=2500)")
ax1.set_title("counts: size dominates shape")
ax1.set_ylabel("Orders")
ax1.legend()

ax2.hist(this_week, bins=20, density=True, alpha=0.6, label="this week")
ax2.hist(last_week, bins=20, density=True, alpha=0.6, label="last week")
ax2.set_title("density: shapes comparable")
ax2.set_ylabel("Density")
ax2.legend()

for ax in (ax1, ax2):
    ax.set_xlabel("Minutes")

print("count peak this week:", int(np.histogram(this_week, bins=20)[0].max()))
print("count peak last week:", int(np.histogram(last_week, bins=20)[0].max()))`,
          output: `count peak this week: 32
count peak last week: 326`,
          explain: [
            "Left panel: the 2,500-sample histogram towers over the 250-sample one — the shapes match, the sizes do not.",
            "Right panel: density=True levels the field; both bells ride the same scale.",
            "The printed peaks (around 30 vs around 300) quantify the left panel's dominance — a 10x sample made a 10x height.",
            "Overlaid histograms need alpha so the rear shape stays visible through the front one.",
          ],
        },
        {
          kind: "heading",
          text: "Words for shapes",
        },
        {
          kind: "table",
          title: "The distribution vocabulary",
          headers: ["Word", "Means", "Sounds like"],
          rows: [
            ["unimodal", "one peak", "one population, one process"],
            ["bimodal", "two peaks", "two populations mixed (fast/slow routes, two customer types)"],
            ["right-skewed", "long tail toward larger values", "most are quick, a few take much longer ( incomes, wait times )"],
            ["left-skewed", "long tail toward smaller values", "most are late, a few very early (scores capped near the max)"],
            ["symmetric", "mirror-image halves", "balanced around a center (measurement noise)"],
            ["outliers", "points far from the bulk", "special cases, errors, or the most interesting rows in the table"],
          ],
          caption: "Say these words to yourself before quoting any mean — the mean of a bimodal or skewed variable describes nobody.",
        },
        {
          kind: "tryIt",
          title: "Bimodal by construction",
          task:
            "The starter simulates one combined distribution: express deliveries (fast) and freight (slow). Histogram it, then adjust the bin count until BOTH peaks are clearly visible; print the counts array so you can point at the dip between the peaks.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(3)
express = rng.normal(18, 3, 150)     # fast deliveries, minutes
freight = rng.normal(46, 8, 90)      # slow freight, minutes
combined = np.concatenate([express, freight])

fig, ax = plt.subplots()
# TODO: histogram with a bin count that shows BOTH peaks
counts, edges, patches = ax.hist(combined, bins=10, color="#0f766e", edgecolor="white")
ax.set_title("Two routes, one histogram")
ax.set_xlabel("Minutes")

dip = counts.min()
print("dip between peaks:", int(dip))
print("bars:", len(patches))`,
          hint: "Try bins between 14 and 24. Too few bins merges the two hills into one; watch the counts array's minimum in the middle region go UP when bins are too few.",
        },
      ],
      terms: [
        {
          term: "histogram",
          definition: "A numerical variable binned along the axis, one bar per bin, height = count inside — the shape of the data.",
        },
        {
          term: "bin",
          definition: "One consecutive interval of the value axis; its width is meaningful and usually equal across the chart.",
        },
        {
          term: "density scale",
          definition: "density=True rescales bar heights so total AREA is 1 — shapes comparable across sample sizes.",
        },
        {
          term: "bimodal",
          definition: "Two peaks — usually two populations mixed in one column; the mean describes neither.",
        },
        {
          term: "skew",
          definition: "Asymmetry with a long tail on one side; the tail direction names it (right-skewed = tail to the right).",
        },
      ],
      mistakes: [
        {
          mistake: "Reporting the mean of a bimodal variable",
          why: "The mean lands BETWEEN the peaks, describing almost nobody — 32-minute average when nobody is near 32.",
          fix: "Read the shape first; for bimodal data report the modes (or split the populations) instead of one center.",
        },
        {
          mistake: "Unequal bin widths without noticing",
          why: "With custom edges, bar HEIGHT is no longer comparable across bins — a wide bin's count competes unfairly with a narrow one.",
          fix: "Prefer equal widths; with unequal ones, switch to density=True (area stays honest) and state the widths.",
        },
        {
          mistake: "Treating every spike in a high-bin histogram as structure",
          why: "At high bin counts, gaps and spikes are sampling noise; chasing them produces stories the next sample will not reproduce.",
          fix: "Check neighboring bin counts; trust shapes that persist across several bin settings.",
        },
      ],
      takeaways: [
        "Histograms bin raw values and bar the counts: the silhouette of one variable.",
        "Histogram (distribution of a numerical variable) is not bar chart (comparison across categories) — axis and contract differ.",
        "bins is the hidden author: try several, report the shape that survives.",
        "density=True makes area sum to 1 so different-sized samples compare by shape; label the axis 'Density'.",
        "Name the shape before summarizing it: modes, skew, tails, outliers — the mean is meaningless for a bimodal cloud.",
      ],
      quiz: [
        {
          id: "mp-08-q1",
          prompt: "What does ax.hist return, and why does it matter?",
          options: [
            {
              text: "(counts, bin_edges, patches) — the numbers behind the picture, so you can verify and reuse the binning",
              correct: true,
              feedback: "Right: the counts sum to your sample size, the edges define the bins — proof, not vibes.",
            },
            {
              text: "Only the BarContainer, like ax.bar",
              correct: false,
              feedback: "It returns the binning results TOO — that is hist's whole extra gift.",
            },
            {
              text: "Nothing; it draws for the side effect",
              correct: false,
              feedback: "It returns three useful things — ignore them and you re-derive them with np.histogram.",
            },
            {
              text: "The figure and axes, like plt.subplots",
              correct: false,
              feedback: "Those come from the figure-creation call, never from the drawing call.",
            },
          ],
          explanation: "hist transforms (bins) your data before drawing and hands you the transformation's results.",
        },
        {
          id: "mp-08-q2",
          prompt: "You must compare the shapes of wait-time distributions from a 300-visit day and a 3,000-visit day. What is the fair approach?",
          options: [
            {
              text: "Histogram both with density=True so total area is 1 in each — shapes compare regardless of size",
              correct: true,
              feedback: "Correct: density removes the sample-size confound that otherwise dominates the picture.",
            },
            {
              text: "Histogram both with counts; the bigger day will be taller, which is the point",
              correct: false,
              feedback: "That compares sizes, not shapes — exactly the confound to remove.",
            },
            {
              text: "Use fewer bins for the smaller day to equalize heights",
              correct: false,
              feedback: "Bin count changes the resolution, not the scale; the comparison stays unfair.",
            },
            {
              text: "Only plot the bigger sample; the smaller is unreliable",
              correct: false,
              feedback: "300 observations is plenty for a shape; discarding data is not the fix.",
            },
          ],
          explanation: "density=True normalizes by area, the standard move for cross-sample shape comparison.",
        },
        {
          id: "mp-08-q3",
          prompt: "A histogram of customer support times shows two clear peaks. What is the honest next move?",
          options: [
            {
              text: "Investigate the two populations separately — the column mixes two processes",
              correct: true,
              feedback: "Yes: bimodal usually means 'two kinds of thing in one column' — split, then summarize each.",
            },
            {
              text: "Report the mean time — one number is simpler for stakeholders",
              correct: false,
              feedback: "The mean lands between the peaks and describes almost nobody; simple and wrong.",
            },
            {
              text: "Increase the bins until only one peak remains",
              correct: false,
              feedback: "That erases real structure — the opposite of the histogram's job.",
            },
            {
              text: "Switch to a bar chart of totals",
              correct: false,
              feedback: "Different question entirely; the distribution shape would be lost.",
            },
          ],
          explanation: "Shape comes first: modes, skew and tails decide which summaries are even meaningful.",
        },
      ],
    },
  ],

  // ----------------------------------------------------------- exercises
  exercises: [
    {
      id: "mpb-b1",
      tier: "beginner",
      title: "A styled line chart from scratch",
      prompt:
        "Draw the durian orders given as a crimson solid line with square markers, linewidth 2, label 'durian', title 'Durian weekly orders', x label 'Week', y label 'Orders', legend shown, and a light grid. Then print the line's linestyle and marker to confirm what you set.",
      hint: "ax.plot(weeks, durian, color='crimson', ls='-', marker='s', lw=2, label='durian'); grid via ax.grid(True, alpha=0.3).",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]

fig, ax = plt.subplots()
# TODO: styled line + labels + legend + grid

print("linestyle:", ax.lines[0].get_linestyle() if ax.lines else None)
print("marker:   ", ax.lines[0].get_marker() if ax.lines else None)
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]

fig, ax = plt.subplots()
ax.plot(weeks, durian, color="crimson", ls="-", marker="s", lw=2, label="durian")
ax.set_title("Durian weekly orders")
ax.set_xlabel("Week")
ax.set_ylabel("Orders")
ax.legend()
ax.grid(True, alpha=0.3)

print("linestyle:", ax.lines[0].get_linestyle())
print("marker:   ", ax.lines[0].get_marker())
`,
      expectedOutput: `linestyle: -
marker:    s`,
      concepts: ["ax.plot", "styling", "legend", "grid"],
    },
    {
      id: "mpb-b2",
      tier: "beginner",
      title: "Markers only, no line",
      prompt:
        "Draw the same weeks/durian data as MARKERS ONLY (no connecting line) using the fmt shorthand, with diamond markers in a color of your choice. Print the line artist's linestyle (it should be 'None' or '') and marker to prove there is no stroke.",
      hint: "The fmt 'D' alone means diamonds and NO line — or spell it out with marker='D', linestyle='None'.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]

fig, ax = plt.subplots()
# TODO: markers only (diamonds), no line

print("linestyle:", ax.lines[0].get_linestyle() if ax.lines else None)
print("marker:   ", ax.lines[0].get_marker() if ax.lines else None)
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]

fig, ax = plt.subplots()
ax.plot(weeks, durian, "D", color="teal")

print("linestyle:", ax.lines[0].get_linestyle())
print("marker:   ", ax.lines[0].get_marker())
`,
      expectedOutput: `linestyle: None
marker:    D`,
      concepts: ["fmt shorthand", "linestyle None", "markers"],
    },
    {
      id: "mpb-b3",
      tier: "beginner",
      title: "A honest bar chart",
      prompt:
        "Draw the city totals as vertical bars with a zero baseline, title, y-axis label 'Orders' and the highlight color on the largest city only (the rest neutral). Print every bar's height in draw order to prove the chart matches the data.",
      hint: "Build a colors list, then set the index of max(totals) to your highlight hex. Heights: [b.get_height() for b in bars].",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
totals = [1021, 912, 634, 498]

fig, ax = plt.subplots()
# TODO: bars with the largest city highlighted, plus title + y label

print("heights:", [])
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
totals = [1021, 912, 634, 498]

colors = ["#94a3b8"] * len(cities)
colors[totals.index(max(totals))] = "#0f766e"

fig, ax = plt.subplots()
bars = ax.bar(cities, totals, color=colors)
ax.set_title("Total orders by city")
ax.set_ylabel("Orders")

print("heights:", [b.get_height() for b in bars])
`,
      expectedOutput: `heights: [np.int64(1021), np.int64(912), np.int64(634), np.int64(498)]`,
      concepts: ["ax.bar", "per-bar colors", "patches", "zero baseline"],
    },
    {
      id: "mpb-b4",
      tier: "beginner",
      title: "Your first histogram",
      prompt:
        "Histogram the 120 seeded values with 12 bins, white edges, title and both axis labels. Print the counts array as a plain list and the number of bars drawn — the counts must sum to 120.",
      hint: "counts, edges, patches = ax.hist(values, bins=12, edgecolor='white'). Print counts.tolist() and len(patches).",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(21)
values = rng.normal(50, 12, 120)

fig, ax = plt.subplots()
# TODO: histogram with 12 bins and white edges

print("counts:", [])
print("bars:", 0)
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(21)
values = rng.normal(50, 12, 120)

fig, ax = plt.subplots()
counts, edges, patches = ax.hist(values, bins=12, color="#0f766e", edgecolor="white")
ax.set_title("The shape of the values")
ax.set_xlabel("Value")
ax.set_ylabel("Count")

print("counts:", counts.tolist())
print("bars:", len(patches))
`,
      expectedOutput: `counts: [1.0, 0.0, 5.0, 4.0, 14.0, 14.0, 27.0, 15.0, 17.0, 13.0, 9.0, 1.0]
bars: 12`,
      concepts: ["ax.hist", "bins", "return values"],
    },
    {
      id: "mpb-i1",
      tier: "intermediate",
      title: "Scatter with a color channel and colorbar",
      prompt:
        "Scatter the 10 products given (price vs sales), coloring points by margin with the 'plasma' colormap, sized at 60, alpha 0.8, black edges. Add a colorbar labeled 'Margin %' and both axis labels. Print the number of points drawn and the first point's coordinates.",
      hint: "sc = ax.scatter(prices, sales, c=margins, cmap='plasma', s=60, alpha=0.8, edgecolors='black'); then fig.colorbar(sc, ax=ax, label='Margin %').",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

prices = [3.0, 4.5, 6.0, 7.5, 9.0, 3.5, 5.0, 6.5, 8.0, 4.0]
sales = [510, 480, 300, 210, 150, 460, 350, 280, 190, 420]
margins = [12, 18, 27, 34, 41, 15, 22, 29, 37, 17]

fig, ax = plt.subplots()
# TODO: scatter with color channel + colorbar + labels

print("points:", 0)
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

prices = [3.0, 4.5, 6.0, 7.5, 9.0, 3.5, 5.0, 6.5, 8.0, 4.0]
sales = [510, 480, 300, 210, 150, 460, 350, 280, 190, 420]
margins = [12, 18, 27, 34, 41, 15, 22, 29, 37, 17]

fig, ax = plt.subplots()
sc = ax.scatter(prices, sales, c=margins, cmap="plasma", s=60,
                alpha=0.8, edgecolors="black", linewidth=0.5)
fig.colorbar(sc, ax=ax, label="Margin %")
ax.set_xlabel("Price ($)")
ax.set_ylabel("Weekly sales")

pts = sc.get_offsets()
print("points:", len(pts))
print("first:", pts[0].tolist())
`,
      expectedOutput: `points: 10
first: [3.0, 510.0]`,
      concepts: ["ax.scatter", "c channel", "colorbar", "get_offsets"],
    },
    {
      id: "mpb-i2",
      tier: "intermediate",
      title: "Grouped bars with city labels",
      prompt:
        "Draw grouped bars for the two products across four cities: width 0.4, durian at x-0.2 (teal), mango at x+0.2 (amber), city names as tick labels, legend, and a y label 'Orders'. Print the x position of the first durian bar and the first mango bar (rounded to 2 decimals) to prove the offsets.",
      hint: "x = np.arange(4); d = ax.bar(x - 0.2, durian, 0.4, ...); ax.set_xticks(x, cities). Positions: d[0].get_x().",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
durian = [412, 355, 260, 190]
mango = [380, 401, 214, 149]

fig, ax = plt.subplots()
# TODO: grouped bars, labels, legend

print("first durian x:", 0.0)
print("first mango x: ", 0.0)
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
durian = [412, 355, 260, 190]
mango = [380, 401, 214, 149]

x = np.arange(len(cities))
fig, ax = plt.subplots()
d = ax.bar(x - 0.2, durian, 0.4, label="durian", color="#0f766e")
m = ax.bar(x + 0.2, mango, 0.4, label="mango", color="#d97706")
ax.set_xticks(x, cities)
ax.set_ylabel("Orders")
ax.set_title("Orders by city and product")
ax.legend()

print("first durian x:", round(d[0].get_x(), 2))
print("first mango x: ", round(m[0].get_x(), 2))
`,
      expectedOutput: `first durian x: -0.4
first mango x:  -0.0`,
      concepts: ["grouped bars", "offsets", "set_xticks", "patches"],
    },
    {
      id: "mpb-i3",
      tier: "intermediate",
      title: "Stacked bars with verified totals",
      prompt:
        "Stack the two products per city (durian on the bottom, mango above), with a legend and y label 'Orders (total)'. Then prove the stacking: print each city's total as the sum of the two segments, and the height of the LAST drawn bar patch in each lane is that total — print the height of the top segment of the last city.",
      hint: "ax.bar(cities, durian, label='durian'); ax.bar(cities, mango, bottom=durian, label='mango'). The top segment of city i is patches[4+i]; its height is mango[i], but its get_y() is durian[i] — print both.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
durian = [412, 355, 260, 190]
mango = [380, 401, 214, 149]

fig, ax = plt.subplots()
# TODO: stacked bars + legend + labels

print("totals:", [])
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
durian = [412, 355, 260, 190]
mango = [380, 401, 214, 149]

fig, ax = plt.subplots()
ax.bar(cities, durian, label="durian", color="#0f766e")
ax.bar(cities, mango, bottom=durian, label="mango", color="#d97706")
ax.set_ylabel("Orders (total)")
ax.set_title("City totals, stacked")
ax.legend()

totals = [d + m for d, m in zip(durian, mango)]
print("totals:", totals)
top_jaffna = ax.patches[7]
print("Jaffna top segment: y =", round(top_jaffna.get_y(), 1),
      "height =", round(top_jaffna.get_height(), 1))
`,
      expectedOutput: `totals: [792, 756, 474, 339]
Jaffna top segment: y = 190 height = 149`,
      concepts: ["stacked bars", "bottom", "patch geometry"],
    },
    {
      id: "mpb-i4",
      tier: "intermediate",
      title: "Two distributions, one scale",
      prompt:
        "Histogram the two seeded samples (different sizes) in ONE panel with bins=18, density=True, alpha=0.55, and a legend naming each sample. Label the y axis 'Density' and x axis 'Minutes'. Print the peak density of each sample's counts (the max of np.histogram(..., density=True)).",
      hint: "Two ax.hist calls with density=True; peaks: np.histogram(sample, bins=18, density=True)[0].max(), rounded to 3 decimals.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(4)
route_a = rng.normal(22, 4, 300)
route_b = rng.normal(31, 6, 900)

fig, ax = plt.subplots()
# TODO: two density histograms with alpha and a legend

print("peak A:", 0.0)
print("peak B:", 0.0)
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(4)
route_a = rng.normal(22, 4, 300)
route_b = rng.normal(31, 6, 900)

fig, ax = plt.subplots()
ax.hist(route_a, bins=18, density=True, alpha=0.55, label="route A (n=300)")
ax.hist(route_b, bins=18, density=True, alpha=0.55, label="route B (n=900)")
ax.set_xlabel("Minutes")
ax.set_ylabel("Density")
ax.set_title("Two routes, density scale")
ax.legend()

peak_a = np.histogram(route_a, bins=18, density=True)[0].max()
peak_b = np.histogram(route_b, bins=18, density=True)[0].max()
print("peak A:", round(float(peak_a), 3))
print("peak B:", round(float(peak_b), 3))
`,
      expectedOutput: `peak A: 0.127
peak B: 0.066`,
      concepts: ["density", "overlaid histograms", "alpha", "np.histogram"],
    },
    {
      id: "mpb-a1",
      tier: "advanced",
      title: "The truncated-baseline lie, quantified",
      prompt:
        "Draw the SAME city totals in two panels: left with a zero baseline, right with ylim starting at 450 (the classic distortion). Then quantify the lie: print the visible length of the shortest bar in each panel (its height minus the axis minimum — for the left panel that is just the height), as percentages of the tallest bar's visible length in that panel, rounded to one decimal.",
      hint: "Visible length left = height (baseline 0); right = height - 450. Compare shortest/tallest WITHIN each panel, times 100, rounded to 1 decimal.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
totals = [1021, 912, 634, 498]

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 4))
# TODO: left zero baseline; right ylim from 450; titles that say what to notice

print("left  shortest/tallest %:", 0.0)
print("right shortest/tallest %:", 0.0)
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
totals = [1021, 912, 634, 498]

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 4))

ax1.bar(cities, totals, color="#0f766e")
ax1.set_title("Honest: zero baseline")

ax2.bar(cities, totals, color="#b91c1c")
ax2.set_ylim(450, None)
ax2.set_title("Distorted: axis starts at 450")

left_ratio = min(totals) / max(totals) * 100
right_min, right_max = min(totals) - 450, max(totals) - 450
right_ratio = right_min / right_max * 100

print("left  shortest/tallest %:", round(left_ratio, 1))
print("right shortest/tallest %:", round(right_ratio, 1))
`,
      expectedOutput: `left  shortest/tallest %: 48.8
right shortest/tallest %: 8.4`,
      concepts: ["baseline honesty", "set_ylim", "encoding by length"],
    },
    {
      id: "mpb-a2",
      tier: "advanced",
      title: "Line vs scatter, proven different",
      prompt:
        "Take the gapped week data (weeks [1,2,3,6,7], orders given). In panel 1 plot it as a line WITH markers; in panel 2 scatter the same data. Print the x data of the line artist in both cases and explain in a comment why the line's slope between week 3 and 6 is honest here. Then print the x span covered by each panel's data.",
      hint: "ax.plot(weeks, orders, marker='o') vs ax.scatter(weeks, orders). The line's get_xdata() and the scatter's get_offsets()[:, 0] both recover the true weeks.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = [1, 2, 3, 6, 7]
orders = [120, 145, 139, 205, 232]

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(9, 3.6))
# TODO: line+markers left, scatter right, titles on both

print("line x data:", [])
print("x span:", 0)
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = [1, 2, 3, 6, 7]
orders = [120, 145, 139, 205, 232]

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(9, 3.6))

ax1.plot(weeks, orders, marker="o", color="#0f766e")
ax1.set_title("Line: the gap stretches honestly")

ax2.scatter(weeks, orders, color="#b45309")
ax2.set_title("Scatter: positions only")

xdata = list(ax1.lines[0].get_xdata())
print("line x data:", xdata)
print("x span:", xdata[-1] - xdata[0])
`,
      expectedOutput: `line x data: [np.int64(1), np.int64(2), np.int64(3), np.int64(6), np.int64(7)]
x span: 6`,
      concepts: ["value spacing", "line vs scatter", "get_xdata"],
    },
    {
      id: "mpb-a3",
      tier: "advanced",
      title: "Bins and the phantom dip",
      prompt:
        "Using the seeded bimodal sample given, histogram it twice in one figure (1x2, sharey): left with bins=8, right with bins=28. Then find, for EACH panel, the minimum count in the MIDDLE THIRD of the bins (the region between the peaks) and print both values — with too few bins the dip disappears, which is the point.",
      hint: "counts, _, _ = ax.hist(...) gives the counts; the middle third is counts[len//3 : 2*len//3]; take its min as an int.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(17)
express = rng.normal(18, 3, 150)
freight = rng.normal(46, 8, 90)
combined = np.concatenate([express, freight])

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 3.8), sharey=True)
# TODO: left bins=8, right bins=28, titles, x labels

print("dip at bins=8 :", 0)
print("dip at bins=28:", 0)
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(17)
express = rng.normal(18, 3, 150)
freight = rng.normal(46, 8, 90)
combined = np.concatenate([express, freight])

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 3.8), sharey=True)

c8, _, _ = ax1.hist(combined, bins=8, color="#0f766e", edgecolor="white")
ax1.set_title("bins=8: two peaks merge")
ax1.set_xlabel("Minutes")

c28, _, _ = ax2.hist(combined, bins=28, color="#0f766e", edgecolor="white")
ax2.set_title("bins=28: the dip appears")
ax2.set_xlabel("Minutes")

def middle_dip(counts):
    third = len(counts) // 3
    return int(counts[third : 2 * third].min())

print("dip at bins=8 :", middle_dip(c8))
print("dip at bins=28:", middle_dip(c28))
`,
      expectedOutput: `dip at bins=8 : 9
dip at bins=28: 1`,
      concepts: ["bin sensitivity", "bimodal", "counts inspection"],
    },
    {
      id: "mpb-a4",
      tier: "advanced",
      title: "Three-chart mini report",
      prompt:
        "Build ONE 1x3 figure (figsize 12x4, sharex=False): a line of durian by week, a scatter of price vs sales colored by margin (with colorbar), and a histogram of the daily sample (10 bins). Titles on every panel, one suptitle 'Part B in one figure', axis labels where they exist. Print the count of artists per panel: lines in panel 1, points in panel 2, bars in panel 3.",
      hint: "Panel counts: len(ax1.lines), len(sc.get_offsets()), len(patches). The colorbar needs fig.colorbar(sc, ax=ax2, ...).",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
prices = [3.0, 4.5, 6.0, 7.5, 9.0, 3.5, 5.0, 6.5]
sales = [510, 480, 300, 210, 150, 460, 350, 280]
margins = [12, 18, 27, 34, 41, 15, 22, 29]
rng = np.random.default_rng(5)
daily = rng.normal(31, 9, 60)

fig, (ax1, ax2, ax3) = plt.subplots(1, 3, figsize=(12, 4))
# TODO: line panel, scatter panel (+colorbar), histogram panel; suptitle

print("line points:", 0)
print("scatter points:", 0)
print("hist bars:", 0)
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
prices = [3.0, 4.5, 6.0, 7.5, 9.0, 3.5, 5.0, 6.5]
sales = [510, 480, 300, 210, 150, 460, 350, 280]
margins = [12, 18, 27, 34, 41, 15, 22, 29]
rng = np.random.default_rng(5)
daily = rng.normal(31, 9, 60)

fig, (ax1, ax2, ax3) = plt.subplots(1, 3, figsize=(12, 4))

ax1.plot(weeks, durian, marker="o", color="#0f766e")
ax1.set_title("Trend")
ax1.set_xlabel("Week")
ax1.set_ylabel("Orders")

sc = ax2.scatter(prices, sales, c=margins, cmap="viridis", s=55,
                 alpha=0.85, edgecolors="black", linewidth=0.4)
fig.colorbar(sc, ax=ax2, label="Margin %")
ax2.set_title("Relationship")
ax2.set_xlabel("Price ($)")
ax2.set_ylabel("Weekly sales")

counts, _, patches = ax3.hist(daily, bins=10, color="#0f766e", edgecolor="white")
ax3.set_title("Distribution")
ax3.set_xlabel("Orders per day")
ax3.set_ylabel("Days")

fig.suptitle("Part B in one figure")

print("line points:", len(ax1.lines[0].get_xdata()))
print("scatter points:", len(sc.get_offsets()))
print("hist bars:", len(patches))
`,
      expectedOutput: `line points: 6
scatter points: 8
hist bars: 10`,
      concepts: ["multi-panel", "line", "scatter+colorbar", "histogram"],
    },
  ],

  // ----------------------------------------------------------- assessment
  assessment: [
    {
      id: "mpb-as-1",
      prompt: "Which statement about ax.plot's connecting segments is correct?",
      options: [
        { text: "Segments assert that values between plotted points follow the drawn path — honest for ordered x, fabricated for categories", correct: true, feedback: "That is the continuity claim; it is the whole reason lines suit time and mislead for products." },
        { text: "Segments are purely cosmetic and carry no meaning", correct: false, feedback: "They carry the interpolation claim — the strongest meaning on the chart." },
        { text: "Segments always represent measured data", correct: false, feedback: "Nothing between your observations was measured; the line is an assertion." },
        { text: "Segments are required by matplotlib", correct: false, feedback: "linestyle='None' draws markers only; segments are a choice." },
      ],
      explanation: "Lines interpolate. Ask whether in-between values exist before letting them.",
    },
    {
      id: "mpb-as-2",
      prompt: "In ax.scatter(x, y, s=sizes, c=values, cmap='viridis'), how many variables can the reader see at once?",
      options: [
        { text: "Four: x, y, point size and point color", correct: true, feedback: "Right — scatter's two extra channels (s and c) make it a four-variable chart." },
        { text: "Two: x and y only", correct: false, feedback: "That ignores the size and color encodings you passed." },
        { text: "Three: x, y and color", correct: false, feedback: "Almost — size (s) is a fourth, independent channel." },
        { text: "One: the color variable", correct: false, feedback: "Color is one of four simultaneous encodings." },
      ],
      explanation: "x, y, s, c: four channels, but remember a colorbar for c and restraint with s.",
    },
    {
      id: "mpb-as-3",
      prompt: "A colleague shows a bar chart whose y axis runs from 480 to 1040. What is the honest assessment?",
      options: [
        { text: "The bars no longer encode the data by length — the truncation exaggerates differences and the chart distorts", correct: true, feedback: "Correct: bar length is the encoding, so a nonzero baseline is a broken encoding, not a zoom." },
        { text: "Fine, as long as the tick labels are readable", correct: false, feedback: "Readable ticks do not repair a length encoding with a cut baseline." },
        { text: "Fine for bars, but never for lines", correct: false, feedback: "Reversed: zoomed axes are defensible for lines (position encoding) and broken for bars." },
        { text: "It is honest because matplotlib allowed it", correct: false, feedback: "The library draws what you ask; honesty is a design property, not an API limit." },
      ],
      explanation: "Position tolerates zoom; length demands zero. Know which encoding your chart uses.",
    },
    {
      id: "mpb-as-4",
      prompt: "You pass bins=[0, 10, 20, 30, 60] to ax.hist. What must you be careful about?",
      options: [
        { text: "Bin widths are unequal (10, 10, 10, 30), so bar HEIGHTS are not directly comparable — density=True restores honesty", correct: true, feedback: "Right: area stays honest when widths differ; raw counts overrate the wide bin." },
        { text: "Nothing — matplotlib equalizes the widths automatically", correct: false, feedback: "It respects your edges exactly; nothing is equalized." },
        { text: "The list must have exactly 10 entries", correct: false, feedback: "Any edge sequence works; only int bins ask for a count." },
        { text: "Values outside [0, 60] are drawn in an extra bin", correct: false, feedback: "They are excluded from the histogram entirely (range governs inclusion)." },
      ],
      explanation: "Unequal bins change the meaning of height; density (area) is the comparable scale.",
    },
    {
      id: "mpb-as-5",
      prompt: "What does ax.hist(x, density=True) make comparable that counts do not?",
      options: [
        { text: "The SHAPES of distributions from samples of different sizes — total bar area becomes 1 in each", correct: true, feedback: "Exactly the purpose: remove the sample-size confound, compare silhouettes." },
        { text: "The counts themselves, by rescaling to percentages of the maximum", correct: false, feedback: "That would be a max-normalization; density normalizes total AREA to 1." },
        { text: "Different bin counts, by averaging them", correct: false, feedback: "Bins are your choice and stay as you set them." },
        { text: "The x axis, by forcing the same range", correct: false, feedback: "That is sharex/range, unrelated to density." },
      ],
      explanation: "density=True: area sums to 1 — shape comparison across sample sizes.",
    },
    {
      id: "mpb-as-6",
      prompt: "Which arrangement optimizes comparing durian vs mango WITHIN each city, and why?",
      options: [
        { text: "Grouped bars — both series sit side by side in each lane on a shared zero baseline", correct: true, feedback: "Side-by-side bars on one baseline: the cleanest within-lane comparison." },
        { text: "Stacked bars — segments pile in each lane", correct: false, feedback: "Stacking optimizes totals; the upper segment floats, weakening part comparison." },
        { text: "A pie chart per city", correct: false, feedback: "Pies show shares of a total; comparing two shares across pies is poor." },
        { text: "A line chart with cities on x", correct: false, feedback: "Cities are categories — the connecting segments fabricate a journey." },
      ],
      explanation: "Group for parts, stack for totals — decided by the question, not aesthetics.",
    },
    {
      id: "mpb-as-7",
      prompt: "ax.plot(orders) was called with no x, for readings taken at uneven times. What did matplotlib do?",
      options: [
        { text: "Invented x = 0..N-1, so unequal time gaps are drawn as equal steps", correct: true, feedback: "Index spacing: the silent default that erases gaps and fabricates constant slope." },
        { text: "Refused to draw until x is provided", correct: false, feedback: "It draws happily; that is the trap." },
        { text: "Used timestamps from the system clock", correct: false, feedback: "No clock is involved; the invented x is positional." },
        { text: "Drew points only, without segments", correct: false, feedback: "Segments are drawn exactly as with any x." },
      ],
      explanation: "Always pass the real x when spacing carries meaning.",
    },
    {
      id: "mpb-as-8",
      prompt: "A histogram shows a single peak with a long tail toward larger values. The honest description is:",
      options: [
        { text: "Right-skewed and unimodal — most values cluster low, a few run much higher", correct: true, feedback: "Correct words, correct reading: tail direction names the skew." },
        { text: "Left-skewed and bimodal", correct: false, feedback: "The tail runs right (that names the skew) and there is one peak, not two." },
        { text: "Symmetric with an outlier at the peak", correct: false, feedback: "A long tail is asymmetry, not symmetry; the peak is the mode, not an outlier." },
        { text: "Uniformly distributed", correct: false, feedback: "Uniform means flat — the opposite of one tall peak plus a tail." },
      ],
      explanation: "Mode count, then tail direction: unimodal, right-skewed. The mean will sit above the bulk — say so.",
    },
  ],

  // ----------------------------------------------------------- mini project
  project: {
    title: "The Chart Selector's Field Guide: one dataset, four charts",
    brief:
      "A regional manager asks four different questions about the same week of Durian Delight operations, and each question has exactly one right chart. You will build all four in one 2x2 figure: (1) 'Are orders growing week to week?' — a line chart of total weekly orders; (2) 'Which city buys the most?' — a ranked bar chart; (3) 'Do cheaper products sell more?' — a scatter of price vs sales; (4) 'What do delivery times look like?' — a histogram with a sensible bin count. Every panel gets a title that ANSWERS its question (not just names the chart), axis labels with units, and the scatter gets a colorbar for its third variable. The figure saves to an in-memory PNG at 150 dpi, and the script prints a self-check: four panel titles and the count of artists in each. This is the chart-selection skill from mp-01, made executable.",
    requirements: [
      "One Figure, 2x2 grid, figsize (11, 8), with a suptitle naming the report",
      "Panel [0,0]: line chart of total orders per week (sum the three products per week), markers, labeled axes with units",
      "Panel [0,1]: bar chart of the four city totals, SORTED so the ranking reads left to right (or top to bottom if you use barh)",
      "Panel [1,0]: scatter of the eight product prices vs weekly sales, colored by margin with a colorbar labeled 'Margin %'",
      "Panel [1,1]: histogram of the 80 seeded delivery times with a bin count you can defend in one sentence (put that sentence in a comment)",
      "Each panel title states a finding, not a chart type (e.g. 'Orders grew ~2x over six weeks')",
      "The figure is saved to an in-memory PNG at dpi=150 and the byte count printed",
      "The script prints the four panel titles and the number of artists in each panel (lines / bars / points / histogram bars)",
    ],
    steps: [
      "Assemble the data: weekly orders per product (given), city totals (given), product price/sales/margin (given), and the seeded delivery sample (rng = np.random.default_rng(8); minutes = rng.normal(26, 6, 80)).",
      "Create the canvas and grid: fig, axs = plt.subplots(2, 2, figsize=(11, 8)).",
      "Compute weekly totals (sum across products per week) and draw the line chart with markers into axs[0, 0]; label both axes.",
      "Sort city totals by value and draw the ranked bars into axs[0, 1]; decide bar vs barh and note why in a comment.",
      "Scatter price vs sales into axs[1, 0] with c=margins, a colormap and a colorbar; label all three variables.",
      "Histogram the delivery times into axs[1, 1] with your chosen bin count; put the one-sentence defense in a comment.",
      "Write finding-style titles on every panel and one suptitle for the report.",
      "Save to io.BytesIO at dpi=150, close the figure, and print the self-check block (titles + artist counts + byte count).",
    ],
    starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
import io

# --- the week's data ------------------------------------------------
weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]
pineapple = [60, 58, 71, 66, 74, 69]

city_totals = {"Colombo": 1021, "Kandy": 912, "Galle": 634, "Jaffna": 498}

prices = [3.0, 4.5, 6.0, 7.5, 9.0, 3.5, 5.0, 6.5]
sales = [510, 480, 300, 210, 150, 460, 350, 280]
margins = [12, 18, 27, 34, 41, 15, 22, 29]

rng = np.random.default_rng(8)
minutes = rng.normal(26, 6, 80)

# --- the report ------------------------------------------------------
fig, axs = plt.subplots(2, 2, figsize=(11, 8))

# TODO 1: [0,0] line chart of TOTAL weekly orders (sum the products)

# TODO 2: [0,1] ranked bar chart of city totals

# TODO 3: [1,0] scatter price vs sales, colored by margin + colorbar

# TODO 4: [1,1] histogram of delivery times (defend your bin count)

fig.suptitle("TODO: name the report")

buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=150)
plt.close(fig)

print("titles:", [ax.get_title() for ax in axs.flat])
print("png bytes:", buf.getbuffer().nbytes)
`,
    concepts: ["chart selection", "subplots", "line", "bar ranking", "scatter+colorbar", "histogram"],
    extension:
      "Add a fifth panel (make the grid 2x3, leaving one cell empty with axis off) showing the same delivery-time histogram at THREE different bin counts side by side inside the cell — the 'bins change the story' evidence, embedded in the report.",
    solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
import io

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]
pineapple = [60, 58, 71, 66, 74, 69]

city_totals = {"Colombo": 1021, "Kandy": 912, "Galle": 634, "Jaffna": 498}

prices = [3.0, 4.5, 6.0, 7.5, 9.0, 3.5, 5.0, 6.5]
sales = [510, 480, 300, 210, 150, 460, 350, 280]
margins = [12, 18, 27, 34, 41, 15, 22, 29]

rng = np.random.default_rng(8)
minutes = rng.normal(26, 6, 80)

weekly_totals = [d + m + p for d, m, p in zip(durian, mango, pineapple)]

fig, axs = plt.subplots(2, 2, figsize=(11, 8))

axs[0, 0].plot(weeks, weekly_totals, marker="o", color="#0f766e")
axs[0, 0].set_title("Total orders grew ~1.9x over six weeks")
axs[0, 0].set_xlabel("Week")
axs[0, 0].set_ylabel("Orders (all products)")

ranked = sorted(city_totals.items(), key=lambda kv: kv[1])
names = [k for k, _ in ranked]
values = [v for _, v in ranked]
axs[0, 1].bar(names, values, color="#0f766e")
axs[0, 1].set_title("Colombo leads every city in total orders")
axs[0, 1].set_ylabel("Orders")

sc = axs[1, 0].scatter(prices, sales, c=margins, cmap="viridis",
                       s=60, alpha=0.85, edgecolors="black", linewidth=0.4)
fig.colorbar(sc, ax=axs[1, 0], label="Margin %")
axs[1, 0].set_title("Cheaper products clearly sell more")
axs[1, 0].set_xlabel("Price ($)")
axs[1, 0].set_ylabel("Weekly sales")

# 12 bins across ~26+/-3*6 minutes: fine enough for the shape,
# coarse enough to stay smooth with only 80 samples.
counts, _, patches = axs[1, 1].hist(minutes, bins=12, color="#0f766e",
                                    edgecolor="white")
axs[1, 1].set_title("Deliveries center near 26 minutes, mild right tail")
axs[1, 1].set_xlabel("Minutes")
axs[1, 1].set_ylabel("Deliveries")

fig.suptitle("Durian Delight — one week, four questions, four charts")

buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=150)
plt.close(fig)

print("titles:", [ax.get_title() for ax in axs.flat])
print("line artists:", len(axs[0, 0].lines))
print("city bars:", len(axs[0, 1].patches))
print("scatter points:", len(sc.get_offsets()))
print("hist bars:", len(patches))
print("png bytes:", buf.getbuffer().nbytes)
`,
  },
};
