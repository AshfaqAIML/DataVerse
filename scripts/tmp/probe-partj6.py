# Round 22 probe 6 — pandas + matplotlib axes cooperation (mp-45/mp-46 anchors):
# multi-panel ax=, secondary_y, styling dicts, defaults, equivalence.
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

def fresh():
    plt.close("all")
    return plt.subplots()

orders = pd.DataFrame({
    "durian": [180, 140, 95],
    "mango": [120, 160, 80],
}, index=["Colombo", "Kandy", "Galle"])

# --- default figure created by .plot()
fig, ax = fresh()
plt.close(fig)
ax = orders.plot()
fig = ax.figure
print("default figsize  :", tuple(round(float(v), 2) for v in fig.get_size_inches()))
print("default grid     :", ax.xaxis.get_gridlines()[0].get_visible()
      if ax.xaxis.get_gridlines() else None)

# --- multi-panel: pandas draws into ONE panel of a grid
weeks = pd.DataFrame({
    "durian": [120, 145, 139, 180, 205, 232],
    "mango": [90, 100, 95, 110, 108, 121],
})
cities = orders
fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(10, 4))
r1 = weeks.plot(ax=ax1, title="weekly orders")
r2 = cities.plot.bar(ax=ax2, title="city totals")
print("\npanel 1 lines    :", len(ax1.lines), "panel 2 containers:", len(ax2.containers))
print("r1 is ax1       :", r1 is ax1, " r2 is ax2:", r2 is ax2)
print("suptitle worked :", (fig.suptitle("two tables, one figure"), "ok")[1])

# --- customization after the pandas call: pure matplotlib
fig, ax = fresh()
ax = weeks.plot(ax=ax)
ax.set_title("Durian Delight — weekly orders")
ax.set_ylabel("orders")
ax.set_ylim(0, 250)
ax.grid(True, alpha=0.3)
ax.spines["top"].set_visible(False)
ax.spines["right"].set_visible(False)
ax.annotate("festival week", xy=(3, 180), xytext=(1.2, 215),
            arrowprops=dict(arrowstyle="->"))
print("\nafter customize  : ylim", ax.get_ylim(), "spines",
      [s.get_visible() for s in ax.spines.values()])
print("annotations      :", len(ax.texts), "title:", ax.get_title())

# --- lines accumulate: two plot calls, one axes
fig, ax = fresh()
weeks["durian"].plot(ax=ax, style="o-")
weeks["mango"].plot(ax=ax, style="s--")
print("two Series calls :", len(ax.lines),
      [l.get_label() for l in ax.lines])

# --- legend control
fig, ax = fresh()
weeks.plot(ax=ax, legend=False)
print("legend=False     :", ax.get_legend() is not None)

# --- per-column styling dicts
fig, ax = fresh()
ax = weeks.plot(ax=ax, color={"durian": "#0f766e", "mango": "#d97706"},
                style={"durian": "o-", "mango": "s--"})
print("styled colors    :", [l.get_color() for l in ax.lines])
print("styled markers   :", [l.get_marker() for l in ax.lines])
print("styled linestyles:", [l.get_linestyle() for l in ax.lines])

# --- secondary_y
fig, ax = fresh()
temp = pd.DataFrame({"orders": [120, 145, 139, 180],
                     "temp": [28.1, 28.9, 29.4, 30.2]})
ax = temp.plot(ax=ax, secondary_y="temp")
axs = fig.axes
print("\nsecondary axes   :", len(axs))
print("right ylabel set :", axs[1].get_ylabel() != "")
print("right line color :", axs[1].lines[0].get_color() if axs[1].lines else None)

# --- equivalence: same chart both ways (mp-46 anchor)
x = np.arange(4)
dur = np.array([120.0, 145.0, 139.0, 180.0])
fig, ax = fresh()
ax.plot(x, dur, label="durian")
ax.legend()
xlim_a, ylim_a = ax.get_xlim(), ax.get_ylim()

fig2, ax2 = fresh()
pd.Series(dur, name="durian").plot(ax=ax2, legend=True)
xlim_b, ylim_b = ax2.get_xlim(), ax2.get_ylim()

print("\nxydata equal     :",
      np.allclose(ax.lines[0].get_xydata(), ax2.lines[0].get_xydata()))
print("xlim equal       :", np.allclose(xlim_a, xlim_b), xlim_a, xlim_b)
print("ylim equal       :", np.allclose(ylim_a, ylim_b), ylim_a, ylim_b)
print("marker difference:", ax.lines[0].get_marker(), "vs",
      ax2.lines[0].get_marker())
