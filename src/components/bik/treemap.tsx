"use client";

/**
 * bik/treemap.tsx — Treemap: part-to-whole composition at a glance.
 *
 * Uses the real squarified layout (Bruls et al., 2000) from bik/stats, so
 * tile area is exactly proportional to value and aspect ratios stay near
 * 1. Colour is a rank ramp over the GraphKit series palette; hover
 * isolates a tile and dims the rest; labels scale to the tile they fit
 * inside and never overflow (small tiles label on hover only). The
 * figure header carries the total, and every tooltip shows the tile's
 * honest share of that total.
 */
import { useMemo, useState, type ReactNode } from "react";
import { GkFrame, seriesFor, useGkSurface, GkReadouts } from "@/components/graphkit/frame";
import { squarify, type TreeLeaf } from "@/lib/bik/stats";
import { fmtTick } from "@/components/graphkit/tokens";

export interface TreemapProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  leaves: TreeLeaf[];
  format?: (v: number) => string;
  unitLabel?: string;
  onSelect?: (key: string) => void;
  selected?: string | null;
  readouts?: Array<{ label: string; value: string }>;
  explanation?: ReactNode;
  surface?: "screen" | "paper";
  className?: string;
  /** fixed viewBox height in px (width follows the container) */
  height?: number;
}

export function Treemap({
  title,
  subtitle,
  eyebrow = "Analytics",
  leaves,
  format = fmtTick,
  unitLabel,
  onSelect,
  selected,
  readouts,
  explanation,
  surface,
  className,
  height = 380,
}: TreemapProps) {
  const mode = useGkSurface();
  const eff = surface ?? mode;
  const ramp = seriesFor(eff);
  const [hover, setHover] = useState<string | null>(null);

  const W = 680;
  const H = height;

  const rects = useMemo(() => {
    // colour by value rank: biggest = series colour 1, next 2, …
    const ranked = [...leaves]
      .filter((l) => l.value > 0)
      .sort((a, b) => b.value - a.value);
    const colorByRank = new Map(ranked.map((l, i) => [l.key, ramp[i % ramp.length]]));
    const colored = leaves.map((l) => ({ ...l, color: l.color ?? colorByRank.get(l.key) ?? ramp[0] }));
    return squarify(colored, 0, 0, W, H, (_i, leaf) => leaf.color ?? ramp[0]);
  }, [leaves, ramp, H]);

  const total = useMemo(() => leaves.reduce((s, l) => s + l.value, 0), [leaves]);

  const hovered = hover !== null ? rects.find((r) => r.key === hover) : null;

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
              { label: "total", value: format(total) + (unitLabel ? ` ${unitLabel}` : "") },
              { label: "tiles", value: String(rects.length) },
              { label: "largest", value: rects[0] ? `${rects[0].key} · ${(rects[0].share * 100).toFixed(1)}%` : "—" },
            ]
          }
        />
      }
      explanation={explanation}
    >
      {rects.length === 0 ? (
        <div className="grid place-items-center rounded-xl border border-dashed border-border-subtle py-16 text-sm text-ink-3">
          No positive values to tile
        </div>
      ) : (
        <div className="relative">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="h-auto w-full"
            role="img"
            aria-label={`${title} treemap: ${rects
              .map((r) => `${r.key} ${(r.share * 100).toFixed(0)}%`)
              .join(", ")}`}
          >
            {rects.map((r, i) => {
              const dim = (hover !== null && hover !== r.key) || (selected !== null && selected !== undefined && selected !== r.key);
              const area = r.w * r.h;
              const labelFits = r.w > 62 && r.h > 34;
              const valueFits = r.w > 54 && r.h > 52;
              const fs = area > W * H * 0.2 ? 15 : area > W * H * 0.08 ? 13 : area > W * H * 0.02 ? 11.5 : 10;
              return (
                <g
                  key={r.key}
                  className={`bik-fade ${onSelect ? "cursor-pointer" : ""}`}
                  style={{ animationDelay: `${i * 45}ms` }}
                  onMouseEnter={() => setHover(r.key)}
                  onMouseLeave={() => setHover(null)}
                  onClick={onSelect ? () => onSelect(r.key) : undefined}
                  opacity={dim ? 0.3 : 1}
                  role={onSelect ? "button" : undefined}
                  aria-label={`${r.key}: ${format(r.value)} (${(r.share * 100).toFixed(1)}%)`}
                >
                  <rect
                    x={r.x + 0.75}
                    y={r.y + 0.75}
                    width={Math.max(r.w - 1.5, 0.5)}
                    height={Math.max(r.h - 1.5, 0.5)}
                    rx={3.5}
                    fill={r.color}
                    fillOpacity={hover === r.key || selected === r.key ? 0.55 : 0.32}
                    stroke={r.color}
                    strokeWidth={hover === r.key ? 1.6 : 0.9}
                    style={{ transition: "fill-opacity 0.2s ease" }}
                  />
                  {labelFits && (
                    <>
                      <text
                        x={r.x + 8}
                        y={r.y + 20}
                        className="fill-current font-semibold"
                        style={{ fontSize: fs }}
                        opacity={0.95}
                      >
                        {r.key.length > Math.floor(r.w / (fs * 0.62))
                          ? `${r.key.slice(0, Math.max(3, Math.floor(r.w / (fs * 0.62))) - 1)}…`
                          : r.key}
                      </text>
                      {valueFits && (
                        <>
                          <text
                            x={r.x + 8}
                            y={r.y + 38}
                            className="fill-current font-mono tabular"
                            style={{ fontSize: fs - 1.5 }}
                            opacity={0.8}
                          >
                            {format(r.value)}
                          </text>
                          <text
                            x={r.x + 8}
                            y={r.y + 54}
                            className="fill-current font-mono tabular"
                            style={{ fontSize: fs - 3.5 }}
                            opacity={0.6}
                          >
                            {(r.share * 100).toFixed(1)}%
                          </text>
                        </>
                      )}
                    </>
                  )}
                </g>
              );
            })}
          </svg>
          {hovered && (
            <div className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-xl border border-white/12 bg-black/70 px-3.5 py-2 font-mono text-[11px] leading-relaxed text-slate-100 shadow-e2 backdrop-blur-md">
              <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-violet-200">{hovered.key}</div>
              <div className="tabular text-white">{format(hovered.value)}</div>
              <div className="tabular text-slate-300">
                {(hovered.share * 100).toFixed(1)}% of total{unitLabel ? ` ${unitLabel}` : ""}
              </div>
            </div>
          )}
        </div>
      )}
    </GkFrame>
  );
}
