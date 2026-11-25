"use client";

/**
 * graphkit/dist.tsx — point-cloud and distribution charts:
 * ScatterPlot, BubbleChart, Histogram, BoxPlot.
 *
 * Everything statistical here is computed from the input arrays with the
 * textbook formulas (quantiles by linear interpolation, OLS via cov/var,
 * Pearson r) — no pre-baked numbers.
 */

import { useMemo, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  AnimatedLine,
  GkAnnotation,
  GkFrame,
  GkLegend,
  GkPlot,
  GkReadouts,
  GkTip,
  GlowDot,
  extentOf,
  paddedExtent,
  smoothPath,
  useGkSurface,
  type GkMap,
} from "./frame";
import { fmt, seeded, seriesFor, type GkSurfaceMode } from "./tokens";

// ---------------------------------------------------------------------------
// statistics helpers (textbook, honest)
// ---------------------------------------------------------------------------

export function quantile(sorted: number[], q: number): number {
  if (sorted.length === 0) return NaN;
  if (sorted.length === 1) return sorted[0];
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return lo === hi ? sorted[lo] : sorted[lo] + (pos - lo) * (sorted[hi] - sorted[lo]);
}

export function mean(xs: number[]): number {
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN;
}

export function stdev(xs: number[]): number {
  if (xs.length < 2) return 0;
  const m = mean(xs);
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1));
}

/** OLS fit + Pearson r, returned together. */
export function olsFit(pts: Array<{ x: number; y: number }>): { slope: number; intercept: number; r: number } {
  const n = pts.length;
  if (n < 2) return { slope: 0, intercept: 0, r: 0 };
  const mx = mean(pts.map((p) => p.x));
  const my = mean(pts.map((p) => p.y));
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (const p of pts) {
    sxy += (p.x - mx) * (p.y - my);
    sxx += (p.x - mx) ** 2;
    syy += (p.y - my) ** 2;
  }
  const slope = sxx > 0 ? sxy / sxx : 0;
  const r = sxx > 0 && syy > 0 ? sxy / Math.sqrt(sxx * syy) : 0;
  return { slope, intercept: my - slope * mx, r };
}

// ---------------------------------------------------------------------------
// 5 · ScatterPlot
// ---------------------------------------------------------------------------

export interface ScatterGroup {
  name: string;
  points: Array<{ x: number; y: number; label?: string }>;
  color?: string;
}

export function ScatterPlot({
  groups,
  title = "Scatter plot",
  subtitle,
  eyebrow = "Statistics",
  xLabel,
  yLabel,
  fitLine = true,
  aspect = 1.5,
  surface,
}: {
  groups: ScatterGroup[];
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  xLabel?: string;
  yLabel?: string;
  /** OLS regression line per group (computed live). */
  fitLine?: boolean;
  aspect?: number;
  surface?: GkSurfaceMode;
}) {
  const mode = useGkSurface();
  const ramp = seriesFor(mode);
  const [hover, setHover] = useState<{ g: number; i: number } | null>(null);
  const [selected, setSelected] = useState<{ g: number; i: number } | null>(null);
  const [hidden, setHidden] = useState<Set<number>>(new Set());

  const colored = groups.map((g, i) => ({ ...g, color: g.color ?? ramp[i % ramp.length] }));
  const visible = colored.filter((_, i) => !hidden.has(i));

  const xLim = useMemo(() => paddedExtent(colored.flatMap((g) => g.points.map((p) => p.x))), [colored]);
  const yLim = useMemo(() => paddedExtent(colored.flatMap((g) => g.points.map((p) => p.y))), [colored]);

  const onPointer = (e: ReactPointerEvent<SVGSVGElement>, m: GkMap) => {
    if (e.type === "pointerleave") {
      setHover(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * m.W;
    const py = ((e.clientY - rect.top) / rect.height) * m.H;
    // nearest visible point within 26 px
    let bestG = -1;
    let bestI = -1;
    let bestD = 26;
    visible.forEach((g) => {
      const gi = colored.indexOf(g);
      g.points.forEach((p, i) => {
        const dx = m.toX(p.x) - px;
        const dy = m.toY(p.y) - py;
        const d = Math.hypot(dx, dy);
        if (d < bestD) {
          bestD = d;
          bestG = gi;
          bestI = i;
        }
      });
    });
    setHover(bestG >= 0 ? { g: bestG, i: bestI } : null);
  };

  const focus = hover ?? selected;
  const focusPt = focus ? colored[focus.g]?.points[focus.i] : null;

  return (
    <GkFrame
      title={title}
      subtitle={subtitle}
      eyebrow={eyebrow}
      surface={surface}
      legend={
        <GkLegend
          items={colored.map((g) => ({ color: g.color ?? "#8189DF", label: g.name, shape: "dot" }))}
          hidden={hidden}
          onToggle={(i) =>
            setHidden((prev) => {
              const next = new Set(prev);
              if (next.has(i)) next.delete(i);
              else next.add(i);
              return next;
            })
          }
        />
      }
      readouts={
        focusPt ? (
          <GkReadouts
            items={[
              { label: "point", value: focusPt.label ?? `${fmt(focusPt.x, 1)}, ${fmt(focusPt.y, 1)}` },
              { label: "x", value: fmt(focusPt.x, 2) },
              { label: "y", value: fmt(focusPt.y, 2) },
              ...(fitLine && colored[focus!.g].points.length > 2
                ? (() => {
                    const f = olsFit(colored[focus!.g].points);
                    return [
                      { label: "OLS ŷ", value: fmt(f.slope * focusPt.x + f.intercept, 1) },
                      { label: "r", value: fmt(f.r, 3) },
                    ];
                  })()
                : []),
            ]}
          />
        ) : (
          <GkReadouts
            items={visible.map((g) => {
              const f = olsFit(g.points);
              return { label: `r · ${g.name}`, value: fmt(f.r, 3), color: g.color };
            })}
          />
        )
      }
    >
      <GkPlot
        xMin={xLim[0]}
        xMax={xLim[1]}
        yMin={yLim[0]}
        yMax={yLim[1]}
        xLabel={xLabel}
        yLabel={yLabel}
        aspect={aspect}
        ariaLabel={`${title}: ${colored.map((g) => `${g.name} (${g.points.length} points)`).join(", ")}`}
        onPointer={onPointer}
        overlay={(m) => {
          if (!focus || !focusPt) return null;
          return (
            <>
              <GkTip px={m.toX(focusPt.x)} py={m.toY(focusPt.y)} W={m.W} H={m.H}>
                {focusPt.label && <span className="text-slate-400">{focusPt.label}</span>}
                <div>
                  {xLabel ?? "x"}: <span className="text-white">{fmt(focusPt.x, 2)}</span>
                </div>
                <div>
                  {yLabel ?? "y"}: <span className="text-white">{fmt(focusPt.y, 2)}</span>
                </div>
              </GkTip>
              <GkAnnotation m={m} x={focusPt.x} y={focusPt.y} label={`${fmt(focusPt.x, 1)}, ${fmt(focusPt.y, 1)}`} />
            </>
          );
        }}
      >
        {(m) => (
          <>
            {visible.map((g) => {
              const fit = olsFit(g.points);
              const x1 = m.toX(xLim[0]);
              const x2 = m.toX(xLim[1]);
              const y1 = m.toY(fit.slope * xLim[0] + fit.intercept);
              const y2 = m.toY(fit.slope * xLim[1] + fit.intercept);
              return (
                <g key={g.name}>
                  {fitLine && g.points.length > 2 && (
                    <>
                      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={g.color} strokeWidth={5} opacity={0.14} strokeLinecap="round" />
                      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={g.color} strokeWidth={1.6} opacity={0.75} strokeDasharray="7 5" />
                    </>
                  )}
                  {g.points.map((p, i) => {
                    const gi = colored.indexOf(g);
                    const isFocus = focus?.g === gi && focus?.i === i;
                    const dim = focus !== null && !isFocus;
                    return (
                      <GlowDot
                        key={i}
                        cx={m.toX(p.x)}
                        cy={m.toY(p.y)}
                        color={g.color ?? "#8189DF"}
                        r={3.2}
                        delay={i * 0.008}
                        active={isFocus}
                        dim={dim}
                        label={`${p.label ?? g.name}: ${fmt(p.x, 1)}, ${fmt(p.y, 1)}`}
                        focusable
                        onClick={() => setSelected(selected && selected.g === colored.indexOf(g) && selected.i === i ? null : { g: colored.indexOf(g), i })}
                      />
                    );
                  })}
                </g>
              );
            })}
          </>
        )}
      </GkPlot>
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 6 · BubbleChart
// ---------------------------------------------------------------------------

export interface BubbleDatum {
  label: string;
  x: number;
  y: number;
  /** the third dimension — bubble area is ∝ value */
  size: number;
  sub?: string;
  color?: string;
}

export function BubbleChart({
  data,
  title = "Bubble chart",
  subtitle,
  eyebrow = "Analytics",
  xLabel,
  yLabel,
  sizeLabel = "size",
  logX = false,
  logY = false,
  aspect = 1.5,
  formatSize = (v: number) => fmt(v, 0),
  surface,
}: {
  data: BubbleDatum[];
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  xLabel?: string;
  yLabel?: string;
  sizeLabel?: string;
  logX?: boolean;
  logY?: boolean;
  aspect?: number;
  formatSize?: (v: number) => string;
  surface?: GkSurfaceMode;
}) {
  const mode = useGkSurface();
  const ramp = seriesFor(mode);
  const [hover, setHover] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);

  const tf = (v: number, log: boolean) => (log ? Math.log10(Math.max(v, 1e-6)) : v);

  const xs = data.map((d) => tf(d.x, logX));
  const ys = data.map((d) => tf(d.y, logY));
  const xLim = paddedExtent(xs);
  const yLim = paddedExtent(ys);

  const sizeMin = Math.min(...data.map((d) => d.size), 0);
  const sizeMax = Math.max(...data.map((d) => d.size), 1);
  const bubbleR = (s: number) => 5 + 21 * Math.sqrt((s - sizeMin) / (sizeMax - sizeMin || 1));

  // log-axis ticks: powers of ten within range
  const logTicks = (lo: number, hi: number) => {
    const out: number[] = [];
    for (let e = Math.floor(lo); e <= Math.ceil(hi); e++) out.push(e);
    return out;
  };
  const fmtLog = (exponent: number) => {
    // ticks arrive in log units — convert to a human-friendly value label
    const v = Math.pow(10, exponent);
    if (v >= 0.01 && v < 1e6) return String(Number(v.toPrecision(3)));
    return `1e${exponent >= 0 ? "+" : ""}${exponent}`;
  };

  const focus = hover ?? selected;

  return (
    <GkFrame
      title={title}
      subtitle={subtitle}
      eyebrow={eyebrow}
      surface={surface}
      legend={
        <div className="flex flex-wrap items-center gap-4">
          <span className="text-[11px] font-medium text-ink-2">
            bubble area ∝ {sizeLabel}
          </span>
          <div className="flex items-center gap-2 text-[11px] text-ink-3">
            {[sizeMax, (sizeMax + sizeMin) / 2, sizeMin].map((s, i) => (
              <span key={i} className="inline-flex items-center gap-1">
                <svg width={bubbleR(s) * 2 + 4} height={bubbleR(s) * 2 + 4} aria-hidden="true">
                  <circle cx={bubbleR(s) + 2} cy={bubbleR(s) + 2} r={bubbleR(s)} fill="#8189DF" opacity={0.3} stroke="#8189DF" strokeWidth={1} />
                </svg>
                {formatSize(s)}
              </span>
            ))}
          </div>
        </div>
      }
      readouts={
        focus !== null && data[focus] ? (
          <GkReadouts
            items={[
              { label: "name", value: data[focus].label },
              { label: xLabel ?? "x", value: fmt(data[focus].x, 2) },
              { label: yLabel ?? "y", value: fmt(data[focus].y, 2) },
              { label: sizeLabel, value: formatSize(data[focus].size) },
            ]}
          />
        ) : undefined
      }
    >
      <GkPlot
        xMin={xLim[0]}
        xMax={xLim[1]}
        yMin={yLim[0]}
        yMax={yLim[1]}
        xLabel={xLabel ? (logX ? `${xLabel} (log)` : xLabel) : logX ? "log scale" : undefined}
        yLabel={yLabel ? (logY ? `${yLabel} (log)` : yLabel) : logY ? "log scale" : undefined}
        aspect={aspect}
        xTicks={logX ? logTicks(xLim[0], xLim[1]) : undefined}
        xTickFormat={logX ? fmtLog : undefined}
        yTicks={logY ? logTicks(yLim[0], yLim[1]) : undefined}
        yTickFormat={logY ? fmtLog : undefined}
        ariaLabel={`${title}: ${data.map((d) => `${d.label} (${d.x}, ${d.y}, size ${d.size})`).join("; ")}`}
        overlay={(m) => {
          if (focus === null || !data[focus]) return null;
          const d = data[focus];
          return (
            <GkTip px={m.toX(tf(d.x, logX))} py={m.toY(tf(d.y, logY))} W={m.W} H={m.H}>
              <span className="text-slate-300">{d.label}</span>
              <div>
                {xLabel ?? "x"}: <span className="text-white">{fmt(d.x, 2)}</span>
              </div>
              <div>
                {yLabel ?? "y"}: <span className="text-white">{fmt(d.y, 2)}</span>
              </div>
              <div>
                {sizeLabel}: <span className="text-white">{formatSize(d.size)}</span>
              </div>
              {d.sub && <span className="text-slate-400">{d.sub}</span>}
            </GkTip>
          );
        }}
      >
        {(m) =>
          data.map((d, i) => {
            const r = bubbleR(d.size);
            const color = d.color ?? ramp[i % ramp.length];
            const on = focus === i;
            const cx = m.toX(tf(d.x, logX));
            const cy = m.toY(tf(d.y, logY));
            return (
              <g
                key={d.label}
                className="gk-pop cursor-pointer"
                style={{ animationDelay: `${i * 0.05}s`, opacity: focus !== null && !on ? 0.35 : 1 }}
                data-gk-nodrag
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(null)}
                onClick={() => setSelected(selected === i ? null : i)}
                tabIndex={0}
                role="button"
                aria-label={`${d.label}: ${xLabel ?? "x"} ${fmt(d.x, 2)}, ${yLabel ?? "y"} ${fmt(d.y, 2)}, ${sizeLabel} ${formatSize(d.size)}`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected(selected === i ? null : i);
                  }
                }}
              >
                <circle cx={cx} cy={cy} r={r * 1.9} fill={color} opacity={on ? 0.26 : 0.13} />
                <circle cx={cx} cy={cy} r={r} fill={`color-mix(in srgb, ${color} 42%, transparent)`} stroke={color} strokeWidth={on ? 2 : 1.2} />
                {r > 13 && (
                  <text x={cx} y={cy + 3} textAnchor="middle" className="fill-current font-mono text-[9px] font-semibold" style={{ fill: "#E4E4E7" }}>
                    {d.label.slice(0, 3)}
                  </text>
                )}
              </g>
            );
          })
        }
      </GkPlot>
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 7 · Histogram
// ---------------------------------------------------------------------------

export function Histogram({
  values,
  title = "Histogram",
  subtitle,
  eyebrow = "Statistics",
  xLabel,
  bins: initialBins = 18,
  aspect = 1.6,
  formatValue = (v: number) => fmt(v, 1),
  surface,
}: {
  values: number[];
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  xLabel?: string;
  bins?: number;
  aspect?: number;
  formatValue?: (v: number) => string;
  surface?: GkSurfaceMode;
}) {
  const mode = useGkSurface();
  const ramp = seriesFor(mode);
  const [bins, setBins] = useState(Math.max(3, Math.min(60, initialBins)));
  const [density, setDensity] = useState(false);
  const [showNormal, setShowNormal] = useState(false);
  const [hover, setHover] = useState<number | null>(null);

  const m1 = mean(values);
  const sd = stdev(values);
  const sorted = useMemo(() => [...values].sort((a, b) => a - b), [values]);
  const med = quantile(sorted, 0.5);

  const xLim = useMemo(() => {
    const [a, b] = extentOf(values);
    const pad = (b - a) * 0.04 || 0.5;
    return [a - pad, b + pad] as [number, number];
  }, [values]);

  const hist = useMemo(() => {
    const [a, b] = xLim;
    const w = (b - a) / bins;
    const counts = new Array(bins).fill(0);
    for (const v of values) {
      const k = Math.min(bins - 1, Math.max(0, Math.floor((v - a) / w)));
      counts[k]++;
    }
    const binWidth = w;
    const densities = counts.map((c) => c / (values.length * binWidth));
    return { counts, densities, edges: Array.from({ length: bins + 1 }, (_, i) => a + i * w), binWidth };
  }, [values, bins, xLim]);

  const yMaxVal = density ? Math.max(...hist.densities) : Math.max(...hist.counts);
  const yTop = (density ? yMaxVal * 1.14 : yMaxVal * 1.16) || 1;

  // overlaid normal pdf with the data's own μ and σ (honest comparison)
  const normalPath = useMemo(() => {
    if (!showNormal || sd <= 0) return "";
    const [a, b] = xLim;
    const pts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i <= 120; i++) {
      const x = a + ((b - a) * i) / 120;
      const pdf = Math.exp(-((x - m1) ** 2) / (2 * sd * sd)) / (sd * Math.sqrt(2 * Math.PI));
      pts.push({ x, y: pdf });
    }
    return pts;
  }, [showNormal, sd, m1, xLim]);

  return (
    <GkFrame
      title={title}
      subtitle={subtitle}
      eyebrow={eyebrow}
      surface={surface}
      toolbar={
        <>
          <div className="flex items-center gap-1 rounded-lg bg-surface-inset p-0.5" role="group" aria-label="Histogram scale">
            {(["counts", "density"] as const).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={density === (s === "density")}
                onClick={() => setDensity(s === "density")}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${density === (s === "density") ? "bg-surface text-ink shadow-e1" : "text-ink-3 hover:text-ink"}`}
              >
                {s}
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-pressed={showNormal}
            onClick={() => setShowNormal(!showNormal)}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${showNormal ? "border-viz-3/50 bg-viz-3/12 text-viz-3" : "border-border-subtle bg-surface text-ink-3 hover:text-ink"}`}
          >
            N(μ, σ²) overlay
          </button>
        </>
      }
    >
      <div className="mb-3 flex items-center gap-3 text-xs font-medium text-ink-2">
        <span className="text-ink-3">bins</span>
        <input
          type="range"
          min={4}
          max={60}
          step={1}
          value={bins}
          aria-label="Number of bins"
          onChange={(e) => setBins(Number(e.target.value))}
          className="h-1.5 w-40 cursor-pointer appearance-none rounded-full bg-surface-inset accent-viz-1"
        />
        <span className="w-6 font-mono text-xs tabular text-ink">{bins}</span>
      </div>
      <GkPlot
        xMin={xLim[0]}
        xMax={xLim[1]}
        yMin={0}
        yMax={yTop}
        xLabel={xLabel}
        yLabel={density ? "density" : "count"}
        aspect={aspect}
        grid="standard"
        yTickFormat={(v) => (density ? fmt(v, 3) : fmt(v, 0))}
        ariaLabel={`${title}, ${bins} bins, mean ${fmt(m1, 2)}, median ${fmt(med, 2)}`}
        overlay={(m) => {
          if (hover === null) return null;
          const a = hist.edges[hover];
          const b = hist.edges[hover + 1];
          const c = hist.counts[hover];
          return (
            <GkTip px={m.toX((a + b) / 2)} py={m.toY(density ? hist.densities[hover] : c)} W={m.W} H={m.H}>
              <span className="text-slate-300">
                [{formatValue(a)}, {formatValue(b)})
              </span>
              <div>
                count: <span className="text-white">{c}</span>
              </div>
              {density && (
                <div>
                  density: <span className="text-white">{fmt(hist.densities[hover], 4)}</span>
                </div>
              )}
              <div className="text-slate-400">
                {((c / values.length) * 100).toFixed(1)}% of data
              </div>
            </GkTip>
          );
        }}
      >
        {(m) => (
          <>
            {hist.counts.map((c, i) => {
              const x1 = m.toX(hist.edges[i]);
              const x2 = m.toX(hist.edges[i + 1]);
              const h = m.toY(0) - m.toY(density ? hist.densities[i] : c);
              const on = hover === i;
              return (
                <rect
                  key={i}
                  x={x1 + 0.75}
                  y={m.toY(density ? hist.densities[i] : c)}
                  width={Math.max(x2 - x1 - 1.5, 2)}
                  height={Math.max(h, 0)}
                  rx={2.5}
                  fill={ramp[0]}
                  opacity={on ? 0.95 : 0.68}
                  stroke={ramp[0]}
                  strokeWidth={on ? 1.2 : 0.5}
                  className="gk-grow cursor-pointer"
                  style={{ animationDelay: `${i * 0.012}s`, transformOrigin: "center bottom" }}
                  onPointerEnter={() => setHover(i)}
                  onPointerLeave={() => setHover(null)}
                  tabIndex={0}
                  role="button"
                  aria-label={`bin [${formatValue(hist.edges[i])}, ${formatValue(hist.edges[i + 1])}): ${c} observations`}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setHover(hover === i ? null : i);
                    }
                  }}
                />
              );
            })}
            {normalPath && (
              <AnimatedLine
                d={smoothPath(normalPath.map((p) => ({ x: m.toX(p.x), y: m.toY(p.y) })))}
                color={ramp[3]}
                width={2}
                delay={0.5}
              />
            )}
            {/* mean & median markers */}
            <line x1={m.toX(m1)} y1={m.toY(0)} x2={m.toX(m1)} y2={m.padT} stroke={ramp[5]} strokeWidth={1.4} strokeDasharray="5 4" opacity={0.9} />
            <text x={m.toX(m1) + 5} y={m.padT + 10} className="fill-current font-mono text-[9.5px]" style={{ fill: ramp[5], opacity: 0.95 }}>
              μ {fmt(m1, 2)}
            </text>
            <line x1={m.toX(med)} y1={m.toY(0)} x2={m.toX(med)} y2={m.padT} stroke={ramp[3]} strokeWidth={1.4} strokeDasharray="2 3" opacity={0.85} />
            <text x={m.toX(med) - 5} y={m.padT + 22} textAnchor="end" className="fill-current font-mono text-[9.5px]" style={{ fill: ramp[3], opacity: 0.95 }}>
              med {fmt(med, 2)}
            </text>
          </>
        )}
      </GkPlot>
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 8 · BoxPlot (horizontal, five-number summary computed live)
// ---------------------------------------------------------------------------

export interface BoxGroup {
  name: string;
  values: number[];
  color?: string;
}

export function BoxPlot({
  groups,
  title = "Box plot",
  subtitle,
  eyebrow = "Statistics",
  xLabel,
  showPoints: initialPoints = true,
  aspect = 1.5,
  formatValue = (v: number) => fmt(v, 1),
  surface,
}: {
  groups: BoxGroup[];
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  xLabel?: string;
  showPoints?: boolean;
  aspect?: number;
  formatValue?: (v: number) => string;
  surface?: GkSurfaceMode;
}) {
  const mode = useGkSurface();
  const ramp = seriesFor(mode);
  const [showPoints, setShowPoints] = useState(initialPoints);
  const [hover, setHover] = useState<number | null>(null);

  const stats = useMemo(
    () =>
      groups.map((g) => {
        const sorted = [...g.values].sort((a, b) => a - b);
        const q1 = quantile(sorted, 0.25);
        const q2 = quantile(sorted, 0.5);
        const q3 = quantile(sorted, 0.75);
        const iqr = q3 - q1;
        const loFence = q1 - 1.5 * iqr;
        const hiFence = q3 + 1.5 * iqr;
        const inliers = sorted.filter((v) => v >= loFence && v <= hiFence);
        const whiskLo = inliers.length ? inliers[0] : q1;
        const whiskHi = inliers.length ? inliers[inliers.length - 1] : q3;
        const outliers = sorted.filter((v) => v < loFence || v > hiFence);
        return { sorted, q1, q2, q3, iqr, whiskLo, whiskHi, outliers, loFence, hiFence };
      }),
    [groups],
  );

  const all = groups.flatMap((g) => g.values);
  const xLim = useMemo(() => paddedExtent(all), [all]);
  const rng = useMemo(() => seeded(99), []);

  const yTicks = groups.map((_, i) => i);
  const yFmt = (v: number) => {
    const i = Math.round(v);
    return i >= 0 && i < groups.length ? groups[i].name : "";
  };

  const hoverStat = hover !== null ? stats[hover] : null;

  return (
    <GkFrame
      title={title}
      subtitle={subtitle}
      eyebrow={eyebrow}
      surface={surface}
      toolbar={
        <button
          type="button"
          aria-pressed={showPoints}
          onClick={() => setShowPoints(!showPoints)}
          className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${showPoints ? "border-viz-1/50 bg-viz-1/12 text-viz-1" : "border-border-subtle bg-surface text-ink-3 hover:text-ink"}`}
        >
          raw points
        </button>
      }
      readouts={
        hoverStat ? (
          <GkReadouts
            items={[
              { label: "Q1", value: fmt(hoverStat.q1, 1) },
              { label: "median", value: fmt(hoverStat.q2, 1) },
              { label: "Q3", value: fmt(hoverStat.q3, 1) },
              { label: "IQR", value: fmt(hoverStat.iqr, 1) },
              { label: "outliers", value: String(hoverStat.outliers.length) },
            ]}
            cols={5}
          />
        ) : undefined
      }
    >
      <GkPlot
        xMin={xLim[0]}
        xMax={xLim[1]}
        yMin={-0.6}
        yMax={groups.length - 0.4}
        xLabel={xLabel}
        yTicks={yTicks}
        yTickFormat={yFmt}
        aspect={aspect}
        ariaLabel={`${title}: ${groups
          .map((g, i) => `${g.name} five-number summary ${fmt(stats[i].whiskLo, 1)} ${fmt(stats[i].q1, 1)} ${fmt(stats[i].q2, 1)} ${fmt(stats[i].q3, 1)} ${fmt(stats[i].whiskHi, 1)}`)
          .join("; ")}`}
        overlay={(m) => {
          if (hover === null || !stats[hover]) return null;
          const s = stats[hover];
          const cy = m.toY(hover);
          return (
            <GkTip px={m.toX(s.q2)} py={cy} W={m.W} H={m.H}>
              <span className="text-slate-300">{groups[hover].name} · n = {groups[hover].values.length}</span>
              <div className="grid grid-cols-2 gap-x-3">
                <span>min (inlier): <span className="text-white">{fmt(s.whiskLo, 1)}</span></span>
                <span>Q1: <span className="text-white">{fmt(s.q1, 1)}</span></span>
                <span>median: <span className="text-white">{fmt(s.q2, 1)}</span></span>
                <span>Q3: <span className="text-white">{fmt(s.q3, 1)}</span></span>
                <span>max (inlier): <span className="text-white">{fmt(s.whiskHi, 1)}</span></span>
                <span>IQR: <span className="text-white">{fmt(s.iqr, 1)}</span></span>
              </div>
              {s.outliers.length > 0 && (
                <div className="text-slate-400">outliers: {s.outliers.map((v) => fmt(v, 1)).join(", ")}</div>
              )}
            </GkTip>
          );
        }}
      >
        {(m) =>
          groups.map((g, gi) => {
            const s = stats[gi];
            const color = g.color ?? ramp[gi % ramp.length];
            const cy = m.toY(gi);
            const boxH = (m.toY(gi - 0.28) - m.toY(gi + 0.28)) || 20;
            const xQ1 = m.toX(s.q1);
            const xQ3 = m.toX(s.q3);
            const xMed = m.toX(s.q2);
            const xWL = m.toX(s.whiskLo);
            const xWH = m.toX(s.whiskHi);
            const on = hover === gi;
            return (
              <g
                key={g.name}
                className="gk-sweep cursor-pointer"
                style={{ animationDelay: `${gi * 0.08}s`, opacity: hover !== null && !on ? 0.45 : 1 }}
                data-gk-nodrag
                onPointerEnter={() => setHover(gi)}
                onPointerLeave={() => setHover(null)}
                tabIndex={0}
                role="button"
                aria-label={`${g.name}: median ${fmt(s.q2, 1)}`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setHover(hover === gi ? null : gi);
                  }
                }}
              >
                {/* whiskers */}
                <line x1={xWL} y1={cy} x2={xQ1} y2={cy} stroke={color} strokeWidth={1.2} opacity={0.8} />
                <line x1={xQ3} y1={cy} x2={xWH} y2={cy} stroke={color} strokeWidth={1.2} opacity={0.8} />
                <line x1={xWL} y1={cy - boxH / 4} x2={xWL} y2={cy + boxH / 4} stroke={color} strokeWidth={1.6} />
                <line x1={xWH} y1={cy - boxH / 4} x2={xWH} y2={cy + boxH / 4} stroke={color} strokeWidth={1.6} />
                {/* box */}
                <rect x={xQ1} y={cy - boxH / 2} width={Math.max(xQ3 - xQ1, 2)} height={boxH} rx={4} fill={`color-mix(in srgb, ${color} 30%, transparent)`} stroke={color} strokeWidth={on ? 1.6 : 1} />
                {/* median line, glowing */}
                <line x1={xMed} y1={cy - boxH / 2 - 3} x2={xMed} y2={cy + boxH / 2 + 3} stroke={color} strokeWidth={5} opacity={0.25} />
                <line x1={xMed} y1={cy - boxH / 2 - 3} x2={xMed} y2={cy + boxH / 2 + 3} stroke={color} strokeWidth={2} />
                {/* raw points (jittered, seeded) */}
                {showPoints &&
                  g.values.map((v, i) => {
                    const isOut = v < s.loFence || v > s.hiFence;
                    const jy = cy + (rng() - 0.5) * boxH * 0.72;
                    return (
                      <circle
                        key={i}
                        cx={m.toX(v)}
                        cy={jy}
                        r={isOut ? 3.4 : 2.2}
                        fill={isOut ? ramp[5] : color}
                        opacity={isOut ? 0.95 : 0.4}
                        stroke={isOut ? ramp[5] : "none"}
                        strokeWidth={isOut ? 1 : 0}
                      />
                    );
                  })}
              </g>
            );
          })
        }
      </GkPlot>
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// Demo datasets
// ---------------------------------------------------------------------------

/** Simulated study-hours vs assessment-score cloud, two cohorts (seeded). */
export function demoStudyCloud(): ScatterGroup[] {
  const rng = seeded(11);
  const gauss = () => {
    const u = Math.max(rng(), 1e-9);
    const v = Math.max(rng(), 1e-9);
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  const mk = (n: number, base: number, slope: number, noise: number, offset: number) =>
    Array.from({ length: n }, () => {
      const h = 1.5 + rng() * 8.5;
      return { x: Math.round((h + offset) * 10) / 10, y: Math.round(base + slope * h + gauss() * noise) };
    });
  return [
    { name: "cohort A", points: mk(46, 30, 5.1, 5.5, 0) },
    { name: "cohort B", points: mk(46, 36, 4.2, 7.2, 0.4) },
  ];
}

/** Solar-system bodies — NASA/IAU fact-sheet values (approximate). */
export function demoPlanets(): BubbleDatum[] {
  return [
    { label: "Mercury", x: 0.39, y: 0.055, size: 0, sub: "0 moons" },
    { label: "Venus", x: 0.72, y: 0.815, size: 0, sub: "0 moons" },
    { label: "Earth", x: 1.0, y: 1.0, size: 1, sub: "1 moon" },
    { label: "Mars", x: 1.52, y: 0.107, size: 2, sub: "2 moons" },
    { label: "Jupiter", x: 5.2, y: 317.8, size: 95, sub: "95 moons" },
    { label: "Saturn", x: 9.58, y: 95.2, size: 146, sub: "146 moons" },
    { label: "Uranus", x: 19.2, y: 14.5, size: 28, sub: "28 moons" },
    { label: "Neptune", x: 30.1, y: 17.1, size: 16, sub: "16 moons" },
  ];
}

/** Bimodal mixture of normals (seeded Box–Muller), n = 400. */
export function demoBimodal(n = 400): number[] {
  const rng = seeded(23);
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const u = Math.max(rng(), 1e-9);
    const v = Math.max(rng(), 1e-9);
    const g = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    out.push(rng() < 0.68 ? 52 + g * 9 : 78 + g * 6);
  }
  return out;
}

/** Four seeded group distributions for the box-plot demo. */
export function demoBoxGroups(): BoxGroup[] {
  const rng = seeded(77);
  const gauss = () => {
    const u = Math.max(rng(), 1e-9);
    const v = Math.max(rng(), 1e-9);
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  const mk = (n: number, gen: () => number) => Array.from({ length: n }, gen);
  return [
    { name: "control", values: mk(52, () => 50 + gauss() * 8) },
    { name: "variant A", values: mk(52, () => 56 + gauss() * 11) },
    { name: "variant B", values: mk(52, () => 58 + Math.abs(gauss()) * 6) },
    { name: "variant C", values: mk(52, () => 47 + gauss() * 7 + (rng() < 0.08 ? 28 * rng() : 0)) },
  ];
}
