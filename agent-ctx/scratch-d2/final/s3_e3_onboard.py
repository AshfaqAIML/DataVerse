from statistics import mean, stdev
import math

def t_p(t, df):
    lg = math.lgamma((df + 1) / 2) - math.lgamma(df / 2) - 0.5 * math.log(df * math.pi)
    def pdf(x):
        return math.exp(lg - (df + 1) / 2 * math.log(1 + x * x / df))
    h = abs(t) / 3000
    s = pdf(abs(t)) + sum((4 if i % 2 else 2) * pdf(i * h) for i in range(1, 3000))
    return 2 * (0.5 - (pdf(0) + s) * h / 3)

old_nav = [14, 9, 21, 12, 17, 10, 25, 16]
new_nav = [12, 8, 17, 11, 13, 9, 21, 13]
n = len(old_nav)
d = [a - b for a, b in zip(new_nav, old_nav)]
se_paired = stdev(d) / n ** 0.5
t_paired = mean(d) / se_paired
print(f'paired:   t = {t_paired:.2f}  df = {n - 1}  p = {t_p(t_paired, n - 1):.4f}  SE = {se_paired:.2f} min')
va, vb = stdev(old_nav) ** 2 / n, stdev(new_nav) ** 2 / n
se_welch = (va + vb) ** 0.5
t_welch = (mean(new_nav) - mean(old_nav)) / se_welch
df_welch = (va + vb) ** 2 / (va ** 2 / (n - 1) + vb ** 2 / (n - 1))
print(f'unpaired: t = {t_welch:.2f}  df = {df_welch:.1f}  p = {t_p(t_welch, df_welch):.4f}  SE = {se_welch:.2f} min')
print(f's_old = {stdev(old_nav):.2f}, s_new = {stdev(new_nav):.2f}, s_d = {stdev(d):.2f}: pairing deleted person-to-person noise')
print(f'the paired SE is {se_welch / se_paired:.1f}x smaller - the design, not the arithmetic, made the signal legible')
