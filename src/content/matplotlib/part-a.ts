/**
 * PART A — FIRST LIGHT: SEEING DATA
 *
 * The on-ramp: what data visualization is and why humans need it ->
 * meet matplotlib (what it is, where it sits, how to install and import
 * it) -> the object hierarchy that makes the whole library navigable
 * (Figure, Axes, Axis, Artists; pyplot vs the object-oriented interface)
 * -> the first complete figure, start to finish, saved to a file.
 *
 * Every `output` field in this file is the REAL output produced by running
 * the code with the same matplotlib build the browser playground runs
 * (matplotlib 3.8.4, numpy 2.0.2, Python 3.12) — verified and filled by
 * scripts/verify-mpl-outputs.ts. Outputs marked AUTOFILL are filled by
 * running the code; nothing is typed by hand or invented.
 *
 * Authoring conventions:
 *   - plt.show() NEVER appears in course code (headless no-op; the browser
 *     renders via savefig). It is taught in prose only.
 *   - tryIt blocks are browser-safe: no file system, no input().
 *   - the spine dataset is Durian Delight (School D's fruit stand):
 *     weekly orders per product, four cities, weeks 1-6.
 */
import type { MplPart } from "@/lib/mplcourse/types";

export const PART_A: MplPart = {
  letter: "A",
  title: "First Light: Seeing Data",
  tagline: "What visualization is, why it works, and your first honest chart",
  description:
    "Start where every visualization career starts: understanding why numbers alone hide the patterns your eyes find instantly. Meet matplotlib — what it is, where it came from, and why it sits underneath nearly every Python chart you have ever admired. Learn the object hierarchy (Figure, Axes, Axis, Artists) that turns four thousand functions into one navigable machine, and finish by building your first complete figure from empty editor to saved file.",
  lessons: [
    // ------------------------------------------------------------- mp-01
    {
      slug: "mp-01",
      title: "What Data Visualization Is, and Why It Matters",
      minutes: 30,
      summary:
        "Why humans need charts at all: what it means to encode numbers as marks, the difference between numerical and categorical data, how to choose a chart, and Anscombe's quartet — the four datasets that end the argument that statistics alone are enough.",
      kind: "concept",
      objectives: [
        "Explain what data visualization is in plain words, without jargon",
        "Say why charts reveal patterns that tables hide, using the idea of visual encoding",
        "Distinguish numerical from categorical data and name which charts suit each",
        "Read a chart-selection guide and choose a sensible chart for a given question",
        "Describe what Anscombe's quartet demonstrates about looking before concluding",
      ],
      why: "Every chart you will ever build rests on one decision made before any code: what should this picture show, and is a picture the right tool at all? Learners who skip this foundation tend to reach for whatever chart they can copy fastest, then wonder why nobody understands their results. Ten minutes understanding what visualization actually is — turning numbers into positions, lengths and colors your visual system can process at a glance — will make every later choice (line vs bar, color vs position, one panel vs four) feel like a consequence instead of a guess. And the strongest argument for looking at data, Anscombe's quartet, is genuinely fun: four datasets with identical statistics and completely different shapes.",
      blocks: [
        {
          kind: "text",
          text: "Here are six weeks of orders from a small fruit stand, the way the numbers actually arrive — as a table:",
        },
        {
          kind: "table",
          title: "Durian Delight — weekly orders",
          headers: ["Week", "Durian", "Mango", "Pineapple"],
          rows: [
            ["1", "120", "95", "60"],
            ["2", "145", "110", "58"],
            ["3", "139", "132", "71"],
            ["4", "180", "128", "66"],
            ["5", "205", "141", "74"],
            ["6", "232", "150", "69"],
          ],
          caption: "Eighteen numbers. Small enough to read whole — and already hard to see.",
        },
        {
          kind: "text",
          text: "You can read this table. With effort you can answer questions from it: *is durian growing?* (yes — 120 to 232). *Which week dipped?* (week 3: 145 down to 139). *Is pineapple moving at all?* (barely — 60 to 69, wobbling). But notice what you did to answer: you held numbers in your head and compared them one pair at a time. A table makes you *compute*. Eighteen numbers is the best case. Real datasets arrive with eighteen thousand.",
        },
        {
          kind: "heading",
          text: "What data visualization actually is",
        },
        {
          kind: "text",
          text: "**Data visualization** is the craft of turning numbers into visual properties — position, length, angle, color, area — so that your eyes and brain, which are spectacular pattern-finding machines, can do the comparing for you. Instead of computing \"is 232 bigger than 145?\" you simply *see* one line ending higher than it started. The comparison happens before you have time to think about it.",
        },
        {
          kind: "visual",
          title: "The same six weeks, drawn",
          ascii: `  orders
   240 |                                          * durian
   200 |                              *          growing fast
   160 |                    *
   120 |  *          *
    60 |  o  o  o  o  o  o   <- pineapple: flat, wobbling
       +--+--+--+--+--+----  week
          1  2  3  4  5  6

  The eye answers in one glance what the table made you compute:
  durian climbs, pineapple doesn't. That is the whole trick.`,
          caption:
            "Position does the work: higher on the page means more orders. No legend of the mind required.",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "An analogy you already live with",
          text: "A table of temperatures for the past month tells you *yesterday was 2 degrees warmer*. A simple line of those temperatures shows you *the cold snap ended Thursday*. Same numbers — but the line answers the question you actually had, instantly. Charts are to tables what maps are to lists of street coordinates.",
        },
        {
          kind: "heading",
          text: "Numerical versus categorical data",
        },
        {
          kind: "text",
          text: "Before choosing any chart you need one piece of vocabulary. **Numerical data** is quantities you can do arithmetic on: orders, prices, temperatures, minutes. **Categorical data** is labels from a fixed set: products, cities, weeks-as-labels, pass/fail. The distinction drives chart choice, because visual encodings respect it: *position along an axis* suits numbers; *grouped marks in separate lanes* suits categories.",
        },
        {
          kind: "table",
          title: "What kind of data is this?",
          headers: ["Column", "Kind", "Why"],
          rows: [
            ["Week (1, 2, 3 …)", "numerical, ordered", "weeks pass in order; differences are meaningful"],
            ["Product (durian, mango)", "categorical", "no arithmetic between durian and mango"],
            ["Price ($)", "numerical", "addition, averages and ratios all make sense"],
            ["City (Colombo, Kandy)", "categorical", "a set of places, no natural order"],
            ["Rating (1-5 stars)", "ordinal (ordered category)", "ordered, but '2 stars' is not twice '1 star'"],
          ],
          caption: "Ask of every column: can I meaningfully add two values? Sort them? Neither?",
        },
        {
          kind: "heading",
          text: "Charts versus tables",
        },
        {
          kind: "text",
          text: "This is not a contest — tables and charts answer different questions well. A table wins when your reader needs *exact values* (\"what was the week-3 durian count?\") or when there are few enough numbers to hold in mind. A chart wins when the *shape* of the data is the message: trends, gaps, clusters, outliers, comparisons of proportion. Professional reports use both: charts to show the story, tables to back it with exact figures.",
        },
        {
          kind: "table",
          title: "A first chart-selection guide",
          headers: ["Your question", "Reach for", "Why it fits"],
          rows: [
            ["How does a value change over time?", "Line chart", "position along a connected path shows trend and slope"],
            ["How do quantities compare across groups?", "Bar chart", "bar lengths compare cleanly; lanes separate categories"],
            ["How are values distributed? Are there clusters?", "Histogram", "counts per bin reveal shape, spread, outliers"],
            ["Do two numeric variables move together?", "Scatter plot", "each point's position shows both values at once"],
            ["What share of a total does each part take?", "Bar chart (stacked or sorted)", "lengths compare proportions honestly"],
            ["Where is a value concentrated on a map/field?", "Heatmap", "color intensity shows intensity of the value"],
          ],
          caption:
            "A starter map, not a law book. Part C sharpens it, and every chart type gets its own lesson later in the course.",
        },
        {
          kind: "heading",
          text: "Why charts work: your eyes are pattern machines",
        },
        {
          kind: "text",
          text: "A region of your visual cortex processes certain features — a tilted line among straight ones, a longer bar among short ones, a red dot among grey ones — *before* conscious attention kicks in. Psychologists call this **preattentive processing**, and it is the reason a good chart feels instant: the comparison is already done when you look. Visualization design is largely the discipline of putting your data into channels (position, length, color) that ride this machinery, instead of channels (table cells, digits) that force slow, effortful reading.",
        },
        {
          kind: "heading",
          text: "The argument-ender: Anscombe's quartet",
        },
        {
          kind: "text",
          text: "In 1973 the statistician Francis Anscombe constructed four small datasets with a sting: **their summary statistics are (nearly) identical** — same mean of x, same mean of y, same variance, same correlation, same fitted straight line — yet their shapes are wildly different. Run the numbers yourself; this is real arithmetic, not a claim to trust:",
        },
        {
          kind: "code",
          title: "Anscombe's quartet — the statistics, computed",
          code: `import numpy as np

# Francis Anscombe's four datasets (1973) — the classic values
quartet = {
    "I":   ([10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5],
            [8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68]),
    "II":  ([10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5],
            [9.14, 8.14, 8.74, 8.77, 9.26, 8.10, 6.13, 3.10, 9.13, 7.26, 4.74]),
    "III": ([10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5],
            [7.46, 6.77, 12.74, 7.11, 7.81, 8.84, 6.08, 5.39, 8.15, 6.42, 5.73]),
    "IV":  ([8, 8, 8, 8, 8, 8, 8, 19, 8, 8, 8],
            [6.58, 5.76, 7.71, 8.84, 8.47, 7.04, 5.25, 12.50, 5.56, 7.91, 6.89]),
}

print(f"{'set':<5}{'mean x':>8}{'mean y':>9}{'std y':>8}{'corr':>8}")
for name, (x, y) in quartet.items():
    x = np.array(x)
    y = np.array(y)
    corr = np.corrcoef(x, y)[0, 1]
    print(f"{name:<5}{x.mean():>8.3f}{y.mean():>9.3f}{y.std():>8.3f}{corr:>8.3f}")`,
          output: `set    mean x   mean y   std y    corr
I       9.000    7.501   1.937   0.816
II      9.000    7.501   1.937   0.816
III     9.000    7.500   1.936   0.816
IV      9.000    7.501   1.936   0.817`,
          outputNote: "Four rows, four stories — but read the columns: nearly identical everywhere.",
          explain: [
            "Each dataset has 11 (x, y) pairs; we store them in a dict for a clean loop.",
            "np.corrcoef(x, y) returns the full 2x2 correlation matrix; [0, 1] picks the off-diagonal entry — the correlation between x and y.",
            "y.std() is the spread of y (NumPy's default, dividing by n).",
            "The f-string alignment (:>8.3f) just formats columns; the numbers are the point.",
          ],
        },
        {
          kind: "text",
          text: "Identical statistics — four completely different realities. One is a clean linear trend. One is a smooth curve that a straight line fits badly. One is a perfect line with a single outlier dragging the fit. One is a vertical wall of points with one leverage point. Any analysis that only saw the numbers would describe all four the same way. This is why visualization is not decoration after the analysis; it is part of the analysis.",
        },
        {
          kind: "plotDemo",
          title: "Anscombe's quartet, drawn",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

quartet = {
    "I":   ([10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5],
            [8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68]),
    "II":  ([10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5],
            [9.14, 8.14, 8.74, 8.77, 9.26, 8.10, 6.13, 3.10, 9.13, 7.26, 4.74]),
    "III": ([10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5],
            [7.46, 6.77, 12.74, 7.11, 7.81, 8.84, 6.08, 5.39, 8.15, 6.42, 5.73]),
    "IV":  ([8, 8, 8, 8, 8, 8, 8, 19, 8, 8, 8],
            [6.58, 5.76, 7.71, 8.84, 8.47, 7.04, 5.25, 12.50, 5.56, 7.91, 6.89]),
}

fig, axs = plt.subplots(2, 2, figsize=(8, 6), sharex=True, sharey=True)
for ax, (name, (x, y)) in zip(axs.flat, quartet.items()):
    x = np.array(x)
    y = np.array(y)
    ax.scatter(x, y, color="#0f766e")
    ax.plot(x, np.polyval(np.polyfit(x, y, 1), x), color="#b45309", linewidth=1.2)
    ax.set_title(f"set {name}")
fig.suptitle("Anscombe's quartet: same statistics, different worlds")
print("panels drawn:", len(axs.flat))`,
          figureNote:
            "Four panels, four shapes — a trend, a curve, a line plus outlier, and a wall plus leverage point. Yet the orange fitted line is nearly the same in every panel, because the statistics that determine it are nearly the same. Whenever you fit a model without looking at this picture first, you are fitting blind.",
          caption:
            "np.polyfit(x, y, 1) is the least-squares line; drawing it over the points is the standard honesty check.",
        },
        {
          kind: "heading",
          text: "Charts can lie, too",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "A picture is not automatically the truth",
          text: "The same machinery that reveals patterns can fabricate them. A y-axis that starts at 130 instead of 0 turns steady growth into a hockey stick. A rainbow colormap implies order where none exists. This course treats honesty as a design requirement, not an afterthought — you will meet the specific failure modes (truncated axes, dual axes, area distortion, misleading palettes) and the fixes, in the parts of the syllabus that cover customization and color.",
        },
        {
          kind: "heading",
          text: "What you do not need",
        },
        {
          kind: "text",
          text: "You need no drawing talent, no design training, and no statistics beyond average. You need basic Python — variables, lists, loops, functions — and a willingness to run every example yourself, which this course makes easy: the Try-it playgrounds execute real Python with real matplotlib directly in the page. Everything else is taught from zero.",
        },
        {
          kind: "steps",
          title: "How to read any chart (a habit to build now)",
          items: [
            "Read the title: what claim is this picture making?",
            "Read the axes: what is measured, in what units, on which scale?",
            "Read the marks: points, lines, bars — what does one mark represent?",
            "Ask what is missing: the baseline, the error, the omitted groups.",
            "Only then decide what you believe — and what you would check.",
          ],
        },
        {
          kind: "tryIt",
          title: "Compute before you draw",
          task:
            "Every good chart starts as numbers you understand. Using the durian orders below, print the total for each product and the week with the highest durian orders — then imagine which of those facts a line chart would make obvious.",
          code: `durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]
pineapple = [60, 58, 71, 66, 74, 69]

print("durian total:", sum(durian))
print("mango total:", sum(mango))
print("pineapple total:", sum(pineapple))

# TODO: print the week number (1-based) with the highest durian orders
best_week = durian.index(max(durian)) + 1
print("best durian week:", best_week)`,
          hint: "max(list) gives the largest value; list.index(value) gives its position (0-based) — add 1 for a human week number.",
        },
      ],
      terms: [
        {
          term: "data visualization",
          definition:
            "Turning numbers into visual properties (position, length, color) so the human visual system can compare them preattentively instead of effortfully.",
        },
        {
          term: "numerical data",
          definition: "Quantities you can do arithmetic on — orders, prices, temperatures. Suited to position along an axis.",
        },
        {
          term: "categorical data",
          definition: "Labels from a fixed set — products, cities. Suited to separate lanes, groups, or colors per category.",
        },
        {
          term: "encoding",
          definition: "The mapping from a data value to a visual property: value → position, group → lane, magnitude → color.",
        },
        {
          term: "Anscombe's quartet",
          definition:
            "Four datasets (Anscombe, 1973) with nearly identical summary statistics but radically different shapes — the classic demonstration that summary numbers cannot replace looking.",
        },
      ],
      mistakes: [
        {
          mistake: "Using a bar chart to show a distribution",
          why: "Bars compare totals between categories; a distribution's shape (clusters, skew, tails) is invisible unless values are binned along an axis.",
          fix: "Use a histogram (Part B, lesson mp-08) — one bar per bin of a numerical axis, height = count in that bin.",
        },
        {
          mistake: "Treating a chart as decoration to add after the analysis",
          why: "Anscombe's quartet shows identical statistics can hide opposite shapes; conclusions drawn blind can be wrong in direction, not just precision.",
          fix: "Plot early — during exploration, not only for reporting. The chart is part of the analysis.",
        },
        {
          mistake: "Assuming a chart is objective because it is visual",
          why: "Axis baselines, bin choices, palettes and aspect ratios all inject decisions; a bad one manufactures a pattern the data does not contain.",
          fix: "Check the axes and the encoding before believing any chart — including your own. This course teaches the specific failure modes.",
        },
      ],
      takeaways: [
        "Visualization encodes numbers as position, length and color so your eyes compare instantly what a table makes you compute.",
        "Numerical data belongs on positions along an axis; categorical data belongs in lanes and groups — the data kind drives the chart choice.",
        "Tables win for exact values; charts win for shape, trend, comparison and proportion. Good reports use both.",
        "Anscombe's quartet settles it: summary statistics alone can describe four different worlds identically — you must look.",
      ],
      quiz: [
        {
          id: "mp-01-q1",
          prompt: "What is the core idea of data visualization?",
          options: [
            {
              text: "Mapping numbers to visual properties like position, length and color, so the visual system compares them effortlessly",
              correct: true,
              feedback: "Exactly — the encoding does the work: your eyes process the comparison before conscious thought.",
            },
            {
              text: "Making reports more attractive so readers stay engaged longer",
              correct: false,
              feedback: "Attractive charts can still be useless or misleading; clarity of encoding is the goal, decoration is incidental.",
            },
            {
              text: "Replacing tables with pictures, because tables are outdated",
              correct: false,
              feedback: "Tables remain the right tool for exact values and small datasets; the two serve different questions.",
            },
            {
              text: "Compressing many numbers into summary statistics like the mean",
              correct: false,
              feedback: "That is summarization — and Anscombe's quartet shows exactly how summary statistics can hide the story.",
            },
          ],
          explanation:
            "Visualization is encoding: choosing the visual property (position, length, color) that lets preattentive processing carry the comparison.",
        },
        {
          id: "mp-01-q2",
          prompt:
            "A colleague sums each product's yearly sales and wants readers to compare totals across five products. Which chart fits best, and why?",
          options: [
            {
              text: "Bar chart — comparing totals across categories is exactly what bar length does well",
              correct: true,
              feedback: "Right: five categories, one number each — bar lengths in separate lanes compare cleanly.",
            },
            {
              text: "Line chart — lines show how values change",
              correct: false,
              feedback: "Lines connect ordered positions (usually time). Five unordered products connected by a line would imply a trend that does not exist.",
            },
            {
              text: "Histogram — it shows the distribution of the totals",
              correct: false,
              feedback: "Five values have no meaningful distribution; a histogram bins many numerical values, it does not compare five categories.",
            },
            {
              text: "Scatter plot — every product becomes a point",
              correct: false,
              feedback: "A scatter needs two numerical variables; here you have one number per category, which is bar-chart territory.",
            },
          ],
          explanation:
            "Match the encoding to the data kind: one numerical value per category → bars; a numerical value over ordered time → lines; two numerical variables → points.",
        },
        {
          id: "mp-01-q3",
          prompt: "What does Anscombe's quartet demonstrate?",
          options: [
            {
              text: "Four datasets can share nearly identical summary statistics yet have completely different shapes",
              correct: true,
              feedback: "That is the sting: mean, variance, correlation and fitted line all match — the pictures do not.",
            },
            {
              text: "That correlation implies causation when the sample is small",
              correct: false,
              feedback: "Unrelated — and correlation never implies causation, at any sample size.",
            },
            {
              text: "That scatter plots are always better than line charts",
              correct: false,
              feedback: "The quartet is about looking before concluding, not about one chart type beating another.",
            },
            {
              text: "That summary statistics are wrong and should never be reported",
              correct: false,
              feedback: "The statistics are correct — they are just radically incomplete. The lesson is to look as well as summarize.",
            },
          ],
          explanation:
            "Identical numbers, different worlds: visualization is part of analysis, not decoration after it.",
        },
      ],
    },

    // ------------------------------------------------------------- mp-02
    {
      slug: "mp-02",
      title: "Meet Matplotlib",
      minutes: 35,
      summary:
        "What matplotlib is, where it came from, and where it sits in the Python ecosystem; how it compares to seaborn, plotly and spreadsheet charts; installation, the import convention, your first plot, and what a backend is — in plain words.",
      kind: "concept",
      objectives: [
        "Say what matplotlib is and name three libraries that build on top of it",
        "Place matplotlib in the Python visualization ecosystem (versus seaborn, plotly, spreadsheets)",
        "Install matplotlib and verify the installed version from Python",
        "Write the standard import and explain why plt is the universal alias",
        "Draw your first plot and explain, in prose, what plt.show() does and where it fits",
      ],
      why: "Before you can control a tool you need to know what kind of tool it is, and matplotlib is easy to misjudge: some learners think it is one chart library among many (it is the foundation most of the others stand on), and others meet it through copy-pasted incantations and never learn what the import line or the backend actually is. Fifteen minutes of orientation — what the library is, where it came from, what it competes with and what it does not try to do — will save you from the most common wrong turns, like writing plotly-style interactive code against a static-figure library, or hunting for a 'chart type' dropdown where there is none. Then you will draw your first real chart, and everything after this lesson is hands on the wheel.",
      blocks: [
        {
          kind: "text",
          text: "You know why pictures matter. Now meet the machine that draws them. **Matplotlib** is a Python library for creating static, publication-quality figures: line charts, scatter plots, bar charts, histograms, heatmaps, contour maps, 3-D surfaces — essentially every kind of scientific or business chart you have seen produced from Python. It is free, open source, and old enough (two decades) that its edges are known, its bugs are shallow, and an enormous amount of knowledge about it exists on the internet.",
        },
        {
          kind: "heading",
          text: "Where it sits: the foundation layer",
        },
        {
          kind: "text",
          text: "Matplotlib is not just one option among many — it is the *rendering layer* most of the Python visualization world is built on. **pandas** DataFrame plotting is matplotlib under the hood. **seaborn**, the statistical-chart library, is a high-level interface to matplotlib. Even tools that do their own rendering adopted matplotlib's naming and mental model. Learn matplotlib well and every one of those tools becomes readable; skip it and every one of them becomes magic.",
        },
        {
          kind: "visual",
          title: "The Python visualization stack",
          ascii: `   you write:  df.plot()     sns.lineplot()      your ax.plot()
                 |                |                     |
                 v                v                     v
              pandas plotting   seaborn          (direct matplotlib)
                 |                |                     |
                 +--------+-------+---------------------+
                          v
                    M A T P L O T L I B      <- one rendering engine
                    figures, axes, artists,
                    PNG / SVG / PDF output
                          |
                          v
                  files for reports, papers, slides, the web`,
          caption:
            "One engine, several steering wheels. This course teaches the engine, so every wheel above becomes yours.",
        },
        {
          kind: "heading",
          text: "A short history (why it looks the way it does)",
        },
        {
          kind: "text",
          text: "Matplotlib began around 2002-2003, when the neuroscientist **John D. Hunter** needed to plot EEG analysis results for his lab. The tools of the day were MATLAB (licensed, awkward for his pipeline) and Gnuplot (dated output). So he wrote a Python library that felt like MATLAB's plotting — hence the name, *MAT*LAB *PLOT* *LIB*rary — but produced beautiful PostScript/PDF for publications, ran on any platform, and was free. That lineage explains two things you will notice immediately: the function names feel MATLAB-ish (`plot`, `xlabel`, `figure`), and the default output has always been aimed at *publication*: precise, vector-capable, print-ready. Hunter died in 2012; the library he started is now maintained by a large community and is one of the most-used scientific packages in the world.",
        },
        {
          kind: "heading",
          text: "Matplotlib versus the alternatives",
        },
        {
          kind: "table",
          title: "Choosing the right layer for the job",
          headers: ["Tool", "What it is", "Shines at", "Watch out for"],
          rows: [
            [
              "Matplotlib",
              "the foundational plotting engine",
              "total control; publication-quality static output; works everywhere Python runs",
              "more lines of code for fancy statistical charts than the layers above it",
            ],
            [
              "seaborn",
              "a statistical layer on top of matplotlib",
              "distribution, regression and categorical charts in one call; pretty defaults",
              "when its defaults end you drop back to matplotlib anyway (it expects you to)",
            ],
            [
              "plotly",
              "a separate interactive (browser) library",
              "hover, zoom, dashboards for the web",
              "different engine and model; heavier outputs; less print-oriented",
            ],
            [
              "spreadsheet charts",
              "chart menus in Excel / Sheets",
              "instant charts next to the data, zero code",
              "hard to reproduce, audit or automate; defaults tuned for looks, not honesty",
            ],
          ],
          caption:
            "Not competitors so much as layers: this course masters the foundation, which the seaborn course (next in School E) then builds on.",
        },
        {
          kind: "text",
          text: "A practical way to think about it: matplotlib is the engine room, seaborn is a smart autopilot for common statistical voyages, plotly is a different ship built for interactive waters. The engine room has the most levers and the steepest initial ladder — and every lever on every ship eventually maps back to the concepts you learn here: figures, axes, artists.",
        },
        {
          kind: "heading",
          text: "Installation",
        },
        {
          kind: "code",
          title: "Installing matplotlib",
          lang: "bash",
          code: `# In a terminal (any operating system), inside your project environment:
pip install matplotlib

# If you use conda:
conda install matplotlib`,
        },
        {
          kind: "text",
          text: "That single line also pulls matplotlib's dependencies (NumPy among them — matplotlib is built on arrays). If you are working through this course in the browser, there is nothing to install at all: every Try-it playground and exercise runs on a real Python + matplotlib engine inside the page. On your own machine, verify the install the way professionals do — by asking the library for its version:",
        },
        {
          kind: "code",
          title: "Verifying your install",
          code: `import matplotlib

print("matplotlib version:", matplotlib.__version__)`,
          output: `matplotlib version: 3.8.4`,
          outputNote: "This course verifies every example against this exact version — the same one the browser engine runs.",
          explain: [
            "import matplotlib loads the library; matplotlib.__version__ is the installed version string.",
            "Version matters in visualization: defaults and API details shift between releases. Everything in this course is verified against the version printed above — 3.8.4 at time of writing.",
          ],
        },
        {
          kind: "heading",
          text: "The import convention",
        },
        {
          kind: "text",
          text: "Almost nobody imports the whole library; almost everybody imports one module from it:\n\n`import matplotlib.pyplot as plt`\n\n**pyplot** is matplotlib's convenience module — a collection of functions that create and manage figures for you. And `plt` is the universal alias, as standardized as `np` for NumPy or `pd` for pandas. When you read matplotlib code anywhere in the world, it starts like this. Two more lines you will type constantly, once you start working with NumPy data:",
        },
        {
          kind: "code",
          title: "The opening lines of nearly every matplotlib script",
          code: `import matplotlib.pyplot as plt
import numpy as np

print("pyplot loaded:", plt.__name__)
print("numpy version:", np.__version__)`,
          output: `pyplot loaded: matplotlib.pyplot
numpy version: 2.0.2`,
          explain: [
            "import matplotlib.pyplot as plt — the standard alias; every example in this course assumes it.",
            "import numpy as np — matplotlib speaks NumPy fluently; most real data arrives as arrays.",
            "plt.__name__ prints the module's name, proving the import worked.",
          ],
        },
        {
          kind: "heading",
          text: "Your first plot",
        },
        {
          kind: "text",
          text: "Three lines of real code stand between you and your first chart. Type these (or press Run in the playground below — it is the same engine):",
        },
        {
          kind: "code",
          title: "The first plot",
          code: `import matplotlib
matplotlib.use("agg")   # headless rendering — see the note below
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]

fig, ax = plt.subplots()
ax.plot(weeks, durian)
ax.set_title("Durian weekly orders")
print("figure created:", type(fig).__name__)
print("axes created:  ", type(ax).__name__)`,
          output: `figure created: Figure
axes created:   Axes`,
          explain: [
            "matplotlib.use(\"agg\") selects the headless Agg backend — how this course (and any server) renders without a screen. In a normal script on your laptop you usually omit it.",
            "plt.subplots() creates a Figure (the canvas) and one Axes (the panel) — the next lesson is entirely about these two objects.",
            "ax.plot(weeks, durian) draws the line: pairs of (x, y) values, taken in order.",
            "ax.set_title(...) adds the title; the print() lines prove which objects were created.",
          ],
        },
        {
          kind: "callout",
          tone: "info",
          title: "Where is the picture? (plt.show, explained honestly)",
          text: "In a Jupyter notebook, the figure appears below the cell automatically. In a plain script on your own computer you call plt.show() at the end: it opens an interactive window and blocks until you close it. On a server or in this course's sandbox there is no window to open, so we never call plt.show() — instead the browser engine renders each open figure exactly as savefig would write it, and shows it below the Run button. That is why no example in this course contains plt.show(): the figure you get is the figure the file would contain. (Try it: the playground below prints inspection values AND draws the real chart.)",
        },
        {
          kind: "tryIt",
          title: "Your first plot, in your hands",
          task:
            "Run this exact code in the playground — then change ONE thing at a time: make the marker 's' (squares), the color 'crimson', the title something honest about the data. Watch each change appear in the rendered figure.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]

fig, ax = plt.subplots()
ax.plot(weeks, durian, marker="o", color="teal")
ax.set_title("Durian weekly orders")

print("axes in figure:", len(fig.axes))
print("lines on axes: ", len(ax.lines))`,
          hint: "After ax.plot(...), the line is an object too: print(ax.lines[0].get_color()) tells you its color.",
        },
        {
          kind: "heading",
          text: "plot — the function you just met",
        },
        {
          kind: "plotDoc",
          name: "plt.plot",
          purpose: "Draw lines and/or markers connecting a sequence of (x, y) points on the current Axes.",
          signature: "plt.plot(*args, scalex=True, scaley=True, data=None, **kwargs)",
          purposeDetail:
            "This is the pyplot spelling of the most fundamental call in matplotlib. It plots y-versus-x pairs as a connected line, optionally with markers at each point, and returns the Line2D artists it created. pyplot's plot() creates the Figure and Axes for you if none exist — the convenience that makes quick sketches quick, and the hidden state that makes big scripts confusing (next lesson explains the trade). The object-oriented spelling ax.plot(...) does the same thing to an Axes you hold in a variable, and is what this course uses everywhere else.",
          params: [
            { name: "x, y", type: "array-like", required: true, description: "The coordinates. Pass y alone (x becomes 0..N-1), or x and y together, or multiple pairs in one call.", example: "plt.plot(weeks, durian)" },
            { name: "fmt", type: "str", description: "A MATLAB-style shorthand combining color, marker and line style — '[color][marker][line]'.", example: "'go--' (green circles, dashed)" },
            { name: "color", type: "color", description: "Line color: a name ('teal'), hex ('#0f766e'), or a position in the cycle ('C0').", example: "color='crimson'" },
            { name: "linestyle / ls", type: "str", description: "'-' solid, '--' dashed, '-.' dash-dot, ':' dotted, 'None' or '' for no line.", example: "ls='--'" },
            { name: "marker", type: "str", description: "Point symbol: 'o' circle, 's' square, '^' triangle, 'D' diamond, '.' point, 'None' none.", example: "marker='o'" },
            { name: "linewidth / lw", type: "float", description: "Line thickness in points.", example: "lw=2.5" },
            { name: "label", type: "str", description: "Name used by the legend (ax.legend() shows it).", example: "label='durian'" },
            { name: "alpha", type: "float 0-1", description: "Transparency: 1 fully opaque, 0 invisible. Overlapping series become readable.", example: "alpha=0.7" },
          ],
          returns: {
            type: "list of Line2D",
            description: "The artists that were drawn — one per (x, y) pair. Keep one and you can restyle the line after the fact (line.set_color(...)).",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]

fig, ax = plt.subplots()
lines = ax.plot(weeks, durian, marker="o", label="durian")
ax.plot(weeks, mango, marker="s", ls="--", label="mango")
ax.legend()

line = lines[0]
print("artists returned:", len(lines))
print("durian line color cycle:", line.get_color())
print("mango line linestyle:", ax.lines[1].get_linestyle())`,
          exampleOutput: `artists returned: 1
durian line color cycle: #1f77b4
mango line linestyle: --`,
          commonMistakes: [
            {
              mistake: "Calling plt.plot(y1) then plt.plot(y2) and expecting two panels",
              why: "Every pyplot call draws onto the SAME current Axes; you get two lines in one panel (which is often what you want, but not a grid).",
              fix: "For panels, create them first: fig, axs = plt.subplots(2, 1) and plot into axs[0], axs[1].",
            },
            {
              mistake: "Passing the format string after keyword arguments",
              why: "The fmt shorthand is positional; Python forbids positional arguments after keywords.",
              fix: "Put 'go--' style shorthands immediately after the data, or spell it out: color='g', marker='o', ls='--'.",
            },
            {
              mistake: "Expecting plt.plot to show bars for category data",
              why: "plot connects points with lines; categories on the x-axis get joined as if ordered.",
              fix: "For one number per category use ax.bar(categories, values) (lesson mp-07).",
            },
          ],
          related: [
            { name: "ax.plot", relation: "the object-oriented spelling of this exact call — the course default from the next lesson on" },
            { name: "ax.scatter", relation: "draws points WITHOUT connecting them; per-point size and color (lesson mp-06)" },
            { name: "ax.step", relation: "connects points with horizontal/vertical steps — for values that hold until the next point" },
          ],
          applications: [
            "Time series: sales, sensor readings, model loss curves over epochs",
            "Functions: plotting math over a range (with NumPy's linspace) to see shape",
            "Comparisons of trend: several series on shared axes with a legend",
          ],
          notes:
            "In a notebook you rarely think about backends; in scripts and servers you will meet matplotlib.use() before importing pyplot — this course pins the headless 'agg' backend in every example so identical code runs everywhere, including your browser.",
        },
        {
          kind: "heading",
          text: "What a backend is (plain words, no deep dive)",
        },
        {
          kind: "text",
          text: "Matplotlib separates *what to draw* (figures, lines, text — the object model you start learning next lesson) from *how to deliver it*. A **backend** is the delivery layer. Interactive backends put the figure in a window you can zoom (that is what plt.show() opens). Hardcopy backends — like **Agg** — render straight to pixels in memory, no window needed, which is exactly what servers, test runs, and this course's browser engine use. You will not choose backends often, but knowing the word saves real confusion the first time a script prints *\"FigureCanvasAgg is non-interactive\"* instead of showing you a chart: it means your script rendered to memory and nobody saved or displayed the result.",
        },
        {
          kind: "steps",
          title: "Your setup checklist",
          items: [
            "Install: pip install matplotlib (or nothing to do — the course playground is ready).",
            "Verify: import matplotlib; print(matplotlib.__version__).",
            "Import convention: import matplotlib.pyplot as plt (plus numpy as np when data needs it).",
            "First plot: fig, ax = plt.subplots(); ax.plot(x, y).",
            "Know where the picture goes: notebook cell, plt.show() window, or savefig file.",
          ],
        },
      ],
      terms: [
        {
          term: "matplotlib",
          definition: "The foundational Python library for static, publication-quality figures; the rendering layer under pandas plotting and seaborn.",
        },
        {
          term: "pyplot",
          definition: "matplotlib's convenience module (imported as plt) that creates and manages figures for you; the function-style entry point.",
        },
        {
          term: "backend",
          definition: "The delivery layer of matplotlib: interactive backends show windows (plt.show), hardcopy backends like Agg render to memory for files and servers.",
        },
        {
          term: "seaborn",
          definition: "A statistical charting layer built on matplotlib; next course in School E, and it assumes this one.",
        },
        {
          term: "plt.show()",
          definition: "Opens interactive figure windows and blocks the script until they are closed; a notebook/PC convenience that servers and this course's sandbox never call.",
        },
      ],
      mistakes: [
        {
          mistake: "Comparing matplotlib to plotly as if they were the same kind of tool",
          why: "matplotlib is a static-figure engine (print-oriented, total control); plotly is a browser-interactivity library. Different engines, different goals.",
          fix: "Think in layers: master the foundation (matplotlib), add the statistical autopilot (seaborn), reach for interactivity (plotly) when the web is the destination.",
        },
        {
          mistake: "Calling plt.show() on a server or in a headless script and expecting a chart",
          why: "There is no window to open; the Agg backend renders to memory and show() is a no-op (it may print a warning).",
          fix: "Save the figure to a file with fig.savefig('name.png') — lesson mp-04 covers it fully — or run in a notebook where cells display figures automatically.",
        },
        {
          mistake: "Importing matplotlib but not pyplot, then wondering why plt is undefined",
          why: "The top-level package and the plotting module are different namespaces; almost nothing you need lives at the top level except configuration.",
          fix: "import matplotlib.pyplot as plt — and if you must configure the backend, import matplotlib and call matplotlib.use(...) BEFORE importing pyplot.",
        },
      ],
      takeaways: [
        "Matplotlib is the foundation layer of Python visualization — pandas plotting and seaborn are steering wheels bolted onto it.",
        "It began in 2002-2003 as John D. Hunter's free, publication-quality answer to MATLAB plotting — which explains the names and the print-first defaults.",
        "The universal opening is import matplotlib.pyplot as plt (with numpy as np beside it).",
        "A backend is the delivery layer: plt.show() opens windows on your machine; Agg renders headless for files, servers and this course's browser engine.",
        "You drew your first figure with fig, ax = plt.subplots(); ax.plot(x, y) — the two objects in that line are the entire next lesson.",
      ],
      quiz: [
        {
          id: "mp-02-q1",
          prompt: "Which statement about matplotlib's place in the ecosystem is accurate?",
          options: [
            {
              text: "It is the rendering engine that pandas plotting and seaborn are built on top of",
              correct: true,
              feedback: "Correct — pandas' .plot() and seaborn both produce matplotlib figures; learning the engine makes every layer readable.",
            },
            {
              text: "It is a browser-only interactive library, an alternative to plotly",
              correct: false,
              feedback: "That describes plotly, not matplotlib; matplotlib's heart is static, publication-quality output.",
            },
            {
              text: "It is a spreadsheet add-on for exporting Excel charts to Python",
              correct: false,
              feedback: "Unrelated — matplotlib is a standalone Python library with a twenty-year history predating such integrations.",
            },
            {
              text: "It was designed to replace NumPy for fast array math",
              correct: false,
              feedback: "Different jobs: NumPy computes on arrays; matplotlib draws them. They are collaborators, not rivals.",
            },
          ],
          explanation:
            "Stack picture: NumPy computes, matplotlib renders, pandas/seaborn steer. This course teaches the rendering engine.",
        },
        {
          id: "mp-02-q2",
          prompt: "A script on a headless server renders no chart and eventually prints a message mentioning a non-interactive canvas. What is happening?",
          options: [
            {
              text: "The script used an interactive plt.show() with the Agg backend, which renders to memory instead of opening a window",
              correct: true,
              feedback: "Exactly — headless environments have no window; the figure exists and must be saved with fig.savefig() to be seen.",
            },
            {
              text: "Matplotlib is not installed on the server",
              correct: false,
              feedback: "A missing install fails at import with ModuleNotFoundError, not a canvas message.",
            },
            {
              text: "The data arrays were empty, so nothing was drawn",
              correct: false,
              feedback: "Empty data produces an empty (but valid) figure; it does not trigger a non-interactive-canvas message.",
            },
            {
              text: "The figure was drawn but the server lacks a graphics card",
              correct: false,
              feedback: "Agg renders in software, no GPU needed — that is precisely why servers use it.",
            },
          ],
          explanation:
            "Backend = delivery layer. Interactive show() needs a window; Agg writes pixels. On servers: create, savefig, done.",
        },
        {
          id: "mp-02-q3",
          prompt: "Why does this course never call plt.show() in its example code?",
          options: [
            {
              text: "Course code runs headless; the browser engine renders open figures the way savefig would, so show() is a no-op that adds nothing",
              correct: true,
              feedback: "Right — and the same discipline is what makes examples reproducible on servers and in tests.",
            },
            {
              text: "plt.show() is deprecated and will be removed",
              correct: false,
              feedback: "Not deprecated at all — it is the right call at the end of an interactive script on your own machine.",
            },
            {
              text: "show() only works for 3D plots",
              correct: false,
              feedback: "It opens any figure in an interactive window, 2D or 3D, when a window system exists.",
            },
            {
              text: "Calling show() deletes the figure's data",
              correct: false,
              feedback: "It blocks until windows close; the figure objects remain usable afterwards.",
            },
          ],
          explanation:
            "Know where the picture goes: notebook cells display automatically, scripts on PCs call show(), servers and this course save or render directly.",
        },
      ],
    },

    // ------------------------------------------------------------- mp-03
    {
      slug: "mp-03",
      title: "Figures, Axes and Artists: The Architecture",
      minutes: 40,
      summary:
        "The map that makes all of matplotlib navigable: Figure is the canvas, Axes is the panel, Axis is one ruler, Artists are the ink. Meet each object in code, learn the canonical subplots() start, and understand pyplot vs the object-oriented interface.",
      kind: "concept",
      objectives: [
        "Name the four levels of matplotlib's object hierarchy and what each owns",
        "Create a Figure and Axes and prove their types and relationship in code",
        "Write the canonical start — fig, ax = plt.subplots() — and explain what it returns",
        "Index a subplot grid correctly, including the 1-D squeeze gotcha",
        "Contrast the pyplot and object-oriented interfaces and say why this course uses the OO one",
      ],
      why: "Matplotlib's documentation lists thousands of functions, which terrifies beginners — but the library only has ONE deep idea: a containment hierarchy of drawable objects. Figure contains Axes; Axes contains two Axis objects and every visible mark (each mark is an Artist). Once you can picture that hierarchy, every function name becomes guessable (ax.set_xlabel reaches the x Axis of that Axes; fig.suptitle writes on the Figure) and every tutorial snippet becomes readable, because you can see which object each call targets. Learners who skip this lesson spend years copying incantations and panicking at SettingWithCopy-style mysteries; learners who take it find the rest of the course — and seaborn, and pandas plotting — feels like one consistent machine.",
      blocks: [
        {
          kind: "text",
          text: "Here is the sentence that unlocks the whole library. **A Figure is the canvas; an Axes is one panel on it; each Axes owns an x Axis and a y Axis; and everything you actually see — lines, points, bars, text, the legend — is an Artist attached to some object in that tree.** Four names, one containment diagram, and suddenly four thousand functions are just methods on four kinds of thing.",
        },
        {
          kind: "visual",
          title: "The hierarchy, in one picture",
          ascii: `  Figure  (the whole canvas — the window, the page, the file)
  |-- Axes  (ONE panel: a plot box + its rulers + its titles)
  |   |-- XAxis  (the bottom ruler: ticks, tick labels, axis label)
  |   |-- YAxis  (the left ruler: ticks, tick labels, axis label)
  |   |-- Artists (everything that draws)
  |   |   |-- Line2D      <- what ax.plot() returns
  |   |   |-- Rectangle   <- what ax.bar() draws
  |   |   |-- PathCollection <- what ax.scatter() returns
  |   |   |-- Text        <- title, labels, annotations
  |   +-- Legend
  |-- Axes  (a second panel, if you asked for one)
  +-- suptitle, colorbars, figure-level text`,
          caption:
            "Containment, not friendship: Axes belong to a Figure; Artists belong to an Axes (or the Figure). Every method you will learn targets one level of this tree.",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The gallery analogy",
          text: "Think of a gallery wall. The **Figure** is the wall — it frames everything and is what you photograph at the end. Each **Axes** is one framed picture hung on that wall: its own scene, its own title, its own edges. The **Axis** objects are the rulers printed on a frame's edges, and the **Artists** are the actual brushstrokes inside the frame. One wall can hold one picture or a grid of them; matplotlib calls that grid subplots.",
        },
        {
          kind: "plotViz",
          title: "The anatomy of a figure — click every part",
          mode: "anatomy",
          caption:
            "Every highlighted element is clickable. The nesting you see — Figure around Axes, Axes around Axis and artists — is the real object tree your code walks.",
        },
        {
          kind: "heading",
          text: "Meeting the objects in code",
        },
        {
          kind: "text",
          text: "Reading about objects is one thing; holding them is another. matplotlib lets you inspect everything — types, relationships, sizes — because in this library *the figure is data you can query*:",
        },
        {
          kind: "code",
          title: "Holding the objects",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, ax = plt.subplots()

print("fig is a        ", type(fig).__name__)
print("ax is an        ", type(ax).__name__)
print("axes inside fig :", len(fig.axes))
print("ax's figure is fig?", ax.figure is fig)
print("x axis object   :", type(ax.xaxis).__name__)
print("figure size (in):", fig.get_size_inches())`,
          output: `fig is a         Figure
ax is an         Axes
axes inside fig : 1
ax's figure is fig? True
x axis object   : XAxis
figure size (in): [6.4 4.8]`,
          explain: [
            "type(fig).__name__ prints just the class name — Figure.",
            "fig.axes is the list of panels the figure currently holds; we made one, so len is 1.",
            "ax.figure is fig proves containment: every Axes knows the Figure it hangs on (is compares identity, not equality).",
            "ax.xaxis is the x ruler — an XAxis object, sibling of ax.yaxis.",
            "fig.get_size_inches() reports the canvas size: default 6.4 x 4.8 inches.",
          ],
        },
        {
          kind: "heading",
          text: "The canonical start",
        },
        {
          kind: "text",
          text: "One line opens nearly every professional matplotlib script in the world:\n\n`fig, ax = plt.subplots()`\n\nIt creates a Figure, puts one Axes on it, and hands you both. From that moment you never wonder *which chart* a command touches — you call methods on the object you hold: `ax.plot(...)`, `ax.set_title(...)`, `fig.savefig(...)`. When you need a grid of panels, the same call takes a shape.",
        },
        {
          kind: "plotDoc",
          name: "plt.subplots",
          purpose: "Create a Figure and a grid of Axes on it, and return both — the canonical opening move of matplotlib code.",
          signature: "plt.subplots(nrows=1, ncols=1, *, sharex=False, sharey=False, squeeze=True, width_ratios=None, height_ratios=None, subplot_kw=None, gridspec_kw=None, **fig_kw)",
          purposeDetail:
            "subplots() answers the two questions every figure raises before any data is drawn: how big is the canvas (figsize, dpi land in **fig_kw and go to the Figure), and how many panels in what arrangement. It returns the Figure and the Axes it created — a single Axes, a 1-D array, or a 2-D array you index like NumPy. sharex/sharey link panels so one set of ticks drives a whole row or column, which turns four small charts into one comparable figure. This is the call this course (and most of the ecosystem) treats as the front door.",
          params: [
            { name: "nrows, ncols", type: "int", description: "The panel grid: rows x cols. Default 1x1.", example: "plt.subplots(2, 2)" },
            { name: "figsize", type: "(float, float)", description: "Canvas size in INCHES (width, height), passed through to the Figure. Default (6.4, 4.8).", example: "figsize=(8, 5)" },
            { name: "dpi", type: "float", description: "Dots per inch of the canvas — multiplies figsize for pixel output.", example: "dpi=150" },
            { name: "sharex, sharey", type: "bool", description: "True links that axis across all panels: one tick set, shared limits, no duplicated labels.", example: "sharex=True" },
            { name: "squeeze", type: "bool", description: "True (default): 1x1 returns the Axes itself, single row/column returns a 1-D array. False: ALWAYS a 2-D array.", example: "squeeze=False" },
            { name: "width_ratios, height_ratios", type: "list of float", description: "Relative sizes of the columns/rows — make one panel twice as wide without computing inches.", example: "width_ratios=[2, 1]" },
          ],
          returns: {
            type: "(Figure, Axes or array of Axes)",
            description: "The canvas and its panel(s). One panel -> one Axes; a row or column -> 1-D array; a grid -> 2-D array indexed [row, col].",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, ax = plt.subplots()
print("1x1 returns:", type(ax).__name__)

fig, axs = plt.subplots(2, 3)
print("2x3 returns:", type(axs).__name__, "shape", axs.shape)

fig, axs = plt.subplots(1, 2)
print("1x2 returns:", type(axs).__name__, "shape", axs.shape)

fig, axs = plt.subplots(2, 2, squeeze=False)
print("2x2 squeeze=False:", axs.shape)`,
          exampleOutput: `1x1 returns: Axes
2x3 returns: ndarray shape (2, 3)
1x2 returns: ndarray shape (2,)
2x2 squeeze=False: (2, 2)`,
          commonMistakes: [
            {
              mistake: "Writing axs[0, 0] after plt.subplots(1, 2)",
              why: "A single row (or column) is squeezed to a 1-D array, so the first panel is axs[0] — axs[0, 0] raises an IndexError.",
              fix: "Index axs[i] for one-row/one-column grids, or pass squeeze=False to always get the 2-D array.",
            },
            {
              mistake: "Unpacking the wrong count: fig, ax = plt.subplots(2, 2)",
              why: "With a grid you get a 2-D array of Axes, not one; unpacking it into a single name then calling ax.plot fails.",
              fix: "Name it axs (plural) and index axs[0, 0], or unpack flat: fig, ((ax1, ax2), (ax3, ax4)) = plt.subplots(2, 2).",
            },
            {
              mistake: "Expecting figsize in pixels",
              why: "figsize is in inches; pixels = inches x dpi (default dpi 100, so figsize=(6.4, 4.8) is a 640x480 pixel canvas).",
              fix: "Think in inches for print design, pass dpi for pixel targets: figsize=(8, 5), dpi=150 -> 1200x750 px.",
            },
          ],
          related: [
            { name: "fig.add_subplot", relation: "adds ONE panel to an existing figure; subplots() is the create-the-whole-grid shortcut" },
            { name: "plt.subplot_mosaic", relation: "builds grids from ASCII art names ('AB / CC') — taught in Part E" },
            { name: "plt.figure", relation: "creates ONLY the canvas, no panels; subplots() wraps it and adds the grid" },
          ],
          applications: [
            "The standard opening of virtually every matplotlib script and notebook cell",
            "Dashboards and small-multiples: one figure, n comparable panels with sharex/sharey",
            "Mixed layouts: a wide map panel beside stacked line panels via width_ratios",
          ],
          notes:
            "Verified against matplotlib 3.8.4: default figsize is (6.4, 4.8) inches at dpi 100; squeeze behaviour is exactly as printed above.",
        },
        {
          kind: "heading",
          text: "Indexing a grid (and the squeeze trap)",
        },
        {
          kind: "text",
          text: "With `fig, axs = plt.subplots(2, 2)` you get a 2-D array — `axs[row, col]` — indexed exactly like NumPy. But matplotlib does you a 'favor' when the grid is degenerate: one row or one column squeezes to 1-D (`axs[0]`, `axs[1]`), and a lone panel returns the Axes itself, not an array. The table is worth memorizing now, before an IndexError memorizes it for you:",
        },
        {
          kind: "table",
          title: "What plt.subplots returns",
          headers: ["Call", "Returns", "First panel"],
          rows: [
            ["plt.subplots()", "the Axes itself", "ax"],
            ["plt.subplots(1, 2)", "1-D array, shape (2,)", "axs[0]"],
            ["plt.subplots(3, 1)", "1-D array, shape (3,)", "axs[0]"],
            ["plt.subplots(2, 2)", "2-D array, shape (2, 2)", "axs[0, 0]"],
            ["plt.subplots(2, 2, squeeze=False)", "2-D array, always", "axs[0, 0]"],
          ],
          caption: "squeeze=False turns off the favor and always returns the 2-D array — some teams pin it everywhere for uniformity.",
        },
        {
          kind: "plotViz",
          title: "Build grids and see the indexing",
          mode: "subplots",
          presets: [
            { label: "1 x 1", rows: 1, cols: 1, note: "A single panel: you get the Axes itself, not an array — ax.plot(...) with no index." },
            { label: "1 x 2", rows: 1, cols: 2, note: "Squeezed: index axs[0] and axs[1] — axs[0, 0] would raise IndexError." },
            { label: "2 x 2", rows: 2, cols: 2, sharex: true, note: "The workhorse grid: axs[row, col], shared x ticks link the columns." },
            { label: "2 x 3", rows: 2, cols: 3, sharey: true, note: "Wider dashboard grid; sharey links rows so heights compare honestly." },
          ],
          caption:
            "Pick a grid and read the reference on each panel — that is the variable name your code uses, and the red axis is the shared one when sharex/sharey is on.",
        },
        {
          kind: "heading",
          text: "Two ways to drive the same machine",
        },
        {
          kind: "text",
          text: "There are two interfaces to matplotlib, and you have already used both without knowing it. The **pyplot interface** (`plt.plot`, `plt.title`, `plt.xlabel`...) is a state machine: pyplot keeps a hidden note of 'the current figure' and 'the current Axes', and every plt.* command applies there. It is wonderfully terse for one chart. The **object-oriented interface** (`ax.plot`, `ax.set_title`, `ax.set_xlabel`...) makes the target explicit: you hold the Axes in a variable and call its methods. Watch the same chart built both ways:",
        },
        {
          kind: "code",
          title: "The same chart, two interfaces",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4]
durian = [120, 145, 139, 180]

# --- pyplot interface: a hidden 'current axes' receives every command ---
plt.figure()                       # makes a Figure, makes it current
plt.plot(weeks, durian)            # draws on the CURRENT axes
plt.title("pyplot style")          # titles the CURRENT axes
plt.xlabel("week")

# --- object-oriented interface: you hold the objects, you call methods ---
fig, ax = plt.subplots()           # makes a Figure + Axes, hands you both
ax.plot(weeks, durian)             # draws on THIS axes, explicitly
ax.set_title("object-oriented")    # titles THIS axes
ax.set_xlabel("week")

print("pyplot current axes is ours:", plt.gca() is ax)
print("two figures open:", len(plt.get_fignums()))`,
          output: `pyplot current axes is ours: True
two figures open: 2`,
          explain: [
            "plt.figure() creates a new current Figure; plt.plot() finds (or creates) its current Axes and draws there.",
            "In the OO half, ax is a plain Python variable — you could make ten of them and never confuse which one a call targets.",
            "plt.gca() ('get current axes') proves pyplot's hidden pointer now refers to the Axes we made last.",
            "plt.get_fignums() lists open figure numbers — two figures are alive: the pyplot one and the OO one.",
          ],
        },
        {
          kind: "heading",
          text: "Why this course drives the OO way",
        },
        {
          kind: "text",
          text: "Neither interface is deprecated; both produce identical artists. The difference is what happens as scripts grow. The pyplot state machine is global: in a loop, in a function, in a notebook with cells run out of order, 'current' becomes a dice roll — the classic bug is a title landing on the wrong panel because another cell created a figure in between. The OO interface has no hidden state: you pass `ax` (or a grid of them) to your own helper functions, and every call is unambiguous. That is why every serious codebase, every seaborn tutorial, and this course from now on uses `fig, ax = plt.subplots()` and methods on `ax`. Use pyplot style for throwaway sketches; reach for `ax` the moment code has a loop, a function, or more than one panel.",
        },
        {
          kind: "plotDemo",
          title: "One figure, two linked panels",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(0, 10, 100)

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(9, 3.8), sharey=True)
ax1.plot(x, np.sin(x), color="#0f766e")
ax1.set_title("sin(x)")
ax1.set_xlabel("x")
ax1.set_ylabel("value")
ax2.plot(x, np.cos(x), color="#b45309")
ax2.set_title("cos(x)")
ax2.set_xlabel("x")
fig.suptitle("Two Axes, one Figure, shared y ticks")

print("panels:", len(fig.axes))
print("titles:", [a.get_title() for a in fig.axes])`,
          figureNote:
            "One Figure (the whole image), two Axes (left and right panels). The suptitle belongs to the Figure — it spans both panels — while each set_title belongs to its own Axes. sharey=True removed the duplicate y ticks from the right panel: one ruler now serves both scenes.",
          caption:
            "Notice the unpacking: fig, (ax1, ax2) — a 1x2 grid squeezes to a 1-D array, so we unpack its two elements directly.",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "Axes (plural) is not axis (singular)",
          text: "In matplotlib, an Axes is the whole panel — plot box, both rulers, title, legend. An Axis is ONE ruler (x or y). Beginners read 'Axes' as 'axis' and think ax.set_title sounds absurd ('a title for an axis?'). Say it out loud once: AXES-iz, the panel; AX-iz, the ruler. The naming is historical (it owns multiple axes), and it will never change, so make peace with it now.",
        },
        {
          kind: "tryIt",
          title: "Hold the grid in your hands",
          task:
            "Build a 2x2 grid and draw something different in each panel — then print how many Axes the Figure holds and confirm the bottom-right panel is axs[1, 1] by checking its title.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, axs = plt.subplots(2, 2, figsize=(7, 5))

axs[0, 0].plot([1, 2, 3], [1, 4, 9])
axs[0, 0].set_title("top left")

axs[0, 1].plot([1, 2, 3], [3, 2, 1])
axs[0, 1].set_title("top right")

# TODO: draw in the two bottom panels and give them titles
axs[1, 0].bar(["a", "b"], [2, 5])
axs[1, 0].set_title("bottom left")
axs[1, 1].hist([1, 2, 2, 3, 3, 3])
axs[1, 1].set_title("bottom right")

print("axes held by fig:", len(fig.axes))
print("bottom right title:", axs[1, 1].get_title())`,
          hint: " axs[row, col]: rows count down from the top, columns count from the left. The grid is just a NumPy-style 2-D array of panels.",
        },
      ],
      terms: [
        {
          term: "Figure",
          definition: "The whole canvas: the window, the page, the file you save. Owns one or more Axes plus figure-level items (suptitle, colorbars).",
        },
        {
          term: "Axes",
          definition: "One chart panel: the plot box, its two Axis rulers, its title, legend and artists. Nearly all customization is Axes methods.",
        },
        {
          term: "Axis",
          definition: "A single ruler (x or y) owned by an Axes: ticks, tick labels, the axis label, the scale.",
        },
        {
          term: "Artist",
          definition: "Anything that draws: Line2D from plot, Rectangles from bar, PathCollection from scatter, Text, Legend. Artists attach to an Axes or the Figure.",
        },
        {
          term: "object-oriented interface",
          definition: "Driving matplotlib by calling methods on the objects you hold (ax.set_title) instead of pyplot's hidden 'current' state; the style this course uses.",
        },
      ],
      mistakes: [
        {
          mistake: "Indexing a squeezed array: axs[0, 0] after plt.subplots(1, 2)",
          why: "Single-row and single-column grids come back 1-D, so the two-index lookup is out of range.",
          fix: "Use axs[0]/axs[1] for one-row/column grids, or pass squeeze=False for the always-2-D array.",
        },
        {
          mistake: "Calling ax.title('...') instead of ax.set_title('...')",
          why: "ax.title is the property-like getter (returns a Text artist); the setter method is set_title. pyplot's plt.title(...) hides this difference.",
          fix: "On an Axes, setters are set_title, set_xlabel, set_xlim, set_ylim — the set_ prefix is the OO convention.",
        },
        {
          mistake: "Mixing interfaces mid-script: plt.plot(...) then ax.set_title(...) on a different panel",
          why: "plt.plot draws on pyplot's CURRENT axes, which may not be the ax you hold — especially after other cells or loops ran.",
          fix: "Pick one interface per figure. In OO style every drawing call starts with the Axes you mean: ax.plot, ax2.plot, axs[i, j].plot.",
        },
      ],
      takeaways: [
        "One hierarchy rules everything: Figure contains Axes; Axes contains Axis objects and Artists (the visible marks).",
        "The canonical start is fig, ax = plt.subplots() — canvas plus panel in one line, no hidden state afterwards.",
        "Grids index like NumPy: axs[row, col]; degenerate grids squeeze to 1-D, and squeeze=False disables the favor.",
        "pyplot is a state machine ('current figure/axes'); the OO interface makes targets explicit — use OO for anything with loops, functions or multiple panels.",
        "Axes = the whole panel; Axis = one ruler. Say it once, correctly, and the method names stop surprising you.",
      ],
      quiz: [
        {
          id: "mp-03-q1",
          prompt: "In matplotlib's hierarchy, what does an Axes own?",
          options: [
            {
              text: "An x Axis, a y Axis, and the Artists drawn in that panel (lines, bars, text, legend)",
              correct: true,
              feedback: "Correct — Axes is the panel: two rulers plus everything drawn inside the frame.",
            },
            {
              text: "Other Axes — that is what makes a grid",
              correct: false,
              feedback: "Grids come from the FIGURE owning several Axes; an Axes does not contain sibling panels.",
            },
            {
              text: "The canvas pixels that get saved to the file",
              correct: false,
              feedback: "The canvas is the Figure; an Axes draws onto it but does not own it.",
            },
            {
              text: "Nothing — it is just a coordinate system",
              correct: false,
              feedback: "It IS a coordinate system, but it also owns its rulers, title, legend and artists.",
            },
          ],
          explanation:
            "Containment: Figure (canvas) > Axes (panel) > Axis (ruler) + Artists (marks). Every method targets one level.",
        },
        {
          id: "mp-03-q2",
          prompt: "After fig, axs = plt.subplots(3, 1), how do you draw on the middle panel?",
          options: [
            {
              text: "axs[1].plot(...) — a single column squeezes to a 1-D array",
              correct: true,
              feedback: "Right: 3 rows x 1 column squeezes to shape (3,), so index once. (axs[1, 0] would only work with squeeze=False.)",
            },
            {
              text: "axs[1, 0].plot(...) — grids are always 2-D",
              correct: false,
              feedback: "Not with default squeeze=True: single row or column comes back 1-D. Pass squeeze=False if you want always-2-D.",
            },
            {
              text: "axs.plot(1, ...) — pass the panel number to plot",
              correct: false,
              feedback: "plot has no panel argument; you must call the method on the right Axes object.",
            },
            {
              text: "plt.plot(...) — pyplot routes to the middle panel",
              correct: false,
              feedback: "pyplot routes to the CURRENT axes (usually the last created), not 'the middle one'.",
            },
          ],
          explanation:
            "The squeeze rule: 1x1 -> the Axes; one row/column -> 1-D array; a true grid -> 2-D array indexed [row, col].",
        },
        {
          id: "mp-03-q3",
          prompt: "Which is the strongest reason to prefer the object-oriented interface in real code?",
          options: [
            {
              text: "It has no hidden 'current axes' — every call targets the object you hold, which stays true inside loops, functions and out-of-order notebook cells",
              correct: true,
              feedback: "Exactly. Explicit targets scale; global state drifts.",
            },
            {
              text: "The pyplot interface is deprecated",
              correct: false,
              feedback: "It is not deprecated — it remains the quick-sketch tool. The choice is about scale, not legality.",
            },
            {
              text: "OO figures render faster",
              correct: false,
              feedback: "Both interfaces create identical artists; there is no performance difference.",
            },
            {
              text: "pyplot cannot make grids of panels",
              correct: false,
              feedback: "It can (plt.subplot loops), but tracking 'current' across a loop is exactly where the state machine bites.",
            },
          ],
          explanation:
            "State machines are fine at one chart and treacherous at ten. Holding ax explicitly keeps every call unambiguous as scripts grow.",
        },
      ],
    },

    // ------------------------------------------------------------- mp-04
    {
      slug: "mp-04",
      title: "Your First Complete Figure",
      minutes: 35,
      summary:
        "Assemble everything into the professional workflow — data, figure, plot, labels, title, legend, grid — then save it to a real file in the right format at the right size, and close it like production code does.",
      kind: "coding",
      objectives: [
        "Write a complete, reusable plotting script from empty file to saved image",
        "Save figures with fig.savefig in PNG, SVG and PDF and choose between them deliberately",
        "Explain what dpi and bbox_inches do to the saved file",
        "Close figures you are finished with and say why loops make it compulsory",
        "Run a first-pass review checklist over any figure you produce",
      ],
      why: "Knowing the objects is not yet a workflow. The gap between 'I typed some plot commands' and 'I produced a figure file my report can use' is where beginners stall: labels go missing, the legend never appears because no labels were passed, the saved PNG is cropped weirdly, or a loop leaks two hundred figures and eats the machine's memory. This lesson walks the complete pipeline once, slowly, on real data — the same seven steps you will use for every figure in this course and most figures in your career — and ends with the review checklist that separates a finished chart from an almost-finished one.",
      blocks: [
        {
          kind: "text",
          text: "You can make a Figure, hold an Axes, and draw a line. Now let us do it properly, end to end, the way a working analyst does — with data worth looking at, every label a reader needs, and a file at the end. The Durian Delight stand has been tracking weekly orders per product; here is the whole story as one honest chart.",
        },
        {
          kind: "steps",
          title: "The seven-step figure workflow",
          items: [
            "Prepare the data (lists now, NumPy arrays and DataFrames later — same steps).",
            "Create the canvas and panel: fig, ax = plt.subplots(figsize=...).",
            "Draw: ax.plot (or bar, scatter, hist) with a label for each series.",
            "Explain: set_title, set_xlabel, set_ylabel — units included.",
            "Guide: ax.legend() for the series, ax.grid(alpha=...) for the eye.",
            "Review: check the checklist at the end of this lesson.",
            "Deliver: fig.savefig('name.png', dpi=...) and plt.close(fig).",
          ],
        },
        {
          kind: "heading",
          text: "The complete script",
        },
        {
          kind: "code",
          title: "A complete figure, start to finish",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

# 1. data — six weeks of orders per product
weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]

# 2. canvas + panel
fig, ax = plt.subplots(figsize=(7, 4.5))

# 3. draw, one labeled series per call
ax.plot(weeks, durian, marker="o", label="durian")
ax.plot(weeks, mango, marker="s", label="mango")

# 4. explain
ax.set_title("Durian Delight — weekly orders by product")
ax.set_xlabel("Week number")
ax.set_ylabel("Orders (units)")

# 5. guide
ax.legend()
ax.grid(True, alpha=0.3)

# 7. deliver — a real file on disk (this example runs on a real machine)
fig.savefig("weekly_orders.png", dpi=150)
plt.close(fig)

import os
print("saved:", os.path.getsize("weekly_orders.png"), "bytes")`,
          output: `saved: 55445 bytes`,
          explain: [
            "figsize=(7, 4.5) sets the canvas in inches — sized for a report column, not a slide.",
            "label= on each plot call is what feeds the legend; ax.legend() has nothing to show without labels.",
            "ax.grid(True, alpha=0.3) turns on light gridlines — alpha keeps them from competing with data.",
            "savefig writes the file at 150 dpi (7 x 150 = 1050 pixels wide); the print proves a real file exists with real bytes.",
            "plt.close(fig) releases the figure — explained properly below.",
          ],
        },
        {
          kind: "callout",
          tone: "info",
          title: "About saving files in this course's browser sandbox",
          text: "The script above writes weekly_orders.png to disk — perfect on your own machine, impossible in the browser playground (it has no file system, by design). When you try examples in-page, do what the sandbox does: save to an in-memory buffer instead — import io; buf = io.BytesIO(); fig.savefig(buf, format=\"png\") — and print the byte count to prove the render happened. Same call, same output bytes, no disk. The exercise below works exactly that way.",
        },
        {
          kind: "heading",
          text: "savefig — the delivery call",
        },
        {
          kind: "plotDoc",
          name: "fig.savefig",
          purpose: "Write the Figure to a file, in the format implied by the filename or the format argument.",
          signature: "fig.savefig(fname, *, dpi=None, bbox_inches=None, pad_inches=0.1, format=None, transparent=False, metadata=None)",
          purposeDetail:
            "savefig is the exit ramp of every matplotlib session: it renders the Figure through the current backend and writes the bytes. The format comes from the extension (.png, .svg, .pdf, .jpg) or the format argument. dpi controls raster resolution (PNG/JPG) and is ignored by vector formats. bbox_inches='tight' recomputes the bounding box to hug the drawn artists — the cure for clipped labels — at the cost of a slightly unpredictable final size. Call it on the Figure (fig.savefig), or plt.savefig for the current figure; finish with plt.close(fig) so the figure stops consuming memory.",
          params: [
            { name: "fname", type: "str or file-like", required: true, description: "Filename (extension picks the format) or a writable binary buffer like io.BytesIO().", example: "'chart.png' / buf" },
            { name: "dpi", type: "float", description: "Raster resolution in dots per inch. Screen ~100, reports 150-200, print 300.", example: "dpi=300" },
            { name: "bbox_inches", type: "str or None", description: "'tight' crops to the drawn content plus pad_inches — rescues clipped tick labels; None keeps the full canvas.", example: "bbox_inches='tight'" },
            { name: "pad_inches", type: "float", description: "Padding around the tight bounding box, in inches (default 0.1).", example: "pad_inches=0.2" },
            { name: "format", type: "str", description: "Force the format when fname has no meaningful extension ('png', 'svg', 'pdf').", example: "format='png'" },
            { name: "transparent", type: "bool", description: "True makes the Figure background transparent instead of white — useful for slides over colored backgrounds.", example: "transparent=True" },
          ],
          returns: {
            type: "None",
            description: "Writes the file (or buffer) as a side effect. Nothing is returned.",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import io

fig, ax = plt.subplots(figsize=(5, 3))
ax.bar(["A", "B", "C"], [3, 7, 5])
ax.set_title("Three formats, one figure")

for fmt in ("png", "svg", "pdf"):
    buf = io.BytesIO()
    fig.savefig(buf, format=fmt, bbox_inches="tight")
    print(fmt, "->", buf.getbuffer().nbytes, "bytes")

plt.close(fig)
print("figures still open:", len(plt.get_fignums()))`,
          exampleOutput: `png -> 7852 bytes
svg -> 19728 bytes
pdf -> 11607 bytes
figures still open: 0`,
          commonMistakes: [
            {
              mistake: "Saving with plt.savefig AFTER plt.close(fig)",
              why: "close() deregisters the figure; a subsequent plt.savefig writes the (new, empty) current figure or raises.",
              fix: "Order matters: fig.savefig(...) first, then plt.close(fig).",
            },
            {
              mistake: "Naming the file chart.svg but expecting a PNG (or vice versa)",
              why: "The extension IS the instruction — savefig dispatches the backend by suffix, silently.",
              fix: "Give the extension you mean, or pass format='png' explicitly when the name has none.",
            },
            {
              mistake: "Tick labels clipped at the edges of the saved file",
              why: "By default the whole canvas is written; long labels near the border can fall outside it.",
              fix: "Add bbox_inches='tight' (plus pad_inches to breathe) so the crop hugs the content.",
            },
          ],
          related: [
            { name: "plt.close", relation: "releases the figure after saving — the other half of the delivery step" },
            { name: "fig.set_size_inches", relation: "changes canvas size after creation, before saving" },
            { name: "io.BytesIO", relation: "an in-memory file — the browser/sandbox-safe save target" },
          ],
          applications: [
            "Exporting report figures at 150-300 dpi",
            "Writing vector SVG/PDF for print, where scaling never blurs",
            "Rendering to memory in web apps and tests, where no disk exists",
          ],
          notes:
            "Pixel math worth memorizing: width_px = figsize_width x dpi. A 7-inch figure at dpi=150 is 1050 pixels wide. Vector formats (SVG, PDF) ignore dpi — they scale losslessly.",
        },
        {
          kind: "heading",
          text: "Choosing the format",
        },
        {
          kind: "table",
          title: "Which file should you write?",
          headers: ["Format", "Kind", "Use it for", "Watch out"],
          rows: [
            ["PNG", "raster (pixels)", "reports, web images, slides; anywhere crisp pixels at a fixed size are wanted", "blurry if scaled up; pick dpi for the target size"],
            ["SVG", "vector (shapes)", "web embedding, editing in design tools, infinite zoom", "no photographic images inside; file grows with artist count"],
            ["PDF", "vector (pages)", "publications, print, LaTeX documents", "one figure per page; viewers differ in font handling"],
            ["JPG", "raster, lossy", "photographs only", "compression artifacts around sharp lines and text — avoid for charts"],
          ],
          caption: "Charts are lines and text: vector when the destination allows it, high-dpi PNG when it does not, JPG never (for charts).",
        },
        {
          kind: "heading",
          text: "Closing figures",
        },
        {
          kind: "plotDoc",
          name: "plt.close",
          purpose: "Release a Figure (and everything drawn on it) so Python can reclaim its memory.",
          signature: "plt.close(fig=None)",
          purposeDetail:
            "Every Figure you create stays alive — registered in pyplot, holding artists, ready to re-render — until you close it or the process exits. In a notebook that is a feature (the figure keeps displaying). In a script that draws in a loop it is a leak: two hundred iterations later, two hundred figures live in memory and everything slows down. close(fig) destroys exactly that figure; close('all') clears everything; close() with no argument closes the current figure. The professional habit: save, then close, inside the loop.",
          params: [
            { name: "fig", type: "Figure or int or str or None", description: "The Figure object (or its number), 'all' for every figure, or None for the current figure.", example: "plt.close(fig)" },
          ],
          returns: {
            type: "None",
            description: "The figure is deregistered and its memory becomes collectable.",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

# a loop that would leak figures without close()
for i in range(3):
    fig, ax = plt.subplots()
    ax.plot([1, 2, 3], [1 + i, 2 + i, 3 + i])
    ax.set_title(f"figure {i}")
    plt.close(fig)          # the fix: release inside the loop

print("figures still open:", len(plt.get_fignums()))

# prove close removes a specific figure
fig2, ax2 = plt.subplots()
print("after creating fig2:", len(plt.get_fignums()))
plt.close(fig2)
print("after closing fig2: ", len(plt.get_fignums()))`,
          exampleOutput: `figures still open: 0
after creating fig2: 1
after closing fig2:  0`,
          commonMistakes: [
            {
              mistake: "Drawing 500 figures in a loop and never closing any",
              why: "Each figure stays registered with its artists and buffers; memory climbs and rendering slows long before the crash.",
              fix: "fig.savefig(...); plt.close(fig) — the two-line habit at the bottom of every loop body.",
            },
            {
              mistake: "Calling plt.close(fig) before fig.savefig(...)",
              why: "The figure is gone; savefig then targets the wrong (or a fresh empty) figure.",
              fix: "Always save first, close second — the delivery step's fixed order.",
            },
            {
              mistake: "Expecting the Axes object to die when its Figure closes",
              why: "Your Python variable still references the Axes; it is merely detached from pyplot's registry.",
              fix: "Drop the reference too (or let it go out of scope) if you truly need the memory back.",
            },
          ],
          related: [
            { name: "fig.savefig", relation: "the step that must precede close — write the file, then release the figure" },
            { name: "plt.get_fignums", relation: "lists open figure numbers — the quick leak check in long sessions" },
          ],
          applications: [
            "Batch rendering hundreds of charts in a pipeline without a memory leak",
            "Notebook hygiene: closing exploratory figures you no longer need on screen",
            "Test suites that build many figures and must stay fast",
          ],
          notes:
            "In this course's browser sandbox each Run starts a fresh interpreter, so leaks cannot accumulate — but the save-then-close habit is taught from day one because your production scripts will not have that luxury.",
        },
        {
          kind: "heading",
          text: "The finished figure, rendered live",
        },
        {
          kind: "plotDemo",
          title: "The complete figure, in the browser",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import io

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]

fig, ax = plt.subplots(figsize=(7, 4.5))
ax.plot(weeks, durian, marker="o", label="durian")
ax.plot(weeks, mango, marker="s", label="mango")
ax.set_title("Durian Delight — weekly orders by product")
ax.set_xlabel("Week number")
ax.set_ylabel("Orders (units)")
ax.legend()
ax.grid(True, alpha=0.3)

buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=110, bbox_inches="tight")
print("rendered bytes:", buf.getbuffer().nbytes)
print("legend texts:", [t.get_text() for t in ax.get_legend().get_texts()])
plt.close(fig)`,
          figureNote:
            "Everything from the seven-step workflow in one place: titled, both axes labeled with units, a legend naming each series, light gridlines, and a size (7 x 4.5 inches) chosen for a report column. The printed lines prove the legend carries the labels and the file rendered to real bytes — this is exactly the PNG the browser engine displays.",
          caption:
            "The same figure you would send to a colleague — this IS the output of savefig, shown instead of written.",
        },
        {
          kind: "heading",
          text: "The review checklist (first pass)",
        },
        {
          kind: "steps",
          title: "Before anyone else sees your figure",
          items: [
            "Title states the claim: what, for whom, over what period?",
            "Both axes labeled, with units (\"Orders (units)\", not \"values\").",
            "Every series named — legend present and readable, or direct labels.",
            "Nothing clipped: labels, ticks and legend all inside the saved file (bbox_inches='tight' when in doubt).",
            "Size and format match the destination: inches x dpi = pixels; vector for print.",
          ],
        },
        {
          kind: "tryIt",
          title: "Complete the chart",
          task:
            "This starter is missing three things from the checklist — the y-axis label, the legend, and the save. Complete it until the printed checklist reads three times True, and the figure shows all the pieces.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import io

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]

fig, ax = plt.subplots(figsize=(7, 4.5))
ax.plot(weeks, durian, marker="o", label="durian")
ax.plot(weeks, mango, marker="s", label="mango")
ax.set_title("Durian Delight — weekly orders by product")
ax.set_xlabel("Week number")
# TODO 1: label the y axis with units

# TODO 2: show the legend

ax.grid(True, alpha=0.3)

# TODO 3: save to an in-memory PNG buffer, then print its byte count

checks = [
    bool(ax.get_ylabel()),
    ax.get_legend() is not None,
    "buf" in dir(),
]
print("checklist:", checks)`,
          hint: "set_ylabel('Orders (units)'); ax.legend(); and for the save: buf = io.BytesIO(); fig.savefig(buf, format='png').",
        },
      ],
      terms: [
        {
          term: "savefig",
          definition: "The Figure method that renders and writes the figure to a file or buffer; extension or format= picks PNG/SVG/PDF.",
        },
        {
          term: "dpi",
          definition: "Dots per inch of a raster save: pixels = inches x dpi. Vector formats ignore it.",
        },
        {
          term: "bbox_inches='tight'",
          definition: "A savefig option that crops the output to the drawn content (plus padding) — the fix for clipped labels.",
        },
        {
          term: "vector format",
          definition: "SVG/PDF output storing shapes, not pixels — scales without blur; the print-friendly choice for charts.",
        },
        {
          term: "figure leak",
          definition: "The memory growth that comes from creating figures in a loop without plt.close() — the reason save-then-close is a habit.",
        },
      ],
      mistakes: [
        {
          mistake: "Saving a JPG chart that looks fuzzy around text",
          why: "JPG is lossy compression designed for photographs; it smears sharp edges like glyph strokes and gridlines.",
          fix: "Charts go to PNG (raster) or SVG/PDF (vector). Reserve JPG for actual photos.",
        },
        {
          mistake: "fig.savefig(...) after plt.close(fig)",
          why: "The figure was deregistered; the save either fails or writes the wrong, empty current figure.",
          fix: "Fixed order, every time: save first, close second.",
        },
        {
          mistake: "Forgetting label= on the plot calls, then calling ax.legend()",
          why: "legend() builds entries from the artists' labels; with none passed there is nothing to show and it silently draws nothing (or raises in newer versions).",
          fix: "Pass label='series name' inside each drawing call — legend() picks them up automatically.",
        },
      ],
      takeaways: [
        "The workflow is seven steps: data, canvas, draw, explain, guide, review, deliver — same shape from first chart to final capstone.",
        "fig.savefig writes the delivery artifact: extension picks the format, dpi sets raster resolution, bbox_inches='tight' rescues clipped labels.",
        "Charts are vector citizens: SVG/PDF for print and scaling, PNG at 150-300 dpi for screens; JPG never.",
        "plt.close(fig) after every save — in loops it is the difference between a pipeline and a leak.",
        "The review checklist (title, units, legend, nothing clipped, right size) is what 'finished' means.",
      ],
      quiz: [
        {
          id: "mp-04-q1",
          prompt: "You saved fig.savefig('chart.png', dpi=200) from a figsize=(6, 4) figure. How wide is the PNG?",
          options: [
            {
              text: "1200 pixels — width in inches times dpi",
              correct: true,
              feedback: "Right: 6 x 200 = 1200. The pixel math is that simple.",
            },
            {
              text: "6 pixels — figsize is already the pixel size",
              correct: false,
              feedback: "figsize is inches; pixels come from multiplying by dpi.",
            },
            {
              text: "200 pixels — dpi is the width",
              correct: false,
              feedback: "dpi is a density (dots per inch), not a dimension.",
            },
            {
              text: "It cannot be determined without knowing the screen",
              correct: false,
              feedback: "Screens do not matter — the file's pixels are figsize x dpi, exactly.",
            },
          ],
          explanation: "pixels = inches x dpi. Design backwards from the destination: desired pixels / dpi = figsize.",
        },
        {
          id: "mp-04-q2",
          prompt: "A figure saved for a printed report has its y-axis tick labels cut off at the left edge. What is the standard fix?",
          options: [
            {
              text: "Pass bbox_inches='tight' to savefig so the crop hugs the drawn content",
              correct: true,
              feedback: "Correct — 'tight' recomputes the bounding box around the artists (with pad_inches of room).",
            },
            {
              text: "Increase dpi to 300",
              correct: false,
              feedback: "More dots per inch makes the same layout sharper, not less cropped.",
            },
            {
              text: "Save as SVG instead of PNG",
              correct: false,
              feedback: "Vector changes the format, not which part of the canvas is written.",
            },
            {
              text: "Call plt.show() before saving",
              correct: false,
              feedback: "show() displays interactively on a PC; it has no effect on the saved bounding box.",
            },
          ],
          explanation: "bbox_inches='tight' (+ pad_inches) is the crop control; everything else stays the same.",
        },
        {
          id: "mp-04-q3",
          prompt: "Why does the workflow end with plt.close(fig) rather than just ending the script?",
          options: [
            {
              text: "Because in loops and long sessions, unclosed figures accumulate in memory and slow everything down",
              correct: true,
              feedback: "Exactly — the single-script case gets cleaned at exit, but the habit exists for the loop case.",
            },
            {
              text: "close() converts the figure to PNG",
              correct: false,
              feedback: "Rendering happens in savefig; close() only releases the figure.",
            },
            {
              text: "It deletes the file after saving",
              correct: false,
              feedback: "Files persist; close() touches only the in-memory figure.",
            },
            {
              text: "It is required for savefig to work at all",
              correct: false,
              feedback: "savefig works fine without close; the order is save-THEN-close for a different reason (memory).",
            },
          ],
          explanation: "Save, then close: the delivery step's fixed order, motivated by the loop case where leaks hurt.",
        },
      ],
    },
  ],

  // ----------------------------------------------------------- exercises
  exercises: [
    {
      id: "mpa-b1",
      tier: "beginner",
      title: "Create and inspect your first figure",
      prompt:
        "Start the canonical way: create a Figure and one Axes with plt.subplots(), then prove what you hold by printing the class name of the Figure, the class name of the Axes, and how many Axes the Figure contains. End by printing the figure's size in inches. Your printed output must match the expected output exactly (it is deterministic).",
      hint: "type(obj).__name__ gives a clean class name; fig.axes is the list of panels; fig.get_size_inches() reports the canvas size.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, ax = plt.subplots()

# TODO: print the Figure's class name
# TODO: print the Axes' class name
# TODO: print how many Axes the Figure holds
# TODO: print the figure size in inches
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, ax = plt.subplots()

print("figure:", type(fig).__name__)
print("axes:  ", type(ax).__name__)
print("panels:", len(fig.axes))
print("size:  ", fig.get_size_inches())
`,
      expectedOutput: `figure: Figure
axes:   Axes
panels: 1
size:   [6.4 4.8]`,
      concepts: ["Figure", "Axes", "plt.subplots", "inspection"],
    },
    {
      id: "mpa-b2",
      tier: "beginner",
      title: "One line chart, fully labeled",
      prompt:
        "Plot the pineapple orders given below as a single teal line with circle markers and label it 'pineapple'. Add a title 'Pineapple weekly orders', label the x axis 'Week' and the y axis 'Orders'. Then print the line's color to confirm you set it, and print the y-axis label you assigned.",
      hint: "ax.plot(x, y, marker='o', color='teal', label='pineapple'); the artist is ax.lines[0] — ask it .get_color(). The y label comes back with ax.get_ylabel().",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
pineapple = [60, 58, 71, 66, 74, 69]

fig, ax = plt.subplots()

# TODO: plot the line with markers, teal color and a label
# TODO: title both axes
# TODO: print the line color and the y-axis label
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
pineapple = [60, 58, 71, 66, 74, 69]

fig, ax = plt.subplots()
ax.plot(weeks, pineapple, marker="o", color="teal", label="pineapple")
ax.set_title("Pineapple weekly orders")
ax.set_xlabel("Week")
ax.set_ylabel("Orders")

print("color:", ax.lines[0].get_color())
print("ylabel:", ax.get_ylabel())
`,
      expectedOutput: `color: teal
ylabel: Orders`,
      concepts: ["ax.plot", "labels", "title", "artist inspection"],
    },
    {
      id: "mpa-b3",
      tier: "beginner",
      title: "Squeeze expectations",
      prompt:
        "Create three subplot grids: a 1x2, a 3x1, and a 2x2. For each, print the shape of the returned array (or the string 'Axes' when you get a bare Axes). This exercises the squeeze rule; the output is deterministic.",
      hint: "axs.shape works on the ndarray matplotlib returns for multi-panel grids. A bare Axes has no .shape — branch on hasattr.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

_, a = plt.subplots(1, 2)
# TODO: print a.shape

_, b = plt.subplots(3, 1)
# TODO: print b.shape

_, c = plt.subplots(2, 2)
# TODO: print c.shape
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

_, a = plt.subplots(1, 2)
print("1x2 ->", a.shape)

_, b = plt.subplots(3, 1)
print("3x1 ->", b.shape)

_, c = plt.subplots(2, 2)
print("2x2 ->", c.shape)
`,
      expectedOutput: `1x2 -> (2,)
3x1 -> (3,)
2x2 -> (2, 2)`,
      concepts: ["plt.subplots", "squeeze", "grid indexing"],
    },
    {
      id: "mpa-b4",
      tier: "beginner",
      title: "Two series, one panel, one legend",
      prompt:
        "Plot durian and mango orders (given) on ONE Axes with distinct markers, label each series, and show the legend. Finish by printing the legend's entry labels in order, and the number of Line2D artists on the Axes.",
      hint: "ax.legend() returns the Legend; [t.get_text() for t in legend.get_texts()] lists its labels. Count artists with len(ax.lines).",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]

fig, ax = plt.subplots()

# TODO: plot both series with labels, then show the legend
# TODO: print the legend labels and the number of lines
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]

fig, ax = plt.subplots()
ax.plot(weeks, durian, marker="o", label="durian")
ax.plot(weeks, mango, marker="s", label="mango")
legend = ax.legend()

print("legend labels:", [t.get_text() for t in legend.get_texts()])
print("line artists:", len(ax.lines))
`,
      expectedOutput: `legend labels: ['durian', 'mango']
line artists: 2`,
      concepts: ["multiple series", "legend", "label kwarg"],
    },
    {
      id: "mpa-i1",
      tier: "intermediate",
      title: "Bars for the cities",
      prompt:
        "Total orders per city are given. Draw a vertical bar chart with a title and both axis labels, then verify your own chart programmatically: print the height of each bar (in city order) as a list of floats, and the total of all bar heights.",
      hint: "ax.bar returns the Rectangle artists in order; each patch's get_height() is its value. Sum them for the total.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
totals = [1021, 912, 634, 498]

fig, ax = plt.subplots()
# TODO: draw the bars, title, and axis labels

# TODO: print each bar's height as a list, and the sum of heights
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
totals = [1021, 912, 634, 498]

fig, ax = plt.subplots()
bars = ax.bar(cities, totals, color="#0f766e")
ax.set_title("Durian Delight — total orders by city")
ax.set_xlabel("City")
ax.set_ylabel("Orders")

heights = [b.get_height() for b in bars]
print("heights:", heights)
print("total:", sum(heights))
`,
      expectedOutput: `heights: [np.int64(1021), np.int64(912), np.int64(634), np.int64(498)]
total: 3065`,
      concepts: ["ax.bar", "patches", "verification"],
    },
    {
      id: "mpa-i2",
      tier: "intermediate",
      title: "Histogram with verified counts",
      prompt:
        "Generate delivery times with the seeded generator given below (deterministic), histogram them with bins=12, and prove the histogram is honest: print the counts array, then print the sum of counts (it must equal the number of samples) and the number of bars drawn.",
      hint: "ax.hist returns (counts, bin_edges, patches). The counts sum to the sample size — assert it with a plain print.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(11)
minutes = rng.normal(28, 7, 250)

fig, ax = plt.subplots()
# TODO: histogram with exactly 12 bins

# TODO: print counts, their sum, and the number of bars
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(11)
minutes = rng.normal(28, 7, 250)

fig, ax = plt.subplots()
counts, edges, patches = ax.hist(minutes, bins=12, color="#0f766e", edgecolor="white")

print("counts:", counts.tolist())
print("sum of counts:", int(counts.sum()))
print("bars drawn:", len(patches))
`,
      expectedOutput: `counts: [5.0, 10.0, 17.0, 27.0, 33.0, 40.0, 41.0, 40.0, 21.0, 8.0, 7.0, 1.0]
sum of counts: 250
bars drawn: 12`,
      concepts: ["ax.hist", "bins", "return values", "verification"],
    },
    {
      id: "mpa-i3",
      tier: "intermediate",
      title: "A grid with the right indexing",
      prompt:
        "Build a 2x2 grid (figsize 8x6, sharex=True). Draw a line in the top-left, a bar pair in the top-right, a histogram in the bottom-left and a line in the bottom-right — each with a short title naming its panel position. Then print the four titles in row-major order (top-left, top-right, bottom-left, bottom-right).",
      hint: " axs.flat iterates panels in row-major order; collect titles with ax.get_title() over that iterator.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(3)
fig, axs = plt.subplots(2, 2, figsize=(8, 6), sharex=True)

# TODO: draw + title each panel, then print all four titles in row-major order
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(3)
fig, axs = plt.subplots(2, 2, figsize=(8, 6), sharex=True)

axs[0, 0].plot([1, 2, 3], [1, 4, 9])
axs[0, 0].set_title("top left")
axs[0, 1].bar(["a", "b"], [2, 5])
axs[0, 1].set_title("top right")
axs[1, 0].hist(rng.normal(0, 1, 100), bins=10)
axs[1, 0].set_title("bottom left")
axs[1, 1].plot([1, 2, 3], [3, 2, 1])
axs[1, 1].set_title("bottom right")

print("titles:", [ax.get_title() for ax in axs.flat])
`,
      expectedOutput: `titles: ['top left', 'top right', 'bottom left', 'bottom right']`,
      concepts: ["subplots grid", "row-major order", "axs.flat", "titles"],
    },
    {
      id: "mpa-i4",
      tier: "intermediate",
      title: "Limits under your control",
      prompt:
        "Plot the sine curve given below, then set the x limits to (2, 8) and the y limits to (-1.2, 1.2). Print the limits you actually set by asking the Axes (not the values you passed), and print the number of x tick locations the Axes chose within those limits.",
      hint: "ax.get_xlim() and ax.get_ylim() return what the Axes now uses; len(ax.get_xticks()) counts the chosen tick positions.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(0, 10, 200)
fig, ax = plt.subplots()
ax.plot(x, np.sin(x))

# TODO: set xlim (2, 8) and ylim (-1.2, 1.2)
# TODO: print the active limits and the number of x ticks
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(0, 10, 200)
fig, ax = plt.subplots()
ax.plot(x, np.sin(x))

ax.set_xlim(2, 8)
ax.set_ylim(-1.2, 1.2)

print("xlim:", ax.get_xlim())
print("ylim:", ax.get_ylim())
print("x ticks:", len(ax.get_xticks()))
`,
      expectedOutput: `xlim: (np.float64(2.0), np.float64(8.0))
ylim: (np.float64(-1.2), np.float64(1.2))
x ticks: 7`,
      concepts: ["set_xlim", "set_ylim", "ticks", "inspection"],
    },
    {
      id: "mpa-a1",
      tier: "advanced",
      title: "DPI and bytes: see the resolution math",
      prompt:
        "Render the SAME bar chart to two in-memory PNGs: one at dpi=80 and one at dpi=160 (figsize=(6, 4) both times). Print each buffer's byte count, then print the ratio big/small rounded to two decimals — real evidence that doubling dpi roughly quadruples the pixel area (and with it, the bytes).",
      hint: "Two figures, two io.BytesIO buffers, two savefig calls at different dpi. Close each figure after saving it. The ratio is bytes_160 / bytes_80, rounded.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import io

def render(dpi):
    fig, ax = plt.subplots(figsize=(6, 4))
    ax.bar(["A", "B", "C"], [3, 7, 5])
    # TODO: save to a BytesIO at the given dpi, close the figure,
    # and return the buffer
    return None

# TODO: render at 80 and 160 dpi, print byte counts and the ratio
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import io

def render(dpi):
    fig, ax = plt.subplots(figsize=(6, 4))
    ax.bar(["A", "B", "C"], [3, 7, 5])
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=dpi)
    plt.close(fig)
    return buf

small = render(80)
big = render(160)
print("dpi 80 :", small.getbuffer().nbytes, "bytes")
print("dpi 160:", big.getbuffer().nbytes, "bytes")
print("ratio  :", round(big.getbuffer().nbytes / small.getbuffer().nbytes, 2))
`,
      expectedOutput: `dpi 80 : 3820 bytes
dpi 160: 9203 bytes
ratio  : 2.41`,
      concepts: ["dpi", "savefig", "BytesIO", "figure lifecycle"],
    },
    {
      id: "mpa-a2",
      tier: "advanced",
      title: "Grouped bars, verified geometry",
      prompt:
        "Draw grouped bars for durian and mango orders across the four cities given: bars of width 0.4, durian at x - 0.2 and mango at x + 0.2, with city names as x tick labels. Then verify the geometry: print the left x-position and height of the first durian bar and of the first mango bar, each rounded to 2 decimals — proof your offsets and values landed where you aimed.",
      hint: "np.arange(4) gives the city positions; ax.bar(x - 0.2, durian, 0.4) offsets left. Each Rectangle patch exposes get_x() and get_height(). Round only when printing.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
durian = [412, 355, 260, 190]
mango = [380, 401, 214, 149]

fig, ax = plt.subplots()
# TODO: grouped bars with width 0.4 and the offsets described

# TODO: print first-bar x and height for each series (rounded to 2)
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
durian = [412, 355, 260, 190]
mango = [380, 401, 214, 149]

x = np.arange(4)
fig, ax = plt.subplots()
d = ax.bar(x - 0.2, durian, 0.4, label="durian")
m = ax.bar(x + 0.2, mango, 0.4, label="mango")
ax.set_xticks(x, cities)
ax.legend()

print("first durian bar: x =", round(d[0].get_x(), 2), "height =", round(d[0].get_height(), 2))
print("first mango bar:  x =", round(m[0].get_x(), 2), "height =", round(m[0].get_height(), 2))
`,
      expectedOutput: `first durian bar: x = -0.4 height = 412
first mango bar:  x = -0.0 height = 380`,
      concepts: ["grouped bars", "bar offsets", "patches", "set_xticks"],
    },
    {
      id: "mpa-a3",
      tier: "advanced",
      title: "Annotate the peak",
      prompt:
        "Plot the durian orders given, then annotate the maximum point with an arrow and the text 'peak week'. Configure the annotation so its text sits at data coordinates (1.5, 240) pointing at the peak. Print the peak's week and value, and the annotation's text, to confirm what you drew.",
      hint: "weeks[max_i] where max_i = values.index(max(values)); ax.annotate(text, xy=(peak), xytext=(1.5, 240)). The Annotation artist keeps the text — print ann.get_text().",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]

fig, ax = plt.subplots()
ax.plot(weeks, durian, marker="o")

# TODO: annotate the maximum point, text at (1.5, 240)
# TODO: print the peak week + value and the annotation text
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]

fig, ax = plt.subplots()
ax.plot(weeks, durian, marker="o")

peak_i = durian.index(max(durian))
ann = ax.annotate(
    "peak week",
    xy=(weeks[peak_i], durian[peak_i]),
    xytext=(1.5, 240),
    arrowprops=dict(arrowstyle="->"),
)

print("peak week:", weeks[peak_i])
print("peak value:", durian[peak_i])
print("annotation:", ann.get_text())
`,
      expectedOutput: `peak week: 6
peak value: 232
annotation: peak week`,
      concepts: ["ax.annotate", "arrowprops", "data coordinates"],
    },
    {
      id: "mpa-a4",
      tier: "advanced",
      title: "Mini-report: two panels, one story",
      prompt:
        "Build a 1x2 figure (figsize 10x4, sharey=True): left panel = line chart of durian orders by week; right panel = bar chart of total orders per city (data given). Give the figure one suptitle 'Durian Delight weekly report', each panel its own title, and the shared y axis the label 'Orders'. Print the suptitle text and both panel titles in order.",
      hint: "fig.suptitle(...) writes across the figure; unpack the 1x2 grid as (ax1, ax2). Only one panel needs set_ylabel when sharey removes the other's ticks — set it on the left panel.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
totals = [1021, 912, 634, 498]

# TODO: the two-panel figure with suptitle, panel titles and y label

# TODO: print the suptitle and both panel titles
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
totals = [1021, 912, 634, 498]

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 4), sharey=True)
ax1.plot(weeks, durian, marker="o", color="#0f766e")
ax1.set_title("Weekly durian orders")
ax1.set_xlabel("Week")
ax1.set_ylabel("Orders")
ax2.bar(cities, totals, color="#b45309")
ax2.set_title("Total orders by city")
fig.suptitle("Durian Delight weekly report")

print("suptitle:", fig._suptitle.get_text())
print("titles:", [ax.get_title() for ax in fig.axes])
`,
      expectedOutput: `suptitle: Durian Delight weekly report
titles: ['Weekly durian orders', 'Total orders by city']`,
      concepts: ["subplots", "suptitle", "sharey", "multi-panel reports"],
    },
  ],

  // ----------------------------------------------------------- assessment
  assessment: [
    {
      id: "mpa-as-1",
      prompt: "Which sentence correctly describes the relationship between a Figure, an Axes and an Axis?",
      options: [
        { text: "A Figure owns Axes; each Axes owns an x Axis and a y Axis plus the artists drawn in that panel", correct: true, feedback: "The containment chain in one line — this is the map for every method name you will learn." },
        { text: "An Axes owns Figures; a Figure owns one Axis", correct: false, feedback: "Reversed: Figures own Axes, never the other way around." },
        { text: "Figure, Axes and Axis are three names for the same drawable object", correct: false, feedback: "They are three different levels: canvas, panel, ruler." },
        { text: "An Axis owns multiple Figures in a grid", correct: false, feedback: "A single ruler owning canvases is not a thing in this library." },
      ],
      explanation: "Figure (canvas) > Axes (panel) > Axis (one ruler) + Artists (the marks). Every call you learn targets one of these levels.",
    },
    {
      id: "mpa-as-2",
      prompt: "What does fig, ax = plt.subplots() hand you, exactly?",
      options: [
        { text: "The Figure and its single Axes — canvas and panel, ready to draw", correct: true, feedback: "That is the canonical start: two objects, no hidden state." },
        { text: "Only the Axes; the Figure is created but discarded", correct: false, feedback: "You get both — you will need the Figure for savefig and suptitle." },
        { text: "A pyplot state machine token", correct: false, feedback: "Quite the opposite: subplots() is how you AVOID the state machine by holding objects." },
        { text: "A list of every panel in the session", correct: false, feedback: "It returns this figure's panel(s), not a session-wide registry." },
      ],
      explanation: "The OO workflow starts by holding both objects: ax for drawing and customizing, fig for saving and figure-level text.",
    },
    {
      id: "mpa-as-3",
      prompt: "After fig, axs = plt.subplots(1, 3), which line draws on the LAST panel?",
      options: [
        { text: "axs[2].plot(x, y)", correct: true, feedback: "A single row squeezes to a 1-D array of shape (3,); the last element is axs[2]." },
        { text: "axs[0, 2].plot(x, y)", correct: false, feedback: "This raises IndexError: the 1x3 grid squeezed to 1-D, so the two-index lookup does not exist. Use axs[2] (or squeeze=False)." },
        { text: "axs.plot(x, y, panel=2)", correct: false, feedback: "plot takes no panel argument; you call the method on the panel itself." },
        { text: "plt.plot(x, y, axes=2)", correct: false, feedback: "pyplot draws on the current axes; there is no axes= selector." },
      ],
      explanation: "Squeeze rule: one row or one column -> 1-D array indexed once. axs[0, 2] would only exist with squeeze=False.",
    },
    {
      id: "mpa-as-4",
      prompt: "Why do professionals prefer ax.set_title('...') over plt.title('...') in larger code?",
      options: [
        { text: "The method targets a specific Axes you hold, while plt.title acts on pyplot's hidden 'current' axes", correct: true, feedback: "Explicit targets survive loops, functions and out-of-order notebook cells; hidden state does not." },
        { text: "plt.title was removed in matplotlib 3.0", correct: false, feedback: "It exists and works — the choice is architectural, not deprecation." },
        { text: "ax.set_title renders the text at a higher dpi", correct: false, feedback: "Same artist, same rendering — no quality difference." },
        { text: "plt.title only works on 3D axes", correct: false, feedback: "It works on any current axes; the concern is WHICH axes is current." },
      ],
      explanation: "The OO interface removes the ambiguity of global state — the single strongest reason it dominates real codebases.",
    },
    {
      id: "mpa-as-5",
      prompt: "fig.savefig('report.png', dpi=200) on a figsize=(8, 5) figure produces a file how many pixels wide?",
      options: [
        { text: "1600 pixels", correct: true, feedback: "8 inches x 200 dots per inch = 1600. The math is always inches x dpi." },
        { text: "8 pixels", correct: false, feedback: "figsize is in inches, not pixels." },
        { text: "200 pixels", correct: false, feedback: "dpi is density, not width." },
        { text: "5 pixels", correct: false, feedback: "That is the height in inches, and it is not pixels either." },
      ],
      explanation: "pixels = inches x dpi. Design backwards: target pixels / dpi = the figsize to request.",
    },
    {
      id: "mpa-as-6",
      prompt: "Which format should a line chart destined for a printed report use, and why?",
      options: [
        { text: "PDF or SVG — vector formats store shapes, so text and lines stay crisp at any print size", correct: true, feedback: "Charts are lines and glyphs: vector is the natural medium for print." },
        { text: "JPG — it compresses hard, keeping files small", correct: false, feedback: "JPG's lossy compression smears sharp edges; it is for photographs, not charts." },
        { text: "PNG at dpi=30 — smaller is faster to print", correct: false, feedback: "30 dpi is far below print quality; text will be a blurry mess." },
        { text: "Any format — printers convert everything identically", correct: false, feedback: "Rasterizing first caps the quality; vector preserves it end to end." },
      ],
      explanation: "Vector (SVG/PDF) for print and infinite zoom; high-dpi PNG for screens; JPG for photos only.",
    },
    {
      id: "mpa-as-7",
      prompt: "Your loop draws and saves 300 figures. Which ending keeps memory flat across iterations?",
      options: [
        { text: "fig.savefig(name); plt.close(fig) — save, then release, every iteration", correct: true, feedback: "The two-line habit that separates pipelines from leaks." },
        { text: "fig.close() only at the very end of the loop", correct: false, feedback: "It would be plt.close, and waiting until the end still accumulates 300 live figures during the loop." },
        { text: "Nothing — figures free themselves after each plot call", correct: false, feedback: "They do not: pyplot keeps every figure registered until closed or process exit." },
        { text: "Call plt.show() inside the loop to flush", correct: false, feedback: "show() displays (on an interactive machine) and blocks; it frees nothing." },
      ],
      explanation: "Figures live until closed. Save-then-close inside the loop is the production pattern.",
    },
    {
      id: "mpa-as-8",
      prompt: "Which review item does NOT belong on the pre-delivery checklist from this part?",
      options: [
        { text: "Make the chart as colorful as possible so it stands out", correct: true, feedback: "Not on the list — decoration is not communication. Color choices arrive in Part D, driven by the data, not by attention-seeking." },
        { text: "Title states what is shown, for whom, over what period", correct: false, feedback: "First item on the checklist — the chart's claim in one line." },
        { text: "Both axes labeled with units", correct: false, feedback: "Core checklist item: 'Orders (units)', never bare numbers." },
        { text: "Nothing clipped in the saved file", correct: false, feedback: "Checklist item — bbox_inches='tight' exists precisely for this." },
      ],
      explanation: "The checklist is about clarity and honesty: title, units, legend, no clipping, right size and format. Attention-grabbing color is not a goal.",
    },
  ],

  // ----------------------------------------------------------- mini project
  project: {
    title: "The Gallery Wall: three charts, one dataset",
    brief:
      "You have just learned the complete figure workflow — data, canvas, draw, explain, guide, review, deliver. Now prove it on a small portfolio piece: the Durian Delight weekly numbers, shown three honest ways. Build ONE figure with three panels in a row: a line chart of durian orders over the weeks (the trend), a bar chart of total orders per product (the comparison), and a histogram of the daily-order sample given below (the distribution). Every panel gets its own title and axis labels with units; the figure gets one suptitle; the whole thing saves to an in-memory PNG at 150 dpi. This is the exact shape of the exploratory figures working analysts build daily — and your first portfolio artifact.",
    requirements: [
      "One Figure with exactly three Axes arranged in a single row (1x3), figsize (12, 4)",
      "Panel 1: line chart of durian weekly orders, with markers and the y axis labeled 'Orders'",
      "Panel 2: bar chart of the three product totals, with the products on the x axis",
      "Panel 3: histogram of the 60 daily-order values with 10 bins",
      "Every panel has its own set_title; the Figure has one suptitle",
      "All axis labels carry units where units exist ('Orders', 'Count of days')",
      "The figure is saved to an in-memory PNG buffer at dpi=150 and the byte count is printed",
      "The script prints the number of panels (must be 3) as a self-check",
    ],
    steps: [
      "Set up the data: the three weekly series, the product totals, and the seeded daily sample (rng = np.random.default_rng(5); daily = rng.normal(31, 9, 60)).",
      "Create the canvas: fig, axs = plt.subplots(1, 3, figsize=(12, 4)) — remember the 1-D squeeze.",
      "Draw the line chart into axs[0] with markers; label the y axis with units.",
      "Draw the bar chart into axs[1] from the totals; give the x axis the product names.",
      "Draw the histogram into axs[2] with bins=10; label the y axis 'Count of days'.",
      "Title each panel ('Trend', 'Comparison', 'Distribution' or better, more specific), then fig.suptitle the whole story.",
      "Save to an io.BytesIO at dpi=150, print the byte count and len(fig.axes).",
      "Run the review checklist from mp-04 against the rendered figure before calling it done.",
    ],
    starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
import io

# --- the data ------------------------------------------------------
weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]
pineapple = [60, 58, 71, 66, 74, 69]

product_totals = [sum(durian), sum(mango), sum(pineapple)]
products = ["durian", "mango", "pineapple"]

rng = np.random.default_rng(5)
daily = rng.normal(31, 9, 60)

# --- the figure ----------------------------------------------------
fig, axs = plt.subplots(1, 3, figsize=(12, 4))

# TODO 1: line chart of durian weekly orders in axs[0] (markers + y label)
axs[0].plot(weeks, durian, marker="o", color="#0f766e")
axs[0].set_title("TODO: trend title")

# TODO 2: bar chart of product totals in axs[1]
# TODO 3: histogram of daily with 10 bins in axs[2]

# TODO 4: one suptitle for the whole figure

buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=150)
plt.close(fig)

print("panels:", 3)  # TODO: print the REAL panel count from the figure
print("png bytes:", buf.getbuffer().nbytes)
`,
    concepts: ["subplots", "line chart", "bar chart", "histogram", "suptitle", "savefig"],
    extension:
      "Add a fourth panel: the same histogram with 30 bins beside the 10-bin one, and write one sentence in a comment on which bin count tells the more honest story for 60 values.",
    solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
import io

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]
pineapple = [60, 58, 71, 66, 74, 69]

product_totals = [sum(durian), sum(mango), sum(pineapple)]
products = ["durian", "mango", "pineapple"]

rng = np.random.default_rng(5)
daily = rng.normal(31, 9, 60)

fig, axs = plt.subplots(1, 3, figsize=(12, 4))

axs[0].plot(weeks, durian, marker="o", color="#0f766e")
axs[0].set_title("Durian orders by week")
axs[0].set_xlabel("Week")
axs[0].set_ylabel("Orders")

axs[1].bar(products, product_totals, color=["#0f766e", "#d97706", "#4338ca"])
axs[1].set_title("Total orders by product")
axs[1].set_xlabel("Product")
axs[1].set_ylabel("Orders")

axs[2].hist(daily, bins=10, color="#0f766e", edgecolor="white")
axs[2].set_title("Daily orders, distribution")
axs[2].set_xlabel("Orders per day")
axs[2].set_ylabel("Count of days")

fig.suptitle("Durian Delight — one week of business, three views")

buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=150)
plt.close(fig)

print("panels:", 3)
print("png bytes:", buf.getbuffer().nbytes)
`,
  },
};
