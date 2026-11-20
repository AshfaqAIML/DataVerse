# The Visual Library — 31 Interactive Demonstrations (delivered)

## What was built

A sophisticated visual learning environment: **31 reusable, interactive visualization
components** across three domains, plus **The Visual Library** — a browsable home at
`#/visuals` with search, domain filters, and a focused reading view at `#/visuals/<id>`
(breadcrumb, prev/next, related grid). Cross-linked from the Resources mega menu, the
mobile sheet, the footer, and the Learning Laboratories hub.

## Architecture

```
src/lib/viz/
  stats.ts   statistics engine (pure, tested)
  ml.ts      ML engine: datasets, kNN, logistic GD, split, confusion/ROC/AUC,
             permutation importance (pure, tested)
src/components/viz/
  core.tsx        shared primitives: VizCard, VizSlider, Seg, Readouts, Legend,
                  Plane (labelled coordinate plane), Tip, usePlaneDrag/Hover, palette
  math-viz.tsx    8 algebra/geometry components
  math-viz2.tsx   5 calculus components
  stats-viz.tsx   10 statistics components
  ds-viz.tsx      8 data-science components
  registry.ts     the catalogue (id, domain, blurb, concepts, tags, component)
  library.tsx     hub + focused view
tests/unit/visual-library.test.ts   40 known-value correctness tests
```

Reuses platform engines instead of duplicating: the math expression engine
(`src/lib/mathcourse/expr.ts`), linalg (`linalg.ts`), broadcasting rules
(`numpycourse/vizlogic.ts`), and the design system tokens.

## The 31 components

Mathematics (13): coordinate-plane, function-grapher (safe expression parser +
parameter sliders + hover trace), straight-line, parabola (vertex/discriminant/
focus/directrix), vectors (drag two arrows; sum/diff/dot/angle), matrix-transform
(editable 2×2; det/inverse; transformed grid), matrix-multiply (hover-cell dot-product
anatomy), transformations (rotation/scale/shear/translate composite matrix),
derivatives (f + f′), tangent-line (linear approximation error), gradient (contours +
gradient field + draggable ∇f point), integrals (4 Riemann methods vs Simpson exact),
optimization (3-D isometric surface + contours + real gradient descent, momentum,
divergence).

Statistics (10): histogram, box-plot (add & drag points; fences/outliers live),
probability-distributions (6 families, pmf/pdf + cdf), normal-distribution (shaded
probability, z-scores, 68-95-99.7), sampling (CLT simulation, batched draws),
confidence-intervals (100 intervals, coverage vs nominal, z/t), hypothesis-testing
(draw real samples; statistic/rejection region/p-value/Type I-II), correlation
(drag points, outlier effect on r), regression (OLS re-fit live, literal squared
residuals), probability-experiments (coin/die/dice/urn; law of large numbers).

Data Science (8): data-table (sort/filter/column profiles), dataframe (pandas-style
shape/dtypes/head-tail/describe/isna), arrays (1-D to 3-D indexing + slice views),
broadcasting (rule engine + exact error), algorithms (5 sort algorithms as real
execution traces with pseudocode line tracking + compare/write counters),
decision-boundaries (real kNN and logistic-regression training, train/test split,
misclassification rings), confusion-matrix (threshold sweep, metrics, ROC + AUC),
feature-importance (permutation importance, real re-trains).

## Correctness discipline

- `stats.ts` special functions are machine-precision: erf via regularized incomplete
  gamma, Φ⁻¹ by bisection on that CDF (verified against Python: Φ⁻¹(0.975)=1.959963984,
  Φ⁻¹(1e-10)=−6.3613409), Student-t via incomplete beta (tQuantile(0.975,29)=2.0452296).
- 40 bun tests against closed forms and scipy/math.lgamma references — Anscombe I
  statistics, type-7 quantiles, 1.5·IQR fences, z/t intervals and tests, ROC AUC
  cases, kNN/kNN-grid agreement, logistic separation, permutation importance
  informative-vs-noise separation, broadcasting rule outcomes.
- One real bug found and fixed by the tests: the one-sample test critical value used
  Φ⁻¹(0.5+α) instead of Φ⁻¹(1−α) (also fixed in the HypothesisViz region display).
- All simulations are seeded (mulberry32) and reproducible; the UI shows the seed.

## Visual quality & verification

- One visual language via core.tsx: labels, legends, axis titles, tooltips, readout
  chips; theme-aware (currentColor ink; brand hues tuned for both themes).
- Responsive SVG planes (viewBox scaling), aspect-appropriate layouts, two-column
  grids on lg. Performance: all heavy computation in useMemo over stable deps;
  sampling sims batched (rAF/240-pt progress decimation); no recharts overhead.
- VLM-audit iterations caught and fixed: unlabeled scrub slider, low-contrast bar
  labels, rotated y-label clipping, search placeholder truncation, 3-D mesh overflow
  (now normalised-height + framed panel), unbalanced panel heights, legend swatch
  shape. Final scores: 8.5–9/10 per page; interactions verified by Playwright
  (drag → readouts change, search filters, prev/next, cross-links).

## Integration

- Routes `#/visuals`, `#/visuals/<id>` in page.tsx (wide max-w-7xl container).
- Shell: ShellRoute `"visuals"`, Resources ▸ Practice entry, footer link.
- LabsHub: full-width cross-link card under the lab grid.

## Verification gates

- `bun test`: **213 pass, 0 fail** (173 pre-existing + 40 new).
- `npx tsc --noEmit`: no new errors (pre-existing ones untouched, verified on HEAD).
- `npx eslint` on all new files: clean (react-compiler rules included).
- `bun run build`: production build succeeds.
