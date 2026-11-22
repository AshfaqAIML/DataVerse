import statistics

# one representative Tuesday, delivery times in minutes
SWIFT = [15, 16, 17, 17, 18, 18, 19, 19, 20, 20, 21, 21, 22, 22, 23, 23, 24, 24, 25, 25,
         26, 26, 27, 28, 29, 30, 31, 32, 33, 35, 37, 39, 41, 44, 47, 52, 58, 64, 72, 86]
PARC = [21, 22, 22, 22, 23, 23, 23, 23, 24, 24, 24, 24, 24, 25, 25, 25, 25, 25, 26, 26,
        26, 26, 27, 27, 27, 27, 28, 28, 28, 29, 29, 30, 30, 31, 31, 32, 32, 33, 33, 34]

def portrait(xs):
    xs = sorted(xs)
    n = len(xs)
    med = statistics.median(xs)
    q1 = statistics.median(xs[:n // 2])
    q3 = statistics.median(xs[n // 2:])
    iqr = q3 - q1
    lo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr
    return {"n": n, "mean": statistics.mean(xs), "median": med, "sd": statistics.stdev(xs),
            "min": xs[0], "q1": q1, "q3": q3, "max": xs[-1], "iqr": iqr, "lo": lo, "hi": hi,
            "flagged": [x for x in xs if x < lo or x > hi]}

a, b = portrait(SWIFT), portrait(PARC)
rows = [("n", f"{a['n']}", f"{b['n']}"),
        ("mean (min)", f"{a['mean']:.2f}", f"{b['mean']:.2f}"),
        ("median (min)", f"{a['median']:.1f}", f"{b['median']:.1f}"),
        ("sd (min)", f"{a['sd']:.2f}", f"{b['sd']:.2f}"),
        ("min", f"{a['min']}", f"{b['min']}"),
        ("Q1", f"{a['q1']:.1f}", f"{b['q1']:.1f}"),
        ("Q3", f"{a['q3']:.1f}", f"{b['q3']:.1f}"),
        ("max", f"{a['max']}", f"{b['max']}"),
        ("IQR", f"{a['iqr']:.1f}", f"{b['iqr']:.1f}"),
        ("lower fence", f"{a['lo']:.1f}", f"{b['lo']:.1f}"),
        ("upper fence", f"{a['hi']:.1f}", f"{b['hi']:.1f}"),
        ("beyond fences", f"{len(a['flagged'])}", f"{len(b['flagged'])}"),
        ("runs over 45 min (SLA)", f"{sum(1 for x in SWIFT if x > 45)}", f"{sum(1 for x in PARC if x > 45)}")]
print("WORKSHOP A - THE ONE-PAGE DATA PORTRAIT (courier renewal, one Tuesday, minutes)")
print(f"{'':24}{'SwiftEx':>10}{'ParcLine':>10}")
for label, va, vb in rows:
    print(f"{label:24}{va:>10}{vb:>10}")
print()
print(f"flagged beyond fences: SwiftEx {a['flagged']}, ParcLine {b['flagged']}")
print("VERDICT: sign ParcLine.")
print(f"Centre: medians are a wash ({a['median']:.1f} vs {b['median']:.1f} min, SwiftEx barely faster).")
print(f"Spread: ParcLine's middle half is {a['iqr'] / b['iqr']:.1f}x tighter (IQR {a['iqr']:.1f} vs {b['iqr']:.1f}) and its sd {a['sd'] / b['sd']:.1f}x smaller.")
print(f"Shape: both right-skewed, but SwiftEx owns every fence-breaker and all 6 SLA refunds --")
print("its tail is a weekly habit, not an accident. Speed you can promise beats speed you can't.")
