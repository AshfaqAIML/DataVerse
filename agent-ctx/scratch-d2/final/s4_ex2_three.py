import math
from math import erf, sqrt

def t_p(t, df):
    lg = math.lgamma((df + 1) / 2) - math.lgamma(df / 2) - 0.5 * math.log(df * math.pi)
    def pdf(x):
        return math.exp(lg - (df + 1) / 2 * math.log(1 + x * x / df))
    h = abs(t) / 3000
    s = pdf(abs(t)) + sum((4 if i % 2 else 2) * pdf(i * h) for i in range(1, 3000))
    return 2 * (0.5 - (pdf(0) + s) * h / 3)

studies = [('A  n = 25 per group', 25, 2.9), ('B  n = 100 per group', 100, 1.45), ('C  n = 2500 per group', 2500, 0.29)]
for name, n, gap in studies:
    s = 5.0
    t = gap / (s * (2 / n) ** 0.5)
    d = gap / s
    ovl = 1 - erf(d / 2 / sqrt(2))            # shared area of the two bells
    print(f'{name}: gap {gap:>5.2f} min  t = {t:.2f}  p = {t_p(t, 2 * n - 2):.3f}  d = {d:.2f}  overlap {ovl:.0%}')
