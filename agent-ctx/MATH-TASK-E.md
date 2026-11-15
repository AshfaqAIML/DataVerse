# MATH TASK E — Part E: Additional Topics (creates part-e.ts)

Read `agent-ctx/MATH-AUTHORING-MASTER.md` first — it is the law. This brief pins Part E specifics.

## Scope

Create `src/content/math/part-e.ts` exporting `partE: MathPart` with lessons e-01 … e-04
(four — they are wide, so 40-45 minutes each), a 6-question assessment (ids `e-as-1` …
`e-as-6`), and the workshop below. Pinned cross-part chains: e-01 needs [b-08];
e-02 needs [b-08]; e-04 needs [d-04, d-09, b-05]. Spine rule: e-02 lists e-01,
e-03 lists e-02, e-04 lists e-03 AND its pinned chains.

Part header: letter `"E"`, title `"Additional Topics: The Rest of the Toolbox"`, tagline
`"Trigonometry, coordinates, discrete thinking, and computing with numbers"`, description
(3-4 sentences), outcomes (4-5).

## Lesson list, exact prerequisites, and assigned visuals

| slug | title | prerequisites | minutes | visuals |
|---|---|---|---|---|
| e-01 | Basic Trigonometry: Shadows on a Circle | b-08, e-01 spine n/a (first lesson: prerequisites = [b-08]) | 40 | lab `unit-circle` (flagship); figure `rightTriangle` with θ; graph `sin(x)` and `cos(x)` together |
| e-02 | Coordinate Geometry: Where Algebra Meets Geography | e-01, b-08 | 40 | lab `linear-system`; figure `coordFigure` with two points + segment; graph of a circle as `sqrt(4 - x**2)` and `-sqrt(4 - x**2)` (two curves) |
| e-03 | Discrete Mathematics: Counting Without Counting | e-02 | 40 | lab `sequence-terms`; figure `venn` (two/three sets); figure `flowDiagram` of a tiny graph BFS |
| e-04 | Numerical Methods: When Formulas Give Up | e-03, d-04, d-09, b-05 | 45 | lab `newton-step` (flagship); lab `riemann`; graph comparing `exp(x)` and its Taylor approx `1 + x + x**2/2` (two curves) |

Exact prerequisite lists:
- e-01: ["b-08"]
- e-02: ["e-01", "b-08"]
- e-03: ["e-02"]
- e-04: ["e-03", "d-04", "d-09", "b-05"]

## Topic guidance (what MUST be covered — these are BROAD lessons; be a survey that
still derives its headline formulas)

- **e-01 Trigonometry:** right triangles; the three ratios as "shadows"
  (SOH-CAH-TOA said in plain words); the unit circle as the master picture; degrees vs
  radians (why 2π); sin/cos waves as the shape of anything periodic; the identity
  sin²+cos² = 1 (derive from Pythagoras on the unit circle); periodicity.
  ML/data use: cyclical features encoding (hour-of-day → sin/cos), signal processing,
  positional encodings in transformers, rotation matrices. Derivation: the Pythagorean
  identity from the unit circle triangle.
- **e-02 Coordinate geometry:** the plane as a grid of addresses; distance formula
  (derive from Pythagoras — every step); midpoint; slope again (the b-05 bridge);
  parallel and perpendicular lines (perpendicular slope = −1/m, state + verify);
  circles from the distance formula; k-NN as "coordinate geometry at work" (distance
  between feature vectors = nearest neighbours). Derivation: distance formula from
  Pythagoras, fully.
- **e-03 Discrete mathematics:** sets, union/intersection (venn pictures); logic
  (AND/OR/NOT as filters; short-circuit evaluation is literally this); counting:
  rule of product (2 shirts × 3 pants), permutations (order matters) and combinations
  (order doesn't) with small numbers worked out; the pigeonhole principle in one fun
  paragraph; graphs as dots-and-lines (networks! social graphs, knowledge graphs);
  BFS/DFS in two sentences each. ML use: one-hot encoding (sets), hash collisions
  (pigeonhole), graph features, combinatorics of hyperparameter grids.
  Derivation: C(n, 2) = n(n−1)/2 by counting handshakes (and connect to k-NN pair
  counting).
- **e-04 Numerical methods:** closed-form vs numerical (most real problems have no
  formula); bisection (bracketing, guaranteed, slow); Newton's method (fast, fragile —
  derive the iteration xₙ₊₁ = xₙ − f(xₙ)/f′(xₙ) from "slide down the tangent");
  numerical integration (Riemann/Simpson — the bridge from d-09); floating point is
  NOT real arithmetic (0.1 + 0.2 ≠ 0.3 — show in Python); error and tolerance thinking
  ("close enough" made precise); Taylor approximation as "local polynomial echo"
  (e^x ≈ 1 + x + x²/2). ML use: every logistic-regression training loop is Newton-ish
  or gradient (an optimization problem solved numerically); no model trains in
  closed form except tiny linear ones.
  Derivation: Newton's update from the tangent-line geometry (set tangent = 0, solve
  for next x).

## Workshop E — "The Root Finder's Toolbox"

Title: `Workshop E — Three Ways to Find a Root`. The learner implements bisection and
Newton's method for f(x) = x³ − x − 2 (root ≈ 1.5213797…), plus a loop-count
comparison: which finds the root to 6-decimal tolerance in fewer steps? Print each
method's iterations and final answer aligned. Deterministic, stdlib only. Requirements
(4-6), steps (4-6), starter with TODOs, reference solution, `expectedOutput: "COMPUTE"`.

## Assessment E

Six questions: sin at a special angle (e-01), radians meaning (e-01), distance formula
(e-02), combinations counting (e-03), bisection guarantee (e-04), float equality trap
(e-04).

## Python programs (step 7) — suggested (stdlib only, NO numpy)

e-01: sin/cos table at 0/30/45/60/90 degrees + identity check; encode hour-of-day 0..23
as (sin(2πh/24), cos(2πh/24)) and print first rows — REAL feature engineering.
e-02: distance matrix between three cities (small, hand-checkable) + nearest neighbour.
e-03: itertools.combinations of 4 items taken 2 at a time + handshake formula check.
e-04: bisection on x³−x−2 to tolerance 1e-6 with iteration count; float dust demo
(0.1 + 0.2 == 0.3 is False; fix with round or abs(a−b) < tol); Taylor vs exp at x=1.

## Verification

Per the master brief; part letter E. Syllabus requires all FOUR lessons.

When done, report: lesson count, verifier output (Checks/Passed/Failed), content decisions.
