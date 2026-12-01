"""Probe Part H APIs on the pinned build (matplotlib 3.8.4).

Extracts the REAL signatures and behavior facts that the plotDoc cards
and the new PlotViz modes must state — nothing is invented.
"""
import inspect

import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np

print("=== SIGNATURES ===")
for obj, label in [
    (plt.Axes.hexbin, "ax.hexbin"),
    (plt.Axes.contour, "ax.contour"),
    (plt.Axes.contourf, "ax.contourf"),
    (plt.Axes.clabel, "ax.clabel"),
    (plt.Axes.pcolormesh, "ax.pcolormesh"),
    (plt.Axes.spy, "ax.spy"),
    (plt.Axes.quiver, "ax.quiver"),
    (plt.Axes.quiverkey, "ax.quiverkey"),
    (plt.Axes.streamplot, "ax.streamplot"),
]:
    sig = inspect.signature(obj)
    # shorten the matplotlib-internal parameter annotations for readability
    params = []
    for name, p in sig.parameters.items():
        params.append(name if p.default is inspect.Parameter.empty else name)
    print(f"{label}: ({', '.join(params)})")
    print(f"   full: {obj.__qualname__}{sig}")

# polar-specific live instances
fig = plt.figure()
axp = fig.add_subplot(projection="polar")
for obj, label in [
    (axp.set_thetagrids, "ax.set_thetagrids"),
    (axp.set_rgrids, "ax.set_rgrids"),
    (axp.set_theta_zero_location, "ax.set_theta_zero_location"),
    (axp.set_theta_direction, "ax.set_theta_direction"),
    (axp.set_rlabel_position, "ax.set_rlabel_position"),
]:
    print(f"{label}{inspect.signature(obj)}")
plt.close(fig)

print("\n=== HEXBIN PARITY DATA (for the TS explorer test) ===")
rng = np.random.default_rng(42)
x = rng.uniform(-3, 3, 24)
y = rng.uniform(-3, 3, 24)
fig, ax = plt.subplots()
hb = ax.hexbin(x, y, gridsize=4, extent=(-3, 3, -3, 3))
paths = hb.get_paths()
verts = np.asarray(paths[0].vertices)  # first hexagon vertices
print("n hexagons:", len(paths))
print("first hex center:", verts.mean(axis=0).round(6).tolist())
# counts: use C=ones + reduce_C_function
fig2, ax2 = plt.subplots()
hb2 = ax2.hexbin(x, y, gridsize=4, extent=(-3, 3, -3, 3), C=np.ones_like(x),
                 reduce_C_function=np.sum, mincnt=1)
arr = np.asarray(hb2.get_array())
print("nonempty cells:", arr.size, "sum of counts:", float(arr.sum()))
axs = np.asarray(hb2.get_offsets())
print("offsets[0]:", axs[0].round(6).tolist())
print("offsets dtype shape:", axs.shape)
# total count check: with mincnt=1 sum must equal 24
print("counts list (sorted desc):", sorted(arr.tolist(), reverse=True))
plt.close("all")

print("\n=== CONTOUR PARITY DATA (for the TS marching-squares test) ===")
def f(xs, ys):
    return np.sin(1.3 * xs) * np.cos(1.1 * ys) + 0.2 * xs
gx = np.linspace(-2, 2, 41)
gy = np.linspace(-2, 2, 41)
X, Y = np.meshgrid(gx, gy)
Z = f(X, Y)
fig, ax = plt.subplots()
cs = ax.contour(X, Y, Z, levels=[0.0])
segs = cs.allsegs[0]
print("n segments at level 0:", len(segs))
allpts = np.concatenate(segs)
print("n points total:", allpts.shape[0])
print("z-check: max |f(pts)-0| =", float(np.abs(f(allpts[:, 0], allpts[:, 1])).max()).__round__(12))
print("x range:", float(allpts[:, 0].min()).__round__(4), float(allpts[:, 0].max()).__round__(4))
print("a few points:", allpts[:3].round(4).tolist())
plt.close(fig)

print("\n=== POLAR PARITY DATA ===")
th = np.deg2rad(30)
print("theta=30deg -> (cos, sin):", round(float(np.cos(th)), 6), round(float(np.sin(th)), 6))
fig = plt.figure()
axp = fig.add_subplot(projection="polar")
axp.set_theta_zero_location("N")
axp.set_theta_direction(-1)
# after N + clockwise, screen-angle for data theta: read via transData
pt = axp.transData.transform((np.deg2rad(30), 1.0))
print("N, clockwise, theta=30 r=1 display:", (pt / pt[1] * 1.0).round(4).tolist() if pt[1] != 0 else pt.round(4).tolist())
inv = axp.transData.inverted()
print("display (1,1) -> data:", np.rad2deg(inv.transform((1.0, 1.0))[0]).round(3).tolist(), inv.transform((1.0, 1.0))[1].round(3))
plt.close(fig)
