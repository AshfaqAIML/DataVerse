/**
 * PART C — SAMPLING AND ESTIMATION, fragment 2 (the finisher, chunk SC-C2h):
 * lessons sc-07, sc-08 + the part assessment + workshop.
 *
 * sc-07 cashes the cheques Part C has been writing since sc-01: the share of
 * yeses is an average of ones and zeros, so the whole sampling machine
 * transfers — SE = √(p̂(1−p̂)/n), the interval p̂ ± z*·SE, the decode of every
 * '50% ± 3 points' ever published, and the planning arithmetic that produces
 * the famous 1,068 interviews (worst case p̂ = 0.5, always rounded up). sc-08
 * handles the statistics no formula reaches — medians, ratios, trimmed means —
 * by resampling the sample with replacement: the bootstrap, Part C's opening
 * spoonful-and-pot metaphor returned as a working machine, plus the part's
 * closing checklist (frame → design → SE → interval → honest sentence).
 *
 * The assessment covers sc-04 (SE arithmetic), sc-05 (the coverage reading),
 * sc-06 (t vs z), sc-07 (the 1,067 arithmetic), sc-08 (what the bootstrap
 * does) and the sc-01/sc-02 frame-and-bias spine. The workshop — The
 * Margin-of-Error Machine — builds a 10,000-delivery population, runs 500
 * honest t-interval studies at n = 100, counts the catches, and prints the
 * 1,068/2,401/9,604 planning table.
 *
 * Every Python output below is the real stdout of the snippet, produced by
 * running it on CPython (chunk-protocol amendment to the master brief).
 */
import type { StatAssessment, StatLesson, StatWorkshop } from "@/lib/statscourse/types";
import { flowDiagram } from "@/lib/mathcourse/svgfig";

export const fragC2: StatLesson[] = [
    // =========================================================================
    // sc-07 — CONFIDENCE INTERVALS FOR PROPORTIONS
    // =========================================================================
    {
      slug: "sc-07",
      title: "Confidence Intervals for Proportions",
      minutes: 35,
      summary:
        "Counts are averages in disguise: the share of yeses gets the same machine as any mean — its own standard error, its own interval, and the planning arithmetic behind every '±3 points' ever quoted, including the famous 1,068 interviews that let a thousand strangers call an election.",
      objectives: [
        "Compute the standard error of a sample proportion, SE = √(p̂(1−p̂)/n), and build the interval p̂ ± z*·SE",
        "Decode a published poll: rebuild '48% ± 3.1 points' from p̂ and n alone — and read it the way sc-05 taught",
        "Plan a study size with n = (z*/m)²·p̂(1−p̂), round up, and explain why p̂ = 0.5 is the planning worst case",
        "Say why population size never enters the formula — the same 1,068 for a mayoral race or a national one",
        "Spot when the recipe's license expires — rare counts, np̂ < 10 — and name the honest repairs",
      ],
      prerequisites: ["sc-06"],

      analogy: {
        scene:
          "Night shift at a parcel-returns warehouse. A hundred thousand parcels sit on the shelves, and nobody will ever open them all. The inspector's method is a handcart: two hundred parcels pulled from random aisles, opened one by one, each stamped damaged or fine. Her current cart holds eleven damaged out of two hundred. Tomorrow's cart will hold nine, or fourteen — never quite the same, because the carts are honest and the shelves are thoroughly mixed. After years of carts she knows her own rhythm: at two hundred parcels the damaged share swings about three in a hundred either way, and any cart stranger than that earns a second look. The shelves hold a hundred thousand; the carts hold two hundred; and the swing of the carts has never once asked how big the warehouse was.",
        bridge:
          "Each parcel answers a yes-or-no question — damaged or not — and the share of yeses in an honest handful is the sample proportion. This lesson gives that share its own wobble formula, its own interval, and the planning arithmetic behind every '50% ± 3 points' you have ever heard — including why pollsters keep quoting the strange, precise-sounding number 1,068.",
      },

      intuition: [
        "Every question on a ballot, every conversion, every defective unit, every spam flag has the same shape: yes or no, one or zero. And that makes shares the simplest quantity in statistics — a share is just the average of ones and zeros. Four hundred installs of which 84 came from the referral program is an average of 0.21 ones. This is not a party trick; it is a licence. sc-03 taught what averages do under repeated sampling, sc-04 gave their wobble a formula, sc-05 fenced them. All of it now applies to shares automatically, because a share IS an average. The one new fact to supply is how spread out a pot of ones and zeros is — and the answer needs no data at all, because the split itself fixes it. A 50/50 pot is the most scattered possible: every single draw lands a full half away from the average. A 99/1 pot barely scatters: almost every draw is a zero, hugging the average of 0.01. The more lopsided the pot, the steadier its shares.",
        "Feed that one fact through sc-04's engine and you hold the pollster's bread and butter: the wobble of a share is √(p̂(1−p̂)/n) — the sample's split times its own complement, over the sample size, under the root. Try the classic race: 48% of 1,000 voters. The wobble is √(0.48 × 0.52/1000) = 0.0158, and 1.96 wobbles either side of the landing is ±3.1 points, the interval 44.9% to 51.1%. That is the entire arithmetic inside every '48% ± 3.1' you have ever read on a news site — no secret weights, no hidden tables, just the split, the count and the root. And notice what the formula does NOT contain: the size of the population. A thousand voters price a mayoral race and a national one identically, because (as sc-01 promised and sc-04 derived) the wobble rides the spoon, not the pot.",
        "Now run the machine backwards. Before the poll exists, promise the margin: 'we want ±3 points at 95% confidence.' A margin is a fence times a wobble, so set m = 1.96·√(p̂(1−p̂)/n) and solve for n — the derivation below walks every step — and the answer is n = (z*/m)²·p̂(1−p̂). One unknown remains: the split, before you have measured it. The honest move is to plan at the worst case: p̂(1−p̂) is largest when the pot is most divided, p̂ = 0.5, where the product is exactly 0.25 — plan there, and no true share can demand more interviews than you bought. Plug in m = 0.03, z* = 1.96: n = (1.96/0.03)² × 0.25 = 1,067.1, which rounds UP to 1,068, because a fraction of an interview short of the promise is a promise unmet. That is the entire origin of the industry's magic number: about a thousand strangers, whatever the country's population.",
        "Two honest limits close the lesson. First, rare events. When the yeses are scarce — 2 takeovers in 100 audited accounts — the machinery is standing on sand: the sampling shape is nowhere near a bell yet, the interval can wander below zero (a negative share is nonsense), and the license statisticians actually check is expected counts — roughly ten expected yeses and ten expected noes (np̂ ≥ 10 and n(1−p̂) ≥ 10). The repairs are unglamorous: collect more data, or use a method built for rare counts — never quietly clip the fence to zero and move on. Second, remember what a margin of error never prices: it fences random wobble inside the frame, only. Nonresponse, coverage gaps and leading questions — sc-02's warm walls — ride along untaxed, which is exactly how a poll can be precisely wrong with an honest ±3 stamped on it.",
      ],

      terminology: [
        {
          term: "Sample proportion",
          symbol: "p̂",
          plain: "The share of yeses in your handful — damaged parcels, conversions, votes.",
          formal: "p̂ = x/n: the count x of successes in a simple random sample of size n; the natural estimator of the population proportion p and — being the mean of n ones and zeros — subject to everything sc-03 through sc-05 established about averages.",
        },
        {
          term: "Standard error of a proportion",
          symbol: "SE = √(p̂(1−p̂)/n)",
          plain: "The wobble of a share: how far a fresh handful's share typically lands from the last one's.",
          formal: "The standard deviation of p̂'s sampling distribution under simple random sampling; obtained by feeding sc-04's SE = σ/√n a 0/1 variable, whose variance is p(1−p).",
        },
        {
          term: "One-proportion z interval",
          symbol: "p̂ ± z*·SE",
          plain: "The share, plus or minus the fence — the pollster's '50% ± 3 points'.",
          formal: "The interval p̂ ± z*·√(p̂(1−p̂)/n): for large enough n the procedure catches p in the stated share of its uses, by the CLT applied to the 0/1 average.",
        },
        {
          term: "Worst-case planning value",
          symbol: "p̂ = 0.5",
          plain: "The most divided pot: plan here and no outcome can out-wobble your promise.",
          formal: "The value maximizing p̂(1−p̂) — hence the required n — used for sample-size planning when no prior estimate exists; at p̂ = 0.5 the product is exactly 0.25.",
        },
        {
          term: "Success/failure condition",
          symbol: "np̂ ≥ 10, n(1−p̂) ≥ 10",
          plain: "The recipe's license: enough expected yeses and noes that the bell has earned its keep.",
          formal: "The working rule that the normal approximation for p̂ is trustworthy only when the expected counts of successes and failures both reach about ten; rarer settings need larger samples or dedicated methods — never a clipped interval.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "confidence",
          title: "Many polls, one truth: draw poll after poll and count the intervals that fence the true share",
        },
        {
          kind: "figure",
          spec: {
            svg: flowDiagram([
              "The promise: ±3 points at 95%",
              "m = 0.03, z* = 1.96, worst case p̂ = 0.5",
              "n = (1.96/0.03)² × 0.25 = 1,067.1",
              "Round UP — never underpower: n = 1,068",
              "N never enters: town or nation, same 1,068",
            ]),
            caption:
              "The 1,067-stranger story in five boxes: promise the margin, plan at the most divided split, solve for the count, round up, and notice what the arithmetic never asked for — the size of the population. 1,068 honest strangers fence a mayoral race or a national one to ±3 points.",
            alt: "A vertical flow diagram of five steps deriving the pollster's magic sample size: promise plus-or-minus three points at 95 percent, use margin 0.03, critical value 1.96 and worst-case share 0.5, compute n equals 1067.1, round up to 1068, and note that population size never enters.",
          },
        },
      ],

      derivation: {
        title: "From m = z*·SE to n = 1,068: the planning arithmetic, every step shown",
        intro:
          "The 1,067-stranger story is one algebra run backwards: start from the fence a poll must promise, solve for the sample size that pays for it, and read off the two facts the formula quietly contains — the worst case, and the population's absence.",
        steps: [
          {
            do: "Specialize sc-04's engine to a pot of ones and zeros: a single draw's variance is p(1−p), so the share's wobble is that over n, under the root.",
            math: "SE(p̂) = √(p(1−p)/n)",
            why: "A 0/1 variable's squared deviations average p(1−p): zero for a unanimous pot, maximal (0.25) for a 50/50 one — the split itself fixes the spread, no data needed.",
          },
          {
            do: "Write the promise as a fence: the margin is the critical value times that wobble.",
            math: "m = z*·√(p̂(1−p̂)/n)",
            why: "sc-05's margin of error with the proportion's SE in place of the mean's — same machine, new fuel.",
          },
          {
            do: "Square both sides — every factor is positive, so nothing changes sign, and the square root dies.",
            math: "m² = z*²·p̂(1−p̂)/n",
            why: "Squaring is reversible here precisely because all quantities are positive; it removes the root that would otherwise block the algebra.",
          },
          {
            do: "Solve for the sample size.",
            math: "n = z*²·p̂(1−p̂)/m² = (z*/m)²·p̂(1−p̂)",
          },
          {
            do: "Plan at the worst case: no prior guess, so take the split that makes n largest — p̂ = 0.5, where p̂(1−p̂) = 0.25 exactly.",
            math: "n = (1.96/0.03)² × 0.25 = 4,268.4 × 0.25 = 1,067.1",
            why: "p̂(1−p̂) is a downward-opening curve in p̂, peaking at 0.5 — planning there means no true share can demand more interviews than you bought.",
          },
          {
            do: "Round up — always.",
            math: "n = 1,068",
            why: "At n = 1,067 the delivered margin is 3.0002 points — a hair over the promise; at 1,068 it is 2.9988. Rounding down underpowers by a fraction; sc-04's bottling exercise already made this a rule.",
          },
          {
            do: "Read what the formula never mentions: the population's size.",
            math: "n = (z*/m)²·p̂(1−p̂) — no N anywhere: 1,068 for a town of 30,000 or a nation of 300 million",
          },
        ],
        result:
          "n = (z*/m)²·p̂(1−p̂): ±3 points at 95%, planned at the worst case, costs 1,068 interviews — 'about a thousand strangers', sc-01's promise now derived. Halving the margin quadruples the bill (2,401 at ±2, 9,604 at ±1, 106,712 for one more decimal digit), and the population's size never appears on the invoice.",
      },

      examples: [
        {
          title: "Example 1 — Decode the poll",
          problem:
            "A news poll of 1,000 likely voters reports: 'Candidate A 48%, margin of error ±3.1 points.' Rebuild every number from p̂ and n alone, then state the honest reading of the interval.",
          steps: [
            { do: "Compute the share's wobble: split times complement over n, under the root.", math: "SE = √(0.48 × 0.52/1000) = √0.0002496 = 0.0158" },
            { do: "Stretch the 95% fence: 1.96 wobbles each way.", math: "m = 1.96 × 0.0158 = 0.0310 → ±3.1 points" },
            { do: "Build the band and read it as sc-05 taught: the procedure catches the true share in 95% of its uses.", math: "48% ± 3.1 → (44.9%, 51.1%)" },
          ],
          answer:
            "'Candidate A 48%, 95% interval 44.9% to 51.1%' — every digit of the published line recovered from the split and the count. The honest reading: about 19 of 20 polls built this way fence the true share, and whether this one did is a settled fact the poll never learns. With the interval straddling 50%, the race itself is a statistical tie — exactly the sentence the margin exists to make possible.",
          check: {
            code: "from math import sqrt\n\np_hat, n, z = 0.48, 1000, 1.96\nse = sqrt(p_hat * (1 - p_hat) / n)\nm = z * se\nprint(f\"SE = sqrt(0.48 x 0.52 / 1000) = {se:.5f}\")\nprint(f\"margin = 1.96 x SE = {m:.5f}  ->  +/- {m:.1%}\")\nprint(f\"interval: {p_hat - m:.1%} to {p_hat + m:.1%}\")",
            output: "SE = sqrt(0.48 x 0.52 / 1000) = 0.01580\nmargin = 1.96 x SE = 0.03097  ->  +/- 3.1%\ninterval: 44.9% to 51.1%",
            note: "The published ±3.1 is literally 1.96·√(0.48×0.52/1000) — no hidden weights, no population size, nothing but split, count and root.",
          },
        },
        {
          title: "Example 2 — When the yeses are rare",
          problem:
            "A security team audits 100 random password resets and finds 2 account takeovers (p̂ = 2%). Build the 95% interval, diagnose anything strange about it, and repair honestly.",
          steps: [
            { do: "Naive arithmetic first: the wobble and the fence.", math: "SE = √(0.02 × 0.98/100) = 0.0140 → m = 1.96 × 0.0140 = 0.0274" },
            { do: "The band: (−0.7%, 4.7%) — the lower fence sits below zero, a share no population can hold.", math: "0.02 ± 0.0274 = (−0.0074, 0.0474)" },
            { do: "Diagnose with the license check: expected yeses = 100 × 0.02 = 2, far under the ~10 the recipe needs.", math: "np̂ = 2 < 10: recipe not licensed" },
            { do: "Repair with the plus-four adjustment — add two successes and two failures to the count before building the band.", math: "p̃ = (2+2)/(100+4) = 3.846% → interval (0.15%, 7.54%)" },
          ],
          answer:
            "The naive interval (−0.7%, 4.7%) confesses its own breakdown: expected successes are 2, not the ~10 the recipe requires, and a negative share is nonsense. The plus-four repair — centre the interval at (x+2)/(n+4) = 3.85% with n+4 = 104 — yields (0.15%, 7.54%): both fences inside the possible, and honest about how little 100 quiet audits know about rare events. The deeper repair is simply more data: rare events are priced by counts, not by the recipe.",
          check: {
            code: "from math import sqrt\n\nx, n = 2, 100\np_hat = x / n\nse = sqrt(p_hat * (1 - p_hat) / n)\nprint(f\"naive interval: {p_hat - 1.96*se:.3%} to {p_hat + 1.96*se:.3%}\")\nprint(f\"license check: expected successes = n x p_hat = {n*p_hat:.0f}, expected failures = {n*(1-p_hat):.0f}  (want both >= 10)\")\np_tilde = (x + 2) / (n + 4)\nse_t = sqrt(p_tilde * (1 - p_tilde) / (n + 4))\nprint(f\"plus-four interval: {p_tilde - 1.96*se_t:.2%} to {p_tilde + 1.96*se_t:.2%}  (center = (2+2)/(100+4) = {p_tilde:.3%})\")",
            output:
              "naive interval: -0.744% to 4.744%\nlicense check: expected successes = n x p_hat = 2, expected failures = 98  (want both >= 10)\nplus-four interval: 0.15% to 7.54%  (center = (2+2)/(100+4) = 3.846%)",
            note: "Plus-four in one sentence: nudge the centre toward 0.5 by adding two yeses and two noes — a century-old repair for rare-count intervals that stays inside [0, 1] by construction.",
          },
        },
      ],

      programming: {
        intro:
          "The margin-of-error machine, run in both directions. Forward: decode three polls from their split and count alone — a close race, a landslide, and the same race at quadruple the size (watch the margin fall by half). Backward: print the planning table behind the industry's magic numbers. Nothing to seed — this machine is pure arithmetic and has no randomness at all.",
        code: "from math import ceil, sqrt\n\nZ = 1.96\n\ndef decode(p_hat, n):\n    se = sqrt(p_hat * (1 - p_hat) / n)\n    m = Z * se\n    print(f\"poll of {n:>4}: p_hat = {p_hat:.0%}   SE = {se:.4f}   margin +/- {m:.1%}   interval {p_hat-m:.1%} to {p_hat+m:.1%}\")\n\ndecode(0.48, 1000)    # the classic close race\ndecode(0.90, 1000)    # a landslide\ndecode(0.48, 4000)    # the same race, 4x the interviews\n\nprint()\nprint(\"planning table: 95% confidence, worst case p = 0.5\")\nfor margin in (0.03, 0.02, 0.01):\n    n = ceil((Z / margin) ** 2 * 0.25)\n    print(f\"  margin +/-{margin:.1%} points -> n = {n:,} interviews\")",
        output:
          "poll of 1000: p_hat = 48%   SE = 0.0158   margin +/- 3.1%   interval 44.9% to 51.1%\npoll of 1000: p_hat = 90%   SE = 0.0095   margin +/- 1.9%   interval 88.1% to 91.9%\npoll of 4000: p_hat = 48%   SE = 0.0079   margin +/- 1.5%   interval 46.5% to 49.5%\n\nplanning table: 95% confidence, worst case p = 0.5\n  margin +/-3.0% points -> n = 1,068 interviews\n  margin +/-2.0% points -> n = 2,401 interviews\n  margin +/-1.0% points -> n = 9,604 interviews",
        explanation: [
          "The landslide (p̂ = 90%) earns a margin of ±1.9, not ±3.1: the wobble formula multiplies split by complement, and lopsided pots wobble less — a margin quoted without its split is silently assuming the 0.5 worst case.",
          "Quadrupling the poll halves the margin (±3.1 → ±1.5) — sc-04's square root, seen from the other side of the formula.",
          "The planning table is the √n price list in interviews: 1,068 for ±3, 2,401 for ±2, 9,604 for ±1 — nine times the interviews to divide the margin by three, and 106,712 for one more decimal digit.",
          "Change 1.96 to 1.645 or 2.576 and you hold the 90% and 99% versions of the same table — the level touches only the fence, never the engine.",
        ],
      },

      practiceConnection: {
        title: "Where the ±3-point arithmetic actually runs the world",
        body: [
          "Election polling is the literal use: the margin of error in every horse-race story is 1.96·√(p̂(1−p̂)/n) on the reported sample size, and the 'statistical tie' call — both candidates inside one band — is this lesson's interval straddling a gap. Polling firms also run the planning direction constantly: state races are polled at n around 800 (±3.5 points), national tracking polls at 1,000–1,500, and the choice is exactly the price table above, bought against a budget.",
          "Product work lives on the same arithmetic with different nouns: conversion rate — the share of visitors who buy — with its interval is the single most-quoted number in A/B readouts; acceptance sampling in manufacturing quotes defect shares with margins before accepting or rejecting lots; signup funnels, click-through dashboards and epidemiological prevalence surveys all report 'share ± wobble'. And the planning formula is the quiet first line of every experiment design doc — 'to detect a 3-point lift we need n per arm of…' — this lesson run forwards, with Part D's tests supplying the rest of that sentence.",
        ],
        usedBy: ["election poll margins of error", "A/B test conversion intervals", "acceptance sampling (QC)", "funnel and CTR rate reporting", "epidemiological prevalence surveys"],
      },

      exercises: [
        {
          id: "sc-07-e1",
          tier: "beginner",
          title: "Build the band for a share",
          prompt:
            "A product team samples 400 random new installs and finds that 84 arrived through the referral program (a share of 21%). (a) Compute the standard error of that share. (b) Build the 95% interval. (c) Write the one-sentence honest reading, in the style sc-05 taught.",
          hint: "SE = √(p̂(1−p̂)/n) with p̂ = 0.21 and n = 400; then 1.96 wobbles each way; the reading belongs to the procedure, not the band.",
          solution: {
            approach:
              "Treat the share as an average of ones and zeros, run the standard-error formula, fence it at 1.96, and attach the coverage reading — the machine is sc-05's with one new fuel line.",
            steps: [
              { do: "The split and its complement.", math: "p̂ = 84/400 = 0.21,  p̂(1−p̂) = 0.21 × 0.79 = 0.1659" },
              { do: "The wobble.", math: "SE = √(0.1659/400) = √0.00041475 = 0.0204" },
              { do: "The fence and the band.", math: "m = 1.96 × 0.0204 = 0.040 → 0.21 ± 0.040 = (0.170, 0.250)" },
              { do: "The reading: the procedure fences the true referral share in 95% of its uses; this band has already caught or missed.", math: "coverage belongs to the method, never the one band" },
            ],
            answer:
              "SE = 2.0 points, margin ±4.0 points, 95% interval (17.0%, 25.0%). Honest reading: 'the referral share is 21%, 95% CI 17–25%' — a method that catches the true share in 19 of 20 uses, and a band whose individual fate the study never gets to check.",
            check: {
              code: "from math import sqrt\n\np_hat, n = 0.21, 400\nse = sqrt(p_hat * (1 - p_hat) / n)\nm = 1.96 * se\nprint(f\"SE = sqrt(0.21 x 0.79 / 400) = {se:.4f}\")\nprint(f\"margin = 1.96 x SE = {m:.4f} -> +/- {m:.1%}\")\nprint(f\"95% interval: {p_hat - m:.1%} to {p_hat + m:.1%}\")",
              output: "SE = sqrt(0.21 x 0.79 / 400) = 0.0204\nmargin = 1.96 x SE = 0.0399 -> +/- 4.0%\n95% interval: 17.0% to 25.0%",
            },
          },
        },
        {
          id: "sc-07-e2",
          tier: "intermediate",
          title: "Plan the study, price the shortcut",
          prompt:
            "A growth team must promise ±2 points at 95% confidence for the share of users adopting a new feature. (a) With no prior guess, plan at the worst case — what n? (b) A 60-user pilot suggests p̂ ≈ 0.35; recompute the required n. (c) State the saving, and the exact risk the team accepts by trusting the pilot — quantify what the delivered margin would be if the true share were 0.50 after all.",
          hint: "n = (z*/m)²·p̂(1−p̂); the worst case is 0.25, the pilot's product is 0.35 × 0.65; then re-run the margin at the pilot's n with the worst-case split.",
          solution: {
            approach:
              "Run the planning formula at both splits, then audit the pilot-informed plan by plugging the worst-case split into its margin — the risk turns out to be a quietly wider promise, not a broken one.",
            steps: [
              { do: "Worst case: the most divided pot.", math: "n = (1.96/0.02)² × 0.25 = 9,604 × 0.25 = 2,401" },
              { do: "Pilot-informed: 0.35 × 0.65 = 0.2275.", math: "n = 9,604 × 0.2275 = 2,184.9 → 2,185 (round up)" },
              { do: "The saving: 216 interviews, about 9% of the budget.", math: "2,401 − 2,185 = 216" },
              { do: "The risk, priced: if the true share is 0.50, the n = 2,185 study's delivered margin is 2.10 points — the promise quietly widens by a tenth of a point.", math: "1.96 × √(0.25/2185) = 0.0210" },
            ],
            answer:
              "2,401 interviews at the worst case; 2,185 trusting the pilot; 216 saved. The accepted risk: if the pilot's 0.35 was luck and the truth sits nearer half, the delivered margin is ±2.10 rather than ±2.00 — a small, knowable cost. Teams that cannot accept even that plan at 0.5, full stop.",
            check: {
              code: "from math import ceil, sqrt\n\nZ, margin = 1.96, 0.02\nworst = ceil(Z**2 * 0.25 / margin**2)\npilot = ceil(Z**2 * 0.35 * 0.65 / margin**2)\nprint(f\"worst-case plan (p = 0.50): n = {worst:,}\")\nprint(f\"pilot-informed plan (p = 0.35): n = {pilot:,}\")\nprint(f\"saving: {worst - pilot} interviews\")\nprint(f\"if the true share were 0.50, the pilot plan's real margin: {Z * sqrt(0.25/pilot):.4f}\")",
              output:
                "worst-case plan (p = 0.50): n = 2,401\npilot-informed plan (p = 0.35): n = 2,185\nsaving: 216 interviews\nif the true share were 0.50, the pilot plan's real margin: 0.0210",
            },
          },
        },
        {
          id: "sc-07-e3",
          tier: "advanced",
          title: "Audit the recipe where it breaks",
          prompt:
            "Simulate the one-proportion interval's promise at two very different truths: p = 0.50 and p = 0.02, both at n = 100. For each, run 10,000 studies (seed 76), build the 95% interval the lesson's way, and report (a) the share of intervals that caught the true p, and (b) how often the lower fence fell below zero. Then explain in one sentence each: why the near-half case keeps the promise, and why the rare case cannot. (Starter below.)",
          hint: "One study = 100 draws, then p̂, then the SE built from p̂ itself; watch what happens when a study lands zero yeses — the interval collapses to the point 0 and misses.",
          starter:
            "import random\nfrom math import sqrt\nrandom.seed(76)\n# TODO: def one_study(p, n): count yeses in n draws; p_hat = x/n;\n#       se = sqrt(p_hat*(1-p_hat)/n), or 0 if p_hat is 0 or 1;\n#       return (interval catches p, lower fence < 0)\n# TODO: for p in (0.50, 0.02): 10,000 studies at n = 100; report the\n#       share that caught p and the share with a fence below zero\n",
          solution: {
            approach:
              "Coverage is a counting experiment — sc-05's procedure reading made literal. The machinery is identical at both truths; the only difference is scarcity, and scarcity is exactly what the license condition np̂ ≥ 10 was warning about.",
            steps: [
              { do: "The study generator: 100 draws, the share, its wobble, the fence.", math: "p̂ ± 1.96·√(p̂(1−p̂)/n)" },
              { do: "Run it 10,000 times at p = 0.50.", math: "caught 94.4%, negative fences 0.0%" },
              { do: "Run it at p = 0.02.", math: "caught 86.3%, negative fences 72.6%" },
              { do: "Why: at p = 0.5 the license holds (50 expected yeses) and the bell is honest; at p = 0.02 a 100-draw study expects 2 yeses — the sampling shape is still a lopsided count, not a bell, and a study landing zero yeses collapses its 'interval' to the point 0.", math: "np̂ = 2 < 10: the recipe's license expired" },
            ],
            answer:
              "At p = 0.50 the interval kept its promise in 94.4% of 10,000 studies, with no nonsense fences. At p = 0.02 it caught only 86.3% — and 72.6% of studies produced a lower fence below zero — because with about 2 expected yeses the bell has not arrived: a zero-yes study reports the 'interval' [0, 0] and misses, and tiny counts make the band lopsided enough to dip below the possible. Rare events need counts (bigger n) or rare-event methods — never the unlicensed recipe.",
            check: {
              code: "import random\nfrom math import sqrt\n\nrandom.seed(76)\nZ = 1.96\n\ndef one_study(p, n):\n    x = sum(random.random() < p for _ in range(n))\n    p_hat = x / n\n    se = sqrt(p_hat * (1 - p_hat) / n) if 0 < p_hat < 1 else 0.0\n    lo, hi = p_hat - Z * se, p_hat + Z * se\n    return lo <= p <= hi, lo < 0\n\nfor p, n in ((0.50, 100), (0.02, 100)):\n    caught = negative = 0\n    for _ in range(10000):\n        hit, neg = one_study(p, n)\n        caught += hit\n        negative += neg\n    print(f\"p = {p:.2f}, n = {n}: interval caught p in {caught/10000:.1%} of 10,000 studies; lower fence below zero in {negative/10000:.1%}\")",
              output:
                "p = 0.50, n = 100: interval caught p in 94.4% of 10,000 studies; lower fence below zero in 0.0%\np = 0.02, n = 100: interval caught p in 86.3% of 10,000 studies; lower fence below zero in 72.6%",
            },
          },
        },
      ],

      quiz: [
        {
          id: "sc-07-q1",
          prompt:
            "A poll of 1,000 voters reports 48% for a candidate. Its 95% margin of error is closest to:",
          options: [
            "±3.1 points — 1.96·√(0.48 × 0.52/1000)",
            "±0.5 points — 1,000 is a big sample, so the wobble is tiny",
            "±4.8 points — the margin scales with the estimate itself",
            "It cannot be computed without knowing the population's size",
          ],
          correctIndex: 0,
          explanation:
            "The margin is the fence times the share's wobble, and the wobble is the split times its complement over n, under the root: 1.96 × 0.0158 = ±3.1 points. The population's size never enters — 1,000 voters price a town or a nation identically.",
        },
        {
          id: "sc-07-q2",
          prompt:
            "A team must promise ±2 points at 95% and has no prior estimate of the share. The planning value and the required sample size are:",
          options: [
            "p̂ = 0.5 — the worst case for the wobble — giving n = (1.96/0.02)² × 0.25 = 2,401",
            "p̂ = 0.5 — because most real shares land near half — giving n = 4,802, double the minimum",
            "p̂ = 0.1 — conservative for small shares — giving n = 865, comfortably enough",
            "Any value works: the required n does not depend on the share",
          ],
          correctIndex: 0,
          explanation:
            "Planning at 0.5 is not a prediction, it is insurance: p̂(1−p̂) peaks at exactly 0.25 there, so the n it produces (2,401 at ±2) is the most any true share could demand. A pilot's 0.35 shrinks n to 2,185 — at the price of a quietly wider margin if the truth is nearer half.",
        },
        {
          id: "sc-07-q3",
          prompt:
            "An audit of 100 accounts finds 2 takeovers (p̂ = 2%), and the naive 95% interval is (−0.7%, 4.7%). The honest next move is:",
          options: [
            "Report (0%, 4.7%) — clip the impossible end and move on",
            "Recognize the license has expired — expected successes = 2, far under 10 — and either collect more data or use a rare-event method, saying so out loud",
            "Report ±2% — the margin can never exceed the estimate itself",
            "Nothing: negative shares are fine in interval arithmetic",
          ],
          correctIndex: 1,
          explanation:
            "A fence below zero is the recipe reporting its own breakdown, not a rounding hiccup: with about 2 expected yeses the bell has not arrived, and clipping the fence hides the failure while keeping the 95% badge. The honest repairs are counts (more data) or a rare-event method like the plus-four adjustment — (0.15%, 7.54%) here.",
        },
      ],

      misconceptions: [
        {
          myth: "The margin of error depends on how big the population is.",
          why: "It feels as though a share of the population must be checked — more people, more interviews.",
          reality:
            "The share's wobble is √(p̂(1−p̂)/n): n only, N never. 1,068 interviews price ±3 points for a town of 30,000 or a country of 300 million — sc-01's promise, now with the formula visibly lacking an N. Only when the sample is a large slice of a SMALL population does a correction tighten the band further.",
        },
        {
          myth: "Planners plug in p̂ = 0.5 because they expect the race to be close.",
          why: "The number 0.5 looks like a forecast, and forecasts are what planning feels like.",
          reality:
            "It is the worst case, not a prediction: p̂(1−p̂) is largest at 0.5, so the n computed there delivers the promised margin whatever the truth turns out to be. A pilot's p̂ can shrink n — at the risk of a quietly wider margin (±2.10 instead of ±2.00 in this lesson's exercise) if the truth is nearer half.",
        },
        {
          myth: "If the interval includes impossible values — a negative share — just clip it to zero.",
          why: "Clipping feels like common sense on a quantity that cannot go below zero.",
          reality:
            "A fence below zero is the recipe telling you its license expired: expected successes under 10. The honest repairs are more data or a rare-event method such as plus-four; a clipped interval still advertises a coverage it is not delivering.",
        },
        {
          myth: "The margin of error covers everything that can go wrong in a poll.",
          why: "'Margin of error' sounds like a total error bar, and the number is printed so confidently.",
          reality:
            "It prices random wobble inside the frame, only. Nonresponse, coverage gaps and question wording — sc-02's warm walls — ride along unpriced, which is how a poll with a pristine ±3 can be precisely wrong.",
        },
      ],

      takeaways: [
        "A proportion is a mean of ones and zeros, so the whole sc-03-to-sc-05 machine transfers: SE = √(p̂(1−p̂)/n).",
        "The poll decode: '48% ± 3.1 at n = 1,000' is 1.96·√(0.48 × 0.52/1000) — arithmetic you now own.",
        "Planning runs the machine backwards: n = (z*/m)²·p̂(1−p̂), worst case 0.25 → 1,068 interviews for ±3 at 95% — rounded up, never down.",
        "Population size never enters: the same 1,068 for a mayoral race or a national one — sc-01's promise, finally derived.",
        "The recipe has a license — np̂ and n(1−p̂) ≥ 10: rare counts need more data or a rare-event method, never a clipped fence.",
      ],
    },

    // =========================================================================
    // sc-08 — THE BOOTSTRAP
    // =========================================================================
    {
      slug: "sc-08",
      title: "The Bootstrap",
      minutes: 35,
      summary:
        "The statistics modern practice actually quotes — middles, percentiles, ratios, trimmed averages — have no wobble formula at all. The bootstrap builds the wobble from the only population you own, the sample itself: redraw it with replacement, over and over, and read the fences off the scatter. Part C closes with the honest default of modern practice and its five-step checklist.",
      objectives: [
        "Run the bootstrap, in words: treat the sample as a stand-in population, resample with replacement, recompute the statistic on every redraw",
        "Explain why replacement is the engine — and why a typical resample reuses only about 63% of the tickets",
        "Build a 95% percentile interval and read it with sc-05's discipline: fences from the scatter, coverage from the procedure",
        "Name the statistics that need the bootstrap — medians, percentiles, ratios, trimmed means — and say why no σ/√n reaches them",
        "State when the bootstrap honestly fails — tiny samples, dependent data, tilted frames — and recite Part C's closing checklist",
      ],
      prerequisites: ["sc-07"],

      analogy: {
        scene:
          "Closing time at a bike-courier depot. The morning's nine downtown runs sit inked on the clipboard: 12, 14, 16, 17, 18, 21, 24, 26 — and one cursed 41-minute entanglement with a road closure. The manager wants to promise a new client 'the typical run', and she means the middle number, not the average: one stuck morning behind a stalled truck shouldn't inflate a promise. But how far would that middle number have moved if the day had unfolded differently? She cannot rerun the morning; nobody hands out second mornings. So she plays a game with the clipboard itself. Each of the nine times goes onto its own index card, all nine cards drop into a shoebox, and she draws nine cards one at a time, recording each and putting it BACK before the next draw. Some mornings get drawn twice, some not at all; every nine-card draw is an imaginary morning with its own middle number. Fifty imaginary mornings later she owns fifty middle numbers, and the spread among them is exactly the honesty her promise was missing. She never left the depot. The shoebox stood in for the city.",
        bridge:
          "The shoebox is the bootstrap, whole: when no formula prices the wobble of the number you actually care about, treat the sample as a stand-in population and resample from it, with replacement, over and over. This lesson builds that machine on a real dataset, watches it lean the way the data lean, names the two ways it honestly breaks — and closes Part C with the checklist that turns any estimate into an honest sentence.",
      },

      intuition: [
        "Part C has been quietly lucky so far. Every fence it built — the mean's z fence, the small-sample t fence, the pollster's share fence — rested on a formula somebody derived long ago, and such formulas exist in convenient form for exactly two statistics: means and shares. The moment the question changes shape — the typical run rather than the average run, the 90th percentile of load times, the ratio of two typicals, an average with the wildest values trimmed off — the formula shelf is bare. And these are not exotic wants. Latency dashboards quote percentiles because the average chases the tail; pay and housing get reported as middles because a handful of giants drags any average; careful pipelines trim before averaging because one broken sensor should not steer a fleet. The statistics modern practice prefers are precisely the ones the formulas never reached — and until 1979 that left practitioners choosing between the wrong statistic (one with a formula) and an unfenced number (the right one, naked).",
        "The bootstrap's move sounds like a con and is pure bookkeeping: you own exactly one picture of the population — the sample — so let it serve. Treat the nine observed runs as if they were the whole city of mornings, draw nine new runs from that stand-in population with replacement, and compute the middle number of the draw. Then draw again, and again, a thousand times. Each redraw — each resample — is an imaginary morning built from the only mornings you have, and the scatter of their middle numbers stands in for the scatter that genuinely fresh mornings would have shown. Why WITH replacement? Because that is how the world samples: a fresh morning might easily hand you two 14-minute runs and no 21 — luck over-represents some values and skips others entirely. Drawing without replacement would return the original nine numbers every single time, merely shuffled, and the machine would report zero wobble: perfectly confident, perfectly useless. Replacement is not a detail of the method. Replacement is the method.",
        "Why should the sample be allowed to stand in for the population at all? For the same reason a stirred spoonful stands for the pot — sc-01's opening promise, returned as working machinery: an honestly collected sample reproduces the population's proportions up to wobble, so questions asked of the sample imitate questions asked of the pot. And there is the machine's honesty clause, in three parts. It is only as good as the spoonful: a sample of four is a lumpy stand-in for a whole city, and its imaginary mornings can never stray outside the four numbers it saw. It cannot survive shuffling structure away: this minute's server load is dragged along by the last five minutes of load, a customer's second purchase is hostage to their first — data where neighbours are correlated cannot be resampled like loose cards, because the shuffle itself destroys the thing being measured. And it prices wobble only, inside the frame: a tilted frame (sc-02's warm walls) rides along untaxed — the shoebox cannot invent streets the morning never visited. What the bootstrap adds to Part C is reach, not magic: honesty extended to statistics no formula reaches.",
        "Reading the fences off the scatter is the last piece, and it is almost embarrassingly direct: sort the imaginary mornings' middle numbers, chop out the middle 95%, and the two cut points are the interval. No bell assumed, no z*, no t* — the fences are actual data values, and if the statistic leans, the interval leans with it: the nine-run fence below reaches eight minutes above the middle but only four below, honestly following one 41-minute morning. sc-05's reading discipline transfers whole — the 95% belongs to the procedure over its lifetime of uses, never to the one band on the page. And with that, Part C owns its complete sentence, the checklist every number owes its reader: the FRAME (who was the question about, and who could actually be reached), the DESIGN (how the handful was stirred), the WOBBLE (what the sampling error costs), the INTERVAL (the number wearing its fences), and the HONEST SENTENCE ('the typical run is 18 minutes, 95% interval 14 to 26 — among mornings like these'). Five steps, one habit; Part D's tests and Part E's simulations are variations on its last two lines.",
      ],

      terminology: [
        {
          term: "Bootstrap",
          plain: "The shoebox game: price a statistic's wobble by redrawing your own data, with replacement, over and over.",
          formal:
            "A method that estimates the sampling distribution of a statistic by treating the observed sample as an empirical stand-in for the population and recomputing the statistic on many resamples of the same size drawn with replacement. Introduced by Bradley Efron in 1979 — hence this lesson's seed.",
        },
        {
          term: "Resample",
          symbol: "x*",
          plain: "An imaginary sample: n tickets drawn from your n data points, with replacement — some twice, some never.",
          formal:
            "A sample of size n drawn with replacement from the observed data; each original observation is omitted with probability (1 − 1/n)ⁿ — 34.6% at n = 9, settling to 1/e ≈ 36.8% — so a typical resample contains about 63% of the tickets, some of them two or three times.",
        },
        {
          term: "Bootstrap distribution",
          plain: "The histogram of the statistic over thousands of imaginary redraws — the wobble, made visible.",
          formal:
            "The distribution of the statistic across resamples, used as a stand-in for its sampling distribution: centred approximately on the observed statistic, with spread approximating the statistic's standard error.",
        },
        {
          term: "Percentile interval",
          symbol: "(q2.5%, q97.5%)",
          plain: "Chop the middle 95% out of the bootstrap histogram; the two cut points are the fences.",
          formal:
            "A confidence interval whose endpoints are the α/2 and 1 − α/2 quantiles of the bootstrap distribution — for 95%, sort the B resampled statistics and read off the middle 95%. No bell, no critical value: the fences are data values.",
        },
        {
          term: "Plug-in principle",
          plain: "Answer questions about the pot with the spoonful's own numbers.",
          formal:
            "The principle of estimating any population quantity by the same quantity computed on the empirical distribution that stands in for it: the stand-in's mean is x̄, its median is the sample median — and the bootstrap is the plug-in principle applied to the sampling distribution itself.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "sampling",
          title: "The machine it imitates: a known population, stirred and sampled — watch a statistic's scatter assemble draw by draw",
        },
        {
          kind: "lab",
          lab: "confidence",
          title: "The promise, kept visible: many intervals, one truth — the coverage logic of sc-05, now for statistics no formula reaches",
        },
      ],

      derivation: {
        title: "One bootstrap of the median, every step visible",
        intro:
          "Nine delivery times, one statistic no formula reaches, and a shoebox. The whole method in one pass: list the redraws, take their middle numbers, chop out the middle 95% — no bells anywhere.",
        steps: [
          {
            do: "Freeze the only population you own — the nine observed runs, one ticket each — and fix the statistic and its observed value.",
            math: "data = {12, 14, 16, 17, 18, 21, 24, 26, 41} min; statistic = median; observed = 18",
            why: "The plug-in principle in action: whatever the city of mornings is, the sample is its stand-in, so the resampling happens inside the sample's own borders.",
          },
          {
            do: "Draw one resample: nine tickets from the box, each replaced before the next draw — duplicates allowed, omissions allowed.",
            math: "resample 1: [12, 41, 12, 12, 17, 24, 18, 12, 14] → sorted: 12, 12, 12, 12, 14, 17, 18, 24, 41 → median = 14",
            why: "The 12 came up four times and the 21 not at all — exactly the over-representation a genuinely fresh morning would show.",
          },
          {
            do: "Draw again, and again — two more, in full.",
            math: "resample 2: [16, 14, 21, 17, 26, 21, 14, 41, 16] → sorted: 14, 14, 16, 16, 17, 21, 21, 26, 41 → median = 17; resample 3: [16, 16, 24, 26, 18, 17, 17, 41, 14] → median = 17",
            why: "Already the middle number is moving: 14, 17, 17 — the wobble of the typical run, assembling itself from nothing but redraws.",
          },
          {
            do: "Repeat to B = 1,000 redraws (seed 1979 — Efron's paper year) and stack the 1,000 middle numbers into the bootstrap distribution.",
            math: "1,000 medians: 12×3, 14×27, 16×105, 17×220, 18×276, 21×210, 24×132, 26×26, 41×1 — centred on 18, SE = 2.97 min",
            why: "The centring is no accident: redraws come from the sample, so the bootstrap distribution gathers around the observed statistic — its spread is the prize, not its centre.",
          },
          {
            do: "Read the fences: sort the 1,000 medians and chop out the middle 95% — the 26th and 976th values.",
            math: "(q2.5%, q97.5%) = (14, 26) min",
          },
          {
            do: "State the interval — and notice its lean.",
            math: "the typical run is 18 min, 95% interval (14, 26): 4 min of reach downward, 8 upward",
            why: "No bell was assumed and none arrived: the fences are data values, and the interval leans the way the data lean — one 41-minute morning drags the upside further than the downside.",
          },
        ],
        result:
          "The bootstrap percentile interval: fences = the 2.5th and 97.5th percentiles of the statistic's bootstrap distribution — for the nine-run median, (14, 26) minutes, from nothing but the nine numbers themselves. No σ to know, no z* or t* to look up, no bell to trust: three lines of code where no formula ever reached, and fences honest enough to lean with the data.",
      },

      examples: [
        {
          title: "Example 1 — The median latency, fenced without a formula",
          problem:
            "A platform logs 15 page-load samples, in milliseconds: 18, 22, 25, 27, 31, 33, 36, 41, 47, 55, 64, 78, 96, 130, 210. The team wants 'the typical load, with an honest 95% margin' and insists on the median — the mean chases the two monster readings. Build the interval the formula shelf cannot.",
          steps: [
            {
              do: "Check the formula shelf first: the mean's fence exists (sc-06), the median's does not.",
              math: "mean = 60.9 ms (t interval 32.3 to 89.4); median = 41 ms — no σ/√n row for a middle value",
            },
            {
              do: "Run the machine: the 15 readings are the stand-in population; resample 15 with replacement, take the median, repeat B = 2,000 times (seed 2003).",
              math: "2,000 resample medians → SE ≈ 11.2 ms",
            },
            {
              do: "Chop the middle 95%: elements 50 and 1950 of the sorted 2,000.",
              math: "(q2.5%, q97.5%) = (27, 64) ms",
            },
          ],
          answer:
            "The typical load is 41 ms, 95% interval (27, 64) ms — read sc-05's way: the procedure fences the true median in 95% of its uses. Note where the mean's machinery lands it: 60.9 ms with a fence stretching to 89.4 — dragged upward and stretched wide by the same two monsters that made the team ask for the median in the first place. The bootstrap hands the robust statistic what the formula shelf never had: its own honest margin, leaning upward (14 ms below, 23 above) exactly as the data lean.",
          check: {
            code: "import random\nfrom statistics import mean, median, stdev\n\ndata = [18, 22, 25, 27, 31, 33, 36, 41, 47, 55, 64, 78, 96, 130, 210]\nn, t14 = len(data), 2.1448\nxbar, s = mean(data), stdev(data)\nprint(f\"mean = {xbar:.1f} ms, s = {s:.1f} -> t interval ({xbar - t14*s/n**0.5:.1f}, {xbar + t14*s/n**0.5:.1f}) ms\")\nprint(f\"median = {median(data)} ms (no formula reaches it)\")\nrandom.seed(2003)\nboot = sorted(median(random.choices(data, k=n)) for _ in range(2000))\nlo, hi = boot[50], boot[1950]\nprint(f\"bootstrap SE of the median = {stdev(boot):.2f} ms\")\nprint(f\"95% percentile interval for the median = ({lo}, {hi}) ms\")\nprint(f\"lean: {median(data) - lo} ms below, {hi - median(data)} ms above -- the tail drags upward\")",
            output:
              "mean = 60.9 ms, s = 51.6 -> t interval (32.3, 89.4) ms\nmedian = 41 ms (no formula reaches it)\nbootstrap SE of the median = 11.16 ms\n95% percentile interval for the median = (27, 64) ms\nlean: 14 ms below, 23 ms above -- the tail drags upward",
            note: "The t interval uses t*(0.975, 14) = 2.1448, sc-06's fence; the median's fence uses nothing but the data — and still leans with the tail.",
          },
        },
        {
          title: "Example 2 — The trimmed mean: an average with the wild eyes trimmed off",
          problem:
            "Twenty support tickets' resolution times, in minutes: 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 24, 27, 31, 38, 55, 120. Management wants an average that survives the 120-minute catastrophe: the 10% trimmed mean — drop the two lowest and two highest, average the middle sixteen. Give it a 95% margin, and compare with the plain mean's.",
          steps: [
            {
              do: "The plain mean, for contrast, wearing sc-06's fence (t*(0.975, 19) = 2.093).",
              math: "x̄ = 24.95, s = 25.03 → t interval (13.24, 36.66) min",
            },
            {
              do: "The trimmed mean: sort, drop 2 + 2, average the middle 16 — and notice the shelf is bare here too.",
              math: "trimmed mean = 19.19 min — no table, no z*, no t*",
            },
            {
              do: "Bootstrap it: resample 20 with replacement, re-trim (the trim applies to the RESAMPLE's own extremes), re-average; B = 2,000, seed 1981.",
              math: "SE ≈ 3.98 → (q2.5%, q97.5%) = (15.06, 30.44) min",
            },
          ],
          answer:
            "Typical resolution 19.2 minutes, 95% interval (15.1, 30.4) — about two-thirds the width of the plain mean's fence (15.4 minutes wide against 23.4), because the trimming already fired the outliers the plain mean's fence was paying to insure against. The re-trim inside every resample is the honest detail: a redraw that happens to draw the 120 twice trims it twice. One program, one histogram, one fence — for a statistic no textbook table has ever listed.",
          check: {
            code: "import random\nfrom statistics import mean, stdev\n\ndata = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 24, 27, 31, 38, 55, 120]\nn, t19 = len(data), 2.093\n\ndef trimmed(xs, k=2):\n    s = sorted(xs)\n    return mean(s[k:len(xs)-k])\n\nxbar, s = mean(data), stdev(data)\nprint(f\"plain mean = {xbar:.2f} min, s = {s:.2f} -> t interval ({xbar - t19*s/n**0.5:.2f}, {xbar + t19*s/n**0.5:.2f}) min\")\nprint(f\"10% trimmed mean (drop 2 + 2 of 20) = {trimmed(data):.2f} min -- no formula row for it\")\nrandom.seed(1981)\nboot = sorted(trimmed(random.choices(data, k=n)) for _ in range(2000))\nlo, hi = boot[50], boot[1950]\nprint(f\"bootstrap SE = {stdev(boot):.2f}, 95% percentile interval = ({lo:.2f}, {hi:.2f}) min\")\nprint(f\"width {hi - lo:.1f} min vs the plain mean's {2*t19*s/n**0.5:.1f} min -- outliers tamed, fence tighter\")",
            output:
              "plain mean = 24.95 min, s = 25.03 -> t interval (13.24, 36.66) min\n10% trimmed mean (drop 2 + 2 of 20) = 19.19 min -- no formula row for it\nbootstrap SE = 3.98, 95% percentile interval = (15.06, 30.44) min\nwidth 15.4 min vs the plain mean's 23.4 min -- outliers tamed, fence tighter",
            note: "The trimmed mean's margin is narrower than the mean's not because it hides uncertainty, but because the wild values that inflated the mean's spread are no longer being averaged — the fence is pricing a steadier statistic.",
          },
        },
      ],

      programming: {
        intro:
          "The whole machine in seventeen lines: nine delivery times, one thousand imaginary mornings, one fence. Watch two things print — the interval that leans with the data, and the quiet fact that each imaginary morning reuses only about 5.9 of the 9 tickets. Replacement is the engine, and the missing 3.1 tickets are how it turns.",
        code: "import random\nfrom statistics import median, stdev\n\ndata = [12, 14, 16, 17, 18, 21, 24, 26, 41]   # the morning's nine runs, minutes\nrandom.seed(1979)\nB = 1000\nboot, distinct = [], []\nfor _ in range(B):\n    resample = random.choices(data, k=9)       # nine cards, with replacement\n    boot.append(median(resample))\n    distinct.append(len(set(resample)))\nboot.sort()\nlo, hi = boot[int(0.025 * B)], boot[int(0.975 * B)]   # the middle 95% of 1,000 medians\nprint(f\"observed median = {median(data)} min\")\nprint(f\"bootstrap SE of the median = {stdev(boot):.2f} min\")\nprint(f\"95% percentile interval = ({lo}, {hi}) min\")\nprint(f\"a resample reuses {sum(distinct)/B:.1f} of the 9 tickets on average\")",
        output:
          "observed median = 18 min\nbootstrap SE of the median = 2.97 min\n95% percentile interval = (14, 26) min\na resample reuses 5.9 of the 9 tickets on average",
        explanation: [
          "The interval (14, 26) leans upward — 4 minutes of reach below the median, 8 above — because the fences are read off a scatter that includes imaginary mornings where the 41 was drawn twice or thrice. Percentile fences inherit the data's shape instead of stamping a bell's symmetry onto it.",
          "A resample reuses 5.9 of the 9 tickets on average: each ticket sits a given redraw out with chance (1 − 1/n)ⁿ — 34.6% at n = 9, settling toward 1/e ≈ 36.8% as n grows. Duplicates are not a bug; they are the fresh-sample luck the machine imitates.",
          "Change median to any other one-word statistic — a trimmed mean, a percentile, a ratio — and the same three lines reprice it. That generality is why the bootstrap, not a longer formula shelf, is the default of modern practice.",
          "Change the seed and the fences wobble by a hair — the machine estimates its own accuracy too, and that Monte-Carlo wobble shrinks as B grows: B in the thousands is where practice settles.",
        ],
      },

      practiceConnection: {
        title: "Where the bootstrap quietly runs modern practice",
        body: [
          "Every dashboard that quotes a percentile wears this lesson. Latency and reliability reporting lives on p90/p95/p99 precisely because means chase tails — and no σ/√n exists for a percentile, so the margins printed beside those numbers are bootstrap margins (or they are missing, which is worse). The same holds for medians in income and pay-gap reporting — official agencies price the wobble of published medians with resampling schemes in the bootstrap's family, such as replicate weights — and for trimmed means and other robust statistics wherever messy real data is averaged honestly.",
          "Experimentation platforms lean on it for exactly the statistics the textbook formulas skip: revenue per visitor (a noisy ratio), median session time per arm, conversion inside a sliced segment. And it powers the uncertainty statements around model evaluation: held-out accuracy or AUC is a statistic too, its confidence interval standardly bootstrapped over the test set — R's boot package and SciPy's bootstrap ship it because no closed form reaches a leaderboard metric's wobble.",
          "Together those add up to the default reflex of modern practice: when the statistic is anything but a plain mean or share, resample first and reach for a formula second. Two cautions keep the reflex honest. The bootstrap prices wobble inside the frame only — it inherits sc-02's warm walls without taxing them. And it needs enough data to be a believable stand-in population: dozens of observations at least for a middle-of-the-data statistic, and many more for anything near the edges — the advanced exercise below counts both the machine working and its small-sample dip, honestly.",
        ],
        usedBy: [
          "latency p90/p95/p99 dashboards",
          "median income and pay-gap margins (replicate weights)",
          "A/B readouts on ratio metrics (revenue per visitor)",
          "held-out model metric intervals (AUC, accuracy)",
          "R's boot package / SciPy's bootstrap",
        ],
      },

      exercises: [
        {
          id: "sc-08-e1",
          tier: "beginner",
          title: "Play one round of the shoebox game by hand",
          prompt:
            "A courier logs five evening runs: 4, 7, 7, 9 and 12 minutes, and her dispatcher prices the wobble of the typical run (the middle value) with the shoebox game — five cards, one per run, drawn with replacement. Four redraws come out: R1 = [4, 7, 7, 9, 12], R2 = [7, 7, 7, 9, 9], R3 = [4, 4, 9, 12, 12], R4 = [7, 9, 9, 9, 12]. (a) Compute the middle value of each redraw. (b) Say which of the four redraws could NOT have occurred if the cards were drawn WITHOUT replacement — and what every redraw would look like in that case. (c) The observed middle value is 7; using the four redraws as a rough fence, what does the typical run's wobble look like, and what does raising the redraw count to a thousand add?",
          hint: "The middle of five numbers is the third smallest; without replacement, five cards out of five IS the original data, merely shuffled.",
          solution: {
            approach:
              "Work each redraw by hand: sort five numbers, take the third. Then audit what replacement does — duplicates in, omissions out — and what drawing without replacement would leave behind: the same five cards, every single time.",
            steps: [
              { do: "Sort each redraw and read the third card.", math: "R1: 4, 7, 7, 9, 12 → 7;  R2: 7, 7, 7, 9, 9 → 7" },
              { do: "The other two redraws.", math: "R3: 4, 4, 9, 12, 12 → 9;  R4: 7, 9, 9, 9, 12 → 9" },
              {
                do: "The replacement audit: R2 holds three 7s, R3 two 4s and two 12s, R4 three 9s — all impossible without replacement. Only R1 (the original data, shuffled) could occur — and it is the ONLY thing that ever would.",
                math: "without replacement: every redraw = {4, 7, 7, 9, 12} → middle = 7 always → zero wobble",
              },
              {
                do: "The rough fence from four redraws, and what a thousand adds.",
                math: "fences ≈ (7, 9) from four redraws; B = 1,000 fills in the whole scatter so the 2.5%/97.5% fences are read off a distribution, not guessed from extremes",
              },
            ],
            answer:
              "Middles: 7, 7, 9, 9. R2, R3 and R4 each repeat a card, so only R1 survives a without-replacement world — and there every redraw is the original five cards shuffled, every middle is 7, and the machine reports zero wobble: perfectly confident, perfectly useless. From four redraws the typical run wobbles roughly between 7 and 9 minutes; a thousand redraws turn that rough fence into the 2.5th and 97.5th percentiles of a real scatter — a (14, 26)-style fence, only smaller.",
            check: {
              code: "data = [4, 7, 7, 9, 12]\nresamples = [\n    (\"R1\", [4, 7, 7, 9, 12]),\n    (\"R2\", [7, 7, 7, 9, 9]),\n    (\"R3\", [4, 4, 9, 12, 12]),\n    (\"R4\", [7, 9, 9, 9, 12]),\n]\nfor name, r in resamples:\n    print(f\"{name}: sorted {sorted(r)} -> median = {sorted(r)[2]}\")\nimport random\nrandom.seed(1)\nprint(\"drawing WITHOUT replacement, three times:\")\nfor _ in range(3):\n    print(f\"   {sorted(random.sample(data, 5))} -> median = {sorted(random.sample(data, 5))[2]}\")",
              output:
                "R1: sorted [4, 7, 7, 9, 12] -> median = 7\nR2: sorted [7, 7, 7, 9, 9] -> median = 7\nR3: sorted [4, 4, 9, 12, 12] -> median = 9\nR4: sorted [7, 9, 9, 9, 12] -> median = 9\ndrawing WITHOUT replacement, three times:\n   [4, 7, 7, 9, 12] -> median = 7\n   [4, 7, 7, 9, 12] -> median = 7\n   [4, 7, 7, 9, 12] -> median = 7",
            },
          },
        },
        {
          id: "sc-08-e2",
          tier: "intermediate",
          title: "Fence the SRE's favourite statistic: p90",
          prompt:
            "A canary deployment logs 20 page-load times, in milliseconds: 410, 480, 505, 530, 560, 580, 610, 640, 660, 700, 730, 780, 820, 900, 990, 1120, 1310, 1650, 2240, 3900. The on-call engineer wants 'p90 ± an honest 95% margin' — the 90th percentile, taken as the 18th smallest of the 20. Build the bootstrap percentile interval (B = 2,000, seed 528), then answer the follow-up the dashboard never asks: what does the interval's width say about quoting p90 from 20 requests, and what is the honest fix? (Starter below.)",
          hint: "The statistic is a function like any other: sorted(resample)[17]. Same three lines as the median — only the index changes.",
          starter:
            "import random\n\ndata = [410, 480, 505, 530, 560, 580, 610, 640, 660, 700, 730, 780, 820, 900, 990, 1120, 1310, 1650, 2240, 3900]\n# TODO 1: def p90(xs): return sorted(xs)[17]   # 18th smallest of 20\n# TODO 2: random.seed(528); B = 2000; bootstrap p90 over resamples of 20\n# TODO 3: sort the 2,000 p90s; fences = elements 50 and 1950 (0-based);\n#         print observed p90, the interval, and hi/lo\n",
          solution: {
            approach:
              "p90 is just another function of a resample: sort, index 17. The machine is identical to the median's — only the index moves — and the interval it prints is the honest answer to the follow-up question about canary-scale percentiles.",
            steps: [
              { do: "The observed statistic.", math: "p90(data) = 1,650 ms (the 18th smallest of 20)" },
              { do: "The machine, with the index changed.", math: "B = 2,000 resamples of 20 → each: sorted(resample)[17]" },
              { do: "The fences: elements 50 and 1950 of the 2,000 sorted p90s.", math: "(q2.5%, q97.5%) = (900, 3,900) ms" },
              { do: "Read the width honestly.", math: "3,900/900 = 4.3× — the interval's upper fence IS the dataset's worst request" },
            ],
            answer:
              "p90 = 1,650 ms, 95% interval (900, 3,900) ms — a fence spanning 4.3× from bottom to top, with the dataset's single worst request serving as the upper fence. The honest sentence: 20 requests simply cannot price a 90th percentile — the statistic lives on the two or three slowest draws, and the resampling exposes exactly how little those twenty numbers know. The fix is not a fancier method; it is data. Production dashboards quote stable p90s because they pool thousands of requests, not twenty.",
            check: {
              code: "import random\n\ndata = [410, 480, 505, 530, 560, 580, 610, 640, 660, 700, 730, 780, 820, 900, 990, 1120, 1310, 1650, 2240, 3900]\n\ndef p90(xs):\n    return sorted(xs)[17]    # the 18th smallest of 20 = nearest-rank 90th percentile\n\nrandom.seed(528)\nboot = sorted(p90(random.choices(data, k=20)) for _ in range(2000))\nlo, hi = boot[50], boot[1950]\nprint(f\"observed p90 = {p90(data)} ms\")\nprint(f\"95% bootstrap interval for p90 = ({lo}, {hi}) ms\")\nprint(f\"the interval spans {hi/lo:.1f}x -- p90 from 20 requests is a guess, not a promise\")",
              output:
                "observed p90 = 1650 ms\n95% bootstrap interval for p90 = (900, 3900) ms\nthe interval spans 4.3x -- p90 from 20 requests is a guess, not a promise",
            },
          },
        },
        {
          id: "sc-08-e3",
          tier: "advanced",
          title: "Audit the machine where a formula exists",
          prompt:
            "The bootstrap's honesty check: where formulas DO exist, the two answers should agree — and where both struggle, they should struggle together. Population: delivery times from a skewed parent (exponential, true mean 30 minutes). Run 400 studies at each of n = 20 and n = 100 (seed 1893); per study build (a) the 95% t interval for the mean (t* = 2.093 at df 19, 1.984 at df 99) and (b) a 95% bootstrap percentile interval for the mean (B = 250 resamples, fences at resample indices 6 and 243, 0-based). Report all four coverages, then explain in one sentence each: why both fences dip at n = 20, and why the bootstrap dips slightly further. (Starter below.)",
          hint: "Coverage is a count: an interval catches μ = 30 exactly when its fences straddle 30. Keep the t and bootstrap tallies in the same loop, one study at a time.",
          starter:
            "import random\n\nMU = 30.0\n# TODO: def audit(n, t_star, seed, studies=400, B=250):\n#   random.seed(seed); hit_t = hit_b = 0\n#   per study: n draws via random.expovariate(1/MU); xbar; s (n-1)\n#   t interval: xbar +/- t_star*s/sqrt(n) -> catches MU?\n#   bootstrap: B resamples of n, their means, sorted; fences at indices 6, 243\n#   -> catches MU?\n# TODO: run (20, 2.093) and (100, 1.984); print both coverages for each\n",
          solution: {
            approach:
              "Two procedures, one loop, one truth: μ = 30 is known by construction, so each study's two intervals either straddle it or do not. The t interval's dip is sc-04's CLT caveat showing its age; the bootstrap's slightly deeper dip is that same caveat plus the machine's own small-sample blur — the resamples cannot show the study a skew that 20 numbers barely hint at.",
            steps: [
              { do: "The coverage event, algebraically.", math: "interval catches μ exactly when lo ≤ 30 ≤ hi — one boolean per procedure, per study" },
              { do: "Small samples.", math: "n = 20: t 91.2%, bootstrap 88.5%" },
              { do: "Bigger samples.", math: "n = 100: t 93.0%, bootstrap 92.2%" },
              {
                do: "Why both dip, and why the bootstrap dips further.",
                math: "exponential skew at n = 20: the mean's sampling shape is not yet a bell (sc-04's caveat); the bootstrap adds its own blur — resamples from a lumpy 20-value stand-in inherit only the skew those 20 numbers show",
              },
            ],
            answer:
              "At n = 20 the t interval covered 91.2% of studies and the bootstrap 88.5%; at n = 100, 93.0% and 92.2%. Both dip for the same reason — a skewed parent keeps the mean's sampling shape off-bell while n is small — and the bootstrap dips a little further because its stand-in population is one lumpy 20-value sample: it can only mimic the wobble the data shows it. Both recover as n grows, in step. The honest conclusion is not 'the bootstrap is worse' but 'the bootstrap is honest': where the formula struggles, the machine struggles in step — and it says so, out loud, in coverage counts.",
            check: {
              code: "import random\n\ndef audit(n, t_star, seed, studies=400, B=250):\n    random.seed(seed)\n    mu = 30.0\n    hit_t = hit_b = 0\n    for _ in range(studies):\n        xs = [random.expovariate(1/mu) for _ in range(n)]\n        xbar = sum(xs) / n\n        s = (sum((x - xbar)**2 for x in xs) / (n - 1)) ** 0.5\n        half = t_star * s / n**0.5\n        hit_t += (xbar - half) <= mu <= (xbar + half)\n        boot = sorted(sum(random.choices(xs, k=n)) / n for _ in range(B))\n        hit_b += boot[int(0.025*B)] <= mu <= boot[int(0.975*B)]\n    return hit_t / studies, hit_b / studies\n\nprint(\"skewed parent: delivery times, exponential with true mean 30 min\")\nfor n, t_star in ((20, 2.093), (100, 1.984)):\n    ct, cb = audit(n, t_star, 1893)\n    print(f\"n = {n:>3}: t interval {ct:.1%}, bootstrap percentile {cb:.1%}\")",
              output:
                "skewed parent: delivery times, exponential with true mean 30 min\nn =  20: t interval 91.2%, bootstrap percentile 88.5%\nn = 100: t interval 93.0%, bootstrap percentile 92.2%",
            },
          },
        },
      ],

      quiz: [
        {
          id: "sc-08-q1",
          prompt:
            "A team has one sample of 40 response times and needs an honest margin for the median — a statistic no formula reaches. The bootstrap's move is to:",
          options: [
            "treat the 40 observed times as a stand-in population and recompute the median on many resamples drawn WITH replacement — the resample medians' scatter prices the wobble",
            "draw 40 fresh samples from the population and report the scatter of their medians",
            "fit a normal curve to the data and read the median's wobble off the curve",
            "shuffle the 40 times WITHOUT replacement and recompute the median many times",
          ],
          correctIndex: 0,
          explanation:
            "The whole method in one line: the sample serves as the stand-in population, and replacement is what creates imaginary samples — the over-representation of some values and omission of others that a genuinely fresh draw would show. Fresh samples are exactly what is unavailable; a fitted bell smuggles back a formula the median does not have; and without replacement every shuffle returns the original data, so the scatter is zero.",
        },
        {
          id: "sc-08-q2",
          prompt: "Why must the resampling happen WITH replacement — what breaks otherwise?",
          options: [
            "Without replacement each resample is the original sample merely shuffled, so the statistic comes out identical every time and the machine reports zero wobble",
            "The random module's seeding only behaves deterministically when draws are replaced",
            "Duplicates are needed to keep the resample's size equal to the sample's size",
            "Without replacement the fences would come out symmetric, and skewed data need skewed fences",
          ],
          correctIndex: 0,
          explanation:
            "n tickets drawn without replacement from n tickets IS the original data, reordered — every imaginary sample identical, every statistic identical, zero scatter. Replacement is the engine: it lets some values appear twice or thrice while others sit out, imitating the luck of a genuinely fresh draw. (Fence symmetry is a separate matter — percentile fences lean, or not, exactly as the data lean.)",
        },
        {
          id: "sc-08-q3",
          prompt:
            "The lesson's nine-run bootstrap produced the interval (14, 26) minutes around an observed median of 18 — 4 minutes of reach downward, 8 upward. The lean happens because:",
          options: [
            "the fences are read off the resample medians' scatter, which leans upward the way the data do — one 41-minute run drags imaginary mornings up more often than down",
            "the bootstrap adds a safety margin on the upper side by convention",
            "a rounding rule in the percentile arithmetic pushes the upper fence outward",
            "the lean is a bug — percentile intervals are symmetric by construction",
          ],
          correctIndex: 0,
          explanation:
            "Percentile fences are data values read off a scatter, and the scatter leans with the data: imaginary mornings frequently draw the 41 (or extra 24s and 26s), while nothing below 12 exists to drag the median down as hard. The lean is the honest part — a bell-based recipe would stamp a symmetric fence onto skewed data and call it confidence.",
        },
      ],

      misconceptions: [
        {
          myth: "The bootstrap creates new data — thousands of resamples means thousands of samples' worth of information.",
          why: "The machine prints histograms of thousands of imaginary samples, and more data looks like more information.",
          reality:
            "Every resample is a reshuffle of the same n numbers: no new mornings, no new streets, no information the study did not already own. What the thousands buy is a clearer VIEW of the wobble implied by the sample — the estimate's accuracy improves; its information does not.",
        },
        {
          myth: "Bootstrapping rescues a small or biased study — resample hard enough and the interval will be honest.",
          why: "The bootstrap produces a confident-looking interval from any dataset, even n = 4, so it feels like it fixes everything.",
          reality:
            "The machine prices random wobble inside the frame, exactly like every fence in Part C: a tilted frame (sc-02) rides along untaxed, and a 4-value sample is a lumpy stand-in for a city — its imaginary samples can never leave those 4 numbers. Garbage in, precisely measured garbage out. The repair for bias is design; the repair for thinness is data.",
        },
        {
          myth: "Duplicates in a resample are a mistake — a proper sample should not contain the same observation twice.",
          why: "Every honest dataset drawn in this course had distinct rows, so a resample with three 14s looks like a bug.",
          reality:
            "Duplicates are the engine: a fresh real sample also over-represents some values by luck. A typical resample omits about 37% of the tickets entirely — that is what imitating fresh luck looks like. Filter the duplicates and you get the beginner exercise's dead world: the original data, reshuffled, zero wobble.",
        },
        {
          myth: "The bootstrap distribution shows what the population looks like.",
          why: "It prints as a histogram, and histograms of samples have meant 'the data's shape' since Part A.",
          reality:
            "It is the scatter OF THE STATISTIC over imaginary redraws — centred near the observed statistic and typically far narrower than the data (a mean's bootstrap distribution shrinks like 1/√n). For the population's shape, look at the sample's histogram, Part A's job; for the estimate's wobble, look here.",
        },
      ],

      takeaways: [
        "When the statistic has no formula — median, percentile, ratio, trimmed mean — resample the sample with replacement: the bootstrap distribution's scatter stands in for the sampling distribution's.",
        "Replacement is the engine: a typical resample reuses about 63% of the tickets and omits about 37% — the over-representation a genuinely fresh sample would show. Without it, every resample is the original data, reshuffled, with zero wobble.",
        "Percentile fences: sort the B resampled statistics and chop out the middle 95% — no bell, no z*, no t*, and fences that lean with the data's skew.",
        "The bootstrap is honest, not magic: it prices wobble inside the frame only — bias rides free (sc-02) — and tiny or dependent samples make lumpy stand-in populations.",
        "Part C's closing checklist, now complete: frame → design → wobble → interval → honest sentence — every number wearing its fences, and every fence confessing what it does not cover.",
      ],
    },
];

// =========================================================================
// PART C ASSESSMENT — six questions, ids sc-as-1 … sc-as-6
// =========================================================================

export const fragCAssessment: StatAssessment = {
  questions: [
    {
      id: "sc-as-1",
      prompt:
        "A logistics study measures order times; long records put the person-to-person spread at σ = 16 minutes. Study A averages a simple random sample of 64 orders; study B averages 256 orders from the same fleet. The two standard errors are:",
      options: [
        "0.25 minutes and 0.0625 minutes — the wobble is σ/n: 16/64 and 16/256, shrinking in direct proportion to the count",
        "2.0 minutes and 1.0 minute — σ/√64 = 16/8 and σ/√256 = 16/16: the sample size sits under a root, so quadrupling the data halves the wobble",
        "2.0 minutes and 0.5 minutes — 256 is four times 64, and four times the data quarters the wobble",
        "16 minutes in both studies — an average wobbles exactly as much as any single order",
      ],
      correctIndex: 1,
      explanation:
        "SE = σ/√n with σ fixed: √64 = 8 and √256 = 16, so 2.0 minutes falls to 1.0 — the pair IS the square-root law, four times the data buying exactly half the steadiness. The 1/n reading would make precision almost free, and quartering the wobble would take 16× the orders — sc-04's price list, read correctly.",
    },
    {
      id: "sc-as-2",
      prompt:
        "A canary deploy reports: 'average page-load time 842 ms, 95% confidence interval (822.4, 861.6)'. At the readout, four readings of that 95% circulate. The one that is actually correct is:",
      options: [
        "There is a 95% probability that the true average page-load time lies between 822.4 and 861.6 ms",
        "95% of page loads complete in 822.4 to 861.6 ms",
        "The procedure that built this band catches the true average in 95% of its uses — this particular band has already caught or missed, and the deploy never learns which",
        "If the canary re-ran the same design, 95% of the new sample averages would land inside 822.4 to 861.6 ms",
      ],
      correctIndex: 2,
      explanation:
        "The true average is a fixed number and this band is finished arithmetic: it caught or missed the moment it was computed, and no probability attaches to a settled fact. The 95% is the method's career catch rate — sc-05's watchmaker. Option 1 rolls dice on a settled fact, option 2 fences the data where the band fences the average, option 4 centres future landings on this study's landing instead of on the truth.",
    },
    {
      id: "sc-as-3",
      prompt:
        "A usability lab times 12 participants on a new checkout flow and reports 'mean completion 94 s ± 1.96·s/√n (95%)', with s computed from the same twelve sessions. The honest repair is:",
      options: [
        "None needed — 1.96 is the 95% number as long as the twelve times look roughly normal",
        "Swap the fence to t*(0.975, 11) = 2.201: the spread is a guess squeezed from the same thin book as the average, and the 1.96 fence delivers about 92.4% while wearing a 95% badge",
        "Discard the study — nothing under n = 30 can carry a confidence interval at all",
        "Keep 1.96 but inflate s by a flat 10% — the t correction is a rule of thumb, not a table",
      ],
      correctIndex: 1,
      explanation:
        "The 1.96 fence is honest only when the spread is known in advance; the data being roughly normal is a different condition entirely. With s estimated from the same 12 sessions, the standardized mean follows t(11), whose 97.5th percentile is 2.201 — sc-06's fat-tail rent, about 12% farther out than 1.96. 'Thirty' is folklore sc-03 already retired: small samples buy honesty with width, never with a broken promise.",
    },
    {
      id: "sc-as-4",
      prompt:
        "A news desk promises '±2 points at 95% confidence' for the share of voters backing a ballot measure, with no prior estimate of the share. The number of interviews the desk must run is:",
      options: [
        "About 500 — two points is a modest promise, and a few hundred interviews always clear it",
        "1,068 — the industry's standard 95% number, whatever margin the desk happened to promise",
        "2,401, because p̂ = 0.5 is the likeliest outcome of a contested race — planners plug in the expected result",
        "2,401, because p̂ = 0.5 is the most divided pot: p̂(1−p̂) peaks at exactly 0.25 there, so n = (1.96/0.02)² × 0.25, rounded up",
      ],
      correctIndex: 3,
      explanation:
        "Planning at 0.5 is insurance, not a forecast: the split-complement product is largest at the most divided pot, so the n it prices — 2,401 at ±2 — is the most any true share could demand. 1,068 is the same arithmetic at ±3 points; the margin sets the bill. And the electorate's size never enters the formula: town or nation, the same interviews — sc-01's promise, now with the algebra visible.",
    },
    {
      id: "sc-as-5",
      prompt:
        "A latency team holds ONE sample of 50 page-load times and needs an honest 95% margin for the 95th percentile — a statistic no formula reaches. The bootstrap's move is:",
      options: [
        "Treat the 50 observed times as a stand-in population: redraw 50 of them with replacement, over and over, recompute the 95th percentile on every redraw, and read the fences off the scatter",
        "Draw many fresh samples of 50 from production traffic and report the scatter of their 95th percentiles",
        "Resample hard enough that the thousands of redraws add thousands of samples' worth of new information to the study",
        "Shuffle the 50 times without replacement many times — every shuffle is a fresh imaginary sample",
      ],
      correctIndex: 0,
      explanation:
        "The sample serves as the stand-in population and replacement is the engine — a typical redraw reuses about 63% of the tickets and omits the rest, imitating the luck of a genuinely fresh draw. Fresh production samples are exactly what is unavailable; shuffling without replacement returns the original 50 every time, zero wobble; and thousands of redraws buy a clearer view of the wobble the 50 numbers already imply — never new information.",
    },
    {
      id: "sc-as-6",
      prompt:
        "A fitness app studies 'average workout length' on users who opted in to analytics tracking — and opt-in users train measurably more often than the typical user. The team quadruples the opt-in sample. What happens to the error?",
      options: [
        "It shrinks like 1/√n — quadrupling the data halves the error, whatever its source",
        "It vanishes once the opt-in sample passes about a thousand users — the size at which polls become representative",
        "The tilt stays exactly as it was: bias is a direction, not a volume, and more data from the same tilted frame measures the wrong value more precisely",
        "It doubles — more data from a biased source amplifies the bias",
      ],
      correctIndex: 2,
      explanation:
        "sc-02's decomposition: total error = wobble + tilt, and data kills only the wobble (MSE = SD²/n + B²). The opt-in tilt — volunteer bias riding on a frame of 'users who could be tracked' — survives quadrupling untouched, so the study's intervals will fence the opt-in mean, precisely, at 95%: precisely wrong. The repair is design, a frame that gives every user a chance — never volume.",
    },
  ],
};

// =========================================================================
// WORKSHOP C — THE MARGIN-OF-ERROR MACHINE
// =========================================================================

export const fragCWorkshop: StatWorkshop = {
  title: "Workshop C — The Margin-of-Error Machine",
  brief:
    "Part C's whole machine in one program. You build a 10,000-delivery population whose true mean is known by construction, run the honest study — a simple random sample of 100, its x̄ and s, the 95% t-interval — and then repeat that study 500 times to count how often the interval caught μ: the 95% promise, audited by the only test that can check it. The same program then runs the pollster's planning arithmetic backwards and prints the 1,068/2,401/9,604 table behind every '±3 points' ever quoted.",
  requirements: [
    "Build the population deterministically: a seeded mixture of 8,500 fast scooter deliveries and 1,500 slower cargo-bike runs — exactly 10,000 values — and freeze its true mean μ and σ before any sampling happens",
    "Draw ONE simple random sample of 100 (its own fixed seed), compute x̄, s and SE = s/√n, build the 95% t-interval x̄ ± t*·SE with t*(0.975, 99) = 1.984, and print whether it caught μ",
    "Repeat the whole study 500 times with a seeded generator and report the empirical coverage — how many of the 500 intervals caught μ — beside the nominal 95%",
    "Print the planning table for a proportion at 95%: the interviews needed for ±3, ±2 and ±1 points, worst case p̂ = 0.5, computed as n = ceil((1.96/m)² × 0.25) — always rounded UP",
    "Close with a verdict line comparing empirical coverage with the nominal level, priced against the audit's own wobble: a 500-study count itself wobbles by about ±2 points",
  ],
  steps: [
    "Seed one generator for the population and build the mixture — scooters as 8 + expovariate(1/10), cargo bikes as 30 + expovariate(1/12), each rounded to 0.1 min — then print μ and σ, the numbers every study is trying to catch",
    "Write one_study(): a simple random sample of 100 via random.sample (the lottery of sc-01, without replacement), then x̄ = mean, s = stdev (the n−1 kind), SE = s/√100, and the interval x̄ ± 1.984·SE; return whether lo ≤ μ ≤ hi",
    "Run one_study() once and print the full story — x̄, s, SE, the interval, caught or not — then run it 500 more times, count the catches, and print the empirical coverage next to the nominal 95.0%",
    "Build the planning table exactly as sc-07 derived it: for m in (0.03, 0.02, 0.01), n = ceil((1.96/m)² × 0.25) — and check your table against the lesson's 1,068 / 2,401 / 9,604",
    "Close with the verdict: 94.8% against 95.0% is not a broken promise but the count's own luck — 500 studies carry about ±2 points of wobble, so the verdict line should price its own uncertainty, sc-05's reading turned on the audit itself",
  ],
  starter:
    "import random\nfrom math import ceil, sqrt\nfrom statistics import mean, stdev\n\nSAMPLE_N, STUDIES, T_STAR, Z_STAR = 100, 500, 1.984, 1.96\n\n# TODO 1: build the population -- exactly 10,000 seeded delivery times:\n#         8,500 scooters   = round(8  + rng.expovariate(1/10), 1)\n#         1,500 cargo bikes = round(30 + rng.expovariate(1/12), 1)\n#         then freeze MU = mean(population), SIGMA = stdev(population)\n# TODO 2: def one_study(): an SRS of 100 via rng.sample (no replacement);\n#         xbar, s, SE = s/sqrt(100); interval xbar +- T_STAR*SE;\n#         return (xbar, lo, hi, lo <= MU <= hi). Run once, print the story.\n# TODO 3: 500 fresh studies from a seeded generator; count the catches;\n#         print the empirical coverage next to the nominal 95.0%\n# TODO 4: planning table: n = ceil((Z_STAR/m)**2 * 0.25) for m in (0.03, 0.02, 0.01)\n# TODO 5: verdict line: empirical vs nominal 95% -- and remember the\n#         500-study count itself wobbles by about +/-2 points\n",
  solution:
    "import random\nfrom math import ceil, sqrt\nfrom statistics import mean, stdev\n\n# --- the population: 10,000 delivery times, built once, deterministically ---\n# a mixture a courier firm would recognise: 8,500 scooter runs (fast, with a\n# small tail of bad-luck minutes) and 1,500 cargo-bike runs (slower, longer\n# tail) -- a wall with a tail, the shape real delivery data always has.\nPOP_N, SAMPLE_N, STUDIES = 10_000, 100, 500\nT_STAR = 1.984          # t*(0.975, 99) -- sc-06's fence at n = 100 (df = 99)\nZ_STAR = 1.96           # the 95% fence when planning a share\n\npop_rng = random.Random(100)\nscooters = [round(8 + pop_rng.expovariate(1 / 10), 1) for _ in range(8_500)]\ncargo = [round(30 + pop_rng.expovariate(1 / 12), 1) for _ in range(1_500)]\npopulation = scooters + cargo\nMU, SIGMA = mean(population), stdev(population)\n\nprint(\"THE MARGIN-OF-ERROR MACHINE\")\nprint(f\"population: {len(population):,} delivery times\")\nprint(f\"true mean mu = {MU:.2f} min   population sigma = {SIGMA:.2f} min\")\nprint()\n\n# --- one honest study: a simple random sample of 100, fenced the t way ---\nstudy_rng = random.Random(500)\n\ndef one_study():\n    sample = study_rng.sample(population, SAMPLE_N)\n    xbar, s = mean(sample), stdev(sample)\n    se = s / sqrt(SAMPLE_N)\n    lo, hi = xbar - T_STAR * se, xbar + T_STAR * se\n    return xbar, s, lo, hi, lo <= MU <= hi\n\nxbar, s, lo, hi, caught = one_study()\nprint(f\"ONE STUDY (n = {SAMPLE_N}, simple random sample)\")\nprint(f\"  xbar = {xbar:.2f} min   s = {s:.2f} min   SE = {s / sqrt(SAMPLE_N):.3f} min\")\nprint(f\"  95% t-interval (t* = {T_STAR}, df = 99): ({lo:.2f}, {hi:.2f}) min\")\nprint(f\"  caught the true mean: {caught}\")\nprint()\n\n# --- the career: 500 studies, one count ---\nresults = [one_study() for _ in range(STUDIES)]\ncaught_n = sum(1 for *_, hit in results if hit)\ncoverage = caught_n / STUDIES\nlo_xbar = min(r[0] for r in results)\nhi_xbar = max(r[0] for r in results)\nprint(f\"THE CAREER: {STUDIES} studies, each a fresh SRS of {SAMPLE_N}\")\nprint(f\"  intervals that caught mu: {caught_n} of {STUDIES}\")\nprint(f\"  empirical coverage: {coverage:.1%}   nominal level: 95.0%\")\nprint(f\"  the {STUDIES} sample means ranged {lo_xbar:.2f} to {hi_xbar:.2f} min -- the wobble, made visible\")\nprint()\n\n# --- the planning table: the 1,067 story in code (a share at 95%) ---\nprint(\"PLANNING TABLE: a proportion at 95%, worst case p = 0.5, rounded UP\")\nfor m in (0.03, 0.02, 0.01):\n    n = ceil((Z_STAR / m) ** 2 * 0.25)\n    print(f\"  margin +/-{m * 100:.0f} points -> n = {n:,} interviews\")\nprint()\n\n# --- the verdict: coverage vs the badge, with the audit's own wobble priced ---\nwobble = sqrt(0.95 * 0.05 / STUDIES)      # the wobble a 500-study audit can show\nif abs(coverage - 0.95) <= 2 * wobble:\n    note = \"within the wobble 500 studies can show, the 95% badge is honest\"\nelse:\n    note = \"outside the wobble 500 studies can show, audit the machine\"\nprint(f\"VERDICT: empirical coverage {coverage:.1%} vs nominal 95.0% -- {note}\")\n",
  expectedOutput:
    "THE MARGIN-OF-ERROR MACHINE\npopulation: 10,000 delivery times\ntrue mean mu = 21.66 min   population sigma = 13.38 min\n\nONE STUDY (n = 100, simple random sample)\n  xbar = 22.74 min   s = 14.17 min   SE = 1.417 min\n  95% t-interval (t* = 1.984, df = 99): (19.93, 25.55) min\n  caught the true mean: True\n\nTHE CAREER: 500 studies, each a fresh SRS of 100\n  intervals that caught mu: 474 of 500\n  empirical coverage: 94.8%   nominal level: 95.0%\n  the 500 sample means ranged 18.28 to 25.63 min -- the wobble, made visible\n\nPLANNING TABLE: a proportion at 95%, worst case p = 0.5, rounded UP\n  margin +/-3 points -> n = 1,068 interviews\n  margin +/-2 points -> n = 2,401 interviews\n  margin +/-1 points -> n = 9,604 interviews\n\nVERDICT: empirical coverage 94.8% vs nominal 95.0% -- within the wobble 500 studies can show, the 95% badge is honest",
  concepts: [
    "simple random sampling without replacement",
    "standard error of the mean",
    "95% t-interval with estimated spread",
    "empirical vs nominal coverage",
    "sample-size planning for a proportion",
    "rounding up (never underpowering)",
  ],
};
