"""Probe O-4: figsize, layout engines, tight bbox measurement, savefig dpi interplay."""
import io
import struct
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np

def png_dims(buf):
    return struct.unpack(">II", buf.getvalue()[16:24])

# --- get/set size inches, dpi interplay ---
fig, ax = plt.subplots(figsize=(6, 4), dpi=100)
print("get_size_inches:", fig.get_size_inches(), "| fig.dpi:", fig.dpi)
fig.set_size_inches(8, 5)
print("after set_size_inches(8,5):", fig.get_size_inches())
buf = io.BytesIO(); fig.savefig(buf, format="png")  # savefig.dpi='figure'
print("save at figure dpi:", png_dims(buf))
buf = io.BytesIO(); fig.savefig(buf, format="png", dpi=300)
print("save at dpi=300:", png_dims(buf))
buf = io.BytesIO(); fig.savefig(buf, format="svg")
import re
svg = buf.getvalue().decode()
m = re.search(r'width="([\d.]+)pt" height="([\d.]+)pt"', svg)
print("svg pt dims (dpi ignored by geometry):", m.groups() if m else None)
plt.close(fig)

# --- rcParams savefig.dpi override ---
matplotlib.rcParams["savefig.dpi"] = 150
fig, ax = plt.subplots(figsize=(4, 3), dpi=100)
buf = io.BytesIO(); fig.savefig(buf, format="png")
print("savefig.dpi=150 override (4x3in):", png_dims(buf))
matplotlib.rcParams["savefig.dpi"] = "figure"
plt.close(fig)

# --- layout engines: axes positions ---
for engine in (None, "tight", "constrained"):
    fig, ax = plt.subplots(figsize=(6, 4), dpi=100)
    if engine:
        fig = plt.figure(figsize=(6, 4), dpi=100, layout=engine)
        ax = fig.add_subplot(1, 1, 1)
    ax.set_title("Engine test"); ax.set_xlabel("x"); ax.set_ylabel("y")
    fig.canvas.draw()
    pos = ax.get_position()
    print(f"layout={engine}: ax pos x[{pos.x0:.3f},{pos.x1:.3f}] y[{pos.y0:.3f},{pos.y1:.3f}] w={pos.width:.3f}")
    plt.close(fig)

# --- tight bbox measurement vs exported dims ---
fig, ax = plt.subplots(figsize=(6, 4), dpi=100)
ax.set_title("A fairly long title that sticks out")
ax.annotate("far out left", xy=(0.05, 0.5), xytext=(-0.35, 0.9), xycoords="axes fraction",
            textcoords="axes fraction", arrowprops=dict(arrowstyle="->"))
fig.canvas.draw()
bb = fig.get_tightbbox(fig.canvas.get_renderer())
print("tight bbox (inches): x", round(bb.x0, 3), round(bb.x1, 3), "y", round(bb.y0, 3), round(bb.y1, 3),
      "w", round(bb.width, 3), "h", round(bb.height, 3))
buf = io.BytesIO(); fig.savefig(buf, format="png", bbox_inches="tight", pad_inches=0.0)
print("export tight pad=0 dims:", png_dims(buf))
plt.close(fig)

# --- multi-panel: 1 vs 2 vs 4 panels at fixed width ---
weeks = np.arange(1, 9)
for rows, cols in ((1, 1), (1, 2), (2, 2)):
    fig, axes = plt.subplots(rows, cols, figsize=(6.4, 4.8), dpi=100, layout="constrained")
    for ax_ in np.atleast_1d(axes).ravel():
        ax_.plot(weeks, weeks * 2)
        ax_.set_title("panel"); ax_.set_xlabel("week"); ax_.set_ylabel("orders")
    fig.canvas.draw()
    a0 = np.atleast_1d(axes).ravel()[0]
    pos = a0.get_position()
    print(f"{rows}x{cols}: first ax w={pos.width:.3f} h={pos.height:.3f} (figure w=6.4)")
    plt.close(fig)

# --- same data, two destinations (slide 8x4.5 vs report 6x4.5) ---
for w, h, fs in ((8, 4.5, 14), (6, 4.5, 9)):
    fig, ax = plt.subplots(figsize=(w, h), dpi=100)
    ax.plot(weeks, 100 + weeks * 12)
    ax.set_title("Weekly orders", fontsize=fs)
    fig.canvas.draw()
    print(f"dest {w}x{h}in fontsize={fs}: title points->inches ≈ {fs/72:.3f} in on a {w}in canvas ({fs/72/w*100:.1f}% width)")
    plt.close(fig)
