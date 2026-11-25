"use client";

/**
 * mathkit/algebra.tsx — the algebra lab collection.
 *
 * LinearExplorer · QuadraticExplorer · PolynomialExplorer ·
 * ExponentialExplorer · LogarithmExplorer · TransformationStudio ·
 * IntersectionLab
 *
 * Every plotted point, root, vertex and intersection is computed from the
 * current coefficient values; the KaTeX formula bar re-typesets on each
 * change so notation and state can never disagree.
 */

import { useMemo, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  AnimatedLine,
  CrosshairX,
  GkFrame,
  GkPlot,
  GkReadouts,
  GkTip,
  GlowDot,
  useGkSurface,
  type GkMap,
} from "../graphkit/frame";
import { seriesFor } from "../graphkit/tokens";
import { fmt, seeded } from "../graphkit/tokens";
import { FormulaBar } from "./mathtex";
import { Chip, ParamGrid, ParamRow, Seg, Verdict, nfmt, signed } from "./controls";

const SIGN = (v: number) => (v >= 0 ? "" : "−");
const coefTex = (v: number, digits = 2) => {
  const s = Math.abs(v) < 10 ** -(digits + 1) ? "0" : Math.abs(v).toFixed(digits).replace(/\.?0+$/, "");
  return `${v < 0 ? " - " : " + "}${s}`;
};
const leadTex = (v: number, digits = 2) => {
  const s = Math.abs(v).toFixed(digits).replace(/\.?0+$/, "");
  return v < 0 ? `-${s}` : s;
};

// ---------------------------------------------------------------------------
// 1 · LinearExplorer — y = mx + b
// ---------------------------------------------------------------------------

export function LinearExplorer({ title = "Linear functions", subtitle }: { title?: string; subtitle?: string }) {
  const mode = useGkSurface();
  const ramp = seriesFor(mode);
  const [m, setM] = useState(1.5);
  const [b, setB] = useState(-2);
  const f = (x: number) => m * x + b;
  const xInt = m !== 0 ? -b / m : null;
  const angle = (Math.atan(m) * 180) / Math.PI;

  // slope triangle: one unit of run from x=1
  const x0 = 1;
  const y0 = f(x0);
  const y1 = f(x0 + 1);

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "Slope as rise over run, made physical: drag m and watch the triangle."}
      eyebrow="Algebra"
      tone="var(--dv-viz-2)"
    >
      <FormulaBar tex={`y = ${leadTex(m)}x${coefTex(b)}`} note={`slope ${nfmt(m, 2)} · intercept ${nfmt(b, 2)}`} />
      <ParamGrid>
        <ParamRow label="slope" tex="m" value={m} min={-5} max={5} step={0.1} onChange={setM} />
        <ParamRow label="y-intercept" tex="b" value={b} min={-8} max={8} step={0.25} onChange={setB} />
      </ParamGrid>
      <GkPlot
        xMin={-8}
        xMax={8}
        yMin={-10}
        yMax={10}
        xLabel="x"
        yLabel="y"
        aspect={1.35}
        grid="fine"
        ariaLabel={`Line y = ${m} x + ${b}`}
        overlay={(mm) => (
          <>
            <GkTip px={mm.toX(6)} py={mm.toY(f(6))} W={mm.W} H={mm.H}>
              <span className="text-slate-400">f(6)</span>
              <div className="text-white">{nfmt(f(6), 2)}</div>
            </GkTip>
          </>
        )}
      >
        {(mm) => (
          <>
            <AnimatedLine
              d={`M ${mm.toX(-8)} ${mm.toY(f(-8))} L ${mm.toX(8)} ${mm.toY(f(8))}`}
              color={ramp[0]}
              width={2.4}
            />
            {/* slope triangle */}
            <path
              d={`M ${mm.toX(x0)} ${mm.toY(y0)} L ${mm.toX(x0 + 1)} ${mm.toY(y0)} L ${mm.toX(x0 + 1)} ${mm.toY(y1)}`}
              fill={ramp[3]}
              opacity={0.22}
              stroke={ramp[3]}
              strokeWidth={1.4}
              strokeDasharray="4 3"
            />
            <text x={(mm.toX(x0) + mm.toX(x0 + 1)) / 2} y={mm.toY(y0) + 13} textAnchor="middle" className="fill-current font-mono text-[9px]" style={{ fill: "#8A93A8" }}>
              run 1
            </text>
            <text x={mm.toX(x0 + 1) + 6} y={(mm.toY(y0) + mm.toY(y1)) / 2 + 3} className="fill-current font-mono text-[9px]" style={{ fill: "#8A93A8" }}>
              rise {nfmt(m, 2)}
            </text>
            {/* intercepts */}
            <GlowDot cx={mm.toX(0)} cy={mm.toY(b)} color={ramp[3]} r={4.5} active label={`y-intercept (0, ${nfmt(b, 2)})`} focusable />
            {xInt !== null && Math.abs(xInt) <= 8 && (
              <GlowDot cx={mm.toX(xInt)} cy={mm.toY(0)} color={ramp[4]} r={4.5} label={`x-intercept (${nfmt(xInt, 2)}, 0)`} focusable />
            )}
          </>
        )}
      </GkPlot>
      <GkReadouts
        items={[
          { label: "y-intercept", value: `(0, ${nfmt(b, 2)})` },
          { label: "x-intercept", value: xInt !== null ? `(${nfmt(xInt, 2)}, 0)` : "none (m = 0)" },
          { label: "inclination", value: `${nfmt(angle, 1)}°` },
          { label: "direction", value: m > 0 ? "increasing ↗" : m < 0 ? "decreasing ↘" : "horizontal →" },
        ]}
      />
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 2 · QuadraticExplorer — y = ax² + bx + c
// ---------------------------------------------------------------------------

export function QuadraticExplorer({ title = "Quadratic functions", subtitle }: { title?: string; subtitle?: string }) {
  const mode = useGkSurface();
  const ramp = seriesFor(mode);
  const [a, setA] = useState(0.5);
  const [b, setB] = useState(-1);
  const [c, setC] = useState(-3);
  const [showFocus, setShowFocus] = useState(false);

  const xv = -b / (2 * a);
  const yv = a * xv * xv + b * xv + c;
  const disc = b * b - 4 * a * c;
  const roots = disc > 0 ? [(-b - Math.sqrt(disc)) / (2 * a), (-b + Math.sqrt(disc)) / (2 * a)] : disc === 0 ? [xv] : [];
  const focusY = yv + 1 / (4 * a);
  const f = (x: number) => a * x * x + b * x + c;

  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i <= 300; i++) {
    const x = -8 + (16 * i) / 300;
    const y = f(x);
    if (y > -14 && y < 14) pts.push({ x, y });
  }

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "Vertex, roots and the discriminant — all recomputed live from the coefficients."}
      eyebrow="Algebra"
      tone="var(--dv-viz-2)"
      toolbar={
        <Chip active={showFocus} onClick={() => setShowFocus(!showFocus)}>
          focus · directrix
        </Chip>
      }
    >
      <FormulaBar
        tex={`y = ${leadTex(a)}x^2${coefTex(b)}x${coefTex(c)}`}
        note={`discriminant Δ = ${nfmt(disc, 2)}`}
      />
      <ParamGrid>
        <ParamRow label="curvature" tex="a" value={a} min={-2} max={2} step={0.1} onChange={(v) => setA(v === 0 ? 0.1 : v)} />
        <ParamRow label="tilt" tex="b" value={b} min={-6} max={6} step={0.25} onChange={setB} />
        <ParamRow label="lift" tex="c" value={c} min={-6} max={6} step={0.25} onChange={setC} />
      </ParamGrid>
      <GkPlot xMin={-8} xMax={8} yMin={-10} yMax={10} xLabel="x" yLabel="y" aspect={1.35} grid="fine" ariaLabel={`Parabola with a=${a}, b=${b}, c=${c}`}>
        {(mm) => (
          <>
            <AnimatedLine d={pts.map((p, i) => `${i ? "L" : "M"} ${mm.toX(p.x).toFixed(1)} ${mm.toY(p.y).toFixed(1)}`).join(" ")} color={ramp[0]} width={2.4} />
            {/* axis of symmetry */}
            <line x1={mm.toX(xv)} y1={mm.toY(-10)} x2={mm.toX(xv)} y2={mm.toY(10)} stroke={ramp[2]} strokeWidth={1.2} strokeDasharray="5 4" opacity={0.7} />
            {showFocus && (
              <>
                <line x1={mm.toX(-8)} y1={mm.toY(focusY)} x2={mm.toX(8)} y2={mm.toY(focusY)} stroke={ramp[5]} strokeWidth={1} strokeDasharray="2 4" opacity={0.7} />
                <GlowDot cx={mm.toX(xv)} cy={mm.toY(focusY)} color={ramp[5]} r={4} label={`focus (0-offset) y=${nfmt(focusY, 2)}`} focusable />
                <text x={mm.toX(xv) + 8} y={mm.toY(focusY) - 6} className="fill-current font-mono text-[9px]" style={{ fill: "#C99446" }}>
                  focus
                </text>
                <text x={mm.toX(6.6)} y={mm.toY(focusY) - 6} className="fill-current font-mono text-[9px]" style={{ fill: "#C99446" }}>
                  directrix
                </text>
              </>
            )}
            <GlowDot cx={mm.toX(xv)} cy={mm.toY(yv)} color={ramp[2]} r={5} active label={`vertex (${nfmt(xv, 2)}, ${nfmt(yv, 2)})`} focusable />
            {roots.map((r, i) => (
              <GlowDot key={i} cx={mm.toX(r)} cy={mm.toY(0)} color={ramp[4]} r={4.5} label={`root x = ${nfmt(r, 3)}`} focusable />
            ))}
          </>
        )}
      </GkPlot>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {disc > 0 ? (
          <Verdict tone="good" tex={`\\Delta = ${nfmt(disc, 2)} > 0`}>two real roots</Verdict>
        ) : disc === 0 ? (
          <Verdict tone="warn" tex={`\\Delta = 0`}>one repeated root</Verdict>
        ) : (
          <Verdict tone="bad" tex={`\\Delta = ${nfmt(disc, 2)} < 0`}>no real roots</Verdict>
        )}
        <GkReadouts
          cols={4}
          items={[
            { label: "vertex", value: `(${nfmt(xv, 2)}, ${nfmt(yv, 2)})` },
            { label: "axis", value: `x = ${nfmt(xv, 2)}` },
            { label: "roots", value: roots.length === 2 ? `${nfmt(Math.min(...roots), 3)}, ${nfmt(Math.max(...roots), 3)}` : roots.length === 1 ? nfmt(roots[0], 3) : "complex" },
            { label: "opens", value: a > 0 ? "upward ∪" : "downward ∩" },
          ]}
        />
      </div>
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 3 · PolynomialExplorer
// ---------------------------------------------------------------------------

const POLY_PRESETS = {
  cubic: { tex: "a_3x^3 + a_2x^2 + a_1x + a_0", label: "cubic", n: 4 },
  quartic: { tex: "a_4x^4 + \\cdots + a_0", label: "quartic", n: 5 },
} as const;

export function PolynomialExplorer({ title = "Polynomial functions", subtitle }: { title?: string; subtitle?: string }) {
  const mode = useGkSurface();
  const ramp = seriesFor(mode);
  const [degree, setDegree] = useState<"cubic" | "quartic">("cubic");
  const [coefs, setCoefs] = useState([0.25, -0.5, -1.5, 1, 0]); // [a0..a4]
  const n = POLY_PRESETS[degree].n;
  const f = (x: number) => {
    let y = 0;
    for (let k = 0; k < n; k++) y += coefs[k] * Math.pow(x, k);
    return y;
  };
  const f1 = (x: number) => {
    let y = 0;
    for (let k = 1; k < n; k++) y += k * coefs[k] * Math.pow(x, k - 1);
    return y;
  };
  const f2 = (x: number) => {
    let y = 0;
    for (let k = 2; k < n; k++) y += k * (k - 1) * coefs[k] * Math.pow(x, k - 2);
    return y;
  };

  // critical points: sign changes of f′, refined by bisection (real numerics)
  const crit = useMemo(() => {
    const out: Array<{ x: number; y: number; kind: "max" | "min" }> = [];
    const N = 800;
    const xs: number[] = [];
    for (let i = 0; i <= N; i++) xs.push(-6 + (12 * i) / N);
    for (let i = 0; i < N; i++) {
      const d1 = f1(xs[i]);
      const d2 = f1(xs[i + 1]);
      if (d1 === 0 || d1 * d2 < 0) {
        let lo = xs[i];
        let hi = xs[i + 1];
        for (let k = 0; k < 60; k++) {
          const mid = (lo + hi) / 2;
          if (f1(lo) * f1(mid) <= 0) hi = mid;
          else lo = mid;
        }
        const x = (lo + hi) / 2;
        if (Math.abs(f1(x)) < 0.05 && f(x) > -12 && f(x) < 12 && !out.some((o) => Math.abs(o.x - x) < 0.05)) {
          out.push({ x, y: f(x), kind: f2(x) < 0 ? "max" : "min" });
        }
      }
    }
    return out.slice(0, 5);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coefs, n]);

  const inflection = n >= 3 && coefs[2] !== 0 && n === 4 ? -coefs[2] / (3 * coefs[3]) : null;

  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i <= 400; i++) {
    const x = -6 + (12 * i) / 400;
    const y = f(x);
    if (y > -12 && y < 12) pts.push({ x, y });
  }

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "Critical points are found numerically: f′ changes sign, bisected to six decimals."}
      eyebrow="Algebra"
      tone="var(--dv-viz-2)"
      toolbar={<Seg value={degree} options={[{ value: "cubic", label: "cubic" }, { value: "quartic", label: "quartic" }]} onChange={setDegree} label="Degree" />}
    >
      <FormulaBar
        tex={`y = ${Array.from({ length: n }, (_, k) => {
          const c = coefs[n - 1 - k];
          if (Math.abs(c) < 1e-9) return "";
          const p = n - 1 - k;
          return `${k === 0 ? leadTex(c) : coefTex(c)}${p > 0 ? `x${p > 1 ? `^${p}` : ""}` : ""}`;
        }).filter(Boolean).join("") || "0"}`}
        note={`${crit.length} critical point${crit.length === 1 ? "" : "s"}`}
      />
      <ParamGrid>
        {Array.from({ length: n }, (_, k) => {
          const p = n - 1 - k;
          return (
            <ParamRow
              key={p}
              label={`coefficient`}
              tex={n === 4 ? `a_{${p}}` : `a_{${p}}`}
              value={coefs[p]}
              min={-2}
              max={2}
              step={0.05}
              onChange={(v) => setCoefs((prev) => prev.map((c, i) => (i === p ? v : c)))}
            />
          );
        })}
      </ParamGrid>
      <GkPlot xMin={-6} xMax={6} yMin={-10} yMax={10} xLabel="x" yLabel="y" aspect={1.45} grid="fine" ariaLabel="Polynomial explorer">
        {(mm) => (
          <>
            <AnimatedLine d={pts.map((p, i) => `${i ? "L" : "M"} ${mm.toX(p.x).toFixed(1)} ${mm.toY(p.y).toFixed(1)}`).join(" ")} color={ramp[0]} width={2.4} />
            {crit.map((c, i) => (
              <g key={i}>
                <GlowDot cx={mm.toX(c.x)} cy={mm.toY(c.y)} color={c.kind === "max" ? ramp[5] : ramp[4]} r={5} active label={`${c.kind} at x=${nfmt(c.x, 2)}`} focusable />
                <text x={mm.toX(c.x) + 9} y={mm.toY(c.y) - 8} className="fill-current font-mono text-[9px]" style={{ fill: c.kind === "max" ? "#C99446" : "#4FA37E" }}>
                  {c.kind} {nfmt(c.x, 2)}
                </text>
              </g>
            ))}
            {inflection !== null && Math.abs(inflection) <= 6 && f(inflection) > -10 && f(inflection) < 10 && (
              <>
                <circle cx={mm.toX(inflection)} cy={mm.toY(f(inflection))} r={5} fill="none" stroke={ramp[2]} strokeWidth={1.6} strokeDasharray="3 2" />
                <text x={mm.toX(inflection) + 9} y={mm.toY(f(inflection)) + 14} className="fill-current font-mono text-[9px]" style={{ fill: "#A98BDF" }}>
                  inflection
                </text>
              </>
            )}
          </>
        )}
      </GkPlot>
      <GkReadouts
        cols={4}
        items={[
          { label: "degree", value: String(n - 1) },
          { label: "critical points", value: crit.map((c) => nfmt(c.x, 2)).join(", ") || "none" },
          { label: "end behaviour →", value: coefs[n - 1] > 0 ? "+∞" : "−∞" },
          { label: "end behaviour ←", value: (n - 1) % 2 === 1 ? (coefs[n - 1] > 0 ? "−∞" : "+∞") : coefs[n - 1] > 0 ? "+∞" : "−∞" },
        ]}
      />
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 4 · ExponentialExplorer — y = a·bˣ + c
// ---------------------------------------------------------------------------

export function ExponentialExplorer({ title = "Exponential functions", subtitle }: { title?: string; subtitle?: string }) {
  const mode = useGkSurface();
  const ramp = seriesFor(mode);
  const [a, setA] = useState(1);
  const [b, setB] = useState(1.6);
  const [c, setC] = useState(0);
  const [compareLinear, setCompareLinear] = useState(false);
  const f = (x: number) => a * Math.pow(b, x) + c;
  const doubling = b > 1 ? Math.log(2) / Math.log(b) : b < 1 && b > 0 ? Math.log(0.5) / Math.log(b) : null;

  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i <= 300; i++) {
    const x = -4 + (10 * i) / 300;
    const y = f(x);
    if (y > -12 && y < 14) pts.push({ x, y });
  }

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "Growth factor b beats any straight line — eventually. The doubling time is live."}
      eyebrow="Algebra"
      tone="var(--dv-viz-2)"
      toolbar={
        <Chip active={compareLinear} onClick={() => setCompareLinear(!compareLinear)}>
          compare linear
        </Chip>
      }
    >
      <FormulaBar tex={`y = ${leadTex(a)}\\cdot ${leadTex(b)}^{\\,x}${coefTex(c)}`} note={b > 1 ? "exponential growth" : b < 1 ? "exponential decay" : "constant"} />
      <ParamGrid>
        <ParamRow label="initial scale" tex="a" value={a} min={0.25} max={3} step={0.05} onChange={setA} />
        <ParamRow label="growth factor" tex="b" value={b} min={0.25} max={3} step={0.05} onChange={setB} />
        <ParamRow label="shift" tex="c" value={c} min={-4} max={4} step={0.25} onChange={setC} />
      </ParamGrid>
      <GkPlot xMin={-4} xMax={6} yMin={-6} yMax={12} xLabel="x" yLabel="y" aspect={1.5} grid="fine" ariaLabel={`Exponential y = ${a}·${b}^x + ${c}`}>
        {(mm) => (
          <>
            {compareLinear && <AnimatedLine d={`M ${mm.toX(-4)} ${mm.toY(a * -4 + c)} L ${mm.toX(6)} ${mm.toY(a * 6 + c)}`} color={ramp[5]} width={1.6} dash="6 5" />}
            <AnimatedLine d={pts.map((p, i) => `${i ? "L" : "M"} ${mm.toX(p.x).toFixed(1)} ${mm.toY(p.y).toFixed(1)}`).join(" ")} color={ramp[0]} width={2.4} />
            <line x1={mm.toX(-4)} y1={mm.toY(c)} x2={mm.toX(6)} y2={mm.toY(c)} stroke={ramp[3]} strokeWidth={1.2} strokeDasharray="5 4" opacity={0.8} />
            <text x={mm.toX(5.1)} y={mm.toY(c) - 7} className="fill-current font-mono text-[9px]" style={{ fill: "#57BDCE" }}>
              asymptote y = {nfmt(c, 2)}
            </text>
            <GlowDot cx={mm.toX(0)} cy={mm.toY(f(0))} color={ramp[3]} r={4.5} active label={`y-intercept (0, ${nfmt(f(0), 2)})`} focusable />
            <GlowDot cx={mm.toX(1)} cy={mm.toY(f(1))} color={ramp[0]} r={4.5} label={`f(1) = ${nfmt(f(1), 2)} (×${nfmt(b, 2)} per unit)`} focusable />
          </>
        )}
      </GkPlot>
      <GkReadouts
        cols={4}
        items={[
          { label: "y-intercept", value: `a + c = ${nfmt(a + c, 2)}` },
          { label: "f(1) / f(0) ratio", value: `×${nfmt(b, 3)}` },
          { label: doubling !== null ? (b > 1 ? "doubling time" : "half-life") : "—", value: doubling !== null ? `${nfmt(Math.abs(doubling), 3)} units` : "—" },
          { label: "asymptote", value: `y = ${nfmt(c, 2)}` },
        ]}
      />
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 5 · LogarithmExplorer — y = log_b(x), inverse of bˣ
// ---------------------------------------------------------------------------

export function LogarithmExplorer({ title = "Logarithmic functions", subtitle }: { title?: string; subtitle?: string }) {
  const mode = useGkSurface();
  const ramp = seriesFor(mode);
  const [b, setB] = useState(2);
  const [showInverse, setShowInverse] = useState(true);
  const base = Math.abs(b - 1) < 0.12 ? 2 : b; // b = 1 is undefined — snap away
  const f = (x: number) => Math.log(x) / Math.log(base);
  const g = (x: number) => Math.pow(base, x);

  const logPts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i <= 400; i++) {
    const x = 0.02 + (12 * i) / 400;
    const y = f(x);
    if (y > -10 && y < 10) logPts.push({ x, y });
  }
  const expPts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i <= 200; i++) {
    const x = -6 + (12 * i) / 200;
    const y = g(x);
    if (y > 0 && y < 12) expPts.push({ x, y });
  }

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "A logarithm asks “b to what power gives x?” — its mirror image across y = x is bˣ."}
      eyebrow="Algebra"
      tone="var(--dv-viz-2)"
      toolbar={
        <Chip active={showInverse} onClick={() => setShowInverse(!showInverse)}>
          show inverse bˣ
        </Chip>
      }
    >
      <FormulaBar tex={`y = \\log_{${leadTex(base)}}(x)`} note={`domain x > 0 · base ${nfmt(base, 2)}`} />
      <ParamGrid>
        <ParamRow label="base" tex="b" value={base} min={0.25} max={5} step={0.05} onChange={setB} />
      </ParamGrid>
      <GkPlot xMin={-6} xMax={8} yMin={-8} yMax={8} xLabel="x" yLabel="y" aspect={1.35} grid="fine" ariaLabel={`Logarithm base ${base} with inverse`}>
        {(mm) => (
          <>
            {showInverse && <AnimatedLine d={expPts.map((p, i) => `${i ? "L" : "M"} ${mm.toX(p.x).toFixed(1)} ${mm.toY(p.y).toFixed(1)}`).join(" ")} color={ramp[5]} width={2} dash="7 4" />}
            <AnimatedLine d={`M ${mm.toX(-6)} ${mm.toY(-6)} L ${mm.toX(8)} ${mm.toY(8)}`} color={ramp[3]} width={1.3} dash="3 4" />
            <AnimatedLine d={logPts.map((p, i) => `${i ? "L" : "M"} ${mm.toX(p.x).toFixed(1)} ${mm.toY(p.y).toFixed(1)}`).join(" ")} color={ramp[0]} width={2.4} />
            {/* key anchor points */}
            <GlowDot cx={mm.toX(1)} cy={mm.toY(0)} color={ramp[4]} r={4.5} label="log_b(1) = 0 for every base" focusable />
            {base > 0.05 && base < 8 && <GlowDot cx={mm.toX(base)} cy={mm.toY(1)} color={ramp[2]} r={4.5} active label={`log_b(b) = 1 → (${nfmt(base, 2)}, 1)`} focusable />}
            {showInverse && base < 8 && <GlowDot cx={mm.toX(1)} cy={mm.toY(base)} color={ramp[5]} r={4.5} label={`b^1 = ${nfmt(base, 2)}`} focusable />}
          </>
        )}
      </GkPlot>
      <GkReadouts
        cols={4}
        items={[
          { label: "log_b(1)", value: "0 (always)" },
          { label: "log_b(b)", value: "1 (always)" },
          { label: "log_b(0)", value: "undefined → −∞" },
          { label: "vertical asymptote", value: "x = 0" },
        ]}
      />
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 6 · TransformationStudio — a·f(x − h) + k
// ---------------------------------------------------------------------------

const PARENTS = {
  square: { tex: "x^2", f: (x: number) => x * x, label: "x²" },
  sqrt: { tex: "\\sqrt{x}", f: (x: number) => Math.sqrt(Math.max(x, 0)), label: "√x" },
  abs: { tex: "|x|", f: Math.abs, label: "|x|" },
  cube: { tex: "x^3", f: (x: number) => x * x * x / 4, label: "x³/4" },
  reciprocal: { tex: "1/x", f: (x: number) => (Math.abs(x) < 0.15 ? NaN : 1 / x), label: "1/x" },
} as const;
type ParentKey = keyof typeof PARENTS;

export function TransformationStudio({ title = "Function transformations", subtitle }: { title?: string; subtitle?: string }) {
  const mode = useGkSurface();
  const ramp = seriesFor(mode);
  const [parent, setParent] = useState<ParentKey>("square");
  const [a, setA] = useState(1);
  const [h, setH] = useState(2);
  const [k, setK] = useState(-1);
  const p = PARENTS[parent];
  const F = (x: number) => a * p.f(x - h) + k;

  const parentPts: Array<{ x: number; y: number }> = [];
  const childPts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i <= 400; i++) {
    const x = -8 + (16 * i) / 400;
    const py = p.f(x);
    const cy = F(x);
    if (Number.isFinite(py) && py > -10 && py < 10) parentPts.push({ x, y: py });
    if (Number.isFinite(cy) && cy > -10 && cy < 10) childPts.push({ x, y: cy });
  }
  const sampleX = 3;
  const sampleParentY = p.f(sampleX + h); // the source point that maps forward
  const sampleChildY = F(sampleX);

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "The parent curve stays as a ghost; a, h and k stretch, shift and lift it."}
      eyebrow="Algebra"
      tone="var(--dv-viz-2)"
      toolbar={
        <Seg
          value={parent}
          options={Object.entries(PARENTS).map(([value, v]) => ({ value: value as ParentKey, label: v.label }))}
          onChange={setParent}
          label="Parent function"
        />
      }
    >
      <FormulaBar
        tex={`y = ${Math.abs(a) === 1 ? (a < 0 ? "-" : "") : leadTex(a)}\\,f(x${signed(-h)})${signed(k)} \\quad f(x) = ${p.tex}`}
        note={`stretch ×${nfmt(Math.abs(a), 2)}${a < 0 ? " + reflect" : ""} · right ${nfmt(h, 1)} · up ${nfmt(k, 1)}`}
      />
      <ParamGrid>
        <ParamRow label="vertical stretch" tex="a" value={a} min={-3} max={3} step={0.1} onChange={setA} />
        <ParamRow label="horizontal shift" tex="h" value={h} min={-5} max={5} step={0.25} onChange={setH} />
        <ParamRow label="vertical shift" tex="k" value={k} min={-5} max={5} step={0.25} onChange={setK} />
      </ParamGrid>
      <GkPlot xMin={-8} xMax={8} yMin={-9} yMax={9} xLabel="x" yLabel="y" aspect={1.4} grid="fine" ariaLabel="Transformation studio">
        {(mm) => (
          <>
            <AnimatedLine d={parentPts.map((q, i) => `${i ? "L" : "M"} ${mm.toX(q.x).toFixed(1)} ${mm.toY(q.y).toFixed(1)}`).join(" ")} color={ramp[3]} width={1.5} dash="6 5" />
            <AnimatedLine d={childPts.map((q, i) => `${i ? "L" : "M"} ${mm.toX(q.x).toFixed(1)} ${mm.toY(q.y).toFixed(1)}`).join(" ")} color={ramp[0]} width={2.4} />
            {/* mapping arrow from a parent point to its image */}
            {Number.isFinite(sampleChildY) && Number.isFinite(sampleParentY) && Math.abs(sampleParentY) < 9 && Math.abs(sampleChildY) < 9 && (
              <g>
                <line
                  x1={mm.toX(sampleX + h)}
                  y1={mm.toY(sampleParentY)}
                  x2={mm.toX(sampleX)}
                  y2={mm.toY(sampleChildY)}
                  stroke={ramp[2]}
                  strokeWidth={1.6}
                  markerEnd=""
                  opacity={0.85}
                />
                <GlowDot cx={mm.toX(sampleX + h)} cy={mm.toY(sampleParentY)} color={ramp[3]} r={4} label="parent point" focusable />
                <GlowDot cx={mm.toX(sampleX)} cy={mm.toY(sampleChildY)} color={ramp[2]} r={4.5} active label="transformed point" focusable />
                <text x={mm.toX(sampleX) + 8} y={mm.toY(sampleChildY) + 16} className="fill-current font-mono text-[9px]" style={{ fill: "#A98BDF" }}>
                  (3, {nfmt(sampleChildY, 2)})
                </text>
              </g>
            )}
          </>
        )}
      </GkPlot>
      <GkReadouts
        cols={4}
        items={[
          { label: "parent f(3+h)", value: nfmt(sampleParentY, 2) },
          { label: "image a·f(3−h)+k", value: nfmt(sampleChildY, 2) },
          { label: "reflection", value: a < 0 ? "across x-axis" : "none" },
          { label: "order note", value: "shifts inside f act backwards" },
        ]}
      />
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 7 · IntersectionLab — where f and g meet
// ---------------------------------------------------------------------------

function findIntersections(f: (x: number) => number, g: (x: number) => number, xMin: number, xMax: number): Array<{ x: number; y: number }> {
  const out: Array<{ x: number; y: number }> = [];
  const N = 600;
  let prev = f(xMin) - g(xMin);
  for (let i = 1; i <= N; i++) {
    const x = xMin + ((xMax - xMin) * i) / N;
    const d = f(x) - g(x);
    if (prev === 0 || prev * d < 0) {
      let lo = x - (xMax - xMin) / N;
      let hi = x;
      const fl = (t: number) => f(t) - g(t);
      for (let k = 0; k < 60; k++) {
        const mid = (lo + hi) / 2;
        if (fl(lo) * fl(mid) <= 0) hi = mid;
        else lo = mid;
      }
      const xr = (lo + hi) / 2;
      out.push({ x: xr, y: f(xr) });
    }
    prev = d;
  }
  return out.slice(0, 4);
}

export function IntersectionLab({ title = "Intersections of functions", subtitle }: { title?: string; subtitle?: string }) {
  const mode = useGkSurface();
  const ramp = seriesFor(mode);
  const [m, setM] = useState(0.8);
  const [bb, setBb] = useState(2);
  const [qa, setQa] = useState(0.4);
  const [qb, setQb] = useState(0);
  const [qc, setQc] = useState(-2);
  const f = (x: number) => m * x + bb;
  const g = (x: number) => qa * x * x + qb * x + qc;
  const xMin = -8;
  const xMax = 8;
  const roots = useMemo(() => findIntersections(f, g, xMin, xMax), [m, bb, qa, qb, qc]); // eslint-disable-line react-hooks/exhaustive-deps

  const curve = (fn: (x: number) => number) => {
    const pts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i <= 360; i++) {
      const x = xMin + ((xMax - xMin) * i) / 360;
      const y = fn(x);
      if (y > -12 && y < 12) pts.push({ x, y });
    }
    return pts;
  };

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "Intersection points are solved numerically (bisection to 1e-6), then marked exactly."}
      eyebrow="Algebra"
      tone="var(--dv-viz-2)"
    >
      <FormulaBar tex={`f(x) = ${leadTex(m)}x${coefTex(bb)} \\qquad g(x) = ${leadTex(qa)}x^2${coefTex(qb)}x${coefTex(qc)}`} note={`${roots.length} intersection${roots.length === 1 ? "" : "s"}`} />
      <ParamGrid>
        <ParamRow label="line slope" tex="m" value={m} min={-3} max={3} step={0.1} onChange={setM} />
        <ParamRow label="line intercept" tex="b" value={bb} min={-5} max={5} step={0.25} onChange={setBb} />
        <ParamRow label="curve a" tex="a" value={qa} min={-1.5} max={1.5} step={0.05} onChange={(v) => setQa(v === 0 ? 0.05 : v)} />
        <ParamRow label="curve b" tex="b" value={qb} min={-3} max={3} step={0.1} onChange={setQb} />
        <ParamRow label="curve c" tex="c" value={qc} min={-5} max={5} step={0.25} onChange={setQc} />
      </ParamGrid>
      <GkPlot xMin={xMin} xMax={xMax} yMin={-10} yMax={10} xLabel="x" yLabel="y" aspect={1.45} grid="fine" ariaLabel="Intersection lab">
        {(mm) => (
          <>
            <AnimatedLine d={curve(g).map((p, i) => `${i ? "L" : "M"} ${mm.toX(p.x).toFixed(1)} ${mm.toY(p.y).toFixed(1)}`).join(" ")} color={ramp[5]} width={2.2} />
            <AnimatedLine d={`M ${mm.toX(xMin)} ${mm.toY(f(xMin))} L ${mm.toX(xMax)} ${mm.toY(f(xMax))}`} color={ramp[0]} width={2.2} />
            {roots.map((r, i) => (
              <g key={i}>
                <GlowDot cx={mm.toX(r.x)} cy={mm.toY(r.y)} color={ramp[4]} r={6} active label={`(${nfmt(r.x, 3)}, ${nfmt(r.y, 3)})`} focusable />
                <text x={mm.toX(r.x) + 10} y={mm.toY(r.y) - 10} className="fill-current font-mono text-[10px] font-semibold" style={{ fill: "#4FA37E" }}>
                  ({nfmt(r.x, 2)}, {nfmt(r.y, 2)})
                </text>
              </g>
            ))}
          </>
        )}
      </GkPlot>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {roots.length === 0 ? (
          <Verdict tone="bad">no real intersection — the line misses the parabola</Verdict>
        ) : (
          <Verdict tone="good" tex={`${roots.length}x`}>solutions of f(x) = g(x)</Verdict>
        )}
        {roots.length > 0 && (
          <GkReadouts
            cols={Math.min(roots.length, 4) as 2 | 3 | 4}
            items={roots.map((r, i) => ({ label: `x${roots.length > 1 ? i + 1 : ""}`, value: nfmt(r.x, 4) }))}
          />
        )}
      </div>
    </GkFrame>
  );
}
