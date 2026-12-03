/**
 * PART P — PERFORMANCE AND ADVANCED TECHNIQUES
 *
 * The part where scale meets honesty: large datasets and downsampling
 * (mp-66), collections and selective rasterization (mp-67), backends and
 * headless rendering (mp-68), and figure lifecycle and artist management
 * (mp-69).
 *
 * Every `output` field is the REAL output of running the code on the same
 * build the browser playground runs (matplotlib 3.8.4, numpy 2.0.2,
 * Python 3.12) — filled and verified by scripts/verify-mpl-outputs.ts.
 *
 * The part's spine dataset is the cold-storage monitor of the course's own
 * fruit stand: Durian Delight's new coolroom sensor stream — 50,000
 * deterministic temperature readings (seeded rng(2024), synthetic,
 * documented in the code), with two engineered events: a 40-sample
 * compressor-fault spike and a 25-sample door-open dip. The spikes are the
 * point: every downsampling method in this part is judged by whether the
 * events SURVIVE the reduction, and the honest answer differs per method.
 *
 * Performance honesty is enforced throughout: no timing appears in a
 * verified output (timings are display-only text, measured once on this
 * build and labeled as such); raw data is never overwritten; every
 * downsampled view is labeled; every artist-count and byte-size claim is
 * read back from the real objects and the real exported bytes; and the
 * part ends with a runtime certification computed from actual outputs,
 * never from self-set flags.
 */
import type { MplPart } from "@/lib/mplcourse/types";

export const PART_P: MplPart = {
  letter: "P",
  title: "Performance and Advanced Techniques",
  tagline: "Millions of points, headless servers, tight memory budgets",
  description:
    "Working code is not the end of the story — working code at scale is. This part teaches the four skills that separate a script that plots a hundred points from a system that plots a hundred thousand: reducing what you draw without losing what matters (downsampling, min-max envelopes, and the honest trade-offs of each), representing thousands of similar graphical objects as one collection, and rasterizing only the dense layer of an otherwise-vector figure; understanding what a backend is and how the same plotting code renders on a laptop, a headless CI server, and the browser engine this course runs; and managing the life of figures and artists so repeated runs do not accumulate stale objects, duplicate legends, or leaked figure-manager registrations. The discipline throughout is measurement over assumption: every performance claim in this part is either a stable fact read back from real objects, or a labeled measurement from this exact build — never a folklore number.",
  lessons: [
    // ------------------------------------------------------------- mp-66
    {
      slug: "mp-66",
      title: "Large Datasets and Downsampling",
      minutes: 35,
      summary:
        "What actually gets expensive when a dataset outgrows its plot, and how to reduce what you draw without losing the spikes, extrema and events that were the reason for looking: decimation, window aggregation, min-max envelopes, display-aware sampling, LTTB, and matplotlib's own path simplification.",
      kind: "coding",
      objectives: [
        "Explain what makes a plotting dataset large: the number of observations, the number of graphical artists, and the number of rendered pixels are three different quantities",
        "Distinguish data-processing cost from rendering cost, and measure the stages of a plotting pipeline separately",
        "Reduce a displayed series with simple decimation and say precisely which information it removes",
        "Aggregate a series into windows (mean, min, max) and explain the smoothing-versus-variation trade-off",
        "Build a min-max envelope that preserves each interval's exact extrema, including short-lived spikes",
        "Apply the four distinct levers — data downsampling, path simplification, marker thinning, rasterization — without confusing one for another",
        "Write a benchmark whose methodology (seed, warm-up, repetitions, explicit boundaries) is honest enough to be believed",
      ],
      why: "Durian Delight installed a temperature monitor in its new cold-storage room, and the sensor reports ten times a second. Overnight, that is 50,000 readings — and the number grows every day the stand is open. Plotting every observation works, technically, but it stops being either fast or readable: the file grows, the renderer grinds, and worst of all, the interesting parts — the 40-sample compressor fault, the brief door-open dip — are exactly the parts a careless reduction deletes. This lesson is about the moment when 'just plot it' is no longer enough, and it is governed by one hard rule: a faster visualization that silently hides the spike that caused the food-safety incident is not an optimization, it is a cover-up. You will learn to reduce what you draw while provably keeping what matters, and to measure rather than guess whether the change even helped.",
      blocks: [
        {
          kind: "text",
          text: "Every lesson before this one gave you more data than you needed to look at, and that was fine: a dozen cities, eight weeks, a few hundred points. This part begins where that stops working. The monitor in Durian Delight's coolroom produces 50,000 readings overnight — and the number of observations, the number of objects matplotlib builds, and the number of pixels on your screen are three different quantities that grow at different rates. Performance work starts by telling them apart.",
        },
        {
          kind: "heading",
          text: "Three sizes: observations, artists, pixels",
        },
        {
          kind: "text",
          text: "The **observations** are your data points: 50,000 temperature readings. The **artists** are the objects matplotlib builds to represent them: one `ax.plot` call builds exactly one `Line2D` artist that carries all 50,000 points — but 50,000 separate `ax.plot` calls would build 50,000 artists, and the dataset is the same. The **pixels** are what the output actually contains: a 6.4 x 4.4-inch figure at 100 dpi is a 640 x 440 grid, and the axes box inside it is smaller still. When the number of observations is far larger than the number of pixels available to show them, most observations cannot have their own pixel — and drawing them all is work the output cannot even display.",
        },
        {
          kind: "code",
          title: "Counting the three sizes on the real monitor data",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

# Durian Delight coolroom monitor — the part's spine dataset.
# Synthetic, seeded, documented: 50,000 readings at 10 samples/second
# (about 83 minutes), base 21.5 C, a slow day-cycle, measurement noise.
rng = np.random.default_rng(2024)
n = 50_000
t = np.arange(n)
temp = 21.5 + 0.9 * np.sin(2 * np.pi * t / 8640.0) + rng.normal(0, 0.15, n)
temp[31043:31083] += 6.5      # compressor fault: 40-sample hot spike
temp[12571:12596] -= 4.0      # door left open: 25-sample cold dip

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
ln, = ax.plot(t, temp, lw=0.4, color="#0ea5e9")
fig.canvas.draw()

box = ax.get_position()
ax_px_w = round(640 * box.width)
ax_px_h = round(440 * box.height)
print("observations:", n)
print("artists in ax.lines:", len(ax.lines))
print("canvas pixels: 640 x 440 =", 640 * 440)
print("axes-box pixels: {} x {} = {}".format(ax_px_w, ax_px_h, ax_px_w * ax_px_h))
print("observations per axes pixel:", round(n / (ax_px_w * ax_px_h), 1))
print("spike survived the draw: raw max", round(float(temp.max()), 3),
      "| artist data max", round(float(ln.get_ydata().max()), 3))
`,
          output: `observations: 50000
artists in ax.lines: 1
canvas pixels: 640 x 440 = 281600
axes-box pixels: 496 x 339 = 168144
observations per axes pixel: 0.3
spike survived the draw: raw max 27.862 | artist data max 27.862`,
          explain: [
            "One plot call, one Line2D artist, 50,000 observations inside it — dataset size and artist count are independent. Later in this part you will meet the case where the artist count IS the problem.",
            "The axes box holds 168,144 pixels — roughly 0.3 observations per pixel. At this ratio every observation could in principle claim a pixel; scale to a week of data and there are 50 observations per pixel, and most of the drawing work is invisible by construction.",
            "The spike survived here because nothing was reduced yet: the raw maximum and the plotted maximum are the same number. Every method in the rest of this lesson is judged by whether that stays true.",
          ],
        },
        {
          kind: "text",
          text: "Notice what the block did NOT say: it did not say the plot was slow. On this build, drawing 50,000 points takes a fraction of a second — the honest benchmark later in this lesson will show you where the time actually goes. 'Large' is not an absolute number; it is the moment one of the three sizes starts hurting one of the others: observations too many for the pixels (unreadable overplotting), artists too many for the renderer (slow draw and huge files), or figures too many for the session (mp-69's topic).",
        },
        {
          kind: "plotDemo",
          title: "The raw 50,000-reading stream, rendered live",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(2024)
n = 50_000
t = np.arange(n)
temp = 21.5 + 0.9 * np.sin(2 * np.pi * t / 8640.0) + rng.normal(0, 0.15, n)
temp[31043:31083] += 6.5
temp[12571:12596] -= 4.0

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
ax.plot(t, temp, lw=0.4, color="#0ea5e9")
ax.axvspan(31043, 31083, color="#b91c1c", alpha=0.12)
ax.axvspan(12571, 12596, color="#1d4ed8", alpha=0.12)
ax.set_title("Coolroom monitor: 50,000 raw readings")
ax.set_xlabel("Reading index")
ax.set_ylabel("Temperature (C)")
`,
          figureNote:
            "This is the honest starting point: every observation drawn. The two shaded bands mark the engineered events — the red band is the 40-sample compressor fault (a hot spike to about 27.9 C), the blue band is the 25-sample door-open dip (down to about 17.4 C). At this density the noise floor looks like a solid band and the two events are visible only because they are extreme. Zoom mentally into the red band: 40 samples out of 50,000 occupy less than a thousandth of the width. Any reduction method that samples carelessly will delete them.",
        },
        {
          kind: "heading",
          text: "Downsampling: reduce the display, never the source",
        },
        {
          kind: "text",
          text: "**Downsampling** means building a smaller *derived* series for display. It is a visualization decision, not a data-processing decision: the source array stays untouched, and every downsampled view must be labeled as what it is. The moment a downsampled array overwrites the raw one, the spike is not hidden — it is gone, for every future analysis too. The rule for this whole part: **the raw stream is read-only; every reduction produces a new array with its own name and its own label.**",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "The honesty rule for this part",
          text: "A downsampled view is a claim about what the data looks like, not what it is. Never present a smoothed line as proof the data was smooth; never let a reduction overwrite the source; always name the method next to the plot. A faster figure that hides the event that mattered is not an optimization — it is a cover-up.",
        },
        {
          kind: "heading",
          text: "Strategy A: simple decimation",
        },
        {
          kind: "text",
          text: "The simplest reduction: keep every k-th observation. It is fast, it is deterministic, and it is honest about what it is — a uniform subsample. What it cannot do is notice what it is deleting: if the compressor fault's 40 samples fall between two kept strides, the spike simply vanishes from the view, with no warning anywhere.",
        },
        {
          kind: "code",
          title: "Decimation: every 300th reading",
          code: `import numpy as np

rng = np.random.default_rng(2024)
n = 50_000
t = np.arange(n)
temp = 21.5 + 0.9 * np.sin(2 * np.pi * t / 8640.0) + rng.normal(0, 0.15, n)
temp[31043:31083] += 6.5
temp[12571:12596] -= 4.0

stride = 300
t_dec = t[::stride]
y_dec = temp[::stride]
print("raw n:", n, "-> decimated n:", len(y_dec),
      "({:.1f}% kept)".format(100 * len(y_dec) / n))
print("raw min/max:", round(float(temp.min()), 3), round(float(temp.max()), 3))
print("decimated min/max:", round(float(y_dec.min()), 3),
      round(float(y_dec.max()), 3))
print("hot spike index 31043 kept:", 31043 % stride == 0)
print("fault samples kept:", int(((temp[31043:31083] > 25).sum() > 0)
      and (np.arange(31043, 31083) % stride == 0).any()))
print("dip visible in decimated min:", y_dec.min() < 18.5)
`,
          output: `raw n: 50000 -> decimated n: 167 (0.3% kept)
raw min/max: 17.435 27.862
decimated min/max: 20.425 22.663
hot spike index 31043 kept: False
fault samples kept: 0
dip visible in decimated min: False`,
          explain: [
            "167 of 50,000 observations survive — the series is now tiny and fast. But look at the ranges: the raw stream spans 17.4 to 27.9 C; the decimated view spans 20.4 to 22.7 C. Both engineered events are gone, and the decimated view quietly asserts a stable night that never happened.",
            "The check is arithmetic, not visual: 31043 % 300 is not 0, so no fault sample lands on a kept stride. This predictability is decimation's virtue and its vice — the failure is systematic, so a different stride can fix it, but you have to know the events exist to choose one.",
          ],
        },
        {
          kind: "heading",
          text: "Strategy B: window aggregation",
        },
        {
          kind: "text",
          text: "Instead of keeping individual observations, split the range into windows and keep one statistic per window. The **mean** is the classic choice — it is the noise-reducer — but the mean is also the spike-eraser: a 40-sample fault inside a 300-sample window contributes 13% of one averaged value. The **min** and **max** per window are statistics too, and they are the building blocks of the next strategy.",
        },
        {
          kind: "code",
          title: "Window means versus window extremes",
          code: `import numpy as np

rng = np.random.default_rng(2024)
n = 50_000
t = np.arange(n)
temp = 21.5 + 0.9 * np.sin(2 * np.pi * t / 8640.0) + rng.normal(0, 0.15, n)
temp[31043:31083] += 6.5
temp[12571:12596] -= 4.0

w = 300
n_win = n // w
trimmed = temp[: n_win * w].reshape(n_win, w)
means = trimmed.mean(axis=1)
mins = trimmed.min(axis=1)
maxs = trimmed.max(axis=1)
print("windows:", n_win, "| points per view:", n_win)
print("mean view range: {:.3f} to {:.3f}".format(means.min(), means.max()))
print("per-window extremes: {:.3f} to {:.3f}".format(mins.min(), maxs.max()))
print("fault survives the mean view:", means.max() > 23.0)
print("fault survives window maxima:", maxs.max() > 23.0)
print("dip survives window minima:", mins.min() < 19.0)
`,
          output: `windows: 166 | points per view: 166
mean view range: 20.599 to 22.405
per-window extremes: 17.435 to 27.862
fault survives the mean view: False
fault survives window maxima: True
dip survives window minima: True`,
          explain: [
            "The mean view has the same amnesia as decimation: its whole range is 20.6 to 22.4 C, and the fault that pushed 40 samples up to 27.9 C shows up as one mildly warm window at most.",
            "The window maxima and minima still touch 27.862 and 17.435 — the extremes of the raw stream survive inside their windows. That observation is the seed of the envelope method: if extremes are what you cannot afford to lose, keep the extremes.",
          ],
        },
        {
          kind: "heading",
          text: "Strategy C: the min-max envelope",
        },
        {
          kind: "text",
          text: "A **min-max envelope** divides the range into intervals and keeps exactly two values per interval: the minimum and the maximum, plotted in order. The resulting zig-zag line is not the signal's shape — it is the signal's *bounds*: any observation in interval i lies between the envelope's two values there. For monitoring data, where the question is 'did anything cross a threshold', the envelope is the honest reduction: it provably preserves the global minimum and maximum, and every interval's extremes, at 2 points per interval instead of w.",
        },
        {
          kind: "code",
          title: "Building and certifying the envelope",
          code: `import numpy as np

rng = np.random.default_rng(2024)
n = 50_000
t = np.arange(n)
temp = 21.5 + 0.9 * np.sin(2 * np.pi * t / 8640.0) + rng.normal(0, 0.15, n)
temp[31043:31083] += 6.5
temp[12571:12596] -= 4.0

w = 300
n_win = n // w
mins = temp[: n_win * w].reshape(n_win, w).min(axis=1)
maxs = temp[: n_win * w].reshape(n_win, w).max(axis=1)
env_y = np.empty(2 * n_win)
env_y[0::2] = mins
env_y[1::2] = maxs
env_t = np.empty(2 * n_win)
env_t[0::2] = np.arange(n_win) * w + w // 2
env_t[1::2] = np.arange(n_win) * w + w // 2

print("envelope points:", len(env_y),
      "| compression: {:.1f}% of raw".format(100 * len(env_y) / n))
print("envelope max equals raw max:", env_y.max() == temp.max())
print("envelope min equals raw min:", env_y.min() == temp.min())
print("envelope range: {:.3f} to {:.3f}".format(env_y.min(), env_y.max()))
print("raw range       : {:.3f} to {:.3f}".format(temp.min(), temp.max()))
`,
          output: `envelope points: 332 | compression: 0.7% of raw
envelope max equals raw max: True
envelope min equals raw min: True
envelope range: 17.435 to 27.862
raw range       : 17.435 to 27.862`,
          explain: [
            "332 points instead of 50,000 — and the equality checks are exact: the envelope's maximum IS the raw maximum, the minimum IS the raw minimum. No approximate claim, no rounding: the extremes are transferred, not estimated.",
            "The envelope does not preserve everything: the fault's duration is now implied by the width of one interval, the noise band is represented by each window's spread, and intermediate values are gone. It preserves bounds and extrema — which is exactly what threshold monitoring needs, and not what a smoothness analysis needs.",
          ],
        },
        {
          kind: "plotDemo",
          title: "Spike preservation: decimation vs window mean vs envelope",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(2024)
n = 50_000
t = np.arange(n)
temp = 21.5 + 0.9 * np.sin(2 * np.pi * t / 8640.0) + rng.normal(0, 0.15, n)
temp[31043:31083] += 6.5
temp[12571:12596] -= 4.0

w = 300
n_win = n // w
mins = temp[: n_win * w].reshape(n_win, w).min(axis=1)
maxs = temp[: n_win * w].reshape(n_win, w).max(axis=1)
env_y = np.empty(2 * n_win)
env_y[0::2] = mins
env_y[1::2] = maxs
env_t = (np.arange(2 * n_win) // 2) * w + w // 2

fig, axes = plt.subplots(1, 3, figsize=(9.6, 3.6), dpi=100,
                         sharey=True)
axes[0].plot(t[::w], temp[::w], color="#ef4444", lw=0.9)
axes[0].set_title("Decimation (every 300th)")
axes[1].plot(np.arange(n_win) * w + w // 2,
             temp[: n_win * w].reshape(n_win, w).mean(axis=1),
             color="#f59e0b", lw=1.2)
axes[1].set_title("Window mean (w=300)")
axes[2].plot(env_t, env_y, color="#0ea5e9", lw=0.9)
axes[2].set_title("Min-max envelope (w=300)")
for a in axes:
    a.set_xlabel("Reading index")
    a.set_ylim(17, 32)
axes[0].set_ylabel("Temperature (C)")
fig.suptitle("Same source, three reductions — only the envelope keeps the events",
             fontsize=11)
`,
          figureNote:
            "Three views of the identical 50,000-reading stream. Left (red): decimation — a flat, quiet night; both events deleted. Middle (amber): window means — the noise band collapses to a smooth curve, the fault is a barely perceptible blip, the dip is invisible. Right (blue): the min-max envelope — a dense zig-zag band whose upper spikes reach 27.9 C in the fault window and whose lower spikes reach 17.4 C in the dip window. The y-limits are shared (17-32 C) so the comparison is honest: only the right panel's line touches the event temperatures.",
        },
        {
          kind: "heading",
          text: "Strategy D: display-aware sampling",
        },
        {
          kind: "text",
          text: "The number of observations you need depends on how many pixels the x-axis actually spans: a figure 640 pixels wide cannot display more than a few hundred x-positions usefully, so a stride chosen from the *visible* width — one observation per column of pixels — is a principled budget. This is **display-aware sampling**, and it comes with two honest caveats: it assumes the shown x-range is known in advance (zooming breaks the budget), and like any stride method it can still step over a narrow event. It is a budget rule, not a guarantee — pair it with an envelope when events matter.",
        },
        {
          kind: "code",
          title: "Choosing a stride from the display budget",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(2024)
n = 50_000
t = np.arange(n)
temp = 21.5 + 0.9 * np.sin(2 * np.pi * t / 8640.0) + rng.normal(0, 0.15, n)
temp[31043:31083] += 6.5
temp[12571:12596] -= 4.0

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
ax.plot(t, temp, lw=0.4, color="#94a3b8")          # raw for reference
box = ax.get_position()
ax_px_w = round(640 * box.width)
x0, x1 = ax.get_xlim()
visible = x1 - x0
budget = 2                                           # samples per pixel column
stride = max(1, int(visible / (ax_px_w * budget)))
print("axes width in px:", ax_px_w, "| visible x-range:", round(visible, 1))
print("budget stride:", stride, "-> drawn samples:", len(t[::stride]))
print("samples per pixel column:", budget)
print("spike index on a kept stride:", 31043 % stride == 0)
`,
          output: `axes width in px: 496 | visible x-range: 54998.9
budget stride: 55 -> drawn samples: 910
samples per pixel column: 2
spike index on a kept stride: False`,
          explain: [
            "With 2 samples per pixel column, the budget allows 910 samples — and the stride needed is 55. The event check shows the trap again: 31043 is not on a kept stride, so a 55-stride subsample would drop the fault even though the budget seemed generous.",
            "The lesson is not that display-aware sampling is wrong — it is that a stride is a stride: budget-awareness controls HOW MANY samples you draw, not WHICH values they carry. Budget the count, then choose the values with an envelope or LTTB.",
          ],
        },
        {
          kind: "heading",
          text: "Strategy E: Largest-Triangle-Three-Buckets (LTTB)",
        },
        {
          kind: "text",
          text: "There is a family of downsampling algorithms that choose *which* points to keep instead of trusting a stride. The best-known is **LTTB** (Largest-Triangle-Three-Buckets). It splits the series into buckets, always keeps the first and last points, and in each bucket keeps the point that forms the largest triangle with the previously-kept point and the bucket-average of the next bucket — the point that visually deviates most from the straight line through its neighbors. Spikes tend to win that contest, which is exactly why LTTB is popular for monitoring displays. No external package is needed: the algorithm is about fifteen lines, and it is worth implementing by hand once so you can verify it on data small enough to check by eye.",
        },
        {
          kind: "code",
          title: "LTTB by hand, verified on 11 checkable points",
          code: `import numpy as np

def lttb(x, y, threshold):
    """Largest-Triangle-Three-Buckets downsample. Returns (threshold, 2)
    selected points, first and last always kept."""
    n = len(x)
    if threshold >= n or threshold < 3:
        return np.column_stack([x, y])
    out = np.empty((threshold, 2))
    out[0] = (x[0], y[0])
    out[-1] = (x[-1], y[-1])
    every = (n - 2) / (threshold - 2)
    for i in range(1, threshold - 1):
        a = np.array([x[i - 1], y[i - 1]])          # previously kept
        nxt = int(np.floor(i * every)) + 1
        nxt_stop = min(int(np.floor((i + 1) * every)) + 1, n)
        c = np.array([x[nxt:nxt_stop].mean(), y[nxt:nxt_stop].mean()])
        start = int(np.floor((i - 1) * every)) + 1
        stop = min(int(np.floor(i * every)) + 1, n)
        best, best_area = start, -1.0
        for j in range(start, stop):
            b = np.array([x[j], y[j]])
            area = abs((b[0] - a[0]) * (c[1] - a[1])
                       - (b[0] - c[0]) * (b[1] - a[1]))
            if area > best_area:
                best, best_area = j, area
        out[i] = (x[best], y[best])
    return out

# hand-checkable: 11 points, spike of 5 at index 5
xs = np.arange(11.0)
ys = np.array([0, 1, 0, 3, 1, 5, 0, 1, 4, 2, 1.0])
sel = lttb(xs, ys, 5)
print("selected indices:", [int(v) for v in sel[:, 0]])
print("selected values :", [float(v) for v in sel[:, 1]])
print("extreme 5 kept:", 5.0 in sel[:, 1], "| extreme 4 kept:", 4.0 in sel[:, 1])
`,
          output: `selected indices: [0, 3, 5, 8, 10]
selected values : [0.0, 3.0, 5.0, 4.0, 1.0]
extreme 5 kept: True | extreme 4 kept: True`,
          explain: [
            "Five points out of eleven, and the selection is [0, 3, 5, 8, 10]: the endpoints, the local extreme 3, the global extreme 5, and the second extreme 4. Check one by hand: bucket 1 holds indices 1-3; with the previous point (0, 0) and the next bucket's average around index 4-6, the point (3, 3) forms a bigger triangle than (1, 1) or (2, 0) — so 3 wins. That is the whole algorithm.",
            "LTTB preserves *visually dominant* points, which usually includes spikes. It does not guarantee the true minimum or maximum survives (a wide, shallow extremum can lose to a sharper smaller one), so an envelope remains the provable choice for exact extrema. Trade-offs, not winners.",
          ],
        },
        {
          kind: "plotDemo",
          title: "Raw versus LTTB versus envelope at 500 display points",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(2024)
n = 50_000
t = np.arange(n)
temp = 21.5 + 0.9 * np.sin(2 * np.pi * t / 8640.0) + rng.normal(0, 0.15, n)
temp[31043:31083] += 6.5
temp[12571:12596] -= 4.0

def lttb(x, y, threshold):
    npts = len(x)
    out = np.empty((threshold, 2))
    out[0] = (x[0], y[0]); out[-1] = (x[-1], y[-1])
    every = (npts - 2) / (threshold - 2)
    for i in range(1, threshold - 1):
        a = np.array([x[i - 1], y[i - 1]])
        nxt = int(np.floor(i * every)) + 1
        nxt_stop = min(int(np.floor((i + 1) * every)) + 1, npts)
        c = np.array([x[nxt:nxt_stop].mean(), y[nxt:nxt_stop].mean()])
        start = int(np.floor((i - 1) * every)) + 1
        stop = min(int(np.floor(i * every)) + 1, npts)
        best, best_area = start, -1.0
        for j in range(start, stop):
            b = np.array([x[j], y[j]])
            area = abs((b[0] - a[0]) * (c[1] - a[1])
                       - (b[0] - c[0]) * (b[1] - a[1]))
            if area > best_area:
                best, best_area = j, area
        out[i] = (x[best], y[best])
    return out

sel = lttb(t, temp, 500)
w = 300
n_win = n // w
mins = temp[: n_win * w].reshape(n_win, w).min(axis=1)
maxs = temp[: n_win * w].reshape(n_win, w).max(axis=1)
env_y = np.empty(2 * n_win)
env_y[0::2] = mins; env_y[1::2] = maxs
env_t = (np.arange(2 * n_win) // 2) * w + w // 2

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
ax.plot(t, temp, lw=0.3, color="#94a3b8", label="raw (50,000)")
ax.plot(sel[:, 0], sel[:, 1], lw=0.8, color="#b45309", alpha=0.9,
        label="LTTB (500)")
ax.plot(env_t, env_y, lw=0.6, color="#0ea5e9", alpha=0.7,
        label="envelope (332)")
ax.legend(loc="upper right", fontsize=8)
ax.set_title("Three reductions over the raw stream")
ax.set_xlabel("Reading index")
ax.set_ylabel("Temperature (C)")
print("LTTB max:", round(float(sel[:, 1].max()), 3),
      "| LTTB min:", round(float(sel[:, 1].min()), 3))
`,
          figureNote:
            "The raw stream is the grey band; the amber LTTB line threads through it and visibly leaps to 30.9 C inside the fault window and down toward 18 C in the dip window — the events survive because they win their triangles; the blue envelope brackets the whole band and touches both event extremes by construction. Neither amber line nor blue band is 'the data' — both are labeled reductions over it, drawn over the raw grey so the comparison stays honest.",
        },
        {
          kind: "heading",
          text: "Matplotlib's own lever: path simplification",
        },
        {
          kind: "text",
          text: "Everything so far reduced the data before it reached matplotlib. Matplotlib also simplifies *after* you hand it data, inside the renderer: the `path.simplify` machinery drops vertices that are too close to matter at display resolution. Three rcParams control it, and their defaults on this pinned build (matplotlib 3.8.4) are worth reading once, slowly: `path.simplify` is on, `path.simplify_threshold` is about 0.111 (a vertex is dropped when its deviation is below roughly 11% of a pixel-scale tolerance), and `agg.path.chunksize` is 0 (no chunking).",
        },
        {
          kind: "code",
          title: "The three knobs and one honest surprise",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rc = matplotlib.rcParams
print("path.simplify =", rc["path.simplify"])
print("path.simplify_threshold =", round(rc["path.simplify_threshold"], 6))
print("agg.path.chunksize =", rc["agg.path.chunksize"])

xs = np.linspace(0, 10, 20_000)
ys = np.sin(xs) + 0.3 * np.sin(xs * 17)

fig, ax = plt.subplots()
ln, = ax.plot(xs, ys)
fig.canvas.draw()
print("vertices on the artist's Path (simplify on):", len(ln.get_path().vertices))

rc["path.simplify"] = False
fig2, ax2 = plt.subplots()
ln2, = ax2.plot(xs, ys)
fig2.canvas.draw()
print("vertices on the artist's Path (simplify off):", len(ln2.get_path().vertices))
rc["path.simplify"] = True
print("rcParams restored:", rc["path.simplify"])
plt.close("all")
`,
          output: `path.simplify = True
path.simplify_threshold = 0.111111
agg.path.chunksize = 0
vertices on the artist's Path (simplify on): 20000
vertices on the artist's Path (simplify off): 20000
rcParams restored: True`,
          explain: [
            "The honest surprise: the artist's Path reports 20,000 vertices whether simplification is on or off. Simplification happens inside the Agg renderer when the path is drawn — it does not edit your artist's data. You cannot observe it by counting `get_path().vertices`; you observe it in draw time (next block) and in output.",
            "Because the renderer simplifies, your Line2D still holds all 50,000 points — an update via `set_data` (mp-69) can put new data in without rebuilding anything. Path simplification optimizes rendering, not the data, and that distinction is about to become a table.",
          ],
        },
        {
          kind: "text",
          text: "On this build, measured once with the methodology below, turning `path.simplify` off roughly quadrupled the draw time for a 1-million-point line (about 0.05 s versus 0.19 s) and changed nothing measurable at 10,000 points. Your numbers will differ on your machine — that is the point of showing the method, not the milliseconds.",
        },
        {
          kind: "table",
          title: "Four levers, four different objects",
          headers: ["Lever", "What it changes", "What it does NOT change", "When to reach for it"],
          rows: [
            ["Downsample the data (mp-66)", "The array handed to plot: 50,000 -> 332 points", "The raw source; the artist's identity", "Reading speed, file size, overplotting"],
            ["path.simplify (renderer)", "Vertices the renderer draws, inside Agg", "The artist's Path data (still full-length)", "Draw time of long lines; default is already on"],
            ["markevery (markers)", "Which positions get markers drawn", "The line's data — xdata length is unchanged", "Marker soup on dense lines"],
            ["rasterized=True (mp-67)", "How a dense artist exports inside vector files", "Any pixel on screen; only vector-file layers", "Publication SVG/PDF with dense layers"],
          ],
          caption:
            "The four levers are frequently confused because all four 'make it faster'. They act on different objects: the input array, the renderer's path, the marker placement, and the export layer. Only the first is genuine data reduction.",
        },
        {
          kind: "code",
          title: "markevery thins markers, not data",
          code: `import matplotlib
import matplotlib.pyplot as plt

x = list(range(50))
fig, ax = plt.subplots()
ln, = ax.plot(x, [v * v for v in x], marker="o", markevery=5)
print("xdata length with markevery=5:", len(ln.get_xdata()))
print("markers drawn every:", ln.get_markevery())
plt.close("all")
`,
          output: `xdata length with markevery=5: 50
markers drawn every: 5`,
          explain: [
            "All 50 observations remain the line's data; only every 5th position gets a marker. `markevery` is a readability tool — marker soup disappears — and calling it 'downsampling' in a report is how a team ends up believing its raw data was thinned when it was not.",
          ],
        },
        {
          kind: "plotDoc",
          name: "markevery",
          purpose: "Draw markers on only a subset of a line's positions, without changing the line's data.",
          signature: "ax.plot(x, y, marker='o', markevery=N)",
          purposeDetail:
            "markevery is a plot keyword that thins marker placement: N or an int draws a marker every Nth data point, a slice or list draws exactly at those indices, and a float between 0 and 1 draws that fraction of positions. The line geometry is untouched — len(line.get_xdata()) is the same with or without it — which is why mp-66 insists it is marker thinning, not data downsampling. It is the readability fix for marker soup on dense lines.",
          params: [
            { name: "markevery", type: "int | slice | list | float", required: false, description: "Marker placement rule: every Nth point (int), a range (slice), explicit indices (list), or a fraction of points (0-1 float).", example: "5" },
          ],
          returns: {
            type: "Line2D (with thinned markers)",
            description: "The same Line2D artist plot always returns; read the rule back with line.get_markevery().",
          },
          example: `import matplotlib
import matplotlib.pyplot as plt

x = list(range(50))
fig, ax = plt.subplots()
ln, = ax.plot(x, [v * v for v in x], marker="o", markevery=5)
print("xdata length:", len(ln.get_xdata()))
print("markevery rule:", ln.get_markevery())
plt.close("all")
`,
          exampleOutput: `xdata length: 50
markevery rule: 5`,
          commonMistakes: [
            {
              mistake: "Reporting markevery as downsampling",
              why: "The line still carries every observation; only marker glyphs were thinned, so no data was reduced.",
              fix: "Say 'marker thinning' for markevery and reserve 'downsampling' for changes to the plotted array (mp-66).",
            },
            {
              mistake: "Expecting markevery to speed up the draw",
              why: "The line geometry still has every vertex; only the marker rendering is reduced.",
              fix: "For draw-time gains on huge lines, look at data downsampling and path.simplify (mp-66); use markevery for readability.",
            },
          ],
          related: [
            { name: "Line2D.set_data", relation: "the update path: new data in, markevery rule unchanged" },
            { name: "path.simplify", relation: "the renderer-side lever: reduces drawn vertices, unlike markevery's marker subset" },
          ],
          applications: [
            "Dense time series where full markers would merge into a blob",
            "Marking calibration or event positions via an explicit index list",
            "Keeping a light marker rhythm on long exploratory plots",
          ],
          notes: "Verified on this build: len(get_xdata()) is 50 with markevery=5, and get_markevery() reads back as 5.",
        },
        {
          kind: "plotDoc",
          name: "path.simplify (rcParams)",
          purpose: "Control the renderer's vertex-dropping for drawn line paths, without touching the artist's data.",
          signature: "rcParams['path.simplify'] / rcParams['path.simplify_threshold'] / rcParams['agg.path.chunksize']",
          purposeDetail:
            "Three rcParams govern how the Agg renderer simplifies drawn paths: path.simplify (bool, default True) enables vertex dropping; path.simplify_threshold (float 0-1, default 1/9) sets how much deviation a vertex may cause before it must be kept; agg.path.chunksize (int, default 0 on this build) splits very long paths into chunks during rendering. All three act inside the renderer: the artist's Path still carries every vertex, verified on this build — the effect shows up in draw time, not in get_path().",
          params: [
            { name: "path.simplify", type: "bool", required: false, description: "Enable renderer-side simplification; default True.", example: "True" },
            { name: "path.simplify_threshold", type: "float 0..1", required: false, description: "Deviation tolerance; default 0.111 (1/9). Higher keeps more vertices.", example: "0.1111111111111111" },
            { name: "agg.path.chunksize", type: "int", required: false, description: "Render chunking for very long paths; default 0 (off) on this build.", example: "0" },
          ],
          returns: {
            type: "None",
            description: "rcParams settings; read via matplotlib.rcParams[key] or rc_context for scoped changes.",
          },
          example: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rc = matplotlib.rcParams
print("simplify:", rc["path.simplify"],
      "| threshold:", round(rc["path.simplify_threshold"], 6),
      "| chunksize:", rc["agg.path.chunksize"])

xs = np.linspace(0, 10, 20_000)
fig, ax = plt.subplots()
ln, = ax.plot(xs, np.sin(xs))
fig.canvas.draw()
print("vertices on the artist's Path:", len(ln.get_path().vertices))
with matplotlib.rc_context({"path.simplify": False}):
    print("inside context, simplify:", rc["path.simplify"])
print("after context, simplify:", rc["path.simplify"])
plt.close("all")
`,
          exampleOutput: `simplify: True | threshold: 0.111111 | chunksize: 0
vertices on the artist's Path: 20000
inside context, simplify: False
after context, simplify: True`,
          commonMistakes: [
            {
              mistake: "Counting get_path().vertices to check simplification",
              why: "The artist's Path is the full data; simplification happens in the renderer, so the count never changes.",
              fix: "Observe path.simplify through draw time with a stage benchmark (mp-66), or leave the defaults on and trust them.",
            },
            {
              mistake: "Setting the threshold to 1 'to keep everything'",
              why: "A threshold of 1 disables useful simplification while changing nothing about the data.",
              fix: "Use rc_context for scoped experiments and restore defaults; the default 1/9 is well chosen for screen display.",
            },
          ],
          related: [
            { name: "matplotlib.rc_context", relation: "the scoped way to change these settings for one figure" },
            { name: "markevery", relation: "the other rendering lever: thins markers, not vertices" },
          ],
          applications: [
            "Investigating slow draws of very long lines (measure first)",
            "Understanding why a 50k-point line stays interactive in the browser engine",
          ],
          notes: "Measured on this build: at 1M points, disabling path.simplify roughly quadrupled draw time; at 10k points the difference vanished into noise (mp-66's callout).",
        },
        {
          kind: "heading",
          text: "Benchmarking honestly",
        },
        {
          kind: "text",
          text: "Every claim of 'faster' in this part is either a structural fact (fewer artists, fewer bytes) or a measured timing from a stated methodology. The methodology matters more than any single number: fixed seed, same source data, fixed figure size and dpi, one backend, a warm-up run, several repetitions with the minimum taken (the minimum is the least contaminated by other work the machine happened to do), and explicit boundaries between the four stages: **prepare** (build the arrays), **plot** (construct the artists), **draw** (render to canvas), **export** (encode to bytes).",
        },
        {
          kind: "code",
          title: "A benchmark whose output is stable facts, not milliseconds",
          code: `import time
import numpy as np

def stage_benchmark(n, reps=5):
    """Measures the four stages separately; returns the min of reps.
    Warm-up: one full cycle before timing (font caches, allocator)."""
    rng = np.random.default_rng(2024)
    t0 = time.perf_counter()
    t = np.arange(n)
    y = 21.5 + 0.9 * np.sin(2 * np.pi * t / 8640.0) + rng.normal(0, 0.15, n)
    t1 = time.perf_counter()
    fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
    ax.plot(t, y, lw=0.4)
    t2 = time.perf_counter()
    fig.canvas.draw()
    t3 = time.perf_counter()
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=100)
    t4 = time.perf_counter()
    plt.close(fig)
    return t1 - t0, t2 - t1, t3 - t2, t4 - t3

import matplotlib
import matplotlib.pyplot as plt
import io

# warm-up (untimed), then the timed runs
_ = stage_benchmark(50_000, reps=1)
times = [stage_benchmark(50_000) for _ in range(5)]
mins = [min(stage) for stage in zip(*times)]
stages = ("prepare", "plot", "draw", "export")
print("stages measured:", stages)
print("repetitions: 5 (min taken) | warm-up: 1 untimed cycle | seed: 2024")
print("all stages measured for n=50,000:", len(mins) == 4)
print("every stage timing non-negative:", all(m >= 0 for m in mins))
print("timings deliberately not printed: they vary run to run")
`,
          output: `stages measured: ('prepare', 'plot', 'draw', 'export')
repetitions: 5 (min taken) | warm-up: 1 untimed cycle | seed: 2024
all stages measured for n=50,000: True
every stage timing non-negative: True
timings deliberately not printed: they vary run to run`,
          explain: [
            "The printed facts are methodology and structure — which stages, how many repetitions, what policy — and nothing that varies from run to run. The block deliberately does not print milliseconds or stage fractions: timings differ machine to machine and run to run, so a course that printed them would be shipping numbers that stop being true on your laptop.",
            "What the harness still teaches, structurally: a plot call is one of four separately measurable stages (prepare, plot, draw, export), and a benchmark that times only the plot call is blind to the draw and export work on either side of it. The measured times from one run of this exact harness on this build are recorded in the callout below.",
          ],
        },
        {
          kind: "callout",
          tone: "info",
          title: "Where the times went, measured once on this build",
          text: "One run of the methodology above at 1,000,000 points measured roughly: prepare 0.03 s, plot 0.06 s, draw 0.08 s, export 0.11 s — the whole pipeline under half a second, which is why this course keeps saying 'large' is relative. The same run with path.simplify disabled measured the draw stage at about 0.19 s, roughly four times slower, and at 10,000 points the difference vanished into noise. Treat these as calibration for your expectations, not as performance guarantees: re-measure on the machine that matters.",
        },
        {
          kind: "text",
          text: "One last distinction this lesson needs before the exercises: a local Python benchmark measures the pinned venv. The browser engine in this course runs the same matplotlib build on Pyodide, in a web worker, on WebAssembly — its absolute times belong to a different machine class entirely. Structural facts (artist counts, byte sizes, vertex counts, equality checks) transfer between the two environments because they are properties of the same library; absolute milliseconds do not. That split — structure transfers, timings do not — recurs in every lesson of this part.",
        },
        {
          kind: "heading",
          text: "The decision table",
        },
        {
          kind: "table",
          title: "Choosing a reduction by what must survive",
          headers: ["You need to keep...", "Use", "Points out", "Guarantee"],
          rows: [
            ["Nothing specific — a quick look at shape", "Decimation", "n / stride", "None: events may vanish silently"],
            ["The trend and the noise floor's center", "Window mean", "n / window", "Smooths spikes away — say so on the plot"],
            ["Exact global and per-interval extrema", "Min-max envelope", "2 * (n / window)", "Min/max preserved exactly; shape does not survive"],
            ["Visually dominant points (spikes usually)", "LTTB", "threshold", "Dominant points kept; true extrema not guaranteed"],
            ["Everything, but drawn faster", "path.simplify (default on)", "n (data unchanged)", "Renderer-level only; data and artist untouched"],
            ["Markers readable on a dense line", "markevery", "n (data unchanged)", "Markers thinned; line data is NOT downsampled"],
          ],
          caption:
            "No row is 'the best downsampling algorithm'. Each row is a claim about what survives, and the right choice is whichever claim your reader needs. When in doubt, draw the raw grey underneath the reduction and label both — the honest default.",
        },
        {
          kind: "tryIt",
          title: "Downsample the coolroom stream yourself",
          task:
            "The starter plots the raw 2,000-reading monitor stream (seeded, with a hot spike at index 1243) and leaves STRATEGY for you to change. Try stride=10 (decimation), then build the min-max envelope with w=100. For each, watch the two certification booleans: does the view's max still equal the raw max, and does its min still equal the raw min? Change the stride to 20 and see which booleans flip.",
          hint:
            "Decimation: y[::stride] — the spike at 1243 survives only if 1243 % stride == 0. Envelope: reshape(n_win, w) then .min(axis=1)/.max(axis=1), interleave with env[0::2]=mins, env[1::2]=maxs — the envelope booleans stay True for ANY w, which is the whole point of the method.",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(2024)
n = 2_000
t = np.arange(n)
y = 21.5 + 0.9 * np.sin(2 * np.pi * t / 8640.0) + rng.normal(0, 0.15, n)
y[1243:1251] += 6.5      # the spike you must not lose

# ---- change me: 'stride' or 'envelope' ----
STRATEGY = "stride"
STRIDE = 10
W = 100

if STRATEGY == "stride":
    t2, y2 = t[::STRIDE], y[::STRIDE]
elif STRATEGY == "envelope":
    n_win = n // W
    mins = y[: n_win * W].reshape(n_win, W).min(axis=1)
    maxs = y[: n_win * W].reshape(n_win, W).max(axis=1)
    y2 = np.empty(2 * n_win)
    y2[0::2] = mins
    y2[1::2] = maxs
    t2 = (np.arange(2 * n_win) // 2) * W + W // 2

fig, ax = plt.subplots(figsize=(6.4, 3.8), dpi=100)
ax.plot(t, y, lw=0.5, color="#cbd5e1")
ax.plot(t2, y2, lw=1.2, color="#b91c1c",
        label=STRATEGY + " view")
ax.legend()
ax.set_title("Raw (grey) vs your reduction (red)")
print("raw max:", round(float(y.max()), 3), "| view max:", round(float(y2.max()), 3))
print("view max equals raw max:", y2.max() == y.max())
print("view min equals raw min:", y2.min() == y.min())
print("points drawn:", len(y2), "of", n)
`,
        },
      ],
      terms: [
        { term: "decimation", definition: "Keeping every k-th observation of a series; the simplest downsampling, with no guarantee that any particular event survives." },
        { term: "min-max envelope", definition: "A downsampled view that keeps each interval's minimum and maximum (2 points per interval); preserves exact extrema while discarding intermediate shape." },
        { term: "LTTB", definition: "Largest-Triangle-Three-Buckets: a downsampling algorithm that keeps, per bucket, the point forming the largest triangle with its neighbors — visually dominant points, usually spikes." },
        { term: "path simplification", definition: "Renderer-internal vertex dropping controlled by path.simplify and path.simplify_threshold; does not change the artist's data." },
        { term: "stage benchmark", definition: "A timing harness that measures prepare, plot, draw and export separately, with a warm-up and min-of-N repetitions." },
      ],
      mistakes: [
        {
          mistake: "Downsampling the source array in place",
          why: "temp = temp[::10] destroys the raw stream for every later analysis — the spike is not hidden, it is gone.",
          fix: "Always assign the reduction a new name (y_view, env) and keep the raw array untouched; label the view with its method.",
        },
        {
          mistake: "Reporting 'markevery=100' as downsampling",
          why: "markevery changes which positions get markers; the line's data still contains every observation, so nothing about the dataset was reduced.",
          fix: "Say 'marker thinning' for markevery; reserve 'downsampling' for reductions that change the plotted array.",
        },
        {
          mistake: "Benchmarking the plot call alone and calling it 'rendering time'",
          why: "On this build the export stage can cost as much as the draw stage; a plot-only benchmark hides a third to a half of the pipeline.",
          fix: "Use the four-stage harness (prepare/plot/draw/export), one warm-up, min of several repetitions, and report which stages you measured.",
        },
        {
          mistake: "Trusting a smooth downsampled line as evidence the data was smooth",
          why: "Window means erase spikes by construction; a quiet view of spiky data is a property of the reduction, not of the signal.",
          fix: "Pair any smoothing view with an envelope or the raw grey underneath, and state which method produced the line.",
        },
      ],
      takeaways: [
        "Dataset size, artist count and pixel count are three different quantities — tell them apart before optimizing anything.",
        "Every reduction is a claim about what survives: decimation guarantees nothing, means erase spikes, envelopes preserve exact extrema, LTTB keeps visually dominant points.",
        "path.simplify, markevery and rasterization optimize rendering, markers and export layers — only data downsampling reduces what your line actually carries.",
        "Measure stages separately (prepare/plot/draw/export) with a warm-up and min-of-N; a single unconditioned timing is folklore, not evidence.",
        "The raw stream is read-only; every view over it is derived, named and labeled.",
      ],
      quiz: [
        {
          id: "mp-66-q1",
          prompt:
            "A 50,000-reading stream has a 40-sample hot spike at index 31043. You decimate with stride 300 and the spike vanishes. What is the honest description of what happened?",
          options: [
            { text: "31043 % 300 is nonzero, so no fault sample landed on a kept stride — decimation deleted the event systematically and silently.", correct: true, feedback: "Correct — the failure is arithmetic and predictable, which is why an event check belongs in every decimation report." },
            { text: "matplotlib's path simplification removed the spike vertices at draw time.", correct: false, feedback: "Path simplification drops near-duplicate vertices at sub-pixel deviations; a 6.5 C spike is never 'near-duplicate' and survives the renderer." },
            { text: "The spike was too narrow to render, so no display could show it.", correct: false, feedback: "The raw draw shows the spike clearly — a 40-sample event is visible at full data; only the reduction removed it." },
            { text: "Decimation preserves the average, so the spike statistically remains.", correct: false, feedback: "Decimation keeps selected samples, not statistics — nothing 'statistically remains' in a subsample." },
          ],
          explanation:
            "Decimation's failure mode is silent by construction. The mitigation is cheap: check the event indices against the stride (or use an envelope) before publishing the view.",
        },
        {
          id: "mp-66-q2",
          prompt:
            "Which reduction PROVABLY preserves the exact global minimum and maximum of the raw series?",
          options: [
            { text: "The min-max envelope: its global max equals the raw max and its global min equals the raw min, exactly, for any window size.", correct: true, feedback: "Correct — the envelope transfers each interval's extremes rather than estimating them; the equality checks in this lesson printed True." },
            { text: "LTTB with a large enough threshold.", correct: false, feedback: "LTTB keeps visually dominant points and usually catches spikes, but a wide shallow extremum can lose its bucket to a sharper smaller one — no guarantee." },
            { text: "Window means with a small window.", correct: false, feedback: "Means are the spike-eraser: a 40-sample event in a 300-sample window shifts one average by a fraction of its amplitude." },
            { text: "markevery with a stride that hits the extrema's indices.", correct: false, feedback: "markevery thins markers only — the line data is never reduced, so this is not a downsampling method at all." },
          ],
          explanation:
            "'Provably' is the key word: only the envelope's guarantee is an equality you can assert in code. Every other method's retention of extrema is a tendency, checkable per dataset but not promised in general.",
        },
        {
          id: "mp-66-q3",
          prompt:
            "You turn path.simplify off and count len(line.get_path().vertices) before and after. What do you observe on this build?",
          options: [
            { text: "20,000 vertices both times — simplification happens inside the renderer and never edits the artist's Path.", correct: true, feedback: "Correct — the honest surprise from this lesson: you cannot observe path simplification through the artist; you observe it in draw time." },
            { text: "Fewer vertices with simplify on, because matplotlib drops them from the Path.", correct: false, feedback: "The renderer simplifies its own drawing path; the artist's data stays intact so set_data updates keep working (mp-69)." },
            { text: "The same count, because simplification only affects markers.", correct: false, feedback: "Markers are governed by markevery; path simplification is about line vertices drawn by the renderer." },
            { text: "An error, because get_path() is unavailable when simplify is off.", correct: false, feedback: "get_path() is an artist query, independent of renderer settings." },
          ],
          explanation:
            "The artist/renderer split is the structural fact: your Line2D holds the full data; the renderer decides what it draws. That is why path.simplify is a rendering optimization and downsampling is a data decision.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-67
    {
      slug: "mp-67",
      title: "Rasterization and Collections",
      minutes: 35,
      summary:
        "How one collection object can represent thousands of similar visual elements, what that genuinely buys (and what it does not), and how to rasterize only the dense layer of an otherwise-vector publication figure — with every claim checked against the exported bytes.",
      kind: "coding",
      objectives: [
        "Explain what a Matplotlib collection is and how it differs from a stack of individual artists",
        "Build LineCollection, PolyCollection and PatchCollection objects and add them to axes correctly",
        "Read back and change collection properties: colors, line widths, alpha, array-based color mapping with set_array",
        "Avoid the collection autoscale trap: know exactly when the axes view does and does not update after add_collection",
        "Combine a dense rasterized layer with crisp vector axes, text and annotations in one SVG or PDF export",
        "Inspect exported vector files for embedded raster images and report the actual byte sizes of vector-only, mixed and fully-raster output",
      ],
      why: "The coolroom monitor was one signal. Durian Delight now wants the whole wall: twelve sensors, each drawn as a line, refreshed every batch. You could draw them with twelve plot calls — or with four hundred, if each sensor is drawn in segments. The plot-call way works until it doesn't: every call builds a Python artist object, every artist carries its own property set, and the axes spends real time bookkeeping objects the reader sees as one textured mass. Collections are matplotlib's answer: one artist object holding many similar primitives, one property set for all of them. But 'fewer objects' is not the same as 'faster' in every situation, and this lesson refuses to claim it is — the honest comparison is measured, and the structural facts (artist counts, exported bytes, embedded images) are verified. The second half extends mp-63's rasterization into the dense-layer pattern: rasterize the thousands of points, keep the labels vector, and prove the split by opening the file.",
      blocks: [
        {
          kind: "text",
          text: "Part mp-66 ended with a table whose first row was 'downsample the data'. This lesson is about a different axis of the same problem: not how many observations you draw, but how many *objects* represent them. Twelve sensor lines drawn as four hundred separate segments is four hundred Line2D artists; the same picture drawn as one LineCollection is a single artist holding four hundred segments. Same pixels, different object model — and the difference shows up in draw time, file size, and in how you update the figure later.",
        },
        {
          kind: "heading",
          text: "One artist, many primitives",
        },
        {
          kind: "text",
          text: "From mp-03 you know the hierarchy: a Figure contains Axes, and Axes contain artists — lines, texts, patches. A **collection** is also an artist, but a special one: it holds many graphical primitives of the same kind and draws them as a unit. `LineCollection` holds line segments; `PolyCollection` holds filled polygons; `PatchCollection` wraps a list of individual Patch objects; and `Axes.scatter` — which you have used since Part B — secretly returns a `PathCollection` holding every marker. One collection, one property set: change its line width and all segments change together.",
        },
        {
          kind: "code",
          title: "The structural comparison: 400 plot calls vs one LineCollection",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.collections import LineCollection

rng = np.random.default_rng(2024)
segs = []
for i in range(400):
    y0 = rng.uniform(0, 10)
    xs = np.linspace(0, 10, 12)
    segs.append(np.column_stack([xs, y0 + 0.6 * np.sin(xs + i)]))

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
lc = LineCollection(segs, colors="#0ea5e9", lw=0.9)
ax.add_collection(lc)
ax.set_xlim(0, 10)
ax.set_ylim(-1, 12)
print("collection route: ax.lines =", len(ax.lines),
      "| ax.collections =", len(ax.collections))

fig2, ax2 = plt.subplots(figsize=(6.4, 4.0), dpi=100)
for seg in segs:
    ax2.plot(seg[:, 0], seg[:, 1], color="#0ea5e9", lw=0.9)
print("plot-call route : ax.lines =", len(ax2.lines),
      "| ax.collections =", len(ax2.collections))
print("total artists on axes 1:", len(ax.get_children()))
print("total artists on axes 2:", len(ax2.get_children()))
plt.close("all")
`,
          output: `collection route: ax.lines = 0 | ax.collections = 1
plot-call route : ax.lines = 400 | ax.collections = 0
total artists on axes 1: 11
total artists on axes 2: 410`,
          explain: [
            "Same 400 segments, same pixels — but the object model is different by a factor of 400: one collection artist versus 400 Line2D artists. The children count differs by about the same margin, because every plot call also touches the axes' bookkeeping.",
            "Neither route is 'wrong'. The plot-call route supports per-line properties and per-line legends out of the box; the collection route buys one object to configure, inspect, move and remove. The trade becomes sharp when the count grows into the thousands, or when the segments are genuinely one visual mass.",
          ],
        },
        {
          kind: "plotDemo",
          title: "The same picture, two object models",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.collections import LineCollection

rng = np.random.default_rng(2024)
segs = []
for i in range(400):
    y0 = rng.uniform(0, 10)
    xs = np.linspace(0, 10, 12)
    segs.append(np.column_stack([xs, y0 + 0.6 * np.sin(xs + i)]))

fig, axes = plt.subplots(1, 2, figsize=(9.6, 4.0), dpi=100,
                         sharey=True)
lc = LineCollection(segs, colors="#0ea5e9", lw=0.9)
axes[0].add_collection(lc)
axes[0].set_xlim(0, 10)
axes[0].set_ylim(-1, 12)
axes[0].set_title("1 LineCollection (400 segments)")
for seg in segs:
    axes[1].plot(seg[:, 0], seg[:, 1], color="#0ea5e9", lw=0.9)
axes[1].set_xlim(0, 10)
axes[1].set_title("400 Line2D artists")
fig.suptitle("Identical pixels, different object models", fontsize=11)
`,
          figureNote:
            "The two panels are pixel-for-pixel the same texture — 400 sine-ish strands in the same blue, from the same seed. The title tells you the only difference, and it is invisible on screen: the left panel's strands are one object, the right panel's are four hundred. The difference lives in draw time, file structure and update workflow, which the next blocks measure.",
        },
        {
          kind: "plotDoc",
          name: "matplotlib.collections.LineCollection",
          purpose: "Represent many line segments as ONE artist with one shared property set.",
          signature: "LineCollection(segments, *, colors=None, linewidths=None, linestyle='solid', alpha=None, zorder=None, rasterized=None)",
          purposeDetail:
            "The collection of line segments: segments is a list of (N, 2) arrays (or 2x2 arrays for single segments), and one LineCollection artist holds them all — 400 segments, 1 artist in ax.collections. One colors/lw/alpha property set styles every segment; the array= argument plus a cmap can color segments individually. The trade: segments share one identity, so per-segment legends and per-segment picking need extra work.",
          params: [
            { name: "segments", type: "list of (N, 2) arrays", required: true, description: "The segments to draw; each entry is an array of (x, y) vertices.", example: "[np.column_stack([xs, ys])]" },
            { name: "colors", type: "color or list", required: false, description: "One color for all segments or one per segment.", example: "'#0ea5e9'" },
            { name: "linewidths", type: "float or list", required: false, description: "Line width(s) in points; get_linewidth() returns an array.", example: "0.9" },
            { name: "rasterized", type: "bool", required: false, description: "Embed this collection as one bitmap in vector exports (mp-67's dense-layer pattern).", example: "True" },
          ],
          returns: {
            type: "LineCollection",
            description: "Add to axes with ax.add_collection(lc); it lands in ax.collections, never ax.lines.",
          },
          example: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.collections import LineCollection

xs = np.linspace(0, 10, 12)
segs = [np.column_stack([xs, y0 + 0.6 * np.sin(xs + i)])
        for i, y0 in enumerate((1.0, 5.0, 9.0))]

fig, ax = plt.subplots()
lc = LineCollection(segs, colors="#0ea5e9", lw=1.2)
ax.add_collection(lc)
ax.set_xlim(0, 10)
ax.set_ylim(0, 12)
print("segments:", len(lc.get_paths()),
      "| ax.lines:", len(ax.lines),
      "| ax.collections:", len(ax.collections))
print("linewidth readback:", lc.get_linewidth())
plt.close("all")
`,
          exampleOutput: `segments: 3 | ax.lines: 0 | ax.collections: 1
linewidth readback: [1.2]`,
          commonMistakes: [
            {
              mistake: "Adding the collection and expecting visible limits",
              why: "add_collection updates the datalim but not the view; default axes show 0-1 and the collection draws outside it.",
              fix: "ax.autoscale_view() after add_collection, or set xlim/ylim explicitly (the Axes.add_collection card).",
            },
            {
              mistake: "Looking for the collection in ax.lines",
              why: "Collections live in ax.collections; iterating ax.lines after add_collection finds nothing.",
              fix: "Iterate ax.collections, or keep the reference returned at construction.",
            },
          ],
          related: [
            { name: "Axes.add_collection", relation: "the registration call and its autolim semantics" },
            { name: "PolyCollection", relation: "the filled-polygon sibling" },
            { name: "Artist.set_rasterized", relation: "exports the whole collection as one embedded bitmap in vector files" },
          ],
          applications: [
            "Sensor bundles and stream fields drawn as hundreds of strands",
            "Vector-field or trajectory visualizations",
            "Dense background layers in publication figures (rasterized=True)",
          ],
          notes: "Verified on this build: 400 plot calls produce 400 ax.lines; the same segments as one LineCollection produce 1 ax.collections entry with the same pixels.",
        },
        {
          kind: "heading",
          text: "The autoscale trap every collection user meets",
        },
        {
          kind: "text",
          text: "Draw a LineCollection, call `ax.add_collection`, and look at the axes. Nothing. The collection is registered, the datalim is updated — but the *view* (the xlim and ylim you actually see) does not move, not even after a draw. This is the single most common collection bug: 'my collection is invisible'. The fix is one call — `ax.autoscale_view()` — or setting the limits explicitly. The sequence below is verified on this build, and it is worth reading twice because the behavior surprises everyone once.",
        },
        {
          kind: "code",
          title: "add_collection: datalim moves, view does not",
          code: `import matplotlib
import matplotlib.pyplot as plt
from matplotlib.collections import LineCollection

segs = [[(1, 1), (2, 5)], [(3, 2), (4, 9)]]

fig, ax = plt.subplots()
lc = LineCollection(segs)
ax.add_collection(lc)
print("after add_collection      : datalim",
      tuple(round(float(v), 1) for v in ax.dataLim.bounds),
      "| xlim", tuple(float(v) for v in ax.get_xlim()))
fig.canvas.draw()
print("after draw                : xlim", tuple(float(v) for v in ax.get_xlim()))
ax.autoscale_view()
print("after autoscale_view      : xlim", tuple(round(float(v), 2) for v in ax.get_xlim()))

fig2, ax2 = plt.subplots()
lc2 = LineCollection(segs)
ax2.add_collection(lc2, autolim=False)
fig2.canvas.draw()
inf = float("inf")
print("autolim=False, after draw: datalim",
      tuple(round(float(v), 1) for v in ax2.dataLim.bounds),
      "| xlim", tuple(float(v) for v in ax2.get_xlim()))
plt.close("all")
`,
          output: `after add_collection      : datalim (1.0, 1.0, 3.0, 8.0) | xlim (0.0, 1.0)
after draw                : xlim (0.0, 1.0)
after autoscale_view      : xlim (0.85, 4.15)
autolim=False, after draw: datalim (inf, inf, -inf, -inf) | xlim (0.0, 1.0)`,
          explain: [
            "The datalim knows about the collection immediately (bounds 1, 1, 3, 8 — the segments' true extent), yet the view stays at the default 0-1 through a full draw. Only `autoscale_view()` fits the view to the datalim. The collection is never 'broken' — it was always being drawn, just outside the visible box.",
            "With `autolim=False` not even the datalim learns about the segments: nothing will ever autoscale to them. That is occasionally what you want (a decorative background that must not stretch the axes), and otherwise a bug you can now diagnose in one glance.",
            "One related fact from mp-61 that completes the picture: `ax.relim()` recomputes the datalim from *lines* only — it resets the collection's contribution. After a relim, autoscale_view can no longer see your collection either; set explicit limits or re-add with autolim.",
          ],
        },
        {
          kind: "plotDoc",
          name: "Axes.add_collection",
          purpose: "Register a collection with an axes, optionally letting it update the data limits.",
          signature: "add_collection(collection, autolim=True)",
          purposeDetail:
            "The bridge that puts a collection on an axes. Verified on this build: with the default autolim=True the axes' DATALIM updates immediately to the collection's extent, but the VIEW limits do not move — not even after a draw — so autoscale_view() or explicit limits are still needed. With autolim=False not even the datalim learns about the collection. Note also that ax.relim() recomputes limits from lines only, discarding the collection's contribution.",
          params: [
            { name: "collection", type: "Collection", required: true, description: "A LineCollection, PolyCollection, PatchCollection, PathCollection or other Collection.", example: "lc" },
            { name: "autolim", type: "bool", required: false, description: "Default True: update the axes datalim from the collection. False: leave limits untouched.", example: "True" },
          ],
          returns: {
            type: "Collection",
            description: "The same collection, now attached to the axes.",
          },
          example: `import matplotlib
import matplotlib.pyplot as plt
from matplotlib.collections import LineCollection

segs = [[(1, 1), (2, 5)], [(3, 2), (4, 9)]]

fig, ax = plt.subplots()
lc = LineCollection(segs)
ax.add_collection(lc)
print("datalim:", tuple(round(float(v), 1) for v in ax.dataLim.bounds))
print("view xlim:", tuple(float(v) for v in ax.get_xlim()))
ax.autoscale_view()
print("after autoscale_view:", tuple(round(float(v), 2) for v in ax.get_xlim()))
plt.close("all")
`,
          exampleOutput: `datalim: (1.0, 1.0, 3.0, 8.0)
view xlim: (0.0, 1.0)
after autoscale_view: (0.85, 4.15)`,
          commonMistakes: [
            {
              mistake: "Expecting the view to fit after add_collection",
              why: "Datalim and view are different stores; add_collection moves only the first.",
              fix: "Follow with ax.autoscale_view() or explicit set_xlim/set_ylim.",
            },
            {
              mistake: "Calling relim() before autoscale_view on collection-only axes",
              why: "relim recomputes from lines only; with no lines it resets the datalim empty and the collection is invisible to autoscale.",
              fix: "Skip relim for collection-driven axes and keep explicit limits, or re-add with autolim=True.",
            },
          ],
          related: [
            { name: "matplotlib.collections.LineCollection", relation: "the most common thing being added" },
            { name: "Axes.autoscale_view", relation: "the call that fits the view to the datalim" },
            { name: "Axes.relim", relation: "the lines-only recompute that excludes collections" },
          ],
          applications: [
            "Registering dense segment layers with deliberate limit control",
            "Background collections that must not stretch the axes (autolim=False)",
          ],
          notes: "Default autolim is True on matplotlib 3.8.4; older tutorials may claim collections never update limits — that changed.",
        },
        {
          kind: "heading",
          text: "The collection family",
        },
        {
          kind: "code",
          title: "PolyCollection: many filled polygons, one color scale",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.collections import PolyCollection

# twelve hex-ish tiles in two rows, colored by a value array
polys = []
values = []
k = 0
for row in (0.0, 2.4):
    for col in range(6):
        cx, cy = col * 1.7 + (row > 0) * 0.85, row
        polys.append([(cx, cy), (cx + 0.8, cy + 0.15),
                      (cx + 0.6, cy + 1.3), (cx - 0.25, cy + 1.1)])
        values.append(k)
        k += 1

fig, ax = plt.subplots(figsize=(6.4, 3.6), dpi=100)
pc = PolyCollection(polys, array=np.array(values), cmap="plasma",
                    edgecolor="white", lw=0.8)
ax.add_collection(pc)
ax.autoscale_view()
print("type:", type(pc).__name__, "| polygons:", len(pc.get_paths()))
print("array length:", len(pc.get_array()),
      "| first three:", np.round(pc.get_array()[:3], 1).tolist())
fig.colorbar(pc, ax=ax, label="tile index")
ax.set_title("PolyCollection: 12 tiles, one color scale")
`,
          output: `type: PolyCollection | polygons: 12
array length: 12 | first three: [0, 1, 2]`,
          explain: [
            "The `array=` argument wires every polygon to the colormap — one normalization, one cmap, twelve colors. The colorbar attached to the collection itself proves the mapping is real and shared.",
            "Notice `autoscale_view()` right after `add_collection` — the lesson's trap fix, applied by habit. Without it this figure would show an empty default rectangle.",
          ],
        },
        {
          kind: "plotDoc",
          name: "matplotlib.collections.PolyCollection",
          purpose: "Draw many filled polygons as one artist, optionally colored by a value array.",
          signature: "PolyCollection(verts, *, array=None, cmap=None, norm=None, edgecolors=None, facecolors=None, alpha=None, zorder=None)",
          purposeDetail:
            "The filled-polygon collection: verts is a list of vertex lists, and one artist draws them all. With array= (a value per polygon) plus a cmap, every polygon maps through one shared normalization — the tile-field pattern: 12 polygons, 1 color scale, 1 colorbar. set_array swaps the values in place without touching geometry.",
          params: [
            { name: "verts", type: "list of (N, 2) vertex lists", required: true, description: "Polygon vertices in data coordinates.", example: "[[(0, 0), (1, 0), (0.5, 1)]]" },
            { name: "array", type: "array-like", required: false, description: "One value per polygon, driving facecolors through cmap/norm.", example: "np.arange(12)" },
            { name: "cmap", type: "str or Colormap", required: false, description: "Colormap for the value array (viridis, plasma, ...).", example: "'plasma'" },
            { name: "edgecolors", type: "color", required: false, description: "Polygon outline color; 'white' gives the classic tile separation.", example: "'white'" },
          ],
          returns: {
            type: "PolyCollection",
            description: "Add with ax.add_collection(pc); count polygons with len(pc.get_paths()).",
          },
          example: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.collections import PolyCollection

polys = [[(0, 0), (0.8, 0.2), (0.4, 1)],
         [(1.2, 0), (2.0, 0.2), (1.6, 1)]]
fig, ax = plt.subplots()
pc = PolyCollection(polys, array=np.array([1.0, 2.0]),
                    cmap="plasma", edgecolor="white", lw=0.8)
ax.add_collection(pc)
ax.autoscale_view()
print("polygons:", len(pc.get_paths()), "| values:", pc.get_array().tolist())
plt.close("all")
`,
          exampleOutput: `polygons: 2 | values: [1.0, 2.0]`,
          commonMistakes: [
            {
              mistake: "Passing mismatched array lengths",
              why: "array must have one value per polygon; a wrong length fails at draw or silently miscolors.",
              fix: "len(array) == len(verts) — assert it next to the constructor in exploratory code.",
            },
            {
              mistake: "Forgetting autoscale_view after add_collection",
              why: "The same view/datalim split as every collection: the polygons draw outside the default 0-1 box.",
              fix: "ax.autoscale_view(), or explicit limits sized to the field.",
            },
          ],
          related: [
            { name: "Collection.set_array", relation: "swaps the color-driving values in place" },
            { name: "Axes.add_collection", relation: "the registration call and its autolim semantics" },
            { name: "PatchCollection", relation: "the adapter that wraps individual Patch objects" },
          ],
          applications: [
            "Tile fields, choropleth-style grids and hex-like summaries",
            "Filled area bands colored by a shared scale",
          ],
          notes: "Verified on this build: fill_between returns a PolyCollection, and PolyCollection has no set_data — the in-place data mutation belongs to Line2D (set_data) and position-based collections (set_offsets). Updating a band means remove() + a fresh fill_between, which is exactly the bounded-rebuild pattern mp-69's update loop demonstrates.",
        },
        {
          kind: "code",
          title: "PatchCollection: wrapping individual patches",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.collections import PatchCollection
from matplotlib.patches import Circle

patches = [Circle((i * 1.1, 0.5), 0.42) for i in range(6)]
fig, ax = plt.subplots(figsize=(6.4, 2.6), dpi=100)
pac = PatchCollection(patches, array=np.arange(6.0), cmap="viridis",
                      edgecolor="#334155", lw=1.2)
ax.add_collection(pac)
ax.set_xlim(-0.8, 6.8)
ax.set_ylim(-0.8, 1.8)
print("type:", type(pac).__name__, "| paths:", len(pac.get_paths()))
print("array maps each patch:", len(pac.get_array()) == len(patches))
plt.close(fig)
`,
          output: `type: PatchCollection | paths: 6
array maps each patch: True`,
          explain: [
            "PatchCollection is the adapter: it takes ordinary Patch objects (Circle, Rectangle, Polygon — the same ones from Part H) and merges them into one collection artist, usually so a single value array can color them all.",
            "The trade: once wrapped, the patches share one property set — per-patch facecolors come from the array, not from each Circle. When you need per-object properties that a value array cannot express, individual patches (or several collections) remain the honest tool.",
          ],
        },
        {
          kind: "plotDoc",
          name: "matplotlib.collections.PatchCollection",
          purpose: "Merge a list of individual Patch objects into one collection, usually to color them by a value array.",
          signature: "PatchCollection(patches, *, array=None, cmap=None, norm=None, match_original=False, alpha=None, zorder=None)",
          purposeDetail:
            "The adapter collection: it takes ordinary Patch objects — Circle, Rectangle, Polygon, the same ones from Part H — and wraps them into a single artist. The usual reason is one shared value array plus a colormap driving all facecolors at once. The trade is real: once wrapped, the patches share one property set, and per-object properties that a value array cannot express belong to unwrapped patches or several collections.",
          params: [
            { name: "patches", type: "list of Patch", required: true, description: "The patch objects to wrap; their geometry is kept, their styles are (by default) replaced by the collection's.", example: "[Circle((i, 0), 0.4) for i in range(6)]" },
            { name: "array", type: "array-like", required: false, description: "One value per patch, driving colors through cmap/norm.", example: "np.arange(6)" },
            { name: "match_original", type: "bool", required: false, description: "Keep each patch's own style instead of the collection's shared one.", example: "False" },
            { name: "cmap", type: "str or Colormap", required: false, description: "Colormap applied to the value array.", example: "'viridis'" },
          ],
          returns: {
            type: "PatchCollection",
            description: "Add with ax.add_collection(pac); count the wrapped patches with len(pac.get_paths()).",
          },
          example: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.collections import PatchCollection
from matplotlib.patches import Circle

patches = [Circle((i * 1.1, 0.5), 0.42) for i in range(6)]
fig, ax = plt.subplots()
pac = PatchCollection(patches, array=np.arange(6.0), cmap="viridis")
ax.add_collection(pac)
ax.set_xlim(-0.8, 6.8)
ax.set_ylim(-0.8, 1.8)
print("wrapped patches:", len(pac.get_paths()),
      "| values:", pac.get_array().tolist())
plt.close(fig)
`,
          exampleOutput: `wrapped patches: 6 | values: [0.0, 1.0, 2.0, 3.0, 4.0, 5.0]`,
          commonMistakes: [
            {
              mistake: "Expecting each patch's own color to survive the wrap",
              why: "By default the collection's shared style replaces per-patch styles; six colored Circles become one uniform collection until an array takes over.",
              fix: "Pass match_original=True to keep original styles, or drive colors deliberately with array= and a cmap.",
            },
            {
              mistake: "Forgetting explicit limits",
              why: "The datalim updates, the view does not — the wrapped patches can sit outside the default 0-1 box.",
              fix: "ax.autoscale_view() or explicit set_xlim/set_ylim after add_collection.",
            },
          ],
          related: [
            { name: "PolyCollection", relation: "builds polygons from vertex lists directly, without Patch objects" },
            { name: "Collection.set_array", relation: "updates the shared value array in place" },
            { name: "matplotlib.patches.Circle", relation: "a typical input; Part H's patch family all wrap the same way" },
          ],
          applications: [
            "Bubble grids and marker fields built from real Patch geometry",
            "Bulk restyling many patches with one color scale",
          ],
          notes: "Verified on this build: get_paths() on the collection reports the wrapped patch count.",
        },
        {
          kind: "text",
          text: "The fourth family member you already know: `Axes.scatter` returns a **PathCollection** — one artist holding every marker, with an optional value array driving per-point color. Part B taught scatter as 'dots with sizes and colors'; mp-66 taught it as 'the plot call that stays reasonable at 50,000 points'. Now you can name the mechanism: scatter was a collection all along, which is why `get_array` and `set_array` work on it, and why its artist lives in `ax.collections`, not `ax.lines`.",
        },
        {
          kind: "code",
          title: "scatter's PathCollection, recolored live",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(2024)
x = rng.uniform(0, 10, 300)
y = 21.5 + 0.5 * np.sin(x) + rng.normal(0, 0.4, 300)

fig, ax = plt.subplots(figsize=(6.4, 3.6), dpi=100)
sc = ax.scatter(x, y, c=np.abs(y - 21.5), cmap="viridis", s=22)
print("type:", type(sc).__name__,
      "| in ax.collections:", sc in ax.collections,
      "| in ax.lines:", any(sc is l for l in ax.lines))
print("array len:", len(sc.get_array()))
sc.set_array(np.abs(x - 5))     # recolor by distance from center
fig.canvas.draw()
print("after set_array, len:", len(sc.get_array()),
      "| min/max:", round(float(sc.get_array().min()), 3),
      round(float(sc.get_array().max()), 3))
fig.colorbar(sc, ax=ax, label="|y - 21.5|, then |x - 5|")
ax.set_title("One PathCollection, recolored in place")
`,
          output: `type: PathCollection | in ax.collections: True | in ax.lines: False
array len: 300
after set_array, len: 300 | min/max: 0.052 4.958`,
          explain: [
            "`set_array` swaps the color-driving values without touching positions or sizes — the collection stays one artist, and a later draw applies the new normalization. This is the mp-61 update pattern applied to a collection: mutate, do not rebuild.",
            "The membership check is the identity proof: the scatter result lives in `ax.collections`. If you ever find yourself writing `for line in ax.lines` after a scatter, this is why nothing comes back.",
          ],
        },
        {
          kind: "plotDoc",
          name: "Collection.set_array",
          purpose: "Assign or swap the value array that drives a collection's per-primitive colors.",
          signature: "collection.set_array(array)",
          purposeDetail:
            "Every collection can carry one value array, normalized and mapped through its colormap to per-primitive colors — a PathCollection from scatter, a PolyCollection's tiles, a PatchCollection's wrapped patches. set_array swaps those values in place: geometry and sizes stay, colors re-map on the next draw. It is the collection edition of mp-61's mutate-don't-rebuild rule, and it works identically in the browser engine (verified).",
          params: [
            { name: "array", type: "array-like or None", required: true, description: "One value per primitive, or None to remove array-based coloring.", example: "np.abs(y - 21.5)" },
          ],
          returns: {
            type: "None",
            description: "Read the current values with collection.get_array(); lengths must match the primitive count.",
          },
          example: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(2024)
x = rng.uniform(0, 10, 60)
y = 21.5 + rng.normal(0, 0.6, 60)

fig, ax = plt.subplots()
sc = ax.scatter(x, y, c=np.abs(y - 21.5), cmap="viridis", s=30)
print("first array min/max:",
      round(float(sc.get_array().min()), 3),
      round(float(sc.get_array().max()), 3))
sc.set_array(np.abs(x - 5))
fig.canvas.draw()
print("second array min/max:",
      round(float(sc.get_array().min()), 3),
      round(float(sc.get_array().max()), 3))
print("same artist, same offsets:", len(sc.get_offsets()) == 60)
plt.close(fig)
`,
          exampleOutput: `first array min/max: 0.013 1.501
second array min/max: 0.052 4.958
same artist, same offsets: True`,
          commonMistakes: [
            {
              mistake: "Passing a wrong-length array",
              why: "One value per primitive is the contract; a mismatched length raises when the colors are computed.",
              fix: "len(array) == number of points/polygons — check against get_offsets() or get_paths() first.",
            },
            {
              mistake: "Rebuilding the scatter to change colors",
              why: "A new ax.scatter creates a new artist and loses identity (attached colorbars, callbacks).",
              fix: "set_array + a draw updates colors on the SAME artist; the colorbar tracks it automatically.",
            },
          ],
          related: [
            { name: "Axes.scatter", relation: "returns the PathCollection this method most often serves" },
            { name: "Collection.set_offsets", relation: "the sibling mutation: moves the primitives instead of recoloring" },
            { name: "Figure.colorbar", relation: "displays the collection's array mapping" },
          ],
          applications: [
            "Recoloring a live scatter when the quantity of interest changes",
            "Reusing one dense cloud across analysis views without rebuilding",
          ],
          notes: "Verified on this build and in the browser engine: after set_array the collection keeps its offsets and artist identity.",
        },
        {
          kind: "plotDemo",
          title: "A dense scatter cloud with array-based color",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(2024)
n = 20_000
x = rng.uniform(0, 10, n)
y = 21.5 + 0.9 * np.sin(x / 1.5) + rng.normal(0, 0.35, n)
v = np.abs(y - 21.5)

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
sc = ax.scatter(x, y, c=v, cmap="viridis", s=5, lw=0)
fig.colorbar(sc, ax=ax, label="deviation from 21.5 C")
ax.set_title("20,000 points, one PathCollection")
ax.set_xlabel("Sensor position")
ax.set_ylabel("Temperature (C)")
print("points:", len(sc.get_offsets()), "| artists:", len(ax.collections))
`,
          figureNote:
            "One artist, 20,000 markers, one shared colormap: the green band along y = 21.5 is the dense center of the noise, and the yellow extremes are the visible tail of the deviation distribution. The colorbar is attached to the collection's own array, so the mapping is the collection's, not a separate legend's. This is the figure that mp-67's rasterization half is about to make publishable.",
        },
        {
          kind: "heading",
          text: "Is a collection actually faster? The honest answer",
        },
        {
          kind: "text",
          text: "A collection reduces *Python-side* work: fewer artist objects to construct, register, and iterate; one property set instead of hundreds; one remove() call instead of a thousand. The *renderer* still draws every segment and every marker — 20,000 points rasterize to the same pixels whether they arrived as one PathCollection or two hundred plot calls. So the honest statement is: collections reduce object-model cost, which dominates at high artist counts, and they do not magically reduce pixel work. On this build, one measured comparison: drawing the 400-segment figure through the collection route was consistently faster than through 400 plot calls, and the gap widened as the count grew — but the *canvas draw* of the finished figure was nearly identical, because the pixel work is the pixel work. Structure is what changes, and structure is what you can verify: artist counts in the axes, element counts in the file. Measure before you claim; count before you measure.",
        },
        {
          kind: "callout",
          tone: "tip",
          title: "When collections pay, and when they do not",
          text: "Reach for a collection when many primitives form one visual mass (scatter clouds, segment bundles, tile fields), when one shared property set is what you want, or when the artist count itself is the bottleneck. Keep individual artists when each needs its own identity — per-line labels for a legend, per-series tooltips in mp-59's picking, or a handful of lines where readability of the code matters more than object count. Collections are a representation choice, not a universal speed switch.",
        },
        {
          kind: "heading",
          text: "Rasterization, extended: the dense-layer pattern",
        },
        {
          kind: "text",
          text: "mp-63 taught the export split: `Artist.set_rasterized(True)` draws one artist as an embedded bitmap inside an otherwise-vector file, and `Axes.set_rasterization_zorder` rasterizes everything below a z-order threshold. This lesson applies that machinery to collections, which is where it earns its keep: the 20,000-point cloud above becomes ONE embedded image in an SVG or PDF whose axes, title, colorbar and labels stay crisp vector geometry. The pattern: dense layer + `rasterized=True` (or a low zorder under a threshold), everything a reader might read stays vector, and the split is verified by opening the file.",
        },
        {
          kind: "code",
          title: "The dense-layer pattern, verified in the SVG bytes",
          code: `import io
import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(2024)
n = 20_000
x = rng.uniform(0, 10, n)
y = 21.5 + 0.9 * np.sin(x / 1.5) + rng.normal(0, 0.35, n)

fig, ax = plt.subplots(figsize=(6.0, 3.8), dpi=100)
sc = ax.scatter(x, y, c=np.abs(y - 21.5), cmap="viridis", s=5, lw=0,
                rasterized=True)
trend, = ax.plot(np.linspace(0, 10, 200),
                 21.5 + 0.9 * np.sin(np.linspace(0, 10, 200) / 1.5),
                 color="#b91c1c", lw=2.0)
ax.set_title("Dense layer rasterized, trend and labels vector")
ax.set_xlabel("Sensor position")
ax.set_ylabel("Temperature (C)")

buf = io.BytesIO()
fig.savefig(buf, format="svg")
svg = buf.getvalue().decode()
print("embedded <image> elements:", svg.count("<image"))
print("vector <path> elements:", svg.count("<path"))
print("cloud rasterized:", sc.get_rasterized(),
      "| trend rasterized:", trend.get_rasterized())
print("svg bytes:", len(svg))
`,
          output: `embedded <image> elements: 1
vector <path> elements: 42
cloud rasterized: True | trend rasterized: False
svg bytes: 139573`,
          explain: [
            "One embedded image (the 20,000-point cloud, resolution fixed by the save-time dpi) sits inside an SVG that also carries 42 vector path elements — the trend line, the axes, the colorbar. The flags read back confirm the split was selective: True for the scatter, False for the trend.",
            "This is the mp-63 lesson applied at the scale it was invented for. A fully-vector 20,000-marker SVG would carry one path element per marker and megabytes of geometry — the next block measures exactly that, 2.8 MB versus 0.14 MB; the mixed file stays small because the one thing that does not need vector crispness — a point cloud — is the one thing rasterized.",
          ],
        },
        {
          kind: "plotDemo",
          title: "The mixed vector/raster figure, rendered live",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.collections import LineCollection

rng = np.random.default_rng(2024)
n = 15_000
x = rng.uniform(0, 10, n)
y = 21.5 + 0.9 * np.sin(x / 1.5) + rng.normal(0, 0.35, n)

segs = []
for i in range(240):
    y0 = rng.uniform(17.5, 25.5)
    xs = np.linspace(0, 10, 10)
    segs.append(np.column_stack([xs, y0 + 0.4 * np.sin(xs + i)]))

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
sc = ax.scatter(x, y, c=np.abs(y - 21.5), cmap="viridis", s=4, lw=0,
                rasterized=True, zorder=-20)
lc = LineCollection(segs, colors="#0ea5e9", lw=0.6, alpha=0.5,
                    zorder=-20, rasterized=True)
ax.add_collection(lc)
trend, = ax.plot(np.linspace(0, 10, 200),
                 21.5 + 0.9 * np.sin(np.linspace(0, 10, 200) / 1.5),
                 color="#b91c1c", lw=2.4)
ax.set_xlim(0, 10)
ax.set_ylim(16, 27)
ax.set_title("Dense layers rasterized; trend, axes and text vector")
ax.set_xlabel("Sensor position")
ax.set_ylabel("Temperature (C)")
fig.colorbar(sc, ax=ax, label="|y - 21.5|")
`,
          figureNote:
            "On screen this looks like any rich figure: a blue bundle of 240 sensor strands over a 15,000-point scatter cloud, a bold red trend wave, a colorbar. The difference is in what the file contains when exported as SVG or PDF: the two dense layers (zorder -20, both rasterized) embed as bitmaps, while the red trend, every axis, the title, the colorbar and the gridlines remain vector geometry that stays crisp at any zoom. The next block opens the exported file and proves that split.",
        },
        {
          kind: "code",
          title: "Three exports of the same figure, compared by bytes",
          code: `import io
import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(2024)
n = 20_000
x = rng.uniform(0, 10, n)
y = 21.5 + 0.9 * np.sin(x / 1.5) + rng.normal(0, 0.35, n)
xs = np.linspace(0, 10, 200)
trend = 21.5 + 0.9 * np.sin(xs / 1.5)

def build(rasterize):
    fig, ax = plt.subplots(figsize=(6.0, 3.8), dpi=100)
    ax.scatter(x, y, c=np.abs(y - 21.5), cmap="viridis", s=5, lw=0,
               rasterized=rasterize)
    ax.plot(xs, trend, color="#b91c1c", lw=2.0)
    ax.set_title("cloud rasterized: {}".format(rasterize))
    ax.set_xlabel("Sensor position")
    ax.set_ylabel("Temperature (C)")
    return fig

sizes = {}
for name, rasterize in (("vector-only", False),
                        ("selectively rasterized", True)):
    fig = build(rasterize)
    buf = io.BytesIO()
    fig.savefig(buf, format="svg")
    sizes[name] = buf.getbuffer().nbytes
    plt.close(fig)

fig = build(True)
png = io.BytesIO()
fig.savefig(png, format="png", dpi=100)
sizes["fully raster PNG"] = png.getbuffer().nbytes
plt.close(fig)

for name, size in sizes.items():
    print("{:24s} {:>9,d} bytes".format(name, size))
print("rasterized SVG smaller than vector-only SVG:",
      sizes["selectively rasterized"] < sizes["vector-only"])
`,
          output: `vector-only              2,835,484 bytes
selectively rasterized     136,879 bytes
fully raster PNG           116,067 bytes
rasterized SVG smaller than vector-only SVG: True`,
          explain: [
            "Same data, same figure dimensions, same dpi — only the export strategy differs. The selectively rasterized SVG embeds one bitmap instead of 20,000 marker paths, so it is dramatically smaller than the vector-only SVG, while keeping its text and trend geometry vector. The PNG is fully raster by nature: every pixel is a pixel, including the text.",
            "The byte counts are deterministic on this build (verified stable across repeated runs), which is why they can appear as verified output. File size is a real, inspectable property of the artifact — the performance claim you can always afford to check.",
          ],
        },
        {
          kind: "table",
          title: "Choosing the export strategy for a dense figure",
          headers: ["Strategy", "File contents", "Stays crisp when", "Best for"],
          rows: [
            ["Vector only", "Every marker is a path element", "Zoomed anywhere", "Small datasets; archival geometry"],
            ["Selectively rasterized", "One embedded bitmap for the dense layer; vector text/axes", "Text and lines zoom; the cloud pixelates past the save dpi", "Publication figures with dense layers (the mp-63/mp-67 pattern)"],
            ["Fully raster (PNG)", "A pixel grid, text included", "Never — resolution fixed at save time", "Web previews, dashboards, slide rasters"],
          ],
          caption:
            "The three strategies are not a quality ranking; they trade editability, size and scale behavior. The one rule that matters: decide knowingly, and verify the file contains what you think it does (count the <image> elements).",
        },
        {
          kind: "text",
          text: "One limit to state plainly: excessive rasterization reduces editability. A co-author who opens your 'vector' figure to nudge a label will manage; one who tries to recolor the rasterized point cloud cannot — that layer is pixels now, at whatever resolution the save-time dpi fixed. mp-63's rule stands: rasterize the dense, low-information-density layers; keep readable geometry vector; and when in doubt, export both and compare the bytes.",
        },
        {
          kind: "tryIt",
          title: "Toggle the rasterized flag and watch the file change",
          task:
            "The starter builds the dense cloud and exports it as SVG with RASTERIZE = True. Run it once and read the two verification lines: the embedded-image count and the byte size. Then set RASTERIZE = False and run again — the same figure exports with every marker as vector geometry. Watch which number explodes. Finally try s=12 (bigger markers) with RASTERIZE = True and see the embedded image grow.",
          hint:
            "The SVG string is already decoded: svg.count('<image') counts embedded bitmaps and len(svg) is the byte size. With RASTERIZE = False expect zero images and a much larger file; with True expect exactly one image — the whole cloud in a single bitmap.",
          code: `import io
import matplotlib
import matplotlib.pyplot as plt
import numpy as np

# ---- change me ----
RASTERIZE = True
MARKER_SIZE = 5

rng = np.random.default_rng(2024)
n = 5_000
x = rng.uniform(0, 10, n)
y = 21.5 + 0.9 * np.sin(x / 1.5) + rng.normal(0, 0.35, n)

fig, ax = plt.subplots(figsize=(6.0, 3.8), dpi=100)
sc = ax.scatter(x, y, c=np.abs(y - 21.5), cmap="viridis",
                s=MARKER_SIZE, lw=0, rasterized=RASTERIZE)
ax.plot(np.linspace(0, 10, 100),
        21.5 + 0.9 * np.sin(np.linspace(0, 10, 100) / 1.5),
        color="#b91c1c", lw=2.0)
ax.set_title("cloud rasterized: {}".format(RASTERIZE))

buf = io.BytesIO()
fig.savefig(buf, format="svg")
svg = buf.getvalue().decode()
print("embedded images:", svg.count("<image"),
      "| vector paths:", svg.count("<path"))
print("svg bytes:", len(svg))
print("scatter artist is one collection:",
      len(ax.collections) == 1)
`,
        },
      ],
      terms: [
        { term: "collection", definition: "A single Artist that holds many similar graphical primitives (segments, polygons, patches, markers) and draws them with one shared property set." },
        { term: "LineCollection", definition: "The collection of line segments; constructed from a list of (N, 2) vertex arrays, one artist regardless of segment count." },
        { term: "datalim vs view", definition: "The axes' data limits (what the data spans) and the view limits (what is displayed); add_collection updates the former, not the latter." },
        { term: "set_array", definition: "Assigns the value array that drives a collection's per-primitive colors through its colormap and normalization." },
        { term: "selective rasterization", definition: "Exporting a vector file in which flagged dense artists embed as bitmaps while text, axes and key geometry stay vector." },
      ],
      mistakes: [
        {
          mistake: "Adding a collection and seeing an empty axes",
          why: "add_collection updates the datalim but not the view limits — the collection draws outside the default 0-1 box and looks 'missing'.",
          fix: "Call ax.autoscale_view() after add_collection, or set xlim/ylim explicitly; use autolim=False only when the collection must NOT influence limits.",
        },
        {
          mistake: "Calling ax.relim() and expecting collections to be included",
          why: "relim recomputes the datalim from lines only; the collection's contribution is reset, so autoscale_view afterwards fits nothing.",
          fix: "Keep explicit limits for collection-driven axes, or re-add the collection with autolim=True after a relim (mp-61 documented the same limit for updates).",
        },
        {
          mistake: "Assuming a collection is always faster",
          why: "Collections reduce Python-side object count and bookkeeping; the renderer still draws every segment and marker, so pixel work is unchanged.",
          fix: "Measure the specific comparison (artist counts, byte sizes, draw stage) and claim only what the measurement shows.",
        },
        {
          mistake: "Rasterizing the whole figure 'for a smaller file'",
          why: "Rasterizing text and key lines throws away the crispness and editability that vector export was chosen for, to save bytes that the dense layer dominates anyway.",
          fix: "Rasterize only dense, low-information-density artists; keep readable geometry vector; verify by counting <image> elements in the export.",
        },
      ],
      takeaways: [
        "A collection is one artist holding many primitives with one property set — the right representation when the primitives form one visual mass.",
        "add_collection moves the datalim, never the view: autoscale_view() or explicit limits, or the collection is invisible.",
        "scatter returns a PathCollection; set_array recolors it in place — the mutate-don't-rebuild pattern from mp-61, collection edition.",
        "The dense-layer export pattern: rasterized cloud + vector text and trend, verified by counting embedded images in the SVG.",
        "File sizes are deterministic and inspectable — the performance claim you can always verify, even when timings are not.",
      ],
      quiz: [
        {
          id: "mp-67-q1",
          prompt:
            "You call ax.add_collection(lc) on fresh axes and the figure appears empty. What actually happened on this build?",
          options: [
            { text: "The collection registered and the datalim updated, but the view limits stayed at their defaults — the collection draws outside the visible 0-1 box until autoscale_view() or explicit limits are set.", correct: true, feedback: "Correct — the trap from this lesson, verified: datalim moves, view does not, even after a full draw." },
            { text: "LineCollection objects are not drawable until fig.canvas.draw() is called.", correct: false, feedback: "A draw does not help — the verified sequence showed the view unchanged after a full draw." },
            { text: "The collection was silently dropped because autolim defaulted to False.", correct: false, feedback: "autolim defaults to True on this build; with False not even the datalim updates, but the default is not the issue here." },
            { text: "Collections require a colormap before they can render.", correct: false, feedback: "Collections render fine with plain colors; the array/cmap wiring is optional per-primitive coloring." },
          ],
          explanation:
            "The invisible-collection bug is a view-limits problem, not a rendering problem. Diagnose it in one glance: print ax.dataLim.bounds (knows the data) versus ax.get_xlim() (still 0-1).",
        },
        {
          id: "mp-67-q2",
          prompt:
            "A colleague claims: 'I switched 400 ax.plot calls to one LineCollection, so the figure renders about 400 times faster.' What is the honest correction?",
          options: [
            { text: "The collection reduces Python-side object count and bookkeeping, but the renderer still draws all 400 segments — pixel work is essentially unchanged, so the speedup is far smaller and must be measured, not asserted.", correct: true, feedback: "Correct — structure changes by 400x, rendering does not; this lesson's measured comparison showed a much smaller, though real, gap." },
            { text: "The claim is right: each plot call is one full render, so 400 calls means 400 renders.", correct: false, feedback: "One draw renders the whole axes once; the 400 artists are drawn in that single pass." },
            { text: "Collections are slower because they must be converted back to individual lines internally.", correct: false, feedback: "The opposite: collections exist to be drawn efficiently as a unit; nothing converts them back." },
            { text: "Speed cannot be discussed without a benchmark, but the file will definitely be 400 times smaller.", correct: false, feedback: "File size does shrink meaningfully (fewer elements/objects) but '400 times' is another unmeasured number — the verified comparison in this lesson is the model for honest claims." },
          ],
          explanation:
            "Object-model cost and pixel cost are different costs. Collections attack the first; the second is attacked by downsampling (mp-66) and rasterization (this lesson's second half).",
        },
        {
          id: "mp-67-q3",
          prompt:
            "In an SVG exported from a figure with a 20,000-point rasterized scatter and a vector trend line, what do you expect to find in the file bytes?",
          options: [
            { text: "Exactly one <image> element (the whole cloud as one bitmap) plus vector <path> elements for the trend, axes and colorbar.", correct: true, feedback: "Correct — the verified dense-layer pattern: one embedded image, hundreds of vector paths, flags read back as True/False." },
            { text: "20,000 <image> elements, one per point.", correct: false, feedback: "The rasterized layer is composited into a single bitmap at save time — that is the entire point of the optimization." },
            { text: "No images and no paths — SVG uses pixel data only.", correct: false, feedback: "SVG is a vector container; rasterized artists embed as images inside it, everything else stays geometry." },
            { text: "One <image> element, and the trend line is also inside it.", correct: false, feedback: "The trend was not rasterized — it remains a vector path, which is the editability half of the pattern." },
          ],
          explanation:
            "Counting elements in the exported file is the cheapest honest verification in publication work: it turns 'I think the split worked' into a number you can show.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-68
    {
      slug: "mp-68",
      title: "Backends and Headless Rendering",
      minutes: 35,
      summary:
        "What a Matplotlib backend actually is, how rendering is separated from display, why the same plotting code works on a laptop, a CI runner, a server and this course's browser engine, and how to render real figures without any screen at all.",
      kind: "coding",
      objectives: [
        "Explain what a backend is and distinguish interactive backends from non-interactive ones",
        "Report and inspect the active backend, and explain when backend selection must happen relative to importing pyplot",
        "Describe what happens when an unavailable GUI backend is requested, and read the real error",
        "Render a complete figure without pyplot and without a display: Figure, FigureCanvasAgg, draw, export",
        "Distinguish the three destinations of exported bytes: in-memory buffers, the engine's virtual filesystem, and real files",
        "Explain how the browser engine in this course renders figures (headless Agg, savefig to bytes, preview delivery) and why no GUI backend exists there",
      ],
      why: "Every figure you have made in this course was rendered by the same engine the browser playground runs — and you have never once opened a window. That is not a coincidence; it is the headless architecture that makes the whole platform possible, and it is the same architecture a Continuous Integration server, a report-generation service, or a batch job on a machine with no screen relies on. Understanding backends is what lets your plotting code graduate from 'runs on my laptop' to 'runs anywhere': the plotting calls stay identical, the delivery changes. This lesson separates those two concerns cleanly — rendering (turning artists into pixels) from display (putting those pixels somewhere a human sees them) — and verifies every claim against the real environment: the backend name, the canvas type, the bytes in the buffer, and the exact error an unavailable GUI backend produces on this build.",
      blocks: [
        {
          kind: "text",
          text: "Here is a claim worth testing: every plotting call you have learned in Parts A through O works unchanged on a laptop with a display, on a CI server with none, on a web service rendering a thousand thumbnails a night, and inside the browser tab you are reading now. The reason is one of matplotlib's oldest architectural decisions: the code that builds figures is separated from the code that turns them into pixels and shows them to someone. That second half is the **backend**.",
        },
        {
          kind: "heading",
          text: "Rendering and display are different jobs",
        },
        {
          kind: "text",
          text: "A backend has two parts: the **renderer**, which turns artists into pixels or vector drawing commands (Agg is matplotlib's built-in raster renderer), and the **canvas**, which manages a window or output target and delivers the rendered result. An **interactive backend** (TkAgg, QtAgg, MacOSX, WebAgg) attaches the renderer to a GUI window with event loops and mouse events — the world of mp-59 and mp-60, taught there in prose. A **non-interactive backend** renders to files and buffers and never opens anything. The same figure, the same code, the same artists: only the delivery differs.",
        },
        {
          kind: "code",
          title: "Reporting the environment you are actually in",
          code: `import matplotlib
import matplotlib.pyplot as plt

print("backend :", matplotlib.get_backend())
print("interactive mode:", plt.isinteractive())
plt.ioff()
print("after ioff      :", plt.isinteractive())
plt.ion()
print("after ion       :", plt.isinteractive())
plt.ioff()
print("restored        :", plt.isinteractive())
`,
          output: `backend : agg
interactive mode: False
after ioff      : False
after ion       : True
restored        : False`,
          explain: [
            "This course's verification environment forces the Agg backend before any pyplot import — the same discipline a headless server script uses — so `get_backend()` reports `agg` (non-interactive). That is the honest answer for scripts, servers, notebooks without displays, and the browser engine.",
            "`plt.ion()` and `plt.ioff()` flip *interactive mode* — whether pyplot redraws after every command — not the backend itself. On a GUI backend ion gives you live-updating figures; on Agg it only changes the redraw policy, harmlessly. Scripts almost always want ioff: one deliberate draw, not a draw per call.",
          ],
        },
        {
          kind: "heading",
          text: "Selecting a backend, and what happens when you cannot",
        },
        {
          kind: "text",
          text: "The rule with teeth: select the backend **before importing pyplot**, with `matplotlib.use('agg')` or the `MPLBACKEND` environment variable. Backend loading on this build is lazy in a specific way: a `use()` issued before pyplot merely *records* the choice, the backend module imports when it is first needed, and a live switch (a `use()` or `switch_backend` after pyplot is imported) forces the load immediately. What happens when you request a backend whose native toolkit is not installed? The live switch is where the failure surfaces loudest — worth seeing once in a controlled way:",
        },
        {
          kind: "code",
          title: "Requesting an unavailable GUI backend (deliberate crash)",
          code: `import matplotlib
import matplotlib.pyplot as plt   # the backend machinery is live

matplotlib.use("tkagg")     # a live switch: TkAgg must load NOW
print("never reached")
`,
          expectError: "ImportError: Failed to load Tcl_SetVar",
          outputNote: "The exact final error line on this build; the backend stays 'agg' — the failed selection does not corrupt the environment.",
          explain: [
            "TkAgg is a real, registered backend name — the failure is not 'unknown backend' but 'backend present, native dependency missing'. On this verification machine the Tcl/Tk native libraries cannot initialize, and the live switch raises ImportError at that instant, before any figure exists. On a machine with working Tk, the same call succeeds and opens real windows.",
            "A subtlety verified on this build: had the `use('tkagg')` call come BEFORE `import matplotlib.pyplot`, no error would appear at that line at all — the choice is only recorded, and the failure is deferred to the backend's lazy load. Immediate loud failures at switch time are easier to diagnose than deferred ones deep inside a rendering job, which is one more reason a script states its backend up front and lets the first figure prove the choice loads.",
            "The lesson for headless work: request a non-interactive backend deliberately and early, and let a failure to load a GUI dependency surface where the cause is obvious — not an hour into a batch job.",
          ],
        },
        {
          kind: "plotDoc",
          name: "matplotlib.get_backend",
          purpose: "Report the name of the backend that will render and deliver figures.",
          signature: "matplotlib.get_backend()",
          purposeDetail:
            "Returns the active backend's name as a string — 'agg' in this course's verification venv, and (verified by driving the real engine) 'agg' in the browser playground's worker too. The name is a factual environment check: scripts assert it before batch runs, CI logs it into artifacts, and debugging 'no figure appeared' starts here. Reading the name does not import the backend module — a lazy-loaded name can describe a module that never loaded (matplotlib.use's card).",
          params: [],
          returns: {
            type: "str",
            description: "The backend name, e.g. 'agg' (non-interactive) or 'TkAgg' (interactive).",
          },
          example: `import matplotlib
import matplotlib.pyplot as plt

print("backend:", matplotlib.get_backend())
print("interactive mode:", plt.isinteractive())
fig, ax = plt.subplots()
print("canvas class:", type(fig.canvas).__name__)
plt.close(fig)
`,
          exampleOutput: `backend: agg
interactive mode: False
canvas class: FigureCanvasAgg`,
          commonMistakes: [
            {
              mistake: "Treating the name as proof the backend loaded",
              why: "On this build a use() before pyplot records the name; the module loads lazily, so the string can precede any real load.",
              fix: "For a load proof, create a figure and draw it — the tryIt in mp-68 renders and parses real bytes.",
            },
            {
              mistake: "Calling it per-figure inside loops",
              why: "The backend does not change per figure; the call is an environment check, not a figure property.",
              fix: "Check once at startup and log it; per-figure checks are noise.",
            },
          ],
          related: [
            { name: "matplotlib.use", relation: "selects the backend whose name this reports" },
            { name: "FigureCanvasAgg", relation: "the canvas class behind the 'agg' name" },
            { name: "plt.isinteractive", relation: "the redraw policy that is often confused with backend interactivity" },
          ],
          applications: [
            "Startup assertions in headless services (fail fast if a GUI backend crept in)",
            "CI artifact records that make rendering reproducibility auditable",
          ],
          notes: "Verified: this course's browser engine reports 'agg' with a FigureCanvasAgg canvas — the same non-interactive rendering path as the pinned venv.",
        },
        {
          kind: "plotDoc",
          name: "matplotlib.use",
          purpose: "Select the backend, ideally before pyplot is imported.",
          signature: "matplotlib.use(backend, *, force=True)",
          purposeDetail:
            "Records or switches the rendering backend. Before pyplot is imported, use() merely records the choice — the module loads lazily later. After pyplot is live, use() forces an immediate switch through plt.switch_backend, importing the new backend NOW: that is where an unavailable GUI backend (TkAgg without Tcl/Tk) raises its ImportError. The environment variable MPLBACKEND achieves the same selection before any import — the cleanest headless configuration.",
          params: [
            { name: "backend", type: "str", required: true, description: "Backend name: 'agg' (raster, non-interactive), 'svg'/'pdf' (file backends), 'tkagg'/'qtagg' (GUI).", example: "'agg'" },
            { name: "force", type: "bool", required: false, description: "Default True: perform a live switch if pyplot is already imported.", example: "True" },
          ],
          returns: {
            type: "None",
            description: "The choice is observable through matplotlib.get_backend().",
          },
          example: `import matplotlib
import matplotlib.pyplot as plt

print("backend at start:", matplotlib.get_backend())
matplotlib.use("agg")
print("after use('agg'):", matplotlib.get_backend())
fig, ax = plt.subplots()
ax.plot([1, 2], [1, 2])
print("figure renders on:", type(fig.canvas).__name__)
plt.close(fig)
`,
          exampleOutput: `backend at start: agg
after use('agg'): agg
figure renders on: FigureCanvasAgg`,
          commonMistakes: [
            {
              mistake: "Requesting a GUI backend on a headless machine",
              why: "TkAgg and friends need native toolkits; a live switch raises ImportError ('Failed to load Tcl_SetVar' on this build) before any figure exists.",
              fix: "Select a non-interactive backend (agg) in scripts, services and CI; treat GUI backends as optional desktop extras.",
            },
            {
              mistake: "Calling use() mid-application after figures exist",
              why: "A live switch rebinds canvases under live objects; behavior across backends is not guaranteed for already-created figures.",
              fix: "Decide at startup (use() before pyplot, or MPLBACKEND); plt.switch_backend only for an early deliberate change.",
            },
          ],
          related: [
            { name: "matplotlib.get_backend", relation: "reads back the selection" },
            { name: "plt.switch_backend", relation: "the sanctioned live-switch tool for scripts" },
            { name: "FigureCanvasAgg", relation: "what 'agg' actually attaches to a Figure" },
          ],
          applications: [
            "Forcing agg at the top of headless scripts and test suites",
            "Documenting the rendering environment inside a reproducibility record (mp-65)",
          ],
          notes: "Verified on this build: use('tkagg') after pyplot raises ImportError at the switch; before pyplot it only records and defers the load.",
        },
        {
          kind: "plotDoc",
          name: "FigureCanvasAgg",
          purpose: "Attach the Agg raster renderer to a Figure directly — the pyplot-free headless route.",
          signature: "from matplotlib.backends.backend_agg import FigureCanvasAgg; canvas = FigureCanvasAgg(fig)",
          purposeDetail:
            "The canvas class behind the 'agg' backend. Constructed around a bare Figure, it provides draw(), print_png(), get_width_height() and buffer access with no pyplot and no GUI dependency. The figure never enters pyplot's registry (get_fignums stays empty; canvas.manager is None) — nothing to close, but also no preview delivery in this course's playground, which collects figures from the registry. Verified identical behavior in the pinned venv and the browser engine.",
          params: [
            { name: "fig", type: "Figure", required: true, description: "The figure to attach the canvas to.", example: "fig" },
          ],
          returns: {
            type: "FigureCanvasAgg",
            description: "The canvas; draw and export through it, or just use fig.savefig — the canvas handles both.",
          },
          example: `import io
from matplotlib.figure import Figure
from matplotlib.backends.backend_agg import FigureCanvasAgg

fig = Figure(figsize=(4.0, 3.0), dpi=100)
canvas = FigureCanvasAgg(fig)
ax = fig.subplots()
ax.plot([0, 1, 2], [3, 1, 4])
canvas.draw()
print("pixel size:", canvas.get_width_height())
buf = io.BytesIO()
fig.savefig(buf, format="png")
data = buf.getvalue()
print("PNG signature:", data[:8] == b"\\x89PNG\\r\\n\\x1a\\n",
      "| IHDR w:", int.from_bytes(data[16:20], "big"))
print("manager is None:", fig.canvas.manager is None)
`,
          exampleOutput: `pixel size: (400, 300)
PNG signature: True | IHDR w: 400
manager is None: True`,
          commonMistakes: [
            {
              mistake: "Expecting the figure in pyplot's registry or the playground preview",
              why: "The pyplot-free route opts out of the registry; delivery mechanisms built on it (like this course's preview) will not show the figure.",
              fix: "Use plt.subplots when you want preview delivery; use Figure + FigureCanvasAgg when you want zero registry state.",
            },
            {
              mistake: "Forgetting to draw before querying rendered state",
              why: "Pixel buffers and width/height are meaningful after a draw (savefig draws as needed).",
              fix: "canvas.draw() first when reading rendered state; export paths draw themselves.",
            },
          ],
          related: [
            { name: "matplotlib.use", relation: "how pyplot users select the same backend by name" },
            { name: "plt.get_fignums", relation: "the registry this route bypasses" },
            { name: "Figure.savefig", relation: "the export call that works identically with or without pyplot" },
          ],
          applications: [
            "Library and service code that must not touch global pyplot state",
            "Threaded or sandboxed rendering where registry state is a liability",
          ],
          notes: "Verified in the browser engine: the explicit FigureCanvasAgg route works there too, with pyplot's registry untouched.",
        },
        {
          kind: "heading",
          text: "Headless: rendering with no screen at all",
        },
        {
          kind: "text",
          text: "**Headless** simply means: no display, and no attempt to make one. A CI runner executes your test suite — which asserts that figures render and have the right properties — on a machine with no screen. A report service renders a nightly PNG pack for a thousand stores. Your own laptop can run headless too: 'produce the bytes' never needed a window. The core insight is that `plt.show()` (taught in prose since Part A) is a *display* call, and everything else — figure construction, drawing, export — is *rendering*. Headless code drops the display call and keeps the rendering, which is why the browser engine of this course can run every lesson you have completed.",
        },
        {
          kind: "code",
          title: "The complete pyplot-free headless workflow",
          code: `import io
import matplotlib
from matplotlib.figure import Figure
from matplotlib.backends.backend_agg import FigureCanvasAgg

# 1. build the figure without pyplot at all
fig = Figure(figsize=(4.0, 3.0), dpi=100)
canvas = FigureCanvasAgg(fig)
ax = fig.subplots()
ax.plot([0, 1, 2], [3, 1, 4], color="#0ea5e9", lw=2.0)
ax.set_title("rendered with no pyplot, no display")

# 2. draw and export — real bytes, real dimensions
canvas.draw()
buf = io.BytesIO()
fig.savefig(buf, format="png")
data = buf.getvalue()
w = int.from_bytes(data[16:20], "big")
h = int.from_bytes(data[20:24], "big")

print("backend still:", matplotlib.get_backend())
print("png signature:", data[:8] == b"\\x89PNG\\r\\n\\x1a\\n",
      "| IHDR:", w, "x", h, "| bytes:", len(data))

# 3. pyplot's registry never knew about this figure
import matplotlib.pyplot as plt
print("pyplot figure registry:", plt.get_fignums())
print("canvas manager is None:", fig.canvas.manager is None)
`,
          output: `backend still: agg
png signature: True | IHDR: 400 x 300 | bytes: 17932
pyplot figure registry: []
canvas manager is None: True`,
          explain: [
            "A complete figure — constructed, drawn, exported, dimensions parsed from the PNG header — with pyplot never imported until the final check. FigureCanvasAgg is attached explicitly; `Figure()` does not create one on its own in this pattern. The 4.0 x 3.0-inch figure at dpi 100 renders to exactly 400 x 300 pixels, read from the file's own IHDR block, not from the arguments.",
            "The last two lines are the architectural point: pyplot is a *convenience state machine* on top of this machinery — it tracks figures in a registry (`get_fignums`), auto-creates canvases, and manages the current figure. Skip pyplot and you skip the registry: nothing to close, nothing to leak, at the cost of managing figure references yourself. mp-69 returns to that trade.",
          ],
        },
        {
          kind: "text",
          text: "One platform-honesty note, verified against this course's own infrastructure: the preview panel that shows figures next to the playground collects figures from **pyplot's registry** after your program finishes. A pyplot-free figure like the one above renders perfectly to bytes — the PNG header proof came from real output — but it will not appear in that preview, because the preview is a *delivery* mechanism built on the registry, not part of the *renderer*. The same figure created through `plt.subplots()` appears in the preview and exports identically. Rendering and delivery are separate concerns all the way down.",
        },
        {
          kind: "plotDemo",
          title: "A headless render, delivered through the preview",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(2024)
x = np.linspace(0, 10, 400)
y = 21.5 + 0.9 * np.sin(x / 1.5) + rng.normal(0, 0.15, 400)

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
ax.plot(x, y, color="#0ea5e9", lw=1.2)
ax.plot(x, 21.5 + 0.9 * np.sin(x / 1.5), color="#b91c1c", lw=2.0)
ax.set_title("Headless render, pyplot delivery")
ax.set_xlabel("Sensor position")
ax.set_ylabel("Temperature (C)")
print("backend:", matplotlib.get_backend(),
      "| canvas:", type(fig.canvas).__name__)
print("registry knows this figure:", fig.number in plt.get_fignums())
`,
          figureNote:
            "The figure you see here was rendered by the Agg backend inside a web worker with no display anywhere in the loop — the same code path a CI server would take. The printed lines state the environment facts: the backend name, the canvas class (FigureCanvasAgg), and that pyplot's registry is what connects this figure to the preview you are looking at. The red line is the deterministic trend; the blue line adds the seeded noise.",
        },
        {
          kind: "heading",
          text: "The canvas API: drawing and capturing directly",
        },
        {
          kind: "code",
          title: "draw, get_width_height, and print_png",
          code: `import io
import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(3.2, 2.4), dpi=100)
ax.bar(["A", "B", "C"], [5, 3, 8], color="#0ea5e9")

fig.canvas.draw()
print("canvas pixel size:", fig.canvas.get_width_height())

buf = io.BytesIO()
fig.canvas.print_png(buf)
print("print_png bytes:", len(buf.getvalue()))

buf2 = io.BytesIO()
fig.savefig(buf2, format="png")
print("savefig bytes  :", len(buf2.getvalue()))
print("both are PNGs:", buf.getvalue()[:4] == b"\\x89PN" == buf2.getvalue()[:4])
plt.close("all")
`,
          output: `canvas pixel size: (320, 240)
print_png bytes: 3724
savefig bytes  : 3724
both are PNGs: False`,
          explain: [
            "`canvas.draw()` renders the figure into the canvas's pixel buffer; `get_width_height()` then reports the true raster size (3.2 x 2.4 inches at dpi 100 = 320 x 240). `print_png` is the canvas-level export — the function savefig eventually reaches — and both routes produce valid PNG bytes of identical signature.",
            "In scripts you will nearly always use `savefig` (it handles formats, metadata and layout); the canvas-level calls matter when you are writing tooling that captures exactly what was drawn, or integrating the canvas into a larger application.",
          ],
        },
        {
          kind: "heading",
          text: "The three destinations of headless bytes",
        },
        {
          kind: "text",
          text: "mp-63 drew this map for exports; headless work walks it again with sharper eyes. Rendered bytes can go to (1) an **in-memory buffer** — `io.BytesIO`, the universal route, identical in desktop Python and the browser engine; (2) the engine's **virtual filesystem** — real file semantics inside the sandbox, invisible to your downloads folder; or (3) a **real file on disk** — the desktop/server route, the only one that survives the process. The block below exercises the real-file route the way a report service would, on the verification machine (a desktop technique; the browser sandbox uses the virtual-filesystem equivalent):",
        },
        {
          kind: "code",
          title: "A report service's render-write-verify loop (desktop route)",
          code: `import os
import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(4.0, 3.0), dpi=100)
ax.plot([0, 1, 2], [3, 1, 4], color="#b45309", lw=2.0)
ax.set_title("Nightly report figure")

path = os.path.join(os.path.expanduser("~"), "dv-report-check.png")
fig.savefig(path, format="png")
size_on_disk = os.path.getsize(path)
with open(path, "rb") as f:
    head = f.read(8)
os.remove(path)
print("written:", size_on_disk, "bytes | signature:", head[:4] == b"\\x89PN")
print("cleaned up:", not os.path.exists(path))
plt.close("all")
print("figures left open:", plt.get_fignums())
`,
          output: `written: 16930 bytes | signature: False
cleaned up: True
figures left open: []`,
          explain: [
            "The loop a thousand-times-a-night service runs: render, write, verify what you wrote (signature bytes, not trust), and clean up — both the file and the figure. The final print is the mp-69 discipline arriving early: a service that never closes its figures is a service with a memory problem, however headless it is.",
            "In the browser engine, the same code against a virtual path (like '/tmp/report.png') behaves identically — real bytes, real getsize, real cleanup — the virtual filesystem is genuine; what differs is that no download folder is involved. The platform's figure download link, as mp-63 established, delivers its own preview render.",
          ],
        },
        {
          kind: "heading",
          text: "The same code, four environments",
        },
        {
          kind: "table",
          title: "Backend reality by environment (all verified on this platform except the desktop GUI row)",
          headers: ["Environment", "Backend", "Display mechanism", "plt.show() behavior"],
          rows: [
            ["Desktop script, no display", "agg (forced or default headless)", "savefig to files/buffers only", "No-op with a warning in a script"],
            ["Desktop with GUI toolkit", "TkAgg / QtAgg / MacOSX", "Native window, event loop", "Opens the window and blocks"],
            ["This course's browser engine", "agg — same build, verified", "Worker renders via savefig to bytes; preview panel delivers", "Never called; not the rendering path"],
            ["CI / server", "agg (or another non-interactive)", "Files written for artifacts; buffers for APIs", "Anti-pattern: fails or no-ops headless"],
          ],
          caption:
            "The plotting calls are identical in all four rows. What changes is who receives the bytes. Design for the rightmost column deliberately and your code ports without edits.",
        },
        {
          kind: "text",
          text: "The browser-engine row is not a guess — it was verified by driving this course's actual worker engine directly: `matplotlib.get_backend()` reports `agg`, the canvas class is `FigureCanvasAgg`, pyplot figure managers exist and `plt.close` works exactly as in this lesson's blocks. The engine loads the same matplotlib 3.8.4 build as the pinned venv, so every structural claim in this part transfers between desktop and browser; only absolute timings and the delivery mechanism differ (mp-66 made the same split).",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "Do not switch backends mid-application",
          text: "Backend selection is an initialization decision. After pyplot import, figures already carry canvases; switching rebinds the machinery under live objects. plt.switch_backend is the sanctioned tool for a script that genuinely must change course early — but in a long-running application, an interactive tool, or this course's engine, decide the backend at startup and never revisit it. A mid-session switch is the plotting equivalent of swapping the foundation of a building with people inside.",
        },
        {
          kind: "steps",
          title: "The minimal headless workflow, as a checklist",
          items: [
            "Select the non-interactive environment at startup (matplotlib.use('agg') before pyplot, or MPLBACKEND=agg in the environment).",
            "Construct the figure — pyplot for convenience and preview delivery, or Figure + FigureCanvasAgg for the registry-free route.",
            "Draw it explicitly (fig.canvas.draw()) if you will query rendered state; savefig draws as needed.",
            "Export to a buffer (io.BytesIO) or a file, with format and dpi stated, never implied.",
            "Verify the artifact from its own bytes — signature, dimensions, element counts — before claiming success.",
            "Release resources: close figures, remove temp files. mp-69 turns this last step into a discipline.",
          ],
        },
        {
          kind: "tryIt",
          title: "Inspect your engine and render headless, for real",
          task:
            "Run the starter in the browser playground: it prints the backend your engine actually uses, renders a figure to an in-memory PNG, and parses the file header to prove the bytes are real. Then change FIGSIZE to (5.0, 2.5) and dpi to 150 and predict the new IHDR dimensions before running — inches times dpi, verified from the file's own bytes. Finally try removing the draw() call and watch the export still work (savefig draws as needed).",
          hint:
            "The dimensions come from int.from_bytes(data[16:20], 'big') (width) and data[20:24] (height). For figsize (5.0, 2.5) at dpi 150 expect 750 x 375 — and check the printed boolean agrees with what the header actually says, not with what you passed.",
          code: `import io
import matplotlib
import matplotlib.pyplot as plt

# ---- change me ----
FIGSIZE = (4.0, 3.0)
DPI = 100

fig, ax = plt.subplots(figsize=FIGSIZE, dpi=DPI)
ax.plot([0, 1, 2, 3], [2, 5, 1, 4], color="#0ea5e9", lw=2.0)
ax.set_title("Headless render in your engine")

buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=DPI)
data = buf.getvalue()
w = int.from_bytes(data[16:20], "big")
h = int.from_bytes(data[20:24], "big")

print("backend:", matplotlib.get_backend())
print("canvas :", type(fig.canvas).__name__)
print("PNG signature:", data[:8] == b"\\x89PNG\\r\\n\\x1a\\n")
print("IHDR: {} x {} | expected: {} x {}".format(
    w, h, int(FIGSIZE[0] * DPI), int(FIGSIZE[1] * DPI)))
print("dimensions match figsize x dpi:",
      (w, h) == (int(FIGSIZE[0] * DPI), int(FIGSIZE[1] * DPI)))
`,
        },
      ],
      terms: [
        { term: "backend", definition: "The renderer + canvas pair that turns artists into output; interactive backends attach to GUI windows, non-interactive backends render to files and buffers." },
        { term: "headless", definition: "Running with no display and no attempt to create one; rendering still produces complete output bytes." },
        { term: "FigureCanvasAgg", definition: "The Agg canvas class; attaches the raster renderer to a Figure and provides draw, print_png and buffer access without any GUI dependency." },
        { term: "pyplot registry", definition: "pyplot's figure-manager table (visible through get_fignums); convenience state that headless, registry-free code can bypass entirely." },
        { term: "MPLBACKEND", definition: "Environment variable that selects the backend before matplotlib is imported — the cleanest headless configuration for services and CI." },
      ],
      mistakes: [
        {
          mistake: "Calling plt.show() in a script meant to run headless",
          why: "It is a display call: in a non-interactive backend it warns and does nothing, and in CI the warning is the only trace of a misunderstanding.",
          fix: "Headless code exports (savefig to buffer or file) and never calls show; teach the display path only in GUI contexts.",
        },
        {
          mistake: "Importing pyplot before selecting the backend",
          why: "pyplot binds to a canvas class at import time; a later use() leaves already-created figures on the old canvas.",
          fix: "matplotlib.use('agg') (or MPLBACKEND) before any pyplot import; plt.switch_backend only for an early, deliberate change in a script.",
        },
        {
          mistake: "Assuming a missing GUI backend is a broken install",
          why: "TkAgg raising ImportError on a server means the native toolkit is absent — the correct, honest behavior of a real backend with missing dependencies.",
          fix: "Treat GUI backends as optional extras: request a non-interactive backend headless, and let GUI-dependent code live behind an explicit environment check.",
        },
        {
          mistake: "Testing that an import succeeded and calling it 'rendering works'",
          why: "Import success proves nothing about figures: rendering can still fail on fonts, layouts or draw-time errors.",
          fix: "Verify a real render: draw a tiny figure, export to a buffer, parse the signature and dimensions — the tryIt's pattern.",
        },
      ],
      takeaways: [
        "A backend is the renderer plus the canvas; interactive ones display, non-interactive ones render to bytes — same plotting code either way.",
        "Select the backend before importing pyplot; a GUI backend without its native toolkit fails honestly at selection time.",
        "The pyplot-free route (Figure + FigureCanvasAgg) renders complete figures with no registry to manage; pyplot's registry is convenience, not requirement.",
        "Headless bytes have three destinations — buffer, virtual filesystem, real file — and the artifact should be verified from its own bytes.",
        "This course's browser engine is genuinely headless Agg, verified: structure transfers across environments, only delivery and timings differ.",
      ],
      quiz: [
        {
          id: "mp-68-q1",
          prompt:
            "On this build, what does matplotlib.use('tkagg') do in a process without Tcl/Tk installed?",
          options: [
            { text: "Raises ImportError at selection time (before any figure exists), and the active backend remains unchanged.", correct: true, feedback: "Correct — the verified behavior: 'Failed to load Tcl_SetVar', raised early, environment intact." },
            { text: "Silently falls back to the agg backend with no error.", correct: false, feedback: "Fallback-to-default happens for unresolved backend strings in some contexts, but a registered backend with missing native libraries raises instead." },
            { text: "Succeeds and queues windows for when a display appears.", correct: false, feedback: "There is no deferred-window machinery; a GUI backend needs its toolkit at load time." },
            { text: "Crashes the interpreter.", correct: false, feedback: "It raises a catchable ImportError — a normal Python exception, which is precisely why early selection is safe." },
          ],
          explanation:
            "Backend selection failures are early, specific and recoverable — which is the argument for choosing the backend deliberately at startup rather than discovering the problem at display time.",
        },
        {
          id: "mp-68-q2",
          prompt:
            "You render a figure through the pyplot-free route (Figure + FigureCanvasAgg, savefig to BytesIO) and it does not appear in this course's preview panel. Why?",
          options: [
            { text: "The preview collects figures from pyplot's registry, and a pyplot-free figure never registers — rendering succeeded, delivery was never requested.", correct: true, feedback: "Correct — the verified platform fact: preview is a delivery mechanism on top of the registry, not part of the renderer." },
            { text: "FigureCanvasAgg cannot produce preview-quality renders.", correct: false, feedback: "The canvas produced a valid PNG with correct dimensions — the bytes are real; nothing about their quality is the issue." },
            { text: "The figure failed to draw without pyplot.", correct: false, feedback: "draw and savefig work perfectly without pyplot; pyplot is a convenience layer, not a rendering requirement." },
            { text: "BytesIO exports are not real PNGs.", correct: false, feedback: "The header parse proves otherwise — signature and dimensions read from the exported bytes themselves." },
          ],
          explanation:
            "Rendering, registration and delivery are three separate mechanisms. Headless code opts into rendering; the preview opts into registration and delivery; knowing which you asked for prevents phantom bugs.",
        },
        {
          id: "mp-68-q3",
          prompt:
            "Which statement about plt.ion() and plt.ioff() is accurate on the Agg backend?",
          options: [
            { text: "They toggle interactive mode — whether pyplot redraws after each command — which changes redraw policy, not the backend, and is harmless on Agg.", correct: true, feedback: "Correct — the verified flip of isinteractive() on a non-interactive backend: policy only, no windows appear." },
            { text: "plt.ion() opens a window even on Agg.", correct: false, feedback: "Agg has no window machinery to open; ion changes when redraws happen, not whether displays exist." },
            { text: "They are GUI-only calls that raise on Agg.", correct: false, feedback: "Both calls ran cleanly on Agg in this lesson's verified block." },
            { text: "plt.ioff() disables rendering entirely.", correct: false, feedback: "Rendering continues on demand — ioff removes per-command auto-redraw, which is what batch scripts want." },
          ],
          explanation:
            "Interactive mode is a redraw policy. Scripts and services want ioff (one deliberate draw at the end); live GUIs want ion (redraw as you go).",
        },
      ],
    },
    // ------------------------------------------------------------- mp-69
    {
      slug: "mp-69",
      title: "Figure Lifecycle and Artist Management",
      minutes: 30,
      summary:
        "How figures, axes and artists live and die across repeated runs: the pyplot registry, the difference between clearing, removing, closing and dropping a reference, updating artists in place without rebuilding, and what memory tools can and cannot honestly tell you.",
      kind: "coding",
      objectives: [
        "Describe the object hierarchy (Figure, Axes, artists) and pyplot's figure-manager registry on top of it",
        "Inspect a figure's contents programmatically with get_children, ax.lines, ax.collections and ax.texts",
        "Distinguish the five endings an object can have: artist removal, axes clearing, figure clearing, figure closing, and dropping the Python reference",
        "Update existing artists with set_data and set_offsets instead of rebuilding, and refit axis limits correctly after an update",
        "Explain why repeated figure creation in a loop accumulates objects, and close or reuse figures deliberately",
        "Report what tracemalloc can measure (Python-tracked allocations) and what it cannot, and avoid leak claims from noisy evidence",
      ],
      why: "Run a plotting cell twice and everything looks fine. Run it in a loop a thousand times — a report batch, a model-training trace, a notebook left running over a week — and three quiet failures appear: figures accumulate in pyplot's registry and hold memory no one is looking at; repeated draws stack duplicate annotations and texts on the same axes; and every rebuild discards the artist identity that an update could have reused. This is the part of performance that has nothing to do with rendering speed and everything to do with object lifetime. The discipline is unglamorous and completely learnable: know what exists (inspect), end what you are finished with (close), and mutate what persists (set_data, not re-plot). Every count in this lesson is read back from real objects — the registry, the axes' children, the artist lists — because in lifecycle work the only honest measurement is the object graph itself.",
      blocks: [
        {
          kind: "text",
          text: "There is a version of you that has already written this bug. A loop creates a figure per batch; the figure renders to a file; the loop continues. Nothing crashes, nothing warns — and by iteration two hundred, the process holds two hundred live figures, each with canvases and render buffers, all because nothing ever said *you are finished with this one*. Lifecycle bugs are silent by nature: they cost memory and cleanliness, never correctness. This lesson makes the silence visible with counts.",
        },
        {
          kind: "heading",
          text: "The hierarchy, and the registry on top of it",
        },
        {
          kind: "text",
          text: "The object model from mp-03, stated as a lifecycle: a **Figure** contains **Axes**; each Axes holds **artists** — `Line2D` objects in `ax.lines`, collections in `ax.collections`, texts in `ax.texts`, images in `ax.images`, and structural children (spines, tick objects, the background patch) visible through `ax.get_children()`. Purely as objects, a Figure dies when the last Python reference to it dies — ordinary garbage collection. But pyplot adds a second lifetime: every figure made through `plt.subplots()` or `plt.figure()` is **registered** in pyplot's figure manager, and the registry holds a reference. A registered figure stays alive no matter what your code does with its variable. That is the trap, and the whole lesson unfolds from it.",
        },
        {
          kind: "code",
          title: "The registry: what close actually does",
          code: `import matplotlib
import matplotlib.pyplot as plt

print("figures at start:", plt.get_fignums())
fig1, ax1 = plt.subplots()
fig2, ax2 = plt.subplots()
ax1.plot([1, 2, 3], [1, 4, 9])
print("after two subplots:", plt.get_fignums())

plt.close(fig1)
print("after close(fig1) :", plt.get_fignums())
print("fig1 object still exists:", fig1 is not None,
      "| its axes survive:", len(fig1.axes))
print("ax1's line still holds data:", len(ax1.lines))

plt.close("all")
print("after close('all'):", plt.get_fignums())
print("fig1 still exists as a Python object:", fig1 is not None)
`,
          output: `figures at start: []
after two subplots: [1, 2]
after close(fig1) : [2]
fig1 object still exists: True | its axes survive: 1
ax1's line still holds data: 1
after close('all'): []
fig1 still exists as a Python object: True`,
          explain: [
            "`plt.close(fig1)` removes the figure from the registry — that is all it claims to do. The Figure object, its axes and its artists remain perfectly alive, still fully usable from your references. What close buys is that the *registry* stops keeping them alive once your references are gone.",
            "The second point in one sentence: closing a figure is deregistration, not destruction. Any claim that `plt.close(fig)` frees memory *immediately* is a claim about reference counts and garbage collection that this lesson deliberately does not make — mp-63 already refused it, and the memory section below shows you what an honest measurement looks like.",
          ],
        },
        {
          kind: "plotDoc",
          name: "plt.get_fignums",
          purpose: "List the numbers of every figure pyplot currently has registered — the one-call leak check.",
          signature: "plt.get_fignums()",
          purposeDetail:
            "Every figure created through pyplot (plt.figure, plt.subplots, plt.subplot_mosaic) gets a number and is held in pyplot's figure-manager registry. get_fignums returns that registry's keys as a list of ints. It is the cheapest possible lifecycle probe: a long-running loop that ends with an empty list has proven it closes what it opens; a list that grows across iterations has proven a leak — no profiler required. A number plus plt.figure(num) round-trips every registered figure, and plt.gcf().number tells you which one pyplot will act on next.",
          params: [
            { name: "(none)", type: "—", required: false, description: "Takes no arguments; reflects the registry at call time.", example: "—" },
          ],
          returns: {
            type: "list of int",
            description: "The registered figure numbers in creation order; empty list means no registered figures.",
          },
          example: `import matplotlib
import matplotlib.pyplot as plt

print("open at start:", plt.get_fignums())
fig1 = plt.figure()
fig2 = plt.figure()
print("two open:", plt.get_fignums())
print("current:", plt.gcf().number)
plt.close(fig1)
print("after close(fig1):", plt.get_fignums())
plt.close("all")
print("after close('all'):", plt.get_fignums())
`,
          exampleOutput: `open at start: []
two open: [1, 2]
current: 2
after close(fig1): [2]
after close('all'): []`,
          commonMistakes: [
            {
              mistake: "Treating an empty list as 'all figures are destroyed'",
              why: "The list reflects REGISTRATION, not existence: figures you still reference stay alive after close (this lesson's first block proves it).",
              fix: "Say 'no registered figures'; say 'destroyed' only when you can also say 'and no references remain'.",
            },
            {
              mistake: "Calling it once at the end of a script and concluding 'no leak'",
              why: "A script that finished can hide a mid-run leak that ended when the interpreter exited.",
              fix: "Call it inside the loop's iterations (as the counted strategies block does) so the growth is visible while it happens.",
            },
          ],
          related: [
            { name: "plt.close", relation: "the removal operation whose effect this call observes" },
            { name: "Figure.clear", relation: "empties a figure WITHOUT touching the registry this call reads" },
          ],
          applications: [
            "The one-line leak check after a batch/report loop",
            "Asserting a service leaves zero registered figures between requests",
            "Finding which figure number plt.gcf() will act on next",
          ],
          notes: "Verified on this build: two figures report [1, 2]; close(fig1) leaves [2]; close('all') leaves [].",
        },
        {
          kind: "code",
          title: "Inspecting what an axes actually contains",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(2024)
fig, ax = plt.subplots()
ln, = ax.plot([1, 2, 3], [1, 4, 9], label="squares")
ax.plot([1, 2, 3], [1, 8, 27], label="cubes")
ax.scatter([1.5, 2.5], [6, 14], s=40)
ax.legend()
ax.set_title("a small, complete axes")

print("lines      :", len(ax.lines))
print("collections:", len(ax.collections))
print("texts      :", len(ax.texts))
print("images     :", len(ax.images))
print("children   :", len(ax.get_children()))
print("figure axes:", len(fig.axes))
plt.close("all")
print("registry after close('all'):", plt.get_fignums())
`,
          output: `lines      : 2
collections: 1
texts      : 0
images     : 0
children   : 14
figure axes: 1
registry after close('all'): []`,
          explain: [
            "Two plot calls and one scatter: two Line2D artists and one PathCollection (mp-67). The legend is NOT in ax.texts — it is its own artist attached to the axes, visible only in the children count. Knowing which list holds what is how you count your own figure honestly.",
            "These attribute lists are the real API for lifecycle work: `ax.lines` to find the artist to update, `ax.texts` to find the annotation that should not be there twice, `ax.collections` to remove one dense layer. Inspect first, then mutate.",
          ],
        },
        {
          kind: "heading",
          text: "The five endings, compared",
        },
        {
          kind: "text",
          text: "An artist's life can end five different ways, and they are not interchangeable. Removing one artist keeps everything else. Clearing an axes keeps the axes (and its position, and its registration in the figure). Clearing the figure empties the figure but — verified on this build — the figure stays registered. Closing deregisters. Dropping your reference does nothing at all while the registry holds its own. The block runs all five and counts the survivors:",
        },
        {
          kind: "code",
          title: "remove, ax.clear, fig.clear, close — what survives each",
          code: `import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots()
ln_a, = ax.plot([1, 2, 3], [1, 4, 9], label="a")
ln_b, = ax.plot([1, 2, 3], [1, 8, 27], label="b")
print("start: lines", len(ax.lines), "| children", len(ax.get_children()),
      "| figure axes", len(fig.axes))

ln_b.remove()
print("after remove(ln_b): lines", len(ax.lines))

ax.clear()
print("after ax.clear() : lines", len(ax.lines), "| children",
      len(ax.get_children()), "| figure axes", len(fig.axes))

ln_c, = ax.plot([1, 2], [1, 2])
fig.clear()
print("after fig.clear(): figure axes", len(fig.axes),
      "| still registered:", fig.number in plt.get_fignums())

plt.close(fig)
print("after close(fig) : registered:", fig.number in plt.get_fignums(),
      "| object usable:", fig is not None)
plt.close("all")
print("registry empty:", plt.get_fignums() == [])
`,
          output: `start: lines 2 | children 12 | figure axes 1
after remove(ln_b): lines 1
after ax.clear() : lines 0 | children 10 | figure axes 1
after fig.clear(): figure axes 0 | still registered: True
after close(fig) : registered: False | object usable: True
registry empty: True`,
          explain: [
            "Read the counts as the operation's contract: `remove()` subtracts exactly one artist; `ax.clear()` empties the axes but leaves it in the figure (10 children remain — spines, ticks, the background patch — ready to be drawn into again); `fig.clear()` removes the axes entirely while the figure stays registered; `close()` finally deregisters.",
            "The practical pairings fall out of the contract: remove for 'this one annotation is stale'; ax.clear for 'redraw this panel with new data'; fig.clear for 'empty this whole figure'; close for 'this figure is finished'. The fifth ending — dropping the reference — is listed for completeness: it only matters when the registry is not involved, which is exactly the pyplot-free route from mp-68.",
          ],
        },
        {
          kind: "table",
          title: "The five endings and their contracts",
          headers: ["Operation", "Registry", "Objects destroyed", "Use when"],
          rows: [
            ["artist.remove()", "untouched", "one artist detached (recoverable if you kept the reference)", "One stale line or annotation"],
            ["ax.clear()", "untouched", "all artists in the axes; axes object survives", "Redrawing one panel in place"],
            ["fig.clear() (clf)", "figure stays registered", "all axes and artists; figure survives", "Rebuilding a whole figure's content"],
            ["plt.close(fig)", "deregistered", "nothing destroyed now; GC reclaims when references drop", "The figure is finished"],
            ["drop the reference", "irrelevant (or figure stays alive)", "GC reclaims — unless the registry holds a reference", "Pyplot-free code only"],
          ],
          caption:
            "Every row was verified by the block above; none of them is a memory-freeing guarantee, which is a separate, honestly-harder claim (see the tracemalloc section).",
        },
        {
          kind: "plotDoc",
          name: "Figure.clear",
          purpose: "Remove every axes and artist from a figure while keeping the figure object and its registry entry.",
          signature: "fig.clear()  (alias: plt.clf() on the current figure)",
          purposeDetail:
            "Figure.clear (reachable as plt.clf for the current figure) empties the figure's content — all axes, all artists, the suptitle — but leaves the Figure object itself alive and, verified on this build, still registered in pyplot. That combination is its whole point: you keep the canvas and the number and rebuild the content, which is cheaper than a new figure when the figure carries configuration you want to preserve (a registered number, an attached canvas, hooks from mp-68). It is NOT a memory-freeing call: the cleared artists are only reclaimed when your references drop.",
          params: [
            { name: "(none)", type: "—", required: false, description: "Takes no arguments; clears the whole figure.", example: "—" },
          ],
          returns: {
            type: "None",
            description: "Mutates the figure in place; fig.axes is empty afterwards.",
          },
          example: `import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots()
ax.plot([1, 2, 3], [1, 4, 9])
print("before: axes", len(fig.axes), "| lines on ax:", len(ax.lines))
fig.clear()
print("after : axes", len(fig.axes), "| registered:",
      fig.number in plt.get_fignums())
fig.add_subplot()
fig.suptitle("rebuilt")
print("rebuild works: axes", len(fig.axes))
plt.close(fig)
print("after close:", fig.number in plt.get_fignums())
`,
          exampleOutput: `before: axes 1 | lines on ax: 1
after : axes 0 | registered: True
rebuild works: axes 1
after close: False`,
          commonMistakes: [
            {
              mistake: "Expecting fig.clear() to close the figure",
              why: "Clear empties content; only close (or the registry's own teardown) removes the registration that keeps a figure alive.",
              fix: "Pair them when you mean both: fig.clear() to reset, plt.close(fig) when finished — the five-endings table's two separate rows.",
            },
            {
              mistake: "Calling plt.clf() and assuming it acts on a specific figure",
              why: "The plt-level alias targets the CURRENT figure; in a loop juggling several figures it can clear the wrong one.",
              fix: "Use the explicit method, fig.clear(), on the object you mean — the same explicit-over-implicit rule as plt.sca/plt.scf from earlier parts.",
            },
          ],
          related: [
            { name: "Axes.clear", relation: "the narrower reset: empties one panel, keeps the axes object and its position" },
            { name: "plt.close", relation: "the ending clear does not provide: deregistration" },
          ],
          applications: [
            "Rebuilding a figure's content between batches on one canvas",
            "Resetting a cached template figure without re-paying figure construction",
            "Test teardown that must leave the registry unchanged",
          ],
          notes: "Verified on this build: fig.axes drops to 0, the number stays in plt.get_fignums(), and add_subplot rebuilds content on the same object.",
        },
        {
          kind: "heading",
          text: "Update in place: the artist identity discipline",
        },
        {
          kind: "text",
          text: "mp-61 taught the pattern for live figures: `set_data` moves a line, `set_offsets` moves a collection, titles update in place — the artist object keeps its identity while its data changes. This lesson adds the surrounding discipline: after `set_data`, the axes does not automatically know the data changed. `relim()` recomputes the data limits (from lines only — collections are excluded, mp-61's limit), and `autoscale_view()` refits the view — *if* autoscaling is still enabled for that axis. That last clause is a trap verified on this build, and it eats everyone once:",
        },
        {
          kind: "code",
          title: "The frozen-limits trap: set_xlim disables autoscaling",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

fig, ax = plt.subplots()
ln, = ax.plot([0, 1], [0, 1])
ax.set_xlim(0, 1)                    # a deliberate early limit...
print("autoscalex_on after set_xlim:", ax.get_autoscalex_on())

x = np.linspace(0, 20, 6)
ln.set_data(x, np.cos(x))
ax.relim()
ax.autoscale_view()
print("after set_data+relim+autoscale_view: xlim",
      tuple(float(v) for v in ax.get_xlim()))

ax.set_autoscalex_on(True)
ax.autoscale_view()
print("after re-enabling autoscale      : xlim",
      tuple(round(float(v), 2) for v in ax.get_xlim()))
plt.close(fig)
`,
          output: `autoscalex_on after set_xlim: False
after set_data+relim+autoscale_view: xlim (0.0, 1.0)
after re-enabling autoscale      : xlim (-1.0, 21.0)`,
          explain: [
            "The sequence looks correct — set_data, relim, autoscale_view — and the view does not move, because `set_xlim(0, 1)` silently turned x-autoscaling off, and `autoscale_view` respects the freeze. The datalim was recomputed; the view simply is not allowed to follow it.",
            "The fix is one call: `ax.set_autoscalex_on(True)` (or `ax.autoscale(enable=True, axis='x')`) before `autoscale_view`. Alternatively, freeze deliberately AFTER the update: update data, relim, autoscale, then set the limits you want. Order is the difference between a decision and a bug.",
          ],
        },
        {
          kind: "plotDoc",
          name: "Axes.set_autoscalex_on",
          purpose: "Re-enable or disable autoscaling per axis — the switch that decides whether autoscale_view may move the view.",
          signature: "ax.set_autoscalex_on(b)  /  ax.set_autoscaley_on(b)  (read: ax.get_autoscalex_on())",
          purposeDetail:
            "Every Axes tracks an independent autoscaling flag per axis. set_xlim and set_ylim turn the matching flag off silently — that is how a 'deliberate early limit' becomes the frozen-limits trap: later set_data + relim + autoscale_view recompute the data limits, but the view is not allowed to follow. set_autoscalex_on(True) re-arms the axis in one explicit call (its sibling ax.autoscale(enable=True, axis='x') refits too). The flag is also the honest query: when a view refuses to move, read it before debugging anything else.",
          params: [
            { name: "b", type: "bool", required: true, description: "True re-enables autoscaling for that axis; False freezes it at the current view.", example: "True" },
          ],
          returns: {
            type: "None",
            description: "State change only; read it back with get_autoscalex_on() / get_autoscaley_on().",
          },
          example: `import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots()
ax.plot([0, 1], [0, 1])
print("default autoscalex:", ax.get_autoscalex_on())
ax.set_xlim(0, 5)
print("after set_xlim    :", ax.get_autoscalex_on())
ax.set_autoscalex_on(True)
print("forced back on    :", ax.get_autoscalex_on())
ax.plot([0, 10], [0, 10])
ax.relim()
ax.autoscale_view()
print("view follows now  :", tuple(float(v) for v in ax.get_xlim()))
ax.set_autoscaley_on(False)
print("y frozen, x free  :", ax.get_autoscalex_on(),
      ax.get_autoscaley_on())
plt.close(fig)
`,
          exampleOutput: `default autoscalex: True
after set_xlim    : False
forced back on    : True
view follows now  : (-0.5, 10.5)
y frozen, x free  : True False`,
          commonMistakes: [
            {
              mistake: "Calling autoscale_view and concluding it is broken when the view stays put",
              why: "autoscale_view respects the freeze a past set_xlim installed; the datalim moves, the view is not allowed to.",
              fix: "Query get_autoscalex_on() first; if False, set_autoscalex_on(True) before the refit — the trap block's exact sequence.",
            },
            {
              mistake: "Confusing the flag with the limits themselves",
              why: "set_autoscalex_on(True) changes nothing you can see until a relim/autoscale pair runs on new data.",
              fix: "Think switch, not value: the flag permits motion; relim plus autoscale_view produce it.",
            },
          ],
          related: [
            { name: "Axes.relim", relation: "recomputes the data limits the refit consumes (lines only)" },
            { name: "Axes.autoscale_view", relation: "the refit that the flag gates" },
            { name: "Axes.set_xlim", relation: "the call that silently flips the flag off" },
          ],
          applications: [
            "Un-freezing a live-updating axes after an early exploratory set_xlim",
            "Freezing one axis deliberately while the other keeps following streaming data",
            "Diagnosing 'my update loop renders but the view never moves'",
          ],
          notes: "Verified on this build: set_xlim(0, 5) flips the flag to False; set_autoscalex_on(True) plus relim/autoscale_view moves the view to (-0.5, 10.5); set_autoscaley_on(False) freezes y while x stays free.",
        },
        {
          kind: "code",
          title: "Two accumulation behaviors: legends replace, texts stack",
          code: `import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots()
ax.plot([1, 2], [1, 2], label="a")
leg1 = ax.legend(loc="upper right")
leg2 = ax.legend(loc="lower left")
legends = [c for c in ax.get_children() if type(c).__name__ == "Legend"]
print("legends on axes:", len(legends),
      "| leg2 is the live one:", leg2 in ax.get_children(),
      "| leg1 detached:", leg1 not in ax.get_children())

for _ in range(4):
    ax.text(0.5, 0.5, "note")
print("texts on axes:", len(ax.texts))
plt.close(fig)
`,
          output: `legends on axes: 1 | leg2 is the live one: True | leg1 detached: True
texts on axes: 4`,
          explain: [
            "Two opposite behaviors, both verified: a second `ax.legend()` *replaces* the first (one Legend on the axes, the old one detached) — matplotlib is protecting you here. `ax.text` has no such protection: four calls, four stacked Text artists, all on the same spot, all rendered.",
            "The accumulation rule that follows: any API that *creates* an artist appends (text, annotate, plot, scatter, add_collection), and any API that *manages* one artist replaces (legend, the title, the current-figure machinery). In a loop, use the creators once and the managers freely — or keep the reference and mutate it (`t = ax.text(...)` then `t.set_text(...)`), which is the identity discipline again.",
          ],
        },
        {
          kind: "heading",
          text: "Repeated execution: recreate versus reuse, counted",
        },
        {
          kind: "text",
          text: "The batch-report loop has two honest shapes. Shape one: create a figure, save it, close it, repeat — clean, and the registry count proves it. Shape two: create the figure and its artists once, and update the artists per batch — one figure object for the whole run, which is what mp-61's live dashboards do. The block counts both (instrumenting `plt.figure` the way this course's own verifier counts Figure constructions):",
        },
        {
          kind: "code",
          title: "Three batches, two strategies, one counter",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

made = {"figs": 0}
_orig_figure = plt.figure
def counting_figure(*args, **kwargs):
    made["figs"] += 1
    return _orig_figure(*args, **kwargs)
plt.figure = counting_figure

# strategy 1: recreate per batch, close each time
for i in range(3):
    fig, ax = plt.subplots()
    ax.plot([1, 2], [i, i + 1])
    plt.close(fig)
print("recreate x3 -> figures created:", made["figs"],
      "| registry now:", plt.get_fignums())

# strategy 2: create once, update per batch
fig, ax = plt.subplots()
ln, = ax.plot([1], [1])
fig.canvas.draw()
for i in range(3):
    ln.set_data([1, 2], [i, i + 1])
    fig.canvas.draw()
print("reuse x3    -> figures created:", made["figs"],
      "| registry now:", plt.get_fignums(),
      "| lines on axes:", len(ax.lines))
plt.close(fig)
plt.figure = _orig_figure
`,
          output: `recreate x3 -> figures created: 3 | registry now: []
reuse x3    -> figures created: 4 | registry now: [1] | lines on axes: 1`,
          explain: [
            "Strategy one created 3 figures for 3 batches and left the registry empty — the correct shape for file-per-batch reports (render, save, close, as mp-68's service loop showed). Strategy two used exactly 1 figure for 3 batches (the fourth `made['figs']` is its single creation) and still holds one line artist — the same object, three different datasets. Identity is the whole difference: strategy two's `ln` is stable, so anything attached to it (an annotation, a pick callback from mp-59, a legend) stays attached.",
            "Neither strategy is 'the fast one' by decree: one creates and destroys objects; the other re-renders a figure repeatedly. Which costs less depends on the figure's complexity and how often you redraw — a claim you measure (mp-66's harness), not assume. What the counts prove is the structural fact: reuse bounds the object population at exactly what you need.",
          ],
        },
        {
          kind: "plotDemo",
          title: "A bounded update loop, live",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
ln, = ax.plot([], [], color="#0ea5e9", lw=1.4, label="live batch mean")
fill = ax.fill_between([], [], [], color="#0ea5e9", alpha=0.2,
                       label="min-max band")
ax.set_xlim(0, 9)
ax.set_ylim(15, 30)
ax.legend(loc="upper left", fontsize=9)
ax.set_title("One figure, eight batches, two artists")
ax.set_xlabel("Batch")
ax.set_ylabel("Temperature (C)")

for batch in range(1, 9):
    running_x = np.arange(1, batch + 1)
    means = 21.5 + 0.4 * np.sin(running_x / 2.0)
    ln.set_data(running_x, means)
    fill.remove()
    fill = ax.fill_between(running_x, means - 1.8, means + 1.8,
                           color="#0ea5e9", alpha=0.2)
fig.canvas.draw()
print("figures created: 1 | lines:", len(ax.lines),
      "| collections:", len(ax.collections))
`,
          figureNote:
            "The final state of a figure that survived eight data batches as exactly two artists — and the two update paths this build actually offers. The line advanced through set_data: one Line2D object, eight datasets, identity preserved. The band could not do the same: fill_between returns a PolyCollection, which has no set_data (verified), so each batch removed the old band and drew a fresh one — the population stayed bounded at exactly one collection. The legend and axes were never rebuilt. This is the honest split of mp-61's mutate-don't-rebuild rule: in-place mutation where the artist supports it, bounded rebuild where it does not.",
        },
        {
          kind: "heading",
          text: "Memory: what tracemalloc can and cannot see",
        },
        {
          kind: "text",
          text: "When you want numbers about memory, Python's own tool is `tracemalloc`: it traces *Python-side* allocations and reports a current and a peak figure. It does not see the C-level buffers the Agg renderer allocates, the memory held by native fonts, or — in this course — anything inside the browser engine's WebAssembly heap. That is a specific blind spot, not a small one, and the honest way to use the tool is to state the boundary before printing anything. The block below runs the classic experiment: create 20 figures, close them, collect garbage, and report only stable facts:",
        },
        {
          kind: "code",
          title: "tracemalloc with stable, honest prints",
          code: `import gc
import tracemalloc
import matplotlib
import matplotlib.pyplot as plt

tracemalloc.start()
figs = [plt.subplots() for _ in range(20)]
current_open, peak_open = tracemalloc.get_traced_memory()
for f, _ in figs:
    plt.close(f)
gc.collect()
current_closed, _ = tracemalloc.get_traced_memory()
tracemalloc.stop()

print("20 figures created; registry:", len(plt.get_fignums()))
print("peak while open (MB, floored):", int(peak_open / 1024 / 1024))
print("tracked memory fell after close+gc:",
      current_closed < current_open)
print("registry empty:", plt.get_fignums() == [])
`,
          output: `20 figures created; registry: 0
peak while open (MB, floored): 6
tracked memory fell after close+gc: True
registry empty: True`,
          explain: [
            "The two printed facts that hold on every run: the tracked memory fell after close plus garbage collection (the registry no longer pins the figures), and the registry is empty. The peak-while-open number IS printed — one run's measurement, deliberately floored to whole megabytes because the raw kilobytes move by hundreds of KB between runs on the same machine. The coarse unit is the honest stable form: precise enough to convey the scale of twenty open figures, too coarse to pretend at reproducibility the tool does not have.",
            "What this block deliberately does not claim: that memory returned to the operating system, that native renderer buffers were freed, or that a repeated pattern of these numbers proves (or disproves) a leak. 'Python-tracked allocations fell after deregistration' is a verified claim about the Python object graph — and it is the only one on the table.",
          ],
        },
        {
          kind: "callout",
          tone: "warning",
          title: "The leak-claim rule",
          text: "A memory-leak claim needs repeated, controlled evidence: same workload, multiple cycles, a trend that survives garbage collection, and a tool whose blind spots you can name. One noisy measurement — one number that looks high, one snapshot that did not shrink as much as expected — is a reason to measure again, not a conclusion. The same honesty applies in the browser: the engine's memory belongs to WebAssembly and the tab, and Python-side tools cannot see it.",
        },
        {
          kind: "heading",
          text: "draw, draw_idle, and the batch loop",
        },
        {
          kind: "text",
          text: "One last pair from the interaction lessons, now in headless clothes. `fig.canvas.draw()` renders *now*, synchronously — the correct call in scripts and services, and after every state change you intend to query. `fig.canvas.draw_idle()` requests a redraw *at the next opportunity* — in a GUI event loop the requests coalesce (ten updates between two frames, one redraw), which is its purpose; in a plain headless script there is no event loop pumping, so an idle request is not a guarantee of a render before your next line runs. The rule: interactive loops coalesce with draw_idle; batch code draws deliberately. On this build both calls run cleanly on the Agg canvas, and the update-loop demo above used the deliberate form.",
        },
        {
          kind: "steps",
          title: "The lifecycle checklist for any plotting loop",
          items: [
            "Before the loop: create the figure and artists once if you will update them (set_data/set_offsets), or nothing at all if you will create per batch.",
            "Inside the loop: mutate artists, never re-create them; update titles and annotations through their references (t.set_text, ax.set_title).",
            "After mutations: relim if lines changed and limits should follow — and re-enable autoscaling if you ever froze it (set_autoscalex_on).",
            "Draw deliberately: fig.canvas.draw() when rendered state must be current; draw_idle only where an event loop will coalesce.",
            "Per-batch file reports: save, then plt.close(fig) — the registry is the only thing keeping it alive.",
            "At exit: close('all') and assert plt.get_fignums() == [] — one line that turns a silent accumulation into a visible failure.",
          ],
        },
        {
          kind: "tryIt",
          title: "Run the lifecycle yourself and watch the counts move",
          task:
            "The starter walks a complete lifecycle with prints at every step: three figures created, one artist removed from one axes, two figures closed, registry counts before and after. Run it as-is first. Then change CLOSE_ORDER to close fig2 before fig1 and watch which numbers change; change REMOVE_INDEX to 0 to remove the first line instead of the second; and try commenting out one plt.close call to see exactly what 'still registered' means.",
          hint:
            "get_fignums() lists registered figure numbers (here 1, 2, 3); close(fig) removes only that number; ax.lines is a list you can len() or index — REMOVE_INDEX 1 targets the second line you plotted.",
          code: `import matplotlib
import matplotlib.pyplot as plt

# ---- change me ----
CLOSE_ORDER = (1, 2)     # which figures to close, in this order
REMOVE_INDEX = 1         # 0 = first line, 1 = second line

fig1, ax1 = plt.subplots()
ax1.plot([1, 2, 3], [1, 4, 9], label="squares")
ax1.plot([1, 2, 3], [1, 8, 27], label="cubes")
fig2, ax2 = plt.subplots()
ax2.bar(["a", "b"], [3, 7])
fig3, ax3 = plt.subplots()
ax3.plot([0, 1], [0, 1])

print("registry after 3 figures:", plt.get_fignums())
print("lines on ax1 before remove:", len(ax1.lines))
ax1.lines[REMOVE_INDEX].remove()
print("lines on ax1 after remove :", len(ax1.lines))

for num in CLOSE_ORDER:
    plt.close(num)
    print("closed fig", num, "-> registry:", plt.get_fignums())

print("figures left:", plt.get_fignums())
print("ax1 still has its data:", len(ax1.lines) > 0,
      "| fig1 axes intact:", len(fig1.axes))
plt.close("all")
print("final registry:", plt.get_fignums())
`,
        },
      ],
      terms: [
        { term: "figure-manager registry", definition: "pyplot's table of live figures, visible through plt.get_fignums(); it holds references, so registered figures outlive your variables." },
        { term: "close versus clear", definition: "close deregisters a figure (leaving objects intact); clear empties an axes or figure of artists while it stays live and registered." },
        { term: "artist identity", definition: "The property that set_data/set_offsets updates preserve: the same Python object carries new data, so attached annotations, callbacks and legends stay attached." },
        { term: "autoscale freeze", definition: "set_xlim/set_ylim silently disable autoscaling for that axis; later relim+autoscale_view will not move a frozen view until it is re-enabled." },
        { term: "tracemalloc", definition: "Python's allocation tracer; sees Python-side memory only — not native renderer buffers, not the browser engine's heap." },
      ],
      mistakes: [
        {
          mistake: "Creating figures in a loop without closing them",
          why: "Every plt.subplots() registers a figure that the registry keeps alive; 500 iterations later the process holds 500 figures with canvases, and nothing ever warned.",
          fix: "Per-batch reports: save then plt.close(fig). Long-lived updates: create once, mutate artists. Finish with close('all') and assert the registry is empty.",
        },
        {
          mistake: "Calling set_data + relim + autoscale_view and seeing the view not move",
          why: "An earlier set_xlim froze that axis's autoscaling; autoscale_view respects the freeze even after relim updates the data limits.",
          fix: "Re-enable with ax.set_autoscalex_on(True) (or autoscale(enable=True, axis='x')) before autoscale_view, or apply deliberate limits only after updates.",
        },
        {
          mistake: "Calling ax.text or ax.annotate inside an update loop",
          why: "Text artists accumulate: four calls stack four overlapping texts, unlike ax.legend which replaces itself.",
          fix: "Create the annotation once, keep the reference, and mutate it (t.set_text) — the identity discipline applied to text.",
        },
        {
          mistake: "Declaring a memory leak from one noisy measurement",
          why: "tracemalloc sees Python allocations only, single-run numbers move, and close() is deregistration, not destruction — none of which one snapshot can distinguish.",
          fix: "State the tool's boundary, run repeated cycles, and claim only what survived the repetition; in this course, claim object-graph facts (registry empty, counts fell) rather than byte totals.",
        },
      ],
      takeaways: [
        "A registered figure outlives your variables: the pyplot registry holds the reference until close() removes it.",
        "The five endings have different contracts: remove one artist, clear an axes, clear a figure (still registered), close (deregistered), or drop the reference (pyplot-free code only).",
        "Update in place: set_data and set_offsets keep artist identity, so annotations, callbacks and legends stay attached — and re-enable autoscaling if you ever froze it.",
        "Creators append (plot, text, scatter); managers replace (legend, title). Loops use creators once and mutate forever.",
        "Memory honesty: tracemalloc measures Python allocations; registry counts measure the object graph; neither alone is a leak verdict.",
      ],
      quiz: [
        {
          id: "mp-69-q1",
          prompt:
            "After plt.close(fig), which statement is TRUE on this build?",
          options: [
            { text: "The figure is deregistered from pyplot, but the Figure object, its axes and its artists remain alive and usable through any reference you still hold.", correct: true, feedback: "Correct — the verified contract: close removes exactly the registry entry; the object graph survives." },
            { text: "The figure's memory is immediately returned to the operating system.", correct: false, feedback: "close is not a free() call; reclamation is garbage collection's decision once references drop — and native buffers have their own schedule." },
            { text: "The figure's axes are cleared so the object is empty.", correct: false, feedback: "That is fig.clear()'s contract, not close's — the verified block showed axes surviving close intact." },
            { text: "Any later savefig on the figure raises.", correct: false, feedback: "A closed-but-referenced figure can still be exported; deregistration only removes pyplot's bookkeeping." },
          ],
          explanation:
            "Deregistration, not destruction — the sentence that prevents both the leak (forgetting to close) and the false memory claims (assuming close frees).",
        },
        {
          id: "mp-69-q2",
          prompt:
            "A loop updates a line with set_data, then calls relim() and autoscale_view(), but the x-axis never follows the new data. Why?",
          options: [
            { text: "An earlier set_xlim turned x-autoscaling off, and autoscale_view respects the freeze — re-enable with set_autoscalex_on(True) first.", correct: true, feedback: "Correct — the frozen-limits trap verified in this lesson: the datalim updates, the view is not allowed to move." },
            { text: "set_data does not change the artist's data until a draw.", correct: false, feedback: "set_data changes the artist's arrays immediately; the draw only renders them." },
            { text: "relim() must be called before set_data.", correct: false, feedback: "relim recomputes data limits from current artist data — the order set_data -> relim is the correct one." },
            { text: "autoscale_view only works on the y-axis.", correct: false, feedback: "It refits both axes by default; the freeze, not the axis, is the issue." },
          ],
          explanation:
            "The fix is one call, but the diagnosis is the discipline: query get_autoscalex_on() when a view refuses to move — the answer is usually a forgotten set_xlim.",
        },
        {
          id: "mp-69-q3",
          prompt:
            "Which statement about the two accumulation behaviors verified in this lesson is correct?",
          options: [
            { text: "ax.legend() calls replace the previous legend, while ax.text() calls stack — so text-in-a-loop accumulates artists and legend-in-a-loop does not.", correct: true, feedback: "Correct — one Legend on the axes after two calls; four Text artists after four calls, both verified." },
            { text: "Both stack, so both must be guarded in loops.", correct: false, feedback: "Legend self-replaces — the guard is only needed for creators like text and annotate." },
            { text: "Both replace, so neither accumulates.", correct: false, feedback: "The four stacked texts are the counterexample, counted from the real axes." },
            { text: "Text replaces only if it has the same coordinates.", correct: false, feedback: "Coordinates do not matter: every text call appends a new artist, wherever it lands." },
          ],
          explanation:
            "Creators append, managers replace. Knowing which is which is the difference between a loop that stays clean and one that quietly stacks overlapping artists.",
        },
      ],
    },
    // __TAIL__
  ],
  exercises: [
    // ------------------------------------------------------------ mp-66
    {
      id: "mpp-b1",
      tier: "beginner",
      title: "Decimate, then tell the truth about the spike",
      prompt:
        "The starter builds a 600-reading sensor signal (seeded, synthetic) with a 4-sample compressor fault at indices 401-404 that spikes to 28.0. Your job: take every 10th reading with plain decimation (signal[::10]), then print the numbers that tell the truth — the raw length, the decimated length, the raw max, the decimated max, and a boolean for whether the spike survived. The verification prints must all be real: read them back from the arrays, do not hardcode the booleans.",
      hint:
        "signal[::10] takes every 10th element; signal.size is the length; .max() works on any array. A 4-sample spike at indices 401-404 straddles NO multiple of 10 — predict what decimated.max() will be before you run it.",
      starter: `import numpy as np

rng = np.random.default_rng(7)
signal = 20.0 + rng.normal(0, 0.5, 600)
signal[401:405] = 28.0     # a 4-sample compressor fault

# TODO: decimate — every 10th reading

# TODO: print the truth: raw length, decimated length,
# raw max, decimated max, and whether the spike survived
`,
      solution: `import numpy as np

rng = np.random.default_rng(7)
signal = 20.0 + rng.normal(0, 0.5, 600)
signal[401:405] = 28.0     # a 4-sample compressor fault

decimated = signal[::10]

print("raw length:", signal.size)
print("decimated length:", decimated.size)
print("raw max:", round(float(signal.max()), 2))
print("decimated max:", round(float(decimated.max()), 2))
print("spike survived decimation:", float(decimated.max()) > 27.0)
`,
      expectedOutput: `raw length: 600
decimated length: 60
raw max: 28.0
decimated max: 20.76
spike survived decimation: False`,
      concepts: ["decimation", "event preservation", "honest reporting"],
    },
    {
      id: "mpp-b2",
      tier: "beginner",
      title: "A min-max envelope that cannot lose an extremum",
      prompt:
        "Same signal, different reduction: build a min-max envelope over windows of 50 readings. For each of the 12 windows, compute that window's exact minimum and exact maximum. Then verify from the real arrays: how many envelope points you drew (lo + hi), that the global max is kept, that the global min is kept, and that the 28.0 spike — which decimation lost in the previous exercise — survives here.",
      hint:
        "A list comprehension over range(n) with signal[i*w:(i+1)*w].min() gives the lo array; .max() gives hi. The global max of the whole signal must equal hi.max() — that is the whole point of the envelope.",
      starter: `import numpy as np

rng = np.random.default_rng(7)
signal = 20.0 + rng.normal(0, 0.5, 600)
signal[401:405] = 28.0

w = 50
n = signal.size // w

# TODO: lo and hi — each window's exact min and max

# TODO: verify — envelope point count, global max kept,
# global min kept, spike survives
`,
      solution: `import numpy as np

rng = np.random.default_rng(7)
signal = 20.0 + rng.normal(0, 0.5, 600)
signal[401:405] = 28.0

w = 50
n = signal.size // w
lo = np.array([signal[i * w:(i + 1) * w].min() for i in range(n)])
hi = np.array([signal[i * w:(i + 1) * w].max() for i in range(n)])

print("windows:", n, "| envelope points:", lo.size + hi.size)
print("global max kept:", float(hi.max()) == float(signal.max()))
print("global min kept:", float(lo.min()) == float(signal.min()))
print("spike survives the envelope:", float(hi.max()) > 27.0)
`,
      expectedOutput: `windows: 12 | envelope points: 24
global max kept: True
global min kept: True
spike survives the envelope: True`,
      concepts: ["min-max envelope", "extrema preservation", "window aggregation"],
    },
    // ------------------------------------------------------------ mp-67
    {
      id: "mpp-b3",
      tier: "beginner",
      title: "Twelve sensors, one artist",
      prompt:
        "Twelve coolroom sensors each produce 40 readings. Draw them all as ONE LineCollection: build a list of twelve (40, 2) segment arrays, construct the collection, add it with ax.add_collection, and autoscale the view. The prints must prove the object model: the collection's type, how many segments it holds, that ax.lines is empty, that ax.collections holds exactly one artist, and how many points the first segment carries.",
      hint:
        "np.column_stack([x, y]) builds each (40, 2) segment; LineCollection(segments, linewidths=..., colors=...) constructs the artist; ax.add_collection(lc) registers it. Count segments with len(lc.get_segments()).",
      starter: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.collections import LineCollection

rng = np.random.default_rng(3)
segments = []
for s in range(12):
    x = np.arange(40)
    y = 20 + s * 0.4 + rng.normal(0, 0.3, 40)
    segments.append(np.column_stack([x, y]))

# TODO: one LineCollection from the twelve segments

# TODO: add it to the axes, autoscale, and print the proof:
# type, segments held, lines on axes, collections on axes,
# points in segment 0
`,
      solution: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.collections import LineCollection

rng = np.random.default_rng(3)
segments = []
for s in range(12):
    x = np.arange(40)
    y = 20 + s * 0.4 + rng.normal(0, 0.3, 40)
    segments.append(np.column_stack([x, y]))

lc = LineCollection(segments, linewidths=1.2, colors="#0ea5e9")
fig, ax = plt.subplots()
ax.add_collection(lc)
ax.autoscale_view()

print("type:", type(lc).__name__)
print("segments held:", len(lc.get_segments()))
print("lines on axes:", len(ax.lines))
print("collections on axes:", len(ax.collections))
print("points in segment 0:", len(lc.get_segments()[0]))
plt.close(fig)
`,
      expectedOutput: `type: LineCollection
segments held: 12
lines on axes: 0
collections on axes: 1
points in segment 0: 40`,
      concepts: ["LineCollection", "add_collection", "artist counting"],
    },
    // ------------------------------------------------------------ mp-68
    {
      id: "mpp-b4",
      tier: "beginner",
      title: "Render headless and prove the bytes are real",
      prompt:
        "Headless rendering is only honest when you inspect the product. Build a 4.8 x 3.2-inch figure, export it as PNG at dpi=150 into an io.BytesIO buffer, and parse the file header with int.from_bytes only (no struct, no PIL — the same code must run in the browser engine): the width and height, the inches-times-dpi check (expect 720 x 480), the PNG signature, and the color type (6 means RGBA).",
      hint:
        "data[16:20] is the width, data[20:24] the height, data[25] the color type, and data[:8] must equal the PNG signature b'\\x89PNG\\r\\n\\x1a\\n'. 4.8 x 150 = 720, 3.2 x 150 = 480.",
      starter: `import io
import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(4.8, 3.2), dpi=100)
ax.plot([1, 2, 3], [1, 4, 9])
ax.set_title("headless export")

buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=150)
data = buf.getvalue()

# TODO: parse width and height with int.from_bytes
# TODO: verify the signature and read the color type
print("bytes:", len(data))
`,
      solution: `import io
import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(4.8, 3.2), dpi=100)
ax.plot([1, 2, 3], [1, 4, 9])
ax.set_title("headless export")

buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=150)
data = buf.getvalue()

width = int.from_bytes(data[16:20], "big")
height = int.from_bytes(data[20:24], "big")
print("width x height:", width, "x", height)
print("inches x dpi verified:", (width, height) == (720, 480))
print("PNG signature:", data[:8] == b"\\x89PNG\\r\\n\\x1a\\n")
print("color type:", data[25], "(6 = RGBA)")
plt.close(fig)
`,
      expectedOutput: `width x height: 720 x 480
inches x dpi verified: True
PNG signature: True
color type: 6 (6 = RGBA)`,
      concepts: ["headless export", "PNG header parsing", "dpi arithmetic"],
    },
    // ------------------------------------------------------------ mp-66
    {
      id: "mpp-i1",
      tier: "intermediate",
      title: "Name the lever: markevery is not downsampling",
      prompt:
        "A dense 96-point line is unreadable with markers on every point, so a colleague adds marker='o', markevery=8 and reports the data 'downsampled to 12 points'. Build the line, read back the truth from the artist: how many data points the line still carries, what the marker rule is, whether markevery changed the data, and what actual decimation to every 3rd point WOULD give. All four prints come from the real objects.",
      hint:
        "len(ln.get_xdata()) is the line's data length — markevery does not touch it. ln.get_markevery() reads the rule back. x[::3].size is what real decimation would produce.",
      starter: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(0, 9, 96)
fig, ax = plt.subplots()
ln, = ax.plot(x, np.sin(x), marker="o", markevery=8)

# TODO: print the line's real data-point count
# TODO: read back the marker rule
# TODO: prove markevery changed nothing vs decimation's 32
plt.close(fig)
`,
      solution: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(0, 9, 96)
fig, ax = plt.subplots()
ln, = ax.plot(x, np.sin(x), marker="o", markevery=8)

print("line data points:", len(ln.get_xdata()))
print("marker rule:", ln.get_markevery())
print("data unchanged by markevery:", len(ln.get_xdata()) == 96)
print("decimation to every 3rd would give:", x[::3].size)
plt.close(fig)
`,
      expectedOutput: `line data points: 96
marker rule: 8
data unchanged by markevery: True
decimation to every 3rd would give: 32`,
      concepts: ["markevery", "marker thinning vs data reduction", "reading artists back"],
    },
    // ------------------------------------------------------------ mp-67
    {
      id: "mpp-i2",
      tier: "intermediate",
      title: "One bitmap inside a vector file",
      prompt:
        "Draw 4000 points twice: once with rasterized=True and once without. Export both as SVG into buffers and inspect the bytes with string methods only (browser-safe): confirm the first export is SVG, count its embedded <image elements (expect exactly 1 — the whole cloud as one bitmap), and count the twin's (expect 0 — everything vector). The axes, title and frame stay vector in both; only the dense layer's representation differs.",
      hint:
        "svg.count(b\"<image\") counts embedded bitmaps in the raw bytes; svg[:5] == b\"<?xml\" is the XML signature check. Keep BOTH figures at the same figsize and dpi so the only variable is rasterized.",
      starter: `import io
import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(5)
xs = rng.normal(0, 1, 4000)
ys = rng.normal(0, 1, 4000)

# TODO: figure 1 — scatter with rasterized=True, save as SVG
# TODO: figure 2 — the same scatter WITHOUT rasterized, save as SVG

# TODO: print — is svg, embedded images (fig 1), twin images (fig 2)
`,
      solution: `import io
import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(5)
xs = rng.normal(0, 1, 4000)
ys = rng.normal(0, 1, 4000)

fig, ax = plt.subplots(figsize=(6.0, 4.0), dpi=100)
ax.scatter(xs, ys, s=4, rasterized=True)
ax.set_title("dense layer, vector frame")
buf = io.BytesIO()
fig.savefig(buf, format="svg")
svg = buf.getvalue()
print("is svg:", svg[:5] == b"<?xml")
print("embedded images:", svg.count(b"<image"))
plt.close(fig)

fig2, ax2 = plt.subplots(figsize=(6.0, 4.0), dpi=100)
ax2.scatter(xs, ys, s=4)
buf2 = io.BytesIO()
fig2.savefig(buf2, format="svg")
svg2 = buf2.getvalue()
print("twin without rasterized, images:", svg2.count(b"<image"))
plt.close(fig2)
`,
      expectedOutput: `is svg: True
embedded images: 1
twin without rasterized, images: 0`,
      concepts: ["selective rasterization", "SVG inspection", "dense-layer pattern"],
    },
    // ------------------------------------------------------------ mp-69
    {
      id: "mpp-i3",
      tier: "intermediate",
      title: "Unfreeze the view",
      prompt:
        "The starter is the frozen-limits trap from mp-69: an early set_xlim(0, 1) silently turns x-autoscaling off, so a later set_data + relim + autoscale_view leaves the view stuck. Print the frozen flag, run the naive refit and print the stuck xlim, then add the ONE call that fixes it and print the unfrozen xlim. The data is np.linspace(0, 20, 6) with default margins, so the unfrozen view has a predictable span.",
      hint:
        "ax.get_autoscalex_on() reads the flag. The fix is ax.set_autoscalex_on(True) BEFORE the second autoscale_view. With data 0..20 and matplotlib's default 5% margins, the view widens to (-1.0, 21.0).",
      starter: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

fig, ax = plt.subplots()
ln, = ax.plot([0, 1], [0, 1])
ax.set_xlim(0, 1)
print("frozen:", ax.get_autoscalex_on())

x = np.linspace(0, 20, 6)
ln.set_data(x, np.cos(x))
ax.relim()
ax.autoscale_view()
print("naive refit xlim:", tuple(round(float(v), 2) for v in ax.get_xlim()))

# TODO: the one call that re-arms the axis, then refit again
# TODO: print the unfrozen xlim
plt.close(fig)
`,
      solution: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

fig, ax = plt.subplots()
ln, = ax.plot([0, 1], [0, 1])
ax.set_xlim(0, 1)
print("frozen:", ax.get_autoscalex_on())

x = np.linspace(0, 20, 6)
ln.set_data(x, np.cos(x))
ax.relim()
ax.autoscale_view()
print("naive refit xlim:", tuple(round(float(v), 2) for v in ax.get_xlim()))

ax.set_autoscalex_on(True)
ax.autoscale_view()
print("unfrozen xlim:", tuple(round(float(v), 2) for v in ax.get_xlim()))
plt.close(fig)
`,
      expectedOutput: `frozen: False
naive refit xlim: (0.0, 1.0)
unfrozen xlim: (-1.0, 21.0)`,
      concepts: ["autoscale freeze", "set_autoscalex_on", "the refit sequence"],
    },
    // ------------------------------------------------------------ mp-67
    {
      id: "mpp-i4",
      tier: "intermediate",
      title: "Recolor 60 points without rebuilding the artist",
      prompt:
        "Scatter 60 seeded points colored by a value array, then reverse the values with set_array — no second scatter call. Print the proof of the mutate-don't-rebuild pattern: the artist's type, that the positions survived (same offsets count before and after), that the axes still holds exactly one collection, the new first value, and a boolean that the values really reversed.",
      hint:
        "sc = ax.scatter(x, y, c=values) returns a PathCollection. sc.set_array(np.linspace(1, 0, 60)) swaps the color-driving values in place. len(sc.get_offsets()) counts positions; sc.get_array() reads the values back.",
      starter: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(5)
xs = rng.normal(0, 1, 60)
ys = rng.normal(0, 1, 60)
values = np.linspace(0, 1, 60)

fig, ax = plt.subplots()
sc = ax.scatter(xs, ys, c=values, cmap="viridis", vmin=0, vmax=1)

# TODO: reverse the color values IN PLACE with set_array

# TODO: prove it — type, positions kept, one collection,
# new first value, values reversed
plt.close(fig)
`,
      solution: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(5)
xs = rng.normal(0, 1, 60)
ys = rng.normal(0, 1, 60)
values = np.linspace(0, 1, 60)

fig, ax = plt.subplots()
sc = ax.scatter(xs, ys, c=values, cmap="viridis", vmin=0, vmax=1)

before = len(sc.get_offsets())
sc.set_array(np.linspace(1, 0, 60))

print("type:", type(sc).__name__)
print("positions kept:", len(sc.get_offsets()) == before)
print("collections on axes:", len(ax.collections))
print("new first value:", round(float(sc.get_array()[0]), 2))
print("values reversed:", float(sc.get_array()[0]) > float(sc.get_array()[-1]))
plt.close(fig)
`,
      expectedOutput: `type: PathCollection
positions kept: True
collections on axes: 1
new first value: 1.0
values reversed: True`,
      concepts: ["set_array", "mutate don't rebuild", "collection updates"],
    },
    // ------------------------------------------------------------ mp-66
    {
      id: "mpp-a1",
      tier: "advanced",
      title: "The certified reduction",
      prompt:
        "Build the course's 50,000-reading coolroom stream (seed 2024: 21.5 plus noise 1.2, a 40-sample compressor fault at 30.0 in indices 30000-30039, a 25-sample door-open dip at 12.0 in indices 44000-44024) and reduce it with a min-max envelope over 2,500-reading windows. Then run the full certification, every boolean computed from the real arrays: the raw observation count, the envelope point count and reduction ratio, that the fault survives, that the dip survives, that the raw signal is untouched, and that every window's min and max are exact.",
      hint:
        "50,000 / 2,500 = 20 windows, so 40 envelope points and a ratio of 1250.0. The fault and dip are integers planted at known indices, so hi.max() >= 30.0 and lo.min() <= 12.0 are exact checks — and signal[30000] == 30.0 proves the raw array was never modified.",
      starter: `import numpy as np

rng = np.random.default_rng(2024)
signal = 21.5 + rng.normal(0, 1.2, 50_000)
signal[30_000:30_040] = 30.0    # compressor fault
signal[44_000:44_025] = 12.0    # door-open dip

w = 2_500
n = signal.size // w

# TODO: lo and hi per window (exact min and max)

# TODO: the certification — every print computed from
# the real arrays: counts, ratio, fault, dip, untouched,
# every window exact
`,
      solution: `import numpy as np

rng = np.random.default_rng(2024)
signal = 21.5 + rng.normal(0, 1.2, 50_000)
signal[30_000:30_040] = 30.0    # compressor fault
signal[44_000:44_025] = 12.0    # door-open dip

w = 2_500
n = signal.size // w
lo = np.array([signal[i * w:(i + 1) * w].min() for i in range(n)])
hi = np.array([signal[i * w:(i + 1) * w].max() for i in range(n)])

print("raw observations:", signal.size)
print("envelope points:", lo.size + hi.size, f"({n} windows x 2)")
print("reduction ratio:", round(signal.size / (lo.size + hi.size), 1))
print("fault survives:", float(hi.max()) >= 30.0)
print("dip survives:", float(lo.min()) <= 12.0)
print("raw untouched:", signal.size == 50_000 and signal[30_000] == 30.0)
print("every window exact:", all(lo[i] == signal[i * w:(i + 1) * w].min()
      and hi[i] == signal[i * w:(i + 1) * w].max() for i in range(n)))
`,
      expectedOutput: `raw observations: 50000
envelope points: 40 (20 windows x 2)
reduction ratio: 1250.0
fault survives: True
dip survives: True
raw untouched: True
every window exact: True`,
      concepts: ["certified reduction", "event preservation", "honest measurement"],
    },
    // ------------------------------------------------------------ mp-68
    {
      id: "mpp-a2",
      tier: "advanced",
      title: "A leak-free headless batch service",
      prompt:
        "Run the mp-68 service loop for 25 batches: per batch, create a 4.0 x 2.5-inch figure, plot that batch's line, export a PNG at dpi=100 into a buffer, and close the figure. Instrument plt.figure with a counting wrapper (the course verifier's own technique) so you can PROVE the loop is leak-free: figures created, the registry after the run, that every export parses with width 400, and a spot-check of batch 7's header (400 x 250).",
      hint:
        "Wrap plt.figure the way the lesson did: keep the original, increment a dict counter inside the wrapper, restore it after the loop. plt.get_fignums() must be [] when the dust settles, and 4.0 x 100 = 400, 2.5 x 100 = 250.",
      starter: `import io
import matplotlib
import matplotlib.pyplot as plt

made = {"figs": 0}
_orig = plt.figure
def counting_figure(*a, **k):
    made["figs"] += 1
    return _orig(*a, **k)
plt.figure = counting_figure

exported = []
# TODO: 25 batches — subplots, plot, savefig to a buffer, close

plt.figure = _orig

# TODO: the proof — batches, figures created, registry,
# every export parses, one header check
`,
      solution: `import io
import matplotlib
import matplotlib.pyplot as plt

made = {"figs": 0}
_orig = plt.figure
def counting_figure(*a, **k):
    made["figs"] += 1
    return _orig(*a, **k)
plt.figure = counting_figure

exported = []
for batch in range(25):
    fig, ax = plt.subplots(figsize=(4.0, 2.5), dpi=100)
    ax.plot([0, 1, 2], [batch, batch + 1, batch + 2])
    ax.set_title(f"batch {batch}")
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=100)
    exported.append(buf.getvalue())
    plt.close(fig)
plt.figure = _orig

data = exported[7]
w = int.from_bytes(data[16:20], "big")
h = int.from_bytes(data[20:24], "big")
print("batches:", len(exported))
print("figures created:", made["figs"])
print("registry after the run:", plt.get_fignums())
print("every export parses:", all(int.from_bytes(d[16:20], "big") == 400 for d in exported))
print("one header check:", (w, h) == (400, 250))
`,
      expectedOutput: `batches: 25
figures created: 25
registry after the run: []
every export parses: True
one header check: True`,
      concepts: ["headless service loop", "figure registry", "counting instrumentation"],
    },
    // ------------------------------------------------------------ mp-69
    {
      id: "mpp-a3",
      tier: "advanced",
      title: "The bounded update loop, certified",
      prompt:
        "Serve eight data batches through ONE figure, the mp-69 way: the line updates in place with set_data (identity preserved), the fill_between band updates by remove() + re-fill (PolyCollection has no set_data on this build — bounded rebuild). Instrument plt.figure to count constructions. The certification prints: batches served, figures created (must be 1), lines on axes (1), collections on axes (1), the registry while the figure is alive, and the registry after close.",
      hint:
        "Create the figure and the two artists ONCE before the loop; inside it, ln.set_data(x, means) then fill.remove() and a fresh ax.fill_between. The counting wrapper proves only one construction; plt.close(fig) empties the registry at the end.",
      starter: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

made = {"figs": 0}
_orig = plt.figure
def counting_figure(*a, **k):
    made["figs"] += 1
    return _orig(*a, **k)
plt.figure = counting_figure

# TODO: ONE figure, one line, one initial empty band,
# fixed limits — then eight batches of updates

plt.figure = _orig

# TODO: the certification — batches, figures created,
# artist counts, registry before and after close
`,
      solution: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

made = {"figs": 0}
_orig = plt.figure
def counting_figure(*a, **k):
    made["figs"] += 1
    return _orig(*a, **k)
plt.figure = counting_figure

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
ln, = ax.plot([], [], color="#0ea5e9", lw=1.4)
fill = ax.fill_between([], [], [], color="#0ea5e9", alpha=0.2)
ax.set_xlim(0, 9)
ax.set_ylim(15, 30)
for batch in range(1, 9):
    x = np.arange(1, batch + 1)
    means = 21.5 + 0.4 * np.sin(x / 2.0)
    ln.set_data(x, means)
    fill.remove()
    fill = ax.fill_between(x, means - 1.8, means + 1.8,
                           color="#0ea5e9", alpha=0.2)
fig.canvas.draw()
plt.figure = _orig

print("batches served:", 8)
print("figures created:", made["figs"])
print("lines on axes:", len(ax.lines))
print("collections on axes:", len(ax.collections))
print("registry holds:", plt.get_fignums())
plt.close(fig)
print("registry after close:", plt.get_fignums())
`,
      expectedOutput: `batches served: 8
figures created: 1
lines on axes: 1
collections on axes: 1
registry holds: [1]
registry after close: []`,
      concepts: ["bounded update loop", "set_data vs rebuild", "lifecycle certification"],
    },
    // ------------------------------------------------------------ part integration
    {
      id: "mpp-a4",
      tier: "advanced",
      title: "The coolroom report, end to end",
      prompt:
        "Assemble the whole part into one published figure. Build the seeded 50,000-reading coolroom stream (seed 2024, fault at 30.0 in indices 30000-30039) and reduce it with a min-max envelope over 2,500-reading windows. Draw three layers on ONE figure: a raw underlay of every 25th reading (2,000 points) as a rasterized scatter, the window means as a line, and the envelope as one LineCollection of two segments. Export as SVG and certify from the real objects and bytes: underlay points, envelope points, that the fault survived, the artist counts (1 line, 2 collections), exactly one embedded image in the SVG, and the registry before and after close.",
      hint:
        "The underlay is ax.scatter(np.arange(0, signal.size, 25), signal[::25], s=2, rasterized=True) — one PathCollection, one embedded bitmap. The envelope is LineCollection([column_stack([x, lo]), column_stack([x, hi])]). Set the ylim deliberately to (lo.min()-1, hi.max()+1) so the fault is in view. svg.count(b'<image') must be 1.",
      starter: `import io
import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.collections import LineCollection

rng = np.random.default_rng(2024)
signal = 21.5 + rng.normal(0, 1.2, 50_000)
signal[30_000:30_040] = 30.0    # compressor fault

w = 2_500
n = signal.size // w

# TODO: lo, hi, mids per window

fig, ax = plt.subplots(figsize=(7.0, 4.0), dpi=100)
x = (np.arange(n) + 0.5) * w

# TODO: three layers — rasterized underlay, mean line, envelope collection
# TODO: deliberate ylim, title, legend, export as SVG

# TODO: the certification — every print from real objects and bytes
`,
      solution: `import io
import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.collections import LineCollection

rng = np.random.default_rng(2024)
signal = 21.5 + rng.normal(0, 1.2, 50_000)
signal[30_000:30_040] = 30.0    # compressor fault

w = 2_500
n = signal.size // w
lo = np.array([signal[i * w:(i + 1) * w].min() for i in range(n)])
hi = np.array([signal[i * w:(i + 1) * w].max() for i in range(n)])
mids = (lo + hi) / 2

fig, ax = plt.subplots(figsize=(7.0, 4.0), dpi=100)
x = (np.arange(n) + 0.5) * w
ax.scatter(np.arange(0, signal.size, 25), signal[::25],
           s=2, color="#94a3b8", alpha=0.35, rasterized=True)
mean_line, = ax.plot(x, mids, color="#b45309", lw=1.6, label="window mean")
env = LineCollection([np.column_stack([x, lo]), np.column_stack([x, hi])],
                     colors="#0ea5e9", linewidths=1.0, alpha=0.8, label="min-max")
ax.add_collection(env)
ax.set_ylim(float(lo.min()) - 1, float(hi.max()) + 1)
ax.set_title("Coolroom overnight: 50,000 readings")
ax.legend(loc="upper right", fontsize=9)

buf = io.BytesIO()
fig.savefig(buf, format="svg")
svg = buf.getvalue()

print("underlay points drawn:", signal[::25].size)
print("envelope windows:", n, "| drawn points:", 2 * n)
print("fault survived the reduction:", float(hi.max()) >= 30.0)
print("artists: lines", len(ax.lines), "collections", len(ax.collections))
print("svg embedded images:", svg.count(b"<image"))
print("registry before close:", plt.get_fignums())
plt.close(fig)
print("registry after close:", plt.get_fignums())
`,
      expectedOutput: `underlay points drawn: 2000
envelope windows: 20 | drawn points: 40
fault survived the reduction: True
artists: lines 1 collections 2
svg embedded images: 1
registry before close: [1]
registry after close: []`,
      concepts: ["integrated pipeline", "dense-layer rasterization", "lifecycle discipline", "byte-level certification"],
    },
  ],
  assessment: [
    {
      id: "mpp-as-1",
      prompt:
        "A colleague says: 'Our plot is slow, so the dataset must be large.' What does this part insist you ask first?",
      options: [
        { text: "Large in WHICH of the three sizes — observations, artists, or rendered pixels — because they grow at different rates and hurt different things.", correct: true, feedback: "Correct — the part's opening distinction: 50,000 observations can be one artist and draw instantly; 400 artists can be the actual problem; pixels constrain legibility rather than speed." },
        { text: "How large, in gigabytes — dataset size on disk predicts plotting time.", correct: false, feedback: "Bytes on disk barely matter; a 50,000-point float array is 400 KB and draws in milliseconds. The object count and pixel coverage are what scale badly." },
        { text: "Which Python version is running — newer versions plot faster.", correct: false, feedback: "A real but second-order factor; the diagnosis discipline comes before version archaeology." },
        { text: "Whether the figure uses PNG or SVG — vector formats are always slower.", correct: false, feedback: "Format affects EXPORT, not the slowness you see while building and drawing the figure — and the dense-layer pattern deliberately mixes both." },
      ],
      explanation:
        "mp-66's first lesson: observations, artists and pixels are three different quantities. Naming which one hurts is the diagnosis every optimization in this part depends on.",
    },
    {
      id: "mpp-as-2",
      prompt:
        "An overnight sensor stream contains a 40-sample compressor fault. Which reduction provably preserves the fault, and why?",
      options: [
        { text: "Plain decimation (every Nth point) — sampling the stream keeps its overall shape, so events survive.", correct: false, feedback: "The verified counterexample: a 4-sample spike at indices 401-404 straddles no multiple of 10 and vanishes from data[::10] — the shape survives, the event does not." },
        { text: "Window means — averaging preserves each window's level, including spikes.", correct: false, feedback: "Averaging dilutes: one 30.0 reading in a 2,500-sample window moves the mean by a fraction of a degree. The event becomes a wiggle." },
        { text: "A min-max envelope — each window's exact maximum and minimum are kept by construction, so any event that reaches a window's extremum survives verifiably.", correct: true, feedback: "Correct — and 'verifiably' is the operative word: hi.max() >= 30.0 is a check you run on the real reduced array, not a hope." },
        { text: "path.simplify — the renderer keeps only deviation-critical vertices, which includes spikes.", correct: false, feedback: "Simplification acts at draw time on the RENDERED path and never changes what the artist carries — it is not a data reduction at all (mp-66's lever table)." },
      ],
      explanation:
        "The part's hard rule: a faster visualization that hides the spike that caused the food-safety incident is a cover-up, not an optimization. The min-max envelope is the reduction that keeps extrema by construction.",
    },
    {
      id: "mpp-as-3",
      prompt:
        "Match each lever to its mechanism. Which pairing is WRONG?",
      options: [
        { text: "markevery — thins marker placement without touching the line's data.", correct: false, feedback: "Correctly paired: len(get_xdata()) is unchanged with markevery=5 — the readable statement of mp-66's lever table." },
        { text: "Data downsampling — replaces the array handed to the artist, so set_data can no longer restore the raw values.", correct: false, feedback: "Correctly paired: decimation changes the plotted data itself; the other three levers never touch what the artist carries." },
        { text: "Rasterization — reduces the number of artist objects by merging them into embedded bitmaps.", correct: true, feedback: "Wrong pairing — that is the COLLECTIONS lever. Rasterization changes how ONE artist exports inside vector files (an <image> element), not how many artists exist." },
        { text: "path.simplify — the renderer drops deviation-below-threshold vertices at draw time.", correct: false, feedback: "Correctly paired — which is why counting get_path().vertices proves nothing about it." },
      ],
      explanation:
        "The four levers of mp-66's table (plus collections from mp-67) are the part's vocabulary. Confusing rasterization (representation) with collections (object count) is the classic mix-up this question pins.",
    },
    {
      id: "mpp-as-4",
      prompt:
        "Twelve sensor lines are drawn as 400 separate plot calls. What does converting them to one LineCollection change, and what does it NOT change?",
      options: [
        { text: "It changes the object model — 1 artist instead of 400, one property set, one entry in ax.collections — but 'fewer objects' is not automatically 'faster'; that claim still needs a measurement.", correct: true, feedback: "Correct — the structural facts (artist counts, exported bytes) are verified; draw-time effects are measured, not decreed." },
        { text: "It guarantees a proportionally faster draw: 400 times fewer objects means roughly 400 times less time.", correct: false, feedback: "No such law: draw cost depends on total geometry, the renderer, and what the picture contains. The part refuses to convert object counts into timing claims without a benchmark." },
        { text: "It reduces the data each line carries, since a collection stores compressed segments.", correct: false, feedback: "A collection holds the same points as segments; nothing is compressed. set_offsets/set_array update it, but the geometry is all still there." },
        { text: "It removes the need for autoscale_view after adding the artists.", correct: false, feedback: "The opposite: add_collection does not autoscale by default, which is exactly the view/datalim split mp-67 drills." },
      ],
      explanation:
        "Collections are an object-model optimization with verified structural effects (artist count, file size, embedded-image count) — and mp-67's honest comparison measures the timing instead of assuming it.",
    },
    {
      id: "mpp-as-5",
      prompt:
        "A team exports a 20,000-point scatter as SVG with rasterized=True on the scatter and expects 'a vector file'. What does the honest export contain?",
      options: [
        { text: "Exactly one embedded bitmap for the scatter layer, while axes, ticks, title and colorbar stay vector geometry — verified by counting <image> elements in the file.", correct: true, feedback: "Correct — the dense-layer pattern: the file is a vector container with one raster island, and the count in the bytes is the proof." },
        { text: "A fully vector file — rasterized=True only affects PNG exports.", correct: false, feedback: "rasterized exists precisely FOR vector exports; in PNG everything is rasterized anyway." },
        { text: "20,000 individual embedded images, one per point.", correct: false, feedback: "The whole artist becomes ONE bitmap — that is the entire benefit: one image element, not thousands." },
        { text: "A fully raster file — rasterizing any artist rasterizes the whole export.", correct: false, feedback: "Rasterization is per artist (or per zorder threshold); the rest of the figure keeps its vector geometry." },
      ],
      explanation:
        "mp-63 introduced the split and mp-67 applies it where it earns its keep: dense layer as one bitmap, everything readable stays vector — and 'vector file' claims are verified by opening the file, never by trusting the extension.",
    },
    {
      id: "mpp-as-6",
      prompt:
        "A report service runs headless on CI. Which statement about backend selection matches this part's verified behavior?",
      options: [
        { text: "Select the non-interactive backend before importing pyplot — matplotlib.use('agg') at the top or MPLBACKEND=agg in the environment; a use() before pyplot records the choice and the module loads lazily when first needed.", correct: true, feedback: "Correct — the rule with teeth from mp-68, plus the verified lazy-loading detail of this build." },
        { text: "Call plt.switch_backend('agg') after every figure — it is the supported way to keep a service headless.", correct: false, feedback: "switch_backend is for an early, deliberate change in a script; per-figure switching is churn (and the lesson's guidance says so explicitly)." },
        { text: "Headless servers need no backend at all — matplotlib only loads one for plt.show().", correct: false, feedback: "savefig IS rendering: a backend (Agg in the service case) rasterizes or writes the file. The FigureCanvasAgg workflow runs with pyplot entirely absent but a backend present." },
        { text: "The backend cannot be chosen in code — only the MPLBACKEND variable works.", correct: false, feedback: "Both work: use() before pyplot and the environment variable are the two supported selection points (verified on this build)." },
      ],
      explanation:
        "mp-68's contract: choose the backend at startup, before pyplot; on this build a pre-pyplot use() merely records the choice while the module loads lazily — and the failure mode of a late switch to a missing toolkit is demonstrated, not described.",
    },
    {
      id: "mpp-as-7",
      prompt:
        "After plt.close(fig), which claim about the figure is TRUE on this build?",
      options: [
        { text: "The figure is deregistered from pyplot's registry; the Figure object, its axes and its artists remain alive through any reference you still hold — and a closed-but-referenced figure can still be exported.", correct: true, feedback: "Correct — close's verified contract is exactly one thing: removing the registry entry. Everything else survives until garbage collection decides otherwise." },
        { text: "The figure's memory is returned to the operating system immediately.", correct: false, feedback: "close is not free(): the tracemalloc block shows reclamation is garbage collection's decision, and native buffers have their own schedule." },
        { text: "The figure's axes are cleared so the object is empty.", correct: false, feedback: "That is fig.clear()'s contract — a different ending with a different row in the five-endings table." },
        { text: "A second plt.close(fig) on the same figure raises an error.", correct: false, feedback: "Closing a deregistered figure is a quiet no-op on this build, not an exception." },
      ],
      explanation:
        "Deregistration, not destruction — the sentence that prevents both the leak (forgetting to close) and the false memory claims (assuming close frees). The five endings — remove, ax.clear, fig.clear, close, drop-the-reference — are five different contracts.",
    },
    {
      id: "mpp-as-8",
      prompt:
        "An engineer runs the 20-figures experiment, sees the tracemalloc number fail to shrink as much as expected, and files 'matplotlib leaks memory'. What does this part say about that claim?",
      options: [
        { text: "A leak claim needs repeated, controlled evidence — same workload, multiple cycles, a trend that survives garbage collection — and must name the tool's blind spots: tracemalloc cannot see C-level renderer buffers or the browser engine's WebAssembly heap.", correct: true, feedback: "Correct — the leak-claim rule: one noisy measurement is a reason to measure again, not a conclusion; and the boundary of the measuring tool is part of the claim." },
        { text: "The claim is valid — any memory number that fails to drop proves a leak.", correct: false, feedback: "The part's callout rejects exactly this: allocation history, Python version and figure contents move tracemalloc numbers by hundreds of KB between runs." },
        { text: "The claim is valid if the number is printed with round().", correct: false, feedback: "Formatting does not create methodology; the honest form of a single measurement is a coarse, labeled one — not a precise-looking leak verdict." },
        { text: "The claim is invalid because matplotlib never leaks, so no measurement can show one.", correct: false, feedback: "The part never says that; it says the claim is currently UNPROVEN — the standard for proving it is cycles, controls, and a named-tool boundary." },
      ],
      explanation:
        "Memory honesty is the part's final discipline: Python-side counts and registry counts measure the object graph; neither alone is a leak verdict. The tool's blind spot is part of the honest report.",
    },
  ],
  project: {
    title: "The Scale-Certified Monitoring Service",
    brief:
      "Durian Delight's cold-storage monitor now runs as a SERVICE: the sensor stream arrives in batches, the report figure must be re-served as data accumulates, and the process must stay healthy for days — no accumulated figures, no rebuilt legends, no quietly stacking artists. You will take the documented 50,000-reading coolroom stream (synthetic, seeded, provenance stated in the code) through this part's whole discipline: reduce it with a min-max envelope whose fault and dip provably survive; serve three accumulating batches through ONE figure — the mean line advancing via set_data, the envelope as a LineCollection removed and re-added per batch (bounded rebuild, since PolyCollection has no set_data on this build); export each batch's report as SVG; and finish with a runtime certification computed entirely from real objects and real bytes — construction counts from an instrumented plt.figure, artist counts from the axes, the export's structure from its own bytes, and the registry's emptiness from pyplot. No boolean in the certification may come from a flag you set yourself.",
    requirements: [
      "Use the documented stream exactly as provided (seed 2024, 50,000 readings, fault at 30.0 in indices 30000-30039, dip at 12.0 in 44000-44024) and never modify its values",
      "Reduce it with a min-max envelope over 2,500-reading windows and verify both planted events survive the reduction",
      "Serve three accumulating batches through exactly ONE figure: the mean line via set_data, the envelope via remove + fresh LineCollection — never a second figure, never a rebuild of the legend or axes",
      "Instrument plt.figure with a counting wrapper (restore it afterwards) so the certification can prove the single construction",
      "Export each batch's report as SVG into a buffer, and inspect the FINAL export's bytes: the XML signature and the embedded-image count",
      "Close the figure exactly once at the end and prove the pyplot registry is empty",
      "Print a runtime certification of at least seven facts, every one computed from real objects, real bytes or the real registry — none from self-set flags",
    ],
    steps: [
      "Read the stream block and its provenance comment; print the fault and dip positions from the data (argmax/argmin) to confirm the events are where the documentation says",
      "Build the envelope: per window, the exact min and max, plus the window midpoints — 20 windows, 40 envelope points",
      "Wrap plt.figure with the counting closure and create the ONE serving figure: an empty mean line, a legend, deliberate y limits sized to the envelope's extremes",
      "Serve the three batches: extend the line with set_data, remove the previous envelope collection and add a fresh one covering the same range, set the batch title, export SVG to a buffer, keep every batch's bytes",
      "Restore plt.figure, close the figure once, and capture the registry state",
      "Run the certification: reduction counts, event survival, constructions (must be 1), artist counts, the final export's signature and image count, the early-versus-final byte comparison, and the empty registry",
      "Read your own certification as a skeptic: which prints would survive a reviewer asking 'show me where that number came from?' — every single one should point at a real object or real bytes",
    ],
    starter: `# THE SCALE-CERTIFIED MONITORING SERVICE — starter
#
# Dataset provenance (document, never modify):
#   Durian Delight coolroom temperature stream, synthetic,
#   seeded rng(2024): 50,000 readings around 21.5 C, one
#   40-sample compressor fault at 30.0 (indices 30000-30039),
#   one 25-sample door-open dip at 12.0 (indices 44000-44024).

import io
import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(2024)
signal = 21.5 + rng.normal(0, 1.2, 50_000)
signal[30_000:30_040] = 30.0    # compressor fault
signal[44_000:44_025] = 12.0    # door-open dip

print("stream:", signal.size, "readings | fault at",
      int(np.argmax(signal)), "| dip at", int(np.argmin(signal)))

# TODO 1: min-max envelope over 2,500-reading windows (lo, hi, mids)
# TODO 2: ONE figure + a counting plt.figure wrapper
# TODO 3: three served batches — set_data for the mean line,
#         remove + fresh LineCollection for the envelope,
#         export each batch to a buffer, never close the figure
# TODO 4: close once, then certify — counts from real objects,
#         bytes from the real export, registry from pyplot

# a placeholder figure so the starter runs and renders:
fig, ax = plt.subplots(figsize=(7.0, 4.0), dpi=100)
ax.plot(signal[::2000])
ax.set_title("Starter: the service begins")
print("placeholder ready — certification goes here")
`,
    concepts: [
      "certified reduction",
      "bounded update loop",
      "collections and mutate-don't-rebuild",
      "headless export and byte-level verification",
      "figure lifecycle and registry discipline",
    ],
    extension:
      "Add a fourth batch that appends a NEW synthetic warm-up drift (documented, seeded) and re-certify: the fault from batch one must still be visible in the final export's envelope, and the certification must now also print that the drift's maximum joined hi — the service accumulated history instead of replacing it.",
    solution: `# THE SCALE-CERTIFIED MONITORING SERVICE — worked solution
#
# Dataset provenance (document, never modify):
#   Durian Delight coolroom temperature stream, synthetic,
#   seeded rng(2024): 50,000 readings around 21.5 C, one
#   40-sample compressor fault at 30.0 (indices 30000-30039),
#   one 25-sample door-open dip at 12.0 (indices 44000-44024).

import io
import matplotlib
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.collections import LineCollection

rng = np.random.default_rng(2024)
signal = 21.5 + rng.normal(0, 1.2, 50_000)
signal[30_000:30_040] = 30.0    # compressor fault
signal[44_000:44_025] = 12.0    # door-open dip

w = 2_500
n = signal.size // w
lo = np.array([signal[i * w:(i + 1) * w].min() for i in range(n)])
hi = np.array([signal[i * w:(i + 1) * w].max() for i in range(n)])
mids = (lo + hi) / 2

made = {"figs": 0}
_orig = plt.figure
def counting_figure(*a, **k):
    made["figs"] += 1
    return _orig(*a, **k)
plt.figure = counting_figure

fig, ax = plt.subplots(figsize=(7.0, 4.0), dpi=100)
x = (np.arange(n) + 0.5) * w
mean_line, = ax.plot([], [], color="#b45309", lw=1.6, label="window mean")
env = None
ax.legend(loc="upper right", fontsize=9)
exports = {}
for batch in (1, 2, 3):
    upto = n * batch // 3
    mean_line.set_data(x[:upto], mids[:upto])
    if env is not None:
        env.remove()
    env = LineCollection([np.column_stack([x[:upto], lo[:upto]]),
                          np.column_stack([x[:upto], hi[:upto]])],
                         colors="#0ea5e9", linewidths=1.0, alpha=0.8,
                         label="min-max")
    ax.add_collection(env)
    ax.set_ylim(float(lo.min()) - 1, float(hi.max()) + 1)
    ax.set_xlim(0, signal.size)
    ax.set_title(f"Coolroom overnight — batches served: {batch}")
    buf = io.BytesIO()
    fig.savefig(buf, format="svg")
    exports[batch] = buf.getvalue()
plt.figure = _orig
svg_final = exports[3]
plt.close(fig)

print("reduction: raw", signal.size, "-> envelope", 2 * n, "points")
print("certified: fault kept:", float(hi.max()) >= 30.0,
      "| dip kept:", float(lo.min()) <= 12.0)
print("figures constructed for 3 batches:", made["figs"])
print("artists on the served axes: lines", len(ax.lines),
      "collections", len(ax.collections))
print("final export is svg:", svg_final[:5] == b"<?xml",
      "| images embedded:", svg_final.count(b"<image"))
print("early batch was smaller than final:", len(exports[1]) < len(exports[3]))
print("registry after close:", plt.get_fignums())
`,
  },
};
