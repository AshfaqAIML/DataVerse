"""Probe 8 — exact values for the timeseries PlotViz TS-port unit tests.

Computes, on the pinned build, the exact numbers the TypeScript helpers
must reproduce:
  1. date2num floats for the explorer's dates.
  2. rolling(5)/rolling(3) obs-window means + counts (pump series).
  3. rolling('5D')/rolling('7D') time-window means + counts.
  4. Real ConciseDateFormatter labels for the three dataset spans.
  5. Hourly dataset: rolling behavior with null values (7D windows).
"""
import matplotlib
matplotlib.use("agg")
import matplotlib.dates as mdates
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

print("=== 1. date2num floats ===")
for d in ["2026-03-01", "2026-03-02", "2026-03-03", "2026-03-20",
          "2026-03-21", "2026-07-06", "2026-07-07", "2026-07-08"]:
    print(d, "->", float(mdates.date2num(pd.Timestamp(d))))

print()
print("=== 2. obs windows on the pump series ===")
idx = pd.to_datetime(["2026-03-01", "2026-03-02", "2026-03-03",
                      "2026-03-20", "2026-03-21"])
flow = pd.Series([45.2, 44.8, 45.5, 38.1, 37.9], index=idx)
print("rolling(3).mean :", [None if pd.isna(v) else round(float(v), 4)
                            for v in flow.rolling(3).mean()])
print("rolling(5).mean :", [None if pd.isna(v) else round(float(v), 4)
                            for v in flow.rolling(5).mean()])
print("rolling(5).count:", [None if pd.isna(v) else int(v)
                            for v in flow.rolling(5).count()])

print()
print("=== 3. time windows on the pump series ===")
print("rolling('5D').mean :", [round(float(v), 4) for v in flow.rolling("5D").mean()])
print("rolling('5D').count:", [int(v) for v in flow.rolling("5D").count()])
print("rolling('7D').mean :", [round(float(v), 4) for v in flow.rolling("7D").mean()])
print("rolling('7D').count:", [int(v) for v in flow.rolling("7D").count()])

print()
print("=== 4. real concise labels for the three spans ===")
def span_ticks(start, end):
    fig, ax = plt.subplots(figsize=(7.0, 3.6))
    idx = pd.date_range(start, end, freq="D")
    ax.plot(idx, np.linspace(0, 1, len(idx)), lw=1)
    loc = mdates.AutoDateLocator()
    ax.xaxis.set_major_locator(loc)
    ax.xaxis.set_major_formatter(mdates.ConciseDateFormatter(loc))
    fig.canvas.draw()
    labels = [t.get_text() for t in ax.get_xticklabels()]
    ticks = [round(float(x), 4) for x in ax.get_xticks()]
    plt.close(fig)
    return labels, ticks

for start, end in [("2026-03-01", "2026-03-21"),
                   ("2026-03-01", "2026-03-31")]:
    labels, ticks = span_ticks(start, end)
    print(f"{start}..{end}")
    print("  labels:", labels)
    print("  ticks:", ticks)

# hourly span
fig, ax = plt.subplots(figsize=(7.0, 3.6))
hours = pd.date_range("2026-07-06 00:00", "2026-07-07 23:00", freq="h")
ax.plot(hours, np.linspace(0, 1, len(hours)), lw=1)
loc = mdates.AutoDateLocator()
ax.xaxis.set_major_locator(loc)
ax.xaxis.set_major_formatter(mdates.ConciseDateFormatter(loc))
fig.canvas.draw()
print("hourly 48h")
print("  labels:", [t.get_text() for t in ax.get_xticklabels()])
print("  ticks:", [round(float(x), 4) for x in ax.get_xticks()][:6])
plt.close(fig)

print()
print("=== 5. hourly with 2 nulls: 7D + 24h windows ===")
h = pd.date_range("2026-07-06 00:00", periods=48, freq="h")
vals = 22 + 2 * np.sin(np.arange(48) * 2 * np.pi / 24)
s = pd.Series(vals, index=h)
s.iloc[26] = np.nan
s.iloc[27] = np.nan
print("rolling('24h').count head:", [int(v) for v in s.rolling("24h").count()][:3])
print("rolling('24h').count at 27:", int(s.rolling("24h").count().iloc[27]))
print("rolling('24h').mean at 27:", round(float(s.rolling("24h").mean().iloc[27]), 4))
print("NaN-aware: mean window skips NaN (24 obs, 22 counted)")
