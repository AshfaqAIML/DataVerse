/**
 * FRAGMENT B-2 — Part B continuation, lessons sb-04..sb-06:
 * Bayes' rule and the base-rate trap, expected value, random variables
 * and discrete distributions. Coordinator assembles into part-b.ts.
 */
import type { StatLesson } from "@/lib/statscourse/types";
import { barModel, flowDiagram, venn } from "@/lib/mathcourse/svgfig";

export const fragB2: StatLesson[] = [
  // =========================================================================
  // sb-04 — BAYES' RULE AND THE BASE-RATE TRAP
  // =========================================================================
  {
    slug: "sb-04",
    title: "Bayes' Rule and the Base-Rate Trap",
    minutes: 35,
    summary:
      "A 99%-accurate test for a 1%-rare condition leaves a positive patient at fifty-fifty — and the arithmetic fits on one hand. Bayes' rule, the 10,000-people room, and why alarms that hunt rare things mostly ring false.",
    objectives: [
      "Explain why a 99%-accurate test of a 1%-rare condition makes a positive result only 50% likely to be real",
      "Derive Bayes' rule from the two conditional-probability definitions — two lines, no leaps",
      "Compute posteriors two ways — the 10,000-people room count and the formula — and check they agree",
      "Name the base-rate trap and say why alarms hunting rare things (fraud, intrusions, rare diseases) are mostly false positives",
    ],
    prerequisites: ["sb-03"],

    analogy: {
      scene:
        "The night shift at a small airport runs a metal-detector arch that beeps at belts, keys, foil snack wrappers and steel-capped boots. About four hundred passengers pass through before midnight, and the arch beeps for maybe eight of them. Every beep gets the same routine: wand, pat-down, empty the tray, go again. The officer working the line has never once found a weapon there — not in nine years — yet she never treats a beep as a joke either. Her calm has a logic to it: almost every beep she will ever hear is a belt. Not because the machine is bad at its job, but because weapons are vanishingly rare and belts are everywhere, and the machine cannot tell one piece of metal from another.",
      bridge:
        "The beep is evidence, not a verdict — how much it should move you depends on how rare the thing it hunts for is, and that weighing has exact arithmetic. This lesson builds it: Bayes' rule, derived from the shrinking-world idea of sb-03, checked against a room full of people you can count, and aimed straight at the trap that makes test results, fraud flags and security alerts so widely misread.",
    },

    intuition: [
      "Picture the disease test everyone argues about. A condition affects one person in a hundred. The test catches 99 of every 100 people who have it, and clears 99 of every 100 people who do not. Both numbers are excellent, and the natural reading is that a positive result means a 99% chance you have it. Now stop arguing and count a room instead. Take 10,000 people. About 100 have the condition, and the test flags 99 of them. The other 9,900 are healthy — and the test wrongly flags about 99 of them too: one percent of a very large crowd. Total positives: 198. Real positives: 99. A positive result puts you in a group that is exactly half real and half false — a coin flip, produced by a test that is right 99% of the time about everything it looks at.",
      "The shock dissolves the moment you notice which question each number answers — sb-03's lesson at full size. 'The test catches 99% of the sick' is a share measured inside the sick room, where only 100 people live. 'A positive is 99% likely to be real' is a share measured inside the positive room, where 198 people live and half of them are healthy impostors. The label on the box answers the manufacturer's question; the patient is asking the other one. Bayes' rule is nothing more than the machinery for turning the first kind of answer into the second — for walking from 'of the sick, how many test positive' to 'of the positives, how many are sick'.",
      "Turn the rarity dial and watch the trap tighten. Suppose the condition affected one person in a thousand instead of one in a hundred — same test. In a room of 100,000 people: 100 sick, 99 flagged; 99,900 healthy, 999 flagged. The positive room now holds 1,098 people, of whom only 99 are real — nine percent. The test did not get worse; the healthy crowd around the sick got bigger, and even a one-percent leak from a huge crowd drowns a near-perfect catch from a tiny one. That is the base-rate trap in one sentence: the rarer the thing you hunt, the more your alarm's output is made of false positives, no matter how good the alarm is.",
      "Once you see the shape, you see it everywhere alarms hunt rare things. Fraud systems flag transactions; almost every flag is an honest customer having an unusual week. Security dashboards light up with anomalies; almost every anomaly is a config change nobody documented. Newborn screening for rare diseases, spam filters, earthquake early-warning dashboards — every one of them faces this arithmetic, and every team that runs one learns the same lesson: the fix is never only a smarter alarm. It is narrowing the crowd the alarm watches — only transactions above a threshold, only high-risk patients, only the ports that matter — which in this lesson's language is raising the base rate.",
    ],

    terminology: [
      {
        term: "Base rate",
        symbol: "P(H)",
        plain: "how common the thing is before any test — the share of the crowd that has it, before you look at any evidence.",
        formal: "The prior probability of the hypothesis: P(H), the unconditional prevalence of the condition in the population being tested.",
      },
      {
        term: "Sensitivity",
        symbol: "P(E|H)",
        plain: "of the people who have it, the share the test catches.",
        formal: "The true-positive rate: P(positive | condition) — the probability the evidence appears when the hypothesis is true.",
      },
      {
        term: "False-positive rate",
        symbol: "P(E|Hᶜ)",
        plain: "of the people who do not have it, the share the test wrongly flags anyway.",
        formal: "P(positive | no condition): the probability the evidence appears when the hypothesis is false; one minus this is the specificity.",
      },
      {
        term: "Posterior probability",
        symbol: "P(H|E)",
        plain: "the number the person actually wants: of the positives, the share that are real — the verdict after the evidence.",
        formal: "P(H | E): the probability of the hypothesis once the evidence is known, computed by Bayes' rule from the base rate and the two error rates.",
      },
      {
        term: "Bayes' rule",
        symbol: "P(H|E)",
        plain: "the exact recipe for folding a test result into a base rate: how to update a belief instead of replacing it.",
        formal: "P(H|E) = P(E|H) × P(H) / P(E), where P(E) = P(E|H)·P(H) + P(E|Hᶜ)·P(Hᶜ) totals the two ways the evidence can arise.",
      },
    ],

    visuals: [
      {
        kind: "figure",
        spec: {
          svg: flowDiagram([
            "A room of 10,000: 100 have the condition (1%)",
            "The test flags 99 of those 100 (99% caught)",
            "It also flags 99 of the 9,900 healthy (1% leak)",
            "198 positives: 99 real, 99 false — a coin flip",
            "P(condition | positive) = 99/198 = 50%",
          ]),
          caption:
            "The 10,000-people room. Every number in Bayes' rule is a group of people you can point at, and the whole formula is this walk: split the room, apply the two rates, count who lands in the positive circle. No symbol survives contact with the room count.",
          alt: "A vertical flow diagram of the 10,000-people room: 100 people have the condition with 99 flagged, 9,900 healthy with 99 wrongly flagged, 198 positives of which half are real, ending at the 50% posterior.",
        },
      },
      {
        kind: "figure",
        spec: {
          svg: venn(
            [
              { label: "Have it (100)", x: 215, y: 165, r: 72, color: "#dc2626" },
              { label: "Test positive (198)", x: 335, y: 165, r: 100, color: "#0ea5e9" },
            ],
            "Lens = 99 true positives; 99 of the 198 positives are healthy.",
          ),
          caption:
            "The two circles of the trap. The positive circle is twice the size of the sick circle, because the healthy crowd's one-percent leak is as big as the sick crowd's near-perfect catch. The patient's question lives in the positive circle; the box label lives in the sick circle — and the two circles have different owners.",
          alt: "Two overlapping circles, Have it (100 people) in red and Test positive (198 people) in blue, overlapping in the 99 true positives; the remaining 99 positives are healthy people the test flagged.",
        },
      },
      {
        kind: "graph",
        spec: {
          xMin: 0,
          xMax: 0.25,
          yMin: 0,
          yMax: 1,
          curves: [
            {
              expr: "sens * x / (sens * x + fpr * (1 - x))",
              label: "P(condition | positive)",
              color: "#7c3aed",
            },
          ],
          params: [
            { name: "sens", label: "sensitivity P(+ | has it)", min: 0.5, max: 0.999, step: 0.001, initial: 0.99 },
            { name: "fpr", label: "false-positive rate P(+ | healthy)", min: 0.002, max: 0.1, step: 0.001, initial: 0.01 },
          ],
          vLines: [{ x: 0.01, label: "1% base rate → 50% posterior", dashed: true }],
          caption:
            "The trap as a curve: x is the base rate (how common the condition is), y the chance a positive is real. Slide either error rate and watch the curve move — but notice where it lives. With the initial settings, every base rate below 1% leaves the majority of positives false; the vertical line marks the 1% scenario, exactly the 50% of the room count.",
        },
      },
    ],

    derivation: {
      title: "Bayes' rule, from the two conditionals sb-03 already gave you",
      intro:
        "No new machinery arrives in this derivation — only two factorizations of the same joint probability, set equal. The famous rule falls out in two lines; the remaining steps spend their care checking the formula against people you can count.",
      steps: [
        {
          do: "Write the joint probability P(H∩E) two ways, using sb-03's definition of conditioning once in each direction.",
          math: "P(H∩E) = P(H|E) × P(E) = P(E|H) × P(H)",
          why: "The same intersection — sick AND positive — divided by two different worlds' sizes: sb-03's formula, applied with the letters swapped.",
        },
        {
          do: "Keep the outer equality and divide both sides by P(E).",
          math: "P(H|E) = P(E|H) × P(H) / P(E)",
          why: "Dividing both sides of an equality by the same positive number is legal — and this line already IS Bayes' rule.",
        },
        {
          do: "Expand the denominator by splitting the world into the two ways a positive can happen.",
          math: "P(E) = P(E|H)×P(H) + P(E|Hᶜ)×P(Hᶜ)",
          why: "Sick and healthy are mutually exclusive and exhaust everyone (sb-02's special case), and each route to a positive is a conditional chain (sb-03's multiplication rule).",
        },
        {
          do: "Feed the test's numbers: base rate 1%, sensitivity 99%, false-positive rate 1%.",
          math: "P(E) = 0.99 × 0.01 + 0.01 × 0.99 = 0.0198",
        },
        {
          do: "Finish the division.",
          math: "P(H|E) = 0.0099 / 0.0198 = 0.50",
        },
        {
          do: "Audit the formula against the room: probabilities are shares, so scale everything by 10,000 people.",
          math: "99 true + 99 false of 198 positives → 99/198 = 50% ✓",
          why: "Bayes arithmetic and room-counting agree because they are the same computation in different units — sb-01's long-run shares, rescaled.",
        },
      ],
      result:
        "P(H|E) = P(E|H)·P(H)/P(E): the evidence's strength, weighed against how rare the hypothesis was to begin with. With a 1% base rate and a 99%-accurate test, a positive is a 50-50 — and the room count proves it without a single symbol.",
    },

    examples: [
      {
        title: "Example 1 — The disease test, both routes",
        problem:
          "A condition affects 1% of a population. A test catches 99% of those who have it and flags 1% of those who do not. A randomly chosen person tests positive. What is the probability they actually have the condition — by room count, and by the formula?",
        steps: [
          { do: "Set the room at 10,000 people so every group is whole people.", math: "sick = 1% × 10,000 = 100;   healthy = 9,900" },
          { do: "Apply the two rates: catch the sick, leak the healthy.", math: "true positives = 99% × 100 = 99;   false positives = 1% × 9,900 = 99" },
          { do: "Count the positive room and take the real share.", math: "P(sick | positive) = 99/(99 + 99) = 99/198 = 0.50" },
          { do: "Re-do it with the formula: the denominator totals the two routes to a positive.", math: "P(positive) = 0.99×0.01 + 0.01×0.99 = 0.0198 → 0.0099/0.0198 = 0.50 ✓" },
        ],
        answer:
          "Both routes give exactly 50%. The test is not broken and the arithmetic is not cruel — the positive room holds one real positive for every false one, because a 1% leak from 9,900 people matches a 99% catch from 100. That symmetry is the whole trap.",
        check: {
          code: "base, sens, fpr = 0.01, 0.99, 0.01\nroom = 10_000\nsick = room * base\ntrue_pos = sick * sens\nfalse_pos = (room - sick) * fpr\nprint(f\"sick {sick:.0f} -> {true_pos:.0f} true positives\")\nprint(f\"healthy {room - sick:.0f} -> {false_pos:.0f} false positives\")\npositives = true_pos + false_pos\nprint(f\"total positives {positives:.0f}: P(sick | positive) = {true_pos/positives:.3f}\")\np_e = sens * base + fpr * (1 - base)\nprint(f\"Bayes formula: 0.99 x 0.01 / {p_e:.4f} = {sens*base/p_e:.3f}\")",
          output: "sick 100 -> 99 true positives\nhealthy 9900 -> 99 false positives\ntotal positives 198: P(sick | positive) = 0.500\nBayes formula: 0.99 x 0.01 / 0.0198 = 0.500",
          note: "The machine agrees both ways: 99 true and 99 false positives make 198, and 0.0099/0.0198 is exactly one half — the room count and the formula are the same computation.",
        },
      },
      {
        title: "Example 2 — The fraud queue: 8% real",
        problem:
          "A payment platform's fraud model catches 90% of genuinely fraudulent transactions and wrongly flags 2% of honest ones. Fraud is 0.2% of transaction volume. When the model raises an alert, what share of alerts is real fraud — and what does one analyst's day look like?",
        steps: [
          { do: "Set the room: 100,000 transactions.", math: "fraud = 0.2% × 100,000 = 200;   honest = 99,800" },
          { do: "Apply the two rates.", math: "caught = 90% × 200 = 180;   flagged honest = 2% × 99,800 = 1,996" },
          { do: "The alert queue and its real share.", math: "alerts = 180 + 1,996 = 2,176 → 180/2,176 = 0.083" },
          { do: "Scale to a working day of about 20 alerts per hour.", math: "~109 alerts per analyst-day, ~9 real — 100 of them accuse honest customers" },
        ],
        answer:
          "Only 8.3% of alerts are real fraud: for every true catch, eleven honest customers get flagged. The model is doing its job; the base rate is doing its — and this is why fraud teams tune thresholds, investigate only certain amounts, and treat alert precision as a first-class metric rather than an afterthought.",
        check: {
          code: "fraud_rate, catch_rate, flag_rate = 0.002, 0.90, 0.02\ntxns = 100_000\nfraud = txns * fraud_rate\ncaught = fraud * catch_rate\nflagged = (txns - fraud) * flag_rate\nprint(f\"{txns:,} transactions: {fraud:.0f} fraudulent, {caught:.0f} caught\")\nprint(f\"{txns - fraud:.0f} honest, {flagged:.0f} wrongly flagged\")\nalerts = caught + flagged\nprint(f\"alert queue: {alerts:.0f} alerts, {caught/alerts:.1%} real fraud\")\nprint(f\"per analyst day (~20 alerts/hour): {alerts/20:.0f} alerts, ~{caught/20:.0f} real\")",
          output: "100,000 transactions: 200 fraudulent, 180 caught\n99800 honest, 1996 wrongly flagged\nalert queue: 2176 alerts, 8.3% real fraud\nper analyst day (~20 alerts/hour): 109 alerts, ~9 real",
        },
      },
    ],

    programming: {
      intro:
        "Bayes' rule with the symbols removed: first the exact room arithmetic in whole people, then the same room lived through one person at a time — a seeded simulation of 10,000 individuals, each with their own condition status and their own test result. The exact answer is 0.500; the simulated run lands near it, with the honest wobble sb-01 promised the long run would carry.",
      code: "import random\nfrom fractions import Fraction\n\nrandom.seed(42)\nBASE, SENS, FPR = Fraction(1, 100), Fraction(99, 100), Fraction(1, 100)\ntrue_pos = SENS * BASE * 10_000\nfalse_pos = FPR * (1 - BASE) * 10_000\nprint(f\"exact room: {true_pos} true + {false_pos} false of {true_pos + false_pos}\"\n      f\" positives -> P(sick | positive) = {float(true_pos/(true_pos+false_pos)):.3f}\")\nsick = positives = true = 0\nfor _ in range(10_000):\n    has = random.random() < 0.01\n    flags = random.random() < (0.99 if has else 0.01)\n    sick += has\n    if flags:\n        positives += 1\n        true += has\nprint(f\"simulated room: {sick} sick, {positives} flagged, {true} true\"\n      f\" -> P(sick | positive) = {true/positives:.3f}\")\nprint(\"one seeded run lands near the exact value, with the wobble sb-01 promised\")",
      output: "exact room: 99 true + 99 false of 198 positives -> P(sick | positive) = 0.500\nsimulated room: 95 sick, 201 flagged, 95 true -> P(sick | positive) = 0.473\none seeded run lands near the exact value, with the wobble sb-01 promised",
      explanation: [
        "The exact block runs Bayes' rule by multiplying by the room size: every probability becomes a head-count, and 99 + 99 = 198 is the whole denominator, in whole people.",
        "The simulation assigns each of 10,000 people a status (1% chance) and a test result (99% or 1% depending on status), then counts the groups — the room, rebuilt one individual at a time. Its posterior, 0.473, misses the exact 0.500 the way a coin can land 47 heads in 100: wobble, not bias, and sb-09 will price it.",
        "This two-view pattern — exact formula, then simulation — is the working statistician's habit used throughout this course: the formula says what to expect, the simulation says what one run honestly delivers.",
      ],
    },

    practiceConnection: {
      title: "Every alert queue is a base-rate story",
      body: [
        "Fraud and security operations live inside this lesson's arithmetic every day. A payment-fraud model's precision — the share of its alerts that are real — is exactly the posterior this lesson computes, and it is the number teams quote when they say 'alert fatigue'. When the fraud base rate is a fraction of a percent, even an excellent model produces queues that are mostly false positives, and operations responds the way this lesson predicts: raise the threshold (fewer, better alerts) or narrow the watched population (only risky corridors, only high-value transactions) — which is raising the base rate.",
        "Medical screening policy runs the same numbers at national scale, which is why countries screen for some conditions and not others: for a rare condition in a low-risk population, a positive first result is treated as a reason to run a second, different test — not as a diagnosis. And in machine learning, the precision/recall readout on any classifier is the base-rate trap in industrial clothing: the same model can be 99% precise on one class balance and 8% precise on another, so the class balance — the base rate — is part of the model's specification, not background noise.",
      ],
      usedBy: [
        "payment-fraud alert triage and precision tuning",
        "security operations (SOC) alert-fatigue metrics",
        "newborn screening and confirmatory-test policy",
        "spam-filter precision management",
        "precision/recall reporting on imbalanced data",
      ],
    },

    exercises: [
      {
        id: "sb-04-e1",
        tier: "beginner",
        title: "The rarer the condition, the harder the fall",
        prompt:
          "The same test as Example 1 — 99% sensitivity, 1% false-positive rate — is used for a rarer condition: 0.1% of the population has it, one person in a thousand. Using a room of 100,000 people, count (a) the true positives, (b) the false positives, (c) the share of positives that are real. Then compare your answer with the 1%-prevalence room of this lesson and state the one-sentence lesson.",
        hint: "Start from the room: how many people have the condition, how many do not — then apply each rate to its own group.",
        solution: {
          approach: "Run the room count exactly as the lesson did — only the base rate changes, so watch which group grows and which stays put.",
          steps: [
            { do: "The condition's group within 100,000 people.", math: "sick = 0.1% × 100,000 = 100" },
            { do: "Catch and leak.", math: "true positives = 99% × 100 = 99;   false positives = 1% × 99,900 = 999" },
            { do: "The positive room is now ten times fuller of impostors.", math: "P(sick | positive) = 99/1,098 ≈ 0.090" },
            { do: "Set it beside the lesson's room: same test, one-tenth the prevalence.", math: "1% prevalence → 50%;   0.1% prevalence → 9%" },
          ],
          answer:
            "99 true and 999 false positives: only 9.0% of positives are real — down from 50% at 1% prevalence, with the same test. The rarer the condition, the more the positive room is filled by the healthy crowd's leak; the test never changed, the crowd did.",
        },
      },
      {
        id: "sb-04-e2",
        tier: "intermediate",
        title: "The second test is the diagnosis",
        prompt:
          "Back in the 1%-prevalence room of Example 1: a first positive moved a person from 1% to 50%. Suppose they take the SAME test again and it is positive again — assume the two results are independent given the person's true status. (a) Compute the probability they have the condition after the second positive. (b) Compute it after a third. (c) Explain in one or two sentences why confirmatory testing is standard practice in screening programmes.",
        hint: "After the first positive, the person's new base rate is 50% — apply Bayes' rule again with that as the prior.",
        solution: {
          approach: "Treat each new positive as evidence folded into the previous posterior: the prior for the next round is the posterior from the last.",
          steps: [
            { do: "After positive #1 the person sits at 50% — a new base rate.", math: "P(sick | first +) = 0.50" },
            { do: "Fold in the second positive: the numerator is the true route, the denominator adds the false route.", math: "0.99×0.5 / (0.99×0.5 + 0.01×0.5) = 0.495/0.5 = 0.99" },
            { do: "A third positive, same machinery.", math: "0.99×0.99 / (0.99×0.99 + 0.01×0.01) ≈ 0.9999" },
            { do: "Read the pattern: each repeat positive compounds the evidence — 99:1 odds, squared.", math: "50% → 99% → 99.99%" },
          ],
          answer:
            "A second positive lifts 50% to 99%; a third, to 99.99%. One positive on a rare condition is barely evidence at all; a repeat is nearly a verdict — which is why screening programmes confirm with a second (ideally different) test before diagnosing, and why a single positive on a rare condition must be reported to a patient with enormous care.",
          check: {
            code: "p = 0.99 * 0.5 / (0.99 * 0.5 + 0.01 * 0.5)\nprint(f\"after positive #1: base rate 50% -> P(sick) = {p:.3f}\")\np2 = 0.99 * p / (0.99 * p + 0.01 * (1 - p))\nprint(f\"after positive #2: P(sick | two positives) = {p2:.4f}\")\np3 = 0.99 * p2 / (0.99 * p2 + 0.01 * (1 - p2))\nprint(f\"after positive #3: {p3:.6f} — each repeat halves the noise's vote\")",
            output: "after positive #1: base rate 50% -> P(sick) = 0.990\nafter positive #2: P(sick | two positives) = 0.9999\nafter positive #3: 0.999999 — each repeat halves the noise's vote",
          },
        },
      },
      {
        id: "sb-04-e3",
        tier: "advanced",
        title: "Tuning the fraud queue",
        prompt:
          "A platform processes 100,000 transactions a day; 0.5% are fraudulent. The fraud model catches 95% of fraud and currently flags 3% of honest transactions, and the team cannot improve the catch rate. (a) What share of alerts is currently real? (b) To what would the false-positive rate have to fall for HALF the alerts to be real? (c) Write the one-sentence design lesson. (Starter below.)",
        hint: "Set the posterior equal to 0.5 and solve for the false-positive rate — base rate and catch rate stay fixed.",
        starter:
          "fraud_rate, catch = 0.005, 0.95\ntxns = 100_000\nfpr = 0.03\n# TODO: caught and wrongly-flagged counts, then the real share of alerts\n# TODO: solve catch*fraud_rate / (catch*fraud_rate + f*(1-fraud_rate)) = 0.5 for f\n# TODO: print the required fpr and how many times better than 3% it is\n",
        solution: {
          approach: "Compute the alert composition at the current false-positive rate, then set the posterior to 0.5 and solve the one-variable equation for the required rate.",
          steps: [
            { do: "Current queue composition.", math: "caught = 95% × 500 = 475;   flagged honest = 3% × 99,500 = 2,985" },
            { do: "Real share now.", math: "475/(475 + 2,985) = 475/3,460 ≈ 0.137" },
            { do: "Set the posterior to 0.5: the true route must equal the false route.", math: "0.95×0.005 = f×0.995 → f = 0.00475/0.995 ≈ 0.48%" },
            { do: "The size of the ask: a better-than-sixfold cut in false positives, just to reach coin-flip alerts.", math: "3.00% → 0.48% for 13.7% → 50%" },
          ],
          answer:
            "Today 13.7% of alerts are real; reaching even 50% needs the false-positive rate cut from 3% to about 0.48% — a 6.3× improvement — at an unchanged catch rate. Design lesson: when the base rate is tiny, precision is bought mostly by suppressing false positives or narrowing the watched population, not by chasing the last few percent of catches.",
          check: {
            code: "fraud_rate, catch = 0.005, 0.95\ntxns = 100_000\nfor fpr in (0.03, 0.0048):\n    caught_n = txns * fraud_rate * catch\n    flagged_n = txns * (1 - fraud_rate) * fpr\n    print(f\"FPR {fpr:.2%}: {caught_n:.0f} real of {caught_n + flagged_n:.0f} alerts = {caught_n/(caught_n+flagged_n):.1%}\")\nneed = (catch * fraud_rate) * (1 - 0.5) / (0.5 * (1 - fraud_rate))\nprint(f\"FPR for half the alerts to be real: {need:.4%} — a {0.03/need:.1f}x improvement\")",
            output: "FPR 3.00%: 475 real of 3460 alerts = 13.7%\nFPR 0.48%: 475 real of 953 alerts = 49.9%\nFPR for half the alerts to be real: 0.4774% — a 6.3x improvement",
          },
        },
      },
    ],

    quiz: [
      {
        id: "sb-04-q1",
        prompt:
          "A condition affects 0.1% of a population. A test is 99% sensitive with a 1% false-positive rate. A random person tests positive. The probability they have the condition is closest to:",
        options: [
          "About 99% — the test is 99% accurate",
          "About 9% — in a 100,000-person room, 99 true positives are swamped by 999 false ones",
          "About 50% — the two error rates cancel out",
          "About 0.1% — one test cannot move the probability of a rare condition",
        ],
        correctIndex: 1,
        explanation:
          "Room count: 100 sick → 99 flagged; 99,900 healthy → 999 flagged. The positive room holds 1,098 people, 99 of them real: 9%. At ten times rarer than this lesson's example, the same test's positive is more than five times less convincing — the base rate did that, not the test.",
      },
      {
        id: "sb-04-q2",
        prompt: "Which statement about the '99% accurate' label on the test is the root of the trap?",
        options: [
          "The label is a lie — tests that accurate do not exist",
          "The label reports P(+ | sick) and P(− | healthy) — shares in the sick and healthy rooms — while the patient asks for P(sick | +), a share in the positive room: reversed conditionals with different worlds",
          "The label is the precision: the share of positives that are real",
          "The label is correct but probabilities change once testing begins",
        ],
        correctIndex: 1,
        explanation:
          "The box answers the manufacturer's two questions; the patient asks the opposite-direction one, and sb-03 showed that reversing a conditional changes the answer. Bayes' rule is the crossing between the two directions — here it is the difference between a diagnosis and a coin flip.",
      },
      {
        id: "sb-04-q3",
        prompt:
          "A screening programme for a condition affecting 0.1% of people uses a 99%-sensitive test with a 1% false-positive rate. Which single change does the MOST to raise the share of positives that are real?",
        options: [
          "Improving sensitivity from 99% to 99.9% — catch nearly every case",
          "Cutting the false-positive rate from 1% to 0.5% — halve the healthy leak",
          "Screening only a higher-risk group where the condition affects 10% of people — raise the base rate",
          "Screening twice as many people each year — a bigger sample settles the true share",
        ],
        correctIndex: 2,
        explanation:
          "Numbers: sensitivity 99% → 99.9% moves the posterior from 9.0% to 9.1% (nothing — the leak dominates); halving the leak to 0.5% reaches 16.5% (better, still five-in-six false); a 10%-prevalence group reaches 92%. Volume changes how many alerts you get, not what each alert is worth. Raising the base rate beats squeezing an already-good test.",
      },
    ],

    misconceptions: [
      {
        myth: "A positive result from a 99%-accurate test means a 99% chance it is real.",
        why: "'Accurate' sounds like it answers the patient's question, and the number is printed on the box.",
        reality:
          "The label answers the manufacturer's questions — catch rate among the sick, clear rate among the healthy. The patient's answer is the posterior, and it depends mostly on how rare the condition is: 1% prevalence makes a 99%-accurate positive a coin flip.",
      },
      {
        myth: "False positives and false negatives happen about equally often.",
        why: "Both are 'the test being wrong', so they feel like two sides of one symmetric coin.",
        reality:
          "In the room they are one person versus ninety-nine: the single missed case hides among the 100 sick, while the false positives pour in from the 9,900 healthy. Which error dominates is decided by the base rate, not by the test.",
      },
      {
        myth: "Bayes' rule is medical-test arithmetic — a niche tool for clinics.",
        why: "The famous classroom examples are all medical, so the tool inherits the costume.",
        reality:
          "It is the general arithmetic of folding evidence into a base rate: fraud alerts, anomaly detection, search, diagnostics, and Part E's entire worldview. Any system that asks 'this looks guilty — but how rare is guilt?' is running this lesson.",
      },
    ],

    takeaways: [
      "P(H|E) = P(E|H)·P(H)/P(E): weigh the evidence against how rare the hypothesis already was.",
      "The room count IS the formula: 99 true + 99 false positives = a 50% posterior, no symbols needed.",
      "The rarer the hunted thing, the falser the alarms: at 0.1% prevalence, the same test's positive is worth 9%.",
      "Raise the base rate before squeezing the test — targeting a high-risk group beats 99.9% sensitivity.",
      "Confirm with a second independent positive: 50% → 99% — one positive is barely evidence, two are nearly a verdict.",
    ],
  },
  // =========================================================================
  // sb-05 — EXPECTED VALUE
  // =========================================================================
  {
    slug: "sb-05",
    title: "Expected Value",
    minutes: 30,
    summary:
      "Weight each future by its chance and add: the courier's 23-minute route, the raffle's −1.5 ticket, the insurer's quiet edge. The expected value is a long-run average per repeat — a budget line, never a promise.",
    objectives: [
      "Compute E[X] = Σ x·P(x) for any list of outcomes with their probabilities",
      "Explain why the expected value is a long-run average per repeat — and why no single play ever lands on it",
      "Price a raffle, a warranty and a contract choice with expected values, naming the assumptions behind each price",
      "Say what variance adds to the picture, and why insurance can be worth buying even at a negative expected value",
    ],
    prerequisites: ["sb-04"],

    analogy: {
      scene:
        "A delivery rider leaves the depot at 7:40 every morning and chooses between two routes to the same breakfast crowd. Through the old town: usually 20 minutes, but the rail crossing at the end is a lottery — on roughly one morning in ten a freight train sits parked across it, and the whole detour balloons to 50. The ring road never jams and never surprises: 27 minutes, every single day. Riders who switch to the ring road swear they made the right call the first time a train strands them for half an hour — and their monthly delivery-time averages quietly get worse anyway. Nobody ever rides a 23-minute route. But 23 minutes is what the old town costs, per trip, over a year.",
      bridge:
        "That 23 is the expected value: each possible future weighted by how often it happens, summed into one budget line. This lesson builds the formula behind it, uses it to price a raffle, a warranty and a server contract, and draws the one line it must never cross — the expected value is what a decision costs on average, and no single day will ever hand it to you.",
    },

    intuition: [
      "The rider's arithmetic, said plainly. Ten mornings: nine at 20 minutes, one at 50. Total: 9 × 20 + 1 × 50 = 230 minutes, which is 23 per morning. The ring road is 27 per morning, always. Over a year of 250 mornings the old town saves four minutes a trip — a thousand minutes, better than sixteen hours — and the ring road's fans are not wrong about the train mornings; they are doing accounting with their worst memory instead of their whole year. Expected value is the whole-year kind of accounting. It never describes a single trip, and it is the only honest way to describe a year of them.",
      "Formally the move is one line: multiply each outcome's value by its probability, add the results. The raffle behind this lesson's graph: 1,000 tickets sold at 2 each for a single 500 prize. One ticket either wins 498 (the prize minus the price) or loses 2, with chances 1/1,000 and 999/1,000. Expected value: 0.001 × 498 + 0.999 × (−2) = 0.498 − 1.998 = −1.5. Every ticket costs its buyer 1.5 on average — not one buyer loses exactly 1.5 (999 of them lose 2, one gains 498), yet the organizer's whole business is that average multiplied by every ticket sold. The gambler buys a draw; the house buys an income statement.",
      "That gap — between what a single play delivers and what the average promises — has a name: variance, the wobble around the expected value. Two games can share an expected value and share nothing else: a guaranteed 1,000 versus a 50-50 shot at 0 or 2,000 both average 1,000, and they are nothing alike to live through. sb-06 gives variance a formula; the point this lesson needs is smaller and larger at once: the expected value is never the whole of a decision, and it is always the first number a decision deserves.",
      "Insurance shows why the first number is not the only number — run the logic both ways. The insurer collects more in premiums than it expects to pay out in claims: positive expected value, on purpose, computed from claim frequencies exactly the way this lesson computes a raffle. The buyer knows this and buys anyway, because the premium buys the removal of a wobble they could not absorb (a house fire) at the price of a small one they can (the lost premium). Both sides are rational. The discipline is knowing the expected value before deciding to override it: pay the negative-EV premium with open eyes, never with closed ones — and never call a negative-EV lottery ticket 'insurance'.",
    ],

    terminology: [
      {
        term: "Expected value",
        symbol: "E[X]",
        plain: "the weighted average of the future: each outcome's value times its chance, all added up.",
        formal: "E[X] = Σ x·P(X = x): the probability-weighted average of a random variable's values; the long-run average per repeat.",
      },
      {
        term: "Payoff",
        plain: "the number attached to each outcome — money won or lost, minutes spent, units sold.",
        formal: "The value the random variable assigns to an outcome; in decision problems, the net result after costs.",
      },
      {
        term: "Fair game",
        plain: "a game whose expected value is zero — nobody gains on average, nobody loses on average.",
        formal: "A wager with E[X] = 0: every party's expected gain is zero, though individual outcomes still differ.",
      },
      {
        term: "House edge",
        plain: "the operator's expected profit per play — the player's expected loss, negated.",
        formal: "The negative of the player's expected value per play; e.g. −1/37 (about −2.7%) per unit on even-money bets in European roulette.",
      },
      {
        term: "Variance",
        symbol: "σ²",
        plain: "the size of the wobble around the expected value — how far a typical play lands from the average.",
        formal: "E[(X − μ)²]: the probability-weighted average squared distance from the mean; its square root σ is the standard deviation (sb-06 does the working).",
      },
    ],

    visuals: [
      {
        kind: "figure",
        spec: {
          svg: barModel([
            { value: 2000, label: "Taken in", color: "#0ea5e9", caption: "1,000 tickets × 2" },
            { value: 500, label: "Paid out", color: "#059669", caption: "one prize of 500" },
            { value: 1500, label: "House edge", color: "#d97706", caption: "1.5 per ticket" },
          ]),
          caption:
            "The raffle as a ledger. The organizer takes in 2,000 and pays out 500 whatever the draw — the winner is decided by chance, the profit is not. The 1,500 margin is exactly the −1.5 expected value per ticket times 1,000 tickets: the players' average loss, worn as the house's certain income.",
          alt: "A bar model with three bars: taken in 2,000 (1,000 tickets at 2), paid out 500 (one prize), and house edge 1,500 (1.5 per ticket).",
        },
      },
      {
        kind: "graph",
        spec: {
          xMin: 0,
          xMax: 0.01,
          yMin: -3,
          yMax: 20,
          curves: [
            { expr: "prize * x - 2", label: "EV per ticket (price 2)", color: "#059669" },
          ],
          params: [
            { name: "prize", label: "prize (currency units)", min: 100, max: 2000, step: 100, initial: 500 },
          ],
          vLines: [
            { x: 0.001, label: "this raffle: 1-in-1,000", dashed: true },
            { x: 0.004, label: "fair game at prize 500: 1-in-250" },
          ],
          caption:
            "The raffle's balance: x is the chance one ticket wins, y the expected profit per 2-unit ticket. The line crosses zero where the game becomes fair — at prize 500, a 1-in-250 chance would be needed, and the raffle sells 1-in-1,000. Slide the prize up: at exactly 2,000 this raffle becomes fair; anything less leaves the house its edge.",
        },
      },
    ],

    derivation: {
      title: "Expected value from the long-run average — the raffle played N times",
      intro:
        "E[X] = Σ x·P(x) is not a decree; it is what happens to a tally of winnings divided by the number of plays, when the tally is grouped by outcome and the run is allowed to grow long. Every move below belongs to an earlier lesson.",
      steps: [
        {
          do: "Play the raffle N times and add up every result.",
          math: "total = x₁ + x₂ + … + x_N   (each xᵢ is +498 or −2)",
        },
        {
          do: "Group the plays by how they ended: n_w wins and n_l losses.",
          math: "n_w + n_l = N,   total = n_w × 498 + n_l × (−2)",
          why: "Addition does not care about order — regrouping a sum is always legal.",
        },
        {
          do: "Divide by N to get the average per play, writing the counts as shares.",
          math: "total/N = (n_w/N) × 498 + (n_l/N) × (−2)",
        },
        {
          do: "Let the run grow — sb-01's long run turns shares into probabilities.",
          math: "n_w/N → 1/1000,   n_l/N → 999/1000",
          why: "This is the definition of probability as a long-run share, now doing commercial work.",
        },
        {
          do: "Take the limit: the average per play settles onto a number the house can bank on (sb-09 makes the settling a theorem).",
          math: "E[X] = (1/1000) × 498 + (999/1000) × (−2) = 0.498 − 1.998 = −1.5",
        },
        {
          do: "The same move on any game gives the general formula.",
          math: "E[X] = Σ x·P(x)   — every outcome's value weighted by its chance",
        },
      ],
      result:
        "E[X] = Σ x·P(x): the long-run average per repeat, computable in advance from the outcome list and its chances. The raffle's tickets each carry a −1.5 expected value — the house's certain 1,500, divided by the players.",
    },

    examples: [
      {
        title: "Example 1 — Pricing the raffle (and its ledger)",
        problem:
          "A school raffle sells 1,000 tickets at 2 currency units each; one ticket is drawn for a single 500-unit prize. Compute the expected profit of one ticket, then show the organizer's ledger that makes the same number certain.",
        steps: [
          { do: "List the outcomes with their probabilities.", math: "win: +498 with P = 1/1000;   lose: −2 with P = 999/1000" },
          { do: "Weight and add.", math: "E[X] = 0.001 × 498 + 0.999 × (−2) = 0.498 − 1.998 = −1.5" },
          { do: "The ledger view: money in, prize out.", math: "2,000 in − 500 out = 1,500 margin over 1,000 tickets" },
          { do: "Reconcile: the per-ticket margin is the players' per-ticket expected loss, negated.", math: "1,500 / 1,000 = 1.5 = −E[X]" },
        ],
        answer:
          "One ticket's expected profit is −1.5: on average each ticket quietly costs its holder a currency unit and a half, while the organizer banks 1,500 no matter which ticket wins. The randomness decides who celebrates; it never decides who profits.",
        check: {
          code: "tickets, price, prize = 1_000, 2, 500\np_win = 1 / tickets\nev = p_win * (prize - price) + (1 - p_win) * (-price)\nprint(f\"EV per ticket = (1/1000) x 498 + (999/1000) x (-2) = {ev}\")\nprint(f\"ledger: {tickets*price:,} in - {prize} out = {tickets*price - prize:,} house edge\")\nprint(f\"house edge per ticket: {(tickets*price - prize)/tickets}\")",
          output: "EV per ticket = (1/1000) x 498 + (999/1000) x (-2) = -1.5\nledger: 2,000 in - 500 out = 1,500 house edge\nhouse edge per ticket: 1.5",
          note: "The machine confirms both views agree: the −1.5 per-ticket average and the 1,500 total margin are the same number in different units.",
        },
      },
      {
        title: "Example 2 — The courier's two routes",
        problem:
          "The depot rider from the analogy: the old-town route takes 20 minutes on 9 mornings in 10, and 50 minutes when a train blocks the crossing (1 morning in 10). The ring road takes 27 minutes every morning. (a) Expected time per morning for each route. (b) Over 250 mornings, how much does the better route save? (c) What does the rider actually experience on the winning route's worst days?",
        steps: [
          { do: "Weight the old town's two futures.", math: "E[A] = 0.9 × 20 + 0.1 × 50 = 18 + 5 = 23 minutes" },
          { do: "The ring road is a one-outcome list.", math: "E[B] = 1.0 × 27 = 27 minutes" },
          { do: "Yearly total saved by the better expected value.", math: "250 × (27 − 23) = 1,000 minutes ≈ 16.7 hours" },
          { do: "The lived experience: about 25 mornings at 50 minutes — the price of the better average, paid in concentrated doses.", math: "variance, not the average, is what those mornings are" },
        ],
        answer:
          "The old town wins by four minutes a morning — about 16.7 hours a year — and on roughly 25 of those mornings the rider sits at the crossing watching ring-road traffic flow, 23 minutes behind schedule. Both facts are true of the same choice: expected value ranks the options; variance prices how the difference arrives.",
        check: {
          code: "p_clear = 0.9\nroute_a = p_clear * 20 + (1 - p_clear) * 50\nroute_b = 27\ndays = 250\nprint(f\"Route A: 0.9 x 20 + 0.1 x 50 = {route_a} min on average\")\nprint(f\"Route B: {route_b} min every morning\")\nprint(f\"per year ({days} mornings): A = {route_a*days:,.0f} min, B = {route_b*days:,} min\")\nprint(f\"A saves {days*(route_b - route_a):,.0f} min = {(route_b - route_a)*days/60:.1f} hours a year\")\nprint(f\"the price: ~{days*(1-p_clear):.0f} mornings paying 50 minutes each\")",
          output: "Route A: 0.9 x 20 + 0.1 x 50 = 23.0 min on average\nRoute B: 27 min every morning\nper year (250 mornings): A = 5,750 min, B = 6,750 min\nA saves 1,000 min = 16.7 hours a year\nthe price: ~25 mornings paying 50 minutes each",
        },
      },
    ],

    programming: {
      intro:
        "One player, 100,000 raffle tickets, one running tally: the average profit per ticket, printed at five checkpoints. The target is the exact −1.5 from Example 1 — but a single player never banks the average; they bank one draw from it. Watch the checkpoint after 100 tickets closely: an early winner rides an average of +3.0 per ticket, ahead of the house and still on a road that ends at −1.5. Seeded, so your run and mine agree to the digit.",
      code: "import random\n\nrandom.seed(11)\nTICKET, PRIZE, TICKETS = 2, 500, 1_000\nev = (PRIZE - TICKET)/TICKETS - TICKET*(1 - 1/TICKETS)\n\ntotal = 0\nmarks = (1, 100, 1_000, 10_000, 100_000)\nfor play in range(1, 100_001):\n    total += PRIZE - TICKET if random.randrange(TICKETS) == 0 else -TICKET\n    if play in marks:\n        print(f\"after {play:>6,} tickets: average {total/play:>8.3f} per ticket (target {ev})\")\nprint(f\"house take over 100,000 tickets: {-total:,}\")",
      output:
        "after      1 tickets: average   -2.000 per ticket (target -1.5)\nafter    100 tickets: average    3.000 per ticket (target -1.5)\nafter  1,000 tickets: average   -1.000 per ticket (target -1.5)\nafter 10,000 tickets: average   -1.750 per ticket (target -1.5)\nafter 100,000 tickets: average   -1.580 per ticket (target -1.5)\nhouse take over 100,000 tickets: 158,000",
      explanation: [
        "After 100 tickets the average is +3.000 per ticket: one early winner is beating the house on pure luck — precisely the streak that keeps raffles and lotteries sellable, and precisely the noise the house has no reason to fear.",
        "By 10,000 tickets the average has crossed into loss (−1.750), and at 100,000 it sits at −1.580, within 0.08 of the target: the edge is small per ticket and relentless in bulk — the organizer's whole business model in one column of numbers.",
        "The house's 158,000 take overshoots its long-run 150,000 (100,000 × 1.5) by that same settling wobble — sb-09's law of large numbers is the theorem that guarantees the convergence, four lessons from now.",
      ],
    },

    practiceConnection: {
      title: "The EV line item: pricing, betting and capacity",
      body: [
        "Expected value is the working currency of pricing decisions under uncertainty. An insurance premium is the expected payout plus loadings for expenses and profit — computed from claim frequencies exactly as Example 1 computes a raffle ticket; a warranty price is the expected repair cost plus the store's margin (exercise e2 makes you set one). Game studios and casinos publish the same arithmetic from the other side: a slot machine's RTP, 'return to player', is 1 minus the house edge, and regulators audit it — the raffle's −1.5 is the same number wearing a school-fundraiser costume.",
        "Tech decisions run on it daily: choosing a cloud contract by expected monthly cost under an uncertain request volume, deciding whether to ship an A/B test's winning variant by weighing projected revenue against the risk of a regression, and capacity planning — how many servers to reserve against demand you cannot predict. The honest pattern this lesson installs: write each option's outcome list with its chances, compute the average, and only then argue about the variance.",
      ],
      usedBy: [
        "insurance premium setting",
        "extended-warranty pricing",
        "casino and slot-machine RTP design (regulated)",
        "cloud commitment vs on-demand cost planning",
        "A/B rollout ship/hold decisions",
      ],
    },

    exercises: [
      {
        id: "sb-05-e1",
        tier: "beginner",
        title: "The coin game",
        prompt:
          "A street game: one fair coin flip. Heads pays you 10; tails costs you 5. (a) List the outcomes with their probabilities and payoffs. (b) Compute the expected value of one round. (c) If you play 100 rounds, what is your expected total — and why is 'expected total' a different kind of number from any single round's result?",
        hint: "Two outcomes, each with probability 1/2; weight each payoff by its chance, then scale for 100 rounds.",
        solution: {
          approach: "Write the two-outcome list with payoffs, weight by the chances, add — then read the 100-round question as the same average, scaled.",
          steps: [
            { do: "The honest list: heads +10, tails −5, each with probability 1/2.", math: "S = {+10 (P = 1/2),  −5 (P = 1/2)}" },
            { do: "Weight and add.", math: "E[X] = 0.5 × 10 + 0.5 × (−5) = 5 − 2.5 = +2.5" },
            { do: "One hundred rounds scale the average, not the experience.", math: "E[100 rounds] = 100 × 2.5 = +250" },
            { do: "No round pays 2.5 — every round lands on +10 or −5; the average belongs to the long run, not to a round.", math: "2.5 is nobody's payoff" },
          ],
          answer:
            "The game is worth +2.5 per round — a positive expected value, so playing is profitable on average, and 100 rounds carry an expected total of +250. But no round ever pays 2.5: the average belongs to the long run, and a short run can sit far from it (sb-09 prices how far).",
        },
      },
      {
        id: "sb-05-e2",
        tier: "intermediate",
        title: "Pricing the warranty",
        prompt:
          "An appliance sells for 300; the store knows 8% of sold units come back within a year with a failure costing the store 150 to honour. (a) What is the store's expected cost per appliance sold? (b) What warranty price gives the store an expected profit of exactly 6 per policy? (c) Name two honest reasons a real warranty price would sit above your answer.",
        hint: "Set price minus expected payout equal to the target margin and solve for the price.",
        solution: {
          approach: "Expected cost per policy first; then solve price − expected cost = target margin; then argue the gap to real-world prices.",
          steps: [
            { do: "Expected cost per appliance sold.", math: "E[cost] = 0.08 × 150 = 12" },
            { do: "Solve for the price that yields margin 6.", math: "price − 12 = 6 → price = 18" },
            { do: "Check: at 18, expected profit is 6 per policy.", math: "on 10,000 policies: 120,000 expected payouts, 60,000 expected margin" },
            { do: "Real prices sit higher for honest reasons: administration, fraud handling, logistics — and warranty buyers self-select, so their failure rate is not the population's 8%.", math: "selection shifts the base rate (sb-04's lesson, commercially)" },
          ],
          answer:
            "Expected cost is 12 per policy; a price of 18 yields the 6 margin. Real warranties cost more because the store's own costs exceed the payout, and because warranty buyers self-select — the careful and the clumsy buy at different rates, so the insurer's base rate is not the brochure's. A premium is an expected value wrapped in a selection story.",
          check: {
            code: "cost, fail_rate, target_ev = 150, 0.08, 6\nprice = target_ev + fail_rate * cost\nprint(f\"warranty price = {target_ev} + 0.08 x {cost} = {price}\")\nprint(f\"store EV per warranty sold: {price} - 0.08 x {cost} = {price - fail_rate*cost}\")\nprint(f\"on 10,000 warranties: expected payouts {10_000*fail_rate*cost:,.0f}, expected margin {10_000*target_ev:,.0f}\")",
            output:
              "warranty price = 6 + 0.08 x 150 = 18.0\nstore EV per warranty sold: 18.0 - 0.08 x 150 = 6.0\non 10,000 warranties: expected payouts 120,000, expected margin 60,000",
          },
        },
      },
      {
        id: "sb-05-e3",
        tier: "advanced",
        title: "The server contract",
        prompt:
          "A team must choose next year's contract. Option A: a flat 36,000. Option B: 24,000 plus 0.004 per request. Next year's request volume is uncertain: 1 million requests with probability 0.3, 2 million with 0.5, 3 million with 0.2. (a) Compute the expected volume and Option B's expected cost. (b) Which option has the better expected value, and by how much? (c) At what volume do the two options cost the same, and what should the team do with that number? (Starter below.)",
        hint: "Expected volume is the same weighted sum; the break-even volume solves flat = base fee + rate × volume.",
        starter:
          "flat = 36_000\nbase_fee, per_req = 24_000, 0.004\nmix = {1_000_000: 0.3, 2_000_000: 0.5, 3_000_000: 0.2}\n# TODO: expected request volume\n# TODO: expected cost of option B, and the EV gap vs A\n# TODO: break-even volume: solve flat = base_fee + per_req * v\n",
        solution: {
          approach: "Reduce the uncertain volume to one expected number, price both contracts with it, then solve the linear equation that equalizes them.",
          steps: [
            { do: "Expected volume: weight each scenario by its chance.", math: "E[V] = 0.3×1M + 0.5×2M + 0.2×3M = 1.9M requests" },
            { do: "Option B's expected cost: the fixed part plus the metered part at the expected volume.", math: "E[B] = 24,000 + 0.004 × 1,900,000 = 24,000 + 7,600 = 31,600" },
            { do: "Compare with the flat contract.", math: "A = 36,000 → B wins by 4,400 in expectation" },
            { do: "Break-even: the volume where the meter catches the flat.", math: "24,000 + 0.004v = 36,000 → v = 3,000,000" },
            { do: "Use it: the break-even sits at the very top of the scenario list — B never costs more than A in any plausible year.", math: "B's worst case, at 3M requests, equals A exactly" },
          ],
          answer:
            "Expected volume is 1.9M requests; Option B's expected cost is 31,600 against A's 36,000 — 4,400 better in expectation. The break-even is 3,000,000 requests, the top of the scenario list: within every plausible year Option B costs the same or less, which makes it the choice by average and worst case alike. When a break-even sits INSIDE the range of plausible volumes, that is the moment to argue about variance — sb-06's job.",
          check: {
            code: "flat = 36_000\nbase_fee, per_req = 24_000, 0.004\nmix = {1_000_000: 0.3, 2_000_000: 0.5, 3_000_000: 0.2}\nev_req = sum(p * n for n, p in mix.items())\nev_b = base_fee + per_req * ev_req\nprint(f\"expected requests: {ev_req:,.0f}\")\nprint(f\"Option A (flat): {flat:,}\")\nprint(f\"Option B EV: 24,000 + 0.004 x {ev_req:,.0f} = {ev_b:,.0f}\")\nprint(f\"EV gap: {flat - ev_b:,.0f} favours B\")\nprint(f\"break-even volume: {(flat - base_fee)/per_req:,.0f} requests\")",
            output:
              "expected requests: 1,900,000\nOption A (flat): 36,000\nOption B EV: 24,000 + 0.004 x 1,900,000 = 31,600\nEV gap: 4,400 favours B\nbreak-even volume: 3,000,000 requests",
          },
        },
      },
    ],

    quiz: [
      {
        id: "sb-05-q1",
        prompt:
          "A fair-die street game: a six wins you 12 (you paid 2 to play), anything else loses the 2. The expected profit per play is:",
        options: [
          "+10 — that is the prize on a winning roll, 12 minus 2",
          "0 — the game is exactly fair: (1/6) × 10 + (5/6) × (−2) = 0",
          "−2 — you lose on five faces out of six, so the loss must dominate",
          "+2 — half of the 12 prize, minus the 2 entry",
        ],
        correctIndex: 1,
        explanation:
          "Weight and add: (1/6)(+10) + (5/6)(−2) = 1.667 − 1.667 = 0. The prize was tuned to the odds — a 1-in-6 chance of +10 exactly balances a 5-in-6 chance of −2. 'You usually lose' and 'the winner nets 10' are both true, and neither is the average.",
      },
      {
        id: "sb-05-q2",
        prompt:
          "You buy exactly one raffle ticket from Example 1 (expected profit −1.5 per ticket). What is your actual profit?",
        options: [
          "−1.5 — the expected value is what happens",
          "−2 or +498 — one draw from the outcome list; almost certainly −2, and never the average",
          "0 — one ticket is too few for an expected value to apply",
          "+498 minus expenses — somebody has to win, and this time it is you",
        ],
        correctIndex: 1,
        explanation:
          "A single play lands on an outcome value: 999 tickets in 1,000 end at −2, one ends at +498. The −1.5 belongs to the long run of tickets, not to any buyer's evening — the house collects it across everyone, which is why the house needs volume and the gambler gets a draw.",
      },
      {
        id: "sb-05-q3",
        prompt:
          "Two one-year projects, same expected profit of 50,000: A is guaranteed 50,000; B is a 50-50 shot at 0 or 100,000. Which statement is honest?",
        options: [
          "They are identical — expected value is all that matters",
          "A rational firm must always pick B — the 100,000 upside beats A's ceiling",
          "Same average, different rides: a firm that could not survive a 0 year rationally prefers A — the EV is the first number, not the verdict",
          "A is better — guaranteed money always beats a gamble",
        ],
        correctIndex: 2,
        explanation:
          "The expected values are equal (0.5 × 0 + 0.5 × 100,000 = 50,000), so the tie is broken by variance and by what the firm can absorb — this lesson's insurance logic run in reverse. Calling either option the certain winner ignores the ride; computing the EV first is what lets you argue about the ride honestly.",
      },
    ],

    misconceptions: [
      {
        myth: "The expected value is the value you should expect.",
        why: "The name says so, in the most misleading way a name can.",
        reality:
          "It is the long-run average per repeat — a budget line. One play lands on an outcome value, never on the average: the courier never rides a 23-minute route, the ticket never loses exactly 1.5.",
      },
      {
        myth: "A negative-EV purchase is always a mistake.",
        why: "Expected value looks like a verdict, so negative looks like 'no'.",
        reality:
          "Insurance is a negative-EV purchase by design and can be rational: the premium removes a wobble the buyer could not absorb and substitutes one they can. The rule is to know the EV before overriding it — not to skip computing it.",
      },
      {
        myth: "Casinos profit because gamblers are bad at their games.",
        why: "Every visible win looks like skill; every visible loss looks like error.",
        reality:
          "The casino needs neither: each game carries a small published edge (European roulette: about −2.7% per unit on even-money bets), and volume plus time turn small edges into near-certainty. The gambler plays a draw; the house plays a distribution — sb-09 shows why the house's certainty is mathematical, not moral.",
      },
    ],

    takeaways: [
      "E[X] = Σ x·P(x): weight each outcome's value by its chance and add — the courier's 23 minutes, the raffle's −1.5.",
      "The expected value is a long-run average per repeat: no single play lands on it, and short runs can sit far from it.",
      "A fair game has E[X] = 0; the house edge is the operator's EV per play — the player's average loss, negated.",
      "Same expected value, different rides: variance prices the wobble; insurance is paying to remove wobble you cannot absorb.",
      "Compute the EV first, then argue about the variance — never the other way round.",
    ],
  },
  // =========================================================================
  // sb-06 — RANDOM VARIABLES AND DISCRETE DISTRIBUTIONS
  // =========================================================================
  {
    slug: "sb-06",
    title: "Random Variables and Discrete Distributions",
    minutes: 35,
    summary:
      "Attach a number to every outcome and the world becomes arithmetic: the pmf's bars, the cdf's running total, the mean and variance of a distribution — plus the two families (binomial, Poisson) that model most counted data.",
    objectives: [
      "Define a random variable as a number attached to each outcome, and read its pmf and cdf",
      "Compute a distribution's mean μ = Σx·p(x) and variance σ² = Σ(x−μ)²·p(x) — a fair die's 3.5 and 35/12",
      "Use linearity E[X+Y] = E[X]+E[Y] to price sums without listing outcomes — and state what independence is actually needed for",
      "Build binomial probabilities P(X = k) = C(n,k)·pᵏ·(1−p)ⁿ⁻ᵏ and recognize when the Poisson family fits",
    ],
    prerequisites: ["sb-05"],

    analogy: {
      scene:
        "A fairground stall keeper runs the coconut shy: three balls a throw, prizes hanging behind the shelf — nothing for a miss, a small chocolate for one coconut down, a huge teddy for clearing all three. By closing time she has stopped watching the throws at all. Where each ball lands, how it spins, which coconut wobbles — none of it reaches her till. What reaches her till is one number per throw: 0, 1, or 5. Two hundred throws a weekend, and her whole business — the takings, the stock orders, whether the stall is worth keeping — lives in the pattern of those numbers: how often 0, how often 1, how often 5.",
      bridge:
        "That collapse — a complicated world of throws squashed into a column of numbers — is a random variable, and the pattern across the numbers is its distribution. This lesson gives the pattern a full toolkit: the bar chart of chances, the running total, the balance point and the spread, and the two ready-made patterns (binomial, Poisson) that most counted data in data work already wears.",
    },

    intuition: [
      "sb-01 insisted on the complete honest list of outcomes — 36 ordered pairs for two dice — and that list is where every computation begins. But what you usually care about is a number attached to each outcome: the sum, the delivery minutes, the day's sales. Two dice: 36 pairs, but each pair carries a sum from 2 to 12, and the sums inherit unequal chances because different numbers of pairs feed them — seven stands on six pairs, twelve on one. Same world, two views: the pair list for honesty, the number list for arithmetic. That number list is a random variable, and nearly every quantity a data team forecasts — tomorrow's sign-ups, tonight's incidents, next quarter's refunds — is one.",
      "The pattern of chances across the values is the distribution's bar chart — the pmf, one bar per value, heights summing to exactly 1 because the whole long run is 100% of the long run. Read it two ways. As bars: 'what is the chance of exactly this value?' As a running total, left to right: 'what is the chance of this value or less?' — that second reading is the cdf, and it is the form production dashboards actually quote. '95% of requests under 120 milliseconds' is a cdf sentence, not a pmf sentence; percentiles, SLAs and p99s are all cumulative readings.",
      "sa-02 and sa-05 taught the mean and variance of DATA — a list of numbers with frequencies. A distribution is the same idea before the data arrives: the balance point of the pmf's bars, μ = Σx·p(x), and the spread around it, σ² = Σ(x−μ)²·p(x). A fair die: μ = 3.5 — the average nobody can roll — and σ² = 35/12, the wobble every roll delivers. This is sb-05's expected value wearing a Greek letter: the same weighted sum, now understood as a property of the game itself rather than of any session at the table.",
      "One algebra fact earns its keep everywhere: the expected value of a sum is the sum of the expected values — E[X+Y] = E[X]+E[Y], no independence required. Price two dice's sum as 3.5 + 3.5 = 7 without ever listing a pair; price a pipeline of costs by adding the stages. (Variances are stricter: they add only when the parts are independent — the mean is easier-going than the spread.) And two ready-made patterns cover most counted things. The binomial, for a fixed number of independent tries each succeeding with the same chance: visitors converting, servers failing, emails bouncing. The Poisson, for rare events arriving at a fixed average rate per interval — failures per day, typos per page, buses per hour — where nobody counts the tries that did not happen, because there is no such thing.",
    ],

    terminology: [
      {
        term: "Random variable",
        symbol: "X",
        plain: "a number attached to every outcome — the stall's till reading one number per throw.",
        formal: "A function from a sample space's outcomes to numbers; the value is uncertain until the experiment runs, but the possible values and their probabilities are fixed.",
      },
      {
        term: "Probability mass function",
        symbol: "p(x)",
        plain: "the bar chart of chances: one bar per value, heights summing to 1.",
        formal: "p(x) = P(X = x) for each possible value; nonnegative and summing to 1 over all values — the complete probability assignment of a discrete random variable.",
      },
      {
        term: "Cumulative distribution function",
        symbol: "F(x)",
        plain: "the running total: the chance of landing at or below a value.",
        formal: "F(x) = P(X ≤ x): a nondecreasing function rising from 0 to 1; percentiles are read from it.",
      },
      {
        term: "Mean of a distribution",
        symbol: "μ",
        plain: "the balance point of the bars — where the pmf would sit on a seesaw.",
        formal: "μ = Σ x·p(x): the probability-weighted average of the values; identical to sb-05's expected value E[X].",
      },
      {
        term: "Variance of a distribution",
        symbol: "σ²",
        plain: "the spread around the balance point, in squared units; σ is its square root, back in real units.",
        formal: "σ² = Σ (x−μ)²·p(x) = E[(X−μ)²]; the standard deviation σ is its square root, in the same units as X.",
      },
      {
        term: "Binomial distribution",
        symbol: "B(n, p)",
        plain: "the count-of-successes pattern: n independent tries, each succeeding with the same chance p — how many of 20 visitors click.",
        formal: "The distribution of successes in n independent trials with success probability p each: P(X = k) = C(n,k)·pᵏ·(1−p)ⁿ⁻ᵏ, with mean np and variance np(1−p).",
      },
    ],

    visuals: [
      {
        kind: "lab",
        lab: "distribution",
        title: "The named families, pmf beside cdf — meet the binomial and the Poisson",
      },
      {
        kind: "figure",
        spec: {
          svg: barModel([
            { value: 1, label: "sum = 2", caption: "1/36" },
            { value: 2, label: "sum = 3", caption: "2/36" },
            { value: 3, label: "sum = 4", caption: "3/36" },
            { value: 4, label: "sum = 5", caption: "4/36" },
            { value: 5, label: "sum = 6", caption: "5/36" },
            { value: 6, label: "sum = 7", color: "#059669", caption: "6/36" },
            { value: 5, label: "sum = 8", caption: "5/36" },
            { value: 4, label: "sum = 9", caption: "4/36" },
            { value: 3, label: "sum = 10", caption: "3/36" },
            { value: 2, label: "sum = 11", caption: "2/36" },
            { value: 1, label: "sum = 12", caption: "1/36" },
          ]),
          caption:
            "The pmf of the two-dice sum: sb-01's 36 ordered pairs collapsed into 11 numbers, each bar standing on as many pairs as its label says. The bars sum to 36/36 = 1, seven's bar is the tallest at 6/36 — and the tidy hill shape is why so many counted quantities get treated as roughly hill-shaped (sb-07 and sb-08 examine when that habit is honest).",
          alt: "A bar model of eleven bars showing the two-dice sum's pmf: heights 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1 over thirty-six, with the sum-7 bar tallest and highlighted.",
        },
      },
    ],

    derivation: {
      title: "A fair die's mean and variance, from nothing but its pmf",
      intro:
        "The die is the smallest distribution with a full story: six equally likely values. Its mean lands on a number no one can roll, and its variance on a fraction everyone meets again — 35/12 — worked here from the pmf alone, the same way any distribution's numbers are worked.",
      steps: [
        {
          do: "Write the pmf: sb-01's fair list, six values with equal shares.",
          math: "p(x) = 1/6 for x ∈ {1, 2, 3, 4, 5, 6}",
          why: "Equally likely outcomes, justified by symmetry and auditable by sb-01's long run.",
        },
        {
          do: "Compute the mean as the probability-weighted average of the values.",
          math: "μ = Σ x·p(x) = (1 + 2 + 3 + 4 + 5 + 6) × (1/6)",
        },
        {
          do: "Sum and divide.",
          math: "μ = 21/6 = 3.5",
          why: "3.5 is nobody's roll — the mean is the long-run average per roll (sb-05's EV), not a possible outcome.",
        },
        {
          do: "Variance: the average SQUARED distance from the mean, weighted by the same probabilities.",
          math: "σ² = Σ (x − 3.5)² × (1/6)",
        },
        {
          do: "Compute the six squared deviations — they arrive in symmetric pairs around 3.5.",
          math: "6.25 + 2.25 + 0.25 + 0.25 + 2.25 + 6.25 = 17.5",
          why: "Symmetry about the mean makes the pairs equal — a free check that catches arithmetic slips.",
        },
        {
          do: "Finish the weighting: divide the total by 6.",
          math: "σ² = 17.5/6 = 35/12 ≈ 2.9167",
        },
        {
          do: "Take the square root to return to the die's own units.",
          math: "σ = √(35/12) ≈ 1.7078",
        },
      ],
      result:
        "A fair die: μ = 3.5, σ² = 35/12 ≈ 2.9167, σ ≈ 1.71 — the mean nobody can roll and the spread every roll delivers, both computed from the pmf with nothing but arithmetic. The program below audits them against 100,000 rolls.",
    },

    examples: [
      {
        title: "Example 1 — Two dice's sum, priced two ways",
        problem:
          "Let X be the sum of two fair dice. (a) Build the pmf from sb-01's 36 pairs. (b) Compute the pmf's mean and variance directly from the bars. (c) Recompute both by linearity from a single die's numbers, without listing a single pair.",
        steps: [
          { do: "Collapse the pair list into sums: count the pairs behind each value.", math: "p(7) = 6/36, p(2) = p(12) = 1/36, … eleven bars in all" },
          { do: "Mean from the bars.", math: "μ = Σ x·p(x) = 2×(1/36) + … + 7×(6/36) + … + 12×(1/36) = 7" },
          { do: "Variance from the bars.", math: "σ² = Σ (x−7)²·p(x) = 35/6 ≈ 5.833" },
          { do: "Linearity route: each die contributes its own 3.5 and its own 35/12; independence lets the variances add.", math: "E[X+Y] = 3.5 + 3.5 = 7;   Var(X+Y) = 35/12 + 35/12 = 35/6 ✓" },
        ],
        answer:
          "The pmf's mean is 7 and its variance 35/6 ≈ 5.83 — and the second route reached both numbers with no pair-listing at all: means always add; variances add because the dice are independent. For a one-off game the listing is fine; for pricing a pipeline of forty cost lines, only linearity stays sane.",
        check: {
          code: "from itertools import product\n\npairs = list(product(range(1, 7), repeat=2))\nsums = [a + b for a, b in pairs]\npmf = {s: sums.count(s)/36 for s in range(2, 13)}\nmu = sum(s*p for s, p in pmf.items())\nvar = sum((s-mu)**2*p for s, p in pmf.items())\nprint(\"pmf of the sum:\", {s: f\"{p:.3f}\" for s, p in pmf.items()})\nprint(f\"mu = {mu}, var = {var:.4f} = 35/6\")\ndie_var = sum((f-3.5)**2/6 for f in range(1, 7))\nprint(f\"linearity check: 2 x E[die] = {2*3.5}, 2 x Var[die] = {2*die_var:.4f}\")",
          output:
            "pmf of the sum: {2: '0.028', 3: '0.056', 4: '0.083', 5: '0.111', 6: '0.139', 7: '0.167', 8: '0.139', 9: '0.111', 10: '0.083', 11: '0.056', 12: '0.028'}\nmu = 7.0, var = 5.8333 = 35/6\nlinearity check: 2 x E[die] = 7.0, 2 x Var[die] = 5.8333",
          note: "The enumeration and the algebra agree to four decimals: mean 7, variance 35/6 — and the machine never needed to be told the formula, only to count pairs.",
        },
      },
      {
        title: "Example 2 — Exactly three clicks (binomial)",
        problem:
          "Twenty people view an ad; each clicks independently with probability 0.15. What is the probability exactly three of them click, and what are the distribution's mean and standard deviation?",
        steps: [
          { do: "Name the pattern: a count of successes in fixed independent tries — binomial, n = 20, p = 0.15.", math: "P(X = k) = C(20,k)·0.15ᵏ·0.85²⁰⁻ᵏ" },
          { do: "Why the formula: choose WHICH three viewers click — C(20,3) = 1,140 ways — times the chance of any one such arrangement.", math: "C(20,3) × 0.15³ × 0.85¹⁷" },
          { do: "Evaluate.", math: "1,140 × 0.003375 × 0.063113 ≈ 0.243" },
          { do: "Mean and spread of the pattern.", math: "μ = np = 3 clicks;   σ = √(np(1−p)) ≈ 1.60" },
        ],
        answer:
          "About a 24.3% chance of exactly three clicks — the single most likely count, since the mean is 3 and the hill's peak sits at its mean. The binomial's mean np and spread √(np(1−p)) price the campaign before it runs: expect 3, wobble about ±1.6.",
        check: {
          code: "from math import comb\n\nn, p, k = 20, 0.15, 3\npmf_k = comb(n, k) * p**k * (1-p)**(n-k)\nprint(f\"P(exactly {k} clicks) = C(20,3) x 0.15^3 x 0.85^17\")\nprint(f\"             = {comb(n,k)} x {p**k:.6f} x {(1-p)**(n-k):.6f} = {pmf_k:.4f}\")\nprint(f\"mean = n x p = {n*p} clicks; sd = sqrt(n p (1-p)) = {(n*p*(1-p))**0.5:.3f}\")",
          output:
            "P(exactly 3 clicks) = C(20,3) x 0.15^3 x 0.85^17\n             = 1140 x 0.003375 x 0.063113 = 0.2428\nmean = n x p = 3.0 clicks; sd = sqrt(n p (1-p)) = 1.597",
          note: "The three factors of the formula are printed separately so the 'choose, then chance' structure stays visible: 1,140 ways to pick which three viewers click, times the probability of any one such arrangement.",
        },
      },
    ],

    programming: {
      intro:
        "The die's pmf, mean and variance computed from the definition, then audited two ways: 100,000 seeded rolls — the long run, sa-05's variance formula applied to data — and linearity for the two-dice sum. Three views of one distribution: definition, experiment, algebra, agreeing to the digit.",
      code: "import random\n\nrandom.seed(5)\npmf = {face: 1/6 for face in range(1, 7)}\nmu = sum(x*p for x, p in pmf.items())\nvar = sum((x-mu)**2*p for x, p in pmf.items())\nprint(f\"theory:  mu = {mu}   sigma^2 = {var:.4f} = 35/12   sigma = {var**0.5:.4f}\")\n\nrolls = [random.randint(1, 6) for _ in range(100_000)]\nmean = sum(rolls)/len(rolls)\nvar_e = sum((r-mean)**2 for r in rolls)/len(rolls)\nprint(f\"100,000 rolls: mean = {mean:.4f}   var = {var_e:.4f}   sd = {var_e**0.5:.4f}\")\nprint(f\"linearity: E[sum of 2 dice] = 2 x 3.5 = {2*mu}, Var = 2 x 35/12 = {2*var:.4f}\")",
      output:
        "theory:  mu = 3.5   sigma^2 = 2.9167 = 35/12   sigma = 1.7078\n100,000 rolls: mean = 3.5003   var = 2.9079   sd = 1.7053\nlinearity: E[sum of 2 dice] = 2 x 3.5 = 7.0, Var = 2 x 35/12 = 5.8333",
      explanation: [
        "The theory block is the derivation's arithmetic — μ = 3.5, σ² = 35/12 ≈ 2.9167 — with no rounding until the final print.",
        "The 100,000-roll audit lands at mean 3.5003 and variance 2.9079: within 0.001 and 0.009 of theory. That gap is sampling wobble, not error — sb-09 will show it shrinking like 1/√n.",
        "The linearity line prices the two-dice sum (mean 7, variance 35/6) without generating a roll or listing a pair: for means, the parts are enough; independence was needed only for the variance half.",
      ],
    },

    practiceConnection: {
      title: "Distributions are the vocabulary of every service dashboard",
      body: [
        "Latency dashboards, error budgets, incident counts: production data work speaks in these patterns. 'p99 latency' is a cdf reading — the value the running total reaches at 99% — and every SLA written as 'X% of requests under Y ms' is this lesson's cumulative view put in a contract. Error budgets count failures per window (binomial when requests are independent with a common failure chance), and A/B platforms model the click count per arm as binomial — Part D leans on exactly that when it computes standard errors for proportions.",
        "The Poisson is the default model for rare events per interval: pages per on-call night, build failures per day, typos per documentation page. Its whole content is the average rate λ — one number buys the entire pattern — which is why incident-count summaries and capacity models reach for it first. And linearity is the quiet workhorse of cost modelling: the expected cost of a pipeline is the sum of the stages' expected costs, no independence needed, which is why finance teams can price systems bottom-up without modelling every correlation.",
      ],
      usedBy: [
        "p95/p99 latency and SLA reporting (CDFs)",
        "error-budget sizing in SRE (binomial counts)",
        "click and conversion count modelling in A/B platforms (binomial)",
        "incident and failure-rate dashboards (Poisson)",
        "bottom-up cost forecasting (linearity of expectation)",
      ],
    },

    exercises: [
      {
        id: "sb-06-e1",
        tier: "beginner",
        title: "The stall's numbers",
        prompt:
          "A fairground stall pays 0 on 60% of throws, 1 on 30%, and 5 on 10%. (a) Verify these chances form a legal pmf. (b) Compute the mean payout per throw. (c) The stall charges 1 per throw to play. What is the expected profit per throw, and should a player who plays for the long run keep playing?",
        hint: "A legal pmf's bars sum to 1; the mean weights each payout by its chance; the profit subtracts the price from that mean.",
        solution: {
          approach: "Check the bars total 1, weight the payouts by their chances for the mean, then subtract the price to judge the long-run deal.",
          steps: [
            { do: "Check the total.", math: "0.6 + 0.3 + 0.1 = 1 ✓" },
            { do: "Weight and add for the mean payout.", math: "μ = 0×0.6 + 1×0.3 + 5×0.1 = 0.3 + 0.5 = 0.8" },
            { do: "Subtract the price for the expected profit.", math: "E[profit] = 0.8 − 1 = −0.2 per throw" },
            { do: "Verdict for a long-run player: a fifth of a unit lost per throw.", math: "100 throws → expected −20" },
          ],
          answer:
            "The pmf is legal (it sums to 1), the mean payout is 0.8 per throw, and at a price of 1 each throw carries an expected profit of −0.2 — a long-run player loses 20 per 100 throws. The stall keeps the raffle's secret: the edge lives in the average, the excitement in the variance.",
        },
      },
      {
        id: "sb-06-e2",
        tier: "intermediate",
        title: "Three flips, one formula",
        prompt:
          "Flip a fair coin three times; let X be the number of heads. (a) List the 8 equally likely outcomes and build the pmf of X by counting. (b) Compute the mean and variance of X from the pmf. (c) Check that the binomial shortcuts np and np(1−p) reproduce both numbers, and say in one sentence what n and p are here.",
        hint: "Enumerate the honest list (sb-01), count heads per outcome, then compare the pmf's own moments with the binomial's shortcuts.",
        solution: {
          approach: "Enumerate the eight outcomes, count heads into bars, compute the mean and variance from the bars, then check the binomial shortcuts.",
          steps: [
            { do: "The 8 equally likely outcomes, each with its head count.", math: "HHH(3), HHT(2), HTH(2), THH(2), HTT(1), THT(1), TTH(1), TTT(0)" },
            { do: "Count into bars.", math: "p(0) = 1/8, p(1) = 3/8, p(2) = 3/8, p(3) = 1/8" },
            { do: "Mean and variance from the bars.", math: "μ = (0 + 3 + 6 + 3)/8 = 1.5;   σ² = (2.25 + 0.75 + 0.75 + 2.25)/8 = 0.75" },
            { do: "The binomial shortcuts with n = 3 tries, p = 0.5 per try.", math: "np = 1.5 ✓;   np(1−p) = 0.75 ✓" },
          ],
          answer:
            "The pmf is 1/8, 3/8, 3/8, 1/8 with mean 1.5 and variance 0.75 — and the binomial shortcuts with n = 3, p = 0.5 reproduce both exactly, because the count of heads in fixed fair independent flips is precisely what the binomial family names.",
          check: {
            code: "from itertools import product\n\noutcomes = list(product(\"HT\", repeat=3))\nheads = [o.count(\"H\") for o in outcomes]\npmf = {k: heads.count(k)/8 for k in range(4)}\nmu = sum(k*p for k, p in pmf.items())\nvar = sum((k-mu)**2*p for k, p in pmf.items())\nprint(\"pmf:\", {k: f\"{int(p*8)}/8\" for k, p in pmf.items()})\nprint(f\"mu = {mu} = n x p, var = {var} = n x p x (1-p)\")",
            output: "pmf: {0: '1/8', 1: '3/8', 2: '3/8', 3: '1/8'}\nmu = 1.5 = n x p, var = 0.75 = n x p x (1-p)",
          },
        },
      },
      {
        id: "sb-06-e3",
        tier: "advanced",
        title: "Forty servers, one quiet month?",
        prompt:
          "A data centre has 40 identical servers; each fails independently within a month with probability 0.02. Let X be the number of servers that fail in a month. (a) Compute P(X = 0), a fully quiet month. (b) Compute P(X ≥ 1). (c) Compute the expected number of failures. (d) Approximate P(X = 0) with a Poisson whose λ is that expectation, and say whether the approximation is good enough to trust in a capacity-planning conversation. (Starter below.)",
        hint: "No failures means all 40 behave: 0.98 to the 40th power. The Poisson puts P(0) at e^(−λ).",
        starter:
          "from math import comb, exp\n\nn, q = 40, 0.02\n# TODO: exact P(no failures) and P(at least one)\n# TODO: expected failures n*q, then the Poisson approximation exp(-lam)\n",
        solution: {
          approach: "Exact binomial for the two probabilities, the mean by the shortcut, then the Poisson approximation with λ = np compared against the exact value.",
          steps: [
            { do: "No failures means all 40 servers behave: 0.98 forty times.", math: "P(X = 0) = 0.98⁴⁰ ≈ 0.4457" },
            { do: "At least one is the complement (sb-02's trick).", math: "P(X ≥ 1) = 1 − 0.4457 ≈ 0.5543" },
            { do: "Expected failures by the binomial mean.", math: "E[X] = nq = 40 × 0.02 = 0.8" },
            { do: "Poisson with λ = 0.8 puts the quiet month at e^(−0.8) ≈ 0.4493 — against the exact 0.4457, a gap under half a point.", math: "0.4493 vs 0.4457" },
          ],
          answer:
            "A fully quiet month has probability about 44.6% — barely better than a coin flip — and at least one failure about 55.4%, with an expected 0.8 failures. The Poisson approximation (λ = 0.8) puts the quiet month at 44.9%, within half a point of the exact binomial: good enough for planning conversations, and the standard move whenever the try-count is large and the failure chance small.",
          check: {
            code: "from math import comb, exp\n\nn, q = 40, 0.02\np0 = (1-q)**n\nprint(f\"P(no failures) = 0.98^40 = {p0:.4f}\")\nprint(f\"P(at least one) = 1 - {p0:.4f} = {1-p0:.4f}\")\nprint(f\"expected failures = n x q = {n*q}\")\nlam = n*q\nprint(f\"Poisson approximation, lambda = {lam}: P(0) = e^-0.8 = {exp(-lam):.4f}\")",
            output:
              "P(no failures) = 0.98^40 = 0.4457\nP(at least one) = 1 - 0.4457 = 0.5543\nexpected failures = n x q = 0.8\nPoisson approximation, lambda = 0.8: P(0) = e^-0.8 = 0.4493",
          },
        },
      },
    ],

    quiz: [
      {
        id: "sb-06-q1",
        prompt:
          "A random variable takes value 1 with probability 0.2, value 2 with probability 0.3, and value 3 with probability 0.5. What is P(X ≤ 2)?",
        options: [
          "0.3 — the chance of landing exactly on 2",
          "0.5 — the accumulated chance of 1 or 2: the cdf's running total",
          "1.0 — every possible value is at most 3",
          "0.2 × 0.3 = 0.06 — the chance of getting both 1 and 2",
        ],
        correctIndex: 1,
        explanation:
          "P(X ≤ 2) accumulates every bar at or left of 2: 0.2 + 0.3 = 0.5. That running-total reading is the cdf — the form SLA dashboards quote, as in '99% of requests under 200 ms', which is P(latency ≤ 200) = 0.99.",
      },
      {
        id: "sb-06-q2",
        prompt:
          "The expected sum of two fair dice can be computed as 3.5 + 3.5 = 7, without listing any of the 36 pairs. What makes that legal?",
        options: [
          "The dice are independent, and means only add for independent parts",
          "Linearity of expectation: E[X+Y] = E[X]+E[Y] holds for ANY parts, independent or tangled — independence is needed one step later, for variances to add",
          "A fair coincidence — the shortcut happens to fail for loaded dice",
          "7 is the most likely sum, so no averaging is involved",
        ],
        correctIndex: 1,
        explanation:
          "Means always add — that is linearity of expectation, and it is why pipeline costs price out bottom-up. Spread is the stricter customer: Var(X+Y) = Var(X)+Var(Y) needs independence — the mean is easier-going than the spread, and the two rules are worth keeping apart.",
      },
      {
        id: "sb-06-q3",
        prompt:
          "A site gets 200 visitors; each converts independently with probability 3%. The expected number of conversions is:",
        options: [
          "3% — the conversion rate is the expectation",
          "6 — the binomial mean is n×p: 200 × 0.03",
          "200 — every visitor might convert",
          "0.03 × 0.97 × 200 ≈ 5.8 — that is the variance-style formula",
        ],
        correctIndex: 1,
        explanation:
          "A count of successes in fixed independent tries is binomial: mean np = 200 × 0.03 = 6, with the day's wobble priced by its spread √(np(1−p)) ≈ 2.4. The 3% is a probability, not a count — multiply it by the try-count to get the expected number.",
      },
    ],

    misconceptions: [
      {
        myth: "The mean of a distribution is its most likely value.",
        why: "'Average' and 'typical' blur together in everyday talk.",
        reality:
          "They are different summaries: a fair die's mean is 3.5 — not even a possible value, let alone the most likely. The most-likely value (the tallest bar) is the mode, and for skewed distributions the two sit far apart.",
      },
      {
        myth: "E[X+Y] = E[X] + E[Y] only works when X and Y are independent.",
        why: "The formula is usually demonstrated on coins and dice, where everything is independent by construction.",
        reality:
          "Linearity of the mean is unconditional — it holds for any two random variables, tangled or free. Independence is required one step later, for variances to add; conflating the two rules is the classic exam slip.",
      },
      {
        myth: "The binomial family needs 50/50 chances.",
        why: "'Bi-' reads as 'two', and the coin example anchors the fair-coin picture.",
        reality:
          "The two in 'binomial' is the success/failure split of each try, not a fair coin: p can be 0.03 or 0.15 or 0.8. Twenty ad views at a 15% click rate are exactly as binomial as twenty fair coin flips.",
      },
      {
        myth: "A pmf bar's height is the probability of landing NEAR that value.",
        why: "Histograms (sa-07) put probability over ranges, and the two pictures blur.",
        reality:
          "A discrete pmf gives the probability of the exact value — the bar IS the probability. Probability-as-area arrives with continuous variables in sb-07, and mixing the two readings early is exactly how sb-07's surprises happen.",
      },
    ],

    takeaways: [
      "A random variable attaches one number to every outcome — the till that collapses a rich world into arithmetic.",
      "The pmf gives each exact value its chance and sums to 1; the cdf accumulates left to right — p99s and SLAs are cdf sentences.",
      "μ = Σx·p(x), σ² = Σ(x−μ)²·p(x): a fair die has μ = 3.5, σ² = 35/12 ≈ 2.92 — the balance point and spread of the bars.",
      "Means add always (E[X+Y] = E[X]+E[Y]); variances add when the parts are independent.",
      "Binomial: n tries, chance p each — mean np, P(X = k) = C(n,k)·pᵏ·(1−p)ⁿ⁻ᵏ. Poisson: rare events per interval, one rate λ buys the whole pattern.",
    ],
  },
];
