"""Probe L3 — meshgrid shapes, plot_surface / plot_wireframe behavior."""
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np

# ---- small grid first: SHOW the actual values a lesson can quote
x = np.linspace(0, 4, 5)          # 5 columns
y = np.linspace(0, 3, 4)          # 4 rows
X, Y = np.meshgrid(x, y)
Z = 0.5 * X + 0.25 * Y
print("x               :", x.tolist())
print("y               :", y.tolist())
print("X.shape         :", X.shape, "| Y.shape:", Y.shape, "| Z.shape:", Z.shape)
print("X row 0         :", X[0].tolist())
print("X col 0         :", X[:, 0].tolist())
print("Y row 0         :", Y[0].tolist())
print("Z[1, 2] check   :", Z[1, 2], "== f(x[2], y[1]) =", 0.5 * x[2] + 0.25 * y[1])

# ---- surface
fig = plt.figure(figsize=(6.4, 4.8))
ax = fig.add_subplot(projection="3d")
surf = ax.plot_surface(X, Y, Z, cmap="viridis")
print("surface type    :", type(surf).__name__)
print("verts shape     :", np.asarray(surf._verts3d).shape if hasattr(surf, "_verts3d") else "n/a")
fig.canvas.draw()
paths = surf.get_paths()
print("paths (quads)   :", len(paths))
segs = surf.get_segments() if hasattr(surf, "get_segments") else None
print("segments        :", None if segs is None else len(segs))
print("zsort           :", surf.get_zsort() if hasattr(surf, "get_zsort") else "n/a")
print("facecolor row0  :", [round(float(v), 3) for v in np.asarray(surf.get_facecolor())[0]] if len(np.asarray(surf.get_facecolor())) else "n/a")

# rstride/cstride semantics on a 40x30 grid
fig2 = plt.figure()
ax2 = fig2.add_subplot(projection="3d")
xs = np.linspace(-2, 2, 40)
ys = np.linspace(-2, 2, 30)
X2, Y2 = np.meshgrid(xs, ys)
Z2 = np.sin(X2) * np.cos(Y2)
w = ax2.plot_wireframe(X2, Y2, Z2, rstride=3, cstride=4, color="tab:blue", lw=0.8)
print("wireframe type  :", type(w).__name__)
print("wire segs       :", len(np.asarray(w.get_segments() if hasattr(w, "get_segments") else w._paths)))
s2 = ax2.plot_surface(X2, Y2, Z2, cmap="viridis", alpha=0.6)
fig2.canvas.draw()
print("full surf paths :", len(s2.get_paths()))

# stride defaults: count of quads with rstride=1?
fig3 = plt.figure()
ax3 = fig3.add_subplot(projection="3d")
s3 = ax3.plot_surface(X2, Y2, Z2)
fig3.canvas.draw()
print("default paths   :", len(s3.get_paths()), "(expect 39*29 = 1131)")

# error when shapes mismatch
try:
    fig4 = plt.figure()
    ax4 = fig4.add_subplot(projection="3d")
    ax4.plot_surface(X2, Y2, Z2[:10])
except Exception as e:
    print("shape error     :", type(e).__name__ + ":", str(e)[:120])

# error when 1-D arrays passed
try:
    fig5 = plt.figure()
    ax5 = fig5.add_subplot(projection="3d")
    ax5.plot_surface(xs, ys, np.sin(xs))
except Exception as e:
    print("1-D error       :", type(e).__name__ + ":", str(e)[:120])
