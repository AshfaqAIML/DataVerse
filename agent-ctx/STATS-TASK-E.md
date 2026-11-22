# STATS TASK E — Part E: Bayes and Honest Inference (creates part-e.ts)

Read `agent-ctx/STATS-AUTHORING-MASTER.md` first — it is the law. This brief pins Part E
specifics. (Task ID: SC-E)

## Scope

Create `src/content/stats/part-e.ts` exporting `partE: StatPart` with lessons se-01 … se-08,
a 6-question assessment (ids `se-as-1` … `se-as-6`), and the workshop below. Pinned
cross-part chains: se-01 → sd-11 (Part D's last lesson) + sb-04 (Bayes' rule). This is
the course's FINAL part — its last lesson closes the whole course.

Part header: letter `"E"`, title `"Bayes and Honest Inference: Belief, Evidence, Humility"`,
tagline `"Updating honestly — and the traps that wait for winners"`, description (3-4
sentences: the course's last arc reassembles everything — probability as belief, data as
evidence, decisions as commitments — then names the traps that catch even careful teams:
selection of extremes, the winner's curse, and the quiet p-hacking that manufactures
discoveries; it ends with the checklist of honest practice), outcomes (4-5 bullets),
subjects EXACTLY `["bayesian-statistics", "statistical-inference"]`.

## Lesson list, exact prerequisites, and assigned visuals

| slug | title | prerequisites | minutes | visuals |
|---|---|---|---|---|
| se-01 | The Bayesian Mindset | sd-11, sb-04 | 30 | figure `venn` (evidence ∩ prior); graph prior vs likelihood vs posterior (3 curves) |
| se-02 | Bayes' Rule as Belief Updating | se-01 | 35 | graph sequential posteriors (n = 0, 5, 20, 100) |
| se-03 | Credible Intervals and Bayesian Decisions | se-02 | 30 | lab `confidence`; figure `flowDiagram` of the decision pipeline |
| se-04 | Bayesian A/B Testing and Naive Bayes | se-03 | 35 | lab `distribution`; figure `flowDiagram` of the spam decision |
| se-05 | Likelihood and Maximum Likelihood | se-04 | 35 | graph of a likelihood curve with the MLE marked |
| se-06 | Resampling Inference: Permutation Tests | se-05 | 35 | lab `sampling`; figure `flowDiagram` of the shuffle procedure |
| se-07 | Regression to the Mean and the Winner's Curse | se-06 | 30 | graph scatter + regression line showing shrink; lab `correlation` |
| se-08 | The Inference Checklist: Honest Practice | se-07 | 35 | figure `flowDiagram` of the honest analysis pipeline; figure `venn` of the three schools |

Spine rule applies (se-02…se-08 each include their predecessor) PLUS se-01 lists BOTH
sd-11 and sb-04. Do not add extras.

## Topic guidance (what MUST be covered)

- **se-01 The Bayesian Mindset:** probability as degree of belief vs long-run frequency
  (the two readings, both legitimate, different tools); prior (what you believed before
  this data — the diagnostic gates this lesson), likelihood (what the data says under
  each hypothesis), posterior (the updated belief); posterior ∝ likelihood × prior;
  when priors are uncontroversial (yesterday's data) vs contested (pick a fight on
  purpose); a Bayesian turns the Part D courtroom into a dimmer switch (degree of
  belief) instead of a verdict. Derivation: posterior odds = prior odds × likelihood
  ratio — from Bayes' rule (sb-04) in two algebraic lines, then numbers: prior odds 1:9,
  likelihood ratio 10 → posterior odds 10:9.
- **se-02 Bayes' Rule as Belief Updating:** data arrives in chunks and the posterior of
  yesterday becomes the prior of today (sequential updating — the exponential-weights
  story); grid approximation in Python: a table of candidate parameter values, weight
  each by prior × likelihood, normalize, done — no calculus anywhere; watching the
  posterior sharpen as n grows (the graph shows n = 0, 5, 20, 100); sensitivity: a
  stubborn prior needs more data, and that is a FEATURE (extraordinary claims).
  Derivation: the grid table for a coin's p under 3 heads in 3 flips — prior uniform,
  each grid point's likelihood p³, normalize by the sum — every cell computed.
- **se-03 Credible Intervals and Bayesian Decisions:** summarizing a posterior (mean,
  mode, the 2.5%–97.5% interval); credible vs confidence: "there is a 95% probability
  the parameter lies in THIS interval" is legal for the credible interval and ILLEGAL
  for the confidence interval (the Part C callback — name the difference precisely);
  posterior predictive checks (simulate tomorrow's data from today's posterior);
  decisions under loss: expected loss of each action, pick the minimum — the Bayes
  action (spam: delete vs quarantine vs deliver); why dashboards report posterior
  probabilities and courts of science report p-values. Derivation: expected loss of
  "delete" vs "quarantine" computed from a two-hypothesis posterior with an explicit
  loss table — numbers in, decision out.
- **se-04 Bayesian A/B Testing and Naive Bayes:** the beta family as the coin-update
  machine (prior Beta(a,b) + k heads in n flips → posterior Beta(a+k, b+n−k) — the
  conjugate shortcut stated, the grid method already proved why it works); Bayesian
  A/B: P(B > A) computed from posterior samples — no α, no fixed horizon, peeking is
  legal because beliefs just update (contrast with sd-11's fixed-horizon rule — both
  honest, different contracts); Naive Bayes spam filtering: assume words independent
  given spam, multiply likelihoods, prior × product → posterior; the "naive" name as
  an honest admission (the registry's case study). Derivation: the Naive Bayes
  posterior for one email with 3 indicator words, every factor written and multiplied.
- **se-05 Likelihood and Maximum Likelihood:** the likelihood function L(θ) = P(data |
  θ) — a curve over hypotheses, ranking them by how well they explain THIS data (the
  diagnostic gates this lesson); MLE = the argmax; examples: the mean of a normal is
  the MLE of μ (the least-squares connection — sd-08's line is the MLE under normal
  errors); the MLE of a coin's p is the observed head-rate; likelihood ratios as
  evidence weights (se-01's engine, named); likelihood ≠ probability (it need not
  integrate to 1 over the data). Derivation: MLE of p for a coin — take the log of
  pᵏ(1−p)ⁿ⁻ᵏ, differentiate, set to 0, solve p̂ = k/n — every step, on 7 heads in 10.
- **se-06 Resampling Inference: Permutation Tests:** the logic: if the treatment does
  nothing, the group labels are decoration — shuffle them and recompute the difference;
  the permutation distribution of the difference under "no effect"; the p-value as the
  share of shuffles as extreme as the observed one; no formulas, no normality assumed —
  the assumption is exchangeability; bootstrap CIs revisited properly (sc-08's tool,
  now with its inference license); bootstrapping complex statistics (medians, ratios);
  choosing between tests (t when assumptions hold, permutation when in doubt, bootstrap
  for intervals). Derivation: a 4-per-4-group permutation test EXHAUSTIVELY — the 70
  assignments, the observed difference's rank among them, p = rank/70, all visible.
- **se-07 Regression to the Mean and the Winner's Curse:** extreme first performances
  are talent + luck, and luck does not repeat (the praised rookie's sophomore slump —
  the diagnostic gates this lesson); why hospitals look dangerous and highways look safe
  (selection of extremes); the winner's curse: the winning bid / top pick is
  disproportionately lucky → its true value is lower (the shrinkage cure: regress
  toward the mean, or pool estimates); small schools top both tails of league tables;
  the flight-instructor praise story told honestly (praise looked harmful because
  extremes regress — the mirror trap). Derivation: split a dataset into "top decile
  of a noisy first measurement" → the same units' average second measurement is closer
  to the mean — simulated with a fixed seed, the shrinkage quantified in one line.
- **se-08 The Inference Checklist: Honest Practice:** the three schools side by side
  (frequentist: error rates over studies; Bayesian: belief, updated; likelihoodist:
  evidence ratios) — each in two sentences, when each wins; the p-hacking machine
  named in full (outcome choices, subgroup slicing, stopping rules, HARKing) and the
  pre-registration cure; the false-discovery machinery of modern practice (thousands
  of tests → the winners are enriched with luck — the winner's curse at population
  scale); communicating uncertainty without weasel words (intervals over point
  estimates, "compatible with" over "proves"); bias, variance, and the trade-off in
  one closing paragraph (why no estimator wins everywhere); the course's final
  checklist: question → design → frame → describe → estimate with intervals → test
  honestly → decide → say what you do NOT know. Derivation: no new formula — walk one
  study through the full checklist, every number from the course's own earlier lessons
  (the courier data, the conversion test), and show the honest report each step
  produces.

## Workshop E — "The Posterior Engine"

Title: `Workshop E — The Posterior Engine`. The learner writes ONE stdlib-only Python
program: a grid-approximation Bayesian engine for a conversion rate. Requirements:
(1) a grid of 101 candidate p values 0.00..1.00; (2) prior from a stated belief
(e.g. Beta(3, 7) evaluated on the grid, normalized); (3) data arrives in CHUNKS
(e.g. [(6, 20), (14, 40), (33, 100)] successes per visitors) — after each chunk,
update the grid and print the posterior mean, a 95% credible interval from the grid's
percentiles, and P(p > 0.20); (4) after the final chunk, compute the expected loss of
"ship" vs "hold" under a stated loss (ship gains p−0.20 per visitor if positive, loses
0.10× the shortfall if negative) and print the Bayes action; (5) one verdict line.
Requirements (4-6), steps (4-6), starter with TODOs, reference solution,
`expectedOutput: "COMPUTE"`, concepts list.

## Assessment E

Six questions, ids `se-as-1`…`se-as-6`, covering: the prior (se-01), sequential
updating (se-02), credible vs confidence (se-03), Bayesian A/B (se-04), MLE (se-05),
permutation logic (se-06), regression to the mean (se-07). Pick six of these arcs.
Real misconceptions as distractors. Explanations ≥60 chars.

## Verification

Per the master brief; part letter E. `bun scripts/verify-stats-outputs.ts --part E` must
report `Failed: 0` (syllabus check requires all eight lessons).

When done, report: lesson count, verifier output (Checks/Passed/Failed), content decisions.
