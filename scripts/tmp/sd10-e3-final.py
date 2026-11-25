import random


def fit(seed):
    random.seed(seed)
    x1 = [1, 2, 3, 4, 5, 6]
    x2 = [2 * x + random.uniform(-0.06, 0.06) for x in x1]
    y = [1 + 1 * a + 0.4 * b + random.uniform(-0.01, 0.01) for a, b in zip(x1, x2)]
    n = 6
    Sx1, Sx2, Sy = sum(x1), sum(x2), sum(y)
    S11 = sum(a * a for a in x1)
    S12 = sum(a * b for a, b in zip(x1, x2))
    S22 = sum(b * b for b in x2)
    S1y = sum(a * w for a, w in zip(x1, y))
    S2y = sum(b * w for b, w in zip(x2, y))
    A = [[n, Sx1, Sx2, Sy], [Sx1, S11, S12, S1y], [Sx2, S12, S22, S2y]]
    for i in range(3):
        A[i] = [v / A[i][i] for v in A[i]]
        for j in range(3):
            if j != i:
                A[j] = [a - A[j][i] * b for a, b in zip(A[j], A[i])]
    b0, b1, b2 = A[0][3], A[1][3], A[2][3]
    return b1, b2, b1 + 2 * b2, b0 + b1 * 4 + b2 * 8


print("seed   b1     b2    b1+2*b2  pred at (4, ~8)")
for seed in (3, 9, 14, 21, 27):
    b1, b2, combo, pred = fit(seed)
    print(f"{seed:4d} {b1:6.2f} {b2:6.2f} {combo:8.2f} {pred:8.2f}")
print("truth:  b1 = 1.00  b2 = 0.40  b1+2*b2 = 1.80  pred = 8.20")
