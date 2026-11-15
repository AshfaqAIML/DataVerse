# MATH TASK B — Part B: Algebra (creates part-b.ts)

Read `agent-ctx/MATH-AUTHORING-MASTER.md` first — it is the law. This brief pins Part B specifics.

## Scope

Create `src/content/math/part-b.ts` exporting `partB: MathPart` with lessons b-01 … b-09,
a 6-question assessment (ids `b-as-1` … `b-as-6`), and the workshop below. Lesson b-01
depends on a-09 (Part A's last lesson) — the pinned cross-part chain.

Part header: letter `"B"`, title `"Algebra: Letters That Stand for Numbers"`, tagline
`"From mystery symbols to the machinery every model is built with"`, description
(3-4 sentences, empathetic tone, why algebra is the grammar of ML), outcomes (4 bullets).

## Lesson list, exact prerequisites, and assigned visuals

| slug | title | prerequisites | minutes | visuals |
|---|---|---|---|---|
| b-01 | Variables: Boxes With Unknown Contents | a-09 | 35 | lab `number-line`; graph `a*x + b` with params a,b; figure `balanceScale("x", "12")` |
| b-02 | Expressions: Recipes Written With Letters | b-01 | 30 | graph `a*x**2 + b*x + c` with params; figure `flowDiagram` of substitution |
| b-03 | Equations: Puzzles With One Answer | b-02 | 35 | lab `linear-system` (2x2 with one unknown); figure `balanceScale`; lab `matrix-lab` optional |
| b-04 | Inequalities: Honest Ranges Instead of Lies | b-03 | 35 | figure `numberline` with shaded interval + open/closed marks; graph shading via two curves |
| b-05 | Linear Equations: The Straight Truth | b-03, b-04 | 35 | lab `linear-system`; graph `m*x + b` with params m,b; figure showing slope triangle (coordFigure segments) |
| b-06 | Quadratic Equations: Where Curves Cross Zero | b-05 | 40 | graph `a*x**2 + b*x + c` with params a,b,c + points at roots; figure `flowDiagram` of completing the square |
| b-07 | Functions: Machines That Turn Input Into Output | b-02 | 35 | graph `f(x)` machine demo (e.g. `x**2` + `sqrt(x)`); figure `flowDiagram(["input x","machine f","output f(x)"])` |
| b-08 | Graphs: The Picture Worth a Thousand Equations | b-07 | 35 | graph with 2-3 curves + points + vLines; lab `tangent` optional teaser (NOT the focus) |
| b-09 | Polynomials: Sums of Powers, Big and Small | b-08, b-06 | 40 | graph of cubic `a*x**3 + b*x**2 + c*x + d` with params; lab `sequence-terms` for degree intuition |

Spine rule applies (b-02…b-09 each include their predecessor; the table above already
respects it — b-05 lists b-03 AND b-04, b-09 lists b-08 AND b-06). Do not add extras.

## Topic guidance (what MUST be covered)

- **b-01 Variables:** letters as named boxes / spreadsheet cells; expressions describe
  relationships once and for all; evaluating by substitution; why programmers already
  think this way (variables in code!). Derivation: from "3 + 4 = 7" to "x + 4 = 7" —
  same balance, unknown side.
- **b-02 Expressions:** terms, coefficients, like terms; combining like terms (3x + 5x);
  the distributive law a(b + c); substitution and evaluation order. Derivation: the
  distributive law from area (areaGrid-style argument in words).
- **b-03 Equations:** equation as a true statement about an unknown; solving by undoing
  (reverse order of operations); the balance principle (do it to both sides); checking
  solutions by substitution. Derivation: solve ax + b = c step by step to x = (c − b)/a.
- **b-04 Inequalities:** solution is a RANGE, not a point; number-line pictures; open vs
  closed circles; the flip rule (× or ÷ by negative). Derivation: why the flip rule is
  true (walk the line: if x < 3 then −x > −3 — mirror through 0).
- **b-05 Linear equations:** slope as rate (km per hour, price per unit); y = mx + b —
  every piece named; parallel = same slope; solving two-line systems by intersection
  (and where data does this: supply/demand, break-even). Derivation: from two points
  (x₁,y₁), (x₂,y₂) to slope m = (y₂−y₁)/(x₂−x₁), then y − y₁ = m(x − x₁).
- **b-06 Quadratics:** parabolas; roots = where y = 0; factoring when it's nice
  (x² − 5x + 6); the quadratic formula. Derivation: completing the square ONCE, fully,
  kindly — from x² + px + q = 0 to the formula x = (−p ± √(p² − 4q))/2. Show every step.
- **b-07 Functions:** function as a machine (one input, ONE output); notation f(x) is
  not f times x; domain/range in plain words; composition as machine chains; vertical
  line test in words. Derivation: build a linear-then-square composition and show
  (f∘g)(x) = f(g(x)) evaluated step by step with numbers.
- **b-08 Graphs:** plotting points; intercepts; increasing/decreasing; maxima/minima as
  turning points; reading stories off graphs (profit over time); asymptotes in plain
  words (a line the curve approaches but never reaches). Derivation: why y = mx + b's
  b is the y-intercept (set x = 0) and m is rise/run (two points argument).
- **b-09 Polynomials:** degree; why degree controls shape (end behaviour); adding/
  multiplying polynomials (every term times every term); roots again; brief nod to
  polynomial regression as "flexible curves for fitting data". Derivation: multiplying
  (x + 2)(x + 3) by the distributive law (the area argument), connecting to b-02.

## Workshop B — "The Formula Machine" (requirements for the workshop section)

Title: `Workshop B — The Break-Even Machine`. The learner builds a small Python program
that, given fixed cost, per-unit cost and price, computes the break-even point using a
linear equation, prints a table of profit for quantities 0..N, and finds the first
profitable quantity (an inequality in action). Requirements (4-6), steps (4-6),
starter with TODOs, reference solution, `expectedOutput: "COMPUTE"`, concepts list.

## Assessment B

Six questions, ids `b-as-1`…`b-as-6`, covering: substitution (b-01/b-02), solving a
linear equation (b-03), the inequality flip (b-04), slope/intercept meaning (b-05),
quadratic roots (b-06), function notation reading (b-07). Real misconceptions as
distractors. Explanations ≥60 chars.

## Verification

Per the master brief; part letter B. `bun scripts/verify-math-outputs.ts --part B` must
report `Failed: 0` (syllabus check requires all nine lessons).

When done, report: lesson count, verifier output (Checks/Passed/Failed), content decisions.
