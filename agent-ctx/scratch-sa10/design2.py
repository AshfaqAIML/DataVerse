import statistics

def five(xs):
    xs = sorted(xs)
    n = len(xs)
    mid = n // 2
    if n % 2:
        med = xs[mid]
        lo, hi = xs[:mid], xs[mid+1:]
    else:
        med = (xs[mid-1] + xs[mid]) / 2
        lo, hi = xs[:mid], xs[mid:]
    return xs[0], statistics.median(lo), med, statistics.median(hi), xs[-1]

print("=== E1: two support hotlines, 9 values each (minutes to human) ===")
alpha = [2, 5, 7, 8, 9, 11, 14, 18, 44]
beta = [7, 10, 11, 12, 13, 14, 15, 16, 21]
for name, xs in (("Alpha", alpha), ("Beta", beta)):
    mn, q1, med, q3, mx = five(xs)
    iqr = q3 - q1
    over15 = [x for x in xs if x > 15]
    print(f"{name}: five {mn}|{q1}|{med}|{q3}|{mx}  IQR {iqr}  mean {statistics.mean(xs):.4f} "
          f"sd {statistics.stdev(xs):.4f}  over 15 min: {over15} ({len(over15)} of 9)")

print()
print("=== ASSESSMENT sa-as-2: nine agents' resolved tickets ===")
tickets = [22, 24, 25, 25, 26, 27, 28, 29, 400]
print(f"mean = {statistics.mean(tickets):.4f}  median = {statistics.median(tickets)}")
print(f"values the mean exceeds: {sum(1 for t in tickets if statistics.mean(tickets) > t)} of 9")

print()
print("=== ASSESSMENT sa-as-4: fifteen page-load times ===")
loads = [0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.4, 1.6, 1.8, 2.0, 2.2, 2.5, 2.9, 3.4, 4.2]
mn, q1, med, q3, mx = five(loads)
print(f"correct (median of halves, median excluded): {mn} | {q1} | {med} | {q3} | {mx}  IQR {q3-q1}")
# distractor: halves include the median (first 8 / last 8)
mid = len(loads) // 2
q1_bad = statistics.median(loads[:mid+1])
q3_bad = statistics.median(loads[mid:])
print(f"median-in-halves variant: {q1_bad} | {q3_bad}")

print()
print("=== ASSESSMENT sa-as-6: fences from Q1=12, Q3=20, median 16 ===")
q1, q3, med = 12, 20, 16
iqr = q3 - q1
print(f"IQR={iqr}  lower={q1 - 1.5*iqr}  upper={q3 + 1.5*iqr}")
print(f"median-based wrong fence: {med + 1.5*iqr}")
for v in (22, 26, 31, 35, 40):
    print(f"  {v}: {'FLAGGED' if v > q3 + 1.5*iqr else 'inside'}")

print()
print("=== WORKSHOP: courier datasets ===")
swiftline = [14, 15, 16, 17, 18, 18, 19, 19, 20, 20, 20, 21, 21, 22, 22, 23, 23, 24,
             24, 24, 25, 25, 25, 26, 26, 27, 27, 28, 28, 29, 30, 31, 32, 33, 34, 36,
             38, 52, 61, 68]
anchor = [20, 21, 22, 22, 23, 23, 23, 24, 24, 24, 25, 25, 25, 25, 26, 26, 26, 26,
          27, 27, 27, 27, 28, 28, 28, 28, 29, 29, 29, 30, 30, 30, 31, 31, 32, 32,
          33, 34, 35, 36]
for name, xs in (("Swiftline", swiftline), ("Anchor", anchor)):
    xs2 = sorted(xs)
    mn, q1, med, q3, mx = five(xs2)
    iqr = q3 - q1
    lo, hi = q1 - 1.5*iqr, q3 + 1.5*iqr
    flags = [x for x in xs2 if x < lo or x > hi]
    print(f"{name}: n={len(xs2)}")
    print(f"  five: {mn} | {q1} | {med} | {q3} | {mx}  IQR {iqr}")
    print(f"  mean {statistics.mean(xs2):.4f}  sd {statistics.stdev(xs2):.4f}")
    print(f"  fences {lo} .. {hi}  flags {flags}")
