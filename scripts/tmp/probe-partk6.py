"""Probe 6 — mp-48 multiple series / panels / formatter ordering.

Questions:
  1. Two series with different units: secondary_y readbacks (two Axes,
     separate legends? merged?).
  2. sharex panels: inner tick labels hidden? who owns the date axis.
  3. Setting ConciseDateFormatter BEFORE vs AFTER the pandas plot call —
     does the plot override it?
  4. Two-column DataFrame over a DatetimeIndex: lines, legend, date axis.
  5. Comparing two periods side by side (two axes, same y range).
  6. Equal-length check: plotting series with mismatched date indexes.
"""
import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

days = pd.date_range("2026-03-01", periods=30, freq="D")
rng = np.random.default_rng(11)
orders = pd.Series(90 + rng.normal(0, 10, 30).cumsum(), index=days, name="orders")
temp = pd.Series(29 + rng.normal(0, 1.0, 30), index=days, name="temp C")

print("=== 1. secondary_y: two axes, two legends ===")
fig, ax = plt.subplots(figsize=(6.4, 3.4))
orders.plot(ax=ax, color="tab:blue", label="orders")
ax2 = temp.plot(ax=ax.twinx(), color="tab:red", label="temp C")
print("axes in fig :", len(fig.axes))
print("ax yscale   :", round(float(ax.get_ylim()[0]), 1),
      round(float(ax.get_ylim()[1]), 1))
print("ax2 yscale  :", round(float(ax2.get_ylim()[0]), 1),
      round(float(ax2.get_ylim()[1]), 1))
print("ax legend   :", ax.get_legend() is not None)
print("ax2 legend  :", ax2.get_legend() is not None)
print("same x data :", np.allclose(ax.lines[0].get_xydata()[:, 0],
                                   ax2.lines[0].get_xydata()[:, 0]))
plt.close(fig)

print()
print("=== 2. sharex panels: who shows the date ticks ===")
fig, (axt, axb) = plt.subplots(2, 1, sharex=True, figsize=(6.4, 4.2))
axt.plot(days, orders.values, color="tab:blue")
axb.plot(days, temp.values, color="tab:red")
print("top tick labels empty :", all(not t.get_text() for t in axt.get_xticklabels()))
fig.canvas.draw()
print("bottom first labels   :", [t.get_text() for t in axb.get_xticklabels()][:4])
print("top after draw        :", [t.get_text() for t in axt.get_xticklabels()][:2])
print("x limits equal        :", axt.get_xlim() == axb.get_xlim())
plt.close(fig)

print()
print("=== 3. formatter set BEFORE vs AFTER the pandas plot ===")
# BEFORE: configure empty axes, then plot
fig, ax = plt.subplots()
loc = mdates.AutoDateLocator()
ax.xaxis.set_major_locator(loc)
ax.xaxis.set_major_formatter(mdates.ConciseDateFormatter(loc))
orders.plot(ax=ax)
print("BEFORE: formatter class:", type(ax.xaxis.get_major_formatter()).__name__)
plt.close(fig)
# AFTER: plot first, then configure
fig, ax = plt.subplots()
orders.plot(ax=ax)
ax.xaxis.set_major_locator(loc)
ax.xaxis.set_major_formatter(mdates.ConciseDateFormatter(loc))
print("AFTER : formatter class:", type(ax.xaxis.get_major_formatter()).__name__)
fig.canvas.draw()
print("AFTER labels          :", [t.get_text() for t in ax.get_xticklabels()][:5])
plt.close(fig)

print()
print("=== 4. two-column DataFrame over DatetimeIndex ===")
frame = pd.DataFrame({"orders": orders.values, "temp C": temp.values},
                     index=days)
fig, ax = plt.subplots()
frame.plot(ax=ax)
print("lines   :", len(ax.lines), [l.get_label() for l in ax.lines])
print("legend  :", ax.get_legend() is not None)
print("locator :", type(ax.xaxis.get_major_locator()).__name__)
plt.close(fig)

print()
print("=== 5. two periods side by side ===")
week1 = orders.loc["2026-03-02":"2026-03-08"]
week2 = orders.loc["2026-03-09":"2026-03-15"]
fig, (axl, axr) = plt.subplots(1, 2, figsize=(7.6, 3.2), sharey=True)
axl.plot(week1.index, week1.values, marker="o", ms=3)
axr.plot(week2.index, week2.values, marker="o", ms=3)
for a, t in ((axl, "first week"), (axr, "second week")):
    a.set_title(t)
    loc = mdates.AutoDateLocator()
    a.xaxis.set_major_locator(loc)
    a.xaxis.set_major_formatter(mdates.ConciseDateFormatter(loc))
fig.canvas.draw()
print("week1 rows:", len(week1), "week2 rows:", len(week2))
print("shared ylim:", axl.get_ylim() == axr.get_ylim())
print("left labels :", [t.get_text() for t in axl.get_xticklabels()][:4])
print("right labels:", [t.get_text() for t in axr.get_xticklabels()][:4])
plt.close(fig)

print()
print("=== 6. mismatched date indexes -> what happens ===")
a = pd.Series([1.0, 2.0], index=pd.to_datetime(["2026-03-01", "2026-03-02"]))
b = pd.Series([3.0, 4.0], index=pd.to_datetime(["2026-03-05", "2026-03-06"]))
fig, ax = plt.subplots()
ax.plot(a.index, a.values, label="a")
ax.plot(b.index, b.values, label="b")
ax.legend()
print("xlim spans both:", [mdates.num2date(x).strftime("%m-%d")
                            for x in ax.get_xlim()])
print("line count:", len(ax.lines))
plt.close(fig)
