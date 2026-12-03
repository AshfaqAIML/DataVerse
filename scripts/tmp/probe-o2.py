"""Probe O-2: SVG/PDF/EPS structure, fonttype, rasterized artists in vector."""
import io
import re
import matplotlib
matplotlib.use("agg", force=True)
import matplotlib.pyplot as plt
import numpy as np

fig, ax = plt.subplots(figsize=(6.4, 4.8), dpi=100)
x = np.linspace(0, 10, 400)
ax.plot(x, np.sin(x), lw=2)
ax.scatter([2, 5, 8], [0.5, -0.5, 0.9], s=80)
ax.set_title("Vector structure probe")

# ---------- SVG ----------
for ft in ("path", "none"):
    matplotlib.rcParams["svg.fonttype"] = ft
    buf = io.BytesIO()
    fig.savefig(buf, format="svg")
    svg = buf.getvalue().decode()
    m = re.search(r'<svg[^>]*>', svg)
    print(f"svg.fonttype={ft}: {len(svg)} bytes, tag={m.group(0)[:110] if m else None}")
    print("  has <path>:", "<path" in svg, "| has <text:", "<text" in svg, "| has <image:", "<image" in svg)
    if ft == "path":
        tm = re.search(r"<text[^>]*>", svg)
        print("  first <text>:", tm.group(0)[:100] if tm else None)

# ---------- PDF ----------
for ft in (3, 42):
    matplotlib.rcParams["pdf.fonttype"] = ft
    buf = io.BytesIO()
    fig.savefig(buf, format="pdf")
    pdf = buf.getvalue()
    print(f"pdf.fonttype={ft}: {len(pdf)} bytes, header={pdf[:9]}")
    mb = re.findall(rb"/MediaBox\s*\[([^\]]+)\]", pdf)
    print("  MediaBox:", [m.decode() for m in mb])
    print("  has /Font:", b"/Font" in pdf, "| Type3:", b"/Type3" in pdf if ft == 3 else b"/TrueType" in pdf)

# ---------- EPS ----------
buf = io.BytesIO()
fig.savefig(buf, format="eps")
eps = buf.getvalue()
print(f"eps: {len(eps)} bytes, header={eps[:30]}")
mb = re.findall(rb"%%BoundingBox:\s*([^\n]+)", eps)
print("  BoundingBox:", mb[0].decode() if mb else None)

# ---------- rasterized artist inside SVG/PDF ----------
fig2, ax2 = plt.subplots(figsize=(6.4, 4.8), dpi=100)
ax2.plot(x, np.sin(x) + np.random.default_rng(0).normal(0, 0.4, 400), lw=0, marker=".", rasterized=True)
ax2.plot(x, np.sin(x), lw=2)
ax2.set_title("Rasterized scatter inside vector")
for fmt in ("svg", "pdf"):
    buf = io.BytesIO()
    fig2.savefig(buf, format=fmt, dpi=200)
    data = buf.getvalue()
    n_img = data.count(b"<image") if fmt == "svg" else data.count(b"/Subtype /Image")
    print(f"{fmt} w/ rasterized artist: {len(data)} bytes, embedded images={n_img}")

# same figure NOT rasterized for comparison
for fmt in ("svg", "pdf"):
    buf = io.BytesIO()
    fig2.savefig(buf, format=fmt, dpi=200)
    data = buf.getvalue()
    print(f"  (artists keep state; rasterized flag persists across saves: {fig2.axes[0].lines[0].get_rasterized()})")
    break

# ---------- zorder rasterization ----------
fig3, ax3 = plt.subplots(figsize=(6.4, 4.8), dpi=100)
ax3.set_rasterization_zorder(-10)
ax3.plot(x, np.sin(x))
buf = io.BytesIO()
fig3.savefig(buf, format="svg")
print("rasterization_zorder=-10 (no artist below): svg bytes:", len(buf.getvalue()))

# clean up rcParams we touched
matplotlib.rcParams["svg.fonttype"] = "path"
matplotlib.rcParams["pdf.fonttype"] = 42
plt.close("all")
print("restored svg.fonttype:", matplotlib.rcParams["svg.fonttype"], "| pdf.fonttype:", matplotlib.rcParams["pdf.fonttype"])
