# Part Q probe 2b — WHERE do two same-figures SVG exports differ?
import io
import difflib

import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np

mode = __import__("sys").argv[1] if len(__import__("sys").argv) > 1 else "default"
if mode == "salt":
    matplotlib.rcParams["svg.hashsalt"] = "durian-delight"

x = np.arange(1, 9)
y = np.array([120, 145, 139, 180, 205, 232, 210, 260])

def build_and_save():
    fig, ax = plt.subplots(figsize=(6, 4), dpi=100)
    ax.plot(x, y, marker="o", color="#0ea5e9", label="durian")
    ax.set_title("Export determinism probe")
    ax.legend()
    buf = io.BytesIO()
    fig.savefig(buf, format="svg")
    plt.close(fig)
    return buf.getvalue().decode("utf-8")

s1 = build_and_save()
s2 = build_and_save()
print("mode:", mode, "| identical within process:", s1 == s2)
diffs = [l for l in difflib.unified_diff(s1.splitlines(), s2.splitlines(), lineterm="", n=0)
         if l[:1] in "+-" and l[:3] not in ("+++", "---")]
print("diff lines:", len(diffs))
for d in diffs[:8]:
    print("  ", d[:110])
