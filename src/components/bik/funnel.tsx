"use client";

/**
 * bik/funnel.tsx — FunnelChart: conversion through a sequence of stages.
 *
 * Band widths are exactly proportional to the stage values (linear scale,
 * honest about magnitude), each band narrows into the next as a trapezoid,
 * and the volume lost between stages appears as a hatched drop-off slab
 * on the right with its absolute size and share. Step conversion rates
 * are computed here, never supplied. Hover isolates a stage and shows
 * its derivation note — including where a stage was derived by
 * assumption rather than counted.
 */
import { useMemo, useState, type ReactNode } from "react";
import { GkFrame, seriesFor, useGkSurface } from "@/components/graphkit/frame";
import { GkReadouts } from "@/components/graphkit/frame";
import { fmtTick } from "@/components/graphkit/tokens";
import { fmtPct } from "@/lib/bik/stats";
import { cn } from "@/lib/utils";

export interface FunnelStageInput {
  label: string;
  value: number;
  note?: string;
}

export interface FunnelChartProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  stages: FunnelStageInput[];
  format?: (v: number) => string;
  /** label for the end-to-end conversion readout */
  resultLabel?: string;
  readouts?: Array<{ label: string; value: string }>;
  explanation?: ReactNode;
  surface?: "screen" | "paper";
  className?: string;
  /** viewBox height per stage in px */
  rowHeight?: number;
}

export function FunnelChart({
  title,
  subtitle,
  eyebrow = "Analytics",
  stages,
  format = fmtTick,
  resultLabel = "end-to-end conversion",
  readouts,
  explanation,
  surface,
  className,
  rowHeight = 54,
}: FunnelChartProps) {
  const mode = useGkSurface();
  const eff = surface ?? mode;
  const ramp = seriesFor(eff);
  const [hover, setHover] = useState<number | null>(null);

  const W = 680;
  const labelW = 132;
  const valueW = 120;
  const dropW = 118;
  const funnelW = W - labelW - valueW - dropW - 24;
  const H = stages.length * rowHeight + 14;

  const top = Math.max(...stages.map((s) => s.value), 1);
  const widthOf = (v: number) => Math.max((v / top) * funnelW, 8);

  const endToEnd = stages.length > 1 ? stages[stages.length - 1].value / (stages[0].value || 1) : null;
  const colors = stages.map((_, i) => ramp[i % ramp.length]);

  const worstStep = useMemo(() => {
    if (stages.length < 2) return null;
    let worst = 1;
    let idx = -1;
    for (let i = 1; i < stages.length; i++) {
      const c = stages[i].value / (stages[i - 1].value || 1);
      if (c < worst) {
        worst = c;
        idx = i;
      }
    }
    return { idx, rate: worst };
  }, [stages]);

  return (
    <GkFrame
      title={title}
      subtitle={subtitle}
      eyebrow={eyebrow}
      surface={eff}
      className={className}
      readouts={
        <GkReadouts
          items={
            readouts ?? [
              { label: "stages", value: String(stages.length) },
              { label: "top of funnel", value: format(stages[0]?.value ?? 0) },
              {
                label: resultLabel,
                value: endToEnd !== null ? fmtPct(endToEnd) : "—",
              },
              ...(worstStep && worstStep.idx > 0
                ? [
                    {
                      label: "steepest step",
                      value: `${stages[worstStep.idx].label} · ${fmtPct(worstStep.rate)}`,
                    },
                  ]
                : []),
            ]
          }
        />
      }
      explanation={explanation}
    >
      {stages.length < 2 ? (
        <div className="grid place-items-center rounded-xl border border-dashed border-border-subtle py-14 text-sm text-ink-3">
          A funnel needs at least two stages
        </div>
      ) : (
        <div className="relative">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="h-auto w-full"
            role="img"
            aria-label={`${title}: funnel from ${stages[0].label} to ${stages[stages.length - 1].label}, ${fmtPct(endToEnd ?? 0)} conversion`}
          >
            <defs>
              <pattern id="bik-drop-hatch" width="7" height="7" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
                <rect width="7" height="7" fill="transparent" />
                <line x1="0" y1="0" x2="0" y2="7" stroke="currentColor" strokeWidth="2.4" opacity="0.22" />
              </pattern>
            </defs>
            {stages.map((s, i) => {
              const wTop = widthOf(s.value);
              const wBottom = i < stages.length - 1 ? widthOf(stages[i + 1].value) : wTop;
              const y = 7 + i * rowHeight;
              const cx = labelW + funnelW / 2;
              const color = colors[i];
              const dim = hover !== null && hover !== i;
              const lost = i > 0 ? stages[i - 1].value - s.value : 0;
              const stepConv = i > 0 ? s.value / (stages[i - 1].value || 1) : null;
              return (
                <g
                  key={s.label}
                  className="bik-fade"
                  style={{ animationDelay: `${i * 90}ms` }}
                  opacity={dim ? 0.3 : 1}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                >
                  {/* stage band (trapezoid) */}
                  <path
                    d={
                      `M ${cx - wTop / 2} ${y} L ${cx + wTop / 2} ${y} ` +
                      `L ${cx + wBottom / 2} ${y + rowHeight - 8} L ${cx - wBottom / 2} ${y + rowHeight - 8} Z`
                    }
                    fill={color}
                    fillOpacity={hover === i ? 0.6 : 0.34}
                    stroke={color}
                    strokeWidth={hover === i ? 1.8 : 1}
                    style={{ transition: "fill-opacity 0.2s ease, stroke-width 0.2s ease" }}
                  />
                  {/* stage label */}
                  <text
                    x={labelW - 14}
                    y={y + rowHeight / 2 - 6}
                    textAnchor="end"
                    className={cn("fill-current text-[11.5px]", hover === i && "font-bold")}
                    opacity={0.9}
                  >
                    {s.label}
                  </text>
                  <text
                    x={labelW - 14}
                    y={y + rowHeight / 2 + 8}
                    textAnchor="end"
                    className="fill-current font-mono text-[9.5px] tabular"
                    opacity={0.55}
                  >
                    {fmtPct(s.value / (stages[0].value || 1), 0)} of top
                  </text>
                  {/* value */}
                  <text
                    x={labelW + funnelW + 14}
                    y={y + rowHeight / 2 - 2}
                    className="fill-current font-mono text-[12px] font-semibold tabular"
                    opacity={0.95}
                  >
                    {format(s.value)}
                  </text>
                  {/* drop-off slab */}
                  {i > 0 && lost > 0 && (() => {
                    const lostW = (lost / top) * funnelW;
                    const sx = labelW + funnelW + valueW - 8;
                    return (
                      <g>
                        <rect
                          x={sx}
                          y={y - rowHeight + 15}
                          width={Math.max(lostW, 3)}
                          height={rowHeight - 22}
                          rx={3}
                          fill="url(#bik-drop-hatch)"
                          stroke="currentColor"
                          strokeOpacity={0.25}
                          strokeWidth={0.8}
                          className="bik-fade"
                          style={{ animationDelay: `${i * 90 + 120}ms` }}
                        />
                        <text
                          x={sx + Math.max(lostW, 3) / 2}
                          y={y - rowHeight + 29}
                          textAnchor="middle"
                          className="fill-current font-mono text-[9px] tabular"
                          opacity={0.7}
                        >
                          −{format(lost)}
                        </text>
                      </g>
                    );
                  })()}
                  {/* step conversion chip */}
                  {stepConv !== null && (
                    <>
                      <circle
                        cx={labelW + funnelW + 64}
                        cy={y - 1}
                        r={9.5}
                        fill={color}
                        fillOpacity={0.18}
                        stroke={color}
                        strokeOpacity={0.55}
                        strokeWidth={0.9}
                      />
                      <text
                        x={labelW + funnelW + 64}
                        y={y + 2.5}
                        textAnchor="middle"
                        className="fill-current font-mono text-[9px] font-bold tabular"
                        opacity={0.95}
                      >
                        {Math.round(stepConv * 100)}
                      </text>
                      <text
                        x={labelW + funnelW + 64}
                        y={y + 14}
                        textAnchor="middle"
                        className="fill-current text-[8px]"
                        opacity={0.5}
                      >
                        % pass
                      </text>
                    </>
                  )}
                  {s.note && hover === i && (
                    <title>{`${s.label} — ${s.note}`}</title>
                  )}
                </g>
              );
            })}
            {/* funnel axis note */}
            <text
              x={labelW + funnelW / 2}
              y={H - 2}
              textAnchor="middle"
              className="fill-current text-[9px]"
              opacity={0.45}
            >
              band width ∝ stage value (linear)
            </text>
          </svg>
          {hover !== null && stages[hover].note && (
            <div className="pointer-events-none absolute left-3 top-3 z-10 max-w-[300px] rounded-xl border border-white/12 bg-black/70 px-3.5 py-2.5 font-mono text-[11px] leading-relaxed text-slate-100 shadow-e2 backdrop-blur-md">
              <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-violet-200">
                {stages[hover].label}
              </div>
              <div className="tabular text-white">{format(stages[hover].value)}</div>
              <div className="mt-0.5 text-[10px] text-slate-400">{stages[hover].note}</div>
            </div>
          )}
        </div>
      )}
    </GkFrame>
  );
}
