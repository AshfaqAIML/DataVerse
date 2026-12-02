"""Probe L8 — parity fixtures for the 3D projection explorer (PlotViz).

Emits JSON with the EXACT numbers the TypeScript port in types.ts must
reproduce: the 4x4 projection matrix M, projected NDC coordinates, view
fractions, depth order and depthshade alphas — for several camera
configurations on the Part L spine dataset (synthetic valley + sensors).

Run:  .venv-mpl/bin/python -I scripts/tmp/probe-l8.py > scripts/tmp/l8-fixtures.json
"""
import json

import matplotlib
matplotlib.use("agg", force=True)
import numpy as np
import matplotlib.pyplot as plt
from mpl_toolkits.mplot3d import proj3d

# ---- Part L spine dataset (synthetic; identical numbers will live in types.ts)
x = np.arange(9.0)            # 0..8
y = np.arange(9.0)
X, Y = np.meshgrid(x, y)
Z = 1.2 * np.exp(-((X - 2.5) ** 2 + (Y - 2.5) ** 2) / 4.0) + \
    0.9 * np.exp(-((X - 6.5) ** 2 + (Y - 6.0) ** 2) / 5.0)
SENSORS = [
    [1.0, 1.0, 0.3896], [3.5, 1.5, 0.7304], [6.0, 1.0, 0.0377], [7.5, 3.0, 0.1240],
    [1.5, 5.5, 0.1043], [4.0, 6.5, 0.2578], [6.5, 6.0, 0.9010], [7.0, 7.5, 0.5459],
]
LIMS = ((0.0, 8.0), (0.0, 8.0), (0.0, 1.4))
OUT = {
    "terrain": {"x": x.tolist(), "y": y.tolist(), "z": Z.round(6).tolist()},
    "sensors": SENSORS,
    "limits": LIMS,
    "cases": [],
}

CONFIGS = [
    {"label": "default", "elev": 30, "azim": -60, "roll": 0, "aspect": None, "zoom": 1, "proj": "persp"},
    {"label": "high", "elev": 60, "azim": 45, "roll": 0, "aspect": None, "zoom": 1, "proj": "persp"},
    {"label": "rolled", "elev": 30, "azim": -60, "roll": 30, "aspect": None, "zoom": 1, "proj": "persp"},
    {"label": "ortho", "elev": 30, "azim": -60, "roll": 0, "aspect": None, "zoom": 1, "proj": "ortho"},
    {"label": "unitbox", "elev": 30, "azim": -60, "roll": 0, "aspect": [1, 1, 1], "zoom": 1, "proj": "persp"},
    {"label": "zoom15", "elev": 30, "azim": -60, "roll": 0, "aspect": None, "zoom": 1.5, "proj": "persp"},
]

for cfg in CONFIGS:
    fig = plt.figure(figsize=(6.4, 4.8))
    ax = fig.add_subplot(projection="3d")
    ax.set_xlim(*LIMS[0])
    ax.set_ylim(*LIMS[1])
    ax.set_zlim(*LIMS[2])
    if cfg["aspect"] is not None:
        ax.set_box_aspect(tuple(cfg["aspect"]), zoom=cfg["zoom"])
    elif cfg["zoom"] != 1:
        ax.set_box_aspect(None, zoom=cfg["zoom"])
    ax.view_init(elev=cfg["elev"], azim=cfg["azim"], roll=cfg["roll"])
    if cfg["proj"] == "ortho":
        ax.set_proj_type("ortho")
    sc = ax.scatter([s[0] for s in SENSORS], [s[1] for s in SENSORS],
                    [s[2] for s in SENSORS], s=60, color="tab:blue")
    fig.canvas.draw()

    M = np.asarray(ax.get_proj())
    ndc = np.asarray(sc.get_offsets())
    # vzs readback: re-derive with proj_transform on the same points
    vxs, vys, vzs = proj3d.proj_transform([s[0] for s in SENSORS],
                                          [s[1] for s in SENSORS],
                                          [s[2] for s in SENSORS], ax.M)
    order = np.argsort(np.asarray(vzs))[::-1]
    # depthshade alphas: sats = 1 - 0.7 * (vzs - min)/(max - min)
    vzs = np.asarray(vzs)
    sat = 1 - 0.7 * (vzs - vzs.min()) / (vzs.max() - vzs.min())
    frac = (ndc + 0.095) / 0.185

    OUT["cases"].append({
        "label": cfg["label"],
        "elev": cfg["elev"], "azim": cfg["azim"], "roll": cfg["roll"],
        "proj": cfg["proj"], "zoom": cfg["zoom"],
        "boxAspect": [round(float(v), 10) for v in ax.get_box_aspect()],
        "M": [[round(float(v), 12) for v in row] for row in M],
        "ndc": [[round(float(a), 12), round(float(b), 12)] for a, b in ndc],
        "vzs": [round(float(v), 12) for v in vzs],
        "order": [int(i) for i in order],
        "alphas": [round(float(v), 12) for v in sat],
        "frac": [[round(float(a), 12), round(float(b), 12)] for a, b in frac],
        "eye": [round(float(v), 12) for v in np.asarray(ax._eye)],
    })
    plt.close(fig)

print(json.dumps(OUT, indent=1))
