# Round 22 probe 7 — style/color dict behavior on pandas 2.2.3 (the trap and
# its honest workarounds), plus readbacks used in the cards.
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import pandas as pd

def fresh():
    plt.close("all")
    return plt.subplots()

weeks = pd.DataFrame({
    "durian": [120, 145, 139, 180],
    "mango": [90, 100, 95, 110],
})

# --- color dict ALONE works
fig, ax = fresh()
ax = weeks.plot(ax=ax, color={"durian": "#0f766e", "mango": "#d97706"})
print("color dict alone :", [l.get_color() for l in ax.lines])

# --- style dict ALONE works (marker + linestyle per column)
fig, ax = fresh()
ax = weeks.plot(ax=ax, style={"durian": "o-", "mango": "s--"})
print("style dict alone :", [(l.get_marker(), l.get_linestyle()) for l in ax.lines])

# --- color dict + style dict together: the trap (column names contain
#     single-letter color codes like 'r' in durian)
try:
    fig, ax = fresh()
    weeks.plot(ax=ax, color={"durian": "#0f766e", "mango": "#d97706"},
               style={"durian": "o-", "mango": "s--"})
except ValueError as e:
    print("combined raises  : ValueError:", str(e)[:90])

# --- names WITHOUT color letters: does the combination then work?
safe = weeks.rename(columns={"durian": "tee", "mango": "sane"})
fig, ax = fresh()
ax = safe.plot(ax=ax, color={"tee": "#0f766e", "sane": "#d97706"},
               style={"tee": "o-", "sane": "s--"})
print("safe names combo :", [l.get_color() for l in ax.lines],
      [(l.get_marker(), l.get_linestyle()) for l in ax.lines])

# --- the honest workaround: restyle the Line2D objects after the call
fig, ax = fresh()
ax = weeks.plot(ax=ax, style={"durian": "o-", "mango": "s--"})
for line, col in zip(ax.lines, ["#0f766e", "#d97706"]):
    line.set_color(col)
print("restyle after    :", [l.get_color() for l in ax.lines])

# --- single-letter color check that the validation uses
from pandas.plotting._matplotlib.style import _color_in_style
print("_color_in_style('durian') :", _color_in_style("durian"))
print("_color_in_style('mango')  :", _color_in_style("mango"))
print("_color_in_style('tee')    :", _color_in_style("tee"))
print("letters checked          :", "b g r c m y k w")
