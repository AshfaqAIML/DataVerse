import math
from statistics import mean, stdev

def t_p(t, df):
    lg = math.lgamma((df + 1) / 2) - math.lgamma(df / 2) - 0.5 * math.log(df * math.pi)
    def pdf(x):
        return math.exp(lg - (df + 1) / 2 * math.log(1 + x * x / df))
    h = abs(t) / 3000
    s = pdf(abs(t)) + sum((4 if i % 2 else 2) * pdf(i * h) for i in range(1, 3000))
    return 2 * (0.5 - (pdf(0) + s) * h / 3)

cups = [233, 226, 228, 231, 235, 229, 230, 227, 231]
n = len(cups)
m, s = mean(cups), stdev(cups)
se = s / n ** 0.5
t = (m - 240) / se
print(f"mean = {m:.1f} ml, s = {s:.2f} ml, SE = s/sqrt(9) = {se:.3f} ml")
print(f"t = ({m:.1f} - 240)/{se:.3f} = {t:.2f}   df = {n - 1}")
print(f"two-sided p = {t_p(t, n - 1):.1e}")
print(f"95% CI for the mean fill: {m - 2.306 * se:.1f} to {m + 2.306 * se:.1f} ml")
