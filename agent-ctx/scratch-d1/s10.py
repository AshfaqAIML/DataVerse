import math
def pdf(x, df):
    c = math.exp(math.lgamma((df + 1) / 2) - math.lgamma(df / 2)) / math.sqrt(df * math.pi)
    return c * (1 + x * x / df) ** (-(df + 1) / 2)
def p_two(t, df, m=400):
    a, h = abs(t), (12 - abs(t)) / m
    tot = pdf(a, df) + pdf(12, df) + 4 * sum(pdf(a + (i + .5) * h, df) for i in range(m)) + 2 * sum(pdf(a + i * h, df) for i in range(1, m))
    return 2 * tot * h / 6
t = 2.5
for df in (5, 24, 200):
    p = p_two(t, df)
    print(f"df = {df:3d}: two-sided p = {p:.4f}  -> {'reject' if p <= 0.05 else 'fail to reject'} at 0.05")
