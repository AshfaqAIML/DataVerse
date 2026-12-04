# Diagnose: why did two SVG exports differ in the first --fix run?
import io
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np

matplotlib.rcParams["svg.hashsalt"] = "durian-q1-export"

fig = plt.figure(figsize=(10.5, 6.0), dpi=110, layout="constrained")
gs = fig.add_gridspec(2, 3, height_ratios=[1.15, 1.0])
ax_t = fig.add_subplot(gs[0, :])
ax_a = fig.add_subplot(gs[1, 0]); ax_b = fig.add_subplot(gs[1, 1])
ax_k = fig.add_subplot(gs[1, 2])
weeks = np.arange(1, 13)
ax_t.plot(weeks, np.linspace(231, 345, 12), marker="o", label="Colombo")
ax_t.legend(fontsize=8); ax_t.set_xlabel("Week")
ax_a.bar(["durian", "mango", "pine"], [1910, 1006, 520])
ax_b.boxplot([[1, 2, 3, 4], [2, 3, 4, 5]], labels=["A", "B"])
ax_k.axis("off")
fig.suptitle("Export QC target")

png_buf, svg_a, svg_b = io.BytesIO(), io.BytesIO(), io.BytesIO()
fig.savefig(png_buf, format="png", dpi=200)
fig.savefig(svg_a, format="svg", metadata={"Date": None})
fig.savefig(svg_b, format="svg", metadata={"Date": None})
a, b = svg_a.getvalue(), svg_b.getvalue()
print("identical:", a == b)
if a != b:
    import difflib
    diff = list(difflib.unified_diff(
        a.decode().splitlines(), b.decode().splitlines(), lineterm=""))
    print("diff lines:", len(diff))
    for line in diff[:12]:
        print(repr(line[:100]))
plt.close(fig)
