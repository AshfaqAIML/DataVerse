"""Probe L6 — camera controls: view_init, box aspect, projection type,
and the view-dependent readbacks the lessons can quote.
"""
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np

fig = plt.figure(figsize=(6.4, 4.8))
ax = fig.add_subplot(projection="3d")
X, Y = np.meshgrid(np.linspace(-1, 1, 10), np.linspace(-1, 1, 10))
Z = 1 - X**2 - Y**2
surf = ax.plot_surface(X, Y, Z, cmap="viridis")

print("defaults        : elev", ax.elev, "azim", ax.azim, "roll", ax.roll)
print("default box     :", tuple(round(float(v), 4) for v in ax.get_box_aspect()))
print("dist attribute  :", getattr(ax, "_dist", "n/a"))

# view_init changes
ax.view_init(elev=60, azim=45)
print("after view_init : elev", ax.elev, "azim", ax.azim, "roll", ax.roll)
ax.view_init(roll=25)
print("roll readback   : elev", ax.elev, "azim", ax.azim, "roll", ax.roll)

# M matrix changes with the camera — compare two views
fig.canvas.draw()
M60_45 = ax.get_proj().copy()
ax.view_init(elev=30, azim=-60)
fig.canvas.draw()
M30_m60 = ax.get_proj().copy()
print("M differs       :", not np.allclose(M60_45, M30_m60))
print("M30 row0        :", [round(float(v), 4) for v in M30_m60[0]])
print("M30 row3        :", [round(float(v), 4) for v in M30_m60[3]])

# box aspect: readback for equal and unequal
ax.set_box_aspect((1, 1, 1))
print("box (1,1,1)     :", tuple(round(float(v), 4) for v in ax.get_box_aspect()))
ax.set_box_aspect(None)  # back to default 4:4:3
print("box reset       :", tuple(round(float(v), 4) for v in ax.get_box_aspect()))
ax.set_box_aspect((1, 1, 1), zoom=1.5)
print("box zoom 1.5    :", tuple(round(float(v), 4) for v in ax.get_box_aspect()))

# ortho vs persp
ax.set_proj_type("ortho")
print("proj ortho      :", "ok", "| focal:", getattr(ax, "_focal_length", "n/a"))
fig.canvas.draw()
M_ortho = ax.get_proj().copy()
ax.set_proj_type("persp")
fig.canvas.draw()
M_persp = ax.get_proj().copy()
print("proj M differs  :", not np.allclose(M_ortho, M_persp))
print("M ortho row3    :", [round(float(v), 4) for v in M_ortho[3]])
print("M persp row3    :", [round(float(v), 4) for v in M_persp[3]])

# a scatter point's projected NDC under the two cameras
ax.clear()
sc = ax.scatter([0.5], [-0.5], [0.5], s=80)
ax.set_box_aspect((1, 1, 1))
ax.view_init(elev=30, azim=-60)
fig.canvas.draw()
print("persp offset    :", [[round(float(v), 4) for v in row] for row in np.asarray(sc.get_offsets())])
ax.set_proj_type("ortho")
fig.canvas.draw()
print("ortho offset    :", [[round(float(v), 4) for v in row] for row in np.asarray(sc.get_offsets())])

# view_init error checking: bad vertical_axis
try:
    ax.view_init(vertical_axis="w")
except Exception as e:
    print("bad vert axis   :", type(e).__name__ + ":", str(e)[:90])
