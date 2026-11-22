import math
df = 24
C = math.exp(math.lgamma((df + 1) / 2) - math.lgamma(df / 2)) / math.sqrt(df * math.pi)
def pdf(x): return C * (1 + x * x / df) ** (-(df + 1) / 2)
def p_two(t, m=400):
    a, h = abs(t), (12 - abs(t)) / m
    tot = pdf(a) + pdf(12) + 4 * sum(pdf(a + (i + .5) * h) for i in range(m)) + 2 * sum(pdf(a + i * h) for i in range(1, m))
    return 2 * tot * h / 6
for alpha in (0.10, 0.05, 0.01):
    lo, hi = 0.5, 6.0
    for _ in range(60):
        mid = (lo + hi) / 2
        if p_two(mid) > alpha:
            lo = mid
        else:
            hi = mid
    tstar = (lo + hi) / 2
    print(f"alpha = {alpha:.2f}: fence t* = {tstar:.3f}   (two-sided p at t* = {p_two(tstar):.4f})")
