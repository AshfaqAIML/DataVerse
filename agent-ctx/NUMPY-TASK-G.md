# TASK G — AUTHOR part-g.ts from scratch (3 lessons)

Task ID: **G**. You are authoring `src/content/numpy/part-g.ts` of the NumPy
course, replacing the placeholder completely. Read
`agent-ctx/NUMPY-AUTHORING-BRIEF.md` FIRST and follow it exactly; this file
only pins the specifics. The exemplar is `src/content/numpy/part-a.ts`
(lessons ~250-400 lines each — target that depth; 3 lessons here can run
richer, ~350-420 lines).

## Part metadata (use these, then write the description in the same voice)

- letter: "G"
- title: "Sorting, Searching and Set Logic"
- tagline: "Ordering data, finding things fast, and asking membership questions — without loops"
- description: 3-6 sentences covering: sorting (sort, argsort, lexsort,
  stability and kinds), partial ordering (partition/argpartition — top-k
  without paying for a full sort), searching (where revisited in full,
  nonzero/argworth shapes, searchsorted on sorted data), and set logic
  (unique with all its returns, isin, the intersect/union/difference
  family). Mention machine-verified outputs.

## The pinned syllabus (verifier-enforced)

`G: ["g-01", "g-02", "g-03"]`

## Lesson briefs

**g-01 — "Sorting: sort, argsort and lexsort"** (kind: "concept")
`np.sort` returns a COPY (vs `a.sort()` which sorts in place — prove the
copy with shares_memory); sorting along axes on a 2-D (each row sorted, vs
axis=0 each column); negative values first automatically; the "sort by
magnitude" trick `np.sort(np.abs(x))` vs sorting keys made from -x
(descending order via reversing or via negation — both shown);
`np.argsort` — the INDEX dance (sorted values = x[x.argsort()], proven);
`np.lexsort` (sort keys LAST-first — the surprising argument order —
multi-key: sort people by score, breaking ties by name; keys are given
as (name_key, score_key) and the LAST key is primary — PROVE it in a
verified block with a tie present); `kind=` (stable vs quicksort — show
`kind="stable"` keeping tied elements' original order, proven with
duplicate values); sorting with NaN (NaNs go LAST — verified) cross-ref
Part I. functionDoc cards: `np.sort`, `np.argsort`, `np.lexsort` (3).
arrayViz: >= 1 — `slice` mode where selections walk the visit order of an
argsort on a small 1-D or a row of a grid (cells in sorted-visit order),
teaching "argsort visits positions, not values".

**g-02 — "Partial Order: partition and argpartition"** (kind: "concept")
Top-k without a full sort: `np.partition` (the k-th smallest lands at
position k, everything smaller left of it, everything larger right —
ORDER WITHIN SIDES IS NOT GUARANTEED; prove with an example and say it out
loud); `np.argpartition` (indices version — the top-5 pattern: take the
last 5 of the partitioned order, then sort JUST those 5 with the g-01
tools — the idiom every leaderboard uses); median via partition (mention
as O(n) idea); kth can be a sequence (all thresholds at once — small
demo); nearest-k pattern: distances → argpartition → gather (ties to
Part D fancy indexing and Part H norms — a small warm-up with a 4-point
dataset, deterministic). functionDoc cards: `np.partition`,
`np.argpartition` (2).
arrayViz: optional 1 (`explore` on a partitioned row with a caption
teaching "the pivot sits, sides are chaos").

**g-03 — "Searching and Set Logic"** (kind: "concept")
`np.where` in BOTH forms (one-branch from e-03 gets its full card: the
two-branch vectorized if/else — replacements, not filters, cross-ref d-04
masks); `np.nonzero` (returns a TUPLE of index arrays, one per axis — the
shape surprise vs np.argwhere which lays out coordinates as rows; both
verified); `np.count_nonzero`; `np.searchsorted` (binary search on a
SORTED array: where would this value land; side="left"/"right" with
duplicates — prove the difference; the "count below threshold" pattern
idx = searchsorted(sorted, x) gives the count); `np.unique` (the full
treatment: return_index, return_inverse, return_counts — axis=None only
for the inverse — the value-counts idiom cross-ref f-05);
`np.isin` (membership per element — `np.in1d` is REMOVED in NumPy 2,
say so and use isin); the set family on 1-D: `np.intersect1d`,
`np.union1d`, `np.setdiff1d`, `np.setxor1d` (each with one verified
example and a when-to-use note). functionDoc cards: `np.searchsorted`,
`np.unique`, `np.isin`, `np.intersect1d` (4).
arrayViz: >= 1 — `slice` mode teaching searchsorted's insertion positions
on a sorted row (cells = the positions where new values would land), or
the where-two-branch replacing cells.

## Minimums for this task

- functionDoc cards: >= 9 (sort, argsort, lexsort, partition, argpartition,
  searchsorted, unique, isin, intersect1d).
- arrayViz blocks: >= 2.
- 12 exercises `g-b1..g-b4`, `g-i1..g-i4`, `g-a1..g-a4` in this order.
- 8 assessment questions `g-as-1..g-as-8`.
- 1 project: brief >= 200 chars, 5-8 requirements, 5-8 steps, runnable
  starter, concepts, optional extension.

## Project idea (you may adapt): "The Leaderboard Engine"

A deterministic competition dataset (players with scores, levels, regions
— small, hand-built): the full ranking (lexsort with tie-breakers), the
top-3 per region (argpartition + gather + sort), "how many players scored
below X" (searchsorted on the sorted scores), dedup check-ins (unique with
counts), and a head-to-head membership report (isin). Every number
verified.

## Determinism notes

- All data hand-built or formula-built. Where side-order of a partition is
  involved, DO NOT print the raw partitioned array as a "sorted" claim —
  print it as "partitions are correct: True" via checks, or print values
  that happen to be deterministic because you then sort the sides. A raw
  np.partition print IS deterministic on this machine (same algorithm
  every run) — it is allowed; just never CALL it sorted in prose if it
  is not.

## Definition of done (report all)

1. `bun scripts/verify-numpy-outputs.ts --fix G` then
   `bun scripts/verify-numpy-outputs.ts G` TWICE — both green.
2. `bunx tsc --noEmit` — no errors point at part-g.ts.
3. `bunx eslint src/content/numpy/part-g.ts` clean.
4. Report: line count, lessons, functionDoc count, arrayViz count,
   exercises, verification totals (checked/passed), deviations.
