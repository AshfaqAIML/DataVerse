from statistics import mean, stdev
from tlib import t_p

print("=== Example 1: cups vs claim 240 ===")
cups = [233, 226, 228, 231, 235, 229, 230, 227, 231]
n = len(cups); m = mean(cups); s = stdev(cups)
se = s / n**0.5
t = (m - 240) / se
print(f"n={n} mean={m} s={s:.4f} SE={se:.4f} t={t:.4f} df={n-1} p={t_p(t, n-1):.6f}")

print()
print("=== Example 2: two shops (Welch) ===")
shop_a = [4.6, 3.9, 4.2, 5.1, 4.4, 3.7, 4.8, 4.1]
shop_b = [3.8, 3.4, 4.0, 3.6, 4.1, 3.3, 3.9, 3.5]
na, nb = len(shop_a), len(shop_b)
ma, mb = mean(shop_a), mean(shop_b)
sa, sb = stdev(shop_a), stdev(shop_b)
va, vb = sa**2/na, sb**2/nb
se = (va + vb) ** 0.5
t = (ma - mb) / se
df = se**4 / (va**2/(na-1) + vb**2/(nb-1))
print(f"mean_a={ma:.4f} sd_a={sa:.4f}  mean_b={mb:.4f} sd_b={sb:.4f}")
print(f"SE={se:.5f} t={t:.4f} df={df:.2f} p={t_p(t, df):.5f}")
pooled = (((na-1)*sa**2 + (nb-1)*sb**2)/(na+nb-2)) ** 0.5
print(f"pooled sd={pooled:.4f}  Cohen's d=(ma-mb)/pooled = {(ma-mb)/pooled:.3f}")

print()
print("=== e2: 6 servers before/after ===")
before = [48, 42, 55, 50, 46, 44]
after  = [45, 41, 53, 46, 45, 43]
d = [a - b for a, b in zip(after, before)]
n = len(d)
dbar, sd = mean(d), stdev(d)
se = sd / n**0.5
t = dbar / se
print(f"d={d} dbar={dbar} s_d={sd:.4f} SE={se:.4f} t={t:.4f} df={n-1} p={t_p(t, n-1):.5f}")
va, vb = stdev(before)**2/n, stdev(after)**2/n
se2 = (va+vb)**0.5
t2 = (mean(after)-mean(before))/se2
df2 = (va+vb)**2/(va**2/(n-1)+vb**2/(n-1))
print(f"unpaired: t={t2:.4f} df={df2:.2f} p={t_p(t2, df2):.4f}")

print()
print("=== e3: onboarding old/new, 8 employees ===")
old = [14, 9, 21, 12, 17, 10, 25, 16]
new = [12, 8, 17, 11, 13, 9, 21, 13]
d = [a - b for a, b in zip(new, old)]
n = len(d)
dbar, sd = mean(d), stdev(d)
se = sd / n**0.5
t = dbar / se
print(f"d={d} dbar={dbar} s_d={sd:.4f} SE={se:.4f} t={t:.4f} df={n-1} p={t_p(t, n-1):.5f}")
print(f"s_old={stdev(old):.4f} s_new={stdev(new):.4f}  (noise deleted: s_d much smaller)")
va, vb = stdev(old)**2/n, stdev(new)**2/n
se2 = (va+vb)**0.5
t2 = (mean(new)-mean(old))/se2
df2 = (va+vb)**2/(va**2/(n-1)+vb**2/(n-1))
print(f"unpaired: t={t2:.4f} df={df2:.2f} p={t_p(t2, df2):.4f}")
print(f"SE paired {se:.3f} vs unpaired {se2:.3f} -> ratio {se2/se:.2f}x")
