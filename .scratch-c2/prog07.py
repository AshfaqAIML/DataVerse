from math import ceil, sqrt

z = 1.96

print("the margin-of-error price list (95% confidence, worst-case 50-50 mix)")
for pts in (0.03, 0.02, 0.01):
    raw = (z / pts) ** 2 * 0.25
    print(f"  +/-{pts*100:>3.0f} points: n = {raw:>8,.1f} -> ask {ceil(raw):>6,}")

print()
print("the wobble of a share at n = 1,068 (the 50-50 mix wobbles most)")
for p in (0.50, 0.62, 0.90, 0.98):
    se = sqrt(p * (1 - p) / 1_068)
    print(f"  p = {p:>4.0%}: SE = {se:.4f}, margin +/-{z * se * 100:.2f} points")

print()
print("the rare-event trap: 2 successes in 100 trials")
p, n = 0.02, 100
se = sqrt(p * (1 - p) / n)
print(f"  p-hat = 2% at n = 100: interval {p - z*se:.1%} to {p + z*se:.1%}")
