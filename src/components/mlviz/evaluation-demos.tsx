"use client";

/**
 * mlviz/evaluation-demos.tsx — the Evaluation bench.
 *
 * Ten demonstrations, every number from a genuinely fitted model:
 *   confusion · the accuracy paradox · precision/recall · F1 · ROC · AUC ·
 *   learning curves · validation curves · residual plots · feature importance
 */

import { useMemo, useState } from "react";
import { VizSlider, Seg, VizButton, ToggleChip, Plane } from "@/components/viz/core";
import { MLFrame, Panel, Stats, Expl, DecisionPlane, CurveChart, HBars, ConfusionGrid, CodeBlock, CLASS_COLORS } from "./shared";
import {
  fitScores,
  scoreAll,
  overlappingClasses,
  confusionAt,
  metricsOf,
  rocCurve,
  aucMannWhitney,
  prCurve,
  residualFit,
  permutationImportance,
} from "@/lib/mlviz/evaluate";
import { mulberry32 } from "@/lib/mlviz/supervised";
import { learningCurveOLS, validationCurveKnn, makeMoons, trainTestSplit, knnAccuracy, fitCart } from "@/lib/libviz/skengine";

const A = "#4A4CC2";
const B = "#C2415B";
const CYAN = "#0E8FA8";
const GOLD = "#A16207";
const GREEN = "#0F766E";

// ---------------------------------------------------------------------------
// shared: the fitted model + scored points, rebuilt when the data changes
// ---------------------------------------------------------------------------

function useScored(separation: number, nPos: number, nNeg: number, seed: number) {
  return useMemo(() => {
    const raw = buildImbalanced(separation, nPos, nNeg, seed);
    const model = fitScores(raw);
    return { raw, model, scored: scoreAll(raw, model) };
  }, [separation, nPos, nNeg, seed]);
}

function buildImbalanced(sep: number, nPos: number, nNeg: number, seed: number) {
  const rand = mulberry32(seed);
  const gauss = () => {
    const u1 = Math.max(1e-9, rand());
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * rand());
  };
  const pts: { x: number; y: number; label: 0 | 1 }[] = [];
  for (let i = 0; i < nNeg; i++) pts.push({ x: gauss() - sep / 2, y: gauss() * 0.8, label: 0 });
  for (let i = 0; i < nPos; i++) pts.push({ x: gauss() + sep / 2, y: gauss() * 0.8, label: 1 });
  return pts;
}

// ---------------------------------------------------------------------------
// 1 · confusion matrix
// ---------------------------------------------------------------------------

export function ConfusionDemo() {
  const [threshold, setThreshold] = useState(0.5);
  const [separation, setSeparation] = useState(1.6);
  const { raw, model, scored } = useScored(separation, 60, 60, 9);

  const cm = confusionAt(scored, threshold);
  const m = metricsOf(cm);

  return (
    <MLFrame
      bench="evaluation"
      title="The confusion matrix — four cells, every story"
      subtitle="A real logistic model on overlapping classes. The threshold slides; every cell, and every rate derived from it, recomputes."
    >
      <>
        <DecisionPlane
          xMin={-4}
          xMax={4}
          yMin={-3}
          yMax={3}
          pts={raw.map((p, i) => ({
            x: p.x,
            y: p.y,
            cls: (scored[i].score >= threshold ? 1 : 0) * 2 + p.label, // 0 TN,1 FP,2 FN,3 TP
          }))}
          classes={["true −", "false +", "missed +", "true +"]}
          xLabel="feature x₁"
          yLabel="feature x₂"
          boundary
          resolution={40}
          ariaLabel="classified points coloured by confusion cell"
          predict={(x, y) => (1 / (1 + Math.exp(-(model.w1 * x + model.w2 * y + model.b))) >= 0.5 ? 1 : 0)}
        />
        <ConfusionGrid tp={cm.tp} fp={cm.fp} fn={cm.fn} tn={cm.tn} classLabels={["negative", "positive"]} caption="green = correct, red = error. Percentages are of all points." />
        <Stats
          items={[
            { label: "threshold", value: threshold.toFixed(2) },
            { label: "accuracy", value: m.accuracy.toFixed(3) },
            { label: "precision", value: m.precision.toFixed(3) },
            { label: "recall", value: m.recall.toFixed(3) },
          ]}
        />
      </>
      <>
        <Panel label="parameters">
          <VizSlider label="threshold" symbol="t" value={threshold} min={0.02} max={0.98} step={0.02} onChange={setThreshold} format={(v) => v.toFixed(2)} />
          <VizSlider label="class separation" value={separation} min={0.4} max={3.5} step={0.1} onChange={setSeparation} format={(v) => v.toFixed(1)} />
        </Panel>
        <Panel label="the same matrix in scikit-learn">
          <CodeBlock
            caption="Every downstream metric in this bench is arithmetic on these four numbers."
            code={`from sklearn.metrics import confusion_matrix

cm = confusion_matrix(y_true, y_pred)  # [[TN FP], [FN TP]]
print(cm)`}
          />
        </Panel>
        <Expl>
          <p>
            The points are coloured by <em>outcome</em>, not by class: each point sits in one of the four cells you see
            in the matrix. Slide the threshold right: the boundary line moves, false positives drain into true
            negatives, and recall falls. The four cells always sum to n — when one grows, another must shrink. Every
            metric in this bench is only arithmetic on these four integers.
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 2 · accuracy + the imbalance paradox
// ---------------------------------------------------------------------------

export function AccuracyDemo() {
  const [nPos, setNPos] = useState(60);
  const [nNeg, setNNeg] = useState(600);
  const { scored, raw } = useScored(1.3, nPos, nNeg, 12);

  const cm = confusionAt(scored, 0.5);
  const m = metricsOf(cm);
  const majorityAcc = Math.max(nPos, nNeg) / (nPos + nNeg);

  return (
    <MLFrame
      bench="evaluation"
      title="Accuracy — and the paradox that eats it"
      subtitle="A real model on deliberately imbalanced classes. Watch '90% accurate' lose a fight with a coin that always predicts the majority."
    >
      <>
        <Panel label="the three accuracies">
          <HBars
            ariaLabel="model accuracy versus majority baseline"
            items={[
              { label: "model accuracy", value: m.accuracy, color: A },
              { label: "always-predict-majority", value: majorityAcc, color: B },
              { label: "recall on positives", value: m.recall, color: GOLD },
            ]}
            max={1}
          />
          <p className="text-[11px] leading-relaxed text-ink-3">
            The model must actually beat the red bar to be worth anything — on imbalanced data that bar is high
            without any learning at all.
          </p>
        </Panel>
        <ConfusionGrid tp={cm.tp} fp={cm.fp} fn={cm.fn} tn={cm.tn} classLabels={["negative", "positive"]} />
        <Stats
          items={[
            { label: "class ratio (−:+)", value: `${nNeg}:${nPos}` },
            { label: "model accuracy", value: m.accuracy.toFixed(3), tone: m.accuracy > majorityAcc ? "good" : "bad" },
            { label: "majority baseline", value: majorityAcc.toFixed(3) },
            { label: "recall (the point of the model)", value: m.recall.toFixed(3), tone: m.recall < 0.5 ? "bad" : "default" },
          ]}
        />
      </>
      <>
        <Panel label="parameters — imbalance">
          <VizSlider label="positives" value={nPos} min={10} max={200} step={10} onChange={setNPos} format={(v) => `${v}`} />
          <VizSlider label="negatives" value={nNeg} min={10} max={900} step={10} onChange={setNNeg} format={(v) => `${v}`} />
          <p className="text-[11.5px] leading-relaxed text-ink-3">
            Set 20 positives against 900 negatives: the model's accuracy stays near 98% while recall — the thing you
            actually built the model for — collapses. Accuracy is a class-balance artefact; always read it against the
            majority baseline.
          </p>
        </Panel>
        <Panel label="what to report instead">
          <CodeBlock
            caption="Balanced accuracy averages recall over classes — immune to imbalance games."
            code={`from sklearn.metrics import balanced_accuracy_score

print(accuracy_score(y_true, y_pred))            # the vanity number
print(balanced_accuracy_score(y_true, y_pred))   # (recall⁻ + recall⁺) / 2`}
          />
        </Panel>
        <Expl>
          <p>
            Fraud, churn, disease screening — all are 1:50 or 1:1000 problems where a do-nothing rule is already
            "95% accurate". The model here is genuinely fitted (logistic regression on the real features); its
            accuracy moves honestly as you slide the imbalance. The teaching point is the <em>comparison</em>: a model
            earns its keep only above the red bar, and the recall chip tells you what it actually caught.
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 3 · precision & recall
// ---------------------------------------------------------------------------

export function PrecisionRecallDemo() {
  const [threshold, setThreshold] = useState(0.5);
  const [separation, setSeparation] = useState(1.4);
  const { raw, scored } = useScored(separation, 60, 60, 9);

  const thresholds = useMemo(() => Array.from({ length: 60 }, (_, i) => 0.005 + i * (0.985 / 59)), []);
  const pr = useMemo(() => prCurve(scored, thresholds), [scored, thresholds]);
  const cm = confusionAt(scored, threshold);
  const m = metricsOf(cm);

  return (
    <MLFrame
      bench="evaluation"
      title="Precision and recall — the seesaw"
      subtitle="One model, every threshold. The curve is the whole tradeoff; the marker is where you currently sit on it."
    >
      <>
        <CurveChart
          xMin={0}
          xMax={1}
          yMin={0}
          yMax={1.02}
          series={[
            { points: pr.map((p) => ({ x: p.recall, y: p.precision })), color: A, label: "precision vs recall", glow: true },
          ]}
          xLabel="recall"
          yLabel="precision"
          ariaLabel="precision recall curve with current threshold marker"
          markers={[{ x: m.recall, label: `you are here (t=${threshold.toFixed(2)})`, color: B }]}
          height={340}
        />
        <Stats
          items={[
            { label: "threshold", value: threshold.toFixed(2) },
            { label: "precision", value: m.precision.toFixed(3) },
            { label: "recall", value: m.recall.toFixed(3) },
            { label: "FP / FN", value: `${cm.fp} / ${cm.fn}` },
          ]}
        />
        <Panel label="the two error types, live">
          <ConfusionGrid tp={cm.tp} fp={cm.fp} fn={cm.fn} tn={cm.tn} classLabels={["negative", "positive"]} />
        </Panel>
      </>
      <>
        <Panel label="parameters">
          <VizSlider label="threshold" symbol="t" value={threshold} min={0.02} max={0.98} step={0.02} onChange={setThreshold} format={(v) => v.toFixed(2)} />
          <VizSlider label="class separation" value={separation} min={0.4} max={3} step={0.1} onChange={setSeparation} format={(v) => v.toFixed(1)} />
          <p className="text-[11.5px] leading-relaxed text-ink-3">
            Slide t left: recall → 1 (catch everything, smear precision). Slide right: precision climbs while positives
            slip away. The curve shape is set by the model's ranking quality — pull the classes apart and it bows
            toward the top-right corner.
          </p>
        </Panel>
        <Panel label="reading the axes">
          <ul className="space-y-2 text-[12px] leading-relaxed text-ink-2">
            <li><strong>Precision</strong> — of the alarms we raised, how many were real? (costs: FP)</li>
            <li><strong>Recall</strong> — of the real cases, how many did we catch? (costs: FN)</li>
            <li>Spam filter: precision dear. Cancer screen: recall dear. There is no "both" — only a point on this curve.</li>
          </ul>
        </Panel>
        <Panel label="the same curve in scikit-learn">
          <CodeBlock
            code={`from sklearn.metrics import precision_recall_curve

prec, rec, ts = precision_recall_curve(y_true, scores)
# the same sweep ours draws: every threshold, both rates`}
          />
        </Panel>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 4 · F1
// ---------------------------------------------------------------------------

export function F1Demo() {
  const [threshold, setThreshold] = useState(0.5);
  const { scored } = useScored(1.4, 60, 60, 9);

  const thresholds = useMemo(() => Array.from({ length: 60 }, (_, i) => 0.005 + i * (0.985 / 59)), []);
  const sweep = useMemo(() => {
    return thresholds.map((t) => {
      const mm = metricsOf(confusionAt(scored, t));
      return { t, ...mm };
    });
  }, [scored, thresholds]);
  const best = sweep.reduce((a, b) => (b.f1 > a.f1 ? b : a));
  const cm = confusionAt(scored, threshold);
  const m = metricsOf(cm);

  return (
    <MLFrame
      bench="evaluation"
      title="F1 — the harmonic mean that refuses to be fooled"
      subtitle="A model with 0.99 precision and 0.02 recall averages 0.505 but scores F1 = 0.04. Slide the threshold and feel the difference between the two averages."
    >
      <>
        <CurveChart
          xMin={0}
          xMax={1}
          yMin={0}
          yMax={1.02}
          series={[
            { points: sweep.map((s) => ({ x: s.precision, y: s.recall })), color: CYAN, label: "recall", dashed: true },
            { points: sweep.map((s) => ({ x: s.precision, y: s.f1 })), color: A, label: "F1 (harmonic)", glow: true },
            { points: sweep.map((s) => ({ x: s.precision, y: (s.precision + s.recall) / 2 })), color: "#64748B", label: "arithmetic mean (for contrast)", dashed: true },
          ]}
          xLabel="precision"
          yLabel="score"
          ariaLabel="F1 versus arithmetic mean across thresholds"
          markers={[{ x: m.precision, label: `t = ${threshold.toFixed(2)}`, color: B }, { x: best.precision, label: `best F1 = ${best.f1.toFixed(3)}`, color: GREEN }]}
          height={340}
        />
        <Stats
          items={[
            { label: "precision", value: m.precision.toFixed(3) },
            { label: "recall", value: m.recall.toFixed(3) },
            { label: "arithmetic mean", value: ((m.precision + m.recall) / 2).toFixed(3) },
            { label: "F1", value: m.f1.toFixed(3), tone: m.f1 > 0.8 ? "good" : "default" },
          ]}
        />
        <Panel label="the formula, with your numbers">
          <p className="font-mono text-[12px] leading-relaxed text-ink-2">
            F1 = 2 · ({m.precision.toFixed(3)} × {m.recall.toFixed(3)}) / ({m.precision.toFixed(3)} +{" "}
            {m.recall.toFixed(3)}) = <strong className="text-ink">{m.f1.toFixed(4)}</strong>
          </p>
          <p className="text-[11.5px] leading-relaxed text-ink-3">
            The harmonic mean is dominated by the <em>smaller</em> term — drag one slider to zero and F1 follows it
            there, while the arithmetic mean stays comfortable at 0.5. That discomfort is the feature.
          </p>
        </Panel>
      </>
      <>
        <Panel label="parameters">
          <VizSlider label="threshold" symbol="t" value={threshold} min={0.02} max={0.98} step={0.02} onChange={setThreshold} format={(v) => v.toFixed(2)} />
        </Panel>
        <Panel label="the same score in scikit-learn">
          <CodeBlock
            code={`from sklearn.metrics import f1_score

# the "Fβ" family lets you weight recall β× as dear:
# fbeta_score(y, pred, beta=2)  → recall-heavy
print(f1_score(y_true, y_pred))`}
          />
        </Panel>
        <Expl>
          <p>
            The dashed grey curve is the arithmetic mean — visibly more forgiving. F1 (solid) hugs the lower of the two
            rates everywhere. The green marker is the best achievable F1 for this model, found by sweeping all 60
            thresholds — a real grid search, and the honest answer to "what threshold should I deploy?" when both error
            types cost the same. When they don't, you want the Fβ family or an explicit cost curve, not a magic number.
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 5 · ROC
// ---------------------------------------------------------------------------

export function RocDemo() {
  const [threshold, setThreshold] = useState(0.5);
  const [separation, setSeparation] = useState(1.5);
  const { raw, scored } = useScored(separation, 60, 60, 9);

  const thresholds = useMemo(() => Array.from({ length: 60 }, (_, i) => 0.005 + i * (0.985 / 59)), []);
  const { pts: roc, auc } = useMemo(() => rocCurve(scored, thresholds), [scored, thresholds]);
  const cm = confusionAt(scored, threshold);
  const m = metricsOf(cm);
  const fpr = cm.fp / Math.max(1, cm.fp + cm.tn);
  const tpr = cm.tp / Math.max(1, cm.tp + cm.fn);

  return (
    <MLFrame
      bench="evaluation"
      title="The ROC curve — every threshold, one line"
      subtitle="True-positive rate against false-positive rate as the threshold sweeps 0 → 1. The marker rides the curve; the diagonal is the coin-flip floor."
    >
      <>
        <CurveChart
          xMin={-0.02}
          xMax={1.02}
          yMin={0}
          yMax={1.02}
          series={[
            { points: roc.map((p) => ({ x: p.fpr, y: p.tpr })), color: A, label: "ROC (this model)", glow: true },
            { points: [{ x: 0, y: 0 }, { x: 1, y: 1 }], color: "#64748B", label: "random classifier", dashed: true },
          ]}
          xLabel="false-positive rate"
          yLabel="true-positive rate"
          ariaLabel="ROC curve with current threshold marker"
          markers={[{ x: fpr, label: `t = ${threshold.toFixed(2)} · TPR ${tpr.toFixed(2)}`, color: B }]}
          bands={[{ points: roc.map((p) => ({ x: p.fpr, y: p.tpr })), baseline: 0, color: A }]}
          height={360}
        />
        <Stats
          items={[
            { label: "threshold", value: threshold.toFixed(2) },
            { label: "TPR (recall)", value: tpr.toFixed(3) },
            { label: "FPR", value: fpr.toFixed(3) },
            { label: "specificity", value: m.specificity.toFixed(3) },
          ]}
        />
        <ConfusionGrid tp={cm.tp} fp={cm.fp} fn={cm.fn} tn={cm.tn} classLabels={["negative", "positive"]} />
      </>
      <>
        <Panel label="parameters">
          <VizSlider label="threshold" symbol="t" value={threshold} min={0.02} max={0.98} step={0.02} onChange={setThreshold} format={(v) => v.toFixed(2)} />
          <VizSlider label="class separation" value={separation} min={0.3} max={3.5} step={0.1} onChange={setSeparation} format={(v) => v.toFixed(1)} />
          <p className="text-[11.5px] leading-relaxed text-ink-3">
            Each threshold is a point on the curve; the curve itself is the model's ranking quality, independent of
            any threshold. Shrink separation toward 0 and the curve melts onto the diagonal.
          </p>
        </Panel>
        <Panel label="the same curve in scikit-learn">
          <CodeBlock
            code={`from sklearn.metrics import roc_curve

fpr, tpr, ts = roc_curve(y_true, scores)
# each ts is one point; ours sweeps 60 of them`}
          />
        </Panel>
        <Expl>
          <p>
            The ROC answers a threshold-free question: <em>how well does the model rank positives above negatives?</em>{" "}
            Every point on the curve is one deployment choice — the marker shows yours, with the confusion matrix it
            implies below. ROC is immune to class balance in a way accuracy never is; its blind spot (invisible in
            this balanced view) appears in the AUC demo next door on imbalanced data.
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 6 · AUC
// ---------------------------------------------------------------------------

export function AucDemo() {
  const [separation, setSeparation] = useState(1.4);
  const { scored, raw } = useScored(separation, 60, 60, 9);
  const [nNeg, setNNeg] = useState(60);
  const imbalanced = useMemo(() => scoreAll(buildImbalanced(1.2, 30, nNeg, 31), fitScores(buildImbalanced(1.2, 30, nNeg, 31))), [nNeg]);

  const thresholds = useMemo(() => Array.from({ length: 60 }, (_, i) => 0.005 + i * (0.985 / 59)), []);
  const { pts: roc, auc } = useMemo(() => rocCurve(scored, thresholds), [scored, thresholds]);
  const mw = aucMannWhitney(scored);
  const imbalancedAuc = useMemo(() => aucMannWhitney(imbalanced), [imbalanced]);

  return (
    <MLFrame
      bench="evaluation"
      title="AUC — the area under the honesty"
      subtitle="Area under the ROC, shaded. The cross-check: the same number computed by the Mann–Whitney rank statistic — a completely different route to one value."
    >
      <>
        <CurveChart
          xMin={-0.02}
          xMax={1.02}
          yMin={0}
          yMax={1.02}
          series={[
            { points: roc.map((p) => ({ x: p.fpr, y: p.tpr })), color: A, label: "ROC", glow: true },
            { points: [{ x: 0, y: 0 }, { x: 1, y: 1 }], color: "#64748B", label: "chance", dashed: true },
          ]}
          xLabel="false-positive rate"
          yLabel="true-positive rate"
          ariaLabel="ROC with shaded AUC"
          bands={[{ points: roc.map((p) => ({ x: p.fpr, y: p.tpr })), baseline: 0, color: A }]}
          height={340}
        />
        <Stats
          items={[
            { label: "AUC (trapezoid)", value: auc.toFixed(4), tone: "accent" },
            { label: "AUC (Mann–Whitney U)", value: mw.toFixed(4), tone: "accent" },
            { label: "class separation", value: separation.toFixed(1) },
            { label: "imbalanced twin AUC", value: imbalancedAuc.toFixed(4) },
          ]}
        />
        <Panel label="what the number means, concretely">
          <p className="text-[12.5px] leading-relaxed text-ink-2">
            AUC = the probability that a randomly chosen positive outranks a randomly chosen negative. With{" "}
            {auc.toFixed(3)}: draw one point of each class at random and the model scores the positive higher{" "}
            {(100 * auc).toFixed(1)}% of the time. The Mann–Whitney count below proves it —{" "}
            <span className="font-mono">U / (n₊·n₋)</span> over every one of the{" "}
            {(raw.filter((p) => p.label === 1).length * raw.filter((p) => p.label === 0).length).toLocaleString()}{" "}
            pairs.
          </p>
        </Panel>
      </>
      <>
        <Panel label="parameters">
          <VizSlider label="class separation" value={separation} min={0.3} max={3.5} step={0.1} onChange={setSeparation} format={(v) => v.toFixed(1)} />
          <VizSlider label="negatives in imbalanced twin" value={nNeg} min={30} max={900} step={30} onChange={setNNeg} format={(v) => `${v}`} />
        </Panel>
        <Panel label="the same measure in scikit-learn">
          <CodeBlock
            caption="roc_auc_score is exactly the Mann–Whitney statistic on the ranking."
            code={`from sklearn.metrics import roc_auc_score

auc = roc_auc_score(y_true, scores)   # rank-based, threshold-free`}
          />
        </Panel>
        <Expl>
          <p>
            Two roads, one destination: the shaded trapezoids integrate the curve; Mann–Whitney counts every
            positive–negative pair and divides. They agree to four decimals here — that agreement is the check that
            the geometry is right. Push separation to 3+ and AUC → 1 (perfect separation); to 0.3 and it sinks below
            0.5 (the model ranks backwards — flip the sign and it's a great model). The imbalanced twin holds AUC
            steady while negative count balloons: AUC is balance-proof, which is both its strength and its trap —
            0.85 AUC on a 1:1000 problem can still be useless at any deployable threshold.
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 7 · learning curves
// ---------------------------------------------------------------------------

export function LearningCurveDemo() {
  const [noise, setNoise] = useState(8);
  const [seed, setSeed] = useState(4);

  const curve = useMemo(() => learningCurveOLS(140, noise, [10, 20, 35, 55, 80, 110, 140], [seed, seed + 1, seed + 2]), [noise, seed]);

  return (
    <MLFrame
      bench="evaluation"
      title="Learning curves — diagnosis by data size"
      subtitle="OLS refit at every training size, each point the mean over three seeds, scored on a held-out set. Converging high R² with no gap is the signature of a high-bias model."
    >
      <>
        <CurveChart
          xMin={5}
          xMax={145}
          yMin={Math.min(0.4, ...curve.map((c) => c.valMean - c.valStd))}
          yMax={1.02}
          series={[
            { points: curve.map((c) => ({ x: c.size, y: c.trainMean })), color: A, label: "training R²", glow: true },
            { points: curve.map((c) => ({ x: c.size, y: c.valMean })), color: B, label: "validation R² (mean of 3 seeds)", dashed: true },
          ]}
          xLabel="training set size (n)"
          yLabel="R²"
          ariaLabel="learning curves: train and validation R² by sample size"
          height={340}
        />
        <Stats
          items={[
            { label: "noise σ", value: `${noise}` },
            { label: "train R² @ n=140", value: curve[curve.length - 1].trainMean.toFixed(3) },
            { label: "val R² @ n=140", value: curve[curve.length - 1].valMean.toFixed(3) },
            { label: "val R² spread (±std)", value: curve[curve.length - 1].valStd.toFixed(3) },
          ]}
        />
        <Panel label="reading the shape">
          <ul className="space-y-2 text-[12px] leading-relaxed text-ink-2">
            <li><strong>Both curves high, close together</strong> → bias: more data won't help; get a richer model.</li>
            <li><strong>Large gap, validation still climbing</strong> → variance: more data (or regularisation) is exactly the cure.</li>
            <li><strong>Both low and converged</strong> → done; stop collecting data.</li>
          </ul>
        </Panel>
      </>
      <>
        <Panel label="parameters">
          <VizSlider label="irreducible noise" symbol="σ" value={noise} min={0} max={20} step={1} onChange={setNoise} format={(v) => `${v}`} />
          <VizButton onClick={() => setSeed(Math.floor(Math.random() * 999))}>redraw sample</VizButton>
          <p className="text-[11.5px] leading-relaxed text-ink-3">
            Each point averages three seeds — the ±std readout at n=140 is the honest size of sampling noise at that
            width. Set noise to 0: both curves pin to R² = 1 at every size (a line fits a line exactly).
          </p>
        </Panel>
        <Panel label="the same curves in scikit-learn">
          <CodeBlock
            code={`from sklearn.model_selection import learning_curve

sizes, train, val = learning_curve(
    LinearRegression(), X, y, train_sizes=[10, 20, 35, 55, 80, 110, 140],
    cv=5, scoring="r2",
)  # each val point averages 5 folds — smoother than our 3 seeds`}
          />
        </Panel>
        <Expl>
          <p>
            A straight line on linearly-generated data is the right model, so train and validation R² rise together and
            stay close — the <em>absence</em> of a gap is the diagnosis: residual error is noise, and buying more rows
            buys almost nothing after n ≈ 80. The ±std chips show how much a single seed's curve would wobble — the
            reason real learning curves average folds. (The demo where this shape turns dangerous is the validation
            bench's polynomial overfitting view.)
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 8 · validation curves
// ---------------------------------------------------------------------------

export function ValidationCurveDemo() {
  const [noise, setNoise] = useState(0.2);
  const [seed, setSeed] = useState(7);

  const { train, test } = useMemo(() => {
    const pts = makeMoons(130, noise, seed).map((p) => ({ ...p }));
    const sp = trainTestSplit(pts, 0.3, seed + 5, true);
    return { train: sp.train, test: sp.test };
  }, [noise, seed]);

  const ks = useMemo(() => Array.from({ length: 26 }, (_, i) => 1 + i * 2), []);
  const curve = useMemo(() => ks.map((k) => ({ k, train: knnAccuracy(train, train, k), test: knnAccuracy(train, test, k) })), [train, test, ks]);
  const best = curve.reduce((a, b) => (b.test > a.test ? b : a));

  return (
    <MLFrame
      bench="evaluation"
      title="Validation curves — tuning k honestly"
      subtitle="For every k: training accuracy and held-out accuracy, both computed by the same real kNN. The peak of the red curve is the k you would deploy."
    >
      <>
        <CurveChart
          xMin={1}
          xMax={ks[ks.length - 1]}
          yMin={0.5}
          yMax={1.02}
          series={[
            { points: curve.map((c) => ({ x: c.k, y: c.train })), color: A, label: "training accuracy", glow: true },
            { points: curve.map((c) => ({ x: c.k, y: c.test })), color: B, label: "held-out accuracy", dashed: true },
          ]}
          xLabel="k (neighbours)"
          yLabel="accuracy"
          ariaLabel="validation curve over k"
          markers={[{ x: best.k, label: `best k = ${best.k} (${best.test.toFixed(3)})`, color: GREEN }]}
          integerX
          height={340}
        />
        <Stats
          items={[
            { label: "best k", value: `${best.k}` },
            { label: "accuracy at best k", value: best.test.toFixed(3), tone: "good" },
            { label: "acc at k=1 (gap)", value: `${curve[0].test.toFixed(3)} (+${(curve[0].train - curve[0].test).toFixed(3)})`, tone: "bad" },
            { label: "acc at k=51", value: curve[curve.length - 1].test.toFixed(3), tone: "warn" },
          ]}
        />
      </>
      <>
        <Panel label="parameters">
          <VizSlider label="moon noise" symbol="σ" value={noise} min={0} max={0.35} step={0.01} onChange={setNoise} format={(v) => v.toFixed(2)} />
          <VizButton onClick={() => setSeed(Math.floor(Math.random() * 9999))}>new split</VizButton>
        </Panel>
        <Panel label="the same sweep in scikit-learn">
          <CodeBlock
            code={`from sklearn.model_selection import ValidationCurveDisplay

ValidationCurveDisplay.from_estimator(
    KNeighborsClassifier(), X, y,
    param_name="n_neighbors",
    param_range=range(1, 52, 2),
)  # with cv=5 each point averages 5 folds`}
          />
        </Panel>
        <Expl>
          <p>
            k = 1: training accuracy is exactly 1 (every point is its own nearest neighbour) while held-out accuracy
            sags — the textbook overfitting gap, drawn by the same vote that paints the boundary. As k grows the two
            curves converge and fall together into underfitting. The green marker is the argmax over the honest sweep.
            One caveat this demo makes visible: the held-out set here is a <em>single</em> split, so the peak jitters
            with the seed — press "new split" and watch it move a notch or two. That jitter is precisely why real
            tuning uses k-fold cross-validation: averaging over 5 splits damps the sampling noise.
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 9 · residual plots
// ---------------------------------------------------------------------------

export function ResidualDemo() {
  const [pattern, setPattern] = useState<"linear" | "curved" | "hetero" | "outlier">("curved");
  const [seed, setSeed] = useState(15);

  const { pts, fit } = useMemo(() => {
    const rand = mulberry32(seed);
    const x = Array.from({ length: 48 }, () => rand() * 9);
    let y: number[];
    if (pattern === "linear") y = x.map((v) => 1.8 * v + 2 + (rand() - 0.5) * 2);
    else if (pattern === "curved") y = x.map((v) => 0.12 * v ** 2 + 1.8 * v + 1 + (rand() - 0.5) * 1.5);
    else if (pattern === "hetero") y = x.map((v) => 1.8 * v + 2 + (rand() - 0.5) * (0.3 + 0.9 * v));
    else {
      y = x.map((v) => 1.8 * v + 2 + (rand() - 0.5) * 1.6);
      y[7] += 14;
      y[33] -= 11;
    }
    const f = residualFit(x, y);
    return { pts: x.map((v, i) => ({ x: v, y: y[i] })), fit: f };
  }, [pattern, seed]);

  return (
    <MLFrame
      bench="evaluation"
      title="Residual plots — the regression's confession"
      subtitle="What the fit leaves behind, plotted against what it predicted. Structure in this plot is the model telling you it is wrong, and how."
    >
      <>
        <Plane xMin={Math.min(...fit.fitted) - 1} xMax={Math.max(...fit.fitted) + 1} yMin={Math.min(...fit.resid) - 1} yMax={Math.max(...fit.resid) + 1} xLabel="fitted value ŷ" yLabel="residual (y − ŷ)" ariaLabel="residuals versus fitted values">
          {(m) => (
            <>
              <line x1={m.toX(m.xMin)} y1={m.toY(0)} x2={m.toX(m.xMax)} y2={m.toY(0)} stroke="currentColor" strokeWidth={1.1} strokeDasharray="5 4" opacity={0.5} />
              <line x1={m.toX(m.xMin)} y1={m.toY(fit.residMean + 2 * fit.residSd)} x2={m.toX(m.xMax)} y2={m.toY(fit.residMean + 2 * fit.residSd)} stroke={B} strokeWidth={0.9} opacity={0.4} />
              <line x1={m.toX(m.xMin)} y1={m.toY(fit.residMean - 2 * fit.residSd)} x2={m.toX(m.xMax)} y2={m.toY(fit.residMean - 2 * fit.residSd)} stroke={B} strokeWidth={0.9} opacity={0.4} />
              {fit.resid.map((r, i) => (
                <circle
                  key={i}
                  cx={m.toX(fit.fitted[i])}
                  cy={m.toY(r)}
                  r={Math.abs(r) > 2.2 * fit.residSd ? 5.4 : 3.8}
                  fill={Math.abs(r) > 2.2 * fit.residSd ? B : A}
                  opacity={0.8}
                />
              ))}
            </>
          )}
        </Plane>
        <Stats
          items={[
            { label: "pattern", value: pattern },
            { label: "R² of the (wrong?) line", value: fit.r2.toFixed(3) },
            { label: "residual mean", value: fit.residMean.toFixed(4) },
            { label: "|resid| > 2σ", value: `${fit.resid.filter((r) => Math.abs(r) > 2 * fit.residSd).length}` },
          ]}
        />
        <Panel label="verdict for this pattern">
          <ul className="space-y-1.5 text-[12px] leading-relaxed text-ink-2">
            <li><strong>linear</strong> — a featureless horizontal band: the model is adequate.</li>
            <li><strong>curved</strong> — a U-shape: missing nonlinearity; add a polynomial term or transform.</li>
            <li><strong>hetero</strong> — a funnel: variance grows with ŷ; weighted least squares or log transform.</li>
            <li><strong>outlier</strong> — isolated points beyond 2σ: investigate before deleting; they move the line.</li>
          </ul>
        </Panel>
      </>
      <>
        <Panel label="parameters">
          <Seg
            segLabel="data pattern"
            value={pattern}
            onChange={setPattern}
            options={[
              { value: "linear", label: "healthy" },
              { value: "curved", label: "curvature" },
              { value: "hetero", label: "funnel" },
              { value: "outlier", label: "outliers" },
            ]}
          />
          <VizButton onClick={() => setSeed(Math.floor(Math.random() * 9999))}>redraw</VizButton>
        </Panel>
        <Panel label="the same diagnostic in code">
          <CodeBlock
            caption="R² looks fine on the curved data — the residual plot is what saves you."
            code={`resid = y - model.predict(X)

import matplotlib.pyplot as plt
plt.scatter(model.predict(X), resid)
plt.axhline(0, ls="--")
# seaborn.residplot / statsmodels plot do this in one call`}
          />
        </Panel>
        <Expl>
          <p>
            Residuals are always mean-zero by construction (OLS guarantees it — the readout shows 0.0000), so the
            <em> pattern</em> is the only signal left. Switch to "curvature": R² stays above 0.97, nothing in the
            summary table complains, and yet the U-shape says the model is systematically wrong in the middle. The
            funnel says predictions are honest but their certainty is not. This one plot catches failures that R²,
            accuracy and AUC all happily ignore.
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}

// ---------------------------------------------------------------------------
// 10 · feature importance
// ---------------------------------------------------------------------------

export function FeatureImportanceDemo() {
  const [n, setN] = useState(160);
  const [repeats, setRepeats] = useState(6);
  const [seed, setSeed] = useState(21);

  const { X, y, cart, perm } = useMemo(() => {
    const rand = mulberry32(13);
    const X: number[][] = [];
    const y: number[] = [];
    for (let i = 0; i < n; i++) {
      const a = rand() * 4 - 2;
      const b = rand() * 4 - 2;
      const c = rand() * 4 - 2;
      X.push([a, b, c, rand(), rand()]);
      y.push(a + 0.7 * b - 0.4 * c > 0 ? 1 : 0);
    }
    const names = ["feature a", "feature b", "feature c", "junk 1", "junk 2"];
    const t = fitCart(X, y, 4, names);
    const predict = (row: number[]) => {
      let node = t.root;
      while (!node.isLeaf) node = row[node.feature!] <= node.threshold! ? node.left! : node.right!;
      return node.prediction!;
    };
    const p = permutationImportance(X, y, names, predict, repeats, seed);
    return { X, y, cart: t, perm: p };
  }, [n, repeats, seed]);

  const cartImp = cart.importances.map((v) => v / (cart.importances.reduce((s, v) => s + v, 0) || 1));

  return (
    <MLFrame
      bench="evaluation"
      title="Feature importance — two very different questions"
      subtitle="Impurity importance (what the tree used) versus permutation importance (what the predictions need). Same model, same features, different answers — and the difference is the lesson."
    >
      <>
        <Panel label="impurity importance (gini gains inside the tree)">
          <HBars
            ariaLabel="impurity-based importances"
            items={["feature a", "feature b", "feature c", "junk 1", "junk 2"].map((nm, j) => ({
              label: nm,
              value: cartImp[j],
              color: j < 3 ? A : "#64748B",
            }))}
          />
        </Panel>
        <Panel label="permutation importance (accuracy lost when shuffled)">
          <HBars
            ariaLabel="permutation importances"
            items={perm.names.map((nm, j) => ({
              label: nm,
              value: Math.max(0, perm.drops[j]),
              color: j < 3 ? B : "#64748B",
            }))}
          />
        </Panel>
        <Stats
          items={[
            { label: "model", value: "CART depth 4" },
            { label: "baseline accuracy", value: perm.baseline.toFixed(3) },
            { label: "perm. repeats", value: `${repeats}` },
            { label: "junk (impurity / perm)", value: `${(cartImp[3] + cartImp[4]).toFixed(3)} / ${Math.max(0, perm.drops[3] + perm.drops[4]).toFixed(3)}` },
          ]}
        />
      </>
      <>
        <Panel label="parameters">
          <VizSlider label="sample size" symbol="n" value={n} min={60} max={300} step={20} onChange={setN} format={(v) => `${v}`} />
          <VizSlider label="permutation repeats" value={repeats} min={1} max={12} step={1} onChange={setRepeats} format={(v) => `${v}`} />
          <VizButton onClick={() => setSeed(Math.floor(Math.random() * 9999))}>re-shuffle</VizButton>
          <p className="text-[11.5px] leading-relaxed text-ink-3">
            Each repeat genuinely shuffles a column and re-scores the whole tree; the bar is the mean accuracy drop.
            More repeats → steadier bars (a real error-bars argument, live).
          </p>
        </Panel>
        <Panel label="the same measures in scikit-learn">
          <CodeBlock
            caption="sklearn calls ours 'permutation_importance' — the honest one."
            code={`from sklearn.inspection import permutation_importance

r = permutation_importance(model, X, y, n_repeats=${repeats})
print(r.importances_mean)   # what you see as red bars
# model.feature_importances_  ← the impurity (blue) bars`}
          />
        </Panel>
        <Expl>
          <p>
            The tree never splits on the junk columns, so their impurity importance is exactly 0 — but impurity
            importance is <strong>biased toward high-cardinality features</strong> and inflates whatever the tree
            happened to use. Permutation importance asks a deployable question instead: destroy one column's
            relationship with the target and measure the damage. With n small, watch junk bars twitch above zero from
            pure sampling noise — that is why " importance ≈ 0" must be read with error bars, and why{" "}
            <span className="font-mono">n_repeats</span> exists.
          </p>
        </Expl>
      </>
    </MLFrame>
  );
}
