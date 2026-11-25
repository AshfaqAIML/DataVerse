/**
 * npengine.ts — the Library Studio's NumPy semantics engine.
 *
 * A small, honest re-implementation of the parts of NumPy the Studio
 * visualises: ndarrays in C (row-major) order, shapes/strides/dtypes,
 * basic + fancy + boolean indexing, slicing with step, C-order reshape,
 * the full broadcasting rules, elementwise ufuncs, axis reductions and
 * matrix multiplication with a step trace.
 *
 * Every value the components render comes out of these functions — the
 * Studio never hard-codes a "result". The Python shown beside each demo
 * performs the same computation in real NumPy via Pyodide, so students
 * can cross-check the two engines against each other.
 */

// ---------------------------------------------------------------------------
// core types
// ---------------------------------------------------------------------------

/** A dense numeric ndarray in row-major (C) order. */
export interface NdArray {
  data: number[];
  shape: number[];
}

export type DTypeName = "int64" | "float64";

export type BinaryOp = "+" | "-" | "*" | "/" | "//" | "**" | "%";
export type UnaryFn = "sqrt" | "square" | "exp" | "abs" | "neg" | "log";
export type ReduceOp = "sum" | "mean" | "min" | "max" | "std" | "argmax" | "argmin";

/** One dimension of a slice, exactly as `start:stop:step` in Python. */
export interface SlicePart {
  start: number | null; // null → open (resolves per Python rules)
  stop: number | null;
  step: number;
}

// ---------------------------------------------------------------------------
// basic helpers
// ---------------------------------------------------------------------------

export const shapeSize = (shape: number[]): number =>
  shape.reduce((a, b) => a * b, 1);

export const ndim = (a: NdArray): number => a.shape.length;

export function stridesOf(shape: number[]): number[] {
  const s: number[] = [];
  let acc = 1;
  for (let i = shape.length - 1; i >= 0; i--) {
    s[i] = acc;
    acc *= shape[i];
  }
  return s;
}

/** Flat (row-major) offset of a multi-index, with Python negative wrap. */
export function flatIndex(indices: number[], shape: number[]): number {
  const st = stridesOf(shape);
  let off = 0;
  for (let i = 0; i < indices.length; i++) {
    let idx = indices[i];
    const n = shape[i];
    if (idx < 0) idx += n;
    if (idx < 0 || idx >= n) throw new Error(`index ${indices[i]} is out of bounds for axis ${i} with size ${n}`);
    off += idx * st[i];
  }
  return off;
}

/** Multi-index from a flat offset (C order). */
export function unravel(flat: number, shape: number[]): number[] {
  const st = stridesOf(shape);
  const out: number[] = [];
  for (let i = 0; i < shape.length; i++) {
    out[i] = Math.floor(flat / st[i]);
    flat %= st[i];
  }
  return out;
}

// ---------------------------------------------------------------------------
// creation
// ---------------------------------------------------------------------------

export function arange(n: number, start = 0, step = 1): NdArray {
  const data: number[] = [];
  for (let i = 0; i < n; i++) data.push(start + i * step);
  return { data, shape: [n] };
}

export function linspace(a: number, b: number, n: number): NdArray {
  if (n <= 1) return { data: [a], shape: [1] };
  const data: number[] = [];
  const dx = (b - a) / (n - 1);
  for (let i = 0; i < n; i++) data.push(a + i * dx);
  return { data, shape: [n] };
}

export function zeros(shape: number[]): NdArray {
  return { data: new Array(shapeSize(shape)).fill(0), shape: [...shape] };
}

export function full(shape: number[], v: number): NdArray {
  return { data: new Array(shapeSize(shape)).fill(v), shape: [...shape] };
}

/** Build from (possibly nested) arrays, inferring the shape. */
export function fromNested(nested: number | number[] | number[][] | number[][][]): NdArray {
  const shape: number[] = [];
  let cur: unknown = nested;
  while (Array.isArray(cur)) {
    shape.push(cur.length);
    cur = cur[0];
  }
  const data: number[] = [];
  const walk = (node: unknown) => {
    if (Array.isArray(node)) node.forEach(walk);
    else data.push(node as number);
  };
  walk(nested);
  return { data, shape };
}

/** Like np.arange but reshaped — the Studio's deterministic filler. */
export function shapedArange(shape: number[], start = 1, step = 1, offset = 0): NdArray {
  const n = shapeSize(shape);
  const data: number[] = [];
  for (let i = 0; i < n; i++) data.push(start + (i + offset) * step);
  return { data, shape: [...shape] };
}

// ---------------------------------------------------------------------------
// dtype inference + formatting
// ---------------------------------------------------------------------------

export function inferDtype(a: NdArray): DTypeName {
  return a.data.every((v) => Number.isInteger(v)) ? "int64" : "float64";
}

export function formatScalar(v: number): string {
  if (Number.isInteger(v)) return String(v);
  return String(Number(v.toFixed(3)));
}

export const formatShape = (shape: number[]): string => `(${shape.join(", ")})`;

/** NumPy-style console repr — the exact text students expect to see. */
export function formatArray(a: NdArray, depth = 0): string {
  if (a.shape.length === 0) return formatScalar(a.data[0]);
  if (a.shape.length === 1) {
    const inner = a.data.map(formatScalar).join(", ");
    return `[${inner}]`;
  }
  const rows = a.shape[0];
  const innerShape = a.shape.slice(1);
  const innerSize = shapeSize(innerShape);
  const parts: string[] = [];
  for (let r = 0; r < rows; r++) {
    const sub: NdArray = { data: a.data.slice(r * innerSize, (r + 1) * innerSize), shape: innerShape };
    parts.push(" ".repeat(depth + 1) + formatArray(sub, depth + 1));
  }
  return `[\n${parts.join(",\n")}\n${" ".repeat(depth)}]`;
}

// ---------------------------------------------------------------------------
// indexing
// ---------------------------------------------------------------------------

export function indexAt(a: NdArray, indices: number[]): number {
  return a.data[flatIndex(indices, a.shape)];
}

/** Fancy (list) indexing on axis 0 → keeps trailing dims. */
export function fancyIndex(a: NdArray, idxList: number[]): { result: NdArray; flat: number[] } {
  const flat = idxList.map((i) => {
    let idx = i;
    if (idx < 0) idx += a.shape[0];
    if (idx < 0 || idx >= a.shape[0]) throw new Error(`index ${i} out of bounds`);
    return idx * shapeSize(a.shape.slice(1));
  });
  const inner = a.shape.slice(1);
  const rowLen = shapeSize(inner);
  const data: number[] = [];
  flat.forEach((off) => data.push(...a.data.slice(off, off + rowLen)));
  return { result: { data, shape: [idxList.length, ...inner] }, flat };
}

/** Boolean mask on the leading axis (mask length = shape[0]). */
export function booleanMask(a: NdArray, mask: boolean[]): NdArray {
  const inner = a.shape.slice(1);
  const rowLen = shapeSize(inner);
  const kept: number[] = [];
  const data: number[] = [];
  mask.forEach((m, i) => {
    if (m) {
      kept.push(i);
      data.push(...a.data.slice(i * rowLen, (i + 1) * rowLen));
    }
  });
  return { data, shape: [kept.length, ...inner] };
}

// ---------------------------------------------------------------------------
// slicing
// ---------------------------------------------------------------------------

export const openSlice = (step = 1): SlicePart => ({ start: null, stop: null, step });

/** Resolve one SlicePart against a dimension of length n (Python rules). */
export function resolvePart(part: SlicePart, n: number): { start: number; stop: number; step: number } {
  const step = part.step === 0 ? 1 : part.step;
  const def = step > 0 ? 0 : n - 1;
  const defStop = step > 0 ? n : -1;
  let start = part.start === null ? def : part.start < 0 ? part.start + n : part.start;
  let stop = part.stop === null ? defStop : part.stop < 0 ? part.stop + n : part.stop;
  start = Math.max(0, Math.min(n, start));
  if (step > 0) stop = Math.max(-1, Math.min(n, stop));
  else stop = Math.max(-1, Math.min(n - 1, stop));
  return { start, stop, step };
}

/** Python slice text for one dimension. */
export function partLabel(part: SlicePart): string {
  const s = part.start === null ? "" : String(part.start);
  const e = part.stop === null ? "" : String(part.stop);
  return part.step === 1 ? `${s}:${e}` : `${s}:${e}:${part.step}`;
}

/**
 * Full N-dimensional slice. Returns the selected flat offsets, the selected
 * value sequence (in selection order) and the resulting shape.
 */
export function sliceNd(
  a: NdArray,
  parts: SlicePart[],
): { flats: number[]; values: number[]; resultShape: number[] } {
  const axes = parts.map((p, i) => resolvePart(p, a.shape[i]));
  const flats: number[] = [];
  const values: number[] = [];

  const rec = (axis: number, base: number) => {
    if (axis === parts.length) {
      flats.push(base);
      values.push(a.data[base]);
      return;
    }
    const { start, stop, step } = axes[axis];
    const st = stridesOf(a.shape)[axis];
    for (let i = start; step > 0 ? i < stop : i > stop; i += step) {
      rec(axis + 1, base + i * st);
    }
  };
  rec(0, 0);

  const resultShape: number[] = [];
  for (let ax = 0; ax < parts.length; ax++) {
    const { start, stop, step } = axes[ax];
    let len = 0;
    for (let i = start; step > 0 ? i < stop : i > stop; i += step) len++;
    resultShape.push(len);
  }
  return { flats, values, resultShape };
}

// ---------------------------------------------------------------------------
// reshape
// ---------------------------------------------------------------------------

export function reshape(a: NdArray, newShape: number[]): NdArray {
  if (shapeSize(newShape) !== a.data.length) {
    throw new Error(`cannot reshape array of size ${a.data.length} into shape ${formatShape(newShape)}`);
  }
  return { data: [...a.data], shape: [...newShape] };
}

/** Trace: for each destination cell, the source flat index (C order both). */
export function reshapeTrace(a: NdArray, newShape: number[]): Array<{ from: number; to: number[] }> {
  const out: Array<{ from: number; to: number[] }> = [];
  const n = a.data.length;
  for (let f = 0; f < n; f++) out.push({ from: f, to: unravel(f, newShape) });
  return out;
}

// ---------------------------------------------------------------------------
// broadcasting
// ---------------------------------------------------------------------------

export interface BroadcastVerdict {
  dim: number;
  a: number;
  b: number;
  out: number;
  /** how the smaller side must behave on this dimension */
  aKind: "equal" | "stretch" | "pad";
  bKind: "equal" | "stretch" | "pad";
}

/** NumPy's broadcasting shape rules; null when incompatible. */
export function broadcastShapes(a: number[], b: number[]): { shape: number[]; verdicts: BroadcastVerdict[] } | null {
  const rank = Math.max(a.length, b.length);
  const pa = [...a];
  const pb = [...b];
  while (pa.length < rank) pa.unshift(1);
  while (pb.length < rank) pb.unshift(1);
  const shape: number[] = [];
  const verdicts: BroadcastVerdict[] = [];
  for (let d = 0; d < rank; d++) {
    const x = pa[d];
    const y = pb[d];
    if (x === y) {
      shape.push(x);
      verdicts.push({ dim: d, a: x, b: y, out: x, aKind: "equal", bKind: "equal" });
    } else if (x === 1) {
      shape.push(y);
      verdicts.push({ dim: d, a: x, b: y, out: y, aKind: "stretch", bKind: "equal" });
    } else if (y === 1) {
      shape.push(x);
      verdicts.push({ dim: d, a: x, b: y, out: x, aKind: "equal", bKind: "stretch" });
    } else {
      return null; // incompatible
    }
  }
  return { shape, verdicts };
}

const OPS: Record<BinaryOp, (x: number, y: number) => number> = {
  "+": (x, y) => x + y,
  "-": (x, y) => x - y,
  "*": (x, y) => x * y,
  "/": (x, y) => x / y,
  "//": (x, y) => (y === 0 ? NaN : Math.floor(x / y)),
  "**": (x, y) => Math.pow(x, y),
  "%": (x, y) => (y === 0 ? NaN : ((x % y) + y) % y),
};

/**
 * Elementwise op with broadcasting. Also returns, for every output cell,
 * the flat source offsets in A and B it consumed — the Studio draws those
 * lines when a cell is hovered.
 */
export function broadcastOp(
  a: NdArray,
  b: NdArray,
  op: BinaryOp,
): { result: NdArray; shape: number[]; aSrc: number[]; bSrc: number[] } {
  const bc = broadcastShapes(a.shape, b.shape);
  if (!bc) throw new Error(`shapes ${formatShape(a.shape)} and ${formatShape(b.shape)} are not broadcastable`);
  const { shape } = bc;
  const rank = shape.length;
  const A = [...a.shape];
  const B = [...b.shape];
  while (A.length < rank) A.unshift(1);
  while (B.length < rank) B.unshift(1);
  const stA = stridesOf(A);
  const stB = stridesOf(B);
  const n = shapeSize(shape);
  const data: number[] = [];
  const aSrc: number[] = [];
  const bSrc: number[] = [];
  const f = OPS[op];
  for (let o = 0; o < n; o++) {
    const idx = unravel(o, shape);
    let offA = 0;
    let offB = 0;
    for (let d = 0; d < rank; d++) {
      offA += (A[d] === 1 ? 0 : idx[d]) * stA[d];
      offB += (B[d] === 1 ? 0 : idx[d]) * stB[d];
    }
    aSrc.push(offA);
    bSrc.push(offB);
    data.push(f(a.data[offA], b.data[offB]));
  }
  return { result: { data, shape: [...shape] }, shape: [...shape], aSrc, bSrc };
}

// ---------------------------------------------------------------------------
// ufuncs (elementwise) + comparisons
// ---------------------------------------------------------------------------

export function unaryMap(a: NdArray, fn: UnaryFn): NdArray {
  const f: Record<UnaryFn, (x: number) => number> = {
    sqrt: (x) => (x < 0 ? NaN : Math.sqrt(x)),
    square: (x) => x * x,
    exp: (x) => Math.exp(x),
    abs: (x) => Math.abs(x),
    neg: (x) => -x,
    log: (x) => (x <= 0 ? NaN : Math.log(x)),
  };
  return { data: a.data.map(f[fn]), shape: [...a.shape] };
}

export function compare(a: NdArray, b: NdArray, cmp: "<" | ">" | "==" | "<=" | ">="): NdArray {
  if (a.shape.length !== b.shape.length || a.shape.some((s, i) => s !== b.shape[i])) {
    throw new Error("comparison needs identical shapes");
  }
  const f: Record<typeof cmp, (x: number, y: number) => boolean> = {
    "<": (x, y) => x < y,
    ">": (x, y) => x > y,
    "==": (x, y) => x === y,
    "<=": (x, y) => x <= y,
    ">=": (x, y) => x >= y,
  };
  return { data: a.data.map((v, i) => (f[cmp](v, b.data[i]) ? 1 : 0)), shape: [...a.shape] };
}

// ---------------------------------------------------------------------------
// reductions along an axis
// ---------------------------------------------------------------------------

export interface ReduceResult {
  result: NdArray;
  /** group id per element of the source array (for colour coding) */
  groups: number[];
  /** label per group, e.g. "row 1" / "col 2" */
  groupLabels: string[];
}

/** Reduce a 1-D or 2-D array; axis=null means all elements. */
export function reduceAxis(a: NdArray, op: ReduceOp, axis: 0 | 1 | null): ReduceResult {
  let groupLabels: string[] = [];
  let groups: number[] = [];
  let values: number[] = [];
  let shape: number[] = [];

  const apply = (xs: number[]): number => {
    switch (op) {
      case "sum":
        return xs.reduce((p, c) => p + c, 0);
      case "mean":
        return xs.reduce((p, c) => p + c, 0) / xs.length;
      case "min":
        return Math.min(...xs);
      case "max":
        return Math.max(...xs);
      case "std":
        return std(xs);
      case "argmax":
        return xs.indexOf(Math.max(...xs));
      case "argmin":
        return xs.indexOf(Math.min(...xs));
    }
  };

  if (axis === null) {
    values = [apply(a.data)];
    shape = [];
    groups = a.data.map(() => 0);
    groupLabels = ["all elements"];
  } else if (a.shape.length === 1) {
    // 1-D: axis 0 is the only axis → scalar
    values = [apply(a.data)];
    shape = [];
    groups = a.data.map(() => 0);
    groupLabels = ["a[:]"];
  } else {
    const [rows, cols] = a.shape;
    if (axis === 0) {
      // collapse rows → one value per column
      for (let c = 0; c < cols; c++) groupLabels.push(`col ${c}`);
      shape = [cols];
      for (let c = 0; c < cols; c++) {
        const col: number[] = [];
        for (let r = 0; r < rows; r++) col.push(a.data[r * cols + c]);
        values.push(apply(col));
      }
      groups = a.data.map((_, i) => i % cols);
    } else {
      for (let r = 0; r < rows; r++) groupLabels.push(`row ${r}`);
      shape = [rows];
      for (let r = 0; r < rows; r++) {
        const row: number[] = [];
        for (let c = 0; c < cols; c++) row.push(a.data[r * cols + c]);
        values.push(apply(row));
      }
      groups = a.data.map((_, i) => Math.floor(i / cols));
    }
  }
  return { result: { data: values, shape }, groups, groupLabels };
}

export function std(xs: number[]): number {
  const m = xs.reduce((p, c) => p + c, 0) / xs.length;
  return Math.sqrt(xs.reduce((p, c) => p + (c - m) * (c - m), 0) / xs.length);
}

// ---------------------------------------------------------------------------
// matrix multiplication with a step trace
// ---------------------------------------------------------------------------

export interface MatmulStep {
  i: number;
  j: number;
  terms: Array<{ k: number; aVal: number; bVal: number; aFlat: number; bFlat: number }>;
  sum: number;
}

export function matmul(a: NdArray, b: NdArray): { result: NdArray; steps: MatmulStep[] } {
  const [m, k] = [a.shape[0], a.shape[1]];
  const [k2, n] = [b.shape[0], b.shape[1]];
  if (k !== k2) {
    throw new Error(
      `shapes ${formatShape(a.shape)} and ${formatShape(b.shape)} not aligned: ${k} (dim 1) != ${k2} (dim 0)`,
    );
  }
  const data: number[] = new Array(m * n).fill(0);
  const steps: MatmulStep[] = [];
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      const terms: MatmulStep["terms"] = [];
      let sum = 0;
      for (let kk = 0; kk < k; kk++) {
        const aVal = a.data[i * k + kk];
        const bVal = b.data[kk * n + j];
        terms.push({ k: kk, aVal, bVal, aFlat: i * k + kk, bFlat: kk * n + j });
        sum += aVal * bVal;
      }
      data[i * n + j] = sum;
      steps.push({ i, j, terms, sum });
    }
  }
  return { result: { data, shape: [m, n] }, steps };
}

// ---------------------------------------------------------------------------
// vectorization comparison (real op counting, no fake timings)
// ---------------------------------------------------------------------------

/**
 * Pairwise evaluation trace of a vectorized op vs a Python loop: the same
 * arithmetic executed once per element. Returns per-lane inputs/outputs so
 * the UI can draw both lanes; wall-clock numbers always come from real
 * Pyodide runs, never from here.
 */
export function vectorizedLanes(a: NdArray, b: NdArray, op: BinaryOp) {
  const f = OPS[op];
  const lanes = a.data.map((x, i) => ({ i, aVal: x, bVal: b.data[i], out: f(x, b.data[i]) }));
  return { lanes, opCount: a.data.length };
}
