# Round 22 probe 8 — card-honest docstring parameter lists, subplots=True
# return type, and the remaining readbacks the lessons quote.
import inspect
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

def params_section(obj):
    doc = inspect.getdoc(obj) or ""
    lines = doc.split("\n")
    out = []
    in_params = False
    for ln in lines:
        if ln.strip() == "Parameters":
            in_params = True
            continue
        if in_params:
            if ln.strip() in ("Returns", "See Also", "Notes", "Examples"):
                break
            out.append(ln)
    return "\n".join(out).strip()

print("=== Series.plot Parameters ===")
print(params_section(pd.Series.plot)[:900])
print()
print("=== DataFrame.plot Parameters ===")
print(params_section(pd.DataFrame.plot)[:1400])
print()
print("=== Series.resample signature ===")
print(inspect.signature(pd.Series.resample))
print("=== Series.resample Parameters (head) ===")
print(params_section(pd.Series.resample)[:400])
print()
print("=== Series.plot.bar Parameters ===")
print(params_section(pd.Series.plot.bar)[:300])

# --- subplots=True: what comes back?
weeks = pd.DataFrame({
    "durian": [120, 145, 139, 180],
    "mango": [90, 100, 95, 110],
})
ret = weeks.plot(subplots=True)
print("\nsubplots=True returns:", type(ret).__name__, ret.shape,
      [type(a).__name__ for a in ret.ravel()])
print("figure axes count  :", len(ret[0].figure.axes))

# --- hist per column
fig, ax = plt.subplots()
rng = np.random.default_rng(0)
dfh = pd.DataFrame({"a": rng.normal(0, 1, 60), "b": rng.normal(2, 1, 60)})
ret = dfh.plot.hist(ax=ax, alpha=0.6, bins=12)
print("hist patches       :", len(ax.patches), "return is ax:", ret is ax)

# --- box per column
fig, ax = plt.subplots()
ret = dfh.plot.box(ax=ax)
print("box lines+patches  :", len(ax.lines), len(ax.patches))

# --- area chart
fig, ax = plt.subplots()
ret = weeks.plot.area(ax=ax)
print("area patches       :", len(ax.patches),
      "labels:", [p.get_label() for p in ax.patches])

# --- pie from a Series
fig, ax = plt.subplots()
ret = pd.Series([95, 160, 80], index=["Colombo", "Kandy", "Galle"]).plot.pie(ax=ax)
print("pie wedges         :", len(ax.patches), "return is ax:", ret is ax)

# --- value_counts normalize
vc = pd.Series(["S", "M", "L", "M"]).value_counts(normalize=True)
print("normalize head     :", vc.round(3).to_dict())

# --- mean of a groupby with observed behavior
raw = pd.DataFrame({
    "city": ["Colombo", "Kandy", "Colombo", "Kandy", "Galle"],
    "orders": [100, 60, 80, 110, 40],
})
print("groupby city sums  :", raw.groupby("city")["orders"].sum().to_dict())
print("groupby city means :", raw.groupby("city")["orders"].mean().round(2).to_dict())
