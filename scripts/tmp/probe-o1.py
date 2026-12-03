"""Probe O-1: savefig signature, formats, DPI, bbox_inches, transparency."""
import inspect
import io
import struct
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
from matplotlib.figure import Figure

# --- signature ---
print("savefig sig:", inspect.signature(Figure.savefig))

# --- supported formats from the agg backend canvas ---
from matplotlib.backends.backend_agg import FigureCanvasAgg
print("formats:", sorted(FigureCanvasAgg.get_supported_filetypes().items()))

# --- figure size x dpi -> pixel dims ---
fig, ax = plt.subplots(figsize=(6.4, 4.8), dpi=100)
ax.plot([1, 2, 3], [1, 4, 9])
for dpi in (100, 150, 300):
    buf = io.BytesIO()
    fig.savefig(buf, format="png", dpi=dpi)
    data = buf.getvalue()
    w, h = struct.unpack(">II", data[16:24])
    print(f"dpi={dpi}: {w}x{h}px, {len(data)} bytes")

# --- bbox_inches None vs tight, pad effect ---
for bbox, pad in ((None, None), ("tight", 0.1), ("tight", 0.5)):
    buf = io.BytesIO()
    kw = {"format": "png", "dpi": 100}
    if bbox is not None:
        kw["bbox_inches"] = bbox
    if pad is not None:
        kw["pad_inches"] = pad
    fig.savefig(buf, **kw)
    data = buf.getvalue()
    w, h = struct.unpack(">II", data[16:24])
    print(f"bbox={bbox} pad={pad}: {w}x{h}px")

# --- transparency -> PNG color type ---
buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=100, transparent=True)
data = buf.getvalue()
# IHDR color type byte is at offset 25
print("transparent=True IHDR colortype:", data[25], "(6 = RGBA)")
buf = io.BytesIO()
fig.savefig(buf, format="png", dpi=100)
print("default IHDR colortype:", buf.getvalue()[25], "(0 = grayscale? no: 2 = RGB, 6 = RGBA)")
plt.close("all")
