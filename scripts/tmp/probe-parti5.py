"""Probe 5: colorbar facts, set_bad/under/over, ScalarMappable, masked data.

Everything mp-40 (Colorbars Done Right) and mp-41 (overlays) must state.
"""
import io

import matplotlib
matplotlib.use("agg")
import matplotlib.image as mimage
import matplotlib.pyplot as plt
import numpy as np
from matplotlib import cm
from matplotlib.colors import BoundaryNorm, ListedColormap, Normalize

Z = np.arange(12.0).reshape(3, 4)

print("=== fig.colorbar signature ===")
import inspect
print("fig.colorbar", inspect.signature(plt.Figure.colorbar))

print()
print("=== colorbar readbacks: default, ticks, extend ===")
fig, ax = plt.subplots()
im = ax.imshow(Z)
cb = fig.colorbar(im)
print("cb class        :", type(cb).__name__)
print("default ticks   :", [round(t, 2) for t in cb.get_ticks()])
print("spacing attr     :", cb.spacing)
print("default spacing :", cb.spacing)
print("cb.ax is child  :", cb.ax in fig.axes)
plt.close(fig)

fig, ax = plt.subplots()
im = ax.imshow(Z, vmin=0, vmax=12)
cb = fig.colorbar(im, ticks=[0, 4, 8, 12], extend="both")
print("extend=both ticks:", [round(t, 2) for t in cb.get_ticks()])
print("extend coloring  : under/over arrows appear; cb.nrgba? ->", hasattr(cb, "_extend_patches"))
plt.close(fig)

print()
print("=== clim at data extremes + extend: the honest colorbar ===")
fig, ax = plt.subplots()
im = ax.imshow(Z)  # clim == data range exactly
cb = fig.colorbar(im, extend="max")
print("clim:", im.get_clim(), "ticks:", [round(t, 2) for t in cb.get_ticks()])
plt.close(fig)

print()
print("=== out-of-range values + set_under/set_over (rendered truth) ===")
def sample_bad_over_under(cmap_setup, value, vmin, vmax):
    fig, ax = plt.subplots(figsize=(1, 1), dpi=20)
    ax.set_axis_off()
    ax.imshow(np.array([[value]]), cmap=cmap_setup[0], vmin=vmin, vmax=vmax,
              interpolation="nearest")
    ax.set_position([0, 0, 1, 1])
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=20)
    plt.close(fig)
    buf.seek(0)
    return mimage.imread(buf)[10, 10][:3]

base = plt.get_cmap("viridis").copy()
under_rgba = sample_bad_over_under((base,), 5.0, 0, 10)  # inside -> viridis mid
base.set_under("magenta")
base.set_over("red")
print("in-range  ->", np.round(under_rgba, 3))
print("under     ->", np.round(sample_bad_over_under((base,), -1.0, 0, 10), 3), "(magenta = 1, 0, 1)")
print("over      ->", np.round(sample_bad_over_under((base,), 99.0, 0, 10), 3), "(red = 1, 0, 0)")
nan_cmap = plt.get_cmap("viridis").copy()
nan_cmap.set_bad("yellow")
print("NaN (bad) ->", np.round(sample_bad_over_under((nan_cmap,), np.nan, 0, 10), 3), "(yellow = 1, 1, 0)")
masked_cmap = plt.get_cmap("viridis").copy()
masked_cmap.set_bad("deepskyblue")
fig, ax = plt.subplots(figsize=(1, 1), dpi=20)
ax.set_axis_off()
M = np.ma.masked_array(np.arange(4.0).reshape(2, 2), mask=[[False, True], [False, False]])
ax.imshow(M, cmap=masked_cmap, vmin=0, vmax=3, interpolation="nearest")
ax.set_position([0, 0, 1, 1])
buf = io.BytesIO(); fig.savefig(buf, format="png", dpi=20); plt.close(fig)
buf.seek(0)
img = mimage.imread(buf)
print("masked cell (top-right) ->", np.round(img[5, 15][:3], 3), "(deepskyblue ~ 0, .75, 1)")
print("mask readback from im.get_array():")
fig, ax = plt.subplots()
im = ax.imshow(M)
arr = im.get_array()
print("  type:", type(arr).__name__, " mask:", arr.mask.tolist())
plt.close(fig)

print("=== ScalarMappable: a colorbar without a live artist ===")
fig, ax = plt.subplots()
sm = cm.ScalarMappable(norm=Normalize(vmin=0, vmax=100), cmap="magma")
cb = fig.colorbar(sm, ax=ax, label="percent canopy cover")
print("sm class    :", type(sm).__name__)
print("sm.get_clim :", sm.get_clim())
print("cb label text:", cb.ax.yaxis.label.get_text())
plt.close(fig)

print()
print("=== BoundaryNorm + colorbar spacing=proportional ===")
bounds = [0, 2, 6, 10, 12]
cmap = plt.get_cmap("viridis").resampled(len(bounds) - 1)
norm = BoundaryNorm(bounds, cmap.N)
fig, ax = plt.subplots()
im = ax.imshow(Z, cmap=cmap, norm=norm)
cb = fig.colorbar(im, spacing="proportional", extend="neither")
print("proportional ticks:", [round(t, 2) for t in cb.get_ticks()])
plt.close(fig)
fig, ax = plt.subplots()
im = ax.imshow(Z, cmap=cmap, norm=norm)
cb = fig.colorbar(im, spacing="uniform")
print("uniform ticks     :", [round(t, 2) for t in cb.get_ticks()])
print("uniform vs proportional: with unequal band widths, uniform gives equal bar height per band; proportional gives height = band width")
plt.close(fig)

print()
print("=== colorbar placement basics (cax) ===")
fig, (ax, cax) = plt.subplots(1, 2, figsize=(5, 2),
                              gridspec_kw={"width_ratios": [6, 1]})
im = ax.imshow(Z)
cb = fig.colorbar(im, cax=cax)
print("colorbar drawn in the GIVEN cax; cax position:", cax.get_position())
plt.close(fig)
