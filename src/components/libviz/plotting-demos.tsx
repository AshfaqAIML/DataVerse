"use client";

/**
 * libviz/plotting-demos.tsx — seven chart-family studios for the plotting
 * section of the Library Studio.
 *
 * One demo per chart family — distributions, relationships, comparisons,
 * categories, trends, correlations, multivariate — and inside each demo the
 * SAME figure is taught three times: the matplotlib spelling, the seaborn
 * spelling, the plotly spelling. Students learn the API differences and,
 * more importantly, when to reach for the family at all (and what it is
 * bad at — every explanation answers both).
 *
 * Everything on screen is computed for real in this file from seeded data
 * (one mulberry32 PRNG and one gaussian helper — no Math.random anywhere):
 * the OLS slopes, the rolling means and ±σ bands, the Pearson AND Spearman
 * matrices, the r printed in every pairs-plot corner. The matplotlib tab of
 * every demo is complete, runnable code — press Run and the browser engine
 * executes it and returns the actual figure. The seaborn and plotly tabs
 * carry a caption instead: those libraries are not bundled in the engine,
 * and the interactive preview is the platform's own renderer — honest, not
 * a fake matplotlib canvas.
 */

import { Fragment, useMemo, useState, type PointerEvent as ReactPointerEvent } from "react";
import { ChipsCtl, DemoFrame, RangeCtl, Stage, StatChips, ToggleCtl } from "./shared";
import { BarChart, LineChart } from "@/components/graphkit/standard";
import { BoxPlot, ScatterPlot } from "@/components/graphkit/dist";
import { Heatmap } from "@/components/graphkit/matrixviz";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// deterministic engine — one PRNG, one gaussian, real statistics
// ---------------------------------------------------------------------------

/** mulberry32 — the studio's seeded PRNG (copied from skengine.ts `seeded`). */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Box–Muller gaussian, always driven by the seeded PRNG. */
function gauss(rng: () => number): number {
  const u = Math.max(rng(), 1e-12);
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function mean(xs: number[]): number {
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;
}

function stdev(xs: number[]): number {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1));
}

function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return NaN;
  if (sorted.length === 1) return sorted[0];
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return lo === hi ? sorted[lo] : sorted[lo] + (pos - lo) * (sorted[hi] - sorted[lo]);
}

const median = (xs: number[]): number => quantile([...xs].sort((a, b) => a - b), 0.5);

/** Pearson r — the textbook formula, no shortcuts. */
function pearson(xs: number[], ys: number[]): number {
  const n = xs.length;
  if (n < 2) return 0;
  const mx = mean(xs);
  const my = mean(ys);
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (let i = 0; i < n; i++) {
    sxy += (xs[i] - mx) * (ys[i] - my);
    sxx += (xs[i] - mx) ** 2;
    syy += (ys[i] - my) ** 2;
  }
  return sxy / Math.sqrt(sxx * syy || 1);
}

/** Ordinary least squares on {x, y} points — slope, intercept and r together. */
function olsFit(pts: Array<{ x: number; y: number }>): { slope: number; intercept: number; r: number } {
  const n = pts.length;
  if (n < 2) return { slope: 0, intercept: 0, r: 0 };
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const mx = mean(xs);
  const my = mean(ys);
  let sxy = 0;
  let sxx = 0;
  for (const p of pts) {
    sxy += (p.x - mx) * (p.y - my);
    sxx += (p.x - mx) ** 2;
  }
  const slope = sxx > 0 ? sxy / sxx : 0;
  return { slope, intercept: my - slope * mx, r: pearson(xs, ys) };
}

/** Average ranks (ties share a rank) — Spearman is Pearson of these. */
function ranks(xs: number[]): number[] {
  const order = xs.map((v, i) => [v, i] as const).sort((a, b) => a[0] - b[0]);
  const out = new Array<number>(xs.length);
  let i = 0;
  while (i < order.length) {
    let j = i;
    while (j + 1 < order.length && order[j + 1][0] === order[i][0]) j++;
    const avg = (i + j) / 2 + 1; // ranks are 1-based
    for (let k = i; k <= j; k++) out[order[k][1]] = avg;
    i = j + 1;
  }
  return out;
}

const spearman = (xs: number[], ys: number[]): number => pearson(ranks(xs), ranks(ys));

/** Histogram counts over fixed shared edges [lo, hi). */
function counts1d(values: number[], bins: number, lo: number, hi: number): number[] {
  const counts = new Array<number>(bins).fill(0);
  const w = (hi - lo) / bins || 1;
  for (const v of values) {
    const k = Math.min(bins - 1, Math.max(0, Math.floor((v - lo) / w)));
    counts[k]++;
  }
  return counts;
}

/** Trailing rolling mean + sample std (ddof = 1) — the pandas spelling. */
function rolling(values: number[], w: number): { mean: number[]; std: number[]; start: number } {
  const out: number[] = [];
  const sd: number[] = [];
  for (let i = w - 1; i < values.length; i++) {
    const win = values.slice(i - w + 1, i + 1);
    out.push(mean(win));
    sd.push(stdev(win));
  }
  return { mean: out, std: sd, start: w - 1 };
}

const extent = (xs: number[]): [number, number] => [Math.min(...xs), Math.max(...xs)];

/** Fixed-decimal formatter for chips and prose (0.3000004 never survives). */
function fx(v: number, d = 1): string {
  return Number.isFinite(v) ? Number(v.toFixed(d)).toString() : "—";
}

/** Emit a Python list literal (ints stay ints, floats get 1 decimal, strings are quoted). */
const pyList = (xs: Array<string | number>): string =>
  `[${xs.map((v) => (typeof v === "number" ? (Number.isInteger(v) ? String(v) : fx(v, 1)) : `"${v}"`)).join(", ")}]`;

/** Round up to a pleasing axis maximum (1 · 1.5 · 2 · 2.5 · 3 · 4 · 5 · 7.5 × 10^k). */
function niceCeil(v: number): number {
  const p = Math.pow(10, Math.floor(Math.log10(Math.max(v, 1))));
  for (const m of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) {
    if (m * p >= v) return m * p;
  }
  return 10 * p;
}

/** Reorder indices by descending value (or keep natural order). */
function orderIdx(values: number[], sorted: boolean): number[] {
  const idx = values.map((_, i) => i);
  return sorted ? [...idx].sort((a, b) => values[b] - values[a]) : idx;
}

// ---------------------------------------------------------------------------
// variant plumbing — the three libraries, one caption policy
// ---------------------------------------------------------------------------

type VizLib = "matplotlib" | "seaborn" | "plotly";

const VARIANT_OPTIONS: Array<{ value: VizLib; label: string }> = [
  { value: "matplotlib", label: "matplotlib" },
  { value: "seaborn", label: "seaborn" },
  { value: "plotly", label: "plotly" },
];

/** matplotlib tabs really execute here. */
const CAPTION_LIVE =
  "matplotlib ships in the browser engine — Run executes exactly this code and returns the real figure. The engine's PRNG stream differs from the preview's, so random digits land close, never identical.";

/** Fixed-data demos match the preview digit for digit. */
const CAPTION_FIXED =
  "matplotlib ships in the browser engine — Run executes exactly this code against the same deterministic numbers the preview is showing.";

/** seaborn / plotly tabs are take-home code. */
const captionNote = (lib: string): string =>
  `${lib} is not bundled in the browser engine — run this on your own machine; the interactive preview shows the design.`;

const MPK = (variant: VizLib) => (variant === "matplotlib" ? ["matplotlib"] : []);

/** Shared amber-forward series colours (CSS tokens resolve in both themes). */
const C = {
  amber: "var(--dv-viz-11)",
  rose: "var(--dv-viz-4)",
  cyan: "var(--dv-viz-5)",
  blue: "var(--dv-viz-7)",
  violet: "var(--dv-viz-2)",
  emerald: "var(--dv-viz-9)",
};

/** The same ramp as hex, for Python code (matplotlib cannot read CSS vars). */
const PY_HEX = { amber: "#E3A669", rose: "#E08BA0", blue: "#6FAEEA", cyan: "#57BDCE", violet: "#A98BDF", emerald: "#4FC492" };

// ---------------------------------------------------------------------------
// seeded datasets — every number below is reproducible from its seed
// ---------------------------------------------------------------------------

/** 140 exam scores: two gaussian cohorts (passed the bar / did not). */
function examScores(n: number, seed: number): { passed: number[]; failed: number[] } {
  const rng = mulberry32(seed);
  const cut = Math.round(n * 0.68);
  const draw = (m: number, s: number): number => Math.min(100, Math.max(0, m + s * gauss(rng)));
  return {
    passed: Array.from({ length: cut }, () => draw(74.2, 6.8)),
    failed: Array.from({ length: n - cut }, () => draw(47.5, 9.1)),
  };
}

const EXAM = examScores(140, 11);

/** Ad spend vs sales: one latent linear signal, three channels, seeded noise. */
const CHANNELS = ["search", "social", "print"] as const;
const CHANNEL_OFFSET = [0, 9, -7];
const AD_BASE = 18;
const AD_SLOPE = 2.4;
const AD_SIGMA = 4.4;

function adspendVsSales(n: number, seed: number): { xs: number[]; eps: number[]; channel: number[] } {
  const rng = mulberry32(seed);
  const xs: number[] = [];
  const eps: number[] = [];
  const channel: number[] = [];
  for (let i = 0; i < n; i++) {
    channel.push(Math.floor(rng() * 3));
    xs.push(4 + rng() * 16);
    eps.push(gauss(rng));
  }
  return { xs, eps, channel };
}

const AD = adspendVsSales(90, 23);

/** Sales at point i under a live noise multiplier (deterministic). */
const salesAt = (i: number, noise: number): number =>
  AD_BASE + AD_SLOPE * AD.xs[i] + CHANNEL_OFFSET[AD.channel[i]] + AD_SIGMA * noise * AD.eps[i];

/** 4 quarters × 3 product lines, seeded growth curves. */
function quarterlyRevenue(seed: number): { quarters: string[]; series: Array<{ name: string; values: number[]; color: string }> } {
  const rng = mulberry32(seed);
  const lines = [
    { name: "notebooks", base: 212, grow: 0.11, color: C.amber },
    { name: "courses", base: 166, grow: 0.13, color: C.blue },
    { name: "labs", base: 94, grow: 0.16, color: C.violet },
  ];
  return {
    quarters: ["Q1", "Q2", "Q3", "Q4"],
    series: lines.map((l) => ({
      name: l.name,
      color: l.color,
      values: ["Q1", "Q2", "Q3", "Q4"].map((_, q) => Math.round(l.base * Math.pow(1 + l.grow, q) + (rng() - 0.5) * 12)),
    })),
  };
}

const REVENUE = quarterlyRevenue(31);

/** 8 course tracks by learner-hours (thousands), seeded jitter on ranks. */
function categoryData(seed: number): Array<{ label: string; value: number }> {
  const rng = mulberry32(seed);
  const base: Array<[string, number]> = [
    ["NumPy", 312],
    ["pandas", 288],
    ["matplotlib", 246],
    ["scikit-learn", 224],
    ["PyTorch", 205],
    ["plotly", 168],
    ["seaborn", 152],
    ["statsmodels", 87],
  ];
  return base.map(([label, v]) => ({ label, value: Math.round(v + (rng() - 0.5) * 16) }));
}

const CATEGORIES = categoryData(17);

/** 90 days of web traffic: linear trend + 7-day seasonality + noise. */
function webTraffic(days: number, seed: number): number[] {
  const rng = mulberry32(seed);
  return Array.from({ length: days }, (_, d) =>
    Math.max(80, Math.round(640 + 3.1 * d + 88 * Math.sin((d / 7) * Math.PI * 2 - Math.PI / 2) + (rng() - 0.5) * 120)),
  );
}

const TRAFFIC = webTraffic(90, 77);

/** A 2-factor marketing model, 150 rows × 6 metrics — real correlations. */
const METRIC_LABELS = ["ad spend", "sessions", "signups", "conv %", "order $", "returns"];
const METRIC_RECIPE: Array<[number, number, number, number]> = [
  // [mean, f1 load (marketing push), f2 load (product quality), noise sd]
  [40, 6.0, 0, 2.0], // ad spend ($k)
  [5.2, 0.9, 0, 0.18], // sessions (M)
  [9.0, 2.2, 0, 0.8], // signups (k)
  [3.1, 0, 0.55, 0.5], // conversion (%)
  [62, 0, 9.0, 7.0], // avg order ($)
  [40, 0, -7.5, 6.0], // returns per 1k orders
];

function metricSample(n: number, seed: number): number[][] {
  const rng = mulberry32(seed);
  const f1 = Array.from({ length: n }, () => gauss(rng));
  const f2 = Array.from({ length: n }, () => gauss(rng));
  const e = Array.from({ length: 6 }, () => Array.from({ length: n }, () => gauss(rng)));
  return METRIC_RECIPE.map(([m, l1, l2, sd], k) =>
    Array.from({ length: n }, (_, i) => m + l1 * f1[i] + l2 * f2[i] + sd * e[k][i]),
  );
}

const METRIC_COLS = metricSample(150, 52);

function corrMatrix(cols: number[][], method: "pearson" | "spearman"): number[][] {
  const use = method === "spearman" ? cols.map(ranks) : cols;
  return use.map((a) => use.map((b) => Math.round(pearson(a, b) * 1000) / 1000));
}

const CORR = {
  pearson: corrMatrix(METRIC_COLS, "pearson"),
  spearman: corrMatrix(METRIC_COLS, "spearman"),
};

/** iris-like: 3 species × 4 features × 50 samples, within-group correlations
 *  induced by a shared per-sample size factor z. */
const IRIS_FEATURES = ["sepal L", "sepal W", "petal L", "petal W"];
const IRIS_LOAD = [0.55, -0.2, 0.7, 0.7]; // how much each feature rides z

function irisLike(seed: number): { features: string[]; groups: Array<{ name: string; color: string; samples: number[][] }> } {
  const rng = mulberry32(seed);
  const specs = [
    { name: "setosa", mean: [5.01, 3.42, 1.46, 0.24], sd: [0.35, 0.38, 0.17, 0.1], color: C.cyan },
    { name: "versicolor", mean: [5.94, 2.77, 4.29, 1.33], sd: [0.51, 0.31, 0.47, 0.2], color: C.amber },
    { name: "virginica", mean: [6.59, 2.97, 5.55, 1.98], sd: [0.64, 0.32, 0.55, 0.27], color: C.rose },
  ];
  return {
    features: IRIS_FEATURES,
    groups: specs.map((sp) => ({
      name: sp.name,
      color: sp.color,
      samples: Array.from({ length: 50 }, () => {
        const z = gauss(rng);
        return sp.mean.map((m, k) => {
          const lk = IRIS_LOAD[k];
          return m + sp.sd[k] * (lk * z + Math.sqrt(1 - lk * lk) * gauss(rng));
        });
      }),
    })),
  };
}

const IRIS = irisLike(33);

// ---------------------------------------------------------------------------
// local renderers — compact SVG pieces the graphkit kit does not cover:
// an overlaid two-group histogram, a grouped/stacked bar frame, a Cleveland
// dot plot and a pairs-plot grid. All deterministic, all computed live.
// ---------------------------------------------------------------------------

interface HistGroup {
  name: string;
  values: number[];
  color: string;
}

/** Overlaid histogram with shared bins, per-group means, optional rug strip
 *  and a plotly-style hover tooltip that reports real bin counts. */
function OverlayHist({
  groups,
  bins,
  rug = false,
  height = 272,
  xLabel,
  yLabel,
}: {
  groups: HistGroup[];
  bins: number;
  rug?: boolean;
  height?: number;
  xLabel?: string;
  yLabel?: string;
}) {
  const W = 640;
  const H = height;
  const padL = 48;
  const padR = 16;
  const padT = 20;
  const padB = 40;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const [hover, setHover] = useState<number | null>(null);

  const all = groups.flatMap((g) => g.values);
  const [lo, hi] = extent(all);
  const span = hi - lo || 1;
  const counts = groups.map((g) => counts1d(g.values, bins, lo, hi));
  const yMax = Math.max(4, ...counts.flat());
  const x = (v: number) => padL + ((v - lo) / span) * plotW;
  const y = (c: number) => padT + plotH * (1 - c / yMax);
  const binW = plotW / bins;
  const overlay = groups.length > 1;

  const onMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const b = Math.floor((px - padL) / binW);
    setHover(b >= 0 && b < bins ? b : null);
  };

  const xTicks = Array.from({ length: 7 }, (_, i) => lo + (span * i) / 6);
  const yStep = Math.max(1, Math.ceil(yMax / 4));

  const tip = hover !== null ? { x: x(lo + (hover + 0.5) * (span / bins)), lines: groups.map((g, i) => ({ name: g.name, color: g.color, c: counts[i][hover] })) } : null;

  return (
    <div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        role="img"
        aria-label={`overlaid histogram, ${bins} bins, ${all.length} observations`}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        {/* gridlines + y ticks */}
        {Array.from({ length: Math.floor(yMax / yStep) + 1 }, (_, k) => k * yStep).map((v) => (
          <g key={v}>
            <line x1={padL} y1={y(v)} x2={W - padR} y2={y(v)} stroke="currentColor" strokeWidth={1} opacity={0.12} />
            <text x={padL - 8} y={y(v) + 3} textAnchor="end" className="fill-current font-mono text-[10px]" opacity={0.55}>
              {v}
            </text>
          </g>
        ))}
        {/* bars (overlaid translucent) */}
        {groups.map((g, gi) =>
          counts[gi].map((c, b) => {
            const on = hover === b;
            return (
              <rect
                key={`${g.name}-${b}`}
                x={x(lo + b * (span / bins)) + 0.8}
                y={y(c)}
                width={Math.max(binW - 1.6, 1)}
                height={Math.max(y(0) - y(c), 0)}
                rx={2}
                fill={g.color}
                opacity={on ? 0.92 : overlay ? 0.5 : 0.72}
                stroke={g.color}
                strokeWidth={on ? 1.3 : 0.6}
              />
            );
          }),
        )}
        {/* per-group mean lines */}
        {groups.map((g, gi) => {
          const m = mean(g.values);
          return (
            <g key={`mean-${g.name}`}>
              <line x1={x(m)} y1={padT - 4} x2={x(m)} y2={padT + plotH} stroke={g.color} strokeWidth={1.4} strokeDasharray="5 4" opacity={0.95} />
              <text
                x={x(m) + (gi === 0 ? -5 : 5)}
                y={padT + 2}
                textAnchor={gi === 0 ? "end" : "start"}
                className="fill-current font-mono text-[9.5px]"
                opacity={0.8}
              >
                {g.name} μ {fx(m, 1)}
              </text>
            </g>
          );
        })}
        {/* rug strip: one tick per raw observation */}
        {rug &&
          groups.flatMap((g, gi) =>
            g.values.map((v, i) => (
              <line
                key={`rug-${gi}-${i}`}
                x1={x(v)}
                y1={padT + plotH}
                x2={x(v)}
                y2={padT + plotH + 7}
                stroke={g.color}
                strokeWidth={1.1}
                opacity={0.45}
              />
            )),
          )}
        {/* x axis */}
        <line x1={padL} y1={padT + plotH} x2={W - padR} y2={padT + plotH} stroke="currentColor" strokeWidth={1.2} opacity={0.4} />
        {xTicks.map((v, i) => (
          <g key={i}>
            <line x1={x(v)} y1={padT + plotH} x2={x(v)} y2={padT + plotH + 4} stroke="currentColor" strokeWidth={1} opacity={0.4} />
            <text x={x(v)} y={padT + plotH + 15} textAnchor="middle" className="fill-current font-mono text-[10px]" opacity={0.55}>
              {fx(v, 0)}
            </text>
          </g>
        ))}
        {xLabel && (
          <text x={W - padR} y={H - 5} textAnchor="end" className="fill-current text-[10.5px] font-semibold" opacity={0.6}>
            {xLabel}
          </text>
        )}
        {yLabel && (
          <text transform={`rotate(-90 12 ${padT + plotH / 2})`} x={12} y={padT + plotH / 2} textAnchor="middle" className="fill-current text-[10.5px] font-semibold" opacity={0.6}>
            {yLabel}
          </text>
        )}
        {/* hover tooltip — the counts are the real bin counts */}
        {tip &&
          (() => {
            const total = tip.lines.reduce((s, l) => s + l.c, 0);
            const tw = 158;
            const th = 20 + tip.lines.length * 14 + (overlay ? 14 : 0);
            const tx = Math.min(Math.max(tip.x - tw / 2, padL), W - padR - tw);
            const ty = padT + 6;
            return (
              <g pointerEvents="none">
                <rect x={tx} y={ty} width={tw} height={th} rx={6} fill="#0C0E13" opacity={0.94} />
                <text x={tx + 10} y={ty + 14} className="fill-current font-mono text-[9.5px]" fill="#C9CEDA">
                  [{fx(lo + hover! * (span / bins), 1)}, {fx(lo + (hover! + 1) * (span / bins), 1)})
                </text>
                {tip.lines.map((l, i) => (
                  <g key={l.name}>
                    <circle cx={tx + 14} cy={ty + 26 + i * 14} r={3} fill={l.color} />
                    <text x={tx + 22} y={ty + 29 + i * 14} className="fill-current font-mono text-[9.5px]" fill="#C9CEDA">
                      {l.name}: {l.c} ({((l.c / all.length) * 100).toFixed(1)}%)
                    </text>
                  </g>
                ))}
                {overlay && (
                  <text x={tx + 10} y={ty + th - 5} className="fill-current font-mono text-[9.5px]" fill="#9AA3B5">
                    total {total} in bin
                  </text>
                )}
              </g>
            );
          })()}
      </svg>
      <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 px-2">
        {groups.map((g) => (
          <span key={g.name} className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-2">
            <span className="inline-block h-2 w-2 rounded-full" style={{ background: g.color }} />
            {g.name} · n = {g.values.length}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Grouped vs stacked bars over a small fixed set of categories — a compact
 *  honest renderer: hover a column for the full breakdown. */
function GroupedStackedBars({
  categories,
  series,
  mode,
  height = 296,
}: {
  categories: string[];
  series: Array<{ name: string; values: number[]; color: string }>;
  mode: "grouped" | "stacked";
  height?: number;
}) {
  const W = 640;
  const H = height;
  const padL = 54;
  const padR = 16;
  const padT = 14;
  const padB = 44;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const [hover, setHover] = useState<number | null>(null);

  const totals = categories.map((_, c) => series.reduce((s, sr) => s + sr.values[c], 0));
  const vMax = mode === "stacked" ? Math.max(...totals) : Math.max(...series.flatMap((s) => s.values));
  const yTop = niceCeil(vMax * 1.06);
  const gw = plotW / categories.length;
  const y = (v: number) => padT + plotH * (1 - v / yTop);

  return (
    <div>
      <div className="mb-1 flex flex-wrap items-center gap-x-4 gap-y-1 px-1">
        {series.map((s) => (
          <span key={s.name} className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-2">
            <span className="inline-block h-2.5 w-2.5 rounded-[3px]" style={{ background: s.color }} />
            {s.name}
          </span>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${mode} bar chart of ${series.map((s) => s.name).join(", ")}`}>
        {Array.from({ length: 5 }, (_, k) => (yTop / 4) * k).map((v) => (
          <g key={v}>
            <line x1={padL} y1={y(v)} x2={W - padR} y2={y(v)} stroke="currentColor" strokeWidth={1} opacity={0.12} />
            <text x={padL - 8} y={y(v) + 3} textAnchor="end" className="fill-current font-mono text-[10px]" opacity={0.55}>
              {fx(v, 0)}
            </text>
          </g>
        ))}
        {categories.map((cat, c) => {
          const on = hover === c;
          const catX = padL + c * gw;
          return (
            <g
              key={cat}
              onPointerEnter={() => setHover(c)}
              onPointerLeave={() => setHover(null)}
              tabIndex={0}
              role="button"
              aria-label={`${cat}: ${series.map((s) => `${s.name} ${s.values[c]}`).join(", ")}, total ${totals[c]}`}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") setHover(hover === c ? null : c);
              }}
            >
              {on && <rect x={catX} y={padT} width={gw} height={plotH} fill="currentColor" opacity={0.05} rx={4} />}
              {mode === "grouped"
                ? (() => {
                    const slot = gw * 0.72;
                    const bw = slot / series.length;
                    const x0 = catX + (gw - slot) / 2;
                    return series.map((s, k) => (
                      <g key={s.name}>
                        <rect
                          x={x0 + k * bw + 1.5}
                          y={y(s.values[c])}
                          width={Math.max(bw - 3, 1)}
                          height={Math.max(y(0) - y(s.values[c]), 0)}
                          rx={3}
                          fill={s.color}
                          opacity={on ? 1 : 0.85}
                          className="gk-grow"
                          style={{ animationDelay: `${(c * series.length + k) * 0.05}s`, transformOrigin: `0px ${y(0)}px` }}
                        />
                        <text x={x0 + k * bw + bw / 2} y={y(s.values[c]) - 5} textAnchor="middle" className="fill-current font-mono text-[9px]" opacity={0.7}>
                          {fx(s.values[c], 0)}
                        </text>
                      </g>
                    ));
                  })()
                : (() => {
                    const bw = gw * 0.5;
                    const x0 = catX + (gw - bw) / 2;
                    let bottom = 0;
                    return series.map((s, k) => {
                      const yb = bottom;
                      bottom += s.values[c];
                      return (
                        <rect
                          key={s.name}
                          x={x0}
                          y={y(bottom)}
                          width={bw}
                          height={Math.max(y(yb) - y(bottom), 0)}
                          rx={k === series.length - 1 ? 4 : 0}
                          fill={s.color}
                          opacity={on ? 1 : 0.88}
                        />
                      );
                    });
                  })()}
              {mode === "stacked" && (
                <text x={catX + gw / 2} y={y(totals[c]) - 6} textAnchor="middle" className="fill-current font-mono text-[9.5px] font-semibold" opacity={0.8}>
                  {fx(totals[c], 0)}
                </text>
              )}
              <text x={catX + gw / 2} y={padT + plotH + 16} textAnchor="middle" className="fill-current text-[10.5px] font-semibold" opacity={on ? 0.95 : 0.6}>
                {cat}
              </text>
            </g>
          );
        })}
        <line x1={padL} y1={y(0)} x2={W - padR} y2={y(0)} stroke="currentColor" strokeWidth={1.2} opacity={0.4} />
        <text x={W - padR} y={H - 6} textAnchor="end" className="fill-current text-[10.5px] font-semibold" opacity={0.6}>
          revenue ($k)
        </text>
        {hover !== null && (
          <g pointerEvents="none">
            <rect x={W - 172} y={padT + 4} width={158} height={26 + series.length * 13} rx={6} fill="#0C0E13" opacity={0.94} />
            <text x={W - 162} y={padT + 18} className="fill-current font-mono text-[9.5px] font-semibold" fill="#E4E4E7">
              {categories[hover]} · total {fx(totals[hover], 0)}
            </text>
            {series.map((s, i) => (
              <g key={s.name}>
                <rect x={W - 160} y={padT + 26 + i * 13} width={8} height={8} rx={2} fill={s.color} />
                <text x={W - 148} y={padT + 34 + i * 13} className="fill-current font-mono text-[9.5px]" fill="#C9CEDA">
                  {s.name} {fx(s.values[hover], 0)}
                </text>
              </g>
            ))}
          </g>
        )}
      </svg>
    </div>
  );
}

/** Cleveland dot plot — a line from zero and a dot at the value, one row per
 *  category. Reads values by position instead of bar area. */
function DotPlot({
  items,
  color,
  unit = "",
}: {
  items: Array<{ label: string; value: number }>;
  color: string;
  unit?: string;
}) {
  const W = 640;
  const rowH = 34;
  const padL = 130;
  const padR = 66;
  const padT = 10;
  const padB = 34;
  const H = padT + items.length * rowH + padB;
  const [hover, setHover] = useState<number | null>(null);
  const vmax = Math.max(...items.map((d) => d.value)) * 1.12 || 1;
  const x = (v: number) => padL + (v / vmax) * (W - padL - padR);
  const ticks = Array.from({ length: 5 }, (_, i) => (vmax * i) / 4);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`dot plot: ${items.map((d) => `${d.label} ${d.value}`).join(", ")}`}>
      {items.map((d, i) => {
        const cy = padT + i * rowH + rowH / 2;
        const on = hover === i;
        return (
          <g
            key={d.label}
            onPointerEnter={() => setHover(i)}
            onPointerLeave={() => setHover(null)}
            tabIndex={0}
            role="button"
            aria-label={`${d.label}: ${d.value}${unit}`}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") setHover(hover === i ? null : i);
            }}
          >
            {on && <rect x={2} y={cy - rowH / 2 + 2} width={W - 6} height={rowH - 4} rx={6} fill="currentColor" opacity={0.05} />}
            <text x={padL - 12} y={cy + 3.5} textAnchor="end" className="fill-current text-[11px] font-medium" opacity={on ? 0.95 : 0.65}>
              {d.label}
            </text>
            <line x1={x(0)} y1={cy} x2={x(d.value)} y2={cy} stroke="currentColor" strokeWidth={on ? 2.4 : 1.6} opacity={on ? 0.4 : 0.22} strokeLinecap="round" />
            <circle cx={x(d.value)} cy={cy} r={on ? 7 : 5.4} fill={color} stroke={color} strokeWidth={on ? 2 : 0} opacity={on ? 1 : 0.9} />
            <text x={x(d.value) + 12} y={cy + 3.5} className="fill-current font-mono text-[10.5px] font-semibold" opacity={on ? 1 : 0.75}>
              {fx(d.value, 0)}
              {unit}
            </text>
          </g>
        );
      })}
      {/* axis */}
      <line x1={x(0)} y1={padT} x2={x(0)} y2={H - padB + 6} stroke="currentColor" strokeWidth={1.2} opacity={0.4} />
      <line x1={x(0)} y1={H - padB + 6} x2={W - padR} y2={H - padB + 6} stroke="currentColor" strokeWidth={1.2} opacity={0.4} />
      {ticks.map((v, i) => (
        <g key={i}>
          <line x1={x(v)} y1={H - padB + 6} x2={x(v)} y2={H - padB + 10} stroke="currentColor" strokeWidth={1} opacity={0.4} />
          <text x={x(v)} y={H - padB + 22} textAnchor="middle" className="fill-current font-mono text-[10px]" opacity={0.55}>
            {fx(v, 0)}
          </text>
        </g>
      ))}
      <text x={W - padR} y={H - 4} textAnchor="end" className="fill-current text-[10.5px] font-semibold" opacity={0.6}>
        learner hours (k{unit})
      </text>
    </svg>
  );
}

/** Pairs-plot cell: scatter for off-diagonal pairs, mini overlaid histogram
 *  on the diagonal, live Pearson r in the corner. */
function PairsCell({
  diag,
  groups,
  limX,
  limY,
  r,
  xName,
  yName,
}: {
  diag: boolean;
  groups: Array<{ name: string; color: string; samples: number[][] }>;
  limX: [number, number];
  limY: [number, number];
  r: number;
  xName: string;
  yName: string;
}) {
  const sx = (v: number) => 4 + (92 * (v - limX[0])) / (limX[1] - limX[0] || 1);
  const sy = (v: number) => 96 - (92 * (v - limY[0])) / (limY[1] - limY[0] || 1);
  const diagCounts = diag
    ? groups.map((g) => {
        const vals = g.samples.map((s) => s[0]);
        return { color: g.color, counts: counts1d(vals, 12, limX[0], limX[1]) };
      })
    : [];
  const diagMax = Math.max(1, ...diagCounts.flatMap((d) => d.counts));

  return (
    <div
      className="relative aspect-square rounded-md border border-border-subtle bg-surface-inset/50"
      aria-label={diag ? `marginal histogram of ${xName}` : `scatter ${yName} versus ${xName}, r ${fx(r, 2)}`}
    >
      <svg viewBox="0 0 100 100" className="h-full w-full">
        {diag
          ? diagCounts.map((d, k) =>
              d.counts.map((c, b) => (
                <rect
                  key={`${k}-${b}`}
                  x={4 + (92 * b) / 12 + 0.4}
                  y={96 - (92 * c) / diagMax}
                  width={92 / 12 - 0.8}
                  height={(92 * c) / diagMax}
                  fill={d.color}
                  opacity={0.45}
                />
              )),
            )
          : groups.map((g, gi) =>
              g.samples.map((s, i) => (
                <circle key={`${gi}-${i}`} cx={sx(s[1])} cy={sy(s[0])} r={1.55} fill={g.color} opacity={0.8} />
              )),
            )}
      </svg>
      {!diag && (
        <span className="pointer-events-none absolute left-1 top-0.5 font-mono text-[8.5px] font-semibold tabular-nums text-ink-3">
          r {fx(r, 2)}
        </span>
      )}
    </div>
  );
}

/** The pairs plot: n×n grid of mini scatters, diagonal marginals, left and
 *  bottom rails name the features. Pooled groups collapse to one hue. */
function PairsGrid({
  data,
  featIdx,
  colorByGroup,
}: {
  data: { features: string[]; groups: Array<{ name: string; color: string; samples: number[][] }> };
  featIdx: number[];
  colorByGroup: boolean;
}) {
  const n = featIdx.length;
  const pooled = featIdx.map((fi) => data.groups.flatMap((g) => g.samples.map((s) => s[fi])));
  const lims = pooled.map((col) => {
    const [a, b] = extent(col);
    const pad = (b - a) * 0.07 || 0.1;
    return [a - pad, b + pad] as [number, number];
  });

  const visibleGroups: Array<{ name: string; color: string; samples: number[][] }> = colorByGroup
    ? data.groups
    : [{ name: "all samples", color: C.amber, samples: data.groups.flatMap((g) => g.samples) }];

  return (
    <div
      className="grid w-full gap-[3px]"
      style={{ gridTemplateColumns: `1.3rem repeat(${n}, minmax(0, 1fr))` }}
      role="group"
      aria-label="pairs plot grid of mini scatters with marginal histograms on the diagonal"
    >
      <div />
      {featIdx.map((fj) => (
        <div key={`h-${fj}`} className="truncate pb-0.5 text-center font-mono text-[9px] font-semibold text-ink-3">
          {data.features[fj]}
        </div>
      ))}
      {featIdx.map((fi, i) => (
        <Fragment key={`row-${fi}`}>
          <div
            className="flex items-center justify-center font-mono text-[9px] font-semibold text-ink-3"
            style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
          >
            {data.features[fi]}
          </div>
          {featIdx.map((fj, j) => {
            const rowSamples = visibleGroups.map((g) => ({
              ...g,
              samples: g.samples.map((s) => [s[fi], s[fj]] as [number, number] & number[]),
            }));
            return (
              <PairsCell
                key={`cell-${fi}-${fj}`}
                diag={i === j}
                groups={rowSamples}
                limX={lims[j]}
                limY={lims[i]}
                r={pearson(pooled[i], pooled[j])}
                xName={data.features[fj]}
                yName={data.features[fi]}
              />
            );
          })}
        </Fragment>
      ))}
    </div>
  );
}

/** Multi-select chips for the pairs-plot feature subset (min 2, max all). */
function FeatureChips({
  options,
  active,
  onToggle,
}: {
  options: string[];
  active: boolean[];
  onToggle: (i: number) => void;
}) {
  return (
    <div>
      <span className="mb-1.5 block text-[12px] font-semibold text-ink-2">features in the grid (2–4)</span>
      <div className="flex flex-wrap gap-1" role="group" aria-label="feature subset">
        {options.map((o, i) => (
          <button
            key={o}
            type="button"
            aria-pressed={active[i]}
            onClick={() => onToggle(i)}
            className={cn(
              "rounded-lg border px-2.5 py-1 font-mono text-[11.5px] font-semibold transition-colors",
              active[i]
                ? "border-viz-1/60 bg-viz-1/15 text-ink"
                : "border-border-subtle bg-surface text-ink-3 hover:border-viz-1/40 hover:text-ink",
            )}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 1 · distributions — histogram + overlay stats
// ---------------------------------------------------------------------------

export function DistributionsDemo() {
  const [variant, setVariant] = useState<VizLib>("matplotlib");
  const [bins, setBins] = useState(18);
  const [both, setBoth] = useState(true);
  const [rug, setRug] = useState(false);

  const groups: HistGroup[] = both
    ? [
        { name: "passed", values: EXAM.passed, color: C.amber },
        { name: "failed", values: EXAM.failed, color: C.rose },
      ]
    : [{ name: "passed", values: EXAM.passed, color: C.amber }];

  const all = both ? [...EXAM.passed, ...EXAM.failed] : [...EXAM.passed];
  const [lo, hi] = extent(all);
  const binWidth = (hi - lo) / bins;
  const gap = mean(EXAM.passed) - mean(EXAM.failed);
  const nPass = EXAM.passed.length;
  const nFail = EXAM.failed.length;

  const code = useMemo(() => {
    if (variant === "matplotlib") {
      return `import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(11)            # same recipe as the preview
passed = rng.normal(74.2, 6.8, ${nPass})    # students who cleared the bar
failed = rng.normal(47.5, 9.1, ${nFail})    # students who did not

fig, ax = plt.subplots(figsize=(7.4, 4.2))
ax.hist(passed, bins=${bins}, alpha=0.85, color="${PY_HEX.amber}", edgecolor="white", label="passed")
${both ? `ax.hist(failed, bins=${bins}, alpha=0.85, color="${PY_HEX.rose}", edgecolor="white", label="failed")` : "# single-group view — only the passed cohort is drawn"}
ax.axvline(passed.mean(), color="#B4762E", ls="--", lw=1.3)
${both ? 'ax.axvline(failed.mean(), color="#B04A63", ls="--", lw=1.3)' : ""}
${rug ? `ax.plot(np.r_[passed${both ? ", failed" : ""}], np.full(${all.length}, -0.5), "|", color="#888888", ms=8)
ax.set_ylim(-1.5, ax.get_ylim()[1])        # headroom for the rug strip` : "# rug: seaborn draws it in one call — sns.rugplot(x=score)"}
ax.set(xlabel="exam score", ylabel="students", title=f"two cohorts, one grade axis - ${bins} bins")
ax.legend()
print(f"passed {passed.mean():.1f} ± {passed.std():.1f} · failed {failed.mean():.1f} ± {failed.std():.1f}")
plt.show()`;
    }
    if (variant === "seaborn") {
      return `import numpy as np
import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt

rng = np.random.default_rng(11)
score = np.r_[rng.normal(74.2, 6.8, ${nPass}), rng.normal(47.5, 9.1, ${nFail})]
outcome = ["passed"] * ${nPass} + ["failed"] * ${nFail}
df = pd.DataFrame({"score": score, "outcome": outcome})

# one call: overlaid histograms + KDE curves + pastel palette
${both ? `sns.histplot(data=df, x="score", hue="outcome", bins=${bins}, kde=True, palette="pastel", alpha=0.55)` : `sns.histplot(data=df[df["outcome"] == "passed"], x="score", bins=${bins}, kde=True, color="${PY_HEX.amber}")`}
${rug ? `sns.rugplot(data=df, x="score"${both ? ", hue=\"outcome\"" : ""}, height=0.05)   # one tick per raw score` : "# rug strip: sns.rugplot(data=df, x=\"score\", height=0.05)"}
plt.xlabel("exam score")
plt.show()`;
    }
    return `import numpy as np
import pandas as pd
import plotly.express as px

rng = np.random.default_rng(11)
score = np.r_[rng.normal(74.2, 6.8, ${nPass}), rng.normal(47.5, 9.1, ${nFail})]
outcome = ["passed"] * ${nPass} + ["failed"] * ${nFail}
df = pd.DataFrame({"score": score, "outcome": outcome})

fig = px.histogram(${both ? "df" : 'df[df["outcome"] == "passed"]'}, x="score"${both ? ', color="outcome"' : ""}, nbins=${bins},
                   barmode="overlay", opacity=0.75${rug ? ', marginal="rug"' : ""})
fig.update_layout(xaxis_title="exam score", yaxis_title="students", bargap=0.03)
fig.show()   # hover any bar: plotly reports the exact count in that bin`;
  }, [variant, bins, both, rug, nPass, nFail, all.length]);

  return (
    <DemoFrame
      lib="plotting"
      eyebrow="plotting · chart families · 01/07"
      title="Distributions — ask one variable about its shape"
      subtitle="140 exam scores in two cohorts. Same data, three library spellings: matplotlib's plt.hist, seaborn's histplot with KDE, plotly's hoverable px.histogram."
      controls={
        <>
          <ChipsCtl label="library" value={variant} options={VARIANT_OPTIONS} onChange={setVariant} />
          <RangeCtl
            label="bins"
            value={bins}
            min={5}
            max={40}
            onChange={setBins}
            hint={`bin width ${fx(binWidth, 1)} points — too few bins merge the two modes, too many shred the counts`}
          />
          <ToggleCtl
            label="overlay both cohorts"
            value={both}
            onChange={setBoth}
            hint="Off: one clean single-hue histogram. On: two translucent histograms share the same bins."
          />
          <ToggleCtl
            label="rug ticks"
            value={rug}
            onChange={setRug}
            hint="One tick per raw score under the axis — seaborn's sns.rugplot, drawn by hand in the preview."
          />
        </>
      }
      viz={
        <Stage>
          <OverlayHist groups={groups} bins={bins} rug={rug} xLabel="exam score" yLabel="students" />
          <div className="mt-5">
            <BoxPlot
              groups={groups}
              title="five-number summary by cohort"
              subtitle="the same data, compressed to quartiles — hover a box for its exact numbers"
              eyebrow="plotting · distributions"
              xLabel="exam score"
              surface="paper"
              aspect={2.2}
            />
          </div>
          <div className="mt-4">
            <StatChips
              tone={C.amber}
              items={[
                { label: "n", value: String(all.length) },
                { label: "μ passed", value: fx(mean(EXAM.passed), 1) },
                ...(both ? [{ label: "μ failed", value: fx(mean(EXAM.failed), 1) }] : []),
                { label: "gap", value: `${fx(gap, 1)} pts` },
                { label: "pooled σ", value: fx(stdev(all), 1) },
              ]}
            />
          </div>
        </Stage>
      }
      code={code}
      packages={MPK(variant)}
      codeCaption={variant === "matplotlib" ? CAPTION_LIVE : captionNote(variant)}
      explanation={
        <>
          <p>
            Reach for a histogram when you have <strong>one variable and a question about its shape</strong>: is it
            unimodal, skewed, fat-tailed, split? Here the passed cohort centres on{" "}
            <span className="font-mono">μ = {fx(mean(EXAM.passed), 1)}</span> and the failed cohort on{" "}
            <span className="font-mono">μ = {fx(mean(EXAM.failed), 1)}</span> — a{" "}
            <span className="font-mono">{fx(gap, 1)}-point</span> gap the eye finds instantly in the twin peaks.
          </p>
          <p>
            The <strong>bins slider is the honest part of this family</strong>: at {bins} bins each bar spans{" "}
            {fx(binWidth, 1)} points. Drag toward 5 and the two cohorts blur into one lump; drag toward 40 and hover a
            bar — counts of 2 or 3 per bin, pure noise. There is no universally correct bin count; the preview's hover
            tooltip reports the real count so you can judge. The rug strip is the antidote to binning: every raw score
            returns as a tick.
          </p>
          <p>
            What histograms are bad at: <strong>comparing more than two or three groups</strong> (translucent overlays
            turn to mush), and <strong>individual values</strong> (a bin is a promise to forget which 2.9 went where).
            For many-group comparison use the box plot underneath — the same {all.length} scores compressed to
            quartiles. And a histogram never tells you about a <em>second</em> variable; that is the next studio.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 2 · relationships — scatter + fitted line
// ---------------------------------------------------------------------------

export function RelationshipsDemo() {
  const [variant, setVariant] = useState<VizLib>("matplotlib");
  const [noise, setNoise] = useState(1);
  const [byGroup, setByGroup] = useState(true);
  const [n, setN] = useState(72);

  const pts = useMemo(
    () => Array.from({ length: n }, (_, i) => ({ x: AD.xs[i], y: salesAt(i, noise), g: AD.channel[i] })),
    [n, noise],
  );
  const pooled = olsFit(pts);
  const perGroup = [0, 1, 2].map((k) => olsFit(pts.filter((p) => p.g === k)));

  const scatterGroups = byGroup
    ? CHANNELS.map((name, k) => ({
        name,
        color: [C.blue, C.amber, C.rose][k],
        points: pts
          .filter((p) => p.g === k)
          .map((p) => ({ x: p.x, y: p.y, label: `${name} · $${fx(p.x, 1)}k → $${fx(p.y, 1)}k sales` })),
      }))
    : [{ name: "all channels pooled", color: C.amber, points: pts.map((p) => ({ x: p.x, y: p.y })) }];

  const [xLo, xHi] = extent(pts.map((p) => p.x));

  const code = useMemo(() => {
    if (variant === "matplotlib") {
      return `import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(23)
n, noise = ${n}, ${fx(noise, 1)}
ad = 4 + rng.random(n) * 16                    # ad spend ($k)
channel = rng.integers(0, 3, n)                # 0 search · 1 social · 2 print
offset = np.where(channel == 1, 9.0, np.where(channel == 2, -7.0, 0.0))
sales = 18 + 2.4 * ad + offset + rng.normal(0, 4.4 * noise, n)

m, b = np.polyfit(ad, sales, 1)                # least squares, degree 1
r = np.corrcoef(ad, sales)[0, 1]
print(f"slope {m:.2f} · intercept {b:.1f} · r {r:.2f}")

fig, ax = plt.subplots(figsize=(7.2, 4.8))
${byGroup
        ? `ax.scatter(ad[channel == 0], sales[channel == 0], s=30, color="${PY_HEX.blue}", label="search")
ax.scatter(ad[channel == 1], sales[channel == 1], s=30, color="${PY_HEX.amber}", label="social")
ax.scatter(ad[channel == 2], sales[channel == 2], s=30, color="${PY_HEX.rose}", label="print")`
        : `ax.scatter(ad, sales, s=30, color="${PY_HEX.amber}", label="all channels")`}
xs = np.linspace(ad.min(), ad.max(), 48)
ax.plot(xs, m * xs + b, "--", lw=2, color="#8189DF", label=f"fit: y = {m:.2f}x + {b:.1f}")
ax.set(xlabel="ad spend ($k)", ylabel="sales ($k)")
ax.legend()
plt.show()`;
    }
    if (variant === "seaborn") {
      return `import numpy as np
import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt

rng = np.random.default_rng(23)
n = ${n}
ad = 4 + rng.random(n) * 16
channel = rng.integers(0, 3, n)
offset = np.where(channel == 1, 9.0, np.where(channel == 2, -7.0, 0.0))
sales = 18 + 2.4 * ad + offset + rng.normal(0, 4.4, n)
df = pd.DataFrame({"ad": ad, "sales": sales, "channel": channel})

# regplot = scatter + OLS line + bootstrap CI band in one call
sns.regplot(data=df, x="ad", y="sales", scatter_kws={"s": 28, "alpha": 0.75},
            line_kws={"color": "#8189DF"})
${byGroup ? '# per-channel fits and facets: sns.lmplot(data=df, x="ad", y="sales", hue="channel", col="channel")' : ""}
plt.xlabel("ad spend ($k)")
plt.show()`;
    }
    return `import numpy as np
import pandas as pd
import plotly.express as px

rng = np.random.default_rng(23)
n = ${n}
ad = 4 + rng.random(n) * 16
channel = rng.integers(0, 3, n)
offset = np.where(channel == 1, 9.0, np.where(channel == 2, -7.0, 0.0))
sales = 18 + 2.4 * ad + offset + rng.normal(0, 4.4, n)
df = pd.DataFrame({"ad": ad, "sales": sales, "channel": channel})

fig = px.scatter(df, x="ad", y="sales"${byGroup ? ', color="channel"' : ""}, opacity=0.75,
                 labels={"ad": "ad spend ($k)", "sales": "sales ($k)"})
fig.update_traces(marker={"size": 9})
# fitted line per trace: px.scatter(df, x="ad", y="sales", trendline="ols")  # needs statsmodels
fig.show()`;
  }, [variant, n, noise, byGroup]);

  return (
    <DemoFrame
      lib="plotting"
      eyebrow="plotting · chart families · 02/07"
      title="Relationships — two continuous variables, one straight line"
      subtitle="90 campaigns: ad spend vs sales across three channels. The dashed line is a real least-squares fit — slope, intercept and r are recomputed as you drag the controls."
      controls={
        <>
          <ChipsCtl label="library" value={variant} options={VARIANT_OPTIONS} onChange={setVariant} />
          <RangeCtl
            label="noise multiplier"
            value={noise}
            min={0.2}
            max={2}
            step={0.1}
            onChange={setNoise}
            format={(v) => `${fx(v, 1)}×`}
            hint="Scales the seeded noise (σ = $4.4k). Watch r fall as the cloud fattens."
          />
          <RangeCtl
            label="points"
            value={n}
            min={30}
            max={90}
            step={6}
            onChange={setN}
            hint="First n of the same seeded sample — more points, tighter fit."
          />
          <ToggleCtl
            label="colour by channel"
            value={byGroup}
            onChange={setByGroup}
            hint="Off: one pooled cloud and one pooled line. On: three clouds, a line each."
          />
        </>
      }
      viz={
        <Stage>
          <ScatterPlot
            groups={scatterGroups}
            title="ad spend vs sales"
            subtitle={`pooled OLS y = ${fx(pooled.slope, 2)}x + ${fx(pooled.intercept, 1)} · r = ${fx(pooled.r, 2)} — hover any point for its residuals`}
            eyebrow="plotting · relationships"
            xLabel="ad spend ($k)"
            yLabel="sales ($k)"
            surface="paper"
            aspect={1.5}
          />
          <div className="mt-4">
            <StatChips
              tone={C.amber}
              items={[
                { label: "n", value: String(n) },
                { label: "slope", value: `${fx(pooled.slope, 2)} $k / $1k` },
                { label: "intercept", value: `$${fx(pooled.intercept, 1)}k` },
                { label: "r", value: fx(pooled.r, 2) },
                { label: "r²", value: fx(pooled.r ** 2, 2) },
                { label: "x range", value: `$${fx(xLo, 1)}–${fx(xHi, 1)}k` },
              ]}
            />
          </div>
        </Stage>
      }
      code={code}
      packages={MPK(variant)}
      codeCaption={variant === "matplotlib" ? CAPTION_LIVE : captionNote(variant)}
      explanation={
        <>
          <p>
            Reach for a scatter plot when both variables are <strong>continuous and the question is association</strong>:
            does knowing x change my guess about y? The fitted line answers in units you can act on — here the pooled
            slope is <span className="font-mono">{fx(pooled.slope, 2)}</span>, so every extra $1k of ad spend moves
            sales by about ${fx(pooled.slope, 1)}k on average, with r = {fx(pooled.r, 2)} ({(pooled.r ** 2 * 100).toFixed(0)}% of
            the variance explained).
          </p>
          <p>
            The controls are the statistics lesson. Drag noise from 1.0× to 2.0× and watch r sink toward{" "}
            {fx(olsFit(Array.from({ length: 90 }, (_, i) => ({ x: AD.xs[i], y: salesAt(i, 2) }))).r, 2)} — a
            correlation is a property of signal <em>and</em> noise together. Then toggle <strong>colour by channel</strong>:
            social campaigns sit ${CHANNEL_OFFSET[1]}k above print (${CHANNEL_OFFSET[2]}k below search) at the same spend, so the
            per-channel slopes {fx(perGroup[0].slope, 2)} / {fx(perGroup[1].slope, 2)} / {fx(perGroup[2].slope, 2)} all differ
            from the pooled {fx(pooled.slope, 2)}. A pooled line over structured groups is how Simpson's paradox starts.
          </p>
          <p>
            What scatters are bad at: <strong>proving causation</strong> (ad spend could follow sales just as easily),
            <strong> extrapolation</strong> — the fit is only honest over the observed ${fx(xLo, 1)}k–${fx(xHi, 1)}k,
            the dashed line beyond it is faith — and <strong>density</strong>: past a few thousand points the cloud goes
            black; graduate to hexbins or 2-D density, which all three libraries also offer.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 3 · comparisons — grouped vs stacked bars
// ---------------------------------------------------------------------------

export function ComparisonsDemo() {
  const [variant, setVariant] = useState<VizLib>("matplotlib");
  const [mode, setMode] = useState<"grouped" | "stacked">("grouped");
  const [sorted, setSorted] = useState(true);

  const totals = REVENUE.quarters.map((_, c) => REVENUE.series.reduce((s, sr) => s + sr.values[c], 0));
  const order = orderIdx(totals, sorted);
  const categories = order.map((i) => REVENUE.quarters[i]);
  const series = REVENUE.series.map((s) => ({ ...s, values: order.map((i) => s.values[i]) }));

  const yearTotals = REVENUE.series.map((s) => ({ name: s.name, total: s.values.reduce((a, b) => a + b, 0) }));
  const grand = yearTotals.reduce((s, x) => s + x.total, 0);
  const bestQ = orderIdx(totals, true)[0];
  const growth = ((totals[3] - totals[0]) / totals[0]) * 100;
  const longForm = categories.flatMap((_, qi) => series.map((s) => s.values[qi]));

  const code = (() => {
    if (variant === "matplotlib") {
      return `import numpy as np
import matplotlib.pyplot as plt

quarters = ${pyList(categories)}${sorted ? "  # sorted by total revenue" : ""}
products = {
    "notebooks": ${pyList(series[0].values)},
    "courses":   ${pyList(series[1].values)},
    "labs":      ${pyList(series[2].values)},
}
palette = {"notebooks": "${PY_HEX.amber}", "courses": "${PY_HEX.blue}", "labs": "${PY_HEX.violet}"}

mode = "${mode}"      # the same numbers answer two different questions
fig, ax = plt.subplots(figsize=(7.2, 4.4))
x = np.arange(len(quarters))
if mode == "stacked":
    bottom = np.zeros(len(quarters))
    for name, vals in products.items():
        ax.bar(x, vals, 0.58, bottom=bottom, color=palette[name], label=name)
        bottom += np.asarray(vals)
else:
    w = 0.27
    for k, (name, vals) in enumerate(products.items()):
        ax.bar(x + (k - 1) * w, vals, w, color=palette[name], label=name)
ax.set_xticks(x, quarters)
ax.set(ylabel="revenue ($k)", title="quarterly revenue by product line")
ax.legend()
print("year totals:", {k: sum(v) for k, v in products.items()})
plt.show()`;
    }
    if (variant === "seaborn") {
      return `import numpy as np
import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt

quarters = ${pyList(categories)}
df = pd.DataFrame({
    "quarter": np.repeat(quarters, 3),
    "product": np.tile(["notebooks", "courses", "labs"], 4),
    "revenue": np.array(${pyList(longForm)}),
})

${mode === "grouped"
        ? `sns.barplot(data=df, x="quarter", y="revenue", hue="product",
            palette=["${PY_HEX.amber}", "${PY_HEX.blue}", "${PY_HEX.violet}"])`
        : `# seaborn has no stacked bar — pivot, then let pandas' matplotlib backend stack it
df.pivot(index="quarter", columns="product", values="revenue").plot(
    kind="bar", stacked=True, color=["${PY_HEX.amber}", "${PY_HEX.blue}", "${PY_HEX.violet}"])`}
plt.ylabel("revenue ($k)")
plt.show()`;
    }
    return `import numpy as np
import pandas as pd
import plotly.express as px

quarters = ${pyList(categories)}
df = pd.DataFrame({
    "quarter": np.repeat(quarters, 3),
    "product": np.tile(["notebooks", "courses", "labs"], 4),
    "revenue": np.array(${pyList(longForm)}),
})

fig = px.bar(df, x="quarter", y="revenue", color="product", barmode="${mode === "stacked" ? "stack" : "group"}",
             text="revenue", color_discrete_sequence=["${PY_HEX.amber}", "${PY_HEX.blue}", "${PY_HEX.violet}"])
fig.update_layout(yaxis_title="revenue ($k)")
fig.show()   # barmode is a one-word switch: "group" · "stack" · "overlay" · "relative"`;
  })();

  return (
    <DemoFrame
      lib="plotting"
      eyebrow="plotting · chart families · 03/07"
      title="Comparisons — grouped or stacked, pick your question"
      subtitle="Four quarters × three product lines. The toggle re-asks the data: grouped compares product lines inside a quarter; stacked compares quarters and their composition."
      controls={
        <>
          <ChipsCtl label="library" value={variant} options={VARIANT_OPTIONS} onChange={setVariant} />
          <ChipsCtl
            label="bar mode"
            value={mode}
            options={[
              { value: "grouped" as const, label: "grouped" },
              { value: "stacked" as const, label: "stacked" },
            ]}
            onChange={setMode}
          />
          <ToggleCtl
            label="sort quarters by total"
            value={sorted}
            onChange={setSorted}
            hint="Off: chronological Q1-Q4. On: biggest quarter first — a ranking, not a timeline."
          />
        </>
      }
      viz={
        <Stage>
          <GroupedStackedBars categories={categories} series={series} mode={mode} />
          <div className="mt-4">
            <StatChips
              tone={C.amber}
              items={[
                { label: "grand total", value: `$${fx(grand, 0)}k` },
                { label: "best quarter", value: `${REVENUE.quarters[bestQ]} $${fx(totals[bestQ], 0)}k` },
                { label: "Q1→Q4 growth", value: `${fx(growth, 1)}%` },
                { label: "lines", value: String(REVENUE.series.length) },
              ]}
            />
          </div>
          <div className="mt-2">
            <StatChips
              tone={C.amber}
              items={yearTotals.map((y) => ({ label: y.name, value: `$${fx(y.total, 0)}k` }))}
            />
          </div>
        </Stage>
      }
      code={code}
      packages={MPK(variant)}
      codeCaption={variant === "matplotlib" ? CAPTION_FIXED : captionNote(variant)}
      explanation={
        <>
          <p>
            Reach for bars when you have <strong>a handful of categories and a question about levels</strong> — who is
            biggest, by how much, in what order. This family stays honest up to roughly eight categories and three
            series; past that the bars get thin and the eye gives up. All three libraries express grouped bars with one
            call; matplotlib needs the manual offset arithmetic (<span className="font-mono">x + (k - 1) * w</span> —
            you are placing the bars yourself), seaborn takes a tidy DataFrame plus{" "}
            <span className="font-mono">hue</span>, and plotly switches the whole question with one word:{" "}
            <span className="font-mono">barmode</span>.
          </p>
          <p>
            Grouped vs stacked is a <strong>question choice, not a style choice</strong>. Grouped answers "inside{" "}
            {categories[0]}, which product line leads?" — every bar starts at zero, so heights compare cleanly. Stacked
            answers "{REVENUE.quarters[bestQ]} is the biggest quarter at ${fx(totals[bestQ], 0)}k; what is it made of?" — but flip
            the toggle and notice: the {series[2].name} segment now floats on a baseline of $
            {fx(series[0].values[bestQ] + series[1].values[bestQ], 0)}k. Judging segment lengths off non-zero baselines
            is the classic stacked-bar trap; if the segment comparison matters more than the total, stay grouped.
          </p>
          <p>
            What bars are bad at: <strong>trends over many periods</strong> (a quarter is a category, not a position —
            once order encodes time you want lines, the 05 studio), <strong>part-to-whole with many slices</strong>{" "}
            (stacks past ~5 segments become texture), and anything continuous — a bar insists its category is discrete
            and its value starts at zero, and both promises must be true.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 4 · categories — bar vs Cleveland dot plot
// ---------------------------------------------------------------------------

export function CategoriesDemo() {
  const [variant, setVariant] = useState<VizLib>("matplotlib");
  const [mark, setMark] = useState<"bar" | "dot">("bar");
  const [horizontal, setHorizontal] = useState(true);
  const [sorted, setSorted] = useState(true);
  const [topN, setTopN] = useState(6);

  const order = orderIdx(CATEGORIES.map((c) => c.value), sorted);
  const shown = order.slice(0, topN).map((i) => CATEGORIES[i]);
  const totalAll = CATEGORIES.reduce((s, d) => s + d.value, 0);
  const totalShown = shown.reduce((s, d) => s + d.value, 0);
  const leader = shown[0];
  const share = (totalShown / totalAll) * 100;
  const labels = shown.map((d) => d.label);
  const values = shown.map((d) => d.value);

  const markCode =
    mark === "bar"
      ? horizontal
        ? `ax.barh(tracks, hours, 0.62, color="${PY_HEX.amber}")    # horizontal: long labels stay readable
ax.invert_yaxis()                                             # rank 1 at the top
for yi, v in enumerate(hours):
    ax.text(v + 4, yi, f"{v:.0f}k", va="center")`
        : `ax.bar(tracks, hours, 0.62, color="${PY_HEX.amber}")    # vertical: only if labels are short
for yi, v in enumerate(hours):
    ax.text(yi, v + 4, f"{v:.0f}k", ha="center")`
      : `y = np.arange(len(tracks))                                 # Cleveland dot plot
ax.hlines(y, 0, hours, color="#9AA3B5", lw=1.2)                # the line encodes magnitude
ax.plot(hours, y, "o", ms=9, color="${PY_HEX.amber}")          # the dot marks the value
ax.set_yticks(y, tracks)
ax.invert_yaxis()
for yi, v in enumerate(hours):
    ax.text(v + 4, yi, f"{v:.0f}k", va="center")`;

  const code = (() => {
    if (variant === "matplotlib") {
      return `import numpy as np
import matplotlib.pyplot as plt

tracks = ${pyList(labels)}${sorted ? "  # sorted by hours" : ""}
hours = np.array(${pyList(values)})    # learner hours (k)

fig, ax = plt.subplots(figsize=(7.2, 4.6))
${markCode}
ax.set(${mark === "bar" && !horizontal ? "ylabel" : "xlabel"}="learner hours (k)", title="hours logged per library track")
plt.show()`;
    }
    if (variant === "seaborn") {
      return `import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt

df = pd.DataFrame({
    "track": ${pyList(labels)},
    "hours": ${pyList(values)},
})

# one hue on purpose: colour is not encoding any data here
sns.barplot(data=df, y="track", x="hours", color="${PY_HEX.amber}", width=0.62)
# the dot-plot spelling on the same axes:
#   ax = sns.scatterplot(data=df, y="track", x="hours", s=90, color="${PY_HEX.amber}")
#   ax.hlines(y=range(len(df)), xmin=0, xmax=df["hours"], color="#9AA3B5", lw=1.2)
plt.xlabel("learner hours (k)")
plt.show()`;
    }
    return `import pandas as pd
import plotly.express as px

df = pd.DataFrame({
    "track": ${pyList(labels)},
    "hours": ${pyList(values)},
})

fig = px.bar(df, x="hours", y="track", orientation="h",
             color_discrete_sequence=["${PY_HEX.amber}"])       # the matplotlib plt.barh spelling
# the dot-plot spelling: px.scatter(df, x="hours", y="track") — then add guide lines
fig.update_layout(xaxis_title="learner hours (k)")
fig.show()`;
  })();

  return (
    <DemoFrame
      lib="plotting"
      eyebrow="plotting · chart families · 04/07"
      title="Categories — bars count, dot plots rank"
      subtitle="Eight library tracks by learner hours. The same ranked list as bars or as a Cleveland dot plot, sorted or in library order, top-N at a time."
      controls={
        <>
          <ChipsCtl label="library" value={variant} options={VARIANT_OPTIONS} onChange={setVariant} />
          <ChipsCtl
            label="mark"
            value={mark}
            options={[
              { value: "bar" as const, label: "bar" },
              { value: "dot" as const, label: "dot plot" },
            ]}
            onChange={setMark}
          />
          <ToggleCtl
            label="horizontal"
            value={horizontal}
            onChange={setHorizontal}
            hint={mark === "dot" ? "A dot plot is horizontal by design — the control drives the bar view." : "Barh keeps long library names readable; vertical bars need short labels."}
          />
          <ToggleCtl
            label="sort by hours"
            value={sorted}
            onChange={setSorted}
            hint="Off: alphabetical. On: ranked — the order itself becomes data."
          />
          <RangeCtl
            label="top N"
            value={topN}
            min={4}
            max={8}
            onChange={setTopN}
            hint={`Showing ${shown.length} of ${CATEGORIES.length} tracks — ${fx(share, 0)}% of all hours.`}
          />
        </>
      }
      viz={
        <Stage>
          {mark === "bar" ? (
            <BarChart
              data={shown.map((d) => ({
                label: d.label,
                value: d.value,
                sub: `${((d.value / totalAll) * 100).toFixed(1)}% of all hours`,
                color: C.amber,
              }))}
              title="learner hours by track"
              subtitle="one measure, one hue — the bars' length carries the whole story"
              eyebrow="plotting · categories"
              xLabel={horizontal ? "learner hours (k)" : "track"}
              yLabel={horizontal ? "track" : "learner hours (k)"}
              horizontal={horizontal}
              formatValue={(v) => `${fx(v, 0)}k`}
              surface="paper"
              aspect={1.7}
            />
          ) : (
            <div>
              <p className="mb-2 px-1 text-[11.5px] text-ink-3">
                Cleveland dot plot — position, not area: a line from zero and a dot at the value.
              </p>
              <DotPlot items={shown} color={C.amber} />
            </div>
          )}
          <div className="mt-4">
            <StatChips
              tone={C.amber}
              items={[
                { label: "leader", value: leader ? `${leader.label} ${fx(leader.value, 0)}k` : "—" },
                { label: `top ${shown.length} share`, value: `${fx(share, 0)}%` },
                { label: "median shown", value: `${fx(median(values), 0)}k` },
                { label: "tracks", value: `${shown.length}/${CATEGORIES.length}` },
              ]}
            />
          </div>
        </Stage>
      }
      code={code}
      packages={MPK(variant)}
      codeCaption={variant === "matplotlib" ? CAPTION_FIXED : captionNote(variant)}
      explanation={
        <>
          <p>
            This is the <strong>ranking family</strong>: one categorical axis, one measured value, and the question
            "who leads, who trails, by how much". Bars win when the axis can start at zero — length is pre-attentive,
            the eye ranks {shown.length} rows in a glance. That is why the single hue: with one measure, colour would
            encode nothing, and <span className="font-mono">color=</span> in all three libraries stays a deliberate
            decision, not a default. Right now{" "}
            <span className="font-mono">{leader ? leader.label : "—"} leads at {leader ? fx(leader.value, 0) : "—"}k hours</span>,
            {(share).toFixed(0)}% of all library hours sit in the top {shown.length}.
          </p>
          <p>
            Switch to the <strong>dot plot</strong> and the encoding changes from area-length to position-on-a-line.
            Cleveland's argument: for {shown.length} categories with long labels, dots ranked top-to-bottom are read
            faster and more accurately than bars, and — the decisive property — a dot plot stays honest when the axis
            must <em>not</em> start at zero (say, hours from 80k to 320k), where a truncated bar would lie by
            proportion. Toggle <em>sort</em> off to feel the other lesson: un-ordered categorical axes force the reader
            to re-rank mentally; sorting is a free win whenever the order is not meaningful already.
          </p>
          <p>
            What this family is bad at: <strong>anything trend-shaped</strong> (the next studio), <strong>values near
            the axis floor</strong> (bars at 3 and 4 look identical at small scale), and <strong>more than one
            measure</strong> — two bars per category is the 03 studio's grouped bars, but three measures on a dot plot
            is spaghetti. It also shows no spread: 87k could be one giant cohort or ten small ones, and this chart
            cannot tell you. That is the 01 studio's histogram.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 5 · trends — time series + rolling mean
// ---------------------------------------------------------------------------

export function TrendsDemo() {
  const [variant, setVariant] = useState<VizLib>("matplotlib");
  const [win, setWin] = useState(7);
  const [showRaw, setShowRaw] = useState(true);
  const [band, setBand] = useState(true);

  const roll = useMemo(() => rolling(TRAFFIC, win), [win]);
  const rawPts = TRAFFIC.map((v, d) => ({ x: d, y: v }));
  const meanPts = roll.mean.map((m, i) => ({ x: roll.start + i, y: m }));
  const upPts = roll.mean.map((m, i) => ({ x: roll.start + i, y: m + roll.std[i] }));
  const dnPts = roll.mean.map((m, i) => ({ x: roll.start + i, y: m - roll.std[i] }));
  const trend = olsFit(rawPts);

  const bandDays = TRAFFIC.length - roll.start;
  let inBand = 0;
  for (let d = roll.start; d < TRAFFIC.length; d++) {
    const m = roll.mean[d - roll.start];
    const s = roll.std[d - roll.start];
    if (TRAFFIC[d] <= m + s && TRAFFIC[d] >= m - s) inBand++;
  }
  const inShare = (inBand / bandDays) * 100;

  const series = [
    ...(showRaw
      ? [{ name: "daily sessions", points: rawPts, color: "color-mix(in srgb, var(--dv-viz-7) 60%, transparent)", dashed: true }]
      : []),
    { name: `${win}-day rolling mean`, points: meanPts, color: C.amber },
    ...(band
      ? [
          { name: "mean + 1σ", points: upPts, color: "color-mix(in srgb, var(--dv-viz-11) 35%, transparent)", dashed: true },
          { name: "mean − 1σ", points: dnPts, color: "color-mix(in srgb, var(--dv-viz-11) 35%, transparent)", dashed: true },
        ]
      : []),
  ];

  const code = useMemo(() => {
    if (variant === "matplotlib") {
      return `import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(77)
days = 90
t = np.arange(days)
sessions = 640 + 3.1 * t + 88 * np.sin(t / 7 * 2 * np.pi - np.pi / 2) + (rng.random(days) - 0.5) * 120

W = ${win}                                    # rolling window (days)
k = np.ones(W) / W                            # pandas spelling: s.rolling(W).mean()
mean = np.convolve(sessions, k, "valid")      # trailing — first W-1 days are undefined
var = np.convolve(sessions ** 2, k, "valid") - mean ** 2
std = np.sqrt(np.maximum(var, 0) * W / (W - 1))   # ddof=1, like pandas rolling.std()
x = np.arange(W - 1, days)

fig, ax = plt.subplots(figsize=(7.4, 4.4))
${showRaw ? `ax.plot(sessions, lw=1, alpha=0.4, color="${PY_HEX.blue}", label="daily")` : "# raw daily line hidden by the toggle"}
ax.plot(x, mean, lw=2.4, color="${PY_HEX.amber}", label=f"{W}-day mean")
${band ? `ax.fill_between(x, mean - std, mean + std, color="${PY_HEX.amber}", alpha=0.16, label="±1σ")` : "# band hidden by the toggle"}
ax.set(xlabel="day", ylabel="sessions", title="traffic: trend + weekly cycle + noise")
ax.legend()
print(f"trend {np.polyfit(t, sessions, 1)[0]:.2f}/day · last mean {mean[-1]:.1f} ± {std[-1]:.1f}")
plt.show()`;
    }
    if (variant === "seaborn") {
      return `import numpy as np
import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt

rng = np.random.default_rng(77)
days = 90
t = np.arange(days)
s = pd.Series(640 + 3.1 * t + 88 * np.sin(t / 7 * 2 * np.pi - np.pi / 2) + (rng.random(days) - 0.5) * 120,
              index=t, name="sessions")

ma = s.rolling(${win}).mean()                 # NaN for the first ${roll.start} days — honest edges
sd = s.rolling(${win}).std()

${showRaw ? `sns.lineplot(x=s.index, y=s, color="${PY_HEX.blue}", lw=1, alpha=0.4, label="daily")` : "# raw daily line hidden by the toggle"}
sns.lineplot(x=ma.index, y=ma, color="${PY_HEX.amber}", lw=2.4, label=f"${win}-day mean")
${band ? `plt.fill_between(ma.index, ma - sd, ma + sd, color="${PY_HEX.amber}", alpha=0.16)` : "# band hidden by the toggle"}
# seaborn's own errorbar band aggregates repeats of x — rolling needs pandas first
plt.xlabel("day")
plt.show()`;
    }
    return `import numpy as np
import pandas as pd
import plotly.express as px

rng = np.random.default_rng(77)
days = 90
t = np.arange(days)
s = pd.Series(640 + 3.1 * t + 88 * np.sin(t / 7 * 2 * np.pi - np.pi / 2) + (rng.random(days) - 0.5) * 120)
ma = s.rolling(${win}).mean()

df = pd.DataFrame({"day": t, "sessions": s, "rolling": ma})
fig = px.line(df, x="day", y=${showRaw ? '["sessions", "rolling"]' : '"rolling"'},
              color_discrete_sequence=["${PY_HEX.blue}", "${PY_HEX.amber}"])
# the ±1σ ribbon: two go.Scatter traces, upper with fill="tonexty" onto the lower
fig.update_layout(yaxis_title="sessions")
fig.show()`;
  }, [variant, win, showRaw, band, roll.start]);

  return (
    <DemoFrame
      lib="plotting"
      eyebrow="plotting · chart families · 05/07"
      title="Trends — rolling means separate signal from noise"
      subtitle="90 days of traffic: a real +3.1 sessions/day trend, a 7-day weekly cycle of ±88, and ±60 of noise. The rolling mean and ±1σ band are recomputed live from the raw series."
      controls={
        <>
          <ChipsCtl label="library" value={variant} options={VARIANT_OPTIONS} onChange={setVariant} />
          <RangeCtl
            label="rolling window (days)"
            value={win}
            min={3}
            max={30}
            onChange={setWin}
            hint="W = 7 matches the weekly cycle exactly; larger windows lag turns; the first W−1 days have no mean."
          />
          <ToggleCtl
            label="show raw daily line"
            value={showRaw}
            onChange={setShowRaw}
            hint="The dimmed dashed scribble is the actual data — the mean is derived from it."
          />
          <ToggleCtl
            label="±1σ band"
            value={band}
            onChange={setBand}
            hint="Rolling standard deviation around the mean, recomputed per day."
          />
        </>
      }
      viz={
        <Stage>
          <LineChart
            series={series}
            title={`daily sessions with a ${win}-day rolling mean`}
            subtitle={`trailing window · the first ${roll.start} days are honestly undefined (pandas leaves NaN there)`}
            eyebrow="plotting · trends"
            xLabel="day"
            yLabel="sessions"
            readouts={[
              { label: "last day", value: fx(TRAFFIC[TRAFFIC.length - 1], 0), color: C.blue },
              { label: `mean (day 89)`, value: fx(roll.mean[roll.mean.length - 1], 0) },
              { label: "σ (day 89)", value: `±${fx(roll.std[roll.std.length - 1], 0)}` },
              { label: "trend", value: `+${fx(trend.slope, 2)}/day` },
              { label: "in ±1σ", value: `${fx(inShare, 0)}%` },
            ]}
            surface="paper"
            aspect={1.9}
          />
          <div className="mt-4">
            <StatChips
              tone={C.amber}
              items={[
                { label: "window", value: `${win} d` },
                { label: "defined days", value: `${bandDays} of ${TRAFFIC.length}` },
                { label: "raw range", value: `${fx(Math.min(...TRAFFIC), 0)}–${fx(Math.max(...TRAFFIC), 0)}` },
                { label: "mean @89", value: fx(roll.mean[roll.mean.length - 1], 0) },
              ]}
            />
          </div>
        </Stage>
      }
      code={code}
      packages={MPK(variant)}
      codeCaption={variant === "matplotlib" ? CAPTION_LIVE : captionNote(variant)}
      explanation={
        <>
          <p>
            Reach for a line chart when the x axis is <strong>ordered — usually time — and the question is change</strong>.
            Order is not decoration here: connecting Tuesday to Monday claims they are neighbours. Beneath the noise
            this series is <span className="font-mono">{fx(trend.slope, 2)} sessions/day</span> of trend plus a weekly
            breath of ±88 — and the raw line (toggle it) shows why we smooth at all: ±60 of daily noise hides both.
          </p>
          <p>
            The window slider is the craft. <span className="font-mono">W = 7</span> is not an arbitrary default: a
            window equal to the cycle period cancels the weekly wave exactly, which is why the amber line is so steady
            right now. Drag to 30 and the mean flattens further but starts to lie — it lags every turn by half a
            month, and the first {roll.start} days simply have no answer (pandas returns NaN; the preview leaves them
            out, matplotlib's <span className="font-mono">np.convolve(..., "valid")</span> does the same). The band is
            the honesty tax: ±1σ of the raw data around the mean, recomputed per day, and{" "}
            {fx(inShare, 0)}% of defined days actually fall inside it — near the 68% a normal distribution promises.
          </p>
          <p>
            What trends charts are bad at: <strong>discrete events</strong> (a launch spike becomes a hill),
            <strong> too many series</strong> (four lines is a story, nine is cable management), and — the subtle one —
            <strong> manufactured smoothness</strong>: every rolling mean is autocorrelated, whispering yesterday into
            today, so a smooth line reads as more certain than its evidence. Show the raw line whenever the decision
            matters; that is why the toggle exists in all three libraries' vocabularies.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 6 · correlations — the 6×6 matrix, two methods
// ---------------------------------------------------------------------------

export function CorrelationsDemo() {
  const [variant, setVariant] = useState<VizLib>("matplotlib");
  const [method, setMethod] = useState<"pearson" | "spearman">("pearson");
  const [diverging, setDiverging] = useState(true);

  const matrix = method === "pearson" ? CORR.pearson : CORR.spearman;

  const cells: Array<{ i: number; j: number; r: number }> = [];
  for (let i = 0; i < METRIC_LABELS.length; i++) {
    for (let j = i + 1; j < METRIC_LABELS.length; j++) cells.push({ i, j, r: matrix[i][j] });
  }
  const strongest = cells.reduce((a, b) => (Math.abs(b.r) > Math.abs(a.r) ? b : a));
  const weakest = cells.reduce((a, b) => (Math.abs(b.r) < Math.abs(a.r) ? b : a));
  const diffs = cells.map((c) => ({ ...c, d: Math.abs(CORR.pearson[c.i][c.j] - CORR.spearman[c.i][c.j]) }));
  const biggestDiff = diffs.reduce((a, b) => (b.d > a.d ? b : a));

  const code = (() => {
    if (variant === "matplotlib") {
      return `import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(52)
n = 150
f1 = rng.standard_normal(n)    # latent factor: marketing push
f2 = rng.standard_normal(n)    # latent factor: product quality
e = rng.standard_normal((n, 6))

X = np.column_stack([
    40 + 6.0 * f1 + 2.0 * e[:, 0],     # ad spend ($k)
    5.2 + 0.9 * f1 + 0.18 * e[:, 1],   # sessions (M)
    9.0 + 2.2 * f1 + 0.8 * e[:, 2],    # signups (k)
    3.1 + 0.55 * f2 + 0.5 * e[:, 3],   # conversion (%)
    62 + 9.0 * f2 + 7.0 * e[:, 4],     # avg order ($)
    40 - 7.5 * f2 + 6.0 * e[:, 5],     # returns per 1k orders
])
labels = ["ad spend", "sessions", "signups", "conv %", "order $", "returns"]

method = "${method}"
if method == "spearman":                # Spearman = Pearson of the ranks
    X = X.argsort(axis=0).argsort(axis=0).astype(float)   # no ties in this sample
corr = np.corrcoef(X, rowvar=False)     # pandas: df.corr(method=method)

fig, ax = plt.subplots(figsize=(6.6, 5.6))
im = ax.imshow(corr, cmap="${diverging ? "RdBu_r" : "viridis"}", vmin=-1, vmax=1)${diverging ? "" : "   # sequential: the sign boundary vanishes"}
ax.set_xticks(range(6), labels, rotation=38, ha="right")
ax.set_yticks(range(6), labels)
for i in range(6):
    for j in range(6):
        ax.text(j, i, f"{corr[i, j]:.2f}", ha="center", va="center", fontsize=8.5)
fig.colorbar(im, shrink=0.85, label="r")
print(f"strongest |r|: {labels[${strongest.i}]} × {labels[${strongest.j}]} = {corr[${strongest.i}, ${strongest.j}]:.3f}")
plt.show()`;
    }
    if (variant === "seaborn") {
      return `import numpy as np
import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt

rng = np.random.default_rng(52)
n = 150
f1 = rng.standard_normal(n)
f2 = rng.standard_normal(n)
e = rng.standard_normal((n, 6))
X = np.column_stack([
    40 + 6.0 * f1 + 2.0 * e[:, 0],
    5.2 + 0.9 * f1 + 0.18 * e[:, 1],
    9.0 + 2.2 * f1 + 0.8 * e[:, 2],
    3.1 + 0.55 * f2 + 0.5 * e[:, 3],
    62 + 9.0 * f2 + 7.0 * e[:, 4],
    40 - 7.5 * f2 + 6.0 * e[:, 5],
])
df = pd.DataFrame(X, columns=["ad spend", "sessions", "signups", "conv %", "order $", "returns"])

sns.heatmap(df.corr(method="${method}"), annot=True, fmt=".2f", cmap="${diverging ? "vlag" : "viridis"}",
            vmin=-1, vmax=1, square=True, linewidths=0.5, cbar_kws={"shrink": 0.85})
plt.show()`;
    }
    return `import numpy as np
import pandas as pd
import plotly.express as px

rng = np.random.default_rng(52)
n = 150
f1 = rng.standard_normal(n)
f2 = rng.standard_normal(n)
e = rng.standard_normal((n, 6))
X = np.column_stack([
    40 + 6.0 * f1 + 2.0 * e[:, 0],
    5.2 + 0.9 * f1 + 0.18 * e[:, 1],
    9.0 + 2.2 * f1 + 0.8 * e[:, 2],
    3.1 + 0.55 * f2 + 0.5 * e[:, 3],
    62 + 9.0 * f2 + 7.0 * e[:, 4],
    40 - 7.5 * f2 + 6.0 * e[:, 5],
])
df = pd.DataFrame(X, columns=["ad spend", "sessions", "signups", "conv %", "order $", "returns"])

fig = px.imshow(df.corr(method="${method}"), text_auto=".2f", aspect="equal",
                color_continuous_scale="${diverging ? "RdBu_r" : "Viridis"}", zmin=-1, zmax=1)
fig.show()`;
  })();

  return (
    <DemoFrame
      lib="plotting"
      eyebrow="plotting · chart families · 06/07"
      title="Correlations — a matrix of every pairwise question"
      subtitle="150 seeded marketing rows, six metrics, two hidden factors. Every r on screen is really computed — flip the method and the matrix recomputes from ranks."
      controls={
        <>
          <ChipsCtl label="library" value={variant} options={VARIANT_OPTIONS} onChange={setVariant} />
          <ChipsCtl
            label="method"
            value={method}
            options={[
              { value: "pearson" as const, label: "pearson" },
              { value: "spearman" as const, label: "spearman" },
            ]}
            onChange={setMethod}
          />
          <ToggleCtl
            label="diverging colour scale"
            value={diverging}
            onChange={setDiverging}
            hint="Correlations have a meaningful zero — sequential ramps bury the sign boundary, diverging centre it."
          />
        </>
      }
      viz={
        <Stage>
          <Heatmap
            matrix={matrix}
            rowLabels={METRIC_LABELS}
            colLabels={METRIC_LABELS}
            title={`${method} r — 6 marketing metrics`}
            subtitle="hover any cell for its exact coefficient; the diagonal is r = 1 by definition"
            eyebrow="plotting · correlations"
            scale={diverging ? "diverging" : "sequential"}
            domain={diverging ? [-1, 1] : undefined}
            showValues
            formatValue={(v) => fx(v, 2)}
            surface="paper"
          />
          <div className="mt-4">
            <StatChips
              tone={C.amber}
              items={[
                { label: "method", value: method },
                { label: "n", value: "150" },
                { label: "strongest", value: `${METRIC_LABELS[strongest.i]} × ${METRIC_LABELS[strongest.j]} ${fx(strongest.r, 2)}` },
                { label: "weakest", value: `${METRIC_LABELS[weakest.i]} × ${METRIC_LABELS[weakest.j]} ${fx(weakest.r, 2)}` },
                { label: "methods differ", value: `${METRIC_LABELS[biggestDiff.i]} × ${METRIC_LABELS[biggestDiff.j]} Δ ${fx(biggestDiff.d, 2)}` },
              ]}
            />
          </div>
        </Stage>
      }
      code={code}
      packages={MPK(variant)}
      codeCaption={variant === "matplotlib" ? CAPTION_LIVE : captionNote(variant)}
      explanation={
        <>
          <p>
            Reach for a correlation heatmap when you hold <strong>many numeric columns and need the first pass</strong>:
            what is redundant, what is orthogonal, what is suspicious. This matrix has real structure because the data
            does — one latent factor drives the marketing trio (ad spend, sessions, signups: r ={" "}
            {fx(matrix[0][1], 2)} / {fx(matrix[0][2], 2)}), another drives product quality, and{" "}
            <span className="font-mono">returns</span> loads negatively on it (r = {fx(matrix[4][5], 2)} with order
            value). Before a regression or a model, this one picture tells you which predictors will fight each other.
          </p>
          <p>
            The <strong>method chips are the statistics, not decoration</strong>. Pearson measures linear association
            on the raw values; Spearman ranks each column first, so it measures monotone association and shrugs off
            outliers. They agree on most cells here — the biggest shift is{" "}
            <span className="font-mono">
              {METRIC_LABELS[biggestDiff.i]} × {METRIC_LABELS[biggestDiff.j]}
            </span>{" "}
            (Pearson {fx(CORR.pearson[biggestDiff.i][biggestDiff.j], 2)} vs Spearman{" "}
            {fx(CORR.spearman[biggestDiff.i][biggestDiff.j], 2)}, Δ {fx(biggestDiff.d, 2)}). When they disagree, your
            relation is bendy or outlier-driven — go look at the scatter (the 02 studio) before trusting either number.
            The colour-scale toggle makes the other point: a correlation's natural midpoint is <em>zero</em>, so a
            diverging ramp puts negative rose against positive blue; flip to sequential and watch the sign boundary
            dissolve — a classic colour-choice mistake.
          </p>
          <p>
            What correlation matrices are bad at: <strong>nonlinearity</strong> (a perfect circle of points has r = 0
            and lights no cell), <strong>causation</strong> (none of these arrows point anywhere), <strong>pooled
            groups</strong> — mix two species and r inflates, which the 07 studio demonstrates on purpose — and{" "}
            <strong>size</strong>: 40 columns is a 1,600-cell wall. Every cell is also a pairwise question asked
            15 times on one screen; fishing the strongest cell and calling it discovery is how false findings are
            born. Significance needs the sample size and a correction, not just a bright tile.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 7 · multivariate — the pairs plot
// ---------------------------------------------------------------------------

export function MultivariateDemo() {
  const [variant, setVariant] = useState<VizLib>("matplotlib");
  const [colorByGroup, setColorByGroup] = useState(true);
  const [featSel, setFeatSel] = useState<boolean[]>([true, true, true, true]);

  const featIdx = featSel.flatMap((on, i) => (on ? [i] : []));
  const toggleFeature = (i: number) => {
    if (featSel[i] && featSel.filter(Boolean).length <= 2) return; // keep at least two
    const next = [...featSel];
    next[i] = !next[i];
    setFeatSel(next);
  };

  const pooledPetal = IRIS.groups.flatMap((g) => g.samples.map((s) => [s[2], s[3]]));
  const rPooled = pearson(pooledPetal.map((p) => p[0]), pooledPetal.map((p) => p[1]));
  const setosaSamples = IRIS.groups[0].samples;
  const rSetosa = pearson(setosaSamples.map((s) => s[2]), setosaSamples.map((s) => s[3]));

  const k = featIdx.length;
  const selLabels = featIdx.map((i) => IRIS.features[i]);

  const code = (() => {
    if (variant === "matplotlib") {
      return `import numpy as np
import matplotlib.pyplot as plt

rng = np.random.default_rng(33)
feats = ["sepal L", "sepal W", "petal L", "petal W"]
sel = ${pyList(featIdx)}          # feature subset shown in the grid
specs = {
    "setosa":     ([5.01, 3.42, 1.46, 0.24], [0.35, 0.38, 0.17, 0.10]),
    "versicolor": ([5.94, 2.77, 4.29, 1.33], [0.51, 0.31, 0.47, 0.20]),
    "virginica":  ([6.59, 2.97, 5.55, 1.98], [0.64, 0.32, 0.55, 0.27]),
}
${colorByGroup
        ? `colors = {"setosa": "${PY_HEX.cyan}", "versicolor": "${PY_HEX.amber}", "virginica": "${PY_HEX.rose}"}`
        : `colors = {n: "${PY_HEX.amber}" for n in specs}   # pooled view: one hue`}
LOAD = np.array([[0.55], [-0.20], [0.70], [0.70]])   # shared per-sample size factor

data = {}
for name, (m, sd) in specs.items():
    z = rng.standard_normal((1, 50))
    e = rng.standard_normal((4, 50))
    X = (np.asarray(m)[:, None] + (LOAD * z + np.sqrt(1 - LOAD ** 2) * e) * np.asarray(sd)[:, None]).T
    data[name] = X        # 50 rows x 4 features
pooled = np.vstack(list(data.values()))

k = len(sel)
fig, axes = plt.subplots(k, k, figsize=(2.1 * k, 2.1 * k), sharex="col", sharey="row")
for i in range(k):
    for j in range(k):
        ax = axes[i, j]
        if i == j:                                   # diagonal: the marginals
            for name, X in data.items():
                ax.hist(X[:, sel[i]], bins=12, alpha=0.55, color=colors[name])
        else:
            for name, X in data.items():
                ax.scatter(X[:, sel[j]], X[:, sel[i]], s=7, alpha=0.75, color=colors[name])
        if j == 0: ax.set_ylabel(feats[sel[i]])
        if i == k - 1: ax.set_xlabel(feats[sel[j]])
plt.tight_layout()
# the one-liners this loop replaces (need pandas / seaborn / plotly):
#   pd.plotting.scatter_matrix(df) · sns.pairplot(df, hue="species") · px.scatter_matrix(df)
print("pooled r (petal L, petal W):", round(np.corrcoef(pooled[:, 2], pooled[:, 3])[0, 1], 3))
plt.show()`;
    }
    if (variant === "seaborn") {
      return `import numpy as np
import pandas as pd
import seaborn as sns

rng = np.random.default_rng(33)
LOAD = np.array([[0.55], [-0.20], [0.70], [0.70]])
specs = {
    "setosa":     ([5.01, 3.42, 1.46, 0.24], [0.35, 0.38, 0.17, 0.10]),
    "versicolor": ([5.94, 2.77, 4.29, 1.33], [0.51, 0.31, 0.47, 0.20]),
    "virginica":  ([6.59, 2.97, 5.55, 1.98], [0.64, 0.32, 0.55, 0.27]),
}
rows, species = [], []
for name, (m, sd) in specs.items():
    z = rng.standard_normal((1, 50))
    e = rng.standard_normal((4, 50))
    X = (np.asarray(m)[:, None] + (LOAD * z + np.sqrt(1 - LOAD ** 2) * e) * np.asarray(sd)[:, None]).T
    rows.extend(X)
    species.extend([name] * 50)
df = pd.DataFrame(rows, columns=["sepal L", "sepal W", "petal L", "petal W"])
df["species"] = species

g = sns.pairplot(df, vars=[${selLabels.map((l) => `"${l}"`).join(", ")}],${colorByGroup ? ' hue="species",' : ""}
                 diag_kind="hist", plot_kws={"s": 14, "alpha": 0.75}, height=1.9)
g.figure.show()`;
    }
    return `import numpy as np
import pandas as pd
import plotly.express as px

rng = np.random.default_rng(33)
LOAD = np.array([[0.55], [-0.20], [0.70], [0.70]])
specs = {
    "setosa":     ([5.01, 3.42, 1.46, 0.24], [0.35, 0.38, 0.17, 0.10]),
    "versicolor": ([5.94, 2.77, 4.29, 1.33], [0.51, 0.31, 0.47, 0.20]),
    "virginica":  ([6.59, 2.97, 5.55, 1.98], [0.64, 0.32, 0.55, 0.27]),
}
rows, species = [], []
for name, (m, sd) in specs.items():
    z = rng.standard_normal((1, 50))
    e = rng.standard_normal((4, 50))
    X = (np.asarray(m)[:, None] + (LOAD * z + np.sqrt(1 - LOAD ** 2) * e) * np.asarray(sd)[:, None]).T
    rows.extend(X)
    species.extend([name] * 50)
df = pd.DataFrame(rows, columns=["sepal L", "sepal W", "petal L", "petal W"])
df["species"] = species

fig = px.scatter_matrix(df, dimensions=[${selLabels.map((l) => `"${l}"`).join(", ")}],${colorByGroup ? ' color="species",' : ""}
                        opacity=0.75)
fig.update_traces(marker={"size": 4})
fig.show()`;
  })();

  return (
    <DemoFrame
      lib="plotting"
      eyebrow="plotting · chart families · 07/07"
      title="Multivariate — the pairs plot is a grid of questions"
      subtitle="150 iris-like flowers, three species, four measurements. Every off-diagonal cell is the 02 studio; every diagonal cell is the 01 studio; the corner r values are computed live."
      controls={
        <>
          <ChipsCtl label="library" value={variant} options={VARIANT_OPTIONS} onChange={setVariant} />
          <ToggleCtl
            label="colour by species"
            value={colorByGroup}
            onChange={setColorByGroup}
            hint="Off: all 150 samples in one amber hue — watch the corner r values jump. That jump is the lesson."
          />
          <FeatureChips options={IRIS.features} active={featSel} onToggle={toggleFeature} />
        </>
      }
      viz={
        <Stage>
          <PairsGrid data={IRIS} featIdx={featIdx} colorByGroup={colorByGroup} />
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 px-1">
            {colorByGroup ? (
              IRIS.groups.map((g) => (
                <span key={g.name} className="inline-flex items-center gap-1.5 text-[11px] font-medium text-ink-2">
                  <span className="inline-block h-2 w-2 rounded-full" style={{ background: g.color }} />
                  {g.name} · n = {g.samples.length}
                </span>
              ))
            ) : (
              <span className="text-[11px] font-medium text-ink-3">all 150 samples pooled into one hue — the species structure is still visible as three streaks</span>
            )}
          </div>
          <div className="mt-3">
            <StatChips
              tone={C.amber}
              items={[
                { label: "grid", value: `${k} × ${k} cells` },
                { label: "samples", value: "150" },
                { label: "pooled r petal L×W", value: fx(rPooled, 2) },
                { label: "within setosa", value: fx(rSetosa, 2) },
                { label: "Δ from pooling", value: `+${fx(rPooled - rSetosa, 2)}` },
              ]}
            />
          </div>
        </Stage>
      }
      code={code}
      packages={MPK(variant)}
      codeCaption={variant === "matplotlib" ? CAPTION_LIVE : captionNote(variant)}
      explanation={
        <>
          <p>
            Reach for a pairs plot on <strong>first contact with a table</strong>: k features become a k×k grid where
            the diagonal shows each marginal (the 01 family) and every off-diagonal cell shows one pairwise scatter
            (the 02 family) — {k} × {k} = {k * k} questions answered in one glance. Here the plot earns its keep
            immediately: petal length and width separate the three species almost perfectly, while sepal width overlaps
            hopelessly. A classifier should start from the left two columns, and you learned it without a single model.
          </p>
          <p>
            The corner of each cell carries the <strong>pooled Pearson r</strong>, computed live over all shown samples
            — and the colour toggle is the trap: pooled, petal L × petal W reads r = {fx(rPooled, 2)}; within setosa
            alone it is r = {fx(rSetosa, 2)}, a gap of +{fx(rPooled - rSetosa, 2)}. Almost all of the "correlation" is
            the species sitting at different means — aggregation invented it. This is the same lesson as the 02 studio's
            Simpson effect, now visible as three streaks where one amber cloud used to be. Any time a pairs plot shows
            streaks or clusters, r on the pooled data is not the number you want.
          </p>
          <p>
            What pairs plots are bad at: <strong>growth</strong> — k features cost k² cells, so 10 features is a 100-cell
            wall (use the feature chips to subset, exactly as you would pass <span className="font-mono">vars=[…]</span>);{" "}
            <strong>density</strong> — a few thousand points per cell turn to ink blots (seaborn offers{" "}
            <span className="font-mono">kind="hist"</span> hexbins for that); and <strong>fishing</strong> — 6 cells
            means 6 chances to find something that is noise, so treat the brightest corner as a hypothesis, not a
            conclusion. matplotlib has no single pairs-plot call, so the tab shows the honest loop — subplots grid,
            one scatter per cell — that pandas, seaborn and plotly each package into one line.
          </p>
        </>
      }
    />
  );
}
