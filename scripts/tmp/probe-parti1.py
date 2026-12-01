"""Probe Part I APIs on the pinned build (matplotlib 3.8.4).

Extracts the REAL signatures and behavior facts that the Part I plotDoc
cards must state — nothing is invented.
"""
import inspect

import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

print("=== SIGNATURES ===")
for obj, label in [
    (plt.Axes.imshow, "ax.imshow"),
    (plt.matshow, "plt.matshow"),
    (plt.Axes.matshow, "ax.matshow"),
    (matplotlib.image.imread, "matplotlib.image.imread"),
    (matplotlib.image.imsave, "matplotlib.image.imsave"),
    (matplotlib.image.pil_to_array, "matplotlib.image.pil_to_array"),
    (matplotlib.colors.to_rgba, "colors.to_rgba"),
]:
    try:
        sig = inspect.signature(obj)
        print(f"{label}{sig}")
    except (TypeError, ValueError) as e:
        print(f"{label}: {type(e).__name__}: {e}")

print()
print("=== DEFAULTS (rcParams + imshow readback) ===")
print("image.cmap   :", matplotlib.rcParams["image.cmap"])
print("image.origin :", matplotlib.rcParams["image.origin"])
print("image.aspect :", matplotlib.rcParams["image.aspect"])
print("image.interpolation:", matplotlib.rcParams["image.interpolation"])
print("image.resample:", matplotlib.rcParams["image.resample"])

Z = np.arange(12, dtype=float).reshape(3, 4)
fig, ax = plt.subplots()
im = ax.imshow(Z)
print("im class    :", type(im).__name__)
print("ax.get_aspect() readback:", repr(ax.get_aspect()))
print("im.get_extent() default :", im.get_extent())
print("im.get_cmap().name      :", im.get_cmap().name)
print("im.get_clim()           :", im.get_clim())
print("im.get_interpolation()  :", repr(im.get_interpolation()))
print("im.origin attr          :", repr(im.origin))
print("im.axes is ax           :", im.axes is ax)
print("Z.min/max               :", Z.min(), Z.max(), "-> clim matches data")
plt.close(fig)

print()
print("=== DTYPE AUTOSCALE TRAP (float vs uint8 vs signed int) ===")
for arr in [
    np.array([[0, 100], [200, 255]], dtype=np.uint8),
    np.array([[-128, 0], [100, 127]], dtype=np.int8),  # signed dtype range
    np.array([[0, 100], [200, 255]], dtype=float),
    np.array([[0, 1], [2, 3]], dtype=np.int64),
]:
    fig, ax = plt.subplots()
    im = ax.imshow(arr)
    print(f"dtype {str(arr.dtype):7s} min {arr.min():5.0f} max {arr.max():5.0f}"
          f" -> clim {im.get_clim()}")
    plt.close(fig)

print()
print("=== set_clim overrides everything (vmin/vmax vs clim order) ===")
fig, ax = plt.subplots()
im = ax.imshow(Z, vmin=-2, vmax=2)
print("vmin/vmax kwargs -> clim:", im.get_clim())
im.set_clim(-5, 5)
print("set_clim after     -> clim:", im.get_clim())
plt.close(fig)

print()
print("=== matshow behaviour ===")
fig, ax = plt.subplots()
ms = ax.matshow(Z)
print("matshow class     :", type(ms).__name__)
print("matshow extent    :", ms.get_extent())
print("matshow ax aspect  :", repr(ax.get_aspect()))
print("matshow interp    :", repr(ms.get_interpolation()))
print("matshow origin     :", repr(ms.origin))
print("matshow clim      :", ms.get_clim())
print("title comps readback:", ax.get_title() == "")
plt.close(fig)
print()
print("=== AxesImage methods existence ===")
for m in ["set_array", "get_array", "set_extent", "get_extent", "set_clim",
          "get_clim", "set_cmap", "set_interpolation", "get_interpolation",
          "set_norm", "set_origin", "get_origin", "make_image", "set_alpha",
          "get_alpha", "set_data", "changed"]:
    print(f"  im.{m:20s}:", hasattr(im, m))
