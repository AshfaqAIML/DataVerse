# MATH TASK D — Part D: Calculus (creates part-d.ts)

Read `agent-ctx/MATH-AUTHORING-MASTER.md` first — it is the law. This brief pins Part D specifics.

## Scope

Create `src/content/math/part-d.ts` exporting `partD: MathPart` with lessons d-01 … d-11
(eleven), a 6-question assessment (ids `d-as-1` … `d-as-6`), and the workshop below.
Pinned cross-part chains: d-01 needs b-09; d-07 needs [d-06, c-01]; d-08 needs
[d-07, c-03, c-12]; d-11 needs [d-08, d-10, c-01]. Author incrementally (3-4 lessons
per file save).

Part header: letter `"D"`, title `"Calculus: The Mathematics of Change"`, tagline
`"Rates, areas, and the descent that trains every model"`, description (3-4 sentences —
calculus is just two honest questions: how fast, and how much total), outcomes (4-5).

## Lesson list, exact prerequisites, and assigned visuals

| slug | title | prerequisites | minutes | visuals |
|---|---|---|---|---|
| d-01 | Functions and Change: Story Lines and Rates | b-09 | 35 | graph with 2 curves (position story); lab `sequence-terms` |
| d-02 | Limits: Close Enough Is a Real Answer | d-01 | 35 | lab `tangent` (secant h slider is the star); graph `(x**2 - 4)/(x - 2)` with the hole point |
| d-03 | Continuity: When You Can Draw Without Lifting | d-02 | 30 | graph `1/x` with vLine asymptote; graph with jump (use two curves); graph `(x**2-1)/(x-1)` hole |
| d-04 | Derivatives: The Slope Machine | d-02 | 40 | lab `tangent` (flagship); graph `x**2` + `2*x` side info via points |
| d-05 | Differentiation Rules: Shortcuts That Are Honest | d-04 | 35 | graph of `x**3` with its derivative `3*x**2` (2 curves); lab `tangent` |
| d-06 | The Chain Rule: Derivatives of Machines in Series | d-05 | 35 | lab `tangent` with `sin(x**2)` preset; figure `flowDiagram(["x","square it u = x²","sine it sin(u)"])` |
| d-07 | Partial Derivatives: Which Dial Moves the Output | d-06, c-01 | 35 | lab `gradient-descent` (readout shows both partials); graph of a slice `f(x, 1)` of a bowl |
| d-08 | Gradients: The Uphill Arrow | d-07, c-03, c-12 | 35 | lab `gradient-descent` (flagship: shows −∇f); figure `flowDiagram(["∂f/∂x","∂f/∂y"]) → gradient vector |
| d-09 | Integrals: Adding Up Infinitely Many Thin Slices | d-04 | 40 | lab `riemann` (flagship); graph of accumulated area |
| d-10 | Optimization: Finding the Best Without Trying Everything | d-04 | 35 | graph `x**2 - 4*x + 5` with vertex point; lab `tangent` (flat slope at the bottom) |
| d-11 | Gradient Descent: How Machines Actually Learn | d-08, d-10, c-01 | 40 | lab `gradient-descent` (THE flagship — learning-rate exploration); figure `flowDiagram(["compute gradient","step against it","repeat"])` |

Spine rule: each lesson lists its predecessor — the table already does (d-07 lists d-06
AND c-01; d-08 lists d-07, c-03, c-12; d-11 lists d-08, d-10, c-01). No extras.

## Topic guidance (what MUST be covered)

- **d-01:** functions as story lines (temperature over a day); average rate of change =
  slope between two points; why "average" hides the interesting bits (highway average
  speed says nothing about a ticket); rate = rise/run. Derivation: average rate over
  [a, b] is (f(b) − f(a))/(b − a) — walk it with numbers.
- **d-02:** limits as "where the values are heading"; the 0/0 trap ((x²−4)/(x−2) near
  x = 2); one-sided limits in plain words; limits you can SEE in the tangent lab as
  h shrinks. Derivation: lim (x→2) of (x²−4)/(x−2) = 4 by factoring — every step.
- **d-03:** continuity = no lifting the pen; three ways to break (jump, hole, blow-up);
  asymptotes as friendly walls; why continuity matters for optimization (a minimum you
  can actually stand on). No heavy ε-δ — one honest sentence about what "approaches"
  means formally, no more.
- **d-04:** the derivative as the LIMIT of secant slopes; f′(x) as a NEW FUNCTION (the
  slope machine); instantaneous rate; positive/negative/zero slope as the story of the
  curve. Derivation: from the secant formula (f(x+h) − f(x))/h to f′(x), then apply to
  x² to GET 2x with the limit actually evaluated (the (2xh + h²)/h cancel — show it).
- **d-05:** power rule (derive for x² and x³ by expansion); constant multiple; sum rule;
  constant rule (flat = 0); e^x and sin/cos stated with pictures (slope of sin is cos —
  verify in the tangent lab). Derivation: power rule for xⁿ by binomial expansion of
  (x+h)ⁿ — the h¹ term survives, everything else dies with h.
- **d-06:** composition as machines in series; chain rule (f∘g)′ = f′(g(x))·g′(x);
  read it as "outer derivative at the inner value, times inner derivative"; the inside-
  out pattern. Derivation: not a proof — a careful "multiply the local rates" argument
  (each machine multiplies its input's small change by its slope; rates multiply).
  Verify numerically with the tangent lab and in Python.
- **d-07:** functions of two variables (price AND ad spend → sales); partial derivative
  = slope while holding the other dial fixed; ∂f/∂x notation said aloud ("dee f dee x");
  reading both partials off the gradient-descent lab. Derivation: partial of
  f(x, y) = x² + 3y² at (2, 1) computed from the definition, twice, once per dial.
- **d-08:** the gradient ∇f = vector of all partials; it points UPHILL, steepest way;
  −∇f points downhill; magnitude = steepness; connection to dot product (directional
  rate = ∇f · unit direction) — this is why c-03 is a prerequisite. Derivation: why
  the gradient is the steepest-ascent direction (dot product maximized when aligned).
- **d-09:** area under the curve as total from a rate (speed → distance); Riemann sums
  (thin rectangles, add them up); the integral as the limit of better and better sums;
  the Fundamental Theorem (statement + one verified example, not a proof): the
  accumulation function's derivative is the original rate. Derivation: ∫₀¹ x² dx = 1/3
  from Riemann sums with the formula 1² + 2² + … + n² = n(n+1)(2n+1)/6 given as a gift.
- **d-10:** minima/maxima as flat points (f′ = 0); second derivative as curvature
  (bowl vs hill); the recipe: set f′ = 0, check the bend; local vs global; why loss
  functions are bowls we want the bottom of. Derivation: minimize f(x) = x² − 4x + 5
  by completing the square AND by f′ = 0 — same vertex, two honest roads.
- **d-11:** the learning loop: measure error, compute gradient, step against it;
  learning rate as step size (too small = crawl, too large = bounce apart — show in
  the lab with the ravine bowl); why "descent" and not "solve" (no closed form for
  real networks); stochastic descent in one sentence. Derivation: the update rule
  θₙ₊₁ = θₙ − η∇f(θₙ) derived as "walk a small step η downhill; the downhill
  direction is −∇f (from d-08)".

## Workshop D — "Descent From Scratch"

Title: `Workshop D — Train It Yourself: Gradient Descent in 20 Lines`. The learner
implements gradient descent for f(x, y) = (x−1)² + (y+2)² (+ a small cross-term to make
it non-trivial, e.g. + 0.2·x·y), with a fixed learning rate and 20 iterations, printing
the position and loss every 5th step, ending at the minimum. Requirements (4-6),
steps (4-6), starter with TODOs (analytic gradient given as comments), reference
solution, `expectedOutput: "COMPUTE"`, concepts list. Deterministic.

## Assessment D

Six questions: limit intuition (d-02), derivative as slope (d-04), power rule (d-05),
chain rule (d-06), gradient direction meaning (d-08), learning-rate failure mode (d-11).

## Python programs (step 7) — suggested (stdlib only, NO numpy)

numerical derivative by central difference; the difference quotient shrinking table
(h = 0.1, 0.01, 0.001 …); derivative of sin verified numerically; partial derivatives
of a two-variable function; Riemann sum of x² with growing n (10, 100, 1000) approaching
1/3; minimize x²−4x+5 by scanning then by f′=0; full gradient descent on a quadratic
(print convergence). Deterministic only.

## Verification

Per the master brief; part letter D. Syllabus requires ALL ELEVEN lessons.

When done, report: lesson count, verifier output (Checks/Passed/Failed), content decisions.
