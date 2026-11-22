import math
from statistics import mean, stdev

def t_p(t, df):
    lg = math.lgamma((df + 1) / 2) - math.lgamma(df / 2) - 0.5 * math.log(df * math.pi)
    def pdf(x):
        return math.exp(lg - (df + 1) / 2 * math.log(1 + x * x / df))
    h = abs(t) / 3000
    s = pdf(abs(t)) + sum((4 if i % 2 else 2) * pdf(i * h) for i in range(1, 3000))
    return 2 * (0.5 - (pdf(0) + s) * h / 3)

before, after = [78, 65, 90, 72, 84], [71, 63, 78, 74, 77]     # the same five people
n = len(before)
d = [a - b for a, b in zip(after, before)]                     # each person their own control
t = mean(d) / (stdev(d) / n ** 0.5)
print(f"paired:   t = {t:6.2f}  df = {n - 1}  p = {t_p(t, n - 1):.3f}")
va, vb = stdev(before) ** 2 / n, stdev(after) ** 2 / n          # now FORGET the pairing
t2 = (mean(after) - mean(before)) / (va + vb) ** 0.5
df2 = (va + vb) ** 2 / (va ** 2 / (n - 1) + vb ** 2 / (n - 1))
print(f"unpaired: t = {t2:6.2f}  df = {df2:.1f}  p = {t_p(t2, df2):.3f}")
print("same five people, same two columns - the pairing was most of the signal")
