n, xbar, s, mu0 = 25, 252.4, 3.0, 250.0
se, t = s / n ** 0.5, (xbar - mu0) / (s / n ** 0.5)
import math
df = n - 1
C = math.exp(math.lgamma((df + 1) / 2) - math.lgamma(df / 2)) / math.sqrt(df * math.pi)
def pdf(x): return C * (1 + x * x / df) ** (-(df + 1) / 2)
def tail(a, m=400):
    h = (12 - a) / m
    tot = pdf(a) + pdf(12) + 4 * sum(pdf(a + (i + .5) * h) for i in range(m)) + 2 * sum(pdf(a + i * h) for i in range(1, m))
    return tot * h / 6
p, tstar = 2 * tail(abs(t)), 2.064
print(f"SE = {s}/sqrt({n}) = {se:.3f} mg")
print(f"t = ({xbar} - {mu0})/{se:.3f} = {t:.3f}   (df = {df})")
print(f"two-sided p = {p:.4f}   fence t* = {tstar} at alpha = 0.05")
print(f"verdict: |t| = {abs(t):.1f} >= 2.064 -> REJECT the boring default")
lo, hi = xbar - tstar * se, xbar + tstar * se
print(f"95% interval: ({lo:.1f}, {hi:.1f}) mg - the claimed 250 sits outside: {not (lo < mu0 < hi)}")
