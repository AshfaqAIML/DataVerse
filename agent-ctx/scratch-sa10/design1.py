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

def portrait(name, xs):
    xs = sorted(xs)
    mn, q1, med, q3, mx = five(xs)
    iqr = q3 - q1
    lo_f, hi_f = q1 - 1.5*iqr, q3 + 1.5*iqr
    flags = [x for x in xs if x < lo_f or x > hi_f]
    m = statistics.mean(xs)
    s = statistics.stdev(xs)
    print(f"{name}: n={len(xs)}")
    print(f"  sorted: {xs}")
    print(f"  five: {mn} | {q1} | {med} | {q3} | {mx}   IQR={iqr}")
    print(f"  mean={m:.4f}  sample sd={s:.4f}")
    print(f"  fences: {lo_f} .. {hi_f}  flags={flags}")
    return dict(n=len(xs), mn=mn, q1=q1, med=med, q3=q3, mx=mx, iqr=iqr,
                mean=m, sd=s, lo=lo_f, hi=hi_f, flags=flags, xs=xs)

# ---- control (current checkout), n=40, right-skewed, one big straggler ----
control = [55, 58, 60, 63, 65, 67, 68, 70, 71, 72, 73, 75, 76, 78, 79, 80, 82, 83,
           85, 86, 88, 89, 91, 92, 94, 96, 97, 99, 101, 104, 107, 110, 114, 118,
           123, 128, 135, 142, 152, 290]

# ---- redesign (new checkout), n=40, tighter, slightly faster, no flags ----
redesign = [42, 48, 51, 54, 57, 59, 61, 63, 65, 66, 67, 69, 70, 71, 72, 73, 75, 76,
            77, 78, 79, 80, 81, 83, 84, 85, 87, 88, 90, 92, 93, 95, 97, 99, 102,
            105, 109, 113, 118, 124]

c = portrait("CONTROL", control)
print()
r = portrait("REDESIGN", redesign)

print()
print(f"median gap  (control - redesign): {c['med'] - r['med']}")
print(f"mean gap    (control - redesign): {c['mean'] - r['mean']:.4f}")
print(f"mean gap as % of control mean  : {(c['mean'] - r['mean']) / c['mean']:.1%}")
print(f"median gap as % of control med : {(c['med'] - r['med']) / c['med']:.1%}")
print(f"z of 290 inside control: {(290 - c['mean']) / c['sd']:.4f}")
print(f"sd ratio control/redesign: {c['sd'] / r['sd']:.2f}")
print(f"IQR ratio control/redesign: {c['iqr'] / r['iqr']:.2f}")

# truncated axis arithmetic (example 1): bars for medians, axis 70..95
gap = c['med'] - r['med']
print()
print(f"gap = {gap}")
print(f"truncated axis 70..95: gap share of axis = {gap / (95 - 70):.1%}")
print(f"zero-based axis 0..95: gap share of axis = {gap / 95:.1%}")
print(f"gap as share of control median = {gap / c['med']:.1%}")
print(f"magnification = {gap / (95 - 70) / (gap / 95):.2f}x")

# funnel / survivorship (example 2)
print()
started_c, started_r = 52, 46
print(f"control:   {c['n']} completions of {started_c} started = {c['n'] / started_c:.1%}")
print(f"redesign:  {r['n']} completions of {started_r} started = {r['n'] / started_r:.1%}")
print(f"abandon: control {started_c - c['n']}, redesign {started_r - r['n']}")

# coarse tallies at 30 s bins, start 30
for name, xs in (("control", control), ("redesign", redesign)):
    print()
    print(f"-- {name} tally, 30 s bins from 30 --")
    lo_val = 30
    while lo_val <= max(xs):
        cnt = sum(1 for x in xs if lo_val <= x < lo_val + 30)
        if cnt:
            print(f"{lo_val:3d}-{lo_val+30:3d}: {'#'*cnt} {cnt}")
        lo_val += 30
