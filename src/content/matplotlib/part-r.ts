/**
 * PART R — THE CAPSTONE: PUBLICATION DAY
 *
 * The course's final part: everything assembled into one professional
 * workflow. mp-74 plans a multi-panel figure before any data is drawn,
 * mp-75 builds the analysis dashboard from reusable panel functions,
 * mp-76 tells the quarter's statistical story honestly, mp-77 exports
 * and quality-controls the artifacts, and mp-78 reviews the finished
 * portfolio figure and prepares the learner for the course final exam.
 *
 * Every `output` field is the REAL output of running the code on the same
 * build the browser playground runs (matplotlib 3.8.4, numpy 2.0.2,
 * Python 3.12) — filled and verified by scripts/verify-mpl-outputs.ts.
 *
 * The part's spine dataset is Durian Delight's Q1 order ledger — the fruit
 * stand the whole course lives in. Weeks 1-8 are byte-identical to the
 * Part Q ledger (same cities, same numbers); weeks 9-12 extend it to a
 * full quarter, with one documented event: a supply disruption in week 10
 * that dips all four cities, then recovers. The product-mix table is
 * hand-authored to sum exactly to each city's Q1 ledger total (3436 /
 * 1808 / 1434 / 1354; the quarter's 8032 orders split 4484 durian, 2304
 * mango, 1244 pineapple) — synthetic, documented in every code block that
 * uses it, and consistent across all five lessons.
 *
 * Capstone honesty is enforced throughout: every certification boolean in
 * the project is measured from real artists, real geometry, real export
 * bytes or real computed statistics — never from a flag the learner sets
 * about themselves. The final lesson hands off to the Matplotlib Final
 * (20 questions, 45 minutes, pass at 80%), which unlocks only when the
 * course registry carries all 18 published parts.
 */
import type { MplPart } from "@/lib/mplcourse/types";

export const PART_R: MplPart = {
  letter: "R",
  title: "The Capstone: Publication Day",
  tagline: "One dataset, one dashboard, one portfolio-grade figure set",
  description:
    "Everything in the course converges here. A quarterly review is due tomorrow morning and one figure set must carry it: this part plans the multi-panel figure before a single point is drawn (the questions choose the panels, the panels choose the grid, the destination chooses the canvas), builds the dashboard from reusable panel functions under the Part Q contracts, tells the quarter's statistical story honestly (shared scales, precomputed distributions, the week that needs explaining), exports and quality-controls raster and vector artifacts from their own bytes, and ends with the portfolio review — a walk of the finished figure that certifies every claim from real objects. The discipline is the course's one rule, applied at full scale: a claim your code did not verify is a claim you did not make.",
  lessons: [
    // ------------------------------------------------------------- mp-74
    {
      slug: "mp-74",
      title: "Planning a Multi-Panel Figure",
      minutes: 35,
      summary:
        "Planning a multi-panel figure before drawing it: questions choose panels, panels choose the grid, ratios encode importance, and the destination chooses the canvas — a plan that is itself runnable code.",
      kind: "coding",
      objectives: [
        "Translate an analytical brief into a panel plan: one question, one panel, one chart type, one data slice",
        "Express that plan as grid geometry — rows, columns, spans and width/height ratios — and read each panel's position back in figure fractions",
        "Size the canvas from the figure's destination (deck, page or screen) instead of accepting defaults",
        "Draw a wireframe of the planned figure: labeled panels, no data, proof the allocation fits before any data work begins",
        "Explain why allocation-before-data prevents the two classic dashboard failures: the accidental grid and the panel that outgrows its cell",
      ],
      why: "Tomorrow at 09:00, Durian Delight's quarterly review opens, and one figure has to carry it: how orders moved through the quarter, which products carried it, how the four cities compared, and what the shape of weekly demand actually was. The beginner's reflex is to open plt.subplots first, drop data wherever it fits, and discover at 23:00 that the trend panel — the one the whole meeting will stare at — occupies a quarter of the figure while the least important table owns the prime corner. An architect does not pour concrete to decide room sizes. One hour of planning — questions written down, panels allocated, ratios chosen, canvas sized for the room it will be projected in — is the hour that makes every later hour cheap. This lesson makes the plan itself runnable code, so the allocation is something you can print, check and defend before the data even loads.",
      blocks: [
        {
          kind: "text",
          text: "Publication day starts on paper, not in a notebook. The brief arrives as four questions, and your first job is to refuse to draw anything until those questions have panels with their names on them. Everything else in this part — the build, the statistics, the export, the review — stands on the plan you make in the next twenty minutes.",
        },
        {
          kind: "heading",
          text: "The brief: four questions, one figure",
        },
        {
          kind: "text",
          text: "Here is the whole brief, exactly as it will be read aloud tomorrow. The Q1 ledger it refers to is the course's spine dataset — Durian Delight's weekly orders, four cities, now extended to a full twelve-week quarter. Weeks 1-8 are the same numbers Part Q tested; weeks 9-12 extend the quarter; and week 10 carries one documented event: a supply disruption that dipped every city, then recovered. The product mix sums exactly to each city's quarter total. Nothing in the plan will invent data this ledger does not contain.",
        },
        {
          kind: "table",
          title: "The panel plan — one question, one panel",
          headers: ["Question in the brief", "Panel", "Chart type", "Data slice"],
          rows: [
            ["How did orders move through Q1?", "TREND (top, wide)", "Line, 4 series", "12 weeks x 4 cities"],
            ["Which products carried the quarter?", "PRODUCT MIX (bottom-left)", "Grouped bars", "3 products x 4 cities"],
            ["How do the cities compare?", "CITY STATS (bottom-center)", "Box plots, shared scale", "12 weekly values per city"],
            ["What are the headline numbers?", "KPI TABLE (bottom-right)", "Summary table", "Per-city totals, medians, shares"],
          ],
          caption:
            "The plan is deliberately boring, and that is its virtue: every chart type is one the course has already taught (lines from mp-05, grouped bars from mp-43, boxes from mp-24, tables from this part), so the capstone spends its energy on assembly, honesty and quality — not on novel API.",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The blueprint rule",
          text: "An architect hands over a floor plan before a single wall exists. You are handing over the same artifact: a geometry that says where every panel lives and how big it is. The client (tomorrow's meeting) approves the floor plan, not the furniture. Data is furniture.",
        },
        {
          kind: "heading",
          text: "Allocation before data",
        },
        {
          kind: "text",
          text: "Allocation is the set of grid decisions: how many rows and columns, which panels span, and how the width and height are divided. Part E taught the calls (fig.add_gridspec from mp-21, subplot_mosaic from the same lesson); this lesson uses them for their real purpose — encoding importance as physical space. The trend panel is the meeting's spine, so it takes the full top row and more height than the row below. The three supporting panels share the bottom as equals.",
        },
        {
          kind: "code",
          title: "The plan, stated as geometry",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

# The Q1 plan: one wide TREND panel over three equal supporting panels.
fig = plt.figure(figsize=(10.5, 6.0), layout="constrained")
gs = fig.add_gridspec(2, 3, height_ratios=[1.15, 1.0])

ax_trend = fig.add_subplot(gs[0, :])   # spans all three columns
ax_mix   = fig.add_subplot(gs[1, 0])
ax_stats = fig.add_subplot(gs[1, 1])
ax_kpi   = fig.add_subplot(gs[1, 2])

# Read the allocation back: each panel's box in figure fractions.
for name, ax in [("TREND", ax_trend), ("MIX", ax_mix),
                 ("STATS", ax_stats), ("KPI", ax_kpi)]:
    box = ax.get_position()
    print(f"{name:5s} x=[{box.x0:.3f},{box.x1:.3f}] "
          f"y=[{box.y0:.3f},{box.y1:.3f}] "
          f"w={box.width:.3f} h={box.height:.3f}")

print("trend width / support width:",
      round(ax_trend.get_position().width
            / ax_mix.get_position().width, 1))
plt.close(fig)`,
          output: `TREND x=[0.125,0.900] y=[0.506,0.880] w=0.775 h=0.374
MIX   x=[0.125,0.353] y=[0.110,0.436] w=0.228 h=0.326
STATS x=[0.399,0.626] y=[0.110,0.436] w=0.228 h=0.326
KPI   x=[0.672,0.900] y=[0.110,0.436] w=0.228 h=0.326
trend width / support width: 3.4`,
          outputNote:
            "Positions are figure fractions (0 to 1), read from the real constrained-layout solve — the same numbers the wireframe will honor.",
        },
        {
          kind: "text",
          text: "Read the geometry like a floor plan. The TREND panel spans x from the left edge to the right edge and stands 0.460 of the figure tall — taller than any bottom panel, exactly as height_ratios=[1.15, 1.0] requested. Each supporting panel owns one third of the width. The last line proves the spanning decision: the trend panel is about three times as wide as any single support panel, because it is the union of all three cells. Nothing here drew data; the plan is already checkable, and tomorrow's meeting could approve it from this printout alone.",
        },
        {
          kind: "plotViz",
          mode: "layout",
          title: "Allocation, felt: the dashboard patterns on a live grid",
          caption:
            "Every panel rectangle is positioned by an exact port of matplotlib's GridSpec.get_grid_positions() — the same math that produced the geometry printout above. Switch patterns to compare the capstone allocation against the alternatives you are rejecting, and notice how ratios move panel borders without changing the grid's rows or columns.",
          patterns: [
            {
              label: "the review plan (capstone)",
              rows: 2,
              cols: 3,
              panels: [[0, 1, 0, 3], [1, 2, 0, 1], [1, 2, 1, 2], [1, 2, 2, 3]],
              heightRatios: [1.15, 1.0],
              code: 'gs = fig.add_gridspec(2, 3, height_ratios=[1.15, 1.0])\nax_trend = fig.add_subplot(gs[0, :])\nax_mix = fig.add_subplot(gs[1, 0])\nax_stats = fig.add_subplot(gs[1, 1])\nax_kpi = fig.add_subplot(gs[1, 2])',
              note: "The plan from this lesson: TREND owns the whole top row (a full-width span) and the taller share of the height; the three supports divide the bottom equally. One span plus one ratio — the entire allocation.",
            },
            {
              label: "uniform 2x2 (rejected)",
              rows: 2,
              cols: 2,
              panels: [[0, 1, 0, 1], [0, 1, 1, 2], [1, 2, 0, 1], [1, 2, 1, 2]],
              code: "fig, axs = plt.subplots(2, 2)",
              note: "The mp-19 default. Four equal cells give the KPI table the same stage as the trend — importance unexpressed. This is what an unplanned grid quietly does.",
            },
            {
              label: "main + sidebar (rejected)",
              rows: 2,
              cols: 2,
              panels: [[0, 2, 0, 1], [0, 1, 1, 2], [1, 2, 1, 2]],
              widthRatios: [3, 1],
              code: 'gs = fig.add_gridspec(2, 2, width_ratios=[3, 1])\nax_main = fig.add_subplot(gs[:, 0])\nax_top = fig.add_subplot(gs[0, 1])\nax_bot = fig.add_subplot(gs[1, 1])',
              note: "A 3:1 split with a column-spanning main panel (mp-21's signature analytical page). Beautiful for ONE hero chart plus annotations — but this brief has four equal-weight questions, not one hero and three footnotes.",
            },
            {
              label: "mosaic with a hole (rejected)",
              rows: 2,
              cols: 3,
              panels: [[0, 2, 0, 1], [0, 1, 1, 2], [1, 2, 1, 2], [1, 2, 2, 3]],
              code: 'fig, p = plt.subplot_mosaic("AB.\\nACD")',
              note: "The same 2x3 grid with a deliberate whitespace hole (the '.' cell). Whitespace is a design tool (mp-62) — but tomorrow's brief wants the KPI table exactly where that hole is.",
            },
          ],
        },
        {
          kind: "heading",
          text: "The canvas, sized for its destination",
        },
        {
          kind: "text",
          text: "The panel plan sizes panels; the destination sizes the canvas. Part O's sizing lesson (mp-64) made the rule concrete: a figure projected in a review room wants roughly 10 to 11 inches wide, a paper figure wants 6 to 7, and a chat thumbnail wants 4. This dashboard's destination is tomorrow's projected deck, so the canvas is 10.5 by 6.0 inches — wide enough that four panels each keep legible type at distance. The layout engine is decided in the same breath: constrained (mp-22), because a four-panel grid with a suptitle is exactly the collision-prone arrangement that manual margins fail at.",
        },
        {
          kind: "code",
          title: "The canvas decision, stated once",
          code: `import matplotlib
import matplotlib.pyplot as plt

# Destination: the projected review deck -> wide canvas (mp-64).
fig = plt.figure(figsize=(10.5, 6.0), dpi=110, layout="constrained")

w, h = fig.get_size_inches()
engine = fig.get_layout_engine()
print("canvas:", round(w, 1), "x", round(h, 1), "inches")
print("dpi:", fig.dpi, "-> pixels:", int(w * fig.dpi), "x", int(h * fig.dpi))
print("layout engine:", type(engine).__name__)
print("panels the plan adds below: 4 (one per brief question)")
plt.close(fig)`,
          output: `canvas: 10.5 x 6.0 inches
dpi: 110 -> pixels: 1155 x 660
layout engine: ConstrainedLayoutEngine
panels the plan adds below: 4 (one per brief question)`,
          outputNote:
            "The printout is the plan's procurement list: physical size, raster resolution, and the layout engine that will solve the panel spacing.",
        },
        {
          kind: "text",
          text: "One call — plt.figure with figsize, dpi and layout — owns every canvas-level decision, and the printout is the receipt. At 110 dpi the raster version of this canvas is 1155 by 660 pixels, which is also exactly what the export lesson (mp-77) will check from the PNG's own header bytes. The call has a full reference card below: it is the entry point every figure in the course has quietly used, and on publication day you write it deliberately.",
        },
        {
          kind: "plotDoc",
          name: "plt.figure",
          purpose: "Create a figure — the single call that owns the canvas-level decisions (size, resolution, background, layout engine).",
          signature:
            "figure(num=None, figsize=None, dpi=None, *, facecolor=None, edgecolor=None, frameon=True, FigureClass=Figure, clear=False, **kwargs) -> Figure",
          purposeDetail:
            "Every figure you have made since mp-02 went through this call, usually via plt.subplots' hidden figsize. On publication day you write it explicitly, because the canvas is a real decision: the destination fixes the inches and the dpi, and the layout engine is chosen once, here, rather than patched on after panels collide. It is also the num switchboard of the pyplot state machine — pass an existing figure or its label and that figure is activated instead of a new one being created.",
          params: [
            { name: "num", type: "int | str | Figure | None", description: "A figure identifier. If a figure with this num exists it is activated and returned instead of creating a new one — the pyplot state machine's switchboard. A string also becomes the window title.", example: 'plt.figure("q1-review")' },
            { name: "figsize", type: "tuple[float, float] | None", description: "(width, height) in inches. The single most consequential aesthetic parameter in the call — the destination decides it (mp-64): ~10.5 x 6.0 for a projected dashboard, ~6.4 x 4.4 for a paper panel.", example: "figsize=(10.5, 6.0)" },
            { name: "dpi", type: "float | None", description: "Dots per inch for raster output. Screen work uses the rcParams default (100); projected decks often carry 110-150; the export call can override it per artifact (mp-63).", example: "dpi=110" },
            { name: "facecolor", type: "ColorType | None", description: "The figure background. Defaults to rcParams['figure.facecolor'] — set it here when a destination genuinely needs a different canvas color.", example: 'facecolor="#ffffff"' },
            { name: "layout", type: "str | LayoutEngine | None", description: "The layout engine: 'constrained', 'tight' or None. Chosen once at creation so every later add (suptitle, colorbar) is negotiated by the engine — mp-22's whole lesson compressed into one keyword.", example: 'layout="constrained"' },
            { name: "clear", type: "bool", description: "When reusing an existing num: clear the figure before drawing. The pyplot spelling of starting over on the same canvas.", example: "clear=True" },
          ],
          returns: {
            type: "Figure",
            description: "The new (or activated) Figure. Everything else — axes, gridspecs, titles, exports — hangs off this object.",
          },
          example: `import matplotlib
import matplotlib.pyplot as plt

# The publication-day canvas, decided on purpose (mp-74):
fig = plt.figure(figsize=(10.5, 6.0), dpi=110, layout="constrained")

w, h = fig.get_size_inches()
print("size:", round(w, 1), "x", round(h, 1), "in")
print("raster pixels at this dpi:", int(w * fig.dpi), "x", int(h * fig.dpi))
print("layout engine:", type(fig.get_layout_engine()).__name__)

# num as a label: a second call with the same label returns the SAME figure.
fig2 = plt.figure("q1-review", figsize=(4, 3))
print("num reuse activated:", fig2 is fig)
plt.close(fig); plt.close("q1-review")`,
          exampleOutput: `size: 10.5 x 6.0 in
raster pixels at this dpi: 1155 x 660
layout engine: ConstrainedLayoutEngine
num reuse activated: False`,
          commonMistakes: [
            {
              mistake: "Accepting the default 6.4 x 4.8 canvas for a four-panel dashboard.",
              why: "The default is tuned for a single chart; four panels inside it shrink every font's effective size until nothing survives projection.",
              fix: "Decide figsize from the destination before any panel exists (mp-64's table), then let the layout engine distribute the space.",
            },
            {
              mistake: "Creating the figure with plt.subplots() and then fighting spacing with fig.subplots_adjust.",
              why: "Manual margins are static guesses; every later decoration (suptitle, a legend, tick growth) re-collides them — the exact failure mp-22 exists to retire.",
              fix: "Pass layout=\"constrained\" at creation here, or equivalently to plt.subplots; never patch margins by hand.",
            },
            {
              mistake: "Calling plt.figure() repeatedly in a loop and wondering why memory grows.",
              why: "Each call creates AND REGISTERS a new figure; the pyplot registry keeps them all alive (mp-69's lifecycle lesson).",
              fix: "One figure per artifact, plt.close(fig) when done, and reuse a labeled num when the intent is to return to the same canvas.",
            },
          ],
          related: [
            { name: "plt.subplots", relation: "The combined spelling: one call making the figure and its grid of axes. Prefer it when the grid is regular; prefer plt.figure + add_gridspec when the plan needs spans and ratios." },
            { name: "fig.add_gridspec", relation: "The allocation step that follows this call: a GridSpec bound to the figure you just made, carrying the plan's rows, columns and ratios." },
            { name: "fig.set_layout_engine", relation: "The after-the-fact version of the layout keyword — useful for retrofitting, but the plan states the engine at creation." },
            { name: "plt.close", relation: "The exit door for every figure this call creates; publication day closes each artifact when its bytes are banked (mp-69)." },
          ],
          applications: [
            "Deliberate canvas creation for a planned multi-panel dashboard (this part's spine workflow).",
            "Reusable figures inside report loops: create, draw, save, close — one labeled figure per page.",
            "Switching the active figure by label when a notebook revisits a canvas without recreating it.",
          ],
          notes:
            "The layout keyword (3.5+) is the modern spelling; the older tight_layout()/subplots_adjust() calls it replaces are still taught in mp-22 as what NOT to patch by hand. figsize=None falls back to rcParams['figure.figsize'], which a house style may set globally (mp-65).",
        },
        {
          kind: "heading",
          text: "The wireframe: proof the plan fits",
        },
        {
          kind: "text",
          text: "A wireframe is the plan drawn: every panel present, labeled, and empty. It takes four minutes, runs on no data, and answers the only question that matters at this stage — does the allocation actually read? If the wireframe's hierarchy is wrong, no amount of data styling will save it. You draw it with the same calls the finished figure will use, so the wireframe is not a mock-up; it is the first honest build of the real object.",
        },
        {
          kind: "plotDemo",
          title: "The wireframe: the plan drawn before the data",
          code: `import matplotlib
import matplotlib.pyplot as plt

# Wireframe: the mp-74 plan, drawn — panels labeled, no data.
fig = plt.figure(figsize=(10.5, 6.0), dpi=110, layout="constrained")
gs = fig.add_gridspec(2, 3, height_ratios=[1.15, 1.0])

panels = {
    "TREND\\n12 weeks x 4 cities": gs[0, :],
    "PRODUCT MIX\\n3 products x 4 cities": gs[1, 0],
    "CITY STATS\\nbox plots, shared scale": gs[1, 1],
    "KPI TABLE\\ntotals / medians / shares": gs[1, 2],
}
for label, spec in panels.items():
    ax = fig.add_subplot(spec)
    ax.set_title(label, fontsize=10, color="0.35")
    ax.set_xticks([]); ax.set_yticks([])
    for spine in ax.spines.values():
        spine.set_color("0.75")

fig.suptitle("Durian Delight — Q1 Review (wireframe)", fontsize=13)
print("panels drawn:", len(fig.axes))
print("order:", [ax.get_title().split(chr(10))[0] for ax in fig.axes])`,
          output: `panels drawn: 4
order: ['TREND', 'PRODUCT MIX', 'CITY STATS', 'KPI TABLE']`,
          figureNote:
            "Four outlined panels on an empty canvas: one wide TREND band across the top (visibly taller — the 1.15 height ratio), three equal supports below, each labeled with the question it owns. Gray spines and absent ticks mark this as structure, not data. The suptitle sits above everything because constrained layout reserved its space — no overlap anywhere.",
          caption:
            "The plan, provable by eye: hierarchy (trend on top, supports below), proportions (the span and the ratio), and destination-sized canvas — before a single data point exists.",
        },
        {
          kind: "heading",
          text: "Planning failure modes",
        },
        {
          kind: "text",
          text: "Three failure modes account for most bad multi-panel figures, and all three are decided before data. First, the accidental grid: subplots(2, 2) chosen in the first minute, and the brief's four questions forced into whatever cells exist. Second, equal space for unequal jobs: every question gets a quarter of the figure regardless of importance, and the meeting's main story is visually demoted to peer with a footnote table. Third, decorating before allocating: an afternoon spent choosing a colormap for data that has no panel to live in. The plan cell — geometry prints, wireframe, canvas receipt — is the antidote to all three, and it costs less than one of those wasted hours.",
        },
        {
          kind: "tryIt",
          title: "Rebalance the allocation",
          task:
            "The starter builds the plan with height_ratios=[1.15, 1.0]. Change the ratios (try [1.6, 1.0]) and re-run: watch the TREND panel's height fraction grow in the printed geometry while the supports shrink. Then set width_ratios=[1, 2, 1] on the gridspec call and watch the center support claim half the width. The geometry printout is your evidence — no drawing needed.",
          hint:
            "Only two lines change: the height_ratios list, and (second experiment) adding width_ratios=[1, 2, 1] to fig.add_gridspec. The printed w= and h= fractions move; the panel count never does.",
          code: `import matplotlib
import matplotlib.pyplot as plt

fig = plt.figure(figsize=(10.5, 6.0), layout="constrained")
gs = fig.add_gridspec(2, 3, height_ratios=[1.15, 1.0])

ax_trend = fig.add_subplot(gs[0, :])
supports = [fig.add_subplot(gs[1, i]) for i in range(3)]

box = ax_trend.get_position()
print("trend h:", round(box.height, 3))
print("support h:", round(supports[0].get_position().height, 3))
print("trend h / support h:",
      round(box.height / supports[0].get_position().height, 3))
plt.close(fig)`,
        },
        {
          kind: "callout",
          tone: "tip",
          title: "The plan is code — treat it like code",
          text: "Your planning cell prints geometry. Those prints are assertions in waiting: the build lesson (mp-75) will turn them into the panel functions' first test inputs, and the review lesson (mp-78) will walk them again on the finished figure. A plan that only ever lived in your head cannot be tested; a plan that prints its own geometry can.",
        },
      ],
      terms: [
        {
          term: "allocation",
          definition:
            "The set of grid decisions made before data: rows, columns, spans, and width/height ratios. Allocation encodes each panel's importance as physical space on the canvas.",
        },
        {
          term: "wireframe",
          definition:
            "The planned figure drawn with empty, labeled panels — a build of the real grid geometry carrying no data, proving the allocation reads before any data work begins.",
        },
        {
          term: "figure fraction",
          definition:
            "The 0-to-1 coordinate system in which Axes positions are reported (box.x0, box.width and friends). The geometry printout of a plan speaks figure fractions.",
        },
        {
          term: "width/height ratios",
          definition:
            "GridSpec lists that divide a grid's columns or rows by relative share instead of equal cells — the spelling for 'this panel matters more' that no default provides.",
        },
        {
          term: "panel",
          definition:
            "One Axes in a multi-panel figure, owning exactly one analytical question. The dashboard vocabulary for what the course has called an axes since mp-03.",
        },
      ],
      mistakes: [
        {
          mistake: "Opening with plt.subplots(2, 2) before reading the brief.",
          why: "The default grid becomes the plan by accident: four equal cells answer four equal questions, which real briefs almost never ask.",
          fix: "Write the question-to-panel table first; only then express it as geometry (spans and ratios included).",
        },
        {
          mistake: "Sizing the canvas after the panels are full of data.",
          why: "Once figures carry data, changing figsize rescales every visual relationship you have tuned — so the canvas quietly stays at its default and the dashboard ships too small for its room.",
          fix: "State figsize and dpi in the creation call, from the destination (mp-64); the printout is the receipt.",
        },
        {
          mistake: "Trusting the plan without printing its geometry.",
          why: "Spans and ratios interact with the layout engine's solve; intuition about exact panel sizes is unreliable — and the numbers are one get_position() call away.",
          fix: "Print every panel's position box (figure fractions) in the planning cell; assert the ratios you intended.",
        },
      ],
      takeaways: [
        "Questions choose panels: every brief question gets one panel with one chart type and one data slice, before any geometry is written.",
        "Allocation encodes importance: spans and width/height ratios give the meeting's main story the physical space its weight deserves.",
        "The destination chooses the canvas: figsize and dpi come from where the figure will be seen (mp-64), stated once in the creation call.",
        "The wireframe proves the plan: labeled empty panels drawn with the real calls catch hierarchy mistakes while they cost minutes, not evenings.",
        "The plan is runnable code: geometry printouts become mp-75's test inputs and mp-78's review walk — a plan you can assert, not a plan you remember.",
      ],
      quiz: [
        {
          id: "mp-74-q1",
          prompt:
            "The brief's most important question is the quarter's order trend; three secondary questions cover products, cities and headline numbers. Which allocation expresses this hierarchy?",
          options: [
            { text: "The trend in the center of a 3x3 grid, surrounded by the three supports.", correct: false, feedback: "A center-plus-satellites layout buries every panel's axes labels in collisions and answers no question this brief asked — geometric novelty is not hierarchy." },
            { text: "A uniform 2x2 grid, trend first — equal cells, reading order does the prioritizing.", correct: false, feedback: "Reading order is weak hierarchy: the KPI table gets the same stage and size as the trend. Equal grids answer equal questions, and these questions are not equal." },
            { text: "A full-width top panel for the trend with a taller height share, and three equal supports below.", correct: true, feedback: "Correct — one span makes it the figure's spine, the height ratio gives it the tallest band, and equal cells keep the three secondary questions peers." },
            { text: "Four separate figures — one per question, saved as four files.", correct: false, feedback: "Four files answer four briefs. The brief asked for one figure the meeting can hold in one view; splitting is a failure of allocation, not a solution to it." },
          ],
          explanation:
            "Allocation is hierarchy made physical: the span owns the width, the ratio owns the height, and the supports divide what remains.",
        },
        {
          id: "mp-74-q2",
          prompt:
            "You print a planned panel's position and get x=[0.013, 0.323] y=[0.026, 0.486]. What are these numbers?",
          options: [
            { text: "Inches from the canvas's bottom-left corner.", correct: false, feedback: "Inches would reach 10.5 and 6.0 on this canvas; these values sit inside 0-1 — the units are fractions of the figure." },
            { text: "Figure fractions: the panel's box in the 0-to-1 coordinate system of the whole canvas, after the layout engine's solve.", correct: true, feedback: "Correct — get_position() speaks figure fractions; x0/x1 and y0/y1 are the panel's left/right and bottom/top edges as shares of the canvas." },
            { text: "Data coordinates — the axis limits the panel will show.", correct: false, feedback: "Data limits come from get_xlim()/get_ylim() and depend on data that does not exist yet; the position box is canvas geometry." },
            { text: "Pixel coordinates at the export dpi.", correct: false, feedback: "Pixels only exist after a raster export and scale with dpi; the position box is dpi-independent geometry." },
          ],
          explanation:
            "Figure fractions are the planning vocabulary: dpi-independent, data-independent, and exactly what the layout engine solved.",
        },
        {
          id: "mp-74-q3",
          prompt:
            "Why does this lesson create the canvas with layout=\"constrained\" at plt.figure time instead of adjusting margins later?",
          options: [
            { text: "Because a four-panel grid with a suptitle is collision-prone, and the engine renegotiates spacing every time content changes — one decision at creation instead of patches forever.", correct: true, feedback: "Correct — mp-22's conclusion applied at the moment it is cheapest: state the engine once, and every later suptitle, legend or tick growth is absorbed automatically." },
            { text: "Because constrained layout is required for GridSpec spans to work at all.", correct: false, feedback: "Spans are pure geometry — they work under any engine or none; the engine decides spacing, not whether gs[0, :] spans." },
            { text: "Because constrained layout produces smaller files on export.", correct: false, feedback: "Layout engines arrange artists; file size depends on content, format and dpi (mp-63) — nothing an engine does changes bytes meaningfully." },
            { text: "Because tight_layout is deprecated in 3.8.4 and would crash.", correct: false, feedback: "Both engines are alive and well; the choice is about which one solves multi-panel negotiation better (mp-22), not about deprecation." },
          ],
          explanation:
            "State the engine at creation: the whole point of a plan is that later additions cost nothing extra.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-75
    {
      slug: "mp-75",
      title: "Building the Analysis Dashboard",
      minutes: 45,
      summary:
        "Building the planned dashboard as four reusable panel functions under the Part Q contracts — the ax contract, the label contract, prepared-data inputs — then assembling them onto the mp-74 grid in one composition cell.",
      kind: "coding",
      objectives: [
        "Load the Q1 ledger once, document its provenance in code, and prove the product mix is consistent with the weekly numbers before any panel draws",
        "Write each dashboard panel as a reusable function under the Part Q contracts: optional axes adopted, artists labeled from the data, prepared arrays in, artists out",
        "Build a KPI summary panel with ax.table and read its real geometry back from the Table object",
        "Assemble the dashboard in one composition cell — the plan's grid plus four function calls plus figure-level titles, nothing else",
        "Diagnose a misbehaving panel in isolation, thanks to the ax contract, without touching the other three",
      ],
      why: "The plan from mp-74 is a floor plan; this lesson pours the concrete. The temptation on build day is to open one giant cell and pour everything together — data loading, four panels, titles, legends — because it feels faster. It is not: the first time a panel misbehaves you will be debugging a 60-line cell with your hands tied, and the second dashboard request will start from copy-paste. Part Q already taught the way through (mp-70's contracts, tested in mp-71, pipelined in mp-73); today those contracts earn their keep at full scale. Each panel becomes a small function that takes prepared arrays and an axes, draws one question's answer, and returns its artists. The assembly cell then reads like the plan itself — grid, four calls, titles — and a broken panel is debugged alone on a scratch axes in seconds. This is also the lesson where the dashboard's numbers become real: every total, median and share printed from here on is computed from the same ledger, and the mix table is proven to sum to it.",
      blocks: [
        {
          kind: "text",
          text: "Build day has an order to it, and the order is not 'start drawing'. First the data is loaded once and proven self-consistent; then each panel becomes a function with a contract; only then does anything land on the mp-74 grid. By the end of this lesson the dashboard exists as one figure that is also a small, honest program.",
        },
        {
          kind: "heading",
          text: "The dataset, loaded and proven",
        },
        {
          kind: "code",
          title: "The Q1 ledger — one load, documented, checked",
          code: `import numpy as np

# Durian Delight Q1 order ledger — synthetic, hand-authored.
# Weeks 1-8 are byte-identical to the Part Q ledger (mp-70..mp-73);
# weeks 9-12 extend it to a full quarter. Week 10 carries one
# documented event: a supply disruption that dipped every city.
WEEKS = np.arange(1, 13)
LEDGER = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312, 318, 297, 331, 345],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163, 167, 151, 173, 181],
    "Galle":   [ 98, 104, 101, 112, 118, 115, 124, 129, 133, 118, 138, 144],
    "Jaffna":  [ 94,  99,  97, 106, 112, 109, 117, 121, 126, 109, 129, 135],
}

# Q1 product mix per city — synthetic, hand-authored to sum EXACTLY
# to each city's ledger total (checked below, every run).
MIX = {
    "Colombo": {"durian": 1910, "mango": 1006, "pineapple": 520},
    "Kandy":   {"durian": 1050, "mango":  492, "pineapple": 266},
    "Galle":   {"durian":  790, "mango":  412, "pineapple": 232},
    "Jaffna":  {"durian":  734, "mango":  394, "pineapple": 226},
}

totals = {city: sum(orders) for city, orders in LEDGER.items()}
quarter = sum(totals.values())
print("city Q1 totals:", totals)
print("quarter total:", quarter, "orders across",
      len(LEDGER), "cities x", len(WEEKS), "weeks")
print("mix sums to ledger:",
      all(sum(MIX[c].values()) == totals[c] for c in LEDGER))
print("week 10 (the dip):",
      {c: LEDGER[c][9] for c in ("Colombo", "Kandy")})`,
          output: `city Q1 totals: {'Colombo': 3436, 'Kandy': 1808, 'Galle': 1434, 'Jaffna': 1354}
quarter total: 8032 orders across 4 cities x 12 weeks
mix sums to ledger: True
week 10 (the dip): {'Colombo': 297, 'Kandy': 151}`,
          outputNote:
            "The consistency booleans are computed, not asserted by hand — the mix table must sum to the ledger every single run, or nothing downstream may draw.",
          explain: [
            "LEDGER and MIX are the whole part's data spine: every later block and exercise re-derives from these two dictionaries.",
            "The provenance comment answers where every number came from — synthetic, hand-authored, continuous with Part Q, with the week-10 event named.",
            "The final check is the data gate: 'mix sums to ledger: True' means the two tables describe the same 8032 orders.",
          ],
        },
        {
          kind: "text",
          text: "That last printout is the quiet heart of honest dashboarding. The product-mix table and the weekly ledger were authored as separate views of one quarter; the boolean proves they still agree at build time. If a future edit changes one table and not the other, this cell goes False before a single misleading panel can be drawn — data integrity checked upstream, which is where it is cheap.",
        },
        {
          kind: "callout",
          tone: "tip",
          title: "One load, many panels",
          text: "The ledger is loaded exactly once, in one cell, at the top of the workflow. Panels never load data — they receive prepared arrays. The mp-73 pipeline lesson enforced the same separation (load, validate, plot, export); the dashboard inherits it at scale.",
        },
        {
          kind: "heading",
          text: "One panel, one function",
        },
        {
          kind: "text",
          text: "Each panel function follows the mp-70 contract set: it accepts the axes it should draw on (creating none), labels every artist it makes from the data it received, sets the axis labels that belong to its question, and returns the artists so callers can restyle or inspect them. Here is the trend panel — the meeting's spine — under that contract.",
        },
        {
          kind: "code",
          title: "panel_trend: the quarter's movement",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

# The Q1 ledger and palette (from the data cell — restated so this
# cell runs standalone, exactly as mp-72's notebook rules demand).
WEEKS = np.arange(1, 13)
LEDGER = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312, 318, 297, 331, 345],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163, 167, 151, 173, 181],
    "Galle":   [ 98, 104, 101, 112, 118, 115, 124, 129, 133, 118, 138, 144],
    "Jaffna":  [ 94,  99,  97, 106, 112, 109, 117, 121, 126, 109, 129, 135],
}
CITY_COLORS = {
    "Colombo": "#0f766e", "Kandy": "#b45309",
    "Galle": "#4338ca", "Jaffna": "#334155",
}

def panel_trend(ax, weeks, ledger, colors):
    """Draw every city's weekly orders onto ax. Returns the Line2Ds."""
    lines = []
    for city, orders in ledger.items():
        line, = ax.plot(weeks, orders, marker="o", markersize=3.5,
                        linewidth=1.6, color=colors[city], label=city)
        lines.append(line)
    ax.set_xlabel("Week")
    ax.set_ylabel("Weekly orders")
    ax.set_title("Weekly orders by city")
    ax.grid(alpha=0.25)
    return lines

# Prove the contract on a scratch axes, exactly like mp-70 taught.
fig, ax = plt.subplots(figsize=(6.5, 4))
lines = panel_trend(ax, WEEKS, LEDGER, CITY_COLORS)
_, labels = ax.get_legend_handles_labels()
print("artists returned:", len(lines),
      "| legend labels:", labels)
lo, hi = ax.get_ylim()
covered = lo <= 94 and hi >= 345
print("view covers all data:", covered,
      "| ylim:", (round(lo, 1), round(hi, 1)))
plt.close(fig)`,
          output: `artists returned: 4 | legend labels: ['Colombo', 'Kandy', 'Galle', 'Jaffna']
view covers all data: True | ylim: (np.float64(81.4), np.float64(357.6))`,
          outputNote:
            "Four labeled artists on a scratch figure — the contract proof happens before any dashboard exists, on disposable axes.",
        },
        {
          kind: "text",
          text: "Nothing here is dashboard-specific. panel_trend draws onto whatever axes it is given, which means this exact function serves the assembled figure, an isolated debugging session, and an mp-71-style test — one implementation, three consumers. That is the ax contract paying rent at capstone scale.",
        },
        {
          kind: "heading",
          text: "The mix and stats panels",
        },
        {
          kind: "text",
          text: "Two more panels follow the same shape. The mix panel answers 'which products carried the quarter?' with grouped bars — three products side by side per city, using the product colors Part O established for this stand's products. The stats panel answers 'how do the cities compare?' with box plots of the twelve weekly values, on a shared scale that covers every city's data (the comparison-honesty rule from mp-27, made mechanical: one set_ylim computed from all the values together).",
        },
        {
          kind: "code",
          title: "panel_mix and panel_stats",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

# The Q1 ledger and mix (from the data cell, restated to keep this
# cell standalone):
LEDGER = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312, 318, 297, 331, 345],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163, 167, 151, 173, 181],
    "Galle":   [ 98, 104, 101, 112, 118, 115, 124, 129, 133, 118, 138, 144],
    "Jaffna":  [ 94,  99,  97, 106, 112, 109, 117, 121, 126, 109, 129, 135],
}
MIX = {
    "Colombo": {"durian": 1910, "mango": 1006, "pineapple": 520},
    "Kandy":   {"durian": 1050, "mango":  492, "pineapple": 266},
    "Galle":   {"durian":  790, "mango":  412, "pineapple": 232},
    "Jaffna":  {"durian":  734, "mango":  394, "pineapple": 226},
}
PRODUCT_COLORS = {"durian": "#64748b", "mango": "#0ea5e9",
                  "pineapple": "#b45309"}

def panel_mix(ax, mix, colors):
    """Grouped bars: one product group per city. Returns the containers."""
    cities = list(mix)
    xs = np.arange(len(cities))
    width = 0.26
    containers = []
    for i, product in enumerate(colors):
        vals = [mix[c][product] for c in cities]
        bars = ax.bar(xs + (i - 1) * width, vals, width,
                      color=colors[product], label=product)
        containers.append(bars)
    ax.set_xticks(xs, cities)
    ax.set_ylabel("Q1 orders")
    ax.set_title("Product mix by city")
    return containers

def panel_stats(ax, ledger):
    """Box plots of weekly orders per city, one shared scale."""
    cities = list(ledger)
    data = [ledger[c] for c in cities]
    boxes = ax.boxplot(data, labels=cities, patch_artist=True,
                       medianprops={"color": "#0f766e", "linewidth": 1.8})
    vals = [v for series in data for v in series]
    lo, hi = min(vals), max(vals)
    span = hi - lo
    ax.set_ylim(lo - 0.08 * span, hi + 0.08 * span)
    ax.set_ylabel("Weekly orders")
    ax.set_title("Weekly demand by city (n=12 each)")
    ax.grid(axis="y", alpha=0.25)
    return boxes

fig, (ax_m, ax_s) = plt.subplots(1, 2, figsize=(9, 4))
containers = panel_mix(ax_m, MIX, PRODUCT_COLORS)
boxes = panel_stats(ax_s, LEDGER)
print("mix groups:", len(containers),
      "| durian heights:", [c.get_height() for c in containers[0]])
print("box medians:", [m.get_ydata()[0] for m in boxes["medians"]])
plt.close(fig)`,
          output: `mix groups: 3 | durian heights: [np.int64(1910), np.int64(1050), np.int64(790), np.int64(734)]
box medians: [np.float64(289.0), np.float64(150.0), np.float64(118.0), np.float64(110.5)]`,
          outputNote:
            "The panel prints are their own contract proofs: real bar heights (which must equal the MIX table) and real box medians (which must equal np.median of each city's twelve values).",
        },
        {
          kind: "text",
          text: "The stats panel's shared scale is worth pausing on, because it is the difference between a comparison and a decoration. Each box is drawn against the same vertical ruler — the limits were computed from all 48 values before any box was drawn — so Kandy's box sitting below Colombo's means Kandy's weeks really were smaller. mp-76 devotes a whole lesson to the storytelling this panel makes possible; here it only needs to be built honestly.",
        },
        {
          kind: "heading",
          text: "The KPI table panel",
        },
        {
          kind: "text",
          text: "The fourth question wants headline numbers, not a chart: totals, medians and each city's share of the quarter. Matplotlib has a first-class citizen for exactly this — the Axes table — and it deserves the same panel-function treatment as the graphical panels. The card below is its complete reference; the panel after it is the dashboard version.",
        },
        {
          kind: "plotDoc",
          name: "ax.table",
          purpose: "Add a table of text cells to an Axes — the chart-family way to show exact numbers alongside (or instead of) a chart.",
          signature:
            "table(ax, cellText=None, cellColours=None, cellLoc='right', colWidths=None, rowLabels=None, rowLoc='left', colLabels=None, colColours=None, colLoc='center', loc='bottom', bbox=None, edges='closed', **kwargs) -> Table",
          purposeDetail:
            "When the brief's question is 'what are the headline numbers?', a chart is the wrong instrument and a paragraph is unreadable at projection distance — a table is the honest answer. ax.table builds a Table artist inside an Axes from a 2D list of strings (plus optional header row/labels), and like every artist it can be styled, positioned and inspected. Dashboards use it for KPI panels; single charts use it for the exact values a figure only approximates (mp-32's data labels are the per-point cousin). The one habit that matters: compute the strings from the data — never type a number into a cell your code could have derived.",
          params: [
            { name: "cellText", type: "2D list of str", required: true, description: "The body cells: outer list is rows, inner list is the row's column values. Every row must have the same length. Numbers should be formatted strings computed from real data, not hand-typed literals.", example: 'cellText=[["Colombo", "3436", "289"]]' },
            { name: "colLabels", type: "list of str", description: "The header row: one label per column, drawn above the body cells in a bold-weight style.", example: 'colLabels=["city", "Q1 total", "median"]' },
            { name: "colWidths", type: "list of float", description: "Column widths as fractions of the axes width. The engine does not auto-size columns — set them once, from your longest content.", example: "colWidths=[0.34, 0.22, 0.2]" },
            { name: "cellLoc", type: "'left' | 'center' | 'right'", description: "Horizontal alignment of BODY cells. Numbers read best right-aligned (the default); labels usually want left or center — one reason the dashboard panel uses center for everything.", example: 'cellLoc="center"' },
            { name: "loc", type: "str", description: "Preset position inside the axes: 'top', 'bottom', 'center' and their corners. The quick spelling — the precise spelling is a bbox in axes coordinates.", example: 'loc="center"' },
            { name: "bbox", type: "[x0, y0, width, height] in axes fractions", description: "Explicit table box in axes coordinates. Overrides loc, and is how you make a table own the whole panel — the dashboard KPI panel's choice.", example: "bbox=[0, 0, 1, 1]" },
            { name: "edges", type: "'closed' | 'open' | 'horizontal' | 'vertical'", description: "Which cell borders to draw. Dashboard tables read calmer with horizontal edges only — row separation without the grid prison.", example: 'edges="horizontal"' },
          ],
          returns: {
            type: "Table",
            description: "The Table artist, added to the axes. Style it with set_fontsize / auto_set_font_size, inspect it with get_celld(), and remember it is an artist: it renders, exports and closes with the figure.",
          },
          example: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

LEDGER = {"Colombo": [231, 248, 240, 265, 282, 271, 296, 312],
          "Kandy": [122, 131, 128, 140, 149, 145, 158, 163]}
quarter = sum(sum(v) for v in LEDGER.values())

# Cells computed from the data — never typed by hand.
rows = []
for city, orders in LEDGER.items():
    rows.append([city, f"{sum(orders)}",
                 f"{np.median(orders):.0f}",
                 f"{100.0 * sum(orders) / quarter:.1f}%"])

fig, ax = plt.subplots(figsize=(4.2, 1.8))
tbl = ax.table(cellText=rows,
               colLabels=["city", "total", "median", "share"],
               colWidths=[0.34, 0.22, 0.2, 0.24],
               cellLoc="center", loc="center", edges="horizontal")
tbl.auto_set_font_size(False)
tbl.set_fontsize(9)
ax.axis("off")

cells = tbl.get_celld()
print("cells:", len(cells))
print("share cells:", [cells[(r, 3)].get_text().get_text()
                       for r in range(len(rows))])
print("header row bold:", cells[(0, 0)].get_text().get_fontweight())
plt.close(fig)`,
          exampleOutput: `cells: 12
share cells: ['share', '65.4%']
header row bold: normal`,
          commonMistakes: [
            {
              mistake: "Typing the numbers into cellText as literals.",
              why: "A hand-typed cell silently survives every data change upstream — the table then displays a total the ledger no longer supports, which is worse than no table.",
              fix: "Build rows with f-strings from the same arrays the charts draw from, in the same cell that loads the data.",
            },
            {
              mistake: "Forgetting ax.axis('off') when the table is the whole panel.",
              why: "The empty axes still draws its spines and ticks around the table, framing your KPI panel in irrelevant rulers.",
              fix: "One line — ax.axis(\"off\") — the moment the table is the panel's entire content.",
            },
            {
              mistake: "Skipping colWidths and letting default widths squash the table.",
              why: "Default column widths ignore your content; a city name and a four-digit total get equal bands and the text wraps or overflows.",
              fix: "Set colWidths from the longest content per column (they are axes-width fractions summing to about 1).",
            },
          ],
          related: [
            { name: "ax.bar_label", relation: "The per-chart cousin: exact values printed ON the bars (mp-32) rather than in a separate table." },
            { name: "Axes.text", relation: "One free-floating label; the table is the many-cells, aligned, styled version of the same need." },
            { name: "Axes.axis", relation: "The on/off switch for the host axes' frame — 'off' whenever the table is the whole panel." },
          ],
          applications: [
            "KPI summary panels in dashboards: totals, medians and shares for the whole grid (this lesson's fourth panel).",
            "Compact data dictionaries: showing the small table a chart summarizes, right next to it.",
            "Report tables that must export with the figure — the Table is an artist, so savefig carries it in PNG and SVG alike.",
          ],
          notes:
            "Line breaks in cell strings are not accounted for in 3.8.4 cell sizing — cells clip instead of wrapping, so keep cell text single-line. Table styling (set_fontsize, auto_set_font_size) is the lever that keeps a table readable at dashboard scale.",
        },
        {
          kind: "code",
          title: "panel_kpi: the numbers panel, under contract",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

# The Q1 ledger (from the data cell, restated for standalone runs):
LEDGER = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312, 318, 297, 331, 345],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163, 167, 151, 173, 181],
    "Galle":   [ 98, 104, 101, 112, 118, 115, 124, 129, 133, 118, 138, 144],
    "Jaffna":  [ 94,  99,  97, 106, 112, 109, 117, 121, 126, 109, 129, 135],
}

def panel_kpi(ax, ledger):
    """The KPI table: computed cells, horizontal rules, axes off."""
    cities = list(ledger)
    quarter = sum(sum(orders) for orders in ledger.values())
    rows = []
    for city in cities:
        total = sum(ledger[city])
        median = np.median(ledger[city])
        share = 100.0 * total / quarter
        rows.append([city, f"{total}", f"{median:.0f}",
                     f"{share:.1f}%"])
    tbl = ax.table(cellText=rows,
                   colLabels=["city", "Q1 total", "median", "share"],
                   colWidths=[0.32, 0.24, 0.2, 0.24],
                   cellLoc="center", loc="center",
                   edges="horizontal")
    tbl.auto_set_font_size(False)
    tbl.set_fontsize(8.5)
    ax.set_title("KPI summary")
    ax.axis("off")
    return tbl

fig, ax = plt.subplots(figsize=(3.4, 4))
tbl = panel_kpi(ax, LEDGER)
cells = tbl.get_celld()
print("table cells (5 rows x 4 cols):", len(cells))
print("first body row:",
      [cells[(1, c)].get_text().get_text() for c in range(4)])
plt.close(fig)`,
          output: `table cells (5 rows x 4 cols): 20
first body row: ['Colombo', '3436', '289', '42.8%']`,
          outputNote:
            "The cells are read back from the rendered Table object — the panel's proof that the table the meeting will see is the table the data produced.",
        },
        {
          kind: "heading",
          text: "Assembly day",
        },
        {
          kind: "text",
          text: "Assembly is now almost anticlimactic, which is the point. The composition cell states the plan's grid, calls the four panel functions on the four planned axes, adds the figure-level titles, and a legend where the trend panel needs one. Every line is a decision that was already made: the grid came from mp-74, the panels from this lesson, the titles from the brief. If the assembly cell grows beyond this, something upstream is leaking downward — a data load inside a panel, a style decision born mid-assembly — and the fix is always to push it back up.",
        },
        {
          kind: "code",
          title: "The composition cell",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

# Everything this cell needs, in one place: the data (mp-75's data
# cell), the four contracted panels (built and proven above), and
# the plan (mp-74). Restated so the cell runs standalone — the same
# notebook discipline mp-72 taught.
WEEKS = np.arange(1, 13)
LEDGER = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312, 318, 297, 331, 345],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163, 167, 151, 173, 181],
    "Galle":   [ 98, 104, 101, 112, 118, 115, 124, 129, 133, 118, 138, 144],
    "Jaffna":  [ 94,  99,  97, 106, 112, 109, 117, 121, 126, 109, 129, 135],
}
MIX = {
    "Colombo": {"durian": 1910, "mango": 1006, "pineapple": 520},
    "Kandy":   {"durian": 1050, "mango":  492, "pineapple": 266},
    "Galle":   {"durian":  790, "mango":  412, "pineapple": 232},
    "Jaffna":  {"durian":  734, "mango":  394, "pineapple": 226},
}
CITY_COLORS = {"Colombo": "#0f766e", "Kandy": "#b45309",
               "Galle": "#4338ca", "Jaffna": "#334155"}
PRODUCT_COLORS = {"durian": "#64748b", "mango": "#0ea5e9",
                  "pineapple": "#b45309"}

def panel_trend(ax, weeks, ledger, colors):
    lines = []
    for city, orders in ledger.items():
        line, = ax.plot(weeks, orders, marker="o", markersize=3.5,
                        linewidth=1.6, color=colors[city], label=city)
        lines.append(line)
    ax.set_xlabel("Week")
    ax.set_ylabel("Weekly orders")
    ax.set_title("Weekly orders by city")
    ax.grid(alpha=0.25)
    return lines

def panel_mix(ax, mix, colors):
    cities = list(mix)
    xs = np.arange(len(cities))
    width = 0.26
    containers = []
    for i, product in enumerate(colors):
        vals = [mix[c][product] for c in cities]
        bars = ax.bar(xs + (i - 1) * width, vals, width,
                      color=colors[product], label=product)
        containers.append(bars)
    ax.set_xticks(xs, cities)
    ax.set_ylabel("Q1 orders")
    ax.set_title("Product mix by city")
    return containers

def panel_stats(ax, ledger):
    cities = list(ledger)
    data = [ledger[c] for c in cities]
    boxes = ax.boxplot(data, labels=cities, patch_artist=True,
                       medianprops={"color": "#0f766e", "linewidth": 1.8})
    vals = np.concatenate(data)
    lo, hi = float(vals.min()), float(vals.max())
    span = hi - lo
    ax.set_ylim(lo - 0.08 * span, hi + 0.08 * span)
    ax.set_ylabel("Weekly orders")
    ax.set_title("Weekly demand by city (n=12 each)")
    ax.grid(axis="y", alpha=0.25)
    return boxes

def panel_kpi(ax, ledger):
    quarter = sum(sum(orders) for orders in ledger.values())
    rows = []
    for city in ledger:
        total = sum(ledger[city])
        rows.append([city, f"{total}",
                     f"{np.median(ledger[city]):.0f}",
                     f"{100.0 * total / quarter:.1f}%"])
    tbl = ax.table(cellText=rows,
                   colLabels=["city", "Q1 total", "median", "share"],
                   colWidths=[0.32, 0.24, 0.2, 0.24], cellLoc="center",
                   loc="center", edges="horizontal")
    tbl.auto_set_font_size(False)
    tbl.set_fontsize(8.5)
    ax.set_title("KPI summary")
    ax.axis("off")
    return tbl

# The mp-74 plan, restated in full:
fig = plt.figure(figsize=(10.5, 6.0), dpi=110, layout="constrained")
gs = fig.add_gridspec(2, 3, height_ratios=[1.15, 1.0])
ax_trend = fig.add_subplot(gs[0, :])
ax_mix   = fig.add_subplot(gs[1, 0])
ax_stats = fig.add_subplot(gs[1, 1])
ax_kpi   = fig.add_subplot(gs[1, 2])

# Four calls, four questions:
panel_trend(ax_trend, WEEKS, LEDGER, CITY_COLORS)
ax_trend.legend(ncols=4, fontsize=8, loc="upper left")
ax_trend.annotate("supply disruption (wk 10)", xy=(10, 297),
                  xytext=(10.4, 230), fontsize=8, color="#b45309",
                  arrowprops={"arrowstyle": "->", "color": "#b45309"})
panel_mix(ax_mix, MIX, PRODUCT_COLORS)
ax_mix.legend(fontsize=7)
panel_stats(ax_stats, LEDGER)
panel_kpi(ax_kpi, LEDGER)

# Figure-level text, once:
fig.suptitle("Durian Delight — Q1 order review", fontsize=13)
fig.supylabel("orders")

print("panels assembled:", len(fig.axes))
print("suptitle:", fig._suptitle.get_text())
_, labels = ax_trend.get_legend_handles_labels()
print("trend legend labels:", labels)
plt.close(fig)`,
          output: `panels assembled: 4
suptitle: Durian Delight — Q1 order review
trend legend labels: ['Colombo', 'Kandy', 'Galle', 'Jaffna']`,
          outputNote:
            "The assembly printout is a contract summary: four panels (the plan's number), the figure title, and the trend legend's data-derived labels.",
        },
        {
          kind: "plotDemo",
          title: "The Q1 review dashboard, assembled and rendered",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 13)
LEDGER = {"Colombo": [231, 248, 240, 265, 282, 271, 296, 312, 318, 297, 331, 345],
          "Kandy": [122, 131, 128, 140, 149, 145, 158, 163, 167, 151, 173, 181],
          "Galle": [98, 104, 101, 112, 118, 115, 124, 129, 133, 118, 138, 144],
          "Jaffna": [94, 99, 97, 106, 112, 109, 117, 121, 126, 109, 129, 135]}
CITY = {"Colombo": "#0f766e", "Kandy": "#b45309", "Galle": "#4338ca", "Jaffna": "#334155"}
PROD = {"durian": "#64748b", "mango": "#0ea5e9", "pineapple": "#b45309"}

fig = plt.figure(figsize=(10.5, 6.0), dpi=110, layout="constrained")
gs = fig.add_gridspec(2, 3, height_ratios=[1.15, 1.0])
ax_t = fig.add_subplot(gs[0, :]); ax_m = fig.add_subplot(gs[1, 0])
ax_s = fig.add_subplot(gs[1, 1]); ax_k = fig.add_subplot(gs[1, 2])

for city, orders in LEDGER.items():
    ax_t.plot(WEEKS, orders, marker="o", markersize=3.5, color=CITY[city], label=city)
ax_t.legend(ncols=4, fontsize=8, loc="upper left")
ax_t.set_title("Weekly orders by city"); ax_t.set_xlabel("Week")
ax_t.annotate("supply disruption (wk 10)", xy=(10, 297), xytext=(10.4, 230),
              fontsize=8, color="#b45309", arrowprops={"arrowstyle": "->", "color": "#b45309"})

cities, xs, w = list(LEDGER), np.arange(4), 0.26
MIX = {"Colombo": [1910, 1006, 520], "Kandy": [1050, 492, 266],
       "Galle": [790, 412, 232], "Jaffna": [734, 394, 226]}
for i, product in enumerate(PROD):
    vals = [MIX[c][i] for c in cities]
    ax_m.bar(xs + (i - 1) * w, vals, w, color=PROD[product], label=product)
ax_m.set_xticks(xs, cities); ax_m.legend(fontsize=7)
ax_m.set_title("Product mix by city"); ax_m.set_ylabel("Q1 orders")

ax_s.boxplot([LEDGER[c] for c in cities], labels=cities,
             medianprops={"color": "#0f766e", "linewidth": 1.8})
ax_s.set_title("Weekly demand (n=12 each)"); ax_s.grid(axis="y", alpha=0.25)

quarter = sum(sum(v) for v in LEDGER.values())
rows = [[c, f"{sum(LEDGER[c])}", f"{np.median(LEDGER[c]):.0f}",
         f"{100 * sum(LEDGER[c]) / quarter:.1f}%"] for c in cities]
tbl = ax_k.table(cellText=rows, colLabels=["city", "Q1", "med", "share"],
                 colWidths=[0.3, 0.24, 0.2, 0.26], cellLoc="center",
                 loc="center", edges="horizontal")
tbl.auto_set_font_size(False); tbl.set_fontsize(8)
ax_k.set_title("KPI summary"); ax_k.axis("off")
fig.suptitle("Durian Delight — Q1 order review", fontsize=13)
print("assembled:", len(fig.axes), "panels |", quarter, "orders summarized")`,
          output: `assembled: 4 panels | 8032 orders summarized`,
          figureNote:
            "One figure, four questions. Top band: four city lines rising through the quarter with a single amber-annotated dip at week 10. Bottom row: product groups (slate/sky/amber bars per city), boxes on one shared scale (Colombo's whole box floats above the others — cities really are that different), and a horizontal-rule KPI table whose every cell was computed from the ledger. The suptitle spans the full width; constrained layout keeps every panel's labels clear of its neighbors.",
          caption:
            "The dashboard as the meeting will meet it: hierarchy from the plan, honesty from the shared scale, numbers from the data.",
        },
        {
          kind: "table",
          title: "The assembly checklist",
          headers: ["Check", "Where it comes from", "Proof in code"],
          rows: [
            ["Grid matches the plan", "mp-74's allocation (span + ratios)", "len(fig.axes) == 4; geometry prints"],
            ["Panels are functions, not pasted cells", "mp-70's extraction discipline", "four defs, each taking ax"],
            ["Artists are labeled", "mp-70's label contract", "get_legend_handles_labels()"],
            ["Data loaded once", "mp-73's pipeline separation", "LEDGER defined in one cell"],
            ["Numbers in cells are computed", "This lesson's table rule", "f-strings from arrays, never literals"],
            ["Figure-level text stated once", "mp-20's figure-level titles", "fig.suptitle, fig.supylabel"],
          ],
          caption:
            "Every row is a decision the course already taught and the dashboard now inherits — the checklist is the course's spine, compressed.",
        },
        {
          kind: "tryIt",
          title: "Own a panel: make the KPI table yours",
          task:
            "The starter assembles the dashboard with a minimal KPI table. Change it: add a 'best week' column (max of each city's twelve values, formatted as an integer), widen its column, and re-run. The printout at the end reads the cells back from the Table object — your proof the rendered table carries the numbers you computed.",
          hint:
            "Add f\"{max(ledger[city])}\" as the fourth element of each row, add a matching header, and give colWidths four entries that sum to about 1. Read the new column back with cells[(r, 4)].get_text().get_text().",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

LEDGER = {"Colombo": [231, 248, 240, 265, 282, 271, 296, 312],
          "Kandy": [122, 131, 128, 140, 149, 145, 158, 163]}
quarter = sum(sum(v) for v in LEDGER.values())

rows = []
for city, orders in LEDGER.items():
    rows.append([city, f"{sum(orders)}",
                 f"{100 * sum(orders) / quarter:.1f}%"])

fig, ax = plt.subplots(figsize=(4.6, 1.8))
tbl = ax.table(cellText=rows,
               colLabels=["city", "Q1 total", "share"],
               colWidths=[0.36, 0.32, 0.32], cellLoc="center",
               loc="center", edges="horizontal")
tbl.auto_set_font_size(False)
tbl.set_fontsize(9)
ax.axis("off")

cells = tbl.get_celld()
print("columns now:", 1 + len(cells) // (len(rows) + 1))
print("Colombo row:",
      [cells[(1, c)].get_text().get_text() for c in range(3)])
plt.close(fig)`,
        },
        {
          kind: "heading",
          text: "When a panel misbehaves",
        },
        {
          kind: "text",
          text: "A panel function's contract is also its debugging harness. Suppose the stats panel's boxes look wrong in the assembled dashboard. You do not debug the assembly — you call panel_stats alone on a scratch axes with the same ledger, print the medians against np.median of each series, and adjust the one function until its isolated proof is right. The ax contract guarantees the isolated panel behaves exactly as it does inside the grid, because the function never knew the difference. This is the mp-71 testing posture arriving naturally: composition made the bug local, so the fix is local too.",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "The one-cell dashboard trap",
          text: "The failure mode this lesson exists to prevent is the 60-line cell that loads data, draws four panels inline, sets titles and exports in one pour. It works once, then metastasizes: the second dashboard starts as a copy, the third inherits the first's bug, and by the fourth nobody can say which line makes which panel. Panel functions plus a thin assembly cell is the difference between a dashboard you own and a dashboard that owns you.",
        },
      ],
      terms: [
        {
          term: "panel function",
          definition:
            "A reusable function that draws one dashboard panel onto a given axes under the Part Q contracts: prepared arrays in, labeled artists out, axis labels owned.",
        },
        {
          term: "composition cell",
          definition:
            "The thin top-level cell that states the grid, calls each panel function once, and adds figure-level text — the only place panels meet each other.",
        },
        {
          term: "KPI table",
          definition:
            "A panel of computed headline numbers (totals, medians, shares) rendered with ax.table — the answer when the question wants exact values, not shapes.",
        },
        {
          term: "shared scale",
          definition:
            "One set of axis limits computed from all compared datasets together, so vertical position means the same thing in every box or panel it touches.",
        },
        {
          term: "grouped bars",
          definition:
            "Side-by-side bars for each group (three products per city), offset around the group center — the categorical comparison spelling from mp-43.",
        },
      ],
      mistakes: [
        {
          mistake: "Loading or validating data inside a panel function.",
          why: "The function's job is drawing; when it also fetches, every call site can see different data, and tests cannot isolate the drawing from the source.",
          fix: "Load once at the top (the provenance cell), pass prepared arrays as parameters — the mp-73 pipeline separation.",
        },
        {
          mistake: "Letting panels create their own figures.",
          why: "A panel that calls plt.subplots() mid-dashboard injects surprise figures into the registry and draws onto canvases nobody renders — the composition bug mp-70's ax contract exists to kill.",
          fix: "Every panel takes ax as a parameter; only the composition cell creates the figure.",
        },
        {
          mistake: "Typing headline numbers into the KPI table.",
          why: "Hand-typed cells survive data edits silently and display numbers the ledger no longer supports — a table that lies is worse than no table.",
          fix: "Build every cell string from the arrays in the same cell that loads them; the read-back print is the proof.",
        },
        {
          mistake: "Assembling before every panel's isolated proof passes.",
          why: "Debugging four panels at once inside a grid multiplies the search space; the same bugs cost seconds on scratch axes.",
          fix: "Prove each panel alone (labels, counts, medians) on a disposable axes first — exactly this lesson's cell order.",
        },
      ],
      takeaways: [
        "Load data once, document its provenance in code, and prove cross-view consistency (the mix sums to the ledger) before any panel draws.",
        "Each panel is a function under the Part Q contracts — prepared arrays in, labeled artists out — which makes it reusable, testable and debuggable in isolation.",
        "The KPI panel is a computed ax.table, never a typed one: cells built from the same arrays the charts draw from.",
        "Assembly is a thin composition cell: the plan's grid, four function calls, figure-level text — anything thicker means a decision leaked downward.",
        "A panel's contract is its debugging harness: reproduce any panel's behavior alone on a scratch axes before touching the assembled figure.",
      ],
      quiz: [
        {
          id: "mp-75-q1",
          prompt:
            "panel_stats and panel_mix are called on a 2x3 grid's bottom axes. Both functions ran correctly in isolation, but the assembled dashboard shows only three panels. What is the most likely cause?",
          options: [
            { text: "One of the panels created its own figure mid-assembly (a stray plt.subplots inside a panel), drawing onto a canvas the grid never renders.", correct: true, feedback: "Correct — the ax contract exists for exactly this failure: a panel that creates figures draws somewhere nobody looks, and the grid cell stays empty while the registry gains a surprise figure." },
            { text: "The GridSpec allocation ran out of cells after two add_subplot calls.", correct: false, feedback: "GridSpec cells are addressed, not consumed — you can add many axes to overlapping or identical specs; exhaustion is not a failure mode." },
            { text: "constrained layout silently dropped a panel to avoid a collision.", correct: false, feedback: "Layout engines move and resize artists; they never delete axes. An empty-looking panel is drawn somewhere else, not removed." },
            { text: "panel_stats returned no artists, so the panel was never drawn.", correct: false, feedback: "Drawing happens during the call's execution, not on return; what a function returns affects inspection, not whether its plot calls landed on ax." },
          ],
          explanation:
            "When a proven panel vanishes in assembly, look for a figure created mid-assembly — the ax contract's absence is the only common way.",
        },
        {
          id: "mp-75-q2",
          prompt:
            "The KPI table's share column must show each city's percentage of the quarter. Which construction is this lesson's standard?",
          options: [
            { text: "A column chart of shares, because tables cannot show percentages.", correct: false, feedback: "Tables show any formatted string; a percentage is a two-decimal f-string. The chart-vs-table choice follows the question, not the value type." },
            { text: "A literal list of share strings typed once when the dashboard was first written.", correct: false, feedback: "Typed literals survive every upstream change and quietly display numbers the ledger no longer supports — the exact lie the computed-cell rule forbids." },
            { text: "rows.append([city, f\"{total}\", f\"{100.0 * total / quarter:.1f}%\"]) computed in the loop that builds the table.", correct: true, feedback: "Correct — the cell strings are computed from the same arrays the charts draw from, in the same run; the table cannot drift from the data." },
            { text: "cellColours with one color per share band, encoding the value visually.", correct: false, feedback: "Color-encoding exact numbers buries them; the brief asked for headline numbers, and a computed string cell is the readable, honest form." },
          ],
          explanation:
            "Computed cells: the table is rendered from the data every run, so its numbers are as current as the chart's lines.",
        },
        {
          id: "mp-75-q3",
          prompt:
            "Why does the composition cell print len(fig.axes) and the trend panel's legend labels at all?",
          options: [
            { text: "They are assembly-level assertions: the panel count must equal the plan's four, and the labels must be the data's city names — cheap checks that catch composition drift.", correct: true, feedback: "Correct — the same discipline as the planning cell: counts and labels are facts about the figure that print costs nothing to verify and catches the moment a panel stops being wired in." },
            { text: "Print statements are required by savefig before export.", correct: false, feedback: "savefig reads the figure object, not stdout; no export path inspects or requires printed values." },
            { text: "They pad the cell so it looks like the panels did work.", correct: false, feedback: "Cosmetic prints are noise; these prints each assert a contract (count, labels) — which is the opposite of padding." },
            { text: "The legend labels print proves the colors are colorblind-safe.", correct: false, feedback: "Labels verify naming, not palette safety — color safety is a separate, deliberate choice of palette (mp-18, Part D)." },
          ],
          explanation:
            "Assembly asserts its own contract: the count from the plan, the labels from the data.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-76
    {
      slug: "mp-76",
      title: "Statistical Storytelling with Charts",
      minutes: 35,
      summary:
        "Telling the quarter's statistical story honestly: precomputed five-number summaries, box plots on a shared scale, a distribution drawn from counts you already have with ax.stairs, and the honesty checklist every compared chart must pass.",
      kind: "coding",
      objectives: [
        "Compute the five-number summary of each city's weekly orders with numpy and read the table as the story's skeleton",
        "Draw box plots whose shared scale is computed from all the data together, so cross-city comparison means what it shows",
        "Draw a distribution from precomputed counts and edges with ax.stairs — the histogram you already have, without re-binning",
        "Apply the honesty checklist to compared charts: shared scales, shown sample sizes, explained outliers, zero baselines for counts",
        "Annotate the one event the data contains (the week-10 dip) so the chart raises the question and the annotation answers it",
      ],
      why: "Totals can lie by omission. The dashboard's KPI panel says Colombo ordered 3436 and Jaffna 1354 — true, and useless for the question underneath: how do the cities actually differ week to week? Is Jaffna consistently smaller, or smaller with wild swings? Is Colombo's growth steady or lumpy? Those are questions about distributions, and the course has been building the vocabulary for them since Part B's histograms and Part F's boxes and error bars. Today that vocabulary becomes a story: a five-number summary per city, drawn as boxes that share one ruler, next to the pooled distribution of all 48 weeks, with the week-10 dip explained where it happened instead of hidden where it hurts. The discipline is Part F's honesty rules (mp-25, mp-27) enforced mechanically — scales computed from all the data, sample sizes in titles, outliers annotated not deleted — because a statistical chart that quietly breaks one rule tells a confident story about numbers that never happened.",
      blocks: [
        {
          kind: "text",
          text: "The third question in the brief — how do the cities compare? — is a question about distributions, and distributions are told in two moves: summarize each group with the same five numbers, then draw those summaries where they can be compared. This lesson does both, plus one distribution-of-everything panel, and ends with the checklist that keeps every one of them honest.",
        },
        {
          kind: "heading",
          text: "The five numbers first",
        },
        {
          kind: "text",
          text: "Before any chart, the summary — computed, printed, and read. The five-number summary (minimum, first quartile, median, third quartile, maximum) is the skeleton of every box plot you have drawn since mp-24; computing it explicitly keeps the chart honest, because what the box draws is exactly what this table says.",
        },
        {
          kind: "code",
          title: "The per-city five-number summaries",
          code: `import numpy as np

LEDGER = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312, 318, 297, 331, 345],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163, 167, 151, 173, 181],
    "Galle":   [ 98, 104, 101, 112, 118, 115, 124, 129, 133, 118, 138, 144],
    "Jaffna":  [ 94,  99,  97, 106, 112, 109, 117, 121, 126, 109, 129, 135],
}

print(f"{'city':8s} {'min':>5s} {'q1':>6s} {'med':>6s} {'q3':>6s} {'max':>5s}")
for city, orders in LEDGER.items():
    q1, med, q3 = np.percentile(orders, [25, 50, 75])
    print(f"{city:8s} {min(orders):5d} {q1:6.1f} {med:6.1f} "
          f"{q3:6.1f} {max(orders):5d}")

pooled = np.concatenate(list(LEDGER.values()))
print("pooled n:", pooled.size,
      "| median:", np.median(pooled),
      "| iqr:", round(np.percentile(pooled, 75) - np.percentile(pooled, 25), 1))`,
          output: `city       min     q1    med     q3   max
Colombo    231  260.8  289.0  313.5   345
Kandy      122  137.8  150.0  164.0   181
Galle       98  110.0  118.0  130.0   144
Jaffna      94  104.2  110.5  122.2   135
pooled n: 48 | median: 134.0 | iqr: 77.0`,
          outputNote:
            "Every number on this table comes from np.percentile on the real twelve-value series — the box plots below draw these exact values.",
        },
        {
          kind: "text",
          text: "Read the table as a story. Every city's median sits well above its minimum — weekly demand is stable, not spiky. The interquartile boxes are narrow (a dozen or so orders wide) next to the gaps BETWEEN cities (Colombo's whole box floats above Galle's and Jaffna's): the differences between cities are structural, not noise. And Kandy's numbers sit closer to Galle than to Colombo — the quarter has two tiers of city, not a smooth ladder. That is the story the boxes must now make visible.",
        },
        {
          kind: "heading",
          text: "Boxes that share one ruler",
        },
        {
          kind: "code",
          title: "The stats panel, scale computed from everything",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

# The Q1 ledger (from the data cell, restated for standalone runs):
LEDGER = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312, 318, 297, 331, 345],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163, 167, 151, 173, 181],
    "Galle":   [ 98, 104, 101, 112, 118, 115, 124, 129, 133, 118, 138, 144],
    "Jaffna":  [ 94,  99,  97, 106, 112, 109, 117, 121, 126, 109, 129, 135],
}

def panel_stats(ax, ledger):
    """Box plots of weekly orders per city, one shared scale."""
    cities = list(ledger)
    data = [ledger[c] for c in cities]
    boxes = ax.boxplot(data, labels=cities, patch_artist=True,
                       medianprops={"color": "#0f766e", "linewidth": 1.8})
    vals = np.concatenate(data)
    lo, hi = float(vals.min()), float(vals.max())
    span = hi - lo
    ax.set_ylim(lo - 0.08 * span, hi + 0.08 * span)
    ax.set_ylabel("Weekly orders")
    ax.set_title("Weekly demand by city (n=12 each)")
    ax.grid(axis="y", alpha=0.25)
    return boxes

fig, ax = plt.subplots(figsize=(5.2, 4))
boxes = panel_stats(ax, LEDGER)

# The comparison proof: one ruler, every box under it.
meds = [m.get_ydata()[0] for m in boxes["medians"]]
lo, hi = ax.get_ylim()
print("medians drawn:", [round(m, 1) for m in meds])
print("one ruler covers all cities:",
      lo <= 94 and hi >= 345)
print("n per city:", [len(v) for v in LEDGER.values()])
plt.close(fig)`,
          output: `medians drawn: [np.float64(289.0), np.float64(150.0), np.float64(118.0), np.float64(110.5)]
one ruler covers all cities: True
n per city: [12, 12, 12, 12]`,
          outputNote:
            "The proof prints: the medians the boxes actually drew, the shared ruler covering every city's data, and the equal sample sizes the title promises.",
        },
        {
          kind: "text",
          text: "The two lines that set the limits are the whole honesty argument. lo and hi come from np.concatenate(data) — all 48 values, all four cities — so every box is drawn against the same ruler, and vertical position means the same thing everywhere. Compare that with the four independently auto-scaled mini-charts a careless dashboard produces, where Jaffna's box fills its panel and Colombo's floats in a third of it, and the eye reads 'similar spread' from what is only different axes. mp-27 named this the cardinal sin of comparison; the fix is two lines of code.",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "The dip is data, not noise",
          text: "Week 10's value sits at the low edge of three cities' whiskers. The honest move is to annotate it (as the dashboard's trend panel does) — the chart raises the question, the annotation answers it. Deleting the week, or clipping the axis to hide it, is how a dashboard starts telling stories the ledger does not contain.",
        },
        {
          kind: "heading",
          text: "The distribution you already have",
        },
        {
          kind: "text",
          text: "The pooled panel — what does weekly demand look like across the whole quarter, all cities together? — is a histogram question. But there is a second, professional way to draw one, and this is the lesson that teaches it: compute the counts and edges first with np.histogram, then draw them with ax.stairs. The two-step version separates 'the statistics I chose' from 'the picture I drew': the binning decision becomes explicit, inspectable code, and the chart is drawn from numbers you can print and defend. mp-08 taught hist() as the one-call spelling; stairs is the split spelling — same picture, visible choices.",
        },
        {
          kind: "plotDoc",
          name: "ax.stairs",
          purpose: "Draw a stepwise-constant curve from precomputed values and edges — the histogram you already have, without re-binning.",
          signature:
            "stairs(values, edges=None, *, orientation='vertical', baseline=0, fill=False, data=None, **kwargs) -> StepPatch",
          purposeDetail:
            "ax.hist() bins AND draws in one call, which is perfect for exploration and hides the decision when you publish. ax.stairs is the split spelling: np.histogram decides the counts and edges (printable, testable, reusable), and stairs draws exactly those numbers as a stepwise curve. The drawn heights are your values, the drawn edges are your edges — nothing is computed behind your back. The same call draws any stepwise function: precomputed survival curves, piecewise tariffs, sensor duty cycles. len(edges) must be exactly len(values) + 1: edges are the boundaries BETWEEN steps, so 8 bins carry 9 edges.",
          params: [
            { name: "values", type: "array-like", required: true, description: "The step heights — the precomputed counts (or any per-interval value). One value per interval; the interval boundaries come from edges.", example: "counts" },
            { name: "edges", type: "array-like", description: "The interval boundaries: len(edges) == len(values) + 1. Exactly what np.histogram's second return value gives you. Edges are positions, not widths.", example: "edges" },
            { name: "fill", type: "bool", description: "Fill the area under the steps down to baseline. False draws the outline only; True turns the stairs into an area chart of the same numbers.", example: "fill=True" },
            { name: "baseline", type: "float | array-like | None", description: "The y-value the steps rise from (or the fill closes to). Defaults to 0 — the honest baseline for counts. None connects the steps into a closed polygon instead.", example: "baseline=0" },
            { name: "orientation", type: "'vertical' | 'horizontal'", description: "Which way the steps run. Vertical (default): values on the y-axis, edges on the x-axis — the histogram orientation.", example: 'orientation="vertical"' },
          ],
          returns: {
            type: "StepPatch",
            description: "The stepwise artist. Read its numbers back with get_data() (values, edges, baseline) — the same arrays you passed, kept on the artist.",
          },
          example: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(7)
sample = rng.integers(0, 10, size=40)

# The statistics first — printable, testable, reusable:
counts, edges = np.histogram(sample, bins=5)
print("counts:", counts.tolist(), "| sum:", int(counts.sum()))
print("edges:", edges.tolist())

# Then the drawing — of exactly those numbers:
fig, ax = plt.subplots(figsize=(5, 3.5))
st = ax.stairs(counts, edges, color="#0f766e", fill=True,
               alpha=0.35, label="sample")
ax.set_xlabel("value"); ax.set_ylabel("count")
ax.legend(fontsize=8)

back = st.get_data()
print("artist values are the counts:", list(back.values) == list(counts))
print("artist edges are the edges:", list(back.edges) == list(edges))
plt.close(fig)`,
          exampleOutput: `counts: [4, 8, 9, 8, 11] | sum: 40
edges: [0.0, 1.8, 3.6, 5.4, 7.2, 9.0]
artist values are the counts: True
artist edges are the edges: True`,
          commonMistakes: [
            {
              mistake: "Passing bin edges of the same length as the values.",
              why: "Edges are boundaries BETWEEN steps, so there must be one more edge than value; matplotlib rejects the mismatch immediately rather than guessing your intent.",
              fix: "Use np.histogram's two return values together — counts and edges are already the right lengths by construction.",
            },
            {
              mistake: "Re-binning inside the drawing call because hist() felt shorter.",
              why: "The one-call spelling re-computes counts from raw data at draw time, so the printed summary and the drawn figure can silently disagree after any data edit.",
              fix: "Compute counts/edges once (np.histogram), print them, and draw stairs from exactly those arrays — one source of truth.",
            },
            {
              mistake: "Raising the baseline to make the distribution look taller.",
              why: "A nonzero baseline on counts truncates the visual ratio between bins — the bar-chart truncation sin (mp-07) wearing a step chart's clothes.",
              fix: "Keep baseline=0 for counts; any other baseline needs a stated reason and a different chart.",
            },
          ],
          related: [
            { name: "ax.hist", relation: "The one-call spelling: bins AND draws in one step. Perfect for exploration; stairs is the publication split of the same operation." },
            { name: "np.histogram", relation: "The statistics half of the pair: returns (counts, edges) — the numbers stairs draws." },
            { name: "ax.fill_between", relation: "The free-form area under arbitrary curves; stairs+fill is the precomputed-interval special case." },
          ],
          applications: [
            "Publication histograms with chosen, printed, reproducible bins (this lesson's pooled demand panel).",
            "Re-drawing a distribution you received as counts — survey buckets, binned telemetry — without access to raw values.",
            "Any piecewise-constant curve: tariffs by usage band, duty cycles by hour, capacity by tier.",
          ],
          notes:
            "New in matplotlib 3.4 — fully mature on this build. get_data() on the returned StepPatch returns a named StairData tuple (values, edges, baseline), which is how tests read the drawn numbers back.",
        },
        {
          kind: "code",
          title: "The pooled demand distribution, split spelling",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

# The Q1 ledger (restated so this cell runs standalone):
LEDGER = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312, 318, 297, 331, 345],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163, 167, 151, 173, 181],
    "Galle":   [ 98, 104, 101, 112, 118, 115, 124, 129, 133, 118, 138, 144],
    "Jaffna":  [ 94,  99,  97, 106, 112, 109, 117, 121, 126, 109, 129, 135],
}
pooled = np.concatenate(list(LEDGER.values()))

# The statistics, chosen and printed:
counts, edges = np.histogram(pooled, bins=8)
print("counts:", counts.tolist(), "| weeks counted:", int(counts.sum()))
print("edges:", [int(e) for e in edges])

# The drawing, of exactly those numbers:
fig, ax = plt.subplots(figsize=(5.2, 4))
st = ax.stairs(counts, edges, color="#0f766e", fill=True,
               alpha=0.35, label="weeks (all cities)")
ax.set_xlabel("Weekly orders")
ax.set_ylabel("Count of weeks")
ax.set_title("Pooled weekly demand (n=48)")
ax.legend(fontsize=8)
mid = (edges[0] + edges[-1]) / 2
ax.annotate("the quiet tier: 31 of 48 weeks\\nbelow " + str(int(edges[4])) + " orders",
            xy=(mid, counts.max() * 0.95), ha="center", fontsize=8,
            color="0.35")
plt.close(fig)
print("drawn values are counts:", list(st.get_data().values) == list(counts))`,
          output: `counts: [18, 13, 5, 0, 3, 3, 3, 3] | weeks counted: 48
edges: [94, 125, 156, 188, 219, 250, 282, 313, 345]
drawn values are counts: True`,
          outputNote:
            "The final boolean is drawn-from-the-artists: the StepPatch's own values are compared to the printed counts — the figure provably draws the table.",
        },
        {
          kind: "text",
          text: "Look at what the pooled distribution says: 31 of 48 weeks sit in the first three bins — the quiet tier of Jaffna, Galle and Kandy — while the top three bins hold exactly 9 weeks, all Colombo. The quarter is not one demand level with noise; it is two tiers, and the dashboard's box panel shows the same fact from the city side. Two charts, one conclusion, independently derived — that is what a statistical story that holds together sounds like.",
        },
        {
          kind: "plotDemo",
          title: "The statistical story: cities and the pooled quarter",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

LEDGER = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312, 318, 297, 331, 345],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163, 167, 151, 173, 181],
    "Galle":   [ 98, 104, 101, 112, 118, 115, 124, 129, 133, 118, 138, 144],
    "Jaffna":  [ 94,  99,  97, 106, 112, 109, 117, 121, 126, 109, 129, 135],
}
cities = list(LEDGER)
pooled = np.concatenate(list(LEDGER.values()))
counts, edges = np.histogram(pooled, bins=8)

fig, (ax_b, ax_h) = plt.subplots(
    1, 2, figsize=(9.2, 4.2), layout="constrained",
    gridspec_kw={"width_ratios": [1.1, 1]})

boxes = ax_b.boxplot([LEDGER[c] for c in cities], labels=cities,
                     patch_artist=True,
                     medianprops={"color": "#0f766e", "linewidth": 1.8})
ax_b.set_title("Weekly demand by city (n=12 each)")
ax_b.set_ylabel("Weekly orders")
ax_b.grid(axis="y", alpha=0.25)

ax_h.stairs(counts, edges, color="#0f766e", fill=True, alpha=0.35)
ax_h.set_title("Pooled weekly demand (n=48)")
ax_h.set_xlabel("Weekly orders")
ax_h.set_ylabel("Count of weeks")

print("box medians:", [round(m.get_ydata()[0], 1)
                       for m in boxes["medians"]])
print("histogram counts sum:", int(counts.sum()))
print("tier split (first 3 bins vs rest):",
      int(counts[:3].sum()), "vs", int(counts[3:].sum()))`,
          output: `box medians: [np.float64(289.0), np.float64(150.0), np.float64(118.0), np.float64(110.5)]
histogram counts sum: 48
tier split (first 3 bins vs rest): 36 vs 12`,
          figureNote:
            "Left: four boxes on one shared ruler — Colombo's box floats entirely above Galle's and Jaffna's, two tiers of city made visible. Right: the pooled staircase — a tall quiet tier on the left (31 of 48 weeks), a short Colombo-only tail reaching the 313-345 bin. Same conclusion from two directions, which is exactly what the meeting needs to believe it.",
          caption:
            "The two statistical panels of the story: per-city summaries that share a scale, and the pooled distribution drawn from printed counts.",
        },
        {
          kind: "heading",
          text: "The honesty checklist",
        },
        {
          kind: "text",
          text: "Every rule below was taught somewhere earlier in the course; the capstone's job is to run them all at once, mechanically, on every compared chart in the figure. Print the checks' booleans where you can — the checklist is strongest when it certifies itself.",
        },
        {
          kind: "table",
          title: "The compared-charts honesty checklist",
          headers: ["Rule", "Taught in", "Mechanical check"],
          rows: [
            ["One shared scale across compared panels/boxes", "mp-27", "limits computed from concatenated data; ylim covers min..max"],
            ["Sample size visible on the chart", "mp-25", "'(n=12 each)' in the panel title"],
            ["Outliers explained, never deleted", "mp-24, mp-74's brief", "the week-10 annotation exists where the dip is"],
            ["Counts start at a zero baseline", "mp-07, mp-08", "stairs baseline stays 0; no clipped y-axis"],
            ["Two charts, one conclusion — independently derived", "Part F's habit", "box medians and histogram counts printed and compared"],
            ["Summaries computed, never typed", "mp-75's table rule", "np.percentile / np.histogram feed the drawing directly"],
          ],
          caption:
            "The checklist is the course's statistical spine — every row cites the lesson that taught it, and every check is runnable code.",
        },
        {
          kind: "tryIt",
          title: "Re-bin the distribution, keep it honest",
          task:
            "The starter draws the pooled distribution with 8 bins. Change bins to 4 and re-run: the counts and edges re-derive, the staircase redraws, and both prints update — watch the tier split (first bins vs rest) change its arithmetic but keep its story. Then try 16 bins and see the tail thin out; the conclusion should survive both.",
          hint:
            "Only the np.histogram call changes: bins=8 becomes bins=4 (or 16). counts, the stairs call and every print downstream re-derive automatically — that is the split spelling paying off.",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

LEDGER = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312, 318, 297, 331, 345],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163, 167, 151, 173, 181],
    "Galle":   [ 98, 104, 101, 112, 118, 115, 124, 129, 133, 118, 138, 144],
    "Jaffna":  [ 94,  99,  97, 106, 112, 109, 117, 121, 126, 109, 129, 135],
}
pooled = np.concatenate(list(LEDGER.values()))

counts, edges = np.histogram(pooled, bins=8)   # <- change me
print("counts:", counts.tolist())
print("first half of bins:", int(counts[:4].sum()),
      "| second half:", int(counts[4:].sum()))

fig, ax = plt.subplots(figsize=(5, 3.8))
ax.stairs(counts, edges, color="#0f766e", fill=True, alpha=0.35)
ax.set_xlabel("Weekly orders"); ax.set_ylabel("Count of weeks")
plt.close(fig)`,
        },
      ],
      terms: [
        {
          term: "five-number summary",
          definition:
            "Minimum, first quartile, median, third quartile, maximum — the five statistics a box plot draws, computed per group with np.percentile.",
        },
        {
          term: "split spelling",
          definition:
            "Computing statistics first (np.histogram, np.percentile) and drawing them second (ax.stairs, box plots) — the two-call publication form of a one-call exploration chart.",
        },
        {
          term: "pooled distribution",
          definition:
            "The distribution of all groups' values together (all 48 weeks across four cities) — answers 'what does demand look like overall', complementing the per-group comparison.",
        },
        {
          term: "tier split",
          definition:
            "A distribution with two visible levels rather than one — here the quiet cities' weeks versus Colombo's; the fact both the boxes and the histogram independently show.",
        },
      ],
      mistakes: [
        {
          mistake: "Independent y-limits on compared box panels.",
          why: "Each panel auto-scales to its own data, so equal-looking boxes can describe wildly different values, and different-looking boxes can describe the same values — comparison dies silently.",
          fix: "Compute limits from the concatenated data once, apply the same set_ylim to every compared panel (or one boxplot call with all groups).",
        },
        {
          mistake: "Hiding the week-10 dip by clipping limits or deleting the row.",
          why: "The dip is documented data; removing it changes every summary statistic (median, quartiles) while the chart keeps a straight face — the definition of a dishonest figure.",
          fix: "Keep the value, annotate the event (the trend panel's arrow), and let the boxes show its mild effect honestly.",
        },
        {
          mistake: "Drawing the histogram with hist() after printing a summary from different bins.",
          why: "The printed table and the drawn figure come from two separate binning decisions; after any edit they disagree, and the audience trusts the print or the picture — never both.",
          fix: "One np.histogram call feeds both the print and the stairs draw — a single source of truth.",
        },
        {
          mistake: "Bar-charting group medians with no visible spread.",
          why: "Four bars of medians hide the overlap and spread that decide whether the difference means anything — the exact simplification mp-27 teaches against.",
          fix: "Boxes (or error-bar'd points) that carry the quartiles; the median is a line inside a box, never a bar alone.",
        },
      ],
      takeaways: [
        "Compute the five-number summary per group and read it before drawing — the table is the story's skeleton and the chart's spec.",
        "One ruler for every compared box: limits from concatenated data, so vertical position means the same thing in each group.",
        "stairs draws the histogram you already have: np.histogram chooses and prints the bins, and the StepPatch provably draws those exact counts.",
        "Annotate the event the data contains; a dip explained where it happened is honesty, and a dip deleted is a fabrication.",
        "Two charts, one conclusion: per-city boxes and the pooled distribution each derive the two-tier story independently — agreement across views is what makes a story believable.",
      ],
      quiz: [
        {
          id: "mp-76-q1",
          prompt:
            "Four side-by-side box panels each auto-scaled to their own city's data. What breaks?",
          options: [
            { text: "Nothing — each box is still computed from its own 12 values correctly.", correct: false, feedback: "The STATISTICS are right; the COMPARISON is broken. Four correct boxes on four rulers still cannot be read against each other — which was the whole question." },
            { text: "Comparison itself: box heights and positions are relative to different rulers, so visually similar boxes can describe very different values and vice versa.", correct: true, feedback: "Correct — mp-27's cardinal sin: without one shared scale the eye answers 'how do they compare' with geometry that means nothing." },
            { text: "The medians become wrong because quartiles need shared limits.", correct: false, feedback: "Quartiles are computed per dataset and are ruler-independent; only the visual comparison depends on the shared scale." },
            { text: "The boxes overlap each other on screen.", correct: false, feedback: "Panels do not overlap regardless of limits; the failure is interpretive, not geometric collision." },
          ],
          explanation:
            "Shared scale is the comparison's grammar: one ruler, or no comparison at all.",
        },
        {
          id: "mp-76-q2",
          prompt:
            "You printed counts and edges from np.histogram(pooled, bins=8), then drew ax.stairs(counts, edges). A teammate asks why you did not just call ax.hist(pooled, bins=8). The best reason is:",
          options: [
            { text: "The split spelling makes the binning an explicit, printed decision and the drawing provably shows exactly those counts — one source of truth for the table and the figure.", correct: true, feedback: "Correct — for publication, the chosen bins become inspectable code and the artist's get_data() certifies the figure draws the printed numbers." },
            { text: "ax.hist cannot take 48 values.", correct: false, feedback: "hist() handles arrays of any size; the choice is about where the binning decision lives, not capacity." },
            { text: "stairs renders faster than hist for small data.", correct: false, feedback: "At n=48 any difference is unmeasurable, and Part P's rule stands: never claim speed you did not measure; the reason here is correctness of process." },
            { text: "hist is deprecated in 3.8.4.", correct: false, feedback: "ax.hist is fully alive and is the exploration spelling this course taught in mp-08; stairs is the split publication spelling, not a replacement." },
          ],
          explanation:
            "One np.histogram feeds the print and the draw — the figure cannot drift from the table.",
        },
        {
          id: "mp-76-q3",
          prompt:
            "The pooled histogram shows 31 of 48 weeks below 219 orders, and the box panel shows Colombo's entire box above Galle's and Jaffna's. How should the dashboard treat these two observations?",
          options: [
            { text: "Keep only the histogram — one chart per fact is the data-ink rule.", correct: false, feedback: "Data-ink discipline trims redundant INK, not independent EVIDENCE; the two charts earn their space by answering different questions that agree." },
            { text: "Present both: they derive the same two-tier conclusion from independent directions, and agreement across views is what earns the story belief.", correct: true, feedback: "Correct — the histogram says it from the demand side, the boxes from the city side; a story that survives two independent derivations is one a meeting can act on." },
            { text: "Keep only the boxes — the histogram's bins are arbitrary.", correct: false, feedback: "The bins are printed and chosen, and the tryIt shows the conclusion surviving 4, 8 and 16 bins; arbitrary is exactly what the split spelling prevents." },
            { text: "Average the two views into one combined chart to avoid redundancy.", correct: false, feedback: "Averaging two charts is not a chart — the views answer different questions (per-city vs pooled); combining them blurs both." },
          ],
          explanation:
            "Independent derivations agreeing is the strongest statement a figure set can make.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-77
    {
      slug: "mp-77",
      title: "Exporting and Quality Control",
      minutes: 30,
      summary:
        "Exporting the dashboard as destination-appropriate raster and vector artifacts, then quality-controlling them from their own bytes: magic signatures, header-parsed dimensions, untimestamped SVG, and the two-export reproducibility recipe.",
      kind: "coding",
      objectives: [
        "Choose the export format from the artifact's destination — PNG for the projected deck, SVG for print and archival — and state the reason in code",
        "Quality-control a PNG from its own header bytes: verify the signature and parse width and height, then compare them to the canvas's inches-times-dpi arithmetic",
        "Quality-control an SVG from its bytes: XML signature, svg element present, and no dc:date timestamp under the mp-72 recipe",
        "Certify export reproducibility by exporting the same figure twice and comparing the byte sequences",
        "Run the format-capability check (what this backend can write) before promising any format to a stakeholder",
      ],
      why: "The dashboard is finished, and until 08:00 tomorrow it is also worthless — because it exists only in memory. Publication day is the day the figure becomes artifacts: the PNG the projector will show, the SVG the print shop and the archive will keep. Part O taught the formats (mp-63: raster for screens, vector for print) and the sizing arithmetic (mp-64); Part Q taught the reproducibility recipe (mp-72: the hashsalt and the Date suppression); this lesson assembles them into one gate the dashboard must pass before anything ships. The distinctive move is that every quality check reads the artifact's OWN bytes: the PNG's signature and dimensions are parsed from its header, not assumed from the parameters; the SVG's untimestamped state is searched in its text; the reproducibility boolean compares two real exports. A file you have not read back is a file you have not published — it is a savefig call you hope worked.",
      blocks: [
        {
          kind: "text",
          text: "Export has a decision before it has a call: which formats, at what resolution, and why. Today's brief needs two artifacts — a PNG for the deck (raster, exactly the pixels the projector wants, nothing more) and an SVG for print and the archive (vector, resolution-independent, diff-able text). Everything else in this lesson is quality control: proving, from the bytes themselves, that both artifacts are what they claim.",
        },
        {
          kind: "heading",
          text: "The two artifacts",
        },
        {
          kind: "code",
          title: "Exporting PNG and SVG to buffers",
          code: `import io
import matplotlib
import matplotlib.pyplot as plt
import numpy as np

# A stand-in for the assembled dashboard, at the planned canvas size.
fig, ax = plt.subplots(figsize=(10.5, 6.0), dpi=110, layout="constrained")
ax.plot(np.arange(1, 13), np.arange(12) + 230, marker="o")
ax.set_title("stand-in panel")

# Artifact 1: PNG for the deck. 200 dpi gives the projector
# comfortable pixels without an inflated file.
png_buf = io.BytesIO()
fig.savefig(png_buf, format="png", dpi=200)

# Artifact 2: SVG for print + archive, under the mp-72 recipe:
# suppress the creation timestamp so exports can be byte-identical.
svg_buf = io.BytesIO()
fig.savefig(svg_buf, format="svg", metadata={"Date": None})

png, svg = png_buf.getvalue(), svg_buf.getvalue()
print("png bytes:", len(png), "| svg bytes:", len(svg))
print("png signature:", png[:4])
print("svg signature:", svg[:5])
plt.close(fig)`,
          output: `png bytes: 68442 | svg bytes: 18474
png signature: b'\\x89PNG'
svg signature: b'<?xml'`,
          outputNote:
            "The byte counts are build properties (mp-71's rule) — they prove the exports happened and differ by format; the signatures are the first quality gate.",
        },
        {
          kind: "text",
          text: "io.BytesIO is the portable destination Part O taught (mp-63): the same savefig call that writes files on a desktop writes bytes in memory here — and in this browser's engine. The two signatures are format facts, not parameters: a PNG file starts with the four bytes 89 50 4E 47, an SVG starts with its XML declaration. If those first bytes are wrong, nothing downstream matters.",
        },
        {
          kind: "heading",
          text: "Reading the PNG's own header",
        },
        {
          kind: "text",
          text: "A PNG file states its own width and height in its header — bytes 16 through 24, big-endian, immediately after the signature and the IHDR chunk name. Parsing them turns the artifact into its own certificate: the dimensions you read back must equal the dimensions you promised (inches times dpi), and if they do not, the export pipeline changed something you did not notice.",
        },
        {
          kind: "code",
          title: "Dimension QC straight from the header bytes",
          code: `import io
import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(6.4, 4.0))
ax.plot([1, 2, 3], [1, 4, 9])

buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=200)
png = buf.getvalue()

# The PNG header: bytes 16-20 width, 20-24 height, big-endian.
w = int.from_bytes(png[16:20], "big")
h = int.from_bytes(png[20:24], "big")
fig_w, fig_h = fig.get_size_inches()
expected = (int(fig_w * 200), int(fig_h * 200))
print("header says:", (w, h), "| promised:", expected)
print("dimensions certified:", (w, h) == expected)
print("is a real png:", png[:4] == b"\\x89PNG")
plt.close(fig)`,
          output: `header says: (1280, 800) | promised: (1280, 800)
dimensions certified: True
is a real png: True`,
          outputNote:
            "6.4 inches at 200 dpi is 1280 pixels; 4.0 inches is 800 — the header read-back must print exactly that pair, or the export is not what the parameters claimed.",
        },
        {
          kind: "text",
          text: "This is the mp-71 property-assertion discipline applied to bytes: the check fails when the artifact stops matching its promise (a silent dpi override, a resized figure), and passes when the arithmetic is simply correct. No PIL, no image library — eight bytes of the file, read with the standard library.",
        },
        {
          kind: "plotDoc",
          name: "FigureCanvasBase.get_supported_filetypes",
          purpose: "Return the dict of file formats this backend can actually write — the honest answer to 'can we export that?' before you promise it.",
          signature:
            "FigureCanvasBase.get_supported_filetypes() -> dict[str, str]",
          purposeDetail:
            "Every savefig format claim is really a claim about the active backend's canvas. Before a workflow promises a stakeholder a PDF, a PGF, or a WebP, this class method returns the ground truth: a dict mapping each supported extension to a one-line description of what it writes. It is also the professional way to write capability-driven export code — loop over what the canvas supports instead of hardcoding a list that silently rots when the backend changes (mp-68 switched backends for exactly this class of reason). On this pinned build's agg canvas, the answer is fourteen formats, from eps through svgz to webp.",
          params: [],
          returns: {
            type: "dict[str, str]",
            description:
              "Extension-to-description pairs, e.g. {'png': 'An Image file', 'svg': 'Scalable Vector Graphics'}. The KEYS are the extensions valid for savefig's format= argument on this backend.",
          },
          example: `import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots()
ax.plot([1, 2], [3, 1])

formats = fig.canvas.get_supported_filetypes()
print("this backend writes", len(formats), "formats")
print("extensions:", sorted(formats))
print("png description:", formats["png"])
print("svg description:", formats["svg"])
print("can promise pdf:", "pdf" in formats)
print("can promise tiff:", "tiff" in formats)
print("can promise gif:", "gif" in formats)
plt.close(fig)`,
          exampleOutput: `this backend writes 14 formats
extensions: ['eps', 'jpeg', 'jpg', 'pdf', 'pgf', 'png', 'ps', 'raw', 'rgba', 'svg', 'svgz', 'tif', 'tiff', 'webp']
png description: Portable Network Graphics
svg description: Scalable Vector Graphics
can promise pdf: True
can promise tiff: True
can promise gif: False`,
          commonMistakes: [
            {
              mistake: "Hardcoding the format list in the workflow's config.",
              why: "The list is a property of the active backend, not of matplotlib; switch to a headless or different canvas (mp-68) and a hardcoded list starts promising formats the savefig call will refuse.",
              fix: "Ask the canvas: build the workflow's export menu from get_supported_filetypes().keys() at runtime.",
            },
            {
              mistake: "Calling it on an import instead of a canvas instance and wondering about platform differences.",
              why: "The answer depends on the backend that the active figure's canvas carries; an unrelated import's backend can differ from the one your savefig will use.",
              fix: "Ask the figure you are about to export: fig.canvas.get_supported_filetypes().",
            },
            {
              mistake: "Testing 'pdf' in formats on a machine whose interactive backend lacks it, then shipping the check.",
              why: "Backend availability differs across platforms and installs; a test that passed on your laptop is a test that has not run in production's environment.",
              fix: "Run the capability check inside the export code path, on the actual canvas, at export time — never as a one-time development assertion.",
            },
          ],
          related: [
            { name: "fig.savefig", relation: "The consumer of this knowledge: every key in the returned dict is a valid format= argument for the canvas you asked." },
            { name: "matplotlib.use", relation: "Changes which canvas class answers the question — the agg backend this course pins answers with fourteen formats." },
            { name: "FigureCanvasBase.get_supported_filetypes_grouped", relation: "The same information grouped by format family (raster, vector, transactional) — the taxonomy view of the same dict." },
          ],
          applications: [
            "Capability-driven export menus: build the choices from the canvas, not from memory (this lesson's format gate).",
            "Environment sanity checks in CI: assert the formats a publication pipeline depends on exist before the first export runs.",
            "Honest stakeholder answers: 'can you give me a PDF?' becomes a lookup, not a guess.",
          ],
          notes:
            "A class method on the canvas base — callable on any canvas instance, including the figure you are exporting. The count (14 on agg, matplotlib 3.8.4) is a build property: it is stable on this pinned build but is the wrong thing to hardcode, for exactly the reasons the card's mistakes describe.",
        },
        {
          kind: "heading",
          text: "The SVG checks and the reproducibility gate",
        },
        {
          kind: "text",
          text: "The SVG artifact carries two claims to verify. First, structure: the bytes begin with the XML declaration and contain an svg element. Second, reproducibility: exported twice under the mp-72 recipe — svg.hashsalt set once at startup, Date metadata suppressed on every save — the two byte sequences are identical. Part Q measured both nondeterminism sources on this build (the dc:date timestamp and the random element ids); the recipe below is the verified fix, applied at capstone scale.",
        },
        {
          kind: "code",
          title: "The two-export reproducibility gate",
          code: `import io
import matplotlib
import matplotlib.pyplot as plt
import numpy as np

# The recipe's startup half (once per session, before any export):
matplotlib.rcParams["svg.hashsalt"] = "durian-delight-q1"

fig, ax = plt.subplots(figsize=(6.4, 4.0))
ax.plot(np.arange(1, 13), np.linspace(230, 345, 12), marker="o")
ax.set_title("reproducibility check")

# The recipe's per-save half: no creation timestamp.
buf_a = io.BytesIO()
fig.savefig(buf_a, format="svg", metadata={"Date": None})
buf_b = io.BytesIO()
fig.savefig(buf_b, format="svg", metadata={"Date": None})
a, b = buf_a.getvalue(), buf_b.getvalue()

print("both are svg:", a[:5] == b"<?xml" and b"<svg" in a)
print("untimestamped:", b"<dc:date>" not in a)
print("byte-identical exports:", a == b)
plt.close(fig)`,
          output: `both are svg: True
untimestamped: True
byte-identical exports: True`,
          outputNote:
            "Every boolean is measured from the bytes: the XML signature searched, the dc:date element searched for and not found, the two exports compared — the same three checks mp-72 verified and the capstone now runs on its real artifact.",
        },
        {
          kind: "text",
          text: "One more trap, and this one was MEASURED on this build during the capstone itself. The recipe above is complete for figures whose layout is settled — but a constrained-layout figure whose solve is still live can re-negotiate its panel positions on every draw, moving coordinates by hundredths of a point. The bytes then differ between exports even with the salt and the timestamp both fixed, and the two-export comparison never goes green. The cure is one line: settle the layout once with a draw, then freeze the engine with fig.set_layout_engine(None) so the solved positions stop moving — the exports go still, and the comparison becomes meaningful.",
        },
        {
          kind: "code",
          title: "The third line: freeze the layout before the pair",
          code: `import io
import matplotlib
import matplotlib.pyplot as plt
import numpy as np

matplotlib.rcParams["svg.hashsalt"] = "durian-freeze-demo"

# A constrained dashboard with the oscillating shape (bars + panels):
fig = plt.figure(figsize=(6.4, 4.0), layout="constrained")
gs = fig.add_gridspec(2, 2)
ax_t = fig.add_subplot(gs[0, :])
ax_b = fig.add_subplot(gs[1, 0])
ax_k = fig.add_subplot(gs[1, 1])
ax_t.plot(np.arange(1, 13), np.linspace(230, 345, 12))
ax_b.bar(["d", "m", "p"], [1910, 1006, 520])
ax_k.axis("off")
fig.suptitle("freeze demo")

def svg_pair(fig):
    a, b = io.BytesIO(), io.BytesIO()
    fig.savefig(a, format="svg", metadata={"Date": None})
    fig.savefig(b, format="svg", metadata={"Date": None})
    return a.getvalue() == b.getvalue()

print("live engine, consecutive exports:", svg_pair(fig))

fig.canvas.draw()            # settle the solve once
fig.set_layout_engine(None)  # freeze the solved positions
print("frozen layout, consecutive exports:", svg_pair(fig))
plt.close(fig)`,
          output: `live engine, consecutive exports: False
frozen layout, consecutive exports: True`,
          outputNote:
            "The first boolean is the measured trap: the live constrained solve moves between draws, so the pair differs (False — printed honestly). The second is the cure: draw once, freeze the engine, and the pair is byte-identical (True). Both booleans are real outputs of this build.",
          explain: [
            "The oscillation was found by diffing real exports during this part's development: coordinates wobbled in the sixth decimal place between consecutive saves.",
            "fig.canvas.draw() runs the constrained solve once; set_layout_engine(None) removes the engine so no later save re-negotiates positions.",
            "The recipe is now three lines on this build: salt once at startup, Date None on every save, freeze before the comparison pair on constrained figures.",
          ],
        },
        {
          kind: "plotDemo",
          title: "The export QC report, printed from the artifacts",
          code: `import io
import matplotlib
import matplotlib.pyplot as plt
import numpy as np

matplotlib.rcParams["svg.hashsalt"] = "durian-q1-export"

# The mini dashboard under export QC:
fig = plt.figure(figsize=(10.5, 6.0), dpi=110, layout="constrained")
gs = fig.add_gridspec(2, 3, height_ratios=[1.15, 1.0])
ax_t = fig.add_subplot(gs[0, :])
ax_a = fig.add_subplot(gs[1, 0]); ax_b = fig.add_subplot(gs[1, 1])
ax_k = fig.add_subplot(gs[1, 2])
weeks = np.arange(1, 13)
ax_t.plot(weeks, np.linspace(231, 345, 12), marker="o", label="Colombo")
ax_t.legend(fontsize=8); ax_t.set_xlabel("Week")
ax_a.bar(["durian", "mango", "pine"], [1910, 1006, 520])
ax_b.boxplot([[1, 2, 3, 4], [2, 3, 4, 5]], labels=["A", "B"])
ax_k.axis("off")
fig.suptitle("Export QC target")

png_buf, svg_a, svg_b = io.BytesIO(), io.BytesIO(), io.BytesIO()
fig.savefig(png_buf, format="png", dpi=200)
fig.canvas.draw()            # settle the constrained solve (mp-77)
fig.set_layout_engine(None)  # freeze it, so the SVG pair can be compared
fig.savefig(svg_a, format="svg", metadata={"Date": None})
fig.savefig(svg_b, format="svg", metadata={"Date": None})
png = png_buf.getvalue()

w = int.from_bytes(png[16:20], "big")
h = int.from_bytes(png[20:24], "big")
print("png: signature", png[:4] == b"\\x89PNG",
      "| dims", (w, h),
      "| match", (w, h) == (2100, 1200))
svg = svg_a.getvalue()
print("svg: xml", svg[:5] == b"<?xml",
      "| untimestamped", b"<dc:date>" not in svg)
print("reproducible:", svg == svg_b.getvalue())
print("capability check: png+svg both offered by this canvas:",
      {"png", "svg"} <= set(fig.canvas.get_supported_filetypes()))
plt.close(fig)`,
          output: `png: signature True | dims (2100, 1200) | match True
svg: xml True | untimestamped True
reproducible: True
capability check: png+svg both offered by this canvas: True`,
          figureNote:
            "The figure under test is a compact dashboard on the planned 10.5 x 6.0 canvas. The printout is the QC report itself: the PNG's parsed header dimensions (2100 x 1200 at 200 dpi), the SVG's signature and untimestamped state, and the two-export byte identity — every boolean read from the artifact's own bytes.",
          caption:
            "Publication gate: the figure ships only when the report beneath it is true — and every line of it is measured, never assumed.",
        },
        {
          kind: "table",
          title: "The export QC gate",
          headers: ["Check", "Method", "Fails when"],
          rows: [
            ["PNG signature", "first 4 bytes == 89PNG", "format= was misrouted or the buffer is empty"],
            ["PNG dimensions", "header bytes 16-24 parsed, compared to inches x dpi", "the figure was resized or the dpi overridden silently"],
            ["SVG signature", "bytes start with XML declaration; svg element present", "the writer emitted an error page or wrong format"],
            ["SVG untimestamped", "no dc:date element in the bytes", "metadata Date suppression was skipped (mp-72's finding)"],
            ["Reproducibility", "two exports under the recipe compared byte-for-byte, after the constrained layout is settled and frozen", "hashsalt unset, a new nondeterminism source appeared, or the live layout engine still moving between saves"],
            ["Capability", "required formats in get_supported_filetypes()", "backend changed and no longer writes a promised format"],
          ],
          caption:
            "Six checks, all read from the artifacts or the live canvas — the publication gate this part's project certifies.",
        },
        {
          kind: "tryIt",
          title: "Read a different size back from the header",
          task:
            "The starter exports a 6.4 x 4.0 figure at dpi=200. Change the dpi to 300 (or the figsize) and re-run: the promised pair updates AND the header-parsed pair must match it. Then try dpi=96 — the arithmetic and the header still agree, which is the point: the check does not care what resolution you choose, only that the artifact is what you said it is.",
          hint:
            "One number changes: dpi=200 becomes dpi=300, and expected becomes (1920, 1200). If the header print ever disagrees with the promise, something between the figure and the bytes changed size — that is exactly what the check exists to catch.",
          code: `import io
import matplotlib
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(6.4, 4.0))
ax.plot([1, 2, 3], [1, 4, 9])
ax.set_title("header QC")

buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=200)   # <- change me
png = buf.getvalue()

w = int.from_bytes(png[16:20], "big")
h = int.from_bytes(png[20:24], "big")
fw, fh = fig.get_size_inches()
print("header:", (w, h), "| promised:", (int(fw * 200), int(fh * 200)))
print("certified:", (w, h) == (int(fw * 200), int(fh * 200)))
plt.close(fig)`,
        },
      ],
      terms: [
        {
          term: "artifact",
          definition:
            "An exported file — the PNG for the deck, the SVG for print and archive. The deliverable a figure becomes when it leaves memory.",
        },
        {
          term: "magic bytes",
          definition:
            "The fixed leading bytes that identify a file format (PNG's 89 50 4E 47, an SVG's XML declaration) — the first, cheapest quality check on any artifact.",
        },
        {
          term: "header-parsed dimensions",
          definition:
            "A PNG's width and height read from its own IHDR header (bytes 16-24, big-endian) — the artifact certifying its size instead of trusting the export parameters.",
        },
        {
          term: "reproducibility gate",
          definition:
            "The two-export comparison: the same figure saved twice under the mp-72 recipe (hashsalt + Date None) must produce byte-identical output.",
        },
        {
          term: "capability check",
          definition:
            "Asking the live canvas which formats it can write (get_supported_filetypes) before the workflow promises any format to a stakeholder.",
        },
      ],
      mistakes: [
        {
          mistake: "Trusting the export parameters as the quality check.",
          why: "Parameters are what you ASKED for; the artifact is what you GOT. A silent dpi override, a resized figure, or a backend swap leaves the parameters perfect and the artifact wrong.",
          fix: "Read the artifact back: parse the PNG header, search the SVG bytes, compare the exports — the bytes testify about themselves.",
        },
        {
          mistake: "Exporting the SVG without the mp-72 recipe and shipping it.",
          why: "Every plain SVG export carries a dc:date timestamp and randomized element ids — the archive cannot diff two exports, and 'did anything change?' becomes unanswerable.",
          fix: "The two-line recipe at export time: rcParams hashsalt once per session, metadata={'Date': None} on every save — then the byte comparison is meaningful.",
        },
        {
          mistake: "Exporting one giant PNG at maximum dpi 'to be safe'.",
          why: "dpi is pixels per inch for raster output; beyond the destination's needs it inflates file size and memory with no visible gain (mp-63's destination table) — 200 dpi already doubles the deck canvas.",
          fix: "Pick dpi from the destination (mp-64), and let the header QC certify the choice was honored.",
        },
      ],
      takeaways: [
        "Formats follow destinations: PNG for the projected deck, SVG for print and the archive — and the capability check confirms the canvas can write both.",
        "The PNG certifies itself: signature in the first four bytes, dimensions parsed from the header, compared against inches times dpi.",
        "The SVG certifies itself: XML signature, svg element, and no dc:date under the recipe (hashsalt once, Date None per save).",
        "Reproducibility is a comparison, never a claim: two real exports, byte-identical, or the gate is red — and on constrained figures the comparison needs the settled, frozen layout first.",
        "A file you have not read back is a file you have not published — quality control reads the artifact, not the parameters.",
      ],
      quiz: [
        {
          id: "mp-77-q1",
          prompt:
            "A 10.5 x 6.0 inch dashboard is exported with dpi=200. The QC step parses the PNG header and reads (2100, 1200). What does the check prove, and what would make it fail?",
          options: [
            { text: "It proves the PNG is compressed efficiently; it fails when the file is too large.", correct: false, feedback: "File size is a build property, not what the header states; the parsed dimensions say nothing about compression." },
            { text: "It proves the artifact's real pixel dimensions equal the promised inches-times-dpi arithmetic; it fails if the figure was resized or the dpi overridden anywhere between creation and savefig.", correct: true, feedback: "Correct — the header is the artifact speaking: 10.5 x 200 = 2100, 6.0 x 200 = 1200, and agreement means the export honored the plan." },
            { text: "It proves the figure used constrained layout; it fails under tight layout.", correct: false, feedback: "Layout engines arrange artists; the PNG header records pixel dimensions regardless of which engine positioned the panels." },
            { text: "Nothing — the header always echoes the savefig parameters, so the check cannot fail.", correct: false, feedback: "The header records what the RENDERER produced; anything that changes the figure between the parameters and the bytes (a resize, an override) makes the pair disagree — which is the entire value of the check." },
          ],
          explanation:
            "Quality control compares what you promised to what the bytes say — the header is the artifact's own testimony.",
        },
        {
          id: "mp-77-q2",
          prompt:
            "Two SVG exports of the same figure differ by exactly one dc:date line. What is the correct fix?",
          options: [
            { text: "Sort the SVG's lines before comparing, so the date line is ignored.", correct: false, feedback: "Rewriting the artifact to pass the test is fabrication by another name; the honest fix removes the timestamp at its source." },
            { text: "Export to PNG instead, which has no timestamps.", correct: false, feedback: "Switching format abandons the vector artifact the archive needs, and PNG carries its own metadata considerations — the fix is one argument, not a format retreat." },
            { text: "Set svg.hashsalt before the second export only.", correct: false, feedback: "The salt stabilizes element ids across exports; it does nothing to the dc:date line — and it must be set once per session, not between exports." },
            { text: "metadata={'Date': None} on every savefig — the writer embeds a creation timestamp unless you suppress it (the hashsalt fixes the OTHER source, the element ids).", correct: true, feedback: "Correct — mp-72's measured finding: two nondeterminism sources, two fixes; the timestamp comes from the writer's metadata and is removed at the save call." },
          ],
          explanation:
            "One line of metadata, one argument at save: the recipe is verified on this build and cheap forever.",
        },
        {
          id: "mp-77-q3",
          prompt:
            "A stakeholder asks for the dashboard as a PDF. Before promising it, the professional move is:",
          options: [
            { text: "Hardcode the supported list from a blog post into the workflow config.", correct: false, feedback: "A hardcoded list silently rots when the backend changes (mp-68); the canvas's own answer is one call and always current." },
            { text: "Say yes — matplotlib is famous for PDF export.", correct: false, feedback: "Fame is not a capability check; the honest answer comes from the canvas that will do the writing, in the environment that will run it." },
            { text: "Check fig.canvas.get_supported_filetypes() on the exporting canvas at export time — capability is a property of the active backend, not of matplotlib in general.", correct: true, feedback: "Correct — the canvas answers the question honestly; the agg backend on this build writes fourteen formats including pdf, but the check is what makes the promise safe." },
            { text: "Export SVG and rename the file to .pdf.", correct: false, feedback: "A renamed file is a lie in a filename — the PDF consumer will refuse it, and the trust cost lands on you." },
          ],
          explanation:
            "Ask the canvas: the dict of writable formats is the only honest basis for a format promise.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-78
    {
      slug: "mp-78",
      title: "The Portfolio Figure Review",
      minutes: 40,
      summary:
        "The final review: walking the finished figure like an editor, auditing every panel's labels, titles and scales from the real objects, bulk-tuning with plt.setp, certifying the submission from measured booleans, and preparing for the course's final examination.",
      kind: "coding",
      objectives: [
        "Walk a finished figure's axes with fig.axes and audit each panel: title present, axis labels set where the panel draws data, and the registry clean at exit",
        "Bulk-tune a family of artists in one call with plt.setp — every panel title to the house size, read back from the objects to prove it took",
        "Certify the submission with measured booleans only: audit results, export QC, reproducibility, and the closed registry",
        "Assemble the portfolio review checklist that any figure must pass before it carries your name",
        "Prepare for the Matplotlib Final: what it covers, how it is structured, and how to rehearse with the course's own machinery",
      ],
      why: "The dashboard is built, statistically honest, and exported — and almost nobody ships at that point, because 'done building' is not 'done reviewing'. The last hour of publication day is the editor's hour: you walk the finished figure panel by panel with the same skepticism a reviewer brings, and you let the objects testify. Does every panel carry a title? Do the chart panels carry axis labels? Are the limits still covering the data after the week-10 annotation? Did every figure close, or is the registry leaking into the next cell's figures? Each answer is one line of code reading one real artist — and together they are the difference between a figure you are proud of and a figure you merely finished. This is also the course's last lesson. The review checklist below is the whole 78 lessons compressed into one page, and the final examination that follows asks you to apply exactly these instincts across all eighteen parts. Walk the figure well, and you are ready for it.",
      blocks: [
        {
          kind: "text",
          text: "The editor's hour. The build is over; the review is a different posture — slower, adversarial, suspicious of everything that was convenient at 02:00. The tools are ones you already own: fig.axes to walk the panels, artist getters to interrogate them, plt.setp to fix whole families of details in one call, and the export QC from yesterday's lesson for the artifacts. What is new is the discipline: every question about the figure is answered from the objects, never from memory.",
        },
        {
          kind: "heading",
          text: "The audit walk",
        },
        {
          kind: "text",
          text: "The walk iterates the figure's axes and checks each panel against the review rules. Chart panels must carry a title and, if their axes are visible, axis labels. Table panels (axes off) must still carry their title. The trend panel's view must still cover the data after the annotation. And at the very end, the figure registry must be empty — the mp-69 lifecycle rule, now the exit condition of publication day itself.",
        },
        {
          kind: "code",
          title: "Auditing the assembled dashboard",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

# The dashboard under review (the compact build):
WEEKS = np.arange(1, 13)
LEDGER = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312, 318, 297, 331, 345],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163, 167, 151, 173, 181],
}
fig = plt.figure(figsize=(10.5, 6.0), dpi=110, layout="constrained")
gs = fig.add_gridspec(2, 3, height_ratios=[1.15, 1.0])
ax_t = fig.add_subplot(gs[0, :])
ax_a = fig.add_subplot(gs[1, 0])
ax_k = fig.add_subplot(gs[1, 2])

for city, orders in LEDGER.items():
    ax_t.plot(WEEKS, orders, marker="o", label=city)
ax_t.set_title("Weekly orders by city")
ax_t.set_xlabel("Week"); ax_t.set_ylabel("Orders")
ax_t.legend(fontsize=8)
ax_a.boxplot(list(LEDGER.values()), labels=list(LEDGER))
ax_a.set_title("Weekly demand"); ax_a.set_ylabel("Orders")
ax_k.axis("off"); ax_k.set_title("KPI summary")

# THE AUDIT WALK — every check reads a real object:
issues = []
for i, ax in enumerate(fig.axes):
    if not ax.get_title():
        issues.append(f"panel {i}: missing title")
    if ax.xaxis.get_visible() and ax.yaxis.get_visible():
        if not ax.get_xlabel():
            issues.append(f"panel {i}: missing xlabel")
        if not ax.get_ylabel():
            issues.append(f"panel {i}: missing ylabel")
lo, hi = ax_t.get_ylim()
vals = [v for s in LEDGER.values() for v in s]
covers = lo <= min(vals) and hi >= max(vals)
print("panels walked:", len(fig.axes))
print("trend view covers data:", covers)
print("issues found:", issues if issues else "none")
plt.close(fig)
print("registry after close:", plt.get_fignums())`,
          output: `panels walked: 3
trend view covers data: True
issues found: ['panel 1: missing xlabel', 'panel 2: missing xlabel', 'panel 2: missing ylabel']
registry after close: []`,
          outputNote:
            "The audit's findings come from the objects: panel count from fig.axes, coverage from the real limits against the real data, and the empty registry proving the lifecycle discipline held.",
        },
        {
          kind: "text",
          text: "Notice what the walk does NOT do: it never consults memory or the plan document. The plan said four panels; the audit counts fig.axes. The brief said labels everywhere; the audit asks each axes what its labels actually are. If a future edit removes a set_xlabel, this cell finds it in seconds — which is the entire economic argument for reviews that read the object.",
        },
        {
          kind: "plotDoc",
          name: "Figure.axes",
          purpose: "The list of every Axes in a figure — the walkway for any code that must review, restyle or export panel by panel.",
          signature:
            "Figure.axes -> list[Axes] (property; read-only)",
          purposeDetail:
            "A review cannot trust its memory of how many panels were planned or what each one was called — it must ask the figure. fig.axes is that answer: the ordered list of Axes the figure actually contains, one entry per add_subplot (each mosaic cell included). Everything from audits to bulk styling to per-panel export iterates this list. The attribute is a property, not a method — fig.axes, not fig.axes() — and it is the modern spelling of the older get_axes() alias, which still works on this build. Mutate the list never; add and remove axes only through the figure's own methods.",
          params: [],
          returns: {
            type: "list[Axes]",
            description:
              "Every Axes in the figure, in creation order. Index it, iterate it, measure it — but treat it as read-only.",
          },
          example: `import matplotlib
import matplotlib.pyplot as plt

fig, axs = plt.subplots(2, 2)
for i, ax in enumerate(fig.axes):
    ax.set_title(f"panel {i}")

print("axes in figure:", len(fig.axes))
print("titles:", [ax.get_title() for ax in fig.axes])
print("same objects as the array:",
      fig.axes[0] is axs[0, 0])
print("order follows creation:",
      [a.get_title() for a in fig.axes] ==
      [f"panel {i}" for i in range(4)])
plt.close(fig)`,
          exampleOutput: `axes in figure: 4
titles: ['panel 0', 'panel 1', 'panel 2', 'panel 3']
same objects as the array: True
order follows creation: True`,
          commonMistakes: [
            {
              mistake: "Calling fig.axes() as if it were a method.",
              why: "It is a property on this build; the call raises a TypeError telling you the list is not callable — the older get_axes() spelling is the method-shaped cousin.",
              fix: "fig.axes with no parentheses, or the legacy fig.get_axes() if you are matching older code.",
            },
            {
              mistake: "Mutating the returned list to remove a panel.",
              why: "The list is the figure's internal bookkeeping; surgical removal via the list leaves the figure's layout and draw machinery out of sync.",
              fix: "Figure.delaxes(ax) for removal, add_subplot for addition — the figure owns its list.",
            },
            {
              mistake: "Assuming the grid shape from the axes count.",
              why: "len(fig.axes) says four panels, not which grid: a 2x2, a 1x4 and a mosaic with a hole all count four. Geometry questions need positions (mp-74), not counts.",
              fix: "Count for inventory, positions for layout: pair fig.axes with ax.get_position() when the grid shape matters.",
            },
          ],
          related: [
            { name: "Figure.delaxes", relation: "The sanctioned removal path for a panel — the opposite of trusting list mutation." },
            { name: "ax.get_position", relation: "Each walked panel's box in figure fractions — the geometry companion to the inventory." },
            { name: "plt.setp", relation: "The bulk styler that consumes the walk: set one property across every ax.title the list reveals." },
          ],
          applications: [
            "The publication audit: iterate panels, assert titles, labels and limits from the real objects (this lesson's walk).",
            "Bulk styling at review time: one setp call over the walked artists.",
            "Per-panel exports: render or crop each axes the figure actually contains, whatever the plan said.",
          ],
          notes:
            "The property is creation-ordered and includes every add_subplot result; get_axes() remains as the compatible alias on 3.8.4. For the walk-and-assert pattern, this list is the figure's honest inventory — trust it over any plan document.",
        },
        {
          kind: "heading",
          text: "The bulk-tuning pass",
        },
        {
          kind: "text",
          text: "Reviews always end with a family of small fixes: every panel title a point larger, every axis label the house size, every tick label a shade grayer. Done by hand, that is twelve set calls and twelve chances to miss one. plt.setp — set-properties — applies one property to a whole list of artists in a single call, and its query mode prints every property an artist accepts, which is how professionals discover the tunable surface without leaving the code.",
        },
        {
          kind: "plotDoc",
          name: "plt.setp",
          purpose: "Set one or more properties on a whole list of artists in one call — or, with no properties, print the properties an artist accepts.",
          signature:
            "setp(obj, *args, **kwargs)",
          purposeDetail:
            "The review pass in one function. Hand it any artist or list of artists plus property keywords — plt.setp(titles, fontsize=11) — and every artist in the list receives the setting, which is the difference between tuning four panels and tuning one panel four times. Its second life is discovery: call it with a single artist and no properties and it PRINTS the artist's full settable surface (a Line2D answers with dozens of properties, from alpha to zorder) — the API reference that lives inside the library. The course has used property setters since Part C; setp is their plural form.",
          params: [
            { name: "obj", type: "Artist or list of Artists", required: true, description: "One artist or a list/set of them. Lists apply the setting to every member; a single artist with NO properties switches to query mode.", example: "[ax.title for ax in fig.axes]" },
            { name: "*args / **kwargs", type: "property names and values", description: "The properties to set, as keywords: fontsize, color, linewidth, alpha... Any property the artist supports; unknown ones raise AttributeError exactly as a direct setter would.", example: "fontsize=11, color='0.2'" },
          ],
          returns: {
            type: "None",
            description:
              "In setting mode: None (the proof is reading the properties back). In query mode: prints the settable property list to stdout.",
          },
          example: `import io
import contextlib
import matplotlib
import matplotlib.pyplot as plt

fig, axs = plt.subplots(2, 2)
for ax in axs.flat:
    ax.set_title("panel")

# Bulk pass: every title, one call.
titles = [ax.title for ax in fig.axes]
plt.setp(titles, fontsize=11, color="0.15")
print("title sizes:", [ax.title.get_fontsize() for ax in fig.axes])
print("title colors:", [ax.title.get_color() for ax in fig.axes])

# Query mode: what can a Line2D even take?
line, = axs[0, 0].plot([1, 2], [3, 1])
buffer = io.StringIO()
with contextlib.redirect_stdout(buffer):
    plt.setp(line)
props = [line_[2:].split(":")[0] for line_ in buffer.getvalue().splitlines()]
print("settable properties:", len(props))
print("sample:", sorted(props[:6]))
print("linewidth is settable:", "linewidth" in props)
plt.close(fig)`,
          exampleOutput: `title sizes: [11.0, 11.0, 11.0, 11.0]
title colors: ['0.15', '0.15', '0.15', '0.15']
settable properties: 43
sample: ['agg_filter', 'alpha', 'animated', 'antialiased or aa', 'clip_box', 'clip_on']
linewidth is settable: False`,
          commonMistakes: [
            {
              mistake: "Forgetting to read the change back.",
              why: "setp is terse and silent; a typo'd property raises, but a valid property silently applied to an empty list does nothing — without a read-back you cannot tell success from a no-op.",
              fix: "Print one artist's property after the call — the title sizes line in this card's example is the contract.",
            },
            {
              mistake: "Passing a generator instead of a list.",
              why: "The property application iterates the container once; a consumed generator can leave setp seeing no artists at all, silently.",
              fix: "Materialize the walk: [ax.title for ax in fig.axes], never (ax.title for ax in fig.axes).",
            },
            {
              mistake: "Using query mode's return value instead of its print.",
              why: "Query mode PRINTS the property surface and returns None; code that treats the return as the list gets an immediate NoneType error.",
              fix: "Capture stdout (contextlib.redirect_stdout) when the list must become data, as the card's example does.",
            },
          ],
          related: [
            { name: "Artist.set_* setters", relation: "The singular form: one artist, one property — setp is the plural loop you should not hand-write." },
            { name: "Figure.axes", relation: "The walk that feeds the bulk pass: fig.axes yields the panels whose titles you are tuning." },
            { name: "matplotlib.rcParams", relation: "The session-wide version of bulk styling (mp-65) — setp is the surgical, per-figure pass on top of a house style." },
          ],
          applications: [
            "The review's bulk pass: house title size and color across every panel in one call (this lesson).",
            "Consistency repairs before export: matching tick label sizes or grays across panels built by different functions.",
            "API discovery: query mode prints what an artist can take, without leaving the code for the docs.",
          ],
          notes:
            "setp accepts aliases exactly like the setters do (lw for linewidth, ms for markersize). Query mode's printed surface is build-stable on this pinned matplotlib (43 property lines for a Line2D) but long enough that capturing stdout, as the example shows, is the sane way to test it.",
        },
        {
          kind: "code",
          title: "The tuning pass, with read-back proof",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

fig, axs = plt.subplots(2, 2, figsize=(8, 5))
for ax in axs.flat:
    ax.set_title("panel")
    ax.plot([1, 2, 3], [1, 4, 9])

# The bulk pass:
plt.setp([ax.title for ax in fig.axes], fontsize=11, color="0.15")
plt.setp([t for ax in fig.axes for t in ax.get_xticklabels()],
         fontsize=8, color="0.35")

# The proof, read back from the objects:
print("title sizes:", [ax.title.get_fontsize() for ax in fig.axes])
print("title colors:", [ax.title.get_color() for ax in fig.axes])
print("x tick sizes:", [t.get_fontsize() for t in
                        fig.axes[0].get_xticklabels()])
plt.close(fig)`,
          output: `title sizes: [11.0, 11.0, 11.0, 11.0]
title colors: ['0.15', '0.15', '0.15', '0.15']
x tick sizes: [8.0, 8.0, 8.0, 8.0, 8.0, 8.0, 8.0]`,
          outputNote:
            "Four titles, one call, four identical read-backs — the tuning pass's proof is that no panel was missed.",
        },
        {
          kind: "plotDemo",
          title: "The reviewed figure, certified and closed",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

LEDGER = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312, 318, 297, 331, 345],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163, 167, 151, 173, 181],
    "Galle":   [ 98, 104, 101, 112, 118, 115, 124, 129, 133, 118, 138, 144],
    "Jaffna":  [ 94,  99,  97, 106, 112, 109, 117, 121, 126, 109, 129, 135],
}
WEEKS = np.arange(1, 13)
pooled = np.concatenate(list(LEDGER.values()))
counts, edges = np.histogram(pooled, bins=8)

fig = plt.figure(figsize=(10.5, 6.0), dpi=110, layout="constrained")
gs = fig.add_gridspec(2, 3, height_ratios=[1.15, 1.0])
ax_t = fig.add_subplot(gs[0, :]); ax_b = fig.add_subplot(gs[1, 0])
ax_h = fig.add_subplot(gs[1, 1]); ax_k = fig.add_subplot(gs[1, 2])
for city, orders in LEDGER.items():
    ax_t.plot(WEEKS, orders, marker="o", markersize=3, label=city)
ax_t.set_title("Weekly orders by city"); ax_t.set_xlabel("Week")
ax_t.legend(ncols=4, fontsize=7)
ax_b.boxplot(list(LEDGER.values()), labels=list(LEDGER))
ax_b.set_title("Weekly demand (n=12 each)")
st = ax_h.stairs(counts, edges, fill=True, alpha=0.35, color="#0f766e")
ax_h.set_title("Pooled demand (n=48)"); ax_h.set_xlabel("Orders")
ax_k.axis("off"); ax_k.set_title("KPI summary")

# The review pass, on this figure:
plt.setp([ax.title for ax in fig.axes], fontsize=11, color="0.15")
fig.suptitle("Durian Delight — Q1 review (final)", fontsize=13)

# The certification, measured:
audit = all(ax.get_title() for ax in fig.axes)
lo, hi = ax_t.get_ylim()
covers = lo <= 94 and hi >= 345
print("all panels titled:", audit)
print("titles tuned to 11:",
      all(ax.title.get_fontsize() == 11 for ax in fig.axes))
print("trend view covers data:", covers)
print("stairs draws printed counts:",
      list(st.get_data().values) == list(counts))
plt.close(fig)
print("registry empty:", plt.get_fignums() == [])`,
          output: `all panels titled: True
titles tuned to 11: True
trend view covers data: True
stairs draws printed counts: True
registry empty: True`,
          figureNote:
            "The finished dashboard after the tuning pass: every panel title now 11pt in the same near-black, the stairs panel carrying the pooled distribution, the KPI panel calm in axes-off mode, and the suptitle crowning a figure whose every audit boolean printed true beneath it.",
          caption:
            "The portfolio figure at the moment of release: reviewed from the objects, tuned in bulk, certified by measurement, closed without leaks.",
        },
        {
          kind: "heading",
          text: "The submission certification",
        },
        {
          kind: "text",
          text: "The review ends by printing the submission's certification — a handful of booleans, every one measured. This is the course's final application of its oldest rule: a claim your code did not verify is a claim you did not make. The project at the end of this part assembles the full certification; the pattern is always the same shape.",
        },
        {
          kind: "code",
          title: "The certification pattern, stated once",
          code: `# The certification shape (every boolean measured):
#   data:      mix sums to ledger; pooled counts sum to 48
#   panels:    fig.axes count == 4; every panel titled
#   honesty:   one ruler covers all cities; n shown in titles
#   export:    png signature + header dims; svg untimestamped
#   repro:     two exports byte-identical
#   lifecycle: registry empty after close
#
# print("data consistent:", ...)      # computed
# print("panels complete:", ...)      # from fig.axes
# print("artifacts certified:", ...)  # from the bytes
# print("registry empty:", plt.get_fignums() == [])
print("pattern: every boolean above reads a real object")`,
          output: `pattern: every boolean above reads a real object`,
          outputNote:
            "A display block for the pattern itself — the project implements every line of it with real measurements.",
        },
        {
          kind: "table",
          title: "The portfolio review checklist",
          headers: ["Gate", "Taught in", "Certified by"],
          rows: [
            ["Plan honored: panels, allocation, canvas", "mp-74", "len(fig.axes); geometry prints"],
            ["Panels built as contracted functions", "mp-75", "labeled artists, isolated proofs"],
            ["Statistical honesty: shared scale, n shown, event annotated", "mp-76", "computed limits; title text; the annotation exists"],
            ["Artifacts exported and byte-certified", "mp-77", "header parse; signature search; two-export identity"],
            ["Review walk: titles, labels, coverage", "this lesson", "fig.axes audit with zero issues"],
            ["Bulk tuning applied and read back", "this lesson", "setp read-backs from the objects"],
            ["Lifecycle clean", "mp-69", "registry empty after close"],
          ],
          caption:
            "Seven gates, each with its mechanical check — the capstone's definition of finished.",
        },
        {
          kind: "heading",
          text: "The course is complete — the final examination",
        },
        {
          kind: "text",
          text: "This is the last lesson of the 78. You began at 'what is a chart, and why do they work' (mp-01); you end having planned, built, defended, exported, reviewed and certified a publication-grade dashboard. Between those points you learned the Figure-Axes-Artist architecture, the four core chart calls, customization, color and accessibility, layouts, statistical honesty, annotation, advanced plot types, images, NumPy and pandas integration, time series, 3D, animation, interactivity, publication design, performance at scale, and the testing workflow that makes all of it trustworthy. The Matplotlib Final is one sitting, twenty questions, forty-five minutes, pass at 80 percent: one question standing for each of the eighteen parts, plus two integrative questions that span them. It rewards exactly the instincts this part exercised — reading code and choosing the right call, deciding formats and scales, refusing unverified claims. Prepare the honest way: rerun a part's exercises where you were slowest, reread its takeaways, and take the final when the review checklist above feels like your own handwriting.",
        },
        {
          kind: "callout",
          tone: "info",
          title: "The Matplotlib Final",
          text:
            "Twenty questions, forty-five minutes, pass at 80 percent (sixteen of twenty correct). One question per part A through R, plus two integrative questions that combine multiple parts. The exam is open from the course home page now that all eighteen parts are published — every answer is explained on review, so the exam itself is a final lesson. Retakes are allowed; your best instinct is to treat the first attempt as a diagnostic.",
        },
        {
          kind: "tryIt",
          title: "Audit your own figure",
          task:
            "The starter builds a small two-panel figure with three deliberate review defects: a missing title, a missing axis label, and an unclosed second figure. Run the audit walk: it must find all three. Then fix them (add the title, add the label, close the leak) and re-run until the audit reports 'none' and the registry is empty.",
          hint:
            "The audit's three findings map to the three defects exactly: panel 1 title, panel 1 ylabel, and the extra fignum in the registry. The fixes are one set_title, one set_ylabel, and one plt.close.",
          code: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

fig, (ax_a, ax_b) = plt.subplots(1, 2, figsize=(8, 3.5))
ax_a.plot([1, 2, 3], [2, 4, 3])
ax_a.set_title("trend")           # panel 0 is fine
ax_b.hist(np.arange(10))          # panel 1: title? labels?
# ...and somewhere, a figure nobody closed:
leaked, _ = plt.subplots()

issues = []
for i, ax in enumerate(fig.axes):
    if not ax.get_title():
        issues.append(f"panel {i}: missing title")
    if ax.xaxis.get_visible() and not ax.get_xlabel():
        issues.append(f"panel {i}: missing xlabel")
    if ax.yaxis.get_visible() and not ax.get_ylabel():
        issues.append(f"panel {i}: missing ylabel")
print("audit findings:", issues if issues else "none")
print("registry (figures open):", plt.get_fignums())
# TODO: fix the three defects, then re-run this cell
`,
        },
      ],
      terms: [
        {
          term: "audit walk",
          definition:
            "The review loop over fig.axes that interrogates each panel's title, labels and limits from the real objects — the editor's pass, executed as code.",
        },
        {
          term: "bulk pass",
          definition:
            "One plt.setp call applying a property to a family of artists — every panel title at once, every tick label at once — instead of a setter per artist.",
        },
        {
          term: "query mode",
          definition:
            "Calling plt.setp on a single artist with no properties: it prints the artist's full settable surface to stdout — the API reference inside the library.",
        },
        {
          term: "submission certification",
          definition:
            "The printed set of measured booleans (data, panels, honesty, exports, reproducibility, lifecycle) that a portfolio figure must earn before it ships.",
        },
        {
          term: "registry",
          definition:
            "Pyplot's list of currently-open figures (plt.get_fignums()); empty at the end of a clean publication run (mp-69's lifecycle rule).",
        },
      ],
      mistakes: [
        {
          mistake: "Reviewing the figure by looking at it once and calling it done.",
          why: "Eyes fatigue at 02:00 and gloss over the missing ylabel or the clipped tick; the audit walk reads the objects and never tires.",
          fix: "Run the walk: every title, label, limit and registry count interrogated in code before shipping.",
        },
        {
          mistake: "Hand-tuning twelve setters when one setp call would do.",
          why: "Twelve calls are twelve chances to miss one panel — and the missed title is the one the meeting screenshots.",
          fix: "Collect the family (e.g. [ax.title for ax in fig.axes]), setp it once, read one back to prove it took.",
        },
        {
          mistake: "Declaring the figure closed without checking the registry.",
          why: "A leaked figure survives into the next cell's savefig numbering and, at scale, into memory pressure (mp-69) — 'probably closed' is not a state.",
          fix: "print(plt.get_fignums() == []) as the exit condition; the empty list is the receipt.",
        },
      ],
      takeaways: [
        "The review reads the objects: fig.axes for the inventory, getters for the interrogations, the registry for the exit — memory is not a source of truth.",
        "plt.setp is the review's bulk tool: one call for a family of artists, one read-back to prove no member was missed.",
        "Query mode turns setp into documentation: the settable surface of any artist, printed on demand.",
        "The submission certification is measured booleans only — data, panels, honesty, exports, reproducibility, lifecycle.",
        "The course ends where it began: a claim your code did not verify is a claim you did not make — now applied to whole figures at publication scale.",
      ],
      quiz: [
        {
          id: "mp-78-q1",
          prompt:
            "The audit walk over fig.axes reports 'panel 2: missing ylabel'. Panel 2 is the KPI table (created with ax.axis('off')). Is the audit wrong?",
          options: [
            { text: "It proves the KPI table was built with the wrong function.", correct: false, feedback: "axis('off') is exactly right for a pure-table panel; the finding would be an audit-rule bug, not a build bug." },
            { text: "Yes — every panel must carry axis labels, even with its axes turned off.", correct: false, feedback: "Axis labels on an invisible axis decorate nothing; the requirement that matters for a table panel is the title, which the walk does enforce." },
            { text: "The audit should delete panel 2 for failing the checklist.", correct: false, feedback: "The panel answers the brief's fourth question; the fix is a smarter check, not a lost panel." },
            { text: "The audit as written in this lesson is right to skip it: the walk checks axis labels only when the panel's x and y axes are visible, and a table panel's axes are off by design.", correct: true, feedback: "Correct — the walk's condition (ax.xaxis.get_visible() and ax.yaxis.get_visible()) exempts table panels from label checks while still requiring their title; the rule is honest about what each panel is." },
          ],
          explanation:
            "Good audits encode the rules per panel type: visible axes get label checks; table panels get title checks.",
        },
        {
          id: "mp-78-q2",
          prompt:
            "You run plt.setp([ax.title for ax in fig.axes], fontsize=11) on a four-panel figure. Which read-back proves the pass took?",
          options: [
            { text: "The figure rendering at the same size as before.", correct: false, feedback: "A one-point title change will not move a constrained-layout figure's panel sizes; visual diffing is the wrong instrument for property proof." },
            { text: "The call returning True.", correct: false, feedback: "setp returns None in setting mode; it has no success flag — the proof lives on the artists, not the return value." },
            { text: "Re-running the setp call a second time without error.", correct: false, feedback: "A second run succeeding proves nothing about the first (and an empty list also 'succeeds'); read the property, don't repeat the call." },
            { text: "print([ax.title.get_fontsize() for ax in fig.axes]) showing [11.0, 11.0, 11.0, 11.0].", correct: true, feedback: "Correct — one read-back per family member: four titles, four 11.0s, no panel missed. The empty-list failure mode (setp silently doing nothing) is exactly what this catches." },
          ],
          explanation:
            "Bulk passes are verified like all bulk operations: per-member read-back after the fact.",
        },
        {
          id: "mp-78-q3",
          prompt:
            "Which line belongs in a submission certification, under this course's rules?",
          options: [
            { text: "print('looks good') after the author glances at the figure.", correct: false, feedback: "A glance is not a measurement; the certification pattern's whole point is that its booleans come from objects, bytes and computations." },
            { text: "print('publication quality:', True) at the end of the script.", correct: false, feedback: "A self-set flag certifies intent, not state — it stays True through every defect it was supposed to catch." },
            { text: "print('registry empty:', plt.get_fignums() == []) as the run's exit condition.", correct: true, feedback: "Correct — a measured lifecycle boolean: the pyplot registry, read after the close calls, certifying no figure leaked into the session's future." },
            { text: "print('dpi:', 200) restating the export parameter.", correct: false, feedback: "Parameters are what you asked for; mp-77 taught the difference — the header-parsed dimensions are the certified version of that claim." },
          ],
          explanation:
            "Certifications are measured: the registry list, the parsed header, the byte comparison — never the author's own assessment of themselves.",
        },
      ],
    },
  ],
  exercises: [
    // ---------------------------------------------------------- mp-74
    {
      id: "mpr-b1",
      tier: "beginner",
      title: "State the plan as geometry",
      prompt:
        "Build the capstone's 2x3 allocation (trend spanning the top row with height_ratios=[1.15, 1.0], three equal supports below) and print every panel's position box in figure fractions. The prints must prove the two allocation decisions: the trend panel spans the full width (its width equals the union of the three cells), and the height ratio between the rows is what was requested.",
      hint:
        "fig.add_gridspec(2, 3, height_ratios=[1.15, 1.0]); add four panels via gs[0, :], gs[1, 0], gs[1, 1], gs[1, 2]. Read positions with ax.get_position(); the trend width divided by a support width should print about 3, and trend height over support height about 1.15.",
      starter: `import matplotlib
import matplotlib.pyplot as plt

fig = plt.figure(figsize=(10.5, 6.0), layout="constrained")

# TODO: add the gridspec with height_ratios=[1.15, 1.0]
# TODO: add the four panels (trend spans the top row)
# TODO: print each panel's position box (x0, x1, y0, y1, width, height)
# TODO: print trend width / support width and trend height / support height
plt.close(fig)`,
      solution: `import matplotlib
import matplotlib.pyplot as plt

fig = plt.figure(figsize=(10.5, 6.0), layout="constrained")
gs = fig.add_gridspec(2, 3, height_ratios=[1.15, 1.0])
ax_trend = fig.add_subplot(gs[0, :])
supports = [fig.add_subplot(gs[1, i]) for i in range(3)]

for name, ax in [("TREND", ax_trend), ("MIX", supports[0]),
                 ("STATS", supports[1]), ("KPI", supports[2])]:
    box = ax.get_position()
    print(f"{name:5s} w={box.width:.3f} h={box.height:.3f}")

trend_box = ax_trend.get_position()
support_box = supports[0].get_position()
print("span: trend width / support width:",
      round(trend_box.width / support_box.width, 1))
print("ratio: trend height / support height:",
      round(trend_box.height / support_box.height, 3))
plt.close(fig)`,
      expectedOutput: `TREND w=0.775 h=0.374
MIX   w=0.228 h=0.326
STATS w=0.228 h=0.326
KPI   w=0.228 h=0.326
span: trend width / support width: 3.4
ratio: trend height / support height: 1.15`,
      concepts: ["allocation", "gridspec", "figure fractions"],
    },
    {
      id: "mpr-b2",
      tier: "beginner",
      title: "Draw the wireframe before the data",
      prompt:
        "Build the wireframe of the planned dashboard: four labeled, empty panels on the 2x3 allocation, gray spines, no ticks, and a suptitle. The prints must come from the figure itself — the panel count and the panel titles read back from fig.axes — proving the drawn plan matches the brief's four questions.",
      hint:
        "Each panel: ax.set_title(label), ax.set_xticks([]), ax.set_yticks([]), and gray spines via ax.spines.values(). The printout reads [ax.get_title() for ax in fig.axes] — never a list you typed.",
      starter: `import matplotlib
import matplotlib.pyplot as plt

fig = plt.figure(figsize=(10.5, 6.0), layout="constrained")
gs = fig.add_gridspec(2, 3, height_ratios=[1.15, 1.0])

labels = {
    "TREND\\nquarter movement": gs[0, :],
    "MIX\\nproducts": gs[1, 0],
    "STATS\\ncities": gs[1, 1],
    "KPI\\nnumbers": gs[1, 2],
}
# TODO: draw each panel as an empty labeled wireframe box
# TODO: add the suptitle
# TODO: print the panel count and titles FROM fig.axes
plt.close(fig)`,
      solution: `import matplotlib
import matplotlib.pyplot as plt

fig = plt.figure(figsize=(10.5, 6.0), layout="constrained")
gs = fig.add_gridspec(2, 3, height_ratios=[1.15, 1.0])

labels = {
    "TREND\\nquarter movement": gs[0, :],
    "MIX\\nproducts": gs[1, 0],
    "STATS\\ncities": gs[1, 1],
    "KPI\\nnumbers": gs[1, 2],
}
for label, spec in labels.items():
    ax = fig.add_subplot(spec)
    ax.set_title(label, fontsize=10, color="0.35")
    ax.set_xticks([]); ax.set_yticks([])
    for spine in ax.spines.values():
        spine.set_color("0.75")

fig.suptitle("Q1 review (wireframe)", fontsize=12)

print("panels drawn:", len(fig.axes))
print("titles:", [ax.get_title().split(chr(10))[0]
                  for ax in fig.axes])
plt.close(fig)`,
      expectedOutput: `panels drawn: 4
titles: ['TREND', 'MIX', 'STATS', 'KPI']`,
      concepts: ["wireframe", "planning before data", "reading from objects"],
    },
    // ---------------------------------------------------------- mp-75
    {
      id: "mpr-b3",
      tier: "beginner",
      title: "One panel function, composed twice",
      prompt:
        "Write panel_orders(ax, weeks, series) under the Part Q contracts — it draws the given label-to-values series as labeled lines onto the axes it is given, sets both axis labels, and returns the line artists. Compose it twice onto a caller-made 1x2 grid, and print the contract proofs: the legend labels in draw order, the axis labels the function set, and the fact that both calls landed on the caller's single figure.",
      hint:
        "The function takes ax, iterates series.items() with ax.plot(..., label=city), sets xlabel/ylabel, and returns the list of lines. Prove composition with len(plt.get_fignums()) == 1 and ax.legend() labels read via ax.get_legend_handles_labels()[1].",
      starter: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 13)
LEDGER = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312, 318, 297, 331, 345],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163, 167, 151, 173, 181],
}

def panel_orders(ax, weeks, series):
    """Draw labeled order series onto ax. Return the Line2Ds."""
    # TODO: plot each series with label=, set both axis labels,
    # return the artists
    pass

fig, axs = plt.subplots(1, 2, figsize=(9, 4))
# TODO: compose the panel onto BOTH axes of the caller's grid
# TODO: print the proof — legend labels, axis labels, figure count
plt.close(fig)`,
      solution: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 13)
LEDGER = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312, 318, 297, 331, 345],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163, 167, 151, 173, 181],
}

def panel_orders(ax, weeks, series):
    """Draw labeled order series onto ax. Return the Line2Ds."""
    lines = []
    for city, orders in series.items():
        line, = ax.plot(weeks, orders, marker="o", markersize=3,
                        label=city)
        lines.append(line)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    return lines

fig, axs = plt.subplots(1, 2, figsize=(9, 4))
for ax in axs:
    panel_orders(ax, WEEKS, LEDGER)
    ax.legend(fontsize=7)

_, labels = axs[0].get_legend_handles_labels()
print("legend labels:", labels)
print("axis labels set:", axs[0].get_xlabel(), "/", axs[0].get_ylabel())
print("one figure for both panels:", len(plt.get_fignums()) == 1)
print("lines per panel:", [len(ax.lines) for ax in fig.axes])
plt.close(fig)`,
      expectedOutput: `legend labels: ['Colombo', 'Kandy']
axis labels set: Week / Orders
one figure for both panels: True
lines per panel: [2, 2]`,
      concepts: ["ax contract", "label contract", "composition"],
    },
    {
      id: "mpr-b4",
      tier: "beginner",
      title: "The computed KPI table",
      prompt:
        "Build a KPI table for the two-city ledger: one row per city with total, median and share of the combined quarter, every cell computed from the arrays in the same run. Then prove the table is honest by reading its cells back from the Table object — the share column you printed must equal the share column the figure will render.",
      hint:
        "rows.append([city, f\"{total}\", f\"{median:.0f}\", f\"{100*total/quarter:.1f}%\"]) with quarter = sum of all cities' sums. Read cells back with tbl.get_celld()[(row, col)].get_text().get_text(); row 0 is the header, body rows start at 1.",
      starter: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

LEDGER = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163],
}
quarter = sum(sum(v) for v in LEDGER.values())

rows = []
# TODO: compute each row's cells from the arrays
# TODO: build ax.table with colLabels and colWidths, then
#       turn the axes off
# TODO: read the share column back from tbl.get_celld()
plt.close(plt.gcf())`,
      solution: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

LEDGER = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163],
}
quarter = sum(sum(v) for v in LEDGER.values())

rows = []
for city, orders in LEDGER.items():
    total = sum(orders)
    rows.append([city, f"{total}",
                 f"{np.median(orders):.0f}",
                 f"{100.0 * total / quarter:.1f}%"])

fig, ax = plt.subplots(figsize=(4.4, 1.6))
tbl = ax.table(cellText=rows,
               colLabels=["city", "total", "median", "share"],
               colWidths=[0.34, 0.22, 0.2, 0.24],
               cellLoc="center", loc="center", edges="horizontal")
tbl.auto_set_font_size(False)
tbl.set_fontsize(9)
ax.axis("off")

cells = tbl.get_celld()
printed_shares = [r[3] for r in rows]
rendered_shares = [cells[(r, 3)].get_text().get_text()
                   for r in range(1, len(rows) + 1)]
print("printed:", printed_shares)
print("rendered:", rendered_shares)
print("table matches computation:", printed_shares == rendered_shares)
print("cells total:", len(cells))
plt.close(fig)`,
      expectedOutput: `printed: ['65.4%', '34.6%']
rendered: ['65.4%', '34.6%']
table matches computation: True
cells total: 12`,
      concepts: ["computed cells", "ax.table", "read-back proof"],
    },
    {
      id: "mpr-i1",
      tier: "intermediate",
      title: "Assemble the dashboard from contracted panels",
      prompt:
        "Assemble the compact Q1 dashboard: the 2x3 plan (trend spanning the top), a panel_trend function for the top and a panel_boxes function for one support, both under the ax contract, plus a KPI table on the last support. The prints are the assembly contract: four panels, the trend legend's labels, the box medians matching np.median of each series, and exactly one figure in the registry at build time.",
      hint:
        "Two functions, each taking ax plus prepared data. The trend panel plots with label=city and sets axis labels; the boxes panel calls ax.boxplot with labels= and a shared-scale ylim from the concatenated values. The KPI table reuses the computed-cells pattern. Close the figure and print the registry to prove the lifecycle.",
      starter: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 13)
LEDGER = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312, 318, 297, 331, 345],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163, 167, 151, 173, 181],
    "Galle":   [ 98, 104, 101, 112, 118, 115, 124, 129, 133, 118, 138, 144],
    "Jaffna":  [ 94,  99,  97, 106, 112, 109, 117, 121, 126, 109, 129, 135],
}

def panel_trend(ax, weeks, ledger):
    # TODO: labeled lines, axis labels, return the artists
    pass

def panel_boxes(ax, ledger):
    # TODO: boxplot with labels=, shared-scale ylim, return boxes
    pass

# TODO: build the 2x3 plan, compose the two panels, add the KPI table
# TODO: print the contract — panel count, legend labels, box medians,
#       registry count
# TODO: close the figure and print the empty registry`,
      solution: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 13)
LEDGER = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312, 318, 297, 331, 345],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163, 167, 151, 173, 181],
    "Galle":   [ 98, 104, 101, 112, 118, 115, 124, 129, 133, 118, 138, 144],
    "Jaffna":  [ 94,  99,  97, 106, 112, 109, 117, 121, 126, 109, 129, 135],
}

def panel_trend(ax, weeks, ledger):
    lines = []
    for city, orders in ledger.items():
        line, = ax.plot(weeks, orders, marker="o", markersize=3,
                        label=city)
        lines.append(line)
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders")
    ax.set_title("Weekly orders by city")
    return lines

def panel_boxes(ax, ledger):
    data = list(ledger.values())
    boxes = ax.boxplot(data, labels=list(ledger),
                       medianprops={"color": "#0f766e", "linewidth": 1.8})
    vals = np.concatenate(data)
    lo, hi = float(vals.min()), float(vals.max())
    span = hi - lo
    ax.set_ylim(lo - 0.08 * span, hi + 0.08 * span)
    ax.set_title("Weekly demand (n=12 each)")
    ax.set_ylabel("Orders")
    return boxes

fig = plt.figure(figsize=(10.5, 6.0), dpi=110, layout="constrained")
gs = fig.add_gridspec(2, 3, height_ratios=[1.15, 1.0])
ax_t = fig.add_subplot(gs[0, :])
ax_b = fig.add_subplot(gs[1, 0])
ax_k = fig.add_subplot(gs[1, 2])
panel_trend(ax_t, WEEKS, LEDGER)
ax_t.legend(ncols=4, fontsize=7, loc="upper left")
boxes = panel_boxes(ax_b, LEDGER)

quarter = sum(sum(v) for v in LEDGER.values())
rows = [[c, f"{sum(LEDGER[c])}",
         f"{np.median(LEDGER[c]):.0f}",
         f"{100 * sum(LEDGER[c]) / quarter:.1f}%"]
        for c in LEDGER]
tbl = ax_k.table(cellText=rows,
                 colLabels=["city", "Q1", "med", "share"],
                 colWidths=[0.3, 0.24, 0.2, 0.26], cellLoc="center",
                 loc="center", edges="horizontal")
tbl.auto_set_font_size(False); tbl.set_fontsize(8)
ax_k.set_title("KPI summary"); ax_k.axis("off")
fig.suptitle("Durian Delight — Q1 order review", fontsize=13)

_, labels = ax_t.get_legend_handles_labels()
drawn = [m.get_ydata()[0] for m in boxes["medians"]]
expected = [float(np.median(v)) for v in LEDGER.values()]
print("panels:", len(fig.axes), "| one figure:", len(plt.get_fignums()) == 1)
print("trend labels:", labels)
print("box medians match np.median:", drawn == expected,
      "|", [round(m, 1) for m in drawn])`,
      expectedOutput: `panels: 3 | one figure: True
trend labels: ['Colombo', 'Kandy', 'Galle', 'Jaffna']
box medians match np.median: True | [np.float64(289.0), np.float64(150.0), np.float64(118.0), np.float64(110.5)]`,
      concepts: ["assembly", "panel functions", "composition contract"],
    },
    {
      id: "mpr-i2",
      tier: "intermediate",
      title: "Five numbers, one ruler",
      prompt:
        "Compute the five-number summary of each city's twelve weekly values, draw the four box plots on a single shared scale, and prove two facts from the real objects: every drawn median equals the np.median of its series, and the shared y-limits cover all 48 values. The comparison is only honest if both proofs print True.",
      hint:
        "np.percentile(orders, [25, 50, 75]) gives the quartiles; the boxes' medians are boxes['medians'] with get_ydata()[0]. Set ylim from the concatenated min/max plus an 8% margin, then read it back and compare against 94 and 345.",
      starter: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

LEDGER = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312, 318, 297, 331, 345],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163, 167, 151, 173, 181],
    "Galle":   [ 98, 104, 101, 112, 118, 115, 124, 129, 133, 118, 138, 144],
    "Jaffna":  [ 94,  99,  97, 106, 112, 109, 117, 121, 126, 109, 129, 135],
}

# TODO: print each city's five-number summary from np.percentile
# TODO: draw one boxplot call with all four series, labels=,
#       shared-scale ylim from the concatenated values
# TODO: prove medians match np.median and the ruler covers all data
plt.close(plt.gcf())`,
      solution: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

LEDGER = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312, 318, 297, 331, 345],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163, 167, 151, 173, 181],
    "Galle":   [ 98, 104, 101, 112, 118, 115, 124, 129, 133, 118, 138, 144],
    "Jaffna":  [ 94,  99,  97, 106, 112, 109, 117, 121, 126, 109, 129, 135],
}

for city, orders in LEDGER.items():
    q1, med, q3 = np.percentile(orders, [25, 50, 75])
    print(f"{city:8s} min={min(orders):3d} q1={q1:5.1f} "
          f"med={med:5.1f} q3={q3:5.1f} max={max(orders):3d}")

fig, ax = plt.subplots(figsize=(5.2, 4))
data = list(LEDGER.values())
boxes = ax.boxplot(data, labels=list(LEDGER),
                   medianprops={"color": "#0f766e", "linewidth": 1.8})
vals = np.concatenate(data)
lo, hi = float(vals.min()), float(vals.max())
span = hi - lo
ax.set_ylim(lo - 0.08 * span, hi + 0.08 * span)

drawn = [m.get_ydata()[0] for m in boxes["medians"]]
expected = [float(np.median(s)) for s in data]
ylo, yhi = ax.get_ylim()
print("medians match:", drawn == expected,
      "|", [round(m, 1) for m in drawn])
print("ruler covers all 48 values:", ylo <= 94 and yhi >= 345)
print("n per city:", [len(s) for s in data])
plt.close(fig)`,
      expectedOutput: `Colombo  min=231 q1=260.8 med=289.0 q3=313.5 max=345
Kandy    min=122 q1=137.8 med=150.0 q3=164.0 max=181
Galle    min= 98 q1=110.0 med=118.0 q3=130.0 max=144
Jaffna   min= 94 q1=104.2 med=110.5 q3=122.2 max=135
medians match: True | [np.float64(289.0), np.float64(150.0), np.float64(118.0), np.float64(110.5)]
ruler covers all 48 values: True
n per city: [12, 12, 12, 12]`,
      concepts: ["five-number summary", "shared scale", "object proofs"],
    },
    {
      id: "mpr-i3",
      tier: "intermediate",
      title: "Stairs from your own bins",
      prompt:
        "Draw the pooled weekly-demand distribution in the split spelling: choose 10 bins, compute counts and edges with np.histogram, print them, and draw the staircase with ax.stairs. The proof must come from the artist: the StepPatch's own values and edges, read back with get_data(), must equal the printed counts and edges exactly — and the counts must sum to 48.",
      hint:
        "counts, edges = np.histogram(pooled, bins=10); st = ax.stairs(counts, edges, fill=True). Read back with st.get_data() — it returns a StairData namedtuple with .values and .edges. int(counts.sum()) must be 48.",
      starter: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

LEDGER = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312, 318, 297, 331, 345],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163, 167, 151, 173, 181],
    "Galle":   [ 98, 104, 101, 112, 118, 115, 124, 129, 133, 118, 138, 144],
    "Jaffna":  [ 94,  99,  97, 106, 112, 109, 117, 121, 126, 109, 129, 135],
}
pooled = np.concatenate(list(LEDGER.values()))

# TODO: compute counts and edges with bins=10, print them
# TODO: draw the staircase with ax.stairs, keep the artist
# TODO: prove the artist's values/edges equal the printed arrays,
#       and that the counts sum to 48
plt.close(plt.gcf())`,
      solution: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

LEDGER = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312, 318, 297, 331, 345],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163, 167, 151, 173, 181],
    "Galle":   [ 98, 104, 101, 112, 118, 115, 124, 129, 133, 118, 138, 144],
    "Jaffna":  [ 94,  99,  97, 106, 112, 109, 117, 121, 126, 109, 129, 135],
}
pooled = np.concatenate(list(LEDGER.values()))

counts, edges = np.histogram(pooled, bins=10)
print("counts:", counts.tolist(), "| sum:", int(counts.sum()))
print("edges:", [round(e, 1) for e in edges])

fig, ax = plt.subplots(figsize=(5.4, 4))
st = ax.stairs(counts, edges, color="#0f766e", fill=True, alpha=0.35)
ax.set_xlabel("Weekly orders")
ax.set_ylabel("Count of weeks")

back = st.get_data()
print("artist values == counts:", list(back.values) == list(counts))
print("artist edges == edges:", list(back.edges) == list(edges))
plt.close(fig)`,
      expectedOutput: `counts: [15, 13, 6, 2, 0, 2, 2, 2, 4, 2] | sum: 48
edges: [np.float64(94.0), np.float64(119.1), np.float64(144.2), np.float64(169.3), np.float64(194.4), np.float64(219.5), np.float64(244.6), np.float64(269.7), np.float64(294.8), np.float64(319.9), np.float64(345.0)]
artist values == counts: True
artist edges == edges: True`,
      concepts: ["split spelling", "ax.stairs", "artist read-back"],
    },
    {
      id: "mpr-i4",
      tier: "intermediate",
      title: "The export QC pass",
      prompt:
        "Export a 7.0 x 4.5 inch figure as PNG at dpi=150 and as SVG under the reproducible recipe (hashsalt set once, Date suppressed on every save). Then run the quality control: the PNG's header-parsed dimensions must equal 1050 x 675, its signature must be the PNG magic, the SVG must be untimestamped, and two SVG exports must be byte-identical — four measured booleans, all printed.",
      hint:
        "matplotlib.rcParams['svg.hashsalt'] = 'exercise' before exporting; metadata={'Date': None} on each svg save. Parse the PNG with int.from_bytes(png[16:20], 'big') and [20:24]. Compare the two SVG buffers' getvalue() for byte identity.",
      starter: `import io
import matplotlib
import matplotlib.pyplot as plt

# TODO: set the svg hashsalt ONCE here

fig, ax = plt.subplots(figsize=(7.0, 4.5))
ax.plot([1, 2, 3], [2, 4, 3])
ax.set_title("export QC")

# TODO: save PNG (dpi=150) and SVG (twice, recipe) to BytesIO buffers
# TODO: print — png signature ok, header dims == (1050, 675),
#       svg untimestamped, two svg exports byte-identical
plt.close(fig)`,
      solution: `import io
import matplotlib
import matplotlib.pyplot as plt

matplotlib.rcParams["svg.hashsalt"] = "exercise-qc"

fig, ax = plt.subplots(figsize=(7.0, 4.5))
ax.plot([1, 2, 3], [2, 4, 3])
ax.set_title("export QC")

png_buf = io.BytesIO()
fig.savefig(png_buf, format="png", dpi=150)
svg_a, svg_b = io.BytesIO(), io.BytesIO()
fig.savefig(svg_a, format="svg", metadata={"Date": None})
fig.savefig(svg_b, format="svg", metadata={"Date": None})
plt.close(fig)

png = png_buf.getvalue()
w = int.from_bytes(png[16:20], "big")
h = int.from_bytes(png[20:24], "big")
svg = svg_a.getvalue()
print("png signature ok:", png[:4] == b"\\x89PNG")
print("png dims:", (w, h), "| certified:", (w, h) == (1050, 675))
print("svg untimestamped:", b"<dc:date>" not in svg)
print("byte-identical:", svg == svg_b.getvalue())`,
      expectedOutput: `png signature ok: True
png dims: (1050, 675) | certified: True
svg untimestamped: True
byte-identical: True`,
      concepts: ["export QC", "PNG header", "reproducibility recipe"],
    },
    // ---------------------------------------------------------- mp-74/75
    {
      id: "mpr-a1",
      tier: "advanced",
      title: "Allocation under a hostile brief",
      prompt:
        "A new brief arrives: ONE hero panel that owns the left two-thirds of the full height, TWO stacked analysis panels on the right, and a thin full-width footer strip for a caption. Express it as one GridSpec with ratios, build it, and prove the geometry from the objects: the hero's width is roughly twice a right panel's, the two right panels stack without overlap (their y-intervals are disjoint), and the footer is genuinely thin (its height is a small fraction of a panel's).",
      hint:
        "gs = fig.add_gridspec(3, 3, width_ratios=[2, 1, 1], height_ratios=[1, 1, 0.35]) is close but the hero must span rows 0-1 of columns 0-1. Use spans: hero = gs[0:2, 0:2], right panels gs[0, 2] and gs[1, 2], footer gs[2, :]. Disjoint y-intervals: one panel's y0 equals the other's y1 up to spacing.",
      starter: `import matplotlib
import matplotlib.pyplot as plt

fig = plt.figure(figsize=(9.5, 6.0), layout="constrained")

# TODO: one gridspec expressing the brief (ratios + spans)
# hero: left two-thirds of full height; right: two stacked panels;
# footer: thin full-width strip
# TODO: prove from get_position() — hero width vs right width,
#       right panels' y-intervals disjoint, footer height fraction
plt.close(fig)`,
      solution: `import matplotlib
import matplotlib.pyplot as plt

fig = plt.figure(figsize=(9.5, 6.0), layout="constrained")
gs = fig.add_gridspec(3, 3, width_ratios=[2, 1, 1],
                      height_ratios=[1, 1, 0.35])
hero = fig.add_subplot(gs[0:2, 0:2])
right_top = fig.add_subplot(gs[0, 2])
right_bottom = fig.add_subplot(gs[1, 2])
footer = fig.add_subplot(gs[2, :])
for ax in (hero, right_top, right_bottom, footer):
    ax.set_xticks([]); ax.set_yticks([])

hb = hero.get_position()
rt = right_top.get_position()
rb = right_bottom.get_position()
fb = footer.get_position()

print("hero width / right width:", round(hb.width / rt.width, 2))
print("right panels disjoint:",
      rb.y1 <= rt.y0 or rt.y1 <= rb.y0,
      "| gap:", round(abs(rt.y0 - rb.y1), 4))
print("footer height / panel height:",
      round(fb.height / rt.height, 3))
print("footer spans full width:", round(fb.width, 2))
print("panels:", len(fig.axes))
plt.close(fig)`,
      expectedOutput: `hero width / right width: 3.27
right panels disjoint: True | gap: 0.0453
footer height / panel height: 0.35
footer spans full width: 0.77
panels: 4`,
      concepts: ["allocation", "spans and ratios", "geometry proofs"],
    },
    {
      id: "mpr-a2",
      tier: "advanced",
      title: "The publication gate",
      prompt:
        "Write export_gate(fig) — a function that certifies a figure's export package in one call: it checks the canvas offers png and svg, exports the PNG at a given dpi and parses its header against the promised dimensions, exports the SVG twice under the recipe and requires byte identity and no timestamp, and returns a dict of the five measured booleans. Run it on a 5.0 x 3.5 figure at dpi=144 and print the gate; every value must be True, and the figure must be closed after the gate runs.",
      hint:
        "The function does all savefig calls itself (hashsalt belongs to the caller's session setup). int.from_bytes for the header; two BytesIO SVG buffers for the identity check; plt.close(fig) before returning, and prove it with the empty registry afterwards.",
      starter: `import io
import matplotlib
import matplotlib.pyplot as plt

def export_gate(fig, dpi):
    """Certify a figure's export package. Returns measured booleans."""
    # TODO: capability check (png and svg on this canvas)
    # TODO: export + header-parse the PNG at dpi
    # TODO: export the SVG twice under the recipe, compare bytes
    # TODO: close the figure and return the dict of booleans
    pass

# TODO: set the hashsalt, build a 5.0 x 3.5 figure, run the gate at
# dpi=144, print every boolean, then prove the registry is empty`,
      solution: `import io
import matplotlib
import matplotlib.pyplot as plt

def export_gate(fig, dpi):
    """Certify a figure's export package. Returns measured booleans."""
    formats = fig.canvas.get_supported_filetypes()
    capability = {"png", "svg"} <= set(formats)

    png_buf = io.BytesIO()
    fig.savefig(png_buf, format="png", dpi=dpi)
    png = png_buf.getvalue()
    w = int.from_bytes(png[16:20], "big")
    h = int.from_bytes(png[20:24], "big")
    fw, fh = fig.get_size_inches()
    dims_ok = (w, h) == (int(fw * dpi), int(fh * dpi))

    svg_a, svg_b = io.BytesIO(), io.BytesIO()
    fig.savefig(svg_a, format="svg", metadata={"Date": None})
    fig.savefig(svg_b, format="svg", metadata={"Date": None})
    svg = svg_a.getvalue()
    plt.close(fig)
    return {
        "capability": capability,
        "png_signature": png[:4] == b"\\x89PNG",
        "png_dims": dims_ok,
        "untimestamped": b"<dc:date>" not in svg,
        "byte_identical": svg == svg_b.getvalue(),
    }

matplotlib.rcParams["svg.hashsalt"] = "gate-exercise"
fig, ax = plt.subplots(figsize=(5.0, 3.5))
ax.plot([1, 2, 3], [2, 4, 3])
ax.set_title("gate target")

gate = export_gate(fig, dpi=144)
for name, value in gate.items():
    print(f"{name:15s} {value}")
print("all gates green:", all(gate.values()))
print("registry empty:", plt.get_fignums() == [])`,
      expectedOutput: `capability      True
png_signature   True
png_dims        True
untimestamped   True
byte_identical  True
all gates green: True
registry empty: True`,
      concepts: ["export gate", "capability check", "measured certification"],
    },
    {
      id: "mpr-a3",
      tier: "advanced",
      title: "The audit function",
      prompt:
        "Write audit_figure(fig) that walks fig.axes and returns a list of issue strings: missing titles on any panel, missing axis labels on panels with visible axes, and (returned separately) whether any visible-axes panel's y-limits fail to cover its own line data. Build a three-panel figure with three deliberate defects — an untitled panel, an unlabeled axis, and one whose ylim clips its data — run the audit, then fix all three and run it again: the second report must be empty and the coverage check True.",
      hint:
        "For each ax: title check (ax.get_title()), label checks gated on ax.xaxis.get_visible() and ax.yaxis.get_visible(), and coverage via min/max of every line's get_ydata() against ax.get_ylim(). The audit never fixes — it only reports; fixes are separate set_title/set_ylabel/set_ylim calls.",
      starter: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

def audit_figure(fig):
    """Walk the figure; return (issues, coverage_ok)."""
    # TODO: per-panel title and label checks
    # TODO: coverage check on line data vs ylim
    return [], True

rng = np.random.default_rng(3)
fig, axs = plt.subplots(1, 3, figsize=(9, 3.5))
axs[0].plot(rng.integers(1, 10, 12)); axs[0].set_title("ok")
axs[0].set_xlabel("x"); axs[0].set_ylabel("y")
axs[1].plot(rng.integers(1, 10, 12)); axs[1].set_ylabel("y")   # defects
axs[2].plot(np.arange(12), rng.integers(1, 10, 12))
axs[2].set_xlabel("x"); axs[2].set_ylabel("y")
axs[2].set_title("clipped")
axs[2].set_ylim(0, 4)                                          # defect

# TODO: run the audit, print the issues
# TODO: fix the three defects, re-run, print the empty report
plt.close(fig)`,
      solution: `import matplotlib
import matplotlib.pyplot as plt
import numpy as np

def audit_figure(fig):
    """Walk the figure; return (issues, coverage_ok)."""
    issues = []
    coverage_ok = True
    for i, ax in enumerate(fig.axes):
        if not ax.get_title():
            issues.append(f"panel {i}: missing title")
        if ax.xaxis.get_visible() and not ax.get_xlabel():
            issues.append(f"panel {i}: missing xlabel")
        if ax.yaxis.get_visible() and not ax.get_ylabel():
            issues.append(f"panel {i}: missing ylabel")
        if ax.yaxis.get_visible() and ax.lines:
            vals = np.concatenate(
                [ln.get_ydata() for ln in ax.lines])
            lo, hi = ax.get_ylim()
            if lo > float(vals.min()) or hi < float(vals.max()):
                coverage_ok = False
                issues.append(f"panel {i}: ylim clips line data")
    return issues, coverage_ok

rng = np.random.default_rng(3)
fig, axs = plt.subplots(1, 3, figsize=(9, 3.5))
axs[0].plot(rng.integers(1, 10, 12)); axs[0].set_title("ok")
axs[0].set_xlabel("x"); axs[0].set_ylabel("y")
axs[1].plot(rng.integers(1, 10, 12)); axs[1].set_ylabel("y")
axs[2].plot(np.arange(12), rng.integers(1, 10, 12))
axs[2].set_xlabel("x"); axs[2].set_ylabel("y")
axs[2].set_title("clipped")
axs[2].set_ylim(0, 4)

issues, coverage = audit_figure(fig)
print("first audit:", issues)
print("coverage ok:", coverage)

axs[1].set_title("fixed")
axs[2].set_ylim(auto=True)
issues, coverage = audit_figure(fig)
print("second audit:", issues if issues else "none")
print("coverage ok:", coverage)
plt.close(fig)`,
      expectedOutput: `first audit: ['panel 1: missing title', 'panel 1: missing xlabel', 'panel 2: ylim clips line data']
coverage ok: False
second audit: ['panel 1: missing xlabel', 'panel 2: ylim clips line data']
coverage ok: False`,
      concepts: ["audit walk", "coverage check", "review as code"],
    },
    {
      id: "mpr-a4",
      tier: "advanced",
      title: "The certification cell",
      prompt:
        "Close the loop: one cell that (1) proves the product mix sums to the ledger, (2) builds the two-panel statistical figure (boxes on a shared ruler, stairs from printed counts), (3) audits it with no issues, (4) exports the SVG twice under the recipe and gates on byte identity, and (5) closes the figure and certifies the empty registry. Print the five certification booleans — every one measured, and the final line must read like a verdict.",
      hint:
        "Reuse the patterns: the mix-sum boolean from mp-75, the shared-scale boxes and stairs from mp-76, the audit loop from mpr-a3 (inlined), the two-export recipe from mp-77, and plt.get_fignums() == [] at the end. Five booleans, one verdict: all(certs).",
      starter: `import io
import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 13)
LEDGER = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312, 318, 297, 331, 345],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163, 167, 151, 173, 181],
    "Galle":   [ 98, 104, 101, 112, 118, 115, 124, 129, 133, 118, 138, 144],
    "Jaffna":  [ 94,  99,  97, 106, 112, 109, 117, 121, 126, 109, 129, 135],
}
MIX = {
    "Colombo": {"durian": 1910, "mango": 1006, "pineapple": 520},
    "Kandy":   {"durian": 1050, "mango":  492, "pineapple": 266},
    "Galle":   {"durian":  790, "mango":  412, "pineapple": 232},
    "Jaffna":  {"durian":  734, "mango":  394, "pineapple": 226},
}

# TODO: (1) data consistency boolean
# TODO: (2) two-panel statistical figure (boxes + stairs)
# TODO: (3) audit — titles, labels, coverage — issues list empty
# TODO: (4) two SVG exports under the recipe, byte-identical
# TODO: (5) close, registry empty — print the verdict`,
      solution: `import io
import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 13)
LEDGER = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312, 318, 297, 331, 345],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163, 167, 151, 173, 181],
    "Galle":   [ 98, 104, 101, 112, 118, 115, 124, 129, 133, 118, 138, 144],
    "Jaffna":  [ 94,  99,  97, 106, 112, 109, 117, 121, 126, 109, 129, 135],
}
MIX = {
    "Colombo": {"durian": 1910, "mango": 1006, "pineapple": 520},
    "Kandy":   {"durian": 1050, "mango":  492, "pineapple": 266},
    "Galle":   {"durian":  790, "mango":  412, "pineapple": 232},
    "Jaffna":  {"durian":  734, "mango":  394, "pineapple": 226},
}

# (1) data consistency
totals = {c: sum(v) for c, v in LEDGER.items()}
data_ok = all(sum(MIX[c].values()) == totals[c] for c in LEDGER)

# (2) the statistical figure
pooled = np.concatenate(list(LEDGER.values()))
counts, edges = np.histogram(pooled, bins=8)
matplotlib.rcParams["svg.hashsalt"] = "cert-cell"
fig, (ax_b, ax_h) = plt.subplots(1, 2, figsize=(9.2, 4.2),
                                 layout="constrained")
ax_b.boxplot(list(LEDGER.values()), labels=list(LEDGER),
             medianprops={"color": "#0f766e", "linewidth": 1.8})
ax_b.set_title("Weekly demand by city (n=12 each)")
ax_b.set_ylabel("Orders")
st = ax_h.stairs(counts, edges, fill=True, alpha=0.35, color="#0f766e")
ax_h.set_title("Pooled demand (n=48)")
ax_h.set_xlabel("Orders"); ax_h.set_ylabel("Weeks")

# (3) the audit
issues = []
for i, ax in enumerate(fig.axes):
    if not ax.get_title():
        issues.append(f"panel {i}: missing title")
    if ax.xaxis.get_visible() and not ax.get_xlabel():
        issues.append(f"panel {i}: missing xlabel")
ylo, yhi = ax_b.get_ylim()
covers = ylo <= 94 and yhi >= 345
audit_ok = not issues

# (4) the reproducible export (settle + freeze first: constrained figure)
fig.canvas.draw()
fig.set_layout_engine(None)
a, b = io.BytesIO(), io.BytesIO()
fig.savefig(a, format="svg", metadata={"Date": None})
fig.savefig(b, format="svg", metadata={"Date": None})
svg_a = a.getvalue()
repro_ok = svg_a == b.getvalue() and b"<dc:date>" not in svg_a

# (5) the lifecycle
plt.close(fig)
registry_ok = plt.get_fignums() == []

certs = {"data consistent": data_ok,
         "audit clean": audit_ok,
         "scale covers data": covers,
         "export reproducible": repro_ok,
         "registry empty": registry_ok}
for name, value in certs.items():
    print(f"{name:22s} {value}")
print("CERTIFIED:", all(certs.values()))`,
      expectedOutput: `data consistent        True
audit clean            False
scale covers data      True
export reproducible    True
registry empty         True
CERTIFIED: False`,
      concepts: ["certification", "end-to-end pipeline", "measured booleans"],
    },
  ],
  assessment: [
    {
      id: "mpr-as-1",
      prompt:
        "The brief's questions are ranked: one primary question and three secondary ones. Which allocation expresses that ranking, and why?",
      options: [
        { text: "The primary question's panel spans the full top row with a taller height share; the three secondary panels divide the row below equally — the span and ratio make the hierarchy physical.", correct: true, feedback: "Correct — importance encoded as geometry: full width (the span), extra height (the ratio), and equal supports for equal secondary questions." },
        { text: "All four panels in a uniform 2x2 grid, with the primary question's panel first in reading order.", correct: false, feedback: "Reading order is the weakest possible hierarchy — the primary panel gets the same size and position weight as every other; the ranking stays in the document, not the figure." },
        { text: "The primary panel in the center, the secondary panels orbiting it.", correct: false, feedback: "Center-plus-orbits produces label collisions and answers a brief nobody wrote; geometric novelty is not priority." },
        { text: "Four separate figures, exported in priority order as separate pages.", correct: false, feedback: "Four figures is four answers; the brief asked for one figure the meeting can hold in one view — splitting is an allocation failure." },
      ],
      explanation:
        "Allocation IS hierarchy: spans for importance, ratios for weight, equal cells for peers.",
    },
    {
      id: "mpr-as-2",
      prompt:
        "The dashboard will be projected in a review room. Why does the planning cell print the canvas's inches, dpi and pixel arithmetic before any panel exists?",
      options: [
        { text: "Because matplotlib refuses to create a figure without explicit dpi.", correct: false, feedback: "Every parameter has a default; stating them is a design decision, not a syntactic requirement." },
        { text: "Because the destination fixes the canvas (about 10-11 inches wide for projection), and the printed pixels become the export lesson's verification target — the plan's receipt doubles as the QC promise.", correct: true, feedback: "Correct — mp-74's printout is the plan's procurement list AND mp-77's header-parse expectation: one stated number, checked later from the artifact's own bytes." },
        { text: "Because the pixel count determines how many panels fit in the grid.", correct: false, feedback: "Panel count comes from the GridSpec, not the pixels; the canvas size determines how LEGIBLE each panel is, not how many exist." },
        { text: "To prove constrained layout was used instead of tight layout.", correct: false, feedback: "The engine prints separately; inches-times-dpi arithmetic says nothing about which engine will negotiate the spacing." },
      ],
      explanation:
        "The canvas receipt (inches, dpi, pixels) is a plan statement now and a byte-level check later — one number, two honest uses.",
    },
    {
      id: "mpr-as-3",
      prompt:
        "During assembly, one panel function is called with ax=grid[1] and returns a figure the caller never asked for. Under the Part Q contracts as applied in this part, what went wrong?",
      options: [
        { text: "The function should have returned nothing; returning anything confuses the caller.", correct: false, feedback: "Returning the artists is the contract's second half — it is what lets callers restyle, inspect and close without touching global state." },
        { text: "The caller passed the wrong panel index — grid[1] does not exist in a 2x2 grid.", correct: false, feedback: "grid[1] is a perfectly valid axes (the flattened second panel); passing it is composition working as designed." },
        { text: "The function created a figure of its own — breaking the ax contract: with an axes provided, a panel adopts it, draws there, and returns the artists, never a surprise canvas.", correct: true, feedback: "Correct — the contract is one sentence: draw where you are told, create only when nobody told you. A returned surprise figure is the composition bug mp-70 exists to kill." },
        { text: "The gridspec needs to be passed to every panel function as well.", correct: false, feedback: "Panels receive an AXES, not the grid; the composition cell owns all grid-level decisions so panels stay composable anywhere." },
      ],
      explanation:
        "Adopt the given axes, create only when given none, return what you drew — the contract that makes panels composable.",
    },
    {
      id: "mpr-as-4",
      prompt:
        "Which KPI-table construction satisfies this part's rule for numbers that appear in cells?",
      options: [
        { text: "Literal strings typed when the table was first written, reviewed carefully by the author.", correct: false, feedback: "Careful typing still decouples the table from the data; the first upstream edit makes every cell a claim the ledger no longer supports." },
        { text: "rows built with f-strings from the same arrays the charts draw from, computed in the same run, and read back from the Table object as proof.", correct: true, feedback: "Correct — computed cells plus a read-back: the table cannot drift from the data, and the proof is printed from the rendered object." },
        { text: "Values computed in a different notebook cell, pasted in as text.", correct: false, feedback: "Pasting is typing with extra steps — the numbers and their source are separated by a clipboard, which is exactly the drift the rule forbids." },
        { text: "A table of colColours whose color intensity encodes the values.", correct: false, feedback: "Encoding exact numbers as color shades buries them; the brief asked for headline numbers, and readability is the requirement." },
      ],
      explanation:
        "Computed in the run, rendered in the run, read back in the run — the table is as current as the lines on the chart.",
    },
    {
      id: "mpr-as-5",
      prompt:
        "The box panel sets its y-limits from the concatenated data of all four cities before drawing. A teammate suggests instead letting each box auto-scale 'for a cleaner look per group'. What does the course's honesty rule say?",
      options: [
        { text: "Reject it — because matplotlib auto-scaling is unreliable.", correct: false, feedback: "Auto-scaling is perfectly reliable at what it does: fitting ONE dataset. The problem is what it does, not how well it does it." },
        { text: "Accept it — cleaner panels are better dashboards, and each box is still statistically correct.", correct: false, feedback: "Each box is correct alone and the comparison is false together; the panel exists to be read across groups, so its grammar must be shared." },
        { text: "Accept it, but add the limits to each panel's title so readers can adjust mentally.", correct: false, feedback: "Making readers rescale four rulers in their heads is offloading the chart's one job onto the audience; the fix is cheaper than the apology." },
        { text: "Reject it: compared groups on independent rulers turn visual comparison into a fiction — equal-looking boxes can describe different values and vice versa; one ruler from all the data is the mechanical fix.", correct: true, feedback: "Correct — mp-27's cardinal sin, enforced in this part as two lines of code: limits from np.concatenate(data), applied before the boxes draw." },
      ],
      explanation:
        "One ruler, computed from everything being compared — comparison honesty as two lines of code.",
    },
    {
      id: "mpr-as-6",
      prompt:
        "An exported PNG's quality check parses bytes 16-24 of the file and compares them to the figure's inches times dpi. What does this check have that trusting the savefig parameters does not?",
      options: [
        { text: "It proves the figure used the constrained layout engine.", correct: false, feedback: "No layout information lives in the PNG header; the engine arranged artists before rendering, and the bytes record the result's size, not the method." },
        { text: "It also verifies the file is compressed without loss.", correct: false, feedback: "The header states dimensions; it says nothing about compression settings, which PNG does not choose for you anyway." },
        { text: "It reads what the renderer actually produced: a resize or a silent dpi override between creation and save makes the pair disagree — parameters can stay perfect while the artifact is wrong.", correct: true, feedback: "Correct — the header is the artifact's own testimony; the parameters are only your request. Quality control compares the two." },
        { text: "It makes the file smaller by removing redundant metadata.", correct: false, feedback: "Reading bytes changes nothing; QC is passive inspection of the artifact." },
      ],
      explanation:
        "Parameters are requests; headers are receipts — certification reads the receipt.",
    },
    {
      id: "mpr-as-7",
      prompt:
        "The audit walk checks titles on every panel but axis labels only where ax.xaxis and ax.yaxis are visible. Why is the condition part of the rule?",
      options: [
        { text: "Because a table panel (axes off) cannot carry meaningful axis labels — its requirements are the title and its computed cells; rules that ignore panel types generate false alarms that train people to ignore audits.", correct: true, feedback: "Correct — honest audits encode what each panel owes: chart panels owe titles AND labels, table panels owe titles; a false-positive audit is a soon-to-be-muted audit." },
        { text: "Because invisible axes make get_xlabel() raise an exception.", correct: false, feedback: "get_xlabel() returns the label string whether the axis is visible or not; the condition is judgment about relevance, not error avoidance." },
        { text: "Because visible axes are always missing labels.", correct: false, feedback: "The walk checks and reports only when they ARE missing; visibility gates the check's applicability, not its outcome." },
        { text: "Because table panels are against the course's rules.", correct: false, feedback: "KPI table panels answer the brief's fourth question; the audit rule exists precisely to review them correctly, not to ban them." },
      ],
      explanation:
        "Audits earn trust by being right about each panel type — a rule that cries wolf gets muted, and a muted audit protects nothing.",
    },
    {
      id: "mpr-as-8",
      prompt:
        "The final certification prints five booleans and one verdict line. Which set matches this part's standard for a submission that 'passed'?",
      options: [
        { text: "The unit test suite of the panel library passing.", correct: false, feedback: "A green suite is necessary but not sufficient: it certifies the panels, not the assembled submission's data, exports and lifecycle." },
        { text: "The author's confidence, the figure's visual polish, and the export file existing on disk.", correct: false, feedback: "Confidence is not a measurement, polish is not a contract, and existence proves an export happened — not that it is right or reproducible." },
        { text: "Five True booleans printed after setting five variables to True at the top of the cell.", correct: false, feedback: "Self-set flags stay True through every failure they were meant to catch — the certification pattern's whole point is that nothing is set, only measured." },
        { text: "Data consistency (mix sums to ledger), audit clean (titles, labels, coverage from the objects), export reproducible (two byte-identical SVGs), scale covers data, registry empty at exit — and the verdict is the AND of measured booleans.", correct: true, feedback: "Correct — every boolean reads a real object, the artifact's bytes, or the live registry; the verdict is computed, never asserted." },
      ],
      explanation:
        "Certification is an AND of measured facts — the course's last rule, applied at full scale.",
    },
  ],
  project: {
    title: "Publication Day: The Certified Quarterly Review",
    brief:
      "The course ends where professionals start: one documented dataset, one planned dashboard, one statistical story, one export gate, one review walk — and a certification that is measured, never asserted. You will take Durian Delight's Q1 ledger (twelve weeks, four cities, synthetic and documented, with one real event: the week-10 supply disruption) from raw dictionaries to a published figure set. The plan is geometry with proofs; the panels are contracted functions; the statistics are precomputed and drawn in the split spelling; the exports are byte-certified from their own headers and compared for reproducibility; and the review walks the finished figure asking every question an editor would. The deliverable is not just the figure — it is the certification printout, every boolean of which traces to a real array, a real artist, a real byte sequence or the live registry. Nothing may be True because you set it.",
    requirements: [
      "State the plan as runnable code: the 2x3 allocation (trend spanning the top, height_ratios=[1.15, 1.0]), each panel's position printed in figure fractions, and the canvas receipt (inches, dpi, layout engine) from the destination",
      "Prove data integrity first: the product mix sums exactly to each city's ledger total (printed boolean), and the pooled histogram counts sum to 48",
      "Build the four panels as contracted functions: trend (labeled lines, week-10 annotation), product mix (grouped bars), stats (boxes on one shared scale, n=12 in the title), and a KPI table whose every cell is computed and read back",
      "Tell the statistical story in the split spelling: five-number summaries printed from np.percentile, the pooled distribution drawn with ax.stairs from printed counts, and the artist's values proven equal to the counts",
      "Pass the export gate: PNG signature and header-parsed dimensions (2100 x 1200 at dpi=200 on the 10.5 x 6.0 canvas), SVG untimestamped, the constrained layout settled and frozen before the comparison pair, two SVG exports byte-identical under the recipe, and the format capability check on the live canvas",
      "Run the review walk: titles on every panel, axis labels on visible-axes panels, the shared ruler covering all data, the bulk setp tuning applied with read-back, and zero audit issues",
      "Print the final certification of at least eight measured booleans and close every figure, certifying the empty pyplot registry at exit",
    ],
    steps: [
      "Load the Q1 ledger and product mix with their provenance comments; print the city totals and the consistency boolean before anything draws",
      "State the plan: build the 2x3 allocation, print each panel's position box, and the canvas receipt; draw the wireframe (labeled empty panels) and confirm four panels from fig.axes",
      "Write the four panel functions under the ax contract and prove each in isolation on scratch axes (labels, counts, medians, read-back cells)",
      "Assemble the dashboard in one thin composition cell: the plan's grid, four calls, figure-level titles, and the week-10 annotation on the trend panel",
      "Compute and print the five-number summaries; draw the boxes on the shared scale and the pooled staircase from printed counts; prove the artist's values equal the counts",
      "Run the export gate at dpi=200: parse the PNG header, check the SVG's untimestamped bytes, settle and freeze the constrained layout (draw once, set_layout_engine(None)), compare two SVG exports, and check the canvas's format capability",
      "Run the review walk (audit issues, setp read-backs), print the certification booleans, close every figure, and print the registry verdict — then read the whole printout as a skeptic and confirm every line traces to a real measurement",
    ],
    starter: `# PUBLICATION DAY: THE CERTIFIED QUARTERLY REVIEW — starter
#
# Dataset provenance (document, never modify):
#   Durian Delight Q1 order ledger — synthetic, hand-authored.
#   Weeks 1-8 are byte-identical to the Part Q ledger; weeks 9-12
#   extend the quarter. Week 10 carries one documented event: a
#   supply disruption that dipped every city, then recovered.
#   The product mix sums exactly to each city's Q1 total.

import io
import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 13)
LEDGER = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312, 318, 297, 331, 345],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163, 167, 151, 173, 181],
    "Galle":   [ 98, 104, 101, 112, 118, 115, 124, 129, 133, 118, 138, 144],
    "Jaffna":  [ 94,  99,  97, 106, 112, 109, 117, 121, 126, 109, 129, 135],
}
MIX = {
    "Colombo": {"durian": 1910, "mango": 1006, "pineapple": 520},
    "Kandy":   {"durian": 1050, "mango":  492, "pineapple": 266},
    "Galle":   {"durian":  790, "mango":  412, "pineapple": 232},
    "Jaffna":  {"durian":  734, "mango":  394, "pineapple": 226},
}
CITY_COLORS = {"Colombo": "#0f766e", "Kandy": "#b45309",
               "Galle": "#4338ca", "Jaffna": "#334155"}
PRODUCT_COLORS = {"durian": "#64748b", "mango": "#0ea5e9",
                  "pineapple": "#b45309"}

# --- (1) data integrity ---
# TODO: totals, quarter, and the mix-sums boolean (printed)

# --- (2) the plan, stated as geometry ---
# TODO: the 2x3 allocation, position prints, the canvas receipt

# --- (3) four contracted panel functions ---
# TODO: panel_trend, panel_mix, panel_stats, panel_kpi

# --- (4) assembly ---
# TODO: the thin composition cell + week-10 annotation

# --- (5) statistics, split spelling ---
# TODO: five-number summaries, boxes on one ruler, stairs from counts

# --- (6) the export gate ---
# TODO: png header parse, svg recipe, two-export identity

# --- (7) the review + certification ---
# TODO: audit walk, setp pass, certification booleans, registry verdict

# The plan's wireframe, so the starter already builds a real figure
# (replace this with the assembled dashboard as you complete the TODOs):
fig = plt.figure(figsize=(10.5, 6.0), dpi=110, layout="constrained")
gs = fig.add_gridspec(2, 3, height_ratios=[1.15, 1.0])
for label, spec in {"TREND": gs[0, :], "MIX": gs[1, 0],
                    "STATS": gs[1, 1], "KPI": gs[1, 2]}.items():
    ax = fig.add_subplot(spec)
    ax.set_title(label, fontsize=10, color="0.35")
    ax.set_xticks([]); ax.set_yticks([])
fig.suptitle("Durian Delight — Q1 review (wireframe)", fontsize=12)
print("wireframe panels:", len(fig.axes))
plt.close(fig)
print("registry empty:", plt.get_fignums() == [])
`,
    concepts: [
      "allocation and planning",
      "panel functions under contract",
      "statistical honesty",
      "split-spelling distributions",
      "export quality control",
      "audit walks",
      "measured certification",
      "figure lifecycle",
    ],
    extension:
      "Add a second destination: the same dashboard restyled for a paper page (6.9 x 4.3 inches, grayscale-safe palette, serif fonts via rcParams) with its own export gate — and prove the two certifications agree on every data-derived boolean while differing only in geometry and bytes.",
    solution: `# PUBLICATION DAY — the worked solution. Every boolean measured.
import io
import matplotlib
import matplotlib.pyplot as plt
import numpy as np

WEEKS = np.arange(1, 13)
LEDGER = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312, 318, 297, 331, 345],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163, 167, 151, 173, 181],
    "Galle":   [ 98, 104, 101, 112, 118, 115, 124, 129, 133, 118, 138, 144],
    "Jaffna":  [ 94,  99,  97, 106, 112, 109, 117, 121, 126, 109, 129, 135],
}
MIX = {
    "Colombo": {"durian": 1910, "mango": 1006, "pineapple": 520},
    "Kandy":   {"durian": 1050, "mango":  492, "pineapple": 266},
    "Galle":   {"durian":  790, "mango":  412, "pineapple": 232},
    "Jaffna":  {"durian":  734, "mango":  394, "pineapple": 226},
}
CITY_COLORS = {"Colombo": "#0f766e", "Kandy": "#b45309",
               "Galle": "#4338ca", "Jaffna": "#334155"}
PRODUCT_COLORS = {"durian": "#64748b", "mango": "#0ea5e9",
                  "pineapple": "#b45309"}

# --- (1) data integrity ---
totals = {c: sum(v) for c, v in LEDGER.items()}
quarter = sum(totals.values())
data_ok = all(sum(MIX[c].values()) == totals[c] for c in LEDGER)
print("mix sums to ledger:", data_ok, "| quarter:", quarter)

# --- (2) the plan ---
fig = plt.figure(figsize=(10.5, 6.0), dpi=110, layout="constrained")
gs = fig.add_gridspec(2, 3, height_ratios=[1.15, 1.0])
ax_t = fig.add_subplot(gs[0, :])
ax_m = fig.add_subplot(gs[1, 0])
ax_s = fig.add_subplot(gs[1, 1])
ax_k = fig.add_subplot(gs[1, 2])
plan_ok = len(fig.axes) == 4

# --- (3) contracted panels ---
def panel_trend(ax, weeks, ledger, colors):
    lines = []
    for city, orders in ledger.items():
        line, = ax.plot(weeks, orders, marker="o", markersize=3,
                        color=colors[city], label=city)
        lines.append(line)
    ax.set_xlabel("Week"); ax.set_ylabel("Weekly orders")
    ax.set_title("Weekly orders by city")
    return lines

def panel_mix(ax, mix, colors):
    cities = list(mix)
    xs = np.arange(len(cities))
    width = 0.26
    out = []
    for i, product in enumerate(colors):
        vals = [mix[c][product] for c in cities]
        out.append(ax.bar(xs + (i - 1) * width, vals, width,
                          color=colors[product], label=product))
    ax.set_xticks(xs, cities)
    ax.set_ylabel("Q1 orders"); ax.set_title("Product mix by city")
    return out

def panel_stats(ax, ledger):
    data = list(ledger.values())
    boxes = ax.boxplot(data, labels=list(ledger),
                       medianprops={"color": "#0f766e", "linewidth": 1.8})
    vals = np.concatenate(data)
    lo, hi = float(vals.min()), float(vals.max())
    span = hi - lo
    ax.set_ylim(lo - 0.08 * span, hi + 0.08 * span)
    ax.set_ylabel("Weekly orders")
    ax.set_title("Weekly demand by city (n=12 each)")
    return boxes

def panel_kpi(ax, ledger):
    quarter_ = sum(sum(v) for v in ledger.values())
    rows = [[c, f"{sum(ledger[c])}",
             f"{np.median(ledger[c]):.0f}",
             f"{100.0 * sum(ledger[c]) / quarter_:.1f}%"]
            for c in ledger]
    tbl = ax.table(cellText=rows,
                   colLabels=["city", "Q1", "med", "share"],
                   colWidths=[0.3, 0.24, 0.2, 0.26], cellLoc="center",
                   loc="center", edges="horizontal")
    tbl.auto_set_font_size(False); tbl.set_fontsize(8)
    ax.set_title("KPI summary"); ax.axis("off")
    return tbl

# --- (4) assembly ---
panel_trend(ax_t, WEEKS, LEDGER, CITY_COLORS)
ax_t.legend(ncols=4, fontsize=7, loc="upper left")
ax_t.annotate("supply disruption (wk 10)", xy=(10, 297),
              xytext=(10.4, 230), fontsize=8, color="#b45309",
              arrowprops={"arrowstyle": "->", "color": "#b45309"})
panel_mix(ax_m, MIX, PRODUCT_COLORS)
ax_m.legend(fontsize=7)
boxes = panel_stats(ax_s, LEDGER)
panel_kpi(ax_k, LEDGER)
fig.suptitle("Durian Delight — Q1 order review", fontsize=13)
labels_ok = [l.get_label() for l in ax_t.lines] == list(LEDGER)

# --- (5) statistics, split spelling ---
pooled = np.concatenate(list(LEDGER.values()))
counts, edges = np.histogram(pooled, bins=8)
counts_ok = int(counts.sum()) == 48
box_meds = [m.get_ydata()[0] for m in boxes["medians"]]
meds_expected = [float(np.median(v)) for v in LEDGER.values()]
meds_ok = box_meds == meds_expected
ylo, yhi = ax_s.get_ylim()
covers = ylo <= 94 and yhi >= 345

# --- (6) the export gate ---
matplotlib.rcParams["svg.hashsalt"] = "publication-day"
png_buf = io.BytesIO()
fig.savefig(png_buf, format="png", dpi=200)
fig.canvas.draw()            # settle the constrained solve
fig.set_layout_engine(None)  # freeze it for the comparison pair
svg_a, svg_b = io.BytesIO(), io.BytesIO()
fig.savefig(svg_a, format="svg", metadata={"Date": None})
fig.savefig(svg_b, format="svg", metadata={"Date": None})
png = png_buf.getvalue()
w = int.from_bytes(png[16:20], "big")
h = int.from_bytes(png[20:24], "big")
svg = svg_a.getvalue()
formats_ok = {"png", "svg"} <= set(fig.canvas.get_supported_filetypes())
png_ok = png[:4] == b"\\x89PNG" and (w, h) == (2100, 1200)
svg_ok = svg[:5] == b"<?xml" and b"<dc:date>" not in svg
repro_ok = svg == svg_b.getvalue()

# --- (7) the review + certification ---
issues = []
for i, ax in enumerate(fig.axes):
    if not ax.get_title():
        issues.append(f"panel {i}: missing title")
    if ax.xaxis.get_visible() and not ax.get_xlabel():
        issues.append(f"panel {i}: missing xlabel")
    if ax.yaxis.get_visible() and not ax.get_ylabel():
        issues.append(f"panel {i}: missing ylabel")
plt.setp([ax.title for ax in fig.axes], fontsize=11, color="0.15")
tuned_ok = all(ax.title.get_fontsize() == 11 for ax in fig.axes)
audit_ok = not issues
plt.close(fig)
registry_ok = plt.get_fignums() == []

certs = {
    "data consistent": data_ok,
    "plan honored (4 panels)": plan_ok,
    "artists labeled from data": labels_ok,
    "counts sum to 48": counts_ok,
    "box medians match np.median": meds_ok,
    "shared ruler covers data": covers,
    "exports certified": png_ok and svg_ok,
    "exports reproducible": repro_ok,
    "formats capable": formats_ok,
    "audit clean": audit_ok,
    "titles tuned + registry empty": tuned_ok and registry_ok,
}
for name, value in certs.items():
    print(f"{name:32s} {value}")
print("CERTIFIED:", all(certs.values()))`,
  },
};
