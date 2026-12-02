"""Probe 3 — mp-49 rolling: observation vs time windows, min_periods, center.

Questions:
  1. rolling(3).mean() exact values on a known series; head NaNs.
  2. min_periods=1 / center=True behavior.
  3. rolling("3D") time window on an IRREGULAR index — different result
     from rolling(3)?
  4. rolling(5) vs rolling("5D") on irregular — prove they differ.
  5. rolling median / std.
  6. Edge behavior: what does rolling produce before enough data?
  7. Lag: rolling mean after a sudden jump.
  8. rolling count for honesty (windows actually used).
"""
import numpy as np
import pandas as pd

print("=== rolling(3).mean() on a known regular series ===")
s = pd.Series([10, 20, 30, 40, 50], name="v")
r3 = s.rolling(3).mean()
print("values :", [None if pd.isna(v) else round(float(v), 4) for v in r3])
print("head 2 :", [bool(pd.isna(v)) for v in r3[:2]])

print()
print("=== min_periods=1 ===")
r1 = s.rolling(3, min_periods=1).mean()
print("values :", [round(float(v), 4) for v in r1])

print()
print("=== center=True ===")
rc = s.rolling(3, center=True).mean()
print("values :", [None if pd.isna(v) else round(float(v), 4) for v in rc])

print()
print("=== IRREGULAR series: obs window vs time window ===")
idx = pd.to_datetime([
    "2026-03-01", "2026-03-02", "2026-03-03", "2026-03-04",
    "2026-03-05",                        # 5 daily readings
    "2026-03-20", "2026-03-21", "2026-03-22",   # 15-day gap, then 3 more
])
vals = pd.Series([1.0, 2.0, 3.0, 4.0, 5.0, 50.0, 51.0, 52.0], index=idx)
print("obs window rolling(5).mean()   :",
      [None if pd.isna(v) else round(float(v), 3) for v in vals.rolling(5).mean()])
print("time window rolling('5D').mean():",
      [None if pd.isna(v) else round(float(v), 3) for v in vals.rolling("5D").mean()])
# the 5 obs window at 2026-03-20 averages [3,4,5,50,51] (spans 19 days);
# the 5-day window at 2026-03-20 sees only the rows within 5 days
print("rolling('5D').count()          :",
      [int(v) for v in vals.rolling("5D").count()])
print("rolling(5).count()  obs windows:",
      [None if pd.isna(v) else int(v) for v in vals.rolling(5).count()])

print()
print("=== rolling median / std (regular series) ===")
print("median :", [None if pd.isna(v) else round(float(v), 4)
                   for v in s.rolling(3).median()])
print("std    :", [None if pd.isna(v) else round(float(v), 4)
                   for v in s.rolling(3).std()])

print()
print("=== lag behind a sudden change ===")
jump = pd.Series([10, 10, 10, 10, 10, 50, 50, 50, 50, 50])
rj = jump.rolling(3, min_periods=1).mean()
print("rolling(3, min_periods=1):",
      [round(float(v), 2) for v in rj])

print()
print("=== rolling on non-datetime index with '5D' -> what error? ===")
plain = pd.Series([1.0, 2.0, 3.0])
try:
    plain.rolling("5D").mean()
    print("no error?!")
except Exception as e:
    print("error:", type(e).__name__, "-", str(e)[:90])

print()
print("=== rolling returns Series with same index ===")
out = s.rolling(2).mean()
print("type:", type(out).__name__, "| same index:", out.index.equals(s.index))

print()
print("=== window label alignment: trailing (default) vs centered head ===")
tr = pd.Series([1, 2, 3, 4], index=pd.date_range("2026-01-01", periods=4)).rolling(2).mean()
print("trailing:", [None if pd.isna(v) else float(v) for v in tr])
ce = pd.Series([1, 2, 3, 4], index=pd.date_range("2026-01-01", periods=4)).rolling(2, center=True, min_periods=1).mean()
print("centered:", [round(float(v), 3) for v in ce])
