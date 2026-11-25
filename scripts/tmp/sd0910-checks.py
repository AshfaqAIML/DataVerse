"""Number checks for sd-09 (Reading a Regression Honestly) and sd-10 (Multiple Regression)."""
import math

def fit_1var(xs, ys):
    n = len(xs)
    xb, yb = sum(xs) / n, sum(ys) / n
    sxy = sum((x - xb) * (y - yb) for x, y in zip(xs, ys))
    sxx = sum((x - xb) ** 2 for x in xs)
    syy = sum((y - yb) ** 2 for y in ys)
    b1, b0 = sxy / sxx, yb - (sxy / sxx) * xb
    r = sxy / math.sqrt(sxx * syy)
    return b0, b1, r

# ---- 1. sd-09 Example 1: the saturating ad-spend cloud (R^2 worship) ----
print("=== ad-spend saturation: linear fit is HIGH R^2 but bent ===")
spend = [0, 1, 2, 3, 4, 5, 6, 7]
signups = [5, 25, 43, 56, 65, 71, 74, 76]
b0, b1, r = fit_1var(spend, signups)
resid = [y - (b0 + b1 * x) for x, y in zip(spend, signups)]
sse = sum(e * e for e in resid)
sst = sum((y - sum(signups) / 8) ** 2 for y in signups)
print(f"linear fit: yhat = {b0:.2f} + {b1:.3f} x   R^2 = {1 - sse / sst:.4f}")
for x, y, e in zip(spend, signups, resid):
    print(f"  spend {x}: actual {y:3d}  residual {e:+7.2f}")
runs, cur = 0, 0
for e in resid:
    s = 1 if e > 0 else -1
    if s != cur:
        runs += 1
        cur = s
print(f"sign runs: {runs} (random scatter expects about 4-5 of 8)")
print(f"residual SE: {math.sqrt(sse / 6):.2f} sign-ups")

# ---- 2. sd-09 Example 2: the airport leg as an influential point ----
print()
print("=== airport leg (40 km, 74 min) added to the six deliveries ===")
km6, min6 = [2, 4, 6, 8, 10, 12], [13, 11, 19, 16, 22, 21]
b0a, b1a, ra = fit_1var(km6, min6)
km7, min7 = km6 + [40], min6 + [74]
b0b, b1b, rb = fit_1var(km7, min7)
print(f"six deliveries: yhat = {b0a:.2f} + {b1a:.3f} x  (R^2 = {ra**2:.4f})")
print(f"with the airport leg: yhat = {b0b:.2f} + {b1b:.3f} x  (R^2 = {rb**2:.4f})")
resid7 = [y - (b0b + b1b * x) for x, y in zip(km7, min7)]
for x, y, e in zip(km7, min7, resid7):
    print(f"  {x:2d} km: residual {e:+7.2f}")
print(f"slope moved {b1b - b1a:+.3f} min/km ({(b1b - b1a) / b1a:+.1%}); 12-km prediction moved {b0b + b1b * 12 - (b0a + b1a * 12):+.1f} min")

# what the 40 km quote would be under each line
print(f"40 km quote: six-only line {b0a + b1a * 40:.1f} min; seven-point line {b0b + b1b * 40:.1f} min; actual 74 min")

# ---- 3. sd-09 derivation numbers: residual plot of the 6-delivery fit ----
print()
print("=== sd-06/sd-08 fit judged: residuals, SE, standardized ===")
resid6 = [y - (10.0 + 1.0 * x) for x, y in zip(km6, min6)]
se_e = math.sqrt(sum(e * e for e in resid6) / (6 - 2))
print("residuals:", [f"{e:+.0f}" for e in resid6], " sum:", f"{sum(resid6):+.1f}")
print(f"residual SE s_e = sqrt(28/4) = {se_e:.3f} min")
print("standardized:", [f"{e / se_e:+.2f}" for e in resid6])

# ---- 4. sd-10: the 4-row two-predictor dataset ----
print()
print("=== two predictors: km and stops, normal equations ===")
km = [2, 4, 6, 8]
stops = [0, 1, 0, 1]
mins = [12, 18, 16, 22]
# normal equations: [n, Sx1, Sx2; Sx1, Sx1x1, Sx1x2; Sx2, Sx1x2, Sx2x2] b = [Sy, Sx1y, Sx2y]
n = 4
Sx1, Sx2, Sy = sum(km), sum(stops), sum(mins)
S11, S12, S22 = sum(a * a for a in km), sum(a * b for a, b in zip(km, stops)), sum(b * b for b in stops)
S1y, S2y = sum(a * y for a, y in zip(km, mins)), sum(b * y for b, y in zip(stops, mins))
print(f"n={n}  Sx1={Sx1}  Sx2={Sx2}  Sy={Sy}")
print(f"S11={S11}  S12={S12}  S22={S22}  S1y={S1y}  S2y={S2y}")
print(f"eq1: {n} b0 + {Sx1} b1 + {Sx2} b2 = {Sy}")
print(f"eq2: {Sx1} b0 + {S11} b1 + {S12} b2 = {S1y}")
print(f"eq3: {Sx2} b0 + {S12} b1 + {S22} b2 = {S2y}")

# solve 3x3 by Gaussian elimination
A = [[n, Sx1, Sx2, Sy], [Sx1, S11, S12, S1y], [Sx2, S12, S22, S2y]]
for i in range(3):
    p = A[i][i]
    A[i] = [v / p for v in A[i]]
    for j in range(3):
        if j != i:
            f = A[j][i]
            A[j] = [a - f * b for a, b in zip(A[j], A[i])]
print(f"solution: b0 = {A[0][3]:.4f}  b1 = {A[1][3]:.4f}  b2 = {A[2][3]:.4f}")

# simple slope of mins on km alone (ignoring stops)
b0s, b1s, rs = fit_1var(km, mins)
print(f"simple fit ignoring stops: yhat = {b0s:.2f} + {b1s:.2f} km   (r = {rs:.4f})")
print(f"partial slope (stops held fixed): b1 = {A[1][3]:.2f} min/km vs simple {b1s:.2f} min/km")

# ---- 5. sd-10 programming: same via code, plus prediction contrast ----
print()
print("=== prediction contrast at (8 km, 1 stop) ===")
print(f"simple line at 8 km: {b0s + b1s * 8:.1f} min (knows nothing about stops)")
print(f"multiple line at 8 km, 1 stop: {A[0][3] + A[1][3] * 8 + A[2][3] * 1:.1f} min")
print(f"actual: 22 min")

# ---- 6. sd-10 intermediate exercise dataset: scooters ----
print()
print("=== intermediate: used scooters (age, km ridden -> price) ===")
age = [1, 2, 3, 4]
dist = [5, 20, 10, 30]  # thousand km
price = [18.0, 12.0, 13.5, 6.5]  # hundred $
n = 4
Sx1, Sx2, Sy = sum(age), sum(dist), sum(price)
S11 = sum(a * a for a in age); S12 = sum(a * b for a, b in zip(age, dist)); S22 = sum(b * b for b in dist)
S1y = sum(a * y for a, y in zip(age, price)); S2y = sum(b * y for b, y in zip(dist, price))
print(f"eq1: {n} b0 + {Sx1} b1 + {Sx2} b2 = {Sy}")
print(f"eq2: {Sx1} b0 + {S11} b1 + {S12} b2 = {S1y}")
print(f"eq3: {Sx2} b0 + {S12} b1 + {S22} b2 = {S2y}")
A2 = [[n, Sx1, Sx2, Sy], [Sx1, S11, S12, S1y], [Sx2, S12, S22, S2y]]
for i in range(3):
    p = A2[i][i]
    A2[i] = [v / p for v in A2[i]]
    for j in range(3):
        if j != i:
            f = A2[j][i]
            A2[j] = [a - f * b for a, b in zip(A2[j], A2[i])]
print(f"solution: b0 = {A2[0][3]:.4f}  b1 = {A2[1][3]:.4f}  b2 = {A2[2][3]:.4f}")
b0p, b1p, rp = fit_1var(age, price)
print(f"simple fit (age only): yhat = {b0p:.3f} + {b1p:.3f} age  (r = {rp:.4f})")

# ---- 7. sd-10 advanced: collinearity demo ----
print()
print("=== advanced: collinearity -- x2 tracks x1 ===")
print("exact duplicate (x2 = 2*x1): singular system (no unique solution)")
import random
random.seed(5)
xs1 = [1, 2, 3, 4, 5, 6]
xs2 = [2 * x + random.uniform(-0.05, 0.05) for x in xs1]  # near-duplicate
ys = [3 + 2 * x + random.uniform(-0.001, 0.001) for x in xs1]
n = 6
Sx1, Sx2, Sy = sum(xs1), sum(xs2), sum(ys)
S11 = sum(a * a for a in xs1); S12 = sum(a * b for a, b in zip(xs1, xs2)); S22 = sum(b * b for b in xs2)
S1y = sum(a * y for a, y in zip(xs1, ys)); S2y = sum(b * y for b, y in zip(xs2, ys))
A3 = [[n, Sx1, Sx2, Sy], [Sx1, S11, S12, S1y], [Sx2, S12, S22, S2y]]
det = (A3[0][0] * (A3[1][1] * A3[2][2] - A3[1][2] * A3[2][1])
       - A3[0][1] * (A3[1][0] * A3[2][2] - A3[1][2] * A3[2][0])
       + A3[0][2] * (A3[1][0] * A3[2][1] - A3[1][1] * A3[2][0]))
print(f"near-duplicate: determinant = {det:.2f} (near zero -> wild slopes)")
for i in range(3):
    p = A3[i][i]
    A3[i] = [v / p for v in A3[i]]
    for j in range(3):
        if j != i:
            f = A3[j][i]
            A3[j] = [a - f * b for a, b in zip(A3[j], A3[i])]
print(f"solution: b0 = {A3[0][3]:.2f}  b1 = {A3[1][3]:.2f}  b2 = {A3[2][3]:.2f}")
print("(true generating slopes: 3 and 2 -- see how far they swing)")
