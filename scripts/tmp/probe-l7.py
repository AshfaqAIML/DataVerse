"""Probe L7 — rendering behavior: pixels, occlusion, view-dependence,
and the square-panel rule. Claims verified from real PNG bytes.
"""
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.image as mimage
import matplotlib.pyplot as plt
import numpy as np


def render(code):
    fig = plt.figure(figsize=(5.12, 4.8))
    ax = fig.add_subplot(projection="3d")
    exec(compile(code, "<probe>", "exec"), {"ax": ax, "np": np, "fig": fig})
    import io
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=100)
    plt.close(fig)
    buf.seek(0)
    return np.asarray(mimage.imread(buf))


def nonwhite(img):
    return int((img[..., :3] < 0.98).any(axis=-1).sum())


# ---- same surface, two cameras: pixel evidence
surf_code = "X, Y = np.meshgrid(np.linspace(-1,1,15), np.linspace(-1,1,15))\n" \
            "Z = 1 - X**2 - Y**2\n" \
            "ax.plot_surface(X, Y, Z, cmap='viridis')"
a = render(surf_code + "\nax.view_init(elev=30, azim=-60)")
b = render(surf_code + "\nax.view_init(elev=60, azim=30)")
print("nonwhite elev30 :", nonwhite(a))
print("nonwhite elev60 :", nonwhite(b))
print("views differ    :", not np.array_equal(a, b))
print("identical ratio :", float((a == b).mean()))

# ---- occlusion: two markers on one line of sight vs one marker
base = "ax.set_xlim(-1, 1); ax.set_ylim(-1, 1); ax.set_zlim(-1, 1)\n" \
       "ax.set_box_aspect((1, 1, 1))\n" \
       "ax.view_init(elev=0, azim=-90)\n" \
       "ax.set_axis_off()\n"
two = base + "ax.scatter([0, 0], [-0.8, 0.8], [0, 0], s=400, color='tab:red', depthshade=False)"
one_near = base + "ax.scatter([0], [-0.8], [0], s=400, color='tab:red', depthshade=False)"
one_far = base + "ax.scatter([0], [0.8], [0], s=400, color='tab:red', depthshade=False)"
img_two = render(two)
img_near = render(one_near)
img_far = render(one_far)
print("two px          :", nonwhite(img_two))
print("near-only px    :", nonwhite(img_near))
print("far-only px     :", nonwhite(img_far))
print("two ~ near      :", abs(nonwhite(img_two) - nonwhite(img_near)) <= 40)
diff_near = int((np.abs(img_two - img_near) > 0.02).any(axis=-1).sum())
diff_far = int((np.abs(img_two - img_far) > 0.02).any(axis=-1).sum())
print("two vs near px  :", diff_near)
print("two vs far px   :", diff_far)

# ---- depthshade default: two depths, alpha differs (readback from artist)
fig = plt.figure()
ax = fig.add_subplot(projection="3d")
sc = ax.scatter([0, 0], [-0.8, 0.8], [0, 0], s=200, color="tab:blue")
ax.set_xlim(-1, 1); ax.set_ylim(-1, 1); ax.set_zlim(-1, 1)
fig.canvas.draw()
fc = np.asarray(sc.get_facecolor())
print("depthshade alphas:", [round(float(r[3]), 3) for r in fc])

# ---- square panel rule: wide figure still gets a square 3D panel
fig = plt.figure(figsize=(9, 4))
ax = fig.add_subplot(projection="3d")
fig.canvas.draw()
pos = ax.get_position()
print("wide fig panel  :", round((pos.x1 - pos.x0) * 9, 1), "x", round((pos.y1 - pos.y0) * 4, 1), "(square?)")
