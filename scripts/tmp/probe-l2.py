"""Probe L2 — 3D scatter: return type, stored 3D data, projected 2D offsets,
sizes/colors, colorbar, legend, depthshade, and the post-draw pipeline that
the PlotViz port must reproduce exactly.
"""
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np

rng = np.random.default_rng(11)
xs = np.array([1.0, 2.0, 3.0, 4.0, 5.0])
ys = np.array([1.0, 2.0, 3.0, 2.0, 1.0])
zs = np.array([0.5, 1.5, 2.5, 3.5, 4.5])
c = np.array([10.0, 20.0, 30.0, 40.0, 50.0])

fig = plt.figure(figsize=(6.4, 4.8))
ax = fig.add_subplot(projection="3d")
sc = ax.scatter(xs, ys, zs, s=64, c=c, cmap="viridis")
print("return type     :", type(sc).__name__)
gd = getattr(sc, "get_depthshade", None)
print("depthshade      :", gd() if callable(gd) else "n/a")

# stored 3D data
off3d = sc._offsets3d
print("_offsets3d types:", [type(a).__name__ for a in off3d])
print("offsets3d xs    :", [round(float(v), 2) for v in np.asarray(off3d[0])])

# sizes and colors as stored
print("sizes get       :", np.asarray(sc.get_sizes()).ravel()[:5])
print("facecolors shape:", np.asarray(sc.get_facecolors()).shape)

# colorbar works?
cb = fig.colorbar(sc, ax=ax, shrink=0.6)
print("colorbar created:", type(cb).__name__, "| label ok")

# legend
sc2 = ax.scatter([5.5], [1.5], [1.0], s=80, color="tab:red", label="beacon")
ax.legend(loc="upper left")
print("legend texts    :", [t.get_text() for t in ax.get_legend().get_texts()])

# THE PIPELINE: what happens at draw time?
print("pre-draw xlim   :", tuple(round(float(v), 4) for v in ax.get_xlim()))
print("pre-draw ylim   :", tuple(round(float(v), 4) for v in ax.get_ylim()))
fig.canvas.draw()
print("post-draw xlim  :", tuple(round(float(v), 4) for v in ax.get_xlim()))
print("post-draw ylim  :", tuple(round(float(v), 4) for v in ax.get_ylim()))

# projected 2D offsets after draw
off2 = np.asarray(sc.get_offsets())
print("offsets shape   :", off2.shape)
print("offsets row 0..2:", [[round(float(v), 4) for v in row] for row in off2[:3]])
disp = ax.transData.transform(off2)
print("display px 0..2 :", [[round(float(v), 1) for v in row] for row in disp[:3]])

# the axes' 2D "data" space is actually the projected view: verify by
# checking a known transform — transData maps offset->pixel identically
print("axes bbox       :", ax.get_position())

# M matrix and friends
M = ax.get_proj()
print("M shape         :", np.asarray(M).shape)
print("M row 0         :", [round(float(v), 4) for v in np.asarray(M)[0]])
print("M row 3         :", [round(float(v), 4) for v in np.asarray(M)[3]])
print("viewM present   :", hasattr(ax, "viewM"))
if hasattr(ax, "viewM"):
    print("viewM row 0    :", [round(float(v), 4) for v in np.asarray(ax.viewM)[0]])
print("pbx_info        :", [round(float(v), 4) for v in ax.pbx_info] if hasattr(ax, "pbx_info") else "n/a")
print("elev/azim/roll  :", ax.elev, ax.azim, getattr(ax, "roll", "n/a"))
print("computed_zorder :", getattr(ax, "computed_zorder", "n/a"))
print("proj type       :", getattr(ax, "_proj_type", "n/a"), getattr(ax, "_focal_length", "n/a"))
