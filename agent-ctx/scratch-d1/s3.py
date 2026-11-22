import math
def pdf(x, df):
    c = math.exp(math.lgamma((df + 1) / 2) - math.lgamma(df / 2)) / math.sqrt(df * math.pi)
    return c * (1 + x * x / df) ** (-(df + 1) / 2)
def p_two(t, df):
    a, m = abs(t), 300
    h = (12 - a) / m
    tot = pdf(a, df) + pdf(12, df) + 4 * sum(pdf(a + (i + .5) * h, df) for i in range(m)) + 2 * sum(pdf(a + i * h, df) for i in range(1, m))
    return 2 * tot * h / 6
def five_steps(name, n, xbar, s, mu0, alpha):
    se, t, df = s / math.sqrt(n), (xbar - mu0) / (s / math.sqrt(n)), n - 1
    p = p_two(t, df)
    print(f"{name}: H0 mu = {mu0} vs H1 mu != {mu0} (alpha = {alpha})")
    print(f"  t = ({xbar} - {mu0}) / {se:.3f} = {t:.3f}, df = {df}, two-sided p = {p:.4f}")
    print(f"  verdict: {'REJECT H0' if p <= alpha else 'fail to reject H0'}")
five_steps("tablet press (mg)", 25, 252.4, 3.0, 250.0, 0.05)
five_steps("latency check (ms)", 40, 183.0, 9.5, 180.0, 0.05)
print(f"latency asked one-sided (H1: slower): p = {p_two((183.0 - 180.0) / (9.5 / math.sqrt(40)), 39) / 2:.4f} -> reject at 0.05")
