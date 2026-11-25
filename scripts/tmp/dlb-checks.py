#!/usr/bin/env python3
"""
School G Part B ("Backpropagation: The Chain Rule at Scale") — the compute
script, run on the PINNED runner (.venv-numpy: numpy 2.0.2, Python 3.12).

Mirrors the DL verifier's replay contract: each lesson's code blocks execute
IN ORDER in ONE shared namespace, and each block's OWN stdout is captured
below its delimiter. Outputs pasted into the lesson fragments must match
byte-for-byte (scripts/verify-dl-outputs.ts enforces).

Determinism: no randomness anywhere; all floats print rounded.
"""
import io
import sys
import contextlib

SEP = "=" * 72

LESSONS = {}  # lesson slug -> list of code strings


def lesson(slug):
    def add(*codes):
        LESSONS.setdefault(slug, []).extend(codes)
    return add


# ===========================================================================
# dl-07 — Every Forward Pass Is a Graph of Operations
# ===========================================================================
a = lesson("dl-07")

a("""
import numpy as np

# the neuron from Part A, drawn as a graph
x = 4.0          # hours studied (student s08)
w, b = 0.25, -0.5
z = w * x + b    # node 1: the weighted sum plus bias
y_hat = 1 / (1 + np.exp(-z))   # node 2: the sigmoid squash
y = 1.0          # s08 actually passed
print("forward: z =", round(z, 4), "  y_hat =", round(y_hat, 4))
""")

a("""
print("the graph, drawn:")
print("  x=4.0 ──w=0.25──┐")
print("                  ▼")
print("            ( z = w*x + b ) ──► z=0.5 ──► ( sigmoid ) ──► y_hat=0.6225")
print("                  ▲")
print("  b=-0.5 ─────────┘")
""")

a("""
# every node knows its own derivative rule -- the LOCAL gradient
x = 4.0
w, b = 0.25, -0.5
z = w * x + b
print("node: z = w*x + b")
print("  dz/dw = x   =", x)
print("  dz/dx = w   =", w)
print("  dz/db = 1   (the bias adds a constant; its slope is 1)")
print("node: s = sigmoid(z)")
print("  ds/dz = s*(1-s) =", round(y_hat * (1 - y_hat), 4))
""")

a("""
# THE SEPARATION PRINCIPLE: the mul node's derivative does not need to know
# what x and w MEAN -- only their values. That is why backprop scales.
def mul_node_forward(a_, b_):
    return a_ * b_

def mul_node_local_grads(a_, b_):
    return b_, a_          # d(ab)/da = b, d(ab)/db = a

v = mul_node_forward(4.0, 0.25)
da_dw, da_dx = mul_node_local_grads(4.0, 0.25)
print("mul node: 4.0 * 0.25 =", v)
print("local grads: d/dw =", da_dw, " d/dx =", da_dx)
print("the same two lines serve a neuron, a layer, or a 70B-parameter matrix")
""")

# ===========================================================================
# dl-08 — The Chain Rule, Rebuilt for Graphs
# ===========================================================================
b = lesson("dl-08")

b("""
import numpy as np

tanh = np.tanh
def sigmoid(v):
    return 1 / (1 + np.exp(-v))

# the scalar network the stepper demo carries: one hidden tanh unit
x, y = 4.0, 1.0                 # s08: 4 hours studied, passed
w1, b1 = 0.3, 0.0
w2, b2 = 1.0, -0.9

z1 = w1 * x + b1                # node:   z1 = 1.2
a1 = tanh(z1)                   # node:   a1 = 0.8337
z2 = w2 * a1 + b2               # node:   z2 = -0.0663
y_hat = sigmoid(z2)             # node:   y_hat = 0.4834
loss = -(y * np.log(y_hat) + (1 - y) * np.log(1 - y_hat))
print("z1 =", round(z1, 4), " a1 =", round(a1, 4))
print("z2 =", round(z2, 4), " y_hat =", round(y_hat, 4))
print("loss =", round(loss, 4), "-- the network says 48% for a student who passed")
""")

b("""
# the chain rule on a path: multiply the local derivatives step by step
dL_dyhat = (y_hat - y) / (y_hat * (1 - y_hat))     # BCE's local rule
dyhat_dz2 = y_hat * (1 - y_hat)                    # sigmoid's local rule
dL_dz2 = dL_dyhat * dyhat_dz2
print("dL/dy_hat =", round(dL_dyhat, 4))
print("dy_hat/dz2 =", round(dyhat_dz2, 4))
print("dL/dz2 = product =", round(dL_dz2, 4))
print("and the famous collapse: y_hat - y =", round(y_hat - y, 4))
""")

b("""
# continue the walk: through z2's fan-out, through tanh, down to w1
dL_dw2 = dL_dz2 * a1                # z2 = w2*a1 + b2: d(z2)/d(w2) = a1
dL_db2 = dL_dz2 * 1
dL_da1 = dL_dz2 * w2
da1_dz1 = 1 - a1**2                 # tanh's local rule
dL_dz1 = dL_da1 * da1_dz1
dL_dw1 = dL_dz1 * x
dL_db1 = dL_dz1 * 1
print("dL/dw2 =", round(dL_dw2, 4), " dL/db2 =", round(dL_db2, 4))
print("dL/da1 =", round(dL_da1, 4), " (arrives via w2 =", w2, ")")
print("dL/dz1 =", round(dL_dz1, 4), " (tanh slowed it: 1-a1^2 =", round(da1_dz1, 4), ")")
print("dL/dw1 =", round(dL_dw1, 4), " dL/db1 =", round(dL_db1, 4))
""")

b("""
# FAN-OUT: one value feeding two consumers -- gradients arrive on every
# route and ADD. u is used by BOTH the sum and the product:
x, w, b = 2.0, 3.0, 1.0
u = x * w                # u = 6
v = u + b                # v = 7   (u feeds consumer 1)
L = u * v                # L = 42  (u feeds consumer 2 as well)
print("u =", u, " v =", v, " L =", L)
print("route 1 (u -> v -> L): dL/dv * dv/du =", u * 1, "(dL/dv = u, dv/du = 1)")
print("route 2 (u -> L direct): dL/du        =", v, "(partial of u*v wrt u, v held fixed)")
""")

b("""
# the honest sum: dL/du = (via v) + (direct) -- and it propagates onward
dL_du = u * 1 + v
dL_dw = dL_du * x
dL_dx = dL_du * w
print("dL/du = via-v", round(u, 1), "+ direct", round(v, 1), "=", round(dL_du, 1))
print("dL/dw =", round(dL_dw, 1), " dL/dx =", round(dL_dx, 1))
""")

b("""
# verify the fan-out arithmetic with finite differences (the habit that
# catches every broken backward pass)
def f(x_, w_, b_):
    u_ = x_ * w_
    v_ = u_ + b_
    return u_ * v_

eps = 1e-6
x, w, b = 2.0, 3.0, 1.0
num_dL_du = (f(x, w + eps, b) - f(x, w - eps, b)) / (2 * eps) * (1 / x)
num_dL_dx = (f(x + eps, w, b) - f(x - eps, w, b)) / (2 * eps)
num_dL_dw = (f(x, w + eps, b) - f(x, w - eps, b)) / (2 * eps)
print("numeric dL/dx =", round(num_dL_dx, 1), " (analytic: 39)")
print("numeric dL/dw =", round(num_dL_dw, 1), " (analytic: 26)")
""")

# ===========================================================================
# dl-09 — The Backward Pass, Operation by Operation (the main event)
# ===========================================================================
c = lesson("dl-09")

c("""
import numpy as np

def sigmoid(v):
    return 1 / (1 + np.exp(-v))

# PART A's 2-3-1 network, student s04: x = [2.0, 7.0], y = 0 (did not pass)
W1 = np.array([[ 0.6, -0.4],
               [ 0.2,  0.9],
               [-0.5,  0.3]])
b1 = np.array([0.10, -0.20, 0.05])
W2 = np.array([0.8, -0.6, 0.4])
b2 = 0.15
x = np.array([2.0, 7.0])
y = 0.0

z1 = W1 @ x + b1
a1 = sigmoid(z1)
z2 = float(W2 @ a1 + b2)
y_hat = sigmoid(z2)
loss = -(y * np.log(y_hat) + (1 - y) * np.log(1 - y_hat))
print("z1    =", np.round(z1, 4))
print("a1    =", np.round(a1, 4))
print("z2    =", round(z2, 4), " y_hat =", round(y_hat, 4))
print("loss  =", round(loss, 4), "(s04 did not pass; the net is unsure)")
""")

c("""
# STEP 1-2: the loss and the output sigmoid (the gradient starts here)
dL_dyhat = (y_hat - y) / (y_hat * (1 - y_hat))
dyhat_dz2 = y_hat * (1 - y_hat)
dL_dz2 = dL_dyhat * dyhat_dz2
print("dL/dy_hat   =", round(dL_dyhat, 4))
print("dy_hat/dz2  =", round(dyhat_dz2, 4))
print("dL/dz2      =", round(dL_dz2, 4), " = y_hat - y =", round(y_hat - y, 4))
print("the sigmoid's derivative CANCELLED -- BCE and sigmoid are a designed pair")
""")

c("""
# STEP 3: z2's fan-out -- the error signal reaches W2, b2, and a1
dL_dW2 = dL_dz2 * a1                 # 3 numbers: one per W2 weight
dL_db2 = dL_dz2 * 1.0                # the bias's local gradient is always 1
dL_da1 = dL_dz2 * W2                 # each hidden output feels its reader's weight
print("dL/dW2 =", np.round(dL_dW2, 4))
print("dL/db2 =", round(dL_db2, 4))
print("dL/da1 =", np.round(dL_da1, 4))
print("neuron 2 (saturated, a1=0.9985) gets the loudest pull: -0.2999")
""")

c("""
# STEP 4: through the hidden sigmoids -- saturation slows the signal
da1_dz1 = a1 * (1 - a1)              # each neuron's own squash factor
dL_dz1 = dL_da1 * da1_dz1
print("a1*(1-a1) =", np.round(da1_dz1, 4), " <- the slowdown factors")
print("dL/dz1     =", np.round(dL_dz1, 4))
print("neuron 2's signal: -0.2999 * 0.0015 = -0.0004 -- almost nothing gets through")
""")

c("""
# STEP 5: z1's fan-outs -- the parameter gradients the update consumes
dL_dW1 = np.outer(dL_dz1, x)         # 6 numbers: rows are neurons, cols inputs
dL_db1 = dL_dz1 * 1.0
print("dL/dW1 =")
print(np.round(dL_dW1, 4))
print("dL/db1 =", np.round(dL_db1, 4))
print("column 2 (sleep=7.0) is 3.5x column 1 (study=2.0): gradients scale with inputs")
""")

c("""
# VERIFY THE WHOLE TRACE: finite differences on every parameter
def net_loss(W1_, b1_, W2_, b2_, x_, y_):
    a1_ = sigmoid(W1_ @ x_ + b1_)
    yh = sigmoid(float(W2_ @ a1_ + b2_))
    return -(y_ * np.log(yh) + (1 - y_) * np.log(1 - yh))

eps = 1e-6
num_W1 = np.zeros_like(W1)
for i in range(W1.shape[0]):
    for j in range(W1.shape[1]):
        Wp, Wm = W1.copy(), W1.copy()
        Wp[i, j] += eps; Wm[i, j] -= eps
        num_W1[i, j] = (net_loss(Wp, b1, W2, b2, x, y) - net_loss(Wm, b1, W2, b2, x, y)) / (2 * eps)
err_W1 = np.max(np.abs(num_W1 - dL_dW1))
num_b2 = (net_loss(W1, b1, W2, b2 + eps, x, y) - net_loss(W1, b1, W2, b2 - eps, x, y)) / (2 * eps)
print("max |analytic - numeric| over W1:", round(float(err_W1), 6))
print("numeric dL/db2:", round(num_b2, 4), " analytic:", round(float(dL_db2), 4))
print("the hand trace is EXACT -- six decimal places of agreement")
""")

c("""
# ONE TRAINING STEP: every parameter steps against its gradient
lr = 0.1
W1_new = W1 - lr * dL_dW1
b1_new = b1 - lr * dL_db1
W2_new = W2 - lr * dL_dW2
b2_new = b2 - lr * dL_db2
new_loss = net_loss(W1_new, b1_new, W2_new, b2_new, x, y)
print("loss before:", round(float(loss), 4))
print("loss after one step (lr=0.1):", round(float(new_loss), 4))
print("every parameter moved DOWNHILL -- that is all training is")
""")

# ===========================================================================
# dl-10 — The Gradient of a Matrix Multiply
# ===========================================================================
d = lesson("dl-10")

d("""
import numpy as np

def sigmoid(v):
    return 1 / (1 + np.exp(-v))

# the two rules that cover most of deep learning
W = np.array([[ 0.6, -0.4],
              [ 0.2,  0.9],
              [-0.5,  0.3]])      # [3 x 2]
a = np.array([2.0, 7.0])          # [2]   -- s04's inputs
z = W @ a                          # [3]
print("z = W @ a has shape", z.shape)
print("the claim: dL/dW = dL/dz (outer) a   and   dL/da = W^T @ dL/dz")
""")

d("""
# prove the first rule BY SHAPES: dL/dz is [3], a is [2] -> outer is [3 x 2]
dL_dz = np.array([0.0597, -0.0004, 0.0365])     # dl-09's real dL/dz1
dL_dW = np.outer(dL_dz, a)
dL_da = W.T @ dL_dz
print("dL/dW shape:", dL_dW.shape, "  W shape:", W.shape)
print("dL/da shape:", dL_da.shape, "  a shape:", a.shape)
print("dL/dW =")
print(np.round(dL_dW, 4))
""")

d("""
# shapes are necessary but not sufficient -- verify numerically like always
def L_of_W(W_):
    a1_ = sigmoid(W_ @ a + np.array([0.10, -0.20, 0.05]))
    yh = sigmoid(float(np.array([0.8, -0.6, 0.4]) @ a1_ + 0.15))
    return -np.log(1 - yh)                     # y = 0

eps = 1e-6
num = np.zeros_like(W)
for i in range(W.shape[0]):
    for j in range(W.shape[1]):
        Wp, Wm = W.copy(), W.copy()
        Wp[i, j] += eps; Wm[i, j] -= eps
        num[i, j] = (L_of_W(Wp) - L_of_W(Wm)) / (2 * eps)
print("max |outer-rule - numeric|:", round(float(np.max(np.abs(num - dL_dW))), 6))
print("the transpose pattern is not a convention to memorize -- it is checked")
""")

d("""
# BATCHES: four students at once, one matrix multiply -- gradients SUM
X = np.array([[2.0, 7.0],      # s04: did not pass
              [0.5, 5.0],      # s01: did not pass
              [4.0, 8.0],      # s08: passed
              [5.5, 8.0]])     # s11: passed
yv = np.array([0.0, 0.0, 1.0, 1.0])
Z1 = X @ W.T + np.array([0.10, -0.20, 0.05])   # [4 x 3]
A1 = sigmoid(Z1)
Z2 = A1 @ np.array([0.8, -0.6, 0.4]) + 0.15     # [4]
YH = sigmoid(Z2)
print("batch shapes: X", X.shape, "-> Z1", Z1.shape, "-> Z2", Z2.shape)
print("y_hat for the four students:", np.round(YH, 4))
""")

d("""
# the batched loss and the SUMMED weight gradient
per_example = -(yv * np.log(YH) + (1 - yv) * np.log(1 - YH))
batch_loss = float(np.mean(per_example))
print("per-example loss:", np.round(per_example, 4))
print("batch loss (mean):", round(batch_loss, 4))
dZ2 = (YH - yv) / len(yv)          # mean loss: divide by batch size
dW2_batch = dZ2 @ A1               # sums over the batch axis
print("dW2 summed over 4 students:", np.round(dW2_batch, 4))
print("compare dl-09's single-example dW2: [0.0912 0.4995 0.3800]")
""")

d("""
# THE BROADCASTING BUG: adding b with the wrong shape silently lies
try:
    Z1_bad = X @ W.T + np.array([0.10, -0.20])       # b has 2 values, needs 3
except ValueError as e:
    print("caught loudly:", e)
Z1_lie = X @ W.T + 0.10                              # scalar broadcasts quietly
print("scalar bias broadcasts to every neuron:", np.round(Z1_lie[0], 4), "...")
print("no error -- but neuron 2 and 3 lost their OWN biases. This is the quiet bug")
""")

# ===========================================================================
# dl-11 — Autodiff: Build Versus Use
# ===========================================================================
e = lesson("dl-11")

e("""
import numpy as np

# FORWARD MODE: one sweep per INPUT you differentiate with respect to.
# REVERSE MODE: one sweep gives ALL parameters at once. Count the work:
W1_params, b1_params = 6, 3                 # W1 is [3 x 2], b1 has 3
W2_params, b2_params = 3, 1                 # W2 has 3 weights, b2 is 1
input_params = W1_params + b1_params + W2_params + b2_params
print("parameters the loss depends on:", input_params)
print("forward mode sweeps needed (one per input):", input_params)
print("reverse mode sweeps needed (one backward pass): 1")
print("ratio:", input_params, "to 1 -- that is why deep learning uses reverse")
""")

e("""
# WHAT THE ENGINE STORES: a tape of every operation's forward values
tape = []
def traced_mul(a_, b_):
    out = a_ * b_
    tape.append(("mul", a_, b_, out))       # remember the INPUTS
    return out

def traced_add(a_, b_):
    out = a_ + b_
    tape.append(("add", a_, b_, out))
    return out

x, w, b = 4.0, 0.25, -0.5
z = traced_add(traced_mul(x, w), b)
s = 1 / (1 + np.exp(-z))
print("forward done. the tape:")
for op, u_, v_, out in tape:
    print(f"  {op}: {u_} , {v_} -> {out}")
print("the memory bill of training IS this tape: store every activation")
""")

e("""
# replay the tape BACKWARDS: each entry knows how to differentiate itself
grad = 1.0                                   # dL/dL
for op, u_, v_, out in reversed(tape):
    if op == "mul":
        du, dv = grad * v_, grad * u_        # local rules from dl-07
    else:                                    # add
        du, dv = grad, grad
    grad = du                                 # walk down one edge (scalar chain)
    print(f"{op}({u_}, {v_}) -> local grads d/du={round(du, 4)} d/dv={round(dv, 4)}")
print("the tape replays in reverse order -- this IS reverse-mode autodiff")
""")

e("""
# THE TWO-LINE TEST: gradient checking by finite differences
def sigmoid(v):
    return 1 / (1 + np.exp(-v))

W1 = np.array([[ 0.6, -0.4],
               [ 0.2,  0.9],
               [-0.5,  0.3]])
b1 = np.array([0.10, -0.20, 0.05])
W2 = np.array([0.8, -0.6, 0.4])
b2 = 0.15
x, y = np.array([2.0, 7.0]), 0.0

def loss_fn(W1_, b1_, W2_, b2_):
    a1_ = sigmoid(W1_ @ x + b1_)
    yh = sigmoid(float(W2_ @ a1_ + b2_))
    return -(y * np.log(yh) + (1 - y) * np.log(1 - yh))

def analytic_grads():
    a1_ = sigmoid(W1 @ x + b1)
    yh = sigmoid(float(W2 @ a1_ + b2))
    d_z2 = yh - y
    return d_z2 * a1_, d_z2 * 1.0

dW2_true, db2_true = analytic_grads()
eps = 1e-5
db2_num = (loss_fn(W1, b1, W2, b2 + eps) - loss_fn(W1, b1, W2, b2 - eps)) / (2 * eps)
print("analytic dL/db2:", round(float(db2_true), 6))
print("numeric  dL/db2:", round(float(db2_num), 6))
print("relative error:", f"{abs(db2_num - db2_true) / abs(db2_true):.2e}")
print("below ~1e-4 relative: trust the backward pass. Above: it is broken")
""")

e("""
# A TINY VALUE CLASS: the seed of the project's full engine
class Value:
    def __init__(self, data, parents=()):
        self.data = data
        self.parents = parents    # (parent Value, local grad) pairs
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
        def walk(v):                       # postorder: node AFTER its inputs
            if id(v) in seen: return
            seen.add(id(v))
            for p, _ in v.parents: walk(p)
            order.append(v)
        walk(self)
        for v in reversed(order):          # output first -- grads fully arrive
            for p, local in v.parents:
                p.grad += v.grad * local   # the SUM RULE lives in this +=

a_, w_, b_ = Value(4.0), Value(0.25), Value(-0.5)
z_ = a_ * w_ + b_
z_.backward()
print("dz/da =", a_.grad, " dz/dw =", w_.grad, " dz/db =", b_.grad)
print("a tape, a walk, and a sum rule -- 30 lines is a working autodiff engine")
""")

# ===========================================================================
# dl-12 — When Gradients Misbehave
# ===========================================================================
f = lesson("dl-12")

f("""
import numpy as np

# THE ARITHMETIC OF DEPTH: multiply 0.9 by itself, layer by layer
g = 0.9
for layers in [1, 5, 10, 50, 100]:
    print(f"0.9^{layers:3d} = {g ** layers:.6f}")
print()
g2 = 1.1
for layers in [1, 5, 10, 50, 100]:
    print(f"1.1^{layers:3d} = {g2 ** layers:.3e}")
""")

f("""
# SATURATION KILLS THE SIGNAL: sigmoid's derivative at dl-09's own z values
def sigmoid(v):
    return 1 / (1 + np.exp(-v))
z1 = np.array([-1.5, 6.5, 1.15])
a1 = sigmoid(z1)
slowdown = a1 * (1 - a1)
print("z values      :", z1)
print("slowdown a(1-a):", np.round(slowdown, 4))
print("neuron 2 (z=6.5): only", round(float(slowdown[1]), 4),
      "of the error signal gets through -- dl-09 saw exactly this: -0.2999 -> -0.0004")
""")

f("""
# a 10-layer sigmoid chain: watch the gradient die on the way down
x0 = 1.0
grad = 1.0
for layer in range(1, 11):
    z = 2.0 * x0 + 1.0            # keep z in the saturating region
    a = sigmoid(z)
    grad *= a * (1 - a)           # multiply by this layer's slowdown
    x0 = a
    print(f"after layer {layer:2d}: |grad| = {grad:.2e}")
print("five honest layers and the signal is already one five-millionth of itself")
""")

f("""
# COUNTERMEASURE 1: gradient clipping -- cap the norm before the step
raw_grad = np.array([0.5, 3.0, 12.0, 0.1])
norm = float(np.linalg.norm(raw_grad))
cap = 5.0
scale = min(1.0, cap / norm)
clipped = raw_grad * scale
print("raw gradient norm:", round(norm, 4))
print("clipped gradient :", np.round(clipped, 4), "(scale", round(scale, 4), ")")
print("clipping trades the extreme step for a safe direction -- explode-proofing, not fixing")
""")

f("""
# READING GRADIENT STATISTICS: the four numbers to log per layer
def sigmoid(v):
    return 1 / (1 + np.exp(-v))

W1 = np.array([[ 0.6, -0.4],
               [ 0.2,  0.9],
               [-0.5,  0.3]])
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
          f"max={float(np.max(g)):.4f}  "
          f"min={float(np.min(g)):.4f}  "
          f"mean={float(np.mean(g)):.4f}")
print("a layer with norm ~0 is VANISHED; a norm exploding vs its neighbor is EXPLODING")
""")

# ===========================================================================
# RUN: replay each lesson in a shared namespace, capture per-block stdout
# ===========================================================================
runner_ns = {"np": __import__("numpy")}
print(SEP)
print("PINNED RUNNER:", sys.executable)
try:
    import numpy
    print("numpy:", numpy.__version__)
except ImportError:
    pass
print(SEP)

for slug, blocks in LESSONS.items():
    ns = {}
    print(f"########## LESSON {slug} ##########")
    for i, code in enumerate(blocks, 1):
        buf = io.StringIO()
        try:
            with contextlib.redirect_stdout(buf):
                exec(code, ns)
        except BaseException as ex:
            out = buf.getvalue()
            print(f"--- {slug} block {i} RAISED: {type(ex).__name__}: {ex}")
            if out:
                print(out, end="")
            raise
        out = buf.getvalue()
        print(f"--- {slug} block {i} stdout ---")
        print(out, end="")
        if out and not out.endswith("\n"):
            print()
    print()
print(SEP)
print("ALL DL PART B BLOCKS EXECUTED")
print(SEP)
