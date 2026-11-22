# STATS TASK C — Part C: Sampling and Estimation (COMPLETES part-c.ts)

Read `agent-ctx/STATS-AUTHORING-MASTER.md` first — it is the law. This brief pins Part C
specifics. (Task ID: SC-C)

## Scope — read carefully, this part is DIFFERENT

`src/content/stats/part-c.ts` ALREADY EXISTS with lessons sc-01, sc-02, sc-03 fully
authored (committed, high quality — sc-01 is the course's reference exemplar) and with
`output: "COMPUTE"` placeholders still unfilled. **The file is TRUNCATED**: it ends right
after sc-03's `takeaways` array and closing `},` — the `lessons` array is never closed and
the part's `assessment` + `workshop` are missing.

Your job:
1. READ the whole existing file first (in chunks — it is ~950 lines). Do NOT rewrite or
   reorder sc-01..sc-03; do not change their titles, minutes, prerequisites, or content.
   (If you find a genuine factual error, fix it minimally and note it in your report.)
2. APPEND lessons sc-04 … sc-08 (fully authored to the master brief's standard), matching
   the existing style, voice and density exactly.
3. CLOSE the `lessons` array, then add the part's `assessment` (6 questions,
   ids `sc-as-1` … `sc-as-6`) and `workshop` (below), then close the part object
   (`};`) exactly like `src/content/math/part-e.ts` ends.
4. Fill ALL outputs: the file's existing 9 `COMPUTE` placeholders plus your new ones,
   via `bun scripts/verify-stats-outputs.ts --part C --fix`.

The part header (letter "C", title "Sampling and Estimation: From Sample to Truth",
tagline, description, outcomes, subjects `["sampling", "confidence-intervals"]`) is
already correct — leave it unchanged.

## Lesson list for the lessons YOU author (sc-04..sc-08)

| slug | title | prerequisites | minutes | visuals |
|---|---|---|---|---|
| sc-04 | The Central Limit Theorem and the Standard Error | sc-03 | 35 | lab `sampling`; lab `normal` |
| sc-05 | Confidence Intervals for a Mean | sc-04 | 35 | lab `confidence`; figure `numberline` with an interval marked |
| sc-06 | The t Distribution and Small Samples | sc-05 | 30 | lab `confidence`; graph normal pdf vs t pdf (t heavier tailed) |
| sc-07 | Confidence Intervals for Proportions | sc-06 | 35 | lab `confidence`; figure `flowDiagram` of the 1,067-stranger story |
| sc-08 | The Bootstrap | sc-07 | 35 | lab `sampling`; lab `confidence` |

Spine rule applies (sc-04…sc-08 each include their predecessor). Existing pins you must
keep: sc-01 → [sb-10], sc-02 → [sc-01], sc-03 → [sb-09, sc-01, sc-02]. Do not add extras.

## Topic guidance (what MUST be covered)

- **sc-04 The Central Limit Theorem and the Standard Error:** the CLT: for large n, the
  sampling distribution of the mean is approximately normal — whatever the parent's
  shape (the promise sb-08 made, kept); how large is "large" (skewed parents need more;
  "exactly 30" is folklore, not law — sc-03 already said so, agree with it); the SE
  formally: SE = σ/√n (sc-03 introduced the sampling distribution; here it gets its
  width formula and its name); the √n price tag: quadruple n → halve the error; 16× the
  data for one more decimal; estimating σ with s (the bridge to Part D's t). Derivation:
  SE = σ/√n from Var(x̄) = σ²/n (sb-09's variance-addition result) — one honest chain,
  then the n→4n halving shown numerically.
- **sc-05 Confidence Intervals for a Mean:** from point estimate to interval:
  x̄ ± z*·SE; the logic of "95% confident" (procedure coverage — 95 of 100 studies'
  intervals catch μ; any ONE interval either does or does not, you never learn which);
  the three classic misreadings named and demolished (the diagnostic gates this lesson —
  the correct reading is "the procedure catches the truth in 95% of its uses");
  trading width for confidence (99% wider than 90%); when σ is known vs unknown (hand
  off to sc-06). Derivation: x̄ ± 1.96·σ/√n from "the middle 95% of sample means lands
  within 1.96 SEs of μ" — the two-sided flip from sampling distribution to interval,
  every step shown.
- **sc-06 The t Distribution and Small Samples:** when s replaces σ, the interval needs
  the t family — a bell with fat tails that shrinks as n grows (Gosset/Student's brewery
  story in two sentences); t* > z* at every n, converging to z*; the degrees of freedom
  n−1 in one honest sentence; the t interval x̄ ± t*·s/√n; reading t quantiles
  (t*(0.975, 29) = 2.045 vs z* = 1.96); paired data preview (Part D's paired t-test
  builds here). Derivation: compare z* and t* at n = 5, 10, 30, 100 in one aligned
  computation — the fat-tail premium shrinking to zero.
- **sc-07 Confidence Intervals for Proportions:** the sample proportion p̂ and its SE
  = √(p̂(1−p̂)/n); the interval p̂ ± z*·SE; poll margins of error ("50% ± 3 points"
  decoded — this is that arithmetic); sample size planning: solve n = (z*/m)²·p̂(1−p̂)
  → the famous n ≈ 1,067 for ±3 points at 95% with p̂ = 0.5 (the part description's
  promise); the 0.5 worst case; when p is small (rare events need care). Derivation:
  from m = z*·SE solve for n step by step; plug m = 0.03, z* = 1.96, p̂ = 0.5 →
  n = (1.96/0.03)² × 0.25 ≈ 1,067.1 → 1,068 rounded UP (never underpower by rounding down).
- **sc-08 The Bootstrap:** when no formula exists (median, ratio, trimmed mean,
  correlation of weird data), resample WITH replacement from the sample itself — the
  sample as a stand-in population; the bootstrap distribution of the statistic ≈ its
  sampling distribution; percentile intervals; why it works (the sample resembles the
  population the way a spoonful resembles the pot — Part C's opening metaphor returns);
  when it fails (tiny n, extreme dependence); the bootstrap as the honest default of
  modern practice + the part's closing checklist (frame → design → SE → interval →
  honest sentence). Derivation: one worked bootstrap of the MEDIAN on a 9-value dataset
  — list resamples, compute medians, take percentiles; every step visible.

## Workshop C — "The Margin-of-Error Machine"

Title: `Workshop C — The Margin-of-Error Machine`. The learner writes ONE stdlib-only
Python program that: (1) takes a hard-coded population of 10,000 delivery times
(generate deterministically in code, e.g. a seeded mixture), (2) draws a simple random
sample of 100 (seed fixed), computes x̄ and s, builds the 95% t-interval, and checks
whether it caught the true population mean; (3) repeats the whole study 500 times and
reports the EMPIRICAL COVERAGE (how many of the 500 intervals caught μ — expect ≈ 95%);
(4) prints the sample-size table for ±3, ±2, ±1 points at 95% for a proportion
(the 1,067 story in code); (5) closes with a verdict line on coverage vs the nominal
level. Requirements (4-6), steps (4-6), starter with TODOs, reference solution,
`expectedOutput: "COMPUTE"`, concepts list.

## Assessment C

Six questions, ids `sc-as-1`…`sc-as-6`, covering: SE arithmetic (sc-04), the correct
CI reading (sc-05), t vs z (sc-06), the 1,067 arithmetic (sc-07), what the bootstrap
does (sc-08), and the frame/bias spine (sc-01/sc-02). Real misconceptions as
distractors. Explanations ≥60 chars.

## Verification

Per the master brief; part letter C. `bun scripts/verify-stats-outputs.ts --part C` must
report `Failed: 0` (syllabus check requires all eight lessons sc-01..sc-08).

When done, report: lesson count, verifier output (Checks/Passed/Failed), content decisions.
