"""Probe L5 — bar3d: geometry, colors, shade default, zsort, readbacks."""
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np

# A small defensible dataset: 4 shops x 3 weeks revenue (synthetic, LKR '000)
weeks = [1, 2, 3]
shops = [0, 1, 2, 3]
W, S = np.meshgrid(weeks, shops)          # (4, 3) each
rev = np.array([[120, 135, 150],
                [90, 85, 100],
                [200, 190, 175],
                [140, 160, 185]], dtype=float)
top = 0.5  # half-width of each bar footprint

fig = plt.figure(figsize=(6.4, 4.8))
ax = fig.add_subplot(projection="3d")
bars = ax.bar3d(W.ravel(), S.ravel(), np.zeros(12), 0.5 * np.ones(12),
                0.5 * np.ones(12), rev.ravel(), shade=True, color="tab:blue")
print("bar3d returns   :", type(bars).__name__)
fig.canvas.draw()
print("paths (quads)   :", len(bars.get_paths()), "(12 bars x 5 faces = 60 + caps?)")
print("zsort           :", getattr(bars, "_zsort", "n/a"))
print("facecolors shape:", np.asarray(bars.get_facecolor()).shape)
fc = np.asarray(bars.get_facecolor())
print("fc row 0        :", [round(float(v), 3) for v in fc[0]])
print("unique colors   :", len(np.unique(np.round(fc, 4), axis=0)))

# shade=False comparison
fig2 = plt.figure()
ax2 = fig2.add_subplot(projection="3d")
b2 = ax2.bar3d(W.ravel(), S.ravel(), np.zeros(12), 0.5 * np.ones(12),
               0.5 * np.ones(12), rev.ravel(), shade=False, color="tab:blue")
fig2.canvas.draw()
fc2 = np.asarray(b2.get_facecolor())
print("flat unique     :", len(np.unique(np.round(fc2, 4), axis=0)))

# per-bar colors
fig3 = plt.figure()
ax3 = fig3.add_subplot(projection="3d")
colors = plt.cm.viridis(np.linspace(0, 0.9, 12))
b3 = ax3.bar3d(W.ravel(), S.ravel(), np.zeros(12), 0.5 * np.ones(12),
               0.5 * np.ones(12), rev.ravel(), color=colors, shade=False)
print("per-bar colors  : OK,", len(np.unique(np.round(np.asarray(b3.get_facecolor()), 4), axis=0)))

# error paths
try:
    fig4 = plt.figure()
    ax4 = fig4.add_subplot(projection="3d")
    ax4.bar3d([0, 1], [0, 1], [0, 0], [1, 1, 1], [1, 1], [1, 1])
except Exception as e:
    print("mismatch error  :", type(e).__name__ + ":", str(e)[:110])

# non-zero base (z is the floor, dz the height)
fig5 = plt.figure()
ax5 = fig5.add_subplot(projection="3d")
b5 = ax5.bar3d([0, 1], [0, 1], [10, 20], [1, 1], [1, 1], [5, 5], color="tab:red", shade=False)
print("zlim with base  :", tuple(round(float(v), 1) for v in ax5.get_zlim()))
print("figures         :", len(plt.get_fignums()))
