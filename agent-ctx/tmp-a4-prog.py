import statistics

def readout(name, xs):
    xs = sorted(xs); n = len(xs); mid = n // 2
    med = xs[mid] if n % 2 else (xs[mid - 1] + xs[mid]) / 2
    lo, hi = (xs[:mid], xs[mid + 1:]) if n % 2 else (xs[:mid], xs[mid:])
    q1, q3 = statistics.median(lo), statistics.median(hi)
    iqr = q3 - q1; lo_f, hi_f = q1 - 1.5 * iqr, q3 + 1.5 * iqr
    xbar, s = statistics.mean(xs), statistics.stdev(xs)
    flags = [x for x in xs if x < lo_f or x > hi_f]
    print(f"{name}: n={n}  mean={xbar:.1f}s  median={med}s  sd={s:.1f}s")
    print(f"  five-number: {xs[0]} / {q1} / {med} / {q3} / {xs[-1]}s  IQR={iqr}s")
    print(f"  fences {lo_f:.1f}..{hi_f:.1f}s  flagged: {flags or 'none'}")
    side = "tail runs right" if xbar > med else "roughly balanced"
    print(f"  shape: mean sits {xbar - med:+.1f}s from the median -> {side}")

flow_a = [42, 55, 61, 68, 72, 78, 84, 90, 97, 108, 125, 152]
flow_b = [31, 38, 44, 49, 54, 58, 63, 67, 74, 82, 95, 141]
readout("flow A (current)", flow_a)
readout("flow B (redesign)", flow_b)
