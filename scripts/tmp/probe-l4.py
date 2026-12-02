"""Probe L4 — contour projections in 3D: zdir, offset, extend3d, stride,
levels, clabel, and the 2D comparison.
"""
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np

x = np.linspace(-2, 2, 21)
y = np.linspace(-2, 2, 21)
X, Y = np.meshgrid(x, y)
Z = X * np.exp(-X**2 - Y**2)

# 1. 3D surface + projected contour at the floor
fig = plt.figure(figsize=(6.4, 5.2))
ax = fig.add_subplot(projection="3d")
surf = ax.plot_surface(X, Y, Z, cmap="coolwarm", alpha=0.7)
cset = ax.contour(X, Y, Z, zdir="z", offset=-0.4, levels=7, cmap="coolwarm")
print("contour return  :", type(cset).__name__)
print("levels used     :", [round(float(v), 3) for v in cset.levels])
print("allsegs count   :", len(cset.allsegs))
print("axis collections:", [type(c).__name__ for c in ax.collections])
ax.set_zlim(-0.4, 0.4)
print("zlim            :", ax.get_zlim())

# 2. projections on the walls
fig2 = plt.figure()
ax2 = fig2.add_subplot(projection="3d")
c2 = ax2.contour(X, Y, Z, zdir="x", offset=-2.5, levels=5, colors="tab:blue")
c3 = ax2.contour(X, Y, Z, zdir="y", offset=2.5, levels=5, colors="tab:red")
print("x-plane segs    :", [len(s) for s in c2.allsegs])
print("works on walls  : True")

# 3. extend3d (the old contour3D style)
fig3 = plt.figure()
ax3 = fig3.add_subplot(projection="3d")
c4 = ax3.contour(X, Y, Z, extend3d=True, levels=4)
print("extend3d type   :", type(c4).__name__)

# 4. clabel on a 3D contour — supported?
fig4 = plt.figure()
ax4 = fig4.add_subplot(projection="3d")
c5 = ax4.contour(X, Y, Z, zdir="z", offset=-0.4, levels=5)
try:
    ax4.clabel(c5, fontsize=8)
    print("clabel in 3D    : works,", len(c5.labelTexts), "labels")
except Exception as e:
    print("clabel in 3D    :", type(e).__name__ + ":", str(e)[:100])

# 5. contourf in 3D
fig5 = plt.figure()
ax5 = fig5.add_subplot(projection="3d")
cf = ax5.contourf(X, Y, Z, zdir="z", offset=-0.4, levels=6, cmap="viridis")
print("contourf type   :", type(cf).__name__)

# 6. 2D comparison on plain axes
fig6, ax6 = plt.subplots()
c6 = ax6.contour(X, Y, Z, levels=7, cmap="coolwarm")
print("2d contour type :", type(c6).__name__)
print("2d levels equal :", [round(float(v), 3) for v in c6.levels] == [round(float(v), 3) for v in cset.levels])
