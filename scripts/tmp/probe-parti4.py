"""Probe 4: interpolation ground truth via rendering.

A 2x2 array upsampled to 100x100 display pixels: at the exact center,
bilinear must produce the mean of the 4 values (15/30 = 0.5 gray);
nearest must produce exactly one of the source values. This anchors the
TS bilinearSample port. Also: interpolation readbacks, 'auto'/'none'
semantics, resample, and what set_interpolation accepts.
"""
import io
import warnings

import matplotlib
matplotlib.use("agg")
import matplotlib.image as mimage
import matplotlib.pyplot as plt
import numpy as np

Z = np.array([[0.0, 10.0], [20.0, 30.0]])


def render_center(interp):
    fig = plt.figure(figsize=(2, 2), dpi=50)
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_axis_off()
    ax.imshow(Z, interpolation=interp, cmap="gray", vmin=0, vmax=30)
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=50)
    plt.close(fig)
    buf.seek(0)
    img = mimage.imread(buf)
    h, w = img.shape[:2]
    return img[h // 2, w // 2][0], h, w


for interp in ["nearest", "bilinear", "bicubic", "antialiased",
               "nearest", "none", "auto", "hanning", "lanczos"]:
    try:
        with warnings.catch_warnings(record=True) as wlist:
            warnings.simplefilter("always")
            gray, h, w = render_center(interp)
        notes = "; ".join(str(w.message) for w in wlist
                          if "interp" in str(w.message).lower()) or ""
        val = gray * 30
        which = min(range(4), key=lambda i: abs([0, 10, 20, 30][i] - val))
        names = ["0", "10", "20", "30"]
        print(f"interp={interp:12s} center gray={gray:.4f}"
              f" -> ~{val:5.1f} (source {names[which]})"
              f" bilinear-exact={abs(val - 15) < 0.35}"
              f" {('NOTE: ' + notes) if notes else ''}")
    except Exception as e:
        print(f"interp={interp:12s} {type(e).__name__}: {e}")

print()
print("=== set_interpolation readback + accepted values ===")
fig, ax = plt.subplots()
im = ax.imshow(Z)
for interp in ["nearest", "bilinear", "bicubic", "none",
               "antialiased", "hanning", "spline16", "kaiser"]:
    im.set_interpolation(interp)
    print(f"set({interp!r:14s}) -> get: {im.get_interpolation()!r}")
try:
    im.set_interpolation("bogus")
except ValueError as e:
    print(f"set('bogus') -> ValueError: {e}")
plt.close(fig)

print()
print("=== the 4x3 -> 40x30 upscale: bilinear along the middle column ===")
# data: 3 rows x 4 cols; display at 10x per cell. Sample the display
# pixel centers and check the bilinear formula value = weighted mean of
# the 4 neighbors around the sample position.
D = np.arange(12.0).reshape(3, 4)
fig = plt.figure(figsize=(4, 3), dpi=25)
ax = fig.add_axes([0, 0, 1, 1])
ax.set_axis_off()
ax.imshow(D, interpolation="bilinear", cmap="gray", vmin=0, vmax=11)
buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=25)
plt.close(fig)
buf.seek(0)
img = mimage.imread(buf)
print(f"rendered {img.shape[1]}x{img.shape[0]} px (10 px per cell)")


def bilinear_ref(data, u, v):
    """u: display x in CELL units (col + fraction), v: display y in ROW units."""
    r0, c0 = int(v), int(u)
    r0 = min(max(r0, 0), data.shape[0] - 2)
    c0 = min(max(c0, 0), data.shape[1] - 2)
    fr, fc = v - r0, u - c0
    return (data[r0, c0] * (1 - fr) * (1 - fc)
            + data[r0 + 1, c0] * fr * (1 - fc)
            + data[r0, c0 + 1] * (1 - fr) * fc
            + data[r0 + 1, c0 + 1] * fr * fc)


# sample display pixel centers: display px (px, py) -> cell units
# u = (px + 0.5)/10, v = (py + 0.5)/10
checks = [(5, 5), (15, 5), (25, 12), (12, 27), (33, 22), (7, 19)]
for px, py in checks:
    u = (px + 0.5) / 10
    v = (py + 0.5) / 10
    got = img[py, px][0] * 11
    want = bilinear_ref(D, u, v)
    print(f"px({px:2d},{py:2d}) cell=({u:.2f},{v:.2f})"
          f" render={got:6.2f} formula={want:6.2f}"
          f" match={abs(got - want) < 0.45}")
