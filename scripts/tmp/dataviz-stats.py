"""Compute exact stats for new dataviz lessons (b-07 boxes, e-05/e-06 stories).

Mirrors numpy's default linear-interpolation percentiles (what matplotlib's
boxplot and seaborn's boxplot both use).
"""
import numpy as np

SAT = {
    "Engineering": [7, 8, 6, 9, 8, 7, 8, 5, 8, 9, 7, 6],
    "Sales": [6, 5, 7, 6, 8, 5, 6, 7, 5, 6, 4, 6],
    "Support": [5, 4, 6, 5, 3, 6, 5, 4, 5, 6, 5, 4],
    "Design": [8, 9, 7, 8, 9, 8, 7, 9, 8, 8, 9, 7],
    "Ops": [6, 7, 5, 6, 7, 6, 5, 6, 7, 6, 6, 5],
}

TEMPS = {
    "Lisbon": [11, 12, 14, 16, 19, 22, 25, 25, 23, 19, 15, 12],
    "Oslo": [-3, -3, 1, 5, 11, 15, 17, 16, 12, 6, 1, -2],
    "Cairo": [19, 20, 23, 27, 30, 32, 33, 33, 31, 28, 24, 20],
    "Singapore": [27, 27, 28, 28, 28, 28, 28, 28, 28, 28, 27, 27],
}

def boxstats(name, xs):
    a = np.array(xs, dtype=float)
    q1, med, q3 = np.percentile(a, [25, 50, 75])
    iqr = q3 - q1
    lo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr
    inliers = a[(a >= lo) & (a <= hi)]
    outliers = a[(a < lo) | (a > hi)]
    return dict(
        name=name, n=len(a), mean=a.mean(), min=inliers.min(), max=inliers.max(),
        q1=q1, med=med, q3=q3, iqr=iqr, lo=lo, hi=hi,
        outliers=sorted(outliers.tolist()), raw_min=a.min(), raw_max=a.max(),
    )

print("=== satisfaction by department (matplotlib boxplot conventions) ===")
for k, v in SAT.items():
    s = boxstats(k, v)
    print(f"{k:12s} min={s['min']:.0f} q1={s['q1']:.2f} med={s['med']:.2f} "
          f"q3={s['q3']:.2f} max={s['max']:.0f} mean={s['mean']:.3f} "
          f"iqr={s['iqr']:.2f} outliers={s['outliers']}")

print("\n=== city temperatures ===")
for k, v in TEMPS.items():
    s = boxstats(k, v)
    print(f"{k:10s} min={s['min']:.0f} q1={s['q1']:.2f} med={s['med']:.2f} "
          f"q3={s['q3']:.2f} max={s['max']:.0f} outliers={s['outliers']}")

print("\n=== traffic: weekday vs weekend (days 1..28, weekends = 6,7,13,14,20,21,27,28) ===")
visitors = [1180, 1240, 1310, 1290, 1350, 2100, 2260, 1220, 1280, 1330, 1300, 1380,
            2190, 2340, 1290, 1360, 1410, 1390, 1440, 2280, 2410, 1350, 1420, 1470,
            1510, 1460, 2340, 2520]
signups = [23, 26, 29, 27, 30, 44, 49, 24, 27, 30, 28, 31, 47, 52, 26, 31, 33, 30,
           34, 50, 55, 28, 33, 35, 38, 33, 52, 58]
wk = [i for i in range(28) if (i + 1) % 7 not in (6, 0)]
we = [i for i in range(28) if (i + 1) % 7 in (6, 0)]
vw = np.array(visitors); sw = np.array(signups)
print(f"weekday days={len(wk)} visitors avg={vw[wk].mean():.1f} signups avg={sw[wk].mean():.1f} "
      f"conv={100*sw[wk].sum()/vw[wk].sum():.2f}%")
print(f"weekend days={len(we)} visitors avg={vw[we].mean():.1f} signups avg={sw[we].mean():.1f} "
      f"conv={100*sw[we].sum()/vw[we].sum():.2f}%")
print(f"total visitors={vw.sum()} total signups={sw.sum()} conv={100*sw.sum()/vw.sum():.2f}%")
print(f"weekend visitors sum={vw[we].sum()}, weekday sum={vw[wk].sum()}")

print("\n=== coffee Q1->Q4 growth ===")
prods = ["Espresso", "Latte", "Filter", "Cold Brew"]
q1 = [412, 588, 301, 476]; q4 = [489, 647, 258, 671]
for p, a, b in zip(prods, q1, q4):
    print(f"{p:10s} {a} -> {b}  {100*(b-a)/a:+.1f}%  ({b-a:+d})")
tot_q1, tot_q4 = sum(q1), sum(q4)
print(f"total {tot_q1} -> {tot_q4}  {100*(tot_q4-tot_q1)/tot_q1:+.1f}%")

print("\n=== revenue 2024 numbers ===")
rev = [124, 131, 128, 142, 149, 153, 151, 158, 166, 171, 189, 204]
exp = [98, 101, 100, 106, 109, 111, 112, 115, 118, 121, 127, 134]
print(f"H1 rev={sum(rev[:6])} H2 rev={sum(rev[6:])}; H1 exp={sum(exp[:6])} H2 exp={sum(exp[6:])}")
print(f"H1 margin={sum(rev[:6])-sum(exp[:6])} H2 margin={sum(rev[6:])-sum(exp[6:])}")
print(f"Q4 margin={sum(rev[9:])-sum(exp[9:])} (Oct-Dec)")
print(f"rev mean={np.mean(rev):.2f} median={np.median(rev):.1f}")
print(f"rev dec jump to 204; jan 124; growth {100*(204-124)/124:.1f}%")

print("\n=== histogram of satisfaction (all 60) bins check ===")
allsat = [x for v in SAT.values() for x in v]
print(f"n={len(allsat)} min={min(allsat)} max={max(allsat)} mean={np.mean(allsat):.3f} median={np.median(allsat):.1f}")
for b in (3, 5, 9, 12):
    counts, edges = np.histogram(allsat, bins=b)
    print(f"bins={b}: counts={counts.tolist()} edges={[round(e,2) for e in edges.tolist()]}")
