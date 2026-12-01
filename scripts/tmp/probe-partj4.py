# Round 22 probe 4 — grouped/stacked bar geometry (the explorer's parity anchor),
# unstack, value_counts and groupby as plotting inputs.
import matplotlib
matplotlib.use("agg", force=True)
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

# --- grouped bars: the exact geometry pandas draws
fig, ax = fresh()
ax = orders.plot.bar()
print("containers       :", len(ax.containers))
for ci, cont in enumerate(ax.containers):
    xs = [round(float(p.get_x()), 4) for p in cont]
    ws = [round(float(p.get_width()), 4) for p in cont]
    print(f"container {ci} label={cont.get_label()} x={xs} width={ws}")

# --- stacked bars
fig, ax = fresh()
ax = orders.plot.bar(stacked=True)
for ci, cont in enumerate(ax.containers):
    xs = [round(float(p.get_x()), 4) for p in cont]
    print(f"stacked {ci} x={xs} w={round(float(cont[0].get_width()), 4)}",
          "bottoms=", [round(float(p.get_y()), 1) for p in cont])

# --- horizontal bars
fig, ax = fresh()
ax = orders.plot.barh()
print("barh y0          :", round(float(ax.containers[0][0].get_y()), 4),
      "height:", round(float(ax.containers[0][0].get_height()), 4))

# --- groupby().sum(): index becomes the group key
raw = pd.DataFrame({
    "city": ["Colombo", "Kandy", "Colombo", "Kandy", "Galle"],
    "fruit": ["durian", "durian", "mango", "mango", "durian"],
    "orders": [100, 60, 80, 110, 40],
})
by_city = raw.groupby("city")["orders"].sum()
print("\ngroupby sum:")
print(by_city.to_string())
fig, ax = fresh()
ax = by_city.plot.bar()
print("bar x centers    :", [round(float(p.get_x() + p.get_width() / 2), 4)
                             for p in ax.containers[0]])
print("bar labels       :", [t.get_text() for t in ax.get_xticklabels()])

# --- unstack: two-level index -> one bar group per outer, one series per inner
raw2 = pd.DataFrame({
    "city": ["Colombo", "Colombo", "Kandy", "Kandy"],
    "fruit": ["durian", "mango", "durian", "mango"],
    "orders": [100, 80, 60, 110],
})
pivot = raw2.groupby(["city", "fruit"])["orders"].sum().unstack()
print("\nunstacked:")
print(pivot.to_string())
fig, ax = fresh()
ax = pivot.plot.bar()
print("unstack containers:", len(ax.containers),
      [c.get_label() for c in ax.containers])

# --- value_counts: frequencies as a bar chart
sizes = pd.Series(["S", "M", "L", "M", "M", "S", "L", "M", "S", "L", "L"])
vc = sizes.value_counts()
print("\nvalue_counts:")
print(vc.to_string())
fig, ax = fresh()
ax = vc.plot.bar()
print("vc bar heights   :", [int(p.get_height()) for p in ax.containers[0]])

# --- sort order matters: sort_values vs sort_index
fig, ax = fresh()
ax = vc.sort_values().plot.bar()
print("sorted-by-count  :", [int(p.get_height()) for p in ax.containers[0]])
fig, ax = fresh()
ax = vc.sort_index().plot.bar()
print("sorted-by-label  :", [t.get_text() for t in ax.get_xticklabels()],
      [int(p.get_height()) for p in ax.containers[0]])
