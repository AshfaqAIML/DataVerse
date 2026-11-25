"""Part A (School G, Deep Learning) — number factory.

Runs every code snippet that will appear in src/content/deeplearning/part-a.ts
on the pinned runner (.venv-dl: numpy 2.0.2, Python 3.12) and prints each
output between clear delimiters. The lesson file's `output` fields are pasted
verbatim from THIS run. scripts/verify-dl-outputs.ts re-checks the final file.

The spine dataset: 12 students (hours studied, hours slept -> passed),
small enough to see whole, reused from dl-01 through dl-06.
"""
import numpy as np

P = lambda *a, **k: print(*a, **k)

def head(title):
    print("\n" + "=" * 8 + f" {title} " + "=" * 8)

# ---- the spine dataset (used across the whole part) ------------------------
STUDENTS = np.array([
    [0.5, 5.0], [1.0, 6.5], [1.5, 5.5], [2.0, 7.0], [2.5, 6.0],
    [3.0, 7.5], [3.5, 6.5], [4.0, 8.0], [4.5, 5.5], [5.0, 7.0],
    [5.5, 8.0], [6.0, 6.5],
])
PASSED = np.array([0, 0, 0, 0, 1, 1, 1, 1, 0, 1, 1, 1])

# =========================================================================
# dl-01 — A Neuron Is a Weighted Sum Plus a Bias
# =========================================================================
head("dl-01 / linear regression recap")
hours = np.array([0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0, 5.5, 6.0])
w, b = 0.18, -0.10
predicted = w * hours + b
P("first four predictions:", np.round(predicted[:4], 3))
P("passing line at score 0.5: hours >", round((0.5 - b) / w, 2))

head("dl-01 / the same thing called a neuron")
x = np.array([4.0, 7.0])         # hours studied, hours slept
w_vec = np.array([0.18, -0.02])
b_scalar = -0.10
z = float(w_vec @ x + b_scalar)
P("z =", round(z, 4))
P("sigmoid(z) =", round(1 / (1 + np.exp(-z)), 4))

head("dl-01 / tryIt: move the weights")
w_try = np.array([0.25, 0.05])
z_try = float(w_try @ x + 0.0)
P("z =", round(z_try, 4), " sigmoid(z) =", round(1 / (1 + np.exp(-z_try)), 4))

# =========================================================================
# dl-02 — Why Stacking Linear Layers Buys You Nothing
# =========================================================================
head("dl-02 / two linear layers collapse")
W1 = np.array([[1.0, 2.0],
               [3.0, 4.0]])
W2 = np.array([[0.5, -1.0],
               [2.0,  0.0]])
x2 = np.array([1.0, 2.0])
h = W1 @ x2
y = W2 @ h
P("hidden h =", h)
P("output y =", y)
W_eff = W2 @ W1
P("W_eff = W2 @ W1 =")
P(W_eff)
P("(W_eff @ x) =", W_eff @ x2)

head("dl-02 / with biases it still collapses")
b1_vec = np.array([0.1, -0.2])
b2_vec = np.array([0.05, 0.3])
y_biased = W2 @ (W1 @ x2 + b1_vec) + b2_vec
b_eff = W2 @ b1_vec + b2_vec
P("y with biases  =", y_biased)
P("b_eff          =", b_eff)
P("W_eff@x + b_eff=", W_eff @ x2 + b_eff)

# =========================================================================
# dl-03 — The Activation Zoo
# =========================================================================
head("dl-03 / sigmoid values")
zs = np.array([-6.0, -2.0, 0.0, 2.0, 6.0])
P("z       :", zs)
P("sigmoid :", np.round(1 / (1 + np.exp(-zs)), 4))

head("dl-03 / sigmoid derivative")
s = 1 / (1 + np.exp(-zs))
P("sigma'  :", np.round(s * (1 - s), 4))

head("dl-03 / tanh")
P("tanh    :", np.round(np.tanh(zs), 4))
t = np.tanh(zs)
P("tanh'   :", np.round(1 - t * t, 4))

head("dl-03 / relu")
raw = np.array([-4.0, -1.5, 0.0, 1.5, 4.0])
P("z    :", raw)
P("relu :", np.maximum(raw, 0.0))

head("dl-03 / naive softmax overflows")
with np.errstate(over="ignore"):
    scores = np.array([1000.0, 1001.0, 1002.0])
    naive = np.exp(scores) / np.exp(scores).sum()
P("naive softmax:", naive)

head("dl-03 / safe softmax")
shifted = scores - scores.max()
e = np.exp(shifted)
safe = e / e.sum()
P("safe softmax :", np.round(safe, 4))
P("sums to      :", round(float(safe.sum()), 10))

head("dl-03 / tryIt: dead neuron census")
z_dead = np.array([-3.2, -1.8, -0.4, 0.7, 2.1, -2.5, 1.3, -0.9])
alive = (z_dead > 0).sum()
P("neurons:", len(z_dead), " alive:", int(alive), " dead:", int(len(z_dead) - alive))

# =========================================================================
# dl-04 — The Forward Pass, By Hand and in NumPy
# =========================================================================
head("dl-04 / one layer as matrix multiply")
W1_231 = np.array([[0.6, -0.4],
                   [0.2,  0.9],
                   [-0.5, 0.3]])
b1_231 = np.array([0.1, -0.2, 0.05])
x_231 = np.array([2.0, 7.0])
z1 = W1_231 @ x_231 + b1_231
P("W1 shape:", W1_231.shape, " x shape:", x_231.shape, " z1 shape:", z1.shape)
P("z1 =", np.round(z1, 4))
a1 = 1 / (1 + np.exp(-z1))
P("a1 =", np.round(a1, 4))

W2_231 = np.array([0.8, -0.6, 0.4])
b2_231 = np.array([0.15])
z2 = float(W2_231 @ a1 + b2_231[0])
y_hat = 1 / (1 + np.exp(-z2))
P("z2   =", round(z2, 4))
P("y_hat=", round(float(y_hat), 4))

head("dl-04 / hand-trace cross-check (exact values)")
for i in range(3):
    zi = float(W1_231[i] @ x_231 + b1_231[i])
    P(f"neuron {i+1}: z = {round(zi, 4)}  a = {round(1/(1+np.exp(-zi)), 4)}")

head("dl-04 / batching: three students, one multiply")
X = STUDENTS[:3]
P("X shape:", X.shape)
Z1_batch = X @ W1_231.T + b1_231
A1_batch = 1 / (1 + np.exp(-Z1_batch))
P("Z1 =")
P(np.round(Z1_batch, 4))
P("A1 =")
P(np.round(A1_batch, 4))
Z2_batch = A1_batch @ W2_231 + b2_231
Y_batch = 1 / (1 + np.exp(-Z2_batch))
P("outputs:", np.round(Y_batch, 4))

# =========================================================================
# dl-05 — Scoring Wrongness
# =========================================================================
head("dl-05 / -log table")
for p in [0.9, 0.7, 0.5, 0.3, 0.1, 0.01]:
    P(f"P(correct) = {p:4.2f}   loss = -log(p) = {-np.log(p):.4f}")

head("dl-05 / cross-entropy by hand")
pred = np.array([0.9, 0.1])
target = np.array([1.0, 0.0])
ce = -float((target * np.log(pred)).sum())
P("CE(right, confident) =", round(ce, 4))
pred_wrong = np.array([0.1, 0.9])
ce_wrong = -float((target * np.log(pred_wrong)).sum())
P("CE(wrong, confident) =", round(ce_wrong, 4))
pred_unsure = np.array([0.5, 0.5])
ce_unsure = -float((target * np.log(pred_unsure)).sum())
P("CE(wrong, unsure)    =", round(ce_unsure, 4))

head("dl-05 / MSE on the same predictions")
mse_conf = float(((pred - target) ** 2).mean())
mse_wrong = float(((pred_wrong - target) ** 2).mean())
mse_unsure = float(((pred_unsure - target) ** 2).mean())
P("MSE(right, confident) =", round(mse_conf, 4))
P("MSE(wrong, confident) =", round(mse_wrong, 4))
P("MSE(wrong, unsure)    =", round(mse_unsure, 4))

head("dl-05 / why MSE under-punishes confident wrongness")
ratio_ce = ce_wrong / ce_unsure
ratio_mse = mse_wrong / mse_unsure
P("CE  ratio wrong/unsure :", round(ratio_ce, 2))
P("MSE ratio wrong/unsure :", round(ratio_mse, 2))

head("dl-05 / log(0) crash")
import math
try:
    math.log(0.0)
except Exception as e:
    P(type(e).__name__ + ":", e)
head("dl-05 / np.log(0) does NOT crash — it warns and returns -inf")
with np.errstate(divide="ignore"):
    v = np.log(0.0)
P("np.log(0) =", v)
P("cross-entropy with a 0.0 prediction: -inf — the loss explodes, not the program")

# =========================================================================
# dl-06 — The Complete Network in NumPy
# =========================================================================
head("dl-06 / the 12-student table")
for i, (s, p) in enumerate(zip(STUDENTS, PASSED)):
    P(f"s{i+1:02d}  study={s[0]:4.1f}  sleep={s[1]:4.1f}  passed={p}")

head("dl-06 / parameter counts")
def count_params(sizes):
    n = 0
    for i in range(len(sizes) - 1):
        n += sizes[i] * sizes[i + 1] + sizes[i + 1]
    return n
for sizes in [[2, 3, 1], [2, 8, 1], [2, 4, 4, 1], [2, 16, 16, 1]]:
    P(f"{str(sizes):16s} -> {count_params(sizes):5d} parameters")

head("dl-06 / the MLP class forward pass")
def sigmoid_np(z):
    return 1 / (1 + np.exp(-z))

ACT = {
    "sigmoid": sigmoid_np,
    "tanh": np.tanh,
    "relu": lambda z: np.maximum(z, 0.0),
}

class MLP:
    def __init__(self, sizes, activation="sigmoid", seed=42):
        rng = np.random.default_rng(seed)
        self.activation = ACT[activation]
        self.W = []
        self.b = []
        for i in range(len(sizes) - 1):
            self.W.append(rng.normal(0.0, 0.5, size=(sizes[i], sizes[i + 1])))
            self.b.append(np.zeros(sizes[i + 1]))

    def forward(self, X):
        a = X
        for i, (W, b) in enumerate(zip(self.W, self.b)):
            z = a @ W + b
            last = i == len(self.W) - 1
            a = sigmoid_np(z) if last else self.activation(z)
        return a

net = MLP([2, 3, 1], activation="sigmoid")
P("W1 =")
P(np.round(net.W[0], 4))
P("W2 =")
P(np.round(net.W[1], 4))
out = net.forward(STUDENTS)
P("untrained outputs on the 12 students:")
P(np.round(out.ravel(), 4))
P("mean output:", round(float(out.mean()), 4))

head("dl-06 / single neuron vs the all-nighter")
w_single = np.array([0.3, -0.1])
b_single = 0.0
scores_single = STUDENTS @ w_single + b_single
pred_single = (scores_single > 0).astype(int)
acc = float((pred_single == PASSED).mean())
P("single-neuron accuracy:", round(acc, 4), f"({int((pred_single == PASSED).sum())}/12)")
wrong_idx = np.where(pred_single != PASSED)[0]
P("misclassified students:", [f"s{i+1:02d}" for i in wrong_idx])
P("s09: study=4.5 sleep=5.5 -> line says", int(pred_single[8]), "truth is", int(PASSED[8]))

head("dl-06 / two thresholds and an AND: 12/12")
study_gate = STUDENTS[:, 0] >= 2.3
sleep_gate = STUDENTS[:, 1] >= 5.7
and_rule = (study_gate & sleep_gate).astype(int)
P("AND-rule accuracy:", f"{int((and_rule == PASSED).sum())}/12")
P("s05 (study=2.5, sleep=6.0):", int(and_rule[4]))
P("s09 (study=4.5, sleep=5.5):", int(and_rule[8]))

# =========================================================================
# exercises
# =========================================================================
head("ex b1")
w_e = np.array([0.6, -0.3])
x_e = np.array([3.0, 4.0])
b_e = 0.1
z_e = float(w_e @ x_e + b_e)
P("z =", round(z_e, 4))

head("ex b2")
P("sigmoid(0)   =", round(float(sigmoid_np(0.0)), 4))
P("sigmoid(2)   =", round(float(sigmoid_np(2.0)), 4))
P("sigmoid(-2)  =", round(float(sigmoid_np(-2.0)), 4))

head("ex b3")
arr_e = np.array([-3.0, -0.5, 0.0, 0.5, 3.0])
P("input:", arr_e)
P("relu :", np.maximum(arr_e, 0.0))

head("ex b4")
def n_params(sizes):
    return sum(sizes[i] * sizes[i + 1] + sizes[i + 1] for i in range(len(sizes) - 1))
P("[3, 4, 2] has", n_params([3, 4, 2]), "parameters")

head("ex i1")
def neuron(x, w, b):
    z = float(w @ x + b)
    return z, round(float(sigmoid_np(z)), 4)
z_i1, p_i1 = neuron(np.array([2.5, 6.0]), np.array([0.4, -0.1]), -0.2)
P("z =", round(z_i1, 4), " a =", p_i1)

head("ex i2")
W_a = np.array([[2.0, 1.0], [0.5, 3.0]])
W_b = np.array([[1.0, -1.0], [2.0, 0.0]])
x_i2 = np.array([1.0, 1.0])
W_eff_i2 = W_b @ W_a
P("W_eff =")
P(W_eff_i2)
P("W_eff @ x =", W_eff_i2 @ x_i2)
P("W_b @ (W_a @ x) =", W_b @ (W_a @ x_i2))

head("ex i3")
sc = np.array([1000.0, 1001.0, 1002.0])
sh = sc - sc.max()
e3 = np.exp(sh)
sm = e3 / e3.sum()
P("safe softmax:", np.round(sm, 4))
P("sum:", round(float(sm.sum()), 6))

head("ex i4")
X_i4 = np.array([[1.0, 2.0], [3.0, 4.0], [5.0, 6.0]])
W_i4 = np.array([[0.2, -0.1, 0.3], [0.4, 0.0, -0.2]])
b_i4 = np.array([0.1, 0.2, 0.3])
Z_i4 = X_i4 @ W_i4 + b_i4
P("Z =")
P(np.round(Z_i4, 4))
A_i4 = np.tanh(Z_i4)
P("tanh(Z) =")
P(np.round(A_i4, 4))

head("ex a1")
net_a1 = MLP([2, 3, 1], activation="relu")
out_a1 = net_a1.forward(STUDENTS)
P("first five outputs:", np.round(out_a1.ravel()[:5], 4))
P("mean:", round(float(out_a1.mean()), 4))

head("ex a2")
preds = np.array([0.9, 0.2, 0.7, 0.4])
targets = np.array([1, 0, 0, 1])
eps = 1e-12
ce_a2 = -float(np.mean(targets * np.log(preds + eps) + (1 - targets) * np.log(1 - preds + eps)))
P("mean cross-entropy:", round(ce_a2, 4))

head("ex a3")
for sizes in [[2, 3, 1], [2, 8, 1], [2, 4, 4, 1], [2, 16, 16, 1]]:
    P(f"{str(sizes):16s} {n_params(sizes):5d}")
P("deepest has", round(n_params([2, 16, 16, 1]) / n_params([2, 3, 1]), 1), "x the parameters of the smallest")

head("ex a4")
def sigmoid_stable(z):
    z = np.asarray(z, dtype=float)
    out = np.empty_like(z)
    pos = z >= 0
    out[pos] = 1.0 / (1.0 + np.exp(-z[pos]))
    ez = np.exp(z[~pos])
    out[~pos] = ez / (1.0 + ez)
    return out
z_a4 = np.array([-800.0, -2.0, 0.0, 2.0, 800.0])
P("stable :", sigmoid_stable(z_a4))
P("naive  :", np.array([0.0, float(sigmoid_np(-2.0)), 0.5, float(sigmoid_np(2.0)), 1.0]))

head("project checkpoint outputs")
# checkpoint 1: hand-trace match
P("z1 =", np.round(z1, 4))
P("a1 =", np.round(a1, 4))
P("z2 =", round(z2, 4))
P("y  =", round(float(y_hat), 4))
# checkpoint 3: linear stack vs relu stack on a toy grid
xs = np.linspace(-2, 2, 5)
P("grid:", np.round(xs, 2))
lin1 = lambda v: 2.0 * v + 1.0
lin2 = lambda v: 0.5 * v - 0.3
P("linear stack  :", np.round(lin2(lin1(xs)), 4))
relu = lambda v: np.maximum(v, 0.0)
P("relu stack    :", np.round(relu(relu(lin1(xs)) + 0.5) - 0.2, 4))
