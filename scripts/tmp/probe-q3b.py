# Part Q probe 3b — style effects + plt.style.use("default") special case.
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np

def read_style(style_name):
    with plt.style.context(style_name):
        fig, ax = plt.subplots()
        ax.plot([1, 2], [3, 4])
        ax.grid(True)
        info = {
            "facecolor": matplotlib.rcParams["axes.facecolor"],
            "grid_ls": matplotlib.rcParams["grid.linestyle"],
            "line_color": matplotlib.rcParams["lines.color"] if "lines.color" in matplotlib.rcParams else "?",
            "axes_prop": str(matplotlib.rcParams["axes.prop_cycle"].by_key().get("color", [])[:2]),
        }
        plt.close(fig)
    return info

print("default   :", read_style("default"))
print("seaborn   :", read_style("seaborn-v0_8"))
print("bmh       :", read_style("bmh"))

# plt.style.use("default") — special name not listed in available
plt.style.use("seaborn-v0_8")
tainted = matplotlib.rcParams["axes.facecolor"]
plt.style.use("default")
restored = matplotlib.rcParams["axes.facecolor"]
print("use(seaborn) facecolor:", tainted, "| use(default) restored:", restored)
print("use('default') is a legal call even though not in available:",
      "default" not in plt.style.available)
