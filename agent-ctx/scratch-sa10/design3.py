import statistics

def five(xs):
    xs = sorted(xs)
    mid = len(xs) // 2
    lo, hi = (xs[:mid], xs[mid + 1:]) if len(xs) % 2 else (xs[:mid], xs[mid:])
    return xs[0], statistics.median(lo), statistics.median(xs), statistics.median(hi), xs[-1]

def portrait(name, xs):
    mn, q1, med, q3, mx = five(xs)
    iqr = q3 - q1
    flags = [x for x in sorted(xs) if x < q1 - 1.5 * iqr or x > q3 + 1.5 * iqr]
    print(name, "five:", mn, "|", q1, "|", med, "|", q3, "|", mx, " IQR", iqr,
          "mean", statistics.mean(xs), "sd", round(statistics.stdev(xs), 4),
          "flags", flags, "z290", round((290 - statistics.mean(xs)) / statistics.stdev(xs), 4))

# final Swiftline / Anchor workshop data
swiftline = [14, 15, 16, 17, 18, 18, 19, 19, 20, 20, 21, 21, 22, 22, 23, 23, 24,
             24, 24, 25, 25, 25, 26, 26, 27, 27, 28, 28, 29, 30, 31, 32, 33, 34,
             36, 38, 41, 44, 61, 68]
anchor = [20, 21, 22, 22, 23, 23, 23, 24, 24, 24, 25, 25, 25, 25, 26, 26, 26, 26,
          27, 27, 27, 27, 28, 28, 28, 28, 29, 29, 29, 30, 30, 30, 31, 31, 32, 32,
          33, 34, 35, 36]
print("len swiftline:", len(swiftline), " len anchor:", len(anchor))
portrait("Swiftline", swiftline)
portrait("Anchor  ", anchor)
print("median diff:", statistics.median(anchor) - statistics.median(swiftline))
print("5-min tally Swiftline:", [(lo, sum(1 for x in swiftline if lo <= x < lo + 5)) for lo in range(10, 70, 5)])
print("5-min tally Anchor:  ", [(lo, sum(1 for x in anchor if lo <= x < lo + 5)) for lo in range(10, 70, 5)])

# format checks
print("fmt checks:")
print(f"{statistics.mean(swiftline):.4g} {statistics.mean(anchor):.4g}")
print(f"{statistics.stdev(swiftline):.4g} {statistics.stdev(anchor):.4g}")
print(f"{statistics.median(anchor) - statistics.median(swiftline):.1f}")
print(f"{95.4 - 79.95:.2f}")
print(f"{79.95:.4g} {95.4:.4g} {39.33023391268596:.1f} {19.305834776048442:.1f}")
print(f"{2.5:.0f}")
