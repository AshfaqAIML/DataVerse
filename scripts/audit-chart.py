#!/usr/bin/env python3
"""Figure 1 for the DataVerse course audit docx: planned catalog hours by
school, delivered (bridged) vs awaiting authoring (empty). WM-1 palette."""
import json
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

D = json.load(open("/home/z/my-project/scripts/catalog-dump.json"))
schools = {s["code"]: s for s in D["schools"]}

codes = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"]
done_h, empty_h, labels = [], [], []
for c in codes:
    done = sum(s["hours"] for s in D["subjects"] if s["school"] == c and s["authored"])
    empty = sum(s["hours"] for s in D["subjects"] if s["school"] == c and not s["authored"])
    done_h.append(done)
    empty_h.append(empty)
    labels.append(f"School {c} - {schools[c]['name']}")

TEAL, ORANGE = "#15857A", "#FF6A3B"
fig, ax = plt.subplots(figsize=(7.4, 4.6), dpi=200, constrained_layout=True)
y = range(len(codes))
b1 = ax.barh(y, done_h, height=0.62, color=TEAL, label="Delivered (interactive course)")
b2 = ax.barh(y, empty_h, left=done_h, height=0.62, color=ORANGE, alpha=0.88,
             label="Awaiting authoring (prompt pack)")
ax.set_yticks(list(y))
ax.set_yticklabels(labels, fontsize=9)
ax.invert_yaxis()
ax.set_xlabel("Planned catalog study hours", fontsize=9)
for spine in ("top", "right"):
    ax.spines[spine].set_visible(False)
ax.tick_params(axis="x", labelsize=8)
ax.grid(axis="x", color="#D5D0C8", linewidth=0.6, alpha=0.6)
ax.set_axisbelow(True)
# totals at bar ends
for i, (d, e) in enumerate(zip(done_h, empty_h)):
    ax.text(d + e + 3, i, f"{d + e:.0f} h", va="center", fontsize=8, color="#555555")
ax.legend(loc="lower center", bbox_to_anchor=(0.5, 1.0), ncol=2, fontsize=8.5,
          frameon=False)
fig.savefig("/home/z/my-project/scripts/audit-fig1-hours.png")
print("saved; totals:",
      {c: (round(d, 1), round(e, 1)) for c, d, e in zip(codes, done_h, empty_h)})
