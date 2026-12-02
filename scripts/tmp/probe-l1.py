"""Probe L1 — 3D axes fundamentals on the pinned matplotlib 3.8.4.

Questions:
  1. Does projection="3d" work WITHOUT importing mpl_toolkits.mplot3d?
     (The tryIt allowlist bans that import, so this decides everything.)
  2. What is the axes class / ax.name?
  3. Labels, limits, zaxis, margins on a 3D axes.
  4. fig.subplots(subplot_kw=...) spelling.
  5. What error do mismatched scatter lengths raise?
"""
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np

# 1. NO mpl_toolkits import — projection="3d" directly:
fig = plt.figure(figsize=(6.4, 4.8))
ax = fig.add_subplot(projection="3d")
print("1. type(ax)          :", type(ax).__name__)
print("   ax.name           :", ax.name)
print("   module            :", type(ax).__module__)

# 2. labels and limits
ax.set_xlabel("east (m)")
ax.set_ylabel("north (m)")
ax.set_zlabel("depth (m)")
print("2. labels            :", ax.get_xlabel(), "/", ax.get_ylabel(), "/", ax.get_zlabel())
print("   default zlim pre  :", ax.get_zlim())

rng = np.random.default_rng(7)
xs = rng.uniform(0, 10, 12)
ys = rng.uniform(0, 8, 12)
zs = rng.uniform(0, 5, 12)
ax.scatter(xs, ys, zs)
print("   xlim after scatter:", ax.get_xlim())
print("   ylim after scatter:", ax.get_ylim())
print("   zlim after scatter:", ax.get_zlim())

# 3. zaxis / axis classes / margins
print("3. zaxis class       :", type(ax.zaxis).__name__)
print("   xaxis class       :", type(ax.xaxis).__name__)
for m in ("xmargin", "ymargin", "zmargin"):
    fn = getattr(ax, "get_" + m, None)
    if fn:
        print(f"   get_{m:8s}: ", fn())

# explicit limits
ax.set_xlim(0, 10)
ax.set_ylim(0, 8)
ax.set_zlim(0, 5)
print("   explicit limits   :", ax.get_xlim(), ax.get_ylim(), ax.get_zlim())

# 4. subplots with subplot_kw
fig2, ax2 = plt.subplots(figsize=(6, 4.5), subplot_kw={"projection": "3d"})
print("4. subplots ax.name  :", ax2.name, "| figures:", plt.get_fignums())

# 5. mismatched lengths error (exact final line)
try:
    fig3 = plt.figure()
    ax3 = fig3.add_subplot(projection="3d")
    ax3.scatter([1, 2, 3], [1, 2], [0, 0, 0])
except Exception as e:
    print("5. error             :", type(e).__name__ + ":", e)

# 6. does the old explicit import spelling still work?
from mpl_toolkits.mplot3d import Axes3D  # noqa: F401
fig4 = plt.figure()
ax4 = fig4.add_subplot(111, projection="3d")
print("6. explicit-import ax:", type(ax4).__name__, ax4.name)
print("   figures open      :", len(plt.get_fignums()))
