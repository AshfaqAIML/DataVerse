"use client";

/**
 * bik/violin.tsx — ViolinPlot: the distribution comparison instrument.
 *
 * Each group is a mirrored kernel density estimate (Gaussian KDE, Scott
 * bandwidth — computed in bik/stats from the raw values), so shape, skew
 * and multi-modality are visible at a glance. A slim inner box (q1–q3 +
 * median) keeps the five-number summary legible inside the shape.
 *
 * Honesty rules: group sizes (n) are printed under every violin; if a
 * group has fewer than 8 points the KDE is too fragile to draw, so the
 * component degrades to a jittered strip of raw values instead of
 * pretending.
 */
import { useMemo, useState, type ReactNode } from "react";
import {
  GkFrame,
  GkReadouts,
  seriesFor,
  useGkSurface,
  type GkMap,
} from "@/components/graphkit/frame";
import { GkPlot } from "@/components/graphkit/frame";
import { kde, mean, stdev } from "@/lib/bik/stats";
import { seeded, fmtTick } from "@/components/graphkit/tokens";
import { quantile } from "@/components/graphkit/dist";

export interface ViolinGroup {
  label: string;
  values: number[];
  color?: string;
}

export interface ViolinPlotProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  groups: ViolinGroup[];
  yLabel?: string;
  xLabel?: string;
  format?: (v: number) => string;
  /** hide the inner quantile box (pure shape view) */
  noBox?: boolean;
  readouts?: Array<{ label: string; value: string }>;
  explanation?: ReactNode;
  surface?: "screen" | "paper";
  className?: string;
  aspect?: number;
}

const MIN_KDE_N = 8;

export function ViolinPlot({
  title,
  subtitle,
  eyebrow = "Statistics",
  groups,
  yLabel,
  xLabel,
  format = fmtTick,
  noBox,
  readouts,
  explanation,
  surface,
  className,
  aspect = 1.9,
}: ViolinPlotProps) {
  const mode = useGkSurface();
  const eff = surface ?? mode;
  const ramp = seriesFor(eff);
  const [hover, setHover] = useState<number | null>(null);

  const stats = useMemo(
    () =>
      groups.map((g) => {
        const s = [...g.values].filter(Number.isFinite).sort((a, b) => a - b);
        return {
          n: s.length,
          sorted: s,
          q1: quantile(s, 0.25),
          med: quantile(s, 0.5),
          q3: quantile(s, 0.75),
          mean: s.length ? mean(s) : 0,
          sd: s.length > 1 ? stdev(s) : 0,
        };
      }),
    [groups],
  );

  const densities = useMemo(
    () => groups.map((g) => (g.values.length >= MIN_KDE_N ? kde(g.values, 64) : null)),
    [groups],
  );

  const lo = useMemo(
    () => Math.min(...groups.flatMap((g) => g.values.filter(Number.isFinite))),
    [groups],
  );
  const hi = useMemo(
    () => Math.max(...groups.flatMap((g) => g.values.filter(Number.isFinite))),
    [groups],
  );
  const yMin = Number.isFinite(lo) ? lo - (hi - lo) * 0.08 : 0;
  const yMax = Number.isFinite(hi) ? hi + (hi - lo) * 0.08 : 1;

  const n = groups.length || 1;
  const jitter = useMemo(() => {
    const rand = seeded(4242);
    return groups.map((g) => g.values.map(() => (rand() - 0.5) * 0.7));
  }, [groups]);

  const hoverStats = hover !== null ? stats[hover] : null;

  return (
    <GkFrame
      title={title}
      subtitle={subtitle}
      eyebrow={eyebrow}
      surface={eff}
      className={className}
      readouts={
        readouts ? (
          <GkReadouts items={readouts} />
        ) : hoverStats ? (
          <GkReadouts
            items={[
              { label: `${groups[hover!].label} · n`, value: String(hoverStats.n) },
              { label: "median", value: format(hoverStats.med) },
              { label: "IQR", value: `${format(hoverStats.q1)} – ${format(hoverStats.q3)}` },
              { label: "mean ± sd", value: `${format(hoverStats.mean)} ± ${format(hoverStats.sd)}` },
            ]}
          />
        ) : undefined
      }
      explanation={explanation}
    >
      {groups.every((g) => g.values.length === 0) ? (
        <div className="grid place-items-center rounded-xl border border-dashed border-border-subtle py-16 text-sm text-ink-3">
          No values to plot
        </div>
      ) : (
        <div className="relative">
          <GkPlot
            xMin={-0.5}
            xMax={n - 0.5}
            yMin={yMin}
            yMax={yMax}
            yLabel={yLabel}
            xLabel={xLabel}
            aspect={aspect}
            grid="standard"
            ariaLabel={`${title}: violin plot by group`}
            xTicks={groups.map((_, i) => i)}
            xTickFormat={(v) => groups[Math.round(v)]?.label ?? ""}
            yTickFormat={format}
            onPointer={(e, m) => {
              if (e.type === "pointerleave" || e.type === "pointerup") {
                setHover(null);
                return;
              }
              const rect = e.currentTarget.getBoundingClientRect();
              const pxv = ((e.clientX - rect.left) / rect.width) * m.W;
              const idx = Math.round(m.fromX(pxv));
              setHover(idx >= 0 && idx < n ? idx : null);
            }}
          >
            {(m: GkMap) => (
              <>
                {groups.map((g, gi) => {
                  const color = g.color ?? ramp[gi % ramp.length];
                  const cx = m.toX(gi);
                  const slot = (m.W - m.padL - m.padR) / n;
                  const maxHalf = slot * 0.36;
                  const dens = densities[gi];
                  const st = stats[gi];
                  const dim = hover !== null && hover !== gi;
                  return (
                    <g
                      key={g.label}
                      opacity={dim ? 0.35 : 1}
                      style={{ transition: "opacity 0.25s ease" }}
                    >
                      {/* hover column */}
                      <rect
                        x={cx - slot / 2 + 2}
                        y={m.padT}
                        width={slot - 4}
                        height={m.H - m.padT - m.padB}
                        fill="currentColor"
                        opacity={hover === gi ? 0.05 : 0}
                        rx={6}
                      />
                      {dens && dens.max > 0 ? (
                        /* ---- the violin body: mirrored KDE ---- */
                        (() => {
                          const half = (d: number) => (d / dens.max) * maxHalf;
                          let dPath = "";
                          // right side, bottom → top
                          dens.ys.forEach((d, i) => {
                            const x = cx + half(d);
                            const y = m.toY(dens.xs[i]);
                            dPath += `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)} `;
                          });
                          // left side, top → bottom
                          for (let i = dens.ys.length - 1; i >= 0; i--) {
                            const x = cx - half(dens.ys[i]);
                            const y = m.toY(dens.xs[i]);
                            dPath += `L ${x.toFixed(1)} ${y.toFixed(1)} `;
                          }
                          dPath += "Z";
                          return (
                            <>
                              <path
                                d={dPath}
                                fill={color}
                                fillOpacity={0.2}
                                stroke={color}
                                strokeWidth={1.6}
                                strokeLinejoin="round"
                                className="bik-fade"
                              />
                              {/* mean marker */}
                              <circle cx={cx} cy={m.toY(st.mean)} r={2.6} fill={color} />
                            </>
                          );
                        })()
                      ) : (
                        /* ---- too few points: honest strip plot ---- */
                        g.values.map((v, vi) => (
                          <circle
                            key={vi}
                            cx={cx + jitter[gi][vi] * maxHalf * 0.8}
                            cy={m.toY(v)}
                            r={2.3}
                            fill={color}
                            fillOpacity={0.65}
                            stroke={color}
                            strokeOpacity={0.35}
                            strokeWidth={0.7}
                          />
                        ))
                      )}
                      {/* ---- inner quantile box ---- */}
                      {!noBox && st.n >= 4 && (() => {
                        const bw = maxHalf * 0.28;
                        const yq1 = m.toY(st.q1);
                        const yq3 = m.toY(st.q3);
                        return (
                          <g opacity={0.9}>
                            <rect
                              x={cx - bw / 2}
                              y={Math.min(yq1, yq3)}
                              width={bw}
                              height={Math.abs(yq3 - yq1) || 1.2}
                              rx={2.5}
                              fill={color}
                              fillOpacity={0.5}
                            />
                            <line
                              x1={cx - bw / 2 - 2.5}
                              x2={cx + bw / 2 + 2.5}
                              y1={m.toY(st.med)}
                              y2={m.toY(st.med)}
                              stroke="currentColor"
                              strokeWidth={1.8}
                              opacity={0.95}
                            />
                          </g>
                        );
                      })()}
                      {/* n printed under each violin */}
                      <text
                        x={cx}
                        y={m.H - m.padB + 13}
                        textAnchor="middle"
                        className="fill-current font-mono text-[9px] tabular opacity-55"
                      >
                        n={st.n}
                      </text>
                    </g>
                  );
                })}
              </>
            )}
          </GkPlot>
        </div>
      )}
    </GkFrame>
  );
}
