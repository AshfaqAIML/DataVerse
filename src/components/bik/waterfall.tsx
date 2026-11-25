"use client";

/**
 * bik/waterfall.tsx — WaterfallChart: how a total is built, step by step.
 *
 * The running total is recomputed in the component from the signed steps
 * (never trusted from props), each bar spans exactly from the previous
 * cumulative level to the next, connector dashes tie the levels
 * together, and totals anchor to zero. Colour registers: increases in
 * emerald, decreases in rose, totals in indigo — the same semantic
 * accents as the rest of the system.
 */
import { useMemo, useState, type ReactNode } from "react";
import { GkFrame, GkPlot, GkReadouts, useGkSurface } from "@/components/graphkit/frame";
import { ACCENT, fmtTick } from "@/components/graphkit/tokens";
import { runningTotals } from "@/lib/bik/stats";

export interface WaterfallStep {
  label: string;
  /** signed change; totals carry the absolute level */
  value: number;
  kind: "total" | "increase" | "decrease";
  note?: string;
}

export interface WaterfallChartProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  steps: WaterfallStep[];
  format?: (v: number) => string;
  yLabel?: string;
  readouts?: Array<{ label: string; value: string }>;
  explanation?: ReactNode;
  surface?: "screen" | "paper";
  className?: string;
  aspect?: number;
}

export function WaterfallChart({
  title,
  subtitle,
  eyebrow = "Analytics",
  steps,
  format = fmtTick,
  yLabel,
  readouts,
  explanation,
  surface,
  className,
  aspect = 1.9,
}: WaterfallChartProps) {
  const mode = useGkSurface();
  const eff = surface ?? mode;
  const [hover, setHover] = useState<number | null>(null);

  /** cumulative levels: level[i] is the value AFTER step i */
  const levels = useMemo(() => {
    const out: number[] = [];
    let acc = 0;
    for (const s of steps) {
      if (s.kind === "total") acc = s.value;
      else acc += s.value;
      out.push(acc);
    }
    return out;
  }, [steps]);

  const yMax = useMemo(() => Math.max(...levels, 0) * 1.12 || 1, [levels]);
  const n = steps.length || 1;

  const totalIn = steps.reduce((s, x) => s + (x.kind === "increase" ? x.value : 0), 0);
  const totalOut = steps.reduce((s, x) => s + (x.kind === "decrease" ? Math.abs(x.value) : 0), 0);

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
              { label: "steps", value: String(steps.length) },
              { label: "increases", value: format(totalIn) },
              { label: "decreases", value: `−${format(totalOut).replace("$", "$")}` },
              { label: "final level", value: format(levels[levels.length - 1] ?? 0) },
            ]
          }
        />
      }
      explanation={explanation}
    >
      <div className="relative">
        <GkPlot
          xMin={-0.5}
          xMax={n - 0.5}
          yMin={0}
          yMax={yMax}
          yLabel={yLabel}
          aspect={aspect}
          grid="standard"
          ariaLabel={`${title}: waterfall chart`}
          xTicks={steps.map((_, i) => i)}
          xTickFormat={(v) => steps[Math.round(v)]?.label.split(" ")[0] ?? ""}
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
          status={steps.length ? "ready" : "empty"}
          emptyLabel="No steps to bridge"
        >
          {(m) => (
            <>
              {steps.map((s, i) => {
                const prev = i === 0 ? 0 : levels[i - 1];
                const cur = levels[i];
                const isTotal = s.kind === "total";
                const bottom = isTotal ? 0 : Math.min(prev, cur);
                const top = isTotal ? cur : Math.max(prev, cur);
                const color = isTotal ? ACCENT.focus : s.kind === "increase" ? ACCENT.good : ACCENT.bad;
                const slot = (m.W - m.padL - m.padR) / n;
                const w = slot * 0.6;
                const x = m.toX(i) - w / 2;
                const y = m.toY(top);
                const h = Math.max(m.toY(bottom) - y, 1.2);
                const dim = hover !== null && hover !== i;
                const stepShare = yMax > 0 ? Math.abs(s.value) / yMax : 0;
                return (
                  <g key={`${s.label}-${i}`} opacity={dim ? 0.35 : 1} style={{ transition: "opacity 0.2s ease" }}>
                    {/* hover column */}
                    <rect
                      x={m.toX(i) - slot / 2 + 2}
                      y={m.padT}
                      width={slot - 4}
                      height={m.H - m.padT - m.padB}
                      fill="currentColor"
                      opacity={hover === i ? 0.05 : 0}
                      rx={6}
                    />
                    {/* connector to the next level */}
                    {i < steps.length - 1 && (() => {
                      const nextSlot = (m.W - m.padL - m.padR) / n;
                      const nextW = nextSlot * 0.6;
                      return (
                        <line
                          x1={x + w}
                          x2={m.toX(i + 1) - nextW / 2}
                          y1={m.toY(cur)}
                          y2={m.toY(cur)}
                          strokeDasharray="3 3"
                          className="stroke-current"
                          strokeOpacity={0.4}
                          strokeWidth={1}
                        />
                      );
                    })()}
                    <rect
                      x={x}
                      y={y}
                      width={w}
                      height={h}
                      rx={3}
                      fill={color}
                      fillOpacity={hover === i ? 0.95 : 0.72}
                      stroke={color}
                      strokeOpacity={0.9}
                      strokeWidth={hover === i ? 1.4 : 0.8}
                      className="gk-grow"
                      style={{ transformOrigin: `${x + w / 2}px ${m.H - m.padB}px`, animationDelay: `${i * 80}ms` }}
                    />
                    {/* value cap */}
                    <text
                      x={m.toX(i)}
                      y={y - 6}
                      textAnchor="middle"
                      className="fill-current font-mono text-[10px] font-semibold tabular opacity-80"
                    >
                      {s.kind === "decrease" ? "−" : s.kind === "increase" ? "+" : ""}
                      {format(Math.abs(s.value))}
                    </text>
                    {/* running level chip for totals */}
                    {isTotal && (
                      <text
                        x={m.toX(i)}
                        y={m.toY(cur) - 18}
                        textAnchor="middle"
                        className="fill-current font-mono text-[9px] tabular opacity-55"
                      >
                        {`level ${format(cur)}`}
                      </text>
                    )}
                    <title>
                      {`${s.label}: ${s.kind === "total" ? "level" : "change"} ${format(s.value)}${
                        s.note ? ` — ${s.note}` : ""
                      } — ${(stepShare * 100).toFixed(1)}% of axis`}
                    </title>
                  </g>
                );
              })}
            </>
          )}
        </GkPlot>
        {hover !== null && steps[hover] && (
          <div className="pointer-events-none absolute right-4 top-4 z-10 max-w-[240px] rounded-xl border border-white/12 bg-black/70 px-3.5 py-2.5 font-mono text-[11px] leading-relaxed text-slate-100 shadow-e2 backdrop-blur-md">
            <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-violet-200">{steps[hover].label}</div>
            <div className="tabular text-white">
              {steps[hover].kind === "total" ? "level " : ""}
              {format(steps[hover].value)}
            </div>
            {hover > 0 && steps[hover].kind !== "total" && (
              <div className="tabular text-slate-300">
                running total {format(levels[hover - 1])} → {format(levels[hover])}
              </div>
            )}
            {steps[hover].note && <div className="mt-0.5 text-[10px] text-slate-400">{steps[hover].note}</div>}
          </div>
        )}
      </div>
    </GkFrame>
  );
}
