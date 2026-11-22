"""sd-10 Example 1 check: the confounder decomposition, mechanized."""
km, stops, mins = [2, 4, 6, 8], [0, 1, 0, 1], [12, 18, 16, 22]
n = 4
xbar, wbar = sum(km) / n, sum(stops) / n
sxw = sum((x - xbar) * (w - wbar) for x, w in zip(km, stops))
sxx = sum((x - xbar) ** 2 for x in km)
print(f"stops regressed on km: each extra km carries {sxw / sxx:.2f} extra stops")
print(f"decomposition: partial {1.00:.2f} + stop effect {4.00:.2f} x carried {sxw / sxx:.2f}")
print(f"                = simple slope {1.00 + 4.00 * sxw / sxx:.2f} min per km")
print(f"6 km: simple {10 + 1.40 * 6:.1f} vs multiple {10 + 1 * 6 + 4 * 0:.1f} (actual 16)")
print(f"8 km: simple {10 + 1.40 * 8:.1f} vs multiple {10 + 1 * 8 + 4 * 1:.1f} (actual 22)")
