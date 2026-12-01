"""Probe 6: RGB/RGBA truth + full-precision parity anchors for the TS port.

Facts for mp-38 (arrays as images) and mp-41 (overlays), plus the anchor
values the mpl-viz parity tests will pin at full precision.
"""
import io

import matplotlib
matplotlib.use("agg")
import matplotlib.image as mimage
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.colors import Normalize

print("=== figure -> PNG -> imread roundtrip (the loop-free file system) ===")
fig, ax = plt.subplots(figsize=(2, 1), dpi=40)
ax.scatter([0.25, 0.75], [0.5, 0.5], c=["red", "blue"], s=40)
buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=40)
plt.close(fig)
buf.seek(0)
img = mimage.imread(buf)
print("shape:", img.shape, "dtype:", img.dtype, "range:", img.min(), "..", img.max())
print("top-left px:", np.round(img[0, 0], 3), "(figure facecolor white, alpha 1)")

print()
print("=== RGB display: cmap/clim are bypassed ===")
rgb = np.array([[[1.0, 0.0, 0.0], [0.0, 1.0, 0.0]],
                [[0.0, 0.0, 1.0], [1.0, 1.0, 1.0]]])  # 2x2x3
fig, ax = plt.subplots()
im = ax.imshow(rgb)
print("im.get_array().shape:", im.get_array().shape)
print("clim readback      :", im.get_clim(), "(unused for RGB)")
print("cmap readback      :", im.get_cmap().name, "(unused for RGB)")
with_buffer = np.array([[[0.5, 0.5, 0.5, 0.5], [1, 1, 1, 0.25]]])  # 1x2x4 RGBA
fig, ax = plt.subplots()
im2 = ax.imshow(with_buffer)
print("RGBA get_array shape:", im2.get_array().shape)
plt.close("all")

print()
print("=== out-of-range RGB values are CLIPPED (rendered truth) ===")
over = np.array([[[2.0, -1.0, 0.5]]])
fig = plt.figure(figsize=(1, 1), dpi=20)
ax = fig.add_axes([0, 0, 1, 1]); ax.set_axis_off()
ax.imshow(over, interpolation="nearest")
ax.set_position([0, 0, 1, 1])
buf = io.BytesIO(); fig.savefig(buf, format="png", dpi=20); plt.close(fig)
buf.seek(0)
px = mimage.imread(buf)[10, 10][:3]
print("RGB (2, -1, 0.5) renders as", np.round(px, 3), "-> clipped to (1, 0, 0.5)")

print()
print("=== alpha: scalar kwarg AND per-pixel array (rendered truth) ===")
rgb2 = np.zeros((1, 2, 3)); rgb2[0, 1] = 0.6  # left black, right gray
for alpha in [1.0, 0.5]:
    fig = plt.figure(figsize=(1, 1), dpi=20, facecolor="white")
    ax = fig.add_axes([0, 0, 1, 1]); ax.set_axis_off()
    ax.imshow(rgb2, alpha=alpha, interpolation="nearest")
    ax.set_position([0, 0, 1, 1])
    buf = io.BytesIO(); fig.savefig(buf, format="png", dpi=20,
                                    facecolor="white"); plt.close(fig)
    buf.seek(0)
    img = mimage.imread(buf)
    print(f"alpha={alpha}: gray cell renders {np.round(img[10, 15], 3)}"
          f" -> 0.6*{alpha:.1f} = {0.6 * alpha:.3f}")

alpha_arr = np.array([[0.0, 1.0]])  # left transparent, right opaque
fig = plt.figure(figsize=(1, 1), dpi=20, facecolor="white")
ax = fig.add_axes([0, 0, 1, 1]); ax.set_axis_off()
ax.imshow(rgb2, alpha=alpha_arr, interpolation="nearest")
ax.set_position([0, 0, 1, 1])
buf = io.BytesIO(); fig.savefig(buf, format="png", dpi=20, facecolor="white"); plt.close(fig)
buf.seek(0)
img = mimage.imread(buf)
print("alpha array (0, 1): left px", np.round(img[10, 5], 3), "(white bg shows through)",
      "right px", np.round(img[10, 15], 3), "(the gray)")

print()
print("=== PARITY ANCHOR 1: Normalize linear map (the imageNormValue port) ===")
norm = Normalize(vmin=2.0, vmax=10.0)
vals = [1.0, 2.0, 3.5, 6.0, 9.25, 10.0, 11.0, 6.0]
mapped = norm(vals)
print("vals :", vals)
print("norm :", [repr(float(m)) for m in mapped])
print("note : clipped at both ends, linear inside")

print()
print("=== PARITY ANCHOR 2: bilinearSample (Agg convention, interior points) ===")
D = np.arange(12.0).reshape(3, 4)


def bilin(data, u, v):
    r0 = int(v); c0 = int(u)
    fr, fc = v - r0, u - c0
    return (data[r0, c0] * (1 - fr) * (1 - fc)
            + data[r0 + 1, c0] * fr * (1 - fc)
            + data[r0, c0 + 1] * (1 - fr) * fc
            + data[r0 + 1, c0 + 1] * fr * fc)


for u, v in [(1.0, 0.72), (2.1, 1.35), (0.6, 0.4), (2.75, 1.05), (1.4, 1.9)]:
    print(f"bilinearSample(D, {u}, {v}) = {repr(float(bilin(D, u, v)))}")

print()
print("=== PARITY ANCHOR 3: cell data coordinates (probe-3 verified formula) ===")
for origin, extent, r, c in [
    ("upper", None, 0, 0), ("upper", None, 3, 4), ("upper", None, 1, 2),
    ("lower", None, 2, 3), ("upper", (100, 200, 300, 400), 1, 2),
    ("lower", (100, 200, 300, 400), 2, 3), ("upper", (0, 5, 4, 0), 0, 0),
]:
    nrows, ncols = 4, 5
    if extent is None:
        if origin == "upper":
            extent = (-0.5, ncols - 0.5, nrows - 0.5, -0.5)
        else:
            extent = (-0.5, ncols - 0.5, -0.5, nrows - 0.5)
    l, rr, b, t = extent
    dx = (rr - l) / ncols
    dy = (t - b) / nrows
    x = l + (c + 0.5) * dx
    y = (t - (r + 0.5) * dy) if origin == "upper" else (b + (r + 0.5) * dy)
    print(f"origin={origin:5s} extent={str(extent):28s} cell[{r},{c}]"
          f" -> ({repr(float(x))}, {repr(float(y))})")

print()
print("=== PARITY ANCHOR 4: rgbComposite over white (alpha math) ===")
for rgbpx, a in [((0.6, 0.2, 0.9), 0.5), ((0.0, 0.5, 1.0), 0.75), ((1.0, 1.0, 0.0), 0.3)]:
    disp = tuple(round(a * c + (1 - a) * 1.0, 6) for c in rgbpx)
    print(f"rgb {rgbpx} alpha {a} over white -> {disp}")

print()
print("=== PARITY ANCHOR 5: course datasets (estate thermal scan) ===")
# The teaching thermal array: a 12x16 canopy-temperature field (deg C),
# built from a deterministic formula so every run is identical.
gx = np.linspace(0, 15, 16)
gy = np.linspace(0, 11, 12)
Xg, Yg = np.meshgrid(gx, gy)
THERMAL = (24.0 + 6.5 * np.exp(-((Xg - 4.5) ** 2 + (Yg - 3.5) ** 2) / 22.0)
           + 4.0 * np.exp(-((Xg - 11.5) ** 2 + (Yg - 8.5) ** 2) / 14.0)
           + 0.9 * np.sin(Xg / 2.1) + 0.5 * np.cos(Yg / 1.7))
print("THERMAL shape:", THERMAL.shape)
print("THERMAL min/max/mean:", repr(float(THERMAL.min())), repr(float(THERMAL.max())), repr(float(THERMAL.mean())))
print("row 0 first 4:", [repr(float(v)) for v in THERMAL[0, :4]])
print("row 6 col 8   :", repr(float(THERMAL[6, 8])))
print("the two hot spots: max pos", np.unravel_index(THERMAL.argmax(), THERMAL.shape))
# the small courtyard array for printing (6x8)
CX, CY = np.meshgrid(np.linspace(0, 7, 8), np.linspace(0, 5, 6))
COURTYARD = 22.0 + 5.0 * np.exp(-((CX - 2.0) ** 2 + (CY - 2.0) ** 2) / 8.0) + 0.8 * np.sin(CX / 1.5)
print("COURTYARD shape:", COURTYARD.shape)
print("COURTYARD (6x8, printable):")
for row in COURTYARD:
    print("   ", " ".join(f"{v:5.1f}" for v in row))
