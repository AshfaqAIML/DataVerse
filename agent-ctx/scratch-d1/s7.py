n, lift, s = 250, 1.84, 13.4
t = lift / (s / n ** 0.5)
import math
df = n - 1
C = math.exp(math.lgamma((df + 1) / 2) - math.lgamma(df / 2)) / math.sqrt(df * math.pi)
def pdf(x): return C * (1 + x * x / df) ** (-(df + 1) / 2)
def tail(a, m=400):
    h = (12 - a) / m
    tot = pdf(a) + pdf(12) + 4 * sum(pdf(a + (i + .5) * h) for i in range(m)) + 2 * sum(pdf(a + i * h) for i in range(1, m))
    return tot * h / 6
se = s / n ** 0.5
p, tstar = 2 * tail(abs(t)), 1.9695
print(f"t = {lift}/({s}/sqrt({n})) = {t:.3f}   (df = {df})")
print(f"two-sided p = {p:.4f} -> significant at 0.05: {p <= 0.05}")
print(f"the honest sentence: IF the redesign did nothing, a lift this big would occur about {p:.1%} of the time")
print(f"the effect size the p cannot supply: lift = EUR {lift}, 95% interval {lift - tstar * se:.2f} to {lift + tstar * se:.2f}")
