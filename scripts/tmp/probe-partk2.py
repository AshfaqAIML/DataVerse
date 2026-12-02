"""Probe 2 — mp-48 range selection: .loc slicing, partial strings, set_xlim.

Questions:
  1. Is .loc["date":"date"] inclusive on BOTH ends for a DatetimeIndex?
  2. Partial-string indexing s["2026-03"] — whole month? works on Series?
  3. set_xlim with datetime objects vs floats; effect on locator ticks.
  4. Data selection vs axis limit: xydata readback difference.
  5. Slicing with a missing end date — what happens?
  6. Unsorted index + .loc slice — behavior?
"""
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

days = pd.date_range("2026-03-01", periods=31, freq="D")
rng = np.random.default_rng(3)
sales = pd.Series(150 + rng.normal(0, 18, 31).cumsum(), index=days, name="sales")

print("=== .loc date slicing inclusivity ===")
sl = sales.loc["2026-03-10":"2026-03-16"]
print("rows          :", len(sl))
print("first         :", str(sl.index[0].date()))
print("last          :", str(sl.index[-1].date()))

print()
print("=== partial string: whole month / whole day ===")
march = sales.loc["2026-03"]
print("march rows    :", len(march))
one = sales.loc["2026-03-15"]
print("scalar s.loc['2026-03-15'] type:", type(one).__name__, "value:", float(one))
# slice with partial-string end: month resolution rounds the end UP
half = sales.loc["2026-03-10":"2026-04"]
print("partial right '2026-04' rows:", len(half),
      "last:", str(half.index[-1].date()))
ten = sales.loc["2026-03-10":"2026-03-1"]
print("odd partial '2026-03-1' rows:", len(ten))

print()
print("=== missing boundary dates ===")
feb = sales.loc["2026-02-25":"2026-03-05"]
print("feb-mar slice rows:", len(feb), "first:", str(feb.index[0].date()))
after = sales.loc["2026-04-01":"2026-04-30"]
print("april (no data) rows:", len(after), "empty:", after.empty)

print()
print("=== set_xlim with datetimes vs selection ===")
# A: select the data
sub = sales.loc["2026-03-10":"2026-03-16"]
fig, ax_a = plt.subplots()
ax_a.plot(sub.index, sub.values, marker="o")
print("A xydata n   :", len(ax_a.lines[0].get_xydata()))
print("A xlim       :", [str(mdates_d.date()) if hasattr(mdates_d, 'date') else mdates_d
                        for mdates_d in ax_a.get_xlim()])

# B: full data, restrict the VIEW
fig, ax_b = plt.subplots()
ax_b.plot(sales.index, sales.values, marker="o", ms=3)
ax_b.set_xlim(pd.Timestamp("2026-03-10"), pd.Timestamp("2026-03-16"))
print("B xydata n   :", len(ax_b.lines[0].get_xydata()))
import matplotlib.dates as mdates
print("B xlim floats:", [round(float(x), 3) for x in ax_b.get_xlim()])
print("B xlim dates :", [mdates.num2date(x).strftime("%Y-%m-%d")
                         for x in ax_b.get_xlim()])
print("B set_xlim accepts Timestamp -> stored as floats:",
      [round(float(x), 3) for x in ax_b.get_xlim()])
plt.close("all")

print()
print("=== set_xlim BEFORE plot / after: locator adapts? ===")
fig, ax = plt.subplots()
ax.plot(sales.index, sales.values, lw=1)
ax.set_xlim(pd.Timestamp("2026-03-05"), pd.Timestamp("2026-03-12"))
fig.canvas.draw()
print("ticks:", [mdates.num2date(x).strftime("%m-%d") for x in ax.get_xticks()])
plt.close(fig)

print()
print("=== unsorted index + .loc slice ===")
unsorted = pd.Series(
    [10, 11, 12, 13, 14, 15],
    index=pd.to_datetime(["2026-03-05", "2026-03-01", "2026-03-20",
                          "2026-03-03", "2026-03-10", "2026-03-15"]))
try:
    s2 = unsorted.loc["2026-03-05":"2026-03-15"]
    print("unsorted slice rows:", len(s2), "index:",
          [str(t.date()) for t in s2.index])
except Exception as e:
    print("unsorted slice raised:", type(e).__name__, "-", e)

print()
print("=== bool mask alternative (inclusive by construction) ===")
mask = (sales.index >= "2026-03-10") & (sales.index <= "2026-03-16")
print("mask rows:", int(mask.sum()))
