from math import sqrt

p, n, z = 340 / 500, 500, 1.96
se = sqrt(p * (1 - p) / n)
m = z * se
print(f"p-hat = 340/500 = {p:.2f}")
print(f"SE = sqrt(0.68 x 0.32 / 500) = {se:.4f}")
print(f"margin = 1.96 x SE = {m*100:.2f} points")
print(f"95% interval: ({(p-m)*100:.1f}%, {(p+m)*100:.1f}%)")
