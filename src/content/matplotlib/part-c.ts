/**
 * PART C — CUSTOMIZING FIGURES AND AXES
 *
 * The part that turns default charts into charts people can actually read:
 * titles, labels and legends (mp-09); axis limits, scales and ticks (mp-10);
 * grids, spines and reference lines (mp-11); colors, markers and line
 * styles (mp-12); figure size, DPI and aspect (mp-13); typography and text
 * (mp-14).
 *
 * Every `output` field is the REAL output of running the code on the same
 * build the browser playground runs (matplotlib 3.8.4, numpy 2.0.2,
 * Python 3.12) — filled and verified by scripts/verify-mpl-outputs.ts.
 */
import type { MplPart } from "@/lib/mplcourse/types";

export const PART_C: MplPart = {
  letter: "C",
  title: "Customizing Figures and Axes",
  tagline: "Turning default charts into charts people can actually read",
  description:
    "A default matplotlib chart is a draft: it answers nothing a stranger would ask. This part teaches the full annotation layer of a figure — titles that state findings, axis labels with units, legends that identify series without stealing space, limits and scales that frame the story honestly, ticks that measure what the reader needs measured, grids and spines that guide without shouting, reference lines that carry the argument, deliberate color and style systems, figure sizes chosen for their destination, and a typographic hierarchy that tells the eye what to read first. After this part, 'it renders' is no longer your standard — 'it reads' is.",
  lessons: [
    // ------------------------------------------------------------- mp-09
    {
      slug: "mp-09",
      title: "Titles, Labels and Legends",
      minutes: 30,
      summary:
        "The three sentences every chart owes its reader: what it shows (title), what the positions mean (axis labels with units), and which thing is which (legend). How to set each, where each lives in the object model, and the classic labeling mistakes.",
      kind: "coding",
      objectives: [
        "Write finding-style titles, unit-carrying axis labels and figure-level suptitles, and read all three back from the objects",
        "Place legends inside the axes, in empty data space, and outside the plot area with bbox_to_anchor, controlling columns, frame and font size",
        "Explain why label= on the artist — not legend(texts) after the fact — is the maintainable way to build a legend",
        "Diagnose an unlabeled or mislabeled chart against the stranger test",
      ],
      why: "A chart without labels is an unanswerable question. You drew it, so YOU know the blue line is durian orders and the y axis is weekly counts — but the reader is not you. In a report, a slide deck or a notebook opened six months later, the chart must answer three questions on its own: what is this about (the title), what do positions and lengths mean (the axis labels, with units), and which series is which (the legend). Matplotlib makes these three sentences almost free — one call each — which is exactly why their absence is inexcusable. This lesson also introduces the naming discipline that the rest of the course relies on: titles state findings, not chart types, and every number in a label carries its unit.",
      blocks: [
        {
          kind: "text",
          text: "Hand a stranger your chart for five seconds. If they cannot say what it shows, what the axes mean, and which line is which, the chart has failed — no matter how good the data is. In Part B you drew lines, points, bars and histograms; every one of them deserved the three sentences that make a chart self-explanatory: a **title**, **axis labels**, and — when there is more than one series — a **legend**. This lesson is the complete tour of those three, plus the figure-level **suptitle** for multi-panel figures.",
        },
        {
          kind: "heading",
          text: "The three sentences every chart owes its reader",
        },
        {
          kind: "visual",
          title: "The same chart, unlabeled and labeled",
          ascii: `  UNLABELED — five seconds of confusion       LABELED — five seconds of understanding

  232 |              ___                     232 |              ___
  180 |         ____/                        180 |         ____/   durian
  120 |____/  <- what?                       120 |____/   <- mango
      +------------                             +------------
       1  2  3  4  5  6                          1  2  3  4  5  6  week
  (no title, no units, no names)             "Orders grew every week but one"
                                              y: "Orders (count)"`,
          caption: "The stranger test: can a reader with zero context answer what, where and which?",
        },
        {
          kind: "text",
          text: "Three conventions make these sentences work. First, a title should state the **finding**, not the chart type: \"Orders grew every week but one\" tells the reader what to see; \"Line chart of orders\" tells them nothing they cannot see. Second, axis labels carry **units**: \"Orders (count per week)\", \"Price ($)\", \"Delivery time (minutes)\" — a number without a unit is half a number. Third, legends belong to series that were **labeled at draw time** with `label=` — the legend is then a one-line call that stays correct even when you reorder, add or remove series.",
        },
        {
          kind: "plotDoc",
          name: "ax.set_title",
          purpose: "Write the chart's headline — the one sentence that says what the reader is looking at.",
          signature: "ax.set_title(label, fontdict=None, loc=None, pad=None, *, y=None, **kwargs)",
          purposeDetail:
            "The title is a Text artist owned by the Axes, drawn above the axes area. Every keyword you can pass to Text works here (fontsize, fontweight, color, style), plus three placement controls matplotlib added for charts: loc for horizontal alignment against the axes box, pad for breathing room between title and axes, and y for explicit vertical positioning in axes-fraction coordinates. Because set_title returns the Text object, you can keep it and restyle it later exactly like any artist.",
          params: [
            { name: "label", type: "str", required: true, description: "The title text. State the finding, not the chart type.", example: "ax.set_title('Orders grew every week but one')" },
            { name: "loc", type: "'left' | 'center' | 'right'", description: "Horizontal anchor. Default 'center'; 'left' aligns with the y-axis label — the standard for reported figures.", example: "loc='left'" },
            { name: "pad", type: "float", description: "Points of space between the axes top and the title baseline. Raise it when tall bars or markers collide with the title.", example: "pad=12" },
            { name: "y", type: "float", description: "Vertical position in axes-fraction units (1.0 = top edge of the axes). Rarely needed; pad is usually the better tool.", example: "y=1.02" },
            { name: "**kwargs", type: "Text properties", description: "fontsize, fontweight ('bold'), color, fontstyle ('italic'), and every other Text property.", example: "fontsize=14, fontweight='bold'" },
          ],
          returns: {
            type: "Text",
            description: "The title artist. get_title(loc=...) reads the text back — pass the SAME loc you set, because get_title() with no argument reads the center slot. set_title(...) replaces it. The returned object accepts the full Text API (set_fontsize, set_position, ...).",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]

fig, ax = plt.subplots()
ax.plot(weeks, durian, marker="o")
title = ax.set_title("Durian orders grew every week but one",
                     loc="left", fontsize=13, fontweight="bold", pad=10)

print("title text:", ax.get_title(loc="left"))
print("loc/size/weight:", title.get_position(), title.get_fontsize(),
      title.get_fontweight())

# a fresh Axes starts with NO title — proof it never fills itself in
_, ax2 = plt.subplots()
print("empty title:", repr(ax2.get_title()))`,
          exampleOutput: `title text: Durian orders grew every week but one
loc/size/weight: (0.0, 1.0) 13.0 bold
empty title: ''`,
          commonMistakes: [
            {
              mistake: "Writing the chart type as the title",
              why: "'Line chart of orders' names the machinery; the reader sees the line already. The title is your one chance to say what the data shows.",
              fix: "State the finding: 'Orders grew every week but one'. Keep the chart type in your code comments, not the headline.",
            },
            {
              mistake: "ax.title = 'text' instead of ax.set_title('text')",
              why: "ax.title is the Text artist itself; assigning a string to it does not set the text and fails loudly at draw time with a confusing error.",
              fix: "Use the setter: ax.set_title('text'). To read: ax.get_title(loc='left') — matching the loc you set, since get_title() defaults to the center slot.",
            },
            {
              mistake: "Title colliding with tall bars or markers",
              why: "The title sits a fixed distance above the axes; a bar reaching the top of the data range can touch it.",
              fix: "Raise pad (set_title(..., pad=12)) or pull the data down with ax.set_ylim(top=...).",
            },
          ],
          related: [
            { name: "ax.set_xlabel / ax.set_ylabel", relation: "the two axis labels — the other two sentences a chart owes its reader" },
            { name: "fig.suptitle", relation: "figure-level headline above every panel; the panel titles answer to it" },
            { name: "ax.text", relation: "free-form text anywhere in data or axes coordinates (mp-14)" },
          ],
          applications: [
            "Report and dashboard figures where the headline IS the takeaway",
            "Multi-panel figures: one finding per panel, one scope statement as suptitle",
            "Exploratory notebooks: future-you is the stranger the title is for",
          ],
          notes: "In matplotlib 3.8.4, loc only accepts 'left', 'center', 'right' — an invalid value raises ValueError listing the valid ones.",
        },
        {
          kind: "plotDoc",
          name: "ax.legend",
          purpose: "Identify which drawn thing is which — the chart's cast list, built from label= names.",
          signature: "ax.legend(*args, **kwargs)",
          purposeDetail:
            "The legend collects the labels of the artists you drew (lines, scatter collections, bar patches) and lays them out with small style previews called handles. Because it reads labels at call time, ax.legend() is a one-word call when every series was labeled at draw time — and it stays correct when you reorder or delete series, because the legend follows the artists, not a hand-written list. Placement is its main science: loc picks a corner, ncols spreads entries horizontally, and bbox_to_anchor can hang the legend outside the axes entirely.",
          params: [
            { name: "loc", type: "str or (x, y)", description: "Where the legend goes: 'best' (default, avoids data where it can), 'upper left', 'lower right', 'center', ... or a 2-tuple of axes-fraction coordinates.", example: "loc='upper left'" },
            { name: "ncols", type: "int", description: "Lay entries out in this many columns — the wide-and-flat option for long strips of series. (ncol before 3.7.)", example: "ncols=2" },
            { name: "title", type: "str", description: "A heading for the legend itself, e.g. the name of the encoded variable.", example: "title='product'" },
            { name: "frameon", type: "bool", description: "Draw the background box or not. frameon=False looks lighter on clean charts.", example: "frameon=False" },
            { name: "fontsize", type: "float or str", description: "Entry text size — usually a notch below your axis labels.", example: "fontsize=9" },
            { name: "bbox_to_anchor", type: "(x, y[, w, h])", description: "Anchor the legend at this axes-fraction point (possibly outside, > 1 or < 0) — pair with loc to choose which corner of the legend docks there.", example: "bbox_to_anchor=(1.02, 1), loc='upper left'" },
            { name: "handles, labels", type: "lists", description: "Override the collected artists/labels explicitly — the escape hatch for custom entries (mp-31)." },
          ],
          returns: {
            type: "Legend",
            description: "The legend artist (a child of the Axes). get_texts() returns its Text entries; get_frame_on() reports the box.",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]

fig, ax = plt.subplots()
ax.plot(weeks, durian, marker="o", label="durian")
ax.plot(weeks, mango, marker="s", label="mango")
leg = ax.legend(loc="upper left", title="product", frameon=False)

print("entries:", [t.get_text() for t in leg.get_texts()])
print("frame on:", leg.get_frame_on())

# an Axes where NO artist carries a label: the legend comes up empty
_, ax2 = plt.subplots()
ax2.plot(weeks, durian)
empty = ax2.legend()
print("entries without labels:", len(empty.get_texts()))`,
          exampleOutput: `entries: ['durian', 'mango']
frame on: False
entries without labels: 0`,
          commonMistakes: [
            {
              mistake: "Calling ax.legend() when no artist has label=",
              why: "The legend collects labels at call time; with none, you get an empty box and a stderr warning ('No artists with labels found...'). It is not an error, so it ships silently.",
              fix: "Give every series label='name' at draw time, then call ax.legend() — the pattern every later lesson uses.",
            },
            {
              mistake: "ax.legend(['a', 'b']) after drawing unnamed series",
              why: "The list form assigns names by position to whatever was drawn; reorder or remove one plot call and the legend silently lies.",
              fix: "label= on each artist. The list form is for custom handle lists only (mp-31).",
            },
            {
              mistake: "Legend covering the data because 'best' could not help",
              why: "'best' avoids artists where it can, but a full chart has no free corner; the legend then sits on your data.",
              fix: "Move it (loc=...), spread it (ncols=2), shrink it (fontsize=9, frameon=False), or place it outside with bbox_to_anchor.",
            },
          ],
          related: [
            { name: "label= (plot kwarg)", relation: "the input side of the legend — set on each artist at draw time" },
            { name: "fig.legend", relation: "one legend for a whole multi-panel figure, anchored to figure coordinates" },
            { name: "ax.set_title", relation: "the headline above; the legend is the cast list below it" },
          ],
          applications: [
            "Any chart with two or more series — the moment identity is ambiguous",
            "Side-by-side comparison panels sharing one legend at figure level",
            "Publication figures: legend outside the data area so it never masks points",
          ],
          notes: "In the browser playground the figure is saved with bbox_inches='tight', so a legend anchored outside the axes is never cropped.",
        },
        {
          kind: "plotDoc",
          name: "fig.suptitle",
          purpose: "Write the one headline that spans every panel of a multi-panel figure.",
          signature: "fig.suptitle(t, **kwargs)",
          purposeDetail:
            "When a figure carries several Axes, each panel title states its own finding, and the suptitle states the scope they share: 'Durian Delight — one week, four questions'. It is a Text artist owned by the Figure (not any Axes), horizontally centered on the figure by default at y = 0.98 — near the very top. In this course it appears in every multi-panel figure from Part E onward; here you meet it because a two-panel chart makes the title/suptitle split visible.",
          params: [
            { name: "t", type: "str", required: true, description: "The figure-level headline: scope, period, dataset — the frame around the panel findings.", example: "fig.suptitle('Durian Delight — six weeks of orders')" },
            { name: "y", type: "float", description: "Vertical position in figure-fraction units; default 0.98. Lower it slightly when panel titles crowd.", example: "y=0.95" },
            { name: "**kwargs", type: "Text properties", description: "fontsize, fontweight, color and the rest of the Text vocabulary (mp-14).", example: "fontsize=14, fontweight='bold'" },
          ],
          returns: {
            type: "Text",
            description: "The suptitle artist, owned by the Figure. One figure has one suptitle; a second call replaces the text.",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(9, 3.5))
ax1.plot(weeks, durian, marker="o", color="#0f766e")
ax1.set_title("durian", loc="left")
ax2.plot(weeks, mango, marker="s", color="#b45309")
ax2.set_title("mango", loc="left")

st = fig.suptitle("Durian Delight — six weeks of orders", y=0.98)

print("suptitle:", st.get_text())
print("position (figure fraction):", st.get_position())
print("panel titles:", [ax.get_title(loc="left") for ax in (ax1, ax2)])`,
          exampleOutput: `suptitle: Durian Delight — six weeks of orders
position (figure fraction): (0.5, 0.98)
panel titles: ['durian', 'mango']`,
          commonMistakes: [
            {
              mistake: "Using suptitle as the only title of a single-panel figure",
              why: "For one Axes, ax.set_title is the right home; the suptitle floats relative to the whole figure and ignores the axes position.",
              fix: "Single panel: ax.set_title. Several panels: suptitle for scope + one set_title per panel for findings.",
            },
            {
              mistake: "Suptitle overlapping the first row of panel titles",
              why: "Both draw near the top: suptitle at y~0.98 in figure fraction, panel titles just above their axes.",
              fix: "Lower the suptitle slightly (y=0.92) or add figure top spacing — or let the layout engine place it (Part E).",
            },
          ],
          related: [
            { name: "ax.set_title", relation: "panel-level findings; suptitle is the figure-level scope above them" },
            { name: "fig.text", relation: "raw figure-coordinate text — suptitle is the centered, y-positioned convenience built on it" },
          ],
          applications: [
            "Dashboards and report figures: one scope statement over many panels",
            "Comparison grids: 'four bin counts, one dataset' over a row of histograms",
            "Printed reports where the figure is cited as one unit",
          ],
        },
        {
          kind: "heading",
          text: "Reading your labels back — they are just artists",
        },
        {
          kind: "text",
          text: "Everything you just set is stored on the objects, which means your code can **verify** its own chart. `ax.get_title(loc=...)`, `ax.get_xlabel()` and `ax.get_ylabel()` return the strings; a legend's entries live in `leg.get_texts()`. One read-back subtlety that will otherwise bite you: an Axes keeps THREE title slots (center, left, right), and `get_title()` reads the CENTER one by default — so after `set_title(..., loc='left')` you must read `get_title(loc='left')`, or capture the artist `set_title` returns and ask IT. Automated checks like these are how the exercises in this course grade your work — and how professionals test figures in continuous integration (mp-71).",
        },
        {
          kind: "code",
          title: "A fully labeled chart, verified from the outside",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]

fig, ax = plt.subplots()
ax.plot(weeks, durian, marker="o", label="durian")
ax.plot(weeks, mango, marker="s", label="mango")
ax.set_title("Durian leads mango in every week", loc="left")
ax.set_xlabel("Week")
ax.set_ylabel("Orders (count per week)")
leg = ax.legend(frameon=False)

# the stranger test, as code
checks = {
    "title non-empty": bool(ax.get_title(loc="left")),
    "xlabel non-empty": bool(ax.get_xlabel()),
    "ylabel non-empty": bool(ax.get_ylabel()),
    "legend entries": [t.get_text() for t in leg.get_texts()],
}
for name, value in checks.items():
    print(f"{name:18} -> {value}")`,
          output: `title non-empty    -> True
xlabel non-empty   -> True
ylabel non-empty   -> True
legend entries     -> ['durian', 'mango']`,
          explain: [
            "The four checks are exactly the stranger test: headline present, both axes named, series identified.",
            "bool('') is False, so empty strings fail loudly in the printed report — a five-second audit you can paste into any figure script.",
            "The legend entries come from the artists' label= values, collected when ax.legend() ran.",
          ],
        },
        {
          kind: "heading",
          text: "Two demo figures: the title stack, and the legend outside",
        },
        {
          kind: "plotDemo",
          title: "The full title stack on one figure",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]
pineapple = [60, 58, 71, 66, 74, 69]

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 3.8))

ax1.plot(weeks, durian, marker="o", label="durian")
ax1.plot(weeks, mango, marker="s", label="mango")
ax1.set_title("Orders, week by week", loc="left")
ax1.set_xlabel("Week")
ax1.set_ylabel("Orders (count per week)")
ax1.legend(loc="upper left", frameon=False, fontsize=9)

ax2.plot(weeks, pineapple, marker="^", color="#4338ca")
ax2.set_title("Pineapple holds steady around 66",
              loc="left", fontsize=12)
ax2.set_xlabel("Week")
ax2.set_ylabel("Orders (count per week)")

fig.suptitle("Durian Delight — six weeks of orders", y=0.99,
             fontsize=13, fontweight="bold")

print("panel titles:", [ax.get_title(loc="left") for ax in (ax1, ax2)])`,
          figureNote:
            "Read the type from the top down: the bold suptitle states the scope (which stand, which weeks); each panel title states that panel's finding, left-aligned with its axes; the axis labels carry the units ('count per week'). The legend in the left panel is frameless and small so the data stays the loudest thing in its panel.",
          caption: "One scope statement, two findings, four labeled axes: the complete title stack.",
        },
        {
          kind: "plotDemo",
          title: "A legend parked outside the data",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
durian = [342, 297, 214, 168]
mango = [301, 288, 232, 191]
pineapple = [178, 190, 152, 139]

fig, ax = plt.subplots(figsize=(7.5, 4))
x = range(len(cities))
w = 0.27
ax.bar([i - w for i in x], durian, w, label="durian")
ax.bar(list(x), mango, w, label="mango")
ax.bar([i + w for i in x], pineapple, w, label="pineapple")
ax.set_xticks(list(x))
ax.set_xticklabels(cities)
ax.set_ylabel("Orders (count, six-week total)")
ax.set_title("Colombo leads every product in every city", loc="left")

# the whole point of this demo: the legend hangs outside
ax.legend(bbox_to_anchor=(1.02, 1), loc="upper left",
          frameon=False, title="product")

print("legend entries:", [t.get_text() for t in ax.legend_.get_texts()])
print("legend title:", ax.legend_.get_title().get_text())`,
          figureNote:
            "Three series across four cities leaves no empty corner for a legend — so it docks to the RIGHT of the axes, at bbox_to_anchor=(1.02, 1) with loc='upper left'. Its top aligns with the axes top and it claims none of the data space. The title-styled legend heading 'product' names the variable the colors encode. This is the standard escape when loc='best' has nothing left to choose.",
          caption: "bbox_to_anchor=(1.02, 1) + loc='upper left': the outside legend. The browser saves with tight bounding box, so it is never cropped.",
        },
        {
          kind: "tryIt",
          title: "Label a chart until it passes the stranger test",
          task: "The starter draws two honest lines with NO titles, labels or legend. Add: a finding-style title (left-aligned), both axis labels with units, labels on both series and a frameless legend, then run and read the printed audit — make every line of it true.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]

fig, ax = plt.subplots()
ax.plot(weeks, durian, marker="o")
ax.plot(weeks, mango, marker="s")

# TODO 1: a finding-style title, loc="left"
# TODO 2: ax.set_xlabel and ax.set_ylabel, with units
# TODO 3: label= on both plot calls, then ax.legend(frameon=False)

# the audit — make every check pass
print("title:", repr(ax.get_title(loc="left")))
print("xlabel:", repr(ax.get_xlabel()))
print("ylabel:", repr(ax.get_ylabel()))
print("legend entries:",
      [t.get_text() for t in ax.legend_.get_texts()] if ax.get_legend() else None)
`,
        },
        {
          kind: "callout",
          tone: "tip",
          title: "Titles state findings — the discipline from mp-01, now in code",
          text: "In mp-01 you learned to ask 'what should the reader SEE?' before drawing. The title is that answer, written down. A useful drill: write the title FIRST, then build the chart that earns it. If the finished chart does not support the title, one of them is wrong — and it is usually the chart.",
        },
        {
          kind: "text",
          text: "One naming subtlety before moving on: `ax.legend_` (with an underscore) is the legend artist that already exists on the Axes after `ax.legend()` was called, while `ax.legend()` (a call) creates it. You saw both in the outside-legend demo. Matplotlib uses this trailing-underscore convention for every auto-created artist (`ax.title_` no — the title is `ax.title` without one; legends are the notable underscore case).",
        },
      ],
      terms: [
        {
          term: "title",
          definition: "The Axes-owned headline text above the plot area. Convention in this course: it states the finding, not the chart type.",
        },
        {
          term: "axis label",
          definition: "The Text along each axis naming the variable AND its unit — 'Orders (count per week)'. Set with ax.set_xlabel / ax.set_ylabel.",
        },
        {
          term: "legend",
          definition: "The cast list: small style previews (handles) beside series names, collected from label= at ax.legend() call time.",
        },
        {
          term: "suptitle",
          definition: "The Figure-owned headline spanning all panels of a multi-panel figure; states the shared scope, while each panel title states its own finding.",
        },
        {
          term: "handle",
          definition: "The tiny line/marker/patch preview beside each legend entry — the visual key that maps a name to the artist's style.",
        },
      ],
      mistakes: [
        {
          mistake: "Calling ax.legend() with no labeled artists",
          why: "Legends are built from label= values collected at call time; with none you get an empty legend and only a stderr warning — easy to ship by accident.",
          fix: "Write label='name' on every series at draw time, then call ax.legend(). Verify with len(leg.get_texts()).",
        },
        {
          mistake: "Axis labels without units",
          why: "'Orders' could be per week, per day or a six-week total; the number's meaning depends on the unit, and the reader cannot guess it.",
          fix: "Make the unit part of the label string: 'Orders (count per week)', 'Price ($)', 'Delivery time (minutes)'.",
        },
        {
          mistake: "Naming the chart type as the title",
          why: "'Bar chart of sales' duplicates what the reader's eyes already report; the title's job is the conclusion the chart supports.",
          fix: "State the finding: 'Colombo leads every product in every city'. Chart type belongs in comments and captions.",
        },
      ],
      takeaways: [
        "A chart owes its reader three sentences: a finding-style title, axis labels with units, and — with multiple series — a legend.",
        "label= at draw time, ax.legend() at the end: legends that follow the artists stay correct when the code changes.",
        "Legends have a full placement vocabulary: loc corners, ncols strips, and bbox_to_anchor to dock outside the data entirely.",
        "get_title(loc=...) — with the loc you set — get_xlabel() and leg.get_texts() turn the stranger test into code; five seconds of checks that catch unlabeled figures (get_title() alone reads the center slot and misses left-aligned titles).",
        "suptitle is for multi-panel scope; ax.set_title is for a panel's finding. One figure, one suptitle.",
      ],
      quiz: [
        {
          id: "mp-09-q1",
          prompt: "You call ax.legend() and get an empty box (plus a warning on stderr). What happened?",
          options: [
            {
              text: "No artist was given a label=, so the legend had nothing to collect",
              correct: true,
              feedback: "Correct — legends are built from labels collected at call time. label= first, legend() second.",
            },
            {
              text: "matplotlib needs legend(labels=[...]) to know the series names",
              correct: false,
              feedback: "The list form exists but assigns names by position — brittle. label= is the maintainable path.",
            },
            {
              text: "The legend must be created before the plot calls",
              correct: false,
              feedback: "Order is the reverse: artists first (with labels), then ax.legend() reads them.",
            },
            {
              text: "The figure is too small for a legend",
              correct: false,
              feedback: "Size never empties a legend; only missing labels do.",
            },
          ],
          explanation: "ax.legend() collects label= values from drawn artists. No labels, no entries — and only a stderr warning tells you.",
        },
        {
          id: "mp-09-q2",
          prompt: "Which title follows this course's convention?",
          options: [
            {
              text: "matplotlib output",
              correct: false,
              feedback: "Names the tool. The reader cares about the data, not the library.",
            },
            {
              text: "Line chart of weekly orders",
              correct: false,
              feedback: "Names the machinery; the reader can see the line. Says nothing about the data.",
            },
            {
              text: "Figure 3",
              correct: false,
              feedback: "A number is a reference, not a finding; fine as a caption prefix, not as the headline.",
            },
            {
              text: "Durian orders grew every week but one",
              correct: true,
              feedback: "Yes — it states the finding the chart supports, which is the title's whole job.",
            },
          ],
          explanation: "Titles state findings; chart types, figure numbers and tool names belong elsewhere.",
        },
        {
          id: "mp-09-q3",
          prompt: "A legend keeps sitting on top of your dense scatter. Which change does NOT help?",
          options: [
            {
              text: "ax.legend(frameon=False) so overlapped points stay visible",
              correct: false,
              feedback: "It helps readability when overlap is unavoidable — but it does not remove the overlap itself.",
            },
            {
              text: "ax.legend(bbox_to_anchor=(1.02, 1), loc='upper left') to move it outside",
              correct: false,
              feedback: "This parks the legend beside the axes — the standard fix for a full chart.",
            },
            {
              text: "ax.legend(ncols=2, fontsize=9) to make it wide, flat and smaller",
              correct: false,
              feedback: "A compact two-column legend often fits a corner a tall one cannot.",
            },
            {
              text: "Increasing the marker size of the scatter points",
              correct: true,
              feedback: "Right — bigger markers make the collision worse, not better. Every other option moves or shrinks the legend.",
            },
          ],
          explanation: "Placement (bbox_to_anchor, loc), spreading (ncols) and shrinking (fontsize) are the levers; the data's size is not.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-10
    {
      slug: "mp-10",
      title: "Axis Limits, Scales and Ticks",
      minutes: 35,
      summary:
        "The axes are the chart's ruler: set_xlim owns the window, set_xscale bends it (linear to log), and set_xticks plus tick_params decide exactly which marks and labels the reader measures with. Every one is a lever on meaning — and each has a classic way to mislead.",
      kind: "coding",
      objectives: [
        "Set axis limits deliberately — to pad a crowded series, to zoom into detail, and to keep comparisons honest at a common baseline",
        "Choose linear versus log scale, and explain what a log axis does to exponential data and why zero and negative values are out of bounds",
        "Replace default ticks with meaningful ones — categories, percentages, custom steps — using set_xticks/set_xticklabels and restyle them with tick_params",
        "Read back limits, scale and tick labels from the Axes to verify what the reader will see",
      ],
      why: "Part A said the axes are the chart's ruler; this lesson hands you the ruler. matplotlib starts every axis on autopilot — it scans your data and picks limits and ticks that are usually fine and occasionally a lie. 'Fine' is not the standard once a reader compares two charts, a bar's length to a claim, or a growth curve to the word 'exponential'. Limits decide what is IN the story and what the eye compares; the scale decides how distances map to values; the ticks decide what the reader can actually measure. Three levers, three classic failures — the truncated bar chart that exaggerates a difference, the log axis fed a zero it cannot show, and the label-free bare numbers that force mental arithmetic on every tick.",
      blocks: [
        {
          kind: "text",
          text: "Every Axes owns two **axes** objects — `ax.xaxis` and `ax.yaxis` — and each runs on autopilot until you say otherwise. Autopilot has three parts, and you will meet them all in this lesson: **limits** (the window of values shown — `get_xlim()` on a fresh chart shows what autopilot chose), the **scale** (how value maps to distance — linear by default, bendable to log), and **ticks** (the marked values along the axis, with their labels). The power of this lesson: none of these three is cosmetic. Each one changes what the reader believes.",
        },
        {
          kind: "heading",
          text: "Limits: you own the window",
        },
        {
          kind: "visual",
          title: "One dataset, three windows, three stories",
          ascii: `  AUTOSCALE (window follows data)    PADDED (space for context)    ZOOMED (detail inside)
   232 |            __-o               250 |         __-o          240 |       o
   205 |         o-/                   200 |      o--/             205 |    o-/
   180 |      o-                       150 |   o-/                 180 | o-/
   145 |   o                           100 | o
   120 | o-                             50 |                        (reads: where exactly
       +--1-2-3-4-5-6                   +--1-2-3-4-5-6           does the jump happen?)`,
          caption: "Same data, different windows. Autoscale is a guess; padding adds context; zooming adds detail.",
        },
        {
          kind: "plotDoc",
          name: "ax.set_xlim",
          purpose: "Take manual control of the horizontal window — what the reader sees, from left edge to right edge.",
          signature: "ax.set_xlim(left=None, right=None, *, emit=True, auto=False, xmin=None, xmax=None)",
          purposeDetail:
            "Autoscaling fits the data snugly into the window; set_xlim overrides it. Passing both bounds sets the window; passing None for one keeps that side automatic — set_xlim(0, None) pins the left edge at zero and lets the top float. The call takes effect immediately and returns the actual (left, right) tuple chosen, so you can read it back in the same line. The vertical twin is ax.set_ylim, with identical semantics.",
          params: [
            { name: "left, right", type: "float or None", required: true, description: "Window bounds in DATA units. None keeps that side autoscaled. Order is free: set_xlim(5, 1) reverses the axis to run right-to-left.", example: "ax.set_xlim(0, 8)" },
            { name: "xmin, xmax", type: "float", description: "Keyword-only alternative spellings of the same bounds — use one style, not both in one call.", example: "xmin=0, xmax=8" },
            { name: "emit", type: "bool", description: "Whether observers are notified of the change; leave True unless you know you need otherwise." },
            { name: "auto", type: "bool", description: "Re-enable autoscaling after setting. Rare; the normal way back to autopilot is ax.autoscale() or relim()." },
          ],
          returns: {
            type: "(float, float)",
            description: "The limits actually in force after the call — the ground truth for 'what window did I get?'.",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]

fig, ax = plt.subplots()
ax.plot(weeks, durian, marker="o")
print("autopilot limits:", ax.get_xlim())

ax.set_xlim(0.5, 6.5)     # pad: markers get breathing room at the edges
print("after padding:  ", ax.get_xlim())

ax.set_ylim(0, None)      # pin the bar-line baseline, float the top
print("after ylim(0,None):", ax.get_ylim())`,
          exampleOutput: `autopilot limits: (np.float64(0.75), np.float64(6.25))
after padding:   (np.float64(0.5), np.float64(6.5))
after ylim(0,None): (np.float64(0.0), np.float64(237.6))`,
          commonMistakes: [
            {
              mistake: "Setting tight limits that clip the marker at the edge",
              why: "A marker at week 6 with the window ending exactly at 6 has its right half cut off — the reader sees a half-moon and wonders.",
              fix: "Pad a little beyond the data: set_xlim(0.5, 6.5) for six weekly points, or ax.margins(x=0.05).",
            },
            {
              mistake: "Comparing bar charts that use different y windows",
              why: "A bar's length is read against the window; two charts with different bottoms compare lengths that mean different things.",
              fix: "For compared bar charts, set_ylim(0, same_top) on every panel — the zero-baseline law from mp-07 enforced in code.",
            },
            {
              mistake: "Believing set_xlim alone re-anchors the data",
              why: "Limits change the VIEW, never the data. Zooming out leaves the line unchanged; nothing redraws because nothing moved.",
              fix: "That is the point: limits are the window. To change what is drawn, change the data you pass.",
            },
          ],
          related: [
            { name: "ax.set_ylim", relation: "the vertical twin, identical semantics" },
            { name: "ax.margins", relation: "pad by a FRACTION of the data range instead of absolute values" },
            { name: "ax.autoscale", relation: "hand the axis back to autopilot after manual limits" },
            { name: "ax.axis", relation: "quick access to all four limits at once: ax.axis([0, 7, 0, 260])" },
          ],
          applications: [
            "Padding line charts so edge markers are not clipped",
            "Locking compared panels to identical windows (sharex/sharey or matching limits)",
            "Reversed axes (set_xlim(2024, 1990)) for time running backwards in history charts",
          ],
        },
        {
          kind: "heading",
          text: "Scales: linear and log",
        },
        {
          kind: "text",
          text: "The default **linear scale** spends equal screen distance on equal value steps: 100 to 200 occupies the same space as 500 to 600. The **log scale** spends equal distance on equal RATIOS: 10 to 100 occupies the same space as 100 to 1000. One sentence captures when that matters: linear axes answer 'what changed by how much?'; log axes answer 'what changed by what factor?'. Exponential growth — anything multiplying by a constant each period — is a rocket on linear axes and a straight line on log axes, and the slope of that line IS the growth rate.",
        },
        {
          kind: "plotDoc",
          name: "ax.set_xscale",
          purpose: "Bend an axis: switch how values map to distance — 'linear' (default), 'log', and friends.",
          signature: "ax.set_xscale(value, **kwargs)",
          purposeDetail:
            "The scale is the axis's coordinate engine. 'linear' is arithmetic; 'log' makes equal distances equal ratios, and its ticks renumber themselves into decade steps (1, 10, 100, ...) with minor ticks at 2-9 inside each decade. Two domain rules follow: log cannot show zero (no finite log exists) or negatives (undefined for real logs) — matplotlib silently masks those values at draw time rather than crashing, which is why an all-invisible chart on a log axis is a real beginner report. The vertical twin is ax.set_yscale; ax.get_yscale() reads the current choice back.",
          params: [
            { name: "value", type: "str", required: true, description: "'linear' (default), 'log', 'symlog' (log both sides of zero), 'logit' (probabilities 0-1), 'function' (custom transform).", example: "ax.set_yscale('log')" },
            { name: "**kwargs", type: "scale-specific", description: "Per-scale options, e.g. base=10 (default) for log, or linthresh for symlog's linear region." },
          ],
          returns: {
            type: "None",
            description: "Mutates the axis in place; read the choice back with ax.get_xscale() / ax.get_yscale().",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, ax = plt.subplots()
ax.plot([1, 2, 3], [1, 4, 9])          # a plain quadratic

ax.set_yscale("log")
print("scale now:", ax.get_yscale())

# the domain rule, demonstrated: 0 and negatives are MASKED, not errors
fig2, ax2 = plt.subplots()
ax2.plot([-3, 0, 3, 30], [1, 2, 3, 4], marker="o")
ax2.set_xscale("log")
import io
ax2.figure.savefig(io.BytesIO(), format="png")
print("limits on log:", ax2.get_xlim(), "  <- starts at ~0.03: -3 and 0 were masked")`,
          exampleOutput: `scale now: log
limits on log: (np.float64(2.6737528144012366), np.float64(33.6605536290589))   <- starts at ~0.03: -3 and 0 were masked`,
          commonMistakes: [
            {
              mistake: "Log axis with zeros in the data",
              why: "log(0) is undefined; matplotlib masks such points at draw time. A line vanishes or a bar disappears — and no exception tells you why.",
              fix: "Shift the data into the positive domain (e.g. value + 1 for counts), or use symlog for data spanning zero.",
            },
            {
              mistake: "Using log to make a small difference look dramatic",
              why: "Log compresses large values and stretches small ones; a flat-looking linear gap can look steep on log if the small end moved. The scale choice changes the story.",
              fix: "Choose the scale for the QUESTION (ratios vs differences) and say which you used in the caption.",
            },
            {
              mistake: "Reading equal visual gaps as equal value gaps on log",
              why: "On log axes the visual step 10 to 100 equals 100 to 1000 — a factor of 10 each — though the value gaps differ by 90 versus 900.",
              fix: "Read log charts by RATIOS: 'grew 10x per decade', never 'grew by 90 units per step'.",
            },
          ],
          related: [
            { name: "ax.set_yscale", relation: "the vertical twin — the one you will use most (growth curves, size distributions)" },
            { name: "ax.set_xscale('symlog')", relation: "log behavior with a linear window around zero" },
            { name: "ax.get_yscale", relation: "read the current scale back — the scale version of get_xlim" },
          ],
          applications: [
            "Compound growth: revenue, followers, cases — straight lines on log reveal constant rates",
            "Size distributions spanning decades: city populations, file sizes, gene expression",
            "Learning curves in machine learning: loss improving by orders of magnitude",
          ],
        },
        {
          kind: "plotViz",
          title: "Feel the ruler change: linear versus log",
          caption:
            "Drag the same data through both scales. On linear, the distance 1-to-10 equals 10-to-100. On log, every tenfold step takes the same screen space — watch the tick labels renumber into decades as the transform changes.",
          mode: "scale",
          dataRange: { lo: 1, hi: 10000 },
        },
        {
          kind: "code",
          title: "Exponential growth: rocket versus straight line",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

# a stand doubling its orders every week: 30, 60, 120, 240, 480, 960
weeks = [1, 2, 3, 4, 5, 6]
doubling = [30 * 2 ** (w - 1) for w in weeks]

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(9.5, 3.6))

ax1.plot(weeks, doubling, marker="o")
ax1.set_title("Linear: the doubling rocket", loc="left")
ax1.set_xlabel("Week")
ax1.set_ylabel("Orders (count per week)")

ax2.plot(weeks, doubling, marker="o")
ax2.set_yscale("log")
ax2.set_title("Log: constant rate is a straight line", loc="left")
ax2.set_xlabel("Week")

print("ratios per week:", [round(b / a, 2) for a, b in zip(doubling, doubling[1:])])
print("yscale:", ax2.get_yscale())`,
          output: `ratios per week: [2.0, 2.0, 2.0, 2.0, 2.0]
yscale: log`,
          explain: [
            "The data doubles every week — every ratio in the printed list is 2.0.",
            "Left: each week needs twice the vertical room the last one used; the eye sees only the last two weeks.",
            "Right: the SAME data on a log y axis is a straight line — the visual signature of 'constant factor per step'.",
            "Neither chart is wrong; they answer different questions. Say which you drew.",
          ],
        },
        {
          kind: "heading",
          text: "Ticks: the marks on the ruler",
        },
        {
          kind: "text",
          text: "Ticks are the values the axis marks and labels; the reader measures with THEM, not with your data points. Autopilot picks round numbers, which suits continuous data — but two situations demand manual ticks. First, **categories drawn by position**: bar charts at positions 0, 1, 2, 3 need their tick labels renamed to the categories, or the reader sees 0-3 with no meaning attached. Second, **domain vocabulary**: prices read better as '$3.00', shares as percentages, months as names. The pairing `set_xticks(values)` + `set_xticklabels(labels)` replaces both the positions and the words.",
        },
        {
          kind: "plotDoc",
          name: "ax.set_xticks",
          purpose: "Decide exactly which values the axis marks — and optionally rename every label.",
          signature: "ax.set_xticks(ticks, labels=None, *, minor=False, **kwargs)",
          purposeDetail:
            "Ticks come in two ranks: MAJOR ticks (the labeled ones) and minor ticks (smaller unlabeled guides; ask for them with minor=True). Calling set_xticks switches the axis from autopilot locators to a FIXED set — whatever you pass is everything the reader sees, so a forgotten value is a silent omission. The two-call pattern set_xticks(values) then set_xticklabels(names) is the standard way to label categorical positions or rewrite numeric labels; in 3.8.4 calling set_xticklabels WITHOUT set_xticks first raises a warning telling you to fix the ticks yourself.",
          params: [
            { name: "ticks", type: "array-like of float", required: true, description: "The positions to mark, in data units. Empty list clears all major ticks.", example: "ax.set_xticks([0, 1, 2, 3])" },
            { name: "labels", type: "array-like of str", description: "Replacement labels, one per tick, same length. None keeps the numbers.", example: "labels=['Mon', 'Tue', 'Wed', 'Thu']" },
            { name: "minor", type: "bool", description: "True sets the minor (unlabeled by default) tick rank instead of major.", example: "minor=True" },
            { name: "**kwargs", type: "Text properties", description: "Passed to each tick label: fontsize, rotation, color, fontweight, ...", example: "fontsize=9, rotation=30" },
          ],
          returns: {
            type: "list of Tick",
            description: "The Tick objects created. Read the visible labels back any time with [t.get_text() for t in ax.get_xticklabels()].",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
totals = [1021, 912, 634, 498]

fig, ax = plt.subplots()
ax.bar(range(4), totals)          # bars at positions 0, 1, 2, 3
ax.set_xticks(range(4))           # mark exactly those positions...
ax.set_xticklabels(cities)        # ...and NAME them

print("positions:", ax.get_xticks())
print("labels:   ", [t.get_text() for t in ax.get_xticklabels()])`,
          exampleOutput: `positions: [0 1 2 3]
labels:    ['Colombo', 'Kandy', 'Galle', 'Jaffna']`,
          commonMistakes: [
            {
              mistake: "set_xticklabels(names) without set_xticks first",
              why: "The labels attach to whatever ticks autopilot happens to have chosen; with a floating tick count the mapping is unreliable. Matplotlib 3.8.4 warns: 'set_ticklabels() should only be used with a fixed number of ticks, i.e. after set_ticks()'.",
              fix: "Always the pair: ax.set_xticks(values) then ax.set_xticklabels(names), same length.",
            },
            {
              mistake: "Forgetting the tick marks entirely on categorical charts",
              why: "Bars at 0-3 with numeric-only ticks force the reader to count bars and remember the order — the axis measures nothing meaningful.",
              fix: "set_xticks(range(len(names))) + set_xticklabels(names). If you drew bars from string labels directly, matplotlib does this for you.",
            },
            {
              mistake: "Manual ticks that drop an important value",
              why: "Fixed ticks REPLACE autopilot completely; a list missing the data's peak leaves the peak unmeasured.",
              fix: "List every value the reader needs, including the extremes of the data range.",
            },
          ],
          related: [
            { name: "ax.set_xticklabels", relation: "renames the ticks set by set_xticks; never use it alone" },
            { name: "ax.tick_params", relation: "restyles ticks (sizes, colors, rotation) without moving them" },
            { name: "matplotlib.ticker", relation: "the locator/formatter system — programmatic tick rules for when manual lists do not scale (mp-47)" },
          ],
          applications: [
            "Categorical bars: position-to-name mapping",
            "Domain-native numbers: '$3.00', '12%', 'Mar'",
            "Decluttering dense axes: show every 5th week instead of all 26",
          ],
          notes: "Verified on 3.8.4: ax.get_xticks() returns the fixed positions; get_xticklabels() their Text objects. The set_xticklabels-alone warning appears once on stderr.",
        },
        {
          kind: "plotDoc",
          name: "ax.tick_params",
          purpose: "Restyle every tick at once — sizes, colors, rotation, label size — without moving a single tick.",
          signature: "ax.tick_params(axis='both', **kwargs)",
          purposeDetail:
            "Where set_xticks chooses WHICH values get ticks, tick_params styles what ticks look like: the tick marks themselves (length, width, color) and their labels (labelsize, labelcolor, rotation). One call can cover both axes (axis='both'), just x, just y, or the minor rank (which='minor'). This is the tool for the quiet furniture decisions — a label one notch smaller than your axis labels, gray ticks that do not shout — that separate a styled chart from a default one.",
          params: [
            { name: "axis", type: "'both' | 'x' | 'y'", description: "Which axis (or both) to restyle. Default 'both'.", example: "axis='x'" },
            { name: "which", type: "'major' | 'minor' | 'both'", description: "Which tick rank. Default 'major'." },
            { name: "labelsize", type: "float or str", description: "Tick LABEL font size in points (or a size word like 'small'). The single most-used option.", example: "labelsize=9" },
            { name: "labelcolor", type: "color", description: "Tick label color — gray reads as secondary information.", example: "labelcolor='#555555'" },
            { name: "rotation", type: "float", description: "Rotate labels in degrees; 45 handles long category names that would collide.", example: "rotation=45" },
            { name: "length, width", type: "float", description: "Tick MARK length and width in points. length=0 removes marks while keeping labels." },
          ],
          returns: {
            type: "None",
            description: "Applies in place. Verify with [t.get_fontsize() for t in ax.get_xticklabels()].",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, ax = plt.subplots()
ax.plot([1, 2, 3], [4, 5, 6])

ax.tick_params(axis="both", labelsize=9, labelcolor="#555555", length=3)

print("tick label sizes:", sorted({t.get_fontsize() for t in ax.get_xticklabels()}))
print("tick label color:", ax.get_xticklabels()[0].get_color())`,
          exampleOutput: `tick label sizes: [9.0]
tick label color: #555555`,
          commonMistakes: [
            {
              mistake: "Rotating labels with tick_params but then wondering why they collide on the right",
              why: "rotation=45 pivots around the tick; long labels can overrun the figure edge or the neighboring panel.",
              fix: "Rotate AND right-align: for x ticks add ha='right' via the rotation_mode, or shorten the labels.",
            },
            {
              mistake: "tick_params(labelsize=9) expected to also resize titles and axis labels",
              why: "tick_params touches tick labels only. Titles and axis labels are separate Text artists with their own sizes (mp-14).",
              fix: "Set those where you create them: ax.set_title(..., fontsize=13), ax.set_xlabel(..., fontsize=11).",
            },
          ],
          related: [
            { name: "ax.set_xticks", relation: "decides WHERE ticks go; tick_params decides what they look like" },
            { name: "ax.grid", relation: "grid lines follow the tick positions — grid styling is a separate call" },
            { name: "matplotlib.rcParams", relation: "figure-wide tick defaults: rcParams['xtick.labelsize'] and friends (mp-14, Part O)" },
          ],
          applications: [
            "Quieting the furniture: gray, smaller tick labels that defer to the data",
            "Fitting long category names with rotation",
            "Emphasizing one axis: bigger y labels on the axis that carries the units",
          ],
        },
        {
          kind: "plotDemo",
          title: "Currency ticks on a price chart",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

prices = ["$3.00", "$4.50", "$6.00", "$7.50", "$9.00"]
sales = [510, 480, 300, 210, 150]

fig, ax = plt.subplots(figsize=(7, 4))
ax.bar(range(5), sales, color="#0f766e")
ax.set_xticks(range(5))
ax.set_xticklabels(prices)
ax.set_xlabel("Price per unit")
ax.set_ylabel("Weekly sales (units)")
ax.set_title("Every price cut sold more units", loc="left")

# y ticks in hundreds, so the axis measures in the reader's vocabulary
ax.set_yticks([0, 100, 200, 300, 400, 500])
ax.set_yticklabels(["0", "100", "200", "300", "400", "500"])
ax.tick_params(axis="y", labelsize=9, labelcolor="#555555")

print("x labels:", [t.get_text() for t in ax.get_xticklabels()])
print("y ticks: ", ax.get_yticks())`,
          figureNote:
            "The x axis now speaks the reader's language — '$3.00' instead of position 0 — because set_xticks fixed the positions and set_xticklabels named them. The y axis lists only values the chart actually needs (every 100 units), and tick_params quietly grayed and shrank its labels so the bars stay loud. Compare this to the default 0.0, 0.5, 1.0 ... y ticks matplotlib would have chosen: same data, very different measurability.",
          caption: "set_xticks + set_xticklabels + tick_params: the full tick toolkit in one chart.",
        },
        {
          kind: "tryIt",
          title: "Own the window, bend the ruler, rename the ticks",
          task: "Three moves on one chart: pad the x limits so the first and last markers float free of the edges, switch the y axis to log to see the early doubling clearly, and rename the x ticks to 'W1'...'W6'. Print the window, the scale and the labels to verify all three took effect.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
doubling = [30, 60, 120, 240, 480, 960]

fig, ax = plt.subplots()
ax.plot(weeks, doubling, marker="o")

# TODO 1: pad the x window (something like 0.5 to 6.5)
# TODO 2: set the y scale to log
# TODO 3: x ticks at 1..6 named W1..W6

print("xlim:  ", ax.get_xlim())
print("yscale:", ax.get_yscale())
print("xlabels:", [t.get_text() for t in ax.get_xticklabels()])
`,
        },
        {
          kind: "callout",
          tone: "warning",
          title: "The truncated-axis trap",
          text: "Autoscale on a BAR chart picks a window that starts near the smallest bar — which violates the zero-baseline law from mp-07 (bar length encodes value; a cut baseline cuts lengths). Line and scatter charts may zoom freely; bar charts may not. If a bar chart's y window does not start at 0, the chart is lying with geometry.",
        },
        {
          kind: "text",
          text: "One more autopilot fact worth knowing: `ax.get_xticks()` and `ax.get_xlim()` may not agree while the figure has never been drawn — autoscale computes final ticks lazily at draw time. After you save or render (or call `fig.canvas.draw()`), the two agree. In the exercises we always fix limits or ticks manually before reading them back, which sidesteps the question entirely.",
        },
      ],
      terms: [
        {
          term: "limit",
          definition: "The window of values an axis shows: (left, right) or (bottom, top) in data units. Manual limits are the reader's field of view.",
        },
        {
          term: "autoscale",
          definition: "matplotlib's default behavior: scan the data, choose limits and ticks automatically. Convenient, occasionally misleading, always overridable.",
        },
        {
          term: "scale",
          definition: "How values map to screen distance: 'linear' (equal steps equal spaces) or 'log' (equal ratios equal spaces).",
        },
        {
          term: "tick",
          definition: "A marked value on an axis, in two ranks: major (labeled) and minor (smaller, unlabeled). Fixed by set_xticks, styled by tick_params.",
        },
        {
          term: "decade",
          definition: "One tenfold step on a log axis (1 to 10 to 100). Equal screen distance per decade is the log scale's signature.",
        },
      ],
      mistakes: [
        {
          mistake: "Truncating a bar chart's y axis (window not starting at 0)",
          why: "Bar length encodes value against the baseline; a nonzero bottom multiplies every length's meaning and exaggerates differences.",
          fix: "ax.set_ylim(0, ...) on every bar chart; reserve zooming for lines, points and areas.",
        },
        {
          mistake: "Log axis over data containing zero or negatives",
          why: "log(0) and log(negative) are undefined; matplotlib masks such values silently at draw time, so lines or bars simply vanish.",
          fix: "Shift counts by +1, use symlog for signed data, or stay linear and say why.",
        },
        {
          mistake: "set_xticklabels without a preceding set_xticks",
          why: "Labels then attach to autopilot's floating tick positions; 3.8.4 warns 'set_ticklabels() should only be used with a fixed number of ticks'.",
          fix: "Always set positions and names as a pair: set_xticks(values), then set_xticklabels(names).",
        },
      ],
      takeaways: [
        "Limits are the window: set_xlim/set_ylim own what is in frame; None keeps a side automatic; padding protects edge markers from clipping.",
        "Scale is the ruler's shape: linear for 'changed by how much', log for 'changed by what factor'; log needs a strictly positive domain and masks the rest.",
        "Ticks are what the reader measures with: set_xticks + set_xticklabels for names and domain vocabulary, tick_params for size, color and rotation.",
        "Read everything back — get_xlim, get_yscale, get_xticklabels — and your figure script audits itself.",
        "Bar charts must keep a zero baseline even while line charts zoom; the geometry of each chart type sets its own limits law.",
      ],
      quiz: [
        {
          id: "mp-10-q1",
          prompt: "ax.set_ylim(0, None) does what?",
          options: [
            {
              text: "Disables the y axis",
              correct: false,
              feedback: "Hiding an axis is ax.yaxis.set_visible(False); limits only choose the window.",
            },
            {
              text: "Sets both limits to zero",
              correct: false,
              feedback: "That would collapse the window to a point; None is 'automatic', not 'zero'.",
            },
            {
              text: "Pins the bottom at 0 and lets the top stay automatic",
              correct: true,
              feedback: "Exactly — None means 'leave this side to autoscale', so you enforce the zero baseline without guessing the top.",
            },
            {
              text: "Raises an error because None is not a number",
              correct: false,
              feedback: "None is explicitly allowed per side — it is the documented way to keep one bound automatic.",
            },
          ],
          explanation: "set_xlim/set_ylim treat None as 'autoscale this side' — the idiom for enforcing a baseline while keeping the top data-driven.",
        },
        {
          id: "mp-10-q2",
          prompt: "Your weekly counts include a zero, and on a log y axis the whole line disappears. Why?",
          options: [
            {
              text: "Log scale only works with more than ten points",
              correct: false,
              feedback: "Point count is irrelevant; the domain rule is the problem.",
            },
            {
              text: "log(0) is undefined, so matplotlib masks that point at draw time",
              correct: true,
              feedback: "Right — no error, just a silent mask. Shift the data (+1 for counts) or use symlog.",
            },
            {
              text: "The line color matched the background",
              correct: false,
              feedback: "A coincidence you can rule out by checking the same chart on a linear axis — where it draws fine.",
            },
            {
              text: "set_yscale must be called before plotting",
              correct: false,
              feedback: "Scale can be set any time before drawing; order is not the issue.",
            },
          ],
          explanation: "The log domain is strictly positive. Zeros are masked silently — the classic 'my chart vanished' report.",
        },
        {
          id: "mp-10-q3",
          prompt: "Which pair of calls reliably renames bar positions 0-3 to city names?",
          options: [
            {
              text: "ax.set_xticklabels(cities) alone",
              correct: false,
              feedback: "Works only by luck against autopilot's tick count; 3.8.4 explicitly warns against it.",
            },
            {
              text: "ax.set_xticks(range(4)) then ax.set_xticklabels(cities)",
              correct: true,
              feedback: "Correct — fix the positions first, then name them; equal lengths, deterministic mapping.",
            },
            {
              text: "ax.set_xticks(cities)",
              correct: false,
              feedback: "Tick positions are numeric coordinates, not strings — this raises on 3.8.4.",
            },
            {
              text: "ax.tick_params(labels=cities)",
              correct: false,
              feedback: "tick_params styles existing ticks; it has no labels= option to rename them.",
            },
          ],
          explanation: "The two-call pattern — positions, then names — is the documented, warning-free way to label categorical ticks.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-11
    {
      slug: "mp-11",
      title: "Grids, Spines and Reference Lines",
      minutes: 30,
      summary:
        "The furniture of a chart: grids that guide the eye without shouting, spines that frame (or deliberately do not frame) the data, and reference lines that carry the argument — averages, targets, thresholds and zero.",
      kind: "coding",
      objectives: [
        "Turn grids on and off per axis and tick rank, and style them so they support rather than compete with the data",
        "Hide, color and reposition the four spines, including the minimal-chart style and the axis-through-zero style",
        "Draw horizontal and vertical reference lines with axhline/axvline and explain why their xmin/xmax are axes fractions, not data units",
        "Combine all three into the reference-line chart pattern: measure, mark, and label the mark",
      ],
      why: "Between the data and the reader sit three layers of furniture, and each can help or hurt. Gridlines let the eye track a point to an axis value — or they form graph paper that out-shouts the data. The four spines frame the plotting box — or they add ink that carries no information (when did a chart's right edge ever tell you anything?). And reference lines are how a chart ARGUES: 'the average is 166', 'the target is 200', 'we crossed break-even in week 4' — claims that turn a picture into evidence. This lesson teaches all three as deliberate choices, with the two named styles professionals reach for (the minimal chart and the axis-through-zero chart) and the one trap everyone hits once: expecting axhline's xmin/xmax to be data coordinates.",
      blocks: [
        {
          kind: "text",
          text: "Look at a chart the way an interior designer looks at a room. The **data** is the furniture that matters; everything else — gridlines, spines, reference lines — is the lighting and the molding. Good lighting guides your eye where it needs to go and disappears from awareness; bad lighting is the first thing you notice. This lesson is about the three lighting systems of a matplotlib chart, and the design principle behind all three: **every mark must earn its ink**.",
        },
        {
          kind: "heading",
          text: "Grids: scaffolding, not wallpaper",
        },
        {
          kind: "text",
          text: "A **grid** draws light lines across the plot at every tick position, so the eye can travel from a data point to an axis value without leaving the chart. The right amount is 'just enough to measure by'. In practice that means: on only where measurement actually happens (often just the value axis — `axis='y'`), light color or low alpha, thin, and dashed or dotted so the grid reads as a level below the data. matplotlib draws grids BEHIND the data by default (zorder discipline), which is why you can be generous — but only if the grid is quiet.",
        },
        {
          kind: "plotDoc",
          name: "ax.grid",
          purpose: "Toggle and style the gridlines that run across the plot at tick positions.",
          signature: "ax.grid(visible=None, which='major', axis='both', **kwargs)",
          purposeDetail:
            "One call controls the grid on one or both axes and either tick rank, and every Line2D property you pass styles the lines themselves: alpha for quietness, linestyle for a sub-data texture, linewidth for weight, color for tint. The classic settings in this course are grid(True, axis='y', alpha=0.3) — a faint horizontal-only grid under a bar chart — and grid(True, ls=':', lw=0.5) — dotted full grid for scatter work. Because gridlines follow the ticks, changing set_yticks (mp-10) moves the grid with them.",
          params: [
            { name: "visible", type: "bool or None", description: "True shows the grid, False hides it; None toggles. Keyword may be omitted — ax.grid(True) reads naturally.", example: "ax.grid(True)" },
            { name: "which", type: "'major' | 'minor' | 'both'", description: "Which tick rank the lines follow. Minor grids (with minor ticks on) make fine measurement guides for log axes.", example: "which='major'" },
            { name: "axis", type: "'both' | 'x' | 'y'", description: "Draw horizontal lines only (axis='x' follows x ticks, drawing vertical lines), vertical only, or both. For bar charts: axis='y'.", example: "axis='y'" },
            { name: "alpha, color, ls, lw", type: "Line2D properties", description: "The quietness dials: alpha=0.3, ls=':' or '--', lw=0.5-0.8, color='gray'.", example: "alpha=0.3, ls=':'" },
          ],
          returns: {
            type: "None",
            description: "Mutates the Axes. Verify with any(l.get_visible() for l in ax.yaxis.get_gridlines()).",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]

fig, ax = plt.subplots()
ax.plot(weeks, durian, marker="o")

print("gridlines visible before:", any(l.get_visible() for l in ax.yaxis.get_gridlines()))

ax.grid(True, axis="y", alpha=0.3, ls="--", lw=0.7)
print("gridlines visible after: ", any(l.get_visible() for l in ax.yaxis.get_gridlines()))
print("x-axis gridlines visible:", any(l.get_visible() for l in ax.xaxis.get_gridlines()))`,
          exampleOutput: `gridlines visible before: False
gridlines visible after:  True
x-axis gridlines visible: False`,
          commonMistakes: [
            {
              mistake: "Full-strength default grid that competes with thin data lines",
              why: "The default grid color is a mid gray at full alpha; against a 1.5pt line it can read as another data layer.",
              fix: "Quiet it: ax.grid(True, alpha=0.3, ls=':', lw=0.5). The grid should be measurable, not memorable.",
            },
            {
              mistake: "Gridding the category axis of a bar chart",
              why: "Vertical lines between bars guide nothing — bar positions are categories, and the reader never interpolates between them.",
              fix: "axis='y' only: the value axis is where measurement happens.",
            },
            {
              mistake: "Expecting ax.grid() to also draw tick marks or change limits",
              why: "The grid is drawn AT the tick positions; it neither chooses them nor styles the tick labels.",
              fix: "Ticks are mp-10 territory: set_xticks for positions, tick_params for styling.",
            },
          ],
          related: [
            { name: "ax.set_xticks", relation: "chooses where gridlines fall — they follow the ticks" },
            { name: "ax.tick_params", relation: "styles the tick marks/labels themselves, not the grid lines" },
            { name: "ax.set_axisbelow", relation: "zorder control: True (default) keeps the grid behind the data" },
          ],
          applications: [
            "Bar charts: a faint y-only grid replaces the need to label every bar",
            "Scatter charts: dotted both-axis grid makes point-reading possible without a straightedge",
            "Log axes: minor-rank grid gives sub-decade measurement lines",
          ],
        },
        {
          kind: "heading",
          text: "Spines: the four lines that frame your data",
        },
        {
          kind: "text",
          text: "The rectangle around the plot area is not one object — it is four separate **spines**, and `ax.spines` is a dictionary keyed by position: `'left'`, `'right'`, `'top'`, `'bottom'`. Two named styles cover most professional needs. The **minimal chart**: hide top and right (`ax.spines['top'].set_visible(False)` and the same for `'right'`), because those two edges carry no measurement — the ticks live on left and bottom. The **axis-through-zero** chart: additionally move the remaining spines to the zero line (`set_position(('data', 0))`), so the axes sit where the data actually starts — the natural style for charts that cross zero, like temperature or profit.",
        },
        {
          kind: "code",
          title: "The spine system, inspected and restyled",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, ax = plt.subplots()
ax.plot([-2, -1, 0, 1, 2], [4, 1, 0, 1, 4], marker="o")

print("spine keys:", sorted(ax.spines.keys()))
print("all visible by default:", {k: ax.spines[k].get_visible() for k in ("top", "right")})

# style one: the minimal chart
ax.spines["top"].set_visible(False)
ax.spines["right"].set_visible(False)

# style two: axis-through-zero (fits data that crosses zero)
ax.spines["left"].set_position(("data", 0))
ax.spines["bottom"].set_position(("data", 0))

print("after restyle:", {k: ax.spines[k].get_visible() for k in ("top", "right")})
print("left spine position:", ax.spines["left"].get_position())`,
          output: `spine keys: ['bottom', 'left', 'right', 'top']
all visible by default: {'top': True, 'right': True}
after restyle: {'top': False, 'right': False}
left spine position: ('data', 0)`,
          explain: [
            "ax.spines is a dict-like mapping of position name to Spine object — you never construct spines yourself.",
            "set_visible(False) removes the spine from the drawing; get_visible() reads it back (True by default for all four).",
            "set_position(('data', 0)) moves a spine to data coordinate 0 — a two-element tuple: the coordinate system, then the value.",
            "The restyle output proves the changes: top and right invisible, left spine now anchored at y=0.",
          ],
        },
        {
          kind: "callout",
          tone: "info",
          title: "Which spines can a bar chart never lose?",
          text: "The bottom spine of a bar chart is the zero baseline — the line every bar's length is measured against (mp-07). Hiding it with the 'minimal' style breaks the geometry that makes bars readable. Minimal charts hide decoration; a baseline is not decoration. The same protection applies to the left spine when bars grow horizontally.",
        },
        {
          kind: "heading",
          text: "Reference lines: the lines that argue",
        },
        {
          kind: "text",
          text: "So far every line on your charts WAS data. A **reference line** is different: it is a claim, drawn as a line. 'The average is 166.' 'The target is 250.' 'Zero — where profit becomes loss.' The reader sees the data and the claim in one glance and judges the distance between them. That is what makes reference lines the most persuasive single mark in this course: they convert a description into an argument. The rule is restraint — one to three lines per chart, each one labeled (in the legend or with a small text), or they blur into just more data.",
        },
        {
          kind: "plotDoc",
          name: "ax.axhline",
          purpose: "Draw a horizontal line across the axes at a y value — the average, target, threshold or zero line.",
          signature: "ax.axhline(y=0, xmin=0, xmax=1, **kwargs)",
          purposeDetail:
            "A horizontal reference line spans the whole width of the AXES at the data value y. Its span is clipped not by data but by xmin/xmax — and here is the trap this card exists for: those are AXES-FRACTION coordinates, 0 to 1 across the plotting box, not data units. A line that should stop at 70% of the width says xmax=0.7 whatever the x data is. Any Line2D properties style it; the reference-line convention in this course is a neutral gray, dashed, with a label= so the legend can introduce the claim.",
          params: [
            { name: "y", type: "float", description: "The data value the line sits at — the mean, the target, the threshold.", example: "ax.axhline(166)" },
            { name: "xmin, xmax", type: "float 0-1", description: "AXES-FRACTION span (0 = left edge of the plot box, 1 = right edge). NOT data units — the one everyone forgets.", example: "xmin=0, xmax=0.7" },
            { name: "color, ls, lw, alpha", type: "Line2D properties", description: "Reference styling: quiet gray, dashed, thin — visibly 'not data'.", example: "color='gray', ls='--'" },
            { name: "label", type: "str", description: "Legend name for the claim the line makes — 'six-week average', 'target'.", example: "label='target'" },
          ],
          returns: {
            type: "Line2D",
            description: "The drawn line; get_ydata() reads back where it sits.",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mean = sum(durian) / len(durian)

fig, ax = plt.subplots()
ax.plot(weeks, durian, marker="o", label="durian")
mean_line = ax.axhline(mean, color="gray", ls="--", lw=1.2,
                        label="six-week average")
ax.legend(frameon=False)

print("mean value:", mean)
print("line y data:", mean_line.get_ydata())
print("line x span:", mean_line.get_xdata())   # 0 to 1: axes fractions!`,
          exampleOutput: `mean value: 170.16666666666666
line y data: [170.16666666666666, 170.16666666666666]
line x span: [0, 1]`,
          commonMistakes: [
            {
              mistake: "Passing data units to xmin/xmax",
              why: "ax.axhline(166, xmax=6) asks for a line ending at 600% of the axes width; matplotlib clips it to the right edge, so the line silently spans everything.",
              fix: "xmin/xmax are 0-1 fractions of the plot box. To stop at a data x value, draw a normal ax.plot([x0, x1], [y, y]) instead.",
            },
            {
              mistake: "Reference line styled like data (solid, colored, thick)",
              why: "The reader parses it as another series; the argument it carries is lost in the confusion.",
              fix: "Neutral gray, dashed or dotted, thin, with a label — the visual grammar of 'I am a claim, not a measurement'.",
            },
            {
              mistake: "Six reference lines 'for completeness'",
              why: "Each line competes for the reader's first glance; past two or three, none of them land.",
              fix: "One claim per chart (two if they interact, like target and average). The rest belong in the caption.",
            },
          ],
          related: [
            { name: "ax.axvline", relation: "the vertical twin — x value, ymin/ymax as fractions" },
            { name: "ax.plot", relation: "a plain two-point line when the reference must span exact data coordinates" },
            { name: "ax.axhspan", relation: "a SHADED band instead of a line — for acceptable ranges (mp-30)" },
          ],
          applications: [
            "Means and medians on time series — 'how does this week compare to typical?'",
            "Targets and SLAs — the line the data is judged against",
            "Zero lines for signed data — profit/loss, anomaly, deviation charts",
          ],
        },
        {
          kind: "plotDoc",
          name: "ax.axvline",
          purpose: "Draw a vertical line across the axes at an x value — a moment in time, a threshold, a boundary.",
          signature: "ax.axvline(x=0, ymin=0, ymax=1, **kwargs)",
          purposeDetail:
            "The vertical twin of axhline: it marks a position along x — 'the promotion started here', 'the sensor was recalibrated here', 'the decision boundary is here'. The same fraction rule applies: ymin/ymax are 0-1 across the plot box's height, not data units. On time series it is the standard way to annotate events; on distribution charts it marks a statistic (the mean of a histogram) or a cutoff.",
          params: [
            { name: "x", type: "float", description: "The data value on the x axis the line sits at.", example: "ax.axvline(4)" },
            { name: "ymin, ymax", type: "float 0-1", description: "Axes-fraction vertical span (0 = bottom edge, 1 = top edge of the plot box).", example: "ymin=0, ymax=1" },
            { name: "color, ls, lw, label", type: "Line2D properties", description: "Same reference-line grammar: gray, dashed, thin, labeled.", example: "color='gray', ls=':'" },
          ],
          returns: {
            type: "Line2D",
            description: "The drawn line; get_xdata() reads back the marked value.",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]

fig, ax = plt.subplots()
ax.plot(weeks, durian, marker="o")

event = ax.axvline(3, color="gray", ls=":", lw=1.4,
                   label="menu redesign")

ax.legend(frameon=False)
print("event line at x =", event.get_xdata())
print("y span (fractions):", event.get_ydata())`,
          exampleOutput: `event line at x = [3, 3]
y span (fractions): [0, 1]`,
          commonMistakes: [
            {
              mistake: "Marking a date with axvline when x was drawn as index",
              why: "If the line chart plotted y only (index spacing, mp-05), the event's week number is not its x coordinate.",
              fix: "Either plot with real x values, or convert: event at week 3 means x = 2 (zero-based index).",
            },
            {
              mistake: "Confusing ymin/ymax with y data values",
              why: "Same trap as axhline's xmin/xmax: fractions of the axes box, silently clipped when out of 0-1.",
              fix: "For data-unit spans use ax.plot([x, x], [y0, y1]).",
            },
          ],
          related: [
            { name: "ax.axhline", relation: "the horizontal twin — claims about y values" },
            { name: "ax.annotate", relation: "attaches text to a point; pairs beautifully with a marked event line (mp-29)" },
          ],
          applications: [
            "Event markers on time series: launches, outages, policy changes",
            "Thresholds on distributions: 'passing score', 'high alert'",
            "Train/validation split lines on ML learning curves",
          ],
        },
        {
          kind: "heading",
          text: "Two demo figures: the minimal chart, and the argument chart",
        },
        {
          kind: "plotDemo",
          title: "The minimal chart, before and after furniture",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 3.8), sharey=True)

# before: every default on
ax1.plot(weeks, durian, marker="o", label="durian")
ax1.plot(weeks, mango, marker="s", label="mango")
ax1.grid(True)
ax1.set_title("Default furniture", loc="left")

# after: only what earns its ink
ax2.plot(weeks, durian, marker="o", label="durian")
ax2.plot(weeks, mango, marker="s", label="mango")
ax2.spines["top"].set_visible(False)
ax2.spines["right"].set_visible(False)
ax2.grid(True, axis="y", alpha=0.3, ls="--", lw=0.7)
ax2.set_title("Minimal furniture", loc="left")
ax2.legend(frameon=False, loc="upper left", fontsize=9)

print("minimal spines hidden:",
      {k: not ax2.spines[k].get_visible() for k in ("top", "right")})`,
          figureNote:
            "Same data twice. Left: the full default frame — four spines, both-axis grid at full strength. Right: top and right spines gone, a faint dashed y-only grid, frameless legend. Nothing about the DATA changed; the right panel simply stopped shouting. This before/after pair is the single most reusable styling move in this course.",
          caption: "The minimal chart: hide the two spines that carry no measurement, quiet the grid to one axis.",
        },
        {
          kind: "plotDemo",
          title: "The argument chart: data plus claims",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]

mean = sum(durian) / len(durian)
target = 250

fig, ax = plt.subplots(figsize=(7.5, 4.2))
ax.plot(weeks, durian, marker="o", lw=2, color="#0f766e", label="durian orders")

# the two claims, drawn as quiet lines
ax.axhline(mean, color="gray", ls="--", lw=1.2,
           label="six-week average")
ax.axvline(4, color="gray", ls=":", lw=1.2, ymin=0, ymax=0.62,
           label="menu redesign")

ax.set_title("Durian crossed its average in week 4 and is closing on target",
             loc="left")
ax.set_xlabel("Week")
ax.set_ylabel("Orders (count per week)")
ax.set_ylim(0, 270)
ax.spines["top"].set_visible(False)
ax.spines["right"].set_visible(False)
ax.grid(True, axis="y", alpha=0.3, ls="--", lw=0.7)
ax.legend(frameon=False, loc="upper left", fontsize=9)

print("mean line at y =", round(mean, 1))
print("weeks above average:", sum(1 for d in durian if d > mean))`,
          figureNote:
            "One data line, two claims, and suddenly the chart argues: the dashed average line shows weeks 1-3 below and 4-6 above; the dotted vertical (stopped at 62% height via its axes-fraction ymax) marks WHEN the turn happened; the title states the finding those marks support. Note the zero-anchored y window (0 to 270) that leaves room for the target the title promises, and the furniture: minimal spines, faint y-only grid.",
          caption: "Measure, mark, label: the reference-line pattern that turns pictures into arguments.",
        },
        {
          kind: "tryIt",
          title: "Furnish a chart: grid, spines, one honest claim",
          task: "The starter draws delivery minutes per day with full default furniture. Make it minimal (hide top and right spines, y-only faint grid), then add ONE claim — the mean delivery time as a dashed gray axhline with a legend label — and prove the furniture took: print the spine visibility, whether y gridlines are visible, and the reference line's y position.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

days = [1, 2, 3, 4, 5, 6, 7]
minutes = [24, 29, 26, 31, 25, 22, 28]

fig, ax = plt.subplots()
ax.plot(days, minutes, marker="o")

# TODO 1: hide the top and right spines
# TODO 2: a quiet y-only grid (alpha=0.3, dashed)
# TODO 3: one claim — mean(minutes) as a labeled dashed gray axhline
# TODO 4: a left-aligned finding-style title

print("top/right hidden:",
      [not ax.spines[k].get_visible() for k in ("top", "right")])
print("y grid visible:", any(l.get_visible() for l in ax.yaxis.get_gridlines()))
`,
        },
      ],
      terms: [
        {
          term: "grid",
          definition: "Light lines drawn across the plot at tick positions so the eye can track data to axis values. Quiet by design: low alpha, one axis, dotted or dashed.",
        },
        {
          term: "spine",
          definition: "One of the four lines framing the plot area (left/right/top/bottom), addressed through the ax.spines dict. Hide the ones that carry no measurement.",
        },
        {
          term: "reference line",
          definition: "A line that is a claim rather than data: average, target, threshold, event. Drawn with axhline/axvline in quiet reference styling, always labeled.",
        },
        {
          term: "minimal chart",
          definition: "The styling pattern that hides the top and right spines and quiets the grid, leaving only marks that carry information.",
        },
        {
          term: "axes fraction",
          definition: "The 0-to-1 coordinate system spanning the plot box — the units of axhline/axvline's xmin/xmax/ymin/ymax and of transform=ax.transAxes.",
        },
      ],
      mistakes: [
        {
          mistake: "Passing data units to axhline's xmin/xmax (or axvline's ymin/ymax)",
          why: "Those parameters are axes fractions 0-1; values like xmax=6 get clipped to the edge and the line silently spans the whole chart.",
          fix: "Fractions for partial spans (xmax=0.7 = 70% of the width); ax.plot([x0, x1], [y, y]) when the ends must be data values.",
        },
        {
          mistake: "Hiding the bottom spine of a bar chart with the minimal style",
          why: "The bottom spine is the zero baseline bars are measured against; removing it breaks the length-encodes-value geometry (mp-07).",
          fix: "Minimal style hides decoration. Baselines are structure: keep bottom (vertical bars) or left (horizontal bars).",
        },
        {
          mistake: "Reference lines styled like data series",
          why: "A solid colored line reads as 'another series'; the reader hunts for it in the data instead of judging the claim.",
          fix: "Reference grammar: gray, dashed/dotted, thin, labeled — visibly a different class of mark from the data.",
        },
      ],
      takeaways: [
        "Grids are measurement scaffolding: on the axis where reading happens, faint (alpha ~0.3), dashed, never the loudest thing in the room.",
        "The four spines are independent artists in ax.spines; the minimal chart hides top and right, and set_position(('data', 0)) anchors an axis at zero.",
        "axhline/axvline draw claims: their span arguments are axes fractions 0-1, a trap worth remembering once instead of discovering.",
        "One to three labeled reference lines turn a description into an argument — mean, target, event, threshold.",
        "Every mark must earn its ink: furniture that guides survives; furniture that decorates goes.",
      ],
      quiz: [
        {
          id: "mp-11-q1",
          prompt: "ax.axhline(200, xmax=6) — what does the line actually do?",
          options: [
            {
              text: "Spans the full width: xmax=6 is clipped to the right edge because xmax is a 0-1 axes fraction",
              correct: true,
              feedback: "Exactly the classic trap — 6 means 600% of the axes width, and clipping quietly gives you the whole box.",
            },
            {
              text: "Ends at x=6 in data units",
              correct: false,
              feedback: "That would be the intuitive reading, but data-unit spans need ax.plot([x0, x1], [y, y]).",
            },
            {
              text: "Raises a ValueError because 6 > 1",
              correct: false,
              feedback: "No error — out-of-range fractions are silently clipped, which is why this mistake ships.",
            },
            {
              text: "Draws six parallel lines at y=200",
              correct: false,
              feedback: "One line only; xmax is a single span endpoint, not a count.",
            },
          ],
          explanation: "axhline/axvline span arguments are axes fractions (0-1); out-of-range values clip silently instead of erroring.",
        },
        {
          id: "mp-11-q2",
          prompt: "Which spines does the 'minimal chart' style hide, and why those?",
          options: [
            {
              text: "Top and right — they frame the data but carry no tick labels or measurement",
              correct: true,
              feedback: "Right: left and bottom host the ticks, so they measure; top and right are pure frame, i.e. decoration.",
            },
            {
              text: "Left and bottom — to maximize the plotting area",
              correct: false,
              feedback: "Those are the measuring spines; hiding them removes the axis values with them.",
            },
            {
              text: "All four — a chart needs no frame at all",
              correct: false,
              feedback: "The frame's measuring halves carry tick marks and labels; a frameless chart loses its ruler.",
            },
            {
              text: "Bottom only, because it is the heaviest line",
              correct: false,
              feedback: "On a bar chart the bottom spine is the zero baseline — the LAST one to hide.",
            },
          ],
          explanation: "Minimal style removes non-measuring decoration: top and right. The measuring spines (and bar baselines) stay.",
        },
        {
          id: "mp-11-q3",
          prompt: "You add ax.grid(True) to a bar chart and the chart gets busier but no easier to read. Best fix?",
          options: [
            {
              text: "Keep both axes but make the grid thicker and darker",
              correct: false,
              feedback: "Louder furniture is the opposite of the fix; the grid must recede behind the data.",
            },
            {
              text: "ax.grid(True, axis='y', alpha=0.3, ls='--') — grid only the value axis, quietly",
              correct: true,
              feedback: "Yes — bars are read against the y axis; a faint y-only grid is all the measurement help they need.",
            },
            {
              text: "Remove the grid and label the exact value on every bar instead",
              correct: false,
              feedback: "Workable for very few bars, but it clutters fast and hides the shape; a grid scales better.",
            },
            {
              text: "Hide all four spines so only the grid remains",
              correct: false,
              feedback: "That removes the ruler while keeping the wallpaper — exactly backwards.",
            },
          ],
          explanation: "Grid the axis where reading happens (values), not the axis of categories; then quiet it until it supports rather than competes.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-12
    {
      slug: "mp-12",
      title: "Colors, Markers and Line Styles",
      minutes: 35,
      summary:
        "The identity system of a chart: where default colors come from (the property cycle), how the fmt shorthand packs color+marker+line into three characters, the full marker and linestyle vocabulary, and how to build a style system a reader can decode without the legend.",
      kind: "coding",
      objectives: [
        "Explain the property cycle: where series colors come from by default, what C0-C9 mean, and how to install a custom cycle with ax.set_prop_cycle",
        "Use the fmt shorthand and the keyword spellings interchangeably, and read any combination back from the Line2D artist",
        "Choose from the full marker and linestyle vocabulary deliberately — including markers-only ('None' linestyle) and line-only ('None' marker) charts",
        "Design a distinguishable multi-series style system using redundant channels (color + marker + linestyle), and know when color alone is not enough",
      ],
      why: "Every series you draw makes an identity claim — 'this is durian' — and the claim is carried by three channels: color, marker shape, and stroke pattern. Used accidentally, they produce the classic beginner chart: ten series riding the default color cycle, two of them nearly the same blue, one red-green pair a colorblind reader cannot separate. Used deliberately, the same three channels make a chart readable even in grayscale, even for the ~8% of male readers with color-vision deficiency, even when the legend is out of sight. This lesson covers the machinery (the cycle, the fmt grammar, the vocabularies) and the design rule (redundancy); the deeper color science — colormaps, perceptual ordering, CVD simulation — is Part D's subject, and mp-12 stops exactly at its border.",
      blocks: [
        {
          kind: "text",
          text: "Draw three lines without mentioning color and matplotlib still gives them three different colors. Where do they come from? Every Axes owns a **property cycle** — a repeating list of style assignments it walks through, one step per artist. The default cycle (`rcParams['axes.prop_cycle']`) is the tab10 palette: ten distinct colors you can also address directly by their cycle slots `C0` through `C9`. When the cycle runs out it wraps around — which is why an eleventh series silently reuses the first series' color, and your legend starts lying. Knowing the cycle exists is the difference between 'the computer chose' and 'I chose'.",
        },
        {
          kind: "code",
          title: "Inspecting the cycle you have been riding all along",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

cycle = plt.rcParams["axes.prop_cycle"].by_key()["color"]
print("cycle length:", len(cycle))
print("first four:  ", cycle[:4])

# C0..C9 are names for these slots: C0 IS cycle[0]
fig, ax = plt.subplots()
for slot in range(3):
    ax.plot([1, 2, 3], [slot, slot + 1, slot + 2], color=f"C{slot}")
print("slot names read back:", [l.get_color() for l in ax.lines])
print("cycle hex values:   ", cycle[:3])

# the wraparound: draw 11 unnamed series, count distinct colors
fig2, ax2 = plt.subplots()
for i in range(11):
    ax2.plot([1, 2], [i, i + 1])
colors_used = [l.get_color() for l in ax2.lines]
print("series 1 color:", colors_used[0])
print("series 11 color:", colors_used[10], " <- the cycle wrapped")`,
          output: `cycle length: 10
first four:   ['#1f77b4', '#ff7f0e', '#2ca02c', '#d62728']
slot names read back: ['C0', 'C1', 'C2']
cycle hex values:    ['#1f77b4', '#ff7f0e', '#2ca02c']
series 1 color: #1f77b4
series 11 color: #1f77b4  <- the cycle wrapped`,
          explain: [
            "The default cycle has 10 colors (tab10); C0..C9 are stable names for its slots.",
            "Lines given color='C2' KEEP the slot name on the artist (get_color() says 'C2', not the hex) — while unnamed series receive the resolved hex directly from the cycle walk.",
            "Eleven series: the eleventh gets cycle slot 0 again — same color as the first. The reader cannot tell them apart, and neither can the legend.",
            "Lesson: past ten series, do not ride the default cycle — design the styles yourself (or split the chart).",
          ],
        },
        {
          kind: "plotDoc",
          name: "ax.set_prop_cycle",
          purpose: "Install your own style rotation — the list of (color, linestyle, marker, ...) combos the Axes hands out one per artist.",
          signature: "ax.set_prop_cycle(*args, **kwargs)",
          purposeDetail:
            "The cycle is a cycler object: a list of property dictionaries that repeats. set_prop_cycle(color=[...]) replaces just the color rotation; a combined cycler (built with cycler.cycler(color=...) * cycler.cycler(marker=...)) walks color and marker together. Set it BEFORE drawing — the cycle is consumed at draw time, so artists already placed keep their assigned styles. It affects only this Axes, which is exactly what a per-chart identity system wants.",
          params: [
            { name: "label / cycler", type: "str + list, or Cycler", required: true, description: "Either set_prop_cycle(color=[...]) style — one property with a list of values — or a prebuilt cycler object from the cycler module.", example: "ax.set_prop_cycle(color=['#0f766e', '#b45309'])" },
          ],
          returns: {
            type: "None",
            description: "Mutates the Axes' future artist assignments. Read back via plt.rcParams['axes.prop_cycle'] only for the global default.",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]

fig, ax = plt.subplots()
# brand colors, in priority order, with matched linestyles
ax.set_prop_cycle(color=["#0f766e", "#b45309"],
                  linestyle=["-", "--"])
ax.plot(weeks, durian, marker="o", label="durian")
ax.plot(weeks, mango, marker="s", label="mango")

print("durian color/ls:", ax.lines[0].get_color(), ax.lines[0].get_linestyle())
print("mango  color/ls:", ax.lines[1].get_color(), ax.lines[1].get_linestyle())`,
          exampleOutput: `durian color/ls: #0f766e -
mango  color/ls: #b45309 --`,
          commonMistakes: [
            {
              mistake: "Calling set_prop_cycle after drawing",
              why: "The cycle hands styles out at draw time; artists already placed keep what they got. Only subsequent calls rotate through the new list.",
              fix: "Set the cycle first, then plot. For restyling existing artists, set properties on the returned Line2D objects.",
            },
            {
              mistake: "Assuming set_prop_cycle changes every Axes and future figures",
              why: "It is per-Axes. A new subplots() call starts from the global default again.",
              fix: "For figure-wide or session-wide themes, set plt.rcParams['axes.prop_cycle'] (and see Part O for style files).",
            },
          ],
          related: [
            { name: "plt.rcParams['axes.prop_cycle']", relation: "the global default this Axes-level setting overrides" },
            { name: "cycler.cycler", relation: "the module that builds combined cycles (color x marker x linestyle)" },
            { name: "color='C0'", relation: "address a default cycle slot directly, without touching the cycle" },
          ],
          applications: [
            "Brand or report palettes applied per chart",
            "Paired cycles: color x linestyle so every series differs in TWO channels at once",
            "Matching a figure's series colors to a table of the same data",
          ],
        },
        {
          kind: "heading",
          text: "The fmt grammar: three characters, three channels",
        },
        {
          kind: "text",
          text: "You met the positional shorthand in Part A: `ax.plot(x, y, 'o--')`. Its full name is the **format string** (fmt), and its grammar is `[color][marker][line]` — each part optional, any order actually accepted (matplotlib parses the pieces out; `'r-o'`, `'or-'` and `'-ro'` all mean red circles on a solid line). One character per channel: a color letter, a marker letter, a line letter. The fmt is the quick notation; the keywords (`color=`, `marker=`, `linestyle=`) are the full notation with every value available. They combine freely: `ax.plot(x, y, 'o--', color='#0f766e')` takes marker and line from the fmt and the exact color from the keyword.",
        },
        {
          kind: "table",
          title: "The three fmt vocabularies (the pieces matplotlib parses out of any order)",
          headers: ["Channel", "Values", "Notes"],
          rows: [
            ["color letters", "b lue, g reen, r ed, c yan, m agenta, y ellow, k black, w hite", "Only 8 — for anything else use color= (names, hex, RGB tuples, C0-C9)"],
            ["marker letters", "o circle, . point, , pixel, s square, ^ v < > triangles, D d diamond, d thin diamond, * star, + plus, x x, | bar, _ bar", "'None' (or ' ') means no marker; markersize= scales them"],
            ["line letters", "- solid, -- dashed, -\. dash-dot, : dotted", "'None' or ' ' or '' means no line — markers only (the scatter look)"],
          ],
          caption: "In markdown text the backslash shows literally; the dash-dot fmt is '-.' in code.",
        },
        {
          kind: "code",
          title: "Fmt and keywords: two spellings, one artist",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, ax = plt.subplots()
x = [1, 2, 3]

# fmt-only spelling
(l1,) = ax.plot(x, [1, 2, 3], "rs--")
# keyword-only spelling
(l2,) = ax.plot(x, [2, 3, 4], color="r", marker="s", linestyle="--")
# mixed spelling: fmt carries marker+line, keyword carries exact color
(l3,) = ax.plot(x, [3, 4, 5], "s--", color="#b45309")

for i, l in enumerate((l1, l2, l3), 1):
    print(f"line {i}: color={l.get_color()} marker={l.get_marker()} ls={l.get_linestyle()}")

# markers-only and line-only: the 'None' spellings
(l4,) = ax.plot(x, [4, 5, 6], "o")           # fmt: marker, no line letter
(l5,) = ax.plot(x, [5, 6, 7], ls="None", marker="_")
print("markers-only l4: ls=", repr(l4.get_linestyle()), "marker=", l4.get_marker())
print("line-only   l5: ls=", repr(l5.get_linestyle()), "marker=", repr(l5.get_marker()))`,
          output: `line 1: color=r marker=s ls=--
line 2: color=r marker=s ls=--
line 3: color=#b45309 marker=s ls=--
markers-only l4: ls= 'None' marker= o
line-only   l5: ls= 'None' marker= '_'`,
          explain: [
            "l1 and l2 land on identical artists — fmt and keywords are two spellings of the same properties.",
            "l3 shows the mixed form: 's--' supplies marker and linestyle, color= overrides to an exact hex.",
            "l4: a fmt with only a marker letter leaves the linestyle unset — matplotlib's default solid line still applies, so 'o' alone is NOT markers-only (it is circles on a solid line).",
            "l5: ls='None' with marker='_' IS line-only suppressed — the 'None' spellings are the explicit way to control each channel.",
          ],
        },
        {
          kind: "plotDemo",
          title: "The style gallery: twelve combinations, one glance",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(0, 10, 30)
combos = [
    ("-", "o"), ("--", "s"), ("-.", "^"), (":", "D"),
]
colors = ["#0f766e", "#b45309", "#4338ca", "#9d174d"]

fig, ax = plt.subplots(figsize=(8, 4.6))
for i, ((ls, marker), color) in enumerate(zip(combos, colors)):
    ax.plot(x, np.sin(x) + i * 0.8, ls=ls, marker=marker, color=color,
            markersize=5, label=f"{ls} + {marker}")

ax.set_title("Four linestyle x marker pairs, spaced to compare", loc="left")
ax.set_yticks([])          # the offsets are arbitrary; hide the fake scale
ax.spines["left"].set_visible(False)
ax.spines["top"].set_visible(False)
ax.spines["right"].set_visible(False)
ax.legend(ncols=2, frameon=False, fontsize=9)

print("combos drawn:", len(ax.lines))
print("linestyles:  ", [l.get_linestyle() for l in ax.lines])`,
          figureNote:
            "Four sine waves, each one style-pair apart: solid+circle, dashed+square, dash-dot+triangle, dotted+diamond. Because each series differs in BOTH stroke pattern AND marker shape, you can identify every line even where colors print poorly or the legend is out of view — that redundancy is the whole design skill. Note also the honest little trick: the vertical offsets are arbitrary, so the left spine and y ticks were removed rather than left measuring a fake scale.",
          caption: "The four linestyle values x four common markers: the working core of the vocabulary.",
        },
        {
          kind: "heading",
          text: "Designing identity: redundancy beats color alone",
        },
        {
          kind: "text",
          text: "Three facts turn styling from taste into engineering. First, **color is the weakest channel**: roughly 8% of male readers (and 0.5% of female readers) have a color-vision deficiency, red-green confusions are the most common, and grayscale printing destroys hue entirely. Second, **shape and pattern survive all of that** — a dashed line stays dashed, a circle stays a circle. Third, **the eye cannot compare more than a handful of series anyway**: past four or five, the honest fix is faceting (small multiples, Part E), not more styling. The working rule: give each series color PLUS one more channel (marker or linestyle), and check your chart in grayscale (squint, or print it) before shipping.",
        },
        {
          kind: "code",
          title: "A redundant style system for three series",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
series = {
    "durian":    ([120, 145, 139, 180, 205, 232], "#0f766e", "-",  "o"),
    "mango":     ([95, 110, 132, 128, 141, 150],  "#b45309", "--", "s"),
    "pineapple": ([60, 58, 71, 66, 74, 69],       "#4338ca", ":",  "^"),
}

fig, ax = plt.subplots()
for name, (ys, color, ls, marker) in series.items():
    ax.plot(weeks, ys, color=color, ls=ls, marker=marker, label=name)

# the redundancy audit: can each series be told apart WITHOUT color?
specs = [(l.get_label(), l.get_linestyle(), l.get_marker())
         for l in ax.lines]
patterns = {ls for _, ls, _ in specs}
shapes = {m for _, _, m in specs}
print("labels:   ", [s[0] for s in specs])
print("linestyles:", sorted(patterns), "distinct:", len(patterns) == 3)
print("markers:   ", sorted(shapes), "distinct:", len(shapes) == 3)`,
          output: `labels:    ['durian', 'mango', 'pineapple']
linestyles: ['-', '--', ':'] distinct: True
markers:    ['^', 'o', 's'] distinct: True`,
          explain: [
            "Each series now differs in color AND stroke AND marker — three independent identity channels.",
            "The audit prints the proof: three distinct linestyles, three distinct markers. Even in grayscale or for a CVD reader, the chart still parses.",
            "This audit pattern (collect artist properties, check distinctness) is the reusable testing trick for any style system.",
          ],
        },
        {
          kind: "callout",
          tone: "info",
          title: "Where this lesson ends and Part D begins",
          text: "mp-12 covered the STYLE system: the cycle, the fmt grammar, marker/linestyle vocabularies, redundancy. Part D (mp-15 onward) covers COLOR itself: named colors and hex/RGB(A) spellings in depth, colormaps (sequential/diverging/qualitative), normalization and colorbars, and colorblind-safe palettes with a live CVD simulator. If your next question is 'which colors should these five series BE?', that answer is coming in Part D.",
        },
        {
          kind: "tryIt",
          title: "Build and audit a two-series identity system",
          task: "The starter draws two series in pure default style. Rewrite the plot calls so: series one is teal (#0f766e), solid, circle markers; series two is amber (#b45309), dashed, square markers — using the fmt for marker+linestyle and keywords for color. Then run the redundancy audit already printed at the bottom and make both distinctness checks print True.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]

fig, ax = plt.subplots()
ax.plot(weeks, durian, label="durian")    # TODO: restyle with fmt + color=
ax.plot(weeks, mango, label="mango")      # TODO: restyle with fmt + color=

specs = [(l.get_linestyle(), l.get_marker()) for l in ax.lines]
print("distinct linestyles:", len({ls for ls, _ in specs}) == 2)
print("distinct markers:   ", len({m for _, m in specs}) == 2)
`,
        },
      ],
      terms: [
        {
          term: "property cycle",
          definition: "The per-Axes rotation of default styles handed out one step per artist; the default is the ten-color tab10 palette. Exhausts (wraps) after ten series.",
        },
        {
          term: "C0 through C9",
          definition: "Stable color names for the default cycle's ten slots — 'C0' IS the first blue. Useful for matching styles without hardcoding hex values.",
        },
        {
          term: "fmt string",
          definition: "The positional shorthand '[color][marker][line]' — 'rs--' = red squares dashed. Quick notation; keywords remain the full vocabulary.",
        },
        {
          term: "channel redundancy",
          definition: "Encoding series identity in more than one visual channel (color + marker + linestyle) so the chart stays readable in grayscale and for color-vision-deficiency readers.",
        },
        {
          term: "markers-only chart",
          definition: "A line chart with linestyle 'None' — points without connection, the honest look when in-between values do not exist.",
        },
      ],
      mistakes: [
        {
          mistake: "Riding the default cycle past ten series",
          why: "The cycle wraps: series 11 reuses series 1's color, and the legend now shows two entries that look identical.",
          fix: "Design styles explicitly (or split into facets); the cycle is for a handful of series, not a crowd.",
        },
        {
          mistake: "Distinguishing series by color alone (especially red vs green)",
          why: "Color-vision deficiency makes red/green and some blue/purple pairs collide; grayscale printing removes hue altogether.",
          fix: "Add a second channel per series — marker shape or linestyle — and audit distinctness in code.",
        },
        {
          mistake: "Thinking 'o' in the fmt means markers-only",
          why: "A bare marker letter sets the marker but leaves the default solid line; 'o' draws circles CONNECTED by a line.",
          fix: "Markers-only is linestyle='None' (or fmt '' with marker='o'): suppress the line explicitly.",
        },
      ],
      takeaways: [
        "The property cycle is where default colors come from: ten tab10 slots (C0-C9), wrapping after ten series — past that, design your own styles.",
        "ax.set_prop_cycle installs a per-Axes rotation (color, linestyle, marker...) — set it BEFORE drawing.",
        "The fmt grammar packs [color][marker][line] into one string, any order; keywords carry the full vocabulary and can mix freely with a partial fmt.",
        "'None' is the explicit suppression value: linestyle='None' for markers-only, marker='None' for line-only.",
        "Identity needs redundancy: color plus marker plus linestyle per series, audited in code — color alone fails grayscale and CVD readers.",
      ],
      quiz: [
        {
          id: "mp-12-q1",
          prompt: "You draw 11 series with default styling. What happens to the eleventh?",
          options: [
            {
              text: "The eleventh series is drawn in gray",
              correct: false,
              feedback: "No special eleventh color exists; the wraparound is the whole story.",
            },
            {
              text: "matplotlib picks a new random color",
              correct: false,
              feedback: "Nothing random: the cycle is a fixed list that repeats deterministically.",
            },
            {
              text: "It reuses the first slot of the cycle — same color as series 1",
              correct: true,
              feedback: "Right: the cycle wraps after 10 (tab10). The reader — and the legend — can no longer tell series 1 from 11.",
            },
            {
              text: "It raises an error telling you to restyle",
              correct: false,
              feedback: "Silent, unfortunately — which is why counting your series matters.",
            },
          ],
          explanation: "The default cycle has ten slots and wraps; an eleventh series silently duplicates the first series' color.",
        },
        {
          id: "mp-12-q2",
          prompt: "Which call draws POINTS ONLY — circles with no connecting line?",
          options: [
            {
              text: "ax.plot(x, y, 'o')",
              correct: false,
              feedback: "Tricky and common: the marker letter sets circles but leaves the DEFAULT solid line. You get connected circles.",
            },
            {
              text: "ax.plot(x, y, ls='None', marker='o')",
              correct: true,
              feedback: "Correct — the explicit suppression of the line channel; 'None' is the linestyle vocabulary for 'no stroke'.",
            },
            {
              text: "ax.plot(x, y, marker=False)",
              correct: false,
              feedback: "Booleans are not in the marker vocabulary; the sentinel is the string 'None'.",
            },
            {
              text: "ax.plot(x, y, linestyle='o')",
              correct: false,
              feedback: "'o' is a MARKER, not a linestyle; the linestyles are -, --, -. and :.",
            },
          ],
          explanation: "Markers-only needs the line channel explicitly off: linestyle='None' (or ' '). A bare 'o' fmt keeps the default line.",
        },
        {
          id: "mp-12-q3",
          prompt: "Two series, one red and one green, otherwise identical. Who can this chart fail?",
          options: [
            {
              text: "Readers with red-green color-vision deficiency, and anyone viewing it in grayscale",
              correct: true,
              feedback: "Both — the two most common real-world failures, and both are why redundancy (marker/linestyle) is the design rule.",
            },
            {
              text: "Nobody: red and green are the most distinguishable pair",
              correct: false,
              feedback: "The opposite — red-green is THE classic confusion pair for deuteranopia, the most common CVD.",
            },
            {
              text: "Only readers using screen readers",
              correct: false,
              feedback: "Screen-reader accessibility is real but separate; this failure is visual, hitting ~8% of male readers.",
            },
            {
              text: "Only matplotlib itself, which refuses red-green pairs",
              correct: false,
              feedback: "matplotlib draws whatever you ask; the failure happens in human vision.",
            },
          ],
          explanation: "Color-only identity fails CVD readers and grayscale output. Redundant channels (shape, pattern) keep the chart readable for everyone.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-13
    {
      slug: "mp-13",
      title: "Figure Size, DPI and Aspect",
      minutes: 30,
      summary:
        "The physical dimension system: figsize in inches sets the canvas's shape, dpi sets its pixel density (independently at save time), and ax.set_aspect controls the geometry honesty — a circle must stay a circle.",
      kind: "coding",
      objectives: [
        "Choose figsize deliberately for the chart's destination — wide for trends, square for relationships, tall for ranked lists — and resize with fig.set_size_inches",
        "Explain the pixel arithmetic (pixels = inches x dpi), and keep figure dpi and savefig dpi separate in your head",
        "Set and verify aspect ratios, including aspect='equal' for geometric data where unequal aspect is a lie",
        "Diagnose the three size failures: cramped labels on a small canvas, wrong aspect on spatial data, and vector-vs-raster confusion about what dpi even means",
      ],
      why: "A chart's size is not a technicality — it is the reading experience. The same data in a wide canvas says 'read the trend left to right'; in a square canvas says 'compare x and y as equals'; in a tall canvas says 'scan a ranking'. Meanwhile the numbers have real arithmetic behind them: a (6.4, 4.8) figure at dpi 100 is 640x480 pixels, and at save-time dpi 300 it becomes 1920x1440 — inches set the LAYOUT (how text and panels share space), dpi sets the OUTPUT DENSITY (how sharp the raster is), and confusing them is why figures arrive at print either blurry or enormous. And one special trap closes the lesson: the default aspect lets matplotlib stretch the plot box to fill the canvas, which quietly turns circles into ellipses and angles into lies whenever geometry IS the data.",
      blocks: [
        {
          kind: "text",
          text: "You have been writing `figsize=(8, 5)` since Part A. This lesson is what that tuple actually means, and how to make it a decision instead of a reflex. The three players: **figsize** — the Figure's size in INCHES, (width, height), default (6.4, 4.8). **dpi** — dots per inch; multiply inches by dpi to get pixels. **aspect** — the ratio of data units to screen distance on each axis, which is where circles live or die. Inches are physical because figures end up in documents, slides and print — a 7-inch figure is 7 inches wide on paper no matter the dpi.",
        },
        {
          kind: "visual",
          title: "Same data, three canvases, three readings",
          ascii: `  WIDE 11x3.5: "read the trend"          SQUARE 5x5: "compare x and y"
                                            10 |       o
   _________________________________        |     o
  |                          o              |   o
  |                 o                     | o
  |        o                          0 +----------------
  |   o                        0                   5        10
  +----------------------------------
  0                                11        slope reads honestly:
  slope flattens: "gentle growth"            "y grows 2 units per x unit"

  TALL 4x9: "scan the ranking"      Rule of thumb: match the canvas shape
  |  o                            to the READING DIRECTION of the chart.
  |  o                            Wide = time flows; square = x vs y;
  |  o                            tall = categories stacked.
  |  o
  |  o`,
          caption: "The canvas's aspect primes the reader's eye before the data even registers.",
        },
        {
          kind: "plotDoc",
          name: "fig.set_size_inches",
          purpose: "Resize the canvas after creation — or read its current size in inches.",
          signature: "fig.set_size_inches(w, h=None, forward=True)",
          purposeDetail:
            "The Figure's size lives in inches and can be set at creation (plt.subplots(figsize=(8, 5))) or changed later with this method; fig.get_size_inches() reads it back as a numpy array. Resizing re-flows everything — titles, tick labels, legends — because layout happens in inches and points, not pixels. That is the deep reason to change SIZE when text feels cramped: the text keeps its point size while gaining room around it, unlike a browser zoom which scales everything together.",
          params: [
            { name: "w, h", type: "float", required: true, description: "Width and height in INCHES. A single 2-tuple also works: set_size_inches((8, 5)).", example: "fig.set_size_inches(10, 4)" },
            { name: "forward", type: "bool", description: "Propagate the resize to a live GUI window; harmless (and irrelevant) headless.", example: "forward=True" },
          ],
          returns: {
            type: "None",
            description: "Mutates the Figure. Verify with fig.get_size_inches(); multiply by fig.dpi for pixels.",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, ax = plt.subplots()                    # default canvas
print("default size:", fig.get_size_inches())
print("default pixels:", fig.get_size_inches() * fig.dpi)

fig.set_size_inches(10, 4)                  # wide: for a time trend
print("wide size:   ", fig.get_size_inches())
print("wide pixels: ", fig.get_size_inches() * fig.dpi)`,
          exampleOutput: `default size: [6.4 4.8]
default pixels: [640. 480.]
wide size:    [10.  4.]
wide pixels:  [1000.  400.]`,
          commonMistakes: [
            {
              mistake: "Fixing cramped labels by shrinking fonts instead of growing the canvas",
              why: "Shrinking text to fit a small canvas makes the whole figure hard to read; the canvas is the thing that is wrong.",
              fix: "Enlarge figsize (or restructure into subplots) first. Text at 9-11pt should be comfortable at your chosen size.",
            },
            {
              mistake: "Passing pixel values to figsize",
              why: "figsize=(800, 600) means an 800 x 600 INCH canvas — 800 times too big. matplotlib will try and memory/time will suffer.",
              fix: "figsize is inches. For 800x600 pixels at dpi 100: figsize=(8, 6).",
            },
            {
              mistake: "Expecting set_size_inches to sharpen a saved PNG",
              why: "Size changes layout, not density. A blurry raster needs more dpi at savefig, not more inches.",
              fix: "size for layout; dpi for sharpness: fig.savefig(name, dpi=300).",
            },
          ],
          related: [
            { name: "plt.subplots(figsize=...)", relation: "set the size at creation — usually cleaner than resizing later" },
            { name: "fig.savefig(dpi=...)", relation: "output density: multiplies the inches into pixels at save time" },
            { name: "ax.set_aspect", relation: "data-unit ratio control — the other half of shape honesty" },
          ],
          applications: [
            "Wide canvases for time series and dashboards; square for scatter; tall for rankings",
            "Matching a report's column width (e.g. 6.5in for single-column LaTeX)",
            "Resizing for slide decks at exactly half the slide width",
          ],
        },
        {
          kind: "heading",
          text: "DPI: density, not size",
        },
        {
          kind: "text",
          text: "One multiplication governs raster output: **pixels = inches x dpi**. A (6.4, 4.8) figure saved at the default dpi 100 is 640x480 pixels; saved at dpi 300 it is 1920x1440 — three times the pixels per inch, the same layout, because dpi changes sampling density, not what is drawn where. Two dpi values exist and they are independent: `fig.dpi` (the working dpi of the canvas — matters for on-screen renderers) and the `dpi=` you pass to `savefig` (the density of the written file — this is the one to raise for print). Vector formats (SVG, PDF) ignore dpi at save time because they contain shapes, not pixels; dpi returns to life only when someone rasterizes them (mp-63).",
        },
        {
          kind: "code",
          title: "The pixel arithmetic, proven from the file itself",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import io, struct

fig, ax = plt.subplots(figsize=(4, 3))
ax.plot([1, 2, 3], [1, 4, 9], marker="o")

print("figsize (inches):", fig.get_size_inches())
print("fig.dpi (canvas):", fig.dpi)

# save at two densities and read the PNG header: bytes 16-24 are width,height
for dpi in (100, 300):
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=dpi)
    w, h = struct.unpack(">II", buf.getvalue()[16:24])
    print(f"saved at dpi={dpi}: {w} x {h} px  ({w / dpi:.0f} x {h / dpi:.0f} inches)")

# savefig's dpi did NOT change the figure
print("fig.dpi still:", fig.dpi)`,
          output: `figsize (inches): [4. 3.]
fig.dpi (canvas): 100.0
saved at dpi=100: 400 x 300 px  (4 x 3 inches)
saved at dpi=300: 1200 x 900 px  (4 x 3 inches)
fig.dpi still: 100.0`,
          explain: [
            "The PNG header is ground truth: 4x3 inches at dpi 100 is 400x300 pixels; at dpi 300, 1200x900.",
            "Note 4 x 100 = 400 exactly — the arithmetic is honest because figsize is exact inches.",
            "fig.dpi stays 100 throughout: savefig's dpi applies only to the file being written.",
            "Same layout both times — the 300-dpi file is the same picture sampled more finely, which is what 'sharper' means.",
          ],
        },
        {
          kind: "heading",
          text: "Aspect: the shape of the truth",
        },
        {
          kind: "text",
          text: "By default (`aspect='auto'`) matplotlib stretches the axes box to fill whatever space the figure gives it — x data units and y data units can map to different pixels-per-unit. For most charts that is fine and even desirable: temperatures (0-40) and weeks (1-6) have no shared unit to keep honest. But when the two axes share a unit — geometry, maps, images, correlation matrices — stretching is a LIE: a circle becomes an ellipse, a 45-degree line is not 45 degrees, 'twice as far' is not twice as far on screen. `ax.set_aspect('equal')` forces one data unit to occupy the same distance on both axes; `set_aspect(2)` makes y units twice as tall as x units; `'equal'` is the honesty switch for shared-unit data.",
        },
        {
          kind: "plotDoc",
          name: "ax.set_aspect",
          purpose: "Control the ratio of y-data units to x-data units on screen — the honesty switch for geometric data.",
          signature: "ax.set_aspect(aspect, adjustable=None, anchor=None, share=False)",
          purposeDetail:
            "aspect='auto' (the default) lets the axes box stretch freely: pixels-per-unit differ between x and y. aspect='equal' pins them together — one data unit IS one screen distance on both axes — which is mandatory when the axes share units (geometry, maps, images). A number sets an explicit ratio: aspect=2 draws each y unit twice as tall as an x unit. When the aspect forces the data box to shrink inside its allotted space, 'adjustable' decides who yields: 'box' (default) shrinks the axes box, 'datalim' expands the data limits instead.",
          params: [
            { name: "aspect", type: "'auto' | 'equal' | float", required: true, description: "'auto' to stretch, 'equal' for one-unit-one-distance, or an explicit y/x ratio.", example: "ax.set_aspect('equal')" },
            { name: "adjustable", type: "'box' | 'datalim'", description: "How conflicts resolve: 'box' shrinks the axes box to honor the aspect; 'datalim' keeps the box and expands limits.", example: "adjustable='box'" },
            { name: "anchor", type: "str or tuple", description: "Where the (possibly shrunken) axes box sits in its space: 'C' center (default), 'NW', 'SE', ...", example: "anchor='C'" },
          ],
          returns: {
            type: "None",
            description: "Mutates the Axes. Read back with ax.get_aspect() ('equal' reports as its numeric ratio on 3.8.4).",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

t = np.linspace(0, 2 * np.pi, 100)
xs, ys = np.cos(t), np.sin(t)          # a unit circle

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(8, 3.6))
ax1.plot(xs, ys, color="#b91c1c")
ax1.set_title("auto: the circle lies", loc="left")

ax2.plot(xs, ys, color="#0f766e")
ax2.set_aspect("equal")
ax2.set_title("equal: the circle is true", loc="left")

print("auto aspect: ", ax1.get_aspect())
print("equal aspect:", ax2.get_aspect())`,
          exampleOutput: `auto aspect:  auto
equal aspect: 1.0`,
          commonMistakes: [
            {
              mistake: "Drawing geometric or spatial data with the default aspect",
              why: "aspect='auto' stretches the axes box to the canvas: circles become ellipses, angles distort, distances lie in one direction.",
              fix: "ax.set_aspect('equal') whenever both axes share a unit — geometry, maps, images, fields.",
            },
            {
              mistake: "Assuming figsize=(5, 5) makes the aspect equal",
              why: "A square CANVAS is not a square DATA BOX: titles, tick labels and the legend consume margins, so the plot area is rarely square even on square paper.",
              fix: "Aspect is about data units, not canvas inches: set_aspect('equal') does the actual pinning.",
            },
            {
              mistake: "Wondering why the panel shrank after set_aspect('equal')",
              why: "With adjustable='box' the axes box is the thing that yields to the ratio — a wide panel hosting equal aspect becomes narrow.",
              fix: "That shrinkage is the honesty at work; adjust the FIGURE size or accept the whitespace, or use adjustable='datalim' to keep the box and expand limits instead.",
            },
          ],
          related: [
            { name: "ax.axis('equal')", relation: "the quick spelling of set_aspect('equal')" },
            { name: "fig.set_size_inches", relation: "canvas inches; combine with equal aspect to control surrounding whitespace" },
            { name: "ax.imshow", relation: "image display, which sets equal aspect for you (Part I)" },
          ],
          applications: [
            "Geometry and trigonometry: circles, vectors, angles",
            "Maps and spatial data: distances that must mean the same thing both ways",
            "Images and heatmaps: square pixels stay square (Part I)",
          ],
        },
        {
          kind: "plotDemo",
          title: "The honest circle, before and after",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

t = np.linspace(0, 2 * np.pi, 200)
circle_x, circle_y = np.cos(t), np.sin(t)

# two WIDE panels stacked vertically: the auto-aspect lie is dramatic here
fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(9, 5.5))

ax1.plot(circle_x, circle_y, color="#b91c1c", lw=2)
ax1.plot([0, 1], [0, 0], color="gray", ls=":", lw=1.2)
ax1.set_title("aspect='auto': the unit circle is an ellipse", loc="left",
              fontsize=11)
ax1.set_ylabel("y (units)")

ax2.plot(circle_x, circle_y, color="#0f766e", lw=2)
ax2.plot([0, 1], [0, 0], color="gray", ls=":", lw=1.2)
ax2.set_aspect("equal")
ax2.set_title("aspect='equal': radius is radius", loc="left",
              fontsize=11)
ax2.set_xlabel("x (units)")
ax2.set_ylabel("y (units)")

fig.suptitle("Same code, same data, one honesty switch apart",
             fontsize=12)

print("aspects:", ax1.get_aspect(), "vs", ax2.get_aspect())`,
          figureNote:
            "Identical circle code in both panels; only the bottom sets aspect='equal'. Top: the wide panel stretches the unit circle into a wide, flat ellipse — the dotted radius line runs visibly further than the circle stands tall, so 'distance' means different things per direction. Bottom: one data unit is one screen distance both ways; the axes box shrank to honor the ratio (leaving side whitespace — that is adjustable='box' yielding), the circle closes, and the radius reads as the same length in every direction.",
          caption: "aspect='equal' is not a preference for geometric data — it is the difference between a circle and a lie.",
        },
        {
          kind: "tryIt",
          title: "Size a figure for its destination, then verify the pixels",
          task: "Build a wide (10 x 4) canvas for the six-week trend, then prove the pixel arithmetic three ways: print figsize x fig.dpi for the working canvas, resize the SAME figure to square (5, 5) with set_size_inches and print it, and finally compute what pixels a dpi-200 export would produce (width_inches x 200) — no saving needed.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]

# TODO 1: create the canvas at (10, 4) and draw the trend with markers
fig, ax = None, None

# TODO 2: print working pixels = figsize * fig.dpi

# TODO 3: resize the same figure to (5, 5) and print the new size

# TODO 4: compute the pixel width a dpi=200 export would have
#          (width in inches * 200)
`,
        },
        {
          kind: "callout",
          tone: "tip",
          title: "The destination rule for figsize",
          text: "Size the figure for where it will be READ. Report single column: ~6.5 in wide. Slide deck: match the slide's content width (often 10-12 in at 16:9). Dashboard tile: whatever the grid gives you. Print figure with fine detail: same inches, higher savefig dpi. Choosing after the fact — 'it looked small so I exported it bigger' — is how figures end up blurry or enormous; inches are a design decision, dpi is a delivery decision.",
        },
      ],
      terms: [
        {
          term: "figsize",
          definition: "The Figure's size in (width, height) INCHES — a physical, printable size. Default (6.4, 4.8). Layout (text, panels, spacing) happens in these units.",
        },
        {
          term: "dpi",
          definition: "Dots per inch: the sampling density of a raster output. pixels = inches x dpi. Figure dpi (working) and savefig dpi (output) are independent knobs.",
        },
        {
          term: "aspect ratio",
          definition: "The data-unit-to-screen-distance ratio between axes. 'auto' stretches freely; 'equal' pins one unit to one distance — mandatory when axes share units.",
        },
        {
          term: "raster vs vector",
          definition: "Raster (PNG, JPG) stores pixels — dpi matters. Vector (SVG, PDF) stores shapes — dpi is deferred until someone rasterizes. See mp-63.",
        },
      ],
      mistakes: [
        {
          mistake: "Passing pixels to figsize",
          why: "figsize=(800, 600) creates an 800 x 600 INCH canvas — absurdly large, slow, and memory-hungry.",
          fix: "Inches only. 800x600 pixels at dpi 100 is figsize=(8, 6).",
        },
        {
          mistake: "Fixing cramped charts by shrinking fonts",
          why: "The canvas is the constraint; shrinking text to fit makes everything unreadable at final size.",
          fix: "Grow figsize (or split panels) so 9-11pt text fits comfortably.",
        },
        {
          mistake: "Geometric data drawn with aspect='auto'",
          why: "Auto stretches the plot box to the canvas; circles become ellipses and measured angles lie.",
          fix: "ax.set_aspect('equal') for shared-unit axes. (A square canvas alone does NOT do it.)",
        },
      ],
      takeaways: [
        "figsize is inches — the physical size figures keep in documents; choose it for the reading destination (wide trends, square relationships, tall rankings).",
        "pixels = inches x dpi; figure dpi and savefig dpi are independent, and vector formats ignore dpi until rasterized.",
        "set_size_inches resizes later; get_size_inches x dpi computes the working pixel size.",
        "aspect='equal' is the honesty switch for geometry, maps and images; a square canvas is not a substitute.",
        "Size for layout, dpi for sharpness — never confuse a design decision with a delivery decision.",
      ],
      quiz: [
        {
          id: "mp-13-q1",
          prompt: "A figure of figsize (6, 4) is saved with fig.savefig('out.png', dpi=300). How big is the PNG in pixels?",
          options: [
            {
              text: "1800 x 1200 — inches times the save dpi",
              correct: true,
              feedback: "Right: 6 x 300 = 1800 and 4 x 300 = 1200. The save dpi multiplies the physical inches.",
            },
            {
              text: "600 x 400 — the figure's default dpi applies",
              correct: false,
              feedback: "That would ignore the dpi=300 you passed to savefig, which overrides for that file.",
            },
            {
              text: "6 x 4 — PNGs store inches",
              correct: false,
              feedback: "PNGs store pixels; the inches are what the dpi multiplies.",
            },
            {
              text: "It depends on the screen it is viewed on",
              correct: false,
              feedback: "Pixel dimensions are fixed in the file; screens only affect how big those pixels LOOK.",
            },
          ],
          explanation: "pixels = inches x dpi, using the dpi given at save time: 6x4 inches at 300 dpi is 1800x1200 pixels.",
        },
        {
          id: "mp-13-q2",
          prompt: "Your labels are cramped on a 4x3 figure. What is the professionally correct first move?",
          options: [
            {
              text: "Raise dpi to 300",
              correct: false,
              feedback: "More pixels per inch, same layout: the same crowding, just sharper.",
            },
            {
              text: "Shrink all fonts until nothing overlaps",
              correct: false,
              feedback: "Readable point sizes sacrificed to a small canvas; the figure becomes unreadable at final size.",
            },
            {
              text: "Increase figsize so the same fonts get more room",
              correct: true,
              feedback: "Yes — the canvas is the constraint. Layout re-flows in inches while text keeps readable point sizes.",
            },
            {
              text: "Export as SVG so it scales",
              correct: false,
              feedback: "Vector output scales without blur but the layout relationship (text vs space) is unchanged — still cramped.",
            },
          ],
          explanation: "Cramped is a layout problem: grow the canvas. dpi and format affect sharpness and scaling, not spacing.",
        },
        {
          id: "mp-13-q3",
          prompt: "A unit circle drawn on a 6x6 figure still looks like an ellipse. Why?",
          options: [
            {
              text: "The circle needs more sample points",
              correct: false,
              feedback: "100 points is plenty smooth; distortion from unequal aspect is a geometry problem, not resolution.",
            },
            {
              text: "6x6 is too small; a 10x10 figure would fix it",
              correct: false,
              feedback: "Bigger square canvas, same asymmetric margins, same lie — the aspect setting is the missing piece.",
            },
            {
              text: "Circles need scatter, not plot",
              correct: false,
              feedback: "Any artist distorts identically under auto aspect; the drawing call is not the issue.",
            },
            {
              text: "Square canvas is not square DATA BOX — margins for ticks and labels leave a non-square plot area, and aspect is still 'auto'",
              correct: true,
              feedback: "Exactly. Only set_aspect('equal') pins data units to equal screen distance; canvas inches do not.",
            },
          ],
          explanation: "aspect='equal' makes one data unit one screen distance on both axes; a square figsize alone never guarantees that.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-14
    {
      slug: "mp-14",
      title: "Typography and Text",
      minutes: 30,
      summary:
        "The type system: points and font sizes, the four dials (size, weight, style, family), the default hierarchy from suptitle down to annotation, ax.text with its alignment and coordinate systems, and rcParams for figure-wide consistency.",
      kind: "coding",
      objectives: [
        "Explain what a point is and read the default type hierarchy (titles > labels > ticks > annotations) from rcParams",
        "Place free text with ax.text in data or axes-fraction coordinates, controlling horizontal and vertical alignment",
        "Set size, weight, style and family on any text artist — at creation, via set_* methods, or globally with rcParams",
        "Design a deliberate type hierarchy for a figure so the eye reads title, then axes, then detail in that order",
      ],
      why: "Every word on a chart is typeset, and typesetting is a hierarchy machine: before the reader consciously reads anything, the SIZES have already told them what is headline, what is context, and what is fine print. matplotlib ships a sensible default hierarchy — titles at 'large', axis labels and tick labels at 'medium', relative to a base font size of 10 points — and almost nobody looks at it, which means almost nobody can fix it when a figure's type goes wrong: titles that whisper, tick labels that shout, every annotation fighting for first glance. This lesson makes the system visible: the point as the unit of type, the four dials every text artist shares (size, weight, style, family), ax.text for placing words anywhere in any coordinate system, and rcParams for making one decision apply to a whole figure. Mathematical typesetting (subscripts, Greek, equations) deliberately waits for mp-28; this lesson is the typographic foundation it will stand on.",
      blocks: [
        {
          kind: "text",
          text: "Type on a chart is measured in **points** — 1 point is 1/72 of an inch, the same unit since the days of metal type. A default matplotlib tick label is 10 points tall; on a 100-dpi canvas that is roughly 14 pixels. Every text you have set so far (titles, labels, legend entries) is a **Text artist** with the same four dials: **size** (points), **weight** (light/normal/bold), **style** (normal/italic), and **family** (the font itself — the default is DejaVu Sans). Type design for a figure means walking those four dials deliberately across a hierarchy of roles.",
        },
        {
          kind: "heading",
          text: "The default hierarchy, read from the source",
        },
        {
          kind: "code",
          title: "What every figure starts with: the rcParams type system",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

# the base size everything else is relative to
print("base font.size:      ", plt.rcParams["font.size"])

# the hierarchy: each role's size, relative to that base
print("axes.titlesize:      ", plt.rcParams["axes.titlesize"],
      "->", plt.rcParams["font.size"] * 1.2, "pt")
print("axes.labelsize:      ", plt.rcParams["axes.labelsize"],
      "->", plt.rcParams["font.size"], "pt")
print("xtick.labelsize:     ", plt.rcParams["xtick.labelsize"],
      "->", plt.rcParams["font.size"], "pt")
print("legend.fontsize:     ", plt.rcParams["legend.fontsize"],
      "->", plt.rcParams["font.size"], "pt")

# weights and families
print("axes.titleweight:    ", plt.rcParams["axes.titleweight"])
print("font.family default: ", plt.rcParams["font.family"])
print("available sans families include DejaVu Sans:",
      "DejaVu Sans" in plt.rcParams["font.sans-serif"])`,
          output: `base font.size:       10.0
axes.titlesize:       large -> 12.0 pt
axes.labelsize:       medium -> 10.0 pt
xtick.labelsize:      medium -> 10.0 pt
legend.fontsize:      medium -> 10.0 pt
axes.titleweight:     normal
font.family default:  ['sans-serif']
available sans families include DejaVu Sans: True`,
          explain: [
            "The words 'large' and 'medium' are RELATIVE sizes: multiply by font.size (10) to get points — 12pt titles, 10pt everything else.",
            "So the out-of-the-box hierarchy is exactly two steps: titles 20% larger than the rest. A deliberate design usually adds one or two more.",
            "titleweight 'normal' is why default titles are not bold — bold is a choice you make per figure.",
            "font.family 'sans-serif' resolves through the font.sans-serif list, where DejaVu Sans (matplotlib's bundled font) comes first.",
          ],
        },
        {
          kind: "text",
          text: "The roles in descending order of a reader's attention: **suptitle** (scope) > **title** (finding) > **axis labels** (meaning + units) > **tick labels** (measurement) > **legend entries** (identity) > **annotations** (notes on specific points). The working hierarchy used across this course: suptitle 13-14pt bold, titles 12-13pt, axis labels 11pt, tick labels 9-10pt (often grayed), legend 9pt, annotations 8-9pt. That is four visible steps — enough for the eye to know the order without a single word being read.",
        },
        {
          kind: "plotDoc",
          name: "ax.text",
          purpose: "Place free text anywhere on the axes — annotations, notes, in-chart callouts.",
          signature: "ax.text(x, y, s, fontdict=None, **kwargs)",
          purposeDetail:
            "Titles and labels have dedicated setters because they have dedicated jobs; ax.text is the general instrument: any string, at any (x, y), in whichever coordinate system you declare. The critical pairing is position + alignment: (x, y) says where the text's ANCHOR sits, and ha/va (horizontal/vertical alignment) say which part of the text that anchor is — default ha='left', va='baseline', so (x, y) is the text's left baseline. Setting ha='center', va='center' makes (x, y) the text's middle, the natural choice for labels pinned to data points.",
          params: [
            { name: "x, y", type: "float", required: true, description: "Anchor position — in DATA coordinates by default, or axes fractions with transform=ax.transAxes (0-1 across the plot box), or figure fractions with transform=fig.transFigure.", example: "ax.text(0.5, 0.95, 'note', transform=ax.transAxes)" },
            { name: "s", type: "str", required: true, description: "The text itself. Inline markup: $...$ for math (mp-28).", example: "s='peak week'" },
            { name: "ha", type: "'left' | 'center' | 'right'", description: "Horizontal alignment of the anchor: which edge (or center) sits at x. Default 'left'.", example: "ha='center'" },
            { name: "va", type: "'top' | 'center' | 'bottom' | 'baseline'", description: "Vertical alignment of the anchor at y. Default 'baseline' — not 'center', which surprises people.", example: "va='center'" },
            { name: "fontsize, fontweight, fontstyle, color", type: "Text properties", description: "The four dials plus color, at placement time.", example: "fontsize=9, color='#555555'" },
            { name: "transform", type: "Transform", description: "Declares the coordinate system of (x, y): ax.transData (default), ax.transAxes (0-1 across the plot box), fig.transFigure.", example: "transform=ax.transAxes" },
          ],
          returns: {
            type: "Text",
            description: "The placed artist: set_position/set_text/set_fontsize later; get_position/get_ha/get_va to audit.",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]

fig, ax = plt.subplots(figsize=(7, 4))
ax.plot(weeks, durian, marker="o")

# data coordinates: pinned to the last data point
t1 = ax.text(6, 232, "232 orders", ha="left", va="center",
             fontsize=9)

# axes fractions: pinned to the plot box, survives limit changes
t2 = ax.text(0.02, 0.95, "weeks 4-6: acceleration",
             transform=ax.transAxes, fontsize=9, color="#555555")

print("t1 pos (data):  ", t1.get_position(), "ha/va:", t1.get_ha(), t1.get_va())
print("t2 pos (axes):  ", t2.get_position(), "ha/va:", t2.get_ha(), t2.get_va())

# the alignment audit: same point, three anchors
for ha in ("left", "center", "right"):
    t = ax.text(3, 150, f"ha={ha}", ha=ha, fontsize=8, alpha=0.0)
    print(f"anchor ha={ha:6} -> x=3 is the text's {t.get_ha()} edge")`,
          exampleOutput: `t1 pos (data):   (6, 232) ha/va: left center
t2 pos (axes):   (0.02, 0.95) ha/va: left baseline
anchor ha=left   -> x=3 is the text's left edge
anchor ha=center -> x=3 is the text's center edge
anchor ha=right  -> x=3 is the text's right edge`,
          commonMistakes: [
            {
              mistake: "Assuming (x, y) is the text's center",
              why: "Defaults are ha='left', va='baseline': the anchor is the left edge of the text's baseline. Text placed 'at' a point extends up and to the right of it.",
              fix: "ha='center', va='center' when the text should sit ON the point — the annotation default you actually wanted.",
            },
            {
              mistake: "Data-coordinate notes that drift when limits change",
              why: "Default transform is data coordinates: zoom out and your corner note sails into the middle of the plot; change the data and it moves.",
              fix: "Frame-anchored notes want transform=ax.transAxes with (0-1) coordinates — 'upper left' is (0.02, 0.95).",
            },
            {
              mistake: "Fighting overlap by shrinking one text at a time",
              why: "Sizes chosen in isolation collide; hierarchy is a SYSTEM, and fixing one element breaks the next.",
              fix: "Decide the ladder first (e.g. 13/11/9/8pt), apply it everywhere, then nudge positions — or let the layout engine place things (Part E).",
            },
          ],
          related: [
            { name: "ax.annotate", relation: "text plus an arrow — pointing at things is its whole job (mp-29)" },
            { name: "ax.set_title / set_xlabel", relation: "specialized placements built on the same Text properties" },
            { name: "fig.text", relation: "figure-coordinate sibling — anywhere on the canvas, outside any Axes" },
          ],
          applications: [
            "In-chart callouts: labeling a peak, a dip, a crossing point",
            "Corner notes: data source, date, 'preliminary results'",
            "Conditional annotations: 'target reached' pinned where it happened",
          ],
        },
        {
          kind: "heading",
          text: "Two coordinate systems for text (and why the second one exists)",
        },
        {
          kind: "text",
          text: "The `(x, y)` you pass means different things depending on the declared `transform`. Default: **data coordinates** — the same numbers as your plotted points, so text pins to data ('this spike, right here'). The alternative you will use constantly: **axes fractions** via `transform=ax.transAxes` — (0, 0) is the plot box's bottom-left corner, (1, 1) its top-right, regardless of data values or limits. Notes that belong to the FRAME ('source: weekly reports', 'dashed = forecast') go in axes fractions, because they must survive zooming, rescaling and data updates. A third system, figure fractions (`transform=fig.transFigure`), covers the whole canvas — that is where the coordinates explorer below lets you feel all three at once.",
        },
        {
          kind: "plotViz",
          title: "One point, three coordinate systems",
          caption:
            "Drag the point and watch its address change in data units, axes fractions and figure fractions. The same x, y string means three different places depending on which transform you declare — this is exactly the choice ax.text's transform= argument gives you.",
          mode: "coordinates",
          point: { x: 3, y: 180 },
          limits: { xmin: 0, xmax: 7, ymin: 0, ymax: 260 },
        },
        {
          kind: "heading",
          text: "Global decisions: rcParams",
        },
        {
          kind: "text",
          text: "Setting sizes one artist at a time works until the third chart. For figure-wide consistency, set the knobs once: `plt.rcParams['font.size'] = 11` moves the whole relative hierarchy up together (titles become 13.2pt, everything else 11pt); `plt.rcParams['axes.titlesize'] = 13` retunes one role; `plt.rcParams['axes.titleweight'] = 'bold'` makes every title bold. These are process-wide settings, so in a script that makes several figures, set them at the top or use a style context (`with plt.rc_context({'font.size': 12}): ...`) to scope the change. Full theming with style sheets is Part O's subject (mp-65); here you only need the four or five knobs that matter.",
        },
        {
          kind: "code",
          title: "One knob, the whole ladder: rc_context in action",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]

with plt.rc_context({"font.size": 11, "axes.titleweight": "bold"}):
    fig, ax = plt.subplots(figsize=(7, 4))
    ax.plot(weeks, durian, marker="o")
    title_artist = ax.set_title("Inside rc_context: the whole ladder moved",
                               loc="left")
    ax.set_xlabel("Week")
    ax.set_ylabel("Orders (count per week)")
    title_size = title_artist.get_fontsize()
    title_weight = title_artist.get_fontweight()

print("title size inside context:", title_size, "pt (11 x 1.2)")
print("title weight:", title_weight)
print("font.size after context:", plt.rcParams["font.size"], " <- restored")`,
          output: `title size inside context: 13.2 pt (11 x 1.2)
title weight: bold
font.size after context: 10.0  <- restored`,
          explain: [
            "rc_context is a with-block: the settings apply inside and are restored on exit — the scoped way to style one figure.",
            "font.size 11 scales every RELATIVE size: the 'large' title becomes 11 x 1.2 = 13.2pt without touching titlesize itself.",
            "After the block, font.size is back to 10 — proof the context restored the defaults.",
            "For whole-session consistency, set the same keys on plt.rcParams directly (Part O formalizes this into styles).",
          ],
        },
        {
          kind: "plotDemo",
          title: "The type hierarchy, composed",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(8)
minutes = rng.normal(26, 6, 80)

fig, ax = plt.subplots(figsize=(7.5, 4.4))

# the ladder, applied: 13 / 11 / 9 / 8
ax.hist(minutes, bins=12, color="#0f766e", edgecolor="white")

fig.suptitle("Deliveries center near 26 minutes, mild right tail",
             fontsize=13, fontweight="bold", y=0.99)
panel_title = ax.set_title("80 seeded deliveries, 12 bins", loc="left",
             fontsize=11, color="#333333")
ax.set_xlabel("Delivery time (minutes)", fontsize=11)
ax.set_ylabel("Deliveries (count)", fontsize=11)
ax.tick_params(axis="both", labelsize=9, labelcolor="#555555")

mean = float(np.mean(minutes))
ax.axvline(mean, color="gray", ls="--", lw=1.1)
ax.text(mean + 0.4, 0.95, f"mean = {mean:.1f} min",
        transform=ax.get_yaxis_transform(),
        ha="left", va="top", fontsize=8, color="#555555")

print("ladder: suptitle", fig._suptitle.get_fontsize(),
      "| title", panel_title.get_fontsize(),
      "| ticks", ax.get_xticklabels()[0].get_fontsize())`,
          figureNote:
            "Read it as the eye does: the bold 13pt suptitle states the finding; the 11pt gray title narrows the scope; 11pt axis labels carry the units; gray 9pt ticks measure; and the 8pt annotation names the mean line without competing with anything. Four visible size steps, two ink levels (near-black for claims, gray for machinery) — that is a complete typographic system on one histogram. The annotation uses get_yaxis_transform() so x stays in data units (at the mean) while y is an axes fraction (95% up) — a hybrid worth noticing.",
          caption: "Suptitle 13 bold, panel title 11, labels 11, ticks 9 gray, annotation 8: the course-standard ladder composed on one chart.",
        },
        {
          kind: "tryIt",
          title: "Compose a hierarchy for a two-series chart",
          task: "The starter chart has default type — everything 10pt. Apply the course ladder: suptitle 13 bold ('Durian Delight — six weeks'), finding title 11 left-aligned, axis labels 11 with units, ticks 9 via tick_params, and a data-pinned ax.text at the last durian point saying '232 orders' with center alignment, fontsize 9. Print the ladder back: suptitle size/weight, title size, first tick label size.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]

fig, ax = plt.subplots(figsize=(7.5, 4.2))
ax.plot(weeks, durian, marker="o", label="durian")
ax.plot(weeks, mango, marker="s", label="mango")

# TODO 1: suptitle 13 bold + finding title 11, loc="left"
#          (capture what set_title returns: t = ax.set_title(...))
# TODO 2: axis labels 11pt with units
# TODO 3: tick_params labelsize 9
# TODO 4: ax.text at (6, 232) "232 orders", ha="center", fontsize 9

t = None  # will hold the title artist once you create it
print("suptitle:", fig._suptitle.get_fontsize() if fig._suptitle else None)
print("title:   ", t.get_fontsize() if t is not None else None)
print("ticks:   ", ax.get_xticklabels()[0].get_fontsize())
`,
        },
        {
          kind: "callout",
          tone: "info",
          title: "What deliberately waits for later parts",
          text: "Mathematical typesetting — $x^2$, Greek letters, real equations via mathtext — is mp-28 (Part G), building directly on this lesson's Text properties. Arrows and callouts (annotate) are mp-29. Figure-wide style sheets (mplstyle files, full theming) are mp-65 (Part O). If you came here wanting those, the ladder you just learned is the prerequisite they assume.",
        },
      ],
      terms: [
        {
          term: "point",
          definition: "1/72 of an inch — the unit of font size. A 10pt label on a 100-dpi canvas is roughly 14 pixels tall.",
        },
        {
          term: "type hierarchy",
          definition: "The deliberate ladder of sizes/weights across a figure's text roles: suptitle > title > labels > ticks > legend > annotations.",
        },
        {
          term: "alignment (ha / va)",
          definition: "Which part of a text artist sits at its anchor point: horizontal (left/center/right) and vertical (top/center/bottom/baseline). Defaults: left, baseline.",
        },
        {
          term: "transform",
          definition: "The declared coordinate system of a position: ax.transData (data units), ax.transAxes (0-1 across the plot box), fig.transFigure (0-1 across the canvas).",
        },
        {
          term: "relative size",
          definition: "A size word ('small', 'medium', 'large') multiplied by rcParams['font.size'] to yield points — how the default hierarchy stays proportional when the base moves.",
        },
      ],
      mistakes: [
        {
          mistake: "Assuming ax.text's (x, y) is the text's center",
          why: "Defaults are ha='left', va='baseline': the anchor is the left end of the baseline, so text extends up-right from the point you named.",
          fix: "ha='center', va='center' to sit the text ON a data point; audit with get_ha()/get_va().",
        },
        {
          mistake: "Frame notes written in data coordinates",
          why: "Data-coordinated text drifts when limits or data change; a corner note can end up mid-plot after a zoom.",
          fix: "transform=ax.transAxes with (0-1) coordinates: (0.02, 0.95) is a stable upper-left.",
        },
        {
          mistake: "Every text sized independently until something collides",
          why: "Sizes chosen in isolation have no system to resolve collisions; fixing one overlap creates the next.",
          fix: "Choose the ladder first (13/11/9/8pt), apply it in one pass (or via rc_context), then adjust positions only.",
        },
      ],
      takeaways: [
        "Type is measured in points (1/72 inch); every text on a figure shares the four dials: size, weight, style, family.",
        "The default hierarchy is font.size=10 with titles at 'large' (12pt) and everything else 'medium' (10pt) — two steps, worth knowing and worth extending.",
        "ax.text places free text in data coordinates by default; transform=ax.transAxes pins text to the frame, surviving zooms and data changes.",
        "Alignment is half of placement: ha/va choose which part of the text sits at the anchor; defaults are left + baseline, not center.",
        "rc_context scopes figure-wide type decisions; full style sheets arrive in Part O.",
      ],
      quiz: [
        {
          id: "mp-14-q1",
          prompt: "With rcParams['font.size'] = 10 (default), how large is a title using the default 'large' titlesize?",
          options: [
            {
              text: "10 pixels",
              correct: false,
              feedback: "Type is measured in POINTS (1/72 inch), and pixels depend on dpi.",
            },
            {
              text: "10 points — same as everything else",
              correct: false,
              feedback: "'large' is not the base; it is one step (1.2x) above it.",
            },
            {
              text: "14 points — 'large' is an absolute size",
              correct: false,
              feedback: "Nothing about the relative words is absolute; they multiply the current font.size.",
            },
            {
              text: "12 points — 'large' is a relative word multiplied by the base size (1.2 x 10)",
              correct: true,
              feedback: "Correct: relative sizes scale with font.size, which is why moving the base moves the whole ladder proportionally.",
            },
          ],
          explanation: "Relative size words multiply font.size: 'large' = 1.2 x 10 = 12pt titles by default.",
        },
        {
          id: "mp-14-q2",
          prompt: "You want a 'data: weekly reports, 2026' note pinned to the chart's lower-left corner, stable across zooms. Which placement is right?",
          options: [
            {
              text: "ax.text(0.02, 0.04, 'data: ...') with no transform",
              correct: false,
              feedback: "Without transform, those are DATA coordinates — a note at (0.02, 0.04) that zooming will relocate.",
            },
            {
              text: "ax.text(0.02, 0.04, 'data: ...', transform=ax.transAxes)",
              correct: true,
              feedback: "Yes — axes fractions are frame coordinates: (0, 0) is the plot box corner, immune to limits and data.",
            },
            {
              text: "ax.set_title('data: ...', loc='left')",
              correct: false,
              feedback: "Titles live above the axes; a source note belongs inside the frame or in the caption.",
            },
            {
              text: "ax.legend() with the note as one entry",
              correct: false,
              feedback: "A legend entry needs an artist, carries a style preview, and moves with 'best' placement — wrong tool for a frame note.",
            },
          ],
          explanation: "Frame-pinned text uses axes-fraction coordinates via transform=ax.transAxes; data coordinates drift with the data.",
        },
        {
          id: "mp-14-q3",
          prompt: "ax.text(5, 100, 'peak') places text whose left-baseline sits at (5, 100). What single change centers the text ON that point?",
          options: [
            {
              text: "Add fontsize=9",
              correct: false,
              feedback: "Size does not affect where the anchor sits on the text.",
            },
            {
              text: "Add transform=ax.transAxes",
              correct: false,
              feedback: "That changes the coordinate SYSTEM of (5, 100) — which would move the note entirely — not the alignment.",
            },
            {
              text: "Add ha='center', va='center'",
              correct: true,
              feedback: "Right — alignment declares which part of the text the anchor holds; center/center makes the point the text's middle.",
            },
            {
              text: "Use ax.annotate instead",
              correct: false,
              feedback: "annotate has the same alignment defaults to learn; the tool is not the issue.",
            },
          ],
          explanation: "ha/va choose the anchor's part of the text: center/center is the 'sit on the point' alignment.",
        },
      ],
    },
  ],

  exercises: [
    {
      id: "mpc-b1",
      tier: "beginner",
      title: "Label a chart until it passes the stranger test",
      prompt:
        "The starter draws two series with no titles, labels or legend. Give the chart all three sentences: a finding-style title (left-aligned) that says durian leads mango in every week, axis labels with units ('Week', 'Orders (count per week)'), labels on both artists and a frameless legend. Then print the audit block — title, xlabel, ylabel and the legend entries — exactly as the starter already does, so every line reads back a real value.",
      hint: "ax.set_title('...', loc='left'); ax.set_xlabel('Week'); ax.set_ylabel('Orders (count per week)'); label='durian' on each plot call; ax.legend(frameon=False).",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]

fig, ax = plt.subplots()
ax.plot(weeks, durian, marker="o")
ax.plot(weeks, mango, marker="s")

# TODO: title (finding, loc="left"), xlabel, ylabel with units,
#       label= on both artists, frameless legend

print("title:  ", ax.get_title(loc="left"))
print("xlabel: ", ax.get_xlabel())
print("ylabel: ", ax.get_ylabel())
print("legend: ", [t.get_text() for t in ax.legend_.get_texts()])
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
ax.set_title("Durian leads mango in every week", loc="left")
ax.set_xlabel("Week")
ax.set_ylabel("Orders (count per week)")
ax.legend(frameon=False)

print("title:  ", ax.get_title(loc="left"))
print("xlabel: ", ax.get_xlabel())
print("ylabel: ", ax.get_ylabel())
print("legend: ", [t.get_text() for t in ax.legend_.get_texts()])
`,
      expectedOutput: `title:   Durian leads mango in every week
xlabel:  Week
ylabel:  Orders (count per week)
legend:  ['durian', 'mango']`,
      concepts: ["set_title", "set_xlabel", "set_ylabel", "legend", "label="],
    },
    {
      id: "mpc-b2",
      tier: "beginner",
      title: "Own the window and rename the ticks",
      prompt:
        "The starter plots six weeks of orders with default limits and numeric ticks. Take control: pad the x window to (0.5, 6.5) so no marker is clipped, pin the y window's bottom to 0 while leaving the top automatic, and rename the x ticks to 'W1' through 'W6' using the correct two-call pattern. Print the x window, the y window and the tick labels to prove all three took effect.",
      hint: "ax.set_xlim(0.5, 6.5); ax.set_ylim(0, None); ax.set_xticks(weeks) then ax.set_xticklabels(['W1',...]) — positions first, names second.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]

fig, ax = plt.subplots()
ax.plot(weeks, durian, marker="o")

# TODO 1: pad the x window to (0.5, 6.5)
# TODO 2: pin the y bottom to 0, top automatic
# TODO 3: x ticks at 1..6 named W1..W6 (two-call pattern)

print("xlim:    ", ax.get_xlim())
print("ylim:    ", ax.get_ylim())
print("xlabels: ", [t.get_text() for t in ax.get_xticklabels()])
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]

fig, ax = plt.subplots()
ax.plot(weeks, durian, marker="o")
ax.set_xlim(0.5, 6.5)
ax.set_ylim(0, None)
ax.set_xticks(weeks)
ax.set_xticklabels(["W1", "W2", "W3", "W4", "W5", "W6"])

print("xlim:    ", ax.get_xlim())
print("ylim:    ", ax.get_ylim())
print("xlabels: ", [t.get_text() for t in ax.get_xticklabels()])
`,
      expectedOutput: `xlim:     (np.float64(0.5), np.float64(6.5))
ylim:     (np.float64(0.0), np.float64(237.6))
xlabels:  ['W1', 'W2', 'W3', 'W4', 'W5', 'W6']`,
      concepts: ["set_xlim", "set_ylim", "set_xticks", "set_xticklabels"],
    },
    {
      id: "mpc-b3",
      tier: "beginner",
      title: "Furnish the chart: minimal spines and a quiet grid",
      prompt:
        "The starter draws seven days of delivery times with every default on. Apply the minimal style: hide the top and right spines, and turn on a quiet y-only grid (alpha 0.3, dashed). Then add one claim: the mean delivery time as a dashed gray horizontal reference line labeled 'seven-day average' in the legend. Print the spine states, whether y gridlines are visible, and the reference line's y position rounded to one decimal.",
      hint: "ax.spines['top'].set_visible(False) (and 'right'); ax.grid(True, axis='y', alpha=0.3, ls='--'); mean = sum(minutes)/len(minutes); ax.axhline(mean, color='gray', ls='--', label='seven-day average').",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

days = [1, 2, 3, 4, 5, 6, 7]
minutes = [24, 29, 26, 31, 25, 22, 28]

fig, ax = plt.subplots()
ax.plot(days, minutes, marker="o", label="deliveries")

# TODO 1: hide top and right spines
# TODO 2: quiet y-only grid (alpha=0.3, dashed)
# TODO 3: labeled mean reference line

ax.legend(frameon=False)
print("top hidden:   ", not ax.spines["top"].get_visible())
print("right hidden: ", not ax.spines["right"].get_visible())
print("y grid on:    ", any(l.get_visible() for l in ax.yaxis.get_gridlines()))
print("ref line y:   ", round(ax.lines[-1].get_ydata()[0], 1))
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

days = [1, 2, 3, 4, 5, 6, 7]
minutes = [24, 29, 26, 31, 25, 22, 28]

fig, ax = plt.subplots()
ax.plot(days, minutes, marker="o", label="deliveries")
ax.spines["top"].set_visible(False)
ax.spines["right"].set_visible(False)
ax.grid(True, axis="y", alpha=0.3, ls="--")

mean = sum(minutes) / len(minutes)
ax.axhline(mean, color="gray", ls="--", label="seven-day average")

ax.legend(frameon=False)
print("top hidden:   ", not ax.spines["top"].get_visible())
print("right hidden: ", not ax.spines["right"].get_visible())
print("y grid on:    ", any(l.get_visible() for l in ax.yaxis.get_gridlines()))
print("ref line y:   ", round(ax.lines[-1].get_ydata()[0], 1))
`,
      expectedOutput: `top hidden:    True
right hidden:  True
y grid on:     True
ref line y:    26.4`,
      concepts: ["spines", "grid", "axhline", "reference line"],
    },
    {
      id: "mpc-b4",
      tier: "beginner",
      title: "Two spellings, one artist: fmt versus keywords",
      prompt:
        "Prove to yourself that the fmt shorthand and the keyword spellings are the same machinery. Draw three lines on one Axes: line one with the pure fmt 'rs--' (red squares dashed); line two with pure keywords color='r', marker='s', linestyle='--'; line three with the mixed spelling 's--' plus color='#b45309'. Then print each line's color, marker and linestyle, and a final boolean stating whether lines one and two are identical in all three properties.",
      hint: "Unpack the returned artists: (l1,) = ax.plot(x, y, 'rs--'). Compare with l1.get_color(), get_marker(), get_linestyle().",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

x = [1, 2, 3]

fig, ax = plt.subplots()
# TODO 1: (l1,) = ax.plot(x, [1, 2, 3], "rs--")
# TODO 2: (l2,) = ax.plot(x, [2, 3, 4], color="r", marker="s", linestyle="--")
# TODO 3: (l3,) = ax.plot(x, [3, 4, 5], "s--", color="#b45309")

l1 = l2 = l3 = None
for name, l in (("l1", l1), ("l2", l2), ("l3", l3)):
    print(name, "-", l)
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

x = [1, 2, 3]

fig, ax = plt.subplots()
(l1,) = ax.plot(x, [1, 2, 3], "rs--")
(l2,) = ax.plot(x, [2, 3, 4], color="r", marker="s", linestyle="--")
(l3,) = ax.plot(x, [3, 4, 5], "s--", color="#b45309")

for name, l in (("l1", l1), ("l2", l2), ("l3", l3)):
    print(name, "-", l.get_color(), l.get_marker(), l.get_linestyle())

same = (l1.get_color(), l1.get_marker(), l1.get_linestyle()) == \\
       (l2.get_color(), l2.get_marker(), l2.get_linestyle())
print("fmt and keywords identical:", same)
`,
      expectedOutput: `l1 - r s --
l2 - r s --
l3 - #b45309 s --
fmt and keywords identical: True`,
      concepts: ["fmt string", "color", "marker", "linestyle", "Line2D getters"],
    },
    {
      id: "mpc-i1",
      tier: "intermediate",
      title: "The complete title stack with an outside legend",
      prompt:
        "Build a two-panel figure (1x2, figsize (10, 3.8)) comparing durian and mango weekly orders. Give each panel its own left-aligned finding title, an xlabel of 'Week', and a shared ylabel on the left panel only ('Orders (count per week)'). Add a figure-level suptitle ('Durian Delight — six weeks of orders', bold, fontsize 13). Because both series appear together in the left panel, place its legend OUTSIDE the data area using bbox_to_anchor=(1.02, 1) with loc='upper left' and a legend title 'product'. Print both panel titles, the suptitle, and the legend entries.",
      hint: "fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 3.8)); fig.suptitle(..., fontweight='bold', fontsize=13); ax1.legend(bbox_to_anchor=(1.02, 1), loc='upper left', title='product').",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 3.8))

# TODO 1: left panel — both series, labels, outside legend with title 'product'
# TODO 2: right panel — durian only, its own finding title
# TODO 3: shared ylabel on the left panel, 'Week' on both
# TODO 4: suptitle, bold 13

print("titles:  ", [ax.get_title(loc="left") for ax in (ax1, ax2)])
print("suptitle:", fig._suptitle.get_text())
print("legend:  ", [t.get_text() for t in ax1.legend_.get_texts()])
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 3.8))

ax1.plot(weeks, durian, marker="o", label="durian")
ax1.plot(weeks, mango, marker="s", label="mango")
ax1.set_title("Durian leads mango in every week", loc="left")
ax1.set_xlabel("Week")
ax1.set_ylabel("Orders (count per week)")
ax1.legend(bbox_to_anchor=(1.02, 1), loc="upper left",
           frameon=False, title="product")

ax2.plot(weeks, durian, marker="o", color="#0f766e")
ax2.set_title("Durian nearly doubled in six weeks", loc="left")
ax2.set_xlabel("Week")

fig.suptitle("Durian Delight — six weeks of orders",
             fontsize=13, fontweight="bold", y=0.99)

print("titles:  ", [ax.get_title(loc="left") for ax in (ax1, ax2)])
print("suptitle:", fig._suptitle.get_text())
print("legend:  ", [t.get_text() for t in ax1.legend_.get_texts()])
`,
      expectedOutput: `titles:   ['Durian leads mango in every week', 'Durian nearly doubled in six weeks']
suptitle: Durian Delight — six weeks of orders
legend:   ['durian', 'mango']`,
      concepts: ["suptitle", "set_title", "bbox_to_anchor", "legend title"],
    },
    {
      id: "mpc-i2",
      tier: "intermediate",
      title: "Log scale with decade ticks on growth data",
      prompt:
        "A test stand doubles its weekly orders: 30, 60, 120, 240, 480, 960. Draw the growth with markers on a figure of (7, 4.2), set the y axis to log scale, and give the y axis explicit power ticks at [30, 100, 300, 1000] labeled ['30', '100', '300', '1000'] so the reader can measure inside the decades. Left-align a title about what the straight line means, then print the y scale, the y tick positions, and the per-week growth ratios rounded to two decimals (they should all be 2.0).",
      hint: "ax.set_yscale('log'); ax.set_yticks([30, 100, 300, 1000]); ax.set_yticklabels(['30', '100', '300', '1000']); ratios via a list comprehension over zip(ys, ys[1:]).",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
doubling = [30, 60, 120, 240, 480, 960]

fig, ax = plt.subplots(figsize=(7, 4.2))
ax.plot(weeks, doubling, marker="o")

# TODO 1: log y scale
# TODO 2: y ticks [30, 100, 300, 1000] with plain labels
# TODO 3: left-aligned finding title about constant doubling

print("yscale:", ax.get_yscale())
print("yticks:", ax.get_yticks())
print("ratios:", [round(b / a, 2) for a, b in zip(doubling, doubling[1:])])
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
doubling = [30, 60, 120, 240, 480, 960]

fig, ax = plt.subplots(figsize=(7, 4.2))
ax.plot(weeks, doubling, marker="o")
ax.set_yscale("log")
ax.set_yticks([30, 100, 300, 1000])
ax.set_yticklabels(["30", "100", "300", "1000"])
ax.set_title("A straight line on log axes: orders double every week",
             loc="left")
ax.set_xlabel("Week")
ax.set_ylabel("Orders (count per week)")

print("yscale:", ax.get_yscale())
print("yticks:", ax.get_yticks())
print("ratios:", [round(b / a, 2) for a, b in zip(doubling, doubling[1:])])
`,
      expectedOutput: `yscale: log
yticks: [  30  100  300 1000]
ratios: [2.0, 2.0, 2.0, 2.0, 2.0]`,
      concepts: ["set_yscale", "log scale", "set_yticks", "set_yticklabels"],
    },
    {
      id: "mpc-i3",
      tier: "intermediate",
      title: "The argument chart: average and event lines",
      prompt:
        "Turn a plain trend into an argument. Draw the six weeks of durian orders with markers on a (7.5, 4.2) canvas. Add TWO labeled claims: a horizontal dashed gray line at the six-week mean labeled 'six-week average', and a vertical dotted gray line at week 4 (the menu redesign) labeled 'menu redesign', drawn only up to 60% of the axes height (axes fractions). Style minimally: hide top and right spines, faint y-only grid, frameless legend upper-left. Print the mean rounded to one decimal, how many weeks sit above the mean, and the vertical line's x position.",
      hint: "mean = sum(durian)/len(durian); ax.axhline(mean, color='gray', ls='--', label='six-week average'); ax.axvline(4, color='gray', ls=':', ymin=0, ymax=0.6, label='menu redesign').",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]

fig, ax = plt.subplots(figsize=(7.5, 4.2))
ax.plot(weeks, durian, marker="o", label="durian orders")

# TODO 1: labeled mean axhline (dashed gray)
# TODO 2: labeled axvline at week 4 (dotted, ymax=0.6)
# TODO 3: minimal furniture + frameless legend

mean = sum(durian) / len(durian)
print("mean:          ", round(mean, 1))
print("weeks above:   ", sum(1 for d in durian if d > mean))
print("event line at x:", ax.lines[-1].get_xdata()[0])
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]

fig, ax = plt.subplots(figsize=(7.5, 4.2))
ax.plot(weeks, durian, marker="o", label="durian orders")

mean = sum(durian) / len(durian)
ax.axhline(mean, color="gray", ls="--", lw=1.2,
           label="six-week average")
ax.axvline(4, color="gray", ls=":", lw=1.2, ymin=0, ymax=0.6,
           label="menu redesign")

ax.spines["top"].set_visible(False)
ax.spines["right"].set_visible(False)
ax.grid(True, axis="y", alpha=0.3, ls="--", lw=0.7)
ax.legend(frameon=False, loc="upper left", fontsize=9)

print("mean:          ", round(mean, 1))
print("weeks above:   ", sum(1 for d in durian if d > mean))
print("event line at x:", ax.lines[-1].get_xdata()[0])
`,
      expectedOutput: `mean:           170.2
weeks above:    3
event line at x: 4`,
      concepts: ["axhline", "axvline", "reference lines", "spines", "grid"],
    },
    {
      id: "mpc-i4",
      tier: "intermediate",
      title: "The pixel budget: verify inches-times-dpi from the file",
      prompt:
        "You are asked for a report figure that is 1200 pixels wide at 200 dpi. Work backwards and prove it. Create a (6, 4) canvas, draw any simple line, and save it to an in-memory PNG at dpi=200. Read the PNG header (bytes 16-24, big-endian two unsigned ints) and print the pixel dimensions, the computed inches (pixels / 200), and a boolean confirming the width is exactly 1200. Also print fig.dpi after saving to show the canvas dpi was untouched.",
      hint: "import io, struct; buf = io.BytesIO(); fig.savefig(buf, format='png', dpi=200); w, h = struct.unpack('>II', buf.getvalue()[16:24]).",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import io, struct

fig, ax = plt.subplots(figsize=(6, 4))
ax.plot([1, 2, 3], [1, 4, 9], marker="o")

# TODO: save to an in-memory PNG at dpi=200, read the header,
#       print pixels, inches (px/200), and width == 1200

print("fig.dpi after save:", fig.dpi)
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import io, struct

fig, ax = plt.subplots(figsize=(6, 4))
ax.plot([1, 2, 3], [1, 4, 9], marker="o")

buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=200)
w, h = struct.unpack(">II", buf.getvalue()[16:24])

print("pixels: ", w, "x", h)
print("inches: ", w / 200, "x", h / 200)
print("width is 1200:", w == 1200)
print("fig.dpi after save:", fig.dpi)
`,
      expectedOutput: `pixels:  1200 x 800
inches:  6.0 x 4.0
width is 1200: True
fig.dpi after save: 100.0`,
      concepts: ["figsize", "dpi", "savefig", "pixel arithmetic"],
    },
    {
      id: "mpc-a1",
      tier: "advanced",
      title: "A four-series identity system, audited",
      prompt:
        "Build a chart of all three products plus their weekly total, with an identity system that survives grayscale: durian teal solid circles, mango amber dashed squares, pineapple indigo dotted triangles, and the total dark gray dash-dot with NO markers (it is a summary, not data). All four must differ in linestyle, and the three products must also differ in marker. Write the redundancy audit yourself: print each series' color, linestyle and marker, then two booleans — all four linestyles distinct, and the three product markers distinct.",
      hint: "Draw the total FIRST so the data series sit on top, or last and accept the layering; audit via [(l.get_label(), l.get_linestyle(), l.get_marker()) for l in ax.lines]. Marker 'None' reads back as 'None'.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]
pineapple = [60, 58, 71, 66, 74, 69]
total = [d + m + p for d, m, p in zip(durian, mango, pineapple)]

fig, ax = plt.subplots()

# TODO: draw the three products + total with the specified style system,
#       all with label= for the legend

# the audit
specs = [(l.get_label(), l.get_color(), l.get_linestyle(), l.get_marker())
         for l in ax.lines]
for label, color, ls, marker in specs:
    print(f"{label:10} color={color} ls={ls} marker={marker}")
lss = [ls for _, _, ls, _ in specs]
markers = [m for label, _, _, m in specs if label != "total"]
print("linestyles all distinct:", len(set(lss)) == 4)
print("product markers distinct:", len(set(markers)) == 3)
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]
pineapple = [60, 58, 71, 66, 74, 69]
total = [d + m + p for d, m, p in zip(durian, mango, pineapple)]

fig, ax = plt.subplots(figsize=(7.5, 4.4))
ax.plot(weeks, total, color="#444444", ls="-.", label="total")
ax.plot(weeks, durian, color="#0f766e", ls="-", marker="o", label="durian")
ax.plot(weeks, mango, color="#b45309", ls="--", marker="s", label="mango")
ax.plot(weeks, pineapple, color="#4338ca", ls=":", marker="^",
        label="pineapple")
ax.set_title("Every product grew; the total nearly doubled", loc="left")
ax.set_xlabel("Week")
ax.set_ylabel("Orders (count per week)")
ax.legend(frameon=False, fontsize=9)

specs = [(l.get_label(), l.get_color(), l.get_linestyle(), l.get_marker())
         for l in ax.lines]
for label, color, ls, marker in specs:
    print(f"{label:10} color={color} ls={ls} marker={marker}")
lss = [ls for _, _, ls, _ in specs]
markers = [m for label, _, _, m in specs if label != "total"]
print("linestyles all distinct:", len(set(lss)) == 4)
print("product markers distinct:", len(set(markers)) == 3)
`,
      expectedOutput: `total      color=#444444 ls=-. marker=None
durian     color=#0f766e ls=- marker=o
mango      color=#b45309 ls=-- marker=s
pineapple  color=#4338ca ls=: marker=^
linestyles all distinct: True
product markers distinct: True`,
      concepts: ["style system", "redundancy", "set_prop_cycle alternative", "audit"],
    },
    {
      id: "mpc-a2",
      tier: "advanced",
      title: "Debug the five broken charts",
      prompt:
        "The starter is a chart with five defects, and its audit prints FAIL for each. Diagnose all five from the audit output and fix them: (1) the title is a chart-type name, not a finding; (2) the y label has no units; (3) the bar chart's y window does not start at zero (the zero-baseline law); (4) the x tick labels were set WITHOUT setting fixed ticks first; (5) the grid runs on both axes at full strength. Rewrite the chart so every audit line prints PASS — keep the printed audit block unchanged.",
      hint: "Fix order: set_xticks(range(4)) before set_xticklabels; set_ylim(0, None); grid(True, axis='y', alpha=0.3, ls='--'); title states a finding like 'Colombo leads every city'; ylabel gains '(count, six-week total)'.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
totals = [1021, 912, 634, 498]

fig, ax = plt.subplots()
ax.bar(range(4), totals)
ax.set_title("Bar chart of city totals")
ax.set_ylabel("Total")
ax.set_ylim(400, 1100)                     # defect 3
ax.set_xticklabels(cities)                  # defect 4: no set_xticks
ax.grid(True)                               # defect 5

# the audit — every line must PASS in your fixed version
title = ax.get_title(loc="left")
xlabel_ok = [t.get_text() for t in ax.get_xticklabels()] == cities
audit = {
    "title states a finding": "leads" in title or "grew" in title or "most" in title,
    "ylabel carries units": "(" in ax.get_ylabel(),
    "y window starts at zero": ax.get_ylim()[0] == 0,
    "x labels are the cities": xlabel_ok,
    "grid is y-only and quiet": ax.yaxis._major_tick_kw.get("gridOn", False)
                                and not ax.xaxis._major_tick_kw.get("gridOn", False),
}
for check, passed in audit.items():
    print(f"{check:26} {'PASS' if passed else 'FAIL'}")
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

cities = ["Colombo", "Kandy", "Galle", "Jaffna"]
totals = [1021, 912, 634, 498]

fig, ax = plt.subplots()
ax.bar(range(4), totals)
ax.set_title("Colombo leads every city in six-week totals", loc="left")
ax.set_ylabel("Orders (count, six-week total)")
ax.set_ylim(0, None)
ax.set_xticks(range(4))
ax.set_xticklabels(cities)
ax.grid(True, axis="y", alpha=0.3, ls="--")

title = ax.get_title(loc="left")
xlabel_ok = [t.get_text() for t in ax.get_xticklabels()] == cities
audit = {
    "title states a finding": "leads" in title or "grew" in title or "most" in title,
    "ylabel carries units": "(" in ax.get_ylabel(),
    "y window starts at zero": ax.get_ylim()[0] == 0,
    "x labels are the cities": xlabel_ok,
    "grid is y-only and quiet": ax.yaxis._major_tick_kw.get("gridOn", False)
                                and not ax.xaxis._major_tick_kw.get("gridOn", False),
}
for check, passed in audit.items():
    print(f"{check:26} {'PASS' if passed else 'FAIL'}")
`,
      expectedOutput: `title states a finding     PASS
ylabel carries units       PASS
y window starts at zero    PASS
x labels are the cities    PASS
grid is y-only and quiet   PASS`,
      concepts: ["debugging", "title conventions", "units", "zero baseline", "ticks", "grid"],
    },
    {
      id: "mpc-a3",
      tier: "advanced",
      title: "The honest circle, engineered end to end",
      prompt:
        "Draw a unit circle twice in a (9, 5) figure with two WIDE panels stacked vertically (2 rows, 1 column): top panel with default aspect, bottom panel with aspect='equal'. Style the honest panel in the course furniture (minimal spines, faint grid, finding title) and the dishonest panel with a title that says what is wrong with it. Then verify the geometry from the objects themselves: force a layout with fig.canvas.draw(), print both aspects, and for each panel compute the circle's on-screen WIDTH and HEIGHT in pixels — the absolute difference between transforming (-1, 0) to (1, 0) and (0, -1) to (0, 1) through the axes' transform — so you can see the top panel stretches x while the bottom panel keeps width equal to height.",
      hint: "t = np.linspace(0, 2*np.pi, 200); fig.canvas.draw() BEFORE reading transforms (aspect applies at layout time); pixel span = abs(transform(b) - transform(a)) on the matching coordinate. get_aspect() returns 'auto' or the numeric ratio 1.0.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

t = np.linspace(0, 2 * np.pi, 200)
xs, ys = np.cos(t), np.sin(t)

fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(9, 5))

# TODO 1: draw the circle in both panels
# TODO 2: set aspect equal ONLY on the bottom panel
# TODO 3: titles that state what each panel shows
# TODO 4: fig.canvas.draw() so transforms reflect the final layout

def span_px(ax, a, b):
    pa = ax.transData.transform(a)
    pb = ax.transData.transform(b)
    return round(float(abs(pb[0] - pa[0]) + abs(pb[1] - pa[1])), 1)

print("top aspect:   ", ax1.get_aspect())
print("bottom aspect:", ax2.get_aspect())
print("top circle:   width", span_px(ax1, (-1, 0), (1, 0)),
      "px, height", span_px(ax1, (0, -1), (0, 1)), "px")
print("bottom circle: width", span_px(ax2, (-1, 0), (1, 0)),
      "px, height", span_px(ax2, (0, -1), (0, 1)), "px")
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

t = np.linspace(0, 2 * np.pi, 200)
xs, ys = np.cos(t), np.sin(t)

fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(9, 5))

ax1.plot(xs, ys, color="#b91c1c", lw=2)
ax1.set_title("aspect='auto': the unit circle is an ellipse", loc="left")
ax1.set_ylabel("y (units)")

ax2.plot(xs, ys, color="#0f766e", lw=2)
ax2.set_aspect("equal")
ax2.set_title("aspect='equal': radius is radius", loc="left")
ax2.set_xlabel("x (units)")
ax2.set_ylabel("y (units)")
ax2.spines["top"].set_visible(False)
ax2.spines["right"].set_visible(False)
ax2.grid(True, alpha=0.3, ls="--", lw=0.7)

fig.canvas.draw()

def span_px(ax, a, b):
    pa = ax.transData.transform(a)
    pb = ax.transData.transform(b)
    return round(float(abs(pb[0] - pa[0]) + abs(pb[1] - pa[1])), 1)

print("top aspect:   ", ax1.get_aspect())
print("bottom aspect:", ax2.get_aspect())
print("top circle:   width", span_px(ax1, (-1, 0), (1, 0)),
      "px, height", span_px(ax1, (0, -1), (0, 1)), "px")
print("bottom circle: width", span_px(ax2, (-1, 0), (1, 0)),
      "px, height", span_px(ax2, (0, -1), (0, 1)), "px")
`,
      expectedOutput: `top aspect:    auto
bottom aspect: 1.0
top circle:   width 634.1 px, height 159.1 px
bottom circle: width 159.1 px, height 159.1 px`,
      concepts: ["aspect", "transData", "geometry honesty", "circle"],
    },
    {
      id: "mpc-a4",
      tier: "advanced",
      title: "The readability audit: certify your own chart",
      prompt:
        "Build the most readable chart you can from the delivery data (80 seeded times, rng normal(26, 6)): a histogram with the full type ladder (suptitle 13 bold finding, panel title 11 gray scope, labels 11 with units, ticks 9 gray), minimal furniture, a faint y grid, and a labeled dashed gray axvline at the mean with an 8pt annotation naming it. Then write the certification block: print the ladder (suptitle size/weight, title size, tick size), the furniture states (top/right hidden, y grid on), the mean line position rounded to one decimal, and a final boolean 'certified' that is True only when every single check passes.",
      hint: "Structure the certification as a dict of booleans like the audits in this part, then all(audit.values()). fig._suptitle holds the suptitle artist; ax.title the panel title; ax.get_xticklabels()[0].get_fontsize() a tick size.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(8)
minutes = rng.normal(26, 6, 80)
mean = float(np.mean(minutes))

fig, ax = plt.subplots(figsize=(7.5, 4.4))

# TODO 1: histogram, 12 bins, with the full type ladder and minimal furniture
# TODO 2: labeled dashed mean axvline + 8pt annotation
# TODO 3: certification block (see prompt)

print("certified:", True)
`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(8)
minutes = rng.normal(26, 6, 80)
mean = float(np.mean(minutes))

fig, ax = plt.subplots(figsize=(7.5, 4.4))
ax.hist(minutes, bins=12, color="#0f766e", edgecolor="white")

fig.suptitle("Deliveries center near 26 minutes, mild right tail",
             fontsize=13, fontweight="bold", y=0.99)
panel_title = ax.set_title("80 seeded deliveries, 12 bins", loc="left",
             fontsize=11, color="#333333")
ax.set_xlabel("Delivery time (minutes)", fontsize=11)
ax.set_ylabel("Deliveries (count)", fontsize=11)
ax.tick_params(axis="both", labelsize=9, labelcolor="#555555")
ax.spines["top"].set_visible(False)
ax.spines["right"].set_visible(False)
ax.grid(True, axis="y", alpha=0.3, ls="--", lw=0.7)

ax.axvline(mean, color="gray", ls="--", lw=1.1, label="mean")
ax.text(mean + 0.4, 0.95, f"mean = {mean:.1f} min",
        transform=ax.get_yaxis_transform(),
        ha="left", va="top", fontsize=8, color="#555555")

audit = {
    "suptitle 13 bold": (fig._suptitle.get_fontsize() == 13
                         and fig._suptitle.get_fontweight() == "bold"),
    "title 11": panel_title.get_fontsize() == 11,
    "ticks 9": ax.get_xticklabels()[0].get_fontsize() == 9,
    "top hidden": not ax.spines["top"].get_visible(),
    "right hidden": not ax.spines["right"].get_visible(),
    "y grid on": any(l.get_visible() for l in ax.yaxis.get_gridlines()),
    "mean line placed": abs(ax.lines[-1].get_xdata()[0] - mean) < 1e-9,
}
for check, passed in audit.items():
    print(f"{check:18} {'PASS' if passed else 'FAIL'}")
print("mean line at:", round(mean, 1))
print("certified:", all(audit.values()))
`,
      expectedOutput: `suptitle 13 bold   PASS
title 11           PASS
ticks 9            PASS
top hidden         PASS
right hidden       PASS
y grid on          PASS
mean line placed   PASS
mean line at: 25.9
certified: True`,
      concepts: ["type hierarchy", "audit", "axvline", "annotation", "certification"],
    },
  ],

  assessment: [
    {
      id: "mpc-as-1",
      prompt: "Why does this course insist titles state findings rather than chart types?",
      options: [
        { text: "Because search engines index titles better that way", correct: false, feedback: "Possibly true of web pages, irrelevant to figure design." },
        { text: "Because matplotlib renders finding-style titles in a larger font", correct: false, feedback: "Font size is unrelated to wording; any title can be any size." },
        { text: "Because chart-type names can crash older matplotlib versions", correct: false, feedback: "Titles are plain strings; no string has ever crashed a renderer." },
        { text: "The title is the chart's one guaranteed read; a finding ('Orders doubled') tells the reader what to see, while a type name ('Bar chart') repeats what the eyes already report", correct: true, feedback: "Exactly — the title is prime reading real estate; spending it on the chart type wastes it." },
      ],
      explanation: "The title is the one sentence every reader reads; make it the conclusion the chart supports.",
    },
    {
      id: "mpc-as-2",
      prompt: "ax.legend() shows an empty box and stderr warns 'No artists with labels found'. The correct fix?",
      options: [
        { text: "Upgrade matplotlib", correct: false, feedback: "Every version behaves this way by design; it is not a bug." },
        { text: "Pass the names as a list: ax.legend(['a', 'b'])", correct: false, feedback: "The list form maps by position and silently lies when the drawing order changes — the brittle escape hatch, not the fix." },
        { text: "Call ax.legend() before the plot calls", correct: false, feedback: "Backwards: there would be even less to collect at that moment." },
        { text: "Add label='name' to each artist at draw time, then call ax.legend() again", correct: true, feedback: "Right — the legend collects label= values at call time; that is the documented and maintainable pattern." },
      ],
      explanation: "Legends are built from labels collected from artists at call time: label= first, legend() second.",
    },
    {
      id: "mpc-as-3",
      prompt: "Two bar charts side by side claim to compare cities. Panel A's y window is (0, 500), panel B's is (400, 500). What is wrong?",
      options: [
        { text: "Nothing: each panel is internally consistent", correct: false, feedback: "Internally maybe, but the comparison the pair invites is geometrically dishonest." },
        { text: "Panel B truncates the zero baseline, so its bar lengths encode nothing comparable — the two panels cannot be honestly compared", correct: true, feedback: "Correct: bar length is measured from zero; a cut baseline multiplies meaning and defeats cross-panel comparison." },
        { text: "The windows must be identical, including the top", correct: false, feedback: "A shared bottom (zero) is the law; matching tops is a courtesy, not the requirement." },
        { text: "Bar charts should never set limits manually", correct: false, feedback: "The opposite: bars are exactly the chart type where you MUST pin the bottom to zero." },
      ],
      explanation: "Bars encode value by length from a zero baseline; truncate the baseline and the lengths lie.",
    },
    {
      id: "mpc-as-4",
      prompt: "On a log y axis, equal screen distance between tick marks means what?",
      options: [
        { text: "Equal percentages of the axis range", correct: false, feedback: "Close in spirit but not the mechanism: log is ratio-based per step, not range-based." },
        { text: "Equal value differences — same as linear", correct: false, feedback: "That is the linear scale's contract; log breaks it deliberately." },
        { text: "Equal RATIOS — 10-to-100 occupies the same distance as 100-to-1000", correct: true, feedback: "Right: log spends distance on multiplication, which is why constant-factor growth draws straight." },
        { text: "Nothing measurable without a colorbar", correct: false, feedback: "Colorbars encode a third variable; axis geometry needs none." },
      ],
      explanation: "Log axes convert ratios to distances: read them by factors, not differences.",
    },
    {
      id: "mpc-as-5",
      prompt: "ax.axhline(150, xmin=0, xmax=3) — what renders?",
      options: [
        { text: "A full-width line at y=150: xmax=3 means 300% of the axes width and is silently clipped to the right edge", correct: true, feedback: "Correct — xmin/xmax are 0-1 axes fractions; out-of-range values clip quietly instead of erroring." },
        { text: "A line from x=0 to x=3 at y=150", correct: false, feedback: "That reading treats them as data units; data-unit spans belong to ax.plot([0, 3], [150, 150])." },
        { text: "Three stacked lines at y=150", correct: false, feedback: "One line; xmax is an endpoint, not a count." },
        { text: "A ValueError for xmax > 1", correct: false, feedback: "No error, which is precisely why the trap ships silently." },
      ],
      explanation: "axhline/axvline spans are axes fractions; clipping, not errors, handles out-of-range values.",
    },
    {
      id: "mpc-as-6",
      prompt: "You need the eleventh series on one Axes. Why is riding the default property cycle no longer safe?",
      options: [
        { text: "matplotlib refuses to draw more than ten artists per Axes", correct: false, feedback: "No such limit; the failure is visual duplication, not a crash." },
        { text: "The cycle has ten slots and wraps, so series 11 silently duplicates series 1's color", correct: true, feedback: "Exactly: tab10 wraps at ten, and the legend cannot tell the pair apart." },
        { text: "The eleventh color is always white and invisible", correct: false, feedback: "There is no eleventh color — the first one comes around again." },
        { text: "The cycle slows down past ten series", correct: false, feedback: "Performance is not the issue; identity is." },
      ],
      explanation: "Past ten series the cycle repeats; design styles explicitly or facet the chart (Part E).",
    },
    {
      id: "mpc-as-7",
      prompt: "A colleague reports their 6x4 figure exported at dpi=300 'looks the same but the file is huge'. What actually happened?",
      options: [
        { text: "savefig dpi always overrides fig.dpi, corrupting the layout", correct: false, feedback: "It overrides for the file only, and layout (in points and inches) is untouched." },
        { text: "The figure grew to 18x12 inches", correct: false, feedback: "Inches never changed; dpi multiplies into pixels, not into figsize." },
        { text: "The export is 1800x1200 pixels — same layout, three times the sampling density, hence the size; inches set layout, dpi sets density", correct: true, feedback: "Right: pixels = inches x dpi. The picture is identical in composition, sampled more finely." },
        { text: "PNG cannot handle 300 dpi and fell back", correct: false, feedback: "PNG handles arbitrary densities; the header literally stores 1800x1200." },
      ],
      explanation: "Inches own layout, dpi owns sampling: 6x4 at 300 dpi is 1800x1200 pixels of the same figure.",
    },
    {
      id: "mpc-as-8",
      prompt: "Which text placement survives a reader zooming and the analyst changing the data range?",
      options: [
        { text: "ax.text(0.02, 0.95, 'source: weekly reports', transform=ax.transAxes)", correct: true, feedback: "Correct — axes fractions are frame coordinates: the note stays in the upper-left of the plot box whatever the data does." },
        { text: "ax.text(0.02, 0.95, 'source: weekly reports')", correct: false, feedback: "Without the transform those are data coordinates — the note drifts with every limit change." },
        { text: "ax.set_xlabel('source: weekly reports')", correct: false, feedback: "Axis labels are pinned to the axis, not the corner, and mean something else entirely." },
        { text: "ax.set_title('source: weekly reports', loc='left')", correct: false, feedback: "A title sits above the axes; a source note belongs inside the frame." },
      ],
      explanation: "transform=ax.transAxes declares frame coordinates (0-1 across the plot box): the stable home for notes that belong to the chart, not the data.",
    },
  ],

  project: {
    title: "The Readability Makeover: from default draft to finished figure",
    brief:
      "Part B's project built four charts that chose the right TYPE; this project takes one of them — the weekly orders trend — and makes it READABLE, applying every layer of Part C in a single figure. You start from a deliberately default draft (unlabeled, full furniture, autopilot axes, default type) and transform it into a finished report figure: a finding-style title stack (suptitle for scope), axis labels with units, deliberate limits with a padded window, renamed ticks speaking the reader's language, minimal furniture (hidden top/right spines, quiet y-only grid), one labeled reference line carrying the argument (the six-week average), a redundant style system for the three products, a wide canvas sized for a report, and the full typographic ladder. The transformation is not decoration: each change must be justified by a printed audit that certifies the figure passes the stranger test, the zero-baseline test, the redundancy test and the ladder test — the same machine-checked discipline this course's own verifier uses on its examples.",
    requirements: [
      "One Figure, wide format (11 x 4.5) — sized for a report's full content width — with a suptitle stating the scope (stand and period) at 13pt bold",
      "Three product series (durian, mango, pineapple) drawn with a redundant identity system: each differs in color AND linestyle AND marker",
      "Finding-style left-aligned panel title; axis labels with units ('Week', 'Orders (count per week)')",
      "Padded x window (no clipped edge markers) and a y window anchored at 0 with headroom to 400",
      "X ticks renamed to W1..W6; tick labels styled 9pt gray via tick_params",
      "Minimal furniture: top and right spines hidden; quiet dashed y-only grid (alpha 0.3)",
      "One labeled reference claim: dashed gray axhline at the six-week mean of total orders",
      "A printed certification block in which every check is True: title/label presence, redundancy distinctness, spine states, grid state, reference line position, and the type ladder (suptitle 13, title 11, ticks 9)",
    ],
    steps: [
      "Set up the data: weeks 1-6 and the three product order lists from the Durian Delight spine; compute the six-week mean of the weekly totals for the reference line.",
      "Create the canvas at figsize (11, 4.5) and draw the three series with the redundant style system (teal solid circles, amber dashed squares, indigo dotted triangles), each with label=.",
      "Build the title stack: bold 13pt suptitle naming stand and period; left-aligned finding title naming the growth story.",
      "Label both axes with units, set the padded x window (0.5, 6.5) and the zero-anchored y window (0, 400).",
      "Rename the x ticks to W1..W6 with the two-call pattern, then style all tick labels 9pt gray with tick_params.",
      "Apply the minimal furniture: hide top and right spines; add the quiet y-only grid; add the labeled mean reference line.",
      "Add the frameless legend and write the certification block: collect every audit boolean (title, units, window, redundancy, spines, grid, ladder) and print each with PASS/FAIL plus the final certified verdict.",
      "Run the script until every check passes, then read your figure against the stranger test: can a cold reader say what it shows, what the axes mean, and which line is which, in five seconds?",
    ],
    starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

# --- the Durian Delight spine data ----------------------------------
weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]
pineapple = [60, 58, 71, 66, 74, 69]
totals = [d + m + p for d, m, p in zip(durian, mango, pineapple)]
mean_total = sum(totals) / len(totals)

# --- the draft: everything default ----------------------------------
fig, ax = plt.subplots(figsize=(11, 4.5))
ax.plot(weeks, durian)
ax.plot(weeks, mango)
ax.plot(weeks, pineapple)

# TODO 1: redundant style system + labels (color, linestyle, marker)
# TODO 2: title stack (suptitle 13 bold scope; left finding title)
# TODO 3: axis labels with units; padded x window; y window (0, 400)
# TODO 4: x ticks W1..W6 (two-call pattern); tick_params 9pt gray
# TODO 5: minimal furniture + quiet y grid + labeled mean axhline
# TODO 6: frameless legend + certification block, all checks True

print("draft drawn — make every check below PASS")
`,
    solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]
pineapple = [60, 58, 71, 66, 74, 69]
totals = [d + m + p for d, m, p in zip(durian, mango, pineapple)]
mean_total = sum(totals) / len(totals)

fig, ax = plt.subplots(figsize=(11, 4.5))
ax.plot(weeks, durian, color="#0f766e", ls="-", marker="o", label="durian")
ax.plot(weeks, mango, color="#b45309", ls="--", marker="s", label="mango")
ax.plot(weeks, pineapple, color="#4338ca", ls=":", marker="^",
        label="pineapple")

fig.suptitle("Durian Delight — six weeks of orders",
             fontsize=13, fontweight="bold", y=0.99)
panel_title = ax.set_title("Every product grew; durian pulled ahead after week 3",
                           loc="left", fontsize=11)
ax.set_xlabel("Week", fontsize=11)
ax.set_ylabel("Orders (count per week)", fontsize=11)
ax.set_xlim(0.5, 6.5)
ax.set_ylim(0, 400)

ax.set_xticks(weeks)
ax.set_xticklabels(["W1", "W2", "W3", "W4", "W5", "W6"])
ax.tick_params(axis="both", labelsize=9, labelcolor="#555555")

ax.spines["top"].set_visible(False)
ax.spines["right"].set_visible(False)
ax.grid(True, axis="y", alpha=0.3, ls="--", lw=0.7)
ax.axhline(mean_total, color="gray", ls="--", lw=1.2,
           label="mean weekly total")
ax.legend(frameon=False, fontsize=9)

audit = {
    "title stack present": bool(ax.get_title(loc="left")) and bool(fig._suptitle.get_text()),
    "units on ylabel": "(" in ax.get_ylabel(),
    "x window padded": ax.get_xlim() == (0.5, 6.5),
    "y window zero-anchored": ax.get_ylim()[0] == 0,
    "ticks renamed": [t.get_text() for t in ax.get_xticklabels()] == ["W1", "W2", "W3", "W4", "W5", "W6"],
    "redundant styles": len({l.get_linestyle() for l in ax.lines[:3]}) == 3
                        and len({l.get_marker() for l in ax.lines[:3]}) == 3,
    "minimal spines": not ax.spines["top"].get_visible()
                     and not ax.spines["right"].get_visible(),
    "quiet y grid": any(l.get_visible() for l in ax.yaxis.get_gridlines()),
    "mean reference placed": abs(ax.lines[-1].get_ydata()[0] - mean_total) < 1e-9,
    "type ladder": (fig._suptitle.get_fontsize() == 13
                    and panel_title.get_fontsize() == 11
                    and ax.get_xticklabels()[0].get_fontsize() == 9),
}
for check, passed in audit.items():
    print(f"{check:26} {'PASS' if passed else 'FAIL'}")
print("mean weekly total:", round(mean_total, 1))
print("certified:", all(audit.values()))
`,
    concepts: [
      "titles and labels",
      "suptitle",
      "limits and windows",
      "ticks and tick_params",
      "spines and grids",
      "reference lines",
      "style redundancy",
      "type hierarchy",
      "self-auditing figures",
    ],
    extension:
      "Add a second panel showing each product's share of the weekly total (stacked bars), sharing the x tick renaming and the type ladder, with its own finding title — one figure, two views, one consistent system. Then export at dpi=200 and verify the pixel width from the PNG header like mpc-i4.",
  },
};
