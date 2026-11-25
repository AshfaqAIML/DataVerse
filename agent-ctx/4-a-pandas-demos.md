# Task 4-a — pandas-demos.tsx (Library Studio / DataVerse Academy)

## What was built
`/home/z/my-project/src/components/libviz/pandas-demos.tsx` — "use client" file, **2839 lines**, **14 exported demo components**, all prop-less and self-contained, following the numpy-demos.tsx reference pattern (DemoFrame + controls + viz + runnable code + explanation).

## Canonical data (defined once at top of file, reused)
- `SALES_ROWS` / `SALES: Frame` — the exact 10-row table from the brief (duplicate row 9, NaN units row 4, NaN returned rows 3/6).
- Side data: `ORDERS`/`PRICES` (4+4 overlapping keys) for merge; `JOIN_LEFT`/`JOIN_RIGHT` (months, indexed) for join; `WIDE` (region × units/revenue, the region-level groupby of SALES) + engine-derived `LONG` for reshaping; `DIRTY_ROWS` (whitespace/case, "1,200"/"$840.50" strings, -999/"?"/"N/A" sentinels, 82° outlier) for cleaning.

## The 14 exports
1. `DataFrameAnatomyDemo` — SALES table, index-rail overlay, dtypes console (engine `df.dtypes` + `frameToRepr`), spotlit column, cell readout, shape chips.
2. `SeriesDemo` — column → Series strip (local `SeriesStrip`), vectorised ops (×price, +10, >N via `filterNumeric` mask), NaN propagation readout.
3. `RowColumnSelectionDemo` — 4 accessor modes; loc (inclusive) vs iloc (exclusive) side-by-side on the same numbers with kept-row marking + callout; uses `locRows`/`ilocRows`/`selectCols`.
4. `FilteringDemo` — condition builder (col/op/value), mask strips (local `MaskStrip`), second condition + `combineMasks` and/or, `applyMask` result.
5. `SortingDemo` — `sortFrame` with secondary key; source→new-position map strip; tie groups callout; kind="stable"/na_position teaching.
6. `GroupByDemo` — split/apply/compose cards (`groupBy` + `takeRows` + rowTone per group, `valueCounts` sizes), `aggregateGroups` combine table (Series indexed by group key).
7. `AggregationsDemo` — `aggregateValues`/`meanSteps`/colOf; mean = sum÷count strip; median sorted strip w/ middle marked; std deviation bars; NaN-skip chips.
8. `MergingDemo` — `mergeFrames` how chips; source tables w/ survivor marking; static key-matching chips; pairing ledger from `pairs`; result w/ `_merge` highlighted; row-count chips.
9. `JoiningDemo` — index-labelled month frames (`selectCols` views, month column as merge key), `mergeFrames` = join; both/only chips; result + defaults note (join how="left" vs merge "inner").
10. `PivotTableDemo` — `pivotTable` + clickable local `PivotGrid`; cell provenance via `sources` map → source-row highlight + agg readout; label-sorted presentation (matches pandas); fill_value toggle; index/cols/values/agg selects.
11. `MissingValuesDemo` — `missingReport` bars + NaN cell styling; strategies drop/zero/mean/ffill (`dropna`/`fillna`/two-step per-column mean fill); BeforeAfter with changed cells; change counts.
12. `DuplicatesDemo` — `duplicatedMask` strip + `dropDuplicates` BeforeAfter (keep none → inverted mask + `applyMask`); subset toggle; row-count story (10→9/4/8/0).
13. `DataCleaningDemo` — 6-step toggleable pipeline over DIRTY (`cleanStep` in canonical order, `CLEAN_STEP_META` labels/notes/code), change ledger, changed-cell marking, k slider for clip, "clip running blind" warning, ddof=0 note.
14. `ReshapingDemo` — melt with 0→4 progress slider (`takeRows` slices of engine `meltFrame` result), pivot round trip (`pivotTable` + lossless check computed), transpose (`transposeFrame`).

## Quality gates
- `bunx tsc --noEmit 2>&1 | grep pandas-demos` → **empty (0 errors)**.
- `bunx eslint src/components/libviz/pandas-demos.tsx` → **clean**.
- Every demo calls the engine (verified per-demo engine-call counts 3–26); no Math.random; no hardcoded results; code panels interpolate live parameters and emit runnable pandas via `pyDf` (DataFrame constructor incl. index= emission).
- dev.log tail: server ready, no compile errors (file not yet imported by a page — the section page is another task's job).

## Engine API notes / gaps (no faking done to hide them)
- **No elementwise Series ops** in pdengine (e.g. `s * df["price"]`, `s + 10`). Demo 2 computes those two products inline from engine-provided column values (with NaN propagation); the boolean op uses `filterNumeric`'s mask. Values reproduce pandas exactly; the arithmetic itself is not engine code.
- **`dropDuplicates` has no keep="none"** (only "first"|"last"). For keep=False the demo uses `duplicatedMask(..., "none")` + inverted mask through `applyMask` — both engine calls, mirrors pandas `drop_duplicates(keep=False)`.
- **`cleanStep` clip uses population std (÷n)** while pandas `.std()` defaults to sample (n−1). The code panel patches the generated `CLEAN_STEP_META.clip.code(...)` line with `.std(ddof=0)` (string replace, explained in the caption) so real pandas reproduces the engine's bounds.
- **Engine `inferDtype` labels int-columns-with-NaN as int64**; real pandas widens to float64 (NaN is a float). Explained explicitly in demo 1's caption/explanation instead of hiding it.
- **Engine pivotTable lists keys in first-appearance order**; pandas sorts labels. Demos 10/14 present engine cells re-sorted by label (`takeRows`/`selectCols` on the engine result) so both panels line up; noted in the caption.
- **Engine sort puts NaN first when ascending** (pandas defaults last). Demo 5's code panel adds `na_position="first"` only when needed and teaches the parameter.
- `mergeFrames` requires a key *column*, so the join demo stores month both as index and as a key column and displays `selectCols(frame, ["revenue"])` views (index rail carries months); pandas keeps the key as the index — explained in the caption.
- Shared `DataTable` exposes no onCell callback, so "click a cell" interactions (demos 1, 2, 10) are implemented via engine-fed custom presenters (`SeriesStrip`, `PivotGrid`, cellState "selected" pinning) rather than clickable DataTable cells.
