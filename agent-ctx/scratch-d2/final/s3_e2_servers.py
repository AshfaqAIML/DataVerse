from statistics import mean, stdev
import math

def t_p(t, df):
    lg = math.lgamma((df + 1) / 2) - math.lgamma(df / 2) - 0.5 * math.log(df * math.pi)
    def pdf(x):
        return math.exp(lg - (df + 1) / 2 * math.log(1 + x * x / df))
    h = abs(t) / 3000
    s = pdf(abs(t)) + sum((4 if i % 2 else 2) * pdf(i * h) for i in range(1, 3000))
    return 2 * (0.5 - (pdf(0) + s) * h / 3)

before = [48, 42, 55, 50, 46, 44]
after = [45, 41, 53, 46, 45, 43]
d = [a - b for a, b in zip(after, before)]
n = len(d)
t = mean(d) / (stdev(d) / n ** 0.5)
print(f'paired:   dbar = {mean(d):.0f} ms  s_d = {stdev(d):.2f}  t = {t:.2f}  df = {n - 1}  p = {t_p(t, n - 1):.3f}')
va, vb = stdev(before) ** 2 / n, stdev(after) ** 2 / n
t2 = (mean(after) - mean(before)) / (va + vb) ** 0.5
df2 = (va + vb) ** 2 / (va ** 2 / (n - 1) + vb ** 2 / (n - 1))
print(f'unpaired: t = {t2:.2f}  df = {df2:.1f}  p = {t_p(t2, df2):.3f}  (a design error: the servers match)')
