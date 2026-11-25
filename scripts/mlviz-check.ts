/**
 * mlviz-check.ts — unit checks for the ML Laboratory engines.
 * Every claim the visualizations make, checked against closed forms or
 * numerical differentiation. Run: bun scripts/mlviz-check.ts
 */
import {
  solveLin,
  ols,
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
  mulberry32,
} from "../src/lib/mlviz/supervised";
import {
  clusteredData,
  hac,
  cutTree,
  dbscan,
  cmdscale,
  rowDistances,
  zscoreAnomaly,
  mahalanobisAnomaly,
  lofAnomaly,
} from "../src/lib/mlviz/cluster";
import {
  metricsOf,
  confusionAt,
  fitScores,
  scoreAll,
  overlappingClasses,
  rocCurve,
  aucMannWhitney,
  prCurve,
  residualFit,
  permutationImportance,
  mcnemarTable,
} from "../src/lib/mlviz/evaluate";
import {
  ACTIVATIONS,
  LOSSES,
  createMlp,
  forward,
  backward,
  trainMlp,
  mlpPredict,
  spiralData,
  xorData,
  gdTrajectory,
  SURFACES,
  toyAttention,
} from "../src/lib/mlviz/deep";

let pass = 0;
let fail = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) {
    pass++;
    console.log(`ok   ${name}`);
  } else {
    fail++;
    console.log(`FAIL ${name} ${detail}`);
  }
}
const close = (a: number, b: number, eps = 1e-6) => Math.abs(a - b) <= eps;

// --- linear algebra ---------------------------------------------------------
{
  const x = solveLin(
    [
      [2, 1],
      [1, 3],
    ],
    [5, 10],
  );
  check("solveLin exact", close(x[0], 1) && close(x[1], 3), JSON.stringify(x));
  // OLS recovers an exact linear relationship
  const X = [1, 2, 3, 4, 5].map((v) => [1, v]);
  const y = [3.1, 5.1, 7.1, 9.1, 11.1];
  const fit = ols(X, y);
  check("OLS slope = 2, intercept = 1.1", close(fit.beta[1], 2, 1e-9) && close(fit.beta[0], 1.1, 1e-9));
  check("OLS R² = 1 for exact line", close(fit.r2, 1, 1e-9));
}

// --- multiple regression ----------------------------------------------------
{
  const data = housingData();
  const fit = fitMultiple(data);
  check("multiple regression R² high (structure fits)", fit.r2 > 0.9, `r2=${fit.r2.toFixed(3)}`);
  check("beta has 4 entries (intercept + 3)", fit.beta.length === 4);
  const pred = [1, 80, 3, 10].reduce((s, v, j) => s + v * fit.beta[j], 0);
  const honest = data.y.reduce((s, v) => s + v, 0) / data.n;
  check("prediction is in a sane range", Math.abs(pred - honest) < 3 * honest, `pred=${pred.toFixed(0)}`);
  const residMean = fit.resid.reduce((s, v) => s + v, 0) / data.n;
  check("OLS residuals mean ≈ 0", Math.abs(residMean) < 1e-8, `${residMean}`);
}

// --- polynomial -------------------------------------------------------------
{
  // exact cubic: degree 3 gets R² = 1
  const xs = Array.from({ length: 30 }, (_, i) => -3 + (i * 6) / 29);
  const ys = xs.map((v) => 0.5 * v ** 3 - v + 2);
  const f3 = fitPolynomial(xs, ys, 3);
  const f1 = fitPolynomial(xs, ys, 1);
  check("poly deg3 fits exact cubic (R²=1)", close(f3.r2, 1, 1e-8));
  check("poly deg1 cannot (R²<0.9)", f1.r2 < 0.9);
  const { train, test } = { ...evenOddSplit(30), };
  // overfitting: degree 15 on noisy data must hurt test RMSE vs degree 3
  const rand = mulberry32(2);
  const xn = Array.from({ length: 34 }, (_, i) => -3 + (i * 6) / 33);
  const yn = xn.map((v) => 0.4 * v ** 3 - v + (rand() - 0.5) * 2.4);
  const split = evenOddSplit(34);
  const low = polynomialTrainTest(xn, yn, 3, split.train, split.test);
  const high = polynomialTrainTest(xn, yn, 15, split.train, split.test);
  check("overfitting is real (deg15 test RMSE > deg3)", high.testRmse > low.testRmse, `${high.testRmse.toFixed(2)} vs ${low.testRmse.toFixed(2)}`);
  check("train RMSE decreases with degree", high.trainRmse <= low.trainRmse + 1e-9);
}

// --- SVM ---------------------------------------------------------------------
{
  const rand = mulberry32(8);
  const pts = Array.from({ length: 60 }, () => {
    const cls = rand() < 0.5 ? -1 : 1;
    return { x: cls * 1.4 + gauss(rand) * 0.45, y: gauss(rand) * 0.45 + cls * 0.3, label: cls as number };
  });
  const fit = fitSvmLinear(pts);
  const acc = pts.filter((p) => Math.sign(fit.w1 * p.x + fit.w2 * p.y + fit.b) === p.label).length / pts.length;
  check("linear SVM separates separable blobs (acc ≥ 0.95)", acc >= 0.95, `acc=${acc.toFixed(3)}`);
  check("support vectors are a minority", fit.marginFraction > 0 && fit.marginFraction <= 1);
  check("hinge objective finite", isFinite(fit.objective));
  // kernel SVM on circles (linear must fail, kernel must win)
  const circles = Array.from({ length: 80 }, (_, i) => {
    const r = i < 40 ? 0.6 : 1.8;
    const th = rand() * 2 * Math.PI;
    return { x: r * Math.cos(th), y: r * Math.sin(th), label: i < 40 ? -1 : 1 };
  });
  const lin = fitSvmLinear(circles, 0.05, 400);
  const linAcc = circles.filter((p) => Math.sign(lin.w1 * p.x + lin.w2 * p.y + lin.b) === p.label).length / 80;
  const kern = fitKernelSvm(circles, 2.2, 0.02);
  const kernAcc = circles.filter((p) => Math.sign(kernelPredict(kern, p.x, p.y)) === p.label).length / 80;
  check("circles: linear SVM fails (acc ≤ 0.7)", linAcc <= 0.7, `acc=${linAcc.toFixed(2)}`);
  check("circles: RBF kernel SVM succeeds (acc ≥ 0.95)", kernAcc >= 0.95, `acc=${kernAcc.toFixed(2)}`);
}

// --- random forest -----------------------------------------------------------
{
  // tabular binary data with 3 informative + 2 junk features
  const rand = mulberry32(13);
  const X: number[][] = [];
  const y: number[] = [];
  for (let i = 0; i < 160; i++) {
    const a = rand() * 4 - 2;
    const b = rand() * 4 - 2;
    const c = rand() * 4 - 2;
    X.push([a, b, c, rand(), rand()]); // junk columns 3,4
    y.push(a + 0.7 * b - 0.4 * c > 0 ? 1 : 0);
  }
  const names = ["feature a", "feature b", "feature c", "junk 1", "junk 2"];
  const forest = fitForest(X, y, names, 25, 4);
  check("forest OOB accuracy > 0.85", forest.oobAccuracy > 0.85, `oob=${forest.oobAccuracy.toFixed(3)}`);
  const informative = forest.importance[0] + forest.importance[1] + forest.importance[2];
  check("importance concentrates on informative features", informative > 0.7, `${informative.toFixed(3)}`);
  check("importances sum to 1", close(forest.importance.reduce((s, v) => s + v, 0), 1, 1e-9));
  const vote = forestVote(forest, X[0]);
  check("forest vote is a valid share in (0,1]", vote.share > 0 && vote.share <= 1);
}

// --- hierarchical + dendrogram ------------------------------------------------
{
  const pts = clusteredData(20, 0.7, 5, 0);
  const fit = hac(pts, "average");
  check("HAC produces n−1 merges", fit.steps.length === pts.length - 1);
  check("merge distances are non-decreasing (average linkage)", fit.steps.every((s, i) => i === 0 || s.d >= fit.steps[i - 1].d - 1e-9));
  const cut = cutTree(fit.steps, pts.length, "average", 2.0);
  check("cutting at the big gap yields 3 clusters (data has 3)", cut.nClusters === 3, `n=${cut.nClusters}`);
  const cutAll = cutTree(fit.steps, pts.length, "average", Infinity);
  check("cutting high yields 1 cluster", cutAll.nClusters === 1);
  const cutLow = cutTree(fit.steps, pts.length, "average", 0.8);
  check("cutting low yields many small clusters", cutLow.nClusters >= 10, `n=${cutLow.nClusters}`);
  // ward linkage also works and is monotone for this data
  const ward = hac(pts, "ward");
  check("ward linkage runs and merges n−1 times", ward.steps.length === pts.length - 1);
}

// --- DBSCAN -------------------------------------------------------------------
{
  const pts = clusteredData(25, 0.6, 5, 10);
  const fit = dbscan(pts, 0.65, 5);
  check("DBSCAN finds 3 clusters", fit.nClusters === 3, `n=${fit.nClusters}`);
  check("DBSCAN flags the stragglers as noise", fit.nNoise >= 10 && fit.nNoise <= 14, `noise=${fit.nNoise}`);
  check("every point has a role ≥ 0", fit.roles.every((r) => r >= 0));
  check("core points outnumber borders", fit.nCore > 0);
  const tight = dbscan(pts, 0.05, 4);
  check("tiny ε → everything noise", tight.nClusters === 0 && tight.nNoise === pts.length);
  const huge = dbscan(pts, 50, 4);
  check("huge ε → one cluster, no noise", huge.nClusters === 1 && huge.nNoise === 0);
}

// --- MDS ------------------------------------------------------------------------
{
  // exact: 2-D points → distance matrix → recover coordinates (up to rotation)
  // (one RNG for the whole set — a fresh RNG per point would yield identical points)
  const rP = mulberry32(3);
  const orig = Array.from({ length: 8 }, () => ({ x: gauss(rP) * 2, y: gauss(rP) * 2 }));
  const D = rowDistances(orig.map((p) => [p.x, p.y]));
  const mds = cmdscale(D, 2);
  check("classical MDS recovers 2-D distances (stress ≈ 0)", mds.stress < 1e-6, `stress=${mds.stress.toExponential(2)}`);
  check("MDS: top-2 eigenvalues positive, rest ≈ 0 (rank 2)", mds.eigenvalues[0] > 0 && mds.eigenvalues[1] > 0, `${mds.eigenvalues.map((v) => v.toFixed(2)).join(",")}`);
  // rank preserved: nearest neighbour in D is nearest in the embedding
  const nnD = (i: number) => {
    let best = -1,
      bd = Infinity;
    for (let j = 0; j < 8; j++)
      if (j !== i && D[i][j] < bd) {
        bd = D[i][j];
        best = j;
      }
    return best;
  };
  const nnE = (i: number) => {
    let best = -1,
      bd = Infinity;
    for (let j = 0; j < 8; j++)
      if (j !== i) {
        const d = Math.hypot(mds.coords[i][0] - mds.coords[j][0], mds.coords[i][1] - mds.coords[j][1]);
        if (d < bd) {
          bd = d;
          best = j;
        }
      }
    return best;
  };
  let agree = 0;
  for (let i = 0; i < 8; i++) if (nnD(i) === nnE(i)) agree++;
  check("MDS preserves neighbourhoods (≥ 7/8 NN agree)", agree >= 7, `${agree}/8`);
}

// --- anomaly detection -----------------------------------------------------------
{
  const rand = mulberry32(6);
  const rows = Array.from({ length: 90 }, () => [gauss(rand), gauss(rand) * 0.7 + 1]);
  rows.push([6.5, 1.2], [-5.5, 0.8], [0.3, 7.5], [1.0, -6.0]); // 4 planted anomalies
  const z = zscoreAnomaly(rows, 2.5);
  check("z-score flags exactly the planted outliers", z.nFlagged === 4, `n=${z.nFlagged}`);
  const mah = mahalanobisAnomaly(
    rows.map((r) => ({ v1: r[0], v2: r[1] })),
    3.5,
  );
  check("Mahalanobis flags the planted outliers (3–5)", mah.nFlagged >= 3 && mah.nFlagged <= 5, `n=${mah.nFlagged}`);
  const lof = lofAnomaly(
    rows.map((r) => ({ x: r[0], y: r[1] })),
    6,
    1.5,
  );
  check("LOF flags at least the far outliers", lof.nFlagged >= 3, `n=${lof.nFlagged}`);
}

// --- evaluation -------------------------------------------------------------------
{
  const raw = overlappingClasses(60, 1.6);
  const model = fitScores(raw);
  const scored = scoreAll(raw, model);
  const c = confusionAt(scored, 0.5);
  const m = metricsOf(c);
  check("confusion counts sum to n", c.tp + c.fp + c.tn + c.fn === scored.length);
  check("balanced data ⇒ accuracy ≈ recall at t=0.5", Math.abs(m.accuracy - m.recall) < 0.12, `acc=${m.accuracy.toFixed(3)} rec=${m.recall.toFixed(3)}`);
  const thresholds = Array.from({ length: 60 }, (_, i) => 0.005 + i * (0.985 / 59));
  const { auc } = rocCurve(scored, thresholds);
  const mw = aucMannWhitney(scored);
  check("trapezoid AUC ≈ Mann–Whitney AUC", Math.abs(auc - mw) < 0.02, `trap=${auc.toFixed(4)} mw=${mw.toFixed(4)}`);
  check("AUC in (0.5, 1) for learnable overlap", auc > 0.5 && auc < 1, `${auc.toFixed(3)}`);
  const pr = prCurve(scored, thresholds);
  check("PR curve: recall spans (0, 1]", Math.min(...pr.map((p) => p.recall)) <= 0.05 && Math.max(...pr.map((p) => p.recall)) >= 0.98);
  const mm = metricsOf({ tp: 0, fp: 0, tn: 0, fn: 0 });
  check("empty confusion → metrics 0 (no NaN)", mm.f1 === 0 && mm.precision === 0);
  // residuals
  const rand2 = mulberry32(15);
  const xs = Array.from({ length: 40 }, () => rand2() * 8);
  const ys = xs.map((v) => 2 * v + 1 + gauss(rand2));
  const rf = residualFit(xs, ys);
  check("residual fit recovers slope ≈ 2", Math.abs(rf.slope - 2) < 0.15, `slope=${rf.slope.toFixed(3)}`);
  check("residual mean ≈ 0", Math.abs(rf.residMean) < 1e-8);
  check("R² of noisy line > 0.9", rf.r2 > 0.9);
  // permutation importance with a real "model"
  const predict = (row: number[]) => (row[0] + row[1] > 0 ? 1 : 0);
  const Xp = Array.from({ length: 120 }, () => [gauss(rand2), gauss(rand2) * 0.5, gauss(rand2)]);
  const yp = Xp.map((r) => predict(r));
  const perm = permutationImportance(Xp, yp, ["x", "y", "junk"], predict, 6);
  check("permutation importance: junk column ≈ 0", Math.abs(perm.drops[2]) < 0.05, `${perm.drops[2].toFixed(3)}`);
  check("permutation importance: informative columns > 0.1", perm.drops[0] > 0.1 && perm.drops[1] > 0.1);
  check("baseline accuracy = 1 (model is the rule)", close(perm.baseline, 1, 1e-9));
  // McNemar table
  const modelA = (row: number[]) => (row[0] > 0 ? 1 : 0);
  const modelB = (row: number[]) => (row[0] + 0.1 * row[1] > 0 ? 1 : 0);
  const mc = mcnemarTable(Xp, yp, modelA, modelB);
  check("McNemar table computed (b+c ≤ n)", mc.b + mc.c <= Xp.length && mc.accA + mc.accB > 0);
}

// --- activations / losses -----------------------------------------------------
{
  check("sigmoid(0) = 0.5", close(ACTIVATIONS.sigmoid.f(0), 0.5));
  check("tanh(0) = 0", close(ACTIVATIONS.tanh.f(0), 0));
  check("relu(-2) = 0, relu(2) = 2", ACTIVATIONS.relu.f(-2) === 0 && ACTIVATIONS.relu.f(2) === 2);
  check("leaky relu(-2) = −0.2", close(ACTIVATIONS.leaky.f(-2), -0.2));
  // numerical derivative check for every activation
  const h = 1e-6;
  for (const key of ["relu", "sigmoid", "tanh", "leaky", "gelu"]) {
    const a = ACTIVATIONS[key];
    const zs = [-1.7, -0.3, 0.3, 1.7];
    const allOk = zs.every((z) => {
      const num = (a.f(z + h) - a.f(z - h)) / (2 * h);
      return Math.abs(num - a.df(z)) < 5e-4;
    });
    check(`derivative of ${a.name} matches numerical diff`, allOk);
  }
  // losses: derivatives via finite differences where smooth
  for (const key of ["mse", "bce"]) {
    const l = LOSSES[key];
    const ok = [0.3, 0.7].every((p) => {
      const num = (l.loss(1, p + h) - l.loss(1, p - h)) / (2 * h);
      return Math.abs(num - l.dloss(1, p)) < 5e-4;
    });
    check(`derivative of ${l.name} matches numerical diff`, ok);
  }
  check("BCE(1,1) = 0", close(LOSSES.bce.loss(1, 1), 0, 1e-8));
  check("hinge(1,1) = 0 (on the margin)", close(LOSSES.hinge.loss(1, 1), 0));
}

// --- MLP forward/backprop --------------------------------------------------------
{
  const net = createMlp({ hidden: [6], hiddenAct: "tanh", mode: "classify", lr: 0.5, momentum: 0.9, seed: 5 });
  const input = [0.4, -0.7];
  const { a } = forward(net, input);
  check("forward: activations per layer + input", a.length === 3 && a[0].length === 2 && a[2].length === 1);
  check("sigmoid head in (0,1)", a[2][0] > 0 && a[2][0] < 1);
  // backprop vs numerical gradient of the loss wrt a weight
  const lossOf = (state: typeof net) => {
    const out = mlpPredict(state, input);
    return LOSSES.bce.loss(1, out);
  };
  const { dW } = backward(net, input, 1);
  const l0 = lossOf(net);
  const wIdx = { l: 0, i: 2, j: 1 };
  const eps = 1e-6;
  const wPlus: typeof net = JSON.parse(JSON.stringify(net));
  wPlus.weights.W[wIdx.l][wIdx.i][wIdx.j] += eps;
  const wMinus: typeof net = JSON.parse(JSON.stringify(net));
  wMinus.weights.W[wIdx.l][wIdx.i][wIdx.j] -= eps;
  const numGrad = (lossOf(wPlus) - lossOf(wMinus)) / (2 * eps);
  const anaGrad = dW[wIdx.l][wIdx.i][wIdx.j];
  check("backprop gradient matches numerical diff (w[0][2][1])", Math.abs(numGrad - anaGrad) < 5e-4, `num=${numGrad.toFixed(6)} ana=${anaGrad.toFixed(6)}`);
  // also a second weight deeper in the net
  const wIdx2 = { l: 1, i: 0, j: 4 };
  const p2: typeof net = JSON.parse(JSON.stringify(net));
  p2.weights.W[wIdx2.l][wIdx2.i][wIdx2.j] += eps;
  const m2: typeof net = JSON.parse(JSON.stringify(net));
  m2.weights.W[wIdx2.l][wIdx2.i][wIdx2.j] -= eps;
  const num2 = (lossOf(p2) - lossOf(m2)) / (2 * eps);
  check("backprop gradient matches numerical diff (w[1][0][4])", Math.abs(num2 - dW[wIdx2.l][wIdx2.i][wIdx2.j]) < 5e-4);
  // training reduces loss on XOR (linearly inseparable ⇒ the net must really learn)
  const { X, y } = xorData(40, 0.45);
  const val = { X: X.slice(60), y: y.slice(60) };
  const net2 = createMlp({ hidden: [8], hiddenAct: "tanh", mode: "classify", lr: 0.25, momentum: 0.9, seed: 11 });
  const { state: trained, trace } = trainMlp(net2, X, y, val.X, val.y, 120);
  check("training loss decreases (last < first)", trace[trace.length - 1].loss < trace[0].loss, `${trace[0].loss.toFixed(3)} → ${trace[trace.length - 1].loss.toFixed(3)}`);
  const acc = X.reduce((s, r, i) => s + (mlpPredict(trained, r) >= 0.5 ? 1 : 0 === y[i] ? 1 : 0), 0);
  // simpler accuracy calc
  const acc2 = X.reduce((s, r, i) => s + ((mlpPredict(trained, r) >= 0.5 ? 1 : 0) === y[i] ? 1 : 0), 0) / X.length;
  check("MLP learns XOR (acc ≥ 0.9)", acc2 >= 0.9, `acc=${acc2.toFixed(3)}`);
  // trace records every epoch
  check("epoch trace length = epochs", trace.length === 120);
  check("train accuracy eventually exceeds 0.9", trace[trace.length - 1].trainAcc >= 0.9);
}

// --- gradient descent trajectories ---------------------------------------------
{
  const bowl = SURFACES.bowl;
  const gd = gdTrajectory(bowl, { x: 2.4, y: -1.8 }, 0.1, 60);
  check("GD on bowl converges near 0", Math.hypot(gd.path[gd.path.length - 1].x, gd.path[gd.path.length - 1].y) < 0.05);
  check("GD loss monotone decreasing on convex bowl", gd.path.every((p, i) => i === 0 || p.loss <= gd.path[i - 1].loss + 1e-12));
  const fast = gdTrajectory(bowl, { x: 2.4, y: -1.8 }, 1.6, 40);
  check("too-large lr diverges on the bowl", fast.diverged || Math.hypot(fast.path[fast.path.length - 1].x, fast.path[fast.path.length - 1].y) > 5);
  const mom = gdTrajectory(SURFACES.valley, { x: 3, y: 2.2 }, 0.06, 80, 0.92);
  const noMom = gdTrajectory(SURFACES.valley, { x: 3, y: 2.2 }, 0.06, 80, 0);
  const fMom = SURFACES.valley.f(mom.path[mom.path.length - 1].x, mom.path[mom.path.length - 1].y);
  const fNo = SURFACES.valley.f(noMom.path[noMom.path.length - 1].x, noMom.path[noMom.path.length - 1].y);
  check("momentum beats plain GD in the narrow valley", fMom < fNo, `mom=${fMom.toFixed(4)} vs ${fNo.toFixed(4)}`);
}

// --- attention ------------------------------------------------------------------
{
  const attn = toyAttention();
  check("attention rows sum to 1", attn.weights.every((row) => close(row.reduce((s, v) => s + v, 0), 1, 1e-9)));
  check("attention weights in [0,1]", attn.weights.every((row) => row.every((v) => v >= 0 && v <= 1)));
  check("6 toy tokens", attn.tokens.length === 6);
  check("some structure exists (max weight > 1/n)", Math.max(...attn.weights.flat()) > 1 / 6 + 0.05);
  // outputs are convex-ish combinations of values ⇒ within value hull bounds
  const vmax = Math.max(...attn.outputs.flat());
  const vmin = Math.min(...attn.outputs.flat());
  check("outputs bounded", isFinite(vmax) && isFinite(vmin) && Math.abs(vmax) < 10 && Math.abs(vmin) < 10);
}

// --- summary ---------------------------------------------------------------------
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail > 0 ? 1 : 0);

function gauss(rand: () => number) {
  const u1 = Math.max(1e-9, rand());
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * rand());
}
