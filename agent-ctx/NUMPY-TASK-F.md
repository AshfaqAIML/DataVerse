# TASK F — AUTHOR part-f.ts from scratch (5 lessons)

Task ID: **F**. You are authoring `src/content/numpy/part-f.ts` of the NumPy
course, replacing the placeholder completely. Read
`agent-ctx/NUMPY-AUTHORING-BRIEF.md` FIRST and follow it exactly; this file
only pins the specifics. The exemplar is `src/content/numpy/part-a.ts`
(lessons ~250-400 lines each — target that depth).

## Part metadata (use these, then write the description in the same voice)

- letter: "F"
- title: "Mathematics and Statistics: The Number Workhorses"
- tagline: "Elementwise math, the function toolbox, statistics, aggregations and counting — every function with its card"
- description: 3-6 sentences covering: elementwise arithmetic complete
  (operators, floor division, in-place ops and their dtype rules), the math
  function toolbox (roots, exponentials, logs, rounding, clipping),
  statistics (centers and spread, weighted averages, percentiles,
  correlation), aggregations along axes (sum, prod, cumsum, argmin/argmax,
  any/all, keepdims), and counting/binning (bincount, histogram, digitize).
  Mention machine-verified outputs.

## The pinned syllabus (verifier-enforced)

`F: ["f-01", "f-02", "f-03", "f-04", "f-05"]`

## Lesson briefs

**f-01 — "Elementwise Arithmetic, Complete"** (kind: "concept")
`+ - * / // % **` on arrays and scalars; true division ALWAYS float64 (even
int/int — the Python-2 refugee note); floor division and mod on negatives
(the sign rules, verified); `divmod` via np.divmod; integer ** negative
power raises (capture the real error); comparisons return BOOLEAN arrays
(and chained comparison `0 < a < 1` raises — cross-ref e-03); in-place
operators: `a += 1` on int array is fine, `a += 1.5` raises
UFuncOutputCastingError (capture the real line) — same-precision rule for
in-place; `+=` on a VIEW mutates the base (one-line recap of d-03 with a
proof). functionDoc cards: `np.divmod`, `np.floor_divide` or `np.mod` (1-2).
arrayViz: optional 1 (`explore` on a quotient grid).

**f-02 — "The Math Function Toolbox"** (kind: "concept")
The everyday toolbox: `np.abs`, `np.sign`, `np.sqrt` (int array → float64 —
prove), `np.cbrt`, `np.exp`, `np.log` (and log2/log10), `np.log1p` /
`np.expm1` (the precision pair — prove log1p(1e-9) beats log(1 + 1e-9) with
a printed comparison), `np.power`, `np.hypot`, `np.degrees`/`np.radians`,
`np.arctan2` (angle of a point — grid of atan2 values), the rounding family
`np.round` (banker's rounding to EVEN — prove round(2.5) == 2.0 and
round(3.5) == 4.0, the genuine surprise), `np.floor` / `np.ceil` /
`np.trunc` (and floor vs trunc on negatives), and `np.clip` (the data
cleaner's best friend — recap its cameo in d-04). functionDoc cards:
`np.round`, `np.clip`, `np.log1p` or `np.exp` (3+).
arrayViz: >= 1 (`explore` on a rounded/clipped grid, labels showing
before/after values in the caption).

**f-03 — "Statistics: Centers and Spread"** (kind: "concept")
Centers: `np.mean`, `np.median` (mean vs median under a skew — one honest
example), `np.average` WITH weights (the weighted GPA pattern — and the
weighted mean must lie between min and max, verified). Spread: `np.var` /
`np.std` and the **ddof** story (ddof=0 default — the population formula;
why pandas' default differs; compute both and show the difference), `np.ptp`
(range), `np.percentile` / `np.quantile` (quartiles, the
linear-interpolation default, IQR = q75 - q25 computed and verified), min/
max (already met in aggregations — here as order statistics), `np.corrcoef`
(the 2x2 correlation matrix of two variables, read it aloud: diagonal 1,
off-diagonal r) and `np.cov` (mention; the matrix view). All on small
deterministic datasets with realistic flavor (prices, temperatures).
functionDoc cards: `np.mean`? — NO (too trivial alone); cards:
`np.average`, `np.std`, `np.percentile`, `np.corrcoef` (4).
arrayViz: >= 1 `axis` mode (mean along axis 0 vs axis 1 on the lesson's
dataset grid).

**f-04 — "Aggregations: Folding Arrays Along Axes"** (kind: "concept")
The full axis story (e-02 previewed keepdims — now own it): `np.sum` /
`a.sum()` (method form), axis=0 collapses ROWS (one value per column),
axis=1 collapses columns, axis=None (the default) collapses everything,
`keepdims=True` keeps the axes alive as 1s for broadcasting; `np.prod`;
`np.cumsum` / `np.cumprod` (running totals — the cumulative revenue
pattern); `np.argmin` / `np.argmax` (WHERE, not what — plus
`np.unravel_index` to turn a flat argmax into a [row, col]); `np.any` /
`np.all` (with axis; the "did any day exceed the limit" pattern);
counting = sum of booleans (bool sums accumulate as int64 — prove the
dtype), `np.count_nonzero`; `sum(dtype=...)` for float32 accumulation
(why float32 sums drift — small verified demo); `initial=` in min/max
(careful: use it in ONE honest example). functionDoc cards: `np.sum`
(with dtype/keepdims/initial params), `np.cumsum`, `np.argmax`,
`np.any` (4).
arrayViz: >= 1 `axis` mode block with ops sum/mean/max on a 3x4 grid (this
is the axis lesson's centerpiece).

**f-05 — "Counting and Binning"** (kind: "concept")
The data-analysis finishers: `np.unique` with `return_counts=True` (the
value-counts idiom; cross-ref Part G for its full treatment), `np.bincount`
(integers only! bins 0..max — the hit-counter; with `weights=` for money
per category; minlength), `np.histogram` (edges are boundaries, last bin
is CLOSED — prove which bin contains the max value; density vs counts as a
callout), `np.digitize` (which bin does each value fall into — with
right= semantics), a small "receipt analysis" run: category ids → bincount
→ revenue per category with weights → market share percentages printed.
functionDoc cards: `np.bincount`, `np.histogram`, `np.digitize` (3).
arrayViz: >= 1 (`explore` on a small count grid or `axis` mode summing
per-category).

## Minimums for this task

- functionDoc cards: >= 12 across the part (list above has ~15 candidates).
- arrayViz blocks: >= 2, at least one `axis` mode.
- 12 exercises `f-b1..f-b4`, `f-i1..f-i4`, `f-a1..f-a4` in this order.
- 8 assessment questions `f-as-1..f-as-8`.
- 1 project: brief >= 200 chars, 5-8 requirements, 5-8 steps, runnable
  starter, concepts, optional extension.

## Project idea (you may adapt): "The Sensor Dashboard"

A deterministic 5-sensor x 24-hour matrix (formula-built): per-sensor
mean/std/min/max, the global peak with its [sensor, hour] location via
argmax + unravel_index, z-scores and anomaly counting (|z| > 2), hour-of-day
totals (axis story), a revenue-style bincount over severity buckets built
with digitize, and a compact printed report — every number verified.

## Determinism notes

- No randomness. Round printed floats sensibly (np.round(x, 2)) so outputs
  are stable and readable; exact float reprs ARE deterministic on this
  machine — but rounding keeps prose honest against platform differences
  in prose claims. Avoid printing long float tails in tables.

## Definition of done (report all)

1. `bun scripts/verify-numpy-outputs.ts --fix F` then
   `bun scripts/verify-numpy-outputs.ts F` TWICE — both green.
2. `bunx tsc --noEmit` — no errors point at part-f.ts.
3. `bunx eslint src/content/numpy/part-f.ts` clean.
4. Report: line count, lessons, functionDoc count, arrayViz count,
   exercises, verification totals (checked/passed), deviations.
