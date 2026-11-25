"use client";

/**
 * bik/geo.tsx — GeoBubbleMap: geographic data visualization.
 *
 * Projection: plain equirectangular (x ∝ longitude, y ∝ latitude) — the
 * "flat map" students meet first, with a graticule every 30° and the
 * equator dashed. Bubble area is exactly ∝ value (r = √(v/vmax)).
 *
 * HONESTY CONTRACT
 *   · The data points carry real coordinates (Nova's regions are true
 *     city lat/lon; the API-backed insights map uses real cities too).
 *   · The basemap is a hand-simplified stylized outline — recognizable,
 *     not survey-accurate — and the caption says exactly that.
 *   · No choropleth shading is invented: the marks carry the values.
 */
import { useMemo, useState, type ReactNode } from "react";
import { GkFrame, seriesFor, useGkSurface, GkReadouts } from "@/components/graphkit/frame";
import { fmtTick } from "@/components/graphkit/tokens";

export interface GeoPoint {
  label: string;
  sub?: string;
  lat: number;
  lon: number;
  value: number;
  color?: string;
}

export interface GeoBubbleMapProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  points: GeoPoint[];
  format?: (v: number) => string;
  unitLabel?: string;
  markerLabel?: string;
  onSelect?: (label: string) => void;
  selected?: string | null;
  readouts?: Array<{ label: string; value: string }>;
  explanation?: ReactNode;
  surface?: "screen" | "paper";
  className?: string;
}

// ---------------------------------------------------------------------------
// The stylized basemap — coarse lon/lat outlines (recognizable, not exact)
// ---------------------------------------------------------------------------

type LL = [number, number]; // [lon, lat]

const LAND: Array<{ name: string; ring: LL[] }> = [
  {
    name: "North America",
    ring: [
      [-168, 66], [-160, 59], [-150, 60], [-140, 60], [-132, 55], [-125, 49], [-124, 42],
      [-121, 35], [-114, 29], [-106, 23], [-97, 16], [-90, 13], [-86, 11], [-83, 9],
      [-78, 8], [-83, 15], [-88, 16], [-91, 18], [-97, 21], [-97, 26], [-91, 29],
      [-84, 30], [-81, 25], [-80, 27], [-81, 32], [-76, 35], [-74, 40], [-70, 42],
      [-66, 45], [-60, 47], [-64, 52], [-78, 62], [-95, 68], [-115, 69], [-130, 70],
      [-155, 71],
    ],
  },
  {
    name: "South America",
    ring: [
      [-78, 8], [-77, 4], [-79, -2], [-75, -10], [-71, -16], [-70, -23], [-72, -35],
      [-75, -45], [-74, -52], [-68, -55], [-65, -55], [-63, -48], [-62, -40],
      [-56, -36], [-53, -33], [-58, -25], [-63, -22], [-65, -17], [-70, -15],
      [-76, -10], [-80, -4], [-80, 0],
    ],
  },
  {
    name: "Greenland",
    ring: [[-52, 60], [-44, 60], [-22, 70], [-20, 76], [-30, 83], [-45, 82], [-58, 75], [-60, 68]],
  },
  {
    name: "Eurasia",
    ring: [
      [-9, 43], [-9, 36], [0, 37], [5, 38], [10, 44], [14, 41], [19, 42], [24, 40],
      [28, 41], [33, 37], [36, 36], [35, 33], [34, 28], [38, 24], [40, 20], [43, 12],
      [48, 13], [53, 17], [59, 22], [58, 25], [51, 28], [48, 30], [57, 27], [62, 25],
      [66, 25], [72, 20], [75, 15], [77, 8], [80, 13], [83, 17], [87, 21], [92, 20],
      [96, 14], [99, 9], [102, 3], [105, 10], [109, 12], [106, 20], [110, 21],
      [117, 23], [121, 28], [122, 31], [119, 35], [122, 37], [121, 39], [124, 39],
      [128, 42], [131, 43], [135, 45], [138, 47], [141, 50], [137, 54], [135, 55],
      [141, 62], [155, 60], [160, 62], [170, 66], [178, 66], [170, 70], [150, 72],
      [130, 72], [110, 74], [90, 75], [70, 73], [60, 70], [50, 69], [40, 67],
      [30, 70], [25, 71], [18, 69], [12, 65], [5, 62], [5, 58], [8, 56], [8, 54],
      [3, 52], [0, 49], [-2, 48], [-4, 48], [-2, 44],
    ],
  },
  {
    name: "Africa",
    ring: [
      [-10, 31], [-6, 35], [3, 37], [10, 37], [20, 32], [25, 32], [32, 31], [33, 28],
      [36, 22], [39, 16], [43, 11], [48, 11], [51, 12], [45, 2], [41, -2], [39, -7],
      [36, -14], [35, -20], [32, -26], [27, -33], [20, -35], [18, -33], [15, -27],
      [12, -18], [13, -12], [9, -2], [9, 4], [6, 4], [4, 6], [-4, 5], [-8, 4],
      [-13, 8], [-17, 12], [-17, 15],
    ],
  },
  { name: "Madagascar", ring: [[44, -16], [47, -15], [50, -16], [50, -24], [47, -25], [44, -22]] },
  { name: "Sumatra", ring: [[95, 6], [103, -2], [106, -6], [101, -3], [95, 5]] },
  { name: "Java", ring: [[105, -7], [114, -8], [114, -6.5], [105, -6]] },
  { name: "Borneo", ring: [[109, 2], [117, 4], [119, -3], [111, -3], [109, 1]] },
  { name: "New Guinea", ring: [[131, -1], [141, -3], [150, -9], [141, -8], [134, -4]] },
  { name: "Philippines", ring: [[120, 18], [122, 14], [126, 7], [122, 10], [120, 14]] },
  {
    name: "Japan",
    ring: [[130, 31], [132, 34], [137, 35], [140, 36], [141, 40], [141, 43], [145, 44], [143, 42], [140, 38], [135, 33]],
  },
  { name: "United Kingdom", ring: [[-5, 50], [-3, 54], [-3, 58], [-5, 57], [-6, 55], [-5, 53], [-3, 51]] },
  { name: "Ireland", ring: [[-10, 52], [-6, 52], [-6, 55], [-10, 54]] },
  {
    name: "Australia",
    ring: [
      [114, -22], [114, -26], [115, -33], [118, -35], [124, -33], [129, -32], [132, -32],
      [135, -35], [137, -35], [140, -38], [146, -39], [150, -37], [153, -32], [153, -27],
      [151, -24], [148, -20], [146, -18], [143, -14], [142, -11], [139, -15], [137, -16],
      [135, -12], [131, -12], [128, -14], [125, -16], [122, -18], [118, -20],
    ],
  },
  { name: "Tasmania", ring: [[145, -41], [148, -41], [147, -43], [145, -42]] },
  { name: "New Zealand", ring: [[173, -35], [175, -37], [178, -38], [175, -40], [173, -40], [172, -37]] },
  { name: "New Zealand (south)", ring: [[167, -44], [171, -42], [174, -41], [171, -43], [168, -46], [166, -46]] },
];

// ---------------------------------------------------------------------------
// Projection
// ---------------------------------------------------------------------------

const VW = 720;
const LAT_TOP = 84;
const LAT_BOTTOM = -60;

/** equirectangular: x ∝ lon, y ∝ (90 − lat); viewBox cropped to habit bands */
function project(lon: number, lat: number): { x: number; y: number } {
  const x = ((lon + 180) / 360) * VW;
  const y = (90 - lat) * 2;
  return { x, y };
}

function ringToPath(ring: LL[]): string {
  return ring.map((ll, i) => {
    const p = project(ll[0], ll[1]);
    return `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  }).join(" ") + " Z";
}

// crop window: y from (90-84)*2=12 to (90+60)*2=300 → height 288
const VIEW = { x: 0, y: 8, w: VW, h: 302 };

// ---------------------------------------------------------------------------
// The component
// ---------------------------------------------------------------------------

export function GeoBubbleMap({
  title,
  subtitle,
  eyebrow = "Analytics",
  points,
  format = fmtTick,
  unitLabel,
  markerLabel = "value",
  onSelect,
  selected,
  readouts,
  explanation,
  surface,
  className,
}: GeoBubbleMapProps) {
  const mode = useGkSurface();
  const eff = surface ?? mode;
  const ramp = seriesFor(eff);
  const [hover, setHover] = useState<string | null>(null);

  const vmax = Math.max(...points.map((p) => p.value), 1);
  const rMax = 24;
  const rOf = (v: number) => Math.sqrt(v / vmax) * rMax;

  const landPaths = useMemo(() => LAND.map((l) => ({ name: l.name, d: ringToPath(l.ring) })), []);
  const total = points.reduce((s, p) => s + p.value, 0);

  // graticule lines within the crop window
  const lons = [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150];
  const lats = [60, 30, 0, -30];

  const hovered = hover !== null ? points.find((p) => p.label === hover) : null;
  const hoverScreen = hovered ? project(hovered.lon, hovered.lat) : null;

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
              { label: markerLabel, value: `${format(total)}${unitLabel ? ` ${unitLabel}` : ""}` },
              { label: "locations", value: String(points.length) },
              { label: "largest", value: points.length ? `${[...points].sort((a, b) => b.value - a.value)[0].label}` : "—" },
              { label: "projection", value: "equirectangular" },
            ]
          }
        />
      }
      explanation={
        explanation ?? (
          <>
            Bubble area is proportional to {markerLabel} (r = √(v/v<sub>max</sub>)·r<sub>max</sub>) on a plain
            equirectangular grid (30° graticule, dashed equator). The basemap is a simplified stylized
            outline — recognizable shapes, not survey accuracy; the data points carry real coordinates.
          </>
        )
      }
    >
      {points.length === 0 ? (
        <div className="grid place-items-center rounded-xl border border-dashed border-border-subtle py-14 text-sm text-ink-3">
          No located data to map
        </div>
      ) : (
        <div className="relative">
          <svg
            viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
            className="h-auto w-full"
            role="img"
            aria-label={`${title}: world bubble map, ${points.map((p) => `${p.label} ${format(p.value)}`).join("; ")}`}
          >
            {/* graticule */}
            {lons.map((lon) => {
              const x = project(lon, 0).x;
              return (
                <line key={`lon${lon}`} x1={x} x2={x} y1={VIEW.y} y2={VIEW.y + VIEW.h} className="stroke-current" strokeOpacity={0.08} strokeWidth={0.7} />
              );
            })}
            {lats.map((lat) => {
              const y = project(0, lat).y;
              return (
                <line
                  key={`lat${lat}`}
                  x1={0}
                  x2={VW}
                  y1={y}
                  y2={y}
                  className="stroke-current"
                  strokeOpacity={lat === 0 ? 0.2 : 0.08}
                  strokeWidth={lat === 0 ? 0.9 : 0.7}
                  strokeDasharray={lat === 0 ? "5 4" : undefined}
                />
              );
            })}
            {/* stylized land */}
            {landPaths.map((l) => (
              <path
                key={l.name}
                d={l.d}
                fill="currentColor"
                fillOpacity={0.075}
                stroke="currentColor"
                strokeOpacity={0.3}
                strokeWidth={0.8}
                strokeLinejoin="round"
              />
            ))}
            {/* bubbles */}
            {points.map((p, i) => {
              const c = project(p.lon, p.lat);
              const r = rOf(p.value);
              const color = p.color ?? ramp[i % ramp.length];
              const isHover = hover === p.label;
              const isSel = selected === p.label;
              const dim = hover !== null && !isHover;
              return (
                <g
                  key={p.label}
                  opacity={dim ? 0.4 : 1}
                  style={{ transition: "opacity 0.2s ease" }}
                  onMouseEnter={() => setHover(p.label)}
                  onMouseLeave={() => setHover(null)}
                  onClick={onSelect ? () => onSelect(p.label) : undefined}
                  className={onSelect ? "cursor-pointer" : undefined}
                  role={onSelect ? "button" : undefined}
                  aria-label={`${p.label}: ${format(p.value)} ${markerLabel}`}
                >
                  <circle cx={c.x} cy={c.y} r={r} fill={color} fillOpacity={0.16} />
                  <circle cx={c.x} cy={c.y} r={r} fill={color} fillOpacity={0.42} stroke={color} strokeWidth={isHover ? 1.8 : 1.1} />
                  <circle cx={c.x} cy={c.y} r={Math.min(r, 3.2)} fill={color} />
                  {(isHover || isSel) && (
                    <circle cx={c.x} cy={c.y} r={r + 5} fill="none" stroke={color} strokeWidth={1} strokeOpacity={0.6} strokeDasharray="2 3" />
                  )}
                  <text
                    x={c.x}
                    y={c.y - r - 5}
                    textAnchor="middle"
                    className="fill-current text-[10px] font-semibold"
                    opacity={isHover || isSel ? 0.95 : 0}
                    style={{ transition: "opacity 0.2s ease" }}
                  >
                    {p.label}
                  </text>
                </g>
              );
            })}
            {/* size legend */}
            <g transform={`translate(${VW - 108}, ${VIEW.y + VIEW.h - 20})`} opacity={0.8}>
              {[1, 0.5, 0.15].map((f, i) => {
                const r = rOf(vmax * f);
                return (
                  <g key={i}>
                    <circle cx={18 + i * 34} cy={-r / 1.6} r={r / 1.6} fill="currentColor" fillOpacity={0.12} stroke="currentColor" strokeOpacity={0.4} strokeWidth={0.8} />
                    <text x={18 + i * 34} y={4} textAnchor="middle" className="fill-current font-mono text-[7.5px] tabular" opacity={0.7}>
                      {format(vmax * f)}
                    </text>
                  </g>
                );
              })}
              <text x={-6} y={-20} textAnchor="end" className="fill-current text-[8px]" opacity={0.6}>
                {markerLabel}
              </text>
            </g>
          </svg>
          {/* hover tooltip */}
          {hovered && hoverScreen && (
            <div
              className="pointer-events-none absolute z-10 -translate-x-1/2 rounded-xl border border-white/12 bg-black/70 px-3.5 py-2 font-mono text-[11px] leading-relaxed text-slate-100 shadow-e2 backdrop-blur-md"
              style={{
                left: `${(hoverScreen.x / VW) * 100}%`,
                top: `${((hoverScreen.y - VIEW.y) / VIEW.h) * 100}%`,
                transform: "translate(-50%, calc(-100% - 10px))",
              }}
            >
              <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-violet-200">{hovered.label}</div>
              {hovered.sub && <div className="text-[10px] text-slate-400">{hovered.sub}</div>}
              <div className="tabular text-white">
                {format(hovered.value)} {markerLabel}
              </div>
              {vmax > 0 && (
                <div className="tabular text-slate-300">{((hovered.value / total) * 100).toFixed(1)}% of mapped total</div>
              )}
            </div>
          )}
        </div>
      )}
    </GkFrame>
  );
}
