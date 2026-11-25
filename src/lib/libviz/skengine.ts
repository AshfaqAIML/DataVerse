/**
 * skengine.ts — the Library Studio's scikit-learn semantics engine.
 *
 * Real model mathematics, computed live from real generated data:
 *   · train_test_split with seeded Fisher–Yates shuffle (± stratification)
 *   · ordinary least squares (closed form) with R²
 *   · logistic regression trained by real batch gradient descent
 *     (one-vs-rest for multiclass), with the loss history
 *   · k-nearest-neighbour prediction
 *   · k-means with full Lloyd-iteration traces
 *   · PCA via covariance + Jacobi eigendecomposition
 *   · a depth-limited CART decision tree with gini splits and
 *     impurity-based feature importances
 *   · confusion matrices + precision/recall/F1, learning curves and
 *     k-fold validation curves — each point a genuine fitted model
 *
 * Nothing here is pre-baked: change a slider and every number on screen is
 * recomputed. The Python panels re-run the same fit in real scikit-learn
 * via Pyodide for cross-checking.
 */

// ---------------------------------------------------------------------------
// RNG (mulberry32 — deterministic datasets)
// ---------------------------------------------------------------------------

export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const gauss = (rng: () => number): number => {
  const u = Math.max(rng(), 1e-12);
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};

export interface Pt {
  x: number;
  y: number;
  label: number;
}

// ---------------------------------------------------------------------------
// dataset generators
// ---------------------------------------------------------------------------

/** Linear data with Gaussian noise — like make_regression (1 feature). */
export function makeRegression(n: number, noise: number, seed: number): { x: number[]; y: number[] } {
  const rng = seeded(seed);
  const x: number[] = [];
  const y: number[] = [];
  for (let i = 0; i < n; i++) {
    const xi = rng() * 10;
    x.push(Number(xi.toFixed(2)));
    y.push(Number((0.8 * xi + 2 + noise * gauss(rng)).toFixed(3)));
  }
  return { x, y };
}

/** Two interleaved half-circles — like sklearn.make_moons. */
export function makeMoons(n: number, noise: number, seed: number): Pt[] {
  const rng = seeded(seed);
  const pts: Pt[] = [];
  const half = Math.floor(n / 2);
  for (let i = 0; i < half; i++) {
    const t = (Math.PI * i) / half;
    pts.push({ x: Number((Math.cos(t) + gauss(rng) * noise).toFixed(3)), y: Number((Math.sin(t) - 0.25 + gauss(rng) * noise).toFixed(3)), label: 0 });
  }
  for (let i = 0; i < n - half; i++) {
    const t = (Math.PI * i) / (n - half);
    pts.push({ x: Number((1 - Math.cos(t) + gauss(rng) * noise).toFixed(3)), y: Number((0.25 - Math.sin(t) + gauss(rng) * noise).toFixed(3)), label: 1 });
  }
  return pts;
}

/** Gaussian blobs — like make_blobs. */
export function makeBlobs(nPer: number, k: number, spread: number, seed: number): Pt[] {
  const rng = seeded(seed);
  const centers: Array<[number, number]> = [];
  const cx = 2.2;
  for (let i = 0; i < k; i++) {
    const ang = (2 * Math.PI * i) / k + 0.6;
    centers.push([cx * Math.cos(ang), cx * Math.sin(ang)]);
  }
  const pts: Pt[] = [];
  for (let c = 0; c < k; c++) {
    for (let i = 0; i < nPer; i++) {
      pts.push({
        x: Number((centers[c][0] + spread * gauss(rng)).toFixed(3)),
        y: Number((centers[c][1] + spread * gauss(rng)).toFixed(3)),
        label: c,
      });
    }
  }
  return pts;
}

/**
 * A tabular classification set with informative + noise features, for the
 * feature-importance demo: only the first two features carry signal.
 */
export function makeTabular(n: number, seed: number): { X: number[][]; y: number[]; names: string[] } {
  const rng = seeded(seed);
  const X: number[][] = [];
  const y: number[] = [];
  for (let i = 0; i < n; i++) {
    const x1 = rng() * 10;
    const x2 = rng() * 10;
    const row = [Number(x1.toFixed(2)), Number(x2.toFixed(2)), rng() * 10, rng() * 10, rng() * 10, rng() * 10].map((v) => Number(v.toFixed(2)));
    X.push(row);
    // signal: class 1 when the two informative features sum high
    y.push(x1 + 0.7 * x2 > 8.5 ? 1 : 0);
  }
  return { X, y, names: ["length_mm", "mass_g", "shade", "humidity", "code", "minute"] };
}

// ---------------------------------------------------------------------------
// train / test split
// ---------------------------------------------------------------------------

export interface SplitResult {
  trainIdx: number[];
  testIdx: number[];
  train: Pt[];
  test: Pt[];
}

export function trainTestSplit(pts: Pt[], testSize: number, seed: number, stratify: boolean): SplitResult {
  const rng = seeded(seed);
  // Fisher–Yates on a copy of the indices
  const idx = pts.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  let trainIdx: number[] = [];
  let testIdx: number[] = [];
  if (stratify) {
    const classes = [...new Set(pts.map((p) => p.label))].sort();
    for (const c of classes) {
      const ofClass = idx.filter((i) => pts[i].label === c);
      const nTest = Math.round(ofClass.length * testSize);
      testIdx.push(...ofClass.slice(0, nTest));
      trainIdx.push(...ofClass.slice(nTest));
    }
  } else {
    const nTest = Math.round(idx.length * testSize);
    testIdx = idx.slice(0, nTest);
    trainIdx = idx.slice(nTest);
  }
  trainIdx.sort((a, b) => a - b);
  testIdx.sort((a, b) => a - b);
  return { trainIdx, testIdx, train: trainIdx.map((i) => pts[i]), test: testIdx.map((i) => pts[i]) };
}

// ---------------------------------------------------------------------------
// ordinary least squares
// ---------------------------------------------------------------------------

export interface OlsFit {
  slope: number;
  intercept: number;
  r2: number;
  predictions: number[];
  residuals: number[];
}

export function fitOLS(x: number[], y: number[], trainIdx?: number[]): OlsFit {
  const use = trainIdx ?? x.map((_, i) => i);
  const xs = use.map((i) => x[i]);
  const ys = use.map((i) => y[i]);
  const mx = xs.reduce((p, c) => p + c, 0) / xs.length;
  const my = ys.reduce((p, c) => p + c, 0) / ys.length;
  let num = 0;
  let den = 0;
  for (let i = 0; i < xs.length; i++) {
    num += (xs[i] - mx) * (ys[i] - my);
    den += (xs[i] - mx) * (xs[i] - mx);
  }
  const slope = den === 0 ? 0 : num / den;
  const intercept = my - slope * mx;
  const predictions = x.map((xi) => intercept + slope * xi);
  const residuals = y.map((yi, i) => yi - predictions[i]);
  // R² over all points (or train points when a split is given)
  const evalIdx = trainIdx ?? x.map((_, i) => i);
  const yEval = evalIdx.map((i) => y[i]);
  const pEval = evalIdx.map((i) => predictions[i]);
  const mean = yEval.reduce((p, c) => p + c, 0) / yEval.length;
  const ssRes = yEval.reduce((p, _, i) => p + (yEval[i] - pEval[i]) ** 2, 0);
  const ssTot = yEval.reduce((p, c) => p + (c - mean) ** 2, 0);
  const r2 = ssTot === 0 ? 1 : 1 - ssRes / ssTot;
  return { slope, intercept, r2, predictions, residuals };
}

// ---------------------------------------------------------------------------
// logistic regression (real batch gradient descent)
// ---------------------------------------------------------------------------

export interface LogisticFit {
  w1: number;
  w2: number;
  b: number;
  history: Array<{ epoch: number; loss: number; acc: number }>;
  accuracy: number;
  epochs: number;
}

const sigmoid = (z: number): number => 1 / (1 + Math.exp(-z));

export function fitLogistic(pts: Pt[], lr = 0.1, epochs = 200): LogisticFit {
  let w1 = 0;
  let w2 = 0;
  let b = 0;
  const history: LogisticFit["history"] = [];
  const m = pts.length;
  for (let e = 0; e <= epochs; e++) {
    // loss + accuracy bookkeeping
    let loss = 0;
    let correct = 0;
    for (const p of pts) {
      const prob = sigmoid(w1 * p.x + w2 * p.y + b);
      const y = p.label;
      loss += -(y * Math.log(Math.max(prob, 1e-12)) + (1 - y) * Math.log(Math.max(1 - prob, 1e-12)));
      correct += (prob >= 0.5 ? 1 : 0) === y ? 1 : 0;
    }
    history.push({ epoch: e, loss: loss / m, acc: correct / m });
    if (e === epochs) break;
    // one gradient-descent step
    let g1 = 0;
    let g2 = 0;
    let gb = 0;
    for (const p of pts) {
      const err = sigmoid(w1 * p.x + w2 * p.y + b) - p.label;
      g1 += err * p.x;
      g2 += err * p.y;
      gb += err;
    }
    w1 -= (lr / m) * g1;
    w2 -= (lr / m) * g2;
    b -= (lr / m) * gb;
  }
  const accuracy = history[history.length - 1].acc;
  return { w1, w2, b, history, accuracy, epochs };
}

/** One-vs-rest multiclass logistic — one binary model per class. */
export interface OvrModel {
  classes: number[];
  models: Array<{ w1: number; w2: number; b: number }>;
}

export function fitOvrLogistic(pts: Pt[], lr = 0.1, epochs = 300): OvrModel {
  const classes = [...new Set(pts.map((p) => p.label))].sort();
  const models = classes.map((c) => {
    const oneVrest = pts.map((p) => ({ ...p, label: p.label === c ? 1 : 0 }));
    const f = fitLogistic(oneVrest, lr, epochs);
    return { w1: f.w1, w2: f.w2, b: f.b };
  });
  return { classes, models };
}

export function predictOvr(model: OvrModel, x: number, y: number): number {
  let best = 0;
  let bestScore = -Infinity;
  model.models.forEach((m, i) => {
    const s = m.w1 * x + m.w2 * y + m.b;
    if (s > bestScore) {
      bestScore = s;
      best = i;
    }
  });
  return model.classes[best];
}

// ---------------------------------------------------------------------------
// k-nearest neighbours
// ---------------------------------------------------------------------------

export function knnPredict(train: Pt[], k: number, x: number, y: number): number {
  const dists = train.map((p) => ({ p, d: (p.x - x) ** 2 + (p.y - y) ** 2 }));
  dists.sort((a, b) => a.d - b.d);
  const top = dists.slice(0, Math.min(k, dists.length));
  const votes = new Map<number, number>();
  for (const t of top) votes.set(t.p.label, (votes.get(t.p.label) ?? 0) + 1);
  let bestLabel = top[0]?.p.label ?? 0;
  let bestVotes = -1;
  for (const [label, count] of votes) {
    if (count > bestVotes) {
      bestVotes = count;
      bestLabel = label;
    }
  }
  return bestLabel;
}

export function knnAccuracy(train: Pt[], test: Pt[], k: number): number {
  if (!test.length) return NaN;
  let ok = 0;
  for (const p of test) ok += knnPredict(train, k, p.x, p.y) === p.label ? 1 : 0;
  return ok / test.length;
}

// ---------------------------------------------------------------------------
// k-means with a Lloyd trace
// ---------------------------------------------------------------------------

export interface KmeansIteration {
  step: "assign" | "update";
  iter: number;
  centroids: Array<{ x: number; y: number }>;
  assignments: number[];
  inertia: number;
  shift: number; // total centroid movement in the update step
}

export interface KmeansTrace {
  iters: KmeansIteration[];
  final: { centroids: Array<{ x: number; y: number }>; assignments: number[]; inertia: number };
  convergedAt: number;
}

export function kmeansTrace(pts: Pt[], k: number, seed: number, maxIter = 12): KmeansTrace {
  const rng = seeded(seed);
  // init: k distinct data points (like sklearn's random_state init)
  const pool = pts.map((p) => ({ x: p.x, y: p.y }));
  const centroids: Array<{ x: number; y: number }> = [];
  const picked = new Set<number>();
  while (centroids.length < k && picked.size < pool.length) {
    const i = Math.floor(rng() * pool.length);
    if (!picked.has(i)) {
      picked.add(i);
      centroids.push({ ...pool[i] });
    }
  }
  const iters: KmeansIteration[] = [];
  let assignments = pool.map(() => 0);
  let inertia = 0;
  let convergedAt = -1;
  for (let iter = 1; iter <= maxIter; iter++) {
    // assign step
    assignments = pool.map((p) => {
      let best = 0;
      let bestD = Infinity;
      centroids.forEach((c, ci) => {
        const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
        if (d < bestD) {
          bestD = d;
          best = ci;
        }
      });
      return best;
    });
    inertia = pool.reduce((acc, p, i) => acc + (p.x - centroids[assignments[i]].x) ** 2 + (p.y - centroids[assignments[i]].y) ** 2, 0);
    iters.push({ step: "assign", iter, centroids: centroids.map((c) => ({ ...c })), assignments: [...assignments], inertia, shift: 0 });
    // update step
    let shift = 0;
    const next = centroids.map((c, ci) => {
      const members = pool.filter((_, i) => assignments[i] === ci);
      if (!members.length) return { ...c };
      const nx = members.reduce((p, m) => p + m.x, 0) / members.length;
      const ny = members.reduce((p, m) => p + m.y, 0) / members.length;
      shift += Math.hypot(nx - c.x, ny - c.y);
      return { x: nx, y: ny };
    });
    // apply
    next.forEach((c, ci) => {
      shift += 0; // already accumulated
      centroids[ci] = { ...c };
    });
    iters.push({ step: "update", iter, centroids: centroids.map((c) => ({ ...c })), assignments: [...assignments], inertia, shift });
    if (shift < 1e-9) {
      convergedAt = iters.length - 1;
      break;
    }
  }
  return { iters, final: { centroids, assignments, inertia }, convergedAt };
}

// ---------------------------------------------------------------------------
// PCA (covariance + Jacobi eigendecomposition)
// ---------------------------------------------------------------------------

export function jacobiEigen(Ain: number[][]): { values: number[]; vectors: number[][] } {
  const n = Ain.length;
  const A = Ain.map((r) => [...r]);
  const V: number[][] = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  for (let sweep = 0; sweep < 100; sweep++) {
    let off = 0;
    for (let p = 0; p < n - 1; p++) for (let q = p + 1; q < n; q++) off += A[p][q] * A[p][q];
    if (off < 1e-22) break;
    for (let p = 0; p < n - 1; p++) {
      for (let q = p + 1; q < n; q++) {
        if (Math.abs(A[p][q]) < 1e-15) continue;
        const app = A[p][p];
        const aqq = A[q][q];
        const apq = A[p][q];
        const theta = (aqq - app) / (2 * apq);
        const t = (theta >= 0 ? 1 : -1) / (Math.abs(theta) + Math.sqrt(theta * theta + 1));
        const c = 1 / Math.sqrt(t * t + 1);
        const s = t * c;
        for (let kk = 0; kk < n; kk++) {
          const akp = A[kk][p];
          const akq = A[kk][q];
          A[kk][p] = c * akp - s * akq;
          A[kk][q] = s * akp + c * akq;
        }
        for (let kk = 0; kk < n; kk++) {
          const apk = A[p][kk];
          const aqk = A[q][kk];
          A[p][kk] = c * apk - s * aqk;
          A[q][kk] = s * apk + c * aqk;
        }
        for (let kk = 0; kk < n; kk++) {
          const vkp = V[kk][p];
          const vkq = V[kk][q];
          V[kk][p] = c * vkp - s * vkq;
          V[kk][q] = s * vkp + c * vkq;
        }
      }
    }
  }
  const values = A.map((r, i) => r[i]);
  const vectors = values.map((_, j) => V.map((row) => row[j])); // column j
  return { values, vectors };
}

export interface PcaTrace {
  mean: number[];
  cov: number[][];
  eigvals: number[]; // sorted desc
  eigvecs: number[][]; // matching columns (unit length)
  explained: number[]; // ratio per component
  projected: number[][]; // rows in PC space (all components)
  loadings: number[][]; // feature × component (eigvec * sqrt(λ))
  featureNames: string[];
}

/** X: rows × features. */
export function pca(X: number[][], featureNames: string[]): PcaTrace {
  const n = X.length;
  const d = X[0].length;
  const mean = Array.from({ length: d }, (_, j) => X.reduce((p, r) => p + r[j], 0) / n);
  const C = X.map((r) => r.map((v, j) => v - mean[j]));
  const cov: number[][] = Array.from({ length: d }, () => new Array(d).fill(0));
  for (let i = 0; i < d; i++) {
    for (let j = 0; j < d; j++) {
      let s = 0;
      for (let r = 0; r < n; r++) s += C[r][i] * C[r][j];
      cov[i][j] = s / (n - 1);
    }
  }
  const { values, vectors } = jacobiEigen(cov);
  const order = values.map((v, i) => [v, i] as [number, number]).sort((a, b) => b[0] - a[0]);
  const eigvals = order.map(([v]) => v);
  const eigvecs = order.map(([, i]) => vectors[i]);
  const total = eigvals.reduce((p, c) => p + Math.max(c, 0), 0) || 1;
  const explained = eigvals.map((v) => Math.max(v, 0) / total);
  const projected = C.map((row) => eigvecs.map((vec) => row.reduce((p, v, j) => p + v * vec[j], 0)));
  const loadings = eigvecs.map((vec, ci) => vec.map((v) => v * Math.sqrt(Math.max(eigvals[ci], 0))));
  return { mean, cov, eigvals, eigvecs, explained, projected, loadings, featureNames };
}

/** 2-D / 3-D correlated data for PCA demos. */
export function makeCorrelated3d(n: number, seed: number, rho1 = 0.85, rho2 = 0.35): number[][] {
  const rng = seeded(seed);
  const X: number[][] = [];
  for (let i = 0; i < n; i++) {
    const z = gauss(rng);
    const x = 3 + 2 * z;
    const y = 2 + 1.4 * z + 1.1 * gauss(rng);
    const w = 1 + 1.2 * z * rho1 + 1.8 * gauss(rng) * (1 - rho2);
    X.push([Number(x.toFixed(3)), Number(y.toFixed(3)), Number(w.toFixed(3))]);
  }
  return X;
}

// ---------------------------------------------------------------------------
// confusion matrix + metrics
// ---------------------------------------------------------------------------

export interface ConfusionResult {
  classes: number[];
  matrix: number[][]; // [true][pred]
  accuracy: number;
  perClass: Array<{ cls: number; precision: number; recall: number; f1: number; support: number }>;
}

export function confusionOf(yTrue: number[], yPred: number[], classes?: number[]): ConfusionResult {
  const cls = classes ?? [...new Set([...yTrue, ...yPred])].sort();
  const map = new Map(cls.map((c, i) => [c, i]));
  const matrix = cls.map(() => cls.map(() => 0));
  yTrue.forEach((t, i) => {
    matrix[map.get(t)!][map.get(yPred[i])!] += 1;
  });
  const total = yTrue.length;
  const correct = matrix.reduce((p, row, i) => p + row[i], 0);
  const perClass = cls.map((c, i) => {
    const tp = matrix[i][i];
    const fp = matrix.reduce((p, row, ri) => p + (ri === i ? 0 : row[i]), 0);
    const fn = matrix[i].reduce((p, v, ci) => p + (ci === i ? 0 : v), 0);
    const support = matrix[i].reduce((p, v) => p + v, 0);
    const precision = tp + fp === 0 ? NaN : tp / (tp + fp);
    const recall = tp + fn === 0 ? NaN : tp / (tp + fn);
    const f1 = precision + recall === 0 || Number.isNaN(precision) || Number.isNaN(recall) ? NaN : (2 * precision * recall) / (precision + recall);
    return { cls: c, precision, recall, f1, support };
  });
  return { classes: cls, matrix, accuracy: total ? correct / total : NaN, perClass };
}

/**
 * Confusion of a binary classifier over a score threshold — the demo lets
 * students watch precision/recall trade off as the threshold moves.
 */
export function thresholdConfusion(pts: Pt[], model: { w1: number; w2: number; b: number }, threshold: number): ConfusionResult {
  const yPred = pts.map((p) => (sigmoid(model.w1 * p.x + model.w2 * p.y + model.b) >= threshold ? 1 : 0));
  return confusionOf(pts.map((p) => p.label), yPred, [0, 1]);
}

// ---------------------------------------------------------------------------
// CART decision tree (gini, depth-limited) + impurity importances
// ---------------------------------------------------------------------------

export interface TreeNode {
  depth: number;
  n: number;
  gini: number;
  isLeaf: boolean;
  prediction?: number;
  feature?: number;
  threshold?: number;
  left?: TreeNode;
  right?: TreeNode;
  samples: number[]; // class counts
}

export interface TreeFit {
  root: TreeNode;
  importances: number[];
  nNodes: number;
  maxDepthReached: number;
  accuracy: number;
}

const giniOf = (counts: number[], n: number): number => {
  if (n === 0) return 0;
  return 1 - counts.reduce((p, c) => p + (c / n) ** 2, 0);
};

export function fitCart(X: number[][], y: number[], maxDepth: number, featureNames: string[]): TreeFit {
  const nFeatures = X[0].length;
  const classes = [...new Set(y)].sort();
  const importances = new Array(nFeatures).fill(0);
  let nNodes = 0;
  let maxDepthReached = 0;

  const countsOf = (idx: number[]): number[] => classes.map((c) => idx.filter((i) => y[i] === c).length);

  const build = (idx: number[], depth: number): TreeNode => {
    nNodes += 1;
    maxDepthReached = Math.max(maxDepthReached, depth);
    const n = idx.length;
    const counts = countsOf(idx);
    const gini = giniOf(counts, n);
    const majority = counts.indexOf(Math.max(...counts));
    if (depth >= maxDepth || gini === 0 || n < 2) {
      return { depth, n, gini, isLeaf: true, prediction: classes[majority], samples: counts };
    }
    // best split over all features × candidate thresholds
    let best: { feature: number; threshold: number; gain: number; left: number[]; right: number[] } | null = null;
    for (let f = 0; f < nFeatures; f++) {
      const vals = [...new Set(idx.map((i) => X[i][f]))].sort((a, b) => a - b);
      for (let vi = 0; vi < vals.length - 1; vi++) {
        const threshold = (vals[vi] + vals[vi + 1]) / 2;
        const left = idx.filter((i) => X[i][f] <= threshold);
        const right = idx.filter((i) => X[i][f] > threshold);
        if (!left.length || !right.length) continue;
        const gL = giniOf(countsOf(left), left.length);
        const gR = giniOf(countsOf(right), right.length);
        const gain = gini - (left.length / n) * gL - (right.length / n) * gR;
        if (!best || gain > best.gain + 1e-12) best = { feature: f, threshold, gain, left, right };
      }
    }
    if (!best || best.gain <= 0) {
      return { depth, n, gini, isLeaf: true, prediction: classes[majority], samples: counts };
    }
    // sklearn-style impurity importance: weighted gain at this node
    importances[best.feature] += (n / X.length) * best.gain;
    const node: TreeNode = {
      depth,
      n,
      gini,
      isLeaf: false,
      feature: best.feature,
      threshold: Number(best.threshold.toFixed(3)),
      samples: counts,
    };
    node.left = build(best.left, depth + 1);
    node.right = build(best.right, depth + 1);
    return node;
  };

  const root = build(X.map((_, i) => i), 0);
  const sum = importances.reduce((p, c) => p + c, 0);
  const norm = sum > 0 ? importances.map((v) => v / sum) : importances.map(() => 0);
  // training accuracy
  const predictRow = (row: number[], node: TreeNode): number => {
    while (!node.isLeaf) node = row[node.feature!] <= node.threshold! ? node.left! : node.right!;
    return node.prediction!;
  };
  let ok = 0;
  X.forEach((row, i) => (ok += predictRow(row, root) === y[i] ? 1 : 0));
  return { root, importances: norm, nNodes, maxDepthReached, accuracy: ok / X.length };
}

/** Indented text tree — the same thing sklearn's plot_tree draws. */
export function treeToText(node: TreeNode, featureNames: string[], classNames: string[], prefix = ""): string[] {
  const lines: string[] = [];
  const gini = node.gini.toFixed(3);
  const dist = node.samples.join("/");
  if (node.isLeaf) {
    lines.push(`${prefix}└─ class = ${classNames[node.prediction ?? 0]}  (gini ${gini}, n=${node.n} [${dist}])`);
  } else {
    lines.push(
      `${prefix}├─ if ${featureNames[node.feature!]} <= ${node.threshold} → left (gini ${gini}, n=${node.n} [${dist}])`,
    );
    lines.push(...treeToText(node.left!, featureNames, classNames, `${prefix}│  `));
    lines.push(...treeToText(node.right!, featureNames, classNames, `${prefix}│  `));
  }
  return lines;
}

// ---------------------------------------------------------------------------
// learning + validation curves (every point is a real fit)
// ---------------------------------------------------------------------------

export interface CurvePoint {
  size: number;
  trainMean: number;
  trainStd: number;
  valMean: number;
  valStd: number;
}

/**
 * Learning curve for OLS on makeRegression: a fixed validation set is
 * held out (30%), then models are fitted on growing prefixes of the
 * training pool; repeated across seeds → mean ± std bands.
 */
export function learningCurveOLS(
  n: number,
  noise: number,
  sizes: number[],
  seeds: number[],
): CurvePoint[] {
  const pts: CurvePoint[] = [];
  const r2 = (yTrue: number[], yPred: number[]): number => {
    if (!yTrue.length) return NaN;
    const m = yTrue.reduce((p, c) => p + c, 0) / yTrue.length;
    const ssRes = yTrue.reduce((p, _, i) => p + (yTrue[i] - yPred[i]) ** 2, 0);
    const ssTot = yTrue.reduce((p, c) => p + (c - m) ** 2, 0);
    return ssTot === 0 ? 1 : 1 - ssRes / ssTot;
  };
  for (const size of sizes) {
    const trainScores: number[] = [];
    const valScores: number[] = [];
    for (const seed of seeds) {
      const { x, y } = makeRegression(n, noise, seed);
      const rng = seeded(seed * 7 + 1);
      const idx = x.map((_, i) => i);
      for (let i = idx.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [idx[i], idx[j]] = [idx[j], idx[i]];
      }
      const pool = idx.slice(0, Math.max(2, Math.floor(idx.length * 0.7)));
      const valIdx = idx.slice(pool.length);
      const trainIdx = pool.slice(0, Math.min(size, pool.length));
      const fit = fitOLS(x, y, trainIdx);
      // train score: fit evaluated on its own training points
      trainScores.push(r2(trainIdx.map((i) => y[i]), trainIdx.map((i) => fit.predictions[i])));
      // validation score: the same fit on the untouched held-out points
      valScores.push(r2(valIdx.map((i) => y[i]), valIdx.map((i) => fit.predictions[i])));
    }
    const mean = (xs: number[]) => xs.reduce((p, c) => p + c, 0) / xs.length;
    const stdv = (xs: number[]) => Math.sqrt(xs.reduce((p, c) => p + (c - mean(xs)) ** 2, 0) / xs.length);
    pts.push({ size, trainMean: mean(trainScores), trainStd: stdv(trainScores), valMean: mean(valScores), valStd: stdv(valScores) });
  }
  return pts;
}

/**
 * Validation curve: kNN accuracy across k, with real 5-fold CV on moons.
 */
export function validationCurveKnn(
  kGrid: number[],
  n: number,
  noise: number,
  seed: number,
  folds = 5,
): { k: number; trainScore: number; valMean: number; valStd: number }[] {
  const pts = makeMoons(n, noise, seed);
  const rng = seeded(seed + 99);
  const idx = pts.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  const foldOf = idx.map((_, i) => i % folds);
  const results = kGrid.map((k) => {
    // train score: fit + score on everything
    const trainScore = knnAccuracy(pts, pts, k);
    // CV
    const scores: number[] = [];
    for (let f = 0; f < folds; f++) {
      const testIdx = idx.filter((_, i) => foldOf[i] === f);
      const trainIdx = idx.filter((_, i) => foldOf[i] !== f);
      scores.push(knnAccuracy(trainIdx.map((i) => pts[i]), testIdx.map((i) => pts[i]), k));
    }
    const mean = scores.reduce((p, c) => p + c, 0) / scores.length;
    const std = Math.sqrt(scores.reduce((p, c) => p + (c - mean) ** 2, 0) / scores.length);
    return { k, trainScore, valMean: mean, valStd: std };
  });
  return results;
}
