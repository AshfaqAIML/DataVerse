"use client";

/**
 * graphkit/matrixviz.tsx — grid-mapped visualizations:
 * Heatmap (sequential/diverging scales + colorbar)
 * MatrixViz (matrix anatomy with structural highlights).
 *
 * The demo correlation matrix is genuinely computed: a seeded multivariate
 * sample is generated, then Pearson r between every pair of columns.
 */

import { useMemo, useState, type PointerEvent as ReactPointerEvent } from "react";
import { GkFrame, GkPlot, GkReadouts, GkTip, useGkSurface } from "./frame";
import { fmt, seeded, seriesFor, type GkSurfaceMode } from "./tokens";

// ---------------------------------------------------------------------------
// colour scales
// ---------------------------------------------------------------------------

function hexToRgb(h: string): [number, number, number] {
  const s = h.replace("#", "");
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
}

function mixHex(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const bl = Math.round(b1 + (b2 - b1) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

/** Multi-stop linear interpolation between hex stops. */
export function rampColor(stops: string[], t: number): string {
  const clamped = Math.min(Math.max(t, 0), 1);
  const seg = 1 / (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(clamped / seg));
  return mixHex(stops[i], stops[i + 1], (clamped - i * seg) / seg);
}

/** Sequential scientific ramp: midnight → indigo → pale violet. */
export const SEQUENTIAL = ["#0D1226", "#2D3B8E", "#6A72D6", "#A98BDF", "#E4DBF8"];

/** Diverging ramp for correlations: rose ← neutral → indigo. */
export const DIVERGING = ["#E08BA0", "#5A2334", "#141826", "#2D3B8E", "#8189DF"];

// ---------------------------------------------------------------------------
// 8 · Heatmap
// ---------------------------------------------------------------------------

export function Heatmap({
  matrix,
  rowLabels,
  colLabels,
  title = "Heatmap",
  subtitle,
  eyebrow = "Analytics",
  scale = "sequential",
  domain,
  formatValue = (v: number) => fmt(v, 2),
  showValues = false,
  surface,
}: {
  matrix: number[][];
  rowLabels: string[];
  colLabels: string[];
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  scale?: "sequential" | "diverging";
  /** value domain for the colour mapping (auto from data if omitted) */
  domain?: [number, number];
  formatValue?: (v: number) => string;
  showValues?: boolean;
  surface?: GkSurfaceMode;
}) {
  const mode = useGkSurface();
  const [hover, setHover] = useState<{ i: number; j: number } | null>(null);

  const [lo, hi] = useMemo(() => {
    if (domain) return domain;
    const flat = matrix.flat();
    return [Math.min(...flat), Math.max(...flat)];
  }, [matrix, domain]);

  const colorFor = (v: number) => {
    const t = (v - lo) / (hi - lo || 1);
    return rampColor(scale === "diverging" ? DIVERGING : SEQUENTIAL, t);
  };

  const rows = matrix.length;
  const cols = matrix[0]?.length ?? 0;
  const W = 680;
  const H = 680;
  const padL = 128;
  const padR = 74;
  const padT = 44;
  const padB = 14;
  const cw = (W - padL - padR) / cols;
  const ch = (H - padT - padB) / rows;
  const ink = mode === "screen" ? "#9AA3B5" : "currentColor";

  const onCell = (i: number, j: number) => (e: ReactPointerEvent<SVGGElement>) => {
    if (e.type === "pointerleave") setHover(null);
    else setHover({ i, j });
  };

  return (
    <GkFrame title={title} subtitle={subtitle} eyebrow={eyebrow} surface={surface}>
      <div className="gk-scroll relative">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}: ${rows} by ${cols} matrix`} style={{ width: "100%", height: "auto", display: "block" }}>
          {/* column labels (rotated 45°) */}
          {colLabels.map((c, j) => (
            <text
              key={j}
              x={padL + cw * (j + 0.5) + 4}
              y={padT - 8}
              textAnchor="start"
              transform={`rotate(-38 ${padL + cw * (j + 0.5) + 4} ${padT - 8})`}
              className="fill-current text-[10px] font-medium"
              style={{ fill: ink, opacity: 0.85 }}
            >
              {c}
            </text>
          ))}
          {/* row labels */}
          {rowLabels.map((r, i) => (
            <text key={i} x={padL - 10} y={padT + ch * (i + 0.5) + 3.5} textAnchor="end" className="fill-current text-[10.5px] font-medium" style={{ fill: ink, opacity: 0.9 }}>
              {r}
            </text>
          ))}
          {/* cells */}
          {matrix.map((row, i) =>
            row.map((v, j) => {
              const on = hover?.i === i && hover?.j === j;
              return (
                <g key={`${i}-${j}`} onPointerEnter={onCell(i, j)} onPointerLeave={onCell(i, j)} style={{ cursor: "default" }}>
                  <rect
                    x={padL + cw * j + 0.8}
                    y={padT + ch * i + 0.8}
                    width={cw - 1.6}
                    height={ch - 1.6}
                    rx={3}
                    fill={colorFor(v)}
                    stroke={on ? "#E4E4E7" : "transparent"}
                    strokeWidth={on ? 1.4 : 0}
                    className="gk-pop"
                    style={{ animationDelay: `${(i * cols + j) * 0.006}s` }}
                  />
                  {showValues && cw > 30 && ch > 20 && (
                    <text x={padL + cw * (j + 0.5)} y={padT + ch * (i + 0.5) + 3.5} textAnchor="middle" className="fill-current font-mono text-[9.5px] tabular" style={{ fill: v > (lo + hi) / 2 ? "#0C0E13" : "#C9CEDA" }}>
                      {formatValue(v)}
                    </text>
                  )}
                </g>
              );
            }),
          )}
          {/* colorbar */}
          {Array.from({ length: 90 }, (_, k) => k).map((k) => (
            <rect key={k} x={W - 40} y={padT + (k / 90) * (H - padT - padB)} width={12} height={(H - padT - padB) / 90 + 0.6} fill={colorFor(scale === "diverging" ? hi - ((hi - lo) * k) / 89 : hi - ((hi - lo) * k) / 89)} />
          ))}
          <rect x={W - 40} y={padT} width={12} height={H - padT - padB} fill="none" stroke={ink} strokeWidth={0.8} opacity={0.4} />
          <text x={W - 40 + 16} y={padT + 4} className="fill-current font-mono text-[9px]" style={{ fill: ink }}>
            {formatValue(hi)}
          </text>
          <text x={W - 40 + 16} y={H - padB} className="fill-current font-mono text-[9px]" style={{ fill: ink }}>
            {formatValue(lo)}
          </text>
        </svg>
        {hover && (
          <GkTip px={padL + cw * (hover.j + 0.5)} py={padT + ch * (hover.i + 0.5)} W={W} H={H}>
            <span className="text-slate-300">
              {rowLabels[hover.i]} × {colLabels[hover.j]}
            </span>
            <div className="text-white">{formatValue(matrix[hover.i][hover.j])}</div>
          </GkTip>
        )}
      </div>
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 14 · MatrixViz — anatomy of a matrix
// ---------------------------------------------------------------------------

type MatrixPattern = "identity" | "diagonal" | "symmetric" | "upper" | "tridiagonal" | "sparse";

const PATTERN_LABEL: Record<MatrixPattern, string> = {
  identity: "I — identity",
  diagonal: "D — diagonal",
  symmetric: "S — symmetric",
  upper: "U — upper triangular",
  tridiagonal: "T — tridiagonal",
  sparse: "A — sparse (15%)",
};

function buildMatrix(pattern: MatrixPattern, n: number, seed = 5): number[][] {
  const rng = seeded(seed);
  const M: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      switch (pattern) {
        case "identity":
          M[i][j] = i === j ? 1 : 0;
          break;
        case "diagonal":
          M[i][j] = i === j ? Math.round((i + 1) * (0.5 + rng() * 1.5) * 10) / 10 : 0;
          break;
        case "symmetric":
          if (i <= j) {
            const v = Math.round((rng() * 9 + 1) * 10) / 10;
            M[i][j] = v;
            M[j][i] = v;
          }
          break;
        case "upper":
          M[i][j] = i <= j ? Math.round((rng() * 9 + 1) * 10) / 10 : 0;
          break;
        case "tridiagonal":
          M[i][j] = Math.abs(i - j) <= 1 ? Math.round((rng() * 8 + 2) * 10) / 10 : 0;
          break;
        case "sparse":
          M[i][j] = rng() < 0.15 ? Math.round((rng() * 9 + 1) * 10) / 10 : 0;
          break;
      }
    }
  }
  return M;
}

export function MatrixViz({
  title = "Matrix visualization",
  subtitle = "Structure is colour: diagonal cells glow violet, off-diagonal entries shade with magnitude, zeros stay quiet.",
  eyebrow = "Mathematics",
  n: initialN = 6,
  surface,
}: {
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  n?: number;
  surface?: GkSurfaceMode;
}) {
  const mode = useGkSurface();
  const screen = mode === "screen";
  const ramp = seriesFor(mode);
  const [pattern, setPattern] = useState<MatrixPattern>("symmetric");
  const [n, setN] = useState(initialN);
  const [hover, setHover] = useState<{ i: number; j: number } | null>(null);

  const M = useMemo(() => buildMatrix(pattern, n), [pattern, n]);
  const nnz = M.flat().filter((v) => v !== 0).length;
  const trace = M.reduce((s, row, i) => s + row[i], 0);
  const isSym = useMemo(() => M.every((row, i) => row.every((v, j) => v === M[j][i])), [M]);

  const W = 680;
  const H = 560;
  const padL = 120;
  const padR = 36;
  const padT = 46;
  const padB = 66;
  const cw = (W - padL - padR) / n;
  const ch = (H - padT - padB) / n;
  const ink = screen ? "#9AA3B5" : "currentColor";

  const cellFill = (v: number, i: number, j: number) => {
    if (v === 0) return screen ? "rgba(129,137,223,0.06)" : "color-mix(in srgb, currentColor 6%, transparent)";
    if (i === j) return rampColor(["#4A3A78", "#A98BDF", "#E4DBF8"], Math.min(Math.abs(v) / 10, 1));
    return rampColor(["#1D2560", "#6A72D6", "#C7CBF4"], Math.min(Math.abs(v) / 10, 1));
  };

  return (
    <GkFrame
      title={title}
      subtitle={subtitle}
      eyebrow={eyebrow}
      surface={surface}
      toolbar={
        <div className="flex items-center gap-1 rounded-lg bg-surface-inset p-0.5" role="group" aria-label="Matrix pattern">
          {(Object.keys(PATTERN_LABEL) as MatrixPattern[]).map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={pattern === p}
              onClick={() => setPattern(p)}
              className={`rounded-md px-2 py-1 text-[10.5px] font-semibold transition-colors ${pattern === p ? "bg-surface text-ink shadow-e1" : "text-ink-3 hover:text-ink"}`}
            >
              {PATTERN_LABEL[p].split(" — ")[0]}
            </button>
          ))}
        </div>
      }
      readouts={
        <GkReadouts
          items={[
            { label: "shape", value: `${n} × ${n}` },
            { label: "non-zeros", value: `${nnz} / ${n * n}` },
            { label: "trace", value: fmt(trace, 1) },
            { label: "symmetric?", value: isSym ? "yes" : "no", color: isSym ? ramp[4] : ramp[5] },
          ]}
          cols={4}
        />
      }
    >
      <div className="mb-3 flex items-center gap-3 text-xs font-medium text-ink-2">
        <span className="w-24 shrink-0 text-ink-3">dimension n</span>
        <input
          type="range"
          min={3}
          max={9}
          step={1}
          value={n}
          aria-label="Matrix dimension"
          onChange={(e) => setN(Number(e.target.value))}
          className="h-1.5 w-40 cursor-pointer appearance-none rounded-full bg-surface-inset accent-viz-2"
        />
        <span className="w-6 font-mono text-xs tabular text-ink">{n}</span>
        <span className="ml-auto text-ink-3">{PATTERN_LABEL[pattern]}</span>
      </div>
      <div className="gk-scroll relative">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${n} by ${n} ${pattern} matrix`} style={{ width: "100%", height: "auto" }}>
          {/* bracket frame */}
          <path d={`M ${padL - 14} ${padT - 10} A 12 12 0 0 0 ${padL - 26} ${padT + 2} L ${padL - 26} ${H - padB - 2} A 12 12 0 0 0 ${padL - 14} ${H - padB + 10}`} fill="none" stroke={ink} strokeWidth={1.6} opacity={0.5} />
          <path d={`M ${W - padR + 14} ${padT - 10} A 12 12 0 0 1 ${W - padR + 26} ${padT + 2} L ${W - padR + 26} ${H - padB - 2} A 12 12 0 0 1 ${W - padR + 14} ${H - padB + 10}`} fill="none" stroke={ink} strokeWidth={1.6} opacity={0.5} />
          {/* row/col index labels */}
          {Array.from({ length: n }, (_, i) => i).map((i) => (
            <text key={`r${i}`} x={padL - 34} y={padT + ch * (i + 0.5) + 3.5} textAnchor="end" className="fill-current font-mono text-[9px] tabular" style={{ fill: ink, opacity: 0.7 }}>
              i={i}
            </text>
          ))}
          {Array.from({ length: n }, (_, j) => j).map((j) => (
            <text key={`c${j}`} x={padL + cw * (j + 0.5)} y={padT - 10} textAnchor="middle" className="fill-current font-mono text-[9px] tabular" style={{ fill: ink, opacity: 0.7 }}>
              j={j}
            </text>
          ))}
          {M.map((row, i) =>
            row.map((v, j) => {
              const on = hover?.i === i && hover?.j === j;
              return (
                <g
                  key={`${i}-${j}`}
                  onPointerEnter={() => setHover({ i, j })}
                  onPointerLeave={() => setHover(null)}
                  style={{ cursor: "default" }}
                  className="gk-pop"
                >
                  <rect
                    x={padL + cw * j + 1}
                    y={padT + ch * i + 1}
                    width={cw - 2}
                    height={ch - 2}
                    rx={4}
                    fill={cellFill(v, i, j)}
                    stroke={on ? "#E4E4E7" : "transparent"}
                    strokeWidth={on ? 1.6 : 0}
                    style={{ animationDelay: `${(i * n + j) * 0.014}s` }}
                  />
                  {v !== 0 && cw > 26 && (
                    <text x={padL + cw * (j + 0.5)} y={padT + ch * (i + 0.5) + 3.5} textAnchor="middle" className="fill-current font-mono text-[10px] tabular font-semibold" style={{ fill: Math.abs(v) > 5 ? "#0C0E13" : "#E7E9F2" }}>
                      {fmt(v, 1)}
                    </text>
                  )}
                </g>
              );
            }),
          )}
          {/* hover crosshair guides */}
          {hover && (
            <>
              <rect x={padL} y={padT + ch * hover.i} width={cw * n} height={ch} fill={screen ? "#8189DF" : "currentColor"} opacity={0.08} />
              <rect x={padL + cw * hover.j} y={padT} width={cw} height={ch * n} fill={screen ? "#8189DF" : "currentColor"} opacity={0.08} />
            </>
          )}
        </svg>
        {hover && (
          <GkTip px={padL + cw * (hover.j + 0.5)} py={padT + ch * (hover.i + 0.5)} W={W} H={H}>
            <span className="text-slate-300">A[{hover.i}][{hover.j}]</span>
            <div className="text-white">{fmt(M[hover.i][hover.j], 1)}</div>
            <span className="text-slate-400">{hover.i === hover.j ? "diagonal entry" : "off-diagonal"}</span>
          </GkTip>
        )}
      </div>
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// demo data — a genuinely computed correlation matrix
// ---------------------------------------------------------------------------

/** Pearson r between two arrays. */
export function pearson(xs: number[], ys: number[]): number {
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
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

/** Correlation matrix of a seeded 6-variable factor model, n = 160 samples. */
export function demoCorrelationMatrix(): { matrix: number[][]; labels: string[] } {
  const rng = seeded(2024);
  const gauss = () => {
    const u = Math.max(rng(), 1e-9);
    const v = Math.max(rng(), 1e-9);
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  const N = 160;
  const noise = () => Array.from({ length: N }, gauss);
  const f1 = noise();
  const f2 = noise();
  const e1 = noise();
  const e2 = noise();
  const e3 = noise();
  const e4 = noise();
  const e5 = noise();
  const e6 = noise();
  const e7 = noise();
  const vars = [
    f1.map((f, i) => 20 + 1.6 * f + 0.8 * e1[i]), // study hours
    f1.map((f, i) => 55 + 3.4 * f + 1.4 * e2[i]), // final score
    f1.map((f, i) => 72 + 2.1 * f + 2.6 * e3[i]), // quiz average
    f1.map((f, i) => 3 + 0.7 * f + 0.9 * f2[i] + 0.5 * e4[i]), // projects
    e5.map((e) => 82 + 9 * e), // attendance (independent)
    f2.map((f, i) => 12 + 2.8 * f + 1.1 * e6[i]), // forum posts
  ];
  void e7;
  const labels = ["hours", "score", "quiz", "projects", "attend", "forum"];
  const matrix = vars.map((a) => vars.map((b) => Math.round(pearson(a, b) * 1000) / 1000));
  return { matrix, labels };
}
