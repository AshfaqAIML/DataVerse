import json, subprocess, sys

SNIPS = {}

SNIPS['programming'] = '''import statistics

def portrait(xs):
    xs = sorted(xs)
    n = len(xs)
    med = statistics.median(xs)
    q1, q3 = statistics.median(xs[:n // 2]), statistics.median(xs[n // 2 + (n % 2):])
    iqr = q3 - q1
    flagged = [x for x in xs if x < q1 - 1.5 * iqr or x > q3 + 1.5 * iqr]
    return n, statistics.mean(xs), med, (xs[0], q1, med, q3, xs[-1]), statistics.stdev(xs), flagged

control = [52, 61, 67, 72, 75, 78, 81, 84, 88, 92, 96, 101, 107, 114, 123, 135, 152, 171, 198, 262]
variant = [48, 55, 60, 64, 67, 70, 72, 75, 78, 81, 84, 88, 92, 96, 101, 107, 114, 122, 133, 149]
for name, arm in (("control (old checkout)", control), ("variant (one-page)", variant)):
    n, mean, med, (mn, q1, _, q3, mx), sd, flagged = portrait(arm)
    print(f"{name}: n={n}, mean {mean:.1f}s, median {med:.1f}s, sd {sd:.1f}s")
    print(f"  five numbers {mn}/{q1}/{med}/{q3}/{mx}, IQR {q3 - q1:.1f}s, beyond fences: {flagged}")
c, v = portrait(control), portrait(variant)
print(f"readout: the variant's typical session saves {c[2] - v[2]:.1f}s ({(c[2] - v[2]) / c[2]:.0%} of the control median),")
print(f"with sd {c[4] / v[4]:.1f}x narrower and no fence-breakers of its own (control's stragglers: {c[5]}).")'''

SNIPS['ex1'] = '''control = ("control", 2014, 22, 63, 88, 118, 197)
variant = ("variant", 1988, 19, 55, 79, 96, 152)
for name, n, mn, q1, med, q3, mx in (control, variant):
    iqr = q3 - q1
    print(f'{name}: n={n:,} sessions, IQR={iqr}s, upper fence={q3 + 1.5 * iqr:.1f}s, max {mx}s stays inside')
saving = control[4] - variant[4]
print(f'typical saving: {saving}s of {control[4]}s = {saving / control[4]:.0%} off the median')
print(f'slow-quarter saving: Q3 {control[5]}s -> {variant[5]}s, {control[5] - variant[5]}s off the tail')'''

SNIPS['ex2'] = '''tickets = [172, 175, 188, 171, 168, 171, 169, 170, 167, 169]  # weeks 1-10, fix shipped after week 4
pre, post = tickets[:4], tickets[4:]
print(f'slide claim: week 3 ({pre[2]}) -> week 10 ({post[-1]}) = {(pre[2] - post[-1]) / pre[2]:.0%} down')
pre_mean, post_mean = sum(pre) / len(pre), sum(post) / len(post)
print(f'honest windows: pre-fix mean {pre_mean:.1f} (launch week kept in) -> post-fix mean {post_mean:.1f}')
print(f'real change: {(pre_mean - post_mean) / pre_mean:.1%}, not the 10% the slide sells')
print(f'axis trick: bar heights on a 160-200 axis: {(pre[2] - 160) / (post[-1] - 160):.1f}x; true ratio {pre[2] / post[-1]:.2f}x')'''

SNIPS['e1'] = '''mean_before, median_before = 4.8, 3.5
for label, base in (("mean", mean_before), ("median", median_before)):
    print(f"45% longer on the {label}: {base} -> {base * 1.45:.2f} min/session")
print(f"gap between the two readings: {1.45 * (mean_before - median_before):.2f} min/session")
print("which average was it? the claim never says -- and on skewed session times they are different claims")'''

SNIPS['e2'] = '''import statistics

def five(xs):
    xs = sorted(xs)
    n = len(xs)
    med = statistics.median(xs)
    q1, q3 = statistics.median(xs[:n // 2]), statistics.median(xs[n // 2:])
    iqr = q3 - q1
    lo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr
    return xs[0], q1, med, q3, xs[-1], iqr, lo, hi

ana = [38, 41, 42, 44, 45, 46, 47, 48, 49, 51, 53, 56, 60, 88]
ben = [42, 44, 45, 46, 46, 47, 47, 48, 48, 49, 50, 51, 52, 54]
for name, xs in (("Ana", ana), ("Ben", ben)):
    mn, q1, med, q3, mx, iqr, lo, hi = five(xs)
    flagged = [x for x in xs if x < lo or x > hi]
    print(f"{name}: n={len(xs)}, mean {statistics.mean(xs):.1f}s, median {med}s, sd {statistics.stdev(xs):.1f}s")
    print(f"   five numbers {mn}/{q1}/{med}/{q3}/{mx}, IQR {iqr}s, fences {lo}-{hi}s, flagged {flagged}")'''

SNIPS['e3'] = '''signups = [212, 198, 204, 209, 201, 195, 208, 289, 297, 306]  # weeks 1-10, newsletter feature in week 8
slide = signups[6:]
print(f"slide window (weeks 7-10): {slide}, claim: up {(slide[-1] - slide[0]) / slide[0]:.0%}")
print(f"slide-window mean {sum(slide) / len(slide):.1f} vs full-window mean {sum(signups) / len(signups):.1f}")
print(f"weeks 1-6 (pre-newsletter) mean {sum(signups[:6]) / 6:.1f}; the jump 208 -> 289 is a step, not a slope")
print(f"axis trick: on a 200-start axis the week-10 bar towers {(306 - 200) / (208 - 200):.1f}x over week 7; true ratio {306 / 208:.2f}x")'''

SNIPS['workshop'] = open('.scratch/a4_workshop_solution.py').read().rstrip('\n')

for k, code in SNIPS.items():
    r = subprocess.run([sys.executable, "-c", code], capture_output=True, text=True)
    assert r.returncode == 0, (k, r.stderr)
    out = r.stdout.rstrip("\n")
    print(f"===== {k} CODE =====")
    print(json.dumps(code))
    print(f"===== {k} OUTPUT =====")
    print(json.dumps(out))
    print()
