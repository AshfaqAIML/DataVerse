"""Probe 5 — mp-51 time-based annotations: axvline, axvspan, annotate,
transforms, and what happens when the visible range changes.

Questions:
  1. Does axvline accept a datetime directly? axvspan too?
  2. ax.annotate with xy=(Timestamp, value): works? arrow readback?
  3. Blended transform (ax.get_yaxis_transform / blended transforms):
     x in data coords (date), y in axes fraction — position stability.
  4. When xlim changes, which annotations move with the DATA and which
     stay put (verify via display coordinates)?
  5. axvspan readbacks: patches on the axes; alpha default behavior.
  6. ax.text with data coords vs axes coords.
  7. Multiple events without clutter: offsets, rotation?
  8. axhline for a reference level.
"""
import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import matplotlib.transforms as mtransforms
import numpy as np
import pandas as pd

days = pd.date_range("2026-03-01", periods=31, freq="D")
rng = np.random.default_rng(7)
load = pd.Series(100 + rng.normal(0, 8, 31).cumsum(), index=days)

print("=== 1. axvline / axvspan with datetime directly ===")
fig, ax = plt.subplots(figsize=(6.4, 3.4))
ax.plot(load.index, load.values, lw=1.2)
v = ax.axvline(pd.Timestamp("2026-03-15"), color="tab:red", ls="--", lw=1.2)
span = ax.axvspan(pd.Timestamp("2026-03-08"), pd.Timestamp("2026-03-12"),
                  color="tab:orange", alpha=0.2)
print("vline xdata :", [str(x) for x in v.get_xdata()])
print("vline type  :", type(v).__name__)
print("span type   :", type(span).__name__)
print("span xy     :", [[round(float(a), 2) for a in pt] for pt in span.get_xy()])
print("span alpha  :", span.get_alpha())
print("span zorder :", span.get_zorder(), "| line zorder:",
      ax.lines[0].get_zorder())
plt.close(fig)

print()
print("=== 2. annotate with a date + arrow ===")
fig, ax = plt.subplots(figsize=(6.4, 3.4))
ax.plot(load.index, load.values, lw=1.2)
peak_day = load.idxmax()
ann = ax.annotate(
    "peak " + str(peak_day.date()),
    xy=(peak_day, float(load.max())),
    xytext=(peak_day - pd.Timedelta(days=8), float(load.max()) + 25),
    arrowprops=dict(arrowstyle="->", color="tab:red"),
    fontsize=9,
)
print("annotation type :", type(ann).__name__)
print("texts on axes   :", len(ax.texts))
print("xy (data)       :", (round(float(mdates.date2num(ann.xy[0])), 1),
                             round(float(ann.xy[1]), 1)))
print("arrow patch     :", ann.arrow_patch is not None)
plt.close(fig)

print()
print("=== 3. blended transform: date in x, axes fraction in y ===")
fig, ax = plt.subplots(figsize=(6.4, 3.4))
ax.plot(load.index, load.values, lw=1.2)
trans = mtransforms.blended_transform_factory(ax.transData, ax.transAxes)
t = ax.text(pd.Timestamp("2026-03-20"), 0.05, "note at top of data",
            transform=trans, fontsize=9, color="tab:blue")
print("text transform set :", t.get_transform() is trans)
# its display position stays at the axes' bottom even if ylim changes
ax.set_ylim(0, 400)
fig.canvas.draw()
bb = t.get_window_extent()
print("text y (display)   :", round(bb.y0, 1))
ax.set_ylim(0, 1000)
fig.canvas.draw()
bb2 = t.get_window_extent()
print("after ylim change  :", round(bb2.y0, 1), "(y fraction pinned)")
plt.close(fig)

print()
print("=== 4. which annotations move when xlim changes ===")
fig, ax = plt.subplots(figsize=(6.4, 3.4))
ax.plot(load.index, load.values, lw=1.2)
v = ax.axvline(pd.Timestamp("2026-03-15"), color="tab:red", ls="--")
t_data = ax.text(pd.Timestamp("2026-03-15"), 60, "data coords",
                 fontsize=9)
t_axes = ax.text(0.5, 0.5, "axes coords", transform=ax.transAxes,
                 fontsize=9)
fig.canvas.draw()
x_before = v.get_window_extent().x0
ax.set_xlim(pd.Timestamp("2026-03-05"), pd.Timestamp("2026-03-25"))
fig.canvas.draw()
x_after = v.get_window_extent().x0
print("vline moved px    :", round(x_after - x_before, 1), "(moves with data)")
# a date at the centre of the OLD view is off-screen now? or repositioned?
print("data text visible :", t_data.get_window_extent().x0 > 0)
print("axes text visible :", t_axes.get_window_extent().x0 > 0)
plt.close(fig)

print()
print("=== 6. ax.text placement variants ===")
fig, ax = plt.subplots(figsize=(6.4, 3.4))
ax.plot(load.index, load.values, lw=1.2)
ax.text(0.02, 0.95, "axes fraction (0.02, 0.95)", transform=ax.transAxes,
        fontsize=9, va="top")
ax.text(0.98, 0.05, "right-bottom", transform=ax.transAxes, fontsize=9,
        ha="right")
print("texts:", len(ax.texts))
plt.close(fig)

print()
print("=== 8. axhline reference level ===")
fig, ax = plt.subplots(figsize=(6.4, 3.4))
ax.plot(load.index, load.values, lw=1.2)
h = ax.axhline(float(load.mean()), color="grey", ls=":")
print("hline ydata:", [round(float(y), 2) for y in h.get_ydata()])
print("mean value :", round(float(load.mean()), 2))
plt.close(fig)

print()
print("=== concise ticks + annotations combined (final figure shape) ===")
fig, ax = plt.subplots(figsize=(7.0, 3.8))
ax.plot(load.index, load.values, lw=1.4, label="raw")
ax.plot(load.index, load.rolling(7, min_periods=1).mean().values,
        lw=1.6, ls="--", label="7-day rolling mean")
loc = mdates.AutoDateLocator()
ax.xaxis.set_major_locator(loc)
ax.xaxis.set_major_formatter(mdates.ConciseDateFormatter(loc))
ax.axvspan(pd.Timestamp("2026-03-08"), pd.Timestamp("2026-03-12"),
           color="tab:orange", alpha=0.2, label="campaign")
peak_day = load.idxmax()
ax.annotate("peak", xy=(peak_day, float(load.max())),
            xytext=(20, -10), textcoords="offset points",
            arrowprops=dict(arrowstyle="->"))
ax.legend(loc="upper left", fontsize=8)
fig.canvas.draw()
print("lines  :", len(ax.lines), "| texts:", len(ax.texts),
      "| patches:", len(ax.patches), "| legend:",
      ax.get_legend() is not None)
print("labels :", [t.get_text() for t in ax.get_xticklabels()][:5])
plt.close(fig)
