"""Probe O-3: rcParams defaults, rc/rc_context/rcdefaults, styles, fonts."""
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt

rc = matplotlib.rcParams
keys = [
    "figure.figsize", "figure.dpi", "savefig.dpi", "savefig.format",
    "savefig.bbox", "savefig.pad_inches", "savefig.transparent",
    "font.family", "font.size", "font.serif", "font.sans-serif",
    "lines.linewidth", "lines.markersize", "axes.facecolor",
    "figure.facecolor", "axes.grid", "axes.titlesize", "axes.labelsize",
    "xtick.labelsize", "legend.frameon", "legend.fontsize",
    "svg.fonttype", "pdf.fonttype", "figure.constrained_layout.use",
    "axes.prop_cycle", "text.color", "axes.edgecolor",
]
for k in keys:
    try:
        print(f"{k} = {rc[k]!r}")
    except KeyError:
        print(f"{k} = <MISSING>")

# --- rc_context restoration proof ---
before = dict(rc)
with matplotlib.rc_context({"lines.linewidth": 10, "font.size": 20}):
    inside = (rc["lines.linewidth"], rc["font.size"])
    fig, ax = plt.subplots()
    line, = ax.plot([0, 1], [0, 1])
    lw_inside = line.get_linewidth()
    plt.close(fig)
after = (rc["lines.linewidth"], rc["font.size"])
print("inside ctx:", inside, "| line lw:", lw_inside, "| after:", after, "| restored:", before["lines.linewidth"] == rc["lines.linewidth"])

# --- rc() grouping + rcdefaults ---
matplotlib.rc("grid", color="r", linestyle=":")
print("after rc(grid):", rc["grid.color"], rc["grid.linestyle"])
matplotlib.rcdefaults()
print("after rcdefaults:", rc["grid.color"], rc["grid.linestyle"], "| figsize back:", rc["figure.figsize"])

# --- rc_file_defaults exists? ---
print("has rc_file_defaults:", hasattr(matplotlib, "rc_file_defaults"))

# --- styles ---
avail = matplotlib.style.available
print("style.available (%d):" % len(avail), sorted(avail))
before_figsize = rc["figure.figsize"]
matplotlib.style.use("seaborn-v0_8-whitegrid")
print("seaborn-whitegrid figsize:", rc["figure.figsize"], "| grid on:", rc["axes.grid"], "| axes.facecolor:", rc["axes.facecolor"])
with matplotlib.style.context("bmh"):
    ctx = (rc["figure.figsize"], rc["axes.grid"])
print("bmh ctx:", ctx, "| after ctx back:", rc["figure.figsize"], rc["axes.grid"])
matplotlib.style.use("default")
print("back to default:", rc["figure.figsize"])

# --- font fallback: a font that does not exist ---
import warnings
with warnings.catch_warnings(record=True) as wlist:
    warnings.simplefilter("always")
    matplotlib.rcParams["font.family"] = "Charteritious-NotExist"
    fig, ax = plt.subplots()
    ax.set_title("fallback probe")
    buf = __import__("io").BytesIO()
    fig.savefig(buf, format="png")
    plt.close(fig)
for w in wlist:
    print("WARNING:", str(w.message)[:150])
found = matplotlib.font_manager.findfont("Charteritious-NotExist", fallback_to_default=False) if False else None
try:
    matplotlib.font_manager.findfont("Charteritious-NotExist")
except Exception as e:
    print("findfont raised:", type(e).__name__, str(e)[:120])
# restore
matplotlib.rcParams["font.family"] = ["sans-serif"]
print("DejaVu path:", matplotlib.font_manager.findfont("DejaVu Sans"))
