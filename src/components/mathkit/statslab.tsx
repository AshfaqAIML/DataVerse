"use client";

/**
 * mathkit/statslab.tsx — the statistics lab collection.
 *
 * CenterMeasuresLab · SpreadLab · FrequencyTableLab · SkewnessLab ·
 * BoxQuartileLab · NormalLab · DiscreteFamilyLab · SamplingLab ·
 * ConfidenceLab · HypothesisLab · CorrelationCovLab · RegressionLab
 *
 * Every statistic shown — mean, quartiles, γ₁, p-values, confidence
 * critical values, r, OLS coefficients — is computed from the visible
 * data with the textbook formula. Simulations are seeded and labelled.
 */

import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  AnimatedLine,
  GkFrame,
  GkPlot,
  GkReadouts,
  GkTip,
  GlowDot,
  useGkSurface,
  type GkMap,
} from "../graphkit/frame";
import { seriesFor, fmt, seeded } from "../graphkit/tokens";
import { erf, lgamma } from "../graphkit/stats";
import { FormulaBar, MathTex } from "./mathtex";
import { Chip, ParamGrid, ParamRow, Seg, Verdict, nfmt, signed } from "./controls";

const C = { a: "#8189DF", b: "#6FAEEA", sum: "#A98BDF", good: "#4FC492", warn: "#E3A669", bad: "#E08BA0", dim: "#9AA3B5" };

const gaussFactory = (rng: () => number) => () => {
  const u = Math.max(rng(), 1e-9);
  const v = Math.max(rng(), 1e-9);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};

// ---------------------------------------------------------------------------
// 24 · CenterMeasuresLab — mean, median and mode on a draggable dot strip
// ---------------------------------------------------------------------------

export function CenterMeasuresLab({ title = "Mean, median & mode", subtitle }: { title?: string; subtitle?: string }) {
  const [data, setData] = useState<number[]>([2, 3, 3, 4, 6, 7, 8, 9, 9, 9, 12]);
  const [drag, setDrag] = useState<number | null>(null);

  const sorted = [...data].sort((a, b) => a - b);
  const mean = data.reduce((a, b) => a + b, 0) / data.length;
  const median = data.length % 2 ? sorted[(data.length - 1) / 2] : (sorted[data.length / 2 - 1] + sorted[data.length / 2]) / 2;
  const counts = new Map<number, number>();
  for (const v of data) counts.set(v, (counts.get(v) ?? 0) + 1);
  const maxCount = Math.max(...counts.values());
  const modes = [...counts.entries()].filter(([, c]) => c === maxCount).map(([v]) => v);
  const isMultimodal = modes.length > 1 && maxCount > 1;

  const xMin = 0;
  const xMax = 15;

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "Drag any dot. The mean chases outliers; the median ignores them; the mode counts votes."}
      eyebrow="Statistics"
      tone="var(--dv-viz-9)"
      toolbar={
        <>
          <button type="button" onClick={() => setData((d) => [...d, 5])} className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-3 hover:text-ink">+ point</button>
          <button type="button" onClick={() => setData((d) => (d.length > 3 ? d.slice(0, -1) : d))} className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-3 hover:text-ink">− point</button>
          <button type="button" onClick={() => setData([2, 3, 3, 4, 6, 7, 8, 9, 9, 9, 12])} className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-3 hover:text-ink">reset</button>
        </>
      }
    >
      <FormulaBar
        tone="var(--dv-viz-9)"
        tex={`\\bar x = \\frac{\\sum x_i}{n} = \\frac{${data.reduce((a, b) => a + b, 0)}}{${data.length}} = ${nfmt(mean, 3)} \\qquad \\tilde x = ${nfmt(median, 2)} \\qquad \\text{mode} = ${modes.map((v) => v).join(", ")}`}
        note={`n = ${data.length}${isMultimodal ? " · multimodal" : ""}`}
      />
      <GkPlot
        xMin={xMin}
        xMax={xMax}
        yMin={-1.6}
        yMax={2.4}
        xLabel="value"
        aspect={2.8}
        grid="off"
        ariaLabel={`Dot strip with mean ${mean}, median ${median}, mode ${modes.join(", ")}`}
        yTicks={[]}
        onPointer={(e, m) => {
          if (e.type === "pointerleave") {
            setDrag(null);
            return;
          }
          const rect = e.currentTarget.getBoundingClientRect();
          const px = ((e.clientX - rect.left) / rect.width) * m.W;
          const x = Math.max(xMin, Math.min(xMax, m.fromX(px)));
          if (e.type === "pointerdown") {
            let best = -1;
            let bd = 0.5;
            data.forEach((v, i) => {
              const d = Math.abs(v - x);
              if (d < bd) {
                bd = d;
                best = i;
              }
            });
            setDrag(best >= 0 ? best : null);
          } else if (e.type === "pointermove" && drag !== null) {
            setData((prev) => prev.map((v, i) => (i === drag ? Math.round(x * 2) / 2 : v)));
          } else if (e.type === "pointerup") setDrag(null);
        }}
      >
        {(m) => (
          <>
            {/* stack repeated values */}
            {sorted.map((v, i) => {
              // stack height: count how many equal values came before
              const stack = sorted.slice(0, i).filter((q) => q === v).length;
              return (
                <GlowDot
                  key={i}
                  cx={m.toX(v)}
                  cy={m.toY(0) - stack * 0.28}
                  r={5}
                  color={C.a}
                  label={`x = ${nfmt(v, 1)}`}
                  active={drag === i}
                  focusable
                  onClick={() => setDrag(drag === i ? null : i)}
                />
              );
            })}
            {/* mean marker (triangle) */}
            <polygon points={`${m.toX(mean)},${m.toY(-1.05)} ${m.toX(mean) - 7},${m.toY(-1.5)} ${m.toX(mean) + 7},${m.toY(-1.5)}`} fill={C.sum} />
            <line x1={m.toX(mean)} y1={m.toY(-1.05)} x2={m.toX(mean)} y2={m.toY(0.6)} stroke={C.sum} strokeWidth={1.6} strokeDasharray="4 3" />
            <text x={m.toX(mean)} y={m.toY(-1.55) + 22} textAnchor="middle" className="fill-current font-mono text-[10px] font-bold" style={{ fill: C.sum }}>
              mean {nfmt(mean, 2)}
            </text>
            {/* median marker (line + label) */}
            <line x1={m.toX(median)} y1={m.toY(0.2)} x2={m.toX(median)} y2={m.toY(1.5)} stroke={C.good} strokeWidth={2.2} />
            <text x={m.toX(median)} y={m.toY(1.9)} textAnchor="middle" className="fill-current font-mono text-[10px] font-bold" style={{ fill: C.good }}>
              median {nfmt(median, 2)}
            </text>
            {/* mode halo */}
            {modes.map((v) => (
              <circle key={v} cx={m.toX(v)} cy={m.toY(-0.55)} r={9} fill="none" stroke={C.warn} strokeWidth={1.6} strokeDasharray="3 2" />
            ))}
            {maxCount > 1 && (
              <text x={m.toX(modes[0])} y={m.toY(-0.55) - 12} textAnchor="middle" className="fill-current font-mono text-[10px] font-bold" style={{ fill: C.warn }}>
                mode ×{maxCount}
              </text>
            )}
          </>
        )}
      </GkPlot>
      <GkReadouts
        cols={5}
        items={[
          { label: "n", value: String(data.length) },
          { label: "mean x̄", value: nfmt(mean, 3), color: C.sum },
          { label: "median", value: nfmt(median, 2), color: C.good },
          { label: "mode(s)", value: maxCount > 1 ? modes.join(", ") : "no repeats", color: C.warn },
          { label: "skew hint", value: mean > median + 0.2 ? "right-skewed" : mean < median - 0.2 ? "left-skewed" : "roughly symmetric" },
        ]}
      />
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 25 · SpreadLab — variance and standard deviation, visualized as squares
// ---------------------------------------------------------------------------

export function SpreadLab({ title = "Variance & standard deviation", subtitle }: { title?: string; subtitle?: string }) {
  const [spread, setSpread] = useState(2.2);
  const [sample, setSample] = useState(false);
  const rngRef = useRef(seeded(64));
  const [data, setData] = useState<number[]>(() => {
    const rng = seeded(64);
    const g = gaussFactory(rng);
    return Array.from({ length: 12 }, () => Math.round((8 + g() * 1.6) * 10) / 10);
  });

  const mean = data.reduce((a, b) => a + b, 0) / data.length;
  const devs = data.map((v) => v - mean);
  const denom = sample ? data.length - 1 : data.length;
  const variance = devs.reduce((a, d) => a + d * d, 0) / denom;
  const sd = Math.sqrt(variance);

  const xMin = 2;
  const xMax = 14;
  const pxPerUnit = 44;

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "Each deviation becomes a literal square — the variance is their average area, σ its side length."}
      eyebrow="Statistics"
      tone="var(--dv-viz-9)"
      toolbar={
        <>
          <Chip active={sample} onClick={() => setSample(!sample)} tone="var(--dv-viz-9)">divide by n − 1 (sample)</Chip>
          <button
            type="button"
            onClick={() => {
              const g = gaussFactory(rngRef.current);
              setData(Array.from({ length: 12 }, () => Math.round((8 + g() * spread) * 10) / 10));
            }}
            className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-3 hover:text-ink"
          >
            new sample
          </button>
        </>
      }
    >
      <FormulaBar
        tone="var(--dv-viz-9)"
        tex={`\\sigma^2 = \\frac{\\sum (x_i - \\bar x)^2}{${sample ? "n-1" : "n"}} = \\frac{${nfmt(devs.reduce((a, d) => a + d * d, 0), 2)}}{${denom}} = ${nfmt(variance, 3)} \\qquad \\sigma = ${nfmt(sd, 3)}`}
        note="σ has the same units as the data"
      />
      <ParamGrid>
        <ParamRow label="spread of new samples" tex="\\sigma_{\\text{gen}}" value={spread} min={0.4} max={4} step={0.1} onChange={setSpread} accent="accent-viz-9" />
      </ParamGrid>
      <div className="gk-scroll gk-screen relative">
        <svg viewBox="0 0 680 420" role="img" aria-label={`Variance visualization, sigma = ${sd}`} style={{ width: "100%", height: "auto", display: "block" }}>
          {/* mean line */}
          <line x1={40 + (mean - xMin) * pxPerUnit} y1={30} x2={40 + (mean - xMin) * pxPerUnit} y2={330} stroke={C.sum} strokeWidth={2} strokeDasharray="6 4" />
          <text x={40 + (mean - xMin) * pxPerUnit + 6} y={44} className="fill-current font-mono text-[10px] font-bold" style={{ fill: C.sum }}>
            x̄ = {nfmt(mean, 2)}
          </text>
          {/* deviation stems + squares */}
          {data.map((v, i) => {
            const x = 40 + (v - xMin) * pxPerUnit;
            const dev = v - mean;
            const size = Math.abs(dev) * pxPerUnit;
            const yTop = 90 + (i % 4) * 62;
            return (
              <g key={i} className="gk-pop" style={{ animationDelay: `${i * 0.03}s` }}>
                <line x1={x} y1={58} x2={x} y2={yTop} stroke={dev > 0 ? C.good : C.bad} strokeWidth={1} opacity={0.5} />
                <circle cx={x} cy={54} r={4.5} fill={dev > 0 ? C.good : C.bad} />
                {/* the deviation square: side ∝ |dev| */}
                <rect
                  x={dev > 0 ? x : x - size}
                  y={yTop}
                  width={Math.max(size, 1)}
                  height={Math.max(size, 1)}
                  fill={dev > 0 ? C.good : C.bad}
                  opacity={0.3}
                  stroke={dev > 0 ? C.good : C.bad}
                  strokeWidth={1}
                />
                {size > 26 && (
                  <text x={dev > 0 ? x + size / 2 : x - size / 2} y={yTop + size / 2 + 3} textAnchor="middle" className="fill-current font-mono text-[8.5px]" style={{ fill: "#C9CEDA" }}>
                    {nfmt(dev * dev, 1)}
                  </text>
                )}
              </g>
            );
          })}
          {/* σ ruler */}
          <g>
            <line x1={40 + (mean - xMin) * pxPerUnit} y1={356} x2={40 + (mean + sd - xMin) * pxPerUnit} y2={356} stroke={C.a} strokeWidth={3} />
            <line x1={40 + (mean + sd - xMin) * pxPerUnit} y1={350} x2={40 + (mean + sd - xMin) * pxPerUnit} y2={362} stroke={C.a} strokeWidth={2} />
            <text x={40 + (mean + sd / 2 - xMin) * pxPerUnit} y={378} textAnchor="middle" className="fill-current font-mono text-[10px] font-bold" style={{ fill: C.a }}>
              σ = {nfmt(sd, 2)}
            </text>
          </g>
        </svg>
      </div>
      <GkReadouts
        cols={4}
        items={[
          { label: "n", value: String(data.length) },
          { label: "Σ(xᵢ−x̄)²", value: nfmt(devs.reduce((a, d) => a + d * d, 0), 2) },
          { label: `variance (÷ ${denom})`, value: nfmt(variance, 3) },
          { label: "std dev σ", value: nfmt(sd, 3) },
        ]}
      />
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 26 · FrequencyTableLab — bins, counts, relative and cumulative
// ---------------------------------------------------------------------------

export function FrequencyTableLab({ title = "Frequency distributions", subtitle }: { title?: string; subtitle?: string }) {
  const [width, setWidth] = useState(2);
  // seeded exam scores, n = 60
  const data = useMemo(() => {
    const rng = seeded(97);
    const g = gaussFactory(rng);
    return Array.from({ length: 60 }, () => Math.max(20, Math.min(100, Math.round(62 + g() * 12))));
  }, []);
  const lo = 20;
  const hi = 100;
  const bins = useMemo(() => {
    const nb = Math.round((hi - lo) / width);
    const counts = new Array(nb).fill(0);
    for (const v of data) counts[Math.min(nb - 1, Math.floor((v - lo) / width))]++;
    return Array.from({ length: nb }, (_, i) => {
      const a = lo + i * width;
      const b = a + width;
      const cum = data.filter((v) => v < b).length;
      return { a, b, count: counts[i], rel: counts[i] / data.length, cum };
    });
  }, [data, width]);
  const maxCount = Math.max(...bins.map((b) => b.count));

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "One dataset, one class width slider — the table and the bars stay in lock-step."}
      eyebrow="Statistics"
      tone="var(--dv-viz-9)"
    >
      <FormulaBar
        tone="var(--dv-viz-9)"
        tex={`n = ${data.length} \\text{ values},\\; ${bins.length} \\text{ classes},\\; \\text{width} = ${width}`}
        note="relative frequencies sum to 1"
      />
      <ParamGrid>
        <ParamRow label="class width" tex="w" value={width} min={1} max={10} step={1} digits={0} onChange={setWidth} accent="accent-viz-9" />
      </ParamGrid>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* the table */}
        <div className="overflow-hidden rounded-xl border border-border-subtle">
          <table className="w-full text-left font-mono text-[11.5px] tabular">
            <thead className="bg-surface-inset text-[10px] uppercase tracking-[0.06em] text-ink-3">
              <tr>
                <th className="px-3 py-2 font-bold">class</th>
                <th className="px-3 py-2 font-bold">tally</th>
                <th className="px-3 py-2 font-bold">freq</th>
                <th className="px-3 py-2 font-bold">rel</th>
                <th className="px-3 py-2 font-bold">cum</th>
              </tr>
            </thead>
            <tbody className="bg-surface text-ink">
              {bins.map((b) => (
                <tr key={b.a} className="border-t border-border-subtle/60">
                  <td className="px-3 py-1.5">[{b.a}, {b.b})</td>
                  <td className="px-3 py-1.5">
                    <span className="inline-block h-3 rounded-[3px]" style={{ width: `${(b.count / maxCount) * 84}px`, background: C.a, opacity: 0.75 }} />
                  </td>
                  <td className="px-3 py-1.5 font-semibold">{b.count}</td>
                  <td className="px-3 py-1.5 text-ink-2">{(b.rel * 100).toFixed(1)}%</td>
                  <td className="px-3 py-1.5 text-ink-2">{b.cum}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* the histogram view */}
        <GkPlot xMin={lo} xMax={hi} yMin={0} yMax={maxCount * 1.15} xLabel="score" yLabel="frequency" aspect={1.35} grid="standard" ariaLabel="Frequency histogram">
          {(m) => (
            <>
              {bins.map((b, i) => (
                <rect
                  key={i}
                  x={m.toX(b.a) + 0.8}
                  y={m.toY(b.count)}
                  width={Math.max(m.toX(b.b) - m.toX(b.a) - 1.6, 2)}
                  height={Math.max(m.toY(0) - m.toY(b.count), 0)}
                  rx={2.5}
                  fill={C.a}
                  opacity={0.72}
                  className="gk-grow"
                  style={{ animationDelay: `${i * 0.03}s` }}
                />
              ))}
            </>
          )}
        </GkPlot>
      </div>
      <GkReadouts
        cols={4}
        items={[
          { label: "Σ frequency", value: String(bins.reduce((a, b) => a + b.count, 0)) },
          { label: "Σ relative", value: `${(bins.reduce((a, b) => a + b.rel, 0) * 100).toFixed(1)}%` },
          { label: "modal class", value: `[${bins.reduce((best, b) => (b.count > best.count ? b : best)).a}, ${bins.reduce((best, b) => (b.count > best.count ? b : best)).b})` },
          { label: "median class", value: `[${bins.find((b) => b.cum >= data.length / 2)?.a ?? "—"}, …)` },
        ]}
      />
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 27 · SkewnessLab — shape, γ₁ and the mean-median tug
// ---------------------------------------------------------------------------

export function SkewnessLab({ title = "Skewness", subtitle }: { title?: string; subtitle?: string }) {
  const [skew, setSkew] = useState(1.4);
  const [n, setN] = useState(400);
  // gamma-family sample: X = μ + (gamma-draw) — honest seeded simulation
  const { hist, sample, gamma1, mean, median, sd } = useMemo(() => {
    const rng = seeded(31);
    const k = Math.max(0.12, Math.abs(skew)); // shape
    const vals: number[] = [];
    // Gamma(k, 1) via Marsaglia–Tsang (rejection-free for k ≥ 1; sum for k < 1)
    const gamma = () => {
      if (k < 1) {
        // add-one trick
        let u = rng();
        while (u < 1e-12) u = rng();
        return -Math.log(u) * gamma1Plus();
      }
      const d = k - 1 / 3;
      const c = 1 / Math.sqrt(9 * d);
      for (;;) {
        let x: number;
        let v: number;
        do {
          const u1 = Math.max(rng(), 1e-12);
          const u2 = Math.max(rng(), 1e-12);
          x = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
          v = 1 + c * x;
        } while (v <= 0);
        v = v * v * v;
        const u = rng();
        if (u < 1 - 0.0331 * x ** 4) return d * v;
        if (Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
      }
    };
    const gamma1Plus = () => {
      // Gamma(k+1) via the same Marsaglia–Tsang with k+1
      const kk = k + 1;
      const d = kk - 1 / 3;
      const c = 1 / Math.sqrt(9 * d);
      for (;;) {
        let x: number;
        let v: number;
        do {
          const u1 = Math.max(rng(), 1e-12);
          const u2 = Math.max(rng(), 1e-12);
          x = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
          v = 1 + c * x;
        } while (v <= 0);
        v = v * v * v;
        const u = rng();
        if (u < 1 - 0.0331 * x ** 4) return d * v;
        if (Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
      }
    };
    for (let i = 0; i < n; i++) {
      const g = gamma();
      vals.push(skew >= 0 ? g : -g);
    }
    const sortedVals = [...vals].sort((a, b) => a - b);
    const m1 = vals.reduce((a, b) => a + b, 0) / n;
    const m2 = vals.reduce((a, b) => a + (b - m1) ** 2, 0) / n;
    const m3 = vals.reduce((a, b) => a + (b - m1) ** 3, 0) / n;
    const g1 = m2 > 0 ? m3 / Math.pow(m2, 1.5) : 0;
    const bins = 26;
    const lo = sortedVals[0];
    const hi = sortedVals[n - 1];
    const w = (hi - lo) / bins || 1;
    const counts = new Array(bins).fill(0);
    for (const v of vals) counts[Math.min(bins - 1, Math.max(0, Math.floor((v - lo) / w)))]++;
    return { hist: { counts, lo, w, bins }, sample: vals, gamma1: g1, mean: m1, median: sortedVals[Math.floor(n / 2)], sd: Math.sqrt(m2) };
  }, [skew, n]);

  const maxC = Math.max(...hist.counts);

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "A gamma sample whose shape you control — the mean gets dragged toward the tail while the median holds its ground."}
      eyebrow="Statistics"
      tone="var(--dv-viz-9)"
    >
      <FormulaBar
        tone="var(--dv-viz-9)"
        tex={`g_1 = \\frac{m_3}{m_2^{3/2}} = ${nfmt(gamma1, 3)} \\qquad \\bar x = ${nfmt(mean, 2)},\\; \\tilde x = ${nfmt(median, 2)},\\; s = ${nfmt(sd, 2)}`}
        note={Math.abs(gamma1) < 0.15 ? "roughly symmetric" : gamma1 > 0 ? "right (positive) skew — tail runs right" : "left (negative) skew — tail runs left"}
      />
      <ParamGrid>
        <ParamRow label="skew (gamma shape, sign flips direction)" tex="\\text{skew}" value={skew} min={-4} max={4} step={0.1} onChange={setSkew} accent="accent-viz-9" />
        <ParamRow label="sample size" tex="n" value={n} min={100} max={1200} step={50} digits={0} onChange={setN} accent="accent-viz-9" />
      </ParamGrid>
      <GkPlot xMin={hist.lo} xMax={hist.lo + hist.w * hist.bins} yMin={0} yMax={maxC * 1.14} xLabel="value" yLabel="count" aspect={1.7} grid="standard" ariaLabel="Skewed distribution histogram">
        {(m) => (
          <>
            {hist.counts.map((c, i) => (
              <rect
                key={i}
                x={m.toX(hist.lo + i * hist.w) + 0.7}
                y={m.toY(c)}
                width={Math.max(m.toX(hist.lo + (i + 1) * hist.w) - m.toX(hist.lo + i * hist.w) - 1.4, 2)}
                height={Math.max(m.toY(0) - m.toY(c), 0)}
                rx={2.5}
                fill={gamma1 >= 0 ? C.a : C.b}
                opacity={0.72}
                className="gk-grow"
                style={{ animationDelay: `${i * 0.012}s` }}
              />
            ))}
            <line x1={m.toX(mean)} y1={m.toY(0)} x2={m.toX(mean)} y2={m.padT} stroke={C.sum} strokeWidth={2.2} strokeDasharray="5 4" />
            <text x={m.toX(mean) + 5} y={m.padT + 10} className="fill-current font-mono text-[9.5px] font-bold" style={{ fill: C.sum }}>
              mean {nfmt(mean, 2)}
            </text>
            <line x1={m.toX(median)} y1={m.toY(0)} x2={m.toX(median)} y2={m.padT} stroke={C.good} strokeWidth={2.2} strokeDasharray="2 3" />
            <text x={m.toX(median) - 5} y={m.padT + 24} textAnchor="end" className="fill-current font-mono text-[9.5px] font-bold" style={{ fill: C.good }}>
              median {nfmt(median, 2)}
            </text>
          </>
        )}
      </GkPlot>
      <GkReadouts
        cols={4}
        items={[
          { label: "skewness g₁", value: nfmt(gamma1, 3) },
          { label: "mean − median", value: signed(mean - median, 2) },
          { label: "direction", value: gamma1 > 0.15 ? "right tail" : gamma1 < -0.15 ? "left tail" : "symmetric-ish" },
          { label: "rule of thumb", value: "skew pulls the mean, not the median" },
        ]}
      />
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 28 · BoxQuartileLab — quartiles, fences and outliers
// ---------------------------------------------------------------------------

export function BoxQuartileLab({ title = "Box plots, quartiles & outliers", subtitle }: { title?: string; subtitle?: string }) {
  const [tail, setTail] = useState(3);
  const [showPoints, setShowPoints] = useState(true);
  const data = useMemo(() => {
    const rng = seeded(55);
    const g = gaussFactory(rng);
    const core = Array.from({ length: 42 }, () => 55 + g() * 9);
    const outliers: number[] = [];
    for (let i = 0; i < tail; i++) outliers.push(55 + 24 + rng() * 12);
    return [...core, ...outliers];
  }, [tail]);

  const sorted = [...data].sort((a, b) => a - b);
  const q = (p: number) => {
    const pos = (sorted.length - 1) * p;
    const lo = Math.floor(pos);
    const hi = Math.ceil(pos);
    return sorted[lo] + (pos - lo) * (sorted[hi] - sorted[lo]);
  };
  const q1 = q(0.25);
  const q2 = q(0.5);
  const q3 = q(0.75);
  const iqr = q3 - q1;
  const loFence = q1 - 1.5 * iqr;
  const hiFence = q3 + 1.5 * iqr;
  const inliers = sorted.filter((v) => v >= loFence && v <= hiFence);
  const whiskLo = inliers[0];
  const whiskHi = inliers[inliers.length - 1];
  const outliers = sorted.filter((v) => v < loFence || v > hiFence);

  const xMin = 30;
  const xMax = 105;

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "The five-number summary as a picture, with the 1.5·IQR rule catching outliers live."}
      eyebrow="Statistics"
      tone="var(--dv-viz-9)"
      toolbar={<Chip active={showPoints} onClick={() => setShowPoints(!showPoints)} tone="var(--dv-viz-9)">raw points</Chip>}
    >
      <FormulaBar
        tone="var(--dv-viz-9)"
        tex={`Q_1 = ${nfmt(q1, 2)},\\; Q_2 = ${nfmt(q2, 2)},\\; Q_3 = ${nfmt(q3, 2)} \\Rightarrow \\text{IQR} = ${nfmt(iqr, 2)}`}
        note={`fences at ${nfmt(loFence, 1)} and ${nfmt(hiFence, 1)} — ${outliers.length} outlier${outliers.length === 1 ? "" : "s"}`}
      />
      <ParamGrid>
        <ParamRow label="high outliers injected" tex="k" value={tail} min={0} max={8} step={1} digits={0} onChange={setTail} accent="accent-viz-9" />
      </ParamGrid>
      <GkPlot xMin={xMin} xMax={xMax} yMin={-1} yMax={2.6} xLabel="value" aspect={2.7} grid="standard" yTicks={[0, 1]} yTickFormat={() => ""} ariaLabel="Box plot with quartile strip">
        {(m) => {
          const cy = m.toY(0.4);
          const boxH = (m.toY(0) - m.toY(0.85)) || 30;
          return (
            <>
              {/* dot strip on the second track */}
              {showPoints &&
                sorted.map((v, i) => {
                  const isOut = v < loFence || v > hiFence;
                  return (
                    <GlowDot
                      key={i}
                      cx={m.toX(v)}
                      cy={m.toY(1.9) + ((i % 3) - 1) * 0.09 * (m.toY(0) - m.toY(1))}
                      r={isOut ? 3.6 : 2.4}
                      color={isOut ? C.bad : C.dim}
                      label={`x = ${nfmt(v, 1)}${isOut ? " (outlier)" : ""}`}
                      focusable
                    />
                  );
                })}
              {/* fences */}
              {[loFence, hiFence].map((f, i) => (
                <g key={i}>
                  <line x1={m.toX(f)} y1={cy - boxH} x2={m.toX(f)} y2={cy + boxH + 26} stroke={C.bad} strokeWidth={1.2} strokeDasharray="4 3" opacity={0.75} />
                  <text x={m.toX(f)} y={cy + boxH + 38} textAnchor="middle" className="fill-current font-mono text-[9px]" style={{ fill: C.bad }}>
                    {i === 0 ? "Q1 − 1.5·IQR" : "Q3 + 1.5·IQR"}
                  </text>
                </g>
              ))}
              {/* whiskers */}
              <line x1={m.toX(whiskLo)} y1={cy} x2={m.toX(q1)} y2={cy} stroke={C.a} strokeWidth={1.4} />
              <line x1={m.toX(q3)} y1={cy} x2={m.toX(whiskHi)} y2={cy} stroke={C.a} strokeWidth={1.4} />
              <line x1={m.toX(whiskLo)} y1={cy - boxH / 3} x2={m.toX(whiskLo)} y2={cy + boxH / 3} stroke={C.a} strokeWidth={1.8} />
              <line x1={m.toX(whiskHi)} y1={cy - boxH / 3} x2={m.toX(whiskHi)} y2={cy + boxH / 3} stroke={C.a} strokeWidth={1.8} />
              {/* box */}
              <rect x={m.toX(q1)} y={cy - boxH / 2} width={m.toX(q3) - m.toX(q1)} height={boxH} rx={5} fill={`color-mix(in srgb, ${C.a} 32%, #10131D)`} stroke={C.a} strokeWidth={1.4} className="gk-sweep" />
              <line x1={m.toX(q2)} y1={cy - boxH / 2 - 3} x2={m.toX(q2)} y2={cy + boxH / 2 + 3} stroke={C.sum} strokeWidth={5} opacity={0.25} />
              <line x1={m.toX(q2)} y1={cy - boxH / 2 - 3} x2={m.toX(q2)} y2={cy + boxH / 2 + 3} stroke={C.sum} strokeWidth={2.4} />
              {/* outlier markers */}
              {outliers.map((v, i) => (
                <GlowDot key={i} cx={m.toX(v)} cy={cy} r={4.5} color={C.bad} label={`outlier ${nfmt(v, 1)}`} focusable />
              ))}
              {/* quartile labels */}
              {[
                { v: q1, label: "Q1", dy: -boxH / 2 - 8 },
                { v: q2, label: "median", dy: boxH / 2 + 14 },
                { v: q3, label: "Q3", dy: -boxH / 2 - 8 },
              ].map((it) => (
                <text key={it.label} x={m.toX(it.v)} y={cy + it.dy} textAnchor="middle" className="fill-current font-mono text-[9.5px] font-bold" style={{ fill: it.label === "median" ? C.sum : C.a }}>
                  {it.label} {nfmt(it.v, 1)}
                </text>
              ))}
            </>
          );
        }}
      </GkPlot>
      <GkReadouts
        cols={5}
        items={[
          { label: "min (inlier)", value: nfmt(whiskLo, 1) },
          { label: "Q1", value: nfmt(q1, 2) },
          { label: "median", value: nfmt(q2, 2) },
          { label: "Q3", value: nfmt(q3, 2) },
          { label: "max (inlier)", value: nfmt(whiskHi, 1) },
        ]}
      />
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 29 · NormalLab — μ, σ, z-scores, empirical rule, live probability
// ---------------------------------------------------------------------------

export function NormalLab({ title = "Normal distribution", subtitle }: { title?: string; subtitle?: string }) {
  const [mu, setMu] = useState(0);
  const [sigma, setSigma] = useState(1.4);
  const [boundA, setBoundA] = useState(-1.4);
  const [boundB, setBoundB] = useState(1.4);
  const [showRule, setShowRule] = useState(true);
  const phi = (x: number) => Math.exp(-((x - mu) ** 2) / (2 * sigma * sigma)) / (sigma * Math.sqrt(2 * Math.PI));
  const Phi = (x: number) => 0.5 * (1 + erf((x - mu) / (sigma * Math.SQRT2)));
  const prob = Phi(boundB) - Phi(boundA);
  const xMin = mu - 4.4 * sigma;
  const xMax = mu + 4.4 * sigma;

  const curve: string[] = [];
  for (let i = 0; i <= 240; i++) {
    const x = xMin + ((xMax - xMin) * i) / 240;
    curve.push(`${i ? "L" : "M"} ${x.toFixed(3)} ${phi(x).toFixed(5)}`);
  }

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "Shift μ, stretch σ, drag the bounds — probability is area, and the area is integrated live."}
      eyebrow="Statistics"
      tone="var(--dv-viz-9)"
      toolbar={<Chip active={showRule} onClick={() => setShowRule(!showRule)} tone="var(--dv-viz-9)">68–95–99.7 rule</Chip>}
    >
      <FormulaBar
        tone="var(--dv-viz-9)"
        tex={`X \\sim N(${nfmt(mu, 1)},\\, ${nfmt(sigma ** 2, 2)}) \\quad P(${nfmt(boundA, 2)} \\le X \\le ${nfmt(boundB, 2)}) = ${nfmt(prob, 4)}`}
        note={`z-bounds: ${signed((boundA - mu) / sigma, 2)} to ${signed((boundB - mu) / sigma, 2)}`}
      />
      <ParamGrid>
        <ParamRow label="mean" tex="\\mu" value={mu} min={-4} max={4} step={0.1} onChange={setMu} accent="accent-viz-9" />
        <ParamRow label="std dev" tex="\\sigma" value={sigma} min={0.3} max={2.5} step={0.05} onChange={setSigma} accent="accent-viz-9" />
        <ParamRow label="bound a" tex="a" value={boundA} min={-8} max={8} step={0.1} onChange={setBoundA} accent="accent-viz-9" />
        <ParamRow label="bound b" tex="b" value={boundB} min={-8} max={8} step={0.1} onChange={setBoundB} accent="accent-viz-9" />
      </ParamGrid>
      <GkPlot xMin={xMin} xMax={xMax} yMin={0} yMax={phi(mu) * 1.18} xLabel="x" yLabel="density" aspect={1.75} grid="fine" ariaLabel={`Normal distribution mu ${mu} sigma ${sigma}`}>
        {(m) => (
          <>
            {/* empirical rule bands */}
            {showRule &&
              [1, 2, 3].map((k, i) => (
                <rect
                  key={k}
                  x={m.toX(mu - k * sigma)}
                  y={m.toY(phi(mu) * 0.0)}
                  width={m.toX(mu + k * sigma) - m.toX(mu - k * sigma)}
                  height={m.toY(0) - m.toY(phi(mu))}
                  fill={C.good}
                  opacity={0.05 + i * 0.04}
                />
              ))}
            {/* shaded probability */}
            <path
              d={`${
                curve.filter((_, i) => {
                  const x = xMin + ((xMax - xMin) * i) / 240;
                  return x >= boundA && x <= boundB;
                }).map((seg) => {
                  const [cmd, xs, ys] = seg.split(" ");
                  return `${cmd} ${m.toX(Number(xs)).toFixed(1)} ${m.toY(Number(ys)).toFixed(1)}`;
                }).join(" ").replace(/^L/, "M")
              } L ${m.toX(boundB).toFixed(1)} ${m.toY(0).toFixed(1)} L ${m.toX(boundA).toFixed(1)} ${m.toY(0).toFixed(1)} Z`}
              fill={C.sum}
              opacity={0.26}
            />
            <AnimatedLine
              d={curve.map((seg) => {
                const [cmd, xs, ys] = seg.split(" ");
                return `${cmd} ${m.toX(Number(xs)).toFixed(1)} ${m.toY(Number(ys)).toFixed(1)}`;
              }).join(" ")}
              color={C.a}
              width={2.4}
            />
            {/* bounds */}
            {[boundA, boundB].map((bx, i) => (
              <g key={i}>
                <line x1={m.toX(bx)} y1={m.toY(0)} x2={m.toX(bx)} y2={m.toY(phi(bx))} stroke={C.sum} strokeWidth={1.6} strokeDasharray="4 3" />
                <GlowDot cx={m.toX(bx)} cy={m.toY(phi(bx))} r={4} color={C.sum} label={`x = ${nfmt(bx, 2)}, z = ${nfmt((bx - mu) / sigma, 2)}`} focusable />
              </g>
            ))}
            {/* mean marker */}
            <line x1={m.toX(mu)} y1={m.toY(0)} x2={m.toX(mu)} y2={m.toY(phi(mu))} stroke={C.good} strokeWidth={1.8} strokeDasharray="2 3" />
            <GlowDot cx={m.toX(mu)} cy={m.toY(phi(mu))} r={4.5} color={C.good} active label={`peak at μ = ${nfmt(mu, 1)}`} focusable />
            {showRule &&
              [1, 2, 3].map((k) => (
                <text key={k} x={m.toX(mu + k * sigma) + 4} y={m.toY(0) + 14} className="fill-current font-mono text-[9px]" style={{ fill: C.good, opacity: 0.9 }}>
                  μ+{k}σ
                </text>
              ))}
          </>
        )}
      </GkPlot>
      <GkReadouts
        cols={5}
        items={[
          { label: "P(a ≤ X ≤ b)", value: nfmt(prob, 4), color: C.sum },
          { label: "z(a)", value: nfmt((boundA - mu) / sigma, 2) },
          { label: "z(b)", value: nfmt((boundB - mu) / sigma, 2) },
          { label: "P(|Z| ≤ 1)", value: "0.6827 (the 68% rule)" },
          { label: "peak density", value: nfmt(phi(mu), 4) },
        ]}
      />
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 30 · DiscreteFamilyLab — binomial & Poisson with normal approximation
// ---------------------------------------------------------------------------

export function DiscreteFamilyLab({ title = "Binomial & Poisson distributions", subtitle }: { title?: string; subtitle?: string }) {
  const [family, setFamily] = useState<"binomial" | "poisson">("binomial");
  const [np, setNp] = useState(18);
  const [pp, setPp] = useState(0.35);
  const [lam, setLam] = useState(5);
  const [showApprox, setShowApprox] = useState(true);

  const pmf = (k: number) =>
    family === "binomial"
      ? Math.exp(lgamma(np + 1) - lgamma(k + 1) - lgamma(np - k + 1) + k * Math.log(pp) + (np - k) * Math.log(1 - pp))
      : Math.exp(-lam + k * Math.log(lam) - lgamma(k + 1));
  const mean = family === "binomial" ? np * pp : lam;
  const variance = family === "binomial" ? np * pp * (1 - pp) : lam;
  const K = family === "binomial" ? np : Math.ceil(mean + 4 * Math.sqrt(variance));
  const ks = Array.from({ length: K + 1 }, (_, i) => i);
  const maxP = Math.max(...ks.map(pmf));

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "Two counting distributions and the normal that emerges when the numbers get large."}
      eyebrow="Statistics"
      tone="var(--dv-viz-9)"
      toolbar={
        <>
          <Seg value={family} options={[{ value: "binomial", label: "binomial" }, { value: "poisson", label: "Poisson" }]} onChange={setFamily} label="Family" />
          <Chip active={showApprox} onClick={() => setShowApprox(!showApprox)} tone="var(--dv-viz-9)">normal approx</Chip>
        </>
      }
    >
      <FormulaBar
        tone="var(--dv-viz-9)"
        tex={
          family === "binomial"
            ? `P(X = k) = \\binom{${np}}{k}(${nfmt(pp, 2)})^k(${nfmt(1 - pp, 2)})^{${np}-k} \\quad \\mu = np = ${nfmt(mean, 2)},\\; \\sigma^2 = np(1-p) = ${nfmt(variance, 2)}`
            : `P(X = k) = \\frac{\\lambda^k e^{-\\lambda}}{k!} \\quad \\lambda = ${nfmt(lam, 1)},\\; \\mu = \\sigma^2 = ${nfmt(lam, 1)}`
        }
        note={family === "binomial" ? `${np} trials` : `events per interval`}
      />
      <ParamGrid>
        {family === "binomial" ? (
          <>
            <ParamRow label="trials" tex="n" value={np} min={2} max={40} step={1} digits={0} onChange={setNp} accent="accent-viz-9" />
            <ParamRow label="success prob" tex="p" value={pp} min={0.05} max={0.95} step={0.05} onChange={setPp} accent="accent-viz-9" />
          </>
        ) : (
          <ParamRow label="rate" tex="\\lambda" value={lam} min={0.5} max={16} step={0.5} onChange={setLam} accent="accent-viz-9" />
        )}
      </ParamGrid>
      <GkPlot xMin={-0.8} xMax={K + 0.8} yMin={0} yMax={maxP * 1.16} xLabel="k" yLabel="P(X = k)" aspect={1.7} grid="standard" xTicks={ks.filter((_, i) => K <= 22 || i % 2 === 0)} xTickFormat={(v) => String(Math.round(v))} ariaLabel="Discrete distribution">
        {(m) => {
          const bw = (m.toX(1) - m.toX(0)) * 0.62;
          // normal approximation curve
          const approx: string[] = [];
          if (showApprox) {
            const sd = Math.sqrt(variance);
            for (let i = 0; i <= 160; i++) {
              const x = -0.5 + ((K + 1) * i) / 160;
              const y = Math.exp(-((x - mean) ** 2) / (2 * sd * sd)) / (sd * Math.sqrt(2 * Math.PI));
              approx.push(`${i ? "L" : "M"} ${m.toX(x).toFixed(1)} ${m.toY(y).toFixed(3)}`);
            }
          }
          return (
            <>
              {showApprox && <path d={approx.join(" ")} fill="none" stroke={C.warn} strokeWidth={2} strokeDasharray="6 4" opacity={0.9} />}
              {ks.map((k) => (
                <g key={k} className="gk-grow cursor-pointer" style={{ animationDelay: `${k * 0.018}s` }}>
                  <rect x={m.toX(k) - bw / 2} y={m.toY(pmf(k))} width={bw} height={Math.max(m.toY(0) - m.toY(pmf(k)), 0)} rx={3} fill={C.a} opacity={0.78} />
                  <GlowDot cx={m.toX(k)} cy={m.toY(pmf(k))} r={2.8} color={C.a} label={`P(X = ${k}) = ${nfmt(pmf(k), 4)}`} />
                </g>
              ))}
              {/* mean marker */}
              <line x1={m.toX(mean)} y1={m.toY(0)} x2={m.toX(mean)} y2={m.toY(maxP * 1.05)} stroke={C.good} strokeWidth={1.6} strokeDasharray="5 4" />
              <text x={m.toX(mean) + 5} y={m.toY(maxP * 1.05) - 4} className="fill-current font-mono text-[9.5px] font-bold" style={{ fill: C.good }}>
                μ = {nfmt(mean, 2)}
              </text>
            </>
          );
        }}
      </GkPlot>
      <GkReadouts
        cols={4}
        items={[
          { label: "mean μ", value: nfmt(mean, 2) },
          { label: "variance σ²", value: nfmt(variance, 2) },
          { label: "mode k", value: String(ks.reduce((best, k) => (pmf(k) > pmf(best) ? k : best), 0)) },
          { label: "approx valid?", value: family === "binomial" ? (np * pp >= 5 && np * (1 - pp) >= 5 ? "yes (np, nq ≥ 5)" : "weak — counts too small") : mean >= 10 ? "reasonable for λ ≥ 10" : "rough for small λ" },
        ]}
      />
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 31 · SamplingLab — the CLT across four populations
// ---------------------------------------------------------------------------

const POPULATIONS = {
  exponential: { label: "exponential (very skewed)", draw: (rng: () => number) => -Math.log(Math.max(rng(), 1e-12)), mean: 1 / 0.8, sd: 1 / 0.8 },
  uniform: { label: "uniform (flat)", draw: (rng: () => number) => rng() * 4, mean: 2, sd: 4 / Math.sqrt(12) },
  bimodal: { label: "bimodal (two humps)", draw: (rng: () => number) => (rng() < 0.5 ? 1.1 + gaussLike(rng) * 0.5 : 3.1 + gaussLike(rng) * 0.5), mean: 2.1, sd: 1.04 },
  normal: { label: "normal (already bell)", draw: (rng: () => number) => 2.2 + gaussLike(rng) * 0.9, mean: 2.2, sd: 0.9 },
} as const;
function gaussLike(rng: () => number) {
  const u = Math.max(rng(), 1e-9);
  const v = Math.max(rng(), 1e-9);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export function SamplingLab({ title = "Sampling distributions & the CLT", subtitle }: { title?: string; subtitle?: string }) {
  const [pop, setPop] = useState<keyof typeof POPULATIONS>("exponential");
  const [n, setN] = useState(12);
  const [running, setRunning] = useState(false);
  const [means, setMeans] = useState<number[]>([]);
  const [last, setLast] = useState<number[]>([]);
  const rngRef = useRef(seeded(271));
  const timer = useRef<number | null>(null);
  const P = POPULATIONS[pop];

  const drawOne = () => {
    const s: number[] = [];
    for (let i = 0; i < n; i++) s.push(P.draw(rngRef.current));
    setLast(s);
    setMeans((prev) => [...prev.slice(-399), s.reduce((a, b) => a + b, 0) / n]);
  };

  useEffect(() => {
    if (!running) return;
    timer.current = window.setInterval(drawOne, 160);
    return () => {
      if (timer.current) window.clearInterval(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, n, pop]);

  useEffect(() => {
    setMeans([]);
    setLast([]);
  }, [pop]);

  const N = means.length;
  const meanOfMeans = N ? means.reduce((a, b) => a + b, 0) / N : 0;
  const sdOfMeans = N > 1 ? Math.sqrt(means.reduce((a, b) => a + (b - meanOfMeans) ** 2, 0) / (N - 1)) : 0;
  const se = P.sd / Math.sqrt(n);

  const hist = useMemo(() => {
    if (N < 3) return null;
    const lo = Math.min(...means);
    const hi = Math.max(...means);
    const bins = 22;
    const w = (hi - lo) / bins || 0.1;
    const counts = new Array(bins).fill(0);
    for (const v of means) counts[Math.min(bins - 1, Math.max(0, Math.floor((v - lo) / w)))]++;
    return { lo, w, counts, max: Math.max(...counts) };
  }, [means]);

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "Draw from any population — the pile of sample means becomes a bell centred at μ with spread σ/√n."}
      eyebrow="Statistics"
      tone="var(--dv-viz-9)"
      toolbar={
        <>
          <button type="button" onClick={() => setRunning(!running)} className={`rounded-lg border px-3 py-1 text-[11px] font-semibold transition-colors ${running ? "border-danger-border bg-danger-bg text-danger-text" : "border-viz-9/50 bg-viz-9/12 text-viz-9"}`} aria-pressed={running}>
            {running ? "⏸ pause" : "▶ run"}
          </button>
          <button type="button" onClick={drawOne} className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-3 hover:text-ink">+1</button>
          <button type="button" onClick={() => { setMeans([]); setLast([]); setRunning(false); rngRef.current = seeded(271); }} className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-3 hover:text-ink">reset</button>
        </>
      }
    >
      <FormulaBar
        tone="var(--dv-viz-9)"
        tex={`\\bar x \\sim N\\!\\left(${nfmt(P.mean, 2)},\\, \\tfrac{\\sigma}{\\sqrt{n}} = ${nfmt(se, 3)}\\right) \\quad \\text{observed } \\bar x \\text{ sd} = ${N > 1 ? nfmt(sdOfMeans, 3) : "\\text{n/a}"}`}
        note={`${N} samples of size ${n} drawn`}
      />
      <ParamGrid>
        <ParamRow label="sample size" tex="n" value={n} min={2} max={80} step={1} digits={0} onChange={setN} accent="accent-viz-9" />
      </ParamGrid>
      <div className="mb-3">
        <Seg value={pop} options={(Object.keys(POPULATIONS) as Array<keyof typeof POPULATIONS>).map((k) => ({ value: k, label: POPULATIONS[k].label }))} onChange={setPop} label="Population" />
      </div>
      {/* population + latest sample */}
      <GkPlot xMin={0} xMax={4.4} yMin={0} yMax={1} xLabel="population value" yLabel="density" aspect={2.8} grid="standard" ariaLabel="Population with latest sample">
        {(m) => (
          <>
            {last.map((v, i) => (
              <GlowDot key={i} cx={m.toX(Math.min(Math.max(v, 0), 4.4))} cy={m.toY(0.06)} r={3} color={C.warn} delay={i * 0.01} label={`draw ${i + 1} = ${nfmt(v, 2)}`} />
            ))}
            <line x1={m.toX(P.mean)} y1={m.toY(0)} x2={m.toX(P.mean)} y2={m.toY(0.85)} stroke={C.good} strokeWidth={1.6} strokeDasharray="5 4" />
            <text x={m.toX(P.mean) + 5} y={m.toY(0.9)} className="fill-current font-mono text-[9.5px] font-bold" style={{ fill: C.good }}>
              μ = {nfmt(P.mean, 2)}
            </text>
          </>
        )}
      </GkPlot>
      {/* means histogram */}
      <p className="mb-1.5 mt-4 text-[10px] font-bold uppercase tracking-[0.14em] text-ink-3">sampling distribution of x̄ — {N} drawn</p>
      <GkPlot
        xMin={Math.min(P.mean - 3.2 * se, hist?.lo ?? P.mean - 3.2 * se)}
        xMax={Math.max(P.mean + 3.2 * se, (hist ? hist.lo + hist.w * 22 : P.mean + 3.2 * se))}
        yMin={0}
        yMax={Math.max((hist?.max ?? 1) * 1.15, 1)}
        xLabel="x̄"
        yLabel="count"
        aspect={2.8}
        grid="standard"
        status={N < 3 ? "empty" : "ready"}
        emptyLabel="draw samples to build the distribution of the means"
        ariaLabel="Histogram of sample means"
      >
        {(m) => {
          if (!hist) return null;
          // theoretical normal overlay
          const th: string[] = [];
          for (let i = 0; i <= 120; i++) {
            const x = m.xMin + ((m.xMax - m.xMin) * i) / 120;
            const y = Math.exp(-((x - P.mean) ** 2) / (2 * se * se)) / (se * Math.sqrt(2 * Math.PI));
            th.push(`${i ? "L" : "M"} ${m.toX(x).toFixed(1)} ${m.toY(y * N * hist.w).toFixed(1)}`);
          }
          return (
            <>
              {N > 12 && <AnimatedLine d={th.join(" ")} color={C.sum} width={2.2} />}
              {hist.counts.map((c, i) => (
                <rect key={i} x={m.toX(hist.lo + i * hist.w) + 0.7} y={m.toY(c)} width={Math.max(m.toX(hist.lo + (i + 1) * hist.w) - m.toX(hist.lo + i * hist.w) - 1.4, 2)} height={Math.max(m.toY(0) - m.toY(c), 0)} rx={2.5} fill={C.a} opacity={0.75} />
              ))}
              <line x1={m.toX(P.mean)} y1={m.toY(0)} x2={m.toX(P.mean)} y2={m.padT} stroke={C.good} strokeWidth={1.4} strokeDasharray="5 4" />
            </>
          );
        }}
      </GkPlot>
      <GkReadouts
        cols={5}
        items={[
          { label: "samples drawn", value: String(N) },
          { label: "mean of x̄", value: N ? nfmt(meanOfMeans, 3) : "—" },
          { label: "sd of x̄ (observed)", value: N > 1 ? nfmt(sdOfMeans, 3) : "—" },
          { label: "σ/√n (theory)", value: nfmt(se, 3), color: C.sum },
          { label: "CLT gap", value: N > 1 ? nfmt(Math.abs(sdOfMeans - se), 3) : "—" },
        ]}
      />
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 32 · ConfidenceLab — level slider, t vs z, 50-interval coverage
// ---------------------------------------------------------------------------

const T_TABLE: Record<number, Record<number, number>> = {
  // df: {90%, 95%, 99%} — standard t critical values
  2: { 90: 2.92, 95: 4.303, 99: 9.925 },
  4: { 90: 2.132, 95: 2.776, 99: 4.604 },
  9: { 90: 1.833, 95: 2.262, 99: 3.25 },
  19: { 90: 1.729, 95: 2.093, 99: 2.861 },
  29: { 90: 1.699, 95: 2.045, 99: 2.756 },
};

function tStar(df: number, level: number): number {
  const levels = [90, 95, 99];
  const nearest = levels.reduce((b, l) => Math.abs(l - level * 100) < Math.abs(b - level * 100) ? l : b, 90);
  const dfs = [2, 4, 9, 19, 29];
  const dLow = dfs.filter((d) => d <= df).pop() ?? 2;
  const dHi = dfs.find((d) => d >= df) ?? 29;
  const vLow = T_TABLE[dLow][nearest];
  const vHi = T_TABLE[dHi][nearest];
  const t = dHi === dLow ? vLow : vLow + ((vHi - vLow) * (Math.min(df, 29) - dLow)) / (dHi - dLow);
  return df > 29 ? T_TABLE[29][nearest] * 0.985 : t;
}

export function ConfidenceLab({ title = "Confidence intervals", subtitle }: { title?: string; subtitle?: string }) {
  const [level, setLevel] = useState(95);
  const [n, setN] = useState(20);
  const [useT, setUseT] = useState(true);
  const [intervals, setIntervals] = useState<Array<{ lo: number; hi: number; hit: boolean }>>([]);
  const sigmaPop = 9;
  const rngRef = useRef(seeded(88));

  const drawIntervals = (count: number) => {
    const out: Array<{ lo: number; hi: number; hit: boolean }> = [];
    const mu = 72;
    for (let i = 0; i < count; i++) {
      const g = gaussFactory(rngRef.current);
      const sample = Array.from({ length: n }, () => mu + g() * sigmaPop);
      const xbar = sample.reduce((a, b) => a + b, 0) / n;
      const s = Math.sqrt(sample.reduce((a, b) => a + (b - xbar) ** 2, 0) / (n - 1));
      const star = useT ? tStar(n - 1, level) : zStar(level);
      const se = (useT ? s : sigmaPop) / Math.sqrt(n);
      const moe = star * se;
      out.push({ lo: xbar - moe, hi: xbar + moe, hit: mu >= xbar - moe && mu <= xbar + moe });
    }
    setIntervals(out);
  };

  const one = intervals.length === 1 ? intervals[0] : null;
  const coverage = intervals.length ? intervals.filter((i) => i.hit).length / intervals.length : 0;

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "Same data, your confidence level — the margin of error widens as you demand more certainty."}
      eyebrow="Statistics"
      tone="var(--dv-viz-9)"
      toolbar={
        <>
          <Chip active={useT} onClick={() => setUseT(!useT)} tone="var(--dv-viz-9)">use t (unknown σ)</Chip>
          <button type="button" onClick={() => drawIntervals(1)} className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-3 hover:text-ink">new sample</button>
          <button type="button" onClick={() => drawIntervals(50)} className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-3 hover:text-ink">50 samples</button>
        </>
      }
    >
      <FormulaBar
        tone="var(--dv-viz-9)"
        tex={`\\bar x \\pm ${useT ? "t" : "z"}^*_{${nfmt(level / 100, 2)}} \\cdot \\frac{s}{\\sqrt{n}} \\;=\\; \\bar x \\pm ${nfmt((useT ? tStar(n - 1, level) : zStar(level)), 3)} \\cdot \\frac{s}{\\sqrt{${n}}}`}
        note={`${useT ? "t (σ estimated from the sample)" : "z (σ known = 9)"} · df = ${n - 1}`}
      />
      <ParamGrid>
        <ParamRow label="confidence level" tex="1-\\alpha" value={level} min={80} max={99} step={1} digits={0} onChange={setLevel} accent="accent-viz-9" />
        <ParamRow label="sample size" tex="n" value={n} min={3} max={60} step={1} digits={0} onChange={setN} accent="accent-viz-9" />
      </ParamGrid>
      <div className="gk-scroll gk-screen relative">
        <svg viewBox="0 0 680 420" role="img" aria-label={`Confidence intervals at ${level} percent`} style={{ width: "100%", height: "auto", display: "block" }}>
          {/* true μ line */}
          <line x1={40} y1={20} x2={640} y2={20} stroke={C.good} strokeWidth={1.8} />
          <text x={340} y={14} textAnchor="middle" className="fill-current font-mono text-[9.5px] font-bold" style={{ fill: C.good }}>
            true μ = 72
          </text>
          {intervals.slice(0, 50).map((iv, i) => {
            const y = 44 + i * 7.4;
            const xOf = (v: number) => 40 + ((v - 60) / 24) * 600;
            return (
              <g key={i} className="gk-pop" style={{ animationDelay: `${i * 0.01}s` }}>
                <line x1={xOf(iv.lo)} y1={y} x2={xOf(iv.hi)} y2={y} stroke={iv.hit ? C.a : C.bad} strokeWidth={2.6} opacity={iv.hit ? 0.8 : 1} />
                <circle cx={xOf((iv.lo + iv.hi) / 2)} cy={y} r={2.6} fill={iv.hit ? C.a : C.bad} />
                {!iv.hit && <circle cx={xOf(72)} cy={y} r={3.4} fill="none" stroke={C.bad} strokeWidth={1.4} />}
              </g>
            );
          })}
          {intervals.length === 0 && (
            <text x={340} y={210} textAnchor="middle" className="fill-current text-[12px]" style={{ fill: C.dim }}>
              press “new sample” or “50 samples” to draw intervals
            </text>
          )}
          {/* axis */}
          <line x1={40} y1={400} x2={640} y2={400} stroke={C.dim} strokeWidth={1} opacity={0.5} />
          {[60, 66, 72, 78, 84].map((v) => (
            <text key={v} x={40 + ((v - 60) / 24) * 600} y={416} textAnchor="middle" className="fill-current font-mono text-[9.5px]" style={{ fill: C.dim }}>
              {v}
            </text>
          ))}
        </svg>
      </div>
      <GkReadouts
        cols={5}
        items={[
          { label: "critical value", value: nfmt(useT ? tStar(n - 1, level) : zStar(level), 3) },
          { label: "intervals drawn", value: String(intervals.length) },
          { label: "capture rate", value: intervals.length ? `${(coverage * 100).toFixed(1)}%` : "—", color: C.a },
          { label: `nominal ${level}%`, value: "the long-run promise" },
          { label: "misses", value: String(intervals.filter((i) => !i.hit).length) },
        ]}
      />
      {one && (
        <GkReadouts
          cols={3}
          items={[
            { label: "x̄", value: nfmt((one.lo + one.hi) / 2, 2) },
            { label: "interval", value: `(${nfmt(one.lo, 2)}, ${nfmt(one.hi, 2)})` },
            { label: "width", value: nfmt(one.hi - one.lo, 2) },
          ]}
        />
      )}
    </GkFrame>
  );
}

function zStar(level: number): number {
  // invert the standard normal CDF by bisection on Φ
  const target = 0.5 + level / 200;
  let lo = 0;
  let hi = 4;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (0.5 * (1 + erf(mid / Math.SQRT2)) < target) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

// ---------------------------------------------------------------------------
// 33 · HypothesisLab — a full z-test anatomy with computed p-value
// ---------------------------------------------------------------------------

export function HypothesisLab({ title = "Hypothesis testing", subtitle }: { title?: string; subtitle?: string }) {
  const [mu0, setMu0] = useState(70);
  const [muTrue, setMuTrue] = useState(73);
  const [alpha, setAlpha] = useState(0.05);
  const [tails, setTails] = useState<"two" | "left" | "right">("two");
  const [n, setN] = useState(25);
  const [sample, setSample] = useState<number[] | null>(null);
  const [seed, setSeed] = useState(5);
  const sigma = 9;

  const data = useMemo(() => {
    const rng = seeded(seed);
    const g = gaussFactory(rng);
    return Array.from({ length: n }, () => muTrue + g() * sigma);
  }, [seed, n, muTrue]);
  useEffect(() => setSample(null), [seed, n, muTrue]);
  const useSample = sample ?? data;
  const xbar = useSample.reduce((a, b) => a + b, 0) / n;
  const se = sigma / Math.sqrt(n);
  const z = (xbar - mu0) / se;
  const phi = (x: number) => 0.5 * (1 + erf(x / Math.SQRT2));

  const pValue = tails === "two" ? 2 * (1 - phi(Math.abs(z))) : tails === "right" ? 1 - phi(z) : phi(z);
  const zCrit = zStar(tails === "two" ? (1 - alpha) * 100 : (1 - 2 * alpha) * 100);
  const reject = pValue < alpha;
  // power: P(reject | μ = μ_true) — computed, not asserted
  const shift = (muTrue - mu0) / se;
  const power = tails === "two" ? 1 - phi(zCrit - shift) + phi(-zCrit - shift) : tails === "right" ? 1 - phi(zCrit - shift) : phi(-zCrit - shift);

  const drawCurve = (m: import("../graphkit/frame").GkMap) => {
    const pdf = (x: number) => Math.exp(-(x * x) / 2) / Math.sqrt(2 * Math.PI);
    const xMin = -4.2;
    const xMax = 4.2;
    const pts: string[] = [];
    for (let i = 0; i <= 200; i++) {
      const x = xMin + ((xMax - xMin) * i) / 200;
      pts.push(`${i ? "L" : "M"} ${m.toX(x).toFixed(1)} ${m.toY(pdf(x)).toFixed(3)}`);
    }
    return { d: pts.join(" "), xMin, xMax, pdf };
  };

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "One real sample, one full test: statistic, rejection regions, p-value and power — all computed."}
      eyebrow="Statistics"
      tone="var(--dv-viz-9)"
      toolbar={
        <>
          <Seg value={tails} options={[{ value: "two", label: "two-tailed" }, { value: "left", label: "left" }, { value: "right", label: "right" }] as Array<{ value: typeof tails; label: string }>} onChange={setTails} label="Tails" />
          <button type="button" onClick={() => setSeed((s) => s + 1)} className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-3 hover:text-ink">new sample</button>
        </>
      }
    >
      <FormulaBar
        tone="var(--dv-viz-9)"
        tex={`z = \\frac{\\bar x - \\mu_0}{\\sigma/\\sqrt{n}} = \\frac{${nfmt(xbar, 2)} - ${nfmt(mu0, 1)}}{${nfmt(se, 3)}} = ${nfmt(z, 3)} \\qquad p = ${nfmt(pValue, 4)}`}
        note={reject ? `p < α = ${alpha} → reject H₀` : `p ≥ α = ${alpha} → fail to reject H₀`}
      />
      <ParamGrid>
        <ParamRow label="H₀ mean" tex="\\mu_0" value={mu0} min={64} max={78} step={0.5} onChange={setMu0} accent="accent-viz-9" />
        <ParamRow label="true mean" tex="\\mu" value={muTrue} min={64} max={78} step={0.5} onChange={setMuTrue} accent="accent-viz-9" />
        <ParamRow label="significance" tex="\\alpha" value={alpha} min={0.01} max={0.2} step={0.01} onChange={setAlpha} accent="accent-viz-9" />
        <ParamRow label="sample size" tex="n" value={n} min={5} max={80} step={1} digits={0} onChange={setN} accent="accent-viz-9" />
      </ParamGrid>
      <GkPlot xMin={-4.2} xMax={4.2} yMin={0} yMax={0.46} xLabel="z (standard error units)" yLabel="density" aspect={1.8} grid="standard" xTickFormat={(v) => (Math.abs(v) >= 1 ? nfmt(v, 1) : "0")} ariaLabel="Hypothesis test sampling distribution">
        {(m) => {
          const { d, pdf } = drawCurve(m);
          const region = (lo: number, hi: number) =>
            `M ${m.toX(lo).toFixed(1)} ${m.toY(0).toFixed(1)} L ${Array.from({ length: 30 }, (_, i) => {
              const x = lo + ((hi - lo) * i) / 29;
              return `${m.toX(x).toFixed(1)} ${m.toY(pdf(x)).toFixed(3)}`;
            }).join(" L ")} L ${m.toX(hi).toFixed(1)} ${m.toY(0).toFixed(1)} Z`;
          const tailL = tails === "two" ? -zCrit : tails === "left" ? -zCrit : -99;
          const tailR = tails === "two" ? zCrit : tails === "right" ? zCrit : 99;
          return (
            <>
              {/* rejection regions */}
              {tailL > -5 && <path d={region(-4.2, tailL)} fill={C.bad} opacity={0.3} />}
              {tailR < 5 && <path d={region(tailR, 4.2)} fill={C.bad} opacity={0.3} />}
              {/* observed z marker + p-value area */}
              <line x1={m.toX(z)} y1={m.toY(0)} x2={m.toX(z)} y2={m.toY(pdf(z))} stroke={reject ? C.bad : C.good} strokeWidth={2.4} />
              <GlowDot cx={m.toX(z)} cy={m.toY(pdf(z))} r={4.5} color={reject ? C.bad : C.good} active label={`z = ${nfmt(z, 3)}`} focusable />
              <text x={m.toX(z) + 8} y={m.toY(pdf(z)) - 8} className="fill-current font-mono text-[10px] font-bold" style={{ fill: reject ? C.bad : C.good }}>
                z = {nfmt(z, 2)}
              </text>
              <AnimatedLine d={d} color={C.a} width={2.4} />
              {/* critical value labels */}
              {tails !== "right" && (
                <text x={m.toX(tailL)} y={m.toY(0) + 14} textAnchor="middle" className="fill-current font-mono text-[9px]" style={{ fill: C.bad }}>
                  −z* {nfmt(tailL, 2)}
                </text>
              )}
              {tails !== "left" && (
                <text x={m.toX(tailR)} y={m.toY(0) + 14} textAnchor="middle" className="fill-current font-mono text-[9px]" style={{ fill: C.bad }}>
                  +z* {nfmt(tailR, 2)}
                </text>
              )}
            </>
          );
        }}
      </GkPlot>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {reject ? <Verdict tone="bad" tex={`p = ${nfmt(pValue, 4)} < \\alpha`}>reject H₀ — the data argue against μ = {nfmt(mu0, 1)}</Verdict> : <Verdict tone="good" tex={`p = ${nfmt(pValue, 4)} \\ge \\alpha`}>fail to reject H₀ — not enough evidence</Verdict>}
        <GkReadouts
          cols={4}
          items={[
            { label: "x̄", value: nfmt(xbar, 2) },
            { label: "z statistic", value: nfmt(z, 3) },
            { label: "critical ±z*", value: nfmt(zCrit, 3) },
            { label: "power at true μ", value: nfmt(power, 3) },
          ]}
        />
      </div>
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 34 · CorrelationCovLab — quadrants, covariance and r
// ---------------------------------------------------------------------------

export function CorrelationCovLab({ title = "Correlation & covariance", subtitle }: { title?: string; subtitle?: string }) {
  const [rTarget, setRTarget] = useState(0.72);
  const [n, setN] = useState(60);
  const { pts, r, cov, sx, sy, mx, my } = useMemo(() => {
    const rng = seeded(43 + Math.round(rTarget * 100));
    const g = gaussFactory(rng);
    // generate correlated data via shared factor: exact construction x = z, y = r·z + √(1−r²)·w
    const raw: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < n; i++) {
      const z1 = g();
      const z2 = g();
      raw.push({ x: z1, y: rTarget * z1 + Math.sqrt(Math.max(0, 1 - rTarget * rTarget)) * z2 });
    }
    const mx = raw.reduce((a, p) => a + p.x, 0) / n;
    const my = raw.reduce((a, p) => a + p.y, 0) / n;
    let sxy = 0;
    let sxx = 0;
    let syy = 0;
    for (const p of raw) {
      sxy += (p.x - mx) * (p.y - my);
      sxx += (p.x - mx) ** 2;
      syy += (p.y - my) ** 2;
    }
    return { pts: raw, r: sxy / Math.sqrt(sxx * syy), cov: sxy / (n - 1), sx: Math.sqrt(sxx / (n - 1)), sy: Math.sqrt(syy / (n - 1)), mx, my };
  }, [rTarget, n]);

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "Covariance adds up the quadrant colours; r rescales it so −1 and +1 are reachable."}
      eyebrow="Statistics"
      tone="var(--dv-viz-9)"
    >
      <FormulaBar
        tone="var(--dv-viz-9)"
        tex={`r = \\frac{s_{xy}}{s_x s_y} = \\frac{${nfmt(cov, 3)}}{${nfmt(sx, 3)} \\cdot ${nfmt(sy, 3)}} = ${nfmt(r, 4)} \\qquad r^2 = ${nfmt(r * r, 4)}`}
        note={`${Math.round(r * r * 100)}% of the variance is shared`}
      />
      <ParamGrid>
        <ParamRow label="target correlation" tex="\\rho" value={rTarget} min={-0.95} max={0.95} step={0.05} onChange={setRTarget} accent="accent-viz-9" />
        <ParamRow label="points" tex="n" value={n} min={20} max={150} step={10} digits={0} onChange={setN} accent="accent-viz-9" />
      </ParamGrid>
      <GkPlot xMin={-3.2} xMax={3.2} yMin={-3.2} yMax={3.2} xLabel="x" yLabel="y" aspect={1.2} grid="standard" ariaLabel="Correlation scatter">
        {(m) => (
          <>
            {/* quadrant shading around the means */}
            <rect x={m.toX(-3.2)} y={m.toY(3.2)} width={m.toX(mx) - m.toX(-3.2)} height={m.toY(my) - m.toY(3.2)} fill={C.good} opacity={0.05} />
            <rect x={m.toX(mx)} y={m.toY(3.2)} width={m.toX(3.2) - m.toX(mx)} height={m.toY(my) - m.toY(3.2)} fill={C.bad} opacity={0.05} />
            <rect x={m.toX(-3.2)} y={m.toY(my)} width={m.toX(mx) - m.toX(-3.2)} height={m.toY(-3.2) - m.toY(my)} fill={C.bad} opacity={0.05} />
            <rect x={m.toX(mx)} y={m.toY(my)} width={m.toX(3.2) - m.toX(mx)} height={m.toY(-3.2) - m.toY(my)} fill={C.good} opacity={0.05} />
            <line x1={m.toX(mx)} y1={m.toY(-3.2)} x2={m.toX(mx)} y2={m.toY(3.2)} stroke={C.sum} strokeWidth={1} strokeDasharray="4 4" opacity={0.7} />
            <line x1={m.toX(-3.2)} y1={m.toY(my)} x2={m.toX(3.2)} y2={m.toY(my)} stroke={C.sum} strokeWidth={1} strokeDasharray="4 4" opacity={0.7} />
            {/* OLS line */}
            {sx > 0 && (
              <line
                x1={m.toX(mx - 3)}
                y1={m.toY(my + (r * sy / sx) * (mx - 3 - mx))}
                x2={m.toX(mx + 3)}
                y2={m.toY(my + (r * sy / sx) * 3)}
                stroke={C.warn}
                strokeWidth={1.8}
                strokeDasharray="7 4"
                opacity={0.85}
              />
            )}
            {pts.map((p, i) => {
              const quad = (p.x - mx) * (p.y - my) >= 0;
              return <GlowDot key={i} cx={m.toX(p.x)} cy={m.toY(p.y)} r={3} color={quad ? C.good : C.bad} delay={i * 0.006} label={`(${nfmt(p.x, 2)}, ${nfmt(p.y, 2)})`} />;
            })}
          </>
        )}
      </GkPlot>
      <GkReadouts
        cols={4}
        items={[
          { label: "covariance s_xy", value: nfmt(cov, 3) },
          { label: "s_x", value: nfmt(sx, 3) },
          { label: "s_y", value: nfmt(sy, 3) },
          { label: "r (computed)", value: nfmt(r, 4), color: C.sum },
        ]}
      />
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 35 · RegressionLab — your line vs the OLS line, squared errors and all
// ---------------------------------------------------------------------------

export function RegressionLab({ title = "Regression", subtitle }: { title?: string; subtitle?: string }) {
  const [slope, setSlope] = useState(0.5);
  const [intercept, setIntercept] = useState(2);
  const [showSquares, setShowSquares] = useState(true);
  const [showOLS, setShowOLS] = useState(true);
  const data = useMemo(() => {
    const rng = seeded(19);
    const g = gaussFactory(rng);
    return Array.from({ length: 26 }, (_, i) => ({ x: 1 + i * 0.32, y: 1.4 + 0.62 * (1 + i * 0.32) + g() * 0.85 }));
  }, []);

  const n = data.length;
  const mx = data.reduce((a, p) => a + p.x, 0) / n;
  const my = data.reduce((a, p) => a + p.y, 0) / n;
  let sxy = 0;
  let sxx = 0;
  for (const p of data) {
    sxy += (p.x - mx) * (p.y - my);
    sxx += (p.x - mx) ** 2;
  }
  const bOLS = sxy / sxx;
  const aOLS = my - bOLS * mx;
  const sseUser = data.reduce((a, p) => a + (p.y - (intercept + slope * p.x)) ** 2, 0);
  const sseOLS = data.reduce((a, p) => a + (p.y - (aOLS + bOLS * p.x)) ** 2, 0);
  const sst = data.reduce((a, p) => a + (p.y - my) ** 2, 0);
  const r2OLS = 1 - sseOLS / sst;

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? "Fit the line yourself, then concede to least squares — the squares are drawn literally."}
      eyebrow="Statistics"
      tone="var(--dv-viz-9)"
      toolbar={
        <>
          <Chip active={showOLS} onClick={() => setShowOLS(!showOLS)} tone="var(--dv-viz-9)">OLS line</Chip>
          <Chip active={showSquares} onClick={() => setShowSquares(!showSquares)} tone="var(--dv-viz-9)">squared errors</Chip>
        </>
      }
    >
      <FormulaBar
        tone="var(--dv-viz-9)"
        tex={`\\hat y = ${nfmt(intercept, 2)} + ${nfmt(slope, 2)}x \\qquad \\text{SSE} = ${nfmt(sseUser, 2)} \\;\\; (\\text{OLS SSE} = ${nfmt(sseOLS, 2)})`}
        note={`best fit: ŷ = ${nfmt(aOLS, 2)} + ${nfmt(bOLS, 2)}x`}
      />
      <ParamGrid>
        <ParamRow label="your slope" tex="b" value={slope} min={-1} max={2} step={0.02} onChange={setSlope} accent="accent-viz-9" />
        <ParamRow label="your intercept" tex="a" value={intercept} min={-2} max={5} step={0.05} onChange={setIntercept} accent="accent-viz-9" />
      </ParamGrid>
      <GkPlot xMin={0} xMax={9.4} yMin={-1} yMax={9} xLabel="x" yLabel="y" aspect={1.4} grid="fine" ariaLabel="Regression lab">
        {(m) => (
          <>
            {/* user squares */}
            {showSquares &&
              data.map((p, i) => {
                const pred = intercept + slope * p.x;
                const err = p.y - pred;
                const size = Math.abs(err) * (m.toY(0) - m.toY(1));
                const yTop = err > 0 ? m.toY(p.y) : m.toY(pred);
                return (
                  <rect
                    key={i}
                    x={m.toX(p.x)}
                    y={err > 0 ? yTop + size : yTop}
                    width={Math.abs(size)}
                    height={Math.abs(size)}
                    fill={err > 0 ? C.bad : C.good}
                    opacity={0.28}
                    stroke={err > 0 ? C.bad : C.good}
                    strokeWidth={0.8}
                  />
                );
              })}
            {/* residual stems */}
            {data.map((p, i) => (
              <line key={i} x1={m.toX(p.x)} y1={m.toY(p.y)} x2={m.toX(p.x)} y2={m.toY(intercept + slope * p.x)} stroke={C.dim} strokeWidth={0.8} opacity={0.6} />
            ))}
            {showOLS && <AnimatedLine d={`M ${m.toX(0)} ${m.toY(aOLS)} L ${m.toX(9.4)} ${m.toY(aOLS + bOLS * 9.4)}`} color={C.warn} width={2.2} dash="7 4" />}
            <AnimatedLine d={`M ${m.toX(0)} ${m.toY(intercept)} L ${m.toX(9.4)} ${m.toY(intercept + slope * 9.4)}`} color={C.sum} width={2.4} />
            {data.map((p, i) => (
              <GlowDot key={i} cx={m.toX(p.x)} cy={m.toY(p.y)} r={3.4} color={C.a} delay={i * 0.01} label={`(${nfmt(p.x, 1)}, ${nfmt(p.y, 2)})`} />
            ))}
            <text x={m.toX(7.2)} y={m.toY(intercept + slope * 7.2) - 10} className="fill-current font-mono text-[10px] font-bold" style={{ fill: C.sum }}>
              your line
            </text>
            {showOLS && (
              <text x={m.toX(7.2)} y={m.toY(aOLS + bOLS * 7.2) + 18} className="fill-current font-mono text-[10px] font-bold" style={{ fill: C.warn }}>
                OLS (least squares)
              </text>
            )}
          </>
        )}
      </GkPlot>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {sseUser <= sseOLS + 1e-9 ? (
          <Verdict tone="good">you matched (or beat) least squares</Verdict>
        ) : (
          <Verdict tone="info">OLS beats your line by {nfmt(sseUser - sseOLS, 2)} SSE — try moving the sliders</Verdict>
        )}
        <GkReadouts
          cols={5}
          items={[
            { label: "your SSE", value: nfmt(sseUser, 2), color: C.sum },
            { label: "OLS slope", value: nfmt(bOLS, 4) },
            { label: "OLS intercept", value: nfmt(aOLS, 4) },
            { label: "R² (OLS)", value: nfmt(r2OLS, 4) },
            { label: "RMSE (yours)", value: nfmt(Math.sqrt(sseUser / n), 3) },
          ]}
        />
      </div>
    </GkFrame>
  );
}
