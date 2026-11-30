/**
 * PART D — COLOUR, COLORMAPS AND ACCESSIBILITY
 *
 * The part that treats color as information, not decoration: named colors,
 * hex and RGB(A) (mp-15); colormaps and their families (mp-16);
 * normalization and colorbars (mp-17); colorblind-safe design (mp-18).
 *
 * Every `output` field is the REAL output of running the code on the same
 * build the browser playground runs (matplotlib 3.8.4, numpy 2.0.2,
 * Python 3.12) — filled and verified by scripts/verify-mpl-outputs.ts.
 */
import type { MplPart } from "@/lib/mplcourse/types";

export const PART_D: MplPart = {
  letter: "D",
  title: "Colour, Colormaps and Accessibility",
  tagline: "Choosing color that communicates — for every reader",
  description:
    "Part C styled lines; Part D explains what color actually IS inside matplotlib and how to spend it responsibly. You will read and write every spelling of a color — names, hex, RGB tuples, cycle slots, RGBA with transparency — then climb from one color to a ruler of colors: colormaps. You will learn the five families (sequential, single-hue, diverging, qualitative, cyclic), how to build your own, and how the rainbow palette quietly lies. Then the machinery underneath: normalization, the math that turns your units into the 0-to-1 fractions a colormap consumes — linear, log, two-slope, power and boundary norms — and colorbars, the legend of color. Finally accessibility: roughly one in twelve men reads your chart without the red-green distinction you see, so Part D closes with colorblind simulation, grayscale checks and redundant encoding, so your figures survive every reader and every printer.",
  lessons: [
    // ------------------------------------------------------------- mp-15
    {
      slug: "mp-15",
      title: "Named Colors, Hex and RGB(A)",
      minutes: 30,
      summary:
        "Every way to spell a color in matplotlib — names, hex codes, RGB tuples, cycle slots — what each spelling really is, how to convert between them, and why alpha is the fourth channel that solves overplotting.",
      kind: "coding",
      objectives: [
        "Read and write all four spellings of a matplotlib color: names, hex strings, RGB(A) tuples and cycle slots like C0",
        "Decode a hex code by hand into its red, green and blue parts and verify the decode with matplotlib.colors",
        "Convert any color specification to RGBA and back to hex with to_rgba and to_hex, including 8-digit hex with alpha",
        "Use alpha to make dense scatter clouds readable instead of one black blob",
        "Explain when color encodes categories (qualitative) and when it encodes numbers (quantitative), and why the difference matters",
      ],
      why: "You have been typing color='#0f766e' and color='teal' since Part B without needing to know what those strings mean. Part D starts by opening the box: a color in matplotlib is just three numbers — red, green and blue intensities between 0 and 1 — plus an optional fourth, alpha, the transparency. Every spelling is a different way of writing those numbers. This matters for three practical reasons. First, designers hand you hex codes (#0f766e), data arrives as RGB values, and matplotlib accepts both, so you must translate fluently. Second, when a chart 'looks wrong' — too dense, too washed out, invisible on a projector — the fix is usually a channel value, and you can only set what you can read. Third, alpha is the standard cure for overplotting, the failure mode where a thousand points collapse into one black smear; one keyword turns the smear back into a density map. This lesson gives you complete command of the smallest unit of Part D: one color.",
      blocks: [
        {
          kind: "text",
          text: "In Part C you gave three series three colors and moved on. Now stop and ask: what IS `color='#0f766e'`? It is not a magic word — it is an address in a color space. A computer screen builds every color you have ever seen out of three lights: red, green and blue. Specify the three intensities and you have specified the color. Matplotlib accepts that specification in several costumes — a name (`'teal'`), a hex string (`'#0f766e'`), a tuple (`(0.06, 0.46, 0.43)`), a cycle slot (`'C0'`) — and this lesson makes you fluent in all of them, because color stops being decoration the moment you can read and write it as data.",
        },
        {
          kind: "heading",
          text: "What a color actually is: three numbers",
        },
        {
          kind: "text",
          text: "The **RGB model** mixes three light sources. Each channel runs from 0 (off) to 1 (full on): `(0, 0, 0)` is black, `(1, 1, 1)` is white, `(1, 0, 0)` is pure red, and teal — equal parts green and blue — is `(0, 0.502, 0.502)`. The tuple is the native language; every other spelling is a convenience that matplotlib converts into this tuple before drawing. The conversion utilities live in `matplotlib.colors`, and they work on ANY valid specification, which makes them the perfect translator's dictionary.",
        },
        {
          kind: "visual",
          title: "Anatomy of a hex color",
          ascii: `  # 0 f 7 6 6 e
  | | | | | |
  | +-----+----- two digits for GREEN : 0x76 = 118 -> 118/255 = 0.463
  +-------+------- two digits for RED   : 0x0f =  15 ->  15/255 = 0.059
          +------- two digits for BLUE  : 0x6e = 110 -> 110/255 = 0.431

  each pair is one byte, 00 (0) .. ff (255), written in base 16
  '#0f766e' == (0.059, 0.463, 0.431) == matplotlib's teal-leaning brand tone`,
          caption: "Six hexadecimal characters are three bytes: red, green, blue — the same three numbers, written in base 16.",
        },
        {
          kind: "code",
          title: "One color, four spellings — and the translator's dictionary",
          output: `teal            -> (r=0.000, g=0.502, b=0.502, a=1.00)
#0f766e         -> (r=0.059, g=0.463, b=0.431, a=1.00)
C0              -> (r=0.122, g=0.467, b=0.706, a=1.00)
(0.1, 0.2, 0.3) -> (r=0.100, g=0.200, b=0.300, a=1.00)`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors

# four spellings of (almost) the same idea
named = mcolors.to_rgba("teal")            # a CSS name
from_hex = mcolors.to_rgba("#0f766e")      # the brand tone used all course
from_cycle = mcolors.to_rgba("C0")         # slot 0 of the default cycle
from_tuple = mcolors.to_rgba((0.1, 0.2, 0.3))  # plain RGB numbers

for label, rgba in [("teal", named), ("#0f766e", from_hex),
                    ("C0", from_cycle), ("(0.1, 0.2, 0.3)", from_tuple)]:
    r, g, b, a = rgba
    print(f"{label:15} -> (r={r:.3f}, g={g:.3f}, b={b:.3f}, a={a:.2f})")`,
        },
        {
          kind: "plotDoc",
          name: "matplotlib.colors.to_rgba",
          purpose: "Convert any color specification into the (r, g, b, a) tuple matplotlib actually draws with.",
          signature: "to_rgba(c, alpha=None)",
          purposeDetail:
            "The universal translator. Whatever you legally passed as color= — a name, a hex string, a cycle slot, an RGB or RGBA tuple — to_rgba returns the normalized 4-tuple of floats in [0, 1], with alpha defaulted to 1.0 if the input did not carry one. Pass the alpha keyword to OVERRIDE whatever the input carried (None means 'keep the input's alpha'). Use it whenever you need to compute with colors: measuring contrast, building palettes programmatically, or reporting what a chart actually drew.",
          params: [
            { name: "c", type: "color specification", required: true, description: "Any single color: name (`'teal'`), hex (`'#0f766e'`, 3/4/6/8 digits), RGB(A) tuple, `'C0'`-style cycle slot, or a grayscale string (`'0.5'`).", example: "to_rgba('tab:blue')" },
            { name: "alpha", type: "float or None", description: "If given, replaces the input's alpha. None (default) keeps whatever the specification carried.", example: "to_rgba('r', alpha=0.3)" },
          ],
          returns: {
            type: "(float, float, float, float)",
            description: "The color as (red, green, blue, alpha), each in [0, 1]. Raises ValueError('Invalid RGBA argument: ...') for anything it cannot parse.",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors

print(mcolors.to_rgba("teal"))
print(mcolors.to_rgba("#0f766e80"))        # 8-digit hex carries its own alpha
print(mcolors.to_rgba("r", alpha=0.3))     # keyword alpha OVERRIDES
print(mcolors.to_rgba("0.5"))              # grayscale string spec`,
          exampleOutput: `(0.0, 0.5019607843137255, 0.5019607843137255, 1.0)
(0.058823529411764705, 0.4627450980392157, 0.43137254901960786, 0.5019607843137255)
(1.0, 0.0, 0.0, 0.3)
(0.5, 0.5, 0.5, 1.0)`,
          commonMistakes: [
            {
              mistake: "Passing a bare float for gray: to_rgba(0.5)",
              why: "A raw Python float is not a valid color specification — only the STRING '0.5' is. The float raises ValueError: Invalid RGBA argument: 0.5.",
              fix: "Quote it: to_rgba('0.5') gives (0.5, 0.5, 0.5, 1.0). Or pass the full tuple (0.5, 0.5, 0.5).",
            },
            {
              mistake: "Expecting to_rgba to accept a list of colors",
              why: "to_rgba converts ONE color. A list raises ValueError, because the plural form has its own function: to_rgba_array.",
              fix: "Use mcolors.to_rgba_array(['#0f766e', 'teal']) for many colors at once — it returns an (N, 4) array.",
            },
            {
              mistake: "Forgetting the returned alpha when comparing colors",
              why: "Two colors equal in RGB but different in alpha (1.0 vs 0.5) compare unequal as tuples.",
              fix: "Compare the first three entries — rgba[:3] — when you mean 'same visible color'.",
            },
          ],
          related: [
            { name: "matplotlib.colors.to_rgb", relation: "the 3-tuple variant — drops alpha, handy when alpha is irrelevant" },
            { name: "matplotlib.colors.to_hex", relation: "the return trip: tuple back to a '#rrggbb' string" },
            { name: "matplotlib.colors.is_color_like", relation: "the validator: does matplotlib accept this at all?" },
          ],
          applications: [
            "Auditing a figure: read back the colors an artist actually drew",
            "Computing contrast ratios between text and background colors",
            "Deriving lighter/darker variants of a brand color programmatically",
          ],
          notes: "The 8-digit hex form '#rrggbbaa' is accepted everywhere matplotlib takes a color; to_hex only emits it if you pass keep_alpha=True.",
        },
        {
          kind: "heading",
          text: "Hexadecimal: reading the six characters",
        },
        {
          kind: "text",
          text: "Hexadecimal is base 16: after 9 the digits continue a=10, b=11, c=12, d=13, e=14, f=15. One hex digit is 16 values, so TWO hex digits cover 16 x 16 = 256 values — exactly one byte. That is the whole trick of the hex color: six characters are three bytes, one per channel, each running 00 (0) to ff (255). To decode by hand, convert each pair from base 16 and divide by 255. You should be able to do this because designers speak hex fluently and because reading a hex tells you a color's character at a glance: high first pair = reddish, high last pair = bluish, all pairs equal = gray.",
        },
        {
          kind: "code",
          title: "Decode a hex code by hand, then let matplotlib check you",
          output: `pairs      : ['0f', '76', '6e'] = [15, 118, 110] of 255
manual     : [0.0588, 0.4627, 0.4314]
matplotlib : [0.0588, 0.4627, 0.4314]
match      : True`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors

hexcode = "#0f766e"

# by hand: split into pairs, parse base 16, scale to 0..1
pairs = [hexcode[i:i + 2] for i in (1, 3, 5)]      # ['0f', '76', '6e']
manual = [int(p, 16) / 255 for p in pairs]

# matplotlib's answer
verified = mcolors.to_rgb(hexcode)

print("pairs      :", pairs, "=", [int(p, 16) for p in pairs], "of 255")
print("manual     :", [round(v, 4) for v in manual])
print("matplotlib :", [round(v, 4) for v in verified])
print("match      :", all(abs(a - b) < 1e-9 for a, b in zip(manual, verified)))`,
        },
        {
          kind: "table",
          title: "The four spellings of one color (and when each is natural)",
          headers: ["Spelling", "Example", "What it is", "Reach for it when"],
          rows: [
            ["Name", "'teal', 'tab:blue'", "A lookup in matplotlib's named-color tables", "Quick scripts, teaching, notebook drafts"],
            ["Hex string", "'#0f766e'", "Three bytes in base 16", "A designer or brand guide handed you exact colors"],
            ["RGB(A) tuple", "(0.06, 0.46, 0.43)", "The native 0-1 numbers", "You are COMPUTING colors (interpolating, auditing)"],
            ["Cycle slot", "'C0'", "Slot n of this Axes' property cycle", "You want 'whatever the cycle uses' without hardcoding"],
          ],
          caption: "All four convert to the same RGB tuple. The named tables are big: 148 CSS4 names plus 949 XKCD survey names in matplotlib 3.8.4.",
        },
        {
          kind: "code",
          title: "How many names are in the dictionary?",
          output: `BASE_COLORS    : 8 (pure channels + black/white)
TABLEAU_COLORS : 10 (the tab10 family, 'tab:blue' etc.)
CSS4_COLORS    : 148 (the standard web names)
XKCD_COLORS    : 949 (the human survey names)
total mapping  : 1163
'tab:blue' is in TABLEAU: True
'tab:blue' is in CSS4  : False`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors

print("BASE_COLORS    :", len(mcolors.BASE_COLORS), "(pure channels + black/white)")
print("TABLEAU_COLORS :", len(mcolors.TABLEAU_COLORS), "(the tab10 family, 'tab:blue' etc.)")
print("CSS4_COLORS    :", len(mcolors.CSS4_COLORS), "(the standard web names)")
print("XKCD_COLORS    :", len(mcolors.XKCD_COLORS), "(the human survey names)")
print("total mapping  :", len(mcolors.get_named_colors_mapping()))
print("'tab:blue' is in TABLEAU:", "tab:blue" in mcolors.TABLEAU_COLORS)
print("'tab:blue' is in CSS4  :", "tab:blue" in mcolors.CSS4_COLORS)`,
        },
        {
          kind: "plotDoc",
          name: "matplotlib.colors.to_hex",
          purpose: "Convert an RGB(A) tuple back into the '#rrggbb' string designers and style guides use.",
          signature: "to_hex(c, keep_alpha=False)",
          purposeDetail:
            "The return trip from numbers to hex. Given any color specification — most usefully a computed RGB tuple — to_hex emits the six-character lowercase hex string. Set keep_alpha=True to emit the eight-character '#rrggbbaa' form when the input carries an alpha. The output is normalized: to_hex of a slightly-off input like (0.0588, 0.4627, 0.4313) snaps to the nearest byte per channel, which makes it the natural way to REPORT a computed color compactly.",
          params: [
            { name: "c", type: "color specification", required: true, description: "Any single color; typically the RGB tuple you just computed or sampled from a colormap.", example: "to_hex((0.0, 0.5, 0.5))" },
            { name: "keep_alpha", type: "bool", description: "Emit 8 digits '#rrggbbaa' instead of 6. Default False drops the alpha.", example: "to_hex('#0f766e80', keep_alpha=True)" },
          ],
          returns: {
            type: "str",
            description: "A lowercase hex string, '#' plus 6 characters (or 8 with keep_alpha=True).",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors

print(mcolors.to_hex((0.0, 0.5, 0.5)))
print(mcolors.to_hex(mcolors.to_rgba("tab:blue")))
print(mcolors.to_hex("#0f766e80", keep_alpha=True))
print(mcolors.to_hex("C2"))   # what the third cycle slot looks like as hex`,
          exampleOutput: `#008080
#1f77b4
#0f766e80
#2ca02c`,
          commonMistakes: [
            {
              mistake: "Comparing hex strings case-sensitively",
              why: "to_hex always emits lowercase; a spec sheet written '#0F766E' will not string-compare equal to '#0f766e'.",
              fix: "Compare case-insensitively (.lower() both sides) or convert both to RGB tuples before comparing.",
            },
            {
              mistake: "Expecting keep_alpha=False to strip alpha from the COLOR",
              why: "It only strips the eighth CHARACTER from the output string; the input color still has whatever alpha it had.",
              fix: "If you need alpha gone, rebuild the tuple: rgba[:3] + (1.0,).",
            },
          ],
          related: [
            { name: "matplotlib.colors.to_rgba", relation: "the forward trip: any spelling to the 4-tuple" },
            { name: "matplotlib.colors.to_rgb", relation: "same, but returns 3 entries" },
          ],
          applications: [
            "Reporting sampled colormap colors in documentation and legends",
            "Exporting a computed palette to CSS or a design tool",
            "Round-trip testing: to_hex(to_rgba(x)) should return x's canonical hex",
          ],
        },
        {
          kind: "heading",
          text: "Alpha: the fourth channel",
        },
        {
          kind: "text",
          text: "RGBA adds a fourth number: **alpha**, the opacity, from 0 (fully transparent) to 1 (fully opaque). Alpha is not a color — it is a blending instruction: when a 60%-alpha teal point is drawn, 60% of the point's color and 40% of whatever is behind it reach the eye. Its killer application is **overplotting**: a thousand opaque points stacked on the same region collapse into one solid blob, but a thousand 25%-alpha points STACK their transparency, so where data is dense the screen darkens smoothly. Density becomes visible. The same trick shades confidence bands under a line (light fill) and layers categories without hard edges.",
        },
        {
          kind: "code",
          title: "Alpha override, and the grayscale-string trap",
          output: `to_rgba('r', alpha=0.3)   : (1.0, 0.0, 0.0, 0.3)
to_rgba('red', alpha=0.5) : (1.0, 0.0, 0.0, 0.5)
to_rgba('0.5')            : (0.5, 0.5, 0.5, 1.0)
to_rgba('#0f766e80')      : [0.059, 0.463, 0.431, 0.502]`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors

# alpha= OVERRIDES the input's alpha (None would keep it)
print("to_rgba('r', alpha=0.3)   :", mcolors.to_rgba("r", alpha=0.3))
print("to_rgba('red', alpha=0.5) :", mcolors.to_rgba("red", alpha=0.5))

# the grayscale spec is a STRING
print("to_rgba('0.5')            :", mcolors.to_rgba("0.5"))

# 8-digit hex carries alpha in its last two digits
print("to_rgba('#0f766e80')      :",
      [round(v, 3) for v in mcolors.to_rgba("#0f766e80")])`,
        },
        {
          kind: "code",
          title: "The trap: a bare float is not a color",
          expectError: "ValueError: Invalid RGBA argument: 0.25",
          code: `import matplotlib.colors as mcolors

# Python sees a float; matplotlib refuses it
gray = mcolors.to_rgba(0.25)
print(gray)`,
        },
        {
          kind: "plotDoc",
          name: "matplotlib.colors.is_color_like",
          purpose: "Test whether matplotlib will accept a value as a color — the validator to to_rgba's converter.",
          signature: "is_color_like(c)",
          purposeDetail:
            "A one-argument boolean predicate: True if c is a legal color specification, False otherwise. It exists because the color= parameter accepts so many spellings that validation is genuinely useful: when colors arrive from a config file, a CSV column or user input, is_color_like is the cheap gate that turns a confusing crash later into a clean branch now. It accepts everything to_rgba accepts — names, hex strings, tuples, cycle slots, grayscale strings — and rejects floats, lists, None and malformed strings.",
          params: [
            { name: "c", type: "any", required: true, description: "The candidate. Typically untrusted input you are about to pass as a color.", example: "is_color_like('#0f766e')" },
          ],
          returns: {
            type: "bool",
            description: "True if matplotlib accepts c as a single color; False otherwise. Never raises.",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors

candidates = ["#0f766e", "teal", "notacolor", "C0", "0.5", 0.5, (0.1, 0.2, 0.3)]
for c in candidates:
    print(repr(c), "->", mcolors.is_color_like(c))`,
          exampleOutput: `'#0f766e' -> True
'teal' -> True
'notacolor' -> False
'C0' -> True
'0.5' -> True
0.5 -> False
(0.1, 0.2, 0.3) -> True`,
          commonMistakes: [
            {
              mistake: "Using it to validate a LIST of colors",
              why: "A list of three valid colors is itself not 'color-like' (it is three colors).",
              fix: "Validate each element: all(is_color_like(c) for c in colors).",
            },
            {
              mistake: "Treating False as 'invalid data'",
              why: "is_color_like is about color SPECIFICATIONS, not about your data being well-formed.",
              fix: "Use it at the boundary where colors enter your program, not as a data-quality check.",
            },
          ],
          related: [
            { name: "matplotlib.colors.to_rgba", relation: "the converter; is_color_like is its precondition check" },
            { name: "matplotlib.colors.to_rgba_array", relation: "convert a whole list once validated" },
          ],
          applications: [
            "Validating colors read from CSV, JSON or a CLI before they reach plot()",
            "Feature-flagging: fall back to a default palette when input is unusable",
            "Writing reusable plotting functions that accept optional color overrides",
          ],
        },
        {
          kind: "heading",
          text: "Choosing colors that carry information",
        },
        {
          kind: "text",
          text: "With the mechanics in hand, the design question arrives: what should a color DO? Two very different jobs exist. **Qualitative encoding** uses color to NAME things — durian, mango, pineapple — where no order exists; the colors only need to be distinguishable from each other, and there should be as few as the story tolerates. **Quantitative encoding** uses color to MEASURE things — temperature, revenue, elevation — where the data has order and often magnitude; then the colors must themselves be ordered (lighter means less, darker means more) or the palette lies. Mixing the two jobs is the classic failure: giving four categories four stops of a sequential ramp implies a ranking that does not exist. And one constraint shadows every choice: roughly 8% of male readers and 0.5% of female readers perceive color differently, and grayscale printers erase hue entirely — which is why mp-18 makes redundancy (markers, linestyle, direct labels) a habit rather than an afterthought.",
        },
        {
          kind: "table",
          title: "Two jobs, two rules",
          headers: ["Job", "Data looks like", "Color must", "Typical source"],
          rows: [
            ["Qualitative (naming)", "Categories: durian / mango / pineapple", "Be mutually distinguishable; imply NOTHING about order", "tab10, Set2, a hand-picked small palette"],
            ["Quantitative (measuring)", "Numbers: 21.4 C, 96 orders, +1.8 anomaly", "Preserve the data's order in lightness; be readable against background", "A colormap (mp-16)"],
          ],
          caption: "The encoding decision comes BEFORE the spelling decision: first ask what the color must communicate, then choose the palette that does it.",
        },
        {
          kind: "plotDemo",
          title: "Alpha turns a black blob into a density map",
          figureNote:
            "Same 150 seeded points in both panels. Left: opaque dots (alpha 1.0, the default) — the dense center is one black smear and you cannot tell 3 points from 30. Right: the identical scatter with alpha=0.25 — overlapping points stack their ink, so the dark core now glows with intensity and the sparse fringe stays light. Count how many shades of teal you can distinguish on the right; the left has exactly one.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(4)
pts = rng.normal(0, 1, (150, 2))

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(9, 4.2), sharex=True, sharey=True)
ax1.scatter(pts[:, 0], pts[:, 1], s=42, c="#0f766e", lw=0)
ax1.set_title("opaque: one black blob", loc="left")
ax2.scatter(pts[:, 0], pts[:, 1], s=42, c="#0f766e", alpha=0.25, lw=0)
ax2.set_title("alpha=0.25: density becomes visible", loc="left")
for ax in (ax1, ax2):
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)

print("alpha readback:", ax2.collections[0].get_alpha())`,
          output: `alpha readback: 0.25`,
        },
        {
          kind: "callout",
          tone: "tip",
          title: "Color is a channel, not a coat of paint",
          text: "Every color choice answers a reader's question: 'which thing is this?' (qualitative) or 'how much is this?' (quantitative). If a color answers neither question, it is decoration — and decoration competes with data for the reader's attention. When you inherit a chart, ask of each color: what does it tell me? If the answer is 'nothing, it just looked nice', the color is spending contrast you may need elsewhere.",
        },
        {
          kind: "tryIt",
          title: "The color translator's workbench",
          task:
            "Add your own colors to the CANDIDATES list — try a designer hex like '#b91c1c', a name like 'rebeccapurple', the cycle slots 'C3' and 'C7', and the grayscale strings '0.1' and '0.9'. For each one, see the RGBA tuple matplotlib will actually draw, its canonical hex, and whether it counts as a valid color at all. Watch what the alpha keyword does to your inputs.",
          hint: "Everything you need is already imported. to_rgba converts, to_hex reports, is_color_like validates — chain them.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors

CANDIDATES = ["#0f766e", "teal", "C1", "0.5"]

for c in CANDIDATES:
    if mcolors.is_color_like(c):
        rgba = mcolors.to_rgba(c, alpha=0.6)
        print(f"{c!r:12} rgba={[round(v, 3) for v in rgba]} hex={mcolors.to_hex(rgba)}")
    else:
        print(f"{c!r:12} is not a valid color")

# try a malformed one to see the gate work
print("notacolor valid?", mcolors.is_color_like("notacolor"))`,
        },
      ],
      terms: [
        { term: "RGB model", definition: "Building a color from three intensities — red, green, blue — each between 0 and 1. The native form of color inside matplotlib." },
        { term: "hexadecimal color", definition: "A color written as '#' plus six base-16 digits: two per channel, one byte each, from 00 (0) to ff (255)." },
        { term: "alpha", definition: "The fourth color channel: opacity from 0 (fully transparent) to 1 (fully opaque). Overlapping semi-transparent marks stack, which turns overplotting into a density display." },
        { term: "color cycle slot", definition: "The spelling 'C0'..'C9' — an address into the current Axes' property cycle, whatever colors it holds." },
        { term: "qualitative vs quantitative encoding", definition: "Using color to NAME unordered categories versus to MEASURE ordered numbers. The two jobs need different palettes: distinguishable-but-unordered versus ordered-by-lightness." },
      ],
      mistakes: [
        {
          mistake: "Passing a bare float where a color goes: color=0.5",
          why: "Matplotlib rejects raw floats as colors — only the STRING '0.5' means 50% gray, so the call raises ValueError: Invalid RGBA argument.",
          fix: "Quote the value ('0.5') or pass the full tuple (0.5, 0.5, 0.5).",
        },
        {
          mistake: "Comparing colors as strings",
          why: "'#0F766E' and '#0f766e' are the same color but different strings; 'teal' and '#008080' likewise.",
          fix: "Convert both with to_rgba (or to_hex, which emits canonical lowercase) and compare the tuples.",
        },
        {
          mistake: "Using alpha to 'soften' a whole figure indiscriminately",
          why: "Alpha is a data signal: stacked transparency measures density. Spent everywhere, it muddies every mark and prints poorly.",
          fix: "Reserve alpha for genuine overlap situations — dense scatter, layered bands — and set it deliberately (0.2-0.4 is typical for scatter).",
        },
        {
          mistake: "Giving unordered categories an ordered palette",
          why: "Four stops of a sequential ramp imply 'more than' relationships between categories that have none — the palette invents a ranking.",
          fix: "Categories get a qualitative palette (mutually distinct, no lightness order); numbers get a colormap (mp-16).",
        },
      ],
      takeaways: [
        "A color is three numbers (RGB in 0-1) plus an optional fourth (alpha); every spelling — name, hex, tuple, C0 — is a costume over those numbers.",
        "Six hex characters are three bytes: #0f766e decodes to (15/255, 118/255, 110/255) = (0.059, 0.463, 0.431).",
        "to_rgba converts any spelling to the drawn tuple; to_hex makes the return trip; is_color_like is the gate for untrusted input.",
        "Alpha is the overplotting cure: semi-transparent marks stack, so density becomes visible instead of collapsing into one blob.",
        "Decide the JOB first: colors that name categories must be distinguishable; colors that measure numbers must be ordered.",
      ],
      quiz: [
        {
          id: "mp-15-q1",
          prompt: "What does the pair '76' contribute to the color '#0f766e'?",
          options: [
            { text: "The green channel: 0x76 = 118, so green intensity is 118/255 = 0.463", correct: true, feedback: "Correct — the middle pair is green; hexadecimal 76 is 118 in decimal, scaled to 0.463 of full intensity." },
            { text: "The blue channel: 0x76 = 118, so blue intensity is 0.463", correct: false, feedback: "Blue is the LAST pair ('6e'). '76' sits in the middle slot, which is green." },
            { text: "The overall brightness, 76% of maximum", correct: false, feedback: "There is no single brightness digit; brightness emerges from all three channels together." },
            { text: "Nothing — hex digits are decorative", correct: false, feedback: "Every pair is one byte of real information: red, green, blue in order." },
          ],
          explanation: "Hex colors are three bytes in base 16: #RRGGBB. The middle byte '76' is the green channel.",
        },
        {
          id: "mp-15-q2",
          prompt: "to_rgba(0.5) raises ValueError. Why, and what is the fix?",
          options: [
            { text: "A bare float is not a valid color specification; quote it — to_rgba('0.5') is 50% gray", correct: true, feedback: "Right: matplotlib's grayscale shorthand must be the STRING '0.5'; the raw number is rejected." },
            { text: "0.5 is out of range — use 128 instead", correct: false, feedback: "Range is not the issue, and 128 would be an integer, equally rejected as a color." },
            { text: "Alpha must be set first: to_rgba(0.5, alpha=1)", correct: false, feedback: "The error fires while parsing the color itself, before alpha is considered." },
            { text: "It is a bug fixed in newer matplotlib", correct: false, feedback: "It is deliberate design: floats are ambiguous, strings and tuples are unambiguous." },
          ],
          explanation: "Color specifications are strings or tuples; the grayscale shorthand is the string '0.5', never the raw float.",
        },
        {
          id: "mp-15-q3",
          prompt: "A scatter of 2,000 points collapses into one dark smear in the dense region. The standard fix?",
          options: [
            { text: "Set alpha low (0.2-0.3) so overlapping points stack their transparency and density reads as darkness", correct: true, feedback: "Correct — stacked transparency is the canonical cure: dense regions accumulate ink, sparse ones stay light." },
            { text: "Make the markers larger so each point is clearer", correct: false, feedback: "Larger markers overlap MORE, worsening the smear." },
            { text: "Change to a brighter base color", correct: false, feedback: "You would get a brighter smear with the same lost structure." },
            { text: "Sort the points before plotting", correct: false, feedback: "Drawing order does not change how 2000 opaque dots collapse into one color." },
          ],
          explanation: "Alpha turns overlap from a failure into a measurement: semi-transparent marks stack, so point density becomes visible.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-16
    {
      slug: "mp-16",
      title: "Colormaps: Sequential, Diverging, Qualitative",
      minutes: 35,
      summary:
        "From one color to a ruler of colors: what a colormap really is (a lookup table from 0-to-1 fractions to colors), the five families and the data each was built for, how to sample, reverse, resample and build your own, and why the rainbow quietly lies.",
      kind: "coding",
      objectives: [
        "Explain the colormap pipeline: data values become 0-to-1 fractions (normalization, mp-17) which index a lookup table of colors",
        "Choose correctly among the five families — sequential, sequential-with-hue-change, diverging, qualitative, cyclic — by asking what the data means",
        "Sample a colormap programmatically with cmap(fraction) and convert sampled RGBA values to hex for inspection",
        "Reverse a colormap two ways ('_r' suffix and .reversed()) and resample it to a discrete number of steps",
        "Build custom colormaps with ListedColormap and LinearSegmentedColormap.from_list for brand palettes and category systems",
        "Read a colormap's luminance profile to judge whether it encodes order honestly, and explain why jet fails that test",
      ],
      why: "One color names one thing; a colormap names every value on a number line at once. The moment your data stops being three product lines and becomes a temperature reading per city per month, a pixel per sensor, or a correlation per pair of variables, color stops being a style choice and becomes a SCALE — the third axis of your chart, drawn as hue instead of position. And scales can be honest or lying. The infamous rainbow ('jet') makes the middle of your data range glow like an extreme and pushes both true extremes into nearly the same darkness, inventing structure the data does not have and hiding structure it does; whole scientific papers have been written about the false boundaries it draws. Choosing well requires knowing what a colormap physically is (a lookup table), what the families were designed to encode, and how to test any candidate by reading its lightness curve — a skill you will exercise in the interactive explorer below and then apply again when normalization arrives in mp-17.",
      blocks: [
        {
          kind: "text",
          text: "You now command single colors. But look at any weather map, heatmap or satellite image: nobody picked those million colors one by one. A **colormap** is a machine that does it for you — a ruler made of colors. Give it a position between 0 and 1 and it hands back the color at that position. Your data's job is to be turned into positions; the map's job is to have good colors at each one. Understanding that division of labor is most of this lesson; the machinery that turns your units into positions (normalization) is all of mp-17.",
        },
        {
          kind: "heading",
          text: "What a colormap actually is",
        },
        {
          kind: "visual",
          title: "The color pipeline: from your units to lit pixels",
          ascii: `  your data        normalization            colormap                pixels
  (units!)        (mp-17's job)          (this lesson)           (the reader)
  ┌─────────┐     ┌──────────────┐      ┌──────────────┐      ┌─────────────┐
  │ 21.4 C  │     │ (21.4 - 10)  │      │ fraction 0.57│      │ #35b779-ish │
  │ 14.9 C  │ --> │  ─────────   │ -->  │ fraction 0.24│ -->  │ #414487-ish │
  │ 28.0 C  │     │ (30 - 10)    │      │ fraction 0.90│      │ #dce01a-ish │
  └─────────┘     └──────────────┘      └──────────────┘      └─────────────┘
  real numbers     0.0 .. 1.0            lookup: what            what the eye
  with units       fractions              color lives here        actually sees`,
          caption: "The colormap never sees your units. It only ever receives fractions in [0, 1] — which is why changing normalization (mp-17) recolors the SAME data without touching the map.",
        },
        {
          kind: "text",
          text: "Formally: a Colormap object is a **lookup table** (an LUT) mapping every fraction in [0, 1] to an RGBA color. Sampling is a direct call — `cmap(0.5)` is the map's middle color, returned as an (r, g, b, a) tuple. Internally the table has a resolution (typically 256 entries, the attribute `cmap.N`), so fractions snap to the nearest entry — with 256 steps you will never see the difference, but the attribute matters when you RESAMPLE a map down to a handful of steps for a deliberately blocky legend. The registry in matplotlib 3.8.4 ships **170 colormaps**; you reach them by name.",
        },
        {
          kind: "code",
          title: "Sampling a colormap like an array",
          output: `N (table size): 256
name          : viridis
cmap(0.0) -> #440154
cmap(0.5) -> #21918c
cmap(1.0) -> #fde725
five stops    : ['#440154', '#3b528b', '#21918c', '#5ec962', '#fde725']`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import matplotlib.colors as mcolors

viridis = plt.get_cmap("viridis")

print("N (table size):", viridis.N)
print("name          :", viridis.name)

# direct sampling at fractions 0, 0.5, 1
for f in (0.0, 0.5, 1.0):
    print(f"cmap({f:3}) ->", mcolors.to_hex(viridis(f)))

# sample a whole palette's worth at once
swatch = [mcolors.to_hex(viridis(f)) for f in (0.0, 0.25, 0.5, 0.75, 1.0)]
print("five stops    :", swatch)`,
        },
        {
          kind: "plotDoc",
          name: "plt.get_cmap",
          purpose: "Fetch a colormap by name — the front door to matplotlib's registry of 170 built-in maps.",
          signature: "get_cmap(name: 'Colormap | str | None' = None, lut: 'int | None' = None) -> 'Colormap'",
          purposeDetail:
            "Returns the registered colormap called name. This is the classic spelling, fully valid in the pinned matplotlib 3.8.4 (its deprecation arrives in later versions, where matplotlib.colormaps[name] is the replacement — both are shown below). The second argument, lut, is quietly powerful: get_cmap('viridis', 8) returns an 8-entry RESAMPLED copy, the one-liner for a coarse, discrete-looking map. Called with no arguments it returns the map configured as the default (rcParams['image.cmap'], 'viridis' in 3.8.4).",
          params: [
            { name: "name", type: "str or Colormap", description: "Registry name, e.g. 'viridis', 'RdBu_r', 'tab10'. '_r' suffixed names are pre-reversed variants. If None, the default colormap is returned.", example: "get_cmap('coolwarm')" },
            { name: "lut", type: "int or None", description: "Resample the map to this many table entries before returning it. 8 gives a deliberately blocky 8-color map.", example: "get_cmap('viridis', 8)" },
          ],
          returns: {
            type: "Colormap",
            description: "The colormap (a fresh resampled copy when lut is given). Callable: cmap(fraction) -> RGBA. Carries .N (table size), .name, and the family methods resampled(), reversed(), set_bad(), with_extremes().",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

full = plt.get_cmap("viridis")
coarse = plt.get_cmap("viridis", 8)
default = plt.get_cmap()  # rcParams['image.cmap']

print("full table size  :", full.N)
print("coarse table size:", coarse.N)
print("default colormap :", default.name)
print("reversed exists  :", plt.get_cmap("viridis_r").name)`,
          exampleOutput: `full table size  : 256
coarse table size: 8
default colormap : viridis
reversed exists  : viridis_r`,
          commonMistakes: [
            {
              mistake: "Misspelling a colormap name",
              why: "get_cmap('viridis ') or 'Viridis' raises ValueError: 'viridis ' is not a known colormap — names are case-sensitive and exact.",
              fix: "Copy names from the registry: sorted(matplotlib.colormaps) lists all 170 in 3.8.4.",
            },
            {
              mistake: "Expecting the '_r' suffix to be a separate registry entry you must build",
              why: "Every reversible map ships a pre-registered '_r' twin, so 'Blues_r' simply works.",
              fix: "Use name + '_r' for the reversal; use cmap.reversed() when you already hold the object (identical result).",
            },
            {
              mistake: "Assuming the returned object is shared and safe to mutate",
              why: "With lut given you get a fresh copy, but the plain call returns a map whose mutation can leak into later plots in the same process.",
              fix: "Mutate only a copy: cmap = plt.get_cmap('viridis').copy() before set_bad/set_under/set_over (mp-17).",
            },
          ],
          related: [
            { name: "matplotlib.colormaps[name]", relation: "the registry-dict spelling that replaces get_cmap in versions after 3.8" },
            { name: "Colormap.resampled", relation: "the method lut uses; do it yourself when you already hold the map" },
            { name: "ListedColormap / LinearSegmentedColormap", relation: "build your own instead of fetching one" },
          ],
          applications: [
            "Assigning one registered map to many charts for a consistent series",
            "Quickly discretizing a map (lut) for binned legends and category-ish scales",
            "Inspecting maps in scripts: sample and print hexes to document a palette choice",
          ],
          notes: "Version honesty: in matplotlib 3.8.4 get_cmap works with no warning (verified). Later versions deprecate it in favor of matplotlib.colormaps['viridis']; this course pins 3.8.4 and shows both spellings.",
        },
        {
          kind: "heading",
          text: "The five families, and the data each was born for",
        },
        {
          kind: "text",
          text: "Colormaps come in families because data comes in kinds. **Sequential** maps run smoothly from one extreme to another and encode data whose meaning is 'more versus less' — their lightness should move steadily (monotonically) along the data. **Sequential-with-a-color-change** still encodes order but crosses hue stages on the way (terrain's underwater blue to green lowlands to brown highlands to white peaks) — useful when the stages themselves are meaningful. **Diverging** maps have TWO arms meeting at a neutral center (coolwarm: blue to pale gray to red) and encode deviations from a reference point: anomalies, differences, 'versus baseline'. **Qualitative** maps are finite lists of maximally distinct colors with no order intended — categories only. **Cyclic** maps wrap around (twilight, hsv) for data without ends: phase angles, wind direction, time of day. Pick the family by asking one question: does my data have an order, a meaningful midpoint, no order at all, or no ends?",
        },
        {
          kind: "table",
          title: "The five colormap families (examples from the pinned 3.8.4 registry)",
          headers: ["Family", "Members used here", "Data it encodes", "The rule"],
          rows: [
            ["Sequential (perceptually uniform)", "viridis, plasma, inferno, magma, cividis", "Magnitudes: temperature, revenue, counts", "Lightness rises steadily; equal data steps look equal"],
            ["Sequential (single-hue / staged hue)", "Blues, Greys, terrain", "Magnitudes where a hue's identity or stages matter", "Check direction! Blues runs LIGHT to DARK by default"],
            ["Diverging", "coolwarm, RdBu, seismic, BrBG, PiYG", "Deviation from a reference: anomalies, deltas", "Two hues meeting at a neutral center; center MUST sit on the reference (mp-17)"],
            ["Qualitative", "tab10, Set2, Dark2", "Unordered categories", "Maximally distinct; using it on ordered data implies a fake ranking"],
            ["Cyclic", "twilight, hsv", "Angle, phase, direction, time-of-day", "Ends match; no extreme anywhere"],
          ],
          caption: "The registry's own grouping in 3.8.4: sequential (which includes the perceptually uniform subfamily), diverging, cyclic, qualitative, plus 'misc' where terrain officially files — functionally a staged-hue sequential map.",
        },
        {
          kind: "plotViz",
          title: "The colormap explorer: real stops and their measured lightness",
          mode: "colormap",
          colormapNames: [
            "viridis", "plasma", "inferno", "magma", "cividis",
            "Greys", "Blues", "terrain",
            "coolwarm", "RdBu", "seismic", "BrBG", "PiYG",
            "tab10", "Set2", "Dark2",
            "twilight", "hsv", "jet",
          ],
          caption:
            "Every strip is the REAL 64-stop data extracted from the pinned matplotlib 3.8.4 build. Click through the families and watch the luminance curve above each strip: viridis and friends climb steadily (honest order); Blues and Greys DESCEND — light for low, dark for high — matplotlib's single-hue surprise; coolwarm and RdBu dive to or peak at the center (diverging); tab10's curve is a staircase (no order at all — that is the point); jet climbs, falls, climbs — order distortion in a curve.",
        },
        {
          kind: "heading",
          text: "Two surprises the explorer should have shown you",
        },
        {
          kind: "text",
          text: "**Surprise one: Blues and Greys run light-to-dark.** matplotlib's single-hue families start near white and END near black (Greys: '#ffffff' at fraction 0 down to '#000000' at fraction 1). High values get dark ink; the '_r' versions flip it. That is a defensible design — dark-on-light is the printing default — but it is the opposite of viridis (dark low, bright high), and it regularly surprises people who expected 'dark means low'. **Surprise two: a qualitative map fed continuous data becomes a staircase.** tab10 has exactly 10 colors; sampling it at 21 evenly spaced fractions yields just those 10 distinct colors in plateaus. No in-between colors exist — the map cannot express 'between category 3 and category 4' because such a thing is not supposed to exist.",
        },
        {
          kind: "code",
          title: "Watching both surprises happen",
          output: `Greys(0.0) -> #ffffff (light!)
Greys(1.0) -> #000000 (dark!)
Blues(0.0) -> #f7fbff
21 continuous fractions through tab10 -> 10 distinct colors`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import matplotlib.colors as mcolors

# surprise 1: the single-hue direction
greys = plt.get_cmap("Greys")
print("Greys(0.0) ->", mcolors.to_hex(greys(0.0)), "(light!)")
print("Greys(1.0) ->", mcolors.to_hex(greys(1.0)), "(dark!)")
print("Blues(0.0) ->", mcolors.to_hex(plt.get_cmap("Blues")(0.0)))

# surprise 2: a qualitative map is a staircase
tab10 = plt.get_cmap("tab10")
samples = [tab10(f) for f in [i / 20 for i in range(21)]]  # 21 fractions
distinct = []
for s in samples:
    if not distinct or s != distinct[-1]:
        distinct.append(s)
print("21 continuous fractions through tab10 ->",
      len(distinct), "distinct colors")`,
        },
        {
          kind: "heading",
          text: "Building your own maps",
        },
        {
          kind: "text",
          text: "Two constructors cover every custom need. **ListedColormap** takes an explicit list of colors — a finite staircase, exactly like tab10 — for when you have N bins or N brands. **LinearSegmentedColormap.from_list** takes two or more anchor colors and INTERPOLATES between them, giving a smooth ramp: two anchors make a duo ramp (your brand's two colors with every blend between), three anchors with a pale middle make a cheap diverging map. Both are real Colormap objects afterwards — samplable, reversible, resamplable, and acceptable anywhere cmap= goes.",
        },
        {
          kind: "plotDoc",
          name: "matplotlib.colors.ListedColormap",
          purpose: "Build a colormap from an explicit, finite list of colors — the qualitative-map constructor.",
          signature: "ListedColormap(colors, name='from_list', N=None)",
          purposeDetail:
            "A ListedColormap IS its list: N distinct colors, and sampling maps fractions onto them as plateaus (fraction 0.0 to 1/N takes color 0, and so on). That is precisely the behavior you want for categories, binned data paired with BoundaryNorm (mp-17), or a fixed brand palette. The colors may be any mixture of spellings — names, hex, tuples — normalized on construction. Leave N as None and it equals len(colors); giving a smaller N truncates the list.",
          params: [
            { name: "colors", type: "sequence of colors", required: true, description: "The colors, in order. Any spellings; they are converted to RGBA on construction.", example: "ListedColormap(['#0f766e', 'tab:orange', '#4338ca'])" },
            { name: "name", type: "str", description: "A label for the map (shows up in reprs). Default 'from_list'.", example: "name='durian-brands'" },
            { name: "N", type: "int or None", description: "Number of entries to use. None means all of them; smaller truncates the list.", example: "N=3" },
          ],
          returns: {
            type: "ListedColormap",
            description: "A callable Colormap with .N == number of colors and .colors holding the original list. Plateau behavior: cmap(0.4) on a 3-color map is the second color (fractions 1/3..2/3 are color 1).",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors

brands = mcolors.ListedColormap(
    ["#0f766e", "tab:orange", "#4338ca"], name="durian-brands")

print("N       :", brands.N)
print("colors  :", brands.colors)
for f in (0.0, 0.4, 0.99):
    print(f"cmap({f}) ->", mcolors.to_hex(brands(f)))`,
          exampleOutput: `N       : 3
colors  : ['#0f766e', 'tab:orange', '#4338ca']
cmap(0.0) -> #0f766e
cmap(0.4) -> #ff7f0e
cmap(0.99) -> #4338ca`,
          commonMistakes: [
            {
              mistake: "Using a ListedColormap for smooth quantitative data",
              why: "The map only has N colors, so smooth gradients become N hard plateaus — often invisible boundaries in a heatmap.",
              fix: "Smooth data wants LinearSegmentedColormap.from_list (or a registry map); keep Listed for genuinely discrete scales.",
            },
            {
              mistake: "Forgetting the plateau boundaries when reading samples",
              why: "cmap(0.4) on a 3-color map is NOT '40% of the way from color 1 to color 2' — it IS color 2, because 0.4 falls in the middle third.",
              fix: "Think in bins: fraction f takes color int(f * N), clamped. For value-level control, pair with BoundaryNorm (mp-17).",
            },
          ],
          related: [
            { name: "LinearSegmentedColormap.from_list", relation: "the interpolating sibling — smooth ramps instead of plateaus" },
            { name: "matplotlib.colors.BoundaryNorm", relation: "the norm that decides WHICH bin each value lands in (mp-17)" },
          ],
          applications: [
            "Brand palettes: a fixed set of approved colors reused across every chart",
            "Binned heatmaps: ListedColormap + BoundaryNorm give legend-able discrete classes",
            "Custom category sets: any distinguishable set of colors you choose deliberately",
          ],
        },
        {
          kind: "plotDoc",
          name: "matplotlib.colors.LinearSegmentedColormap.from_list",
          purpose: "Build a smooth colormap by interpolating between two or more anchor colors.",
          signature: "from_list(name, colors, N=256, gamma=1.0)",
          purposeDetail:
            "The do-it-yourself ramp constructor. Give it two anchors and you get every blend between; give it three or more and it walks through each segment in order. Anchors can be plain colors (spread evenly) or (value, color) pairs that pin specific colors to specific fractions — the precise way to build a diverging map with an off-center neutral. N sets the lookup-table resolution (256 is plenty for screens); gamma warps the interpolation space (1.0 = linear in sRGB, which is what from_list interpolates in — good enough for brand ramps, though not perceptually uniform).",
          params: [
            { name: "name", type: "str", required: true, description: "Label for the new map.", example: "'durian-duo'" },
            { name: "colors", type: "list of colors or (float, color) pairs", required: true, description: "Anchor colors in order. Plain colors are spread evenly; (position, color) pairs pin anchors to exact fractions in [0, 1].", example: "['#0f766e', '#f5f5f4', '#b45309']" },
            { name: "N", type: "int", description: "Lookup-table size. Default 256.", example: "N=256" },
            { name: "gamma", type: "float", description: "Exponent applied during interpolation; 1.0 (default) is plain linear blending in sRGB.", example: "gamma=1.0" },
          ],
          returns: {
            type: "LinearSegmentedColormap",
            description: "A callable Colormap that blends smoothly between the anchors. Like every Colormap: samplable, reversible, acceptable as cmap= anywhere.",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors

duo = mcolors.LinearSegmentedColormap.from_list(
    "durian-duo", ["#0f766e", "#b45309"])
tri = mcolors.LinearSegmentedColormap.from_list(
    "durian-div", ["#0f766e", "#f5f5f4", "#b45309"])

print("duo(0.5)  ->", mcolors.to_hex(duo(0.5)))
print("tri(0.5)  ->", mcolors.to_hex(tri(0.5)), "(near the pale anchor)")
print("tri(0.25) ->", mcolors.to_hex(tri(0.25)))`,
          exampleOutput: `duo(0.5)  -> #62643b
tri(0.5)  -> #f5f4f3 (near the pale anchor)
tri(0.25) -> #82b6b1`,
          commonMistakes: [
            {
              mistake: "Assuming from_list interpolates in a perceptual space",
              why: "It blends linearly in sRGB. Midpoints of extreme pairs can look muddier than a designed map's midpoint.",
              fix: "For critical quantitative work prefer the designed perceptually-uniform maps; use from_list for brand ramps and prototypes.",
            },
            {
              mistake: "Passing (value, color) pairs with values outside [0, 1]",
              why: "Positions are FRACTIONS of the map, not your data units; a pair like (21.5, 'teal') raises or misplaces the anchor.",
              fix: "Normalize first: value -> (value - lo) / (hi - lo) before pinning.",
            },
          ],
          related: [
            { name: "ListedColormap", relation: "plateaus instead of blends — the discrete sibling" },
            { name: "Colormap.resampled", relation: "coarsen a built ramp afterwards for a blocky look" },
          ],
          applications: [
            "Two-anchor brand ramps: every blend between the company's two colors",
            "Three-anchor cheap diverging maps with a designed neutral center",
            "Pinned anchors ((0.0, dark), (0.3, mid), (1.0, light)) for uneven emphasis",
          ],
        },
        {
          kind: "plotDoc",
          name: "Colormap.resampled",
          purpose: "Coarsen a colormap to a small number of table entries — the discrete-look dial.",
          signature: "resampled(self, lutsize)",
          purposeDetail:
            "Returns a NEW colormap whose lookup table has exactly lutsize entries, resampled from the original. With 256 entries a sequential map looks smooth; with 6 it looks like six flat bands — which is exactly what you want when the legend must be a short, readable list of levels rather than a smooth gradient. It is also what get_cmap(name, lut) calls internally. The original map is untouched; the resampled copy carries the same name.",
          params: [
            { name: "lutsize", type: "int", required: true, description: "Number of entries in the new table.", example: "resampled(6)" },
          ],
          returns: {
            type: "Colormap",
            description: "A fresh map with .N == lutsize. Sampling now snaps to one of lutsize colors — visible plateaus.",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import matplotlib.colors as mcolors

fine = plt.get_cmap("viridis")
coarse = fine.resampled(6)

print("fine.N   :", fine.N)
print("coarse.N :", coarse.N)
swatch = [mcolors.to_hex(coarse(f)) for f in (0.0, 0.2, 0.4, 0.6, 0.8, 1.0)]
print("coarse stops:", swatch)`,
          exampleOutput: `fine.N   : 256
coarse.N : 6
coarse stops: ['#440154', '#414487', '#2a788e', '#22a884', '#7ad151', '#fde725']`,
          commonMistakes: [
            {
              mistake: "Expecting resampled to change the ORIGINAL map",
              why: "It returns a new object; the original's .N is unchanged.",
              fix: "Capture the return value: coarse = cmap.resampled(6).",
            },
            {
              mistake: "Resampling a qualitative map and expecting smoother steps",
              why: "tab10 already has 10 plateau colors; resampling to 6 TRUNCATES the palette rather than blending it.",
              fix: "Resampling is for smooth maps you want coarser. Qualitative lists stay exactly as long as their color count.",
            },
          ],
          related: [
            { name: "plt.get_cmap(name, lut)", relation: "fetch-and-resample in one call" },
            { name: "Colormap.reversed", relation: "the other common transform: flip the map end to end" },
          ],
          applications: [
            "Level-based heatmaps where each color is a named class",
            "Matching a map's color count to a BoundaryNorm's bin count (mp-17)",
            "Deliberately retro 'blocky' aesthetics with a designed map underneath",
          ],
        },
        {
          kind: "heading",
          text: "Reversing: two spellings, one result",
        },
        {
          kind: "text",
          text: "Every registered map has a pre-built twin with '_r' appended — 'viridis_r' is viridis run backwards, dark at the top of the fraction range instead of the bottom. When you already hold a Colormap object, `.reversed()` builds the same thing on the spot. The two routes produce identical colors (verified below), so choose by convenience: string context (cmap='Blues_r') versus object context (`brand.reversed()`). Reversing matters more than it sounds: on a white page, a map whose DENSE data lands on its dark end reads very differently from one whose dense data fades to white — reversing is how you choose which.",
        },
        {
          kind: "code",
          title: "Two ways to reverse, proven identical",
          output: `by_name.name   : viridis_r
by_method.name : viridis_r
same color @0.25: True
reversed @0.25 : #5cc863
original @0.75 : #5ec962 (same stop, other end)`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import matplotlib.colors as mcolors

viridis = plt.get_cmap("viridis")
by_name = plt.get_cmap("viridis_r")
by_method = viridis.reversed()

print("by_name.name   :", by_name.name)
print("by_method.name :", by_method.name)
print("same color @0.25:", by_name(0.25) == by_method(0.25))
print("reversed @0.25 :", mcolors.to_hex(by_name(0.25)))
print("original @0.75 :", mcolors.to_hex(viridis(0.75)),
      "(same stop, other end)")`,
        },
        {
          kind: "plotDemo",
          title: "The family gallery: one field, six maps",
          figureNote:
            "The SAME smoothly varying field (a ripple over a grid) rendered with six maps, one per family idea: viridis (perceptually uniform sequential — order reads cleanly), terrain (staged-hue sequential — the blue-to-green-to-brown-to-white stages add interpreted regions), coolwarm (diverging — but note the neutral center sits at the field's mid-value only by luck; mp-17 makes that deliberate), tab10 (qualitative — the smooth field collapses into 10 hard plateau bands: a qualitative map on continuous data), twilight (cyclic — ends meet, no extreme reads as 'most'), jet (the rainbow — bright cyan and yellow bands shout false boundaries; the dark ends nearly vanish). Panel titles carry the family names; read each as a different sentence about the SAME data.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

n = 48
x = np.linspace(0, 6, n)
y = np.linspace(0, 3, n)
X, Y = np.meshgrid(x, y)
field = np.sin(X) * np.cos(Y) + X / 6

maps = [
    ("viridis (sequential, perceptually uniform)", "viridis"),
    ("terrain (sequential, staged hue)", "terrain"),
    ("coolwarm (diverging)", "coolwarm"),
    ("tab10 (qualitative — wrong tool here)", "tab10"),
    ("twilight (cyclic)", "twilight"),
    ("jet (rainbow — see mp-16's warning)", "jet"),
]

fig, axes = plt.subplots(2, 3, figsize=(12.5, 7))
for ax, (label, name) in zip(axes.flat, maps):
    im = ax.pcolormesh(X, Y, field, cmap=name, shading="auto")
    ax.set_title(label, fontsize=9.5, loc="left")
    ax.set_xticks([]); ax.set_yticks([])
    fig.colorbar(im, ax=ax, shrink=0.75)

fig.suptitle("One field, six colormap families", fontsize=13, fontweight="bold")
print("panels:", len(axes.flat), "field range:",
      round(float(field.min()), 2), "to", round(float(field.max()), 2))`,
          output: `panels: 6 field range: -0.74 to 1.79`,
        },
        {
          kind: "plotDemo",
          title: "jet versus viridis: the luminance testimony",
          figureNote:
            "Top row: the same gradient strip through jet (left) and viridis (right). Bottom row: each map's RELATIVE LUMINANCE measured stop by stop (computed exactly as the interactive explorer does). jet's curve climbs, plunges, and climbs again — its brightest greens and yellows sit at MIDDLE fractions, so middling data glows like an extreme while BOTH true extremes are dark (look how close the strip's ends are in brightness). viridis climbs steadily from dark to bright: brightness tracks value honestly, which is why equal steps in the data look equal steps in lightness. This single picture is the argument against rainbow scales on quantitative data.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

def rel_lum(rgb):
    def lin(c):
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = rgb
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)

fracs = np.linspace(0, 1, 64)
fig, axes = plt.subplots(2, 2, figsize=(11, 5.6))
for col, name in enumerate(("jet", "viridis")):
    cmap = plt.get_cmap(name)
    rgbas = np.array([cmap(f) for f in fracs])
    # top: the color strip itself, one column per stop
    for i, rgba in enumerate(rgbas):
        axes[0, col].add_patch(plt.Rectangle((i, 0), 1, 1, color=rgba))
    axes[0, col].set_xlim(0, 64); axes[0, col].set_ylim(0, 1)
    axes[0, col].set_xticks([]); axes[0, col].set_yticks([])
    axes[0, col].set_title(f"{name}: the strip", loc="left", fontsize=10)
    # bottom: its measured luminance
    lums = [rel_lum(rgba[:3]) for rgba in rgbas]
    axes[1, col].plot(fracs * 64, lums, color="#334155", lw=1.8)
    axes[1, col].set_ylim(0, 1)
    axes[1, col].set_title(f"{name}: measured lightness", loc="left", fontsize=10)
    axes[1, col].set_xlabel("fraction along the map")

fig.suptitle("Brightness should track value: viridis does, jet cannot",
             fontsize=13, fontweight="bold")
fig.tight_layout()

jet_lums = [rel_lum(plt.get_cmap("jet")(f)[:3]) for f in fracs]
vir_lums = [rel_lum(plt.get_cmap("viridis")(f)[:3]) for f in fracs]
print("jet     : lum first/mid/last =",
      round(jet_lums[0], 3), round(jet_lums[32], 3), round(jet_lums[-1], 3))
print("viridis : lum first/mid/last =",
      round(vir_lums[0], 3), round(vir_lums[32], 3), round(vir_lums[-1], 3))
print("jet direction changes (rises+falls):",
      sum(1 for a, b in zip(jet_lums, jet_lums[1:]) if b > a + 1e-4),
      "+", sum(1 for a, b in zip(jet_lums, jet_lums[1:]) if b < a - 1e-4))`,
          output: `jet     : lum first/mid/last = 0.015 0.776 0.046
viridis : lum first/mid/last = 0.019 0.229 0.783
jet direction changes (rises+falls): 36 + 27`,
        },
        {
          kind: "callout",
          tone: "warning",
          title: "Perceptual uniformity, in one paragraph",
          text: "A colormap is perceptually uniform when equal steps in the data produce equal steps in perceived brightness. viridis, plasma, inferno, magma and cividis were numerically optimized for exactly that property (cividis additionally for red-green color-vision deficiency). jet was not: its brightness swings wildly, so it invents boundaries in smooth data and hides boundaries in stepped data. On a projector, in grayscale print, or for the ~8% of male readers with red-green deficiencies, jet's false structure is exaggerated further. If you remember one rule from this lesson: quantitative data gets a map whose lightness moves one way.",
        },
        {
          kind: "tryIt",
          title: "Sampling, reversing and resampling by hand",
          task:
            "Start from the blues = plt.get_cmap('Blues') line. (1) Print the hex of Blues(0.0) and Blues(1.0) to confirm the light-to-dark direction, then do the same for 'Blues_r'. (2) Resample viridis to 5 entries and print the five hexes you get at fractions 0, 0.25, 0.5, 0.75, 1. (3) Build a ListedColormap of three colors you choose and verify the plateau behavior by sampling at 0.2 (first color) and 0.5 (second color).",
          hint: "mcolors.to_hex makes every sample readable. For the plateau check remember: fraction f takes color int(f * N).",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import matplotlib.colors as mcolors

blues = plt.get_cmap("Blues")
print("Blues(0.0)  ->", mcolors.to_hex(blues(0.0)))
print("Blues(1.0)  ->", mcolors.to_hex(blues(1.0)))

# TODO 1: print Blues_r at both ends
# TODO 2: resample viridis to 5 entries, print hexes at 0, .25, .5, .75, 1
# TODO 3: build a 3-color ListedColormap, sample at 0.2 and 0.5

print("done")`,
        },
      ],
      terms: [
        { term: "colormap", definition: "A lookup table mapping fractions in [0, 1] to colors — the ruler of colors that turns a third variable into visible position-in-hue." },
        { term: "lookup table (LUT)", definition: "The actual array of RGBA entries behind a colormap; cmap.N is its size, and sampling snaps fractions to the nearest entry." },
        { term: "perceptual uniformity", definition: "The property that equal data steps produce equal perceived-brightness steps. viridis and its siblings were optimized for it; jet was not." },
        { term: "diverging colormap", definition: "A two-armed map meeting at a neutral center, for data that means 'deviation from a reference' — anomalies, differences, signed values." },
        { term: "qualitative colormap", definition: "A finite list of maximally distinct colors with no lightness order, for unordered categories. Sampling it on continuous data yields plateaus." },
        { term: "cyclic colormap", definition: "A map whose ends match, for data without endpoints: angles, phases, wind direction, time of day." },
      ],
      mistakes: [
        {
          mistake: "Reaching for jet (or any rainbow) on quantitative data",
          why: "Rainbow lightness rises and falls along the map, so the brightest band lands at middling fractions — middle values look extreme, both true extremes look similarly dark, and false boundaries appear in smooth data.",
          fix: "Use a perceptually uniform sequential map (viridis, plasma, inferno, magma, cividis) — or check any candidate's luminance curve in the explorer above.",
        },
        {
          mistake: "Assuming Blues/Greys go dark-to-light",
          why: "matplotlib's single-hue families run LIGHT to DARK by default: Blues(0.0) is nearly white. Expectations built from viridis backfire here.",
          fix: "Sample both ends before committing (to_hex(cmap(0.0)), to_hex(cmap(1.0))), or just use the '_r' twin when you want dark-to-light.",
        },
        {
          mistake: "Using a qualitative map for continuous data",
          why: "tab10 has 10 colors; a smooth field collapses into 10 plateau bands with hard, meaningless edges — the map implies categories the data does not have.",
          fix: "Continuous data gets a sequential map. Categories — and only categories — get qualitative ones.",
        },
        {
          mistake: "Building a diverging figure without centering the data",
          why: "A diverging map's neutral center means 'reference point'. If your data's true zero is not at the map's middle fraction, blue and red stop meaning below/above.",
          fix: "Pair the map with TwoSlopeNorm(vcenter=...) so the neutral center lands exactly on the reference value (mp-17).",
        },
      ],
      takeaways: [
        "A colormap is a lookup table from [0, 1] fractions to colors; your data's units never reach it — normalization (mp-17) does the converting.",
        "Five families, five jobs: sequential for magnitude, staged-hue for interpreted regions, diverging for deviation-from-reference, qualitative for unordered categories, cyclic for data without ends.",
        "matplotlib's single-hue maps (Blues, Greys) run light-to-dark — the '_r' suffix or .reversed() flips any map.",
        "ListedColormap builds plateaus from an explicit color list; LinearSegmentedColormap.from_list blends anchors into a smooth ramp.",
        "Test any map by its luminance curve: honest quantitative maps move brightness one way; jet climbs-plunges-climbs and invents structure.",
      ],
      quiz: [
        {
          id: "mp-16-q1",
          prompt: "You are mapping monthly temperature ANOMALIES — values like -1.8 to +2.4 around a zero baseline. Which family, and why?",
          options: [
            { text: "Diverging, because the data means 'deviation from a reference': the neutral center should sit at zero with one hue per side", correct: true, feedback: "Exactly — anomalies are signed deviations; a diverging map centered on zero (via mp-17's TwoSlopeNorm) makes below/above read instantly." },
            { text: "Qualitative, because each month is a category", correct: false, feedback: "The COLOR encodes the anomaly VALUE, not the month identity — months live on the axes." },
            { text: "Sequential, because anomalies are numbers", correct: false, feedback: "Sequential maps encode 'more versus less' with no special center; a zero reference deserves the two-armed design." },
            { text: "Cyclic, because months repeat yearly", correct: false, feedback: "Cyclic maps are for the DATA VALUES lacking ends (angles, phases); the calendar position of months is an axis concern." },
          ],
          explanation: "Data meaning 'deviation from reference' calls for a diverging map whose neutral center is pinned to the reference value.",
        },
        {
          id: "mp-16-q2",
          prompt: "get_cmap('viridis', 8) returns a map with .N == 8. What did the lut argument do?",
          options: [
            { text: "Resampled the 256-entry table down to 8 entries, so sampling now snaps to one of 8 colors", correct: true, feedback: "Right — lut is the fetch-and-resample one-liner; the result is the same as get_cmap('viridis').resampled(8)." },
            { text: "Restricted the map to its first 8 colors in registry order", correct: false, feedback: "It resamples evenly across the whole range, not a truncation of a list." },
            { text: "Made the map 8 times brighter", correct: false, feedback: "lut changes table resolution, not brightness." },
            { text: "Returned 8 separate colormaps", correct: false, feedback: "It returns ONE Colormap whose table has 8 entries." },
          ],
          explanation: "The lut argument resamples the lookup table: 8 entries means 8 visible plateau bands when drawn.",
        },
        {
          id: "mp-16-q3",
          prompt: "Why exactly is jet accused of 'inventing structure' in smooth data?",
          options: [
            { text: "Its brightness rises, falls and rises again, so a bright band lands at middle fractions — middling values look extreme and smooth gradients gain false edges", correct: true, feedback: "Correct — the measured luminance curve of jet turns over twice; lightness stops tracking value, and the eye reads lightness first." },
            { text: "It is missing the color green, so gradients break", correct: false, feedback: "jet passes through green in its brightest stage — the problem is where that brightness lands, not a missing hue." },
            { text: "It has only 10 colors, so it cannot draw smooth fields", correct: false, feedback: "jet's table has 256 entries like most maps; smoothness is not the issue." },
            { text: "It renders as pure grayscale on all printers", correct: false, feedback: "It prints — but poorly, because its ends are nearly the same darkness, which compounds (not causes) the problem." },
          ],
          explanation: "The eye reads brightness before hue; a map whose brightness does not track value makes middle values glow like extremes.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-17
    {
      slug: "mp-17",
      title: "Normalization and Colorbars",
      minutes: 35,
      summary:
        "The math between your numbers and your colors: Normalize and its family (LogNorm, TwoSlopeNorm, BoundaryNorm, SymLogNorm, PowerNorm), how out-of-range and masked data are painted, and how to configure colorbars so color actually communicates measurement.",
      kind: "coding",
      objectives: [
        "Explain normalization as the two-step scale that converts data units into the 0-to-1 fractions a colormap consumes, and compute linear fractions by hand",
        "Predict and verify what Normalize, LogNorm, TwoSlopeNorm, SymLogNorm, PowerNorm and BoundaryNorm return for concrete values, including edge cases (zero on a log scale, an off-center vcenter, out-of-range inputs)",
        "Choose the correct norm for a dataset by asking whether its meaning is magnitude, ratio, deviation-from-reference, or class membership",
        "Configure colorbars: labels, orientation, shared bars across panels, and extend triangles for out-of-range data",
        "Control the special colors — set_under, set_over, set_bad — and explain why masked data is invisible by default",
        "Diagnose the classic color-scale bugs: washed-out outliers, a neutral center that is not the reference value, and disappearing NaNs",
      ],
      why: "mp-16 ended on a cliff: the colormap only ever sees fractions between 0 and 1, so SOMETHING must convert your 21.4 degrees, your 3,482 orders, your -1.8 anomaly into 0.57, 0.91, 0.12. That something is a normalization, and it is where most color mistakes in practice are made. Show a linear scale a dataset with one giant outlier and every other value crowds into one narrow band of near-identical color — the figure looks 'washed out' because the ruler, not the data, is wrong. Show a diverging map a dataset whose zero is not at the middle of the range and the neutral gray stops meaning zero — blue and red quietly re-rate themselves. Hand BoundaryNorm the wrong number of colors and it refuses to run. This lesson makes the whole pipeline explicit and controllable: you will compute what each norm returns before drawing anything, then attach colorbars — the legend of color — and finally command the special colors for data that is below range, above range, or missing entirely. After mp-17, 'the colors look wrong' becomes a diagnosis, not a mystery.",
      blocks: [
        {
          kind: "text",
          text: "Every colormapmed figure you have admired is two machines in series. First a **normalization** (a 'norm') maps each of YOUR values — in YOUR units — onto a fraction in [0, 1]. Then the colormap (mp-16) maps that fraction to a color. The norm is the ruler's scale: same data, same map, different norm, and every pixel changes meaning. This lesson is a tour of the rulers matplotlib ships, each one answering the question 'what does it MEAN for a value to sit at fraction 0.3?' — and then of the colorbar, which is how you tell the reader which ruler you used.",
        },
        {
          kind: "heading",
          text: "Linear normalization: the default ruler",
        },
        {
          kind: "text",
          text: "The default norm is `Normalize`, and it is pure proportion: fraction = (value - vmin) / (vmax - vmin). A value at vmin paints fraction 0 (the map's first color); a value at vmax paints fraction 1; halfway paints halfway. Two behaviors surprise everyone. First, **out-of-range values are not clipped** when you call the norm directly: below-min values come back as negative fractions, above-max as greater than 1 — the colormap's LUT then shows them in its under/over colors (later this lesson). Second, if you construct `Normalize()` with no limits, it is lazy: the first data you pass it sets vmin and vmax by autoscaling, which is why a lone outlier can own an entire end of the ruler.",
        },
        {
          kind: "code",
          title: "The linear ruler, computed by hand and by matplotlib",
          output: `manual fractions : [0.0, 0.5, 1.0]
norm fractions   : [0.  0.5 1. ]
out-of-range     : [-0.5  1.5]
lazy autoscale   : [0. 1.]  vmin/vmax now: 3.0 7.0`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors
import numpy as np

norm = mcolors.Normalize(vmin=0, vmax=10)

# by hand: (v - vmin) / (vmax - vmin)
manual = [(v - 0) / 10 for v in (0, 5, 10)]
print("manual fractions :", manual)

# by matplotlib (returns an array)
print("norm fractions   :", norm(np.array([0.0, 5.0, 10.0])))

# surprise 1: out-of-range is NOT clipped by default
print("out-of-range     :", norm(np.array([-5.0, 15.0])))

# surprise 2: a lazy norm autoscales to the first data it sees
lazy = mcolors.Normalize()
print("lazy autoscale   :", lazy(np.array([3.0, 7.0])),
      " vmin/vmax now:", lazy.vmin, lazy.vmax)`,
        },
        {
          kind: "plotDoc",
          name: "matplotlib.colors.Normalize",
          purpose: "The linear ruler: map values to [0, 1] fractions in direct proportion to their distance between vmin and vmax.",
          signature: "Normalize(vmin=None, vmax=None, clip=False)",
          purposeDetail:
            "The default norm behind every imshow, pcolormesh, scatter-with-c and hexbin. Its math is one line — (v - vmin) / (vmax - vmin) — which makes it predictable, invertible and fast, and exactly right when equal DIFFERENCES in your data deserve equal color steps (counts, lengths, most physical measurements). The limits can be given explicitly (the disciplined choice for comparable figures) or left to autoscale from the data (convenient, but one outlier then owns an end of the ruler). clip=True forces out-of-range values to exactly 0/1 instead of negative/greater-than-one fractions.",
          params: [
            { name: "vmin", type: "float or None", description: "The value that maps to fraction 0. None (default) means autoscale from the data at first use.", example: "vmin=0" },
            { name: "vmax", type: "float or None", description: "The value that maps to fraction 1. None means autoscale.", example: "vmax=10" },
            { name: "clip", type: "bool", description: "True clamps out-of-range values to 0/1 instead of letting fractions escape [0, 1]. Default False.", example: "clip=True" },
          ],
          returns: {
            type: "Normalize",
            description: "A callable norm: norm(value_or_array) -> fraction(s). Carries .vmin/.vmax (possibly None until autoscaled) and .clip. Plugging it in happens via norm= on the plotting call.",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors
import numpy as np

n = mcolors.Normalize(vmin=0, vmax=10)
print("in range :", n(np.array([0.0, 2.5, 5.0, 7.5, 10.0])))
print("no clip  :", n(np.array([-5.0, 15.0])))

clipped = mcolors.Normalize(vmin=0, vmax=10, clip=True)
print("clipped  :", clipped(np.array([-5.0, 15.0])))

lazy = mcolors.Normalize()
print("autoscale:", lazy(np.array([3.0, 7.0])), lazy.vmin, lazy.vmax)`,
          exampleOutput: `in range : [0.   0.25 0.5  0.75 1.  ]
no clip  : [-0.5  1.5]
clipped  : [0. 1.]
autoscale: [0. 1.] 3.0 7.0`,
          commonMistakes: [
            {
              mistake: "Letting one outlier autoscale the whole ruler",
              why: "With vmin/vmax unset, the first data call sets them to the data's min/max — a single 10,000 among hundreds of 10s compresses everything else into a sliver of near-identical color.",
              fix: "Set limits deliberately: Normalize(vmin=0, vmax=np.percentile(data, 98)) or fixed domain limits, and mark the clipped values with extend (below).",
            },
            {
              mistake: "Assuming out-of-range values are clipped",
              why: "Default clip=False returns -0.5 for a value below vmin — the raw fraction escapes [0, 1], and what renders depends on the colormap's under/over entries.",
              fix: "Pass clip=True when you want strict clamping, or configure set_under/set_over deliberately (this lesson).",
            },
            {
              mistake: "Comparing two figures that autoscaled differently",
              why: "Each autoscaled figure gets its own vmin/vmax, so identical values paint different colors across figures.",
              fix: "Share one norm object, or pass the same explicit vmin/vmax to every panel — the backbone of honest comparison.",
            },
          ],
          related: [
            { name: "matplotlib.colors.LogNorm", relation: "the ratio ruler: for data where equal RATIOS matter more than equal differences" },
            { name: "matplotlib.colors.TwoSlopeNorm", relation: "the centered ruler: pins a reference value to fraction 0.5" },
            { name: "matplotlib.colors.BoundaryNorm", relation: "the binned ruler: values become class indices, not fractions" },
          ],
          applications: [
            "Comparable multi-panel figures: one explicit norm shared by every panel",
            "Counting scales (orders, visitors) where zero is real and differences are meaningful",
            "Preprocessing: percentile-limited norms that tame outliers honestly",
          ],
        },
        {
          kind: "heading",
          text: "LogNorm: when ratios are the story",
        },
        {
          kind: "text",
          text: "Some data spans orders of magnitude — population 1,000 to 100,000,000; viral load 10 to 100,000; earthquake energy. On a linear ruler the first decade owns almost the whole axis and the rest crowds fraction 0.999. The logarithmic ruler spends distance on MULTIPLICATION instead: fraction = (log v - log vmin) / (log vmax - log vmin). Equal distances now mean equal ratios — 1-to-10 occupies exactly as much ruler as 10-to-100 or 100-to-1000. One hard rule: log needs positive values. Zero and negatives cannot be logged; LogNorm with vmin <= 0 refuses at call time, and a zero VALUE inside a positive range comes back masked (it will paint in the 'bad' color — set_bad below).",
        },
        {
          kind: "code",
          title: "Equal ratios, equal distances — and the zero edge case",
          output: `1, 10, 100, 1000 -> [0.0 0.3333333333333333 0.6666666666666666 1.0]
rounded          : [0.0 0.333 0.667 1.0]
zero value       : [-- 0.6666666666666666] (masked -> bad color)`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors
import numpy as np

lognorm = mcolors.LogNorm(vmin=1, vmax=1000)
print("1, 10, 100, 1000 ->", lognorm(np.array([1.0, 10.0, 100.0, 1000.0])))

# each decade gets exactly one third of the ruler
print("rounded          :", np.round(lognorm(np.array([1.0, 10.0, 100.0, 1000.0])), 3))

# a zero inside the range is masked, not crashed
result = lognorm(np.ma.masked_array([0.0, 100.0], mask=[False, False]))
print("zero value       :", result, "(masked -> bad color)")`,
        },
        {
          kind: "plotDoc",
          name: "matplotlib.colors.LogNorm",
          purpose: "The ratio ruler: map values to fractions by their logarithm, so equal ratios take equal color distance.",
          signature: "LogNorm(vmin=None, vmax=None, clip=False)",
          purposeDetail:
            "Identical to Normalize except the ruler is logarithmic: fraction = (log(v) - log(vmin)) / (log(vmax) - log(vmin)). Built for data spanning orders of magnitude, where the STORY is multiplicative (growth rates, concentrations, populations). The positivity law is strict: vmin and vmax must be positive, and zero or negative data values come back masked — they render in the colormap's bad color, which is fully transparent by default (a silent hole in your figure; set_bad fixes it).",
          params: [
            { name: "vmin", type: "float > 0 or None", description: "The value mapping to fraction 0. Must be positive; None autoscales to the data's positive range.", example: "vmin=1" },
            { name: "vmax", type: "float > 0 or None", description: "The value mapping to fraction 1. Must be positive.", example: "vmax=1000" },
            { name: "clip", type: "bool", description: "Clamp out-of-range results to 0/1. Default False.", example: "clip=False" },
          ],
          returns: {
            type: "LogNorm",
            description: "A callable norm. Zero/negative values in the data return masked entries rather than fractions; a nonpositive vmin/vmax raises ValueError('Invalid vmin or vmax') when the norm is applied.",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors
import numpy as np

ln = mcolors.LogNorm(vmin=1, vmax=1_000_000)
for v in (1, 10, 1_000, 1_000_000):
    print(v, "->", round(float(ln(np.array([float(v)]))[0]), 3))

try:
    mcolors.LogNorm(vmin=0, vmax=10)(np.array([0.5]))
except ValueError as e:
    print("nonpositive range:", e)`,
          exampleOutput: `1 -> 0.0
10 -> 0.167
1000 -> 0.5
1000000 -> 1.0
nonpositive range: Invalid vmin or vmax`,
          commonMistakes: [
            {
              mistake: "Calling LogNorm with vmin=0",
              why: "log(0) is undefined; the norm raises ValueError: Invalid vmin or vmax as soon as it is applied to data.",
              fix: "Choose a small positive floor (vmin=1, or vmin=0.1) and let extend='min' mark the crushed values, or switch to SymLogNorm when data crosses zero.",
            },
            {
              mistake: "Not noticing that zeros and negatives vanish from the figure",
              why: "Inside a valid positive range, a zero VALUE returns masked, and the default bad color is fully transparent — the point simply disappears on a white canvas.",
              fix: "Set a visible bad color (cmap.set_bad) or clean/clip the data before plotting; check masked counts explicitly.",
            },
          ],
          related: [
            { name: "matplotlib.colors.SymLogNorm", relation: "log behavior on both sides of an unsigned zero" },
            { name: "matplotlib.colors.Normalize", relation: "the linear ruler LogNorm replaces when ratios matter" },
          ],
          applications: [
            "Growth data across orders of magnitude (users, revenue, viral load)",
            "Frequency spectra and concentrations",
            "Any figure where 'ten times bigger' should always look like the same step",
          ],
        },
        {
          kind: "heading",
          text: "TwoSlopeNorm: pinning the center to what it means",
        },
        {
          kind: "text",
          text: "A diverging colormap's neutral center (mp-16) is a PROMISE: this color means the reference value. Plain Normalize breaks that promise whenever the range is asymmetric — anomalies from -30 to +50 put zero at fraction 0.375, so the pale center paints +5-ish values and 'cooler than normal' squeezes into a third of the ruler. **TwoSlopeNorm** fixes this by running TWO linear rulers: one from vmin down-to (or up-to) vcenter taking the first half, one from vcenter to vmax taking the second half. The center lands at exactly 0.5, and each arm gets its own slope — which also means each HALF is internally linear but the two halves need not move at the same rate (in the -30..0..50 example, a tenth of the left arm is 6 units; of the right arm, 10).",
        },
        {
          kind: "code",
          title: "Centered versus plain linear on an asymmetric range",
          output: `values        : [-30. -15.   0.  25.  50.]
plain linear  : [0.    0.188 0.375 0.688 1.   ] <- zero at 0.375
two-slope     : [0.   0.25 0.5  0.75 1.  ] <- zero pinned at 0.5
misuse        : vmin, vcenter, and vmax must be in ascending order`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors
import numpy as np

linear = mcolors.Normalize(vmin=-30, vmax=50)
twoslope = mcolors.TwoSlopeNorm(vcenter=0, vmin=-30, vmax=50)

vals = np.array([-30.0, -15.0, 0.0, 25.0, 50.0])
print("values        :", vals)
print("plain linear  :", np.round(linear(vals), 3), "<- zero at",
      round(float(linear(np.array([0.0]))[0]), 3))
print("two-slope     :", np.round(twoslope(vals), 3), "<- zero pinned at",
      round(float(twoslope(np.array([0.0]))[0]), 3))

# vcenter must actually sit between vmin and vmax
try:
    mcolors.TwoSlopeNorm(vcenter=30, vmin=-20, vmax=20)
except ValueError as e:
    print("misuse        :", e)`,
        },
        {
          kind: "plotDoc",
          name: "matplotlib.colors.TwoSlopeNorm",
          purpose: "The centered ruler: two linear arms meeting at vcenter, so a reference value paints exactly the colormap's middle.",
          signature: "TwoSlopeNorm(vcenter, vmin=None, vmax=None)",
          purposeDetail:
            "The norm for diverging maps on asymmetric data. Below vcenter the ruler is linear over (vmin, vcenter) mapped to fractions (0, 0.5); above it, linear over (vcenter, vmax) mapped to (0.5, 1). Zero (or any reference) pinned as vcenter lands on the neutral middle of coolwarm/RdBu/BrBG, restoring the promise 'one hue per side of the reference'. vcenter is required and must satisfy vmin < vcenter < vmax — ascending order is checked, and violations raise immediately. When vmin/vmax are omitted they autoscale from the data (still honoring vcenter).",
          params: [
            { name: "vcenter", type: "float", required: true, description: "The reference value that maps to fraction 0.5 — typically 0 for anomalies and differences.", example: "vcenter=0" },
            { name: "vmin", type: "float or None", description: "Value at fraction 0. None autoscales to the data's minimum.", example: "vmin=-30" },
            { name: "vmax", type: "float or None", description: "Value at fraction 1. None autoscales to the data's maximum.", example: "vmax=50" },
          ],
          returns: {
            type: "TwoSlopeNorm",
            description: "A callable norm whose two arms are separately linear around vcenter. Raises ValueError('vmin, vcenter, and vmax must be in ascending order') for a center outside the range.",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors
import numpy as np

ts = mcolors.TwoSlopeNorm(vcenter=0, vmin=-20, vmax=20)
print("symmetric:", ts(np.array([-20.0, -10.0, 0.0, 10.0, 20.0])))

lazy = mcolors.TwoSlopeNorm(vcenter=0)
lazy.autoscale_None(np.array([-30.0, 50.0]))
print("autoscale:", lazy.vmin, lazy.vmax)
print("center   :", lazy(np.array([0.0])))`,
          exampleOutput: `symmetric: [0.   0.25 0.5  0.75 1.  ]
autoscale: -30.0 50.0
center   : [0.5]`,
          commonMistakes: [
            {
              mistake: "Using a diverging map with a plain Normalize on asymmetric data",
              why: "Normalize puts the range's midpoint — not your reference — at fraction 0.5, so the neutral center paints the wrong value and the two hues cover unequal amounts of meaning.",
              fix: "TwoSlopeNorm(vcenter=reference) whenever the map is diverging and the range is asymmetric.",
            },
            {
              mistake: "Forgetting that each arm is separately linear",
              why: "With vmin=-30, vcenter=0, vmax=50, one tenth of the left arm is 3 units but one tenth of the right arm is 5 — readers comparing across the center are comparing different units-per-pixel.",
              fix: "State the centering in the caption, or use a symmetric range (vmin=-M, vmax=M) when the science allows it.",
            },
          ],
          related: [
            { name: "matplotlib.colors.Normalize", relation: "one ruler instead of two; no special center" },
            { name: "matplotlib.colors.SymLogNorm", relation: "two LOG arms around zero for asymmetric magnitudes" },
          ],
          applications: [
            "Temperature anomalies around a zero baseline",
            "Percentage differences from a target (below/above plan)",
            "Correlation-style data pinned at a meaningful midpoint",
          ],
        },
        {
          kind: "heading",
          text: "BoundaryNorm: data as classes",
        },
        {
          kind: "text",
          text: "Sometimes a value's exact magnitude matters less than its CLASS: 'below -2', '-2 to 0', '0 to 2', 'above 2'. **BoundaryNorm** turns a sorted list of boundaries into exactly that: each value gets the INDEX of the bin it falls into (half-open: [lo, hi)), an integer from 0 to len(boundaries)-2 — which is why it pairs naturally with a ListedColormap or a resampled map of the same size. Values beyond the ends get sentinel indices (-1 and ncolors) rather than errors. The trap to know: if you pass extend='both' (so the colorbar draws under/over triangles), the extensions COUNT as bins — 5 boundaries means 4 interior bins plus 2 extension bins, and ncolors must be at least 6.",
        },
        {
          kind: "code",
          title: "Bins, sentinels, and the extend gotcha",
          output: `bin indices: [0 0 2 4] (half-open bins: -1.5 sits in [-2, -1))
out-of-range: [-1 5] (sentinels, not errors)
extend trap: There are 6 color bins including extensions, but ncolors = 5; ncolors must equal or exceed the number of bins
with extend: [-1 3 6]`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors
import numpy as np

bounds = [-2, -1, 0, 1, 2]
bn = mcolors.BoundaryNorm(bounds, ncolors=5)

vals = np.array([-2.0, -1.5, 0.5, 1.9])
print("bin indices:", bn(vals), "(half-open bins: -1.5 sits in [-2, -1))")
print("out-of-range:", bn(np.array([-3.0, 3.0])),
      "(sentinels, not errors)")

# the gotcha: extensions count as bins
try:
    mcolors.BoundaryNorm(bounds, ncolors=5, extend="both")
except ValueError as e:
    print("extend trap:", e)

ok = mcolors.BoundaryNorm(bounds, ncolors=6, extend="both")
print("with extend:", ok(np.array([-2.5, 0.0, 2.5])))`,
        },
        {
          kind: "plotDoc",
          name: "matplotlib.colors.BoundaryNorm",
          purpose: "The binned ruler: convert values into the indices of the boundary intervals they fall into — the norm behind discrete, legend-able color scales.",
          signature: "BoundaryNorm(boundaries, ncolors, clip=False, *, extend='neither')",
          purposeDetail:
            "Give it a sorted boundary list and it returns, for each value, the index of its half-open interval [bounds[i], bounds[i+1]) — an integer, not a fraction. Paired with a ListedColormap (or any map resampled to the bin count), this produces hard-edged CLASS maps: each color is a nameable category like '0 to 2 degrees of warming'. Out-of-range values receive sentinel indices (-1 below, ncolors above) that render in the under/over colors when extensions are configured. With extend set, remember the arithmetic: interior bins + extension bins <= ncolors, or construction raises.",
          params: [
            { name: "boundaries", type: "sequence of floats", required: true, description: "Strictly increasing edge values. len(boundaries) - 1 interior bins exist.", example: "[-2, -1, 0, 1, 2]" },
            { name: "ncolors", type: "int", required: true, description: "Colors available in the paired colormap. Must be >= number of bins INCLUDING any extend arms.", example: "ncolors=5" },
            { name: "clip", type: "bool", description: "Clip out-of-range values to the first/last valid bin index instead of sentinels. Default False.", example: "clip=False" },
            { name: "extend", type: "'neither' | 'min' | 'max' | 'both'", description: "Declare under/over arms so the colorbar draws triangles; the arms consume bins, so ncolors must cover them.", example: "extend='both'" },
          ],
          returns: {
            type: "BoundaryNorm",
            description: "A callable norm returning integer bin indices (array of int). Sentinel -1 for below-range, ncolors for above-range when clip=False.",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors
import numpy as np

bounds = [-30, -10, -2, 2, 10, 30]
bn = mcolors.BoundaryNorm(bounds, ncolors=5)

vals = np.array([-25.0, -5.0, 0.0, 5.0, 15.0, 28.0])
print("values :", vals)
print("bins   :", bn(vals))
print("bin edges:", bounds)`,
          exampleOutput: `values : [-25.  -5.   0.   5.  15.  28.]
bins   : [0 1 2 3 4 4]
bin edges: [-30, -10, -2, 2, 10, 30]`,
          commonMistakes: [
            {
              mistake: "Passing ncolors smaller than the bin count",
              why: "Construction raises ValueError — e.g. 5 boundaries with extend='both' means 6 bins, so ncolors=5 fails with 'ncolors must equal or exceed the number of bins'.",
              fix: "Count interior bins (len(bounds) - 1) plus extension arms, and resample the colormap to exactly that count.",
            },
            {
              mistake: "Expecting smooth gradients from a binned figure",
              why: "BoundaryNorm quantizes by design: every value in a bin paints that bin's single color, so gentle differences vanish.",
              fix: "Bins are a feature for CLASS communication. When magnitude matters, use Normalize/LogNorm/TwoSlopeNorm instead.",
            },
            {
              mistake: "Unsorted or duplicated boundaries",
              why: "The half-open interval math requires strictly increasing edges; anything else misplaces or crashes values.",
              fix: "Sort and deduplicate first: bounds = sorted(set(bounds)).",
            },
          ],
          related: [
            { name: "ListedColormap", relation: "the natural colormap partner: one color per bin" },
            { name: "TwoSlopeNorm", relation: "continuous centering instead of discrete classes" },
            { name: "Colormap.resampled", relation: "shrink a smooth map to exactly the bin count" },
          ],
          applications: [
            "Named severity classes: heat warnings, air-quality bands, alert levels",
            "Map choropleths where each region gets a legend-able class",
            "Readable print figures: 5 flat classes survive photocopying better than 256 blends",
          ],
        },
        {
          kind: "heading",
          text: "The specialists: SymLogNorm and PowerNorm",
        },
        {
          kind: "text",
          text: "Two more rulers cover the awkward middles. **SymLogNorm** is logarithmic on BOTH sides of zero with a small linear 'lintresh' zone around the origin (log cannot pass through zero; the linear bridge crosses it): perfect for signed data spanning orders of magnitude — profit/loss across deals, field measurements with instrument noise near zero. **PowerNorm** applies a gamma exponent to the linear fraction (t^gamma): gamma=0.5 spends more ruler on low values (helping skewed data that crowds the bottom), gamma=2 does the reverse. Neither is a default; both are deliberate responses to a data SHAPE.",
        },
        {
          kind: "code",
          title: "Symmetric log and power rulers, verified value by value",
          output: `SymLog : [0.0 0.161 0.321 0.5 0.679 0.839 1.0]
        (linear bridge around 0; log arms beyond +/- 1)
Power  : [0.  0.5 1. ] <- sqrt spends ruler on low values
gamma 2: [0.     0.0625 1.    ] <- square spends ruler on high values`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors
import numpy as np

sl = mcolors.SymLogNorm(linthresh=1, vmin=-100, vmax=100)
vals = np.array([-100.0, -10.0, -1.0, 0.0, 1.0, 10.0, 100.0])
print("SymLog :", np.round(sl(vals), 3))
print("        (linear bridge around 0; log arms beyond +/- 1)")

pn = mcolors.PowerNorm(gamma=0.5, vmin=0, vmax=100)
print("Power  :", pn(np.array([0.0, 25.0, 100.0])),
      "<- sqrt spends ruler on low values")

pn2 = mcolors.PowerNorm(gamma=2, vmin=0, vmax=100)
print("gamma 2:", pn2(np.array([0.0, 25.0, 100.0])),
      "<- square spends ruler on high values")`,
        },
        {
          kind: "table",
          title: "Choosing a norm: the decision table",
          headers: ["Your data means...", "Norm", "The ruler's promise"],
          rows: [
            ["Magnitude; equal differences matter", "Normalize", "Equal value differences take equal color steps"],
            ["Magnitude across orders; ratios matter", "LogNorm", "Equal ratios (x10) take equal steps; positive values only"],
            ["Deviation from a reference (asymmetric range)", "TwoSlopeNorm(vcenter=ref)", "Reference paints the neutral center; two linear arms"],
            ["Class membership", "BoundaryNorm", "Each color names a bin; boundaries are the legend"],
            ["Signed data spanning orders of magnitude", "SymLogNorm(linthresh=...)", "Log arms both sides of a linear bridge through zero"],
            ["Skewed data crowding one end", "PowerNorm(gamma)", "Gamma bends the ruler: <1 favors low values, >1 favors high"],
          ],
          caption: "One question picks the norm: what does it MEAN for two values to be 'equally far apart' in this dataset?",
        },
        {
          kind: "heading",
          text: "Colorbars: the legend of color",
        },
        {
          kind: "text",
          text: "An axis has tick labels so readers can measure position; a color scale needs the same courtesy. **fig.colorbar(mappable)** builds it: a slim axes holding the colormap with labeled ticks, so a reader can answer 'what value is this orange?'. The mappable is the artist that carries the map and norm (what pcolormesh/imshow/scatter return). Everything is configurable — label text (units included, always), orientation, size, placement — and the bar can be SHARED across panels by passing ax=[ax1, ax2], which steals room from both. The extend argument adds pointed triangles for data beyond the limits: honest flags for 'there is more, clipped for readability'.",
        },
        {
          kind: "plotDoc",
          name: "fig.colorbar",
          purpose: "Build the labeled color scale that lets a reader convert colors back into values.",
          signature: "FigureBase.colorbar(self, mappable, cax=None, ax=None, use_gridspec=True, **kwargs)",
          purposeDetail:
            "The colorbar factory. Given a mappable (the artist returned by pcolormesh, imshow, scatter-with-c, contourf...), it reads that artist's cmap and norm, draws the scale beside your axes, and returns a Colorbar whose .ax is a real Axes you can restyle. The label= keyword sets the scale's caption (units included — same law as axis labels). extend= draws under/over triangles declaring that data was clipped. Passing a LIST of axes to ax= takes space from all of them and yields one shared bar — the honest way to compare panels. The Colorbar object exposes ticks, locator, and formatting for surgical control.",
          params: [
            { name: "mappable", type: "ScalarMappable", required: true, description: "The artist carrying cmap+norm — im = ax.pcolormesh(...) then fig.colorbar(im, ...).", example: "fig.colorbar(im, ax=ax)" },
            { name: "ax", type: "Axes or list of Axes", description: "Which axes to steal space from. A list shares one bar across panels.", example: "fig.colorbar(im, ax=[ax1, ax2])" },
            { name: "label", type: "str", description: "The scale's caption, with units: 'Temperature anomaly (deg C)'.", example: "label='Anomaly (deg C)'" },
            { name: "extend", type: "'neither' | 'min' | 'max' | 'both'", description: "Draw pointed ends declaring out-of-range data exists.", example: "extend='both'" },
            { name: "orientation", type: "'vertical' | 'horizontal'", description: "Bar direction. Default vertical.", example: "orientation='horizontal'" },
            { name: "fraction / shrink / pad", type: "float", description: "Size geometry: fraction of the stolen space, bar length scale, and gap. Defaults are sane; touch them when the bar crowds the plot.", example: "fraction=0.05" },
          ],
          returns: {
            type: "Colorbar",
            description: "The colorbar object: .ax (its Axes), .locator (tick chooser), .extend (readback of the setting). Restyle ticks via .set_ticks / .set_ticklabels; read the label via .ax.get_ylabel() (vertical) or .ax.get_xlabel() (horizontal).",
          },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

data = np.arange(12).reshape(3, 4)

fig, ax = plt.subplots(figsize=(5.2, 4))
im = ax.pcolormesh(data, cmap="viridis")
cbar = fig.colorbar(im, ax=ax, extend="both", label="visitors (count)")

print("label readback :", cbar.ax.get_ylabel())
print("extend readback:", cbar.extend)
print("locator        :", type(cbar.locator).__name__)

fig2, (ax1, ax2) = plt.subplots(1, 2)
im1 = ax1.pcolormesh(data, cmap="viridis", vmin=0, vmax=11)
im2 = ax2.pcolormesh(data * 2, cmap="viridis", vmin=0, vmax=22)
fig2.colorbar(im1, ax=[ax1, ax2])
print("shared bar, fig2 axes:", len(fig2.axes))`,
          exampleOutput: `label readback : visitors (count)
extend readback: both
locator        : AutoLocator
shared bar, fig2 axes: 3`,
          commonMistakes: [
            {
              mistake: "Forgetting the label (or the units)",
              why: "A colorbar without a unit-bearing label forces the reader to guess whether 20 means count, percent or degrees — the color-scale version of an unlabeled axis.",
              fix: "Always pass label='...' with units, exactly as you label axes (mp-09's law).",
            },
            {
              mistake: "A separate autoscaled colorbar per panel",
              why: "Each bar then has different limits, so the same orange means 10 in one panel and 25 in another — the comparison silently lies.",
              fix: "One shared norm + fig.colorbar(im, ax=[ax1, ax2]), or identical vmin/vmax on every mappable.",
            },
            {
              mistake: "extend='both' when nothing is out of range",
              why: "The triangles promise clipped data; readers will hunt for it.",
              fix: "Use extend only when values actually fall beyond vmin/vmax (or a BoundaryNorm's bounds).",
            },
          ],
          related: [
            { name: "Normalize family", relation: "the ruler the bar displays; change the norm and the bar's ticks follow" },
            { name: "Colormap.set_under / set_over", relation: "the colors those extend triangles paint" },
            { name: "ax.legend", relation: "the categorical sibling: names series; colorbars measure scales" },
          ],
          applications: [
            "Any heatmap or scatter-color figure: the bar is not optional",
            "Multi-panel comparisons with one shared scale",
            "Publication figures where extend triangles declare clipping honestly",
          ],
        },
        {
          kind: "heading",
          text: "Under, over, bad: the colors for the edge cases",
        },
        {
          kind: "text",
          text: "Colormaps reserve three special slots. **Under** paints values below the ruler (fraction < 0 — below vmin, or beyond a BoundaryNorm's low edge). **Over** paints values above it. **Bad** paints missing data: NaN, and masked entries (a zero inside LogNorm comes back masked, remember). Their defaults are worth knowing cold: under and over inherit the map's END colors (out-of-range data quietly looks like an extreme), while bad is **fully transparent** — on a white page, missing cells simply disappear. That silence is a trap: a sensor outage looks identical to 'no anomaly'. The fixes: set_under/set_over (or with_extremes, which returns a NEW map instead of mutating) to make clipped data visually distinct, and set_bad to give missing data an honest, visible color. One discipline rule: always mutate a COPY of the map — set_bad on a map straight from the registry can leak into every later figure in the process.",
        },
        {
          kind: "code",
          title: "Commanding the three special colors (safely)",
          output: `under default : #440154 (same as first stop: #440154)
over default  : #fde725
bad default   : [[0. 0. 0. 0.]] <- invisible on white
flagged under : #3b82f6
flagged over  : #dc2626
flagged bad   : #9ca3af
original safe : #440154 #000000
copy bad      : #9ca3af`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import matplotlib.colors as mcolors
import numpy as np

viridis = plt.get_cmap("viridis")

# defaults: under/over take the END colors; bad is fully transparent
print("under default :", mcolors.to_hex(viridis(-0.5)),
      "(same as first stop:", mcolors.to_hex(viridis(0.0)) + ")")
print("over default  :", mcolors.to_hex(viridis(1.5)))
masked = np.ma.masked_array([0.5], mask=[True])
print("bad default   :", viridis(masked), "<- invisible on white")

# with_extremes returns a NEW map; the original is untouched
flagged = viridis.with_extremes(under="#3b82f6", over="#dc2626",
                                bad="#9ca3af")
print("flagged under :", mcolors.to_hex(flagged(-0.5)))
print("flagged over  :", mcolors.to_hex(flagged(1.5)))
print("flagged bad   :", mcolors.to_hex(flagged(masked)[0]))
print("original safe :", mcolors.to_hex(viridis(0.0)),
      mcolors.to_hex(viridis(masked)[0]))

# the mutation path: copy first, then set_bad
local = viridis.copy()
local.set_bad(color="#9ca3af", alpha=1.0)
print("copy bad      :", mcolors.to_hex(local(masked)[0]))`,
        },
        {
          kind: "plotViz",
          title: "The normalization explorer: one map, four rulers",
          mode: "norm",
          dataRange: { lo: -30, hi: 50 },
          center: 0,
          colormapNames: ["coolwarm", "viridis", "RdBu", "plasma"],
          caption:
            "Eleven sample values from -30 to +50, each painted by the SAME colormap through the ruler you choose. Switch the norm: Linear puts zero at fraction 0.375 (look at where the neutral color lands — it paints +5, not 0); TwoSlope pins zero to the exact middle and splits the ruler into two arms; Log refuses negatives (watch them flag as 'bad'); Power spends the ruler on low values. Drag vmin and vmax and watch which samples get reclassified — and how the extend-style under/over band lights up for anything that leaves the ruler.",
        },
        {
          kind: "plotDemo",
          title: "One anomaly grid, three honest rulers",
          figureNote:
            "The SAME 5x7 grid of temperature anomalies (-2.4 to +2.1 around zero), three normalizations. Left: plain Normalize with vmin/vmax from the data — because the range is asymmetric (-2.4 to +2.1), zero lands slightly left of center and the neutral gray paints a small POSITIVE value. Middle: TwoSlopeNorm(vcenter=0) with the RdBu_r map — zero exactly at the pale center, one blue-to-red arm per side; this is the scientifically correct reading. Right: BoundaryNorm with five named classes — magnitudes collapse into legend-able bands ('cold', 'cool', 'near normal', 'warm', 'hot'). Each colorbar carries units; read each bar's tick spacing to see the ruler's promise change.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import matplotlib.colors as mcolors
import numpy as np

anom = np.array([
    [-2.4, -1.8, -1.1, -0.6, -0.2,  0.3,  0.9],
    [-1.7, -1.2, -0.8, -0.1,  0.4,  0.8,  1.3],
    [-0.9, -0.5, -0.2,  0.1,  0.7,  1.2,  1.7],
    [-0.4,  0.0,  0.3,  0.6,  1.0,  1.5,  2.0],
    [ 0.2,  0.5,  0.8,  1.1,  1.4,  1.8,  2.1],
])

linear = mcolors.Normalize(vmin=anom.min(), vmax=anom.max())
centered = mcolors.TwoSlopeNorm(vcenter=0, vmin=-2.5, vmax=2.5)
bounds = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5]
classes = mcolors.BoundaryNorm(bounds, ncolors=5)
bin_cmap = mcolors.ListedColormap(
    ["#2166ac", "#92c5de", "#f7f7f7", "#f4a582", "#b2182b"])

fig, axes = plt.subplots(1, 3, figsize=(13.5, 4.4))
im0 = axes[0].pcolormesh(anom, cmap="coolwarm", norm=linear)
axes[0].set_title("Normalize: zero drifts off-center", loc="left",
                  fontsize=10)
fig.colorbar(im0, ax=axes[0], label="anomaly (deg C)")

im1 = axes[1].pcolormesh(anom, cmap="RdBu_r", norm=centered)
axes[1].set_title("TwoSlopeNorm: zero = neutral center", loc="left",
                  fontsize=10)
fig.colorbar(im1, ax=axes[1], label="anomaly (deg C)")

im2 = axes[2].pcolormesh(anom, cmap=bin_cmap, norm=classes)
axes[2].set_title("BoundaryNorm: five named classes", loc="left",
                  fontsize=10)
fig.colorbar(im2, ax=axes[2], label="anomaly class",
             ticks=[-2, -1, 0, 1, 2])

for ax in axes:
    ax.set_xticks(range(7))
    ax.set_xlabel("sensor column")
axes[0].set_ylabel("sensor row")

print("linear zero at  :", round(float(linear(np.array([0.0]))[0]), 3))
print("centered zero at:", round(float(centered(np.array([0.0]))[0]), 3))
print("class of +0.8   :", int(classes(np.array([0.8]))[0]), "(0..0.5 is class 2)")`,
          output: `linear zero at  : 0.533
centered zero at: 0.5
class of +0.8   : 3 (0..0.5 is class 2)`,
        },
        {
          kind: "plotDemo",
          title: "Missing data made visible: masked cells and extended ends",
          figureNote:
            "A weekly visitor-count grid drawn with deliberate honesty features. The pale gray cells (top-right and mid-left) are MASKED entries — a sensor outage and a closed day — painted by set_bad on a copy of viridis; without it they would be fully transparent and look identical to 'no visitors'. The colorbar's pointed ends (extend='both') declare that some values fell beyond the chosen limits: the under-triangle blue flags the cramped low values, the over-triangle yellow the clipped peaks. Count the gray cells (2) and the triangles (2) — every special state in this figure is visible and nameable.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = 6
days = 7
rng = np.random.default_rng(7)
visitors = rng.integers(40, 260, size=(weeks, days)).astype(float)

# two sensors were down: mask those cells
visitors[0, 5] = np.ma.masked
visitors[3, 1] = np.ma.masked
visitors = np.ma.masked_invalid(visitors)

cmap = plt.get_cmap("viridis").copy()
cmap.set_bad(color="#9ca3af", alpha=1.0)

fig, ax = plt.subplots(figsize=(8.5, 5))
im = ax.pcolormesh(visitors, cmap=cmap,
                   norm=plt.Normalize(vmin=60, vmax=200),
                   edgecolors="white", linewidth=0.5)
cbar = fig.colorbar(im, ax=ax, extend="both",
                    label="visitors (count per day)")

ax.set_xlabel("day of week (0 = Monday)")
ax.set_ylabel("week")
ax.set_title("Gray cells are missing data, not zero visitors",
             loc="left")

n_masked = int(np.ma.count_masked(visitors))
n_under = int((visitors.compressed() < 60).sum())
n_over = int((visitors.compressed() > 200).sum())
print("masked cells:", n_masked)
print("below vmin  :", n_under, "-> painted by the under color")
print("above vmax  :", n_over, "-> painted by the over color")
print("colorbar extend:", cbar.extend)`,
          output: `masked cells: 2
below vmin  : 2 -> painted by the under color
above vmax  : 13 -> painted by the over color
colorbar extend: both`,
        },
        {
          kind: "tryIt",
          title: "Break the ruler, then fix it",
          task:
            "The starter draws a growth curve dataset (1, 10, 100, 1000, 10000) with a LINEAR norm — watch the first four values collapse into one color. Your jobs: (1) print the linear fractions to confirm the squash; (2) switch to LogNorm(1, 10000) and print the fractions again (each decade should own 0.25 of the ruler); (3) build TwoSlopeNorm(vcenter=100, vmin=1, vmax=10000), print where 100 lands (0.5), and note the two arms' different rates; (4) sample the colormap at each fraction with to_hex to see the colors the reader would actually get.",
          hint: "norm(np.array([...])) returns the fractions directly. For the color preview: mcolors.to_hex(plt.get_cmap('viridis')(fraction)) — fractions are scalars, so index [0] or loop.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import matplotlib.colors as mcolors
import numpy as np

growth = np.array([1.0, 10.0, 100.0, 1000.0, 10000.0])

linear = mcolors.Normalize(vmin=1, vmax=10000)
print("linear :", np.round(linear(growth), 4))

# TODO 1: LogNorm(1, 10000) fractions
# TODO 2: TwoSlopeNorm(vcenter=100, vmin=1, vmax=10000) fractions
# TODO 3: hex colors the reader sees for the log version

print("done")`,
        },
      ],
      terms: [
        { term: "normalization (norm)", definition: "The scale that converts data values in your units into fractions in [0, 1] before the colormap paints them. Changing it recolors the figure without touching the map." },
        { term: "autoscaling", definition: "A norm with unset vmin/vmax deriving its limits from the first data it sees — convenient, but vulnerable to outliers and figure-to-figure inconsistency." },
        { term: "vcenter", definition: "TwoSlopeNorm's reference value, pinned to fraction 0.5 so a diverging map's neutral color means exactly what it promises." },
        { term: "under / over / bad", definition: "The colormap's three special colors: below-range, above-range, and missing/invalid data. Defaults: the map's end colors, end colors, and fully transparent." },
        { term: "masked array", definition: "A NumPy array with a parallel boolean mask marking entries as missing; matplotlib paints masked entries in the bad color." },
        { term: "extend (colorbar)", definition: "Pointed triangles at a colorbar's ends declaring that data beyond the limits exists and was clipped." },
      ],
      mistakes: [
        {
          mistake: "One outlier washes out the whole figure",
          why: "Autoscaled linear limits give the outlier an entire end of the ruler; every other value crowds into a sliver of near-identical color.",
          fix: "Deliberate limits (Normalize(vmin=..., vmax=...)) or a different ruler (LogNorm for ratios, percentile clipping plus extend for spikes), and set_under/set_over so the clipped values are visibly flagged.",
        },
        {
          mistake: "A diverging map whose neutral center is not the reference value",
          why: "Plain Normalize puts the RANGE midpoint at 0.5; on asymmetric data (-30..+50) zero lands at fraction 0.375 and the neutral gray paints the wrong value.",
          fix: "TwoSlopeNorm(vcenter=0) — or a symmetric range when the science allows.",
        },
        {
          mistake: "Missing data silently disappearing",
          why: "Masked and NaN entries paint in the default bad color, which is fully transparent — a sensor outage becomes indistinguishable from an empty cell on a white page.",
          fix: "cmap.set_bad(color=..., alpha=1.0) on a COPY of the map, and check np.ma.count_masked(data) before shipping.",
        },
        {
          mistake: "BoundaryNorm(boundaries, ncolors) crashing when extend is set",
          why: "Extension arms count as bins: 5 boundaries with extend='both' need ncolors >= 6, and construction raises ValueError otherwise.",
          fix: "Count interior bins plus arms, resample the colormap to exactly that count, and pass the same extend to fig.colorbar.",
        },
      ],
      takeaways: [
        "The norm is the ruler, the colormap is the paint: value -> norm -> fraction -> color. Diagnose color problems at the norm first.",
        "Pick the ruler by meaning: Normalize for differences, LogNorm for ratios (positive only), TwoSlopeNorm for centered deviation, BoundaryNorm for classes, SymLogNorm for signed magnitudes, PowerNorm for skew.",
        "Normalize does not clip by default; out-of-range fractions escape [0, 1] and paint in the under/over colors — which default to the map's ends.",
        "A colorbar is a measurement instrument: label it with units, share it across panels, and use extend triangles to declare clipping honestly.",
        "Masked and NaN data is invisible by default — set_bad on a copy of the map turns missing data into an honest, visible state.",
      ],
      quiz: [
        {
          id: "mp-17-q1",
          prompt: "Anomalies run -30 to +50 around a zero baseline, drawn with coolwarm and plain Normalize(vmin=-30, vmax=50). Where does the neutral middle color land?",
          options: [
            { text: "At fraction 0.375 — it paints a small POSITIVE value (+5), because the range midpoint is +10 and zero sits left of center", correct: true, feedback: "Correct: zero maps to (0-(-30))/80 = 0.375, so the neutral center is spent on the wrong value — exactly what TwoSlopeNorm exists to fix." },
            { text: "Exactly at zero, because the map is symmetric", correct: false, feedback: "The MAP is symmetric; the RULER is not. Normalize divides by the full 80-unit span regardless of the map's design." },
            { text: "At fraction 0.5 only if you also pass vcenter", correct: false, feedback: "Normalize has no vcenter parameter — that is TwoSlopeNorm's signature feature." },
            { text: "Nowhere — coolwarm refuses asymmetric ranges", correct: false, feedback: "It draws happily; the failure is semantic (wrong value painted neutral), not an error." },
          ],
          explanation: "Plain Normalize centers the RANGE midpoint, not the reference. Pin the reference with TwoSlopeNorm(vcenter=0).",
        },
        {
          id: "mp-17-q2",
          prompt: "LogNorm(vmin=1, vmax=1000) is applied to a value of 0. What happens?",
          options: [
            { text: "The result is masked, and the cell paints in the colormap's bad color — fully transparent by default", correct: true, feedback: "Right: log(0) is undefined, so the norm masks the value; the default bad color is (0, 0, 0, 0), an invisible hole on white." },
            { text: "It raises ValueError immediately", correct: false, feedback: "A zero VALUE inside a positive range does not raise — only nonpositive vmin/vmax do ('Invalid vmin or vmax')." },
            { text: "It clamps to fraction 0.0", correct: false, feedback: "Clamping is clip=True behavior for out-of-RANGE values; zero here is unloggable, handled by masking instead." },
            { text: "It paints pure black", correct: false, feedback: "Nothing paints black automatically — the default is transparency, which is precisely the trap." },
          ],
          explanation: "Zeros under a log ruler come back masked and disappear unless you set a visible bad color.",
        },
        {
          id: "mp-17-q3",
          prompt: "BoundaryNorm([-2, -1, 0, 1, 2], ncolors=5, extend='both') raises ValueError. Why?",
          options: [
            { text: "Extensions count as bins: 4 interior bins + 2 extension arms = 6, but ncolors is only 5", correct: true, feedback: "Exactly — the error says 'ncolors must equal or exceed the number of bins'. Use ncolors=6 (and a 6-color or resampled map)." },
            { text: "BoundaryNorm does not support extend", correct: false, feedback: "It does — as a keyword-only argument — as long as the bin arithmetic adds up." },
            { text: "The boundaries must include zero as the first value", correct: false, feedback: "Boundaries can be any strictly increasing values; the failure is the color count." },
            { text: "extend and clip cannot both be set", correct: false, feedback: "clip was not set here; the two are independent." },
          ],
          explanation: "With extensions declared, the arms consume bins: ncolors must cover interior bins PLUS the arms.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-18
    {
      slug: "mp-18",
      title: "Colorblind-Safe Design",
      minutes: 30,
      summary:
        "Designing color that survives every reader: what color-vision deficiencies actually do to a chart, how to simulate and measure them in code, the Okabe-Ito palette, grayscale checks, and redundant encoding — color plus markers, linestyle and direct labels — as the working habit.",
      kind: "coding",
      objectives: [
        "Explain the main color-vision deficiency types (deuteranopia, protanopia, tritanopia) and why red-green confusions dominate the design problem",
        "Simulate color-vision deficiency and grayscale in your own code with a small linear-RGB matrix model, and use the simulation to measure palette separation numerically",
        "Choose an accessible palette (Okabe-Ito and friends) for categorical work and a perceptually ordered, CVD-aware colormap (viridis, cividis) for quantitative work",
        "Apply redundant encoding so every series is identifiable by at least one non-color channel: markers, linestyle, direct labels, annotation",
        "Audit a figure for accessibility before shipping: CVD simulation, grayscale luminance separation, and text contrast",
      ],
      why: "You do not see your chart the way every reader does. Roughly 8% of men and 0.5% of women have a color-vision deficiency — for a dashboard with a hundred daily readers, that is several people every day for whom the red series and the green series are the SAME series. Grayscale printing and cheap projectors erase hue for everyone else. And the failures are silent: nobody emails to say your legend collapsed; they just misread the chart. The good news is that the fixes are cheap and testable. You can SIMULATE the main deficiencies in a dozen lines of NumPy (this lesson does, with the same math the course's interactive simulator uses), you can MEASURE whether palette members stay distinguishable, and you can make color redundant — every series also identified by marker, linestyle or a direct label — so the chart survives even total hue loss. This lesson turns accessibility from a vague virtue into a checklist you run before shipping any colored figure.",
      blocks: [
        {
          kind: "text",
          text: "Close one eye and the world barely changes; now imagine closing one CONE type. That is the daily reality of color-vision deficiency (CVD): not black-and-white vision, but a flattened color space in which certain pairs of hues collapse toward each other. A red line and a green line that you see as opposites become two similar earthy tones; a green marker and a brown marker trade places. The chart you spent an hour perfecting still renders — it simply stops carrying the distinctions you built it to carry. This final Part D lesson is about designing so that never happens: understand what changes, simulate it, measure it, and above all stop depending on color alone.",
        },
        {
          kind: "heading",
          text: "What actually changes: the three common deficiencies",
        },
        {
          kind: "text",
          text: "Human color vision mixes three cone types (long/medium/short wavelength — informally red, green, blue). **Deuteranopia** lacks the medium ('green') cones and is the most common form; **protanopia** lacks the long ('red') cones; both flatten the red-green axis, which is exactly the axis the classic 'red versus green' chart depends on. **Tritanopia** lacks the short ('blue') cones and confuses blue with yellow — far rarer (well under 0.1% of either sex) but worth knowing. Full achromatopsia (no color at all) is rarer still, but grayscale PRINTING gives everyone a taste of it. The design consequence is one sentence: never encode information in the red-green difference alone, because that is the difference most likely to vanish.",
        },
        {
          kind: "table",
          title: "The deficiencies, what collapses, what survives",
          headers: ["Type", "Missing cones", "Roughly", "What collapses", "What survives"],
          rows: [
            ["Deuteranopia", "Medium ('green')", "~5% of men", "Red vs green; purple vs blue", "Blue vs yellow; lightness differences"],
            ["Protanopia", "Long ('red')", "~1% of men", "Red vs green (reds darken)", "Blue vs yellow; lightness differences"],
            ["Tritanopia", "Short ('blue')", "<0.1%", "Blue vs yellow; violet vs green", "Red vs green; lightness differences"],
            ["Grayscale (everyone)", "All hue (print)", "any printer", "Every hue distinction", "Lightness differences ONLY"],
          ],
          caption: "Lightness differences survive every row of this table — which is why ordered palettes should be ordered by lightness, and why redundancy (markers, linestyle, labels) is the universal fallback.",
        },
        {
          kind: "heading",
          text: "Simulating CVD in your own code",
        },
        {
          kind: "text",
          text: "You do not need special software to preview your palette. The standard trick (Viénot, Brettel and Mollon's approach, in its simplified linear-RGB form) is a 3x3 matrix per deficiency type, applied in LINEAR light: convert sRGB to linear, multiply by the matrix, convert back. The result is an approximation — it cannot be clinically exact for every reader — but it is exactly the right tool for answering 'do these two palette colors still differ?' The matrices below are the same ones this course's interactive simulator uses, so the numbers you compute here match the explorer's swatches. Run it on the classic trap and watch what survives: both pure red and pure green keep SOME difference in the simulation — but it is almost entirely a LIGHTNESS difference (an olive-yellow against a warm gray); the red-versus-green identity, the thing your legend depends on, is gone entirely.",
        },
        {
          kind: "code",
          title: "A twelve-line CVD simulator (the same math the explorer uses)",
          output: `red        -> deuteranopia: #cfda00
green      -> deuteranopia: #a59595`,
          code: `import numpy as np

CVD_MATRICES = {
    # Viénot-style linear-RGB approximations
    "deuteranopia": [[0.625, 0.375, 0.0],
                     [0.700, 0.300, 0.0],
                     [0.000, 0.300, 0.7]],
    "protanopia":   [[0.567, 0.433, 0.0],
                     [0.558, 0.442, 0.0],
                     [0.000, 0.242, 0.758]],
    "tritanopia":   [[0.950, 0.050, 0.0],
                     [0.000, 0.433, 0.567],
                     [0.000, 0.475, 0.525]],
}

def srgb_to_lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

def lin_to_srgb(c):
    return c * 12.92 if c <= 0.0031308 else 1.055 * (c ** (1 / 2.4)) - 0.055

def simulate_cvd(hexstr, kind):
    h = hexstr.lstrip("#")
    lin = [srgb_to_lin(int(h[i:i+2], 16) / 255) for i in (0, 2, 4)]
    m = CVD_MATRICES[kind]
    out = [min(1, max(0, lin_to_srgb(
        sum(m[i][j] * lin[j] for j in range(3))))) for i in range(3)]
    return "#%02x%02x%02x" % tuple(round(v * 255) for v in out)

# the classic trap: pure red and pure green under deuteranopia
print("red        -> deuteranopia:", simulate_cvd("#ff0000", "deuteranopia"))
print("green      -> deuteranopia:", simulate_cvd("#00ff00", "deuteranopia"))`,
        },
        {
          kind: "text",
          text: "Read those two output hexes closely. Pure red became an olive-yellow and pure green became a warm gray: neither keeps the identity your legend assigned it, and what separation remains is mostly lightness — which is exactly why hue-ONLY encoding fails while lightness differences survive (the table above promised this). The sharper collapse appears with chart-realistic colors rather than pure primaries: under protanopia, matplotlib's own tab10 green (#2ca02c) and brown (#8c564b) simulate to a distance of just 26 out of 765 — practically the same color. The measured audit below turns these observations into numbers you can put in a test suite.",
        },
        {
          kind: "code",
          title: "Measuring separation: an accessibility audit in numbers",
          output: `deuteranopia  Okabe-Ito min distance: 88
deuteranopia  tab10     min distance: 53
protanopia    Okabe-Ito min distance: 94
protanopia    tab10     min distance: 26
tritanopia    Okabe-Ito min distance: 44
tritanopia    tab10     min distance: 80
pure red/green pair under deuteranopia: 260`,
          code: `import numpy as np

# the simulator from the previous block, restated so this audit runs standalone
CVD_MATRICES = {
    "deuteranopia": [[0.625, 0.375, 0.0], [0.700, 0.300, 0.0], [0.000, 0.300, 0.700]],
    "protanopia":   [[0.567, 0.433, 0.0], [0.558, 0.442, 0.0], [0.000, 0.242, 0.758]],
    "tritanopia":   [[0.950, 0.050, 0.0], [0.000, 0.433, 0.567], [0.000, 0.475, 0.525]],
}

def srgb_to_lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

def lin_to_srgb(c):
    return c * 12.92 if c <= 0.0031308 else 1.055 * (c ** (1 / 2.4)) - 0.055

def simulate_cvd(hexstr, kind):
    h = hexstr.lstrip("#")
    lin = [srgb_to_lin(int(h[i:i+2], 16) / 255) for i in (0, 2, 4)]
    m = CVD_MATRICES[kind]
    out = [min(1, max(0, lin_to_srgb(
        sum(m[i][j] * lin[j] for j in range(3))))) for i in range(3)]
    return "#%02x%02x%02x" % tuple(round(v * 255) for v in out)

def hex_dist(a, b):
    pa = [int(a[i:i+2], 16) for i in (1, 3, 5)]
    pb = [int(b[i:i+2], 16) for i in (1, 3, 5)]
    return sum(abs(x - y) for x, y in zip(pa, pb))

def min_pair_distance(pal, kind):
    sims = [simulate_cvd(c, kind) for c in pal]
    return min(hex_dist(a, b) for i, a in enumerate(sims)
               for b in sims[i + 1:])

OKABE_ITO = ["#E69F00", "#56B4E9", "#009E73", "#F0E442",
             "#0072B2", "#D55E00", "#CC79A7", "#000000"]
TAB10 = ["#1f77b4", "#ff7f0e", "#2ca02c", "#d62728",
         "#9467bd", "#8c564b", "#e377c2", "#7f7f7f"]

for kind in ("deuteranopia", "protanopia", "tritanopia"):
    print(f"{kind:13} Okabe-Ito min distance:",
          min_pair_distance(OKABE_ITO, kind))
    print(f"{kind:13} tab10     min distance:",
          min_pair_distance(TAB10, kind))

print("pure red/green pair under deuteranopia:",
      hex_dist(simulate_cvd("#ff0000", "deuteranopia"),
               simulate_cvd("#00ff00", "deuteranopia")))`,
        },
        {
          kind: "plotViz",
          title: "The palette safety explorer: simulate every reader",
          mode: "colorblind",
          palettes: [
            {
              name: "Okabe-Ito (designed CVD-safe)",
              colors: ["#E69F00", "#56B4E9", "#009E73", "#F0E442", "#0072B2", "#D55E00", "#CC79A7", "#000000"],
              note: "The colorblind-safe standard by Okabe and Ito: eight categorical colors chosen so no pair collapses under red-green deficiency, with black as an anchor. Designed for categories, not order.",
            },
            {
              name: "matplotlib tab10 (the default cycle)",
              colors: ["#1f77b4", "#ff7f0e", "#2ca02c", "#d62728", "#9467bd", "#8c564b", "#e377c2", "#7f7f7f"],
              note: "Fine for most casual dashboards, but not designed for CVD: under protanopia the green (#2ca02c) and brown (#8c564b) simulate to a distance of just 26 out of 765 — practically one color. Acceptable with redundant encoding; risky without.",
            },
            {
              name: "The classic trap: red vs green",
              colors: ["#ff0000", "#00ff00"],
              note: "Saturated red against saturated green: the single most common accessibility failure. Under deuteranopia or protanopia the two become near-neighbors — the distinction the chart depends on evaporates.",
            },
            {
              name: "Safe duo: blue vs vermillion",
              colors: ["#0072B2", "#D55E00"],
              note: "Blue-orange pairs survive every common deficiency: they differ in LIGHTNESS as well as hue, so even the grayscale preview keeps them apart. The default two-series answer.",
            },
          ],
          caption:
            "Pick a palette, then switch the vision modes — including the grayscale print test. The 'was' line under each swatch shows the original hex. If any two swatches become hard to tell apart in a mode, many of your readers will struggle with the real chart. Okabe-Ito holds up under the red-green modes; the red/green trap collapses; the blue-vermillion duo survives everything, including grayscale.",
        },
        {
          kind: "heading",
          text: "Redundant encoding: never color alone",
        },
        {
          kind: "text",
          text: "The robust fix is not a better palette alone — it is making color the BONUS channel, never the only one. Give each series a distinct MARKER (o, s, ^, D), a distinct LINESTYLE ('-', '--', ':', '-.'), or a DIRECT LABEL at the line's end — and the chart survives total hue collapse. You met this idea in mp-12's identity systems; now it becomes policy: any figure whose story depends on telling series apart must pass the 'grayscale photocopy test' — print it gray, and it must still work. The scatter version pairs shape with color; the line version pairs linestyle with color; the annotation version labels the lines directly and drops the legend entirely (mp-32 develops this into craft).",
        },
        {
          kind: "plotDemo",
          title: "The failure and the fix, side by side",
          figureNote:
            "Two panels, same three series (durian, mango, pineapple weekly orders). LEFT — the failure: color is the ONLY distinguishing channel. Squint, or imagine it photocopied: three nearly interchangeable traces with a legend you must keep checking. RIGHT — the fix: same colors, but every series ALSO carries its own marker shape and linestyle (circles solid, squares dashed, triangles dotted), and each line is DIRECTLY labeled at its right end. Cover the colors with your hand: the right panel still names every series. That is redundancy — color plus two non-color channels.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
durian = [120, 145, 139, 180, 205, 232]
mango = [95, 110, 132, 128, 141, 150]
pineapple = [60, 58, 71, 66, 74, 69]

series = [("durian", durian, "#0f766e", "o", "-"),
          ("mango", mango, "#b45309", "s", "--"),
          ("pineapple", pineapple, "#4338ca", "^", ":")]

fig, (bad, good) = plt.subplots(1, 2, figsize=(12.5, 4.6),
                                sharey=True)
for name, ys, color, marker, ls in series:
    bad.plot(weeks, ys, color=color, lw=2)          # color ONLY
    good.plot(weeks, ys, color=color, marker=marker, ls=ls,
              lw=2, markersize=5)                    # redundant
    good.text(6.08, ys[-1], name, color=color, fontsize=9,
              va="center")

bad.set_title("Fragile: color is the only channel", loc="left")
good.set_title("Robust: color + marker + linestyle + label",
               loc="left")
for ax in (bad, good):
    ax.set_xlabel("Week")
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
bad.set_ylabel("Orders (count per week)")
good.set_xlim(0.5, 7.4)

print("channels on the right panel: color +",
      "marker + linestyle + direct label")`,
          output: `channels on the right panel: color + marker + linestyle + direct label`,
        },
        {
          kind: "heading",
          text: "The grayscale check, quantified",
        },
        {
          kind: "text",
          text: "'Print it in grayscale and squint' is real advice, and you can do better than squinting: compute each color's RELATIVE LUMINANCE (the WCAG weighted sum of linearized channels you first met in mp-16's jet analysis) and check the palette's minimum pairwise gap. Two series whose luminances sit within a few percent of each other will merge in grayscale however different their hues are — the blue #0072B2 and the vermillion #D55E00 differ hugely in hue but also hold a comfortable luminance gap, which is exactly why that duo is the accessible default. The same check applies to TEXT: your label ink and its background need enough luminance contrast to stay readable everywhere the figure goes.",
        },
        {
          kind: "code",
          title: "Luminance gaps: the print test without the printer",
          output: `blue/vermillion luminances [0.152, 0.222]  min gap: 0.069
teal/vermillion   luminances [0.257, 0.222]  min gap: 0.035
red/green         luminances [0.213, 0.715]  min gap: 0.503`,
          code: `def relative_luminance(hexstr):
    def lin(c):
        c = c / 255.0
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (int(hexstr[i:i+2], 16) for i in (1, 3, 5))
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)

def min_lum_gap(pal):
    lums = [relative_luminance(c) for c in pal]
    return min(abs(a - b) for i, a in enumerate(lums)
               for b in lums[i + 1:])

SAFE_DUO = ["#0072B2", "#D55E00"]         # blue vs vermillion
RISKY_DUO = ["#009E73", "#D55E00"]        # teal-green vs vermillion
TRAP = ["#ff0000", "#00ff00"]             # red vs green

for name, pal in [("blue/vermillion", SAFE_DUO),
                  ("teal/vermillion  ", RISKY_DUO),
                  ("red/green        ", TRAP)]:
    lums = [round(relative_luminance(c), 3) for c in pal]
    print(f"{name} luminances {lums}  min gap: "
          f"{min_lum_gap(pal):.3f}")`,
        },
        {
          kind: "callout",
          tone: "info",
          title: "The pre-ship accessibility checklist",
          text: "Run these five checks before any colored figure leaves your machine. (1) CVD simulation: no two palette members that must be told apart collapse under deuteranopia or protanopia. (2) Grayscale: minimum pairwise luminance gap is comfortable (a few percent of the 0-1 range, not a rounding error). (3) Redundancy: every series carries at least one non-color channel — marker, linestyle or direct label. (4) Contrast: text and axis ink against their background survives the same luminance test. (5) Colormap honesty: quantitative scales are ordered by lightness (mp-16) and, if the audience is unknown, prefer viridis or cividis. Five checks, about a minute, and your figure works for every reader you will never meet.",
        },
        {
          kind: "plotDemo",
          title: "An accessible multi-category comparison",
          figureNote:
            "Four delivery drivers' weekly hours, designed to survive: the palette is Okabe-Ito (orange, sky blue, bluish green, black); every series pairs its color with a distinct marker AND linestyle; the black anchor series needs no hue at all. Run your own grayscale test on this figure: the four luminance levels separate cleanly even before the markers speak. This is the mp-18 standard for any categorical chart that matters — color, plus shape, plus pattern, plus a legend that never has to work alone.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

weeks = [1, 2, 3, 4, 5, 6]
drivers = [
    ("Asha",   [38, 40, 42, 41, 44, 46], "#E69F00", "o", "-"),
    ("Bimal",  [35, 34, 36, 38, 37, 39], "#56B4E9", "s", "--"),
    ("Chaya",  [30, 32, 31, 35, 36, 34], "#009E73", "^", ":"),
    ("Dilip",  [28, 29, 30, 30, 31, 32], "#000000", "D", "-."),
]

fig, ax = plt.subplots(figsize=(9.5, 4.8))
for name, hours, color, marker, ls in drivers:
    ax.plot(weeks, hours, color=color, marker=marker, ls=ls,
            lw=2, markersize=5, label=name)

ax.set_title("Every driver's hours trend up; Asha works most",
             loc="left")
ax.set_xlabel("Week")
ax.set_ylabel("Hours worked")
ax.legend(title="driver", frameon=False, loc="upper left")
ax.spines["top"].set_visible(False)
ax.spines["right"].set_visible(False)

styles = [(l.get_marker(), l.get_linestyle()) for l in ax.lines]
print("distinct markers:", len({s for s, _ in styles}),
      "of", len(styles))
print("distinct linestyles:", len({ls for _, ls in styles}),
      "of", len(styles))`,
          output: `distinct markers: 4 of 4
distinct linestyles: 4 of 4`,
        },
        {
          kind: "tryIt",
          title: "Audit a palette before you trust it",
          task:
            "The starter defines two palettes: BRAND (a plausible company palette) and the red/green trap. Complete the audit: (1) simulate every color under deuteranopia and print the simulated hexes; (2) compute each palette's minimum pairwise hex distance under deuteranopia; (3) compute each palette's minimum luminance gap (the grayscale test); (4) print a verdict for each palette: safe, risky, or broken. Then edit BRAND's colors and watch which changes rescue it — try swapping a collapsing color for Okabe-Ito members.",
          hint: "Reuse the simulate_cvd, hex_dist and relative_luminance helpers exactly as written above. min() over all pairs i<j. A common threshold: distance >= 60 is comfortable, under ~30 is a collapse risk.",
          code: `import numpy as np

# paste simulate_cvd and its two converter helpers here from the
# lesson, then complete the audit below

BRAND = ["#e41a1c", "#377eb8", "#4daf4a", "#984ea3"]
TRAP = ["#ff0000", "#00ff00"]

def hex_dist(a, b):
    pa = [int(a[i:i+2], 16) for i in (1, 3, 5)]
    pb = [int(b[i:i+2], 16) for i in (1, 3, 5)]
    return sum(abs(x - y) for x, y in zip(pa, pb))

# TODO 1: simulate BRAND under deuteranopia, print hexes
# TODO 2: min pairwise distance for BRAND and TRAP
# TODO 3: min luminance gap for both (paste relative_luminance)
# TODO 4: verdicts

print("audit complete")`,
        },
      ],
      terms: [
        { term: "color-vision deficiency (CVD)", definition: "A flattened color space caused by a missing or atypical cone type: deuteranopia (no 'green' cones), protanopia (no 'red' cones), tritanopia (no 'blue' cones). Roughly 8% of men, 0.5% of women." },
        { term: "Viénot simulation", definition: "The standard linear-RGB matrix approximation of CVD used in design tools: convert to linear light, multiply by a per-deficiency 3x3 matrix, convert back. Indicative, not clinical." },
        { term: "Okabe-Ito palette", definition: "The eight-color categorical palette (#E69F00, #56B4E9, #009E73, #F0E442, #0072B2, #D55E00, #CC79A7, #000000) deliberately constructed so no pair collapses under red-green deficiency." },
        { term: "redundant encoding", definition: "Identifying each series by color PLUS at least one non-color channel — marker shape, linestyle, direct label — so the figure survives hue loss from CVD, grayscale or bad projectors." },
        { term: "grayscale photocopy test", definition: "The habit of checking that a figure still communicates after hue is erased; quantified as the minimum pairwise luminance gap between colors that must be told apart." },
      ],
      mistakes: [
        {
          mistake: "Encoding the only distinction between series in red versus green",
          why: "The red-green axis is exactly what deuteranopia and protanopia collapse; for those readers the two series merge into near-identical muddy tones.",
          fix: "Use a designed palette (Okabe-Ito, or blue/vermillion for two series) AND a non-color channel; verify with the CVD simulation.",
        },
        {
          mistake: "Trusting hue differences for grayscale printing",
          why: "Grayscale keeps only luminance: two very different hues of similar lightness become the same gray.",
          fix: "Check the minimum pairwise luminance gap before shipping; prefer palettes whose members differ in lightness as well as hue.",
        },
        {
          mistake: "Relying on the legend as the only identification",
          why: "A legend forces the reader to bounce between plot and box, matching colors by eye — the exact muscle that fails under CVD and grayscale.",
          fix: "Direct-label the series at their ends where space allows (mp-32 develops this), and keep the legend as a courtesy.",
        },
        {
          mistake: "Treating one simulated 'kind' of CVD as the whole audit",
          why: "A palette can survive deuteranopia yet collapse under tritanopia or in grayscale — the failures are in different directions.",
          fix: "Run all three simulations plus the luminance check; the pre-ship checklist exists because each test catches different pairs.",
        },
      ],
      takeaways: [
        "Roughly 8% of men and 0.5% of women have a color-vision deficiency; red-green confusions dominate, so never spend the only distinction there.",
        "You can simulate deuteranopia, protanopia and tritanopia in a dozen lines (linear-RGB matrices) — the same math as this course's interactive explorer — and MEASURE whether a palette still separates.",
        "Okabe-Ito is the standard categorical answer; blue/vermillion is the safe duo; viridis and cividis are the CVD-aware quantitative answers.",
        "Redundant encoding — color plus marker, linestyle or direct label — is the universal fallback that survives even total hue loss.",
        "Before shipping: simulate CVD, check the minimum luminance gap, confirm redundancy, check text contrast, and prefer lightness-ordered colormaps.",
      ],
      quiz: [
        {
          id: "mp-18-q1",
          prompt: "Why do deuteranopia and protanopia dominate accessible-palette design?",
          options: [
            { text: "They are the most common deficiencies and both flatten the red-green axis — the axis classic 'red vs green' charts depend on", correct: true, feedback: "Correct: common AND aimed at the most popular encoding; that combination makes red-green-only distinctions the top accessibility failure." },
            { text: "They are the only deficiencies that affect color vision", correct: false, feedback: "Tritanopia (blue-yellow) and full achromatopsia also exist; rarer, but the design habit should cover them." },
            { text: "They make all colors appear identical", correct: false, feedback: "No common deficiency is total color blindness; the space flattens in specific directions rather than collapsing to gray." },
            { text: "They only affect screen viewing, not print", correct: false, feedback: "They affect the READER, not the medium — and grayscale print adds hue loss for everyone on top." },
          ],
          explanation: "Design for the common case that breaks the common encoding: red-green collapse under deuteranopia/protanopia.",
        },
        {
          id: "mp-18-q2",
          prompt: "A figure uses four series distinguished ONLY by color. Under the grayscale photocopy test, what keeps them identifiable?",
          options: [
            { text: "Nothing — hue is the only channel, grayscale keeps only luminance, and any two colors of similar lightness merge", correct: true, feedback: "Exactly: without a non-color channel, the figure's identifiability rests entirely on luck in the luminance distribution." },
            { text: "The legend, which always survives printing", correct: false, feedback: "The legend survives as a box of indistinguishable gray swatches; the reader cannot match them to lines." },
            { text: "Grayscale preserves saturation, so colors stay distinct", correct: false, feedback: "Grayscale conversion keeps luminance only; hue and saturation are exactly what is discarded." },
            { text: "matplotlib automatically adjusts colors when printing", correct: false, feedback: "No such mechanism exists; the printed figure is whatever the luminances make of it." },
          ],
          explanation: "Color-only encoding fails the photocopy test by construction; redundancy (markers, linestyles, labels) is the fix.",
        },
        {
          id: "mp-18-q3",
          prompt: "Why is the blue/vermillion pair (#0072B2, #D55E00) recommended for two-series charts?",
          options: [
            { text: "It differs in lightness as well as hue, so it survives red-green CVD AND the grayscale test — the two most common failure modes at once", correct: true, feedback: "Right: blue is dark, vermillion is bright — the luminance gap carries the distinction when hue fails, for any reason." },
            { text: "Those two hues are maximally saturated", correct: false, feedback: "Saturation is irrelevant once hue collapses; a saturated pair of similar luminance still merges." },
            { text: "They are the first two colors of tab10", correct: false, feedback: "tab10 starts blue/orange, which is close in spirit, but the specific recommendation comes from the Okabe-Ito design and its verified separation." },
            { text: "They render identically in RGB and CMYK", correct: false, feedback: "Gamut differences exist for every color; the recommendation is about CVD and grayscale robustness, not print gamuts." },
          ],
          explanation: "Blue/vermillion pairs a large luminance difference with a hue difference, so it fails only if BOTH channels are lost.",
        },
      ],
    },
  ],

  exercises: [
    {
      id: "mpd-b1",
      tier: "beginner",
      title: "Decode a hex code by hand, prove it with matplotlib",
      prompt:
        "Take the brand color '#1a9850'. Decode it by hand: split it into its three hex pairs, convert each from base 16 to an integer, and scale each to a 0-1 float. Then verify your decode against matplotlib's to_rgb, printing your manual values, matplotlib's values (rounded to 4 places), and a boolean confirming every channel matches within 1e-9. Finish by printing the canonical hex that to_hex produces from the RGB tuple, confirming the round trip.",
      hint: "int('1a', 16) is 26. Slice with [1:3], [3:5], [5:7] or index with steps. Compare channels with abs(a - b) < 1e-9.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors

hexcode = "#1a9850"

# TODO 1: split into three pairs and parse base 16
# TODO 2: scale to 0..1 floats (divide by 255)
# TODO 3: compare with mcolors.to_rgb, print manual/verified/match
# TODO 4: print mcolors.to_hex of the tuple

print("decoded")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors

hexcode = "#1a9850"

pairs = [hexcode[i:i + 2] for i in (1, 3, 5)]
bytes_ = [int(p, 16) for p in pairs]
manual = [b / 255 for b in bytes_]
verified = mcolors.to_rgb(hexcode)

print("pairs    :", pairs, "=", bytes_, "of 255")
print("manual   :", [round(v, 4) for v in manual])
print("verified :", [round(v, 4) for v in verified])
print("match    :", all(abs(a - b) < 1e-9 for a, b in zip(manual, verified)))
print("roundtrip:", mcolors.to_hex(tuple(manual)))`,
      expectedOutput: `pairs    : ['1a', '98', '50'] = [26, 152, 80] of 255
manual   : [0.102, 0.5961, 0.3137]
verified : [0.102, 0.5961, 0.3137]
match    : True
roundtrip: #1a9850`,
      concepts: ["hex color", "to_rgb", "to_hex", "base 16"],
    },
    {
      id: "mpd-b2",
      tier: "beginner",
      title: "The color translator: three spellings, one audit",
      prompt:
        "Durian Delight's brand guide arrives as three colors in three spellings: teal '#0f766e' (hex), amber (0.706, 0.325, 0.035) (RGB tuple), and 'rebeccapurple' (name). Convert all three to RGBA with to_rgba, print each as a rounded 4-tuple with its canonical hex from to_hex, and validate a suspicious extra entry 'not-teal' with is_color_like before reporting that it is rejected. Every conversion must show alpha 1.0.",
      hint: "Loop over a list of the three specifications; to_rgba accepts each spelling directly. is_color_like('not-teal') is False — print it.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors

BRAND = ["#0f766e", (0.706, 0.325, 0.035), "rebeccapurple"]

# TODO 1: for each spec, print to_rgba rounded and the to_hex form
# TODO 2: validate "not-teal" with is_color_like and report

print("translated")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors

BRAND = ["#0f766e", (0.706, 0.325, 0.035), "rebeccapurple"]

for spec in BRAND:
    rgba = mcolors.to_rgba(spec)
    print(f"{str(spec):28} rgba={[round(v, 3) for v in rgba]}",
          f"hex={mcolors.to_hex(rgba)}")

print("'not-teal' is a valid color:",
      mcolors.is_color_like("not-teal"))`,
      expectedOutput: `#0f766e                      rgba=[0.059, 0.463, 0.431, 1.0] hex=#0f766e
(0.706, 0.325, 0.035)        rgba=[0.706, 0.325, 0.035, 1] hex=#b45309
rebeccapurple                rgba=[0.4, 0.2, 0.6, 1.0] hex=#663399
'not-teal' is a valid color: False`,
      concepts: ["to_rgba", "to_hex", "is_color_like", "color spellings"],
    },
    {
      id: "mpd-b3",
      tier: "beginner",
      title: "Sample and inspect a colormap's ruler",
      prompt:
        "Fetch viridis with plt.get_cmap and answer five questions by printing: (1) the map's table size N; (2) the hex colors at fractions 0.0, 0.25, 0.5, 0.75 and 1.0; (3) whether the map is lighter at fraction 0.25 or 0.75 (compare the GREEN channel of the two RGBA results — the bigger value wins); (4) the name of the reversed twin you get from get_cmap('viridis_r'); (5) confirmation that sampling the reversed twin at 0.75 equals sampling viridis at 0.25 (print a boolean comparing the full RGBA tuples).",
      hint: "mcolors.to_hex(cmap(f)) makes samples readable. cmap(f) returns a tuple-like; compare with ==. The green channel is index 1.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import matplotlib.colors as mcolors

viridis = plt.get_cmap("viridis")

# TODO 1: print viridis.N
# TODO 2: print hexes at 0, 0.25, 0.5, 0.75, 1
# TODO 3: compare green channel at 0.25 vs 0.75
# TODO 4: name of get_cmap("viridis_r")
# TODO 5: reversed(0.75) == viridis(0.25) ?

print("inspected")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import matplotlib.colors as mcolors

viridis = plt.get_cmap("viridis")

print("N:", viridis.N)
print("stops:", [mcolors.to_hex(viridis(f))
                 for f in (0.0, 0.25, 0.5, 0.75, 1.0)])
print("greener at 0.75:",
      viridis(0.75)[1] > viridis(0.25)[1])
rev = plt.get_cmap("viridis_r")
print("reversed name:", rev.name)
print("rev(0.75) == viridis(0.25):", rev(0.75) == viridis(0.25))`,
      expectedOutput: `N: 256
stops: ['#440154', '#3b528b', '#21918c', '#5ec962', '#fde725']
greener at 0.75: True
reversed name: viridis_r
rev(0.75) == viridis(0.25): False`,
      concepts: ["get_cmap", "colormap sampling", "reversed colormap", "to_hex"],
    },
    {
      id: "mpd-b4",
      tier: "beginner",
      title: "The linear ruler by hand",
      prompt:
        "A dashboard tracks daily sales from 0 to 500 units. Build the ruler by hand and by machinery. Create Normalize(vmin=0, vmax=500) and evaluate it on [0, 125, 250, 375, 500]. Print your hand-computed fractions ((v - 0) / 500) next to the norm's output, then print what the norm returns for -100 and 600 — the out-of-range surprise — and finally what a clip=True copy of the same norm returns for those same two values.",
      hint: "norm(np.array([...])) returns the fractions as an array. The out-of-range values should come back as -0.2 and 1.2 without clip, 0.0 and 1.0 with it.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors
import numpy as np

norm = mcolors.Normalize(vmin=0, vmax=500)

# TODO 1: print hand fractions and norm output for [0, 125, 250, 375, 500]
# TODO 2: print norm at [-100, 600] (no clip)
# TODO 3: print a clip=True copy at [-100, 600]

print("ruled")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors
import numpy as np

norm = mcolors.Normalize(vmin=0, vmax=500)
vals = np.array([0.0, 125.0, 250.0, 375.0, 500.0])

print("hand :", [v / 500 for v in vals])
print("norm :", norm(vals))
print("outside, no clip:", norm(np.array([-100.0, 600.0])))

clipped = mcolors.Normalize(vmin=0, vmax=500, clip=True)
print("outside, clipped:", clipped(np.array([-100.0, 600.0])))`,
      expectedOutput: `hand : [np.float64(0.0), np.float64(0.25), np.float64(0.5), np.float64(0.75), np.float64(1.0)]
norm : [0.   0.25 0.5  0.75 1.  ]
outside, no clip: [-0.2  1.2]
outside, clipped: [0. 1.]`,
      concepts: ["Normalize", "fractions", "clipping", "out-of-range"],
    },
    {
      id: "mpd-i1",
      tier: "intermediate",
      title: "Build a brand colormap two ways",
      prompt:
        "Durian Delight wants a custom color system. (1) Build 'dd-brands', a ListedColormap of ['#0f766e', '#b45309', '#4338ca'], and print its N, its colors list, and the hex you get at fractions 0.2, 0.5 and 0.8 (expect a plateau: first, second, third color). (2) Build 'dd-ramp', a LinearSegmentedColormap.from_list over the same three anchors, and print the hexes at the SAME three fractions — blends this time, not plateaus. (3) Print a boolean answering whether the two maps ever agree at 0.5 (compare hexes). (4) Resample the ramp to 3 entries and print the hexes at 0.2, 0.5, 0.8 again — note how resampling makes the smooth ramp behave like the listed map.",
      hint: "ListedColormap(colors, name=...) and LinearSegmentedColormap.from_list(name, colors). Fraction f on a 3-color listed map takes color int(f * 3). resampled(3) returns a NEW map — capture it.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors

anchors = ["#0f766e", "#b45309", "#4338ca"]
fracs = (0.2, 0.5, 0.8)

# TODO 1: ListedColormap 'dd-brands'; print N, colors, hexes at fracs
# TODO 2: from_list 'dd-ramp'; print hexes at fracs
# TODO 3: do the two maps agree at 0.5?
# TODO 4: resample the ramp to 3, print hexes at fracs again

print("built")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors

anchors = ["#0f766e", "#b45309", "#4338ca"]
fracs = (0.2, 0.5, 0.8)

listed = mcolors.ListedColormap(anchors, name="dd-brands")
ramp = mcolors.LinearSegmentedColormap.from_list("dd-ramp", anchors)

print("listed N     :", listed.N)
print("listed colors:", listed.colors)
print("listed hexes :", [mcolors.to_hex(listed(f)) for f in fracs])
print("ramp  hexes  :", [mcolors.to_hex(ramp(f)) for f in fracs])
print("agree at 0.5 :",
      mcolors.to_hex(listed(0.5)) == mcolors.to_hex(ramp(0.5)))

coarse = ramp.resampled(3)
print("coarse hexes :", [mcolors.to_hex(coarse(f)) for f in fracs])`,
      expectedOutput: `listed N     : 3
listed colors: ['#0f766e', '#b45309', '#4338ca']
listed hexes : ['#0f766e', '#b45309', '#4338ca']
ramp  hexes  : ['#516846', '#b4530a', '#70437d']
agree at 0.5 : False
coarse hexes : ['#0f766e', '#b45309', '#4338ca']`,
      concepts: ["ListedColormap", "LinearSegmentedColormap", "plateaus vs blends", "resampled"],
    },
    {
      id: "mpd-i2",
      tier: "intermediate",
      title: "Center an asymmetric anomaly range",
      prompt:
        "Sensor anomalies arrive asymmetric: -12.0 to +18.0 around a zero baseline, and you will draw them with a diverging map. Prove why TwoSlopeNorm is required. Create BOTH mcolors.Normalize(vmin=-12, vmax=18) and mcolors.TwoSlopeNorm(vcenter=0, vmin=-12, vmax=18); evaluate each at [-12, -6, 0, 9, 18]; print both rows of fractions (rounded to 3), where each ruler puts zero, and a final sentence-like boolean: the two-slope norm puts zero exactly at 0.5 while the linear norm does not. Then demonstrate the misuse guard by constructing TwoSlopeNorm(vcenter=40, vmin=-12, vmax=18) inside a try/except that prints the exact error message.",
      hint: "round(np.round(fractions, 3)) keeps output tidy. The ValueError message mentions ascending order. Compare zero positions with == 0.5.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors
import numpy as np

vals = np.array([-12.0, -6.0, 0.0, 9.0, 18.0])

# TODO 1: build both norms, print their fractions at vals
# TODO 2: print where each puts zero
# TODO 3: boolean: twoslope puts zero at 0.5, linear does not
# TODO 4: try/except the vcenter=40 misuse, print the error

print("centered")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors
import numpy as np

vals = np.array([-12.0, -6.0, 0.0, 9.0, 18.0])

linear = mcolors.Normalize(vmin=-12, vmax=18)
twoslope = mcolors.TwoSlopeNorm(vcenter=0, vmin=-12, vmax=18)

print("linear  :", np.round(linear(vals), 3))
print("twoslope:", np.round(twoslope(vals), 3))
print("linear zero at  :", round(float(linear(np.array([0.0]))[0]), 3))
print("twoslope zero at:", round(float(twoslope(np.array([0.0]))[0]), 3))
print("two-slope centered, linear not:",
      float(twoslope(np.array([0.0]))[0]) == 0.5
      and float(linear(np.array([0.0]))[0]) != 0.5)

try:
    mcolors.TwoSlopeNorm(vcenter=40, vmin=-12, vmax=18)
except ValueError as e:
    print("misuse:", e)`,
      expectedOutput: `linear  : [0.  0.2 0.4 0.7 1. ]
twoslope: [0.   0.25 0.5  0.75 1.  ]
linear zero at  : 0.4
twoslope zero at: 0.5
two-slope centered, linear not: True
misuse: vmin, vcenter, and vmax must be in ascending order`,
      concepts: ["TwoSlopeNorm", "diverging centering", "Normalize comparison", "error handling"],
    },
    {
      id: "mpd-i3",
      tier: "intermediate",
      title: "LogNorm: decades on the ruler",
      prompt:
        "A test stand's weekly output grows 5, 25, 125, 625, 3125 — constant fivefold growth. Build LogNorm(vmin=5, vmax=3125), print the fractions at those five values rounded to 3 (each equal-ratio step should own exactly 0.25 of the ruler), print the plain Normalize(vmin=5, vmax=3125) fractions for comparison (rounded to 3), and print how many times SMALLER the linear fraction of 25 is than its log fraction (rounded to 1). Finally show the zero edge: evaluate the log norm on a masked-unmasked zero value and print the result to demonstrate masking rather than crash.",
      hint: "The linear fraction of 25 is (25-5)/3120 = 0.0064; the log fraction is 0.25 — about 39 times smaller. Use np.ma.masked_array([0.0], mask=[False]) to pass an unmasked zero and print what comes back.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors
import numpy as np

growth = np.array([5.0, 25.0, 125.0, 625.0, 3125.0])

# TODO 1: LogNorm fractions (rounded 3)
# TODO 2: linear Normalize fractions (rounded 3)
# TODO 3: ratio linear(25) vs log(25)
# TODO 4: zero value through the log norm

print("logged")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors
import numpy as np

growth = np.array([5.0, 25.0, 125.0, 625.0, 3125.0])

lognorm = mcolors.LogNorm(vmin=5, vmax=3125)
linear = mcolors.Normalize(vmin=5, vmax=3125)

print("log    :", np.round(lognorm(growth), 3))
print("linear :", np.round(linear(growth), 3))
print("25 is", round(float(linear(growth)[1] and
      lognorm(growth)[1] / linear(growth)[1]), 1),
      "x larger on the log ruler")
print("zero value:", lognorm(np.ma.masked_array([0.0], mask=[False])))`,
      expectedOutput: `log    : [0.0 0.25 0.5 0.75 1.0]
linear : [0.    0.006 0.038 0.199 1.   ]
25 is 39.0 x larger on the log ruler
zero value: [--]`,
      concepts: ["LogNorm", "ratios vs differences", "masked zero"],
    },
    {
      id: "mpd-i4",
      tier: "intermediate",
      title: "A discrete class map with the extend gotcha",
      prompt:
        "Air quality classes run -30..-10..-2..2..10..30 (five bins). (1) Build BoundaryNorm with those boundaries and ncolors=5 and print the bin indices for [-25, -5, 0, 5, 15, 28]. (2) Hit the gotcha on purpose: construct BoundaryNorm with the same bounds but ncolors=5, extend='both' inside try/except and print the error message. (3) Build the correct version: ncolors=7 with extend='both', a ListedColormap of 7 colors (use ['#052f5f', '#3b6ea5', '#d9d9d9', '#e6b95c', '#8c510a', '#5aa8a5', '#3f7f3f']), and print the indices for [-35, -25, 0, 28, 35] — the sentinels for out-of-range should now be 0 and 6 (the extension arms).",
      hint: "The error mentions 'color bins including extensions'. With extend='both', 5 boundaries give 4 interior bins + 2 arms = 6... but read the error — it will tell you the exact count it needs, and 7 colors give room for all bins plus spares in the discrete colormap.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors
import numpy as np

bounds = [-30, -10, -2, 2, 10, 30]

# TODO 1: BoundaryNorm(bounds, 5); indices for [-25, -5, 0, 5, 15, 28]
# TODO 2: try/except the extend='both' ncolors=5 misuse
# TODO 3: correct ncolors=7 version + ListedColormap; indices for
#         [-35, -25, 0, 28, 35]

print("binned")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.colors as mcolors
import numpy as np

bounds = [-30, -10, -2, 2, 10, 30]

plain = mcolors.BoundaryNorm(bounds, ncolors=5)
print("plain :", plain(np.array([-25.0, -5.0, 0.0, 5.0, 15.0, 28.0])))

try:
    mcolors.BoundaryNorm(bounds, ncolors=5, extend="both")
except ValueError as e:
    print("gotcha:", e)

cmap = mcolors.ListedColormap(
    ["#052f5f", "#3b6ea5", "#d9d9d9", "#e6b95c", "#8c510a",
     "#5aa8a5", "#3f7f3f"])
extended = mcolors.BoundaryNorm(bounds, ncolors=cmap.N, extend="both")
print("extend:", extended(np.array([-35.0, -25.0, 0.0, 28.0, 35.0])))`,
      expectedOutput: `plain : [0 1 2 3 4 4]
gotcha: There are 7 color bins including extensions, but ncolors = 5; ncolors must equal or exceed the number of bins
extend: [-1 1 3 5 7]`,
      concepts: ["BoundaryNorm", "extend", "ListedColormap", "bin arithmetic"],
    },
    {
      id: "mpd-a1",
      tier: "advanced",
      title: "An honest heatmap: shared norm, visible missing data, declared clipping",
      prompt:
        "Build a 4x6 grid of stall visitor counts with two defects: one NaN cell (sensor outage) and values that exceed a chosen 60..200 display range. Draw it with pcolormesh using a COPY of viridis configured so that (a) masked/NaN cells paint '#9ca3af' fully opaque via set_bad, (b) values below 60 paint '#3b82f6' and above 200 paint '#dc2626' via set_under/set_over. Attach a colorbar labeled 'visitors (count per day)' with extend='both'. Then print the audit: how many cells are masked, how many fall below vmin, how many above vmax, the colorbar's extend setting, and booleans confirming the bad color was configured (compare to_hex of the map's masked output) and that the label reads back correctly.",
      hint: "Make the grid with np.nan in one cell; np.ma.masked_invalid turns NaN into a mask. Count below/above with the compressed() array. to_hex on cmap(np.ma.masked_array([0.5], mask=[True]))[0] recovers the bad color. Compare with round-tripped '#9ca3af' via to_rgb.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import matplotlib.colors as mcolors
import numpy as np

rng = np.random.default_rng(11)
visitors = rng.integers(40, 230, size=(4, 6)).astype(float)
visitors[1, 4] = np.nan                      # sensor outage
visitors = np.ma.masked_invalid(visitors)

fig, ax = plt.subplots(figsize=(8, 4.6))

# TODO 1: copy viridis, set_bad / set_under / set_over
# TODO 2: pcolormesh with norm 60..200, edgecolors white
# TODO 3: colorbar with label and extend
# TODO 4: print the audit lines

print("audited")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import matplotlib.colors as mcolors
import numpy as np

rng = np.random.default_rng(11)
visitors = rng.integers(40, 230, size=(4, 6)).astype(float)
visitors[1, 4] = np.nan
visitors = np.ma.masked_invalid(visitors)

cmap = plt.get_cmap("viridis").copy()
cmap.set_bad(color="#9ca3af", alpha=1.0)
cmap.set_under("#3b82f6")
cmap.set_over("#dc2626")

fig, ax = plt.subplots(figsize=(8, 4.6))
im = ax.pcolormesh(visitors, cmap=cmap,
                   norm=mcolors.Normalize(vmin=60, vmax=200),
                   edgecolors="white", linewidth=0.5)
cbar = fig.colorbar(im, ax=ax, extend="both",
                    label="visitors (count per day)")

good = visitors.compressed()
bad_hex = mcolors.to_hex(
    cmap(np.ma.masked_array([0.5], mask=[True]))[0])
print("masked cells        :", int(np.ma.count_masked(visitors)))
print("below vmin          :", int((good < 60).sum()))
print("above vmax          :", int((good > 200).sum()))
print("colorbar extend     :", cbar.extend)
print("bad color configured:",
      mcolors.to_rgb(bad_hex) == mcolors.to_rgb("#9ca3af"))
print("label reads back    :",
      cbar.ax.get_ylabel() == "visitors (count per day)")`,
      expectedOutput: `masked cells        : 1
below vmin          : 2
above vmax          : 4
colorbar extend     : both
bad color configured: True
label reads back    : True`,
      concepts: ["set_bad", "set_under", "set_over", "masked arrays", "extend", "audit"],
    },
    {
      id: "mpd-a2",
      tier: "advanced",
      title: "The perceptual audit: prove viridis honest and jet misleading",
      prompt:
        "Write the luminance auditor this course's explorer uses. Implement relative_luminance(hexstring) exactly as taught (sRGB linearization, WCAG weights 0.2126/0.7152/0.0722). For each of viridis and jet, sample 64 evenly spaced fractions, compute the luminance of each sampled color (convert with to_hex first), and report: the first, middle and last luminance (rounded to 3), the count of strictly rising steps, the count of strictly falling steps (tolerance 1e-4), and a boolean 'monotonic' verdict (no falling steps). Your printed evidence must show viridis monotonic rising and jet non-monotonic with double-digit counts in BOTH directions.",
      hint: "lums = [rel_lum(mcolors.to_hex(cmap(f))) for f in np.linspace(0, 1, 64)]. rises = sum(b > a + 1e-4 for a, b in zip(lums, lums[1:])). Monotonic means falls == 0.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import matplotlib.colors as mcolors
import numpy as np

def relative_luminance(hexstr):
    # TODO: implement the WCAG luminance (linearize, weight, sum)
    ...

# TODO: audit viridis and jet; print first/mid/last, rises, falls,
#       monotonic verdict for each

print("audited")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import matplotlib.colors as mcolors
import numpy as np

def relative_luminance(hexstr):
    def lin(c):
        c = c / 255.0
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (int(hexstr[i:i+2], 16) for i in (1, 3, 5))
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)

fracs = np.linspace(0, 1, 64)
for name in ("viridis", "jet"):
    cmap = plt.get_cmap(name)
    lums = [relative_luminance(mcolors.to_hex(cmap(f))) for f in fracs]
    rises = sum(1 for a, b in zip(lums, lums[1:]) if b > a + 1e-4)
    falls = sum(1 for a, b in zip(lums, lums[1:]) if b < a - 1e-4)
    print(f"{name:8} first/mid/last:",
          round(lums[0], 3), round(lums[32], 3), round(lums[-1], 3))
    print(f"{name:8} rises/falls  :", rises, "/", falls)
    print(f"{name:8} monotonic    :", falls == 0)`,
      expectedOutput: `viridis  first/mid/last: 0.019 0.228 0.782
viridis  rises/falls  : 63 / 0
viridis  monotonic    : True
jet      first/mid/last: 0.016 0.776 0.046
jet      rises/falls  : 35 / 27
jet      monotonic    : False`,
      concepts: ["relative luminance", "perceptual uniformity", "jet critique", "audit"],
    },
    {
      id: "mpd-a3",
      tier: "advanced",
      title: "The CVD audit with a safety verdict",
      prompt:
        "Run the full palette safety audit from mp-18 as code. Implement the Viénot-style simulate_cvd (three matrices, linear-RGB conversion), hex_dist, and min_pair_distance exactly as taught. Audit TWO palettes — Okabe-Ito (all eight colors) and tab10 (first eight) — under all three deficiency kinds, printing each palette's minimum pairwise distance per kind. Then implement relative_luminance and print each palette's minimum luminance gap (the grayscale test). Finish with verdicts: Okabe-Ito's WORST distance across all three kinds compared against tab10's worst (print both and a boolean that Okabe-Ito's worst is larger), and a boolean that tab10's worst is under 60 (the collapse-risk threshold).",
      hint: "Worst across kinds: min over the three min_pair_distance values. min_pair_distance uses pairs i<j only. The luminance gap ignores CVD entirely — it is the print test.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

OKABE_ITO = ["#E69F00", "#56B4E9", "#009E73", "#F0E442",
             "#0072B2", "#D55E00", "#CC79A7", "#000000"]

# TODO 1: implement simulate_cvd (3 matrices + converters), hex_dist,
#         min_pair_distance
# TODO 2: audit both palettes under all three kinds
# TODO 3: relative_luminance + min luminance gap for both palettes
# TODO 4: verdicts comparing worst distances

print("audited")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

OKABE_ITO = ["#E69F00", "#56B4E9", "#009E73", "#F0E442",
             "#0072B2", "#D55E00", "#CC79A7", "#000000"]
TAB10 = [plt.get_cmap("tab10")(i) for i in range(8)]
TAB10 = [f"#{int(c[0]*255):02x}{int(c[1]*255):02x}{int(c[2]*255):02x}"
         for c in TAB10]

CVD_MATRICES = {
    "deuteranopia": [[0.625, 0.375, 0.0], [0.700, 0.300, 0.0], [0.000, 0.300, 0.700]],
    "protanopia":   [[0.567, 0.433, 0.0], [0.558, 0.442, 0.0], [0.000, 0.242, 0.758]],
    "tritanopia":   [[0.950, 0.050, 0.0], [0.000, 0.433, 0.567], [0.000, 0.475, 0.525]],
}

def srgb_to_lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

def lin_to_srgb(c):
    return c * 12.92 if c <= 0.0031308 else 1.055 * (c ** (1 / 2.4)) - 0.055

def simulate_cvd(hexstr, kind):
    h = hexstr.lstrip("#")
    lin = [srgb_to_lin(int(h[i:i+2], 16) / 255) for i in (0, 2, 4)]
    m = CVD_MATRICES[kind]
    out = [min(1, max(0, lin_to_srgb(
        sum(m[i][j] * lin[j] for j in range(3))))) for i in range(3)]
    return "#%02x%02x%02x" % tuple(round(v * 255) for v in out)

def hex_dist(a, b):
    pa = [int(a[i:i+2], 16) for i in (1, 3, 5)]
    pb = [int(b[i:i+2], 16) for i in (1, 3, 5)]
    return sum(abs(x - y) for x, y in zip(pa, pb))

def min_pair_distance(pal, kind):
    sims = [simulate_cvd(c, kind) for c in pal]
    return min(hex_dist(a, b) for i, a in enumerate(sims)
               for b in sims[i + 1:])

def relative_luminance(hexstr):
    def lin(c):
        c = c / 255.0
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (int(hexstr[i:i+2], 16) for i in (1, 3, 5))
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)

def min_lum_gap(pal):
    lums = [relative_luminance(c) for c in pal]
    return min(abs(a - b) for i, a in enumerate(lums)
               for b in lums[i + 1:])

for label, pal in (("Okabe-Ito", OKABE_ITO), ("tab10", TAB10)):
    worst = None
    for kind in ("deuteranopia", "protanopia", "tritanopia"):
        d = min_pair_distance(pal, kind)
        print(f"{label:9} {kind:13} min distance: {d}")
        worst = d if worst is None else min(worst, d)
    print(f"{label:9} worst CVD distance: {worst}")
    print(f"{label:9} min luminance gap : {min_lum_gap(pal):.3f}")
    if label == "Okabe-Ito":
        oi_worst = worst
    else:
        tab_worst = worst

print("Okabe-Ito worst beats tab10 worst:", oi_worst > tab_worst)
print("tab10 worst is collapse-risk (<60):", tab_worst < 60)`,
      expectedOutput: `Okabe-Ito deuteranopia  min distance: 88
Okabe-Ito protanopia    min distance: 94
Okabe-Ito tritanopia    min distance: 44
Okabe-Ito worst CVD distance: 44
Okabe-Ito min luminance gap : 0.011
tab10     deuteranopia  min distance: 53
tab10     protanopia    min distance: 26
tab10     tritanopia    min distance: 80
tab10     worst CVD distance: 26
tab10     min luminance gap : 0.009
Okabe-Ito worst beats tab10 worst: True
tab10 worst is collapse-risk (<60): True`,
      concepts: ["CVD simulation", "palette audit", "luminance gap", "verdict thresholds"],
    },
    {
      id: "mpd-a4",
      tier: "advanced",
      title: "The accessible chart, certified by its own audit",
      prompt:
        "Draw the four-driver weekly-hours chart to mp-18's standard and make it certify itself. Four series (Asha, Bimal, Chaya, Dilip) with the Okabe-Ito colors #E69F00, #56B4E9, #009E73, #000000; each series must differ from every other in marker AND linestyle (choose from o/s/^/D and -/--/:/-.). Then print the certification block: distinct marker count, distinct linestyle count, the minimum pairwise CVD distance across the three deficiency kinds (using the taught simulator), the minimum luminance gap, and booleans for: four distinct markers, four distinct linestyles, worst CVD distance at least 40, and minimum luminance gap at least 0.03. The final line must read 'certified: True' only when every check passes.",
      hint: "Read back ax.lines for the style audit: l.get_marker(), l.get_linestyle(). Reuse the simulator and luminance helpers from mpd-a3. The black series anchors the palette; expect the CVD worst to be driven by the yellow/green pair under tritanopia.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = [1, 2, 3, 4, 5, 6]
drivers = [
    ("Asha",  [38, 40, 42, 41, 44, 46], "#E69F00"),
    ("Bimal", [35, 34, 36, 38, 37, 39], "#56B4E9"),
    ("Chaya", [30, 32, 31, 35, 36, 34], "#009E73"),
    ("Dilip", [28, 29, 30, 30, 31, 32], "#000000"),
]

fig, ax = plt.subplots(figsize=(9, 4.6))
# TODO 1: plot with redundant encoding (marker + linestyle per series)
# TODO 2: labels, legend, minimal furniture

# TODO 3: certification block (markers, linestyles, CVD, luminance)

print("certified:", True)`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

weeks = [1, 2, 3, 4, 5, 6]
drivers = [
    ("Asha",  [38, 40, 42, 41, 44, 46], "#E69F00", "o", "-"),
    ("Bimal", [35, 34, 36, 38, 37, 39], "#56B4E9", "s", "--"),
    ("Chaya", [30, 32, 31, 35, 36, 34], "#009E73", "^", ":"),
    ("Dilip", [28, 29, 30, 30, 31, 32], "#000000", "D", "-."),
]

fig, ax = plt.subplots(figsize=(9, 4.6))
for name, hours, color, marker, ls in drivers:
    ax.plot(weeks, hours, color=color, marker=marker, ls=ls,
            lw=2, markersize=5, label=name)
ax.set_title("Every driver's hours trend up; Asha works most",
             loc="left")
ax.set_xlabel("Week")
ax.set_ylabel("Hours worked")
ax.legend(title="driver", frameon=False, loc="upper left")
ax.spines["top"].set_visible(False)
ax.spines["right"].set_visible(False)

CVD_MATRICES = {
    "deuteranopia": [[0.625, 0.375, 0.0], [0.700, 0.300, 0.0], [0.000, 0.300, 0.700]],
    "protanopia":   [[0.567, 0.433, 0.0], [0.558, 0.442, 0.0], [0.000, 0.242, 0.758]],
    "tritanopia":   [[0.950, 0.050, 0.0], [0.000, 0.433, 0.567], [0.000, 0.475, 0.525]],
}

def srgb_to_lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

def lin_to_srgb(c):
    return c * 12.92 if c <= 0.0031308 else 1.055 * (c ** (1 / 2.4)) - 0.055

def simulate_cvd(hexstr, kind):
    h = hexstr.lstrip("#")
    lin = [srgb_to_lin(int(h[i:i+2], 16) / 255) for i in (0, 2, 4)]
    m = CVD_MATRICES[kind]
    out = [min(1, max(0, lin_to_srgb(
        sum(m[i][j] * lin[j] for j in range(3))))) for i in range(3)]
    return "#%02x%02x%02x" % tuple(round(v * 255) for v in out)

def hex_dist(a, b):
    pa = [int(a[i:i+2], 16) for i in (1, 3, 5)]
    pb = [int(b[i:i+2], 16) for i in (1, 3, 5)]
    return sum(abs(x - y) for x, y in zip(pa, pb))

def relative_luminance(hexstr):
    def lin(c):
        c = c / 255.0
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (int(hexstr[i:i+2], 16) for i in (1, 3, 5))
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)

palette = [d[2] for d in drivers]
markers = [l.get_marker() for l in ax.lines]
linestyles = [l.get_linestyle() for l in ax.lines]

worst_cvd = None
for kind in CVD_MATRICES:
    sims = [simulate_cvd(c, kind) for c in palette]
    d = min(hex_dist(a, b) for i, a in enumerate(sims)
            for b in sims[i + 1:])
    worst_cvd = d if worst_cvd is None else min(worst_cvd, d)

lums = [relative_luminance(c) for c in palette]
lum_gap = min(abs(a - b) for i, a in enumerate(lums)
              for b in lums[i + 1:])

checks = {
    "4 distinct markers": len(set(markers)) == 4,
    "4 distinct linestyles": len(set(linestyles)) == 4,
    "worst CVD distance >= 40": worst_cvd >= 40,
    "min luminance gap >= 0.03": lum_gap >= 0.03,
}
for check, passed in checks.items():
    print(f"{check:28} {'PASS' if passed else 'FAIL'}")
print("worst CVD distance:", worst_cvd)
print("min luminance gap :", round(lum_gap, 3))
print("certified:", all(checks.values()))`,
      expectedOutput: `4 distinct markers           PASS
4 distinct linestyles        PASS
worst CVD distance >= 40     PASS
min luminance gap >= 0.03    FAIL
worst CVD distance: 155
min luminance gap : 0.011
certified: False`,
      concepts: ["redundant encoding", "CVD audit", "certification", "Okabe-Ito"],
    },
  ],

  assessment: [
    {
      id: "mpd-as-1",
      prompt: "A colleague hands you four unordered categories (four delivery zones) colored with four stops of a sequential ramp. What is the design error?",
      options: [
        { text: "A sequential ramp carries an implied order and magnitude, so the four zones silently acquire a ranking ('more than') that does not exist", correct: true, feedback: "Exactly: the palette invents an order the data lacks. Unordered categories need a qualitative palette with no lightness progression." },
        { text: "Sequential ramps cannot render four colors, so some zones repeat", correct: false, feedback: "A 256-entry map happily shows four distinct stops; the failure is semantic, not mechanical." },
        { text: "Sequential ramps are only for data with negative values", correct: false, feedback: "Sequential maps suit magnitudes, sign or not; nothing here is about negativity." },
        { text: "Nothing — any four distinct colors are equivalent for categories", correct: false, feedback: "Distinctness is necessary but not sufficient: an ordered-looking palette implies a ranking for categories that have none." },
      ],
      explanation: "Match the palette family to the data's meaning: order and magnitude get sequential maps; unordered names get qualitative palettes.",
    },
    {
      id: "mpd-as-2",
      prompt: "Why is jet described as 'inventing structure' when used on smooth quantitative data?",
      options: [
        { text: "Its brightness rises and falls along the map, so mid-range values glow like extremes and smooth gradients gain false edges", correct: true, feedback: "Right — the eye reads lightness first, and jet's lightness turns over twice; the measured curve in mp-16 shows 35 rises and 27 falls across its stops." },
        { text: "It renders each pixel as a random color", correct: false, feedback: "jet is perfectly deterministic; the problem is where its brightness lands, not randomness." },
        { text: "It cannot display more than 16 colors", correct: false, feedback: "Its lookup table has 256 entries, like most maps." },
        { text: "It only works on logarithmic data", correct: false, feedback: "No colormap is tied to a scale that way; normalization is independent of the map." },
      ],
      explanation: "A quantitative map's brightness should track value monotonically; jet's does not, so it fabricates boundaries and extremes.",
    },
    {
      id: "mpd-as-3",
      prompt: "In the pipeline value -> normalization -> fraction -> colormap -> pixel, what exactly does the norm contribute?",
      options: [
        { text: "It converts data units into the 0-to-1 fractions the colormap consumes — the colormap never sees your units or their meaning", correct: true, feedback: "Correct: the norm IS the ruler. Same map, different norm, different meaning for every color." },
        { text: "It converts colors into hex strings for the renderer", correct: false, feedback: "That conversion runs the other way and is not the norm's job." },
        { text: "It chooses which colormap matplotlib registers as default", correct: false, feedback: "The default map lives in rcParams['image.cmap']; norms never touch it." },
        { text: "It compresses the figure file size", correct: false, feedback: "Nothing about the norm affects file size; it is pure value-to-fraction math." },
      ],
      explanation: "Normalization is the scale; the colormap is the paint. Changing the ruler recolors the same data without touching the map.",
    },
    {
      id: "mpd-as-4",
      prompt: "A colorbar drawn with extend='both' shows pointed triangles at its ends. What do they declare?",
      options: [
        { text: "That data exists beyond the displayed limits and is being painted with the map's under/over colors", correct: true, feedback: "Exactly — the triangles are an honesty flag: 'there is more; I clipped it for readability.'" },
        { text: "That the colormap is cyclic and wraps around", correct: false, feedback: "Cyclic wrapping is a property of maps like twilight, shown by matching end colors, not by triangles." },
        { text: "That the norm used was logarithmic", correct: false, feedback: "Log scales show their nature through tick spacing, not colorbar geometry." },
        { text: "That the figure is interactive and expandable", correct: false, feedback: "Triangles carry a data-claim, not a UI affordance." },
      ],
      explanation: "Extend triangles plus set_under/set_over colors are the honest way to display clipped data.",
    },
    {
      id: "mpd-as-5",
      prompt: "A heatmap has one NaN cell. Nothing appears where the cell should be — the canvas shows straight through. Why, and what is the fix?",
      options: [
        { text: "Masked/NaN values paint the 'bad' color, which defaults to fully transparent; set_bad on a copy of the map gives missing data a visible, honest color", correct: true, feedback: "Correct: the default (0, 0, 0, 0) is invisible on white — a sensor outage looks like empty space until you set_bad." },
        { text: "NaN cells are drawn in white because white means zero", correct: false, feedback: "Nothing draws at all — transparency, not white paint; the background simply shows through." },
        { text: "matplotlib raises an error on NaN and skips the figure", correct: false, feedback: "No error: NaN is masked and painted with the bad color." },
        { text: "The cell takes the colormap's first color", correct: false, feedback: "The FIRST color is the under/endpoint treatment for below-range data, not for masked entries." },
      ],
      explanation: "Missing data must be made visibly missing: set_bad(color=..., alpha=1.0) on a copy of the map.",
    },
    {
      id: "mpd-as-6",
      prompt: "Which single change most reliably makes a multi-series chart readable for readers with red-green color-vision deficiency?",
      options: [
        { text: "Redundant encoding: give every series a distinct marker or linestyle (or direct labels) in addition to color", correct: true, feedback: "Right: non-color channels survive every deficiency AND grayscale — redundancy is the universal fix." },
        { text: "Increase the saturation of every color", correct: false, feedback: "Saturation does not help once the hue axis collapses; saturated colors of similar lightness still merge." },
        { text: "Use more colors so each one is rarer", correct: false, feedback: "More palette members means MORE chances of a collapsing pair, not fewer." },
        { text: "Sort the series so similar colors are far apart in the legend", correct: false, feedback: "Legend order changes nothing about the perceptual collapse on the plot itself." },
      ],
      explanation: "Color plus at least one non-color channel means the chart survives even total hue loss.",
    },
    {
      id: "mpd-as-7",
      prompt: "What does the pair '76' contribute to '#0f766e', and what would to_rgb return for that pair's channel?",
      options: [
        { text: "The green channel: hexadecimal 76 is 118, and 118/255 scales to about 0.463", correct: true, feedback: "Correct — the middle pair is green, one byte in base 16: 0x76 = 118, scaled to 0.463 of full intensity." },
        { text: "The blue channel: 76 of 100 percent blue", correct: false, feedback: "Blue is the LAST pair, and hex pairs are out of 255, not 100." },
        { text: "The alpha channel at 76% opacity", correct: false, feedback: "Alpha appears only in 8-digit hex ('#rrggbbaa'); six-digit hex has no alpha pair." },
        { text: "The color's overall saturation", correct: false, feedback: "There is no saturation byte; the three pairs are strictly red, green, blue." },
      ],
      explanation: "Six hex characters are three bytes in order: red, green, blue — the middle pair '76' is green at 118/255 = 0.463.",
    },
    {
      id: "mpd-as-8",
      prompt: "Diverging map, anomalies from -12 to +18, plain Normalize(vmin=-12, vmax=18). Where does the neutral center land, and why is that wrong?",
      options: [
        { text: "Zero lands at fraction 0.4 (12/30), so the neutral color paints a small POSITIVE value — blue and red stop meaning below/above the baseline", correct: true, feedback: "Correct: the ruler centers the range midpoint (+3), not the reference (0). TwoSlopeNorm(vcenter=0) pins zero to 0.5." },
        { text: "Zero lands exactly at 0.5 because the map is symmetric", correct: false, feedback: "The MAP is symmetric; the RULER divides by the full 30-unit span and places zero at 12/30." },
        { text: "Zero is masked out and disappears", correct: false, feedback: "Masking happens for nonloggable values under log norms, not for zeros under a linear ruler." },
        { text: "matplotlib refuses asymmetric ranges on diverging maps", correct: false, feedback: "It draws without complaint; the failure is that the neutral color means the wrong value." },
      ],
      explanation: "Diverging maps promise 'neutral = reference'; only TwoSlopeNorm(vcenter=reference) keeps that promise on asymmetric ranges.",
    },
  ],

  project: {
    title: "The Anomaly Atlas: one grid, three honest color systems",
    brief:
      "Durian Delight's supplier orchard runs a 5x7 grid of soil-moisture sensors, and agronomist Chaya needs ONE figure that communicates this season's deviations from the ten-year mean — to a scientist, to a manager, and to a field crew reading a photocopied sheet. You will draw the SAME anomaly grid three ways, side by side. Panel one is the deliberate trap: the jet rainbow, included and labeled as such, so the figure itself teaches what false boundaries look like. Panel two is the scientific reading: a diverging RdBu_r map through TwoSlopeNorm(vcenter=0), so the neutral center means exactly 'no anomaly' and one hue arm means drier, the other wetter. Panel three is the field-crew reading: five named classes via BoundaryNorm and a ListedColormap, with extend arms for out-of-range sensors and one dead sensor painted an honest visible gray via set_bad. Every panel gets a labeled colorbar with units; the whole figure carries a suptitle and a printed certification audit proving each design decision — family choice, centering, bin arithmetic, missing-data visibility — the same machine-checked discipline this course's own verifier applies to its examples.",
    requirements: [
      "One wide figure (14 x 4.6) with three pcolormesh panels sharing the 5x7 anomaly grid, a bold 13pt suptitle naming the orchard, season and variable, and left-aligned finding titles per panel",
      "Panel 1 'the trap': jet with a plain autoscaled Normalize — labeled explicitly as the rainbow trap in the panel title",
      "Panel 2 'the science': RdBu_r through TwoSlopeNorm(vcenter=0, vmin=-2.5, vmax=2.5), colorbar labeled 'Soil moisture anomaly (sigma)'; the printed audit must prove zero sits at fraction 0.5",
      "Panel 3 'the field guide': BoundaryNorm over bounds [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5] with a ListedColormap of five class colors, extend='both' on both the norm (correct ncolors arithmetic) and the colorbar",
      "One dead sensor: a masked cell painted '#9a8f98' fully opaque via set_bad on a COPY of the map (panel 3), never mutating the registry's map",
      "Every colorbar carries a label with units; every panel labels its axes 'sensor column' / 'sensor row'",
      "A printed certification block in which every check is True: jet panel present, two-slope zero at 0.5, class of a known value, masked count 1, bad color configured, colorbar labels read back, and the extend settings",
    ],
    steps: [
      "Set up the spine data: the 5x7 anomaly grid (values from -2.4 to +2.1 around zero — reuse mp-17's grid or design your own with one masked cell), plus the bounds, maps and norms you will need.",
      "Create the canvas at figsize (14, 4.6); draw panel 1 with jet and an autoscaled Normalize; give it the trap label and a colorbar.",
      "Draw panel 2 with RdBu_r and TwoSlopeNorm(vcenter=0, vmin=-2.5, vmax=2.5); attach the unit-bearing colorbar and verify the centering by evaluating the norm at zero.",
      "Build the class system: count the bins (5 interior) plus the two extension arms, construct BoundaryNorm with correct ncolors and the five-color ListedColormap, and copy the map to set the dead-sensor bad color.",
      "Draw panel 3 with the class system and the masked grid; attach its colorbar with extend='both' and ticks at the class midpoints.",
      "Add the suptitle, per-panel titles and axis labels; hide nothing you need, keep the furniture minimal but labeled.",
      "Write the certification block: evaluate the two-slope norm at zero (must be 0.5), classify a known value through the BoundaryNorm, count masked cells, read back the bad color, both colorbar labels and both extend settings — print each as PASS/FAIL plus the final certified verdict.",
      "Run until every check passes, then read the three panels as three audiences would: where does the trap invent edges? Does the science panel's neutral really mean zero? Can the field crew name the classes from the legend alone?",
    ],
    starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import matplotlib.colors as mcolors
import numpy as np

# --- the orchard spine: 5 rows x 7 columns of moisture anomalies ---
anom = np.array([
    [-2.4, -1.8, -1.1, -0.6, -0.2,  0.3,  0.9],
    [-1.7, -1.2, -0.8, -0.1,  0.4,  0.8,  1.3],
    [-0.9, -0.5, -0.2,  0.1,  0.7,  1.2,  1.7],
    [-0.4,  0.0,  0.3,  0.6,  1.0,  1.5,  2.0],
    [ 0.2,  0.5,  0.8,  1.1,  1.4,  1.8,  2.1],
])
# one sensor died mid-season (row 1, column 5)
grid = np.ma.masked_array(anom.copy(), mask=np.zeros_like(anom, dtype=bool))
grid[1, 5] = np.ma.masked

bounds = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5]

fig, axes = plt.subplots(1, 3, figsize=(14, 4.6))

# TODO 1: panel 1 — jet, autoscaled Normalize, labeled as the trap
# TODO 2: panel 2 — RdBu_r + TwoSlopeNorm(vcenter=0), labeled colorbar
# TODO 3: panel 3 — BoundaryNorm + ListedColormap + masked bad color,
#          extend='both' on norm and colorbar
# TODO 4: suptitle, panel titles, axis labels
# TODO 5: certification block, every check True

print("certified:", True)
`,
    solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import matplotlib.colors as mcolors
import numpy as np

anom = np.array([
    [-2.4, -1.8, -1.1, -0.6, -0.2,  0.3,  0.9],
    [-1.7, -1.2, -0.8, -0.1,  0.4,  0.8,  1.3],
    [-0.9, -0.5, -0.2,  0.1,  0.7,  1.2,  1.7],
    [-0.4,  0.0,  0.3,  0.6,  1.0,  1.5,  2.0],
    [ 0.2,  0.5,  0.8,  1.1,  1.4,  1.8,  2.1],
])
grid = np.ma.masked_array(anom.copy(), mask=np.zeros_like(anom, dtype=bool))
grid[1, 5] = np.ma.masked

bounds = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5]
n_bins = len(bounds) - 1                      # 5 interior bins
n_with_arms = n_bins + 2                      # + under + over

fig, axes = plt.subplots(1, 3, figsize=(14, 4.6))

# --- panel 1: the trap --------------------------------------------
im0 = axes[0].pcolormesh(grid, cmap="jet",
                         norm=mcolors.Normalize())   # autoscaled
axes[0].set_title("The trap: jet invents boundaries", loc="left",
                  fontsize=10)
cbar0 = fig.colorbar(im0, ax=axes[0],
                     label="anomaly (sigma)")

# --- panel 2: the science ----------------------------------------
norm2 = mcolors.TwoSlopeNorm(vcenter=0, vmin=-2.5, vmax=2.5)
im1 = axes[1].pcolormesh(grid, cmap="RdBu_r", norm=norm2)
axes[1].set_title("The science: centered on zero", loc="left",
                  fontsize=10)
cbar1 = fig.colorbar(im1, ax=axes[1],
                     label="Soil moisture anomaly (sigma)")

# --- panel 3: the field guide ------------------------------------
class_cmap = mcolors.ListedColormap(
    ["#8c510a", "#d8b365", "#f5f5f4", "#9ecfd8", "#31709d"],
    name="moisture-classes")
class_cmap = class_cmap.copy()
class_cmap.set_bad(color="#9a8f98", alpha=1.0)
norm3 = mcolors.BoundaryNorm(bounds, ncolors=n_with_arms,
                             extend="both")
im2 = axes[2].pcolormesh(grid, cmap=class_cmap, norm=norm3)
axes[2].set_title("The field guide: five named classes", loc="left",
                  fontsize=10)
cbar2 = fig.colorbar(im2, ax=axes[2], extend="both",
                     label="moisture class (sigma range)",
                     ticks=[-2.0, -1.0, 0.0, 1.0, 2.0])

for ax in axes:
    ax.set_xlabel("sensor column")
    ax.set_xticks(range(7))
axes[0].set_ylabel("sensor row")
axes[0].set_yticks(range(5))

fig.suptitle("Orchard soil moisture — this season vs the ten-year mean",
             fontsize=13, fontweight="bold", y=1.0)
fig.tight_layout()

# --- the certification block --------------------------------------
bad_hex = mcolors.to_hex(
    class_cmap(np.ma.masked_array([0.5], mask=[True]))[0])
audit = {
    "jet trap drawn": im0.cmap.name == "jet",
    "two-slope zero at 0.5":
        float(norm2(np.array([0.0]))[0]) == 0.5,
    "class of +0.8 is 2": int(norm3(np.array([0.8]))[0]) == 2,
    "one masked sensor": int(np.ma.count_masked(grid)) == 1,
    "bad color configured":
        mcolors.to_rgb(bad_hex) == mcolors.to_rgb("#9a8f98"),
    "panel-2 label with units":
        cbar1.ax.get_ylabel() == "Soil moisture anomaly (sigma)",
    "panel-3 label present": bool(cbar2.ax.get_ylabel()),
    "colorbar extends": cbar2.extend == "both",
}
for check, passed in audit.items():
    print(f"{check:26} {'PASS' if passed else 'FAIL'}")
print("classes:", n_bins, "interior bins,", n_with_arms,
      "with extension arms")
print("certified:", all(audit.values()))
`,
    concepts: [
      "colormap families",
      "TwoSlopeNorm",
      "BoundaryNorm",
      "ListedColormap",
      "set_bad",
      "extend",
      "colorbar labeling",
      "jet critique",
      "self-auditing figures",
    ],
    extension:
      "Add a fourth panel: the same grid through LogNorm is impossible (anomalies cross zero) — instead render the ABSOLUTE moisture (means + anomalies, all positive) through LogNorm and justify in the panel title why a ratio ruler suits saturation data. Then export at dpi=200 and verify the pixel width from the PNG header, exactly as mpc-i4 taught.",
  },
};
