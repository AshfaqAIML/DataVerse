/**
 * mlviz/cluster.ts — unsupervised-learning engines for the ML Laboratory.
 *
 * Agglomerative clustering with real linkage math and a merge trace (for
 * dendrograms), DBSCAN with core/border/noise roles, classical multidimensional
 * scaling (Torgerson: double-centred distances + eigendecomposition) for
 * dimensionality reduction beyond PCA, and three honest anomaly detectors
 * (z-score, Mahalanobis distance, local outlier factor).
 */

import { mulberry32 } from "./supervised";
import { jacobiEigen } from "@/lib/libviz/skengine";

export interface Pt2 {
  x: number;
  y: number;
}

// ---------------------------------------------------------------------------
// datasets
// ---------------------------------------------------------------------------

/** Three gaussian-ish clusters + uniform stragglers (for DBSCAN noise). */
export function clusteredData(nPer = 30, spread = 0.9, seed = 5, noisePoints = 12): Pt2[] {
  const rand = mulberry32(seed);
  const centers: Pt2[] = [
    { x: -2.2, y: -1.4 },
    { x: 2.0, y: -1.8 },
    { x: 0.2, y: 2.1 },
  ];
  const pts: Pt2[] = [];
  for (const c of centers) {
    for (let i = 0; i < nPer; i++) {
      // Box–Muller for honest gaussian scatter
      const u1 = Math.max(1e-9, rand());
      const u2 = rand();
      const r = spread * Math.sqrt(-2 * Math.log(u1));
      const th = 2 * Math.PI * u2;
      pts.push({ x: c.x + r * Math.cos(th), y: c.y + r * Math.sin(th) });
    }
  }
  for (let i = 0; i < noisePoints; i++) {
    pts.push({ x: (rand() - 0.5) * 12, y: (rand() - 0.5) * 9 });
  }
  return pts;
}

// ---------------------------------------------------------------------------
// hierarchical (agglomerative) clustering with a merge trace
// ---------------------------------------------------------------------------

export type Linkage = "single" | "complete" | "average" | "ward";

export interface MergeStep {
  /** the two cluster ids merged */
  a: number;
  b: number;
  /** linkage distance of the merge */
  d: number;
  /** size of the resulting cluster */
  size: number;
}

export interface HacFit {
  steps: MergeStep[];
  /** final labels after cutting at a chosen height */
  labels: number[];
  nClusters: number;
}

/**
 * Agglomerative clustering. Clusters are index sets; at each step the pair
 * with the smallest linkage distance merges. Ward linkage uses the true
 * increase in total within-cluster variance (ΔESS = m·n/(m+n)·‖c₁−c₂‖²).
 */
export function hac(pts: Pt2[], linkage: Linkage): HacFit {
  const n = pts.length;
  // active clusters: id -> member indices
  const clusters = new Map<number, number[]>();
  for (let i = 0; i < n; i++) clusters.set(i, [i]);
  let nextId = n;
  const steps: MergeStep[] = [];

  const centroid = (members: number[]): Pt2 => {
    const sx = members.reduce((s, i) => s + pts[i].x, 0);
    const sy = members.reduce((s, i) => s + pts[i].y, 0);
    return { x: sx / members.length, y: sy / members.length };
  };

  const pairDist = (ai: number, bi: number): number => {
    const A = clusters.get(ai)!;
    const B = clusters.get(bi)!;
    if (linkage === "ward") {
      const ca = centroid(A);
      const cb = centroid(B);
      const m = A.length,
        k = B.length;
      return ((m * k) / (m + k)) * ((ca.x - cb.x) ** 2 + (ca.y - cb.y) ** 2);
    }
    const ds: number[] = [];
    for (const i of A) for (const j of B) ds.push(Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y));
    if (linkage === "single") return Math.min(...ds);
    if (linkage === "complete") return Math.max(...ds);
    return ds.reduce((s, v) => s + v, 0) / ds.length; // average
  };

  while (clusters.size > 1) {
    let best = Infinity,
      bestA = -1,
      bestB = -1;
    const ids = [...clusters.keys()];
    for (let a = 0; a < ids.length; a++) {
      for (let b = a + 1; b < ids.length; b++) {
        const d = pairDist(ids[a], ids[b]);
        if (d < best - 1e-12) {
          best = d;
          bestA = ids[a];
          bestB = ids[b];
        }
      }
    }
    const members = [...clusters.get(bestA)!, ...clusters.get(bestB)!];
    clusters.delete(bestA);
    clusters.delete(bestB);
    clusters.set(nextId, members);
    steps.push({ a: bestA, b: bestB, d: best, size: members.length });
    nextId++;
  }
  const labels = cutTree(steps, n, linkage, Infinity);
  return { steps, labels: labels.labels, nClusters: labels.nClusters };
}

/** Cut the dendrogram at a height: clusters that never merged below it. */
export function cutTree(steps: MergeStep[], n: number, _linkage: Linkage, height: number): { labels: number[]; nClusters: number } {
  const parent = new Map<number, number>();
  const members = new Map<number, number[]>();
  for (let i = 0; i < n; i++) {
    parent.set(i, i);
    members.set(i, [i]);
  }
  for (const s of steps) {
    if (s.d > height) break;
    const merged = [...members.get(s.a)!, ...members.get(s.b)!];
    members.delete(s.a);
    members.delete(s.b);
    const id = n + steps.indexOf(s);
    members.set(id, merged);
    for (const i of merged) parent.set(i, id);
  }
  const roots = [...members.keys()].sort((a, b) => a - b);
  const labels = new Array<number>(n).fill(0);
  roots.forEach((root, k) => {
    for (const i of members.get(root)!) labels[i] = k;
  });
  return { labels, nClusters: roots.length };
}

// ---------------------------------------------------------------------------
// DBSCAN
// ---------------------------------------------------------------------------

export interface DbscanFit {
  /** cluster id per point; −1 = noise */
  labels: number[];
  /** 0 = noise, 1 = border, 2 = core */
  roles: number[];
  nClusters: number;
  nNoise: number;
  nCore: number;
}

/** Classic DBSCAN: density-reachability over ε-neighbourhoods. */
export function dbscan(pts: Pt2[], eps: number, minPts: number): DbscanFit {
  const n = pts.length;
  const labels = new Array<number>(n).fill(-1);
  const roles = new Array<number>(n).fill(0);
  const neighbours = (i: number) => {
    const out: number[] = [];
    for (let j = 0; j < n; j++) if (Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y) <= eps) out.push(j);
    return out;
  };
  let cluster = 0;
  for (let i = 0; i < n; i++) {
    if (labels[i] !== -1) continue;
    const seeds = neighbours(i);
    if (seeds.length < minPts) continue; // not a core point (may become border)
    // start a new cluster from this core point
    labels[i] = cluster;
    roles[i] = 2;
    const queue = [...seeds];
    while (queue.length) {
      const j = queue.shift()!;
      if (labels[j] === -1) labels[j] = cluster;
      const nj = neighbours(j);
      if (nj.length >= minPts) {
        roles[j] = 2; // core
        for (const k of nj) if (labels[k] === -1) queue.push(k);
      } else if (roles[j] === 0) {
        roles[j] = 1; // border
      }
    }
    cluster++;
  }
  const nClusters = cluster;
  const nNoise = labels.filter((l) => l === -1).length;
  const nCore = roles.filter((r) => r === 2).length;
  return { labels, roles, nClusters, nNoise, nCore };
}

// ---------------------------------------------------------------------------
// classical multidimensional scaling (Torgerson) — dimensionality reduction
// ---------------------------------------------------------------------------

/** Given a square distance matrix, produce 2-D coordinates whose pairwise
 *  distances best reproduce it (exact for Euclidean input): B = −½JD²J,
 *  eigendecompose, X = V√Λ. */
export function cmdscale(D: number[][], k = 2): { coords: number[][]; eigenvalues: number[]; stress: number } {
  const n = D.length;
  const D2 = D.map((row) => row.map((v) => v * v));
  // B = −½ J D² J (proper double centering: symmetric, PSD for Euclidean D)
  const JD2: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      let s = 0;
      for (let m = 0; m < n; m++) s += (i === m ? 1 - 1 / n : -1 / n) * D2[m][j];
      JD2[i][j] = s;
    }
  const B: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      let s = 0;
      for (let m = 0; m < n; m++) s += JD2[i][m] * (j === m ? 1 - 1 / n : -1 / n);
      B[i][j] = -0.5 * s;
    }
  const { values, vectors } = jacobiEigen(B);
  // sort by |eigenvalue| descending, keep positive
  const order = values.map((v, i) => ({ v, i })).sort((a, b) => b.v - a.v);
  const eigenvalues: number[] = [];
  const coords: number[][] = Array.from({ length: n }, () => new Array<number>(k).fill(0));
  for (let d = 0; d < k; d++) {
    const { v, i } = order[d];
    eigenvalues.push(v);
    if (v <= 0) continue;
    // vectors[i] is the i-th eigenvector; take component r of it
    for (let r = 0; r < n; r++) coords[r][d] = Math.sqrt(v) * vectors[i][r];
  }
  // Kruskal stress-1 of the recovered 2-D distances
  let num = 0,
    den = 0;
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++) {
      const target = D[i][j];
      const got = Math.hypot(coords[i][0] - coords[j][0], coords[i][1] - coords[j][1]);
      num += (target - got) ** 2;
      den += target ** 2;
    }
  return { coords, eigenvalues, stress: Math.sqrt(num / (den || 1)) };
}

/** Distances of high-dimensional rows (used to feed MDS). */
export function rowDistances(rows: number[][]): number[][] {
  const n = rows.length;
  const D: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++)
      D[i][j] = Math.sqrt(rows[i].reduce((s, v, a) => s + (v - rows[j][a]) ** 2, 0));
  return D;
}

// ---------------------------------------------------------------------------
// anomaly detection
// ---------------------------------------------------------------------------

export interface AnomalyFit {
  /** per-point score (higher = more anomalous) */
  scores: number[];
  flags: boolean[];
  nFlagged: number;
  method: "zscore" | "mahalanobis" | "lof";
  threshold: number;
}

/** z-score method: max |z| across features vs a threshold (e.g. 2.5). */
export function zscoreAnomaly(rows: number[][], threshold = 2.5): AnomalyFit {
  const n = rows.length;
  const p = rows[0].length;
  const means = Array.from({ length: p }, (_, j) => rows.reduce((s, r) => s + r[j], 0) / n);
  const sds = Array.from(
    { length: p },
    (_, j) => Math.sqrt(rows.reduce((s, r) => s + (r[j] - means[j]) ** 2, 0) / (n - 1)) || 1e-9,
  );
  const scores = rows.map((r) => Math.max(...r.map((v, j) => Math.abs((v - means[j]) / sds[j]))));
  const flags = scores.map((s) => s > threshold);
  return { scores, flags, nFlagged: flags.filter(Boolean).length, method: "zscore", threshold };
}

/** Mahalanobis distance from the mean (exact 2-feature inverse covariance). */
export function mahalanobisAnomaly(pts: { v1: number; v2: number }[], threshold = 4): AnomalyFit {
  const n = pts.length;
  const m1 = pts.reduce((s, p) => s + p.v1, 0) / n;
  const m2 = pts.reduce((s, p) => s + p.v2, 0) / n;
  let s11 = 0,
    s12 = 0,
    s22 = 0;
  for (const p of pts) {
    s11 += (p.v1 - m1) ** 2;
    s22 += (p.v2 - m2) ** 2;
    s12 += (p.v1 - m1) * (p.v2 - m2);
  }
  s11 /= n - 1;
  s22 /= n - 1;
  s12 /= n - 1;
  const det = s11 * s22 - s12 * s12 || 1e-12;
  const inv = [
    [s22 / det, -s12 / det],
    [-s12 / det, s11 / det],
  ];
  const scores = pts.map((p) => {
    const d1 = p.v1 - m1;
    const d2 = p.v2 - m2;
    return Math.sqrt(inv[0][0] * d1 * d1 + 2 * inv[0][1] * d1 * d2 + inv[1][1] * d2 * d2);
  });
  const flags = scores.map((s) => s > threshold);
  return { scores, flags, nFlagged: flags.filter(Boolean).length, method: "mahalanobis", threshold };
}

/** Local Outlier Factor: ratio of a point's density to its k neighbours'. */
export function lofAnomaly(pts: Pt2[], k = 8, threshold = 1.6): AnomalyFit {
  const n = pts.length;
  const dist = (i: number, j: number) => Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
  const neighbours: number[][] = [];
  const kDist: number[] = [];
  for (let i = 0; i < n; i++) {
    const order = Array.from({ length: n }, (_, j) => j)
      .filter((j) => j !== i)
      .sort((a, b) => dist(i, a) - dist(i, b));
    neighbours.push(order.slice(0, k));
    kDist.push(dist(i, order[k - 1]));
  }
  const lrd = (i: number) => {
    const ns = neighbours[i];
    const sum = ns.reduce((s, j) => s + Math.max(kDist[j], dist(i, j)), 0);
    return 1 / (sum / ns.length || 1e-9);
  };
  const scores = Array.from({ length: n }, (_, i) => {
    const ns = neighbours[i];
    // LOF(i) = mean over neighbours j of lrd(j) / lrd(i): a point in a sparse
    // region (low own lrd) surrounded by dense neighbours scores HIGH.
    const ratio = ns.reduce((s, j) => s + lrd(j) / lrd(i), 0) / ns.length;
    return ratio;
  });
  const flags = scores.map((s) => s > threshold);
  return { scores, flags, nFlagged: flags.filter(Boolean).length, method: "lof", threshold };
}
