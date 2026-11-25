# Task 4-b — libviz/sklearn-demos.tsx (scikit-learn Library Studio demos)

## What was built

`/home/z/my-project/src/components/libviz/sklearn-demos.tsx` — 1,766 lines, "use client",
9 self-contained interactive demos, ALL computation live from `@/lib/libviz/skengine`
(no hardcoded model outputs, no Math.random — everything seeded).

## The 9 exact exports

1. `TrainTestSplitDemo` — moons/blobs-3 chips, n, test_size (0.10–0.50), seed, stratify
   toggle. Stage: local SVG scatter, train = filled #8189DF, test = hollow #E08BA0,
   legend chips + HTML class-balance table (count + share per class per split) +
   StatChips. Python: train_test_split(..., stratify=y).
2. `RegressionLineDemo` — makeRegression n/noise/seed + residuals toggle. Local SVG:
   indigo points, rose OLS line, dashed residual segments; equation readout
   ŷ = a·x + b with live numbers; StatChips slope/intercept/R²/RMSE. Python:
   LinearRegression().fit/.predict/.score.
3. `ClassificationBoundaryDemo` — moons/blobs chips, LogisticRegression vs KNN chips,
   k slider (1–15 step 2, odd), dataset noise/spread, seed. Decision surface = real
   predictions over a 48×32 grid (run-length merged rects, two-tone translucent);
   binary logistic draws its w·x+b=0 line; blobs uses fitOvrLogistic+predictOvr.
   Accuracy StatChip per spec (logistic = its fit accuracy, knn = knnAccuracy on all).
4. `ClusteringDemo` — makeBlobs nPer/k(2–5 SelectCtl)/spread/seed → kmeansTrace.
   Step player (prev/play/pause/next, 850 ms) through every "assign"/"update" frame:
   points colored by assignment, centroid crosses, update steps show ghost centroid +
   dashed connecting line; inertia/shift chips + converged note (convergedAt).
   Step resets on parameter change via control handlers (no setState-in-effect).
5. `PcaDemo` — makeCorrelated3d n/seed → pca(). Left: local SVG of features x/y with
   the PC1 eigenvector arrow scaled 2·√λ₁ (+ mirrored dashed axis). Right: graphkit
   ScatterPlot of projected PC1/PC2 (surface="paper", fitLine off). BarChart of
   explained-variance ratios with cumulative subs; loadings table (feature → PC1/PC2,
   max-|loading| highlighted in rose); λ chips. Python: PCA(n_components).fit_transform.
6. `ConfusionMatrixDemo` — makeBlobs 3 classes, trainTestSplit 70/30 (stratified),
   fitOvrLogistic on train, predictOvr on test → confusionOf. 3×3 heatmap (HTML
   table, [true][pred], diagonal emerald-emphasized, row % in cells, recall column +
   precision row), per-class precision/recall/F1/support table, accuracy/macro-F1
   chips. Multiclass only (no threshold variant), as specified.
7. `FeatureImportanceDemo` — makeTabular n/seed, fitCart maxDepth 2–6. BarChart
   (horizontal, single indigo tone, sub labels "informative"/"noise" — no fake color
   coding), StatChips accuracy/nodes/depth, ConsoleOut with treeToText (first 14
   lines). Python: DecisionTreeClassifier + feature_importances_ + plot_tree.
8. `LearningCurveDemo` — learningCurveOLS over 7 sizes × seeds [1,2,3]. Chose the
   "clean local SVG" option: PlotSvg with ±1σ translucent bands (bandPathOf) behind
   dashed indigo train mean + solid rose validation mean. Gap/±σ StatChips, noise
   floor math in prose. Python: learning_curve(..., cv=5).
9. `ValidationCurveDemo` — validationCurveKnn over K_GRID 1..15 odd, 5-fold. Graphkit
   LineChart (surface="paper"): train dashed indigo vs CV rose, best-k GkAnnotation
   + readouts + StatChips + live k=1-gap note. Python: validation_curve.

## Shared local helpers (module-private, not exported)

`PlotSvg` (640×420 viewBox, nice 1/2/2.5/5×10^k ticks, gridlines, axis labels,
useId-based clipPath, function-as-child PlotMap), `Dots`, `Cross`, `LgChips`,
`MiniFigure`, `linePathOf`, `bandPathOf`, `classColor`, `f2`, `pct`, `extentOf`,
`padDomain`. Palette constants: INK_INDIGO #8189DF (train/class 0), INK_ROSE #E08BA0
(test/val/class 1/model), + emerald/amber/violet for classes 2-4. StatChips tone
"var(--dv-viz-4)" (sklearn rose). graphkit charts always get surface="paper".

## Verification

- `bunx tsc --noEmit 2>&1 | grep sklearn-demos` → 0 lines (pre-existing errors exist
  in unrelated files, e.g. src/components/deeplearning/home.tsx — NOT mine).
- `bunx eslint src/components/libviz/sklearn-demos.tsx` → clean (fixed one
  react-hooks/set-state-in-effect by moving step-reset into control handlers).
- SSR smoke test (renderToString + PyRunnerProvider, bun): all 9 demos render,
  each with an <svg> stage and the "run real Python" CodePanel.
- Engine sanity runs (bun) tuned defaults: logistic-moons ≈ 0.84 (linear cap story),
  OVR-blobs test acc ≈ 0.97-0.98 with visible off-diagonal errors, kmeans converges
  ~11 Lloyd iters, PCA explained ≈ 0.80/0.14/0.07, cart importances ≈ 0.67/0.31/~0,
  learning curve converges with visible gap, validation curve k=1 CV dip at noise 0.3.

## Notes for the wiring agent (4-x)

- Import all 9 from `@/components/libviz/sklearn-demos`; each takes no props and
  brings its own DemoFrame (lib="sklearn" rose). Wrap the section in
  `<PyRunnerProvider>` (from `@/components/libviz/shared`) — CodePanel needs it.
- Suggested order: split → regression → boundary → clustering → PCA → confusion →
  importance → learning curve → validation curve (prose cross-references assume
  "boundary demo above" / "validation curve below").
- Python panels are genuinely runnable sklearn; TS-engine and Pyodide numbers match
  in structure but not exactly (different RNG streams) — captions say so explicitly.

## API gaps / caveats

- `fitLogistic` is binary-only → for blobs (3 classes) demo 3 uses fitOvrLogistic,
  as intended by the engine's design.
- LineChart has no band support → demo 8 uses the local PlotSvg (the spec's
  "choose ONE, do it cleanly" branch).
- `knnAccuracy` returns NaN on empty test sets — never hit with the slider ranges.
- No other gaps found; every required engine export behaved as documented.
