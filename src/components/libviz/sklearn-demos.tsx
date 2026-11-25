"use client";

/**
 * libviz/sklearn-demos.tsx — nine interactive scikit-learn visualisers.
 *
 * Every model, boundary, curve and metric on screen is fitted for real by
 * src/lib/libviz/skengine.ts from the live parameters — nothing is
 * pre-baked. Change a slider and the OLS line, the decision surface, the
 * k-means trace, the eigenvectors, the confusion matrix, the tree and both
 * learning/validation curves are recomputed from scratch. The Python panels
 * re-run the same fit in real scikit-learn (Pyodide) so students can
 * cross-check the two engines.
 *
 * Colour semantics held constant across the whole section:
 *   indigo #8189DF — training data, training scores, class 0
 *   rose   #E08BA0 — held-out data, validation scores, class 1, the fitted model
 *
 * Local SVG helper: decision surfaces, k-means step players, eigenvector
 * overlays and the ±std learning-curve bands all need drawing primitives the
 * graphkit charts do not expose, so they share one small PlotSvg component
 * (viewBox 640×420, nice axis ticks, clipped plot area).
 */

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { BarChart, LineChart } from "@/components/graphkit/standard";
import { ScatterPlot } from "@/components/graphkit/dist";
import {
  confusionOf,
  fitCart,
  fitLogistic,
  fitOLS,
  fitOvrLogistic,
  knnAccuracy,
  knnPredict,
  kmeansTrace,
  learningCurveOLS,
  makeBlobs,
  makeCorrelated3d,
  makeMoons,
  makeRegression,
  makeTabular,
  pca,
  predictOvr,
  trainTestSplit,
  treeToText,
  validationCurveKnn,
  type Pt,
} from "@/lib/libviz/skengine";
import {
  ChipsCtl,
  ConsoleOut,
  DemoFrame,
  RangeCtl,
  SelectCtl,
  Stage,
  StatChips,
  ToggleCtl,
} from "./shared";

// ---------------------------------------------------------------------------
// shared palette + small formatting helpers
// ---------------------------------------------------------------------------

const INK_INDIGO = "#8189DF"; // training / class 0
const INK_ROSE = "#E08BA0"; // test / validation / class 1 / the model
const INK_EMERALD = "#4FC492"; // diagonal / convergence
const INK_AMBER = "#E3A669"; // extra class hue
const INK_VIOLET = "#A98BDF"; // extra class hue
const CLASS_COLORS = [INK_INDIGO, INK_ROSE, INK_EMERALD, INK_AMBER, INK_VIOLET];
const classColor = (c: number): string => CLASS_COLORS[c % CLASS_COLORS.length];

const ROSE_TONE = "var(--dv-viz-4)";

const f2 = (v: number, d = 2): string => (Number.isFinite(v) ? v.toFixed(d) : "—");
const pct = (v: number, d = 1): string => (Number.isFinite(v) ? `${(v * 100).toFixed(d)}%` : "—");

const extentOf = (xs: number[]): [number, number] => {
  let lo = Infinity;
  let hi = -Infinity;
  for (const v of xs) {
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  return lo === Infinity ? [0, 1] : [lo, hi];
};

const padDomain = ([lo, hi]: [number, number], frac = 0.07): [number, number] => {
  const p = (hi - lo) * frac || 0.5;
  return [lo - p, hi + p];
};

// ---------------------------------------------------------------------------
// PlotSvg — the local 640×420 cartesian stage (ticks, grid, clipped content)
// ---------------------------------------------------------------------------

const VW = 640;
const VH = 420;
const PLOT_PAD = { l: 52, r: 16, t: 14, b: 40 };

interface PlotMap {
  toX: (v: number) => number;
  toY: (v: number) => number;
}

/** Nice tick values for a domain (1 / 2 / 2.5 / 5 × 10^k steps). */
function niceTicks(lo: number, hi: number, want = 5): number[] {
  const span = hi - lo;
  if (!Number.isFinite(span) || span <= 0) return [lo];
  const raw = span / Math.max(2, want);
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * mag;
  const first = Math.ceil(lo / step - 1e-9) * step;
  const out: number[] = [];
  for (let v = first; v <= hi + step * 1e-6; v += step) out.push(Number(v.toFixed(10)));
  return out.length ? out : [lo];
}

const tickTxt = (v: number): string => {
  if (v === 0) return "0";
  const a = Math.abs(v);
  if (a >= 100) return String(Math.round(v));
  if (a >= 10) return Number.isInteger(v) ? String(v) : v.toFixed(1);
  return v.toFixed(2).replace(/\.?0+$/, "");
};

function PlotSvg({
  xDomain,
  yDomain,
  xLabel,
  yLabel,
  ariaLabel,
  children,
}: {
  xDomain: [number, number];
  yDomain: [number, number];
  xLabel?: string;
  yLabel?: string;
  ariaLabel: string;
  children: (m: PlotMap) => ReactNode;
}) {
  const cid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [x0, x1] = xDomain;
  const [y0, y1] = yDomain;
  const spanX = x1 - x0 || 1;
  const spanY = y1 - y0 || 1;
  const toX = (v: number) => PLOT_PAD.l + ((v - x0) / spanX) * (VW - PLOT_PAD.l - PLOT_PAD.r);
  const toY = (v: number) => VH - PLOT_PAD.b - ((v - y0) / spanY) * (VH - PLOT_PAD.t - PLOT_PAD.b);
  const xt = niceTicks(x0, x1, 6);
  const yt = niceTicks(y0, y1, 5);
  return (
    <svg viewBox={`0 0 ${VW} ${VH}`} className="w-full text-ink-3" role="img" aria-label={ariaLabel}>
      <defs>
        <clipPath id={`clip${cid}`}>
          <rect x={PLOT_PAD.l} y={PLOT_PAD.t} width={VW - PLOT_PAD.l - PLOT_PAD.r} height={VH - PLOT_PAD.t - PLOT_PAD.b} />
        </clipPath>
      </defs>
      {yt.map((v) => (
        <line key={`gy${v}`} x1={PLOT_PAD.l} y1={toY(v)} x2={VW - PLOT_PAD.r} y2={toY(v)} stroke="currentColor" strokeWidth={v === 0 ? 1 : 0.6} opacity={v === 0 ? 0.45 : 0.14} />
      ))}
      {xt.map((v) => (
        <line key={`gx${v}`} x1={toX(v)} y1={PLOT_PAD.t} x2={toX(v)} y2={VH - PLOT_PAD.b} stroke="currentColor" strokeWidth={v === 0 ? 1 : 0.6} opacity={v === 0 ? 0.45 : 0.14} />
      ))}
      <line x1={PLOT_PAD.l} y1={VH - PLOT_PAD.b} x2={VW - PLOT_PAD.r} y2={VH - PLOT_PAD.b} stroke="currentColor" strokeWidth={1.1} opacity={0.55} />
      <line x1={PLOT_PAD.l} y1={PLOT_PAD.t} x2={PLOT_PAD.l} y2={VH - PLOT_PAD.b} stroke="currentColor" strokeWidth={1.1} opacity={0.55} />
      {yt.map((v) => (
        <text key={`ty${v}`} x={PLOT_PAD.l - 7} y={toY(v) + 3.2} textAnchor="end" className="fill-current font-mono text-[10px] tabular-nums">
          {tickTxt(v)}
        </text>
      ))}
      {xt.map((v) => (
        <text key={`tx${v}`} x={toX(v)} y={VH - PLOT_PAD.b + 16} textAnchor="middle" className="fill-current font-mono text-[10px] tabular-nums">
          {tickTxt(v)}
        </text>
      ))}
      {xLabel && (
        <text x={(PLOT_PAD.l + VW - PLOT_PAD.r) / 2} y={VH - 6} textAnchor="middle" className="fill-current text-[10.5px] font-semibold opacity-70">
          {xLabel}
        </text>
      )}
      {yLabel && (
        <text x={13} y={(VH - PLOT_PAD.b + PLOT_PAD.t) / 2} textAnchor="middle" transform={`rotate(-90 13 ${(VH - PLOT_PAD.b + PLOT_PAD.t) / 2})`} className="fill-current text-[10.5px] font-semibold opacity-70">
          {yLabel}
        </text>
      )}
      <g clipPath={`url(#clip${cid})`}>{children({ toX, toY })}</g>
    </svg>
  );
}

/** Point cloud inside a PlotSvg — filled or hollow circles. */
function Dots({
  m,
  pts,
  r = 3.2,
  fill = INK_INDIGO,
  hollow = false,
  opacity = 0.92,
}: {
  m: PlotMap;
  pts: Array<{ x: number; y: number }>;
  r?: number;
  fill?: string;
  hollow?: boolean;
  opacity?: number;
}) {
  return (
    <g>
      {pts.map((p, i) =>
        hollow ? (
          <circle key={i} cx={m.toX(p.x)} cy={m.toY(p.y)} r={r} fill="none" stroke={fill} strokeWidth={1.7} opacity={opacity} />
        ) : (
          <circle key={i} cx={m.toX(p.x)} cy={m.toY(p.y)} r={r} fill={fill} stroke="#ffffff" strokeWidth={0.7} opacity={opacity} />
        ),
      )}
    </g>
  );
}

/** A centroid cross-mark. */
function Cross({ x, y, color, size = 7 }: { x: number; y: number; color: string; size?: number }) {
  return (
    <g stroke={color} strokeWidth={2.3} strokeLinecap="round">
      <line x1={x - size} y1={y - size} x2={x + size} y2={y + size} />
      <line x1={x - size} y1={y + size} x2={x + size} y2={y - size} />
    </g>
  );
}

/** Legend chips used under the local SVG stages. */
function LgChips({ items }: { items: Array<{ color: string; label: string; hollow?: boolean; cross?: boolean }> }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((it) => (
        <span key={it.label} className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-2 py-1 text-[11px] font-medium text-ink-2">
          {it.cross ? (
            <svg width="11" height="11" viewBox="0 0 11 11" aria-hidden>
              <line x1="1.5" y1="1.5" x2="9.5" y2="9.5" stroke={it.color} strokeWidth="2" strokeLinecap="round" />
              <line x1="1.5" y1="9.5" x2="9.5" y2="1.5" stroke={it.color} strokeWidth="2" strokeLinecap="round" />
            </svg>
          ) : (
            <span
              aria-hidden
              className="inline-block h-2.5 w-2.5 rounded-full"
              style={it.hollow ? { border: `2px solid ${it.color}` } : { background: it.color }}
            />
          )}
          {it.label}
        </span>
      ))}
    </div>
  );
}

/** A tiny framed figure that visually matches the graphkit cards. */
function MiniFigure({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) {
  return (
    <figure className="overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-e3">
      <div className="border-b border-border-subtle px-4 py-2.5">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-ink-3">{title}</p>
        {sub && <p className="mt-0.5 text-[11.5px] leading-snug text-ink-2">{sub}</p>}
      </div>
      <div className="p-3">{children}</div>
    </figure>
  );
}

/** Polyline path through (x, y) pairs. */
const linePathOf = (m: PlotMap, xs: number[], ys: number[]): string =>
  `M ${xs.map((x, i) => `${m.toX(x).toFixed(1)},${m.toY(ys[i]).toFixed(1)}`).join(" L ")}`;

/** Closed band path between a lower and an upper curve. */
const bandPathOf = (m: PlotMap, xs: number[], lo: number[], hi: number[]): string => {
  const up = xs.map((x, i) => `${m.toX(x).toFixed(1)},${m.toY(hi[i]).toFixed(1)}`);
  const dn = xs.map((x, i) => `${m.toX(x).toFixed(1)},${m.toY(lo[i]).toFixed(1)}`).reverse();
  return `M ${up.join(" L ")} L ${dn.join(" L ")} Z`;
};

// ---------------------------------------------------------------------------
// 1 · train_test_split
// ---------------------------------------------------------------------------

export function TrainTestSplitDemo() {
  const [dataset, setDataset] = useState<"moons" | "blobs">("moons");
  const [n, setN] = useState(120);
  const [testSize, setTestSize] = useState(0.25);
  const [seed, setSeed] = useState(7);
  const [stratify, setStratify] = useState(true);

  const pts = useMemo(
    () => (dataset === "moons" ? makeMoons(n, 0.16, seed) : makeBlobs(Math.max(2, Math.round(n / 3)), 3, 0.62, seed)),
    [dataset, n, seed],
  );
  const split = useMemo(() => trainTestSplit(pts, testSize, seed, stratify), [pts, testSize, seed, stratify]);

  const nClasses = useMemo(() => new Set(pts.map((p) => p.label)).size, [pts]);
  const countsOf = (set: Pt[]) => Array.from({ length: nClasses }, (_, c) => set.filter((p) => p.label === c).length);
  const allCounts = countsOf(pts);
  const trainCounts = countsOf(split.train);
  const testCounts = countsOf(split.test);

  const dom = useMemo(
    () => ({
      x: padDomain(extentOf(pts.map((p) => p.x)), 0.08),
      y: padDomain(extentOf(pts.map((p) => p.y)), 0.08),
    }),
    [pts],
  );

  const genLine =
    dataset === "moons"
      ? `X, y = make_moons(n_samples=${n}, noise=0.16, random_state=${seed})`
      : `X, y = make_blobs(n_samples=${pts.length}, centers=3, cluster_std=0.62, random_state=${seed})`;

  const code = `import numpy as np
from sklearn.datasets import make_moons, make_blobs
from sklearn.model_selection import train_test_split

${genLine}
X_train, X_test, y_train, y_test = train_test_split(
    X, y,
    test_size=${testSize.toFixed(2)},
    random_state=${seed},${stratify ? "\n    stratify=y,  # keep class shares intact" : ""}
)
print(X_train.shape, X_test.shape)  # (${split.train.length}, 2) (${split.test.length}, 2)
print("train classes:", np.bincount(y_train))
print("test  classes:", np.bincount(y_test))`;

  return (
    <DemoFrame
      lib="sklearn"
      eyebrow="scikit-learn · model selection"
      title="Hold out an exam before you grade the model"
      subtitle="train_test_split shuffles the rows (seeded), then carves off a slice the model is never fitted on. Toggle stratify and watch the class balance of each half."
      controls={
        <>
          <ChipsCtl
            label="dataset"
            value={dataset}
            options={[
              { value: "moons", label: "make_moons" },
              { value: "blobs", label: "make_blobs · 3" },
            ]}
            onChange={setDataset}
          />
          <RangeCtl label="n samples" value={n} min={40} max={300} step={10} onChange={setN} />
          <RangeCtl label="test_size" value={testSize} min={0.1} max={0.5} step={0.05} onChange={setTestSize} format={(v) => v.toFixed(2)} />
          <RangeCtl label="random_state (seed)" value={seed} min={1} max={20} onChange={setSeed} hint="Re-rolls the Fisher–Yates shuffle — same seed, same split, always." />
          <ToggleCtl
            label="stratify = y"
            value={stratify}
            onChange={setStratify}
            hint="Shuffle inside each class so every class keeps its global share in both halves."
          />
        </>
      }
      viz={
        <Stage>
          <PlotSvg xDomain={dom.x} yDomain={dom.y} xLabel="feature x₀" yLabel="feature x₁" ariaLabel="train and test points after the split">
            {(m) => (
              <>
                <Dots m={m} pts={split.train} fill={INK_INDIGO} r={3.4} />
                <Dots m={m} pts={split.test} fill={INK_ROSE} hollow r={3.6} />
              </>
            )}
          </PlotSvg>
          <div className="mt-3 space-y-3">
            <LgChips
              items={[
                { color: INK_INDIGO, label: `train · ${split.train.length} pts` },
                { color: INK_ROSE, label: `test · ${split.test.length} pts`, hollow: true },
              ]}
            />
            <div className="overflow-hidden rounded-xl border border-border-subtle">
              <table className="w-full border-collapse font-mono text-[12px]" aria-label="class balance per split">
                <thead>
                  <tr className="bg-surface-inset text-[9.5px] font-semibold uppercase tracking-wider text-ink-3">
                    <th className="px-2.5 py-1.5 text-left">class</th>
                    <th className="px-2.5 py-1.5 text-right">all data</th>
                    <th className="px-2.5 py-1.5 text-right" style={{ color: INK_INDIGO }}>
                      train
                    </th>
                    <th className="px-2.5 py-1.5 text-right" style={{ color: INK_ROSE }}>
                      test
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: nClasses }, (_, c) => (
                    <tr key={c} className="border-t border-border-subtle/60">
                      <td className="px-2.5 py-1.5 text-left text-ink">
                        <span className="inline-flex items-center gap-1.5">
                          <span aria-hidden className="inline-block h-2 w-2 rounded-full" style={{ background: classColor(c) }} />
                          class {c}
                        </span>
                      </td>
                      <td className="px-2.5 py-1.5 text-right tabular-nums text-ink-2">
                        {allCounts[c]} · {pct(allCounts[c] / pts.length, 0)}
                      </td>
                      <td className="px-2.5 py-1.5 text-right tabular-nums text-ink-2">
                        {trainCounts[c]} · {pct(trainCounts[c] / Math.max(1, split.train.length), 0)}
                      </td>
                      <td className="px-2.5 py-1.5 text-right tabular-nums text-ink-2">
                        {testCounts[c]} · {pct(testCounts[c] / Math.max(1, split.test.length), 0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <StatChips
              tone={ROSE_TONE}
              items={[
                { label: "train", value: `${split.train.length} rows` },
                { label: "test", value: `${split.test.length} rows` },
                { label: "actual test share", value: pct(split.test.length / pts.length, 1) },
                { label: "classes", value: String(nClasses) },
              ]}
            />
          </div>
        </Stage>
      }
      code={code}
      codeCaption="The TypeScript engine runs the same seeded Fisher–Yates shuffle; random_state makes the whole split reproducible."
      explanation={
        <>
          <p>
            A model graded on the rows it learned from can look perfect while knowing nothing — it can simply memorise.
            <strong> Holding data out</strong> is the cheapest cure: the fit only ever sees the{" "}
            <span style={{ color: INK_INDIGO }}>{split.train.length} indigo rows</span>, and the{" "}
            <span style={{ color: INK_ROSE }}>{split.test.length} hollow rose rows</span> are a sealed exam, touched only
            when scoring.
          </p>
          <p>
            <span className="font-mono">stratify=y</span> shuffles <em>within</em> each class, so every class keeps
            roughly its global share in both halves. With the toggle on, each class sits at about{" "}
            <span className="font-mono">{pct(1 - testSize, 0)}</span> of the training rows here. Turn it off and re-roll
            the seed — the shares in the table drift, and a small class can nearly vanish from one half, silently
            skewing every metric you compute on it.
          </p>
          <p>
            <span className="font-mono">random_state=${seed}</span> seeds the shuffle, which is why the split is
            identical every time you reload — reproducibility is a scientific requirement, not a convenience. The
            rounding in <span className="font-mono">test_size</span> ({testSize.toFixed(2)} requested,{" "}
            {pct(split.test.length / pts.length, 1)} delivered) is just integer row counts.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 2 · linear regression (OLS line + residuals)
// ---------------------------------------------------------------------------

export function RegressionLineDemo() {
  const [n, setN] = useState(60);
  const [noise, setNoise] = useState(1);
  const [seed, setSeed] = useState(4);
  const [showResiduals, setShowResiduals] = useState(false);

  const data = useMemo(() => makeRegression(n, noise, seed), [n, noise, seed]);
  const fit = useMemo(() => fitOLS(data.x, data.y), [data]);
  const rmse = useMemo(() => Math.sqrt(fit.residuals.reduce((p, r) => p + r * r, 0) / fit.residuals.length), [fit]);

  const dom = useMemo(
    () => ({
      x: padDomain(extentOf(data.x), 0.05) as [number, number],
      y: padDomain(extentOf(data.y), 0.1) as [number, number],
    }),
    [data],
  );

  const code = `import numpy as np
from sklearn.linear_model import LinearRegression

rng = np.random.RandomState(${seed})
X = rng.uniform(0, 10, size=(${n}, 1))
y = 0.8 * X.ravel() + 2 + ${noise.toFixed(1)} * rng.randn(${n})   # the planted truth

model = LinearRegression().fit(X, y)
y_pred = model.predict(X)
residuals = y - y_pred                # actual minus predicted

print(f"slope     {model.coef_[0]:.3f}")   # ≈ ${f2(fit.slope, 3)}
print(f"intercept {model.intercept_:.3f}") # ≈ ${f2(fit.intercept, 3)}
print(f"R²        {model.score(X, y):.3f}")# ≈ ${f2(fit.r2, 3)}
print(f"RMSE      {np.sqrt((residuals ** 2).mean()):.3f}")  # ≈ ${f2(rmse, 3)}`;

  return (
    <DemoFrame
      lib="sklearn"
      eyebrow="scikit-learn · linear regression"
      title="One closed-form line, and the residuals it leaves behind"
      subtitle="LinearRegression fits ŷ = slope · x + intercept by ordinary least squares. Toggle the residuals to see exactly what OLS is minimising."
      controls={
        <>
          <RangeCtl label="n samples" value={n} min={20} max={200} step={5} onChange={setN} />
          <RangeCtl label="noise (σ)" value={noise} min={0} max={3} step={0.1} onChange={setNoise} format={(v) => v.toFixed(1)} hint="Gaussian noise sprinkled on the planted line y = 0.8x + 2." />
          <RangeCtl label="random_state (seed)" value={seed} min={1} max={20} onChange={setSeed} />
          <ToggleCtl label="show residuals" value={showResiduals} onChange={setShowResiduals} hint="Vertical dashes from each point to the line: rᵢ = yᵢ − ŷᵢ." />
        </>
      }
      viz={
        <Stage>
          <PlotSvg xDomain={dom.x} yDomain={dom.y} xLabel="x" yLabel="y" ariaLabel="scatter of data with the fitted OLS line">
            {(m) => (
              <>
                <line
                  x1={m.toX(dom.x[0])}
                  y1={m.toY(fit.intercept + fit.slope * dom.x[0])}
                  x2={m.toX(dom.x[1])}
                  y2={m.toY(fit.intercept + fit.slope * dom.x[1])}
                  stroke={INK_ROSE}
                  strokeWidth={2.6}
                  strokeLinecap="round"
                />
                {showResiduals &&
                  data.x.map((xi, i) => (
                    <line
                      key={i}
                      x1={m.toX(xi)}
                      y1={m.toY(data.y[i])}
                      x2={m.toX(xi)}
                      y2={m.toY(fit.predictions[i])}
                      stroke={INK_ROSE}
                      strokeWidth={1}
                      strokeDasharray="3 3"
                      opacity={0.55}
                    />
                  ))}
                <Dots m={m} pts={data.x.map((xi, i) => ({ x: xi, y: data.y[i] }))} fill={INK_INDIGO} r={3.1} />
              </>
            )}
          </PlotSvg>
          <div className="mt-3 space-y-3">
            <p className="rounded-lg border border-border-subtle bg-surface px-3 py-2 font-mono text-[12.5px] text-ink">
              ŷ = <span style={{ color: INK_ROSE }}>{f2(fit.slope, 3)}</span> · x +{" "}
              <span style={{ color: INK_ROSE }}>{f2(fit.intercept, 3)}</span>
              <span className="ml-2 text-ink-3">
                {showResiduals ? "— dashes sum of squares is what OLS minimises" : "— turn on the residuals to see the errors"}
              </span>
            </p>
            <StatChips
              tone={ROSE_TONE}
              items={[
                { label: "slope", value: f2(fit.slope, 3) },
                { label: "intercept", value: f2(fit.intercept, 3) },
                { label: "R²", value: f2(fit.r2, 3) },
                { label: "RMSE", value: f2(rmse, 3) },
              ]}
            />
          </div>
        </Stage>
      }
      code={code}
      codeCaption="The engine solves the same normal equations in closed form; sklearn's fit is identical, only the RNG stream differs."
      explanation={
        <>
          <p>
            A <strong>residual</strong> is the vertical miss of one point: <span className="font-mono">rᵢ = yᵢ − ŷᵢ</span>.
            Ordinary least squares picks the one line that makes <span className="font-mono">Σrᵢ²</span> as small as
            possible — not the sum of rᵢ (that is always 0 for any line through the mean) and not the sum of |rᵢ|, which
            would be more robust but has no closed form.
          </p>
          <p>
            The data was planted as <span className="font-mono">y = 0.8·x + 2 + noise</span>, and the fit recovers{" "}
            <span className="font-mono">ŷ = {f2(fit.slope, 3)}·x + {f2(fit.intercept, 3)}</span> — drag noise to 0 and
            the residuals collapse to nothing, R² hits 1.000, slope snaps to 0.800. Raise the noise and watch R² slide
            down to {f2(fit.r2, 3)}: noise the model cannot see sets a hard ceiling on any fit.
          </p>
          <p>
            <strong>R²</strong> reads as “share of y's variance the line explains”, from{" "}
            <span className="font-mono">1 − SSres/SStot</span>. RMSE ({f2(rmse, 3)}) is the same story in y units —
            the typical miss, in whatever units y is measured.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 3 · decision boundaries: logistic vs kNN
// ---------------------------------------------------------------------------

const GRID_NX = 48;
const GRID_NY = 32;

export function ClassificationBoundaryDemo() {
  const [dataset, setDataset] = useState<"moons" | "blobs">("moons");
  const [model, setModel] = useState<"logistic" | "knn">("logistic");
  const [k, setK] = useState(5);
  const [moonNoise, setMoonNoise] = useState(0.2);
  const [blobSpread, setBlobSpread] = useState(0.65);
  const [seed, setSeed] = useState(7);

  const pts = useMemo(
    () => (dataset === "moons" ? makeMoons(160, moonNoise, seed) : makeBlobs(54, 3, blobSpread, seed)),
    [dataset, moonNoise, blobSpread, seed],
  );
  const dom = useMemo(
    () => ({
      x: padDomain(extentOf(pts.map((p) => p.x)), 0.05),
      y: padDomain(extentOf(pts.map((p) => p.y)), 0.05),
    }),
    [pts],
  );

  const logistic = useMemo(() => (dataset === "moons" ? fitLogistic(pts, 0.15, 300) : null), [dataset, pts]);
  const ovr = useMemo(() => (dataset === "blobs" ? fitOvrLogistic(pts, 0.12, 300) : null), [dataset, pts]);

  const accuracy = useMemo(() => {
    if (logistic) return logistic.accuracy;
    if (ovr) {
      let ok = 0;
      for (const p of pts) ok += predictOvr(ovr, p.x, p.y) === p.label ? 1 : 0;
      return ok / pts.length;
    }
    return knnAccuracy(pts, pts, k);
  }, [logistic, ovr, pts, k]);

  // decision surface: predict every cell of a 48×32 grid, merge horizontal runs
  const gridRects = useMemo(() => {
    const [x0, x1] = dom.x;
    const [y0, y1] = dom.y;
    const dx = (x1 - x0) / GRID_NX;
    const dy = (y1 - y0) / GRID_NY;
    const predict = (x: number, y: number): number => {
      if (logistic) return logistic.w1 * x + logistic.w2 * y + logistic.b >= 0 ? 1 : 0;
      if (ovr) return predictOvr(ovr, x, y);
      return knnPredict(pts, k, x, y);
    };
    const rects: Array<{ x: number; y: number; w: number; h: number; cls: number }> = [];
    for (let iy = 0; iy < GRID_NY; iy++) {
      let cur: { x: number; y: number; w: number; h: number; cls: number } | null = null;
      for (let ix = 0; ix < GRID_NX; ix++) {
        const cls = predict(x0 + (ix + 0.5) * dx, y0 + (iy + 0.5) * dy);
        if (cur && cur.cls === cls) {
          cur.w += dx;
        } else {
          cur = { x: x0 + ix * dx, y: y0 + iy * dy, w: dx, h: dy, cls };
          rects.push(cur);
        }
      }
    }
    return rects;
  }, [dom, logistic, ovr, pts, k]);

  const nClasses = useMemo(() => new Set(pts.map((p) => p.label)).size, [pts]);

  const genLine =
    dataset === "moons"
      ? `X, y = make_moons(n_samples=160, noise=${moonNoise.toFixed(2)}, random_state=${seed})`
      : `X, y = make_blobs(n_samples=162, centers=3, cluster_std=${blobSpread.toFixed(2)}, random_state=${seed})`;

  const code =
    model === "logistic"
      ? `import numpy as np
from sklearn.datasets import make_moons, make_blobs
from sklearn.linear_model import LogisticRegression

${genLine}
clf = LogisticRegression().fit(X, y)          # one-vs-rest when y has 3 classes
print("accuracy:", clf.score(X, y).round(3))  # ≈ ${f2(accuracy, 3)}
print("coef:", clf.coef_.round(3))
print("intercept:", clf.intercept_.round(3))

# the painted decision surface behind the points:
xx, yy = np.meshgrid(np.linspace(X[:, 0].min(), X[:, 0].max(), ${GRID_NX}),
                     np.linspace(X[:, 1].min(), X[:, 1].max(), ${GRID_NY}))
Z = clf.predict(np.c_[xx.ravel(), yy.ravel()]).reshape(xx.shape)`
      : `import numpy as np
from sklearn.datasets import make_moons, make_blobs
from sklearn.neighbors import KNeighborsClassifier

${genLine}
clf = KNeighborsClassifier(n_neighbors=${k}).fit(X, y)
print("train accuracy:", clf.score(X, y).round(3))  # ≈ ${f2(accuracy, 3)}

# the painted decision surface behind the points:
xx, yy = np.meshgrid(np.linspace(X[:, 0].min(), X[:, 0].max(), ${GRID_NX}),
                     np.linspace(X[:, 1].min(), X[:, 1].max(), ${GRID_NY}))
Z = clf.predict(np.c_[xx.ravel(), yy.ravel()]).reshape(xx.shape)`;

  return (
    <DemoFrame
      lib="sklearn"
      eyebrow="scikit-learn · classifiers"
      title="A straight fence vs a fence that bends"
      subtitle="LogisticRegression draws one flat boundary; KNeighborsClassifier lets the data vote. The translucent regions are the models actually predicting a 48×32 grid."
      controls={
        <>
          <ChipsCtl
            label="dataset"
            value={dataset}
            options={[
              { value: "moons", label: "make_moons" },
              { value: "blobs", label: "make_blobs · 3" },
            ]}
            onChange={setDataset}
          />
          <ChipsCtl
            label="model"
            value={model}
            options={[
              { value: "logistic", label: "LogisticRegression" },
              { value: "knn", label: "KNeighborsClassifier" },
            ]}
            onChange={setModel}
          />
          {dataset === "moons" ? (
            <RangeCtl label="moons noise" value={moonNoise} min={0.1} max={0.35} step={0.01} onChange={setMoonNoise} format={(v) => v.toFixed(2)} />
          ) : (
            <RangeCtl label="blob spread (σ)" value={blobSpread} min={0.4} max={1.1} step={0.05} onChange={setBlobSpread} format={(v) => v.toFixed(2)} />
          )}
          {model === "knn" && (
            <RangeCtl label="n_neighbors (k)" value={k} min={1} max={15} step={2} onChange={setK} hint="k = 1 memorises: every point is its own nearest neighbour." />
          )}
          <RangeCtl label="random_state (seed)" value={seed} min={1} max={20} onChange={setSeed} />
        </>
      }
      viz={
        <Stage>
          <PlotSvg xDomain={dom.x} yDomain={dom.y} xLabel="feature x₀" yLabel="feature x₁" ariaLabel="decision surface of the chosen classifier">
            {(m) => (
              <>
                {gridRects.map((rc, i) => (
                  <rect key={i} x={m.toX(rc.x)} y={m.toY(rc.y + rc.h)} width={Math.abs(m.toX(rc.x + rc.w) - m.toX(rc.x))} height={Math.abs(m.toY(rc.y) - m.toY(rc.y + rc.h))} fill={classColor(rc.cls)} opacity={0.14} />
                ))}
                {logistic && Math.abs(logistic.w2) > 1e-6 && (
                  <line
                    x1={m.toX(dom.x[0])}
                    y1={m.toY(-(logistic.w1 * dom.x[0] + logistic.b) / logistic.w2)}
                    x2={m.toX(dom.x[1])}
                    y2={m.toY(-(logistic.w1 * dom.x[1] + logistic.b) / logistic.w2)}
                    stroke={INK_ROSE}
                    strokeWidth={2.4}
                    strokeLinecap="round"
                  />
                )}
                {pts.map((p, i) => (
                  <circle key={i} cx={m.toX(p.x)} cy={m.toY(p.y)} r={3.2} fill={classColor(p.label)} stroke="#ffffff" strokeWidth={0.7} opacity={0.95} />
                ))}
              </>
            )}
          </PlotSvg>
          <div className="mt-3 space-y-3">
            <LgChips
              items={Array.from({ length: nClasses }, (_, c) => ({
                color: classColor(c),
                label: `class ${c} region`,
              }))}
            />
            <StatChips
              tone={ROSE_TONE}
              items={[
                { label: "model", value: model === "logistic" ? "LogisticRegression" : `kNN · k = ${k}` },
                { label: "accuracy (on all pts)", value: f2(accuracy, 3) },
                ...(logistic
                  ? [{ label: "boundary", value: `${f2(logistic.w1, 2)}·x₀ + ${f2(logistic.w2, 2)}·x₁ + ${f2(logistic.b, 2)} = 0` }]
                  : []),
                ...(model === "knn" ? [{ label: "1 / k flexibility", value: k === 1 ? "memorised" : `${f2(1 / k, 2)}` }] : []),
              ]}
            />
          </div>
        </Stage>
      }
      code={code}
      codeCaption="Both engines predict the same grid; the translucent surface is literally predict() called 1,536 times."
      explanation={
        <>
          <p>
            LogisticRegression computes a score <span className="font-mono">w·x + b</span> and squashes it through a
            sigmoid — so its boundary is the straight line{" "}
            <span className="font-mono">
              {logistic ? `${f2(logistic.w1, 2)}·x₀ + ${f2(logistic.w2, 2)}·x₁ + ${f2(logistic.b, 2)} = 0` : "w·x + b = 0"}
            </span>
            . On moons, two interleaved half-circles, no straight line can separate the classes: accuracy plateaus
            around {f2(accuracy, 3)}. On blobs the classes are linearly separable, so the flat fence is enough.
          </p>
          <p>
            kNN has no formula at all — each grid cell asks the {model === "knn" ? k : 5} nearest training points to
            vote. At <span className="font-mono">k = 1</span> every point is its own nearest neighbour: the regions grow
            private islands around outliers and the training accuracy is a perfect 1.000. That is{" "}
            <strong>overfitting</strong>: a model that memorises its exam answers. Raise k and the boundary smooths
            out, trading flexibility for stability.
          </p>
          <p>
            Notice both accuracies here are measured <em>on the very data that was fitted</em> — a training score. It
            flatters flexible models. The honest question (“would k = 1 survive new data?”) is what the validation
            curve demo below answers.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 4 · k-means with a Lloyd step player
// ---------------------------------------------------------------------------

export function ClusteringDemo() {
  const [nPer, setNPer] = useState(45);
  const [k, setK] = useState(3);
  const [spread, setSpread] = useState(0.7);
  const [seed, setSeed] = useState(11);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const pts = useMemo(() => makeBlobs(nPer, k, spread, seed), [nPer, k, spread, seed]);
  const trace = useMemo(() => kmeansTrace(pts, k, seed), [pts, k, seed]);
  const totalSteps = trace.iters.length;

  useEffect(() => {
    if (!playing) return;
    timer.current = setInterval(() => {
      setStep((s) => {
        if (s + 1 >= totalSteps) {
          setPlaying(false);
          return s;
        }
        return s + 1;
      });
    }, 850);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [playing, totalSteps]);

  const at = Math.min(step, totalSteps - 1);
  const frame = trace.iters[at];
  const prevFrame = frame.step === "update" ? trace.iters[at - 1] : null;
  const converged = trace.convergedAt >= 0 && at >= trace.convergedAt;

  const dom = useMemo(
    () => ({
      x: padDomain(extentOf(pts.map((p) => p.x)), 0.08),
      y: padDomain(extentOf(pts.map((p) => p.y)), 0.08),
    }),
    [pts],
  );

  const code = `from sklearn.cluster import KMeans
from sklearn.datasets import make_blobs

X, _ = make_blobs(n_samples=${nPer * k}, centers=${k},
                  cluster_std=${spread.toFixed(2)}, random_state=${seed})
km = KMeans(n_clusters=${k}, random_state=${seed}, n_init=10).fit(X)

labels = km.labels_              # the final assignment step
print("inertia:", round(km.inertia_, 1))   # ≈ ${f2(trace.final.inertia, 1)}
print("n_iter: ", km.n_iter_)              # Lloyd iterations to converge
print("centroids:\\n", km.cluster_centers_.round(3))`;

  return (
    <DemoFrame
      lib="sklearn"
      eyebrow="scikit-learn · clustering"
      title="k-means: assign, move, repeat"
      subtitle="Lloyd's algorithm in slow motion. The crosses are centroids; every 'update' step drags each one to the mean of the points it just claimed, ghosts mark where it came from."
      controls={
        <>
          <SelectCtl
            label="n_clusters (k)"
            value={String(k)}
            options={[2, 3, 4, 5].map((v) => ({ value: String(v), label: `k = ${v}` }))}
            onChange={(v) => {
              setK(Number(v));
              setStep(0);
            }}
          />
          <RangeCtl label="points per blob" value={nPer} min={20} max={80} step={5} onChange={(v) => { setNPer(v); setStep(0); }} />
          <RangeCtl label="cluster spread (σ)" value={spread} min={0.3} max={1.5} step={0.05} onChange={(v) => { setSpread(v); setStep(0); }} format={(v) => v.toFixed(2)} />
          <RangeCtl label="random_state (seed)" value={seed} min={1} max={20} onChange={(v) => { setSeed(v); setStep(0); }} hint="Also re-rolls the centroid initialisation — k-means can land in different local optima." />
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setStep(Math.max(0, at - 1))}
              className="rounded-lg border border-border-subtle bg-surface p-1.5 text-ink-2 hover:border-viz-4/50"
              aria-label="previous step"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setPlaying(!playing)}
              className="flex items-center gap-1.5 rounded-lg border border-viz-4/50 bg-viz-4/15 px-2.5 py-1.5 text-[11.5px] font-semibold text-ink"
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {playing ? "pause" : "play"}
            </button>
            <button
              type="button"
              onClick={() => setStep(Math.min(totalSteps - 1, at + 1))}
              className="rounded-lg border border-border-subtle bg-surface p-1.5 text-ink-2 hover:border-viz-4/50"
              aria-label="next step"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="font-mono text-[11px] text-ink-3">
            step {at + 1} / {totalSteps} — {frame.step} · iteration {frame.iter}
          </p>
        </>
      }
      viz={
        <Stage>
          <PlotSvg xDomain={dom.x} yDomain={dom.y} xLabel="feature x₀" yLabel="feature x₁" ariaLabel="k-means assignment and centroid updates">
            {(m) => (
              <>
                {prevFrame &&
                  prevFrame.centroids.map((c, i) => (
                    <g key={`ghost${i}`}>
                      <line x1={m.toX(c.x)} y1={m.toY(c.y)} x2={m.toX(frame.centroids[i].x)} y2={m.toY(frame.centroids[i].y)} stroke={classColor(i)} strokeWidth={1.2} strokeDasharray="4 4" opacity={0.7} />
                      <circle cx={m.toX(c.x)} cy={m.toY(c.y)} r={6.5} fill="none" stroke={classColor(i)} strokeWidth={1.3} strokeDasharray="3 3" opacity={0.6} />
                    </g>
                  ))}
                {frame.assignments.map((a, i) => (
                  <circle key={i} cx={m.toX(pts[i].x)} cy={m.toY(pts[i].y)} r={3.2} fill={classColor(a)} stroke="#ffffff" strokeWidth={0.6} opacity={0.9} />
                ))}
                {frame.centroids.map((c, i) => (
                  <g key={`c${i}`}>
                    <circle cx={m.toX(c.x)} cy={m.toY(c.y)} r={9.5} fill="#ffffff" opacity={0.85} />
                    <Cross x={m.toX(c.x)} y={m.toY(c.y)} color={classColor(i)} />
                  </g>
                ))}
              </>
            )}
          </PlotSvg>
          <div className="mt-3 space-y-3">
            <LgChips
              items={[
                ...Array.from({ length: k }, (_, c) => ({ color: classColor(c), label: `cluster ${c}`, cross: true })),
                { color: INK_INDIGO, label: "ghost = previous centroid", hollow: true },
              ]}
            />
            <StatChips
              tone={ROSE_TONE}
              items={[
                { label: "phase", value: frame.step === "assign" ? "assign points" : "update centroids" },
                { label: "inertia", value: f2(frame.inertia, 1) },
                ...(frame.step === "update" ? [{ label: "centroid shift", value: f2(frame.shift, 3) }] : []),
                { label: "final inertia", value: f2(trace.final.inertia, 1) },
              ]}
            />
            <p className="rounded-lg border border-border-subtle bg-surface px-3 py-2 text-[12px] leading-relaxed text-ink-2">
              {converged ? (
                <>
                  <span style={{ color: INK_EMERALD }} className="font-semibold">
                    Converged
                  </span>{" "}
                  at step {trace.convergedAt + 1}: the last update moved the centroids by less than 10⁻⁹ — inertia
                  cannot fall any further.
                </>
              ) : (
                <>
                  Still moving: keep stepping — inertia drops at every update until the centroids stop finding better
                  homes{trace.convergedAt < 0 ? " (or the 12-iteration budget runs out)" : ""}.
                </>
              )}
            </p>
          </div>
        </Stage>
      }
      code={code}
      codeCaption="km.inertia_ is exactly the number in the chip; km.n_iter_ counts Lloyd iterations, two player steps each."
      explanation={
        <>
          <p>
            k-means never looks at the labels — it is <strong>unsupervised</strong>. Each <em>assign</em> step paints
            every point with the colour of its nearest centroid (pure squared-distance comparison). Each{" "}
            <em>update</em> step drags every centroid to the mean of the points it just claimed — the dashed ghost is
            where it was, the white-ringed cross is where it landed. That pair of steps is Lloyd's algorithm, and it
            is guaranteed to make progress: inertia can only go down.
          </p>
          <p>
            <strong>Inertia</strong> is the sum of squared distances from each point to its centroid — currently{" "}
            <span className="font-mono">{f2(frame.inertia, 1)}</span> at this step, falling toward{" "}
            <span className="font-mono">{f2(trace.final.inertia, 1)}</span> at the end. It is the objective k-means
            minimises, and “converged” simply means an update moved the centroids by less than 10⁻⁹ — the assignments
            would stop changing.
          </p>
          <p>
            The result depends on where the k centroids start (k random data points, seeded by{" "}
            <span className="font-mono">random_state={seed}</span> here). Re-roll the seed with the blobs overlapping
            (spread high) and watch the same algorithm settle into a different, worse optimum — the reason sklearn's{" "}
            <span className="font-mono">n_init</span> restarts the whole procedure several times and keeps the best
            inertia.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 5 · PCA — eigenvectors, scores, explained variance
// ---------------------------------------------------------------------------

export function PcaDemo() {
  const [n, setN] = useState(120);
  const [seed, setSeed] = useState(3);

  const X = useMemo(() => makeCorrelated3d(n, seed), [n, seed]);
  const res = useMemo(() => pca(X, ["x", "y", "w"]), [X]);

  const domXY = useMemo(
    () => ({
      x: padDomain(extentOf(X.map((r) => r[0])), 0.06),
      y: padDomain(extentOf(X.map((r) => r[1])), 0.06),
    }),
    [X],
  );

  // PC1 arrow: eigenvector 0 scaled by 2·sqrt(λ1), projected onto the x–y plane
  const arrow = useMemo(() => {
    const v = res.eigvecs[0];
    const s = 2 * Math.sqrt(Math.max(res.eigvals[0], 0));
    return {
      from: { x: res.mean[0], y: res.mean[1] },
      to: { x: res.mean[0] + v[0] * s, y: res.mean[1] + v[1] * s },
      back: { x: res.mean[0] - v[0] * s, y: res.mean[1] - v[1] * s },
    };
  }, [res]);

  const cum12 = res.explained[0] + res.explained[1];
  const pc1Max = useMemo(() => Math.max(...res.loadings[0].map((v) => Math.abs(v))), [res]);

  const code = `import numpy as np
from sklearn.decomposition import PCA

rng = np.random.RandomState(${seed})
z = rng.randn(${n})                       # one hidden driver
X = np.column_stack([
    3 + 2.00 * z,                           # x
    2 + 1.40 * z + 1.10 * rng.randn(${n}),  # y — follows z
    1 + 1.02 * z + 1.17 * rng.randn(${n}),  # w — follows z too
])

pca = PCA(n_components=3).fit(X)
print("explained_variance_ratio_:", pca.explained_variance_ratio_.round(3))
print("components_ (rows = PCs):\\n", pca.components_.round(3))
print("mean_:", pca.mean_.round(3))

scores = PCA(n_components=2).fit(X).transform(X)  # project to PC1/PC2
print(scores.shape)                                 # (${n}, 2)`;

  return (
    <DemoFrame
      lib="sklearn"
      eyebrow="scikit-learn · decomposition"
      title="PCA: rotate the cloud until the stretch shows"
      subtitle="Three correlated features, one hidden driver. The rose arrow is the first eigenvector of the covariance matrix — the direction in which the data varies most."
      controls={
        <>
          <RangeCtl label="n samples" value={n} min={40} max={300} step={10} onChange={setN} />
          <RangeCtl label="random_state (seed)" value={seed} min={1} max={20} onChange={setSeed} />
        </>
      }
      viz={
        <Stage>
          <div className="grid items-start gap-4 xl:grid-cols-2">
            <MiniFigure title="original features · x vs y" sub="The rose arrow is PC1 (scaled 2·√λ₁); the dashed tail is its mirror. It leans exactly where the cloud leans.">
              <PlotSvg xDomain={domXY.x} yDomain={domXY.y} xLabel="feature x" yLabel="feature y" ariaLabel="scatter of features x and y with the first principal component drawn as an arrow">
                {(m) => (
                  <>
                    <line x1={m.toX(arrow.from.x)} y1={m.toY(arrow.from.y)} x2={m.toX(arrow.back.x)} y2={m.toY(arrow.back.y)} stroke={INK_ROSE} strokeWidth={1.2} strokeDasharray="4 4" opacity={0.45} />
                    <Dots m={m} pts={X.map((r) => ({ x: r[0], y: r[1] }))} fill={INK_INDIGO} r={2.9} opacity={0.8} />
                    <line x1={m.toX(arrow.from.x)} y1={m.toY(arrow.from.y)} x2={m.toX(arrow.to.x)} y2={m.toY(arrow.to.y)} stroke={INK_ROSE} strokeWidth={2.6} strokeLinecap="round" />
                    <circle cx={m.toX(arrow.to.x)} cy={m.toY(arrow.to.y)} r={4} fill={INK_ROSE} />
                    <text x={m.toX(arrow.to.x) + 9} y={m.toY(arrow.to.y) + 4} className="fill-current font-mono text-[12px] font-bold" style={{ fill: INK_ROSE }}>
                      PC1
                    </text>
                    <circle cx={m.toX(res.mean[0])} cy={m.toY(res.mean[1])} r={2.6} fill="#ffffff" stroke={INK_ROSE} strokeWidth={1.4} />
                  </>
                )}
              </PlotSvg>
            </MiniFigure>
            <ScatterPlot
              groups={[
                {
                  name: "rows in PC space",
                  points: res.projected.map((row) => ({ x: row[0], y: row[1] })),
                  color: INK_INDIGO,
                },
              ]}
              title="projected scores · PC1 vs PC2"
              subtitle="The same rows re-expressed in the eigenvector basis — uncorrelated by construction."
              eyebrow="scikit-learn · PCA"
              xLabel="PC1 score"
              yLabel="PC2 score"
              fitLine={false}
              aspect={1.52}
              surface="paper"
            />
          </div>
          <div className="mt-4">
            <BarChart
              data={res.explained.map((v, i) => ({
                label: `PC${i + 1}`,
                value: v,
                sub: `cumulative ${pct(res.explained.slice(0, i + 1).reduce((p, c) => p + c, 0), 1)}`,
                color: classColor(i),
              }))}
              title="explained variance ratio"
              subtitle="λᵢ / Σλ — the share of total variance each principal component carries."
              eyebrow="scikit-learn · decomposition"
              xLabel="component"
              formatValue={(v) => pct(v, 1)}
              aspect={2.6}
              surface="paper"
            />
          </div>
          <div className="mt-4 grid grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
            <div className="overflow-hidden rounded-xl border border-border-subtle">
              <table className="w-full border-collapse font-mono text-[12px]" aria-label="PCA loadings by feature">
                <thead>
                  <tr className="bg-surface-inset text-[9.5px] font-semibold uppercase tracking-wider text-ink-3">
                    <th className="px-2.5 py-1.5 text-left">feature</th>
                    <th className="px-2.5 py-1.5 text-right">PC1 loading</th>
                    <th className="px-2.5 py-1.5 text-right">PC2 loading</th>
                  </tr>
                </thead>
                <tbody>
                  {res.featureNames.map((nm, j) => (
                    <tr key={nm} className="border-t border-border-subtle/60">
                      <td className="px-2.5 py-1.5 text-left text-ink">{nm}</td>
                      <td className="px-2.5 py-1.5 text-right tabular-nums" style={{ color: Math.abs(res.loadings[0][j]) >= pc1Max - 1e-9 ? INK_ROSE : undefined }}>
                        {f2(res.loadings[0][j], 3)}
                      </td>
                      <td className="px-2.5 py-1.5 text-right tabular-nums text-ink-2">{f2(res.loadings[1][j], 3)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <StatChips
              tone={ROSE_TONE}
              items={[
                { label: "λ₁", value: f2(res.eigvals[0], 2) },
                { label: "λ₂", value: f2(res.eigvals[1], 2) },
                { label: "λ₃", value: f2(res.eigvals[2], 2) },
                { label: "PC1 share", value: pct(res.explained[0], 1) },
                { label: "PC1+PC2", value: pct(cum12, 1) },
              ]}
            />
          </div>
        </Stage>
      }
      code={code}
      codeCaption="components_ are the eigenvectors; transform() returns exactly the scores scatter on the right."
      explanation={
        <>
          <p>
            PCA <strong>eigendecomposes the covariance matrix</strong> of the features. Its first eigenvector (the rose
            arrow, drawn with length <span className="font-mono">2·√λ₁ = {f2(2 * Math.sqrt(res.eigvals[0]), 2)}</span>)
            is the axis along which this cloud stretches the most; the corresponding eigenvalue λ₁ ={" "}
            <span className="font-mono">{f2(res.eigvals[0], 2)}</span> is the variance captured there. Because x, y and
            w were all built from one hidden driver z, they agree on a direction — and the arrow finds it without ever
            being told.
          </p>
          <p>
            Project every row onto the eigenvectors and you get the <strong>scores</strong> (right panel): uncorrelated
            coordinates where PC1 absorbs <span className="font-mono">{pct(res.explained[0], 1)}</span> of the variance
            and PC2 only <span className="font-mono">{pct(res.explained[1], 1)}</span>. Keeping the first two
            components is a lossy compression that retains{" "}
            <span className="font-mono">{pct(cum12, 1)}</span> of the information in 2/3 of the dimensions.
          </p>
          <p>
            The <strong>loadings</strong> (eigenvector × √λ) say how much each original feature contributes to each
            component: PC1 loads {res.featureNames.map((nm, j) => `${nm} ${f2(res.loadings[0][j], 2)}`).join(", ")} —
            all three share the sign because all three rise with z. PC2 is the residual disagreement between the
            features, which is why its loading pattern mixes signs.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 6 · confusion matrix + precision / recall / F1
// ---------------------------------------------------------------------------

export function ConfusionMatrixDemo() {
  const [nPer, setNPer] = useState(50);
  const [spread, setSpread] = useState(0.9);
  const [seed, setSeed] = useState(9);

  const pts = useMemo(() => makeBlobs(nPer, 3, spread, seed), [nPer, spread, seed]);
  const split = useMemo(() => trainTestSplit(pts, 0.3, seed, true), [pts, seed]);
  const model = useMemo(() => fitOvrLogistic(split.train, 0.12, 300), [split]);
  const cm = useMemo(() => {
    const yTrue = split.test.map((p) => p.label);
    const yPred = split.test.map((p) => predictOvr(model, p.x, p.y));
    return confusionOf(yTrue, yPred);
  }, [split, model]);

  const macroF1 = useMemo(() => {
    const fs = cm.perClass.map((pc) => pc.f1).filter((v) => Number.isFinite(v));
    return fs.length ? fs.reduce((p, c) => p + c, 0) / fs.length : NaN;
  }, [cm]);

  const total = split.test.length;
  const correct = Math.round(cm.accuracy * total);
  const errors = total - correct;

  const worst = useMemo(() => {
    let w = cm.perClass[0];
    for (const pc of cm.perClass) if (pc.f1 < w.f1) w = pc;
    return w;
  }, [cm]);

  const code = `from sklearn.datasets import make_blobs
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.model_selection import train_test_split

X, y = make_blobs(n_samples=${nPer * 3}, centers=3,
                  cluster_std=${spread.toFixed(2)}, random_state=${seed})
X_tr, X_te, y_tr, y_te = train_test_split(
    X, y, test_size=0.30, stratify=y, random_state=${seed})

clf = LogisticRegression().fit(X_tr, y_tr)   # one-vs-rest over 3 classes
y_pred = clf.predict(X_te)                   # test only — never grade on train

print(confusion_matrix(y_te, y_pred))
print(classification_report(y_te, y_pred, digits=3))`;

  return (
    <DemoFrame
      lib="sklearn"
      eyebrow="scikit-learn · metrics"
      title="Read the errors, not just the score"
      subtitle="A one-vs-rest logistic model on 3 blob classes, graded on the 30% test split only. Rows are the truth, columns are the model's calls — the diagonal is where they agree."
      controls={
        <>
          <RangeCtl label="points per class" value={nPer} min={20} max={80} step={5} onChange={setNPer} />
          <RangeCtl label="cluster spread (σ)" value={spread} min={0.5} max={1.3} step={0.05} onChange={setSpread} format={(v) => v.toFixed(2)} hint="Higher spread makes the blobs overlap — watch the off-diagonal cells fill." />
          <RangeCtl label="random_state (seed)" value={seed} min={1} max={20} onChange={setSeed} />
        </>
      }
      viz={
        <Stage>
          <div className="overflow-hidden rounded-xl border border-border-subtle">
            <table className="w-full border-collapse font-mono text-[12.5px]" aria-label="confusion matrix, rows actual, columns predicted">
              <thead>
                <tr className="bg-surface-inset text-[9.5px] font-semibold uppercase tracking-wider text-ink-3">
                  <th className="px-3 py-2 text-left">actual ↓ · predicted →</th>
                  {cm.classes.map((c) => (
                    <th key={c} className="px-3 py-2 text-center">
                      class {c}
                    </th>
                  ))}
                  <th className="px-3 py-2 text-center">recall</th>
                </tr>
              </thead>
              <tbody>
                {cm.classes.map((c, i) => {
                  const rowTotal = cm.matrix[i].reduce((p, v) => p + v, 0);
                  return (
                    <tr key={c} className="border-t border-border-subtle/60">
                      <th scope="row" className="px-3 py-2 text-left font-semibold text-ink">
                        <span className="inline-flex items-center gap-1.5">
                          <span aria-hidden className="inline-block h-2 w-2 rounded-full" style={{ background: classColor(c) }} />
                          class {c}
                        </span>
                      </th>
                      {cm.matrix[i].map((cnt, j) => {
                        const isDiag = i === j;
                        const alpha = rowTotal ? 0.06 + 0.5 * (cnt / rowTotal) : 0.06;
                        return (
                          <td
                            key={j}
                            className="px-3 py-2 text-center tabular-nums"
                            style={{
                              background: isDiag ? `rgba(79, 196, 146, ${alpha})` : `rgba(224, 139, 160, ${alpha})`,
                              color: "var(--dv-ink, #1c1f26)",
                              fontWeight: isDiag || cnt === 0 ? 600 : 700,
                              border: isDiag ? "1.5px solid rgba(79, 196, 146, 0.7)" : undefined,
                            }}
                            title={`${cnt} of ${rowTotal} actual class ${c} (${pct(cnt / Math.max(1, rowTotal), 0)})`}
                          >
                            {cnt}
                            <span className="ml-1 text-[10px] font-normal text-ink-3">{pct(cnt / Math.max(1, rowTotal), 0)}</span>
                          </td>
                        );
                      })}
                      <td className="px-3 py-2 text-center tabular-nums" style={{ color: INK_ROSE }}>
                        {f2(cm.perClass[i].recall, 3)}
                      </td>
                    </tr>
                  );
                })}
                <tr className="border-t border-border-subtle bg-surface-inset/60">
                  <th scope="row" className="px-3 py-2 text-left font-semibold text-ink-3">
                    precision
                  </th>
                  {cm.perClass.map((pc) => (
                    <td key={pc.cls} className="px-3 py-2 text-center tabular-nums" style={{ color: INK_INDIGO }}>
                      {f2(pc.precision, 3)}
                    </td>
                  ))}
                  <td className="px-3 py-2 text-center font-semibold tabular-nums text-ink">acc {f2(cm.accuracy, 3)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="mt-4 grid grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
            <div className="overflow-hidden rounded-xl border border-border-subtle">
              <table className="w-full border-collapse font-mono text-[12px]" aria-label="per class precision recall f1 support">
                <thead>
                  <tr className="bg-surface-inset text-[9.5px] font-semibold uppercase tracking-wider text-ink-3">
                    <th className="px-2.5 py-1.5 text-left">class</th>
                    <th className="px-2.5 py-1.5 text-right">precision</th>
                    <th className="px-2.5 py-1.5 text-right">recall</th>
                    <th className="px-2.5 py-1.5 text-right">f1</th>
                    <th className="px-2.5 py-1.5 text-right">support</th>
                  </tr>
                </thead>
                <tbody>
                  {cm.perClass.map((pc) => (
                    <tr key={pc.cls} className="border-t border-border-subtle/60">
                      <td className="px-2.5 py-1.5 text-left text-ink">class {pc.cls}</td>
                      <td className="px-2.5 py-1.5 text-right tabular-nums text-ink-2">{f2(pc.precision, 3)}</td>
                      <td className="px-2.5 py-1.5 text-right tabular-nums text-ink-2">{f2(pc.recall, 3)}</td>
                      <td className="px-2.5 py-1.5 text-right tabular-nums" style={{ color: INK_ROSE }}>
                        {f2(pc.f1, 3)}
                      </td>
                      <td className="px-2.5 py-1.5 text-right tabular-nums text-ink-3">{pc.support}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <StatChips
              tone={ROSE_TONE}
              items={[
                { label: "accuracy", value: f2(cm.accuracy, 3) },
                { label: "macro F1", value: f2(macroF1, 3) },
                { label: "test rows", value: `${total}` },
                { label: "errors", value: `${errors}` },
                { label: "train rows", value: `${split.train.length}` },
              ]}
            />
          </div>
        </Stage>
      }
      code={code}
      codeCaption="confusion_matrix(y_true, y_pred) is [true][pred] — same orientation as the table; classification_report is the bottom table."
      explanation={
        <>
          <p>
            The <strong>confusion matrix</strong> counts every combination of truth and prediction. Rows are the actual
            class, columns the predicted one: a point that is truly class 2 but was called class 1 lands in row 2,
            column 1. The diagonal (green) is agreement — {correct} of {total} test rows here, an accuracy of{" "}
            <span className="font-mono">{f2(cm.accuracy, 3)}</span>. Every rose cell is a specific kind of mistake you
            can act on.
          </p>
          <p>
            <strong>Recall</strong> of a class is its row share — of everything that truly <em>is</em> class c, how much
            did we catch? <strong>Precision</strong> is the column share — of everything we <em>called</em> class c, how
            much was right? They trade off: lower the decision threshold and recall rises while precision falls. The{" "}
            <strong>F1</strong> score is their harmonic mean, which punishes lopsided values. Right now class{" "}
            {worst.cls} is weakest (F1 = {f2(worst.f1, 3)}): look along its row and column to see exactly where its
            points went.
          </p>
          <p>
            All of this is computed on the <span style={{ color: INK_ROSE }}>test split</span> only — the model was
            fitted on the other {split.train.length} rows. Raise the spread until the blobs overlap and the off-diagonal
            fills: accuracy is a single number that hides <em>which</em> classes collide; the matrix keeps the receipts.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 7 · decision tree feature importances
// ---------------------------------------------------------------------------

export function FeatureImportanceDemo() {
  const [n, setN] = useState(200);
  const [seed, setSeed] = useState(5);
  const [maxDepth, setMaxDepth] = useState(4);

  const data = useMemo(() => makeTabular(n, seed), [n, seed]);
  const fit = useMemo(() => fitCart(data.X, data.y, maxDepth, data.names), [data, maxDepth]);
  const treeLines = useMemo(
    () => treeToText(fit.root, data.names, ["class 0", "class 1"]).slice(0, 14),
    [fit, data],
  );

  const topIdx = fit.importances.indexOf(Math.max(...fit.importances));
  const informative = fit.importances[0] + fit.importances[1];

  const code = `import numpy as np
from sklearn.tree import DecisionTreeClassifier, plot_tree

rng = np.random.RandomState(${seed})
x1 = rng.uniform(0, 10, ${n})          # informative
x2 = rng.uniform(0, 10, ${n})          # informative
noise = [rng.uniform(0, 10, ${n}) for _ in range(4)]
X = np.column_stack([x1, x2] + noise)
y = (x1 + 0.7 * x2 > 8.5).astype(int)  # signal lives in x1, x2

names = ["length_mm", "mass_g", "shade", "humidity", "code", "minute"]
tree = DecisionTreeClassifier(max_depth=${maxDepth}).fit(X, y)

print("train accuracy:", tree.score(X, y).round(3))  # ≈ ${f2(fit.accuracy, 3)}
print("n nodes:", tree.tree_.node_count)             # ≈ ${fit.nNodes}

for name, imp in zip(names, tree.feature_importances_):
    print(f"{name:>10}  {imp:.3f}")   # ≈ ${data.names[topIdx]} ${f2(fit.importances[topIdx], 3)}

plot_tree(tree, feature_names=names, class_names=["class 0", "class 1"])`;

  return (
    <DemoFrame
      lib="sklearn"
      eyebrow="scikit-learn · trees"
      title="Which features did the tree actually use?"
      subtitle="A depth-limited CART tree on a table where only the first two columns carry signal. feature_importances_ adds up the gini decrease of every split, weighted by the rows it cleaned up."
      controls={
        <>
          <RangeCtl label="n samples" value={n} min={60} max={400} step={10} onChange={setN} />
          <RangeCtl label="max_depth" value={maxDepth} min={2} max={6} onChange={setMaxDepth} hint="Deeper trees split more — including splits on pure noise." />
          <RangeCtl label="random_state (seed)" value={seed} min={1} max={20} onChange={setSeed} />
        </>
      }
      viz={
        <Stage>
          <BarChart
            data={data.names.map((nm, i) => ({
              label: nm,
              value: fit.importances[i],
              sub: i < 2 ? "informative" : "noise",
              color: INK_INDIGO,
            }))}
            title="impurity-based feature importances"
            subtitle="Weighted gini decrease per feature, normalised to sum to 1 — only length_mm and mass_g carry real signal."
            eyebrow="scikit-learn · trees"
            yLabel="importance"
            horizontal
            formatValue={(v) => v.toFixed(3)}
            aspect={1.9}
            surface="paper"
          />
          <div className="mt-4 space-y-3">
            <StatChips
              tone={ROSE_TONE}
              items={[
                { label: "train accuracy", value: f2(fit.accuracy, 3) },
                { label: "nodes", value: String(fit.nNodes) },
                { label: "depth reached", value: String(fit.maxDepthReached) },
                { label: "top feature", value: data.names[topIdx] },
                { label: "informative share", value: f2(informative, 3) },
              ]}
            />
            <ConsoleOut label="the fitted tree · tree_.tree_ as text (first 14 lines)" text={treeLines.join("\n")} />
          </div>
        </Stage>
      }
      code={code}
      codeCaption="feature_importances_ is the same vector the bar chart draws; plot_tree draws the same structure the console shows."
      explanation={
        <>
          <p>
            A decision tree splits the table one question at a time — <span className="font-mono">feature ≤ threshold</span>{" "}
            — choosing the question that most reduces <strong>gini impurity</strong> (how mixed the classes are in a
            node: 0 means pure). After the fit, <span className="font-mono">feature_importances_</span> walks the tree
            again and credits each split's gini decrease to the feature it used, weighted by the fraction of rows that
            reached the node. The bars are those credits, normalised to sum to 1.
          </p>
          <p>
            Only <span className="font-mono">length_mm</span> and <span className="font-mono">mass_g</span> actually
            decide the class, and the tree notices: they carry {f2(informative, 3)} of all importance, with the top
            feature <span className="font-mono">{data.names[topIdx]}</span> alone at {f2(fit.importances[topIdx], 3)}.
            The four noise columns were generated from the same distribution as the signal but have no relationship to
            y — their bars sit near zero. Push max_depth to 6 and watch small noise bars grow: a deeper tree runs out
            of real signal and starts splitting randomness, which is textbook overfitting.
          </p>
          <p>
            One honest caveat: this importance is measured <em>on the training data</em> and is biased toward features
            with many distinct values. For a metric you can trust on unseen rows, scikit-learn offers{" "}
            <span className="font-mono">permutation_importance</span>, which shuffles one column at a time and measures
            how much accuracy actually drops.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 8 · learning curve (mean ± std bands)
// ---------------------------------------------------------------------------

export function LearningCurveDemo() {
  const [n, setN] = useState(160);
  const [noise, setNoise] = useState(1.6);

  // ~6-7 sizes spanning 8%…100% of the 70% training pool
  const sizes = useMemo(() => {
    const pool = Math.max(8, Math.floor(n * 0.7));
    const fr = [0.08, 0.16, 0.26, 0.4, 0.6, 0.85, 1];
    return [...new Set(fr.map((v) => Math.max(8, Math.round(pool * v))))].sort((a, b) => a - b);
  }, [n]);

  const curve = useMemo(() => learningCurveOLS(n, noise, sizes, [1, 2, 3]), [n, noise, sizes]);

  const xs = curve.map((p) => p.size);
  const trainMean = curve.map((p) => p.trainMean);
  const valMean = curve.map((p) => p.valMean);
  const trainLo = curve.map((p) => p.trainMean - p.trainStd);
  const trainHi = curve.map((p) => p.trainMean + p.trainStd);
  const valLo = curve.map((p) => p.valMean - p.valStd);
  const valHi = curve.map((p) => p.valMean + p.valStd);

  const yDomain = useMemo<[number, number]>(() => {
    const lo = Math.min(...trainLo, ...valLo);
    return [Math.min(lo, 0) - 0.05, 1.04];
  }, [trainLo, valLo]);

  const xDomain = useMemo<[number, number]>(() => [Math.min(...xs) * 0.85, Math.max(...xs) * 1.05], [xs]);

  const last = curve[curve.length - 1];
  const first = curve[0];
  const gap = last.trainMean - last.valMean;
  const widestBand = Math.max(...curve.map((p) => p.valStd));

  const code = `import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import learning_curve

rng = np.random.RandomState(0)
X = rng.uniform(0, 10, size=(${n}, 1))
y = 0.8 * X.ravel() + 2 + ${noise.toFixed(1)} * rng.randn(${n})

sizes, train_scores, val_scores = learning_curve(
    LinearRegression(), X, y,
    train_sizes=np.linspace(0.08, 1.0, 7),
    cv=5,
)
print("train sizes:", sizes)
print("train R²:", train_scores.mean(axis=1).round(3))
print("val   R²:", val_scores.mean(axis=1).round(3))`;

  return (
    <DemoFrame
      lib="sklearn"
      eyebrow="scikit-learn · learning curves"
      title="How much data is enough data?"
      subtitle="Refit on growing training prefixes; score on the training points themselves (dashed, indigo) and on a sealed validation set (solid, rose). Bands are ±1 standard deviation across three seeds."
      controls={
        <>
          <RangeCtl label="dataset size (n)" value={n} min={80} max={300} step={10} onChange={setN} />
          <RangeCtl label="noise (σ)" value={noise} min={0.4} max={2.6} step={0.1} onChange={setNoise} format={(v) => v.toFixed(1)} hint="Noise sets the ceiling: R² can never exceed signal/(signal + noise²)." />
        </>
      }
      viz={
        <Stage>
          <PlotSvg xDomain={xDomain} yDomain={yDomain} xLabel="training set size (rows)" yLabel="R² score" ariaLabel="learning curves for train and validation scores with standard deviation bands">
            {(m) => (
              <>
                <path d={bandPathOf(m, xs, trainLo, trainHi)} fill={INK_INDIGO} opacity={0.13} />
                <path d={bandPathOf(m, xs, valLo, valHi)} fill={INK_ROSE} opacity={0.18} />
                <path d={linePathOf(m, xs, trainMean)} fill="none" stroke={INK_INDIGO} strokeWidth={2} strokeDasharray="7 5" />
                <path d={linePathOf(m, xs, valMean)} fill="none" stroke={INK_ROSE} strokeWidth={2.4} strokeLinecap="round" />
                {xs.map((x, i) => (
                  <circle key={`t${i}`} cx={m.toX(x)} cy={m.toY(trainMean[i])} r={2.6} fill={INK_INDIGO} />
                ))}
                {xs.map((x, i) => (
                  <circle key={`v${i}`} cx={m.toX(x)} cy={m.toY(valMean[i])} r={2.6} fill={INK_ROSE} />
                ))}
              </>
            )}
          </PlotSvg>
          <div className="mt-3 space-y-3">
            <LgChips
              items={[
                { color: INK_INDIGO, label: "training score (dashed)" },
                { color: INK_ROSE, label: "validation score" },
                { color: INK_INDIGO, label: "±1σ band", hollow: true },
                { color: INK_ROSE, label: "±1σ band", hollow: true },
              ]}
            />
            <StatChips
              tone={ROSE_TONE}
              items={[
                { label: `val R² @ ${first.size} rows`, value: f2(first.valMean, 3) },
                { label: `val R² @ ${last.size} rows`, value: f2(last.valMean, 3) },
                { label: "train R² (final)", value: f2(last.trainMean, 3) },
                { label: "gap = variance", value: f2(gap, 3) },
                { label: "widest ±σ", value: `± ${f2(widestBand, 3)}` },
              ]}
            />
          </div>
        </Stage>
      }
      code={code}
      codeCaption="sklearn scores each size with 5 cross-validation folds; the engine averages 3 seeds against a fixed 30% holdout — same idea, slightly different error bars."
      explanation={
        <>
          <p>
            A <strong>learning curve</strong> refits the same model on growing chunks of the training pool and plots two
            scores: how well it explains the rows it just learned (dashed indigo), and how well it predicts the sealed
            validation rows it never saw (solid rose). Every marker here is a genuine OLS fit — {curve.length * 3}{" "}
            regressions in total, averaged over seeds 1, 2 and 3.
          </p>
          <p>
            The two signatures to read: <strong>convergence</strong> — the rose curve climbs from{" "}
            <span className="font-mono">{f2(first.valMean, 3)}</span> at {first.size} rows to{" "}
            <span className="font-mono">{f2(last.valMean, 3)}</span> at {last.size} rows and then flattens: past that
            point, more rows add almost nothing, because the noise floor (here R² ≈ 5.3/(5.3 + σ²) with σ ={" "}
            {noise.toFixed(1)}) caps what any linear model can reach. And <strong>the gap</strong> — training sits{" "}
            <span className="font-mono">{f2(gap, 3)}</span> above validation: that distance is the model's{" "}
            <em>variance</em>, the part it learned that does not generalise.
          </p>
          <p>
            The shaded ±1σ bands show the instability of small samples: at {first.size} rows a different seed swings
            the validation R² by ± <span className="font-mono">{f2(first.valStd, 3)}</span>, while at {last.size} rows
            the band is nearly pinned at ± <span className="font-mono">{f2(last.valStd, 3)}</span>. If the curves have
            not converged by the right edge, the honest answer to “should we collect more data?” is yes; if they have,
            only a better model (or less noise) can move the rose line.
          </p>
        </>
      }
    />
  );
}

// ---------------------------------------------------------------------------
// 9 · validation curve for kNN
// ---------------------------------------------------------------------------

const K_GRID = [1, 3, 5, 7, 9, 11, 13, 15];

export function ValidationCurveDemo() {
  const [n, setN] = useState(200);
  const [noise, setNoise] = useState(0.3);
  const [seed, setSeed] = useState(7);

  const curve = useMemo(() => validationCurveKnn(K_GRID, n, noise, seed, 5), [n, noise, seed]);
  const best = useMemo(
    () => curve.reduce((b, p) => (p.valMean > b.valMean + 1e-12 ? p : b), curve[0]),
    [curve],
  );
  const k1 = curve[0];
  const k1Gap = k1.trainScore - k1.valMean;

  const code = `import numpy as np
from sklearn.datasets import make_moons
from sklearn.model_selection import validation_curve
from sklearn.neighbors import KNeighborsClassifier

X, y = make_moons(n_samples=${n}, noise=${noise.toFixed(2)}, random_state=${seed})
ks = np.arange(1, 16, 2)

train_scores, val_scores = validation_curve(
    KNeighborsClassifier(), X, y,
    param_name="n_neighbors", param_range=ks, cv=5,
)
val_mean = val_scores.mean(axis=1)

print("k:       ", ks)
print("train acc:", train_scores.mean(axis=1).round(3))
print("CV acc:  ", val_mean.round(3))
print("best k:  ", ks[val_mean.argmax()])   # k = ${best.k} here`;

  return (
    <DemoFrame
      lib="sklearn"
      eyebrow="scikit-learn · validation curves"
      title="Dial k until the exam likes the model"
      subtitle="Same moons, same 5-fold cross-validation, one k after another: training score (dashed) flatters small k; the CV score (solid) is the honest judge."
      controls={
        <>
          <RangeCtl label="n samples" value={n} min={100} max={300} step={10} onChange={setN} />
          <RangeCtl label="moons noise" value={noise} min={0.15} max={0.35} step={0.01} onChange={setNoise} format={(v) => v.toFixed(2)} hint="More overlap between the half-circles punishes both extremes harder." />
          <RangeCtl label="random_state (seed)" value={seed} min={1} max={20} onChange={setSeed} />
        </>
      }
      viz={
        <Stage>
          <LineChart
            series={[
              { name: "train score", points: curve.map((p) => ({ x: p.k, y: p.trainScore })), color: INK_INDIGO, dashed: true },
              { name: "CV score (5-fold)", points: curve.map((p) => ({ x: p.k, y: p.valMean })), color: INK_ROSE },
            ]}
            title="kNN accuracy vs n_neighbors"
            subtitle={`Every point is a real fit: ${curve.length} values of k × 5 folds on make_moons(${n}, noise=${noise.toFixed(2)}).`}
            eyebrow="scikit-learn · validation curve"
            xLabel="n_neighbors (k)"
            yLabel="accuracy"
            smooth={false}
            annotations={[
              { x: best.k, y: best.valMean, label: `best k = ${best.k}`, sub: `CV accuracy ${f2(best.valMean, 3)}` },
            ]}
            readouts={[
              { label: "best k", value: String(best.k), color: INK_ROSE },
              { label: "CV @ best", value: f2(best.valMean, 3) },
              { label: "train @ best", value: f2(best.trainScore, 3) },
              { label: "k=1 gap", value: f2(k1Gap, 3) },
              { label: `CV ±σ @ best`, value: `± ${f2(best.valStd, 3)}` },
            ]}
            surface="paper"
          />
          <div className="mt-3 space-y-3">
            <StatChips
              tone={ROSE_TONE}
              items={[
                { label: "k = 1 train", value: f2(k1.trainScore, 3) },
                { label: "k = 1 CV", value: f2(k1.valMean, 3) },
                { label: "overfit gap @ k=1", value: f2(k1Gap, 3) },
                { label: "best k", value: String(best.k) },
                { label: "CV @ best k", value: f2(best.valMean, 3) },
                { label: "k = 15 CV", value: f2(curve[curve.length - 1].valMean, 3) },
              ]}
            />
            <p className="rounded-lg border border-border-subtle bg-surface px-3 py-2 text-[12px] leading-relaxed text-ink-2">
              {k1Gap > 0.05
                ? `At k = 1 the training score is a perfect ${f2(k1.trainScore, 3)} while 5-fold CV manages only ${f2(k1.valMean, 3)} — a gap of ${f2(k1Gap, 3)}. That gap is the overfitting you can see as private islands in the boundary demo above.`
                : `With this little noise even k = 1 cross-validates well (${f2(k1.valMean, 3)}) — the classes are so far apart that memorising still generalises. Raise the noise to make the gap visible.`}
            </p>
          </div>
        </Stage>
      }
      code={code}
      codeCaption="validation_curve refits one model per k and scores it with 5-fold CV — the engine runs the identical folds, seeded the same way."
      explanation={
        <>
          <p>
            A <strong>validation curve</strong> sweeps one hyperparameter — here <span className="font-mono">n_neighbors</span>{" "}
            — and plots a training score next to a cross-validated score. Cross-validation splits the data into 5
            folds; each fold takes a turn as the exam while the other four train, and the five scores are averaged.
            Every one of the {curve.length * 5} fits is real, recomputed from the sliders.
          </p>
          <p>
            Read the two failure modes at the edges. Small k: the dashed line peaks at{" "}
            <span className="font-mono">{f2(k1.trainScore, 3)}</span> — every point is its own nearest neighbour, so
            training is memorised — while CV sits {f2(k1Gap, 3)} lower. That is <strong>overfitting</strong>: high
            variance, the model bends to noise. Large k: both curves sag together toward{" "}
            <span className="font-mono">{f2(curve[curve.length - 1].valMean, 3)}</span> at k = 15 — voting over too
            many neighbours washes out the moons' curvature. That is <strong>underfitting</strong>: high bias, the
            model is too rigid to see the shape.
          </p>
          <p>
            The sweet spot is where the rose curve peaks: <strong>k = {best.k}</strong> with CV accuracy{" "}
            <span className="font-mono">{f2(best.valMean, 3)}</span> (± {f2(best.valStd, 3)} across folds). The rule
            of thumb — pick the simplest model within one standard deviation of the best score — would lean toward a
            larger k, not the exact argmax, because simpler boundaries tend to age better on new data.
          </p>
        </>
      }
    />
  );
}

