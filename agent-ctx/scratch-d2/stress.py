from statistics import mean, stdev
import math
from tlib import t_p

before = [78, 65, 90, 72, 84]
after  = [71, 63, 78, 74, 77]
d = [a - b for a, b in zip(after, before)]
n = len(d)
dbar = mean(d)
sd = stdev(d)
se = sd / n ** 0.5
t = dbar / se
print("differences:", d)
print(f"sum d = {sum(d)}   dbar = {dbar}")
print(f"s_d = {sd:.4f}   (s_before = {stdev(before):.3f}, s_after = {stdev(after):.3f})")
print(f"SE = s_d/sqrt(5) = {se:.4f}")
print(f"t = {t:.4f}   df = {n-1}")
print(f"two-sided p = {t_p(t, n-1):.4f}")

# Welch on the same two columns (the un-pairing sin)
va = stdev(before)**2 / n
vb = stdev(after)**2 / n
se2 = (va + vb) ** 0.5
t2 = (mean(after) - mean(before)) / se2
df2 = (va + vb)**2 / (va**2/(n-1) + vb**2/(n-1))
print(f"unpaired Welch: t = {t2:.4f}  df = {df2:.2f}  p = {t_p(t2, df2):.4f}")
