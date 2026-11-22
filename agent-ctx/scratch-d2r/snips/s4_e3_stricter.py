import math
from math import erf, sqrt

def phi(x):
    return 0.5 * (1 + erf(x / sqrt(2)))

d, n = 0.4, 100
ncp = d * math.sqrt(n / 2)                 # the signal the design was built around
print(f"study signal: d*sqrt(n/2) = {d}*sqrt({n}/2) = {ncp:.2f}")
print(f"power at z* = 1.96: {phi(ncp - 1.96):.1%}")
print(f"power at z* = 2.24: {phi(ncp - 2.24):.1%}  (the stricter bar)")
n_restore = 2 * (2.24 + 0.84) ** 2 / d ** 2
print(f"n per group that restores 80% at z* = 2.24: 2*(2.24+0.84)^2/{d}^2 = {n_restore:.1f} -> {math.ceil(n_restore)}")
