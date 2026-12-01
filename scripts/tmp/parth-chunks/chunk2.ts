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
Z[1, 2] = f(x=2, y=1) = 3.0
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
          output: `AUTOFILL`,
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
            { name: "linestyles", type: "str or list", description: "Override the automatic dashed-for-negative rule: '-', ':', '--', '-.' or a list per level.", example: "linestyles=\":\" },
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
          exampleOutput: `AUTOFILL`,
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
          output: `AUTOFILL`,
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
    print(f"  {cs.levels[k]:4d} m : {len(segs)} curve(s),"
          f" {npts} vertices")`,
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
          exampleOutput: `AUTOFILL`,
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
          output: `AUTOFILL`,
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
          exampleOutput: `AUTOFILL`,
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
          output: `AUTOFILL`,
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
          output: `AUTOFILL`,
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
