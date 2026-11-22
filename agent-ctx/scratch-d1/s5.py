n, xbar, s, mu0 = 25, 250.7, 2.0, 250.0
t = (xbar - mu0) / (s / n ** 0.5)
import math
df = n - 1
C = math.exp(math.lgamma((df + 1) / 2) - math.lgamma(df / 2)) / math.sqrt(df * math.pi)
def pdf(x): return C * (1 + x * x / df) ** (-(df + 1) / 2)
def tail(a, m=400):
    h = (12 - a) / m
    tot = pdf(a) + pdf(12) + 4 * sum(pdf(a + (i + .5) * h) for i in range(m)) + 2 * sum(pdf(a + i * h) for i in range(1, m))
    return tot * h / 6
one, two = tail(t), 2 * tail(t)
print(f"t = {t:.2f}   (df = {df})")
print(f"one-sided p = {one:.4f} -> {'reject' if one <= 0.05 else 'fail to reject'} at 0.05")
print(f"two-sided p = {two:.4f} -> {'reject' if two <= 0.05 else 'fail to reject'} at 0.05")
print(f"choosing the side AFTER seeing the data = both tests run: 1 - 0.95**2 = {1 - 0.95 ** 2:.3f}")
