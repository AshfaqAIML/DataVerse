#!/usr/bin/env python3
"""School G Part B — exercise solutions, run standalone on the pinned runner
(.venv-numpy). The stdout below each delimiter is the expectedOutput the
auto-grader compares against."""
import io
import sys
import contextlib

SEP = "=" * 72
EX = {}

def ex(id_):
    def add(code):
        EX[id_] = code
    return add

# --- dl-bb1 -----------------------------------------------------------------
@ex("dl-bb1")
def _():
    import numpy as np
    def sigmoid(v):
        return 1 / (1 + np.exp(-v))
    x, w, b = 3.0, 0.5, -1.0
    z = w * x + b
    s = sigmoid(z)
    print("node z = w*x + b with x=3.0 w=0.5 b=-1.0")
    print("  dz/dw =", x, " dz/dx =", w, " dz/db = 1")
    print("node s = sigmoid(z), s =", round(s, 4))
    print("  ds/dz = s*(1-s) =", round(s * (1 - s), 4))

# --- dl-bb2 -----------------------------------------------------------------
@ex("dl-bb2")
def _():
    import numpy as np
    def sigmoid(v):
        return 1 / (1 + np.exp(-v))
    x, y = 2.0, 0.0
    w, b = 0.25, -0.10
    z = w * x + b
    y_hat = sigmoid(z)
    dL_dz = y_hat - y          # the BCE x sigmoid cancellation
    print("z =", round(z, 4), " y_hat =", round(y_hat, 4))
    print("dL/dz = y_hat - y =", round(dL_dz, 4))
    print("direction:", "prediction too LOW for a pass" if y == 1 and y_hat < 0.5 else
          ("prediction too HIGH for a fail" if y == 0 and y_hat > 0.5 else "on target"))

# --- dl-bb3 -----------------------------------------------------------------
@ex("dl-bb3")
def _():
    import numpy as np
    tanh = np.tanh
    x = 5.0
    w1, b1 = 0.2, 0.0
    z1 = w1 * x + b1
    a1 = tanh(z1)
    dL_da1 = 0.8               # arrives from above (given)
    da1_dz1 = 1 - a1**2
    dL_dz1 = dL_da1 * da1_dz1
    dL_dw1 = dL_dz1 * x
    print("z1 =", round(z1, 4), " a1 =", round(a1, 4))
    print("tanh's dimmer 1-a1^2 =", round(da1_dz1, 4))
    print("dL/dz1 =", round(dL_dz1, 4))
    print("dL/dw1 =", round(dL_dw1, 4), "(the input edge multiplies by x =", x, ")")

# --- dl-bb4 -----------------------------------------------------------------
@ex("dl-bb4")
def _():
    x, w, b = 2.0, 3.0, 1.0
    u = x * w
    v = u + b
    L = u * v
    print("u =", u, " v =", v, " L =", L)
    print("route via v :", u, "(dL/dv * dv/du = u * 1)")
    print("route direct:", v, "(partial of u*v wrt u)")
    dL_du = u + v
    print("dL/du = sum =", dL_du)

# --- dl-bi1 -----------------------------------------------------------------
@ex("dl-bi1")
def _():
    # referee: f(x) = (x*w + b)^2 ; analytic vs central differences
    w, b = 2.0, -0.5
    def f(x_):
        return (x_ * w + b) ** 2
    x = 1.5
    analytic = 2 * (x * w + b) * w
    eps = 1e-6
    numeric = (f(x + eps) - f(x - eps)) / (2 * eps)
    print("f(x) = (x*w + b)^2 at x=1.5, w=2.0, b=-0.5")
    print("analytic df/dx =", round(analytic, 6))
    print("numeric  df/dx =", round(numeric, 6))
    rel = abs(numeric - analytic) / abs(analytic)
    print("relative error:", f"{rel:.2e}")
    print("verdict:", "trust" if rel < 1e-4 else "BROKEN")

# --- dl-bi2 -----------------------------------------------------------------
@ex("dl-bi2")
def _():
    import numpy as np
    tanh = np.tanh
    def sigmoid(v):
        return 1 / (1 + np.exp(-v))
    x, y = 2.0, 0.0               # s04-style: the network over-predicts
    w1, b1 = 0.3, 0.0
    w2, b2 = 1.0, -0.9
    z1 = w1 * x + b1
    a1 = tanh(z1)
    y_hat = sigmoid(w2 * a1 + b2)
    dL_dz2 = y_hat - y
    dL_dw2 = dL_dz2 * a1
    dL_db2 = dL_dz2
    dL_da1 = dL_dz2 * w2
    dL_dz1 = dL_da1 * (1 - a1**2)
    dL_dw1 = dL_dz1 * x
    dL_db1 = dL_dz1
    print("y_hat =", round(y_hat, 4), "(below 0.5, but weakly -- the loss wants more confidence)")
    print("dL/dz2 =", round(dL_dz2, 4))
    print("dL/dw2 =", round(dL_dw2, 4), " dL/db2 =", round(dL_db2, 4))
    print("dL/dw1 =", round(dL_dw1, 4), " dL/db1 =", round(dL_db1, 4))
    print("all positive: every parameter moves to push y_hat DOWN")

# --- dl-bi3 -----------------------------------------------------------------
@ex("dl-bi3")
def _():
    import numpy as np
    def sigmoid(v):
        return 1 / (1 + np.exp(-v))
    W1 = np.array([[ 0.6, -0.4],[ 0.2,  0.9],[-0.5,  0.3]])
    b1 = np.array([0.10, -0.20, 0.05])
    W2 = np.array([0.8, -0.6, 0.4])
    b2 = 0.15
    x, y = np.array([2.0, 7.0]), 0.0
    def loss(W1_, W2_, b2_):
        a1_ = sigmoid(W1_ @ x + b1)
        yh = sigmoid(float(W2_ @ a1_ + b2_))
        return -(y * np.log(yh) + (1 - y) * np.log(1 - yh))
    a1 = sigmoid(W1 @ x + b1)
    yh = sigmoid(float(W2 @ a1 + b2))
    d_z2 = yh - y
    dW2 = d_z2 * a1
    dW1 = np.outer((W2 * d_z2) * (a1 * (1 - a1)), x)
    lr = 0.1
    new = loss(W1 - lr * dW1, W2 - lr * dW2, b2 - lr * d_z2)
    print("loss before:", round(float(loss(W1, W2, b2)), 4))
    print("dL/dW2 =", np.round(dW2, 4))
    print("loss after one step (lr=0.1):", round(float(new), 4))

# --- dl-bi4 -----------------------------------------------------------------
@ex("dl-bi4")
def _():
    import numpy as np
    def sigmoid(v):
        return 1 / (1 + np.exp(-v))
    z = np.array([-2.0, 0.0, 1.5, 6.5])
    a = sigmoid(z)
    slowdown = a * (1 - a)
    print("z        :", z)
    print("slowdown :", np.round(slowdown, 4))
    loudest = int(np.argmax(slowdown))
    deadest = int(np.argmin(slowdown))
    print("most alive neuron:", loudest + 1, "(z near 0)")
    print("most dead neuron :", deadest + 1, "(|z| far from 0)")

# --- dl-ba1 -----------------------------------------------------------------
@ex("dl-ba1")
def _():
    # Value engine with a fan-out: L = z + z where z = a*w + b
    class Value:
        def __init__(self, data, parents=()):
            self.data = data
            self.parents = parents
            self.grad = 0.0
        def __add__(self, other):
            other = other if isinstance(other, Value) else Value(other)
            return Value(self.data + other.data, ((self, 1.0), (other, 1.0)))
        def __mul__(self, other):
            other = other if isinstance(other, Value) else Value(other)
            return Value(self.data * other.data, ((self, other.data), (other, self.data)))
        def backward(self):
            self.grad = 1.0
            order, seen = [], set()
            def walk(v):
                if id(v) in seen: return
                seen.add(id(v))
                for p, _ in v.parents: walk(p)
                order.append(v)
            walk(self)
            for v in reversed(order):
                for p, local in v.parents:
                    p.grad += v.grad * local
    a_, w_, b_ = Value(2.0), Value(3.0), Value(1.0)
    z_ = a_ * w_ + b_
    L_ = z_ + z_                  # the fan-out: z feeds two consumers
    L_.backward()
    print("L = (a*w + b) + (a*w + b) =", L_.data)
    print("dL/da =", a_.grad, "(two routes: w + w)")
    print("dL/dw =", w_.grad)
    print("dL/db =", b_.grad, "(two routes: 1 + 1)")

# --- dl-ba2 -----------------------------------------------------------------
@ex("dl-ba2")
def _():
    import numpy as np
    def sigmoid(v):
        return 1 / (1 + np.exp(-v))
    W1 = np.array([[ 0.6, -0.4],[ 0.2,  0.9],[-0.5,  0.3]])
    b1 = np.array([0.10, -0.20, 0.05])
    W2 = np.array([0.8, -0.6, 0.4])
    b2 = 0.15
    x, y = np.array([2.0, 7.0]), 0.0
    def loss_fn(W2_):
        a1_ = sigmoid(W1 @ x + b1)
        yh = sigmoid(float(W2_ @ a1_ + b2))
        return -(y * np.log(yh) + (1 - y) * np.log(1 - yh))
    a1 = sigmoid(W1 @ x + b1)
    yh = sigmoid(float(W2 @ a1 + b2))
    dW2_analytic = (yh - y) * a1
    eps = 1e-6
    dW2_num = np.zeros(3)
    for j in range(3):
        Wp, Wm = W2.copy(), W2.copy()
        Wp[j] += eps; Wm[j] -= eps
        dW2_num[j] = (loss_fn(Wp) - loss_fn(Wm)) / (2 * eps)
    rel = np.max(np.abs(dW2_num - dW2_analytic) / np.abs(dW2_analytic))
    print("analytic dW2:", np.round(dW2_analytic, 6))
    print("numeric  dW2:", np.round(dW2_num, 6))
    print("max relative error:", f"{float(rel):.2e}")
    print("verdict:", "GRADIENTS CERTIFIED" if rel < 1e-4 else "BROKEN -- investigate")

# --- dl-ba3 -----------------------------------------------------------------
@ex("dl-ba3")
def _():
    import numpy as np
    def sigmoid(v):
        return 1 / (1 + np.exp(-v))
    X = np.array([[2.0, 7.0],[0.5, 5.0],[4.0, 8.0],[5.5, 8.0]])
    yv = np.array([0.0, 0.0, 1.0, 1.0])
    W = np.array([[ 0.6, -0.4],[ 0.2,  0.9],[-0.5,  0.3]])
    b1 = np.array([0.10, -0.20, 0.05])
    W2 = np.array([0.8, -0.6, 0.4])
    b2 = 0.15
    A1 = sigmoid(X @ W.T + b1)
    YH = sigmoid(A1 @ W2 + b2)
    dZ2_mean = (YH - yv) / len(yv)       # mean loss -> 1/N inside
    dW2_mean = dZ2_mean @ A1
    dZ2_sum = (YH - yv)                  # sum loss -> no 1/N
    dW2_sum = dZ2_sum @ A1
    print("dW2 (mean loss):", np.round(dW2_mean, 4))
    print("dW2 (sum loss) :", np.round(dW2_sum, 4))
    print("ratio sum/mean :", round(float(dW2_sum[0] / dW2_mean[0]), 1), "(= batch size)")
    print("the matrix product always SUMS; the loss decides the 1/N")

# --- dl-ba4 -----------------------------------------------------------------
@ex("dl-ba4")
def _():
    import numpy as np
    def sigmoid(v):
        return 1 / (1 + np.exp(-v))
    W1 = np.array([[ 0.6, -0.4],[ 0.2,  0.9],[-0.5,  0.3]])
    b1 = np.array([0.10, -0.20, 0.05])
    W2 = np.array([0.8, -0.6, 0.4])
    b2 = 0.15
    x, y = np.array([2.0, 7.0]), 0.0
    a1 = sigmoid(W1 @ x + b1)
    yh = sigmoid(float(W2 @ a1 + b2))
    d_z2 = yh - y
    dW2 = d_z2 * a1
    dW1 = np.outer((W2 * d_z2) * (a1 * (1 - a1)), x)
    for name, g in [("dW2", dW2), ("dW1", dW1)]:
        print(f"{name}: norm={float(np.linalg.norm(g)):.4f}  "
              f"max={float(np.max(g)):.4f}  min={float(np.min(g)):.4f}  "
              f"mean={float(np.mean(g)):.4f}")
    raw = dW1
    norm = float(np.linalg.norm(raw))
    cap = 0.4
    scale = min(1.0, cap / norm)
    print("dW1 norm", round(norm, 4), "exceeds cap", cap, "-> clip scale", round(scale, 4))

# ---------------------------------------------------------------------------
print(SEP)
print("PINNED RUNNER:", sys.executable)
print(SEP)
for id_, fn in EX.items():
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        fn()
    print(f"--- {id_} stdout ---")
    print(buf.getvalue(), end="")
    if buf.getvalue() and not buf.getvalue().endswith("\n"):
        print()
    print()
print(SEP)
print("ALL EXERCISE SOLUTIONS EXECUTED")
print(SEP)
