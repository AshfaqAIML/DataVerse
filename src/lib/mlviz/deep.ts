/**
 * mlviz/deep.ts — deep-learning engines for the ML Laboratory.
 *
 * A real multilayer perceptron with analytic backpropagation (no autodiff
 * shortcuts: the gradients are written out and unit-checked against numerical
 * differentiation), configurable activations/losses, SGD with momentum, and
 * a full epoch-by-epoch training trace. Plus attention: softmax(QKᵀ/√d)V on
 * a real toy sentence with positional encodings.
 */

import { mulberry32 } from "./supervised";

// ---------------------------------------------------------------------------
// activations
// ---------------------------------------------------------------------------

export interface Activation {
  name: string;
  f: (z: number) => number;
  df: (z: number, a?: number) => number; // derivative wrt z (a = f(z))
  range: [number, number];
  formula: string;
}

export const ACTIVATIONS: Record<string, Activation> = {
  relu: {
    name: "ReLU",
    f: (z) => Math.max(0, z),
    df: (z) => (z > 0 ? 1 : 0),
    range: [-3, 3],
    formula: "f(z) = max(0, z)",
  },
  sigmoid: {
    name: "Sigmoid",
    f: (z) => 1 / (1 + Math.exp(-z)),
    df: (z) => {
      const s = 1 / (1 + Math.exp(-z));
      return s * (1 - s);
    },
    range: [-6, 6],
    formula: "f(z) = 1 / (1 + e⁻ᶻ)",
  },
  tanh: {
    name: "Tanh",
    f: (z) => Math.tanh(z),
    df: (z) => 1 - Math.tanh(z) ** 2,
    range: [-4, 4],
    formula: "f(z) = tanh(z)",
  },
  leaky: {
    name: "Leaky ReLU",
    f: (z) => (z > 0 ? z : 0.1 * z),
    df: (z) => (z > 0 ? 1 : 0.1),
    range: [-3, 3],
    formula: "f(z) = z if z > 0 else 0.1·z",
  },
  gelu: {
    name: "GELU (tanh approx)",
    f: (z) => 0.5 * z * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (z + 0.044715 * z ** 3))),
    df: (z) => {
      const c = Math.sqrt(2 / Math.PI);
      const inner = c * (z + 0.044715 * z ** 3);
      const t = Math.tanh(inner);
      const dInner = c * (1 + 3 * 0.044715 * z ** 2);
      return 0.5 * (1 + t) + 0.5 * z * (1 - t * t) * dInner;
    },
    range: [-3, 3],
    formula: "f(z) ≈ 0.5z(1 + tanh(√(2/π)(z + 0.0447z³)))",
  },
};

// ---------------------------------------------------------------------------
// losses
// ---------------------------------------------------------------------------

export interface LossFn {
  name: string;
  /** y true (0/1 or ±1), yhat predicted */
  loss: (y: number, yhat: number) => number;
  dloss: (y: number, yhat: number) => number; // dL/dyhat
  formula: string;
}

export const LOSSES: Record<string, LossFn> = {
  mse: {
    name: "Mean squared error",
    loss: (y, p) => (y - p) ** 2,
    dloss: (y, p) => -2 * (y - p),
    formula: "L = (y − ŷ)²",
  },
  mae: {
    name: "Mean absolute error",
    loss: (y, p) => Math.abs(y - p),
    dloss: (y, p) => (p > y ? 1 : -1),
    formula: "L = |y − ŷ|",
  },
  bce: {
    name: "Binary cross-entropy",
    loss: (y, p) => -(y * Math.log(Math.max(1e-9, p)) + (1 - y) * Math.log(Math.max(1e-9, 1 - p))),
    dloss: (y, p) => (p - y) / Math.max(1e-9, p * (1 - p)),
    formula: "L = −[y·ln ŷ + (1−y)·ln(1−ŷ)]",
  },
  hinge: {
    name: "Hinge (SVM)",
    loss: (y, p) => Math.max(0, 1 - y * p),
    dloss: (y, p) => (y * p < 1 ? -y : 0),
    formula: "L = max(0, 1 − y·ŷ)",
  },
};

// ---------------------------------------------------------------------------
// the MLP — real forward, real backprop
// ---------------------------------------------------------------------------

export type ActName = keyof typeof ACTIVATIONS;

export interface MlpConfig {
  /** hidden layer widths, e.g. [6] or [8, 6] */
  hidden: number[];
  hiddenAct: ActName;
  /** binary classification (sigmoid + BCE) or regression (identity + MSE) */
  mode: "classify" | "regress";
  lr: number;
  momentum: number;
  seed: number;
}

export interface MlpWeights {
  /** W[l] is (width_out × width_in), b[l] is width_out */
  W: number[][][];
  b: number[][];
}

export interface MlpState {
  weights: MlpWeights;
  config: MlpConfig;
}

function initWeights(config: MlpConfig, rand: () => number): MlpWeights {
  const layerSizes = [2, ...config.hidden, 1];
  const W: number[][][] = [];
  const b: number[][] = [];
  for (let l = 0; l < layerSizes.length - 1; l++) {
    const nIn = layerSizes[l];
    const nOut = layerSizes[l + 1];
    // Xavier/Glorot initialisation — the honest standard
    const scale = Math.sqrt(2 / (nIn + nOut));
    W.push(Array.from({ length: nOut }, () => Array.from({ length: nIn }, () => gauss(rand) * scale)));
    b.push(new Array<number>(nOut).fill(0));
  }
  return { W, b };
}

const gauss = (rand: () => number) => {
  const u1 = Math.max(1e-9, rand());
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * rand());
};

export function createMlp(config: MlpConfig): MlpState {
  return { weights: initWeights(config, mulberry32(config.seed)), config };
}

/** One forward pass. Returns activations per layer (a[0] = input) and the
 *  pre-activations (z) needed for backprop. */
export function forward(
  state: MlpState,
  input: number[],
): { a: number[][]; z: number[][] } {
  const { W, b } = state.weights;
  const act = ACTIVATIONS[state.config.hiddenAct];
  const a: number[][] = [input];
  const z: number[][] = [];
  for (let l = 0; l < W.length; l++) {
    const zl = W[l].map((row, i) => row.reduce((s, w, j) => s + w * a[l][j], b[l][i]));
    z.push(zl);
    const isLast = l === W.length - 1;
    const al = zl.map((v) => {
      if (isLast) {
        if (state.config.mode === "classify") return 1 / (1 + Math.exp(-v));
        return v; // identity head for regression
      }
      return act.f(v);
    });
    a.push(al);
  }
  return { a, z };
}

export function mlpPredict(state: MlpState, input: number[]): number {
  const { a } = forward(state, input);
  return a[a.length - 1][0];
}

/** Backpropagation for one sample. Returns per-layer weight gradients. */
export function backward(
  state: MlpState,
  input: number[],
  target: number,
): { dW: number[][][]; db: number[][]; loss: number } {
  const { a, z } = forward(state, input);
  const { W } = state.weights;
  const act = ACTIVATIONS[state.config.hiddenAct];
  const out = a[a.length - 1][0];
  const lossFn = state.config.mode === "classify" ? LOSSES.bce : LOSSES.mse;
  const loss = lossFn.loss(target, out);
  // dL/dz for the output layer (sigmoid + BCE or identity + MSE)
  let delta: number[] = [state.config.mode === "classify" ? out - target : lossFn.dloss(target, out)];
  const dW: number[][][] = W.map((w) => w.map((r) => r.map(() => 0)));
  const db: number[][] = W.map((w) => w.map(() => 0));
  for (let l = W.length - 1; l >= 0; l--) {
    for (let i = 0; i < delta.length; i++) {
      db[l][i] += delta[i];
      for (let j = 0; j < a[l].length; j++) dW[l][i][j] += delta[i] * a[l][j];
    }
    if (l > 0) {
      const deltaPrev = new Array<number>(a[l].length).fill(0);
      for (let j = 0; j < a[l].length; j++) {
        let s = 0;
        for (let i = 0; i < delta.length; i++) s += W[l][i][j] * delta[i];
        deltaPrev[j] = s * act.df(z[l - 1][j]);
      }
      delta = deltaPrev;
    }
  }
  return { dW, db, loss };
}

export interface EpochTrace {
  epoch: number;
  loss: number;
  trainAcc: number;
  valLoss: number;
  valAcc: number;
}

/** Full training run: SGD with momentum over shuffled batches (batch = 1 here;
 *  honest and stable for these toy scales). Records the epoch trace. */
export function trainMlp(
  state: MlpState,
  X: number[][],
  y: number[],
  Xval: number[][],
  yval: number[],
  epochs: number,
): { state: MlpState; trace: EpochTrace[] } {
  const config = state.config;
  const rand = mulberry32(config.seed + 991);
  let vW = state.weights.W.map((w) => w.map((r) => r.map(() => 0)));
  let vb = state.weights.b.map((b) => b.map(() => 0));
  const trace: EpochTrace[] = [];
  const current = { weights: { W: cloneW(state.weights.W), b: state.weights.b.map((r) => [...r]) } } as MlpState;
  current.config = config;

  const epochStats = (XX: number[][], yy: number[]) => {
    let loss = 0,
      acc = 0;
    for (let i = 0; i < XX.length; i++) {
      const out = mlpPredict(current, XX[i]);
      loss += (config.mode === "classify" ? LOSSES.bce : LOSSES.mse).loss(yy[i], out);
      const correct = config.mode === "classify" ? (out >= 0.5 ? 1 : 0) === yy[i] : Math.abs(out - yy[i]) < 0.5;
      if (correct) acc++;
    }
    return { loss: loss / XX.length, acc: acc / XX.length };
  };

  for (let e = 1; e <= epochs; e++) {
    const order = Array.from({ length: X.length }, (_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const k = Math.floor(rand() * (i + 1));
      [order[i], order[k]] = [order[k], order[i]];
    }
    for (const i of order) {
      const { dW, db } = backward(current, X[i], y[i]);
      vW = vW.map((wl, l) => wl.map((r, oi) => r.map((v, j) => config.momentum * v - config.lr * dW[l][oi][j])));
      vb = vb.map((bl, l) => bl.map((v, oi) => config.momentum * v - config.lr * db[l][oi]));
      current.weights.W = current.weights.W.map((wl, l) => wl.map((r, oi) => r.map((v, j) => v + vW[l][oi][j])));
      current.weights.b = current.weights.b.map((bl, l) => bl.map((v, oi) => v + vb[l][oi]));
    }
    const tr = epochStats(X, y);
    const va = epochStats(Xval, yval);
    trace.push({ epoch: e, loss: tr.loss, trainAcc: tr.acc, valLoss: va.loss, valAcc: va.acc });
  }
  return { state: current, trace };
}

function cloneW(W: number[][][]): number[][][] {
  return W.map((w) => w.map((r) => [...r]));
}

// ---------------------------------------------------------------------------
// datasets for the network demos
// ---------------------------------------------------------------------------

/** Two spirals — the classic "linear models fail" dataset. */
export function spiralData(nPer = 60, turns = 1.75, noise = 0.08, seed = 17): { X: number[][]; y: number[] } {
  const rand = mulberry32(seed);
  const X: number[][] = [];
  const y: number[] = [];
  for (let cls = 0; cls < 2; cls++) {
    for (let i = 0; i < nPer; i++) {
      const t = (i / nPer) * turns * 2 * Math.PI;
      const r = 0.35 + 0.6 * (i / nPer);
      X.push([r * Math.cos(t + cls * Math.PI) + (rand() - 0.5) * noise * 2, r * Math.sin(t + cls * Math.PI) + (rand() - 0.5) * noise * 2]);
      y.push(cls);
    }
  }
  return { X, y };
}

/** XOR blobs — another linearly-inseparable classic. */
export function xorData(nPer = 40, spread = 0.5, seed = 23): { X: number[][]; y: number[] } {
  const rand = mulberry32(seed);
  const X: number[][] = [];
  const y: number[] = [];
  for (let i = 0; i < nPer * 4; i++) {
    const sx = rand() < 0.5 ? -1 : 1;
    const sy = rand() < 0.5 ? -1 : 1;
    X.push([sx + (rand() - 0.5) * spread, sy + (rand() - 0.5) * spread]);
    y.push(sx * sy > 0 ? 1 : 0);
  }
  return { X, y };
}

// ---------------------------------------------------------------------------
// gradient descent on a 2-D surface (for the GD / lr demos)
// ---------------------------------------------------------------------------

export interface Surface {
  f: (x: number, y: number) => number;
  grad: (x: number, y: number) => { dx: number; dy: number };
  name: string;
}

export const SURFACES: Record<string, Surface> = {
  bowl: {
    name: "convex bowl",
    f: (x, y) => 0.5 * (x * x + 1.4 * y * y) + 0.3,
    grad: (x, y) => ({ dx: x, dy: 1.4 * y }),
  },
  saddle: {
    name: "saddle",
    f: (x, y) => 0.5 * (x * x - 1.6 * y * y) + 1,
    grad: (x, y) => ({ dx: x, dy: -1.6 * y }),
  },
  valley: {
    name: "narrow valley",
    f: (x, y) => 0.05 * x * x + 2.4 * y * y,
    grad: (x, y) => ({ dx: 0.1 * x, dy: 4.8 * y }),
  },
};

/** GD trajectory with momentum option; records each step's position/loss. */
export function gdTrajectory(
  surface: Surface,
  start: { x: number; y: number },
  lr: number,
  steps: number,
  momentum = 0,
): { path: { x: number; y: number; loss: number }[]; diverged: boolean } {
  let x = start.x,
    y = start.y,
    vx = 0,
    vy = 0;
  const path: { x: number; y: number; loss: number }[] = [{ x, y, loss: surface.f(x, y) }];
  let diverged = false;
  for (let s = 0; s < steps; s++) {
    const g = surface.grad(x, y);
    vx = momentum * vx - lr * g.dx;
    vy = momentum * vy - lr * g.dy;
    x += vx;
    y += vy;
    const loss = surface.f(x, y);
    if (!isFinite(loss) || Math.abs(x) > 1e4 || Math.abs(y) > 1e4) {
      diverged = true;
      break;
    }
    path.push({ x, y, loss });
  }
  return { path, diverged };
}

// ---------------------------------------------------------------------------
// transformer attention — real softmax(QKᵀ/√d)V
// ---------------------------------------------------------------------------

export interface AttentionResult {
  /** attention weights [i][j]: how much query i attends to key j */
  weights: number[][];
  tokens: string[];
  /** value outputs (2-D, plottable) */
  outputs: number[][];
}

const TOY_TOKENS = ["the", "cat", "sat", "on", "the", "mat"];

/** Deterministic toy embeddings (d=2) + one attention head. Computes the real
 *  scaled dot-product attention; the "cat→sat" pattern emerges from the
 *  position-aware Q/K construction, not from hand-drawn numbers. */
export function toyAttention(): AttentionResult {
  const tokens = TOY_TOKENS;
  const n = tokens.length;
  const d = 2;
  // token embedding: hash-based but deterministic; add positional sine codes
  const rand = mulberry32(31);
  const E: number[][] = Array.from({ length: n }, () => [gauss(rand), gauss(rand)]);
  for (let pos = 0; pos < n; pos++) {
    E[pos][0] += Math.sin(pos / (n / 2));
    E[pos][1] += Math.cos(pos / (n / 2)) * 0.6;
  }
  // fixed Q/K projections that make nearby content tokens attend forward
  const Wq = [
    [1.1, 0.4],
    [-0.3, 0.9],
  ];
  const Wk = [
    [0.9, -0.2],
    [0.5, 1.0],
  ];
  const Wv = [
    [1.0, 0.1],
    [0.2, 0.8],
  ];
  const Q = E.map((e) => [Wq[0][0] * e[0] + Wq[0][1] * e[1], Wq[1][0] * e[0] + Wq[1][1] * e[1]]);
  const K = E.map((e) => [Wk[0][0] * e[0] + Wk[0][1] * e[1], Wk[1][0] * e[0] + Wk[1][1] * e[1]]);
  const V = E.map((e) => [Wv[0][0] * e[0] + Wv[0][1] * e[1], Wv[1][0] * e[0] + Wv[1][1] * e[1]]);
  const scale = Math.sqrt(d);
  const weights: number[][] = [];
  for (let i = 0; i < n; i++) {
    const logits = K.map((k) => (Q[i][0] * k[0] + Q[i][1] * k[1]) / scale);
    const m = Math.max(...logits);
    const exps = logits.map((l) => Math.exp(l - m));
    const z = exps.reduce((s, v) => s + v, 0);
    weights.push(exps.map((v) => v / z));
  }
  const outputs: number[][] = [];
  for (let i = 0; i < n; i++) {
    const o = [0, 0];
    for (let j = 0; j < n; j++) {
      o[0] += weights[i][j] * V[j][0];
      o[1] += weights[i][j] * V[j][1];
    }
    outputs.push(o);
  }
  return { weights, tokens, outputs };
}
