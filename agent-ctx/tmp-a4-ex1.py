import statistics

def folds(xs):
    xs = sorted(xs); mid = len(xs) // 2
    med = xs[mid] if len(xs) % 2 else (xs[mid - 1] + xs[mid]) / 2
    lo, hi = (xs[:mid], xs[mid + 1:]) if len(xs) % 2 else (xs[:mid], xs[mid:])
    return statistics.median(lo), med, statistics.median(hi)

arms = {"A (current)": [42, 55, 61, 68, 72, 78, 84, 90, 97, 108, 125, 152],
        "B (redesign)": [31, 38, 44, 49, 54, 58, 63, 67, 74, 82, 95, 141]}
print(f"{'arm':<14}{'mean':>6}{'median':>7}{'Q1':>6}{'Q3':>6}{'IQR':>6}  flagged")
for name, xs in arms.items():
    q1, med, q3 = folds(xs); iqr = q3 - q1
    flags = [x for x in xs if x < q1 - 1.5 * iqr or x > q3 + 1.5 * iqr]
    print(f"{name:<14}{statistics.mean(xs):>6.1f}{med:>7}{q1:>6}{q3:>6}{iqr:>6}  {flags or 'none'}")
meds = {n: folds(xs)[1] for n, xs in arms.items()}
means = {n: statistics.mean(xs) for n, xs in arms.items()}
print(f"centre moved: mean {means['A (current)']:.1f} -> {means['B (redesign)']:.1f} ({means['A (current)'] - means['B (redesign)']:.1f}s),")
print(f"median {meds['A (current)']} -> {meds['B (redesign)']} ({meds['A (current)'] - meds['B (redesign)']:.1f}s)")
