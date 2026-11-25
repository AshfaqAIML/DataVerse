/**
 * bik/stats.ts — the analytical primitives shared by every BI component.
 *
 * Pure functions only: no state, no side effects, no fabricated numbers.
 * Heavy lifting (quantiles, mean, stdev, Pearson r) is imported from the
 * GraphKit math core so a box plot in a dashboard and a box plot in a
 * lesson compute quartiles with the *same* verified code.
 */
import { quantile, mean, stdev } from "@/components/graphkit/dist";
import { pearson } from "@/components/graphkit/matrixviz";

export { quantile, mean, stdev };

/** Pearson correlation (re-exported from the GraphKit math core). */
export const corr = pearson;

// ---------------------------------------------------------------------------
// Density — the kernel density estimate behind violin plots
// ---------------------------------------------------------------------------

/** Scott's rule bandwidth for a Gaussian KDE. */
export function scottBandwidth(xs: number[]): number {
  const s = stdev(xs);
  const n = xs.length;
  if (n < 2 || !Number.isFinite(s) || s <= 0) return 1e-6;
  const sIqr = iqrOf(xs);
  return 1.06 * Math.min(s, sIqr / 1.349 || s) * Math.pow(n, -1 / 5);
}

/** Inter-quartile range. */
export function iqrOf(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  return quantile(s, 0.75) - quantile(s, 0.25);
}

export interface DensityCurve {
  /** value-domain sample points (ascending). */
  xs: number[];
  /** density at each sample point (same length as xs). */
  ys: number[];
  /** peak density (max of ys) — 0 for empty input. */
  max: number;
}

/**
 * Gaussian KDE evaluated on `steps` points across [min, max] of the data.
 * Textbook formula: f(x) = 1/(n·h) · Σ K((x−xi)/h), K(u) = e^(−u²/2)/√(2π).
 */
export function kde(xs: number[], steps = 72, bandwidth?: number): DensityCurve {
  if (xs.length === 0) return { xs: [0, 1], ys: [0, 0], max: 0 };
  const h = Math.max(bandwidth ?? scottBandwidth(xs), 1e-6);
  const lo = Math.min(...xs);
  const hi = Math.max(...xs);
  const span = hi - lo || 1;
  const a = lo - span * 0.15;
  const b = hi + span * 0.15;
  const out: number[] = [];
  const grid: number[] = [];
  const norm = 1 / (xs.length * h * Math.sqrt(2 * Math.PI));
  for (let i = 0; i <= steps; i++) {
    const x = a + (b - a) * (i / steps);
    let d = 0;
    for (const xi of xs) {
      const u = (x - xi) / h;
      d += Math.exp(-0.5 * u * u);
    }
    grid.push(x);
    out.push(d * norm);
  }
  return { xs: grid, ys: out, max: Math.max(...out, 0) };
}

// ---------------------------------------------------------------------------
// Composition — squarified treemap layout
// ---------------------------------------------------------------------------

export interface TreeLeaf {
  key: string;
  value: number;
  color?: string;
}

export interface TreeRect {
  key: string;
  value: number;
  share: number;
  color: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * The squarified treemap (Bruls, Huizing & van Wijk, 2000) — aspect ratios
 * are kept close to 1 by growing rows along the shorter side. This is the
 * real algorithm, not a "slice and dice" approximation.
 */
export function squarify(
  leaves: TreeLeaf[],
  x: number,
  y: number,
  w: number,
  h: number,
  colorAt: (i: number, leaf: TreeLeaf) => string,
): TreeRect[] {
  const total = leaves.reduce((s, l) => s + l.value, 0);
  if (total <= 0 || w <= 0 || h <= 0) return [];
  const scale = (w * h) / total; // value units → area units
  const items = leaves
    .filter((l) => l.value > 0)
    .map((l, i) => ({ ...l, i, area: l.value * scale }))
    .sort((a, b) => b.area - a.area);

  const rects: TreeRect[] = [];
  let cx = x;
  let cy = y;
  let cw = w;
  let ch = h;
  let idx = 0;

  while (idx < items.length) {
    // wider than tall → lay a VERTICAL column whose thickness eats the width;
    // taller than wide → lay a horizontal strip whose thickness eats the height.
    const horizontal = cw >= ch;
    const span = horizontal ? ch : cw; // the full side the row occupies
    let row: typeof items = [];
    let rowArea = 0;
    let worst = Infinity;
    while (idx < items.length) {
      const it = items[idx];
      const candidateArea = rowArea + it.area;
      const thickness = candidateArea / span;
      if (thickness <= 0 || !Number.isFinite(thickness)) break;
      const testRow = [...row, it];
      const worstNew = Math.max(
        ...testRow.map((r) => {
          const length = r.area / thickness;
          // in a vertical column: w = thickness, h = length (and vice versa)
          const ww = horizontal ? thickness : length;
          const hh = horizontal ? length : thickness;
          return Math.max(ww / hh, hh / ww);
        }),
      );
      if (row.length === 0 || worstNew <= worst) {
        row = testRow;
        rowArea = candidateArea;
        worst = worstNew;
        idx++;
      } else {
        break;
      }
    }
    const rowThickness = rowArea / span;
    let offset = 0;
    for (const r of row) {
      const length = r.area / rowThickness;
      rects.push({
        key: r.key,
        value: r.value,
        share: r.value / total,
        color: r.color ?? colorAt(r.i, r),
        x: horizontal ? cx : cx + offset,
        y: horizontal ? cy + offset : cy,
        w: horizontal ? rowThickness : length,
        h: horizontal ? length : rowThickness,
      });
      offset += length;
    }
    if (horizontal) {
      cx += rowThickness;
      cw -= rowThickness;
    } else {
      cy += rowThickness;
      ch -= rowThickness;
    }
    if (ch <= 0.01 || cw <= 0.01) {
      // degenerate remainder: keep every datum visible as a sliver
      for (; idx < items.length; idx++) {
        const r = items[idx];
        rects.push({
          key: r.key,
          value: r.value,
          share: r.value / total,
          color: r.color ?? colorAt(r.i, r),
          x: cx,
          y: cy,
          w: Math.max(cw, 0.5),
          h: Math.max(ch, 0.5),
        });
      }
      break;
    }
  }
  return rects;
}

// ---------------------------------------------------------------------------
// Change analysis — period deltas and running totals
// ---------------------------------------------------------------------------

/** Percent change from b → a; null when undefined (division by zero). */
export function deltaPct(a: number, b: number): number | null {
  if (!Number.isFinite(a) || !Number.isFinite(b) || b === 0) return null;
  return (a - b) / Math.abs(b);
}

/** Running sum (prefix totals) — the spine of every waterfall. */
export function runningTotals(values: number[], start = 0): number[] {
  const out: number[] = [];
  let acc = start;
  for (const v of values) {
    acc += v;
    out.push(acc);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Formatters — the BI typography register
// ---------------------------------------------------------------------------

/** $1.2k / $18.4M style compact money. */
export function fmtMoney(v: number | null | undefined, d = 1): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "—";
  const s = v < 0 ? "−" : "";
  const a = Math.abs(v);
  if (a >= 1e9) return `${s}$${(a / 1e9).toFixed(d)}B`;
  if (a >= 1e6) return `${s}$${(a / 1e6).toFixed(d)}M`;
  if (a >= 1e3) return `${s}$${(a / 1e3).toFixed(d)}k`;
  return `${s}$${a.toFixed(a < 10 ? 2 : 0)}`;
}

/** 1,234,567 with separators. */
export function fmtInt(v: number | null | undefined): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "—";
  return Math.round(v).toLocaleString("en-US");
}

/** Signed compact integer, e.g. +1,204 / −86. */
export function fmtDeltaInt(v: number | null | undefined): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "—";
  const s = v > 0 ? "+" : v < 0 ? "−" : "";
  return `${s}${Math.abs(Math.round(v)).toLocaleString("en-US")}`;
}

/** +12.4% / −3.1% (one decimal, signed, em-dash for null). */
export function fmtDeltaPct(v: number | null | undefined, d = 1): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "—";
  const s = v > 0 ? "+" : v < 0 ? "−" : "";
  return `${s}${(Math.abs(v) * 100).toFixed(d)}%`;
}

/** 0.324 → 32.4% */
export function fmtPct(v: number | null | undefined, d = 1): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "—";
  return `${(v * 100).toFixed(d)}%`;
}

/** Mean of an array of non-null numbers (null when empty). */
export function meanOrNull(xs: Array<number | null | undefined>): number | null {
  const vals = xs.filter((x): x is number => typeof x === "number" && Number.isFinite(x));
  return vals.length ? mean(vals) : null;
}
