    // ------------------------------------------------------------- mp-35
    {
      slug: "mp-35",
      title: "Heatmaps and Matrix Views",
      minutes: 35,
      summary:
        "A matrix as one picture: pcolormesh with corner grids and the shading rules, ticks pinned to cell centers, annotated cells, diverging colormaps centered on the reference value with TwoSlopeNorm, and ax.spy for where data is missing.",
      kind: "coding",
      objectives: [
        "Draw a value matrix as colored cells with ax.pcolormesh using a corner grid and shading='flat'",
        "Explain the four shading modes (flat, nearest, auto, gouraud) and diagnose the classic dimension error",
        "Place ticks at CELL CENTERS with get_coordinates, and annotate cells with their values in contrasting text",
        "Build an honest diverging heatmap: TwoSlopeNorm centered on the reference value, RdBu-class colormap, colorbar ticks at the norm's knots",
        "Visualize missing-data patterns with ax.spy",
      ],
      why: "Chaya's till system now exports a matrix no chart in the course can touch: orders for every hour of every day of the week — 84 numbers whose whole meaning is in the PATTERN (the lunch ridge, the weekend lift, the quiet Tuesday). A matrix has no x to scatter against and no groups to box-plot; it needs a chart that draws one rectangle per cell and colors it by value — a heatmap. The same question returns across all of analytics: correlation matrices, confusion matrices, calendars, seating charts, genome data. This lesson builds heatmaps on ax.pcolormesh, the cell-based renderer whose every geometric decision (corner grids, cell centers, shading) you will verify by reading back the very coordinates it draws — and it closes with the two disciplines that separate a professional heatmap from a colorful grid: ticks that land on cells, and a diverging palette whose neutral center sits on the data's reference value (Part D's colormap theory, spent where it matters).",
      blocks: [
        {
          kind: "text",
          text: "Here is the week Chaya just lived — orders per hour, 7 a.m. to 7 p.m., Monday to Sunday. Read it as numbers and your eye loses the thread by Thursday:",
        },
        {
          kind: "code",
          title: "The week, as a matrix",
          output: `DEMAND shape : (7, 12)
range        : 13 .. 60 orders
busiest cell : Sat 12:00 with 60
total week   : 2653`,
          code: `import numpy as np

DEMAND = np.array([
    [ 21,  28,  30,  29,  34,  38,  41,  34,  29,  16,  21,  15],
    [ 22,  24,  25,  30,  36,  38,  38,  35,  24,  16,  17,  13],
    [ 16,  23,  26,  27,  31,  40,  42,  34,  25,  22,  19,  14],
    [ 24,  29,  28,  29,  38,  42,  44,  33,  27,  20,  13,  16],
    [ 30,  32,  40,  42,  49,  54,  55,  43,  38,  29,  18,  21],
    [ 31,  39,  39,  45,  53,  57,  60,  51,  42,  30,  28,  24],
    [ 24,  30,  34,  39,  36,  48,  46,  39,  29,  27,  16,  19],
])
print("DEMAND shape :", DEMAND.shape)
print("range        :", DEMAND.min(), "..", DEMAND.max(),
      "orders")
days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
hours = np.arange(7, 19)
i, j = np.unravel_index(DEMAND.argmax(), DEMAND.shape)
print("busiest cell :", days[i], f"{hours[j]:02d}:00",
      "with", DEMAND[i, j])
print("total week   :", DEMAND.sum())`,
        },
        {
          kind: "text",
          text: "Seven rows, twelve columns, 84 values. The natural picture gives each value one rectangle and colors it by size — a **heatmap**. Matplotlib's cell-based renderer for this is `ax.pcolormesh`, and its single most important idea is a distinction you have not needed until now: the difference between the *positions of the cell centers* (where your data lives) and the *positions of the cell corners* (where the drawing geometry lives).",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "Tiles and grout lines",
          text: "Your data are the TILES — twelve values across, seven down, each with a center. pcolormesh draws the GROUT — the grid lines between them. You hand the call the corner coordinates (13 x-columns for 12 tiles) and it fills each tile; hand it the same count as the values and it can only guess what you meant, which is exactly the error coming next.",
        },
        { kind: "heading", text: "pcolormesh and the shading rules" },
        {
          kind: "plotDoc",
          name: "ax.pcolormesh",
          purpose: "Draw a grid of colored quadrilateral cells — the heatmap renderer, one flat rectangle per data value.",
          signature: "ax.pcolormesh(X, Y, C, *, shading=None, cmap=None, norm=None, vmin=None, vmax=None, alpha=None, snap=False, rasterized=False, antialiased=False)",
          purposeDetail:
            "pcolormesh builds a QuadMesh: a fast, vector-outline-able grid of quadrilaterals, one per value in C, colored through the normalizer and colormap. Unlike contour (mp-34), which interpolates and slices, pcolormesh makes no promise between data points — each cell is its own flat color, which is precisely what a matrix view wants: no invented smoothness over categorical axes like days and hours. (Its cousin imshow, the array-display engine with interpolation and pixel semantics, is Part I's subject.)",
          params: [
            { name: "X, Y", type: "array-like", description: "Cell geometry. shading='flat' wants CORNER grids — shapes (n+1, m+1) for C of shape (n, m). shading='nearest' wants CENTER grids — same shape as C — and computes the corners for you.", example: "x_corners, y_corners" },
            { name: "C", type: "array-like (2-D)", required: true, description: "The value matrix: one cell per entry, rows along y, columns along x.", example: "DEMAND" },
            { name: "shading", type: "'flat' | 'nearest' | 'auto' | 'gouraud'", description: "'flat': one color per cell, corners supplied by you. 'nearest': centers supplied, corners derived. 'auto': picks 'nearest' when shapes match, 'flat' when they differ by one. 'gouraud': smooth interpolation between centers (centers supplied) — only for genuinely smooth fields, never for matrices.", example: "shading='flat'" },
            { name: "cmap / norm / vmin / vmax", type: "Colormap / Normalize", description: "Part D's machinery. For signed matrices: a diverging cmap with TwoSlopeNorm(vcenter=reference).", example: "cmap='RdBu_r'" },
            { name: "rasterized", type: "bool", description: "Draw the mesh as pixels inside a vector figure — essential for huge grids saved as PDF/SVG.", example: "rasterized=True" },
          ],
          returns: { type: "QuadMesh", description: "The mesh artist; .get_array() reads the values back, .get_coordinates() the (n+1, m+1, 2) corner grid — the readbacks this lesson's certificates use." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

C = np.arange(12).reshape(3, 4)
xc = np.linspace(0, 4, 5)     # 5 corners for 4 columns
yc = np.linspace(0, 3, 4)     # 4 corners for 3 rows

fig, ax = plt.subplots(figsize=(5, 3.4))
pc = ax.pcolormesh(xc, yc, C, shading="flat")
coords = pc.get_coordinates()
print("corner grid :", coords.shape)
cx = (coords[0, 0, 0] + coords[0, 1, 0]) / 2
cy = (coords[0, 0, 1] + coords[1, 0, 1]) / 2
print("cell [0,0] center :", (cx, cy))
fig.colorbar(pc)`,
          exampleOutput: `AUTOFILL`,
          commonMistakes: [
            { mistake: "Passing center coordinates with shading='flat'.", why: "flat reads X/Y as corners; same-shape arrays are then interpreted as one-corner-short, shifting every cell half a slot and raising the dimension TypeError on exact matches.", fix: "The verified error text: 'Dimensions of C (5, 5) should be one smaller than X(5) and Y(5) while using shading=flat'. Pair flat with corner grids, or just use shading='nearest' with centers." },
            { mistake: "shading='gouraud' on a categorical matrix.", why: "Gouraud smooths between cell centers — inventing values between 'Tue' and 'Wed' that exist nowhere in the data.", fix: "Flat cells for matrices and other categorical grids; gouraud only for genuinely continuous fields sampled densely." },
            { mistake: "Letting ticks sit on cell BOUNDARIES.", why: "Default ticks land on data positions; with corner-grid geometry they fall on the grout lines, labeling nothing.", fix: "Compute centers ((x[:-1] + x[1:]) / 2) and set_xticks/ set_yticks there — the craft block below." },
          ],
          related: [
            { name: "ax.imshow", relation: "The array-display engine (Part I): pixel semantics, interpolation, origin rules — the right tool for images, the heavier one for small matrices." },
            { name: "ax.contourf", relation: "Slices the same field into smooth level bands (mp-34); pcolormesh shows the raw per-cell values with no interpolation." },
            { name: "ax.spy", relation: "The boolean twin: one marker per nonzero cell — this lesson's missing-data view." },
          ],
          applications: [
            "Week-by-hour and calendar demand matrices (this lesson's spine)",
            "Correlation and confusion matrices (the analytics staples)",
            "Any small dense matrix whose pattern IS the message",
          ],
          notes:
            "In 3.8.4, equal-shape X/Y/C with no shading argument resolves to 'nearest' (shading='auto' behavior); pass shading explicitly to make intent readable.",
        },
        {
          kind: "code",
          title: "The classic dimension error, on purpose",
          expectError: "TypeError: Dimensions of C (4, 4) should be one smaller than X(4) and Y(4) while using shading='flat' see help(pcolormesh)",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

C = np.arange(16).reshape(4, 4)
centers = np.linspace(0, 3, 4)

fig, ax = plt.subplots()
# centers (4) passed where flat wants corners (5)
ax.pcolormesh(centers, centers, C, shading="flat")`,
        },
        {
          kind: "text",
          text: "Read that error once, kindly: it is matplotlib telling you the tiles/grout rule — `flat` wants one more corner than you have values, in each dimension. The fix is either to pass corners, or to keep your centers and say `shading=\"nearest\"`, which derives the corners by placing each cell around its center. Both spellings draw the same picture; the corner form is the one that teaches the geometry, so it is the one this lesson uses.",
        },
        {
          kind: "plotDemo",
          title: "The demand heatmap, built the careful way",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

DEMAND = np.array([
    [ 21,  28,  30,  29,  34,  38,  41,  34,  29,  16,  21,  15],
    [ 22,  24,  25,  30,  36,  38,  38,  35,  24,  16,  17,  13],
    [ 16,  23,  26,  27,  31,  40,  42,  34,  25,  22,  19,  14],
    [ 24,  29,  28,  29,  38,  42,  44,  33,  27,  20,  13,  16],
    [ 30,  32,  40,  42,  49,  54,  55,  43,  38,  29,  18,  21],
    [ 31,  39,  39,  45,  53,  57,  60,  51,  42,  30,  28,  24],
    [ 24,  30,  34,  39,  36,  48,  46,  39,  29,  27,  16,  19],
])
days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
hours = np.arange(7, 19)

# corner grids: 13 x-edges for 12 columns, 8 y-edges for 7 rows
xc = np.arange(hours[0] - 0.5, hours[-1] + 1.5, 1)
yc = np.arange(-0.5, 7.5, 1)

fig, ax = plt.subplots(figsize=(7.5, 4.2),
                       layout="constrained")
pc = ax.pcolormesh(xc, yc, DEMAND, shading="flat",
                   cmap="viridis")

# ticks at CELL CENTERS — the craft of the heatmap
ax.set_xticks(hours)
ax.set_yticks(np.arange(7), labels=days)
ax.set_title("orders by day and hour")
fig.colorbar(pc, ax=ax, label="orders")

# verify the geometry: first cell's corners and center
coords = pc.get_coordinates()
print("corner grid shape :", coords.shape)
c00x = (coords[0, 0, 0] + coords[0, 1, 0]) / 2
c00y = (coords[0, 0, 1] + coords[1, 0, 1]) / 2
print("cell [Mon, 07:00] center :",
      (c00x, c00y))
print("first x tick on a center :",
      hours[0] == c00x)`,
          figureNote:
            "The week as one glance: the lunch-and-early-afternoon ridge reads as a bright band from noon to 2 p.m.; the weekend rows (Fri-Sat) lift the whole right half; Tuesday morning is the quietest corner. Ticks sit ON cells (Mon centered on its row, 07 on its column) because they were placed at the computed centers, not at the corner grid's edges.",
          output: `AUTOFILL`,
        },
        {
          kind: "text",
          text: "The certificate prints the corner grid's shape — (8, 13, 2): eight y-edges by thirteen x-edges, the +1 in each dimension that `flat` demands — and proves the first tick lands exactly on the first cell's computed center. Ticks on centers is small craft with a large effect: misaligned ticks are the single most common defect in published heatmaps.",
        },
        { kind: "heading", text: "Annotating the cells" },
        {
          kind: "text",
          text: "Color encodes magnitude, but the reader still has to translate through the colorbar. When the matrix is small (and it usually is — 7 by 12, not 700 by 1200), write the values into the cells and let color carry the pattern while text carries the numbers. This is Part G's `ax.text` doing exactly the job it was built for, with one new discipline: the text color must flip to keep contrast against the cell's fill.",
        },
        {
          kind: "code",
          title: "Numbers in the tiles, contrast-aware",
          output: `AUTOFILL`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

DEMAND = np.array([
    [ 21,  28,  30,  29,  34,  38,  41,  34,  29,  16,  21,  15],
    [ 22,  24,  25,  30,  36,  38,  38,  35,  24,  16,  17,  13],
    [ 16,  23,  26,  27,  31,  40,  42,  34,  25,  22,  19,  14],
    [ 24,  29,  28,  29,  38,  42,  44,  33,  27,  20,  13,  16],
    [ 30,  32,  40,  42,  49,  54,  55,  43,  38,  29,  18,  21],
    [ 31,  39,  39,  45,  53,  57,  60,  51,  42,  30,  28,  24],
    [ 24,  30,  34,  39,  36,  48,  46,  39,  29,  27,  16,  19],
])
days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
hours = np.arange(7, 19)
xc = np.arange(hours[0] - 0.5, hours[-1] + 1.5, 1)
yc = np.arange(-0.5, 7.5, 1)

fig, ax = plt.subplots(figsize=(8.2, 4.6),
                       layout="constrained")
pc = ax.pcolormesh(xc, yc, DEMAND, shading="flat",
                   cmap="viridis")
ax.set_xticks(hours)
ax.set_yticks(np.arange(7), labels=days)
fig.colorbar(pc, ax=ax, label="orders")

thresh = (DEMAND.max() + DEMAND.min()) / 2
for i in range(DEMAND.shape[0]):
    for j in range(DEMAND.shape[1]):
        ax.text(hours[j], i, f"{DEMAND[i, j]}",
                ha="center", va="center", fontsize=7,
                color="white" if DEMAND[i, j] > thresh
                else "#0f172a")
print("cells annotated :",
      DEMAND.size, "texts on axes :",
      len(ax.texts))
print("threshold       :", thresh)`,
        },
        {
          kind: "text",
          text: "The threshold rule flips text color at the matrix's midpoint value, so every number keeps contrast against viridis's dark-to-light run (Part D taught you viridis darkens at low values — white text there, ink text at the pale top). With 84 cells at fontsize 7 the map stays readable; past a few hundred cells, drop the annotation and trust the color.",
        },
        { kind: "heading", text: "Diverging heatmaps: center on the reference" },
        {
          kind: "text",
          text: "Sequential viridis was right for orders — 'more versus less' is a sequential question (Part D's rule). The other staple is the **signed** matrix: correlation, anomaly against baseline, performance against target. There the color rule is stricter: a diverging colormap whose NEUTRAL center sits exactly on the reference value, or the palette lies about where 'normal' is. Part D built the machinery — spend it on the products' correlation matrix:",
        },
        {
          kind: "plotDemo",
          title: "The correlation matrix, centered honestly",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.colors import TwoSlopeNorm

rng = np.random.default_rng(5)
n = 240
durian = rng.normal(50, 9, n)
mango = 0.72 * durian + rng.normal(0, 5, n)
rice = rng.normal(30, 6, n)
tea = -0.58 * durian + rng.normal(0, 7, n)
prods = np.vstack([durian, mango, rice, tea])
labels = ["durian", "mango", "rice", "tea"]
C = np.corrcoef(prods)

fig, ax = plt.subplots(figsize=(5.6, 4.6),
                      layout="constrained")
norm = TwoSlopeNorm(vmin=-1, vcenter=0, vmax=1)
pc = ax.pcolormesh(C, cmap="RdBu_r", norm=norm,
                   shading="nearest")
ax.set_xticks(np.arange(4), labels=labels)
ax.set_yticks(np.arange(4), labels=labels)

for i in range(4):
    for j in range(4):
        ax.text(j, i, f"{C[i, j]:+.2f}",
                ha="center", va="center", fontsize=9,
                color="#0f172a")

cb = fig.colorbar(pc, ax=ax)
cb.set_ticks([-1, -0.5, 0, 0.5, 1])
ax.set_title("product correlations")

print("durian-mango r :",
      round(float(C[0, 1]), 3))
print("durian-tea r   :",
      round(float(C[0, 3]), 3))
print("diagonal all 1 :",
      bool(np.allclose(np.diag(C), 1)))
print("symmetric      :",
      bool(np.allclose(C, C.T)))`,
          figureNote:
            "Blue-minus-red with white pinned to r = 0: durian-mango glows warm (+0.7s), durian-tea cool (negative), rice stays near-white because it correlates with nothing. The white band on the diagonal is the self-correlations at +1 — check it: the colorbar's center tick 0 lands on the color white, and the annotations state exactly what the shade implies.",
          output: `AUTOFILL`,
        },
        {
          kind: "text",
          text: "The certificates are the properties a correlation matrix must have: diagonal exactly 1, matrix symmetric, and the two headline correlations printed as numbers so the picture can be checked against them. The `TwoSlopeNorm(vcenter=0)` is the whole trick — without it, RdBu's neutral point drifts to the data's midpoint (here about +0.15) and every cell would render slightly warmer than it should. This is Part D's 'the center MUST sit on the reference' rule, now spent on real data.",
        },
        {
          kind: "plotViz",
          title: "Choosing the palette family (Part D's explorer, on heatmap duty)",
          mode: "colormap",
          colormapNames: ["viridis", "Blues", "RdBu", "coolwarm", "PiYG", "twilight"],
          caption:
            "The same heatmap decision, revisited in color space: sequential viridis for 'more versus less'; single-hue Blues when only one direction matters and whitespace reads as low; diverging RdBu / coolwarm / PiYG when a center value is meaningful — with the white arm pinned by the norm; cyclic twilight for hour-of-day or direction data whose ends meet. Watch each strip's luminance curve: the diverging maps dip or peak at the center, the tell that the neutral point is encoded.",
        },
        { kind: "heading", text: "Where the data is missing: ax.spy" },
        {
          kind: "text",
          text: "One matrix view answers a question every analyst asks before trusting any matrix: *where are the holes?* `ax.spy(M)` draws one marker per nonzero cell — feed it a boolean mask of missingness and the pattern of your gaps becomes a picture: random scatter (probably fine), blocks (a sensor died), rows (whole days lost).",
        },
        {
          kind: "plotDoc",
          name: "ax.spy",
          purpose: "Plot the sparsity pattern of a 2-D array — one marker at every nonzero cell.",
          signature: "ax.spy(Z, precision=0, marker=None, markersize=None, aspect='equal', origin='upper', **kwargs)",
          purposeDetail:
            "spy answers 'which cells are nonzero?' with the least ink possible: no colormap, no cells, just a marker where something exists. Its native habitat is sparse-matrix structure, but any boolean matrix works — and the most valuable boolean matrix in analytics is the missing-data mask. The x axis is columns, the y axis rows with origin upper, exactly like a matrix on paper.",
          params: [
            { name: "Z", type: "array-like (2-D)", required: true, description: "The matrix; cells where abs(Z) > precision get a marker.", example: "missing_mask" },
            { name: "precision", type: "float", description: "Tolerance for 'nonzero' — 0 (default) marks any exact nonzero; raise it to ignore numerical dust.", example: "precision=1e-9" },
            { name: "marker / markersize", type: "str / float", description: "Glyph and size of each plotted point; give both to switch from the image form to a Line2D whose points you can read back.", example: "marker='s', markersize=5" },
            { name: "aspect", type: "'equal' or float", description: "Cell aspect; 'equal' keeps square cells (the matrix look).", example: "aspect='equal'" },
            { name: "origin", type: "'upper' or 'lower'", description: "Row 0 at the top (matrix convention, default) or the bottom (plot convention).", example: "origin='upper'" },
          ],
          returns: { type: "AxesImage or Line2D", description: "An image by default (whole-grid rendering); with marker and markersize given, a Line2D whose get_xydata() lists the (column, row) of every nonzero — the auditable form." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

# a sensor log with two failure episodes
M = np.zeros((8, 10))
M[2:5, 1] = 1        # one dead column stripe
M[4, 3:6] = 1        # one dead row run
M[6, 6] = 1          # one dropped point
fig, ax = plt.subplots(figsize=(5, 3.6))
sp = ax.spy(M, marker="s", markersize=6)
xy = sp.get_xydata()
print("plotted :", len(xy))
print("first   :", xy[0].tolist(), "(col, row)")
print("nonzeros:", int(M.sum()))`,
          exampleOutput: `AUTOFILL`,
          commonMistakes: [
            { mistake: "Expecting get_offsets() on the default return.", why: "Without marker/markersize, spy returns an AxesImage (a picture of the grid), which has no point list to read.", fix: "Pass marker='s', markersize=6 to get the Line2D form whose get_xydata() is auditable — the spelling this lesson uses." },
            { mistake: "Reading the marker coordinates as (row, col).", why: "Points plot as (x=column, y=row) with origin upper — the transpose of how the matrix is indexed in numpy.", fix: "The readback above proves it: M[2:5, 1] plots at (1, 2), (1, 3), (1, 4)." },
          ],
          related: [
            { name: "ax.pcolormesh", relation: "The full heatmap; spy is its boolean shadow — use spy first to see the holes, then pcolormesh on what remains." },
            { name: "pandas.DataFrame.isna", relation: "The mask builder spy consumes: df.isna().to_numpy() is the missingness matrix." },
          ],
          applications: [
            "Missing-data patterns before any cleaning decision",
            "Sparse-matrix structure (its original purpose)",
            "Presence/absence matrices: which features co-occur, which days had events",
          ],
        },
        {
          kind: "code",
          title: "The till system's bad week",
          output: `AUTOFILL`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(3)
# 14 days x 12 hours of till records; ~12% missing,
# plus a dead sensor 09:00-11:00 on days 9-11
missing = rng.random((14, 12)) < 0.12
missing[9:12, 2:5] = True

fig, ax = plt.subplots(figsize=(6.6, 4.4))
sp = ax.spy(missing, marker="s", markersize=5,
            color="#b45309")
ax.set_xlabel("hour of day (7..18)")
ax.set_ylabel("day (0..13)")
ax.set_title("missing till records")

pts = np.asarray(sp.get_xydata())
print("missing cells :", int(missing.sum()),
      "plotted :", len(pts))
block = missing[9:12, 2:5].sum()
print("sensor block  :", int(block), "of them, days 9-11, 09:00-11:00")
print("scattered rest:", int(missing.sum() - block))`,
        },
        {
          kind: "text",
          text: "The readback splits the missingness into its two causes — a solid block (a sensor that died for three mornings) and a scatter (ordinary network drops) — and the picture shows why that split matters: the block is systematic, so averaging over those hours would quietly invent data, while the scatter is safe to interpolate. One spy call, one cleaning decision.",
        },
        {
          kind: "tryIt",
          title: "Annotate the peak, certify the map",
          task: "Rebuild the demand heatmap (viridis, ticks on centers) and add: one Part-G callout arrow pointing at the busiest cell (Sat noon, 60 orders), and a printed certificate that the tick positions equal the cell centers computed from get_coordinates() — for BOTH axes.",
          hint: "Centers from the corner grid: xcent = (coords[0, :-1, 0] + coords[0, 1:, 0]) / 2 and ycent = (coords[:-1, 0, 1] + coords[1:, 0, 1]) / 2. Compare with ax.get_xticks() / ax.get_yticks() using np.allclose. The callout: ax.annotate(\"peak: 60\", xy=(12, 5), xytext=(40, -30), textcoords=\"offset points\", arrowprops=dict(arrowstyle=\"-|>\")).",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

DEMAND = np.array([
    [ 21,  28,  30,  29,  34,  38,  41,  34,  29,  16,  21,  15],
    [ 22,  24,  25,  30,  36,  38,  38,  35,  24,  16,  17,  13],
    [ 16,  23,  26,  27,  31,  40,  42,  34,  25,  22,  19,  14],
    [ 24,  29,  28,  29,  38,  42,  44,  33,  27,  20,  13,  16],
    [ 30,  32,  40,  42,  49,  54,  55,  43,  38,  29,  18,  21],
    [ 31,  39,  39,  45,  53,  57,  60,  51,  42,  30,  28,  24],
    [ 24,  30,  34,  39,  36,  48,  46,  39,  29,  27,  16,  19],
])
days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
hours = np.arange(7, 19)
xc = np.arange(hours[0] - 0.5, hours[-1] + 1.5, 1)
yc = np.arange(-0.5, 7.5, 1)

fig, ax = plt.subplots(figsize=(7.5, 4.2))
pc = ax.pcolormesh(xc, yc, DEMAND, shading="flat",
                   cmap="viridis")
ax.set_xticks(hours)
ax.set_yticks(np.arange(7), labels=days)

# TODO 1: the peak callout on the busiest cell
# TODO 2: the certificate (ticks == computed centers,
#         both axes)

print("done")`,
        },
      ],
      terms: [
        { term: "corner grid", definition: "The (n+1) x (m+1) edge coordinates pcolormesh's flat shading consumes — the grout lines between the n x m value cells." },
        { term: "shading", definition: "How pcolormesh interprets your coordinates: 'flat' takes corners, 'nearest' takes centers and derives corners, 'gouraud' smooths — never for categorical matrices." },
        { term: "cell center", definition: "The midpoint of a cell's corners — where ticks, annotations and any per-cell geometry belong." },
        { term: "diverging heatmap", definition: "A signed matrix drawn with a two-arm colormap whose neutral center is pinned to the reference value by TwoSlopeNorm(vcenter=...)." },
        { term: "missingness pattern", definition: "The boolean mask of absent observations, drawn with ax.spy to judge whether gaps are scattered (safe) or systematic (a decision)." },
      ],
      mistakes: [
        { mistake: "Default ticks on a corner-grid heatmap.", why: "Ticks land on the grout lines between cells — every label ambiguously straddles two cells.", fix: "Compute centers from get_coordinates() (or (edges[:-1] + edges[1:]) / 2) and set the ticks there; certify with np.allclose(ticks, centers)." },
        { mistake: "A diverging colormap without pinning its center.", why: "The neutral point drifts to the data's midpoint; on a mostly-positive matrix everything renders warm and 'above average' becomes invisible.", fix: "TwoSlopeNorm(vmin, vcenter=reference, vmax) with the reference written into the colorbar label — Part D's rule, enforced here on real data." },
        { mistake: "Annotating a big matrix.", why: "Past a few hundred cells the numbers become texture — ink that carries no readable information.", fix: "Annotate when the matrix is small enough to read (or annotate only the extremes, Part G's rule); otherwise let color and colorbar do their jobs." },
      ],
      takeaways: [
        "pcolormesh is the cell renderer: corner grids with shading='flat', centers with 'nearest'; one flat color per value, no invented smoothness.",
        "Ticks belong at cell centers — compute them from the corner grid and certify the placement; it is the most common published-heatmap defect.",
        "Sequential palettes for 'more versus less'; diverging palettes ONLY with the neutral center pinned to the reference value via TwoSlopeNorm.",
        "Annotate small matrices with contrast-aware text (flip color at the midpoint value); annotate extremes, not everything, as size grows.",
        "ax.spy on the missingness mask turns data cleaning into a visual decision: scattered gaps interpolate, block gaps mean a broken sensor.",
      ],
      quiz: [
        {
          id: "mp-35-q1",
          prompt: "ax.pcolormesh(x, y, C, shading='flat') raises 'Dimensions of C (5, 5) should be one smaller than X(5) and Y(5)'. What did you pass?",
          options: [
            { text: "Center coordinates (or the values' own positions) where flat wants CORNER grids — one more edge than values in each dimension", correct: true, feedback: "The tiles-and-grout rule: 5 values need 6 edges. Either supply corners or switch to shading='nearest', which derives them." },
            { text: "A matrix with the wrong number of rows for the y corners", correct: false, feedback: "The error names the C/X/Y shape relationship; with X at 5 and C at 5x5 the mismatch is centers-as-corners, not row count." },
            { text: "A list where an array is required", correct: false, feedback: "Lists are accepted array-likes; the failure is dimensional, not type-based." },
            { text: "shading='flat' is removed in 3.8.4", correct: false, feedback: "flat is alive and the canonical spelling with corner grids — the error is teaching you the geometry, not deprecating the mode." },
          ],
          explanation: "flat reads X and Y as corner coordinates; the (n+1, m+1) rule is the whole contract, and the error message states it exactly.",
        },
        {
          id: "mp-35-q2",
          prompt: "Why does a correlation heatmap need TwoSlopeNorm(vcenter=0) rather than plain vmin/vmax scaling with RdBu?",
          options: [
            { text: "Without it the colormap's neutral white lands at the data's midpoint rather than at r = 0, so every cell renders warmer or cooler than the correlation it encodes", correct: true, feedback: "The palette's center is a claim about the data's reference point; the norm is what pins that claim to zero." },
            { text: "RdBu refuses to run without a norm", correct: false, feedback: "Any colormap runs with default linear scaling — it just centers on the data midpoint, which is the silent lie." },
            { text: "TwoSlopeNorm makes the cells square", correct: false, feedback: "Cell shape is geometry (the corner grid), untouched by the norm." },
            { text: "It speeds up rendering for large matrices", correct: false, feedback: "Performance is not in play at these sizes; honesty is." },
          ],
          explanation: "Diverging palettes encode deviation FROM a reference; the norm's vcenter is where 'no deviation' lives — for correlations, exactly zero.",
        },
      ],
    },
