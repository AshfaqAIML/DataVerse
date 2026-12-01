# Round 22 probe 3 — non-numeric columns, NaN gaps, and the hidden-exclusion audit.
import warnings
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

def fresh():
    plt.close("all")
    return plt.subplots()

# --- what does df.plot() do with a string column mixed in?
df_str = pd.DataFrame({"week": [1, 2, 3], "durian": [120, 145, 139],
                       "note": ["a", "b", "c"]})
with warnings.catch_warnings(record=True) as caught:
    warnings.simplefilter("always")
    fig, ax = fresh()
    ax = df_str.plot()
    print("lines drawn with str column:", len(ax.lines))
    print("line labels                :", [l.get_label() for l in ax.lines])
    print("warnings raised            :", len(caught))
    for w in caught[:2]:
        print("  warn:", str(w.message)[:100])

# --- a frame with ONLY a string column
df_only_str = pd.DataFrame({"note": ["a", "b", "c"]})
try:
    fig, ax = fresh()
    ax = df_only_str.plot()
    print("only-str lines:", len(ax.lines))
except Exception as e:
    print("only-str raises:", type(e).__name__, "-", str(e)[:120])

# --- NaN in a line chart: what matplotlib receives and draws
s = pd.Series([120.0, np.nan, 139.0, 180.0], index=[1, 2, 3, 4], name="durian")
fig, ax = fresh()
ax = s.plot(marker="o")
xy = ax.lines[0].get_xydata()
print("NaN xydata rows :", xy.shape[0])
print("NaN mask         :", [bool(v) for v in np.isnan(xy[:, 1])])
print("path vertices    :", len(ax.lines[0].get_path().vertices))

# --- NaN in a bar chart: bar simply not drawn
fig, ax = fresh()
ax = s.plot(kind="bar")
heights = [p.get_height() for p in ax.containers[0]]
print("bar heights      :", [None if np.isnan(h) else h for h in heights])
print("bar count        :", len(ax.containers[0]))

# --- a zero is not a NaN: both drawn differently
s0 = pd.Series([120.0, 0.0, 139.0], index=[1, 2, 3])
fig, ax = fresh()
ax = s0.plot(kind="bar")
print("zero bar heights :", [p.get_height() for p in ax.containers[0]])

# --- df with NaN in one column of two: one line breaks, the other doesn't
df = pd.DataFrame({
    "durian": [120.0, np.nan, 139.0, 180.0],
    "mango": [90.0, 100.0, 95.0, 110.0],
})
fig, ax = fresh()
ax = df.plot()
for l in ax.lines:
    print("column", l.get_label(), "y:", l.get_xydata()[:, 1].tolist())

# --- isna as the transparent audit tool (carded in Part H, reused here)
print("missing per column:")
print(df.isna().sum().to_string())
print("rows kept if dropna (would hide 3 real readings):", len(df.dropna()))
