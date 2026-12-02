"""Probe 7 — final claims before authoring.

1. Plain matplotlib (no pandas) date plot: which locator/formatter by default?
2. WeekdayLocator() default = Mondays? tick dates on 8-week span.
3. axvspan default alpha (None -> opaque?).
4. Merged legend across twin axes: the manual pattern.
5. rolling std band with fill_between readbacks.
6. Hourly series with markers + concise labels (the tryIt shape).
7. DateFormatter format directives sample: %Y %b %d %H %M on one date.
8. annotate offset points: ann.xy vs xyann readback.
"""
import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

print("=== 1. plain matplotlib date defaults ===")
fig, ax = plt.subplots()
d = pd.date_range("2026-03-02", periods=14, freq="D")
ax.plot(d, np.arange(14) * 2.0, marker="o", ms=3)
print("locator  :", type(ax.xaxis.get_major_locator()).__name__)
print("formatter:", type(ax.xaxis.get_major_formatter()).__name__)
fig.canvas.draw()
print("labels   :", [t.get_text() for t in ax.get_xticklabels()][:5])
plt.close(fig)

print()
print("=== 2. WeekdayLocator() default ===")
print("MO constant:", repr(mdates.MO))
fig, ax = plt.subplots()
weeks = pd.date_range("2026-01-05", periods=56, freq="D")
ax.plot(weeks, np.linspace(10, 30, 56), lw=1)
ax.xaxis.set_major_locator(mdates.WeekdayLocator())  # defaults to Monday
ax.xaxis.set_major_formatter(mdates.DateFormatter("%b %d"))
fig.canvas.draw()
labels = [t.get_text() for t in ax.get_xticklabels()]
print("count:", len(labels), "| first 3:", labels[:3])
days = [mdates.num2date(x).strftime("%A") for x in ax.get_xticks()]
print("all Mondays:", set(days))
plt.close(fig)

print()
print("=== 3. axvspan default alpha ===")
fig, ax = plt.subplots()
ax.plot(d, np.arange(14) * 2.0)
sp = ax.axvspan(d[3], d[6])
print("alpha default:", sp.get_alpha(), "| fc:", sp.get_facecolor())
sp2 = ax.axvspan(d[8], d[10], alpha=0.25)
print("alpha set    :", sp2.get_alpha())
plt.close(fig)

print()
print("=== 4. merged legend across twin axes ===")
idx = pd.date_range("2026-03-01", periods=20, freq="D")
rng = np.random.default_rng(5)
orders = pd.Series(100 + rng.normal(0, 6, 20).cumsum(), index=idx, name="orders")
temp = pd.Series(29 + rng.normal(0, 0.8, 20), index=idx, name="temp C")
fig, ax = plt.subplots(figsize=(6.4, 3.4))
ax.plot(idx, orders.values, color="tab:blue", label="orders")
ax2 = ax.twinx()
ax2.plot(idx, temp.values, color="tab:red", label="temp C")
lines = ax.get_lines() + ax2.get_lines()
ax.legend(lines, [l.get_label() for l in lines], loc="upper left", fontsize=8)
print("axes count :", len(fig.axes))
print("legend on  :", ax.get_legend() is not None,
      "| ax2 legend:", ax2.get_legend() is not None)
print("labels     :", [t.get_text() for t in ax.get_legend().get_texts()])
plt.close(fig)

print()
print("=== 5. rolling mean +/- std band ===")
t120 = pd.date_range("2026-01-01", periods=120, freq="D")
rng2 = np.random.default_rng(0)
temp120 = pd.Series(24 + 6 * np.sin(np.arange(120) * 2 * np.pi / 30.0)
                    + rng2.normal(0, 1.2, 120), index=t120, name="temp")
rm = temp120.rolling(14, center=True).mean()
rs = temp120.rolling(14, center=True).std()
fig, ax = plt.subplots(figsize=(7.0, 3.6))
ax.plot(temp120.index, temp120.values, lw=0.8, alpha=0.5, label="raw")
ax.plot(rm.index, rm.values, lw=1.8, color="tab:red", label="14-day mean")
ax.fill_between(rs.index, (rm - rs).values, (rm + rs).values,
                color="tab:red", alpha=0.15, label="mean +/- 1 std")
ax.legend(fontsize=8, loc="upper right")
print("lines   :", len(ax.lines), "| collections:", len(ax.collections))
print("mean@60 :", round(float(rm.iloc[60]), 3))
print("std@60  :", round(float(rs.iloc[60]), 3))
print("band@60 :", round(float((rm - rs).iloc[60]), 3),
      round(float((rm + rs).iloc[60]), 3))
print("first mean NaN (center, min default):", bool(pd.isna(rm.iloc[0])))
plt.close(fig)

print()
print("=== 6. hourly + concise (tryIt shape) ===")
hours = pd.date_range("2026-07-06 00:00", periods=48, freq="h")
cpu = 32 + 18 * np.abs(np.sin(np.arange(48) * np.pi / 12.0))
fig, ax = plt.subplots(figsize=(7.0, 3.4))
ax.plot(hours, cpu, lw=1.2, color="tab:blue")
loc = mdates.AutoDateLocator()
ax.xaxis.set_major_locator(loc)
ax.xaxis.set_major_formatter(mdates.ConciseDateFormatter(loc))
fig.canvas.draw()
print("labels:", [t.get_text() for t in ax.get_xticklabels()][:6])
plt.close(fig)

print()
print("=== 7. DateFormatter directives ===")
ts = pd.Timestamp("2026-03-09 14:05:30")
for f in ["%Y", "%b %d %Y", "%d/%m/%Y", "%H:%M", "%Y-%m-%d %H:%M"]:
    print(f"  '{f}' ->", mdates.DateFormatter(f).format_data(
        mdates.date2num(ts)))

print()
print("=== 8. annotate offset points readback ===")
fig, ax = plt.subplots()
ax.plot(idx, orders.values, lw=1)
peak = orders.idxmax()
ann = ax.annotate("peak", xy=(peak, float(orders.max())),
                  xytext=(15, 10), textcoords="offset points",
                  arrowprops=dict(arrowstyle="->"))
print("ann.xy (day float, y):", round(float(mdates.date2num(ann.xy[0])), 1),
      round(float(ann.xy[1]), 1))
print("ann.xyann (offset):", ann.xyann, "| textcoords:", ann.textcoords)
plt.close(fig)
