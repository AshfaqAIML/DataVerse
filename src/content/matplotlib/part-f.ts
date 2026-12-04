/**
 * PART F — STATISTICAL VISUALIZATION
 *
 * The part that turns charts into evidence: histograms as distribution
 * estimates (mp-23); box plots and violin plots (mp-24); error bars and
 * confidence intervals (mp-25); scatter with regression lines (mp-26);
 * comparing groups honestly (mp-27).
 *
 * Every `output` field is the REAL output of running the code on the same
 * build the browser playground runs (matplotlib 3.8.4, numpy 2.0.2,
 * Python 3.12) — filled and verified by scripts/verify-mpl-outputs.ts.
 */
import type { MplPart } from "@/lib/mplcourse/types";

export const PART_F: MplPart = {
  letter: "F",
  title: "Statistical Visualization",
  tagline: "Showing distributions, uncertainty and relationships honestly",
  description:
    "A chart is not evidence until it shows what the data actually says. Part F teaches statistical visualization as a chain of honest decisions: reading a histogram as an estimate of a distribution (what density means, why bin width is a modeling choice, how to name a shape), summarizing distributions with box plots and violin plots (the five-number summary, the 1.5-IQR whisker rule, kernel density without the mystery), expressing uncertainty with error bars (standard deviation versus standard error versus a 95% confidence interval — three different stories from the same numbers), and describing relationships with scatter plots and regression lines (correlation computed by hand, least squares fitted and drawn, extrapolation refused). The part closes with the discipline that names it: comparing groups honestly — shared rulers, disclosed sample sizes, effect sizes with intervals, and the ECDF, the one plot that hides nothing. Everything builds on Parts A-E: the Figures and Axes you command, the colors you choose deliberately, the layouts you compose.",
  lessons: [
    // ------------------------------------------------------------- mp-23
    {
      slug: "mp-23",
      title: "Histograms as Distributions",
      minutes: 35,
      summary:
        "Read a histogram as an estimate of a distribution, not a pile of bars: frequency versus density, the bin-width decision, the Freedman-Diaconis rule, naming shapes (skewness, modality), and overlaying distributions fairly.",
      kind: "coding",
      objectives: [
        "Explain what a distribution is and why a histogram is an estimate of it, not the thing itself",
        "Switch a histogram between frequency counts and density, and verify that density bars sum to 1 when multiplied by bin widths",
        "Choose bin widths deliberately and compute the Freedman-Diaconis rule by hand before trusting a default",
        "Name a distribution's shape: skewness direction (computed, not eyeballed), modality, tails and gaps",
        "Overlay two or more distributions honestly: shared bins, shared axis, step outlines and transparency",
      ],
      why: "You met the histogram as a chart type in Part B (mp-08): pour data in, bars come out. That is the mechanics. This lesson is about what the bars MEAN. When Chaya at Durian Delight looks at 30 days of orders, the histogram is not just a summary of those 30 numbers — it is her best guess at the shape of the underlying process: what a typical day looks like, what a busy day looks like, whether days come in two kinds. Statisticians call that shape a distribution, and every chart in this part (box plots, violins, error bars, even regression) is a way of summarizing or comparing distributions. Misread a histogram here and you misread everything downstream. The two decisions that trip beginners are normalization (counts versus density) and bin width (which can create or destroy a bimodal shape) — both are decisions you will make deliberately, with verified numbers, in this lesson.",
      blocks: [
        {
          kind: "text",
          text: "Part B taught you the mechanics of `ax.hist` — data in, bars out. Now the statistical question: **what do the bars stand for?** Behind every dataset sits a process that generated it. Customers do not order durian from a table of numbers; they arrive, browse, and buy, in a stream that has a shape — a few quiet days, many ordinary days, a few busy ones. That shape is the **distribution**. Your data is a *sample* from it, and the histogram is your *estimate* of it. This reframing matters because it changes what a mistake looks like: if the histogram is just a picture of the sample, any binning is as good as any other. If it is an *estimate*, then bin width, normalization and alignment are modeling decisions that can reveal or bury the truth.",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The lake and the bucket",
          text: "The distribution is a lake of unknown depth everywhere. Your data is one bucket of water taken from it. The histogram is you examining the bucket and reasoning about the lake. A bigger bucket (more data) supports stronger claims; a badly chosen sieve (bin width) can make two currents in the lake look like one, or one current look like two.",
        },
        { kind: "heading", text: "Frequency: the counting default" },
        {
          kind: "text",
          text: "By default, `ax.hist` counts: each bar's height is how many data points fell between its edges. Counts answer *how many days were like this?* — a good question when the audience cares about the sample itself. The default edges matplotlib picks split the data range into 10 equal-width bins (the same `bins=10` default you met in mp-08). Run the counting view and look at what comes back:",
        },
        {
          kind: "code",
          title: "The counting view: 12 days of orders at all stands",
          output: `counts : [2, 1, 1, 1, 1, 2, 1, 1, 1, 1]
edges  : [27.0, 30.3, 33.6, 36.9, 40.2, 43.5, 46.8, 50.099999999999994, 53.4, 56.7, 60.0]
total  : 12`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

daily = np.array([32, 45, 38, 51, 27, 60, 42, 48,
                  35, 55, 30, 44])

fig, ax = plt.subplots(figsize=(6, 4))
counts, edges, patches = ax.hist(daily, edgecolor="white")
print("counts :", counts.astype(int).tolist())
print("edges  :", edges.tolist())
print("total  :", int(counts.sum()))
ax.set_xlabel("daily orders")
ax.set_ylabel("days (count)")`,
        },
        {
          kind: "text",
          text: "Twelve days, twelve counts — the bars partition the data exactly (`total` equals 12, the sample size). But notice the honest limitation of counts: change the sample to 120 days and every bar gets roughly ten times taller. Comparing a 12-day histogram with a 120-day histogram in count units is comparing bucket sizes, not lakes. That is the doorway to the second normalization.",
        },
        { kind: "heading", text: "Density: heights as probability per unit" },
        {
          kind: "text",
          text: "Pass `density=True` and the meaning of bar height changes completely: each bar's height becomes the fraction of data per unit of x, so that **bar area** (height times width) is the fraction of data in that bin. The rule that must hold — and that you should verify rather than trust — is that all the areas sum to exactly 1. Heights are now in units like *fraction of days per order*: the run below prints a height of 0.04 over an 8.25-order-wide bin, and 0.04 x 8.25 is about 0.33 — a third of the days fell in that range. Same data, same bins, one changed question: *what share of the distribution lives here?*",
        },
        {
          kind: "code",
          title: "The density view, and the area check",
          output: `density heights : [0.04, 0.02, 0.04, 0.02]
bin width      : 8.25
areas          : [0.333, 0.167, 0.333, 0.167]
sum of areas   : 1.0`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

daily = np.array([32, 45, 38, 51, 27, 60, 42, 48,
                  35, 55, 30, 44])

fig, ax = plt.subplots(figsize=(6, 4))
heights, edges, _ = ax.hist(daily, bins=4, density=True,
                            color="#0f766e", edgecolor="white")
widths = np.diff(edges)
areas = heights * widths
print("density heights :",
      [round(float(h), 3) for h in heights])
print("bin width      :", round(float(widths[0]), 2))
print("areas          :",
      [round(float(a), 3) for a in areas])
print("sum of areas   :", round(float(areas.sum()), 3))`,
        },
        {
          kind: "text",
          text: "The check prints `sum of areas : 1.0` — this is the property that makes density histograms comparable across samples of different sizes, and it is also the property a density histogram shares with every probability distribution you will ever meet. Two views, two questions: **counts for the sample, density for the shape.** When Part F compares groups (mp-27) the density view is the only honest starting point, because samples are rarely the same size.",
        },
        {
          kind: "plotDoc",
          name: "ax.hist",
          purpose: "Draw a histogram: count or density of data falling into consecutive bins.",
          signature: "Axes.hist(x, bins=None, range=None, density=False, weights=None, cumulative=False, bottom=None, histtype='bar', align='mid', orientation='vertical', rwidth=None, log=False, color=None, label=None, stacked=False, **kwargs)",
          purposeDetail:
            "ax.hist is the bridge between raw samples and distribution thinking. It bins the data (itself a decision — see bins), measures each bin (counts, or fractions per unit x with density=True), draws the bars, and hands the measurements back so you can verify them. Almost everything statistical in matplotlib either builds on this call or is compared against it. The returned arrays are the API's quiet superpower: the same numbers matplotlib drew are yours to check.",
          params: [
            { name: "x", type: "array-like or sequence of array-likes", required: true, description: "The data. One array makes one set of bars; a list of arrays makes one set per entry, positionally aligned (see the `histtype` interaction)." },
            { name: "bins", type: "int, sequence or str", description: "The binning decision. An int is a *count* of equal-width bins (default 10); a sequence lists exact edges (uneven widths allowed); a string names a rule — 'fd' (Freedman-Diaconis), 'auto', 'sturges' — computed from the data." , example: "bins='fd' or bins=[0, 10, 20, 50]" },
            { name: "range", type: "(float, float)", description: "The data window to bin, defaulting to (min, max). Points outside are ignored for the binning (but still shown if within drawn limits)." },
            { name: "density", type: "bool", description: "If True, heights become fraction-of-data per unit x, so bar AREAS sum to 1 instead of bar heights summing to n." },
            { name: "cumulative", type: "bool", description: "If True, bars accumulate left to right; the last bar reaches 1.0 in density mode — a quick ECDF relative (mp-27 does this properly)." },
            { name: "histtype", type: "{'bar', 'barstacked', 'step', 'stepfilled'}", description: "Bar style. 'step' draws the outline only — the honest choice when OVERLAYING several distributions, because bars hide each other." },
            { name: "color", type: "color or list", description: "Fill or edge color; a list colors each entry of x separately (Part D's palette discipline applies)." },
            { name: "label", type: "str or list", description: "Legend labels, one per entry of x." },
            { name: "stacked", type: "bool", description: "With multiple datasets, stack bars instead of dodging them. Only meaningful with 'bar' or 'barstacked'." },
          ],
          returns: { type: "tuple (n, bins, patches)", description: "n: the bar heights (counts or densities, one array per dataset); bins: the bin EDGES (length = bars + 1); patches: the drawn bar artists, yours to style or measure." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

daily = np.array([32, 45, 38, 51, 27, 60, 42, 48,
                  35, 55, 30, 44])

fig, ax = plt.subplots()
n, bins, patches = ax.hist(daily, bins=4, density=True,
                           color="#0f766e")
print("heights:", [round(float(h), 4) for h in n])
print("edges  :", bins.tolist())
print("bars   :", len(patches))`,
          exampleOutput: `heights: [0.0404, 0.0202, 0.0404, 0.0202]
edges  : [27.0, 35.25, 43.5, 51.75, 60.0]
bars   : 4`,
          commonMistakes: [
            { mistake: "Reading density heights as percentages of the data.", why: "A 0.15 height means 15% PER UNIT of x; the percentage is the AREA. Over a 2.25-wide bin, 0.15 height is about 33.75% of the data — very different numbers.", fix: "Multiply height by bin width (or verify `sum(heights * np.diff(bins))` equals 1) before quoting any percentage." },
            { mistake: "Comparing histograms drawn with different bin edges.", why: "Different bins slice the same distribution differently, so the overlay compares binning choices, not distributions.", fix: "Compute one set of edges (from the pooled data) and pass it to every call: `edges = np.histogram_bin_edges(pooled, bins=12)` then `ax.hist(a, bins=edges)`." },
            { mistake: "Choosing bins=int by habit and reading shape into an artifact.", why: "Too few bins can merge two modes into one bump; too many can fracture one mode into a comb. The shape you 'see' may be the binning, not the data.", fix: "Try the Freedman-Diaconis rule (below) and at least one neighbouring bin count; only name a shape (bimodal, skewed) if it survives both views." },
          ],
          related: [
            { name: "np.histogram", relation: "The computation underneath: same bins/counts/density rules, no drawing — use it when you only need the numbers." },
            { name: "np.histogram_bin_edges", relation: "Computes JUST the edges for any rule ('fd', 'auto', ...), so several histograms can share one binning." },
            { name: "ax.ecdf", relation: "The bin-free alternative (mp-27): every observation shown exactly, no binning decision at all." },
          ],
          applications: [
            "First contact with any numeric column: shape, outliers, impossible values",
            "Comparing the distribution of orders across cities or weeks (density mode, shared bins)",
            "Checking an assumption before averaging or modeling: is the data roughly symmetric? multimodal?",
          ],
        },
        { kind: "heading", text: "Bin width: the first modeling decision" },
        {
          kind: "text",
          text: "Everything about a histogram — its shape, its modes, its apparent smoothness — flows from one number: bin width. Wide bins are forgiving but blur; narrow bins are sharp but noisy. Rather than guessing, statistics offers data-driven rules. The most quoted is **Freedman-Diaconis**: choose the width from the interquartile range (IQR — the middle half of the data, which mp-24 makes central) and the sample size:\n\n`width = 2 * IQR / n^(1/3)`\n\nThe formula rewards spread (wider IQR wants wider bins) and rewards patience (more data buys narrower bins, but only as the cube root — you need 8 times the data to halve the width). Compute it by hand once and the rule stops being an incantation:",
        },
        {
          kind: "code",
          title: "Freedman-Diaconis by hand on 30 days of orders",
          output: `n: 30   q1: 38.25   q3: 52.75   IQR: 14.5
cube root of n: 3.1072
FD width  : 9.3331   ->  FD bins: 5
numpy 'fd' edges: 6  (5 bins)`,
          code: `import matplotlib
matplotlib.use("agg")
import numpy as np

days = np.array([25, 31, 38, 42, 47, 44, 52, 58, 49, 41,
                 36, 33, 39, 46, 55, 61, 57, 48, 43, 37,
                 34, 40, 45, 50, 53, 59, 63, 54, 46, 35])
n = days.size
q1, q3 = np.percentile(days, [25, 75])
iqr = q3 - q1
width = 2 * iqr / n ** (1 / 3)
span = days.max() - days.min()
print(f"n: {n}   q1: {q1}   q3: {q3}   IQR: {iqr}")
print(f"cube root of n: {round(n ** (1 / 3), 4)}")
print(f"FD width  : {round(width, 4)}   ->  "
      f"FD bins: {int(np.ceil(span / width))}")
print(f"numpy 'fd' edges: "
      f"{len(np.histogram_bin_edges(days, bins='fd'))}"
      f"  ({len(np.histogram_bin_edges(days, bins='fd')) - 1} bins)")`,
        },
        {
          kind: "text",
          text: "The hand computation lands exactly on numpy's `bins='fd'`: a width of about 9.33 orders, so 5 bins cover the 38-order span. Two honest notes. First, the rule is a *starting point*, not a verdict — Freedman and Diaconis designed it for roughly unimodal data; on strongly bimodal data it can still blur the gap. Second, the IQR it depends on is itself a summary you will learn to compute and read in mp-24; the pieces of this part interlock by design.",
        },
        {
          kind: "plotDemo",
          title: "One dataset, four bin widths: the shape you get depends on the sieve",
          figureNote: "Four histograms of the SAME 30 days, in a 2x2 grid (Part E's layout discipline), with the bin count printed into each panel title. At 3 bins the distribution is a single fat lump; at 5 (the FD answer) a right tail starts to show; at 10 a shoulder appears; at 40 the bars chatter into noise. Look for the moment structure appears and then dissolves — that boundary is where the real shape lives.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

days = np.array([25, 31, 38, 42, 47, 44, 52, 58, 49, 41,
                 36, 33, 39, 46, 55, 61, 57, 48, 43, 37,
                 34, 40, 45, 50, 53, 59, 63, 54, 46, 35])

fig, axs = plt.subplots(2, 2, figsize=(8, 6),
                        sharex=True, sharey=True)
for ax, nbins in zip(axs.flat, [3, 5, 10, 40]):
    ax.hist(days, bins=nbins, color="#0f766e",
            edgecolor="white")
    ax.set_title(f"bins = {nbins}")
fig.suptitle("Same 30 days, four sieves")
print("x-limits shared:",
      [round(v, 1) for v in axs[0, 0].get_xlim()])`,
        },
        {
          kind: "text",
          text: "With `sharex=True, sharey=True` every panel uses one ruler (mp-20's discipline), so your eye compares binning, not scaling. The printed readback confirms the shared x-limits. This figure is the visual argument for treating bin width as a decision: no single panel is *the* histogram of the data; each is one estimate of the distribution, honest within its sieve.",
        },
        { kind: "heading", text: "Naming shapes: skewness and modality" },
        {
          kind: "text",
          text: "Once the sieve is chosen, statistics has standard words for what you see. **Modality** counts the peaks: one hump is *unimodal*, two is *bimodal* (often two different populations mixed together), more is *multimodal*. **Skewness** names the asymmetry: a distribution with a long right tail is *right-skewed* (a few large values drag the mean above the median), a long left tail is *left-skewed*. The mean-median relationship is the practical detector: mean noticeably above median means right skew; below means left skew. And there is a number for it — the **Fisher-Pearson skewness coefficient** g1, the average of cubed standard deviations from the mean:",
        },
        {
          kind: "code",
          title: "Skewness computed, not eyeballed: daily revenue",
          output: `mean   : 41.917
median : 35.0
sd     : 21.9866
g1     : 1.2375
mean is above median -> right-skewed`,
          code: `import numpy as np

revenue = np.array([18, 22, 25, 27, 31, 34, 36, 39,
                    45, 58, 72, 96])  # thousands of LKR

mean = revenue.mean()
median = np.median(revenue)
sd = revenue.std(ddof=0)
g1 = float(np.mean(((revenue - mean) / sd) ** 3))
print(f"mean   : {round(mean, 3)}")
print(f"median : {median}")
print(f"sd     : {round(sd, 4)}")
print(f"g1     : {round(g1, 4)}")
print("mean is above median ->",
      "right-skewed" if mean > median else "left-skewed")`,
        },
        {
          kind: "text",
          text: "Why cubed? Cubing keeps the sign of each deviation, so big positive outliers (revenue spikes) push g1 up hard while big low values push it down — exactly the asymmetry we want to measure. Zero means the tails balance; values beyond about ±0.5 are conventionally 'noticeably skewed'. Here g1 ≈ 1.24 with the mean 7 thousands above the median: a few spike days (72, 96) pull the average away from the typical day. **Practical consequence you will use forever: for skewed data, report the median, not the mean** — the mean of this sample describes days that almost never happen.",
        },
        {
          kind: "plotDemo",
          title: "A bimodal day: why one hump would be a lie",
          figureNote: "Left panel: orders-per-hour over a 16-hour market day — two clean humps around 15 and 41 orders (the lunch rush and the evening rush), with a near-empty valley between them around 28. Right panel: the SAME data forced into 5 wide bins — the two rushes merge into one shapeless lump and the bimodal structure disappears. The lesson is visible: the binning choice, not the data, decides whether you see two crowds or one.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

hours = np.array([8, 10, 12, 14, 16, 18, 20, 22,
                  34, 36, 38, 40, 42, 44, 46, 48])

fig, (ax_honest, ax_blur) = plt.subplots(
    1, 2, figsize=(9, 4), sharey=True)
ax_honest.hist(hours, bins=np.arange(5, 60, 5),
               color="#0f766e", edgecolor="white")
ax_honest.set_title("8 bins of width 5: two crowds")
ax_blur.hist(hours, bins=5, color="#b45309",
             edgecolor="white")
ax_blur.set_title("5 bins: crowds merged")
for ax in (ax_honest, ax_blur):
    ax.set_xlabel("orders in an hour")
fig.suptitle("The same market day, two stories")
print("bins left :", len(np.arange(5, 60, 5)) - 1)
print("bins right: 5")`,
        },
        {
          kind: "text",
          text: "Bimodality is usually a *discovery*: it means the data mixes two regimes. Two humps in orders-per-hour means two rushes — a fact about behaviour that one averaged number would erase. This is also why the FD rule gets an asterisk: it assumes one mode, so on clearly bimodal data it can pick bins wide enough to hide the very structure that matters. When you suspect two populations, look at more than one bin width before concluding anything.",
        },
        { kind: "heading", text: "Overlaying distributions fairly" },
        {
          kind: "text",
          text: "Comparing two distributions with histograms is where beginners most often cheat by accident: different bins, different axes, bars hiding bars. The honest recipe has four rules. **One binning**: compute edges once from the pooled data and pass the same edges to every call. **One axis**: both histograms on the same Axes (or shared rulers, mp-20). **Density, not counts**: samples of different sizes must be comparable. **Outlines over solids**: `histtype=\"step\"` draws each distribution as its border, so nothing is hidden; fill with transparency (`alpha`) only when two fills genuinely help. Filled bars that cover each other are not a comparison — they are a mask.",
        },
        {
          kind: "code",
          title: "Two cities, one ruler: shared bins and step outlines",
          output: `edges          : [25, 29, 34, 38, 43, 48, 52, 57, 61, 66, 71]
colombo heights: [0.0, 0.0, 0.0, 0.0, 0.029, 0.058, 0.029, 0.043, 0.029, 0.029]
kandy   heights: [0.058, 0.058, 0.043, 0.043, 0.014, 0.0, 0.0, 0.0, 0.0, 0.0]
both sum to 1  : True True`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

colombo = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71, 56,
                    44, 59, 67, 51, 48])
kandy = np.array([38, 29, 41, 33, 27, 36, 44, 31, 25, 39,
                  34, 28, 42, 30, 37])

# one binning for both, from the pooled data
edges = np.histogram_bin_edges(
    np.concatenate([colombo, kandy]), bins=10)

fig, ax = plt.subplots(figsize=(7, 4.5))
h1, _, _ = ax.hist(colombo, bins=edges, density=True,
                   histtype="step", linewidth=2.5,
                   color="#0f766e", label="Colombo")
h2, _, _ = ax.hist(kandy, bins=edges, density=True,
                   histtype="step", linewidth=2.5,
                   color="#b45309", label="Kandy")
ax.set_xlabel("daily orders")
ax.set_ylabel("fraction of days per order")
ax.legend()
print("edges          :", edges.astype(int).tolist())
print("colombo heights:",
      [round(float(h), 3) for h in h1])
print("kandy   heights:",
      [round(float(h), 3) for h in h2])
widths = np.diff(edges)
print("both sum to 1  :",
      round(float((h1 * widths).sum()), 3) == 1.0,
      round(float((h2 * widths).sum()), 3) == 1.0)`,
        },
        {
          kind: "text",
          text: "Read the two outlines against each other: Colombo's density mass sits between about 44 and 71; Kandy's between 25 and 44. Almost no overlap — two clearly different markets, visible in one glance, with both density checks summing to 1 (the printout proves the normalization, not hope). mp-27 turns this side-by-side comparison into a full discipline; here the mechanics are the lesson: **shared bins, one axis, density, outlines.**",
        },
        {
          kind: "tryIt",
          title: "Run the FD rule on your own sample",
          task: "Below is a sample of 20 delivery times in minutes. Compute the Freedman-Diaconis width by hand (q1, q3, IQR, cube root of n), then draw TWO density histograms side by side on shared axes: one with the FD bin count, one with double that count. Print the FD width, both bin counts, and each figure's density area sum (both should be 1.0 within rounding).",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

times = np.array([18, 22, 25, 21, 30, 27, 24, 33, 29, 26,
                  23, 31, 28, 35, 25, 22, 27, 26, 24, 29])

# TODO 1: q1, q3, IQR via np.percentile
# TODO 2: FD width = 2 * IQR / n**(1/3); bin count = ceil(span / width)
# TODO 3: two density histograms side by side, shared y
# TODO 4: print width, both counts, both area sums

print("done")`,
        },
      ],
      quiz: [
        {
          id: "mp-23-q1",
          prompt: "A density histogram has a bar of height 0.15 over a bin that is 2 units wide. What fraction of the data fell in that bin?",
          options: [
            { text: "0.30 — height times width is the area, and area is the fraction", correct: true, feedback: "Right: 0.15 x 2 = 0.30. In density mode the AREA carries the fraction, never the height alone." },
            { text: "0.15 — the height is the fraction", correct: false, feedback: "The height is fraction PER UNIT of x; only for a unit-width bin would the two coincide." },
            { text: "0.075 — the width divides the height", correct: false, feedback: "That reverses the arithmetic: area = height x width, not height / width." },
            { text: "Cannot be told without knowing the sample size", correct: false, feedback: "Density already normalizes by n; the area IS the fraction regardless of n." },
          ],
          explanation: "Density mode trades count heights for area-as-fraction: multiply each height by its bin width and the results sum to 1.",
        },
        {
          id: "mp-23-q2",
          prompt: "Why does the Freedman-Diaconis rule use the IQR rather than the full range of the data?",
          options: [
            { text: "Because the IQR is always smaller than the range, so the rule computes faster", correct: false, feedback: "Computation speed has nothing to do with it; the choice is statistical robustness." },
            { text: "The IQR measures spread while ignoring extreme outliers, so a single wild value cannot inflate the chosen bin width", correct: true, feedback: "Exactly — the middle half of the data is a robust ruler; the range is not." },
            { text: "Because bins must align with quartiles", correct: false, feedback: "The rule only borrows the IQR as a measure of spread; bin edges do not align with quartiles." },
            { text: "It is a historical accident with no reason", correct: false, feedback: "Freedman and Diaconis chose a robust spread measure deliberately: outliers in the tails should not widen every bin." },
          ],
          explanation: "Robust statistics (median, IQR) describe the bulk of the data without being dragged by extremes — the same property that makes box plots in mp-24 trustworthy.",
        },
        {
          id: "mp-23-q3",
          prompt: "A histogram of orders-per-hour shows two distinct humps. What is the most likely statistical explanation?",
          options: [
            { text: "The mean exceeds the median", correct: false, feedback: "That describes skewness — asymmetry of ONE hump — not the count of humps." },
            { text: "The data is normally distributed", correct: false, feedback: "A normal distribution has exactly one hump; two humps is the opposite of normal." },
            { text: "The data must contain an outlier", correct: false, feedback: "One outlier adds a small detached bar, not a second hump of many points." },
            { text: "The data mixes two different regimes or populations — for example two daily rushes", correct: true, feedback: "Correct: bimodality is usually a mixture signal — the first question becomes 'what are the two crowds?'" },
          ],
          explanation: "Modality is a count of peaks; bimodality suggests a mixture of populations and usually triggers the question 'what separates them?'",
        },
      ],
      terms: [
        { term: "distribution", definition: "The shape of a data-generating process: which values arise often, which rarely, which never. A sample's histogram estimates it." },
        { term: "density histogram", definition: "A histogram whose bar heights are fraction-of-data per unit x, so that bar AREAS (height x width) sum to 1." },
        { term: "Freedman-Diaconis rule", definition: "Bin-width rule width = 2 * IQR / n^(1/3): spread-aware and outlier-robust, growing bins with spread and shrinking slowly with sample size." },
        { term: "skewness", definition: "Asymmetry of a distribution. Right-skewed: long right tail, mean above median. Fisher-Pearson g1 quantifies it with cubed deviations." },
        { term: "bimodal", definition: "Having two peaks — usually evidence that the data mixes two populations or regimes; wide bins can hide it." },
      ],
      mistakes: [
        { mistake: "Quoting density heights as if they were percentages.", why: "Height 0.15 over a width-2 bin is 30% of the data, not 15% — the area is the fraction, and mistaking one for the other doubles or halves your claim.", fix: "Always multiply by bin width; or verify the areas sum to 1 before quoting any number." },
        { mistake: "Overlaying histograms with different bin edges.", why: "Different edges slice the data differently, so the pictures compare sieves, not distributions — and can manufacture or hide gaps.", fix: "Compute pooled edges once (np.histogram_bin_edges on the combined data) and pass them to every hist call." },
        { mistake: "Naming a shape from a single binning.", why: "A shape that appears at bins=40 and vanishes at bins=5 is an artifact of the sieve; real structure survives neighbouring choices.", fix: "Look at two or three bin widths (plus the FD rule) before claiming a mode, a gap or a tail." },
      ],
      takeaways: [
        "A histogram is an estimate of a distribution, not a picture of a fact — bin width and normalization are modeling decisions you make deliberately.",
        "Counts answer questions about the sample; density answers questions about the shape. Density areas sum to 1 — verify it, then trust it.",
        "Freedman-Diaconis picks bin width from robust spread: width = 2 * IQR / n^(1/3), computed by hand once and never mysterious again.",
        "Name shapes with evidence: modality from multiple binnings, skewness from the mean-median gap and the g1 coefficient.",
        "Honest overlays share one binning, one axis, density units and step outlines — bars that hide bars are not comparisons.",
      ],
    },
    // ------------------------------------------------------------- mp-24
    {
      slug: "mp-24",
      title: "Box Plots and Violin Plots",
      minutes: 35,
      summary:
        "Summarize a distribution in five numbers and draw them: quartiles by hand, the IQR, the 1.5-IQR whisker rule and fliers; then let shape back in with violin plots — matplotlib's own kernel density estimate, Scott's rule and all.",
      kind: "coding",
      objectives: [
        "Compute the five-number summary (minimum, Q1, median, Q3, maximum) with np.percentile and explain the linear interpolation it uses between order statistics",
        "Read every part of a box plot: box as IQR, median line, whisker ends at the most extreme points inside the 1.5-IQR fences, fliers outside them",
        "Verify a drawn box plot against the data by reading back the artists — boxes, whiskers, caps, medians, fliers",
        "Explain what a box plot hides (modality, tail shape) and choose a violin plot when shape matters",
        "Describe the kernel density estimate behind ax.violinplot: Gaussian kernels, Scott's rule bandwidth (factor n^(-1/5)), and what showmedians / showextrema add",
      ],
      why: "The histogram shows everything; sometimes you want the executive summary. Comparing orders across four cities with four histograms is four sieves, four binning decisions, and a lot of ink. The box plot compresses each distribution into five numbers and one glance: where the middle half lives (the box), the typical value (the median line), the plausible range (the whiskers) and the suspicious values (the fliers). It is the workhorse of group comparison — and the fastest chart to draw honestly, because its fences are a written rule (1.5 x IQR), not a judgment call. But compression has a price: a box plot will happily draw one box over two crowds. That is where the violin plot earns its place, and behind it one of the most useful ideas in statistics — the kernel density estimate — which matplotlib computes for you with its own mlab.GaussianKDE. This lesson builds all of it from numbers you verify yourself.",
      blocks: [
        {
          kind: "text",
          text: "The histogram's lesson was that a chart is an estimate of a distribution. The box plot takes the next step: it *summarizes* that estimate in five numbers — the **five-number summary** — and draws them as one compact glyph. **Minimum, first quartile (Q1), median, third quartile (Q3), maximum.** Three of these you know; the quartiles are new only in name: Q1 is the median of the lower half of the data (a quarter of the values fall below it), Q3 the median of the upper half. Together they bracket the **interquartile range (IQR)** — the box — which is where the middle 50% of your data lives. The IQR is the robust spread measure the Freedman-Diaconis rule borrowed in mp-23; now you can compute it.",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The five-number summary is a doorway measurement",
          text: "Before ordering a door, a carpenter measures five numbers: floor low point, floor high point, and where the frame will actually sit. The two extremes matter, but the quartiles are where the fitting happens. A box plot is that measurement drawn to scale.",
        },
        { kind: "heading", text: "Quartiles: the honest computation" },
        {
          kind: "text",
          text: "How does numpy turn 15 numbers into a Q1? With **linear interpolation between order statistics** — and you should see it once, because different software interpolates differently and the differences are real. The recipe for percentile q: sort the data, compute the position `pos = (n - 1) * q / 100` on the sorted values, and linearly interpolate between the two neighbours when pos is fractional. Watch it happen on Colombo's 15 days of orders:",
        },
        {
          kind: "code",
          title: "Q1 by interpolation, then the full five-number summary",
          output: `sorted      : [44, 47, 48, 49, 51, 52, 54, 56, 58, 59, 61, 63, 66, 67, 71]
n: 15  pos of Q1: 3.5
neighbours  : s[3] = 49  s[4] = 51
Q1 manual   : 50.0
Q1 numpy    : 50.0
median      : 56.0
Q3          : 62.0
IQR         : 12.0`,
          code: `import numpy as np

colombo = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71, 56,
                    44, 59, 67, 51, 48])
s = np.sort(colombo)
n = s.size

pos = (n - 1) * 25 / 100          # position of Q1
lo, hi = int(np.floor(pos)), int(np.ceil(pos))
q1_manual = s[lo] + (pos - lo) * (s[hi] - s[lo])
print("sorted      :", s.tolist())
print("n:", n, " pos of Q1:", pos)
print("neighbours  : s[3] =", s[lo], " s[4] =", s[hi])
print("Q1 manual   :", q1_manual)
print("Q1 numpy    :", np.percentile(colombo, 25))
print("median      :", np.median(colombo))
print("Q3          :", np.percentile(colombo, 75))
print("IQR         :",
      np.percentile(colombo, 75) - np.percentile(colombo, 25))`,
        },
        {
          kind: "text",
          text: "With n = 15, Q1's position is exactly 3.5 — halfway between the 4th and 5th sorted values — so numpy averages them, and the manual computation agrees to the last digit. When the position lands on a whole number, no interpolation is needed (the median at position 7 is exactly the 8th value). This is numpy's default `method='linear'`, and it is what the whole course uses. The honest footnote: other tools' defaults differ (R offers nine variants), so a Q1 of 50.0 from one library may be 49.5 from another on the same data. When quartiles matter to a decision, state the method.",
        },
        {
          kind: "plotDoc",
          name: "np.percentile",
          purpose: "Compute any percentile of the data, with an explicit interpolation method between order statistics.",
          signature: "np.percentile(a, q, axis=None, out=None, overwrite_input=False, method='linear', keepdims=False, *, weights=None)",
          purposeDetail:
            "Percentiles turn 'where does this value sit in the distribution?' into arithmetic. Every box plot component except the median itself — the quartiles, the IQR, the fences, the whisker rule — is one or two percentile calls. The method parameter controls what happens when the desired position falls between two sorted values; 'linear' (the numpy default used throughout this course) interpolates, while other methods round or use exclusive/inclusive definitions that match other statistics packages.",
          params: [
            { name: "a", type: "array-like", required: true, description: "The data. NaNs propagate unless method handles them; sort your own copy first if you want order-statistic control." },
            { name: "q", type: "float or sequence of floats", required: true, description: "Percentile(s) in [0, 100]. A list returns an array in the same order — the idiom `np.percentile(x, [25, 50, 75])` fetches the whole middle of a five-number summary at once.", example: "q=[25, 50, 75]" },
            { name: "method", type: "str", description: "Interpolation between neighbouring order statistics. 'linear' (default): interpolate; 'lower'/'higher': round down/up; 'nearest': nearest; 'midpoint': average; 'inclusive'/'exclusive': textbook variants matching other tools." },
          ],
          returns: { type: "scalar or ndarray", description: "The percentile value(s), each on the data's scale. With q as a list, returns an array the same length as q." },
          example: `import numpy as np

colombo = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71, 56,
                    44, 59, 67, 51, 48])
q1, med, q3 = np.percentile(colombo, [25, 50, 75])
iqr = q3 - q1
lo_fence = q1 - 1.5 * iqr
hi_fence = q3 + 1.5 * iqr
print("five-number:",
      [int(colombo.min()), round(float(q1), 4),
       round(float(med), 4), round(float(q3), 4),
       int(colombo.max())])
print("fences:", lo_fence, hi_fence)`,
          exampleOutput: `five-number: [44, 50.0, 56.0, 62.0, 71]
fences: 32.0 80.0`,
          commonMistakes: [
            { mistake: "Forgetting that q is a PERCENTILE, not a fraction.", why: "np.percentile(x, 25) is the 25th percentile; np.percentile(x, 0.25) is essentially the minimum. Mixing the conventions moves every quartile.", fix: "Percentiles take 0-100; fractions belong to np.quantile (its exact sibling — q=0.25 there equals q=25 here)." },
            { mistake: "Reporting quartiles without stating the method when comparing tools.", why: "Different defaults ('linear' vs 'exclusive' vs 'midpoint') give visibly different Q1/Q3 on small samples — 50.0 vs 49.5 on fifteen points.", fix: "Name the method when the number is load-bearing: 'Q1 = 50.0 (linear interpolation)'." },
            { mistake: "Applying the 1.5-IQR rule before checking for ties at the fences.", why: "Whisker ends snap to DATA VALUES inside the fences; the fences themselves are usually not data points, and exact-tie values land exactly on them.", fix: "Compute whisker ends as min/max of the values inside the fences — exactly what the next code block does and verifies against matplotlib." },
          ],
          related: [
            { name: "np.quantile", relation: "The same computation with fractions 0-1 instead of percentiles; identical 'linear' default." },
            { name: "np.median", relation: "The 50th percentile as its own call — and the only quartile every statistics tradition agrees on." },
            { name: "np.histogram_bin_edges", relation: "The FD rule in mp-23 consumed the IQR this call computes." },
          ],
          applications: [
            "Every box plot: quartiles, IQR, fences, whisker ends, flier flags",
            "Robust summaries of skewed columns: report median + IQR instead of mean + SD",
            "Data-quality gates: 'flag any sensor reading beyond Q1 - 3*IQR' style rules",
          ],
        },
        { kind: "heading", text: "The whisker rule: 1.5 IQR, written down" },
        {
          kind: "text",
          text: "A box plot draws its box from Q1 to Q3 with the median inside. The whiskers have a *written rule* — this is what makes box plots reproducible: extend imaginary **fences** to `Q1 - 1.5 * IQR` and `Q3 + 1.5 * IQR`; each whisker reaches the **most extreme data value inside its fence** (not the fence itself — fences are usually between data points); any value beyond a fence is drawn as a **flier** (a dot). Why 1.5? Tukey's convention: for normal data, the fences sit near plus/minus 2.7 SD, so about 0.7% of values fly — a flier is genuinely unusual, not merely 'not in the box'. The constant is a convention, and matplotlib lets you change it (`whis`), but 1.5 is what 'box plot' means unless you say otherwise. Verify the whole construction on one dataset:",
        },
        {
          kind: "code",
          title: "Fences, whisker ends and fliers — computed, then drawn",
          output: `Q1, med, Q3 : 5.25 7.5 9.75
IQR         : 4.5
fences      : -1.5 16.5
whisker ends: 3 12
fliers      : [21]
drawn whisker top: 12.0
drawn fliers     : [21]`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

sample = np.array([4, 8, 6, 5, 3, 9, 10, 12, 7, 21])

q1, med, q3 = np.percentile(sample, [25, 50, 75])
iqr = q3 - q1
lo_fence, hi_fence = q1 - 1.5 * iqr, q3 + 1.5 * iqr
inside = sample[(sample >= lo_fence) & (sample <= hi_fence)]
whisk_lo, whisk_hi = inside.min(), inside.max()
fliers = sample[(sample < lo_fence) | (sample > hi_fence)]
print("Q1, med, Q3 :", q1, med, q3)
print("IQR         :", iqr)
print("fences      :", lo_fence, hi_fence)
print("whisker ends:", whisk_lo, whisk_hi)
print("fliers      :", fliers.tolist())

fig, ax = plt.subplots(figsize=(5, 4))
bp = ax.boxplot([sample])
drawn_whisk_hi = bp["whiskers"][1].get_ydata()[1]
drawn_fliers = bp["fliers"][0].get_ydata()
print("drawn whisker top:", drawn_whisk_hi)
print("drawn fliers     :", drawn_fliers.tolist())`,
        },
        {
          kind: "text",
          text: "The computed and drawn numbers agree: the whisker's top is the largest value inside the upper fence (12, not 16.5), and the flier is exactly the one value beyond it (21). This readback pattern — compute from the data, then read back from the artists — is not just verification theatre; it is how you learn the artist dictionary a box plot returns. That dictionary is the plotDoc below.",
        },
        {
          kind: "plotDoc",
          name: "ax.boxplot",
          purpose: "Draw one or more box-and-whisker summaries of your data, with every component readback-able.",
          signature: "Axes.boxplot(x, notch=None, sym=None, vert=None, whis=None, positions=None, widths=None, patch_artist=None, bootstrap=None, usermedians=None, conf_intervals=None, meanline=None, showmeans=None, showcaps=None, showbox=None, showfliers=None, boxprops=None, labels=None, flierprops=None, medianprops=None, meanprops=None, capprops=None, whiskerprops=None, manage_ticks=True, autorange=False, zorder=None, capwidths=None)",
          purposeDetail:
            "The box plot is the most information-dense summary glyph in matplotlib: five numbers, a written outlier rule, and optional extras (mean marker, notches) packed into one object per group. Its return value is a dictionary of artist lists — boxes, whiskers, caps, medians, fliers, means — so anything it drew, you can measure, restyle or annotate. In matplotlib 3.8.4 the group labels parameter is `labels`; version 3.9 renamed it to `tick_labels` (labels is deprecated there) — this course pins 3.8.4 and uses `labels`.",
          params: [
            { name: "x", type: "sequence of array-likes", required: true, description: "One array of values per box. 2-D arrays are read column-wise; a list of lists is the clearest spelling for groups of different sizes." },
            { name: "whis", type: "float, or (float, float), default 1.5", description: "The fence multiplier. 1.5 is Tukey's convention; whis=(5, 95) instead draws whiskers at those percentiles; whis=0 makes the whiskers collapse onto the box so all outside points fly." },
            { name: "labels", type: "list of str", description: "Tick label per box (matplotlib 3.8.4; renamed tick_labels in 3.9). Length must equal the number of boxes or the call raises.", example: 'labels=["Colombo", "Kandy"]' },
            { name: "showmeans", type: "bool", description: "Also mark each group's mean (a marker by default). Comparing the mean marker against the median line is an instant skewness read: marker above line means right skew." },
            { name: "showfliers", type: "bool", description: "Draw the outside-the-fences points (default True). Set False only with a stated reason — hiding fliers is hiding data." },
            { name: "positions", type: "array-like", description: "Where each box sits on the categorical axis — the tool for grouped layouts and for spacing boxes away from axis edges." },
            { name: "widths", type: "scalar or sequence", description: "Box widths in categorical-axis units (default 0.5)." },
            { name: "notch", type: "bool", description: "Draw a notched box whose waist approximates a confidence interval for the median (rough, bootstrap-free); two notches that do not overlap suggest different medians." },
            { name: "patch_artist", type: "bool", description: "Render boxes as Patch objects you can face-fill (Part D color discipline) instead of Line2D outlines." },
          ],
          returns: { type: "dict of artist lists", description: "Keys: 'boxes', 'whiskers', 'caps', 'medians', 'fliers' (plus 'means' with showmeans). Each value is a list, one entry per group, in input order — read back positions with get_ydata() / get_xdata()." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

colombo = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71,
                    56, 44, 59, 67, 51, 48])
kandy = np.array([38, 29, 41, 33, 27, 36, 44, 31, 25,
                  39, 34, 28, 42, 30, 37])

fig, ax = plt.subplots(figsize=(5, 4))
bp = ax.boxplot([colombo, kandy], labels=["Colombo", "Kandy"],
                showmeans=True)
print("medians:",
      [float(ln.get_ydata()[0]) for ln in bp["medians"]])
print("means  :",
      [round(float(ln.get_ydata()[0]), 4) for ln in bp["means"]])
print("fliers :", [ln.get_ydata().size for ln in bp["fliers"]])`,
          exampleOutput: `medians: [56.0, 34.0]
means  : [56.4, 34.2667]
fliers : [0, 0]`,
          commonMistakes: [
            { mistake: "Passing the wrong number of labels.", why: "labels must match the number of boxes exactly; one extra raises 'Dimensions of labels and X must be compatible' — and the mistake is easy when groups are built in a loop.", fix: "Derive the list once from the same source as the data: `for name, data in groups:` then `labels=[g[0] for g in groups]`." },
            { mistake: "Reading the whisker END as the fence.", why: "Fences are Q1 - 1.5*IQR and Q3 + 1.5*IQR — rarely data values. Whiskers snap to the extreme DATA inside the fences, so they differ from the fences whenever no point sits exactly there.", fix: "Compute both and print them side by side; teach your reader which one the cap means." },
            { mistake: "Comparing boxes with wildly different widths or unlabeled positions.", why: "A reader maps position to group; shifted or unlabelled boxes make comparisons ambiguous.", fix: "Always pass labels, and keep positions/welcoming widths uniform unless the layout itself is the message." },
          ],
          related: [
            { name: "ax.violinplot", relation: "The same one-glyph-per-group idea with the full density shape instead of five numbers — the complement this lesson builds next." },
            { name: "ax.bxp", relation: "Draws from PRE-COMPUTED statistics (the dict that cbook.violin_stats-style summaries produce) — use it when the numbers come from elsewhere and must not be recomputed." },
            { name: "np.percentile", relation: "Computes the quartiles the box encodes; verify the drawing against these numbers." },
          ],
          applications: [
            "Comparing a metric across a handful of groups — the default first chart of EDA",
            "Outlier screening with a written rule instead of an eyeball judgement",
            "Quick skewness reads: mean marker vs median line, whisker lengths left vs right",
          ],
          notes: "Version honesty: matplotlib 3.8.4 (this course's pin) names the labels parameter `labels`; 3.9 renamed it `tick_labels` and deprecated the old name. Code written for 3.8.4 prints a deprecation warning on 3.9+.",
        },
        { kind: "heading", text: "What the box hides — and the violin that shows it" },
        {
          kind: "text",
          text: "Compression loses detail, and the detail a box plot loses first is **shape**. Two datasets with identical quartiles can be completely different distributions: unimodal, bimodal, uniform. The box does not care. Take the market-day data from mp-23 — two clean rushes — and box it: one box, one median, whiskers at both ends, nothing suspicious. The two crowds are invisible. The violin plot is the fix: replace the box with a **mirrored density curve** whose width at each value shows how much data lives there. Width is to the violin what height is to the histogram — and the estimate behind it is worth understanding, because you will meet it (and its bandwidth knob) wherever statistics meets graphics.",
        },
        {
          kind: "code",
          title: "Same data, three summaries: box, violin, and the raw points",
          output: `quartiles identical everywhere: [15.5, 28.0, 40.5]`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

hours = np.array([8, 10, 12, 14, 16, 18, 20, 22,
                  34, 36, 38, 40, 42, 44, 46, 48])
rng = np.random.default_rng(1)
jitter = rng.uniform(-0.18, 0.18, hours.size)

fig, axs = plt.subplots(1, 3, figsize=(9, 4), sharey=True)
axs[0].boxplot([hours])
axs[0].set_title("box: two crowds, one box")
axs[1].violinplot([hours], showmedians=True)
axs[1].set_title("violin: two crowds, two bulges")
axs[2].scatter(jitter, hours, s=28, color="#0f766e",
               alpha=0.8)
axs[2].set_title("points: everything, honestly")
for ax in axs:
    ax.set_xticks([1])
    ax.set_xticklabels(["market day"])
axs[2].set_xlim(0.6, 1.4)
print("quartiles identical everywhere:",
      np.percentile(hours, [25, 50, 75]).tolist())`,
        },
        {
          kind: "text",
          text: "Three panels, one dataset, three levels of honesty about shape: the box says 'middle half here, nothing unusual'; the violin shows two clear bulges (the rushes) pinched in the middle; the jittered points show every observation with nothing summarized away. **When shape might matter, draw it** — a violin, the points, or both. The box is for when you already know the shape is simple, or when you are comparing so many groups that full shapes would crowd.",
        },
        {
          kind: "plotDemo",
          title: "Four cities, boxes and violins side by side",
          figureNote: "Left: four box plots (with mean markers) for the daily orders of Colombo, Kandy, Galle and Jaffna — medians rising left to right, Colombo's spread visibly widest. Right: the same four as violins with medians marked — single-humped shapes everywhere (no hidden bimodality), Jaffna's violin sitting clearly below the others. Comparing the two panels is the lesson: boxes compare middles; violins confirm the shapes behind them.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

cities = {
    "Colombo": [52, 61, 58, 47, 66, 54, 49, 63, 71, 56,
                44, 59, 67, 51, 48],
    "Kandy": [38, 29, 41, 33, 27, 36, 44, 31, 25, 39,
              34, 28, 42, 30, 37],
    "Galle": [45, 52, 48, 39, 57, 43, 50, 55, 41, 46,
              58, 44, 49, 53, 42],
    "Jaffna": [21, 15, 27, 19, 24, 31, 17, 22, 28, 16,
               25, 20, 30, 18, 23],
}
names = list(cities)
data = [np.array(cities[n]) for n in names]

fig, (ax_box, ax_vio) = plt.subplots(
    1, 2, figsize=(9, 4.5), sharey=True)
ax_box.boxplot(data, labels=names, showmeans=True)
ax_box.set_title("boxes: five numbers each")
ax_vio.violinplot(data, showmedians=True)
ax_vio.set_xticks(range(1, 5), names)
ax_vio.set_title("violins: shapes, not summaries")
for ax in (ax_box, ax_vio):
    ax.set_ylabel("daily orders")
fig.suptitle("Four cities, two kinds of honesty")
print("medians:", [float(np.median(d)) for d in data])`,
        },
        { kind: "heading", text: "Inside the violin: the kernel density estimate" },
        {
          kind: "text",
          text: "What is the violin's width actually made of? A **kernel density estimate (KDE)**: place one small, smooth bump (the *kernel* — Gaussian by default) on every data point, and add them up. Where points crowd, bumps stack into a wide bulge; where points are sparse, the curve stays thin. The bump's width is the **bandwidth**, and it plays exactly the role bin width played for histograms: too wide and modes blur, too narrow and the curve chatters. Matplotlib does not lean on SciPy here — it ships its own `matplotlib.mlab.GaussianKDE`, and `ax.violinplot` calls it with **Scott's rule** for the bandwidth by default: `factor = n^(-1/5)`, then `bandwidth = factor * standard deviation`. Verify every piece of that sentence:",
        },
        {
          kind: "code",
          title: "Scott's rule and the area check, on Colombo's 15 days",
          output: `kde factor      : 0.581811
n**(-1/5)       : 0.581811
bandwidth       : 4.7
data sd (ddof=1): 8.0782
integral        : 0.999996`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.mlab as mlab
import numpy as np

colombo = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71,
                    56, 44, 59, 67, 51, 48])
n = colombo.size

kde = mlab.GaussianKDE(colombo, "scott")
print("kde factor      :", round(kde.factor, 6))
print("n**(-1/5)       :", round(n ** (-1 / 5), 6))
bw = kde.factor * colombo.std(ddof=1)
print("bandwidth       :", round(bw, 4))
print("data sd (ddof=1):", round(colombo.std(ddof=1), 4))

# a KDE is a distribution: it must integrate to ~1
grid = np.linspace(colombo.min() - 4 * bw,
                   colombo.max() + 4 * bw, 600)
dens = kde.evaluate(grid)
print("integral        :",
      round(float(np.trapezoid(dens, grid)), 6))`,
        },
        {
          kind: "text",
          text: "Every claim checks out: the Scott factor is exactly n^(-1/5) = 0.582 for fifteen points, the bandwidth is that factor times the sample SD, and the estimated curve integrates to 1 (0.999996 — it is itself a distribution, which is why violin widths and density histograms speak the same units). Two practical consequences. First, `bw_method` accepts a scalar to override Scott — the honest knob when a violin looks over- or under-smoothed (mp-23's lesson in a new costume). Second, the violin body spans exactly the observed data range — matplotlib evaluates the KDE on a grid from the minimum to the maximum, so do not read tail probability beyond the last data point into a violin.",
        },
        {
          kind: "plotDoc",
          name: "ax.violinplot",
          purpose: "Draw mirrored kernel-density outlines per group — the shape-aware sibling of the box plot.",
          signature: "Axes.violinplot(dataset, positions=None, vert=True, widths=0.5, showmeans=False, showextrema=True, showmedians=False, quantiles=None, points=100, bw_method=None)",
          purposeDetail:
            "Each group's data becomes a smooth density via matplotlib's own mlab.GaussianKDE (no SciPy required), evaluated at `points` positions across the group's data range and drawn as a filled, mirrored polygon. Scott's rule (bandwidth factor n^(-1/5) x SD) chooses smoothing by default; bw_method overrides it with a scalar or the name 'silverman'. Extrema, median and mean markers can be layered on, so a violin can carry the box plot's numbers INSIDE the shape.",
          params: [
            { name: "dataset", type: "sequence of array-likes", required: true, description: "One array of values per violin, in draw order." },
            { name: "positions", type: "array-like", description: "Where each violin sits on the categorical axis (defaults 1..n) — pair with widths for grouped or spaced layouts." },
            { name: "widths", type: "scalar or sequence", description: "Maximum violin width in categorical units; the density is scaled to this, so widths compare WITHIN a figure only when you keep them equal." },
            { name: "showmeans", type: "bool", description: "Mark each group's mean with a dot — the skewness read against showmedians." },
            { name: "showmedians", type: "bool", description: "Mark medians with a line — usually worth keeping on, since the density's visual 'middle' is not the median." },
            { name: "showextrema", type: "bool", description: "Draw the min/max caps and the connecting bar (default True). Turning it off declutters when markers overlap the shape." },
            { name: "quantiles", type: "list of lists of floats in [0, 1]", description: "Mark arbitrary quantiles per violin, e.g. [[0.25, 0.5, 0.75]] draws the box plot's quartiles inside the violin." },
            { name: "points", type: "int, default 100", description: "Grid resolution of the density curve; the polygon carries about 2 x points vertices." },
            { name: "bw_method", type: "str or scalar", description: "The smoothing decision: None = Scott's rule (n^(-1/5)), 'silverman' for the similar classic, or a scalar factor multiplying the SD. Smaller = wigglier." },
          ],
          returns: { type: "dict", description: "Keys 'bodies' (the filled PolyCollections), 'cbars', 'cmins', 'cmaxes' (extrema bar and caps), plus 'cmedians'/'cmeans' when requested. Read vertex data from bodies[i].get_paths()[0].vertices." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

colombo = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71,
                    56, 44, 59, 67, 51, 48])
kandy = np.array([38, 29, 41, 33, 27, 36, 44, 31, 25,
                  39, 34, 28, 42, 30, 37])

fig, ax = plt.subplots(figsize=(5, 4))
vp = ax.violinplot([colombo, kandy], showmedians=True)
verts = vp["bodies"][0].get_paths()[0].vertices
print("violins:", len(vp["bodies"]))
print("body 0 spans y:",
      round(float(verts[:, 1].min()), 1), "to",
      round(float(verts[:, 1].max()), 1))
print("data spans y :", colombo.min(), "to", colombo.max())`,
          exampleOutput: `violins: 2
body 0 spans y: 44.0 to 71.0
data spans y : 44 to 71`,
          commonMistakes: [
            { mistake: "Reading violin WIDTH as 'how many points' directly.", why: "Width is density, scaled to the widths parameter — the AREA comparison is what carries shape, and absolute widths never carry counts.", fix: "Compare shapes within one figure with equal widths; report group sizes (n) separately, e.g. in the tick label." },
            { mistake: "Letting one extreme outlier stretch every violin.", why: "The density grid spans each group's own min-to-max, so a single wild point makes that violin long and thin and squeezes the interesting structure.", fix: "Check fliers first (the box plot's rule), or cap the axis; state what you did. Do not silently delete data." },
            { mistake: "Forgetting bw_method is the bin-width decision reborn.", why: "An over-smoothed violin can erase a real second mode exactly like wide histogram bins did in mp-23.", fix: "Look at more than one bandwidth (e.g. bw_method=0.3 vs None) before naming a shape; the same discipline as bin-width due diligence." },
          ],
          related: [
            { name: "ax.boxplot", relation: "The five-number summary version; the two are complementary and often drawn side by side." },
            { name: "matplotlib.mlab.GaussianKDE", relation: "The estimator itself — callable directly when you want the density numbers, not the drawing." },
            { name: "ax.fill_between", relation: "Draws a manual mirrored density when you need full control (mp-27 builds one by hand)." },
          ],
          applications: [
            "Comparing distribution SHAPES across groups — the bimodality detector box plots lack",
            "Medium-n data (roughly 20-500 points) where histograms per group would crowd",
            "Explaining a clustering or mixture result: show the densities that made the clusters",
          ],
          notes: "The KDE machinery is matplotlib's own mlab.GaussianKDE — no SciPy install is needed, and the same code runs in the browser playground. A group of constant values (zero variance) gets a graceful flat-line violin by design.",
        },
        {
          kind: "plotViz",
          mode: "boxplot",
          title: "The five-number explorer: one dataset, every rule visible",
          caption: "Choose a dataset, then drag the whisker rule k and watch fences, whisker ends and fliers recompute from the raw values. The readout prints exactly the numbers matplotlib would draw.",
          datasets: [
            { label: "Colombo (symmetric)", values: [52, 61, 58, 47, 66, 54, 49, 63, 71, 56, 44, 59, 67, 51, 48], note: "Roughly symmetric: mean marker and median line almost coincide, whiskers of similar length, no fliers." },
            { label: "Revenue (right-skewed)", values: [18, 22, 25, 27, 31, 34, 36, 39, 45, 58, 72, 96], note: "Right-skewed: the mean marker sits above the median line, and the upper whisker is long — the mp-23 revenue sample in box form." },
            { label: "Market day (bimodal)", values: [8, 10, 12, 14, 16, 18, 20, 22, 34, 36, 38, 40, 42, 44, 46, 48], note: "The trap: a perfectly ordinary-looking box over two crowds. Shape is invisible in five numbers." },
            { label: "One bad sensor day", values: [52, 61, 58, 47, 66, 54, 49, 63, 71, 56, 250], note: "One flier at 250. Watch the mean marker leap toward it while the median barely moves — the robustness of quartiles, live." },
          ],
          whiskerK: 1.5,
        },
        {
          kind: "text",
          text: "Use the explorer the way you would use a sandbox: select *One bad sensor day* and watch two things at once — the flier appears beyond the fence, and the mean marker (if you show it) jumps toward the outlier while the median stays put. That contrast IS the whole argument for medians on skewed data. Then select *Market day (bimodal)* and confirm the mp-24 warning: nothing in the box betrays the two crowds. Every number in the readout is computed from the values you see — the same arithmetic the code blocks verified against matplotlib.",
        },
        {
          kind: "tryIt",
          title: "Box plot with labels, read back",
          task: "Draw one figure with box plots of the Galle and Jaffna daily samples (given below), labeled, with mean markers shown. Then read back from the returned dictionary: each group's median, mean, and the number of flier points. Compute the same numbers with numpy and print a final line stating whether drawn and computed agree.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

galle = np.array([45, 52, 48, 39, 57, 43, 50, 55, 41, 46,
                  58, 44, 49, 53, 42])
jaffna = np.array([21, 15, 27, 19, 24, 31, 17, 22, 28, 16,
                   25, 20, 30, 18, 23])

# TODO 1: ax.boxplot with labels=["Galle", "Jaffna"],
#         showmeans=True
# TODO 2: read back medians, means, flier counts from bp
# TODO 3: compute the same with np.median / .mean()
# TODO 4: print one agreement line

print("done")`,
        },
      ],
      quiz: [
        {
          id: "mp-24-q1",
          prompt: "In a box plot, where exactly does the top whisker end?",
          options: [
            { text: "At the maximum of the dataset", correct: false, feedback: "Only if the maximum is inside the fence — otherwise that point is a flier." },
            { text: "At Q3 + 1.5 * IQR exactly", correct: false, feedback: "Fences fall between data points almost always; whiskers end on actual values." },
            { text: "At the largest data value that is still at or below Q3 + 1.5 * IQR", correct: true, feedback: "Right: the whisker snaps to a DATA point inside the fence — the fence itself is just a rule for finding it." },
            { text: "At the 95th percentile", correct: false, feedback: "That is a different (and legitimate) convention you can request with whis=(5, 95), not the default rule." },
          ],
          explanation: "Fences are arithmetic; whiskers are data. The whisker ends at the most extreme value inside its fence, and anything beyond becomes a flier.",
        },
        {
          id: "mp-24-q2",
          prompt: "Four distributions have identical five-number summaries but different shapes. Which chart would reveal the differences fastest?",
          options: [
            { text: "Four bar charts of the means", correct: false, feedback: "The means are probably also similar — bars of summaries compress even further." },
            { text: "Four box plots — the summaries are the truth", correct: false, feedback: "Identical summaries draw identical boxes; the differences are invisible by construction." },
            { text: "A violin plot (or the raw points) — density shape survives the compression that five numbers cannot carry", correct: true, feedback: "Correct: modality and tail behaviour live in the shape, which is exactly what violins draw and boxes discard." },
            { text: "A table of standard deviations", correct: false, feedback: "SD is one more summary number; two bimodal and unimodal sets can share it too." },
          ],
          explanation: "Five numbers describe location and spread, not shape. When shape could change the conclusion, draw the density or the points.",
        },
        {
          id: "mp-24-q3",
          prompt: "With n = 15 sorted values, numpy computes Q1 at position (n-1) * 0.25 = 3.5. What does 'linear' interpolation make Q1?",
          options: [
            { text: "The 5th sorted value, rounding up", correct: false, feedback: "That is method='higher'; the default splits the difference instead." },
            { text: "The 4th sorted value, rounding down", correct: false, feedback: "That is method='lower', not the default; numpy interpolates rather than rounds." },
            { text: "The average of the 4th and 5th sorted values — s[3] + 0.5 * (s[4] - s[3])", correct: true, feedback: "Exactly: halfway between the neighbours, which for adjacent values is their mean." },
            { text: "The median of the lower eight values", correct: false, feedback: "That is a different textbook definition (and a defensible one) — which is why stating the method matters." },
          ],
          explanation: "numpy's default percentile method interpolates linearly between order statistics; other software may round differently, so name the method when quartiles are load-bearing.",
        },
      ],
      terms: [
        { term: "five-number summary", definition: "Minimum, Q1, median, Q3, maximum — the complete ingredient list of a box plot." },
        { term: "interquartile range (IQR)", definition: "Q3 - Q1: the width of the middle half of the data; a robust spread measure and the box plot's box." },
        { term: "fences", definition: "The rule Q1 - 1.5*IQR and Q3 + 1.5*IQR; values beyond them are drawn as fliers. Tukey's convention." },
        { term: "flier", definition: "A data point beyond its fence, drawn as a dot — unusual by a written rule, not a judgement call." },
        { term: "kernel density estimate (KDE)", definition: "A smooth distribution estimate built by summing one small bump (kernel) per data point; the violin's body. Bandwidth is its bin-width decision." },
        { term: "Scott's rule", definition: "Default KDE bandwidth factor n^(-1/5) multiplied by the sample SD — more data slowly buys a narrower kernel." },
      ],
      mistakes: [
        { mistake: "Reading whisker ends as the fences.", why: "The fence is arithmetic on quartiles; the whisker snaps to the extreme DATA value inside it. Confusing them misstates both the rule and the data.", fix: "Print fences and whisker ends side by side (the lesson's code does) until the distinction is reflexive." },
        { mistake: "Trusting a box plot to show shape.", why: "Bimodal, uniform and skewed-tail distributions can share a box; the glyph simply does not encode modality.", fix: "Pair boxes with violins or jittered points whenever shape could matter — the three-panel comparison is the habit." },
        { mistake: "Hiding fliers with showfliers=False to 'clean up' the chart.", why: "Fliers are data failing a written rule; hiding them removes exactly the values a reader most needs to know about.", fix: "Keep fliers visible; if one is a documented error, say so in prose and show the exclusion honestly." },
      ],
      takeaways: [
        "A box plot is a five-number summary drawn to scale: box = IQR, line = median, whiskers = extreme data inside the 1.5-IQR fences, dots = fliers.",
        "Quartiles are interpolated, not plucked: pos = (n-1) * q/100 on the sorted data, then linear interpolation — state the method when it matters.",
        "Verify drawings with readbacks: the returned dict (boxes, whiskers, caps, medians, fliers, means) makes every drawn number measurable.",
        "Boxes hide shape; violins (KDE outlines) show it. Same data, side by side, is the honest default for group comparison.",
        "The violin's smoothing is Scott's rule — factor n^(-1/5) times SD — and it is the bin-width decision in a new costume: check more than one bandwidth before naming a shape.",
      ],
    },
    // ------------------------------------------------------------- mp-25
    {
      slug: "mp-25",
      title: "Error Bars and Confidence Intervals",
      minutes: 35,
      summary:
        "Show what the numbers do not know: standard deviation versus standard error versus a 95% confidence interval, computed honestly with ddof, z-multipliers and the sqrt(n) shrinkage; drawn with ax.errorbar on points and bars; read with the overlap trap in mind.",
      kind: "coding",
      objectives: [
        "Compute the standard deviation step by step, explain ddof=0 versus ddof=1 (population versus sample formula), and state which one every published number uses",
        "Derive the standard error of the mean as SD / sqrt(n), explain the sqrt(n) shrinkage, and say what question each of SD, SEM and 95% CI answers",
        "Build a 95% confidence interval as mean +/- 1.96 * SEM with the z-multiplier obtained from statistics.NormalDist, and explain the long-run coverage interpretation honestly",
        "Draw error bars with ax.errorbar and with the yerr of ax.bar, including asymmetric intervals, caps, colors and every-nth thinning",
        "Explain why overlapping 95% CIs do not rule out a real difference, and compute the confidence interval for a difference between two means",
      ],
      why: "Every number you have plotted so far was a fact about the data you have. Statistics asks the harder question: what would that number have been if you had collected different days, different customers, different weeks? Variability is the answer, and error bars are its grammar. But the grammar is almost universally misused, because three different quantities wear the same costume: the standard deviation describes the spread of the DATA, the standard error describes the uncertainty of the MEAN, and a 95% confidence interval is a statement about where the true mean plausibly sits. Drawing the wrong one silently changes your claim — SEM bars make differences look dramatic that SD bars would call ordinary. This lesson computes all three from the same sample, draws them side by side, and then covers the trap that catches even experienced analysts: judging significance by whether error bars overlap. By the end you will never draw an error bar without being able to say, out loud, what it represents.",
      blocks: [
        {
          kind: "text",
          text: "Chaya's weekly summary says the stand averaged 42.25 orders a day last week. A fair reader asks: averaged over WHICH days? A different twelve days would give a different average. **Variability within the sample** (how different days are from each other) and **uncertainty about the mean** (how different the average would be across redraws) are two different quantities, and the whole discipline of error bars is keeping them straight. The first is measured by the **standard deviation (SD)**; the second by the **standard error of the mean (SEM)**; and the most useful packaged form of the second is the **confidence interval (CI)**. Compute the SD from first principles on the 12-day sample:",
        },
        {
          kind: "code",
          title: "The standard deviation, squared deviations and all",
          output: `mean        : 42.25
first devs  : [-10.25, 2.75, -4.25, 8.75] ...
sum of sq   : 1156.25
divide by n-1: 105.1136
SD ddof=1   : 10.2525
np.std check: 10.2525
SD ddof=0   : 9.816`,
          code: `import numpy as np

daily = np.array([32, 45, 38, 51, 27, 60, 42, 48,
                  35, 55, 30, 44])
n = daily.size
mean = daily.mean()

dev = daily - mean
sq = dev ** 2
print("mean        :", mean)
print("first devs  :",
      [round(float(d), 2) for d in dev[:4]], "...")
print("sum of sq   :", round(float(sq.sum()), 4))
print("divide by n-1:", round(float(sq.sum() / (n - 1)), 4))
sd_sample = float(np.sqrt(sq.sum() / (n - 1)))
print("SD ddof=1   :", round(sd_sample, 4))
print("np.std check:", round(float(daily.std(ddof=1)), 4))
print("SD ddof=0   :", round(float(daily.std(ddof=0)), 4))`,
        },
        {
          kind: "text",
          text: "Read the recipe off the code: deviations from the mean, squared (which kills the sign and punishes big misses), summed, divided, square-rooted back to the data's units. The one decision hiding inside is the divisor. Dividing by `n` gives the *population* formula — right when your data IS the whole population. Dividing by `n - 1` (**ddof=1**, the sample formula, numpy's non-default) gives an unbiased estimate of the population variance from a sample: you lose one degree of freedom because the deviations were measured from the sample's own mean, not the true one. On twelve days the difference is 10.25 versus 9.82 — about 4%, enough to matter in a margin. **The course's convention: ddof=1 unless the data is genuinely the whole population, and say which you used.**",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "The one question every error bar must answer",
          text: "Before drawing any interval, finish this sentence aloud: 'These bars show the ...' — spread of the data (SD), uncertainty of the mean (SEM), or a 95% confidence interval for the mean (CI). If you cannot finish the sentence, the reader has no chance.",
        },
        { kind: "heading", text: "SEM: the sqrt(n) shrinkage" },
        {
          kind: "text",
          text: "Here is the bridge between the two quantities, and it is one line of arithmetic: the standard error of the mean is `SEM = SD / sqrt(n)`. Why? Averaging cancels noise: individual days swing by the SD, but plus-and-minus swings partly cancel when you average twelve of them, so the AVERAGE swings by only SD / sqrt(12). More data shrinks the uncertainty of the mean — but slowly: to halve the SEM you must QUADRUPLE the sample. This is the single most quoted consequence in practical statistics (it is why doubling your data never feels as helpful as it should), and you can watch it happen:",
        },
        {
          kind: "code",
          title: "One sample, growing n: SD flat, SEM shrinking",
          output: `n       SD      SEM
   3   12.226    7.059
   6   11.268    4.600
  12   10.420    3.008
  24   10.693    2.183
  48   10.021    1.446
  96   10.289    1.050
to halve the SEM, multiply n by 4`,
          code: `import numpy as np

rng = np.random.default_rng(4)
pool = rng.normal(42, 10, 96)   # the "process"

print(f"{'n':>4} {'SD':>8} {'SEM':>8}")
for n in [3, 6, 12, 24, 48, 96]:
    sample = pool[:n]
    sd = sample.std(ddof=1)
    sem = sd / n ** 0.5
    print(f"{n:>4} {sd:>8.3f} {sem:>8.3f}")
print("to halve the SEM, multiply n by 4")`,
        },
        {
          kind: "text",
          text: "The SD column wanders around 10 (the true value) with no trend — more data does not make individual days less variable. The SEM column collapses: roughly halving each time n quadruples (3 to 12 to 48). Same data, same SD, opposite behaviours. That table is the entire reason SD bars and SEM bars look so different on the same chart, and why choosing between them is choosing what to claim.",
        },
        { kind: "heading", text: "The 95% confidence interval" },
        {
          kind: "text",
          text: "The CI packages the SEM into a range: **mean +/- z * SEM**, where z = 1.959964 is the point that leaves 95% of a standard normal between -z and +z. You do not need to memorize z: Python's standard library computes it exactly, and the same call gives any coverage you want:",
        },
        {
          kind: "code",
          title: "z from the standard library, then the CI end to end",
          output: `z for 95%: 1.959964
z for 99%: 2.575829
mean : 42.25  SEM: 2.9596
95% CI: 36.4492 to 48.0508
99% CI: 34.6265 to 49.8735`,
          code: `import numpy as np
from statistics import NormalDist

daily = np.array([32, 45, 38, 51, 27, 60, 42, 48,
                  35, 55, 30, 44])
n = daily.size
mean = daily.mean()
sem = daily.std(ddof=1) / n ** 0.5

z95 = NormalDist().inv_cdf(0.975)   # leaves 95% in the middle
z99 = NormalDist().inv_cdf(0.995)   # leaves 99% in the middle
print("z for 95%:", round(z95, 6))
print("z for 99%:", round(z99, 6))
print("mean :", round(mean, 4), " SEM:", round(sem, 4))
print("95% CI:", round(mean - z95 * sem, 4), "to",
      round(mean + z95 * sem, 4))
print("99% CI:", round(mean - z99 * sem, 4), "to",
      round(mean + z99 * sem, 4))`,
        },
        {
          kind: "text",
          text: "Now the honest interpretation, because this is the most misread sentence in statistics. The 95% CI [36.4, 48.1] does NOT mean 'the probability that the true mean is inside is 95%' (the true mean is a fixed number, not a random one). It means: **the procedure** 'compute mean +/- 1.96 SEM' catches the true mean in 95 out of 100 hypothetical repeats of the whole experiment, and misses in 5. This particular interval either caught it or did not; you do not get to know which. Two more honest footnotes. First, the z-multiplier is the large-sample answer; with small n the exact multiplier comes from the t distribution and is slightly larger — the textbook values every statistician keeps taped to the monitor are 2.579 (df=4), 2.262 (df=9), 2.093 (df=19), 2.045 (df=29) for 95%; on our n=12 sample (df=11) the value is 2.201, which widens the interval by about 12%. Use z for simplicity when n is at least ~30, and say which multiplier you used. Second, the CI addresses the MEAN only — it says nothing about where individual days fall (that would be a prediction interval, roughly mean +/- z * SD, more than twice as wide on this data).",
        },
        {
          kind: "table",
          title: "Three quantities, one sample of 12 days",
          headers: ["Quantity", "Formula", "Value here", "Answers the question"],
          rows: [
            ["Standard deviation", "sqrt(sum sq dev / (n-1))", "10.25", "How much do individual days differ?"],
            ["Standard error of the mean", "SD / sqrt(n)", "2.96", "How uncertain is the average?"],
            ["95% CI for the mean", "mean +/- 1.96 * SEM", "[36.4, 48.1]", "Where would repeated averages settle?"],
            ["~95% prediction interval", "mean +/- 1.96 * SD", "[22.2, 62.3]", "Where might TOMORROW'S order land?"],
          ],
          caption: "Same data, four different claims. The bars you draw choose among them; the labels you write must say which.",
        },
        {
          kind: "plotDoc",
          name: "ax.errorbar",
          purpose: "Draw points or a line with attached uncertainty intervals — the generic error-bar machine.",
          signature: "Axes.errorbar(x, y, yerr=None, xerr=None, fmt='', ecolor=None, elinewidth=None, capsize=None, barsabove=False, lolims=False, uplims=False, xlolims=False, xuplims=False, errorevery=1, capthick=None, *, data=None, **kwargs)",
          purposeDetail:
            "errorbar is deliberately generic: yerr/xerr accept scalars (same bar everywhere), per-point arrays, or 2-by-n arrays for ASYMMETRIC intervals; fmt plots the central line and markers exactly like ax.plot; caps, colors and line widths style the intervals independently. It is the tool for the moment a chart admits its own uncertainty — points with CIs, weekly means with ranges, measurements with instrument error — and its container return lets you restyle every part afterwards.",
          params: [
            { name: "x, y", type: "array-like", required: true, description: "The central positions and values — the thing whose uncertainty you are drawing." },
            { name: "yerr / xerr", type: "scalar, (N,) or (2, N) array-like", description: "The interval half-widths. A scalar: same bar everywhere. Shape (N,): one per point. Shape (2, N): row 0 is the LOWER (minus) error, row 1 the UPPER (plus) — the asymmetric spelling.", example: "yerr=[[1, 2], [3, 4]]" },
            { name: "fmt", type: "str", description: "plot-style format for the central line: 'o' for markers only, 'o-' for markers plus line, '' (default) for a plain line — exactly the Part B vocabulary." },
            { name: "capsize", type: "float", description: "Width of the little end-caps in points. Caps are what make a bar readable as a RANGE rather than a whisker through the point." },
            { name: "ecolor / elinewidth / capthick", type: "color / float / float", description: "Style the interval machinery independently of the central line — the honest default is ecolor at reduced alpha so the data stays the hero." },
            { name: "barsabove", type: "bool", description: "Draw the interval artists ON TOP of the central markers instead of beneath them (z-order, not geometry)." },
            { name: "lolims / uplims (and x-versions)", type: "bool or array-like", description: "Mark bars that are one-sided: True replaces a bar with an arrowhead pointing AWAY from the limit — for values that are 'at least' or 'at most' this much." },
            { name: "errorevery", type: "int or (int, int)", description: "Draw only every k-th bar (or every bar offset by a stride) — the decluttering tool for dense x." },
          ],
          returns: { type: "ErrorbarContainer", description: "A 3-tuple-like container: [0] the central Line2D, [1] the tuple of cap Line2Ds, [2] the tuple of error-bar LineCollections. Index it like eb[0], or unpack for styling." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 9)
durian = np.array([120, 145, 139, 180, 205, 232, 210,
                   248])

fig, ax = plt.subplots(figsize=(6, 4))
eb = ax.errorbar(weeks, durian, yerr=8, fmt="o-",
                 capsize=4, color="#0f766e",
                 ecolor="#0f766e", elinewidth=1.4)
print("central line:", type(eb[0]).__name__)
print("caplines     :", len(eb[1]))
print("bar cols     :", len(eb[2]))
print("ydata        :", eb[0].get_ydata().tolist())`,
          exampleOutput: `central line: Line2D
caplines     : 2
bar cols     : 1
ydata        : [120, 145, 139, 180, 205, 232, 210, 248]`,
          commonMistakes: [
            { mistake: "Drawing SEM or CI bars but labelling them 'error bars' full stop.", why: "'Error bars' names a drawing style, not a quantity — SD, SEM and CI bars on the same data differ by sqrt(n) or more, and the reader cannot tell which claim you made.", fix: "Write the quantity into the label: 'error bars: 95% CI of the mean' — and in a caption, how it was computed." },
            { mistake: "Passing yerr with the wrong length.", why: "yerr must broadcast against y; a length-2 yerr against a length-3 y raises 'yerr (shape: (2,)) must be a scalar or a 1D or (2, n) array-like whose shape matches y (shape: (3,))' — the classic off-by-one after editing the data.", fix: "Build yerr FROM the data (e.g. 1.96 * sem per point), never by hand-typing a list." },
            { mistake: "Judging significance by eyeballing whether bars overlap.", why: "The overlap rule people imagine ('if 95% CIs overlap, no difference') is FALSE — the next code block computes a counterexample where separate CIs overlap yet the difference is solidly established.", fix: "Compute the CI of the DIFFERENCE (it uses a smaller standard error than the visual gap implies) instead of judging by eye." },
          ],
          related: [
            { name: "ax.bar(..., yerr=...)", relation: "The bar-chart spelling of the same idea — yerr, capsize and ecolor work identically on bars." },
            { name: "ax.fill_between", relation: "The continuous cousin: shaded bands instead of discrete bars for rolling uncertainty (Part K uses it for trends)." },
            { name: "statistics.NormalDist", relation: "The standard-library z-multiplier machine used to build every CI in this lesson." },
          ],
          applications: [
            "Means with 95% CIs — the default honest summary for comparing groups",
            "Measurement charts where each point carries instrument error, symmetric or not",
            "Dense series thinned with errorevery so the intervals stay readable",
          ],
        },
        {
          kind: "plotDemo",
          title: "Same means, three stories: SD bars, SEM bars, 95% CI bars",
          figureNote: "Three panels, identical weekly means (durian, mango, pineapple), identical y-axis — only the error bars change. Left: SD bars (spread of the weeks themselves, the tallest). Middle: SEM bars (uncertainty of each mean, shrunk by the sqrt of n). Right: 95% CI bars (about twice the SEM). Watch how the mango-pineapple comparison flips from 'overlapping masses' to 'almost separated' purely through the choice of quantity — the bars are honest in every panel; the choice is the claim.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from statistics import NormalDist

durian = np.array([120, 145, 139, 180, 205, 232, 210,
                   248])
mango = np.array([94, 110, 132, 128, 156, 149, 171, 188])
pineapple = np.array([155, 138, 176, 165, 199, 214,
                      208, 240])
groups = [durian, mango, pineapple]
names = ["durian", "mango", "pineapple"]
means = np.array([g.mean() for g in groups])
sds = np.array([g.std(ddof=1) for g in groups])
ns = np.array([g.size for g in groups])
sems = sds / np.sqrt(ns)
z = NormalDist().inv_cdf(0.975)

specs = [
    ("SD: spread of the weeks", sds),
    ("SEM: uncertainty of the mean", sems),
    ("95% CI: 1.96 x SEM", z * sems),
]
fig, axs = plt.subplots(1, 3, figsize=(10, 4),
                        sharey=True)
for ax, (title, errs) in zip(axs, specs):
    ax.bar(names, means, yerr=errs, capsize=5,
           color=["#0f766e", "#b45309", "#4338ca"],
           error_kw=dict(ecolor="#404040"))
    ax.set_title(title, fontsize=10)
axs[0].set_ylabel("weekly orders")
fig.suptitle("One dataset, three legitimate error bars")
print("means :", [round(float(m), 1) for m in means])
print("SD    :", [round(float(s), 2) for s in sds])
print("SEM   :", [round(float(s), 3) for s in sems])`,
        },
        {
          kind: "text",
          text: "Every panel is arithmetically honest — yet a reader comparing mango and pineapple walks away with three different impressions. SD bars say 'the distributions overlap heavily'; CI bars say 'the means are nearly resolved'. Neither is wrong; they answer different questions. The professional habit: **say the quantity in the title or legend, not 'error bars'**, and pick the quantity your sentence needs. If you are describing the data, draw SD. If you are arguing about means, draw the CI — and be able to defend the multiplier.",
        },
        { kind: "heading", text: "Asymmetric intervals and the difference CI" },
        {
          kind: "text",
          text: "Real intervals are often lopsided: a process that cannot go below zero, a skew that stretches one tail, a measurement floor. `yerr` accepts a `(2, N)` array — row 0 the minus side, row 1 the plus side — and draws each side honestly. More important still is the interval almost never drawn and almost always implied: the **CI of the difference between two means**. Its standard error combines both samples' uncertainties, `SE_diff = sqrt(s1^2/n1 + s2^2/n2)`, and it is SMALLER than the visual gap between the separate CIs suggests — which is exactly why eyeballing overlap misleads. Compute both on two weeks of order data:",
        },
        {
          kind: "code",
          title: "The overlap trap: separate CIs overlap, the difference does not",
          output: `week 1: mean 45.0  95% CI [44.348, 45.652]
week 2: mean 46.1  95% CI [45.448, 46.752]
separate CIs overlap?  True
difference: -1.1  SE: 0.471
95% CI of difference: [ -2.022 , -0.178 ]
difference CI excludes zero?  True`,
          code: `import numpy as np
from statistics import NormalDist

z = NormalDist().inv_cdf(0.975)
week1 = np.array([43.6, 45.2, 44.1, 46.5, 45.0, 43.8,
                  46.8, 44.4, 45.6, 43.4, 46.2, 45.4])
week2 = np.array([44.7, 46.3, 45.2, 47.6, 46.1, 44.9,
                  47.9, 45.5, 46.7, 44.5, 47.3, 46.5])

def ci(sample):
    m = sample.mean()
    sem = sample.std(ddof=1) / sample.size ** 0.5
    return m, sem, (m - z * sem, m + z * sem)

m1, sem1, ci1 = ci(week1)
m2, sem2, ci2 = ci(week2)
print("week 1: mean", round(m1, 3),
      " 95% CI", [round(float(v), 3) for v in ci1])
print("week 2: mean", round(m2, 3),
      " 95% CI", [round(float(v), 3) for v in ci2])
print("separate CIs overlap? ", ci1[1] > ci2[0])

se_diff = float(np.sqrt(sem1**2 + sem2**2))
diff = float(m1 - m2)
lo, hi = diff - z * se_diff, diff + z * se_diff
print("difference:", round(diff, 3),
      " SE:", round(se_diff, 3))
print("95% CI of difference: [", round(lo, 3), ",",
      round(hi, 3), "]")
print("difference CI excludes zero? ", lo > 0 or hi < 0)`,
        },
        {
          kind: "text",
          text: "Read that output twice — it is the most valuable trap in this course. The two separate 95% CIs overlap (week 1's upper end sits above week 2's lower end), the visual cue most people read as 'no real difference'. Yet the 95% CI of the difference is [-2.02, -0.18]: entirely below zero, a solid difference. The asymmetry exists because the difference's standard error pools uncertainty more efficiently than the eye's gap-measuring does. The honest rules: **non-overlapping 95% CIs imply a significant difference (and then some); overlapping ones decide nothing** — compute the difference's interval instead. And when you publish means, consider drawing the difference with its own CI in a second panel, so the comparison your reader wants is the one you actually computed.",
        },
        {
          kind: "plotDemo",
          title: "The trap drawn: two weeks, their CIs, and the difference that decides",
          figureNote: "Left panel: the two weekly means with 95% CI bars — the intervals overlap visibly around 45.5. Right panel: the DIFFERENCE (week 1 minus week 2) with its own 95% CI, drawn against a zero line — the interval sits entirely below zero, with the zero line marked in Part C's reference-line style. Two panels, one lesson: the comparison lives in the difference, not in the overlap.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from statistics import NormalDist

z = NormalDist().inv_cdf(0.975)
week1 = np.array([43.6, 45.2, 44.1, 46.5, 45.0, 43.8,
                  46.8, 44.4, 45.6, 43.4, 46.2, 45.4])
week2 = np.array([44.7, 46.3, 45.2, 47.6, 46.1, 44.9,
                  47.9, 45.5, 46.7, 44.5, 47.3, 46.5])
m1, m2 = week1.mean(), week2.mean()
sem1 = week1.std(ddof=1) / 12 ** 0.5
sem2 = week2.std(ddof=1) / 12 ** 0.5
se_d = float(np.sqrt(sem1**2 + sem2**2))
diff = float(m1 - m2)

fig, (ax_means, ax_diff) = plt.subplots(
    1, 2, figsize=(9, 4))
ax_means.errorbar(["week 1", "week 2"], [m1, m2],
                  yerr=[z * sem1, z * sem2], fmt="o",
                  capsize=6, color="#0f766e",
                  markersize=8)
ax_means.set_title("separate 95% CIs: they overlap")
ax_means.set_ylabel("mean daily orders")
ax_diff.errorbar(["difference"], [diff],
                 yerr=[z * se_d], fmt="D",
                 capsize=6, color="#b45309",
                 markersize=8)
ax_diff.axhline(0, color="#57534e", linestyle="--",
                linewidth=1)
ax_diff.set_title("CI of the difference: excludes 0")
print("overlap?", m1 + z * sem1 > m2 - z * sem2)
print("diff CI:", round(diff - z * se_d, 3), "to",
      round(diff + z * se_d, 3))`,
        },
        {
          kind: "tryIt",
          title: "Your own CI chart, multiplier stated",
          task: "Below are Galle's 15 daily orders. Compute the mean, the sample SD (ddof=1), the SEM, and the 95% CI using the z-multiplier from NormalDist().inv_cdf(0.975). Draw an errorbar chart of the single mean with its CI (capsize 6). Then print every number plus one honest sentence: which multiplier you used and what the interval claims.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from statistics import NormalDist

galle = np.array([45, 52, 48, 39, 57, 43, 50, 55, 41,
                  46, 58, 44, 49, 53, 42])

# TODO 1: mean, SD (ddof=1), SEM
# TODO 2: z via NormalDist().inv_cdf(0.975)
# TODO 3: draw the mean with its 95% CI (ax.errorbar)
# TODO 4: print mean, SD, SEM, CI bounds + your sentence

print("done")`,
        },
      ],
      quiz: [
        {
          id: "mp-25-q1",
          prompt: "You quadruple a sample from n = 25 to n = 100. What happens to the SD and the SEM?",
          options: [
            { text: "SD stays roughly the same (it describes the data's spread); SEM halves (it shrinks as 1/sqrt(n))", correct: true, feedback: "Exactly: averaging cancels noise, so the mean's uncertainty shrinks with sqrt(n) while individual variability does not shrink at all." },
            { text: "Both halve", correct: false, feedback: "The SD does not care about sample size — more days does not make days less variable." },
            { text: "SD halves; SEM stays", correct: false, feedback: "Precisely backwards: SD is size-stable, SEM is the one that shrinks." },
            { text: "Both stay the same", correct: false, feedback: "The SEM divides by sqrt(n); quadrupling n must halve it." },
          ],
          explanation: "SD describes the data (sample-size independent); SEM describes the mean (shrinks as SD / sqrt(n)). Quadruple the data, halve the uncertainty of the mean — never the spread.",
        },
        {
          id: "mp-25-q2",
          prompt: "A bar chart of weekly means shows error bars labelled simply 'error bars'. Why is that a problem?",
          options: [
            { text: "Error bars are never appropriate on bar charts", correct: false, feedback: "They are standard and useful — the sin is the unlabelled quantity, not the placement." },
            { text: "The label does not say which quantity is drawn — SD, SEM and 95% CI bars differ by large factors on the same data and support different conclusions", correct: true, feedback: "Right: the drawing style is identical, so only the label distinguishes a claim about spread from a claim about the mean's precision." },
            { text: "Bars must always be drawn one-sided", correct: false, feedback: "One-sided arrows are a special case for bounded values, not a rule." },
            { text: "It is fine; all error bars mean the same thing", correct: false, feedback: "They emphatically do not — this lesson's three-panel figure shows the same means telling three stories." },
          ],
          explanation: "Name the quantity in the title or legend ('95% CI of the mean') and be able to state how it was computed.",
        },
        {
          id: "mp-25-q3",
          prompt: "Two group means have overlapping 95% CIs. What can you conclude?",
          options: [
            { text: "A t-test must have failed", correct: false, feedback: "Test outcomes are separate computations; the visual alone decides nothing." },
            { text: "The groups are not significantly different", correct: false, feedback: "The most common misread — the difference can be established even when individual intervals overlap." },
            { text: "The groups are definitely different", correct: false, feedback: "Overlapping intervals cannot establish that either; the difference interval decides." },
            { text: "Nothing about significance either way — overlapping CIs do not rule out a real difference; compute the CI of the difference", correct: true, feedback: "Correct, and this lesson computed a live example: overlapping CIs with a difference interval entirely below zero." },
          ],
          explanation: "Non-overlapping 95% CIs imply a significant difference; overlapping ones imply nothing — the difference's own CI is the honest comparison.",
        },
      ],
      terms: [
        { term: "standard deviation (SD)", definition: "The typical distance of data values from their mean; computed with squared deviations, divided by n-1 (ddof=1) for a sample." },
        { term: "standard error of the mean (SEM)", definition: "SD / sqrt(n): how much the sample mean itself would vary across redraws of the experiment." },
        { term: "confidence interval (CI)", definition: "mean +/- multiplier x SEM — a range built by a procedure that catches the true mean in a stated fraction (e.g. 95%) of hypothetical repeats." },
        { term: "z-multiplier", definition: "The standard-normal quantile for the desired coverage: 1.959964... for 95%, from NormalDist().inv_cdf(0.975). Small samples use the slightly larger t values." },
        { term: "prediction interval", definition: "mean +/- multiplier x SD: where a future individual observation plausibly lands — much wider than a CI for the mean." },
        { term: "degrees of freedom (ddof)", definition: "The n - 1 lost by estimating the mean from the same data; the divisor that makes the sample variance unbiased for a sample." },
      ],
      mistakes: [
        { mistake: "Using ddof=0 (numpy's default) on a sample and calling it the sample SD.", why: "The population formula underestimates spread from samples — by about 4% at n=12 — and every downstream SEM and CI inherits the error.", fix: "Pass ddof=1 for samples, and state the choice; reserve ddof=0 for genuinely complete populations." },
        { mistake: "Reading a 95% CI as '95% probability the true mean is inside'.", why: "The true mean is fixed, not random; the 95% belongs to the PROCEDURE across hypothetical repeats, not to this one interval.", fix: "Say 'we are 95% confident the procedure produced an interval containing the mean' — or simply avoid the probability phrasing." },
        { mistake: "Drawing CIs on skewed, small samples without noting the approximation.", why: "The z-multiplier assumes roughly normal data or large n; on skewed data the interval can miss asymmetrically.", fix: "Report the sample size, consider the median + IQR instead (mp-24), and label the multiplier used." },
      ],
      takeaways: [
        "SD, SEM and CI are three different claims: spread of the data, uncertainty of the mean, and a plausible range for the mean — never draw one under another's name.",
        "SEM = SD / sqrt(n): uncertainty shrinks as the square root of effort; SD does not shrink at all.",
        "A 95% CI is mean +/- 1.96 x SEM (z from the standard library; t multipliers for small n), and its honest meaning is long-run coverage of the procedure.",
        "ax.errorbar and bar(..., yerr=...) draw any of these, with asymmetric (2, N) arrays for lopsided intervals — label the quantity in the chart.",
        "Overlapping 95% CIs decide nothing: the CI of the difference (SE = sqrt(s1^2/n1 + s2^2/n2)) is the comparison that counts, and it can exclude zero while the separate CIs overlap.",
      ],
    },
    // ------------------------------------------------------------- mp-26
    {
      slug: "mp-26",
      title: "Scatter with Regression Lines",
      minutes: 35,
      summary:
        "Describe a relationship numerically and draw it honestly: Pearson correlation computed by hand, the least-squares line fitted with np.polyfit, r-squared as the fraction of variance the line explains, and the discipline of drawing the line only where you have data.",
      kind: "coding",
      objectives: [
        "Compute the Pearson correlation coefficient r step by step (covariance over the product of SDs) and interpret its sign, magnitude and units-free scale",
        "Fit a least-squares line with np.polyfit, compute slope and intercept by hand from the summary formulas, and verify the two agree",
        "Compute r-squared as 1 - SSR/SST and explain it as the fraction of y's variance the line accounts for",
        "Draw a scatter plot with its fitted line over the OBSERVED x range only, with the fit's numbers in the legend",
        "Explain what correlation and regression do not prove: causation, curvilinear structure, and predictions outside the observed range",
      ],
      why: "Distribution charts ask 'what does ONE variable look like?' The equally common statistical question involves two: does the price of durian move its weekly orders? Do longer visits mean bigger baskets? Part B (mp-06) taught the scatter plot as a drawing; this lesson gives it its numerical voice. Correlation r compresses a relationship into one number between -1 and 1 — and it is the most misused number in applied statistics: quoted as a percentage, trusted with curved data, and read as causation. The regression line turns the relationship into a prediction formula, and its honesty rules are just as easy to break: the line drawn beyond the data implies knowledge you do not have. You will compute r and the slope by hand (each is three lines of arithmetic), verify them against numpy, draw the fit the way statisticians insist it be drawn, and meet the traps — extrapolation, outliers that steer the line, and the dataset that reminds you why you always LOOK at the scatter before trusting any summary: Part A's old friend, the Anscombe quartet.",
      blocks: [
        {
          kind: "text",
          text: "When Chaya raised durian prices over eight weeks, weekly orders fell. By how much, and how consistently? The scatter plot (mp-06) shows the pattern; two numbers summarize it. The **Pearson correlation coefficient r** measures how tightly the points hug a straight line: +1 is a perfect upward line, -1 perfect downward, 0 no linear structure. The **least-squares regression line** is the line itself, with a slope in meaningful units (orders per rupee) and an intercept. Together they answer the two questions every relationship chart invites: how strong, and in what direction? Correlation first, from its definition — covariance divided by the product of the standard deviations:",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "Correlation is standardized covariance",
          text: "Covariance says 'when x is above average, is y above average too?' — but its units are meaningless (rupee-orders). Dividing by both SDs cancels the units and clamps the result between -1 and 1. r is covariance with its units stripped and its volume normalized.",
        },
        {
          kind: "code",
          title: "r by hand on the price experiment, then np.corrcoef",
          output: `covariance : -986.5714
sd price   : 29.3939  sd orders: 34.3571
r manual   : -0.976911
r numpy    : -0.976911`,
          code: `import numpy as np

price = np.array([200, 212, 224, 236, 248, 260, 272, 284])
orders = np.array([245, 210, 214, 190, 188, 172, 158, 136])

x, y = price, orders
n = x.size
cov = float(np.sum((x - x.mean()) * (y - y.mean())) / (n - 1))
sx = x.std(ddof=1)
sy = y.std(ddof=1)
r_manual = cov / (sx * sy)
print("covariance :", round(cov, 4))
print("sd price   :", round(float(sx), 4),
      " sd orders:", round(float(sy), 4))
print("r manual   :", round(r_manual, 6))
print("r numpy    :",
      round(float(np.corrcoef(x, y)[0, 1]), 6))`,
        },
        {
          kind: "text",
          text: "The hand computation and `np.corrcoef` agree: r = -0.977. Interpreting it honestly takes three habits. **Sign before size**: negative means the line slopes down — price up, orders down. **Magnitude as tightness, not percentage**: -0.977 says the points sit very close to a straight line; it does NOT mean '97.7% related' (that claim belongs to r-squared, coming shortly, and even that is not a percentage of anything causal). **Units-free**: r would be identical whether prices were in rupees, dollars or yen — convenient for comparison, but it also means r alone cannot tell you the slope. A steep relationship and a shallow one can share an r. And the standing caution you have met in Part A and will meet again: **correlation is not causation** — a hidden third factor (season, promotion, weather) can move both price and orders.",
        },
        {
          kind: "plotDoc",
          name: "np.corrcoef",
          purpose: "Compute the Pearson correlation matrix between variables — r for every pairing at once.",
          signature: "np.corrcoef(x, y=None, rowvar=True, bias=<no value>, ddof=<no value>, *, dtype=None)",
          purposeDetail:
            "corrcoef normalizes covariance into the unit-free r, returning a symmetric matrix whose [i, j] entry is the correlation between row i and row j. With two 1-D arrays you get a 2x2 matrix and read [0, 1]. The matrix form earns its keep the moment a third variable joins: one call gives every pairwise correlation, the numerical heart of a scatter-matrix overview. The legacy bias/ddof arguments affect the normalization constant only; modern code can omit them.",
          params: [
            { name: "x", type: "array-like", required: true, description: "A 1-D variable, or a 2-D array where each ROW (rowvar=True) or column is a variable." },
            { name: "y", type: "array-like", description: "An optional second variable; np.corrcoef(x, y) stacks them and returns their 2x2 matrix." },
            { name: "rowvar", type: "bool", description: "If True (default), each row of a 2-D x is a variable; False reads variables down columns — the pandas habit." },
          ],
          returns: { type: "ndarray", description: "The symmetric correlation matrix, ones on the diagonal, r values (each in [-1, 1]) off it." },
          example: `import numpy as np

price = np.array([200, 212, 224, 236, 248, 260, 272, 284])
orders = np.array([245, 210, 214, 190, 188, 172, 158, 136])
weeks = np.arange(1, 9)

r = np.corrcoef([price, orders, weeks])
print("shape:", r.shape)
print("r(price, orders):", round(float(r[0, 1]), 4))
print("r(price, weeks) :", round(float(r[0, 2]), 4))`,
          exampleOutput: `shape: (3, 3)
r(price, orders): -0.9769
r(price, weeks) : 1.0`,
          commonMistakes: [
            { mistake: "Quoting r as a percentage ('97.7% correlated').", why: "r is a signed, unit-free tightness measure in [-1, 1]; calling it a percentage misstates it and primes the causation misread.", fix: "Quote r plain and signed; if you want the 'fraction of variance' story, compute r-squared and name it as such." },
            { mistake: "Trusting r on visibly curved data.", why: "r measures LINEAR association only; a perfect parabola can have r near 0 while the relationship is exact.", fix: "Always look at the scatter first — the discipline Part A's Anscombe quartet exists to teach." },
            { mistake: "Reading [0, 0] or forgetting the matrix layout.", why: "The diagonal is always 1.0 (a variable with itself), and row/column indexing flips with rowvar.", fix: "With two variables read [0, 1]; with pandas-style column data pass rowvar=False and index consciously." },
          ],
          related: [
            { name: "np.cov", relation: "The raw-material matrix underneath: covariance, unnormalized. r = cov / (sd_x * sd_y)." },
            { name: "np.polyfit", relation: "The line that r describes: slope and intercept for the linear relationship." },
            { name: "ax.scatter", relation: "The picture both numbers summarize — always draw it before quoting either." },
          ],
          applications: [
            "Sanity-checking any claimed relationship before modelling it",
            "Scatter-matrix overviews: every pairwise r in one call when exploring several columns",
            "Feature screening: which numeric inputs move with the target (a hint, never a verdict)",
          ],
        },
        { kind: "heading", text: "The least-squares line" },
        {
          kind: "text",
          text: "The regression line answers the question r cannot: *how many* orders change per rupee? The **least-squares** line is the one minimizing the sum of squared vertical misses (residuals). Its formulas are two lines of arithmetic on the summaries you already compute: `slope = r * sy / sx` (equivalently covariance over variance of x) and `intercept = y_mean - slope * x_mean`. Note the first form's honest meaning: the slope IS the correlation, rescaled from standardized units back into orders-per-rupee. Compute both, then verify against `np.polyfit`:",
        },
        {
          kind: "code",
          title: "Slope and intercept by hand, verified with np.polyfit",
          output: `slope manual    : -1.141865  orders per rupee
intercept manual: 465.456349
slope polyfit   : -1.141865
intercept polyfit: 465.456349
agree: True`,
          code: `import numpy as np

price = np.array([200, 212, 224, 236, 248, 260, 272, 284])
orders = np.array([245, 210, 214, 190, 188, 172, 158, 136])
x, y = price, orders

r = float(np.corrcoef(x, y)[0, 1])
slope_manual = r * y.std(ddof=1) / x.std(ddof=1)
intercept_manual = y.mean() - slope_manual * x.mean()
print("slope manual    :", round(slope_manual, 6),
      " orders per rupee")
print("intercept manual:", round(intercept_manual, 6))

slope, intercept = np.polyfit(x, y, 1)
print("slope polyfit   :", round(float(slope), 6))
print("intercept polyfit:", round(float(intercept), 6))
print("agree:",
      abs(slope - slope_manual) < 1e-9
      and abs(intercept - intercept_manual) < 1e-9)`,
        },
        {
          kind: "text",
          text: "Both roads land on the same line: slope about -1.14 orders per rupee, intercept about 465. In plain English: each additional rupee on the price is associated with about 1.14 fewer weekly orders across this experiment's range. The intercept (orders at a price of zero) is 465 — a number with no business meaning (a free durian week has no queue of 465 orders coming from this linear model), which is the first hint of the drawing discipline below: **the line is a description of the observed range, not a law of nature.**",
        },
        {
          kind: "plotDoc",
          name: "np.polyfit",
          purpose: "Fit a polynomial of any degree by least squares — degree 1 is the regression line.",
          signature: "np.polyfit(x, y, deg, rcond=None, full=False, w=None, cov=False)",
          purposeDetail:
            "polyfit is the numeric engine of linear (and polynomial) trend drawing: it returns the polynomial's coefficients highest-power first, ready to evaluate with np.polyval or to plot over a chosen x grid. Degree 1 gives slope and intercept; degree 2+ curves are available but belong to later parts of your statistics education. With cov=True it also returns the covariance matrix of the coefficients — the raw material for the fit's own error bars (mp-25 thinking applied to the slope).",
          params: [
            { name: "x, y", type: "array-like", required: true, description: "The paired observations. Lengths must match exactly, or the call raises 'expected x and y to have same length'." },
            { name: "deg", type: "int", required: true, description: "Polynomial degree. 1 = straight line (slope, intercept); the workhorse of this lesson." },
            { name: "w", type: "array-like", description: "Per-point weights for weighted least squares — e.g. inverse measurement variance, when some points deserve more trust." },
            { name: "cov", type: "bool or 'unscaled'", description: "Also return the coefficient covariance matrix (and let the fit report the residual count) — say cov=True and read the slope's standard error from its diagonal." },
          ],
          returns: { type: "ndarray (or tuple with cov=True)", description: "Coefficients, highest degree first: for deg=1, [slope, intercept]. With cov=True, adds the covariance matrix of those coefficients." },
          example: `import numpy as np

price = np.array([200, 212, 224, 236, 248, 260, 272, 284])
orders = np.array([245, 210, 214, 190, 188, 172, 158, 136])

slope, intercept = np.polyfit(price, orders, 1)
at_230 = slope * 230 + intercept   # inside observed range
at_350 = slope * 350 + intercept   # outside observed range
print("slope    :", round(float(slope), 4))
print("orders at 230 (interp):", round(float(at_230), 2))
print("orders at 350 (extrap):", round(float(at_350), 2))
print("observed price range:", price.min(), "to", price.max())`,
          exampleOutput: `slope    : -1.1419
orders at 230 (interp): 202.83
orders at 350 (extrap): 65.8
observed price range: 200 to 284`,
          commonMistakes: [
            { mistake: "Evaluating the fit outside the observed x range.", why: "Nothing in the math stops the line at the data's edge — but the relationship has only been OBSERVED there, and curvature invisible in-range can dominate beyond it.", fix: "Draw and evaluate the line only over [x.min(), x.max()]; if you must extrapolate, label it as such in words." },
            { mistake: "Mismatched x and y lengths.", why: "polyfit raises 'TypeError: expected x and y to have same length' — typically after dropping a missing value from one array only.", fix: "Filter both arrays with the same boolean mask before fitting." },
            { mistake: "Fitting a line to a curve because r looked strong.", why: "A high r can coexist with systematic curvature; the residuals then bend, and predictions are biased in the middle.", fix: "Plot the scatter AND the residuals before trusting any summary (Anscombe's lesson, Part A)." },
          ],
          related: [
            { name: "np.polyval", relation: "Evaluates the fitted coefficients at any x — the companion call for drawing the line." },
            { name: "np.corrcoef", relation: "The unit-free summary of the same relationship; slope = r * sy / sx." },
            { name: "ax.plot", relation: "How the fit is drawn: a two-point (or grid) line over the observed range only." },
          ],
          applications: [
            "Trend lines on scatters, with slope reported in real units",
            "Calibration curves: sensor reading to true value",
            "Quick forecasts INSIDE the observed range, with the caveat stated",
          ],
        },
        { kind: "heading", text: "r-squared: the fraction the line accounts for" },
        {
          kind: "text",
          text: "Squares add up the story. Call **SST** the total sum of squares — the squared deviations of y from its mean, the variance r works with. Call **SSR** the residual sum of squares — the squared vertical misses from the fitted line. Then `r_squared = 1 - SSR / SST`: the fraction of y's variance the line leaves UNEXPLAINED, subtracted from 1. If the line fits perfectly, SSR is 0 and r² is 1; if the line explains nothing, SSR equals SST and r² is 0. For a straight line on one x, r² is exactly the square of r — a mathematical identity worth verifying rather than trusting, because the two computations travel different arithmetic roads:",
        },
        {
          kind: "code",
          title: "r-squared two ways, residuals printed",
          output: `SSR: 377.1548  SST: 8262.875
r2 from sums  : 0.9543555
r squared     : 0.9543555
residuals     : [7.92, -13.38, 4.32, -5.98, 5.73, 3.43, 3.13, -5.17]`,
          code: `import numpy as np

price = np.array([200, 212, 224, 236, 248, 260, 272, 284])
orders = np.array([245, 210, 214, 190, 188, 172, 158, 136])
x, y = price, orders

slope, intercept = np.polyfit(x, y, 1)
pred = slope * x + intercept
residuals = y - pred
ssr = float(np.sum(residuals ** 2))
sst = float(np.sum((y - y.mean()) ** 2))
r2_from_sums = 1 - ssr / sst
r = float(np.corrcoef(x, y)[0, 1])
print("SSR:", round(ssr, 4), " SST:", round(sst, 4))
print("r2 from sums  :", round(r2_from_sums, 8))
print("r squared     :", round(r * r, 8))
print("residuals     :",
      [round(float(v), 2) for v in residuals])`,
        },
        {
          kind: "text",
          text: "The two r² values agree to seven decimal places (the last-digit wobble is float arithmetic, not statistics). Read the residuals too — each is that week's actual orders minus the line's guess, the same 'deviation' idea the SD was built on. Here r² = 0.954: about 95% of the week-to-week variance in orders travels with price through this line, and 5% is everything else — weather, festivals, stock. The honest phrasing is 'describes' or 'accounts for', never 'explains' in the causal sense, and never as a percentage of causation.",
        },
        {
          kind: "plotDemo",
          title: "The price experiment, drawn honestly",
          figureNote: "Left: the eight (price, orders) weeks as dark points with the fitted line drawn ONLY across the observed price range 200-284 — the line's endpoints stop exactly at the data's edge, and the legend carries the fit's numbers (slope in orders per rupee, r, and r-squared). Right: the same fit with the line naively extended across the whole axis (to price 350) — the extrapolated segment shows the order count plunging below 66, a number the experiment never observed; the dashed vertical lines mark the observed-range boundary. Two panels, one discipline.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

price = np.array([200, 212, 224, 236, 248, 260, 272, 284])
orders = np.array([245, 210, 214, 190, 188, 172, 158, 136])
slope, intercept = np.polyfit(price, orders, 1)
r = float(np.corrcoef(price, orders)[0, 1])

fig, (ax_ok, ax_bad) = plt.subplots(1, 2,
                                    figsize=(10, 4.5))
# honest: line over the observed range only
xs = np.linspace(price.min(), price.max(), 100)
ax_ok.scatter(price, orders, s=55, color="#0f766e",
              zorder=3)
ax_ok.plot(xs, slope * xs + intercept, color="#b45309",
           linewidth=2,
           label=f"fit: {slope:.2f} orders/rupee")
ax_ok.set_title("the line lives where the data lives")
ax_ok.legend()
ax_ok.set_xlabel("price (LKR per kg)")
ax_ok.set_ylabel("weekly orders")

# the extrapolation trap, drawn
xs_wide = np.linspace(150, 350, 200)
ax_bad.scatter(price, orders, s=55, color="#0f766e",
               zorder=3)
ax_bad.plot(xs_wide, slope * xs_wide + intercept,
            color="#b45309", linewidth=2)
ax_bad.axvline(price.min(), color="#57534e",
               linestyle="--", linewidth=1)
ax_bad.axvline(price.max(), color="#57534e",
               linestyle="--", linewidth=1)
ax_bad.set_title("extended past the evidence")
print("r   :", round(r, 4))
print("r2  :", round(r * r, 4))
print("fit at price 350 (never observed):",
      round(float(slope * 350 + intercept), 1))`,
        },
        {
          kind: "text",
          text: "The right panel is not a straw man — every plotting library will happily draw that line to the axis edges, and the printout shows what it claims there: 65.8 weekly orders at a price of 350, a price the experiment never tested. Maybe the relationship holds there; maybe demand collapses or saturates. The line cannot know, and honesty is simply refusing to draw what you have not observed. When a reader genuinely needs a value beyond the range, compute it, print it, and label it EXTRAPOLATION in words — as this lesson's code does.",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "Anscombe, one more time",
          text: "Part A introduced the quartet; regression is where its warning bites hardest. Four datasets, identical r, identical fitted line — one of them a clean line, one curved, one with a point that steers the whole fit, one almost empty of information. The summary numbers are identical; the pictures are not. Fit numbers from a scatter you have not looked at are numbers you cannot defend.",
        },
        {
          kind: "tryIt",
          title: "Fit the mango experiment",
          task: "Below are eight weeks of mango prices and orders. Compute r, fit the line with np.polyfit, compute r-squared BOTH ways (1 - SSR/SST and r*r), and draw a scatter with the fitted line over the observed range only. Print every number, including the residuals, rounded to 2 decimals.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

mango_price = np.array([180, 186, 192, 199, 205, 212,
                        218, 225])
mango_orders = np.array([201, 195, 188, 190, 176, 171,
                         164, 158])

# TODO 1: r via np.corrcoef
# TODO 2: slope, intercept via np.polyfit
# TODO 3: r2 both ways
# TODO 4: scatter + line over the observed range only

print("done")`,
        },
      ],
      quiz: [
        {
          id: "mp-26-q1",
          prompt: "A report says 'price and orders are -97.7% correlated'. What is wrong?",
          options: [
            { text: "Nothing; -97.7% just means -0.977", correct: false, feedback: "Numerically convertible, rhetorically misleading — the percent sign invents a base (percent of WHAT?) that r does not have." },
            { text: "r is not a percentage: -0.977 is a signed, unit-free tightness measure in [-1, 1], and quoting it as a percentage misstates both its scale and its meaning", correct: true, feedback: "Right: r = -0.977 here. The percentage-flavoured claim belongs to r-squared, and even that is 'fraction of variance described', not 'percent related'." },
            { text: "The sign should be positive for price and orders", correct: false, feedback: "The sign is correct (higher price, lower orders); the unit is the problem." },
            { text: "Correlation cannot be negative", correct: false, feedback: "It ranges over [-1, 1]; negative values are downward lines, perfectly ordinary." },
          ],
          explanation: "Quote r as a plain signed number in [-1, 1]; reserve percentage-flavoured language for r-squared, correctly phrased as a fraction of variance described.",
        },
        {
          id: "mp-26-q2",
          prompt: "You fit orders = a * price + b over prices 200 to 284 and want yesterday's expected orders at price 350. What is the honest move?",
          options: [
            { text: "Extend the fit's x range and let the chart show it", correct: false, feedback: "Drawing it is exactly the silent version of the claim — the chart asserts what the data never observed." },
            { text: "Just report the number from the line; least squares guarantees it", correct: false, feedback: "Least squares guarantees the best LINE over the observed range — it makes no promise about unobserved prices." },
            { text: "Refuse to compute it at all, ever", correct: false, feedback: "Overly strict: computing and clearly labelling an extrapolation is legitimate professional practice; presenting it as a fact is not." },
            { text: "Compute the value from the fit, but present it as an extrapolation in words — the relationship was never observed above 284", correct: true, feedback: "Exactly: the arithmetic is allowed; the honesty is in the label. Beyond the range, curvature can dominate invisibly." },
          ],
          explanation: "Draw and quote the line inside the observed range; extrapolate only with an explicit, written warning.",
        },
        {
          id: "mp-26-q3",
          prompt: "r-squared = 0.95 for the price-orders line. Which sentence is honest?",
          options: [
            { text: "About 95% of the week-to-week variance in orders is described by the linear relationship with price", correct: true, feedback: "Correct phrasing: variance described, no causation claimed, scope limited to the linear fit on this data." },
            { text: "Price causes 95% of orders", correct: false, feedback: "Causation is not established by fitting; hidden factors can move both." },
            { text: "95% of the predictions will be right", correct: false, feedback: "r-squared says nothing about individual prediction accuracy in percentage-of-prediction terms." },
            { text: "The line explains 95% of the data points", correct: false, feedback: "It is a fraction of VARIANCE, not a fraction of points; no count of points is implied." },
          ],
          explanation: "r-squared is the fraction of y's variance the line accounts for: 1 - SSR/SST. 'Describes the variance' — never 'causes', never a count of points.",
        },
      ],
      terms: [
        { term: "Pearson correlation (r)", definition: "Covariance divided by the product of SDs: a unit-free measure of LINEAR association in [-1, 1]." },
        { term: "covariance", definition: "The average product of deviations from the means: do x-high and y-high coincide? Units are x-times-y, hence the normalization into r." },
        { term: "least-squares line", definition: "The line minimizing the sum of squared vertical residuals; slope = r * sy / sx, intercept = y_mean - slope * x_mean." },
        { term: "residual", definition: "Observed y minus the fit's predicted y at the same x — the part the line missed." },
        { term: "r-squared", definition: "1 - SSR/SST: the fraction of y's variance the fit accounts for; for a single straight line, exactly r squared." },
        { term: "extrapolation", definition: "Evaluating a fit outside the observed x range — arithmetically possible, observationally unsupported, and always to be labelled in words." },
      ],
      mistakes: [
        { mistake: "Quoting r as a percentage or as proof of causation.", why: "r is unit-free tightness of a LINEAR pattern; percentages imply a base that does not exist and correlation never establishes direction of cause.", fix: "Report r signed and plain; let r-squared carry the fraction-of-variance story; reserve causal language for designed experiments." },
        { mistake: "Drawing the regression line across the whole axis.", why: "The library extends it mechanically; the reader sees confident predictions at prices never tested.", fix: "Evaluate the fit on np.linspace(x.min(), x.max()) only — a two-line discipline the lesson's demo shows both ways." },
        { mistake: "Fitting without looking at the scatter.", why: "Curvature, clusters and single steering outliers can hide inside a strong r — Anscombe's four datasets share one r and one line.", fix: "Scatter first, always; then residuals if the fit will be used for anything consequential." },
      ],
      takeaways: [
        "r = covariance / (sd_x * sd_y): sign gives direction, magnitude gives tightness of the LINEAR relationship, and units cancel entirely.",
        "The least-squares line: slope = r * sy / sx (orders per rupee — real units), intercept = mean of y minus slope times mean of x; np.polyfit(x, y, 1) agrees to the last digit.",
        "r-squared = 1 - SSR/SST is the fraction of variance the line accounts for — computed both ways in this lesson, agreeing to 7 decimals.",
        "Draw the fit only over the observed x range; extrapolate only in words, labelled.",
        "Scatter before summary, always: the same r and line can describe four different stories (Anscombe, Part A).",
      ],
    },
    // ------------------------------------------------------------- mp-27
    {
      slug: "mp-27",
      title: "Comparing Groups Honestly",
      minutes: 35,
      summary:
        "Put the part's tools to work on the discipline that names it: shared rulers and shared bins, disclosed sample sizes, effect sizes with confidence intervals, the ECDF that hides nothing, and the Kolmogorov-Smirnov distance as an honest summary of how far two distributions sit.",
      kind: "coding",
      objectives: [
        "Assemble the honesty checklist for any group comparison: shared scales, shared binning, disclosed n, stated summaries, intervals on the comparisons",
        "Draw multiple ECDFs on one shared axis, construct one by hand from sorted data and ranks, and read vertical gaps between curves as distribution differences",
        "Compute the Kolmogorov-Smirnov distance between two samples as the maximum vertical gap between their ECDFs",
        "Compose a multi-group statistical figure using Part E's layout discipline and Part D's color discipline",
        "Choose the right comparison chart for sample size and question: density overlays, box/violin pairs, ECDFs, and means with difference CIs",
      ],
      why: "Every tool in this part exists for this lesson's question: do these groups differ, and by how much? It is also where chart choices go quietly dishonest. Histograms drawn with different bins imply different shapes; axes with different scales imply different gaps; hidden sample sizes make three points look like thirty; error bars omitted from a mean comparison turn noise into a verdict. This lesson assembles the honesty checklist, then adds the one chart that sidesteps every binning decision entirely: the empirical cumulative distribution function, the ECDF, where every observation is visible and the comparison is a vertical gap you can measure. It closes with the Kolmogorov-Smirnov distance — a single, honest number for 'how far apart are these distributions' — and a composed figure that uses Parts C, D, E and F together: the full stack, one comparison, no tricks. This is the capstone discipline of statistical visualization: same rules, every chart, and every claim printed with its evidence.",
      blocks: [
        {
          kind: "text",
          text: "Comparison is where statistics earns its keep — and where visualization most often cheats without meaning to. Durian Delight runs four cities; the board wants to know which differ. The honest answer is a *discipline*, not a chart type, and it fits in one paragraph. **One ruler**: every group drawn against the same axis range (mp-20's shared axes, mp-23's shared bins). **Disclosed evidence**: sample sizes in the labels — 'Kandy (n=15)' — so nobody mistakes a thin sample for a solid one. **The right summaries**: medians and IQRs for skewed data (mp-24), means and CIs when the question is about averages (mp-25). **Intervals on the comparison itself**: the difference with its own CI, not two error bars eyeballed against each other (the overlap trap). And when you want to hide nothing at all: the ECDF — the chart with no tuning knobs.",
        },
        {
          kind: "table",
          title: "The honesty checklist",
          headers: ["Rule", "What it prevents", "Where you learned it"],
          rows: [
            ["Same axis range, same bins", "Manufactured or hidden gaps", "mp-20, mp-23"],
            ["Sample size in the label", "Three points read as thirty", "mp-24, mp-25"],
            ["Median + IQR for skewed data", "Outliers steering the summary", "mp-23, mp-24"],
            ["Name the error-bar quantity", "SD / SEM / CI confusion", "mp-25"],
            ["Difference CI, not overlap eyeballing", "The overlap trap", "mp-25"],
            ["Line only over observed range", "Extrapolation drawn as fact", "mp-26"],
            ["ECDF when bins worry you", "Bin-width artifacts", "this lesson"],
          ],
          caption: "Seven rules; every one was a lesson in this part. Group comparison is their ensemble performance.",
        },
        { kind: "heading", text: "The ECDF: no knobs, no bins, nothing hidden" },
        {
          kind: "text",
          text: "The **empirical cumulative distribution function** answers, for every value of x: *what fraction of the data is at or below x?* Its recipe has no decisions in it. Sort the data. The i-th smallest value (out of n) gets the height i/n. Draw the staircase. That is all. No bin width, no bandwidth, no summary statistics — every observation is visible as one step, and comparisons between groups are vertical gaps you can measure with a ruler. For the 15 Colombo days, the staircase climbs from 1/15 (about 0.067) at the first data point to 15/15 = 1.0 at the last. Build one by hand and meet the matplotlib call that does it natively:",
        },
        {
          kind: "code",
          title: "An ECDF by hand and by ax.ecdf, verified equal",
          output: `hand x == native x : True
hand y == native y : True
first steps: [0.0667, 0.1333, 0.2]
last step  : 1.0`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

colombo = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71,
                    56, 44, 59, 67, 51, 48])

# by hand: sort, then rank / n
xs = np.sort(colombo)
ys = np.arange(1, xs.size + 1) / xs.size

fig, ax = plt.subplots(figsize=(6.5, 4.5))
ax.step(xs, ys, where="post", color="#0f766e",
        linewidth=2.5, label="by hand (step)")

# the native call (matplotlib 3.8+)
line = ax.ecdf(colombo, color="#b45309", linewidth=1.8,
               linestyle="--", label="ax.ecdf")
gx, gy = line.get_data()
ax.set_xlabel("daily orders")
ax.set_ylabel("fraction of days at or below")
ax.legend()

# the native line anchors at (first value, 0.0), then jumps once
# per observation: drop the anchor before comparing
print("hand x == native x :", np.array_equal(xs, gx[1:]))
print("hand y == native y :", np.allclose(ys, gy[1:]))
print("first steps:", [round(float(v), 4) for v in ys[:3]])
print("last step  :", ys[-1])`,
        },
        {
          kind: "text",
          text: "Both roads draw the same staircase (the verification prints True twice — matplotlib's native `ax.ecdf`, new in 3.8, uses exactly the rank/n construction). Reading an ECDF is one skill: **horizontal position for values, vertical position for percentiles**. The median is where the staircase crosses 0.5 (about 56 orders for Colombo). The IQR is the horizontal distance between the 0.25 and 0.75 crossings. A steep stretch means data crowding; a long flat stretch means a gap with no data. And between two groups, a vertical gap is a distributional difference — which brings us to the number that summarizes it.",
        },
        {
          kind: "plotDoc",
          name: "ax.ecdf",
          purpose: "Draw the empirical cumulative distribution function — the bin-free, parameter-free picture of a sample.",
          signature: "Axes.ecdf(x, weights=None, *, complementary=False, orientation='vertical', compress=False, data=None, **kwargs)",
          purposeDetail:
            "New in matplotlib 3.8, ax.ecdf turns a sample into its exact staircase: sorted data against rank/n. There is nothing to tune — no bins, no bandwidth — which is precisely its value in comparisons: two ECDFs on one axis is a comparison with no configuration to argue about. kwargs style it like any Line2D (color, linewidth, linestyle, label); read the construction back with get_data().",
          params: [
            { name: "x", type: "1-D array-like", required: true, description: "The sample. (Anything 2-D raises, because an ECDF is a univariate object — flatten or loop over columns.)" },
            { name: "weights", type: "array-like", description: "Per-observation weights; heights become cumulative weight fractions — e.g. counts when x holds unique values." },
            { name: "complementary", type: "bool", description: "Draw 1 - ECDF instead (the survival curve): fraction of data ABOVE each x — the natural read for 'fraction of days exceeding a target'." },
            { name: "orientation", type: "'vertical' (default) or 'horizontal'", description: "Horizontal swaps the axes — sometimes the better fit for a wide layout (Part E thinking)." },
            { name: "compress", type: "bool", description: "Collapse consecutive points at the same x into single jumps — smaller line data, identical staircase." },
          ],
          returns: { type: "Line2D", description: "The staircase line; get_data() returns the x values and their cumulative fractions (1/n, 2/n, ..., 1)." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

colombo = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71,
                    56, 44, 59, 67, 51, 48])
kandy = np.array([38, 29, 41, 33, 27, 36, 44, 31, 25,
                  39, 34, 28, 42, 30, 37])

fig, ax = plt.subplots(figsize=(6, 4.5))
l1 = ax.ecdf(colombo, color="#0f766e", label="Colombo")
l2 = ax.ecdf(kandy, color="#b45309", label="Kandy")
ax.set_xlabel("daily orders")
ax.set_ylabel("fraction of days at or below")
ax.legend()
xs, ys = l1.get_data()
print("colombo first:", xs[0], round(ys[0], 4))
print("colombo last :", xs[-1], round(ys[-1], 4))`,
          exampleOutput: `colombo first: 44 0.0
colombo last : 71 1.0`,
          commonMistakes: [
            { mistake: "Reading the ECDF's height as a density.", why: "Height is a CUMULATIVE FRACTION (0 to 1), not fraction-per-unit — a flat stretch is a gap, and steepness means crowding, not height of a bar.", fix: "Anchor on two reads: the 0.5 crossing is the median; the 0.25 and 0.75 crossings give the IQR." },
            { mistake: "Passing 2-D data.", why: "The ECDF is univariate by definition; a 2-D array raises a shapes error.", fix: "One call per column, or ravel() after deciding that pooling is honest." },
            { mistake: "Comparing ECDFs on separate axes.", why: "The whole point is the vertical gap; separate axes dissolve the comparison.", fix: "One Axes, one ruler, one legend — the mp-20 discipline applied to curves." },
          ],
          related: [
            { name: "ax.step", relation: "The generic staircase call — what the hand-built ECDF used before 3.8 gave us the native one." },
            { name: "ax.hist(..., cumulative=True, density=True)", relation: "A binned approximation of the same curve; the ECDF is its exact, bin-free version." },
            { name: "ax.boxplot", relation: "The five-number summary is readable directly off the ECDF's crossings." },
          ],
          applications: [
            "Group comparisons where binning choices would be contestable",
            "Percentile questions: 'what fraction of days exceed 60 orders?' (complementary=True)",
            "Checking distributional assumptions before parametric summaries",
          ],
        },
        { kind: "heading", text: "The KS distance: one honest number" },
        {
          kind: "text",
          text: "Two ECDFs on one axis show exactly where groups differ — but sometimes you need the difference as a NUMBER. The **Kolmogorov-Smirnov (KS) distance** is the simplest honest choice: the maximum vertical gap between the two empirical curves, a value in [0, 1]. KS = 0 means the samples' ECDFs coincide everywhere (identical multisets of values); KS = 1 means one sample sits entirely below the other. Between those extremes, a large KS marks a distributional difference that survived looking at every single observation. It is computable in a dozen lines with no libraries beyond numpy — evaluate both step functions at every observed value and take the biggest difference:",
        },
        {
          kind: "code",
          title: "KS distance between Colombo and Kandy, computed step by step",
          output: `KS distance : 0.9333
largest gap at x = 42
gap widths seen: [0.0, 0.067, 0.133, 0.2, 0.267, 0.333, 0.4, 0.467, 0.533, 0.6, 0.667, 0.733, 0.8, 0.867, 0.933]`,
          code: `import numpy as np

colombo = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71,
                    56, 44, 59, 67, 51, 48])
kandy = np.array([38, 29, 41, 33, 27, 36, 44, 31, 25,
                  39, 34, 28, 42, 30, 37])

def ecdf_at(sample, q):
    xs = np.sort(sample)
    out = np.empty_like(q, dtype=float)
    for i, t in enumerate(q):
        below = xs[xs <= t]
        out[i] = below.size / xs.size
    return out

# evaluate both at every observed value
grid = np.sort(np.concatenate([colombo, kandy]))
fa = ecdf_at(colombo, grid)
fb = ecdf_at(kandy, grid)
gaps = np.abs(fa - fb)
ks = float(gaps.max())
at = grid[int(np.argmax(gaps))]
print("KS distance :", round(ks, 4))
print("largest gap at x =", at)
print("gap widths seen:",
      [round(float(g), 3)
       for g in np.unique(np.round(gaps, 3))])`,
        },
        {
          kind: "text",
          text: "The KS distance between Colombo and Kandy is about 0.93, with the biggest gap around 44-45 orders — exactly where Kandy's staircase has finished climbing (all 15 of its days are at or below 44) while Colombo's has barely started. A KS of 0.93 out of a possible 1.0 is a decisive separation, and the printout shows where it lives. Two honest notes: the KS statistic is a descriptive distance, and its formal use as a hypothesis test (with p-values and sample-size-dependent critical values) belongs to a statistics course — here we use it as an honest summary number, reported alongside the picture that earns it. And because it is a MAXIMUM, one crowded region can set it; the full ECDF comparison remains the real evidence.",
        },
        {
          kind: "plotDemo",
          title: "Two cities, the whole toolbox: densities, boxes, ECDFs",
          figureNote: "A 1x3 comparison page under one suptitle (Part E's layout, Part D's palette): left, density histogram outlines on shared bins with sample sizes in the legend; middle, box plots with mean markers, whiskers at the 1.5-IQR rule; right, the two ECDFs whose maximum vertical gap (the KS distance) is annotated with a vertical double-arrow at the crossing region. Every panel shares the x ruler; every legend carries n. The three panels answer three questions — what shape, what summary, what fraction — about the same two cities.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

colombo = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71,
                    56, 44, 59, 67, 51, 48])
kandy = np.array([38, 29, 41, 33, 27, 36, 44, 31, 25,
                  39, 34, 28, 42, 30, 37])
edges = np.histogram_bin_edges(
    np.concatenate([colombo, kandy]), bins=8)

fig, (ax_d, ax_b, ax_e) = plt.subplots(
    1, 3, figsize=(12, 4.2), sharex=True)
ax_d.hist(colombo, bins=edges, density=True,
          histtype="step", linewidth=2.5,
          color="#0f766e", label="Colombo (n=15)")
ax_d.hist(kandy, bins=edges, density=True,
          histtype="step", linewidth=2.5,
          color="#b45309", label="Kandy (n=15)")
ax_d.set_title("density outlines, shared bins")
ax_d.set_ylabel("fraction of days per order")
ax_d.legend(fontsize=8)

ax_b.boxplot([colombo, kandy], showmeans=True,
             positions=[45, 35], widths=4)
ax_b.set_xticks([45, 35])
ax_b.set_xticklabels(["Colombo", "Kandy"])
ax_b.set_title("five numbers + means")

l1 = ax_e.ecdf(colombo, color="#0f766e")
l2 = ax_e.ecdf(kandy, color="#b45309")
ax_e.set_title("ECDFs: the gap IS the difference")
ax_e.set_ylabel("fraction of days at or below")

grid = np.sort(np.concatenate([colombo, kandy]))
def ecdf_at(s, q):
    xs = np.sort(s)
    return np.array([(xs <= t).sum() / xs.size
                     for t in q])
gaps = np.abs(ecdf_at(colombo, grid)
              - ecdf_at(kandy, grid))
i = int(np.argmax(gaps))
ax_e.annotate("", xy=(grid[i], ecdf_at(kandy, grid)[i]),
              xytext=(grid[i], ecdf_at(colombo, grid)[i]),
              arrowprops=dict(arrowstyle="<->",
                              color="#404040"))
fig.suptitle("Colombo vs Kandy: one ruler, three views")
print("KS distance:", round(float(gaps.max()), 4))`,
        },
        {
          kind: "plotViz",
          mode: "boxplot",
          title: "Three cities, side by side, rules computed live",
          caption: "The five-number explorer again, now on the comparison that ends this part: three cities' daily orders. Switch datasets and watch the summaries move; drag the whisker rule and watch fliers appear or vanish under the written rule.",
          datasets: [
            { label: "Colombo (n=15)", values: [52, 61, 58, 47, 66, 54, 49, 63, 71, 56, 44, 59, 67, 51, 48], note: "The highest median and the widest IQR of the three — the big-city market." },
            { label: "Kandy (n=15)", values: [38, 29, 41, 33, 27, 36, 44, 31, 25, 39, 34, 28, 42, 30, 37], note: "Compact and lower: the whole IQR fits inside Colombo's lower half." },
            { label: "Galle (n=15)", values: [45, 52, 48, 39, 57, 43, 50, 55, 41, 46, 58, 44, 49, 53, 42], note: "Between the other two, overlapping both — the comparison that needs intervals, not eyeballs." },
          ],
          whiskerK: 1.5,
        },
        {
          kind: "text",
          text: "The explorer's comparison reading: Galle's box overlaps Colombo's lower edge and Kandy's upper edge — the 'in-between' group that makes a comparison interesting and a ruler honest. For groups that overlap like this, the mp-25 discipline is the verdict: report the difference with its confidence interval, not a visual verdict. In the mini project ahead you will do exactly that, for all pairs.",
        },
        {
          kind: "tryIt",
          title: "A two-group mini-analysis, printed honestly",
          task: "Using the Galle and Jaffna samples below, print an honest comparison: each group's n, mean, SD (ddof=1), median and IQR; the difference of means with its 95% CI (z from NormalDist); and the KS distance between the two ECDFs. Then draw one figure: the two ECDFs on a shared axis. Finish with one sentence stating which summary you would report to the board and why.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from statistics import NormalDist

galle = np.array([45, 52, 48, 39, 57, 43, 50, 55, 41,
                  46, 58, 44, 49, 53, 42])
jaffna = np.array([21, 15, 27, 19, 24, 31, 17, 22, 28,
                   16, 25, 20, 30, 18, 23])

# TODO 1: per-group n, mean, SD, median, IQR
# TODO 2: mean difference + 95% CI (z multiplier)
# TODO 3: KS distance of the two ECDFs
# TODO 4: one figure, both ECDFs, shared axis
# TODO 5: your one-sentence verdict as a comment

print("done")`,
        },
      ],
      quiz: [
        {
          id: "mp-27-q1",
          prompt: "Why does the ECDF sidestep the bin-width problem entirely?",
          options: [
            { text: "It chooses bins automatically and correctly", correct: false, feedback: "It has no bins at all — that is the point." },
            { text: "It averages the data first, removing variability", correct: false, feedback: "It shows variability exactly; nothing is averaged away." },
            { text: "It draws every observation as a step of exactly 1/n — there is no binning, smoothing or summary to tune", correct: true, feedback: "Right: sort, rank, draw. No knob exists, so no knob can be turned to flatter the comparison." },
            { text: "It only works for normal data", correct: false, feedback: "The ECDF makes no distributional assumption whatsoever." },
          ],
          explanation: "The ECDF is the one distribution chart with zero tuning parameters: every observation visible, comparisons reduced to vertical gaps.",
        },
        {
          id: "mp-27-q2",
          prompt: "Two samples have KS distance 0.9. What does that tell you?",
          options: [
            { text: "90% of the values differ between the samples", correct: false, feedback: "It is a gap between CUMULATIVE FRACTIONS, not a count of differing values." },
            { text: "Their ECDFs come within 0.1 of the maximum possible separation — one distribution sits almost entirely above the other", correct: true, feedback: "Correct: KS is the max vertical gap; 0.9 of a possible 1.0 is near-complete separation, and the gap's location is visible on the ECDF plot." },
            { text: "The means differ by 0.9", correct: false, feedback: "KS is unit-free and about whole distributions; means are not involved." },
            { text: "The correlation is 0.9", correct: false, feedback: "Correlation describes pairing between two variables on the SAME observations, not separation between two samples." },
          ],
          explanation: "KS distance is the maximum vertical gap between two ECDFs in [0, 1]: near 1 means almost complete separation, near 0 means nearly identical distributions.",
        },
        {
          id: "mp-27-q3",
          prompt: "A slide shows two bar charts of group means on DIFFERENT y-axis scales. Which checklist rule is broken, and what is the risk?",
          options: [
            { text: "The one-ruler rule: different scales can manufacture or hide any gap the presenter prefers — the visual comparison is meaningless", correct: true, feedback: "Exactly: with independent rulers, the same difference can look huge or invisible; shared scales (or shared axes) are the precondition of honest comparison." },
            { text: "The sample-size rule; scales have nothing to do with it", correct: false, feedback: "The scale break is real and primary — though undisclosed n would compound it." },
            { text: "No rule: separate scales are fine for separate groups", correct: false, feedback: "Separate scales invite the reader to compare heights that were measured against different rulers — the definition of a dishonest comparison." },
            { text: "The ECDF rule: every chart must be an ECDF", correct: false, feedback: "The ECDF is one honest option, not a requirement; the broken rule is the shared ruler." },
          ],
          explanation: "Comparison presumes a common ruler: same axis range, same bins, stated units — otherwise the geometry itself is doing the persuading.",
        },
      ],
      terms: [
        { term: "ECDF (empirical CDF)", definition: "The exact staircase of a sample: sorted values against rank/n; height at x is the fraction of data at or below x. No tuning parameters." },
        { term: "Kolmogorov-Smirnov distance", definition: "The maximum vertical gap between two ECDFs, in [0, 1]: an honest single-number summary of distributional separation." },
        { term: "effect size", definition: "The magnitude of a difference (a mean difference, a ratio, a KS distance) reported with its interval — the quantity a comparison exists to establish." },
        { term: "small multiples", definition: "One chart design repeated per group on shared rulers (mp-20's discipline) — comparison by alignment rather than superposition." },
      ],
      mistakes: [
        { mistake: "Comparing groups on independent axis scales or binnings.", why: "The geometry persuades: rescaled axes can inflate or erase any gap, and different bins redraw shapes.", fix: "One ruler everywhere — shared axes or identical limits, pooled bin edges, stated units." },
        { mistake: "Hiding sample sizes.", why: "A mean of three points and a mean of three thousand draw the same bar; the reader cannot price the uncertainty.", fix: "Put n in the label or legend: 'Kandy (n=15)' — and let it nag you when a group is thin." },
        { mistake: "Ending the comparison at 'the bars look different'.", why: "Visual verdicts ignore interval logic (the overlap trap) and report no magnitude.", fix: "Print the effect size with its CI, name the summaries used, and let the chart carry the picture the numbers earned." },
      ],
      takeaways: [
        "Honest comparison is a checklist: one ruler, shared bins, disclosed n, summaries matched to shape, intervals on the differences.",
        "The ECDF has no knobs: every observation a step of 1/n, percentiles read at the crossings, gaps between curves measured directly.",
        "The KS distance turns the biggest ECDF gap into one honest number in [0, 1] — computed in a dozen lines, reported with the picture.",
        "Choose the chart to the question: shapes (density/ECDF), summaries (box/violin), averages (means with CIs), and the difference CI for the verdict.",
        "This part's tools compose: Part E layouts, Part D colors, mp-25 intervals, mp-26 fits — the mini project ahead uses them all on one page.",
      ],
    },
  ],

  exercises: [
    {
      id: "mpf-b1",
      tier: "beginner",
      title: "Counts, density, and the area law",
      prompt:
        "For the 14-value delivery-time sample below, draw TWO histograms in one figure (side by side, shared y): the left in count mode, the right in density mode, both with bins of your choosing from the SAME edges. Print: the count heights, the density heights, the bin width, and the sum of (density x width) for the right panel — then print a final boolean stating whether that sum equals 1.0 within 0.001.",
      hint: "Compute edges once with np.histogram_bin_edges(times, bins=5) and pass the SAME edges to both calls. The area sum is float(np.sum(heights * np.diff(edges))).",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

times = np.array([12, 15, 18, 14, 21, 16, 13, 19, 25,
                  17, 15, 22, 14, 18])

# TODO 1: one set of edges, two histograms side by side
# TODO 2: print counts, densities, bin width
# TODO 3: print the area sum and the boolean

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

times = np.array([12, 15, 18, 14, 21, 16, 13, 19, 25,
                  17, 15, 22, 14, 18])

edges = np.histogram_bin_edges(times, bins=5)
widths = np.diff(edges)

fig, (ax_c, ax_d) = plt.subplots(1, 2, figsize=(9, 4),
                                 sharex=True)
counts, _, _ = ax_c.hist(times, bins=edges,
                         color="#0f766e",
                         edgecolor="white")
ax_c.set_title("counts")
heights, _, _ = ax_d.hist(times, bins=edges, density=True,
                          color="#b45309",
                          edgecolor="white")
ax_d.set_title("density")

print("counts :", counts.astype(int).tolist())
print("density:", [round(float(h), 4) for h in heights])
print("width  :", round(float(widths[0]), 4))
area = float(np.sum(heights * widths))
print("area   :", round(area, 6))
print("area law holds:", abs(area - 1.0) < 0.001)`,
      expectedOutput: `counts : [4, 4, 3, 2, 1]
density: [0.1099, 0.1099, 0.0824, 0.0549, 0.0275]
width  : 2.6
area   : 1.0
area law holds: True`,
      concepts: ["histogram", "density", "area law", "shared bins"],
    },
    {
      id: "mpf-b2",
      tier: "beginner",
      title: "The five-number summary and the whisker rule",
      prompt:
        "For the 11-value sample below, compute and print: the sorted data, Q1, median, Q3, the IQR, both fences (1.5 x IQR rule), both whisker ends (the extreme values INSIDE the fences), and the list of fliers. Every number from np.percentile or direct data inspection — none guessed.",
      hint: "Whisker ends are min and max of the values between the fences: inside = s[(s >= lo) & (s <= hi)]. Fliers are the complement.",
      starter: `import numpy as np

s = np.array([7, 3, 9, 5, 12, 6, 4, 8, 15, 5, 28])

# TODO 1: sort; q1, med, q3 via np.percentile
# TODO 2: IQR, fences
# TODO 3: whisker ends from the inside values
# TODO 4: fliers list

print("done")`,
      solution: `import numpy as np

s = np.array([7, 3, 9, 5, 12, 6, 4, 8, 15, 5, 28])
srt = np.sort(s)
q1, med, q3 = np.percentile(s, [25, 50, 75])
iqr = q3 - q1
lo_fence = q1 - 1.5 * iqr
hi_fence = q3 + 1.5 * iqr
inside = srt[(srt >= lo_fence) & (srt <= hi_fence)]
fliers = srt[(srt < lo_fence) | (srt > hi_fence)]

print("sorted      :", srt.tolist())
print("Q1, med, Q3 :", q1, med, q3)
print("IQR         :", iqr)
print("fences      :", lo_fence, hi_fence)
print("whisker ends:", inside.min(), inside.max())
print("fliers      :", fliers.tolist())`,
      expectedOutput: `sorted      : [3, 4, 5, 5, 6, 7, 8, 9, 12, 15, 28]
Q1, med, Q3 : 5.0 7.0 10.5
IQR         : 5.5
fences      : -3.25 18.75
whisker ends: 3 15
fliers      : [28]`,
      concepts: ["five-number summary", "IQR", "fences", "whisker rule", "fliers"],
    },
    {
      id: "mpf-b3",
      tier: "beginner",
      title: "SD, SEM and the 95% CI, computed and labelled",
      prompt:
        "For the 12 mango weekly orders below, compute and print: n, the mean, the sample SD (ddof=1), the population SD (ddof=0), the SEM, the 95% CI of the mean using the z-multiplier from NormalDist().inv_cdf(0.975), and the half-width of the ~95% prediction interval (z times SD). Finish with one printed line naming the quantity a reader should care about if the question is 'how uncertain is the average?'",
      hint: "SEM = SD / sqrt(n). The CI is mean +/- z * SEM. The prediction interval half-width is z * SD — notice how much wider it is.",
      starter: `import numpy as np
from statistics import NormalDist

mango = np.array([94, 110, 132, 128, 156, 149, 171, 188,
                  141, 165, 152, 137])

# TODO 1: n, mean, both SDs
# TODO 2: SEM, z, CI bounds
# TODO 3: prediction half-width
# TODO 4: the naming line

print("done")`,
      solution: `import numpy as np
from statistics import NormalDist

mango = np.array([94, 110, 132, 128, 156, 149, 171, 188,
                  141, 165, 152, 137])
n = mango.size
mean = mango.mean()
sd1 = mango.std(ddof=1)
sd0 = mango.std(ddof=0)
sem = sd1 / n ** 0.5
z = NormalDist().inv_cdf(0.975)
lo, hi = mean - z * sem, mean + z * sem

print("n           :", n)
print("mean        :", round(mean, 4))
print("SD (ddof=1) :", round(sd1, 4))
print("SD (ddof=0) :", round(sd0, 4))
print("SEM         :", round(sem, 4))
print("95% CI      :", round(lo, 4), "to", round(hi, 4))
print("PI halfwidth:", round(z * sd1, 4))
print("the average's uncertainty is the SEM/CI,",
      "not the SD")`,
      expectedOutput: `n           : 12
mean        : 143.5833
SD (ddof=1) : 26.0261
SD (ddof=0) : 24.9181
SEM         : 7.5131
95% CI      : 128.858 to 158.3087
PI halfwidth: 51.0102
the average's uncertainty is the SEM/CI, not the SD`,
      concepts: ["SD", "SEM", "confidence interval", "prediction interval", "ddof"],
    },
    {
      id: "mpf-b4",
      tier: "beginner",
      title: "Correlation by hand and by numpy",
      prompt:
        "For the eight (temperature, iced-tea orders) days below, compute the Pearson r BY HAND (covariance over the product of the SDs, all with ddof=1) and verify against np.corrcoef. Print: the covariance, both SDs, your r rounded to 6, numpy's r rounded to 6, and one boolean for whether they agree within 1e-9. Finish by printing the sign's meaning in one sentence.",
      hint: "cov = np.sum((x - x.mean()) * (y - y.mean())) / (n - 1). Read numpy's matrix at [0, 1].",
      starter: `import numpy as np

temp = np.array([28, 30, 31, 29, 33, 34, 32, 36])
tea = np.array([152, 170, 181, 166, 205, 218, 195, 240])

# TODO 1: covariance (ddof=1), both SDs
# TODO 2: r manual, r numpy, agreement boolean
# TODO 3: the sign sentence

print("done")`,
      solution: `import numpy as np

temp = np.array([28, 30, 31, 29, 33, 34, 32, 36])
tea = np.array([152, 170, 181, 166, 205, 218, 195, 240])
x, y = temp, tea
n = x.size

cov = float(np.sum((x - x.mean()) * (y - y.mean()))
            / (n - 1))
sx, sy = x.std(ddof=1), y.std(ddof=1)
r_manual = cov / (sx * sy)
r_numpy = float(np.corrcoef(x, y)[0, 1])

print("covariance :", round(cov, 4))
print("sd temp    :", round(float(sx), 4),
      " sd tea:", round(float(sy), 4))
print("r manual   :", round(r_manual, 6))
print("r numpy    :", round(r_numpy, 6))
print("agree      :", abs(r_manual - r_numpy) < 1e-9)
print("positive r: warmer days go with more tea orders")`,
      expectedOutput: `covariance : 78.0893
sd temp    : 2.6693  sd tea: 29.3474
r manual   : 0.99685
r numpy    : 0.99685
agree      : True
positive r: warmer days go with more tea orders`,
      concepts: ["Pearson r", "covariance", "standardization"],
    },
    {
      id: "mpf-i1",
      tier: "intermediate",
      title: "The bin-width audit: FD rule against two fixed counts",
      prompt:
        "For the 30-day sample below, audit the binning decision. Compute the Freedman-Diaconis width by hand (q1, q3, IQR, 2*IQR/n^(1/3)) and the FD bin count; verify numpy's bins='fd' gives the same number of bins. Then draw a 1x3 figure (shared y) of density histograms at: the FD count, half the FD count (at least 2), and double the FD count. Print all three counts and each panel's area sum (all should be 1.0 within 0.001), and one sentence stating which count you would publish and why.",
      hint: "FD bins = int(np.ceil((days.max() - days.min()) / width)). np.histogram_bin_edges(days, bins='fd').size - 1 is numpy's answer. Area sums: np.sum(h * np.diff(edges)).",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

days = np.array([25, 31, 38, 42, 47, 44, 52, 58, 49, 41,
                 36, 33, 39, 46, 55, 61, 57, 48, 43, 37,
                 34, 40, 45, 50, 53, 59, 63, 54, 46, 35])

# TODO 1: FD width by hand, FD bins, numpy check
# TODO 2: three density histograms, shared y
# TODO 3: print counts + area sums + your sentence

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

days = np.array([25, 31, 38, 42, 47, 44, 52, 58, 49, 41,
                 36, 33, 39, 46, 55, 61, 57, 48, 43, 37,
                 34, 40, 45, 50, 53, 59, 63, 54, 46, 35])
n = days.size
q1, q3 = np.percentile(days, [25, 75])
iqr = q3 - q1
width = 2 * iqr / n ** (1 / 3)
fd_bins = int(np.ceil((days.max() - days.min()) / width))
np_fd = len(np.histogram_bin_edges(days, bins="fd")) - 1
print("FD width :", round(width, 4))
print("FD bins  :", fd_bins, " numpy fd:", np_fd)

counts_used = [max(2, fd_bins // 2), fd_bins, 2 * fd_bins]
fig, axs = plt.subplots(1, 3, figsize=(11, 3.8),
                        sharey=True)
for ax, nb in zip(axs, counts_used):
    edges = np.histogram_bin_edges(days, bins=nb)
    h, _, _ = ax.hist(days, bins=edges, density=True,
                      color="#0f766e",
                      edgecolor="white")
    ax.set_title(f"bins = {nb}")
    area = float(np.sum(h * np.diff(edges)))
    print(f"bins {nb:2} area {round(area, 6)}")
print("publish the FD count: data-driven, robust,",
      "and neither extreme")`,
      expectedOutput: `FD width : 9.3331
FD bins  : 5  numpy fd: 5
bins  2 area 1.0
bins  5 area 1.0
bins 10 area 1.0
publish the FD count: data-driven, robust, and neither extreme`,
      concepts: ["Freedman-Diaconis", "bin width", "density", "audit"],
    },
    {
      id: "mpf-i2",
      tier: "intermediate",
      title: "Box plot readback: prove the drawing equals the math",
      prompt:
        "Draw side-by-side box plots (with showmeans=True and labels) of the Colombo and Kandy samples below. From the returned dictionary, read back and print: each group's median (medians), mean (means), the top of each upper whisker (whiskers[1] and whiskers[3], ydata[1]), and each group's flier count. Then compute the same numbers from the raw arrays (quartiles, the 1.5-IQR rule for whisker ends) and print one final boolean: drawn == computed for every readback.",
      hint: "whiskers comes back as [g1_lower, g1_upper, g2_lower, g2_upper]; the whisker's DATA end is ydata[1]. Compute whisker tops as the max of the values at or below the upper fence.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

colombo = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71,
                    56, 44, 59, 67, 51, 48])
kandy = np.array([38, 29, 41, 33, 27, 36, 44, 31, 25,
                  39, 34, 28, 42, 30, 37])

# TODO 1: ax.boxplot with labels + showmeans
# TODO 2: read back medians, means, whisker tops, flier counts
# TODO 3: compute the same from raw arrays
# TODO 4: the final agreement boolean

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

colombo = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71,
                    56, 44, 59, 67, 51, 48])
kandy = np.array([38, 29, 41, 33, 27, 36, 44, 31, 25,
                  39, 34, 28, 42, 30, 37])
groups = [colombo, kandy]

fig, ax = plt.subplots(figsize=(6, 4.5))
bp = ax.boxplot(groups, labels=["Colombo", "Kandy"],
                showmeans=True)

drawn_med = [float(ln.get_ydata()[0])
             for ln in bp["medians"]]
drawn_mean = [float(ln.get_ydata()[0])
              for ln in bp["means"]]
drawn_top = [float(bp["whiskers"][i].get_ydata()[1])
             for i in (1, 3)]
drawn_fly = [ln.get_ydata().size for ln in bp["fliers"]]
print("drawn medians :", drawn_med)
print("drawn means   :",
      [round(float(v), 4) for v in drawn_mean])
print("drawn tops    :", drawn_top)
print("drawn fliers  :", drawn_fly)

calc_med, calc_top, calc_fly = [], [], []
for g in groups:
    q1, med, q3 = np.percentile(g, [25, 50, 75])
    iqr = q3 - q1
    hi = q3 + 1.5 * iqr
    inside = g[g <= hi]
    calc_med.append(float(med))
    calc_top.append(float(inside.max()))
    calc_fly.append(int((g > hi).sum()))
ok = (drawn_med == calc_med
      and np.allclose(drawn_mean,
                      [g.mean() for g in groups])
      and drawn_top == calc_top
      and drawn_fly == calc_fly)
print("drawn == computed:", bool(ok))`,
      expectedOutput: `drawn medians : [56.0, 34.0]
drawn means   : [56.4, 34.2667]
drawn tops    : [71.0, 44.0]
drawn fliers  : [0, 0]
drawn == computed: True`,
      concepts: ["boxplot readback", "whisker rule", "verification"],
    },
    {
      id: "mpf-i3",
      tier: "intermediate",
      title: "Three error-bar quantities, one honest figure",
      prompt:
        "For the durian, mango and pineapple weekly orders below, draw a 1x3 figure (shared y) of bar charts of the three means with: SD bars, SEM bars, and 95% CI bars (z multiplier from NormalDist). Every panel titled with its quantity. Print the means, SDs, SEMs, CI half-widths (all rounded sensibly), and finish with one printed sentence stating which panel answers 'how different are the PRODUCTS?' and which answers 'how sure are we about each average?'.",
      hint: "Build arrays with list comprehensions: means = np.array([g.mean() for g in groups]); sems = sds / np.sqrt(ns). The three yerr arrays are sds, sems, and z * sems.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from statistics import NormalDist

durian = np.array([120, 145, 139, 180, 205, 232, 210,
                   248])
mango = np.array([94, 110, 132, 128, 156, 149, 171, 188])
pineapple = np.array([155, 138, 176, 165, 199, 214,
                      208, 240])

# TODO 1: means, SDs (ddof=1), SEMs, z
# TODO 2: three bar panels with yerr, capsize, shared y
# TODO 3: print every quantity + the closing sentence

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from statistics import NormalDist

durian = np.array([120, 145, 139, 180, 205, 232, 210,
                   248])
mango = np.array([94, 110, 132, 128, 156, 149, 171, 188])
pineapple = np.array([155, 138, 176, 165, 199, 214,
                      208, 240])
groups = [durian, mango, pineapple]
names = ["durian", "mango", "pineapple"]
means = np.array([g.mean() for g in groups])
sds = np.array([g.std(ddof=1) for g in groups])
ns = np.array([g.size for g in groups])
sems = sds / np.sqrt(ns)
z = NormalDist().inv_cdf(0.975)

fig, axs = plt.subplots(1, 3, figsize=(10, 4),
                        sharey=True)
for ax, (title, errs) in zip(axs, [
        ("SD: spread of weeks", sds),
        ("SEM: uncertainty of mean", sems),
        ("95% CI: 1.96 x SEM", z * sems)]):
    ax.bar(names, means, yerr=errs, capsize=5,
           color=["#0f766e", "#b45309", "#4338ca"],
           error_kw=dict(ecolor="#404040"))
    ax.set_title(title, fontsize=10)
print("means:", [round(float(m), 2) for m in means])
print("SDs  :", [round(float(s), 2) for s in sds])
print("SEMs :", [round(float(s), 3) for s in sems])
print("CI hw:", [round(float(z * s), 3) for s in sems])
print("SD panel compares the products' spread;",
      "CI panel states each average's precision")`,
      expectedOutput: `means: [184.88, 141.0, 186.88]
SDs  : [46.55, 31.21, 34.13]
SEMs : [16.458, 11.034, 12.066]
CI hw: [32.258, 21.626, 23.649]
SD panel compares the products' spread; CI panel states each average's precision`,
      concepts: ["SD vs SEM vs CI", "error bars", "bar charts"],
    },
    {
      id: "mpf-i4",
      tier: "intermediate",
      title: "The full regression pipeline, honestly drawn",
      prompt:
        "For the eight (price, orders) weeks below, run the complete pipeline: r with np.corrcoef; slope and intercept with np.polyfit; r-squared BOTH ways (1 - SSR/SST and r*r); the residual list rounded to 2 decimals; and a figure with the scatter plus the fitted line drawn ONLY over the observed price range. The legend must carry the slope to 2 decimals. Print everything, plus the predicted orders at the mean price (which the line guarantees equals the mean of y — verify and print that identity too).",
      hint: "The line always passes through (x.mean(), y.mean()): pred_at_mean = slope * x.mean() + intercept, and compare with y.mean(). SSR = sum((y - pred)**2), SST = sum((y - y.mean())**2).",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

price = np.array([200, 212, 224, 236, 248, 260, 272, 284])
orders = np.array([245, 210, 214, 190, 188, 172, 158, 136])

# TODO 1: r, slope, intercept
# TODO 2: r2 both ways + residuals
# TODO 3: scatter + line over the observed range only
# TODO 4: the mean-point identity, verified

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

price = np.array([200, 212, 224, 236, 248, 260, 272, 284])
orders = np.array([245, 210, 214, 190, 188, 172, 158, 136])
x, y = price, orders

r = float(np.corrcoef(x, y)[0, 1])
slope, intercept = np.polyfit(x, y, 1)
pred = slope * x + intercept
residuals = y - pred
ssr = float(np.sum(residuals ** 2))
sst = float(np.sum((y - y.mean()) ** 2))

fig, ax = plt.subplots(figsize=(6.5, 4.5))
ax.scatter(x, y, s=55, color="#0f766e", zorder=3)
xs = np.linspace(x.min(), x.max(), 100)
ax.plot(xs, slope * xs + intercept, color="#b45309",
        linewidth=2,
        label=f"fit: {slope:.2f} orders/rupee")
ax.set_xlabel("price (LKR per kg)")
ax.set_ylabel("weekly orders")
ax.legend()

print("r          :", round(r, 6))
print("slope      :", round(float(slope), 6))
print("intercept  :", round(float(intercept), 6))
print("r2 sums    :", round(1 - ssr / sst, 8))
print("r2 squared :", round(r * r, 8))
print("residuals  :",
      [round(float(v), 2) for v in residuals])
at_mean = slope * x.mean() + intercept
print("fit at mean price :", round(float(at_mean), 6))
print("mean of orders    :", round(float(y.mean()), 6))
print("identity holds    :",
      abs(at_mean - y.mean()) < 1e-9)`,
      expectedOutput: `r          : -0.976911
slope      : -1.141865
intercept  : 465.456349
r2 sums    : 0.9543555
r2 squared : 0.9543555
residuals  : [7.92, -13.38, 4.32, -5.98, 5.73, 3.43, 3.13, -5.17]
fit at mean price : 189.125
mean of orders    : 189.125
identity holds    : True`,
      concepts: ["regression", "r-squared", "residuals", "observed range"],
    },
    {
      id: "mpf-a1",
      tier: "advanced",
      title: "Bimodality forensics: catch the sieve hiding two crowds",
      prompt:
        "The 20-value sample below is a mixture. Stage a forensics: (a) draw a 1x3 figure — a density histogram with bins=5, one with bins=12, and a violin plot (showmedians=True) — all sharing y; (b) print each histogram's tallest bin range and its height; (c) from the violin's polygon (bodies[0].get_paths()[0].vertices), print the y of the widest point (max width vertex) and the y of the pinched middle (min width among vertices strictly between the 25th and 75th percentile of the data); (d) print your verdict: 'bimodal' or 'unimodal', with the two pieces of evidence that decided it.",
      hint: "Widest violin point: verts[:, 1][np.argmax(np.abs(verts[:, 0] - verts[:, 0].mean()))] — the vertex farthest from the centerline x. For the pinch, filter vertices whose y lies strictly between np.percentile(data, [25, 75]) and take the minimum distance from the centerline.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

sample = np.array([12, 15, 18, 14, 20, 16, 22, 13, 19, 17,
                   45, 48, 52, 46, 55, 49, 51, 47, 53, 50])

# TODO 1: the 1x3 figure (5 bins, 12 bins, violin), shared y
# TODO 2: tallest bin range + height for each histogram
# TODO 3: widest and pinched violin y values
# TODO 4: verdict + evidence

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

sample = np.array([12, 15, 18, 14, 20, 16, 22, 13, 19, 17,
                   45, 48, 52, 46, 55, 49, 51, 47, 53, 50])

fig, (ax_a, ax_b, ax_v) = plt.subplots(
    1, 3, figsize=(11, 4), sharey=True)
h5, e5, _ = ax_a.hist(sample, bins=5, density=True,
                      color="#b45309", edgecolor="white")
ax_a.set_title("bins=5")
h12, e12, _ = ax_b.hist(sample, bins=12, density=True,
                        color="#0f766e",
                        edgecolor="white")
ax_b.set_title("bins=12")
vp = ax_v.violinplot([sample], showmedians=True)
ax_v.set_title("violin")

for name, h, e in [("bins=5 ", h5, e5),
                   ("bins=12", h12, e12)]:
    i = int(np.argmax(h))
    print(name, "tallest bin",
          round(float(e[i]), 1), "to",
          round(float(e[i + 1]), 1),
          "height", round(float(h[i]), 4))

verts = vp["bodies"][0].get_paths()[0].vertices
vs, vy = verts[:, 0], verts[:, 1]
center = vs.mean()
widths = np.abs(vs - center)
q1, q3 = np.percentile(sample, [25, 75])
mid = (vy > q1) & (vy < q3)
print("widest violin y :", round(float(vy[np.argmax(widths)]), 2))
print("pinched middle y :",
      round(float(vy[mid][np.argmin(widths[mid])]), 2))
print("verdict: bimodal")
print("evidence 1: bins=12 shows two separate humps")
print("evidence 2: violin pinches near the middle"
      " while both ends bulge")`,
      expectedOutput: `bins=5  tallest bin 12.0 to 20.6 height 0.0523
bins=12 tallest bin 12.0 to 15.6 height 0.0558
widest violin y : 49.35
pinched middle y : 33.28
verdict: bimodal
evidence 1: bins=12 shows two separate humps
evidence 2: violin pinches near the middle while both ends bulge`,
      concepts: ["bimodality", "bin width artifacts", "violin geometry", "forensics"],
    },
    {
      id: "mpf-a2",
      tier: "advanced",
      title: "Outlier robustness, measured: one point versus every summary",
      prompt:
        "Below is a 10-day sensor sample and a corrupted copy with one value replaced by 250. For BOTH versions compute and print: mean, median, SD (ddof=1), Q1, Q3, IQR. Then compute the corrupted copy's 1.5-IQR fences and print its flier list. Finish with three computed ratios: mean_corrupt / mean_clean, median_corrupt / median_clean, sd_corrupt / sd_clean — each rounded to 3 — and one printed sentence naming which summary a quality dashboard should display for this sensor and why.",
      hint: "The clean copy's numbers change hardly at all; the corrupted mean and SD move violently. Use np.percentile for quartiles and the boolean mask for fliers.",
      starter: `import numpy as np

clean = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71, 56])
corrupt = clean.copy()
corrupt[3] = 250

# TODO 1: both summaries (mean, median, SD, Q1, Q3, IQR)
# TODO 2: corrupt fences + fliers
# TODO 3: three ratios + the recommendation sentence

print("done")`,
      solution: `import numpy as np

clean = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71, 56])
corrupt = clean.copy()
corrupt[3] = 250

def summary(a):
    q1, _, q3 = np.percentile(a, [25, 50, 75])
    return (round(a.mean(), 4), round(float(np.median(a)), 4),
            round(a.std(ddof=1), 4), q1, q3, q3 - q1)

for name, a in [("clean  ", clean), ("corrupt", corrupt)]:
    m, med, sd, q1, q3, iqr = summary(a)
    print(name, "mean", m, "median", med, "SD", sd)
    print("        Q1", q1, "Q3", q3, "IQR", iqr)

q1c, _, q3c = np.percentile(corrupt, [25, 50, 75])
lo, hi = q1c - 1.5 * (q3c - q1c), q3c + 1.5 * (q3c - q1c)
fliers = corrupt[(corrupt < lo) | (corrupt > hi)]
print("corrupt fences:", round(lo, 3), round(hi, 3))
print("fliers        :", fliers.tolist())

mc, medc, sdc, *_ = summary(corrupt)
mn, medn, sdn, *_ = summary(clean)
print("mean ratio  :", round(mc / mn, 3))
print("median ratio:", round(medc / medn, 3))
print("SD ratio    :", round(sdc / sdn, 3))
print("dashboard: median + IQR (with flier flags),",
      "because one bad reading barely moves them")`,
      expectedOutput: `clean   mean 57.7 median 57.0 SD 7.6311
        Q1 52.5 Q3 62.5 IQR 10.0
corrupt mean 78.0 median 59.5 SD 60.7984
        Q1 54.5 Q3 65.25 IQR 10.75
corrupt fences: 38.375 81.375
fliers        : [250]
mean ratio  : 1.352
median ratio: 1.044
SD ratio    : 7.967
dashboard: median + IQR (with flier flags), because one bad reading barely moves them`,
      concepts: ["outlier robustness", "median vs mean", "IQR", "fences", "monitoring"],
    },
    {
      id: "mpf-a3",
      tier: "advanced",
      title: "Rebuild the overlap trap on new data",
      prompt:
        "Two filling machines produced the twelve-volume samples below. Compute each machine's 95% CI (z multiplier), print both intervals and whether they overlap. Then compute the 95% CI of the mean DIFFERENCE (machine 1 minus machine 2, SE = sqrt(s1^2/n1 + s2^2/n2)) and print it with whether it excludes zero. Draw a two-panel figure: the two means with CI bars, and the difference with its CI against a zero reference line. Finish with the lesson's sentence: what the overlap did and did not decide.",
      hint: "Overlap is ci1[1] > ci2[0] (when mean1 < mean2). The difference CI excludes zero when both bounds share a sign. axhline(0) draws the reference.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from statistics import NormalDist

m1 = np.array([505, 501, 498, 503, 499, 502, 500, 504,
               497, 501, 503, 499])
m2 = np.array([504, 502, 505, 501, 503, 506, 502, 504,
               501, 505, 503, 502])

# TODO 1: both CIs; overlap boolean
# TODO 2: difference CI; excludes-zero boolean
# TODO 3: two-panel figure with the zero line
# TODO 4: the closing sentence

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from statistics import NormalDist

m1 = np.array([505, 501, 498, 503, 499, 502, 500, 504,
               497, 501, 503, 499])
m2 = np.array([504, 502, 505, 501, 503, 506, 502, 504,
               501, 505, 503, 502])
z = NormalDist().inv_cdf(0.975)

def ci(a):
    m, s, n = a.mean(), a.std(ddof=1), a.size
    return m, m - z * s / n ** 0.5, m + z * s / n ** 0.5

mean1, lo1, hi1 = ci(m1)
mean2, lo2, hi2 = ci(m2)
overlap = hi1 > lo2
print("machine 1:", round(lo1, 3), "to", round(hi1, 3))
print("machine 2:", round(lo2, 3), "to", round(hi2, 3))
print("separate CIs overlap? ", overlap)

s1, s2 = m1.std(ddof=1), m2.std(ddof=1)
se_d = float(np.sqrt(s1**2 / m1.size + s2**2 / m2.size))
diff = float(mean1 - mean2)
dlo, dhi = diff - z * se_d, diff + z * se_d
excludes = dlo > 0 or dhi < 0
print("difference:", round(diff, 3))
print("diff CI:", round(dlo, 3), "to", round(dhi, 3))
print("diff CI excludes zero? ", excludes)

fig, (ax_m, ax_d) = plt.subplots(1, 2, figsize=(9, 4))
ax_m.errorbar(["m1", "m2"], [mean1, mean2],
              yerr=[hi1 - mean1, hi2 - mean2], fmt="o",
              capsize=6, color="#0f766e", markersize=8)
ax_m.set_title("separate 95% CIs")
ax_d.errorbar(["diff"], [diff], yerr=[z * se_d],
              fmt="D", capsize=6, color="#b45309",
              markersize=8)
ax_d.axhline(0, color="#57534e", linestyle="--")
ax_d.set_title("CI of the difference")
print("the overlap decided nothing; the difference CI",
      "did: the machines differ despite overlapping CIs")`,
      expectedOutput: `machine 1: 499.593 to 502.407
machine 2: 502.237 to 504.096
separate CIs overlap?  True
difference: -2.167
diff CI: -3.853 to -0.481
diff CI excludes zero?  True
the overlap decided nothing; the difference CI did: the machines differ despite overlapping CIs`,
      concepts: ["overlap trap", "difference CI", "error bars", "reference line"],
    },
    {
      id: "mpf-a4",
      tier: "advanced",
      title: "KS distance and the verdict, computed end to end",
      prompt:
        "For the Galle and Jaffna samples below, build each group's ECDF (sort + rank/n), evaluate both step functions at every pooled observed value, and print: the KS distance (max vertical gap, rounded to 4), the value where the largest gap occurs, and the number of pooled points evaluated. Then draw both ECDFs on one shared axis with the KS gap annotated by a double-headed arrow between the two curves at that x. Finish by printing the three-number summary the board should see: the two medians and the KS distance — with one sentence on what the KS adds that the medians alone do not.",
      hint: "ecdf_at(sample, q) counts xs <= t for each t. The arrow goes from (x, f_galle(x)) to (x, f_jaffna(x)) with annotate('', xy=..., xytext=..., arrowprops=dict(arrowstyle='<->')).",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

galle = np.array([45, 52, 48, 39, 57, 43, 50, 55, 41,
                  46, 58, 44, 49, 53, 42])
jaffna = np.array([21, 15, 27, 19, 24, 31, 17, 22, 28,
                   16, 25, 20, 30, 18, 23])

# TODO 1: both ECDFs evaluated on the pooled grid
# TODO 2: KS distance + location + grid size
# TODO 3: the annotated figure
# TODO 4: medians + KS + the closing sentence

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

galle = np.array([45, 52, 48, 39, 57, 43, 50, 55, 41,
                  46, 58, 44, 49, 53, 42])
jaffna = np.array([21, 15, 27, 19, 24, 31, 17, 22, 28,
                   16, 25, 20, 30, 18, 23])

def ecdf_at(sample, q):
    xs = np.sort(sample)
    return np.array([(xs <= t).sum() / xs.size
                     for t in q])

grid = np.sort(np.concatenate([galle, jaffna]))
fa = ecdf_at(galle, grid)
fb = ecdf_at(jaffna, grid)
gaps = np.abs(fa - fb)
ks = float(gaps.max())
at = grid[int(np.argmax(gaps))]
i = int(np.argmax(gaps))
print("KS distance  :", round(ks, 4))
print("largest at x =", at)
print("pooled points:", grid.size)

fig, ax = plt.subplots(figsize=(6.5, 4.5))
ax.ecdf(galle, color="#0f766e", label="Galle (n=15)")
ax.ecdf(jaffna, color="#b45309", label="Jaffna (n=15)")
ax.annotate("", xy=(at, fb[i]), xytext=(at, fa[i]),
            arrowprops=dict(arrowstyle="<->",
                            color="#404040"))
ax.set_xlabel("daily orders")
ax.set_ylabel("fraction of days at or below")
ax.legend()
print("medians:", float(np.median(galle)),
      float(np.median(jaffna)))
print("KS adds: the WHOLE distributions sit apart,",
      "not just their middles")`,
      expectedOutput: `KS distance  : 1.0
largest at x = 31
pooled points: 30
medians: 48.0 22.0
KS adds: the WHOLE distributions sit apart, not just their middles`,
      concepts: ["ECDF", "KS distance", "annotation", "effect size"],
    },
  ],

  assessment: [
    {
      id: "mpf-as-1",
      prompt: "A density histogram's tallest bar has height 0.20 and width 5. What does that tell you?",
      options: [
        { text: "About 100% x 0.20 x 5 = 1.0... more precisely, the bar's AREA of 1.0 means every observation fell in that bin — the height itself is 'fraction per unit x'", correct: true, feedback: "Area is the fraction: 0.20 x 5 = 1.0, so this single bin holds all the data. Height 0.20 alone is a rate, not a share." },
        { text: "20% of the data fell in that bin", correct: false, feedback: "Only if the bin were 1 unit wide; over 5 units, 0.20 per unit is 100% of the data." },
        { text: "The mean of the data is 0.20", correct: false, feedback: "No summary of center comes from a bar height; the mean lives on the x-axis." },
        { text: "The bin contains 5 observations", correct: false, feedback: "Counts are the frequency view; density heights are fractions per unit, and without n you cannot recover a count." },
      ],
      explanation: "In density mode, AREA (height x width) carries the fraction of data. Multiply before you quote a percentage.",
    },
    {
      id: "mpf-as-2",
      prompt: "Why is the Freedman-Diaconis bin-width rule described as 'robust'?",
      options: [
        { text: "It always produces exactly the right number of bins", correct: false, feedback: "No rule is 'exactly right' — FD is a principled starting point, and bimodal data may need narrower bins than it suggests." },
        { text: "It builds its width from the IQR, so a handful of extreme outliers cannot inflate the bin width and smear out real structure", correct: true, feedback: "Exactly: the middle half of the data is a stable ruler; the range would let one wild point double every bin's width." },
        { text: "It works without sorting the data", correct: false, feedback: "Percentiles require sorted data (or an equivalent selection); the rule has no such speed trick." },
        { text: "It is robust because it ignores sample size", correct: false, feedback: "The opposite: the n^(1/3) term is the sample-size component — more data slowly buys narrower bins." },
      ],
      explanation: "Robust statistics resist contamination: IQR-based spread changes little when extremes run wild, so the FD rule's binning stays stable too.",
    },
    {
      id: "mpf-as-3",
      prompt: "In a drawn box plot, the caps (the short horizontal ends of the whiskers) sit at values 12 and 47, while Q1 - 1.5*IQR = 2 and Q3 + 1.5*IQR = 58. Why the difference?",
      options: [
        { text: "The fences were computed with the wrong IQR", correct: false, feedback: "Nothing is wrong — the fence and the cap are different objects by design, and this lesson's code verifies both." },
        { text: "Matplotlib shrinks whiskers by 10% for visibility", correct: false, feedback: "No such cosmetic adjustment exists; the geometry follows the rule exactly." },
        { text: "The caps show the 5th and 95th percentiles", correct: false, feedback: "Percentile whiskers are available via whis=(5, 95), but the default is the 1.5-IQR rule snapped to data." },
        { text: "The caps sit at the most extreme DATA values inside the fences (12 and 47); the fences (2 and 58) are rule positions that usually fall between observations", correct: true, feedback: "Right: whiskers snap to data, fences are arithmetic. The gap between them is where no observations live." },
      ],
      explanation: "Fences define where whiskers MAY reach; caps mark where they DO reach — the extreme observations inside the fences.",
    },
    {
      id: "mpf-as-4",
      prompt: "A box plot of website session lengths looks perfectly ordinary, but the analyst suspects two distinct visitor populations. What went wrong, and what is the fix?",
      options: [
        { text: "Nothing is wrong; box plots show all distributional detail", correct: false, feedback: "They show five numbers plus a flier rule — modality, gaps and tail shape are simply not in the glyph." },
        { text: "The box plot was drawn with the wrong whisker multiplier, hiding a mode", correct: false, feedback: "Whisker rules move fliers, not modes; a bimodal box looks ordinary under every multiplier." },
        { text: "Box plots do not encode modality — the five-number summary of a bimodal mixture can look unremarkable. Draw a violin plot or the raw points to see the two crowds", correct: true, feedback: "Correct: shape is exactly what the box discards; the violin (a KDE outline) or a jittered scatter restores it." },
        { text: "The fix is a bigger figsize", correct: false, feedback: "Resolution does not add information the glyph never encoded." },
      ],
      explanation: "The five-number summary compresses shape away. When shape could change the conclusion, draw the density or the points.",
    },
    {
      id: "mpf-as-5",
      prompt: "Two charts of the same weekly means: chart A shows SD bars, chart B shows 95% CI bars. B looks far more 'significant'. Why?",
      options: [
        { text: "The SD describes the spread of the individual weeks; the CI describes the precision of the mean — the CI is narrower by roughly a factor of sqrt(n) (and 1.96), so means separate more visibly", correct: true, feedback: "Exactly: different quantities, different claims. Neither chart lies; each answers a different question, and the label must say which." },
        { text: "Chart B was drawn with a smaller y-axis to exaggerate gaps", correct: false, feedback: "Same data, same means — the difference is the quantity drawn, not axis trickery." },
        { text: "CI bars are always shorter than SD bars by exactly 50%", correct: false, feedback: "The ratio depends on n and the multiplier (about 1.96/sqrt(n) here) — not a constant." },
        { text: "SD bars are simply the wrong plot and should never be drawn", correct: false, feedback: "SD bars are the right plot when the question is about the spread of the data itself." },
      ],
      explanation: "SD, SEM and CI are different claims wearing the same drawing style; the chart's label — not its geometry — tells the reader which claim was made.",
    },
    {
      id: "mpf-as-6",
      prompt: "Which statement about overlapping 95% confidence intervals is TRUE?",
      options: [
        { text: "If 95% CIs overlap, the groups are not significantly different", correct: false, feedback: "The most common misread in applied statistics; the difference's standard error is smaller than the visual gap suggests." },
        { text: "Overlapping CIs decide nothing in either direction: the difference may still be solidly established, and only the CI of the difference itself can settle it", correct: true, feedback: "Right — and the computed example in mp-25 proves it: overlapping intervals with a difference CI entirely below zero." },
        { text: "If 95% CIs overlap, the groups ARE significantly different", correct: false, feedback: "Overlap cannot establish that either — it is simply not the comparison that decides." },
        { text: "Overlap means one sample is a subset of the other", correct: false, feedback: "CI overlap is about intervals of means, not about data membership." },
      ],
      explanation: "Non-overlap implies a significant difference (conservatively); overlap implies nothing. Compute the difference's own interval.",
    },
    {
      id: "mpf-as-7",
      prompt: "A study reports r = -0.60 between study hours and exam errors, and calls the relationship '60% negative'. What is wrong with the sentence?",
      options: [
        { text: "r = -0.60 means the relationship is impossible", correct: false, feedback: "|r| = 0.60 is a moderate, perfectly possible linear association." },
        { text: "r can never be negative for exam data", correct: false, feedback: "Negative r is an ordinary downward line — more hours, fewer errors is precisely that." },
        { text: "r is not a percentage: -0.60 is a unit-free tightness measure. If a variance-flavoured number is wanted, r-squared = 0.36 says the line accounts for 36% of the variance — and neither number says anything about causation", correct: true, feedback: "Exactly: sign is direction, magnitude is tightness of the LINEAR fit; 'percent' invents a base that r does not have." },
        { text: "Nothing is wrong; r is conventionally quoted as a percentage", correct: false, feedback: "It emphatically is not; quoting r as percent is the first step to confusing it with r-squared." },
      ],
      explanation: "Quote r signed and plain; r-squared (here 0.36) is the fraction of variance the line accounts for; neither licenses causal language.",
    },
    {
      id: "mpf-as-8",
      prompt: "Why is the ECDF called the chart with 'no knobs' — and when should you reach for it in a group comparison?",
      options: [
        { text: "It should replace box plots entirely in comparisons", correct: false, feedback: "It is one honest option: boxes carry the five-number summary at a glance, ECDFs carry everything — the question chooses the chart." },
        { text: "Because it cannot be misread under any circumstances", correct: false, feedback: "It can: heights are cumulative fractions, not densities, and reading them as densities is a real mistake (mp-27's quiz covers it)." },
        { text: "Because it is the only chart matplotlib can draw without axes", correct: false, feedback: "It uses axes like everything else; 'no knobs' refers to its construction, not its plumbing." },
        { text: "Its construction is fully determined (sort; height = rank/n), so there is no bin width or bandwidth to argue about — ideal when binning choices would be contestable or when you want every observation visible", correct: true, feedback: "Right: no tuning parameters means no tuning arguments; the comparison reduces to vertical gaps you can measure (and summarize with the KS distance)." },
      ],
      explanation: "The ECDF's recipe has zero free parameters, which makes it the comparison of last resort against binning disputes — at the cost of being less instantly readable than a box.",
    },
  ],

  project: {
    title: "Three Cities, One Honest Report: the board's statistical annex",
    brief:
      "The Durian Delight board meets Friday, and Chaya's trend page (Part E's project) needs its statistical partner: ONE page that says, with evidence, how the three main cities differ. You will compose a five-panel annex as a single Figure, using the mosaic spelling from Part E and every discipline from Part F. The distribution panel overlays density histograms of Colombo, Kandy and Galle on ONE shared binning with sample sizes in the legend. The summary panel shows their box plots with mean markers, whiskers at the written 1.5-IQR rule. The evidence panel draws the three ECDFs on one ruler, annotating the largest vertical gap (the KS distance) between the two most different cities. The pricing panel replots the durian price experiment as a scatter with its regression line drawn ONLY over the observed price range, r and r-squared computed and printed. The verdict panel shows the three means with 95% CIs and — because overlapping CIs decide nothing — the Colombo-minus-Kandy difference with its own CI against a zero line. A printed certification block audits the page the way this course audits itself: density areas, quartile readbacks against the drawn boxes, the KS number, the fit's r-squared both ways, the difference verdict, and the shared-ruler check across panels — every check computed from the live objects, none hardcoded.",
    requirements: [
      "One Figure, figsize about (11, 8), built with plt.subplot_mosaic on a three-row drawing (a wide distribution panel beside a narrow box panel, then a wide ECDF panel beside the pricing panel, then a full-width verdict row) with layout='constrained' and a suptitle",
      "Distribution panel: density histograms of the three cities' daily samples on ONE pooled binning (np.histogram_bin_edges of the combined data), histtype='step', linewidth 2.5, with '(n=15)' in every legend entry",
      "Summary panel: box plots of the same three samples with showmeans=True, labels, and the y-axis shared with the distribution panel (sharey) so both views use one ruler",
      "Evidence panel: the three ECDFs on one axis via ax.ecdf, with a double-headed annotate arrow marking the largest vertical gap between Colombo and Kandy, and the gap's x location printed in the certification block",
      "Pricing panel: the eight (price, orders) weeks as a scatter with the least-squares line evaluated ONLY on np.linspace(price.min(), price.max(), 100), the slope in the legend, and axes distinct from the city panels",
      "Verdict panel: the three city means with 95% CI bars (z multiplier from NormalDist, capsize 6), plus a second axes-level element or inset showing the Colombo-minus-Kandy difference with its CI against an axhline(0) reference",
      "A printed certification block where every line is computed from the objects or the raw arrays: the three density area sums (each 1.0 within 0.001), the drawn box medians equal to np.median per city, the KS distance between Colombo and Kandy rounded to 4, r-squared both ways (1 - SSR/SST and r*r) agreeing within 1e-6, the difference CI verdict, and a final 'certified: True' only if every check passed",
    ],
    steps: [
      "Set up the spine data: the three cities' 15-value daily samples, the eight-week durian price experiment, and the pooled binning computed from the combined city data.",
      "Sketch the mosaic on paper (wide + narrow, wide + narrow, full width), then write it as a three-row drawing string with equal row lengths and build the figure with layout='constrained'.",
      "Fill the distribution panel: three ax.hist calls with the shared edges, density=True, histtype='step', and a legend carrying the n values.",
      "Fill the summary panel (boxplot with showmeans and labels) and share its y-axis with the distribution panel; add the pricing panel's scatter and observed-range line.",
      "Fill the evidence panel with the three ax.ecdf calls; compute the KS gap location and draw the annotate arrow between the Colombo and Kandy curves at that x.",
      "Fill the verdict panel: the three means with CI bars; then the difference marker with its CI and the zero reference line.",
      "Write the certification block, computing every check from the live objects and raw arrays; run until every check passes and the final line prints certified: True.",
      "Read the page as a director would: can you name the ordering of the cities, the strength of the pricing relationship, and the one difference the CI settles — without opening the printout?",
    ],
    starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from statistics import NormalDist

# --- the spine data ---
colombo = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71,
                    56, 44, 59, 67, 51, 48])
kandy = np.array([38, 29, 41, 33, 27, 36, 44, 31, 25,
                  39, 34, 28, 42, 30, 37])
galle = np.array([45, 52, 48, 39, 57, 43, 50, 55, 41,
                  46, 58, 44, 49, 53, 42])
price = np.array([200, 212, 224, 236, 248, 260, 272, 284])
orders = np.array([245, 210, 214, 190, 188, 172, 158, 136])

# TODO 1: pooled binning for the three cities
# TODO 2: the mosaic drawing and the constrained figure
# TODO 3: distribution + boxes (shared y), ECDFs + KS,
#          pricing scatter + line, means + difference CI
# TODO 4: the certification block, every check computed

# placeholder grid (runs; replace with your annex layout)
drawing = """AB
CD"""
fig, p = plt.subplot_mosaic(drawing, figsize=(11, 8))
fig.suptitle("TODO: the statistical annex")

print("certified:", True)
`,
    concepts: [
      "density histograms",
      "shared binning",
      "box plots",
      "ECDF",
      "KS distance",
      "regression line discipline",
      "confidence intervals",
      "the overlap trap",
      "mosaic layout",
      "self-auditing figures",
    ],
    solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from statistics import NormalDist

# --- the spine data ---
colombo = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71,
                    56, 44, 59, 67, 51, 48])
kandy = np.array([38, 29, 41, 33, 27, 36, 44, 31, 25,
                  39, 34, 28, 42, 30, 37])
galle = np.array([45, 52, 48, 39, 57, 43, 50, 55, 41,
                  46, 58, 44, 49, 53, 42])
price = np.array([200, 212, 224, 236, 248, 260, 272, 284])
orders = np.array([245, 210, 214, 190, 188, 172, 158, 136])
cities = [("Colombo", colombo), ("Kandy", kandy),
          ("Galle", galle)]
z = NormalDist().inv_cdf(0.975)

pooled = np.concatenate([c[1] for c in cities])
edges = np.histogram_bin_edges(pooled, bins=10)

# wide distribution + narrow boxes; wide ECDF + pricing;
# full-width verdict
drawing = """DDB
EER
VVV"""
fig, p = plt.subplot_mosaic(drawing, figsize=(11, 8),
                            layout="constrained")

# --- distribution: shared bins, density, step outlines ---
for name, data in cities:
    p["D"].hist(data, bins=edges, density=True,
                histtype="step", linewidth=2.5,
                label=f"{name} (n={data.size})")
p["D"].set_title("daily orders: density, shared bins")
p["D"].set_xlabel("daily orders")
p["D"].set_ylabel("fraction of days per order")
p["D"].legend(fontsize=8)

# --- boxes: five numbers + means, same ruler ---
bp = p["B"].boxplot([c[1] for c in cities],
                    showmeans=True,
                    labels=[c[0] for c in cities])
p["B"].sharey(p["D"])
p["B"].set_title("summaries")
p["B"].tick_params(axis="x", labelsize=8)

# --- ECDFs + the KS gap between Colombo and Kandy ---
for (name, data), color in zip(cities,
                               ["#0f766e", "#b45309",
                                "#4338ca"]):
    p["E"].ecdf(data, color=color, label=name)
def ecdf_at(s, q):
    xs = np.sort(s)
    return np.array([(xs <= t).sum() / xs.size
                     for t in q])
grid = np.sort(np.concatenate([colombo, kandy]))
fa, fb = ecdf_at(colombo, grid), ecdf_at(kandy, grid)
gaps = np.abs(fa - fb)
i = int(np.argmax(gaps))
p["E"].annotate("", xy=(grid[i], fb[i]),
                xytext=(grid[i], fa[i]),
                arrowprops=dict(arrowstyle="<->",
                                color="#404040"))
p["E"].set_title("ECDFs: the gap is the difference")
p["E"].set_xlabel("daily orders")
p["E"].set_ylabel("fraction of days at or below")
p["E"].legend(fontsize=8)

# --- pricing: scatter + observed-range line only ---
slope, intercept = np.polyfit(price, orders, 1)
p["R"].scatter(price, orders, s=50, color="#0f766e",
               zorder=3)
xs = np.linspace(price.min(), price.max(), 100)
p["R"].plot(xs, slope * xs + intercept,
            color="#b45309", linewidth=2,
            label=f"{slope:.2f} orders/rupee")
p["R"].set_title("the pricing experiment")
p["R"].set_xlabel("price (LKR per kg)")
p["R"].set_ylabel("weekly orders")
p["R"].legend(fontsize=8)

# --- verdict: means with CIs + difference with its CI ---
means = [c[1].mean() for c in cities]
sems = [c[1].std(ddof=1) / c[1].size ** 0.5
        for c in cities]
p["V"].bar([c[0] for c in cities], means,
           yerr=[z * s for s in sems], capsize=6,
           color=["#0f766e", "#b45309", "#4338ca"],
           alpha=0.85)
diff = float(colombo.mean() - kandy.mean())
se_d = float(np.sqrt(sems[0] ** 2 + sems[1] ** 2))
p["V"].annotate(
    f"Colombo-Kandy: {diff:.1f} "
    f"[{diff - z * se_d:.1f}, {diff + z * se_d:.1f}]",
    xy=(0.02, 0.92), xycoords="axes fraction",
    fontsize=9)
p["V"].set_title("means with 95% CIs; the difference "
                 "is the verdict")
p["V"].set_ylabel("mean daily orders")

fig.suptitle("Three cities, one honest report",
             fontsize=13)

# --- certification block: every check computed ---
dens_ok = True
for _, data in cities:
    h, _ = np.histogram(data, bins=edges,
                        density=True)
    dens_ok = dens_ok and abs(
        float(np.sum(h * np.diff(edges))) - 1.0) < 0.001
drawn_med = [float(ln.get_ydata()[0])
             for ln in bp["medians"]]
med_ok = drawn_med == [float(np.median(c[1]))
                       for c in cities]
ks = float(gaps.max())
r = float(np.corrcoef(price, orders)[0, 1])
pred = slope * price + intercept
r2_sums = 1 - float(np.sum((orders - pred) ** 2)) \\
    / float(np.sum((orders - orders.mean()) ** 2))
r2_ok = abs(r2_sums - r * r) < 1e-6
diff_ok = (diff - z * se_d > 0) or (diff + z * se_d < 0)

print("density areas sum to 1 :", dens_ok)
print("box medians = np.median:", med_ok)
print("KS(Colombo, Kandy)     :", round(ks, 4),
      "at x =", grid[i])
print("r                       :", round(r, 4))
print("r2 sums vs r*r agree    :", r2_ok)
print("difference CI verdict   :",
      "excludes 0" if diff_ok else "includes 0")
checks = [dens_ok, med_ok, r2_ok, diff_ok,
          ks > 0.5, abs(r) > 0.9]
print("certified:", all(checks))
`,
    extension:
      "The board asks for Jaffna added as a fourth city. Extend the mosaic drawing to fit, add Jaffna to every panel with a fourth Part D-safe color, and extend the certification with the KS distance of every city PAIR (six numbers) plus a printed ranking of the cities by median. Then write the one-sentence verdict a director would quote, as a comment.",
  },
};
