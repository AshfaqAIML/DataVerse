/**
 * PART D — TESTING AND RELATIONSHIPS, fragment 1 (chunk SC-D1r2): lessons sd-01, sd-02.
 *
 * sd-01 installs the logic the whole part runs on: the null as the boring
 * default that stands until the evidence testifies past a pre-set bar, the
 * alternative as the claim that must earn its verdict, the test statistic as
 * signal over noise — the one-sample t assembled from Part C's pieces — and
 * the five-step procedure with α fixed as the false-alarm budget BEFORE the
 * data. Verdicts are 'reject' and 'fail to reject', never 'proven': the
 * courtroom of the part's tagline, with the peek-then-switch sin priced by
 * simulation (a 5% budget spent as 10%).
 *
 * sd-02 is the course's firewall, and the diagnostic gates it: p = P(data
 * this extreme | H₀) — a fluke rate for the DATA computed by assuming the
 * boring default, never a probability about the default. The four classic
 * misreadings each get named and refuted (the scanner beep read backwards
 * turns 2.5% into 98.1% via sb-04's Bayes), t = 2.5 with df = 24 is priced
 * tail by tail to p ≈ 0.02, and 1,000 pure-noise experiments show the
 * p-value's honest shape under the null: uniform, flagging at exactly the
 * budget — with a p = 0.0003 appearing by pure luck.
 *
 * Every Python output below is the real stdout of the snippet, produced by
 * running it on CPython (chunk-protocol amendment to the master brief).
 */
import type { StatLesson } from "@/lib/statscourse/types";
import { flowDiagram, venn } from "@/lib/mathcourse/svgfig";

export const fragD1: StatLesson[] = [
    // =========================================================================
    // sd-01 — THE LOGIC OF HYPOTHESIS TESTING
    // =========================================================================
    {
      slug: "sd-01",
      title: "The Logic of Hypothesis Testing",
      minutes: 35,
      summary:
        "Statistics becomes a courtroom: a boring default stands until the evidence testifies past a bar fixed before the trial, and the verdict is 'the default doesn't survive' or 'not enough evidence' — never 'the default is proven'. The five steps, the t statistic as signal over noise, and α as the false-alarm budget committed in advance.",
      objectives: [
        "State the null as the boring default and the alternative as the claim that must earn its verdict — and say which side carries the burden of proof",
        "Assemble the one-sample t statistic, t = (x̄ − μ₀) ÷ (s ÷ √n), from Part C's pieces: estimate, distance from the claim, wobble in the denominator",
        "Walk the five steps in order — hypotheses, statistic, p-value, decision against α, report in context — and name which decisions precede the data",
        "Explain α as the false-alarm budget committed before the trial, and why picking the bar (or the direction) after peeking doubles the budget actually spent",
        "Read 'fail to reject' as 'not proven', never 'proven absent' — absence of evidence is not evidence of absence",
      ],
      prerequisites: ["sc-08"],

      analogy: {
        scene:
          "Every trial in courtroom four opens the same way, whatever the charge. The defendant walks in wearing a presumption like a coat: innocent, and the prosecution must dislodge that presumption or it stands. The jury is never asked 'is he innocent?' — that question is not for sale. They are asked whether the evidence could plausibly have arrived if he were innocent, and nothing else. And the standard they apply — beyond reasonable doubt — was written into law long before this defendant was born: no judge waits until the verdict looks likely and then quietly lowers the bar, and a judge caught trying would be off the bench by Friday. When the jury returns, it has exactly two lines to choose from: guilty, or not guilty. No jury in the history of the building has been allowed to say 'innocent, and we can prove it' — the weak verdict means the case was too thin, not that the man is clean, and everyone in the room knows the difference.",
        bridge:
          "A hypothesis test is a trial for a claim about the world. The boring default — nothing changed, the coin is fair, the two means are equal — walks in wearing the presumption; the claim must testify through the data, past a bar fixed before anyone looked; and the verdict is 'the default doesn't survive this evidence' or 'not enough evidence', never 'the default is proven'. Part D is where statistics goes to court — this lesson is the rules of procedure, and they fit on one page: five steps, in the same order, every time.",
      },

      intuition: [
        "Why does the boring default get the presumption? Because the world offers a limitless supply of claims — this button lifts sales, this diet adds years, this coin favours heads — and if every claim were believed until disproved, ordinary noise alone would stuff the world with phantom effects. Every delivery batch wobbles, every week of conversions swings, and some of those swings look like wins purely by luck. So the court starts every case from 'nothing going on' and makes the claimant bring evidence strong enough to dislodge it. This is not pessimism about new ideas; it is bookkeeping for a noisy world — the same reason sc-02 demanded a probability design before believing any poll: claim all you like, the burden is yours.",
        "Evidence is measured against wobble, not raw size. A platform that promises 30-minute evening deliveries and averages 32.6 minutes has broken its promise by 2.6 minutes — and whether that 2.6 means anything depends entirely on how much evening-to-evening swing the system has. On a Swiss-watch operation where nightly averages never stray more than half a minute, 2.6 minutes is a scandal; on a service that swings six minutes either way, it is a Tuesday. So the jury never asks 'how big is the discrepancy?' on its own — it asks 'how big is the discrepancy, measured in units of the system's own swing?' That is the move sa-09 made when it built z-scores: stop quoting raw distances, quote them in wobble units. sc-04 supplied the wobble of an average (SE = s ÷ √n), and sc-06 charged the honest price for guessing the spread from the sample itself: distances measured against a guessed spread follow the fat-tailed bell.",
        "The bar is set before the trial — that is the whole trick. 'Beyond reasonable doubt' is a budget for false convictions: roughly how often society tolerates convicting the innocent, decided in advance and written down. The statistical name is α, and 0.05 means: run this procedure on case after case where the boring default is true, and about one trial in twenty will convict anyway — a false alarm, priced and accepted in advance. Set the budget after seeing the evidence and you are no longer testing; you are negotiating with the data until it says what you already wanted. The small sibling of this sin is noticing which way the sample leaned and then deciding you 'only ever cared about that direction' — a one-sided question you did not ask when the case was opened. The advanced exercise prices that sin in simulation: the promised 5% budget gets spent as 10%.",
        "Two verdicts, honestly named. 'Guilty' — the boring default does not survive this evidence, the claim walks free with a finding. 'Not guilty' — the evidence did not clear the pre-set bar, which means the case was too thin, NOT that the default was vindicated. A small study fails to convict nearly everything brought before it, real effects included; absence of evidence is not evidence of absence, and the checkout example below fails to reject while its interval still allows a real improvement. Then the five steps, always in this order: state the pair of hypotheses; compute the distance-in-wobble statistic; price how extreme that distance is under the default; decide against the pre-set α; report the verdict in context — with the size, never the verdict alone. Steps 1 and 4's setup happen before the data exists; everything after is arithmetic that reaches the same answer in anyone's hands.",
      ],

      terminology: [
        {
          term: "Null hypothesis",
          symbol: "H₀",
          plain: "The boring default: nothing changed, the coin is fair, the means are equal — what stands unless the data dislodge it.",
          formal:
            "The default hypothesis under test (μ = μ₀, no difference, no effect); assumed true for the purpose of the test and rejected only when the data would be too surprising under it. It gets the presumption; the burden of proof sits entirely on the alternative.",
        },
        {
          term: "Alternative hypothesis",
          symbol: "H₁",
          plain: "The claim that must earn its verdict: something is going on.",
          formal:
            "The hypothesis the test is designed to detect, stated as a complement of H₀: one-sided (μ > μ₀ or μ < μ₀) when the question names a direction, two-sided (μ ≠ μ₀) when it asks only 'changed?'. Fixed from the research question before the data, never chosen from the direction the sample leaned.",
        },
        {
          term: "Test statistic",
          symbol: "t = (x̄ − μ₀) ÷ (s ÷ √n)",
          plain: "Signal over noise: how many standard errors the sample average sits from the boring default.",
          formal:
            "A number computed from the sample that measures the distance between the data and the null in units of the estimate's own sampling wobble — a standardized distance, cousin of the z-score, with the spread estimated from the sample (sc-06's price: under H₀ it follows Student's t with n − 1 degrees of freedom).",
        },
        {
          term: "Significance level",
          symbol: "α",
          plain: "The false-alarm budget: how often you accept rejecting a default that is actually true, chosen before the data.",
          formal:
            "The pre-set maximum probability of a Type I error — rejecting a true H₀ — committed before data collection; conventionally 0.05, sometimes 0.01 or 0.10. In the courtroom: the standard of proof, written into law before any defendant walks in.",
        },
        {
          term: "Reject / fail to reject",
          plain: "The only two verdicts: the default doesn't survive the evidence, or the evidence wasn't strong enough — never 'the default is proven'.",
          formal:
            "The decision step: reject H₀ when the p-value ≤ α; otherwise retain H₀, which asserts insufficient evidence to dislodge the default — not the default's truth. 'Not guilty' is not 'innocent', and 'not significant' is not 'no effect'.",
        },
        {
          term: "One-sided vs two-sided test",
          plain: "'Did it get faster?' is one direction; 'did it change?' is either. The question decides, before the data.",
          formal:
            "A one-sided alternative concentrates all of α in one tail (H₁: μ > μ₀ or μ < μ₀); a two-sided alternative splits it across both (H₁: μ ≠ μ₀). The choice belongs to the research question, fixed in advance: switching after seeing the direction makes the two one-sided tests at 5% each into a single 10% false-alarm rule.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "hypothesis",
          title: "The hypothesis lab: build a test, watch the verdict",
        },
        {
          kind: "figure",
          spec: {
            svg: flowDiagram([
              "State the pair: H₀ the default, H₁ the claim",
              "Compute the statistic: signal over noise",
              "Price the surprise: the p-value under H₀",
              "Decide vs the pre-set α: reject / fail to reject",
              "Report in context: verdict + size + limits",
            ]),
            caption:
              "The five steps, in the order the courtroom demands. Everything about the QUESTION — the pair of hypotheses, the one- or two-sided direction, the α budget — is fixed before the data exists; from step 2 on, the procedure is arithmetic that would reach the same verdict in anyone's hands. The final box is the one teams skip: a verdict reported without its size and context is half a report (sd-04 completes it).",
            alt: "A vertical flow diagram of the five hypothesis-testing steps: state the null and alternative hypotheses; compute the test statistic as signal over noise; price how extreme the statistic is under the null; decide by comparing the p-value to the pre-set alpha; report the verdict in context with its size.",
          },
        },
      ],

      derivation: {
        title: "The one-sample t, assembled from Part C's pieces",
        intro:
          "Nothing in today's statistic is new. Part C built every part of it — this derivation just bolts them together in the order the five steps demand, and names every bolt. By the end you will see that 'the test statistic' is three old friends standing on each other's shoulders.",
        steps: [
          {
            do: "Start from the boring default: a named value for the population average — the promise on the box, the spec, the status quo.",
            math: "H₀: μ = μ₀   vs   H₁: μ ≠ μ₀ (two-sided)",
            why: "The default must be a named number, because a distance needs a landmark to be measured from.",
          },
          {
            do: "Part C's first piece (sc-03): the sample average is the honest messenger — it aims at μ with wobble.",
            math: "x̄ = (x₁ + x₂ + … + xₙ) ÷ n   estimates μ",
            why: "The sampling distribution of the mean is the whole reason a handful of numbers can testify about a population.",
          },
          {
            do: "The raw distance: how far the messenger landed from the landmark.",
            math: "distance = x̄ − μ₀",
          },
          {
            do: "Part C's second piece (sc-04): the messenger's own wobble, SE = s ÷ √n — with s standing in for the unknown spread, sc-06's honest price.",
            math: "SE = s ÷ √n",
            why: "The √n shrinkage is the engine: more evidence, tighter aim. And because s is a guess from the same sample, the reference curve below must be the fat-tailed one.",
          },
          {
            do: "Standardize: express the distance in wobble units — the same move that built z-scores (sa-09), now with an estimated spread.",
            math: "t = (x̄ − μ₀) ÷ (s ÷ √n)   — signal over noise",
          },
          {
            do: "Name the reference curve (sc-06): when the boring default is true, this standardized distance follows the fat-tailed bell with n − 1 free swings.",
            math: "under H₀:  t ~ t(n − 1)",
            why: "This is what makes the statistic a witness rather than a number: step 3 of the five asks how rarely a t-distributed distance lands this far out — that rarity is the p-value, sd-02's whole subject.",
          },
        ],
        result:
          "t = (x̄ − μ₀) ÷ (s ÷ √n): how many standard errors the sample average sits from the boring default — distance measured in its own wobble, cousin of the z-score, priced by the fat-tailed bell. A big |t| means the messenger landed somewhere messengers rarely land under the default; how rarely is the next lesson's entire job.",
      },

      examples: [
        {
          title: "Example 1 — Is the 30-minute promise being kept? (two-sided, reject)",
          problem:
            "A delivery platform's ads promise 'your order at the door in 30 minutes on average'. A secret shopper times 12 evening orders: 33, 31, 35, 30, 34, 32, 36, 29, 33, 31, 35, 32 minutes. Run the five steps at α = 0.05 and report honestly.",
          steps: [
            { do: "Step 1 — the pair, and the bar, before the data: the promise is the boring default; the consumer question is 'kept or broken?', which allows either direction — two-sided.", math: "H₀: μ = 30   vs   H₁: μ ≠ 30,   α = 0.05" },
            { do: "Step 2 — the statistic: centre, spread, wobble, then the distance in wobble units.", math: "x̄ = 32.58, s = 2.151 → SE = 2.151 ÷ √12 = 0.621 → t = (32.58 − 30) ÷ 0.621 = 4.16, df = 11" },
            { do: "Step 3 — price the surprise: how rarely does a t with 11 free swings land 4.16 standard errors from centre when the promise is true?", math: "p = 0.0016 (two-sided) — under a true 30-minute promise, a fluke this size occurs about once in 630 studies" },
            { do: "Step 4 — decide against the pre-set bar.", math: "0.0016 ≤ 0.05 → reject H₀" },
            { do: "Step 5 — report in context: the size rides with the verdict.", math: "evenings run 32.58 − 30 ≈ 2.6 min over promise; 95% fence [31.22, 33.95] excludes 30 entirely" },
          ],
          answer:
            "t = 4.16, df = 11, two-sided p = 0.0016: the boring default does not survive — evening deliveries genuinely average more than the promised 30 minutes, by about 2.6 minutes, and the fence [31.22, 33.95] never comes near 30. The honest report carries the size as well: 2.6 minutes on a 30-minute promise is a shortfall customers feel, not a rounding error — and sc-05's flag and sc-06's fence agree exactly, because a two-sided 5% test and a 95% interval are one machine in two costumes (the full costing of that shortfall is sd-04's business).",
          check: {
            code: "times = [33, 31, 35, 30, 34, 32, 36, 29, 33, 31, 35, 32]\nn = len(times)\nxbar = sum(times) / n\ns = (sum((x - xbar) ** 2 for x in times) / (n - 1)) ** 0.5\nse = s / n ** 0.5\nt = (xbar - 30) / se\nprint(f\"n = {n}, xbar = {xbar:.2f} min, s = {s:.4f}, SE = {se:.4f}\")\nprint(f\"t = ({xbar:.2f} - 30) / {se:.4f} = {t:.4f} with df = {n - 1}\")\nprint(f\"95% fence: {xbar:.2f} +- 2.201 x {se:.4f} = [{xbar - 2.201 * se:.2f}, {xbar + 2.201 * se:.2f}]\")\nprint(\"promised 30 min inside the fence?\", xbar - 2.201 * se <= 30 <= xbar + 2.201 * se)",
            output: "n = 12, xbar = 32.58 min, s = 2.1515, SE = 0.6211\nt = (32.58 - 30) / 0.6211 = 4.1595 with df = 11\n95% fence: 32.58 +- 2.201 x 0.6211 = [31.22, 33.95]\npromised 30 min inside the fence? False",
            note: "The flag and the fence agree, as they must: a two-sided 5% test rejects exactly when the claimed value falls outside the 95% interval built on the same data.",
          },
        },
        {
          title: "Example 2 — Did checkout get faster? (one-sided, fail to reject)",
          problem:
            "The old checkout averaged 4.2 minutes to purchase, known from years of logs. After a redesign, the team times 25 sessions: mean 3.9 minutes, sd 0.9 minutes. The test plan — written before any timing — commits to the one-sided question 'is the new flow faster?'. Run the five steps at α = 0.05 and report honestly.",
          steps: [
            { do: "Step 1 — the design fixed the direction when the plan was signed: 'faster?' is one-sided. 'Changed?' would have been two-sided; you cannot switch after the witness speaks.", math: "H₀: μ = 4.2   vs   H₁: μ < 4.2,   α = 0.05" },
            { do: "Step 2 — the statistic (dashboard summary form: n, mean, sd).", math: "SE = 0.9 ÷ √25 = 0.18 → t = (3.9 − 4.2) ÷ 0.18 = −1.67, df = 24" },
            { do: "Step 3 — the one-sided price: how rarely does t(24) land at −1.67 or below when nothing changed?", math: "p = 0.054 — a 1-in-18 fluke rate, and the bar was 1-in-20" },
            { do: "Step 4 — decide: the fluke rate missed the bar by a whisker.", math: "0.054 > 0.05 → fail to reject H₀" },
            { do: "Step 5 — report honestly: 'not proven faster' is the verdict; 'not faster' is not.", math: "95% interval for the change: [−0.67, +0.07] min" },
          ],
          answer:
            "t = −1.67, df = 24, one-sided p = 0.054: fail to reject — a 0.3-minute apparent improvement does not clear the 5% bar on 25 sessions. And the honest sentence runs both ways: the interval [−0.67, +0.07] still allows a real improvement of up to 0.67 minutes, so the study failed to decide, which is a fact about the study, not about the checkout. That 'too small to decide' is a design flaw you can price and fix in advance — sd-04's whole subject. One more honesty clause: this p missed 0.05 by 0.004, which is exactly why the bar must be fixed before the data — a team that lowers the bar to 0.06 after seeing 0.054 has not tested anything; it has negotiated.",
          check: {
            code: "import math\nn, xbar, s, mu0 = 25, 3.9, 0.9, 4.2\nse = s / math.sqrt(n)\nt = (xbar - mu0) / se\ndef p_one(t, df):  # P(T >= t) under sc-06's fat-tailed bell, tail measured by Simpson\n    c = math.gamma((df + 1) / 2) / (math.sqrt(df * math.pi) * math.gamma(df / 2))\n    f = lambda x: c * (1 + x * x / df) ** (-(df + 1) / 2)\n    w, m = 60.0, 6000\n    tot = f(t) + f(t + w)\n    for i in range(1, m):\n        tot += (4 if i % 2 else 2) * f(t + i * w / m)\n    return tot * (w / m) / 3\nprint(f\"SE = {s} / sqrt({n}) = {se:.4f}\")\nprint(f\"t = ({xbar} - {mu0}) / {se:.4f} = {t:.4f} with df = {n - 1}\")\nprint(f\"one-sided p = {p_one(abs(t), n - 1):.4f} vs alpha = 0.05 -> FAIL TO REJECT\")\nprint(f\"95% interval for the change: {(xbar - mu0):+.1f} +- 2.064 x {se:.4f} = [{(xbar - mu0) - 2.064 * se:+.3f}, {(xbar - mu0) + 2.064 * se:+.3f}] min\")",
            output: "SE = 0.9 / sqrt(25) = 0.1800\nt = (3.9 - 4.2) / 0.1800 = -1.6667 with df = 24\none-sided p = 0.0543 vs alpha = 0.05 -> FAIL TO REJECT\n95% interval for the change: -0.3 +- 2.064 x 0.1800 = [-0.672, +0.072] min",
            note: "The one-sided fence at α = 0.05 is t*(0.95, 24) = 1.711, and −1.667 does not clear it — the flag and the fence agree, and both leave the verdict honest: not proven.",
          },
        },
      ],

      programming: {
        intro:
          "The five steps as a runnable ritual: one column of first-reply times, the support team's promise as the boring default, and the whole procedure printed in the order the court demands. The p-value is measured as a tail area under sc-06's fat-tailed bell rather than imported — if you can measure the area, you never have to trust a black box for it. Watch which lines execute before the data is even read: the pair, the direction, and the budget.",
        code: "import math\nfrom statistics import stdev\ndef p_two(t, df):  # a p-value IS a tail area under the fat-tailed bell (sd-02 dissects it)\n    c = math.gamma((df + 1) / 2) / (math.sqrt(df * math.pi) * math.gamma(df / 2))\n    g = lambda x: c * (1 + x * x / df) ** (-(df + 1) / 2)\n    return 2 * (g(t) + g(t + 60) + sum((4 if i % 2 else 2) * g(t + i * 60 / 6000) for i in range(1, 6000))) * (60 / 6000) / 3\nmu0, alpha = 60, 0.05  # the pair AND the budget are fixed BEFORE the data\nwaits = [58, 63, 71, 55, 67, 62, 75, 59, 64, 68, 61, 57]  # minutes to first reply\nn, xbar = len(waits), sum(waits) / len(waits)\nse = stdev(waits) / math.sqrt(n)  # the noise (sc-04)\nt = (xbar - mu0) / se  # signal over noise\np = p_two(abs(t), n - 1)  # price the surprise under the boring default\nprint(f\"step 1  hypotheses: H0: mu = {mu0} min vs H1: mu != {mu0} min (two-sided)\")\nprint(f\"step 2  statistic:  n = {n}, xbar = {xbar:.2f}, s = {stdev(waits):.3f}, SE = {se:.3f} -> t = {t:.3f} (df = {n - 1})\")\nprint(f\"step 3  p-value:    two-sided p = {p:.4f} under the boring default\")\nprint(f\"step 4  decision:   p = {p:.4f} vs alpha = {alpha} -> {'REJECT' if p <= alpha else 'FAIL TO REJECT'} H0\")\nprint(f\"step 5  report:     replies average {xbar - mu0:+.2f} min vs the promise, \"\n      f\"{'and the evidence clears the bar' if p <= alpha else 'a shortfall inside the swing of ordinary weeks'}\")",
        output: "step 1  hypotheses: H0: mu = 60 min vs H1: mu != 60 min (two-sided)\nstep 2  statistic:  n = 12, xbar = 63.33, s = 5.990, SE = 1.729 -> t = 1.928 (df = 11)\nstep 3  p-value:    two-sided p = 0.0801 under the boring default\nstep 4  decision:   p = 0.0801 vs alpha = 0.05 -> FAIL TO REJECT H0\nstep 5  report:     replies average +3.33 min vs the promise, a shortfall inside the swing of ordinary weeks",
        explanation: [
          "Steps 1 and 4's setup are decisions about the QUESTION, not the data: the pair, the two-sided choice, and α all exist before the first ticket is read. Everything after is arithmetic that would reach the same verdict in anyone's hands — that is what makes the procedure a test rather than an opinion.",
          "The verdict here is fail to reject: +3.33 minutes of apparent shortfall against a night-to-night swing of ±6 minutes (s = 5.99) gives t = 1.93 and p = 0.08. Three minutes sounds damning in a meeting and is honestly nothing on this evidence — the report line says so in words a manager can repeat.",
          "p_two is the tail area: three lines of density and a Simpson walk. Nothing imports a p-value; each one is measured from first principles — the same definition sd-02 dissects, executed.",
        ],
      },

      practiceConnection: {
        title: "Where the five-step discipline runs the world",
        body: [
          "Every experimentation platform is a courtroom with the paperwork pre-printed. The null (the new version changes nothing), the α (almost always 0.05), and the primary metric are committed at launch — before a single session lands — precisely so nobody can shop for a friendlier verdict after the readout. When an A/B platform locks the primary metric at experiment start and refuses to serve interim peeks as verdicts, it is enforcing step 1 of this lesson at infrastructure level; when a platform instead shows a live p-value on a dashboard with a 'stop when it's green' button, it is selling the negotiation this lesson forbids.",
          "Regulatory science runs the same logic with higher stakes: a new drug enters its trial presumed worthless — no better than placebo — and must testify past α = 0.05 on a primary endpoint declared in a registered plan before the first patient is enrolled; the registration exists because the alternative (shopping for the endpoint after the data) is how phantom drugs reach the market. Manufacturing lines run the same courtroom hourly: the default is 'the machine is on spec', the control chart's alarm threshold is an α chosen by an engineer — often 0.27% for the classic three-sigma limits — and every alarm is a verdict that somebody must either act on or explicitly overrule, in writing.",
        ],
        usedBy: [
          "A/B testing platforms (pre-registered readouts)",
          "clinical trial pre-registration",
          "manufacturing control limits",
          "guardrail-metric alerting",
        ],
      },

      exercises: [
        {
          id: "sd-01-e1",
          tier: "beginner",
          title: "Write the indictment, then correct the verdict",
          prompt:
            "A mint's publicity says its new commemorative coin is fair. A collector flips one 20 times and gets 16 heads — four more than expected. (a) Write the boring default and the claim in plain words. (b) The collector runs the numbers, gets p = 0.12, and announces 'the test proved the coin is fair.' Correct him in two sentences, using the courtroom's two — and only two — verdicts.",
          hint: "Which question is the jury allowed to answer, and which is permanently off the table?",
          solution: {
            approach:
              "Name what stands in the dock and what must dislodge it — then check which verdict 'p = 0.12' actually licenses, because 'proven fair' is not one of the two.",
            steps: [
              { do: "The boring default: the coin is fair — heads and tails equally likely, nothing special about this coin.", math: "H₀: chance of heads = 1/2" },
              { do: "The claim: the coin is not fair, with 16 heads in 20 flips as the testimony.", math: "H₁: chance of heads ≠ 1/2" },
              { do: "What p = 0.12 prices: if the coin were fair, a result at least this lopsided happens about one flip-series in eight — not rare enough to convict at the usual bar.", math: "0.12 > 0.05 → fail to reject H₀" },
            ],
            answer:
              "(a) Default: 'the coin is fair'; claim: 'the coin is not fair', testified by 16 heads in 20. (b) No verdict of 'proven fair' exists: the court's two returns are 'the default doesn't survive' and 'not enough evidence', and p = 0.12 is the second — 16-of-20 happens to a fair coin about one time in eight. The coin walks out unconvicted, not certified: twenty flips is far too thin a file to clear a fair coin of anything, and a collector who wants a real verdict needs a much longer series of flips.",
          },
        },
        {
          id: "sd-01-e2",
          tier: "intermediate",
          title: "The e-bike range, one-sided, to the verdict",
          prompt:
            "An e-bike brand advertises '40 km of real-world range per charge'. A consumer magazine suspects under-delivery and commits, in the test plan written before any riding, to the one-sided question 'is the mean range below 40 km?'. Sixteen rides on mixed terrain give mean 37.8 km, sd 3.2 km. Run the five steps to the verdict — SE, t, df, one-sided p, decision at α = 0.05 — then add the 95% interval for the true mean range (t*(0.975, 15) = 2.131) and say what the interval adds that the verdict alone does not.",
          hint: "The one-sided fence at 5% is t*(0.95, 15) = 1.753; the interval uses the two-sided fence t*(0.975, 15) = 2.131.",
          solution: {
            approach:
              "The plan's one-sided question fixes the tail before the data; from there it is the standard assembly — wobble, distance in wobble units, one tail's price, decision, and an interval for the size.",
            steps: [
              { do: "Step 1 — the pair from the plan: the advertisement is the default, the suspicion is one-sided downward.", math: "H₀: μ = 40   vs   H₁: μ < 40,   α = 0.05" },
              { do: "Step 2 — the statistic.", math: "SE = 3.2 ÷ √16 = 0.80 → t = (37.8 − 40) ÷ 0.80 = −2.75, df = 15" },
              { do: "Step 3 — the one-sided price.", math: "p = 0.0074 — under a true 40 km, a sample mean this low occurs about once in 135 test series" },
              { do: "Step 4 — decide.", math: "0.0074 ≤ 0.05 → reject H₀" },
              { do: "Step 5 — report in context: size, interval, honest words.", math: "estimate 37.8 km; 95% interval [36.10, 39.50] never reaches 40" },
            ],
            answer:
              "t = −2.75, df = 15, one-sided p = 0.0074: reject — the advertised 40 km does not survive; the honest estimate is 37.8 km, about 2.2 km short, and the interval [36.10, 39.50] never reaches 40, so no plausible value vindicates the ad. The interval adds what the verdict cannot: the size of the shortfall with its wobble — somewhere between 0.5 and 3.9 km. 'Short by 2 km, plausibly by as little as half a km' is a sentence a buyer can use; 'significant, p = 0.007' is not.",
            check: {
              code: "import math\nn, xbar, s, mu0 = 16, 37.8, 3.2, 40.0\nse = s / math.sqrt(n)\nt = (xbar - mu0) / se\ndef p_one(t, df):  # P(T >= t) under the fat-tailed bell, tail measured by Simpson\n    c = math.gamma((df + 1) / 2) / (math.sqrt(df * math.pi) * math.gamma(df / 2))\n    f = lambda x: c * (1 + x * x / df) ** (-(df + 1) / 2)\n    w, m = 60.0, 6000\n    tot = f(t) + f(t + w)\n    for i in range(1, m):\n        tot += (4 if i % 2 else 2) * f(t + i * w / m)\n    return tot * (w / m) / 3\nprint(f\"SE = {s} / sqrt({n}) = {se:.4f}\")\nprint(f\"t = ({xbar} - {mu0}) / {se:.4f} = {t:.4f} with df = {n - 1}\")\nprint(f\"one-sided p = {p_one(abs(t), n - 1):.4f} < 0.05 -> REJECT: the range falls short\")\nprint(f\"95% interval for the true mean range: [{xbar - 2.131 * se:.2f}, {xbar + 2.131 * se:.2f}] km\")",
              output: "SE = 3.2 / sqrt(16) = 0.8000\nt = (37.8 - 40.0) / 0.8000 = -2.7500 with df = 15\none-sided p = 0.0074 < 0.05 -> REJECT: the range falls short\n95% interval for the true mean range: [36.10, 39.50] km",
            },
          },
        },
        {
          id: "sd-01-e3",
          tier: "advanced",
          title: "The goalpost sin, priced",
          prompt:
            "An analyst tests a layout change against the old page with a two-sided test at α = 0.05 and gets p = 0.08 — not significant. Then she notices the sample leaned the way she hoped, re-runs the same data as a one-sided test (p = 0.04), and ships, calling it 'significant at 5%'. (a) Explain in two sentences why the re-run's advertised 5% is not the budget she is actually spending. (b) Predict the peek-then-choose flag rate before running, then run the starter's simulation of 20,000 pure-noise experiments and read the verdict.",
          hint: "Her real rule fires when EITHER tail clears the one-sided bar — and under pure noise, two tails at 5% each are mutually exclusive events whose rates add.",
          starter: "import math, random\nrandom.seed(11)\nTRIALS, n = 20_000, 10\n# TODO: for each trial draw n noise values (gauss 0, 1) and compute\n#       z = sum / sqrt(n)   (mu0 = 0, sigma = 1 known)\n# TODO: count flags under three policies:\n#       (a) two-sided at 5%, (b) one-sided DOWN fixed in advance,\n#       (c) peek-then-choose: either direction at the one-sided bar\n# TODO: print the three flag rates and compare with the promised 5%\n",
          solution: {
            approach:
              "A one-sided test declared in advance spends 5% — all of it in one tail. Choosing the direction AFTER the peek is a different decision rule: it fires when either tail clears the one-sided bar, and under noise those two events are disjoint, so the rates add.",
            steps: [
              { do: "The honest one-sided test, declared in advance: all the budget in the pre-named tail.", math: "P(flag | noise, direction pre-registered) = 0.05" },
              { do: "The peek-then-choose rule: flag when either tail clears 1.645.", math: "P(either tail) = 0.05 + 0.05 = 0.10" },
              { do: "The simulation's verdict on 20,000 noise trials.", math: "two-sided 1,010 (5.1%) · pre-registered one-sided 1,018 (5.1%) · peek-then-choose 1,995 (10.0%)" },
              { do: "The repair is boring: declare the direction (or two-sidedness) in the analysis plan before the data; if the question is genuinely two-sided, live with the wider bar.", math: "the bar is a promise, not a dial" },
            ],
            answer:
              "(a) Her real rule is 'flag if either tail clears the one-sided bar', and on pure noise that fires 10% of the time — the second 5% was spent the moment she let the data choose the direction. (b) Prediction 10%, confirmed: the simulation prints 5.1% (two-sided), 5.1% (pre-registered one-sided), 10.0% (peek-then-choose). The same sin in its weekday suit — peeking at a dashboard and switching metrics or subgroups until something glitters — is sd-05's whole subject.",
            check: {
              code: "import math, random\nrandom.seed(11)\nTRIALS, n = 20_000, 10\ndef run():\n    x = [random.gauss(0, 1) for _ in range(n)]\n    z = sum(x) / math.sqrt(n)  # signal over noise: mu0 = 0, sigma = 1 known\n    p_two = math.erfc(abs(z) / math.sqrt(2))  # two-sided p under sb-08's bell\n    return z, p_two\ntwo = one_pre = peek = 0\nfor _ in range(TRIALS):\n    z, p_two = run()\n    two += p_two <= 0.05  # the honest test, declared in advance\n    one_pre += z <= -1.645  # one-sided DOWN, also declared in advance\n    peek += (z >= 1.645) or (z <= -1.645)  # direction chosen AFTER the peek\nprint(f\"pure-noise experiments: {TRIALS:,}\")\nprint(f\"pre-registered two-sided @ 5%: {two:>6,} flags = {two / TRIALS:.1%}\")\nprint(f\"pre-registered one-sided @ 5%: {one_pre:>6,} flags = {one_pre / TRIALS:.1%}\")\nprint(f\"peek-then-choose-one-sided:    {peek:>6,} flags = {peek / TRIALS:.1%}\")",
              output: "pure-noise experiments: 20,000\npre-registered two-sided @ 5%:  1,010 flags = 5.1%\npre-registered one-sided @ 5%:  1,018 flags = 5.1%\npeek-then-choose-one-sided:     1,995 flags = 10.0%",
            },
          },
        },
      ],

      quiz: [
        {
          id: "sd-01-q1",
          prompt:
            "A product team will test whether their new onboarding changed completion time. Which statement opens the trial correctly?",
          options: [
            "H₀: the new onboarding is faster; H₁: it is the same as before — the improvement must get the presumption",
            "H₀: average completion time is unchanged (the boring default); H₁: it differs — and the new design must testify past a pre-set bar to dislodge H₀",
            "H₀ is the sample mean and H₁ is the population mean, to be compared directly",
            "H₀ and H₁ are decided after seeing which way the data leans, so the test fits the outcome",
          ],
          correctIndex: 1,
          explanation:
            "The boring default — nothing changed — wears the presumption; the claim carries the burden of proof past a bar fixed before the data. Option A reverses the burden, option C confuses sample and population quantities, and option D is the goalpost sin the advanced exercise prices at 10%.",
        },
        {
          id: "sd-01-q2",
          prompt: "The team sets α = 0.05 before collecting any data. In the courtroom picture, α is:",
          options: [
            "the probability that the null hypothesis is true",
            "the probability that the test reaches the correct verdict on this particular study",
            "the false-alarm budget: how often the procedure will reject a boring default that is actually true, committed to in advance",
            "the share of users who must complete onboarding for the change to ship",
          ],
          correctIndex: 2,
          explanation:
            "α is a long-run false-conviction rate for the PROCEDURE, fixed before the trial: run it on case after case where nothing is going on, and about one in twenty gets flagged anyway. It is not a probability about any one hypothesis being true, and not a per-study accuracy score — it is a budget, and budgets only mean something when committed in advance.",
        },
        {
          id: "sd-01-q3",
          prompt: "The test returns p = 0.23. The honest verdict is:",
          options: [
            "The null hypothesis is proven true — the onboarding made no difference",
            "The onboarding changed nothing, and the study establishes that",
            "The evidence did not clear the pre-set bar: the default stands unconvicted, but 'no difference' was not proven — a bigger study might well convict",
            "The alternative is true but the effect is too small to matter",
          ],
          correctIndex: 2,
          explanation:
            "The court's weak verdict is 'not enough evidence', never 'innocent': absence of evidence is not evidence of absence. The checkout example failed to reject while its interval still allowed a real 0.67-minute improvement — small studies fail to convict nearly everything, real effects included. Option D invents a conclusion no p-value can support.",
        },
      ],

      misconceptions: [
        {
          myth: "A hypothesis test tells you which hypothesis is true.",
          why: "'Significant' sounds like 'true', so the output reads like a verdict on the world rather than on the evidence.",
          reality:
            "The court has two verdicts only: the default doesn't survive this evidence, or it does. Neither certifies what is actually true — a follow-up with more data can flip a 'not enough evidence' exactly the way a bigger case file can flip a 'not guilty'.",
        },
        {
          myth: "Failing to reject means the effect isn't there.",
          why: "'We found nothing' is how the result gets summarized in meetings, and it sounds final.",
          reality:
            "Absence of evidence is not evidence of absence: the checkout study couldn't prove a 0.3-minute gain on 25 sessions, yet its interval [−0.67, +0.07] still allows a real 0.67-minute improvement. Small studies fail to reject nearly everything — including real effects.",
        },
        {
          myth: "One-sided versus two-sided is a style choice you make during analysis — pick whichever fits the result you need.",
          why: "The one-sided bar is easier to clear (1.645 instead of 1.96), so switching looks like a free upgrade after a near-miss.",
          reality:
            "The direction is part of the question, fixed with the hypotheses before the data: 'did it get faster?' is one-sided, 'did it change?' is two-sided. Choosing after the peek doubles the false-alarm budget — the simulation flagged 10.0% while advertising 5% — which is why the five-step procedure starts before the data exists.",
        },
      ],

      takeaways: [
        "The boring default stands until the evidence testifies past a bar fixed in advance — the claim carries the burden of proof.",
        "The test statistic is signal over noise: the distance from the claim measured in standard errors, t = (x̄ − μ₀) ÷ (s ÷ √n).",
        "The five steps, in order: hypotheses, statistic, p-value, decision against α, report in context — and every decision about the question precedes the data.",
        "The two verdicts are 'the default doesn't survive' and 'not enough evidence' — never 'the default is proven'.",
        "One-sided or two-sided is fixed by the question before the data; peeking then switching doubles the false-alarm budget actually spent.",
      ],
    },

    // =========================================================================
    // sd-02 — WHAT A P-VALUE IS — AND IS NOT
    // =========================================================================
    {
      slug: "sd-02",
      title: "What a p-Value Is — and Is Not",
      minutes: 30,
      summary:
        "p = P(data this extreme | H₀): a fluke rate for the DATA, computed by assuming the boring default — never a probability about the default. The four classic misreadings named and refuted (the scanner beep read backwards turns 2.5% into 98.1% via sb-04's Bayes), why a small p needs its sample size (six seconds of truth at n = 40,000 prints p = 0.0009), and what a thousand pure-noise experiments reveal: p-values are flat under a true null, flagging at exactly the budget — with a p = 0.0003 appearing by pure luck.",
      objectives: [
        "State the p-value's definition as a conditional and point at which side is assumed: the data is priced, the hypothesis is not",
        "Name and refute the four classic misreadings — p is not the probability the null is true, not the probability of chance, 1−p is not the probability the effect is real, and p does not measure effect size",
        "Explain why a small p needs its n: compute the same six-second effect at n = 100 and n = 40,000 and watch p fall from 0.87 to 0.0009 without the effect growing",
        "Read a histogram of p-values from 1,000 pure-noise experiments and say what the flat shape, the 5% flag rate and the smallest p each mean",
        "Write the one legal sentence a report needs — the fluke rate for the data — with the effect estimate and interval riding alongside",
      ],
      prerequisites: ["sd-01", "sb-08"],

      analogy: {
        scene:
          "The airport's newest security officer is proud of his arch. The spec sheet says it false-beeps at only 2.5% of honest passengers — belts, keys, foil snack wrappers, steel-capped boots — and he has memorised the number. Halfway through the night shift the arch beeps at a man in a tracksuit, and the rookie steps forward, hand on radio: 'The machine only cries wolf 2.5% of the time, sir, so you're 97.5% likely to be carrying.' Across the lane, the nine-year veteran doesn't even look up. She has worked this arch since it was installed: about one passenger in two thousand actually carries contraband, the machine catches 99% of those, and of every ten thousand beeps she has ever heard, roughly nine thousand eight hundred were belts. She wands the tracksuit, finds a lighter, and waves him through. Same machine, same 2.5%, opposite conclusion — because she knows which question the spec sheet's number actually answers.",
        bridge:
          "A p-value is the arch's spec-sheet number: a rate measured by assuming innocence — how often the machine would beep this loudly if the boring default were the whole truth. Reading it as a probability about the passenger ('97.5% likely carrying') is the rookie's error, and it is the single most expensive misreading in statistics. This lesson installs the correct read, refutes the four classic ways of getting it backwards, and shows what p-values look like when the null is true all along — flat, budget-keeping, and occasionally spectacular by pure luck.",
      },

      intuition: [
        "The p-value prices the evidence, not the claim. The spec sheet's 2.5% was measured on innocent passengers: run belts through the arch, count the beeps, divide. The number describes the machine's behaviour when nothing is wrong — a fluke rate for the beep. The rookie treated it as a verdict on the man, and the direction of that leap is the whole lesson: a number computed under innocence cannot testify about innocence, because it never asked that question. The statistician's version reads: if nothing were going on, a mess at least this big would happen about p of the time. The sentence is about the mess, conditioned on nothing.",
        "Why can't you just flip the sentence around? Because sb-04's base-rate trap sits exactly between the two directions. Going from 'of the innocent, 2.5% beep' to 'of the beeps, how many are innocent' requires knowing how rare the guilty are — and the p-value does not carry that information. At this airport, weapons are one in two thousand, so a beep is 98.1% belt; at a weapons checkpoint on a prison road, the same 2.5% false-beep rate would mean something completely different. Same evidence, different crowd, different verdict. That is why 'p = 0.025, therefore the null is 2.5% likely' is not a small rounding error — it is a claim the arithmetic never made, about a question the arithmetic never touched.",
        "Surprise depends on how much you saw. Imagine a routing tweak that truly shaves six seconds off the average delivery — 0.1 minutes — while ordinary delivery noise swings six minutes either way. A hundred-delivery pilot cannot see it: the six seconds drown, and the study honestly reports p = 0.87, 'nothing detectable'. A 2,500-delivery run still can't: p = 0.40. A 40,000-delivery full rollout prints p = 0.0009 — 'highly significant' — and the effect has not grown by one hair. The p fell because the evidence multiplied: with enough data, any real-but-useless effect becomes 'significant', which is why a small p means 'surprised', never 'important'. The size of the effect is a separate number that must ride alongside (sd-04 makes it official).",
        "And what does a p-value look like when nothing is ever going on? Run a thousand experiments on pure noise and histogram the p-values: flat. Every width-0.1 bin catches about a hundred of them — no pile-up near zero, no shortage near one. One in twenty lands below 0.05, exactly as the budget promised, and once in about a thousand runs a p as small as 0.0003 appears by nothing but luck. That flatness is not a defect; it is the machine keeping its word. The 5% budget means 5% of the nothings get flagged — including the occasional spectacular nothing that would headline a meeting. The p-value never promised to separate real effects from lucky ones one study at a time; it promised to price surprise under the default, and it does exactly that.",
      ],

      terminology: [
        {
          term: "p-value",
          symbol: "p",
          plain: "if the boring default were the whole truth, the chance of seeing data at least this extreme — a fluke rate for the data, not a verdict on the default.",
          formal:
            "P(data at least as extreme as observed | H₀ true): the tail area of the test statistic's sampling distribution under the null, in the direction the alternative allows. Computed by ASSUMING the null — it contains no information about how likely the null itself is.",
        },
        {
          term: "Tail area",
          plain: "the share of the reference curve lying beyond the observed statistic — the long, thin end of the bell.",
          formal:
            "The probability under the reference distribution of landing at or beyond the observed value: P(T ≥ t) for a one-sided test, doubled by symmetry for two-sided. Every p-value in this course is a tail area priced by the appropriate curve (sb-08's bell or sc-06's fat-tailed one).",
        },
        {
          term: "Statistically significant",
          plain: "the ritual's word for 'the evidence cleared the pre-set bar' — p ≤ α. It says the fluke rate was small enough to reject; it says nothing about size or importance.",
          formal:
            "The decision label assigned when p ≤ α: the observed data would be sufficiently surprising under H₀ to reject it at the pre-set level. A property of the evidence and the bar — not of the effect's magnitude, practical value, or truth.",
        },
        {
          term: "Effect size",
          plain: "how big the difference actually is, in real units — minutes, percent, conversions. A different number from p, reported alongside it.",
          formal:
            "A magnitude measure of the phenomenon (difference in means, Cohen's d, lift in percent), estimated with its interval. Independent of sample size in expectation, whereas p shrinks as n grows — which is why the pair (effect size, p) is the honest report and either number alone is half of one (sd-04 formalises).",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "hypothesis",
          title: "The hypothesis lab: drag the evidence, watch the tail re-price",
        },
        {
          kind: "figure",
          spec: {
            svg: venn(
              [
                { label: "Armed (200)", x: 205, y: 170, r: 62, color: "#dc2626" },
                { label: "Arch beeps (10,193)", x: 330, y: 170, r: 115, color: "#0ea5e9" },
              ],
              "Circle sizes NOT to scale — the honest version is worse: the armed circle would vanish.",
            ),
            caption:
              "The scanner room of 400,000 passengers (drawn sizes not to scale). 200 carry contraband and the arch catches 198 of them; the other 399,800 are innocent, and the arch false-beeps at 2.5% of them — 9,995 beeps. So the beep circle holds 10,193 people, of whom just 198 are armed: a beep is 1.9% signal, 98.1% belt. The p-value lives in the OTHER direction — it is the innocent crowd's beeping rate (2.5%), measured by assuming innocence. The rookie's '97.5% likely armed' asks a question about the beep circle that no spec-sheet number can answer without a base rate.",
            alt: "Two overlapping circles: a small red circle labeled Armed (200) mostly inside a large blue circle labeled Arch beeps (10,193), with a caption noting that a beep is 98.1 percent belt because contraband is one in two thousand, while the p-value is the innocent crowd's false-beep rate of 2.5 percent.",
          },
        },
      ],

      derivation: {
        title: "Pricing a t = 2.5 under the boring default, tail by tail",
        intro:
          "sd-01 ended with a witness — the standardized distance — and promised that today's lesson prices it. The pricing is three moves and a doubling, and every move is a piece the course already owns. The number that comes out is the one this whole lesson is about, so watch where in the arithmetic a probability about the null could have appeared. (Spoiler: nowhere.)",
        steps: [
          {
            do: "Start from sd-01's output: 25 packs against a packing-time spec, and the sample average landed 2.5 standard errors above it.",
            math: "t = 2.5,   df = 25 − 1 = 24",
            why: "The statistic alone is silent — a distance of 2.5 wobble-units means nothing until it is measured against its reference curve.",
          },
          {
            do: "Name the reference curve: IF the boring default is true, this standardized distance follows sc-06's fat-tailed bell with 24 free swings.",
            math: "under H₀:  t ~ t(24)",
            why: "sd-01 named this distribution in step 6 of its derivation; today is the day it gets used. The fat tails are the price of estimating the spread from the same 25 packs.",
          },
          {
            do: "Write the p-value's question as a probability statement — notice which side of the bar is assumed.",
            math: "p = P(|T| ≥ 2.5 | H₀ true)",
            why: "The event being priced is 'a landing at least this extreme' — extreme in whichever direction H₁ allows. The condition 'H₀ true' is the assumption the whole computation runs on, exactly as the arch's 2.5% runs on innocent passengers.",
          },
          {
            do: "Price one tail: the area under the t(24) curve from 2.5 outward.",
            math: "P(T ≥ 2.5) = 0.0098",
            why: "The same Simpson walk that has priced every tail since sc-06 — measure the thin end of the bell, nothing more mystical than area.",
          },
          {
            do: "Double it, because the question was two-sided ('changed?', not 'slower?') and the bell is symmetric.",
            math: "p = 2 × 0.0098 = 0.0197 ≈ 0.02",
            why: "Two tails at 0.98% each: the design fixed 'either direction' before the data, so the fluke rate must count both.",
          },
          {
            do: "Say the sentence in words — and notice what is missing from it.",
            math: "under the boring default, a mess this big happens about once in 50 studies",
            why: "Every step ASSUMED the default to compute a rate for the data. No step — check the algebra — ever produced a probability that the default is true. That number would need sb-04's machinery and a base rate, and it is not on offer here.",
          },
        ],
        result:
          "p = P(data at least this extreme | H₀): a tail area on the statistic's sampling distribution, computed entirely under the assumption that the boring default is true — a fluke rate for the data, never a probability about the hypothesis. t = 2.5 with df = 24 prices to p = 0.0197: if nothing were going on, a distance this big would occur about once in 50 studies. The direction of the conditional is the whole lesson.",
      },

      examples: [
        {
          title: "Example 1 — One number, four wrong sentences, one right one",
          problem:
            "A layout change is tested on 25 sessions against the old design's packing time; the test summary reads t = 2.5, df = 24, SE = 0.12 min, two-sided p = 0.02. Four sentences are proposed for the readout. Identify the one legal sentence, repair the other four, and attach the size.",
          steps: [
            { do: "The legal sentence first — the conditional in the right direction, priced by the derivation above.", math: "p = 0.02 = P(|T₂₄| ≥ 2.5 | H₀ true): 'if the change did nothing, a difference this big would occur about once in 50 studies'" },
            { do: "Misreading 1 — 'so there's a 2% chance the change did nothing': reads the conditional backwards, asking the beep circle about the innocent crowd.", math: "P(data | H₀) ≠ P(H₀ | data) — sb-04's two rooms" },
            { do: "Misreading 2 — 'the result is 98% not due to chance': the same reversed conditional in its weekday coat ('due to chance' just means 'the null').", math: "'probability the result was chance' = P(H₀ | data) — not what p computed" },
            { do: "Misreading 3 — 'the improvement is 98% real': 1 − p is not a probability of anything; on the scanner's numbers, a 2.5% false-beep still means a beep is 98.1% belt.", math: "1 − p = 0.98 is not P(effect real)" },
            { do: "Misreading 4 — 'the change must be big': p mixes size with evidence; 2.5 wobble-units could be a modest change on quiet data or a huge one on noisy data.", math: "p prices surprise, not size (sd-04 owns the size)" },
            { do: "Attach the size so the report is whole: the estimate and its interval, in real units.", math: "estimate = t × SE = 2.5 × 0.12 = 0.30 min; 95% interval 0.30 ± 2.064 × 0.12 = [0.05, 0.55] min" },
          ],
          answer:
            "The one legal sentence: 'if the change did nothing, a difference this big would happen about 2% of the time — once in 50 studies.' The four repairs: 2% is not the chance the change did nothing (backwards conditional); '98% not due to chance' is the same error reworded; 1 − p is not the probability the effect is real (the scanner's 2.5% leak coexists with a 98.1%-belt beep — the real 'is the effect real' question needs a base rate and belongs to Part E); and the p says nothing about size. The finished report carries all three numbers: evidence p = 0.02, size 0.30 min, interval [0.05, 0.55] min — six seconds to thirty-three seconds of improvement per pack, a range a manager can actually use.",
          check: {
            code: "import math\ndef p_two(t, df):\n    c = math.gamma((df + 1) / 2) / (math.sqrt(df * math.pi) * math.gamma(df / 2))\n    g = lambda x: c * (1 + x * x / df) ** (-(df + 1) / 2)\n    return 2 * (g(t) + g(t + 60) + sum((4 if i % 2 else 2) * g(t + i * 60 / 6000) for i in range(1, 6000))) * (60 / 6000) / 3\nt, df, se = 2.5, 24, 0.12\nprint(f\"one tail: {p_two(t, df) / 2:.4f}   two-sided p: {p_two(t, df):.4f}\")\nest = t * se\nprint(f\"estimate {est:.2f} min, 95% interval [{est - 2.064 * se:.2f}, {est + 2.064 * se:.2f}] min\")",
            output: "one tail: 0.0098   two-sided p: 0.0197\nestimate 0.30 min, 95% interval [0.05, 0.55] min",
            note: "The interval is the size the verdict cannot speak: [0.05, 0.55] minutes — the same three numbers (p, estimate, interval) every honest readout in this course will carry.",
          },
        },
        {
          title: "Example 2 — Six seconds of truth, forty thousand sessions",
          problem:
            "A routing tweak truly shaves 0.1 minutes (six seconds) off the average delivery time; ordinary delivery noise has standard deviation 6 minutes. Three teams test it: a pilot with n = 100, a mid-run with n = 2,500, and a full rollout with n = 40,000. Suppose each team's sample mean difference lands exactly at the true 0.1 minutes. What does each team's two-sided test report, and what should each conclude?",
          steps: [
            { do: "The pilot: wobble first, then the distance in wobble units.", math: "SE = 6 ÷ √100 = 0.60 → t = 0.1 ÷ 0.60 = 0.17 → p = 0.87" },
            { do: "The mid-run: four times the data, half the wobble.", math: "SE = 6 ÷ √2,500 = 0.12 → t = 0.1 ÷ 0.12 = 0.83 → p = 0.40" },
            { do: "The full rollout: twenty times the pilot's data, and the six seconds finally clear the bar.", math: "SE = 6 ÷ √40,000 = 0.03 → t = 0.1 ÷ 0.03 = 3.33 → p = 0.0009" },
            { do: "Line the three up and ask what changed.", math: "effect: 0.1 → 0.1 → 0.1 min (never moved);  p: 0.87 → 0.40 → 0.0009" },
            { do: "Each team's honest conclusion.", math: "pilot: 'undetectable at this size' (interval ≈ [−1.09, +1.29]);  full: 'detected — and it is six seconds'" },
          ],
          answer:
            "The pilot and the mid-run honestly fail to detect six seconds inside six minutes of noise (p = 0.87 and 0.40); the full rollout honestly detects it (p = 0.0009) — and all three are describing the same unchanged effect. The p-value fell because the evidence multiplied: √n shrinks the wobble, so the same signal reads as more and more surprising. 'Highly significant, p = 0.0009' is true and, on its own, useless: the effect is six seconds on a delivery, and whether that is worth a rollout is a business decision the p-value has no vote in. Statistical significance is a statement about the evidence; importance is a statement about the effect — the report needs both numbers, always.",
          check: {
            code: "import math\ndef p_two(t, df):\n    c = math.gamma((df + 1) / 2) / (math.sqrt(df * math.pi) * math.gamma(df / 2))\n    g = lambda x: c * (1 + x * x / df) ** (-(df + 1) / 2)\n    return 2 * (g(t) + g(t + 60) + sum((4 if i % 2 else 2) * g(t + i * 60 / 6000) for i in range(1, 6000))) * (60 / 6000) / 3\ndef p_big(t):  # by df in the hundreds, the fat tail has faded into sb-08's bell\n    return math.erfc(t / math.sqrt(2))\neffect, sd = 0.1, 6.0\nfor n in (100, 2_500, 40_000):\n    se = sd / math.sqrt(n)\n    t = effect / se\n    p = p_two(t, n - 1) if n <= 500 else p_big(t)\n    print(f\"n = {n:6,}: SE = {se:.4f}, t = {t:.2f}, two-sided p = {p:.4f}\")\nse0 = 6.0 / math.sqrt(100)\nprint(f\"pilot's 95% interval: [{0.1 - 1.984 * se0:+.2f}, {0.1 + 1.984 * se0:+.2f}] min\")",
            output: "n =    100: SE = 0.6000, t = 0.17, two-sided p = 0.8680\nn =  2,500: SE = 0.1200, t = 0.83, two-sided p = 0.4047\nn = 40,000: SE = 0.0300, t = 3.33, two-sided p = 0.0009\npilot's 95% interval: [-1.09, +1.29] min",
            note: "The pilot's interval [-1.09, +1.29] is the honest size of its ignorance: six seconds hides anywhere in there. 'We found nothing' was never true — the pilot simply could not see that small.",
          },
        },
      ],

      programming: {
        intro:
          "The claim this lesson refuses to make — that a p-value tells you the chance the null is true — has a testable consequence: if you run experiments where the null IS true, over and over, the p-values should behave exactly like a fluke generator keeping its budget. So build the fluke generator: a thousand pure-noise experiments, each an honest one-sample t-test, and histogram the p-values. If the rookie's reading were right and small p meant 'the null is probably false', the histogram would pile up near 1. Watch what it actually does — and find the 0.0003.",
        code: "import math, random\nfrom statistics import stdev\ndef p_two(t, df):\n    c = math.gamma((df + 1) / 2) / (math.sqrt(df * math.pi) * math.gamma(df / 2))\n    g = lambda x: c * (1 + x * x / df) ** (-(df + 1) / 2)\n    return 2 * (g(t) + g(t + 60) + sum((4 if i % 2 else 2) * g(t + i * 60 / 6000) for i in range(1, 6000))) * (60 / 6000) / 3\nrandom.seed(245)  # a thousand worlds where the boring default is TRUE\nbuckets, flags, smallest = [0] * 10, 0, 1.0\nfor _ in range(1000):\n    xs = [random.gauss(0, 1) for _ in range(30)]      # pure noise: no effect anywhere\n    xbar, s = sum(xs) / 30, stdev(xs)\n    p = p_two(abs(xbar / (s / 30 ** 0.5)), 29)         # sd-01's statistic, honestly priced\n    buckets[min(9, int(p * 10))] += 1\n    flags += p <= 0.05\n    smallest = min(smallest, p)\nprint(\"p-deciles across 1,000 pure-noise runs:\", buckets)\nprint(f\"flags at the 5% bar: {flags} of 1,000 (long-run budget: 50)\")\nprint(f\"smallest p: {smallest:.4f} -- 'highly significant', manufactured by nothing\")",
        output: "p-deciles across 1,000 pure-noise runs: [104, 96, 108, 108, 112, 111, 88, 91, 93, 89]\nflags at the 5% bar: 54 of 1,000 (long-run budget: 50)\nsmallest p: 0.0003 -- 'highly significant', manufactured by nothing",
        explanation: [
          "The deciles are flat: every width-0.1 bin holds 88-112 of the thousand, with no pile-up near zero. Under a true null, a p-value is equally likely to land anywhere in [0, 1] — which is precisely WHY the 5% rule means what it promises: flatness puts exactly 5% of the mass below 0.05.",
          "The flags line is the budget keeping its word: 54 of 1,000 nothings were called 'significant' at the 5% bar, against a long-run promise of 50 — a specific thousand wobbles by a few, exactly the way 100 coin flips wobble around 50 heads. The budget is a rate across studies, not a guarantee per study.",
          "The smallest p is the lesson's quiet bomb: somewhere in this thousand runs of PURE NOISE sits p = 0.0003 — the kind of number that headlines a meeting ('p < 0.001!') and was manufactured by nothing at all. Multiply a noisy world by enough tests and spectacular flukes are guaranteed, not rare — the engine of sd-05's multiple-testing problem.",
        ],
      },

      practiceConnection: {
        title: "Where the p-value police patrol",
        body: [
          "The misreadings this lesson refutes are common enough that the statistics profession issued an official correction. In 2016 the American Statistical Association — the discipline's main professional body — published a formal statement on p-values, prompted by years of seeing exactly the rookie's reading in published science. Its second principle says it plainly: p-values do not measure the probability that the studied hypothesis is true, nor the probability that the data were produced by random chance alone. When the professional society of statisticians takes a public stand on a number being read backwards, it is because the backwards reading is funding real decisions — drugs approved, features shipped, headlines written.",
          "Experimentation platforms feel this daily. An A/B readout that shows only 'p = 0.03, significant' invites the meeting to hear '97% chance it works'; mature platforms print the p beside the lift estimate and its interval precisely so the size conversation cannot be skipped. And the guardrails around peeking exist because a live dashboard p-value, watched until it crosses 0.05, stops being a fluke rate and becomes a slot machine — the fixed-horizon rule from sd-01 enforced in infrastructure. The same discipline runs regulatory science: a registered trial must name its primary endpoint and analysis before the data, so the p-value that reaches the regulator is a pre-committed fluke rate, not a survivor of option-shopping.",
        ],
        usedBy: [
          "the ASA statement on p-values (2016)",
          "A/B test readouts (p printed with lift and interval)",
          "registered clinical trial reports",
          "peeking-guarded experiment dashboards",
        ],
      },

      exercises: [
        {
          id: "sd-02-e1",
          tier: "beginner",
          title: "Repair the readout sentence",
          prompt:
            "A junior analyst's checkout test returns p = 0.008, and he writes in the readout: 'There is a 0.8% probability that the redesign did nothing — the change is effectively proven.' In two sentences, name the misreading and replace it with the one sentence the p-value actually licenses.",
          hint: "Which side of the vertical bar was assumed during the computation, and which side was the analyst pronouncing on?",
          solution: {
            approach:
              "Point at the direction of the conditional first — the number was computed by assuming the redesign did nothing, so it cannot testify about that assumption — then rebuild the sentence as a fluke rate for the data.",
            steps: [
              { do: "Name the error: the analyst read P(data this extreme | nothing changed) backwards, as if it were P(nothing changed | data this extreme).", math: "0.008 = P(data | H₀),  not  P(H₀ | data)" },
              { do: "Rebuild the legal sentence — a rate for the data, priced under the boring default.", math: "'if the redesign did nothing, a difference this big would occur about 0.8% of the time — roughly 1 readout in 125'" },
              { do: "Add the verdict context: 0.008 ≤ 0.05, so the default does not survive — but 'effectively proven' is not one of the court's two verdicts either.", math: "reject H₀ at α = 0.05; the size rides along, not 'proven'" },
            ],
            answer:
              "The misreading is the reversed conditional: 0.8% is the rate at which luck alone produces a difference this big when the redesign truly does nothing — it was never a probability that the redesign did nothing. The legal sentence: 'if the change did nothing, a difference this extreme would occur about 0.8% of the time (about 1 in 125 readouts), so the boring default does not survive at the 5% bar — and the measured improvement, with its interval, is what the ship decision actually weighs.'",
          },
        },
        {
          id: "sd-02-e2",
          tier: "intermediate",
          title: "Same improvement, two file sizes",
          prompt:
            "The search team measures time-to-find a product. Old-page logs put the person-to-person spread at s = 6 minutes. A pilot with n = 50 users estimates the new page is 0.5 minutes faster; a full run with n = 1,000 users estimates the same 0.5 minutes. (a) Compute SE, t and the two-sided p for both studies. (b) A director reads the two p's and says, 'The full run found a stronger effect.' Correct him in two sentences, using the numbers. (c) Compute both 95% intervals for the improvement (t*(0.975, 49) = 2.009; by df ≈ 1,000 the fence is 1.962) and say what they show that the p's cannot.",
          hint: "The estimate did not move between studies — count what did: the wobble shrinks as √n, so the SAME distance reads as more surprising.",
          solution: {
            approach:
              "Compute each study's wobble and standardized distance, then point out that the two studies agree perfectly on size and disagree only on how much evidence was behind it. The intervals make the agreement visible.",
            steps: [
              { do: "The pilot: wobble, distance, price.", math: "SE = 6 ÷ √50 = 0.849 → t = 0.5 ÷ 0.849 = 0.589 → p = 0.558" },
              { do: "The full run: 20× the sessions, 1/√20 of the wobble, the same estimate 4.5× more surprising.", math: "SE = 6 ÷ √1,000 = 0.190 → t = 0.5 ÷ 0.190 = 2.635 → p = 0.008" },
              { do: "The correction: both studies estimated the identical 0.5-minute improvement — the p's differ because the evidence differs, not the effect.", math: "estimate: 0.5 → 0.5 min (unchanged);  p: 0.558 → 0.008 (evidence ×20)" },
              { do: "The intervals: the pilot knows almost nothing precisely; the full run knows the same number tightly.", math: "pilot: 0.5 ± 2.009 × 0.849 = [−1.20, +2.20] min;  full: 0.5 ± 1.962 × 0.190 = [+0.13, +0.87] min" },
            ],
            answer:
              "(a) Pilot: SE = 0.849, t = 0.589, p = 0.558 — undetected. Full run: SE = 0.190, t = 2.635, p = 0.008 — detected. (b) The full run did not find a stronger effect: both studies estimate the identical 0.5-minute improvement, and the p fell from 0.558 to 0.008 only because 1,000 sessions shrink the wobble by √20 ≈ 4.5 — the same signal simply became harder to dismiss as luck. (c) The intervals show it: the pilot's [−1.20, +2.20] honestly admits it cannot distinguish 'a minute worse' from 'two minutes better', while the full run's [+0.13, +0.87] pins the improvement to a useful range — the p's price surprise; the intervals carry the size.",
            check: {
              code: "import math\ndef p_two(t, df):\n    c = math.gamma((df + 1) / 2) / (math.sqrt(df * math.pi) * math.gamma(df / 2))\n    g = lambda x: c * (1 + x * x / df) ** (-(df + 1) / 2)\n    return 2 * (g(t) + g(t + 60) + sum((4 if i % 2 else 2) * g(t + i * 60 / 6000) for i in range(1, 6000))) * (60 / 6000) / 3\nfor n, star in ((50, 2.009), (1_000, 1.962)):\n    se = 6.0 / math.sqrt(n)\n    t = 0.5 / se\n    p = p_two(t, n - 1) if n <= 500 else math.erfc(t / math.sqrt(2))\n    print(f\"n = {n:5,}: SE = {se:.4f}, t = {t:.3f}, p = {p:.4f}, 95% CI [{0.5 - star * se:+.2f}, {0.5 + star * se:+.2f}] min\")",
              output: "n =    50: SE = 0.8485, t = 0.589, p = 0.5584, 95% CI [-1.20, +2.20] min\nn = 1,000: SE = 0.1897, t = 2.635, p = 0.0084, 95% CI [+0.13, +0.87] min",
            },
          },
        },
        {
          id: "sd-02-e3",
          tier: "advanced",
          title: "The rookie's error, priced in a room of 400,000",
          prompt:
            "An airport arch catches 99% of passengers who genuinely carry contraband; carriers are 1 in 2,000 of all passengers; the arch false-beeps at 2.5% of innocent passengers. A rookie hears one beep and announces: 'The machine false-beeps only 2.5% of the time, so this passenger is 97.5% likely to be armed.' (a) Name the error in conditional-direction language. (b) Using sb-04's room machinery with 400,000 passengers, compute P(armed | beep). (c) State in one sentence what this implies about reading a study's p = 0.025 as 'the null is 2.5% likely'.",
          hint: "Fill the room, run both rates, and count who is actually inside the beep circle — the 2.5% describes the innocent crowd's behaviour, not the beep crowd's composition.",
          starter: "P_carrier, catch, leak = 1 / 2000, 0.99, 0.025\n# TODO: room of 400,000: carriers, caught, innocents, false beeps\n# TODO: total beeps, then P(armed | beep) two ways -- room count and Bayes\n# TODO: print P(belt | beep) and the rookie's 97.5% for contrast\n",
          solution: {
            approach:
              "The rookie flipped a conditional. Price the flip by counting: build the room, apply the catch rate to the (tiny) armed crowd and the leak rate to the (huge) innocent crowd, and read the beep circle's composition — sb-04's base-rate trap in full uniform.",
            steps: [
              { do: "The error, named: 2.5% is P(beep | innocent) — the innocent crowd's beeping rate — and he read it as P(innocent | beep), the beep crowd's composition.", math: "P(beep | innocent) = 0.025  ≠  P(innocent | beep)" },
              { do: "Fill the room: 400,000 passengers → 200 carriers (arch catches 198), 399,800 innocents (arch false-beeps 2.5% = 9,995).", math: "beeps = 198 + 9,995 = 10,193" },
              { do: "Read the beep circle's composition.", math: "P(armed | beep) = 198 ÷ 10,193 = 0.0194 — about 1.9%" },
              { do: "The mirror number, and the rookie's number for contrast.", math: "P(belt | beep) = 98.06% — vs the rookie's claimed 97.5% armed" },
              { do: "The lesson for readouts: a p-value is the innocent crowd's beeping rate; the beep crowd's composition needs a base rate (Part E supplies the machinery).", math: "p = 0.025 does NOT mean P(H₀) = 2.5%" },
            ],
            answer:
              "(a) He reversed the conditional: 2.5% is the rate at which the machine beeps at INNOCENT passengers, and he read it as the rate at which beeping passengers are armed. (b) In the room: 198 true detections plus 9,995 false beeps = 10,193 beeps, of which 198 are armed — P(armed | beep) = 1.9%, so the beep is 98.1% belt (the room count and Bayes' formula agree, as they must). (c) A study's p = 0.025 is the innocent crowd's rate — how often luck alone produces results this extreme when the null is true — and reading it as 'the null is 2.5% likely' is the rookie's error with higher stakes: the actual probability the null is true given the data depends on how often nulls like this one are true in the first place, a base rate the p-value does not carry (se-01 builds the machinery that does).",
            check: {
              code: "P_carrier, catch, leak = 1 / 2000, 0.99, 0.025\nroom = 400_000\ncarriers = room * P_carrier\ncaught = carriers * catch\ninnocents = room - carriers\nfalse_beeps = innocents * leak\nbeeps = caught + false_beeps\nprint(f\"room of {room:,}: {carriers:.0f} carriers, {caught:.0f} caught\")\nprint(f\"{innocents:,.0f} innocents -> {false_beeps:,.0f} false beeps\")\nprint(f\"beep circle: {beeps:,.0f} beeps, {caught:.0f} armed -> P(armed | beep) = {caught / beeps:.4f}\")\nprint(f\"P(belt | beep) = {1 - caught / beeps:.4f} -- the rookie claimed 97.5% armed\")",
              output: "room of 400,000: 200 carriers, 198 caught\n399,800 innocents -> 9,995 false beeps\nbeep circle: 10,193 beeps, 198 armed -> P(armed | beep) = 0.0194\nP(belt | beep) = 0.9806 -- the rookie claimed 97.5% armed",
            },
          },
        },
      ],

      quiz: [
        {
          id: "sd-02-q1",
          prompt:
            "A trial reports p = 0.008. Which sentence is the legal reading?",
          options: [
            "There is a 0.8% probability that the null hypothesis is true",
            "If the null hypothesis were true, data at least this extreme would occur about 0.8% of the time",
            "The alternative hypothesis is 99.2% likely to be correct",
            "The null hypothesis has been ruled out with only a 0.8% risk of error",
          ],
          correctIndex: 1,
          explanation:
            "The p-value is computed by ASSUMING the null and pricing the data: 'if nothing were going on, a mess this big happens 0.8% of the time.' Options A, C and D all read the conditional backwards — none of them is a number the arithmetic produced. The rookie's 97.5%-armed error in scanner form.",
        },
        {
          id: "sd-02-q2",
          prompt:
            "Two teams test the SAME redesign. Team A (n = 40 sessions) gets p = 0.31; Team B (n = 4,000 sessions) gets p = 0.0004, with both estimating the same improvement. What differs between the two studies?",
          options: [
            "Team B found a bigger effect — the smaller p means the improvement is larger",
            "Team B had more evidence, so the same-sized effect is more surprising under the null — p prices surprise, not size",
            "Team A made an error: with the same effect, both teams should have found the same p",
            "Team B proved the null false while Team A proved it true — only Team B's conclusion counts",
          ],
          correctIndex: 1,
          explanation:
            "p mixes the effect's size with the amount of evidence behind it: the wobble shrinks as the square root of n, so the identical improvement reads as far more surprising on 4,000 sessions than on 40. The six-second delivery effect went from p = 0.87 to p = 0.0009 without changing size at all — which is why the honest report pairs p with the effect estimate and its interval.",
        },
        {
          id: "sd-02-q3",
          prompt: "A readout says p = 0.04. Which conclusion is actually licensed?",
          options: [
            "The probability that the result was due to chance is 4%",
            "There is a 96% probability the effect is real",
            "If chance alone were running the show, a result this extreme would occur about 4% of the time — and at α = 0.05, that clears the bar to reject",
            "The effect is 96% real and 4% noise, so shipping is 96% safe",
          ],
          correctIndex: 2,
          explanation:
            "'The probability the result was due to chance' is P(null | data) — the reversed conditional — and 1 − p is not a probability of anything: 96% 'reality' from p = 0.04 fails exactly the way the scanner's 2.5% leak fails (a beep that is 98.1% belt). What p licenses is the fluke rate for the data plus the decision: surprising enough at the pre-set bar to reject.",
        },
      ],

      misconceptions: [
        {
          myth: "The p-value is the probability the null hypothesis is true.",
          why: "It is the number everyone actually wants — 'how likely is nothing going on?' — and it is printed right where a verdict would be.",
          reality:
            "p is computed by ASSUMING the null true and pricing the data under it; an assumed truth cannot testify about its own probability. P(data | H₀) and P(H₀ | data) are different rooms — the scanner's 2.5% innocent-beep rate coexists with a beep that is 98.1% belt.",
        },
        {
          myth: "p = 0.03 means a 3% probability the result was due to chance.",
          why: "'Due to chance' sounds like exactly what the p-value must be pricing.",
          reality:
            "Same reversed conditional in a different coat: 'the result was due to chance' means the null is true, so its probability is P(H₀ | data) — which needs a base rate the p-value does not contain. What p actually says: IF chance ran everything, a result this extreme occurs about 3% of the time.",
        },
        {
          myth: "1 − p is the probability the effect is real.",
          why: "If p is small, 1 − p is big — and 'big number next to the effect' reads like confidence.",
          reality:
            "1 − p is not a probability of anything. On the scanner's numbers, the false-beep rate 2.5% would give '97.5% real detections' — while a beep is actually 98.1% belt. The probability the effect is real needs prior belief and Bayes' rule (Part E), not subtraction.",
        },
        {
          myth: "A smaller p-value means a bigger effect.",
          why: "p is often the only number on the printout, so it gets recruited for every job — including size.",
          reality:
            "p prices surprise, and surprise scales with evidence: the same six-second improvement printed p = 0.87 at n = 100 and p = 0.0009 at n = 40,000 without growing at all. Size lives in the effect estimate and its interval — sd-04 gives it official instruments.",
        },
      ],

      takeaways: [
        "p = P(data at least this extreme | H₀): a fluke rate for the DATA, computed by assuming the boring default — never a probability about the default.",
        "The direction of the conditional is everything: P(beep | innocent) ≠ P(innocent | beep) — the same 2.5% leak can coexist with a beep that is 98.1% belt.",
        "p prices surprise, not size: the same six-second effect reads 0.87 at n = 100 and 0.0009 at n = 40,000 — the honest report pairs p with the effect and its interval.",
        "Statistically significant ≠ important: 'significant' is a statement about the evidence; importance is a statement about the effect, decided in real units.",
        "Under a true null, p-values are flat: one in twenty below 0.05 by design, and a p = 0.0003 arrives by pure luck about once in a thousand runs — the seed of sd-05's multiple-testing trap.",
      ],
    },
];
