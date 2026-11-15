# MATH TASK A2 — Part A lessons a-02 … a-09 (extends part-a.ts)

Read `agent-ctx/MATH-AUTHORING-MASTER.md` first — it is the law. This brief pins Part A specifics.

## Scope

Author lessons **a-02 through a-09** and insert them into `src/content/math/part-a.ts`,
replacing the marker line:

    // __APPEND_A__ (lessons a-02 … a-09 are authored into this slot)

Lesson a-01 (Numbers), the assessment and the workshop are ALREADY DONE — do not touch them.
Keep the export name `partA`. The file must remain valid TypeScript at every step (author
incrementally: 2-3 lessons per insertion, in slug order).

## Lesson list, exact prerequisites, and assigned visuals

| slug | title | prerequisites | minutes | visuals (at least these) |
|---|---|---|---|---|
| a-02 | Fractions | a-01 | 35 | lab `fraction-studio`; figure `fractionPie(3,4)` + figure `areaGrid` for equivalent fractions |
| a-03 | Decimals | a-02 | 30 | lab `number-line` (zoom to tenths/hundredths); graph of `x/8` vs `0.125*x` overlapping; figure `numberline` with 0.25 marks |
| a-04 | Percentages | a-03 | 35 | lab `fraction-studio` (the % readout); figure `barModel` of part-to-whole; graph `100*(1+0.08)**x` compound growth |
| a-05 | Ratios | a-04 | 30 | lab `ratio-bars`; figure `barModel` comparing ratios |
| a-06 | Proportions | a-05 | 30 | lab `ratio-bars`; graph of `y = k*x` with param k (direct proportion line through origin); figure `flowDiagram` of the unitary method |
| a-07 | Powers | a-06 | 30 | lab `sequence-terms` (geometric); graph `a**x` with param a ∈ {2, e≈2.72 via 2.72, 10} slider |
| a-08 | Roots | a-07 | 30 | graph `sqrt(x)`; graph `x**(1/2)` vs `x**2` (inverse mirror across y=x shown as a dashed curve `x`); lab `sequence-terms` |
| a-09 | Logarithms | a-08, a-07 | 35 | lab `log-scale`; graph `log10(x)` with vLine at x=1; figure `flowDiagram(["multiply: 10 × 10 × 10","count the tens: log₁₀ 1000 = 3"])` |

The spine rule (each lesson lists the previous) is already reflected above. Do not add
extra prerequisites.

## Topic guidance (what MUST be covered)

- **a-02 Fractions:** numerator/denominator as "how many / what size"; common denominators;
  why adding tops and bottoms is wrong; multiplying as area (areaGrid); mixed numbers;
  fractions as division. Derivation: why a/b + c/d = (ad+cb)/bd (common-size walk).
- **a-03 Decimals:** place value as fractions with denominator 10/100/1000; terminating vs
  repeating decimals (1/3, 1/7); multiplying (0.3 × 0.2 — size intuition: less than both);
  rounding as "choosing the nearest allowed position". Derivation: why 0.1 + 0.2 ≠ 0.3
  exactly in binary (float dust) — honest, with Python proof.
- **a-04 Percentages:** percent = "per hundred" = fraction with denominator 100; percentage
  OF, increase/decrease; the up-then-down trap (80 → +25% → −25% = 75); percentage points
  vs percent; compound growth. Derivation: why +x% then −x% never returns to the start.
- **a-05 Ratios:** ratio as a shared recipe; simplifying with gcd; part-to-part vs
  part-to-whole; scaling recipes up and down. Derivation: if a:b and total T, shares are
  a/(a+b)·T and b/(a+b)·T (from "one part is worth T/(a+b)").
- **a-06 Proportions:** direct proportion y = kx (double one, double the other); the unitary
  method (find one, then find many); inverse proportion (speed/time) briefly; solving
  proportion equations by cross-multiplying. Derivation: why cross-multiplication is just
  multiplying both sides by both denominators.
- **a-07 Powers:** repeated multiplication; exponents as "counting multiplications";
  laws: aᵐ·aⁿ = aᵐ⁺ⁿ (derivation: count the factors), a⁻ⁿ = 1/aⁿ, a⁰ = 1; scientific
  notation for huge/tiny data numbers. Derivation: the product law by factor counting.
- **a-08 Roots:** square roots as the inverse question; √(a·b) = √a·√b (derivation from
  squares); cube roots; estimating √n between integers; rational vs irrational results
  (√2's proof sketch in one honest paragraph is welcome). Derivation: √2 is irrational
  (the classic two-column argument, told kindly) OR √a·√b law — pick one, do it well.
- **a-09 Logarithms:** logs as "counting the multiplications" — the inverse of powers;
  log laws mirroring power laws (log(xy) = log x + log y — derivation: count tens);
  log of numbers < 1 is negative; logs turn multiplication into addition; where data
  people meet them: log scales, log loss, log-linear thinking. Derivation: the product
  law for logs from 10^a · 10^b = 10^(a+b).

## Python programs (step 7) — suggested

a-02: adding/multiplying fractions with the `fractions.Fraction` stdlib type.
a-03: decimal expansion of 1/8, 1/3, 1/7 via long division or Fraction; rounding demos.
a-04: percentage-change reporter for a small ledger (before/after prices).
a-05: ratio simplifier with math.gcd; splitting a budget proportionally.
a-06: unitary-method solver (3 workers 4 days → 6 workers ? days).
a-07: power-law playground: 2**10, scientific notation via f-strings.
a-08: integer square roots (math.isqrt), estimating √n between squares.
a-09: digit counting via log10, orders of magnitude ladder (1, 1k, 1M, 1B).

## Verification

Per the master brief; your part letter is A. The verifier's syllabus check requires all
nine lessons a-01…a-09 present — it will pass only once you have added all eight.

When done, report: lesson count added, verifier output (Checks/Passed/Failed), and any
content decisions you made.
