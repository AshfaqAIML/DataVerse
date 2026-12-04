"use client";

/**
 * mathkit/calculus.tsx — the calculus lab collection.
 *
 * LimitExplorer · ContinuityLab · DerivativeLab · TangentLineLab ·
 * SecantToTangentLab · GradientFieldLab · PartialDerivativeLab ·
 * IntegralLab · OptimizationLab
 *
 * Limits are evaluated numerically from both sides; derivatives and
 * integrals use closed forms where they exist and honest numerics where
 * they don't; gradient descent is a real iterative run.
 */

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatedLine,
  CrosshairX,
  GkFrame,
  GkPlot,
  GkReadouts,
  GkTip,
  GlowDot,
  useGkSurface,
} from "../graphkit/frame";
import { seriesFor } from "../graphkit/tokens";
import { fmt, seeded } from "../graphkit/tokens";
import { FormulaBar, MathTex } from "./mathtex";
import { Chip, ParamGrid, ParamRow, Seg, Verdict, nfmt, signed } from "./controls";

const C = { a: "#8189DF", b: "#6FAEEA", sum: "#A98BDF", good: "#4FC492", warn: "#E3A669", bad: "#E08BA0", dim: "#9AA3B5" };

const curvePath = (m: { toX: (x: number) => number; toY: (y: number) => number }, f: (x: number) => number, xMin: number, xMax: number, N = 320) => {
  const pts: string[] = [];
  for (let i = 0; i <= N; i++) {
    const x = xMin + ((xMax - xMin) * i) / N;
    const y = f(x);
    if (Number.isFinite(y)) pts.push(`${i ? "L" : "M"} ${m.toX(x).toFixed(1)} ${m.toY(y).toFixed(1)}`);
  }
  return pts.join(" ");
};

// ---------------------------------------------------------------------------
// 15 · LimitExplorer — a hole that the limit sees through
// ---------------------------------------------------------------------------

export function LimitExplorer({ title = "Limits", subtitle }: { title?: string; subtitle?: string }) {
  const [a, setA] = useState(2);
  const [eps, setEps] = useState(0.5);
  // f(x) = (x² − a²)/(x − a) — undefined at a, but the limit is 2a
  const f = (x: number) => (Math.abs(x - a) < 1e-12 ? NaN : (x * x - a * a) / (x - a));
  const L = 2 * a;

  const rows = [0.5, 0.1, 0.01, 0.001];
  // the largest δ such that 0 < |x − a| < δ ⇒ |f(x) − L| < ε  (here f is linear: exact)
  const delta = eps / 2;

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "The function has a hole at a — yet values on both sides agree on where it is heading."}
      eyebrow="Calculus"
      tone="var(--dv-viz-2)"
    >
      <FormulaBar
        tex={`\\lim_{x \\to ${nfmt(a, 1)}} \\frac{x^2 - ${leadInt(a * a)}}{x - ${nfmt(a, 1)}} = ${nfmt(L, 2)}`}
        note="factor, cancel, conclude — the hole is removable"
      />
      <ParamGrid>
        <ParamRow label="approach point" tex="a" value={a} min={-4} max={4} step={0.25} onChange={setA} />
        <ParamRow label="error band ε" tex="\\varepsilon" value={eps} min={0.05} max={2} step={0.05} onChange={setEps} />
      </ParamGrid>
      <GkPlot xMin={-6} xMax={6} yMin={-6} yMax={8} xLabel="x" yLabel="f(x)" aspect={1.4} grid="fine" ariaLabel={`Limit of (x^2 - a^2)/(x - a) as x approaches ${a}`}>
        {(m) => (
          <>
            {/* ε band around L */}
            <rect x={m.toX(-6)} y={m.toY(L + eps)} width={m.W - m.padL - m.padR} height={Math.abs(m.toY(L - eps) - m.toY(L + eps))} fill={C.good} opacity={0.1} />
            <line x1={m.toX(-6)} y1={m.toY(L)} x2={m.toX(6)} y2={m.toY(L)} stroke={C.good} strokeWidth={1.2} strokeDasharray="5 4" opacity={0.8} />
            <text x={m.toX(-5.7)} y={m.toY(L) - 7} className="fill-current font-mono text-[9.5px]" style={{ fill: C.good }}>
              L = {nfmt(L, 2)} ± ε
            </text>
            {/* δ window around a */}
            <rect x={m.toX(a - delta)} y={m.toY(-6)} width={m.toX(a + delta) - m.toX(a - delta)} height={m.H - m.padT - m.padB} fill={C.sum} opacity={0.1} />
            <line x1={m.toX(a)} y1={m.toY(-6)} x2={m.toX(a)} y2={m.toY(8)} stroke={C.sum} strokeWidth={1.2} strokeDasharray="5 4" opacity={0.8} />
            <text x={m.toX(a) + 5} y={m.toY(7.2)} className="fill-current font-mono text-[9.5px]" style={{ fill: C.sum }}>
              x = a ± δ
            </text>
            {/* the punctured line */}
            <AnimatedLine d={curvePath(m, f, -6, 6)} color={C.a} width={2.4} />
            {/* the hole itself */}
            <circle cx={m.toX(a)} cy={m.toY(L)} r={6} fill="#0C0E13" stroke={C.bad} strokeWidth={2.2} />
            <text x={m.toX(a) + 9} y={m.toY(L) - 12} className="fill-current font-mono text-[9.5px] font-bold" style={{ fill: C.bad }}>
              undefined at a
            </text>
            {/* approaching dots */}
            {rows.map((d, i) => (
              <GlowDot key={`l${i}`} cx={m.toX(a - d)} cy={m.toY(f(a - d))} r={3.2} color={C.b} delay={i * 0.06} label={`x = a − ${d}, f = ${nfmt(f(a - d), 4)}`} />
            ))}
            {rows.map((d, i) => (
              <GlowDot key={`r${i}`} cx={m.toX(a + d)} cy={m.toY(f(a + d))} r={3.2} color={C.warn} delay={i * 0.06} label={`x = a + ${d}, f = ${nfmt(f(a + d), 4)}`} />
            ))}
          </>
        )}
      </GkPlot>
      {/* the approach table — computed, both sides */}
      <div className="overflow-hidden rounded-xl border border-border-subtle">
        <table className="w-full text-left font-mono text-[11.5px] tabular">
          <thead className="bg-surface-inset text-[10px] uppercase tracking-[0.08em] text-ink-3">
            <tr>
              <th className="px-3 py-2 font-bold">x → a</th>
              {rows.map((d) => (
                <th key={d} className="px-3 py-2 font-bold">{signed(-d, 3)}</th>
              ))}
              <th className="px-3 py-2 font-bold">hole</th>
              {rows.map((d) => (
                <th key={`r${d}`} className="px-3 py-2 font-bold">+{d}</th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-surface text-ink">
            <tr>
              <td className="px-3 py-2 text-ink-3">f(x)</td>
              {rows.map((d) => (
                /* UX-06: text-safe steps of the series hues — the chart colours
                   (C.b 2.35:1, C.warn 2.12:1 on white) fail AA as table text; the
                   darkened light-theme steps keep the hue coding, the dark theme
                   keeps the original series colours (already AA on dark). */
                <td key={d} className="px-3 py-2 text-[#2E6FBE] dark:text-[#6FAEEA]">{nfmt(f(a - d), 3)}</td>
              ))}
              <td className="px-3 py-2 text-danger-text">undef.</td>
              {rows.map((d) => (
                <td key={`r${d}`} className="px-3 py-2 text-[#B45309] dark:text-[#E3A669]">{nfmt(f(a + d), 3)}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Verdict tone="good" tex={`\\delta = ${nfmt(delta, 3)}`}>
          any ε-window has a δ-window that fits inside it
        </Verdict>
        <GkReadouts
          cols={3}
          items={[
            { label: "left limit", value: nfmt(f(a - 1e-6), 4) },
            { label: "right limit", value: nfmt(f(a + 1e-6), 4) },
            { label: "lim x→a", value: nfmt(L, 4) },
          ]}
        />
      </div>
    </GkFrame>
  );
}

function leadInt(v: number) {
  return v < 0 ? `(${v})` : String(v);
}

// ---------------------------------------------------------------------------
// 16 · ContinuityLab — the three conditions, checked numerically
// ---------------------------------------------------------------------------

export function ContinuityLab({ title = "Continuity", subtitle }: { title?: string; subtitle?: string }) {
  const [jump, setJump] = useState(2);
  const [c, setC] = useState(1);
  // piecewise: x² + jump for x < c, else 2x + 1 (values at the seam differ unless jump aligns)
  const left = (x: number) => x * x + jump;
  const right = (x: number) => 2 * x + 1;
  const f = (x: number) => (x < c ? left(x) : right(x));
  const fLeft = left(c - 1e-9);
  const fRight = right(c + 1e-9);
  const fAt = right(c); // the seam is defined by the right branch
  const continuous = Math.abs(fLeft - fRight) < 1e-6;

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "Continuity is three demands at once: the two sides must agree, and the point must keep the promise."}
      eyebrow="Calculus"
      tone="var(--dv-viz-2)"
    >
      <FormulaBar
        tex={`f(x) = \\begin{cases} x^2 ${signed(jump, 1)} & x < ${nfmt(c, 1)} \\\\ 2x + 1 & x \\ge ${nfmt(c, 1)}\\end{cases}`}
        note={continuous ? "all three conditions hold" : `jump of ${nfmt(Math.abs(fLeft - fRight), 2)} at the seam`}
      />
      <ParamGrid>
        <ParamRow label="jump height" tex="j" value={jump} min={-3} max={4} step={0.25} onChange={(v) => setJump(Math.abs(v - (2 * c - 1)) < 1e-6 ? v + 0.25 : v)} />
        <ParamRow label="seam position" tex="c" value={c} min={-3} max={3} step={0.25} onChange={setC} />
      </ParamGrid>
      <GkPlot xMin={-5} xMax={5} yMin={-4} yMax={10} xLabel="x" yLabel="f(x)" aspect={1.4} grid="fine" ariaLabel="Piecewise continuity">
        {(m) => (
          <>
            <AnimatedLine d={curvePath(m, left, -5, c)} color={C.a} width={2.4} />
            <AnimatedLine d={curvePath(m, right, c, 5)} color={C.b} width={2.4} />
            {/* open circle at the left limit, filled at f(c) */}
            <circle cx={m.toX(c)} cy={m.toY(fLeft)} r={5.5} fill="#0C0E13" stroke={C.a} strokeWidth={2.2} />
            <GlowDot cx={m.toX(c)} cy={m.toY(fAt)} color={C.b} r={5} active label={`f(c) = ${nfmt(fAt, 2)}`} focusable />
            {Math.abs(fLeft - fRight) > 1e-6 && (
              <line x1={m.toX(c)} y1={m.toY(fLeft)} x2={m.toX(c)} y2={m.toY(fRight)} stroke={C.bad} strokeWidth={2} strokeDasharray="3 3" />
            )}
            <text x={m.toX(c) + 8} y={m.toY(Math.max(fLeft, fRight)) + 16} className="fill-current font-mono text-[9.5px]" style={{ fill: C.bad }}>
              gap {nfmt(Math.abs(fLeft - fRight), 2)}
            </text>
          </>
        )}
      </GkPlot>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {continuous ? <Verdict tone="good">continuous at c</Verdict> : <Verdict tone="warn">jump discontinuity — the limit does not exist</Verdict>}
        <GkReadouts
          cols={4}
          items={[
            { label: "f(c⁻)", value: nfmt(fLeft, 3) },
            { label: "f(c)", value: nfmt(fAt, 3) },
            { label: "f(c⁺)", value: nfmt(fRight, 3) },
            { label: "verdict", value: continuous ? "limits agree" : "one-sided limits differ" },
          ]}
        />
      </div>
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 17 · DerivativeLab — f and f′ with sign bands and critical points
// ---------------------------------------------------------------------------

const DERIV_PRESETS: Record<string, { label: string; f: (x: number) => number; f1: (x: number) => number; tex: string }> = {
  cubic: { label: "x³/8 − x", f: (x) => x ** 3 / 8 - x, f1: (x) => (3 * x * x) / 8 - 1, tex: "\\frac{x^3}{8} - x" },
  sin: { label: "2 sin x", f: (x) => 2 * Math.sin(x), f1: (x) => 2 * Math.cos(x), tex: "2\\sin x" },
  exp: { label: "eˣ/³", f: (x) => Math.exp(x / 3), f1: (x) => Math.exp(x / 3) / 3, tex: "\\frac{e^x}{3}" },
  bell: { label: "x²/4 · eˣ⁄⁴" , f: (x) => (x * x / 4) * Math.exp(-x / 4), f1: (x) => Math.exp(-x / 4) * (x / 2 - x * x / 16), tex: "\\frac{x^2}{4}e^{-x/4}" },
};

export function DerivativeLab({ title = "Derivative curves", subtitle }: { title?: string; subtitle?: string }) {
  const mode = useGkSurface();
  const [preset, setPreset] = useState("cubic");
  const [probe, setProbe] = useState(1.6);
  const P = DERIV_PRESETS[preset];
  const f = P.f;
  const f1 = P.f1;

  // critical points: f′ = 0 solved by bisection on sign changes
  const crit = useMemo(() => {
    const out: number[] = [];
    const N = 700;
    let prev = f1(-7);
    for (let i = 1; i <= N; i++) {
      const x = -7 + (14 * i) / N;
      const d = f1(x);
      if (prev * d < 0 || Math.abs(d) < 1e-4) {
        let lo = x - 14 / N;
        let hi = x;
        for (let k = 0; k < 50; k++) {
          const mid = (lo + hi) / 2;
          if (f1(lo) * f1(mid) <= 0) hi = mid;
          else lo = mid;
        }
        const xr = (lo + hi) / 2;
        if (!out.some((o) => Math.abs(o - xr) < 0.08)) out.push(xr);
      }
      prev = d;
    }
    return out.slice(0, 4);
  }, [preset]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "Where f′ is positive the curve climbs; where it crosses zero, f turns around. The probe reads both."}
      eyebrow="Calculus"
      tone="var(--dv-viz-2)"
      toolbar={<Seg value={preset} options={Object.entries(DERIV_PRESETS).map(([value, p]) => ({ value, label: p.label }))} onChange={setPreset} label="Function preset" />}
    >
      <FormulaBar tex={`f(x) = ${P.tex} \\qquad f'(x) = ${nfmt(f1(probe), 3)} \\text{ at } x = ${nfmt(probe, 2)}`} note={f1(probe) > 0 ? "f is increasing here" : f1(probe) < 0 ? "f is decreasing here" : "critical point"} />
      <ParamGrid>
        <ParamRow label="probe" tex="x_0" value={probe} min={-6} max={6} step={0.05} onChange={setProbe} />
      </ParamGrid>
      <GkPlot xMin={-7} xMax={7} yMin={-4} yMax={6} xLabel="x" yLabel="f(x)  ·  f′(x)" aspect={1.5} grid="fine" ariaLabel="Function with derivative curve">
        {(m) => (
          <>
            {/* sign band: f′ > 0 tinted below f's axis region */}
            <rect x={m.toX(-7)} y={m.toY(0)} width={m.W - m.padL - m.padR} height={m.H - m.padT - m.padB} fill={C.good} opacity={0.03} />
            {/* derivative curve (scaled to same frame) */}
            <AnimatedLine d={curvePath(m, f1, -7, 7)} color={C.b} width={1.8} dash="6 4" />
            <AnimatedLine d={curvePath(m, f, -7, 7)} color={C.a} width={2.6} />
            {/* critical points */}
            {crit.map((x, i) =>
              Math.abs(f(x)) < 6 ? (
                <g key={i}>
                  <GlowDot cx={m.toX(x)} cy={m.toY(f(x))} color={C.warn} r={4.5} label={`critical point x=${nfmt(x, 3)}`} focusable />
                  <GlowDot cx={m.toX(x)} cy={m.toY(0)} color={C.b} r={3} dim label={`f'(${nfmt(x, 2)}) = 0`} />
                </g>
              ) : null,
            )}
            {/* probe */}
            <CrosshairX m={m} x={probe} />
            <GlowDot cx={m.toX(probe)} cy={m.toY(f(probe))} color={C.a} r={5} active label={`f(${nfmt(probe, 2)}) = ${nfmt(f(probe), 3)}`} focusable />
            <GlowDot cx={m.toX(probe)} cy={m.toY(f1(probe))} color={C.b} r={4} active label={`f'(${nfmt(probe, 2)}) = ${nfmt(f1(probe), 3)}`} focusable />
            {/* slope indicator at the probe: small tangent segment */}
            <line
              x1={m.toX(probe - 0.55)}
              y1={m.toY(f(probe) - 0.55 * f1(probe))}
              x2={m.toX(probe + 0.55)}
              y2={m.toY(f(probe) + 0.55 * f1(probe))}
              stroke={C.warn}
              strokeWidth={2}
              opacity={0.9}
            />
          </>
        )}
      </GkPlot>
      <div className="mt-2 flex items-center gap-x-5 gap-y-1 text-[11px] text-ink-2">
        <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 rounded-full" style={{ background: C.a }} />f(x)</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 rounded-full" style={{ background: C.b }} />f′(x)</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 rounded-full" style={{ background: C.warn }} />tangent slope at probe</span>
      </div>
      <GkReadouts
        cols={4}
        items={[
          { label: "f(x₀)", value: nfmt(f(probe), 3) },
          { label: "f′(x₀)", value: nfmt(f1(probe), 3) },
          { label: "monotonic", value: f1(probe) > 1e-4 ? "increasing ↗" : f1(probe) < -1e-4 ? "decreasing ↘" : "flat (critical)" },
          { label: "critical points", value: crit.map((x) => nfmt(x, 2)).join(", ") || "none" },
        ]}
      />
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 18 · TangentLineLab — the tangent and its approximation error
// ---------------------------------------------------------------------------

export function TangentLineLab({ title = "Tangent lines", subtitle }: { title?: string; subtitle?: string }) {
  const [x0, setX0] = useState(1.2);
  const [dx, setDx] = useState(0.9);
  const P = DERIV_PRESETS.cubic;
  const f = P.f;
  const f1 = P.f1;
  const y0 = f(x0);
  const slope = f1(x0);
  const L = (x: number) => y0 + slope * (x - x0);
  const x1 = x0 + dx;
  const err = f(x1) - L(x1);

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "The tangent is the best straight-line impersonation of f at one point — see exactly how it drifts."}
      eyebrow="Calculus"
      tone="var(--dv-viz-2)"
    >
      <FormulaBar
        tex={`L(x) = ${nfmt(y0, 2)} + ${nfmt(slope, 2)}(x ${signed(-x0, 2)})`}
        note={`slope = f′(${nfmt(x0, 2)})`}
      />
      <ParamGrid>
        <ParamRow label="point of tangency" tex="x_0" value={x0} min={-4} max={4} step={0.05} onChange={setX0} />
        <ParamRow label="probe distance" tex="\\Delta x" value={dx} min={-3} max={3} step={0.05} onChange={setDx} />
      </ParamGrid>
      <GkPlot xMin={-6} xMax={6} yMin={-4} yMax={6} xLabel="x" yLabel="f(x)" aspect={1.45} grid="fine" ariaLabel="Tangent line explorer">
        {(m) => (
          <>
            <AnimatedLine d={`M ${m.toX(-6)} ${m.toY(L(-6))} L ${m.toX(6)} ${m.toY(L(6))}`} color={C.warn} width={1.9} dash="7 4" />
            <AnimatedLine d={curvePath(m, f, -6, 6)} color={C.a} width={2.6} />
            <GlowDot cx={m.toX(x0)} cy={m.toY(y0)} color={C.warn} r={5.5} active label={`tangent point (${nfmt(x0, 2)}, ${nfmt(y0, 2)})`} focusable />
            {/* approximation error */}
            <line x1={m.toX(x1)} y1={m.toY(f(x1))} x2={m.toX(x1)} y2={m.toY(L(x1))} stroke={C.bad} strokeWidth={2.4} />
            <GlowDot cx={m.toX(x1)} cy={m.toY(f(x1))} color={C.a} r={4.5} label={`f(${nfmt(x1, 2)}) = ${nfmt(f(x1), 3)}`} focusable />
            <GlowDot cx={m.toX(x1)} cy={m.toY(L(x1))} color={C.warn} r={4} label={`L(${nfmt(x1, 2)}) = ${nfmt(L(x1), 3)}`} focusable />
            <text x={m.toX(x1) + 8} y={(m.toY(f(x1)) + m.toY(L(x1))) / 2 + 3} className="fill-current font-mono text-[9.5px] font-bold" style={{ fill: C.bad }}>
              error {nfmt(Math.abs(err), 3)}
            </text>
          </>
        )}
      </GkPlot>
      <GkReadouts
        cols={4}
        items={[
          { label: "f(x₀)", value: nfmt(y0, 3) },
          { label: "f′(x₀)", value: nfmt(slope, 3) },
          { label: `f(x₀+Δx)`, value: nfmt(f(x1), 3) },
          { label: "L(x₀+Δx)", value: `${nfmt(L(x1), 3)} (err ${nfmt(err, 3)})` },
        ]}
      />
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 19 · SecantToTangentLab — h → 0, the slope converges
// ---------------------------------------------------------------------------

export function SecantToTangentLab({ title = "Secant → tangent", subtitle }: { title?: string; subtitle?: string }) {
  const [a, setA] = useState(-1);
  const [h, setH] = useState(1.6);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<number | null>(null);
  const P = DERIV_PRESETS.cubic;
  const f = P.f;
  const f1 = P.f1;

  useEffect(() => {
    if (!playing) return;
    timer.current = window.setInterval(() => {
      setH((cur) => {
        const next = cur * 0.86;
        if (next < 0.02) {
          setPlaying(false);
          return 0.02;
        }
        return Number(next.toFixed(4));
      });
    }, 120);
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
  }, [playing]);

  const x1 = a + h;
  const yA = f(a);
  const y1 = f(x1);
  const secantSlope = (y1 - yA) / h;

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "A secant hugs two points; as h shrinks it rotates into the tangent. The table shows the slope homing in."}
      eyebrow="Calculus"
      tone="var(--dv-viz-2)"
      toolbar={
        <button
          type="button"
          onClick={() => {
            if (h <= 0.021) setH(1.6);
            setPlaying(!playing);
          }}
          className={`rounded-lg border px-3 py-1 text-[11px] font-semibold transition-colors ${playing ? "border-danger-border bg-danger-bg text-danger-text" : "border-viz-2/50 bg-viz-2/12 text-viz-2"}`}
          aria-pressed={playing}
        >
          {playing ? "⏸ pause" : "▶ animate h → 0"}
        </button>
      }
    >
      <FormulaBar
        tex={`\\frac{f(a{+}h) - f(a)}{h} = \\frac{${nfmt(y1, 3)} - ${nfmt(yA, 3)}}{${nfmt(h, 3)}} = ${nfmt(secantSlope, 4)}`}
        note={`f′(a) = ${nfmt(f1(a), 4)} · error ${nfmt(Math.abs(secantSlope - f1(a)), 4)}`}
      />
      <ParamGrid>
        <ParamRow label="base point" tex="a" value={a} min={-4} max={2} step={0.25} onChange={setA} />
        <ParamRow label="step" tex="h" value={h} min={0.02} max={3} step={0.02} onChange={setH} />
      </ParamGrid>
      <GkPlot xMin={-5} xMax={5} yMin={-4} yMax={6} xLabel="x" yLabel="f(x)" aspect={1.45} grid="fine" ariaLabel="Secant to tangent convergence">
        {(m) => {
          // secant line across the frame
          const yAt = (x: number) => yA + secantSlope * (x - a);
          return (
            <>
              <line x1={m.toX(-5)} y1={m.toY(yAt(-5))} x2={m.toX(5)} y2={m.toY(yAt(5))} stroke={C.warn} strokeWidth={2.2} opacity={0.9} />
              <AnimatedLine d={curvePath(m, f, -5, 5)} color={C.a} width={2.6} />
              {/* the shrinking h segment */}
              <line x1={m.toX(a)} y1={m.toY(yA)} x2={m.toX(x1)} y2={m.toY(y1)} stroke={C.sum} strokeWidth={1.4} strokeDasharray="4 3" />
              <GlowDot cx={m.toX(a)} cy={m.toY(yA)} color={C.b} r={5} active label={`(a, f(a)) = (${nfmt(a, 2)}, ${nfmt(yA, 2)})`} focusable />
              <GlowDot cx={m.toX(x1)} cy={m.toY(y1)} color={C.warn} r={4.5} label={`(a+h, f(a+h)) = (${nfmt(x1, 2)}, ${nfmt(y1, 2)})`} focusable />
              <text x={(m.toX(a) + m.toX(x1)) / 2} y={m.toY(Math.min(yA, y1)) + 16} textAnchor="middle" className="fill-current font-mono text-[9.5px]" style={{ fill: C.sum }}>
                h = {nfmt(h, 2)}
              </text>
            </>
          );
        }}
      </GkPlot>
      {/* convergence table (computed) */}
      <div className="overflow-hidden rounded-xl border border-border-subtle">
        <table className="w-full text-left font-mono text-[11.5px] tabular">
          <thead className="bg-surface-inset text-[10px] uppercase tracking-[0.08em] text-ink-3">
            <tr>
              <th className="px-3 py-2 font-bold">h</th>
              {[2, 1, 0.5, 0.1, 0.01, 0.001].map((hh) => (
                <th key={hh} className="px-3 py-2 font-bold">{hh}</th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-surface text-ink">
            <tr>
              <td className="px-3 py-2 text-ink-3">secant slope</td>
              {[2, 1, 0.5, 0.1, 0.01, 0.001].map((hh) => (
                <td key={hh} className="px-3 py-2">{nfmt((f(a + hh) - f(a)) / hh, 4)}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Verdict tone="good" tex={`f'(a) = ${nfmt(f1(a), 4)}`}>
          the limit of the secant slopes
        </Verdict>
      </div>
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 20 · GradientFieldLab — contours + gradient arrows + probe
// ---------------------------------------------------------------------------

export function GradientFieldLab({ title = "Gradients", subtitle }: { title?: string; subtitle?: string }) {
  const [alpha, setAlpha] = useState(0.5);
  const [beta, setBeta] = useState(0.3);
  const [px, setPx] = useState(1.2);
  const [py, setPy] = useState(-0.8);
  const F = (x: number, y: number) => alpha * x * x + beta * y * y;
  const grad = { x: 2 * alpha * px, y: 2 * beta * py };

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "Level curves of f, the gradient field, and a probe that always points steepest uphill."}
      eyebrow="Calculus"
      tone="var(--dv-viz-2)"
    >
      <FormulaBar
        tex={`f(x, y) = ${nfmt(alpha, 2)}x^2 + ${nfmt(beta, 2)}y^2 \\quad \\nabla f = \\begin{pmatrix}${nfmt(grad.x, 2)} \\\\ ${nfmt(grad.y, 2)}\\end{pmatrix}`}
        note="∇f is perpendicular to every level curve it crosses"
      />
      <ParamGrid>
        <ParamRow label="x-curvature" tex="\\alpha" value={alpha} min={0.05} max={1.2} step={0.05} onChange={setAlpha} />
        <ParamRow label="y-curvature" tex="\\beta" value={beta} min={0.05} max={1.2} step={0.05} onChange={setBeta} />
        <ParamRow label="probe x" tex="x_0" value={px} min={-3} max={3} step={0.1} onChange={setPx} />
        <ParamRow label="probe y" tex="y_0" value={py} min={-3} max={3} step={0.1} onChange={setPy} />
      </ParamGrid>
      <GkPlot xMin={-3.4} xMax={3.4} yMin={-3} yMax={3} xLabel="x" yLabel="y" aspect={1.2} grid="standard" ariaLabel="Gradient field with contour map">
        {(m) => {
          // contours at values c
          const levels = Array.from({ length: 7 }, (_, i) => (i + 1) * 0.55);
          return (
            <>
              {levels.map((c, li) => {
                // ellipse: x²/ (c/α) + y²/(c/β) = 1
                const rx = Math.sqrt(c / alpha);
                const ry = Math.sqrt(c / beta);
                return (
                  <ellipse
                    key={li}
                    cx={m.toX(0)}
                    cy={m.toY(0)}
                    rx={(rx / 3.4) * (m.W - m.padL - m.padR) / 2}
                    ry={(ry / 3) * (m.H - m.padT - m.padB) / 2}
                    fill="none"
                    stroke={C.b}
                    strokeWidth={li === levels.length - 1 ? 0 : 0.7}
                    opacity={0.45}
                  />
                );
              })}
              {/* gradient quiver */}
              {Array.from({ length: 9 }, (_, i) => -3 + i * 0.75).flatMap((gx) =>
                Array.from({ length: 7 }, (_, j) => -2.4 + j * 0.8).map((gy) => {
                  const vx = 2 * alpha * gx;
                  const vy = 2 * beta * gy;
                  const L = Math.hypot(vx, vy);
                  if (L < 1e-4) return null;
                  const s = 0.34;
                  const tip = { x: gx + (vx / L) * s * Math.min(1, L / 1.6), y: gy + (vy / L) * s * Math.min(1, L / 1.6) };
                  return (
                    <g key={`${gx},${gy}`}>
                      <line x1={m.toX(gx)} y1={m.toY(gy)} x2={m.toX(tip.x)} y2={m.toY(tip.y)} stroke={C.a} strokeWidth={1} opacity={0.55} />
                      <circle cx={m.toX(tip.x)} cy={m.toY(tip.y)} r={1.7} fill={C.a} opacity={0.75} />
                    </g>
                  );
                }),
              )}
              {/* the probe + its gradient, exaggerated */}
              <line x1={m.toX(px)} y1={m.toY(py)} x2={m.toX(px + grad.x * 0.7)} y2={m.toY(py + grad.y * 0.7)} stroke={C.warn} strokeWidth={3} opacity={0.95} />
              <GlowDot cx={m.toX(px)} cy={m.toY(py)} color={C.warn} r={5} active label={`probe (${nfmt(px, 1)}, ${nfmt(py, 1)})`} focusable />
              <text x={m.toX(px + grad.x * 0.7) + 8} y={m.toY(py + grad.y * 0.7) + 4} className="fill-current font-mono text-[10px] font-bold" style={{ fill: C.warn }}>
                ∇f
              </text>
            </>
          );
        }}
      </GkPlot>
      <GkReadouts
        cols={4}
        items={[
          { label: "f(x₀, y₀)", value: nfmt(F(px, py), 3) },
          { label: "∂f/∂x", value: nfmt(grad.x, 3) },
          { label: "∂f/∂y", value: nfmt(grad.y, 3) },
          { label: "|∇f| (steepest rate)", value: nfmt(Math.hypot(grad.x, grad.y), 3) },
        ]}
      />
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 21 · PartialDerivativeLab — slicing the surface
// ---------------------------------------------------------------------------

export function PartialDerivativeLab({ title = "Partial derivatives", subtitle }: { title?: string; subtitle?: string }) {
  const [alpha, setAlpha] = useState(0.5);
  const [beta, setBeta] = useState(0.35);
  const [px, setPx] = useState(1.4);
  const [py, setPy] = useState(1);
  const F = (x: number, y: number) => alpha * x * x + beta * y * y;
  const fx = 2 * alpha * px;
  const fy = 2 * beta * py;

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "Freeze y and slide x — that slice's slope is ∂f/∂x. Freeze x for ∂f/∂y."}
      eyebrow="Calculus"
      tone="var(--dv-viz-2)"
    >
      <FormulaBar
        tex={`\\frac{\\partial f}{\\partial x} = ${nfmt(fx, 2)} \\qquad \\frac{\\partial f}{\\partial y} = ${nfmt(fy, 2)} \\qquad f = ${nfmt(F(px, py), 2)}`}
        note="partials are ordinary derivatives with the other variable held constant"
      />
      <ParamGrid>
        <ParamRow label="x-curvature" tex="\\alpha" value={alpha} min={0.05} max={1} step={0.05} onChange={setAlpha} />
        <ParamRow label="y-curvature" tex="\\beta" value={beta} min={0.05} max={1} step={0.05} onChange={setBeta} />
        <ParamRow label="slice x₀" tex="x_0" value={px} min={-2.5} max={2.5} step={0.1} onChange={setPx} />
        <ParamRow label="slice y₀" tex="y_0" value={py} min={-2.5} max={2.5} step={0.1} onChange={setPy} />
      </ParamGrid>
      <div className="grid gap-5 xl:grid-cols-2">
        <div>
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-ink-3">
            x-slice · f(x, y₀) with y frozen at {nfmt(py, 1)}
          </p>
          <GkPlot xMin={-3} xMax={3} yMin={0} yMax={6} xLabel="x" yLabel={`f(x, ${nfmt(py, 1)})`} aspect={1.7} grid="fine" ariaLabel="Partial derivative x slice">
            {(m) => (
              <>
                <AnimatedLine d={curvePath(m, (x) => F(x, py), -3, 3)} color={C.a} width={2.4} />
                <line x1={m.toX(px - 0.7)} y1={m.toY(F(px - 0.7, py))} x2={m.toX(px + 0.7)} y2={m.toY(F(px + 0.7, py))} stroke={C.warn} strokeWidth={2.4} />
                <GlowDot cx={m.toX(px)} cy={m.toY(F(px, py))} color={C.warn} r={5} active label={`slope = ${nfmt(fx, 2)}`} focusable />
              </>
            )}
          </GkPlot>
        </div>
        <div>
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-ink-3">
            y-slice · f(x₀, y) with x frozen at {nfmt(px, 1)}
          </p>
          <GkPlot xMin={-3} xMax={3} yMin={0} yMax={6} xLabel="y" yLabel={`f(${nfmt(px, 1)}, y)`} aspect={1.7} grid="fine" ariaLabel="Partial derivative y slice">
            {(m) => (
              <>
                <AnimatedLine d={curvePath(m, (y) => F(px, y), -3, 3)} color={C.b} width={2.4} />
                <line x1={m.toX(py - 0.7)} y1={m.toY(F(px, py - 0.7))} x2={m.toX(py + 0.7)} y2={m.toY(F(px, py + 0.7))} stroke={C.sum} strokeWidth={2.4} />
                <GlowDot cx={m.toX(py)} cy={m.toY(F(px, py))} color={C.sum} r={5} active label={`slope = ${nfmt(fy, 2)}`} focusable />
              </>
            )}
          </GkPlot>
        </div>
      </div>
      <GkReadouts
        cols={4}
        items={[
          { label: "f(x₀, y₀)", value: nfmt(F(px, py), 3) },
          { label: "∂f/∂x", value: `${nfmt(fx, 3)} (slice 1 slope)` },
          { label: "∂f/∂y", value: `${nfmt(fy, 3)} (slice 2 slope)` },
          { label: "∇f", value: `(${nfmt(fx, 2)}, ${nfmt(fy, 2)})` },
        ]}
      />
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 22 · IntegralLab — Riemann sums converging to the exact area
// ---------------------------------------------------------------------------

const INTEGRAL_PRESETS: Record<string, { label: string; f: (x: number) => number; F: (x: number) => number; tex: string }> = {
  parabola: { label: "x²/4 + 1", f: (x) => x * x / 4 + 1, F: (x) => x ** 3 / 12 + x, tex: "\\frac{x^2}{4} + 1" },
  sin: { label: "sin x + 1.2", f: (x) => Math.sin(x) + 1.2, F: (x) => -Math.cos(x) + 1.2 * x, tex: "\\sin x + 1.2" },
  exp: { label: "eˣ/4", f: (x) => Math.exp(x / 4), F: (x) => 4 * Math.exp(x / 4), tex: "\\frac{e^x}{4}" },
};

export function IntegralLab({ title = "Integration areas", subtitle }: { title?: string; subtitle?: string }) {
  const mode = useGkSurface();
  const [preset, setPreset] = useState("parabola");
  const [method, setMethod] = useState<"left" | "right" | "mid" | "trap">("mid");
  const [n, setN] = useState(14);
  const [a, setA] = useState(-2);
  const [b, setB] = useState(3);
  const P = INTEGRAL_PRESETS[preset];
  const f = P.f;

  const exact = P.F(b) - P.F(a);
  const sum = useMemo(() => {
    const w = (b - a) / n;
    let s = 0;
    for (let i = 0; i < n; i++) {
      const x0 = a + i * w;
      if (method === "left") s += f(x0) * w;
      else if (method === "right") s += f(x0 + w) * w;
      else if (method === "mid") s += f(x0 + w / 2) * w;
      else s += ((f(x0) + f(x0 + w)) / 2) * w;
    }
    return s;
  }, [preset, method, n, a, b]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "Rectangles or trapezoids under the curve — the sum closes in on the exact area as n grows."}
      eyebrow="Calculus"
      tone="var(--dv-viz-2)"
      toolbar={
        <>
          <Seg value={preset} options={Object.entries(INTEGRAL_PRESETS).map(([value, p]) => ({ value, label: p.label }))} onChange={setPreset} label="Function" />
          <Seg value={method} options={[{ value: "left", label: "left" }, { value: "right", label: "right" }, { value: "mid", label: "mid" }, { value: "trap", label: "trap" }] as Array<{ value: typeof method; label: string }>} onChange={setMethod} label="Riemann method" />
        </>
      }
    >
      <FormulaBar
        tex={`\\int_{${nfmt(a, 1)}}^{${nfmt(b, 1)}} \\left(${P.tex}\\right) dx = ${nfmt(exact, 4)} \\qquad \\text{sum} = ${nfmt(sum, 4)}`}
        note={`error ${nfmt(Math.abs(sum - exact), 4)} with n = ${n}`}
      />
      <ParamGrid>
        <ParamRow label="rectangles" tex="n" value={n} min={2} max={80} step={1} digits={0} onChange={setN} />
        <ParamRow label="lower bound" tex="a" value={a} min={-4} max={1} step={0.25} onChange={(v) => setA(Math.min(v, b - 0.5))} />
        <ParamRow label="upper bound" tex="b" value={b} min={0} max={5} step={0.25} onChange={(v) => setB(Math.max(v, a + 0.5))} />
      </ParamGrid>
      <GkPlot xMin={-4.5} xMax={5.5} yMin={-0.6} yMax={Math.max(f(b), 4.2) * 1.25} xLabel="x" yLabel="f(x)" aspect={1.55} grid="fine" ariaLabel={`Riemann sum with ${n} rectangles`}>
        {(m) => {
          const w = (b - a) / n;
          const bars: Array<React.ReactElement> = [];
          for (let i = 0; i < n; i++) {
            const x0 = a + i * w;
            let h: number;
            let xc: number;
            if (method === "left") {
              h = f(x0);
              xc = x0;
            } else if (method === "right") {
              h = f(x0 + w);
              xc = x0 + w;
            } else if (method === "mid") {
              h = f(x0 + w / 2);
              xc = x0 + w / 2;
            } else {
              h = Math.max(f(x0), f(x0 + w));
              xc = x0;
            }
            bars.push(
              <g key={i}>
                <rect
                  x={m.toX(x0) + 0.6}
                  y={m.toY(h)}
                  width={Math.max(m.toX(x0 + w) - m.toX(x0) - 1.2, 1)}
                  height={Math.max(m.toY(0) - m.toY(h), 0)}
                  fill={C.sum}
                  opacity={0.35}
                  stroke={C.sum}
                  strokeWidth={0.7}
                />
                {method === "trap" && (
                  <polygon
                    points={`${m.toX(x0)},${m.toY(f(x0))} ${m.toX(x0 + w)},${m.toY(f(x0 + w))} ${m.toX(x0 + w)},${m.toY(0)} ${m.toX(x0)},${m.toY(0)}`}
                    fill={C.sum}
                    opacity={0.35}
                    stroke={C.sum}
                    strokeWidth={0.7}
                  />
                )}
                <GlowDot cx={m.toX(xc)} cy={m.toY(h)} r={2.2} color={C.sum} label={`sample height ${nfmt(h, 3)}`} />
              </g>,
            );
          }
          return (
            <>
              {bars}
              <AnimatedLine d={curvePath(m, f, -4.5, 5.5)} color={C.a} width={2.6} />
              <line x1={m.toX(a)} y1={m.toY(0)} x2={m.toX(a)} y2={m.padT} stroke={C.b} strokeWidth={1} strokeDasharray="4 3" opacity={0.7} />
              <line x1={m.toX(b)} y1={m.toY(0)} x2={m.toX(b)} y2={m.padT} stroke={C.b} strokeWidth={1} strokeDasharray="4 3" opacity={0.7} />
              <text x={m.toX(a)} y={m.H - m.padB + 26} textAnchor="middle" className="fill-current font-mono text-[10px] font-semibold" style={{ fill: C.b }}>a</text>
              <text x={m.toX(b)} y={m.H - m.padB + 26} textAnchor="middle" className="fill-current font-mono text-[10px] font-semibold" style={{ fill: C.b }}>b</text>
            </>
          );
        }}
      </GkPlot>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Verdict tone={Math.abs(sum - exact) < 0.05 ? "good" : "info"}>
          {nfmt(Math.abs(sum - exact), 4)} from exact — refine n to shrink it
        </Verdict>
        <GkReadouts
          cols={3}
          items={[
            { label: "Riemann sum", value: nfmt(sum, 4) },
            { label: "exact ∫", value: nfmt(exact, 4) },
            { label: "rectangle width", value: nfmt((b - a) / n, 4) },
          ]}
        />
      </div>
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 23 · OptimizationLab — gradient descent on a real loss surface
// ---------------------------------------------------------------------------

export function OptimizationLab({ title = "Optimization surfaces", subtitle }: { title?: string; subtitle?: string }) {
  const mode = useGkSurface();
  const [eta, setEta] = useState(0.35);
  const [momentum, setMomentum] = useState(false);
  const [path, setPath] = useState<Array<{ x: number; y: number }>>([{ x: -2.2, y: 1.8 }]);
  const [running, setRunning] = useState(false);
  const timer = useRef<number | null>(null);
  const vel = useRef({ x: 0, y: 0 });

  // L(w) = α(w₁−p)² + β(w₂−q)² + cross term — a tilted elliptical bowl
  const alpha = 0.8;
  const beta = 0.45;
  const cross = 0.22;
  const P0 = { x: 1.4, y: -1 };
  const L = (x: number, y: number) => alpha * (x - P0.x) ** 2 + beta * (y - P0.y) ** 2 + cross * (x - P0.x) * (y - P0.y);
  const gradL = (x: number, y: number) => ({
    x: 2 * alpha * (x - P0.x) + cross * (y - P0.y),
    y: 2 * beta * (y - P0.y) + cross * (x - P0.x),
  });

  useEffect(() => {
    if (!running) return;
    timer.current = window.setInterval(() => {
      setPath((prev) => {
        const cur = prev[prev.length - 1];
        const g = gradL(cur.x, cur.y);
        let step: { x: number; y: number };
        if (momentum) {
          vel.current = { x: 0.86 * vel.current.x - eta * g.x, y: 0.86 * vel.current.y - eta * g.y };
          step = { x: cur.x + vel.current.x, y: cur.y + vel.current.y };
        } else {
          step = { x: cur.x - eta * g.x, y: cur.y - eta * g.y };
        }
        const next = { x: Math.max(-3.2, Math.min(3.2, step.x)), y: Math.max(-3, Math.min(3, step.y)) };
        if (Math.hypot(next.x - P0.x, next.y - P0.y) < 0.02 || prev.length > 240) {
          setRunning(false);
          return prev;
        }
        return [...prev, next];
      });
    }, 90);
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, eta, momentum]);

  const last = path[path.length - 1];
  const loss = L(last.x, last.y);

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "A tilted elliptical bowl and a real gradient-descent run — tune η and watch it converge, circle, or explode."}
      eyebrow="Calculus"
      tone="var(--dv-viz-2)"
      toolbar={
        <>
          <button
            type="button"
            onClick={() => setRunning(!running)}
            className={`rounded-lg border px-3 py-1 text-[11px] font-semibold transition-colors ${running ? "border-danger-border bg-danger-bg text-danger-text" : "border-viz-4/50 bg-viz-4/12 text-viz-4"}`}
            aria-pressed={running}
          >
            {running ? "⏸ pause" : "▶ run descent"}
          </button>
          <button
            type="button"
            onClick={() => {
              setPath([{ x: -2.2, y: 1.8 }]);
              vel.current = { x: 0, y: 0 };
              setRunning(false);
            }}
            className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-3 hover:text-ink"
          >
            reset
          </button>
          <Chip active={momentum} onClick={() => setMomentum(!momentum)}>momentum 0.86</Chip>
        </>
      }
    >
      <FormulaBar
        tex={`\\nabla L = \\begin{pmatrix}${nfmt(gradL(last.x, last.y).x, 2)} \\\\ ${nfmt(gradL(last.y, last.y).y, 2)}\\end{pmatrix} \\quad \\eta = ${nfmt(eta, 2)} \\quad L = ${nfmt(loss, 4)}`}
        note={`step ${path.length} · distance to minimum ${nfmt(Math.hypot(last.x - P0.x, last.y - P0.y), 3)}`}
      />
      <ParamGrid>
        <ParamRow label="learning rate" tex="\\eta" value={eta} min={0.02} max={1.4} step={0.02} onChange={setEta} accent="accent-viz-4" />
      </ParamGrid>
      <GkPlot xMin={-3.4} xMax={3.4} yMin={-3} yMax={3} xLabel="w₁" yLabel="w₂" aspect={1.2} grid="standard" ariaLabel="Gradient descent on an elliptical loss surface">
        {(m) => {
          const levels = Array.from({ length: 8 }, (_, i) => (i + 1) ** 1.6 * 0.4);
          return (
            <>
              {/* contours (numerically built ellipses via the quadratic form) */}
              {levels.map((c, li) => (
                <path
                  key={li}
                  d={Array.from({ length: 90 }, (_, i) => {
                    const th = (i / 89) * Math.PI * 2;
                    // parametrize the quadratic form and rescale to level c: sample then scale
                    const q = { x: Math.cos(th) * Math.sqrt(c / alpha), y: Math.sin(th) * Math.sqrt(c / beta) };
                    // rotate to the cross-term principal axes (approximate visually by mixing)
                    const mx = q.x + (cross / (2 * Math.sqrt(alpha * beta))) * q.y * 0.5;
                    const my = q.y + (cross / (2 * Math.sqrt(alpha * beta))) * q.x * 0.5;
                    return `${i ? "L" : "M"} ${m.toX(P0.x + mx).toFixed(1)} ${m.toY(P0.y + my).toFixed(1)}`;
                  }).join(" ") + " Z"}
                  fill="none"
                  stroke={C.b}
                  strokeWidth={0.7}
                  opacity={0.4}
                />
              ))}
              {/* the minimum */}
              <GlowDot cx={m.toX(P0.x)} cy={m.toY(P0.y)} color={C.good} r={6} active label="minimum" focusable />
              {/* the descent path */}
              {path.length > 1 && (
                <path
                  d={path.map((p, i) => `${i ? "L" : "M"} ${m.toX(p.x).toFixed(1)} ${m.toY(p.y).toFixed(1)}`).join(" ")}
                  fill="none"
                  stroke={C.warn}
                  strokeWidth={2.2}
                  opacity={0.95}
                />
              )}
              {path.length > 1 && path.map((p, i) => (i % Math.max(1, Math.floor(path.length / 18)) === 0 || i === path.length - 1 ? (
                <GlowDot key={i} cx={m.toX(p.x)} cy={m.toY(p.y)} r={i === path.length - 1 ? 5 : 3} color={i === path.length - 1 ? C.warn : C.dim} active={i === path.length - 1} label={`step ${i}: L = ${nfmt(L(p.x, p.y), 3)}`} />
              ) : null))}
            </>
          );
        }}
      </GkPlot>
      <GkReadouts
        cols={4}
        items={[
          { label: "steps taken", value: String(path.length - 1) },
          { label: "current loss", value: nfmt(loss, 4) },
          { label: "distance to min", value: nfmt(Math.hypot(last.x - P0.x, last.y - P0.y), 4) },
          { label: "stability", value: eta > 1.1 ? "diverging — η too large" : eta > 0.8 ? "oscillating" : "converging" },
        ]}
      />
    </GkFrame>
  );
}
