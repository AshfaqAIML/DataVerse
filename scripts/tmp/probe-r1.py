# Pre-flight for Part R core snippets (mp-75/mp-76/mp-77 material)
import io
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np

print("=== 1. ledger + consistency ===")
WEEKS = np.arange(1, 13)
LEDGER = {
    "Colombo": [231, 248, 240, 265, 282, 271, 296, 312, 318, 297, 331, 345],
    "Kandy":   [122, 131, 128, 140, 149, 145, 158, 163, 167, 151, 173, 181],
    "Galle":   [ 98, 104, 101, 112, 118, 115, 124, 129, 133, 118, 138, 144],
    "Jaffna":  [ 94,  99,  97, 106, 112, 109, 117, 121, 126, 109, 129, 135],
}
MIX = {
    "Colombo": {"durian": 1910, "mango": 1006, "pineapple": 520},
    "Kandy":   {"durian": 1050, "mango":  492, "pineapple": 266},
    "Galle":   {"durian":  790, "mango":  412, "pineapple": 232},
    "Jaffna":  {"durian":  734, "mango":  394, "pineapple": 226},
}
totals = {c: sum(v) for c, v in LEDGER.items()}
print("city totals:", totals, "| quarter:", sum(totals.values()))
for c in MIX:
    assert sum(MIX[c].values()) == totals[c], c
print("mix consistent with ledger:", all(sum(MIX[c].values()) == totals[c] for c in MIX))
products = ["durian", "mango", "pineapple"]
print("product totals:", {p: sum(MIX[c][p] for c in MIX) for p in products})

print()
print("=== 2. panel_trend (ax contract) ===")
CITY_COLORS = {
    "Colombo": "#0f766e", "Kandy": "#b45309",
    "Galle": "#4338ca", "Jaffna": "#334155",
}

def panel_trend(ax, weeks, ledger, colors):
    """Draw the four city order series onto ax. Returns the four Line2Ds."""
    lines = []
    for city, orders in ledger.items():
        line, = ax.plot(weeks, orders, marker="o", markersize=3.5,
                        linewidth=1.6, color=colors[city], label=city)
        lines.append(line)
    ax.set_xlabel("Week")
    ax.set_ylabel("Weekly orders")
    ax.set_title("Weekly orders by city")
    ax.grid(alpha=0.25)
    return lines

fig, ax = plt.subplots(figsize=(6, 4))
lines = panel_trend(ax, WEEKS, LEDGER, CITY_COLORS)
ax.legend(ncols=4, fontsize=8, loc="upper left")
print("trend lines:", len(lines), "| labels:", [l.get_label() for l in lines])
lo, hi = ax.get_ylim()
print("ylim covers data:", lo <= min(min(v) for v in LEDGER.values()) and hi >= 345)
plt.close(fig)

print()
print("=== 3. panel_mix + panel_stats ===")
PRODUCT_COLORS = {"durian": "#64748b", "mango": "#0ea5e9", "pineapple": "#b45309"}

def panel_mix(ax, mix, colors):
    cities = list(mix)
    xs = np.arange(len(cities))
    width = 0.26
    bars = []
    for i, product in enumerate(colors):
        vals = [mix[c][product] for c in cities]
        b = ax.bar(xs + (i - 1) * width, vals, width,
                   color=colors[product], label=product)
        bars.append(b)
    ax.set_xticks(xs, cities)
    ax.set_ylabel("Q1 orders")
    ax.set_title("Product mix by city")
    return bars

fig, ax = plt.subplots(figsize=(5, 4))
bars = panel_mix(ax, MIX, PRODUCT_COLORS)
ax.legend(fontsize=8)
print("mix bar containers:", len(bars), "| first heights:",
      [round(h, 1) for h in bars[0][0:3] for h in [h.get_height()]][:3] if False else [round(bars[0][j].get_height(), 1) for j in range(3)])
plt.close(fig)

def panel_stats(ax, ledger):
    cities = list(ledger)
    data = [ledger[c] for c in cities]
    boxes = ax.boxplot(data, labels=cities, patch_artist=True,
                       medianprops={"color": "#0f766e", "linewidth": 1.8})
    all_vals = [v for series in data for v in series]
    lo, hi = min(all_vals), max(all_vals)
    span = hi - lo
    ax.set_ylim(lo - 0.08 * span, hi + 0.08 * span)
    ax.set_ylabel("Weekly orders")
    ax.set_title("Weekly demand by city (n=12 each)")
    ax.grid(axis="y", alpha=0.25)
    return boxes

fig, ax = plt.subplots(figsize=(5, 4))
boxes = panel_stats(ax, LEDGER)
print("box artists:", len(boxes["boxes"]), "| medians:",
      [round(m.get_ydata()[0], 1) for m in boxes["medians"]])
plt.close(fig)

print()
print("=== 4. panel_kpi with ax.table ===")
def panel_kpi(ax, ledger, mix):
    cities = list(ledger)
    n = len(cities)
    total_q = sum(sum(v) for v in ledger.values())
    cell_text = []
    for c in cities:
        tot = sum(ledger[c])
        med = float(np.median(ledger[c]))
        share = 100.0 * tot / total_q
        cell_text.append([c, f"{tot}", f"{med:.0f}", f"{share:.1f}%"])
    tbl = ax.table(cellText=cell_text,
                   colLabels=["city", "Q1 total", "median", "share"],
                   colWidths=[0.34, 0.22, 0.2, 0.18],
                   cellLoc="center", loc="center", edges="horizontal")
    tbl.auto_set_font_size(False)
    tbl.set_fontsize(8.5)
    ax.set_title("KPI summary")
    ax.axis("off")
    return tbl

fig, ax = plt.subplots(figsize=(3.4, 4))
tbl = panel_kpi(ax, LEDGER, MIX)
print("table cells:", len(tbl.get_celld()))
print("table rows x cols:", tbl.get_celld() and len(tbl._cells))
plt.close(fig)

print()
print("=== 5. stairs histogram (mp-76) ===")
pooled = np.concatenate([LEDGER[c] for c in LEDGER])
counts, edges = np.histogram(pooled, bins=8)
print("counts:", counts.tolist(), "| sum:", int(counts.sum()))
print("edges:", [int(e) for e in edges])
fig, ax = plt.subplots(figsize=(5, 4))
st = ax.stairs(counts, edges, color="#0f766e", fill=True, alpha=0.35,
               label="weekly orders (all cities)")
ax.set_xlabel("Weekly orders")
ax.set_ylabel("Count of weeks")
ax.set_title("Pooled weekly demand (n=48)")
ax.legend(fontsize=8)
print("stairs data edges len:", len(st.get_data().edges))
plt.close(fig)

print()
print("=== 6. assembly ===")
fig = plt.figure(figsize=(10.5, 6.0), dpi=110, layout="constrained")
gs = fig.add_gridspec(2, 3, height_ratios=[1.15, 1.0])
ax_trend = fig.add_subplot(gs[0, :])
ax_mix = fig.add_subplot(gs[1, 0])
ax_stats = fig.add_subplot(gs[1, 1])
ax_kpi = fig.add_subplot(gs[1, 2])
panel_trend(ax_trend, WEEKS, LEDGER, CITY_COLORS)
ax_trend.legend(ncols=4, fontsize=8, loc="upper left")
panel_mix(ax_mix, MIX, PRODUCT_COLORS)
ax_mix.legend(fontsize=7)
panel_stats(ax_stats, LEDGER)
panel_kpi(ax_kpi, LEDGER, MIX)
fig.suptitle("Durian Delight - Q1 order review", fontsize=13)
print("panels:", len(fig.axes))
print("suptitle:", fig._suptitle.get_text() if fig._suptitle else None)
plt.close(fig)

print()
print("=== 7. export QC (mp-77) ===")
fig, ax = plt.subplots(figsize=(6.4, 4.0), dpi=100)
ax.plot([1, 2, 3], [1, 4, 9])
buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=200)
png = buf.getvalue()
print("png magic:", png[:4])
w = int.from_bytes(png[16:20], "big")
h = int.from_bytes(png[20:24], "big")
print("png dims from header:", w, "x", h)
buf2 = io.BytesIO()
fig.savefig(buf2, format="svg", metadata={"Date": None})
svg = buf2.getvalue()
print("svg head:", svg[:5], b"<svg" in svg)
plt.close(fig)
