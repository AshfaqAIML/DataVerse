"use client";

/**
 * graphkit/radial.tsx — the angular instruments:
 * RadarChart (multi-series skill polygons) and PolarChart (r(θ) curves).
 *
 * Both draw their own polar geometry on a shared midnight screen. Radar
 * vertices glow and sweep in; polar curves are sampled machine-evaluated
 * parametric functions with a hover probe reporting θ and r.
 */

import { useMemo, useState, type PointerEvent as ReactPointerEvent } from "react";
import { GkFrame, GkLegend, GkReadouts, GkTip, GlowDot, useGkSurface } from "./frame";
import { fmt, seriesFor, type GkSurfaceMode } from "./tokens";

// ---------------------------------------------------------------------------
// 9 · RadarChart
// ---------------------------------------------------------------------------

export interface RadarSeries {
  name: string;
  /** one value per axis, 0…1 */
  values: number[];
  color?: string;
}

export function RadarChart({
  axes,
  series,
  title = "Radar chart",
  subtitle,
  eyebrow = "Analytics",
  maxValue = 1,
  surface,
}: {
  axes: string[];
  series: RadarSeries[];
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  maxValue?: number;
  surface?: GkSurfaceMode;
}) {
  const mode = useGkSurface();
  const ramp = seriesFor(mode);
  const screen = mode === "screen";
  const [hidden, setHidden] = useState<Set<number>>(new Set());
  const [hover, setHover] = useState<{ s: number; a: number } | null>(null);

  const colored = series.map((s, i) => ({ ...s, color: s.color ?? ramp[i % ramp.length] }));
  const visible = colored.filter((_, i) => !hidden.has(i));

  const W = 680;
  const H = 540;
  const cx = W / 2;
  const cy = H / 2 + 6;
  const R = 186;
  const n = axes.length;
  const angleOf = (i: number) => (i / n) * Math.PI * 2 - Math.PI / 2;
  const ptOf = (i: number, v: number) => ({
    x: cx + Math.cos(angleOf(i)) * (v / maxValue) * R,
    y: cy + Math.sin(angleOf(i)) * (v / maxValue) * R,
  });

  const ringFracs = [0.2, 0.4, 0.6, 0.8, 1];
  const ink = screen ? "#9AA3B5" : "currentColor";

  const polyPath = (values: number[]) =>
    values.map((v, i) => `${i ? "L" : "M"} ${ptOf(i, v).x.toFixed(1)} ${ptOf(i, v).y.toFixed(1)}`).join(" ") + " Z";

  const avg = (s: RadarSeries) => (s.values.reduce((a, b) => a + b, 0) / s.values.length) * maxValue;

  return (
    <GkFrame
      title={title}
      subtitle={subtitle}
      eyebrow={eyebrow}
      surface={surface}
      legend={
        <GkLegend
          items={colored.map((s) => ({ color: s.color ?? "#8189DF", label: s.name, shape: "dot", value: `x̄ ${fmt(avg(s), 2)}` }))}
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
        hover ? (
          <GkReadouts
            items={[
              { label: "series", value: colored[hover.s].name },
              { label: "axis", value: axes[hover.a] },
              { label: "score", value: fmt(colored[hover.s].values[hover.a], 2), color: colored[hover.s].color },
            ]}
            cols={3}
          />
        ) : undefined
      }
    >
      <div className="gk-scroll relative">
        {/* UX-06: role="group" (not "img") — the series vertices are
            keyboard-focusable GlowDots and must stay in the a11y tree. */}
        <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`${title}: ${axes.join(", ")}`} style={{ width: "100%", height: "auto", display: "block" }}>
          {/* rings + spokes */}
          {ringFracs.map((f) => (
            <circle key={f} cx={cx} cy={cy} r={R * f} fill="none" stroke={ink} strokeWidth={f === 1 ? 1 : 0.5} opacity={f === 1 ? 0.35 : 0.16} />
          ))}
          {axes.map((_, i) => {
            const p = ptOf(i, maxValue);
            return <line key={i} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke={ink} strokeWidth={0.6} opacity={0.22} />;
          })}
          {/* ring value labels */}
          {ringFracs.map((f) => (
            <text key={`v${f}`} x={cx + 4} y={cy - R * f + 3} className="fill-current font-mono text-[8.5px]" style={{ fill: ink, opacity: 0.8 }}>
              {fmt(f * maxValue, 1)}
            </text>
          ))}
          {/* axis labels */}
          {axes.map((a, i) => {
            const p = ptOf(i, maxValue);
            const lx = cx + (p.x - cx) * 1.16;
            const ly = cy + (p.y - cy) * 1.16;
            return (
              <text
                key={a}
                x={lx}
                y={ly + 3}
                textAnchor={Math.abs(lx - cx) < 20 ? "middle" : lx > cx ? "start" : "end"}
                className="fill-current text-[10.5px] font-semibold"
                style={{ fill: ink, opacity: 0.85 }}
              >
                {a}
              </text>
            );
          })}
          {/* series polygons */}
          {visible.map((s) => {
            const si = colored.indexOf(s);
            return (
              <g key={s.name} className="gk-sweep" style={{ animationDelay: `${si * 0.14}s`, opacity: hover && hover.s !== si ? 0.35 : 1 }}>
                <path d={polyPath(s.values)} fill={s.color} opacity={screen ? 0.18 : 0.15} />
                <path d={polyPath(s.values)} fill="none" stroke={s.color} strokeWidth={2.2} strokeLinejoin="round" />
                <path d={polyPath(s.values)} fill="none" stroke={s.color} strokeWidth={6} strokeLinejoin="round" opacity={0.14} />
                {s.values.map((v, ai) => {
                  const p = ptOf(ai, v);
                  return (
                    <GlowDot
                      key={ai}
                      cx={p.x}
                      cy={p.y}
                      color={s.color ?? "#8189DF"}
                      r={4}
                      delay={0.3 + si * 0.14 + ai * 0.04}
                      active={hover?.s === si && hover?.a === ai}
                      label={`${s.name} · ${axes[ai]}: ${fmt(v, 2)}`}
                      focusable
                      onClick={() => setHover(hover?.s === si && hover?.a === ai ? null : { s: si, a: ai })}
                    />
                  );
                })}
              </g>
            );
          })}
        </svg>
        {hover && (
          <GkTip px={ptOf(hover.a, colored[hover.s].values[hover.a]).x} py={ptOf(hover.a, colored[hover.s].values[hover.a]).y} W={W} H={H}>
            <span className="text-slate-300">{colored[hover.s].name}</span>
            <div>
              {axes[hover.a]}: <span className="text-white">{fmt(colored[hover.s].values[hover.a], 2)}</span>
            </div>
          </GkTip>
        )}
      </div>
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 10 · PolarChart — r(θ) curves on a drafting polar grid
// ---------------------------------------------------------------------------

export type PolarFamily = "rose" | "cardioid" | "spiral" | "limacon";

const POLAR_META: Record<PolarFamily, { label: string; r: (theta: number, a: number, b: number) => number; turns: number; params: [string, string] }> = {
  rose: { label: "rose  r = a·cos(kθ)", r: (t, a, b) => a * Math.cos(b * t), turns: 1, params: ["petals k", "size a"] },
  cardioid: { label: "cardioid  r = a(1 + cos θ)", r: (t, a) => a * (1 + Math.cos(t)), turns: 1, params: ["size a", "—"] },
  spiral: { label: "Archimedean  r = aθ", r: (t, a) => a * t, turns: 2, params: ["tightness a", "—"] },
  limacon: { label: "limaçon  r = a + b·cos θ", r: (t, a, b) => a + b * Math.cos(t), turns: 1, params: ["offset a", "amplitude b"] },
};

export function PolarChart({
  title = "Polar chart",
  subtitle = "Drag the parameter sliders — the curve is machine-sampled from the polar equation; hover probes θ and r.",
  eyebrow = "Mathematics",
  family: initialFamily = "rose",
  surface,
}: {
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  family?: PolarFamily;
  surface?: GkSurfaceMode;
}) {
  const mode = useGkSurface();
  const ramp = seriesFor(mode);
  const screen = mode === "screen";
  const ink = screen ? "#9AA3B5" : "currentColor";
  const [family, setFamily] = useState<PolarFamily>(initialFamily);
  const [a, setA] = useState(0.85);
  const [b, setB] = useState(4);
  const [hover, setHover] = useState<{ t: number; r: number } | null>(null);

  const meta = POLAR_META[family];
  const W = 680;
  const H = 560;
  const cx = W / 2;
  const cy = H / 2 + 8;

  const { pts, rMax } = useMemo(() => {
    const N = 900;
    const totalTurns = meta.turns;
    const out: Array<{ t: number; r: number }> = [];
    let rmax = 0;
    for (let i = 0; i <= N; i++) {
      const t = (i / N) * Math.PI * 2 * totalTurns;
      const r = family === "spiral" ? a * 8 * (t / (Math.PI * 2 * totalTurns)) : meta.r(t, family === "limacon" ? a * 2 : a * 0.42, family === "rose" ? b : b * 0.42);
      out.push({ t, r });
      rmax = Math.max(rmax, Math.abs(r));
    }
    return { pts: out, rMax: rmax || 1 };
  }, [family, a, b, meta]);

  const R = 200;
  const scale = R / rMax;
  const ptOf = (t: number, r: number) => ({ x: cx + Math.cos(t) * r * scale, y: cy - Math.sin(t) * r * scale });

  const path = pts.map((p, i) => `${i ? "L" : "M"} ${ptOf(p.t, p.r).x.toFixed(1)} ${ptOf(p.t, p.r).y.toFixed(1)}`).join(" ");

  const onPointer = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (e.type === "pointerleave") {
      setHover(null);
      return;
    }
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W - cx;
    const py = cy - ((e.clientY - rect.top) / rect.height) * H;
    // θ measured counter-clockwise from the +x axis
    let theta = Math.atan2(py, px);
    if (theta < 0) theta += Math.PI * 2;
    // nearest sampled point by angle (mod 2π)
    let best = pts[0];
    let bd = Infinity;
    for (const p of pts) {
      let d = Math.abs(p.t - theta) % (Math.PI * 2);
      if (d > Math.PI) d = Math.PI * 2 - d;
      if (d < bd) {
        bd = d;
        best = p;
      }
    }
    setHover({ t: theta, r: best.r });
  };

  return (
    <GkFrame
      title={title}
      subtitle={subtitle}
      eyebrow={eyebrow}
      surface={surface}
      toolbar={
        <div className="flex items-center gap-1 rounded-lg bg-surface-inset p-0.5" role="group" aria-label="Polar family">
          {(Object.keys(POLAR_META) as PolarFamily[]).map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={family === f}
              onClick={() => setFamily(f)}
              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${family === f ? "bg-surface text-ink shadow-e1" : "text-ink-3 hover:text-ink"}`}
            >
              {f}
            </button>
          ))}
        </div>
      }
      readouts={
        hover ? (
          <GkReadouts
            items={[
              { label: "θ", value: `${fmt((hover.t * 180) / Math.PI, 1)}°` },
              { label: "r(θ)", value: fmt(hover.r, 3) },
              { label: "max r", value: fmt(rMax, 3) },
            ]}
            cols={3}
          />
        ) : (
          <GkReadouts
            items={[
              { label: "curve", value: POLAR_META[family].label.split("  ")[0] },
              { label: "max r", value: fmt(rMax, 3) },
              { label: "sweep", value: `${meta.turns * 360}°` },
            ]}
            cols={3}
          />
        )
      }
    >
      <div className="mb-3 grid gap-2 sm:grid-cols-2">
        <label className="flex items-center gap-3 text-xs font-medium text-ink-2">
          <span className="w-24 shrink-0 text-ink-3">{meta.params[0]}</span>
          <input
            type="range"
            min={family === "rose" ? 1 : 0.2}
            max={family === "rose" ? 9 : family === "spiral" ? 2 : 1.6}
            step={family === "rose" ? 1 : 0.02}
            value={family === "rose" ? b : a}
            aria-label={meta.params[0]}
            onChange={(e) => (family === "rose" ? setB(Number(e.target.value)) : setA(Number(e.target.value)))}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-surface-inset accent-viz-2"
          />
          <span className="w-12 shrink-0 text-right font-mono text-xs tabular text-ink">{fmt(family === "rose" ? b : a, 2)}</span>
        </label>
        {family !== "cardioid" && family !== "spiral" && (
          <label className="flex items-center gap-3 text-xs font-medium text-ink-2">
            <span className="w-24 shrink-0 text-ink-3">{meta.params[1]}</span>
            <input
              type="range"
              min={0.1}
              max={1.6}
              step={0.02}
              value={a}
              aria-label={meta.params[1]}
              onChange={(e) => setA(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-surface-inset accent-viz-2"
            />
            <span className="w-12 shrink-0 text-right font-mono text-xs tabular text-ink">{fmt(a, 2)}</span>
          </label>
        )}
      </div>
      <div className="gk-scroll gk-screen relative">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${POLAR_META[family].label}, parameter a ${fmt(a, 2)}`} style={{ width: "100%", height: "auto", display: "block" }} onPointerMove={onPointer} onPointerLeave={onPointer}>
          {/* ambient glows */}
          <defs>
            <radialGradient id="gk-polar-glow" cx="30%" cy="18%" r="55%">
              <stop offset="0%" stopColor="#8189DF" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#8189DF" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width={W} height={H} fill="url(#gk-polar-glow)" />
          {/* rings */}
          {[0.25, 0.5, 0.75, 1].map((f) => (
            <circle key={f} cx={cx} cy={cy} r={R * f} fill="none" stroke={ink} strokeWidth={f === 1 ? 1 : 0.5} opacity={f === 1 ? 0.4 : 0.18} />
          ))}
          {/* spokes every 30° */}
          {Array.from({ length: 12 }, (_, i) => i * 30).map((deg) => {
            const t = (deg * Math.PI) / 180;
            return (
              <g key={deg}>
                <line x1={cx} y1={cy} x2={cx + Math.cos(t) * R} y2={cy - Math.sin(t) * R} stroke={ink} strokeWidth={0.5} opacity={0.18} />
                <text x={cx + Math.cos(t) * (R + 16)} y={cy - Math.sin(t) * (R + 16) + 3} textAnchor="middle" className="fill-current font-mono text-[8.5px]" style={{ fill: ink, opacity: 0.6 }}>
                  {deg}°
                </text>
              </g>
            );
          })}
          {/* the curve, drawn + glowing */}
          <path d={path} fill="none" stroke={ramp[0]} strokeWidth={6} opacity={0.16} strokeLinecap="round" />
          <path d={path} fill="none" stroke={ramp[0]} strokeWidth={2.2} strokeLinecap="round" pathLength={1} className="gk-draw" />
          {/* hover probe */}
          {hover && (
            <>
              <line x1={cx} y1={cy} x2={ptOf(hover.t, rMax).x} y2={ptOf(hover.t, rMax).y} stroke={ramp[2]} strokeWidth={1} strokeDasharray="4 4" opacity={0.7} />
              <GlowDot cx={ptOf(hover.t, hover.r).x} cy={ptOf(hover.t, hover.r).y} color={ramp[2]} r={4.5} active />
              <circle cx={cx} cy={cy} r={2.5} fill={ink} opacity={0.8} />
            </>
          )}
          {!hover && <circle cx={cx} cy={cy} r={2.5} fill={ink} opacity={0.8} />}
        </svg>
        {hover && (
          <GkTip px={ptOf(hover.t, hover.r).x} py={ptOf(hover.t, hover.r).y} W={W} H={H}>
            <div>
              θ = <span className="text-white">{fmt((hover.t * 180) / Math.PI, 1)}°</span>
            </div>
            <div>
              r = <span className="text-white">{fmt(hover.r, 3)}</span>
            </div>
          </GkTip>
        )}
      </div>
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// demo data
// ---------------------------------------------------------------------------

/** Two simulated learner skill profiles (fixed arrays, honestly labelled). */
export function demoSkillRadar(): { axes: string[]; series: RadarSeries[] } {
  return {
    axes: ["Python", "SQL", "Statistics", "Machine Learning", "Visualization", "Communication"],
    series: [
      { name: "analyst track", values: [0.78, 0.86, 0.74, 0.42, 0.88, 0.7] },
      { name: "ML track", values: [0.9, 0.62, 0.83, 0.81, 0.58, 0.6] },
    ],
  };
}
