"""Probe O-5: print_figure signature, metadata, jpeg quality, mplstyle file, rc_file_defaults."""
import inspect
import io
import os
import tempfile
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
from matplotlib.backend_bases import FigureCanvasBase

# real kwarg surface lives on print_figure
print("print_figure sig:", inspect.signature(FigureCanvasBase.print_figure))

fig, ax = plt.subplots(figsize=(4, 3))
ax.plot([0, 1], [0, 1])

# metadata: pdf only (and svg with a different key set)
buf = io.BytesIO()
fig.savefig(buf, format="pdf", metadata={"Title": "Probe figure", "Author": "DataVerse"})
pdf = buf.getvalue()
print("pdf has Title:", b"Probe figure" in pdf, "| has Author:", b"DataVerse" in pdf)
try:
    buf = io.BytesIO()
    fig.savefig(buf, format="png", metadata={"Title": "nope"})
    print("png metadata: accepted")
except TypeError as e:
    print("png metadata raises TypeError:", str(e)[:60])

# jpeg quality
sizes = []
for q in (10, 95):
    buf = io.BytesIO()
    fig.savefig(buf, format="jpg", dpi=100, pil_kwargs={"quality": q})
    sizes.append(buf.getbuffer().nbytes)
print(f"jpg bytes quality 10 vs 95: {sizes[0]} vs {sizes[1]}")

# format from filename extension; BytesIO has none -> format required
buf = io.BytesIO()
try:
    fig.savefig(buf)
    print("BytesIO without format: no error?")
except ValueError as e:
    print("BytesIO without format raises ValueError:", str(e)[:100])

# custom .mplstyle file (LOCAL only — real file on disk)
style_text = """
figure.figsize : 7.2, 4.5
figure.dpi : 120
font.size : 13
lines.linewidth : 2.5
axes.grid : True
grid.linestyle : :
axes.facecolor : #f7f7f2
"""
with tempfile.NamedTemporaryFile("w", suffix=".mplstyle", delete=False) as f:
    f.write(style_text)
    style_path = f.name
before = (matplotlib.rcParams["font.size"], matplotlib.rcParams["figure.figsize"])
matplotlib.style.use(style_path)
after = (matplotlib.rcParams["font.size"], matplotlib.rcParams["figure.figsize"],
         matplotlib.rcParams["lines.linewidth"], matplotlib.rcParams["axes.facecolor"])
print("custom style:", before, "->", after)
matplotlib.style.use("default")
print("back to default font.size:", matplotlib.rcParams["font.size"])
os.remove(style_path)

# rc_file_defaults: restores the values from the ORIGINAL matplotlibrc (loaded at import)
matplotlib.rcParams["font.size"] = 30
matplotlib.rcParams["figure.figsize"] = [10, 10]
matplotlib.rc_file_defaults()
print("after rc_file_defaults:", matplotlib.rcParams["font.size"], matplotlib.rcParams["figure.figsize"])

# where the default matplotlibrc comes from
print("matplotlibrc path:", matplotlib.matplotlib_fname())
print("config dir:", matplotlib.get_configdir())
plt.close("all")
