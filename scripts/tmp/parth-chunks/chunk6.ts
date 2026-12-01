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
      expectedOutput: `AUTOFILL`,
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
      expectedOutput: `AUTOFILL`,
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
      expectedOutput: `AUTOFILL`,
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
      expectedOutput: `AUTOFILL`,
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
      expectedOutput: `AUTOFILL`,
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
      expectedOutput: `AUTOFILL`,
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
      expectedOutput: `AUTOFILL`,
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
      expectedOutput: `AUTOFILL`,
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
      expectedOutput: `AUTOFILL`,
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
      expectedOutput: `AUTOFILL`,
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
      expectedOutput: `AUTOFILL`,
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
rings = ax.set_rgrids((15, 30, 45, 60), angle=75,
                      fontsize=8)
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
      [t.get_text() for _, t in rings])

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
      expectedOutput: `AUTOFILL`,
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
