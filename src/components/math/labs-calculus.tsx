"use client";

/**
 * Calculus lab: Newton's method root-finding, one tangent step at a time.
 *
 * (The former TangentExplorer / RiemannExplorer / GradientDescentLab demos
 * were retired in the visualization audit: their live equivalents are the
 * MathKit SecantToTangentLab / IntegralLab / OptimizationLab mounted by
 * LabHost — one implementation per concept instead of two.)
 */
import { useMemo, useState } from "react";
import { LabShell, Readout, PlotFrame, curvePaths } from "./plotframe";
import { sampleFunction, evalExpr, numericDerivative } from "@/lib/mathcourse/expr";
import { cleanNumber } from "@/lib/mathcourse/numeric";

// ---------------------------------------------------------------------------
export function NewtonLab() {
  const [expr, setExpr] = useState("x**2 - 4");
  const [xs, setXs] = useState<number[]>([5]);

  const xMin = -1, xMax = 6, yMin = -6, yMax = 10;
  const current = xs[xs.length - 1];
  const f = (x: number) => evalExpr(expr, { x });
  const fp = (x: number) => numericDerivative(expr, x);
  const next = (x: number) => x - f(x) / fp(x);
  const canStep = Number.isFinite(f(current)) && Math.abs(fp(current)) > 1e-9;

  return (
    <LabShell
      title="Newton's method, one step at a time"
      hint="Each step: slide down the tangent line to where it crosses zero, and repeat. Where calculus meets computing — this is how equation solvers actually work."
      onReset={() => { setExpr("x**2 - 4"); setXs([5]); }}
    >
      <PlotFrame xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} height={340} ariaLabel="Newton's method tangent steps converging to a root">
        {(m) => (
          <>
            {curvePaths(m, sampleFunction(expr, xMin, xMax, {}, 480)).map((d, i) => (
              <path key={i} d={d} fill="none" stroke="#7c3aed" strokeWidth={2.6} />
            ))}
            {xs.map((x, i) => {
              const s = fp(x);
              if (!Number.isFinite(s) || s === 0) return null;
              const y1 = f(x) + s * (xMin - x);
              const y2 = f(x) + s * (xMax - x);
              return (
                <g key={i}>
                  <line x1={m.toX(xMin)} y1={m.toY(y1)} x2={m.toX(xMax)} y2={m.toY(y2)} stroke="#d97706" strokeWidth={1.6} strokeDasharray="6 5" opacity={0.85 - i * 0.08} />
                  <circle cx={m.toX(x)} cy={m.toY(f(x))} r={4.5} fill="#d97706" opacity={0.5 + i * 0.08} />
                  {i > 0 && <line x1={m.toX(xs[i - 1])} y1={m.toY(0)} x2={m.toX(x)} y2={m.toY(f(x))} stroke="#059669" strokeWidth={1.4} opacity={0.7} />}
                </g>
              );
            })}
            <circle cx={m.toX(current)} cy={m.toY(f(current))} r={7} fill="white" stroke="#dc2626" strokeWidth={3} />
          </>
        )}
      </PlotFrame>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {[["x**2 - 4", "x² − 4"], ["cos(x) - x", "cos x − x"], ["x**3 - x - 2", "x³ − x − 2"]].map(([e, lbl]) => (
          <button key={e} type="button" onClick={() => { setExpr(e); setXs([5]); }}
            className={
              "rounded-md border px-3 py-1.5 text-xs font-medium transition-colors " +
              (expr === e ? "border-violet-500 bg-violet-50 text-violet-800 dark:bg-violet-950/50 dark:text-violet-300" : "border-border text-muted-foreground hover:text-foreground")
            }>{lbl}</button>
        ))}
        <button type="button" disabled={!canStep} onClick={() => setXs((s) => [...s, next(s[s.length - 1])])}
          className={
            "ml-auto rounded-md px-4 py-1.5 text-xs font-bold text-white transition-colors " +
            (canStep ? "bg-violet-600 hover:bg-violet-700" : "cursor-not-allowed bg-muted text-muted-foreground")
          }>
          Take a step (x ← x − f/f′)
        </button>
        <button type="button" onClick={() => setXs([xs[0]])}
          className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
          Start over
        </button>
      </div>
      <div className="mt-4">
        <Readout items={[
          { label: "Current x", value: cleanNumber(current, 6), tone: "good" },
          { label: "f(x)", value: cleanNumber(f(current), 6) },
          { label: "f′(x)", value: cleanNumber(fp(current), 6) },
          { label: "Steps taken", value: String(xs.length - 1) },
          { label: "Next x", value: canStep ? cleanNumber(next(current), 6) : "—" },
        ]} />
      </div>
    </LabShell>
  );
}

// ---------------------------------------------------------------------------

