# STATS TASK A — Part A: Describing Data (creates part-a.ts)

Read `agent-ctx/STATS-AUTHORING-MASTER.md` first — it is the law. This brief pins Part A
specifics. (Task ID: SC-A)

## Scope

Create `src/content/stats/part-a.ts` exporting `partA: StatPart` with lessons sa-01 … sa-10,
a 6-question assessment (ids `sa-as-1` … `sa-as-6`), and the workshop below. Part A is the
first part of the course — its lessons carry NO cross-part prerequisites (sa-01 has `[]`).

Part header: letter `"A"`, title `"Describing Data: The Honest Summary"`, tagline
`"A thousand rows become five numbers you can defend"`, description (3-4 sentences,
empathetic tone: everyone has nodded at an "average" they did not trust; this part teaches
the numbers and pictures that summarize a whole dataset honestly — center, spread, shape,
outliers — and the habits that make a summary survive review), outcomes (4-5 bullets),
subjects EXACTLY `["descriptive-statistics", "statistics-thinking"]`.

## Lesson list, exact prerequisites, and assigned visuals

| slug | title | prerequisites | minutes | visuals |
|---|---|---|---|---|
| sa-01 | Rows, Columns, and Cases | (none) | 30 | lab `histogram` (peek at shape); figure `flowDiagram` question→rows→readout |
| sa-02 | The Median and the Mean | sa-01 | 30 | lab `histogram` (mean & median markers); figure `numberline` of sorted values |
| sa-03 | Choosing the Honest Average | sa-02 | 30 | lab `histogram` (skewed shapes); figure `barModel` of two neighborhoods |
| sa-04 | Range, Quartiles, and the Five-Number Summary | sa-03 | 30 | lab `boxplot`; figure `numberline` with quartile marks |
| sa-05 | Variance and Standard Deviation | sa-04 | 35 | lab `boxplot` (two same-mean groups); figure `numberline` of deviations |
| sa-06 | Outliers and the 1.5 IQR Rule | sa-05 | 30 | lab `boxplot` (draggable points!); figure `numberline` with fences |
| sa-07 | Histograms and the Shape of Data | sa-06 | 30 | lab `histogram` (bin slider); figure `flowDiagram` of binning |
| sa-08 | Rates, Risk, and Contingency Tables | sa-07 | 30 | figure `barModel` counts→rates; figure `venn` of two binary variables |
| sa-09 | Standardizing with z-Scores | sa-08 | 35 | lab `normal`; figure `numberline` in raw units vs z units |
| sa-10 | The Honest Readout | sa-09 | 35 | lab `boxplot` (two-group compare); figure `flowDiagram` of the summary workflow |

Spine rule applies (sa-02…sa-10 each include their predecessor). Do not add extras.

## Topic guidance (what MUST be covered)

- **sa-01 Rows, Columns, and Cases:** a dataset is rows (cases/observations) and columns
  (variables); categorical / ordinal / numeric (continuous vs discrete); identifiers and
  dates are not what they look like; tidy data (one row per case, one column per question);
  the question→data→analysis→decision cycle as the course's frame. Derivation: from "a
  spreadsheet of customers" to population vs sample vocabulary (a parameter describes the
  whole, a statistic describes the sample you hold).
- **sa-02 The Median and the Mean:** mean as fair-share (divide the total), median as the
  middle person, mode as the most common; build each by hand on 5-9 values; the pull of
  one extreme value; why coders see the mean everywhere (sum/n is one line). Derivation:
  the mean minimizes total squared distance (show the balancing argument in words +
  numbers on a small dataset).
- **sa-03 Choosing the Honest Average:** right-skew (incomes, house prices, response
  times) drags the mean; resistant statistics; when each average wins (mean for symmetric
  totals, median for skewed typical-ness, mode for categories); "average rent" vs what
  renters pay. Derivation: adding one billionaire to a village — the exact effect on mean
  (total/N) vs median (at most one position).
- **sa-04 Range, Quartiles, and the Five-Number Summary:** quartiles as medians of halves;
  percentiles; the five-number summary (min, Q1, median, Q3, max); IQR as the middle
  half; box plots as its picture (read at a glance, compare groups fairly). Derivation:
  finding a percentile by position (n+1)/2 reasoning on a small sorted list, worked by hand.
- **sa-05 Variance and Standard Deviation:** deviations from the mean; why square (kill
  the sign cancellations, punish big misses); variance as mean squared deviation; sd as
  its square root, back in real units; sample vs population n−1 in one honest sentence
  (why divide by n−1: one degree of freedom spent estimating the mean). Derivation:
  from "average distance is always 0" to the squared-distance recipe, step by step.
- **sa-06 Outliers and the 1.5 IQR Rule:** the fences Q1 − 1.5·IQR and Q3 + 1.5·IQR; why
  1.5 (a convention that catches roughly one-in-a-thousand of normal-ish data — say it is
  a convention, not a law); what to do: investigate (data error? real extreme? different
  population?), document, decide — never silently delete. Derivation: compute the fences
  on a delivery-time dataset by hand and identify which values fall outside.
- **sa-07 Histograms and the Shape of Data:** frequency tables; bin width changes the
  story (too few bins: blob; too many: teeth); count vs density; skewness (which tail is
  long) and modality (uni/bi/multimodal — bimodal often means two populations mixed);
  the shape vocabulary the rest of the course uses. Derivation: bin counting on a real
  40-value dataset, then the same data at two bin widths.
- **sa-08 Rates, Risk, and Contingency Tables:** percentages need a denominator ("per
  100k habit"); rates make different-size groups comparable; contingency tables (row/
  column/marginal/conditional percents — three ways to slice); risk vs rate in one
  paragraph. Derivation: a 2×2 table (ad shown vs clicked) — marginal click rate hides
  both conditional rates; Simpson's door quietly opens (full treatment in Part D).
- **sa-09 Standardizing with z-Scores:** comparing across scales (a 2σ exam vs a 1.5σ
  sprint time); z = (x − x̄)/s; z-scores have mean 0 and sd 1; the 68-95-99.7 rule for
  bell-shaped data as a quick check (the normal formally arrives in sb-08 — promise it);
  when z fails (skewed data). Derivation: prove z has mean 0 and sd 1 from the shifting/
  scaling rules, in words plus one worked number set.
- **sa-10 The Honest Readout:** the full summary workflow in Python (five-number summary,
  mean/sd, a histogram verdict, a two-group comparison) — the registry's "A/B test
  readout" case: describe two groups so a decision meeting can trust the readout;
  describing data responsibly (context, denominators, the summary sentences that survive
  review); the misleading-charts fixes (truncated axes, cherry-picked windows) in one
  honest pass; the eight questions to ask any statistic (who counted, what's the
  denominator, compared to what, what's missing...). Derivation: no new formula — walk
  one dataset end to end and show every number that appears in the readout.

## Workshop A — "One-Page Data Portrait"

Title: `Workshop A — The One-Page Data Portrait`. The learner writes ONE stdlib-only
Python program that takes a hard-coded two-column dataset (delivery times for two
courier companies, ~40 values each), computes for each group: n, mean, median, the
five-number summary, sd, and the 1.5·IQR fences with any flagged outliers, then prints
an aligned comparison table and a verdict line (which courier would you sign, and why —
center, spread, and shape all considered). Requirements (4-6), steps (4-6), starter with
TODOs, reference solution, `expectedOutput: "COMPUTE"`, concepts list.

## Assessment A

Six questions, ids `sa-as-1`…`sa-as-6`, covering: cases vs variables (sa-01), mean/median
pull (sa-02), choosing the average for skewed data (sa-03), computing a five-number
summary (sa-04), sd interpretation (sa-05), outlier rule (sa-06) or z-scores (sa-09).
Real misconceptions as distractors. Explanations ≥60 chars.

## Verification

Per the master brief; part letter A. `bun scripts/verify-stats-outputs.ts --part A` must
report `Failed: 0` (syllabus check requires all ten lessons).

When done, report: lesson count, verifier output (Checks/Passed/Failed), content decisions.
