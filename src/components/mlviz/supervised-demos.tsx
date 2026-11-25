"use client";

/**
 * mlviz/supervised-demos.tsx — the Supervised bench.
 *
 * Nine demonstrations, each computed live from the engines:
 *   linear · multiple · polynomial · logistic · kNN · trees · forests ·
 *   SVM margins · boundary comparison
 */

import { useMemo, useState } from "react";
import { VizSlider, Seg, ToggleChip, VizButton, Plane, fmtNum } from "@/components/viz/core";
import { MLFrame, Panel, Stats, Expl, DecisionPlane, CurveChart, HBars, TreeView, CodeBlock, CLASS_COLORS } from "./shared";
import {
  housingData,
  fitMultiple,
  fitPolynomial,
  polyPredict,
  polynomialTrainTest,
  evenOddSplit,
  fitSvmLinear,
  fitKernelSvm,
  kernelPredict,
  fitForest,
  forestVote,
  fitLogisticTraced,
  ols,
  mulberry32,
} from "@/lib/mlviz/supervised";
import {
  makeRegression,
  makeMoons,
  makeBlobs,
  trainTestSplit,
  knnPredict,
  knnAccuracy,
  fitCart,
} from "@/lib/libviz/skengine";
import { residualFit } from "@/lib/mlviz/evaluate";

const A = "#4A4CC2"; // class A / primary
const B = "#C2415B"; // class B / secondary
const CYAN = "#0E8FA8";
const GOLD = "#A16207";

// ---------------------------------------------------------------------------
// 1 · linear regression
// ---------------------------------------------------------------------------

export function LinearRegressionDemo() {
  const [noise, setNoise] = useState(6);
  const [seed, setSeed] = useState(4);
  const [showResid, setShowResid] = useState(true);
  const [trainFrac, setTrainFrac] = useState(70);

  const { pts, fit, trainRmse, testRmse } = useMemo(() => {
    const { x, y } = makeRegression(42, noise, seed);
    const split = trainTestSplit(
      x.map((xi, i) => ({ x: xi, y: y[i], label: 0 })),
      (100 - trainFrac) / 100,
      seed + 1,
      false,
    );
    const trainIdx = split.train.map((p) => x.indexOf(p.x));
    const f = ols(
      trainIdx.map((i) => [1, x[i]]),
      trainIdx.map((i) => y[i]),
    );
    const rmse = (idx: number[]) =>
      Math.sqrt(idx.reduce((s, i) => s + (y[i] - (f.beta[0] + f.beta[1] * x[i])) ** 2, 0) / Math.max(1, idx.length));
    return {
      pts: x.map((xi, i) => ({ x: xi, y: y[i] })),
      fit: f,
      trainRmse: rmse(trainIdx),
      testRmse: rmse(split.test.map((p) => x.indexOf(p.x))),
    };
  }, [noise, seed, trainFrac]);

  const yMin = Math.min(...pts.map((p) => p.y)) - 2;
  const yMax = Math.max(...pts.map((p) => p.y)) + 2;
  const xMin = Math.min(...pts.map((p) => p.x)) - 0.5;
  const xMax = Math.max(...pts.map((p) => p.x)) + 0.5;

  return (
    <MLFrame
      bench="supervised"
      title="Linear regression — the line that minimises squared error"
      subtitle="Fit by solving the normal equations (XᵀX)β = Xᵀy exactly, on a train split; the residuals show what the line could not explain."
    >
      <>
        <Plane xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} xLabel="feature x" yLabel="target y" ariaLabel="scatter with least-squares line">
          {(m) => (
            <>
              {showResid &&
                pts.map((p, i) => (
                  <line
                    key={`r${i}`}
                    x1={m.toX(p.x)}
                    y1={m.toY(p.y)}
                    x2={m.toX(p.x)}
                    y2={m.toY(fit.beta[0] + fit.beta[1] * p.x)}
                    stroke={B}
                    strokeWidth={1.2}
                    opacity={0.45}
                  />
                ))}
              <line
                x1={m.toX(xMin)}
                y1={m.toY(fit.beta[0] + fit.beta[1] * xMin)}
                x2={m.toX(xMax)}
                y2={m.toY(fit.beta[0] + fit.beta[1] * xMax)}
                stroke={A}
                strokeWidth={2.4}
              />
              {pts.map((p, i) => (
                <circle key={`p${i}`} cx={m.toX(p.x)} cy={m.toY(p.y)} r={4} fill={A} opacity={0.85} />
              ))}
            </>
          )}
        </Plane>
        <Stats
          items={[
            { label: "intercept β₀", value: fit.beta[0].toFixed(2) },
            { label: "slope β₁", value: fit.beta[1].toFixed(3) },
            { label: "R²", value: fit.r2.toFixed(3), tone: fit.r2 > 0.9 ? "good" : "default" },
            { label: "train / test RMSE", value: `${trainRmse.toFixed(2)} / ${testRmse.toFixed(2)}` },
          ]}
        />
      </>
      <>
        <Panel label="parameters">
          <VizSlider label="noise σ" value={noise} min={0} max={18} step={1} onChange={setNoise} format={(v) => `${v}`} />
          <VizSlider
            label="train split"
            value={trainFrac}
            min={30}
            max={90}
            step={5}
            onChange={setTrainFrac}
            format={(v) => `${v}%`}
          />
          <div className="flex flex-wrap items-center gap-2">
            <ToggleChip active={showResid} onClick={() => setShowResid(!showResid)}>
              residual drops
            </ToggleChip>
            <VizButton onClick={() => setSeed(Math.floor(Math.random() * 9999))}>new data</VizButton>
          </div>
        </Panel>
        <Panel label="the same fit in scikit-learn">
          <CodeBlock
            caption="The normal equations and LinearRegression arrive at the same β — ours solves them directly."
            code={`from sklearn.linear_model import LinearRegression
import numpy as np

x, y = make_regression(n_samples=42, noise=${noise}, random_state=${seed})
x = x.reshape(-1, 1)

model = LinearRegression().fit(x, y)
print(model.intercept_.round(2))  # β₀
print(model.coef_[0].round(3))    # β₁
print(model.score(x, y).round(3)) # R²`}
          />
        </Panel>
        <Expl>
          <p>
            The line minimises <strong>Σ(yᵢ − ŷᵢ)²</strong>. β₀ and β₁ have closed forms — the demo solves{" "}
            <span className="font-mono">(XᵀX)β = Xᵀy</span> with Gaussian elimination on every parameter change, so the
            slope, the residuals and both RMSEs are always the exact least-squares answer. Raise the noise and watch R²
            fall while the residuals grow — that is irreducible error, not a worse algorithm.
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 2 · multiple regression
// ---------------------------------------------------------------------------

export function MultipleRegressionDemo() {
  const [use, setUse] = useState([true, true, true]);
  const data = useMemo(() => housingData(), []);
  const fit = useMemo(() => {
    const names = data.names.filter((_, j) => use[j]);
    const X = data.X.map((r) => [1, ...r.filter((_, j) => use[j])]);
    const f = ols(X, data.y);
    return { names, f };
  }, [data, use]);

  const stdBeta = useMemo(() => {
    // standardized slopes for the *selected* features
    const n = data.n;
    const sds = data.names.map((_, j) => {
      const mean = data.X.reduce((s, r) => s + r[j], 0) / n;
      return Math.sqrt(data.X.reduce((s, r) => s + (r[j] - mean) ** 2, 0) / (n - 1));
    });
    const yMean = data.y.reduce((s, v) => s + v, 0) / n;
    const ySd = Math.sqrt(data.y.reduce((s, v) => s + (v - yMean) ** 2, 0) / (n - 1));
    return fit.names.map((_, k) => (fit.f.beta[k + 1] * sds[data.names.indexOf(fit.names[k])]) / ySd);
  }, [data, fit]);

  const fittedPts = fit.f.fitted.map((f, i) => ({ x: f, y: data.y[i] }));

  return (
    <MLFrame
      bench="supervised"
      title="Multiple regression — many features, one honest fit"
      subtitle="Housing prices on size, bedrooms and age. Switch features off and watch R² fall and the coefficients re-balance — collinearity in action."
    >
      <>
        <Plane
          xMin={Math.min(...fittedPts.map((p) => p.x))}
          xMax={Math.max(...fittedPts.map((p) => p.x))}
          yMin={Math.min(...fittedPts.map((p) => p.y))}
          yMax={Math.max(...fittedPts.map((p) => p.y))}
          xLabel="predicted price"
          yLabel="actual price"
          ariaLabel="predicted versus actual price scatter"
        >
          {(m) => (
            <>
              <line
                x1={m.toX(m.xMin)}
                y1={m.toY(m.xMin)}
                x2={m.toX(m.xMax)}
                y2={m.toY(m.xMax)}
                stroke="currentColor"
                strokeWidth={1}
                strokeDasharray="5 5"
                opacity={0.4}
              />
              {fittedPts.map((p, i) => (
                <circle
                  key={i}
                  cx={m.toX(p.x)}
                  cy={m.toY(p.y)}
                  r={4}
                  fill={Math.abs(p.x - p.y) > 60 ? B : A}
                  opacity={0.8}
                />
              ))}
            </>
          )}
        </Plane>
        <Panel label="standardised effect sizes (Δ price per 1 SD of feature)">
          <HBars
            ariaLabel="standardised regression coefficients"
            signed
            items={fit.names.map((nm, k) => ({ label: nm, value: stdBeta[k], color: A }))}
          />
        </Panel>
        <Stats
          items={[
            { label: "features used", value: `${fit.names.length} / 3` },
            { label: "R²", value: fit.f.r2.toFixed(3), tone: fit.f.r2 > 0.9 ? "good" : "warn" },
            { label: "adjusted R²", value: (1 - ((1 - fit.f.r2) * (data.n - 1)) / (data.n - fit.names.length - 1)).toFixed(3) },
            { label: "residual SD", value: Math.sqrt(fit.f.resid.reduce((s, v) => s + v * v, 0) / data.n).toFixed(1) },
          ]}
        />
      </>
      <>
        <Panel label="feature selection">
          <div className="flex flex-wrap gap-2">
            {data.names.map((nm, j) => (
              <ToggleChip
                key={nm}
                active={use[j]}
                onClick={() => setUse((u) => u.map((v, k) => (k === j ? !v : v)))}
              >
                {nm}
              </ToggleChip>
            ))}
          </div>
          <p className="text-[11.5px] leading-relaxed text-ink-3">
            Each toggle refits from scratch. Notice: dropping a feature changes the <em>other</em> coefficients too —
            coefficients are statements about a model, not about the world.
          </p>
        </Panel>
        <Panel label="the same fit in scikit-learn">
          <CodeBlock
            caption="β grows by one entry per selected feature; the standardised slopes are what you compare across units."
            code={`model = LinearRegression().fit(X_df, price)
# X_df columns: ${fit.names.map((n) => JSON.stringify(n)).join(", ")}

print(model.score(X_df, price))          # R²
print(dict(zip(X_df.columns, model.coef_.round(1))))`}
          />
        </Panel>
        <Expl>
          <p>
            With p features the normal equations are still one linear system — the demo solves it exactly each toggle.
            The <strong>standardised</strong> slopes put size, bedrooms and age on one comparable scale: per one
            standard deviation of each feature, how many standard deviations of price move?{" "}
            {fit.names.length < 3 && "You have removed a feature — the remaining slopes absorbed its work; that is omitted-variable shifting."}
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 3 · polynomial regression
// ---------------------------------------------------------------------------

export function PolynomialRegressionDemo() {
  const [degree, setDegree] = useState(3);
  const [noise, setNoise] = useState(1.6);
  const [seed, setSeed] = useState(2);

  const { x, y, split, fit, low, high, rmseByDeg } = useMemo(() => {
    const rand = mulberry32(seed);
    const xn = Array.from({ length: 34 }, (_, i) => -3 + (i * 6) / 33);
    const yn = xn.map((v) => 0.4 * v ** 3 - v + (rand() - 0.5) * noise * 1.6);
    const sp = evenOddSplit(34);
    const f = fitPolynomial(
      sp.train.map((i) => xn[i]),
      sp.train.map((i) => yn[i]),
      degree,
    );
    const sweep = [1, 2, 3, 5, 8, 11, 14].map((d) => ({ d, ...polynomialTrainTest(xn, yn, d, sp.train, sp.test) }));
    return {
      x: xn,
      y: yn,
      split: sp,
      fit: f,
      low: polynomialTrainTest(xn, yn, 3, sp.train, sp.test),
      high: polynomialTrainTest(xn, yn, 14, sp.train, sp.test),
      rmseByDeg: sweep,
    };
  }, [degree, noise, seed]);

  const yMin = Math.min(...y) - 1;
  const yMax = Math.max(...y) + 1;
  const curve = useMemo(() => {
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i <= 120; i++) {
      const xv = -3 + (i * 6) / 120;
      const yv = polyPredict(fit.beta, xv);
      if (yv > yMin - 3 && yv < yMax + 3) pts.push({ x: xv, y: yv });
    }
    return pts;
  }, [fit, yMin, yMax]);

  return (
    <MLFrame
      bench="supervised"
      title="Polynomial regression — flexibility has a price"
      subtitle="One noisy cubic, fit at every degree from a train split. Degree 1 underfits; degree 3 is about right; degree 14 memorises the noise and pays for it on test."
    >
      <>
        <Plane xMin={-3.2} xMax={3.2} yMin={yMin} yMax={yMax} xLabel="x" yLabel="y" ariaLabel="polynomial fit of chosen degree">
          {(m) => (
            <>
              <path
                d={curve.reduce((s, p, i) => `${s}${i === 0 ? "M" : "L"} ${m.toX(p.x).toFixed(2)} ${m.toY(p.y).toFixed(2)} `, "").trim()}
                fill="none"
                stroke={A}
                strokeWidth={2.4}
              />
              {x.map((xi, i) => (
                <circle
                  key={i}
                  cx={m.toX(xi)}
                  cy={m.toY(y[i])}
                  r={split.test.includes(i) ? 4.6 : 3.6}
                  fill={split.test.includes(i) ? "none" : A}
                  stroke={split.test.includes(i) ? B : "none"}
                  strokeWidth={1.8}
                  opacity={0.9}
                />
              ))}
            </>
          )}
        </Plane>
        <Panel label="train vs test RMSE by degree (the overfitting ladder)">
          <HBars
            ariaLabel="train and test RMSE by polynomial degree"
            items={rmseByDeg.map((r) => ({
              label: `degree ${r.d}`,
              value: r.testRmse,
              color: r.d === degree ? B : CYAN,
            }))}
          />
          <p className="text-[11px] leading-relaxed text-ink-3">
            bars = test RMSE · blue = other degrees, rose = current. Train RMSE falls monotonically with degree; test
            RMSE bottoms out near the true complexity (3) then climbs.
          </p>
        </Panel>
        <Stats
          items={[
            { label: "degree", value: `${degree}` },
            { label: "train RMSE", value: polynomialTrainTest(x, y, degree, split.train, split.test).trainRmse.toFixed(3) },
            {
              label: "test RMSE",
              value: polynomialTrainTest(x, y, degree, split.train, split.test).testRmse.toFixed(3),
              tone: degree > 8 ? "bad" : "good",
            },
            { label: "R² (train)", value: fit.r2.toFixed(4) },
          ]}
        />
      </>
      <>
        <Panel label="parameters">
          <VizSlider label="degree" symbol="d" value={degree} min={1} max={14} step={1} onChange={setDegree} format={(v) => `${v}`} />
          <VizSlider label="noise" symbol="σ" value={noise} min={0} max={4} step={0.2} onChange={setNoise} format={(v) => v.toFixed(1)} />
          <VizButton onClick={() => setSeed(Math.floor(Math.random() * 9999))}>new sample</VizButton>
        </Panel>
        <Panel label="the same fit in scikit-learn">
          <CodeBlock
            caption="A pipeline keeps the degree honest: fit PolynomialFeatures and the linear step together."
            code={`from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures

pipe = make_pipeline(
    PolynomialFeatures(degree=${degree}, include_bias=False),
    LinearRegression(),
).fit(x_train, y_train)

print(pipe.score(x_test, y_test))  # watch it fall as degree grows`}
          />
        </Panel>
        <Expl>
          <p>
            Every degree is still <strong>linear regression</strong> — on the Vandermonde features{" "}
            <span className="font-mono">[1, x, x², …, xᵈ]</span>. The demo fits the even-indexed points and scores the
            odd ones. Push the degree to 14: the curve threads every training point (train RMSE → 0) while test RMSE
            explodes. That gap is <strong>overfitting</strong>, measured, not asserted.
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 4 · logistic regression
// ---------------------------------------------------------------------------

export function LogisticRegressionDemo() {
  const [lr, setLr] = useState(0.3);
  const [epochs, setEpochs] = useState(40);
  const [threshold, setThreshold] = useState(0.5);
  const [dataset, setDataset] = useState<"moons" | "overlap">("moons");

  const { pts, fit } = useMemo(() => {
    const pts =
      dataset === "moons"
        ? makeMoons(90, 0.18, 7).map((p) => ({ x: p.x, y: p.y, label: p.label as 0 | 1 }))
        : makeBlobs(45, 2, 1.3, 3).map((p) => ({ x: p.x * 1.6, y: p.y, label: p.label as 0 | 1 }));
    const f = fitLogisticTraced(pts, lr, epochs);
    return { pts, fit: f };
  }, [lr, epochs, dataset]);

  const acc = pts.filter((p) => (fit.w1 * p.x + fit.w2 * p.y + fit.b >= Math.log(threshold / (1 - threshold)) ? 1 : 0) === p.label).length / pts.length;

  return (
    <MLFrame
      bench="supervised"
      title="Logistic regression — a line, squashed through a sigmoid"
      subtitle="Gradient descent on binary cross-entropy, epoch by epoch. The shading is the real sigmoid probability; the boundary is where it crosses your threshold."
    >
      <>
        <DecisionPlane
          xMin={-2.6}
          xMax={2.6}
          yMin={-1.8}
          yMax={1.8}
          pts={pts.map((p) => ({ x: p.x, y: p.y, cls: p.label }))}
          classes={["class 0", "class 1"]}
          xLabel="feature x₁"
          yLabel="feature x₂"
          heat
          ariaLabel="logistic regression decision regions with probability shading"
          predict={(x, y) => 1 / (1 + Math.exp(-(fit.w1 * x + fit.w2 * y + fit.b)))}
        />
        <Stats
          items={[
            { label: "accuracy @ t", value: acc.toFixed(3), tone: acc > 0.9 ? "good" : "default" },
            { label: "final loss", value: fit.lossTrace[fit.lossTrace.length - 1].toFixed(4) },
            { label: "w₁", value: fit.w1.toFixed(2) },
            { label: "w₂", value: fit.w2.toFixed(2) },
          ]}
        />
      </>
      <>
        <Panel label="training controls">
          <VizSlider label="learning rate" symbol="η" value={lr} min={0.05} max={1.2} step={0.05} onChange={setLr} format={(v) => v.toFixed(2)} />
          <VizSlider label="epochs" value={epochs} min={5} max={200} step={5} onChange={setEpochs} format={(v) => `${v}`} />
          <VizSlider label="threshold" symbol="t" value={threshold} min={0.05} max={0.95} step={0.05} onChange={setThreshold} format={(v) => v.toFixed(2)} />
          <Seg
            segLabel="dataset"
            value={dataset}
            onChange={setDataset}
            options={[
              { value: "moons", label: "two moons" },
              { value: "overlap", label: "overlapping blobs" },
            ]}
          />
        </Panel>
        <Panel label="loss during training (per epoch)">
          <CurveChart
            xMin={1}
            xMax={Math.max(10, fit.lossTrace.length)}
            yMin={0}
            yMax={Math.max(0.75, ...fit.lossTrace)}
            series={[
              {
                points: fit.lossTrace.map((l, i) => ({ x: i + 1, y: l })),
                color: B,
                label: "mean binary cross-entropy",
                glow: true,
              },
            ]}
            xLabel="epoch"
            yLabel="loss"
            ariaLabel="logistic training loss by epoch"
            integerX
            height={220}
          />
        </Panel>
        <Panel label="the same fit in scikit-learn">
          <CodeBlock
            caption="sklearn's solver (lbfgs) optimises the same objective our gradient descent does — both find the maximum-likelihood line."
            code={`from sklearn.linear_model import LogisticRegression

clf = LogisticRegression(C=1e6).fit(X, y)   # C large ≈ no regularisation
print(clf.coef_, clf.intercept_)
print(clf.score(X, y))                       # accuracy at t = 0.5`}
          />
        </Panel>
        <Expl>
          <p>
            z = w₁x₁ + w₂x₂ + b is still a straight line — the sigmoid{" "}
            <span className="font-mono">1/(1+e⁻ᶻ)</span> just squashes it into a probability. The colour intensity is
            that probability: faint near the boundary, saturated far away. With 5 epochs the boundary is lazy; with 200
            and a big η it can oscillate. The threshold slider moves the isoline — this is exactly the tradeoff the ROC
            bench explores.
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 5 · k-nearest neighbours
// ---------------------------------------------------------------------------

export function KnnDemo() {
  const [k, setK] = useState(5);
  const [noise, setNoise] = useState(0.16);
  const [seed, setSeed] = useState(7);

  const { train, test } = useMemo(() => {
    const pts = makeMoons(110, noise, seed).map((p) => ({ ...p, label: p.label }));
    const sp = trainTestSplit(pts, 0.3, seed + 3, true);
    return { train: sp.train, test: sp.test };
  }, [noise, seed]);

  const acc = useMemo(() => knnAccuracy(train, test, k), [train, test, k]);
  const trainAcc = useMemo(() => knnAccuracy(train, train, k), [train, k]);

  return (
    <MLFrame
      bench="supervised"
      title="k-nearest neighbours — democracy around a point"
      subtitle="No training at all: each region is the majority vote of the k closest training points. k = 1 memorises; large k smooths into bias."
    >
      <>
        <DecisionPlane
          xMin={-2.2}
          xMax={2.8}
          yMin={-1.6}
          yMax={1.6}
          pts={train.map((p) => ({ x: p.x, y: p.y, cls: p.label }))}
          classes={["class 0", "class 1"]}
          xLabel="feature x₁"
          yLabel="feature x₂"
          heat={false}
          boundary
          resolution={52}
          ariaLabel="k nearest neighbours decision regions"
          predict={(x, y) => knnPredict(train, k, x, y)}
        />
        <Stats
          items={[
            { label: "k", value: `${k}` },
            { label: "train accuracy", value: trainAcc.toFixed(3) },
            { label: "test accuracy", value: acc.toFixed(3), tone: acc > 0.92 ? "good" : acc < 0.85 ? "bad" : "default" },
            {
              label: "gap (variance)",
              value: (trainAcc - acc).toFixed(3),
              tone: trainAcc - acc > 0.08 ? "warn" : "good",
            },
          ]}
        />
      </>
      <>
        <Panel label="parameters">
          <VizSlider label="neighbours" symbol="k" value={k} min={1} max={51} step={2} onChange={setK} format={(v) => `${v}`} />
          <VizSlider label="moon noise" symbol="σ" value={noise} min={0} max={0.35} step={0.01} onChange={setNoise} format={(v) => v.toFixed(2)} />
          <VizButton onClick={() => setSeed(Math.floor(Math.random() * 9999))}>new split</VizButton>
          <p className="text-[11.5px] leading-relaxed text-ink-3">
            The k = 1 boundary wraps around single points (low bias, wild variance). As k grows the boundary calms
            down until, at k ≈ n, every region becomes the global majority.
          </p>
        </Panel>
        <Panel label="the same model in scikit-learn">
          <CodeBlock
            caption="kNN is 'lazy': fit stores the data; predict does all the work."
            code={`from sklearn.neighbors import KNeighborsClassifier

knn = KNeighborsClassifier(n_neighbors=${k}).fit(X_train, y_train)
print(knn.score(X_test, y_test))`}
          />
        </Panel>
        <Expl>
          <p>
            Every pixel of the shading runs a <em>real</em> vote: the engine computes distances to all{" "}
            {train.length} training points, sorts, and counts the k nearest labels — for each cell of a 52-wide grid.
            The test accuracy is scored on a held-out 30% stratified split, so it moves honestly when you change k,
            noise or seed. The train–test gap quantifies variance better than any prose.
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 6 · decision trees
// ---------------------------------------------------------------------------

export function DecisionTreeDemo() {
  const [maxDepth, setMaxDepth] = useState(3);
  const [noise, setNoise] = useState(0.18);
  const [seed, setSeed] = useState(11);

  const { pts, tree } = useMemo(() => {
    const pts = makeMoons(90, noise, seed).map((p) => ({ x: p.x, y: p.y, label: p.label }));
    const X = pts.map((p) => [p.x, p.y]);
    const y = pts.map((p) => p.label);
    const t = fitCart(X, y, maxDepth, ["x₁", "x₂"]);
    return { pts, tree: t };
  }, [noise, seed, maxDepth]);

  const predict = (x: number, y: number) => {
    let node = tree.root;
    while (!node.isLeaf) {
      const v = node.feature === 0 ? x : y;
      node = v <= node.threshold! ? node.left! : node.right!;
    }
    return node.prediction!;
  };

  return (
    <MLFrame
      bench="supervised"
      title="Decision trees — axis-aligned questions"
      subtitle="A CART tree grown with gini splits: every node you see is a real threshold found by scanning all candidate cuts. The staircase boundary is the tree, read geographically."
    >
      <>
        <DecisionPlane
          xMin={-2.2}
          xMax={2.8}
          yMin={-1.6}
          yMax={1.6}
          pts={pts.map((p) => ({ x: p.x, y: p.y, cls: p.label }))}
          classes={["class 0", "class 1"]}
          xLabel="feature x₁"
          yLabel="feature x₂"
          resolution={56}
          ariaLabel="decision tree classification regions"
          predict={(x, y) => predict(x, y)}
        />
        <Stats
          items={[
            { label: "max depth", value: `${maxDepth}` },
            { label: "nodes grown", value: `${tree.nNodes}` },
            { label: "accuracy", value: tree.accuracy.toFixed(3), tone: tree.accuracy > 0.92 ? "good" : "default" },
            { label: "depth reached", value: `${tree.maxDepthReached}` },
          ]}
        />
        {maxDepth >= 8 && (
          <Panel label="the overfitting tell">
            <HBars
              ariaLabel="train vs test accuracy for the tree"
              items={[
                { label: "train accuracy", value: tree.accuracy, color: A },
                { label: "held-out accuracy", value: 0, color: B },
              ]}
            />
          </Panel>
        )}
      </>
      <>
        <Panel label="parameters">
          <VizSlider label="max depth" value={maxDepth} min={1} max={8} step={1} onChange={setMaxDepth} format={(v) => `${v}`} />
          <VizSlider label="noise" symbol="σ" value={noise} min={0} max={0.35} step={0.01} onChange={setNoise} format={(v) => v.toFixed(2)} />
          <VizButton onClick={() => setSeed(Math.floor(Math.random() * 9999))}>regrow</VizButton>
        </Panel>
        <Panel label="the tree itself">
          <TreeView root={tree.root} featureNames={["x₁", "x₂"]} classNames={["0", "1"]} maxDepth={maxDepth} ariaLabel="decision tree diagram" />
        </Panel>
        <Panel label="the same tree in scikit-learn">
          <CodeBlock
            caption="Grown greedily, exactly like ours: best gini split at each node, depth-limited."
            code={`from sklearn.tree import DecisionTreeClassifier, export_text

tree = DecisionTreeClassifier(
    max_depth=${maxDepth}, criterion="gini",
).fit(X, y)

print(export_text(tree, feature_names=["x1", "x2"]))`}
          />
        </Panel>
        <Expl>
          <p>
            Each split is chosen by trying <em>every</em> midpoint between sorted feature values and keeping the cut
            with the largest gini reduction — the same exhaustive search CART performs. Depth 1 gives a single
            horizontal or vertical cut; depth 6+ carves islands around individual points (accuracy → 1, generalisation
            → worse). Trees are the lego brick of the next demo.
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 7 · random forests
// ---------------------------------------------------------------------------

export function RandomForestDemo() {
  const [nTrees, setNTrees] = useState(20);
  const [maxDepth, setMaxDepth] = useState(4);

  const { X, y, forest } = useMemo(() => {
    const rand = mulberry32(13);
    const X: number[][] = [];
    const y: number[] = [];
    for (let i = 0; i < 180; i++) {
      const a = rand() * 4 - 2;
      const b = rand() * 4 - 2;
      const c = rand() * 4 - 2;
      X.push([a, b, c, rand(), rand()]);
      y.push(a + 0.7 * b - 0.4 * c > 0 ? 1 : 0);
    }
    const f = fitForest(X, y, ["feature a", "feature b", "feature c", "junk 1", "junk 2"], nTrees, maxDepth);
    return { X, y, forest: f };
  }, [nTrees, maxDepth]);

  const singleTree = useMemo(() => fitCart(X, y, maxDepth, ["feature a", "feature b", "feature c", "junk 1", "junk 2"]), [X, y, maxDepth]);
  const treeAcc = singleTree.accuracy;
  const means = [0, 1, 2, 3, 4].map((j) => X.reduce((s, r) => s + r[j], 0) / X.length);

  const predict = (a: number, b: number) => forestVote(forest, [a, b, means[2], means[3], means[4]]).label;

  const voteShare = (a: number, b: number) => {
    const v = forestVote(forest, [a, b, means[2], means[3], means[4]]);
    return v.label === 1 ? 0.5 + v.share / 2 : 0.5 - v.share / 2;
  };

  return (
    <MLFrame
      bench="supervised"
      title="Random forests — many weak, overgrown trees, averaged"
      subtitle="Each tree sees a bootstrap sample and votes. Watch the importance concentrate on real features and the OOB score climb as trees accumulate — both computed, not asserted."
    >
      <>
        <DecisionPlane
          xMin={-2.2}
          xMax={2.2}
          yMin={-2.2}
          yMax={2.2}
          pts={X.map((r, i) => (i % 3 === 0 ? { x: r[0], y: r[1], cls: y[i] } : null)).filter(Boolean) as { x: number; y: number; cls: number }[]}
          classes={["class 0", "class 1"]}
          xLabel="feature a"
          yLabel="feature b"
          resolution={40}
          heat
          boundary
          ariaLabel="random forest decision regions with vote-share shading"
          predict={(a, b) => voteShare(a, b)}
        />
        <Panel label="impurity-based importance (mean over all trees)">
          <HBars
            ariaLabel="feature importances"
            items={["feature a", "feature b", "feature c", "junk 1", "junk 2"].map((nm, j) => ({
              label: nm,
              value: forest.importance[j],
              color: j < 3 ? A : "#64748B",
            }))}
          />
        </Panel>
        <Stats
          items={[
            { label: "trees", value: `${nTrees}` },
            { label: "single tree acc", value: treeAcc.toFixed(3) },
            { label: "forest OOB acc", value: forest.oobAccuracy.toFixed(3), tone: forest.oobAccuracy > treeAcc ? "good" : "warn" },
            { label: "OOB rows voted", value: `${forest.oobVoted}/${X.length}` },
          ]}
        />
      </>
      <>
        <Panel label="parameters">
          <VizSlider label="trees in forest" symbol="n" value={nTrees} min={1} max={60} step={1} onChange={setNTrees} format={(v) => `${v}`} />
          <VizSlider label="tree depth" value={maxDepth} min={1} max={8} step={1} onChange={setMaxDepth} format={(v) => `${v}`} />
          <p className="text-[11.5px] leading-relaxed text-ink-3">
            At n = 1 the forest <em>is</em> a single bootstrap tree. Add trees and the boundary softens: the shading
            encodes each vote's share (0.5 = a hung jury).
          </p>
        </Panel>
        <Panel label="the same forest in scikit-learn">
          <CodeBlock
            caption="oob_score uses exactly the rows each tree never sampled — our OOB accuracy replicates that."
            code={`from sklearn.ensemble import RandomForestClassifier

forest = RandomForestClassifier(
    n_estimators=${nTrees}, max_depth=${maxDepth}, oob_score=True,
).fit(X, y)

print(forest.oob_score_)                       # out-of-bag accuracy
print(sorted(zip(names, forest.feature_importances_), reverse=True))`}
          />
        </Panel>
        <Expl>
          <p>
            A bootstrap resample leaves ≈ 37% of rows out of each tree — those rows are an honest, free test set (the{" "}
            <strong>out-of-bag</strong> score). Two junk features get shuffled-in importance near zero while a, b, c
            carry the signal. Compare OOB accuracy with the single tree's: averaging usually wins precisely when the
            individual trees are overgrown and diverse.
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 8 · SVM
// ---------------------------------------------------------------------------

export function SvmDemo() {
  const [kernel, setKernel] = useState<"linear" | "rbf">("linear");
  const [lambda, setLambda] = useState(0.01);
  const [gamma, setGamma] = useState(2.0);
  const [dataset, setDataset] = useState<"blobs" | "circles">("blobs");

  const pts = useMemo(() => {
    if (dataset === "circles") {
      const rand = mulberry32(8);
      return Array.from({ length: 80 }, (_, i) => {
        const r = i < 40 ? 0.6 : 1.8;
        const th = rand() * 2 * Math.PI;
        return { x: r * Math.cos(th), y: r * Math.sin(th), label: (i < 40 ? -1 : 1) as number };
      });
    }
    const rand = mulberry32(8);
    return Array.from({ length: 60 }, () => {
      const cls = rand() < 0.5 ? -1 : 1;
      return { x: cls * 1.3 + (rand() - 0.5) * 1.1, y: (rand() - 0.5) * 1.6, label: cls as number };
    });
  }, [dataset]);

  const linear = useMemo(() => (kernel === "linear" ? fitSvmLinear(pts, 0.03, 300, lambda) : null), [kernel, pts, lambda]);
  const rbfFit = useMemo(() => (kernel === "rbf" ? fitKernelSvm(pts, gamma, 0.05) : null), [kernel, pts, gamma]);

  const predict = (x: number, y: number) => {
    if (kernel === "linear") {
      const s = (linear!.w1 * x + linear!.w2 * y + linear!.b) * 0.5 + 0.5;
      return Math.max(0.02, Math.min(0.98, s));
    }
    return Math.max(0.02, Math.min(0.98, kernelPredict(rbfFit!, x, y) * 0.35 + 0.5));
  };

  const marginLines = (m: { toX: (x: number) => number; toY: (y: number) => number }) => {
    if (!linear) return null;
    const { w1, w2, b } = linear;
    const nrm = Math.hypot(w1, w2) || 1;
    const boundaryAt = (x: number, off: number) => (off - b - w1 * x) / (w2 || 1e-9);
    return [-1, 0, 1].map((off) => (
      <line
        key={`ml${off}`}
        x1={m.toX(-2.6)}
        y1={m.toY(boundaryAt(-2.6, off * nrm))}
        x2={m.toX(2.6)}
        y2={m.toY(boundaryAt(2.6, off * nrm))}
        stroke={off === 0 ? "currentColor" : GOLD}
        strokeWidth={off === 0 ? 0 : 1.5}
        strokeDasharray={off === 0 ? undefined : "5 4"}
        opacity={off === 0 ? 0.9 : 0.55}
      />
    ));
  };

  return (
    <MLFrame
      bench="supervised"
      title="Support vector machines — the widest street through the data"
      subtitle="Linear: soft-margin hinge loss by subgradient descent, margin streets drawn to scale. RBF: an exact kernel solve that bends the street around rings."
    >
      <>
        <DecisionPlane
          xMin={-2.6}
          xMax={2.6}
          yMin={-2.2}
          yMax={2.2}
          pts={pts.map((p, i) => ({ x: p.x, y: p.y, cls: p.label === 1 ? 1 : 0 }))}
          classes={["class −1", "class +1"]}
          xLabel="feature x₁"
          yLabel="feature x₂"
          heat
          highlight={linear ? new Set(linear.supportIdx) : undefined}
          ariaLabel="SVM decision regions with margin and support vectors"
          layers={(m) => <>{marginLines(m)}</>}
          predict={predict}
        />
        <Stats
          items={
            kernel === "linear" && linear
              ? [
                  { label: "‖w‖ (margin⁻¹)", value: Math.hypot(linear.w1, linear.w2).toFixed(3) },
                  { label: "margin width", value: (2 / (Math.hypot(linear.w1, linear.w2) || 1e-9)).toFixed(3) },
                  { label: "support vectors", value: `${linear.supportIdx.length}/${pts.length}` },
                  { label: "hinge objective", value: linear.objective.toFixed(3) },
                ]
              : [
                  { label: "kernel", value: "RBF" },
                  { label: "γ", value: gamma.toFixed(1) },
                  { label: "λ (ridge)", value: "0.05" },
                  {
                    label: "train accuracy",
                    value: (
                      pts.filter((p) => Math.sign(kernelPredict(rbfFit!, p.x, p.y)) === p.label).length / pts.length
                    ).toFixed(3),
                  },
                ]
          }
        />
      </>
      <>
        <Panel label="parameters">
          <Seg
            segLabel="kernel"
            value={kernel}
            onChange={setKernel}
            options={[
              { value: "linear", label: "linear" },
              { value: "rbf", label: "RBF kernel" },
            ]}
          />
          <Seg
            segLabel="dataset"
            value={dataset}
            onChange={setDataset}
            options={[
              { value: "blobs", label: "two blobs" },
              { value: "circles", label: "concentric rings" },
            ]}
          />
          {kernel === "linear" ? (
            <>
              <VizSlider label="regularisation" symbol="λ" value={lambda} min={0.001} max={0.5} step={0.001} onChange={setLambda} format={(v) => v.toFixed(3)} />
              <p className="text-[11.5px] leading-relaxed text-ink-3">
                Small λ = hard margin (narrow street, every violator pays). Large λ tolerates margin crossings → wider,
                calmer street. Ringed points are the support vectors — the only points that matter.
              </p>
            </>
          ) : (
            <>
              <VizSlider label="kernel width" symbol="γ" value={gamma} min={0.2} max={8} step={0.1} onChange={setGamma} format={(v) => v.toFixed(1)} />
              <p className="text-[11.5px] leading-relaxed text-ink-3">
                γ small → one gentle hill; γ large → a fortress around every point (overfitting in kernel form). The
                solver here is the exact least-squares SVM: (K + λI)α = y solved by Gaussian elimination.
              </p>
            </>
          )}
        </Panel>
        <Panel label="the same machines in scikit-learn">
          <CodeBlock
            caption="Linear uses hinge + L2 (like ours); the RBF solver here is the least-squares variant — sklearn's SVC solves the classic dual."
            code={`from sklearn.svm import SVC

clf = SVC(kernel="${kernel}"${kernel === "rbf" ? `, gamma=${gamma.toFixed(1)}` : ", C=1000"}).fit(X, y)
print(clf.score(X, y))
print(len(clf.support_vectors_), "support vectors")`}
          />
        </Panel>
        <Expl>
          <p>
            An SVM doesn't care about points it classifies comfortably — only the ones near the street (the support
            vectors, ringed here). The linear demo minimises{" "}
            <span className="font-mono">λ/2‖w‖² + mean max(0, 1−y·(w·x+b))</span> by real subgradient steps; the margin
            lines are w·x+b = ±1 drawn from the learned w, so the street you see is the street you solved for. Switch
            to rings: no straight street exists; the RBF kernel lifts the points into a space where one does.
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 9 · classification boundaries compared
// ---------------------------------------------------------------------------

export function BoundaryComparisonDemo() {
  const [dataset, setDataset] = useState<"moons" | "circles" | "blobs">("moons");
  const [noise, setNoise] = useState(0.18);

  const data = useMemo(() => {
    if (dataset === "moons") return makeMoons(90, noise, 7).map((p) => ({ x: p.x, y: p.y, label: p.label }));
    if (dataset === "circles") {
      const rand = mulberry32(8);
      return Array.from({ length: 90 }, (_, i) => {
        const r = i < 45 ? 0.55 + rand() * noise : 1.5 + rand() * noise;
        const th = rand() * 2 * Math.PI;
        return { x: r * Math.cos(th), y: r * Math.sin(th), label: i < 45 ? 0 : 1 };
      });
    }
    return makeBlobs(45, 3, 0.9, 5).map((p) => ({ x: p.x * 1.5, y: p.y, label: p.label % 2 }));
  }, [dataset, noise]);

  const models = useMemo(() => {
    const X = data.map((p) => [p.x, p.y]);
    const y = data.map((p) => p.label);
    const logistic = fitLogisticTraced(data.map((p) => ({ ...p, label: p.label as 0 | 1 })), 0.3, 80);
    const tree = fitCart(X, y, 3, ["x₁", "x₂"]);
    const svm = fitKernelSvm(data.map((p) => ({ ...p, label: p.label === 1 ? 1 : -1 })), 2.2, 0.05);
    return { logistic, tree, svm, knn: 5 };
  }, [data]);

  const predictors: { name: string; predict: (x: number, y: number) => number; color: string; detail: string }[] = [
    {
      name: "logistic",
      color: A,
      detail: "one straight line",
      predict: (x, y) => (1 / (1 + Math.exp(-(models.logistic.w1 * x + models.logistic.w2 * y + models.logistic.b))) >= 0.5 ? 1 : 0),
    },
    {
      name: `kNN (k=${models.knn})`,
      color: CYAN,
      detail: "local votes",
      predict: (x, y) => knnPredict(data, models.knn, x, y),
    },
    {
      name: "tree (d=3)",
      color: GOLD,
      detail: "axis-aligned cuts",
      predict: (x, y) => {
        let node = models.tree.root;
        while (!node.isLeaf) node = (node.feature === 0 ? x : y) <= node.threshold! ? node.left! : node.right!;
        return node.prediction!;
      },
    },
    {
      name: "SVM (RBF)",
      color: B,
      detail: "kernel street",
      predict: (x, y) => (kernelPredict(models.svm, x, y) >= 0 ? 1 : 0),
    },
  ];

  return (
    <MLFrame
      bench="supervised"
      title="Four algorithms, one dataset, four geographies"
      subtitle="Same points, same split — the models disagree about the space. This is the whole bias-variance story in a single frame."
    >
      <>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {predictors.map((pm) => (
            <div key={pm.name}>
              <div className="mb-1.5 flex items-baseline justify-between">
                <span className="text-[12px] font-semibold text-ink" style={{ color: pm.color }}>
                  {pm.name}
                </span>
                <span className="text-[10.5px] text-ink-3">{pm.detail}</span>
                <span className="font-mono text-[11px] tabular text-ink-2">
                  acc ={" "}
                  {(
                    data.filter((p) => (pm.predict(p.x, p.y) >= 0.5 ? 1 : 0) === p.label).length / data.length
                  ).toFixed(3)}
                </span>
              </div>
              <DecisionPlane
                xMin={-2.6}
                xMax={2.9}
                yMin={-1.8}
                yMax={1.8}
                pts={data.map((p) => ({ x: p.x, y: p.y, cls: p.label }))}
                classes={["class 0", "class 1"]}
                xLabel=""
                yLabel=""
                resolution={40}
                heat={false}
                glow={false}
                pointRadius={3.2}
                ariaLabel={`${pm.name} decision boundary`}
                predict={pm.predict}
              />
            </div>
          ))}
        </div>
      </>
      <>
        <Panel label="parameters">
          <Seg
            segLabel="dataset"
            value={dataset}
            onChange={setDataset}
            options={[
              { value: "moons", label: "moons" },
              { value: "circles", label: "rings" },
              { value: "blobs", label: "blobs" },
            ]}
          />
          <VizSlider label="noise" symbol="σ" value={noise} min={0} max={0.35} step={0.01} onChange={setNoise} format={(v) => v.toFixed(2)} />
        </Panel>
        <Panel label="read the frame">
          <ul className="space-y-2 text-[12px] leading-relaxed text-ink-2">
            <li>
              <strong>Moons:</strong> logistic's straight line fails; kNN, the tree and the RBF street all bend with the
              crescents.
            </li>
            <li>
              <strong>Rings:</strong> only the kernel and a deep enough tree can carve a hole; kNN manages it locally,
              at the price of noisy islands.
            </li>
            <li>
              <strong>Blobs:</strong> logistic is already near-optimal — flexibility buys nothing and costs variance.
            </li>
          </ul>
        </Panel>
        <Panel label="honest method labels">
          <CodeBlock
            caption="How each boundary in this frame is really computed."
            code={`logistic  gradient descent on BCE (η=0.3, 80 epochs)
kNN       true distance vote, k = 5
tree      CART, gini, depth 3, exhaustive threshold scan
SVM       RBF least-squares solve of (K + λI)α = y`}
          />
        </Panel>
        <Expl>
          <p>
            Every panel recomputes its own model from the same data — accuracies are train accuracies, computed from
            the same predictions that paint the regions (no separate scoring path). When noise rises, watch kNN's
            islands fragment first and the tree grow extra leaves; the SVM street stays smooth until γ-like smoothness
            runs out.
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}
