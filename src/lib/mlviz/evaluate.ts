/**
 * mlviz/evaluate.ts — model-evaluation engines for the ML Laboratory.
 *
 * Threshold sweeps computed from a genuinely fitted logistic model, ROC with
 * trapezoidal AUC, precision/recall/F1 versus threshold, McNemar-style
 * accuracy comparison, residuals from a real OLS fit, and permutation
 * importance measured by actually shuffling columns and re-scoring.
 */

import { mulberry32 } from "./supervised";
import { fitOLS } from "@/lib/libviz/skengine";

export interface ScoredPoint {
  x: number;
  y: number;
  label: 0 | 1;
  /** model score (post-sigmoid probability) */
  score: number;
}

export interface Confusion {
  tp: number;
  fp: number;
  tn: number;
  fn: number;
}

export function metricsOf(c: Confusion) {
  const accuracy = (c.tp + c.tn) / Math.max(1, c.tp + c.fp + c.tn + c.fn);
  const precision = c.tp / Math.max(1, c.tp + c.fp);
  const recall = c.tp / Math.max(1, c.tp + c.fn);
  const f1 = (2 * precision * recall) / Math.max(1e-9, precision + recall);
  const specificity = c.tn / Math.max(1, c.tn + c.fp);
  return { accuracy, precision, recall, f1, specificity };
}

export function confusionAt(points: ScoredPoint[], threshold: number): Confusion {
  let tp = 0,
    fp = 0,
    tn = 0,
    fn = 0;
  for (const p of points) {
    const pred = p.score >= threshold ? 1 : 0;
    if (p.label === 1 && pred === 1) tp++;
    else if (p.label === 0 && pred === 1) fp++;
    else if (p.label === 0 && pred === 0) tn++;
    else fn++;
  }
  return { tp, fp, tn, fn };
}

// ---------------------------------------------------------------------------
// a real logistic model producing honest scores
// ---------------------------------------------------------------------------

/** Fit 2-feature logistic regression by gradient descent (same maths as the
 *  supervised bench, kept local so the evaluation bench is self-contained). */
export function fitScores(pts: { x: number; y: number; label: 0 | 1 }[], lr = 0.15, epochs = 400, seed = 4): { w1: number; w2: number; b: number } {
  const rand = mulberry32(seed);
  let w1 = 0,
    w2 = 0,
    b = 0;
  const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));
  for (let e = 0; e < epochs; e++) {
    for (const p of pts) {
      const z = w1 * p.x + w2 * p.y + b;
      const err = sigmoid(z) - p.label;
      w1 -= lr * err * p.x;
      w2 -= lr * err * p.y;
      b -= lr * err;
    }
    // light shuffle so SGD order isn't pathological
    for (let i = pts.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [pts[i], pts[j]] = [pts[j], pts[i]];
    }
  }
  return { w1, w2, b };
}

export function scoreAll(pts: { x: number; y: number; label: 0 | 1 }[], model: { w1: number; w2: number; b: number }): ScoredPoint[] {
  const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));
  return pts.map((p) => ({ ...p, score: sigmoid(model.w1 * p.x + model.w2 * p.y + model.b) }));
}

/** Two overlapping gaussian classes (real overlap → interesting ROC). */
export function overlappingClasses(nPer = 60, separation = 1.6, seed = 9): { x: number; y: number; label: 0 | 1 }[] {
  const rand = mulberry32(seed);
  const gauss = () => {
    const u1 = Math.max(1e-9, rand());
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * rand());
  };
  const pts: { x: number; y: number; label: 0 | 1 }[] = [];
  for (let i = 0; i < nPer; i++) pts.push({ x: gauss() - separation / 2, y: gauss() * 0.8, label: 0 });
  for (let i = 0; i < nPer; i++) pts.push({ x: gauss() + separation / 2, y: gauss() * 0.8, label: 1 });
  return pts;
}

// ---------------------------------------------------------------------------
// ROC + AUC
// ---------------------------------------------------------------------------

export interface RocPoint {
  threshold: number;
  fpr: number;
  tpr: number;
}

export function rocCurve(points: ScoredPoint[], thresholds: number[]): { pts: RocPoint[]; auc: number } {
  const pts: RocPoint[] = thresholds.map((t) => {
    const c = confusionAt(points, t);
    const tpr = c.tp / Math.max(1, c.tp + c.fn);
    const fpr = c.fp / Math.max(1, c.fp + c.tn);
    return { threshold: t, fpr, tpr };
  });
  // sort by fpr ascending for a proper curve, anchored at (0,0)→(1,1)
  const sorted = [...pts].sort((a, b) => a.fpr - b.fpr || a.tpr - b.tpr);
  const anchored = [
    { threshold: 1.001, fpr: 0, tpr: 0 },
    ...sorted,
    { threshold: -0.001, fpr: 1, tpr: 1 },
  ];
  let auc = 0;
  for (let i = 1; i < anchored.length; i++) {
    const dx = anchored[i].fpr - anchored[i - 1].fpr;
    auc += ((anchored[i].tpr + anchored[i - 1].tpr) / 2) * dx;
  }
  return { pts: anchored, auc };
}

/** AUC by the rank statistic (Mann–Whitney U / (n₊n₋)) — exact, and a
 *  cross-check on the trapezoid above. */
export function aucMannWhitney(points: ScoredPoint[]): number {
  const pos = points.filter((p) => p.label === 1).map((p) => p.score);
  const neg = points.filter((p) => p.label === 0).map((p) => p.score);
  if (!pos.length || !neg.length) return 0.5;
  let wins = 0;
  for (const a of pos) for (const b of neg) wins += a > b ? 1 : a === b ? 0.5 : 0;
  return wins / (pos.length * neg.length);
}

/** Precision–recall curve across the same sweep. */
export interface PrPoint {
  threshold: number;
  precision: number;
  recall: number;
}

export function prCurve(points: ScoredPoint[], thresholds: number[]): PrPoint[] {
  return thresholds
    .map((t) => {
      const c = confusionAt(points, t);
      return { threshold: t, precision: c.tp / Math.max(1, c.tp + c.fp), recall: c.tp / Math.max(1, c.tp + c.fn) };
    })
    .sort((a, b) => a.recall - b.recall);
}

// ---------------------------------------------------------------------------
// residuals (real OLS fit)
// ---------------------------------------------------------------------------

export interface ResidualFit {
  slope: number;
  intercept: number;
  fitted: number[];
  resid: number[];
  r2: number;
  /** residual mean / sd, for the standardisation panel */
  residMean: number;
  residSd: number;
}

export function residualFit(x: number[], y: number[]): ResidualFit {
  const fit = fitOLS(x, y);
  const n = x.length;
  const mean = fit.residuals.reduce((s, v) => s + v, 0) / n;
  const sd = Math.sqrt(fit.residuals.reduce((s, v) => s + (v - mean) ** 2, 0) / (n - 1));
  return {
    slope: fit.slope,
    intercept: fit.intercept,
    fitted: fit.predictions,
    resid: fit.residuals,
    r2: fit.r2,
    residMean: mean,
    residSd: sd,
  };
}

// ---------------------------------------------------------------------------
// permutation importance — actually shuffle, actually re-score
// ---------------------------------------------------------------------------

export interface PermutationImportance {
  names: string[];
  drops: number[];
  baseline: number;
}

/** Accuracy drop when each feature column is shuffled (mean over repeats). */
export function permutationImportance(
  X: number[][],
  y: number[],
  names: string[],
  predict: (row: number[]) => number,
  repeats = 8,
  seed = 21,
): PermutationImportance {
  const rand = mulberry32(seed);
  const base = X.map((row) => predict(row));
  const baseline = X.reduce((s, row, i) => s + (base[i] === y[i] ? 1 : 0), 0) / X.length;
  const drops = names.map((_, j) => {
    let total = 0;
    for (let r = 0; r < repeats; r++) {
      const col = X.map((row) => row[j]);
      // Fisher–Yates shuffle the column
      for (let i = col.length - 1; i > 0; i--) {
        const k = Math.floor(rand() * (i + 1));
        [col[i], col[k]] = [col[k], col[i]];
      }
      const acc = X.reduce((s, row, i) => {
        const row2 = [...row];
        row2[j] = col[i];
        return s + (predict(row2) === y[i] ? 1 : 0);
      }, 0) / X.length;
      total += baseline - acc;
    }
    return total / repeats;
  });
  return { names, drops, baseline };
}

/** Misclassification pairs between two models, for the accuracy comparison
 *  (McNemar's table: b = modelA right & modelB wrong, c = the reverse). */
export function mcnemarTable(
  rows: number[][],
  y: number[],
  predictA: (row: number[]) => number,
  predictB: (row: number[]) => number,
): { b: number; c: number; accA: number; accB: number } {
  let b = 0,
    c = 0,
    okA = 0,
    okB = 0;
  rows.forEach((row, i) => {
    const ra = predictA(row) === y[i];
    const rb = predictB(row) === y[i];
    if (ra && !rb) b++;
    if (!ra && rb) c++;
    if (ra) okA++;
    if (rb) okB++;
  });
  return { b, c, accA: okA / rows.length, accB: okB / rows.length };
}
