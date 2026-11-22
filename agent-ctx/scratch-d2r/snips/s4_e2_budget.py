import math
from math import erf, sqrt

def phi(x):
    return 0.5 * (1 + erf(x / sqrt(2)))

sd, delta, n = 12.0, 6.0, 25
d = delta / sd
power_now = phi(d * math.sqrt(n / 2) - 1.96)
n_needed = 2 * (1.96 + 0.84) ** 2 / d ** 2
print(f"smallest difference the business cares about: {delta:.0f} min; pilot spread s = {sd:.0f} min")
print(f"standardised: d = {delta:.0f}/{sd:.0f} = {d:.2f}")
print(f"power at 25 per group (z approximation): {power_now:.1%}")
print(f"n per group for 80% power: 2*(1.96 + 0.84)^2/{d:.2f}^2 = {n_needed:.1f} -> {math.ceil(n_needed)}")
