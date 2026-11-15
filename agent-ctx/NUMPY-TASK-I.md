# TASK I — AUTHOR part-i.ts from scratch (5 lessons)

Task ID: **I**. You are authoring `src/content/numpy/part-i.ts` of the NumPy
course, replacing the placeholder completely. Read
`agent-ctx/NUMPY-AUTHORING-BRIEF.md` FIRST and follow it exactly; this file
only pins the specifics. The exemplar is `src/content/numpy/part-a.ts`
(lessons ~250-400 lines each — target that depth).

## Part metadata (use these, then write the description in the same voice)

- letter: "I"
- title: "Random Numbers and Missing Data"
- tagline: "Reproducible randomness with the modern Generator — and honest analysis when values go missing"
- description: 3-6 sentences covering: the modern Generator API
  (default_rng, seeds, reproducible streams), the distribution toolkit
  (integers, uniform, normal, poisson, binomial, exponential — with the
  law-of-large-numbers behavior you can VERIFY), sampling and shuffling
  (choice with weights, train/test splits, the bootstrap), the missing-data
  half: NaN and its rules (float-only, self-inequality, poisoning
  arithmetic), and NaN-safe statistics and cleaning pipelines. Mention
  machine-verified outputs and seeded determinism.

## The pinned syllabus (verifier-enforced)

`I: ["i-01", "i-02", "i-03", "i-04", "i-05"]`

## IMPORTANT determinism privileges of THIS part

Seeded `np.random.default_rng(<fixed seed>)` IS deterministic and is
ALLOWED and ENCOURAGED here (and only here). Always use FIXED seeds
(0, 42, 7...). The same seed must produce the same stream — make that the
FIRST verified claim of i-01. No `random`-module mixing; no unseeded
anything, ever, in a verified block.

## Lesson briefs

**i-01 — "Random Numbers, Done Right"** (kind: "concept")
The two eras: legacy `np.random.seed`/`np.random.rand` (global state, the
legacy mess — teach to READ it, not to write it) vs the modern
`rng = np.random.default_rng(seed)` Generator (PCG64 underneath, its own
stream, no global state). Same seed → same stream (verified: two
`default_rng(42)` objects produce identical arrays, `np.array_equal`
True). Different seeds → different arrays (also verified True for
inequality). Seeding strategy: a seed per experiment, logged in the report
(the reproducibility discipline); streams for parallel work are mentioned
as a callout only. `rng` is consumed in ORDER — calling integers twice
gives DIFFERENT draws (verified), while re-creating the rng replays them.
functionDoc cards: `np.random.default_rng` (1). arrayViz: >= 1 `explore`
on a small drawn grid with a caption about "a seed is a promise".

**i-02 — "The Distribution Toolkit"** (kind: "concept")
`rng.integers` (low, high, endpoint semantics — verify half-open default);
`rng.random` (uniform [0, 1)); `rng.normal(loc, scale)` — scale is the
STANDARD DEVIATION not the variance (the classic slip — call it out);
`rng.standard_normal`; `rng.uniform(low, high)`; `rng.poisson(lam)`
(counts! integers); `rng.binomial(n, p)`; `rng.exponential(scale)`. For
each: one verified draw with a fixed seed AND the law of large numbers —
sample mean of 100_000 draws vs the expected value, printed side by side
with the absolute error (deterministic given the seed; round the error to
keep prose honest). Choosing distributions by STORY: counts → poisson,
waiting times → exponential, measurement noise → normal, bounded → uniform.
functionDoc cards: `rng.integers` (name "rng.integers"), `rng.normal`,
`rng.poisson` or `rng.binomial` (3).
arrayViz: optional 1 (`axis` mode on drawn samples per "site").

**i-03 — "Sampling, Shuffling and Permutations"** (kind: "concept")
`rng.choice` (with/without replacement, `p=` weights — a weighted die
rolled 10 times, verified; weights must sum to 1 — capture the REAL error
when they don't); `rng.shuffle` (IN PLACE on the array — before/after
verified) vs `rng.permutation` (returns a shuffled COPY, original
untouched — prove with array_equal); permuting ROWS of a matrix via
`rng.permutation(len(X))` as an index (the shuffle-a-dataset pattern);
the train/test split idiom (perm = rng.permutation(n); train = data[perm[:8]],
test = data[perm[8:]] — shapes verified); the bootstrap: resample WITH
replacement (rng.integers(0, n, n) indexing), take the mean, repeat 1000
times (seeded), report the 2.5th and 97.5th percentiles of the bootstrap
means — a real confidence interval, deterministic under the seed.
functionDoc cards: `rng.choice`, `rng.permutation` (2).
arrayViz: >= 1 (`slice` mode walking a train/test split over a small
dataset's cells, or `explore` on a resampled-with-duplicates row).

**i-04 — "Missing Data: NaN and Its Rules"** (kind: "concept")
`np.nan` is a float64 VALUE (nan + 1 = nan — verified); NaN is not equal
to ITSELF (`np.nan == np.nan` is False — the door to np.isnan); NaN cannot
live in an integer array (int array assignment of nan — capture the REAL
error or the silent float-upcast, run it and report what 2.0.2 actually
does); NaN poisons: sum/mean of a NaN-containing array is nan (verified);
np.sort puts NaN LAST (verified — cross-ref g-01); `np.isnan` /
`np.isinf` / `np.isfinite` (inf from 1/0-land: np.inf arithmetic, inf -
inf = nan — verified); counting missing (`np.isnan(x).sum()`); None in
np.array → object dtype (the heterogeneity escape hatch, and why you
should not drive it); NaN in comparisons: `x > 0` is False for NaN (verify
— it poisons quietly in masks: `x[np.isnan(x)] = 0` BEFORE filtering is
the discipline). functionDoc cards: `np.isnan`, `np.isfinite` (2).
arrayViz: >= 1 — `explore` on a grid whose caption teaches "the three
broken cells" (data can contain NaN values; the grid renders them as
NaN — keep it small and make the caption carry the teaching).

**i-05 — "NaN-safe Statistics and Cleaning Pipelines"** (kind: "concept")
The nan-prefixed family: `np.nanmean` / `np.nansum` / `np.nanstd` /
`np.nanmedian` / `np.nanpercentile` (each drops NaN before reducing —
verify against a manual mask-based computation, allclose); all-NaN slice
warning: nanmean on an all-NaN array emits a RuntimeWarning to stderr and
returns nan — the verifier compares STDOUT only, but keep the demo honest:
use `warnings.catch_warnings` or np.errstate as appropriate and note the
behavior in prose; `np.nan_to_num` (nan → 0, posinf/neginf targets —
the panic button, verified); building a cleaning pipeline on a small
sensor grid with 3 NaNs: count missing per column, drop rows where
ANY value is missing (`~np.isnan(X).any(axis=1)` — the mask discipline
from d-04 paying off), fill remaining strategy: column nanmean via
broadcasting (np.where + nanmean with keepdims), and print a before/after
report; `np.errstate` (turning floating warnings off/on around a known-
poisonous computation — one verified example).
functionDoc cards: `np.nanmean`, `np.nan_to_num`, `np.errstate` (3).
arrayViz: optional 1.

## Minimums for this task

- functionDoc cards: >= 11 (default_rng, integers, normal, poisson,
  choice, permutation, isnan, isfinite, nanmean, nan_to_num, errstate).
- arrayViz blocks: >= 3.
- 12 exercises `i-b1..i-b4`, `i-i1..i-i4`, `i-a1..i-a4` in this order.
- 8 assessment questions `i-as-1..i-as-8`.
- 1 project: brief >= 200 chars, 5-8 requirements, 5-8 steps, runnable
  starter, concepts, optional extension.

## Project idea (you may adapt): "The A/B Test, Honestly"

Seeded A/B experiment: two groups (control n=120, treatment n=120) drawn
from normal distributions with a small true lift; report observed means
and the naive difference; bootstrap the difference in means (2000
resamples, seed 7) → 95% CI via percentiles; verdict line printed
("CI excludes zero: True/False"); then corrupt some values with NaN and
re-run the pipeline nan-safely. Fully deterministic under the seed.

## Definition of done (report all)

1. `bun scripts/verify-numpy-outputs.ts --fix I` then
   `bun scripts/verify-numpy-outputs.ts I` TWICE — both green (two runs
   also prove your seeds are stable).
2. `bunx tsc --noEmit` — no errors point at part-i.ts.
3. `bunx eslint src/content/numpy/part-i.ts` clean.
4. Report: line count, lessons, functionDoc count, arrayViz count,
   exercises, verification totals (checked/passed), deviations.
