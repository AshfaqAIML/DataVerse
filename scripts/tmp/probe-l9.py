"""Probe L9 — remaining readbacks the lessons quote: surface shading with a
solid color, wireframe segment counts, 3D lines, colorbar for surfaces,
set_box_aspect equal-data readback, scatter with 2-D arrays, sensor-on-
terrain values for the final spine dataset.
"""
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np

X, Y = np.meshgrid(np.linspace(0, 4, 5), np.linspace(0, 3, 4))
Z = 0.5 * X + 0.25 * Y

# 1. surface with SOLID color: shade=True vs shade=False unique facecolors
fig = plt.figure()
ax = fig.add_subplot(projection="3d")
s_shaded = ax.plot_surface(X, Y, Z, color="tab:blue")       # shade default True
fig.canvas.draw()
fc = np.unique(np.round(np.asarray(s_shaded.get_facecolor()), 4), axis=0)
print("surface shade=True unique :", len(fc), fc.shape)
fig2 = plt.figure()
ax2 = fig2.add_subplot(projection="3d")
s_flat = ax2.plot_surface(X, Y, Z, color="tab:blue", shade=False)
fig2.canvas.draw()
fc2 = np.unique(np.round(np.asarray(s_flat.get_facecolor()), 4), axis=0)
print("surface shade=False unique:", len(fc2))

# 2. wireframe segment count after draw (small grid)
fig3 = plt.figure()
ax3 = fig3.add_subplot(projection="3d")
w = ax3.plot_wireframe(X, Y, Z, color="tab:red")
fig3.canvas.draw()
print("wire segs (4x5 grid)      :", len(w.get_segments()))

# 3. rcount/ccount downsampling counts
xs40 = np.linspace(-2, 2, 40); ys30 = np.linspace(-2, 2, 30)
X2, Y2 = np.meshgrid(xs40, ys30)
Z2 = np.sin(X2) * np.cos(Y2)
fig4 = plt.figure()
ax4 = fig4.add_subplot(projection="3d")
sd = ax4.plot_surface(X2, Y2, Z2, rcount=15, ccount=12, color="tab:blue")
fig4.canvas.draw()
print("rcount=15,ccount=12 paths :", len(sd.get_paths()))

# 4. wireframe stride readback on 40x30
fig5 = plt.figure()
ax5 = fig5.add_subplot(projection="3d")
w2 = ax5.plot_wireframe(X2, Y2, Z2, rstride=3, cstride=4)
fig5.canvas.draw()
print("wire r3 c4 segs           :", len(w2.get_segments()))
w3 = ax5.plot_wireframe(X2, Y2, Z2)  # default full
fig5.canvas.draw()
print("wire default segs         :", len(w3.get_segments()))

# 5. 3D line plot
fig6 = plt.figure()
ax6 = fig6.add_subplot(projection="3d")
ln = ax6.plot([0, 1, 2], [0, 1, 0], [0, 1, 2], marker="o")
print("plot3D returns            :", type(ln[0]).__name__, "| xydata rows:", ln[0].get_xydata().shape)

# 6. colorbar for a surface
fig7 = plt.figure()
ax7 = fig7.add_subplot(projection="3d")
surf = ax7.plot_surface(X, Y, Z, cmap="viridis")
cb = fig7.colorbar(surf, ax=ax7, shrink=0.6)
print("surface colorbar          :", type(cb).__name__)

# 7. equal-data box aspect readback (valley proportions 8 x 8 x 1.4)
fig8 = plt.figure()
ax8 = fig8.add_subplot(projection="3d")
ax8.set_box_aspect((8, 8, 1.4))
print("box (8,8,1.4)             :", tuple(round(float(v), 4) for v in ax8.get_box_aspect()))
print("ratio check               :", tuple(round(float(v) / 1.4, 3) for v in ax8.get_box_aspect()))

# 8. scatter with 2-D arrays
try:
    fig9 = plt.figure()
    ax9 = fig9.add_subplot(projection="3d")
    ax9.scatter(X, Y, Z)
except Exception as e:
    print("scatter 2-D error         :", type(e).__name__ + ":", str(e)[:120])

# 9. the spine dataset: sensors ON the terrain, exact z values
xg = np.arange(9.0); yg = np.arange(9.0)
Xg, Yg = np.meshgrid(xg, yg)
Zg = 1.2 * np.exp(-((Xg - 2.5) ** 2 + (Yg - 2.5) ** 2) / 4.0) + 0.9 * np.exp(-((Xg - 6.5) ** 2 + (Yg - 6.0) ** 2) / 5.0)
SENS = [(1.0, 1.0), (3.5, 1.5), (6.0, 1.0), (7.5, 3.0), (1.5, 5.5), (4.0, 6.5), (6.5, 6.0), (7.0, 7.5)]
print("terrain grid max          :", round(float(Zg.max()), 4), "at", np.unravel_index(Zg.argmax(), Zg.shape))
print("terrain grid min          :", round(float(Zg.min()), 4))
zs = []
for (sx, sy) in SENS:
    z = 1.2 * np.exp(-((sx - 2.5) ** 2 + (sy - 2.5) ** 2) / 4.0) + 0.9 * np.exp(-((sx - 6.5) ** 2 + (sy - 6.0) ** 2) / 5.0)
    zs.append(round(float(z), 4))
print("sensor z on terrain       :", zs)
