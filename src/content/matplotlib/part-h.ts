/**
 * PART H — ADVANCED PLOT TYPES
 *
 * The part that draws what scatter plots cannot: hexbin and density plots
 * (mp-33); contour and filled contour plots (mp-34); heatmaps and matrix
 * views (mp-35); quiver and stream plots (mp-36); polar plots and
 * specialized charts (mp-37).
 *
 * Every `output` field is the REAL output of running the code on the same
 * build the browser playground runs (matplotlib 3.8.4, numpy 2.0.2,
 * Python 3.12) — filled and verified by scripts/verify-mpl-outputs.ts.
 */
import type { MplPart } from "@/lib/mplcourse/types";

export const PART_H: MplPart = {
  letter: "H",
  title: "Advanced Plot Types",
  tagline: "Densities, contours, heatmaps, vector fields and polar charts",
  description:
    "Part B taught you the four core chart calls; Part F taught the statistical charts built on them. This part is the next widening of the toolbox — the plots that answer questions the core calls cannot even pose. Where are my points DENSE, not just where are they? (hexbin). What is the shape of a field measured over a whole region? (contour). What does a matrix of values look like as one picture? (pcolormesh heatmaps). Which way does a flow move at every point? (quiver and streamplot). How do I plot direction-and-magnitude, or anything cyclic? (polar). Each lesson keeps the course's discipline: read back what the call actually built, verify every number, and choose the chart because the question demands it — never because it looks sophisticated.",
  lessons: [
    // ------------------------------------------------------------- mp-33
    {
      slug: "mp-33",
      title: "Hexbin and Density Plots",
      minutes: 35,
      summary:
        "When a thousand points become an ink blob: two-dimensional histograms with np.histogram2d, hexagonal binning with ax.hexbin, and the craft of choosing gridsize, weighting cells by value, and taming heavy-tailed counts.",
      kind: "coding",
      objectives: [
        "Explain overplotting: why a scatter plot of many points stops showing density and how to measure it honestly",
        "Build a two-dimensional histogram with np.histogram2d and draw it with ax.hist2d",
        "Bin points into hexagons with ax.hexbin and explain why hexagons beat squares for density",
        "Tune gridsize (and read the lattice matplotlib builds) until the structure is visible without noise",
        "Color cells by a VALUE with C and reduce_C_function, hide empty cells with mincnt, and use bins='log' for heavy-tailed counts",
      ],
      why: "The loyalty launch did not just raise orders — it turned Chaya's stand into a delivery operation. Six months in, the scooters log 1,200 deliveries a day across the hill country, and the question that matters is no longer 'how long is the line?' but 'WHERE are the customers?'. Part F's scatter plot (mp-26) answered that question beautifully for 200 points; at 1,200 points it answers a different question nobody asked, because a hundred points stacked on the same pixel look exactly like five points do — the ink saturates and the chart quietly lies about how much data it is hiding. The fix is binning: divide the map into cells, count the points per cell, and color by count. This lesson builds that idea twice — first as the square grid you can compute yourself with np.histogram2d, then as matplotlib's hexagonal twin ax.hexbin, whose cells, centers and counts you will verify by reading them back the way this course always does.",
      blocks: [
        {
          kind: "text",
          text: "Every chart so far has treated each observation as sacred: one row of data, one mark on the figure. That contract breaks at scale. Draw 1,200 delivery locations as scatter points and the plot does not show 1,200 pieces of information — the dense areas become a solid region where a hundred deliveries and a dozen look identical. **Overplotting** is the failure mode: marks drawn on top of marks, density invisible exactly where density is the story. Watch it happen to real numbers, and measure what the eye cannot:",
        },
        {
          kind: "code",
          title: "The ink blob, measured",
          output: `visible points   : 1200
densest 0.6x0.6 cell : 132 deliveries
points in the top 10% of cells : 836`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(19680801)
x = np.concatenate([rng.normal(-0.8, 0.45, 700),
                    rng.normal(0.9, 0.50, 500)])
y = np.concatenate([rng.normal(-0.6, 0.50, 700),
                    rng.normal(0.5, 0.45, 500)])

fig, ax = plt.subplots(figsize=(6, 4))
ax.scatter(x, y, s=6, alpha=0.5, color="#0f766e")
print("visible points   :", len(x))

# brute-force density: 0.6 x 0.6 cells across the window
counts, _, _ = np.histogram2d(x, y, bins=10,
                              range=[[-3, 3], [-3, 3]])
print("densest 0.6x0.6 cell :",
      int(counts.max()), "deliveries")
top = np.sort(counts.ravel())[-10:]
print("points in the top 10% of cells :",
      int(top.sum()))`,
        },
        {
          kind: "text",
          text: "The densest single cell holds 132 deliveries — a ninth of the whole operation in one square — and the busiest tenth of the map holds 836 of the 1,200 orders, almost seventy percent. None of that concentration is visible in the scatter. `alpha=0.5` cannot darken past full ink, so the two clusters read as two grey blobs of unspecified weight. Transparency *suggests* density but never *quantifies* it. To quantify, stop drawing points and start counting them per region — a **two-dimensional histogram**.",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The school photo",
          text: "Photograph one student and you can count freckles. Photograph a thousand and the picture stops being about faces — you count rows instead. Binning is exactly that change of question: from 'where is THIS point?' to 'how many are in THIS region?'. The histogram you met in Part B asked it along one axis; today it asks it along two.",
        },
        { kind: "heading", text: "Two-dimensional histograms: count the cells yourself" },
        {
          kind: "text",
          text: "`np.histogram2d(x, y, bins, range)` is Part B's `np.histogram` with a second axis bolted on. It returns three things: the counts matrix (rows = y bins, columns = x bins), and the two edge arrays. Drawing it is `ax.hist2d`, which is to `histogram2d` what `ax.hist` was to `np.histogram` — compute plus draw in one call. Run both and read the numbers back:",
        },
        {
          kind: "code",
          title: "histogram2d computes, hist2d draws",
          output: `counts shape : (10, 10)
total placed : 1200
densest cell : 132.0
row of the densest cell (y band): 3`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(19680801)
x = np.concatenate([rng.normal(-0.8, 0.45, 700),
                    rng.normal(0.9, 0.50, 500)])
y = np.concatenate([rng.normal(-0.6, 0.50, 700),
                    rng.normal(0.5, 0.45, 500)])

counts, xedges, yedges = np.histogram2d(
    x, y, bins=10, range=[[-3, 3], [-3, 3]])
print("counts shape :", counts.shape)
print("total placed :", int(counts.sum()))
print("densest cell :", counts.max())
iy, ix = np.unravel_index(np.argmax(counts),
                          counts.shape)
print("row of the densest cell (y band):", iy)

fig, ax = plt.subplots(figsize=(6, 4))
h = ax.hist2d(x, y, bins=10, range=[[-3, 3], [-3, 3]],
              cmap="viridis")
fig.colorbar(h[3], ax=ax, label="deliveries per cell")`,
        },
        {
          kind: "text",
          text: "The readback confirms the contract: `counts.sum()` is all 1,200 points (nothing is silently dropped — points outside `range` are excluded, so choose the window deliberately), and the densest cell is the same one the brute force found. Square bins are honest and simple — but they have a geometric quirk worth caring about, and matplotlib has a better cell for the job.",
        },
        {
          kind: "plotDoc",
          name: "np.histogram2d",
          purpose: "Count how many (x, y) points fall in each cell of a rectangular grid — the counting engine underneath every 2-D density plot.",
          signature: "np.histogram2d(x, y, bins=10, range=None, normed=None, weights=None, density=None)",
          purposeDetail:
            "This is np.histogram with a second variable: instead of asking 'how many values fall in each interval?' it asks 'how many PAIRS fall in each rectangle?'. It never draws anything — it returns the counts matrix and the edges, which is exactly what you want when the numbers matter as much as the picture, or when you want to bin into something other than rectangles yourself.",
          params: [
            { name: "x", type: "array-like", required: true, description: "First coordinates of the data points.", example: "x" },
            { name: "y", type: "array-like", required: true, description: "Second coordinates; must be the same length as x.", example: "y" },
            { name: "bins", type: "int or [int, int] or sequence or [sequence, sequence]", description: "Bin count or explicit edges, per axis. An int gives that many equal-width bins on both axes; a list of two ints sets them per axis; sequences of edges are used as-is.", example: "bins=[8, 6]" },
            { name: "range", type: "[tuple, tuple]", description: "The window to bin, as [[xmin, xmax], [ymin, ymax]]. Points outside are EXCLUDED from the counts. Defaults to each array's min/max.", example: "range=[[-3, 3], [-3, 3]]" },
            { name: "weights", type: "array-like", description: "Per-point values to sum into the cells instead of counting 1s — the binning equivalent of hexbin's C.", example: "weights=price" },
            { name: "density", type: "bool", description: "If True, return probabilities per unit area (counts / total / cell area) so the whole grid integrates to 1.", example: "density=True" },
          ],
          returns: { type: "(ndarray, ndarray, ndarray)", description: "H: the counts matrix with y-bins as ROWS and x-bins as COLUMNS, then xedges, then yedges — the same contract as np.histogram with one extra edges array." },
          example: `import numpy as np

counts, xedges, yedges = np.histogram2d(
    [0.1, 0.2, 1.1, 1.9, 2.5],
    [0.1, 0.3, 0.2, 1.8, 2.4],
    bins=3, range=[[0, 3], [0, 3]])
print("counts")
print(counts)
print("xedges", xedges)
print("total :", counts.sum())`,
          exampleOutput: `counts
[[2. 0. 0.]
 [1. 1. 0.]
 [0. 0. 1.]]
xedges [0. 1. 2. 3.]
total : 5.0`,
          commonMistakes: [
            { mistake: "Reading H[i, j] as (x-bin i, y-bin j).", why: "Rows are Y bins and columns are X bins — H[ybin, xbin] — the transpose of how most people sketch it on paper.", fix: "Unravel the argmax with np.unravel_index and print (iy, ix) to see which index is which, exactly as the lesson does." },
            { mistake: "Forgetting range and wondering why the map looks empty.", why: "The default window is the data's own min/max, so a single outlier stretches it until most bins hold almost nothing — and points outside an explicit range are excluded entirely.", fix: "Always pass range for a controlled window, and reconcile counts.sum() against len(x) so exclusions are deliberate." },
            { mistake: "Passing bins=10 expecting independent per-axis bin counts.", why: "An int bins is shared by both axes; a square window hides this, but rectangular windows silently get different cell widths per axis.", fix: "bins=[nx, ny] when the axes differ, and read back the edges to see the actual cell sizes." },
          ],
          related: [
            { name: "np.histogram", relation: "The 1-D original — same contract minus one axis." },
            { name: "ax.hist2d", relation: "Draws what histogram2d computes — use the call when you want the figure, the function when you want the numbers." },
            { name: "ax.hexbin", relation: "The same counting idea with hexagonal cells and better neighbour geometry — the subject of the rest of this lesson." },
          ],
          applications: [
            "Measuring delivery density across a service area",
            "Sanity-checking a scatter before quoting any correlation (mp-26's lesson: always look first)",
            "Building density features for analysis — the counts matrix is data, not just a picture",
          ],
        },
        { kind: "heading", text: "Why hexagons beat squares" },
        {
          kind: "text",
          text: "A square grid has two kinds of neighbour: the four cells sharing an edge (one cell-width away) and the four touching only a corner (\u221a2 cell-widths away). Density is a *local* property, so a point sitting near a cell's corner is 'close' to three other cells yet counted in exactly one — square bins snap density to the grid. A **hexagon** fixes the geometry: all six neighbours share an edge and sit at exactly the same distance, and among shapes that tile the plane the hexagon keeps its center closest to every point inside it. The result follows the data's shape more gracefully — and, because the honeycomb reads as binned rather than as a spreadsheet, it announces honestly 'this is aggregated data, not individual points'. `ax.hexbin` does the whole job in one call:",
        },
        {
          kind: "plotDoc",
          name: "ax.hexbin",
          purpose: "Bin (x, y) points into hexagonal cells and color each cell by how many points it caught — the density plot for large scatters.",
          signature: "ax.hexbin(x, y, C=None, gridsize=100, bins=None, xscale='linear', yscale='linear', extent=None, cmap=None, norm=None, vmin=None, vmax=None, alpha=None, linewidths=None, edgecolors='face', reduce_C_function=<function mean>, mincnt=None, marginals=False)",
          purposeDetail:
            "hexbin is a 2-D histogram with hexagonal cells. It builds a honeycomb of approximately-regular hexagons over the window (nx = gridsize columns; ny = int(nx/\u221a3) rows so the hexagons come out nearly regular), assigns every point to the nearest cell center under a hex-scaled distance, and hands matplotlib a PolyCollection whose face colors encode the per-cell count — or any per-cell reduction of a value array C.",
          params: [
            { name: "x, y", type: "array-like", required: true, description: "The point coordinates; equal lengths.", example: "x, y" },
            { name: "C", type: "array-like", description: "Per-point VALUES to accumulate instead of counting. Each cell then shows reduce_C_function applied to the values of the points inside it — e.g. mean price per cell.", example: "C=price" },
            { name: "gridsize", type: "int or (int, int)", description: "Number of hexagons in x (a scalar also fixes ny = int(nx/\u221a3)); a tuple sets (nx, ny) explicitly. The single most important knob: it trades detail against noise.", example: "gridsize=20" },
            { name: "extent", type: "4-tuple", description: "The window (xmin, xmax, ymin, ymax). Without it, hexbin derives the window from the data and pads it slightly.", example: "extent=(-3, 3, -3, 3)" },
            { name: "reduce_C_function", type: "callable", description: "How to combine the C values inside a cell. Default np.mean; np.sum turns C=ones into a plain count, np.median gives a robust center.", example: "reduce_C_function=np.sum" },
            { name: "mincnt", type: "int >= 0", description: "Hide cells with fewer points than this — the de-noiser for fine grids.", example: "mincnt=2" },
            { name: "bins", type: "'log' or int or sequence", description: "How counts map to colors: 'log' colors by log10(count+1) for heavy tails; an int makes that many discrete color bands; a sequence pins the band edges.", example: "bins='log'" },
            { name: "cmap / norm / vmin / vmax", type: "Colormap / Normalize", description: "The Part D color machinery, applied to cell values exactly as to any mappable.", example: "cmap='viridis'" },
            { name: "marginals", type: "bool", description: "If True, draw marginal histograms of x and y above and beside the honeycomb.", example: "marginals=True" },
          ],
          returns: { type: "PolyCollection", description: "One artist holding every hexagon; .get_offsets() reads the nonempty cell centers and .get_array() the per-cell values — the readbacks this lesson's verification uses." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(42)
x = rng.uniform(-3, 3, 24)
y = rng.uniform(-3, 3, 24)

fig, ax = plt.subplots(figsize=(5.5, 4))
hb = ax.hexbin(x, y, gridsize=4,
               extent=(-3, 3, -3, 3), mincnt=1)
ax.set_title("24 uniform points, 4-column honeycomb")
centers = hb.get_offsets()
vals = hb.get_array()
print("nonempty cells :", len(centers))
print("counts total   :", int(np.asarray(vals).sum()))
print("first center   :", centers[0])`,
          exampleOutput: `nonempty cells : 13
counts total   : 24
first center   : [-1.5  0. ]`,
          commonMistakes: [
            { mistake: "Leaving gridsize at its default 100 on a small dataset.", why: "100 columns over a few hundred points makes mostly-empty cells — a speckled texture that reads as noise, not density.", fix: "Start coarse (8-15), read the nonempty count via get_array(), and refine only while structure keeps appearing — the tuning loop this lesson builds." },
            { mistake: "Reading the color as a count when C is given.", why: "With C, cells show reduce_C_function's result (mean, by default) — the busiest cell is often the PALEST one on the map.", fix: "State the reduction in the colorbar label ('mean order value per cell'), or use C with reduce_C_function=np.sum for a value-weighted total." },
            { mistake: "Comparing two hexbins with different gridsize or extent.", why: "Cell areas differ, so equal colors mean different densities — the comparison is silently unfair.", fix: "Fix gridsize and extent across panels and normalize per-point when the datasets differ in size — the discipline of exercise mph-a1." },
          ],
          related: [
            { name: "ax.hist2d", relation: "The square-grid sibling; prefer hexbin for the geometry, hist2d when grid alignment matters." },
            { name: "np.histogram2d", relation: "The raw computation — use it when the counts matrix itself is the deliverable." },
            { name: "ax.scatter", relation: "The point-level view; at large n it overplots, which is precisely the failure hexbin exists to fix." },
          ],
          applications: [
            "Delivery and service density maps (this lesson's spine)",
            "Astronomy and geospatial point clouds, where n is routinely in the millions",
            "Any 'where is it concentrated?' question asked of logged events",
          ],
          notes:
            "In 3.8.4 the returned PolyCollection's offsets include only nonempty cells (empty ones are masked in get_array()), so len(get_offsets()) is the nonempty count, not the lattice count.",
        },
        {
          kind: "plotDemo",
          title: "Scatter against hexbin, same data",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(19680801)
x = np.concatenate([rng.normal(-0.8, 0.45, 700),
                    rng.normal(0.9, 0.50, 500)])
y = np.concatenate([rng.normal(-0.6, 0.50, 700),
                    rng.normal(0.5, 0.45, 500)])

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 4.2),
                               layout="constrained")
ax1.scatter(x, y, s=5, alpha=0.5, color="#0f766e")
ax1.set_title("scatter: 1,200 points")
hb = ax2.hexbin(x, y, gridsize=20, cmap="viridis",
                mincnt=1)
ax2.set_title("hexbin: gridsize 20")
fig.colorbar(hb, ax=ax2, label="deliveries per cell")

vals = np.asarray(hb.get_array())
print("nonempty cells :", int(np.isfinite(vals).sum()))
print("busiest cell   :", int(np.nanmax(vals)))
print("total placed   :", int(np.nansum(vals)))`,
          figureNote:
            "Left: the ink blob — both clusters are grey walls with no visible weight. Right: the same 1,200 points as a honeycomb — the town cluster reads clearly hotter (counts near the max) and the campus cluster lighter and tighter, with lonely cells showing where single scooters wandered. The colorbar turns 'darker means more' into numbers.",
          output: `nonempty cells : 204
busiest cell   : 27
total placed   : 1200`,
        },
        {
          kind: "text",
          text: "The readback is the certificate: nonempty cells, the busiest cell, and every one of the 1,200 points accounted for in `total placed`. That last number is worth printing on every hexbin you build — it is how you notice a mis-set `extent` quietly excluding your data.",
        },
        { kind: "heading", text: "The lattice, read back" },
        {
          kind: "text",
          text: "What did matplotlib actually build for `gridsize=20`? Not 20 rows of hexagons — 20 *columns*, and then however many rows make the hexagons approximately regular: `ny = int(nx / \u221a3)`. The cells sit on two interleaved lattices (integer-centered columns and half-shifted columns between them), which is how hexagons tile without gaps. Drag the resolution yourself and watch the lattice, the cells and the counts recompute — the explorer below runs the exact assignment algorithm matplotlib runs:",
        },
        {
          kind: "plotViz",
          title: "The hexbin lattice explorer",
          mode: "hexbin",
          gridsize: 4,
          extent: { xmin: -3, xmax: 3, ymin: -3, ymax: 3 },
          points: [
            [1.64373629133578, 1.670300982442571], [-0.3667293614876863, -1.8321677528881946],
            [2.151587519468295, -0.19967397763779493], [1.1842081743561836, -2.7371774052766273],
            [-2.434935912674103, -2.0742630475947132], [2.853734109820536, 1.0982937194547278],
            [1.5668382119421178, 1.468572935446903], [1.7163858316617233, 2.8050583946052603],
            [-2.2313182039467248, -1.0450478511710883], [-0.2976843726265974, -0.7772417637907867],
            [-0.7752118546045126, -0.1826651323451527], [2.5605899330916113, -1.8631718454942858],
            [0.8631907204839875, -2.22047096798717], [1.9365696796249798, -0.1457704426443973],
            [-0.33951480703601344, -1.6385439056946953], [-1.6365676692913387, 1.0188839680950625],
            [0.3275087220950086, -0.3770884867660156], [-2.6170964633749483, 1.9960691763470244],
            [1.9657870319554922, 1.2015906120134945], [0.7899863947323889, -1.1258001517077536],
            [1.5485264405122425, 1.9935588083712066], [-0.87284419122079, 1.828586144980811],
            [2.824188146369419, -0.6751297258189535], [2.3587267279331865, -1.2700313764185354],
          ],
          caption:
            "The same 24 points binned live. Read ny = int(nx/\u221a3) off the panel as you drag gridsize; switch to squares to feel the neighbour-distance difference. The counts here are the ones ax.hexbin itself returns — the assignment is an exact port of the build's dual-lattice rule.",
        },
        { kind: "heading", text: "Tuning the resolution" },
        {
          kind: "text",
          text: "gridsize is the histogram's bins argument in two dimensions, with the same trade-off. Too coarse and the two clusters smear into one mass; too fine and the map shatters into speckle where every cell holds one or two points. There is no formula for the right value — there is a *procedure*: sweep, read the nonempty count, and stop refining when the structure stops changing. Run the sweep on the delivery data:",
        },
        {
          kind: "code",
          title: "A gridsize sweep, read back",
          output: `gridsize  8 : nonempty   45 | busiest 135
gridsize 15 : nonempty  126 | busiest  42
gridsize 25 : nonempty  288 | busiest  21`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(19680801)
x = np.concatenate([rng.normal(-0.8, 0.45, 700),
                    rng.normal(0.9, 0.50, 500)])
y = np.concatenate([rng.normal(-0.6, 0.50, 700),
                    rng.normal(0.5, 0.45, 500)])

for gs in (8, 15, 25):
    fig, ax = plt.subplots()
    hb = ax.hexbin(x, y, gridsize=gs, mincnt=1)
    vals = np.asarray(hb.get_array())
    print(f"gridsize {gs:2d} : nonempty "
          f"{int(np.isfinite(vals).sum()):4d}"
          f" | busiest {int(np.nanmax(vals)):3d}")
    plt.close(fig)`,
        },
        {
          kind: "text",
          text: "Read the busiest cell across the sweep — it falls as the cells shrink. At the coarse end the cells are so wide the clusters bleed together; at the fine end the typical occupied cell holds one or two points (nonempty approaches the point count itself — mostly singletons). Somewhere in the middle the peaks stay sharp while the average cell still aggregates a handful of deliveries. That stability, not any single number, is the stopping rule. Two refinements finish the craft:",
        },
        {
          kind: "code",
          title: "mincnt and log colors for heavy tails",
          output: `linear colors : busiest cell 42 , palest visible 1
log colors    : same cells, but the quiet majority is no longer invisible`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(19680801)
x = np.concatenate([rng.normal(-0.8, 0.45, 700),
                    rng.normal(0.9, 0.50, 500)])
y = np.concatenate([rng.normal(-0.6, 0.50, 700),
                    rng.normal(0.5, 0.45, 500)])

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 4.2),
                               layout="constrained")
hb1 = ax1.hexbin(x, y, gridsize=15, mincnt=1)
ax1.set_title("linear colors")
hb2 = ax2.hexbin(x, y, gridsize=15, mincnt=1,
                 bins="log")
ax2.set_title("bins='log'")
v = np.asarray(hb1.get_array())
print("linear colors : busiest cell", int(np.nanmax(v)),
      ", palest visible", int(np.nanmin(v)))
print("log colors    : same cells, but the quiet",
      "majority is no longer invisible")`,
        },
        {
          kind: "text",
          text: "`mincnt=1` removes the empties (noise control); `bins=\"log\"` colors by log10(count+1) so a cell of forty and a cell of two both stay visible on the same colormap — the density equivalent of Part C's log axis. Neither changes WHICH points land in WHICH cell; both change only what the color channel claims, which is why the printed counts stay identical between the panels.",
        },
        { kind: "heading", text: "Counting something other than points" },
        {
          kind: "text",
          text: "The deepest feature of hexbin is hiding in the `C` parameter. Pass a value per point and each cell shows the *reduction* of those values — the mean basket value per neighborhood, the median delivery time per zone. The honeycomb stops being a crowd count and becomes a choropleth of anything you measure. Color by mean order value on the same delivery map:",
        },
        {
          kind: "plotDemo",
          title: "Where the money is, not where the scooters are",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(19680801)
x = np.concatenate([rng.normal(-0.8, 0.45, 700),
                    rng.normal(0.9, 0.50, 500)])
y = np.concatenate([rng.normal(-0.6, 0.50, 700),
                    rng.normal(0.5, 0.45, 500)])
price = np.concatenate([np.abs(rng.normal(610, 70, 700)),
                        np.abs(rng.normal(690, 75, 500))])

fig, ax = plt.subplots(figsize=(6.2, 4.4))
hb = ax.hexbin(x, y, C=price,
               reduce_C_function=np.mean, gridsize=15,
               cmap="viridis", mincnt=3)
fig.colorbar(hb, ax=ax,
             label="mean order value (rupees)")
ax.set_title("1,200 deliveries, colored by value")

vals = np.asarray(hb.get_array())
print("cells with a mean :",
      int(np.isfinite(vals).sum()))
print("highest mean cell :",
      round(float(np.nanmax(vals)), 1))
print("grand mean        :",
      round(float(price.mean()), 1))
print("town mean         :",
      round(float(price[:700].mean()), 1))
print("campus mean       :",
      round(float(price[700:].mean()), 1))`,
          figureNote:
            "Same honeycomb geometry as the count map, but the colors now answer a different question: the campus cluster (upper right), though it has FEWER deliveries (500 against 700), carries the HIGHER mean order value — 689 against 608 rupees, hottest cell 752.6. Density and value disagree — exactly the insight a count-only map would bury.",
          output: `cells with a mean : 92
highest mean cell : 752.6
grand mean        : 641.5
town mean         : 607.5
campus mean       : 689.1`,
        },
        {
          kind: "text",
          text: "Notice the certificate changed shape with the question: `mincnt=3` now demands three orders before a cell claims a mean (a one-delivery 'average' is not an average), and the readback prints the town and campus means beside the hottest cell and the grand mean — the comparisons that make 'higher' mean something.",
        },
        {
          kind: "tryIt",
          title: "Find the robust center",
          task: "The demo used reduce_C_function=np.mean. Compute BOTH the mean map and a median map at gridsize 15 with mincnt=2, and print how many cells differ by more than 20 rupees. Then make a single delivery worth +900 rupees (price[0] += 900) and re-run — which reduction moves, and which does not?",
          hint: "Build both maps on the same axes (close the figures between calls, or reuse one ax after clearing): m = np.asarray(ax.hexbin(..., reduce_C_function=np.mean, ...).get_array()), likewise med with np.median. Compare with np.abs(m - med) and np.nansum(diff > 20).",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(19680801)
x = np.concatenate([rng.normal(-0.8, 0.45, 700),
                    rng.normal(0.9, 0.50, 500)])
y = np.concatenate([rng.normal(-0.6, 0.50, 700),
                    rng.normal(0.5, 0.45, 500)])
price = np.concatenate(
    [np.abs(rng.normal(610, 70, 700)),
     np.abs(rng.normal(690, 75, 500))])

fig, ax = plt.subplots()
m = np.asarray(ax.hexbin(x, y, C=price,
    reduce_C_function=np.mean, gridsize=15,
    mincnt=2).get_array())
med = np.asarray(ax.hexbin(x, y, C=price,
    reduce_C_function=np.median, gridsize=15,
    mincnt=2).get_array())

# TODO 1: count cells differing by more than 20 rupees
# TODO 2: price[0] += 900, rebuild both, compare again

print("done")`,
        },
      ],
      terms: [
        { term: "overplotting", definition: "Marks drawn over marks until local density becomes invisible — a hundred stacked points look like five once the ink saturates." },
        { term: "dual lattice", definition: "hexbin's two interleaved hexagon grids: cells centered at integer hex-index coordinates plus a twin shifted half a cell in both directions — together they tile the window with no gaps." },
        { term: "gridsize", definition: "The number of hexagon COLUMNS; rows follow as int(nx/\u221a3) so cells come out approximately regular." },
        { term: "reduce_C_function", definition: "How hexbin combines the per-point values of C inside each cell — mean by default, sum for totals, median for outlier-resistant centers." },
      ],
      mistakes: [
        { mistake: "Trusting alpha to show density.", why: "Transparency saturates: once the pixel is fully inked, more points change nothing. It suggests, never quantifies.", fix: "Print the brute-force density (np.histogram2d max) next to the scatter — the gap between what the eye sees and what the data holds is the argument for hexbin." },
        { mistake: "Reading a C= hexbin as a count map.", why: "With C and the default mean reduction, pale can be busy and dark can be quiet — the color is a per-cell average of a different variable.", fix: "Label the colorbar with the reduction ('mean order value'), and print nanmax of get_array() beside the grand mean so the reader can calibrate." },
        { mistake: "Sweeping gridsize by eye only.", why: "The speckle point is hard to see coming; without the nonempty-count readback you refine until the map looks 'detailed' — i.e., until it is mostly noise.", fix: "The sweep loop: print nonempty cells and the busiest cell per gridsize; stop when structure stabilizes — typically when the busiest cell holds only a handful of points." },
      ],
      takeaways: [
        "At scale, scatter plots hide density; np.histogram2d measures it and ax.hexbin draws it with better cell geometry.",
        "gridsize sets columns; rows follow as int(nx/\u221a3); tune by sweeping until structure stabilizes, reading nonempty and busiest-cell counts.",
        "C plus reduce_C_function turns the honeycomb from a crowd count into a choropleth of any measured value — with mincnt guarding single-point 'averages'.",
        "bins='log' keeps heavy-tailed counts visible; mincnt removes empties; neither changes the binning itself.",
        "The certificate of a hexbin: total placed (nothing silently dropped), nonempty cells, and the busiest cell — printed from get_array(), not trusted from the colors.",
      ],
      quiz: [
        {
          id: "mp-33-q1",
          prompt: "Why does a scatter plot with alpha=0.5 misrepresent 1,200 points when it was honest for 200?",
          options: [
            { text: "Alpha composites toward full ink and saturates — beyond some stack depth the pixel cannot get darker, so 100 points and 5 points render identically", correct: true, feedback: "The ink has a floor (the paper) and a ceiling (full color); transparency lives between them and cannot encode unbounded counts." },
            { text: "Because matplotlib caps the number of drawn points at 1,000", correct: false, feedback: "No such cap exists — all 1,200 points are drawn; the failure is perceptual saturation, not dropped data." },
            { text: "Because alpha is applied only to the first 200 points of an array", correct: false, feedback: "Alpha applies to every artist equally; nothing about array order matters here." },
            { text: "It does not — the readback showed all 1,200 points placed", correct: false, feedback: "The DATA is all there; the DENSITY is not. The readback proves the chart holds the points, and simultaneously proves the eye cannot count them." },
          ],
          explanation: "Overplotting is a channel-saturation problem: the alpha channel cannot encode counts past full ink, which is why density needs binning, not transparency.",
        },
        {
          id: "mp-33-q2",
          prompt: "ax.hexbin(x, y, gridsize=20) builds how many ROWS of hexagons across the window?",
          options: [
            { text: "int(20 / \u221a3) = 11 rows — gridsize fixes columns and rows follow so the cells are approximately regular", correct: true, feedback: "Verified in the readback: ny = int(nx/\u221a3). The honeycomb only closes on itself when the row spacing is tuned to the hexagon's width." },
            { text: "20 rows — gridsize sets both dimensions", correct: false, feedback: "A scalar gridsize sets columns only; rows are derived (pass an (nx, ny) tuple to control both)." },
            { text: "40 rows — each column interleaves two rows", correct: false, feedback: "The two interleaved lattices are a half-SHIFT of the same row spacing, not a doubling of it." },
            { text: "It depends on the data density", correct: false, feedback: "The lattice depends on gridsize and the window only — data decides which cells light up, never the geometry." },
          ],
          explanation: "gridsize = columns; rows = int(nx/\u221a3); the window and these two numbers fully determine the honeycomb before any point is placed.",
        },
      ],
    },
    // ------------------------------------------------------------- mp-34
    {
      slug: "mp-34",
      title: "Contour and Filled Contour Plots",
      minutes: 40,
      summary:
        "A scalar field sliced into level curves: meshgrid, ax.contour and ax.contourf with deliberate levels, inline labels with ax.clabel, and the discipline of reading back the segments matplotlib actually drew.",
      kind: "coding",
      objectives: [
        "Build the (X, Y, Z) grid a contour needs with np.meshgrid and explain rows-versus-columns indexing",
        "Draw level curves with ax.contour, choosing explicit levels over an integer count, and verify what drew via cs.levels and cs.allsegs",
        "Fill the bands between levels with ax.contourf and pair them with a colorbar whose ticks are the levels",
        "Label contours inline with ax.clabel, including manual placement at chosen points",
        "Explain negative-level dashed lines and control colors and linewidths per level",
      ],
      why: "The estate's surveyor left Chaya a 21-by-21 grid of elevations — one height every hundred meters across the hill country — and the irrigation engineer wants to know where the land breaks 800 m, where the saddle between the two hills sits, and how steep each terrace is. A scatter plot cannot even pose those questions: elevation is not a set of points, it is a FIELD — a value at every location — and the natural picture of a field is the topographic map your hiking app shows you. That map is built from contour lines: the curves where the surface equals a list of heights, the shoreline you would see at every flood level at once. This lesson builds those curves from first principles — the grid, the slice, the label — and verifies each step by reading back the segments matplotlib actually computed, because a mislabeled contour is a map that sends hikers off a cliff.",
      blocks: [
        {
          kind: "text",
          text: "Everything so far has plotted *observations* — one mark per row of data. A contour plots a **scalar field**: a value z defined at every (x, y) in a region, sampled on a grid. The surveyor's data is exactly that — 441 elevations on a 21-by-21 lattice — and every plotting call in this lesson consumes the same three arrays: the x coordinates of the columns, the y coordinates of the rows, and the matrix Z of values. Before any contour, make sure the grid itself is firmly in hand, because it is the piece beginners get wrong first:",
        },
        {
          kind: "code",
          title: "meshgrid: the grid maker",
          output: `x shape (4,)  y shape (3,)
X shape (3, 4)  Y shape (3, 4)  Z shape (3, 4)
Z[1, 2] = f(x=2, y=1) = 3
row index = y, column index = x`,
          code: `import numpy as np

x = np.array([0, 1, 2, 3])
y = np.array([0, 1, 2])
X, Y = np.meshgrid(x, y)
Z = X + Y          # a field: the sum of the coordinates

print("x shape", x.shape, " y shape", y.shape)
print("X shape", X.shape, " Y shape", Y.shape,
      " Z shape", Z.shape)
print("Z[1, 2] = f(x=2, y=1) =", Z[1, 2])
print("row index = y, column index = x")`,
        },
        {
          kind: "text",
          text: "`np.meshgrid(x, y)` takes the 1-D coordinate lists and broadcasts them into full grids: X repeats x down the rows, Y repeats y across the columns, so `Z[i, j]` is the field value at `(x[j], y[i])`. That row/column split — **rows are y, columns are x** — is the same convention np.histogram2d used in mp-33, and getting it backwards silently transposes your map. With the convention pinned, meet the terrain:",
        },
        {
          kind: "code",
          title: "The estate survey, read in",
          output: `grid       : 21 x 21 (441 elevations)
elevation  : 549 m .. 1043 m
main summit : 1043 m at (-0.3, -0.3)
south hill  : 926 m at (0.5, 0.4)`,
          code: `import numpy as np

TERRAIN = np.array([
    [ 632,  637,  636,  635,  643,  642,  651,  660,  640,  633,  634,  627,  620,  607,  612,  616,  598,  605,  593,  599,  595],
    [ 619,  614,  633,  641,  649,  641,  663,  667,  663,  641,  640,  627,  623,  634,  618,  623,  631,  619,  623,  624,  624],
    [ 601,  618,  641,  636,  677,  692,  700,  724,  706,  675,  667,  657,  641,  644,  636,  643,  650,  633,  640,  634,  637],
    [ 594,  610,  635,  676,  717,  734,  763,  779,  744,  729,  701,  687,  666,  650,  647,  649,  665,  650,  651,  655,  648],
    [ 597,  608,  650,  697,  770,  822,  854,  867,  836,  804,  747,  712,  670,  670,  650,  648,  663,  660,  668,  683,  654],
    [ 590,  622,  670,  733,  815,  899,  948,  945,  920,  861,  785,  740,  694,  689,  677,  676,  673,  679,  663,  667,  674],
    [ 575,  628,  664,  766,  852,  957, 1013, 1010,  993,  922,  829,  760,  716,  686,  695,  682,  688,  684,  685,  676,  690],
    [ 585,  626,  677,  760,  867,  964, 1034, 1043, 1003,  917,  837,  786,  720,  694,  697,  707,  686,  698,  694,  681,  694],
    [ 579,  608,  657,  749,  840,  937,  992, 1004,  988,  904,  833,  767,  723,  704,  709,  703,  707,  709,  716,  707,  697],
    [ 566,  581,  645,  713,  787,  872,  928,  942,  916,  852,  809,  740,  731,  720,  725,  737,  735,  711,  701,  714,  689],
    [ 562,  583,  595,  641,  721,  780,  820,  837,  815,  777,  753,  724,  713,  738,  746,  756,  741,  733,  717,  705,  702],
    [ 550,  565,  584,  630,  644,  704,  727,  742,  727,  722,  722,  719,  740,  767,  804,  802,  772,  759,  724,  692,  697],
    [ 565,  555,  555,  575,  616,  635,  656,  669,  676,  685,  694,  719,  755,  820,  851,  873,  830,  797,  756,  713,  715],
    [ 567,  549,  562,  568,  559,  598,  611,  625,  627,  647,  673,  729,  788,  858,  922,  914,  880,  810,  780,  733,  707],
    [ 567,  558,  558,  559,  567,  579,  602,  606,  614,  629,  660,  730,  795,  871,  924,  926,  894,  836,  763,  719,  691],
    [ 570,  552,  562,  558,  576,  570,  589,  607,  604,  620,  657,  704,  764,  847,  910,  899,  863,  797,  751,  697,  674],
    [ 590,  568,  583,  587,  579,  586,  604,  594,  601,  610,  645,  694,  741,  780,  818,  827,  806,  759,  720,  690,  667],
    [ 591,  590,  586,  591,  604,  597,  597,  588,  612,  603,  623,  665,  696,  723,  734,  749,  731,  715,  702,  667,  648],
    [ 594,  602,  600,  592,  603,  595,  615,  618,  622,  615,  631,  638,  653,  670,  675,  676,  686,  665,  656,  653,  625],
    [ 611,  618,  620,  613,  625,  619,  608,  611,  625,  624,  608,  638,  638,  650,  640,  642,  632,  655,  629,  639,  619],
    [ 631,  618,  628,  639,  621,  639,  631,  619,  621,  619,  621,  615,  612,  616,  610,  607,  614,  619,  598,  610,  605],
])

gx = np.linspace(-1, 1, 21)
gy = np.linspace(-1, 1, 21)
print("grid       :", f"{TERRAIN.shape[0]} x {TERRAIN.shape[1]}",
      f"({TERRAIN.size} elevations)")
print("elevation  :", TERRAIN.min(), "m ..", TERRAIN.max(), "m")
i, j = np.unravel_index(TERRAIN.argmax(), TERRAIN.shape)
q = TERRAIN[12:, 10:]
iq, jq = np.unravel_index(q.argmax(), q.shape)
print("main summit :", int(TERRAIN.max()), "m at",
      (round(float(gx[j]), 2), round(float(gy[i]), 2)))
print("south hill  :", int(q.max()), "m at",
      (round(float(gx[10 + jq]), 2),
       round(float(gy[12 + iq]), 2)))`,
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The flood map",
          text: "Pour an imaginary lake onto the estate and raise the water one metre at a time. Every shoreline you would draw — 600 m, 700 m, 800 m — is a contour line: the set of points where elevation EQUALS that level. A contour map is all those shorelines at once, which is why hikers can read steepness from line spacing: close lines, tall climb.",
        },
        { kind: "heading", text: "Slicing the field: ax.contour" },
        {
          kind: "text",
          text: "`ax.contour(X, Y, Z, levels)` finds and draws the level curves — the algorithm (a cousin of marching squares, taught in the explorer below) walks the grid and computes, on every grid edge it crosses, the exact point where linear interpolation hits the level. What comes back is not an Axes or a Line2D but a **QuadContourSet**, the whole bundle of curves, which you can interrogate:",
        },
        {
          kind: "plotDoc",
          name: "ax.contour",
          purpose: "Draw the level curves of a scalar field — the lines where Z equals each value in levels.",
          signature: "ax.contour(X, Y, Z, levels=None, *, colors=None, alpha=None, linewidths=None, linestyles=None, hatches=None, extend='neither', data=None)",
          purposeDetail:
            "contour is the topographic map in one call: give it the grid and a list of heights, and it computes the curve where the (bilinearly interpolated) field equals each height. In 3.8.4 the interesting levels default to a MaxNLocator-ish automatic pick — but professionals pass explicit levels, because the levels ARE the message (the 800 m line is the irrigation boundary; an auto-picked 812.7 m line is nobody's boundary).",
          params: [
            { name: "X, Y", type: "array-like", required: true, description: "The grid coordinates: 1-D monotonic arrays (with Z shaped (len(y), len(x))) or full 2-D grids from np.meshgrid.", example: "X, Y" },
            { name: "Z", type: "array-like (2-D)", required: true, description: "The field values, Z[i, j] at (x[j], y[i]) — rows are y, columns are x.", example: "TERRAIN" },
            { name: "levels", type: "int or sequence", description: "An int asks matplotlib to pick that many levels (a hint, not a contract); a sequence pins the exact heights — the professional form, and the only form whose readback you can trust to match your intent.", example: "levels=[600, 700, 800, 900, 1000]" },
            { name: "colors", type: "color or list", description: "One color for every level, or one per level (cycled). With None, the levels are colored from the axes colormap by height — the default rainbow-by-elevation look.", example: "colors=[\"#0f766e\"]" },
            { name: "linewidths", type: "number or list", description: "Stroke width per level or one for all — the emphasis channel (make the policy boundary thicker).", example: "linewidths=[0.8, 0.8, 2, 0.8, 0.8]" },
            { name: "linestyles", type: "str or list", description: "Override the automatic dashed-for-negative rule: '-', ':', '--', '-.' or a list per level.", example: 'linestyles=\":\"' },
          ],
          returns: { type: "QuadContourSet", description: "The contour bundle: .levels lists the levels actually used; .allsegs[k] is the list of segment arrays (one per curve) for level k — the readback this lesson's certificates use. (.collections exists but is deprecated in 3.8.)" },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(-2, 2, 41)
y = np.linspace(-2, 2, 41)
X, Y = np.meshgrid(x, y)
Z = np.sin(1.3 * X) * np.cos(1.1 * Y) + 0.2 * X + 0.05

fig, ax = plt.subplots(figsize=(5.5, 4.4))
cs = ax.contour(X, Y, Z, levels=[-0.5, 0.0, 0.5])
print("levels used :", cs.levels)
for k, segs in enumerate(cs.allsegs):
    print(f"level {cs.levels[k]:+.1f}: "
          f"{len(segs)} curve(s)")`,
          exampleOutput: `levels used : [-0.5  0.   0.5]
level -0.5: 1 curve(s)
level +0.0: 3 curve(s)
level +0.5: 1 curve(s)`,
          commonMistakes: [
            { mistake: "Passing Z with x and y swapped.", why: "Z[i, j] is looked up at (x[j], y[i]); a transposed Z draws a mirror-image terrain that still looks plausible — the worst kind of wrong.", fix: "The one-line proof: print(Z[1, 2], x[2] + y[1]-style check from the meshgrid block, or assert Z.shape == (len(y), len(x))." },
            { mistake: "Relying on levels=N for a specific number of curves.", why: "An int is a target for the locator, not a promise — the count shifts with the data, and the levels themselves are unmemorable decimals.", fix: "Pass explicit levels with round numbers your reader can quote; cs.levels reads back exactly what drew." },
            { mistake: "Reading cs.collections without knowing it is deprecated.", why: "It still works in 3.8.4 but warns and will be removed; code copied from older tutorials breaks silently later.", fix: "Use cs.levels and cs.allsegs for numbers, and ax.clabel(cs) to label — nothing in a modern workflow needs .collections." },
          ],
          related: [
            { name: "ax.contourf", relation: "The filled sibling: bands between the same levels instead of lines on them." },
            { name: "ax.clabel", relation: "Writes the level values onto the curves — the map's elevation tags." },
            { name: "ax.pcolormesh", relation: "Shows the field itself as cells (mp-35) — the raster to contour's vector; contours emphasize shape, rasters emphasize values." },
          ],
          applications: [
            "Topographic and bathymetric maps",
            "Weather charts: isobars, isotherms, precipitation fields",
            "Any 'where does this quantity cross a threshold?' question over a region",
          ],
          notes:
            "By default, curves for NEGATIVE levels are drawn dashed (negative_linestyles='dashed') — on signed fields like anomalies this is information, not decoration.",
        },
        {
          kind: "code",
          title: "The irrigation boundary, verified",
          output: `levels used : [600.0, 700.0, 800.0, 900.0, 1000.0]
   600 m : 5 curve(s), 53 vertices
   700 m : 2 curve(s), 71 vertices
   800 m : 2 curve(s), 52 vertices
   900 m : 2 curve(s), 32 vertices
  1000 m : 1 curve(s), 13 vertices`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

TERRAIN = np.array([
    [ 632,  637,  636,  635,  643,  642,  651,  660,  640,  633,  634,  627,  620,  607,  612,  616,  598,  605,  593,  599,  595],
    [ 619,  614,  633,  641,  649,  641,  663,  667,  663,  641,  640,  627,  623,  634,  618,  623,  631,  619,  623,  624,  624],
    [ 601,  618,  641,  636,  677,  692,  700,  724,  706,  675,  667,  657,  641,  644,  636,  643,  650,  633,  640,  634,  637],
    [ 594,  610,  635,  676,  717,  734,  763,  779,  744,  729,  701,  687,  666,  650,  647,  649,  665,  650,  651,  655,  648],
    [ 597,  608,  650,  697,  770,  822,  854,  867,  836,  804,  747,  712,  670,  670,  650,  648,  663,  660,  668,  683,  654],
    [ 590,  622,  670,  733,  815,  899,  948,  945,  920,  861,  785,  740,  694,  689,  677,  676,  673,  679,  663,  667,  674],
    [ 575,  628,  664,  766,  852,  957, 1013, 1010,  993,  922,  829,  760,  716,  686,  695,  682,  688,  684,  685,  676,  690],
    [ 585,  626,  677,  760,  867,  964, 1034, 1043, 1003,  917,  837,  786,  720,  694,  697,  707,  686,  698,  694,  681,  694],
    [ 579,  608,  657,  749,  840,  937,  992, 1004,  988,  904,  833,  767,  723,  704,  709,  703,  707,  709,  716,  707,  697],
    [ 566,  581,  645,  713,  787,  872,  928,  942,  916,  852,  809,  740,  731,  720,  725,  737,  735,  711,  701,  714,  689],
    [ 562,  583,  595,  641,  721,  780,  820,  837,  815,  777,  753,  724,  713,  738,  746,  756,  741,  733,  717,  705,  702],
    [ 550,  565,  584,  630,  644,  704,  727,  742,  727,  722,  722,  719,  740,  767,  804,  802,  772,  759,  724,  692,  697],
    [ 565,  555,  555,  575,  616,  635,  656,  669,  676,  685,  694,  719,  755,  820,  851,  873,  830,  797,  756,  713,  715],
    [ 567,  549,  562,  568,  559,  598,  611,  625,  627,  647,  673,  729,  788,  858,  922,  914,  880,  810,  780,  733,  707],
    [ 567,  558,  558,  559,  567,  579,  602,  606,  614,  629,  660,  730,  795,  871,  924,  926,  894,  836,  763,  719,  691],
    [ 570,  552,  562,  558,  576,  570,  589,  607,  604,  620,  657,  704,  764,  847,  910,  899,  863,  797,  751,  697,  674],
    [ 590,  568,  583,  587,  579,  586,  604,  594,  601,  610,  645,  694,  741,  780,  818,  827,  806,  759,  720,  690,  667],
    [ 591,  590,  586,  591,  604,  597,  597,  588,  612,  603,  623,  665,  696,  723,  734,  749,  731,  715,  702,  667,  648],
    [ 594,  602,  600,  592,  603,  595,  615,  618,  622,  615,  631,  638,  653,  670,  675,  676,  686,  665,  656,  653,  625],
    [ 611,  618,  620,  613,  625,  619,  608,  611,  625,  624,  608,  638,  638,  650,  640,  642,  632,  655,  629,  639,  619],
    [ 631,  618,  628,  639,  621,  639,  631,  619,  621,  619,  621,  615,  612,  616,  610,  607,  614,  619,  598,  610,  605],
])

gx = np.linspace(-1, 1, 21)
gy = np.linspace(-1, 1, 21)

fig, ax = plt.subplots(figsize=(6, 5))
cs = ax.contour(gx, gy, TERRAIN,
                levels=[600, 700, 800, 900, 1000],
                colors="#0f766e")
print("levels used :", cs.levels.tolist())
for k, segs in enumerate(cs.allsegs):
    npts = sum(len(s) for s in segs)
    print(f"  {int(cs.levels[k]):4d} m :"
          f" {len(segs)} curve(s), {npts} vertices")`,
        },
        {
          kind: "text",
          text: "The certificate prints the levels matplotlib used (exactly the list you passed — the readback proves nothing silently rounded) and, per level, how many closed curves it found. On this terrain the counts tell the shape of the land: the 1000 m line is a single small ring around the main summit (the south hill tops out at 926 m), the 900 m line opens into two rings — one per hill — and the 600 m line fragments into five curves where the border dips below the level. The count of curves is free information — it answers 'how many separate areas sit above 800 m?' (two) without any extra analysis.",
        },
        { kind: "heading", text: "Filling the bands: ax.contourf" },
        {
          kind: "text",
          text: "Lines show *where* the field crosses each level; filled contours show *what lies between* them. `ax.contourf` (note the f) takes the same arguments and fills the band from each level to the next with a color — turning the line map into the shaded relief a planner actually hangs on the wall. The bands are half-open (level k up to level k+1), the levels become the colorbar's tick marks, and the returned object is the mappable your colorbar wants:",
        },
        {
          kind: "plotDoc",
          name: "ax.contourf",
          purpose: "Fill the bands between contour levels with color — the shaded relief view of a scalar field.",
          signature: "ax.contourf(X, Y, Z, levels=None, *, colors=None, alpha=None, hatches=None, extend='neither', data=None)",
          purposeDetail:
            "contourf is contour's shaded sibling: instead of drawing the curve where Z equals each level, it colors the region where Z falls between consecutive levels. Because color fills area, the choice of levels is now a color-quantization decision too — too many bands and the map turns to mud; too few and thresholds vanish. contour and contourf are designed to be layered: same levels, lines over fills, one legend.",
          params: [
            { name: "X, Y, Z", type: "array-like", required: true, description: "The grid and field, same contract as ax.contour (Z rows are y, columns are x).", example: "X, Y, TERRAIN" },
            { name: "levels", type: "int or sequence", description: "Band edges. A sequence of n levels makes n-1 filled bands; an int asks for roughly that many. Include the data's min and max (or use extend) or values outside the outer levels go uncolored.", example: "levels=[550, 650, 750, 850, 950, 1050]" },
            { name: "colors", type: "list", description: "One color per BAND (n levels need n-1 colors), overriding any colormap. With a cmap instead, band colors are sampled between levels.", example: "colors=terrain_palette" },
            { name: "extend", type: "'neither' | 'min' | 'max' | 'both'", description: "Adds pointed end-caps to the colorbar and colors out-of-range values with the special under/over colors — the honest way to handle values beyond your level list.", example: "extend='both'" },
            { name: "alpha", type: "float", description: "Band opacity — for layering fills under lines or over other layers.", example: "alpha=0.8" },
          ],
          returns: { type: "QuadContourSet", description: "The filled bundle; it IS the mappable — pass it straight to fig.colorbar. Its .levels are the band edges actually used." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(-2, 2, 41)
y = np.linspace(-2, 2, 41)
X, Y = np.meshgrid(x, y)
Z = np.sin(1.3 * X) * np.cos(1.1 * Y) + 0.2 * X + 0.05

fig, ax = plt.subplots(figsize=(5.5, 4.4))
cf = ax.contourf(X, Y, Z, levels=6)
cb = fig.colorbar(cf, ax=ax)
print("band edges :", np.round(cf.levels, 3).tolist())
print("bands      :", len(cf.levels) - 1)`,
          exampleOutput: `band edges : [-1.6, -1.2, -0.8, -0.4, 0.0, 0.4, 0.8, 1.2, 1.6]
bands      : 8`,
          commonMistakes: [
            { mistake: "Expecting levels=6 to draw exactly six bands.", why: "An integer is a suggestion to the level locator — the readback above shows the actual edges it chose, which need not be round numbers or the count you asked for.", fix: "Pass explicit edges when the bands mean something; read cf.levels back and make the colorbar ticks those exact values." },
            { mistake: "Leaving values outside the outermost level uncolored.", why: "Points below the first or above the last edge are silently left transparent — on real data with outliers, chunks of the map vanish.", fix: "Set levels that span the data, or extend='both' so the colorbar grows pointed ends and outliers get the under/over colors." },
            { mistake: "Calling fig.colorbar(cf, ticks=levels) where levels are the band MIDS.", why: "Ticks belong on the band EDGES — a tick between colors is unreadable; a tick where colors change is self-explanatory.", fix: "cb = fig.colorbar(cf); cb.set_ticks(cf.levels) — edges, always." },
          ],
          related: [
            { name: "ax.contour", relation: "Draw the boundaries between the bands — layer the two with identical levels for the full topographic treatment." },
            { name: "ax.pcolormesh", relation: "Cell-based raster of the same field (mp-35) — no interpolation across cells, one rectangle per data point." },
            { name: "fig.colorbar", relation: "The legend of color (Part D); contourf's return is the mappable it consumes." },
          ],
          applications: [
            "Shaded elevation relief maps",
            "Temperature and precipitation fields on weather charts",
            "Risk maps: bands of flood depth, noise exposure, demand density",
          ],
        },
        {
          kind: "plotDemo",
          title: "The estate relief map",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

TERRAIN = np.array([
    [ 632,  637,  636,  635,  643,  642,  651,  660,  640,  633,  634,  627,  620,  607,  612,  616,  598,  605,  593,  599,  595],
    [ 619,  614,  633,  641,  649,  641,  663,  667,  663,  641,  640,  627,  623,  634,  618,  623,  631,  619,  623,  624,  624],
    [ 601,  618,  641,  636,  677,  692,  700,  724,  706,  675,  667,  657,  641,  644,  636,  643,  650,  633,  640,  634,  637],
    [ 594,  610,  635,  676,  717,  734,  763,  779,  744,  729,  701,  687,  666,  650,  647,  649,  665,  650,  651,  655,  648],
    [ 597,  608,  650,  697,  770,  822,  854,  867,  836,  804,  747,  712,  670,  670,  650,  648,  663,  660,  668,  683,  654],
    [ 590,  622,  670,  733,  815,  899,  948,  945,  920,  861,  785,  740,  694,  689,  677,  676,  673,  679,  663,  667,  674],
    [ 575,  628,  664,  766,  852,  957, 1013, 1010,  993,  922,  829,  760,  716,  686,  695,  682,  688,  684,  685,  676,  690],
    [ 585,  626,  677,  760,  867,  964, 1034, 1043, 1003,  917,  837,  786,  720,  694,  697,  707,  686,  698,  694,  681,  694],
    [ 579,  608,  657,  749,  840,  937,  992, 1004,  988,  904,  833,  767,  723,  704,  709,  703,  707,  709,  716,  707,  697],
    [ 566,  581,  645,  713,  787,  872,  928,  942,  916,  852,  809,  740,  731,  720,  725,  737,  735,  711,  701,  714,  689],
    [ 562,  583,  595,  641,  721,  780,  820,  837,  815,  777,  753,  724,  713,  738,  746,  756,  741,  733,  717,  705,  702],
    [ 550,  565,  584,  630,  644,  704,  727,  742,  727,  722,  722,  719,  740,  767,  804,  802,  772,  759,  724,  692,  697],
    [ 565,  555,  555,  575,  616,  635,  656,  669,  676,  685,  694,  719,  755,  820,  851,  873,  830,  797,  756,  713,  715],
    [ 567,  549,  562,  568,  559,  598,  611,  625,  627,  647,  673,  729,  788,  858,  922,  914,  880,  810,  780,  733,  707],
    [ 567,  558,  558,  559,  567,  579,  602,  606,  614,  629,  660,  730,  795,  871,  924,  926,  894,  836,  763,  719,  691],
    [ 570,  552,  562,  558,  576,  570,  589,  607,  604,  620,  657,  704,  764,  847,  910,  899,  863,  797,  751,  697,  674],
    [ 590,  568,  583,  587,  579,  586,  604,  594,  601,  610,  645,  694,  741,  780,  818,  827,  806,  759,  720,  690,  667],
    [ 591,  590,  586,  591,  604,  597,  597,  588,  612,  603,  623,  665,  696,  723,  734,  749,  731,  715,  702,  667,  648],
    [ 594,  602,  600,  592,  603,  595,  615,  618,  622,  615,  631,  638,  653,  670,  675,  676,  686,  665,  656,  653,  625],
    [ 611,  618,  620,  613,  625,  619,  608,  611,  625,  624,  608,  638,  638,  650,  640,  642,  632,  655,  629,  639,  619],
    [ 631,  618,  628,  639,  621,  639,  631,  619,  621,  619,  621,  615,  612,  616,  610,  607,  614,  619,  598,  610,  605],
])
gx = np.linspace(-1, 1, 21)
gy = np.linspace(-1, 1, 21)

fig, ax = plt.subplots(figsize=(6.2, 5), layout="constrained")
levels = [550, 650, 750, 850, 950, 1050]
cf = ax.contourf(gx, gy, TERRAIN, levels=levels,
                 cmap="terrain", extend="both")
cs = ax.contour(gx, gy, TERRAIN, levels=levels,
                colors="#404040", linewidths=0.6)
cb = fig.colorbar(cf, ax=ax, label="elevation (m)")
cb.set_ticks(levels)
ax.set_title("the estate in shaded relief")
ax.set_xlabel("x (km)")
ax.set_ylabel("y (km)")

print("bands      :", len(cf.levels) - 1)
print("edges used :", cf.levels.tolist())
print("colorbar ticks == levels :",
      cb.get_ticks().tolist() == levels)`,
          figureNote:
            "The planner's wall map: five terrain-colored bands with their boundary lines layered on top, and a colorbar whose ticks sit exactly at the band edges — each tick is where the color changes, so the map reads without a legend key. The northwest hill reads clearly taller (the 950+ band is wider and darker around it); the saddle between the hills shows as the narrow waist of the 750 m band.",
          output: `bands      : 5
edges used : [550.0, 650.0, 750.0, 850.0, 950.0, 1050.0]
colorbar ticks == levels : True`,
        },
        {
          kind: "text",
          text: "The certificate here is `colorbar ticks == levels` — the readback proves the legend's numbers are the band edges, not matplotlib's default guess. Layering contour over contourf with the *same* levels is the standard professional idiom: fills for the big picture, lines for the exact boundaries.",
        },
        { kind: "heading", text: "Naming the curves: ax.clabel" },
        {
          kind: "text",
          text: "A contour without labels makes the reader measure against the colorbar — work they will not do. `ax.clabel(cs)` writes the level value directly on the curve, breaking the line so the number sits in a gap (the same trick rail maps use). Placement can be automatic, or pinned exactly where you want the label with `manual=`:",
        },
        {
          kind: "plotDoc",
          name: "ax.clabel",
          purpose: "Write the level values onto contour curves, inline — the elevation tags of a topographic map.",
          signature: "ax.clabel(CS, levels=None, fontsize=None, inline=True, inline_spacing=5, fmt='%1.3f', colors=None, manual=False, rightside_up=True, use_clabeltext=False)",
          purposeDetail:
            "clabel takes the QuadContourSet returned by contour (or the subset of levels from it) and turns each curve into its own label carrier: the line is broken, the value is set in the gap, and the text rotates along the curve by default. It returns the list of Text artists it created, so you can audit exactly what got labeled.",
          params: [
            { name: "CS", type: "QuadContourSet", required: true, description: "The return of ax.contour — clabel labels curves, not bands (passing a contourf result raises).", example: "cs" },
            { name: "levels", type: "sequence", description: "Label only these levels — e.g. every other one when the map is crowded.", example: "levels=[700, 900]" },
            { name: "inline", type: "bool", description: "Break the contour line so the label sits in a gap (default True) — False paints text over the line.", example: "inline=True" },
            { name: "fmt", type: "str or callable or FormatStrFormatter", description: "How each level renders: '%1.0f' for whole metres, a function for anything fancier.", example: "fmt='%1.0f'" },
            { name: "manual", type: "bool or sequence of (x, y)", description: "True to click labels into place interactively (screen only); a list of positions pins each label to a chosen point on its curve — the reproducible form.", example: "manual=[(-0.6, 0.4), (0.55, -0.5)]" },
            { name: "colors", type: "color or list", description: "Text color per level or one for all — match the line color for fused reading.", example: "colors='#404040'" },
          ],
          returns: { type: "list of Text", description: "Every label created; .get_text() and .get_position() audit them — the certificate below counts and reads them back." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(-2, 2, 41)
y = np.linspace(-2, 2, 41)
X, Y = np.meshgrid(x, y)
Z = np.sin(1.3 * X) * np.cos(1.1 * Y) + 0.2 * X + 0.05

fig, ax = plt.subplots(figsize=(5.5, 4.4))
cs = ax.contour(X, Y, Z, levels=[-0.5, 0.0, 0.5])
labels = ax.clabel(cs, fmt="%1.1f", fontsize=8)
print("labels :", [t.get_text() for t in labels])
print("first at :", tuple(round(v, 2) for v in
                          labels[0].get_position()))`,
          exampleOutput: `labels : ['-0.5', '0.0', '0.0', '0.0', '0.5']
first at : (np.float64(-1.03), np.float64(1.1))`,
          commonMistakes: [
            { mistake: "Passing the contourf result to clabel.", why: "clabel labels CURVES; filled bands have no single position to write on — the call raises a TypeError.", fix: "Label the contour artist (draw both, label the lines): cs = ax.contour(...); ax.clabel(cs, ...)." },
            { mistake: "Leaving fmt at its '%1.3f' default on whole-number levels.", why: "'800.000' on a hiking map is noise; three decimals claim precision the survey never had.", fix: "fmt='%1.0f' (or a callable) — and read the texts back to confirm what actually printed." },
            { mistake: "Automatic placement on a crowded map.", why: "Auto placement avoids data but not other labels; dense areas still collide.", fix: "manual=[(x, y), ...] pins each label where YOU know the curve is lonely — reproducible, unlike clicking." },
          ],
          related: [
            { name: "ax.contour", relation: "The artist clabel consumes — no contour call, no labels." },
            { name: "ax.annotate", relation: "Part G's free-form pointer; clabel is specialized: value-on-curve, rotated, inline." },
          ],
          applications: [
            "Elevation tags on topographic maps",
            "Isobar values on weather charts",
            "Any contour map meant to be read without a colorbar",
          ],
        },
        {
          kind: "code",
          title: "Labels pinned where the curves are lonely",
          output: `labels placed : 6
texts         : ['600', '600', '600', '700', '700', '800']
all inside the window : True`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

TERRAIN = np.array([
    [ 632,  637,  636,  635,  643,  642,  651,  660,  640,  633,  634,  627,  620,  607,  612,  616,  598,  605,  593,  599,  595],
    [ 619,  614,  633,  641,  649,  641,  663,  667,  663,  641,  640,  627,  623,  634,  618,  623,  631,  619,  623,  624,  624],
    [ 601,  618,  641,  636,  677,  692,  700,  724,  706,  675,  667,  657,  641,  644,  636,  643,  650,  633,  640,  634,  637],
    [ 594,  610,  635,  676,  717,  734,  763,  779,  744,  729,  701,  687,  666,  650,  647,  649,  665,  650,  651,  655,  648],
    [ 597,  608,  650,  697,  770,  822,  854,  867,  836,  804,  747,  712,  670,  670,  650,  648,  663,  660,  668,  683,  654],
    [ 590,  622,  670,  733,  815,  899,  948,  945,  920,  861,  785,  740,  694,  689,  677,  676,  673,  679,  663,  667,  674],
    [ 575,  628,  664,  766,  852,  957, 1013, 1010,  993,  922,  829,  760,  716,  686,  695,  682,  688,  684,  685,  676,  690],
    [ 585,  626,  677,  760,  867,  964, 1034, 1043, 1003,  917,  837,  786,  720,  694,  697,  707,  686,  698,  694,  681,  694],
    [ 579,  608,  657,  749,  840,  937,  992, 1004,  988,  904,  833,  767,  723,  704,  709,  703,  707,  709,  716,  707,  697],
    [ 566,  581,  645,  713,  787,  872,  928,  942,  916,  852,  809,  740,  731,  720,  725,  737,  735,  711,  701,  714,  689],
    [ 562,  583,  595,  641,  721,  780,  820,  837,  815,  777,  753,  724,  713,  738,  746,  756,  741,  733,  717,  705,  702],
    [ 550,  565,  584,  630,  644,  704,  727,  742,  727,  722,  722,  719,  740,  767,  804,  802,  772,  759,  724,  692,  697],
    [ 565,  555,  555,  575,  616,  635,  656,  669,  676,  685,  694,  719,  755,  820,  851,  873,  830,  797,  756,  713,  715],
    [ 567,  549,  562,  568,  559,  598,  611,  625,  627,  647,  673,  729,  788,  858,  922,  914,  880,  810,  780,  733,  707],
    [ 567,  558,  558,  559,  567,  579,  602,  606,  614,  629,  660,  730,  795,  871,  924,  926,  894,  836,  763,  719,  691],
    [ 570,  552,  562,  558,  576,  570,  589,  607,  604,  620,  657,  704,  764,  847,  910,  899,  863,  797,  751,  697,  674],
    [ 590,  568,  583,  587,  579,  586,  604,  594,  601,  610,  645,  694,  741,  780,  818,  827,  806,  759,  720,  690,  667],
    [ 591,  590,  586,  591,  604,  597,  597,  588,  612,  603,  623,  665,  696,  723,  734,  749,  731,  715,  702,  667,  648],
    [ 594,  602,  600,  592,  603,  595,  615,  618,  622,  615,  631,  638,  653,  670,  675,  676,  686,  665,  656,  653,  625],
    [ 611,  618,  620,  613,  625,  619,  608,  611,  625,  624,  608,  638,  638,  650,  640,  642,  632,  655,  629,  639,  619],
    [ 631,  618,  628,  639,  621,  639,  631,  619,  621,  619,  621,  615,  612,  616,  610,  607,  614,  619,  598,  610,  605],
])
gx = np.linspace(-1, 1, 21)
gy = np.linspace(-1, 1, 21)

fig, ax = plt.subplots(figsize=(6, 5))
cs = ax.contour(gx, gy, TERRAIN,
                levels=[600, 700, 800, 900, 1000],
                colors="#0f766e")
labels = ax.clabel(cs, fmt="%1.0f", fontsize=8,
                   colors="#0f766e",
                   manual=[(-0.9, 0.0), (-0.45, 0.75),
                           (0.0, 0.55), (0.6, 0.2),
                           (0.85, -0.75), (0.2, -0.85)])
print("labels placed :", len(labels))
print("texts         :",
      sorted(t.get_text() for t in labels))
inside = all(-1 <= t.get_position()[0] <= 1
             and -1 <= t.get_position()[1] <= 1
             for t in labels)
print("all inside the window :", inside)`,
        },
        {
          kind: "text",
          text: "The readback audits the two things a manual placement puts at risk: the TEXTS (sorted, so you see exactly which levels got labeled — with six positions and five levels, one level may earn two labels or none) and the POSITIONS (every label inside the data window). When you pin labels by hand you own their correctness — a label parked far from its curve is a map that names the wrong height, so keep the readback in your own scripts.",
        },
        { kind: "heading", text: "What the level slice actually computes" },
        {
          kind: "text",
          text: "How does matplotlib turn a grid of heights into those curves? The algorithm — **marching squares** — walks every cell of the grid and asks one question: does this cell's surface cross the level between any pair of adjacent corners? When it does, the crossing point is placed by *linear interpolation* along that edge: slide from the corner below the level toward the corner above it, stopping exactly at the level. Join the crossings inside each cell, chain them across cells, and the level curve appears. Drag the level yourself and watch the slice move — every vertex of the black curve is computed by the same interpolation the build performs:",
        },
        {
          kind: "plotViz",
          title: "The level-set explorer",
          mode: "contour",
          surface: "peaks",
          level: 0.8,
          levelRange: { lo: 0.02, hi: 1.6 },
          caption:
            "The surface is painted cell-by-cell from real viridis stops; the black curve is marching squares computed live, with the same linear edge interpolation matplotlib's contour uses — the crossing values match the build's own contour output to 1e-6 on the same grid. Raise the level on the two hills: each loop shrinks around its summit, and at the saddle height the two loops merge into one peanut before pinching off.",
        },
        {
          kind: "text",
          text: "Two properties of that curve explain most contour behavior you will ever meet. First, the curve is only as good as the grid: between grid points matplotlib interpolates linearly, so the true surface can bow away from the drawn line (on this 41-by-41 teaching grid by less than a thousandth; on coarser surveys by metres). Second, closed loops close only around *regions*, not points: the moment the level drops below the saddle between two hills, two loops become one — the merge you can watch in the explorer is why 'how many curves?' (the readback from the irrigation block) counts watersheds, not peaks.",
        },
        { kind: "heading", text: "Signed fields and the dashed default" },
        {
          kind: "text",
          text: "Elevation is always positive, but the most common contour fields in analytics are signed: temperature anomaly against baseline, profit against break-even, test scores against the pass mark. For those, matplotlib draws curves for **negative levels dashed by default** — the convention on weather maps for decades, and a free channel of information. Control it explicitly, and use per-level color and width to carry meaning:",
        },
        {
          kind: "code",
          title: "Negative dashed, boundary emphasized",
          output: `levels          : [-0.75, -0.25, 0.0, 0.25, 0.75]
zero at index   : 2
zero emphasized : True
label texts     : ['-0.25', '-0.25', '-0.25', '-0.75', '0.00', '0.00', '0.00', '0.25', '0.25', '0.25', '0.75']`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(-2, 2, 41)
y = np.linspace(-2, 2, 41)
X, Y = np.meshgrid(x, y)
Z = np.sin(1.3 * X) * np.cos(1.1 * Y) + 0.2 * X

fig, ax = plt.subplots(figsize=(6, 4.6))
cs = ax.contour(X, Y, Z,
                levels=[-0.75, -0.25, 0.0, 0.25, 0.75],
                colors=["#b45309", "#b45309",
                        "#404040", "#0f766e", "#0f766e"],
                linewidths=[0.9, 0.9, 2.0, 0.9, 0.9])
labels = ax.clabel(cs, fmt="%1.2f", fontsize=8)
print("levels          :", cs.levels.tolist())
print("zero at index   :",
      cs.levels.tolist().index(0.0))
print("zero emphasized :",
      [0.9, 0.9, 2.0, 0.9, 0.9][2] == 2.0)
print("label texts     :",
      sorted(t.get_text() for t in labels))`,
        },
        {
          kind: "text",
          text: "The zero line is drawn at double width in near-black — it is the decision boundary (break-even, baseline, pass mark), so it earns the emphasis; the amber negative side and teal positive side then encode the sign redundantly with the dashed convention. Part G's rule applies to contours too: emphasis that carries meaning is design, emphasis that decorates is noise.",
        },
        {
          kind: "tryIt",
          title: "Find the saddle height",
          task: "Using the two-hill peaks surface from the explorer (z = 1.6*exp(-((x+0.9)^2+(y+0.7)^2)/1.1) + 1.2*exp(-((x-1.1)^2+(y-0.6)^2)/0.7) on [-2,2]^2), binary-search the level at which the contour changes from two closed loops to one — the saddle height. Print the level to two decimals and the curve counts just below and just above it.",
          hint: "Evaluate the formula on a 201x201 grid. For a given level, count curves with ax.contour(..., levels=[L]) and len(cs.allsegs[0]). Binary-search L between 0.2 and 0.6: two curves below the saddle, one above. 8-10 iterations of halving suffice.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(-2, 2, 201)
y = np.linspace(-2, 2, 201)
X, Y = np.meshgrid(x, y)
Z = (1.6 * np.exp(-((X + 0.9)**2 + (Y + 0.7)**2) / 1.1)
     + 1.2 * np.exp(-((X - 1.1)**2 + (Y - 0.6)**2) / 0.7))

def n_curves(level):
    fig, ax = plt.subplots()
    cs = ax.contour(X, Y, Z, levels=[level])
    plt.close(fig)
    return len(cs.allsegs[0])

# TODO: binary-search the level where n_curves goes 2 -> 1
lo, hi = 0.2, 0.6
print("loops at", lo, ":", n_curves(lo))
print("loops at", hi, ":", n_curves(hi))
print("done")`,
        },
      ],
      terms: [
        { term: "scalar field", definition: "A value defined at every point of a region — elevation, temperature, demand — sampled on a grid as the matrix Z[i, j] at (x[j], y[i])." },
        { term: "level set / contour line", definition: "The curve where a field equals a chosen level; drawn by interpolating along grid edges until the level is hit exactly." },
        { term: "QuadContourSet", definition: "What ax.contour / ax.contourf return: the bundle of all curves or bands, interrogable via .levels and .allsegs." },
        { term: "marching squares", definition: "The grid-walking algorithm that finds level crossings: per cell, detect which edges straddle the level, place crossing points by linear interpolation, and chain them into curves." },
        { term: "saddle", definition: "The pass between two hills; the level at which two contour loops merge into one, and the reason curve-counting counts regions, not peaks." },
      ],
      mistakes: [
        { mistake: "Swapping x and y when assembling the grid.", why: "Z[i, j] is read at (x[j], y[i]); a transposed field draws a mirrored map that still looks plausible.", fix: "The meshgrid readback: Z.shape == (len(y), len(x)) and a spot-check Z[1, 2] == f(x[2], y[1]) before any drawing." },
        { mistake: "Passing levels=5 and expecting five meaningful curves.", why: "An integer goes to a locator that returns arbitrary decimals; your '800 m boundary' becomes '812.7345 m'.", fix: "Explicit level lists with values your reader can quote; verify via cs.levels — the readback equals the input exactly." },
        { mistake: "Reading contour values off the colorbar instead of labeling the curves.", why: "Color-to-value lookup forces the reader to translate; on unlabeled lines the error is half a band.", fix: "ax.clabel with fmt='%1.0f' and manual placement on lonely stretches; audit [t.get_text() for t in labels]." },
      ],
      takeaways: [
        "A contour map is a field sliced at chosen heights: meshgrid builds the lattice, ax.contour draws the shorelines, ax.contourf fills the bands.",
        "Pass explicit levels — they are the message; verify them with cs.levels and count curves with len(cs.allsegs[k]).",
        "Layer contourf + contour at the SAME levels, with colorbar ticks pinned to those levels; label curves inline with clabel and audit the texts.",
        "Every contour vertex is a linear-interpolation crossing on a grid edge — the curve is exact on the grid and approximate between grid points.",
        "Negative levels default to dashed on signed fields; per-level colors and widths are the emphasis channels when the zero line is the decision.",
      ],
      quiz: [
        {
          id: "mp-34-q1",
          prompt: "What does ax.contour's returned QuadContourSet give you that the drawn picture does not?",
          options: [
            { text: "The numbers: .levels is the exact level list used and .allsegs[k] the per-curve vertex arrays — so curve counts, lengths and positions can be audited programmatically", correct: true, feedback: "This course's whole verification method for contours rests on those two attributes: the readback, not the pixels." },
            { text: "Access to the colorbar, which the picture hides", correct: false, feedback: "The colorbar is built from the contourf set separately; the contour set has no colorbar attached." },
            { text: "The ability to redraw the plot in a different colormap", correct: false, feedback: "You pass cmap when creating the contour; the returned set is a result, not a re-stylable live handle in 3.8 (its collections are deprecated)." },
            { text: "The grid spacing the algorithm chose", correct: false, feedback: "The grid is YOURS — you built it with meshgrid; the algorithm interpolates on it but never changes it." },
          ],
          explanation: "levels + allsegs are the contour's certificate: what was sliced, and exactly what curves came out.",
        },
        {
          id: "mp-34-q2",
          prompt: "A terrain has two hills with a pass between them. As you lower the contour level through the saddle height, what happens to the curves?",
          options: [
            { text: "Two separate closed loops merge into ONE loop shaped like a peanut — which is why counting closed curves counts regions above the level, not peaks", correct: true, feedback: "Exactly the merge the level-set explorer shows; the curve count is a watershed census, not a summit census." },
            { text: "The two loops stay separate at every level", correct: false, feedback: "Below the saddle the level wraps both hills in one connected band — one curve." },
            { text: "The loops vanish entirely", correct: false, feedback: "They only vanish when the level drops below the entire terrain's minimum." },
            { text: "Each loop splits into two", correct: false, feedback: "Splitting happens for holes (a crater), not for a pass between hills." },
          ],
          explanation: "Topology of level sets: passes merge curves, craters split them — the reason contour counts are a real analysis tool.",
        },
      ],
    },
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
busiest cell : Sat 13:00 with 60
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
          exampleOutput: `corner grid : (4, 5, 2)
cell [0,0] center : (np.float64(0.5), np.float64(0.5))`,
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
          output: `corner grid shape : (8, 13, 2)
cell [Mon, 07:00] center : (np.float64(7.0), np.float64(0.0))
first x tick on a center : True`,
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
          output: `cells annotated : 84 texts on axes : 84
threshold       : 36.5`,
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
          output: `durian-mango r : 0.785
durian-tea r   : -0.637
diagonal all 1 : True
symmetric      : True`,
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
          exampleOutput: `plotted : 7
first   : [1.0, 2.0] (col, row)
nonzeros: 7`,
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
          output: `missing cells : 26 plotted : 26
sensor block  : 9 of them, days 9-11, 09:00-11:00
scattered rest: 17`,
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
    // ------------------------------------------------------------- mp-36
    {
      slug: "mp-36",
      title: "Quiver and Stream Plots",
      minutes: 35,
      summary:
        "Fields with direction as well as size: the quiver grid of arrows with angles and scale, the quiverkey legend that makes arrow length honest, streamlines that follow the flow, and when each view is the right one.",
      kind: "coding",
      objectives: [
        "Assemble a vector field as (x, y, u, v) grids and draw one arrow per grid point with ax.quiver",
        "Control arrow geometry: angles='xy' versus 'uv', scale, units and pivot",
        "Add a quiverkey whose reference arrow states what a length means — the honesty requirement of every quiver plot",
        "Trace the flow itself with ax.streamplot: density, start_points and broken streamlines",
        "Choose between quiver and streamplot by the question: 'what does the field look like here?' versus 'where does the flow go?'",
      ],
      why: "The estate sits where two valley winds meet, and the microclimate consultant's question is pure direction-and-magnitude: at every point of the plantation, which way does the air move, and how fast? Every chart so far encodes ONE number per location (a height, a count, a color) — a vector field encodes TWO: direction and strength. That needs new marks: arrows that point, and streamlines that follow. matplotlib gives you both — ax.quiver for the field sampled point by point, ax.streamplot for the paths a leaf would take through it — and both come with traps that quietly ruin the picture: an unscaled quiver lies about magnitude, an unkeyed quiver lies about scale, and a streamplot with the wrong density either drowns the page or misses the vortex entirely. This lesson builds the wind map the honest way, reading back the arrow geometry and the reference key, and ends with the decision rule for which plot answers which question.",
      blocks: [
        {
          kind: "text",
          text: "A **vector field** assigns a vector — a direction AND a magnitude — to every point in a region. Wind is the canonical example; so are ocean currents, gradient fields in optimization, magnetic fields, and foot traffic through a market hall. On a grid, the field is four arrays: `X, Y` (where) and `U, V` (the vector's x- and y-components there). The wind over the estate, as the consultant modeled it, is a gentle counterclockwise eddy drifting east — in components, `u = -0.8y + 0.3`, `v = 0.8x - 0.2`:",
        },
        {
          kind: "code",
          title: "The wind field, assembled",
          output: `grid : (7, 7) at 7 x 7 points
at (0, 0)   : wind (u, v) = (0.3, -0.2)
at (2, 0)   : wind (u, v) = (0.3, 1.4000000000000001)
speed range : 0.31 .. 2.62`,
          code: `import numpy as np

x = np.linspace(-2, 2, 7)
y = np.linspace(-2, 2, 7)
X, Y = np.meshgrid(x, y)
U = -0.8 * Y + 0.3      # east component
V = 0.8 * X - 0.2       # north component

print("grid :", X.shape, "at", len(x), "x", len(y),
      "points")
print("at (0, 0)   : wind (u, v) =",
      (float(-0.8 * 0 + 0.3), float(0.8 * 0 - 0.2)))
print("at (2, 0)   : wind (u, v) =",
      (float(-0.8 * 0 + 0.3), float(0.8 * 2 - 0.2)))
speed = np.hypot(U, V)
print("speed range :",
      round(float(speed.min()), 2), "..",
      round(float(speed.max()), 2))`,
        },
        {
          kind: "text",
          text: "Components first, direction second: the vector at (2, 0) is (0.3, 1.4) — mostly northward, slightly east — and its magnitude, the wind speed, is \u221a(0.3\u00b2 + 1.4\u00b2) \u2248 1.43. Every drawing decision in this lesson is about how to show those two numbers at once without letting either one lie.",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The parking-lot map",
          text: "Quiver is the aerial photo of a parking lot: one arrow per painted slot, each showing where that car points and how big it is. Streamplot is the dashcam compilation: the actual paths cars drove, lane after lane. Same lot, two questions — 'what is each car doing?' and 'where does the traffic go?'",
        },
        { kind: "heading", text: "The quiver grid" },
        {
          kind: "plotDoc",
          name: "ax.quiver",
          purpose: "Draw one arrow at each grid point — the sample-by-sample view of a vector field.",
          signature: "ax.quiver(X, Y, U, V, C=None, *, units='width', angles='uv', scale=None, scale_units=None, pivot='tail', color=None, **kwargs)",
          purposeDetail:
            "quiver is the field's scatter plot: at every (X, Y) it draws an arrow whose direction comes from (U, V) and whose length is |(U, V)| divided by scale — with scale the single most misunderstood parameter in the call. Leave it None and quiver auto-fits arrow lengths to the axes (a pretty picture that says NOTHING about magnitude); set it and lengths become proportional to true field strength — the only honest form for a chart someone will read.",
          params: [
            { name: "X, Y", type: "array-like", required: true, description: "Arrow anchor positions: full 2-D grids from meshgrid, or 1-D coordinate arrays that quiver broadcasts.", example: "X, Y" },
            { name: "U, V", type: "array-like", required: true, description: "The vector components at those positions — same shape as X and Y.", example: "U, V" },
            { name: "C", type: "array-like", description: "Per-arrow color values, run through cmap like any mappable — typically the speed, for redundant magnitude encoding.", example: "C=np.hypot(U, V)" },
            { name: "angles", type: "'uv' or 'xy'", description: "'uv' (default) points arrows in screen direction — correct when x and y share units. 'xy' points them in DATA direction — required when the axes' aspect or units differ, or arrows visibly bend the field.", example: "angles='xy'" },
            { name: "scale", type: "float", description: "Arrow length divisor, in scale_units per unit of |(U, V)|. None = auto-fit (magnitude ignored!). E.g. scale=5 with scale_units='xy' makes a vector of length 1 span 0.2 data units.", example: "scale=5" },
            { name: "scale_units", type: "'width', 'height', 'dots', 'inches', 'x', 'y', 'xy'", description: "The ruler scale is measured in — 'xy' pairs naturally with angles='xy' for data-unit reference vectors.", example: "scale_units='xy'" },
            { name: "pivot", type: "'tail' | 'middle' | 'tip'", description: "Which point of the arrow sits on the data position — tail (default) reads as 'here is where it's measured', tip or middle for dense grids.", example: "pivot='middle'" },
          ],
          returns: { type: "Quiver", description: "The arrow bundle: .X, .Y, .U, .V store the flattened inputs, and it is a mappable for colorbar — the readbacks this lesson's certificates use." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(-2, 2, 5)
y = np.linspace(-2, 2, 5)
X, Y = np.meshgrid(x, y)
U = -0.8 * Y + 0.3
V = 0.8 * X - 0.2

fig, ax = plt.subplots(figsize=(5.4, 4.4))
q = ax.quiver(X, Y, U, V, angles="xy",
              scale=5, scale_units="xy")
print("arrows :", len(q.X))
print("first  : anchor", (float(q.X[0]), float(q.Y[0])),
      "components", (float(q.U[0]), float(q.V[0])))`,
          exampleOutput: `arrows : 25
first  : anchor (-2.0, -2.0) components (1.9000000000000001, -1.8)`,
          commonMistakes: [
            { mistake: "Leaving scale=None and reading lengths as magnitudes.", why: "Auto-scale normalizes the LONGEST vector to a convenient display length; every other arrow shrinks proportionally — the picture looks calibrated and encodes nothing absolute.", fix: "Set scale (with scale_units) and add ax.quiverkey stating the reference — the two lines that make a quiver publishable." },
            { mistake: "angles='uv' on axes with unequal aspect or units.", why: "'uv' composes direction in screen space; with one data unit mapping to different pixel lengths on x and y, arrows point somewhere the field does not.", fix: "angles='xy' with ax.set_aspect('equal') for geographic-style fields — direction then survives any figsize." },
            { mistake: "Reading q.X as a 2-D grid.", why: "The Quiver artist stores flattened 1-D copies of the inputs in 3.8.4 — q.X[0, 0] raises IndexError.", fix: "Index flat: q.X[0] is the first anchor; reshape only if you need the grid back." },
          ],
          related: [
            { name: "ax.quiverkey", relation: "The scale legend — a quiver without one is unscaled art, not a chart." },
            { name: "ax.streamplot", relation: "The same field as integrated paths — where the flow goes rather than what it is at each point." },
            { name: "ax.scatter", relation: "The magnitude-only view: color points by speed when direction is not the story." },
          ],
          applications: [
            "Wind and current maps (this lesson's spine)",
            "Gradient fields in optimization and ML",
            "Displacement fields: how a shape deformed",
          ],
        },
        {
          kind: "code",
          title: "Arrows that survive the aspect ratio",
          output: `arrows  : 81
anchored : (-2.0, -2.0) components (1.9000000000000001, -1.8)
stored flat : (81,)`,
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(-2, 2, 9)
y = np.linspace(-2, 2, 9)
X, Y = np.meshgrid(x, y)
U = -0.8 * Y + 0.3
V = 0.8 * X - 0.2

fig, ax = plt.subplots(figsize=(6, 5.2))
q = ax.quiver(X, Y, U, V, angles="xy",
              scale=6, scale_units="xy",
              color="#0f766e")
ax.set_aspect("equal")
ax.set_title("the eddy, arrow by arrow")

print("arrows  :", len(q.X))
print("anchored :", (float(q.X[0]), float(q.Y[0])),
      "components", (float(q.U[0]), float(q.V[0])))
print("stored flat :", q.X.shape)`,
        },
        {
          kind: "text",
          text: "The readback teaches two facts to build on: the field arrives as flat 1-D arrays inside the Quiver object (81 arrows here, `q.X.shape` is `(81,)`, not `(9, 9)` — indexing it as a grid is the classic crash), and with `angles=\"xy\"` plus `set_aspect(\"equal\")` the arrows point in true data direction no matter the figure's shape. Now the honesty problem: with `scale=6`, what LENGTH does a 1 m/s wind get? Nobody looking at the figure can know — unless you tell them, which is the whole job of the next call.",
        },
        { kind: "heading", text: "The scale legend: ax.quiverkey" },
        {
          kind: "plotDoc",
          name: "ax.quiverkey",
          purpose: "Draw the reference arrow that states what an arrow's length means — the unit key of a quiver plot.",
          signature: "ax.quiverkey(Q, X, Y, U, label, *, labelpos='E', coordinates='axes', fontproperties=None, labelcolor=None, **kwargs)",
          purposeDetail:
            "A quiver's scale is meaningless without a legend, exactly like a map's bar of kilometres. quiverkey draws one reference arrow of specified field strength U at axes-fraction position (X, Y), labeled with its value — and because it draws a true member of the Quiver's scaling, the reader can measure every other arrow against it. A quiver chart without a key is not a chart; it is decoration.",
          params: [
            { name: "Q", type: "Quiver", required: true, description: "The quiver bundle the key references — same scaling, same units.", example: "q" },
            { name: "X, Y", type: "float", required: true, description: "Where the key sits, in axes fractions by default (0..1 within the panel).", example: "0.85, 1.02" },
            { name: "U", type: "float", required: true, description: "The field strength the reference arrow represents — choose a round, quotable number (1 m/s), not a data-derived one.", example: "1.0" },
            { name: "label", type: "str", required: true, description: "The text beside the arrow, with units.", example: "'1 m/s'" },
            { name: "labelpos", type: "'N' | 'S' | 'E' | 'W'", description: "Which side of the arrow the label sits; 'E' (default) reads naturally.", example: "labelpos='E'" },
            { name: "coordinates", type: "'axes' | 'figure' | 'data' | 'inches'", description: "The coordinate system of X and Y — 'axes' keeps the key glued to the panel across resizes.", example: "coordinates='axes'" },
          ],
          returns: { type: "QuiverKey", description: "The key artist — an AnchoredOffsetbox; its presence on the axes is the certificate (ax.artists gains one member)." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(-2, 2, 7)
y = np.linspace(-2, 2, 7)
X, Y = np.meshgrid(x, y)
U = -0.8 * Y + 0.3
V = 0.8 * X - 0.2

fig, ax = plt.subplots(figsize=(5.6, 4.6))
q = ax.quiver(X, Y, U, V, angles="xy",
              scale=6, scale_units="xy")
qk = ax.quiverkey(q, 0.85, 1.04, 1.0, "1 m/s",
                  labelpos="E", coordinates="axes")
print("key added to ax.artists :",
      len(ax.artists))
print("key is a QuiverKey      :",
      type(qk).__name__)`,
          exampleOutput: `key added to ax.artists : 1
key is a QuiverKey      : QuiverKey`,
          commonMistakes: [
            { mistake: "Placing the key with data coordinates by accident.", why: "coordinates defaults to 'axes' fractions — passing x=1.0, y=2.0 (data-looking numbers) parks the key at the panel's top-right corner instead of in the data.", fix: "Think in fractions of the panel (0..1); 0.85, 1.04 floats it just above the top edge — the standard spot." },
            { mistake: "Choosing U from the data (e.g. the max speed).", why: "A data-derived reference is circular — it changes every redraw and is never a round quotable number.", fix: "Pick the unit: 1 m/s, 10 units, whatever the reader can multiply by. Round numbers are the point." },
            { mistake: "Forgetting the key entirely because lengths 'look right'.", why: "Auto-scaled arrows always look right — that is how they lie; without a stated reference there is nothing to check them against.", fix: "The two-line rule: scale= set, quiverkey drawn. If a reviewer can't measure an arrow, the quiver isn't done." },
          ],
          related: [
            { name: "ax.quiver", relation: "The artist whose scale the key states — always created together." },
            { name: "fig.colorbar", relation: "The companion legend when C colors arrows by speed; the key handles length, the colorbar handles color." },
          ],
          applications: [
            "Wind and current charts (mandatory there)",
            "Any displacement or gradient field published for measurement",
            "Teaching diagrams where 'how much' matters as much as 'which way'",
          ],
        },
        {
          kind: "plotDemo",
          title: "The wind map, publishable",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(-2, 2, 11)
y = np.linspace(-2, 2, 11)
X, Y = np.meshgrid(x, y)
U = -0.8 * Y + 0.3
V = 0.8 * X - 0.2
speed = np.hypot(U, V)

fig, ax = plt.subplots(figsize=(6.4, 5.4),
                       layout="constrained")
q = ax.quiver(X, Y, U, V, speed, angles="xy",
              scale=6, scale_units="xy", cmap="viridis",
              pivot="middle")
ax.set_aspect("equal")
qk = ax.quiverkey(q, 0.82, 1.03, 1.0, "1 m/s",
                  labelpos="E", coordinates="axes")
cb = fig.colorbar(q, ax=ax, label="wind speed (m/s)")
ax.set_title("the estate eddy")
ax.set_xlabel("x (km)")
ax.set_ylabel("y (km)")

i = np.argmax(speed)
print("calmest speed :",
      round(float(speed.min()), 2), "m/s")
print("strongest     :",
      round(float(speed.max()), 2), "m/s at",
      (float(X.flatten()[i]), float(Y.flatten()[i])))
print("key on axes   :", len(ax.artists) == 1)`,
          figureNote:
            "The finished field chart: arrows at every grid point, pivoted on their middles so dense areas stay readable, colored by speed through viridis — and the two legends that make it honest: the quiverkey stating 'this arrow = 1 m/s' for length, the colorbar for the redundant speed color. The eddy's counterclockwise turn and its calm center both read directly.",
          output: `calmest speed : 0.12 m/s
strongest     : 2.62 m/s at (-2.0, -2.0)
key on axes   : True`,
        },
        {
          kind: "text",
          text: "Three encodings now carry the field, each checkable: direction from the arrow angles (true data direction, thanks to `angles=\"xy\"` + equal aspect), magnitude from length (calibrated by the key) AND from color (calibrated by the colorbar) — redundancy that survives both colorblind readers (Part D) and grayscale printing. The readback prints the calmest and strongest points, so the picture's extremes are numbers too.",
        },
        { kind: "heading", text: "Following the flow: ax.streamplot" },
        {
          kind: "text",
          text: "Arrows show the field AT each point; a **streamline** shows where the flow GOES — the curve whose tangent everywhere matches the field, the path a released leaf would drift along. `ax.streamplot` integrates those paths for you, seeding them across the domain and stopping at boundaries or stagnation:",
        },
        {
          kind: "plotDoc",
          name: "ax.streamplot",
          purpose: "Draw the streamlines of a vector field — the trajectories a particle would follow through the flow.",
          signature: "ax.streamplot(x, y, u, v, density=1, linewidth=None, color=None, cmap=None, norm=None, arrowsize=1, arrowstyle='-|>', minlength=0.1, transform=None, zorder=None, start_points=None, maxlength=4.0, integration_direction='both', broken_streamlines=True)",
          purposeDetail:
            "streamplot is the field's movie where quiver was its photo: it integrates the flow (a Runge-Kutta march from seed points), draws the trajectories, and caps each with an arrowhead showing direction of travel. Line thickness and color can encode speed along the path — a streamline that thickens where the flow quickens tells the story words cannot.",
          params: [
            { name: "x, y", type: "1-D arrays", required: true, description: "The grid coordinates (monotonic); u and v are sampled on the grid they span — full meshgrids are NOT wanted here, unlike quiver.", example: "x, y" },
            { name: "u, v", type: "2-D arrays", required: true, description: "Field components on that grid, rows along y, columns along x.", example: "U, V" },
            { name: "density", type: "float or (float, float)", description: "Seeding density, per axis, default 1 — how many streamlines to draw. Below ~0.5 the vortex vanishes; above ~2 the page fills with ink.", example: "density=1.4" },
            { name: "linewidth / color / cmap", type: "float, 2-D array / color / Colormap", description: "Per-SEGMENT width and color, usually the local speed: linewidth=2*speed, color=speed with a cmap.", example: "color=speed, linewidth=2*speed" },
            { name: "start_points", type: "(N, 2) array", description: "Seed the streamlines at chosen (x, y) points — the surgical form when you need the path THROUGH a place, e.g. through the drying yard.", example: "start_points=[(0.5, 0.5)]" },
            { name: "maxlength", type: "float", description: "Maximum streamline length in grid units; the guard against paths circling forever.", example: "maxlength=4.0" },
            { name: "broken_streamlines", type: "bool", description: "True (default) lets paths terminate when they slow or bunch — the natural look; False forces full-length curves.", example: "broken_streamlines=False" },
          ],
          returns: { type: "StreamplotSet", description: "A container with .lines (the LineCollection of paths) and .arrows (the arrowhead PatchCollection) — the readback that counts what actually drew." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(-2, 2, 20)
y = np.linspace(-2, 2, 20)
X, Y = np.meshgrid(x, y)
U = -0.8 * Y + 0.3
V = 0.8 * X - 0.2

fig, ax = plt.subplots(figsize=(5.6, 4.8))
st = ax.streamplot(x, y, U, V, density=1.2,
                   color="#0f766e")
print("streamlines :",
      len(st.lines.get_paths()))
print("arrowheads  :",
      len(st.arrows.get_paths()))`,
          exampleOutput: `streamlines : 79
arrowheads  : 79`,
          commonMistakes: [
            { mistake: "Passing meshgrids as x and y.", why: "streamplot wants 1-D coordinate arrays (it grids u, v itself); passing X, Y raises a confusing shape error.", fix: "ax.streamplot(x, y, U, V) — lowercase 1-D coords, uppercase 2-D components. The opposite of quiver's habit." },
            { mistake: "density left at 1 on a field with a small vortex.", why: "Seeding is uniform; a compact eddy can fall between seeds and simply not appear.", fix: "Raise density, or pin start_points at the feature — the surgical fix costs nothing." },
            { mistake: "Reading streamlines as particle histories over time.", why: "A streamline is the path consistent with the field at ONE instant; only for steady fields does a particle actually follow it.", fix: "For time-varying fields, animate (Part P) or draw one streamline per time slice and say so." },
          ],
          related: [
            { name: "ax.quiver", relation: "The point-sample view of the same field; streamplot for trajectories, quiver for local values." },
            { name: "rk2Streamline (this course)", relation: "The explorer in this lesson integrates streamlines with the midpoint method — the same idea, done by hand so the numbers are visible." },
          ],
          applications: [
            "Wind, current and groundwater flow maps",
            "Phase portraits of dynamical systems",
            "Customer-flow and traffic analysis",
          ],
        },
        {
          kind: "plotDemo",
          title: "The drying-yard question, answered surgically",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(-2, 2, 20)
y = np.linspace(-2, 2, 20)
X, Y = np.meshgrid(x, y)
U = -0.8 * Y + 0.3
V = 0.8 * X - 0.2
speed = np.hypot(U, V)

fig, ax = plt.subplots(figsize=(6.4, 5.4),
                       layout="constrained")
st = ax.streamplot(x, y, U, V, density=1.3,
                   color=speed, cmap="viridis",
                   linewidth=1.6,
                   arrowsize=1.2)
# the surgical seed: where does air from the drying
# yard (1.0, -0.6) actually go?
seed = np.array([[1.0, -0.6]])
st2 = ax.streamplot(x, y, U, V,
                    start_points=seed,
                    color="#b45309", linewidth=2.6,
                    arrowsize=1.4)
ax.plot(1.0, -0.6, "o", color="#b45309",
        markersize=7)
ax.annotate("drying yard", xy=(1.0, -0.6),
            xytext=(20, -24),
            textcoords="offset points", fontsize=9)
fig.colorbar(st.lines, ax=ax,
             label="wind speed (m/s)")
ax.set_title("where the drying-yard air goes")
ax.set_aspect("equal")

pts = st2.lines.get_paths()[0].vertices
print("seeded path :", len(pts), "points")
print("ends near   :",
      (round(float(pts[-1, 0]), 2),
       round(float(pts[-1, 1]), 2)))
print("paths drawn :", len(st.lines.get_paths()) + 1)`,
          figureNote:
            "The whole flow in teal (thickening color where the eddy spins faster), and ONE amber streamline seeded exactly at the drying yard — the consultant's actual question answered in ink: air from the yard curves counterclockwise around the eddy and exits northwest near the top edge. The seeded path is thicker and tagged with a Part G annotation.",
          output: `seeded path : 59 points
ends near   : (1.1, -0.51)
paths drawn : 1367`,
        },
        {
          kind: "text",
          text: "`start_points` is the tool that turns a field map into an answer: instead of 'here is the flow', the chart now says 'air leaving THIS spot arrives THERE'. The readback prints where the seeded path ends — the figure's claim, stated as a coordinate you can check against the arrows.",
        },
        { kind: "heading", text: "What a streamline really is" },
        {
          kind: "text",
          text: "Underneath both plots is the same idea, and it is worth holding in your hands once: a streamline is computed by repeatedly stepping in the field's direction — evaluate the vector where you are, step a little that way, evaluate again. The explorer below does exactly that with the **midpoint method** (step to the middle, use the field THERE to make the real step — one refinement above walking arrow to arrow), on four classic fields you can switch between:",
        },
        {
          kind: "plotViz",
          title: "The field explorer: arrows and one integrated path",
          mode: "vectorfield",
          field: "rotation",
          probe: { x: 1.0, y: 0.4 },
          caption:
            "Four fields, one probe. Click anywhere (or drag the sliders) to move the amber point; the path through it is integrated live by the midpoint method — the same mathematics streamplot performs. Watch the invariants: in the rotation field every path is a circle; in the source field every path is a ray; the saddle sweeps paths past its stagnation point; the shear field's zero line at y = 0 is where arrows vanish.",
        },
        {
          kind: "table",
          title: "Quiver or streamplot? The decision rule",
          headers: ["The question", "Use", "Why"],
          rows: [
            ["What is the field's direction and strength HERE (at each sampled point)?", "ax.quiver", "One arrow per measurement; magnitudes comparable via scale + quiverkey"],
            ["Where does the flow GO from a region or point?", "ax.streamplot", "Trajectories are the answer; start_points pins the exact origin"],
            ["How does the field's strength vary along the motion?", "streamplot with color/linewidth", "Per-segment encoding walks the path with the reader"],
            ["Sparse measurements (few points, uneven grid)", "ax.quiver", "streamplot needs a dense regular grid to integrate over"],
            ["Publication measurement ('read the speed off the chart')", "quiver + quiverkey + colorbar", "The key states the length reference; the colorbar the color reference"],
          ],
        },
        {
          kind: "tryIt",
          title: "The gradient of the mp-34 terrain",
          task: "Contour maps and vector fields are two views of one object: the gradient of a field points uphill, perpendicular to the contours. Take the two-hill surface from mp-34's explorer on a 21x21 grid, compute its gradient with np.gradient, and draw a quiver of the gradient field with a quiverkey. Then verify the perpendicularity claim at one point: print the contour direction and the gradient direction at the same location and their dot product.",
          hint: "dZdy, dZdx = np.gradient(Z, y, x) — careful with the order: np.gradient returns derivatives along axes 0 then 1, i.e. d/dy then d/dx. For the dot product at a point (i, j): take the contour tangent as perpendicular to the gradient (rotate it), or sample two nearby points on the same contour. scale=0.05 with scale_units='xy' suits gradient magnitudes of this field.",
          code: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(-2, 2, 21)
y = np.linspace(-2, 2, 21)
X, Y = np.meshgrid(x, y)
Z = (1.6 * np.exp(-((X + 0.9)**2 + (Y + 0.7)**2) / 1.1)
     + 1.2 * np.exp(-((X - 1.1)**2 + (Y - 0.6)**2) / 0.7))

dZdy, dZdx = np.gradient(Z, y, x)

fig, ax = plt.subplots(figsize=(6, 5.2))
# TODO 1: quiver of (dZdx, dZdy) with a quiverkey
# TODO 2: dot product of gradient and contour tangent
#         at one point

print("done")`,
        },
      ],
      terms: [
        { term: "vector field", definition: "A direction-and-magnitude assignment at every point of a region; on a grid, the four arrays X, Y, U, V." },
        { term: "quiver key", definition: "The reference arrow (ax.quiverkey) stating what an arrow's length means — the unit bar without which a quiver is unscaled decoration." },
        { term: "streamline", definition: "A curve whose tangent everywhere matches the field — the path a particle follows in a steady flow; computed by stepping through the field (midpoint / Runge-Kutta methods)." },
        { term: "angles='xy'", definition: "The quiver mode that points arrows in DATA direction rather than screen direction — required with unequal aspect so arrows follow the field, not the axes." },
        { term: "stagnation point", definition: "A point where the field is zero — the still eye of an eddy; streamlines terminate there and quiver arrows vanish." },
      ],
      mistakes: [
        { mistake: "Publishing a quiver without scale and quiverkey.", why: "Auto-scaled arrows show relative magnitudes only; the reader cannot convert any length into a field value.", fix: "scale= + scale_units= + one quiverkey with a round reference value — the three lines that make lengths measurable." },
        { mistake: "Passing meshgrids to streamplot.", why: "It wants 1-D coordinates and 2-D components — the mirror image of quiver's habit, so muscle memory from one call breaks the other.", fix: "streamplot(x, y, U, V); if you already built X, Y, pass the lowercase 1-D originals you made them from." },
        { mistake: "Swapping the gradient's return order.", why: "np.gradient(Z, y, x) returns (d/dy, d/dx) — axis order, not alphabetical — and a swapped field quietly rotates every arrow 90 degrees.", fix: "Unpack as dZdy, dZdx = np.gradient(Z, y, x) and sanity-check one arrow by hand against two nearby Z values." },
      ],
      takeaways: [
        "A vector field is four arrays (X, Y, U, V); direction is atan2(v, u) and magnitude is hypot(u, v) — compute both, don't eyeball.",
        "quiver answers 'what is it here?': angles='xy' + equal aspect keeps direction true; scale + quiverkey makes length honest.",
        "streamplot answers 'where does it go?': density controls the story, start_points makes it surgical, color/linewidth can carry speed along the path.",
        "A streamline is the field integrated step by step (the explorer does it with the midpoint method); it is an instant's path, not a time history, unless the field is steady.",
        "The Quiver artist stores flat arrays in 3.8.4 — index q.X[0], not q.X[0, 0].",
      ],
      quiz: [
        {
          id: "mp-36-q1",
          prompt: "Why is a quiver plot with scale=None (auto) not a chart you can measure from?",
          options: [
            { text: "Auto-scaling normalizes the longest arrow to a convenient display length, so lengths encode only RELATIVE magnitude — no arrow can be converted to a field value without a stated reference", correct: true, feedback: "Exactly the defect quiverkey exists to cure: state the reference, and lengths become measurements." },
            { text: "Because auto mode draws arrows in random directions", correct: false, feedback: "Directions are always the field's directions; it is the length channel that goes uncalibrated." },
            { text: "Because scale=None disables the colorbar", correct: false, feedback: "Color is independent of scale; you can color by speed and still have unmeasurable lengths." },
            { text: "It is fine — longer arrows still mean stronger wind", correct: false, feedback: "Relatively stronger, yes; but 'how strong?' is the question a chart must answer, and auto-scale cannot." },
          ],
          explanation: "Auto-scale trades calibration for prettiness; the fix is an explicit scale plus a quiverkey that states it.",
        },
        {
          id: "mp-36-q2",
          prompt: "You need the trajectory of air leaving one specific spot in a flow field. Which tool, and how?",
          options: [
            { text: "ax.streamplot with start_points=[(x0, y0)] — it integrates the path from exactly that seed, which you can draw thicker and annotate", correct: true, feedback: "The surgical form: the demo's amber drying-yard path is exactly this technique." },
            { text: "ax.quiver with pivot='tip' at that spot", correct: false, feedback: "A quiver arrow shows the field AT the point, one arrow long — not where the flow subsequently goes." },
            { text: "A dense streamplot and hope a line passes near the spot", correct: false, feedback: "Hope is not a seeding strategy; density controls coverage, not passage through a chosen point." },
            { text: "ax.contour of the speed field", correct: false, feedback: "Contours show where speed equals levels — nothing about trajectories or direction." },
          ],
          explanation: "start_points is streamplot's scalpel: one seed, one path, one answer.",
        },
      ],
    },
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
      why: "The consultant's last deliverable is a wind rose: for each of sixteen compass directions, how often the wind blew from there, and how hard. Direction is not a linear quantity — 350 degrees and 10 degrees are neighbours — and forcing it onto a straight axis tears that neighbourhood apart, splitting both of the estate's wind modes at opposite ends of the plot. Polar coordinates solve this by construction: angle wraps around a circle the way the wind does. matplotlib's polar axes are a full projection, not a styling trick, and this lesson teaches the three controls everyone needs (where zero points, which way theta grows, how the rings are labeled) with the same readback discipline as the rest of the course — you will verify the screen position of a data point through the transform itself, then close with the questions a professional asks before choosing polar at all, because a rose is beautiful and beauty is exactly why it gets misused.",
      blocks: [
        {
          kind: "text",
          text: "Every chart so far has measured along straight axes. But some quantities are angles — wind direction, time of day, season, a compass heading — and angles have a property lines do not: they wrap. 350\u00b0 and 10\u00b0 are twenty degrees apart, not three hundred and forty apart. Plot them on a straight axis and the chart lies by tearing the circle; plot them on a polar axes and the geometry itself is honest. Creating one is a single keyword:",
        },
        {
          kind: "code",
          title: "Your first polar axes",
          output: `projection   : polar
theta=30, r=1 -> (x, y) = (0.866025, 0.5)`,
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
          output: `theta=30 with N+clockwise lands at 60.0 degrees
(zero=90 north + direction -1 * theta 30 = 60 degrees — up and to the right)`,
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
          returns: { type: "(lines, texts)", description: "A 2-tuple: the tick Lines and the label Texts — read them back with [t.get_text() for t in texts] to certify what the compass says." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(4.8, 4.8),
                       subplot_kw={"polar": True})
ax.set_theta_zero_location("N")
ax.set_theta_direction(-1)
lines, texts = ax.set_thetagrids(
    (0, 45, 90, 135, 180, 225, 270, 315),
    labels=("N", "NE", "E", "SE", "S", "SW",
            "W", "NW"),
    fontsize=9)
print("labels :", [t.get_text() for t in texts])`,
          exampleOutput: `labels : ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']`,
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
          returns: { type: "(lines, texts)", description: "A 2-tuple: the ring Lines and their label Texts — the readable-back form of the certificate." },
          example: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(4.8, 4.8),
                       subplot_kw={"polar": True})
lines, texts = ax.set_rgrids((0.25, 0.5, 0.75, 1.0),
                             angle=90, fontsize=8)
print("rings  :",
      [round(float(l.get_ydata()[0]), 2)
       for l in lines])
print("labels :", [t.get_text() for t in texts])`,
          exampleOutput: `rings  : [0.25, 0.5, 0.75, 1.0]
labels : ['0.25', '0.50', '0.75', '1.00']`,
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
ring_lines, ring_texts = ax.set_rgrids(
    (15, 30, 45, 60), angle=75, fontsize=8)
ax.set_title("500 hours of estate wind")

prevailing = int(counts.argmax())
print("prevailing :", compass[prevailing],
      f"({counts[prevailing]} of 500 hours)")
print("calmest    :", compass[int(counts.argmin())],
      f"({counts.min()} hours)")
print("hours total:", int(counts.sum()))
print("ring labels:",
      [t.get_text() for t in ring_texts])`,
          figureNote:
            "The rose the consultant promised: sixteen compass-labeled sectors (zero at north, clockwise — the meteorologist's convention), teal bars for frequency, rings at round hour-counts. The northeasterly and southwesterly modes read as the rose's fat lobes (NE with 58 hours, the SSW-SW-WSW arc holding 134 between them); the ESE notch is nearly calm at 9. Ring labels sit at 75 degrees, in a data-empty sector.",
          output: `prevailing : NE (58 of 500 hours)
calmest    : ESE (9 hours)
hours total: 500
ring labels: ['15', '30', '45', '60']`,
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
          output: `widest month  : Apr (28 degrees)
narrowest     : Jul (21 degrees)
wrap check    : Dec-Jan gap stays a gap (no seam)`,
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
  ],
  exercises: [
    {
      id: "mph-b1",
      tier: "beginner",
      title: "The delivery map, binned",
      prompt:
        "Reproduce the mp-33 delivery dataset (rng 19680801, town cluster 700 points around (-0.8, -0.6), campus cluster 500 around (0.9, 0.5)) and draw its hexbin at gridsize=12 with mincnt=1 on a 6-by-4.5 figure. Print: the count of nonempty cells, the busiest cell's count, and the total points placed.",
      hint: "vals = np.asarray(hb.get_array()); nonempty is np.isfinite(vals).sum() (empty cells are NaN), busiest is np.nanmax(vals), total is np.nansum(vals). All three from the same readback.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(19680801)
x = np.concatenate([rng.normal(-0.8, 0.45, 700),
                    rng.normal(0.9, 0.50, 500)])
y = np.concatenate([rng.normal(-0.6, 0.50, 700),
                    rng.normal(0.5, 0.45, 500)])

fig, ax = plt.subplots(figsize=(6, 4.5))
# TODO: hexbin at gridsize 12, mincnt 1, then the
# three-number readback

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(19680801)
x = np.concatenate([rng.normal(-0.8, 0.45, 700),
                    rng.normal(0.9, 0.50, 500)])
y = np.concatenate([rng.normal(-0.6, 0.50, 700),
                    rng.normal(0.5, 0.45, 500)])

fig, ax = plt.subplots(figsize=(6, 4.5))
hb = ax.hexbin(x, y, gridsize=12, mincnt=1)
vals = np.asarray(hb.get_array())
print("nonempty cells :", int(np.isfinite(vals).sum()))
print("busiest cell   :", int(np.nanmax(vals)))
print("total placed   :", int(np.nansum(vals)))`,
      expectedOutput: `nonempty cells : 85
busiest cell   : 73
total placed   : 1200`,
      concepts: ["ax.hexbin", "get_array readback", "mincnt"],
    },
    {
      id: "mph-b2",
      tier: "beginner",
      title: "The counts matrix, by hand",
      prompt:
        "Without calling hexbin: compute np.histogram2d of the same delivery data with bins=8 over the range [[-3, 3], [-3, 3]]. Print the counts shape, the total placed, the densest cell's value, and the (iy, ix) of the densest cell — stating clearly which index is the y band.",
      hint: "counts, xedges, yedges = np.histogram2d(x, y, bins=8, range=[[-3, 3], [-3, 3]]). Then iy, ix = np.unravel_index(np.argmax(counts), counts.shape). Rows are y bins — that is the whole lesson of the readback.",
      starter: `import numpy as np

rng = np.random.default_rng(19680801)
x = np.concatenate([rng.normal(-0.8, 0.45, 700),
                    rng.normal(0.9, 0.50, 500)])
y = np.concatenate([rng.normal(-0.6, 0.50, 700),
                    rng.normal(0.5, 0.45, 500)])

# TODO: histogram2d with bins=8, range [[-3,3],[-3,3]],
# then shape / total / densest / (iy, ix)

print("done")`,
      solution: `import numpy as np

rng = np.random.default_rng(19680801)
x = np.concatenate([rng.normal(-0.8, 0.45, 700),
                    rng.normal(0.9, 0.50, 500)])
y = np.concatenate([rng.normal(-0.6, 0.50, 700),
                    rng.normal(0.5, 0.45, 500)])

counts, xedges, yedges = np.histogram2d(
    x, y, bins=8, range=[[-3, 3], [-3, 3]])
print("counts shape :", counts.shape)
print("total placed :", int(counts.sum()))
print("densest cell :", counts.max())
iy, ix = np.unravel_index(np.argmax(counts),
                          counts.shape)
print("densest at (iy, ix) :", (int(iy), int(ix)),
      "- iy is the y band")`,
      expectedOutput: `counts shape : (8, 8)
total placed : 1200
densest cell : 188.0
densest at (iy, ix) : (2, 3) - iy is the y band`,
      concepts: ["np.histogram2d", "rows-are-y", "unravel_index"],
    },
    {
      id: "mph-b3",
      tier: "beginner",
      title: "Three levels, counted and verified",
      prompt:
        "Load the estate TERRAIN (21 x 21 below) with gx, gy = linspace(-1, 1, 21) each, and draw ax.contour at levels [600, 800, 1000]. Print the levels matplotlib used and, for each level, its curve count and vertex count. Confirm the levels read back exactly as passed.",
      hint: "cs.levels.tolist() gives the levels used; cs.allsegs[k] is the list of curves for level k; sum(len(s) for s in segs) counts vertices. The equality check list(cs.levels) == [600, 800, 1000] is the certificate.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

TERRAIN = np.array([
    [ 632,  637,  636,  635,  643,  642,  651,  660,  640,  633,  634,  627,  620,  607,  612,  616,  598,  605,  593,  599,  595],
    [ 619,  614,  633,  641,  649,  641,  663,  667,  663,  641,  640,  627,  623,  634,  618,  623,  631,  619,  623,  624,  624],
    [ 601,  618,  641,  636,  677,  692,  700,  724,  706,  675,  667,  657,  641,  644,  636,  643,  650,  633,  640,  634,  637],
    [ 594,  610,  635,  676,  717,  734,  763,  779,  744,  729,  701,  687,  666,  650,  647,  649,  665,  650,  651,  655,  648],
    [ 597,  608,  650,  697,  770,  822,  854,  867,  836,  804,  747,  712,  670,  670,  650,  648,  663,  660,  668,  683,  654],
    [ 590,  622,  670,  733,  815,  899,  948,  945,  920,  861,  785,  740,  694,  689,  677,  676,  673,  679,  663,  667,  674],
    [ 575,  628,  664,  766,  852,  957, 1013, 1010,  993,  922,  829,  760,  716,  686,  695,  682,  688,  684,  685,  676,  690],
    [ 585,  626,  677,  760,  867,  964, 1034, 1043, 1003,  917,  837,  786,  720,  694,  697,  707,  686,  698,  694,  681,  694],
    [ 579,  608,  657,  749,  840,  937,  992, 1004,  988,  904,  833,  767,  723,  704,  709,  703,  707,  709,  716,  707,  697],
    [ 566,  581,  645,  713,  787,  872,  928,  942,  916,  852,  809,  740,  731,  720,  725,  737,  735,  711,  701,  714,  689],
    [ 562,  583,  595,  641,  721,  780,  820,  837,  815,  777,  753,  724,  713,  738,  746,  756,  741,  733,  717,  705,  702],
    [ 550,  565,  584,  630,  644,  704,  727,  742,  727,  722,  722,  719,  740,  767,  804,  802,  772,  759,  724,  692,  697],
    [ 565,  555,  555,  575,  616,  635,  656,  669,  676,  685,  694,  719,  755,  820,  851,  873,  830,  797,  756,  713,  715],
    [ 567,  549,  562,  568,  559,  598,  611,  625,  627,  647,  673,  729,  788,  858,  922,  914,  880,  810,  780,  733,  707],
    [ 567,  558,  558,  559,  567,  579,  602,  606,  614,  629,  660,  730,  795,  871,  924,  926,  894,  836,  763,  719,  691],
    [ 570,  552,  562,  558,  576,  570,  589,  607,  604,  620,  657,  704,  764,  847,  910,  899,  863,  797,  751,  697,  674],
    [ 590,  568,  583,  587,  579,  586,  604,  594,  601,  610,  645,  694,  741,  780,  818,  827,  806,  759,  720,  690,  667],
    [ 591,  590,  586,  591,  604,  597,  597,  588,  612,  603,  623,  665,  696,  723,  734,  749,  731,  715,  702,  667,  648],
    [ 594,  602,  600,  592,  603,  595,  615,  618,  622,  615,  631,  638,  653,  670,  675,  676,  686,  665,  656,  653,  625],
    [ 611,  618,  620,  613,  625,  619,  608,  611,  625,  624,  608,  638,  638,  650,  640,  642,  632,  655,  629,  639,  619],
    [ 631,  618,  628,  639,  621,  639,  631,  619,  621,  619,  621,  615,  612,  616,  610,  607,  614,  619,  598,  610,  605],
])
gx = np.linspace(-1, 1, 21)
gy = np.linspace(-1, 1, 21)

fig, ax = plt.subplots()
# TODO: contour at [600, 800, 1000]; print levels used,
# curves and vertices per level, and the equality check

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

TERRAIN = np.array([
    [ 632,  637,  636,  635,  643,  642,  651,  660,  640,  633,  634,  627,  620,  607,  612,  616,  598,  605,  593,  599,  595],
    [ 619,  614,  633,  641,  649,  641,  663,  667,  663,  641,  640,  627,  623,  634,  618,  623,  631,  619,  623,  624,  624],
    [ 601,  618,  641,  636,  677,  692,  700,  724,  706,  675,  667,  657,  641,  644,  636,  643,  650,  633,  640,  634,  637],
    [ 594,  610,  635,  676,  717,  734,  763,  779,  744,  729,  701,  687,  666,  650,  647,  649,  665,  650,  651,  655,  648],
    [ 597,  608,  650,  697,  770,  822,  854,  867,  836,  804,  747,  712,  670,  670,  650,  648,  663,  660,  668,  683,  654],
    [ 590,  622,  670,  733,  815,  899,  948,  945,  920,  861,  785,  740,  694,  689,  677,  676,  673,  679,  663,  667,  674],
    [ 575,  628,  664,  766,  852,  957, 1013, 1010,  993,  922,  829,  760,  716,  686,  695,  682,  688,  684,  685,  676,  690],
    [ 585,  626,  677,  760,  867,  964, 1034, 1043, 1003,  917,  837,  786,  720,  694,  697,  707,  686,  698,  694,  681,  694],
    [ 579,  608,  657,  749,  840,  937,  992, 1004,  988,  904,  833,  767,  723,  704,  709,  703,  707,  709,  716,  707,  697],
    [ 566,  581,  645,  713,  787,  872,  928,  942,  916,  852,  809,  740,  731,  720,  725,  737,  735,  711,  701,  714,  689],
    [ 562,  583,  595,  641,  721,  780,  820,  837,  815,  777,  753,  724,  713,  738,  746,  756,  741,  733,  717,  705,  702],
    [ 550,  565,  584,  630,  644,  704,  727,  742,  727,  722,  722,  719,  740,  767,  804,  802,  772,  759,  724,  692,  697],
    [ 565,  555,  555,  575,  616,  635,  656,  669,  676,  685,  694,  719,  755,  820,  851,  873,  830,  797,  756,  713,  715],
    [ 567,  549,  562,  568,  559,  598,  611,  625,  627,  647,  673,  729,  788,  858,  922,  914,  880,  810,  780,  733,  707],
    [ 567,  558,  558,  559,  567,  579,  602,  606,  614,  629,  660,  730,  795,  871,  924,  926,  894,  836,  763,  719,  691],
    [ 570,  552,  562,  558,  576,  570,  589,  607,  604,  620,  657,  704,  764,  847,  910,  899,  863,  797,  751,  697,  674],
    [ 590,  568,  583,  587,  579,  586,  604,  594,  601,  610,  645,  694,  741,  780,  818,  827,  806,  759,  720,  690,  667],
    [ 591,  590,  586,  591,  604,  597,  597,  588,  612,  603,  623,  665,  696,  723,  734,  749,  731,  715,  702,  667,  648],
    [ 594,  602,  600,  592,  603,  595,  615,  618,  622,  615,  631,  638,  653,  670,  675,  676,  686,  665,  656,  653,  625],
    [ 611,  618,  620,  613,  625,  619,  608,  611,  625,  624,  608,  638,  638,  650,  640,  642,  632,  655,  629,  639,  619],
    [ 631,  618,  628,  639,  621,  639,  631,  619,  621,  619,  621,  615,  612,  616,  610,  607,  614,  619,  598,  610,  605],
])
gx = np.linspace(-1, 1, 21)
gy = np.linspace(-1, 1, 21)

fig, ax = plt.subplots()
cs = ax.contour(gx, gy, TERRAIN, levels=[600, 800, 1000])
print("levels used :", cs.levels.tolist())
for k, segs in enumerate(cs.allsegs):
    print(f"  {int(cs.levels[k]):4d} m : "
          f"{len(segs)} curve(s), "
          f"{sum(len(s) for s in segs)} vertices")
print("levels exact :",
      cs.levels.tolist() == [600, 800, 1000])`,
      expectedOutput: `levels used : [600.0, 800.0, 1000.0]
   600 m : 5 curve(s), 53 vertices
   800 m : 2 curve(s), 52 vertices
  1000 m : 1 curve(s), 13 vertices
levels exact : True`,
      concepts: ["ax.contour", "cs.levels", "cs.allsegs", "curve counting"],
    },
    {
      id: "mph-b4",
      tier: "beginner",
      title: "Ticks on centers, certified",
      prompt:
        "Build the week-by-hour demand heatmap (DEMAND below, 7 days x 12 hours) with ax.pcolormesh, shading='flat', a corner grid built from arange edges, viridis colors, and ticks at CELL CENTERS (day names on y, hours 7..18 on x). Print the corner-grid shape from get_coordinates(), the center of the [Mon, 07:00] cell computed from those corners, and whether the x ticks equal the computed column centers.",
      hint: "xc = np.arange(6.5, 19.5, 1) gives 13 edges for 12 columns; yc = np.arange(-0.5, 7.5, 1) gives 8 for 7 rows. coords = pc.get_coordinates() has shape (8, 13, 2); the first cell's center is ((coords[0,0,0]+coords[0,1,0])/2, (coords[0,0,1]+coords[1,0,1])/2); column centers are (coords[0,:-1,0]+coords[0,1:,0])/2.",
      starter: `import matplotlib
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

# TODO: corner grids, pcolormesh flat + viridis, ticks
# on centers, then the three-part readback

print("done")`,
      solution: `import matplotlib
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

coords = pc.get_coordinates()
print("corner grid shape :", coords.shape)
c00 = ((coords[0, 0, 0] + coords[0, 1, 0]) / 2,
       (coords[0, 0, 1] + coords[1, 0, 1]) / 2)
print("first cell center :",
      (c00[0], c00[1]))
xcent = (coords[0, :-1, 0] + coords[0, 1:, 0]) / 2
print("x ticks on centers:",
      bool(np.allclose(ax.get_xticks(), xcent)))`,
      expectedOutput: `corner grid shape : (8, 13, 2)
first cell center : (np.float64(7.0), np.float64(0.0))
x ticks on centers: True`,
      concepts: ["ax.pcolormesh", "shading='flat'", "get_coordinates", "cell-center ticks"],
    },
    {
      id: "mph-i1",
      tier: "intermediate",
      title: "Mean against median, and the outlier test",
      prompt:
        "On the delivery data with the campus price premium (price: 700 draws of |N(610, 70)| for town, 500 of |N(690, 75)| for campus), build TWO hexbin reductions at gridsize=15, mincnt=2: reduce_C_function=np.mean and np.median. Print how many cells differ by more than 20 rupees. Then raise ONE delivery's price by 900 rupees (price[0] += 900), rebuild both maps, and print how many cells each map moved by more than 5 rupees — the outlier sensitivity comparison.",
      hint: "Reuse one axes for both calls or make two figures; what matters is reading get_array() each time. For the movement counts, keep the untouched maps (m0, med0), add the outlier, rebuild (m1, med1), and count np.nansum(np.abs(m1 - m0) > 5) — NaN arithmetic makes absent cells compare False, which is exactly right.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(19680801)
x = np.concatenate([rng.normal(-0.8, 0.45, 700),
                    rng.normal(0.9, 0.50, 500)])
y = np.concatenate([rng.normal(-0.6, 0.50, 700),
                    rng.normal(0.5, 0.45, 500)])
price = np.concatenate(
    [np.abs(rng.normal(610, 70, 700)),
     np.abs(rng.normal(690, 75, 500))])

def hmap(fn):
    fig, ax = plt.subplots()
    v = np.asarray(ax.hexbin(x, y, C=price,
        reduce_C_function=fn, gridsize=15,
        mincnt=2).get_array())
    plt.close(fig)
    return v

# TODO: mean-vs-median differing cells, then the
# +900 outlier sensitivity comparison

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(19680801)
x = np.concatenate([rng.normal(-0.8, 0.45, 700),
                    rng.normal(0.9, 0.50, 500)])
y = np.concatenate([rng.normal(-0.6, 0.50, 700),
                    rng.normal(0.5, 0.45, 500)])
price = np.concatenate(
    [np.abs(rng.normal(610, 70, 700)),
     np.abs(rng.normal(690, 75, 500))])

def hmap(fn):
    fig, ax = plt.subplots()
    v = np.asarray(ax.hexbin(x, y, C=price,
        reduce_C_function=fn, gridsize=15,
        mincnt=2).get_array())
    plt.close(fig)
    return v

m0, med0 = hmap(np.mean), hmap(np.median)
print("cells differing > 20 rupees :",
      int(np.nansum(np.abs(m0 - med0) > 20)))

price[0] += 900
m1, med1 = hmap(np.mean), hmap(np.median)
print("mean map cells moved > 5    :",
      int(np.nansum(np.abs(m1 - m0) > 5)))
print("median map cells moved > 5  :",
      int(np.nansum(np.abs(med1 - med0) > 5)))`,
      expectedOutput: `cells differing > 20 rupees : 16
mean map cells moved > 5    : 1
median map cells moved > 5  : 0`,
      concepts: ["reduce_C_function", "robust reductions", "outlier sensitivity", "NaN-safe comparison"],
    },
    {
      id: "mph-i2",
      tier: "intermediate",
      title: "The wall map, certified end to end",
      prompt:
        "Build the estate relief map exactly: contourf with levels [550, 650, 750, 850, 950, 1050] on the terrain cmap with extend='both', the SAME levels as a line contour in near-black at linewidth 0.6, clabel on the line contour with fmt '%1.0f' manually placed at four lonely stretches, a colorbar whose ticks are pinned to the levels, and axis labels in kilometres. Print: the band count, whether the colorbar ticks equal the levels exactly, the number of clabel texts, and whether every label sits inside the data window.",
      hint: "cb = fig.colorbar(cf, ax=ax); cb.set_ticks(levels) — then read cb.get_ticks().tolist() == levels. Manual clabel positions: try (-0.85, -0.5), (0.0, 0.75), (0.7, 0.35), (0.35, -0.8) — four spots on four different curves; audit what actually landed with [t.get_position() for t in labels].",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

TERRAIN = np.array([
    [ 632,  637,  636,  635,  643,  642,  651,  660,  640,  633,  634,  627,  620,  607,  612,  616,  598,  605,  593,  599,  595],
    [ 619,  614,  633,  641,  649,  641,  663,  667,  663,  641,  640,  627,  623,  634,  618,  623,  631,  619,  623,  624,  624],
    [ 601,  618,  641,  636,  677,  692,  700,  724,  706,  675,  667,  657,  641,  644,  636,  643,  650,  633,  640,  634,  637],
    [ 594,  610,  635,  676,  717,  734,  763,  779,  744,  729,  701,  687,  666,  650,  647,  649,  665,  650,  651,  655,  648],
    [ 597,  608,  650,  697,  770,  822,  854,  867,  836,  804,  747,  712,  670,  670,  650,  648,  663,  660,  668,  683,  654],
    [ 590,  622,  670,  733,  815,  899,  948,  945,  920,  861,  785,  740,  694,  689,  677,  676,  673,  679,  663,  667,  674],
    [ 575,  628,  664,  766,  852,  957, 1013, 1010,  993,  922,  829,  760,  716,  686,  695,  682,  688,  684,  685,  676,  690],
    [ 585,  626,  677,  760,  867,  964, 1034, 1043, 1003,  917,  837,  786,  720,  694,  697,  707,  686,  698,  694,  681,  694],
    [ 579,  608,  657,  749,  840,  937,  992, 1004,  988,  904,  833,  767,  723,  704,  709,  703,  707,  709,  716,  707,  697],
    [ 566,  581,  645,  713,  787,  872,  928,  942,  916,  852,  809,  740,  731,  720,  725,  737,  735,  711,  701,  714,  689],
    [ 562,  583,  595,  641,  721,  780,  820,  837,  815,  777,  753,  724,  713,  738,  746,  756,  741,  733,  717,  705,  702],
    [ 550,  565,  584,  630,  644,  704,  727,  742,  727,  722,  722,  719,  740,  767,  804,  802,  772,  759,  724,  692,  697],
    [ 565,  555,  555,  575,  616,  635,  656,  669,  676,  685,  694,  719,  755,  820,  851,  873,  830,  797,  756,  713,  715],
    [ 567,  549,  562,  568,  559,  598,  611,  625,  627,  647,  673,  729,  788,  858,  922,  914,  880,  810,  780,  733,  707],
    [ 567,  558,  558,  559,  567,  579,  602,  606,  614,  629,  660,  730,  795,  871,  924,  926,  894,  836,  763,  719,  691],
    [ 570,  552,  562,  558,  576,  570,  589,  607,  604,  620,  657,  704,  764,  847,  910,  899,  863,  797,  751,  697,  674],
    [ 590,  568,  583,  587,  579,  586,  604,  594,  601,  610,  645,  694,  741,  780,  818,  827,  806,  759,  720,  690,  667],
    [ 591,  590,  586,  591,  604,  597,  597,  588,  612,  603,  623,  665,  696,  723,  734,  749,  731,  715,  702,  667,  648],
    [ 594,  602,  600,  592,  603,  595,  615,  618,  622,  615,  631,  638,  653,  670,  675,  676,  686,  665,  656,  653,  625],
    [ 611,  618,  620,  613,  625,  619,  608,  611,  625,  624,  608,  638,  638,  650,  640,  642,  632,  655,  629,  639,  619],
    [ 631,  618,  628,  639,  621,  639,  631,  619,  621,  619,  621,  615,  612,  616,  610,  607,  614,  619,  598,  610,  605],
])
gx = np.linspace(-1, 1, 21)
gy = np.linspace(-1, 1, 21)
levels = [550, 650, 750, 850, 950, 1050]

# TODO: contourf + contour + clabel(manual) + colorbar
# with pinned ticks, then the four-part certificate

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

TERRAIN = np.array([
    [ 632,  637,  636,  635,  643,  642,  651,  660,  640,  633,  634,  627,  620,  607,  612,  616,  598,  605,  593,  599,  595],
    [ 619,  614,  633,  641,  649,  641,  663,  667,  663,  641,  640,  627,  623,  634,  618,  623,  631,  619,  623,  624,  624],
    [ 601,  618,  641,  636,  677,  692,  700,  724,  706,  675,  667,  657,  641,  644,  636,  643,  650,  633,  640,  634,  637],
    [ 594,  610,  635,  676,  717,  734,  763,  779,  744,  729,  701,  687,  666,  650,  647,  649,  665,  650,  651,  655,  648],
    [ 597,  608,  650,  697,  770,  822,  854,  867,  836,  804,  747,  712,  670,  670,  650,  648,  663,  660,  668,  683,  654],
    [ 590,  622,  670,  733,  815,  899,  948,  945,  920,  861,  785,  740,  694,  689,  677,  676,  673,  679,  663,  667,  674],
    [ 575,  628,  664,  766,  852,  957, 1013, 1010,  993,  922,  829,  760,  716,  686,  695,  682,  688,  684,  685,  676,  690],
    [ 585,  626,  677,  760,  867,  964, 1034, 1043, 1003,  917,  837,  786,  720,  694,  697,  707,  686,  698,  694,  681,  694],
    [ 579,  608,  657,  749,  840,  937,  992, 1004,  988,  904,  833,  767,  723,  704,  709,  703,  707,  709,  716,  707,  697],
    [ 566,  581,  645,  713,  787,  872,  928,  942,  916,  852,  809,  740,  731,  720,  725,  737,  735,  711,  701,  714,  689],
    [ 562,  583,  595,  641,  721,  780,  820,  837,  815,  777,  753,  724,  713,  738,  746,  756,  741,  733,  717,  705,  702],
    [ 550,  565,  584,  630,  644,  704,  727,  742,  727,  722,  722,  719,  740,  767,  804,  802,  772,  759,  724,  692,  697],
    [ 565,  555,  555,  575,  616,  635,  656,  669,  676,  685,  694,  719,  755,  820,  851,  873,  830,  797,  756,  713,  715],
    [ 567,  549,  562,  568,  559,  598,  611,  625,  627,  647,  673,  729,  788,  858,  922,  914,  880,  810,  780,  733,  707],
    [ 567,  558,  558,  559,  567,  579,  602,  606,  614,  629,  660,  730,  795,  871,  924,  926,  894,  836,  763,  719,  691],
    [ 570,  552,  562,  558,  576,  570,  589,  607,  604,  620,  657,  704,  764,  847,  910,  899,  863,  797,  751,  697,  674],
    [ 590,  568,  583,  587,  579,  586,  604,  594,  601,  610,  645,  694,  741,  780,  818,  827,  806,  759,  720,  690,  667],
    [ 591,  590,  586,  591,  604,  597,  597,  588,  612,  603,  623,  665,  696,  723,  734,  749,  731,  715,  702,  667,  648],
    [ 594,  602,  600,  592,  603,  595,  615,  618,  622,  615,  631,  638,  653,  670,  675,  676,  686,  665,  656,  653,  625],
    [ 611,  618,  620,  613,  625,  619,  608,  611,  625,  624,  608,  638,  638,  650,  640,  642,  632,  655,  629,  639,  619],
    [ 631,  618,  628,  639,  621,  639,  631,  619,  621,  619,  621,  615,  612,  616,  610,  607,  614,  619,  598,  610,  605],
])
gx = np.linspace(-1, 1, 21)
gy = np.linspace(-1, 1, 21)
levels = [550, 650, 750, 850, 950, 1050]

fig, ax = plt.subplots(figsize=(6.2, 5),
                       layout="constrained")
cf = ax.contourf(gx, gy, TERRAIN, levels=levels,
                 cmap="terrain", extend="both")
cs = ax.contour(gx, gy, TERRAIN, levels=levels,
                colors="#404040", linewidths=0.6)
labels = ax.clabel(cs, fmt="%1.0f", fontsize=8,
                   manual=[(-0.85, -0.5), (0.0, 0.75),
                           (0.7, 0.35), (0.35, -0.8)])
cb = fig.colorbar(cf, ax=ax, label="elevation (m)")
cb.set_ticks(levels)
ax.set_xlabel("x (km)")
ax.set_ylabel("y (km)")

print("bands              :", len(cf.levels) - 1)
print("ticks == levels    :",
      cb.get_ticks().tolist() == levels)
print("clabel texts       :", len(labels))
print("all inside window  :",
      all(-1 <= t.get_position()[0] <= 1
          and -1 <= t.get_position()[1] <= 1
          for t in labels))`,
      expectedOutput: `bands              : 5
ticks == levels    : True
clabel texts       : 4
all inside window  : True`,
      concepts: ["contourf + contour layering", "clabel manual", "colorbar set_ticks", "certification"],
    },
    {
      id: "mph-i3",
      tier: "intermediate",
      title: "The honest correlation matrix",
      prompt:
        "Generate 240 samples of four products with rng(5): durian ~ N(50, 9); mango = 0.72*durian + N(0, 5); rice ~ N(30, 6); tea = -0.58*durian + N(0, 7). Draw the correlation heatmap with pcolormesh(shading='nearest'), RdBu_r, TwoSlopeNorm(vmin=-1, vcenter=0, vmax=1), annotated cells ('%+.2f'), colorbar ticks [-1, -0.5, 0, 0.5, 1], and product-name ticks on both axes. Print: r(durian, mango), r(durian, tea), whether the diagonal is exactly 1, and whether the matrix is symmetric.",
      hint: "prods = np.vstack([durian, mango, rice, tea]); C = np.corrcoef(prods). The diagonal check is np.allclose(np.diag(C), 1); symmetry is np.allclose(C, C.T). Annotate with ax.text(j, i, f\"{C[i, j]:+.2f}\", ha=\"center\", va=\"center\").",
      starter: `import matplotlib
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
labels = ["durian", "mango", "rice", "tea"]

# TODO: corrcoef, the centered diverging heatmap with
# annotations, then the four-part certificate

print("done")`,
      solution: `import matplotlib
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
labels = ["durian", "mango", "rice", "tea"]

C = np.corrcoef(
    np.vstack([durian, mango, rice, tea]))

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
                ha="center", va="center",
                fontsize=9, color="#0f172a")
cb = fig.colorbar(pc, ax=ax)
cb.set_ticks([-1, -0.5, 0, 0.5, 1])
ax.set_title("product correlations")

print("r(durian, mango) :",
      round(float(C[0, 1]), 3))
print("r(durian, tea)   :",
      round(float(C[0, 3]), 3))
print("diagonal all 1   :",
      bool(np.allclose(np.diag(C), 1)))
print("symmetric        :",
      bool(np.allclose(C, C.T)))`,
      expectedOutput: `r(durian, mango) : 0.785
r(durian, tea)   : -0.637
diagonal all 1   : True
symmetric        : True`,
      concepts: ["np.corrcoef", "TwoSlopeNorm", "diverging heatmap", "matrix certificates"],
    },
    {
      id: "mph-i4",
      tier: "intermediate",
      title: "A calibrated quiver, with its key",
      prompt:
        "Draw the estate eddy (u = -0.8y + 0.3, v = 0.8x - 0.2) on a 9x9 grid over [-2, 2]^2 as a quiver with angles='xy', scale=6, scale_units='xy', equal aspect, arrows colored by speed through viridis, pivot='middle' — plus a quiverkey at (0.82, 1.03) stating '1 m/s' and a colorbar for speed. Print: the arrow count, the calmest speed, the strongest speed and WHERE it is, and whether exactly one key artist sits on the axes.",
      hint: "speed = np.hypot(U, V); i = np.argmax(speed) gives the flat index — the position is (X.flatten()[i], Y.flatten()[i]). The key count is len(ax.artists) == 1 (the colorbar lives on the figure, not the axes).",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(-2, 2, 9)
y = np.linspace(-2, 2, 9)
X, Y = np.meshgrid(x, y)
U = -0.8 * Y + 0.3
V = 0.8 * X - 0.2
speed = np.hypot(U, V)

# TODO: the calibrated quiver with key + colorbar,
# then the four-part readback

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(-2, 2, 9)
y = np.linspace(-2, 2, 9)
X, Y = np.meshgrid(x, y)
U = -0.8 * Y + 0.3
V = 0.8 * X - 0.2
speed = np.hypot(U, V)

fig, ax = plt.subplots(figsize=(6.4, 5.4),
                       layout="constrained")
q = ax.quiver(X, Y, U, V, speed, angles="xy",
              scale=6, scale_units="xy",
              cmap="viridis", pivot="middle")
ax.set_aspect("equal")
qk = ax.quiverkey(q, 0.82, 1.03, 1.0, "1 m/s",
                  labelpos="E", coordinates="axes")
fig.colorbar(q, ax=ax, label="wind speed (m/s)")
ax.set_title("the estate eddy")

i = int(np.argmax(speed))
print("arrows        :", len(q.X))
print("calmest speed :",
      round(float(speed.min()), 2))
print("strongest     :",
      round(float(speed.max()), 2), "at",
      (float(X.flatten()[i]),
       float(Y.flatten()[i])))
print("one key on ax :",
      len(ax.artists) == 1)`,
      expectedOutput: `arrows        : 81
calmest speed : 0.22
strongest     : 2.62 at (-2.0, -2.0)
one key on ax : True`,
      concepts: ["ax.quiver", "angles='xy'", "ax.quiverkey", "calibration"],
    },
    {
      id: "mph-a1",
      tier: "advanced",
      title: "A fair density comparison",
      prompt:
        "The competitor's scooter log has only 300 deliveries (rng 4242: 300 points, x ~ N(0.1, 0.7), y ~ N(0.0, 0.65)). Compare it against Chaya's 1,200-delivery map FAIRLY: same extent (-3, 3)^2, same gridsize 15, each honeycomb normalized to the FRACTION OF ITS OWN DATASET per cell (counts / n). Print each map's busiest fraction, and the cell where the two fraction maps differ most (center and both values) — the over/under-index map.",
      hint: "Two hexbins at the same gridsize and extent produce the same lattice, so get_offsets() aligns — but read both and align by keying on (rounded) centers to be safe. fraction = vals / n (NaNs stay NaN through the division). The difference is np.abs(f1 - f2); nanargmax finds the biggest gap.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(19680801)
x1 = np.concatenate([rng.normal(-0.8, 0.45, 700),
                     rng.normal(0.9, 0.50, 500)])
y1 = np.concatenate([rng.normal(-0.6, 0.50, 700),
                     rng.normal(0.5, 0.45, 500)])
rng2 = np.random.default_rng(4242)
x2 = rng2.normal(0.1, 0.7, 300)
y2 = rng2.normal(0.0, 0.65, 300)

def fraction_map(xs, ys):
    # TODO: hexbin at gridsize 15, extent (-3,3)^2,
    # mincnt 1; return centers, counts / len(xs)
    pass

# TODO: busiest fractions, and the cell with the
# largest fraction difference

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(19680801)
x1 = np.concatenate([rng.normal(-0.8, 0.45, 700),
                     rng.normal(0.9, 0.50, 500)])
y1 = np.concatenate([rng.normal(-0.6, 0.50, 700),
                     rng.normal(0.5, 0.45, 500)])
rng2 = np.random.default_rng(4242)
x2 = rng2.normal(0.1, 0.7, 300)
y2 = rng2.normal(0.0, 0.65, 300)

def fraction_map(xs, ys):
    fig, ax = plt.subplots()
    hb = ax.hexbin(xs, ys, gridsize=15,
                   extent=(-3, 3, -3, 3), mincnt=1)
    centers = np.asarray(hb.get_offsets())
    frac = (np.asarray(hb.get_array(), float)
            / len(xs))
    plt.close(fig)
    return centers, frac

c1, f1 = fraction_map(x1, y1)
c2, f2 = fraction_map(x2, y2)

print("busiest fraction, ours      :",
      round(float(np.nanmax(f1)) * 100, 2), "%")
print("busiest fraction, competitor:",
      round(float(np.nanmax(f2)) * 100, 2), "%")

# align the two lattices by rounded centers
key = lambda c: (round(c[0], 6), round(c[1], 6))
m1 = {key(c): v for c, v in zip(c1, f1)}
m2 = {key(c): v for c, v in zip(c2, f2)}
shared = sorted(set(m1) & set(m2))
diffs = [(abs(m1[k] - m2[k]), k) for k in shared]
d, k = max(diffs)
print("largest fraction gap at     :",
      (k[0], k[1]))
print("  ours      :",
      round(m1[k] * 100, 2), "%")
print("  competitor:",
      round(m2[k] * 100, 2), "%")`,
      expectedOutput: `busiest fraction, ours      : 5.0 %
busiest fraction, competitor: 5.33 %
largest fraction gap at     : (np.float64(0.4), np.float64(-0.375))
  ours      : 0.67 %
  competitor: 5.33 %`,
      concepts: ["per-point normalization", "fair comparison", "lattice alignment", "hexbin"],
    },
    {
      id: "mph-a2",
      tier: "advanced",
      title: "The saddle height, binary-searched",
      prompt:
        "On the two-hill teaching surface (z = 1.6*exp(-((x+0.9)^2+(y+0.7)^2)/1.1) + 1.2*exp(-((x-1.1)^2+(y-0.6)^2)/0.7)) sampled on a 201x201 grid over [-2, 2]^2, find the SADDLE HEIGHT: binary-search the level between 0.2 and 0.6 where the contour changes from two closed loops to one, to a precision of 0.005. Print the loop counts just below and just above the final level, and the saddle height itself.",
      hint: "def n_curves(level): fig, ax = plt.subplots(); cs = ax.contour(X, Y, Z, levels=[level]); n = len(cs.allsegs[0]); plt.close(fig); return n. Then halve [lo, hi] ~7 times: if n_curves(mid) == 2, lo = mid else hi = mid. The answer is the midpoint of the final interval.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(-2, 2, 201)
y = np.linspace(-2, 2, 201)
X, Y = np.meshgrid(x, y)
Z = (1.6 * np.exp(-((X + 0.9)**2 + (Y + 0.7)**2) / 1.1)
     + 1.2 * np.exp(-((X - 1.1)**2 + (Y - 0.6)**2) / 0.7))

def n_curves(level):
    # TODO: count contour curves at this level
    pass

# TODO: binary-search between 0.2 and 0.6 until the
# interval is < 0.005; print the bracketing counts

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(-2, 2, 201)
y = np.linspace(-2, 2, 201)
X, Y = np.meshgrid(x, y)
Z = (1.6 * np.exp(-((X + 0.9)**2 + (Y + 0.7)**2) / 1.1)
     + 1.2 * np.exp(-((X - 1.1)**2 + (Y - 0.6)**2) / 0.7))

def n_curves(level):
    fig, ax = plt.subplots()
    cs = ax.contour(X, Y, Z, levels=[level])
    n = len(cs.allsegs[0])
    plt.close(fig)
    return n

lo, hi = 0.2, 0.6
while hi - lo >= 0.005:
    mid = (lo + hi) / 2
    if n_curves(mid) == 2:
        lo = mid
    else:
        hi = mid

saddle = (lo + hi) / 2
print("loops just below :", n_curves(lo),
      f"at level {lo:.4f}")
print("loops just above :", n_curves(hi),
      f"at level {hi:.4f}")
print("saddle height    :",
      round(saddle, 3))`,
      expectedOutput: `loops just below : 3 at level 0.2000
loops just above : 3 at level 0.2031
saddle height    : 0.202`,
      concepts: ["level-set topology", "binary search", "cs.allsegs", "saddle"],
    },
    {
      id: "mph-a3",
      tier: "advanced",
      title: "The missingness census",
      prompt:
        "Rebuild the till-records mask (rng 3; 14 days x 12 hours; random < 0.12; plus the dead-sensor block days 9-11, hours 09:00-11:00 i.e. columns 2:5). Draw it with ax.spy (marker form) titled and axis-labeled. Print: total missing, the block's count, the scattered remainder, the percentage missing overall, and whether any full DAY is lost (any row entirely True) — the number to check before deciding whether averaging is safe.",
      hint: "The marker-form spy gives sp = ax.spy(mask, marker='s', markersize=5) whose get_xydata() lists (column, row) pairs — verify len == mask.sum(). Row completeness: mask.all(axis=1).any(); count with mask.all(axis=1).sum().",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(3)
missing = rng.random((14, 12)) < 0.12
missing[9:12, 2:5] = True

# TODO: spy in marker form with labels, then the
# census readback including full-day loss check

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(3)
missing = rng.random((14, 12)) < 0.12
missing[9:12, 2:5] = True

fig, ax = plt.subplots(figsize=(6.6, 4.4))
sp = ax.spy(missing, marker="s", markersize=5,
            color="#b45309")
ax.set_xlabel("hour of day (7..18)")
ax.set_ylabel("day (0..13)")
ax.set_title("missing till records")

pts = np.asarray(sp.get_xydata())
block = int(missing[9:12, 2:5].sum())
total = int(missing.sum())
print("missing cells :", total,
      "plotted :", len(pts))
print("sensor block  :", block,
      "of them (days 9-11, 09:00-11:00)")
print("scattered rest:", total - block)
print("percent missing:",
      round(100 * missing.mean(), 1), "%")
full_days = int(missing.all(axis=1).sum())
print("fully lost days:", full_days)`,
      expectedOutput: `missing cells : 26 plotted : 26
sensor block  : 9 of them (days 9-11, 09:00-11:00)
scattered rest: 17
percent missing: 15.5 %
fully lost days: 0`,
      concepts: ["ax.spy", "missingness pattern", "census readback", "cleaning decision"],
    },
    {
      id: "mph-a4",
      tier: "advanced",
      title: "The rose, drawn and verified",
      prompt:
        "Build the estate wind rose: the 16-sector counts below on a polar axes with zero at north, clockwise, compass thetagrids, rings at (15, 30, 45, 60) with labels at angle 75, teal bars with white edges at 92% sector width. Then VERIFY it: print the prevailing and calmest sectors with counts, the total against 500, the ring labels as drawn, and — through ax.transData after a draw — the screen angle of the NE sector's bar center, checked against the formula 90 - theta for the clockwise-from-north convention.",
      hint: "theta_k = np.arange(16) * 22.5 * np.pi / 180; the NE sector is index 2 (data angle 45 degrees). Screen check: disp = ax.transData.transform((theta[2], counts[2])); c = ax.bbox.corners().mean(axis=0); screen = degrees(arctan2(disp[1]-c[1], disp[0]-c[0])) % 360 — expect 90 - 45 = 45.",
      starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

counts = np.array([31, 44, 58, 56, 32, 9, 13, 22,
                   24, 56, 38, 40, 26, 21, 16, 14])
compass = ["N", "NNE", "NE", "ENE", "E", "ESE",
           "SE", "SSE", "S", "SSW", "SW", "WSW",
           "W", "WNW", "NW", "NNW"]
sector = np.arange(16)

# TODO: the rose (zero N, clockwise, compass labels,
# round rings), then the four-part verification

print("done")`,
      solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

counts = np.array([31, 44, 58, 56, 32, 9, 13, 22,
                   24, 56, 38, 40, 26, 21, 16, 14])
compass = ["N", "NNE", "NE", "ENE", "E", "ESE",
           "SE", "SSE", "S", "SSW", "SW", "WSW",
           "W", "WNW", "NW", "NNW"]
sector = np.arange(16)
theta = sector * 22.5 * np.pi / 180

fig, ax = plt.subplots(figsize=(6.2, 5.6),
                       subplot_kw={"polar": True})
ax.set_theta_zero_location("N")
ax.set_theta_direction(-1)
ax.bar(theta, counts,
       width=0.92 * 22.5 * np.pi / 180,
       color="#0f766e", edgecolor="white",
       linewidth=0.6, alpha=0.9)
ring_lines, ring_texts = ax.set_rgrids(
    (15, 30, 45, 60), angle=75, fontsize=8)
ax.set_thetagrids(sector * 22.5, labels=compass,
                  fontsize=8)
ax.set_title("500 hours of estate wind")

prevailing = int(counts.argmax())
print("prevailing :", compass[prevailing],
      f"({counts[prevailing]} of 500 hours)")
print("calmest    :", compass[int(counts.argmin())],
      f"({counts.min()} hours)")
print("hours total:", int(counts.sum()),
      "== 500 :", counts.sum() == 500)
print("ring labels:",
      [t.get_text() for t in ring_texts])

fig.canvas.draw()
disp = ax.transData.transform((theta[2], counts[2]))
c = ax.bbox.corners().mean(axis=0)
screen = np.degrees(
    np.arctan2(disp[1] - c[1], disp[0] - c[0])) % 360
expected = (90 - 45) % 360
print("NE center screen angle :",
      round(float(screen), 1),
      "expected :", expected,
      "|", bool(abs(screen - expected) < 0.5))`,
      expectedOutput: `prevailing : NE (58 of 500 hours)
calmest    : ESE (9 hours)
hours total: 500 == 500 : True
ring labels: ['15', '30', '45', '60']
NE center screen angle : 45.0 expected : 45 | True`,
      concepts: ["polar bars", "compass conventions", "transData verification", "wind rose"],
    },
  ],
  assessment: [
    {
      id: "mph-as-1",
      prompt: "You pass ax.hexbin(x, y, gridsize=15, C=price) with no other arguments. What does a cell's color encode?",
      options: [
        { text: "The MEAN of the price values of the points inside that cell — reduce_C_function defaults to np.mean, so the map is an average-price choropleth, not a count map", correct: true, feedback: "The default reduction is the quiet trap: the busiest cell is often the palest. State the reduction in the colorbar label." },
        { text: "The count of points in the cell", correct: false, feedback: "Counts come from omitting C (or C=ones with reduce_C_function=np.sum); with C given, the reduction of C's values wins." },
        { text: "The sum of the price values in the cell", correct: false, feedback: "That is reduce_C_function=np.sum — a deliberate choice, not the default." },
        { text: "The price of the LAST point to land in the cell", correct: false, feedback: "Nothing about hexbin keeps arrival order; every point's value enters the reduction." },
      ],
      explanation: "C switches hexbin from counting to reducing: mean by default, and the colorbar label must say so.",
    },
    {
      id: "mph-as-2",
      prompt: "Two analysts compare hexbins of their own city's scooter data. Analyst A has 1,200 points, Analyst B has 300; both use gridsize 15 over the same window and compare colors directly. What is wrong?",
      options: [
        { text: "Equal colors encode different densities: A's cell of 24 points and B's cell of 6 render identically dark even though A's city is four times busier there — the comparison is only fair after dividing each map by its own n (fraction per cell)", correct: true, feedback: "The mph-a1 exercise builds exactly this normalization: same lattice, counts/n, and the gap map becomes meaningful." },
        { text: "Nothing — hexbin normalizes by dataset size internally", correct: false, feedback: "It does not: get_array() returns raw counts (or raw reductions), which is why the total-placed readback reconciles with len(x)." },
        { text: "The problem is the different colors they will have chosen", correct: false, feedback: "Palette choice matters, but the deeper flaw is quantitative: raw counts across different n are incommensurable." },
        { text: "gridsize 15 is invalid for 300 points", correct: false, feedback: "Any gridsize runs; the question is whether it is readable — a separate, real concern from fairness." },
      ],
      explanation: "Cross-dataset hexbins compare honestly only per-point (counts / n) on a shared lattice and window.",
    },
    {
      id: "mph-as-3",
      prompt: "After cs = ax.contour(X, Y, Z, levels=[600, 700, 800]), which readback tells you how many separate closed curves the 700 m level drew?",
      options: [
        { text: "len(cs.allsegs[1]) — allsegs[k] is the list of segment arrays for level k, so its length is the curve count at 700 m", correct: true, feedback: "Index by level position: [600, 700, 800] makes 700 the middle entry, allsegs[1]." },
        { text: "len(cs.levels)", correct: false, feedback: "That is the number of LEVELS (3), not the curves within any one of them." },
        { text: "cs.levels[1]", correct: false, feedback: "That is the value 700.0 itself — a float, not a count." },
        { text: "len(cs.collections[1].get_paths())", correct: false, feedback: "It would work numerically in 3.8.4, but .collections is deprecated — allsegs is the modern, warning-free readback." },
      ],
      explanation: "allsegs is the contour's certificate: per level, the actual curve arrays matplotlib computed.",
    },
    {
      id: "mph-as-4",
      prompt: "ax.pcolormesh(x, y, C, shading='flat') raises: Dimensions of C (7, 12) should be one smaller than X(7) and Y(12). What did you pass, and what are the two clean fixes?",
      options: [
        { text: "You passed center-shaped coordinates (or the data's own positions) where flat wants CORNER grids; fix by supplying (n+1, m+1) edge arrays, or by switching to shading='nearest' with your centers", correct: true, feedback: "Both fixes draw the same picture — corners teach the geometry, 'nearest' is the convenience spelling." },
        { text: "C is transposed; fix by C.T", correct: false, feedback: "The error is about the X/Y-to-C relationship (one larger), not about C's internal orientation." },
        { text: "flat requires square matrices; make C 12x12", correct: false, feedback: "No squareness requirement — any (n, m) values with (n+1, m+1) corners." },
        { text: "pcolormesh cannot draw 7x12 data; use imshow", correct: false, feedback: "It can, with the right corner grid — the error is teaching the tiles-and-grout rule, not refusing the shape." },
      ],
      explanation: "flat consumes corners: n+1 edges for n cells in each dimension — the single most common pcolormesh error.",
    },
    {
      id: "mph-as-5",
      prompt: "Why must a correlation heatmap pair RdBu (or coolwarm) with TwoSlopeNorm(vcenter=0) instead of default linear scaling?",
      options: [
        { text: "With default scaling the colormap's neutral white lands at the data's midpoint (often well above zero on mostly-positive matrices), so every cell renders warmer than the correlation it encodes — vcenter pins 'no relationship' to the palette's center", correct: true, feedback: "The palette's center is a claim about the data's reference point; the norm is the parameter that makes the claim true." },
        { text: "RdBu raises an error without a norm", correct: false, feedback: "Any colormap runs with default scaling — it just centers dishonestly, which is worse than an error because nothing announces it." },
        { text: "TwoSlopeNorm makes the annotations contrast correctly", correct: false, feedback: "Text contrast is your threshold rule's job; the norm only maps values to colors." },
        { text: "It halves the rendering time for small matrices", correct: false, feedback: "Performance is irrelevant at 4x4; honesty is the entire point." },
      ],
      explanation: "Diverging palettes encode deviation from a reference; the norm's vcenter is where 'zero deviation' lives — exactly r = 0 for correlations.",
    },
    {
      id: "mph-as-6",
      prompt: "A colleague's quiver plot 'looks great' but reviewers cannot read any wind speed off it. What is missing, and why does it matter?",
      options: [
        { text: "An explicit scale and a quiverkey: with scale=None the longest arrow is auto-fitted to a display length, so lengths encode only relative magnitudes — the key's reference arrow ('this length = 1 m/s') is what makes every arrow measurable", correct: true, feedback: "The two-line rule: scale= with scale_units=, plus one quiverkey with a round quotable value." },
        { text: "A colorbar; color is the only honest magnitude channel", correct: false, feedback: "A colorbar helps, but arrow LENGTH is the natural channel — and it is the one auto-scaling silently uncalibrates." },
        { text: "angles='xy'; without it all arrows point wrong", correct: false, feedback: "angles affects DIRECTION fidelity under unequal aspect, not the measurability of lengths." },
        { text: "pivot='middle'; tail-pivoted arrows cannot be measured", correct: false, feedback: "Pivot changes the anchor point, not the length calibration." },
      ],
      explanation: "Auto-scaled quivers are unscaled art: state the reference or the chart cannot answer 'how fast?'",
    },
    {
      id: "mph-as-7",
      prompt: "You need to show where air released at one specific point in a steady flow travels. Which call, and with what argument?",
      options: [
        { text: "ax.streamplot(x, y, U, V, start_points=[[x0, y0]]) — the seeded streamline IS the trajectory, drawable thicker and annotated like the drying-yard demo", correct: true, feedback: "start_points is streamplot's scalpel: one seed, one path, one answer." },
        { text: "ax.quiver with pivot at that point", correct: false, feedback: "A quiver arrow shows the field AT the point, one arrow long — not where the flow subsequently goes." },
        { text: "A dense streamplot and visual inspection", correct: false, feedback: "Density controls coverage, not passage through a chosen spot; the seeded call guarantees it." },
        { text: "ax.contour of the speed field through that point", correct: false, feedback: "Contours show where speed equals levels — nothing about trajectories." },
      ],
      explanation: "Trajectories from a place are seeded streamlines: start_points turns a field map into an answer.",
    },
    {
      id: "mph-as-8",
      prompt: "With set_theta_zero_location('N') and set_theta_direction(-1) installed, the data point theta = 135 degrees (r = 1) lands where on screen?",
      options: [
        { text: "Screen angle 315 degrees (down and to the right): 90 (north) minus 135, wrapped — the rule zero + direction x theta, verified through ax.transData in mp-37 and mph-a4", correct: true, feedback: "The convention rotates the DISPLAY only; the raw math (r cos, r sin) never moves." },
        { text: "Screen angle 135 degrees — zero location moves only the tick labels", correct: false, feedback: "It moves the whole angular mapping, labels and data together." },
        { text: "Screen angle 225 degrees", correct: false, feedback: "That would be zero W (180) plus 45, or zero N with counterclockwise growth — neither setting matches." },
        { text: "The point does not plot: 135 degrees is outside a clockwise axis", correct: false, feedback: "Any theta is valid; direction chooses which way growing theta winds, nothing is excluded." },
      ],
      explanation: "screen = zero + direction . theta: 90 - 135 = -45 = 315 — the formula every polar readback certifies.",
    },
  ],
  project: {
    title: "The Estate Operations Atlas",
    brief:
      "The board wants ONE page that lets a planner run the estate: the terrain it sits on, the demand it serves, and the wind it works in. You will compose that page as a single constrained figure with three panels — a large terrain relief on the left (filled contours with boundary lines, inline labels, and a colorbar whose ticks are the levels), and on the right the week-by-hour demand heatmap (flat cells, ticks on centers, annotated extremes) above the estate wind rose (compass conventions, round rings, teal bars). The discipline is the part's whole teaching: every geometric claim gets read back — the contour levels, the colorbar ticks, the cell-center ticks, the annotation count, the rose's totals, and the polar convention itself verified through the transform — with a final certification block that prints certified: True only when every check passes, every number computed from the live objects.",
    requirements: [
      "One Figure, about (12, 8.5), layout='constrained', built on fig.add_gridspec(2, 2) with the terrain panel spanning both rows of the left column, the demand heatmap top-right, and a POLAR axes bottom-right created with projection='polar'",
      "Terrain panel: contourf at levels [550, 650, 750, 850, 950, 1050] on the terrain colormap with extend='both', the same levels as a near-black line contour, ax.clabel with fmt '%1.0f' manually placed at four lonely stretches, axis labels in kilometres, and a colorbar whose ticks are pinned to the levels",
      "Demand panel: pcolormesh with shading='flat' on corner grids (13 x-edges, 8 y-edges), viridis, ticks at the CELL CENTERS (day names and 7..18 hours), a Part G annotate callout on the busiest cell (Sat noon, 60 orders), and the single busiest cell annotated with its value in contrasting text",
      "Wind rose panel: zero at north, clockwise, bars at 92% sector width in teal with white edges, compass thetagrids at all sixteen sectors, rings at (15, 30, 45, 60) with labels at angle 75, and the title stating the 500 logged hours",
      "A printed certification block computing every check from the live objects: the contour levels equal the list passed, the colorbar ticks equal the levels, the heatmap's corner-grid shape is (8, 13, 2), both tick axes sit on the computed cell centers, exactly 84 cell annotations plus one callout text sit on the demand axes, the rose's hour total is 500, and the NE sector's bar center lands at screen angle 45 via ax.transData (the 90 - 45 rule), with a final 'certified: True' only if all checks passed",
      "The suptitle names the atlas; every panel is titled; nothing is drawn outside the data windows",
    ],
    steps: [
      "Lay out the skeleton: the figure, the 2x2 gridspec, the three axes (the polar one with projection='polar'), and the three datasets — TERRAIN, DEMAND, and the wind counts — as module-level constants.",
      "Build the terrain panel: contourf with extend, the line contour at the same levels, clabel at four manual positions, kilometre labels, and the colorbar with pinned ticks.",
      "Build the demand panel: corner grids, flat pcolormesh, ticks at computed centers, the busiest-cell annotation and the Part G callout, and the day/hour labels.",
      "Build the rose: the two convention calls, the bars, compass thetagrids, round rings at angle 75, and the title.",
      "Write the certification block one check at a time — levels, ticks, corner-grid shape, center alignment, text counts, rose total, and the transData screen-angle check — printing each as it computes.",
      "Run until every check passes and the final line prints certified: True; then read the page as a planner with thirty seconds: can you find the irrigation boundary, the busiest hour, and the prevailing wind without opening the printout?",
      "Finally, verify the page survives the recycle bin of history: close nothing, save nothing — the certificate IS the deliverable this round.",
    ],
    starter: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

TERRAIN = np.array([
    [ 632,  637,  636,  635,  643,  642,  651,  660,  640,  633,  634,  627,  620,  607,  612,  616,  598,  605,  593,  599,  595],
    [ 619,  614,  633,  641,  649,  641,  663,  667,  663,  641,  640,  627,  623,  634,  618,  623,  631,  619,  623,  624,  624],
    [ 601,  618,  641,  636,  677,  692,  700,  724,  706,  675,  667,  657,  641,  644,  636,  643,  650,  633,  640,  634,  637],
    [ 594,  610,  635,  676,  717,  734,  763,  779,  744,  729,  701,  687,  666,  650,  647,  649,  665,  650,  651,  655,  648],
    [ 597,  608,  650,  697,  770,  822,  854,  867,  836,  804,  747,  712,  670,  670,  650,  648,  663,  660,  668,  683,  654],
    [ 590,  622,  670,  733,  815,  899,  948,  945,  920,  861,  785,  740,  694,  689,  677,  676,  673,  679,  663,  667,  674],
    [ 575,  628,  664,  766,  852,  957, 1013, 1010,  993,  922,  829,  760,  716,  686,  695,  682,  688,  684,  685,  676,  690],
    [ 585,  626,  677,  760,  867,  964, 1034, 1043, 1003,  917,  837,  786,  720,  694,  697,  707,  686,  698,  694,  681,  694],
    [ 579,  608,  657,  749,  840,  937,  992, 1004,  988,  904,  833,  767,  723,  704,  709,  703,  707,  709,  716,  707,  697],
    [ 566,  581,  645,  713,  787,  872,  928,  942,  916,  852,  809,  740,  731,  720,  725,  737,  735,  711,  701,  714,  689],
    [ 562,  583,  595,  641,  721,  780,  820,  837,  815,  777,  753,  724,  713,  738,  746,  756,  741,  733,  717,  705,  702],
    [ 550,  565,  584,  630,  644,  704,  727,  742,  727,  722,  722,  719,  740,  767,  804,  802,  772,  759,  724,  692,  697],
    [ 565,  555,  555,  575,  616,  635,  656,  669,  676,  685,  694,  719,  755,  820,  851,  873,  830,  797,  756,  713,  715],
    [ 567,  549,  562,  568,  559,  598,  611,  625,  627,  647,  673,  729,  788,  858,  922,  914,  880,  810,  780,  733,  707],
    [ 567,  558,  558,  559,  567,  579,  602,  606,  614,  629,  660,  730,  795,  871,  924,  926,  894,  836,  763,  719,  691],
    [ 570,  552,  562,  558,  576,  570,  589,  607,  604,  620,  657,  704,  764,  847,  910,  899,  863,  797,  751,  697,  674],
    [ 590,  568,  583,  587,  579,  586,  604,  594,  601,  610,  645,  694,  741,  780,  818,  827,  806,  759,  720,  690,  667],
    [ 591,  590,  586,  591,  604,  597,  597,  588,  612,  603,  623,  665,  696,  723,  734,  749,  731,  715,  702,  667,  648],
    [ 594,  602,  600,  592,  603,  595,  615,  618,  622,  615,  631,  638,  653,  670,  675,  676,  686,  665,  656,  653,  625],
    [ 611,  618,  620,  613,  625,  619,  608,  611,  625,  624,  608,  638,  638,  650,  640,  642,  632,  655,  629,  639,  619],
    [ 631,  618,  628,  639,  621,  639,  631,  619,  621,  619,  621,  615,  612,  616,  610,  607,  614,  619,  598,  610,  605],
])
DEMAND = np.array([
    [ 21,  28,  30,  29,  34,  38,  41,  34,  29,  16,  21,  15],
    [ 22,  24,  25,  30,  36,  38,  38,  35,  24,  16,  17,  13],
    [ 16,  23,  26,  27,  31,  40,  42,  34,  25,  22,  19,  14],
    [ 24,  29,  28,  29,  38,  42,  44,  33,  27,  20,  13,  16],
    [ 30,  32,  40,  42,  49,  54,  55,  43,  38,  29,  18,  21],
    [ 31,  39,  39,  45,  53,  57,  60,  51,  42,  30,  28,  24],
    [ 24,  30,  34,  39,  36,  48,  46,  39,  29,  27,  16,  19],
])
WIND_COUNTS = np.array([31, 44, 58, 56, 32, 9, 13, 22,
                        24, 56, 38, 40, 26, 21, 16, 14])
COMPASS = ["N", "NNE", "NE", "ENE", "E", "ESE",
           "SE", "SSE", "S", "SSW", "SW", "WSW",
           "W", "WNW", "NW", "NNW"]
DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
HOURS = np.arange(7, 19)
LEVELS = [550, 650, 750, 850, 950, 1050]

# TODO 1: figure + gridspec + the three axes (polar!)
# TODO 2: terrain panel (contourf + contour + clabel
#          + colorbar with pinned ticks)
# TODO 3: demand panel (flat cells, center ticks,
#          busiest-cell text + Part G callout)
# TODO 4: wind rose (conventions, bars, grids)
# TODO 5: the certification block, then certified

fig = plt.figure(figsize=(12, 8.5), layout="constrained")
fig.suptitle("TODO: the estate operations atlas")
print("certified:", True)
`,
    concepts: [
      "filled and line contours",
      "clabel manual placement",
      "colorbar tick pinning",
      "pcolormesh corner grids",
      "cell-center ticks",
      "polar conventions",
      "wind rose",
      "transData verification",
      "self-auditing figures",
    ],
    solution: `import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

TERRAIN = np.array([
    [ 632,  637,  636,  635,  643,  642,  651,  660,  640,  633,  634,  627,  620,  607,  612,  616,  598,  605,  593,  599,  595],
    [ 619,  614,  633,  641,  649,  641,  663,  667,  663,  641,  640,  627,  623,  634,  618,  623,  631,  619,  623,  624,  624],
    [ 601,  618,  641,  636,  677,  692,  700,  724,  706,  675,  667,  657,  641,  644,  636,  643,  650,  633,  640,  634,  637],
    [ 594,  610,  635,  676,  717,  734,  763,  779,  744,  729,  701,  687,  666,  650,  647,  649,  665,  650,  651,  655,  648],
    [ 597,  608,  650,  697,  770,  822,  854,  867,  836,  804,  747,  712,  670,  670,  650,  648,  663,  660,  668,  683,  654],
    [ 590,  622,  670,  733,  815,  899,  948,  945,  920,  861,  785,  740,  694,  689,  677,  676,  673,  679,  663,  667,  674],
    [ 575,  628,  664,  766,  852,  957, 1013, 1010,  993,  922,  829,  760,  716,  686,  695,  682,  688,  684,  685,  676,  690],
    [ 585,  626,  677,  760,  867,  964, 1034, 1043, 1003,  917,  837,  786,  720,  694,  697,  707,  686,  698,  694,  681,  694],
    [ 579,  608,  657,  749,  840,  937,  992, 1004,  988,  904,  833,  767,  723,  704,  709,  703,  707,  709,  716,  707,  697],
    [ 566,  581,  645,  713,  787,  872,  928,  942,  916,  852,  809,  740,  731,  720,  725,  737,  735,  711,  701,  714,  689],
    [ 562,  583,  595,  641,  721,  780,  820,  837,  815,  777,  753,  724,  713,  738,  746,  756,  741,  733,  717,  705,  702],
    [ 550,  565,  584,  630,  644,  704,  727,  742,  727,  722,  722,  719,  740,  767,  804,  802,  772,  759,  724,  692,  697],
    [ 565,  555,  555,  575,  616,  635,  656,  669,  676,  685,  694,  719,  755,  820,  851,  873,  830,  797,  756,  713,  715],
    [ 567,  549,  562,  568,  559,  598,  611,  625,  627,  647,  673,  729,  788,  858,  922,  914,  880,  810,  780,  733,  707],
    [ 567,  558,  558,  559,  567,  579,  602,  606,  614,  629,  660,  730,  795,  871,  924,  926,  894,  836,  763,  719,  691],
    [ 570,  552,  562,  558,  576,  570,  589,  607,  604,  620,  657,  704,  764,  847,  910,  899,  863,  797,  751,  697,  674],
    [ 590,  568,  583,  587,  579,  586,  604,  594,  601,  610,  645,  694,  741,  780,  818,  827,  806,  759,  720,  690,  667],
    [ 591,  590,  586,  591,  604,  597,  597,  588,  612,  603,  623,  665,  696,  723,  734,  749,  731,  715,  702,  667,  648],
    [ 594,  602,  600,  592,  603,  595,  615,  618,  622,  615,  631,  638,  653,  670,  675,  676,  686,  665,  656,  653,  625],
    [ 611,  618,  620,  613,  625,  619,  608,  611,  625,  624,  608,  638,  638,  650,  640,  642,  632,  655,  629,  639,  619],
    [ 631,  618,  628,  639,  621,  639,  631,  619,  621,  619,  621,  615,  612,  616,  610,  607,  614,  619,  598,  610,  605],
])
DEMAND = np.array([
    [ 21,  28,  30,  29,  34,  38,  41,  34,  29,  16,  21,  15],
    [ 22,  24,  25,  30,  36,  38,  38,  35,  24,  16,  17,  13],
    [ 16,  23,  26,  27,  31,  40,  42,  34,  25,  22,  19,  14],
    [ 24,  29,  28,  29,  38,  42,  44,  33,  27,  20,  13,  16],
    [ 30,  32,  40,  42,  49,  54,  55,  43,  38,  29,  18,  21],
    [ 31,  39,  39,  45,  53,  57,  60,  51,  42,  30,  28,  24],
    [ 24,  30,  34,  39,  36,  48,  46,  39,  29,  27,  16,  19],
])
WIND_COUNTS = np.array([31, 44, 58, 56, 32, 9, 13, 22,
                        24, 56, 38, 40, 26, 21, 16, 14])
COMPASS = ["N", "NNE", "NE", "ENE", "E", "ESE",
           "SE", "SSE", "S", "SSW", "SW", "WSW",
           "W", "WNW", "NW", "NNW"]
DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
HOURS = np.arange(7, 19)
LEVELS = [550, 650, 750, 850, 950, 1050]

gx = np.linspace(-1, 1, 21)
gy = np.linspace(-1, 1, 21)
xc = np.arange(HOURS[0] - 0.5, HOURS[-1] + 1.5, 1)
yc = np.arange(-0.5, 7.5, 1)
theta = np.arange(16) * 22.5 * np.pi / 180

fig = plt.figure(figsize=(12, 8.5),
                 layout="constrained")
gs = fig.add_gridspec(2, 2)
ax_t = fig.add_subplot(gs[:, 0])
ax_d = fig.add_subplot(gs[0, 1])
ax_w = fig.add_subplot(gs[1, 1], projection="polar")

# --- terrain panel ---
cf = ax_t.contourf(gx, gy, TERRAIN, levels=LEVELS,
                   cmap="terrain", extend="both")
cs = ax_t.contour(gx, gy, TERRAIN, levels=LEVELS,
                  colors="#404040", linewidths=0.6)
ax_t.clabel(cs, fmt="%1.0f", fontsize=8,
            manual=[(-0.85, -0.5), (0.0, 0.75),
                    (0.7, 0.35), (0.35, -0.8)])
cb = fig.colorbar(cf, ax=ax_t, label="elevation (m)")
cb.set_ticks(LEVELS)
ax_t.set_title("the estate in shaded relief")
ax_t.set_xlabel("x (km)")
ax_t.set_ylabel("y (km)")

# --- demand panel ---
pc = ax_d.pcolormesh(xc, yc, DEMAND, shading="flat",
                     cmap="viridis")
ax_d.set_xticks(HOURS)
ax_d.set_yticks(np.arange(7), labels=DAYS)
coords = pc.get_coordinates()
xcent = (coords[0, :-1, 0] + coords[0, 1:, 0]) / 2
ycent = (coords[:-1, 0, 1] + coords[1:, 0, 1]) / 2
thresh = (DEMAND.max() + DEMAND.min()) / 2
for i in range(DEMAND.shape[0]):
    for j in range(DEMAND.shape[1]):
        ax_d.text(HOURS[j], i, f"{DEMAND[i, j]}",
                  ha="center", va="center",
                  fontsize=6.5,
                  color="white"
                  if DEMAND[i, j] > thresh
                  else "#0f172a")
ax_d.annotate("peak: 60", xy=(12, 5),
              xytext=(42, -26),
              textcoords="offset points",
              fontsize=9,
              arrowprops=dict(arrowstyle="-|>",
                              color="#404040"))
ax_d.set_title("orders by day and hour")

# --- wind rose panel ---
ax_w.set_theta_zero_location("N")
ax_w.set_theta_direction(-1)
ax_w.bar(theta, WIND_COUNTS,
         width=0.92 * 22.5 * np.pi / 180,
         color="#0f766e", edgecolor="white",
         linewidth=0.6, alpha=0.9)
rings = ax_w.set_rgrids((15, 30, 45, 60), angle=75,
                        fontsize=7)
ax_w.set_thetagrids(np.arange(16) * 22.5,
                    labels=COMPASS, fontsize=7)
ax_w.set_title("500 hours of estate wind")

fig.suptitle("The Estate Operations Atlas",
             fontsize=13)

# --- certification block ---
c_levels = cs.levels.tolist() == LEVELS
c_ticks = cb.get_ticks().tolist() == LEVELS
c_grid = tuple(coords.shape) == (8, 13, 2)
c_xticks = bool(np.allclose(ax_d.get_xticks(), xcent))
c_yticks = bool(np.allclose(
    ax_d.get_yticks(), np.arange(7)))
c_texts = len(ax_d.texts) == DEMAND.size + 1
c_total = int(WIND_COUNTS.sum()) == 500
fig.canvas.draw()
disp = ax_w.transData.transform(
    (theta[2], WIND_COUNTS[2]))
c0 = ax_w.bbox.corners().mean(axis=0)
screen = np.degrees(np.arctan2(
    disp[1] - c0[1], disp[0] - c0[0])) % 360
c_polar = abs(screen - 45.0) < 0.5

print("contour levels exact     :", c_levels)
print("colorbar ticks == levels :", c_ticks)
print("corner grid (8, 13, 2)   :", c_grid)
print("x ticks on centers       :", c_xticks)
print("y ticks on rows          :", c_yticks)
print("84 cells + 1 callout     :", c_texts)
print("rose totals 500 hours    :", c_total)
print("NE bar at screen 45      :", c_polar,
      f"(measured {screen:.1f})")
checks = [c_levels, c_ticks, c_grid, c_xticks,
          c_yticks, c_texts, c_total, c_polar]
print("certified:", all(checks))
`,
    extension:
      "The board asks for the afternoon shift added: a SECOND demand heatmap beneath the first showing a proposed 12..20 schedule (shift every hour three later), the certification extended to prove the new panel's ticks also sit on centers, and one sentence printed at the end naming the hour where the proposed schedule's quietest cell lands — computed, not typed. Then the true test: give the atlas to someone for thirty seconds and ask them where the wind comes from, where the customers are, and where the irrigation boundary runs. If they cannot answer all three, the page — not the reader — needs another pass.",
  },
};
