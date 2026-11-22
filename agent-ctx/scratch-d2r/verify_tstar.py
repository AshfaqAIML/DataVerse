import math

def t_p(t, df, n=60000):
    lg = math.lgamma((df + 1) / 2) - math.lgamma(df / 2) - 0.5 * math.log(df * math.pi)
    def pdf(x):
        return math.exp(lg - (df + 1) / 2 * math.log(1 + x * x / df))
    h = abs(t) / n
    s = pdf(abs(t)) + sum((4 if i % 2 else 2) * pdf(i * h) for i in range(1, n))
    return 2 * (0.5 - (pdf(0) + s) * h / 3)

def t_star(df, target=0.05):
    lo, hi = 1.0, 10.0
    for _ in range(60):
        mid = (lo + hi) / 2
        if t_p(mid, df) > target:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2

for df in (4, 8, 9, 14, 16, 19, 24, 29, 48):
    print(f"df = {df:2d}: t*(0.975) = {t_star(df):.4f}")
