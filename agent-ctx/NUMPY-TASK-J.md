# TASK J — AUTHOR part-j.ts from scratch (3 lessons)

Task ID: **J**. You are authoring `src/content/numpy/part-j.ts` of the NumPy
course, replacing the placeholder completely. Read
`agent-ctx/NUMPY-AUTHORING-BRIEF.md` FIRST and follow it exactly; this file
only pins the specifics. The exemplar is `src/content/numpy/part-a.ts`
(lessons ~250-400 lines each — target that depth; 3 lessons here can run
richer, ~350-420 lines).

## Part metadata (use these, then write the description in the same voice)

- letter: "J"
- title: "Files and Performance: NumPy in Production"
- tagline: "Saving and loading every format — and making it fast without guessing"
- description: 3-6 sentences covering: binary persistence done right
  (.npy single arrays, .npz archives, memmap for arrays bigger than RAM),
  text files (savetxt/loadtxt/genfromtxt with delimiters, headers and
  missing values — and the honest advice about when to hand off to
  pandas), and performance (measuring honestly, memory layout, avoiding
  copies, dtype choices, in-place operations). The graduation part: the
  habits that make NumPy safe in real pipelines. Mention machine-verified
  outputs.

## The pinned syllabus (verifier-enforced)

`J: ["j-01", "j-02", "j-03"]`

## SPECIAL file-I/O rules for THIS part (read carefully)

- Verified python code blocks run under the venv with a REAL filesystem —
  full file I/O is allowed and expected. Use file paths under `/tmp`
  (e.g. `/tmp/numpy-course/sensors.npy`) so runs are hermetic. Do not
  depend on files left by EARLIER blocks: each verified block must be
  self-contained (create what it reads).
- tryIt blocks run in the BROWSER sandbox: only virtual paths under /tmp
  work (np.save("/tmp/x.npy", a) works there too). Keep tryIt file usage
  under /tmp.
- NEVER print directory listings, file timestamps, or file sizes in
  verified outputs (machine-dependent). Print VALUES, dtypes, shapes,
  and round-trip equality booleans instead.
- os/os.path/import os ARE allowed in this part's verified code blocks
  (creating the /tmp subdirectory with os.makedirs(..., exist_ok=True) is
  fine) — but NOT in tryIt blocks (browser sandbox has no os): there, use
  plain "/tmp/name.npy" paths without directory creation.

## Lesson briefs

**j-01 — "Binary Files: .npy and .npz"** (kind: "concept")
`np.save` / `np.load`: the round trip preserves dtype, shape, strides
(logical order) — verified (build int16 (3, 4), save, load, print dtype,
shape, and array_equal); the .npy header idea (a small prefix stores
dtype + shape — inspect with a text block, no hex dumps needed; keep it
conceptual); ONE array per .npy; `np.savez` (multiple arrays by keyword)
and `np.savez_compressed` (the space trade: build an array of mostly-one
values, save both ways, print "compressed is smaller: True" — a stable
boolean, NOT the byte counts); .npz lazy loading (np.load returns an
NpzFile — arrays materialize on access, verified); np.load security:
`allow_pickle` defaults to False (capture the REAL error when loading a
pickled object array without it — say "untrusted files stay unpickled");
`np.lib.format` mention optional; `np.memmap` (map a big .npy on disk,
read a slice without loading everything — verified: write a (1000, 1000)
float64 via np.lib.format.open_memmap or save + load(mmap_mode="r"),
read row sums for a slice, print rounded; the array never fully lives in
RAM — note in prose). functionDoc cards: `np.save`, `np.load`,
`np.savez_compressed`, `np.memmap` (4).
arrayViz: >= 1 — `explore` on the array being round-tripped, or `reshape`
mode teaching "the file stores the flat block + the shape".

**j-02 — "Text Files: savetxt, loadtxt, genfromtxt"** (kind: "concept")
`np.savetxt` (fmt="%.6f" — the format string decides the round-trip
fidelity; delimiter=","; header= writes a # comment line); `np.loadtxt`
(delimiter, skiprows, usecols, ndmin=2 — the "one row is 0-D/1-D" trap);
the precision cliff: save with %.2f and the round trip is NOT equal
(prove with array_equal False) vs %.8f (True on small values) — the
honest lesson that text formats are lossy BY CHOICE; `np.genfromtxt`
(the tolerant cousin: missing_values, filling_values, and names=True
producing structured arrays — one verified example with a gap in the CSV
filled with -1; keep structured arrays to a cameo: access by
data["temp"], say "full story in the docs"); reading strings: dtype=str
keeps text (one small example); the handoff note: pandas read_csv is the
right tool for messy real CSVs (honest guidance, one callout — no pandas
code in verified blocks); a full mini-pipeline: generate a small
deterministic weather table, savetxt it, loadtxt it back, verify
equality, print the report. functionDoc cards: `np.savetxt`,
`np.loadtxt`, `np.genfromtxt` (3).
arrayViz: >= 1 — `explore` on the small table (rows = days, cols =
metrics, labels) with a caption about "files carry values AND shape".

**j-03 — "Performance: Making NumPy Fast Without Guessing"** (kind: "concept")
The doctrine first: MEASURE, then change one thing. Measuring honestly
(time.perf_counter, best-of-N; NO raw timings in verified blocks — print
stable booleans like "vectorized faster: True" against conservative
thresholds, or use lang "text" blocks for illustrative numbers); the
levers, each with a verified stable-boolean demo:
1. Memory layout: C vs F order (make an F-ordered array with
   asfortranarray; sum along rows on both — print a boolean, keep the
   prose honest that the gap is data-dependent).
2. Contiguity: views that break it (a[::2] strided) vs copies
   (np.ascontiguousarray); flags check `a.flags["C_CONTIGUOUS"]` —
   verified True/False prints.
3. Avoiding copies: in-place `a += b` vs `a = a + b` (allocation-free
   style), `out=` from e-04, views over fancy-index copies (d-05 recap).
4. dtype choice: float32 halves memory for a (1000, 1000) grid —
   nbytes comparison (8_000_000 vs 4_000_000 bytes, verified ints, not
   timings), with the precision trade shown on a rounded value.
5. Batch over loop: the e-03 discipline applied to a real-ish pipeline
   (stable boolean only).
6. Chunking: process a (10000, 50) array in 1000-row chunks with a
   running sum (cumulative verified result equal to the whole-array sum —
   allclose True).
Closing: when to leave NumPy (text/records → pandas; graphs → graph
libraries; custom kernels → numba/cython — a text callout, honest and
brief), and the graduation checklist (shape + dtype first, views vs
copies known, measure before optimizing, seeds logged, files lossy by
choice). functionDoc cards: `np.ascontiguousarray` (or `np.asfortranarray`),
`np.shares_memory` (the performance-adjacent detective from d-03, now
with its card) (2+).
arrayViz: optional 1.

## Minimums for this task

- functionDoc cards: >= 7 (save, load, savez_compressed, memmap, savetxt,
  loadtxt, genfromtxt + ascontiguousarray/shares_memory as natural).
- arrayViz blocks: >= 2.
- 12 exercises `j-b1..j-b4`, `j-i1..j-i4`, `j-a1..j-a4` in this order.
  Exercise solutions may do file I/O (venv, real FS, /tmp paths); tryIt
  starters keep to /tmp paths only.
- 8 assessment questions `j-as-1..j-as-8`.
- 1 project: brief >= 200 chars, 5-8 requirements, 5-8 steps, runnable
  starter, concepts, optional extension.

## Project idea (you may adapt): "The Array Warehouse"

A tiny data-persistence toolkit: build a deterministic "dataset pack"
(a measurements matrix, a labels vector, a metadata scalar set), save it
as a compressed .npz under /tmp with a version key, load it back and
verify every array (array_equal booleans), export a CSV preview with
savetxt (3 decimals) and re-read it with loadtxt showing the loss, write
a big (500, 500) memmap-backed array and compute a chunked column mean
that matches the in-memory mean (allclose). Print a warehouse receipt:
what was stored, dtypes, shapes, and every verification True.

## Definition of done (report all)

1. `bun scripts/verify-numpy-outputs.ts --fix J` then
   `bun scripts/verify-numpy-outputs.ts J` TWICE — both green.
2. `bunx tsc --noEmit` — no errors point at part-j.ts.
3. `bunx eslint src/content/numpy/part-j.ts` clean.
4. Report: line count, lessons, functionDoc count, arrayViz count,
   exercises, verification totals (checked/passed), deviations.
