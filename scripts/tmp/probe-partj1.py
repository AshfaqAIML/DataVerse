# Round 22 probe 1 — the pandas plotting API surface on the pinned build.
# Captures the REAL signature/docstring lines the cards must quote, and the
# return types of the plotting accessors.
import inspect
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import pandas as pd

print("pandas", pd.__version__)

def docsig(obj, label):
    doc = inspect.getdoc(obj) or ""
    first = doc.split("\n")[0] if doc else "(no doc)"
    print(f"[{label}] doc-first-line: {first}")
    try:
        print(f"[{label}] inspect.signature: {inspect.signature(obj)}")
    except (TypeError, ValueError) as e:
        print(f"[{label}] inspect.signature failed: {e}")

docsig(pd.Series.plot, "Series.plot")
docsig(pd.Series.plot.__call__, "Series.plot.__call__")
docsig(pd.DataFrame.plot, "DataFrame.plot")
docsig(pd.DataFrame.plot.__call__, "DataFrame.plot.__call__")

# the accessor object itself
print("type(pd.Series.plot)      :", type(pd.Series.plot).__name__)
print("type(pd.DataFrame.plot)   :", type(pd.DataFrame.plot).__name__)

# kind-specific accessors exist?
for kind in ["line", "bar", "barh", "hist", "box", "kde", "area", "pie", "scatter", "hexbin"]:
    print(f"has plot.{kind}:", hasattr(pd.DataFrame.plot, kind))
for kind in ["line", "bar", "barh", "hist", "box", "kde", "area", "pie"]:
    print(f"Series has plot.{kind}:", hasattr(pd.Series.plot, kind))

# plot.bar signature-ish doc line
docsig(pd.DataFrame.plot.bar, "DataFrame.plot.bar")
docsig(pd.Series.plot.line, "Series.plot.line")
docsig(pd.DataFrame.plot.scatter, "DataFrame.plot.scatter")

# plain pandas calls we will card / use
docsig(pd.Series.value_counts, "Series.value_counts")
docsig(pd.DataFrame.groupby, "DataFrame.groupby")
docsig(pd.to_datetime, "pd.to_datetime")

# what df.plot() RETURNS (no ax given; with ax given)
df = pd.DataFrame({"durian": [120, 145, 139, 180], "mango": [90, 100, 95, 110]})
ret = df.plot()
print("df.plot() returns         :", type(ret).__name__)
print("is current axes           :", ret is plt.gca())
print("lines drawn               :", len(ret.lines))
print("line labels               :", [l.get_label() for l in ret.lines])
print("line xydata[0]            :", ret.lines[0].get_xydata().tolist())

fig2, ax2 = plt.subplots()
ret2 = df.plot(ax=ax2)
print("df.plot(ax=ax2) returns   :", type(ret2).__name__)
print("returns the same ax object:", ret2 is ax2)
print("legend present            :", ret2.get_legend() is not None)

s = pd.Series([3, 5, 4, 7], index=["a", "b", "c", "d"], name="checks")
axs = s.plot()
print("Series.plot() returns     :", type(axs).__name__)
print("series line labels        :", [l.get_label() for l in axs.lines])
print("series legend present     :", axs.get_legend() is not None)
