# MATH TASK C — Part C: Linear Algebra (creates part-c.ts)

Read `agent-ctx/MATH-AUTHORING-MASTER.md` first — it is the law. This brief pins Part C specifics.

## Scope

Create `src/content/math/part-c.ts` exporting `partC: MathPart` with lessons c-01 … c-12
(twelve), a 6-question assessment (ids `c-as-1` … `c-as-6`), and the workshop below.
c-01 depends on b-09 (pinned chain). This is the longest part — author incrementally
(3-4 lessons per file save), keeping the file valid TypeScript throughout.

Part header: letter `"C"`, title `"Linear Algebra: The Geometry of Data"`, tagline
`"Vectors and matrices, seen as arrows and space-bending maps"`, description
(3-4 sentences: this is THE language of machine learning — embeddings, transformations,
recommendations), outcomes (4-5 bullets).

## Lesson list, exact prerequisites, and assigned visuals

| slug | title | prerequisites | minutes | visuals |
|---|---|---|---|---|
| c-01 | Scalars and Vectors: One Number vs a List With Direction | b-09 | 35 | lab `vector-board`; figure `coordFigure` with two vectors drawn |
| c-02 | Vector Operations: Adding Trips, Scaling Journeys | c-01 | 35 | lab `vector-board` (add/sub modes) |
| c-03 | Dot Products: The Agreement Meter | c-02 | 35 | lab `vector-board` (dot mode); figure `numberline` mapping cos values −1…0…1 to meanings |
| c-04 | Matrices: Grids of Numbers With a Job | c-01 | 30 | lab `matrix-lab`; figure `flowDiagram(["a table of rows","…or a machine that moves vectors"])` |
| c-05 | Matrix Operations: Adding and Scaling Grids | c-04 | 30 | lab `matrix-lab` |
| c-06 | Matrix Multiplication: Composing Transformations | c-05 | 40 | lab `matrix-lab` (A·B); graph `x` vs transformed grid intuition figure (coordFigure) |
| c-07 | Identity and Transpose: The Do-Nothing Matrix and the Flip | c-05 | 30 | lab `matrix-lab` (Aᵀ, identity check) |
| c-08 | Determinants: How Much Space Is Preserved | c-06 | 35 | lab `matrix-lab` (det); lab `eigen` optional |
| c-09 | Inverse Matrices: The Undo Button | c-08 | 35 | lab `matrix-lab` (A⁻¹, singular error) |
| c-10 | Systems of Equations: Many Balances at Once | c-06, b-05 | 40 | lab `linear-system`; lab `matrix-lab` (solve mode) |
| c-11 | Eigenvalues and Eigenvectors: The Unrotated Directions | c-08 | 40 | lab `eigen` (the flagship) |
| c-12 | Vector Spaces and Norms: Where Vectors Live and How Long They Are | c-03 | 35 | lab `vector-board`; graph of unit circles in different norms optional |

Spine rule: each lesson lists its predecessor (the table does this; c-10 lists c-06 AND
b-05; c-12 lists c-03). No extra prerequisites.

## Topic guidance (what MUST be covered)

- **c-01:** scalar = one number (temperature); vector = ordered list with geometric
  meaning (position/step); vectors as data rows (a customer as [age, spend, visits]);
  dimension; arrow vs list — same thing, two costumes.
- **c-02:** addition head-to-tail (errands chained); subtraction as reverse trip; scalar
  multiplication as resizing (doubling a recipe); properties in plain words (order of
  addition doesn't matter); linear combinations as the whole game.
- **c-03:** dot product as "multiply matching entries, add them up"; the geometric
  meaning: agreement — big positive = same direction, 0 = perpendicular, negative =
  opposed; the formula u·v = ‖u‖‖v‖cos θ; unit vectors; cosine similarity IS a dot
  product (this is the single most data-relevant formula in the part). Derivation:
  from the law of cosines to u·v = ‖u‖‖v‖cos θ, told carefully.
- **c-04:** matrix as a grid whose rows are vectors; shapes (rows × cols); a table of
  data vs a transformation — both true; when data people see matrices (datasets, images,
  weight layers).
- **c-05:** addition entry-wise (same shape only); scalar multiplication; why shapes
  must match; matrices as spreadshets you can only combine when the columns line up.
- **c-06:** the row-times-column rule (derive it as "dot every row of A with every
  column of B"); SHAPE RULE (inner must match: (m×n)·(n×p) = (m×p)) — derive from
  composition of transformations; order matters (AB ≠ BA) with a data example
  (standardize THEN rotate vs rotate THEN standardize).
- **c-07:** identity matrix I (does nothing; AI = A); transpose (flip rows/cols);
  symmetric matrices (A = Aᵀ) — covariance matrices are symmetric; what transposition
  does to a product: (AB)ᵀ = BᵀAᵀ (statement + one verified example, no proof needed).
- **c-08:** determinant of 2×2 as signed AREA of the transformed unit square; det = 0
  means squashed flat (lose a dimension — no undo); 3×3 as signed volume; det(AB) =
  det(A)·det(B) (verify numerically, state as fact). Derivation: det([[a,b],[c,d]])
  as the area of the parallelogram from columns (a,c) and (b,d).
- **c-09:** inverse as the undo; A·A⁻¹ = I; singular = det 0 = no undo; the 2×2 inverse
  formula with the 1/det front (derive via solving); when data people invert (solving
  normal equations; and why in practice we avoid it — prefer solving).
- **c-10:** systems as many balances at once; the matrix form Ax = b; elimination in
  words (cancel variables row by row); unique/none/infinite solutions geometrically
  (lines meeting/parallel/same); the determinant connection (det ≠ 0 ⇔ unique).
  Derivation: solve a 2×2 system by elimination, then again by inverting — same answer.
- **c-11:** eigenvector = direction the matrix doesn't rotate, only stretches;
  Av = λv; eigenvalue = the stretch factor; how to find for 2×2 (det(A − λI) = 0 —
  the characteristic equation, derived from "Av − λv = 0 needs (A − λI) to squash");
  why ML cares: PCA (principal components are eigenvectors of the covariance matrix),
  PageRank (stationary distribution is an eigenvector), stability of learning dynamics.
- **c-12:** vector space = the playground closure rules (add/scale stay inside; spans);
  span; basis (measuring sticks); linear independence; norms: ‖v‖₁ (Manhattan),
  ‖v‖₂ (Euclidean), ‖v‖∞ (max) — same vector, different rulers; why regularization
  (L1 vs L2) is literally choosing your norm (LASSO vs Ridge).

## Workshop C — "Matrices From Scratch"

Title: `Workshop C — Tiny Matrix Library`. The learner implements (pure Python lists):
`shape`, `add`, `scale`, `matmul`, `transpose`, `det2` (2×2), `inv2` (2×2), then uses
them to solve a 2×2 system Ax = b by inversion and verify A·x = b. Starter with TODOs;
reference solution; `expectedOutput: "COMPUTE"`; concepts list. Keep the ledger small
and deterministic (e.g. A = [[4,7],[2,6]], b = [10, 6] or similar).

## Assessment C

Six questions: vector addition (c-02), dot product & perpendicularity (c-03), matmul
shape rule (c-06), determinant zero meaning (c-08), eigenvector meaning (c-11),
norm comparison (c-12). Real-misconception distractors.

## Python programs (step 7) — suggested (stdlib only, NO numpy)

vector sums/means of customer rows; dot product + cosine similarity of two rating
vectors; matrix multiply by hand with lists; transpose of a small dataset; det of 2×2
and singular check; solve 2×2 by inverse; power iteration for the top eigenvector of a
small symmetric matrix (c-11 — this one is worth the extra lines, keep ≤ 20);
L1 vs L2 norms of a weight vector.

## Verification

Per the master brief; part letter C. Syllabus requires ALL TWELVE lessons. This is the
biggest file in the course — build it incrementally and keep it valid.

When done, report: lesson count, verifier output (Checks/Passed/Failed), content decisions.
