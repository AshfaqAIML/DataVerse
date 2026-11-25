# Task 4-c — libviz/plotting-demos.tsx (plotting Library Studio demos)

Sibling records: `4-a-pandas-demos.md` (pandas), `4-b-sklearn-demos.md` (sklearn).
This file completes the plotting third of the Library Studio demo suites.

## What was built

`/home/z/my-project/src/components/libviz/plotting-demos.tsx` — "use client",
**2,288 lines**, **7 exported prop-less demo components** (one per chart family),
each with: matplotlib / seaborn / plotly variant chips, family-specific live
parameter controls, an interactive premium preview (graphkit where possible,
compact local SVG where the kit has no equivalent), and a code panel that changes
with BOTH the variant and the parameters.

## The 7 exact exports

1. `DistributionsDemo` (01/07) — bins 5–40, overlay-both-cohorts toggle, rug ticks
   toggle. Preview: local `OverlayHist` SVG (two translucent histograms, shared
   bins, per-group μ lines, rug strip, hover tooltip with REAL bin counts) + graphkit
   `BoxPlot` by cohort underneath. Code: `plt.hist` / `sns.histplot(kde=True,
   palette="pastel")` + conditional `sns.rugplot` / `px.histogram(marginal="rug")`.
2. `RelationshipsDemo` (02/07) — noise multiplier 0.2–2.0× (σ $4.4k), points 30–90
   (first n of the seeded sample), colour-by-channel toggle. Preview: graphkit
   `ScatterPlot` with real OLS per group (dashed) + pooled slope/intercept/r/r²
   chips. Code: `plt.scatter` + `np.polyfit` / `sns.regplot` / `px.scatter`.
3. `ComparisonsDemo` (03/07) — grouped/stacked chips, sort-by-total toggle.
   Preview: local `GroupedStackedBars` SVG (hover → full breakdown + total).
   Code: `plt.bar` with `bottom=` vs offset arithmetic (both branches emitted with
   `mode =` literal) / seaborn barplot + pivot-stacked comment / `px.bar(barmode=…)`.
4. `CategoriesDemo` (04/07) — bar vs Cleveland dot-plot chips, horizontal toggle,
   sort toggle, top-N slider (4–8). Preview: graphkit `BarChart` (single hue) or
   local `DotPlot` SVG (line-from-zero + dot per row). Code: `plt.barh` / dot-plot
   hlines+plot branch / `sns.barplot` / `px.bar(orientation="h")`.
5. `TrendsDemo` (05/07) — rolling window 3–30, raw-line toggle, ±1σ band toggle.
   Preview: graphkit `LineChart`: raw (dashed translucent) + rolling mean (amber) +
   ±1σ envelope as two dashed `color-mix` series; readouts incl. empirical in-band
   share (computed). Code: `plt.plot` + trailing mean via `np.convolve(..., "valid")`
   with ddof=1 correction (pandas `rolling` spelling in comments) / `sns.lineplot` +
   pandas rolling / `px.line`.
6. `CorrelationsDemo` (06/07) — pearson/spearman chips (both really computed;
   spearman = Pearson of average ranks), diverging-scale toggle. Preview: graphkit
   `Heatmap` (showValues, domain [-1,1] when diverging). Code: `plt.imshow` +
   colorbar + double-argsort ranks for spearman (no scipy needed) /
   `sns.heatmap(annot=True)` / `px.imshow`.
7. `MultivariateDemo` (07/07) — colour-by-species toggle, multi-select feature
   chips (2–4, min enforced). Preview: local `PairsGrid` (n×n mini-scatter cells,
   diagonal = overlaid mini histograms, live pooled Pearson r in every corner) +
   species legend + Simpson chips (pooled r vs within-setosa r). Code: matplotlib
   manual `subplots(k, k)` loop (runnable without pandas) with the
   scatter_matrix/pairplot/px.scatter_matrix one-liners referenced in comments.

## Deterministic data (one mulberry32 + one gauss, no Math.random)

`EXAM` (140 scores, seed 11: μ 73.9/47.6, sd 6.8/10.4) · `AD` (90 campaigns, seed 23:
slope 2.53, pooled r 0.83, 29/32/29 per channel) · `REVENUE` (4 quarters × 3 lines,
seed 31, year totals 1002/803/482) · `CATEGORIES` (8 tracks, seed 17) · `TRAFFIC`
(90 days, seed 77, OLS trend 3.23/day) · `METRIC_COLS` (150 × 6 two-factor model,
seed 52 → ad×sessions r 0.94, order×returns −0.52, conv×order 0.57, near-zero cells
present) · `IRIS` (3 species × 50 × 4 features, seed 33 → pooled petal r 0.96 vs
within-setosa 0.55 — the Simpson lesson). All stats on screen (OLS, rolling mean/std,
in-band share, Pearson AND Spearman matrices, every pairs-plot corner r) computed
in-file; explanations interpolate those live numbers.

## Quality gates (all verified)

- `bunx tsc --noEmit 2>&1 | grep plotting-demos` → **empty (0 errors)**.
- `bunx eslint src/components/libviz/plotting-demos.tsx` → **clean** (0 problems;
  converted 4 code-builder `useMemo`s to plain consts to satisfy
  `react-hooks/preserve-manual-memoization`, which the reference files also trip).
- SSR smoke test (bun + react-dom/server, wrapped in `PyRunnerProvider`): all 7
  demos render, 0 numeric NaNs (the two "NaN" hits are the prose word).
- Python validation: extracted all 21 code panels (7 demos × 3 variants, incl.
  rug=true path) → `ast.parse` OK on all; the 7 matplotlib programs were EXECUTED
  with real numpy/matplotlib (Agg) — all run, print expected stats, draw figures.
  Fixed-data demos (03/04) match the preview digit-for-digit (Python year totals
  1002/803/482 = preview); random-data demos land close (different PRNG stream —
  stated in the matplotlib caption).
- dev.log tail: the current `GET / 500` is `@/lib/dlcourse/types` missing from
  `src/components/deeplearning/home.tsx` (another task's in-flight work, unrelated).
  plotting-demos.tsx is not yet imported by any route — the section page is
  another task's job. **The section page MUST wrap these demos in
  `<PyRunnerProvider>` (CodePanel requires it — same contract as numpy/pandas).**
- matplotlib tab: `packages={["matplotlib"]}` (runnable in-browser, n ≤ 150, complete
  imports/figsize/labels/plt.show). seaborn/plotly tabs: `packages={[]}` + the
  mandated caption ("…not bundled in the browser engine — run this on your own
  machine; the interactive preview shows the design").

## API gaps / deviations (reported, not faked)

1. **Demo 5 matplotlib tab cannot import pandas** (`packages` must be exactly
   `["matplotlib"]` per the brief, so `import pandas` would fail in-browser).
   The rolling mean/std are computed with `np.convolve` (exact trailing window,
   ddof=1 adjustment = pandas `rolling.std()`), and the pandas spellings
   (`s.rolling(W).mean()/.std()`) appear as comments. Numbers match the preview.
2. **Demo 7 matplotlib tab** uses the manual `plt.subplots(k, k)` loop instead of
   `pd.plotting.scatter_matrix` — same packages constraint; the one-liner
   equivalents for pandas/seaborn/plotly are referenced in a comment block.
3. **LineChart has no band/fill API** → the ±1σ band is drawn as two dashed
   envelope series using `color-mix(in srgb, … %, transparent)` strokes (labelled
   "mean + 1σ"/"mean − 1σ" in the legend); the plotly/seaborn code shows the real
   `fill_between`/`fill="tonexty"` spellings.
4. **BarChart has no stacked mode and Histogram cannot overlay two groups** → per
   the brief's explicit allowance, two compact local SVG renderers were written
   (`GroupedStackedBars` ~145 lines, `OverlayHist` ~135 lines, both with hover
   tooltips, axes, keyboard focus and aria labels). A `DotPlot` (~70) and
   `PairsGrid`+`PairsCell` (~130) cover the families with no graphkit equivalent.
5. **`ChipsCtl` has no `hint` prop** (found via tsc) — the method-chip guidance
   lives in the explanation prose instead.
6. **File length 2,288 lines vs the ~1,400–1,900 guideline**: per-demo bodies are
   167–202 lines (inside the 140–200 band); the overage is the shared deterministic
   engine (PRNG/stats ~180), the seven seeded datasets (~180) and the four local
   SVG renderers (~580). Trimming further would mean dropping tooltips, rug, a11y
   or live-stat features, so it was kept and reported.
7. `Heatmap` diverging ramp is rose→neutral-dark→indigo; with `domain=[-1,1]` the
   midpoint lands on r=0 as intended. Sequential mode uses the auto domain so the
   sign-boundary loss is visible (that IS the teaching point of the toggle).
