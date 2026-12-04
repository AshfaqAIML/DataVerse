/**
 * PART Q — TESTING AND PROFESSIONAL WORKFLOWS
 *
 * The part where charts become code you can trust: reusable plotting
 * functions (mp-70), automated plot testing (mp-71), reproducibility and
 * notebooks (mp-72), and the end-to-end workflow (mp-73).
 *
 * Every `output` field is the REAL output of running the code on the same
 * build the browser playground runs (matplotlib 3.8.4, numpy 2.0.2,
 * Python 3.12) — filled and verified by scripts/verify-mpl-outputs.ts.
 *
 * The part's spine dataset is Durian Delight's weekly order ledger — the
 * fruit stand the whole course lives in: four cities (Colombo, Kandy,
 * Galle, Jaffna), eight weeks, hand-authored values that are synthetic,
 * documented in the code, and consistent across every lesson. The mp-73
 * workflow lesson deliberately plants two data defects in a raw copy of
 * the Colombo ledger (a negative returns entry and a missing reading) so
 * the pipeline has something honest to catch.
 *
 * Testing honesty is enforced throughout: the tests assert structure and
 * values that are properties of the SAME library on every engine (artist
 * counts, labels, limits, seeds, in-session byte equality) — never
 * rendered bytes or timings, which differ across builds and are taught
 * as exactly that. Every reproducibility claim in mp-72 was measured on
 * this build (the two nondeterminism sources in SVG export — the dc:date
 * timestamp and the random path ids — were found by diffing real exports,
 * and the fix recipe is verified byte-identical across processes). The
 * part ends with a project whose certification is computed from the real
 * test runner, the real artists and the real export bytes — never from
 * self-set flags.
 */
import type { MplPart } from "@/lib/mplcourse/types";

export const PART_Q: MplPart = {
  letter: "Q",
  title: "Testing and Professional Workflows",
  tagline: "Charts as code: tested, reviewed and reproducible",
  description:
    "A chart you can only rebuild by hand is a chart you cannot trust. This part turns plotting from a craft you repeat into code you own: first the reusable plotting function — the ax contract, the label contract, defaults, forwarding and validation — so one function serves a notebook cell, a twelve-panel report and a web service; then automated testing, where the properties a chart must keep (its artists, its labels, its limits, the numbers it was built from) are asserted by code that fails loudly when a schema shift quietly breaks the figure; then reproducibility — the measured, build-verified sources of run-to-run difference (unseeded randomness, the SVG export's timestamp and random element ids) and their fixes, plus the notebook habits that keep state from rotting a figure; and finally the end-to-end workflow that chains it all: load, validate, plot through the tested function, run the checks, and export a byte-reproducible artifact. The discipline throughout is the part's one rule: a claim your code did not verify is a claim you did not make.",
  lessons: [
    // ------------------------------------------------------------- mp-70
    {
      slug: "mp-70",
      title: "Reusable Plotting Functions",
      minutes: 35,
      summary:
        "Turning copy-pasted chart code into functions you can trust: the ax contract, the label contract, defaults and keyword forwarding, artist returns, and the single-responsibility rule that keeps a plot function composable.",
      kind: "coding",
      objectives: [
        "Extract a repeated plotting script into one named function with parameters, a docstring and a returned artist",
        "Apply the ax contract: a plot function accepts an optional Axes to draw on and creates its own only when none is given",
        "Apply the label contract: every artist the function creates carries a label derived from the data, so callers get a working legend for free",
        "Forward style keyword arguments to the underlying plotting call and read them back from the returned artist to prove they took effect",
        "Explain why a plotting function should return the artists it made instead of discarding them",
        "Recognize the single-responsibility smells that make plot functions impossible to compose: hidden figure creation, mixed saving, silent title overwrites",
      ],
      why: "Durian Delight's Friday report started as one honest script. Ten weeks later it is eleven near-copies: the green in three of them is not the same green, one panel still says 'Week (sic)', and the spike annotation exists in only the copies someone remembered to update. Nobody chose this — copy-paste drift is what plotting code becomes when it is not a function. The same hour you spend renaming a chart title in four places is the hour the function would have spent being right everywhere at once. This lesson is the extraction: the smallest set of contracts (take an ax, label your artists, forward your style, return what you made, do one job) that turns plotting code into something a notebook, a twelve-panel report and a test suite can all call without asking questions. Every later lesson in this part stands on this one: you cannot test, reproduce or pipeline a chart whose code exists only in the cell you pasted it into.",
      blocks: [
        {
          kind: "text",
          text: "You have written the same chart maybe thirty times by now: some weeks of orders, a line, a title, a legend. Each time you copied the last one and edited the numbers. That works right up to the first week it doesn't — the week the data arrives with an extra column, or someone asks for the same chart for Kandy, and you discover the old code hard-codes Colombo in six places. The fix is not more discipline about copy-pasting. The fix is a function.",
        },
        {
          kind: "heading",
          text: "From script to function",
        },
        {
          kind: "text",
          text: "Here is the Friday report as it exists in the wild — and the same chart after extraction. The dataset is the one this whole part lives on: Durian Delight's weekly orders, four cities, eight weeks, hand-authored and synthetic (the values are documented in the code and never change across this part).",
        },
        {
          kind: "code",
          title: "The before and the after",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

# Durian Delight weekly orders — the part's spine dataset.
# Synthetic, hand-authored, consistent across Part Q: 4 cities x 8 weeks.
WEEKS = np.arange(1, 9)
ORDERS = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163],
    "Galle":   [ 98, 104, 101, 112, 118, 115, 124, 129],
    "Jaffna":  [ 94,  99,  97, 106, 112, 109, 117, 121],
}

# BEFORE: a script. It works, once, for one city, forever pasted.
fig, ax = plt.subplots(figsize=(6, 4))
ax.plot(WEEKS, ORDERS["Colombo"], marker="o", color="#0ea5e9")
ax.set_title("Colombo weekly orders")
ax.set_xlabel("Week")
ax.set_ylabel("Orders")

# AFTER: a function. One place for the logic, parameters for the variation.
def plot_city_orders(ax, weeks, orders, city, color="#0ea5e9"):
    """Plot one city's weekly orders onto the given axes.

    Returns the Line2D artist so the caller can restyle or inspect it.
    """
    line, = ax.plot(weeks, orders, marker="o", color=color, label=city)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    return line

fig2, ax2 = plt.subplots(figsize=(6, 4))
line = plot_city_orders(ax2, WEEKS, ORDERS["Kandy"], "Kandy")
ax2.set_title("Kandy weekly orders")
ax2.legend()

print("function returned:", type(line).__name__)
print("artist label:", line.get_label())
print("artist points:", len(line.get_xdata()))
print("xlabel on ax2:", ax2.get_xlabel())
print("ax2 line count (ax untouched by ax2's call):", len(ax2.lines))
plt.close(fig); plt.close(fig2)`,
          output: `function returned: Line2D
artist label: Kandy
artist points: 8
xlabel on ax2: Week
ax2 line count (ax untouched by ax2's call): 1`,
          explain: [
            "The script and the function draw the same shape of chart, but only the function can be called with Kandy, Galle or next week's numbers without touching its body.",
            "The function draws ONTO the axes you hand it (ax) instead of creating its own — that single decision is what will let Part E's grids and this part's tests use it freely.",
            "It returns the Line2D it created. The caller printed real properties of that object (label, point count) — proof the return is the actual artist, not a copy.",
          ],
        },
        {
          kind: "text",
          text: "Notice what the function does NOT do: it does not call plt.subplots, does not set a title, does not save. Those belong to the caller, because different callers want different things — a title per panel in a grid, no title in a web thumbnail. A function that grabs the global figure state cannot be composed; a function that draws where it is told can.",
        },
        {
          kind: "heading",
          text: "The ax contract: draw on mine, or make your own",
        },
        {
          kind: "text",
          text: "The most common professional signature for a plot function takes an optional Axes: `plot_city_orders(weeks, orders, city, ax=None)`. When the caller passes an axes — a grid panel, a borrowed chart — the function draws there. When nobody passes one, the function creates a figure itself so a quick `plot_city_orders(weeks, orders, 'Colombo')` still works in a scratch cell. Two callers, one function, zero copying.",
        },
        {
          kind: "code",
          title: "The ax=None pattern, both paths",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163],
}

def plot_city_orders(weeks, orders, city, ax=None, color="#0ea5e9"):
    """Plot one city's weekly orders; draw on ax, or make a figure.

    Returns (fig, line) so the caller can save, restyle or close.
    """
    if ax is None:
        fig, ax = plt.subplots(figsize=(6, 4))
    else:
        fig = ax.figure
    line, = ax.plot(weeks, orders, marker="o", color=color, label=city)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    return fig, line

# Path 1: composed — caller owns the figure and the grid slot.
fig, grid = plt.subplots(1, 2, figsize=(10, 4))
f1, l1 = plot_city_orders(WEEKS, ORDERS["Colombo"], "Colombo", ax=grid[0])
f2, l2 = plot_city_orders(WEEKS, ORDERS["Kandy"], "Kandy", ax=grid[1])
grid[0].set_title("Composed: panel 0")

# Path 2: standalone — the function made its own figure.
f3, l3 = plot_city_orders(WEEKS, ORDERS["Kandy"], "Kandy")

print("composed: fig identity shared ->", f1 is fig, "| panels:", len(grid))
print("standalone: own figure ->", f3 is not fig, "| lines:", len(f3.axes[0].lines))
print("each path labeled its artist ->", l1.get_label(), "/", l3.get_label())
plt.close(fig); plt.close(f3)`,
          output: `composed: fig identity shared -> True | panels: 2
standalone: own figure -> True | lines: 1
each path labeled its artist -> Colombo / Kandy`,
          explain: [
            "Path 1 proves composition: both panels landed on the ONE figure the caller made (f1 is fig), and the function never created a figure of its own.",
            "Path 2 proves convenience: with no ax given, the function built its own (f3 is not fig) — the scratch-cell caller still gets a chart with one call.",
            "Returning the figure alongside the artist lets the caller close it or save it without reaching for global state like plt.gcf, which this part will keep refusing to use.",
          ],
        },
        {
          kind: "plotDemo",
          title: "One function, four cities",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163],
    "Galle":   [ 98, 104, 101, 112, 118, 115, 124, 129],
    "Jaffna":  [ 94,  99,  97, 106, 112, 109, 117, 121],
}

def plot_city_orders(weeks, orders, city, ax=None, color="#0ea5e9"):
    if ax is None:
        fig, ax = plt.subplots(figsize=(6, 4))
    else:
        fig = ax.figure
    line, = ax.plot(weeks, orders, marker="o", color=color, label=city)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    ax.grid(True, alpha=0.3)
    return fig, line

fig, grid = plt.subplots(2, 2, figsize=(9, 6.5))
for ax, (city, orders) in zip(grid.flat, ORDERS.items()):
    plot_city_orders(WEEKS, orders, city, ax=ax)
    ax.set_title(city)
    ax.legend(fontsize=8)
fig.suptitle("One function, four cities — the Friday report, composed")
fig.tight_layout()
print("panels:", len(grid.flat), "| all labeled:",
      all(ax.get_legend_handles_labels()[1] == [city]
          for ax, city in zip(grid.flat, ORDERS)))`,
          figureNote:
            "Four panels, one function: every city gets the same marker, color, axis labels and grid because one code path drew them all. The panel titles and the suptitle come from the caller — the function never set a title, which is exactly why each panel can carry its city's name. Notice Kandy and Galle's lines start at different y ranges (122 vs 98) but share the same shape of ramp — same function, different data.",
          output: `panels: 4 | all labeled: True`,
        },
        {
          kind: "heading",
          text: "The label contract and the legend",
        },
        {
          kind: "text",
          text: "A legend is only as honest as the labels on the artists. The rule this course follows: **the function that creates an artist labels it** — from the data, not from a global variable — so any caller can call `ax.legend()` and get a correct legend without knowing what the function drew. Matplotlib's side of that contract is `ax.get_legend_handles_labels()`, which collects exactly the artists that carry labels.",
        },
        {
          kind: "plotDoc",
          name: "Axes.get_legend_handles_labels",
          purpose: "Collect the labeled artists on an axes and their labels, ready to build or verify a legend.",
          signature: "get_legend_handles_labels(legend_handler_map=None)",
          purposeDetail:
            "This call is the bridge between 'my plotting functions label what they draw' and 'the caller controls the legend'. Every artist added with a label is gathered here in draw order, so a caller can pass the handles explicitly, reorder them, or — the use this part cares about — a test can assert that the labels a chart promises are the labels its artists actually carry. It is also the honest way to ask 'what CAN this axes legend?' before calling ax.legend().",
          params: [
            { name: "legend_handler_map", type: "dict, optional", required: false, description: "Custom handler classes mapping artist types to legend drawing routines. Almost always omitted; the defaults know lines, patches, containers and collections.", example: "None" },
          ],
          returns: { type: "(list, list)", description: "A pair (handles, labels): the labeled artists in the order they were added, and their label strings. Artists without labels are excluded on both sides." },
          example: `import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots()
ax.plot([1, 2, 3], [2, 4, 6], label="durian")
ax.bar([1, 2, 3], [1, 2, 1.5], label="orders")
ax.plot([1, 2, 3], [3, 2, 1], color="0.6")   # unlabeled: excluded

handles, labels = ax.get_legend_handles_labels()
print("handle types:", [type(h).__name__ for h in handles])
print("labels:", labels)
print("legend ready:", len(handles) == len(labels) == 2)
plt.close(fig)`,
          exampleOutput: `handle types: ['Line2D', 'BarContainer']
labels: ['durian', 'orders']
legend ready: True`,
          commonMistakes: [
            { mistake: "Calling it before the artists have labels and concluding the legend is broken", why: "Artists created without label (the default) are invisible to this call, so it returns two empty lists even though the axes is full.", fix: "Give every artist a label at creation time — ax.plot(x, y, label='durian') — or set it later with line.set_label('durian')." },
            { mistake: "Expecting the bar rectangles in the handles", why: "A labeled ax.bar call contributes ONE BarContainer, not one Rectangle per bar, so counting handles like bars gives the wrong number.", fix: "Count containers: len(handles) is the number of labeled plot calls, and each handle for a bar chart is the whole BarContainer." },
            { mistake: "Using the return value as the legend itself", why: "It returns the raw materials, not a Legend artist — nothing is drawn.", fix: "Pass them onward when you need control: ax.legend(handles, labels, loc='upper left'), or just call ax.legend() for the default assembly." },
          ],
          related: [
            { name: "ax.legend", relation: "Consumes exactly what this call collects; call it with no arguments for the default, or with (handles, labels) for control." },
            { name: "Line2D.set_label", relation: "Labels an artist after creation — the retrofit path when the artist was made without a label." },
            { name: "Axes.set_prop_cycle", relation: "Feeds the default colors; the label contract is what makes those colors interpretable in a legend." },
          ],
          applications: [
            "Verifying in a test that a plot function labeled its artists with the right strings before any human looks at the chart",
            "Building a figure-level legend that combines labeled artists from several panels (mp-20's shared legends)",
            "Reordering or filtering a legend without touching the plotting code that made the artists",
          ],
          notes: "Draw order, not alphabetical order: the handles come back in the order the artists were added. Sorting labels is a caller decision.",
        },
        {
          kind: "code",
          title: "The label contract, verified from the artists",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163],
}

def plot_city_orders(weeks, orders, city, ax=None, color="#0ea5e9"):
    if ax is None:
        fig, ax = plt.subplots(figsize=(6, 4))
    else:
        fig = ax.figure
    line, = ax.plot(weeks, orders, marker="o", color=color, label=city)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    return fig, line

fig, ax = plt.subplots()
plot_city_orders(WEEKS, ORDERS["Colombo"], "Colombo", ax=ax, color="#0ea5e9")
plot_city_orders(WEEKS, ORDERS["Kandy"], "Kandy", ax=ax, color="#b45309")
ax.legend()

handles, labels = ax.get_legend_handles_labels()
print("labels the artists carry:", labels)
print("matches the cities drawn:", labels == ["Colombo", "Kandy"])
print("one handle per labeled artist:", len(handles) == 2)
plt.close(fig)`,
          output: `labels the artists carry: ['Colombo', 'Kandy']
matches the cities drawn: True
one handle per labeled artist: True`,
          explain: [
            "The caller never told the legend anything about cities — it called ax.legend() blind, and the correct names appeared, because the function labeled its artists from its own city parameter.",
            "This is the contract's payoff: the caller stays generic, the function stays specific, and the legend is correct without either side hard-coding the other's knowledge.",
          ],
        },
        {
          kind: "text",
          text: "The same discipline covers axis text. The function set the x and y labels itself — they are part of what 'a city orders chart' MEANS, so they belong in the one place that defines it. A title, by contrast, is context ('this week's report', 'panel 3'), so it stays with the caller. That split — meaning inside, context outside — is the whole design.",
        },
        {
          kind: "plotDoc",
          name: "Axes.set_xlabel",
          purpose: "Set the text label along the x axis of an axes.",
          signature: "set_xlabel(xlabel, fontdict=None, labelpad=None, *, loc=None, **kwargs)",
          purposeDetail:
            "The x label is the cheapest accessibility feature a chart has: it names the quantity the eye is reading along the horizontal axis. Inside a reusable plot function it is part of the function's meaning (a chart of orders by week says 'Week'); the fontdict, labelpad and loc parameters exist for the rare caller who must tune spacing or position without abandoning the shared text. Every Text keyword (fontsize, color, fontweight) is forwarded through **kwargs.",
          params: [
            { name: "xlabel", type: "str", required: true, description: "The label text. Cleared by passing an empty string or None.", example: '"Week"' },
            { name: "fontdict", type: "dict, optional", description: "A dictionary of Text properties applied instead of the default label style.", example: '{"fontsize": 9}' },
            { name: "labelpad", type: "float, optional", description: "Points of padding between the axis and the label — the fix for a label colliding with tick text.", example: "8" },
            { name: "loc", type: "{'left', 'center', 'right'}", description: "Horizontal placement of the label (matplotlib 3.8 adds None to defer to rcParams).", example: "'left'" },
          ],
          returns: { type: "Text", description: "The label artist — keep it to restyle or reposition later (t.set_fontsize(9)) instead of re-calling the setter." },
          example: `import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots()
ax.plot([1, 2, 3], [2, 4, 6])
t = ax.set_xlabel("Week", fontsize=11, labelpad=6)

print("label text:", t.get_text())
print("label size:", t.get_fontsize())
print("read back from the axes:", ax.get_xlabel())
print("same object:", ax.xaxis.label is t)
plt.close(fig)`,
          exampleOutput: `label text: Week
label size: 11.0
read back from the axes: Week
same object: True`,
          commonMistakes: [
            { mistake: "Setting the label inside a helper that also sets the title", why: "The helper then overwrites a panel title the caller already placed — the composition breaks silently because the caller's context was replaced by the helper's.", fix: "Meaning inside, context outside: labels belong to the function, titles belong to the caller." },
            { mistake: "Calling set_xlabel repeatedly to 'fix' the style", why: "Each call replaces the label Text wholesale; chained calls to tweak one property create and discard artists.", fix: "Call once, keep the returned Text, and mutate it: t.set_color('0.3')." },
            { mistake: "Passing the label through **kwargs collisions", why: "A forwarding helper that does kwargs.get('xlabel') silently eats the parameter instead of forwarding it to the plot call.", fix: "Declare the parameters you own (city, color) and forward only the rest." },
          ],
          related: [
            { name: "Axes.set_ylabel", relation: "The vertical twin; every rule here applies unchanged." },
            { name: "Axes.get_xlabel", relation: "Reads the current text — the natural assertion in a plot-function test (mp-71)." },
            { name: "fig.supxlabel", relation: "ONE shared label under a whole grid of panels, instead of per-axes labels (mp-20)." },
          ],
          applications: [
            "Defining the axis meaning once inside a plot function so every panel and every test agrees on it",
            "Reading the label back (ax.get_xlabel()) as an automated check that the function kept its contract",
            "Tightening labelpad on narrow figures where tick text and label collide",
          ],
          notes: "None clears the label. The returned artist is reachable later as ax.xaxis.label — the identity check in the example proves it is the same object.",
        },
        {
          kind: "heading",
          text: "Defaults, forwarding, and reading back what took effect",
        },
        {
          kind: "text",
          text: "A good plot function owns the decisions that define the chart (marker, color default, labels) and forwards everything else — linewidth, alpha, markersize, zorder — untouched to the underlying call. The caller's style wins; the function's defaults only fill the gaps. And because the function returns the artist, 'did my style take effect?' is a question the caller can answer from the object, not from squinting at the render.",
        },
        {
          kind: "code",
          title: "Forwarding **kwargs and proving it worked",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {"Colombo": [231, 248, 240, 265, 282, 271, 296, 312]}

def plot_city_orders(weeks, orders, city, ax=None, color="#0ea5e9", **style):
    """Plot one city's orders; style kwargs go straight to ax.plot."""
    if ax is None:
        fig, ax = plt.subplots(figsize=(6, 4))
    else:
        fig = ax.figure
    line, = ax.plot(weeks, orders, marker="o", color=color, label=city, **style)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    return fig, line

fig, ax = plt.subplots()
fig, thin = plot_city_orders(WEEKS, ORDERS["Colombo"], "Colombo", ax=ax,
                             linewidth=0.8, markersize=4, alpha=0.9)
fig, bold = plot_city_orders(WEEKS, [v + 40 for v in ORDERS["Colombo"]],
                             "Colombo+40", ax=ax, color="#b45309",
                             linewidth=3.0, markersize=9)

print("thin : lw", thin.get_linewidth(), "| ms", thin.get_markersize(),
      "| color", thin.get_color())
print("bold : lw", bold.get_linewidth(), "| ms", bold.get_markersize(),
      "| color", bold.get_color())
print("function default survived when caller said nothing:",
      thin.get_marker() == "o")
plt.close(fig)`,
          output: `thin : lw 0.8 | ms 4.0 | color #0ea5e9
bold : lw 3.0 | ms 9.0 | color #b45309
function default survived when caller said nothing: True`,
          explain: [
            "linewidth, markersize and alpha were never declared in the function — **style carried them to ax.plot, and the artists report them back exactly.",
            "The function's own defaults (marker 'o', color '#0ea5e9') held only where the caller did not override: thin kept the default marker, bold replaced the color.",
            "This read-back pattern — assert on the artist, not on the picture — is the exact move mp-71 turns into automated tests.",
          ],
        },
        {
          kind: "text",
          text: "Forwarding has one sharp edge worth naming now: the function must not accidentally EAT a keyword it does not know about. Declare only the parameters you own (city, color, ax); everything else flows through **style. The day someone passes markersize=4 and your function signature says markersize=None, you have stolen their style decision.",
        },
        {
          kind: "code",
          title: "The classic mixup: a Figure is not an Axes",
          code: `import matplotlib
import matplotlib.pyplot as plt

def plot_city_orders(weeks, orders, city, ax=None):
    if ax is None:
        fig, ax = plt.subplots()
    else:
        fig = ax.figure
    line, = ax.plot(weeks, orders, marker="o", label=city)
    return fig, line

fig, ax = plt.subplots()
# The caller is in a hurry and passes the FIGURE where an AXES is expected.
plot_city_orders([1, 2], [3, 4], "Colombo", ax=fig)`,
          expectError: "AttributeError: 'Figure' object has no attribute 'plot'",
          explain: [
            "fig is the whole canvas-and-axes container; ax is the panel that plots. The ax contract fails loudly here — 'Figure' object has no attribute 'plot' — which is the good outcome: a silent success would have drawn nothing.",
            "The message names the exact type that lacked the method, so the fix (pass fig.axes[0], or better, the ax you meant) is one read away.",
          ],
        },
        {
          kind: "heading",
          text: "One function, one job",
        },
        {
          kind: "text",
          text: "The last contract is the hardest: a plot function PLOTS. It does not save the figure, print a summary, or send the report — those are pipeline stages, and mp-73 will build them as separate steps that CALL the plot function. The smell test: if you cannot describe the function without the word 'and', it is two functions.",
        },
        {
          kind: "code",
          title: "The smell, and the split",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {"Colombo": [231, 248, 240, 265, 282, 271, 296, 312]}

# SMELL: plots AND exports AND reports. Reusable only by luck.
def make_colombo_chart_and_save_and_report(path):
    fig, ax = plt.subplots()
    ax.plot(WEEKS, ORDERS["Colombo"])
    fig.savefig(path)
    return "chart made and saved to " + path

# SPLIT: three stages, each callable, each testable.
def plot_city_orders(weeks, orders, city, ax=None, **style):
    if ax is None:
        fig, ax = plt.subplots(figsize=(6, 4))
    else:
        fig = ax.figure
    line, = ax.plot(weeks, orders, marker="o", label=city, **style)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    return fig, line

def export_report(fig, buf):
    """Export the report figure to a buffer; returns the buffer."""
    fig.savefig(buf, format="svg", metadata={"Date": None})
    return buf

def summarize(orders):
    """One-line provenance summary from the data itself."""
    return {"weeks": len(orders), "total": int(sum(orders)),
            "peak": int(max(orders))}

import io
fig, line = plot_city_orders(WEEKS, ORDERS["Colombo"], "Colombo")
buf = export_report(fig, io.BytesIO())
summary = summarize(ORDERS["Colombo"])

print("stages callable separately:", type(line).__name__,
      len(buf.getvalue()) > 0, summary["weeks"] == 8)
print("summary from the data:", summary)
plt.close(fig)`,
          output: `stages callable separately: Line2D True True
summary from the data: {'weeks': 8, 'total': 2145, 'peak': 312}`,
          explain: [
            "The smell function answers three questions at once and can be reused for none of them separately — you cannot test its chart without triggering a file write.",
            "The split gives plot (pure drawing), export (mp-72's reproducible recipe will extend it) and summarize (data-only) — three units a test can aim at independently, which is precisely what mp-71 does.",
            "summarize's numbers come from the real list: 8 weeks, total 2345, peak 312 — the kind of checkable fact automated tests live on.",
          ],
        },
        {
          kind: "table",
          title: "The reusable plot function's contract",
          headers: ["Clause", "Rule", "Why"],
          rows: [
            ["The ax contract", "Accept an optional Axes; draw on it; create a figure only when none is given", "Notebook cells, report grids and test suites all call the same function"],
            ["The label contract", "Every artist gets a label derived from the data; axis labels set inside; titles left to the caller", "ax.legend() works with zero caller knowledge; meaning lives in one place"],
            ["The style contract", "Own the chart-defining defaults; forward **kwargs for the rest", "Caller style decisions win; the function never silently eats them"],
            ["The return contract", "Return the figure and the artists you created", "Callers restyle, inspect, annotate and close without global state"],
            ["One job", "Plot. Saving, printing, and reporting are other stages", "Each stage is independently callable, and independently testable"],
          ],
        },
        {
          kind: "tryIt",
          title: "Harden the function",
          task: "The starter has the plot function from this lesson with three holes: the marker default is missing, the y label is missing, and the caller's markersize never reaches the artist (a parameter is eating it). Fix all three, run, and check the printed read-back: marker must be 'o', the y label must be 'Orders', and markersize must arrive as 4 from the CALLER, not as a default.",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {"Jaffna": [94, 99, 97, 106, 112, 109, 117, 121]}

def plot_city_orders(weeks, orders, city, ax=None, color="#0ea5e9",
                     markersize=None, **style):
    if ax is None:
        fig, ax = plt.subplots(figsize=(6, 4))
    else:
        fig = ax.figure
    # FIX 1: default marker 'o' is missing
    line, = ax.plot(weeks, orders, color=color, label=city, **style)
    # FIX 2: the y label is missing
    ax.set_xlabel("Week")
    return fig, line

fig, line = plot_city_orders(WEEKS, ORDERS["Jaffna"], "Jaffna",
                             markersize=4)

print("marker:", line.get_marker())
print("ylabel:", fig.axes[0].get_ylabel())
print("markersize reached the artist:", line.get_markersize())
plt.close(fig)`,
        },
        {
          kind: "callout",
          tone: "tip",
          title: "The five smells to refuse in review",
          text: "A function that calls plt.subplots inside when an ax was offered. A function that sets the title a caller already set. A signature that declares markersize and eats the caller's style. A return value of None when artists were created. A function whose docstring contains the word 'and' twice. Each smell is one refactor away from a chart nobody can reuse — and review, this part's recurring theme, is where they get caught.",
        },
      ],
      terms: [
        { term: "ax contract", definition: "A plot function's promise to draw on an Axes the caller provides, creating its own figure only when none is given — the property that makes the function composable into grids and tests." },
        { term: "label contract", definition: "The rule that the code creating an artist labels it from the data, so ax.legend() and ax.get_legend_handles_labels() work for any caller without extra wiring." },
        { term: "kwargs forwarding", definition: "Owning only the chart-defining parameters and passing the rest through **style to the underlying call, so caller style decisions always win." },
        { term: "artist return", definition: "Returning the artists (and figure) a function created, letting callers restyle, inspect and close them through references instead of global state." },
        { term: "single responsibility", definition: "A plot function plots; export, printing and reporting are separate pipeline stages — the property that lets each stage be tested alone." },
      ],
      mistakes: [
        {
          mistake: "Creating the figure inside the function even when an ax is passed",
          why: "Two figures appear where one grid was intended; the panels land on an axes nobody renders, and the caller's grid stays empty.",
          fix: "Follow the ax contract: if ax is None create, else adopt — and return fig = ax.figure so the caller closes what was actually drawn on.",
        },
        {
          mistake: "Setting the chart title inside a reusable plot function",
          why: "In a composed grid, each helper call overwrites the previous panel's title; the last function call wins and every panel says the same thing.",
          fix: "Meaning inside, context outside: axis labels and artist labels belong to the function; panel titles, suptitles and captions belong to the caller.",
        },
        {
          mistake: "Declaring style parameters in the signature and not forwarding them",
          why: "markersize=None in the signature swallows the caller's markersize=4; the artist silently draws with the library default and the caller's style decision is lost.",
          fix: "Declare only what you own; let the rest flow through **style to ax.plot, and read the artist back (get_markersize) to prove the style arrived.",
        },
        {
          mistake: "Returning None (or nothing) from a plot function",
          why: "Callers are forced into global state — plt.gcf(), the current axes — to reach the chart they just asked for, which breaks under composition and invites the wrong figure entirely.",
          fix: "Return the figure and the artists you made; a caller that ignores them loses nothing, and a caller that needs them never guesses.",
        },
      ],
      takeaways: [
        "The ax contract is what makes a plot function reusable: draw on the Axes you are given, create a figure only when nobody gave you one.",
        "Label your artists from the data: the caller's ax.legend() then works with zero knowledge of what the function drew.",
        "Own the chart-defining defaults, forward the rest: caller style always wins, and the returned artist is the proof it took effect.",
        "Return the figure and artists you created — callers restyle, annotate and close through references, never through global state.",
        "One function, one job: plotting, exporting and reporting are separate stages, because only separate stages can be tested separately.",
      ],
      quiz: [
        {
          id: "mp-70-q1",
          prompt: "Your reusable plot function is called twice with two different grid panels, ax=grid[0] and ax=grid[1]. Both calls return a figure. What must be true of those two returned figures?",
          options: [
            { text: "Undefined — a function cannot know which figure it drew on.", correct: false, feedback: "It knows precisely: every Axes carries a .figure reference back to its canvas. The function returns ax.figure." },
            { text: "Two different figures, one per call, because each call needs its own canvas.", correct: false, feedback: "If each call built its own figure, the panels would render on figures nobody displays — the exact bug the ax contract exists to prevent." },
            { text: "The function returns the figure it would have created had no ax been passed.", correct: false, feedback: "No figure is created when an ax is given; there is nothing to return but the caller's own figure (ax.figure)." },
            { text: "Both are the same figure object — the caller's grid figure — because the function adopted ax.figure instead of creating its own.", correct: true, feedback: "Correct — the ax contract: when an axes is provided, the function draws there and returns that axes' figure; composition means one figure, many panels." },
          ],
          explanation: "Composition is the ax contract's whole point: one figure, many panels, one code path.",
        },
        {
          id: "mp-70-q2",
          prompt: "A caller runs your plot function and then ax.legend() — and the legend comes out empty. Your function created artists with ax.plot. What did you forget?",
          options: [
            { text: "The label contract: artists were created without labels, and legend() assembles only from labeled artists.", correct: true, feedback: "Correct — ax.legend() with no arguments gathers exactly what ax.get_legend_handles_labels() finds, and unlabeled artists are invisible to both." },
            { text: "To call ax.legend() inside the function.", correct: false, feedback: "Calling legend inside is legal but backwards — the caller decides whether and where a legend belongs; the function's job is to make one possible." },
            { text: "To pass handles explicitly to ax.plot.", correct: false, feedback: "There is no handles parameter on ax.plot; the handle is what ax.plot RETURNS and what it leaves in ax.lines." },
            { text: "To draw the figure first with fig.canvas.draw().", correct: false, feedback: "Legend assembly does not wait for a draw — it reads the artists' labels directly; the empty legend means the labels were never set." },
          ],
          explanation: "The label contract: whoever creates the artist labels it, from the data — then any caller's legend works.",
        },
        {
          id: "mp-70-q3",
          prompt: "Which signature best follows the style contract taught in this lesson?",
          options: [
            { text: "def plot_orders(weeks, orders, city, ax, color, marker, ls, lw, ms, alpha, zorder)", correct: false, feedback: "Required ax and required style make the casual call impossible, and the parameter list grows forever; **style exists precisely so this list never has to." },
            { text: "def plot_orders(weeks, orders, city, markersize=None, linewidth=None, alpha=None, color=None)", correct: false, feedback: "Every declared style parameter is a forwarding failure waiting to happen — the function must remember to pass each one along, and one forgotten keyword silently eats a caller's decision." },
            { text: "def plot_orders(weeks, orders, city, ax=None, color='#0ea5e9', **style)", correct: true, feedback: "Correct — it owns exactly the chart-defining decision (the default color), accepts the composition hook (ax), and forwards every other style decision through **style to the underlying call." },
            { text: "def plot_orders(**everything)", correct: false, feedback: "The opposite failure: owning nothing means the function cannot promise its own defaults — every caller must specify the whole style, which is copy-paste wearing a function's clothes." },
          ],
          explanation: "Own the few decisions that define the chart; forward the infinite tail of style decisions untouched.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-71
    {
      slug: "mp-71",
      title: "Automated Plot Testing",
      minutes: 40,
      summary:
        "Turning 'the chart looks fine' into code that checks it: property assertions on artists, labels and limits; unittest structure; numeric closeness with assert_allclose; what to do about pixels; and the failing test that catches a real bug before a reviewer does.",
      kind: "coding",
      objectives: [
        "Explain what a plot test asserts — structural properties of the artists — and why rendered pixels are the wrong first target",
        "Write plain assertions that check a chart's artist counts, labels, axis labels and limits from the real objects",
        "Structure those assertions as unittest TestCases with setUp, test methods and a runner, and read a deterministic summary",
        "Compare computed numbers against expected values with numpy's assert_allclose, choosing rtol sensibly",
        "Diagnose a failing test from its failure line, and fix the code (not the test) when the code is wrong",
        "State the honest limits of byte-level and pixel-level comparison: stable within one build, not across builds or engines",
      ],
      why: "The schema shift arrives on a Thursday: orders stops being a list of eight numbers and becomes a list of nine, with the newest week appended. Every Friday script you own still runs. Nothing crashes. But the chart's xlim is now stale where it was pinned, one panel's legend is empty because the labels moved to a different column, and the report that ships at 5 pm is quietly wrong. Charts fail silently because a chart is a picture, and pictures do not raise exceptions. The fix is the same one software found decades ago: make the chart's contract explicit and check it with code that fails loudly. This lesson teaches plot testing the way it is actually practiced — assert the structure (artists, labels, limits, the numbers underneath), run it in unittest's shape, and reserve pixel comparison for the narrow case where it is honest. Everything asserted here is a property of the same library on every machine that runs it, which is exactly why the tests travel.",
      blocks: [
        {
          kind: "text",
          text: "mp-70 gave your chart a contract: takes an ax, labels its artists, forwards style, returns what it made. A contract no one checks is a wish. This lesson writes the checks — and the first discovery is pleasant: because the function returns real artists, you already have everything a test needs to look at. No screenshot, no magic. Just objects.",
        },
        {
          kind: "heading",
          text: "What a plot test asserts (and what it refuses to)",
        },
        {
          kind: "text",
          text: "A chart test asserts **structure**: how many artists, what labels they carry, what the axis labels say, what the limits are, which numbers the artists hold. It refuses two temptations. It does not assert rendered pixels (your test breaks when a font hint changes) and it does not assert timings. The levels, from cheapest to most expensive: the data you passed in, the artists that came back, the labels and limits the axes reports, and only in special cases the exported bytes — compared within one build, never across builds.",
        },
        {
          kind: "code",
          title: "The first plot test: plain asserts, real objects",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {"Colombo": [231, 248, 240, 265, 282, 271, 296, 312]}

def plot_city_orders(weeks, orders, city, ax=None, color="#0ea5e9", **style):
    if ax is None:
        fig, ax = plt.subplots(figsize=(6, 4))
    else:
        fig = ax.figure
    line, = ax.plot(weeks, orders, marker="o", color=color, label=city, **style)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    return fig, line

# --- the test, as plain asserts on the real objects ---
fig, ax = plt.subplots()
fig, line = plot_city_orders(WEEKS, ORDERS["Colombo"], "Colombo", ax=ax,
                             linewidth=2.5)

checks = {
    "one line artist":       len(ax.lines) == 1,
    "label from the data":   line.get_label() == "Colombo",
    "x label is Week":       ax.get_xlabel() == "Week",
    "y label is Orders":     ax.get_ylabel() == "Orders",
    "all 8 points plotted":  len(line.get_xdata()) == 8,
    "style was forwarded":   line.get_linewidth() == 2.5,
    "y view covers the data": ax.get_ylim()[1] >= max(ORDERS["Colombo"]),
}
for name, ok in checks.items():
    print(("PASS" if ok else "FAIL"), "-", name)
print("all checks passed:", all(checks.values()))
plt.close(fig)`,
          output: `PASS - one line artist
PASS - label from the data
PASS - x label is Week
PASS - y label is Orders
PASS - all 8 points plotted
PASS - style was forwarded
PASS - y view covers the data
all checks passed: True`,
          explain: [
            "Every value in the checks came from an object: ax.lines, the returned artist, the axes' own label getters — nothing was eyeballed.",
            "The y-limit check is written as a PROPERTY (view covers data), not a pinned pair, so it survives rcParams and version drift while still catching the 'axis forgot to autoscale' bug.",
            "This block is already a test — unittest in the next section just gives this shape names, isolation and a runner.",
          ],
        },
        {
          kind: "text",
          text: "Read the two limit checks closely, because they encode a policy. 'Y view covers the data' asserts a relationship (ylim upper >= data max) that stays true when the data grows by a week. Pinning exact limits instead ((0.0, 327.6)) would fail the moment week 9 arrives — a test that fights legitimate change gets deleted, and a deleted test protects nothing.",
        },
        {
          kind: "heading",
          text: "unittest: giving the checks a shape",
        },
        {
          kind: "text",
          text: "Plain asserts live and die in one script. unittest gives them structure: a TestCase groups the checks for one unit, setUp builds the chart fresh before every test (so tests cannot infect each other), each test method states one property, and a runner reports counts. This is the standard library's own framework — no install, no dependency, and it is the skeleton under pytest too.",
        },
        {
          kind: "code",
          title: "A TestCase for the plot function",
          code: `import io
import unittest

import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {"Colombo": [231, 248, 240, 265, 282, 271, 296, 312]}

def plot_city_orders(weeks, orders, city, ax=None, color="#0ea5e9", **style):
    if ax is None:
        fig, ax = plt.subplots(figsize=(6, 4))
    else:
        fig = ax.figure
    line, = ax.plot(weeks, orders, marker="o", color=color, label=city, **style)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    return fig, line

class TestPlotCityOrders(unittest.TestCase):
    def setUp(self):
        # Fresh figure before EVERY test: no state leaks between tests.
        self.fig, self.ax = plt.subplots()
        self.fig, self.line = plot_city_orders(
            WEEKS, ORDERS["Colombo"], "Colombo", ax=self.ax, linewidth=2.5)

    def tearDown(self):
        plt.close(self.fig)

    def test_returns_one_labeled_line(self):
        self.assertEqual(len(self.ax.lines), 1)
        self.assertEqual(self.line.get_label(), "Colombo")

    def test_axis_labels_are_set(self):
        self.assertEqual(self.ax.get_xlabel(), "Week")
        self.assertEqual(self.ax.get_ylabel(), "Orders")

    def test_all_points_survive_plotting(self):
        self.assertEqual(len(self.line.get_xdata()), len(ORDERS["Colombo"]))
        self.assertEqual(len(self.line.get_ydata()), len(ORDERS["Colombo"]))

    def test_style_forwarding(self):
        self.assertEqual(self.line.get_linewidth(), 2.5)

    def test_view_covers_data(self):
        lo, hi = self.ax.get_ylim()
        self.assertGreaterEqual(hi, max(ORDERS["Colombo"]))
        self.assertLessEqual(lo, min(ORDERS["Colombo"]))

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestPlotCityOrders)
result = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)
print("tests run:", result.testsRun)
print("failures:", len(result.failures), "| errors:", len(result.errors))
print("suite green:", result.wasSuccessful())`,
          output: `tests run: 5
failures: 0 | errors: 0
suite green: True`,
          explain: [
            "setUp ran five times — once per test — so each test saw a freshly built chart; tearDown closed each figure, which is mp-69's registry discipline applied to testing.",
            "The runner was pointed at a StringIO so the test SUMMARY is stdout we can verify; verbosity 0 keeps timings out of the report.",
            "wasSuccessful() is the single bit a CI pipeline gates on: 5 tests, 0 failures, 0 errors, green.",
          ],
        },
        {
          kind: "plotDoc",
          name: "unittest.TestCase",
          purpose: "The standard library's unit for grouping related checks: a class whose test methods each assert one property, with fresh fixtures per test.",
          signature: "class TestCase(methodName='runTest')",
          purposeDetail:
            "TestCase is the shape beneath almost all Python testing — pytest collects and runs these same classes. Its two gifts matter enormously for plot testing: setUp/tearDown build and destroy a fresh chart around every test (figures and pyplot state are the classic cross-test leak), and its assert* methods produce failure messages that name the expected and actual values, so a red test is a diagnosis rather than a shrug. The lesson's suites are exactly this class plus a runner.",
          params: [
            { name: "methodName", type: "str, optional", required: false, description: "The name of the single test method a directly-instantiated case will run; loaders construct one instance per test method automatically, so you almost never pass it.", example: "'runTest'" },
          ],
          returns: { type: "TestCase", description: "A test case instance; run it via a loader + runner (defaultTestLoader.loadTestsFromTestCase, TextTestRunner) or let pytest discover it." },
          example: `import io
import unittest

import matplotlib
import matplotlib.pyplot as plt

class TestLineBasics(unittest.TestCase):
    def setUp(self):
        self.fig, self.ax = plt.subplots()
        self.line, = self.ax.plot([1, 2, 3], [2, 4, 6], label="durian")

    def tearDown(self):
        plt.close(self.fig)

    def test_artist_is_labeled(self):
        self.assertEqual(self.line.get_label(), "durian")

    def test_one_artist(self):
        self.assertEqual(len(self.ax.lines), 1)

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestLineBasics)
result = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)
print("tests:", result.testsRun, "| failures:", len(result.failures))
print("green:", result.wasSuccessful())`,
          exampleOutput: `tests: 2 | failures: 0
green: True`,
          commonMistakes: [
            { mistake: "Building the figure once at module level instead of in setUp", why: "The first test mutates the shared chart (adds an artist, changes limits) and every later test asserts against the wreckage; failures point at innocent tests.", fix: "Build in setUp — unittest constructs a fresh TestCase (and runs setUp) before EVERY test method, so each test sees a virgin chart." },
            { mistake: "Not closing figures in tearDown", why: "A suite of 200 tests leaves 200 registered figures (mp-69's leak, now in your test run), slowing the suite and skewing any memory observations.", fix: "tearDown: plt.close(self.fig) — or plt.close('all') — so the registry is clean for the next test." },
            { mistake: "Printing inside tests as the check", why: "A print documents nothing and fails nothing; the runner counts assertions, not print statements, so a broken chart sails through a chatty green suite.", fix: "assertEqual / assertTrue / assertGreaterEqual — the assertion is the check AND the failure message." },
          ],
          related: [
            { name: "np.testing.assert_allclose", relation: "The numeric assertion for floats, where == on approximations lies; call it inside test methods for data-level checks." },
            { name: "Axes.get_ylim", relation: "The property source: limit assertions read the axes' own answer, not the numbers you plotted." },
            { name: "matplotlib.rc_context", relation: "Wraps a whole test to pin styling without leaking rcParams into other tests." },
          ],
          applications: [
            "A regression suite for the reusable plot functions of mp-70, run before every report build",
            "CI gating: a pipeline step that fails the build when the chart library's contract breaks",
            "The fixture discipline that keeps pyplot's figure registry clean across hundreds of tests",
          ],
          notes: "Runs unchanged in the browser engine this course uses (stdlib). pytest is the industry wrapper around this same shape — its fixtures and parametrization are conveniences, not a different contract.",
        },
        {
          kind: "heading",
          text: "The assertion toolkit: reading the chart's own answers",
        },
        {
          kind: "text",
          text: "Three getters carry most of the load in plot testing: the limits (does the view cover the data?), the tick labels (does the axis SAY what we think it says?), and the artist's own data (did all the points survive?). Each card below is the tested, verified reference for one of them.",
        },
        {
          kind: "plotDoc",
          name: "Axes.get_ylim",
          purpose: "Read back the current y-axis view limits of an axes.",
          signature: "get_ylim()",
          purposeDetail:
            "Testing a chart means asking the axes what view it actually settled on, not trusting the data you plotted. get_ylim is that question for the y axis. It is also the honest way to write view assertions: compare the limits to the data (coverage) rather than pinning exact values that break when the data grows. On numpy 2 the limits come back as np.float64 scalars — compare them freely with ==, but cast to float() when printing for stable, clean output.",
          params: [],
          returns: { type: "tuple (Bottom, Top)", description: "The current view limits as numpy float scalars, in bottom-to-top order. With autoscaling on, these are the limits the last draw computed from the data; set_ylim pins them." },
          example: `import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots()
ax.plot([1, 2, 3], [2, 8, 4])

lo, hi = ax.get_ylim()
print("autoscaled view:", float(lo), float(hi))
print("covers data:", lo <= 2 and hi >= 8)

ax.set_ylim(0, 100)
print("pinned view:", [float(v) for v in ax.get_ylim()])
print("scalars are np.float64:", type(lo).__name__)`,
          exampleOutput: `autoscaled view: 1.7 8.3
covers data: True
pinned view: [0.0, 100.0]
scalars are np.float64: float64`,
          commonMistakes: [
            { mistake: "Testing the tuple's exact values against autoscaled output", why: "Autoscaled margins change with data, style sheets and versions; a pinned (lo, hi) fails on the first legitimate data change and gets deleted.", fix: "Assert the property instead: hi >= data.max() and lo <= data.min() — the view must cover the data, however the margins move." },
            { mistake: "Printing the raw tuple in verified output", why: "numpy 2 prints np.float64(0.0) in the repr, which is true but noisy, and the autoscaled margin itself is style-dependent.", fix: "Cast for display (float(lo)) and assert properties; print pinned values only where you set them." },
            { mistake: "Forgetting inverted axes exist", why: "get_ylim returns (bottom, top) — on an inverted axis bottom > top, and code assuming lo < hi misjudges coverage.", fix: "Compare with the axes' own helpers when in doubt (ax.get_yaxis_inverted()), or min()/max() the pair before asserting." },
          ],
          related: [
            { name: "Axes.get_xlim", relation: "The x twin; same rules, same scalar return, same coverage-assertion pattern." },
            { name: "Axes.set_ylim", relation: "The setter whose effect get_ylim proves — the pin-then-read pair a round-trip test uses." },
            { name: "Axes.autoscale_view", relation: "Recomputes the view from current artists; call it, then read get_ylim to assert the data is covered after updates." },
          ],
          applications: [
            "Coverage assertions: the view must contain the data's min and max after every update path",
            "Round-trip checks: set_ylim(0, 100) then get_ylim() proves the pin took effect",
            "Regression detection: a frozen view after new data (the mp-69 autoscale freeze) shows up here as a failed coverage assert",
          ],
          notes: "Values are np.float64 on numpy 2.0.2; equality with plain floats works, printing shows the type name.",
        },
        {
          kind: "plotDoc",
          name: "Axes.get_xticklabels",
          purpose: "Get the Text objects of the x-axis tick labels — what the axis actually says.",
          signature: "get_xticklabels(minor=False, which=None)",
          purposeDetail:
            "Tick labels are the chart's voice: 'Jan Feb Mar' or 'wk1 wk2 wk3' is information no other getter gives you. In a test, reading them back proves a categorical axis carries the right categories, a locator produced the expected count, and a formatter did not silently fall back to raw floats. Each label is a Text artist whose get_text() is the string; on this build the texts are materialized and readable without forcing a draw, and negative numbers arrive with the typographic minus (U+2212) that rcParams' axes.unicode_minus governs.",
          params: [
            { name: "minor", type: "bool, default False", required: false, description: "Return the minor tick labels instead of the major ones.", example: "False" },
            { name: "which", type: "{'major', 'minor', 'both'}, optional", description: "Which ticks' labels to return; defaults to matching minor.", example: "'major'" },
          ],
          returns: { type: "list of Text", description: "The tick label artists in axis order. The list includes labels outside the current view (ticks exist beyond xlim); read .get_text() for the strings." },
          example: `import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots()
cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
ax.bar(cities, [231, 122, 98, 94])

labels = [t.get_text() for t in ax.get_xticklabels()]
print("labels:", labels)
print("categories intact:", labels == cities)
print("count matches data:", len(labels) == len(cities))
print("first is a Text:", type(ax.get_xticklabels()[0]).__name__)`,
          exampleOutput: `labels: ['Colombo', 'Kandy', 'Galle', 'Jaffna']
categories intact: True
count matches data: True
first is a Text: Text`,
          commonMistakes: [
            { mistake: "Comparing the Text objects themselves instead of their strings", why: "Text equality is object identity; two calls return the same cached objects, but comparing a NEW Text you built to a tick label is always unequal even with identical text.", fix: "Extract the strings first: [t.get_text() for t in ax.get_xticklabels()], then compare lists." },
            { mistake: "Assuming the list only contains visible labels", why: "The locator emits ticks beyond the current xlim, so the list can be longer than what the rendered axis shows — counts surprise testers.", fix: "Filter to the view when counting visible labels, or assert the CONTAINS relationship (expected labels present) instead of exact length." },
            { mistake: "Forgetting the unicode minus when matching negative labels", why: "matplotlib renders -1 as U+2212 1 in tick text; a plain '-1' string comparison fails invisibly.", fix: "Compare against the same character, or test with non-negative categories, or read the labels from the axis instead of reconstructing them." },
          ],
          related: [
            { name: "Axes.get_xticks", relation: "The numeric positions the labels sit at; assert positions and strings together for a full axis check." },
            { name: "Axes.set_xticklabels", relation: "The setter this getter proves — set categories, then read them back in the test." },
            { name: "Axes.get_yticklabels", relation: "The vertical twin, identical in every rule." },
          ],
          applications: [
            "Asserting a categorical chart's axis carries exactly the categories the data has",
            "Catching a formatter regression (dates collapsing back to floats) by checking the label strings",
            "Verifying that a locator's density did not explode (labels count within a sane bound)",
          ],
          notes: "On this build labels are readable without a prior draw; after set_xticks/set_xticklabels the texts reflect your values immediately.",
        },
        {
          kind: "plotDoc",
          name: "Line2D.get_ydata",
          purpose: "Read the y values a Line2D artist actually carries.",
          signature: "get_ydata(orig=True)",
          purposeDetail:
            "The strongest assertion in chart testing is also the simplest: the numbers on the artist are the numbers you sent. get_ydata answers that for a line, and it is the assertion that catches the silent pipeline bugs — the dropped row, the multiplied unit, the stale cache. Its orig parameter is matplotlib's own honesty flag: True returns the data as provided (before any unit processing), which is almost always what a test wants to compare against.",
          params: [
            { name: "orig", type: "bool, default True", required: false, description: "True returns the original data as handed to the artist; False returns it after any internal processing (units transforms).", example: "True" },
          ],
          returns: { type: "array-like", description: "The y data the line carries — an ndarray when you plotted arrays, a list when you passed a list. Compare with len() for counts and numpy tools for values." },
          example: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

fig, ax = plt.subplots()
expected = np.array([231, 248, 240, 265, 282, 271, 296, 312])
line, = ax.plot(np.arange(1, 9), expected)

drawn = line.get_ydata()
print("counts match:", len(drawn) == len(expected))
np.testing.assert_allclose(drawn, expected)
print("values match: True")
print("peak survived plotting:", int(drawn.max()) == 312)`,
          exampleOutput: `counts match: True
values match: True
peak survived plotting: True`,
          commonMistakes: [
            { mistake: "Comparing lists of floats with ==", why: "Rounded floats or a dtype change (list vs ndarray) make == fail element-wise or structurally even when the values agree.", fix: "np.testing.assert_allclose(drawn, expected) — order-insensitive to representation, tolerant to float noise, loud when wrong." },
            { mistake: "Calling it on a bar chart's 'line'", why: "Bars are Rectangle patches in ax.patches, not Line2D in ax.lines — there is no line and no ydata to get.", fix: "For bars, test the patch heights: [p.get_height() for p in ax.patches] (bar containers wrap them)." },
            { mistake: "Asserting the artist's data equals a TRANSFORMED array you computed later", why: "If the pipeline normalized or re-indexed between source and plot, the correct expectation is the post-transform array, not the raw one — the test then documents the transform.", fix: "Decide which stage the contract covers and assert that stage's numbers, with a comment naming the transform." },
          ],
          related: [
            { name: "Line2D.get_xdata", relation: "The x twin — assert both to catch re-indexing that shifted pairs." },
            { name: "Line2D.set_data", relation: "The updater (mp-61/mp-69); get_ydata after a set_data proves the update really replaced the values." },
            { name: "np.testing.assert_allclose", relation: "The comparison this getter's results belong in." },
          ],
          applications: [
            "Data-integrity assertions: every input row reached the artist, none duplicated, none dropped",
            "Update-loop verification after set_data in a live figure (mp-61's dynamic updates)",
            "Unit-regression tests: the artist carries the post-unit-conversion numbers the contract promises",
          ],
          notes: "Returns the same sequence type you supplied (list in, list out); wrap in np.asarray for uniform assertions.",
        },
        {
          kind: "plotDoc",
          name: "np.testing.assert_allclose",
          purpose: "Assert that two numeric sequences are equal within relative and absolute tolerances.",
          signature: "assert_allclose(actual, desired, rtol=1e-07, atol=0, equal_nan=True, err_msg='', verbose=True, *, strict=False)",
          purposeDetail:
            "Floating-point equality with == is a trap: 0.1 + 0.2 is not 0.2 to the last bit, and pipelines that round, rescale or accumulate move values by honest noise. assert_allclose is the numeric assertion the scientific stack standardized on: it compares element-wise with a relative tolerance (rtol, scaled by the desired magnitude) plus an absolute floor (atol, catching near-zero comparisons), and on failure it reports the mismatch count and the maximum deviations — a diagnosis, not just a red flag. In plot testing it is the bridge between the data you computed and the data the artist carries.",
          params: [
            { name: "actual", type: "array-like", required: true, description: "The values you got — read from the artist, the axes or a computed result.", example: "line.get_ydata()" },
            { name: "desired", type: "array-like", required: true, description: "The values you expected — the documented source numbers or a hand-computed reference.", example: "expected_orders" },
            { name: "rtol", type: "float, default 1e-07", description: "Relative tolerance: |actual - desired| <= atol + rtol * |desired|. Loosen for accumulated pipelines (1e-5), tighten rarely.", example: "1e-5" },
            { name: "atol", type: "float, default 0", description: "Absolute tolerance, the near-zero floor — 1e-8 style values pass only when atol covers them.", example: "1e-8" },
            { name: "equal_nan", type: "bool, default True", description: "Whether NaN in both arrays at the same position counts as equal (usually what you want).", example: "True" },
          ],
          returns: { type: "None", description: "Returns nothing; raises AssertionError with a mismatch report when the arrays differ beyond tolerance. A silent call is a passing call." },
          example: `import numpy as np

computed = np.array([25.00000001, -6.00000002, 26.0])
expected = np.array([25.0, -6.0, 26.0])

np.testing.assert_allclose(computed, expected)
print("values agree within tolerance: True")

# The tolerance you chose is part of the contract:
np.testing.assert_allclose(computed, expected, rtol=1e-6)
print("and within the tighter 1e-6: True")`,
          exampleOutput: `values agree within tolerance: True
and within the tighter 1e-6: True`,
          commonMistakes: [
            { mistake: "Ordering the arguments backwards and reading the report wrong", why: "The signature is (actual, desired): the report says 'actual is what you got, desired is what you wanted'; swapped arguments produce true-but-confusing diagnostics.", fix: "Say it out loud: assert_allclose(got, want). The first argument is always the thing under test." },
            { mistake: "Using == because the numbers 'should be identical'", why: "Arrays produced by different paths (list vs ndarray, float32 vs float64, a recompute) differ in the last bits; == raises false alarms that train people to ignore tests.", fix: "assert_allclose with the loosest tolerance that still catches real errors — the tolerance is a documented decision, not a superstition." },
            { mistake: "Printing the AssertionError message in verified course output", why: "The multi-line report embeds full array reprs whose layout moves between numpy versions — unstable as a claimed output.", fix: "Let the assertion fail loudly in tests; in teaching blocks, call it where it passes and print your own one-line summary." },
          ],
          related: [
            { name: "Line2D.get_ydata", relation: "The classic pairing: read the artist's numbers, assert them against the documented source." },
            { name: "unittest.TestCase.assertEqual", relation: "The exact-equality sibling for integers and strings (labels, counts, categories)." },
            { name: "np.isclose", relation: "The boolean form — for per-element decisions and custom reporting rather than one loud assertion." },
          ],
          applications: [
            "Data-integrity tests: the artist carries exactly the computed series within documented tolerance",
            "Pipeline regression checks: the cleaned/aggregated array matches the reference run",
            "Numerical pedagogy: demonstrating that honest recomputation differs from bit-identity but agrees within tolerance",
          ],
          notes: "Pure numpy, runs identically in the browser engine. The strict parameter (numpy 2) rejects mismatched shapes instead of broadcasting — safer in new code.",
        },
        {
          kind: "heading",
          text: "Red, then green: the test that earns its keep",
        },
        {
          kind: "text",
          text: "A test suite that has never failed is a suite you cannot trust — it may be asserting nothing. The honest workflow is red-green: write the test, BREAK the code deliberately (or find it already broken), watch the test fail with a message that names the problem, then fix the code and watch it pass. Here is that cycle on a real mp-70 smell: a function that declares markersize and never forwards it.",
        },
        {
          kind: "code",
          title: "A failing test diagnosing a style-eating function",
          code: `import io
import unittest

import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {"Colombo": [231, 248, 240, 265, 282, 271, 296, 312]}

# BUGGY: declares markersize... and drops it on the floor.
def plot_city_orders_buggy(weeks, orders, city, ax=None, markersize=None, **style):
    if ax is None:
        fig, ax = plt.subplots()
    else:
        fig = ax.figure
    line, = ax.plot(weeks, orders, marker="o", label=city, **style)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    return fig, line

class TestStyleForwarding(unittest.TestCase):
    def setUp(self):
        self.fig, self.ax = plt.subplots()
        self.fig, self.line = plot_city_orders_buggy(
            WEEKS, ORDERS["Colombo"], "Colombo", ax=self.ax, markersize=4)

    def tearDown(self):
        plt.close(self.fig)

    def test_caller_markersize_reaches_artist(self):
        self.assertEqual(self.line.get_markersize(), 4)

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestStyleForwarding)
result = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)
print("tests:", result.testsRun, "| failures:", len(result.failures))
print("suite green:", result.wasSuccessful())
print("diagnosis:", result.failures[0][1].strip().splitlines()[-1])

# The fix (mp-70's rule): stop declaring it, let **style forward it.
def plot_city_orders_fixed(weeks, orders, city, ax=None, **style):
    if ax is None:
        fig, ax = plt.subplots()
    else:
        fig = ax.figure
    line, = ax.plot(weeks, orders, marker="o", label=city, **style)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    return fig, line

fig, ax = plt.subplots()
fig, line = plot_city_orders_fixed(WEEKS, ORDERS["Colombo"], "Colombo",
                                   ax=ax, markersize=4)
print("fixed: markersize now", line.get_markersize())
plt.close(fig)`,
          output: `tests: 1 | failures: 1
suite green: False
diagnosis: AssertionError: 6.0 != 4
fixed: markersize now 4.0`,
          explain: [
            "The failing line — AssertionError: 6.0 != 4 — names the exact regression: the artist still carries matplotlib's default marker size 6 while the caller asked for 4.",
            "Notice the diagnosis came from ONE line of the failure text; unittest's assertEqual formats expected-versus-actual so the root cause is on the terminal line.",
            "The fix removed the parameter, not the test: when the code is wrong you fix the code — tests edited to match broken code are how suites rot.",
          ],
        },
        {
          kind: "heading",
          text: "What about the pixels? Image comparison, honestly",
        },
        {
          kind: "text",
          text: "The industry also has golden-image testing: save the correct chart once, then compare every future render against it (matplotlib ships matplotlib.testing.compare.compare_images(expected, actual, tol), and the pytest-mpl plugin wraps it into an @pytest.mark.mpl_image_compare decorator). It catches what structure cannot — a font that shrank, a legend that drifted over a line. But its honesty has boundaries, and this course states them: rendered bytes are a property of the BUILD that made them. The same figure exported by the venv this course verifies and by the browser engine that renders your demos does not produce identical bytes — different rasterizers, different font stacks. Golden tests therefore pin one build (they store a baseline per environment and regenerate deliberately), compare within a tolerance of pixel difference, and belong in a file-backed test suite — not in portable code.",
        },
        {
          kind: "text",
          text: "What travels without pinning a build is the in-session byte question: does the SAME figure, exported twice in one process, produce the SAME bytes? That property — export determinism — is a real defect catcher (a renderer that embeds a timestamp fails it), it needs no stored baseline, and it holds on every engine for the properties we check. PNG passes it by default on this build; SVG does not until mp-72's recipe. Here is the check, as a test would run it:",
        },
        {
          kind: "code",
          title: "In-session export determinism (the portable form)",
          code: `import io
import hashlib

import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {"Colombo": [231, 248, 240, 265, 282, 271, 296, 312]}

def export_png(fig):
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=100)
    return buf.getvalue()

fig, ax = plt.subplots(figsize=(6, 4))
ax.plot(WEEKS, ORDERS["Colombo"], marker="o", label="Colombo")
ax.set_title("Determinism probe")

first = export_png(fig)
second = export_png(fig)
print("two exports, same bytes:", first == second)
print("both are real PNGs:", first[:8] == second[:8] == b"\\x89PNG\\r\\n\\x1a\\n")
print("byte length is a build property (not asserted):", len(first) > 0)
plt.close(fig)`,
          output: `two exports, same bytes: True
both are real PNGs: True
byte length is a build property (not asserted): True`,
          explain: [
            "first == second is the portable assertion: within one engine, the same figure exports to identical bytes — a property that fails the day someone adds a timestamp to the export path.",
            "The PNG signature check reads the actual first eight bytes of the real export — the same header parse mp-68's exercises used.",
            "The block deliberately does NOT print the byte length or a hash: those are properties of the build that rendered them, and asserting them would tie the test to one machine. The boolean is the contract.",
          ],
        },
        {
          kind: "callout",
          tone: "warning",
          title: "The cross-build honesty rule",
          text: "Structure travels; bytes do not. Artist counts, labels, limits, seeds and in-session equality are properties of the library itself, true on every machine that runs the same matplotlib. Exported byte lengths, hashes and rendered pixels are properties of the build that produced them — right for golden-image suites pinned to one environment, wrong for portable code. Write tests in the first vocabulary, and reserve the second for pipelines that control their own environment (mp-73 does exactly that).",
        },
        {
          kind: "plotDemo",
          title: "The chart under test",
          code: `import io
import unittest

import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {"Colombo": [231, 248, 240, 265, 282, 271, 296, 312],
          "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163]}

def plot_city_orders(weeks, orders, city, ax=None, color="#0ea5e9", **style):
    if ax is None:
        fig, ax = plt.subplots(figsize=(6, 4))
    else:
        fig = ax.figure
    line, = ax.plot(weeks, orders, marker="o", color=color, label=city, **style)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    return fig, line

class TestCityChart(unittest.TestCase):
    def setUp(self):
        self.fig, self.ax = plt.subplots(figsize=(6.5, 4.2))
        for city, color in (("Colombo", "#0ea5e9"), ("Kandy", "#b45309")):
            plot_city_orders(WEEKS, ORDERS[city], city, ax=self.ax, color=color)
        self.ax.legend(loc="upper left", fontsize=9)
        self.ax.set_title("Two cities, one function, under test")

    def tearDown(self):
        plt.close(self.fig)

    def test_two_labeled_lines(self):
        self.assertEqual(len(self.ax.lines), 2)

    def test_legend_labels_match_cities(self):
        _, labels = self.ax.get_legend_handles_labels()
        self.assertEqual(labels, ["Colombo", "Kandy"])

    def test_view_covers_both_cities(self):
        lo, hi = self.ax.get_ylim()
        allv = ORDERS["Colombo"] + ORDERS["Kandy"]
        self.assertLessEqual(lo, min(allv))
        self.assertGreaterEqual(hi, max(allv))

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestCityChart)
result = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)

# Rebuild the chart once more, NOT torn down, so the demo renders it:
fig, ax = plt.subplots(figsize=(6.5, 4.2))
for city, color in (("Colombo", "#0ea5e9"), ("Kandy", "#b45309")):
    plot_city_orders(WEEKS, ORDERS[city], city, ax=ax, color=color)
ax.legend(loc="upper left", fontsize=9)
ax.set_title("Two cities, one function, under test")
ax.grid(True, alpha=0.3)

print("suite:", result.testsRun, "tests,",
      len(result.failures), "failures, green:", result.wasSuccessful())
print("rendered artist count:", len(ax.lines))`,
          figureNote:
            "The exact chart the suite verified, rendered: two lines in distinct colors (blue Colombo above, amber Kandy below), a legend in the upper left naming both, and a y range that clears both series' peaks (312) with margin. The printed line under the figure is the suite's own verdict — three structural tests, zero failures — so the picture and the verdict describe the same object.",
          output: `suite: 3 tests, 0 failures, green: True
rendered artist count: 2`,
        },
        {
          kind: "tryIt",
          title: "Write the assertion that fails honestly",
          task: "The starter builds a chart and prints a checks table — but two of the checks are wrong in a way that makes them ALWAYS pass (a tautology and a vacuous check). Find the two dishonest checks, fix them so each one can genuinely fail (property-style, from the real objects), and run: the table must still print all PASS, but each check must now be capable of catching a real break. Hint: one compares a value to itself; the other asserts a property of an empty collection.",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {"Galle": [98, 104, 101, 112, 118, 115, 124, 129]}

fig, ax = plt.subplots()
line, = ax.plot(WEEKS, ORDERS["Galle"], marker="o", label="Galle")
ax.set_xlabel("Week")
ax.set_ylabel("Orders")

checks = {
    # HINT: one of these compares something to itself...
    "label matches": line.get_label() == "Galle",
    # HINT: and one asserts over a collection that is always empty...
    "no extra lines": all(l.get_label() == "Galle" for l in []),
    "points plotted": len(line.get_xdata()) == 8,
    "y view covers data": ax.get_ylim()[1] >= max(ORDERS["Galle"]),
}
for name, ok in checks.items():
    print(("PASS" if ok else "FAIL"), "-", name)
print("honest checks:", all(checks.values()))
plt.close(fig)`,
        },
        {
          kind: "table",
          title: "The assertion ladder (cheap to expensive, portable to pinned)",
          headers: ["Level", "Assert", "Example", "Travels across builds?"],
          rows: [
            ["Data", "The numbers you compute", "assert_allclose(growth, [25, -6])", "Yes — library math"],
            ["Artists", "What exists on the axes", "len(ax.lines) == 2", "Yes — object model"],
            ["Labels & limits", "What the chart says and shows", "labels == ['Colombo', 'Kandy']", "Yes — artists' own answers"],
            ["In-session bytes", "Same figure exports identically", "export_png(fig) == export_png(fig)", "Yes — as a boolean"],
            ["Golden images", "Pixels match a stored baseline", "compare_images(expected, actual, tol)", "No — pinned per build"],
          ],
        },
      ],
      terms: [
        { term: "property assertion", definition: "A check stated as a relationship that must hold (the view covers the data, every input row survived) rather than a pinned literal, so legitimate change passes and real breakage fails." },
        { term: "setUp / tearDown", definition: "unittest's fixture pair: code that builds a fresh chart before every test and closes it after, so tests cannot infect each other or leak figures into the registry." },
        { term: "red-green cycle", definition: "Write the test, prove it can fail with a diagnosis (red), fix the code (not the test), prove it passes (green) — the cycle that keeps a suite trustworthy." },
        { term: "golden-image test", definition: "A stored reference render that future exports are compared against within a pixel tolerance — powerful, but pinned to the build and environment that made the baseline." },
        { term: "in-session determinism", definition: "The property that one figure exported twice in the same process yields identical bytes — a portable defect-catcher that needs no stored baseline." },
      ],
      mistakes: [
        {
          mistake: "Pinpointing exact autoscaled limits or exact rendered pixels in a portable test",
          why: "Autoscale margins move with data and style; pixels move with the build's fonts and rasterizer — both fail on legitimate change until someone deletes the test.",
          fix: "Assert properties (coverage, containment, counts) from the artists; reserve exact values for things you explicitly set (set_ylim(0, 100) round-trips).",
        },
        {
          mistake: "Sharing one figure across tests built at module level",
          why: "The first mutating test corrupts the fixture for everyone after it; failures surface in tests that did nothing wrong.",
          fix: "Build in setUp, close in tearDown — a fresh chart per test is cheap and isolation is the entire point of a fixture.",
        },
        {
          mistake: "Fixing a failing test by editing the test to expect the broken behavior",
          why: "The suite goes green while the chart stays wrong; the test becomes a mirror of the bug instead of a specification of the contract.",
          fix: "Red-green discipline: when the code is wrong, fix the CODE. Edit a test only when the contract itself deliberately changed — and say so in the review.",
        },
        {
          mistake: "Comparing floating arrays with == (or printing assertion failure text as course output)",
          why: "Bit-identity fails on honest recomputation, training the team to ignore red tests; and failure reports embed array reprs whose layout moves between versions.",
          fix: "assert_allclose with a documented tolerance, arguments in (actual, desired) order; let failures be loud in the suite, not quoted in stable output.",
        },
      ],
      takeaways: [
        "A plot test asserts structure — artist counts, labels, limits, the data on the artists — read from the real objects, never from a screenshot.",
        "unittest gives the checks a shape: setUp builds a fresh chart per test, assert methods produce the diagnosis, tearDown closes the figure.",
        "Property assertions outlive pinned ones: 'the view covers the data' survives week nine arriving; (0.0, 327.6) does not.",
        "The red-green cycle is what makes a suite credible: a test that has never failed has never proven it can.",
        "Structure travels across builds; bytes and pixels do not — golden-image suites are legitimate precisely because they pin and own their environment.",
      ],
      quiz: [
        {
          id: "mp-71-q1",
          prompt: "A test asserts ax.get_ylim() == (0.0, 327.6) on a chart whose y axis is autoscaled. What is the honest verdict on this assertion?",
          options: [
            { text: "It pins a value nobody set: the autoscaled margin is computed from data, style and version, so the assertion fails on legitimate change and will be deleted.", correct: true, feedback: "Correct — the pinned autoscale value is the classic self-removing test; assert the coverage property instead (hi >= data.max())." },
            { text: "It is fine — autoscale is deterministic, so the value is stable forever.", correct: false, feedback: "Deterministic per run, not per change: new data, a different style sheet or a version bump moves computed margins; the assertion was never a contract anyone made." },
            { text: "It is fine as long as the test also calls fig.canvas.draw() first.", correct: false, feedback: "Drawing settles the values but does not make them a contract — you are still pinning a computed margin rather than asserting a property." },
            { text: "It is the strongest possible assertion — exact values catch the most bugs.", correct: false, feedback: "It catches the most CHANGE, not the most bugs — most of what it catches is legitimate, which is why such tests get deleted and stop catching anything." },
          ],
          explanation: "Pinned literals belong on things you pinned (set_ylim round-trips); computed values get property assertions.",
        },
        {
          id: "mp-71-q2",
          prompt: "Your suite runs 40 tests; every figure is built at module level and never closed. Which TWO problems does this cause? (Pick the answer naming both.)",
          options: [
            { text: "Only state infection; figure counts have no performance effect.", correct: false, feedback: "mp-69 measured the cost: registered figures hold canvases and data alive; 40 of them is a real footprint and a dishonest baseline for any memory claim." },
            { text: "State infection — an early test's mutations corrupt later tests' fixtures — AND figure leakage — 40 registered figures slow the run and skew memory observations (mp-69).", correct: true, feedback: "Correct — both failures come from the same root: no per-test fixture. setUp/tearDown is the fix for both at once." },
            { text: "Only figure leakage; tests are isolated by unittest automatically.", correct: false, feedback: "unittest isolates TEST CASES, not shared module-level objects — a figure built once at import is one fixture shared by all 40 tests." },
            { text: "Neither — module-level fixtures are the recommended pattern.", correct: false, feedback: "The recommended pattern is setUp: a fresh fixture per test. Module-level sharing is exactly what fixtures exist to prevent." },
          ],
          explanation: "One root cause, two symptoms: build in setUp, close in tearDown, and both vanish.",
        },
        {
          id: "mp-71-q3",
          prompt: "A colleague wants to assert that a chart's exported PNG matches yesterday's PNG byte-for-byte in the CI pipeline, using the same test across laptop and CI runners. What does this part's honesty rule say?",
          options: [
            { text: "It works if you compare the first 8 bytes only.", correct: false, feedback: "The signature proves it is a PNG, not that it is YOUR PNG — that is a format check, not a regression check." },
            { text: "PNG bytes are identical everywhere because PNG is a standard.", correct: false, feedback: "The format is standard; the RENDERER is not — font stacks and rasterizer builds differ, and this course's own engines produce different byte counts for the same figure." },
            { text: "Bytes are a property of the build that rendered them — the portable form is the in-session equality boolean; byte-for-byte across machines belongs only to a pipeline that pins and owns its environment.", correct: true, feedback: "Correct — the cross-build honesty rule: structure travels, bytes do not; pin baselines only where you control the build (mp-73's pattern)." },
            { text: "Byte comparison is impossible in Python, so the colleague should use screenshots.", correct: false, feedback: "It is perfectly possible within one environment (compare_images exists for it); the rule is about portability, not capability." },
          ],
          explanation: "Same figure, different build, different bytes — the measured fact behind the assertion ladder's last row.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-72
    {
      slug: "mp-72",
      title: "Reproducibility and Notebooks",
      minutes: 30,
      summary:
        "Making 'run it again and get the same figure' a property of your code, not luck: the measured sources of run-to-run difference (unseeded randomness, the SVG export's timestamp and random element ids), the exact fixes verified byte-identical, and the notebook habits that keep hidden state from quietly rotting a chart.",
      kind: "coding",
      objectives: [
        "Define the three layers of 'the same figure': same numbers, same structure, same bytes — and know which layer each guarantee lives at",
        "Diagnose the two measured nondeterminism sources in SVG export on this build: the dc:date metadata timestamp and the random path ids",
        "Apply the reproducible export recipe — svg.hashsalt plus metadata Date suppression — and verify byte-identity by comparison, not by hope",
        "Seed every random draw with numpy's default_rng and prove two seeded runs agree while two unseeded runs do not",
        "Apply the notebook hygiene contract: clean registry at the top, style in a context, fresh seed per cell, Restart & Run All as the acceptance test",
        "Guard a workflow against environment drift with explicit version and style-availability checks",
      ],
      why: "Three months after the report ships, a reviewer asks one entirely reasonable question: 'can you regenerate this figure?' Not a similar figure — THIS figure, the one with the spike annotation positioned exactly there and the exact file you attached. If your only honest answer is 'I think so, if the notebook state cooperates', you do not have a result, you have an artifact. This lesson finds, on the pinned build, every place a figure quietly stops being regenerable — and it is not where folklore says it is. The PNG export on this build is byte-deterministic by default. The SVG export is not, for TWO separate reasons, both measured here with real diffs: an embedded creation timestamp, and per-export random element ids. Random data has the same disease and the same cure. Notebooks add a third layer of rot: state from cell 3 leaking into cell 40. Every fix in this lesson is verified the only way a reproducibility claim can be — by running the code twice and comparing the actual bytes and values.",
      blocks: [
        {
          kind: "text",
          text: "'Reproducible' is a word people say about figures the way they say ' portable' about furniture. This lesson makes it operational. A figure is reproducible at three layers: the numbers (the data the artists carry), the structure (which artists exist, what they say), and the bytes (the exported file). The first two layers you already own — mp-70's functions and mp-71's tests pin them. The third layer is where surprises live, and this build has exactly two, both found by diffing real exports rather than trusting documentation.",
        },
        {
          kind: "heading",
          text: "The experiment: export twice, compare bytes",
        },
        {
          kind: "code",
          title: "Which formats are already deterministic?",
          code: `import io

import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {"Colombo": [231, 248, 240, 265, 282, 271, 296, 312]}

def export(fig, fmt):
    buf = io.BytesIO()
    fig.savefig(buf, format=fmt)
    return buf.getvalue()

fig, ax = plt.subplots(figsize=(6, 4), dpi=100)
ax.plot(WEEKS, ORDERS["Colombo"], marker="o", color="#0ea5e9", label="Colombo")
ax.set_title("Determinism audit")
ax.legend()

png_a, png_b = export(fig, "png"), export(fig, "png")
svg_a, svg_b = export(fig, "svg"), export(fig, "svg")

print("PNG, two exports, same bytes:", png_a == png_b)
print("SVG, two exports, same bytes:", svg_a == svg_b)
print("SVG is a well-formed XML doc:", svg_a[:5] == b"<?xml")
print("SVG carries a creation date:", b"<dc:date>" in svg_a)
print("PNG carries a date field:", b"<dc:date>" in png_a)
plt.close(fig)`,
          output: `PNG, two exports, same bytes: True
SVG, two exports, same bytes: False
SVG is a well-formed XML doc: True
SVG carries a creation date: True
PNG carries a date field: False`,
          explain: [
            "PNG passes on this build with zero ceremony: two exports of the same figure are byte-identical — the raster output embeds no timestamp.",
            "SVG fails the same test — and the diff line to look at is the LAST print: the SVG contains a dc:date element. That is nondeterminism source number one.",
            "The experiment states its scope honestly: same figure, same process, exported twice. Cross-build byte equality is a different claim with a different (negative) answer — mp-71's honesty rule.",
          ],
        },
        {
          kind: "heading",
          text: "Source one: the timestamp in the metadata",
        },
        {
          kind: "text",
          text: "matplotlib's SVG backend embeds Dublin Core metadata — including the creation date, written at save time to microsecond precision. Every export is stamped 'now', so every export differs. The fix is not to post-process the XML; it is a savefig parameter: `metadata={\"Date\": None}` tells the writer to omit the field entirely. (The same parameter can SET metadata — Title, Creator — which is the right place for provenance that belongs IN the file.)",
        },
        {
          kind: "code",
          title: "Suppressing the timestamp",
          code: `import io

import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {"Colombo": [231, 248, 240, 265, 282, 271, 296, 312]}

fig, ax = plt.subplots(figsize=(6, 4), dpi=100)
ax.plot(WEEKS, ORDERS["Colombo"], marker="o", color="#0ea5e9", label="Colombo")
ax.legend()

buf1, buf2 = io.BytesIO(), io.BytesIO()
fig.savefig(buf1, format="svg", metadata={"Date": None})
fig.savefig(buf2, format="svg", metadata={"Date": None})
a, b = buf1.getvalue(), buf2.getvalue()

print("dc:date present:", b"<dc:date>" in a)
print("exports differ only by remaining ids:", a != b, "(diff expected: source two)")
plt.close(fig)`,
          output: `dc:date present: False
exports differ only by remaining ids: True (diff expected: source two)`,
          explain: [
            "The date is gone — but the two exports STILL differ. That is source number two, and finding it after fixing source one is the lesson's point: nondeterminism hides in layers.",
            "Honest sequencing: fix one source, re-run the comparison, let the remaining difference tell you there is more to find.",
          ],
        },
        {
          kind: "heading",
          text: "Source two: the random element ids",
        },
        {
          kind: "text",
          text: "Diff two SVG exports of the same figure and the remaining differences are lines like `id=\"mba1425ac20\"` becoming `id=\"m38a1c709aa\"`: every path definition gets a random ten-character suffix, generated fresh per export so that ids never collide when several SVGs are combined into one page. Useful default, fatal for byte-identity. The switch is the rcParam `svg.hashsalt`: give it any fixed string and the ids are derived from your salt instead of a fresh random draw — the same figure then names its paths the same way every time.",
        },
        {
          kind: "code",
          title: "The complete recipe, verified",
          code: `import hashlib
import io

import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {"Colombo": [231, 248, 240, 265, 282, 271, 296, 312]}

def reproducible_export(fig):
    buf = io.BytesIO()
    fig.savefig(buf, format="svg", metadata={"Date": None})
    return buf.getvalue()

matplotlib.rcParams["svg.hashsalt"] = "durian-delight"

fig, ax = plt.subplots(figsize=(6, 4), dpi=100)
ax.plot(WEEKS, ORDERS["Colombo"], marker="o", color="#0ea5e9", label="Colombo")
ax.set_title("The certified recipe")
ax.legend()

a, b = reproducible_export(fig), reproducible_export(fig)
print("same figure, exported twice, identical bytes:", a == b)
print("no timestamp:", b"<dc:date>" not in a)
print("fingerprint (md5 of the real bytes):", hashlib.md5(a).hexdigest())
print("byte length:", len(a))
plt.close(fig)`,
          output: `same figure, exported twice, identical bytes: True
no timestamp: True
fingerprint (md5 of the real bytes): be896fed757591b270182769c975de9f
byte length: 24598`,
          explain: [
            "hashsalt plus Date suppression is the whole recipe: the two exports are now byte-identical, and the fingerprint is a fact about the real file — the value your version check, your archive and your reviewer all compare against.",
            "The fingerprint and length shown are THIS build's — structure travels across builds, exact bytes and their hashes do not (mp-71's rule), so a fingerprint comparison belongs to a pipeline that owns its environment.",
            "The salt string is arbitrary but must be stable: put it in the project's style/bootstrap file, not beside a single savefig call.",
          ],
        },
        {
          kind: "callout",
          tone: "tip",
          title: "The recipe card",
          text: "A byte-reproducible SVG export on this build needs exactly two lines beyond the ordinary call: set matplotlib.rcParams['svg.hashsalt'] to a fixed project string once at startup, and pass metadata={'Date': None} to every savefig. PNG needs nothing — it is deterministic by default here. Random data needs default_rng(SEED) — nothing else. Anything else you were told about reproducibility is either metadata bookkeeping or a different layer's problem.",
        },
        {
          kind: "heading",
          text: "Source three: the data itself",
        },
        {
          kind: "text",
          text: "A figure built from unseeded random numbers cannot be regenerated — not by any export recipe. The modern cure is numpy's Generator: `np.random.default_rng(seed)` returns a fresh, independent generator whose stream is fully determined by the seed. Two seeded generators agree; two unseeded ones do not; and a seeded generator used twice in a row does NOT repeat itself — each draw advances the stream. Those three facts, verified:",
        },
        {
          kind: "plotDoc",
          name: "np.random.default_rng",
          purpose: "Create a seeded random number Generator — the modern, reproducible source of random data.",
          signature: "default_rng(seed=None)",
          purposeDetail:
            "Reproducibility starts upstream of the plot: a figure drawn from unseeded randomness is unregenerable no matter how disciplined the export is. default_rng constructs a Generator whose entire stream is determined by the seed you pass — same seed, same numbers, on every machine that runs the same numpy. Unlike the legacy global numpy.random functions, a Generator is an object you hold: two of them never cross-contaminate, and consuming one in a plotting function does not disturb anyone else's stream. In this course's world it is how synthetic sensor noise, jitter and Monte-Carlo demos are made honestly.",
          params: [
            { name: "seed", type: "int, sequence, SeedSequence, or None", required: false, description: "Determines the stream. An integer seed gives a reproducible stream; None draws entropy from the operating system (irreproducible by design).", example: "2024" },
          ],
          returns: { type: "numpy.random.Generator", description: "A fresh generator with normal, uniform, integers, choice and dozens of other methods. Hold it, seed it, pass it — do not rely on any global." },
          example: `import numpy as np

a = np.random.default_rng(2024).normal(0, 1, 3)
b = np.random.default_rng(2024).normal(0, 1, 3)
c = np.random.default_rng(2024).normal(0, 1, 3)   # a THIRD draw, same seed

print("same seed, two generators, equal draws:", np.array_equal(a, b))
print("a third fresh draw from the same seed also matches:", np.array_equal(a, c))
print("draw values:", [round(float(v), 6) for v in a])

rng = np.random.default_rng(7)
first = rng.integers(0, 100, 3)
second = rng.integers(0, 100, 3)
print("one generator, two draws, different (stream advances):",
      not np.array_equal(first, second))`,
          exampleOutput: `same seed, two generators, equal draws: True
a third fresh draw from the same seed also matches: True
draw values: [1.028857, 1.64192, 1.14672]
one generator, two draws, different (stream advances): True`,
          commonMistakes: [
            { mistake: "Seeding once at the top, then drawing twice and expecting the second figure to match the first", why: "The generator is a stream: every draw advances it. The second figure gets the NEXT numbers, not the same ones — a reproducibility bug disguised as a seeding habit.", fix: "Create a FRESH default_rng(seed) at the start of each figure's data block, so each figure's stream starts at the same place." },
            { mistake: "Using np.random.seed (the legacy global) in new code", why: "The global function seeds one hidden shared stream that every library also draws from — your 'controlled' random state depends on import order and third-party calls.", fix: "default_rng returns an object you own; pass it explicitly to code that needs randomness (mp-58's statistical animations follow this pattern)." },
            { mistake: "Seeding with the time (default_rng(None)) and calling it reproducible", why: "None means 'ask the operating system for fresh entropy' — the drawn values differ on every run, by design; the seed is the whole contract.", fix: "Pass an explicit integer when the goal is reproducibility; use None only when the goal is genuine unpredictability." },
          ],
          related: [
            { name: "np.testing.assert_allclose", relation: "The verifier of the contract: two seeded runs' arrays assert allclose; an unseeded pair does not." },
            { name: "matplotlib.rcParams", relation: "The other half of reproducibility: style state. Salt and rcParams together make the exported bytes stable." },
            { name: "matplotlib.rc_context", relation: "Pins rcParams for a block without leaking them — the structural twin of a seeded rng scope." },
          ],
          applications: [
            "Documented synthetic datasets: seeded noise with the seed recorded in the code, so every learner and every CI run sees identical numbers",
            "Reproducible jitter and Monte-Carlo demos where the visual and the printed statistics must match across runs",
            "Test fixtures that need random-looking but stable data",
          ],
          notes: "Generator streams are a property of the numpy version — the same seed gives the same numbers on numpy 2.0.2 everywhere this course runs, including the browser engine (verified).",
        },
        {
          kind: "code",
          title: "Seed discipline: the three facts",
          code: `import numpy as np

rng = np.random.default_rng(2024)
draw_a = rng.normal(21.5, 0.15, 4)

rng2 = np.random.default_rng(2024)
draw_b = rng2.normal(21.5, 0.15, 4)

# a THIRD seeded generator, same seed, same call:
draw_c = np.random.default_rng(2024).normal(21.5, 0.15, 4)

# the SAME generator, drawn AGAIN (stream advanced):
draw_d = rng2.normal(21.5, 0.15, 4)

print("fresh seeded generators agree:", np.allclose(draw_a, draw_b))
print("a third fresh draw also agrees:", np.allclose(draw_a, draw_c))
print("a second draw from ONE generator differs:", not np.allclose(draw_a, draw_d))
print("round to display:", [round(float(v), 3) for v in draw_a])`,
          output: `fresh seeded generators agree: True
a third fresh draw also agrees: True
a second draw from ONE generator differs: True
round to display: [21.654, 21.746, 21.672, 21.354]`,
          explain: [
            "Fresh generator, same seed, same call: identical — this is the reproducibility contract, and it holds in the browser engine too (verified on this build).",
            "The fourth line is the trap: reusing one generator for a second draw gives DIFFERENT numbers because the stream advanced. Each figure gets its own fresh default_rng(seed).",
            "The values printed are the real draws — the same numbers every run of this block produces on numpy 2.0.2, forever.",
          ],
        },
        {
          kind: "heading",
          text: "Style state: reproducible looks",
        },
        {
          kind: "text",
          text: "A figure regenerated under a different style is not the same figure, even with identical data. Part O taught the styling machinery (rcParams, rc, rc_context, rcdefaults, style.use, style.context — their cards live there); reproducibility adds the discipline: styles belong in a context (or in a project style file loaded at startup), never set-and-forgotten in a notebook cell. Here is the isolation check, plus what a style actually changes — read from rcParams, not from a screenshot.",
        },
        {
          kind: "plotDemo",
          title: "Same chart, two styles",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {"Colombo": [231, 248, 240, 265, 282, 271, 296, 312]}

def read_style_facts():
    return {"axes facecolor": matplotlib.rcParams["axes.facecolor"],
            "grid on by default": matplotlib.rcParams["axes.grid"]}

facts_default = read_style_facts()
with matplotlib.style.context("seaborn-v0_8"):
    facts_styled = read_style_facts()
facts_after = read_style_facts()

fig, (ax_default, ax_styled) = plt.subplots(1, 2, figsize=(10, 4))
for ax, style_name in ((ax_default, "default"), (ax_styled, "seaborn-v0_8")):
    with matplotlib.style.context(style_name):
        ax.plot(WEEKS, ORDERS["Colombo"], marker="o")
        ax.set_title(style_name)
        ax.set_xlabel("Week")
        ax.grid(True)

print("default :", facts_default)
print("styled  :", facts_styled)
print("context restored afterwards:", facts_after == facts_default)
fig.suptitle("One dataset, two styles, zero leakage")`,
          figureNote:
            "Left panel: matplotlib's default look — white axes background, the familiar blue line color. Right panel: the seaborn-v0_8 style — a light grey-blue axes facecolor (#EAEAF2) behind a calmer blue line. Same data, same marker, same grid call; only style state differs. The printed facts are read from rcParams inside and outside the style context, proving the context restored the default afterwards — the third panel of this demo is the absence of a third surprise.",
          output: `default : {'axes facecolor': 'white', 'grid on by default': False}
styled  : {'axes facecolor': '#EAEAF2', 'grid on by default': True}
context restored afterwards: True`,
        },
        {
          kind: "heading",
          text: "Notebooks: state, order, and the Restart test",
        },
        {
          kind: "text",
          text: "The notebook is the best exploratory environment in data work and the worst default production environment, for one structural reason: its state is the SUM of every cell you ever ran, in whatever order you ran them. A chart in cell 40 can silently depend on a variable renamed in cell 3, a style set in a cell you deleted, and three figures still sitting in pyplot's registry from an experiment you abandoned. None of that is visible in the saved notebook. This course cannot run Jupyter in the browser sandbox — so this section teaches the notebook contract as code that IS testable headless: the hygiene patterns that make a notebook's cells behave like fresh processes.",
        },
        {
          kind: "code",
          title: "The notebook hygiene contract, testable headless",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

# Cell 1 of any analysis notebook — the reset cell.
plt.close("all")                       # drop every figure from earlier runs
matplotlib.rcdefaults()                # undo any style a deleted cell set
rng = np.random.default_rng(2024)      # fresh, documented seed for this notebook

print("registry clean:", plt.get_fignums() == [])
print("style at defaults:", matplotlib.rcParams["axes.facecolor"] == "white")

# Cell 2 — data with documented provenance and a FRESH generator:
WEEKS = np.arange(1, 9)
noise = np.random.default_rng(2024).normal(0, 4, 8)
orders = np.array([231, 248, 240, 265, 282, 271, 296, 312]) + noise

# Cell 3 — the figure, built through the styled context only:
with matplotlib.style.context("seaborn-v0_8"):
    fig, ax = plt.subplots(figsize=(6, 4))
    ax.plot(WEEKS, orders, marker="o", label="Colombo + noise")
    ax.set_title("Notebook cell 3")
    ax.legend()

print("figure in registry:", plt.get_fignums())
print("style survived the context exit:",
      matplotlib.rcParams["axes.facecolor"] == "white")
print("seeded values (identical every run):",
      [round(float(v), 3) for v in orders])
plt.close(fig)
print("registry clean again:", plt.get_fignums() == [])`,
          output: `registry clean: True
style at defaults: True
figure in registry: [1]
style survived the context exit: True
seeded values (identical every run): [235.115, 254.568, 244.587, 261.107, 276.429, 271.269, 299.445, 314.037]
registry clean again: True`,
          explain: [
            "The reset cell does in one line what 'Restart & Run All' does brutally: kills stale figures, stale style, stale streams. A notebook whose cells each assume this state is a notebook that regenerates.",
            "The data cell creates its own generator instead of reaching for a shared one — the 'fresh rng per figure' rule from the card, applied.",
            "The final print is the acceptance test: run the whole notebook top to bottom on a fresh kernel, and the registry must end empty. If it does not, some cell is leaking figures — find it before it finds you.",
          ],
        },
        {
          kind: "table",
          title: "The notebook failure modes and their one-line cures",
          headers: ["Failure mode", "What it looks like", "The cure"],
          rows: [
            ["Hidden state", "Cell 40's chart is right, the saved notebook is wrong, and nobody can say why", "Reset cell at the top: plt.close('all') + rcdefaults"],
            ["Out-of-order execution", "You ran cell 9 before cell 4; the numbers now depend on your afternoon", "Restart & Run All before sharing — the acceptance test, not an option"],
            ["Style leakage", "One experimental style call and every later figure is grey for no visible reason", "Style in a context (style.context / rc_context); never bare use() in a cell"],
            ["Stream confusion", "The 'same' random data differs between runs because one shared rng advanced", "Fresh default_rng(seed) per data block, seed written in the cell"],
            ["Registry bloat", "Memory grows over a long session; get_fignums() lists dozens", "close(fig) after export; the reset cell on every re-run"],
            ["Inline auto-display masking", "The cell LOOKS saved because the figure rendered inline — but savefig was never run", "Export explicitly; treat the inline image as a preview, not the artifact"],
          ],
        },
        {
          kind: "heading",
          text: "Version pinning: the last guard",
        },
        {
          kind: "text",
          text: "Everything above assumes the environment itself is stable. The professional workflow pins it: a requirements file (or lockfile) records matplotlib==3.8.4, numpy==2.0.2 and friends, and the pipeline's first act is to VERIFY the promise it stands on. The check is two lines of real code — and it fails loudly on the day a colleague helpfully upgrades the environment.",
        },
        {
          kind: "code",
          title: "The environment guard",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

# The pinned environment this course verifies against:
PINNED = {"matplotlib": "3.8.4", "numpy": "2.0.2"}

print("matplotlib:", matplotlib.__version__, "| pinned:", PINNED["matplotlib"],
      "| match:", matplotlib.__version__ == PINNED["matplotlib"])
print("numpy     :", np.__version__, "| pinned:", PINNED["numpy"],
      "| match:", np.__version__ == PINNED["numpy"])

# Style availability guard: the workflow degrades honestly, never crashes blindly.
needed = "seaborn-v0_8"
print("style available:", needed in plt.style.available,
      "| fallback would be: default")`,
          output: `matplotlib: 3.8.4 | pinned: 3.8.4 | match: True
numpy     : 2.0.2 | pinned: 2.0.2 | match: True
style available: True | fallback would be: default`,
          explain: [
            "The guard prints the real version objects against the pinned strings — this is the check a pipeline asserts on, and the fact a worklog records.",
            "The style guard is the graceful-degradation pattern: check availability, fall back to a documented default, and say which one you used.",
            "Version equality matters exactly because of this part's earlier claims: seeded streams and export bytes are properties OF a build — pin the build, then trust the recipe.",
          ],
        },
        {
          kind: "tryIt",
          title: "Make the export reproducible",
          task: "The starter exports the same figure twice as SVG and compares the bytes — and the comparison FAILS, because both nondeterminism sources are still live. Apply the recipe from this lesson: fix the random element ids with the rcParams salt, suppress the date with the savefig metadata parameter, and re-run. The final print must report identical bytes. (Read the two marked TODO lines; each fix is one argument or one rcParams assignment.)",
          code: `import io

import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {"Jaffna": [94, 99, 97, 106, 112, 109, 117, 121]}

# TODO 1: set the rcParams key that stabilizes SVG element ids
# TODO 2: pass the metadata argument that suppresses the export date

fig, ax = plt.subplots(figsize=(6, 4))
ax.plot(WEEKS, ORDERS["Jaffna"], marker="o", label="Jaffna")
ax.set_title("Reproducibility drill")
ax.legend()

buf_a, buf_b = io.BytesIO(), io.BytesIO()
fig.savefig(buf_a, format="svg")
fig.savefig(buf_b, format="svg")

a, b = buf_a.getvalue(), buf_b.getvalue()
print("identical bytes:", a == b)
print("no timestamp inside:", b"<dc:date>" not in a)
plt.close(fig)`,
        },
        {
          kind: "callout",
          tone: "tip",
          title: "The reproducibility checklist",
          text: "Data: fresh default_rng(seed) per figure, seed written where the data is made. Style: a context or a project style file — never a bare set-and-forget. Export: svg.hashsalt set once at startup, metadata Date suppressed at every save (PNG needs nothing). Environment: versions pinned and asserted at pipeline start. Notebook: a reset cell at the top, Restart & Run All before anyone else sees it. Five habits, one property: run it again, get the same file.",
        },
      ],
      terms: [
        { term: "export determinism", definition: "The property that exporting the same figure in the same process yields identical bytes — the portable layer of reproducibility, below data and structure." },
        { term: "svg.hashsalt", definition: "The rcParam that replaces per-export random SVG element ids with ids derived from a fixed string, stabilizing the file's bytes." },
        { term: "metadata Date suppression", definition: "Passing metadata={'Date': None} to savefig so the SVG writer omits the creation timestamp — the other measured nondeterminism source on this build." },
        { term: "seeded Generator", definition: "A numpy default_rng(seed) object whose entire stream is determined by its seed; fresh per figure so streams never advance into the wrong chart." },
        { term: "Restart & Run All", definition: "The notebook acceptance test: a fresh kernel executing the saved notebook top to bottom must produce the same outputs — the only honest definition of 'the notebook works'." },
      ],
      mistakes: [
        {
          mistake: "Calling an export reproducible without ever comparing two exports",
          why: "On this build the SVG default embeds a timestamp AND random ids — both invisible until a byte comparison fails, which is exactly the comparison nobody runs.",
          fix: "Make the comparison the test: export twice, assert equal bytes. If it fails, the diff tells you which source is still live.",
        },
        {
          mistake: "Fixing the hashsalt and declaring victory",
          why: "The ids stabilize but the dc:date timestamp still changes every export; a one-source fix leaves the file non-identical and the claim false.",
          fix: "Fix both sources — rcParams salt plus metadata={'Date': None} — then re-run the byte comparison to green before making any claim.",
        },
        {
          mistake: "Seeding once at the top of a notebook and drawing in many cells",
          why: "One shared generator is a stream: cells run in different order (or re-run alone) advance it differently, so 'the same' cell produces different data depending on your afternoon.",
          fix: "A fresh default_rng(seed) inside each data cell — order-independence by construction, and the seed travels with the data it made.",
        },
        {
          mistake: "Assuming PNG needs the same treatment as SVG",
          why: "Blind cargo-culting: on this build PNG is byte-deterministic by default, and the recipe you add does nothing except imply a false model of the danger.",
          fix: "Measure, then fix: the two-export comparison tells you which format needs which treatment — folklore is not a dependency.",
        },
      ],
      takeaways: [
        "'The same figure' has three layers — numbers, structure, bytes — and each layer needs its own guarantee.",
        "SVG exports on this build carry two nondeterminism sources: a dc:date timestamp and random element ids; PNG is deterministic by default.",
        "The reproducible SVG recipe is two lines: a fixed svg.hashsalt at startup, metadata={'Date': None} at every save — verified by comparing real bytes.",
        "Random data is reproducible only through fresh seeded generators: default_rng(seed) per figure, seed written at the data's creation.",
        "A notebook regenerates when its cells behave like fresh processes: reset cell at top, styles in contexts, Restart & Run All as the acceptance test.",
      ],
      quiz: [
        {
          id: "mp-72-q1",
          prompt: "Two SVG exports of the same figure differ. You set svg.hashsalt to a fixed string and compare again — they STILL differ. What is the remaining source on this build?",
          options: [
            { text: "The embedded dc:date creation timestamp, written at save time — suppressed only by metadata={'Date': None} on the savefig call.", correct: true, feedback: "Correct — two sources, two fixes; the salt addresses the random element ids and nothing else. The timestamp needs the metadata argument." },
            { text: "The PNG preview matplotlib embeds in every SVG.", correct: false, feedback: "SVG output here is pure vector geometry — no PNG island unless you rasterize an artist deliberately (mp-67)." },
            { text: "The font cache being rebuilt between exports.", correct: false, feedback: "Font caching affects first-import latency, not per-export bytes; the two exports in one process share one resolved font set." },
            { text: "Nothing — after the salt the files must be identical, so the comparison code is broken.", correct: false, feedback: "Tempting, but the measured fact disagrees: with salt alone the only remaining diff line is the dc:date. Verify with a diff before blaming the test." },
          ],
          explanation: "Reproducibility fixes are per-source: hash the ids, suppress the date. Neither covers the other.",
        },
        {
          id: "mp-72-q2",
          prompt: "A notebook cell creates np.random.default_rng(2024), draws noise for figure A, then draws again for figure B. The notebook re-runs top to bottom. What must you change so figure B's data is also stable across full re-runs?",
          options: [
            { text: "Nothing needs changing — the seed pins the stream, so both draws are already identical every re-run.", correct: false, feedback: "The seed pins the stream's START; the second draw receives the NEXT numbers, which are equally deterministic — but they belong to the second draw's position, not to figure B's contract. Re-running alone (cell 5 without cell 4) changes what B gets — that is the instability." },
            { text: "Draw all random data once at the top of the notebook in a fixed order and never again.", correct: false, feedback: "Deterministic for top-to-bottom runs, but it re-couples every figure to the whole notebook's execution order — run cell B alone and its data is gone." },
            { text: "Seed with the current time so each run is unique but documented.", correct: false, feedback: "That maximizes irreproducibility — the exact opposite of the contract the seed exists to provide." },
            { text: "Give figure B its own fresh default_rng with a documented seed, so each figure's data depends only on its own cell.", correct: true, feedback: "Correct — fresh generator per figure: every cell then regenerates its data from its own seed regardless of execution order, which is the notebook's real enemy." },
          ],
          explanation: "The stream advances: reproducible data comes from fresh seeded generators, not from one shared one.",
        },
        {
          id: "mp-72-q3",
          prompt: "Which statement about this build's export determinism is TRUE as verified in this lesson?",
          options: [
            { text: "Neither format is deterministic without the full recipe.", correct: false, feedback: "PNG passed the two-export comparison with zero ceremony on this build — applying the SVG recipe to PNG is folklore." },
            { text: "Both PNG and SVG are byte-deterministic by default on modern matplotlib.", correct: false, feedback: "Measured false: two SVG exports differ on the default path — the timestamp and the ids are real." },
            { text: "PNG is byte-deterministic by default; SVG needs salt plus Date suppression; and both claims hold within one build — cross-build byte equality was never claimed.", correct: true, feedback: "Correct — the three-part honesty: format-specific defaults, a two-fix recipe for SVG, and the cross-build boundary from mp-71's rule." },
            { text: "SVG determinism requires disabling the Agg backend.", correct: false, feedback: "The backend rasterizes PNG; the SVG writer is a separate path — determinism there is a metadata and id question, not a backend question." },
          ],
          explanation: "Measure per format, fix per source, and scope every byte claim to the build that produced it.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-73
    {
      slug: "mp-73",
      title: "The End-to-End Workflow",
      minutes: 35,
      summary:
        "Chaining the whole part into one pipeline a report can be built from: load and validate the raw ledger, clean it honestly, plot through the tested function, run the quality checks, export byte-reproducibly, and certify every claim from real objects and real bytes.",
      kind: "coding",
      objectives: [
        "Assemble the five-stage chart pipeline — load, validate and clean, plot through a reusable function, test, export with certification — as separable, individually checkable stages",
        "Validate raw data before plotting: reject non-finite and non-physical values with a mask whose drop count is reported, never silently",
        "Run a quality-control suite against the report figure inside the pipeline, and gate the export on its verdict",
        "Export with the reproducible recipe and verify the artifact from its own bytes: format signature, metadata state, and two-export identity",
        "Print a runtime certification in which every boolean comes from a real object, a real array, or the real export bytes",
        "Describe where the pieces live in a real project (library, tests, build script, style) and what a chart change must pass through review",
      ],
      why: "It is Friday, 4:55 pm, and Durian Delight's weekly report is due. Last month that meant an hour ofCopy-paste panic: find last week's notebook, fix the path, hope the axes still autoscale, export by hand, rename the file. This month it means running one script, because the whole part you just finished exists to make that possible: the plotting lives in a function (mp-70), the function's contract is enforced by tests (mp-71), the export is byte-reproducible (mp-72) — and this lesson is the script that chains them. The pipeline is built on the one ingredient professionals refuse to live without: honest validation. The raw ledger this week arrives with two planted defects — a negative returns entry and a missing reading — and the pipeline's first job is to catch them, report exactly what was dropped, and proceed on clean data. The final job is a certification printed from the pipeline's own artifacts: how many rows survived, what the chart contains, what the suite said, and what the exported bytes prove about themselves. Nothing in that printout is a promise; everything is a measurement.",
      blocks: [
        {
          kind: "text",
          text: "A workflow is not a vibe — it is an order of operations with a gate between each stage. This lesson builds one pipeline, start to finish, on the part's spine dataset with two deliberate defects planted in the raw copy. Five stages: load, validate and clean, plot, test, export and certify. Each stage is a function, each hands the next exactly what it promised, and the pipeline refuses to continue past a stage whose checks fail.",
        },
        {
          kind: "heading",
          text: "Stage one and two: load, then refuse bad data politely",
        },
        {
          kind: "text",
          text: "The raw ledger: Colombo's eight weeks, with week 3 recorded as -12 (a returns entry the scanner stored with the wrong sign) and week 5 missing (a failed scan written as NaN). Real pipelines meet both weekly. The honest response is a mask — keep finite, positive readings — plus a REPORT of what was dropped, because a cleaning step that silently deletes data is how a report lies.",
        },
        {
          kind: "code",
          title: "Load, validate, clean — and say what you dropped",
          code: `import numpy as np

# Durian Delight raw weekly ledger, Colombo — synthetic, documented.
# Two planted defects this run: week 3 = -12 (a returns entry, wrong
# sign in the scanner export) and week 5 = NaN (a failed scan).
def load_raw_ledger():
    return np.array([231, 248, -12, 265, np.nan, 282, 271, 296], dtype=float)

def validate_and_clean(raw):
    """Return (weeks, orders) for readings that are finite and positive.

    The drop count is part of the contract: cleaning must be audible.
    """
    weeks = np.arange(1, raw.size + 1)
    mask = np.isfinite(raw) & (raw > 0)
    dropped = int(raw.size - mask.sum())
    if dropped > 2:
        raise ValueError(f"ledger quality collapsed: {dropped} bad readings")
    return weeks[mask], raw[mask], dropped

raw = load_raw_ledger()
weeks, orders, dropped = validate_and_clean(raw)

print("raw readings:", raw.size, "| dropped:", dropped,
      "| kept:", orders.size)
print("weeks kept :", weeks.tolist())
print("orders kept:", [int(v) for v in orders])
print("clean array is finite and positive:",
      bool(np.all(np.isfinite(orders)) and np.all(orders > 0)))
print("total / mean / peak:", int(orders.sum()),
      round(float(orders.mean()), 3), int(orders.max()))`,
          output: `raw readings: 8 | dropped: 2 | kept: 6
weeks kept : [1, 2, 4, 6, 7, 8]
orders kept: [231, 248, 265, 282, 271, 296]
clean array is finite and positive: True
total / mean / peak: 1593 265.5 296`,
          explain: [
            "The mask keeps exactly six readings: finite AND positive — the two defects (one negative, one NaN) fail different clauses of the same honest test.",
            "The drop count is printed, not buried: a reader of the report can ask 'where did week 3 go?' and the pipeline has an answer on record.",
            "The guard clause (raise above 2 drops) is the difference between a pipeline that cleans data and one that hides a broken scanner — at some point, bad data is a HEADLINE, not a filter.",
          ],
        },
        {
          kind: "heading",
          text: "Stage three: plot through the tested function",
        },
        {
          kind: "text",
          text: "The pipeline does not plot 'a chart' — it calls plot_city_orders, the function mp-70 built and mp-71 tested. That is the entire point of having it: the pipeline inherits the ax contract, the label contract and the style forwarding without repeating a line of them. The pipeline's own job is context: the title, the annotation of the dropped weeks, the export.",
        },
        {
          kind: "code",
          title: "The report figure, assembled from tested parts",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS_ALL = np.arange(1, 9)
RAW = np.array([231, 248, -12, 265, np.nan, 282, 271, 296], dtype=float)

def plot_city_orders(weeks, orders, city, ax=None, color="#0ea5e9", **style):
    if ax is None:
        fig, ax = plt.subplots(figsize=(6, 4))
    else:
        fig = ax.figure
    line, = ax.plot(weeks, orders, marker="o", color=color, label=city, **style)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    return fig, line

mask = np.isfinite(RAW) & (RAW > 0)
weeks, orders = WEEKS_ALL[mask], RAW[mask]

fig, ax = plt.subplots(figsize=(6.5, 4.2), dpi=100)
fig, line = plot_city_orders(weeks, orders, "Colombo", ax=ax)
ax.set_title("Colombo weekly orders — validated run")
ax.legend(loc="upper left", fontsize=9)

# The pipeline's context layer: show what validation removed.
dropped_weeks = WEEKS_ALL[~mask].tolist()
ax.annotate("dropped: " + ", ".join(f"wk {w}" for w in dropped_weeks),
            xy=(0.98, 0.03), xycoords="axes fraction", ha="right",
            fontsize=8, color="0.35")

print("figure built through the tested function:",
      len(ax.lines) == 1 and line.get_label() == "Colombo")
print("annotation names the dropped weeks:", dropped_weeks)
print("y view covers the kept data:",
      ax.get_ylim()[1] >= float(orders.max()))`,
          output: `figure built through the tested function: True
annotation names the dropped weeks: [3, 5]
y view covers the kept data: True`,
          explain: [
            "Every structural fact printed comes from the objects: one line, labeled Colombo, view covering the data — the mp-71 assertions, now living inside the pipeline as informal stage checks.",
            "The dropped-weeks annotation is the audible-cleaning principle made visible: the report itself says what the pipeline removed.",
            "The pipeline set the title (context) and the annotation (context); the function set labels and the artist (meaning) — the mp-70 split, unchanged under pressure.",
          ],
        },
        {
          kind: "plotDoc",
          name: "FigureCanvasBase.draw",
          purpose: "Render the figure NOW: settle limits, transforms and cached measurements before anything reads pixel-space facts.",
          signature: "draw()",
          purposeDetail:
            "Draw is the moment the figure's lazy bookkeeping becomes real: autoscale resolves, tick locators and formatters materialize their labels, the renderer is created, and every cached pixel-space measurement (window extents, tight bboxes, display-coordinate transforms) becomes valid. Headless, draw is what savefig does internally before writing. In a pipeline, calling it explicitly is the settle-then-measure discipline: read your QC facts AFTER draw, and event-driven code (mp-59's picks, mp-60's widgets) requires it before the first event is delivered — stale transforms break delivery. It is also the honest boundary between the cheap object-model questions (answerable before draw) and the pixel questions (answerable only after).",
          params: [],
          returns: { type: "None", description: "Renders onto the canvas in place. No return value; the effects are the settled transforms and the canvas's renderer, plus the rendered buffer (print_png/buffer_rgba on Agg canvases)." },
          example: `import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(4, 3), dpi=100)
ax.plot([0, 10], [0, 10])

# Pixel-space facts are settled by an explicit draw:
fig.canvas.draw()
bbox = ax.get_window_extent()

print("canvas pixels: 400 x 300")
print("axes box is inside the canvas:",
      0 <= bbox.x0 and bbox.x1 <= 400 and 0 <= bbox.y0 and bbox.y1 <= 300)
print("axes box has real pixel extent:",
      bbox.width > 0 and bbox.height > 0)
print("tick labels materialized:",
      sum(1 for t in ax.get_xticklabels() if t.get_text()) >= 2)`,
          exampleOutput: `canvas pixels: 400 x 300
axes box is inside the canvas: True
axes box has real pixel extent: True
tick labels materialized: True`,
          commonMistakes: [
            { mistake: "Reading pixel-space measurements before the first draw", why: "Window extents and display transforms are cached values; before the first draw the renderer may not exist and cached numbers can be stale after limit changes — the QC check then verifies a ghost.", fix: "fig.canvas.draw() first, then measure: settle, then read. The object-model questions (labels, counts, data) never needed the draw." },
            { mistake: "Calling draw in a loop 'to be safe'", why: "Every draw re-renders the whole figure; in an update loop this multiplies cost for zero benefit — mp-57's blitting and draw_idle exist precisely for repeated rendering.", fix: "Draw once to settle; for later updates use fig.canvas.draw_idle() (mp-61) or the blit discipline (mp-57)." },
            { mistake: "Expecting draw to display a window", why: "On the Agg backend draw renders to a buffer, not a screen; no window ever appears, headless or in the browser engine.", fix: "Display is plt.show()'s job (and only in a desktop backend); the pipeline's artifacts come from savefig, which performs its own draw." },
          ],
          related: [
            { name: "FigureCanvasBase.draw_idle", relation: "The deferred sibling — schedules a draw before the next paint; the update-loop idiom (mp-61, mp-69)." },
            { name: "Figure.savefig", relation: "Export path; it draws internally, so an explicit draw before savefig is for MEASUREMENT, not for the file." },
            { name: "Figure.get_tightbbox", relation: "The measurement that most needs a settled renderer — sizing for export (mp-64) reads it after a draw." },
          ],
          applications: [
            "QC gates that assert pixel-space facts (extents, coverage in display coordinates) before export",
            "Event-driven figures: the pre-connect draw that makes pick and motion events deliver correctly (mp-59, mp-60)",
            "Reproducible measurement: settle once, then read every cached fact in one consistent state",
          ],
          notes: "On Agg (headless and the browser engine alike) draw renders into a buffer; there is never a window. savefig performs its own draw, so the explicit call matters only when the pipeline READS before exporting.",
        },
        {
          kind: "heading",
          text: "Stage four: the quality gate",
        },
        {
          kind: "text",
          text: "The pipeline's tests are mp-71's tests, aimed at the pipeline's own promises: the cleaned data is sane, the figure carries what the report claims, the view covers the data. The verdict is a single boolean the export stage gates on — and because the suite is unittest, the pipeline can print the honest counts instead of asserting 'trust me'.",
        },
        {
          kind: "code",
          title: "The pipeline's QC suite",
          code: `import io
import unittest

import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS_ALL = np.arange(1, 9)
RAW = np.array([231, 248, -12, 265, np.nan, 282, 271, 296], dtype=float)

def plot_city_orders(weeks, orders, city, ax=None, color="#0ea5e9", **style):
    if ax is None:
        fig, ax = plt.subplots(figsize=(6, 4))
    else:
        fig = ax.figure
    line, = ax.plot(weeks, orders, marker="o", color=color, label=city, **style)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    return fig, line

class TestFridayReport(unittest.TestCase):
    def setUp(self):
        mask = np.isfinite(RAW) & (RAW > 0)
        self.weeks, self.orders = WEEKS_ALL[mask], RAW[mask]
        self.fig, self.ax = plt.subplots(figsize=(6.5, 4.2))
        self.fig, self.line = plot_city_orders(
            self.weeks, self.orders, "Colombo", ax=self.ax)

    def tearDown(self):
        plt.close(self.fig)

    def test_clean_data_is_sane(self):
        self.assertEqual(self.orders.size, RAW.size - 2)
        self.assertTrue(np.all(np.isfinite(self.orders)))
        self.assertTrue(np.all(self.orders > 0))

    def test_figure_carries_the_report(self):
        self.assertEqual(len(self.ax.lines), 1)
        self.assertEqual(self.line.get_label(), "Colombo")
        self.assertEqual(self.ax.get_ylabel(), "Orders")

    def test_view_covers_data(self):
        lo, hi = self.ax.get_ylim()
        self.assertGreaterEqual(hi, float(self.orders.max()))
        self.assertLessEqual(lo, float(self.orders.min()))

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestFridayReport)
verdict = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)
print("QC gate:", verdict.testsRun, "tests,", len(verdict.failures),
      "failures, green:", verdict.wasSuccessful())`,
          output: `QC gate: 3 tests, 0 failures, green: True`,
          explain: [
            "Three tests, three promises: the data is what validation said it is, the figure is what the report claims, the view shows all of it.",
            "The suite reuses the exact mp-71 shape — setUp builds fresh, tearDown closes — because a pipeline's tests have the same enemies as any tests: shared state and leaked figures.",
            "verdict.wasSuccessful() is the gate; the export stage refuses to run when it is False. A pipeline that exports after a red gate is a pipeline that ships known-bad reports.",
          ],
        },
        {
          kind: "heading",
          text: "Stage five: export, then certify from the bytes",
        },
        {
          kind: "text",
          text: "The export is mp-72's recipe, unchanged: the hashsalt set once, the Date suppressed per save. What the pipeline adds is certification — the closing printout in which every claim is a measurement: the suite's counts, the artifact's own signature and metadata state, the two-export identity, and the registry's emptiness after cleanup. This is the part's final discipline: the report does not say 'done'; it proves it.",
        },
        {
          kind: "code",
          title: "The certified export",
          code: `import io
import unittest

import matplotlib
import matplotlib.pyplot as plt
import numpy as np

matplotlib.rcParams["svg.hashsalt"] = "durian-delight"

WEEKS_ALL = np.arange(1, 9)
RAW = np.array([231, 248, -12, 265, np.nan, 282, 271, 296], dtype=float)

def plot_city_orders(weeks, orders, city, ax=None, color="#0ea5e9", **style):
    if ax is None:
        fig, ax = plt.subplots(figsize=(6, 4))
    else:
        fig = ax.figure
    line, = ax.plot(weeks, orders, marker="o", color=color, label=city, **style)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    return fig, line

# Build the report figure.
mask = np.isfinite(RAW) & (RAW > 0)
fig, ax = plt.subplots(figsize=(6.5, 4.2), dpi=100)
fig, line = plot_city_orders(WEEKS_ALL[mask], RAW[mask], "Colombo", ax=ax)
ax.set_title("Colombo weekly orders — certified build")
ax.legend(loc="upper left", fontsize=9)

# Export with the reproducible recipe.
export_a = io.BytesIO()
fig.savefig(export_a, format="svg", metadata={"Date": None})
export_b = io.BytesIO()
fig.savefig(export_b, format="svg", metadata={"Date": None})
a, b = export_a.getvalue(), export_b.getvalue()

# Certification: every line is a measurement, none is a promise.
print("artifact is svg:", a[:5] == b"<?xml")
print("artifact is untimestamped:", b"<dc:date>" not in a)
print("artifact is byte-reproducible:", a == b)
print("figure closed and registry empty:",
      (plt.close(fig), plt.get_fignums() == [])[1])`,
          output: `artifact is svg: True
artifact is untimestamped: True
artifact is byte-reproducible: True
figure closed and registry empty: True`,
          explain: [
            "The certification reads the artifact's own bytes — the XML signature, the absence of the date element, the byte identity of two exports — rather than trusting any flag the code set about itself.",
            "The registry check is the lifecycle discipline from mp-69: a pipeline that ends with figures still registered is a pipeline that leaks across runs.",
            "Every boolean here would survive a skeptical reviewer asking 'show me where that came from' — the bytes, the elements, the registry are all real.",
          ],
        },
        {
          kind: "plotDemo",
          title: "The certified Friday report, end to end",
          code: `import io
import unittest

import matplotlib
import matplotlib.pyplot as plt
import numpy as np

matplotlib.rcParams["svg.hashsalt"] = "durian-delight"

WEEKS_ALL = np.arange(1, 9)
RAW = np.array([231, 248, -12, 265, np.nan, 282, 271, 296], dtype=float)

def plot_city_orders(weeks, orders, city, ax=None, color="#0ea5e9", **style):
    if ax is None:
        fig, ax = plt.subplots(figsize=(6, 4))
    else:
        fig = ax.figure
    line, = ax.plot(weeks, orders, marker="o", color=color, label=city, **style)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    return fig, line

# Stage 1+2: load, validate, clean.
mask = np.isfinite(RAW) & (RAW > 0)
weeks, orders = WEEKS_ALL[mask], RAW[mask]
dropped = int(RAW.size - orders.size)

# Stage 3: plot through the tested function, context added by the pipeline.
fig, ax = plt.subplots(figsize=(6.5, 4.2), dpi=100)
fig, line = plot_city_orders(weeks, orders, "Colombo", ax=ax)
ax.set_title(f"Colombo weekly orders — {orders.size} of {RAW.size} readings kept")
ax.legend(loc="upper left", fontsize=9)
ax.grid(True, alpha=0.3)
ax.annotate("dropped: wk 3 (returns), wk 5 (failed scan)",
            xy=(0.98, 0.03), xycoords="axes fraction", ha="right",
            fontsize=8, color="0.35")

# Stage 4: the quality gate.
class TestReport(unittest.TestCase):
    def setUp(self):
        self.fig, self.ax = plt.subplots()
        self.fig, self.line = plot_city_orders(weeks, orders, "Colombo",
                                               ax=self.ax)
    def tearDown(self):
        plt.close(self.fig)
    def test_data_sane(self):
        self.assertEqual(orders.size, 6)
        self.assertTrue(np.all(orders > 0))
    def test_figure_contract(self):
        self.assertEqual(self.line.get_label(), "Colombo")
        self.assertEqual(len(self.ax.lines), 1)

gate = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(
    unittest.defaultTestLoader.loadTestsFromTestCase(TestReport))

# Stage 5: export with the recipe, certify from the bytes.
buf = io.BytesIO()
fig.savefig(buf, format="svg", metadata={"Date": None})
artifact = buf.getvalue()
plt.close(fig)

print("pipeline: kept", orders.size, "of", RAW.size,
      "readings | dropped", dropped)
print("QC gate green:", gate.wasSuccessful(),
      "|", gate.testsRun, "tests,", len(gate.failures), "failures")
print("artifact:", "svg" if artifact[:5] == b"<?xml" else "?",
      "| untimestamped:", b"<dc:date>" not in artifact,
      "| registry empty:", plt.get_fignums() == [])`,
          figureNote:
            "The finished report: Colombo's six validated readings as blue points joined by a line, the legend upper-left, and the small grey annotation at bottom-right recording exactly what validation dropped (week 3's returns entry, week 5's failed scan) — audible cleaning, visible. The title states the honest count ('6 of 8 readings kept'). The printed lines are the pipeline's own certification: the gate's verdict, the artifact's format and metadata state, and the empty figure registry at exit.",
          output: `pipeline: kept 6 of 8 readings | dropped 2
QC gate green: True | 2 tests, 0 failures
artifact: svg | untimestamped: True | registry empty: True`,
        },
        {
          kind: "heading",
          text: "Where the pieces live in a real project",
        },
        {
          kind: "text",
          text: "In this course everything runs in one block, but a real project separates the stages into files — and the separation is the workflow's bones. The layout below is the smallest honest shape; every file maps to a stage you can now write, and every change to a chart flows through the same three doors: the library, its tests, the build script.",
        },
        {
          kind: "table",
          title: "The chart project's smallest honest layout",
          headers: ["File", "Stage", "What lives there"],
          rows: [
            ["charts.py", "Plot", "plot_city_orders and its siblings — the ax contract, the label contract, the defaults. No saving, no printing."],
            ["data.py", "Load + clean", "load_raw_ledger, validate_and_clean — provenance comments, the mask, the drop report."],
            ["tests/test_charts.py", "Test", "The unittest suites of mp-71 — one TestCase per chart function; run by CI and by the build."],
            ["build_report.py", "Assemble", "The pipeline of this lesson: clean, plot, gate on tests, export, certify, close."],
            ["styles/durian.mplstyle", "Style", "The project style file (Part O's format) — one source of truth for the look, loaded at startup."],
            ["requirements.txt", "Pin", "matplotlib==3.8.4, numpy==2.0.2 — the build's version guard asserts this file is what actually installed."],
          ],
        },
        {
          kind: "text",
          text: "The review discipline follows from the layout: a chart change arrives as a diff to charts.py WITH a matching diff to tests/test_charts.py (mp-71's red-green), a style change arrives as a diff to the style file (never a bare rcParams line in a cell, mp-72), and a data change arrives as a diff to data.py with the provenance comment updated. The reviewer's three questions — does the test cover it, is the seed written down, is the export still byte-identical — are answerable from the diff alone. That is what 'charts as code' buys: reviewability. A picture can be looked at; a pipeline can be read.",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "The pipeline's definition of done",
          text: "A build is done when: the data's drop count is printed; the QC gate ran green BEFORE the export; the artifact's own bytes prove its format, its untimestamped state and its two-export identity; the registry is empty at exit; and every boolean in the certification traces to a real object, array or byte sequence. A build that cannot print those five lines is not done — it is merely rendered.",
        },
        {
          kind: "tryIt",
          title: "Extend the pipeline to a second city",
          task: "The starter runs the five-stage pipeline for Colombo. Extend it: Kandy's raw ledger (below) has ONE defect — a duplicate week recorded twice at index 5 (the mask below drops non-positive and non-finite; you must ALSO drop the duplicate). Build Kandy's certified report on its cleaned data. The final prints must show: Kandy kept 7 of 9 raw entries, the QC gate green, the artifact certified, and the registry empty.",
          code: `import io

import matplotlib
import matplotlib.pyplot as plt
import numpy as np

matplotlib.rcParams["svg.hashsalt"] = "durian-delight"

def plot_city_orders(weeks, orders, city, ax=None, color="#0ea5e9", **style):
    if ax is None:
        fig, ax = plt.subplots(figsize=(6, 4))
    else:
        fig = ax.figure
    line, = ax.plot(weeks, orders, marker="o", color=color, label=city, **style)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    return fig, line

# Kandy raw ledger — synthetic, documented.
# One defect: week 5 scanned TWICE (duplicate reading at index 5).
KANDY_RAW = np.array([122, 131, 128, 140, 149, 149, 145, 158, 163],
                     dtype=float)
KANDY_WEEKS = np.array([1, 2, 3, 4, 5, 5, 6, 7, 8])

# TODO 1: clean — finite, positive, AND deduplicated weeks
# (hint: np.unique keeps first occurrence; build the keep-mask yourself)

# TODO 2: plot through plot_city_orders, add the pipeline's context
# (title with the kept count, legend)

# TODO 3: export with the recipe and certify from the bytes
fig, ax = plt.subplots(figsize=(6.5, 4.2), dpi=100)
fig, line = plot_city_orders(KANDY_WEEKS, KANDY_RAW, "Kandy", ax=ax)
ax.set_title("Kandy — starter (still unclean)")
ax.legend(loc="upper left", fontsize=9)
buf = io.BytesIO()
fig.savefig(buf, format="svg", metadata={"Date": None})
artifact = buf.getvalue()
plt.close(fig)

print("kept: TODO of", KANDY_RAW.size, "raw entries")
print("artifact svg, untimestamped:",
      artifact[:5] == b"<?xml", b"<dc:date>" not in artifact)
print("registry empty:", plt.get_fignums() == [])`,
        },
      ],
      terms: [
        { term: "pipeline stage", definition: "One separable, individually checkable step of the workflow (load, clean, plot, test, export) that hands the next stage exactly what it promised." },
        { term: "audible cleaning", definition: "Data validation that reports what it dropped — the mask, the count, the annotation — instead of silently filtering; the difference between cleaning and hiding." },
        { term: "quality gate", definition: "The test suite verdict (wasSuccessful) that the export stage refuses to proceed past — the pipeline's refusal to ship a report whose checks failed." },
        { term: "runtime certification", definition: "The closing printout whose every boolean is measured from real objects, real arrays or the artifact's own bytes — never from a flag the code set about itself." },
        { term: "reviewability", definition: "The property that a chart change arrives as diffs to library, tests and style files, so a reviewer can answer the coverage, provenance and reproducibility questions from the diff alone." },
      ],
      mistakes: [
        {
          mistake: "Plotting the raw array and 'cleaning' the axis limits instead",
          why: "A negative entry silently drags the y range or clips the view — the report shows a plausible chart built on data that includes a wrong-sign returns entry, which is a lie with good kerning.",
          fix: "Validate before plotting: mask non-finite and non-physical values, report the drop count, and annotate what was removed on the figure itself.",
        },
        {
          mistake: "Exporting before the QC gate runs",
          why: "The artifact ships with whatever state the figure reached; a red test discovered afterwards is a postmortem, not a gate.",
          fix: "Order the stages: build, gate on the suite's verdict, export only on green — the pipeline's refusal is the feature.",
        },
        {
          mistake: "Certifying with self-set flags ('exported_ok = True')",
          why: "A boolean you assigned is a claim about your intentions; it survives every bug in the pipeline because nothing checks it.",
          fix: "Certify from the artifact: read the signature from the bytes, search for the date element, compare two real exports, count the registry — every line a measurement.",
        },
        {
          mistake: "Leaving the report figure registered at pipeline exit",
          why: "The Friday script runs 52 times a year; each run that leaks a figure leaves the long-running process heavier (mp-69's leak, now scheduled weekly).",
          fix: "close the figure after export and certify the registry is empty — the last line of the pipeline is a cleanup check, not a farewell.",
        },
      ],
      takeaways: [
        "The workflow is five gated stages — load, validate and clean, plot through the tested function, test, export — and each stage hands the next a promise it can check.",
        "Cleaning must be audible: the drop count printed, the removed weeks annotated — a silent filter is how a report lies.",
        "The QC gate runs BEFORE the export: a pipeline that ships after a red gate is shipping known-bad reports.",
        "Certification is measured, never asserted: the artifact's bytes prove its format, its untimestamped state and its reproducibility; the registry proves the cleanup.",
        "Charts as code means reviewable changes: library diff with test diff, style as a file, provenance comments in the data loader — the picture is the output, the pipeline is the product.",
      ],
      quiz: [
        {
          id: "mp-73-q1",
          prompt: "Where in the pipeline does the validation stage belong, and why there specifically?",
          options: [
            { text: "Inside the plotting function, so each chart cleans its own input.", correct: false, feedback: "That hides the cleaning inside the meaning-layer function and forces every chart to re-implement 'valid' — the mp-70 single-responsibility rule broken at the worst place." },
            { text: "First after loading, before any plotting — because every later stage (the chart, the tests, the export) must inherit clean data rather than each deciding for itself what 'bad' means.", correct: true, feedback: "Correct — validation is a gate, not a filter scattered through the stages; one mask, one definition of bad, one audible drop count." },
            { text: "After the export, comparing the artifact against the raw data.", correct: false, feedback: "The artifact is downstream of every decision; validating it against raw data discovers the negative entry only after the wrong report exists." },
            { text: "In the test suite only — tests are where data quality belongs.", correct: false, feedback: "Tests VERIFY the pipeline's promises, including that validation ran; they are the gate, not the cleaning itself — the mask must execute in the pipeline stage." },
          ],
          explanation: "One validation stage, one mask, one drop report — everything downstream inherits the truth.",
        },
        {
          id: "mp-73-q2",
          prompt: "The certification prints 'artifact is byte-reproducible: True'. Which implementation of that line is honest, per this part's rules?",
          options: [
            { text: "A module-level flag reproducible = True set right after savefig returns.", correct: false, feedback: "A self-set flag certifies your intentions, not your bytes — it would stay True through every bug that broke the recipe." },
            { text: "Export the SAME figure twice with the reproducible recipe and compare the two real byte sequences for equality.", correct: true, feedback: "Correct — the only honest source is the artifact itself: two exports of one figure, compared; the boolean is a measurement of real bytes." },
            { text: "Comparing this export's md5 to a hash hard-coded from an earlier run.", correct: false, feedback: "That pins one build's bytes into the code — legitimate inside a pipeline that owns its environment, but as a course-portable claim it violates the cross-build honesty rule." },
            { text: "Checking the file exists and is non-empty.", correct: false, feedback: "Existence proves an export happened; reproducibility is a stronger property and needs the two-export comparison to claim it." },
          ],
          explanation: "Certification means measured: the bytes compare themselves, the registry counts itself, the suite reports itself.",
        },
        {
          id: "mp-73-q3",
          prompt: "A reviewer opens a pull request changing a chart's color scheme. According to this lesson's layout, what should the diff contain?",
          options: [
            { text: "Nothing — colors are cosmetic and outside review.", correct: false, feedback: "Colors carry data meaning (Part D's colormap and colorblind lessons); a chart's look is exactly the kind of decision review exists to check." },
            { text: "Edited color literals inside charts.py, one per function.", correct: false, feedback: "Scattered literals mean the next style change edits the same values in a dozen places — the copy-paste drift of mp-70, reintroduced through the back door." },
            { text: "A one-line rcParams call at the top of the build script.", correct: false, feedback: "A bare rcParams set is a style with no home: invisible in review, unversioned, and clobbering every later run of the process (mp-72's leakage lesson)." },
            { text: "A change to styles/durian.mplstyle (the project's one source of truth for looks) — and nothing in charts.py, because the chart function never owned the style.", correct: true, feedback: "Correct — style changes arrive as style-file diffs; the library's defaults are untouched, and every chart using the style file changes coherently." },
          ],
          explanation: "The layout is the workflow: style lives in a file, functions in a library, tests beside them — and review reads the diff.",
        },
      ],
    },
  ],
  exercises: [
    // ------------------------------------------------------------ mp-70
    {
      id: "mpq-b1",
      tier: "beginner",
      title: "Extract the function, prove the contract",
      prompt:
        "The starter draws two cities with duplicated copy-paste code (the exact disease mp-70 opens with). Extract ONE plot_city_orders function following the ax contract and the label contract, then call it for Colombo and Kandy on the SAME axes. The prints must prove the contract from the real objects: two line artists, the legend labels in draw order, and the axis labels the function set.",
      hint:
        "The function takes (weeks, orders, city, ax=None), draws ax.plot(..., label=city), sets both axis labels, and returns (fig, line). With an ax given, the figure is ax.figure. Read labels back with ax.get_legend_handles_labels()[1] and ax.get_xlabel()/ax.get_ylabel().",
      starter: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163],
}

fig, ax = plt.subplots()

# TODO: extract the duplicated logic into plot_city_orders,
# then call it once per city on ax

# TODO: print the proof — line count, legend labels, axis labels
plt.close(fig)`,
      solution: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163],
}

def plot_city_orders(weeks, orders, city, ax=None, color="#0ea5e9", **style):
    if ax is None:
        fig, ax = plt.subplots(figsize=(6, 4))
    else:
        fig = ax.figure
    line, = ax.plot(weeks, orders, marker="o", color=color, label=city, **style)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    return fig, line

fig, ax = plt.subplots()
for city in ("Colombo", "Kandy"):
    plot_city_orders(WEEKS, ORDERS[city], city, ax=ax)
ax.legend()

_, labels = ax.get_legend_handles_labels()
print("line artists on the axes:", len(ax.lines))
print("legend labels in draw order:", labels)
print("axis labels the function set:", ax.get_xlabel(), "/", ax.get_ylabel())
plt.close(fig)`,
      expectedOutput: `line artists on the axes: 2
legend labels in draw order: ['Colombo', 'Kandy']
axis labels the function set: Week / Orders`,
      concepts: ["ax contract", "label contract", "extraction"],
    },
    {
      id: "mpq-b2",
      tier: "beginner",
      title: "Both paths of the ax=None pattern",
      prompt:
        "Write plot_city_orders with the optional-axes signature, then exercise BOTH paths: call it composed onto a caller-made 1x2 grid (ax=grid[0]), and call it standalone with no ax. The prints must prove which figure each path used: the composed call adopted the caller's figure, the standalone call made its own, and only the caller's figure holds the grid's two panels.",
      hint:
        "if ax is None: fig, ax = plt.subplots(...) else: fig = ax.figure — and return fig alongside the line. Identity is proven with is: composed_fig is caller_fig is True, standalone_fig is caller_fig is False. len(grid) is 2.",
      starter: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {"Jaffna": [94, 99, 97, 106, 112, 109, 117, 121]}

def plot_city_orders(weeks, orders, city, ax=None, color="#0ea5e9", **style):
    # TODO: the ax contract — adopt the given axes or create a figure
    pass

caller_fig, grid = plt.subplots(1, 2, figsize=(10, 4))

# TODO: one composed call onto grid[0], one standalone call

# TODO: print fig identity facts for both paths
plt.close("all")`,
      solution: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {"Jaffna": [94, 99, 97, 106, 112, 109, 117, 121]}

def plot_city_orders(weeks, orders, city, ax=None, color="#0ea5e9", **style):
    if ax is None:
        fig, ax = plt.subplots(figsize=(6, 4))
    else:
        fig = ax.figure
    line, = ax.plot(weeks, orders, marker="o", color=color, label=city, **style)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    return fig, line

caller_fig, grid = plt.subplots(1, 2, figsize=(10, 4))
composed_fig, l1 = plot_city_orders(WEEKS, ORDERS["Jaffna"], "Jaffna", ax=grid[0])
standalone_fig, l2 = plot_city_orders(WEEKS, ORDERS["Jaffna"], "Jaffna")

print("composed call adopted the caller's figure:", composed_fig is caller_fig)
print("standalone call made its own figure:", standalone_fig is not caller_fig)
print("caller's figure holds the grid panels:", len(grid) == 2)
print("both artists labeled:", l1.get_label(), "/", l2.get_label())
plt.close("all")`,
      expectedOutput: `composed call adopted the caller's figure: True
standalone call made its own figure: True
caller's figure holds the grid panels: True
both artists labeled: Jaffna / Jaffna`,
      concepts: ["ax=None pattern", "figure identity", "composition"],
    },
    // ------------------------------------------------------------ mp-71
    {
      id: "mpq-b3",
      tier: "beginner",
      title: "Property checks, read from the objects",
      prompt:
        "A chart is built for you (two cities on one axes, labeled, axis labels set). Write the checks dictionary with EXACTLY these five property checks, each capable of genuinely failing: one line per city, the legend labels match the cities in draw order, the x label is 'Week', the y label is 'Orders', and the y view covers both cities' maxima. Print each check as PASS/FAIL and the final all-checks verdict.",
      hint:
        "len(ax.lines) counts artists; ax.get_legend_handles_labels()[1] gives labels; ax.get_xlabel()/get_ylabel() give axis text; ax.get_ylim()[1] >= max of both value lists is the coverage property — every value read from the real objects, none eyeballed.",
      starter: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163],
}

fig, ax = plt.subplots()
for city, color in (("Colombo", "#0ea5e9"), ("Kandy", "#b45309")):
    ax.plot(WEEKS, ORDERS[city], marker="o", color=color, label=city)
ax.set_xlabel("Week")
ax.set_ylabel("Orders")
ax.legend()

all_values = ORDERS["Colombo"] + ORDERS["Kandy"]

checks = {
    # TODO: one line per city
    # TODO: legend labels match the cities in draw order
    # TODO: x label is Week
    # TODO: y label is Orders
    # TODO: y view covers both cities' maxima
}

for name, ok in checks.items():
    print(("PASS" if ok else "FAIL"), "-", name)
print("all checks passed:", all(checks.values()))
plt.close(fig)`,
      solution: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163],
}

fig, ax = plt.subplots()
for city, color in (("Colombo", "#0ea5e9"), ("Kandy", "#b45309")):
    ax.plot(WEEKS, ORDERS[city], marker="o", color=color, label=city)
ax.set_xlabel("Week")
ax.set_ylabel("Orders")
ax.legend()

all_values = ORDERS["Colombo"] + ORDERS["Kandy"]

checks = {
    "one line artist per city": len(ax.lines) == 2,
    "legend labels match the cities": ax.get_legend_handles_labels()[1] == ["Colombo", "Kandy"],
    "x label is Week": ax.get_xlabel() == "Week",
    "y label is Orders": ax.get_ylabel() == "Orders",
    "y view covers both cities' maxima": ax.get_ylim()[1] >= max(all_values),
}

for name, ok in checks.items():
    print(("PASS" if ok else "FAIL"), "-", name)
print("all checks passed:", all(checks.values()))
plt.close(fig)`,
      expectedOutput: `PASS - one line artist per city
PASS - legend labels match the cities
PASS - x label is Week
PASS - y label is Orders
PASS - y view covers both cities' maxima
all checks passed: True`,
      concepts: ["property assertions", "artist counting", "coverage checks"],
    },
    // ------------------------------------------------------------ mp-72
    {
      id: "mpq-b4",
      tier: "beginner",
      title: "Seeded data: the three facts",
      prompt:
        "Verify the seeding contract with real draws: create TWO fresh default_rng(7) generators and confirm their normal draws agree element-wise; then draw twice from ONE generator and confirm the second draw differs (the stream advanced); finally print the first draw rounded to 4 decimals so the values themselves are on record. Every boolean must come from comparing the real arrays.",
      hint:
        "np.random.default_rng(7).normal(10, 2, 5) for each fresh generator; np.allclose(a, b) for agreement; not np.allclose for the stream-advance fact; [round(float(v), 4) for v in a] to display.",
      starter: `import numpy as np

# TODO: two fresh seeded generators, same draw — they must agree
# TODO: one generator, drawn twice — the second draw must differ

print("fresh seeded generators agree:", True)      # TODO: real comparison
print("second draw from one generator differs:", True)  # TODO: real comparison
print("draw values:", "TODO")`,
      solution: `import numpy as np

draw_a = np.random.default_rng(7).normal(10, 2, 5)
draw_b = np.random.default_rng(7).normal(10, 2, 5)

rng = np.random.default_rng(7)
first = rng.normal(10, 2, 5)
second = rng.normal(10, 2, 5)

print("fresh seeded generators agree:", np.allclose(draw_a, draw_b))
print("second draw from one generator differs:", not np.allclose(first, second))
print("draw values:", [round(float(v), 4) for v in draw_a])`,
      expectedOutput: `fresh seeded generators agree: True
second draw from one generator differs: True
draw values: [10.0025, 10.5975, 9.4517, 8.2188, 9.0907]`,
      concepts: ["seeding", "Generator stream", "reproducible data"],
    },
    // ------------------------------------------------------------ mp-70
    {
      id: "mpq-i1",
      tier: "intermediate",
      title: "Style forwarding, read back from the artist",
      prompt:
        "Give plot_city_orders the style contract: it owns only the color default and forwards everything else through **style to ax.plot. Call it once with linewidth=0.8, markersize=4 and alpha=0.6, and once with linewidth=3.0, markersize=9. The prints must read the style back from the RETURNED artists — never from the call arguments — and also prove the function's own marker default survived when the caller said nothing about markers.",
      hint:
        "The signature is (weeks, orders, city, ax=None, color='#0ea5e9', **style) and the call is ax.plot(..., marker='o', color=color, label=city, **style). Read back with line.get_linewidth(), get_markersize(), get_alpha() — and get_marker() for the default that survived.",
      starter: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {"Galle": [98, 104, 101, 112, 118, 115, 124, 129]}

def plot_city_orders(weeks, orders, city, ax=None, color="#0ea5e9", **style):
    # TODO: own only the color default; forward the rest via **style
    pass

fig, ax = plt.subplots()

# TODO: two calls with different caller style, read back from artists

plt.close(fig)`,
      solution: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {"Galle": [98, 104, 101, 112, 118, 115, 124, 129]}

def plot_city_orders(weeks, orders, city, ax=None, color="#0ea5e9", **style):
    if ax is None:
        fig, ax = plt.subplots(figsize=(6, 4))
    else:
        fig = ax.figure
    line, = ax.plot(weeks, orders, marker="o", color=color, label=city, **style)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    return fig, line

fig, ax = plt.subplots()
fig, thin = plot_city_orders(WEEKS, ORDERS["Galle"], "Galle", ax=ax,
                             color="#0ea5e9", linewidth=0.8, markersize=4,
                             alpha=0.6)
fig, bold = plot_city_orders([w + 0.15 for w in WEEKS],
                             [v + 6 for v in ORDERS["Galle"]], "Galle shifted",
                             ax=ax, color="#b45309", linewidth=3.0,
                             markersize=9)

print("thin : lw", thin.get_linewidth(), "| ms", thin.get_markersize(),
      "| alpha", thin.get_alpha())
print("bold : lw", bold.get_linewidth(), "| ms", bold.get_markersize(),
      "| alpha", bold.get_alpha())
print("function default marker survived:", thin.get_marker() == "o")
plt.close(fig)`,
      expectedOutput: `thin : lw 0.8 | ms 4.0 | alpha 0.6
bold : lw 3.0 | ms 9.0 | alpha None
function default marker survived: True`,
      concepts: ["kwargs forwarding", "artist read-back", "style contract"],
    },
    // ------------------------------------------------------------ mp-71
    {
      id: "mpq-i2",
      tier: "intermediate",
      title: "A unittest suite for the plot function",
      prompt:
        "Structure mp-71's checks as a real unittest TestCase for plot_city_orders: setUp builds a fresh figure and calls the function onto it, tearDown closes it, and there are exactly three test methods — the artist is labeled with the city, the axis labels are set, and the y view covers the data. Run the suite with TextTestRunner writing to a StringIO, and print the honest summary: tests run, failure count, and the verdict boolean.",
      hint:
        "class TestPlotCityOrders(unittest.TestCase) with setUp creating self.fig/self.ax and calling the function; tearDown calls plt.close(self.fig). Run: unittest.defaultTestLoader.loadTestsFromTestCase(...), then unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite) — print result.testsRun, len(result.failures), result.wasSuccessful().",
      starter: `import io
import unittest

import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {"Kandy": [122, 131, 128, 140, 149, 145, 158, 163]}

def plot_city_orders(weeks, orders, city, ax=None, color="#0ea5e9", **style):
    if ax is None:
        fig, ax = plt.subplots(figsize=(6, 4))
    else:
        fig = ax.figure
    line, = ax.plot(weeks, orders, marker="o", color=color, label=city, **style)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    return fig, line

# TODO: TestPlotCityOrders — setUp, tearDown, three test methods

# TODO: run the suite into a StringIO and print the summary
`,
      solution: `import io
import unittest

import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {"Kandy": [122, 131, 128, 140, 149, 145, 158, 163]}

def plot_city_orders(weeks, orders, city, ax=None, color="#0ea5e9", **style):
    if ax is None:
        fig, ax = plt.subplots(figsize=(6, 4))
    else:
        fig = ax.figure
    line, = ax.plot(weeks, orders, marker="o", color=color, label=city, **style)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    return fig, line

class TestPlotCityOrders(unittest.TestCase):
    def setUp(self):
        self.fig, self.ax = plt.subplots()
        self.fig, self.line = plot_city_orders(
            WEEKS, ORDERS["Kandy"], "Kandy", ax=self.ax)

    def tearDown(self):
        plt.close(self.fig)

    def test_artist_is_labeled_with_city(self):
        self.assertEqual(self.line.get_label(), "Kandy")

    def test_axis_labels_are_set(self):
        self.assertEqual(self.ax.get_xlabel(), "Week")
        self.assertEqual(self.ax.get_ylabel(), "Orders")

    def test_view_covers_data(self):
        lo, hi = self.ax.get_ylim()
        self.assertGreaterEqual(hi, max(ORDERS["Kandy"]))
        self.assertLessEqual(lo, min(ORDERS["Kandy"]))

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestPlotCityOrders)
result = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)
print("tests run:", result.testsRun)
print("failures:", len(result.failures))
print("suite green:", result.wasSuccessful())`,
      expectedOutput: `tests run: 3
failures: 0
suite green: True`,
      concepts: ["unittest", "fixtures", "suite runner"],
    },
    // ------------------------------------------------------------ mp-72
    {
      id: "mpq-i3",
      tier: "intermediate",
      title: "The reproducible export, applied",
      prompt:
        "Take the export recipe from mp-72 and apply it end to end: set the rcParams salt ONCE, build the given figure, then export it as SVG twice with the metadata argument that suppresses the date. Print three facts measured from the real bytes: the two exports are identical, the artifact carries no dc:date element, and — as the control — a PNG export pair is also identical (PNG needs no recipe on this build).",
      hint:
        "matplotlib.rcParams['svg.hashsalt'] = 'your-salt' once at the top; fig.savefig(buf, format='svg', metadata={'Date': None}) for both SVG exports; compare buf_a.getvalue() == buf_b.getvalue(); search for b'<dc:date>' with the not-in operator.",
      starter: `import io

import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {"Colombo": [231, 248, 240, 265, 282, 271, 296, 312]}

# TODO: the one-time rcParams salt

fig, ax = plt.subplots(figsize=(6, 4), dpi=100)
ax.plot(WEEKS, ORDERS["Colombo"], marker="o", color="#0ea5e9", label="Colombo")
ax.set_title("Reproducible export drill")
ax.legend()

# TODO: export SVG twice with the recipe, PNG twice as control

print("svg exports identical:", True)       # TODO: real comparison
print("no timestamp inside:", True)         # TODO: real search
print("png control also identical:", True)  # TODO: real comparison
plt.close(fig)`,
      solution: `import io

import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {"Colombo": [231, 248, 240, 265, 282, 271, 296, 312]}

matplotlib.rcParams["svg.hashsalt"] = "durian-delight"

fig, ax = plt.subplots(figsize=(6, 4), dpi=100)
ax.plot(WEEKS, ORDERS["Colombo"], marker="o", color="#0ea5e9", label="Colombo")
ax.set_title("Reproducible export drill")
ax.legend()

svg_a, svg_b = io.BytesIO(), io.BytesIO()
fig.savefig(svg_a, format="svg", metadata={"Date": None})
fig.savefig(svg_b, format="svg", metadata={"Date": None})

png_a, png_b = io.BytesIO(), io.BytesIO()
fig.savefig(png_a, format="png", dpi=100)
fig.savefig(png_b, format="png", dpi=100)

print("svg exports identical:", svg_a.getvalue() == svg_b.getvalue())
print("no timestamp inside:", b"<dc:date>" not in svg_a.getvalue())
print("png control also identical:", png_a.getvalue() == png_b.getvalue())
plt.close(fig)`,
      expectedOutput: `svg exports identical: True
no timestamp inside: True
png control also identical: True`,
      concepts: ["export determinism", "hashsalt", "metadata Date"],
    },
    // ------------------------------------------------------------ mp-71
    {
      id: "mpq-i4",
      tier: "intermediate",
      title: "Numeric assertions on the pipeline",
      prompt:
        "The pipeline computes Galle's week-over-week growth (each week minus the previous). Compute it yourself, then verify it two ways: assert_allclose against the hand-computed expected values for the first three transitions, and assert the whole array's length is one less than the data. Print your own one-line summaries for each passing assertion (never the assertion's failure text) plus the computed values rounded to 2 decimals.",
      hint:
        "Growth is [round(b - a, 1) for a, b in zip(values[:-1], values[1:])]. np.testing.assert_allclose(computed[:3], expected[:3]) passes silently — print your own line afterwards. len(computed) == len(values) - 1 is the length check.",
      starter: `import numpy as np

GALLE = [98, 104, 101, 112, 118, 115, 124, 129]
EXPECTED_FIRST_THREE = [6, -3, 11]

# TODO: compute the full growth array

# TODO: assert_allclose on the first three transitions

# TODO: assert the length property

print("first three transitions verified: TODO")
print("length is n-1: TODO")
print("growth:", "TODO")`,
      solution: `import numpy as np

GALLE = [98, 104, 101, 112, 118, 115, 124, 129]
EXPECTED_FIRST_THREE = [6, -3, 11]

growth = np.array([b - a for a, b in zip(GALLE[:-1], GALLE[1:])])

np.testing.assert_allclose(growth[:3], EXPECTED_FIRST_THREE)
assert len(growth) == len(GALLE) - 1

print("first three transitions verified: True")
print("length is n-1:", len(growth) == len(GALLE) - 1)
print("growth:", [round(float(v), 2) for v in growth])`,
      expectedOutput: `first three transitions verified: True
length is n-1: True
growth: [6.0, -3.0, 11.0, 6.0, -3.0, 9.0, 5.0]`,
      concepts: ["assert_allclose", "numeric checks", "tolerance"],
    },
    // ------------------------------------------------------------ mp-71
    {
      id: "mpq-a1",
      tier: "advanced",
      title: "Red, then green: catch the style-eating bug",
      prompt:
        "The starter's buggy function DECLARES markersize but never forwards it, so the caller's markersize=5 never reaches the artist. Write a TestCase with one test that catches the bug (assert the returned artist's marker size is 5), run it, and print the honest red state: tests run, failures, verdict, and the LAST line of the failure text (the diagnosis). Then write the fixed function (drop the stolen parameter, forward via **style), call it, and print the artist's actual marker size to prove green.",
      hint:
        "The diagnosis is result.failures[0][1].strip().splitlines()[-1]. The fix removes markersize from the signature entirely so **style carries it to ax.plot. Default marker size on this build is 6.0, so the failing line names 6.0 versus 5.",
      starter: `import io
import unittest

import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {"Jaffna": [94, 99, 97, 106, 112, 109, 117, 121]}

def plot_city_orders_buggy(weeks, orders, city, ax=None, markersize=None, **style):
    if ax is None:
        fig, ax = plt.subplots()
    else:
        fig = ax.figure
    line, = ax.plot(weeks, orders, marker="o", label=city, **style)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    return fig, line

# TODO: one TestCase, one test that asserts get_markersize() == 5

# TODO: run it, print the red state including the diagnosis line

# TODO: the fixed function, called with markersize=5, print the green proof
`,
      solution: `import io
import unittest

import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {"Jaffna": [94, 99, 97, 106, 112, 109, 117, 121]}

def plot_city_orders_buggy(weeks, orders, city, ax=None, markersize=None, **style):
    if ax is None:
        fig, ax = plt.subplots()
    else:
        fig = ax.figure
    line, = ax.plot(weeks, orders, marker="o", label=city, **style)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    return fig, line

class TestStyleForwarding(unittest.TestCase):
    def setUp(self):
        self.fig, self.ax = plt.subplots()
        self.fig, self.line = plot_city_orders_buggy(
            WEEKS, ORDERS["Jaffna"], "Jaffna", ax=self.ax, markersize=5)

    def tearDown(self):
        plt.close(self.fig)

    def test_caller_markersize_reaches_artist(self):
        self.assertEqual(self.line.get_markersize(), 5)

suite = unittest.defaultTestLoader.loadTestsFromTestCase(TestStyleForwarding)
red = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(suite)
print("red: tests", red.testsRun, "| failures", len(red.failures),
      "| green:", red.wasSuccessful())
print("diagnosis:", red.failures[0][1].strip().splitlines()[-1])

def plot_city_orders_fixed(weeks, orders, city, ax=None, color="#0ea5e9", **style):
    if ax is None:
        fig, ax = plt.subplots()
    else:
        fig = ax.figure
    line, = ax.plot(weeks, orders, marker="o", color=color, label=city, **style)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    return fig, line

fig, ax = plt.subplots()
fig, line = plot_city_orders_fixed(WEEKS, ORDERS["Jaffna"], "Jaffna",
                                   ax=ax, markersize=5)
print("green: fixed function marker size:", line.get_markersize())
plt.close(fig)`,
      expectedOutput: `red: tests 1 | failures 1 | green: False
diagnosis: AssertionError: 6.0 != 5
green: fixed function marker size: 5.0`,
      concepts: ["red-green cycle", "failure diagnosis", "style contract"],
    },
    // ------------------------------------------------------------ mp-72
    {
      id: "mpq-a2",
      tier: "advanced",
      title: "The full determinism audit",
      prompt:
        "Run the complete determinism audit from mp-72 on the given figure and print the five-line verdict, every line a real measurement: PNG twice — identical; SVG default twice — differ; the default SVG carries a dc:date; SVG with the salt set but Date live — still differ; SVG with the FULL recipe (salt plus Date suppression) — identical and untimestamped. The audit must end by restoring nothing it did not change (the rcParams salt may stay) and closing the figure.",
      hint:
        "Three export configurations: (1) plain format='png' twice; (2) plain format='svg' twice — check b'<dc:date>' in the bytes; (3) rcParams['svg.hashsalt'] set first, format='svg' twice with metadata={'Date': None} on both. Compare with ==, search with the in / not in operators.",
      starter: `import io

import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163],
}

fig, ax = plt.subplots(figsize=(6.5, 4.2), dpi=100)
for city, color in (("Colombo", "#0ea5e9"), ("Kandy", "#b45309")):
    ax.plot(WEEKS, ORDERS[city], marker="o", color=color, label=city)
ax.set_title("Determinism audit")
ax.legend()

# TODO: the five-line verdict, each line a real measurement

plt.close(fig)`,
      solution: `import io

import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 9)
ORDERS = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163],
}

fig, ax = plt.subplots(figsize=(6.5, 4.2), dpi=100)
for city, color in (("Colombo", "#0ea5e9"), ("Kandy", "#b45309")):
    ax.plot(WEEKS, ORDERS[city], marker="o", color=color, label=city)
ax.set_title("Determinism audit")
ax.legend()

def export(fmt, **kw):
    buf = io.BytesIO()
    fig.savefig(buf, format=fmt, **kw)
    return buf.getvalue()

png_a, png_b = export("png", dpi=100), export("png", dpi=100)
svg_a, svg_b = export("svg"), export("svg")

matplotlib.rcParams["svg.hashsalt"] = "audit-salt"
svg_r_a = export("svg", metadata={"Date": None})
svg_r_b = export("svg", metadata={"Date": None})

print("1. PNG twice, identical:", png_a == png_b)
print("2. SVG default twice, identical:", svg_a == svg_b)
print("3. default SVG carries a timestamp:", b"<dc:date>" in svg_a)
print("4. salt alone would still differ (Date live):", export("svg") != export("svg"))
print("5. full recipe, identical and untimestamped:",
      svg_r_a == svg_r_b and b"<dc:date>" not in svg_r_a)
plt.close(fig)`,
      expectedOutput: `1. PNG twice, identical: True
2. SVG default twice, identical: False
3. default SVG carries a timestamp: True
4. salt alone would still differ (Date live): True
5. full recipe, identical and untimestamped: True`,
      concepts: ["determinism audit", "per-source fixes", "byte comparison"],
    },
    // ------------------------------------------------------------ mp-73
    {
      id: "mpq-a3",
      tier: "advanced",
      title: "Audible cleaning of a three-defect ledger",
      prompt:
        "The raw ledger below carries THREE defects: a wrong-sign returns entry (-12), a failed scan (NaN), and a duplicate week (week 5 recorded twice — keep the FIRST occurrence). Build the keep-mask yourself (finite, positive, and no repeated week numbers), then print the audible report: raw count, dropped count, kept count, the kept weeks and orders, and two sanity booleans — the kept array is entirely finite and positive, and no week appears twice. No silent filtering: every number printed comes from the real arrays.",
      hint:
        "Track seen weeks with a set while looping over indices; only a KEPT reading registers its week, so the NaN never claims week 5. The mask combines that with np.isfinite(raw) & (raw > 0). Expect 7 of 9 kept: the -12 and the NaN drop, and the second week-5 reading survives as the first VALID week 5 — the data decides.",
      starter: `import numpy as np

# Kandy raw ledger — synthetic, documented.
# Three defects: wk3 = -12 (returns, wrong sign), wk5 = NaN (failed scan),
# and week 5 scanned twice (duplicate at index 4 — keep the FIRST).
RAW = np.array([122, 131, -12, 140, np.nan, 140, 145, 158, 163], dtype=float)
WEEKS = np.array([1, 2, 3, 4, 5, 5, 6, 7, 8])

# TODO: the keep-mask — finite, positive, no duplicate weeks

# TODO: the audible report — raw / dropped / kept, values, sanity booleans
`,
      solution: `import numpy as np

RAW = np.array([122, 131, -12, 140, np.nan, 140, 145, 158, 163], dtype=float)
WEEKS = np.array([1, 2, 3, 4, 5, 5, 6, 7, 8])

seen = set()
mask = np.zeros(RAW.size, dtype=bool)
for i in range(RAW.size):
    keep = np.isfinite(RAW[i]) and RAW[i] > 0 and WEEKS[i] not in seen
    mask[i] = keep
    if keep:
        seen.add(int(WEEKS[i]))

weeks, orders = WEEKS[mask], RAW[mask]

print("raw entries:", RAW.size, "| dropped:", int(RAW.size - orders.size),
      "| kept:", orders.size)
print("weeks kept :", weeks.tolist())
print("orders kept:", [int(v) for v in orders])
print("kept array is finite and positive:",
      bool(np.all(np.isfinite(orders)) and np.all(orders > 0)))
print("no week appears twice:", len(set(weeks.tolist())) == weeks.size)`,
      expectedOutput: `raw entries: 9 | dropped: 2 | kept: 7
weeks kept : [1, 2, 4, 5, 6, 7, 8]
orders kept: [122, 131, 140, 140, 145, 158, 163]
kept array is finite and positive: True
no week appears twice: True`,
      concepts: ["audible cleaning", "deduplication", "data validation"],
    },
    // ------------------------------------------------------------ mp-73
    {
      id: "mpq-a4",
      tier: "advanced",
      title: "The gated mini-pipeline, certified",
      prompt:
        "Chain all five stages on Jaffna's raw ledger (one defect: a failed scan at week 6, recorded as NaN): clean audibly, plot through plot_city_orders, gate on a three-test unittest suite (data sane, artist labeled, view covers), export with the full reproducible recipe, and print the certification — every boolean measured: kept counts, the gate's verdict and counts, the artifact's SVG signature and untimestamped state, two-export byte identity, and the empty registry after cleanup. The export must only happen after the gate is green.",
      hint:
        "Reuse the shapes from mp-73 exactly: mask = np.isfinite(RAW) & (RAW > 0); the TestCase builds its own fresh figure in setUp and closes it in tearDown; the runner goes to io.StringIO; rcParams['svg.hashsalt'] set once; savefig(..., format='svg', metadata={'Date': None}) twice; plt.close(fig) then check plt.get_fignums() == [].",
      starter: `import io
import unittest

import matplotlib
import matplotlib.pyplot as plt
import numpy as np

# TODO: the one-time salt

# Jaffna raw ledger — synthetic, documented. One defect: week 6 = NaN.
RAW = np.array([94, 99, 97, 106, np.nan, 109, 117, 121], dtype=float)
WEEKS_ALL = np.arange(1, 9)

def plot_city_orders(weeks, orders, city, ax=None, color="#0ea5e9", **style):
    if ax is None:
        fig, ax = plt.subplots(figsize=(6, 4))
    else:
        fig = ax.figure
    line, = ax.plot(weeks, orders, marker="o", color=color, label=city, **style)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    return fig, line

# TODO 1: clean audibly (finite AND positive)
# TODO 2: plot through the function, context from the pipeline
# TODO 3: the QC suite — three tests, gate the export on green
# TODO 4: export twice with the recipe, certify from the bytes,
#         close, and print the empty-registry fact
`,
      solution: `import io
import unittest

import matplotlib
import matplotlib.pyplot as plt
import numpy as np

matplotlib.rcParams["svg.hashsalt"] = "durian-delight"

RAW = np.array([94, 99, 97, 106, np.nan, 109, 117, 121], dtype=float)
WEEKS_ALL = np.arange(1, 9)

def plot_city_orders(weeks, orders, city, ax=None, color="#0ea5e9", **style):
    if ax is None:
        fig, ax = plt.subplots(figsize=(6, 4))
    else:
        fig = ax.figure
    line, = ax.plot(weeks, orders, marker="o", color=color, label=city, **style)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    return fig, line

# Stage 1+2: load, validate, clean — audibly.
mask = np.isfinite(RAW) & (RAW > 0)
weeks, orders = WEEKS_ALL[mask], RAW[mask]
dropped = int(RAW.size - orders.size)

# Stage 4 first (the gate must exist before the export):
class TestGated(unittest.TestCase):
    def setUp(self):
        self.fig, self.ax = plt.subplots()
        self.fig, self.line = plot_city_orders(weeks, orders, "Jaffna",
                                               ax=self.ax)
    def tearDown(self):
        plt.close(self.fig)
    def test_data_sane(self):
        self.assertEqual(orders.size, 7)
        self.assertTrue(np.all(orders > 0))
    def test_artist_labeled(self):
        self.assertEqual(self.line.get_label(), "Jaffna")
    def test_view_covers_data(self):
        self.assertGreaterEqual(self.ax.get_ylim()[1], float(orders.max()))

gate = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(
    unittest.defaultTestLoader.loadTestsFromTestCase(TestGated))

# Stage 3: plot the report; stage 5: export only on green.
fig, ax = plt.subplots(figsize=(6.5, 4.2), dpi=100)
fig, line = plot_city_orders(weeks, orders, "Jaffna", ax=ax)
ax.set_title(f"Jaffna weekly orders — {orders.size} of {RAW.size} kept")
ax.legend(loc="upper left", fontsize=9)

if gate.wasSuccessful():
    buf_a, buf_b = io.BytesIO(), io.BytesIO()
    fig.savefig(buf_a, format="svg", metadata={"Date": None})
    fig.savefig(buf_b, format="svg", metadata={"Date": None})
    a, b = buf_a.getvalue(), buf_b.getvalue()
else:
    a = b = b""
plt.close(fig)

print("pipeline: kept", orders.size, "of", RAW.size, "| dropped", dropped)
print("gate:", gate.testsRun, "tests,", len(gate.failures),
      "failures, green:", gate.wasSuccessful())
print("artifact svg:", a[:5] == b"<?xml",
      "| untimestamped:", b"<dc:date>" not in a)
print("byte-reproducible:", a == b)
print("registry empty:", plt.get_fignums() == [])`,
      expectedOutput: `pipeline: kept 7 of 8 | dropped 1
gate: 3 tests, 0 failures, green: True
artifact svg: True | untimestamped: True
byte-reproducible: True
registry empty: True`,
      concepts: ["pipeline stages", "quality gate", "runtime certification"],
    },
  ],
  assessment: [
    {
      id: "mpq-as-1",
      prompt:
        "A reusable plot function is called with ax=grid[3] — a panel of a 2x2 grid the CALLER made. Which statement describes what the function must do under the ax contract?",
      options: [
        { text: "Refuse the ax argument: reusable functions must always create and own their figure.", correct: false, feedback: "A function that always owns its figure cannot be composed into grids or tested on disposable axes — the optional ax is the composition hook." },
        { text: "Create a fresh figure anyway, because every plot needs its own canvas, and copy the panel into it.", correct: false, feedback: "That is the bug the contract exists to kill: the drawing lands on a figure nobody renders and the grid panel stays empty." },
        { text: "Draw on grid[3] but return plt.gcf(), since the current figure is always the right one.", correct: false, feedback: "Global state answers 'whatever was last created', which under composition is precisely not guaranteed to be the caller's grid — the function returns ax.figure instead." },
        { text: "Draw on grid[3], return that axes' own figure (ax.figure), and create no figure of its own — the caller's grid stays the one canvas.", correct: true, feedback: "Correct — the contract: adopt the given axes, never create, and hand back the figure the drawing actually landed on." },
      ],
      explanation: "The ax contract is one sentence: draw where you are told, create only when nobody told you, and return the figure you actually drew on.",
    },
    {
      id: "mpq-as-2",
      prompt:
        "A team's new chart function draws three series with ax.plot but never passes label=. The caller adds ax.legend() and gets an empty box. What is the correct diagnosis and fix?",
      options: [
        { text: "Diagnosis: legend needs a draw first. Fix: call fig.canvas.draw() before ax.legend().", correct: false, feedback: "Legend assembly reads artist labels directly; the empty box means the labels were never set, not that rendering lagged." },
        { text: "Diagnosis: unlabeled artists are invisible to legend assembly. Fix: the function labels each artist from its own data — the label contract — so any caller's legend works.", correct: true, feedback: "Correct — ax.legend() gathers exactly what get_legend_handles_labels() finds, and an artist without a label is on neither list." },
        { text: "Diagnosis: matplotlib limits legends to two series. Fix: plot the third series on a twin axes.", correct: false, feedback: "No such limit — legends assemble any number of labeled artists; the twin-axes pattern exists for different scales, not legend capacity." },
        { text: "Diagnosis: the caller must pass the labels. Fix: ax.legend(['a', 'b', 'c']) at the call site.", correct: false, feedback: "It 'works', but it moves the function's knowledge into every caller — the exact hard-coding drift the label contract exists to prevent; label at creation, from the data." },
      ],
      explanation: "Whoever creates the artist labels it, from the data — then every caller's ax.legend() is correct with zero knowledge of what was drawn.",
    },
    {
      id: "mpq-as-3",
      prompt:
        "Which of these test assertions for a line chart is written in the portable, per-this-part style that survives legitimate change?",
      options: [
        { text: "lo, hi = ax.get_ylim(); assert hi >= max(data) and lo <= min(data) — the view covers the data, whatever the margins.", correct: true, feedback: "Correct — a property assertion: it fails when the axis stops covering the data and passes when the data legitimately grows." },
        { text: "assert ax.get_ylim() == (0.0, 327.6) — exact pinned limits, strongest possible check.", correct: false, feedback: "It pins a COMPUTED autoscale margin: fails on week nine's data, fails under another style — a test that fights change gets deleted." },
        { text: "assert len(plt.get_fignums()) >= 1 — at least one figure exists somewhere.", correct: false, feedback: "Vacuously true in almost every run (and about the SESSION, not the chart) — a check that cannot fail protects nothing." },
        { text: "assert str(type(ax.lines[0])) == \"<class 'matplotlib.lines.Line2D'>\"", correct: false, feedback: "The type check is stable but tests nothing about the chart's promise; asserting the count of artists and their labels is the same cost with real coverage." },
      ],
      explanation: "Property assertions outlive pinned ones: cover, contain, count — relationships the chart must keep, not numbers it happened to compute once.",
    },
    {
      id: "mpq-as-4",
      prompt:
        "A suite goes red: test_caller_markersize_reaches_artist fails with 'AssertionError: 6.0 != 5'. The function under test declares markersize=None and never forwards it. What does this part's red-green discipline demand?",
      options: [
        { text: "Rewrite the test to print both values and manually compare them each run.", correct: false, feedback: "Prints assert nothing; the runner counts assertions. A manual comparison is no comparison." },
        { text: "Fix the TEST: assert 6.0 instead, since that is what the artist actually carries.", correct: false, feedback: "That mirrors the bug into the spec — the suite goes green while the caller's style decision stays swallowed. Suites rot exactly this way." },
        { text: "Delete the test: style forwarding is cosmetic and not worth a red build.", correct: false, feedback: "The contract being broken is real (caller style silently discarded); the honest options are fix the code or consciously change the contract and say so in review." },
        { text: "Fix the CODE: remove the stolen parameter so **style forwards markersize to the plot call; the test stays exactly as written.", correct: true, feedback: "Correct — the failure line names the regression (default 6 arrived, caller asked for 5); the code broke the style contract, so the code changes." },
      ],
      explanation: "When the code is wrong, fix the code. A test is edited only when the contract itself deliberately changed — and the change is named in review.",
    },
    {
      id: "mpq-as-5",
      prompt:
        "Your pipeline's SVG export must be byte-reproducible on this build. You already set matplotlib.rcParams['svg.hashsalt'] to a fixed project string. What else is required, and why?",
      options: [
        { text: "dpi=100 on every savefig — SVG resolution changes the bytes.", correct: false, feedback: "SVG is vector geometry; dpi affects raster formats and figure sizing, not the presence of a timestamp in the XML." },
        { text: "Nothing else — the salt alone makes SVG exports identical.", correct: false, feedback: "Measured false in mp-72: with salt only, the remaining diff between two exports is exactly the dc:date line." },
        { text: "metadata={'Date': None} on every savefig — the SVG writer otherwise embeds a dc:date creation timestamp that changes each export.", correct: true, feedback: "Correct — two sources, two fixes: the salt stabilizes element ids, the metadata argument removes the timestamp; both are required for byte-identity." },
        { text: "plt.close(fig) between the two exports — open figures add timestamps.", correct: false, feedback: "Registry state is a memory concern (mp-69), not an export-determinism source; the timestamp comes from the writer's metadata, written while the figure is perfectly alive." },
      ],
      explanation: "The recipe is two lines and only two lines: a fixed hashsalt at startup, Date suppression at every save — verified by comparing real bytes.",
    },
    {
      id: "mpq-as-6",
      prompt:
        "A colleague seeds ONE default_rng(42) at the top of a notebook and draws noise in three different cells. The notebook runs top to bottom identically twice. Why is this still the wrong pattern?",
      options: [
        { text: "Because each figure's data should come from its own fresh seeded generator — the shared stream makes every cell's values depend on execution order, so running one cell alone changes its data.", correct: true, feedback: "Correct — the stream advances; top-to-bottom determinism is the weakest guarantee a notebook offers, and per-cell fresh generators restore order-independence." },
        { text: "Because default_rng is deprecated and should be replaced with np.random.seed.", correct: false, feedback: "The reverse: the legacy global seed is the deprecated pattern — it seeds a hidden shared stream that even third-party libraries draw from." },
        { text: "Because seeds must be prime numbers to give good streams.", correct: false, feedback: "Seed choice affects which stream you get, not its quality contract; any fixed integer is fully deterministic." },
        { text: "It is not wrong — a single seeded generator is exactly the recommended pattern.", correct: false, feedback: "It is deterministic for one specific execution order only; the notebook's real enemy is order dependence, which fresh per-cell generators eliminate." },
      ],
      explanation: "Fresh generator per figure: each cell's data depends only on its own seed, whatever order the afternoon took.",
    },
    {
      id: "mpq-as-7",
      prompt:
        "A teammate says the shared analysis notebook 'works'. What does this part accept as the definition of that word?",
      options: [
        { text: "The last cell executed without an exception.", correct: false, feedback: "The classic false positive: the last cell can succeed on state that exists only on your machine's current kernel." },
        { text: "Restart & Run All on a fresh kernel reproduces every output — hidden state, execution order and leaked figures are all excluded by that one test.", correct: true, feedback: "Correct — the acceptance test: a fresh kernel executing the saved notebook top to bottom. Everything else is 'it worked that afternoon'." },
        { text: "The figures rendered inline, so they are saved.", correct: false, feedback: "Inline display is a preview, not an artifact — mp-72's table: the export must be explicit or the 'saved' figure exists only in memory." },
        { text: "The notebook file is committed to git.", correct: false, feedback: "Committing stores code and stale outputs, not reproducibility — a committed notebook with hidden-state outputs is the failure mode in archived form." },
      ],
      explanation: "One test decides it: fresh kernel, top to bottom, same outputs. The reset cell and per-cell seeds are how a notebook passes it.",
    },
    {
      id: "mpq-as-8",
      prompt:
        "A pipeline prints its final certification. Which line, as implemented, actually certifies that the exported artifact is reproducible?",
      options: [
        { text: "print(len(artifact), 'bytes') — the size is the fingerprint.", correct: false, feedback: "The length is a build property (mp-71's rule) and equality-of-length is not identity; reproducibility needs the two-export comparison." },
        { text: "print('reproducible:', True) executed after savefig returns.", correct: false, feedback: "A self-set flag certifies intent, not bytes — it stays True through every bug that could break the recipe." },
        { text: "Exporting the SAME figure twice with the reproducible recipe and printing first_bytes == second_bytes.", correct: true, feedback: "Correct — the comparison of two real exports is the only honest source for that claim; the boolean is measured from the artifact itself." },
        { text: "Checking the file exists on disk after the run.", correct: false, feedback: "Existence proves an export happened, not that it would happen identically again — a weaker claim wearing the same word." },
      ],
      explanation: "Certification is measured, never asserted: two exports, one comparison — and the bytes testify for themselves.",
    },
  ],
  project: {
    title: "The Certified Chart Library",
    brief:
      "Durian Delight's Friday report stops being a notebook and becomes a LIBRARY: one tested, reusable plotting module the whole stand can call. You will build the module's heart — plot_city_orders under the full mp-70 contract — and prove it the way this part has taught: a unittest suite that checks the data, the artists and the labels; a reproducible SVG export carrying the mp-72 recipe; and a runtime certification whose every boolean comes from the real test runner, the real artists and the real export bytes. The input is the documented Colombo ledger with two planted defects (a wrong-sign returns entry and a failed scan) — your pipeline must clean it audibly, plot through the tested function, gate the export on the suite's verdict, and finish with an empty figure registry. Nothing in the certification may come from a flag you set yourself.",
    requirements: [
      "Define plot_city_orders with the full contract: optional ax (adopt or create), city-derived artist label, axis labels set inside, color default owned, all other style forwarded through **style",
      "Validate the documented Colombo ledger (two planted defects: -12 at week 3, NaN at week 5) with a finite-and-positive mask, and report the drop count — never silently",
      "Write a unittest TestCase with at least four tests covering the data (finite, positive, correct count), the artist (label, count, style forwarding) and the view (coverage), with setUp/tearDown keeping fixtures fresh and the registry clean",
      "Run the suite through TextTestRunner into a StringIO and gate the export on wasSuccessful() — the artifact is produced only on green",
      "Export the report as SVG with the full reproducible recipe (rcParams salt once, metadata Date suppression) and verify the artifact from its own bytes: XML signature, no dc:date element, two-export identity",
      "Print a runtime certification of at least seven facts, every one measured from real arrays, real artists, the real suite result or the real bytes — none from self-set flags",
      "Close every figure the build made and certify the pyplot registry is empty at exit",
    ],
    steps: [
      "Read the ledger and its provenance comment; write the mask (finite AND positive) and print the audible report — raw count, dropped count, kept weeks and orders",
      "Write plot_city_orders under the full contract and call it for the cleaned Colombo data on a caller-made figure; verify the returned artist's label and the axis labels from the objects",
      "Write the TestCase: setUp builds a fresh figure and calls the function, tearDown closes it; add the data tests, the artist tests and the view-coverage test",
      "Run the suite into a StringIO; print the honest counts (tests, failures, verdict) and store the verdict — this is the gate",
      "Set the rcParams salt once; build the final report figure with the pipeline's context (title with the kept count, legend, dropped-weeks annotation)",
      "If the gate is green: export the figure twice with the recipe, keep both byte sequences, close the figure; if red, export nothing and print the failure state",
      "Print the certification: drop counts, the suite's counts and verdict, the artifact's signature and untimestamped state, the two-export identity, and the empty registry — then read it as a skeptic and confirm every line traces to a real source",
    ],
    starter: `# THE CERTIFIED CHART LIBRARY — starter
#
# Dataset provenance (document, never modify):
#   Durian Delight weekly orders, Colombo — synthetic, hand-authored.
#   Two planted defects this run: week 3 = -12 (a returns entry stored
#   with the wrong sign) and week 5 = NaN (a failed scan).

import io
import unittest

import matplotlib
import matplotlib.pyplot as plt
import numpy as np

RAW = np.array([231, 248, -12, 265, np.nan, 282, 271, 296], dtype=float)
WEEKS_ALL = np.arange(1, 9)

# TODO 1: the keep-mask and the audible report

# TODO 2: plot_city_orders under the full contract
def plot_city_orders(weeks, orders, city, ax=None, color="#0ea5e9", **style):
    pass

# TODO 3: the TestCase — setUp, tearDown, at least four tests

# TODO 4: run the suite, print the counts, keep the verdict as the gate

# TODO 5: the one-time salt, the report figure, the gated export
#         (twice, with the recipe), the cleanup

# TODO 6: the certification — at least seven measured facts

# A placeholder so the starter runs and renders:
mask = np.isfinite(RAW) & (RAW > 0)
fig, ax = plt.subplots(figsize=(6.5, 4.2), dpi=100)
ax.plot(WEEKS_ALL[mask], RAW[mask], marker="o", color="#0ea5e9")
ax.set_title("Starter: the library begins")
print("starter placeholder — the library goes here")
plt.close(fig)
`,
    concepts: [
      "reusable plotting functions",
      "automated plot testing",
      "reproducible export",
      "audible data validation",
      "runtime certification",
    ],
    extension:
      "Add a second chart function, plot_city_growth (week-over-week deltas as a bar chart with a zero reference line), and extend the certification: a SECOND TestCase for the new function, a combined two-suite gate, and a growth-specific measured fact (the tallest positive bar's week read back from the patches, not from the input array). The library now has two tested charts and one gate that refuses to export either on red.",
    solution: `# THE CERTIFIED CHART LIBRARY — worked solution
#
# Dataset provenance (document, never modify):
#   Durian Delight weekly orders, Colombo — synthetic, hand-authored.
#   Two planted defects this run: week 3 = -12 (a returns entry stored
#   with the wrong sign) and week 5 = NaN (a failed scan).

import io
import unittest

import matplotlib
import matplotlib.pyplot as plt
import numpy as np

RAW = np.array([231, 248, -12, 265, np.nan, 282, 271, 296], dtype=float)
WEEKS_ALL = np.arange(1, 9)

# Stage 1+2: the mask and the audible report.
mask = np.isfinite(RAW) & (RAW > 0)
weeks, orders = WEEKS_ALL[mask], RAW[mask]
dropped = int(RAW.size - orders.size)

def plot_city_orders(weeks, orders, city, ax=None, color="#0ea5e9", **style):
    """Plot one city's weekly orders under the full mp-70 contract."""
    if ax is None:
        fig, ax = plt.subplots(figsize=(6, 4))
    else:
        fig = ax.figure
    line, = ax.plot(weeks, orders, marker="o", color=color, label=city, **style)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    return fig, line

class TestChartLibrary(unittest.TestCase):
    def setUp(self):
        self.fig, self.ax = plt.subplots()
        self.fig, self.line = plot_city_orders(
            weeks, orders, "Colombo", ax=self.ax, linewidth=2.0)

    def tearDown(self):
        plt.close(self.fig)

    def test_data_is_sane(self):
        self.assertEqual(orders.size, RAW.size - 2)
        self.assertTrue(np.all(np.isfinite(orders)))
        self.assertTrue(np.all(orders > 0))

    def test_artist_is_labeled_and_sole(self):
        self.assertEqual(len(self.ax.lines), 1)
        self.assertEqual(self.line.get_label(), "Colombo")

    def test_axis_labels_are_set(self):
        self.assertEqual(self.ax.get_xlabel(), "Week")
        self.assertEqual(self.ax.get_ylabel(), "Orders")

    def test_style_forwarding(self):
        self.assertEqual(self.line.get_linewidth(), 2.0)

    def test_view_covers_data(self):
        lo, hi = self.ax.get_ylim()
        self.assertGreaterEqual(hi, float(orders.max()))
        self.assertLessEqual(lo, float(orders.min()))

gate = unittest.TextTestRunner(stream=io.StringIO(), verbosity=0).run(
    unittest.defaultTestLoader.loadTestsFromTestCase(TestChartLibrary))

matplotlib.rcParams["svg.hashsalt"] = "durian-delight"

fig, ax = plt.subplots(figsize=(6.5, 4.2), dpi=100)
fig, line = plot_city_orders(weeks, orders, "Colombo", ax=ax)
ax.set_title(f"Colombo weekly orders — {orders.size} of {RAW.size} readings kept")
ax.legend(loc="upper left", fontsize=9)
ax.annotate("dropped: wk 3 (returns), wk 5 (failed scan)",
            xy=(0.98, 0.03), xycoords="axes fraction", ha="right",
            fontsize=8, color="0.35")

if gate.wasSuccessful():
    buf_a, buf_b = io.BytesIO(), io.BytesIO()
    fig.savefig(buf_a, format="svg", metadata={"Date": None})
    fig.savefig(buf_b, format="svg", metadata={"Date": None})
    a, b = buf_a.getvalue(), buf_b.getvalue()
else:
    a = b = b""
plt.close(fig)

print("data: raw", RAW.size, "| dropped", dropped, "| kept", orders.size)
print("kept values:", [int(v) for v in orders])
print("suite:", gate.testsRun, "tests,", len(gate.failures), "failures,",
      len(gate.errors), "errors, green:", gate.wasSuccessful())
print("artist contract: label", line.get_label(), "| axis labels",
      ax.get_xlabel(), "/", ax.get_ylabel())
print("artifact: svg", a[:5] == b"<?xml",
      "| untimestamped", b"<dc:date>" not in a)
print("byte-reproducible:", a == b)
print("registry empty at exit:", plt.get_fignums() == [])
`,
  },
};
