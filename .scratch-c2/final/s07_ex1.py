from math import sqrt

p, n, z = 248 / 400, 400, 1.96
se = sqrt(p * (1 - p) / n)
m = z * se
print(f"p-hat = 248/400 = {p:.2f}")
print(f"SE = sqrt(0.62 x 0.38 / 400) = {se:.4f}")
print(f"margin = 1.96 x SE = {m:.4f} -> ±{m*100:.1f} points")
print(f"95% interval: {p:.1%} ± {m*100:.1f} -> ({(p-m)*100:.1f}%, {(p+m)*100:.1f}%)")
