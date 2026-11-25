"use client";

/**
 * mlviz/shared.tsx — the ML Laboratory's shared presentation kit.
 *
 * Built on the Visual Library's primitives (viz/core: Plane, VizCard,
 * VizSlider, Seg, Readouts, Legend, GlowFilter) so the whole app keeps one
 * design language, then adds the ML-specific instruments:
 *
 *   MLFrame          the demo anatomy — stage left, rail right
 *   DecisionPlane    scatter + live decision regions + boundary isoline
 *   ConfusionGrid    the confusion matrix, annotated
 *   CurveChart       multi-series line chart (loss, accuracy, ROC…)
 *   HBars            horizontal bars (importances, coefficients)
 *   DendrogramView   agglomerative merge tree with a cut line
 *   TreeView         a CART tree: split nodes and leaves
 *   NetDiagram       MLP architecture: neurons + weighted connections
 *   AttentionMatrix  softmax(QKᵀ/√d) heatmap
 *   CodeBlock        syntax-highlighted teaching code (no fake run button)
 *
 * Every number rendered by these components comes from the engines in
 * src/lib/mlviz — nothing is drawn from hand-picked values.
 */

import { Children, useMemo, type ReactNode } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Plane, Readouts, Legend, GlowFilter, pathOf, type Mapping } from "@/components/viz/core";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// benches
// ---------------------------------------------------------------------------

export type BenchId = "supervised" | "unsupervised" | "evaluation" | "deep";

export const BENCH_META: Record<BenchId, { label: string; accent: string; hue: string; blurb: string }> = {
  supervised: {
    label: "Supervised Learning",
    accent: "var(--dv-viz-4)",
    hue: "#B83F58",
    blurb: "Fit models to labelled data and watch the fit move — regression families, neighbours, trees, forests and margins.",
  },
  unsupervised: {
    label: "Unsupervised Learning",
    accent: "var(--dv-viz-5)",
    hue: "#0E8FA8",
    blurb: "Let structure emerge from unlabelled data — clusters, density, projections and outliers.",
  },
  evaluation: {
    label: "Model Evaluation",
    accent: "var(--dv-viz-11)",
    hue: "#B45309",
    blurb: "The discipline that keeps models honest — thresholds, tradeoffs, curves and the traps between them.",
  },
  deep: {
    label: "Deep Learning",
    accent: "var(--dv-viz-7)",
    hue: "#2D62C8",
    blurb: "Open the box: neurons, layers, gradients and attention — computed live, not animated fiction.",
  },
};

/** colour-blind-safe class palette for scatter plots (both themes). */
export const CLASS_COLORS = ["#4A4CC2", "#C2415B", "#0F766E", "#B45309", "#784DC5", "#0E8FA8", "#A16207", "#64748B"];

// ---------------------------------------------------------------------------
// MLFrame — the demo anatomy
// ---------------------------------------------------------------------------

/**
 * The demo anatomy. Authoring convention: pass exactly two children —
 * the first is the stage (charts + stats), the second is the rail
 * (parameters, code, explanation) — and MLFrame lays them out
 * side-by-side on large screens, stacked on small ones.
 */
export function MLFrame({
  bench,
  title,
  subtitle,
  children,
}: {
  bench: BenchId;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  const meta = BENCH_META[bench];
  const parts = Children.toArray(children);
  const stage = parts.length >= 2 ? parts[0] : children;
  const rail = parts.length >= 2 ? parts.slice(1) : null;
  return (
    <figure className="overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-e1">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-border-subtle px-5 py-3.5">
        <span
          className="rounded-full px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.12em]"
          style={{ background: `color-mix(in srgb, ${meta.accent} 12%, transparent)`, color: meta.accent }}
        >
          {meta.label}
        </span>
        <div className="min-w-0">
          <figcaption className="text-[15px] font-semibold leading-tight text-ink">{title}</figcaption>
          <p className="mt-0.5 text-xs leading-snug text-ink-3">{subtitle}</p>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-6 p-5 lg:grid-cols-12">
        <div className="min-w-0 space-y-4 lg:col-span-7">{stage}</div>
        <div className="min-w-0 space-y-4 lg:col-span-5">{rail}</div>
      </div>
    </figure>
  );
}

/** Bordered side panel with a small uppercase label. */
export function Panel({ label, children, accent }: { label: string; children: ReactNode; accent?: string }) {
  return (
    <div className="rounded-xl border border-border-subtle bg-surface-inset/60 p-4">
      <div
        className="mb-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-3"
        style={accent ? { color: accent } : undefined}
      >
        {label}
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

/** Explanation paragraph. */
export function Expl({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl bg-surface-inset px-4 py-3 text-[12.5px] leading-relaxed text-ink-2">{children}</div>
  );
}

/** Readouts row (re-exported with ML lab defaults). */
export function Stats({
  items,
  cols = 4,
}: {
  items: { label: string; value: string; tone?: "default" | "good" | "warn" | "bad" | "accent"; mono?: boolean }[];
  cols?: 2 | 3 | 4 | 5;
}) {
  return <Readouts items={items} cols={cols} />;
}

// ---------------------------------------------------------------------------
// CodeBlock — teaching code, honestly static (no fake "run" affordance)
// ---------------------------------------------------------------------------

export function CodeBlock({ code, caption }: { code: string; caption?: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-border-subtle">
      <SyntaxHighlighter
        language="python"
        style={oneDark}
        wrapLongLines
        customStyle={{
          margin: 0,
          fontSize: "11.5px",
          lineHeight: 1.55,
          background: "var(--dv-editor-bg, #0C0E13)",
          padding: "10px 12px",
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
        }}
        codeTagProps={{ className: "font-mono" }}
      >
        {code}
      </SyntaxHighlighter>
      {caption && (
        <p className="border-t border-editor-border/60 bg-surface px-3 py-2 text-[11.5px] leading-relaxed text-ink-3">
          {caption}
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// DecisionPlane — scatter + decision regions + boundary isoline
// ---------------------------------------------------------------------------

export interface PlanePt {
  x: number;
  y: number;
}

/**
 * A classification stage: a coarse grid of decision regions (translucent),
 * the p=0.5 boundary isoline via marching squares, and the data points.
 * `predict(x, y)` returns a class index (heat off) or a [0,1] score
 * (heat on — regions fade with distance from the boundary).
 */
export function DecisionPlane({
  xMin,
  xMax,
  yMin,
  yMax,
  pts,
  classes,
  predict,
  xLabel,
  yLabel,
  heat = false,
  boundary = true,
  glow = true,
  resolution = 46,
  pointRadius = 4.6,
  highlight,
  ariaLabel,
  layers,
}: {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  pts: (PlanePt & { cls: number })[];
  classes: string[];
  predict: (x: number, y: number) => number;
  xLabel: string;
  yLabel: string;
  heat?: boolean;
  boundary?: boolean;
  glow?: boolean;
  resolution?: number;
  pointRadius?: number;
  /** indices to ring-highlight (support vectors, misclassified…) */
  highlight?: Set<number>;
  ariaLabel: string;
  /** extra SVG layers drawn with the mapping (ε circles, centroids…) */
  layers?: (m: Mapping) => ReactNode;
}) {
  const grid = useMemo(() => {
    const nx = resolution;
    const ny = Math.max(8, Math.round((resolution * (yMax - yMin)) / (xMax - xMin)));
    const cells: { x: number; y: number; v: number }[] = [];
    for (let i = 0; i < nx; i++) {
      for (let j = 0; j < ny; j++) {
        const x = xMin + ((xMax - xMin) * (i + 0.5)) / nx;
        const y = yMin + ((yMax - yMin) * (j + 0.5)) / ny;
        cells.push({ x, y, v: predict(x, y) });
      }
    }
    return { nx, ny, cells };
  }, [xMin, xMax, yMin, yMax, resolution, predict]);

  // marching squares for the score = 0.5 level (2-class) or class-change edges
  const boundarySegs = useMemo(() => {
    if (!boundary) return [];
    const segs: { x1: number; y1: number; x2: number; y2: number }[] = [];
    const { nx, ny, cells } = grid;
    const at = (i: number, j: number) => (i < 0 || j < 0 || i >= nx || j >= ny ? undefined : cells[i * ny + j].v);
    for (let i = 0; i < nx; i++) {
      for (let j = 0; j < ny; j++) {
        const v00 = at(i, j);
        const v10 = at(i + 1, j);
        const v01 = at(i, j + 1);
        const v11 = at(i + 1, j + 1);
        if (v00 === undefined || v10 === undefined || v01 === undefined || v11 === undefined) continue;
        // binary: does the 0.5 level cross this cell?
        const b00 = v00 >= 0.5,
          b10 = v10 >= 0.5,
          b01 = v01 >= 0.5,
          b11 = v11 >= 0.5;
        const crossings = (b00 !== b10 ? 1 : 0) + (b10 !== b11 ? 1 : 0) + (b11 !== b01 ? 1 : 0) + (b01 !== b00 ? 1 : 0);
        if (crossings !== 2) continue;
        const X = (a: number) => xMin + ((xMax - xMin) * a) / nx;
        const Y = (a: number) => yMin + ((yMax - yMin) * a) / ny;
        // edge midpoints where the level crosses
        const pts: { x: number; y: number }[] = [];
        if (b00 !== b10) pts.push({ x: X(i + 0.5), y: Y(j) });
        if (b10 !== b11) pts.push({ x: X(i + 1), y: Y(j + 0.5) });
        if (b11 !== b01) pts.push({ x: X(i + 0.5), y: Y(j + 1) });
        if (b01 !== b00) pts.push({ x: X(i), y: Y(j + 0.5) });
        if (pts.length === 2) segs.push({ x1: pts[0].x, y1: pts[0].y, x2: pts[1].x, y2: pts[1].y });
      }
    }
    return segs;
  }, [grid, boundary, xMin, xMax, yMin, yMax]);

  const nClasses = classes.length;

  return (
    <Plane xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} xLabel={xLabel} yLabel={yLabel} ariaLabel={ariaLabel}>
      {(m) => (
        <>
          <GlowFilter id="mlb" blur={3} />
          {/* decision regions */}
          {heat
            ? grid.cells.map((c, i) => {
                const v = c.v;
                const cls = v >= 0.5 ? 1 : 0;
                const strength = Math.min(1, Math.abs(v - 0.5) * 2);
                const w = (xMax - xMin) / grid.nx;
                const h = (yMax - yMin) / grid.ny;
                return (
                  <rect
                    key={`c${i}`}
                    x={m.toX(c.x - w / 2)}
                    y={m.toY(c.y + h / 2)}
                    width={m.toX(c.x + w / 2) - m.toX(c.x - w / 2) + 0.8}
                    height={m.toY(c.y - h / 2) - m.toY(c.y + h / 2) + 0.8}
                    fill={CLASS_COLORS[cls]}
                    opacity={0.07 + 0.16 * strength}
                  />
                );
              })
            : grid.cells.map((c, i) => {
                const w = (xMax - xMin) / grid.nx;
                const h = (yMax - yMin) / grid.ny;
                return (
                  <rect
                    key={`c${i}`}
                    x={m.toX(c.x - w / 2)}
                    y={m.toY(c.y + h / 2)}
                    width={m.toX(c.x + w / 2) - m.toX(c.x - w / 2) + 0.8}
                    height={m.toY(c.y - h / 2) - m.toY(c.y + h / 2) + 0.8}
                    fill={CLASS_COLORS[c.v]}
                    opacity={nClasses <= 2 ? 0.09 : 0.12}
                  />
                );
              })}
          {/* boundary isoline */}
          {boundary &&
            boundarySegs.map((s, i) => (
              <line
                key={`b${i}`}
                x1={m.toX(s.x1)}
                y1={m.toY(s.y1)}
                x2={m.toX(s.x2)}
                y2={m.toY(s.y2)}
                stroke="currentColor"
                strokeWidth={glow ? 2.4 : 1.8}
                opacity={0.85}
                strokeLinecap="round"
                filter={glow ? "url(#mlb)" : undefined}
              />
            ))}
          {layers?.(m)}
          {/* data points */}
          {pts.map((p, i) => (
            <circle
              key={`p${i}`}
              cx={m.toX(p.x)}
              cy={m.toY(p.y)}
              r={highlight?.has(i) ? pointRadius + 1.8 : pointRadius}
              fill={CLASS_COLORS[p.cls % CLASS_COLORS.length]}
              opacity={0.92}
              stroke={highlight?.has(i) ? "currentColor" : "var(--dv-surface, #fff)"}
              strokeWidth={highlight?.has(i) ? 2 : 1.1}
            />
          ))}
          <Legend
            className="mt-2"
            items={classes.map((c, i) => ({ color: CLASS_COLORS[i % CLASS_COLORS.length], label: c, shape: "dot" }))}
          />
        </>
      )}
    </Plane>
  );
}

// ---------------------------------------------------------------------------
// CurveChart — multi-series line chart
// ---------------------------------------------------------------------------

export interface Series {
  points: { x: number; y: number }[];
  color: string;
  label: string;
  dashed?: boolean;
  width?: number;
  glow?: boolean;
}

export function CurveChart({
  xMin,
  xMax,
  yMin,
  yMax,
  series,
  xLabel,
  yLabel,
  ariaLabel,
  markers,
  bands,
  integerX,
  height = 380,
}: {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  series: Series[];
  xLabel: string;
  yLabel: string;
  ariaLabel: string;
  /** vertical/horizontal guide lines with labels */
  markers?: { x?: number; y?: number; label?: string; color?: string }[];
  /** shaded regions under/over curves */
  bands?: { points: { x: number; y: number }[]; baseline: number; color: string; label?: string }[];
  integerX?: boolean;
  height?: number;
}) {
  return (
    <Plane
      xMin={xMin}
      xMax={xMax}
      yMin={yMin}
      yMax={yMax}
      xLabel={xLabel}
      yLabel={yLabel}
      ariaLabel={ariaLabel}
      aspect={640 / height}
    >
      {(m) => (
        <>
          <GlowFilter id="mlc" blur={3.5} />
          {bands?.map((b, i) => {
            const d = pathOf(m, b.points);
            const area = `${d} L ${m.toX(b.points[b.points.length - 1].x).toFixed(2)} ${m.toY(b.baseline).toFixed(2)} L ${m.toX(b.points[0].x).toFixed(2)} ${m.toY(b.baseline).toFixed(2)} Z`;
            return <path key={`band${i}`} d={area} fill={b.color} opacity={0.14} />;
          })}
          {series.map((s, i) => {
            const degenerate = s.points.length < 3; // a 1-2 point "curve" would be invisible
            return (
              <g key={`s${i}`}>
                <path
                  d={pathOf(m, s.points)}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={s.width ?? 2.2}
                  strokeLinecap="round"
                  strokeDasharray={s.dashed ? "6 5" : undefined}
                  opacity={s.dashed ? 0.85 : 1}
                  filter={s.glow ? "url(#mlc)" : undefined}
                />
                {degenerate && s.points.length > 0 && (
                  <circle
                    key={`d${i}`}
                    cx={m.toX(s.points[s.points.length - 1].x)}
                    cy={m.toY(s.points[s.points.length - 1].y)}
                    r={3.4}
                    fill={s.color}
                    opacity={0.95}
                  />
                )}
              </g>
            );
          })}
          {markers?.map((mk, i) =>
            mk.x !== undefined ? (
              <g key={`mk${i}`}>
                <line
                  x1={m.toX(mk.x)}
                  y1={m.toY(yMin)}
                  x2={m.toX(mk.x)}
                  y2={m.toY(yMax)}
                  stroke={mk.color ?? "currentColor"}
                  strokeWidth={1.4}
                  strokeDasharray="4 4"
                  opacity={0.7}
                />
                {mk.label && (
                  <text x={m.toX(mk.x) + 5} y={m.toY(yMax) + 14} className="fill-current text-[10px] font-semibold opacity-80">
                    {mk.label}
                  </text>
                )}
              </g>
            ) : mk.y !== undefined ? (
              <g key={`mk${i}`}>
                <line
                  x1={m.toX(xMin)}
                  y1={m.toY(mk.y)}
                  x2={m.toX(xMax)}
                  y2={m.toY(mk.y)}
                  stroke={mk.color ?? "currentColor"}
                  strokeWidth={1.4}
                  strokeDasharray="4 4"
                  opacity={0.7}
                />
                {mk.label && (
                  <text x={m.toX(xMin) + 6} y={m.toY(mk.y) - 6} className="fill-current text-[10px] font-semibold opacity-80">
                    {mk.label}
                  </text>
                )}
              </g>
            ) : null,
          )}
          <Legend className="mt-2" items={series.map((s) => ({ color: s.color, label: s.label, dashed: s.dashed }))} />
          {integerX && null}
        </>
      )}
    </Plane>
  );
}

// ---------------------------------------------------------------------------
// HBars — horizontal bar chart (importances, coefficients)
// ---------------------------------------------------------------------------

export function HBars({
  items,
  max,
  unit = "",
  ariaLabel,
  signed = false,
}: {
  items: { label: string; value: number; color?: string }[];
  max?: number;
  unit?: string;
  ariaLabel: string;
  signed?: boolean;
}) {
  const bound = max ?? Math.max(1e-9, ...items.map((i) => Math.abs(i.value)));
  return (
    <div role="img" aria-label={ariaLabel} className="space-y-2">
      {items.map((it) => {
        const w = Math.abs(it.value) / bound;
        const pos = it.value >= 0;
        return (
          <div key={it.label} className="flex items-center gap-3">
            <span className="w-36 shrink-0 truncate text-[11.5px] font-medium text-ink-2" title={it.label}>
              {it.label}
            </span>
            <div className="relative h-5 flex-1 overflow-hidden rounded-md bg-surface-inset">
              {signed ? (
                <div className="absolute inset-y-0 left-1/2 w-px bg-current opacity-20" />
              ) : null}
              <div
                className={cn("absolute inset-y-0 rounded-md transition-all duration-300", pos ? "" : "right-0")}
                style={{
                  left: signed ? (pos ? "50%" : `${50 - w * 50}%`) : 0,
                  width: `${(signed ? w * 50 : w) * 100}%`,
                  background: it.color ?? "var(--dv-viz-4)",
                  opacity: 0.85,
                }}
              />
            </div>
            <span className="w-20 shrink-0 text-right font-mono text-[11.5px] tabular text-ink">
              {it.value.toFixed(3)}
              {unit}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// ConfusionGrid
// ---------------------------------------------------------------------------

export function ConfusionGrid({
  tp,
  fp,
  fn,
  tn,
  classLabels = ["negative", "positive"],
  caption,
}: {
  tp: number;
  fp: number;
  fn: number;
  tn: number;
  classLabels?: [string, string];
  caption?: string;
}) {
  const total = Math.max(1, tp + fp + fn + tn);
  const cell = (n: number, tone: "good" | "bad" | "warn" | "plain") => {
    const bg =
      tone === "good" ? "var(--dv-success-bg, rgba(15,118,110,.12))" : tone === "bad" ? "var(--dv-danger-bg, rgba(194,65,91,.12))" : tone === "warn" ? "var(--dv-warning-bg, rgba(180,83,9,.12))" : "var(--dv-surface-inset, transparent)";
    return (
      <div className="rounded-lg border border-border-subtle p-3 text-center" style={{ background: bg }}>
        <div className="font-mono text-2xl font-semibold tabular text-ink">{n}</div>
        <div className="mt-0.5 text-[10px] font-medium uppercase tracking-wide text-ink-3">
          {(100 * (n / total)).toFixed(1)}%
        </div>
      </div>
    );
  };
  return (
    <div role="img" aria-label={`confusion matrix: ${tp} true positive, ${fp} false positive, ${fn} false negative, ${tn} true negative`}>
      <div className="grid grid-cols-[auto_1fr_1fr] items-center gap-2">
        <span />
        <span className="text-center text-[11px] font-semibold text-ink-3">predicted {classLabels[0]}</span>
        <span className="text-center text-[11px] font-semibold text-ink-3">predicted {classLabels[1]}</span>
        <span className="rotate-180 text-[11px] font-semibold text-ink-3 [writing-mode:vertical-rl]">
          actual {classLabels[1]}
        </span>
        {cell(fn, "bad")}
        {cell(tp, "good")}
        <span className="rotate-180 text-[11px] font-semibold text-ink-3 [writing-mode:vertical-rl]">
          actual {classLabels[0]}
        </span>
        {cell(tn, "good")}
        {cell(fp, "bad")}
      </div>
      {caption && <p className="mt-2 text-[11.5px] leading-relaxed text-ink-3">{caption}</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// DendrogramView
// ---------------------------------------------------------------------------

export interface DendroNode {
  x: number; // leaf slot (for leaves) or midpoint of children
  y: number; // merge height
  left?: DendroNode;
  right?: DendroNode;
  leafIndex?: number;
}

/** Build a dendrogram layout from HAC merge steps (leaf order = index order). */
export function dendroLayout(steps: { a: number; b: number; d: number; size: number }[], n: number): { root: DendroNode | null; maxH: number } {
  const nodes = new Map<number, DendroNode>();
  for (let i = 0; i < n; i++) nodes.set(i, { x: i, y: 0, leafIndex: i });
  let maxX = n - 1;
  for (const s of steps) {
    const l = nodes.get(s.a);
    const r = nodes.get(s.b);
    if (!l || !r) continue;
    const parent: DendroNode = { x: (l.x + r.x) / 2, y: s.d, left: l, right: r };
    nodes.delete(s.a);
    nodes.delete(s.b);
    const id = n + steps.indexOf(s);
    nodes.set(id, parent);
    maxX = Math.max(maxX, parent.x);
  }
  const root = [...nodes.values()][0] ?? null;
  return { root, maxH: Math.max(1e-9, ...steps.map((s) => s.d)) };
}

export function DendrogramView({
  root,
  maxH,
  n,
  cutHeight,
  labels,
  ariaLabel,
  onCutChange,
}: {
  root: DendroNode | null;
  maxH: number;
  n: number;
  cutHeight: number;
  labels: string[];
  ariaLabel: string;
  onCutChange?: (h: number) => void;
}) {
  const W = 640;
  const H = 300;
  const padL = 10;
  const padR = 10;
  const padT = 18;
  const padB = 34;
  const xOf = (x: number) => padL + (x / Math.max(1, n - 1)) * (W - padL - padR);
  const yOf = (y: number) => H - padB - (Math.min(y, maxH) / maxH) * (H - padT - padB);
  const lines: ReactNode[] = [];
  const walk = (node: DendroNode) => {
    if (!node.left && !node.right) return;
    for (const child of [node.left!, node.right!]) {
      lines.push(
        <g key={`l${lines.length}`}>
          <path
            d={`M ${xOf(node.x).toFixed(1)} ${yOf(node.y).toFixed(1)} L ${xOf(node.x).toFixed(1)} ${yOf(child.y).toFixed(1)} L ${xOf(child.x).toFixed(1)} ${yOf(child.y).toFixed(1)}`}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.4}
            opacity={0.75}
          />
        </g>,
      );
      walk(child);
    }
  };
  if (root) walk(root);
  const cutY = yOf(Math.min(cutHeight, maxH));
  return (
    <div className="dv-chart-scroll">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ariaLabel} style={{ width: "100%", height: "auto", display: "block" }}>
        {/* height axis */}
        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <g key={`t${f}`}>
            <line x1={padL} y1={yOf(f * maxH)} x2={W - padR} y2={yOf(f * maxH)} stroke="currentColor" strokeWidth={0.5} opacity={0.12} />
            <text x={padL + 2} y={yOf(f * maxH) - 4} className="fill-current text-[9.5px] tabular opacity-50">
              {(f * maxH).toFixed(1)}
            </text>
          </g>
        ))}
        {lines}
        {root && (
          <>
            {/* leaves — stride the labels so dense trees stay readable */}
            {labels.map((lab, i) => {
              const stride = Math.max(1, Math.ceil(labels.length / 24));
              if (i % stride !== 0 && i !== labels.length - 1) return null;
              return (
                <text
                  key={i}
                  x={xOf(i)}
                  y={H - 12}
                  textAnchor={i === labels.length - 1 && i % stride !== 0 ? "end" : "middle"}
                  className="fill-current text-[10px] opacity-70"
                >
                  {lab}
                </text>
              );
            })}
          </>
        )}
        {/* the cut line */}
        <g>
          <line
            x1={padL}
            y1={cutY}
            x2={W - padR}
            y2={cutY}
            stroke="var(--dv-viz-4)"
            strokeWidth={1.8}
            strokeDasharray="7 4"
            onClick={undefined}
          />
          <text x={W - padR} y={cutY - 5} textAnchor="end" className="fill-current text-[10px] font-semibold" fill="var(--dv-viz-4)">
            cut = {cutHeight.toFixed(2)}
          </text>
        </g>
        {onCutChange && (
          <line
            x1={padL}
            y1={cutY}
            x2={W - padR}
            y2={cutY}
            stroke="transparent"
            strokeWidth={18}
            style={{ cursor: "ns-resize" }}
            pointerEvents="stroke"
          />
        )}
      </svg>
    </div>
  );
}

// ---------------------------------------------------------------------------
// TreeView — CART decision tree diagram
// ---------------------------------------------------------------------------

export interface TreeVisNode {
  gini: number;
  n: number;
  samples: number[];
  isLeaf: boolean;
  prediction?: number;
  feature?: number;
  threshold?: number;
  left?: TreeVisNode;
  right?: TreeVisNode;
}

/** Horizontal tree: split nodes show feature ≤ threshold; leaves the class. */
export function TreeView({
  root,
  featureNames,
  classNames,
  maxDepth,
  ariaLabel,
}: {
  root: TreeVisNode;
  featureNames: string[];
  classNames: string[];
  maxDepth: number;
  ariaLabel: string;
}) {
  const W = 640;
  const rowH = 58;
  const height = Math.min(8, maxDepth + 1) * rowH + 30;
  // count leaves to spread horizontally
  let leaves = 0;
  const countLeaves = (nd: TreeVisNode): number => {
    if (nd.isLeaf) return 1;
    return countLeaves(nd.left!) + countLeaves(nd.right!);
  };
  leaves = Math.max(1, countLeaves(root));
  let leafCursor = 0;
  const positions: { x: number; y: number; node: TreeVisNode; parent?: { x: number; y: number } }[] = [];
  const layout = (nd: TreeVisNode, depth: number, parent?: { x: number; y: number }) => {
    if (nd.isLeaf || depth >= 8) {
      const x = ((leafCursor + 0.5) / leaves) * W;
      leafCursor++;
      positions.push({ x, y: depth * rowH + 20, node: nd, parent });
      return x;
    }
    // internal: children first (post-order gives us child centroids)
    const l = layout(nd.left!, depth + 1, undefined);
    const r = layout(nd.right!, depth + 1, undefined);
    const x = depth === 0 ? W / 2 : (l + r) / 2;
    positions.push({ x, y: depth * rowH + 20, node: nd, parent });
    // patch children's parent pointers
    for (let i = positions.length - 1; i >= 0; i--) {
      const p = positions[i];
      if (p.parent === undefined && (p.node === nd.left || p.node === nd.right) && p.y === (depth + 1) * rowH + 20) {
        p.parent = { x, y: depth * rowH + 20 };
      }
    }
    return x;
  };
  layout(root, 0);
  const labelOf = (nd: TreeVisNode) =>
    nd.isLeaf
      ? `class ${classNames[nd.prediction ?? 0] ?? nd.prediction}`
      : `${featureNames[nd.feature ?? 0] ?? "?"} ≤ ${(nd.threshold ?? 0).toFixed(2)}`;
  return (
    <div className="dv-chart-scroll">
      <svg viewBox={`0 0 ${W} ${height}`} role="img" aria-label={ariaLabel} style={{ width: "100%", height: "auto", display: "block" }}>
        {positions.map((p, i) =>
          p.parent ? (
            <path
              key={`e${i}`}
              d={`M ${p.parent.x.toFixed(1)} ${p.parent.y + 14} C ${p.parent.x.toFixed(1)} ${(p.parent.y + p.y) / 2}, ${p.x.toFixed(1)} ${(p.parent.y + p.y) / 2}, ${p.x.toFixed(1)} ${p.y - 14}`}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.2}
              opacity={0.35}
            />
          ) : null,
        )}
        {positions.map((p, i) => {
          const total = p.node.samples.reduce((s, v) => s + v, 0) || 1;
          const dominant = p.node.samples.indexOf(Math.max(...p.node.samples));
          const fill = p.node.isLeaf ? CLASS_COLORS[dominant % CLASS_COLORS.length] : "transparent";
          return (
            <g key={`n${i}`}>
              <rect
                x={p.x - 52}
                y={p.y - 14}
                width={104}
                height={28}
                rx={6}
                fill={fill === "transparent" ? "transparent" : fill}
                fillOpacity={0.16}
                stroke={p.node.isLeaf ? fill : "currentColor"}
                strokeOpacity={p.node.isLeaf ? 0.6 : 0.3}
              />
              <text x={p.x} y={p.y - 3} textAnchor="middle" className="fill-current text-[9.5px] font-semibold">
                {labelOf(p.node).slice(0, 22)}
              </text>
              <text x={p.x} y={p.y + 9} textAnchor="middle" className="fill-current text-[8.5px] tabular opacity-60">
                n={p.node.n} · gini={p.node.gini.toFixed(2)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// ---------------------------------------------------------------------------
// NetDiagram — MLP architecture
// ---------------------------------------------------------------------------

export function NetDiagram({
  layerSizes,
  weights,
  activations,
  ariaLabel,
  highlightNeuron,
  weightScale = 1,
  showWeights = true,
}: {
  layerSizes: number[];
  /** W[l][i][j] — connection layer l, from neuron j (in) to i (out) */
  weights?: number[][][];
  /** activation value per neuron (for fill intensity), per layer */
  activations?: number[][];
  ariaLabel: string;
  highlightNeuron?: { layer: number; index: number };
  weightScale?: number;
  showWeights?: boolean;
}) {
  const W = 640;
  const H = 320;
  const padX = 80;
  const padY = 30;
  const maxN = Math.max(...layerSizes);
  const colX = (l: number) => padX + (l * (W - 2 * padX)) / Math.max(1, layerSizes.length - 1);
  const neuronY = (l: number, i: number) =>
    padY + ((i + 0.5) / layerSizes[l]) * (H - 2 * padY) * (layerSizes[l] / maxN) + (H - 2 * padY) * (1 - layerSizes[l] / maxN) / 2;
  const nOf = (l: number, i: number) => ({ cx: colX(l), cy: neuronY(l, i) });
  const act = (l: number, i: number) => {
    if (!activations || !activations[l]) return 0.25;
    const v = activations[l][i];
    return Math.max(0.1, Math.min(1, Math.abs(v)));
  };
  return (
    <div className="dv-chart-scroll">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ariaLabel} style={{ width: "100%", height: "auto", display: "block" }}>
        {showWeights &&
          weights?.map((wl, l) =>
            wl.map((row, i) =>
              row.map((w, j) => {
                const a = nOf(l, j);
                const b = nOf(l + 1, i);
                const mag = Math.min(1, Math.abs(w) * weightScale);
                const color = w >= 0 ? "#4A4CC2" : "#C2415B";
                return (
                  <line
                    key={`w${l}-${i}-${j}`}
                    x1={a.cx}
                    y1={a.cy}
                    x2={b.cx}
                    y2={b.cy}
                    stroke={color}
                    strokeWidth={0.4 + 2.6 * mag}
                    opacity={0.15 + 0.55 * mag}
                  />
                );
              }),
            ),
          )}
        {layerSizes.map((sz, l) =>
          Array.from({ length: sz }, (_, i) => {
            const { cx, cy } = nOf(l, i);
            const isHi = highlightNeuron?.layer === l && highlightNeuron?.index === i;
            return (
              <circle
                key={`n${l}-${i}`}
                cx={cx}
                cy={cy}
                r={isHi ? 10 : 8}
                fill={CLASS_COLORS[l % CLASS_COLORS.length]}
                fillOpacity={0.25 + 0.7 * act(l, i)}
                stroke={isHi ? "currentColor" : CLASS_COLORS[l % CLASS_COLORS.length]}
                strokeWidth={isHi ? 2.4 : 1.2}
              />
            );
          }),
        )}
        {layerSizes.map((sz, l) => (
          <text
            key={`lab${l}`}
            x={colX(l)}
            y={H - 8}
            textAnchor="middle"
            className="fill-current text-[10px] font-semibold opacity-70"
          >
            {l === 0 ? "input" : l === layerSizes.length - 1 ? "output" : `hidden ${l}`}
            <tspan className="tabular" dx="4" opacity="0.8">
              ({sz})
            </tspan>
          </text>
        ))}
      </svg>
    </div>
  );
}

// ---------------------------------------------------------------------------
// AttentionMatrix
// ---------------------------------------------------------------------------

export function AttentionMatrix({
  weights,
  tokens,
  ariaLabel,
  onHover,
}: {
  weights: number[][];
  tokens: string[];
  ariaLabel: string;
  onHover?: (cell: { i: number; j: number } | null) => void;
}) {
  const n = tokens.length;
  const cell = 34;
  const padL = 64;
  const padT = 26;
  const W = padL + n * cell + 8;
  const H = padT + n * cell + 58;
  return (
    <div className="dv-chart-scroll">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={ariaLabel} style={{ width: "100%", height: "auto", display: "block" }}>
        {weights.map((row, i) =>
          row.map((w, j) => {
            const hue = 210 - 40 * w; // deep blue → warm
            return (
              <rect
                key={`a${i}-${j}`}
                x={padL + j * cell}
                y={padT + i * cell}
                width={cell - 2}
                height={cell - 2}
                rx={3}
                fill={`hsl(${hue} 65% ${25 + 45 * w}%)`}
                onMouseEnter={() => onHover?.({ i, j })}
                onMouseLeave={() => onHover?.(null)}
                style={{ cursor: onHover ? "crosshair" : undefined }}
              />
            );
          }),
        )}
        {weights.map((row, i) =>
          row.map((w, j) =>
            w > 0.45 ? (
              <text
                key={`t${i}-${j}`}
                x={padL + j * cell + (cell - 2) / 2}
                y={padT + i * cell + (cell - 2) / 2 + 3.5}
                textAnchor="middle"
                className="pointer-events-none fill-white font-mono text-[9px] tabular"
              >
                {w.toFixed(2)}
              </text>
            ) : null,
          ),
        )}
        {tokens.map((t, j) => (
          <text
            key={`col${j}`}
            x={padL + j * cell + (cell - 2) / 2}
            y={padT - 8}
            textAnchor="middle"
            className="fill-current font-mono text-[10px] opacity-75"
          >
            {t}
          </text>
        ))}
        {tokens.map((t, i) => (
          <text
            key={`row${i}`}
            x={padL - 8}
            y={padT + i * cell + (cell - 2) / 2 + 3.5}
            textAnchor="end"
            className="fill-current font-mono text-[10px] opacity-75"
          >
            {t}
          </text>
        ))}
        <text x={W / 2} y={H - 30} textAnchor="middle" className="fill-current text-[10.5px] font-semibold opacity-70">
          keys (attended to) →
        </text>
        <text x={W / 2} y={H - 14} textAnchor="middle" className="fill-current text-[10.5px] font-semibold opacity-70">
          ↑ queries (attending from)
        </text>
      </svg>
    </div>
  );
}
