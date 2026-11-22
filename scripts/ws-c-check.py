def shape(m): return len(m), len(m[0])
def add(a, b): return [[x + y for x, y in zip(ra, rb)] for ra, rb in zip(a, b)]
def scale(k, a): return [[k * x for x in row] for row in a]
def matmul(a, b): return [[sum(x * y for x, y in zip(row, col)) for col in zip(*b)] for row in a]
def transpose(a): return [list(r) for r in zip(*a)]
def det2(a): return a[0][0] * a[1][1] - a[0][1] * a[1][0]
def inv2(a):
    d = det2(a)
    return [[a[1][1] / d, -a[0][1] / d], [-a[1][0] / d, a[0][0] / d]]

A, b = [[4, 7], [2, 6]], [[10], [6]]
print("shape(A) =", shape(A), " det(A) =", det2(A))
Ai = inv2(A)
print("A_inv =", [[round(v, 6) for v in row] for row in Ai])
x = matmul(Ai, b)
print("x (by inversion) =", [[round(v, 6) for v in row] for row in x])
print("A @ x =", [[round(v, 6) for v in row] for row in matmul(A, x)])
print("row of A + row of A =", add(A, A)[0], " 2*A[1] =", scale(2, A)[1])
print("transpose(A) =", transpose(A))
