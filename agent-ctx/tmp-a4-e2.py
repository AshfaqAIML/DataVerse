import statistics

def five(xs):
    xs = sorted(xs); mid = len(xs) // 2
    med = xs[mid] if len(xs) % 2 else (xs[mid - 1] + xs[mid]) / 2
    lo, hi = (xs[:mid], xs[mid + 1:]) if len(xs) % 2 else (xs[:mid], xs[mid:])
    return xs[0], statistics.median(lo), med, statistics.median(hi), xs[-1]

trucks = {"truck A": [2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 11],
          "truck B": [3.5, 4, 4.5, 4.5, 5, 5.5, 5.5, 6, 6.5]}
for name, xs in trucks.items():
    mn, q1, med, q3, mx = five(xs); iqr = q3 - q1
    flags = [x for x in xs if x < q1 - 1.5 * iqr or x > q3 + 1.5 * iqr]
    print(f"{name}: mean {statistics.mean(xs):.1f}  five-number {mn}/{q1}/{med}/{q3}/{mx}  IQR {iqr}  sd {statistics.stdev(xs):.2f}")
    print(f"  fences {q1 - 1.5 * iqr}..{q3 + 1.5 * iqr}  flagged: {flags or 'none'}")
