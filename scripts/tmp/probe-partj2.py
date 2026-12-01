# Round 22 probe 2 — how the index becomes x, and legend behavior for Series.
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

def fresh():
    plt.close("all")
    return plt.subplots()

# --- numeric index that does NOT start at 0: x = the index values
s = pd.Series([120, 145, 139, 180], index=[1, 2, 3, 4], name="durian")
fig, ax = fresh()
ax = s.plot()
print("weeks 1..4 xydata :", ax.lines[0].get_xydata().tolist())
print("xlim              :", ax.get_xlim())

# --- default RangeIndex: x = 0..n-1
s2 = pd.Series([120, 145, 139, 180])
fig, ax = fresh()
ax = s2.plot()
print("RangeIndex xydata :", ax.lines[0].get_xydata().tolist())
print("line label        :", ax.lines[0].get_label())
print("legend for nameless Series:", ax.get_legend() is not None)

# --- named Series in isolation: legend or not?
fig, ax = fresh()
ax = pd.Series([1, 2, 3], name="named").plot()
print("legend for named Series  :", ax.get_legend() is not None)

# --- use_index=False: falls back to positions
fig, ax = fresh()
ax = s.plot(use_index=False)
print("use_index=False   :", ax.lines[0].get_xydata()[:, 0].tolist())

# --- string index: positions as x, strings as tick labels
s3 = pd.Series([95, 160, 80, 60], index=["Colombo", "Kandy", "Galle", "Jaffna"])
fig, ax = fresh()
ax = s3.plot(kind="bar")
print("bar containers    :", len(ax.containers))
print("bar heights       :", [round(p.get_height(), 1) for p in ax.containers[0]])
print("bar x positions   :", [round(p.get_x() + p.get_width() / 2, 3) for p in ax.containers[0]])
print("bar widths        :", round(ax.containers[0][0].get_width(), 4))
print("xticklabels       :", [t.get_text() for t in ax.get_xticklabels()])

# --- string index with a LINE chart: x is still positions 0..n-1
fig, ax = fresh()
ax = s3.plot()
print("line xydata       :", ax.lines[0].get_xydata().tolist())
print("line xticks       :", [t for t in ax.get_xticks()])
print("line xticklabels  :", [t.get_text() for t in ax.get_xticklabels()])

# --- x= and y= column selection on a DataFrame
df = pd.DataFrame({
    "week": [1, 2, 3, 4],
    "durian": [120, 145, 139, 180],
    "mango": [90, 100, 95, 110],
})
fig, ax = fresh()
ax = df.plot(x="week", y="durian")
print("x=week y=durian   :", ax.lines[0].get_xydata().tolist())
print("lines drawn       :", len(ax.lines))

fig, ax = fresh()
ax = df.plot(x="week", y=["durian", "mango"])
print("x=week y=[2 cols] :", len(ax.lines), "lines",
      [l.get_label() for l in ax.lines])

# --- column selection by [] before plotting
fig, ax = fresh()
ax = df[["durian", "mango"]].plot()
print("selected 2 cols   :", [l.get_label() for l in ax.lines])

# --- plotting a frame that contains a non-numeric column
df_str = pd.DataFrame({"week": [1, 2], "durian": [120, 145],
                       "note": ["a", "b"]})
try:
    df_str.plot()
except Exception as e:
    print("non-numeric plot raises:", type(e).__name__, "-", str(e)[:110])
