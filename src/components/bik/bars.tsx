"use client";

/**
 * bik/bars.tsx — the comparison family: grouped / stacked vertical bars
 * and ranked horizontal bars.
 *
 * Both sit on the GraphKit chassis (frame, grid, typography, surface
 * modes) so a BI bar chart keeps the platform's design language while
 * gaining the interactions analysts expect: series selection via the
 * legend, hover breakdown tooltips, value caps, target rails, and
 * click-to-drill on categories.
 */
import { useMemo, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import {
  GkFrame,
  GkPlot,
  GkLegend,
  GkReadouts,
  seriesFor,
  useGkSurface,
  type GkMap,
} from "@/components/graphkit/frame";
import { niceStepFor, ticksBetween } from "@/components/graphkit/frame";
import { fmtTick } from "@/components/graphkit/tokens";
import { fmtDeltaPct } from "@/lib/bik/stats";

// ---------------------------------------------------------------------------
// Grouped / stacked vertical bars
// ---------------------------------------------------------------------------

export interface BarSeries {
  label: string;
  /** one value per category, aligned with `categories` */
  values: number[];
  color?: string;
}

export interface GroupedBarChartProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  categories: string[];
  series: BarSeries[];
  /** "grouped" places bars side by side; "stacked" sums them */
  mode?: "grouped" | "stacked";
  yLabel?: string;
  format?: (v: number) => string;
  /** fired when a category column is clicked (drill-down) */
  onSelectCategory?: (i: number) => void;
  /** dashed horizontal reference (target, average…) */
  referenceY?: { value: number; label: string; color?: string };
  selected?: number | null;
  readouts?: Array<{ label: string; value: string }>;
  explanation?: ReactNode;
  surface?: "screen" | "paper";
  className?: string;
  aspect?: number;
}

export function GroupedBarChart({
  title,
  subtitle,
  eyebrow = "Analytics",
  categories,
  series,
  mode = "grouped",
  yLabel,
  format = fmtTick,
  onSelectCategory,
  selected,
  referenceY,
  readouts,
  explanation,
  surface,
  className,
  aspect = 1.9,
}: GroupedBarChartProps) {
  const mode0 = useGkSurface();
  const eff = surface ?? mode0;
  const ramp = seriesFor(eff);
  const [hidden, setHidden] = useState<Set<number>>(new Set());
  const [hover, setHover] = useState<number | null>(null);

  const shown = series.filter((_, i) => !hidden.has(i));
  const yMax = useMemo(() => {
    let max = 0;
    if (mode === "stacked") {
      for (let c = 0; c < categories.length; c++) {
        const total = shown.reduce((s, ser) => s + (ser.values[c] ?? 0), 0);
        max = Math.max(max, total);
      }
    } else {
      for (const ser of shown) max = Math.max(max, ...ser.values);
    }
    return max > 0 ? max * 1.08 : 1;
  }, [shown, categories, mode]);

  const nCats = categories.length || 1;
  const refY = referenceY && referenceY.value > 0 && referenceY.value < yMax ? referenceY : null;
  const slot = (m: GkMap) => (m.W - m.padL - m.padR) / nCats;
  const barW = (m: GkMap) => {
    const inner = slot(m) * 0.72;
    return mode === "stacked" ? inner : inner / Math.max(shown.length, 1);
  };

  const items = series.map((s, i) => ({
    color: s.color ?? ramp[i % ramp.length],
    label: s.label,
    value: s.values.reduce((a, b) => a + (b || 0), 0),
  }));

  const hoverRows: Array<{ color: string; label: string; v: number }> | null =
    hover === null
      ? null
      : shown.map((ser, j) => ({
          color: series[series.indexOf(ser)].color ?? ramp[j % ramp.length],
          label: ser.label,
          v: ser.values[hover] ?? 0,
        }));

  return (
    <GkFrame
      title={title}
      subtitle={subtitle}
      eyebrow={eyebrow}
      surface={eff}
      className={className}
      legend={
        <GkLegend
          items={items.map((it) => ({ color: it.color, label: it.label, shape: "bar" }))}
          hidden={hidden}
          onToggle={
            series.length > 1
              ? (i) =>
                  setHidden((prev) => {
                    const next = new Set(prev);
                    if (next.has(i)) next.delete(i);
                    else next.add(i);
                    if (next.size >= series.length) return prev; // never hide everything
                    return next;
                  })
              : undefined
          }
        />
      }
      readouts={readouts ? <GkReadouts items={readouts} /> : undefined}
      explanation={explanation}
    >
      <div className="relative">
      <GkPlot
        xMin={-0.5}
        xMax={nCats - 0.5}
        yMin={0}
        yMax={yMax}
        yLabel={yLabel}
        aspect={aspect}
        grid="standard"
        ariaLabel={`${title}: ${mode} bar chart`}
        xTicks={categories.map((_, i) => i)}
        xTickFormat={(v) => categories[Math.round(v)] ?? ""}
        yTickFormat={format}
        onPointer={(e, m) => {
          if (e.type === "pointerleave" || e.type === "pointerup") {
            setHover(null);
            return;
          }
          const rect = e.currentTarget.getBoundingClientRect();
          const pxv = ((e.clientX - rect.left) / rect.width) * m.W;
          const idx = Math.round(m.fromX(pxv));
          setHover(idx >= 0 && idx < categories.length ? idx : null);
        }}
        status={categories.length ? "ready" : "empty"}
        emptyLabel="No categories to plot"
      >
        {(m) => (
          <>
            {/* dashed reference rail */}
            {refY && (
              <g>
                <line
                  x1={m.padL}
                  x2={m.W - m.padR}
                  y1={m.toY(refY.value)}
                  y2={m.toY(refY.value)}
                  stroke={refY.color ?? "var(--dv-success-text)"}
                  strokeDasharray="5 5"
                  strokeWidth={1.2}
                  opacity={0.85}
                />
                <text
                  x={m.W - m.padR - 4}
                  y={m.toY(refY.value) - 5}
                  textAnchor="end"
                  fill={refY.color ?? "var(--dv-success-text)"}
                  className="font-mono text-[9.5px] font-semibold"
                  opacity={0.9}
                >
                  {refY.label}
                </text>
              </g>
            )}
            {/* hover column guide */}
            {hover !== null && (
              <rect
                x={m.toX(hover) - slot(m) / 2 + 1}
                y={m.padT}
                width={slot(m) - 2}
                height={m.H - m.padT - m.padB}
                fill="currentColor"
                opacity={0.045}
                rx={6}
              />
            )}
            {categories.map((cat, ci) => {
              let stackY = 0; // running bottom for stacked mode
              return (
                <g
                  key={cat}
                  onClick={onSelectCategory ? () => onSelectCategory(ci) : undefined}
                  className={onSelectCategory ? "cursor-pointer" : undefined}
                >
                  {shown.map((ser, si) => {
                    const v = ser.values[ci] ?? 0;
                    if (v <= 0) return null;
                    const gi = series.indexOf(ser);
                    const color = ser.color ?? ramp[gi % ramp.length];
                    const w = barW(m) * 0.86;
                    let x: number;
                    let yTop: number;
                    let h: number;
                    if (mode === "stacked") {
                      x = m.toX(ci) - w / 2;
                      yTop = m.toY(stackY + v);
                      h = m.toY(stackY) - yTop;
                      stackY += v;
                    } else {
                      const groupW = barW(m) * shown.length;
                      x = m.toX(ci) - groupW / 2 + si * barW(m) + (barW(m) - w) / 2;
                      yTop = m.toY(v);
                      h = m.H - m.padB - yTop;
                    }
                    const isSel = selected === ci;
                    return (
                      <rect
                        key={ser.label}
                        x={x}
                        y={yTop}
                        width={w}
                        height={Math.max(h, 0)}
                        rx={Math.min(3.5, w / 2)}
                        fill={color}
                        opacity={hover === null || hover === ci ? (isSel ? 1 : 0.88) : 0.35}
                        className="gk-grow"
                        style={{
                          transformOrigin: `${x + w / 2}px ${m.H - m.padB}px`,
                          animationDelay: `${ci * 55 + si * 30}ms`,
                          filter: isSel ? `drop-shadow(0 0 6px ${color}88)` : undefined,
                        }}
                      />
                    );
                  })}
                  {/* value cap on the total for stacked, else on hover */}
                  {(mode === "stacked" || hover === ci) && (() => {
                    const total =
                      mode === "stacked"
                        ? shown.reduce((s, ser) => s + (ser.values[ci] ?? 0), 0)
                        : Math.max(...shown.map((ser) => ser.values[ci] ?? 0));
                    if (total <= 0) return null;
                    const yv = mode === "stacked" ? m.toY(total) : m.toY(total) - 18;
                    return (
                      <text
                        x={m.toX(ci)}
                        y={Math.max(yv - 5, m.padT + 9)}
                        textAnchor="middle"
                        className="fill-current font-mono text-[10px] font-semibold tabular opacity-75"
                      >
                        {format(total)}
                      </text>
                    );
                  })()}
                </g>
              );
            })}
          </>
        )}
      </GkPlot>
      {hoverRows && hover !== null && (
        <GroupedTooltip
          rows={hoverRows}
          category={categories[hover]}
          format={format}
        />
      )}
      </div>
    </GkFrame>
  );
}

/** Detached tooltip so it can sit outside GkPlot's render-prop. */
function GroupedTooltip({
  rows,
  category,
  format,
}: {
  rows: Array<{ color: string; label: string; v: number }>;
  category: string;
  format: (v: number) => string;
}) {
  const total = rows.reduce((s, r) => s + r.v, 0);
  return (
    <div className="pointer-events-none absolute right-4 top-4 z-10 rounded-xl border border-white/12 bg-black/70 px-3.5 py-2.5 font-mono text-[11px] leading-relaxed text-slate-100 shadow-e2 backdrop-blur-md">
      <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-violet-200">{category}</div>
      {rows.map((r) => (
        <div key={r.label} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-sm" style={{ background: r.color }} />
          <span className="text-slate-300">{r.label}</span>
          <span className="ml-auto tabular text-white">{format(r.v)}</span>
        </div>
      ))}
      {rows.length > 1 && (
        <div className="mt-1 border-t border-white/15 pt-1 text-slate-200">
          <span className="text-slate-400">total</span>
          <span className="ml-2 tabular">{format(total)}</span>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Horizontal ranked bars
// ---------------------------------------------------------------------------

export interface HBarItem {
  key: string;
  value: number;
  color?: string;
  note?: string;
}

export interface HorizontalBarChartProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  items: HBarItem[];
  valueLabel?: string;
  format?: (v: number) => string;
  /** vertical reference rail (target, average…) */
  target?: { value: number; label: string };
  /** highlight an item (e.g. a drilled selection) */
  selected?: string | null;
  onSelectItem?: (key: string) => void;
  /** show share-of-total at the bar end */
  showShare?: boolean;
  readouts?: Array<{ label: string; value: string }>;
  explanation?: ReactNode;
  surface?: "screen" | "paper";
  className?: string;
  maxRows?: number;
}

export function HorizontalBarChart({
  title,
  subtitle,
  eyebrow = "Analytics",
  items,
  valueLabel,
  format = fmtTick,
  target,
  selected,
  onSelectItem,
  showShare,
  readouts,
  explanation,
  surface,
  className,
  maxRows = 12,
}: HorizontalBarChartProps) {
  const mode = useGkSurface();
  const eff = surface ?? mode;
  const ramp = seriesFor(eff);
  const [hover, setHover] = useState<string | null>(null);

  const ranked = useMemo(
    () => [...items].filter((it) => Number.isFinite(it.value)).sort((a, b) => b.value - a.value).slice(0, maxRows),
    [items, maxRows],
  );
  const total = ranked.reduce((s, it) => s + it.value, 0);
  const maxV = Math.max(...ranked.map((it) => it.value), target?.value ?? 0, 1);
  const step = niceStepFor(maxV, 5);

  const rowH = 30;
  const W = 680;
  const labelW = 108;
  const valueW = 84;
  const padT = 10;
  const padB = 26;
  const H = padT + padB + ranked.length * rowH;
  const plotW = W - labelW - valueW - 14;

  const xOf = (v: number) => labelW + (v / (maxV * 1.04)) * plotW;

  return (
    <GkFrame
      title={title}
      subtitle={subtitle}
      eyebrow={eyebrow}
      surface={eff}
      className={className}
      readouts={readouts ? <GkReadouts items={readouts} /> : undefined}
      explanation={explanation}
    >
      {ranked.length === 0 ? (
        <div className="grid place-items-center rounded-xl border border-dashed border-border-subtle py-14 text-sm text-ink-3">
          No rows to rank
        </div>
      ) : (
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full"
          role="img"
          aria-label={`${title}: ranked horizontal bars`}
        >
          {/* vertical gridlines */}
          {ticksBetween(0, maxV * 1.04, step).map((v) => (
            <g key={v}>
              <line
                x1={xOf(v)}
                x2={xOf(v)}
                y1={padT - 4}
                y2={H - padB + 2}
                className="stroke-current"
                strokeOpacity={0.1}
                strokeWidth={v === 0 ? 1.2 : 0.7}
              />
              <text
                x={xOf(v)}
                y={H - 8}
                textAnchor="middle"
                className="fill-current font-mono text-[9.5px] tabular opacity-55"
              >
                {format(v)}
              </text>
            </g>
          ))}
          {ranked.map((it, i) => {
            const color = it.color ?? ramp[i % ramp.length];
            const w = Math.max(xOf(it.value) - labelW, 1.5);
            const isHover = hover === it.key;
            const isSel = selected === it.key;
            const y = padT + i * rowH;
            const barH = 15;
            const share = total > 0 ? it.value / total : 0;
            return (
              <g
                key={it.key}
                onMouseEnter={() => setHover(it.key)}
                onMouseLeave={() => setHover(null)}
                onClick={onSelectItem ? () => onSelectItem(it.key) : undefined}
                className={onSelectItem ? "cursor-pointer" : undefined}
                tabIndex={onSelectItem ? 0 : undefined}
                role={onSelectItem ? "button" : undefined}
                aria-label={`${it.key}: ${format(it.value)}`}
              >
                <rect
                  x={labelW - 6}
                  y={y}
                  width={plotW + valueW}
                  height={rowH - 6}
                  rx={7}
                  fill="currentColor"
                  opacity={isHover || isSel ? 0.06 : 0}
                />
                <text
                  x={labelW - 12}
                  y={y + barH / 2 + 3.5}
                  textAnchor="end"
                  className={cn("fill-current text-[11px] font-medium", isSel && "font-bold")}
                  opacity={isSel ? 1 : 0.85}
                >
                  {it.key.length > 16 ? `${it.key.slice(0, 15)}…` : it.key}
                </text>
                <rect
                  x={labelW}
                  y={y}
                  width={w}
                  height={barH}
                  rx={4}
                  fill={color}
                  opacity={isSel || isHover ? 1 : 0.85}
                  className="gk-grow-x"
                  style={{ transformOrigin: `${labelW}px ${y + barH / 2}px`, animationDelay: `${i * 45}ms` }}
                />
                <text
                  x={xOf(it.value) + 7}
                  y={y + barH / 2 + 3.5}
                  className="fill-current font-mono text-[10.5px] tabular"
                  opacity={0.9}
                >
                  {format(it.value)}
                  {showShare && <tspan className="opacity-60">{` · ${fmtDeltaPct(share)}`}</tspan>}
                </text>
                {it.note && isHover && (
                  <text
                    x={labelW}
                    y={y + barH + 9.5}
                    className="fill-current text-[9px] opacity-60"
                  >
                    {it.note}
                  </text>
                )}
              </g>
            );
          })}
          {target && target.value > 0 && (
            <g>
              <line
                x1={xOf(target.value)}
                x2={xOf(target.value)}
                y1={padT - 8}
                y2={H - padB + 2}
                strokeDasharray="4 3"
                strokeOpacity={0.55}
                className="stroke-current"
                strokeWidth={1.2}
              />
              <text
                x={xOf(target.value) + 4}
                y={padT - 10}
                className="fill-current text-[9.5px] font-semibold opacity-70"
              >
                {target.label}
              </text>
            </g>
          )}
        </svg>
      )}
    </GkFrame>
  );
}
