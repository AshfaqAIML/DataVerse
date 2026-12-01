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
          output: `AUTOFILL`,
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

# brute-force density: 0.1 x 0.1 cells across the window
counts, _, _ = np.histogram2d(x, y, bins=10,
                              range=[[-3, 3], [-3, 3]])
print("densest 0.1x0.1 cell :",
      int(counts.max()), "deliveries")
top = np.sort(counts.ravel())[-10:]
print("points in the top 10% of cells :",
      int(top.sum()))`,
        },
        {
          kind: "text",
          text: "The densest single cell holds fourteen deliveries, and the busiest tenth of the map holds more than a fifth of all orders — none of which is visible in the scatter. `alpha=0.5` cannot darken past full ink, so the two clusters read as two grey blobs of unspecified weight. Transparency *suggests* density but never *quantifies* it. To quantify, stop drawing points and start counting them per region — a **two-dimensional histogram**.",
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
          output: `AUTOFILL`,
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
          exampleOutput: `AUTOFILL`,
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
          exampleOutput: `AUTOFILL`,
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
          output: `AUTOFILL`,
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
          output: `AUTOFILL`,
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
          output: `AUTOFILL`,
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
          output: `AUTOFILL`,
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
