"use client";

/**
 * graphkit/stats.tsx — the statistical instruments:
 * ProbabilityDistribution (parametric families, live shaded probabilities)
 * SamplingDistributionSim (an animated Central-Limit-Theorem laboratory).
 *
 * Numerics are textbook: erf via Abramowitz–Stegun 7.1.26, log-gamma via
 * Lanczos, pmf/pdf/cdf in closed form. Probabilities shown are computed
 * at render time from the current parameters — never hard-coded.
 */

import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  AnimatedLine,
  GkFrame,
  GkPlot,
  GkReadouts,
  GkTip,
  GlowDot,
  paddedExtent,
  useGkSurface,
  type GkMap,
} from "./frame";
import { fmt, seeded, seriesFor, type GkSurfaceMode } from "./tokens";

// ---------------------------------------------------------------------------
// numerics
// ---------------------------------------------------------------------------

export function erf(x: number): number {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t *
      Math.exp(-ax * ax);
  return sign * y;
}

export function lgamma(x: number): number {
  const c = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313,
    -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6,
  ];
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x);
  x -= 1;
  let a = c[0];
  const t = x + 7.5;
  for (let i = 1; i < 8; i++) a += c[i] / (x + i);
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}

// ---------------------------------------------------------------------------
// family model
// ---------------------------------------------------------------------------

export type DistFamily = "normal" | "exponential" | "binomial" | "poisson";

export interface DistParams {
  mu: number;
  sigma: number;
  lambda: number;
  n: number;
  p: number;
}

interface DistModel {
  discrete: boolean;
  /** pdf/pmf at t */
  pmf: (t: number, P: DistParams) => number;
  /** cdf at t */
  cdf: (t: number, P: DistParams) => number;
  /** plot domain */
  domain: (P: DistParams) => [number, number];
  /** E[X], Var[X], label for x */
  stats: (P: DistParams) => [number, number];
  paramDefs: Array<{ key: keyof DistParams; label: string; min: number; max: number; step: number; def: number }>;
}

const MODELS: Record<DistFamily, DistModel> = {
  normal: {
    discrete: false,
    pmf: (x, P) => Math.exp(-((x - P.mu) ** 2) / (2 * P.sigma * P.sigma)) / (P.sigma * Math.sqrt(2 * Math.PI)),
    cdf: (x, P) => 0.5 * (1 + erf((x - P.mu) / (P.sigma * Math.SQRT2))),
    domain: (P) => [P.mu - 4.2 * P.sigma, P.mu + 4.2 * P.sigma],
    stats: (P) => [P.mu, P.sigma * P.sigma],
    paramDefs: [
      { key: "mu", label: "μ (mean)", min: -6, max: 6, step: 0.1, def: 0 },
      { key: "sigma", label: "σ (spread)", min: 0.4, max: 4, step: 0.1, def: 1.4 },
    ],
  },
  exponential: {
    discrete: false,
    pmf: (x, P) => (x < 0 ? 0 : P.lambda * Math.exp(-P.lambda * x)),
    cdf: (x, P) => (x < 0 ? 0 : 1 - Math.exp(-P.lambda * x)),
    domain: (P) => [0, 5.5 / P.lambda],
    stats: (P) => [1 / P.lambda, 1 / (P.lambda * P.lambda)],
    paramDefs: [{ key: "lambda", label: "λ (rate)", min: 0.25, max: 3, step: 0.05, def: 0.9 }],
  },
  binomial: {
    discrete: true,
    pmf: (k, P) => {
      const ki = Math.round(k);
      if (ki < 0 || ki > P.n) return 0;
      return Math.exp(
        lgamma(P.n + 1) - lgamma(ki + 1) - lgamma(P.n - ki + 1) + ki * Math.log(P.p) + (P.n - ki) * Math.log(1 - P.p),
      );
    },
    cdf: (k, P) => {
      const ki = Math.round(k);
      let s = 0;
      for (let i = 0; i <= Math.min(ki, P.n); i++) s += MODELS.binomial.pmf(i, P);
      return s;
    },
    domain: (P) => [-1, P.n + 1],
    stats: (P) => [P.n * P.p, P.n * P.p * (1 - P.p)],
    paramDefs: [
      { key: "n", label: "n (trials)", min: 4, max: 40, step: 1, def: 18 },
      { key: "p", label: "p (success)", min: 0.05, max: 0.95, step: 0.05, def: 0.35 },
    ],
  },
  poisson: {
    discrete: true,
    pmf: (k, P) => {
      const ki = Math.round(k);
      if (ki < 0) return 0;
      return Math.exp(-P.lambda + ki * Math.log(P.lambda) - lgamma(ki + 1));
    },
    cdf: (k, P) => {
      const ki = Math.round(k);
      let s = 0;
      for (let i = 0; i <= ki; i++) s += MODELS.poisson.pmf(i, P);
      return s;
    },
    domain: (P) => [-1, Math.ceil(P.lambda + 4 * Math.sqrt(P.lambda))],
    stats: (P) => [P.lambda, P.lambda],
    paramDefs: [{ key: "lambda", label: "λ (rate)", min: 0.5, max: 14, step: 0.5, def: 5 }],
  },
};

// ---------------------------------------------------------------------------
// 11 · ProbabilityDistribution
// ---------------------------------------------------------------------------

export function ProbabilityDistribution({
  title = "Probability distribution",
  subtitle,
  eyebrow = "Statistics",
  family: initialFamily = "normal",
  surface,
}: {
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  family?: DistFamily;
  surface?: GkSurfaceMode;
}) {
  const mode = useGkSurface();
  const ramp = seriesFor(mode);
  const screen = mode === "screen";
  const [family, setFamily] = useState<DistFamily>(initialFamily);
  const [showCdf, setShowCdf] = useState(false);
  const [P, setP] = useState<DistParams>({ mu: 0, sigma: 1.4, lambda: 0.9, n: 18, p: 0.35 });
  const [bounds, setBounds] = useState<[number, number] | null>(null);
  const [dragB, setDragB] = useState<0 | 1 | null>(null);
  const [hover, setHover] = useState<number | null>(null);

  const model = MODELS[family];
  const [d0, d1] = model.domain(P);
  // default shaded window: the central ±1 "σ-ish" band
  const [lo, hi] = bounds ?? [
    model.discrete ? Math.round((model.stats(P)[0] ?? 0)) : model.stats(P)[0] - model.stats(P)[1] ** 0.5,
    model.discrete ? Math.round((model.stats(P)[0] ?? 0) + 1) : model.stats(P)[0] + model.stats(P)[1] ** 0.5,
  ];

  const clampLo = Math.min(Math.max(lo, d0), d1);
  const clampHi = Math.min(Math.max(hi, d0), d1);

  // sample the pmf across the domain
  const curve = useMemo(() => {
    const pts: Array<{ x: number; y: number }> = [];
    if (model.discrete) {
      for (let k = Math.max(0, Math.ceil(d0)); k <= Math.floor(d1); k++) pts.push({ x: k, y: model.pmf(k, P) });
    } else {
      const N = 260;
      for (let i = 0; i <= N; i++) {
        const x = d0 + ((d1 - d0) * i) / N;
        pts.push({ x, y: model.pmf(x, P) });
      }
    }
    return pts;
  }, [family, P, model, d0, d1]);

  const cdfCurve = useMemo(() => {
    if (!showCdf) return [];
    const pts: Array<{ x: number; y: number }> = [];
    const N = model.discrete ? Math.floor(d1) - Math.ceil(d0) + 1 : 200;
    for (let i = 0; i <= N; i++) {
      const x = model.discrete ? Math.ceil(d0) + i : d0 + ((d1 - d0) * i) / N;
      if (x > d1) break;
      pts.push({ x, y: model.cdf(x, P) });
    }
    return pts;
  }, [showCdf, family, P, model, d0, d1]);

  const yTop = Math.max(...curve.map((p) => p.y), showCdf ? 1.05 : 0) * 1.12 || 1;
  const [ex, vx] = model.stats(P);

  const prob = model.cdf(clampHi, P) - model.cdf(clampLo, P);

  const valAt = (x: number) => model.pmf(x, P);

  const onPointer = (e: ReactPointerEvent<SVGSVGElement>, m: GkMap) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * m.W;
    const x = m.fromX(px);
    if (e.type === "pointerleave") {
      setHover(null);
      setDragB(null);
      return;
    }
    if (e.type === "pointerdown") {
      const dlo = Math.abs(m.toX(clampLo) - px);
      const dhi = Math.abs(m.toX(clampHi) - px);
      if (Math.min(dlo, dhi) < 26) {
        setDragB(dlo <= dhi ? 0 : 1);
        return;
      }
    }
    if (e.type === "pointermove" && dragB !== null) {
      const snap = model.discrete ? Math.round(x) : x;
      setBounds(dragB === 0 ? [Math.min(snap, clampHi - (model.discrete ? 1 : 1e-6)), clampHi] : [clampLo, Math.max(snap, clampLo + (model.discrete ? 1 : 1e-6))]);
      return;
    }
    if (e.type === "pointerup") {
      setDragB(null);
      return;
    }
    setHover(x);
  };

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "Parameters are live; the shaded probability is integrated from the current model."}
      eyebrow={eyebrow}
      surface={surface}
      toolbar={
        <>
          <div className="flex items-center gap-1 rounded-lg bg-surface-inset p-0.5" role="group" aria-label="Distribution family">
            {(Object.keys(MODELS) as DistFamily[]).map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={family === f}
                onClick={() => {
                  setFamily(f);
                  setBounds(null);
                }}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold capitalize transition-colors ${family === f ? "bg-surface text-ink shadow-e1" : "text-ink-3 hover:text-ink"}`}
              >
                {f}
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-pressed={showCdf}
            onClick={() => setShowCdf(!showCdf)}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${showCdf ? "border-viz-3/50 bg-viz-3/12 text-viz-3" : "border-border-subtle bg-surface text-ink-3 hover:text-ink"}`}
          >
            cdf
          </button>
        </>
      }
      readouts={
        <GkReadouts
          items={[
            { label: "E[X]", value: fmt(ex, 3) },
            { label: "Var[X]", value: fmt(vx, 3) },
            { label: `P(${fmt(clampLo, model.discrete ? 0 : 1)} ≤ X ≤ ${fmt(clampHi, model.discrete ? 0 : 1)})`, value: fmt(prob, 4), color: ramp[3] },
            ...(model.discrete ? [{ label: "support", value: `k = 0…${family === "binomial" ? P.n : Math.ceil(d1)}` }] : []),
          ]}
          cols={4}
        />
      }
    >
      <div className="mb-3 grid gap-2 sm:grid-cols-2">
        {model.paramDefs.map((pd) => (
          <label key={pd.key} className="flex items-center gap-3 text-xs font-medium text-ink-2">
            <span className="w-24 shrink-0 text-ink-3">{pd.label}</span>
            <input
              type="range"
              min={pd.min}
              max={pd.max}
              step={pd.step}
              value={P[pd.key]}
              aria-label={pd.label}
              onChange={(e) => {
                setP((prev) => ({ ...prev, [pd.key]: Number(e.target.value) }));
                setBounds(null);
              }}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-surface-inset accent-viz-9"
            />
            <span className="w-12 shrink-0 text-right font-mono text-xs tabular text-ink">{fmt(P[pd.key], 2)}</span>
          </label>
        ))}
      </div>
      <GkPlot
        xMin={d0}
        xMax={d1}
        yMin={0}
        yMax={yTop}
        xLabel={model.discrete ? "k (outcomes)" : "x"}
        yLabel={showCdf ? "density / F(x)" : "density"}
        aspect={1.7}
        ariaLabel={`${family} distribution, expected value ${fmt(ex, 2)}, probability ${fmt(prob, 4)}`}
        onPointer={onPointer}
        yTickFormat={(v) => fmt(v, 2)}
        overlay={(m) => {
          if (hover === null) return null;
          const y = valAt(hover);
          return (
            <GkTip px={m.toX(hover)} py={m.toY(y)} W={m.W} H={m.H}>
              <span className="text-slate-400">{model.discrete ? `k = ${Math.round(hover)}` : `x = ${fmt(hover, 2)}`}</span>
              <div>
                pdf: <span className="text-white">{fmt(y, 4)}</span>
              </div>
              <div>
                cdf: <span className="text-white">{fmt(model.cdf(hover, P), 4)}</span>
              </div>
            </GkTip>
          );
        }}
      >
        {(m) => (
          <>
            {/* shaded probability region */}
            {!model.discrete && (
              <path
                d={`${curve
                  .filter((p) => p.x >= clampLo && p.x <= clampHi)
                  .map((p, i) => `${i ? "L" : "M"} ${m.toX(p.x).toFixed(1)} ${m.toY(p.y).toFixed(1)}`)
                  .join(" ")} L ${m.toX(clampHi).toFixed(1)} ${m.toY(0).toFixed(1)} L ${m.toX(clampLo).toFixed(1)} ${m.toY(0).toFixed(1)} Z`}
                fill={ramp[3]}
                opacity={screen ? 0.22 : 0.18}
              />
            )}
            {/* discrete bars (glowing) */}
            {model.discrete &&
              curve.map((p) => {
                const inBand = p.x >= clampLo && p.x <= clampHi;
                const bw = (m.toX(1) - m.toX(0)) * 0.62;
                return (
                  <g key={p.x} className="gk-grow cursor-pointer" style={{ animationDelay: `${p.x * 0.015}s` }}>
                    <rect
                      x={m.toX(p.x) - bw / 2}
                      y={m.toY(p.y)}
                      width={bw}
                      height={Math.max(m.toY(0) - m.toY(p.y), 0)}
                      rx={3}
                      fill={inBand ? ramp[3] : ramp[0]}
                      opacity={inBand ? 0.9 : 0.6}
                    />
                    <GlowDot cx={m.toX(p.x)} cy={m.toY(p.y) - 4} r={2.6} color={inBand ? ramp[3] : ramp[0]} delay={p.x * 0.015} label={`P(X = ${p.x}) = ${fmt(p.y, 4)}`} />
                  </g>
                );
              })}
            {/* the density curve itself */}
            {!model.discrete && (
              <AnimatedLine
                key={`${family}-${P.mu}-${P.sigma}-${P.lambda}`}
                d={curve.map((p, i) => `${i ? "L" : "M"} ${m.toX(p.x).toFixed(1)} ${m.toY(p.y).toFixed(1)}`).join(" ")}
                color={ramp[0]}
                width={2.3}
              />
            )}
            {/* cdf overlay (right axis 0..1 mapped to same yMax) */}
            {showCdf && cdfCurve.length > 1 && (
              <path
                d={cdfCurve
                  .map((p, i) => `${i ? "L" : "M"} ${m.toX(p.x).toFixed(1)} ${m.toY(p.y * yTop).toFixed(1)}`)
                  .join(" ")}
                fill="none"
                stroke={ramp[5]}
                strokeWidth={1.6}
                strokeDasharray="6 4"
                opacity={0.9}
              />
            )}
            {/* draggable bounds */}
            {[clampLo, clampHi].map((bx, i) => (
              <g key={i} data-gk-nodrag>
                <line
                  x1={m.toX(bx)}
                  y1={m.padT}
                  x2={m.toX(bx)}
                  y2={m.H - m.padB}
                  stroke={ramp[3]}
                  strokeWidth={dragB === i ? 2 : 1.2}
                  strokeDasharray="4 3"
                  opacity={0.8}
                  style={{ cursor: "ew-resize" }}
                />
                <rect x={m.toX(bx) - 7} y={m.H - m.padB - 9} width={14} height={16} rx={3} fill={ramp[3]} opacity={dragB === i ? 1 : 0.85} style={{ cursor: "ew-resize" }} />
                <text x={m.toX(bx)} y={m.H - m.padB + 3} textAnchor="middle" className="fill-current font-mono text-[8px] font-bold" style={{ fill: "#0C0E13" }}>
                  {i === 0 ? "a" : "b"}
                </text>
              </g>
            ))}
          </>
        )}
      </GkPlot>
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 21 · SamplingDistributionSim — the Central Limit Theorem, live
// ---------------------------------------------------------------------------

export function SamplingDistributionSim({
  title = "Sampling distribution simulator",
  subtitle = "Draw random samples from a skewed population; the pile of sample means becomes normal — the Central Limit Theorem, live.",
  eyebrow = "Statistics",
  surface,
}: {
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  surface?: GkSurfaceMode;
}) {
  const mode = useGkSurface();
  const ramp = seriesFor(mode);
  const screen = mode === "screen";
  const LAMBDA = 0.8; // population: exponential(0.8), mean 1.25, sd 1.25
  const POP_MEAN = 1 / LAMBDA;
  const POP_SD = 1 / LAMBDA;

  const [n, setN] = useState(12);
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState(240); // ms per draw
  const [means, setMeans] = useState<number[]>([]);
  const [lastSample, setLastSample] = useState<number[]>([]);
  const rngRef = useRef(seeded(314));
  const timerRef = useRef<number | null>(null);

  const drawOne = () => {
    // exponential via inverse transform: −ln(U)/λ (seeded)
    const s: number[] = [];
    for (let i = 0; i < n; i++) s.push(-Math.log(Math.max(rngRef.current(), 1e-12)) / LAMBDA);
    const mn = s.reduce((a, b) => a + b, 0) / n;
    setLastSample(s);
    setMeans((prev) => [...prev.slice(-499), mn]);
  };

  useEffect(() => {
    if (!running) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      return;
    }
    timerRef.current = window.setInterval(drawOne, speed);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, speed, n]);

  // statistics of the means — computed, never assumed
  const N = means.length;
  const mOfMeans = N ? means.reduce((a, b) => a + b, 0) / N : 0;
  const sOfMeans = N > 1 ? Math.sqrt(means.reduce((a, b) => a + (b - mOfMeans) ** 2, 0) / (N - 1)) : 0;
  const predictedSe = POP_SD / Math.sqrt(n);

  // population pdf curve (computed)
  const popCurve = useMemo(() => {
    const pts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i <= 160; i++) {
      const x = (i / 160) * 5.6;
      pts.push({ x, y: LAMBDA * Math.exp(-LAMBDA * x) });
    }
    return pts;
  }, []);

  // histogram of means (computed)
  const hist = useMemo(() => {
    if (N < 2) return null;
    const [a, b] = paddedExtent(means);
    const bins = 22;
    const w = (b - a) / bins;
    const counts = new Array(bins).fill(0);
    for (const v of means) counts[Math.min(bins - 1, Math.max(0, Math.floor((v - a) / w)))]++;
    return { a, w, counts, max: Math.max(...counts) };
  }, [means]);

  // normal overlay N(POP_MEAN, predictedSe) — the theoretical target
  const targetCurve = useMemo(() => {
    const pts: Array<{ x: number; y: number }> = [];
    if (!hist) return pts;
    const total = N;
    for (let i = 0; i <= 120; i++) {
      const x = hist.a + (i / 120) * hist.w * 22;
      const pdf = Math.exp(-((x - POP_MEAN) ** 2) / (2 * predictedSe * predictedSe)) / (predictedSe * Math.sqrt(2 * Math.PI));
      pts.push({ x, y: pdf * total * hist.w });
    }
    return pts;
  }, [hist, N, predictedSe]);

  return (
    <GkFrame
      title={title}
      subtitle={subtitle}
      eyebrow={eyebrow}
      surface={surface}
      toolbar={
        <>
          <button
            type="button"
            onClick={() => setRunning(!running)}
            className={`rounded-lg border px-3 py-1 text-[11px] font-semibold transition-colors ${running ? "border-danger-border bg-danger-bg text-danger-text" : "border-viz-9/50 bg-viz-9/12 text-viz-9"}`}
            aria-pressed={running}
          >
            {running ? "⏸ pause" : "▶ run"}
          </button>
          <button
            type="button"
            onClick={drawOne}
            className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-3 transition-colors hover:text-ink"
          >
            +1 sample
          </button>
          <button
            type="button"
            onClick={() => {
              setMeans([]);
              setLastSample([]);
              setRunning(false);
              rngRef.current = seeded(314);
            }}
            className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-3 transition-colors hover:text-ink"
          >
            reset
          </button>
        </>
      }
      readouts={
        <GkReadouts
          items={[
            { label: "samples drawn", value: String(N) },
            { label: "mean of x̄", value: fmt(mOfMeans, 4) },
            { label: "sd of x̄ (observed)", value: fmt(sOfMeans, 4) },
            { label: "σ/√n (theory)", value: fmt(predictedSe, 4), color: ramp[3] },
            { label: "population μ", value: fmt(POP_MEAN, 4) },
          ]}
          cols={5}
        />
      }
      explanation={
        <>
          Each draw takes <span className="font-mono">n = {n}</span> independent values from the skewed population
          (exponential, λ = {LAMBDA}) and records their mean. As draws accumulate, the means stack into a bell
          shape centred on the population mean with spread <span className="font-mono">σ/√n</span> — even though
          the population is nothing like a bell.
        </>
      }
    >
      <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-2">
        <label className="flex items-center gap-3 text-xs font-medium text-ink-2">
          <span className="w-20 shrink-0 text-ink-3">sample size n</span>
          <input
            type="range"
            min={2}
            max={80}
            step={1}
            value={n}
            aria-label="Sample size n"
            onChange={(e) => setN(Number(e.target.value))}
            className="h-1.5 w-36 cursor-pointer appearance-none rounded-full bg-surface-inset accent-viz-9"
          />
          <span className="w-8 font-mono text-xs tabular text-ink">{n}</span>
        </label>
        <label className="flex items-center gap-3 text-xs font-medium text-ink-2">
          <span className="w-16 shrink-0 text-ink-3">speed</span>
          <input
            type="range"
            min={60}
            max={600}
            step={20}
            value={640 - speed}
            aria-label="Simulation speed"
            onChange={(e) => setSpeed(640 - Number(e.target.value))}
            className="h-1.5 w-28 cursor-pointer appearance-none rounded-full bg-surface-inset accent-viz-9"
          />
          <span className="w-14 font-mono text-xs tabular text-ink">{fmt(speed / 1000, 1)}s/draw</span>
        </label>
      </div>

      {/* top: population + latest sample */}
      <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-ink-3">population · exponential(λ = 0.8) — latest sample shown</p>
      <GkPlot
        xMin={0}
        xMax={5.6}
        yMin={0}
        yMax={0.9}
        xLabel="value"
        yLabel="density"
        aspect={2.6}
        grid="standard"
        ariaLabel="Population density with the latest drawn sample"
        yTickFormat={(v) => fmt(v, 2)}
      >
        {(m) => (
          <>
            <path
              d={`${popCurve.map((p, i) => `${i ? "L" : "M"} ${m.toX(p.x).toFixed(1)} ${m.toY(p.y).toFixed(1)}`).join(" ")} L ${m.toX(5.6).toFixed(1)} ${m.toY(0).toFixed(1)} Z`}
              fill={ramp[0]}
              opacity={screen ? 0.16 : 0.14}
            />
            <AnimatedLine
              key="pop"
              d={popCurve.map((p, i) => `${i ? "L" : "M"} ${m.toX(p.x).toFixed(1)} ${m.toY(p.y).toFixed(1)}`).join(" ")}
              color={ramp[0]}
              width={2}
            />
            {/* latest sample points scattered on their x positions */}
            {lastSample.map((v, i) => (
              <GlowDot
                key={i}
                cx={m.toX(Math.min(v, 5.6))}
                cy={m.toY(LAMBDA * Math.exp(-LAMBDA * Math.min(v, 5.6)))}
                r={3}
                color={ramp[5]}
                delay={i * 0.02}
                label={`draw ${i + 1}: ${fmt(v, 2)}`}
              />
            ))}
          </>
        )}
      </GkPlot>

      {/* bottom: histogram of sample means + theoretical normal */}
      <p className="mb-1.5 mt-4 text-[10px] font-bold uppercase tracking-[0.14em] text-ink-3">sampling distribution of the mean x̄ — {N} drawn</p>
      <GkPlot
        xMin={0}
        xMax={5.6}
        yMin={0}
        yMax={Math.max((hist?.max ?? 1) * 1.12, 1)}
        xLabel="x̄"
        yLabel="count"
        aspect={2.6}
        grid="standard"
        status={N < 2 ? "empty" : "ready"}
        emptyLabel="draw a few samples to build the distribution of the means"
        ariaLabel="Histogram of sample means with the theoretical normal overlay"
      >
        {(m) => {
          if (!hist) return null;
          return (
            <>
              {targetCurve.length > 1 && (
                <AnimatedLine
                  key={`target-${N}`}
                  d={targetCurve.map((p, i) => `${i ? "L" : "M"} ${m.toX(p.x).toFixed(1)} ${m.toY(p.y).toFixed(1)}`).join(" ")}
                  color={ramp[3]}
                  width={2}
                />
              )}
              {hist.counts.map((c, i) => {
                const x1 = m.toX(hist.a + i * hist.w);
                const x2 = m.toX(hist.a + (i + 1) * hist.w);
                return (
                  <rect
                    key={i}
                    x={x1 + 0.7}
                    y={m.toY(c)}
                    width={Math.max(x2 - x1 - 1.4, 2)}
                    height={Math.max(m.toY(0) - m.toY(c), 0)}
                    rx={2.5}
                    fill={ramp[0]}
                    opacity={0.7}
                  />
                );
              })}
              {/* population mean marker */}
              <line x1={m.toX(POP_MEAN)} y1={m.toY(0)} x2={m.toX(POP_MEAN)} y2={m.padT} stroke={ramp[5]} strokeWidth={1.4} strokeDasharray="5 4" opacity={0.85} />
              <text x={m.toX(POP_MEAN) + 5} y={m.padT + 10} className="fill-current font-mono text-[9.5px]" style={{ fill: ramp[5] }}>
                μ {fmt(POP_MEAN, 2)}
              </text>
            </>
          );
        }}
      </GkPlot>
    </GkFrame>
  );
}
