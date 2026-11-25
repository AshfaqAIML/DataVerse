"use client";

/**
 * graphkit/standard.tsx — the cartesian workhorses of the design system:
 * LineChart, AreaChart, BarChart, TimeSeriesChart.
 *
 * Shared contract: prop-driven data (demo datasets are computed in-file and
 * honestly labelled), interactive legend selection, hover tooltips with a
 * snapping crosshair, self-drawing curves, glowing vertices, wheel-zoom +
 * drag-pan (Line / TimeSeries), and screen/paper surface modes.
 */

import { useCallback, useMemo, useState, type PointerEvent as ReactPointerEvent } from "react";
import { format, addDays } from "date-fns";
import {
  AnimatedLine,
  CrosshairX,
  GkAnnotation,
  GkFrame,
  GkLegend,
  GkPlot,
  GkReadouts,
  GkTip,
  GlowDot,
  extentOf,
  linePath,
  paddedExtent,
  smoothPath,
  useGkSurface,
  type GkMap,
  type GkSeries,
} from "./frame";
import { fmt, seeded, seriesFor, type GkSurfaceMode } from "./tokens";

// ---------------------------------------------------------------------------
// shared hover tracker (snap-to-x crosshair)
// ---------------------------------------------------------------------------

function useHoverSnap() {
  const [h, setH] = useState<{ px: number; x: number } | null>(null);
  const onPointer = useCallback((e: ReactPointerEvent<SVGSVGElement>, m: GkMap) => {
    if (e.type === "pointerleave" || e.type === "pointerup") {
      setH(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * m.W;
    setH({ px, x: m.fromX(px) });
  }, []);
  return { h, onPointer };
}

function useHiddenSeries() {
  const [hidden, setHidden] = useState<Set<number>>(new Set());
  const toggle = useCallback((i: number) => {
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }, []);
  return { hidden, toggle };
}

interface SeriesDef {
  name: string;
  points: Array<{ x: number; y: number }>;
  color?: string;
  dashed?: boolean;
}

// ---------------------------------------------------------------------------
// 1 · LineChart
// ---------------------------------------------------------------------------

export function LineChart({
  series,
  title = "Line chart",
  subtitle,
  eyebrow = "Analytics",
  xLabel,
  yLabel,
  smooth = true,
  annotations,
  readouts,
  aspect = 1.6,
  surface,
  showDots,
}: {
  series: SeriesDef[];
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  xLabel?: string;
  yLabel?: string;
  smooth?: boolean;
  annotations?: Array<{ x: number; y: number; label: string; sub?: string }>;
  readouts?: Array<{ label: string; value: string; color?: string }>;
  aspect?: number;
  surface?: GkSurfaceMode;
  showDots?: boolean;
}) {
  const mode = useGkSurface();
  const ramp = seriesFor(mode);
  const { hidden, toggle } = useHiddenSeries();
  const { h, onPointer } = useHoverSnap();
  const [zoomDomain, setZoomDomain] = useState<[number, number] | null>(null);

  const colored = useMemo(
    () => series.map((s, i) => ({ ...s, color: s.color ?? ramp[i % ramp.length] })),
    [series, ramp],
  );

  const xLim = useMemo<[number, number]>(() => {
    const xs = series.flatMap((s) => s.points.map((p) => p.x));
    const [a, b] = extentOf(xs);
    return [a, b];
  }, [series]);

  const active = zoomDomain ?? xLim;
  const visible = colored.filter((_, i) => !hidden.has(i));

  const yLim = useMemo(() => {
    const ys = visible.flatMap((s) => s.points.filter((p) => p.x >= active[0] && p.x <= active[1]).map((p) => p.y));
    return paddedExtent(ys.length ? ys : [0, 1]);
  }, [visible, active]);

  const snap = useMemo(() => {
    if (!h) return null;
    let best: { x: number; y: number } | null = null;
    let bd = Infinity;
    for (const s of visible) {
      for (const p of s.points) {
        const d = Math.abs(p.x - h.x);
        if (d < bd) {
          bd = d;
          best = p;
        }
      }
    }
    return best && bd <= (xLim[1] - xLim[0]) * 0.08 ? best : null;
  }, [h, visible, xLim]);

  const dotsOn = showDots ?? visible.every((s) => s.points.length <= 42);

  return (
    <GkFrame
      title={title}
      subtitle={subtitle}
      eyebrow={eyebrow}
      surface={surface}
      legend={
        <GkLegend
          items={colored.map((s) => ({ color: s.color ?? "#8189DF", label: s.name, shape: "line" }))}
          hidden={hidden}
          onToggle={toggle}
        />
      }
      readouts={
        readouts ? (
          <GkReadouts items={readouts} cols={Math.min(readouts.length, 6) as 2 | 3 | 4 | 5 | 6} />
        ) : undefined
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
        ariaLabel={`${title}: ${series.map((s) => s.name).join(", ")}`}
        onPointer={onPointer}
        zoom={{ limits: xLim, onDomain: setZoomDomain }}
        overlay={(m) => (
          <>
            {annotations
              ?.filter((a) => a.x >= active[0] && a.x <= active[1])
              .map((a) => <GkAnnotation key={a.label} m={m} x={a.x} y={a.y} label={a.label} sub={a.sub} />)}
            {snap && h && (
              <GkTip px={m.toX(snap.x)} py={m.toY(snap.y)} W={m.W} H={m.H}>
                <span className="text-slate-400">
                  {xLabel ?? "x"} = {fmt(snap.x, 2)}
                </span>
                {visible.map((s) => {
                  const near = s.points.reduce((b, p) => (Math.abs(p.x - snap.x) < Math.abs(b.x - snap.x) ? p : b), s.points[0]);
                  return (
                    <div key={s.name} className="flex items-center gap-2">
                      <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: s.color }} />
                      {s.name}: <span className="text-white">{fmt(near?.y, 3)}</span>
                    </div>
                  );
                })}
              </GkTip>
            )}
          </>
        )}
      >
        {(m) => (
          <>
            {visible.map((s) => {
              const color = s.color ?? "#8189DF";
              const pts = s.points
                .filter((p) => p.x >= active[0] - (active[1] - active[0]) * 0.02 && p.x <= active[1] + (active[1] - active[0]) * 0.02)
                .map((p) => ({ x: m.toX(p.x), y: m.toY(p.y) }));
              if (pts.length < 2) return null;
              const d = smooth ? smoothPath(pts) : linePath(pts);
              return (
                <g key={s.name}>
                  <AnimatedLine d={d} color={color} width={2.1} delay={visible.indexOf(s) * 0.16} dash={s.dashed ? "6 5" : undefined} />
                  {dotsOn &&
                    s.points.map((p, i) => (
                      <GlowDot
                        key={i}
                        cx={m.toX(p.x)}
                        cy={m.toY(p.y)}
                        color={color}
                        delay={0.4 + visible.indexOf(s) * 0.16 + i * 0.012}
                        active={snap?.x === p.x}
                        label={`${s.name} at ${fmt(p.x, 2)}: ${fmt(p.y, 3)}`}
                        focusable
                      />
                    ))}
                </g>
              );
            })}
            {snap && <CrosshairX m={m} x={snap.x} />}
          </>
        )}
      </GkPlot>
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 2 · AreaChart (stacked)
// ---------------------------------------------------------------------------

export interface AreaLayer {
  name: string;
  points: Array<{ x: number; y: number }>;
  color?: string;
}

export function AreaChart({
  layers,
  title = "Area chart",
  subtitle,
  eyebrow = "Analytics",
  xLabel,
  yLabel,
  stacked = true,
  aspect = 1.6,
  surface,
}: {
  layers: AreaLayer[];
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  xLabel?: string;
  yLabel?: string;
  stacked?: boolean;
  aspect?: number;
  surface?: GkSurfaceMode;
}) {
  const mode = useGkSurface();
  const ramp = seriesFor(mode);
  const { hidden, toggle } = useHiddenSeries();
  const { h, onPointer } = useHoverSnap();

  const visible = layers.filter((_, i) => !hidden.has(i));

  // stacked cumulative series (computed, never stored)
  const stackedSeries = useMemo(() => {
    if (!stacked) return visible.map((l) => l.points);
    const acc = new Map<number, number>();
    return visible.map((l) =>
      l.points.map((p) => {
        const prev = acc.get(p.x) ?? 0;
        const next = prev + p.y;
        acc.set(p.x, next);
        return { x: p.x, y: next };
      }),
    );
  }, [visible, stacked]);

  const allY = useMemo(() => {
    const ys = stacked
      ? stackedSeries.flatMap((pts) => pts.map((p) => p.y))
      : visible.flatMap((l) => l.points.map((p) => p.y));
    const [a, b] = extentOf(ys);
    return [Math.min(0, a), b * 1.05 || 1];
  }, [stackedSeries, visible, stacked]);

  const xs = useMemo(() => (layers[0]?.points ?? []).map((p) => p.x), [layers]);

  const snapX = useMemo(() => {
    if (!h) return null;
    let best: number | null = null;
    let bd = Infinity;
    for (const x of xs) {
      const d = Math.abs(x - h.x);
      if (d < bd) {
        bd = d;
        best = x;
      }
    }
    return best;
  }, [h, xs]);

  return (
    <GkFrame
      title={title}
      subtitle={subtitle}
      eyebrow={eyebrow}
      surface={surface}
      legend={
        <GkLegend
          items={layers.map((l, i) => ({ color: l.color ?? ramp[i % ramp.length], label: l.name, shape: "area" }))}
          hidden={hidden}
          onToggle={toggle}
        />
      }
    >
      <GkPlot
        xMin={xs.length ? xs[0] : 0}
        xMax={xs.length ? xs[xs.length - 1] : 1}
        yMin={allY[0]}
        yMax={allY[1]}
        xLabel={xLabel}
        yLabel={yLabel}
        aspect={aspect}
        ariaLabel={`${title}: stacked area`}
        onPointer={onPointer}
        overlay={(m) => {
          if (snapX === null) return null;
          const basePts = visible.map((l) => l.points.find((p) => p.x === snapX)?.y ?? 0);
          const top = stacked
            ? basePts.reduce((a, b) => a + b, 0)
            : Math.max(...basePts, 1);
          return (
            <GkTip px={m.toX(snapX)} py={m.toY(top)} W={m.W} H={m.H}>
              <span className="text-slate-400">
                {xLabel ?? "x"} = {fmt(snapX, 0)}
              </span>
              {visible.map((l, i) => (
                <div key={l.name} className="flex items-center gap-2">
                  <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: l.color ?? ramp[i % ramp.length] }} />
                  {l.name}: <span className="text-white">{fmt(basePts[i], 1)}</span>
                </div>
              ))}
              {stacked && (
                <div className="mt-1 border-t border-white/10 pt-1 text-slate-300">
                  total: <span className="text-white">{fmt(basePts.reduce((a, b) => a + b, 0), 1)}</span>
                </div>
              )}
            </GkTip>
          );
        }}
      >
        {(m) => (
          <>
            {stackedSeries.map((pts, i) => {
              const color = visible[i]?.color ?? ramp[i % ramp.length];
              const pix = pts.map((p) => ({ x: m.toX(p.x), y: m.toY(p.y) }));
              if (pix.length < 2) return null;
              const d = `${smoothPath(pix)} L ${pix[pix.length - 1].x.toFixed(1)} ${m.toY(0).toFixed(1)} L ${pix[0].x.toFixed(1)} ${m.toY(0).toFixed(1)} Z`;
              return (
                <g key={visible[i]?.name ?? i} className="gk-pop" style={{ animationDelay: `${i * 0.09}s` }}>
                  <path d={d} fill={color} opacity={mode === "screen" ? 0.26 : 0.2} stroke="none" />
                  <path d={smoothPath(pix)} fill="none" stroke={color} strokeWidth={1.6} opacity={0.9} />
                </g>
              );
            })}
            {snapX !== null && <CrosshairX m={m} x={snapX} />}
          </>
        )}
      </GkPlot>
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 3 · BarChart
// ---------------------------------------------------------------------------

export function BarChart({
  data,
  title = "Bar chart",
  subtitle,
  eyebrow = "Analytics",
  xLabel,
  yLabel,
  horizontal = false,
  logScale = false,
  aspect = 1.6,
  formatValue = (v: number) => fmt(v, 0),
  surface,
}: {
  data: Array<{ label: string; value: number; sub?: string; color?: string }>;
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  xLabel?: string;
  yLabel?: string;
  horizontal?: boolean;
  logScale?: boolean;
  aspect?: number;
  formatValue?: (v: number) => string;
  surface?: GkSurfaceMode;
}) {
  const mode = useGkSurface();
  const ramp = seriesFor(mode);
  const [hover, setHover] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);

  const max = Math.max(...data.map((d) => d.value), 1);
  const min = Math.min(...data.map((d) => d.value), 0);
  const vTop = logScale ? Math.pow(10, Math.ceil(Math.log10(max)) * 1.0) : max * 1.14;
  const vBot = logScale
    ? Math.pow(10, Math.floor(Math.log10(Math.max(min, 1e-2))))
    : Math.min(0, min * 1.1);
  // powers-of-ten ticks for the log axis
  const logTicks = useMemo(() => {
    const out: number[] = [];
    if (!logScale) return out;
    for (let e = Math.round(Math.log10(vBot)); e <= Math.log10(vTop); e++) out.push(Math.pow(10, e));
    return out;
  }, [logScale, vBot, vTop]);
  const fmtLog = (v: number) => {
    const e = Math.log10(v);
    return Number.isInteger(e) ? `1e${e >= 0 ? "+" : ""}${e}` : String(v);
  };

  const catIdx = data.map((_, i) => i);
  const catLabel = (v: number) => {
    const i = Math.round(v);
    return i >= 0 && i < data.length ? data[i].label : "";
  };

  return (
    <GkFrame title={title} subtitle={subtitle} eyebrow={eyebrow} surface={surface}>
      <GkPlot
        xMin={horizontal ? vBot : -0.5}
        xMax={horizontal ? vTop : data.length - 0.5}
        yMin={horizontal ? -0.5 : vBot}
        yMax={horizontal ? data.length - 0.5 : vTop}
        xLabel={horizontal ? yLabel ?? "value" : xLabel}
        yLabel={horizontal ? yLabel : yLabel}
        aspect={aspect}
        grid={"standard"}
        ariaLabel={`${title}: ${data.map((d) => `${d.label} ${formatValue(d.value)}`).join(", ")}`}
        xTicks={horizontal ? (logScale ? logTicks : undefined) : catIdx}
        xTickFormat={horizontal ? (logScale ? fmtLog : undefined) : catLabel}
        yTicks={horizontal ? catIdx : logScale ? logTicks : undefined}
        yTickFormat={horizontal ? catLabel : logScale ? fmtLog : undefined}
        overlay={(m) => {
          const i = hover ?? selected;
          if (i === null || !data[i]) return null;
          const d = data[i];
          const tipPx = horizontal ? m.toX(d.value) : m.toX(i);
          const tipPy = horizontal ? m.toY(i) : m.toY(d.value);
          return (
            <GkTip px={tipPx} py={tipPy} W={m.W} H={m.H}>
              <span className="text-slate-400">{d.label}</span>
              <div className="text-white">{formatValue(d.value)}</div>
              {d.sub && <span className="text-slate-400">{d.sub}</span>}
            </GkTip>
          );
        }}
      >
        {(m) =>
          data.map((d, i) => {
            const color = d.color ?? ramp[i % ramp.length];
            const on = hover === i || selected === i;
            const base = horizontal ? m.toX(vBot) : m.toY(vBot);
            const tip = (v: number) => (horizontal ? m.toX(Math.max(v, vBot)) : m.toY(Math.max(v, vBot)));
            if (horizontal) {
              const top = m.toY(i - 0.32);
              const hpx = Math.max(m.toY(i + 0.32) - top, 2);
              const wpx = Math.max(tip(d.value) - base, 2);
              return (
                <g
                  key={d.label}
                  className="gk-grow-x"
                  style={{ animationDelay: `${i * 0.06}s`, cursor: "pointer" }}
                  data-gk-nodrag
                  onPointerEnter={() => setHover(i)}
                  onPointerLeave={() => setHover(null)}
                  onClick={() => setSelected(selected === i ? null : i)}
                  tabIndex={0}
                  role="button"
                  aria-label={`${d.label}: ${formatValue(d.value)}`}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelected(selected === i ? null : i);
                    }
                  }}
                >
                  <rect x={base} y={top} width={wpx} height={hpx} rx={4} fill={color} opacity={on ? 1 : 0.82} />
                  <rect x={base} y={top} width={4} height={hpx} rx={2} fill="#ffffff" opacity={on ? 0.5 : 0.22} />
                  <text x={base + wpx + 8} y={top + hpx / 2 + 3.2} className="fill-current font-mono text-[10px] tabular" style={{ fill: on ? "#E4E4E7" : "#9AA3B5" }}>
                    {formatValue(d.value)}
                  </text>
                </g>
              );
            }
            const pxv = m.toX(i - 0.34);
            const w = m.toX(i + 0.34) - pxv;
            const py = tip(d.value);
            return (
              <g
                key={d.label}
                className="gk-grow"
                style={{ animationDelay: `${i * 0.06}s`, cursor: "pointer" }}
                data-gk-nodrag
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(null)}
                onClick={() => setSelected(selected === i ? null : i)}
                tabIndex={0}
                role="button"
                aria-label={`${d.label}: ${formatValue(d.value)}`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected(selected === i ? null : i);
                  }
                }}
              >
                <rect x={pxv} y={py} width={w} height={Math.max(base - py, 2)} rx={4} fill={color} opacity={on ? 1 : 0.8} />
                <rect x={pxv} y={py} width={w} height={3} rx={2} fill="#ffffff" opacity={on ? 0.5 : 0.22} />
                <text x={m.toX(i)} y={py - 7} textAnchor="middle" className="fill-current font-mono text-[10px] tabular" style={{ fill: on ? "#E4E4E7" : "#9AA3B5" }}>
                  {formatValue(d.value)}
                </text>
              </g>
            );
          })
        }
      </GkPlot>
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 4 · TimeSeriesChart — date axis, moving average, percentile band, zoom
// ---------------------------------------------------------------------------

export function TimeSeriesChart({
  values,
  bandLow,
  bandHigh,
  startDate = new Date("2026-08-01"),
  title = "Time series",
  subtitle,
  eyebrow = "Analytics",
  yLabel,
  unit = "",
  bandLabel = "p10–p90",
  surface,
  loading: externalLoading,
  empty,
}: {
  /** one value per day, starting at startDate */
  values: number[];
  bandLow?: number[];
  bandHigh?: number[];
  startDate?: Date;
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  yLabel?: string;
  unit?: string;
  bandLabel?: string;
  surface?: GkSurfaceMode;
  /** parent-controlled loading (async fetch) */
  loading?: boolean;
  empty?: boolean;
}) {
  const mode = useGkSurface();
  const ramp = seriesFor(mode);
  const { h, onPointer } = useHoverSnap();
  const [zoomDomain, setZoomDomain] = useState<[number, number] | null>(null);

  // honest loading/empty demonstration state (600 ms) when data is pending
  const [simLoading, setSimLoading] = useState(false);
  const status: "ready" | "loading" | "empty" = externalLoading || simLoading ? "loading" : empty || values.length === 0 ? "empty" : "ready";

  const n = values.length;
  const xLim = useMemo<[number, number]>(() => [0, Math.max(n - 1, 1)], [n]);
  const active = zoomDomain ?? xLim;

  const i0 = Math.max(0, Math.floor(active[0]));
  const i1 = Math.min(n - 1, Math.ceil(active[1]));
  const slice = values.slice(i0, i1 + 1);

  // 7-day moving average + band slice (computed, honest)
  const ma = useMemo(() => {
    const out: Array<{ x: number; y: number }> = [];
    for (let i = i0; i <= i1; i++) {
      let s = 0;
      let c = 0;
      for (let k = Math.max(0, i - 6); k <= Math.min(n - 1, i + 6); k++) {
        s += values[k];
        c++;
      }
      out.push({ x: i, y: s / c });
    }
    return out;
  }, [values, i0, i1, n]);

  const bandL = bandLow?.slice(i0, i1 + 1);
  const bandH = bandHigh?.slice(i0, i1 + 1);

  const yLim = useMemo(() => {
    const ys = [...slice, ...(bandL ?? []), ...(bandH ?? [])];
    return paddedExtent(ys.length ? ys : [0, 1]);
  }, [slice, bandL, bandH]);

  const snapIdx = useMemo(() => {
    if (!h) return null;
    const i = Math.round(h.x);
    return i >= i0 && i <= i1 ? i : null;
  }, [h, i0, i1]);

  const fmtDate = (i: number) => format(addDays(startDate, i), "MMM d");

  return (
    <GkFrame
      title={title}
      subtitle={subtitle}
      eyebrow={eyebrow}
      surface={surface}
      toolbar={
        <button
          type="button"
          className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-3 transition-colors hover:text-ink"
          onClick={() => {
            setSimLoading(true);
            window.setTimeout(() => setSimLoading(false), 650);
          }}
        >
          replay load
        </button>
      }
      legend={
        <GkLegend
          items={[
            { color: ramp[1], label: "daily", shape: "line" },
            { color: ramp[0], label: "7-day mean", shape: "line" },
            ...(bandLow ? [{ color: ramp[2], label: bandLabel, shape: "area" as const }] : []),
          ]}
        />
      }
      readouts={
        status === "ready" && slice.length ? (
          <GkReadouts
            items={[
              { label: "latest", value: `${fmt(values[i1], 1)}${unit}` },
              { label: "window mean", value: `${fmt(slice.reduce((a, b) => a + b, 0) / slice.length, 1)}${unit}` },
              { label: "window min", value: `${fmt(Math.min(...slice), 1)}${unit}` },
              { label: "window max", value: `${fmt(Math.max(...slice), 1)}${unit}` },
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
        yLabel={yLabel}
        aspect={1.9}
        ariaLabel={`${title} from ${fmtDate(0)} to ${fmtDate(n - 1)}`}
        status={status}
        loadingLabel="fetching telemetry…"
        emptyLabel="no data in range"
        onPointer={status === "ready" ? onPointer : undefined}
        zoom={status === "ready" ? { limits: xLim, onDomain: setZoomDomain } : undefined}
        overlay={(m) => {
          if (snapIdx === null) return null;
          const px = m.toX(snapIdx);
          return (
            <GkTip px={px} py={m.toY(values[snapIdx])} W={m.W} H={m.H}>
              <span className="text-slate-300">{fmtDate(snapIdx)}</span>
              <div>
                daily: <span className="text-white">{fmt(values[snapIdx], 1)}{unit}</span>
              </div>
              <div>
                7-day: <span className="text-white">{fmt(ma.find((p) => p.x === snapIdx)?.y ?? 0, 1)}{unit}</span>
              </div>
              {bandLow && bandHigh && (
                <div className="text-slate-400">
                  {bandLabel}: {fmt(bandLow[snapIdx], 1)}–{fmt(bandHigh[snapIdx], 1)}
                </div>
              )}
            </GkTip>
          );
        }}
      >
        {(m) => {
          if (status !== "ready") return null;
          const day = (i: number) => ({ x: m.toX(i), y: m.toY(values[i]) });
          const raw: Array<{ x: number; y: number }> = [];
          for (let i = i0; i <= i1; i++) raw.push(day(i));
          const bandTop = bandH ? bandH.map((v, k) => ({ x: m.toX(i0 + k), y: m.toY(v) })) : null;
          const bandBot = bandL ? bandL.map((v, k) => ({ x: m.toX(i0 + k), y: m.toY(v) })) : null;
          const maPix = ma.map((p) => ({ x: m.toX(p.x), y: m.toY(p.y) }));
          return (
            <>
              {bandTop && bandBot && bandTop.length > 1 && (
                <path
                  className="gk-pop"
                  d={`${smoothPath(bandTop)} L ${bandBot[bandBot.length - 1].x.toFixed(1)} ${bandBot[bandBot.length - 1].y.toFixed(1)} ${smoothPath([...bandBot].reverse()).slice(1)} Z`}
                  fill={ramp[2]}
                  opacity={mode === "screen" ? 0.18 : 0.16}
                />
              )}
              <AnimatedLine d={linePath(raw)} color={ramp[1]} width={1.4} glow={false} opacity={0.7} draw={false} />
              <AnimatedLine d={smoothPath(maPix)} color={ramp[0]} width={2.4} />
              {snapIdx !== null && (
                <>
                  <CrosshairX m={m} x={snapIdx} />
                  <GlowDot cx={m.toX(snapIdx)} cy={m.toY(values[snapIdx])} color={ramp[1]} active />
                  <GlowDot cx={m.toX(snapIdx)} cy={m.toY(ma.find((p) => p.x === snapIdx)?.y ?? 0)} color={ramp[0]} active />
                </>
              )}
            </>
          );
        }}
      </GkPlot>
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// Demo datasets (computed, honestly labelled as simulations)
// ---------------------------------------------------------------------------

/** Simulated training telemetry: decaying loss + mild noise (seeded). */
export function demoTrainingCurves(): SeriesDef[] {
  const rng = seeded(41);
  const epochs = Array.from({ length: 61 }, (_, e) => e);
  const noise = () => (rng() - 0.5) * 0.05;
  return [
    {
      name: "train loss",
      points: epochs.map((e) => ({ x: e, y: Math.max(2.2 * Math.exp(-e / 14) + 0.32 + noise(), 0.05) })),
    },
    {
      name: "validation loss",
      points: epochs.map((e) => ({ x: e, y: Math.max(2.2 * Math.exp(-e / 14) + 0.32 + 0.004 * e + noise() * 1.6, 0.05) })),
    },
  ];
}

/** Simulated weekly enrolment mix by delivery mode (seeded, stacked-safe). */
export function demoEnrolmentMix(): AreaLayer[] {
  const rng = seeded(7);
  const weeks = Array.from({ length: 26 }, (_, i) => i);
  const mk = (base: number, drift: number) =>
    weeks.map((w) => ({ x: w, y: Math.max(Math.round(base + drift * w + (rng() - 0.5) * 6), 0) }));
  return [
    { name: "self-paced", points: mk(120, 3.1) },
    { name: "cohort", points: mk(86, 2.2) },
    { name: "mentored", points: mk(38, 1.4) },
  ];
}

/** Exact operation counts at n = 256 — real mathematics, not measurements. */
export function demoGrowthBars() {
  const n = 256;
  return [
    { label: "log₂ n", value: Math.log2(n), sub: "5" },
    { label: "n", value: n, sub: "256" },
    { label: "n·log₂ n", value: n * Math.log2(n), sub: "2,048" },
    { label: "n²", value: n * n, sub: "65,536" },
  ];
}

/** 120 days of simulated daily-active-learner telemetry (seeded). */
export function demoTelemetry(): { values: number[]; low: number[]; high: number[] } {
  const rng = seeded(2026);
  const values: number[] = [];
  for (let d = 0; d < 120; d++) {
    const trend = 640 + 2.1 * d;
    const weekly = 78 * Math.sin((d / 7) * Math.PI * 2 - Math.PI / 2);
    const noise = (rng() - 0.5) * 90;
    values.push(Math.max(Math.round(trend + weekly + noise), 40));
  }
  const low = values.map((v) => Math.round(v * 0.86));
  const high = values.map((v) => Math.round(v * 1.16));
  return { values, low, high };
}
