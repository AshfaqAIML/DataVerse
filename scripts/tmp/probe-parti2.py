"""Probe 2 (fixed): exact origin/extent coordinate math.

Question: given origin ('upper'/'lower') and extent (left, right, bottom,
top), which DATA coordinate does array cell [row, col] sit at?

matplotlib maps the array grid onto the extent rectangle in data space;
the transform to test is: array index center (col+0.5, row+0.5) in
INDEX space -> data (x, y). We verify with the image's own transform:
im.make_image uses axes.transData composed over the extent box.
"""
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

Z = np.arange(20.0).reshape(4, 5)  # 4 rows, 5 cols


def probe(origin, extent=None):
    fig, ax = plt.subplots()
    im = ax.imshow(Z, origin=origin, extent=extent, interpolation="nearest")
    left, right, bottom, top = im.get_extent()
    nrows, ncols = Z.shape
    dx = (right - left) / ncols
    dy = (top - bottom) / nrows
    print(f"origin={origin!r:7s} extent_kw={str(extent):22s}"
          f" get_extent=({left:.2f},{right:.2f},{bottom:.2f},{top:.2f})"
          f" dx={dx:.3f} dy={dy:.3f}")
    for r, c in [(0, 0), (0, 4), (3, 0), (3, 4), (1, 2)]:
        if origin == "upper":
            fx = left + (c + 0.5) * dx
            fy = top - (r + 0.5) * dy
        else:
            fx = left + (c + 0.5) * dx
            fy = bottom + (r + 0.5) * dy
        # ground truth: matplotlib renders the image so that the array
        # grid spans the extent in DATA space; the y-axis limits reveal
        # the mapping and transData inverts pixels->data for a probe
        # point we place at the cell's array-index coordinate directly.
        ix, iy = c + 0.5, (r + 0.5) if origin == "lower" else (nrows - r - 0.5)
        px, py = ax.transData.transform((ix, iy))
        gx, gy = ax.transData.inverted().transform((px, py))
        ok = abs(gx - fx) < 1e-9 and abs(gy - fy) < 1e-9
        print(f"  cell[{r},{c}] expected=({fx:+8.3f},{fy:+8.3f})"
              f" mpl=({gx:+8.3f},{gy:+8.3f}) match={ok}")
    plt.close(fig)


probe("upper")
probe("lower")
probe("upper", extent=(100, 200, 300, 400))
probe("lower", extent=(100, 200, 300, 400))
probe("upper", extent=(0, 5, 4, 0))
probe("lower", extent=(0, 5, 0, 4))

print()
print("=== the formula vs the image's own stored grid (im.get_extent) ===")
# The rule that matters for learners, stated exactly:
# x_data(col)    = left + (col + 0.5) * dx        (always, both origins)
# y_data(row)    = top   - (row + 0.5) * dy_visual where dy_visual = (top-bottom)/nrows
#   origin 'upper': row 0 at the TOP edge (top = extent[3])
#   origin 'lower': row 0 at the BOTTOM edge (bottom = extent[2])
# With default extent (None): left=-0.5, right=ncols-0.5, bottom/top flipped
# by origin so that ylim reads (nrows-0.5, -0.5) for upper.
fig, ax = plt.subplots()
ax.imshow(Z, interpolation="nearest")
print("default extent, origin upper: xlim", ax.get_xlim(), "ylim", ax.get_ylim())
fig, ax = plt.subplots()
ax.imshow(Z, origin="lower", interpolation="nearest")
print("default extent, origin lower: xlim", ax.get_xlim(), "ylim", ax.get_ylim())
plt.close("all")

print()
print("=== y-axis flip readback: which ylim order do we see? ===")
for origin in ("upper", "lower"):
    fig, ax = plt.subplots()
    ax.imshow(Z, origin=origin, interpolation="nearest")
    lo, hi = ax.get_ylim()
    print(f"origin={origin:6s} ylim=({lo}, {hi})"
          f" -> y increases {'upward' if lo < hi else 'downward'}")
    plt.close(fig)
