/**
 * PART D — TESTING AND RELATIONSHIPS, fragment 2 (chunk SC-D2r2): lessons sd-03, sd-04.
 *
 * sd-03 trains the t-test family as ONE machine fed three designs: one column
 * against a claimed value, two independent groups, and the paired design where
 * each unit is its own control — subtract first, then a one-sample t on the
 * differences. The design picks the test, never taste; running the unpaired
 * recipe on paired data dissolves the stress-workshop finding from t = 6.00
 * to t = 1.29 on identical numbers — the demonstration the course diagnostic
 * gates this lesson on.
 *
 * sd-04 prices the two ways a verdict can be wrong: the false alarm (Type I,
 * budgeted by α back in sd-01) and the missed detection (Type II, β). Power
 * is chosen at design time — effect size, sample size, noise — and Cohen's d
 * puts the size back into every report, computed here on Workshop A's two
 * couriers and translated into a 61/39 overlap a person can feel.
 *
 * Every Python output below is the real stdout of the snippet, produced by
 * running it on CPython (chunk-protocol amendment to the master brief).
 */
import type { StatLesson } from "@/lib/statscourse/types";
import { areaGrid, flowDiagram } from "@/lib/mathcourse/svgfig";

export const fragD2: StatLesson[] = [
    // =========================================================================
    // sd-03 — T-TESTS: ONE, TWO, AND PAIRED
    // =========================================================================
    {
      slug: "sd-03",
      title: "t-Tests: One, Two, and Paired",
      minutes: 35,
      summary:
        "One statistic — how far the average sits from the boring default, in units of its own wobble — serves three designs: one column against a claimed value, two independent groups, and the quiet superpower where each person is their own control. The design picks the test; the paired subtraction deletes person-to-person noise.",
      objectives: [
        "Choose among the one-sample, two-sample, and paired t-tests by the design of the data — never by taste or by which output looks better",
        "Run the paired t-test by hand: differences, d̄, s_d, t = d̄ ÷ (s_d ÷ √n), df = pairs − 1",
        "Explain why pairing removes person-to-person noise — and quantify what the wrong test loses on the same numbers",
        "Compute Welch's two-sample t and its df, and say in one honest sentence what its relaxed assumption costs",
        "Run all three tests in stdlib Python, with the p-value measured as a tail area rather than imported",
      ],
      prerequisites: ["sd-02"],

      analogy: {
        scene:
          "Every April, a running club tests a new racing shoe the only way its coach trusts: ten members run the five-kilometre loop twice — once in their usual trainers, once in the new pair, order decided by coin. Beatrix finishes both loops under twenty-two minutes; Otto needs thirty-five for both; between them the club spans thirteen minutes of sheer person. The shoe's honest effect, if there is one, is seconds. So the coach never pits Beatrix-in-new-shoes against Otto-in-old-shoes — that race would be decided by legs, not rubber. She writes each runner's two times side by side, subtracts, and reads the ten differences: eight runners a few seconds faster, one flat, one slower. The club's verdict lives in that small column of subtractions, where every runner has already raced the only opponent that matters — themselves.",
        bridge:
          "The three tests in this lesson differ on exactly the coach's question: who is the control? A single column of numbers against a claimed value; one group of people against a different group; or — the coach's quiet superpower — the same units measured twice, subtracted, and held against the change-nothing default. The design of the data picks the test before any arithmetic begins.",
      },

      intuition: [
        "Strip the t-test family to its engine and one move remains, the same move sd-01 assembled: how many standard errors does the average sit from the boring default? sd-02 then priced that distance with the fat-tailed bell sc-06 supplied for small samples. Nothing new is needed today — what changes across the three tests is what counts as the boring default and what counts as the wobble. One column of measurements against a claimed value? The default is the claim, the wobble is the column's own spread. Two separate groups of people? The default is 'the two crowds share one centre', and the wobble must now cover both crowds, because each average brings its own person-to-person noise to the comparison.",
        "Two independent groups carry the noisiest version of the question, and it is worth seeing where the noise comes from. If one group of users tries the old onboarding and a different group tries the new one, the difference between the two averages wobbles for two reasons: the genuine change, and the ordinary fact that different people were sampled into each group. The standard error of a difference has to stack both wobbles — that is why comparing two groups of six needs more evidence than it looks like it should. And there is one more honesty clause, stated here once: the classic recipe quietly assumes both crowds spread out equally. The relaxed version — named below — lets each crowd keep its own spread and pays for it with a slightly stranger degrees-of-freedom number; when group sizes are equal the two recipes give the same t and barely differ otherwise, which is why the relaxed one is the sensible default.",
        "Now the coach's design. Measure the same person twice — same runner, both shoes — and a subtraction happens before any test does: each person's before-minus-after. Whatever made Beatrix Beatrix (young knees, competitive streak) and Otto Otto (a fondness for the pub the night before) appears in BOTH of their measurements, so the subtraction deletes it. What survives is each person's own change plus their own day-to-day wobble — a far smaller noise to shout over. The stress-workshop numbers below make this concrete: the before-scores spread with a variance of 51.5, the after-scores with 57.0, and the five differences with just 5.0. The subtraction deleted about nine-tenths of the noise the unpaired recipe would have to fight, without recruiting a single extra participant.",
        "So the choosing is not a matter of taste, and it is never a matter of which output looks better. Look at how the data was gathered: one column plus a claimed value is a one-sample question; two columns of different people is a two-sample question; two columns of the same people, pages, machines, or requests is a paired question — subtract first, then run the one-sample machinery on the differences against zero. Running the wrong test is not a technicality: on the workshop's ten numbers, the paired analysis finds t = 6.00 (p = 0.0039) and the unpaired recipe on the same numbers finds t = 1.29 (p = 0.23) — a real finding dissolved into a shrug by asking the wrong question about the noise. Pairing has honest prices too: twenty people measured twice give twenty differences, not forty independent observations, and the first attempt can leave a mark on the second (practice, tiredness) — which is why the coin flip deciding the order is part of the design, not decoration.",
      ],

      terminology: [
        {
          term: "One-sample t-test",
          symbol: "t = (x̄ − μ₀) ÷ (s ÷ √n)",
          plain: "One column of measurements against one claimed value — is the average far enough from the claim to doubt it?",
          formal: "Tests H₀: μ = μ₀ using the standardized distance of the sample mean from the claim; the statistic follows the t distribution with n − 1 degrees of freedom (sc-06's fat-tailed bell) because s estimates the spread.",
        },
        {
          term: "Independent two-sample t-test",
          symbol: "t = (x̄₁ − x̄₂) ÷ SE",
          plain: "Two separate groups of different units — does one crowd's centre sit far enough from the other's?",
          formal: "Compares two independent means with H₀: μ₁ = μ₂; the standard error of the difference combines both groups' sampling wobble, SE = √(s₁²/n₁ + s₂²/n₂) in the relaxed version below.",
        },
        {
          term: "Welch's version",
          plain: "The honest two-sample default: let each group keep its own spread instead of assuming the two spreads match.",
          formal: "The unequal-variance t-test: SE = √(s₁²/n₁ + s₂²/n₂) with degrees of freedom computed from the two spreads and sizes; when n₁ = n₂ the t statistic is identical to the pooled version and only df shifts slightly — so the relaxed assumption costs almost nothing.",
        },
        {
          term: "Paired t-test",
          symbol: "t = d̄ ÷ (s_d ÷ √n)",
          plain: "Same units measured twice: subtract each unit's pair, then run the one-sample machinery on the differences against zero.",
          formal: "For matched pairs d = after − before, tests H₀: mean difference = 0 with t = d̄ ÷ (s_d ÷ √n) and df = pairs − 1; pairing removes unit-to-unit baseline variation, trading it for the usually smaller within-unit change wobble.",
        },
        {
          term: "Paired differences",
          symbol: "d",
          plain: "Each person's own before-and-after subtraction — the one small column the whole paired test runs on.",
          formal: "The per-pair differences d = after − before; the analysis never treats the two original columns as independent samples, because the design made them two looks at the same units.",
        },
        {
          term: "Carryover effect",
          plain: "The first measurement leaving a mark on the second — practice, fatigue, memory. The honest price of pairing.",
          formal: "A lingering influence of the first condition on responses in the second; order randomization (and washout gaps where possible) are the standard defenses, which is why the coach's coin flip is part of the design.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "hypothesis",
          title: "The t-test lab: one machine, three ways to feed it",
        },
        {
          kind: "figure",
          spec: {
            svg: flowDiagram([
              "Ask the design: who is the control?",
              "One column vs a claimed value → one-sample t",
              "Two separate groups → two-sample t (Welch)",
              "Same units twice → paired t on the differences",
              "Report t, df, p — and the size (sd-04)",
            ]),
            caption:
              "Pick the test by design, not by taste. The shape of the data — one column plus a claim, two columns of different people, or two columns of the same people — decides which noise goes under the square root BEFORE any p-value is computed. The last box is the discipline sd-04 adds: a verdict without its effect size is half a report.",
            alt: "A vertical flow diagram of five steps: ask who is the control; one column versus a claimed value leads to a one-sample t; two separate groups lead to a two-sample t with Welch's version; the same units measured twice lead to a paired t on the differences; and every verdict is reported with t, df, p and the effect size.",
          },
        },
      ],

      derivation: {
        title: "The paired t, fully worked: five people, one workshop",
        intro:
          "sc-06 promised this move: measure the same people twice, treat the differences as your one small sample. Five volunteers complete a stress questionnaire before and after a resilience workshop (0–100 scale, higher = more stressed). Every number below is on the table.",
        steps: [
          {
            do: "Fix the design before any arithmetic: each person measured twice, so each person is their own control. The evidence is the five differences, not the two columns.",
            math: "d = before − after = 7, 9, 5, 6, 3",
            why: "The design (same person twice) decides the test; the subtraction is where Beatrix's and Otto's personal baselines cancel.",
          },
          {
            do: "Centre the differences.",
            math: "d̄ = (7 + 9 + 5 + 6 + 3) ÷ 5 = 30 ÷ 5 = 6 points",
          },
          {
            do: "Spread of the differences, with sc-06's n − 1 habit.",
            math: "gaps from d̄: +1, +3, −1, 0, −3 → squares 1, 9, 1, 0, 9 → sum 20",
            why: "One mean has already been taken from this column, so five differences leave four free swings — the same df bookkeeping as always.",
          },
          {
            do: "The standard error of d̄ — the differences' own wobble, shrunk by √n.",
            math: "s_d = √(20 ÷ 4) = √5 = 2.236 → SE = s_d ÷ √5 = 2.236 ÷ 2.236 = 1.000",
            why: "The same s ÷ √n shrinkage Part C built for one average, applied to the difference column — with five people the two √5s cancel exactly.",
          },
          {
            do: "Assemble the one-sample t statistic against the change-nothing default.",
            math: "t = (d̄ − 0) ÷ (s_d ÷ √n) = 6 ÷ 1 = 6.00, df = 5 − 1 = 4",
            why: "sd-01's standardized distance, with the distance now being d̄ from zero and the units being standard errors of the difference column.",
          },
          {
            do: "Read the verdict with sd-02's logic — then price the design by mis-using it.",
            math: "paired: t = 6.00, df = 4, p = 0.0039 · unpaired: t = 1.29, df = 8, p = 0.234",
            why: "Unpaired, the two columns carry variances 51.5 and 57.0 — almost pure person-to-person baseline noise the subtraction deleted (difference variance 5.0).",
          },
        ],
        result:
          "Paired: t = 6.00 with df = 4, two-sided p = 0.0039 — the workshop's 6-point average stress drop is more than the change-noise can plausibly produce. The same ten numbers fed to the unpaired recipe dissolve to t = 1.29 (p = 0.23): the design is not decoration, it is the difference between a finding and a shrug.",
      },

      examples: [
        {
          title: "Example 1 — One column against a promise (one-sample t)",
          problem:
            "A food-delivery platform's ads promise 'your order at the door in 30 minutes on average'. A secret shopper times 8 evening orders: 34, 29, 41, 30, 36, 38, 31, 39 minutes. Is the promise being kept at the 5% level?",
          steps: [
            { do: "Centre and spread of the sample.", math: "x̄ = 278 ÷ 8 = 34.75 min · s = 4.464" },
            { do: "The standard error of the average.", math: "SE = s ÷ √n = 4.464 ÷ 2.828 = 1.578" },
            { do: "The standardized distance from the promised value.", math: "t = (34.75 − 30) ÷ 1.578 = 3.01 with df = 7" },
            { do: "The p-value: how extreme is t = 3.01 under the fat-tailed bell with 7 free swings?", math: "p = 0.0197 (two-sided) < 0.05 → the promise is not being kept" },
            { do: "Cross-check with sc-06's fence, because a two-sided 5% test and a 95% interval are one machine in two costumes.", math: "34.75 ± 2.365 × 1.578 = [31.02, 38.48] — 30 sits outside" },
          ],
          answer:
            "t = 3.01, df = 7, two-sided p = 0.0197: at the 5% level the honest verdict is that the true mean delivery time exceeds 30 minutes. The interval agrees — every plausible value for the mean sits above 31 minutes — and the honest report adds the size: the shortfall is about 4.75 minutes on a typical evening (the full size-and-uncertainty readout is sd-04's business).",
          check: {
            code: "times = [34, 29, 41, 30, 36, 38, 31, 39]\nn = len(times)\nxbar = sum(times) / n\ns = (sum((t - xbar) ** 2 for t in times) / (n - 1)) ** 0.5\nse = s / n ** 0.5\nt = (xbar - 30) / se\nprint(f\"n = {n}, xbar = {xbar:.2f} min, s = {s:.4f}, SE = {se:.4f}\")\nprint(f\"t = ({xbar:.2f} - 30) / {se:.4f} = {t:.4f} with df = {n - 1}\")\nprint(f\"95% CI: {xbar:.2f} +- 2.365 x {se:.4f} = [{xbar - 2.365 * se:.2f}, {xbar + 2.365 * se:.2f}]\")\nprint(f\"promised 30 min inside the interval? {xbar - 2.365 * se <= 30 <= xbar + 2.365 * se}\")",
            output: "n = 8, xbar = 34.75 min, s = 4.4641, SE = 1.5783\nt = (34.75 - 30) / 1.5783 = 3.0095 with df = 7\n95% CI: 34.75 +- 2.365 x 1.5783 = [31.02, 38.48]\npromised 30 min inside the interval? False",
            note: "The flag and the fence agree, as they must: a two-sided 5% test rejects exactly when the claimed value falls outside the 95% interval.",
          },
        },
        {
          title: "Example 2 — Two independent groups (two-sample t, Welch honest)",
          problem:
            "A product team pilots two onboarding flows on separate users: a video tour (6 users) and an interactive checklist (6 users), measuring minutes to first meaningful action. Video: 12, 15, 9, 14, 11, 13. Checklist: 9, 11, 8, 12, 10, 8. Different people in each group — which design, which test, which verdict at 5%?",
          steps: [
            { do: "Design first: separate users per flow — two independent groups, so the two-sample t (no pairing exists to exploit).", math: "x̄_video = 12.333 min · x̄_check = 9.667 min" },
            { do: "The standard error of the difference stacks both groups' wobble.", math: "SE = √(4.667 ÷ 6 + 2.667 ÷ 6) = √1.222 = 1.106" },
            { do: "The statistic and Welch's degrees of freedom.", math: "t = (12.333 − 9.667) ÷ 1.106 = 2.41 · df = 9.31" },
            { do: "The p-value, and the pooled comparison as the honesty check.", math: "Welch: p = 0.038 · pooled (df = 10): p = 0.037 — same t, same verdict" },
          ],
          answer:
            "Independent two-sample design, Welch's version: t = 2.41, df ≈ 9.3, two-sided p = 0.038 — at the 5% level the checklist gets users to their first action about 2.7 minutes faster. The honest sentence about pooled versus Welch: the classic recipe assumes equal spreads; Welch drops that assumption and here costs nothing (equal group sizes give the identical t, with df 10 versus 9.3 barely moving the p-value). With six users per group the evidence is thin — the size of that 2.7 minutes, with its interval, belongs in the report too (sd-04).",
          check: {
            code: "import math\nA = [12, 15, 9, 14, 11, 13]\nB = [9, 11, 8, 12, 10, 8]\ndef stats(v):\n    m = sum(v) / len(v)\n    var = sum((x - m) ** 2 for x in v) / (len(v) - 1)\n    return m, var\ndef p_two(t, df):\n    c = math.gamma((df + 1) / 2) / (math.sqrt(df * math.pi) * math.gamma(df / 2))\n    f = lambda x: c * (1 + x * x / df) ** (-(df + 1) / 2)\n    w, m = 60.0, 6000\n    s = f(t) + f(t + w)\n    for i in range(1, m):\n        s += (4 if i % 2 else 2) * f(t + i * w / m)\n    return 2 * s * (w / m) / 3\nm1, v1 = stats(A)\nm2, v2 = stats(B)\nse = math.sqrt(v1 / 6 + v2 / 6)\nt = (m1 - m2) / se\ndf = (v1 / 6 + v2 / 6) ** 2 / ((v1 / 6) ** 2 / 5 + (v2 / 6) ** 2 / 5)\nprint(f\"video tour: xbar = {m1:.3f} min, s^2 = {v1:.4f}\")\nprint(f\"checklist:  xbar = {m2:.3f} min, s^2 = {v2:.4f}\")\nprint(f\"Welch:  t = {t:.4f}, df = {df:.2f}, two-sided p = {p_two(t, df):.4f}\")\nsp2 = (5 * v1 + 5 * v2) / 10\ntp = (m1 - m2) / math.sqrt(sp2 * (1 / 6 + 1 / 6))\nprint(f\"pooled: t = {tp:.4f} (identical: equal group sizes), df = 10, p = {p_two(tp, 10):.4f}\")",
            output: "video tour: xbar = 12.333 min, s^2 = 4.6667\nchecklist:  xbar = 9.667 min, s^2 = 2.6667\nWelch:  t = 2.4121, df = 9.31, two-sided p = 0.0383\npooled: t = 2.4121 (identical: equal group sizes), df = 10, p = 0.0366",
            note: "p_two measures the tail area of the fat-tailed bell by Simpson's rule — the p-value as an area, computed rather than imported.",
          },
        },
      ],

      programming: {
        intro:
          "The whole family in 20 lines of pure standard library: the paired analysis done right, the same ten numbers analysed unpaired, and the p-value computed as what it IS — a tail area under the fat-tailed bell, measured with Simpson's rule rather than imported from a library nobody can audit. One seed of data, two designs, two different universes.",
        code: "import math\ndef sd(xs):\n    m = sum(xs) / len(xs)\n    return math.sqrt(sum((x - m) ** 2 for x in xs) / (len(xs) - 1))\ndef t_pdf(x, df):\n    c = math.gamma((df + 1) / 2) / (math.sqrt(df * math.pi) * math.gamma(df / 2))\n    return c * (1 + x * x / df) ** (-(df + 1) / 2)\ndef p_two(t, df):  # a p-value IS a tail area -- measure it, never import it\n    w, n = 60.0, 6000\n    s = t_pdf(t, df) + t_pdf(t + w, df)\n    for i in range(1, n):\n        s += (4 if i % 2 else 2) * t_pdf(t + i * w / n, df)\n    return 2 * s * (w / n) / 3\nbefore, after = [71, 58, 66, 75, 60], [64, 49, 61, 69, 57]\nd = [b - a for b, a in zip(before, after)]\nt = (sum(d) / len(d)) / (sd(d) / math.sqrt(len(d)))\nprint(f\"paired, done right:   t = {t:.3f}, df = {len(d) - 1}, p = {p_two(t, 4):.4f}\")\nsp = math.sqrt((sd(before) ** 2 + sd(after) ** 2) / 2)\nt_wrong = (sum(before) - sum(after)) / len(d) / (sp * math.sqrt(2 / len(d)))\nprint(f\"same data, unpaired:  t = {t_wrong:.3f}, df = {2 * len(d) - 2}, p = {p_two(t_wrong, 8):.4f}\")",
        output: "paired, done right:   t = 6.000, df = 4, p = 0.0039\nsame data, unpaired:  t = 1.288, df = 8, p = 0.2337",
        explanation: [
          "Done right: subtract first, then one-sample t on the differences against zero — d̄ = 6 points held against an SE of exactly 1.0, giving t = 6.000 with df = 4 and p = 0.0039.",
          "Done wrong: the two-sample recipe treats the columns as unrelated crowds, so the person-to-person baseline noise (variances 51.5 and 57.0) floods back under the square root — SE = 4.66, t = 1.288, p = 0.2337. Same ten numbers, wrong question about the noise.",
          "p_two contains no statistics library: the t density is three lines, and Simpson's rule walks the tail area to 1/100th precision — the same definition sd-02 gave, executed. If you can measure the area, you never have to trust a black box for it.",
        ],
      },

      practiceConnection: {
        title: "Where the three designs run in production",
        body: [
          "Experimentation platforms default to the independent two-sample comparison because random assignment manufactures two separate crowds of users — that is the design the assignment step creates, and the test follows the design. But the paired machinery runs wherever the same unit can be observed twice: shadow-traffic replays send an identical request stream to two builds and compare per-request differences; within-subject usability sessions have every participant try both designs; cross-over clinical trials give each patient both treatments in randomized order, with a washout gap to starve any carryover.",
          "The reading skill matters as much as the running skill. When a report says 'before and after', ask what was actually subtracted: per-person differences run through a paired test, or two independent-group means dressed up in before/after clothing? The unpaired mistake is one of the quietest power-losers on any dashboard — it is exactly the t = 6.00 → t = 1.29 collapse in miniature. At company scale, difference-in-differences designs are the paired idea applied to whole groups (each group's own before-to-after change is its control), and matched cohorts pair similar units when randomization is impossible — pairing is a design decision, and this lesson is how you recognize whether a study made it.",
        ],
        usedBy: [
          "within-subject usability studies",
          "cross-over clinical trials",
          "shadow-traffic replay testing",
          "difference-in-differences analysis",
          "matched-cohort observational studies",
        ],
      },

      exercises: [
        {
          id: "sd-03-e1",
          tier: "beginner",
          title: "Three studies, three tests",
          prompt:
            "Three studies arrive on your desk. For each, name the t-test that matches the design — one-sample, two-sample, or paired — and defend the choice in one sentence naming who the control is. (1) A courier's app claims its average delivery takes 30 minutes; you time 12 deliveries on one evening. (2) A bank pilots a new fraud alert with 60 randomly chosen tellers while 60 others stay on the old system; error counts are compared after a month. (3) A bakery weighs the same 8 mixing machines' daily flour waste before and after fitting a new chute.",
          hint: "Ask the coach's question for each study: who is being compared to whom — a claim, a different crowd, or the same unit twice?",
          solution: {
            approach:
              "Ignore the numbers entirely and interrogate each design for its control: a claimed value, a separate comparison group, or each unit measured twice.",
            steps: [
              { do: "Study 1: one column of delivery times against one claimed value.", math: "one-sample t: H₀: μ = 30" },
              { do: "Study 2: two separate crowds created by random assignment — different tellers in each.", math: "two-sample t (Welch): H₀: μ_new = μ_old" },
              { do: "Study 3: the same 8 machines measured twice — each machine is its own control.", math: "paired t on the 8 waste differences: H₀: mean d = 0" },
            ],
            answer:
              "One-sample, two-sample, paired — in that order. The courier study holds one column against a claim; the bank study holds two independent groups (randomly split tellers, so no unit appears twice); the bakery study holds the same machines twice, so the 8 before-minus-after differences are the sample. Notice that the choice never once consulted a p-value: the design decides, the test obeys.",
          },
        },
        {
          id: "sd-03-e2",
          tier: "intermediate",
          title: "Six pages, two CDNs, one subtraction",
          prompt:
            "A team serves the same 6 web pages from the old CDN and a new one, measuring load time in milliseconds on each. Differences (old − new): 42, 28, 52, 34, −16, 40. Run the paired t-test by hand to the verdict: d̄, s_d, t, df, two-sided p, and the 95% interval for the true mean difference. Then read the interval honestly — one page got slower; what did that straggler do to the numbers?",
          hint: "The page that got slower (−16 ms) has a gap of −46 from d̄ — its square dominates s_d. t*(0.975, 5) = 2.571.",
          solution: {
            approach:
              "The pages are the pairs — each page raced itself on both CDNs — so subtract first and run the one-sample machinery on the six differences against zero.",
            steps: [
              { do: "Centre the differences.", math: "d̄ = (42 + 28 + 52 + 34 − 16 + 40) ÷ 6 = 180 ÷ 6 = 30.0 ms" },
              { do: "Spread of the differences: the −16 page sits 46 ms below the mean, and its square (2116) dominates the sum of 2864.", math: "s_d = √(2864 ÷ 5) = √572.8 = 23.93 ms" },
              { do: "The statistic and its freedom.", math: "SE = 23.93 ÷ √6 = 9.771 → t = 30.0 ÷ 9.771 = 3.07 with df = 5" },
              { do: "Verdict and interval.", math: "p = 0.028 (two-sided) < 0.05 · 95% CI: 30.0 ± 2.571 × 9.771 = [4.9, 55.1] ms" },
            ],
            answer:
              "Paired t: d̄ = 30.0 ms, s_d = 23.93 ms, t = 3.07, df = 5, two-sided p = 0.028 — the new CDN is significantly faster, by an estimated 30 ms. The honest sentence is in the interval: [4.9, 55.1] ms stretches almost down to zero because one page (−16 ms, likely well-cached near some users) inflates s_d — without investigating that page the team can say 'faster, plausibly by as little as 5 ms', which is a different readout from '30 ms faster'. The straggler gets investigated, not deleted (sa-06's standing order).",
            check: {
              code: "import math\ndiffs = [42, 28, 52, 34, -16, 40]\nn = len(diffs)\ndbar = sum(diffs) / n\ns_d = math.sqrt(sum((d - dbar) ** 2 for d in diffs) / (n - 1))\nse = s_d / math.sqrt(n)\nt = dbar / se\ndef p_two(t, df):\n    c = math.gamma((df + 1) / 2) / (math.sqrt(df * math.pi) * math.gamma(df / 2))\n    f = lambda x: c * (1 + x * x / df) ** (-(df + 1) / 2)\n    w, m = 60.0, 6000\n    s = f(t) + f(t + w)\n    for i in range(1, m):\n        s += (4 if i % 2 else 2) * f(t + i * w / m)\n    return 2 * s * (w / m) / 3\nprint(f\"dbar = {dbar:.1f} ms, s_d = {s_d:.4f}, SE = {se:.4f}\")\nprint(f\"t = {t:.4f}, df = {n - 1}, two-sided p = {p_two(t, n - 1):.4f}\")\nlo, hi = dbar - 2.571 * se, dbar + 2.571 * se\nprint(f\"95% CI: {dbar:.1f} +- 2.571 x {se:.4f} = [{lo:.2f}, {hi:.2f}] ms\")",
              output: "dbar = 30.0 ms, s_d = 23.9332, SE = 9.7707\nt = 3.0704, df = 5, two-sided p = 0.0278\n95% CI: 30.0 +- 2.571 x 9.7707 = [4.88, 55.12] ms",
            },
          },
        },
        {
          id: "sd-03-e3",
          tier: "advanced",
          title: "The analysis that lost the finding",
          prompt:
            "An analyst is handed six employees' wellbeing scores before and after moving to a 4-day week: before 82, 55, 70, 90, 62, 76; after 74, 52, 63, 78, 57, 64. He runs an independent two-sample t-test on the two columns, gets t ≈ 1.18, p ≈ 0.26, and reports 'no evidence the policy changed wellbeing'. Run BOTH analyses (paired and unpaired) with full arithmetic, state the two verdicts, and explain in two sentences what his analysis threw away.",
          hint: "The employees span 55 to 90 before the change — that spread is pure person-to-person baseline. What is its variance, and what is the variance of the six differences?",
          solution: {
            approach:
              "Compute the paired analysis the design demands (each employee measured twice), then the unpaired analysis he actually ran, and read the gap between the two t's as the price of ignoring the design.",
            steps: [
              { do: "The differences and their centre.", math: "d = 8, 3, 7, 12, 5, 12 → d̄ = 47 ÷ 6 = 7.833" },
              { do: "Paired machinery: differences' spread is small because baselines cancelled.", math: "s_d = √(66.833 ÷ 5) = 3.656 → SE = 1.492 → t = 7.833 ÷ 1.492 = 5.25, df = 5, p = 0.0033" },
              { do: "Unpaired machinery: both columns' person-to-person noise (variances 166.3 and 97.5) floods the SE.", math: "s_p = 11.484 → SE = 11.484 × √(2/6) = 6.630 → t = 7.833 ÷ 6.630 = 1.18, df = 10, p = 0.265" },
              { do: "Name what was thrown away: the pairing. Every employee improved by 3–12 points — a perfectly consistent pattern the unpaired SE buried under people's baseline differences.", math: "baseline variance 166.3 → difference variance 13.4" },
            ],
            answer:
              "Paired: t = 5.25, df = 5, p = 0.0033 — decisive evidence of improvement. Unpaired: t = 1.18, df = 10, p = 0.26 — 'no evidence'. His analysis threw away the design: the same six people appear in both columns, so each person's baseline (spanning 55 to 90) is a private control the subtraction exploits — variance 166.3 of baseline noise collapses to 13.4 in the differences — and by treating the columns as unrelated crowds he measured the change against the wrong noise, converting a consistent 7.8-point gain into statistical silence.",
            check: {
              code: "import math\nbefore = [82, 55, 70, 90, 62, 76]\nafter = [74, 52, 63, 78, 57, 64]\nd = [b - a for b, a in zip(before, after)]\nn = len(d)\ndbar = sum(d) / n\ns_d = math.sqrt(sum((x - dbar) ** 2 for x in d) / (n - 1))\nt_paired = dbar / (s_d / math.sqrt(n))\ndef var(v):\n    m = sum(v) / len(v)\n    return sum((x - m) ** 2 for x in v) / (len(v) - 1)\ndef p_two(t, df):\n    c = math.gamma((df + 1) / 2) / (math.sqrt(df * math.pi) * math.gamma(df / 2))\n    f = lambda x: c * (1 + x * x / df) ** (-(df + 1) / 2)\n    w, m = 60.0, 6000\n    s = f(t) + f(t + w)\n    for i in range(1, m):\n        s += (4 if i % 2 else 2) * f(t + i * w / m)\n    return 2 * s * (w / m) / 3\nsp2 = (var(before) + var(after)) / 2\nt_unpaired = (sum(before) - sum(after)) / n / math.sqrt(sp2 * (2 / n))\nprint(f\"paired:   dbar = {dbar:.3f}, s_d = {s_d:.4f}, t = {t_paired:.4f}, df = {n - 1}, p = {p_two(t_paired, n - 1):.4f}\")\nprint(f\"unpaired: sp = {math.sqrt(sp2):.4f}, t = {t_unpaired:.4f}, df = {2 * n - 2}, p = {p_two(t_unpaired, 2 * n - 2):.4f}\")\nprint(f\"baseline noise in the 'before' column: var = {var(before):.1f}\")\nprint(f\"noise in the differences:              var = {s_d ** 2:.1f}\")",
              output: "paired:   dbar = 7.833, s_d = 3.6560, t = 5.2482, df = 5, p = 0.0033\nunpaired: sp = 11.4840, t = 1.1814, df = 10, p = 0.2648\nbaseline noise in the 'before' column: var = 166.3\nnoise in the differences:              var = 13.4",
            },
          },
        },
      ],

      quiz: [
        {
          id: "sd-03-q1",
          prompt:
            "Twenty employees each complete a stress questionnaire before and after a workshop — the same twenty people, twice. The analysis that matches this design is:",
          options: [
            "A two-sample t-test on the before and after columns, treating them as two independent groups of twenty",
            "Subtract each person's after from their before, then run a one-sample t-test on the twenty differences against zero",
            "A one-sample t-test comparing the after column to the workshop's target score of 50",
            "Whichever of the three tests returns the smallest p-value on this data",
          ],
          correctIndex: 1,
          explanation:
            "Each person is their own control: the evidence lives in the twenty before-minus-after differences, tested against the change-nothing default of zero. Feeding the two columns to a two-sample test throws the pairing away and buries the change under person-to-person baseline noise — on the lesson's data that mistake turns p = 0.0039 into p = 0.23.",
        },
        {
          id: "sd-03-q2",
          prompt: "Why does the paired design so often beat the two-group design on before-and-after questions?",
          options: [
            "It doubles the sample size: twenty people measured twice give forty independent observations",
            "It removes the need for the t distribution's fat tails entirely",
            "It makes the p-value smaller automatically, whatever the data turns out to be",
            "Each unit serves as its own control — person-to-person baseline differences cancel in the subtraction, so the change is measured against each unit's own wobble",
          ],
          correctIndex: 3,
          explanation:
            "The subtraction deletes every unit's personal baseline — the stress-workshop's baseline variance of 51.5 collapsed to a difference variance of 5.0 — so the test measures the change against the much smaller within-unit wobble. It is a noise kill, not a sample-size trick: twenty pairs still give twenty differences and nineteen degrees of freedom, never thirty-nine.",
        },
        {
          id: "sd-03-q3",
          prompt: "A paired study measures 20 people twice (40 numbers in total). The paired t-test's degrees of freedom are:",
          options: [
            "39 — forty measurements, one mean spent",
            "38 — forty measurements, two means spent",
            "19 — the twenty differences are the sample, and one mean is spent on them",
            "20 — one for each person",
          ],
          correctIndex: 2,
          explanation:
            "The analysis runs on the single column of twenty differences: after d̄ takes its share, nineteen free swings remain. The forty raw numbers matter only through the twenty subtractions — pairing buys noise cancellation, not extra degrees of freedom, which is exactly the 'doubling' misconception in option A.",
        },
      ],

      misconceptions: [
        {
          myth: "A paired t-test is basically a two-sample t-test on two related columns — the arithmetic barely matters.",
          why: "Both tests consume two columns and print one p-value, so they feel interchangeable.",
          reality:
            "The paired test runs on ONE derived column — the differences. Feed paired data to the two-sample recipe and you test the change against the wrong noise: the workshop's t = 6.00 (p = 0.0039) dissolved to t = 1.29 (p = 0.23) on identical numbers.",
        },
        {
          myth: "Twenty people measured twice means forty data points, so the test carries thirty-nine degrees of freedom.",
          why: "More numbers feels like more evidence, and the raw file really does have forty rows.",
          reality:
            "The pairs are the units: twenty differences, one mean spent, nineteen degrees of freedom. Pairing trades raw count for noise cancellation — and the cancellation is worth far more, but it must be counted honestly.",
        },
        {
          myth: "Pairing is free, so pair everything — even two independent groups can be paired up in analysis.",
          why: "The paired analysis looked so much stronger in the worked example that it feels like a setting worth toggling.",
          reality:
            "Pairing must exist in the design — the same unit measured twice, or units matched before assignment. After-the-fact pairing of independent groups is fiction, and even genuine pairing pays rent: carryover (practice, fatigue) can contaminate the second measurement, which is why the order gets randomized.",
        },
        {
          myth: "The two-sample t-test requires the two groups to have equal spread, so that assumption must be checked and defended.",
          why: "Older textbooks lead with the pooled recipe and its equal-variance fine print.",
          reality:
            "Welch's version drops the assumption and costs almost nothing: with equal group sizes the t statistic is identical and only df shifts a little (2.41 with df 10 versus 9.3 in the onboarding example). The relaxed version is the sensible default; the pooled recipe matters mostly when computing by hand.",
        },
      ],

      takeaways: [
        "One statistic, three designs: the structure of the data — one column versus a claim, two separate groups, or the same units twice — picks which noise goes under the square root.",
        "Paired design: each unit its own control — subtract first, then one-sample t on the differences against zero.",
        "Pairing kills person-to-person noise: variances 51.5 and 57.0 in the two columns became 5.0 in the differences, and t rose from 1.29 to 6.00 on the same numbers.",
        "Degrees of freedom count the units the test actually runs on: pairs − 1 for a paired test, never measurements − 1.",
        "Choose by design, not by taste or by p-value — and for independent groups, Welch's honest version is the default that costs almost nothing.",
      ],
    },

    // =========================================================================
    // sd-04 — ERRORS, POWER, AND EFFECT SIZES
    // =========================================================================
    {
      slug: "sd-04",
      title: "Errors, Power, and Effect Sizes",
      minutes: 35,
      summary:
        "Every test can fail two ways: flagging noise (Type I, the false alarm α budgets) and missing something real (Type II, β). Power = 1 − β is chosen at design time — effect size, sample size, noise — and Cohen's d is the number that says whether a 'significant' difference actually matters.",
      objectives: [
        "Name the two ways a verdict can be wrong — false alarm (Type I, priced by α) and missed detection (Type II, β) — and draw the 2×2 table they live in",
        "Explain power = 1 − β and the three levers that raise it: bigger effect, more evidence, less noise",
        "Plan a study: compute the per-group n needed for 80% power at a stated effect size, before any data exists",
        "Compute Cohen's d, read it against the 0.2 / 0.5 / 0.8 anchors, and translate it into overlap between two groups",
        "Separate statistical from practical significance, and report p, the size, and the interval together",
      ],
      prerequisites: ["sd-03"],

      analogy: {
        scene:
          "The landlord of an old brick building keeps the hallway smoke detector's sensitivity dial behind a screwdriver panel, and every winter a tenant campaigns to turn it one way or the other. Turned high, it evacuates the block over burnt toast most Sundays — the wardens stop running, the landlord pays call-out fines, and by February the whole building has learned to sleep through it. Turned low, the toast problem vanishes — and so does the alarm for the smouldering couch on the third floor at 3 a.m., the one night the detector exists for. There is no setting that catches every couch and ignores every crumb. The best the landlord can do is set the dial so the false-alarm rate stays inside what the building will still take seriously — and then, separately, buy a better detector: one that can tell a couch from a crumb, which is the only purchase that improves both errors at once.",
        bridge:
          "A statistical test is that detector, and this lesson is the panel behind the dial. The false alarm has the budget you set in advance — α, from sd-01. The missed fire is today's new error, and it has no pre-printed budget: it depends on how big the fire is, how good the detector is, and how many nights it runs. Power is the catch rate — and the dial cannot buy it; only the design can.",
      },

      intuition: [
        "Every verdict a test prints lands in one cell of a table you never see whole: reality (nothing going on / something going on) crossed with your call (keep the boring default / flag it). Two of the four cells are errors, and they are not symmetric. Flagging noise is the false alarm — sd-01 priced it in advance as α, the budget chosen before the data. Staying quiet when something real is there is the missed detection — nobody prints its rate on the box, and this lesson's first job is to give it a name and a number (β). Which error hurts more depends entirely on the stakes: a spam filter's false alarm buries a job offer while its miss merely annoys; a fire alarm's miss is the catastrophe; a court's is the whole reason 'beyond reasonable doubt' is deliberately set to make false convictions rare at the price of freeing the guilty now and then.",
        "Here is the uncomfortable mechanism: at a fixed amount of evidence, the two error rates trade against each other on one dial. Tighten the bar from 5% to 1% and false alarms become five times rarer — and real effects of a given size get caught less often, because the evidence they generate now has to clear a higher wall. Loosen it and the misses fall while the false alarms climb. There is no clever setting that turns both down at once; that is not pessimism, it is arithmetic. What DOES move both in the right direction is better evidence: more observations (the wobble shrinks like one over the square root of the count, Part C's law), less noise in each observation (tighter measurement — or a smarter design: sd-03's pairing deleted about nine-tenths of the noise without a single extra participant), and — biggest lever of all, though nobody controls it — a bigger effect. A couch fire is easier to spot than a cigarette.",
        "Since the missed-detection rate β depends on the size of the real effect (if any), honest studies state the effect they are hunting and their chance of catching it: that chance is the power, 1 − β, and the working convention is 80%. Power analysis is a design tool, run BEFORE the data exists: name the smallest difference that would actually change a decision, and compute how much evidence that difference needs to be caught four times in five. The two-sided 5% shortcut for two equal groups is about 16 divided by d² per group (more on d in a moment): hunting a modest 0.5-sized effect costs roughly 64 observations per group, a big 0.8-sized effect only 25, a faint 0.2-sized effect about 393. Halve the effect, quadruple the study — the square law again, now charging rent. Underpowered studies fail twice: they miss real effects, and the rare effect that does squeeze past the bar is one whose sample wobble happened to inflate it — a finding that shrinks on replication.",
        "Which leaves the number every honest report owes its reader: the effect size. The p-value answers 'is this real?'; it is silent on 'how big?' — and with a big enough sample, any real difference, however trivial, will eventually clear any bar (sd-02's tiny-effect warning returning with a vengeance). Cohen's d restates a mean difference in units of the typical spread — the same standardizing move that turned raw distances into z-scores (sa-09) and sample distances into t statistics (sd-01): signal, measured in noises. Its anchors: 0.2 small, 0.5 medium, 0.8 large. Translated to human scale, d = 0.2 means a random draw from one group beats a random draw from the other about 56 times in 100 — barely better than a coin flip; d = 0.5, about 64 in 100; d = 0.8, about 71 in 100. 'Statistically significant' is a statement about your evidence; d is a statement about the world. Reports need both, or neither.",
      ],

      terminology: [
        {
          term: "Type I error",
          symbol: "α",
          plain: "The false alarm: flagging an effect that is not there — burnt toast, evacuated block.",
          formal: "Rejecting H₀ when H₀ is true; its long-run rate is the significance level α, fixed before the data (sd-01's budget).",
        },
        {
          term: "Type II error",
          symbol: "β",
          plain: "The missed detection: staying quiet while something real is there — the smouldering couch at 3 a.m.",
          formal: "Failing to reject H₀ when H₀ is false; its rate β depends on the true effect size, the sample size, the noise level, and the chosen α — it cannot be read off the test's settings alone.",
        },
        {
          term: "Power",
          symbol: "1 − β",
          plain: "The catch rate: the chance of flagging a real effect of a stated size.",
          formal: "The probability that the test rejects H₀ given a specific true alternative; raised by larger effects, larger n (SE ∝ 1 ÷ √n), and smaller noise. Convention: 80% is the working minimum for a planned comparison.",
        },
        {
          term: "Power analysis",
          plain: "Sizing the study before the data exists: how much evidence does THIS effect need for an 80% catch?",
          formal: "Pre-data calculation of required n (or minimum detectable effect) for a target power at a stated α; the two-sided 5% two-group shortcut is n per group ≈ 2(z* + z-power)² ÷ d² ≈ 16 ÷ d² at 80%.",
        },
        {
          term: "Cohen's d",
          symbol: "d",
          plain: "The size of the difference in typical-spread units — how many noises big is the signal?",
          formal: "The mean difference divided by the pooled within-group spread: d = (x̄₁ − x̄₂) ÷ s_pooled; conventional anchors 0.2 (small), 0.5 (medium), 0.8 (large), from Cohen (1988).",
        },
        {
          term: "Practical significance",
          plain: "The does-it-matter question — is the difference big enough to care about, in real units?",
          formal: "Whether an estimated effect is large enough to change a decision, judged in the units of the problem and its costs; addressed by effect size and interval estimates, never by the p-value, which conflates size with evidence.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "hypothesis",
          title: "The hypothesis lab: watch α move the bar — and both errors with it",
        },
        {
          kind: "figure",
          spec: {
            svg: areaGrid(2, 2, 1, 1, {
              labels: ["the truth you never see", "the verdict you print"],
            }),
            caption:
              "The 2×2 every verdict lives in. Rows are reality (top: nothing going on, H₀ true; bottom: something going on), columns are your call (left: flag it; right: stay quiet). The dark cell is the Type I false alarm — the only error whose rate you set in advance, at α. Top-right is the correct quiet. Bottom-left is the catch, whose long-run rate is the power 1 − β. Bottom-right is the Type II miss — the unbudgeted error, whose rate β depends on how big the real effect is, how much evidence you gathered, and how much noise it had to shout over. You control the first row's split with the dial; the second row's split is earned with design.",
            alt: "A two-by-two grid: rows labelled by the hidden truth (nothing going on, something going on) and columns by the verdict (flag it, stay quiet). The top-left cell, nothing going on but flagged, is shaded dark as the Type I false alarm; top-right is a correct quiet; bottom-left is a successful catch (power); bottom-right is the Type II miss.",
          },
        },
      ],

      derivation: {
        title: "Cohen's d on Workshop A's two couriers — and what 0.39 feels like",
        intro:
          "Workshop A ended with a verdict but never printed one number: the SIZE of the centre gap between SwiftEx and ParcLine in spread units. Build Cohen's d from the workshop's own portrait, then translate it into an overlap a person can feel.",
        steps: [
          {
            do: "Gather the portrait facts from Workshop A's table.",
            math: "SwiftEx: x̄ = 31.15 min, s = 16.09 · ParcLine: x̄ = 26.60 min, s = 3.47 (n = 40 each)",
          },
          {
            do: "One honest spread for two groups: pool them, weighted by free swings.",
            math: "s_pooled = √((39 × 16.09² + 39 × 3.47²) ÷ 78) = √135.46 = 11.64 min",
            why: "The pooled spread weights each group's variance by its degrees of freedom (n − 1) — the same recipe living underneath sd-03's pooled two-sample t.",
          },
          {
            do: "The effect size: the mean gap measured in pooled spreads.",
            math: "d = (31.15 − 26.60) ÷ 11.64 = 4.55 ÷ 11.64 = 0.39",
          },
          {
            do: "Place it on Cohen's ruler.",
            math: "0.2 small · 0.5 medium · 0.8 large → 0.39 sits small-to-medium",
          },
          {
            do: "Translate to a head-to-head: how often does a random SwiftEx run arrive after a random ParcLine run?",
            math: "P(SwiftEx slower) = Φ(d ÷ √2) = Φ(0.276) = 0.61 → 61 vs 39 — near a coin flip",
            why: "With equal group sizes s_pooled² = (s₁² + s₂²) ÷ 2 exactly, so the pooled-spread arithmetic and the difference-of-two-runs arithmetic are the same facts wearing two hats.",
          },
          {
            do: "State the honest limit: d sees two means and one spread — nothing else.",
            math: "the 6-vs-0 SLA refunds that decided Workshop A never enter the formula",
          },
        ],
        result:
          "d = 0.39: SwiftEx's average run is 4.55 minutes — about four-tenths of a typical spread — slower than ParcLine's, and a random SwiftEx run loses the head-to-head 61 times in 100. A real but modest centre gap — and a number blind to the tail: the six SLA-refund runs that actually decided Workshop A's verdict are invisible to d, which is exactly why d joins a report rather than replacing one.",
      },

      examples: [
        {
          title: "Example 1 — Planning for 80% power: the price list",
          problem:
            "A team designs a two-arm comparison (two-sided test at 5%, equal group sizes). The smallest effect that would change their decision is d = 0.5. How many observations per group do they need for 80% power? And what would the bill be for d = 0.8 or d = 0.2?",
          steps: [
            { do: "The gap must clear two fences: the significance bar and the catch bar.", math: "n per group = 2(z* + z₈₀)² ÷ d² = 2(1.960 + 0.842)² ÷ d²" },
            { do: "The constant: two fences, one square.", math: "2 × (2.802)² = 2 × 7.849 = 15.70" },
            { do: "The target effect: d = 0.5.", math: "n = 15.70 ÷ 0.25 = 62.8 → 63 per group" },
            { do: "The ruler's price list, same arithmetic.", math: "d = 0.8 → 24.5 → 25 per group · d = 0.2 → 392.4 → 393 per group" },
          ],
          answer:
            "About 63 per group for d = 0.5 — the exact t-based tables say 64, because the shortcut treats the estimated spread as known; it is a planning pencil, not a notary. The price list is the real lesson: a large effect costs 25 per group, a medium one 63, a small one 393. Effect size and sample size trade as the square — halve the effect, quadruple the study — which is why 'we'll just collect more data' is a budget conversation wearing a statistics costume.",
          check: {
            code: "import math\nz_star, z_80 = 1.959964, 0.841621\nprint(\"target: 80% power, two-sided 5% test, two equal arms\")\nfor d in (0.8, 0.5, 0.4, 0.2):\n    n = 2 * (z_star + z_80) ** 2 / d ** 2\n    print(f\"d = {d:.1f}: n = 2 x {(z_star + z_80) ** 2:.4f} / {d * d:.4f} = {n:.1f} -> {math.ceil(n)} per group\")",
            output: "target: 80% power, two-sided 5% test, two equal arms\nd = 0.8: n = 2 x 7.8489 / 0.6400 = 24.5 -> 25 per group\nd = 0.5: n = 2 x 7.8489 / 0.2500 = 62.8 -> 63 per group\nd = 0.4: n = 2 x 7.8489 / 0.1600 = 98.1 -> 99 per group\nd = 0.2: n = 2 x 7.8489 / 0.0400 = 392.4 -> 393 per group",
            note: "The shortcut's answer for d = 0.5 is 63; exact noncentral-t tables put it at 64 — the gap is the shortcut's honest price, and worth stating when you publish a plan.",
          },
        },
        {
          title: "Example 2 — 0.4 seconds, two million users, one honest verdict",
          problem:
            "A platform with heavy traffic A/B tests a small animation change. Average session time shifts by 0.4 seconds; person-to-person spread in session time is about 40 seconds. At 20,000 users per arm, at 200,000, and at 2,000,000 — what does the test say, and what is the honest read of the strongest result?",
          steps: [
            { do: "The effect in spread units: one hundredth of a typical spread.", math: "d = 0.4 ÷ 40 = 0.01" },
            { do: "The t statistic grows as the square root of the sample: t = d × √(n ÷ 2).", math: "n = 20,000: t = 0.01 × √10,000 = 1.0 → p = 0.32" },
            { do: "Ten times the traffic, root-ten times the t.", math: "n = 200,000: t = 0.01 × √100,000 = 3.2 → p = 0.0016" },
            { do: "Full traffic: the same 0.4 seconds becomes overwhelming evidence.", math: "n = 2,000,000: t = 0.01 × 1,000 = 10.0 → p = 1.5 × 10⁻²³" },
          ],
          answer:
            "Same effect, three verdicts: invisible (p = 0.32), significant (p = 0.0016), and astronomically significant (p ≈ 10⁻²³). Nothing about the 0.4 seconds changed — only the evidence pile grew. The honest read of the big number: the change is real beyond doubt AND one-hundredth of a spread, 0.4 seconds on 40 seconds of person-to-person wobble — a difference no user will ever feel. 'Statistically significant' at giant n is a statement about your sample size as much as your effect; p says real, d says how much, and the decision belongs to a human reading both.",
          check: {
            code: "import math\nd = 0.01\nfor n in (20_000, 200_000, 2_000_000):\n    t = d * math.sqrt(n / 2)\n    p = math.erfc(t / math.sqrt(2))\n    print(f\"n = {n:>9,} per arm: t = {t:.1f}, two-sided p = {p:.2e}\")",
            output: "n =    20,000 per arm: t = 1.0, two-sided p = 3.17e-01\nn =   200,000 per arm: t = 3.2, two-sided p = 1.57e-03\nn = 2,000,000 per arm: t = 10.0, two-sided p = 1.52e-23",
            note: "erfc(t ÷ √2) is the two-sided normal tail — the big-sample p, exact enough at these sizes. The p-value fell 21 orders of magnitude while d stood perfectly still at 0.01.",
          },
        },
      ],

      programming: {
        intro:
          "The 2×2, run live instead of believed: two thousand small studies at a known truth each. One truth is 'nothing going on' (the flag rate there IS the false-alarm budget); then a real 0.5-sized effect is sent through studies of three sizes, and the catch rates are the power — 20%, 49%, 79% — measured, not asserted. Pure standard library, one fixed seed, every draw on the page.",
        code: "import random, math\nrandom.seed(11)\ndef mean(xs): return sum(xs) / len(xs)\ndef sd(xs):\n    m = mean(xs)\n    return math.sqrt(sum((x - m) ** 2 for x in xs) / (len(xs) - 1))\ndef simulate(mu_b, n, trials=2000):\n    hits = 0\n    for _ in range(trials):\n        a = [random.gauss(0, 1) for _ in range(n)]\n        b = [random.gauss(mu_b, 1) for _ in range(n)]\n        se = math.sqrt(sd(a) ** 2 / n + sd(b) ** 2 / n)\n        if abs(mean(a) - mean(b)) / se > 2.0: hits += 1\n    return hits / trials\nprint(\"simulated studies, two-sided 5% bar |t| > 2.0, 2000 studies each\")\nprint(f\"true d = 0.0, n = 30/group: false-alarm rate = {simulate(0, 30):.1%}\")\nfor n in (10, 30, 64):\n    print(f\"true d = 0.5, n = {n:2d}/group: power = {simulate(0.5, n):.1%}\")",
        output: "simulated studies, two-sided 5% bar |t| > 2.0, 2000 studies each\ntrue d = 0.0, n = 30/group: false-alarm rate = 5.6%\ntrue d = 0.5, n = 10/group: power = 20.2%\ntrue d = 0.5, n = 30/group: power = 48.7%\ntrue d = 0.5, n = 64/group: power = 79.2%",
        explanation: [
          "The d = 0 line is the empty building: about 5.6% of do-nothing studies flag — the 5% budget, plus the small print that |t| > 2.0 is the big-sample bar (the exact t-bar at df 58 is 2.002) and that two thousand studies wobble by a point or so.",
          "The catch rates are power made visible: 20.2% at 10 per group, 48.7% at 30, 79.2% at 64 — the planning number from Example 1 arriving as a measured fact. A team running this study at n = 10 misses the real effect four times in five and will never know.",
          "The dial is in your hands now: raising the bar from 2.0 to 2.6 (a 1% test) would push the first line toward 1% and drag every power line down — one dial, two error rates, and only the design (n, noise) ever moved both the right way.",
        ],
      },

      practiceConnection: {
        title: "Where the 2×2 pays salaries",
        body: [
          "Clinical trials live inside this lesson by law and ethics: a protocol must show the trial can detect the effect it seeks, so ethics committees read the power paragraph before a single patient is enrolled — too small a trial means patients exposed to risk for a study that cannot answer its own question. Drug development sizes phase-II trials at 80% or 90% power for a minimum clinically important difference, and CONSORT reporting asks the planned analysis and its sizing to be stated up front (sd-05 will show why declaring first matters twice as much as it sounds).",
          "Product experimentation platforms ship this arithmetic as a feature: the sample-size calculator asks for a baseline rate and a minimum detectable effect, then refuses to call the test before the planned n arrives — 'this experiment needs about 12,400 users per arm to detect a 1% relative lift at 80% power' is power analysis in production clothing, and the platform's patience is sd-04 compiled. Quality control's acceptance-sampling plans price the two cells by their industrial names (producer's risk and consumer's risk — the false alarm and the miss), and sequential-testing modes re-price power for the fact that dashboards get peeked at.",
        ],
        usedBy: [
          "clinical trial protocol writing",
          "A/B sample-size calculators (minimum detectable effect)",
          "acceptance sampling in quality control",
          "polling and survey sizing",
          "sequential testing engines",
        ],
      },

      exercises: [
        {
          id: "sd-04-e1",
          tier: "beginner",
          title: "Read the 2×2 off a real system",
          prompt:
            "A platform tunes its server-crash detector. At the current setting, 1% of perfectly healthy deployments get flagged for a rollback; when a deployment is genuinely broken, the detector catches 75% of them. (a) Name both error types with their rates, in detector language. (b) Compute the power. (c) The team retunes to 0.2% false alarms — state, direction only, what happens to the catch rate. (d) Name the one honest way to move BOTH numbers in the right direction at once.",
          hint: "The 2×2's rows are reality (healthy / broken); its columns are the verdict (flag / stay quiet).",
          solution: {
            approach:
              "Map the two rates onto the two error cells, take power as the complement of the miss rate, and remember the dial trades one error for the other while design moves both.",
            steps: [
              { do: "Healthy deployment flagged: the false alarm — Type I.", math: "α = 1% (flagging H₀-true deployments)" },
              { do: "Broken deployment left quiet: the miss — Type II.", math: "β = 25% → power = 1 − β = 75%" },
              { do: "Retuning to 0.2% false alarms tightens the bar; real breakage must now shout louder to clear it.", math: "α: 1% → 0.2% ⟹ β rises, power falls (direction only)" },
              { do: "The only both-at-once move is better evidence: more monitored signals, less measurement noise, or a bigger signal-to-detect — design, not the dial.", math: "raise n / cut noise ⟹ α fixed, β falls" },
            ],
            answer:
              "Type I (false alarm): 1% of healthy deployments dragged through a needless rollback. Type II (miss): 25% of genuinely broken deployments slip through, so power is 75%. Tightening to 0.2% false alarms lowers the catch rate below 75% — the dial never gives both errors away for free — while more signals per deployment, less noise in each, or a clearer definition of 'broken' moves the catch rate up at a fixed false-alarm budget. That is the whole lesson in one system: budget the alarm you set, earn the catch you need.",
          },
        },
        {
          id: "sd-04-e2",
          tier: "intermediate",
          title: "Size the shift: Cohen's d on two support desks",
          prompt:
            "Morning shift (n = 8 tickets sampled) resolves tickets in 42 minutes on average with s = 12; evening shift (n = 10 sampled) averages 51 minutes with s = 13. Compute Cohen's d with the pooled spread, place it against the 0.2 / 0.5 / 0.8 anchors, and translate it twice: where does the evening mean sit on the morning curve, and how often does a random evening ticket take longer than a random morning ticket?",
          hint: "Pooled variance weights each shift's variance by its free swings: (7 × 12² + 9 × 13²) ÷ 16. For the translations, Φ(d) and Φ(d ÷ √2) — the normal curve from sb-08.",
          solution: {
            approach:
              "Build the one honest spread from both shifts, measure the mean gap in those units, then translate the standardized number back into two human-scale readings.",
            steps: [
              { do: "Pooled spread, weighted by degrees of freedom.", math: "s_pooled = √((7 × 144 + 9 × 169) ÷ 16) = √158.06 = 12.57 min" },
              { do: "The effect size.", math: "d = (51 − 42) ÷ 12.57 = 0.72" },
              { do: "On the ruler: medium-to-large — bigger than 0.5, approaching 0.8.", math: "0.2 < 0.5 < 0.72 < 0.8" },
              { do: "Two translations: percentile and head-to-head.", math: "Φ(0.72) = 0.76 → evening mean at the 76th percentile of the morning curve · Φ(0.72 ÷ √2) = 0.69 → 69/31 head-to-head" },
            ],
            answer:
              "d = 0.72 — a medium-to-large gap: the evening shift's average ticket takes longer than about 76% of the morning curve, and a random evening ticket beats a random morning ticket to resolution about 31 times in 100, losing 69. In plain words: the two shifts overlap heavily, but the evening slowdown is a real, sizeable pattern — the kind a report should state as 'about 9 minutes, roughly seven-tenths of a typical spread', not as a naked p-value.",
            check: {
              code: "import math\nPhi = lambda z: 0.5 * (1 + math.erf(z / math.sqrt(2)))\nn1, n2, m1, m2, s1, s2 = 8, 10, 42, 51, 12, 13\nsp2 = ((n1 - 1) * s1 ** 2 + (n2 - 1) * s2 ** 2) / (n1 + n2 - 2)\nsp = math.sqrt(sp2)\nd = (m2 - m1) / sp\nprint(f\"pooled spread: sp = sqrt({sp2:.4f}) = {sp:.4f} min\")\nprint(f\"d = ({m2} - {m1}) / {sp:.4f} = {d:.4f}\")\nprint(f\"evening mean at the {Phi(d) * 100:.0f}th percentile of the morning curve\")\nprint(f\"random evening ticket slower than random morning ticket: {Phi(d / math.sqrt(2)):.0%}\")",
              output: "pooled spread: sp = sqrt(158.0625) = 12.5723 min\nd = (51 - 42) / 12.5723 = 0.7159\nevening mean at the 76th percentile of the morning curve\nrandom evening ticket slower than random morning ticket: 69%",
            },
          },
        },
        {
          id: "sd-04-e3",
          tier: "advanced",
          title: "The 90% power budget, and what a smaller effect costs",
          prompt:
            "A team plans a two-arm experiment (two-sided 5% test, equal arms) around an effect of d = 0.4 — the smallest difference that would change the roadmap. (a) How many per group for 80% power? (b) The legal team wants 90% power — what is the new bill? (c) A rival team suspects the honest effect is d = 0.3 — what does their 80%-power study cost? (d) In two sentences: why is the 'smallest effect that matters' the right planning input, and what silently goes wrong when teams plan instead around the effect they hope for?",
          hint: "The shortcut is n per group = 2(z* + z-power)² ÷ d², with z* = 1.960, z₈₀ = 0.842, z₉₀ = 1.282.",
          solution: {
            approach:
              "Run the shortcut three times, changing one input at a time — the power bar, then the effect — and read the bill's pattern before answering the design question in words.",
            steps: [
              { do: "Baseline: 80% power at d = 0.4.", math: "n = 2(1.960 + 0.842)² ÷ 0.16 = 15.70 ÷ 0.16 = 98.1 → 99 per group" },
              { do: "Raise the catch bar to 90%: z-power climbs from 0.842 to 1.282.", math: "n = 2(1.960 + 1.282)² ÷ 0.16 = 2 × 10.51 ÷ 0.16 = 131.3 → 132 per group" },
              { do: "Shrink the effect to d = 0.3 at the original 80%.", math: "n = 15.70 ÷ 0.09 = 174.4 → 175 per group" },
              { do: "Read the pattern: +10 points of power cost 33 per group; a 0.1-smaller effect cost 76 — the square law charges effects harder than ambitions.", math: "99 → 132 (power) · 99 → 175 (effect)" },
            ],
            answer:
              "99 per group at 80% power; 132 at 90%; 175 if the honest effect is d = 0.3. Planning around the smallest effect that matters is honest because smaller effects — though real — would not change the decision, so a study blind to them wastes nothing it needed; planning around the effect you HOPE for quietly builds an underpowered study whose every 'success' is a lucky exaggeration (the winner's curse), and whose misses are indistinguishable from absence. The plan prices the question you actually need answered, or it prices nothing.",
            check: {
              code: "import math\nz_star = 1.959964\nprint(\"two-sided 5% test, two equal arms, d = 0.4\")\nfor power, z in ((0.80, 0.841621), (0.90, 1.281552)):\n    n = 2 * (z_star + z) ** 2 / 0.4 ** 2\n    print(f\"power = {power:.0%}: n = {n:.1f} -> {math.ceil(n)} per group\")\nn = 2 * (z_star + 0.841621) ** 2 / 0.3 ** 2\nprint(f\"power = 80%, d = 0.3: n = {n:.1f} -> {math.ceil(n)} per group\")",
              output: "two-sided 5% test, two equal arms, d = 0.4\npower = 80%: n = 98.1 -> 99 per group\npower = 90%: n = 131.3 -> 132 per group\npower = 80%, d = 0.3: n = 174.4 -> 175 per group",
            },
          },
        },
      ],

      quiz: [
        {
          id: "sd-04-q1",
          prompt:
            "A team tightens its test from α = 0.05 to α = 0.01, holding everything else fixed. What happens to the two error types?",
          options: [
            "Both fall — a stricter test is simply a better test",
            "False alarms drop to about a fifth, and real effects of a given size are caught less often — power falls",
            "False alarms drop and power is unchanged: the bar only affects noise, never signal",
            "False alarms drop and power rises, because stricter tests are stronger tests",
          ],
          correctIndex: 1,
          explanation:
            "The dial trades the errors at fixed evidence: a higher wall keeps out five times as many false alarms AND stops five-sixths fewer of the real effects' evidence from clearing it. Only design — more observations, less noise — moves both error rates in the right direction together; the smoke detector set to 'relaxed' misses couches, not just toast.",
        },
        {
          id: "sd-04-q2",
          prompt: "Power, in one sentence, is:",
          options: [
            "1 − α: the chance of a correct verdict when nothing is going on",
            "The probability that the null hypothesis is false",
            "The chance the test flags a real effect of a stated size — 1 − β — and it grows with bigger effects, bigger samples, and less noise",
            "The complement of the p-value: 1 − p",
          ],
          correctIndex: 2,
          explanation:
            "Power lives in the bottom row of the 2×2: among all the worlds where an effect of a particular size exists, power is the fraction in which your test flags it. It is not 1 − α (that is the correct-quiet rate when nothing is going on — a different row), not a statement about the null, and not 1 − p, which is a number with no error-rate meaning at all.",
        },
        {
          id: "sd-04-q3",
          prompt:
            "A giant A/B test (2 million users per arm) returns p = 1.5 × 10⁻²³ for a 0.4-second change in average session time, where users vary from each other by about 40 seconds. The honest read is:",
          options: [
            "The tiny p proves the change matters — 10⁻²³ is as close to certain as statistics gets",
            "The change is real beyond doubt but d = 0.01 — one hundredth of a typical spread, invisible to any user; report it and let a human decide if 0.4 seconds is worth anything",
            "Not significant in any practical sense, since 0.4 seconds is too small for a test to detect",
            "The huge sample invalidates the test — results this significant should be distrusted",
          ],
          correctIndex: 1,
          explanation:
            "p and d answer different questions: p says the 0.4-second shift is real (it is, beyond sane doubt), d = 0.4 ÷ 40 = 0.01 says it is one-hundredth of a person-to-person spread — real but unfelt. Statistical significance at giant n is a statement about your evidence pile as much as your effect; the verdict belongs to both numbers read together, never to either alone.",
        },
      ],

      misconceptions: [
        {
          myth: "Lowering α makes the test better all round.",
          why: "Stricter sounds safer, and false alarms are the error everyone can picture.",
          reality:
            "At fixed evidence the dial only trades: 5% → 1% cuts false alarms fivefold and drags power down with it — real effects of a given size now get caught less often. Only more evidence (n), less noise, or a bigger effect improves both at once.",
        },
        {
          myth: "Power is 1 − α — the complement of the significance level.",
          why: "Both are complements of a Greek letter, and both sound like 'the chance the test works'.",
          reality:
            "1 − α is the correct-quiet rate in the TOP row of the 2×2 (nothing going on, test stays silent). Power is 1 − β in the BOTTOM row (something going on, test flags it) — a different row, a different question, and a rate you earn with design rather than set with a dial.",
        },
        {
          myth: "A significant result is an important result — tiny p means big deal.",
          why: "'p = 10⁻²³' reads like a measure of magnitude, and p is the one number reports lead with.",
          reality:
            "p conflates the effect's size with the evidence pile's size: at 2 million users per arm, a 0.4-second shift on 40 seconds of spread produces p ≈ 10⁻²³ and d = 0.01. The importance question is answered by the effect size and its interval — the numbers that say how much, in units a person can weigh.",
        },
        {
          myth: "Power analysis is the paperwork paragraph you write after the study.",
          why: "It appears in methods sections as a formality, long after anyone could act on it.",
          reality:
            "Power analysis is design BEFORE data: the decision of how much evidence to buy, made when it can still change the study. After the fact it is an autopsy. Underpowered studies fail twice over — they miss real effects, and the ones they do catch are the lucky overshoots, sized to shrink on replication (the winner's curse).",
        },
      ],

      takeaways: [
        "Two errors, one table: reality (nothing / something) × verdict (quiet / flag) — Type I is the dark cell α budgets; Type II is the unbudgeted miss.",
        "Power = 1 − β, the catch rate for a real effect of stated size — raised by bigger effects, bigger samples, and less noise, never by the dial.",
        "Plan before you collect: n per group ≈ 16 ÷ d² for 80% power at two-sided 5% — halve the effect, quadruple the study.",
        "Cohen's d puts the size back in the report: 0.2 / 0.5 / 0.8 anchors; the couriers' 0.39 is a 61/39 head-to-head — modest, real, and blind to tails.",
        "p says real, d says how much, the interval says how surely — publish all three, or none of them.",
      ],
    },
];
