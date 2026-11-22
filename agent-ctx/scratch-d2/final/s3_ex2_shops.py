from statistics import mean, stdev
import math

def t_p(t, df):
    lg = math.lgamma((df + 1) / 2) - math.lgamma(df / 2) - 0.5 * math.log(df * math.pi)
    def pdf(x):
        return math.exp(lg - (df + 1) / 2 * math.log(1 + x * x / df))
    h = abs(t) / 3000
    s = pdf(abs(t)) + sum((4 if i % 2 else 2) * pdf(i * h) for i in range(1, 3000))
    return 2 * (0.5 - (pdf(0) + s) * h / 3)

old_layout = [4.6, 3.9, 4.2, 5.1, 4.4, 3.7, 4.8, 4.1]
new_layout = [3.8, 3.4, 4.0, 3.6, 4.1, 3.3, 3.9, 3.5]
na, nb = len(old_layout), len(new_layout)
va, vb = stdev(old_layout) ** 2 / na, stdev(new_layout) ** 2 / nb
se = (va + vb) ** 0.5
t = (mean(old_layout) - mean(new_layout)) / se
df = (va + vb) ** 2 / (va ** 2 / (na - 1) + vb ** 2 / (nb - 1))
print(f'means: {mean(old_layout):.2f} min vs {mean(new_layout):.2f} min  (gap {mean(old_layout) - mean(new_layout):.2f})')
print(f'Welch SE = sqrt({va:.4f} + {vb:.4f}) = {se:.4f} min')
print(f't = {t:.3f}   df = {df:.1f}   two-sided p = {t_p(t, df):.4f}')
