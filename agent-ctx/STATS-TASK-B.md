# STATS TASK B — Part B: Probability (creates part-b.ts)

Read `agent-ctx/STATS-AUTHORING-MASTER.md` first — it is the law. This brief pins Part B
specifics. (Task ID: SC-B)

## Scope

Create `src/content/stats/part-b.ts` exporting `partB: StatPart` with lessons sb-01 … sb-10,
a 6-question assessment (ids `sb-as-1` … `sb-as-6`), and the workshop below. Lesson sb-01
depends on sa-10 (Part A's last lesson) — the pinned cross-part chain.

Part header: letter `"B"`, title `"Probability: The Arithmetic of Chance"`, tagline
`"From dice to disease tests — the grammar of uncertainty"`, description (3-4 sentences:
probability is the course's second language — the honest way to talk about things you
cannot predict; from sample spaces through Bayes' rule to the distributions every later
formula leans on), outcomes (4-5 bullets), subjects EXACTLY
`["probability", "probability-distributions"]`.

## Lesson list, exact prerequisites, and assigned visuals

| slug | title | prerequisites | minutes | visuals |
|---|---|---|---|---|
| sb-01 | Randomness and Sample Spaces | sa-10 | 30 | lab `probability`; figure `flowDiagram` of experiment→outcomes→event |
| sb-02 | Unions, Intersections, and the Addition Rule | sb-01 | 30 | figure `venn` (king ∪ heart); lab `probability` |
| sb-03 | Conditional Probability | sb-02 | 30 | figure `venn` (shrunken world); lab `probability` |
| sb-04 | Bayes' Rule and the Base-Rate Trap | sb-03 | 35 | figure `flowDiagram` (the 10,000-people room); figure `venn` |
| sb-05 | Expected Value | sb-04 | 30 | figure `barModel` of outcomes; graph of a raffle's EV balance |
| sb-06 | Random Variables and Discrete Distributions | sb-05 | 35 | lab `distribution` (pmf/cdf); figure `barModel` as pmf |
| sb-07 | Continuous Distributions | sb-06 | 30 | lab `distribution`; figure `areaGrid` shading probability as area |
| sb-08 | The Normal Distribution | sb-07 | 30 | lab `normal`; graph `exp(-((x-mu)**2)/(2*sigma**2))` with params mu, sigma |
| sb-09 | Averages of Chance: The Law of Large Numbers | sb-08 | 30 | graph of running mean converging (two curves: fair/loaded coin); lab `probability` |
| sb-10 | Estimating Probability by Simulation | sb-09 | 35 | lab `probability`; graph of empirical proportion converging on truth |

Spine rule applies (sb-02…sb-10 each include their predecessor). Do not add extras.

## Topic guidance (what MUST be covered)

- **sb-01 Randomness and Sample Spaces:** randomness as long-run frequency (a single flip
  has no probability you can check; a million do); sample space = the complete honest
  list (die {1..6}, two dice 36 pairs); events as subsets; equally likely outcomes and
  counting (the product rule); the vocabulary every later lesson leans on. Derivation:
  P(event) = favorable outcomes / total outcomes ONLY when equally likely — show the
  failure case (loaded die) and the fix (long-run frequency).
- **sb-02 Unions, Intersections, and the Addition Rule:** complement rule P(Aᶜ)=1−P(A)
  (the most useful trick in the course); union and intersection; the addition rule
  P(A∪B) = P(A)+P(B)−P(A∩B) and WHY the subtraction (double-counting the overlap); work
  the king-or-heart example exactly: 4/52 + 13/52 − 1/52 = 16/52; mutually exclusive as
  the special case. Derivation: the addition rule from counting a Venn diagram's regions.
- **sb-03 Conditional Probability:** shrinking the world you condition on; P(A|B) =
  P(A∩B)/P(B); the multiplication chain; independent events (P(A|B)=P(A)); independence
  is NOT mutual exclusivity (the classic confusion — say it twice); conditional
  proportions in a table. Derivation: P(A|B) from a 2×2 table of 200 website visitors
  (mobile vs bought), worked both directions.
- **sb-04 Bayes' Rule and the Base-Rate Trap:** the disease-test story in full (1%
  prevalence, 99% accurate, positive → ~50%); the 10,000-people room arithmetic (100
  sick → 99 true positives; 9,900 healthy → 99 false positives; 198 positives, half
  real); Bayes' rule derived from conditional probability (P(H|E) = P(E|H)P(H)/P(E));
  the base-rate trap as the general name; why rare-event alarms mostly ring false
  (fraud detection, security alerts). Derivation: Bayes' rule from the two conditional
  definitions — two lines, no leaps — then the room-count check.
- **sb-05 Expected Value:** the weighted average of the future; EV = Σ x·P(x); the
  raffle: (1/1000)(498) + (999/1000)(−2) = −1.5; EV of a decision, not a promise (you
  never get the expected value, you get one draw); variance of a gamble in one paragraph;
  insurance and casinos as EV businesses. Derivation: EV from the long-run average —
  if you played N times, total winnings / N → EV (connect to sb-09's law).
- **sb-06 Random Variables and Discrete Distributions:** a random variable is a number
  attached to each outcome (dice sum, sales tomorrow); PMF (probability for each value,
  sums to 1); CDF (accumulated so far); mean and variance OF A DISTRIBUTION (μ = Σx·p(x),
  σ² = Σ(x−μ)²·p(x)); linearity: E[X+Y] = E[X]+E[Y] (why averages of costs work); the
  binomial family (n tries, p each — derive its pmf from choosing which tries succeed);
  the Poisson in one paragraph (rare events per interval: server failures, typos).
  Derivation: E[die] = 3.5 from Σx·p(x), then Var[die] = 2.9167 (35/12), fully worked.
- **sb-07 Continuous Distributions:** a continuum has uncountably many values →
  probability per exact value is 0, probability lives in AREAS; the PDF (height ∝
  likelihood, never a probability itself); the CDF as the accumulated area; percentiles;
  uniform on [a,b] (flat, area = 1/(b−a)); the exponential in one paragraph (waiting
  times); heavy tails in one honest paragraph (income, file sizes — the normal is not
  the only bell in town). Derivation: for uniform on [0,10], P(3 ≤ X ≤ 7) = area =
  width × height = 4 × 0.1 = 0.4 — probability as area, once, slowly.
- **sb-08 The Normal Distribution:** the bell with parameters μ and σ; the 68-95-99.7
  rule (derive-ish: ±1σ ≈ 68%, ±2σ ≈ 95%, ±3σ ≈ 99.7%); standardization: z = (x−μ)/σ
  as common currency (callback to sa-09); reading normal tables/quantiles (1.645, 1.96,
  2.576 — the three numbers the rest of the course reuses); why the normal keeps
  appearing: averages! (the promise Part C keeps — the CLT). Derivation: heights
  N(170, 8): P(X > 186) = P(z > 2) = 2.5% by the rule, worked both in raw and z units.
- **sb-09 Averages of Chance: The Law of Large Numbers:** the average of many draws
  settles toward μ (weak LLN in plain words); WHY averaging shrinks wobble: lucky and
  unlucky draws dilute each other; the sample mean of n draws has sd σ/√n (state it,
  prove it in Part C); the gambler's fallacy (the coin owes you nothing) and the hot
  hand (streaks happen by chance); regression to the mean previewed in one sentence
  (full treatment se-07). Derivation: Var(x̄) = σ²/n from independence and variance
  addition — shown on a 2-draw example step by step: Var[(X₁+X₂)/2] = (1/2)²Var[X₁] +
  (1/2)²Var[X₂] = (1/4)(σ²+σ²) = σ²/2 — then the √n law.
- **sb-10 Estimating Probability by Simulation:** when arithmetic dies (no formula),
  simulate: seeded `random`, repeat N times, count; the birthday problem (23 people,
  ~50.7% shared birthday — simulate AND explain the multiplication-rule arithmetic);
  the Monty Hall problem (simulate the switch strategy, 2/3); empirical → theory as N
  grows (another LLN appearance); simulation as the auditor of formulas throughout this
  course. Derivation: the birthday arithmetic — P(no shared) = 365/365 × 364/365 × … —
  first five factors computed, the pattern named, the 23-person punchline stated.

## Workshop B — "The Casino Audit"

Title: `Workshop B — The Casino Audit`. The learner writes ONE stdlib-only Python program
that audits a rigged dice game: a die where face 6 has probability 0.20 and faces 1-5
share the rest (0.16 each); the house pays 6 currency units on a six, 1 unit on a five,
nothing otherwise, and charges 2 to play. The program computes the exact EV from the
distribution, then simulates 100,000 plays (seed 42) in one pass, comparing empirical
win rate, empirical EV, and per-play outcomes histogram (counts per outcome) against
theory, and prints a verdict line naming the house edge. Requirements (4-6), steps
(4-6), starter with TODOs, reference solution, `expectedOutput: "COMPUTE"`, concepts.

## Assessment B

Six questions, ids `sb-as-1`…`sb-as-6`, covering: sample space (sb-01), addition rule
with overlap (sb-02), conditional probability from a table (sb-03), Bayes/base rate
(sb-04), expected value (sb-05), 68-95-99.7 (sb-08). Real misconceptions as distractors.
Explanations ≥60 chars.

## Verification

Per the master brief; part letter B. `bun scripts/verify-stats-outputs.ts --part B` must
report `Failed: 0` (syllabus check requires all ten lessons).

When done, report: lesson count, verifier output (Checks/Passed/Failed), content decisions.
