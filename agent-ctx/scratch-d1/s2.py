n, xbar, s, mu0 = 40, 183.0, 9.5, 180.0
se, t = s / n ** 0.5, (xbar - mu0) / (s / n ** 0.5)
import math
df = n - 1
C = math.exp(math.lgamma((df + 1) / 2) - math.lgamma(df / 2)) / math.sqrt(df * math.pi)
def pdf(x): return C * (1 + x * x / df) ** (-(df + 1) / 2)
def tail(a, m=400):
    h = (12 - a) / m
    tot = pdf(a) + pdf(12) + 4 * sum(pdf(a + (i + .5) * h) for i in range(m)) + 2 * sum(pdf(a + i * h) for i in range(1, m))
    return tot * h / 6
one, two = tail(t), 2 * tail(t)
print(f"SE = {se:.4f} ms   t = {t:.3f}   (df = {df})")
print(f"one-sided p (H1: slower) = {one:.4f} -> {'reject' if one <= 0.05 else 'fail to reject'} at 0.05")
print(f"two-sided p (H1: differ) = {two:.4f} -> {'reject' if two <= 0.05 else 'fail to reject'} at 0.05")
