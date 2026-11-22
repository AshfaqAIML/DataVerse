from math import ceil

z = 1.96
worst = (z / 0.02) ** 2 * 0.25
at10 = (z / 0.02) ** 2 * 0.10 * 0.90
print(f"±2 points, worst case p = 0.5:  n = {worst:.2f} -> ask {ceil(worst):,}")
print(f"±2 points, estimate p = 0.10:   n = {at10:.2f} -> ask {ceil(at10):,}")
print(f"the 0.5 budget costs {worst / at10:.1f}x the estimate -- insurance against being wrong about p")
