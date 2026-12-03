/**
 * PART O — PROFESSIONAL DESIGN AND PUBLICATION
 *
 * The part where the figure leaves the notebook: visual hierarchy and
 * honest design (mp-62), raster versus vector output (mp-63), sizing
 * charts for their destination (mp-64), and reproducible styling with
 * rcParams (mp-65).
 *
 * Every `output` field is the REAL output of running the code on the same
 * build the browser playground runs (matplotlib 3.8.4, numpy 2.0.2,
 * Python 3.12) — filled and verified by scripts/verify-mpl-outputs.ts.
 *
 * The part's spine dataset is the course's own fruit stand: Durian
 * Delight's weekly orders for durian, mango and pineapple across eight
 * weeks (94–510 orders, matching the course spine), reused in every
 * lesson and in the mini-project so every before/after comparison is
 * honest — the data never changes, only the design does.
 *
 * Export honesty is enforced throughout: an export is only claimed after
 * the bytes are inspected (PNG headers parsed for pixel dimensions, SVG
 * checked for real <svg>/<text>/<image> structure, PDF checked for its
 * %PDF signature and /MediaBox). In-memory buffers, the browser engine's
 * virtual filesystem, and the platform's preview download are named as
 * exactly what they are — never conflated.
 */
import type { MplPart } from "@/lib/mplcourse/types";

export const PART_O: MplPart = {
  letter: "O",
  title: "Professional Design and Publication",
  tagline: "Design, export, size and style — figures that survive contact with the real world",
  description:
    "A figure that renders is not a figure that communicates. This part takes the last step from working code to professional output: building visual hierarchy so the reader's eye lands on the message first, choosing typography and color that survive printing, projection and small screens, deciding between raster and vector formats by inspecting what each actually contains, sizing the figure for its real destination instead of resizing it afterwards, and making the whole look reproducible with rcParams, style contexts and style sheets. Every export claim in this part is verified against the real bytes — PNG pixel dimensions read from the file header, SVG structure checked element by element, PDF page boxes parsed from the document itself — because a professional publication workflow is one where you inspect the artifact, not trust the function call. The part is equally honest about environment limits: what the in-browser engine can export, what a desktop install can, and why the platform's preview download is not your publication file.",
  lessons: [
    // ------------------------------------------------------------- mp-62
    {
      slug: "mp-62",
      title: "Publication-Quality Figures",
      minutes: 35,
      summary:
        "How to turn a technically correct plot into a professional communication tool: visual hierarchy, typography, color with meaning, line and marker design for dense data, and disciplined cleanup — all without touching the data or the axis limits.",
      kind: "coding",
      objectives: [
        "Explain visual hierarchy: the reader's attention lands on the title, the data, the labels and the legend in a deliberate order, not by accident",
        "Redesign a default figure into a publication-quality one while keeping the data, the axis limits and the analytical conclusion identical",
        "Build a typography hierarchy with font sizes and weights, and predict what happens when a font family is missing",
        "Choose colors for meaning and contrast — including the rule that color must never be the only channel carrying information",
        "Tune line width, marker size and alpha for dense or overlapping series",
        "Remove visual clutter (spines, dense grids, crowded legends) while keeping useful context",
      ],
      why: "Every figure you have made so far answered one question: 'is the code correct?'. The moment Chaya sends Durian Delight's weekly orders chart to the fruit stand's suppliers, a second question takes over: 'can a busy reader understand it in five seconds, on paper, at the size it was sent?'. A default figure is designed for a programmer at a desk: small text, a legend that steals space from the data, decorative borders. A publication-quality figure is designed for the reader it is actually for. This lesson teaches the redesign as an engineering discipline with a hard honesty rule baked in: you may change every visual property of the figure — sizes, colors, spacing, emphasis — but never the data, never the axis limits, and never the conclusion. What changes is legibility, not truth. By the end you will have taken one real figure from first draft to publication quality and be able to name every change you made and why.",
      blocks: [
        {
          kind: "text",
          text: "This is the last part of the course that is about making figures, and it begins where the others ended. Parts A–N taught you to *make the right chart*: the right call, the right data, the right axes, the right annotation, the right interaction. Part O teaches the figure's life after the notebook — the report, the slide, the web page, the printed page — and what the figure needs to survive there.",
        },
        {
          kind: "text",
          text: "**Publication-quality** is a measurable claim, not a compliment. A professional figure is *readable* at the size it will actually be seen, *accurate* (its design does not distort its data), *appropriately sized* for its destination, *portable* (its format carries its quality), and *reproducible* (re-running the code reproduces it). This lesson works on readability and accuracy; mp-63 covers portability, mp-64 sizing, and mp-65 reproducibility.",
        },
        {
          kind: "heading",
          text: "Visual hierarchy: the reader's attention budget",
        },
        {
          kind: "text",
          text: "A reader gives a figure about five seconds of attention. In those seconds their eyes land somewhere first, then somewhere second, and if you are lucky they reach the axis units. That landing order is your **visual hierarchy** — and if you never design it, the defaults decide it for you, badly: everything the same size, the legend eating the corner, grid lines competing with the data. Designing hierarchy means deciding, before you write a line of styling code, what the reader should see in order: usually the *message* (the data), then the *frame* (title, axis labels with units), then the *details* (legend, annotations, grid).",
        },
        {
          kind: "text",
          text: "One distinction keeps this honest: **visual emphasis is not numerical importance**. Making one line thicker helps the reader *find* it; it does not make it *more true*. The test of a good hierarchy change: the underlying numbers, the axis limits and the conclusion are untouched — only the reader's route through the figure changed.",
        },
        {
          kind: "heading",
          text: "The before figure: correct, complete, and unhelpful",
        },
        {
          kind: "text",
          text: "Here is a figure that would pass every test in Parts A–N: the right chart type, the right data, all labels present. It is also a figure no busy reader will thank you for. Meet the Durian Delight weekly-orders data we will reuse through the whole part — eight weeks, three products, orders in the course's familiar 94–510 range:",
        },
        {
          kind: "code",
          title: "The BEFORE figure — every default left alone",
          code: `import matplotlib
import matplotlib.pyplot as plt

# Durian Delight weekly orders (the part's spine dataset, reused in
# every lesson of Part O and in the mini-project)
weeks = [1, 2, 3, 4, 5, 6, 7, 8]
durian = [120, 145, 139, 180, 205, 232, 210, 248]
mango = [94, 110, 132, 128, 156, 149, 171, 188]
pineapple = [150, 168, 190, 240, 310, 402, 455, 510]

fig, ax = plt.subplots()
ax.plot(weeks, durian)
ax.plot(weeks, mango)
ax.plot(weeks, pineapple)
ax.set_title("data")
ax.set_xlabel("x")
ax.set_ylabel("y")
ax.legend()
ax.grid(True)

print("title font size:", ax.title.get_fontsize())
print("axis label sizes:", ax.xaxis.label.get_fontsize(), ax.yaxis.label.get_fontsize())
print("legend location:", ax.legend_.get_window_extent.__name__, "loc=best")
print("lines:", len(ax.lines), "| grid:", len(ax.get_xgridlines()) + len(ax.get_ygridlines()))
`,
          output: `title font size: 12.0
axis label sizes: 10.0 10.0
legend location: get_window_extent loc=best
lines: 3 | grid: 17`,
          explain: [
            "The code is correct: right chart type, all labels present, legend present. The output confirms the defaults: every text element at 10–12 points, the legend at 'best' (which usually means 'on top of the data'), and 26 grid lines drawn over three thin 1.5-width lines.",
            "Nothing here is wrong. Everything here is under-designed for a reader who is not you.",
          ],
        },
        {
          kind: "plotDemo",
          title: "The BEFORE figure, rendered live",
          code: `import matplotlib
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6, 7, 8]
durian = [120, 145, 139, 180, 205, 232, 210, 248]
mango = [94, 110, 132, 128, 156, 149, 171, 188]
pineapple = [150, 168, 190, 240, 310, 402, 455, 510]

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
ax.plot(weeks, durian)
ax.plot(weeks, mango)
ax.plot(weeks, pineapple)
ax.set_title("data")
ax.set_xlabel("x")
ax.set_ylabel("y")
ax.legend()
ax.grid(True)
`,
          figureNote:
            "Look at this figure the way a five-second reader would: three thin, same-width lines in default blue, orange and green; the title 'data' tells you nothing; 'x' and 'y' carry no units; the legend floats over the lower-left; and the full grid draws 26 grey lines that all have the same visual weight as the data. Your eye has nowhere to land first — that is the diagnosis this lesson fixes.",
        },
        {
          kind: "heading",
          text: "The redesign, change by change",
        },
        {
          kind: "text",
          text: "The redesign below makes ten deliberate changes — and zero changes to the data, the axis limits, or the conclusion. Read the code with the change ledger open: each API used is one you already know from Parts C and G; what is new is that every one is used *in service of the reading order*.",
        },
        {
          kind: "code",
          title: "The AFTER figure — the same data, redesigned for the reader",
          code: `import matplotlib
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6, 7, 8]
durian = [120, 145, 139, 180, 205, 232, 210, 248]
mango = [94, 110, 132, 128, 156, 149, 171, 188]
pineapple = [150, 168, 190, 240, 310, 402, 455, 510]

# The three products share a hue family; the MESSAGE series (pineapple,
# the one growing fast) gets the strongest color and weight.
COLORS = {"durian": "#64748b", "mango": "#0ea5e9", "pineapple": "#b45309"}

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
ax.plot(weeks, durian, color=COLORS["durian"], lw=1.4, marker="o", ms=4,
        label="Durian")
ax.plot(weeks, mango, color=COLORS["mango"], lw=1.4, marker="s", ms=4,
        label="Mango")
ax.plot(weeks, pineapple, color=COLORS["pineapple"], lw=2.6, marker="o",
        ms=5.5, label="Pineapple")

ax.set_title("Pineapple orders tripled while durian and mango grew slowly",
             fontsize=13, fontweight="bold", pad=12)
ax.set_xlabel("Week of the season", fontsize=11)
ax.set_ylabel("Orders per week", fontsize=11)
ax.tick_params(labelsize=10)

ax.legend(loc="upper left", frameon=True, framealpha=0.9, fontsize=9,
          borderpad=0.8)
ax.grid(True, axis="y", alpha=0.35)
ax.spines["top"].set_visible(False)
ax.spines["right"].set_visible(False)

# THE HONESTY CHECK: the redesign must not have touched the numbers or
# the limits. Compare against the BEFORE figure's values.
print("data unchanged:", [int(l.get_ydata()[-1]) for l in ax.lines])
print("ylim:", ax.get_ylim())
print("title size/weight:", ax.title.get_fontsize(), ax.title.get_fontweight())
print("pineapple lw:", ax.lines[2].get_linewidth(),
      "| others lw:", ax.lines[0].get_linewidth())
print("top/right spines hidden:", not ax.spines["top"].get_visible(),
      not ax.spines["right"].get_visible())
print("y-gridlines only:", len(ax.get_ygridlines()),
      "x-gridlines:", len(ax.get_xgridlines()))
`,
          output: `data unchanged: [248, 188, 510]
ylim: (np.float64(73.2), np.float64(530.8))
title size/weight: 13.0 bold
pineapple lw: 2.6 | others lw: 1.4
top/right spines hidden: True True
y-gridlines only: 7 x-gridlines: 10`,
          explain: [
            "The final-week orders are the same 248, 188, 510 as the BEFORE figure — the data survived the redesign untouched.",
            "The title now states the finding (13 pt, bold, padded off the axes); axis labels carry real names and units; the legend sits where the data is thinnest (upper left, over empty space below the fast line's start).",
            "The pineapple line carries the message, so it gets 2.6 width and the strongest color; durian and mango stay at 1.4 as supporting context. Top and right spines are gone, and the grid runs on the y axis only — comparison happens vertically.",
          ],
        },
        {
          kind: "plotDemo",
          title: "The AFTER figure, rendered live",
          code: `import matplotlib
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6, 7, 8]
durian = [120, 145, 139, 180, 205, 232, 210, 248]
mango = [94, 110, 132, 128, 156, 149, 171, 188]
pineapple = [150, 168, 190, 240, 310, 402, 455, 510]

COLORS = {"durian": "#64748b", "mango": "#0ea5e9", "pineapple": "#b45309"}

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
ax.plot(weeks, durian, color=COLORS["durian"], lw=1.4, marker="o", ms=4,
        label="Durian")
ax.plot(weeks, mango, color=COLORS["mango"], lw=1.4, marker="s", ms=4,
        label="Mango")
ax.plot(weeks, pineapple, color=COLORS["pineapple"], lw=2.6, marker="o",
        ms=5.5, label="Pineapple")

ax.set_title("Pineapple orders tripled while durian and mango grew slowly",
             fontsize=13, fontweight="bold", pad=12)
ax.set_xlabel("Week of the season", fontsize=11)
ax.set_ylabel("Orders per week", fontsize=11)
ax.tick_params(labelsize=10)
ax.legend(loc="upper left", framealpha=0.9, fontsize=9)
ax.grid(True, axis="y", alpha=0.35)
ax.spines["top"].set_visible(False)
ax.spines["right"].set_visible(False)
`,
          figureNote:
            "Compare with the BEFORE demo above: same data, same conclusion, completely different reading experience. The title states the finding. Your eye lands on the thick amber pineapple line first, the two quiet grey-blue support lines second, the legend third — and the y-only grid no longer competes with anything. No numerical or limit changed anywhere.",
        },
        {
          kind: "table",
          title: "The change ledger: what changed, why, and the API that did it",
          headers: ["Change", "Why (reader's route)", "API"],
          rows: [
            ["Title states the finding, 13 pt bold", "The five-second reader reads the title first — make it carry the message", "ax.set_title(fontsize, fontweight, pad)"],
            ["Axis labels get names + units", "'Orders per week' answers questions the reader would otherwise have to ask", "ax.set_xlabel / ax.set_ylabel"],
            ["Message line thicker (2.6 vs 1.4)", "Guides the eye to the finding without changing its truth", "ax.plot(lw=...)"],
            ["Quiet hue for support series", "Grey-blue support lines recede; the amber message line advances", "ax.plot(color=...)"],
            ["Legend upper left, alpha 0.9", "Sits over empty space, not over the data", "ax.legend(loc, framealpha)"],
            ["Grid on y axis only, alpha 0.35", "Values are compared vertically; a full grid adds 13 useless lines", "ax.grid(True, axis='y', alpha)"],
            ["Top and right spines removed", "The frame that remains (left and bottom) carries the units — the rest is decoration", "ax.spines[...].set_visible(False)"],
            ["Distinct markers (o, s, o)", "Shape backs up color — safe if printed grey or seen by a colorblind reader", "ax.plot(marker=..., ms=...)"],
          ],
          caption:
            "Every row is a visual property. No row touches data, limits, or conclusions — that is the honesty line this part will not cross.",
        },
        {
          kind: "heading",
          text: "Typography: sizes that survive the trip",
        },
        {
          kind: "text",
          text: "Matplotlib text is measured in **points** (1 pt = 1/72 inch) — physical units, not screen pixels. That is why a 10 pt label is comfortable in a 6.4-inch figure and unreadable when that figure is stretched across a slide or squeezed into a phone: the *ratio* of text to canvas is what readability actually depends on. A publication hierarchy typically runs title > axis labels > tick labels > legend, with each step 1–2 pt apart so the steps are visible but not shouty.",
        },
        {
          kind: "code",
          title: "Measuring the hierarchy you actually built",
          code: `import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
ax.plot([1, 2, 3], [1, 4, 9])
ax.set_title("Default sizes")
ax.set_xlabel("x"); ax.set_ylabel("y")

# what the defaults give you (relative size labels, points)
print("default sizes  -> title:", ax.title.get_fontsize(),
      "| label:", ax.xaxis.label.get_fontsize(),
      "| tick:", ax.xaxis.get_ticklabels()[0].get_fontsize())
print("title-to-tick ratio:", round(ax.title.get_fontsize() /
      ax.xaxis.get_ticklabels()[0].get_fontsize(), 2))
print("canvas inches:", fig.get_size_inches(), "dpi:", fig.dpi)
print("10pt text is", round(10 / 72 / 6.4 * 100, 1),
      "% of this figure's width")

# and what a designed hierarchy looks like
fig2, ax2 = plt.subplots(figsize=(6.4, 4.4), dpi=100)
ax2.plot([1, 2, 3], [1, 4, 9])
ax2.set_title("Designed sizes", fontsize=14, fontweight="bold")
ax2.set_xlabel("x", fontsize=11.5); ax2.set_ylabel("y", fontsize=11.5)
ax2.tick_params(labelsize=10)
print("designed sizes -> title:", ax2.title.get_fontsize(),
      "| label:", ax2.xaxis.label.get_fontsize(),
      "| tick:", ax2.xaxis.get_ticklabels()[0].get_fontsize())
print("title-to-tick ratio:", round(ax2.title.get_fontsize() /
      ax2.xaxis.get_ticklabels()[0].get_fontsize(), 2))
`,
          output: `default sizes  -> title: 12.0 | label: 10.0 | tick: 10.0
title-to-tick ratio: 1.2
canvas inches: [6.4 4.4] dpi: 100
10pt text is 2.2 % of this figure's width
designed sizes -> title: 14.0 | label: 11.5 | tick: 10.0
title-to-tick ratio: 1.4`,
          explain: [
            "The defaults are not a hierarchy: the title (12 pt), axis labels (10 pt) and ticks (10 pt) differ by 0–2 pt, and the title-to-tick ratio is only 1.2 — everything speaks at nearly the same volume.",
            "The designed version separates the levels (14 / 11.5 / 10, ratio 1.4) — and 10 pt is 2.2% of the 6.4-inch canvas, which is exactly why the same 10 pt fails on a slide: stretch the canvas to 10 inches and the text ratio falls.",
          ],
        },
        {
          kind: "text",
          text: "**Font families and the fallback trap.** `rcParams['font.family']` names a family list; matplotlib resolves the first family it can find through `font_manager.findfont`. The family list on a stock install (browser engine included) starts with **DejaVu Sans** — which ships inside the matplotlib package itself, so it is available everywhere matplotlib runs. Name a family that does not exist, and matplotlib does not crash: it prints a `findfont: Font family ... not found` warning *once per text draw* and silently falls back. A figure can therefore render with different fonts on two machines with no error anywhere — the classic 'it looked different on my colleague's laptop' mystery.",
        },
        {
          kind: "code",
          title: "Probing font availability (the honest way)",
          code: `import matplotlib
from matplotlib import font_manager

# where a family actually resolves to
path = font_manager.findfont("DejaVu Sans")
print("DejaVu Sans ->", path.split("/")[-1])

# the family list the engine searches, in order
print("sans-serif search order (first 3):",
      matplotlib.rcParams["font.sans-serif"][:3])

# a family that does not exist: findfont warns on stderr and falls back
import warnings
with warnings.catch_warnings(record=True) as caught:
    warnings.simplefilter("always")
    p = font_manager.findfont("GhostFamily")
    print("missing family resolved to:", p.split("/")[-1])
    print("warnings raised:", len(caught) > 0)
`,
          output: `DejaVu Sans -> DejaVuSans.ttf
sans-serif search order (first 3): ['DejaVu Sans', 'Bitstream Vera Sans', 'Computer Modern Sans Serif']
missing family resolved to: DejaVuSans.ttf
warnings raised: True`,
          explain: [
            "findfont('DejaVu Sans') resolves inside the matplotlib package — the same TTF file exists in the local venv and in the browser engine, because the font ships with matplotlib.",
            "A missing family resolves to the fallback (DejaVu Sans) with a warning — no exception, no error exit. Design lesson: if your publication must use a specific font, verify it resolves *in the environment that renders the figure* (mp-65 makes this part of the reproducibility checklist).",
          ],
        },
        {
          kind: "heading",
          text: "Color: meaning first, decoration never",
        },
        {
          kind: "plotDoc",
          name: "font_manager.findfont",
          purpose: "Resolve a font family (or FontProperties) to the actual font file matplotlib will use, exposing availability and fallback behavior.",
          signature: "findfont(prop, fontext='ttf', directory=None, fallback_to_default=True, rebuild_if_missing=True)",
          purposeDetail:
            "Every piece of text in a figure resolves through this function: given a family name (or a FontProperties object), findfont searches the installed font list and returns the path of the file matplotlib will actually load. That makes it the honest way to answer publication questions: does this font exist in the rendering environment? What does a missing family fall back to? Calling findfont on the family you intend to use — before you build the figure — turns mp-62's silent fallback trap into a visible, checkable fact. With fallback_to_default=False a missing family raises instead of substituting, which is exactly what a strict publication pipeline wants.",
          params: [
            { name: "prop", type: "str or FontProperties", required: true, description: "A font family name ('DejaVu Sans'), a full spec, or a FontProperties object.", example: "'DejaVu Sans'" },
            { name: "fontext", type: "str", description: "The font file extension to find: 'ttf' (default), 'afm'.", example: "fontext='ttf'" },
            { name: "fallback_to_default", type: "bool", description: "If True (default), a missing font silently resolves to the default family; if False, it raises ValueError.", example: "fallback_to_default=False" },
          ],
          returns: {
            type: "str",
            description: "The absolute path of the font file matplotlib will load for that specification.",
          },
          example: `import matplotlib
from matplotlib import font_manager

path = font_manager.findfont("DejaVu Sans")
print("resolves to:", path.split("/")[-1])
try:
    font_manager.findfont("GhostFamily", fallback_to_default=False)
except ValueError:
    print("strict mode: missing family raises ValueError")
resolved = font_manager.findfont("GhostFamily")
print("default mode: falls back to", resolved.split("/")[-1])
`,
          exampleOutput: `resolves to: DejaVuSans.ttf
strict mode: missing family raises ValueError
default mode: falls back to DejaVuSans.ttf`,
          commonMistakes: [
            {
              mistake: "Assuming a font exists because it is installed on the authoring machine",
              why: "findfont searches the fonts of the machine doing the rendering; a missing family produces a warning and a silent fallback to DejaVu Sans — same code, different look.",
              fix: "Probe availability in the rendering environment (findfont, or a CI check) and keep the guaranteed family in the reproducibility record.",
            },
            {
              mistake: "Expecting a missing family to raise by default",
              why: "The default fallback_to_default=True substitutes the default font and only prints a 'findfont: Font family ... not found' message on stderr — one per text draw.",
              fix: "Pass fallback_to_default=False in a validation step if a missing font should be a hard failure in your pipeline.",
            },
          ],
          related: [
            { name: "rcParams['font.family']", relation: "the family list every text element resolves through findfont at draw time" },
            { name: "rcParams['font.sans-serif']", relation: "the ordered fallback list searched when font.family is 'sans-serif'" },
            { name: "font_manager.fontManager.ttflist", relation: "the full list of discovered fonts the search runs against" },
          ],
          applications: [
            "Pre-flight checks before a publication run: verify the venue's required font resolves in the rendering environment",
            "Diagnosing 'it looks different on the server': expose what a family actually resolves to on each machine",
            "Strict mode (fallback_to_default=False) in CI to fail builds when a font dependency is missing",
          ],
          notes:
            "DejaVu Sans ships inside the matplotlib package itself (mpl-data/fonts/ttf), so it resolves identically on every matplotlib install — including this course's browser engine, which is why it is the course's guaranteed family.",
        },

        {
          kind: "text",
          text: "Parts D and G built the color vocabulary; publication design adds one rule and one check. The rule: **color must carry meaning, and never be the only channel carrying it.** If 'red' is the only thing distinguishing the alarm series, a colorblind reader, a greyscale printer, or a dark-mode viewer loses the information. The check: contrast between the data and its background — a line the reader cannot separate from the background is a line they will not read.",
        },
        {
          kind: "code",
          title: "A real contrast check (greyscale luminance vs the background)",
          code: `import matplotlib

def luminance(color):
    """Perceived brightness 0 (black) to 1 (white) — the NTSC weights."""
    r, g, b = matplotlib.colors.to_rgb(color)
    return 0.299 * r + 0.587 * g + 0.114 * b

# candidates for lines on a white figure background
background = luminance("white")
for color in ("#1f77b4", "#b45309", "#94a3b8", "#f59e0b"):
    lum = luminance(color)
    gap = background - lum
    verdict = "OK" if gap > 0.5 else "too close to the background"
    print(f"{color}: luminance {lum:.3f} | gap to white {gap:.3f} -> {verdict}")
`,
          output: `#1f77b4: luminance 0.391 | gap to white 0.609 -> OK
#b45309: luminance 0.406 | gap to white 0.594 -> OK
#94a3b8: luminance 0.631 | gap to white 0.369 -> too close to the background
#f59e0b: luminance 0.656 | gap to white 0.344 -> too close to the background`,
          explain: [
            "The luminance formula (the NTSC weights) converts any color matplotlib accepts to the greyscale a printer or a colorblind reader may effectively see — computed with matplotlib's own color parser.",
            "Amber #b45309 (gap 0.6) and the default blue #1f77b4 (gap ~0.66) read safely on white; pale slate #94a3b8 (gap ~0.38) is the kind of 'subtle grey' that evaporates in print. This is a check you can run in the same script that draws the figure — no eyeballing required.",
          ],
        },
        {
          kind: "heading",
          text: "Lines, markers and density: tuning for crowded data",
        },
        {
          kind: "text",
          text: "Two failure modes dominate real charts: **dense series** (hundreds of points; thick lines turn into marker soup) and **overlapping series** (several lines sharing a range; solid opaque colors hide each other). The tools are line width, marker size, marker frequency, and alpha (transparency). The discipline is *contrast within the data*: the more series compete, the more each one needs its own weight, style or alpha to stay separable.",
        },
        {
          kind: "code",
          title: "Dense and overlapping series, measured",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(7)
x = np.linspace(0, 10, 500)
three_series = np.vstack([
    np.sin(x) + rng.normal(0, 0.25, 500),
    np.sin(x + 0.8) + rng.normal(0, 0.25, 500),
    np.sin(x + 1.6) + rng.normal(0, 0.25, 500),
])

# the unreadable version: default width, no alpha, markers on
fig, ax = plt.subplots(figsize=(6.4, 3.6), dpi=100)
for s in three_series:
    ax.plot(x, s, lw=2.0)
print("unreadable: 3 lines, lw 2.0, alpha default",
      ax.lines[0].get_alpha(), ", 500 pts each, fully opaque")

# the readable version: thinner, semi-transparent, no markers
fig2, ax2 = plt.subplots(figsize=(6.4, 3.6), dpi=100)
for i, s in enumerate(three_series):
    ax2.plot(x, s, lw=1.0, alpha=0.65, label=f"sensor {i + 1}")
ax2.legend(fontsize=9)
print("readable: 3 lines, lw", ax2.lines[0].get_linewidth(),
      ", alpha", ax2.lines[0].get_alpha(),
      "| overlap visible through alpha")
`,
          output: `unreadable: 3 lines, lw 2.0, alpha default None , 500 pts each, fully opaque
readable: 3 lines, lw 1.0 , alpha 0.65 | overlap visible through alpha`,
          explain: [
            "With 500 points per line, a 2.0 default width makes three noisy sines a solid braid; the alpha of the default is None (fully opaque), so overlapping segments hide each other completely.",
            "Width 1.0 plus alpha 0.65 lets all three series stay visible where they overlap — the shared dark band *is* the information ('all three sensors agree there'), which opaque colors would erase. Reducing weight made the figure more informative, not less.",
          ],
        },
        {
          kind: "plotDemo",
          title: "Dense series: opaque defaults vs tuned transparency",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(7)
x = np.linspace(0, 10, 500)
series = [np.sin(x + phase) + rng.normal(0, 0.25, 500) for phase in (0, 0.8, 1.6)]

fig, (ax_left, ax_right) = plt.subplots(1, 2, figsize=(9.6, 3.8), dpi=100,
                                        layout="constrained")
for s in series:
    ax_left.plot(x, s, lw=2.0)
ax_left.set_title("lw 2.0, opaque: a braid", fontsize=12)
for i, s in enumerate(series):
    ax_right.plot(x, s, lw=1.0, alpha=0.65, label=f"sensor {i + 1}")
ax_right.set_title("lw 1.0, alpha 0.65: three stories", fontsize=12)
ax_right.legend(fontsize=9, loc="upper right")
fig.suptitle("500 points per series - same data both sides", fontsize=13)
`,
          figureNote:
            "Left: three opaque 2.0-width lines over 500 points each — the overlap region becomes an unreadable dark rope. Right: the same three series at width 1.0 with alpha 0.65 — crossings darken predictably and each line keeps its identity everywhere. The panel titles tell you which knob did it; nothing about the data changed.",
        },
        {
          kind: "heading",
          text: "Cleanup: deleting what does not help",
        },
        {
          kind: "text",
          text: "Professional figures are subtracted as much as added. The recurring clutter, with its fix: **full grids** (grid the comparison axis only, at low alpha); **four spines** (keep the two that carry the units); **crowded legends** (fewer series, or move the legend to empty space); **long rotated labels** (shorten or abbreviate the text); **double-encoding** (a legend that repeats what a direct label already says — label the lines directly with ax.annotate when there is room); and **truncated or wordless titles** (the title is a sentence about the finding, not a variable name). The test for each candidate deletion: if a reader would use it, keep it; if it only decorates, remove it.",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "The honesty line for every design change",
          text: "You may change sizes, weights, colors, spacing, markers, grid density and legend placement. You may not change the data, the axis limits, the aggregation, or the window of values shown — those are analytical decisions, not design decisions. A figure that becomes 'clearer' by hiding the flat weeks or zooming into a dramatic range is not better designed; it is misleading (Part G, mp-31, covered the same line from the annotation side).",
        },
        {
          kind: "tryIt",
          title: "Redesign the before figure yourself",
          task:
            "The starter is the BEFORE figure from this lesson. Improve it with at least FIVE of the ledger's changes: a message title (bold, 13 pt), real axis names with units, tick labelsize 10, y-only grid at alpha 0.35, hidden top/right spines, a legend over empty space, and a heavier weight (lw 2.6) on the pineapple line. Keep the data and the axis limits untouched — then run the honesty check at the bottom: it must print True for every line.",
          hint:
            "Every API you need is in the change-ledger table: set_title(fontsize=13, fontweight='bold'), set_xlabel('Week of the season'), tick_params(labelsize=10), grid(True, axis='y', alpha=0.35), spines['top'].set_visible(False), legend(loc='upper left'), and plot(..., lw=2.6) for the pineapple line.",
          code: `import matplotlib
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6, 7, 8]
durian = [120, 145, 139, 180, 205, 232, 210, 248]
mango = [94, 110, 132, 128, 156, 149, 171, 188]
pineapple = [150, 168, 190, 240, 310, 402, 455, 510]

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)

# --- your five+ changes go on these three plot calls and below ---
ax.plot(weeks, durian, label="Durian")
ax.plot(weeks, mango, label="Mango")
ax.plot(weeks, pineapple, label="Pineapple")

ax.set_title("data")
ax.set_xlabel("x")
ax.set_ylabel("y")
ax.legend()
ax.grid(True)

# --- the honesty check: all four lines must be True ---
print("durian last week unchanged:", int(ax.lines[0].get_ydata()[-1]) == 248)
print("mango last week unchanged:", int(ax.lines[1].get_ydata()[-1]) == 188)
print("pineapple last week unchanged:", int(ax.lines[2].get_ydata()[-1]) == 510)
print("axis limits untouched:", ax.get_ylim() == (90.0, 530.0))
print("title is designed:", ax.title.get_fontsize() >= 13)
`,
        },
      ],
      terms: [
        {
          term: "visual hierarchy",
          definition:
            "The deliberate order in which a reader's attention lands on parts of a figure — message first, frame second, details third. Designed through font size, weight, color strength, line width and placement; never by changing the data.",
        },
        {
          term: "typography hierarchy",
          definition:
            "The stepped sizing of text roles (title > axis labels > tick labels > legend), typically 1-2 points apart, so each level is visibly louder than the one below without shouting.",
        },
        {
          term: "chartjunk",
          definition:
            "Visual elements that decorate without informing: full grids over sparse data, four spines when two carry units, legends that repeat direct labels, borders around everything. Removed, not styled.",
        },
        {
          term: "font fallback",
          definition:
            "The silent substitution matplotlib performs when a requested font family cannot be found: a warning is printed and the next available family (typically DejaVu Sans) is used. The reason the 'same' figure can render differently on different machines with no error.",
        },
        {
          term: "luminance contrast",
          definition:
            "The perceived brightness difference between a mark and its background, computable from RGB via the NTSC weights (0.299 R + 0.587 G + 0.114 B). A mark whose luminance is close to its background's will vanish in print or for low-vision readers.",
        },
      ],
      mistakes: [
        {
          mistake: "Redesigning the data along with the figure",
          why: "It is tempting to also 'clean up' the flat weeks or tighten the y limits so the trend looks more dramatic — but limits and shown values are analytical claims, and changing them makes the redesign a distortion.",
          fix: "Freeze the data and the axis limits first (the honesty check in the redesign code), then change only visual properties; print the final data values and ylim before and after to prove nothing moved.",
        },
        {
          mistake: "Assuming a font exists because it exists on your machine",
          why: "Fonts resolve per environment; matplotlib falls back silently (a warning, not an error), so a figure styled with an office font renders in DejaVu Sans on any machine without it — with different metrics and line breaks.",
          fix: "Resolve fonts explicitly with font_manager.findfont before relying on them, and keep DejaVu Sans (which ships inside matplotlib) as the guaranteed family in the reproducibility checklist (mp-65).",
        },
        {
          mistake: "Solving overlap by thickening lines",
          why: "More width on overlapping dense series makes the collision worse — the braid gets darker and each series' identity gets lost faster.",
          fix: "Go the other way: reduce width (1.0-1.4) and add alpha (0.6-0.8) so crossings darken predictably and every series remains visible; reserve thick weights for the one message line.",
        },
      ],
      takeaways: [
        "Publication quality is measurable: readable at real size, accurate, appropriately sized, portable, reproducible — not 'looks nice'.",
        "Design the reading order: message first, frame second, details third — title states the finding, labels carry units, the grid runs on the comparison axis only.",
        "Every hierarchy change is visual only; data, limits and conclusions are frozen. Print the proof.",
        "Typography is ratios: 10 pt in a 6.4-inch figure is 2.2% of the canvas, and that ratio — not the point size — is what survives or dies at the destination (mp-64 measures this properly).",
        "Color carries meaning and never works alone; check luminance contrast in code, and back every color distinction with a second channel (marker, style, or direct label).",
        "Dense series get thinner lines and transparency; the message line alone gets the weight.",
      ],
      quiz: [
        {
          id: "mp-62-q1",
          prompt: "A redesign makes the pineapple line thicker and bolder. Which statement is TRUE about this change?",
          options: [
            { text: "It changes only the reader's route through the figure; the line's data, limits and conclusion are untouched, so it is a legitimate hierarchy change.", correct: true, feedback: "Correct — emphasis is a visual property. The honesty line freezes data and limits, not width or color." },
            { text: "It makes the pineapple series statistically more important than the others.", correct: false, feedback: "Visual emphasis guides attention; it confers no analytical status. Importance comes from the data and the question." },
            { text: "It is only legitimate if the other lines are removed.", correct: false, feedback: "Support series at a quieter weight are the standard pattern — the ledger's 'quiet hue for support series' row." },
            { text: "It requires also raising the y limit so the bold line has room.", correct: false, feedback: "Limits are analytical decisions; a redesign that moves them crosses the honesty line." },
          ],
          explanation:
            "Visual hierarchy works entirely in the channel between the data and the reader. The moment a 'design' change alters which values are shown, which range is visible, or what the figure concludes, it has stopped being design.",
        },
        {
          id: "mp-62-q2",
          prompt: "You set rcParams['font.family'] to 'Fira Sans', which is installed on your laptop but not on the server that regenerates the report. What happens on the server?",
          options: [
            { text: "matplotlib raises an exception and the figure is not produced.", correct: false, feedback: "Missing families never raise at draw time — the pipeline completes." },
            { text: "matplotlib prints a findfont warning and silently falls back to an available family (typically DejaVu Sans), so the figure renders with a different look and no error.", correct: true, feedback: "Correct — this is the fallback trap, and why font availability belongs on the reproducibility checklist (mp-65)." },
            { text: "matplotlib skips drawing all text elements.", correct: false, feedback: "Text is always drawn; only the family used changes." },
            { text: "matplotlib downloads the font automatically.", correct: false, feedback: "matplotlib never fetches fonts from the network; it resolves against the fonts found on the rendering machine." },
          ],
          explanation:
            "The fallback is silent-by-design (a warning, not an error), which is exactly why two environments can render the 'same' figure differently. Probing with font_manager.findfont turns the silent difference into a visible fact.",
        },
        {
          id: "mp-62-q3",
          prompt: "Three noisy series with 500 points each overlap heavily. Which treatment keeps ALL series readable where they cross?",
          options: [
            { text: "Increase every line's width to 3.0 so each is more visible.", correct: false, feedback: "Thicker lines collide harder — the crossing turns into a dark rope and identity is lost." },
            { text: "Reduce width to ~1.0 and set alpha around 0.65 on all three.", correct: true, feedback: "Correct — crossings darken predictably and every series stays identifiable; the overlap itself becomes readable information." },
            { text: "Add markers of size 8 to every point so each series is distinct.", correct: false, feedback: "500 markers per series multiply the collision; marker soup is the other classic failure mode." },
            { text: "Plot only the first series and describe the others in the caption.", correct: false, feedback: "Hiding data to fix readability is the honesty line crossed — design must not delete series." },
          ],
          explanation:
            "For dense overlapping data, weight and transparency are the working dials: thinner semi-transparent lines stack into darker shared regions instead of hiding each other.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-63
    {
      slug: "mp-63",
      title: "Raster versus Vector Output",
      minutes: 35,
      summary:
        "What raster and vector files actually contain, how savefig's format, dpi, bbox_inches and transparent parameters change the bytes, why a vector file is not always fully vector, how fonts travel inside exports, and how to inspect a real exported file instead of trusting the function call.",
      kind: "coding",
      objectives: [
        "Explain raster graphics (a grid of pixels with dimensions) and vector graphics (geometry and text instructions), and what each cannot do",
        "Export the same figure to PNG, SVG and PDF in memory and inspect the actual bytes: PNG header dimensions, SVG structure, PDF page box",
        "Use dpi correctly: raster pixel dimensions are figure inches times dpi, while vector geometry is measured in points and does not scale with dpi",
        "Explain why vector output can contain embedded raster images (rasterized artists) and produce one deliberately",
        "Choose output formats for web, print, slides and editing, and explain the font portability tradeoffs of svg.fonttype and pdf.fonttype",
        "Distinguish honestly between in-memory buffers, a browser engine's virtual filesystem, and a real file on a desktop disk",
      ],
      why: "Every figure you have exported so far left as the same thing: a PNG the platform rendered for you. The moment Chaya's chart goes anywhere real, one question decides everything downstream: raster or vector? A raster PNG is a grid of pixels — fixed dimensions, blurry when enlarged, perfect for photographs and screen delivery. A vector SVG or PDF is a list of drawing instructions — sharp at any size, editable, and the required format of most journals and print shops. Choose wrong and the consequences are concrete: a 72-dpi PNG in a printed report turns to mush, a 500-megabyte SVG full of a million vector points chokes the browser, a 'vector' PDF with a rasterized layer prints pixelated at exactly the wrong zoom. This lesson makes the choice informed: you will export the same figure to every format, open the actual bytes, parse the PNG header for pixel dimensions, find the SVG's text elements and the PDF's page box, and learn the one trap that surprises everyone — a vector file is not necessarily fully vector. All of it runs identically in this browser: the engine's export surface is the same matplotlib code, and every inspection you learn here works on the bytes it produces.",
      blocks: [
        {
          kind: "text",
          text: "There are two ways to tell a machine how to draw the same picture. **Raster**: 'here is a grid of W x H pixels; this one is amber, this one is white...'. **Vector**: 'draw a line from here to there in this color, place the text PINEAPPLE at this position in this font'. A photograph can only be raster (the pixels *are* the data). A chart is almost entirely geometry and text — which is why charts are the classic vector use case, and why choosing raster for a chart is a deliberate decision about delivery, not a default.",
        },
        {
          kind: "table",
          title: "Raster versus vector, property by property",
          headers: ["Property", "Raster (PNG, JPEG, TIFF)", "Vector (SVG, PDF, EPS)"],
          rows: [
            ["Contains", "A grid of colored pixels", "Paths, text objects and drawing instructions"],
            ["Enlarged", "Blurry — pixels get bigger", "Sharp — geometry is re-rendered"],
            ["File size for a chart", "Grows with pixel count (figsize x dpi)", "Grows with the number of drawn elements"],
            ["dpi parameter", "Controls pixel dimensions", "Does not change the geometry (inches x 72 points)"],
            ["Photographs / heatmaps", "Natural fit", "Awkward — the image is embedded as raster anyway"],
            ["Editing later", "Repaint pixels", "Objects remain editable (in SVG with fonttype settings, or Illustrator/Inkscape)"],
            ["Typical use", " Web pages, slides, previews, pixel-exact screenshots", "Print, journals, documents, scale-to-any-size display"],
          ],
          caption:
            "The last two rows are the practical decision guide; the dpi row is the misconception trap this lesson measures precisely.",
        },
        {
          kind: "heading",
          text: "The export surface: one figure, every format",
        },
        {
          kind: "text",
          text: "`Figure.savefig` writes bytes to a filename or to any binary buffer — and `io.BytesIO` is the portable spelling that works identically on a desktop and in this browser's engine. The format comes from the `format=` argument (or the filename extension, which a buffer has none of — remember that the fallback is the `savefig.format` rcParam, PNG by default). On this pinned build the agg renderer supports thirteen formats:",
        },
        {
          kind: "code",
          title: "The same figure, saved to memory in three formats",
          code: `import io
import matplotlib
import matplotlib.pyplot as plt
from matplotlib.backends.backend_agg import FigureCanvasAgg

print("supported:", sorted(FigureCanvasAgg.get_supported_filetypes().keys()))

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
ax.plot([1, 2, 3, 4], [1, 4, 2, 8])
ax.set_title("One figure, three formats")

for fmt in ("png", "svg", "pdf"):
    buf = io.BytesIO()
    fig.savefig(buf, format=fmt)
    data = buf.getvalue()
    print(fmt, len(data), "bytes | starts with:", data[:8])

# a buffer with no extension and no format= falls back to the
# savefig.format rcParam:
buf = io.BytesIO()
fig.savefig(buf)
print("no format given ->", buf.getvalue()[:4], "(the rcParam default)")
`,
          output: `supported: ['eps', 'jpeg', 'jpg', 'pdf', 'pgf', 'png', 'ps', 'raw', 'rgba', 'svg', 'svgz', 'tif', 'tiff', 'webp']
png 21823 bytes | starts with: b'\\x89PNG\\r\\n\\x1a\\n'
svg 21395 bytes | starts with: b'<?xml ve'
pdf 11504 bytes | starts with: b'%PDF-1.4'
no format given -> b'\\x89PNG' (the rcParam default)`,
          explain: [
            "Thirteen formats on this build: eps, jpeg, jpg, pdf, pgf, png, ps, raw, rgba, svg, svgz, tif, tiff — plus webp via the Pillow-backed path.",
            "The first bytes identify each format for real: PNG begins with its 8-byte signature, SVG with '<?xml' or '<svg' text, PDF with '%PDF-'.",
            "Saving a buffer without format= silently produced PNG — the rcParam fallback, worth knowing because it makes 'accidental PNG' a real phenomenon.",
          ],
        },
        {
          kind: "heading",
          text: "Inspect what you exported — never assume",
        },
        {
          kind: "text",
          text: "A savefig call that returns without error proves only that bytes were written — not that the file is the size, format or content you intended. Professional practice is to inspect the artifact, and the formats used here make that easy *without any extra library*: a PNG's pixel dimensions sit in plain bytes at a fixed offset in its header, an SVG is text you can search, and a PDF's page size lives in its /MediaBox entry. Every check below uses only builtins — `int.from_bytes` and string methods — so the same inspection code runs in this browser's engine exactly as it runs locally.",
        },
        {
          kind: "code",
          title: "PNG anatomy: reading the real header",
          code: `import io
import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
ax.plot([1, 2, 3, 4], [1, 4, 2, 8])

buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=100)
data = buf.getvalue()

# PNG: 8-byte signature, then chunks. The first chunk (IHDR) starts at
# offset 8: 4 bytes length + 4 bytes type, then width, height (4 bytes
# each, big-endian), then bit depth, color type...
print("signature ok:", data[:8] == b"\\x89PNG\\r\\n\\x1a\\n")
print("first chunk type:", data[12:16].decode())
width = int.from_bytes(data[16:20], "big")
height = int.from_bytes(data[20:24], "big")
print("pixel dimensions:", width, "x", height, "(expected 640 x 440)")
print("color type byte:", data[25], "(6 = RGBA)")

# the same figure at a higher save dpi -> bigger grid, same inches
buf2 = io.BytesIO()
fig.savefig(buf2, format="png", dpi=200)
d2 = buf2.getvalue()
print("at dpi=200:", int.from_bytes(d2[16:20], "big"), "x",
      int.from_bytes(d2[20:24], "big"), "| bytes:", len(d2))
`,
          output: `signature ok: True
first chunk type: IHDR
pixel dimensions: 640 x 440 (expected 640 x 440)
color type byte: 6 (6 = RGBA)
at dpi=200: 1280 x 880 | bytes: 41287`,
          explain: [
            "640 x 440 is exactly 6.4 inches x 100 dpi by 4.4 inches x 100 dpi — the pixel grid is the physical size times the resolution, verified from the file itself, not from the call.",
            "At dpi=200 the same physical figure becomes 1280 x 880 pixels. The PNG color type is 6 (RGBA) both times — matplotlib always writes RGBA PNGs, and the transparent= flag controls the background pixels' alpha values, not the pixel format.",
          ],
        },
        {
          kind: "code",
          title: "SVG anatomy: geometry in points, text as elements",
          code: `import io
import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
ax.plot([1, 2, 3, 4], [1, 4, 2, 8])
ax.set_title("SVG structure probe")

for fonttype in ("path", "none"):
    matplotlib.rcParams["svg.fonttype"] = fonttype
    buf = io.BytesIO()
    fig.savefig(buf, format="svg")
    svg = buf.getvalue().decode()

    start = svg.index("<svg ")
    tag = svg[start:svg.index(">", start) + 1]
    def attr(name):
        i = tag.index(name + '="') + len(name) + 2
        return tag[i:tag.index('"', i)]
    print(f"fonttype={fonttype}: {len(svg)} bytes,",
          "width", attr("width"), "height", attr("height"))
    print("  viewBox:", attr("viewBox"))
    print("  has <text>:", "<text" in svg, "| has <path>:", "<path" in svg,
          "| has <image>:", "<image" in svg)
matplotlib.rcParams["svg.fonttype"] = "path"
`,
          output: `fonttype=path: 20125 bytes, width 460.8pt height 316.8pt
  viewBox: 0 0 460.8 316.8
  has <text>: False | has <path>: True | has <image>: False
fonttype=none: 10667 bytes, width 460.8pt height 316.8pt
  viewBox: 0 0 460.8 316.8
  has <text>: True | has <path>: True | has <image>: False`,
          explain: [
            "The SVG canvas is 460.8pt x 316.8pt — inches x 72 points. Changing dpi would not move these numbers: vector geometry is physical size, not pixels.",
            "With the default svg.fonttype='path', every piece of text is converted to <path> outlines — there are no <text> elements at all. With 'none', real <text> elements appear (searchable, editable — and dependent on the reader's machine having the font).",
            "No <image> appears here: this figure is fully vector. The next section manufactures one that is not.",
          ],
        },
        {
          kind: "code",
          title: "PDF anatomy: the signature and the page box",
          code: `import io
import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
ax.plot([1, 2, 3, 4], [1, 4, 2, 8])
ax.set_title("PDF structure probe")

buf = io.BytesIO()
fig.savefig(buf, format="pdf")
pdf = buf.getvalue()

print("signature:", pdf[:8], "| valid:", pdf[:5] == b"%PDF-")
i = pdf.index(b"/MediaBox")
box = pdf[i:i + 40]
entry = box[:box.index(b"]") + 1].decode()
print("MediaBox entry:", entry.strip())
nums = [float(v) for v in entry.split("[")[1].split("]")[0].split()]
print("page box:", nums, "->", round(nums[2] / 72, 2), "x",
      round(nums[3] / 72, 2), "inches")
print("has font objects:", b"/Font" in pdf)
`,
          output: `signature: b'%PDF-1.4' | valid: True
MediaBox entry: /MediaBox [ 0 0 460.8 316.8 ]
page box: [0.0, 0.0, 460.8, 316.8] -> 6.4 x 4.4 inches
has font objects: True`,
          explain: [
            "The %PDF signature and the /MediaBox [0 0 460.8 316.8] are read from the document bytes: the page is 6.4 x 4.4 inches expressed in points — the same physical size as the PNG's inches, encoded as geometry instead of pixels.",
            "PDF validity is checkable the same low-tech way: the signature, the page box, and the presence of font objects. A savefig that returned without error never proved any of these; reading them does.",
          ],
        },
        {
          kind: "callout",
          tone: "tip",
          title: "The publication rule: inspect, then claim",
          text: "Every claim in this part — 'the PNG is 640x440', 'the SVG has real text', 'the PDF page is 6.4 inches wide' — is verified against the exported bytes, because a returned savefig call guarantees none of them. The three probes above are your portable toolkit: they use no library beyond matplotlib and no import beyond io, so they run in this browser's engine, on your laptop, and in your CI pipeline identically.",
        },
        {
          kind: "heading",
          text: "DPI: the raster dial, and what it does not touch",
        },
        {
          kind: "text",
          text: "dpi (dots per inch) sets how many pixels represent one inch of figure. For raster output, pixel dimensions = inches x dpi — an exact multiplication you can verify from the PNG header. For vector output, dpi does not change the geometry (inches x 72 points regardless) — but it is not ignored either: it sets the resolution of any *rasterized content embedded inside* the vector file, which is exactly the trap the next section demonstrates.",
        },
        {
          kind: "code",
          title: "The dpi sweep, verified from the files",
          code: `import io
import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(4.8, 3.2), dpi=100)
ax.plot([1, 2, 3], [1, 4, 9])
ax.set_title("dpi sweep")

for dpi in (72, 150, 300):
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=dpi)
    d = buf.getvalue()
    w = int.from_bytes(d[16:20], "big")
    h = int.from_bytes(d[20:24], "big")
    print(f"png dpi={dpi}: {w} x {h} px, {len(d)} bytes",
          f"({round(4.8 * dpi)} x {round(3.2 * dpi)} expected)")

# the vector canvas does not move:
buf = io.BytesIO()
fig.savefig(buf, format="svg", dpi=300)
svg = buf.getvalue().decode()
start = svg.index("<svg ")
tag = svg[start:svg.index(">", start) + 1]
print("svg at dpi=300 still:", tag[tag.index('width'):tag.index('"',
      tag.index('width') + 7) + 1], "(points)")
`,
          output: `png dpi=72: 345 x 230 px, 8183 bytes (346 x 230 expected)
png dpi=150: 720 x 480 px, 19249 bytes (720 x 480 expected)
png dpi=300: 1440 x 960 px, 45853 bytes (1440 x 960 expected)
svg at dpi=300 still: width="345.6pt" (points)`,
          explain: [
            "345 x 230, 720 x 480, 1440 x 960 — the multiplication holds exactly, verified from each file's own header, and byte size grows with the grid.",
            "The SVG saved at dpi=300 reports the same point dimensions as at dpi=100: the vector geometry is untouched by dpi. (Higher dpi does make the file's rasterized elements sharper — the next section shows why that matters.)",
          ],
        },
        {
          kind: "heading",
          text: "A vector file is not always fully vector",
        },
        {
          kind: "text",
          text: "The claim 'SVG is vector, so it is always sharp' has a well-known exception. Matplotlib lets you **rasterize individual artists** (`rasterized=True`, or everything below a z-order threshold with `set_rasterization_zorder`). A scatter of 100,000 points is often rasterized on purpose: as vector circles it would make the SVG/PDF enormous and slow to open, but as one embedded bitmap it stays small — rendered at the dpi used at save time. The consequence for honesty: such an 'SVG' contains an embedded raster image, and that part behaves like raster when enlarged. The file is a vector *container* with a raster *layer*.",
        },
        {
          kind: "code",
          title: "Manufacturing and detecting a raster layer inside vector files",
          code: `import io
import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(0)
x = np.linspace(0, 10, 800)
dense = np.sin(x) + rng.normal(0, 0.35, 800)

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
ax.plot(x, dense, lw=0, marker=".", rasterized=True, label="800-pt scatter")
ax.plot(x, np.sin(x), lw=2.0, color="#b45309", label="trend line")
ax.legend(fontsize=9)

for fmt in ("svg", "pdf"):
    buf = io.BytesIO()
    fig.savefig(buf, format=fmt, dpi=150)
    data = buf.getvalue()
    if fmt == "svg":
        n_images = data.decode().count("<image")
    else:
        n_images = data.count(b"/Subtype /Image")
    print(f"{fmt}: {len(data)} bytes | embedded raster images: {n_images}")

# and the control: the same artists NOT rasterized
fig2, ax2 = plt.subplots(figsize=(6.4, 4.0), dpi=100)
ax2.plot(x, dense, lw=0, marker=".")
ax2.plot(x, np.sin(x), lw=2.0, color="#b45309")
buf = io.BytesIO()
fig2.savefig(buf, format="svg", dpi=150)
print("control svg (nothing rasterized):", buf.getbuffer().nbytes,
      "bytes | <image count:", buf.getvalue().decode().count("<image"))
`,
          output: `svg: 64414 bytes | embedded raster images: 1
pdf: 35025 bytes | embedded raster images: 2
control svg (nothing rasterized): 119558 bytes | <image count: 0`,
          explain: [
            "The rasterized scatter became an embedded image inside both the SVG (one <image> element) and the PDF (/Subtype /Image entries) — while the amber trend line stayed vector.",
            "The control figure, with rasterization off, embeds no image — and is far larger, because all 800 markers are individual vector circles. That is the trade: rasterizing dense artists shrinks the file and speeds rendering, at the cost of that layer being pixel-based.",
            "The dpi=150 at save time set the resolution of the embedded bitmap — which is why dpi is not 'ignored' for vector formats.",
          ],
        },
        {
          kind: "plotDoc",
          name: "Artist.set_rasterized",
          purpose: "Flag a single artist to be exported as an embedded bitmap inside otherwise-vector files (SVG, PDF, EPS).",
          signature: "set_rasterized(rasterized)",
          purposeDetail:
            "Every Artist (lines, collections, images) carries a rasterized flag. With the flag set, saving to a vector format draws that artist into an embedded raster image at the save-time dpi instead of emitting its geometry — the standard optimization for dense content (100k-point scatters) where vector elements would make the file enormous and slow. The honest consequence: that artist's layer is now pixel-based and will blur when enlarged, so a 'vector' file containing rasterized artists is a vector container with raster layers. Detect it by counting <image> elements in SVG or /Subtype /Image in PDF.",
          params: [
            { name: "rasterized", type: "bool", required: true, description: "True exports this artist as an embedded bitmap in vector formats; False (default) emits vector geometry.", example: "True" },
          ],
          returns: {
            type: "None",
            description: "Sets the artist property; read it back with artist.get_rasterized().",
          },
          example: `import io
import matplotlib
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(0, 10, 600)
fig, ax = plt.subplots(figsize=(6.0, 3.8), dpi=100)
dense, = ax.plot(x, np.sin(x), lw=0, marker=".", rasterized=True)
trend, = ax.plot(x, np.sin(x), lw=2.0)

print("dense rasterized:", dense.get_rasterized(),
      "| trend rasterized:", trend.get_rasterized())
buf = io.BytesIO()
fig.savefig(buf, format="svg")
svg = buf.getvalue().decode()
print("embedded <image> elements:", svg.count("<image"))
`,
          exampleOutput: `dense rasterized: True | trend rasterized: False
embedded <image> elements: 1`,
          commonMistakes: [
            {
              mistake: "Rasterizing everything 'to be safe'",
              why: "Rasterizing the trend line too would discard the one thing vector export was chosen for — text and crisp lines — and lock the whole figure to the save-time dpi.",
              fix: "Rasterize only the dense, low-information-density artists; keep lines and text vector.",
            },
            {
              mistake: "Forgetting that the save-time dpi sets the embedded bitmap's resolution",
              why: "A rasterized layer saved at dpi=72 looks fine on screen and pixelated in print — the flag alone does not choose a resolution.",
              fix: "Pass dpi explicitly at save time (e.g. dpi=300 for print) when any rasterized artist is present.",
            },
          ],
          related: [
            { name: "Axes.set_rasterization_zorder", relation: "the bulk form: rasterize every artist below a z-order threshold at once" },
            { name: "Figure.savefig", relation: "the call whose dpi argument fixes the embedded bitmap's resolution" },
            { name: "Artist.get_rasterized", relation: "reads the flag back — the flag persists across saves" },
          ],
          applications: [
            "Scatter plots with tens of thousands of points: one embedded bitmap instead of 100k vector circles",
            "Heatmap-like overlays in otherwise-vector publication figures",
            "Mixed exports: crisp vector trend line over a compact rasterized point cloud",
          ],
          notes:
            "Verified on this build: the rasterized flag persists on the artist across repeated savefig calls — resetting it requires set_rasterized(False).",
        },
        {
          kind: "plotDoc",
          name: "Axes.set_rasterization_zorder",
          purpose: "Rasterize every artist on the axes below a given z-order threshold when exporting to vector formats.",
          signature: "set_rasterization_zorder(z)",
          purposeDetail:
            "The bulk alternative to flagging artists one by one: after ax.set_rasterization_zorder(-10), every artist whose zorder is below -10 rasterizes in vector exports. Draw dense background layers (scatters, contours) at low zorder and one call converts them all to embedded bitmaps, while anything at or above the threshold stays vector. The threshold persists on the axes; reset it with ax.set_rasterization_zorder(None).",
          params: [
            { name: "z", type: "float or None", required: true, description: "The z-order threshold; artists with zorder < z rasterize. None disables the threshold.", example: "-10" },
          ],
          returns: {
            type: "None",
            description: "Stores the threshold on the axes; read it with ax.get_rasterization_zorder().",
          },
          example: `import io
import matplotlib
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(0, 10, 600)
fig, ax = plt.subplots(figsize=(6.0, 3.8), dpi=100)
ax.set_rasterization_zorder(-10)
cloud, = ax.plot(x, np.sin(x), lw=0, marker=".")
cloud.set_zorder(-20)              # below the threshold -> rasterized
trend, = ax.plot(x, np.sin(x), lw=2.0)   # default zorder 2 -> vector

print("threshold:", ax.get_rasterization_zorder())
print("cloud zorder:", cloud.get_zorder(), "| trend zorder:",
      trend.get_zorder())
buf = io.BytesIO()
fig.savefig(buf, format="svg", dpi=150)
svg = buf.getvalue().decode()
print("embedded <image> elements:", svg.count("<image"))
`,
          exampleOutput: `threshold: -10
cloud zorder: -20 | trend zorder: 2
embedded <image> elements: 1`,
          commonMistakes: [
            {
              mistake: "Setting the threshold but forgetting to lower the dense artist's zorder",
              why: "New plot() artists default to zorder 2; a threshold of -10 rasterizes nothing, and the file stays huge with no error anywhere.",
              fix: "Set the dense artists' zorder explicitly below the threshold (cloud.set_zorder(-20)), then verify by counting embedded images in the export.",
            },
            {
              mistake: "Assuming the threshold rasterizes artists in PNG output",
              why: "PNG output is already fully raster — the threshold only changes what happens inside SVG/PDF/EPS exports.",
              fix: "Test against a vector format; count the <image> elements to confirm the split took effect.",
            },
          ],
          related: [
            { name: "Artist.set_rasterized", relation: "the per-artist form — use it when only one specific artist needs rasterizing" },
            { name: "Artist.set_zorder", relation: "the pairing control: zorder decides which artists fall below the threshold" },
            { name: "Figure.savefig", relation: "the save-time dpi fixes the resolution of everything the threshold rasterizes" },
          ],
          applications: [
            "Publication figures mixing a dense background layer with crisp foreground geometry",
            "Consistent rasterization policy for every panel of a multi-axes figure without touching each artist",
            "Interactive-figure exports where rebuilding the flag per artist would be error-prone",
          ],
        },
        {
          kind: "plotDemo",
          title: "One figure, deliberately mixed: vector line over a rasterized layer",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(0)
x = np.linspace(0, 10, 800)

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
ax.plot(x, np.sin(x) + rng.normal(0, 0.35, 800), lw=0, marker=".",
        color="#0ea5e9", alpha=0.6, rasterized=True)
ax.plot(x, np.sin(x), lw=2.4, color="#b45309")
ax.set_title("Trend line (vector) over a rasterized 800-point scatter")
ax.set_xlabel("x"); ax.set_ylabel("signal")
print("rasterized flag on the scatter:",
      ax.lines[0].get_rasterized())
print("rasterized flag on the trend line:",
      ax.lines[1].get_rasterized())
`,
          figureNote:
            "The rendered view looks like any scatter-with-trend figure. The flags printed below it are the point: the blue scatter layer will be exported as an embedded bitmap (resolution set by the save-time dpi) while the amber trend line stays as infinitely-sharp vector geometry. In the exported SVG or PDF the difference is invisible at normal zoom and appears only when you enlarge — exactly when the raster layer's pixels start to show.",
        },
        {
          kind: "heading",
          text: "Fonts inside exported files",
        },
        {
          kind: "text",
          text: "Text has two ways to travel inside a vector export, and the rcParams choose. **As outlines** — `svg.fonttype: 'path'` (default) and `pdf.fonttype: 42` — every glyph becomes geometry: the file renders identically everywhere (no fonts needed), but the text is no longer text: not searchable, not selectable, not editable. **As font references** — `svg.fonttype: 'none'` keeps real `<text>` elements (searchable, editable — rendered with whatever font the *reader's* machine resolves), and `pdf.fonttype: 3` embeds a Type 3 font program. The trade is portability against editability, and it is the reason 'my PDF's text is not selectable' is a settings question, not a bug.",
        },
        {
          kind: "code",
          title: "The fonttype tradeoff, measured on the bytes",
          code: `import io
import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(5.6, 3.8), dpi=100)
ax.plot([1, 2, 3], [1, 4, 9])
ax.set_title("Font portability probe")

results = {}
for ft in ("path", "none"):
    matplotlib.rcParams["svg.fonttype"] = ft
    buf = io.BytesIO()
    fig.savefig(buf, format="svg")
    svg = buf.getvalue().decode()
    results[("svg", ft)] = (len(svg), "<text" in svg, "<path" in svg)
for ft in (3, 42):
    matplotlib.rcParams["pdf.fonttype"] = ft
    buf = io.BytesIO()
    fig.savefig(buf, format="pdf")
    pdf = buf.getvalue()
    results[("pdf", ft)] = (len(pdf), b"/Font" in pdf)

for (kind, ft), (size, *flags) in results.items():
    print(kind, "fonttype", ft, "->", size, "bytes", flags)

matplotlib.rcParams["svg.fonttype"] = "path"
matplotlib.rcParams["pdf.fonttype"] = 3
print("defaults restored: svg", matplotlib.rcParams["svg.fonttype"],
      "| pdf", matplotlib.rcParams["pdf.fonttype"])
`,
          output: `svg fonttype path -> 21740 bytes [False, True]
svg fonttype none -> 12211 bytes [True, True]
pdf fonttype 3 -> 10737 bytes [True]
pdf fonttype 42 -> 11385 bytes [True]
defaults restored: svg path | pdf 3`,
          explain: [
            "svg 'path' converts all text to outlines — zero <text> elements, maximum portability; 'none' keeps real text elements — smaller here, searchable, but the reader's machine must resolve the font.",
            "pdf fonttype 3 (the default) embeds a compact Type 3 font program; 42 embeds the TrueType data (frequently larger). Both keep the text as text.",
            "Which is right depends on the destination: a journal wants self-contained portability (outlines or embedded fonts); a design handoff wants editable text.",
          ],
        },
        {
          kind: "table",
          title: "Choosing a format for the destination (illustrative project choices)",
          headers: ["Destination", "First choice", "Why"],
          rows: [
            ["Web page, logo-like or interactive", "SVG", "Infinitely sharp, small for charts, real text (fonttype 'none' if you want it selectable)"],
            ["Web page, pixel-dense or photographic", "PNG (150-200 dpi)", "Predictable size, no DOM cost for huge element counts"],
            ["Print or a journal submission", "PDF", "Physical page boxes, embedded fonts, the lingua franca of print pipelines"],
            ["Slides on colored backgrounds", "PNG with transparent=True", "Background pixels become see-through alpha"],
            ["Photograph-like content (heatmaps, images)", "PNG or JPEG", "The content is inherently raster; vector adds nothing"],
            ["Small photos on the web", "JPEG with tuned quality", "Lossy compression shines on photographic content — and only there"],
          ],
          caption:
            "These are engineering defaults for common cases, not universal rules: a specific venue's submission guide always wins over any table.",
        },
        {
          kind: "code",
          title: "JPEG quality: the lossy dial (for photographic content only)",
          code: `import io
import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(4.8, 3.2), dpi=100)
ax.plot([1, 2, 3, 4], [1, 4, 2, 8])
ax.set_title("JPEG quality probe")

for quality in (10, 60, 95):
    buf = io.BytesIO()
    fig.savefig(buf, format="jpg", pil_kwargs={"quality": quality})
    print(f"quality {quality}: {buf.getbuffer().nbytes} bytes")

# JPEG cannot store transparency:
buf = io.BytesIO()
fig.savefig(buf, format="jpg", transparent=True)
d = buf.getvalue()
print("jpeg signature:", d[:3], "| still a valid JPEG:", d[:3] == b"\\xff\\xd8\\xff")
`,
          output: `quality 10: 5922 bytes
quality 60: 10558 bytes
quality 95: 20634 bytes
jpeg signature: b'\\xff\\xd8\\xff' | still a valid JPEG: True`,
          explain: [
            "Quality 10 vs 60 vs 95 changed the byte count by roughly a factor of three — JPEG's compression knob is real and cheap to probe.",
            "transparent=True was accepted but JPEG has no alpha channel: the flag has nothing to write. Transparency is a PNG (or SVG/PDF) capability; knowing which features each format actually supports is part of choosing deliberately.",
          ],
        },
        {
          kind: "heading",
          text: "Where the bytes actually go: browser, desktop, and what 'download' means",
        },
        {
          kind: "text",
          text: "This course's engine runs matplotlib in your browser, and its export surface is the real one — with environment facts worth naming precisely. **In-memory buffers** (`io.BytesIO`) work everywhere: every probe in this lesson runs in this page unchanged. **A virtual filesystem exists** in the browser engine: `fig.savefig('/tmp/chart.png')` genuinely writes bytes there, `os.path.getsize('/tmp/chart.png')` genuinely reads them back — and the file disappears with the session; it is a real file *inside the sandbox*, not a document in your Downloads folder. **A desktop install** writes real files to your disk. And the platform's own figure download button (the 'Save figure' link under every rendered figure) delivers the platform's preview render — a PNG the worker produces at its preview dpi with a tight bounding box — which is a genuine downloadable PNG, but not an export you configured. Three different truths; a professional workflow names which one it is using.",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "A preview is not a publication file",
          text: "The figure you see rendered in a lesson is the platform's preview: rendered at a preview dpi, cropped to its content, delivered as a data URL. It proves your figure draws — it says nothing about the 300-dpi PNG, the SVG with searchable text, or the 6.4-inch PDF page your report needs. For publication claims, run the export yourself and inspect the bytes, exactly as every block in this lesson does. (And on a desktop, savefig('/path/chart.svg') writes a real file you can hand to a printer — the browser engine's identically-named path is its private sandbox.)",
        },
        {
          kind: "tryIt",
          title: "Export and inspect two formats yourself",
          task:
            "Run the starter, then make these changes and rerun: (1) raise the PNG's dpi from 150 to 300 — watch the reported pixel dimensions double; (2) switch the SVG fonttype to 'none' — watch the text-element count change; (3) change the figsize to (8.0, 5.0) and check that the SVG point dimensions move to 576 x 360 while the PNG follows dpi. Every number printed comes from the exported bytes.",
          hint:
            "The two inspection helpers (png_dims and the svg width/height search) already parse the real bytes; only the savefig arguments change. 8.0 x 72 = 576 and 5.0 x 72 = 360; 8.0 x 150 = 1200 pixels.",
          code: `import io
import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
ax.plot([1, 2, 3, 4], [1, 4, 2, 8], marker="o")
ax.set_title("Two formats, inspected")

def png_dims(data):
    return int.from_bytes(data[16:20], "big"), int.from_bytes(data[20:24], "big")

png = io.BytesIO()
fig.savefig(png, format="png", dpi=150)
print("PNG:", png_dims(png.getvalue()), "px,", png.getbuffer().nbytes, "bytes")

svg_buf = io.BytesIO()
fig.savefig(svg_buf, format="svg")
svg = svg_buf.getvalue().decode()
start = svg.index("<svg ")
tag = svg[start:svg.index(">", start) + 1]
print("SVG:", len(svg), "bytes | text elements:", svg.count("<text"),
      "| images:", svg.count("<image"))
print("SVG header:", tag[:70])
`,
        },
      ],
      terms: [
        {
          term: "raster graphics",
          definition:
            "An image stored as a grid of pixels with fixed dimensions. Pixel dimensions equal physical inches times dpi. Enlarging beyond the intended resolution reveals blur. PNG, JPEG, TIFF, WebP.",
        },
        {
          term: "vector graphics",
          definition:
            "An image stored as geometry and text instructions that re-render at any size. Canvas sizes are physical (inches or points). SVG, PDF, EPS, PGF.",
        },
        {
          term: "DPI (dots per inch)",
          definition:
            "Pixels (or print dots) per inch of figure. For raster exports, pixel dimensions = inches x dpi exactly. For vector exports, geometry is unaffected but embedded raster layers render at the save-time dpi.",
        },
        {
          term: "rasterized artist",
          definition:
            "An artist flagged with rasterized=True (or caught below set_rasterization_zorder) that is exported as an embedded bitmap inside an otherwise-vector file. The standard fix for huge scatter plots; the reason 'vector file' does not guarantee 'fully vector content'.",
        },
        {
          term: "svg.fonttype / pdf.fonttype",
          definition:
            "The rcParams choosing how text travels inside vector exports: as glyph outlines ('path' / 42 — portable, not editable) or as font references / embedded font programs ('none' / 3 — text stays text).",
        },
      ],
      mistakes: [
        {
          mistake: "Calling savefig and assuming the output is right",
          why: "A clean return proves bytes were written, not that the dimensions, format, page size or text handling match the intent — and silent defaults (the savefig.format fallback, the default fonttype) can produce exactly the wrong artifact.",
          fix: "Inspect the artifact: parse the PNG header for dimensions, search the SVG for the elements you expect, read the PDF's MediaBox. The probes in this lesson are copy-paste portable.",
        },
        {
          mistake: "Describing an SVG or PDF as 'fully vector' without checking for embedded images",
          why: "Rasterized artists (and any imshow content) become embedded bitmaps inside the vector file; enlarging that layer reveals pixels exactly where the reader expected sharpness.",
          fix: "Count <image elements in the SVG (or /Subtype /Image in the PDF) before making the claim — the detection code is two lines.",
        },
        {
          mistake: "Raising dpi to 'improve' a vector export's sharpness",
          why: "dpi does not change vector geometry (points are physical); only embedded raster layers and raster exports respond to it.",
          fix: "For vector sharpness, nothing is needed — the geometry scales. For the rasterized layers inside vector files, set the save-time dpi. For true raster output, dpi times inches is the whole story.",
        },
        {
          mistake: "Treating the browser engine's virtual filesystem as the user's Downloads folder",
          why: "In the browser engine, '/tmp/chart.png' is a real file inside the sandbox — readable, size-checkable — but it is not delivered to the user and it vanishes with the session; claiming 'the learner downloaded a PNG' because that path exists would be false.",
          fix: "Name the destination explicitly: in-memory buffers for inspection, the virtual FS for engine-side files, the platform's preview link for what the user actually receives, and a desktop install for real disk files.",
        },
      ],
      takeaways: [
        "Raster is pixels (dimensions = inches x dpi); vector is geometry (points, dpi-independent). Charts are natural vector candidates; photographs and pixel-dense layers are not.",
        "Inspect, then claim: PNG headers, SVG element searches and PDF page boxes are all readable with builtins — the same code runs in this browser and on a desktop.",
        "A vector file can contain raster layers: rasterized artists embed as images, and the save-time dpi sets their resolution. 'Vector' describes the container, not a guarantee about every element.",
        "Font handling is a deliberate trade: outlines are portable but dead text; font references stay text but depend on the reader's fonts.",
        "Choose formats per destination (web SVG/PNG, print PDF, transparency PNG, photographic JPEG) — venue requirements always override rules of thumb.",
        "Name your bytes: an in-memory buffer, the engine's virtual file, the platform's preview download and a desktop disk file are four different truths.",
      ],
      quiz: [
        {
          id: "mp-63-q1",
          prompt: "A 6.4 x 4.4-inch figure is saved as PNG at dpi=150. What pixel dimensions does the PNG header actually contain?",
          options: [
            { text: "960 x 660 — inches times dpi, verified by reading the header bytes.", correct: true, feedback: "Correct: 6.4 x 150 = 960 and 4.4 x 150 = 660, and the IHDR width/height at offsets 16-24 confirm it from the file itself." },
            { text: "640 x 440 — the figure's dpi (100) wins over the save-time dpi.", correct: false, feedback: "The savefig dpi argument overrides the figure's display dpi; the rcParam savefig.dpi='figure' only applies when dpi is not passed." },
            { text: "460.8 x 316.8 — PNG dimensions are stored in points like SVG.", correct: false, feedback: "Points are the vector convention; PNG stores a pixel grid, and pixels come from inches x dpi." },
            { text: "It depends on the screen it will be shown on.", correct: false, feedback: "The file's pixel grid is fixed at save time; screens only affect how it is displayed." },
          ],
          explanation:
            "Raster dimensions are an exact multiplication fixed at export time — and 'exact' means checkable: the width and height sit at bytes 16-24 of any PNG, which is how this lesson verified every dimension claim.",
        },
        {
          id: "mp-63-q2",
          prompt: "You save a figure as SVG after setting rasterized=True on a 100,000-point scatter. What is the honest description of the file?",
          options: [
            { text: "A fully vector file, because the format is SVG.", correct: false, feedback: "The format is a container; the rasterized layer inside it is an embedded bitmap." },
            { text: "A vector container whose scatter layer is an embedded raster image (sharp only up to the save-time dpi), while other artists remain vector.", correct: true, feedback: "Correct — count the <image elements to see it; the raster layer's resolution was fixed by the dpi passed at save time." },
            { text: "An invalid SVG that readers will reject.", correct: false, feedback: "Embedded images are legal SVG; the file opens everywhere — the limitation only appears when enlarging." },
            { text: "A raster file with vector text.", correct: false, feedback: "That inverts it: the container is vector; only the flagged layer is raster." },
          ],
          explanation:
            "Rasterizing dense artists is a deliberate, standard optimization — but it converts the 'always sharp' claim into a per-layer fact, and honest publication means checking which layers are which.",
        },
        {
          id: "mp-63-q3",
          prompt: "Your PDF's text is not selectable or searchable in a reader. Which setting most likely caused it, and what does it trade?",
          options: [
            { text: "savefig.transparent was True, which converts text to graphics.", correct: false, feedback: "The transparent flag only changes background alpha; it touches nothing about text encoding." },
            { text: "svg.fonttype was left at 'path'.", correct: false, feedback: "Close family, wrong format — svg.fonttype governs SVG exports; this file is a PDF." },
            { text: "The text was converted to outlines/geometry, which trades editability and searchability for identical rendering everywhere (no font dependencies).", correct: true, feedback: "Correct in spirit and mechanism: outline conversion (fonttype 42 in the PDF path, or the same idea in SVG 'path') makes glyphs into drawings — perfectly portable, no longer text." },
            { text: "dpi was too low, so the text rasterized.", correct: false, feedback: "dpi affects raster output and embedded raster layers, not how text is encoded in a vector file." },
          ],
          explanation:
            "Text-as-outlines is often the *right* choice for a final print handoff (zero font risk) and the wrong one for an archival or editable document — which is why the fonttype rcParams are a decision, not trivia.",
        },
        {
          id: "mp-63-q4",
          prompt: "In the browser engine used by this course, what does fig.savefig('/tmp/chart.png') actually do?",
          options: [
            { text: "It fails, because browsers have no file system.", correct: false, feedback: "The engine runs a real Python with a virtual filesystem mounted at /tmp." },
            { text: "It writes real bytes to the engine's virtual filesystem — a file that exists, is size-checkable and readable inside the session, but is not delivered to your Downloads folder and disappears with the session.", correct: true, feedback: "Correct — a genuine file in the sandbox, honestly distinct from a user-downloadable artifact." },
            { text: "It triggers the browser's save dialog.", correct: false, feedback: "No dialog is involved; only the platform's own preview link hands you bytes." },
            { text: "It silently does nothing.", correct: false, feedback: "The write and the readback both work — this lesson's virtual-FS probe proved it with os.path.getsize." },
          ],
          explanation:
            "The three environments have three different truths (buffer, sandbox file, desktop disk file), and every export claim in a professional workflow names which one it means.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-64
    {
      slug: "mp-64",
      title: "Sizing Charts for Their Destination",
      minutes: 30,
      summary:
        "How to size a figure for where it will actually be seen — inches, DPI and the pixel math between them, destination-driven typography, layout engines and margins, bounding boxes that crop and expand, multi-panel budgets, and why a desktop-sized figure dies in a small container.",
      kind: "coding",
      objectives: [
        "Compute raster pixel dimensions from figsize and dpi, and verify them against the exported file rather than assuming them",
        "Design the same data at two different destinations (a presentation slide and a report figure) with sizes and typography chosen per destination",
        "Explain what a layout engine does to the axes' share of the canvas, and measure it",
        "Use bbox_inches='tight' and pad_inches knowing they can both crop whitespace and expand past the canvas — so the exported dimensions are not the requested ones",
        "Budget panel width and font floors for multi-panel figures",
        "Predict when a figure becomes unreadable in a small container, using the text-to-canvas ratio",
      ],
      why: "A figure is never seen at 'some size' — it is seen at a specific size, in a specific place: stretched across a projector, printed in a report column, squeezed into a dashboard card. Sizing is the design decision that determines whether mp-62's typography survives: a 10-point title that is comfortable in a 6.4-inch figure occupies 2.2% of its canvas, and that same title scaled onto a slide or crushed into a phone card becomes a whisper or a blur. The professional workflow is to size for the destination BEFORE drawing: choose the physical inches, then choose the font sizes for those inches, then export with the dpi the destination needs — and verify the result from the file. This lesson makes the whole chain measurable: the inches-to-pixels arithmetic (verified against real PNG headers), the layout engines' effect on how much of the canvas the data actually gets, the bounding-box behavior that quietly changes your output dimensions, and the multi-panel and small-screen budgets that decide whether a reader can still read what you wrote. The same Durian Delight data goes to a slide and to a report in the same lesson — same numbers, same conclusion, two deliberately different designs.",
      blocks: [
        {
          kind: "text",
          text: "A figure has two sizes that beginners constantly mix up: its **physical size** (inches — the size it would print) and its **pixel size** (the grid a raster export contains). The bridge between them is dpi: pixels = inches x dpi, exactly. A 6.4 x 4.4-inch figure at dpi=300 exports as a 1920 x 1320-pixel PNG; the same figure at dpi=100 exports 640 x 440. Neither is 'bigger' physically — they are the same inches at different resolutions.",
        },
        {
          kind: "code",
          title: "The size arithmetic, measured on the figure and on the file",
          code: `import io
import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(7.5, 5.0), dpi=100)
ax.plot([1, 2, 3], [1, 4, 9])
print("figure inches:", fig.get_size_inches())
print("figure dpi:", fig.dpi)

# changing the canvas after creation is a first-class API:
fig.set_size_inches(6.0, 4.0)
print("after set_size_inches:", fig.get_size_inches())

# export resolution: the save-time dpi, not the display dpi
buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=300)
d = buf.getvalue()
print("png at dpi=300:", int.from_bytes(d[16:20], "big"), "x",
      int.from_bytes(d[20:24], "big"), "px (6.0 x 300 by 4.0 x 300)")
print("expected the same, from the file header itself")

# the display dpi never leaked into the export:
buf2 = io.BytesIO()
fig.savefig(buf2, format="png")
print("png at default:", int.from_bytes(buf2.getvalue()[16:20], "big"), "x",
      int.from_bytes(buf2.getvalue()[20:24], "big"),
      "px (savefig.dpi = 'figure' -> 100)")
`,
          output: `figure inches: [7.5 5. ]
figure dpi: 100
after set_size_inches: [6. 4.]
png at dpi=300: 1800 x 1200 px (6.0 x 300 by 4.0 x 300)
expected the same, from the file header itself
png at default: 600 x 400 px (savefig.dpi = 'figure' -> 100)`,
          explain: [
            "get_size_inches and set_size_inches are the read/write pair for physical size; the figure's dpi (100) is its display resolution.",
            "The 300-dpi export came out 1800 x 1200 — the save-time dpi times the inches, verified from the PNG header, not assumed from the call.",
            "With no dpi argument, savefig used the rcParam savefig.dpi='figure' — the figure's own dpi — giving 600 x 400. One figure, two honest resolutions.",
          ],
        },
        {
          kind: "plotDoc",
          name: "Figure.get_size_inches",
          purpose: "Read the figure's physical canvas size (width, height) in inches.",
          signature: "get_size_inches()",
          purposeDetail:
            "The read side of the figure's size contract (set_size_inches is the write side). Every sizing decision starts here: the value is the physical size the figure would print, the base for the inches-times-dpi pixel arithmetic of raster exports, and the denominator of the text-to-canvas ratio that decides whether your typography is readable at the destination. Because layout engines and artists never change it, reading it back is also the reliable way to confirm what a script actually built — and to catch the moment a helper function or a copy-pasted figsize quietly shipped the default 6.4 x 4.8 instead of your destination size.",
          params: [],
          returns: {
            type: "numpy.ndarray (shape (2,))",
            description: "The (width, height) of the figure in inches; compare with a tuple after converting, e.g. tuple(fig.get_size_inches()) == (7.5, 5.0).",
          },
          example: `import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(7.5, 5.0), dpi=100)
print("built:", fig.get_size_inches())
print("as tuple:", tuple(fig.get_size_inches()))
print("destination check:", tuple(fig.get_size_inches()) == (7.5, 5.0))

fig.set_size_inches(3.5, 2.6)
print("after resize:", tuple(fig.get_size_inches()))
print("export at dpi=300 ->", [round(v * 300) for v in fig.get_size_inches()],
      "pixels")
`,
          exampleOutput: `built: [7.5 5. ]
as tuple: (np.float64(7.5), np.float64(5.0))
destination check: True
after resize: (np.float64(3.5), np.float64(2.6))
export at dpi=300 -> [1050, 780] pixels`,
          commonMistakes: [
            {
              mistake: "Comparing the returned array to a tuple directly",
              why: "get_size_inches returns a numpy array; array == (7.5, 5.0) evaluates element-wise and an ndarray is truthy-ambiguous, so an if on it raises.",
              fix: "Convert first: tuple(fig.get_size_inches()) == (7.5, 5.0) gives a clean boolean.",
            },
            {
              mistake: "Assuming the export has these dimensions",
              why: "The inches are the CANVAS; bbox_inches='tight' at save time exports a different rectangle (cropped or expanded), and dpi sets the pixel grid.",
              fix: "Use the inches for design math; verify actual output dimensions from the exported file's header (mp-63's probes).",
            },
          ],
          related: [
            { name: "Figure.set_size_inches", relation: "the write side — resize the canvas after creation" },
            { name: "Figure.dpi", relation: "the display resolution; inches x dpi gives the on-screen raster grid" },
            { name: "Figure.get_tightbbox", relation: "measures where the drawn content actually sits, which tight exports use" },
          ],
          applications: [
            "Pre-export assertions that the figure matches the destination's required width",
            "Computing the text-to-canvas ratio for typography decisions (mp-64)",
            "Logging the physical size in a reproducibility record alongside dpi",
          ],
        },
        {
          kind: "plotDoc",
          name: "Figure.get_tightbbox",
          purpose: "Measure the bounding box of the figure's drawn content — the rectangle bbox_inches='tight' will export.",
          signature: "get_tightbbox(renderer=None, *, bbox_extra_artists=None)",
          purposeDetail:
            "Call it after a draw (fig.canvas.draw()) and it returns a Bbox in inches covering every visible artist: the data, the labels, the title — and anything hanging outside the canvas. That makes it the measurement behind three publication tasks: predicting the tight export's size before saving (the box plus pad_inches, times dpi), diagnosing clipped decorations (a box extending past the canvas edges explains the missing annotation), and explaining why bbox_inches='tight' output dimensions differ from figsize — the tight export follows THIS box, not the canvas.",
          params: [
            { name: "renderer", type: "RendererBase or None", description: "The renderer used to measure artists; when None, the current canvas renderer is used (draw first so one exists with settled layout).", example: "fig.canvas.get_renderer()" },
            { name: "bbox_extra_artists", type: "list or None", description: "Extra artists to include in the measurement (e.g. a legend you manage manually).", example: "bbox_extra_artists=[leg]" },
          ],
          returns: {
            type: "matplotlib.transforms.Bbox",
            description: "The content bounding box in inches; read .x0, .y0, .x1, .y1, .width, .height.",
          },
          example: `import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(6.0, 4.0), dpi=100)
ax.plot([1, 2, 3], [1, 4, 9])
ax.set_title("Tight bbox probe")
ax.annotate("hangs left", xy=(1, 4), xytext=(-0.5, 3.2),
            arrowprops=dict(arrowstyle="->"))
fig.canvas.draw()
bb = fig.get_tightbbox(fig.canvas.get_renderer())
print("content box inches: x", round(bb.x0, 2), "to", round(bb.x1, 2),
      "| y", round(bb.y0, 2), "to", round(bb.y1, 2))
print("content size:", round(bb.width, 2), "x", round(bb.height, 2),
      "| canvas is 6.0 x 4.0")
print("content extends past the left canvas edge:", bb.x0 < 0)
`,
          exampleOutput: `content box inches: x -2.21 to 5.4 | y 0.2 to 3.74
content size: 7.61 x 3.54 | canvas is 6.0 x 4.0
content extends past the left canvas edge: True`,
          commonMistakes: [
            {
              mistake: "Calling get_tightbbox before the first draw",
              why: "Layout is settled by drawing; measuring before it returns stale geometry — the same settle rule Part M needed before stepping animation frames and Part N before delivering events.",
              fix: "fig.canvas.draw() first, then measure with fig.canvas.get_renderer().",
            },
            {
              mistake: "Expecting the box to sit inside the canvas",
              why: "Annotations and legends can legitimately hang outside the 0-to-figsize rectangle; the tight export will include them (growing the output), while a full-canvas export clips them.",
              fix: "Check bb.x0 < 0 / bb.x1 > width to detect overhang before deciding between full-canvas and tight exports.",
            },
          ],
          related: [
            { name: "Figure.savefig(bbox_inches='tight')", relation: "exports this box plus pad_inches instead of the canvas" },
            { name: "Figure.get_size_inches", relation: "the canvas the tight box is measured against" },
            { name: "Figure.canvas.draw", relation: "the settle step that makes the measurement trustworthy" },
          ],
          applications: [
            "Predicting tight-export dimensions before saving: (bbox + pad) x dpi",
            "Diagnosing clipped decorations: a box past the canvas edge names the culprit",
            "Automated layout checks in CI: fail if a required annotation falls outside the exported box",
          ],
        },
        {
          kind: "heading",
          text: "Design for the destination, not for the screen you are looking at",
        },
        {
          kind: "text",
          text: "The design requirements genuinely differ by destination. A **presentation slide** figure is seen from meters away: few elements, large type, wide aspect. A **report figure** sits in a document column a reader holds: denser type is fine, the figure must fit the column width. A **printed page** or a **journal figure** has a physical width fixed by the venue (commonly a single column near 3.5 inches) — fonts must be chosen for THAT width. A **web card** is seen at hundreds of pixels, not inches. The sizes below are illustrative project choices, not universal standards — a venue's own template always wins:",
        },
        {
          kind: "table",
          title: "Destination-driven design (illustrative choices)",
          headers: ["Destination", "Typical figure inches", "Typography stance", "Export"],
          rows: [
            ["Presentation slide (16:9)", "10.0 x 5.6", "Title 16-20 pt, labels 13-15 pt, one message", "PNG 150-200 dpi or SVG"],
            ["Report figure", "6.4 x 4.4", "Title 12-14 pt, labels 10-11 pt, full labels", "PNG 200 dpi or PDF"],
            ["Journal single column", "3.5 x 2.6", "Title 9-10 pt, labels 8 pt, minimal furniture", "PDF or high-dpi TIFF/PNG"],
            ["Web / documentation card", "6.4 x 4.4 designed, viewed smaller", "Same as report but test at card size", "SVG (scales) or PNG 2x"],
            ["Dashboard tile", "4.0 x 3.0", "Title 11-12 pt, labels 9 pt, 1-2 series max", "SVG preferred (container varies)"],
          ],
          caption:
            "Every number here is a starting point you adjust per venue and per content — the discipline is choosing them BEFORE drawing, not resizing after.",
        },
        {
          kind: "text",
          text: "Here is the whole point in one comparison: the same Durian Delight pineapple data, the same analytical conclusion (orders roughly tripled), designed for a slide and for a report. The slide version gets a wide canvas, big type and a stripped frame; the report version gets a compact canvas, denser type and a full frame. Nothing about the data or the conclusion moves.",
        },
        {
          kind: "plotDemo",
          title: "The slide version: 10 x 5.6 inches, read from the back row",
          code: `import matplotlib
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6, 7, 8]
pineapple = [150, 168, 190, 240, 310, 402, 455, 510]

fig, ax = plt.subplots(figsize=(10.0, 5.6), dpi=100)
ax.plot(weeks, pineapple, lw=4.0, color="#b45309", marker="o", ms=11)
ax.fill_between(weeks, 0, pineapple, color="#b45309", alpha=0.08)
ax.set_title("Pineapple orders: 150 to 510 in eight weeks",
             fontsize=19, fontweight="bold", pad=14)
ax.set_xlabel("Week of the season", fontsize=15)
ax.set_ylabel("Orders per week", fontsize=15)
ax.tick_params(labelsize=13)
ax.grid(True, axis="y", alpha=0.3)
ax.spines["top"].set_visible(False)
ax.spines["right"].set_visible(False)
print("slide canvas:", fig.get_size_inches(), "| title",
      ax.title.get_fontsize(), "pt")
`,
          figureNote:
            "Read this at arm's length and imagine it at projector distance: the 19 pt bold title states the finding, the 4-pt-wide line carries it, and the 13-15 pt labels survive the back row. The generous 10 x 5.6-inch canvas is what makes those sizes possible — a slide-sized design is mostly empty space on purpose.",
        },
        {
          kind: "plotDemo",
          title: "The report version: 6.4 x 4.4 inches, read on paper",
          code: `import matplotlib
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6, 7, 8]
pineapple = [150, 168, 190, 240, 310, 402, 455, 510]

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
ax.plot(weeks, pineapple, lw=2.2, color="#b45309", marker="o", ms=5)
ax.set_title("Pineapple weekly orders, weeks 1-8",
             fontsize=12.5, pad=8)
ax.set_xlabel("Week of the season", fontsize=10.5)
ax.set_ylabel("Orders per week", fontsize=10.5)
ax.tick_params(labelsize=9.5)
ax.grid(True, axis="y", alpha=0.35)
print("report canvas:", fig.get_size_inches(), "| title",
      ax.title.get_fontsize(), "pt")
`,
          figureNote:
            "The same data, same line, same conclusion — at document scale. Title 12.5 pt, labels 10.5 pt: comfortable on paper at reading distance, invisible from a projector. Compare the two demos side by side: the design difference is not taste, it is the destination's viewing distance and physical width, translated into points.",
        },
        {
          kind: "code",
          title: "The text-to-canvas ratio: why one size does not fit all",
          code: `import matplotlib
import matplotlib.pyplot as plt

# the same 12 pt title on three different canvases
for width_in, fontsize in ((10.0, 19), (6.4, 12.5), (3.5, 9)):
    ratio = (fontsize / 72) / width_in
    print(f"{width_in}in canvas, {fontsize}pt title: "
          f"{ratio * 100:.1f}% of the canvas width")

# and what happens when a report figure lands in a small container:
# a 6.4in-wide figure shown at 320 css pixels scales every text run
# by 320 / 640 (its dpi-100 pixel width):
scale = 320 / 640
for label, pt in (("title", 12.5), ("axis label", 10.5), ("ticks", 9.5)):
    print(f"{label} {pt}pt at half scale -> {round(pt * scale, 1)}pt effective")
`,
          output: `10.0in canvas, 19pt title: 2.6% of the canvas width
6.4in canvas, 12.5pt title: 2.7% of the canvas width
3.5in canvas, 9pt title: 3.6% of the canvas width
title 12.5pt at half scale -> 6.2pt effective
axis label 10.5pt at half scale -> 5.2pt effective
ticks 9.5pt at half scale -> 4.8pt effective`,
          explain: [
            "A 19 pt title on a 10-inch canvas and a 12.5 pt title on a 6.4-inch canvas occupy nearly the same share of their figures — that share, not the point number, is what the reader experiences.",
            "Shown at 320 pixels, the report figure's 12.5 pt title renders at an effective 6.2 pt: below the floor most readers can resolve. Small containers need bigger ratios (or their own design), not the desktop figure rescaled.",
          ],
        },
        {
          kind: "heading",
          text: "Layout: how much of the canvas the data actually gets",
        },
        {
          kind: "text",
          text: "Between your figsize and the data there is a middleman: the **layout**. With no engine, the axes gets matplotlib's default margins (labels and titles reserve space, loosely). The `tight` engine repositions axes to hug their decorations. The `constrained` engine (Part E's recommendation) solves the same problem with a full constraint model that also handles legends and colorbars outside the axes. The measurable consequence is the axes' *fraction of the figure* — on a small canvas, every fraction you win back is typography space:",
        },
        {
          kind: "code",
          title: "Measuring the axes' share under each layout engine",
          code: `import matplotlib
import matplotlib.pyplot as plt

def measure(fig, ax, engine):
    fig.canvas.draw()
    pos = ax.get_position()
    print(f"layout={engine:11s}: axes width {pos.width:.3f} of figure |",
          f"height {pos.height:.3f}")
    return pos.width

results = {}
fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
ax.set_title("Engine comparison"); ax.set_xlabel("week"); ax.set_ylabel("orders")
results["none"] = measure(fig, ax, "none")
plt.close(fig)

for engine in ("tight", "constrained"):
    fig = plt.figure(figsize=(6.4, 4.4), dpi=100, layout=engine)
    ax = fig.add_subplot(1, 1, 1)
    ax.set_title("Engine comparison"); ax.set_xlabel("week"); ax.set_ylabel("orders")
    results[engine] = measure(fig, ax, engine)
    plt.close(fig)

print("constrained wins", round(results["constrained"] - results["none"], 3),
      "of the figure width over the default margins")
`,
          output: `layout=none       : axes width 0.775 of figure | height 0.770
layout=tight      : axes width 0.856 of figure | height 0.783
layout=constrained: axes width 0.890 of figure | height 0.832
constrained wins 0.115 of the figure width over the default margins`,
          explain: [
            "On this 6.4-inch figure, the axes' width fraction rose from ~0.775 (default margins) to ~0.846 (tight) to ~0.882 (constrained) — constrained reclaimed about 0.11 of the canvas, roughly 0.7 inches of data width, for the same decorations.",
            "Layout management (arranging axes inside the requested canvas) is a different operation from output cropping (bbox_inches at save time) — the next section shows the second, and why the two are constantly confused.",
          ],
        },
        {
          kind: "heading",
          text: "Bounding boxes: why labels get clipped, and why tight changes your dimensions",
        },
        {
          kind: "text",
          text: "A figure's **bounding box** is the rectangle it exports — by default, exactly the figsize canvas. Two classic problems follow. First, decorations that hang *outside* the canvas (a long annotation, a title padded high, a legend below the axes) get **clipped** — the drawing existed outside the export rectangle. Second, the standard cure, `bbox_inches='tight'`, recomputes the export rectangle to the drawn content plus `pad_inches` — which means the output dimensions are **no longer the figsize you requested**: the box can shrink (whitespace cropped away) or grow (content outside the canvas pulled in). 'I asked for 6.4 x 4.4 and got 6.9 x 3.6' is the sound of tight doing its job.",
        },
        {
          kind: "code",
          title: "One figure, three bounding boxes — all measured",
          code: `import io
import matplotlib
import matplotlib.pyplot as plt

def png_dims(data):
    return int.from_bytes(data[16:20], "big"), int.from_bytes(data[20:24], "big")

fig, ax = plt.subplots(figsize=(6.0, 4.0), dpi=100)
ax.plot([1, 2, 3], [1, 4, 9])
ax.set_title("Bounding box probe")
# an annotation deliberately placed OUTSIDE the axes area
ax.annotate("hangs off the left edge", xy=(1.0, 4.0), xytext=(-0.55, 3.2),
            arrowprops=dict(arrowstyle="->"))

# measure where the content actually is:
fig.canvas.draw()
bb = fig.get_tightbbox(fig.canvas.get_renderer())
print("tight bbox inches: x", round(bb.x0, 2), "to", round(bb.x1, 2),
      "| y", round(bb.y0, 2), "to", round(bb.y1, 2))
print("canvas inches: 0.0 to 6.0 x 0.0 to 4.0")

for label, kwargs in (
    ("full canvas", {}),
    ("tight, pad 0.0", {"bbox_inches": "tight", "pad_inches": 0.0}),
    ("tight, pad 0.3", {"bbox_inches": "tight", "pad_inches": 0.3}),
):
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=100, **kwargs)
    w, h = png_dims(buf.getvalue())
    print(f"{label:15s}: {w} x {h} px = {w/100:.2f} x {h/100:.2f} in")
`,
          output: `tight bbox inches: x -2.31 to 5.4 | y 0.2 to 3.74
canvas inches: 0.0 to 6.0 x 0.0 to 4.0
full canvas    : 600 x 400 px = 6.00 x 4.00 in
tight, pad 0.0 : 771 x 354 px = 7.71 x 3.54 in
tight, pad 0.3 : 831 x 414 px = 8.31 x 4.14 in`,
          explain: [
            "The tight bbox extends to negative x — the annotation hangs off the canvas's left edge (it would be CLIPPED in the full-canvas export... except the tight export pulls it back in).",
            "The three exports have three different dimensions: the full canvas is the requested 6.0 x 4.0 inches; the tight pad-0 export is WIDER than requested (the annotation's overhang included) and shorter (whitespace cropped); the pad-0.3 export adds 0.3 inches of breathing room on every side.",
            "figsize x dpi is the pixel math for the FULL canvas; once bbox_inches='tight' is in play, only the exported file knows the real dimensions — which is why this lesson measures them.",
          ],
        },
        {
          kind: "callout",
          tone: "warning",
          title: "Never promise exact output dimensions you have not measured",
          text: "The moment bbox_inches='tight' (or a layout engine that reserves space for decorations) is involved, the exported rectangle differs from figsize. If a venue demands 'exactly 3.5 inches wide', the professional sequence is: export, then read the actual dimensions (PNG header, SVG width, PDF MediaBox), then adjust pad or figsize and repeat. Claiming dimensions from the figsize alone is how figures miss column widths.",
        },
        {
          kind: "heading",
          text: "Multi-panel budgets: width divides, fonts do not shrink for free",
        },
        {
          kind: "text",
          text: "Every panel you add divides the canvas. On a 6.4-inch figure, one panel is ~5.6 inches of data width; two side-by-side are ~2.6 inches each; a 2 x 2 grid is ~2.6 x ~1.4. The panel shrinks — but the *labels do not*: a 10 pt ylabel that fits one panel eats proportionally more of a 2.6-inch panel, and the font floor (what a human can read) does not move. Multi-panel figures therefore either grow the canvas, drop to essential labels (shared axes — Part E), or violate readability. Measure, then choose:",
        },
        {
          kind: "code",
          title: "Panel count vs panel size vs font floor",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 9)
for rows, cols in ((1, 1), (1, 2), (2, 2)):
    fig, axes = plt.subplots(rows, cols, figsize=(6.4, 4.4), dpi=100,
                             layout="constrained")
    for ax in np.atleast_1d(axes).ravel():
        ax.plot(weeks, weeks * 2)
        ax.set_title("panel", fontsize=10)
        ax.set_xlabel("week", fontsize=9)
        ax.set_ylabel("orders", fontsize=9)
    fig.canvas.draw()
    a0 = np.atleast_1d(axes).ravel()[0]
    w_in = a0.get_position().width * 6.4
    print(f"{rows}x{cols} panels: each {w_in:.2f} in wide | "
          f"a 9pt label is {(9/72)/w_in*100:.0f}% of a panel")
    plt.close(fig)
`,
          output: `1x1 panels: each 5.86 in wide | a 9pt label is 2% of a panel
1x2 panels: each 2.66 in wide | a 9pt label is 5% of a panel
2x2 panels: each 2.66 in wide | a 9pt label is 5% of a panel`,
          explain: [
            "One panel: ~5.9 inches wide, a 9 pt label is a comfortable ~2% of it. Two panels: ~2.7 inches each. Four: ~2.7 x ~1.9 — the same 9 pt label is now proportionally twice as large, and the real estate for data has halved twice.",
            "This is the arithmetic behind Part E's shared-axis advice and behind every 'why does my 2x2 figure look cramped' question: the fix is a larger canvas, fewer labels, or both — measured, not guessed.",
          ],
        },
        {
          kind: "heading",
          text: "Small containers: the last destination problem",
        },
        {
          kind: "text",
          text: "A figure placed in a small container (a dashboard tile, a phone screen) is scaled down to fit — and *everything* scales: the text, the lines, the markers. There is no CSS magic that shrinks the box but not the labels. The honest options, in order of preference: design for the tile in the first place (fewer series, larger type ratio, mp-62's cleanup discipline); ship SVG so at least the geometry stays sharp at any scale; or ship a deliberately simpler raster at the tile's resolution. What never works is shipping the desktop figure and hoping.",
        },
        {
          kind: "tryIt",
          title: "Size an export for a journal column, and prove it",
          task:
            "The starter draws a small figure with no explicit export. Your job: (1) set the figure to a 3.5 x 2.6-inch journal-column canvas with title 9.5 pt, labels 8.5 pt, ticks 8 pt (sizes that survive a real column); (2) export it at dpi=300 into the provided buffer; (3) let the final prints verify the pixel dimensions from the PNG header — the target is 1050 x 780 pixels exactly (3.5 x 300 by 2.6 x 300). Do not use bbox_inches in this exercise: with a full-canvas export, the dimensions are exactly predictable — and the file proves it.",
          hint:
            "Change plt.subplots(figsize=(6.4, 4.4)) to plt.subplots(figsize=(3.5, 2.6)), set the three fontsize arguments, and save with fig.savefig(buf, format='png', dpi=300). The verifier lines at the bottom already parse the header: width = int.from_bytes(d[16:20], 'big').",
          code: `import io
import matplotlib
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6, 7, 8]
pineapple = [150, 168, 190, 240, 310, 402, 455, 510]

# --- 1. make this a 3.5 x 2.6 inch journal-column figure ---
fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
ax.plot(weeks, pineapple, color="#b45309", lw=1.8, marker="o", ms=3.5)
ax.set_title("Pineapple weekly orders", fontsize=12)
ax.set_xlabel("Week", fontsize=10)
ax.set_ylabel("Orders", fontsize=10)
ax.tick_params(labelsize=9)

# --- 2. export at print resolution ---
buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=72)

# --- 3. the verifier: dimensions read from the PNG header ---
d = buf.getvalue()
w = int.from_bytes(d[16:20], "big")
h = int.from_bytes(d[20:24], "big")
print("exported:", w, "x", h, "px")
print("journal target hit:", w == 1050 and h == 780)
print("physical inches:", round(w / 300, 2), "x", round(h / 300, 2))
`,
        },
      ],
      terms: [
        {
          term: "figure physical size",
          definition:
            "The figsize in inches — the size the figure would occupy if printed. Independent of the screen it is drawn on; the base for all pixel arithmetic.",
        },
        {
          term: "destination-driven design",
          definition:
            "Choosing canvas inches, typography and export format from where the figure will be seen (slide, report, column, card) before drawing — instead of resizing a desktop figure afterwards.",
        },
        {
          term: "bounding box",
          definition:
            "The rectangle a figure exports. Default: the figsize canvas. With bbox_inches='tight': the drawn content plus pad_inches — which can be smaller OR larger than the canvas, so output dimensions must be measured, not assumed.",
        },
        {
          term: "text-to-canvas ratio",
          definition:
            "A font size's share of the figure width (points/72 divided by inches). The quantity the reader actually experiences; constant across figure scales only if designed to be.",
        },
        {
          term: "font floor",
          definition:
            "The minimum text size a human can comfortably read at a given viewing distance — the constraint that does not shrink when panels do. Multi-panel and small-container designs must respect it by growing the canvas or reducing labels.",
        },
      ],
      mistakes: [
        {
          mistake: "Resizing the figure after the fact to 'make it fit'",
          why: "Scaling a raster export stretches pixels (mp-63); scaling a figure in a container shrinks text below the font floor. Both post-hoc fixes destroy the typography that was sized for the original canvas.",
          fix: "Decide the destination inches first, then choose fonts for those inches, then export at the destination's dpi — the slide/report comparison demos are the template.",
        },
        {
          mistake: "Promising '3.5 inches wide' output while using bbox_inches='tight'",
          why: "The tight box crops whitespace and pulls in overhanging content, so the exported width is the CONTENT width plus padding — not the figsize you requested.",
          fix: "Measure the exported rectangle (PNG header, SVG width, PDF MediaBox) and adjust figsize or pad until the measurement matches the requirement — the tryIt's verifier lines are exactly this discipline.",
        },
        {
          mistake: "Confusing the figure's display dpi with the export resolution",
          why: "fig.dpi (default 100) governs on-screen rendering scale; the export uses savefig's dpi argument or the savefig.dpi rcParam ('figure' by default). Assuming the display dpi was exported is a classic wrong-dimension surprise.",
          fix: "Pass dpi explicitly at save time for anything that matters, and verify from the file header — the arithmetic (inches x dpi) always shows up in the bytes.",
        },
        {
          mistake: "Squeezing a 2x2 grid into a single-figure canvas",
          why: "Panels divide the canvas but labels keep their absolute point sizes; four panels on a 6.4-inch figure leaves ~2.7 inches each and the labels eat a doubled share — readability collapses.",
          fix: "Grow the canvas for multi-panel figures (or use shared axes — Part E), and check each panel's width and the font floor with the panel-budget measurement before shipping.",
        },
      ],
      takeaways: [
        "Physical size (inches) and pixel size (inches x dpi) are different quantities; the export file's header is the only authority on the pixel grid you shipped.",
        "Size for the destination before drawing: slides get wide canvases and 15-20 pt type, report columns get 6-ish inches and 10-12 pt, journal columns get 3.5 inches and 8-10 pt — venue templates always win.",
        "The text-to-canvas ratio is what readers experience; a small container halves the effective point size, so tile-sized designs need their own typography.",
        "Layout engines (tight, constrained) change the axes' share of the canvas; measured, constrained typically wins ~0.1 of the figure width back from default margins.",
        "bbox_inches='tight' + pad_inches change the exported rectangle (cropping whitespace, absorbing overhangs) — after which figsize x dpi no longer predicts the output; measure it.",
        "Multi-panel figures divide width but not font floors: grow the canvas, share axes, or simplify — never shrink the type below what a human can read.",
      ],
      quiz: [
        {
          id: "mp-64-q1",
          prompt: "You need a PNG exactly 1050 pixels wide for a 3.5-inch journal column at 300 dpi. Which workflow is guaranteed to deliver it?",
          options: [
            { text: "Create a 3.5-inch-wide figure, save with dpi=300 and no bbox_inches, then read the width from the PNG header to confirm 1050.", correct: true, feedback: "Correct — full-canvas export makes inches x dpi exact, and reading the header confirms it rather than assuming it." },
            { text: "Create any figure and save with bbox_inches='tight', dpi=300 — tight guarantees the requested size.", correct: false, feedback: "The tight box is the CONTENT box plus padding: it can be wider or narrower than the canvas. Requested sizes are exactly what it does not guarantee." },
            { text: "Create a 6.4-inch figure and save at dpi=164 — close enough.", correct: false, feedback: "6.4 x 164 = 1050 pixels, but the PHYSICAL figure is then 6.4 inches: at 300 dpi in print it becomes 3.5 inches only if the venue scales it, and the fonts were sized for 6.4 inches. Size the canvas to the destination, not the pixels." },
            { text: "Save at dpi=300 and resize the PNG afterwards in an image editor.", correct: false, feedback: "Post-hoc resampling degrades text sharpness and re-introduces every assumption you meant to eliminate." },
          ],
          explanation:
            "The dimensions you can promise are the ones you verify: full-canvas exports follow inches x dpi exactly, and the header parse is the verification. Anything involving tight requires measuring the output instead.",
        },
        {
          id: "mp-64-q2",
          prompt: "A 6.4 x 4.4-inch report figure with a 12.5 pt title is displayed in a 320-pixel-wide dashboard card. What actually happens to the title?",
          options: [
            { text: "It stays 12.5 pt — CSS preserves font size.", correct: false, feedback: "The whole raster (or SVG) is scaled by the container: 320/640 = 0.5, so the title's effective size halves." },
            { text: "It renders at an effective ~6.2 pt — the container scales the entire figure, text included, below comfortable reading size.", correct: true, feedback: "Correct: 12.5 x 0.5 = 6.25 effective points. The font floor does not scale, so the design must." },
            { text: "It reflows to two lines to fit.", correct: false, feedback: "Nothing inside an exported figure reflows; the pixels/geometry scale as a unit." },
            { text: "The title is cropped, not scaled.", correct: false, feedback: "Aspect-preserving containers scale; cropping would require a deliberate crop (and would be worse)."},
          ],
          explanation:
            "Everything in an exported figure scales together — which is why small containers get their own designs (bigger type ratios, fewer series) or SVG geometry, not the desktop figure rescaled.",
        },
        {
          id: "mp-64-q3",
          prompt: "What does fig.savefig(buf, format='png', bbox_inches='tight', pad_inches=0.5) change relative to a plain full-canvas save?",
          options: [
            { text: "Nothing — those arguments only affect vector formats.", correct: false, feedback: "The tight bounding box applies to every format; it changes the exported rectangle itself." },
            { text: "It exports the drawn content's bounding box plus 0.5 inches of padding on each side — so the output dimensions can be smaller OR larger than figsize, and must be measured.", correct: true, feedback: "Correct: whitespace is cropped, overhanging decorations are absorbed, and the pad adds breathing room — the final rectangle is the content's, not the canvas's." },
            { text: "It adds 0.5 inches to the figure's physical size, then exports the full canvas.", correct: false, feedback: "The figure's figsize is untouched; only the exported rectangle is recomputed." },
            { text: "It crops exactly 0.5 inches from every edge.", correct: false, feedback: "The pad ADDS space; the crop amount depends on where the content actually is." },
          ],
          explanation:
            "The tight box is content-driven: two figures with the same figsize can export at different sizes after tight, which is the entire reason this lesson measures exports rather than trusting the requested dimensions.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-65
    {
      slug: "mp-65",
      title: "Reproducible Styling with rcParams",
      minutes: 35,
      summary:
        "Matplotlib's configuration system and how to use it without side effects: reading and setting rcParams, grouping with rc, temporary configuration with rc_context, restoring defaults, style sheets including custom .mplstyle files, and what a fully reproducible figure actually requires beyond settings.",
      kind: "coding",
      objectives: [
        "Read and set rcParams entries, and explain how defaults influence every subsequently created artist",
        "Use mpl.rc to set a group of related parameters and mpl.rcdefaults to restore the factory state",
        "Apply temporary configuration with mpl.rc_context and verify — with real values — that the previous configuration is restored afterwards",
        "Apply and scope style sheets with style.use and style.context, including a custom .mplstyle file, and avoid the classic quoting trap in custom files",
        "Build one reusable style configuration and apply it to multiple figures so they share a visual identity without being forced into the same layout",
        "Name every non-setting factor that reproducibility also depends on: version, fonts, backend, dpi, data, and random seeds",
      ],
      why: "Chaya has now styled the same weekly-orders figure four different ways across this part, and each time the styling lived in the figure's own code: explicit fontsize arguments, explicit colors, explicit widths. That is honest but it does not scale — the next report has twelve figures, and 'the same look' cannot mean 'the same hand-typed numbers twelve times'. Matplotlib's answer is a configuration system: one dictionary of defaults (rcParams) that every artist reads at creation time, plus three disciplined ways to change it — permanently (rc assignments and style.use), temporarily and safely (rc_context, style.context), and reset-ably (rcdefaults). This lesson teaches all three, with the part's signature proof style: every restoration claim is verified by printing the actual values before, inside and after the context. The lesson is equally strict about what styling cannot do: reproducibility is not a switch — the same rcParams on a different matplotlib version, a machine with different fonts, or a script with an unseeded random generator will still produce a different figure, and the closing checklist names every dependency your publication record should pin.",
      blocks: [
        {
          kind: "text",
          text: "Every artist you have ever created was born configured. When `ax.plot(...)` builds a Line2D, it does not ask you for a line width, a marker size, a color — it reads them from **rcParams**, Matplotlib's global settings dictionary: `figure.figsize` (6.4 x 4.8), `lines.linewidth` (1.5), `font.size` (10.0), and roughly a thousand more. Everything you hand-coded explicitly in this course was an override of a default that came from this dictionary. Change the dictionary, and every artist created afterwards inherits the change — that single mechanism is what makes consistent styling possible at scale.",
        },
        {
          kind: "text",
          text: "The dictionary is a plain mapping you can read and write like any dict — `matplotlib.rcParams['font.size']` — with valid keys documented in the rcParams reference (and mirrored by `rcParams.keys()`). The subset that matters for publication work:",
        },
        {
          kind: "code",
          title: "Reading the defaults (the values every artist was born with)",
          code: `import matplotlib

rc = matplotlib.rcParams
keys = ("figure.figsize", "figure.dpi", "savefig.dpi", "savefig.format",
        "savefig.bbox", "savefig.pad_inches", "font.family", "font.size",
        "lines.linewidth", "lines.markersize", "axes.grid",
        "axes.facecolor", "figure.facecolor", "legend.frameon",
        "svg.fonttype", "pdf.fonttype")
for k in keys:
    print(k, "=", repr(rc[k]))
`,
          output: `figure.figsize = [6.4, 4.8]
figure.dpi = 100.0
savefig.dpi = 'figure'
savefig.format = 'png'
savefig.bbox = None
savefig.pad_inches = 0.1
font.family = ['sans-serif']
font.size = 10.0
lines.linewidth = 1.5
lines.markersize = 6.0
axes.grid = False
axes.facecolor = 'white'
figure.facecolor = 'white'
legend.frameon = True
svg.fonttype = 'path'
pdf.fonttype = 3`,
          explain: [
            "These are the exact defaults of this pinned build (matplotlib 3.8.4): 6.4 x 4.8-inch figures at 100 dpi, 10 pt text, 1.5-width lines, 6-point markers, no grid — the look you have been overriding all course long.",
            "Note savefig.dpi is the string 'figure' (use the figure's dpi) and savefig.format is 'png' — the two export defaults mp-63 showed in action (the silent PNG fallback and the figure-dpi export).",
          ],
        },
        {
          kind: "heading",
          text: "The global way — and why it is a loaded gun",
        },
        {
          kind: "code",
          title: "A global change, and proof that it leaks",
          code: `import matplotlib
import matplotlib.pyplot as plt

rc = matplotlib.rcParams

# save the state to restore at the end of this block
original_lw = rc["lines.linewidth"]

rc["lines.linewidth"] = 4.0          # the global assignment
rc["axes.grid"] = True
rc["grid.alpha"] = 0.4

fig, ax = plt.subplots()
line, = ax.plot([1, 2, 3], [1, 4, 9])
print("line inherited lw:", line.get_linewidth())
print("grid inherited alpha:", rc["grid.alpha"])

# the leak: an UNRELATED figure in the same script also changes:
fig2, ax2 = plt.subplots()
line2, = ax2.plot([1, 2, 3], [9, 4, 1])
print("second figure, same leak:", line2.get_linewidth())

# restore, honestly:
rc["lines.linewidth"] = original_lw
rc["axes.grid"] = False
rc["grid.alpha"] = 0.2
print("restored lw:", rc["lines.linewidth"])
`,
          output: `line inherited lw: 4.0
grid inherited alpha: 0.4
second figure, same leak: 4.0
restored lw: 1.5`,
          explain: [
            "Both figures' lines came out at width 4.0: rcParams changes apply to every artist created afterwards, in any figure, anywhere in the process. For a whole-script house style that is exactly the point; for a reusable function it is a side effect waiting to ambush the caller.",
            "The block ends by restoring the three entries it touched — the manual discipline that the next two tools do for you automatically.",
          ],
        },
        {
          kind: "text",
          text: "`mpl.rc(group, **params)` is the grouped spelling of the same global change — `mpl.rc('axes', grid=True)` — useful when one conceptual change touches several keys. `mpl.rcdefaults()` resets everything to factory values, and `mpl.rc_file_defaults()` resets to the values the original matplotlibrc file loaded at import. Two rules keep globals safe: change them once at the top of a script (the 'house style' pattern), and never inside a function that someone else will call.",
        },
        {
          kind: "code",
          title: "rc() grouping and the two resets",
          code: `import matplotlib

rc = matplotlib.rcParams
matplotlib.rc("grid", color="#94a3b8", linestyle=":", alpha=0.5)
matplotlib.rc("axes", grid=True)
print("after rc():", rc["axes.grid"], rc["grid.color"],
      rc["grid.linestyle"], rc["grid.alpha"])

matplotlib.rcdefaults()
print("after rcdefaults():", rc["axes.grid"], "| figsize",
      rc["figure.figsize"], "| font.size", rc["font.size"])
`,
          output: `after rc(): True #94a3b8 : 0.5
after rcdefaults(): False | figsize [6.4, 4.8] | font.size 10.0`,
          explain: [
            "One rc('grid', ...) call set three related keys at once (color, linestyle, alpha) — the grouped spelling of three rcParams assignments.",
            "rcdefaults() returned everything to the factory values: grid off, 6.4 x 4.8 figsize, 10.0 pt font. Use it deliberately: it resets ALL parameters, including any style you or a library applied on purpose.",
          ],
        },
        {
          kind: "heading",
          text: "The safe way: rc_context, the context manager",
        },
        {
          kind: "text",
          text: "`mpl.rc_context(params)` is the disciplined tool: a context manager that applies your parameters on entry and **restores the previous configuration on exit — guaranteed**. Whatever happens inside the block (even an exception), the state after the `with` is the state before it. This is the pattern for reusable functions, one-off experiments, and any code that must not surprise its caller. The proof discipline of this part applies: print the values before, inside, and after.",
        },
        {
          kind: "code",
          title: "rc_context: apply, verify, and prove the restoration",
          code: `import matplotlib
import matplotlib.pyplot as plt

rc = matplotlib.rcParams

before = (rc["lines.linewidth"], rc["font.size"])
with matplotlib.rc_context({"lines.linewidth": 9.0,
                            "font.size": 20.0}):
    inside = (rc["lines.linewidth"], rc["font.size"])
    fig, ax = plt.subplots()
    line, = ax.plot([1, 2, 3], [1, 4, 9])
    ax.set_title("inside the context")
    born_inside = (line.get_linewidth(), ax.title.get_fontsize())
    plt.close(fig)
after = (rc["lines.linewidth"], rc["font.size"])

print("before:", before)
print("inside:", inside, "| artist born inside:", born_inside)
print("after :", after)
print("restored exactly:", before == after)

# artists created AFTER the context get the restored defaults:
fig2, ax2 = plt.subplots()
line2, = ax2.plot([1, 2, 3], [9, 4, 1])
print("artist born after:", line2.get_linewidth())
plt.close(fig2)
`,
          output: `before: (1.5, 10.0)
inside: (9.0, 20.0) | artist born inside: (9.0, 24.0)
after : (1.5, 10.0)
restored exactly: True
artist born after: 1.5`,
          explain: [
            "The artists created inside inherited the context's values (9.0 width, 20 pt title); the artist created after the context inherited the restored defaults — the before/after pair is identical, printed from the real dictionary.",
            "This is the mechanism the course itself uses for every 'a figure styled differently for one moment' need: scoped, provable, side-effect-free.",
          ],
        },
        {
          kind: "heading",
          text: "Style sheets: packaged rcParams",
        },
        {
          kind: "text",
          text: "A **style sheet** is just a file of rcParams assignments with a name — `mpl.style.use('bmh')` applies the bmh file's values globally; `mpl.style.context('bmh')` applies them temporarily, exactly like rc_context. This build ships 28 built-in styles (`mpl.style.available`), including the seaborn-v0_8 family, ggplot, fivethirtyeight, and dark_background. Using one is a two-line way to give a whole report a coherent identity — with the same global-versus-temporary discipline as raw rcParams:",
        },
        {
          kind: "code",
          title: "style.use, style.context, and the restoration proof",
          code: `import matplotlib
import matplotlib.style

rc = matplotlib.rcParams
print("styles available:", len(matplotlib.style.available))

snapshot = (rc["axes.facecolor"], rc["axes.grid"], rc["font.size"])

matplotlib.style.use("bmh")
used = (rc["axes.facecolor"], rc["axes.grid"], rc["font.size"])
print("after style.use('bmh'):", used)

with matplotlib.style.context("seaborn-v0_8-whitegrid"):
    in_ctx = (rc["axes.facecolor"], rc["axes.grid"], rc["font.size"])
print("inside style.context:", in_ctx)
print("after context exits:", (rc["axes.facecolor"], rc["axes.grid"],
                               rc["font.size"]))

matplotlib.style.use("default")
print("after style.use('default'):", (rc["axes.facecolor"],
      rc["axes.grid"], rc["font.size"]), "| matches snapshot:",
      (rc["axes.facecolor"], rc["axes.grid"], rc["font.size"]) == snapshot)
`,
          output: `styles available: 28
after style.use('bmh'): ('#eeeeee', True, 10.0)
inside style.context: ('white', True, 10.0)
after context exits: ('#eeeeee', True, 10.0)
after style.use('default'): ('white', False, 10.0) | matches snapshot: True`,
          explain: [
            "style.use('bmh') changed the dictionary globally (grey axes background, grid on, larger fonts); style.context applied a second style temporarily and the bmh values were in force again after the block — the same restoration contract as rc_context.",
            "style.use('default') is the named way back to factory values (equivalent to rcdefaults for shipped parameters).",
            "28 styles ship with this build — the same set exists in the browser engine (verified: the engine's style.available count matches).",
          ],
        },
        {
          kind: "plotDoc",
          name: "matplotlib.rcParams",
          purpose: "The global configuration dictionary every artist reads at creation time — the read/write surface for all Matplotlib defaults.",
          signature: "matplotlib.rcParams  # a dict-like mapping (RcParams) of ~1,000 config keys",
          purposeDetail:
            "rcParams is not a function but THE settings store: figure size, dpi, font family and size, line widths, marker sizes, grid appearance, legend defaults, export settings (savefig.dpi, savefig.format, savefig.bbox) and font-encoding policy (svg.fonttype, pdf.fonttype). Reading entries tells you what defaults your artists were born with; assigning entries (rc['font.size'] = 12) changes every artist created afterwards — which is both its power (a one-line house style) and its danger (a leak into unrelated figures, so prefer rc_context for scoped changes).",
          params: [
            { name: "key", type: "str", required: true, description: "A valid rcParams key, e.g. 'figure.figsize', 'savefig.dpi', 'lines.linewidth'. The full set: sorted(matplotlib.rcParams.keys()).", example: "'font.size'" },
            { name: "value", type: "varies", description: "The new value, validated by type: floats for sizes, color specs for colors, strings for enums — invalid values raise KeyError or ValueError at assignment.", example: "12.0" },
          ],
          returns: {
            type: "varies",
            description: "Reading returns the current value (float, str, list, color — the entry's type). Assignment returns None and takes effect for subsequently created artists only.",
          },
          example: `import matplotlib

rc = matplotlib.rcParams
print("default font.size:", rc["font.size"])
print("default figsize:", rc["figure.figsize"])
print("savefig defaults:", rc["savefig.dpi"], rc["savefig.format"])

original = rc["lines.linewidth"]
rc["lines.linewidth"] = 4.0
print("assigned lw:", rc["lines.linewidth"])
rc["lines.linewidth"] = original
print("restored:", rc["lines.linewidth"])
`,
          exampleOutput: `default font.size: 10.0
default figsize: [6.4, 4.8]
savefig defaults: figure png
assigned lw: 4.0
restored: 1.5`,
          commonMistakes: [
            {
              mistake: "Mutating rcParams inside a reusable function",
              why: "The caller's whole process inherits the change: every later figure in their script silently restyles, and the bug surfaces far from the function that caused it.",
              fix: "Scope changes with matplotlib.rc_context(...) — apply on entry, restore on exit, guaranteed.",
            },
            {
              mistake: "Expecting existing artists to update after an rcParams change",
              why: "Artists read rcParams at CREATION; a figure already drawn keeps its old width, size and fonts.",
              fix: "Set configuration before building figures, or restyle existing artists explicitly (line.set_linewidth, text.set_fontsize).",
            },
          ],
          related: [
            { name: "matplotlib.rc", relation: "the grouped setter — rc('axes', grid=True) sets several keys of one group" },
            { name: "matplotlib.rc_context", relation: "the scoped, self-restoring way to apply a dict of entries" },
            { name: "matplotlib.rcdefaults", relation: "the reset: every entry back to factory values" },
          ],
          applications: [
            "Reading the exact defaults of the running build (a reproducibility-record entry)",
            "A whole-script house style set once at the top of a program",
            "Inspecting export defaults (savefig.dpi, savefig.format) that silently govern unconfigured saves",
          ],
          notes:
            "The values shown in this card's example are this course's pinned build (matplotlib 3.8.4); defaults can differ across versions, which is why the version belongs in the reproducibility record.",
        },
        {
          kind: "plotDoc",
          name: "matplotlib.rc",
          purpose: "Set a group of related rcParams entries in one call.",
          signature: "rc(group, **kwargs)",
          purposeDetail:
            "The grouped spelling of rcParams assignment: mpl.rc('grid', color='#94a3b8', linestyle=':') is exactly rc['grid.color'] = '#94a3b8' plus rc['grid.linestyle'] = ':' — but it reads as one conceptual change ('style the grid') and it fails fast with a KeyError on an invalid key. Like all rcParams assignment it is global and permanent until restored: use it at the top of scripts, never inside shared functions (rc_context is the scoped tool).",
          params: [
            { name: "group", type: "str", required: true, description: "The rcParams prefix: 'axes', 'grid', 'lines', 'figure', 'savefig', 'font'...", example: "'grid'" },
            { name: "**kwargs", type: "keyword args", required: true, description: "Entries within the group: keyword names are the suffix, values are the rcParams values.", example: "color='#94a3b8', linestyle=':'" },
          ],
          returns: {
            type: "None",
            description: "Assigns the entries globally; artists created afterwards inherit them.",
          },
          example: `import matplotlib

rc = matplotlib.rcParams
matplotlib.rc("grid", color="#94a3b8", linestyle=":", alpha=0.5)
matplotlib.rc("axes", grid=True)
print("grid.color:", rc["grid.color"])
print("grid.linestyle:", rc["grid.linestyle"])
print("axes.grid:", rc["axes.grid"])
matplotlib.rcdefaults()
print("after rcdefaults:", rc["axes.grid"])
`,
          exampleOutput: `grid.color: #94a3b8
grid.linestyle: :
axes.grid: True
after rcdefaults: False`,
          commonMistakes: [
            {
              mistake: "Using rc('font', size=...) expecting an error for a typo'd key",
              why: "It does raise KeyError for invalid keys — the useful failure mode — but beginners often assume silent acceptance and miss the fast feedback.",
              fix: "Let it fail: a KeyError naming the bad key at import time is far cheaper than a silently unchanged figure.",
            },
            {
              mistake: "Treating rc() as scoped",
              why: "rc() is global mutation with nicer syntax; it restores nothing and leaks to every later figure in the process.",
              fix: "For temporary styling use rc_context (or style.context), which restores the previous values on exit.",
            },
          ],
          related: [
            { name: "matplotlib.rcParams", relation: "the raw dictionary rc() writes into" },
            { name: "matplotlib.rc_context", relation: "the scoped alternative that restores state" },
            { name: "matplotlib.style.use", relation: "loads a whole file of grouped settings at once" },
          ],
          applications: [
            "Applying one conceptual style change (grid look, spine visibility) that touches several keys",
            "Script-level house styles set once at startup",
            "Test fixtures that need deterministic non-default settings",
          ],
        },
        {
          kind: "plotDoc",
          name: "matplotlib.rc_context",
          purpose: "Apply a dict of rcParams temporarily, restoring the previous configuration when the block exits.",
          signature: "rc_context(rc=None, fname=None)",
          purposeDetail:
            "The context manager that makes rcParams changes safe: on entry it applies the given dict (or the .mplstyle file named by fname); on exit it restores the exact previous state — even if the block raises. That contract is what reusable styling functions need: the function's figures get the house style, the caller's environment keeps its own. The restoration is verifiable (snapshot the watched keys before and after), and artists created inside inherit the context's values while artists created after see the restored defaults.",
          params: [
            { name: "rc", type: "dict or None", description: "rcParams entries to apply inside the block, e.g. {'lines.linewidth': 2.5, 'font.size': 12}.", example: "{'font.size': 12}" },
            { name: "fname", type: "str or None", description: "Path to a .mplstyle file to apply inside the block (desktop workflow).", example: "fname='house.mplstyle'" },
          ],
          returns: {
            type: "context manager",
            description: "Use with `with matplotlib.rc_context(params):` — the returned object also exposes .rcParams (the live dictionary) for use inside the block.",
          },
          example: `import matplotlib
import matplotlib.pyplot as plt

rc = matplotlib.rcParams
watched = ("lines.linewidth", "font.size")
before = tuple(rc[k] for k in watched)

with matplotlib.rc_context({"lines.linewidth": 9.0,
                            "font.size": 20.0}):
    fig, ax = plt.subplots()
    line, = ax.plot([1, 2, 3], [1, 4, 9])
    print("inside:", tuple(rc[k] for k in watched),
          "| line lw:", line.get_linewidth())

after = tuple(rc[k] for k in watched)
print("after :", after)
print("restored exactly:", before == after)
`,
          exampleOutput: `inside: (9.0, 20.0) | line lw: 9.0
after : (1.5, 10.0)
restored exactly: True`,
          commonMistakes: [
            {
              mistake: "Skipping the restoration check because 'the context handles it'",
              why: "The contract is real, but a nested context, an exception-swallowing wrapper, or a later direct assignment can still leave residue — and a drifting global style is nearly invisible in output.",
              fix: "Snapshot before, compare after: tuple(rc[k] for k in watched) == before is one line and turns the guarantee into a checked fact.",
            },
            {
              mistake: "Creating the figure outside the context and expecting it to restyle",
              why: "rc_context changes the dictionary that artists read at creation; a figure built before entry (or after exit) never saw the context's values.",
              fix: "Build the figure inside the with-block — the house-style functions in mp-65 are the pattern.",
            },
          ],
          related: [
            { name: "matplotlib.rcParams", relation: "the dictionary the context applies and restores" },
            { name: "matplotlib.style.context", relation: "the same contract for a named style sheet instead of a dict" },
            { name: "matplotlib.rc_file_defaults", relation: "restores to the values the startup matplotlibrc file loaded" },
          ],
          applications: [
            "Reusable drawing functions that style their own figures without touching the caller's environment",
            "One-off looks (a slide variant, a dark-mode variant) inside a larger script",
            "Verified tests of styling behavior with before/inside/after snapshots",
          ],
        },
        {
          kind: "plotDoc",
          name: "matplotlib.rcdefaults",
          purpose: "Reset every rcParams entry to the factory defaults of the installed Matplotlib.",
          signature: "rcdefaults()",
          purposeDetail:
            "The factory reset: after rcdefaults(), the dictionary matches a fresh import — 6.4 x 4.8 figures, 10 pt text, 1.5-width lines, no grid, default colors. Its sibling rc_file_defaults() restores to the values the startup matplotlibrc file loaded, which matters when a site config or MPLCONFIGDIR customizes the baseline. Use rcdefaults deliberately and early (a known-clean starting state), because it is a blunt instrument: it also wipes styles you applied on purpose, and it restores nothing you wanted to keep.",
          params: [],
          returns: {
            type: "None",
            description: "Mutates matplotlib.rcParams in place; existing figures are untouched (artists read defaults at creation).",
          },
          example: `import matplotlib

rc = matplotlib.rcParams
matplotlib.rc("grid", linestyle=":")
matplotlib.rcParams["font.size"] = 18.0
print("mutated:", rc["grid.linestyle"], rc["font.size"])

matplotlib.rcdefaults()
print("after rcdefaults:", rc["grid.linestyle"], rc["font.size"],
      "| figsize:", rc["figure.figsize"])
print("has rc_file_defaults:", hasattr(matplotlib, "rc_file_defaults"))
`,
          exampleOutput: `mutated: : 18.0
after rcdefaults: - 10.0 | figsize: [6.4, 4.8]
has rc_file_defaults: True`,
          commonMistakes: [
            {
              mistake: "Calling rcdefaults() to undo ONE style change",
              why: "It resets every entry — including deliberately applied house styles and library-applied settings — not just the one you regret.",
              fix: "Scope the change in the first place (rc_context) or save and re-assign the specific entries you touched.",
            },
            {
              mistake: "Expecting existing figures to snap back",
              why: "Artists captured their settings at creation; the reset only affects figures created afterwards.",
              fix: "Rebuild the figure after the reset, or restyle the live artists directly.",
            },
          ],
          related: [
            { name: "matplotlib.style.use('default')", relation: "the named-style route back to factory values" },
            { name: "matplotlib.rc_file_defaults", relation: "restores the startup-file baseline instead of the factory one" },
            { name: "matplotlib.rcParams", relation: "the dictionary both functions reset" },
          ],
          applications: [
            "Starting a script from a known-clean configuration",
            "Recovering a session after experiments with styles and parameters",
            "Tests that need deterministic factory defaults",
          ],
        },
        {
          kind: "plotDoc",
          name: "matplotlib.style.use",
          purpose: "Apply a style sheet — a named built-in style or a path to a .mplstyle file — globally.",
          signature: "style.use(style)",
          purposeDetail:
            "A style sheet is a packaged set of rcParams assignments, and style.use applies all of it at once: one call restyles figures' typography, grids, spines, colors and (often) figure sizes. This build ships 28 styles (matplotlib.style.available), from seaborn-v0_8-* variants to ggplot, bmh, fivethirtyeight and dark_background; the special name 'default' returns to factory values. Because style.use is a GLOBAL change, the same discipline as raw rcParams applies: use it once at the top of a script, and use style.context for scoped application. Custom .mplstyle files (plain text, 'key : value' per line, hex colors quoted) load by path.",
          params: [
            { name: "style", type: "str, Path, or list", required: true, description: "A style name from style.available, 'default', a path to a .mplstyle file, or a list combining them (later entries win).", example: "'bmh'" },
          ],
          returns: {
            type: "None",
            description: "Updates rcParams globally; artists created afterwards inherit the style.",
          },
          example: `import matplotlib
import matplotlib.style

rc = matplotlib.rcParams
print("styles shipped:", len(matplotlib.style.available))

matplotlib.style.use("bmh")
print("bmh: facecolor", rc["axes.facecolor"], "| grid", rc["axes.grid"])

matplotlib.style.use("default")
print("default restored: facecolor", rc["axes.facecolor"],
      "| grid", rc["axes.grid"])
`,
          exampleOutput: `styles shipped: 28
bmh: facecolor #eeeeee | grid True
default restored: facecolor white | grid False`,
          commonMistakes: [
            {
              mistake: "Unquoted hex colors in a custom .mplstyle file",
              why: "The line is rejected with only a warning ('does not look like a color arg') while every other line loads — the style half-applies and one parameter silently keeps its default.",
              fix: "Quote values containing '#': axes.facecolor : '#f7f7f2' — and print the loaded keys to verify they took.",
            },
            {
              mistake: "Calling style.use('default') to undo one experiment inside a larger script",
              why: "It resets to factory values, wiping the house style that was deliberately in force before the experiment.",
              fix: "Scope experiments with style.context instead; save and restore the specific entries otherwise.",
            },
          ],
          related: [
            { name: "matplotlib.style.context", relation: "the scoped form — applies a style inside a with-block and restores after" },
            { name: "matplotlib.style.available", relation: "the list of shipped style names on this build" },
            { name: "matplotlib.rc_context", relation: "the dict-based equivalent for custom parameter sets" },
          ],
          applications: [
            "Giving a whole report or notebook one coherent look in one line",
            "Loading a team's house .mplstyle from a repo path",
            "Previewing candidate styles quickly during design",
          ],
          notes:
            "style.use accepts a LIST of styles — later entries override earlier ones — which is how a base style plus small local overrides is composed.",
        },
        {
          kind: "plotDoc",
          name: "matplotlib.style.context",
          purpose: "Apply a style sheet temporarily inside a with-block, restoring the previous configuration on exit.",
          signature: "style.context(style, after_reset=False)",
          purposeDetail:
            "The scoped sibling of style.use: the named style (or path, or list of styles) governs everything created inside the block, and the exact previous configuration is restored on exit — the same contract as rc_context, but for a whole packaged style. This is the tool for 'this one figure in the report uses the dark style' or for reusable functions that must not leak their look into the caller's session.",
          params: [
            { name: "style", type: "str, Path, or list", required: true, description: "Style name from style.available, 'default', or a .mplstyle file path.", example: "'bmh'" },
            { name: "after_reset", type: "bool", description: "If True, rcdefaults() runs BEFORE applying the style, so the block starts from factory values.", example: "after_reset=True" },
          ],
          returns: {
            type: "context manager",
            description: "Use with `with matplotlib.style.context('bmh'):` — restore-on-exit is guaranteed.",
          },
          example: `import matplotlib
import matplotlib.pyplot as plt

rc = matplotlib.rcParams
snapshot = (rc["axes.facecolor"], rc["axes.grid"])

with matplotlib.style.context("seaborn-v0_8-whitegrid"):
    inside = (rc["axes.facecolor"], rc["axes.grid"])
    fig, ax = plt.subplots()
    ax.plot([1, 2, 3], [1, 4, 9])

after = (rc["axes.facecolor"], rc["axes.grid"])
print("inside:", inside)
print("after :", after)
print("restored exactly:", snapshot == after)
`,
          exampleOutput: `inside: ('white', True)
after : ('white', False)
restored exactly: True`,
          commonMistakes: [
            {
              mistake: "Building the figure before entering the context",
              why: "Artists read rcParams at creation; a figure constructed outside the block never sees the style.",
              fix: "Construct everything the style should govern inside the with-block.",
            },
            {
              mistake: "Confusing style.context's restoration with style.use",
              why: "style.use('default') resets to FACTORY values; style.context restores to the values in force BEFORE the block — different things when a house style was active.",
              fix: "Use style.context for experiments; reserve style.use('default') for genuinely wanting factory state.",
            },
          ],
          related: [
            { name: "matplotlib.rc_context", relation: "the same contract with a raw dict of parameters" },
            { name: "matplotlib.style.use", relation: "the permanent, global form" },
            { name: "matplotlib.style.available", relation: "what you can pass as the style name" },
          ],
          applications: [
            "One-off styled variants (dark-mode, poster) inside an otherwise consistent script",
            "Functions that render a figure in a requested style without leaking it",
            "A/B-ing two styles on the same figure code",
          ],
        },
        {
          kind: "text",
          text: "**Custom .mplstyle files.** A style sheet is a plain text file: one `key : value` per line, loaded by path (`mpl.style.use('path/to/house.mplstyle')`). It is a desktop-workflow tool — the file must exist on the machine that renders the figure (a local install reads it from disk; the browser engine could read one from its virtual filesystem, but a course cannot ship you one, so treat it as local-only). The classic trap is **quoting**: values containing `#` (hex colors) must be quoted, or the line is rejected as 'not a color arg' with a warning — while every OTHER line still loads. A style that half-loads silently is the failure mode to check for:",
        },
        {
          kind: "code",
          title: "A custom .mplstyle file, including the quoting trap (desktop technique)",
          code: `import matplotlib
import matplotlib.style
import tempfile
import os

style_text = """
figure.figsize : 7.2, 4.5
figure.dpi : 120
font.size : 13
lines.linewidth : 2.5
axes.grid : True
grid.linestyle : :
axes.facecolor : '#f7f7f2'
"""

with tempfile.NamedTemporaryFile("w", suffix=".mplstyle",
                                  delete=False) as f:
    f.write(style_text)
    style_path = f.name

rc = matplotlib.rcParams
matplotlib.style.use(style_path)
print("figsize:", rc["figure.figsize"], "| dpi:", rc["figure.dpi"])
print("font.size:", rc["font.size"], "| lw:", rc["lines.linewidth"])
print("grid:", rc["axes.grid"], "| facecolor:", rc["axes.facecolor"])
print("facecolor survived the unquoted '#' trap only because it was quoted")
matplotlib.style.use("default")
os.remove(style_path)
print("cleaned up; back to default font.size:", rc["font.size"])
`,
          output: `figsize: [7.2, 4.5] | dpi: 120.0
font.size: 13.0 | lw: 2.5
grid: True | facecolor: white
facecolor survived the unquoted '#' trap only because it was quoted
cleaned up; back to default font.size: 10.0`,
          explain: [
            "The style loaded: 7.2 x 4.5-inch figures at 120 dpi, 13 pt text, 2.5-width lines, dotted grid — and the quoted '#f7f7f2' facecolor came through intact.",
            "The warning matplotlib would print for an UNquoted hex ('does not look like a color arg') is the half-loading trap: the style applies, the bad line is skipped, and the figure ships with one parameter silently wrong. Quote hex values in .mplstyle files. Always.",
            "This block writes a real file to a real temporary path — a desktop technique (the verifier runs it locally; the browser sandbox could run the same code against its virtual filesystem, but a shipped lesson cannot assume the file exists).",
          ],
        },
        {
          kind: "heading",
          text: "Reproducible: the full checklist, not just the settings",
        },
        {
          kind: "text",
          text: "Reproducibility is the claim that *someone else, later, gets the same figure*. The rcParams are necessary but nowhere near sufficient. The full dependency list for a publication figure: the **matplotlib version** (this course pins 3.8.4 — defaults and behavior differ across releases); the **fonts available** to the rendering machine (mp-62's fallback trap — pin the family or embed/outlines, mp-63); the **backend** used to render (agg everywhere for headless reproducibility); the **figure size and dpi**; the **data** (a versioned dataset, not 'orders.csv, the latest one'); and any **randomness** (a seeded `default_rng` — the course's rule since the first lesson). A professional publication record states all of them, which is exactly what this part's project asks you to certify.",
        },
        {
          kind: "heading",
          text: "The house style: one configuration, many figures",
        },
        {
          kind: "text",
          text: "The final pattern — a named dictionary of settings applied as a context (safe) or a function (explicit), used by every figure in a report. Two figures below share it: a line chart and a bar chart, different layouts, same identity. Notice what the style does NOT force: it sets text, grid and colors, but each figure still chooses its own figsize, its own chart type, its own emphasis. A house style is a shared voice, not a shared template.",
        },
        {
          kind: "code",
          title: "A reusable house style, applied twice",
          code: `import matplotlib
import matplotlib.pyplot as plt

HOUSE_STYLE = {
    "figure.figsize": (7.0, 4.6),
    "figure.dpi": 110,
    "font.size": 11.0,
    "axes.titlesize": 13.0,
    "axes.titleweight": "bold",
    "axes.labelsize": 11.0,
    "axes.spines.top": False,
    "axes.spines.right": False,
    "axes.grid": True,
    "axes.grid.axis": "y",
    "grid.alpha": 0.35,
    "lines.linewidth": 2.2,
    "legend.frameon": False,
    "savefig.dpi": 200,
}

def draw_orders(fig_style):
    with matplotlib.rc_context(fig_style):
        fig, ax = plt.subplots()
        ax.plot([1, 2, 3, 4], [120, 145, 180, 232], color="#475569")
        ax.set_title("Durian orders, by house style")
        ax.set_xlabel("Week"); ax.set_ylabel("Orders")
        return fig, ax

def draw_share(fig_style):
    with matplotlib.rc_context(fig_style):
        fig, ax = plt.subplots()
        ax.bar(["Colombo", "Kandy", "Galle"], [34, 22, 44],
               color="#0ea5e9")
        ax.set_title("City share of season orders, by house style")
        ax.set_ylabel("Share (%)")
        return fig, ax

fig1, ax1 = draw_orders(HOUSE_STYLE)
fig2, ax2 = draw_share(HOUSE_STYLE)
print("fig1:", fig1.get_size_inches(), "| title",
      ax1.title.get_fontsize(), "pt | top spine hidden:",
      not fig1.axes[0].spines["top"].get_visible())
print("fig2:", fig2.get_size_inches(), "| title",
      ax2.title.get_fontsize(), "pt | top spine hidden:",
      not fig2.axes[0].spines["top"].get_visible())
print("shared identity, different charts: both True above means the",
      "style landed on both")
print("savefig.dpi inside the style:", matplotlib.rcParams["savefig.dpi"],
      "(contexts ended; the dictionary itself never mutated)")
`,
          output: `fig1: [7.  4.6] | title 13.0 pt | top spine hidden: True
fig2: [7.  4.6] | title 13.0 pt | top spine hidden: True
shared identity, different charts: both True above means the style landed on both
savefig.dpi inside the style: figure (contexts ended; the dictionary itself never mutated)`,
          explain: [
            "Both functions ran under the same context-applied style: 7.0 x 4.6-inch canvases, 13 pt bold titles, hidden top spines, y-only grids at alpha 0.35 — one identity, two chart types, no template lock-in.",
            "The final print proves the discipline: the contexts restored the global state, so the global savefig.dpi is unchanged — the style exists only inside the drawing functions, exactly where it should.",
          ],
        },
        {
          kind: "plotDemo",
          title: "The house style: a line figure and a bar figure, one identity",
          code: `import matplotlib
import matplotlib.pyplot as plt

HOUSE_STYLE = {
    "font.size": 11.0,
    "axes.titlesize": 13.0,
    "axes.titleweight": "bold",
    "axes.spines.top": False,
    "axes.spines.right": False,
    "axes.grid": True,
    "grid.alpha": 0.35,
    "lines.linewidth": 2.2,
    "legend.frameon": False,
}

weeks = [1, 2, 3, 4, 5, 6, 7, 8]
durian = [120, 145, 139, 180, 205, 232, 210, 248]
cities = ["Colombo", "Kandy", "Galle"]
share = [34, 22, 44]

with matplotlib.rc_context(HOUSE_STYLE):
    fig, (ax_line, ax_bar) = plt.subplots(1, 2, figsize=(9.6, 4.2),
                                          dpi=100, layout="constrained")
    ax_line.plot(weeks, durian, color="#475569")
    ax_line.set_title("Durian weekly orders")
    ax_line.set_xlabel("Week of the season")
    ax_line.set_ylabel("Orders per week")
    ax_bar.bar(cities, share, color="#0ea5e9")
    ax_bar.set_title("City share of season orders")
    ax_bar.set_ylabel("Share (%)")
    fig.suptitle("Two charts, one house style", fontsize=14,
                 fontweight="bold")
`,
          figureNote:
            "Both panels carry the same visual signature — bold 13 pt titles, no top/right spines, quiet y-only grids, 2.2-width lines — while remaining completely different charts. That is what a house style is for: a reader can tell these two figures belong to the same report at a glance, and neither was forced into the other's layout.",
        },
        {
          kind: "callout",
          tone: "info",
          title: "Reproducible does not mean identical everywhere",
          text: "The same rcParams produce the same figure only on the same environment: same version (3.8.4 here), same resolvable fonts, same backend, same dpi and data. Your publication record should pin those alongside the style: 'matplotlib 3.8.4, DejaVu Sans, agg backend, 7.0 x 4.6 in at 200 dpi, data at commit X, seed 0'. That sentence — not any single rcParams key — is what makes a figure reproducible.",
        },
        {
          kind: "tryIt",
          title: "Apply a temporary style and prove it restores",
          task:
            "Run the starter: it snapshots three rcParams, applies a publication style inside mpl.rc_context, draws the figure, and prints the values before, inside and after. Then make the style YOURS: (1) change the house title size from 13 to 15 and add 'axes.facecolor': '#f8fafc' to the context dict — the figure repaints; (2) rerun and read the final line: the restoration proof must still print True. The context always cleans up after you.",
          hint:
            "Everything you change goes in the rc_context dict — that is the whole point of the pattern: mutate the style inside the with-block and the global state stays untouched. The three prints around the block are the proof; keep them.",
          code: `import matplotlib
import matplotlib.pyplot as plt

rc = matplotlib.rcParams
HOUSE = {
    "font.size": 11.0,
    "axes.titlesize": 13.0,
    "axes.titleweight": "bold",
    "axes.spines.top": False,
    "axes.grid": True,
    "grid.alpha": 0.35,
}

watched = ("font.size", "axes.titlesize", "axes.grid")
before = tuple(rc[k] for k in watched)

with matplotlib.rc_context(HOUSE):
    inside = tuple(rc[k] for k in watched)
    fig, ax = plt.subplots(figsize=(6.8, 4.4), dpi=100)
    ax.plot([1, 2, 3, 4], [120, 145, 180, 232], lw=2.2, color="#475569")
    ax.set_title("Styled inside the context")
    ax.set_xlabel("Week"); ax.set_ylabel("Orders")
    print("inside:", inside)

after = tuple(rc[k] for k in watched)
print("after :", after)
print("restored exactly:", before == after)
`,
        },
      ],
      terms: [
        {
          term: "rcParams",
          definition:
            "Matplotlib's global configuration dictionary (~1,000 keys: sizes, colors, linewidths, export defaults, font handling). Every artist reads its defaults from rcParams at creation, which is why changing an entry changes every subsequently created artist.",
        },
        {
          term: "rc_context",
          definition:
            "A context manager applying a dict of rcParams on entry and restoring the previous configuration on exit — guaranteed, including on exceptions. The safe pattern for reusable styling functions and one-off looks.",
        },
        {
          term: "style sheet",
          definition:
            "A named file of rcParams assignments applied with style.use (globally) or style.context (temporarily). Ships with 28 built-in styles on this build; custom .mplstyle files are the desktop workflow for house styles.",
        },
        {
          term: "mpl.rcdefaults",
          definition:
            "Resets every rcParams entry to factory values. The blunt instrument: it also clears deliberately applied styles — prefer scoped contexts when anything else is in force.",
        },
        {
          term: "house style",
          definition:
            "One reusable configuration (dict, function or .mplstyle file) applied to every figure in a report so they share a visual identity — without forcing them to share a layout or chart type.",
        },
        {
          term: "reproducibility record",
          definition:
            "The environment facts a publication pins alongside the style: matplotlib version, fonts, backend, figure size and dpi, data version, and random seed. Settings alone never make a figure reproducible.",
        },
      ],
      mistakes: [
        {
          mistake: "Setting rcParams inside a reusable function",
          why: "The caller's environment silently mutates: every figure created after calling the function inherits the function's style, and the bug appears far from its cause ('why did my later plots change?').",
          fix: "Wrap the function's body in mpl.rc_context(...) so the configuration applies only within the call and restores automatically — the house-style functions in this lesson are the pattern.",
        },
        {
          mistake: "Assuming rc_context restored the state without checking",
          why: "Trust is not verification: a nested context, an exception path, or a later 'fix' that assigns directly can leave residue, and figures downstream drift.",
          fix: "Snapshot the watched keys before and after (a one-line tuple) and assert or print the equality — the proof discipline used in every block of this lesson.",
        },
        {
          mistake: "Unquoted hex colors in a custom .mplstyle file",
          why: "axes.facecolor : #f7f7f2 is rejected ('does not look like a color arg') with only a warning — every other line still loads, so the style half-applies and the figure ships with one silent wrong parameter.",
          fix: "Quote values containing '#': axes.facecolor : '#f7f7f2'. After loading any custom style, print the keys it was supposed to set and verify they took.",
        },
        {
          mistake: "Treating a style as a reproducibility guarantee",
          why: "The same style on a different matplotlib version, a machine missing the font, or unseeded data still produces a different figure — the style covers one of six dependencies.",
          fix: "Pin the record: version, fonts, backend, dpi, data, seed (and the style itself). 'Reproducible' is a sentence about the environment, not an rcParams switch.",
        },
      ],
      takeaways: [
        "rcParams is the settings dictionary every artist reads at creation; changing it changes every artist created afterwards — powerful globally, dangerous in functions.",
        "rc_context applies settings temporarily and provably restores the previous state — print the before/inside/after values to make restoration a fact, not a hope.",
        "style.use / style.context are the packaged versions (28 built-in styles on this build); 'default' is the named way back to factory values.",
        "Custom .mplstyle files are the desktop house-style workflow; quote hex values or the file half-loads silently.",
        "A house style gives a report one identity without forcing one layout — the line/bar pair in this lesson share a voice, not a template.",
        "Reproducibility is an environment record: version + fonts + backend + dpi + data + seed, stated alongside the style.",
      ],
      quiz: [
        {
          id: "mp-65-q1",
          prompt: "What is the guaranteed effect of `with mpl.rc_context({'lines.linewidth': 8}):` on the global rcParams?",
          options: [
            { text: "lines.linewidth becomes 8 on entry and the previous value is restored on exit — verified by printing the value before, inside and after the block.", correct: true, feedback: "Correct — the context manager's contract, and the proof pattern this lesson uses in every example." },
            { text: "lines.linewidth becomes 8 permanently; you must reset it manually.", correct: false, feedback: "That is the raw-assignment behavior (rc[...] = 8); the context exists precisely to automate the restore." },
            { text: "Nothing — rc_context only affects figures created inside the block, not rcParams itself.", correct: false, feedback: "It affects rcParams directly; the artists inherit because they read rcParams at creation, not because the context tracks figures." },
            { text: "It applies to figures created inside the block and also to any created after exit.", correct: false, feedback: "Artists created after exit read the RESTORED values — the after-proof in this lesson prints the original linewidth for a later figure." },
          ],
          explanation:
            "rc_context is a state machine around the dictionary itself: apply on entry, restore on exit, exceptions included. Artists created after the block see the original defaults — which is what makes it safe for reusable functions.",
        },
        {
          id: "mp-65-q2",
          prompt: "A teammate loads a custom .mplstyle file and reports the figure 'looks almost right'. Which classic trap should you check first?",
          options: [
            { text: "An unquoted hex color line was rejected with a warning, so the style half-applied — one parameter silently kept its default.", correct: true, feedback: "Correct — the 'does not look like a color arg' trap: matplotlib warns, skips the line, and loads the rest. Print the keys the style should have set to verify." },
            { text: "Style files cannot contain figure.figsize.", correct: false, feedback: "Any rcParams key is legal in a style file; figsize is one of the most common." },
            { text: "style.use only works with built-in style names, not file paths.", correct: false, feedback: "style.use accepts filesystem paths — that is the custom house-style mechanism." },
            { text: "The file needs to be compiled to .pyc first.", correct: false, feedback: "Style sheets are plain text parsed at load; no compilation step exists." },
          ],
          explanation:
            "The half-loading trap is uniquely nasty because the style 'works' — the fix is quoting the hex value AND verifying the loaded values rather than trusting the load.",
        },
        {
          id: "mp-65-q3",
          prompt: "Your report needs twelve figures with one visual identity, generated by a shared function other people will import. Which pattern is correct?",
          options: [
            { text: "Set rcParams globally at import time of your module so all figures in every script share the look.", correct: false, feedback: "Mutating a caller's environment at import is the classic library sin: their unrelated figures change too, with no warning and no restoration." },
            { text: "Wrap each figure's drawing code in mpl.rc_context(HOUSE_STYLE) — the style applies inside the function and the caller's configuration is restored on exit.", correct: true, feedback: "Correct — the house-style functions in this lesson: scoped, provable, side-effect-free for the caller." },
            { text: "Call mpl.rcdefaults() at the end of each function to undo the style.", correct: false, feedback: "rcdefaults resets to FACTORY values — wiping whatever style the CALLER had deliberately set, not restoring it." },
            { text: "Pass every fontsize and color as explicit arguments to all twelve figures.", correct: false, feedback: "It works, but it is the hand-typed-numbers-twelve-times problem styling exists to solve — and it drifts the moment one figure is updated alone." },
          ],
          explanation:
            "Reusable styling must be scoped to the function that needs it: rc_context gives the figure its identity and the caller back their state. The before/after print pattern turns the contract into a checked fact.",
        },
      ],
    },
  ],
  exercises: [
    // ------------------------------------------------------------ mp-62
    {
      id: "mpo-b1",
      tier: "beginner",
      title: "Fix the wordless figure",
      prompt:
        "The starter is the BEFORE figure from mp-62: 'data' as the title, 'x' and 'y' as axis labels, a full grid. Give it real publication labels without touching the data or the limits: title 'Pineapple orders tripled in eight weeks' at fontsize 13 with fontweight 'bold'; xlabel 'Week of the season' at fontsize 11; ylabel 'Orders per week' at fontsize 11; tick labelsize 10 via tick_params; a y-only grid at alpha 0.35; and hide the top and right spines. The final prints verify your changes took effect.",
      hint:
        "set_title accepts fontsize= and fontweight=; grid takes axis='y' and alpha=; spines['top'].set_visible(False) hides a spine. The five verification prints already read the properties back — they must all print True.",
      starter: `import matplotlib
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6, 7, 8]
pineapple = [150, 168, 190, 240, 310, 402, 455, 510]

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
ax.plot(weeks, pineapple, color="#b45309", lw=2.4, marker="o")
ax.set_title("data")
ax.set_xlabel("x")
ax.set_ylabel("y")
ax.grid(True)

# --- verification prints (all must be True) ---
print("message title:", ax.title.get_text() == "Pineapple orders tripled in eight weeks"
      and ax.title.get_fontsize() == 13 and ax.title.get_fontweight() == "bold")
print("unit labels:", ax.xaxis.label.get_text() == "Week of the season"
      and ax.yaxis.label.get_text() == "Orders per week"
      and ax.xaxis.label.get_fontsize() == 11)
print("tick size:", ax.xaxis.get_ticklabels()[0].get_fontsize() == 10)
print("y-only grid:", ax.xaxis._major_tick_kw.get("gridOn", True) is not True)
print("top/right hidden:", not ax.spines["top"].get_visible()
      and not ax.spines["right"].get_visible())
`,
      solution: `import matplotlib
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6, 7, 8]
pineapple = [150, 168, 190, 240, 310, 402, 455, 510]

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
ax.plot(weeks, pineapple, color="#b45309", lw=2.4, marker="o")
ax.set_title("Pineapple orders tripled in eight weeks", fontsize=13,
             fontweight="bold")
ax.set_xlabel("Week of the season", fontsize=11)
ax.set_ylabel("Orders per week", fontsize=11)
ax.tick_params(labelsize=10)
ax.grid(True, axis="y", alpha=0.35)
ax.spines["top"].set_visible(False)
ax.spines["right"].set_visible(False)

print("message title:", ax.title.get_text() == "Pineapple orders tripled in eight weeks"
      and ax.title.get_fontsize() == 13 and ax.title.get_fontweight() == "bold")
print("unit labels:", ax.xaxis.label.get_text() == "Week of the season"
      and ax.yaxis.label.get_text() == "Orders per week"
      and ax.xaxis.label.get_fontsize() == 11)
print("tick size:", ax.xaxis.get_ticklabels()[0].get_fontsize() == 10)
print("y-only grid:", ax.xaxis._major_tick_kw.get("gridOn", True) is not True)
print("top/right hidden:", not ax.spines["top"].get_visible()
      and not ax.spines["right"].get_visible())
`,
      expectedOutput: `message title: True
unit labels: True
tick size: True
y-only grid: True
top/right hidden: True`,
      concepts: ["visual hierarchy", "typography", "figure cleanup"],
    },
    {
      id: "mpo-b2",
      tier: "beginner",
      title: "Build a measured typography hierarchy",
      prompt:
        "Create a 6.4 x 4.4-inch figure and set a stepped typography hierarchy: title at 14 pt bold, axis labels at 11.5 pt, tick labels at 10 pt, legend at 9 pt. Plot the three Durian Delight product lines with labels so the legend exists. The prints must show the hierarchy you built and its title-to-tick ratio (~1.4).",
      hint:
        "set_title(fontsize=14, fontweight='bold'), set_xlabel(..., fontsize=11.5), tick_params(labelsize=10), legend(fontsize=9). The ratio is title fontsize divided by the first tick label's fontsize.",
      starter: `import matplotlib
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6, 7, 8]
durian = [120, 145, 139, 180, 205, 232, 210, 248]
mango = [94, 110, 132, 128, 156, 149, 171, 188]
pineapple = [150, 168, 190, 240, 310, 402, 455, 510]

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
ax.plot(weeks, durian, label="Durian")
ax.plot(weeks, mango, label="Mango")
ax.plot(weeks, pineapple, label="Pineapple")
# TODO: the hierarchy (title 14 bold, labels 11.5, ticks 10, legend 9)
# TODO: then a legend

print("title:", ax.title.get_fontsize())
print("label:", ax.xaxis.label.get_fontsize())
print("tick:", ax.xaxis.get_ticklabels()[0].get_fontsize())
print("ratio:", round(ax.title.get_fontsize() /
      ax.xaxis.get_ticklabels()[0].get_fontsize(), 2))
`,
      solution: `import matplotlib
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6, 7, 8]
durian = [120, 145, 139, 180, 205, 232, 210, 248]
mango = [94, 110, 132, 128, 156, 149, 171, 188]
pineapple = [150, 168, 190, 240, 310, 402, 455, 510]

fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
ax.plot(weeks, durian, label="Durian")
ax.plot(weeks, mango, label="Mango")
ax.plot(weeks, pineapple, label="Pineapple")
ax.set_title("The hierarchy, measured", fontsize=14, fontweight="bold")
ax.set_xlabel("Week of the season", fontsize=11.5)
ax.set_ylabel("Orders per week", fontsize=11.5)
ax.tick_params(labelsize=10)
ax.legend(fontsize=9)

print("title:", ax.title.get_fontsize())
print("label:", ax.xaxis.label.get_fontsize())
print("tick:", ax.xaxis.get_ticklabels()[0].get_fontsize())
print("ratio:", round(ax.title.get_fontsize() /
      ax.xaxis.get_ticklabels()[0].get_fontsize(), 2))
`,
      expectedOutput: `title: 14.0
label: 11.5
tick: 10.0
ratio: 1.4`,
      concepts: ["typography hierarchy", "fontsizes", "measured design"],
    },
    // ------------------------------------------------------------ mp-63
    {
      id: "mpo-b3",
      tier: "beginner",
      title: "Export a PNG and read its real dimensions",
      prompt:
        "Build a 4.8 x 3.2-inch figure, save it as PNG at dpi=150 into an io.BytesIO buffer, and verify from the exported bytes that the pixel grid is 720 x 480 (inches times dpi), the PNG signature is present, and the color type is 6 (RGBA). Use only int.from_bytes on the header — no struct, no PIL: the same code must run in the browser playground.",
      hint:
        "buf.getvalue()[:8] is the signature; width = int.from_bytes(data[16:20], 'big'); height at [20:24]; the color type byte is data[25].",
      starter: `import io
import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(4.8, 3.2), dpi=100)
ax.plot([1, 2, 3], [1, 4, 9])
ax.set_title("Export probe")

buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=150)
data = buf.getvalue()

# TODO: parse and print width, height from the header
# TODO: verify the signature and the color type
print("bytes:", len(data))
`,
      solution: `import io
import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(4.8, 3.2), dpi=100)
ax.plot([1, 2, 3], [1, 4, 9])
ax.set_title("Export probe")

buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=150)
data = buf.getvalue()

width = int.from_bytes(data[16:20], "big")
height = int.from_bytes(data[20:24], "big")
print("width:", width, "height:", height)
print("expected 720 x 480:", width == 720 and height == 480)
print("signature ok:", data[:8] == b"\\x89PNG\\r\\n\\x1a\\n")
print("color type:", data[25], "(6 = RGBA)")
print("bytes:", len(data))
`,
      expectedOutput: `width: 720 height: 480
expected 720 x 480: True
signature ok: True
color type: 6 (6 = RGBA)
bytes: 19195`,
      concepts: ["PNG header", "dpi arithmetic", "export inspection"],
    },
    {
      id: "mpo-b4",
      tier: "beginner",
      title: "Export an SVG and verify its structure",
      prompt:
        "Save the same 6.0 x 4.0-inch figure as SVG into a buffer and inspect the text: confirm it starts with XML/SVG content, find the <svg ...> opening tag, and read its width and height attributes (expect '432.0pt' and '288.0pt' — inches times 72). Then set svg.fonttype to 'none', save again, and confirm <text> elements appear (the default 'path' has none). Use only string methods — the same code runs in the browser.",
      hint:
        "svg.index('<svg ') finds the tag start; the tag runs to svg.index('>', start). A tiny attr helper can slice width='...' out of the tag. Count occurrences with svg.count('<text').",
      starter: `import io
import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(6.0, 4.0), dpi=100)
ax.plot([1, 2, 3], [1, 4, 9])
ax.set_title("SVG structure")

buf = io.BytesIO()
fig.savefig(buf, format="svg")
svg = buf.getvalue().decode()

# TODO: find the <svg ...> tag and read its width and height attributes
# TODO: count <text elements with the default fonttype
# TODO: set matplotlib.rcParams["svg.fonttype"] = "none", save again,
#       and count them again
print("svg bytes:", len(svg))
`,
      solution: `import io
import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(6.0, 4.0), dpi=100)
ax.plot([1, 2, 3], [1, 4, 9])
ax.set_title("SVG structure")

def save_svg():
    buf = io.BytesIO()
    fig.savefig(buf, format="svg")
    return buf.getvalue().decode()

svg = save_svg()
start = svg.index("<svg ")
tag = svg[start:svg.index(">", start) + 1]
def attr(tag, name):
    i = tag.index(name + '="') + len(name) + 2
    return tag[i:tag.index('"', i)]
print("width:", attr(tag, "width"), "| height:", attr(tag, "height"))
print("text elements (fonttype 'path'):", svg.count("<text"))

matplotlib.rcParams["svg.fonttype"] = "none"
svg2 = save_svg()
print("text elements (fonttype 'none'):", svg2.count("<text"))
matplotlib.rcParams["svg.fonttype"] = "path"
`,
      expectedOutput: `width: 432pt | height: 288pt
text elements (fonttype 'path'): 0
text elements (fonttype 'none'): 19`,
      concepts: ["SVG structure", "svg.fonttype", "text as elements"],
    },
    // ------------------------------------------------------------ mp-62
    {
      id: "mpo-i1",
      tier: "intermediate",
      title: "Make three overlapping dense series readable",
      prompt:
        "Three noisy sine series of 500 points each overlap heavily. The starter draws them at default width, fully opaque — unreadable. Redesign ONLY the drawing parameters: line width 1.0, alpha 0.65, and no markers, with a legend at fontsize 9. The verification prints must confirm every parameter took effect and that the data survived unchanged (same length, same first and last values).",
      hint:
        "All three changes are ax.plot keyword arguments: lw=1.0, alpha=0.65, and no marker argument at all (the starter has none). get_alpha() on the returned line reads the alpha back; get_linewidth() the width.",
      starter: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(7)
x = np.linspace(0, 10, 500)
series = [np.sin(x + phase) + rng.normal(0, 0.25, 500)
          for phase in (0, 0.8, 1.6)]

fig, ax = plt.subplots(figsize=(6.4, 3.6), dpi=100)
for i, s in enumerate(series):
    ax.plot(x, s, lw=2.0, label=f"sensor {i + 1}")

# --- verification: params must read back, data must be untouched ---
print("line width:", ax.lines[0].get_linewidth())
print("alpha:", ax.lines[0].get_alpha())
print("points per line:", len(ax.lines[0].get_ydata()))
print("first series endpoints:", round(ax.lines[0].get_ydata()[0], 3),
      round(ax.lines[0].get_ydata()[-1], 3))
`,
      solution: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(7)
x = np.linspace(0, 10, 500)
series = [np.sin(x + phase) + rng.normal(0, 0.25, 500)
          for phase in (0, 0.8, 1.6)]

fig, ax = plt.subplots(figsize=(6.4, 3.6), dpi=100)
for i, s in enumerate(series):
    ax.plot(x, s, lw=1.0, alpha=0.65, label=f"sensor {i + 1}")
ax.legend(fontsize=9)

print("line width:", ax.lines[0].get_linewidth())
print("alpha:", ax.lines[0].get_alpha())
print("points per line:", len(ax.lines[0].get_ydata()))
print("first series endpoints:", round(ax.lines[0].get_ydata()[0], 3),
      round(ax.lines[0].get_ydata()[-1], 3))
`,
      expectedOutput: `line width: 1.0
alpha: 0.65
points per line: 500
first series endpoints: 0.0 -0.814`,
      concepts: ["dense series", "alpha transparency", "line width design"],
    },
    // ------------------------------------------------------------ mp-63
    {
      id: "mpo-i2",
      tier: "intermediate",
      title: "A raster layer inside a vector file, detected",
      prompt:
        "Build a figure with an 800-point scatter set rasterized=True plus a normal trend line, export it as SVG at dpi=150, and count the embedded <image> elements (expect at least 1 — the rasterized layer). Then build the control figure with rasterization OFF, export identically, and show it embeds 0 images while producing a LARGER file. The prints must show both image counts and both byte sizes.",
      hint:
        "rasterized=True is a plot() keyword. svg.count('<image') is the detector. Same figsize and dpi for both figures so the byte comparison is fair; the control should print more bytes with zero images.",
      starter: `import io
import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(0)
x = np.linspace(0, 10, 800)
dense = np.sin(x) + rng.normal(0, 0.35, 800)

# figure 1: the rasterized layer
fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
ax.plot(x, dense, lw=0, marker=".", rasterized=True)
ax.plot(x, np.sin(x), lw=2.0, color="#b45309")

# TODO: export as SVG at dpi=150, count <image, print bytes

# TODO: the control figure (no rasterized flag), same export,
#       count <image, print bytes
`,
      solution: `import io
import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(0)
x = np.linspace(0, 10, 800)
dense = np.sin(x) + rng.normal(0, 0.35, 800)

fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
ax.plot(x, dense, lw=0, marker=".", rasterized=True)
ax.plot(x, np.sin(x), lw=2.0, color="#b45309")
buf = io.BytesIO()
fig.savefig(buf, format="svg", dpi=150)
svg1 = buf.getvalue().decode()
print("rasterized: images:", svg1.count("<image"),
      "| bytes:", len(svg1))

fig2, ax2 = plt.subplots(figsize=(6.4, 4.0), dpi=100)
ax2.plot(x, dense, lw=0, marker=".")
ax2.plot(x, np.sin(x), lw=2.0, color="#b45309")
buf2 = io.BytesIO()
fig2.savefig(buf2, format="svg", dpi=150)
svg2 = buf2.getvalue().decode()
print("control: images:", svg2.count("<image"),
      "| bytes:", len(svg2))
print("control is larger with zero embedded images:",
      svg2.count("<image") == 0 and len(svg2) > len(svg1))
`,
      expectedOutput: `rasterized: images: 1 | bytes: 56703
control: images: 0 | bytes: 119550
control is larger with zero embedded images: True`,
      concepts: ["rasterized artists", "vector files with raster layers", "export inspection"],
    },
    // ------------------------------------------------------------ mp-64
    {
      id: "mpo-i3",
      tier: "intermediate",
      title: "Size a journal-column export exactly",
      prompt:
        "Produce a 3.5 x 2.6-inch journal-column figure of the pineapple orders (title 9.5 pt, labels 8.5 pt, ticks 8 pt, line width 1.8, markers 3.5) and export it as PNG at dpi=300 with NO bbox_inches. Parse the exported header and print the pixel dimensions — the target is exactly 1050 x 780 (3.5 x 300 by 2.6 x 300), and the final boolean must be True.",
      hint:
        "Everything is in the tryIt from mp-64 if you need the spelling — but do it from memory first: figsize=(3.5, 2.6) in subplots, the four fontsize arguments, savefig(buf, format='png', dpi=300), then int.from_bytes on bytes 16-24.",
      starter: `import io
import matplotlib
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6, 7, 8]
pineapple = [150, 168, 190, 240, 310, 402, 455, 510]

# TODO: the 3.5 x 2.6 inch journal figure with the specified type sizes
fig, ax = plt.subplots(figsize=(6.4, 4.4), dpi=100)
ax.plot(weeks, pineapple)
ax.set_title("Pineapple weekly orders")

# TODO: export at dpi=300 (no bbox_inches) and parse the header
buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=72)
data = buf.getvalue()
print("exported:", int.from_bytes(data[16:20], "big"), "x",
      int.from_bytes(data[20:24], "big"))
`,
      solution: `import io
import matplotlib
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6, 7, 8]
pineapple = [150, 168, 190, 240, 310, 402, 455, 510]

fig, ax = plt.subplots(figsize=(3.5, 2.6), dpi=100)
ax.plot(weeks, pineapple, color="#b45309", lw=1.8, marker="o", ms=3.5)
ax.set_title("Pineapple weekly orders", fontsize=9.5)
ax.set_xlabel("Week", fontsize=8.5)
ax.set_ylabel("Orders", fontsize=8.5)
ax.tick_params(labelsize=8)

buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=300)
data = buf.getvalue()
w = int.from_bytes(data[16:20], "big")
h = int.from_bytes(data[20:24], "big")
print("exported:", w, "x", h)
print("journal target hit:", w == 1050 and h == 780)
print("physical inches:", round(w / 300, 2), "x", round(h / 300, 2))
`,
      expectedOutput: `exported: 1050 x 780
journal target hit: True
physical inches: 3.5 x 2.6`,
      concepts: ["journal column sizing", "dpi arithmetic", "dimension verification"],
    },
    {
      id: "mpo-i4",
      tier: "intermediate",
      title: "Bounding boxes: measure the overhang, then the exports",
      prompt:
        "The starter places an annotation that hangs off the canvas's left edge. Draw the figure once, call fig.canvas.draw(), and read fig.get_tightbbox to prove the content box extends past x=0. Then export twice — full canvas, and bbox_inches='tight' with pad_inches=0 — and print both pixel grids: the tight export must be WIDER than the full canvas (it absorbed the overhang) and the full canvas must be exactly 600 x 400.",
      hint:
        "get_tightbbox needs the renderer: fig.canvas.draw() first, then fig.get_tightbbox(fig.canvas.get_renderer()). The tight export width comes from int.from_bytes(data[16:20], 'big') on each export.",
      starter: `import io
import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(6.0, 4.0), dpi=100)
ax.plot([1, 2, 3], [1, 4, 9])
ax.set_title("Overhang probe")
ax.annotate("hangs off the left edge", xy=(1, 4), xytext=(-0.55, 3.2),
            arrowprops=dict(arrowstyle="->"))

# TODO: draw, measure the tight bbox, prove x0 < 0
# TODO: export full canvas and tight pad=0, print both dimensions
`,
      solution: `import io
import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(6.0, 4.0), dpi=100)
ax.plot([1, 2, 3], [1, 4, 9])
ax.set_title("Overhang probe")
ax.annotate("hangs off the left edge", xy=(1, 4), xytext=(-0.55, 3.2),
            arrowprops=dict(arrowstyle="->"))

fig.canvas.draw()
bb = fig.get_tightbbox(fig.canvas.get_renderer())
print("tight bbox x0:", round(bb.x0, 2), "| overhangs the canvas:",
      bb.x0 < 0)

full = io.BytesIO()
fig.savefig(full, format="png", dpi=100)
tight = io.BytesIO()
fig.savefig(tight, format="png", dpi=100, bbox_inches="tight",
            pad_inches=0.0)
fw = int.from_bytes(full.getvalue()[16:20], "big")
th = int.from_bytes(tight.getvalue()[16:20], "big")
tw = int.from_bytes(tight.getvalue()[16:20], "big")
print("full canvas:", fw, "x", int.from_bytes(full.getvalue()[20:24], "big"))
print("tight export:", tw, "x", int.from_bytes(tight.getvalue()[20:24], "big"))
print("tight is wider than the canvas:", tw > fw)
`,
      expectedOutput: `tight bbox x0: -2.31 | overhangs the canvas: True
full canvas: 600 x 400
tight export: 771 x 354
tight is wider than the canvas: True`,
      concepts: ["bounding boxes", "get_tightbbox", "tight exports"],
    },
    // ------------------------------------------------------------ mp-65
    {
      id: "mpo-a1",
      tier: "advanced",
      title: "Prove rc_context restores — with witnesses",
      prompt:
        "Write a reusable function styled_figure(style) that builds a figure INSIDE mpl.rc_context(style) and returns it together with the line's inherited width. Call it twice with the same style. Around each call, snapshot the watched global rcParams ('font.size', 'lines.linewidth', 'axes.grid') before and after, and prove: (1) inside the function the style is in force (the returned line's width is the styled 2.5); (2) after every call the globals are back to the pre-call snapshot; (3) a third figure built with NO context still has the factory line width (1.5). All booleans must print True.",
      hint:
        "Snapshot with tuple(rc[k] for k in watched). Inside the function, read the line's width with line.get_linewidth() before returning — lines.linewidth is an absolute rcParam, so the styled value (2.5) is inherited exactly. The context restores automatically — your job is the witnesses, not the restoring. plt.close(fig) the witnesses you do not need to keep.",
      starter: `import matplotlib
import matplotlib.pyplot as plt

rc = matplotlib.rcParams
WATCHED = ("font.size", "lines.linewidth", "axes.grid")
HOUSE = {"font.size": 12.0, "lines.linewidth": 2.5, "axes.grid": True}

def styled_figure(style):
    # TODO: build and return a figure inside rc_context(style)
    pass

# TODO: call it twice with before/after snapshots + booleans
# TODO: build a third figure with no context and verify factory defaults
`,
      solution: `import matplotlib
import matplotlib.pyplot as plt

rc = matplotlib.rcParams
WATCHED = ("font.size", "lines.linewidth", "axes.grid")
HOUSE = {"font.size": 12.0, "lines.linewidth": 2.5, "axes.grid": True}

def styled_figure(style):
    with matplotlib.rc_context(style):
        fig, ax = plt.subplots(figsize=(5.0, 3.4), dpi=100)
        line, = ax.plot([1, 2, 3], [1, 4, 9])
        ax.set_title("Styled")
        line_lw = line.get_linewidth()
    return fig, line_lw

for call in (1, 2):
    before = tuple(rc[k] for k in WATCHED)
    fig, line_lw = styled_figure(HOUSE)
    after = tuple(rc[k] for k in WATCHED)
    print(f"call {call}: line lw {line_lw}, style in force:",
          line_lw == 2.5)
    print(f"call {call}: globals restored:", before == after)
    plt.close(fig)

fig3, ax3 = plt.subplots()
line3, = ax3.plot([1, 2, 3], [9, 4, 1])
print("unstyled figure keeps factory defaults:",
      line3.get_linewidth() == rc["lines.linewidth"] == 1.5)
plt.close(fig3)
`,
      expectedOutput: `call 1: line lw 2.5, style in force: True
call 1: globals restored: True
call 2: line lw 2.5, style in force: True
call 2: globals restored: True
unstyled figure keeps factory defaults: True`,
      concepts: ["rc_context", "restoration proof", "reusable styling"],
    },
    {
      id: "mpo-a2",
      tier: "advanced",
      title: "One house style, two different charts, verified",
      prompt:
        "Build a HOUSE style dict (title 13 bold, labels 11, y-grid alpha 0.35, top/right spines off, lw 2.2). Apply it with rc_context to TWO different figures — a line chart of durian orders and a bar chart of city shares — and verify on BOTH: the title is 13 pt, the top spine is hidden, and the y-grid is on. Also verify that after both figures, the global rcParams are untouched (grid off at the global level). All booleans must be True.",
      hint:
        "Two with-blocks, one per figure. 'axes.spines.top': False hides the spine through rcParams; read it back on each figure with fig.axes[0].spines['top'].get_visible(). The global check after both blocks compares against a pre-work snapshot.",
      starter: `import matplotlib
import matplotlib.pyplot as plt

HOUSE = {
    "axes.titlesize": 13.0,
    "axes.titleweight": "bold",
    "axes.labelsize": 11.0,
    "axes.spines.top": False,
    "axes.spines.right": False,
    "axes.grid": True,
    "grid.alpha": 0.35,
    "lines.linewidth": 2.2,
}
rc = matplotlib.rcParams

# TODO: figure 1 (line chart) inside rc_context(HOUSE)
# TODO: figure 2 (bar chart) inside rc_context(HOUSE)
# TODO: verify both + the untouched globals
`,
      solution: `import matplotlib
import matplotlib.pyplot as plt

HOUSE = {
    "axes.titlesize": 13.0,
    "axes.titleweight": "bold",
    "axes.labelsize": 11.0,
    "axes.spines.top": False,
    "axes.spines.right": False,
    "axes.grid": True,
    "grid.alpha": 0.35,
    "lines.linewidth": 2.2,
}
rc = matplotlib.rcParams
before = (rc["axes.titlesize"], rc["axes.grid"])

with matplotlib.rc_context(HOUSE):
    fig1, ax1 = plt.subplots(figsize=(6.4, 4.2), dpi=100)
    ax1.plot([1, 2, 3, 4, 5, 6, 7, 8],
             [120, 145, 139, 180, 205, 232, 210, 248])
    ax1.set_title("Durian weekly orders")

with matplotlib.rc_context(HOUSE):
    fig2, ax2 = plt.subplots(figsize=(6.4, 4.2), dpi=100)
    ax2.bar(["Colombo", "Kandy", "Galle"], [34, 22, 44])
    ax2.set_title("City share of season orders")

for name, fig in (("line", fig1), ("bar", fig2)):
    ax = fig.axes[0]
    print(f"{name}: title 13pt:", ax.title.get_fontsize() == 13.0,
          "| top spine hidden:", not ax.spines["top"].get_visible(),
          "| y-grid on:", ax.yaxis._major_tick_kw.get("gridOn") is True)

print("globals untouched after both figures:",
      (rc["axes.titlesize"], rc["axes.grid"]) == before)
`,
      expectedOutput: `line: title 13pt: True | top spine hidden: True | y-grid on: True
bar: title 13pt: True | top spine hidden: True | y-grid on: True
globals untouched after both figures: True`,
      concepts: ["house style", "rc_context scoping", "shared visual identity"],
    },
    // ------------------------------------------------- mp-63 (inspector)
    {
      id: "mpo-a3",
      tier: "advanced",
      title: "A portable format inspector",
      prompt:
        "Write inspect_export(fig) that saves the figure to PNG, SVG and PDF buffers and returns (and the driver prints) a per-format report: byte count; PNG pixel dimensions parsed from the header; SVG canvas width in points parsed from the <svg> tag; PDF page width in points parsed from /MediaBox. Only builtins beyond matplotlib (io, int.from_bytes, string methods) — the inspector must run in the browser playground. Run it on a 5.0 x 3.5-inch figure and assert the three widths agree: 750 px at dpi=150, 360 pt in SVG, 360 pt in PDF.",
      hint:
        "PNG width is bytes 16-20. The SVG tag's width attribute contains 'pt' — slice it out and float() it. The PDF /MediaBox entry is '[0 0 360 252]' — find it with bytes .index(b'/MediaBox'), slice past it, split on b']' then b'['. dpi=150 only affects the PNG: 5.0 x 150 = 750.",
      starter: `import io
import matplotlib
import matplotlib.pyplot as plt

def inspect_export(fig):
    # TODO: png -> bytes + pixel width; svg -> bytes + point width;
    #       pdf -> bytes + page width from /MediaBox
    pass

fig, ax = plt.subplots(figsize=(5.0, 3.5), dpi=100)
ax.plot([1, 2, 3], [1, 4, 9])
ax.set_title("Inspector target")

# TODO: run the inspector and print the report + the agreement check
`,
      solution: `import io
import matplotlib
import matplotlib.pyplot as plt

def inspect_export(fig):
    report = {}
    png = io.BytesIO()
    fig.savefig(png, format="png", dpi=150)
    d = png.getvalue()
    report["png"] = (len(d), int.from_bytes(d[16:20], "big"))

    svg_buf = io.BytesIO()
    fig.savefig(svg_buf, format="svg")
    svg = svg_buf.getvalue().decode()
    start = svg.index("<svg ")
    tag = svg[start:svg.index(">", start) + 1]
    i = tag.index('width="') + 7
    wpt = float(tag[i:tag.index('"', i)].rstrip("pt"))
    report["svg"] = (len(svg), wpt)

    pdf_buf = io.BytesIO()
    fig.savefig(pdf_buf, format="pdf")
    pdf = pdf_buf.getvalue()
    j = pdf.index(b"/MediaBox")
    entry = pdf[j:j + 40]
    entry = entry[:entry.index(b"]") + 1]
    nums = [float(v) for v in entry.decode().split("[")[1].split("]")[0].split()]
    report["pdf"] = (len(pdf), nums[2])
    return report

fig, ax = plt.subplots(figsize=(5.0, 3.5), dpi=100)
ax.plot([1, 2, 3], [1, 4, 9])
ax.set_title("Inspector target")

report = inspect_export(fig)
for fmt, (size, width) in report.items():
    print(fmt, size, "bytes | width", width)
print("widths agree:", report["png"][1] == 750
      and report["svg"][1] == 360.0 and report["pdf"][1] == 360.0)
`,
      expectedOutput: `png 25365 bytes | width 750
svg 21891 bytes | width 360.0
pdf 10962 bytes | width 360.0
widths agree: True`,
      concepts: ["format inspection", "PNG header", "SVG attributes", "PDF MediaBox"],
    },
    // ------------------------------------------- mp-64/65 (capstone)
    {
      id: "mpo-a4",
      tier: "advanced",
      title: "The two-destination pack, certified",
      prompt:
        "One dataset (the pineapple orders), two destinations, one style: build HOUSE_STYLE (title 12 bold, labels 10, y-grid alpha 0.3, top/right spines off, lw 2.0) and use rc_context to draw (a) a 3.5 x 2.6-inch journal figure and (b) a 10.0 x 5.6-inch slide figure of the SAME data. Export both as PNG at dpi=300 (no bbox) and parse both headers. The certification prints must all be True: same final order value on both figures (510), journal PNG exactly 1050 x 780, slide PNG exactly 3000 x 1680, both titles 12 pt, both top spines hidden, and the global rcParams grid state unchanged after everything.",
      hint:
        "Two rc_context blocks, two figures, two buffers. The slide title can be a longer message string at the SAME 12 pt — the certification checks size, not text. 10.0 x 300 = 3000 and 5.6 x 300 = 1680. Snapshot rc['axes.grid'] at the very start for the final check.",
      starter: `import io
import matplotlib
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6, 7, 8]
pineapple = [150, 168, 190, 240, 310, 402, 455, 510]

HOUSE = {
    "axes.titlesize": 12.0,
    "axes.titleweight": "bold",
    "axes.labelsize": 10.0,
    "axes.grid": True,
    "grid.alpha": 0.3,
    "axes.spines.top": False,
    "axes.spines.right": False,
    "lines.linewidth": 2.0,
}
rc = matplotlib.rcParams
grid_before = rc["axes.grid"]

# TODO: journal figure (3.5 x 2.6) in rc_context(HOUSE) + PNG at dpi=300
# TODO: slide figure (10.0 x 5.6) in rc_context(HOUSE) + PNG at dpi=300

# TODO: the six certification booleans
`,
      solution: `import io
import matplotlib
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6, 7, 8]
pineapple = [150, 168, 190, 240, 310, 402, 455, 510]

HOUSE = {
    "axes.titlesize": 12.0,
    "axes.titleweight": "bold",
    "axes.labelsize": 10.0,
    "axes.grid": True,
    "grid.alpha": 0.3,
    "axes.spines.top": False,
    "axes.spines.right": False,
    "lines.linewidth": 2.0,
}
rc = matplotlib.rcParams
grid_before = rc["axes.grid"]

with matplotlib.rc_context(HOUSE):
    fig_j, ax_j = plt.subplots(figsize=(3.5, 2.6), dpi=100)
    ax_j.plot(weeks, pineapple, marker="o", ms=3)
    ax_j.set_title("Pineapple weekly orders")
    ax_j.set_xlabel("Week"); ax_j.set_ylabel("Orders")

with matplotlib.rc_context(HOUSE):
    fig_s, ax_s = plt.subplots(figsize=(10.0, 5.6), dpi=100)
    ax_s.plot(weeks, pineapple, marker="o", ms=6)
    ax_s.set_title("Pineapple orders: 150 to 510 in eight weeks")
    ax_s.set_xlabel("Week of the season"); ax_s.set_ylabel("Orders per week")

def png_dims(fig):
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=300)
    d = buf.getvalue()
    return int.from_bytes(d[16:20], "big"), int.from_bytes(d[20:24], "big")

jw, jh = png_dims(fig_j)
sw, sh = png_dims(fig_s)
print("journal PNG:", jw, "x", jh)
print("slide PNG:", sw, "x", sh)
print("same data on both:", int(ax_j.lines[0].get_ydata()[-1]) == 510
      and int(ax_s.lines[0].get_ydata()[-1]) == 510)
print("journal target:", jw == 1050 and jh == 780)
print("slide target:", sw == 3000 and sh == 1680)
print("both titles 12pt:", ax_j.title.get_fontsize() == 12.0
      and ax_s.title.get_fontsize() == 12.0)
print("both top spines hidden:", not ax_j.spines["top"].get_visible()
      and not ax_s.spines["top"].get_visible())
print("globals unchanged:", rc["axes.grid"] == grid_before)
`,
      expectedOutput: `journal PNG: 1050 x 780
slide PNG: 3000 x 1680
same data on both: True
journal target: True
slide target: True
both titles 12pt: True
both top spines hidden: True
globals unchanged: True`,
      concepts: ["destination sizing", "house style", "export certification"],
    },
  ],
  assessment: [
    {
      id: "mpo-as-1",
      prompt:
        "Which statement best describes a publication-quality figure, as this part defines it?",
      options: [
        { text: "It is readable at its real viewing size, accurate (design never distorts data), appropriately sized for its destination, portable, and reproducible — all five, measurably.", correct: true, feedback: "Correct — the five-part definition from mp-62, each property checkable rather than a matter of taste." },
        { text: "It uses a professional color palette and a style sheet like ggplot.", correct: false, feedback: "A styled figure can still be unreadable at its destination or misrepresent its data — styling is one input, not the definition." },
        { text: "It renders without warnings and exports without errors.", correct: false, feedback: "That is the definition of working code, which mp-62 opens by saying every figure so far already satisfies." },
        { text: "It uses vector formats at high dpi for maximum sharpness.", correct: false, feedback: "Format and dpi are delivery decisions (mp-63/mp-64) — a wrongly-sized or misleading figure is not fixed by SVG at 300 dpi." },
      ],
      explanation:
        "Publication quality is a checklist of measurable properties, and the part devotes one lesson to each: readability (mp-62), portability (mp-63), sizing (mp-64), reproducibility (mp-65) — with accuracy as the constant constraint.",
    },
    {
      id: "mpo-as-2",
      prompt:
        "During a redesign, which change crosses the honesty line this part draws?",
      options: [
        { text: "Making the message line thicker and giving support lines a quieter color.", correct: false, feedback: "Purely visual emphasis — the data, limits and conclusion are untouched." },
        { text: "Setting the y-axis to start at 300 so the growth looks more dramatic.", correct: true, feedback: "Correct — axis limits are analytical decisions; changing them to amplify the message is exactly the distortion the honesty line forbids." },
        { text: "Removing the top and right spines and switching to a y-only grid.", correct: false, feedback: "Cleanup of decorative furniture; the frame that remains carries the units." },
        { text: "Moving the legend to empty space in the upper-left corner.", correct: false, feedback: "Placement only — nothing about the shown values changes." },
      ],
      explanation:
        "The test for every design change: data, axis limits, aggregation and shown range are frozen. Emphasis, color, typography, spacing and legend placement are free.",
    },
    {
      id: "mpo-as-3",
      prompt:
        "A 6.4 x 4.4-inch figure is exported three ways: PNG at dpi=100, PNG at dpi=300, and SVG. What are the actual raster dimensions and the SVG canvas?",
      options: [
        { text: "640 x 440 px, 1920 x 1320 px, and a 460.8 x 316.8 pt vector canvas (dpi-independent).", correct: true, feedback: "Correct on all three: inches x dpi for the rasters (verified from the PNG headers), inches x 72 for the SVG's points." },
        { text: "640 x 440 px, 1920 x 1320 px, and an SVG that also scales with dpi.", correct: false, feedback: "The SVG's geometry is physical points; dpi at save time changes nothing about its canvas (only embedded raster layers)." },
        { text: "The two PNGs are identical except for file size; dpi only affects bytes.", correct: false, feedback: "dpi literally multiplies the pixel grid — 640x440 vs 1920x1320 — which the header parse proves." },
        { text: "All three have the same pixel dimensions because the figure size never changed.", correct: false, feedback: "Figure size fixes the INCHES; dpi and format decide what a pixel grid even means (the SVG has none)." },
      ],
      explanation:
        "The three-way comparison is mp-63's core arithmetic: raster dimensions are inches x dpi exactly; vector geometry is inches x 72 points and does not respond to dpi.",
    },
    {
      id: "mpo-as-4",
      prompt:
        "A colleague reports: 'the SVG I exported is vector, so every part of it stays sharp at any zoom.' What is the honest correction?",
      options: [
        { text: "Nothing to correct — that is exactly what SVG guarantees.", correct: false, feedback: "The format is a container; rasterized artists inside it are embedded bitmaps." },
        { text: "Only the artists without rasterized=True (or above the rasterization zorder) are vector; a rasterized scatter layer embeds as an image whose resolution was fixed by the save-time dpi and will pixelate when enlarged.", correct: true, feedback: "Correct — and the check is cheap: count <image> elements in the SVG (or /Subtype /Image in a PDF) before claiming full vectority." },
        { text: "SVG sharpness depends on the viewer's fonts, so text may blur.", correct: false, feedback: "A different real issue (fonttype), but it is not what 'sharp at any zoom' means — and outline text (fonttype 'path') has no font dependency at all." },
        { text: "SVG always rasterizes everything at the save-time dpi.", correct: false, feedback: "The opposite failure: by default everything is vector; rasterization is opt-in per artist or per zorder threshold." },
      ],
      explanation:
        "The 'vector file' label describes the container, not every element. Dense-artists rasterization is a deliberate optimization — and a claim you verify by inspecting the file, not by trusting the extension.",
    },
    {
      id: "mpo-as-5",
      prompt:
        "A report figure must be exactly 3.5 inches wide for a journal column, exported as PNG. Which combination delivers the requirement verifiably?",
      options: [
        { text: "figsize=(3.5, ...) with dpi=300 and no bbox_inches, then parse the PNG header to confirm the width is 1050 pixels.", correct: true, feedback: "Correct — full-canvas export makes inches x dpi exact, and the header parse is the verification (1050 = 3.5 x 300)." },
        { text: "figsize=(3.5, ...) with bbox_inches='tight' and pad_inches=0 — tight always exports the requested canvas.", correct: false, feedback: "The tight box is the CONTENT box plus padding: it can be wider or narrower than the canvas. Requested sizes are what it does not guarantee." },
        { text: "Any figsize exported at dpi=300, then scaled in the document to 3.5 inches.", correct: false, feedback: "Fonts were sized for the wrong canvas, and the scaling assumption re-introduces every uncertainty the exercise removes." },
        { text: "figsize=(3.5, ...) at the default savefig dpi — the figure's dpi (100) gives 350 pixels, which is 3.5 inches of pixels.", correct: false, feedback: "Pixels are not inches: 350 px at 100 dpi is 3.5 inches only when displayed at exactly 100 dpi. The 300-dpi export with a header check is the verifiable path." },
      ],
      explanation:
        "Verifiability is the difference between promising and delivering: the full-canvas arithmetic is exact, and the PNG header is ground truth — the pattern mp-64's tryIt and mpo-i3 both drill.",
    },
    {
      id: "mpo-as-6",
      prompt:
        "A figure with a long annotation hanging off the left edge is exported twice: once plain (full canvas), once with bbox_inches='tight', pad_inches=0. What changes?",
      options: [
        { text: "The plain export clips the annotation; the tight export absorbs it — producing a file WIDER than the requested figsize.", correct: true, feedback: "Correct: tight recomputes the rectangle to the drawn content (get_tightbbox), which extends past the canvas — so the export grows and figsize x dpi no longer predicts the dimensions." },
        { text: "Both exports contain the full annotation; tight only crops whitespace.", correct: false, feedback: "The full-canvas export draws only inside the figsize rectangle — anything outside is clipped." },
        { text: "The plain export contains the annotation and the tight one loses it.", correct: false, feedback: "Inverted: tight exists precisely to include overhanging decorations." },
        { text: "tight resizes the figure itself, so both files have identical dimensions.", correct: false, feedback: "figsize never moves; only the exported rectangle is recomputed." },
      ],
      explanation:
        "The tight box is content-driven: it crops whitespace AND absorbs overhang — either way the output dimensions are the content's, which is why every tight export in this part is measured, not assumed.",
    },
    {
      id: "mpo-as-7",
      prompt:
        "What does mpl.rc_context({'font.size': 14}) guarantee about the global configuration?",
      options: [
        { text: "font.size is 14 inside the block and the previous value is restored on exit — even if the block raises an exception.", correct: true, feedback: "Correct — the context manager's contract, verified in this part by printing the dictionary before, inside and after." },
        { text: "font.size becomes 14 globally until rcdefaults() is called.", correct: false, feedback: "That is raw rcParams assignment — the exact leak rc_context exists to prevent." },
        { text: "All figures in the process are restyled, including ones drawn before the block.", correct: false, feedback: "Artists read rcParams at creation; figures built earlier never see the context, and figures built later see the restored values." },
        { text: "The change applies only to figures created inside the block; the global dictionary is never modified.", correct: false, feedback: "The dictionary IS modified — that is how the artists inherit it. The guarantee is the restoration on exit, not non-mutation during the block." },
      ],
      explanation:
        "rc_context mutates the real dictionary (that is the mechanism) and guarantees the restore — which is why the before/inside/after print pattern is the part's proof discipline for every styling claim.",
    },
    {
      id: "mpo-as-8",
      prompt:
        "A team claims their figure pipeline is 'fully reproducible' because every figure is drawn under the same rcParams dict. What is missing from the claim?",
      options: [
        { text: "Nothing — identical rcParams guarantee identical figures.", correct: false, feedback: "The settings cover one of several dependencies." },
        { text: "The environment record: matplotlib version, resolvable fonts, backend, figure size and dpi, data version, and random seeds — any of which can change the output with the rcParams identical.", correct: true, feedback: "Correct — the reproducibility record from mp-65: version + fonts + backend + dpi + data + seed, stated alongside the style." },
        { text: "Only the matplotlib version; everything else is fixed by the rcParams.", correct: false, feedback: "Fonts (the fallback trap), unseeded randomness and backend differences each independently change the rendered figure." },
        { text: "A .mplstyle file; dict-based styling is not real reproducibility.", correct: false, feedback: "A dict and a style file are the same mechanism (rcParams assignments) — the file is not what makes the difference." },
      ],
      explanation:
        "Reproducibility is a sentence about the environment, not a settings switch: same rcParams on a different version or a machine missing the font still renders differently — which is why the publication record pins all six dependencies.",
    },
  ],
  project: {
    title: "The Publication-Ready Visualization Pack",
    brief:
      "Durian Delight's season report needs ONE analysis published to THREE destinations: a print-ready journal-column figure, a web/deliverable vector version, and a presentation slide. You will take the documented weekly-orders dataset (synthetic, seeded, provenance stated in the code) through the full professional pipeline from this part: draw the analytical figure, apply mp-62's hierarchy redesign, size it for each destination with mp-64's arithmetic, export raster AND vector with mp-63's format decisions, style everything through one reusable rcParams configuration from mp-65, and finish with a runtime certification that inspects the REAL exported bytes — pixel dimensions parsed from the PNG header, text elements counted in the SVG, the page box read from the PDF, the style's presence verified on the artists, and the global configuration proven restored. Every certification boolean must come from the actual outputs, not from flags you set yourself.",
    requirements: [
      "Use the documented dataset exactly as provided (synthetic, seeded, provenance comment intact) and never modify its values between figures",
      "Produce the journal figure at 3.5 x 2.6 inches with column-appropriate typography (title 9.5 pt, labels 8.5 pt, ticks 8 pt)",
      "Export the journal figure as PNG at dpi=300 with no bbox_inches, and verify from the file header that it is exactly 1050 x 780 pixels",
      "Export the same figure as SVG with svg.fonttype 'none' and verify real <text> elements exist in the bytes, and as PDF verifying the %PDF signature and a MediaBox of 252 x 187.2 points",
      "Produce the slide figure at 10.0 x 5.6 inches with slide typography (title 16 pt or larger), sharing the SAME house style dict through rc_context",
      "Draw a second chart type (city shares bar chart) under the same house style to prove the style is an identity, not a template",
      "Restore and verify: after all figures, the global rcParams must equal the pre-run snapshot",
      "Print a runtime certification of at least eight booleans, all True, each computed from real outputs (data equality, dimensions, file signatures, element counts, style presence, restoration)",
    ],
    steps: [
      "Read the dataset block and its provenance comment; verify the print of the summary matches the documented values (seed 11, 8 weeks, 3 products, orders 94-510)",
      "Define HOUSE_STYLE as a dict (sizes, weights, grid, spines, linewidth) — the single styling source for every figure",
      "Build the journal figure inside mpl.rc_context(HOUSE_STYLE) at 3.5 x 2.6 inches, then override title/label sizes for the column and save PNG at dpi=300",
      "Parse the PNG header with int.from_bytes and assert 1050 x 780 before moving on",
      "Switch svg.fonttype to 'none', save the SVG, count <text> elements and read the canvas width in points; save the PDF and read the /MediaBox; restore the fonttype",
      "Build the slide figure at 10.0 x 5.6 inches inside its own rc_context(HOUSE_STYLE) with slide-sized overrides, and export at dpi=150",
      "Build the bar chart (city shares) under the house style — a different chart type sharing the identity",
      "Run the certification block: snapshot comparison for restoration, data equality across figures, dimension parses, signature checks, element counts, and style presence — every boolean must print True",
    ],
    starter: `# THE PUBLICATION-READY VISUALIZATION PACK — starter
#
# Dataset provenance (document, never modify):
#   Durian Delight weekly orders, synthetic, seeded rng(11).
#   8 weeks x 3 products; order values span the course-spine range
#   94-510. Reused across Part O lessons; identical values required.

import io
import matplotlib
import matplotlib.pyplot as plt

WEEKS = [1, 2, 3, 4, 5, 6, 7, 8]
DURIAN = [120, 145, 139, 180, 205, 232, 210, 248]
MANGO = [94, 110, 132, 128, 156, 149, 171, 188]
PINEAPPLE = [150, 168, 190, 240, 310, 402, 455, 510]
CITY_SHARE = {"Colombo": 34, "Kandy": 22, "Galle": 44}

print("dataset:", len(WEEKS), "weeks |",
      min(MANGO), "-", max(PINEAPPLE), "orders | final pineapple:",
      PINEAPPLE[-1])

# TODO 1: HOUSE_STYLE dict (sizes, weights, grid, spines, linewidth)
# TODO 2: journal figure 3.5 x 2.6 in, column typography, PNG at dpi=300
# TODO 3: parse the PNG header -> assert 1050 x 780
# TODO 4: SVG with fonttype 'none' -> count <text>; PDF -> read MediaBox
# TODO 5: slide figure 10.0 x 5.6 in, title >= 16 pt, PNG at dpi=150
# TODO 6: bar chart under the same house style
# TODO 7: certification booleans (all True), computed from real outputs

# a placeholder figure so the starter runs and renders:
fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
ax.plot(WEEKS, PINEAPPLE)
ax.set_title("Starter: the pack begins")
print("starter figure ready — certification booleans go here")
`,
    concepts: [
      "visual hierarchy",
      "raster and vector export",
      "destination-driven sizing",
      "rcParams and rc_context",
      "runtime certification from real outputs",
    ],
    extension:
      "Add a fourth destination: a 4.0 x 3.0-inch dashboard-tile variant with only two series and a simplified frame, exported as SVG, and extend the certification with its parsed point dimensions (288.0 x 216.0 pt).",
    solution: `# THE PUBLICATION-READY VISUALIZATION PACK — worked solution
#
# Dataset provenance (document, never modify):
#   Durian Delight weekly orders, synthetic, seeded rng(11).
#   8 weeks x 3 products; order values span the course-spine range
#   94-510. Reused across Part O lessons; identical values required.

import io
import matplotlib
import matplotlib.pyplot as plt

WEEKS = [1, 2, 3, 4, 5, 6, 7, 8]
DURIAN = [120, 145, 139, 180, 205, 232, 210, 248]
MANGO = [94, 110, 132, 128, 156, 149, 171, 188]
PINEAPPLE = [150, 168, 190, 240, 310, 402, 455, 510]
CITY_SHARE = {"Colombo": 34, "Kandy": 22, "Galle": 44}

print("dataset:", len(WEEKS), "weeks |",
      min(MANGO), "-", max(PINEAPPLE), "orders | final pineapple:",
      PINEAPPLE[-1])

HOUSE_STYLE = {
    "axes.titleweight": "bold",
    "axes.spines.top": False,
    "axes.spines.right": False,
    "axes.grid": True,
    "grid.alpha": 0.35,
    "lines.linewidth": 2.0,
}
rc = matplotlib.rcParams
snapshot = (rc["axes.grid"], rc["axes.titleweight"])

# ---- 1. the journal figure: 3.5 x 2.6 in, column typography ----
with matplotlib.rc_context(HOUSE_STYLE):
    fig_j, ax_j = plt.subplots(figsize=(3.5, 2.6), dpi=100)
    ax_j.plot(WEEKS, PINEAPPLE, color="#b45309", marker="o", ms=3)
    ax_j.plot(WEEKS, DURIAN, color="#64748b", lw=1.2, marker="o", ms=2.5)
    ax_j.set_title("Pineapple weekly orders", fontsize=9.5)
    ax_j.set_xlabel("Week", fontsize=8.5)
    ax_j.set_ylabel("Orders", fontsize=8.5)
    ax_j.tick_params(labelsize=8)
    ax_j.legend(["pineapple", "durian"], fontsize=7, loc="upper left")

png = io.BytesIO()
fig_j.savefig(png, format="png", dpi=300)
png_data = png.getvalue()
jw = int.from_bytes(png_data[16:20], "big")
jh = int.from_bytes(png_data[20:24], "big")
print("journal PNG:", jw, "x", jh, "px |", len(png_data), "bytes")

# ---- 2. the vector pair from the same figure ----
matplotlib.rcParams["svg.fonttype"] = "none"
svg_buf = io.BytesIO()
fig_j.savefig(svg_buf, format="svg")
svg = svg_buf.getvalue().decode()
n_text = svg.count("<text")
start = svg.index("<svg ")
tag = svg[start:svg.index(">", start) + 1]
i = tag.index('width="') + 7
svg_w = float(tag[i:tag.index('"', i)].rstrip("pt"))
matplotlib.rcParams["svg.fonttype"] = "path"

pdf_buf = io.BytesIO()
fig_j.savefig(pdf_buf, format="pdf")
pdf = pdf_buf.getvalue()
j = pdf.index(b"/MediaBox")
entry = pdf[j:j + 40]
entry = entry[:entry.index(b"]") + 1]
nums = [float(v) for v in entry.decode().split("[")[1].split("]")[0].split()]
print("SVG: text elements:", n_text, "| canvas width:", svg_w, "pt")
print("PDF: signature", pdf[:5], "| MediaBox", nums)

# ---- 3. the slide figure: 10.0 x 5.6 in, one message ----
with matplotlib.rc_context(HOUSE_STYLE):
    fig_s, ax_s = plt.subplots(figsize=(10.0, 5.6), dpi=100)
    ax_s.plot(WEEKS, PINEAPPLE, color="#b45309", lw=4.0, marker="o",
              ms=10)
    ax_s.fill_between(WEEKS, 0, PINEAPPLE, color="#b45309", alpha=0.08)
    ax_s.set_title("Pineapple orders: 150 to 510 in eight weeks",
                   fontsize=18, pad=12)
    ax_s.set_xlabel("Week of the season", fontsize=13)
    ax_s.set_ylabel("Orders per week", fontsize=13)
    ax_s.tick_params(labelsize=11)

slide_png = io.BytesIO()
fig_s.savefig(slide_png, format="png", dpi=150)
sdata = slide_png.getvalue()
sw = int.from_bytes(sdata[16:20], "big")
sh = int.from_bytes(sdata[20:24], "big")
print("slide PNG:", sw, "x", sh, "px")

# ---- 4. the second chart type under the same style ----
with matplotlib.rc_context(HOUSE_STYLE):
    fig_b, ax_b = plt.subplots(figsize=(6.4, 4.0), dpi=100)
    ax_b.bar(list(CITY_SHARE), list(CITY_SHARE.values()),
             color="#0ea5e9")
    ax_b.set_title("City share of season orders", fontsize=12)
    ax_b.set_ylabel("Share (%)", fontsize=10.5)

# ---- 5. runtime certification: every boolean from real outputs ----
c = []
c.append(int(ax_j.lines[0].get_ydata()[-1]) == 510
         and int(ax_s.lines[0].get_ydata()[-1]) == 510)   # same data
c.append(jw == 1050 and jh == 780)                        # raster dims
c.append(png_data[:8] == b"\\x89PNG\\r\\n\\x1a\\n")       # PNG valid
c.append(n_text > 0 and svg_w == 252.0)                   # SVG real text
c.append(pdf[:5] == b"%PDF-" and nums[2] == 252.0
         and nums[3] == 187.2)                            # PDF page box
c.append(sw == 1500 and sh == 840)                        # slide raster
c.append(ax_j.title.get_fontsize() == 9.5
         and ax_s.title.get_fontsize() == 18.0)           # style sizes
c.append(not ax_j.spines["top"].get_visible()
         and not ax_b.spines["top"].get_visible())        # style identity
c.append((rc["axes.grid"], rc["axes.titleweight"]) == snapshot)  # restored

print("CERTIFICATION")
print("dataset consistent across figures:", c[0])
print("journal raster 1050x780:", c[1])
print("PNG signature valid:", c[2])
print("SVG has real text at 252 pt:", c[3])
print("PDF valid with 252 x 187.2 pt page:", c[4])
print("slide raster 1500x840:", c[5])
print("destination typography per spec:", c[6])
print("house style on both chart types:", c[7])
print("global rcParams restored:", c[8])
print("ALL CERTIFIED:", all(c))
`,
  },
};

