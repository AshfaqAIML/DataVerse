/**
 * mlviz/supervised.ts — supervised-learning engines for the ML Laboratory.
 *
 * Every function here is an honest, textbook-correct implementation that can
 * be unit-checked against closed forms. No fake curves: coefficients come
 * from the normal equations, logistic/SVM from real gradient descent, trees
 * from CART splitting, forests from bootstrap aggregation.
 *
 * Linear/logistic/kNN/k-means/PCA/CART live in libviz/skengine.ts and are
 * reused; this file adds what it lacks.
 */

import { fitCart, type TreeNode } from "@/lib/libviz/skengine";

// ---------------------------------------------------------------------------
// linear algebra helpers (shared by all fits here)
// ---------------------------------------------------------------------------

/** Solve A x = b by Gaussian elimination with partial pivoting. */
export function solveLin(Ain: number[][], bin: number[]): number[] {
  const n = Ain.length;
  const A = Ain.map((r, i) => [...r, bin[i]]);
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(A[r][col]) > Math.abs(A[piv][col])) piv = r;
    if (Math.abs(A[piv][col]) < 1e-12) throw new Error("singular matrix");
    [A[col], A[piv]] = [A[piv], A[col]];
    for (let r = col + 1; r < n; r++) {
      const f = A[r][col] / A[col][col];
      for (let c = col; c <= n; c++) A[r][c] -= f * A[col][c];
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = A[r][n];
    for (let c = r + 1; c < n; c++) s -= A[r][c] * x[c];
    x[r] = s / A[r][r];
  }
  return x;
}

/** Ordinary least squares for a design matrix X (n×p; include a constant
 *  column yourself if you want an intercept) — solves the normal equations
 *  (XᵀX)β = Xᵀy exactly. */
export function ols(X: number[][], y: number[]): { beta: number[]; r2: number; fitted: number[]; resid: number[] } {
  const n = X.length;
  const p = X[0].length;
  const XtX: number[][] = Array.from({ length: p }, () => new Array<number>(p).fill(0));
  const Xty = new Array<number>(p).fill(0);
  for (let i = 0; i < n; i++) {
    for (let a = 0; a < p; a++) {
      Xty[a] += X[i][a] * y[i];
      for (let b = 0; b < p; b++) XtX[a][b] += X[i][a] * X[i][b];
    }
  }
  const beta = solveLin(XtX, Xty);
  const fitted = X.map((row) => row.reduce((s, v, j) => s + v * beta[j], 0));
  const resid = y.map((v, i) => v - fitted[i]);
  const yBar = y.reduce((s, v) => s + v, 0) / n;
  const ssTot = y.reduce((s, v) => s + (v - yBar) ** 2, 0);
  const ssRes = resid.reduce((s, v) => s + v * v, 0);
  return { beta, r2: ssTot > 0 ? 1 - ssRes / ssTot : 1, fitted, resid };
}

// ---------------------------------------------------------------------------
// multiple regression — housing-style data with 3 features
// ---------------------------------------------------------------------------

export interface MultipleRegressionData {
  X: number[][];
  y: number[];
  names: string[];
  n: number;
}

/** A small, honest housing-style dataset: price vs size, bedrooms, age.
 *  Effects are additive + a little noise; reproducible. */
export function housingData(seed = 7): MultipleRegressionData {
  const rand = mulberry32(seed);
  const names = ["size (m²)", "bedrooms", "age (years)"];
  const X: number[][] = [];
  const y: number[] = [];
  for (let i = 0; i < 60; i++) {
    const size = 40 + rand() * 120;
    const beds = 1 + Math.floor(rand() * 4);
    const age = Math.floor(rand() * 60);
    const price = 25 * size + 180 * beds - 9 * age + 40 + (rand() - 0.5) * 90;
    X.push([size, beds, age]);
    y.push(price);
  }
  return { X, y, names, n: 60 };
}

export interface MultipleFit {
  beta: number[];
  r2: number;
  r2Adj: number;
  /** slope per 1-SD of each feature (comparable effect sizes) */
  stdBeta: number[];
  fitted: number[];
  resid: number[];
  names: string[];
}

export function fitMultiple(data: MultipleRegressionData): MultipleFit {
  const n = data.n;
  const p = data.names.length;
  const means = data.names.map((_, j) => data.X.reduce((s, r) => s + r[j], 0) / n);
  const sds = data.names.map((_, j) => Math.sqrt(data.X.reduce((s, r) => s + (r[j] - means[j]) ** 2, 0) / (n - 1)));
  const yMean = data.y.reduce((s, v) => s + v, 0) / n;
  const Xd = data.X.map((r) => [1, ...r]);
  const { beta, r2, fitted, resid } = ols(Xd, data.y);
  const ySd = sd(data.y, yMean);
  const stdBeta = data.names.map((_, j) => (beta[j + 1] * sds[j]) / (ySd || 1));
  return { beta, r2, r2Adj: 1 - ((1 - r2) * (n - 1)) / (n - p - 1), stdBeta, fitted, resid, names: data.names };
}

function sd(vals: number[], mean: number): number {
  return Math.sqrt(vals.reduce((s, v) => s + (v - mean) ** 2, 0) / (vals.length - 1));
}

// ---------------------------------------------------------------------------
// polynomial regression
// ---------------------------------------------------------------------------

/** Fit y = Σ β_k x^k (degree d, with intercept) via OLS on the Vandermonde
 *  design. */
export function fitPolynomial(
  x: number[],
  y: number[],
  degree: number,
): { beta: number[]; fitted: number[]; rss: number; r2: number } {
  const X = x.map((v) => {
    const row = [1];
    for (let k = 1; k <= degree; k++) row.push(v ** k);
    return row;
  });
  const { beta, fitted, r2, resid } = ols(X, y);
  return { beta, fitted, rss: resid.reduce((s, v) => s + v * v, 0), r2 };
}

export function polyPredict(beta: number[], v: number): number {
  let s = 0;
  for (let k = 0; k < beta.length; k++) s += beta[k] * v ** k;
  return s;
}

/** Train/test RMSE for one degree — real overfitting, not a story. */
export function polynomialTrainTest(
  x: number[],
  y: number[],
  degree: number,
  trainIdx: number[],
  testIdx: number[],
): { trainRmse: number; testRmse: number } {
  const { beta } = fitPolynomial(
    trainIdx.map((i) => x[i]),
    trainIdx.map((i) => y[i]),
    degree,
  );
  const rmse = (idx: number[]) => Math.sqrt(idx.reduce((s, i) => s + (y[i] - polyPredict(beta, x[i])) ** 2, 0) / idx.length);
  return { trainRmse: rmse(trainIdx), testRmse: rmse(testIdx) };
}

/** Deterministic split (even/odd indices — honest and stable for teaching). */
export function evenOddSplit(n: number): { train: number[]; test: number[] } {
  const train: number[] = [];
  const test: number[] = [];
  for (let i = 0; i < n; i++) (i % 2 === 0 ? train : test).push(i);
  return { train, test };
}

// ---------------------------------------------------------------------------
// linear SVM (subgradient descent on the soft-margin hinge)
// ---------------------------------------------------------------------------

export interface SvmFit {
  w1: number;
  w2: number;
  b: number;
  /** indices of points on or inside the margin (hinge ≥ 1 ⇒ support vectors) */
  supportIdx: number[];
  /** fraction inside the margin */
  marginFraction: number;
  objective: number;
}

/** Minimise λ/2‖w‖² + (1/n)Σ max(0, 1 − y(w·x+b)) by stochastic subgradient
 *  descent (Pegasos-style, fixed lr so the learning-rate control is real). */
export function fitSvmLinear(
  pts: { x: number; y: number; label: number }[],
  lr = 0.02,
  epochs = 300,
  lambda = 0.01,
  seed = 3,
): SvmFit {
  const rand = mulberry32(seed);
  let w1 = 0.5,
    w2 = 0.5,
    b = 0;
  const n = pts.length;
  for (let e = 0; e < epochs; e++) {
    for (let s = 0; s < n; s++) {
      const p = pts[Math.floor(rand() * n)];
      const t = p.label; // ±1
      const margin = t * (w1 * p.x + w2 * p.y + b);
      if (margin < 1) {
        w1 -= lr * (lambda * w1 - t * p.x);
        w2 -= lr * (lambda * w2 - t * p.y);
        b -= lr * -t;
      } else {
        w1 -= lr * lambda * w1;
        w2 -= lr * lambda * w2;
      }
    }
  }
  const supportIdx = pts
    .map((p, i) => ({ i, m: p.label * (w1 * p.x + w2 * p.y + b) }))
    .filter((d) => d.m <= 1 + 1e-9)
    .map((d) => d.i);
  const objective =
    (lambda / 2) * (w1 * w1 + w2 * w2) +
    pts.reduce((s, p) => s + Math.max(0, 1 - p.label * (w1 * p.x + w2 * p.y + b)), 0) / n;
  return { w1, w2, b, supportIdx, marginFraction: supportIdx.length / n, objective };
}

// ---------------------------------------------------------------------------
// logistic regression with a training trace (for the "watch it learn" demo)
// ---------------------------------------------------------------------------

export interface LogisticTraceFit {
  w1: number;
  w2: number;
  b: number;
  /** mean BCE loss per epoch */
  lossTrace: number[];
  /** training accuracy per epoch */
  accTrace: number[];
}

const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));

export function fitLogisticTraced(
  pts: { x: number; y: number; label: 0 | 1 }[],
  lr = 0.15,
  epochs = 60,
  seed = 4,
): LogisticTraceFit {
  const rand = mulberry32(seed);
  let w1 = 0,
    w2 = 0,
    b = 0;
  const lossTrace: number[] = [];
  const accTrace: number[] = [];
  const n = pts.length;
  // a fixed random visiting order, reshuffled each epoch (inputs never mutated)
  const order = Array.from({ length: n }, (_, i) => i);
  for (let e = 0; e < epochs; e++) {
    for (let i = n - 1; i > 0; i--) {
      const k = Math.floor(rand() * (i + 1));
      [order[i], order[k]] = [order[k], order[i]];
    }
    for (const idx of order) {
      const p = pts[idx];
      const err = sigmoid(w1 * p.x + w2 * p.y + b) - p.label;
      w1 -= lr * err * p.x;
      w2 -= lr * err * p.y;
      b -= lr * err;
    }
    let loss = 0,
      ok = 0;
    for (const p of pts) {
      const p1 = sigmoid(w1 * p.x + w2 * p.y + b);
      loss += -(p.label * Math.log(Math.max(1e-9, p1)) + (1 - p.label) * Math.log(Math.max(1e-9, 1 - p1)));
      if ((p1 >= 0.5 ? 1 : 0) === p.label) ok++;
    }
    lossTrace.push(loss / n);
    accTrace.push(ok / n);
  }
  return { w1, w2, b, lossTrace, accTrace };
}

export interface KernelFit {
  alpha: number[];
  pts: { x: number; y: number; label: number }[];
  gamma: number;
  lambda: number;
}

const rbf = (a: { x: number; y: number }, b: { x: number; y: number }, gamma: number) =>
  Math.exp(-gamma * ((a.x - b.x) ** 2 + (a.y - b.y) ** 2));

/** Least-squares SVM (kernel ridge classifier): solve (K + λI) α = y exactly.
 *  A legitimate, textbook SVM variant — labelled honestly in the UI. */
export function fitKernelSvm(
  pts: { x: number; y: number; label: number }[],
  gamma = 1.5,
  lambda = 0.05,
): KernelFit {
  const n = pts.length;
  const K: number[][] = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => rbf(pts[i], pts[j], gamma)),
  );
  for (let i = 0; i < n; i++) K[i][i] += lambda;
  const alpha = solveLin(K, pts.map((p) => p.label));
  return { alpha, pts, gamma, lambda };
}

export function kernelPredict(fit: KernelFit, x: number, y: number): number {
  let s = 0;
  for (let i = 0; i < fit.pts.length; i++) s += fit.alpha[i] * rbf(fit.pts[i], { x, y }, fit.gamma);
  return s; // sign = class, |value| ≈ confidence
}

// ---------------------------------------------------------------------------
// random forest — bootstrap-aggregated CART trees
// ---------------------------------------------------------------------------

export interface ForestFit {
  roots: TreeNode[];
  /** out-of-bag accuracy (trees vote on rows they never saw) */
  oobAccuracy: number;
  /** mean of per-tree impurity importance shares, renormalised */
  importance: number[];
  nTrees: number;
  oobVoted: number;
}

function cartPredict(node: TreeNode, row: number[]): number {
  let cur = node;
  while (!cur.isLeaf) {
    const v = row[cur.feature!];
    cur = v <= cur.threshold! ? cur.left! : cur.right!;
  }
  return cur.prediction!;
}

/** Bag nTrees depth-limited CART trees; evaluate honestly out-of-bag. */
export function fitForest(
  X: number[][],
  y: number[],
  featureNames: string[],
  nTrees: number,
  maxDepth: number,
  seed = 11,
): ForestFit {
  const rand = mulberry32(seed);
  const n = X.length;
  const roots: TreeNode[] = [];
  const importanceSums = new Array<number>(X[0].length).fill(0);
  const votes = Array.from({ length: n }, () => new Map<number, number>());
  const bagCount = new Array<number>(n).fill(0);
  for (let t = 0; t < nTrees; t++) {
    const idx: number[] = [];
    for (let i = 0; i < n; i++) idx.push(Math.floor(rand() * n));
    const inBag = new Set(idx);
    idx.forEach((i) => (bagCount[i] += 1));
    const fit = fitCart(
      idx.map((i) => X[i]),
      idx.map((i) => y[i]),
      maxDepth,
      featureNames,
    );
    roots.push(fit.root);
    const impSum = fit.importances.reduce((s, v) => s + v, 0) || 1;
    fit.importances.forEach((v, j) => (importanceSums[j] += v / impSum));
    for (let i = 0; i < n; i++) {
      if (!inBag.has(i)) {
        const p = cartPredict(fit.root, X[i]);
        votes[i].set(p, (votes[i].get(p) ?? 0) + 1);
      }
    }
  }
  let ok = 0,
    total = 0;
  for (let i = 0; i < n; i++) {
    if (votes[i].size === 0) continue; // row landed in every bag
    total++;
    let bestCount = -1,
      bestLabel = 0;
    votes[i].forEach((count, label) => {
      if (count > bestCount) {
        bestCount = count;
        bestLabel = label;
      }
    });
    if (bestLabel === y[i]) ok++;
  }
  const importance = importanceSums.map((v) => v / Math.max(1, nTrees));
  const sum = importance.reduce((s, v) => s + v, 0) || 1;
  return {
    roots,
    oobAccuracy: total > 0 ? ok / total : 0,
    importance: importance.map((v) => v / sum),
    nTrees,
    oobVoted: total,
  };
}

/** Majority vote of the forest for one row. */
export function forestVote(fit: ForestFit, row: number[]): { label: number; share: number } {
  const tally = new Map<number, number>();
  for (const root of fit.roots) {
    const p = cartPredict(root, row);
    tally.set(p, (tally.get(p) ?? 0) + 1);
  }
  let bestCount = -1,
    bestLabel = 0;
  tally.forEach((count, label) => {
    if (count > bestCount) {
      bestCount = count;
      bestLabel = label;
    }
  });
  return { label: bestLabel, share: bestCount / fit.roots.length };
}

// ---------------------------------------------------------------------------
// RNG (same generator family as skengine — reproducible data)
// ---------------------------------------------------------------------------

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
