# Part Q probe 2 — export determinism ACROSS processes (mp-72 centerpiece).
# usage: probe-q2.py [salt|default]  -> prints md5 of PNG and SVG saves
import sys
import io
import hashlib

import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np

mode = sys.argv[1] if len(sys.argv) > 1 else "default"
if mode == "salt":
    matplotlib.rcParams["svg.hashsalt"] = "durian-delight"

x = np.arange(1, 9)
y = np.array([120, 145, 139, 180, 205, 232, 210, 260])

fig, ax = plt.subplots(figsize=(6, 4), dpi=100)
ax.plot(x, y, marker="o", color="#0ea5e9", label="durian")
ax.set_title("Export determinism probe")
ax.legend()

bufP = io.BytesIO()
fig.savefig(bufP, format="png", dpi=100)
bufS = io.BytesIO()
fig.savefig(bufS, format="svg")

svg = bufS.getvalue()
print("mode:", mode)
print("png md5:", hashlib.md5(bufP.getvalue()).hexdigest())
print("svg md5:", hashlib.md5(svg).hexdigest())
print("svg has comment header:", svg[:38])
ids = sorted(set(__import__("re").findall(rb'id="([a-zA-Z0-9_-]+)"', svg)))[:4]
print("first ids:", [i.decode() for i in ids])
