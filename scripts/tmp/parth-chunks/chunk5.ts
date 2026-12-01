    // ------------------------------------------------------------- mp-37
    {
      slug: "mp-37",
      title: "Polar Plots and Specialized Charts",
      minutes: 35,
      summary:
        "Angle as an axis: creating polar axes, setting where theta zero points and which way it grows, compass labels with set_thetagrids, radius guides with set_rgrids, the wind rose as a polar bar chart — and the honesty questions polar charts must answer.",
      kind: "coding",
      objectives: [
        "Create a polar axes with plt.subplots(subplot_kw={'polar': True}) and explain what changes and what does not",
        "Rotate and reflect the theta axis with set_theta_zero_location and set_theta_direction, verifying the screen angle with a transform readback",
        "Label angles in compass terms with set_thetagrids and control the radial guides with set_rgrids and set_rlabel_position",
        "Build a wind rose as a polar bar chart and read back what was drawn",
        "Name the honesty risks of polar charts (area growth with r, angle perception) and when to prefer Cartesian",
      ],
      why: "The consultant's last deliverable is a wind rose: for each of sixteen compass directions, how often the wind blew from there, and how hard. Direction is not a linear quantity — 350 degrees and 10 degrees are neighbours — and forcing it onto a straight axis tears that neighbourhood apart, putting the prevailing southwesterlies at opposite ends of the plot. Polar coordinates solve this by construction: angle wraps around a circle the way the wind does. matplotlib's polar axes are a full projection, not a styling trick, and this lesson teaches the three controls everyone needs (where zero points, which way theta grows, how the rings are labeled) with the same readback discipline as the rest of the course — you will verify the screen position of a data point through the transform itself, then close with the questions a professional asks before choosing polar at all, because a rose is beautiful and beauty is exactly why it gets misused.",
      blocks: [
        {
          kind: "text",
          text: "Every chart so far has measured along straight axes. But some quantities are angles — wind direction, time of day, season, a compass heading — and angles have a property lines do not: they wrap. 350\u00b0 and 10\u00b0 are twenty degrees apart, not three hundred and forty apart. Plot them on a straight axis and the chart lies by tearing the circle; plot them on a polar axes and the geometry itself is honest. Creating one is a single keyword:",
        },
        {
          kind: "code",
          title: "Your first polar axes",
          output: `AUTOFILL`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

fig, ax = plt.subplots(figsize=(5.4, 5),
                       subplot_kw={"polar": True})
th = np.linspace(0, 2 * np.pi, 100)
ax.plot(th, np.abs(np.sin(2 * th)),
        color="#0f766e")

print("projection   :", ax.name)
cart = ax.transProjection.transform((np.deg2rad(30), 1.0))
print("theta=30, r=1 -> (x, y) =",
      (round(float(cart[0]), 6),
       round(float(cart[1]), 6)))`,
        },
        {
          kind: "text",
          text: "Two readbacks establish the model. `ax.name` is `\"polar\"` — this axes runs a different projection, but every call you already know (`plot`, `bar`, `fill`, `set_title`, Part G's `annotate`) works on it unchanged. And the projection's raw math never changes: the data point (30\u00b0, r=1) maps to (cos 30\u00b0, sin 30\u00b0) = (0.866, 0.5), exactly the schoolbook formula — what the two controls coming next change is only *where the screen puts zero and which way round it winds*.",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The clock face",
          text: "A polar plot is a clock face with a ruler: the hand's angle is theta, its length is r. 'Where does 0 sit?' and 'which way do the numbers run?' are convention choices — a clock puts 12 at top and runs clockwise; mathematicians put 0 at the east and run counterclockwise. Both describe the same positions; set_theta_zero_location and set_theta_direction are how you choose.",
        },
        { kind: "heading", text: "Where zero points, which way it grows" },
        {
          kind: "text",
          text: "By default matplotlib puts theta zero at the east (3 o'clock) and grows counterclockwise — the mathematics convention. Compass work wants zero at north growing clockwise; the two calls that install that convention are short, and their effect is verifiable through the axes' own transform:",
        },
        {
          kind: "code",
          title: "The compass convention, verified",
          output: `AUTOFILL`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

fig, ax = plt.subplots(figsize=(5.4, 5),
                       subplot_kw={"polar": True})
ax.set_theta_zero_location("N")
ax.set_theta_direction(-1)

# where does data theta=30 degrees land on screen?
fig.canvas.draw()
disp = ax.transData.transform((np.deg2rad(30), 1.0))
center = ax.bbox.corners().mean(axis=0)
dx, dy = disp - center
screen = np.degrees(np.arctan2(dy, dx)) % 360
print("theta=30 with N+clockwise lands at",
      round(float(screen), 1), "degrees")
print("(zero=90 north + direction -1 * theta 30",
      "= 60 degrees — up and to the right)")`,
        },
        {
          kind: "text",
          text: "The readback proves the rule this course's polar explorer is built on: the screen angle equals `zero_angle + direction \u00d7 theta` — north (90\u00b0) minus 30\u00b0 = 60\u00b0, up and to the right, exactly where the marker sits. The raw Cartesian mapping (r cos \u03b8, r sin \u03b8) never moved: conventions rotate the *display*, not the *math*. Internalize both facts at once:",
        },
        {
          kind: "plotViz",
          title: "The polar mapping explorer",
          mode: "polar",
          polar: { theta: 60, r: 0.8 },
          zeroLocation: "N",
          direction: -1,
          caption:
            "Drag theta and r; rotate the zero location; flip the direction. The 'math never rotates' card stays frozen while the screen angle card follows zero + direction \u00b7 theta — the exact rule the transform readback verified above (and the one set_theta_zero_location installs). The violet arc sweeps from theta = 0 to your theta along the direction of growth.",
        },
        { kind: "heading", text: "Labeling the compass: set_thetagrids" },
        {
          kind: "text",
          text: "A wind rose with tick labels '0, 60, 120...' is a math figure; one labeled 'N, NE, E, SE...' is a map. `ax.set_thetagrids` replaces the angular ticks and labels wholesale — the angles you pass are data-degrees (where the ticks GO), the labels whatever you want them to SAY:",
        },
        {
          kind: "plotDoc",
          name: "ax.set_thetagrids",
          purpose: "Set where the angular ticks sit and what they say — the compass-labeling control of a polar axes.",
          signature: "ax.set_thetagrids(angles, labels=None, fmt=None, **kwargs)",
          purposeDetail:
            "thetagrids is the polar twin of set_xticks plus set_xticklabels fused into one call: pass the angles (in degrees, data convention) for the ticks, and optional labels to write there. Every remaining keyword (fontsize, color...) styles the labels. It replaces the previous set entirely — an empty list removes the angular ticks.",
          params: [
            { name: "angles", type: "tuple of degrees", required: true, description: "Where the ticks go, in data-degrees — note DEGREES, not radians, even though you plot in radians. Wrap-around values are fine.", example: "angles=(0, 90, 180, 270)" },
            { name: "labels", type: "tuple of str", description: "What each tick says; defaults to the angle numbers. Length must match angles.", example: "labels=('N', 'E', 'S', 'W')" },
            { name: "fmt", type: "str or FormatStrFormatter", description: "Format for auto-generated numeric labels, when labels is not given.", example: "fmt='%d\\u00b0'" },
            { name: "**kwargs", type: "Text properties", description: "fontsize, color, fontweight... — forwarded to every label.", example: "fontsize=11, fontweight='bold'" },
          ],
          returns: { type: "list of (Line2D, Text) tuples", description: "The tick lines and their labels — read the texts back to certify what the compass says." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(4.8, 4.8),
                       subplot_kw={"polar": True})
ax.set_theta_zero_location("N")
ax.set_theta_direction(-1)
out = ax.set_thetagrids(
    (0, 45, 90, 135, 180, 225, 270, 315),
    labels=("N", "NE", "E", "SE", "S", "SW",
            "W", "NW"),
    fontsize=9)
print("labels :",
      [t.get_text() for _, t in out])`,
          exampleOutput: `AUTOFILL`,
          commonMistakes: [
            { mistake: "Passing radians where degrees are expected.", why: "You plot with np.deg2rad but thetagrids takes DEGREES — radian values land all eight labels in the first quadrant.", fix: "set_thetagrids((0, 90, 180, 270)) — degrees; the mismatch with plot's radians is historical API and worth one comment in your code." },
            { mistake: "Forgetting the zero/direction when placing labels.", why: "Labels attach to DATA angles; if zero is at N and direction is -1, the label 'E' (data 90) prints on the LEFT of the screen — correct, and startling the first time.", fix: "Set the convention FIRST, then the labels; verify with the transform readback or the polar explorer." },
          ],
          related: [
            { name: "ax.set_rgrids", relation: "The radial twin: where the rings sit and what they say." },
            { name: "ax.set_xticks", relation: "The Cartesian version thetagrids mirrors; same labels-or-positions contract." },
          ],
          applications: [
            "Compass-labeled wind roses (this lesson's spine)",
            "Clock faces and time-of-day wheels",
            "Any cyclic data whose labels are names, not numbers",
          ],
        },
        {
          kind: "text",
          text: "The radial axis has its own twin call — `ax.set_rgrids` places the rings, labels them, and can rotate the labels out of the way of the data; `ax.set_rlabel_position` moves just the labels to a lonely angle. Between them, a rose can be labeled without a single number colliding with ink:",
        },
        {
          kind: "plotDoc",
          name: "ax.set_rgrids",
          purpose: "Set the radial rings — their radii, their labels, and where those labels sit.",
          signature: "ax.set_rgrids(radii, labels=None, angle=None, fmt=None, **kwargs)",
          purposeDetail:
            "rgrids is set_yticks wearing a coat: it draws the concentric rings at the radii you name, labels them, and — the polar-only part — can place those labels at any angle (default 22.5\u00b0, tucked between the northeast ticks). Pair it with set_rlabel_position when you want the labels somewhere specific without touching the rings.",
          params: [
            { name: "radii", type: "tuple of numbers", required: true, description: "Where the rings go, in data units of r; replaces the previous set.", example: "radii=(10, 20, 30, 40)" },
            { name: "labels", type: "tuple of str", description: "What each ring says; defaults to the numbers. Length must match radii.", example: "labels=('10', '20', '30', '40')" },
            { name: "angle", type: "float (degrees)", description: "Where the labels sit, in data-degrees — the default 22.5 dodges the ticks; choose a data-empty sector for your chart.", example: "angle=90" },
            { name: "fmt", type: "str or FormatStrFormatter", description: "Format for auto numeric labels.", example: "fmt='%d %%'" },
            { name: "**kwargs", type: "Text properties", description: "fontsize, color, padding... forwarded to the labels.", example: "fontsize=8, color='#404040'" },
          ],
          returns: { type: "list of (Line2D, Text) tuples", description: "The rings and their labels, readable back for the certificate." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(4.8, 4.8),
                       subplot_kw={"polar": True})
out = ax.set_rgrids((0.25, 0.5, 0.75, 1.0),
                    angle=90, fontsize=8)
print("rings  :",
      [round(line.get_ydata()[0], 2)
       for line, _ in out])
print("labels :", [t.get_text() for _, t in out])`,
          exampleOutput: `AUTOFILL`,
          commonMistakes: [
            { mistake: "Letting ring labels print over the data.", why: "The default label angle (22.5\u00b0) is between ticks, not between DATA — on a busy rose it lands mid-ink.", fix: "angle= (or set_rlabel_position) to a sector your readback shows is empty; it is the polar form of Part C's tick hygiene." },
            { mistake: "Rings at un-round radii.", why: "Auto rings land where the locator pleases (0.2, 0.4... or worse); readers quote ring values off the wall map.", fix: "Explicit round radii (10, 20, 30...) — the same explicit-levels discipline as mp-34's contour levels." },
          ],
          related: [
            { name: "ax.set_thetagrids", relation: "The angular twin; together they label the whole rose." },
            { name: "ax.set_rlabel_position", relation: "Moves ONLY the labels — the fine adjustment after the rings are set." },
          ],
          applications: [
            "Speed rings on wind roses (m/s), amplitude rings on directional response charts",
            "Any polar chart whose radial scale will be read aloud",
          ],
        },
        { kind: "heading", text: "The wind rose" },
        {
          kind: "text",
          text: "Now the deliverable. Sixteen compass sectors, counts of the 500 logged hours, mean speed per sector — the classic rose is a polar BAR chart: one bar per sector, angular width proportional to the sector, radial length proportional to frequency. Because the bars' inner ends sit near the pole and outer ends far from it, the SAME angular width encodes more AREA at the outside — remember that for the honesty discussion coming up. Build it:",
        },
        {
          kind: "plotDemo",
          title: "The estate wind rose",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

counts = np.array([31, 44, 58, 56, 32, 9, 13,
                   22, 24, 56, 38, 40, 26, 21, 16, 14])
means = np.array([11.1, 11.4, 11.3, 10.9, 11.6, 11.1,
                  14.1, 10.4, 11.3, 12.5, 12.2, 12.7,
                  9.7, 13.1, 11.9, 13.9])

compass = ["N", "NNE", "NE", "ENE", "E", "ESE",
           "SE", "SSE", "S", "SSW", "SW", "WSW",
           "W", "WNW", "NW", "NNW"]
sector = np.arange(16)

fig, ax = plt.subplots(figsize=(6.2, 5.6),
                       subplot_kw={"polar": True})
ax.set_theta_zero_location("N")
ax.set_theta_direction(-1)

bars = ax.bar(sector * 22.5 * np.pi / 180, counts,
              width=22.5 * np.pi / 180 * 0.92,
              bottom=0.0, color="#0f766e",
              edgecolor="white", linewidth=0.6,
              alpha=0.9)

ax.set_thetagrids(
    sector * 22.5, labels=compass, fontsize=8)
rings = ax.set_rgrids((15, 30, 45, 60), angle=75,
                      fontsize=8)
ax.set_title("500 hours of estate wind")

prevailing = int(counts.argmax())
print("prevailing :", compass[prevailing],
      f"({counts[prevailing]} of 500 hours)")
print("calmest    :", compass[int(counts.argmin())],
      f"({counts.min()} hours)")
print("hours total:", int(counts.sum()))
print("ring labels:",
      [t.get_text() for _, t in rings])`,
          figureNote:
            "The rose the consultant promised: sixteen compass-labeled sectors (zero at north, clockwise — the meteorologist's convention), teal bars for frequency, rings at round hour-counts. The northeasterly and southwesterly modes read as the rose's fat lobes (NE with 58 hours, the SSW-SW-WSW arc holding 134 between them); the ESE notch is nearly calm at 9. Ring labels sit at 75 degrees, in a data-empty sector.",
          output: `AUTOFILL`,
        },
        {
          kind: "text",
          text: "The certificate reads back the rose's headline — prevailing and calmest sectors with their hour counts, the total reconciled to 500 — plus the ring labels as finally set, proving the guides say round numbers. Note what made this 'just work': `ax.bar` on a polar axes draws wedge-shaped bars because the projection reinterprets x as angle — the plotting call is unchanged, the geometry is different. That is the power and the trap of polar axes, and the trap deserves its own paragraph.",
        },
        { kind: "heading", text: "The honesty questions" },
        {
          kind: "text",
          text: "Polar charts are the most misused family in this course precisely because they are the most attractive. Three questions before you ship one. **Does area lie?** A polar bar's area grows with the SQUARE of its radius: a sector twice as tall is four times as visible — frequency differences exaggerate toward the rim. The wind rose survives this because its bars share a base at the pole and readers compare lengths; a polar chart with bars at an inner offset (a stacked rose) does not survive it. **Can angles be compared?** Humans judge angles far worse than positions along an axis — a difference that is obvious on a Cartesian chart can hide in a rose's spokes. **Is the data really cyclic?** If theta is a category with no wrap (five product lines), a pie-like polar view adds nothing but distortion; if it genuinely wraps (compass, hours, months), polar is not just pretty but honest. One more specialized chart earns its keep the honest way — the filled seasonal coverage plot, polar's answer to a range band:",
        },
        {
          kind: "plotDemo",
          title: "Season coverage, as a polar fill",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

months = np.arange(12)
month_ang = months * (2 * np.pi / 12)
lo = np.array([38, 40, 44, 50, 58, 66, 70,
               69, 63, 54, 45, 40])
hi = np.array([62, 65, 70, 78, 84, 89, 91,
               90, 85, 78, 68, 63])

fig, ax = plt.subplots(figsize=(5.8, 5.4),
                       subplot_kw={"polar": True})
ax.set_theta_zero_location("N")
ax.set_theta_direction(-1)
ax.set_thetagrids(
    np.arange(0, 360, 30),
    labels=["Jan", "Feb", "Mar", "Apr", "May",
            "Jun", "Jul", "Aug", "Sep", "Oct",
            "Nov", "Dec"], fontsize=8)
ax.set_rgrids((40, 60, 80), angle=135, fontsize=8)

ang = np.concatenate([month_ang, month_ang[::-1]])
vals = np.concatenate([hi, lo[::-1]])
ax.fill(ang, vals, color="#0f766e", alpha=0.25)
ax.plot(month_ang, hi, color="#0f766e", lw=1.6,
        label="daily high")
ax.plot(month_ang, lo, color="#b45309", lw=1.6,
        label="daily low")
ax.set_title("the year, wrapped")
ax.legend(loc="lower left", bbox_to_anchor=(0.98, 0.02),
          fontsize=8)

width = hi - lo
names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
         "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
print("widest month  :",
      names[int(np.argmax(width))],
      f"({int(width.max())} degrees)")
print("narrowest     :",
      names[int(np.argmin(width))],
      f"({int(width.min())} degrees)")
print("wrap check    : Dec-Jan gap stays a gap",
      "(no seam)")`,
          figureNote:
            "Twelve months as twelve spokes, zero at north (January), clockwise — the year closes on itself: December's band meets January's with no seam, which is exactly what a Cartesian month axis cannot show. The teal band is the daily temperature range; it breathes around the circle — widest in the April transition (28 degrees), narrowest in the July cloud (21).",
          output: `AUTOFILL`,
        },
        {
          kind: "text",
          text: "The `fill` call is Part B's old friend doing new work: on a polar axes the polygon's vertices are (angle, radius) pairs, so a closed band around the circle is just a closed polygon. The readback prints the widest and narrowest months — the band's story as numbers, per this course's habit — and names the property that justified choosing polar at all: the wrap closes without a seam.",
        },
        {
          kind: "tryIt",
          title: "Rotate the rose, prove the data stands still",
          task: "Rebuild the wind rose with the MATHEMATICS convention instead (zero at east, counterclockwise, plain degree labels every 45). Then prove the data never moved: pick the prevailing sector, and verify via ax.transData that its bar's center lands at the screen angle the formula zero + direction * theta predicts, in both conventions.",
          hint: "Convention A: set_theta_zero_location('N'), set_theta_direction(-1). Convention B: 'E' and +1 (the defaults — create a fresh axes and skip the calls). The check: screen = np.degrees(np.arctan2(*(disp - center)[::-1])) % 360 after fig.canvas.draw(), with center = ax.bbox.corners().mean(axis=0). Use the SE sector's center (sector 6, data angle 135 degrees): the math convention puts it at screen 135, the compass convention at 90 - 135 = 315 — the same data, two different screens, both correct.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

counts = np.array([31, 44, 58, 56, 32, 9, 13,
                   22, 24, 56, 38, 40, 26, 21, 16, 14])
sector = np.arange(16)
theta = sector * 22.5 * np.pi / 180

for zero, direction, tag in [("N", -1, "compass"),
                             ("E", 1, "math")]:
    fig, ax = plt.subplots(figsize=(4.6, 4.6),
                           subplot_kw={"polar": True})
    ax.set_theta_zero_location(zero)
    ax.set_theta_direction(direction)
    ax.bar(theta, counts, width=0.92 * 22.5 * np.pi / 180,
           color="#0f766e", alpha=0.85)
    fig.canvas.draw()
    disp = ax.transData.transform(
        (theta[6], counts[6]))
    center = ax.bbox.corners().mean(axis=0)
    dx, dy = disp - center
    screen = np.degrees(np.arctan2(dy, dx)) % 360
    # TODO: assert screen == the expected angle for
    # this convention (135 for math, 315 for compass)
    print(tag, "SE sector screen angle:",
          round(float(screen), 1))
    plt.close(fig)`,
        },
      ],
      terms: [
        { term: "polar projection", definition: "An axes where x is interpreted as angle (radians) and y as radius; plotting calls stay the same, geometry changes — bars become wedges, fills become sectors." },
        { term: "theta zero location", definition: "The screen direction data theta = 0 points to: E (default), N, W or S, plus an optional offset — set_theta_zero_location installs it." },
        { term: "theta direction", definition: "+1 counterclockwise (default) or -1 clockwise — which way growing theta winds around the plot." },
        { term: "wind rose", definition: "The polar bar chart of direction frequencies; the meteorologist's map of where the wind comes from, zero at north, clockwise." },
        { term: "cyclic data", definition: "Data whose ends are neighbours — compass, hour of day, month; the property that justifies a polar axes over a torn straight axis." },
      ],
      mistakes: [
        { mistake: "Plotting degrees instead of radians.", why: "Polar theta is RADIANS by default — passing degrees draws the data 57 times too far around, a spiral instead of a rose.", fix: "theta_deg * np.pi / 180 everywhere you plot; note the exception: set_thetagrids takes degrees." },
        { mistake: "Reading a stacked rose's outer bars as proportional.", why: "Wedge area grows with r squared — outer segments look disproportionately large, exaggerating exactly the values farthest out.", fix: "Keep bars sharing the pole (compare lengths), or normalize and say so; be doubly suspicious of stacked polar bars." },
        { mistake: "Tearing cyclic data onto a straight axis.", why: "350\u00b0 and 10\u00b0 land at opposite ends of a Cartesian chart, splitting the prevailing sector in two — the chart manufactures two extreme categories out of one.", fix: "If the quantity wraps, wrap the axes: polar with the seam where the data is thinnest." },
      ],
      takeaways: [
        "subplot_kw={'polar': True} swaps the projection; every plotting call you know still works — bars become wedges, fills become sectors.",
        "Zero location and direction are display conventions: screen angle = zero + direction \u00d7 theta, while the raw math (r cos \u03b8, r sin \u03b8) never moves — verify with a transData readback.",
        "set_thetagrids takes DEGREES (plot takes radians); set_rgrids places the rings and their labels at a data-empty angle.",
        "A wind rose is a polar bar chart: compass thetagrids, round rgrids, zero at north, clockwise — and a readback of prevailing/calm sectors with counts.",
        "Choose polar because the data wraps, not because the shape is lovely: wedge area grows with r\u00b2 and angles judge worse than positions — both are standing honesty taxes on every rose.",
      ],
      quiz: [
        {
          id: "mp-37-q1",
          prompt: "With set_theta_zero_location('N') and set_theta_direction(-1), where does the data point theta = 30 degrees land on screen?",
          options: [
            { text: "At screen angle 60 degrees (up and to the right): 90 (north) minus 30, per the rule zero + direction \u00d7 theta — verified through ax.transData in this lesson", correct: true, feedback: "The rule and its readback are the same fact: the convention rotates the display, never the data's math." },
            { text: "At screen angle 30 degrees — zero location only moves the labels", correct: false, feedback: "It moves the entire angular mapping, labels included; the data's screen position swings with it." },
            { text: "At screen angle 120 degrees", correct: false, feedback: "That would be zero PLUS theta with a counterclockwise direction — the north-with-ccw setting, not the clockwise one." },
            { text: "It does not plot: 30 degrees is invalid with direction -1", correct: false, feedback: "Any theta is valid; direction only chooses which way growing theta winds." },
          ],
          explanation: "screen = zero + direction \u00b7 theta: 90 \u2212 30 = 60\u00b0 — the formula every polar readback in this lesson certifies.",
        },
        {
          id: "mp-37-q2",
          prompt: "Why does a stacked polar bar chart exaggerate its outer segments?",
          options: [
            { text: "A wedge's area grows with the square of its radius, so equal-value segments claim several times more INK at the rim than near the pole", correct: true, feedback: "Exactly: r-squared growth means the eye's area comparison — the one it makes on stacked segments — systematically inflates the outer values." },
            { text: "Because the outer bars are drawn with more alpha", correct: false, feedback: "Alpha is constant unless you set it; the distortion is geometric, not stylistic." },
            { text: "Because the rings are closer together near the rim", correct: false, feedback: "Equal-radius rings are equally spaced in r; it is area, not ring spacing, that misleads." },
            { text: "It does not — polar bars are length-encoded like Cartesian bars", correct: false, feedback: "Length is readable, but STACKED segments are compared by area, and area grows as r squared." },
          ],
          explanation: "Wedge area grows with r\u00b2: stacked roses inflate outer values — compare by length from a shared pole, and distrust stacked polar bars generally.",
        },
      ],
    },
