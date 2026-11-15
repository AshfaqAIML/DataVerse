# TASK H — AUTHOR part-h.ts from scratch (4 lessons)

Task ID: **H**. You are authoring `src/content/numpy/part-h.ts` of the NumPy
course, replacing the placeholder completely. Read
`agent-ctx/NUMPY-AUTHORING-BRIEF.md` FIRST and follow it exactly; this file
only pins the specifics. The exemplar is `src/content/numpy/part-a.ts`
(lessons ~250-400 lines each — target that depth).

## Part metadata (use these, then write the description in the same voice)

- letter: "H"
- title: "Linear Algebra: Matrices with Meaning"
- tagline: "matmul, dot products, norms, systems, eigenvalues and SVD — the mathematics running under machine learning"
- description: 3-6 sentences covering: matrices as machines that turn
  vectors into vectors (matmul and its shape rules, * stays elementwise),
  dot products/norms/angles (cosine similarity — the embedding-similarity
  primitive), solving systems (solve vs inverting, least squares for
  over-determined data — fitting a line the professional way), and
  eigenvalues/eigenvectors/SVD (the compression idea behind PCA and
  recommender systems). Mention machine-verified outputs and the ML
  connections being real, not decorative.

## The pinned syllabus (verifier-enforced)

`H: ["h-01", "h-02", "h-03", "h-04"]`

## Lesson briefs

**h-01 — "Matrices as Machines: matmul"** (kind: "concept")
`*` is elementwise (recap, one line — the #1 newcomer trap), `@` /
`np.matmul` is the matrix product; shape rule (n,k) @ (k,m) → (n,m) —
inner dimensions must match (capture the REAL error when they don't);
row @ matrix → row, matrix @ column → column (shape walk on paper taught
in code); identity matrix @ anything = anything (np.eye recap from b-03);
`np.dot` vs `np.matmul` on 2-D identical, on 1-D dot is the inner product
(no shape change) — the honest comparison; batch matmul on (2, 3, 4) @
(2, 4, 5) → (2, 3, 5) (matmul broadcasts over leading axes, dot does not
— verified); a small "matrix as function" demo: rotation by 30 degrees
applied to four points (cos/sin matrix), printed coordinates rounded.
functionDoc cards: `np.matmul`, `np.dot` (2).
arrayViz: >= 1 `explore` on a small matrix with semantic labels (e.g.
"ad spend / price / support" columns x "regions" rows) teaching "a matrix
row is a vector, a column is a vector".

**h-02 — "Dot Products, Norms and Angles"** (kind: "concept")
`np.dot` on 1-D (the inner product: multiply and add — verified), `np.vdot`
(conjugate note kept one line); `np.linalg.norm` (orders: default 2,
ord=1, ord=np.inf on a vector — each verified; on a matrix default is
Frobenius; axis= gives per-row norms — the e-02 pattern now with its
proper card); unit vectors (v / norm); the dot product as "agreement";
cosine similarity = dot / (norm x norm) — compute for two small text-ish
count vectors and VERIFY orthogonality gives 0 (dot of [1, 0] and [0, 1]);
projection onto a unit vector (dot with u — one worked example); distance
between vectors via norm of difference (tie to the e-02 distance matrix).
ML connection kept honest: cosine similarity is the retrieval primitive in
embedding search. functionDoc cards: `np.linalg.norm`, `np.vdot` (2).
arrayViz: optional 1.

**h-03 — "Solving Systems: solve, inv and lstsq"** (kind: "concept")
A x = b solved with `np.linalg.solve` (cheaper and stabler than inverting
— the professional default); `np.linalg.inv` (and when it is fine: small,
well-conditioned; prove A @ inv(A) ≈ eye with allclose); singular matrix →
capture the REAL LinAlgError line; `np.linalg.det` (0 det ⇔ singular —
verified); `np.linalg.matrix_rank`; `np.linalg.pinv` (the always-works
cousin — least-squares flavored); over-determined systems: 6 data points,
2 unknowns — `np.linalg.lstsq` fits the best line (compare with the normal
equations A.T @ A x = A.T @ b solved via solve — both give the same
answer, allclose-verified); the honest note: lstsq is what linear
regression IS (the ML connection, said precisely). functionDoc cards:
`np.linalg.solve`, `np.linalg.inv`, `np.linalg.lstsq` (3).
arrayViz: optional 1.

**h-04 — "Eigenvalues, Eigenvectors and SVD"** (kind: "concept")
The idea in plain words first (which directions does the machine only
stretch?); `np.linalg.eig` on a small 2x2 — verify A @ v = λ * v for one
eigenvector with allclose (deterministic: eigen-decomposition of a fixed
matrix is deterministic on this build; round λ to keep prose honest);
`np.linalg.eigh` for symmetric matrices (real λ, the right tool for
covariance matrices — cross-ref f-03 cov); `np.linalg.eigvals` shortcut;
`np.linalg.matrix_power` (vs repeated @ — same result, verified);
SVD: `U, s, Vt = np.linalg.svd(A)` — s is the singular-value spectrum
(sorted, all non-negative — verified); reconstruction A = U @ diag(s) @ Vt
(allclose); low-rank approximation: keep 2 of 4 singular values, measure
the reconstruction error with a norm, report the energy share
sum(kept)/sum(all) as a percentage — the compression idea behind
recommenders and PCA; PCA teaser done HONESTLY: center the columns, SVD,
components = Vt rows (do NOT claim more than "this is the core of PCA").
functionDoc cards: `np.linalg.eig`, `np.linalg.svd` (2).
arrayViz: >= 1 (e.g. `explore` on the low-rank reconstruction grid with a
caption teaching "2 numbers carry most of the picture").

## Minimums for this task

- functionDoc cards: >= 9 (matmul, dot, vdot, norm, solve, inv, lstsq,
  eig, svd — plus matrix_rank/det/pinv/eigh/matrix_power as natural).
- arrayViz blocks: >= 2.
- 12 exercises `h-b1..h-b4`, `h-i1..h-i4`, `h-a1..h-a4` in this order.
- 8 assessment questions `h-as-1..h-as-8`.
- 1 project: brief >= 200 chars, 5-8 requirements, 5-8 steps, runnable
  starter, concepts, optional extension.

## Project idea (you may adapt): "The Recommender Core"

A tiny 5-user x 6-item ratings matrix (hand-built, some missing entries as
0-and-masked): mean-center each user with masked means (broadcast),
similarity matrix via normalized rows (cosine), predict a target user's
missing item from similar users (weighted average, hand-verified), then
SVD low-rank: reconstruct with 2 components and report the error and the
"energy captured" percentage. Deterministic throughout.

## Determinism notes

- Eigendecomposition/SVD of FIXED matrices is deterministic on this build
  — verify with two runs if in doubt. Eigenvalue ORDER for general
  matrices is implementation-defined but stable on a fixed build — to be
  safe, prefer printing SORTED eigenvalues (np.sort on the λ array), or
  values rounded, and use allclose for the A@v=λv proofs.
- For eigenvector direction ambiguity, do not claim signs in prose; use
  allclose-based checks that are sign-robust (compare A@v with lam*v).

## Definition of done (report all)

1. `bun scripts/verify-numpy-outputs.ts --fix H` then
   `bun scripts/verify-numpy-outputs.ts H` TWICE — both green.
2. `bunx tsc --noEmit` — no errors point at part-h.ts.
3. `bunx eslint src/content/numpy/part-h.ts` clean.
4. Report: line count, lessons, functionDoc count, arrayViz count,
   exercises, verification totals (checked/passed), deviations.
