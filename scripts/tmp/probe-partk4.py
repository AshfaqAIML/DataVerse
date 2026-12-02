"""Probe 4 — mp-50 irregular timestamps, NaN/NaT gaps, resample, reindex.

Questions:
  1. matplotlib positions x by ELAPSED TIME — prove xydata spacing matches
     time gaps, not row number.
  2. Row-number plot (ax.plot(y)) vs date plot.
  3. NaN in y: how does the line behave? xydata keeps the NaN point?
  4. NaT in the index: what happens when plotting?
  5. reindex onto a daily date_range: NaNs appear; count.
  6. resample('D') on irregular: aggregation semantics; min_count.
  7. fillna(0) vs interpolate vs leave NaN — the three states.
  8. Line across a long gap: connected? how to break honestly.
"""
import matplotlib
matplotlib.use("agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

print("=== 1. x positions follow ELAPSED TIME ===")
idx = pd.to_datetime(["2026-03-01", "2026-03-02", "2026-03-03",
                      "2026-03-20", "2026-03-21"])
y = [10.0, 12.0, 14.0, 30.0, 32.0]
fig, ax = plt.subplots()
ax.plot(idx, y, marker="o")
xy = ax.lines[0].get_xydata()
print("xydata     :", [[round(float(a), 2), round(float(b), 1)] for a, b in xy])
print("x spacing  :", [round(float(xy[i + 1, 0] - xy[i, 0]), 2)
                       for i in range(len(xy) - 1)])
print("row plot (no dates) x:", end=" ")
fig2, ax2 = plt.subplots()
ax2.plot(y, marker="o")
print([round(float(a), 2) for a in ax2.lines[0].get_xydata()[:, 0]])
plt.close("all")

print()
print("=== 3. NaN in y — line breaks, xydata keeps the point ===")
s = pd.Series([1.0, 2.0, np.nan, 4.0, 5.0],
              index=pd.date_range("2026-03-01", periods=5))
fig, ax = plt.subplots()
ax.plot(s.index, s.values, marker="o")
xy = ax.lines[0].get_xydata()
print("xydata rows :", len(xy))
print("has NaN     :", bool(np.isnan(xy).any()))
print("NaN at row  :", int(np.argmax(np.isnan(xy[:, 1]))))
# count actual SEGMENTS matplotlib drew:
segs = ax.lines[0].get_path()
codes = [int(c) for c in segs.codes] if segs.codes is not None else []
print("path codes  :", codes[:8])
print("vertices n  :", len(segs.vertices))
plt.close(fig)

print()
print("=== 4. NaT in the index — what happens? ===")
idx_nat = pd.to_datetime(["2026-03-01", None, "2026-03-03", "2026-03-04"])
s_nat = pd.Series([1.0, 2.0, 3.0, 4.0], index=idx_nat)
print("index       :", [str(t) for t in idx_nat])
try:
    fig, ax = plt.subplots()
    ax.plot(s_nat.index, s_nat.values, marker="o")
    xy = ax.lines[0].get_xydata()
    print("plotted rows:", len(xy))
    print("xydata      :", [[str(pd.Timestamp(a).date()) if not np.isnan(a) else "NaT",
                             round(float(b), 1)] for a, b in xy])
    plt.close(fig)
except Exception as e:
    print("plot raised:", type(e).__name__, "-", str(e)[:120])

print()
print("=== 5. reindex onto a full daily grid ===")
full = pd.date_range("2026-03-01", "2026-03-31")
have = pd.Series([10.0, 12.0, 14.0, 30.0, 32.0],
                 index=pd.to_datetime(["2026-03-01", "2026-03-02",
                                       "2026-03-03", "2026-03-20",
                                       "2026-03-21"]))
reg = have.reindex(full)
print("grid rows   :", len(reg))
print("missing     :", int(reg.isna().sum()))
print("present     :", int(reg.notna().sum()))

print()
print("=== 6. resample('D') on irregular observations ===")
rs = have.resample("D").mean()
print("resample rows:", len(rs))
print("non-NaN      :", int(rs.notna().sum()))
rsc = have.resample("D").count()
print("counts per day:", [int(v) for v in rsc])
# resample bins are intervals; a 23:59 reading on Mar 19 would fall in Mar 19 bin
edge = pd.Series([5.0], index=[pd.Timestamp("2026-03-19 23:59")])
print("edge reading bin:", str(edge.resample('D').mean().index[0].date()),
      "value:", float(edge.resample("D").mean().iloc[0]))
# the default bin label is the LEFT edge (day start)
print("resample mean of Mar 20 bin:", float(have.resample('D').mean().loc['2026-03-20']))

print()
print("=== 7. three states: NaN, zero, filled ===")
reg_zero = reg.fillna(0.0)
reg_ffill = reg.ffill()
print("NaN grid sum  :", float(reg.sum()))
print("fillna(0) sum :", float(reg_zero.sum()))
print("ffill count   :", int(reg_ffill.notna().sum()))
print("ffill sum     :", round(float(reg_ffill.sum()), 1))

print()
print("=== 8. long gap: raw connects, reindexed breaks ===")
# raw irregular: NO NaN values -> line connects straight across 17 days
fig, ax = plt.subplots()
ax.plot(have.index, have.values, marker="o")
xy_raw = ax.lines[0].get_xydata()
print("raw rows   :", len(xy_raw), "| any NaN:", bool(np.isnan(xy_raw).any()))
print("raw jump x :", [round(float(xy_raw[i + 1, 0] - xy_raw[i, 0]), 1)
                       for i in range(len(xy_raw) - 1)])
plt.close(fig)
# reindexed grid: NaN stretch -> line breaks across the gap
fig, ax = plt.subplots()
ax.plot(reg.index, reg.values, marker="o", ms=3)
xy_reg = ax.lines[0].get_xydata()
print("grid rows  :", len(xy_reg), "| NaN rows:", int(np.isnan(xy_reg[:, 1]).sum()))
nan_run = np.isnan(xy_reg[:, 1])
runs = []
start = None
for i, isnan_v in enumerate(nan_run):
    if isnan_v and start is None:
        start = i
    elif not isnan_v and start is not None:
        runs.append((start, i - 1)); start = None
if start is not None:
    runs.append((start, len(nan_run) - 1))
print("NaN runs (grid indices):", runs)
print("break spans:", [(str(reg.index[a].date()), str(reg.index[b].date()))
                       for a, b in runs])
plt.close(fig)
# gap detection on the RAW index (timestamp diffs):
diffs = pd.Series(have.index).diff()
print("raw index diffs (days):", [None if pd.isna(d) else round(d.total_seconds() / 86400, 1)
                                  for d in diffs])
