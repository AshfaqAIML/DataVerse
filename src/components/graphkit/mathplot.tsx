"use client";

/**
 * graphkit/mathplot.tsx — the mathematics instruments:
 * FunctionPlot (live multi-curve grapher with parameters + zoom)
 * VectorDiagram (draggable vectors with sum, dot product, angle).
 *
 * Every curve is machine-evaluated; every readout is computed from the
 * current vector state. Domain exploration is unlimited via wheel zoom.
 */

import { useCallback, useMemo, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import {
  AnimatedLine,
  CrosshairX,
  GkFrame,
  GkPlot,
  GkReadouts,
  GkTip,
  GlowDot,
  paddedExtent,
  useGkSurface,
  type GkMap,
} from "./frame";
import { fmt, type GkSurfaceMode } from "./tokens";

// ---------------------------------------------------------------------------
// 12 · FunctionPlot
// ---------------------------------------------------------------------------

export interface FunctionDef {
  name: string;
  /** expression in x with parameters a and b */
  f: (x: number, a: number, b: number) => number;
  color?: string;
  dashed?: boolean;
  /** LaTeX-ish label for the legend */
  expr: (a: number, b: number) => string;
}

export function FunctionPlot({
  functions,
  title = "Function plot",
  subtitle,
  eyebrow = "Mathematics",
  params,
  onParamA,
  onParamB,
  xLabel = "x",
  yLabel = "f(x)",
  aspect = 1.5,
  surface,
}: {
  functions: FunctionDef[];
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  /** live parameters a, b handed to every f(x, a, b) */
  params?: { a: number; b: number };
  onParamA?: (v: number) => void;
  onParamB?: (v: number) => void;
  xLabel?: string;
  yLabel?: string;
  aspect?: number;
  surface?: GkSurfaceMode;
}) {
  const mode = useGkSurface();
  const [zoomDomain, setZoomDomain] = useState<[number, number] | null>(null);
  const [hover, setHover] = useState<{ px: number; x: number } | null>(null);
  const a = params?.a ?? 1;
  const b = params?.b ?? 1;

  const xLim: [number, number] = [-8, 8];
  const active = zoomDomain ?? xLim;

  // sample each function across the visible domain (skips discontinuities)
  const curves = useMemo(
    () =>
      functions.map((fd) => {
        const segments: Array<Array<{ x: number; y: number }>> = [];
        const N = 640;
        let cur: Array<{ x: number; y: number }> = [];
        let prev: number | null = null;
        const [x0, x1] = active;
        for (let i = 0; i <= N; i++) {
          const x = x0 + ((x1 - x0) * i) / N;
          let y: number;
          try {
            y = fd.f(x, a, b);
          } catch {
            y = NaN;
          }
          const ok = Number.isFinite(y);
          const jump = prev !== null && Math.abs(y - prev) > 40;
          if (ok && !jump) cur.push({ x, y });
          else if (cur.length > 1) {
            segments.push(cur);
            cur = [];
          } else cur = [];
          prev = ok ? y : null;
        }
        if (cur.length > 1) segments.push(cur);
        return { fd, segments };
      }),
    [functions, a, b, active],
  );

  const yLim = useMemo(() => {
    const ys = curves.flatMap((c) => c.segments.flat().map((p) => p.y));
    if (!ys.length) return [-3, 3] as [number, number];
    const [lo, hi] = paddedExtent(ys.filter((v) => Math.abs(v) < 1e4));
    return [Math.max(lo, -60), Math.min(hi, 60)] as [number, number];
  }, [curves]);

  const trace = useMemo(() => {
    if (!hover) return null;
    // nearest sampled point across all curves
    let best: { x: number; y: number; name: string; color?: string } | null = null;
    let bd = Infinity;
    for (const c of curves) {
      for (const seg of c.segments) {
        for (const p of seg) {
          const d = Math.abs(p.x - hover.x);
          if (d < bd) {
            bd = d;
            best = { x: p.x, y: p.y, name: c.fd.name, color: c.fd.color };
          }
        }
      }
    }
    return best && bd < (active[1] - active[0]) * 0.02 ? best : null;
  }, [hover, curves, active]);

  const onPointer = useCallback((e: ReactPointerEvent<SVGSVGElement>, m: GkMap) => {
    if (e.type === "pointerleave") {
      setHover(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * m.W;
    setHover({ px, x: m.fromX(px) });
  }, []);

  const legendNode: ReactNode = (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
      {curves.map(({ fd }) => (
        <span key={fd.name} className="inline-flex items-center gap-2 font-mono text-[11.5px] text-ink-2">
          <span
            className="inline-block h-0.5 w-4 rounded-full"
            style={{ background: fd.color ?? (mode === "screen" ? "#8189DF" : "var(--dv-viz-1)"), opacity: fd.dashed ? 0.6 : 1 }}
          />
          <span className="text-ink">{fd.name}</span>
          <span className="text-ink-3">= {fd.expr(a, b)}</span>
        </span>
      ))}
    </div>
  );

  return (
    <GkFrame
      title={title}
      subtitle={subtitle}
      eyebrow={eyebrow}
      surface={surface}
      legend={legendNode}
      readouts={
        trace ? (
          <GkReadouts
            items={[
              { label: "x", value: fmt(trace.x, 3) },
              { label: `${trace.name}`, value: fmt(trace.y, 4) },
            ]}
            cols={2}
          />
        ) : (
          <GkReadouts
            items={[
              { label: "window", value: `[${fmt(active[0], 1)}, ${fmt(active[1], 1)}]` },
              { label: "parameters", value: `a = ${fmt(a, 2)}, b = ${fmt(b, 2)}` },
            ]}
            cols={2}
          />
        )
      }
    >
      {(onParamA || onParamB) && (
        <div className="mb-3 grid gap-2 sm:grid-cols-2">
          {onParamA && (
            <label className="flex items-center gap-3 text-xs font-medium text-ink-2">
              <span className="w-28 shrink-0 text-ink-3">
                <span className="mr-1 font-mono text-ink">a</span> parameter
              </span>
              <input
                type="range"
                min={-3}
                max={3}
                step={0.1}
                value={a}
                aria-label="Parameter a"
                onChange={(e) => onParamA(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-surface-inset accent-viz-2"
              />
              <span className="w-12 shrink-0 text-right font-mono text-xs tabular text-ink">{fmt(a, 1)}</span>
            </label>
          )}
          {onParamB && (
            <label className="flex items-center gap-3 text-xs font-medium text-ink-2">
              <span className="w-28 shrink-0 text-ink-3">
                <span className="mr-1 font-mono text-ink">b</span> parameter
              </span>
              <input
                type="range"
                min={-3}
                max={3}
                step={0.1}
                value={b}
                aria-label="Parameter b"
                onChange={(e) => onParamB(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-surface-inset accent-viz-2"
              />
              <span className="w-12 shrink-0 text-right font-mono text-xs tabular text-ink">{fmt(b, 1)}</span>
            </label>
          )}
        </div>
      )}
      <GkPlot
        xMin={xLim[0]}
        xMax={xLim[1]}
        yMin={yLim[0]}
        yMax={yLim[1]}
        xLabel={xLabel}
        yLabel={yLabel}
        aspect={aspect}
        grid="fine"
        ariaLabel={`${title}: ${functions.map((f) => f.name).join(", ")} over [${fmt(active[0], 1)}, ${fmt(active[1], 1)}]`}
        onPointer={onPointer}
        zoom={{ limits: [-40, 40], initial: xLim, onDomain: setZoomDomain }}
        overlay={(m) =>
          trace ? (
            <GkTip px={m.toX(trace.x)} py={m.toY(trace.y)} W={m.W} H={m.H}>
              <span className="text-slate-400">{trace.name}</span>
              <div>
                f({fmt(trace.x, 3)}) = <span className="text-white">{fmt(trace.y, 4)}</span>
              </div>
            </GkTip>
          ) : null
        }
      >
        {(m) => (
          <>
            {curves.map(({ fd, segments }, ci) => {
              const color = fd.color ?? (mode === "screen" ? ["#8189DF", "#6FAEEA", "#A98BDF", "#57BDCE"][ci % 4] : ["var(--dv-viz-1)", "var(--dv-viz-7)", "var(--dv-viz-2)", "var(--dv-viz-5)"][ci % 4]);
              return segments.map((seg, si) => (
                <AnimatedLine
                  key={`${fd.name}-${si}-${a}-${b}`}
                  d={seg.map((p, i) => `${i ? "L" : "M"} ${m.toX(p.x).toFixed(2)} ${m.toY(p.y).toFixed(2)}`).join(" ")}
                  color={color}
                  width={2.2}
                  delay={ci * 0.12}
                  dash={fd.dashed ? "6 5" : undefined}
                />
              ));
            })}
            {trace && (
              <>
                <CrosshairX m={m} x={trace.x} color={mode === "screen" ? "#A98BDF" : "var(--dv-viz-2)"} />
                <GlowDot cx={m.toX(trace.x)} cy={m.toY(trace.y)} color={trace.color ?? "#A98BDF"} active />
              </>
            )}
          </>
        )}
      </GkPlot>
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 13 · VectorDiagram — draggable a, b with sum, dot, angle
// ---------------------------------------------------------------------------

export function VectorDiagram({
  title = "Vector diagram",
  subtitle,
  eyebrow = "Mathematics",
  surface,
}: {
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  surface?: GkSurfaceMode;
}) {
  const mode = useGkSurface();
  const screen = mode === "screen";
  const C = {
    a: screen ? "#8189DF" : "var(--dv-viz-1)",
    b: screen ? "#57BDCE" : "var(--dv-viz-5)",
    sum: screen ? "#A98BDF" : "var(--dv-viz-2)",
  };
  const [va, setVa] = useState({ x: 3, y: 2 });
  const [vb, setVb] = useState({ x: -1, y: 3 });
  const [dragging, setDragging] = useState<"a" | "b" | null>(null);

  const lim: [number, number] = [-6, 6];

  const dot = va.x * vb.x + va.y * vb.y;
  const magA = Math.hypot(va.x, va.y);
  const magB = Math.hypot(vb.x, vb.y);
  const angle = magA > 0 && magB > 0 ? (Math.acos(Math.max(-1, Math.min(1, dot / (magA * magB)))) * 180) / Math.PI : 0;
  const sum = { x: va.x + vb.x, y: va.y + vb.y };

  const toPix = (m: GkMap, p: { x: number; y: number }) => ({ x: m.toX(p.x), y: m.toY(p.y) });

  const arrow = (m: GkMap, from: { x: number; y: number }, to: { x: number; y: number }, color: string, width: number, dashed?: boolean) => {
    const p0 = toPix(m, from);
    const p1 = toPix(m, to);
    const dx = p1.x - p0.x;
    const dy = p1.y - p0.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const head = 11;
    const shaft = Math.max(len - head, 0);
    const ex = p0.x + ux * shaft;
    const ey = p0.y + uy * shaft;
    const wing = 5.2;
    return (
      <g>
        <line x1={p0.x} y1={p0.y} x2={ex} y2={ey} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed ? "5 4" : undefined} opacity={0.95} />
        <polygon
          points={`${p1.x},${p1.y} ${ex - uy * wing},${ey + ux * wing} ${ex + uy * wing},${ey - ux * wing}`}
          fill={color}
          opacity={0.95}
        />
      </g>
    );
  };

  // drag machinery: pointer → data coords, clamped
  const dragFromEvent = (e: ReactPointerEvent<SVGSVGElement>, m: GkMap) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * m.W;
    const py = ((e.clientY - rect.top) / rect.height) * m.H;
    return {
      x: Math.max(-5.5, Math.min(5.5, m.fromX(px))),
      y: Math.max(-5.5, Math.min(5.5, m.fromY(py))),
    };
  };

  // angle arc between the two vectors
  const angleArc = (m: GkMap) => {
    const r = 34;
    const aAng = Math.atan2(-va.y, va.x);
    const bAng = Math.atan2(-vb.y, vb.x);
    let sweep = bAng - aAng;
    while (sweep < -Math.PI) sweep += Math.PI * 2;
    while (sweep > Math.PI) sweep -= Math.PI * 2;
    const pA = { x: m.toX(0) + r * Math.cos(aAng), y: m.toY(0) + r * Math.sin(aAng) };
    const pB = { x: m.toX(0) + r * Math.cos(bAng), y: m.toY(0) + r * Math.sin(bAng) };
    const large = 0;
    const sweepFlag = sweep > 0 ? 0 : 1;
    const midAng = aAng + sweep / 2;
    return (
      <g>
        <path
          d={`M ${pA.x.toFixed(1)} ${pA.y.toFixed(1)} A ${r} ${r} 0 ${large} ${sweepFlag} ${pB.x.toFixed(1)} ${pB.y.toFixed(1)}`}
          fill="none"
          stroke={C.sum}
          strokeWidth={1.4}
          strokeDasharray="3 3"
          opacity={0.85}
        />
        <text
          x={m.toX(0) + (r + 16) * Math.cos(midAng)}
          y={m.toY(0) + (r + 16) * Math.sin(midAng) + 3}
          textAnchor="middle"
          className="fill-current font-mono text-[10px]"
          style={{ fill: C.sum }}
        >
          {fmt(angle, 1)}°
        </text>
      </g>
    );
  };

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "Drag either arrowhead — sum, dot product and the angle recompute live."}
      eyebrow={eyebrow}
      surface={surface}
      readouts={
        <GkReadouts
          items={[
            { label: "|a|", value: fmt(magA, 2), color: C.a },
            { label: "|b|", value: fmt(magB, 2), color: C.b },
            { label: "a · b", value: fmt(dot, 2), color: C.sum },
            { label: "∠(a, b)", value: `${fmt(angle, 1)}°` },
            { label: "a + b", value: `(${fmt(sum.x, 1)}, ${fmt(sum.y, 1)})` },
          ]}
          cols={5}
        />
      }
    >
      <GkPlot
        xMin={lim[0]}
        xMax={lim[1]}
        yMin={lim[0]}
        yMax={lim[1]}
        xLabel="x"
        yLabel="y"
        aspect={1.15}
        grid="fine"
        ariaLabel={`Vector diagram: a = (${fmt(va.x, 1)}, ${fmt(va.y, 1)}), b = (${fmt(vb.x, 1)}, ${fmt(vb.y, 1)}), sum (${fmt(sum.x, 1)}, ${fmt(sum.y, 1)}), dot ${fmt(dot, 1)}`}
        onPointer={(e, m) => {
          const p = dragFromEvent(e, m);
          if (e.type === "pointerdown") {
            const dA = Math.hypot(p.x - va.x, p.y - va.y);
            const dB = Math.hypot(p.x - vb.x, p.y - vb.y);
            const which = dA <= dB && dA < 0.9 ? "a" : dB < 0.9 ? "b" : null;
            setDragging(which);
            if (which === "a") setVa(p);
            if (which === "b") setVb(p);
          } else if (e.type === "pointermove" && dragging) {
            if (dragging === "a") setVa(p);
            else setVb(p);
          } else if (e.type === "pointerup" || e.type === "pointerleave") {
            setDragging(null);
          }
        }}
      >
        {(m) => {
          const pa = toPix(m, va);
          const pb = toPix(m, vb);
          const ps = toPix(m, sum);
          const o = { x: m.toX(0), y: m.toY(0) };
          return (
            <>
              {/* parallelogram of addition */}
              <polygon
                points={`${o.x},${o.y} ${pa.x},${pa.y} ${ps.x},${ps.y} ${pb.x},${pb.y}`}
                fill={C.sum}
                opacity={screen ? 0.1 : 0.08}
              />
              {angleArc(m)}
              {/* head-to-tail ghost of b translated to a's tip */}
              {arrow(m, va, sum, C.b, 1.4, true)}
              {arrow(m, { x: 0, y: 0 }, va, C.a, dragging === "a" ? 3 : 2.2)}
              {arrow(m, { x: 0, y: 0 }, vb, C.b, dragging === "b" ? 3 : 2.2)}
              {arrow(m, { x: 0, y: 0 }, sum, C.sum, 2.6, true)}
              {/* labels + draggable glow heads */}
              <g data-gk-nodrag>
                <GlowDot cx={pa.x} cy={pa.y} r={6} color={C.a} active={dragging === "a"} label="vector a head" focusable />
                <GlowDot cx={pb.x} cy={pb.y} r={6} color={C.b} active={dragging === "b"} label="vector b head" focusable />
                <GlowDot cx={ps.x} cy={ps.y} r={5} color={C.sum} label="a plus b head" focusable />
              </g>
              <text x={pa.x + 10} y={pa.y - 8} className="fill-current font-mono text-[11px] font-semibold" style={{ fill: C.a }}>
                a ({fmt(va.x, 1)}, {fmt(va.y, 1)})
              </text>
              <text x={pb.x + 10} y={pb.y - 8} className="fill-current font-mono text-[11px] font-semibold" style={{ fill: C.b }}>
                b ({fmt(vb.x, 1)}, {fmt(vb.y, 1)})
              </text>
              <text x={ps.x + 10} y={ps.y + 16} className="fill-current font-mono text-[11px] font-semibold" style={{ fill: C.sum }}>
                a + b
              </text>
            </>
          );
        }}
      </GkPlot>
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// Demo function families (all machine-evaluated)
// ---------------------------------------------------------------------------

export function demoFunctionFamily(): FunctionDef[] {
  return [
    {
      name: "f",
      expr: (a, b) => `a·sin(b·x)·e^(−x²/24)`,
      f: (x, a, b) => a * Math.sin(b * x) * Math.exp(-(x * x) / 24),
    },
    {
      name: "g",
      expr: () => `x³/16 − x`,
      f: (x) => x ** 3 / 16 - x,
      color: undefined,
    },
    {
      name: "h",
      expr: () => `4/(1+x²)`,
      f: (x) => 4 / (1 + x * x),
      dashed: true,
    },
  ];
}
