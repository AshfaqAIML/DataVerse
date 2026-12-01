# Round 22 probe 5 — datetime indexes, the date axis pandas installs,
# sort_index chaos, resample, and the k=3 grouped-bar anchor.
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

def fresh():
    plt.close("all")
    return plt.subplots()

# --- k=3 grouped bars: does the geometry formula hold?
df3 = pd.DataFrame({
    "a": [1, 2], "b": [2, 1], "c": [3, 2],
}, index=["x", "y"])
fig, ax = fresh()
ax = df3.plot.bar()
for ci, cont in enumerate(ax.containers):
    print(f"k=3 container {ci} x={[round(float(p.get_x()), 4) for p in cont]}"
          f" w={round(float(cont[0].get_width()), 4)}")

# --- to_datetime and the installed date axis
dates = ["2026-03-02", "2026-03-03", "2026-03-05", "2026-03-06"]
rev = pd.Series([180, 195, 240, 210], index=pd.to_datetime(dates))
print("\nindex type      :", type(rev.index).__name__)
print("first 3 index   :", [str(i.date()) for i in rev.index[:3]])

fig, ax = fresh()
ax = rev.plot()
print("locator class   :", type(ax.xaxis.get_major_locator()).__name__)
print("formatter class :", type(ax.xaxis.get_major_formatter()).__name__)
print("xydata          :", [[str(pd.Timestamp(x).date()), y]
                            for x, y in ax.lines[0].get_xydata()])

# --- unsorted index: the zigzag, quantified
shuffled = pd.Series([240, 180, 210, 195],
                     index=pd.to_datetime(["2026-03-05", "2026-03-02",
                                           "2026-03-06", "2026-03-03"]))
fig, ax = fresh()
ax = shuffled.plot()
xs = [pd.Timestamp(x) for x, _ in ax.lines[0].get_xydata()]
goes_up = [bool(xs[i] < xs[i + 1]) for i in range(len(xs) - 1)]
print("\nunsorted x order:", [str(t.date()) for t in xs])
print("monotonic?      :", goes_up)
fig, ax = fresh()
ax = shuffled.sort_index().plot()
xs = [pd.Timestamp(x) for x, _ in ax.lines[0].get_xydata()]
print("sorted x order  :", [str(t.date()) for t in xs])

# --- resample: weekly means
daily = pd.Series(
    [180, 195, 240, 210, 188, 202, 230, 205, 199, 215],
    index=pd.date_range("2026-03-02", periods=10, freq="D"),
)
weekly = daily.resample("W").mean()
print("\nweekly index    :", [str(i.date()) for i in weekly.index])
print("weekly values   :", [round(float(v), 3) for v in weekly.values])
print("weekly count    :", len(weekly))

# --- monthly means of the same series
print("monthly mean    :", round(float(daily.resample("ME").mean().iloc[0]), 4))

# --- the tick labels pandas wrote on the date axis
fig, ax = fresh()
ax = daily.plot()
labels = [t.get_text() for t in ax.get_xticklabels()]
print("date tick labels:", labels)

# --- figsize / title / grid / legend kwargs actually work through .plot()
fig, ax = fresh()
ax = daily.plot(figsize=(5, 3), title="daily revenue", grid=True,
                style="o-")
print("title           :", ax.get_title())
print("grid on         :", ax.xaxis._major_tick_kw.get("gridOn", None))
print("marker          :", ax.lines[0].get_marker())
print("linewidth       :", round(float(ax.lines[0].get_linewidth()), 2))
print("figure size     :", tuple(round(float(v), 1) for v in fig.get_size_inches()))
