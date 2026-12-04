# Part Q probe 2c — the full byte-reproducible SVG recipe, across processes.
import sys
import io
import hashlib

import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np

matplotlib.rcParams["svg.hashsalt"] = "durian-delight"

x = np.arange(1, 9)
y = np.array([120, 145, 139, 180, 205, 232, 210, 260])

fig, ax = plt.subplots(figsize=(6, 4), dpi=100)
ax.plot(x, y, marker="o", color="#0ea5e9", label="durian")
ax.set_title("Export determinism probe")
ax.legend()

bufS = io.BytesIO()
fig.savefig(bufS, format="svg", metadata={"Date": None})
bufP = io.BytesIO()
fig.savefig(bufP, format="png", dpi=100)

svg = bufS.getvalue()
print("svg md5:", hashlib.md5(svg).hexdigest())
print("svg has dc:date:", b"<dc:date>" in svg)
print("png md5:", hashlib.md5(bufP.getvalue()).hexdigest())
print("bytes:", len(svg), len(bufP.getvalue()))
