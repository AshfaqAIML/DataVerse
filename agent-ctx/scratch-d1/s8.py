import math
def pdf(x, df):
    c = math.exp(math.lgamma((df + 1) / 2) - math.lgamma(df / 2)) / math.sqrt(df * math.pi)
    return c * (1 + x * x / df) ** (-(df + 1) / 2)
def p_two(t, df, m=400):
    a, h = abs(t), (12 - abs(t)) / m
    tot = pdf(a, df) + pdf(12, df) + 4 * sum(pdf(a + (i + .5) * h, df) for i in range(m)) + 2 * sum(pdf(a + i * h, df) for i in range(1, m))
    return 2 * tot * h / 6
for name, effect, n, s in (("study A", 6.0, 100, 20.0), ("study B", 0.6, 10_000, 20.0)):
    t = effect / (s / n ** 0.5)
    print(f"{name}: effect {effect} ms, n = {n:,} -> t = {t:.2f}, two-sided p = {p_two(t, n - 1):.4f}")
print("identical verdicts, ten-fold different effects: p prices evidence, not size")
