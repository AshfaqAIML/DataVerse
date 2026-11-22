# STATS TASK D — Part D: Testing and Relationships (creates part-d.ts)

Read `agent-ctx/STATS-AUTHORING-MASTER.md` first — it is the law. This brief pins Part D
specifics. (Task ID: SC-D)

## Scope

Create `src/content/stats/part-d.ts` exporting `partD: StatPart` with lessons sd-01 … sd-11,
a 6-question assessment (ids `sd-as-1` … `sd-as-6`), and the workshop below. Pinned
cross-part chains: sd-01 → sc-08 (Part C's last lesson); sd-02 → sd-01 + sb-08;
sd-06 → sd-05 + sa-05.

Part header: letter `"D"`, title `"Testing and Relationships: Evidence Under Oath"`,
tagline `"From p-values to lines of best fit — making claims that survive review"`,
description (3-4 sentences: the part where statistics becomes a courtroom — hypotheses
put to the data, verdicts with named error rates — and then the two-variable toolkit:
scatterplots, correlation, regression, and the confounders that fool them all),
outcomes (4-5 bullets), subjects EXACTLY
`["hypothesis-testing", "correlation", "regression"]`.

## Lesson list, exact prerequisites, and assigned visuals

| slug | title | prerequisites | minutes | visuals |
|---|---|---|---|---|
| sd-01 | The Logic of Hypothesis Testing | sc-08 | 35 | lab `hypothesis`; figure `flowDiagram` of the five steps |
| sd-02 | What a p-Value Is — and Is Not | sd-01, sb-08 | 30 | lab `hypothesis`; figure `venn` of what a p-value is NOT |
| sd-03 | t-Tests: One, Two, and Paired | sd-02 | 35 | lab `hypothesis`; figure `flowDiagram` pick-the-test |
| sd-04 | Errors, Power, and Effect Sizes | sd-03 | 35 | lab `hypothesis`; figure 2×2 decision table (as `areaGrid` or `flowDiagram`) |
| sd-05 | The Multiple Testing Problem | sd-04 | 30 | lab `probability`; figure `flowDiagram` of the forking paths |
| sd-06 | Correlation: Co-Movement, Not Cause | sd-05, sa-05 | 30 | lab `correlation`; figure `venn` of confounder |
| sd-07 | Confounders, Experiments, and Simpson's Paradox | sd-06 | 35 | lab `correlation`; figure `barModel` of the reversal |
| sd-08 | Regression: The Least-Squares Line | sd-07 | 35 | lab `regression`; figure `coordFigure` with a fitted line + residuals |
| sd-09 | Reading a Regression Honestly | sd-08 | 30 | lab `regression`; figure `flowDiagram` of the four assumptions |
| sd-10 | Multiple Regression | sd-09 | 35 | figure `flowDiagram` (partial slope: holding fixed); lab `regression` |
| sd-11 | The Honest A/B Test, End to End | sd-10 | 40 | lab `hypothesis`; figure `flowDiagram` of the A/B lifecycle |

Spine rule applies (sd-02…sd-11 each include their predecessor) PLUS the extra pins
above (sd-02 lists sb-08 too; sd-06 lists sa-05 too). Do not add extras.

## Topic guidance (what MUST be covered)

- **sd-01 The Logic of Hypothesis Testing:** the null as the boring default (nothing
  changed, the coin is fair, the means are equal); the alternative; the test statistic
  as signal over noise t = (x̄ − μ₀)/(s/√n) — a standardized distance, cousin of the
  z-score; the five-step procedure (hypotheses → statistic → p-value → decision vs α →
  report in context); significance level α as the false-alarm budget chosen BEFORE the
  data; one-sided vs two-sided. Derivation: the one-sample t statistic assembled from
  Part C's pieces — x̄ estimates μ, SE = s/√n, distance in SE units.
- **sd-02 What a p-Value Is — and Is Not:** p = P(data this extreme | H₀) — a statement
  about the DATA under the null, never P(H₀ | data); the four classic misreadings
  (p is not the probability the null is true; not the probability of chance; 1−p is not
  the probability the effect is real; p ≠ effect size) — the diagnostic gates this
  lesson; why small p needs big n context (tiny effect, huge n → tiny p);
  statistically significant ≠ important. Derivation: the p-value from the t statistic
  via the sampling distribution under H₀ — one worked number (t = 2.5, df = 24,
  two-sided p ≈ 0.02), each step named.
- **sd-03 t-Tests: One, Two, and Paired:** one-sample (compare a sample mean to a
  claimed value); two-sample (compare two independent groups — pooled or Welch in one
  honest sentence); the PAIRED design: each unit its own control, analyse the
  differences (before-minus-after) with a one-sample t against 0 — why pairing kills
  person-to-person noise; choosing the test by design, not by taste; running it in
  stdlib Python (the statistic + df by hand — no scipy). Derivation: the paired t on a
  5-person stress-workshop dataset, fully worked: differences, d̄, s_d, t = d̄/(s_d/√5).
- **sd-04 Errors, Power, and Effect Sizes:** the 2×2 of reality vs decision (Type I
  false alarm = α; Type II missed detection = β); power = 1−β and what drives it
  (bigger effect, bigger n, less noise); power analysis as study DESIGN (choose n for
  80% power before collecting); Cohen's d (small 0.2 / medium 0.5 / large 0.8) and why
  the effect size belongs in every report; statistical vs practical significance.
  Derivation: Cohen's d computed on the two-courier data from Workshop A, then the
  same d expressed as overlap in plain words.
- **sd-05 The Multiple Testing Problem:** 20 independent tests at α=0.05 → P(at least
  one false alarm) = 1 − 0.95²⁰ ≈ 64%; the garden of forking paths (p-hacking: peeking,
  switching metrics, slicing subgroups until something glitters); Bonferroni (α/m —
  simple, conservative); false discovery rates in one paragraph; the registered
  analysis as the cure; why A/B platforms auto-correct. Derivation: the at-least-one
  false alarm formula from the complement rule (sb-02's trick returning): compute it
  for m = 1, 5, 20, 100 in one aligned pass.
- **sd-06 Correlation: Co-Movement, Not Cause:** scatterplots as the first look (form,
  direction, strength, stragglers); covariance and its scale problem (units!); Pearson r
  = covariance / (sₓ·s_y) — a standardized co-movement in [−1, 1]; r² as shared
  variance; Spearman in one sentence (ranks, robust to outliers/bends); the
  ice-cream/drowning story (third variable: heat) — correlation measures co-movement,
  only design licenses cause; outliers' pull on r; restricted range shrinks r.
  Derivation: r computed by hand on a 6-point dataset (every sum shown), plus the
  claim r ∈ [−1,1] justified via the Cauchy-Schwarz handshake (in words).
- **sd-07 Confounders, Experiments, and Simpson's Paradox:** the confounder defined
  (drives both cause-candidate and effect); observational vs experimental data;
  randomization as the only known cure (it scrambles confounders on average);
  Simpson's reversal: the group-level association flips when the data is pooled (the
  classic Berkeley admissions numbers told honestly as an ILLUSTRATIVE pattern — no
  invented specifics); group-level correlation ≠ individual-level correlation (ecological
  fallacy in one paragraph); stratification as the honest second look. Derivation: a
  2×2×2 reversal table built from invented-but-explicit small numbers, checked line by
  line: each group leans one way, the total leans the other — the arithmetic of the trap.
- **sd-08 Regression: The Least-Squares Line:** predicting y from x: ŷ = b₀ + b₁x;
  least squares DERIVED (the b₁ = r·(s_y/sₓ) slope and the mean-point anchor — show
  the calculus-free argument: the line passes through (x̄, ȳ), and slope formulas that
  minimize the squared residuals); slope in real units ("0.18 saved per extra thousand
  earned" — the diagnostic gates this lesson; the slope is not r); intercept read
  carefully (predicted y at x=0, often meaningless); prediction and its limits;
  connection: r² = share of variance explained. Derivation: b₁ from least squares via
  the "balance the errors" argument, worked on the 6-point dataset from sd-06 so the
  learner SEES the same data give r and then the line.
- **sd-09 Reading a Regression Honestly:** the residual plot as the model's confession
  (bends = curvature, funnels = unequal spread); the four assumptions in plain words
  (straight-line form, independent errors, equal spread, roughly normal residuals for
  inference); extrapolation past the data's edge (the classic doom); leverage and
  influential points (one point can steer the whole line — fit, remove, compare);
  R² worship demolished (a high R² can decorate a bent, dishonest line).
  Derivation: residuals computed and plotted-in-words for the sd-06/sd-08 dataset —
  the same fit, judged honestly.
- **sd-10 Multiple Regression:** more predictors: ŷ = b₀ + b₁x₁ + … + b_kx_k; the
  partial slope as "holding the others fixed" (the phrase that makes regression a
  confounder tool — the sd-07 cure, mechanized); collinearity (predictors telling the
  same story → unstable, swingy slopes); prediction vs explanation goals (R² wants
  more predictors; honest slopes want good design); the multiple-regression mindset in
  stdlib Python (a tiny 2-predictor fit via normal equations with `fractions` or
  floats — keep it small and verified). Derivation: the 2-predictor normal equations
  written out and solved on a 4-row dataset — every coefficient visible.
- **sd-11 The Honest A/B Test, End to End:** the full lifecycle on one story: define
  the metric BEFORE (one primary metric, guardrail metrics); power-plan the sample
  size; randomize assignment; run it fixed-horizon (no peeking — sd-05's sin);
  two-sample test; report the effect size with an interval (Part C returning), not a
  bare p; decide (ship / don't ship / iterate); the business context where this runs
  weekly. Derivation: the end-to-end numbers of one A/B test computed in sequence —
  n from power, t from data, p from t, CI for the lift — one story, every formula the
  part taught, in order.

## Workshop D — "The A/B Test, By Hand"

Title: `Workshop D — The A/B Test, By Hand`. The learner writes ONE stdlib-only Python
program implementing the complete honest A/B test pipeline (no scipy): hard-coded
conversion counts for control (e.g. 312 of 5,030) and treatment (e.g. 357 of 5,020);
computes both proportions, the pooled proportion, the two-proportion z statistic and
its two-sided p-value via a normal CDF implemented with `math.erf`; the 95% CI for the
absolute lift (±1.96·SE of the difference); Cohen's h or the lift in plain relative
terms; and prints a verdict block (p, lift with CI, decision at α = 0.05, and an honest
sentence naming what the test does NOT prove). Requirements (4-6), steps (4-6), starter
with TODOs, reference solution, `expectedOutput: "COMPUTE"`, concepts list.

## Assessment D

Six questions, ids `sd-as-1`…`sd-as-6`, covering: the five steps / H₀ (sd-01), the
p-value reading (sd-02), paired design (sd-03), Type I/II (sd-04), multiple testing
(sd-05), correlation-causation (sd-06/sd-07), slope reading (sd-08). Pick six of these
arcs. Real misconceptions as distractors. Explanations ≥60 chars.

## Verification

Per the master brief; part letter D. `bun scripts/verify-stats-outputs.ts --part D` must
report `Failed: 0` (syllabus check requires all eleven lessons).

When done, report: lesson count, verifier output (Checks/Passed/Failed), content decisions.
