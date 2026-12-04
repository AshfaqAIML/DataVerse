# Part Q probe 3 — exact error lines, tick-label timing, style effects, misc.
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np

# --- 1. Figure-vs-Axes mixup (mp-70 canonical mistake) --------------------
fig, ax = plt.subplots()
try:
    fig.plot([1, 2], [3, 4])
except AttributeError as e:
    print("fig.plot error:", e)

# --- 2. get_xticklabels timing (before/after draw) ------------------------
fig2, ax2 = plt.subplots()
ax2.plot([10, 20, 30], [1, 2, 3])
before = [t.get_text() for t in ax2.get_xticklabels()]
print("texts before draw:", before)
fig2.canvas.draw()
after = [t.get_text() for t in ax2.get_xticklabels()]
print("texts after draw:", after)

# --- 3. set_xticks then labels, no draw -------------------------------------
ax2.set_xticks([10, 20, 30])
ax2.set_xticklabels(["wk1", "wk2", "wk3"])
print("explicit texts, no draw:", [t.get_text() for t in ax2.get_xticklabels()])

# --- 4. Text equality / identity -------------------------------------------
lbls1 = ax2.get_xticklabels()
lbls2 = ax2.get_xticklabels()
print("two get_xticklabels lists equal via ==:", lbls1 == lbls2)
print("first objects identical (is):", lbls1[0] is lbls2[0])

# --- 5. style.available -----------------------------------------------------
print("available count:", len(plt.style.available))
print("default in available:", "default" in plt.style.available)
print("sample available:", sorted(plt.style.available)[:6])

# --- 6. style effects read back (seaborn-v0_8 vs default) ------------------
def read_style(style_name):
    with plt.style.context(style_name):
        fig, ax = plt.subplots()
        ax.plot([1, 2], [3, 4])
        ax.grid(True)
        ln = ax.lines[0]
        gl = ax.xaxis.gridlines
        info = {
            "grid_on": ax.xaxis._major_tick_kw.get("gridOn", None),
            "axes_facecolor": matplotlib.rcParams["axes.facecolor"],
            "axes_grid": matplotlib.rcParams["axes.grid"],
            "grid_linestyle": matplotlib.rcParams["grid.linestyle"],
            "line_color": ln.get_color(),
        }
        plt.close(fig)
    return info

d = read_style("default")
s = read_style("seaborn-v0_8")
print("default style:", {k: v for k, v in d.items()})
print("seaborn-v0_8:", {k: v for k, v in s.items()})

# --- 7. rc_context isolation -------------------------------------------------
with matplotlib.rc_context(rc={"lines.linewidth": 5}):
    lw_inside = matplotlib.rcParams["lines.linewidth"]
lw_after = matplotlib.rcParams["lines.linewidth"]
print("rc_context: inside", lw_inside, "| after", lw_after)

# --- 8. line properties read back after kwargs forwarding -------------------
fig3, ax3 = plt.subplots()
ln3, = ax3.plot([1, 2], [3, 4], color="#0ea5e9", lw=2.0, marker="o", label="durian")
print("read back:", ln3.get_color(), ln3.get_linewidth(), ln3.get_marker(), ln3.get_label())

# --- 9. empty-data behavior --------------------------------------------------
fig4, ax4 = plt.subplots()
ln4, = ax4.plot([], [])
print("empty plot ok:", ln4.get_ydata().size == 0, "| ylim:", [float(v) for v in ax4.get_ylim()])

# --- 10. dirty-ledger cleaning (mp-73 pipeline) ------------------------------
raw = np.array([231, 248, -12, 265, np.nan, 282, 271, 296], dtype=float)
mask = np.isfinite(raw) & (raw > 0)
clean = raw[mask]
print("raw n:", raw.size, "| clean n:", clean.size, "| dropped:", raw.size - clean.size)
print("clean mean:", round(float(clean.mean()), 4))
