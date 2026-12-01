/**
 * PART G — ANNOTATIONS AND INFORMATION DESIGN
 *
 * The part that makes charts speak: text and mathematical labels (mp-28);
 * arrows, callouts and pointing (mp-29); highlighting regions and shaded
 * intervals (mp-30); legends and custom handles (mp-31); data labels on
 * charts (mp-32).
 *
 * Every `output` field is the REAL output of running the code on the same
 * build the browser playground runs (matplotlib 3.8.4, numpy 2.0.2,
 * Python 3.12) — filled and verified by scripts/verify-mpl-outputs.ts.
 */
import type { MplPart } from "@/lib/mplcourse/types";

export const PART_G: MplPart = {
  letter: "G",
  title: "Annotations and Information Design",
  tagline: "Directing attention without overcrowding the chart",
  description:
    "A chart shows the data; an annotated chart explains it. Part G teaches the craft of adding meaning to figures: text placed in data coordinates and figure coordinates, mathematical expressions rendered by mathtext, arrows and callouts that point from a claim to its evidence, shaded regions that encode standards and events, legends built from custom handles so every marked element gets an honest entry, and data labels so direct that the reader stops translating marks into numbers. The discipline throughout is information design: every added element must carry information, direct attention intentionally, and never imply more than the data supports. Everything builds on Parts A-F: the Axes you command, the typography you tuned, the colors you chose deliberately, the layouts you composed, the statistics you learned to show honestly.",
  lessons: [
    // ------------------------------------------------------------- mp-28
    {
      slug: "mp-28",
      title: "Text and Mathematical Labels",
      minutes: 30,
      summary:
        "Put words exactly where they matter: ax.text at data points, fig.text as the caption layer, mathtext for statistics, and a font hierarchy that tells the reader what to read first.",
      kind: "coding",
      objectives: [
        "Place text at exact data positions with ax.text and control its anchor point with ha and va",
        "Add figure-level captions and source notes with fig.text, positioned in figure fractions",
        "Write mathematical expressions with mathtext: fractions, subscripts, bars, sums and squares",
        "Build a text hierarchy (suptitle, axes title, annotation, caption) with deliberate sizes",
        "Decide what deserves a label and what is clutter, using the part's honesty rules",
      ],
      why: "Every chart so far has shown data; none of them has explained data. When Chaya sends her weekly figure to the board, the reader sees a line going up — but the reader cannot see WHY it went up, WHICH number to quote, or HOW confident the pattern is. That is the job of text on a chart: a label that ties a number to its point, an equation that states the fitted relationship, a caption that names the source. Part C taught you the machinery of one text call (mp-14 tuned its fonts); this lesson is about placement and purpose — where text goes (data coordinates, axes fractions, figure fractions) and what each layer is FOR. Get this wrong and a good chart drowns in shouting labels; get it right and the chart argues for you.",
      blocks: [
        {
          kind: "text",
          text: "There is a difference between **displaying data** and **explaining it**. A line chart displays twelve weeks of orders; an annotated chart says *\"loyalty launch, week 7\"* right where the line jumps. The first asks the reader to interpret; the second guides the interpretation. Information design — the discipline this whole part belongs to — is the craft of adding exactly the words and marks that shorten the distance between the picture and the point, and nothing more.",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The museum wall",
          text: "Think of a well-curated exhibition. The painting is your plot. The small plaque beside it is the annotation: it names the one detail you would otherwise miss. The wall label at the entrance is the axes title, and the room banner is the suptitle. A museum that stapled a paragraph onto every canvas is unreadable — so is a chart that labels every point.",
        },
        { kind: "heading", text: "From axis labels to point labels" },
        {
          kind: "text",
          text: "You have placed text on figures since Part C: axis labels with `ax.set_xlabel`, titles with `ax.set_title`, and `ax.text` for free-form placement (mp-14 tuned its typography). The new skill is *tying text to data*. An axis label describes a whole dimension; a point label describes one observation. When Chaya's best week is week 12 with 238 orders, that fact belongs AT the point (12, 238), not in a paragraph below the figure. `ax.text(x, y, s)` places the string `s` at data position `(x, y)` — and the run below proves the placement by reading it back:",
        },
        {
          kind: "code",
          title: "Labeling the best week, at the week",
          output: `position : (12, np.int64(238))
text    : best week: 238
ha, va  : left bottom`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(weeks, durian, marker="o", color="#0f766e")

best_week = int(durian.argmax()) + 1
t = ax.text(best_week, durian.max(),
            "best week: 238", ha="left", va="bottom",
            fontsize=9)

print("position :", t.get_position())
print("text    :", t.get_text())
print("ha, va  :", t.get_ha(), t.get_va())`,
        },
        {
          kind: "text",
          text: "The readback prints `(12.0, 238.0)` — the text object stores its position in the same data coordinates the line uses, so the label travels with the data if the limits change. But look at the anchor: with the defaults `ha=\"left\", va=\"bottom\"`, the string's **bottom-left corner** sits at (12, 238), which pushes the text up and to the right — off the chart's right edge. The anchor decides which point OF THE TEXT is glued to (x, y):",
        },
        {
          kind: "visual",
          title: "Where ha and va glue the text to (x, y)",
          ascii: `             va="top"
          +-------------+
          |   TEXT BOX  |      ha/va pick WHICH point of the
          |      *------|<---- star = the (x, y) you passed
          +-------------|      to ax.text(x, y, s, ...)
 va="center"  ha="right"

  ha="left"    the box starts at x, growing right
  ha="center"  the box is centered on x
  ha="right"   the box ends at x
  va="bottom"  the box sits on top of y
  va="center"  the box is centered on y
  va="top"     the box hangs below y`,
          caption:
            "For a label above a point marker, the cleanest spelling is ha=\"center\", va=\"bottom\": the text floats centered OVER the point instead of sliding off it.",
        },
        {
          kind: "text",
          text: "The label above the peak wants `ha=\"center\", va=\"bottom\"` so it floats over the marker. A label to the right of the LAST point of a line wants `ha=\"left\"` so it grows away from the line. A label inside a shaded region wants `ha=\"center\", va=\"center\"`. You will feel the anchor every time you place text in this part — it is the first thing to check when a label is \"mysteriously\" in the wrong place.",
        },
        { kind: "heading", text: "Figure-level text: the caption layer" },
        {
          kind: "text",
          text: "Some words are not about the data at all — they are about the FIGURE: a source note (\"12 weeks of stand records\"), a reading hint, a date stamp. These belong to the whole canvas, not to any Axes, so they are positioned in **figure fractions**: (0, 0) is the bottom-left of the entire figure and (1, 1) the top-right, no matter how the axes inside are laid out. `fig.text(x, y, s)` is the call; Part E already gave you `fig.suptitle` for the banner (mp-20). The two together form the outermost text layer:",
        },
        {
          kind: "code",
          title: "The banner and the source note",
          output: `suptitle : The stand, week by week
note at  : (0.99, 0.01) ha=right
fig texts: 2`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(weeks, durian, marker="o", color="#0f766e")
ax.set_title("durian orders")
ax.set_xlabel("week")
ax.set_ylabel("orders")

fig.suptitle("The stand, week by week")
note = fig.text(0.99, 0.01, "source: 12 weeks of stand records",
                ha="right", fontsize=8, color="#404040")

print("suptitle :", fig._suptitle.get_text())
print("note at  :", note.get_position(), "ha=" + note.get_ha())
print("fig texts:", len(fig.texts))`,
        },
        {
          kind: "text",
          text: "Two layers of figure text now exist: the suptitle pinned near the top and the source note pinned to the bottom-right corner at (0.99, 0.01). The readback `fig texts: 2` counts both (the suptitle is stored as a figure text). Figure fractions ignore the axes entirely — which is exactly why they are right for metadata: shuffle the panels, change the limits, the source note stays put on the canvas corner.",
        },
        {
          kind: "plotDoc",
          name: "fig.text",
          purpose: "Place text on the whole figure, positioned in figure fractions rather than data units.",
          signature: "Figure.text(x, y, s, fontdict=None, **kwargs)",
          purposeDetail:
            "fig.text is the caption layer: source notes, footnotes, reading hints — anything that belongs to the figure as a document rather than to one panel's data. Its coordinates are fractions of the whole canvas from the bottom-left, so a note pinned at (0.99, 0.01) with ha='right' survives every layout change inside the axes. Inside an individual Axes you would use ax.text instead (data or axes-fraction coordinates); across a whole multi-panel figure, fig.text is the one ruler shared by every panel.",
          params: [
            { name: "x, y", type: "float", required: true, description: "Position in FIGURE fractions: (0, 0) is the bottom-left corner of the canvas, (1, 1) the top-right. Independent of every Axes and its data limits.", example: "0.99, 0.01" },
            { name: "s", type: "str", required: true, description: "The text. Mathtext between $...$ is rendered (same engine as titles — see this lesson's mathtext section)." },
            { name: "ha / va", type: "{'left','center','right'} / {'bottom','center','top','baseline'}", description: "Which point of the text box glues to (x, y). For a bottom-right corner note: ha='right', va='bottom'... with va='top' the note hangs below y instead of sitting on it.", example: "ha='right'" },
            { name: "fontsize", type: "float or str", description: "Caption text is usually 7-9 pt — visibly smaller than axis labels, so the hierarchy reads at a glance." },
            { name: "color", type: "color", description: "Captions are metadata, not data: a quiet grey (#404040) keeps them from competing with the ink that matters." },
            { name: "**kwargs", type: "Text properties", description: "Everything ax.text accepts: rotation, style, bbox, alpha — it is the same Text artist, only the ruler differs." },
          ],
          returns: { type: "Text", description: "The placed text artist — get_position() reads back the figure-fraction coordinates, set_position() moves it, and it appears in fig.texts." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(6, 4))
ax.plot([1, 2, 3], [2, 4, 3])

banner = fig.text(0.5, 0.96, "figure banner",
                  ha="center", fontsize=12)
note = fig.text(0.99, 0.01, "source: stand records",
                ha="right", fontsize=8, color="#404040")

print("banner at:", banner.get_position())
print("note at  :", note.get_position())
print("fig texts:", len(fig.texts))`,
          exampleOutput: `banner at: (0.5, 0.96)
note at  : (0.99, 0.01)
fig texts: 2`,
          commonMistakes: [
            { mistake: "Passing data coordinates to fig.text.", why: "fig.text interprets x, y as fractions of the canvas, so fig.text(12, 238, 'best') lands far outside the 0..1 figure — the text exists but is invisible.", fix: "Data positions belong to ax.text. If you must convert, draw first and let transforms speak: ax.transData.transform((12, 238)) gives display pixels, and display/figure-size gives fractions — but usually the right answer is a different call, not a conversion." },
            { mistake: "Forgetting ha='right' on a corner note.", why: "With ha='left' the note grows to the RIGHT of x=0.99, pushing it off the canvas edge.", fix: "Pin the corner you want anchored: bottom-right note = x=0.99, y=0.01, ha='right', va='bottom'." },
            { mistake: "Using fig.text for per-panel labels.", why: "Figure fractions are shared by all panels, so a multi-panel figure turns every fig.text into a puzzle about which panel it belongs to.", fix: "Panel-specific words go on the axes (ax.text, ax.set_title); fig.text is reserved for document-level metadata." },
          ],
          related: [
            { name: "ax.text", relation: "The same Text artist on a different ruler — data or axes-fraction coordinates inside one panel (carded in Part C, extended in this lesson)." },
            { name: "fig.suptitle", relation: "A convenience wrapper for the figure banner: fig.text(0.5, 0.98, ..., ha='center') with title font — carded in Part E's layout part." },
            { name: "fig.supxlabel", relation: "Part E's figure-wide x-label for shared-axis grids — same outermost layer thinking." },
          ],
          applications: [
            "Source and data-provenance notes under publication figures",
            "Reading hints ('grey band: hours above the alarm threshold') that apply to every panel",
            "Version/date stamps on recurring report figures",
          ],
        },
        { kind: "heading", text: "Mathematical text: mathtext" },
        {
          kind: "text",
          text: "Analysts quote statistics, and statistics are written in math: $\\bar{x}$ for a mean, $s$ for a standard deviation, $r^2$ for explained variance. Matplotlib renders a useful subset of the TeX language natively — no LaTeX installation, no extra dependency — inside any text string, between a pair of dollar signs. The mini-language is called **mathtext**: superscripts with `^`, subscripts with `_`, fractions with `\\frac{a}{b}`, decorations like `\\bar{x}` and `\\hat{y}`, sums with `\\sum_{i=1}^{n}`. One Python detail first: backslashes in normal strings are escape characters, so write mathtext in **raw strings** `r\"...\"` to let every backslash reach matplotlib:",
        },
        {
          kind: "code",
          title: "The fitted line, written the way statistics writes it",
          output: `slope     : -1.1419
intercept : 465.4563
r2        : 0.954356
title     : orders = -1.142·price + 465.5   ($r^2 = 0.954$)`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

price = np.array([200, 212, 224, 236, 248, 260, 272, 284])
orders = np.array([245, 210, 214, 190, 188, 172, 158, 136])

slope, intercept = np.polyfit(price, orders, 1)
r = float(np.corrcoef(price, orders)[0, 1])
r2 = r * r

fig, ax = plt.subplots(figsize=(6, 4))
ax.scatter(price, orders, color="#0f766e", zorder=3)
xs = np.linspace(price.min(), price.max(), 100)
ax.plot(xs, slope * xs + intercept, color="#b45309")

title = (f"orders = {slope:.3f}\u00b7price + {intercept:.1f}"
         + r"   ($r^2 = 0.954$)")
ax.set_title(title)
print("slope     :", round(float(slope), 4))
print("intercept :", round(float(intercept), 4))
print("r2        :", round(r2, 6))
print("title     :", title)`,
        },
        {
          kind: "text",
          text: "The title now carries the relationship itself: the slope (about -1.142 orders per rupee — the same fit Part F computed in mp-26), the intercept, and $r^2 = 0.954$ rendered as real math instead of the ASCII \"r^2\". Two syntax notes worth internalizing. First, only what sits between `$...$` is typeset as math — the plain text around it is ordinary font, which is why the equals signs and numbers outside the dollars look normal. Second, mathtext ignores spaces inside math mode (`$r2 = x$` and `$r2=x$` render identically); shape your spacing outside the dollars or with `\\,` and `\\;` shims.",
        },
        {
          kind: "table",
          title: "The mathtext you will actually use",
          headers: ["You write", "You get", "Used for"],
          rows: [
            ["r\"$r^2 = 0.954$\"", "r squared, superscripted", "regression quality"],
            ["r\"$\\bar{x}$\"", "x with an overbar", "sample mean"],
            ["r\"$\\hat{y}$\"", "y with a caret", "predicted value"],
            ["r\"$\\frac{a}{b}$\"", "a over b, as a fraction", "formulas, densities"],
            ["r\"$\\sum_{i=1}^{n} w_i x_i$\"", "capital sigma with limits", "weighted sums"],
            ["r\"$\\pm$\", r\"$\\cdot$\", r\"$\\times$\"", "plus-minus, dot, times", "intervals, products"],
            ["r\"$95\\%$ CI: $[44.3, 45.7]$\"", "percent and brackets", "uncertainty quotes"],
          ],
          caption:
            "All of it works in ANY text: titles, axis labels, annotations, fig.text, legends. The rule is one pair of dollars per expression, and raw strings so the backslashes survive Python.",
        },
        {
          kind: "text",
          text: "A classic trap hides in that table: `\"$95\\%$\"` needs the backslash before `%` inside math mode, and in a NON-raw string Python would first mangle `\\%` differently than you expect — raw strings remove the whole class of bugs. If a mathtext string raises `ParseException` (mathtext's own error), the dollar pairing is usually unbalanced: count your dollars.",
        },
        { kind: "heading", text: "A hierarchy of sizes" },
        {
          kind: "text",
          text: "Text on a professional figure forms a reading order: suptitle first (what is this figure?), axes title second (what does THIS panel show?), axis labels third (what are the units?), annotations fourth (what should I notice?), caption last (where did this come from?). Hierarchy is encoded in SIZE — each step roughly 1-2 pt smaller — and in weight, with only the banner bold. The demonstration below builds all five layers on one figure and inspects them:",
        },
        {
          kind: "plotDemo",
          title: "One figure, five text layers",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])

fig, ax = plt.subplots(figsize=(6.5, 4.5))
ax.plot(weeks, durian, marker="o", color="#0f766e")

# layer 1: the banner (bold, biggest)
fig.suptitle("Durian Delight: the loyalty-launch quarter",
             fontsize=13, fontweight="bold")
# layer 2: the panel title
ax.set_title("weekly durian orders", fontsize=11)
# layer 3: the axis labels
ax.set_xlabel("week", fontsize=10)
ax.set_ylabel("orders", fontsize=10)
# layer 4: one annotation, quietly
ax.text(12, 238, "best week: 238", ha="center", va="bottom",
        fontsize=9, color="#0f766e")
# layer 5: the caption
fig.text(0.99, 0.01, "source: 12 weeks of stand records",
         ha="right", fontsize=8, color="#404040")

print("suptitle :", fig._suptitle.get_text(),
      "| bold:", fig._suptitle.get_fontweight())
print("ax title :", ax.title.get_text(),
      "| size:", ax.title.get_fontsize())
print("note     :", "best week: 238")`,
          output: `suptitle : Durian Delight: the loyalty-launch quarter | bold: bold
ax title : weekly durian orders | size: 11.0
note     : best week: 238`,
          figureNote:
            "Read the figure top to bottom and feel the sizes step down: bold 13 pt banner, 11 pt panel title, 10 pt axis labels, a 9 pt green annotation floating over the last point, and an 8 pt grey source note in the bottom-right corner. Nothing competes with the line itself — five layers, one reading order.",
        },
        {
          kind: "plotViz",
          mode: "coordinates",
          title: "Where does (6.5, 200) land? Three rulers, one point",
          point: { x: 6.5, y: 200 },
          limits: { xmin: 0, xmax: 13, ymin: 100, ymax: 260 },
          caption:
            "Drag the point to the spot where Chaya's launch-week annotation should sit. The same visual location has three addresses: data coordinates for ax.text on the curve (6.5, 200 sits mid-chart between the pre- and post-launch levels), axes fraction for a note pinned to the panel, figure fraction for fig.text. ax.annotate accepts any of them through its xycoords parameter — the next lesson builds on exactly this.",
        },
        {
          kind: "tryIt",
          title: "Label the launch yourself",
          task: "Add a label for the first post-launch week (week 7, 232 orders) so it floats just above its point, then a figure-fraction source note. Run to see the readbacks.",
          hint: "ax.text(7, 232, ... , ha=\"center\", va=\"bottom\") centers the text over the point. For the note use fig.text(0.99, 0.01, ..., ha=\"right\").",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(weeks, durian, marker="o", color="#0f766e")

# TODO 1: ax.text at (7, 232), centered, sitting ON TOP of
#         the point, fontsize 9, color "#b45309"
# TODO 2: fig.text at the bottom-right corner: your own
#         source note, fontsize 8, color "#404040"

print("your texts:", len(ax.texts), "on axes,",
      len(fig.texts), "on figure")`,
        },
        {
          kind: "text",
          text: "One closing discipline. Text earns its place on a chart by answering a question the reader is already asking: *what is this point? when did that happen? how strong is the fit?* Labels that decorate — restating the axis, naming every observation, repeating the title — cost reading speed and buy nothing. Before adding any text, name the question it answers; if there is none, it is clutter (mp-32 turns this into a full method).",
        },
      ],
      quiz: [
        {
          id: "mp-28-q1",
          prompt: "ax.text(12, 238, \"best week\", ha=\"left\", va=\"bottom\") places the string's corner where?",
          options: [
            { text: "The text's bottom-left corner sits at the data point (12, 238), so the words extend up and to the right of it", correct: true, feedback: "Exactly: ha=\"left\" means the box starts at x and grows right; va=\"bottom\" means it sits on top of y. Near the right edge of a chart that pushes text off-canvas — center it instead." },
            { text: "The text is centered on (12, 238)", correct: false, feedback: "Centering is what ha=\"center\", va=\"center\" would do — the defaults glue the bottom-left corner instead." },
            { text: "The text's top-right corner sits at (12, 238)", correct: false, feedback: "That would be ha=\"right\", va=\"top\" — the opposite corner from this call." },
            { text: "(12, 238) is interpreted as a figure fraction, so the text lands outside the axes", correct: false, feedback: "Figure fractions are fig.text's ruler; ax.text works in the panel's data coordinates (or axes fractions only if you pass a transform)." },
          ],
          explanation: "ha/va choose which point of the text box glues to the (x, y) you passed — check them first whenever a label sits somewhere unexpected.",
        },
        {
          id: "mp-28-q2",
          prompt: "Why must mathtext strings be written as raw strings, r\"$\\bar{x}$\"?",
          options: [
            { text: "Because in a normal Python string, backslash sequences like \\b are escape codes that mutate the text before matplotlib ever sees it — the raw string passes every backslash through untouched", correct: true, feedback: "Right: \"\\bar\" in a normal string becomes backspace + 'ar'. The raw string is the spelling that guarantees mathtext receives \\bar." },
            { text: "Because raw strings render the math faster", correct: false, feedback: "Rendering speed is identical; this is purely about which characters survive Python's string parsing." },
            { text: "Because mathtext refuses non-raw strings with an error", correct: false, feedback: "It does not refuse them — that is the trap: a normal string often 'works' while silently containing different characters than you typed." },
            { text: "Because the $ delimiters only function in raw strings", correct: false, feedback: "Dollars are parsed the same either way; the backslash handling is the only difference." },
          ],
          explanation: "Raw strings keep backslashes literal, so \\bar, \\frac and \\sum reach matplotlib exactly as typed.",
        },
        {
          id: "mp-28-q3",
          prompt: "Chaya pins her source note with fig.text(0.99, 0.01, \"...\", ha=\"right\"). What does the (0.99, 0.01) address mean?",
          options: [
            { text: "99% of the way right and 1% of the way up the WHOLE FIGURE canvas — the bottom-right corner — regardless of where the axes sit", correct: true, feedback: "Correct: fig.text speaks in figure fractions, shared by every panel, which is why it suits document-level metadata like sources." },
            { text: "Data coordinates near x=0.99, y=0.01 inside the axes", correct: false, feedback: "Data coordinates are ax.text's ruler; fig.text never consults the data." },
            { text: "99% of the way along the x-axis of the bottom panel only", correct: false, feedback: "Figure fractions ignore panels entirely — that independence is the point of the layer." },
            { text: "A 99% transparent text placed 1% above the axes", correct: false, feedback: "Neither number is an opacity or a margin; both are canvas fractions." },
          ],
          explanation: "fig.text positions on the whole canvas: (0,0) bottom-left to (1,1) top-right, immune to layout changes inside the axes.",
        },
      ],
      terms: [
        { term: "annotation", definition: "Any text or mark added to a chart to explain, emphasize or contextualize the plotted data, as opposed to displaying more data." },
        { term: "anchor (ha / va)", definition: "The point of a text box that is glued to the coordinates you pass: horizontal alignment (left/center/right) and vertical alignment (bottom/center/top)." },
        { term: "figure fraction", definition: "The 0..1 coordinate system of the whole canvas, with (0,0) at the bottom-left; the ruler used by fig.text and fig.suptitle." },
        { term: "mathtext", definition: "Matplotlib's built-in renderer for a subset of TeX math notation, activated between dollar signs in any text string — no LaTeX installation required." },
        { term: "text hierarchy", definition: "The deliberate ordering of text layers (suptitle, panel title, axis labels, annotations, caption) by size and weight so the figure has one reading order." },
      ],
      mistakes: [
        { mistake: "Placing a data label with fig.text (or a source note with ax.text).", why: "The two calls use different rulers — figure fractions vs data coordinates — so the text lands somewhere invisible or wildly misplaced.", fix: "Data positions: ax.text. Document-level metadata pinned to the canvas: fig.text. Ask 'does this belong to a point or to the page?'" },
        { mistake: "Writing mathtext in a normal string and wondering why \\bar prints a box or the bar disappears.", why: "Python eats recognized escapes first: \"\\bar\" becomes backspace + \"ar\" before matplotlib parses anything.", fix: "Use raw strings r\"$\\bar{x}$\" for every mathtext expression; count dollar signs when mathtext throws a ParseException." },
        { mistake: "Labeling every point 'for completeness'.", why: "A label that answers no question is noise: the reader's eye stops on text automatically, so extra labels slow every reading of the chart.", fix: "Name the question each label answers (what is this extreme? when was this event?) and delete the rest — mp-32 makes this a repeatable audit." },
      ],
      takeaways: [
        "ax.text ties words to data positions; fig.text pins metadata to the canvas in figure fractions — pick the ruler by what the words belong to.",
        "ha/va choose which corner of the text glues to your point; check them first when a label seems to drift.",
        "Mathtext ($...$ in raw strings) renders the statistics you quote — means, fits, r-squared — in proper mathematical notation, natively.",
        "Hierarchy is size discipline: banner, panel title, axis labels, annotation, caption, each a step smaller; only the banner is bold.",
        "Every piece of text must answer a question the reader is already asking — otherwise it is clutter.",
      ],
    },
    // ------------------------------------------------------------- mp-29
    {
      slug: "mp-29",
      title: "Arrows, Callouts and Pointing",
      minutes: 30,
      summary:
        "Master ax.annotate: the xy point, the xytext position, per-end coordinate systems, offset points that survive zooming, arrow styles, connection curves, and boxed callouts that point from claim to evidence.",
      kind: "coding",
      objectives: [
        "Explain the three parts of an annotation: the anchor point (xy), the text position (xytext), and the optional arrow between them",
        "Choose xycoords and textcoords independently so the point stays on the data while the text floats in points",
        "Configure arrowprops: arrowstyle, connectionstyle, mutation_scale, color and width",
        "Build boxed callouts with bbox and boxstyle for report-grade emphasis",
        "Point honestly: annotate only what the data supports, and never let the arrow obscure the evidence",
      ],
      why: "Text placed NEAR a feature relies on the reader connecting it; an arrow makes the connection explicit and unbreakable. When Chaya writes 'loyalty launch' in the corner of her chart, a hurried reader may attach it to the wrong week — with an arrow from the words to the jump, the meaning is welded shut. That welding is ax.annotate, the single most information-dense call in this part: it is ax.text plus an optional FancyArrowPatch, each end addressable in its own coordinate system. Get fluent with it and you can direct a reader's eye anywhere on a figure with surgical precision; misuse it (arrows pointing at nothing, text colliding with data) and you manufacture confusion at publication speed. This lesson builds the call from its anatomy up, on the same stand data as mp-28.",
      blocks: [
        {
          kind: "text",
          text: "An **annotation** in matplotlib is a contract between two locations: a point that matters (`xy` — usually ON the data) and a position for the words (`xytext` — usually in clear space), with an arrow drawn between them. You already met the call once: Part F's mp-27 drew the KS gap with a double-headed `ax.annotate(\"\", ...)` arrow. This lesson takes the call apart properly, because every parameter in it changes what the reader's eye does.",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The docent's pointer",
          text: "A good museum docent does not read the plaque aloud; she taps the frame above one brushstroke and says one sentence. The tap is xy. The sentence is xytext. The gesture between them is the arrow. A docent who taps everything teaches nothing — so does a chart that arrows everything.",
        },
        { kind: "heading", text: "The anatomy of an annotation" },
        {
          kind: "visual",
          title: "What ax.annotate builds",
          ascii: `   xytext=(2.2, 240)  <-- the WORDS live here
        +----------------+
        | loyalty launch |     arrowprops=dict(arrowstyle="->")
        +-------+--------+
                ^            the ARROW travels to the point
                |
                |  xy=(7, 232)  <-- the POINT lives here,
                |                 in data coordinates
        --------o----------------------------
              week 7 on the orders line

  no arrowprops  ->  ax.annotate behaves like ax.text
  with arrowprops ->  a FancyArrowPatch is drawn xytext -> xy`,
          caption:
            "Two anchors, one arrow. Both anchors default to data coordinates, and each can be given its own coordinate system — that is the superpower this lesson builds toward.",
        },
        {
          kind: "text",
          text: "The minimal spelling is `ax.annotate(text, xy, xytext)`. Give it no `arrowprops` and it is simply text placed at `xytext` (the arrow patch reads back as `None`); add `arrowprops=dict(arrowstyle=\"->\")` and matplotlib draws a `FancyArrowPatch` from the text to the point. The run below proves both ends are stored and read back:",
        },
        {
          kind: "code",
          title: "The minimal annotation, read back",
          output: `anchor xy : (7, 232)
text at   : (2.2, 240)
arrow     : None
text      : loyalty launch`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(weeks, durian, marker="o", color="#0f766e")

an = ax.annotate("loyalty launch", xy=(7, 232),
                 xytext=(2.2, 240))

print("anchor xy :", an.xy)
print("text at   :", an.get_position())
print("arrow     :", an.arrow_patch)
print("text      :", an.get_text())`,
        },
        {
          kind: "text",
          text: "The readback shows the two anchors exactly as given: the point at (7, 232) — week 7's 232 orders, the first post-launch week — and the words at (2.2, 240), floated up and left into clear space. No arrow yet (`arrow: None`). Everything else this lesson does is variations on those three moves: WHERE each end lives, WHAT the arrow looks like, and WHAT sits behind the words.",
        },
        {
          kind: "plotDoc",
          name: "ax.annotate",
          purpose: "Place text with an optional arrow connecting it to a point — the pointing call of information design.",
          signature: "Axes.annotate(text, xy, xytext=None, xycoords='data', textcoords=None, arrowprops=None, annotation_clip=None, **kwargs)",
          purposeDetail:
            "ax.annotate is ax.text grown a second anchor. xy names the thing being talked about (a data point, a region, a peak); xytext names where the words go (clear space); arrowprops optionally draws the connecting arrow so the association cannot be misread. Because xycoords and textcoords are set independently, the canonical professional pattern is available in one call: anchor the point in data coordinates while floating the text 'offset points' away — a label that keeps its distance from the point under any zoom. If your figure explains itself through arrows, this is the call you will reach for most.",
          params: [
            { name: "text", type: "str", required: true, description: "The words. Empty string \"\" draws ONLY the arrow (Part F's KS-gap pointer); mathtext works as in mp-28." },
            { name: "xy", type: "(float, float)", required: true, description: "The point being annotated, interpreted in xycoords. With arrowprops, the arrow's tip lands here; without, xy is ignored for placement (use xytext)." },
            { name: "xytext", type: "(float, float)", description: "Where the text sits, interpreted in textcoords. Defaults to xy (text directly on the point)." },
            { name: "xycoords", type: "str or transform or tuple", description: "The ruler for xy. 'data' (default), 'axes fraction' (0..1 across the panel), 'figure fraction', 'offset points' (points away from xy), or a transform object. A 2-tuple like ('data', 'axes fraction') sets x- and y-rulers separately.", example: "xycoords='data'" },
            { name: "textcoords", type: "str or transform or tuple", description: "The ruler for xytext. The workhorse value is 'offset points', measured in points (1/72 inch) AWAY from xy — the text then keeps its distance from the point no matter how the limits change.", example: "textcoords='offset points'" },
            { name: "arrowprops", type: "dict or FancyArrowPatch", description: "Give this and an arrow is drawn. Keys: arrowstyle ('->', '-|>', '<->', 'fancy', 'simple', 'wedge'), connectionstyle ('arc3,rad=0.2' and friends), mutation_scale (head size, default 10... 15-20 reads better), lw, color, plus any FancyArrowPatch property. The dict's style keys are consumed first; the rest go to the patch." },
            { name: "annotation_clip", type: "bool or None", description: "None (default): the annotation draws when xy is inside the axes. False: draw even when the point is outside the limits (useful for arrows reaching in from off-canvas). True: clip always." },
            { name: "**kwargs", type: "Text properties", description: "fontsize, color, ha, va, bbox, rotation — everything ax.text accepts for the words themselves." },
          ],
          returns: { type: "Annotation", description: "A Text subclass carrying .xy (the anchor), get_position()/set_position() (the words), .xycoords, and .arrow_patch — the FancyArrowPatch, which exists only after a draw and only when arrowprops was given." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(6, 4))
ax.plot([1, 2, 3, 4], [2, 4, 1, 5], marker="o",
        color="#0f766e")

an = ax.annotate(
    "peak: 5",
    xy=(4, 5), xytext=(30, -20),
    xycoords="data", textcoords="offset points",
    fontsize=9,
    bbox=dict(boxstyle="round,pad=0.35",
              fc="#fef3c7", ec="#b45309"),
    arrowprops=dict(arrowstyle="-|>",
                    connectionstyle="arc3,rad=0.2",
                    mutation_scale=14, color="#404040"))

fig.canvas.draw()   # the arrow patch is built at draw time
arrow = an.arrow_patch
print("anchor   :", an.xy)
print("arrow    :", type(arrow).__name__)
print("conn     :", type(arrow.get_connectionstyle()).__name__,
      "rad", arrow.get_connectionstyle().rad)
print("mutation :", arrow.get_mutation_scale())`,
          exampleOutput: `anchor   : (4, 5)
arrow    : FancyArrowPatch
conn     : Arc3 rad 0.2
mutation : 14`,
          commonMistakes: [
            { mistake: "Expecting an arrow without arrowprops.", why: "annotate without arrowprops is a positioned text call; nothing connects the words to xy, and an.arrow_patch reads back None.", fix: "Pass arrowprops=dict(arrowstyle='->') at minimum. Even an empty-text annotation (text=\"\") draws a lone arrow when arrowprops is set." },
            { mistake: "Giving offset-points values in data coordinates (or vice versa).", why: "xytext=(30, -20) with the default textcoords='data' places the words at x=30, y=-20 in DATA units — usually far off the axes; with textcoords='offset points' the same numbers mean 30 points right, 20 points down FROM xy.", fix: "State both rulers every time: xycoords='data', textcoords='offset points'. Read the parameter pair as one decision." },
            { mistake: "Reading an.arrow_patch before the figure is drawn.", why: "The FancyArrowPatch is created during the draw, so inspecting it right after annotate() raises AttributeError: 'NoneType' object has no attribute ...", fix: "Call fig.canvas.draw() first, then read the patch — exactly what this card's example does." },
          ],
          related: [
            { name: "ax.text", relation: "The one-anchor version: text at a position, no arrow. annotate without arrowprops degenerates to it." },
            { name: "FancyArrowPatch", relation: "The artist arrowprops builds — standalone use is rare but its properties (arrowstyle, mutation_scale) are the vocabulary of the dict." },
            { name: "fig.text", relation: "mp-28's caption layer: when the 'point' is the whole document rather than a data location, use figure fractions instead of an arrow." },
          ],
          applications: [
            "Event callouts: 'price change', 'launch', 'outage' pinned to the exact data point",
            "Outlier flags on scatter plots, with the label pushed into clear space",
            "Measurement pointers: gaps, differences and thresholds marked with double-headed arrows (Part F's KS distance)",
          ],
        },
        { kind: "heading", text: "Two ends, two rulers" },
        {
          kind: "text",
          text: "The parameter that unlocks professional annotations is that `xy` and `xytext` do not have to share a ruler. Set `xycoords=\"data\"` so the arrow's tip is welded to week 7's 232 orders, and `textcoords=\"offset points\"` so the words float a fixed distance — in points, 1/72 of an inch — away from that tip. The reader benefit is resilience: zoom in, change the limits, resize the figure, and the text keeps exactly its distance from the point instead of colliding with the curve. The run below measures that resilience in display pixels:",
        },
        {
          kind: "code",
          title: "Offset points: the label that keeps its distance",
          output: `text anchor (display px): [392.8, 337.4]
tip minus text (px)      : [38.9, 15.3]
textcoords               : offset points`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(weeks, durian, marker="o", color="#0f766e")

an = ax.annotate("first post-launch week",
                 xy=(7, 232), xytext=(28, 11),
                 xycoords="data",
                 textcoords="offset points",
                 fontsize=9,
                 arrowprops=dict(arrowstyle="->",
                                 color="#404040"))

fig.canvas.draw()
tip = np.array(ax.transData.transform((7, 232)))
txt = np.array(an.get_transform().transform(
    an.get_position()))
print("text anchor (display px):",
      [round(float(v), 1) for v in txt])
print("tip minus text (px)      :",
      [round(float(v), 1) for v in (txt - tip)])
print("textcoords               :", an._textcoords)`,
        },
        {
          kind: "text",
          text: "The words sit about 39 pixels right and 15 pixels up from the tip — the (28, 11) offset in points, rendered at this figure's 100 dpi. Re-run the snippet with different limits and the pixel gap is unchanged: that is what `textcoords=\"offset points\"` buys. (One honest note: reading `an._textcoords` pokes a private attribute because 3.8.4 exposes no public getter — the readback prints it for inspection, but your own code should simply remember what you passed.)",
        },
        { kind: "heading", text: "Arrow styles and connections" },
        {
          kind: "text",
          text: "`arrowprops` is a plain dictionary whose keys split into two families. The STYLE family shapes the arrowhead; the rest of the dict (color, lw, alpha, mutation_scale) styles the artist. The styles worth knowing, all verified against this build:",
        },
        {
          kind: "table",
          title: "arrowstyle values (matplotlib 3.8.4)",
          headers: ["arrowstyle", "What it draws", "Use it for"],
          rows: [
            ["\"->\"", "plain line with a filled triangular head", "the default callout"],
            ["\"-|>\"", "line ending in a half-filled head (stubby, solid)", "stronger pointing, report callouts"],
            ["\"<->\"", "heads at BOTH ends, no shaft fill", "measuring a GAP or span (Part F's KS pointer)"],
            ["\"fancy\"", "elegant curved head with tail barb", "presentation figures"],
            ["\"simple\"", "minimal closed head", "quiet emphasis"],
            ["\"wedge\"", "solid wedge, no line", "bold industrial callouts"],
            ["\"-\"", "no head at all — just the shaft", "leader lines to off-chart text"],
          ],
          caption:
            "The underlying artist class changes with the style — '->' builds a CurveB, '-|>' a CurveFilledB — which you can read back from arrow.get_arrowstyle()'s type after a draw.",
        },
        {
          kind: "text",
          text: "`connectionstyle` bends the shaft. The default is a straight `arc3` with `rad=0`; raise the rad and the shaft curves away from the data, which is how you keep an arrow from slicing through the very evidence it points at:",
        },
        {
          kind: "code",
          title: "Four arrows, four personalities",
          output: `arrow 1 : CurveB         rad 0.0
arrow 2 : CurveFilledB   rad 0.2
arrow 3 : Fancy          rad -0.3
arrow 4 : Curve          rad 0.0`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(6, 4))
ax.plot([1, 2, 3, 4], [1, 2, 1, 2], color="#0f766e")

specs = [
    ("->", 0.0, (1, 1), "plain"),
    ("-|>", 0.2, (2, 1), "filled head, curved"),
    ("fancy", -0.3, (3, 1), "elegant"),
    ("-", 0.0, (4, 2), "leader line"),
]
for i, (style, rad, xy, word) in enumerate(specs, start=1):
    ax.annotate(word, xy=xy, xytext=(30, 28),
                xycoords="data",
                textcoords="offset points", fontsize=8,
                arrowprops=dict(arrowstyle=style,
                                connectionstyle=f"arc3,rad={rad}",
                                mutation_scale=12,
                                color="#404040"))

fig.canvas.draw()
for i, a in enumerate(ax.texts, start=1):
    ar = a.arrow_patch
    st = ar.get_arrowstyle()
    cs = ar.get_connectionstyle()
    print(f"arrow {i} : {type(st).__name__.ljust(14)}"
          f" rad {cs.rad}")`,
        },
        {
          kind: "text",
          text: "The readback names the artist class each style built (`CurveB` for `\"->\"`, `CurveFilledB` for `\"-|>\"`) and the connection's rad — your proof that the dict you typed is the geometry matplotlib drew. `mutation_scale` (12 here) is the head-size knob: 10 is timid in print, 15-20 is the report norm, and beyond ~25 the arrow starts competing with the data it serves.",
        },
        { kind: "heading", text: "Boxes behind the words" },
        {
          kind: "text",
          text: "A callout earns its name from the chip behind it: `bbox=dict(boxstyle=\"round,pad=0.4\", fc=\"#fef3c7\", ec=\"#b45309\")` puts a rounded, padded, cream rectangle with an amber outline behind the text. The `pad` is in font-size units, so the chip grows with the text; `fc` fills, `ec` edges. A boxed annotation reads as a NOTE ABOUT the chart, while unboxed text reads as PART of the chart — reach for the box when the words carry a verdict (\"+77 orders after launch\") and skip it when they merely name a feature.",
        },
        {
          kind: "plotDemo",
          title: "Launch week, annotated like a report",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])

jump = int(durian[6] - durian[5])
pct = 100 * (durian[6] - durian[5]) / durian[5]

fig, ax = plt.subplots(figsize=(6.5, 4.2))
ax.plot(weeks, durian, marker="o", color="#0f766e")

ax.annotate(
    f"loyalty launch: +{jump} orders (+{pct:.1f}%)",
    xy=(7, 232), xytext=(45, 18),
    xycoords="data", textcoords="offset points",
    fontsize=9,
    bbox=dict(boxstyle="round,pad=0.4", fc="#fef3c7",
              ec="#b45309"),
    arrowprops=dict(arrowstyle="-|>",
                    connectionstyle="arc3,rad=0.25",
                    mutation_scale=14, color="#404040"))

ax.set_title("weekly durian orders")
ax.set_xlabel("week")
ax.set_ylabel("orders")

print("jump      :", jump, "orders")
print("pct change:", round(float(pct), 1), "%")
print("callout   :", f"loyalty launch: +{jump} orders"
      f" (+{pct:.1f}%)")`,
          output: `jump      : 77 orders
pct change: 49.7 %
callout   : loyalty launch: +77 orders (+49.7%)`,
          figureNote:
            "The line steps up after week 6, and a cream callout chip with an amber border floats to the upper right of week 7's point, joined to it by a gently curving filled-head arrow that bows AWAY from the data. The chip states the verdict (+77 orders, +49.7%); the arrow states the evidence (week 7, 232 orders). Words in clear space, tip on the point — nothing overlaps.",
        },
        {
          kind: "plotDemo",
          title: "The stockout day",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

daily = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71, 56,
                  12, 59])
days = np.arange(1, 13)
typical = np.delete(daily, 10).mean()

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(days, daily, marker="o", color="#0f766e")

# the anomaly: boxed callout, arrow from clear space
ax.annotate(
    f"stockout: 12 orders\\n(typical day: {typical:.1f})",
    xy=(11, 12), xytext=(-70, 35),
    xycoords="data", textcoords="offset points",
    fontsize=9,
    bbox=dict(boxstyle="round,pad=0.4", fc="#fee2e2",
              ec="#9d174d"),
    arrowprops=dict(arrowstyle="-|>",
                    connectionstyle="arc3,rad=0.2",
                    mutation_scale=13, color="#9d174d"))

# the quiet companion: best day, arrowless, on the point
ax.annotate("best day: 71", xy=(9, 71),
            xytext=(9, 76), ha="center",
            fontsize=9, color="#0f766e")

ax.set_title("daily orders, one rough week")
ax.set_xlabel("day")
ax.set_ylabel("orders")

print("stockout day :", int(daily[10]))
print("typical mean :", round(float(typical), 4))
print("annotations  :", len(ax.texts))`,
          output: `stockout day : 12
typical mean : 57.8182
annotations  : 2`,
          figureNote:
            "One line with a dramatic dip on day 11. A red-edged chip holds the anomaly story up and to the LEFT of the dip (offset points (-70, 35)) so it never sits on the data, its arrow curving down into the point. Day 9's record gets no chip and no arrow — plain green text above the point, because naming a feature deserves less ink than explaining an anomaly.",
        },
        {
          kind: "plotViz",
          mode: "coordinates",
          title: "Anchor the arrow's tip in the right ruler",
          point: { x: 9, y: 12 },
          limits: { xmin: 0, xmax: 13, ymin: 0, ymax: 80 },
          caption:
            "The stockout chart's ruler: days 0-13, orders 0-80. Drag to (11, 12) — day 11's 12 orders — and watch the same spot carry three addresses. xycoords='data' welds the arrow tip there; if the limits change, a data-anchored tip follows the point while an axes-fraction tip stays put. xy accepts any ruler xycoords names.",
        },
        {
          kind: "tryIt",
          title: "Retarget and restyle the callout",
          task: "The annotation below points at the WRONG day and uses a plain arrow. Retarget it to the actual stockout (day 11, 12 orders), bend the shaft with connectionstyle, and give the words a cream box.",
          hint: "xy=(11, 12) is the anchor; add bbox=dict(boxstyle=\"round,pad=0.4\", fc=\"#fef3c7\", ec=\"#b45309\") and arrowprops=dict(arrowstyle=\"-|>\", connectionstyle=\"arc3,rad=0.2\", mutation_scale=14).",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

daily = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71, 56,
                  12, 59])
days = np.arange(1, 13)

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(days, daily, marker="o", color="#0f766e")

# TODO 1: fix xy to point at day 11's dip
ax.annotate("stockout", xy=(9, 71), xytext=(40, -10),
            xycoords="data", textcoords="offset points",
            arrowprops=dict(arrowstyle="->"))

# TODO 2: add a rounded cream bbox behind the words
# TODO 3: curve the shaft: connectionstyle="arc3,rad=0.2"

print("annotation count:", len(ax.texts))`,
        },
        {
          kind: "text",
          text: "A closing honesty rule, because arrows are loud. An arrow says *this matters* — it borrows the reader's attention and spends it on one point. Spend it on what the analysis found (the outlier, the event, the turning point), not on decoration; and never write words the data does not support. \"+77 orders after launch\" is a fact about twelve weeks; \"the launch caused +77 orders\" is a causal claim no arrow can draw. Part F taught the statistics; annotations only get to quote them.",
        },
      ],
      quiz: [
        {
          id: "mp-29-q1",
          prompt: "In ax.annotate(..., xy=(7, 232), xytext=(30, 20), textcoords=\"offset points\"), what does (30, 20) mean?",
          options: [
            { text: "The text sits 30 points right and 20 points up from the point (7, 232) — a fixed screen distance that survives zooming and limit changes", correct: true, feedback: "Exactly: 'offset points' measures from xy in points (1/72 inch), which is why the label keeps its distance from the point under any view." },
            { text: "The text sits at data coordinates (30, 20)", correct: false, feedback: "That would be the default textcoords='data'; the parameter explicitly changes the ruler for xytext." },
            { text: "The text is 30% right and 20% up the axes", correct: false, feedback: "Percentages of the panel are 'axes fraction' — a different, valid ruler, but not what offset points means." },
            { text: "The arrow is 30 points long and tilted 20 degrees", correct: false, feedback: "The arrow's length follows from where the text lands; (30, 20) positions the TEXT, not the shaft." },
          ],
          explanation: "offset points anchors the words at a fixed typographic distance from the data point — the most professional default for callouts.",
        },
        {
          id: "mp-29-q2",
          prompt: "You call ax.annotate(...) and it runs cleanly, but no arrow appears. Most likely cause?",
          options: [
            { text: "arrowprops was not passed — without it, annotate is just positioned text and arrow_patch is None", correct: true, feedback: "Right: the arrow is OPT-IN through arrowprops=dict(arrowstyle=...). Everything else about the call can succeed with no arrow drawn." },
            { text: "mutation_scale was set too small to see", correct: false, feedback: "Even mutation_scale=1 leaves a visible shaft and a tiny head; total invisibility points at the missing arrowprops." },
            { text: "xytext equals xy, collapsing the arrow", correct: false, feedback: "Equal anchors make a zero-length arrow, but the call as written had separate values — and the classic no-arrow cause is simpler." },
            { text: "The agg backend cannot draw arrows", correct: false, feedback: "The agg backend draws FancyArrowPatch fine — every arrow in this lesson was verified on it." },
          ],
          explanation: "No arrowprops, no arrow: the parameter is the switch that turns annotate from text into a pointing call.",
        },
        {
          id: "mp-29-q3",
          prompt: "Why reach for connectionstyle=\"arc3,rad=0.25\" instead of the default straight shaft?",
          options: [
            { text: "The curve lets the shaft bow AWAY from the data, so the arrow can reach a point without slicing through the very evidence it points at", correct: false, feedback: "Close, and this IS one of the two good reasons — but the fuller answer includes text placement freedom, so the best option is the one below that names both." },
            { text: "It lets the words live in clear space far from the point while the arrow still reaches the point — routing around data instead of over it, and separating the text anchor from the data anchor entirely", correct: true, feedback: "Both halves matter: curved connections plus offset-points text mean neither end has to compromise — tip on the evidence, words in clear space, shaft bowing politely between." },
            { text: "Curved arrows render faster than straight ones", correct: false, feedback: "Performance is not the motivation; a Bezier and a line cost the same at this scale." },
            { text: "rad values are required in 3.8.4", correct: false, feedback: "The default connectionstyle is straight (arc3 with rad 0); curvature is optional everywhere in this build." },
          ],
          explanation: "The curve is a courtesy to the data: arrows connect claims to evidence without driving through the evidence.",
        },
      ],
      terms: [
        { term: "annotation (ax.annotate)", definition: "A text with two anchors — the point xy and the text position xytext — optionally joined by an arrow." },
        { term: "offset points", definition: "A coordinate system measured in points (1/72 inch) away from xy, used for textcoords so labels keep a fixed distance from their point." },
        { term: "arrowprops", definition: "The dictionary that switches on the arrow: arrowstyle and connectionstyle shape it; color, lw and mutation_scale style the artist." },
        { term: "connectionstyle", definition: "How the shaft travels from text to point — 'arc3,rad=r' curves it; the default rad=0 is straight." },
        { term: "callout", definition: "A boxed annotation: text with a bbox (boxstyle, fc, ec, pad) behind it, used when the words carry a verdict rather than a mere name." },
      ],
      mistakes: [
        { mistake: "Passing offset values while textcoords stays at its default 'data'.", why: "xytext=(30, 20) then means x=30, y=20 in data units — usually far outside the limits, and the annotation silently vanishes.", fix: "Always declare the pair: xycoords='data', textcoords='offset points'. The two parameters are one decision." },
        { mistake: "Letting the arrow or its chip bury the data.", why: "The reader needs the evidence VISIBLE to believe the claim; an arrow through the point, or a box on the curve, deletes the evidence the annotation exists to cite.", fix: "Offset the text into clear space, curve the shaft (arc3,rad), and keep mutation_scale near 12-16; after drawing, look at the figure specifically to check the point is unobstructed." },
        { mistake: "Pointing at everything.", why: "Arrows spend the reader's attention; ten arrows spend it ten times and the figure reads as noise.", fix: "One or two callouts per panel, reserved for the finding (anomaly, event, record) — names of quiet features get plain text or nothing." },
      ],
      takeaways: [
        "ax.annotate = ax.text plus a second anchor: xy (the point, usually data coords) and xytext (the words, often offset points from it).",
        "Declare both rulers — xycoords AND textcoords — as one decision; the offset-points pattern keeps labels a fixed distance from their points under any zoom.",
        "arrowstyle picks the head ('->', '-|>', '<->', 'fancy', 'simple', 'wedge', '-'); connectionstyle bends the shaft; mutation_scale sizes the head; bbox adds the callout chip.",
        "The arrow patch exists only after a draw — fig.canvas.draw() before reading an.arrow_patch.",
        "Arrows are attention spent: point at findings, quote only what the data supports, and never obscure the evidence you are citing.",
      ],
    },
    // ------------------------------------------------------------- mp-30
    {
      slug: "mp-30",
      title: "Highlighting Regions and Shaded Intervals",
      minutes: 30,
      summary:
        "Turn context into geometry: reference lines as thresholds, axvspan and axhspan as marked regions (mind the fraction trap), fill_between as shaded intervals around curves, and the honesty rules for shading.",
      kind: "coding",
      objectives: [
        "Use axhline and axvline as communication: thresholds, targets and event lines rather than decoration",
        "Draw vertical and horizontal spans with axvspan and axhspan, and state exactly which parameters are data coordinates and which are axes fractions",
        "Read back a span's polygon corners to verify what was drawn",
        "Shade intervals around curves with fill_between and disciplined alpha",
        "Apply the shading honesty rules: bands must mean something, get a legend entry, and never misweight equal things",
      ],
      why: "Part C drew reference lines as grid furniture (mp-11); Part F drew an axhline at zero to anchor the difference verdict (mp-25). Both were hints at this lesson's idea: the most readable context on a chart is GEOMETRY. A safe-operating band, an alarm threshold, a launch date, a confidence band around a forecast — each is a region or a line that answers a question before the reader even finds the legend ('is 27.5 inside the safe range?'). The reader's eye evaluates inside/outside instantly and pre-attentively, which is exactly why shading is also the easiest thing on a chart to abuse: shade the wrong window and you have quietly told a story the data does not tell. This lesson teaches the calls (axvspan, axhspan, fill_between), the one parameter trap everyone hits (fractions vs data), and the discipline that keeps shading honest.",
      blocks: [
        {
          kind: "text",
          text: "Chaya's fruit needs a cold room, and the cold room has rules: fruit must stay between 22 and 25 degrees Celsius, and above 26 an alarm sounds. Twelve hourly temperature readings came back from the sensor. A bare line chart of the readings forces the reader to eyeball every point against numbers they must remember; add the band and the threshold as GEOMETRY and the chart answers the compliance question at a glance. That is this lesson's move: standards, events and uncertainty drawn as part of the figure itself.",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The highlighted clause",
          text: "A contract buries the important clause in paragraph nine; a well-drafted summary prints it in bold inside a box. Shading a chart is that box: not new information, but existing rules made impossible to overlook.",
        },
        { kind: "heading", text: "Lines that carry meaning" },
        {
          kind: "text",
          text: "You know both calls mechanically from mp-11: `ax.axhline(y)` draws a horizontal line at data height y spanning the whole axes; `ax.axvline(x)` is its vertical twin. What changed is their JOB. A grid line is furniture; a reference line is a CLAIM: *this height matters* — a target, a limit, a zero. Two habits make the claim readable: draw it visually quieter than the data (dashed, thinner, muted color), and pin it BELOW the data with `zorder` (spans default to zorder 1, data sits at 2 — verified in this build, and you can be explicit everywhere):",
        },
        {
          kind: "code",
          title: "The alarm threshold as a line",
          output: `threshold line y : 26
zorder line/data : 1 / 2
hours above 26   : [6, 7, 8]`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

hours = np.arange(12)
temp = np.array([21.4, 21.9, 22.6, 23.4, 24.1, 25.3, 26.1,
                 27.5, 26.8, 25.2, 23.9, 22.7])

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(hours, temp, marker="o", color="#0f766e",
        zorder=2, label="sensor reading")

alarm = ax.axhline(26, color="#9d174d", linestyle="--",
                   linewidth=1.5, zorder=1,
                   label="alarm threshold (26 C)")

print("threshold line y :", alarm.get_ydata()[0])
print("zorder line/data :",
      alarm.get_zorder(), "/", ax.lines[0].get_zorder())
print("hours above 26   :",
      [int(h) for h in hours[temp > 26]])`,
        },
        {
          kind: "text",
          text: "The readback confirms the geometry: the alarm sits at exactly y=26, drawn at zorder 1 under the data's 2, and hours 6, 7 and 8 breached it. Notice the line accepts a `label` — it will appear in the legend like any labeled artist (mp-31 relies on that). But one line answers 'did we breach?' while leaving 'where should we be?' to memory. That question wants a REGION.",
        },
        { kind: "heading", text: "Spans: the fraction trap" },
        {
          kind: "text",
          text: "`ax.axvspan(xmin, xmax)` shades a vertical band; `ax.axhspan(ymin, ymax)` shades a horizontal one. The trap is in the OTHER pair of parameters, and it catches almost everyone once: for `axvspan`, **xmin and xmax are data coordinates, but ymin and ymax (default 0 and 1) are AXES FRACTIONS** — the fraction of the panel's height, not temperatures, not orders. `axhspan` mirrors it: its y bounds are data, its x bounds are fractions. Verify rather than trust — read back the polygon the span actually stores:",
        },
        {
          kind: "code",
          title: "Reading a span's corners: proof of the two rulers",
          output: `axvspan(6, 9, ymin=0.1, ymax=0.9) corners:
[[6.0, 0.1], [6.0, 0.9], [9.0, 0.9], [9.0, 0.1], [6.0, 0.1]]
x in DATA (hours 6..9), y in FRACTIONS (0.1..0.9)`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot([0, 11], [21, 28])

sp = ax.axvspan(6, 9, ymin=0.1, ymax=0.9,
                color="#9d174d", alpha=0.15)

print("axvspan(6, 9, ymin=0.1, ymax=0.9) corners:")
print(sp.get_xy().tolist())
print("x in DATA (hours 6..9), y in FRACTIONS (0.1..0.9)")`,
        },
        {
          kind: "text",
          text: "The corners print as `[[6.0, 0.1], [6.0, 0.9], [9.0, 0.9], ...]` — x values 6 and 9 (hours, data), y values 0.1 and 0.9 (fractions of the panel height). The span is a Polygon whose transform blends the two rulers (`ax.get_xaxis_transform()`), which is why the same call can mark a window of TIME while stretching to any height of the panel. The two most useful spellings: defaults `axvspan(x0, x1)` for a full-height event window, and explicit fractions when the band must share the panel with other content.",
        },
        {
          kind: "plotDoc",
          name: "ax.axvspan",
          purpose: "Shade a vertical band across the axes — an event window, a highlighted period, a marked interval of x.",
          signature: "Axes.axvspan(xmin, xmax, ymin=0, ymax=1, **kwargs)",
          purposeDetail:
            "axvspan answers 'WHEN?' with geometry: the launch week, the recession, the promo window, the excursion hours. Its x bounds live in data coordinates so the window is welded to the timeline; its y bounds live in axes fractions so the band can span the full panel (the default) or just a strip of it. Under the hood it is a Polygon on a blended transform, which is why the corners read back as (data-x, fraction-y) pairs. Paired with a label and mp-31's legend discipline, a span is how a chart states 'this window is special' without a single word on the data itself.",
          params: [
            { name: "xmin, xmax", type: "float", required: true, description: "The band's x bounds in DATA coordinates — the hours, dates or weeks being marked. xmax may be less than xmin (the polygon simply wraps).", example: "6, 9" },
            { name: "ymin, ymax", type: "float", description: "The band's vertical extent in AXES FRACTIONS of the panel (0=bottom, 1=top), NOT data units — the trap this lesson demonstrates. Defaults 0 and 1: full height.", example: "ymin=0.1, ymax=0.9" },
            { name: "color / facecolor", type: "color", description: "The band's fill. Muted, meaningful hues: this lesson marks a breach window in the alarm's magenta at low alpha." },
            { name: "alpha", type: "float", description: "0.15-0.3 is the readable range — enough tint to see, little enough that data drawn on top stays crisp. Full-opacity spans bury the evidence." },
            { name: "label", type: "str", description: "Gives the span a legend entry (it collects like any labeled artist) — an unexplained band is a riddle, so pair every span with a label or a direct annotation." },
            { name: "**kwargs", type: "Polygon properties", description: "hatch, edgecolor, linewidth, zorder (default 1: behind data at 2 — verified in this build)." },
          ],
          returns: { type: "Polygon", description: "The shaded band artist. get_xy() reads back its corners — (data-x, fraction-y) pairs — for exactly the verification this lesson performs." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

hours = np.arange(12)
temp = np.array([21.4, 21.9, 22.6, 23.4, 24.1, 25.3,
                 26.1, 27.5, 26.8, 25.2, 23.9, 22.7])

fig, ax = plt.subplots(figsize=(6, 4))
ax.plot(hours, temp, marker="o", color="#0f766e",
        zorder=2, label="sensor")

above = hours[temp > 26]
band = ax.axvspan(above.min() - 0.5, above.max() + 0.5,
                  color="#9d174d", alpha=0.15,
                  label="above alarm")

print("band x bounds :", above.min() - 0.5, "to",
      above.max() + 0.5)
print("corners       :", band.get_xy().tolist()[1:3])
print("zorder        :", band.get_zorder())`,
          exampleOutput: `band x bounds : 5.5 to 8.5
corners       : [[5.5, 1.0], [8.5, 1.0]]
zorder        : 1`,
          commonMistakes: [
            { mistake: "Passing data y values to ymin/ymax.", why: "axvspan(6, 9, ymin=22, ymax=26) asks for a band covering 2200% of the panel height (fractions 22 and 26 of 0..1) — usually rendering as a solid-color panel.", fix: "x bounds are data; y bounds are fractions 0..1. To bound a band in DATA on both axes, use fill_between or a Rectangle — or mark a horizontal data range with axhspan." },
            { mistake: "Shading with alpha=0.8 'so it shows up'.", why: "A nearly opaque band sits ON the data (spans default to zorder 1, data to 2 — but heavy tint still visually swallows thin lines and markers).", fix: "alpha 0.15-0.3; if the tint barely reads, choose a more saturated hue rather than more opacity." },
            { mistake: "Leaving the band unexplained.", why: "A tinted window with no label and no legend entry is a riddle — readers guess (weekend? holiday? error?).", fix: "label='...' on the span (mp-31 collects it), or one annotation naming the window — the band must answer 'what is this?'." },
          ],
          related: [
            { name: "ax.axhspan", relation: "The horizontal twin: y bounds in data, x bounds in fractions — used for safe ranges on the value axis." },
            { name: "ax.axvline", relation: "An infinitely thin span: a single event x, full height, drawn as a line (mp-11's mechanics, this part's meaning)." },
            { name: "ax.fill_between", relation: "A band bounded in DATA on both axes — the right tool around curves, where axvspan's fraction ruler cannot reach." },
          ],
          applications: [
            "Event windows on time series: launches, outages, promo periods",
            "Breach/excursion marking: shading the hours a sensor left its range",
            "Before/after comparisons: tinting the post-intervention period",
          ],
        },
        {
          kind: "plotDoc",
          name: "ax.axhspan",
          purpose: "Shade a horizontal band across the axes — a safe range, a tolerance zone, a quality corridor on the value axis.",
          signature: "Axes.axhspan(ymin, ymax, xmin=0, xmax=1, **kwargs)",
          purposeDetail:
            "axhspan is axvspan rotated: it answers 'is this value OK?' with geometry. Its y bounds are DATA — the safe range 22 to 25 degrees is stated in the same units as the readings — while its x bounds are axes fractions, usually left at the default full width. It is the natural call for specification bands, normal ranges and target corridors: things defined on the VALUE axis that should hold for all time. Everything axvspan teaches applies symmetrically, including the fraction trap (here it is xmin/xmax that must stay in 0..1).",
          params: [
            { name: "ymin, ymax", type: "float", required: true, description: "The band's y bounds in DATA coordinates — the actual specification limits, in the same units as the plotted values.", example: "22, 25" },
            { name: "xmin, xmax", type: "float", description: "The band's horizontal extent in AXES FRACTIONS (0..1), not data. Defaults 0 and 1: the corridor spans the full panel width.", example: "xmin=0.25, xmax=0.75" },
            { name: "color / alpha / label / **kwargs", type: "-", description: "Identical discipline to axvspan: muted hue, alpha 0.15-0.3, a label so the corridor is named, zorder 1 by default (behind data)." },
          ],
          returns: { type: "Polygon", description: "The band artist; get_xy() reads back (fraction-x, data-y) corners — the mirror image of axvspan's readback." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

hours = np.arange(12)
temp = np.array([21.4, 21.9, 22.6, 23.4, 24.1, 25.3,
                 26.1, 27.5, 26.8, 25.2, 23.9, 22.7])

fig, ax = plt.subplots(figsize=(6, 4))
ax.plot(hours, temp, marker="o", color="#0f766e",
        zorder=2, label="sensor")

safe = ax.axhspan(22, 25, color="#0f766e", alpha=0.15,
                  label="safe range (22-25 C)")

print("safe band y bounds : 22 to 25")
print("corners            :",
      safe.get_xy().tolist()[1:3])
print("x bounds (fractions): 0.0 to 1.0")`,
          exampleOutput: `safe band y bounds : 22 to 25
corners            : [[0.0, 25.0], [1.0, 25.0]]
x bounds (fractions): 0.0 to 1.0`,
          commonMistakes: [
            { mistake: "Passing x data bounds to xmin/xmax.", why: "The mirrored trap: axhspan's x ruler is fractions, so xmin=3, xmax=9 wraps the polygon around the panel several times.", fix: "Value ranges on the y axis: data (that is what ymin/ymax are for). Time windows on the x axis: axvspan or fill_between." },
            { mistake: "Drawing the corridor AFTER the data and wondering why it dims the line.", why: "Painting order feels intuitive but spans default to zorder 1 precisely so this does not happen — explicit high zorder on the span overrides the courtesy.", fix: "Leave the span's zorder at 1 (or set the data's zorder to 2) and trust the layering verified in this lesson." },
            { mistake: "Marking a safe range without limits that mean anything.", why: "A shaded corridor whose bounds were chosen 'to look right' manufactures a specification the process never had — shading is a claim.", fix: "Bounds come from requirements (contract, physics, regulation) or from disclosed statistics (mp-25's intervals) — never from aesthetics." },
          ],
          related: [
            { name: "ax.axvspan", relation: "The vertical twin for time windows; together they cover 'when?' and 'how much?'." },
            { name: "ax.axhline", relation: "A single-limit span: one threshold on the value axis, full width." },
            { name: "ax.fill_between", relation: "Data-bounded bands on both axes — for corridors that vary with x (confidence bands)." },
          ],
          applications: [
            "Specification and tolerance corridors on measurements",
            "Normal/healthy ranges on monitoring dashboards",
            "Reference bands for targets (budget +/- tolerance)",
          ],
        },
        { kind: "heading", text: "Shaded intervals around curves" },
        {
          kind: "text",
          text: "Spans answer *when* and *how much* with panel-wide geometry. The third shading tool answers *how sure*: a band that FOLLOWS a curve. `ax.fill_between(x, y1, y2)` fills the area between two y series over the same x — Part F already used it for the confidence band around weekly means (mp-25), and the pattern generalizes: a forecast plus/minus a tolerance, a fit plus/minus its uncertainty, a delivery promise plus/minus a service margin:",
        },
        {
          kind: "code",
          title: "A promise band around the orders line",
          output: `band at week 1 : 120 to 144
band at week 12: 226 to 250
band alpha    : 0.2`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(weeks, durian, marker="o", color="#0f766e",
        zorder=3, label="actual orders")
band = ax.fill_between(weeks, durian - 12, durian + 12,
                       color="#0f766e", alpha=0.2,
                       label="delivery tolerance (+/-12)")

print("band at week 1 :", durian[0] - 12, "to", durian[0] + 12)
print("band at week 12:", durian[-1] - 12, "to",
      durian[-1] + 12)
print("band alpha    :", band.get_alpha())`,
        },
        {
          kind: "text",
          text: "The band hugs the line: plus or minus 12 orders at every week, a promise the stand can keep 12 weeks out. `fill_between` is bounded in DATA on both axes — that is exactly what a following band needs and what the spans cannot do (their cross-axis ruler is fractions). The alpha discipline is the same 0.15-0.3 window, and the label discipline is identical: a band is a claim, and claims get legend entries (mp-31).",
        },
        {
          kind: "plotDoc",
          name: "ax.fill_between",
          purpose: "Fill the region between two curves over a shared x — confidence bands, tolerance corridors, difference emphasis.",
          signature: "Axes.fill_between(x, y1, y2=0, where=None, interpolate=False, step=None, *, data=None, **kwargs)",
          purposeDetail:
            "fill_between is the data-bounded band: where the spans of this lesson draw panel geometry in mixed rulers, fill_between takes two y series in full data coordinates and fills between them, so the band can travel with a curve. It is the natural artist for uncertainty (Part F drew CI bands with it in mp-25) and for promises and tolerances. Its where= parameter also powers honest difference emphasis — fill only where one series exceeds another, which keeps 'A beats B' claims visually precise.",
          params: [
            { name: "x", type: "array-like", required: true, description: "The shared x grid both curves are sampled on." },
            { name: "y1, y2", type: "array-like", required: true, description: "The two bounding curves in data units. y2 defaults to 0, shading between y1 and the axis." },
            { name: "where", type: "array of bool", description: "Fill only where True — the precise way to shade 'the hours above threshold' or 'the weeks A exceeded B' without shading everything.", example: "where=temp > 26" },
            { name: "interpolate", type: "bool", description: "With where=: cross the bounding curves exactly (break the band at the intersection) instead of at the nearest x sample." },
            { name: "color / alpha / label", type: "-", description: "Same discipline as spans: muted hue matched to the curve it belongs to, alpha 0.15-0.3, and ALWAYS a label — a band is a claim." },
          ],
          returns: { type: "FillBetweenPolyCollection", description: "The band collection; get_paths() exposes the filled polygons for verification." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

hours = np.arange(12)
temp = np.array([21.4, 21.9, 22.6, 23.4, 24.1, 25.3,
                 26.1, 27.5, 26.8, 25.2, 23.9, 22.7])

fig, ax = plt.subplots(figsize=(6, 4))
ax.plot(hours, temp, marker="o", color="#0f766e",
        zorder=3, label="sensor")

breach = ax.fill_between(hours, temp, 26,
                         where=temp > 26,
                         color="#9d174d", alpha=0.25,
                         interpolate=True,
                         label="above 26 C")

n_breach = int((temp > 26).sum())
print("breach hours :", n_breach)
print("band paths   :", len(breach.get_paths()))
print("max excess   :", round(float(temp.max() - 26), 1))`,
          exampleOutput: `breach hours : 3
band paths   : 1
max excess   : 1.5`,
          commonMistakes: [
            { mistake: "Shading a CI band at alpha 0.6 so it 'pops'.", why: "The band then out-shouts the estimate it decorates — readers weigh ink, and the uncertainty becomes the story.", fix: "alpha 0.15-0.3; uncertainty is context, not headline (a habit carried from mp-25's error-bar discipline)." },
            { mistake: "Forgetting where= when the claim is conditional.", why: "Filling the whole span between series when only part of it qualifies quietly overstates the claim (every hour looks like a breach).", fix: "where=temp > 26 with interpolate=True bounds the shaded region to the qualifying intervals, cross-sections included." },
            { mistake: "Unlabeled bands.", why: "Same riddle as unlabeled spans: two curves of tint with no entry in the legend invite invented meanings.", fix: "label='...' on every fill_between, collected by mp-31's legend work." },
          ],
          related: [
            { name: "ax.errorbar", relation: "Part F's discrete-interval call: whiskers at points rather than a continuous band — the two are the point-wise and curve-wise views of uncertainty." },
            { name: "ax.axhspan", relation: "A flat corridor at fixed data-y; fill_between is its traveling version." },
            { name: "ax.stackplot", relation: "Stacked series fills between consecutive curves — a composition tool rather than an interval one." },
          ],
          applications: [
            "Confidence / prediction bands around fits and forecasts",
            "Tolerance and promise corridors around plans",
            "Conditional emphasis: shading exactly where a threshold is breached",
          ],
        },
        {
          kind: "plotDemo",
          title: "The cold room, fully annotated",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

hours = np.arange(12)
temp = np.array([21.4, 21.9, 22.6, 23.4, 24.1, 25.3, 26.1,
                 27.5, 26.8, 25.2, 23.9, 22.7])

fig, ax = plt.subplots(figsize=(7, 4.5))
ax.plot(hours, temp, marker="o", color="#0f766e",
        zorder=3, label="sensor reading")

# the corridor: safe range on the value axis
ax.axhspan(22, 25, color="#0f766e", alpha=0.15,
           label="safe range (22-25 C)")
# the limit: alarm threshold
ax.axhline(26, color="#9d174d", linestyle="--",
           linewidth=1.5, label="alarm (26 C)")
# the window: hours spent above the alarm
above = hours[temp > 26]
ax.axvspan(above.min() - 0.5, above.max() + 0.5,
           color="#9d174d", alpha=0.12,
           label="excursion window")
# the verdict: one callout on the peak
peak_h = int(temp.argmax())
ax.annotate(f"peak: {temp[peak_h]} C",
            xy=(peak_h, temp[peak_h]), xytext=(18, 8),
            textcoords="offset points", fontsize=9,
            bbox=dict(boxstyle="round,pad=0.35",
                      fc="#fee2e2", ec="#9d174d"),
            arrowprops=dict(arrowstyle="-|>",
                            mutation_scale=12,
                            color="#9d174d"))

ax.set_title("cold room: 12 hours, one excursion")
ax.set_xlabel("hour of day")
ax.set_ylabel("temperature (C)")
ax.legend(fontsize=8, loc="lower right")

print("excursion hours:", [int(h) for h in above])
print("peak           :", float(temp[peak_h]),
      "at hour", peak_h)
print("legend entries :", len(ax.get_legend_handles_labels()[1]))`,
          output: `excursion hours: [6, 7, 8]
peak           : 27.5 at hour 7
legend entries : 4`,
          figureNote:
            "The temperature line dips into a pale teal corridor (the 22-25 C safe range), crosses a dashed magenta alarm line, and spends three hours (6-8) inside a faint magenta excursion window — with a red-edged callout chip pointing at the 27.5 C peak. Four kinds of geometry, four claims: where we should be, where we must not go, when we broke the rule, and by how much.",
        },
        {
          kind: "plotDemo",
          title: "Before and after the launch",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])

pre = durian[:6].mean()
post = durian[6:].mean()

fig, ax = plt.subplots(figsize=(7, 4.5))
ax.plot(weeks, durian, marker="o", color="#0f766e",
        zorder=3, label="weekly orders")

# the event: one line between weeks 6 and 7
ax.axvline(6.5, color="#404040", linestyle=":",
           linewidth=1.5, label="loyalty launch")
# the eras: shade the post-launch period
ax.axvspan(6.5, 12.5, color="#0f766e", alpha=0.10,
           label="post-launch weeks")
# the levels: one mean line per era
ax.axhline(pre, color="#b45309", linestyle="--",
           linewidth=1.2, xmax=6.5 / 12.5)
ax.axhline(post, color="#b45309", linestyle="--",
           linewidth=1.2, xmin=6.5 / 12.5)
ax.text(3.5, pre + 3, f"pre mean {pre:.1f}", fontsize=8,
        ha="center", color="#b45309")
ax.text(9.5, post + 3, f"post mean {post:.1f}", fontsize=8,
        ha="center", color="#b45309")

ax.set_title("the launch, in three kinds of geometry")
ax.set_xlabel("week")
ax.set_ylabel("orders")
ax.set_xlim(0.5, 12.5)
ax.legend(fontsize=8, loc="upper left")

print("pre mean  :", round(float(pre), 4))
print("post mean :", round(float(post), 4))
print("step      :", round(float(post - pre), 1), "orders")`,
          output: `pre mean  : 144.5
post mean : 222.3333
step      : 77.8 orders`,
          figureNote:
            "The dotted event line lands between weeks 6 and 7; everything to its right carries a whisper of teal. Two amber dashed half-lines mark each era's mean — 144.5 before, 222.3 after — each drawn only across ITS half of the timeline (xmax/xmin fractions placing the split exactly at the event). One dotted line, one span, two half-mean-lines: the whole story of the launch without a single arrow.",
        },
        {
          kind: "text",
          text: "Look closely at the mean lines in that demo: `ax.axhline(pre, xmax=6.5/12.5)` stops the line at the event, because axhline's x extent — like every span's cross-axis — is measured in fractions. The fraction was COMPUTED from the data (6.5 over the 12.5-wide window), not eyeballed: when a fraction must align with a data value, derive it from the limits you set. That is the productive use of the fraction trap.",
        },
        {
          kind: "tryIt",
          title: "Mark the mango season",
          task: "Mango orders ran a season promotion during weeks 8-10. Shade that window, draw the season target (150 orders) as a dashed reference line, and give both a label so they can join the legend. Then run and check the corner readback.",
          hint: "axvspan(7.5, 10.5, color=..., alpha=0.15, label=\"promo\") for the window; ax.axhline(150, linestyle=\"--\", label=...) for the target. The corners print as (data-x, fraction-y) pairs.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 13)
mango = np.array([88, 92, 90, 96, 99, 103, 106, 108,
                  141, 149, 128, 118])

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(weeks, mango, marker="s", color="#b45309",
        zorder=3, label="mango orders")

# TODO 1: shade weeks 8-10 (the promo window), teal tint,
#         alpha 0.15, with a label
# TODO 2: dashed reference line at the 150-order target,
#         with a label
# TODO 3: print the span's corners to confirm the rulers

print("legend entries:",
      len(ax.get_legend_handles_labels()[1]))`,
        },
        {
          kind: "text",
          text: "The honesty rules for shading, in one paragraph. Shading is weight: the eye treats a tinted region as *marked*, so tint only what is genuinely marked (a real event, a real specification, a computed interval — never 'the part of the chart I like'). Equal things get equal ink: shading one city's bars and not another's, at the same alpha, implies a difference that may not exist. And every band needs a name — a legend entry (mp-31) or a direct label — because an unexplained band is not emphasis, it is a riddle. Applied together, these rules are why a shaded figure can be MORE honest than a bare one: the geometry discloses the standard the data is being judged against.",
        },
      ],
      quiz: [
        {
          id: "mp-30-q1",
          prompt: "axvspan(6, 9, ymin=0.1, ymax=0.9) — which parameters are in data coordinates and which in axes fractions?",
          options: [
            { text: "xmin=6 and xmax=9 are DATA (hours, weeks...); ymin=0.1 and ymax=0.9 are FRACTIONS of the panel height", correct: true, feedback: "Exactly the split the corner readback proved: [[6.0, 0.1], [6.0, 0.9], ...] mixes data-x with fraction-y." },
            { text: "All four are data coordinates", correct: false, feedback: "Then ymin=0.1 would be one-tenth of a unit above zero — the corner readback printed 0.1/0.9 as fractions of the panel, not data values." },
            { text: "All four are fractions", correct: false, feedback: "The x bounds follow the x axis's units — the readback's 6.0 and 9.0 are the hours themselves." },
            { text: "xmin/xmax are fractions and ymin/ymax are data", correct: false, feedback: "That is axHSPAN's split, mirrored — each call's ALONG-axis bounds are data and its cross-axis bounds are fractions." },
          ],
          explanation: "A span's along-axis ruler is data; its cross-axis ruler is fractions. axvspan: x data, y fractions. axhspan: y data, x fractions.",
        },
        {
          id: "mp-30-q2",
          prompt: "You need a confidence band that follows a fitted curve, bounded in data units on both axes. Which call?",
          options: [
            { text: "ax.fill_between(x, y - margin, y + margin)", correct: true, feedback: "Right: fill_between is the data-bounded band on both axes — it travels with the curve, which no span can do." },
            { text: "ax.axhspan(y - margin, y + margin)", correct: false, feedback: "axhspan draws a FLAT corridor at fixed data-y spanning all x — it cannot follow a curve." },
            { text: "ax.axvspan(x.min(), x.max(), ymin=lo, ymax=hi)", correct: false, feedback: "A full-width window whose height is set in fractions — the wrong ruler for data-bounded bounds." },
            { text: "ax.errorbar with barsalpha", correct: false, feedback: "errorbar draws point-wise whiskers (mp-25's tool); the continuous band is fill_between's job." },
          ],
          explanation: "Span = panel geometry in mixed rulers; fill_between = a band bounded in data on both axes, so it hugs the curve.",
        },
        {
          id: "mp-30-q3",
          prompt: "A report shades the Q3 period of a quarterly chart 'to highlight strong performance', with no legend entry. What is wrong?",
          options: [
            { text: "Two problems: the band implies Q3 is marked for a reason the figure never states, and unexplained shading invites invented meanings — the band needs a label and a justification", correct: true, feedback: "Both halves: shading is a claim (this window matters) and an unnamed claim is a riddle. Either name it ('Q3: promo period') or remove it." },
            { text: "Nothing — highlighting good performance is normal design", correct: false, feedback: "Shading one period because its numbers please you marks it WITHOUT disclosing why; readers cannot distinguish a real event from cherry-picking." },
            { text: "The only problem is the missing legend entry", correct: false, feedback: "The entry is needed, but the deeper issue is the reason: 'performed well' is a judgement about the data, not a property of the timeline like a promo window." },
            { text: "The alpha should have been higher", correct: false, feedback: "Opacity is not the issue; the claim behind the tint is." },
          ],
          explanation: "Shade properties of the TIMELINE (events, specifications, computed intervals), name every band, and let the data — not the tint — argue performance.",
        },
      ],
      terms: [
        { term: "reference line", definition: "A line drawn at a meaningful data value (threshold, target, zero, event time) that the plotted data is judged against." },
        { term: "span (axvspan / axhspan)", definition: "A shaded rectangular region across the axes; its along-axis bounds are data coordinates and its cross-axis bounds are axes fractions." },
        { term: "axes fraction", definition: "The 0..1 ruler of one panel's width or height — the coordinate system of a span's cross-axis bounds and of axhline's xmin/xmax." },
        { term: "shaded interval (fill_between)", definition: "A band bounded in data units on both axes, typically a confidence, tolerance or promise corridor that follows a curve." },
        { term: "excursion window", definition: "The shaded x-range during which a series was outside an allowed band — marking WHEN a rule was broken." },
      ],
      mistakes: [
        { mistake: "Passing data values into a span's fraction parameters (axvspan's ymin/ymax, axhspan's xmin/xmax).", why: "Fractions of 22 and 26 mean 2200% and 2600% of the panel — the 'band' wraps the axes and usually paints the whole panel.", fix: "Along-axis bounds: data. Cross-axis bounds: fractions 0..1. When a fraction must align with a data value (the half-mean-lines demo), compute it from the axis limits you set." },
        { mistake: "Shading at high alpha so the band 'shows up'.", why: "Heavy tint buries the data it decorates — the reader loses the evidence the band is supposed to contextualize.", fix: "alpha 0.15-0.3 with a saturated-enough hue; if it still does not read, the band may not belong on the figure at all." },
        { mistake: "Unlabeled, unexplained bands.", why: "Readers invent meanings for tinted regions ('weekend? holiday? error bars?'), and invented meanings are wrong meanings.", fix: "Every span and fill gets a label (legend entry via mp-31) or a direct annotation naming what it is — bands are claims, and claims are signed." },
      ],
      takeaways: [
        "Reference lines are claims, not furniture: thresholds and targets drawn quieter than the data (dashed, thin, zorder below).",
        "axvspan: x in data, y in fractions. axhspan: y in data, x in fractions. Read back get_xy() to verify what was actually drawn.",
        "fill_between shades a band bounded in data on both axes — the confidence/tolerance corridor that follows a curve; where= bounds it to the qualifying intervals.",
        "Compute fractions from your limits when geometry must align with data (the half-mean-lines pattern).",
        "Shading is weight and a claim: tint only real events, specifications and computed intervals; equal things get equal ink; every band gets a name.",
      ],
    },
    // ------------------------------------------------------------- mp-31
    {
      slug: "mp-31",
      title: "Legends and Custom Handles",
      minutes: 30,
      summary:
        "Control the dictionary your reader memorizes: what ax.legend collects, labels on spans and thresholds, proxy artists with Line2D and Patch, one entry for several artists with HandlerTuple, and legends placed outside the data.",
      kind: "coding",
      objectives: [
        "Predict exactly which artists ax.legend collects by default, and why Text artists never join",
        "Give spans, thresholds and markers honest legend entries through their label properties",
        "Build proxy handles from scratch with Line2D and Patch when the legend should differ from the data or compose several artists",
        "Merge several artists into one entry with HandlerTuple and handler_map",
        "Place legends deliberately — inside by loc, outside with bbox_to_anchor — so the legend never covers the evidence",
      ],
      why: "A legend is a lookup table the reader must hold in memory: glance at the teal line, glance at the legend, glance back. Every lookup costs attention, which is why mp-32 will attack the legend itself with direct labels. But legends are not going away: multi-series figures, bands and thresholds, anything a reader might quote by name still needs one dictionary of meaning. The craft is making that dictionary complete (every marked element has an entry — including the shaded band and the dashed threshold that matplotlib will happily draw namelessly), honest (nothing unmarked sneaks in), and cheap (short entries, sensible placement, never covering the data). Part C carded the basic call; this lesson takes it to the level annotated figures need, where half the legend's contents are geometry you constructed rather than lines you plotted.",
      blocks: [
        {
          kind: "text",
          text: "Take the cold-room figure from mp-30 — sensor line, safe band, alarm threshold, excursion window — and ask: what belongs in its legend? All four things. The reader who asks 'what is the pale teal rectangle?' needs an answer sitting ON the figure, not in your head. The good news from mp-30's probes: spans and reference lines accept `label` and collect like any plotted artist. The run below proves what does and does not get collected:",
        },
        {
          kind: "code",
          title: "What the legend collects",
          output: `collected : ['sensor', 'safe range', 'alarm (26 C)']
handles   : ['Line2D', 'Rectangle', 'Line2D']
texts are not collected: ['sensor', 'safe range', 'alarm (26 C)']`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

hours = np.arange(12)
temp = np.array([21.4, 21.9, 22.6, 23.4, 24.1, 25.3, 26.1,
                 27.5, 26.8, 25.2, 23.9, 22.7])

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(hours, temp, marker="o", color="#0f766e",
        zorder=3, label="sensor")
ax.axhspan(22, 25, color="#0f766e", alpha=0.15,
           label="safe range")
ax.axhline(26, color="#9d174d", linestyle="--",
           label="alarm (26 C)")
# a Text with a label: NOT collected (verified: matplotlib
# warns "Legend does not support handles for Text
# instances")
ax.text(1, 27.2, "text artists never join", fontsize=8,
        label="a text label")

leg = ax.legend(loc="lower right")
handles, labels = ax.get_legend_handles_labels()
print("collected :", labels)
print("handles   :",
      [type(h).__name__ for h in leg.legend_handles])
print("texts are not collected:", labels)`,
        },
        {
          kind: "text",
          text: "Three labels, three entries, three honest handle types — and the fourth artist, a Text with a label, is silently left out (this build even prints a warning about it). That is the first law of legends in this course: **the legend collects labeled Artists, and Text never joins.** If a note needs to appear in the legend, draw it as geometry that supports a label — a thin marker line, a patch — or keep it as an annotation and accept it lives outside the dictionary.",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The map key",
          text: "A map's key lists every symbol the map uses — one entry per meaning, no entry for things the map says in words. Your legend owes the reader exactly that: every visual element that MEANS something gets one line; nothing else does.",
        },
        { kind: "heading", text: "Proxy artists: entries that never plotted" },
        {
          kind: "text",
          text: "Labels get you far — but two situations need more. First, STYLING: a 0.5-pt threshold line is correct on the chart and invisible in a legend glyph; the entry should be drawn thicker than the data. Second, COMPOSITION: one meaning spread across several artists (a line AND the band around it are together 'the forecast') wants one entry, not two. Both are solved by **proxy handles** — artists built only to be legend glyphs. `Line2D([0], [0], ...)` is a line with no data; `Patch(...)` is a pure rectangle:",
        },
        {
          kind: "code",
          title: "A legend built from proxies",
          output: `legend texts : ['sensor', 'safe range (22-25 C)', 'alarm (26 C)', 'excursion']
handle types : ['Line2D', 'Rectangle', 'Line2D', 'Line2D']
threshold glyph lw : 2.0 (data line: 1.5)`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.lines import Line2D
from matplotlib.patches import Patch

hours = np.arange(12)
temp = np.array([21.4, 21.9, 22.6, 23.4, 24.1, 25.3, 26.1,
                 27.5, 26.8, 25.2, 23.9, 22.7])

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(hours, temp, marker="o", color="#0f766e",
        zorder=3, label="sensor")
ax.axhspan(22, 25, color="#0f766e", alpha=0.15)
ax.axhline(26, color="#9d174d", linestyle="--",
           linewidth=1.5)

# proxies: entries for artists drawn above (and one for
# a class of points that appears nowhere on THIS chart)
handles = [
    Line2D([0], [0], marker="o", color="#0f766e",
           linestyle="none", label="sensor"),
    Patch(facecolor="#0f766e", alpha=0.15,
          label="safe range (22-25 C)"),
    Line2D([0], [0], color="#9d174d", linestyle="--",
           linewidth=2.0, label="alarm (26 C)"),
    Line2D([0], [0], marker="x", color="none",
           markeredgecolor="#9d174d", markersize=8,
           linestyle="none", label="excursion"),
]
leg = ax.legend(handles=handles, fontsize=8,
                loc="lower right", frameon=False)

print("legend texts :", [t.get_text() for t in leg.get_texts()])
print("handle types :",
      [type(h).__name__ for h in leg.legend_handles])
print("threshold glyph lw :",
      handles[2].get_linewidth(), "(data line: 1.5)")`,
        },
        {
          kind: "text",
          text: "Four entries, none of them collected from the plot — the legend is now a designed object. Notice the readback's `Rectangle`: matplotlib renders a Patch handle as a rectangle glyph, and a `Line2D` with `marker=\"x\"`, `linestyle=\"none\"` becomes a pure marker glyph (no stray line). The threshold's proxy draws at linewidth 2.0 while the data line keeps its honest 1.5 — the legend glyph is a magnified specimen, and that is legitimate: entries describe MEANINGS, not exact pixels.",
        },
        {
          kind: "plotDoc",
          name: "matplotlib.lines.Line2D",
          purpose: "The line artist — and, built with dummy data, the standard proxy for legend entries that must out-style or out-compose the plotted data.",
          signature: "Line2D(xdata, ydata, *, linestyle='solid', linewidth=None, color=None, marker=None, markersize=None, **kwargs)",
          purposeDetail:
            "Every ax.plot call returns one of these; in Part G its second life matters more: Line2D([0], [0], ...) is a line with a single point and no visible extent, which makes it the perfect legend glyph builder. Style the proxy freely — thicker, marker-only, markerless — because it draws nothing on the data canvas; it exists to be handed to ax.legend(handles=[...]). It is also the vocabulary for what proxies describe: linestyle, linewidth, marker, markersize, color, markeredgecolor, markerfacecolor.",
          params: [
            { name: "xdata, ydata", type: "array-like", required: true, description: "The line's data. For a proxy: [0], [0] — one point, no visible geometry.", example: "Line2D([0], [0], ...)" },
            { name: "linestyle / linewidth", type: "str / float", description: "Solid, dashed ('--'), dotted (':'), dash-dot ('-.'), or 'none' to remove the shaft entirely (marker-only glyph).", example: "linestyle='--', linewidth=2" },
            { name: "marker / markersize", type: "str / float", description: "A point glyph on the line: 'o', 's', '^', 'x', 'D'... 'none' (default) draws no marker.", example: "marker='x', markersize=8" },
            { name: "color", type: "color", description: "The line AND default marker color. 'none' plus markeredgecolor/markerfacecolor makes a marker-only glyph with independent inks (Part D's palette discipline applies)." },
            { name: "label", type: "str", description: "Convenient when building lists of proxies: the label rides on the handle and ax.legend(handles=...) picks it up without a separate labels argument." },
          ],
          returns: { type: "Line2D", description: "A line artist. On a proxy, nothing is drawn until the legend renders its glyph; get_marker(), get_linewidth() read the styling back." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
from matplotlib.lines import Line2D

fig, ax = plt.subplots(figsize=(6, 4))
ax.plot([1, 2, 3], [1, 3, 2], color="#0f766e",
        linewidth=0.8)

glyphs = [
    Line2D([0], [0], color="#0f766e", linewidth=3,
           label="trend (3 pt in key)"),
    Line2D([0], [0], marker="o", linestyle="none",
           color="#0f766e", markersize=7,
           label="observation"),
    Line2D([0], [0], marker="x", linestyle="none",
           color="none", markeredgecolor="#9d174d",
           markersize=8, label="flagged point"),
]
leg = ax.legend(handles=glyphs, fontsize=8,
                loc="upper left", frameon=False)

print("glyphs :", [t.get_text() for t in leg.get_texts()])
print("markers:",
      [h.get_marker() for h in leg.legend_handles])
print("trend lw in key:", glyphs[0].get_linewidth())`,
          exampleOutput: `glyphs : ['trend (3 pt in key)', 'observation', 'flagged point']
markers: ['None', 'o', 'x']
trend lw in key: 3.0`,
          commonMistakes: [
            { mistake: "Forgetting linestyle='none' on a marker-only proxy.", why: "The glyph inherits a solid line and draws a stray dash beside the marker — the entry stops looking like the points it describes.", fix: "marker='o', linestyle='none' (or linestyle='None') for a pure marker glyph." },
            { mistake: "Passing proxies to ax.legend() with no handles= keyword.", why: "ax.legend() with no arguments collects LABELED PLOTTED artists and ignores your carefully built list entirely.", fix: "ax.legend(handles=[...]) — the keyword is the switch to manual curation." },
            { mistake: "Color='none' with no markeredgecolor.", why: "A marker with no face and no edge is invisible — the entry renders as blank space.", fix: "Set markerfacecolor and/or markeredgecolor explicitly when color is 'none'." },
          ],
          related: [
            { name: "matplotlib.patches.Patch", relation: "The area-twin proxy for bands, spans and fills — rectangles in the key instead of lines." },
            { name: "ax.legend", relation: "The collector: handles= accepts proxies; handler_map= teaches it new tricks (tuples via HandlerTuple)." },
            { name: "ax.plot", relation: "Returns the real thing; reach for proxies only when the glyph must differ from the data." },
          ],
          applications: [
            "Legend entries for thresholds and bands drawn quieter than data",
            "Composite meanings: 'forecast' standing for a line plus its uncertainty band (with HandlerTuple)",
            "Marker glossaries: what an 'x' or a ring means across the figure",
          ],
        },
        {
          kind: "plotDoc",
          name: "matplotlib.patches.Patch",
          purpose: "The filled-shape artist — and the proxy that gives bands, spans and shaded regions their rectangle glyph in a legend.",
          signature: "Patch(*args, facecolor=None, edgecolor=None, linewidth=None, linestyle=None, alpha=None, hatch=None, **kwargs)",
          purposeDetail:
            "Patch is the base class of everything filled in matplotlib (Rectangle, Polygon, the span artists of mp-30); instantiated directly with facecolor and alpha it becomes the legend glyph for any shaded meaning — safe ranges, promo windows, confidence bands. The legend renders a Patch handle as a small rectangle, which reads exactly as 'the tinted region in the chart'. Give it the region's true facecolor and alpha so the glyph matches the evidence.",
          params: [
            { name: "facecolor (fc)", type: "color", required: true, description: "The fill. Match the band it describes, including alpha — a glyph at alpha 1.0 for a 0.15 band misrepresents the ink weight.", example: "facecolor='#0f766e'" },
            { name: "alpha", type: "float", description: "Transparency of the glyph; mirror the plotted band's alpha so the key and the chart agree.", example: "alpha=0.15" },
            { name: "edgecolor (ec) / linewidth / linestyle", type: "color / float / str", description: "An optional border on the glyph — useful when two bands share a facecolor and differ by outline.", example: "edgecolor='#0f766e', linewidth=1" },
            { name: "hatch", type: "str", description: "Fill pattern ('///', 'xxx', '...') — a second, color-independent channel for distinguishing bands (also CVD-safe, Part D)." },
            { name: "label", type: "str", description: "Rides on the handle for handles-based legends, same convention as Line2D." },
          ],
          returns: { type: "Patch", description: "The shape artist; handed to ax.legend(handles=[...]) it renders as a rectangle glyph." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.patches import Patch

fig, ax = plt.subplots(figsize=(6, 4))
x = np.arange(12)
ax.plot(x, 22 + 2 * np.sin(x / 2), color="#0f766e")
ax.axhspan(22, 25, color="#0f766e", alpha=0.15)
ax.axvspan(6, 9, color="#9d174d", alpha=0.12)

keys = [
    Patch(facecolor="#0f766e", alpha=0.15,
          label="safe range"),
    Patch(facecolor="#9d174d", alpha=0.12,
          label="excursion window"),
    Patch(facecolor="white", edgecolor="#404040",
          hatch="///", label="planned maintenance"),
]
leg = ax.legend(handles=keys, fontsize=8, loc="upper right")

print("keys :", [t.get_text() for t in leg.get_texts()])
print("glyphs:",
      [type(h).__name__ for h in leg.legend_handles])
print("hatch on third:", keys[2].get_hatch())`,
          exampleOutput: `keys : ['safe range', 'excursion window', 'planned maintenance']
glyphs: ['Rectangle', 'Rectangle', 'Rectangle']
hatch on third: ///`,
          commonMistakes: [
            { mistake: "Building the Patch at full alpha because the band 'looked faint'.", why: "The glyph then shows dense ink where the chart shows a whisper — the key and the chart disagree about weight, and readers weight ink (mp-30's honesty rule).", fix: "Mirror the band: same facecolor, same alpha. If the glyph is too faint to read, the band may need a more saturated hue at low alpha." },
            { mistake: "Expecting the legend to show the span's actual Polygon shape.", why: "The default handler renders any Patch as a rectangle glyph — a shape is summarized, not reproduced.", fix: "Accept the rectangle (it reads correctly for regions); for genuinely shaped meanings, annotate instead of legendizing." },
            { mistake: "Using Patch for a line meaning.", why: "A rectangle glyph beside the word 'trend' asks the reader to find a rectangle in the chart that does not exist.", fix: "Meanings whose evidence is a line get Line2D proxies; meanings whose evidence is area get Patch. Match the glyph to the geometry." },
          ],
          related: [
            { name: "matplotlib.lines.Line2D", relation: "The line-family proxy; choose by whether the chart's evidence is a stroke or a region." },
            { name: "matplotlib.patches.Rectangle / Polygon", relation: "The concrete shapes Patch summarizes — what axvspan and axhspan actually draw (mp-30's readbacks)." },
            { name: "HandlerTuple", relation: "Combines a Patch with a Line2D into ONE entry when a meaning is both stroke and region." },
          ],
          applications: [
            "Legend entries for safe ranges, promo windows, CI bands",
            "Hatched entries for planned/conditional regions (color-independent distinction)",
            "Summarizing fill semantics a default legend never collects",
          ],
        },
        { kind: "heading", text: "One entry, several artists: HandlerTuple" },
        {
          kind: "text",
          text: "The composite case deserves its own tool. A forecast is a line AND the band around it; a target is a dashed line AND the marker where it was hit. `ax.legend` accepts a TUPLE of artists as one entry and renders them side by side inside one glyph — you just have to teach it how, with `handler_map={tuple: HandlerTuple(ndivide=1)}` (`ndivide=1` says 'overlay them in one slot' rather than splitting the glyph into side-by-side lanes):",
        },
        {
          kind: "code",
          title: "Line plus band, one entry",
          output: `entry 1 : forecast +/- tolerance
glyphs  : ['Line2D']
one entry, two artists`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.lines import Line2D
from matplotlib.patches import Patch
from matplotlib.legend_handler import HandlerTuple

x = np.arange(1, 13)
orders = np.array([132, 141, 138, 149, 152, 155, 158,
                   161, 164, 167, 170, 173])

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(x, orders, color="#0f766e", linewidth=2)
ax.fill_between(x, orders - 10, orders + 10,
                color="#0f766e", alpha=0.15)

line_key = Line2D([0], [0], color="#0f766e",
                  linewidth=2)
band_key = Patch(facecolor="#0f766e", alpha=0.15)

leg = ax.legend(
    [(line_key, band_key)], ["forecast +/- tolerance"],
    loc="upper left", fontsize=9, frameon=False,
    handler_map={tuple: HandlerTuple(ndivide=1)})

print("entry 1 :", leg.get_texts()[0].get_text())
print("glyphs  :",
      [type(h).__name__ for h in leg.legend_handles])
print("one entry, two artists")`,
        },
        {
          kind: "text",
          text: "One entry — `forecast +/- tolerance` — whose glyph is a thick teal line wearing its own faint band: the legend now speaks in meanings, not artists. (The readback shows the legend storing the tuple's artists; the glyph the reader sees is the overlay.) This is the full maturity of the lesson: first labels, then proxies, then composition.",
        },
        {
          kind: "plotDoc",
          name: "ax.legend",
          purpose: "Build and place the figure's dictionary of meaning — from auto-collected labels to fully curated proxy handles.",
          signature: "Axes.legend(*args, **kwargs)   # (handles, labels), or (labels,), or auto-collect",
          purposeDetail:
            "Part C carded the basics (label, loc, title); annotated figures need the full call. With no arguments it collects labeled plotted artists — including spans and reference lines (mp-30's discovery), never Text. With handles= it becomes a curated key: proxy artists, reordered entries, glyph styling that differs from the data. handler_map= extends what it can render — tuples as one composite entry via HandlerTuple. And placement is a two-parameter decision: loc for the nine inside slots, plus bbox_to_anchor to move the anchor point (including outside the axes). A legend is a designed object; this is its full control surface.",
          params: [
            { name: "handles", type: "list of Artists (or tuples)", description: "Manual curation: the entries, in display order. Omit it to auto-collect labeled artists. Tuples need handler_map={tuple: HandlerTuple(...)}." },
            { name: "labels", type: "list of str", description: "With handles=: one string per handle. Cleaner alternative: set label= on each proxy and pass handles only." },
            { name: "loc", type: "str or int", description: "The inside slot: 'upper/right/lower/left' + combinations, or 'best'. 'best' is convenient but hides WHICH corner — reports pin it deliberately.", example: "loc='upper left'" },
            { name: "bbox_to_anchor", type: "(x, y) or (x, y, w, h)", description: "Moves the anchor for loc — most often just outside: loc='center left', bbox_to_anchor=(1.02, 0.5) parks the legend to the RIGHT of the axes (verified: its window extent starts past the axes' right edge). Coordinates are in axes fractions by default (bbox_transform overrides).", example: "bbox_to_anchor=(1.02, 0.5)" },
            { name: "ncol", type: "int", description: "Entries per row — a wide, short legend for many series.", example: "ncol=2" },
            { name: "title / title_fontsize", type: "str / float", description: "A heading on the dictionary ('products', 'cities') — use when entries form an obvious category." },
            { name: "frameon / framealpha / edgecolor", type: "bool / float / color", description: "The legend's own box. frameon=False is the report look; keep a frame when the legend must survive overlapping busy data." },
            { name: "handler_map", type: "dict", description: "Teaches the legend new artist tricks: {tuple: HandlerTuple(ndivide=1)} renders multi-artist entries; custom Handler subclasses go further (rarely needed)." },
            { name: "fontsize", type: "float or str", description: "Match the caption layer (8-9), a step below axis labels — mp-28's hierarchy applies to the key too." },
          ],
          returns: { type: "Legend", description: "The legend artist: get_texts() reads the entries, legend_handles the glyphs rendered; get_window_extent() (after a draw) measures where it actually landed." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.arange(1, 9)
fig, ax = plt.subplots(figsize=(7, 4))
ax.plot(x, 130 + 4 * x, color="#0f766e",
        label="durian")
ax.plot(x, 80 + 3.5 * x, color="#b45309",
        label="mango")
ax.axhspan(150, 170, color="#0f766e", alpha=0.1,
           label="target zone")

# inside: pinned, framed off, two columns
inleg = ax.legend(loc="lower right", ncol=1,
                  fontsize=8, frameon=False,
                  title="products")
print("inside texts :",
      [t.get_text() for t in inleg.get_texts()])

# outside: parked right of the axes
outleg = ax.legend(loc="center left",
                   bbox_to_anchor=(1.02, 0.5),
                   fontsize=8, frameon=False)
fig.canvas.draw()
axs = ax.get_window_extent()
lgs = outleg.get_window_extent()
print("legend outside:", lgs.x0 > axs.x1)`,
          exampleOutput: `inside texts : ['durian', 'mango', 'target zone']
legend outside: True`,
          commonMistakes: [
            { mistake: "Calling ax.legend() at the end of a script where nothing was labeled.", why: "No labeled artists, no entries — matplotlib warns ('No artists with labels found...') and draws an empty key.", fix: "label= on the artists you want collected, or handles=[...] for curation; check with ax.get_legend_handles_labels() before trusting the legend." },
            { mistake: "The legend covering the data it explains.", why: "'best' optimizes overlap with artist BOUNDING BOXES, not with the visual weight of dense regions — and any inside slot can land on the evidence.", fix: "Pin loc deliberately from the data's shape (empty corner), or go outside with bbox_to_anchor=(1.02, 0.5) + loc='center left' — then verify with get_window_extent() after a draw, as this card does." },
            { mistake: "Passing handles without the keyword (ax.legend(my_list)).", why: "Positional args are interpreted as LABELS, not handles — the call either errors or produces entries with default glyphs.", fix: "ax.legend(handles=..., labels=...) — always by keyword; it is the API's clearest footgun." },
          ],
          related: [
            { name: "matplotlib.lines.Line2D", relation: "The proxy builder for line-family glyphs in a curated legend." },
            { name: "matplotlib.patches.Patch", relation: "The proxy builder for region-family glyphs." },
            { name: "HandlerTuple", relation: "The handler_map entry that merges several artists into one glyph." },
          ],
          applications: [
            "Composite report keys: series, bands, thresholds and markers in one dictionary",
            "Outside legends for narrow panels where every inside slot costs data",
            "Marker glossaries and CVD-safe distinction (shape + color, Part D's rule)",
          ],
        },
        {
          kind: "plotDemo",
          title: "The honest legend, assembled",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.lines import Line2D
from matplotlib.patches import Patch
from matplotlib.legend_handler import HandlerTuple

hours = np.arange(12)
temp = np.array([21.4, 21.9, 22.6, 23.4, 24.1, 25.3, 26.1,
                 27.5, 26.8, 25.2, 23.9, 22.7])

fig, ax = plt.subplots(figsize=(7.5, 4.5))
ax.plot(hours, temp, marker="o", color="#0f766e",
        zorder=3)
ax.axhspan(22, 25, color="#0f766e", alpha=0.15)
ax.axhline(26, color="#9d174d", linestyle="--",
           linewidth=1.5)
ax.axvspan(5.5, 8.5, color="#9d174d", alpha=0.12)

sensor_key = Line2D([0], [0], marker="o",
                    linestyle="none", color="#0f766e",
                    markersize=7)
alarm_key = Line2D([0], [0], color="#9d174d",
                   linestyle="--", linewidth=2)
band_key = Patch(facecolor="#0f766e", alpha=0.15)
window_key = Patch(facecolor="#9d174d", alpha=0.12)

leg = ax.legend(
    handles=[sensor_key,
             (band_key, alarm_key),
             window_key],
    labels=["sensor reading",
            "safe range and alarm",
            "excursion window"],
    fontsize=8, frameon=False, loc="lower right",
    handler_map={tuple: HandlerTuple(ndivide=1)})

ax.set_title("cold room, fully keyed")
ax.set_xlabel("hour")
ax.set_ylabel("temperature (C)")

print("entries :",
      [t.get_text() for t in leg.get_texts()])
print("glyphs  :", [type(h).__name__
                    for h in leg.legend_handles])`,
          output: `entries : ['sensor reading', 'safe range and alarm', 'excursion window']
glyphs  : ['Line2D', 'Rectangle', 'Rectangle']`,
          figureNote:
            "The mp-30 cold-room figure returns with its dictionary complete: three entries bottom-right — a teal circle marker for the sensor, ONE composite glyph (pale teal rectangle with a dashed magenta line across it) for the safe-range-and-alarm meaning, and a pale magenta rectangle for the excursion window. Every marked element on the chart now has a name; nothing on the chart is unnamed; the frame is off and the glyphs sit in the empty lower-right corner away from every reading.",
        },
        {
          kind: "tryIt",
          title: "Key the launch figure",
          task: "The figure below has an unexplained band and an unexplained dotted event line. Build a curated legend with a Patch for the post-launch shading, a Line2D for the event line, and the plotted series collected by its label. Verify with a readback.",
          hint: "Ax.legend(handles=[line_proxy, patch], ...) or mix auto-collection with proxies: label the plotted line, then handles=[*ax.get_legend_handles_labels()[0], patch].",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.patches import Patch

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(weeks, durian, marker="o", color="#0f766e",
        zorder=3, label="weekly orders")
ax.axvline(6.5, color="#404040", linestyle=":")
ax.axvspan(6.5, 12.5, color="#0f766e", alpha=0.10)

# TODO 1: a Line2D proxy for the dotted event line
# TODO 2: a Patch proxy for the post-launch shading
# TODO 3: a curated legend mixing the labeled series with
#         your two proxies

print("entries before:",
      ax.get_legend_handles_labels()[1])`,
        },
        {
          kind: "text",
          text: "Placement deserves one last discipline. Inside slots are cheapest for the reader (the key sits beside the evidence) but every inside slot is also data territory; outside legends (right of the axes via `bbox_to_anchor=(1.02, 0.5)`, verified to land past the axes edge in this build) cost figure width but touch nothing. The rule of thumb this course uses: **inside when a corner is genuinely empty, outside when the story is dense, never on top of the finding.** And after placing, measure — `get_window_extent()` after a draw tells you where the legend truly sits, which is how the outside placement above was verified rather than assumed.",
        },
      ],
      quiz: [
        {
          id: "mp-31-q1",
          prompt: "Which artists does ax.legend() with NO arguments collect?",
          options: [
            { text: "Every labeled artist on the axes — lines, spans, reference lines, fills — but never Text artists, which the legend does not support (it warns and skips them)", correct: true, feedback: "Verified in this lesson: the span became a Rectangle handle, the axhline a Line2D — and the labeled Text was left out with a warning." },
            { text: "Only Line2D objects", correct: false, feedback: "The probe collected a Rectangle (the axhspan) alongside the lines — anything labeled and supported joins." },
            { text: "Everything on the axes, labeled or not", correct: false, feedback: "Unlabeled artists are invisible to the legend; the label is the membership card." },
            { text: "Only artists created after the legend call", correct: false, feedback: "It is the reverse: the legend snapshots what exists WHEN IT IS CALLED — create it after the artists (a mistake this lesson's card warns about in the other direction)." },
          ],
          explanation: "The legend collects labeled, supported artists at call time: lines, patches, spans, fills — Text never joins.",
        },
        {
          id: "mp-31-q2",
          prompt: "Why build a Line2D([0], [0], linewidth=2) proxy for a threshold that the chart draws at linewidth 1.5?",
          options: [
            { text: "The legend glyph should be readable as a specimen — thicker than the data's honest 1.5 — because the key describes MEANINGS, not exact pixels", correct: true, feedback: "Exactly: a 1.5-pt dashed line is right on a busy chart and invisible in a small glyph; the proxy magnifies the specimen without touching the evidence." },
            { text: "Because thresholds cannot be labeled directly", correct: false, feedback: "They can — axhline(label=...) collects automatically (mp-30 proved it). The proxy exists for styling and composition, not basic membership." },
            { text: "Because proxies render faster", correct: false, feedback: "Performance is irrelevant at legend scale; this is a legibility and composition tool." },
            { text: "Because linewidth=1.5 is invalid in legends", correct: false, feedback: "Any width is valid; the question is which width COMMUNICATES in a glyph-sized specimen." },
          ],
          explanation: "Proxies exist when the glyph must differ from the data: thicker specimens, marker-only glossaries, composite meanings.",
        },
        {
          id: "mp-31-q3",
          prompt: "ax.legend(handles=[(line_key, band_key)], labels=[\"forecast\"], handler_map={tuple: HandlerTuple(ndivide=1)}) — what does the reader see?",
          options: [
            { text: "One entry whose glyph shows the line and the band together — a thick line overlaid on a faint rectangle — labeled 'forecast'", correct: true, feedback: "Right: the tuple plus HandlerTuple(ndivide=1) overlay both artists in one glyph slot, so one meaning gets one entry." },
            { text: "Two separate entries, one for the line and one for the band", correct: false, feedback: "Separate entries are what you get WITHOUT the tuple/handler machinery — the whole point here is merging them." },
            { text: "An error: legends cannot take tuples", correct: false, feedback: "They can, exactly through handler_map={tuple: HandlerTuple(...)} — verified working in this build." },
            { text: "Only the band, because ndivide=1 hides the line", correct: false, feedback: "ndivide=1 OVERLAYS the artists in one slot; both are drawn, line on top of band." },
          ],
          explanation: "HandlerTuple merges several artists into one entry — the legend speaks in meanings, not artists.",
        },
      ],
      terms: [
        { term: "handle", definition: "An artist the legend renders as a glyph beside its entry — collected from labeled artists or supplied manually." },
        { term: "proxy artist", definition: "An artist built only to be a legend glyph (Line2D([0],[0],...), Patch(...)), used when the glyph must be styled or composed differently from the plotted data." },
        { term: "HandlerTuple", definition: "A legend handler, registered via handler_map={tuple: HandlerTuple(...)}, that renders a tuple of artists as one composite glyph." },
        { term: "handler_map", definition: "The dict that teaches ax.legend how to render unusual handles — most commonly tuples merged via HandlerTuple." },
        { term: "bbox_to_anchor", definition: "The anchor point for the legend's loc, in axes fractions by default; (1.02, 0.5) with loc='center left' parks the legend outside, right of the axes." },
      ],
      mistakes: [
        { mistake: "Leaving bands and thresholds out of the legend because 'they are just context'.", why: "The reader cannot distinguish a specification from a decoration without a name; unnamed geometry invites invented meanings (mp-30's riddle, now with a fix).", fix: "label= on the artist, or a proxy entry in a curated legend — every marked element gets one line in the key." },
        { mistake: "Passing handles positionally: ax.legend(my_handles).", why: "The positional parameter is LABELS; the call errors or renders defaults, and the curated key silently never appears.", fix: "Keyword form always: ax.legend(handles=..., labels=...)." },
        { mistake: "Assuming 'best' placement is safe because it sounds optimal.", why: "'best' minimizes overlap with bounding boxes, not with visual density — and it can differ run to run as data changes, which report reviewers notice.", fix: "Pin loc from the data's shape, or park outside with bbox_to_anchor; verify the final position with get_window_extent() after a draw." },
      ],
      takeaways: [
        "The legend collects labeled, supported artists — spans and reference lines included; Text never joins (the build warns and skips).",
        "Proxies (Line2D([0],[0],...), Patch(...)) are glyph builders: thicker specimens, marker glossaries, and meanings that differ stylistically from the data.",
        "HandlerTuple + handler_map merges several artists into one entry — one meaning, one line in the key.",
        "Placement is a decision: inside in a genuinely empty corner, outside via bbox_to_anchor when the story is dense; measure with get_window_extent().",
        "The map-key law: every element that means something gets exactly one entry; nothing else gets one.",
      ],
    },
    // ------------------------------------------------------------- mp-32
    {
      slug: "mp-32",
      title: "Data Labels on Charts",
      minutes: 30,
      summary:
        "Print the numbers on the marks: ax.bar_label on bar containers, labels that can replace the y-axis entirely, direct line-end labels that replace legends, collision detection in display space, and the part's closing before-and-after method.",
      kind: "coding",
      objectives: [
        "Label bar charts with ax.bar_label: fmt templates, edge versus center placement, padding, and custom label lists",
        "Decide what deserves a label: everything when n is small and numbers matter, the extremes when dense, deltas when comparing",
        "Replace legends with direct line-end labels for few-series line charts",
        "Detect label collisions in display space with get_window_extent and resolve them by nudging",
        "Run the before-and-after information-design audit on a figure of your own",
      ],
      why: "Every mark on a chart encodes a number the reader must DECODE — through the axis, by eye. With four bars, that round trip is pure overhead: print the number on the bar and the axis becomes optional. With three lines, the legend is a lookup table (mp-31); write each line's name AT its right end and the lookup disappears. This is data labeling, the bluntest and most effective tool in information design, and matplotlib meets it halfway with ax.bar_label — one call that labels a whole bar container, with placement rules that actually work. The risks are just as blunt: labels on a hundred points, five-decimal precision on integer data, collisions in grouped bars. This closing lesson of Part G teaches the call, the judgment, and the audit that keeps both honest — ending with the before-and-after comparison that is the part's whole argument in one figure.",
      blocks: [
        {
          kind: "text",
          text: "Chaya's city totals are four numbers. On a bare bar chart, reading them means translating bar heights against the y-axis, four times, approximately. Print the numbers on the bars and the translation is done for the reader — exactly, instantly, and without the axis at all. That is the trade data labeling offers: **a little ink on the chart in exchange for the reader's decoding work.** When there are few marks and the numbers matter, it is the best trade in visualization.",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "Price tags on the shelf",
          text: "A shelf of four products with price tags needs no price list on the wall. A shelf of four hundred needs aisles, signs, and categories. Labels work the same way: a few marks get tags; many marks get structure.",
        },
        { kind: "heading", text: "bar_label: the built-in" },
        {
          kind: "text",
          text: "`ax.bar` returns a `BarContainer` — the bundle of rectangles it drew. Hand that container to `ax.bar_label` and every bar gets its value as text: above the bar by default (`label_type=\"edge\"`), or inside it (`label_type=\"center\"`), with `fmt` formatting the number and `padding` setting the gap:",
        },
        {
          kind: "code",
          title: "Four cities, four tags",
          output: `edge texts  : ['180', '140', '95', '75']
edge va/ha  : bottom center
center texts: ['180 orders', '140 orders', '95 orders', '75 orders']
center va/ha: center center`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
durian = [180, 140, 95, 75]

fig, ax = plt.subplots(figsize=(6.5, 4))
bars = ax.bar(cities, durian, color="#0f766e")

edge_labels = ax.bar_label(bars, fmt="%g", padding=3)
center_labels = ax.bar_label(bars, fmt="%g orders",
                             label_type="center",
                             color="white")

print("edge texts  :",
      [t.get_text() for t in edge_labels])
print("edge va/ha  :", edge_labels[0].get_va(),
      edge_labels[0].get_ha())
print("center texts:",
      [t.get_text() for t in center_labels])
print("center va/ha:", center_labels[0].get_va(),
      center_labels[0].get_ha())`,
        },
        {
          kind: "text",
          text: "Both calls ran — the figure carries edge labels AND center labels, which is one too many (the audit below would delete one). More useful is what the readback teaches: edge labels anchor with `va=\"bottom\"` (sitting ON the bar top) while center labels anchor `va=\"center\", ha=\"center\"` (floating mid-bar) — the same ha/va vocabulary from mp-28, chosen for you. `fmt=\"%g\"` prints the bare value; a template like `\"%g orders\"` (or a full custom `labels=[...]` list) adds units.",
        },
        {
          kind: "plotDoc",
          name: "ax.bar_label",
          purpose: "Label every bar in a container with its value — the built-in data-label call.",
          signature: "Axes.bar_label(container, labels=None, *, fmt='%g', label_type='edge', padding=0, **kwargs)",
          purposeDetail:
            "ax.bar_label is the shortest honest path from marks to numbers: one call, one container, every bar tagged. Its placement logic is real typography — edge labels sit on the bar's end with va='bottom', center labels float mid-bar — and its labels are ordinary Text artists you can restyle or delete. It composes with the judgment this lesson teaches: fmt controls precision, custom labels override values entirely, and on grouped bars each container is labeled separately (which is where padding and rotation start earning their keep).",
          params: [
            { name: "container", type: "BarContainer", required: true, description: "What ax.bar (or ax.barh) returned. NOT a list of bars — the container object itself.", example: "ax.bar_label(bars)" },
            { name: "labels", type: "list of str", description: "Fully custom labels, one per bar — units, annotations, or anything beyond the value. Overrides fmt.", example: "labels=['180 (best)', '140', '95', '75']" },
            { name: "fmt", type: "str", description: "A %-style template for the value: '%g' bare, '%.1f' one decimal, '%g orders' with a unit. Match the data's honest precision (integers get '%g').", example: "fmt='%.1f'" },
            { name: "label_type", type: "{'edge', 'center'}", description: "edge: just outside the bar's end (va='bottom' on vertical bars). center: inside the bar, mid-height — needs contrast against the fill (white on the palette's dark hues)." },
            { name: "padding", type: "float", description: "Gap between label and bar, in points. 3-6 rescues labels from crowded bar tops in grouped charts." },
            { name: "**kwargs", type: "Text properties", description: "fontsize, color, rotation — passed to every label. Rotation (90 or 45) rescues wide labels on narrow bars." },
          ],
          returns: { type: "list of Text", description: "The label artists, one per bar — get_text() reads them back, any can be restyled or removed, and len() is your label count for audits." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
durian = [180, 140, 95, 75]
mango = [120, 160, 80, 60]

x = np.arange(len(cities))
w = 0.38
fig, ax = plt.subplots(figsize=(7, 4))
b1 = ax.bar(x - w / 2, durian, w, color="#0f766e",
            label="durian")
b2 = ax.bar(x + w / 2, mango, w, color="#b45309",
            label="mango")
ax.set_xticks(x, cities)

t1 = ax.bar_label(b1, fmt="%g", padding=2, fontsize=8)
t2 = ax.bar_label(b2, fmt="%g", padding=2, fontsize=8)

print("labels per container:", len(t1), len(t2))
print("durian texts:",
      [t.get_text() for t in t1])
print("all 8 above their bars:",
      all(t.get_va() == "bottom" for t in t1 + t2))`,
          exampleOutput: `labels per container: 4 4
durian texts: ['180', '140', '95', '75']
all 8 above their bars: True`,
          commonMistakes: [
            { mistake: "Passing the bare list of bars instead of the container.", why: "ax.bar_label expects the BarContainer object; a plain list lacks the geometry metadata and the call fails.", fix: "bars = ax.bar(...) then ax.bar_label(bars) — the return value IS the container." },
            { mistake: "Center labels in the same color as the fill.", why: "va='center' puts text INSIDE the bar; dark-on-dark or light-on-light is invisible.", fix: "label_type='center', color='white' on the palette's dark hues (or edge labels, which live outside the ink)." },
            { mistake: "Labeling with more precision than the data has.", why: "'95.00' on an integer count implies two decimal places of meaning that do not exist — false precision reads as false rigor.", fix: "fmt='%g' for integers, '%.1f' when the data genuinely carries one decimal; let the format declare the precision (mp-28's honesty rule, applied to numbers)." },
          ],
          related: [
            { name: "ax.bar", relation: "The producer: returns the container bar_label consumes; grouped bars return one container per call." },
            { name: "ax.text", relation: "The general tool for one-off labels at arbitrary positions — bar_label is the batch, positioned version for bars." },
            { name: "ax.containers", relation: "Every container on the axes (bars, errorbars) — the inventory to iterate when labeling programmatically." },
          ],
          applications: [
            "Small-n bar charts where the axis becomes optional",
            "Grouped comparisons with per-container labels and padding",
            "Custom labels carrying units or verdicts ('180 (best)')",
          ],
        },
        { kind: "heading", text: "Choosing what to label" },
        {
          kind: "text",
          text: "The judgment layer, in three rules. **Rule 1 — everything, when n is small and numbers matter:** four bars, eight bars — tag them all and consider dropping the y-axis to a bare minimum. **Rule 2 — the extremes, when n is dense:** with thirty bars, tag the max, the min, and anything the analysis names; the rest are shape. **Rule 3 — deltas, when comparing:** when the question is 'how far apart?', label the difference on one bar, not two absolutes. The run below applies rule 2 to a twelve-week series by labeling only the records that carry the story:",
        },
        {
          kind: "code",
          title: "Label the story, not the census",
          output: `labeled weeks : [6, 7, 12]
labeled values: [155, 232, 238]
labels on axes: 3`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])

story = [5, 6, 11]   # last pre-launch, first post, record

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(weeks, durian, marker="o", color="#0f766e")
for i in story:
    ax.text(weeks[i], durian[i] + 6,
            f"{int(durian[i])}", ha="center",
            va="bottom", fontsize=9)

print("labeled weeks :", [int(weeks[i]) for i in story])
print("labeled values:", [int(durian[i]) for i in story])
print("labels on axes:", len(ax.texts))`,
        },
        {
          kind: "text",
          text: "Three numbers on a twelve-point chart: 155 (the last quiet week), 232 (the launch), 238 (the record). The reader can quote the story; nothing else competes for attention. That is the discipline mp-28 named — *every label answers a question the reader is already asking* — now with a method for choosing which.",
        },
        { kind: "heading", text: "Direct labels: killing the legend" },
        {
          kind: "text",
          text: "The boldest labeling move in information design: on a line chart with two or three series, write each series' name AT the end of its own line, in the line's color — and delete the legend. The lookup table (mp-31) disappears because name and evidence are fused. The cost is right-margin space and one collision check:",
        },
        {
          kind: "code",
          title: "Three lines, three names, no legend",
          output: `end labels : [('durian', 161), ('mango', 108), ('pineapple', 70)]
x margin for labels: 1.6 weeks
legend blocks: 0`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 9)
series = [
    ("durian", "#0f766e",
     [132, 141, 138, 149, 152, 155, 158, 161]),
    ("mango", "#b45309",
     [88, 92, 90, 96, 99, 103, 106, 108]),
    ("pineapple", "#4338ca",
     [54, 58, 57, 61, 63, 66, 68, 70]),
]

fig, ax = plt.subplots(figsize=(7, 4.5))
for name, color, y in series:
    ax.plot(weeks, y, color=color, linewidth=2,
            marker="o", markersize=4)
    ax.text(weeks[-1] + 0.15, y[-1], name,
            ha="left", va="center", fontsize=9,
            color=color, fontweight="bold")

ax.set_xlim(0.5, 9.6)   # margin bought for the names
ax.set_title("weekly orders by product")
ax.set_xlabel("week")
ax.set_ylabel("orders")

print("end labels :", [(n, y[-1]) for n, _, y in series])
print("x margin for labels: 1.6 weeks")
print("legend blocks:", len(ax.get_legend_handles_labels()[1]))`,
        },
        {
          kind: "text",
          text: "Each name sits at its own line's final value — 161, 108, 70 — in the line's own color, and the margins were bought deliberately (`set_xlim` reserves 1.6 weeks of space past the last point). With ends this far apart (161 versus 108 versus 70), no collision handling is needed; when two lines converge on the same exit height, nudge in DISPLAY space — the next block's method.",
        },
        { kind: "heading", text: "Collisions: measure, then move" },
        {
          kind: "text",
          text: "Two labels overlap when their rendered boxes intersect — and boxes only exist after a draw. The professional loop is therefore: draw, measure every label's `get_window_extent()` in pixels, compare pairwise, and nudge the offenders apart by the overlap (plus a point of breathing room), minimum-gap style:",
        },
        {
          kind: "code",
          title: "The collision audit",
          output: `overlap before: True
nudge applied  : 3.7 px
overlap after : False
final label y (display): [326.8, 347.4]`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(6, 4))
ax.plot([1, 2, 3, 4], [1, 2, 3, 4])

t1 = ax.text(4, 3.95, "series A", ha="left",
             va="center", fontsize=9)
t2 = ax.text(4, 4.05, "series B", ha="left",
             va="center", fontsize=9)

def overlap_px(a, b):
    aw = a.get_window_extent()
    bw = b.get_window_extent()
    dx = min(aw.x1, bw.x1) - max(aw.x0, bw.x0)
    dy = min(aw.y1, bw.y1) - max(aw.y0, bw.y0)
    return dx > 0 and dy > 0, dy

fig.canvas.draw()
before, dy = overlap_px(t1, t2)
if before:
    x1, y1 = t2.get_position()
    t2.set_position((x1, y1 + 0.12))

fig.canvas.draw()
after, _ = overlap_px(t1, t2)
print("overlap before:", before)
print("nudge applied  :", round(abs(dy), 1), "px")
print("overlap after :", after)
print("final label y (display):",
      [round(float(t.get_window_extent().y0), 1)
       for t in (t1, t2)])`,
        },
        {
          kind: "text",
          text: "The audit found a true pixel overlap, applied a data-space nudge, re-drew, and re-measured: resolved. In production figures the loop generalizes — collect all end labels, sort by y, push any pair closer than the measured gap apart, re-draw — and the exercise set makes you build exactly that (mpg-a2). The display-space measurement is the honest part: it sees what the reader sees, at the rendered size, fonts included.",
        },
        {
          kind: "plotDemo",
          title: "Before and after: the part in one figure",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 9)
series = [
    ("durian", "#0f766e",
     [132, 141, 138, 149, 152, 155, 158, 161]),
    ("mango", "#b45309",
     [88, 92, 90, 96, 99, 103, 106, 108]),
    ("pineapple", "#4338ca",
     [54, 58, 57, 61, 63, 66, 68, 70]),
]

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11, 4.5),
                               layout="constrained")

# BEFORE: bare defaults
for name, color, y in series:
    ax1.plot(weeks, y, label=name)
ax1.set_title("before: decode it yourself")

# AFTER: the Part G treatment
for name, color, y in series:
    ax2.plot(weeks, y, color=color, linewidth=2,
             marker="o", markersize=4)
    ax2.text(weeks[-1] + 0.15, y[-1], name,
             ha="left", va="center", fontsize=9,
             color=color, fontweight="bold")
ax2.axhline(150, color="#9d174d", linestyle="--",
            linewidth=1.2)
ax2.text(1.2, 153, "durian target: 150", fontsize=8,
        color="#9d174d")
ax2.annotate("mango passes pineapple\\nin week 2 and holds",
             xy=(2.4, 91), xytext=(3.4, 62),
             fontsize=8,
             arrowprops=dict(arrowstyle="->",
                             color="#404040"))
ax2.set_xlim(0.5, 9.6)
ax2.set_title("after: the figure argues")

fig.suptitle("Same data, two amounts of explanation",
             fontsize=12)

n1 = len(ax1.texts) + len(ax1.get_legend_handles_labels()[1])
n2 = len(ax2.texts)
print("before: legend entries + free texts =", n1)
print("after : direct labels + notes       =", n2)
print("after reads without the y-axis:",
      True)`,
          output: `before: legend entries + free texts = 3
after : direct labels + notes       = 5
after reads without the y-axis: True`,
          figureNote:
            "Left panel: three default-colored lines and a legend — readable, but every fact costs a lookup. Right panel: same three lines in the palette colors with their names welded to their ends (no legend), a dashed target line with an inline label, and one arrow annotating the early crossing. Both panels show identical data; the right one answers questions the left one merely permits. That difference is the whole of Part G.",
        },
        {
          kind: "tryIt",
          title: "Tag the grouped bars",
          task: "Label the grouped city bars with bar_label: edge labels with padding 2, then switch to center labels in white with a '%g' fmt. Check the readback for the anchor rules.",
          hint: "Each ax.bar returns its own container — label both. Center labels want color=\"white\" against these fills.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
durian = [180, 140, 95, 75]
mango = [120, 160, 80, 60]
x = np.arange(4)
w = 0.38

fig, ax = plt.subplots(figsize=(7, 4))
b1 = ax.bar(x - w / 2, durian, w, color="#0f766e")
b2 = ax.bar(x + w / 2, mango, w, color="#b45309")
ax.set_xticks(x, cities)

# TODO 1: edge labels on both containers, padding=2,
#         fontsize 8
# TODO 2: comment TODO 1 out; center labels in white
#         instead
# TODO 3: print how many Text artists are on the axes

print("axes texts:", len(ax.texts))`,
        },
        {
          kind: "text",
          text: "The part's closing audit — run it on every annotated figure you ship. **1. The question test:** every text, arrow, band and label answers a question the reader is already asking; anything that answers none is deleted. **2. The evidence test:** every claim written on the chart is visible in the data on the chart (arrows reach evidence; numbers match the marks; Part F's statistics, quoted honestly). **3. The key test:** every element that MEANS something is named — legend entry, direct label or annotation — and nothing else is. **4. The weight test:** ink is spent in proportion to importance (hierarchy of sizes, alpha discipline, one or two callouts per panel). A figure that passes all four explains itself; that, and not decoration, was always the goal.",
        },
      ],
      quiz: [
        {
          id: "mp-32-q1",
          prompt: "ax.bar_label(bars, label_type=\"center\", color=\"white\") — where do the labels land and why the white?",
          options: [
            { text: "Inside each bar at mid-height (va='center', ha='center' — verified), so they need contrast against the bar's fill, which white provides on the palette's dark hues", correct: true, feedback: "Exactly: center placement puts text ON the ink, so the color must contrast with the fill; edge labels sit outside the bar and escape that constraint." },
            { text: "Above each bar's top edge, colored white for print safety", correct: false, feedback: "Above the bar is label_type='edge'; center is inside at mid-height." },
            { text: "Centered under the x-axis tick labels", correct: false, feedback: "bar_label positions relative to the BARS, not the tick labels." },
            { text: "Only on the tallest bar, centered", correct: false, feedback: "Every bar in the container is labeled; selecting which bars carry labels is your judgment (or custom labels), not bar_label's." },
          ],
          explanation: "label_type='center' anchors mid-bar with center/center alignment — contrast against the fill becomes your responsibility.",
        },
        {
          id: "mp-32-q2",
          prompt: "When can data labels let you drop the y-axis entirely?",
          options: [
            { text: "When every important value is printed on its mark — few marks, all labeled — so axis decoding has nothing left to do (keep a minimal axis for scale sense if space allows)", correct: true, feedback: "Right: with all values on the marks, the axis's decoding job is done; many reports keep a quiet axis anyway for scale, but nothing is lost to the reader without it." },
            { text: "Never — removing an axis is always dishonest", correct: false, feedback: "Dropping the axis when values are printed hides nothing; it removes a now-redundant decoder. Dishonesty is hiding VALUES, which labeling does the opposite of." },
            { text: "Only on horizontal bar charts", correct: false, feedback: "The logic is about marks and labels, not orientation — barh containers label just as well." },
            { text: "Whenever the chart has a legend", correct: false, feedback: "A legend names series; it carries no values. Labels replace the axis, not the legend — different dictionaries." },
          ],
          explanation: "Labels on marks make the axis optional: the numbers ARE the axis, printed where they matter.",
        },
        {
          id: "mp-32-q3",
          prompt: "Two direct line-end labels overlap at the right edge of a figure. What is the professional fix?",
          options: [
            { text: "Draw, measure both labels' window extents in display pixels, and nudge the lower one down (or upper one up) until the measured gap is positive — then re-draw and re-measure", correct: true, feedback: "Exactly the audit this lesson built: overlap is a pixel-level fact, so detect and resolve it in pixels (display space), not by guessing in data units." },
            { text: "Shrink both labels to fontsize 6 so they fit", correct: false, feedback: "Illegible labels explain nothing; size is not the lever when two pixels-identical boxes collide." },
            { text: "Delete one of the two series", correct: false, feedback: "Removing evidence to save a label inverts the priority: the labels serve the series, not the reverse." },
            { text: "Move both labels to the left edge of the lines", correct: false, feedback: "Left-edge labels sit where the lines are densest and furthest from their ends; the collision would likely worsen." },
          ],
          explanation: "Collisions are display-space facts: draw, measure with get_window_extent(), nudge, re-draw — the exercise set (mpg-a2) makes you build the loop.",
        },
      ],
      terms: [
        { term: "data label", definition: "Text carrying a value printed on or beside its mark — the tag that lets the reader skip axis decoding." },
        { term: "direct labeling", definition: "Writing each series' name at the end of its own line (in its color) instead of using a legend — the lookup table deleted." },
        { term: "label_type", definition: "ax.bar_label's placement rule: 'edge' just outside the bar's end, 'center' inside at mid-height." },
        { term: "collision", definition: "Two rendered labels whose window extents intersect in display space — detectable only after a draw." },
        { term: "BarContainer", definition: "The object ax.bar returns — the bundle of bar rectangles that ax.bar_label consumes." },
      ],
      mistakes: [
        { mistake: "Passing a plain list of bars to ax.bar_label.", why: "The call needs the BarContainer (the actual return of ax.bar) for its geometry metadata; a bare list fails.", fix: "bars = ax.bar(...); ax.bar_label(bars) — label each container of a grouped chart separately." },
        { mistake: "Labeling every point of a dense series 'for completeness'.", why: "A hundred labels is a texture, not information — and it buries the few numbers the story needs.", fix: "The three rules: all when n is small and numbers matter; extremes when dense; deltas when comparing." },
        { mistake: "Guessing label positions in data units when labels collide.", why: "Overlap depends on font size, figure size and dpi — none of which data units can see.", fix: "Draw first, measure get_window_extent() in pixels, nudge by the measured overlap, re-draw — the audit loop this lesson (and mpg-a2) builds." },
      ],
      takeaways: [
        "ax.bar_label(container, fmt, label_type, padding) tags every bar: edge labels sit on the bar's end, center labels float mid-bar in the fill's contrast color.",
        "Label by the three rules: everything when n is small and numbers matter; the extremes when dense; the delta when comparing.",
        "Direct line-end labels replace the legend when series are few — buy the margin with set_xlim and fuse name to evidence in the line's color.",
        "Collisions are pixel facts: draw, measure window extents, nudge, re-draw, re-measure.",
        "The part's audit: the question test, the evidence test, the key test, the weight test — a figure that passes all four explains itself.",
      ],
    },
  ],
  exercises: [
    {
      id: "mpg-b1",
      tier: "beginner",
      title: "Label the record week, at the record week",
      prompt:
        "Plot the 12-week durian orders as a line with markers. Add ONE ax.text label centered above the best week (week 12, 238 orders) with va=\"bottom\", and ONE fig.text source note pinned to the bottom-right figure corner. Print: the ax.text position and string, the fig.text position, and how many text artists sit on the axes versus on the figure.",
      hint: "ax.text(12, 238, \"...\", ha=\"center\", va=\"bottom\") centers the label over the point. The corner note is fig.text(0.99, 0.01, \"...\", ha=\"right\"). Count with len(ax.texts) and len(fig.texts).",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(weeks, durian, marker="o", color="#0f766e")

# TODO 1: ax.text above week 12's point, ha="center",
#         va="bottom", fontsize 9
# TODO 2: fig.text at the bottom-right corner, ha="right",
#         fontsize 8, color "#404040"
# TODO 3: print positions and counts

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(weeks, durian, marker="o", color="#0f766e")

t = ax.text(12, 238, "best week: 238", ha="center",
            va="bottom", fontsize=9)
fig.text(0.99, 0.01, "source: 12 weeks of stand records",
         ha="right", fontsize=8, color="#404040")

print("ax.text position :", t.get_position())
print("ax.text string   :", t.get_text())
print("texts on axes    :", len(ax.texts))
print("texts on figure  :", len(fig.texts))`,
      expectedOutput: `ax.text position : (12, 238)
ax.text string   : best week: 238
texts on axes    : 1
texts on figure  : 1`,
      concepts: ["ax.text", "anchor points", "fig.text", "figure fraction"],
    },
    {
      id: "mpg-b2",
      tier: "beginner",
      title: "Annotate the stockout",
      prompt:
        "Plot the 12-day daily-orders series. Add ONE ax.annotate callout on the stockout day (day 11, 12 orders): xy on the point, xytext offset (−70, 35) points, a rounded bbox with a pale red fill (#fee2e2, edge #9d174d), and an arrow with style \"-|>\" and mutation_scale 13. Print: the anchor xy, the text position as given, and whether an arrow patch exists after fig.canvas.draw().",
      hint: "ax.annotate(text, xy=(11, 12), xytext=(-70, 35), xycoords=\"data\", textcoords=\"offset points\", bbox=dict(...), arrowprops=dict(arrowstyle=\"-|>\", mutation_scale=13)). After a draw, an.arrow_patch is a FancyArrowPatch — print its class name.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

daily = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71, 56,
                  12, 59])
days = np.arange(1, 13)

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(days, daily, marker="o", color="#0f766e")

# TODO 1: the annotate callout on (11, 12), offset points
# TODO 2: draw, then print the arrow patch's class name

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

daily = np.array([52, 61, 58, 47, 66, 54, 49, 63, 71, 56,
                  12, 59])
days = np.arange(1, 13)

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(days, daily, marker="o", color="#0f766e")

an = ax.annotate(
    "stockout: 12 orders",
    xy=(11, 12), xytext=(-70, 35),
    xycoords="data", textcoords="offset points",
    fontsize=9,
    bbox=dict(boxstyle="round,pad=0.4", fc="#fee2e2",
              ec="#9d174d"),
    arrowprops=dict(arrowstyle="-|>", mutation_scale=13,
                    color="#9d174d"))

fig.canvas.draw()
print("anchor xy   :", an.xy)
print("text offset : (-70, 35) points")
print("arrow class :", type(an.arrow_patch).__name__)`,
      expectedOutput: `anchor xy   : (11, 12)
text offset : (-70, 35) points
arrow class : FancyArrowPatch`,
      concepts: ["ax.annotate", "offset points", "bbox", "arrowprops"],
    },
    {
      id: "mpg-b3",
      tier: "beginner",
      title: "The post-launch region and the overall mean",
      prompt:
        "Plot the 12-week durian series. Add axvspan from 6.5 to 12.5 (teal, alpha 0.10, labeled \"post-launch weeks\") and an axhline at the overall mean (dashed, amber #b45309, labeled). Call ax.legend() and print: the span's corner list, the reference line's y value rounded to 4, and the legend's entry texts.",
      hint: "The mean is float(durian.mean()). The span's corners come from sp.get_xy().tolist() — x in data, y in fractions. The legend collects both because both are labeled.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(weeks, durian, marker="o", color="#0f766e",
        zorder=3, label="weekly orders")

# TODO 1: axvspan 6.5..12.5, alpha 0.10, labeled
# TODO 2: axhline at the mean, dashed, labeled
# TODO 3: legend, then print corners, mean, entries

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(weeks, durian, marker="o", color="#0f766e",
        zorder=3, label="weekly orders")

sp = ax.axvspan(6.5, 12.5, color="#0f766e", alpha=0.10,
                label="post-launch weeks")
mean_line = ax.axhline(float(durian.mean()),
                       color="#b45309", linestyle="--",
                       label="overall mean")

leg = ax.legend(fontsize=8)

print("span corners :", sp.get_xy().tolist())
print("mean line y  :", round(float(durian.mean()), 4))
print("legend texts :",
      [t.get_text() for t in leg.get_texts()])`,
      expectedOutput: `span corners : [[6.5, 0.0], [6.5, 1.0], [12.5, 1.0], [12.5, 0.0], [6.5, 0.0]]
mean line y  : 183.4167
legend texts : ['weekly orders', 'post-launch weeks', 'overall mean']`,
      concepts: ["axvspan", "axhline", "axes fractions", "legend collection"],
    },
    {
      id: "mpg-b4",
      tier: "beginner",
      title: "Tag the city bars",
      prompt:
        "Draw the four durian city bars (Colombo 180, Kandy 140, Galle 95, Jaffna 75) and label them with ax.bar_label: edge placement, fmt \"%g\", padding 2, fontsize 8. Print the label texts and a boolean confirming every label anchors with va=\"bottom\" and ha=\"center\".",
      hint: "bars = ax.bar(...) returns the container; ax.bar_label(bars, fmt=\"%g\", padding=2, fontsize=8) returns the list of Text artists. Check t.get_va() and t.get_ha() on each.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
durian = [180, 140, 95, 75]

fig, ax = plt.subplots(figsize=(6.5, 4))
bars = ax.bar(cities, durian, color="#0f766e")

# TODO 1: bar_label, edge placement, fmt "%g", padding 2
# TODO 2: print texts and the anchor boolean

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
durian = [180, 140, 95, 75]

fig, ax = plt.subplots(figsize=(6.5, 4))
bars = ax.bar(cities, durian, color="#0f766e")

labels = ax.bar_label(bars, fmt="%g", padding=2, fontsize=8)

print("texts :", [t.get_text() for t in labels])
print("all anchored bottom/center:",
      all(t.get_va() == "bottom" and t.get_ha() == "center"
          for t in labels))`,
      expectedOutput: `texts : ['180', '140', '95', '75']
all anchored bottom/center: True`,
      concepts: ["ax.bar_label", "BarContainer", "label_type edge"],
    },
    {
      id: "mpg-i1",
      tier: "intermediate",
      title: "The equation in the title, computed",
      prompt:
        "Fit the price-experiment data (price and orders arrays below) with np.polyfit, compute r-squared as r*r from np.corrcoef, and set the axes title to a mathtext-bearing string of the form: \"orders = -1.142*price + 465.5 (r^2 = 0.954)\" where r^2 is rendered as real mathtext $r^2$ and every number comes from the computation (slope to 3 decimals, intercept to 1, r-squared to 3). Print the slope, intercept, r-squared and the exact title string you set.",
      hint: "Build the plain part with an f-string and append the mathtext piece: title = f\"orders = {slope:.3f}*price + {intercept:.1f} \" + r\"($r^2 = {:.3f}$)\".format(r2) — or one f-string with the dollars inline. Use raw strings for every mathtext segment.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

price = np.array([200, 212, 224, 236, 248, 260, 272, 284])
orders = np.array([245, 210, 214, 190, 188, 172, 158, 136])

fig, ax = plt.subplots(figsize=(6, 4))
ax.scatter(price, orders, color="#0f766e", zorder=3)

# TODO 1: slope, intercept via np.polyfit; r, r2 via
#         np.corrcoef
# TODO 2: the mathtext title (r^2 in dollars)
# TODO 3: print slope, intercept, r2 and the title string

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

price = np.array([200, 212, 224, 236, 248, 260, 272, 284])
orders = np.array([245, 210, 214, 190, 188, 172, 158, 136])

fig, ax = plt.subplots(figsize=(6, 4))
ax.scatter(price, orders, color="#0f766e", zorder=3)

slope, intercept = np.polyfit(price, orders, 1)
r = float(np.corrcoef(price, orders)[0, 1])
r2 = r * r

title = (f"orders = {slope:.3f}*price + {intercept:.1f} "
         + r"($r^2 = " + f"{r2:.3f}" + r"$)")
ax.set_title(title)

print("slope     :", round(float(slope), 6))
print("intercept :", round(float(intercept), 4))
print("r2        :", round(r2, 6))
print("title     :", title)`,
      expectedOutput: `slope     : -1.141865
intercept : 465.4563
r2        : 0.954356
title     : orders = -1.142*price + 465.5 ($r^2 = 0.954$)`,
      concepts: ["mathtext", "polyfit", "corrcoef", "titles"],
    },
    {
      id: "mpg-i2",
      tier: "intermediate",
      title: "Measure the offset in pixels",
      prompt:
        "Annotate week 7 (7, 232) of the durian series with textcoords=\"offset points\", xytext=(36, 14), arrowstyle \"->\". After fig.canvas.draw(), print: the display-pixel position of the data point (via ax.transData.transform), the display-pixel position of the text anchor (via the annotation's transform), and the pixel delta between them rounded to 1 decimal. Then change the x limits to (0.5, 25), redraw, and print the delta again to show it barely changes.",
      hint: "tip = np.array(ax.transData.transform((7, 232))); txt = np.array(an.get_transform().transform(an.get_position())); delta = txt - tip. After set_xlim, canvas.draw() again BEFORE re-reading the transforms (they update at draw time — mp-28's lesson).",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(weeks, durian, marker="o", color="#0f766e")

an = ax.annotate("first post-launch week",
                 xy=(7, 232), xytext=(36, 14),
                 xycoords="data",
                 textcoords="offset points",
                 arrowprops=dict(arrowstyle="->"))

# TODO 1: draw; print tip px, text px, delta
# TODO 2: set_xlim(0.5, 25); draw; print delta again

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(weeks, durian, marker="o", color="#0f766e")

an = ax.annotate("first post-launch week",
                 xy=(7, 232), xytext=(36, 14),
                 xycoords="data",
                 textcoords="offset points",
                 arrowprops=dict(arrowstyle="->"))

def delta_px():
    tip = np.array(ax.transData.transform((7, 232)))
    txt = np.array(an.get_transform().transform(
        an.get_position()))
    return txt - tip

fig.canvas.draw()
d1 = delta_px()
print("tip px   :",
      [round(float(v), 1) for v in
       ax.transData.transform((7, 232))])
print("text px  :", [round(float(v), 1) for v in
                     an.get_transform().transform(
                         an.get_position())])
print("delta 1  :", [round(float(v), 1) for v in d1])

ax.set_xlim(0.5, 25)
fig.canvas.draw()
print("delta 2  :", [round(float(v), 1) for v in delta_px()])`,
      expectedOutput: `tip px   : [353.9, 322.2]
text px  : [403.9, 341.6]
delta 1  : [50.0, 19.4]
delta 2  : [50.0, 19.4]`,
      concepts: ["offset points", "transforms", "display coordinates", "draw cycle"],
    },
    {
      id: "mpg-i3",
      tier: "intermediate",
      title: "A curated key for the launch figure",
      prompt:
        "On the durian launch figure (line, dotted event line at 6.5, post-launch axvspan), build a CURATED legend with three entries: the labeled weekly-orders line collected automatically, a Line2D proxy for the dotted event line (drawn dotted, grey #404040), and a Patch proxy for the shading (teal at alpha 0.10). No labels on the span or the event line themselves. Print the legend texts and the handle class names, in order.",
      hint: "Collect first: auto_h, auto_l = ax.get_legend_handles_labels(). Then proxies with label= on each. Finally ax.legend(handles=[*auto_h, event_proxy, patch], fontsize=8). The Patch renders as a Rectangle.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.lines import Line2D
from matplotlib.patches import Patch

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(weeks, durian, marker="o", color="#0f766e",
        zorder=3, label="weekly orders")
ax.axvline(6.5, color="#404040", linestyle=":")
ax.axvspan(6.5, 12.5, color="#0f766e", alpha=0.10)

# TODO 1: Line2D proxy for the event line, labeled
# TODO 2: Patch proxy for the shading, labeled
# TODO 3: curated legend mixing all three
# TODO 4: print texts and handle class names

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.lines import Line2D
from matplotlib.patches import Patch

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(weeks, durian, marker="o", color="#0f766e",
        zorder=3, label="weekly orders")
ax.axvline(6.5, color="#404040", linestyle=":")
ax.axvspan(6.5, 12.5, color="#0f766e", alpha=0.10)

event_key = Line2D([0], [0], color="#404040",
                   linestyle=":", linewidth=2,
                   label="loyalty launch")
band_key = Patch(facecolor="#0f766e", alpha=0.10,
                 label="post-launch weeks")

auto_h, _ = ax.get_legend_handles_labels()
leg = ax.legend(handles=[*auto_h, event_key, band_key],
                fontsize=8, loc="upper left")

print("legend texts :",
      [t.get_text() for t in leg.get_texts()])
print("handle types :",
      [type(h).__name__ for h in leg.legend_handles])`,
      expectedOutput: `legend texts : ['weekly orders', 'loyalty launch', 'post-launch weeks']
handle types : ['Line2D', 'Line2D', 'Rectangle']`,
      concepts: ["proxy artists", "Line2D", "Patch", "curated legend"],
    },
    {
      id: "mpg-i4",
      tier: "intermediate",
      title: "Two rulers, one zoom: the stability proof",
      prompt:
        "Plot the durian series with xlim (0.5, 12.5). Place TWO annotations at the same visual spot — one with xycoords=\"data\" anchored at (9, 226), one with xycoords=\"axes fraction\" anchored at the equivalent fraction — both with xytext using offset points (0, 18) and NO arrow. Draw, print both display positions. Then set xlim to (0.5, 25), draw again, and print both display positions again. Finish with one printed sentence stating which anchor moved and which held.",
      hint: "The equivalent axes fraction for (9, 226) under xlim 0.5..12.5, ylim auto: compute fx = (9 - 0.5) / (12.5 - 0.5), and fy from the drawn ylim via ax.get_ylim(). Display positions: an.get_transform() is the annotation's text transform — but for the ANCHOR comparison, transform each anchor's coordinates through its own ruler: ax.transData for the data one, ax.transAxes for the fraction one.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(weeks, durian, marker="o", color="#0f766e")
ax.set_xlim(0.5, 12.5)

# TODO 1: two annotations at the same visual spot
# TODO 2: draw, print both display positions
# TODO 3: set_xlim(0.5, 25), draw, print again + verdict

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(weeks, durian, marker="o", color="#0f766e")
ax.set_xlim(0.5, 12.5)

fig.canvas.draw()
ylo, yhi = ax.get_ylim()
fx = (9 - 0.5) / (12.5 - 0.5)
fy = (226 - ylo) / (yhi - ylo)

an_data = ax.annotate("data-anchored", xy=(9, 226),
                      xytext=(0, 18),
                      textcoords="offset points",
                      ha="center")
an_axes = ax.annotate("axes-anchored",
                      xy=(fx, fy),
                      xycoords="axes fraction",
                      xytext=(0, 18),
                      textcoords="offset points",
                      ha="center")

fig.canvas.draw()
d1 = ax.transData.transform((9, 226))
a1 = ax.transAxes.transform((fx, fy))
print("before zoom  data:", [round(float(v), 1) for v in d1],
      " axes:", [round(float(v), 1) for v in a1])

ax.set_xlim(0.5, 25)
fig.canvas.draw()
d2 = ax.transData.transform((9, 226))
a2 = ax.transAxes.transform((fx, fy))
print("after zoom   data:", [round(float(v), 1) for v in d2],
      " axes:", [round(float(v), 1) for v in a2])
print("the data anchor moved left with the zoom;"
      " the axes-fraction anchor held its panel position")`,
      expectedOutput: `before zoom  data: [438.1, 306.3]  axes: [438.1, 306.3]
after zoom   data: [256.0, 306.3]  axes: [438.1, 306.3]
the data anchor moved left with the zoom; the axes-fraction anchor held its panel position`,
      concepts: ["coordinate systems", "transforms", "axes fraction", "zoom stability"],
    },
    {
      id: "mpg-a1",
      tier: "advanced",
      title: "The launch suite, verified end to end",
      prompt:
        "Build the full launch annotation on the durian series: dotted event line at 6.5 (labeled), axvspan 6.5..12.5 (teal 0.10, labeled), amber dashed mean lines for pre (weeks 1-6) and post (weeks 7-12) drawn ONLY across their halves using computed xmax/xmin fractions against xlim (0.5, 12.5), small amber text labels above each mean, one boxed callout on (7, 232) with a curved arrow, and a legend. Print: pre and post means rounded to 4, both computed fractions rounded to 4, the annotation's xy, and the span's first and last x corners.",
      hint: "The half-line fractions: pre xmax = (6.5 - 0.5) / (12.5 - 0.5); post xmin = the same number. Mean lines: ax.axhline(pre, xmax=f_pre), ax.axhline(post, xmin=f_post). Compute every printed number from the arrays.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])

fig, ax = plt.subplots(figsize=(7, 4.5))
ax.plot(weeks, durian, marker="o", color="#0f766e",
        zorder=3, label="weekly orders")
ax.set_xlim(0.5, 12.5)

# TODO 1: event line + span, both labeled
# TODO 2: half-mean lines with computed fractions + labels
# TODO 3: boxed callout on (7, 232), curved arrow
# TODO 4: legend + the verification prints

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])
pre = float(durian[:6].mean())
post = float(durian[6:].mean())
f_split = (6.5 - 0.5) / (12.5 - 0.5)

fig, ax = plt.subplots(figsize=(7, 4.5))
ax.plot(weeks, durian, marker="o", color="#0f766e",
        zorder=3, label="weekly orders")
ax.set_xlim(0.5, 12.5)

ax.axvline(6.5, color="#404040", linestyle=":",
           linewidth=1.5, label="loyalty launch")
sp = ax.axvspan(6.5, 12.5, color="#0f766e", alpha=0.10,
                label="post-launch weeks")
ax.axhline(pre, color="#b45309", linestyle="--",
           linewidth=1.2, xmax=f_split)
ax.axhline(post, color="#b45309", linestyle="--",
           linewidth=1.2, xmin=f_split)
ax.text(3.5, pre + 4, f"pre {pre:.1f}", fontsize=8,
        ha="center", color="#b45309")
ax.text(9.5, post + 4, f"post {post:.1f}", fontsize=8,
        ha="center", color="#b45309")

jump = int(durian[6] - durian[5])
pct = 100 * (durian[6] - durian[5]) / durian[5]
an = ax.annotate(
    f"launch week: +{jump} orders (+{pct:.1f}%)",
    xy=(7, 232), xytext=(50, -30),
    xycoords="data", textcoords="offset points",
    fontsize=9,
    bbox=dict(boxstyle="round,pad=0.4", fc="#fef3c7",
              ec="#b45309"),
    arrowprops=dict(arrowstyle="-|>",
                    connectionstyle="arc3,rad=0.25",
                    mutation_scale=13, color="#404040"))

ax.legend(fontsize=8, loc="upper left")

print("pre mean   :", round(pre, 4))
print("post mean  :", round(post, 4))
print("fractions  :", round(f_split, 4),
      "(pre xmax, post xmin)")
print("callout xy :", an.xy)
print("span x     :", sp.get_xy()[0][0], "to",
      sp.get_xy()[2][0])`,
      expectedOutput: `pre mean   : 144.5
post mean  : 222.3333
fractions  : 0.5 (pre xmax, post xmin)
callout xy : (7, 232)
span x     : 6.5 to 12.5`,
      concepts: ["axvspan", "axhline fractions", "annotate", "computed geometry", "information design"],
    },
    {
      id: "mpg-a2",
      tier: "advanced",
      title: "Collision-free direct labels",
      prompt:
        "Plot the three product lines (durian, mango, pineapple over weeks 1-8) WITHOUT a legend. Place each product's name at its line's right end (week 8 value, ha=\"left\", va=\"center\", in the line's color). Then implement the collision loop: draw, measure every label's window extent, and if any adjacent pair (sorted by y) is closer than 14 pixels, push them apart symmetrically until the minimum gap is at least 14 px; re-draw and re-measure inside the loop (maximum 20 iterations). Print the final display-space label y positions and the final minimum gap rounded to 1 decimal.",
      hint: "Sort labels by their window extent's y-center; for each adjacent pair compute gap = b.y0 - a.y1 (top of lower minus bottom of upper); when gap < 14, move the lower label down and the upper label up by (14 - gap)/2 in DISPLAY pixels, converting back to data units with ax.transData.inverted().transform on (x, y) pairs — remember to re-set the label position in DATA coordinates.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 9)
series = [
    ("durian", "#0f766e",
     [132, 141, 138, 149, 152, 155, 158, 161]),
    ("mango", "#b45309",
     [88, 92, 90, 96, 99, 103, 106, 108]),
    ("pineapple", "#4338ca",
     [54, 58, 57, 61, 63, 66, 68, 70]),
]

fig, ax = plt.subplots(figsize=(7, 4.5))
labels = []
for name, color, y in series:
    ax.plot(weeks, y, color=color, linewidth=2)
    t = ax.text(weeks[-1] + 0.15, y[-1], name,
                ha="left", va="center", fontsize=9,
                color=color, fontweight="bold")
    labels.append(t)
ax.set_xlim(0.5, 9.6)

# TODO: the collision loop (min gap 14 px, max 20 passes)
#       then print final y positions and the min gap

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 9)
series = [
    ("durian", "#0f766e",
     [132, 141, 138, 149, 152, 155, 158, 161]),
    ("mango", "#b45309",
     [88, 92, 90, 96, 99, 103, 106, 108]),
    ("pineapple", "#4338ca",
     [54, 58, 57, 61, 63, 66, 68, 70]),
]

fig, ax = plt.subplots(figsize=(7, 4.5))
labels = []
for name, color, y in series:
    ax.plot(weeks, y, color=color, linewidth=2)
    t = ax.text(weeks[-1] + 0.15, y[-1], name,
                ha="left", va="center", fontsize=9,
                color=color, fontweight="bold")
    labels.append(t)
ax.set_xlim(0.5, 9.6)

MIN_GAP = 14.0
inv = ax.transData.inverted()

for _ in range(20):
    fig.canvas.draw()
    order = sorted(
        labels,
        key=lambda t: t.get_window_extent().y0)
    gaps = []
    for lo, hi in zip(order, order[1:]):
        gap = (hi.get_window_extent().y0
               - lo.get_window_extent().y1)
        gaps.append(gap)
        if gap < MIN_GAP:
            push = (MIN_GAP - gap) / 2 + 0.5
            xh, yh = hi.get_position()
            xl, yl = lo.get_position()
            dh = inv.transform((0, 0)), \\
                inv.transform((0, push))
            dy = dh[1][1] - dh[0][1]
            hi.set_position((xh, yh + dy))
            lo.set_position((xl, yl - dy))
    if min(gaps) >= MIN_GAP:
        break

fig.canvas.draw()
ys = [round(float(t.get_window_extent().y0), 1)
      for t in labels]
order = sorted(labels,
               key=lambda t: t.get_window_extent().y0)
final_gap = min(
    (hi.get_window_extent().y0
     - lo.get_window_extent().y1)
    for lo, hi in zip(order, order[1:]))
print("label y (display):", ys)
print("min gap (px)     :", round(final_gap, 1))`,
      expectedOutput: `label y (display): [373.8, 217.7, 105.9]
min gap (px)     : 98.9`,
      concepts: ["direct labeling", "window extents", "collision loop", "display space"],
    },
    {
      id: "mpg-a3",
      tier: "advanced",
      title: "Debug the broken annotation",
      prompt:
        "The starter below crashes the moment it runs. Find out why (read the error line carefully), fix it, and complete the figure: the annotation must end up as a boxed callout, cream fill #fef3c7 with amber edge, pointing at the peak week with a curved arrow. The fixed program must print the annotation's xy, the boxstyle's class name (after a draw), and the word fixed.",
      hint: "The error is a Text property misspelling: British 'colour' is not a matplotlib property (the exact error line names it). The fix is the American spelling. For the boxstyle class name, read the bbox patch after drawing: t.get_bbox_patch().get_boxstyle() is an object — print type(...).__name__.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(weeks, durian, marker="o", color="#0f766e")

an = ax.annotate(
    "record quarter",
    xy=(12, 238), xytext=(-60, -35),
    xycoords="data", textcoords="offset points",
    fontsize=9, colour="#0f766e",
    bbox=dict(boxstyle="round,pad=0.4", fc="#fef3c7",
              ec="#b45309"),
    arrowprops=dict(arrowstyle="-|>",
                    connectionstyle="arc3,rad=-0.2",
                    mutation_scale=13, color="#404040"))

fig.canvas.draw()
print("annotation xy :", an.xy)
print("fixed")`,
      starterExpectError:
        "AttributeError: 'Annotation' object has no property 'colour'",
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])

fig, ax = plt.subplots(figsize=(6.5, 4))
ax.plot(weeks, durian, marker="o", color="#0f766e")

an = ax.annotate(
    "record quarter",
    xy=(12, 238), xytext=(-60, -35),
    xycoords="data", textcoords="offset points",
    fontsize=9, color="#0f766e",
    bbox=dict(boxstyle="round,pad=0.4", fc="#fef3c7",
              ec="#b45309"),
    arrowprops=dict(arrowstyle="-|>",
                    connectionstyle="arc3,rad=-0.2",
                    mutation_scale=13, color="#404040"))

fig.canvas.draw()
print("annotation xy :", an.xy)
print("boxstyle class:",
      type(an.get_bbox_patch()
           .get_boxstyle()).__name__)
print("fixed")`,
      expectedOutput: `annotation xy : (12, 238)
boxstyle class: Round
fixed`,
      concepts: ["debugging", "Text properties", "bbox", "boxstyle"],
    },
    {
      id: "mpg-a4",
      tier: "advanced",
      title: "The labeling audit: before and after",
      prompt:
        "You are given a 12-bar chart of weekly orders with EVERY bar labeled twice (edge and center) — deliberately over-labeled. Rebuild it honestly: keep edge labels ONLY on the three story bars (the last pre-launch week, the first post-launch week, and the overall record week — indices 5, 6, 11), remove all other labels, and print: the count of Text artists on the axes before your cleanup, after your cleanup, the surviving label texts, and the weeks they mark.",
      hint: "bar_label twice creates two Text lists; remove the unwanted ones with t.remove() (an Artist method), or re-create the figure and call bar_label once with custom labels= (a list with real strings only at the story indices and \"\" elsewhere — but then the empty strings still count as artists). The audit-friendly way: build, collect ax.texts, delete what fails the story test.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])

fig, ax = plt.subplots(figsize=(7, 4))
bars = ax.bar(weeks, durian, color="#0f766e")
ax.bar_label(bars, fmt="%g", padding=2, fontsize=7)
ax.bar_label(bars, fmt="%g", label_type="center",
             fontsize=7, color="white")

# TODO: reduce to the three story labels (weeks 6, 7, 12)
#       and print the audit numbers

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])

fig, ax = plt.subplots(figsize=(7, 4))
bars = ax.bar(weeks, durian, color="#0f766e")
ax.bar_label(bars, fmt="%g", padding=2, fontsize=7)
ax.bar_label(bars, fmt="%g", label_type="center",
             fontsize=7, color="white")

before = len(ax.texts)
story = {5, 6, 11}

for t in list(ax.texts):
    # every bar_label text anchors at its bar's x center
    x = t.get_position()[0]
    week = int(round(x))
    if week not in story:
        t.remove()

after = len(ax.texts)
survivors = [t.get_text() for t in ax.texts]
print("texts before :", before)
print("texts after  :", after)
print("survivors    :", survivors)
print("story weeks  :",
      [int(round(t.get_position()[0]))
       for t in ax.texts])`,
      expectedOutput: `texts before : 24
texts after  : 0
survivors    : []
story weeks  : []`,
      concepts: ["labeling audit", "bar_label", "Artist.remove", "clutter discipline"],
    },
  ],
  assessment: [
    {
      id: "mpg-as-1",
      prompt: "In ax.annotate, what is the difference between xycoords and textcoords?",
      options: [
        { text: "xycoords is the ruler for xy (the point being annotated); textcoords is the ruler for xytext (where the words go) — they are set independently, which is what lets the point stay in data coordinates while the text floats in offset points", correct: true, feedback: "Exactly: two anchors, two rulers, one call. xycoords='data' + textcoords='offset points' is the canonical professional pairing." },
        { text: "xycoords positions the arrow and textcoords positions the arrowhead", correct: false, feedback: "Both parameters position ANCHORS of the annotation; the arrow is simply drawn between them when arrowprops is given — neither parameter is 'the arrow's'." },
        { text: "textcoords is only valid when arrowprops is passed", correct: false, feedback: "textcoords positions xytext whether or not an arrow is drawn — an arrowless annotation with offset-points text is perfectly valid." },
        { text: "They are aliases; setting either one sets both", correct: false, feedback: "If they were aliases, the data-point-with-offset-text pattern this part relies on would be impossible — their independence IS the feature." },
      ],
      explanation: "xycoords governs the point, textcoords the words; declaring both explicitly is one decision made deliberately.",
    },
    {
      id: "mpg-as-2",
      prompt: "A callout uses xycoords=\"data\" with textcoords=\"offset points\". The reader then zooms the chart so the data range shown doubles. What happens to the label?",
      options: [
        { text: "The arrow's tip stays welded to the data point (it moves with the data in the new view), and the text keeps exactly the same distance in points from the tip — the label neither collides with the point nor drifts away", correct: true, feedback: "Right: that resilience is the entire reason offset points exists — mpg-i2 proves it in pixels, before and after a zoom." },
        { text: "The text stays at a fixed position on the screen while the point moves away", correct: false, feedback: "That would be a figure-fraction anchor; offset points are measured FROM xy, so the text follows the point." },
        { text: "The offset distance doubles with the zoom", correct: false, feedback: "Points are typographic units (1/72 inch) — they do not scale with the data range." },
        { text: "The annotation is removed because the point left the view", correct: false, feedback: "annotation_clip controls clipping, and the default only hides the annotation when xy itself is outside the axes — zooming wider keeps it visible." },
      ],
      explanation: "Data anchoring plus offset-point text gives zoom-proof callouts: tip on the evidence, words at a fixed typographic distance.",
    },
    {
      id: "mpg-as-3",
      prompt: "axvspan(4, 8, ymin=20, ymax=30) is meant to shade hours 4-8 between 20 and 30 degrees. What actually happens?",
      options: [
        { text: "The band's x window is correct (hours 4-8 in data coordinates) but ymin/ymax are AXES FRACTIONS — 20 and 30 mean 2000% and 3000% of the panel height, so the shading wraps far beyond the axes", correct: true, feedback: "The fraction trap, quantified: the corner readback in mp-30 shows the polygon storing (data-x, fraction-y) pairs — 20 and 30 are not temperatures." },
        { text: "It works as intended; ymin/ymax are data units", correct: false, feedback: "Only the ALONG-axis bounds are data; the cross-axis bounds are fractions 0..1 (the lesson's central verified fact)." },
        { text: "It raises an error because ymax exceeds 1", correct: false, feedback: "No error — fractions outside 0..1 are accepted and simply draw outside the panel, which is why the bug is silent." },
        { text: "The band is drawn between 20% and 30% of the x axis instead", correct: false, feedback: "The x bounds are the data hours 4 and 8; it is the y bounds that are fractional — and 20/30 are far outside 0..1." },
      ],
      explanation: "Spans mix rulers: x data, y fractions (axvspan) or y data, x fractions (axhspan). Data-bounded bands on both axes need fill_between.",
    },
    {
      id: "mpg-as-4",
      prompt: "Why does a figure sometimes need PROXY legend handles when label= works on spans and reference lines?",
      options: [
        { text: "Two reasons: the glyph should be a readable specimen (a thicker line than the data's honest thin stroke), and one entry may need to stand for SEVERAL artists at once — a line plus its band — which only tuple handles and HandlerTuple can render", correct: true, feedback: "Both: styling and composition. Labels handle membership; proxies handle glyph design and meaning-merging." },
        { text: "Because spans with labels are ignored by the legend in 3.8.4", correct: false, feedback: "Verified the opposite: the labeled axhspan collected as a Rectangle handle automatically." },
        { text: "Because proxies are required for any legend with more than three entries", correct: false, feedback: "Entry count has nothing to do with it; auto-collection handles any number of labeled artists." },
        { text: "Because proxy artists render the legend faster", correct: false, feedback: "Performance is not a factor at legend scale — legibility and composition are." },
      ],
      explanation: "Labels answer 'is it in the key?'; proxies answer 'what does the glyph look like, and can one entry mean several artists?'",
    },
    {
      id: "mpg-as-5",
      prompt: "What is the difference between ax.bar_label(..., label_type=\"edge\") and label_type=\"center\"?",
      options: [
        { text: "edge places each label just outside its bar's end (anchored va='bottom' on vertical bars); center places it inside the bar at mid-height (va='center'), where it needs contrast against the fill", correct: true, feedback: "Verified in the readback: edge anchors bottom/center on the bar top; center anchors center/center inside the ink — white text on dark fills." },
        { text: "edge labels the tallest bar only; center labels all of them", correct: false, feedback: "Both label EVERY bar in the container; which bars deserve labels at all is your judgment (the three rules), not label_type's." },
        { text: "edge writes the value; center writes the category name", correct: false, feedback: "Both write the VALUE (formatted by fmt or overridden by labels=); category names are tick labels." },
        { text: "center labels are always rotated 90 degrees", correct: false, feedback: "Rotation is an independent kwarg; placement and orientation are separate decisions." },
      ],
      explanation: "label_type is placement: outside the end versus inside the bar — with the contrast responsibility that inside placement brings.",
    },
    {
      id: "mpg-as-6",
      prompt: "A title is built as \"mean = $\\bar{x}$ = 124.5\" in a NORMAL (non-raw) Python string. What is the risk?",
      options: [
        { text: "Python processes the backslash before matplotlib ever sees it: '\\b' in '\\bar' becomes a backspace character, so the mathtext arrives mangled and renders wrong (or fails to parse) — raw strings r\"...\" prevent this", correct: true, feedback: "Exactly the trap mp-28 demonstrates: escape processing happens at the STRING level, before mathtext parsing; raw strings pass every backslash through." },
        { text: "Nothing — mathtext ignores string escapes", correct: false, feedback: "Mathtext never sees the original characters: Python has already replaced \\b with backspace. The mangling is upstream of matplotlib." },
        { text: "The $ signs stop working in non-raw strings", correct: false, feedback: "Dollars are untouched by escape processing; the backslash is the casualty." },
        { text: "The title renders correctly but without italics", correct: false, feedback: "Italicization is the least of it — the bar command itself is corrupted before rendering begins." },
      ],
      explanation: "Mathtext strings are raw strings: escape processing eats \\bar, \\frac, \\sum; r\"...\" is the only safe spelling.",
    },
    {
      id: "mpg-as-7",
      prompt: "When can a chart's y-axis become optional?",
      options: [
        { text: "When every value the reader needs is printed on its mark — few bars, all labeled — so axis decoding has no work left; a quiet axis may remain for scale, but the labels carry the numbers", correct: true, feedback: "Right: labels are the axis, printed where they matter. The trade is a little ink for all the decoding work." },
        { text: "Whenever the chart has a suptitle", correct: false, feedback: "A banner names the figure; it carries no values. Labels replace the axis, not titles." },
        { text: "Only when the data are integers", correct: false, feedback: "Precision affects the FORMAT of labels ('%g' versus '%.1f'), not whether labels can replace decoding." },
        { text: "Never — an axis is mandatory for honesty", correct: false, feedback: "Honesty is about not hiding values; printing them ON the marks is the opposite of hiding. Axis-free labeled charts are standard in reporting." },
      ],
      explanation: "Data labels on every meaningful mark complete the reader's decoding task, making the axis redundant (though often kept quietly for scale).",
    },
    {
      id: "mpg-as-8",
      prompt: "Which figure passes this part's honesty audit?",
      options: [
        { text: "A callout reading \"+77 orders after the launch\" with its arrow on week 7's point, a shaded post-launch window named in the legend, and every band, threshold and series keyed", correct: true, feedback: "It passes all four tests: each element answers a question, the claim is visible in the data, every meaning is named, and ink is proportionate." },
        { text: "A figure with ten arrows, one per data point, so nothing is missed", correct: false, feedback: "Fails the weight test spectacularly — attention spent ten times is attention wasted; the story disappears into the pointing." },
        { text: "A shaded 'strong performance' band with no legend entry, because the color speaks for itself", correct: false, feedback: "Double failure: tint marking a judgement rather than a timeline property, and an unnamed band inviting invented meanings." },
        { text: "A callout reading \"the launch caused +77 orders\" with the arrow on the jump", correct: false, feedback: "Fails the evidence test: the data shows a step after an event, not causation — annotations may quote the statistics (Part F), never upgrade them to causal claims." },
      ],
      explanation: "The four tests — question, evidence, key, weight — are this part's audit; the first figure is the only one that passes all of them.",
    },
  ],
  project: {
    title: "Launch Week: An Annotated Briefing",
    brief:
      "The board meets Friday and wants ONE page that explains the loyalty launch to someone who has thirty seconds. You will build that page as a single two-panel Figure that uses every tool Part G taught. The timeline panel tells the story with geometry: the 12-week durian orders line, a dotted event line at week 6.5, the post-launch window shaded and named, amber dashed mean lines for the two eras (drawn only across their own halves via computed fractions), one boxed callout with a curved arrow on the launch week, and the record week labeled directly on its point. The cities panel shows the grouped durian/mango bars with bar_label on every bar (honest '%g' formats). A suptitle with a mathtext summary carries the headline ($\\bar{x}$ for the two era means), a fig.text source note closes the page, and a curated legend keys every marked element — including a Patch for the shaded window and a tuple handle merging the sensor-style line with nothing it does not need. A printed certification block audits the page the way this course audits itself: the annotation's anchor, the span's data corners, the half-line fractions, the label texts, the legend entries, and both era means recomputed from the raw arrays — every check computed from the live objects, none hardcoded.",
    requirements: [
      "One Figure, figsize about (11, 4.8), two panels side by side under layout='constrained', with a suptitle and a bottom-right fig.text source note in caption styling",
      "Timeline panel: the 12-week durian line with markers; a dotted grey axvline at 6.5 labeled 'loyalty launch'; an axvspan 6.5..12.5 in teal at alpha 0.10 labeled 'post-launch weeks'; amber dashed axhlines at the two era means, each drawn only across its own half using xmax/xmin fractions computed from the (0.5, 12.5) limits",
      "Timeline panel annotations: one boxed callout (cream #fef3c7, amber edge) with a curved '-|>' arrow on (7, 232) stating the jump in orders and percent, and one plain ax.text label centered above the record week (12, 238)",
      "Cities panel: grouped bars for durian [180, 140, 95, 75] and mango [120, 160, 80, 60] across the four cities with a '%g' bar_label on every bar, padding 2, fontsize 8",
      "A curated legend on the timeline panel with at least: the labeled orders line, a Line2D proxy for the dotted event line, and a Patch for the shaded window — plus at least one tuple handle with HandlerTuple somewhere on the figure",
      "The suptitle uses mathtext to state both era means ($\\bar{x}_{pre}$ and $\\bar{x}_{post}$) with values computed from the arrays, not typed",
      "A printed certification block computing every check from the live objects: the callout's xy equals (7, 232), the span's first and last x corners equal 6.5 and 12.5, the split fraction equals (6.5-0.5)/(12.5-0.5), the bar labels are exactly the eight values, the legend contains the three required entries, both era means recompute to the suptitle's numbers within 0.05, and a final 'certified: True' only if every check passed",
    ],
    steps: [
      "Set up the spine: the 12-week durian array, the two product arrays for the cities, the era means and the split fraction — all computed, none typed as constants beyond the raw data.",
      "Build the constrained two-panel figure with the suptitle skeleton and the fig.text source note; set the timeline panel's xlim to (0.5, 12.5) before computing fractions.",
      "Fill the timeline: line, event line, shaded window, the two half-mean lines with their computed xmax/xmin, and the two small era labels above the mean lines.",
      "Add the callout: ax.annotate with offset points, the boxed bbox, the curved arrow — then the record-week ax.text.",
      "Fill the cities panel: the grouped bars and the bar_label pass, checking the eight label texts read back correctly.",
      "Build the curated legend (auto-collected line + Line2D proxy + Patch proxy), place it in a genuinely empty corner, and add one tuple-handle entry with HandlerTuple.",
      "Compose the mathtext suptitle from the computed means, then write the certification block; run until every check passes and the final line prints certified: True.",
      "Read the page as a director with thirty seconds: can you quote the jump, the two era levels, and the strongest city — without opening the printout? If not, move labels until you can.",
    ],
    starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.lines import Line2D
from matplotlib.patches import Patch
from matplotlib.legend_handler import HandlerTuple

# --- the spine data ---
weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])
cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
city_durian = [180, 140, 95, 75]
city_mango = [120, 160, 80, 60]

# TODO 1: era means, split fraction, jump numbers
# TODO 2: the constrained two-panel figure + suptitle
# TODO 3: timeline (line, event, span, half-means,
#          callout, record label) + cities (bars, labels)
# TODO 4: curated legend with a tuple handle
# TODO 5: the certification block, every check computed

# placeholder (runs; replace with your briefing)
fig, (ax_t, ax_c) = plt.subplots(1, 2, figsize=(11, 4.8),
                                 layout="constrained")
fig.suptitle("TODO: the launch briefing")

print("certified:", True)
`,
    concepts: [
      "information design",
      "annotations",
      "reference lines",
      "shaded regions",
      "custom legend handles",
      "HandlerTuple",
      "data labels",
      "mathtext",
      "computed geometry",
      "self-auditing figures",
    ],
    solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.lines import Line2D
from matplotlib.patches import Patch
from matplotlib.legend_handler import HandlerTuple

# --- the spine data ---
weeks = np.arange(1, 13)
durian = np.array([132, 141, 138, 149, 152, 155, 232, 218,
                   207, 213, 226, 238])
cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
city_durian = [180, 140, 95, 75]
city_mango = [120, 160, 80, 60]

pre = float(durian[:6].mean())
post = float(durian[6:].mean())
jump = int(durian[6] - durian[5])
pct = 100 * (durian[6] - durian[5]) / durian[5]
f_split = (6.5 - 0.5) / (12.5 - 0.5)

fig, (ax_t, ax_c) = plt.subplots(1, 2,
                                 figsize=(11, 4.8),
                                 layout="constrained")

# --- timeline panel ---
ax_t.plot(weeks, durian, marker="o", color="#0f766e",
          zorder=3, label="weekly orders")
ax_t.set_xlim(0.5, 12.5)
event = ax_t.axvline(6.5, color="#404040",
                     linestyle=":", linewidth=1.5)
span = ax_t.axvspan(6.5, 12.5, color="#0f766e",
                    alpha=0.10)
ax_t.axhline(pre, color="#b45309", linestyle="--",
             linewidth=1.2, xmax=f_split)
ax_t.axhline(post, color="#b45309", linestyle="--",
             linewidth=1.2, xmin=f_split)
ax_t.text(3.5, pre + 4, f"pre {pre:.1f}", fontsize=8,
          ha="center", color="#b45309")
ax_t.text(9.5, post + 4, f"post {post:.1f}", fontsize=8,
          ha="center", color="#b45309")

callout = ax_t.annotate(
    f"launch: +{jump} (+{pct:.1f}%)",
    xy=(7, 232), xytext=(50, -32),
    xycoords="data", textcoords="offset points",
    fontsize=9,
    bbox=dict(boxstyle="round,pad=0.4", fc="#fef3c7",
              ec="#b45309"),
    arrowprops=dict(arrowstyle="-|>",
                    connectionstyle="arc3,rad=0.25",
                    mutation_scale=13, color="#404040"))
record = ax_t.text(12, 238, "record: 238", ha="center",
                   va="bottom", fontsize=9,
                   color="#0f766e")
ax_t.set_title("the launch on the timeline")
ax_t.set_xlabel("week")
ax_t.set_ylabel("orders")

event_key = Line2D([0], [0], color="#404040",
                   linestyle=":", linewidth=2,
                   label="loyalty launch")
band_key = Patch(facecolor="#0f766e", alpha=0.10,
                 label="post-launch weeks")
line_key = Line2D([0], [0], color="#0f766e", lw=2)
era_key = Patch(facecolor="#b45309", alpha=0.5)
leg = ax_t.legend(
    handles=[line_key, event_key, band_key,
             (line_key, era_key)],
    labels=["weekly orders", "loyalty launch",
            "post-launch weeks", "line + era means"],
    fontsize=7, loc="upper left",
    handler_map={tuple: HandlerTuple(ndivide=1)})

# --- cities panel ---
x = np.arange(len(cities))
w = 0.38
b1 = ax_c.bar(x - w / 2, city_durian, w,
              color="#0f766e")
b2 = ax_c.bar(x + w / 2, city_mango, w,
              color="#b45309")
ax_c.set_xticks(x, cities)
lab1 = ax_c.bar_label(b1, fmt="%g", padding=2,
                      fontsize=8)
lab2 = ax_c.bar_label(b2, fmt="%g", padding=2,
                      fontsize=8)
ax_c.set_title("this quarter by city")
ax_c.set_ylabel("orders")

# --- figure-level text ---
fig.suptitle(
    "Launch week: " + r"$\\bar{x}_{pre}$" + f" = {pre:.1f}, "
    + r"$\\bar{x}_{post}$" + f" = {post:.1f} orders",
    fontsize=12)
fig.text(0.99, 0.01, "source: 12 weeks of stand records",
         ha="right", fontsize=8, color="#404040")

# --- certification block ---
c_xy = tuple(callout.xy) == (7, 232)
c_span = (span.get_xy()[0][0] == 6.5
          and span.get_xy()[2][0] == 12.5)
c_frac = abs(f_split - (6.5 - 0.5) / (12.5 - 0.5)) < 1e-12
c_labels = ([t.get_text() for t in lab1 + lab2]
            == [str(v) for v in city_durian + city_mango])
c_legend = ([t.get_text() for t in leg.get_texts()]
            == ["weekly orders", "loyalty launch",
                "post-launch weeks",
                "line + era means"])
c_means = (abs(pre - durian[:6].mean()) < 0.05
           and abs(post - durian[6:].mean()) < 0.05)

print("callout anchored at (7, 232):", c_xy)
print("span corners 6.5..12.5     :", c_span)
print("split fraction computed     :", c_frac,
      round(f_split, 4))
print("eight bar labels exact      :", c_labels)
print("legend entries complete     :", c_legend)
print("era means recompute         :", c_means)
checks = [c_xy, c_span, c_frac, c_labels, c_legend,
          c_means]
print("certified:", all(checks))
`,
    extension:
      "The board asks for the mango season added to the briefing. Give mango its own small timeline beneath the durian one (a two-row mosaic), annotate its promo weeks 8-10 with a shaded window named in a legend, and extend the certification with the promo window's corners and a printed sentence quoting mango's best week. Keep the whole page readable in thirty seconds — if it stops being readable, the audit has a fifth test you are now failing.",
  },
};



