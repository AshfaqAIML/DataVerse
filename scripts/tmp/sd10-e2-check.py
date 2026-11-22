"""sd-10 intermediate exercise check: scooters, full numbers."""
age = [1, 2, 3, 4]
dist = [5, 20, 10, 30]  # thousand km
price = [18.0, 12.0, 13.5, 6.5]  # hundred $
n = 4
Sx1, Sx2, Sy = sum(age), sum(dist), sum(price)
S11 = sum(a * a for a in age); S12 = sum(a * b for a, b in zip(age, dist)); S22 = sum(b * b for b in dist)
S1y = sum(a * y for a, y in zip(age, price)); S2y = sum(b * y for b, y in zip(dist, price))
print(f"eq1: {n} b0 + {Sx1} b1 + {Sx2:g} b2 = {Sy:g}")
print(f"eq2: {Sx1} b0 + {S11} b1 + {S12:g} b2 = {S1y:g}")
print(f"eq3: {Sx2:g} b0 + {S12:g} b1 + {S22:g} b2 = {S2y:g}")
A = [[n, Sx1, Sx2, Sy], [Sx1, S11, S12, S1y], [Sx2, S12, S22, S2y]]
for i in range(3):
    A[i] = [v / A[i][i] for v in A[i]]
    for j in range(3):
        if j != i:
            A[j] = [a - A[j][i] * b for a, b in zip(A[j], A[i])]
b0, b1, b2 = A[0][3], A[1][3], A[2][3]
print(f"solution: b0 = {b0:.4f}  b1 = {b1:.4f}  b2 = {b2:.4f}")
abar, dbar = sum(age) / n, sum(dist) / n
sad = sum((a - abar) * (d - dbar) for a, d in zip(age, dist))
saa = sum((a - abar) ** 2 for a in age)
print(f"km-per-year of age: {sad / saa:.1f} thousand km per year")
print(f"decomposition: {b1 + b2 * sad / saa:.2f} = {b1:.2f} + ({b2:.2f}) x ({sad / saa:.1f})")
b0s = Sy / n - (sad / saa) * 0  # placeholder, real simple fit below
sxy = S1y - Sx1 * Sy / n
sxx = S11 - Sx1 ** 2 / n
b1s = sxy / sxx
b0s = Sy / n - b1s * Sx1 / n
print(f"simple fit (age only): yhat = {b0s:.3f} + {b1s:.3f} age")
