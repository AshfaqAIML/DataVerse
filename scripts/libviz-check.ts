/** Quick correctness checks for the libviz engines. Run: bun scripts/libviz-check.ts */
import {
  fromNested, sliceNd, openSlice, broadcastOp, broadcastShapes, matmul, reshape,
  reduceAxis, formatArray, fancyIndex, booleanMask, shapedArange,
} from "../src/lib/libviz/npengine";
import { frameOf, mergeFrames, groupBy, aggregateGroups, pivotTable, meltFrame, cleanStep, duplicatedMask, dropDuplicates, missingReport, fillna } from "../src/lib/libviz/pdengine";
import { fitOLS, pca, makeCorrelated3d, fitLogistic, makeMoons, kmeansTrace, fitCart, makeTabular, jacobiEigen, confusionOf, thresholdConfusion, fitOvrLogistic, makeBlobs, predictOvr, trainTestSplit, validationCurveKnn, learningCurveOLS } from "../src/lib/libviz/skengine";

let fails = 0;
const ok = (name: string, cond: boolean, detail = "") => {
  if (!cond) { fails++; console.error("FAIL", name, detail); }
  else console.log("ok  ", name);
};

// ---- npengine ----
const a = fromNested([[1, 2, 3], [4, 5, 6]]);
ok("shape", a.shape.join(",") === "2,3");
const a3 = fromNested([[1, 2, 3], [4, 5, 6], [7, 8, 9]]);
const sl = sliceNd(a3, [{ start: null, stop: null, step: 2 }, openSlice()]);
ok("slice step", JSON.stringify(sl.values) === "[1,2,3,7,8,9]" && sl.resultShape.join(",") === "2,3", JSON.stringify(sl));

const neg = sliceNd(a, [{ start: -1, stop: null, step: 1 }, { start: null, stop: 2, step: 1 }]);
ok("negative slice", JSON.stringify(neg.values) === "[4,5]", JSON.stringify(neg.values));

const bc = broadcastShapes([2, 3], [3]);
ok("broadcast shapes", !!bc && bc.shape.join(",") === "2,3");
const bad = broadcastShapes([2, 3], [2]);
ok("broadcast incompatible", bad === null);

const A = fromNested([[1, 2], [3, 4]]);
const B = fromNested([[10, 20], [30, 40]]);
const mm = matmul(A, B);
ok("matmul", JSON.stringify(mm.result.data) === "[70,100,150,220]", JSON.stringify(mm.result.data));
ok("matmul steps", mm.steps.length === 4 && mm.steps[0].sum === 70);

const r = reshape(fromNested([1, 2, 3, 4, 5, 6]), [3, 2]);
ok("reshape", formatArray(r) === "[\n [1, 2],\n [3, 4],\n [5, 6]\n]", formatArray(r));

const bo = broadcastOp(fromNested([[1, 2, 3], [4, 5, 6]]), fromNested([10, 20, 30]), "+");
ok("broadcast op", JSON.stringify(bo.result.data) === "[11,22,33,14,25,36]", JSON.stringify(bo.result.data));

const red = reduceAxis(fromNested([[1, 2], [3, 4]]), "sum", 0);
ok("reduce axis0", JSON.stringify(red.result.data) === "[4,6]", JSON.stringify(red.result.data));
const red1 = reduceAxis(fromNested([[1, 2], [3, 4]]), "sum", 1);
ok("reduce axis1", JSON.stringify(red1.result.data) === "[3,7]");

const fi = fancyIndex(fromNested([[1, 2], [3, 4], [5, 6]]), [2, 0]);
ok("fancy", JSON.stringify(fi.result.data) === "[5,6,1,2]", JSON.stringify(fi.result.data));

const bm = booleanMask(fromNested([[1, 2], [3, 4], [5, 6]]), [false, true, true]);
ok("mask", bm.shape.join(",") === "2,2" && bm.data.join(",") === "3,4,5,6");

// ---- pdengine ----
const sales = frameOf([
  { region: "east", rep: "Asha", units: 120, price: 10 },
  { region: "west", rep: "Ben", units: 90, price: 12 },
  { region: "east", rep: "Cho", units: 140, price: 10 },
  { region: "north", rep: "Dee", units: 60, price: 15 },
]);
const grouped = groupBy(sales, "region");
ok("groupby count", grouped.length === 3);
const agg = aggregateGroups(sales, grouped, "units", "sum");
const eastSum = agg.find((x) => x.key === "east")?.value;
ok("groupby sum", eastSum === 260, String(eastSum));

const orders = frameOf([
  { key: "K1", qty: 1 },
  { key: "K2", qty: 2 },
  { key: "K3", qty: 3 },
]);
const prices = frameOf([
  { key: "K1", price: 10 },
  { key: "K3", price: 30 },
  { key: "K4", price: 40 },
]);
const outer = mergeFrames(orders, prices, "key", "outer");
ok("outer rows", outer.result.index.length === 4, `rows=${outer.result.index.length}`);
const mergeVals = outer.result.columns.find((c) => c.name === "_merge")?.values.map(String).join(",");
ok("outer indicators (pandas sorts keys)", mergeVals === "both,left_only,both,right_only", mergeVals);
const inner = mergeFrames(orders, prices, "key", "inner");
ok("inner rows", inner.result.index.length === 2);

const pv = pivotTable(sales, "region", "rep", "units", "sum");
ok("pivot shape", pv.result.index.length === 3 && pv.result.columns.length === 4, `${pv.result.index.length}x${pv.result.columns.length}`);
const eastAsha = pv.result.columns.find((c) => c.name === "Asha")?.values[pv.result.index.indexOf("east")];
ok("pivot value", eastAsha === 120, String(eastAsha));

const ml = meltFrame(sales, ["region"], ["units", "price"]);
ok("melt rows", ml.index.length === 8, String(ml.index.length));

const dirty = frameOf([
  { city: " London ", temp: -999 },
  { city: "london", temp: 21 },
]);
const stripped = cleanStep(dirty, "strip", ["city"]);
ok("clean strip", stripped.frame.columns.find((c) => c.name === "city")?.values[0] === "London");
const sentinel = cleanStep(dirty, "sentinel", ["temp"]);
ok("clean sentinel", sentinel.frame.columns.find((c) => c.name === "temp")?.values[0] === null);

const dupes = frameOf([
  { a: 1, b: "x" },
  { a: 1, b: "x" },
  { a: 2, b: "y" },
]);
const mask = duplicatedMask(dupes);
ok("dup mask", mask.join(",") === "false,true,false", mask.join(","));
ok("drop dupes", dropDuplicates(dupes).index.length === 2);

const withNa = frameOf([{ a: 1 }, { a: null }, { a: 3 }]);
const rep = missingReport(withNa);
ok("missing report", rep.total === 1);
ok("fillna ffill", fillna(withNa, { kind: "ffill" }).columns[0].values.join(",") === "1,1,3");

// ---- skengine ----
const ols = fitOLS([1, 2, 3, 4, 5], [3, 5, 7, 9, 11]); // y = 2x + 1 exact
ok("OLS exact", Math.abs(ols.slope - 2) < 1e-9 && Math.abs(ols.intercept - 1) < 1e-9 && Math.abs(ols.r2 - 1) < 1e-9, `slope=${ols.slope}`);

// Jacobi on a known symmetric matrix [[2,1],[1,2]] → eigen 3 and 1
const jac = jacobiEigen([
  [2, 1],
  [1, 2],
]);
const vals = [...jac.values].sort((x, y) => y - x);
ok("jacobi eigen", Math.abs(vals[0] - 3) < 1e-8 && Math.abs(vals[1] - 1) < 1e-8, vals.join(","));

const X3 = makeCorrelated3d(120, 7);
const pc = pca(X3, ["x", "y", "w"]);
ok("pca explained sums", Math.abs(pc.explained.reduce((p, c) => p + c, 0) - 1) < 1e-9);
ok("pca sorted", pc.eigvals[0] >= pc.eigvals[1] && pc.eigvals[1] >= pc.eigvals[2]);
ok("pca vector norm", Math.abs(Math.hypot(...pc.eigvecs[0]) - 1) < 1e-9);

const blobs2 = makeBlobs(60, 2, 0.6, 21);
const logi = fitLogistic(blobs2, 0.3, 300);
ok("logistic converges (separable blobs)", logi.accuracy > 0.95, `acc=${logi.accuracy}`);

const blobs = makeBlobs(30, 3, 0.55, 5);
const ovr = fitOvrLogistic(blobs, 0.3, 300);
const acc3 = blobs.filter((p) => predictOvr(ovr, p.x, p.y) === p.label).length / blobs.length;
ok("ovr multiclass", acc3 > 0.9, `acc=${acc3}`);

const moons = makeMoons(80, 0.15, 11);
const split = trainTestSplit(moons, 0.25, 42, true);
const labelsTrain = new Set(split.train.map((p) => p.label));
ok("stratified split", labelsTrain.size === 2 && split.trainIdx.length + split.testIdx.length === moons.length);

const km = kmeansTrace(makeBlobs(25, 3, 0.4, 3), 3, 5);
ok("kmeans converges", km.convergedAt >= 0, `convergedAt=${km.convergedAt}`);
ok("kmeans inertia finite", Number.isFinite(km.final.inertia));

const tab = makeTabular(150, 4);
const tree = fitCart(tab.X, tab.y, 4, tab.names);
ok("cart fits", tree.accuracy > 0.85, `acc=${tree.accuracy}`);
ok("importance sums", Math.abs(tree.importances.reduce((p, c) => p + c, 0) - 1) < 1e-9);
ok("informative features win", tree.importances[0] + tree.importances[1] > 0.8, tree.importances.map((v) => v.toFixed(2)).join(","));

const cm = confusionOf([0, 0, 1, 1, 1], [0, 1, 1, 1, 0], [0, 1]);
ok("confusion", cm.matrix[0][0] === 1 && cm.matrix[0][1] === 1 && cm.matrix[1][1] === 2 && cm.matrix[1][0] === 1);
ok("confusion acc", Math.abs(cm.accuracy - 0.6) < 1e-9);

const vc = validationCurveKnn([1, 5, 15], 60, 0.2, 3);
ok("validation curve", vc.length === 3 && vc.every((p) => p.valMean > 0 && p.valMean <= 1));

const lc = learningCurveOLS(80, 2.0, [6, 16, 40, 56], [1, 2, 3]);
ok("learning curve", lc.length === 4 && Number.isFinite(lc[3].valMean) && lc[3].valMean > lc[0].valMean, JSON.stringify(lc.map((p) => p.valMean.toFixed(2))));

console.log(fails === 0 ? "\nALL ENGINE CHECKS PASSED" : `\n${fails} FAILURES`);
process.exit(fails === 0 ? 0 : 1);
