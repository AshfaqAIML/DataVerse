"use client";

/**
 * DLViz — the interactive neural-network demonstrations of the Deep Learning
 * course. All four modes are pure client-side math on the block's typed
 * data (src/lib/dlcourse/vizlogic.ts) — deterministic, offline, instant:
 *
 *   - forward:   an editable small-network forward-pass tracer. The learner
 *                changes inputs and weights, and every z (Wx + b) and
 *                a = f(z) is recomputed live, layer by layer.
 *   - activation: a function + derivative explorer over the zoo.
 *   - descent:   a gradient-stepper over a smooth bowl and a bumpy road,
 *                with a learning-rate slider and a momentum toggle.
 *   - backprop:  the chain-rule stepper (Part B): a scalar two-layer chain
 *                walked backward one node at a time, gradients recomputing
 *                live from the editable input and label, ending in one
 *                visible training step.
 */
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Play, RotateCcw, StepForward } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import type { NnBackpropBlock, NnVizBlock } from "@/lib/dlcourse/types";
import {
  activationDeriv,
  applyActivation,
  backpropStep,
  backpropTrace,
  countParameters,
  forwardPass,
  lossDeriv,
  lossValue,
  momentumStep,
  sampleActivation,
  sampleSurface,
  sigmoid,
  sgdStep,
  surfaceMinimum,
} from "@/lib/dlcourse/vizlogic";

const ACT_COLORS: Record<string, string> = {
  sigmoid: "var(--dv-viz-7)",
  tanh: "var(--dv-viz-2)",
  relu: "var(--dv-viz-11)",
  linear: "var(--dv-viz-8)",
};

function fmt(v: number, digits = 4): string {
  if (Object.is(v, -0)) v = 0;
  return v.toFixed(digits);
}

// ---------------------------------------------------------------------------
// forward mode — the editable forward-pass tracer
// ---------------------------------------------------------------------------

function ForwardMode({ block }: { block: Extract<NnVizBlock, { mode: "forward" }> }) {
  const [input, setInput] = useState<number[]>(block.input.map((v) => Math.round(v * 100) / 100));
  const [weights, setWeights] = useState<number[][][]>(block.weights.map((W) => W.map((row) => row.map((v) => Math.round(v * 100) / 100))));
  const [revealed, setRevealed] = useState(0); // how many layers computed/shown

  const result = useMemo(() => {
    try {
      return forwardPass(input, weights, block.biases, block.activation, block.outputActivation ?? "linear");
    } catch {
      return null;
    }
  }, [input, weights, block.biases, block.activation, block.outputActivation]);

  const safe = result !== null;
  const sizes = block.sizes;
  const params = countParameters(sizes);

  const nCols = sizes.length;
  const colW = 172;
  const svgW = Math.max(560, nCols * colW + 40);
  const svgH = 300;
  const x0 = 28;
  const colX = (i: number) => x0 + i * colW + colW / 2;
  const nodeY = (col: number, idx: number) => {
    const n = sizes[col];
    const top = 44;
    const usable = svgH - top - 46;
    return n === 1 ? top + usable / 2 : top + (usable * idx) / (n - 1);
  };

  return (
    <div className="space-y-4">
      {/* inputs */}
      <div className="rounded-lg border bg-muted/30 px-4 py-3">
        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">Inputs — drag and watch every layer recompute</p>
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          {input.map((v, i) => (
            <div key={i} className="min-w-52">
              <div className="mb-1 flex items-baseline justify-between gap-3">
                <span className="font-mono text-xs text-foreground/80">{block.inputLabels[i] ?? `x${i + 1}`}</span>
                <span className="tabular font-mono text-sm font-semibold text-hue-dl">{fmt(v, 2)}</span>
              </div>
              <Slider
                min={-3}
                max={3}
                step={0.05}
                value={[v]}
                onValueChange={(vals) => {
                  const next = input.slice();
                  next[i] = vals[0];
                  setInput(next);
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* network */}
      <div className="overflow-x-auto rounded-lg border bg-background p-2">
        <svg viewBox={`0 0 ${svgW} ${svgH}`} className="min-w-[520px] w-full" role="img" aria-label="network diagram">
          {/* edges */}
          {sizes.slice(0, -1).map((_, li) =>
            Array.from({ length: sizes[li] }).map((_, a) =>
              Array.from({ length: sizes[li + 1] }).map((_, b) => {
                const shown = li < revealed || revealed === 0;
                return (
                  <line
                    key={`e-${li}-${a}-${b}`}
                    x1={colX(li)}
                    y1={nodeY(li, a)}
                    x2={colX(li + 1)}
                    y2={nodeY(li + 1, b)}
                    stroke={shown ? "currentColor" : "currentColor"}
                    className={shown ? "text-border-strong" : "text-border-subtle opacity-50"}
                    strokeWidth={1.25}
                  />
                );
              }),
            ),
          )}
          {/* nodes */}
          {sizes.map((n, col) =>
            Array.from({ length: n }).map((_, i) => {
              const isActive = col <= revealed && safe;
              const value = isActive && result ? (col === 0 ? input[i] : result.layers[col - 1].a[i]) : null;
              return (
                <g key={`n-${col}-${i}`}>
                  <circle
                    cx={colX(col)}
                    cy={nodeY(col, i)}
                    r={19}
                    className={isActive ? "fill-primary/12 stroke-primary" : "fill-muted stroke-border-strong"}
                    strokeWidth={1.5}
                  />
                  {value !== null && (
                    <text x={colX(col)} y={nodeY(col, i) + 3.5} textAnchor="middle" fontSize={8.5} className="fill-foreground font-mono">
                      {fmt(value, 2)}
                    </text>
                  )}
                </g>
              );
            }),
          )}
          {/* column labels */}
          {sizes.map((n, col) => (
            <text key={`l-${col}`} x={colX(col)} y={20} textAnchor="middle" fontSize={10} className="fill-muted-foreground">
              {col === 0 ? "input" : col === sizes.length - 1 ? "output" : `hidden ${col}`}
              {" (" + n + ")"}
            </text>
          ))}
          <text x={svgW - 8} y={svgH - 10} textAnchor="end" fontSize={10} className="fill-muted-foreground">
            {params} parameters · activation: {block.activation === "linear" ? "none (linear)" : block.activation}
          </text>
        </svg>
      </div>

      {/* step-through table */}
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th className="border-b px-3 py-2 font-semibold">Layer</th>
              <th className="border-b px-3 py-2 font-semibold">z = W·x + b (one row per neuron)</th>
              <th className="border-b px-3 py-2 font-semibold">a = {block.activation === "linear" ? "z" : `${block.activation}(z)`}</th>
            </tr>
          </thead>
          <tbody>
            {(safe ? result!.layers : []).slice(0, revealed).map((layer, li) => {
              const isLast = li === result!.layers.length - 1;
              return (
                <tr key={li} className="align-top even:bg-muted/20">
                  <td className="border-b border-border-subtle px-3 py-2.5 font-mono text-xs font-semibold text-hue-dl">
                    {isLast ? "output" : `hidden ${li + 1}`}
                  </td>
                  <td className="border-b border-border-subtle px-3 py-2.5 font-mono text-xs text-foreground/90">
                    {layer.z.map((z, j) => (
                      <div key={j}>
                        z{j + 1} = {fmt(z)}
                      </div>
                    ))}
                  </td>
                  <td className="border-b border-border-subtle px-3 py-2.5 font-mono text-xs text-foreground/90">
                    {layer.a.map((a, j) => (
                      <div key={j}>
                        a{j + 1} = {fmt(a)}
                      </div>
                    ))}
                  </td>
                </tr>
              );
            })}
            {revealed === 0 && (
              <tr>
                <td colSpan={3} className="px-3 py-4 text-center text-sm text-muted-foreground">
                  Press <span className="font-semibold">Step</span> to compute layer by layer — or <span className="font-semibold">Reveal all</span>.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {!safe && <p className="text-sm text-danger-text">Weight shape mismatch — this block&apos;s data is invalid.</p>}

      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" onClick={() => setRevealed((r) => Math.min(r + 1, sizes.length - 1))} disabled={!safe}>
          <StepForward className="mr-1.5 h-3.5 w-3.5" /> Step
        </Button>
        <Button variant="outline" size="sm" onClick={() => setRevealed(sizes.length - 1)} disabled={!safe}>
          <Play className="mr-1.5 h-3.5 w-3.5" /> Reveal all
        </Button>
        <Button variant="ghost" size="sm" onClick={() => { setRevealed(0); setInput(block.input.slice()); setWeights(block.weights.map((W) => W.map((row) => row.slice()))); }}>
          <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset
        </Button>
        {revealed > 0 && safe && (
          <span className="ml-1 rounded-full bg-muted px-2.5 py-0.5 font-mono text-xs font-semibold text-foreground">
            ŷ = {fmt(result!.output[0])}
          </span>
        )}
      </div>

      {/* weight editor */}
      <details className="rounded-lg border bg-muted/20 px-4 py-2.5">
        <summary className="cursor-pointer text-sm font-medium text-muted-foreground">Edit the weights (advanced)</summary>
        <div className="mt-3 space-y-3">
          {weights.map((W, li) => (
            <div key={li} className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs font-semibold text-hue-dl">W{li + 1} [{W.length}×{W[0].length}]</span>
              {W.map((row, r) =>
                row.map((v, c) => (
                  <label key={`${r}-${c}`} className="flex items-center gap-1 font-mono text-xs text-muted-foreground">
                    w{r + 1}{c + 1}
                    <input
                      type="number"
                      step={0.1}
                      value={v}
                      onChange={(e) => {
                        const nv = parseFloat(e.target.value);
                        if (Number.isNaN(nv)) return;
                        const next = weights.map((WW) => WW.map((rr) => rr.slice()));
                        next[li][r][c] = nv;
                        setWeights(next);
                      }}
                      className="w-16 rounded border bg-background px-1.5 py-0.5 font-mono text-xs"
                    />
                  </label>
                )),
              )}
            </div>
          ))}
          <p className="text-xs text-muted-foreground">Every z and a above recomputes instantly — this is the whole forward pass, no framework.</p>
        </div>
      </details>
    </div>
  );
}

// ---------------------------------------------------------------------------
// activation mode — function + derivative explorer
// ---------------------------------------------------------------------------

function ActivationMode({ block }: { block: Extract<NnVizBlock, { mode: "activation" }> }) {
  const [act, setAct] = useState(block.initial);
  const [lo, hi] = block.domain ?? [-6, 6];
  const samples = useMemo(() => sampleActivation(act, lo, hi, 121), [act, lo, hi]);

  const W = 560;
  const H = 260;
  const padL = 44;
  const padR = 12;
  const padT = 14;
  const padB = 30;
  const yMin = -1.6;
  const yMax = 2.1;
  const sx = (x: number) => padL + ((x - lo) / (hi - lo)) * (W - padL - padR);
  const sy = (y: number) => padT + ((yMax - y) / (yMax - yMin)) * (H - padT - padB);

  const pathOf = (key: "y" | "dy") =>
    samples.map((s, i) => `${i === 0 ? "M" : "L"} ${sx(s.x).toFixed(1)} ${sy(s[key]).toFixed(1)}`).join(" ");

  const acts = ["sigmoid", "tanh", "relu", "linear"] as const;
  const valueAtZero = applyActivation(0, act);
  const derivAtZero = activationDeriv(0, act);
  const derivNote: Record<string, string> = {
    sigmoid: "At z = 0 the derivative peaks at 0.25 — the most a sigmoid neuron can ever pass back. Push |z| past ~5 and it fades to ~0: saturation.",
    tanh: "At z = 0 the derivative peaks at 1.0 — four times what sigmoid offers, which is why tanh trained faster in practice.",
    relu: "For z > 0 the derivative is a flat 1.0 — full gradient, any depth. For z < 0 it is exactly 0: the dead neuron.",
    linear: "The derivative is 1 everywhere — a perfect pipe, which is exactly why linear stacks collapse into one matrix.",
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {acts.map((a) => (
          <button
            key={a}
            type="button"
            onClick={() => setAct(a)}
            className={
              act === a
                ? "rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground"
                : "rounded-full border px-3.5 py-1.5 text-xs font-semibold text-foreground/80 hover:bg-muted/50"
            }
            style={act === a ? { backgroundColor: ACT_COLORS[a], color: "white" } : undefined}
          >
            {a}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-lg border bg-background p-2">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[480px]" role="img" aria-label={`${act} activation and derivative`}>
          {/* grid */}
          {[-1, 0, 1, 2].map((gy) => (
            <g key={gy}>
              <line x1={padL} y1={sy(gy)} x2={W - padR} y2={sy(gy)} className="stroke-border-subtle" strokeWidth={1} />
              <text x={padL - 6} y={sy(gy) + 3} textAnchor="end" fontSize={9} className="fill-muted-foreground">
                {gy}
              </text>
            </g>
          ))}
          {[-4, -2, 0, 2, 4].map((gx) => (
            <g key={gx}>
              <line x1={sx(gx)} y1={padT} x2={sx(gx)} y2={H - padB} className="stroke-border-subtle" strokeWidth={1} />
              <text x={sx(gx)} y={H - padB + 14} textAnchor="middle" fontSize={9} className="fill-muted-foreground">
                {gx}
              </text>
            </g>
          ))}
          <text x={W - padR} y={H - 6} textAnchor="end" fontSize={10} className="fill-muted-foreground">
            z (the neuron&apos;s raw score)
          </text>
          {/* zero axes */}
          <line x1={padL} y1={sy(0)} x2={W - padR} y2={sy(0)} className="stroke-border-strong" strokeWidth={1.25} />
          <line x1={sx(0)} y1={padT} x2={sx(0)} y2={H - padB} className="stroke-border-strong" strokeWidth={1.25} />
          {/* derivative (dashed) */}
          <path d={pathOf("dy")} fill="none" stroke="var(--dv-gold-500)" strokeWidth={2} strokeDasharray="5 4" />
          {/* the function — a soft gradient wash beneath, glow twin + crisp stroke above */}
          <defs>
            <linearGradient id="dl-act-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={ACT_COLORS[act]} stopOpacity={0.26} />
              <stop offset="100%" stopColor={ACT_COLORS[act]} stopOpacity={0.02} />
            </linearGradient>
            <filter id="dl-act-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" />
            </filter>
          </defs>
          <path d={`${pathOf("y")} L ${sx(4)} ${sy(0)} L ${sx(-4)} ${sy(0)} Z`} fill="url(#dl-act-area)" stroke="none" />
          <path d={pathOf("y")} fill="none" stroke={ACT_COLORS[act]} strokeWidth={7} opacity={0.15} filter="url(#dl-act-glow)" strokeLinecap="round" />
          <path d={pathOf("y")} fill="none" stroke={ACT_COLORS[act]} strokeWidth={2.5} strokeLinecap="round" />
          {/* value at zero marker — glowing */}
          <circle cx={sx(0)} cy={sy(valueAtZero)} r={8} fill={ACT_COLORS[act]} opacity={0.2} />
          <circle cx={sx(0)} cy={sy(valueAtZero)} r={4} fill={ACT_COLORS[act]} />
          {/* legend */}
          <line x1={W - 150} y1={padT + 10} x2={W - 122} y2={padT + 10} stroke={ACT_COLORS[act]} strokeWidth={2.5} />
          <text x={W - 116} y={padT + 13} fontSize={10} className="fill-foreground/80">
            f(z)
          </text>
          <line x1={W - 76} y1={padT + 10} x2={W - 48} y2={padT + 10} stroke="var(--dv-gold-500)" strokeWidth={2} strokeDasharray="5 4" />
          <text x={W - 42} y={padT + 13} fontSize={10} className="fill-foreground/80">
            f′(z)
          </text>
        </svg>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border bg-muted/30 px-4 py-3">
          <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">At z = 0</p>
          <p className="mt-1 font-mono text-sm">
            f(0) = <span className="font-semibold text-hue-dl">{fmt(valueAtZero)}</span> · f′(0) ={" "}
            <span className="font-semibold text-[color:var(--dv-gold-500)]">{fmt(derivAtZero)}</span>
          </p>
        </div>
        <div className="rounded-lg border bg-muted/30 px-4 py-3">
          <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Read the dashed line</p>
          <p className="mt-1 text-sm leading-relaxed text-foreground/85">{derivNote[act]}</p>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// descent mode — the gradient stepper
// ---------------------------------------------------------------------------

function DescentMode({ block }: { block: Extract<NnVizBlock, { mode: "descent" }> }) {
  const [lr, setLr] = useState(block.lr);
  const [momentum, setMomentum] = useState(!!block.momentum);
  const [w, setW] = useState(block.start);
  const [v, setV] = useState(0);
  const [history, setHistory] = useState<Array<{ w: number; loss: number; grad: number }>>([{ w: block.start, loss: lossValue(block.surface, block.start), grad: lossDeriv(block.surface, block.start) }]);
  const [note, setNote] = useState<string | null>(null);

  const lo = -2.6;
  const hi = 2.6;
  const curve = useMemo(() => sampleSurface(block.surface, lo, hi, 221), [block.surface]);
  const lossMin = useMemo(() => Math.min(...curve.map((p) => p.y)), [curve]);
  const lossMax = useMemo(() => Math.max(...curve.map((p) => p.y)), [curve]);

  const W = 560;
  const H = 240;
  const padL = 44;
  const padR = 14;
  const padT = 14;
  const padB = 34;
  const sx = (x: number) => padL + ((x - lo) / (hi - lo)) * (W - padL - padR);
  const sy = (y: number) => padT + ((lossMax - y) / (lossMax - lossMin)) * (H - padT - padB);

  const step = () => {
    if (momentum) {
      const { step: s, v: vNext } = momentumStep(block.surface, w, v, lr);
      setV(vNext);
      setW(s.w);
      setHistory((h) => [...h, s]);
      if (Math.abs(s.w - w) < 1e-5) setNote("Converged — the ball has settled.");
      else setNote(null);
    } else {
      const s = sgdStep(block.surface, w, lr);
      setW(s.w);
      setHistory((h) => [...h, s]);
      if (Math.abs(s.w - w) < 1e-5) setNote("Converged — the ball has settled.");
      else setNote(null);
    }
  };

  const bigStep = () => {
    for (let i = 0; i < 10; i++) step();
  };

  const reset = () => {
    setW(block.start);
    setV(0);
    setHistory([{ w: block.start, loss: lossValue(block.surface, block.start), grad: lossDeriv(block.surface, block.start) }]);
    setNote(null);
  };

  const floor = surfaceMinimum(block.surface);
  const last = history[history.length - 1];

  const curvePath = curve.map((p, i) => `${i === 0 ? "M" : "L"} ${sx(p.x).toFixed(1)} ${sy(p.y).toFixed(1)}`).join(" ");
  const walkPath = history.map((h, i) => `${i === 0 ? "M" : "L"} ${sx(h.w).toFixed(1)} ${sy(h.loss).toFixed(1)}`).join(" ");

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-lg border bg-background p-2">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full min-w-[480px]" role="img" aria-label="loss surface with gradient walk">
          <path d={curvePath} fill="none" stroke="var(--dv-viz-7)" strokeWidth={2.5} />
          {/* the honest minimum marker */}
          <line x1={sx(floor)} y1={sy(lossValue(block.surface, floor)) - 8} x2={sx(floor)} y2={H - padB} className="stroke-border-strong" strokeDasharray="3 3" strokeWidth={1} />
          <text x={sx(floor)} y={H - padB + 14} textAnchor="middle" fontSize={9.5} className="fill-muted-foreground">
            honest minimum w* = {floor}
          </text>
          {history.length > 1 && <path d={walkPath} fill="none" stroke="var(--dv-gold-500)" strokeWidth={1.75} strokeDasharray="4 3" />}
          {history.map((h, i) => (
            <circle key={i} cx={sx(h.w)} cy={sy(h.loss)} r={i === history.length - 1 ? 6 : 3.2} fill={i === history.length - 1 ? "var(--dv-gold-500)" : "var(--dv-viz-7)"} stroke="white" strokeWidth={i === history.length - 1 ? 1.5 : 0} />
          ))}
          <text x={W - padR} y={padT + 10} textAnchor="end" fontSize={10} className="fill-muted-foreground">
            loss(w) — {block.surface === "bowl" ? "a smooth bowl" : "a bumpy road with a local trap"}
          </text>
        </svg>
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
        <div className="rounded-lg border bg-muted/30 px-4 py-3">
          <div className="mb-1 flex items-baseline justify-between gap-3">
            <span className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Learning rate η</span>
            <span className="tabular font-mono text-sm font-semibold text-hue-dl">{fmt(lr, 2)}</span>
          </div>
          <Slider min={0.02} max={0.9} step={0.01} value={[lr]} onValueChange={(vals) => setLr(vals[0])} />
          <label className="mt-2 flex items-center gap-2 text-sm text-foreground/85">
            <input type="checkbox" checked={momentum} onChange={(e) => setMomentum(e.target.checked)} className="h-4 w-4 accent-[color:var(--dv-viz-7)]" />
            Momentum (v = 0.9·v − η·g; w ← w + v)
          </label>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={step}>
            <StepForward className="mr-1.5 h-3.5 w-3.5" /> Step
          </Button>
          <Button variant="outline" size="sm" onClick={bigStep}>
            <ChevronRight className="mr-1 h-3.5 w-3.5" /> 10 steps
          </Button>
          <Button variant="ghost" size="sm" onClick={reset}>
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <th className="border-b px-3 py-2 font-semibold">step</th>
              <th className="border-b px-3 py-2 font-semibold">w</th>
              <th className="border-b px-3 py-2 font-semibold">loss(w)</th>
              <th className="border-b px-3 py-2 font-semibold">gradient</th>
              <th className="border-b px-3 py-2 font-semibold">update</th>
            </tr>
          </thead>
          <tbody>
            {history.slice(-6).map((h, i, arr) => {
              const globalIndex = history.length - arr.length + i;
              const prev = i > 0 ? arr[i - 1] : undefined;
              return (
                <tr key={globalIndex} className={globalIndex === history.length - 1 ? "bg-muted/40 font-semibold" : "even:bg-muted/15"}>
                  <td className="border-b border-border-subtle px-3 py-2 font-mono text-xs">{globalIndex}</td>
                  <td className="border-b border-border-subtle px-3 py-2 font-mono text-xs">{fmt(h.w, 4)}</td>
                  <td className="border-b border-border-subtle px-3 py-2 font-mono text-xs">{fmt(h.loss, 4)}</td>
                  <td className="border-b border-border-subtle px-3 py-2 font-mono text-xs">{fmt(h.grad, 4)}</td>
                  <td className="border-b border-border-subtle px-3 py-2 font-mono text-xs text-muted-foreground">
                    {prev ? `w ← ${fmt(prev.w, 2)} ${momentum ? "+ v" : "−"} ${momentum ? "" : fmt(lr * h.grad, 3)}` : "start"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {note && <p className="rounded-lg border border-success-border bg-success-bg px-4 py-2.5 text-sm text-success-text">{note}</p>}
      {!note && history.length > 1 && Math.abs(last.w - floor) < 0.05 && (
        <p className="rounded-lg border border-success-border bg-success-bg px-4 py-2.5 text-sm text-success-text">
          You are sitting on the honest minimum (|w − w*| &lt; 0.05). Loss can&apos;t get meaningfully lower — the gradient did its job.
        </p>
      )}
      {!note && history.length > 1 && Math.abs(last.w - floor) >= 0.05 && Math.abs(last.grad) < 1e-3 && block.surface === "bumpy" && (
        <p className="rounded-lg border border-warning-border bg-warning-bg px-4 py-2.5 text-sm text-warning-text">
          Stuck: the gradient is ~0 but you are NOT at the honest minimum — you fell into the local trap. Reset, raise η, or switch momentum on and build up speed.
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// backprop mode — the chain-rule stepper (Part B)
// ---------------------------------------------------------------------------

function BackpropMode({ block }: { block: NnBackpropBlock }) {
  const [x, setX] = useState(block.x);
  const [y, setY] = useState<0 | 1>(block.y);
  const [lr, setLr] = useState(block.lr ?? 0.5);
  const [revealed, setRevealed] = useState(0); // steps revealed (0..8)

  const trace = useMemo(() => backpropTrace(x, y, block.w1, block.b1, block.w2, block.b2), [x, y, block.w1, block.b1, block.w2, block.b2]);
  const step = useMemo(() => backpropStep(x, y, block.w1, block.b1, block.w2, block.b2, lr), [x, y, block.w1, block.b1, block.w2, block.b2, lr]);
  const f = trace.forward;
  const steps = trace.steps;
  const total = steps.length;
  const current = revealed > 0 ? steps[Math.min(revealed, total) - 1] : null;
  const done = revealed === total;

  // node positions in the SVG chain: x → z1 → a1 → z2 → ŷ → L
  const nodes = [
    { id: "x", label: "x", value: f.x, at: 60 },
    { id: "z1", label: "z1", value: f.z1, at: 210 },
    { id: "a1", label: "a1", value: f.a1, at: 360 },
    { id: "z2", label: "z2", value: f.z2, at: 510 },
    { id: "ŷ", label: "ŷ", value: f.yhat, at: 660 },
    { id: "L", label: "L", value: f.loss, at: 810 },
  ];
  const paramChips = [
    { id: "w1", label: "w1", value: block.w1, under: "z1" },
    { id: "b1", label: "b1", value: block.b1, under: "z1" },
    { id: "w2", label: "w2", value: block.w2, under: "z2" },
    { id: "b2", label: "b2", value: block.b2, under: "z2" },
  ];
  const nodeX = (id: string) => nodes.find((n) => n.id === id)?.at ?? 0;

  /** Which node/param the current step highlights. */
  const activeNode = current ? current.node.split("→")[0].trim() : null; // "z2", "a1", "z1", "L", "ŷ"
  const activeParam = current?.param ?? null;

  const fmtG = (v: number) => (Math.abs(v) < 0.0001 && v !== 0 ? v.toExponential(1) : v.toFixed(4));

  return (
    <div className="space-y-4">
      {/* controls */}
      <div className="rounded-lg border bg-muted/30 px-4 py-3">
        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
          The student and the step size — every gradient recomputes live
        </p>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
          <div className="min-w-44">
            <div className="mb-1 flex items-baseline justify-between gap-3">
              <span className="font-mono text-xs text-foreground/80">x — hours studied</span>
              <span className="tabular font-mono text-sm font-semibold text-hue-dl">{fmt(x, 2)}</span>
            </div>
            <Slider min={0.5} max={6} step={0.25} value={[x]} onValueChange={(v) => { setX(v[0]); setRevealed(0); }} />
          </div>
          <div className="min-w-44">
            <div className="mb-1 flex items-baseline justify-between gap-3">
              <span className="font-mono text-xs text-foreground/80">η — learning rate</span>
              <span className="tabular font-mono text-sm font-semibold text-hue-dl">{fmt(lr, 2)}</span>
            </div>
            <Slider min={0.05} max={1} step={0.05} value={[lr]} onValueChange={(v) => setLr(v[0])} />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-foreground/80">y — label</span>
            <Button size="sm" variant={y === 1 ? "default" : "outline"} onClick={() => { setY(1); setRevealed(0); }}>
              passed (1)
            </Button>
            <Button size="sm" variant={y === 0 ? "default" : "outline"} onClick={() => { setY(0); setRevealed(0); }}>
              failed (0)
            </Button>
          </div>
        </div>
        <p className="mt-2 font-mono text-xs text-muted-foreground">
          forward: z1 = {fmt(f.z1, 4)}, a1 = tanh(z1) = {fmt(f.a1, 4)}, z2 = {fmt(f.z2, 4)}, ŷ = σ(z2) = {fmt(f.yhat, 4)} → L ={" "}
          <span className="font-semibold text-foreground">{fmt(f.loss, 4)}</span>
          {y === 1 && f.yhat < 0.5 ? " — the network doubts a student who passed" : y === 0 && f.yhat > 0.5 ? " — the network doubts a student who failed" : ""}
        </p>
      </div>

      {/* the chain */}
      <div className="overflow-x-auto rounded-lg border bg-background p-2">
        <svg viewBox="0 0 900 190" className="min-w-[680px] w-full" role="img" aria-label="computation chain">
          {/* forward edges */}
          {nodes.slice(0, -1).map((n, i) => (
            <line key={n.id} x1={n.at + 26} y1={70} x2={nodes[i + 1].at - 26} y2={70} stroke="var(--border)" strokeWidth={2} markerEnd="url(#arrow)" />
          ))}
          <defs>
            <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="var(--border)" />
            </marker>
            <marker id="arrowgrad" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="var(--dv-viz-7)" />
            </marker>
          </defs>
          {/* nodes */}
          {nodes.map((n) => {
            const isActive = activeNode === n.id || (activeNode === "z1" && n.id === "z1") || (activeNode === "z2" && n.id === "z2");
            const revealedHere = n.id === "L" ? revealed >= 1 : n.id === "ŷ" ? revealed >= 2 : n.id === "z2" ? revealed >= 3 : n.id === "a1" ? revealed >= 6 : n.id === "z1" ? revealed >= 7 : false;
            return (
              <g key={n.id}>
                <rect
                  x={n.at - 26}
                  y={46}
                  width={52}
                  height={48}
                  rx={10}
                  fill={isActive ? "var(--dv-viz-7)" : revealedHere ? "color-mix(in oklab, var(--dv-viz-7) 12%, transparent)" : "var(--muted)"}
                  stroke={isActive ? "var(--dv-viz-7)" : "var(--border)"}
                  strokeWidth={2}
                />
                <text x={n.at} y={65} textAnchor="middle" className="fill-foreground font-mono" fontSize={13} fontWeight={700}>
                  {n.label}
                </text>
                <text x={n.at} y={82} textAnchor="middle" className="fill-foreground/70 font-mono" fontSize={10}>
                  {Math.abs(n.value) < 10 ? n.value.toFixed(3) : n.value.toFixed(2)}
                </text>
              </g>
            );
          })}
          {/* parameter chips below z1 / z2 */}
          {paramChips.map((p) => {
            const nx = nodeX(p.under);
            const idx = p.under === "z1" ? (p.id === "w1" ? -34 : 34) : p.id === "w2" ? -34 : 34;
            const isHot = activeParam === p.id;
            const chipX = nx + idx - 24;
            return (
              <g key={p.id}>
                <line x1={nx + idx} y1={126} x2={nx} y2={96} stroke={isHot ? "var(--dv-viz-7)" : "var(--border)"} strokeWidth={2} markerEnd={isHot ? "url(#arrowgrad)" : "url(#arrow)"} />
                <rect
                  x={chipX}
                  y={126}
                  width={48}
                  height={40}
                  rx={8}
                  fill={isHot ? "var(--dv-viz-7)" : "var(--muted)"}
                  stroke={isHot ? "var(--dv-viz-7)" : "var(--border)"}
                  strokeWidth={2}
                />
                <text x={chipX + 24} y={143} textAnchor="middle" className="fill-foreground font-mono" fontSize={12} fontWeight={700}>
                  {p.label}
                </text>
                <text x={chipX + 24} y={158} textAnchor="middle" className="fill-foreground/70 font-mono" fontSize={10}>
                  {p.value.toFixed(2)}
                </text>
              </g>
            );
          })}
          <text x={450} y={182} textAnchor="middle" className="fill-muted-foreground" fontSize={11}>
            w1, b1 feed z1 — w2, b2 feed z2 — the backward walk lights nodes right-to-left
          </text>
        </svg>
      </div>

      {/* stepper */}
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" disabled={revealed === 0} onClick={() => setRevealed((r) => Math.max(0, r - 1))}>
          <ChevronLeft className="mr-1.5 h-3.5 w-3.5" /> Back
        </Button>
        <Button size="sm" disabled={done} onClick={() => setRevealed((r) => Math.min(total, r + 1))}>
          <StepForward className="mr-1.5 h-3.5 w-3.5" /> Step backward ({Math.min(revealed, total)}/{total})
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setRevealed(0)}>
          <RotateCcw className="mr-1.5 h-3.5 w-3.5" /> Reset
        </Button>
        <Button variant="ghost" size="sm" disabled={done} onClick={() => setRevealed(total)}>
          <Play className="mr-1.5 h-3.5 w-3.5" /> Reveal all
        </Button>
      </div>

      {/* current step card */}
      {current ? (
        <div className="rounded-lg border border-border-subtle bg-muted/30 p-4">
          <p className="mb-1 font-mono text-xs font-bold uppercase tracking-wide text-hue-dl">
            step {Math.min(revealed, total)} — node {current.node}
          </p>
          <p className="mb-2 font-mono text-sm text-foreground">{current.label}</p>
          <p className="font-mono text-sm text-foreground/80">
            {current.rule} = <span className="font-semibold text-foreground">{fmtG(current.local)}</span>
          </p>
          <p className="mt-1 font-mono text-sm">
            <span className="text-muted-foreground">arriving gradient</span> {fmtG(current.upstream)}
            <span className="text-muted-foreground"> × local </span>
            <span className="font-semibold text-foreground">{fmtG(current.local)}</span>
            <span className="text-muted-foreground"> = </span>
            <span className="font-semibold text-hue-dl">{fmtG(current.out)}</span>
            <span className="text-muted-foreground"> {current.param ? `→ dL/d${current.param}` : "passed downstream"}</span>
          </p>
          {current.node === "ŷ" && (
            <p className="mt-2 rounded border border-success-border bg-success-bg px-3 py-1.5 text-xs text-success-text">
              The cancellation: (ŷ−y)/(ŷ(1−ŷ)) × ŷ(1−ŷ) = ŷ−y = {fmtG(f.yhat - f.y)} — BCE and sigmoid are a designed pair.
            </p>
          )}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed px-4 py-3 text-sm text-muted-foreground">
          Press <span className="font-semibold text-foreground">Step backward</span> to start the walk — the loss hands its gradient to ŷ, and each node multiplies by its own local rule.
        </div>
      )}

      {/* revealed steps table */}
      {revealed > 1 && (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="border-b px-3 py-2 font-semibold">step</th>
                <th className="border-b px-3 py-2 font-semibold">node</th>
                <th className="border-b px-3 py-2 font-semibold">local rule</th>
                <th className="border-b px-3 py-2 font-semibold">upstream</th>
                <th className="border-b px-3 py-2 font-semibold">local</th>
                <th className="border-b px-3 py-2 font-semibold">gradient out</th>
              </tr>
            </thead>
            <tbody>
              {steps.slice(0, Math.min(revealed, total)).map((s, i) => (
                <tr key={i} className={i === Math.min(revealed, total) - 1 ? "bg-muted/40 font-semibold" : "even:bg-muted/15"}>
                  <td className="border-b border-border-subtle px-3 py-2 font-mono text-xs">{i + 1}</td>
                  <td className="border-b border-border-subtle px-3 py-2 font-mono text-xs">{s.node}</td>
                  <td className="border-b border-border-subtle px-3 py-2 font-mono text-xs text-muted-foreground">{s.rule}</td>
                  <td className="border-b border-border-subtle px-3 py-2 font-mono text-xs">{fmtG(s.upstream)}</td>
                  <td className="border-b border-border-subtle px-3 py-2 font-mono text-xs">{fmtG(s.local)}</td>
                  <td className="border-b border-border-subtle px-3 py-2 font-mono text-xs text-hue-dl">{fmtG(s.out)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* the update preview */}
      {done && (
        <div className="rounded-lg border border-success-border bg-success-bg/40 p-4">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-success-text">The walk is complete — one training step at η = {fmt(lr, 2)}</p>
          <div className="grid gap-2 font-mono text-sm sm:grid-cols-2">
            {(["w1", "b1", "w2", "b2"] as const).map((p) => (
              <p key={p} className="tabular">
                {p}: {fmt(p === "w1" ? block.w1 : p === "b1" ? block.b1 : p === "w2" ? block.w2 : block.b2, 2)}{" "}
                <span className="text-muted-foreground">− η·{fmtG(trace.grads[p])} = </span>
                <span className="font-semibold text-foreground">{fmt((step.params as Record<string, number>)[p], 4)}</span>
              </p>
            ))}
          </div>
          <p className="mt-2 font-mono text-sm">
            loss: <span className="font-semibold">{fmt(f.loss, 4)}</span> → <span className="font-semibold text-success-text">{fmt(step.loss, 4)}</span>{" "}
            {(() => {
              const newYhat = sigmoid(step.params.w2 * Math.tanh(step.params.w1 * x + step.params.b1) + step.params.b2);
              if (newYhat > 0.999 || newYhat < 0.001) return "— slammed into saturation: the loss fell but the gradients here are ~0; this η killed learning";
              return step.loss < f.loss ? "— every parameter stepped downhill" : "— this η overshot; lower it and watch";
            })()}
          </p>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// dispatcher
// ---------------------------------------------------------------------------

export function DLViz({ block }: { block: NnVizBlock }) {
  return (
    <section className="rounded-xl border border-border-subtle bg-surface p-4 shadow-e1 sm:p-5">
      <div className="mb-1 flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-hue-dl/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-hue-dl">
          interactive
        </span>
        <h4 className="text-[15px] font-semibold text-ink">{block.title}</h4>
      </div>
      {block.caption && <p className="mb-4 text-sm leading-relaxed text-muted-foreground">{block.caption}</p>}
      {block.mode === "forward" && <ForwardMode block={block} />}
      {block.mode === "activation" && <ActivationMode block={block} />}
      {block.mode === "descent" && <DescentMode block={block} />}
      {block.mode === "backprop" && <BackpropMode block={block} />}
      {block.note && <p className="mt-4 border-t border-border-subtle pt-3 text-sm leading-relaxed text-foreground/80">{block.note}</p>}
    </section>
  );
}
