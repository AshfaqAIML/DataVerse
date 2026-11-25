"use client";

/**
 * bik/kpi.tsx — KPI indicator panels: the headline instruments of a BI
 * product. Each panel pairs a big tabular numeral with the analytical
 * context that makes it trustworthy:
 *
 *   · a period-over-period delta (computed by the caller — never invented)
 *   · an inline sparkline of the underlying daily series
 *   · an optional target progress rail
 *   · a "sample data" marker when the metric is illustrative
 *
 * Empty panels render an honest "no data" state; loading shows a quiet
 * pulse. Deltas carry sign + magnitude, and "lower is better" metrics
 * (churn, cost) can invert the success coloring.
 */
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { fmtDeltaPct } from "@/lib/bik/stats";

// ---------------------------------------------------------------------------
// Count-up numeral (respects prefers-reduced-motion)
// ---------------------------------------------------------------------------

function useCountUp(target: number, duration = 800): number {
  const [v, setV] = useState(target);
  const fromRef = useRef(0);
  useEffect(() => {
    if (!Number.isFinite(target)) return;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce || duration <= 0) {
      fromRef.current = target;
      // sync through a frame callback (never synchronously in the effect body)
      const idle = requestAnimationFrame(() => setV(target));
      return () => cancelAnimationFrame(idle);
    }
    const from = fromRef.current ?? 0;
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setV(from + (target - from) * eased);
      if (p < 1) raf = requestAnimationFrame(step);
      else fromRef.current = target;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return v;
}

// ---------------------------------------------------------------------------
// Sparkline
// ---------------------------------------------------------------------------

/** Compact SVG sparkline: smoothed area + line, glowing latest point. */
function Sparkline({
  values,
  color,
  ariaLabel,
}: {
  values: number[];
  color: string;
  ariaLabel: string;
}) {
  if (values.length < 2) return <div className="h-8" aria-label={ariaLabel} />;
  const W = 120;
  const H = 32;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = hi - lo || 1;
  const pts = values.map((v, i) => ({
    x: (i / (values.length - 1)) * W,
    y: H - 3 - ((v - lo) / span) * (H - 6),
  }));
  const line = pts.map((p, i) => `${i ? "L" : "M"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const area = `${line} L ${W} ${H} L 0 ${H} Z`;
  const last = pts[pts.length - 1];
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-8 w-full"
      preserveAspectRatio="none"
      role="img"
      aria-label={ariaLabel}
    >
      <path d={area} fill={color} opacity={0.14} />
      <path
        d={line}
        fill="none"
        stroke={color}
        strokeWidth={1.75}
        strokeLinecap="round"
        className="bik-draw"
        pathLength={1}
      />
      <circle cx={last.x} cy={last.y} r={5.5} fill={color} opacity={0.22} />
      <circle cx={last.x} cy={last.y} r={2.4} fill={color} />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// The panel
// ---------------------------------------------------------------------------

export interface KpiPanelProps {
  /** uppercase metric name, e.g. "Revenue" */
  label: string;
  /** numeric target for the animated numeral */
  value: number | null;
  /** renders the numeral (money / int / percent…) */
  format: (v: number) => string;
  /** period-over-period fraction (0.12 = +12%); null = no comparison */
  delta?: number | null;
  deltaNote?: string;
  /** for metrics where a decrease is good (churn, cost) */
  invertDelta?: boolean;
  /** absolute change rendered beside the percentage */
  absolute?: string;
  /** daily series behind the metric (min 2 points) */
  spark?: number[];
  sparkLabel?: string;
  sparkColor?: string;
  /** target: renders a thin progress rail */
  target?: { value: number; label: string };
  /** marks the panel's dataset as sample/illustrative */
  sample?: boolean;
  status?: "ready" | "loading" | "empty";
  emptyHint?: string;
  /** small mono chip under the value, e.g. "12-week window" */
  meta?: string;
}

export function KpiPanel({
  label,
  value,
  format,
  delta,
  deltaNote,
  invertDelta,
  absolute,
  spark,
  sparkLabel,
  sparkColor = "var(--dv-viz-1)",
  target,
  sample,
  status = "ready",
  emptyHint,
  meta,
}: KpiPanelProps) {
  const shown = useCountUp(status === "ready" && value !== null ? value : 0);
  const good = delta === null || delta === undefined ? null : invertDelta ? delta < 0 : delta > 0;
  const targetPct =
    target && target.value > 0 && value !== null ? Math.max(0, Math.min(1, value / target.value)) : null;

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-border-subtle bg-surface p-4 shadow-e1 transition-shadow hover:shadow-e2 sm:p-5",
        status === "loading" && "bik-pulse",
      )}
      aria-label={`${label} panel`}
    >
      {/* top hairline accent */}
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 h-px opacity-70"
        style={{ background: `linear-gradient(90deg, transparent, ${sparkColor}, transparent)` }}
      />
      <div className="flex items-start justify-between gap-2">
        <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-ink-3">{label}</span>
        {sample && (
          <span className="rounded-full border border-border-subtle px-1.5 py-px text-[9px] font-semibold uppercase tracking-wider text-ink-3">
            sample
          </span>
        )}
      </div>

      {status === "loading" ? (
        <div className="mt-3 space-y-2" aria-label="loading">
          <div className="h-8 w-24 rounded-lg bg-surface-inset" />
          <div className="h-3 w-16 rounded bg-surface-inset" />
        </div>
      ) : status === "empty" || value === null ? (
        <div className="mt-3">
          <div className="font-mono text-2xl tabular text-ink-3">—</div>
          <p className="mt-1.5 text-[11.5px] leading-snug text-ink-3">{emptyHint ?? "No data in range"}</p>
        </div>
      ) : (
        <>
          <div className="mt-2.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-mono text-[26px] font-semibold leading-none tabular tracking-tight text-ink">
              {format(shown)}
            </span>
            {delta !== undefined && delta !== null && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[11.5px] font-semibold tabular",
                  good === null
                    ? "bg-surface-inset text-ink-3"
                    : good
                      ? "bg-success-soft text-success"
                      : "bg-danger-soft text-danger",
                )}
                title={deltaNote}
              >
                <span aria-hidden>{delta > 0 ? "▲" : delta < 0 ? "▼" : "■"}</span>
                {fmtDeltaPct(delta)}
              </span>
            )}
            {absolute && <span className="font-mono text-[11px] tabular text-ink-3">{absolute}</span>}
          </div>

          {(deltaNote || meta) && (
            <p className="mt-1.5 text-[11px] leading-snug text-ink-3">{deltaNote ?? meta}</p>
          )}

          {spark && spark.length > 1 && (
            <div className="mt-3">
              <Sparkline
                values={spark}
                color={sparkColor}
                ariaLabel={sparkLabel ?? `${label} trend`}
              />
            </div>
          )}

          {targetPct !== null && (
            <div className="mt-3">
              <div
                className="h-1 overflow-hidden rounded-full bg-surface-inset"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(targetPct * 100)}
                aria-label={`${label}: ${target!.label}`}
              >
                <div
                  className="h-full rounded-full transition-[width] duration-700"
                  style={{ width: `${targetPct * 100}%`, background: sparkColor }}
                />
              </div>
              <p className="mt-1 flex justify-between font-mono text-[10px] tabular text-ink-3">
                <span>{target!.label}</span>
                <span>{Math.round(targetPct * 100)}%</span>
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/** Responsive band of KPI panels (2 / 2 / 4 columns by breakpoint). */
export function KpiBand({ children, cols }: { children: React.ReactNode; cols?: 2 | 3 | 4 }) {
  return (
    <div
      className={cn(
        "grid gap-3 sm:gap-4",
        cols === 2
          ? "grid-cols-1 sm:grid-cols-2"
          : cols === 3
            ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
            : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4",
      )}
    >
      {children}
    </div>
  );
}
