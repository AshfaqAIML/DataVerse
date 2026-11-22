import math
from statistics import mean, stdev
def t_p(t, df):
    lg = math.lgamma((df + 1) / 2) - math.lgamma(df / 2) - 0.5 * math.log(df * math.pi)
    def pdf(x):
        return math.exp(lg - (df + 1) / 2 * math.log(1 + x * x / df))
    a = abs(t); h = a / 3000
    s = pdf(a) + sum((4 if i % 2 else 2) * pdf(i * h) for i in range(1, 3000))
    return 2 * (0.5 - (pdf(0) + s) * h / 3)
before, after = [78, 65, 90, 72, 84], [71, 63, 78, 74, 77]     # the same five people
n = len(before)
d = [a - b for a, b in zip(after, before)]                      # each person their own control
t_paired = mean(d) / (stdev(d) / n ** 0.5)
print(f'paired:   t = {t_paired:6.2f}  df = {n - 1}  p = {t_p(t_paired, n - 1):.3f}')
va, vb = stdev(before) ** 2 / n, stdev(after) ** 2 / n          # now pretend the columns are unrelated
t_welch = (mean(after) - mean(before)) / (va + vb) ** 0.5
df_welch = (va + vb) ** 2 / (va ** 2 / (n - 1) + vb ** 2 / (n - 1))
print(f'unpaired: t = {t_welch:6.2f}  df = {df_welch:.1f}  p = {t_p(t_welch, df_welch):.3f}')
print('same five people, same two columns - the pairing was most of the signal')
