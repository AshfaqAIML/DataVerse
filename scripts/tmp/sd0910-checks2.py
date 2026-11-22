"""Refinements: collinearity demo (y depends on BOTH), half-slopes, snippets."""
import math, random

def fit_1var(xs, ys):
    n = len(xs)
    xb, yb = sum(xs) / n, sum(ys) / n
    sxy = sum((x - xb) * (y - yb) for x, y in zip(xs, ys))
    sxx = sum((x - xb) ** 2 for x in xs)
    syy = sum((y - yb) ** 2 for y in ys)
    b1, b0 = sxy / sxx, yb - (sxy / sxx) * xb
    return b0, b1

# ---- sd-09 advanced: half-slopes on the ad-spend data ----
print("=== ad-spend half-slopes ===")
spend = [0, 1, 2, 3, 4, 5, 6, 7]
signups = [5, 25, 43, 56, 65, 71, 74, 76]
b0a, b1a = fit_1var(spend[:4], signups[:4])
b0b, b1b = fit_1var(spend[4:], signups[4:])
print(f"first half (0-3k): slope {b1a:.1f} signups per extra $1k")
print(f"second half (4-7k): slope {b1b:.1f} signups per extra $1k")

# ---- sd-10 advanced: collinearity, y depends on BOTH x1 and x2 ----
print()
print("=== collinearity: x2 = 2*x1 + noise; y = 1 + 1*x1 + 0.4*x2 + noise ===")
random.seed(9)
x1 = [1, 2, 3, 4, 5, 6]
x2 = [2 * x + random.uniform(-0.06, 0.06) for x in x1]
y = [1 + 1 * a + 0.4 * b + random.uniform(-0.01, 0.01) for a, b in zip(x1, x2)]
n = 6
Sx1, Sx2, Sy = sum(x1), sum(x2), sum(y)
S11 = sum(a * a for a in x1); S12 = sum(a * b for a, b in zip(x1, x2)); S22 = sum(b * b for b in x2)
S1y = sum(a * w for a, w in zip(x1, y)); S2y = sum(b * w for b, w in zip(x2, y))
A = [[n, Sx1, Sx2, Sy], [Sx1, S11, S12, S1y], [Sx2, S12, S22, S2y]]
det = (A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1])
       - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0])
       + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]))
for i in range(3):
    p = A[i][i]
    A[i] = [v / p for v in A[i]]
    for j in range(3):
        if j != i:
            f = A[j][i]
            A[j] = [a - f * b for a, b in zip(A[j], A[i])]
b0, b1, b2 = A[0][3], A[1][3], A[2][3]
print(f"determinant {det:.1f} (healthy systems are in the hundreds+)")
print(f"fit: b0 = {b0:.2f}  b1 = {b1:.2f}  b2 = {b2:.2f}   (truth: 1, 1, 0.4)")
print(f"combination the data CAN pin down: b1 + 2*b2 = {b1 + 2 * b2:.2f} (truth 1.8)")
pred = b0 + b1 * 4 + b2 * 8
print(f"prediction at (4, ~8): {pred:.2f}  (truth 1 + 4 + 3.2 = 8.2)")

# ---- sd-10 programming snippet, exact form ----
print()
print("=== sd-10 programming snippet ===")
km, stops, mins = [2, 4, 6, 8], [0, 1, 0, 1], [12, 18, 16, 22]
rows = [[1, x, w, y] for x, w, y in zip(km, stops, mins)]
n = len(rows)
S = lambda a, b: sum(r[a] * r[b] for r in rows)
A = [[S(0, j), S(1, j), S(2, j), S(3, j)] for j in range(3)]
for i in range(3):
    A[i] = [v / A[i][i] for v in A[i]]
    for j in range(3):
        if j != i:
            A[j] = [a - A[j][i] * b for a, b in zip(A[j], A[i])]
b0, b1, b2 = A[0][3], A[1][3], A[2][3]
print(f"normal equations solved: yhat = {b0:.2f} + {b1:.2f} per km + {b2:.2f} per stop")
sxy = S(1, 3) - S(0, 1) * S(0, 3) / n
sxx = S(1, 1) - S(0, 1) ** 2 / n
print(f"simple slope (ignoring stops): {sxy / sxx:.2f} min per km")
print(f"partial slope (stops held fixed): {b1:.2f} min per km")
for x, w, y in zip(km, stops, mins):
    print(f"  {x} km, {w} stops: actual {y}, model {b0 + b1 * x + b2 * w:.1f}")

# ---- sd-09 programming snippet, exact form ----
print()
print("=== sd-09 programming snippet ===")
spend = [0, 1, 2, 3, 4, 5, 6, 7]
signups = [5, 25, 43, 56, 65, 71, 74, 76]
n = len(spend)
xb, yb = sum(spend) / n, sum(signups) / n
sxy = sum((x - xb) * (y - yb) for x, y in zip(spend, signups))
sxx = sum((x - xb) ** 2 for x in spend)
b1, b0 = sxy / sxx, yb - (sxy / sxx) * xb
resid = [y - (b0 + b1 * x) for x, y in zip(spend, signups)]
sse = sum(e * e for e in resid)
sst = sum((y - yb) ** 2 for y in signups)
runs, cur = 0, 0
for e in resid:
    sign = 1 if e > 0 else -1
    runs += sign != cur
    cur = sign
print(f"line: yhat = {b0:.2f} + {b1:.2f} x    R^2 = {1 - sse / sst:.4f}")
print("residuals:", " ".join(f"{e:+.1f}" for e in resid))
print(f"sign runs: {runs} of 8 misses (random scatter averages about 5)")
print("verdict: high R^2, bent residuals -- the line under-predicts the middle,")
print("         over-predicts both ends: a straight line cannot follow saturation.")

# ---- sd-09 intermediate: airport leg full numbers ----
print()
print("=== airport leg: exact prints ===")
km6, min6 = [2, 4, 6, 8, 10, 12], [13, 11, 19, 16, 22, 21]
km7, min7 = km6 + [40], min6 + [74]
b0a, b1a = fit_1var(km6, min6)
b0b, b1b = fit_1var(km7, min7)
n7 = 7
xb, yb = sum(km7) / n7, sum(min7) / n7
sst7 = sum((y - yb) ** 2 for y in min7)
sse7 = sum((y - (b0b + b1b * x)) ** 2 for x, y in zip(km7, min7))
print(f"six: yhat = {b0a:.2f} + {b1a:.2f} km")
print(f"seven: yhat = {b0b:.2f} + {b1b:.3f} km, R^2 = {1 - sse7 / sst7:.4f}")
print(f"slope change: {(b1b - b1a) / b1a:+.1%}; 12-km quote: {b0a + b1a * 12:.1f} -> {b0b + b1b * 12:.1f} min")
print(f"40-km quote: six-only {b0a + b1a * 40:.1f}, seven-point {b0b + b1b * 40:.1f}, actual 74")
