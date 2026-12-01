"""Probe 3: ground-truth origin/extent mapping by RENDERING.

A 2x2 image with distinct values, rendered axis-off to fill the figure,
saved to PNG in memory, read back, and sampled at the four screen
quadrant centers. Which array value lands where is then a FACT, not a
formula guess. This is the parity anchor for the TS image explorer.
"""
import io

import matplotlib
matplotlib.use("agg")
import matplotlib.image as mimage
import matplotlib.pyplot as plt
import numpy as np

Z = np.array([[0.0, 10.0], [20.0, 30.0]])  # rows: [0,10] then [20,30]


def render(origin, extent, label):
    fig = plt.figure(figsize=(2, 2), dpi=50)
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_axis_off()
    ax.imshow(Z, origin=origin, extent=extent, interpolation="nearest",
              cmap="gray", vmin=0, vmax=30)
    ax.set_position([0, 0, 1, 1])
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=50)
    plt.close(fig)
    buf.seek(0)
    img = mimage.imread(buf)  # H x W x 4 (RGBA, 0..1 floats)
    h, w = img.shape[:2]
    # sample quadrant centers (screen: y=0 is the TOP row of the PNG)
    samples = {
        "screen-top-left": img[int(h * 0.25), int(w * 0.25)],
        "screen-top-right": img[int(h * 0.25), int(w * 0.75)],
        "screen-bottom-left": img[int(h * 0.75), int(w * 0.25)],
        "screen-bottom-right": img[int(h * 0.75), int(w * 0.75)],
    }
    print(f"--- origin={origin!r}, extent={label} ---")
    print(f"    png {h}x{w}, RGBA {img.shape}")
    for where, rgba in samples.items():
        gray = rgba[0]
        val = gray * 30
        which = min(range(4), key=lambda i: abs([0, 10, 20, 30][i] - val))
        names = ["Z[0,0]=0 ", "Z[0,1]=10", "Z[1,0]=20", "Z[1,1]=30"]
        print(f"    {where:19s} gray={gray:.3f} -> {names[which]}")
    return {w_: min(range(4), key=lambda i: abs([0, 10, 20, 30][i] - s[0] * 30))
            for w_, s in samples.items()}


r1 = render("upper", None, "default")
r2 = render("lower", None, "default")
r3 = render("upper", (0, 1, 0, 1), "(0,1,0,1) normal box")
r4 = render("lower", (0, 1, 0, 1), "(0,1,0,1) normal box")

print()
print("=== summary: where does Z[0,0] (row 0, col 0) appear? ===")
print(f"origin upper, default extent : screen slot {r1['screen-top-left']} (0=top-left)")
print(f"origin lower, default extent : screen slot {r4 if False else ''}")
print(f"origin lower, default extent : Z[0,0] at {['top-left','top-right','bottom-left','bottom-right'][r2['screen-bottom-left']]}")
print(f"origin upper, box extent     : Z[0,0] at {['top-left','top-right','bottom-left','bottom-right'][r3['screen-top-left']]}")
print(f"origin lower, box extent     : Z[0,0] at {['top-left','top-right','bottom-left','bottom-right'][r4['screen-bottom-left']]}")
