/**
 * PART D — TESTING AND RELATIONSHIPS, fragment 3 (chunk SC-D3): lessons sd-05, sd-06.
 *
 * sd-05 prices the multiple testing trap: one test at 5% is a 1-in-20
 * false-alarm budget, but twenty independent tests carry a 64% chance of at
 * least one phantom flag — the complement rule (sb-02) returning with intent.
 * The garden of forking paths makes every exploratory fork another rod in the
 * water; Bonferroni, false discovery rates, and the registered analysis are
 * the three honest repairs.
 *
 * sd-06 builds correlation from the gaps sa-05 taught: the average product of
 * two columns' gaps (covariance), the unit problem, the standardization that
 * pins Pearson's r inside [−1, 1] by Cauchy–Schwarz, r² as shared wobble, and
 * the ice-cream/drowning story — co-movement measured, cause withheld until
 * design licenses it (the concept the course diagnostic gates this lesson on).
 *
 * Every Python output below is the real stdout of the snippet, produced by
 * running it on CPython (chunk-protocol amendment to the master brief).
 */
import type { StatLesson } from "@/lib/statscourse/types";
import { flowDiagram, venn } from "@/lib/mathcourse/svgfig";

export const fragD3: StatLesson[] = [
    // =========================================================================
    // sd-05 — THE MULTIPLE TESTING PROBLEM
    // =========================================================================
    {
      slug: "sd-05",
      title: "The Multiple Testing Problem",
      minutes: 30,
      summary:
        "One test at 5% is a 1-in-20 false-alarm budget; run twenty and at least one false alarm becomes likelier than not. The complement rule prices the trap, Bonferroni and false discovery rates repair it, and the registered analysis prevents it for free.",
      objectives: [
        "Compute the chance of at least one false alarm across m independent tests at level α, using the complement rule",
        "Explain why hunting — switching metrics, slicing subgroups, peeking at dashboards — silently multiplies the number of tests",
        "Apply the Bonferroni correction and name its price in missed real effects (sd-04's power)",
        "Say what a false discovery rate buys when thousands of tests must return a shortlist",
        "Defend the registered analysis — question and metric declared before the data — as the cheapest cure",
      ],
      prerequisites: ["sd-04"],

      analogy: {
        scene:
          "Every August, a fishing derby drops twenty rods into a lake the old-timers swear is fished out. Each rod's lure wobbles just so, and every so often a hook snags an old boot or a mattress of weeds, and the rod tip dips exactly the way a bite looks. Any single rod, on any single afternoon, almost never shows that phantom dip — roughly one afternoon in twenty. But the derby's judge watches all twenty tips at once, and the rules say he must stop the moment any rod dips and announce 'fish in the lake!' He makes that announcement on most August afternoons, in a lake that holds no fish at all. No rod is broken; no single reading is wrong; the ceremony itself manufactures the bite.",
        bridge:
          "Every statistical test is a rod held over quiet water, and the dip is the 'significant' result. This lesson computes exactly how guaranteed a dip becomes when you watch many rods at once — and what honest anglers do about it: shrink each rod's twitchiness (correction), or write down the fish you are actually hunting before you cast (registration).",
      },

      intuition: [
        "sd-01 gave every test a false-alarm budget: tuned so that on pure noise — nothing actually going on — it still raises its flag about one time in twenty. For one isolated check that budget feels strict; a phantom flag is rare. The catch is that almost nobody ever runs one check. A product review reads twenty metrics off one dashboard. A genetics study compares a million letter-differences against one disease. A marketing team tests the headline, the colour, the price, the button and the send-time — five rods in the water before lunch. Each quiet check keeps its own private one-in-twenty shot at glittering, and the chances stack.",
        "Why do the chances stack instead of staying at five percent? Because the only way to have a completely quiet day is for every single check to keep its silence at once. Each check stays silent 19 times out of 20; for twenty checks all to stay silent, that 19-in-20 has to happen twenty times in a row — about 36 days in every hundred. Every other outcome — one flag, two flags, a whole afternoon of flags — contains at least one phantom, and together those days take the remaining 64. That is the trap in one sentence: false alarms are individually rare and collectively expected. Fourteen independent checks is already enough to make at least one phantom flag likelier than not; at a hundred checks, a phantom is close to certain.",
        "The stack gets worse because tests are rarely declared in advance. A team plans one question, watches the result come back flat, and starts wandering: maybe the effect hides in time-on-page rather than clicks; maybe it only shows on mobile; maybe weekends are polluting the average. Each fork is a fresh rod dropped into the same quiet lake — and the hunt usually stops at the first dip, which is the single most noise-friendly stopping rule there is. The analyst remembers the glitter and forgets the dozen casts that came back empty, so the report shows one test, one p-value, one story. The data has been searched, and the search itself was the experiment. That is the garden of forking paths: with enough forks, every dataset grows a 'discovery'.",
        "Three honest repairs exist, in rising order of machinery. The cheapest is discipline: write down the question, the metric and the stopping rule before the data arrives — a registered analysis — and label anything else you tried as exploratory, not confirmed. The second is to shrink each check's budget when you know many are coming: slice the 5% into twenty thin slices of 0.25% and demand every test clear its own slice (the Bonferroni correction) — guaranteed and simple, but expensive in the other direction, because real effects must now shout over a bar set twenty times higher, and sd-04's power lesson priced exactly that trade. The third fits the thousand-test world: stop trying to make every announcement safe, and cap the share of announced 'discoveries' that are fake — a false discovery rate — which is how a gene scan can honestly hand back a shortlist. Modern A/B platforms do all three quietly: they ask you to declare one primary metric, they correct for the extra metrics you read, and some refuse to show early results at all.",
      ],

      terminology: [
        {
          term: "Multiple testing problem",
          plain: "Watch many quiet checks and something will glitter by luck alone — the glitter rate compounds.",
          formal: "As the number m of independent tests each run at level α grows, the probability that at least one true null hypothesis is falsely rejected rises as 1 − (1 − α)^m: 5% at one test, 64% at twenty, 99.4% at a hundred.",
        },
        {
          term: "Family-wise error rate",
          symbol: "FWER",
          plain: "The chance that your whole batch of checks contains at least one false alarm.",
          formal: "The probability of at least one Type I error across the whole family of m tests; the quantity Bonferroni-style corrections keep below a stated budget.",
        },
        {
          term: "Bonferroni correction",
          symbol: "α/m",
          plain: "Slice the false-alarm budget evenly across the checks: each of m tests must clear α/m.",
          formal: "Test each of m hypotheses at per-test level α/m; by the union bound the family-wise error rate is at most m × (α/m) = α, with no independence assumption — the guarantee's strength and the correction's bluntness.",
        },
        {
          term: "False discovery rate",
          symbol: "FDR",
          plain: "A budget on the share of your announced 'discoveries' that are fake, instead of on any single alarm.",
          formal: "The expected proportion of false positives among the rejected hypotheses; the working currency when thousands of tests (genomics, ad metrics) must return a ranked shortlist rather than one verdict.",
        },
        {
          term: "p-hacking",
          plain: "Trying question after question — metrics, subgroups, exclusions — on the same data until something looks exciting.",
          formal: "Exploiting analytic flexibility until a threshold is crossed; each silent fork multiplies the effective number of tests and inflates the family-wise error rate far beyond the printed α.",
        },
        {
          term: "Registered analysis",
          plain: "Writing down your question, metric and plan before the data arrives — and sticking to it.",
          formal: "A time-stamped, committed analysis plan (pre-registration, or a registered report reviewed before results exist) that converts exploratory forks into declared comparisons.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "probability",
          title: "Coin lab: flip a night of 20 quiet checks and count the loud afternoons",
        },
        {
          kind: "figure",
          spec: {
            svg: flowDiagram([
              "One dataset, one planned question",
              "Primary metric: flat (p = 0.34)",
              "Fork 1: try time-on-page instead",
              "Fork 2: slice to the iOS subgroup",
              "Fork 3: drop the holiday week",
              "p = 0.03 — and the hunt stops",
              "Reported: 'significant, p = 0.03'",
            ]),
            caption:
              "The garden of forking paths. Every fork is another rod in the water: by the fourth test the family's false-alarm chance is no longer 5% but 1 − 0.95⁴ ≈ 18.5%, and it keeps climbing with every extra fork. The analysis that finally glittered was chosen BY the data — which is precisely what its p-value does not price.",
            alt: "A vertical flow diagram of seven steps: a dataset with one planned question, a flat primary metric, three exploratory forks (switch metric, slice a subgroup, drop a week), a p-value of 0.03 where the hunt stops, and the single test that gets reported as significant.",
          },
        },
      ],

      derivation: {
        title: "At least one false alarm: the complement rule returns",
        intro:
          "sb-02 taught the trick that makes hard 'at least one' questions easy: stop chasing the event, chase its opposite. The opposite of 'at least one flag' is 'all m checks stay silent' — and silence, unlike flags, multiplies cleanly. Six moves give the formula, the price list, and the repair.",
        steps: [
          {
            do: "Recall what one test's budget promises: run on pure noise, it stays silent with probability 1 − α.",
            math: "P(one test silent) = 1 − α = 0.95",
            why: "α is the per-test false-alarm rate fixed before the data (sd-01); 0.95 is the chance the test correctly keeps quiet about nothing.",
          },
          {
            do: "Ask for silence from every test at once.",
            math: "P(all m silent) = (1 − α)^m = 0.95^m",
            why: "The tests are independent — separate rods over the same empty lake — so their chances multiply.",
          },
          {
            do: "Take the complement: at least one flag is everything that is not total silence.",
            math: "P(at least one false flag) = 1 − (1 − α)^m",
            why: "The complement rule from sb-02: an event and its opposite cover all outcomes, so their probabilities sum to 1.",
          },
          {
            do: "Evaluate the price list at α = 0.05.",
            math: "m = 1: 5.0% · m = 5: 22.6% · m = 20: 64.2% · m = 100: 99.4%",
            why: "One test is a rare flag; twenty tests is a coin-flip and then some; a hundred is near-certainty. Each number is 1 − 0.95^m.",
          },
          {
            do: "Repair with Bonferroni: slice the family budget across the m tests.",
            math: "per-test level α/m = 0.05 ÷ 20 = 0.0025 → 1 − 0.9975²⁰ = 4.88% ≤ 5%",
            why: "The union bound: the chance of any flag is at most the SUM of the individual chances, m × (α/m) = α. It needs no independence — which is Bonferroni's bluntness and its strength.",
          },
          {
            do: "Name the price: the stricter bar costs power.",
            math: "a real effect detectable at level 0.05 with n riders needs more than n at level 0.0025",
            why: "sd-04's lesson in reverse: lowering the per-test bar raises the evidence bar, and modest true effects fall below it unless the sample grows.",
          },
        ],
        result:
          "P(at least one false alarm among m independent tests at level α) = 1 − (1 − α)^m: 5% at one test, 64.2% at twenty, 99.4% at a hundred. Bonferroni's α/m per test pins the family at ≤ α — independence not required — and pays for the guarantee in power.",
      },

      examples: [
        {
          title: "Example 1 — The A/A test that 'won'",
          problem:
            "A platform runs an A/A test: two groups receive the IDENTICAL experience, so any 'effect' is pure noise by construction — teams really run these to audit their pipelines. The dashboard tracks 20 metrics, each tested at α = 0.05. (a) What is the chance at least one metric flags? (b) On average, how many of the 20 flag? (c) What does Bonferroni do to both numbers?",
          steps: [
            {
              do: "Recognise the setup: the empty lake with twenty rods — m = 20 independent checks on pure noise.",
              math: "P(at least one flag) = 1 − 0.95²⁰ = 1 − 0.3585 = 0.6415",
            },
            {
              do: "Expected phantom flags: each metric flags with chance 0.05, and expectations add.",
              math: "E(flags) = 20 × 0.05 = 1.0",
            },
            {
              do: "Bonferroni: every metric must now clear 0.05 ÷ 20 = 0.0025.",
              math: "P(at least one flag) = 1 − 0.9975²⁰ = 0.0488   ·   E(flags) = 20 × 0.0025 = 0.05",
            },
          ],
          answer:
            "Uncorrected: 64.2% of such audits 'find' something, and the average audit shows exactly one glittering metric — on a change that does nothing. Nearly two A/A audits in three manufacture a winner. With Bonferroni the family risk drops to 4.88% and the expected glitter count to 0.05: the phantom win becomes rare again, at the price of blinding the dashboard to modest real effects.",
          check: {
            code: "alpha = 0.05\nm = 20\n\ndef family_risk(m, per_test):\n    return 1 - (1 - per_test) ** m\n\nprint(f\"uncorrected: each of {m} metrics tested at {alpha}\")\nprint(f\"  P(at least one flags) = 1 - 0.95**{m} = {family_risk(m, alpha):.4f}\")\nprint(f\"  expected flagging metrics = {m * alpha:.1f}\")\nprint(f\"Bonferroni: each metric tested at {alpha}/{m} = {alpha/m}\")\nprint(f\"  P(at least one flags) = 1 - 0.9975**{m} = {family_risk(m, alpha/m):.4f}\")\n",
            output: "uncorrected: each of 20 metrics tested at 0.05\n  P(at least one flags) = 1 - 0.95**20 = 0.6415\n  expected flagging metrics = 1.0\nBonferroni: each metric tested at 0.05/20 = 0.0025\n  P(at least one flags) = 1 - 0.9975**20 = 0.0488",
            note: "The 64% is not a story about bad luck; it is the arithmetic of reading twenty meters wired to nothing.",
          },
        },
        {
          title: "Example 2 — Where the coin flips",
          problem:
            "A growth team has a habit of testing 'just a few more' variations until something works. At what number of independent quiet checks does a phantom result become more likely than not? And at what number does it reach 90%?",
          steps: [
            {
              do: "Write the condition for the coin-flip line: the risk of at least one flag crossing 50%.",
              math: "1 − 0.95^m ≥ 0.5   ⟺   0.95^m ≤ 0.5",
            },
            {
              do: "Solve with logarithms — or march up the table, which is faster and more convincing.",
              math: "m ≥ ln 0.5 ÷ ln 0.95 = 13.51 → m = 14",
            },
            {
              do: "Check the neighbours and the 90% line: thirteen checks give 48.7%, fourteen give 51.2%; for 90%, m ≥ ln 0.1 ÷ ln 0.95 = 44.9 → m = 45, giving 90.1%.",
              math: "m = 14: 51.2%   ·   m = 45: 90.1%",
            },
          ],
          answer:
            "Fourteen quiet checks — one primary metric plus thirteen exploratory forks — make a phantom 'discovery' likelier than not; forty-five make it near-certain. Any team whose launch routine tries a handful of variants, subgroups and metrics has quietly crossed the first line without noticing, because nothing on the page ever said 'fourteen tests'.",
          check: {
            code: "alpha = 0.05\nprint(\"m tests | P(at least one false alarm)\")\nfor m in list(range(10, 17)) + [44, 45]:\n    risk = 1 - (1 - alpha) ** m\n    note = \"\"\n    if m == 14:\n        note = \"   <- first above 50%\"\n    if m == 45:\n        note = \"   <- first above 90%\"\n    print(f\"{m:7d} | {risk:6.1%}{note}\")\n",
            output: "m tests | P(at least one false alarm)\n     10 |  40.1%\n     11 |  43.1%\n     12 |  46.0%\n     13 |  48.7%\n     14 |  51.2%   <- first above 50%\n     15 |  53.7%\n     16 |  56.0%\n     44 |  89.5%\n     45 |  90.1%   <- first above 90%",
          },
        },
      ],

      programming: {
        intro:
          "The empty lake, wired to a clock. The theory line is the complement-rule formula; the simulation runs ten thousand nights of twenty quiet checks each and watches the formula's prediction arrive — 63.7% of nights go loud against a predicted 64.2%. It also prints the average number of phantom flags per night, which is exactly one, the quiet fact the 64% headline hides.",
        code: "import random\nrandom.seed(5)\nALPHA = 0.05\ndef family_risk(m):\n    return 1 - (1 - ALPHA) ** m\nprint(\"theory: P(at least one phantom flag)\")\nfor m in (1, 5, 20, 100):\n    print(f\"  m = {m:3d}: {family_risk(m):6.1%}\")\nNIGHTS, m = 10_000, 20\nloud, total_flags = 0, 0\nfor _ in range(NIGHTS):\n    flags = sum(random.random() < ALPHA for _ in range(m))\n    loud += flags > 0\n    total_flags += flags\nprint(f\"simulated {NIGHTS:,} nights x {m} quiet checks each\")\nprint(f\"nights with a phantom flag: {loud/NIGHTS:.1%} (theory {family_risk(m):.1%})\")\nprint(f\"average phantom flags per night: {total_flags/NIGHTS:.2f} (theory {m*ALPHA:.2f})\")\n",
        output: "theory: P(at least one phantom flag)\n  m =   1:   5.0%\n  m =   5:  22.6%\n  m =  20:  64.2%\n  m = 100:  99.4%\nsimulated 10,000 nights x 20 quiet checks each\nnights with a phantom flag: 63.7% (theory 64.2%)\naverage phantom flags per night: 0.99 (theory 1.00)",
        explanation: [
          "The theory loop is 1 − 0.95^m evaluated at m = 1, 5, 20, 100 — the derivation, in code, at four prices.",
          "The simulation is the same event actually happening: 10,000 nights, twenty coin-draws each, a night counted loud if any check fired. The gap between 63.7% and 64.2% is the ordinary wobble of ten thousand nights — sb-09's law of large numbers at work.",
          "The average is the quieter scandal: twenty checks at 5% produce on average exactly ONE phantom flag per night — the 64.2% headline and the 1.00 average are the same fact told two ways.",
        ],
      },

      practiceConnection: {
        title: "Where multiplicity is somebody's product decision",
        body: [
          "Experimentation platforms are the everyday home of this lesson. A mature A/B platform will not let you read forty metrics at 0.05 and call whatever glitters a win: you declare one primary metric and a handful of guardrails up front, the platform runs the confirmatory test on the primary and treats the rest as descriptive, and sequential-testing modes adjust for the fact that dashboards get peeked at daily. When a platform seems slow to call a result, that patience is usually this lesson compiled into code.",
          "Scale the problem up and the corrections change currency. Genome-wide association studies test hundreds of thousands of genetic positions against one disease, and the field's working threshold is about 5 × 10⁻⁸ — Bonferroni arithmetic made famous: 0.05 spread across roughly a million tests. In neuroimaging, in drug development, and in ad-targeting lookalike screens, family-wise or false-discovery corrections are what make published shortlists mean anything. And pre-registration — question, metric and analysis plan time-stamped before the data — is now common enough in clinical research that unregistered late analyses are read as hypothesis-generating, not confirming.",
        ],
        usedBy: [
          "A/B testing platforms (primary metric + guardrails)",
          "sequential testing and peeking corrections",
          "genome-wide association studies",
          "clinical trial pre-registration",
          "A/A validation runs",
        ],
      },

      exercises: [
        {
          id: "sd-05-e1",
          tier: "beginner",
          title: "Ten meters, one alarm",
          prompt:
            "A dashboard tracks 10 independent metrics during a change that — unknown to the team — does absolutely nothing, and each metric is tested at the 5% level. Compute the chance that at least one metric reports a 'significant' result, and explain in one sentence why the answer is not 5%.",
          hint: "The only way to have a quiet dashboard is for all ten meters to stay silent simultaneously.",
          solution: {
            approach:
              "Chase the quiet outcome, not the loud one: a quiet dashboard needs all ten meters to hold their silence at once, and everything else contains at least one phantom flag.",
            steps: [
              { do: "One quiet meter keeps silence with probability 1 − 0.05 = 0.95.", math: "P(single metric silent) = 0.95" },
              { do: "All ten silent — independent metrics, chances multiply.", math: "P(all ten silent) = 0.95¹⁰ = 0.5987" },
              { do: "At least one flag is the complement.", math: "P(at least one flag) = 1 − 0.5987 = 0.4013 ≈ 40%" },
            ],
            answer:
              "About 40.1% of such do-nothing launches produce a 'significant' metric. Five percent prices ONE isolated check; this dashboard made ten, and the quiet dashboard needed all ten meters to behave at once — which happens only about 60% of the time.",
            check: {
              code: "alpha = 0.05\nm = 10\nrisk = 1 - (1 - alpha) ** m\nprint(f\"ten independent quiet checks, each at {alpha}:\")\nprint(f\"P(at least one flags) = 1 - 0.95**{m} = {risk:.4f}\")\nprint(f\"expected flagging metrics = {m * alpha}\")\n",
              output: "ten independent quiet checks, each at 0.05:\nP(at least one flags) = 1 - 0.95**10 = 0.4013\nexpected flagging metrics = 0.5",
            },
          },
        },
        {
          id: "sd-05-e2",
          tier: "intermediate",
          title: "Bonferroni or it didn't happen",
          prompt:
            "A team pre-plans 8 secondary metrics alongside its primary one and wants the whole family of secondary reads to carry at most a 5% false-alarm chance. (a) What per-test threshold does the Bonferroni correction impose? (b) Their most exciting secondary metric returns p = 0.008 — does it pass uncorrected at 0.05, does it pass Bonferroni, and what should the honest report say? (c) Compute the family's actual false-alarm chance at the Bonferroni threshold, assuming independent tests.",
            solution: {
              approach:
                "Slice the family budget across the tests, then judge the observed p against the sliced bar — and phrase the verdict honestly, because 0.008 is a real pattern-question, not a confirmed effect.",
              steps: [
                { do: "Slice the 5% family budget eight ways.", math: "per-test level = 0.05 ÷ 8 = 0.00625" },
                { do: "Judge p = 0.008 against both bars.", math: "0.008 < 0.05 (passes uncorrected)   but   0.008 > 0.00625 (fails Bonferroni)" },
                { do: "Check the family risk at the sliced level.", math: "1 − 0.99375⁸ = 1 − 0.9511 = 0.0489 ≈ 4.9%" },
              ],
              answer:
                "The Bonferroni bar is 0.00625 per test. The metric passes the naive 5% bar but misses the family bar, so the honest report reads: 'promising secondary signal (p = 0.008), not confirmed at the family-wise 5% level — it goes on the list for the next experiment.' The family's false-alarm chance at the sliced threshold is 4.9%, the budget the team asked for.",
              check: {
                code: "alpha = 0.05\nm = 8\nper_test = alpha / m\np = 0.008\nprint(f\"Bonferroni threshold: {alpha}/{m} = {per_test}\")\nprint(f\"most exciting metric: p = {p}\")\nprint(f\"passes uncorrected {alpha}? {p < alpha}\")\nprint(f\"passes Bonferroni?        {p < per_test}\")\nprint(f\"family risk at {per_test:.5f} per test: {1 - (1 - per_test)**m:.4f}\")\n",
                output: "Bonferroni threshold: 0.05/8 = 0.00625\nmost exciting metric: p = 0.008\npasses uncorrected 0.05? True\npasses Bonferroni?        False\nfamily risk at 0.00625 per test: 0.0489",
              },
            },
        },
        {
          id: "sd-05-e3",
          tier: "advanced",
          title: "The hunt, simulated",
          prompt:
            "Simulate the garden of forking paths. Write a program that, for each of 10,000 neutral datasets, runs up to 20 'checks' (each an independent coin that lands 'flag' with probability 0.05) and STOPS at the first flag — the analyst announcing a discovery and going home. Report the fraction of datasets that end in a 'discovery', the theoretical family risk for 20 independent checks, and the average number of checks run before stopping. (Starter below.)",
          hint: "Stop the inner loop with break at the first flag, and count checks as you go.",
          starter:
            "import random\nrandom.seed(23)\nALPHA, m, datasets = 0.05, 20, 10_000\nfound = checks_run = 0\n# TODO: for each dataset, run checks 1..m, stopping at the first flag\n# TODO: count 'discoveries' and the total checks run\n# TODO: print the discovery rate vs 1 - (1 - ALPHA)**m, and average checks run\n",
          solution: {
            approach:
              "The stopping rule is the whole point: an analyst who hunts until something glitters converts 'at least one of twenty' into a two-thirds discovery rate on data containing nothing at all. Track not just whether the hunt succeeded but how many checks it burned.",
            steps: [
              { do: "For each neutral dataset, roll checks 1 through 20, stopping at the first flag.", math: "P(hunt ends in a 'discovery') = 1 − 0.95²⁰ = 0.642 (theory)" },
              { do: "Run it with a fixed seed.", math: "10,000 neutral datasets → 6,396 'discoveries' = 64.0%" },
              { do: "Read the cost side: the average hunt burns about 12.9 checks before stopping — an analyst reporting 'we found it on check 13' is describing the machinery, not the data.", math: "average checks before stopping ≈ 12.9" },
            ],
            answer:
              "On purely neutral data, a hunt-until-glitter workflow announces a 'discovery' 64.0% of the time (theory: 64.2%), after about 12.9 checks on average. The cure is not a bigger dataset — it is declaring the check in advance: one named metric, one test, chosen before the data arrives, with the forks reported as exploratory.",
            check: {
              code: "import random\nrandom.seed(23)\nALPHA, m, datasets = 0.05, 20, 10_000\nfound = checks_run = 0\nfor _ in range(datasets):\n    for k in range(1, m + 1):\n        checks_run += 1\n        if random.random() < ALPHA:\n            found += 1\n            break\nprint(f\"neutral datasets hunted: {datasets:,}\")\nprint(f\"'discoveries' announced: {found} ({found/datasets:.1%})\")\nprint(f\"theory (at least one of {m} flags): {1 - (1 - ALPHA)**m:.1%}\")\nprint(f\"average checks before stopping: {checks_run/datasets:.1f}\")\n",
              output: "neutral datasets hunted: 10,000\n'discoveries' announced: 6396 (64.0%)\ntheory (at least one of 20 flags): 64.2%\naverage checks before stopping: 12.9",
            },
          },
        },
      ],

      quiz: [
        {
          id: "sd-05-q1",
          prompt:
            "A team reads 20 independent metrics off the dashboard of a change that, in truth, does nothing (each metric tested at α = 0.05). The chance that at least one metric looks 'significant' is closest to:",
          options: [
            "5% — each test keeps its own budget",
            "64% — the only quiet dashboard is one where all twenty tests stay silent, and 0.95²⁰ ≈ 0.36",
            "100% — with that many tests, something is guaranteed to fire",
            "95% — the tests are 95% confident",
          ],
          correctIndex: 1,
          explanation:
            "At-least-one questions invert: P(any flag) = 1 − P(all quiet) = 1 − 0.95²⁰ ≈ 0.642. Five percent prices one isolated test; twenty tests make a phantom flag the single most likely outcome of the afternoon.",
        },
        {
          id: "sd-05-q2",
          prompt:
            "The Bonferroni correction for a planned family of 20 tests at a 5% family budget changes the per-test threshold to 0.05 ÷ 20 = 0.0025. Its honest price is:",
          options: [
            "the family false-alarm rate drops to exactly 2.5%",
            "real but modest effects now need much more evidence to be detected — power falls",
            "the tests are no longer independent",
            "p-values become smaller on average",
          ],
          correctIndex: 1,
          explanation:
            "Bonferroni buys family-wise safety by raising the evidence bar per test, and sd-04's power arithmetic then bites: modest true effects slide under the stricter bar unless samples grow. That trade is exactly why discovery-hungry fields switch to false discovery rates.",
        },
        {
          id: "sd-05-q3",
          prompt:
            "An analyst's primary metric comes back flat (p = 0.34), so she tries the iOS subgroup, then time-on-page, then excludes a slow day — and stops when a check returns p = 0.03, reported as 'significant at 0.03'. The deepest problem is:",
          options: [
            "p = 0.03 is too small to trust",
            "the number 0.03 prices ONE pre-declared test, but the hunt quietly ran four — the family false-alarm rate is nearer 1 − 0.95⁴ ≈ 18.5% than 5%",
            "she should have used a one-sided test",
            "subgroups can never be tested at all",
          ],
          correctIndex: 1,
          explanation:
            "A p-value assumes its test was chosen before the data. Each fork — a metric swap, a subgroup slice, a convenient exclusion — is another rod in the water: by the fourth cast the at-least-one false-alarm chance is about 18.5%, and it climbs with every extra fork the hunt tries.",
        },
      ],

      misconceptions: [
        {
          myth: "A significant result is a significant result — how many tests I ran doesn't change the number.",
          why: "The p-value on the page looks self-contained: one test, one dataset, one number.",
          reality:
            "The p-value prices one test chosen in advance. Hunt through metrics and subgroups until something glitters and you have run a hidden family of tests, whose combined false-alarm chance can be ten times the printed 5%.",
        },
        {
          myth: "Bonferroni is THE correct way to correct — anything else is cheating.",
          why: "It is the correction everyone learns first, and it arrives with a guarantee attached.",
          reality:
            "Bonferroni is the blunt instrument: family-safe at any cost, power-hungry by design. When thousands of tests must return a shortlist, a false discovery rate is the honest currency; when tests share data, sequential corrections fit better. Pick the correction that matches the promise you need.",
        },
        {
          myth: "Platforms that auto-correct are just slowing good ideas down.",
          why: "A raw p-value that looks exciting gets 'taken away' by the platform's stricter bar.",
          reality:
            "The platform is restoring the 5% promise you thought you had: uncorrected, a forty-metric dashboard 'wins' on noise more often than not. The correction is not bureaucracy — it is the product working as advertised.",
        },
      ],

      takeaways: [
        "Five percent prices one test in isolation; run m independent tests and the family false-alarm chance is 1 − (1 − α)^m — 64% at twenty.",
        "The complement rule is the whole engine: P(any flag) = 1 − P(all quiet).",
        "Forks count as tests: metric swaps, subgroup slices, convenient exclusions and daily peeks all add rods to the water.",
        "Bonferroni buys family safety with power; a false discovery rate buys an honest shortlist when tests number in the thousands.",
        "Write the question down first: the registered analysis is the only cure that costs no data.",
      ],
    },

    // =========================================================================
    // sd-06 — CORRELATION: CO-MOVEMENT, NOT CAUSE
    // =========================================================================
    {
      slug: "sd-06",
      title: "Correlation: Co-Movement, Not Cause",
      minutes: 30,
      summary:
        "Two columns that rise and fall together get one number, from −1 to +1, built from the gaps sa-05 taught you to measure. The number is excellent at co-movement and constitutionally silent about cause — the ice-cream-and-drowning story is its permanent cautionary tale.",
      objectives: [
        "Read a scatterplot before any number: form, direction, strength, stragglers",
        "Compute Pearson's r from the three gap-sums and explain why dividing by the two spreads cancels the units",
        "Interpret r² as the share of up-and-down wobble the two variables share, and Spearman's ρ as the rank-based, straggler-resistant cousin",
        "Tell the three rival stories behind any co-movement — A drives B, B drives A, C drives both — and explain why correlation alone cannot rank them (the ice-cream/drowning story)",
        "Predict and check how one straggler or a restricted range distorts r",
      ],
      prerequisites: ["sd-05", "sa-05"],

      analogy: {
        scene:
          "A seafront café has two regulars. The dog groomer pulls up at 7:12 most mornings; the night-shift nurse shuffles in at 7:14, sunglasses on, order memorised by the barista. They arrive within minutes of each other so reliably that when one is late, the other usually is too — rain, fog, the carnival, side by side in the queue. The barista has bet the tip jar that the groomer texts the nurse to leave the house. Then the ferry company moves the 7:05 crossing to 7:40, and both regulars drift thirty-five minutes later on the same Tuesday, without a single text between them. The togetherness was never a conversation. Both were listening to a timetable nobody in the shop had thought to ask about.",
        bridge:
          "Correlation is the barista's observation, formalised: two things that move together, scored with one number. This lesson builds that number — and dwells on its stubborn silence about the timetable. The groomer never once steered the nurse; ice cream never once pulled a swimmer under; and the statistic that links each pair cannot tell those stories apart on its own.",
      },

      intuition: [
        "Whenever a question joins two measurements — distance and delivery time, ad spend and sign-ups, practice hours and error rates — the honest first move is not a formula but a picture: one dot per case, one measurement left-to-right, the other bottom-to-top. Read the cloud in four moves. Form: a shapeless swarm, or a river that bends? Direction: do high values of one go with high values of the other, or does one rise as the other falls? Strength: a tight ribbon anyone could draw a line through, or a wide fog where the trend is a whisper? Stragglers: which dots sit apart from the crowd, and what happens to the story if one of them is a typo? Two minutes with the dots will save you from every abuse this lesson describes.",
        "To compress the cloud into one number, ask the co-movement question pair by pair: when this delivery ran longer than usual, was it also farther than usual? Take each case's gap from its column's average — the same gaps you learned to measure when spread first got its number — and multiply the two, signs kept. Both above average: positive product. One above, one below: negative. Average the products and you have a genuine co-movement score: positive when the columns tend to swing together, negative when they trade off, near zero when it's a scramble. The score has one embarrassing defect: its units are nonsense, minutes-times-kilometres. Measure time in seconds instead of minutes and the score multiplies by sixty with nothing about the relationship changed — a score that answers to the units answers to no question.",
        "The fix is standardisation, and it is the same move that turned raw distances into comparable ones back when z-scores arrived: divide by each column's own spread number — its typical miss — and the units cancel, leaving a pure score pinned between −1 and +1. That score is correlation. Plus one is a perfect upward ribbon, every gap in one column a fixed multiple of the other's; minus one a perfect downward ribbon; zero a fog; 0.9 versus 0.5 the difference between a line you could ride a scooter along and a suggestion. The square of the score has a lovely second reading: the share of the up-and-down wobble the two columns share — r = 0.8 means about 64% shared wobble, r = 0.5 about 25%. And for data with monsters or a bend in it there is a sturdier cousin: score the RANKS instead of the raw values — first, second, third — and the monsters lose their megaphone while gentle bends stay visible.",
        "Now the silence, told with the summer story every analyst owes you. Month after month, ice cream sales and drownings rise and fall together — hot months pile high on both, cool months on neither — and the correlation is real, strong and reproducible, every year, every beach town. Nothing about that number explains it. Cones pulling swimmers under? Drownings driving cone sales? Heat filling beaches and tills at once? The number is identical under all three stories, because it was computed from two columns and never saw the third thing moving them. Correlation measures co-movement; only the DESIGN of a study — who was assigned what, what was held fixed — can license a causal sentence. Two practical warnings while we are being honest: one straggler dot can drag r a long way (drag it in the lab below and watch), and a restricted range strangles it — measure hours against accidents among only professional drivers, everyone at the wheel eight hours a day, and a once-strong pattern fades toward a shrug.",
      ],

      terminology: [
        {
          term: "Scatterplot",
          plain: "One dot per case: one measurement along the floor, the other up the wall.",
          formal: "A bivariate plot placing each case at (x, y); read in four moves — form (linear, curved, clustered), direction (positive or negative), strength (tightness about the trend), and stragglers (points remote from the cloud).",
        },
        {
          term: "Covariance",
          symbol: "s_xy",
          plain: "The average product of the two columns' gaps — positive when they swing together, negative when they trade off — and stuck with nonsense units.",
          formal: "s_xy = Σ(x − x̄)(y − ȳ) ÷ (n − 1), the average product of paired deviations; measured in units of x times units of y, so its magnitude depends on the measurement scales and cannot be compared across studies.",
        },
        {
          term: "Pearson correlation coefficient",
          symbol: "r",
          plain: "The co-movement score with the units cancelled: the average product of the gaps divided by the two spread numbers.",
          formal: "r = s_xy ÷ (s_x · s_y) — equivalently Σ(x − x̄)(y − ȳ) ÷ √(Σ(x − x̄)² · Σ(y − ȳ)²); dimensionless, −1 ≤ r ≤ 1, with ±1 only when every point lies on one straight line.",
        },
        {
          term: "Coefficient of determination",
          symbol: "r²",
          plain: "The share of the up-and-down wobble the two variables share — r squared, read as a percentage.",
          formal: "The proportion of the variance of y accounted for by the best-fitting straight line through the scatter (and symmetrically of x by y); 0 ≤ r² ≤ 1, and in sd-08 it returns as the R² of the fitted line.",
        },
        {
          term: "Spearman rank correlation",
          symbol: "ρ",
          plain: "The same score computed on ranks — first, second, third — instead of raw values: blind to monster gaps and gentle with bends.",
          formal: "Pearson's r applied to the rank-transformed pairs (average ranks for ties); detects any monotone — not merely straight-line — co-movement, and resists outliers because a straggler's rank barely moves however far its value runs.",
        },
        {
          term: "Third variable (confounder)",
          plain: "The hidden timetable: a third thing that moves both of your columns.",
          formal: "A variable that influences both x and y, inducing their association without a causal link between them; correlation cannot distinguish a confounder's handiwork from direct causation — only design (random assignment, held-fixed comparison) can, which is sd-07's business.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "correlation",
          title: "The correlation lab: drag one point off the line and watch r lurch",
        },
        {
          kind: "figure",
          spec: {
            svg: venn(
              [
                { label: "ice cream sales", x: 140, y: 170, r: 95, color: "#0ea5e9" },
                { label: "drownings", x: 420, y: 170, r: 95, color: "#dc2626" },
                { label: "heat — the third variable", x: 280, y: 118, r: 108, color: "#059669" },
              ],
              "The co-movement is real — and fully explainable by the third circle.",
            ),
            caption:
              "What r = 0.93 sees: two circles moving together month after month. What it cannot see: they need not touch directly at all — both can sit inside a third circle. Heat sells cones and fills beaches; the overlap the statistic measures is fully explainable by a timetable nobody plotted. Correlation prices the overlap; it cannot audit the circles.",
            alt: "Three overlapping circles: ice cream sales on the left, drownings on the right, and heat as a third variable above and between them, overlapping both; the two inner circles do not touch each other directly.",
          },
        },
      ],

      derivation: {
        title: "r by hand on six deliveries — and why it cannot escape [−1, 1]",
        intro:
          "Six scooted deliveries, two columns each: kilometres and minutes. Every sum goes on the table, because r is nothing but three sums and one division; then the Cauchy–Schwarz handshake pins the score between −1 and +1 no matter what the data does.",
        steps: [
          {
            do: "Centres first, as always: the mean of each column.",
            math: "x̄ = 42 ÷ 6 = 7 km   ·   ȳ = 102 ÷ 6 = 17 min",
            why: "The gaps that drive everything are measured from each column's balance point.",
          },
          {
            do: "Write each case's gaps and their products, signs kept.",
            math: "x-gaps: −5, −3, −1, +1, +3, +5 · y-gaps: −4, −6, +2, −1, +5, +4 · products: 20, 18, −2, −1, 15, 20",
            why: "Same-sign gaps multiply positive (moved together), opposite-sign negative (traded off): the 4-km delivery that took 11 minutes voted −1, and was outvoted.",
          },
          {
            do: "Add the three sums the whole score is built from.",
            math: "Σ(x − x̄)(y − ȳ) = 70   ·   Σ(x − x̄)² = 70   ·   Σ(y − ȳ)² = 98",
          },
          {
            do: "The raw score (covariance): average product of gaps, sample recipe.",
            math: "s_xy = 70 ÷ (6 − 1) = 14 km·min",
            why: "÷ (n − 1) is sa-05's sample habit — and in the next step it cancels away to nothing.",
          },
          {
            do: "Standardise: divide by each column's spread number, and the units die.",
            math: "s_x = √(70 ÷ 5) = 3.742   ·   s_y = √(98 ÷ 5) = 4.427   ·   r = 14 ÷ (3.742 × 4.427) = 0.845",
            why: "km and min cancel, leaving a pure number: equivalently r = 70 ÷ √(70 × 98) = 70 ÷ √6860 = 0.845, because the ÷5 in the numerator cancels the √5 in each denominator — the n vs n − 1 choice never mattered.",
          },
          {
            do: "The Cauchy–Schwarz handshake: no dataset's gap-products can outweigh the geometric meeting of its two gap-square sums.",
            math: "|Σ(x − x̄)(y − ȳ)| ≤ √(Σ(x − x̄)² · Σ(y − ȳ)²)   →   here 70 ≤ √6860 = 82.83   →   r = 0.845 ≤ 1",
            why: "Equality holds only when one column's gaps are a fixed multiple of the other's — every dot on one straight line. So −1 ≤ r ≤ 1 is not a convention; it is a geometric fact about any two gap-columns whatsoever.",
          },
        ],
        result:
          "r = 70 ÷ √(70 × 98) = 0.845 on the six deliveries: strong up-together co-movement, with r² = 70² ÷ 6860 = 5 ÷ 7 ≈ 0.714 — about 71% of the wobble shared. Cauchy–Schwarz pins every r inside [−1, 1], reserving ±1 for clouds that lie exactly on one line.",
      },

      examples: [
        {
          title: "Example 1 — Ice cream and drowning, the full audit",
          problem:
            "A beach town logs six months. Ice cream sales (thousands of cones): 12, 18, 27, 41, 39, 24. Drownings: 4, 3, 9, 12, 10, 7. Compute r and r², then state — precisely — what this number does and does not establish.",
          steps: [
            {
              do: "Centres: x̄ = 161 ÷ 6 = 26.83 thousand cones; ȳ = 45 ÷ 6 = 7.5 drownings.",
              math: "x̄ = 26.833   ·   ȳ = 7.5",
            },
            {
              do: "The three sums (machine-checked below).",
              math: "Σ(x − x̄)(y − ȳ) = 187.5   ·   Σ(x − x̄)² = 654.83   ·   Σ(y − ȳ)² = 61.5",
            },
            {
              do: "The score and its square.",
              math: "r = 187.5 ÷ √(654.83 × 61.5) = 187.5 ÷ 200.7 = 0.934   ·   r² = 0.873",
            },
            {
              do: "Read it honestly: strong, reproducible up-together movement — about 87% of the wobble shared — and a perfect record of silence about why.",
              math: "cones → drownings · drownings → cones · heat → both: r = 0.934 under all three",
            },
          ],
          answer:
            "r = 0.93, r² = 0.87: ice cream sales and drownings move together tightly, month after month, and the number is not wrong — the two columns genuinely co-move. What it does not establish is the sentence in between. Correlation cannot rank 'cones pull swimmers under' against 'grieving families buy cones' against 'hot months fill beaches and tills alike'; all three stories produce exactly this r. Only design — an experiment, a held-fixed comparison — licenses a causal sentence, and that is sd-07's business.",
          check: {
            code: "import math\ncones = [12, 18, 27, 41, 39, 24]\ndrownings = [4, 3, 9, 12, 10, 7]\nn = len(cones)\nxbar = sum(cones) / n\nybar = sum(drownings) / n\nsxy = sum((x - xbar) * (y - ybar) for x, y in zip(cones, drownings))\nsxx = sum((x - xbar) ** 2 for x in cones)\nsyy = sum((y - ybar) ** 2 for y in drownings)\nr = sxy / math.sqrt(sxx * syy)\nprint(f\"mean cones (thousands):     {xbar:.4f}\")\nprint(f\"mean drownings:             {ybar:.4f}\")\nprint(f\"sum of gap products:        {sxy:.4f}\")\nprint(f\"sum of squared cone gaps:   {sxx:.4f}\")\nprint(f\"sum of squared drown gaps:  {syy:.4f}\")\nprint(f\"r = {sxy:.2f} / sqrt({sxx:.2f} x {syy:.2f}) = {r:.4f}\")\nprint(f\"r^2 = {r*r:.4f}\")\n",
            output: "mean cones (thousands):     26.8333\nmean drownings:             7.5000\nsum of gap products:        187.5000\nsum of squared cone gaps:   654.8333\nsum of squared drown gaps:  61.5000\nr = 187.50 / sqrt(654.83 x 61.50) = 0.9343\nr^2 = 0.8730",
            note: "Every number above is one of the three sums and one division — r has no other ingredients.",
          },
        },
        {
          title: "Example 2 — One keystroke, half the co-movement",
          problem:
            "The six-delivery dataset from the derivation (r = 0.845) is re-entered by a tired intern who types the 12-km delivery as 120 km. Recompute r and describe what changed.",
          steps: [
            {
              do: "The typo stretches the last case's x-gap from +5 to +95, and its product with the y-gap (+4) from +20 to +380 — one term now dwarfs all the others combined.",
              math: "x-gap +95 · y-gap +4 · product +380 (was +20)",
            },
            {
              do: "Recompute with the same three-sum recipe: the product sum jumps to 502, the x-square sum to 10,870.",
              math: "r = 502 ÷ √(10870 × 98) = 0.486",
            },
            {
              do: "Compare honestly: r fell from 0.845 to 0.486 — one distant dot dragged its own private line through the cloud.",
              math: "0.845 → 0.486 from a single keystroke",
            },
          ],
          answer:
            "One mistyped dot nearly halved r. A straggler steers the score hard — sometimes up, sometimes down, depending on which corner it lands in — and the size of the pull is the only guaranteed part. The response is never deletion by reflex: plot the dots, find the point, ask what it is (typo? real monster? a different population?) — then report both fits, with and without, and say why. The rank-based ρ, which only ever sees 'this was the farthest delivery', does not move at all; the programming block below shows it.",
          check: {
            code: "import math\nkm = [2, 4, 6, 8, 10, 12]\nmins = [13, 11, 19, 16, 22, 21]\ndef pearson(xs, ys):\n    xbar, ybar = sum(xs) / len(xs), sum(ys) / len(ys)\n    sxy = sum((x - xbar) * (y - ybar) for x, y in zip(xs, ys))\n    sxx = sum((x - xbar) ** 2 for x in xs)\n    syy = sum((y - ybar) ** 2 for y in ys)\n    return sxy / math.sqrt(sxx * syy)\nprint(f\"six clean deliveries:   r = {pearson(km, mins):.4f}\")\nkm_typo = [2, 4, 6, 8, 10, 120]\nprint(f\"12 km mistyped as 120:  r = {pearson(km_typo, mins):.4f}\")\n",
            output: "six clean deliveries:   r = 0.8452\n12 km mistyped as 120:  r = 0.4864",
          },
        },
      ],

      programming: {
        intro:
          "The three-sum recipe as one function, then the same six deliveries scored three ways: raw r, the rank-based ρ, and r again after the 12 → 120 km typo. The rank version not moving across the typo is the whole point of ranks: to ρ, '12 km' and '120 km' are both just 'the farthest delivery of the six'.",
        code: "import math\nkm, mins = [2, 4, 6, 8, 10, 12], [13, 11, 19, 16, 22, 21]\ndef pearson(xs, ys):\n    xbar, ybar = sum(xs) / len(xs), sum(ys) / len(ys)\n    sxy = sum((x - xbar) * (y - ybar) for x, y in zip(xs, ys))\n    sxx = sum((x - xbar) ** 2 for x in xs)\n    syy = sum((y - ybar) ** 2 for y in ys)\n    return sxy / math.sqrt(sxx * syy)\ndef ranks(vals):  # no ties here; ties would take average ranks\n    return [sorted(vals).index(v) + 1 for v in vals]\nr = pearson(km, mins)\nrho = pearson(ranks(km), ranks(mins))\nrho_typo = pearson(ranks([2, 4, 6, 8, 10, 120]), ranks(mins))\nr_typo = pearson([2, 4, 6, 8, 10, 120], mins)\nprint(f\"six deliveries:           r = {r:.4f}   r^2 = {r*r:.4f}\")\nprint(f\"same data, ranks only:    rho = {rho:.4f}\")\nprint(f\"one typo, 12 -> 120 km:   r = {r_typo:.4f}\")\nprint(f\"same typo, rank version:  rho = {rho_typo:.4f}\")\n",
        output: "six deliveries:           r = 0.8452   r^2 = 0.7143\nsame data, ranks only:    rho = 0.8286\none typo, 12 -> 120 km:   r = 0.4864\nsame typo, rank version:  rho = 0.8286",
        explanation: [
          "pearson() is the derivation verbatim — three sums, one division — and it never divides by n or n − 1, because that divisor would appear in numerator and denominator both and cancel (the derivation's step 5).",
          "Spearman is literally Pearson on ranks: the same function fed rank-transformed inputs. It scores 0.8286 against r's 0.8452 — close, because this data holds no monsters.",
          "The typo run is the lesson in three lines: raw r collapses from 0.8452 to 0.4864 while ρ stays exactly 0.8286, untouched — 120 km still ranks sixth of six. Ranks trade the SIZE of gaps for immunity to them.",
        ],
      },

      practiceConnection: {
        title: "Where a co-movement number ships to production",
        body: [
          "The correlation coefficient is the everyday first look wherever two columns meet a question. Feature screening in machine-learning pipelines ranks candidate inputs by their correlation with the target — cheap, fast, and deliberately blind to cause; skewed count features get the Spearman version precisely because one monster user can distort the raw score. Portfolio construction leans on the whole matrix of asset-return correlations: diversification is the engineering of low co-movement, and every 'these assets looked uncorrelated until the crash' story is a reminder that r is a property of the period measured.",
          "Experimentation dashboards and quality engineering use r as the triage layer, never the verdict: 'ad spend correlates with sign-ups at 0.7' starts the conversation, and the follow-up is a controlled test — because the analytics team knows spend and sign-ups may both be listening to a seasonal timetable. The restricted-range trap is an everyday analytics bug: compute the engagement-to-spend correlation among only your active users and you systematically understate it, since the quiet users who would anchor the pattern never entered the file.",
        ],
        usedBy: [
          "ML feature screening pipelines",
          "portfolio risk and diversification",
          "A/B test metric analysis",
          "quality engineering process studies",
          "exploratory analytics dashboards",
        ],
      },

      exercises: [
        {
          id: "sd-06-e1",
          tier: "beginner",
          title: "Read the number, refuse the sentence",
          prompt:
            "A survey of 200 commuters reports r = −0.82 between daily commuting minutes and self-reported life satisfaction. In three sentences: (a) describe the co-movement — direction and tightness; (b) convert r to the shared-wobble reading; (c) lay out the causal stories this number leaves open.",
          hint: "A negative r means one column rises where the other falls; r² is the shared wobble.",
          solution: {
            approach:
              "Translate the sign and the square first, then list the rival stories the number cannot rank — including the story where a third thing moves both.",
            steps: [
              { do: "Direction and tightness: the minus means one-up-one-down — longer commutes go with lower satisfaction.", math: "r = −0.82 → strong negative co-movement" },
              { do: "Shared wobble.", math: "r² = 0.8224 → about 67% of the wobble shared" },
              { do: "The open stories: the commute erodes satisfaction; already-dissatisfied people sort into cheaper far-flung housing; income and geography shape both. r ranks none of them.", math: "A → B · B → A · C → A and B — all consistent with −0.82" },
            ],
            answer:
              "r = −0.82: commuters with longer drives tend to report lower satisfaction, tightly enough that about 67% of the up-and-down wobble is shared. The number leaves every causal story open — the commute grinding people down, unhappy people sorting into distant housing, or income and city geography moving both — and only a designed comparison (sd-07) could rank them.",
          },
        },
        {
          id: "sd-06-e2",
          tier: "intermediate",
          title: "Five Saturdays, one festival",
          prompt:
            "A corner shop tracks five Saturdays. Ad spend (in $100s): 1, 2, 3, 4, 5. Walk-in customers (in dozens): 2, 4, 3, 6, 10. (a) Compute r for all five Saturdays. (b) It emerges that on the fifth Saturday a street festival brought crowds AND the shop spent most — recompute r on the first four Saturdays only. (c) In two sentences: what does the change tell you about who was carrying the pattern?",
          hint: "With x = 1..5, the x-gaps are −2, −1, 0, +1, +2 and Σ(x − x̄)² = 10.",
          solution: {
            approach:
              "Compute r twice from the same three-sum recipe — all five Saturdays, then the four ordinary ones — and read the drop as the festival point's contribution: it was both the highest spend and the biggest crowd, so it was doing a straggler's share of the work.",
            steps: [
              { do: "All five Saturdays: centres x̄ = 3, ȳ = 5; the three sums give a near-clean fit.", math: "r = 18 ÷ √(10 × 40) = 18 ÷ 20 = 0.90" },
              { do: "Drop the festival Saturday and recompute on the four ordinary ones.", math: "r = 5.5 ÷ √(5 × 8.75) = 5.5 ÷ 6.614 = 0.83" },
              { do: "Read the change: one Saturday carried the relationship's top end — and with five points, every dot is load-bearing.", math: "0.90 → 0.83 from removing one Saturday" },
            ],
            answer:
              "All five Saturdays: r = 0.90 (r² = 0.81). Without the festival Saturday: r = 0.83. The festival point — highest spend, biggest crowds — was doing a disproportionate share of the work, which is the small-sample face of the straggler problem: with five points, one Saturday is 20% of the evidence, and that Saturday belonged to a different story.",
            check: {
              code: "import math\nspend = [1, 2, 3, 4, 5]\nwalkins = [2, 4, 3, 6, 10]\ndef pearson(xs, ys):\n    xbar, ybar = sum(xs) / len(xs), sum(ys) / len(ys)\n    sxy = sum((x - xbar) * (y - ybar) for x, y in zip(xs, ys))\n    sxx = sum((x - xbar) ** 2 for x in xs)\n    syy = sum((y - ybar) ** 2 for y in ys)\n    return sxy / math.sqrt(sxx * syy)\nprint(f\"all five Saturdays:        r = {pearson(spend, walkins):.4f}\")\nprint(f\"festival Saturday dropped: r = {pearson(spend[:4], walkins[:4]):.4f}\")\n",
              output: "all five Saturdays:        r = 0.9000\nfestival Saturday dropped: r = 0.8315",
            },
          },
        },
        {
          id: "sd-06-e3",
          tier: "advanced",
          title: "The range you sample is part of the statistic",
          prompt:
            "Eight users of a grocery app report weekly hours on the app (1, 2, 4, 8, 16, 20, 24, 28) and weekly spend in dollars (5, 9, 14, 24, 40, 35, 50, 43). (a) Compute r over all eight users. (b) Recompute r over only the four power users (16 hours and above). (c) In three sentences, explain the change, and name the honest practice that answers a stakeholder who asks 'how strongly do hours and spend move together among our heavy users?'",
          hint: "This is the restricted-range trap: the four power users span only 16–28 hours, and the score can only report co-movement within the range it was handed.",
          solution: {
            approach:
              "Compute the same score twice on nested samples — the full range of hours, then the narrow top slice. The collapse is not noise: a restricted range removes exactly the across-the-range movement the score needs in order to see anything.",
            steps: [
              { do: "Full range, all eight users: a strong ribbon.", math: "r = 0.9494 ≈ 0.95 across 1–28 h/week" },
              { do: "Power users only: hours 16–28, a narrow slice where spend is far noisier per extra hour.", math: "r = 0.4940 ≈ 0.49 among the four heaviest users" },
              { do: "Diagnosis: the slice deleted the low-hour users who were carrying the pattern — the score now reports only the muted within-slice co-movement.", math: "0.95 → 0.49 by deleting the range 1–15 h" },
              {
                do: "The honest practice: quote the range with the score, and show both numbers rather than trusting the slice.",
                math: "report 'r = 0.95 across 1–28 h/week; r = 0.49 within the 16–28 h slice'",
              },
            ],
            answer:
              "All eight users: r = 0.95. Power users only: r = 0.49 — the restricted range strangled the score, because the deleted low-hour users carried the across-the-range pattern, and within the top slice spend really is noisier per hour. The honest practice is to treat the range as part of the statistic: answer the stakeholder with both numbers and the phrase 'among heavy users only, the co-movement nearly halves', and widen the sample when the relationship matters.",
            check: {
              code: "import math\nhours = [1, 2, 4, 8, 16, 20, 24, 28]\nspend = [5, 9, 14, 24, 40, 35, 50, 43]\ndef pearson(xs, ys):\n    xbar, ybar = sum(xs) / len(xs), sum(ys) / len(ys)\n    sxy = sum((x - xbar) * (y - ybar) for x, y in zip(xs, ys))\n    sxx = sum((x - xbar) ** 2 for x in xs)\n    syy = sum((y - ybar) ** 2 for y in ys)\n    return sxy / math.sqrt(sxx * syy)\nprint(f\"all 8 users (1-28 h/week):   r = {pearson(hours, spend):.4f}\")\nheavy = [(h, s) for h, s in zip(hours, spend) if h >= 16]\nhh, ss = zip(*heavy)\nprint(f\"power users only (16-28 h):  r = {pearson(hh, ss):.4f}\")\n",
              output: "all 8 users (1-28 h/week):   r = 0.9494\npower users only (16-28 h):  r = 0.4940",
            },
          },
        },
      ],

      quiz: [
        {
          id: "sd-06-q1",
          prompt:
            "A beach town finds r = 0.93 between monthly ice cream sales and monthly drownings, stable across years. Which conclusion is actually licensed by the number?",
          options: [
            "Ice cream consumption causes drowning — a correlation this strong is too consistent to be coincidence",
            "Drownings drive ice cream sales — the direction is merely reversed",
            "Sales and drownings genuinely rise and fall together; a third variable — summer heat — plausibly drives both, and correlation alone cannot rank the three stories",
            "r = 0.93 is suspiciously high, so the data is probably wrong",
          ],
          correctIndex: 2,
          explanation:
            "The co-movement is real — every summer, both columns climb. But r was computed from two columns and never saw the third thing (heat) that fills beaches and tills alike, nor can it rule direction in or out. Only design — random assignment, held-fixed comparison — licenses a causal sentence.",
        },
        {
          id: "sd-06-q2",
          prompt: "Two variables correlate at r = 0.6. What does r² = 0.36 mean?",
          options: [
            "36% of the points lie exactly on the best straight line",
            "About 36% of the up-and-down wobble in one variable is shared with — linearly accounted for by — the other",
            "There is a 36% probability that the relationship is causal",
            "The correlation is statistically significant at the 36% level",
          ],
          correctIndex: 1,
          explanation:
            "r² is variance shared, not points-on-a-line and not a probability of anything: 36% of one column's wobble moves in step with the other's, leaving 64% to everything else. Significance needs a sample size and a test (sd-02), and causation needs design.",
        },
        {
          id: "sd-06-q3",
          prompt:
            "A tight upward cloud of 40 points has one dot in the far upper-right corner. Before quoting r for this data, the honest move is:",
          options: [
            "Quote r — one point out of 40 cannot matter",
            "Delete the corner point as an outlier, then quote r",
            "Compute r with and without the corner point and report both — a single distant dot steers the score hard, and it deserves investigation, not silent removal",
            "Switch from r to the means of the two columns",
          ],
          correctIndex: 2,
          explanation:
            "One distant dot can drag r a long way — its gap-products outweigh dozens of ordinary ones, in whichever direction it happens to sit. The straggler gets investigated (typo? real but a different process?) and both fits get reported; silent deletion is how datasets learn to flatter their owners.",
        },
      ],

      misconceptions: [
        {
          myth: "A strong correlation means causation is likely — 0.9 is basically proof.",
          why: "Two things rising and falling together looks like one pushing the other, and 'correlation is not causation' sounds like a footnote for weak correlations.",
          reality:
            "The strength of co-movement is irrelevant to its explanation: ice cream and drowning correlate tightly, every summer, forever — and the story is a third variable. r is equally consistent with A → B, B → A and C → both; only design breaks the tie (sd-07).",
        },
        {
          myth: "r near zero means the two variables are unrelated.",
          why: "The number reads as if it scored 'relationship' in general.",
          reality:
            "r scores STRAIGHT-LINE co-movement only. A perfect arch — rising then falling — scores r = 0 while being the tightest relationship imaginable. Plot the dots before letting any single number speak for them.",
        },
        {
          myth: "r is a property of the two variables, like a chemical constant.",
          why: "'Hours and spend correlate 0.8' reads like a fact about the universe.",
          reality:
            "r is a property of the two variables AS SAMPLED: shrink the range (power users only) and the score can halve; add or remove one straggler and it lurches. The sample and its range belong in the sentence whenever the score is quoted.",
        },
      ],

      takeaways: [
        "Plot first: form, direction, strength, stragglers — two minutes with the dots beats any single number.",
        "r is the average product of the two columns' gaps with the units cancelled — a pure score from −1 to +1, by Cauchy–Schwarz.",
        "r² is the shared wobble; Spearman's ρ is the same recipe on ranks, blind to monsters and gentle with bends.",
        "Co-movement is not cause: heat moves both ice cream and drownings, and r is silent about the timetable.",
        "Stragglers steer and narrow ranges strangle — quote r with its sample, and refit with and without the distant dots.",
      ],
    },
];
