"""Extract real colormap LUT data from the PINNED matplotlib build (3.8.4 in
.venv-mpl — the same version the browser Pyodide engine runs). Generates
hex stops for a curated set of colormaps so the course's colormap explorer
renders the REAL colors learners will get, not an approximation.

Output: /tmp/mpl-colormaps.json (consumed by gen-mpl-colormaps.ts)
"""
import json

import matplotlib
import matplotlib.pyplot as plt

matplotlib.use("agg")

CMAPS = {
    "viridis": "sequential",
    "plasma": "sequential",
    "inferno": "sequential",
    "magma": "sequential",
    "cividis": "sequential",
    "Greys": "sequential",
    "Blues": "sequential",
    "coolwarm": "diverging",
    "RdBu": "diverging",
    "seismic": "diverging",
    "BrBG": "diverging",
    "PiYG": "diverging",
    "tab10": "qualitative",
    "Set2": "qualitative",
    "Dark2": "qualitative",
    "hsv": "cyclic",
    "twilight": "cyclic",
    "terrain": "misc",
    "jet": "misc",
}

STEPS = 64


def hexstops(name):
    cmap = plt.get_cmap(name)
    return [matplotlib.colors.to_hex(cmap(i / (STEPS - 1))) for i in range(STEPS)]


out = {}
for name, family in CMAPS.items():
    out[name] = {"family": family, "stops": hexstops(name)}

with open("/tmp/mpl-colormaps.json", "w") as f:
    json.dump(out, f)
print("wrote /tmp/mpl-colormaps.json with", len(out), "curated maps,", STEPS, "stops each")
