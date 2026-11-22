/**
 * PART E — BAYES AND HONEST INFERENCE, fragment 4 (the finisher, chunk SC-E4):
 * lessons se-07 and se-08 + the part assessment + workshop.
 *
 * se-07 is the course's trap lesson: extreme first performances are part luck,
 * and luck does not repeat. The praised rookie's sophomore slump, the small
 * hospitals that occupy both tails of every league table, the auction the
 * winner always regrets (Capen's oil leases: the average winning bid in this
 * lesson's simulation is 124.5M for a 100M tract, regretted in essentially
 * every auction), and the flight instructor whose scolding "worked" — one
 * mechanism, shrinkage, quantified with a fixed-seed simulation (reliability
 * 0.5 halves every gap: 76.8 → 65.0, 26.1 → 39.8) and cured by pooling.
 *
 * se-08 is the COURSE FINALE: the three schools side by side (error rates,
 * updated belief, evidence ratios — one likelihood, three contracts), the
 * p-hacking machine named part by part with the pre-registration cure, the
 * false-discovery arithmetic that makes se-07's curse a population-scale
 * fact (47.4% luck among winners at 10% prevalence and 50% power; 69.3% with
 * five sneaky looks), the honest vocabulary ("compatible with", intervals
 * over point estimates, the closing not-known sentence) — and the eight-step
 * checklist walked end-to-end on the course's own numbers: sd-11's checkout
 * test (p = 0.022, lift +0.98 pp, CI [+0.14, +1.81], the guardrail veto) and
 * Workshop A's courier portraits (medians 25.5 vs 26.0, IQRs 15.5 vs 5.0).
 *
 * Every Python output below is the real stdout of the snippet, produced by
 * running it on CPython (chunk-protocol amendment to the master brief).
 */
import type { StatAssessment, StatLesson, StatWorkshop } from "@/lib/statscourse/types";
import { flowDiagram, venn } from "@/lib/mathcourse/svgfig";

export const fragE4: StatLesson[] = [
    // =========================================================================
    // se-07 — REGRESSION TO THE MEAN AND THE WINNER'S CURSE
    // =========================================================================
    {
      slug: "se-07",
      title: "Regression to the Mean and the Winner's Curse",
      minutes: 30,
      summary:
        "Extreme first performances are part luck, and luck does not book return engagements — so the day after the award is always closer to average. The sophomore slump, the small hospitals that occupy both tails of the league table, the bidder who regrets winning: one mechanism, and the shrinkage that cures it.",
      objectives: [
        "Explain why an extreme first performance is part luck, and why the luck does not repeat — the sophomore slump as arithmetic, not character",
        "Predict a second measurement with the shrink rule — mean + r × (first − mean) — and say why the reliability r is the shrink factor",
        "Diagnose the winner's curse: why the top pick of any contest of noisy estimates is systematically overestimated, and why pooling is the cure",
        "Spot the mirror trap: the praised performer drops and the scolded one improves with no intervention at all",
        "Audit a league table for small-denominator extremes before believing either tail",
      ],
      prerequisites: ["se-06"],

      analogy: {
        scene:
          "Every autumn the county fair crowns a Pie of the Year. The winning baker's photograph goes up on the bakery wall, and for a few weeks the queue stretches down the block. But the regulars know what happens next spring: the same baker, the same recipe, the same oven produces a very good pie — and the queue is shorter. Nobody slacked. The truth is that the winning entry was the baker's steady skill PLUS a lucky morning: the cherries that week were unusually sweet, the oven happened to hold its heat through the middle, and the judge with the sweet tooth got to the table early. The ribbon was pinned on the pie, not on the parts, and only one of those parts shows up again next spring.",
        bridge:
          "An extreme result is always two things wearing one number: the part that will repeat (skill, quality, truth) and the part that will not (that morning's luck). This lesson is about the day after the award — why the winners come back to the pack, why the losers quietly climb, and why whoever bids the most for anything tends to regret the handshake.",
      },

      intuition: [
        "Every performance you have ever seen graded — a rookie's first season, a restaurant's best month, one brilliant exam — is a blend: the part that belongs to the performer and the part that belonged to that day. When you pick the most extreme performers, you are not just picking talent; you are picking the people whose day-luck also happened to point the same way, because topping any list takes both. Luck has no memory. Next season, next month, the next exam redraws it from scratch, so the extreme performer's next result is their steady self plus a fresh, ordinary helping of luck — which lands closer to the pack. The praised rookie's 'slump' needs no story about fame, pressure, or complacency: it was never mostly talent at the top of the list, and the arithmetic hands back the drop for free.",
        "Now run the same logic on the lists you actually meet at work. Rank hospitals by one month of bad outcomes and the top of the 'most dangerous' table fills with small ones — not because small hospitals are worse, but because a handful of cases swings their monthly numbers wildly while a big hospital's month barely moves. The bottom of the 'best' table fills with small ones too, for the same reason: tiny denominators wobble hard in BOTH directions, and a league table is a machine for selecting wobble. This is also why the most dangerous stretch of highway always looks safer after the cameras go in, and why the pilot who flew terribly last week flies better this week no matter what you said to him: both tails drift inward, because both tails were part luck.",
        "The harshest version of the trick strikes whoever wins a contest of estimates. Twelve companies each appraise what an oil tract is worth; each estimate is honest on average but wobbly; each company bids what it believes. Who wins? The highest bidder — which means, almost always, the company whose wobble pointed UP this time. The winner is not the best judge of value; the winner is the luckiest overestimator, and the winning bid is therefore too high as a matter of arithmetic, not of bad luck. The same curse catches the manager who hires off the single best interview, the fund that had the best year, the ad that won the creative bake-off: selecting the maximum of noisy estimates builds the overestimate into the prize itself.",
        "And here is the trap set for the well-meaning coach. A flight instructor praises a trainee after a beautiful landing; the next landing is worse. Another trainee flies terribly, gets scolded; the next flight improves. Any reasonable instructor concludes that praise softens pilots and scolding sharpens them — and the conclusion is wrong, because extremes simply drift back toward each person's average. The cure for all of it is the same quiet move: shrink. Predict the second result as a mix of the first result and the crowd's average, weighted by how repeatable the contest is, and you will be right more often than the naive forecast — the same pooling instinct that makes a season-opening forecast closer to last year's standings than to one extraordinary week.",
      ],

      terminology: [
        {
          term: "Regression to the mean",
          plain: "extreme results drift back toward the average when measured again, because the luck in them does not repeat.",
          formal:
            "The tendency of a second measurement, conditional on an extreme first, to lie closer to the distribution's centre: whenever the first measurement is imperfectly repeatable, E[Y | X extreme] is less extreme than X.",
        },
        {
          term: "Reliability",
          symbol: "r",
          plain: "how much of a measurement's spread is the repeatable part — the share that carries over to the next measurement.",
          formal:
            "The correlation between repeated measurements of the same units; equals the share of variance that is signal, and (with equal spreads) is exactly the factor by which an extreme first measurement shrinks in the prediction of the second.",
        },
        {
          term: "Selection of extremes",
          plain: "picking the winners or losers of a noisy ranking — which quietly selects for luck as much as for merit.",
          formal:
            "Conditioning on an extreme order statistic of a noisy measurement, which enriches the selected set with the measurement's random component and biases any follow-up measurement toward the mean.",
        },
        {
          term: "Winner's curse",
          plain: "whoever wins a bidding contest of noisy estimates tends to have overestimated — the prize is systematically worth less than the winning number.",
          formal:
            "In common-value settings, the winning bid exceeds the item's true value on average, because the maximum of several unbiased but noisy estimates is biased upward as an estimate of the value — regression to the mean, run on the buyer instead of the performer.",
        },
        {
          term: "Shrinkage",
          plain: "the cure: pull extreme estimates partway toward the crowd's average before trusting them — the middle is usually closer to the truth than the extreme is.",
          formal:
            "Improving predictions by conditioning partly on the population mean (pooling information across units); the optimal shrink factor for predicting a second measurement equals the reliability r — the same move as Bayesian pooling, where yesterday's posterior (se-01) pulls today's extreme estimate back toward the crowd.",
        },
      ],

      visuals: [
        {
          kind: "graph",
          spec: {
            xMin: -3,
            xMax: 3,
            yMin: -3,
            yMax: 3,
            curves: [
              {
                expr: "x",
                label: "the no-luck fantasy: second season = first season",
                color: "#0ea5e9",
                dashed: true,
              },
              {
                expr: "r * x",
                label: "the honest forecast: second season = r × first season",
                color: "#7c3aed",
              },
            ],
            params: [
              {
                name: "r",
                label: "reliability r (how repeatable the contest is)",
                min: 0.1,
                max: 0.9,
                step: 0.05,
                initial: 0.6,
              },
            ],
            points: [
              { x: 2.4, y: 1.44, label: "the praised rookie: +2.4 → +1.44" },
              { x: -2.1, y: -1.26, label: "the scolded pilot: −2.1 → −1.26" },
            ],
            vLines: [{ x: 1.28, label: "top decile edge (+1.28)", dashed: true }],
            caption:
              "Both axes in distance-from-average units. The dashed line is the fantasy that a performance repeats exactly; the violet line is the honest forecast, and its slope is r. Drag r down to 0.2 (a noisy contest) and even a +2.4 rookie is forecast barely above the pack; drag it to 0.9 and almost everything repeats. The two marked points sit on the line at r = 0.6 — this lesson's running example. Regression to the mean is not a force; it is this line being flatter than the fantasy.",
          },
        },
        {
          kind: "lab",
          lab: "correlation",
          title: "Drag the cloud apart: watch r become the shrink factor",
        },
      ],

      derivation: {
        title: "The day after the award, quantified",
        intro:
          "One simulation, one fixed seed, every number visible. A thousand riders take the same two-part test one week apart: each has a steady skill, and each sitting adds fresh day-luck. We pin the award on the top tenth of the first sitting, then watch what the same riders do a week later.",
        steps: [
          {
            do: "Write the model: a first score is steady skill plus that day's luck, and the second sitting adds FRESH luck.",
            math: "X = T + E₁ · Y = T + E₂ · E₁ and E₂ unrelated, both averaging zero",
            why: "Two kinds of ingredient, one number on the scoreboard — the whole lesson lives inside this split.",
          },
          {
            do: "Ask how much of the first score's spread is skill — the reliability of the sitting.",
            math: "reliability r = σ²_T ÷ (σ²_T + σ²_E) = 100 ÷ 200 = 0.50",
            why: "With skill spread 10 and luck spread 10, the variance splits evenly: half the first score's spread is repeatable, half is borrowed.",
          },
          {
            do: "Hold the award ceremony: take the top decile of the first sitting. Their average first score is 76.8 against a population of 50.3.",
            math: "top 100 of 1,000: x̄_top = 76.8 · gap above the pack = +26.5",
            why: "Topping a list of a thousand selects for skill AND for a positive draw of that day's luck — the luck requirement grows with how extreme the cut is.",
          },
          {
            do: "Predict the winners' second sitting: their skill carries over; their day-luck was only borrowed.",
            math: "predicted ȳ_top = 50.3 + 0.50 × 26.5 = 63.6",
            why: "Half the gap was luck, and luck averages zero next week: the second sitting keeps only the skill half of the winners' lead.",
          },
          {
            do: "Run it (seed 11) and read the one-line shrinkage — then look at the mirror tail.",
            math: "top: 76.8 → 65.0 (shrink 0.55) · bottom: 26.1 → 39.8 (shrink 0.43)",
            why: "Both tails drift inward toward 50.3, and the simulated shrink factors wobble around the theoretical 0.50 exactly as a finite sample should (the two sittings correlate at 0.524).",
          },
          {
            do: "State the law in distance-from-average units — sd-08's slope formula with both columns standardized.",
            math: "predicted z₂ = r × z₁ (the least-squares slope of standardized scores is r)",
            why: "sd-08 gave slope = r × (s_y ÷ s_x); standardizing both columns makes s_y ÷ s_x = 1, so the slope IS r — regression to the mean is the least-squares line wearing standardized clothes.",
          },
        ],
        result:
          "Predicted second = mean + r × (first − mean). With reliability 0.5, the award winners' +26.5 gap becomes +13.2 — not because they cooled off, but because half the gap was never theirs. r is the shrink factor, both tails drift inward, and the same arithmetic, pointed at the buyer instead of the performer, is the winner's curse.",
      },

      examples: [
        {
          title: "Example 1 — The rookie's second season, priced before it happens",
          problem:
            "A league averages 12.0 points per game with a spread of 4.0, and year-to-year scoring correlates at r = 0.6. The rookie of the year scored 21.6. What is the honest forecast for his second season — and the honest spread around that forecast?",
          steps: [
            { do: "Measure the rookie's distance from the pack.", math: "z = (21.6 − 12.0) ÷ 4.0 = +2.4" },
            { do: "Shrink by the reliability: only the repeatable part survives a second season.", math: "predicted z = 0.6 × 2.4 = +1.44 → 12.0 + 1.44 × 4.0 = 17.8 ppg" },
            { do: "Price the unrepeatable part: the luck that does not come back is the forecast's wobble.", math: "wobble = 4.0 × √(1 − 0.6²) = 3.2 → 95% range ≈ [11.5, 24.0]" },
          ],
          answer:
            "17.8 points per game — still a star, no longer a miracle — with honest wobble of ±6.3 at 95%: anywhere from league-average to a repeat performance. A pundit forecasting the full 21.6 is forecasting that last season's luck shows up twice; the arithmetic says it does not. And when the 17.8 arrives, the sports pages will reach for stories about pressure and defenses — the mechanism needs none of them.",
          check: {
            code: "import math\nMEAN, SD, R = 12.0, 4.0, 0.6\nrookie = 21.6\nz = (rookie - MEAN) / SD\npred = MEAN + R * z * SD\nwobble = SD * math.sqrt(1 - R ** 2)\nprint(f'rookie season: {rookie} ppg = {z:+.1f} sd from the league mean of {MEAN}')\nprint(f'predicted second season: {MEAN} + {R} x {z:.1f} x {SD} = {pred:.1f} ppg')\nprint(f'honest prediction spread: {wobble:.1f} ppg -> 95% range [{pred - 1.96 * wobble:.1f}, {pred + 1.96 * wobble:.1f}]')",
            output: "rookie season: 21.6 ppg = +2.4 sd from the league mean of 12.0\npredicted second season: 12.0 + 0.6 x 2.4 x 4.0 = 17.8 ppg\nhonest prediction spread: 3.2 ppg -> 95% range [11.5, 24.0]",
            note: "The shrink rule and its residual wobble: the forecast is 17.8, and the ±2·wobble band comes from the luck share that never repeats.",
          },
        },
        {
          title: "Example 2 — The auction the winner always regrets",
          problem:
            "Twelve companies bid for one offshore tract. Its true value is 100M; each company's estimate is the truth plus unrelated noise of spread 15M, and each bids its estimate. Ten thousand such auctions (seed 5): what does the winner pay, and what does the winner earn?",
          steps: [
            { do: "Every estimate is honest on average — no villain anywhere in the story.", math: "E[estimate] = 100 for each of the 12 bidders" },
            { do: "But the winning bid is the MAXIMUM of twelve estimates — and the max of noisy estimates is not an honest estimate.", math: "winner = max of 12 wobbles → the winner is disproportionately the one whose noise pointed up" },
            { do: "Simulate ten thousand auctions and read the winner's account.", math: "average winning bid 124.5M → average winner profit −24.5M per auction" },
            { do: "Notice how total the curse is: with twelve bidders, at least one estimate points up in essentially every auction.", math: "P(winner regrets it) ≈ 100% · median profit −23.9M" },
          ],
          answer:
            "The average winner pays 124.5M for something worth 100M and loses 24.5M per auction; the median winner loses 23.9M, and the winner regrets the day in essentially every auction. Nobody bid stupidly — everyone bid honestly — the curse is in the selection. This is Capen, Clapp and Campbell's famous finding about 1970s oil-lease auctions: the companies that won the most leases earned the worst returns. The cure is to shrink the bid toward the pack (exercise 3 prices it), which is exactly what experienced bidders learned to do after losing money first.",
          check: {
            code: "import random, statistics\nrandom.seed(5)\nAUCTIONS, BIDDERS, TRUE, NOISE = 10000, 12, 100.0, 15.0\nwinning, profits = [], []\nfor _ in range(AUCTIONS):\n    bids = [TRUE + random.gauss(0, NOISE) for _ in range(BIDDERS)]\n    winning.append(max(bids))\n    profits.append(TRUE - max(bids))\nprint(f'{AUCTIONS:,} common-value auctions, {BIDDERS} bidders, true value {TRUE:.0f}M')\nprint(f'average winning bid: {statistics.mean(winning):.1f}M (the average estimate was {TRUE:.0f}M)')\nprint(f'winner average profit: {statistics.mean(profits):+.1f}M per auction')\nprint(f'share of auctions the winner regrets: {sum(1 for pr in profits if pr < 0) / AUCTIONS:.1%}')\nprint(f'median winning bid: {statistics.median(winning):.1f}M -> median profit {TRUE - statistics.median(winning):+.1f}M')",
            output: "10,000 common-value auctions, 12 bidders, true value 100M\naverage winning bid: 124.5M (the average estimate was 100M)\nwinner average profit: -24.5M per auction\nshare of auctions the winner regrets: 100.0%\nmedian winning bid: 123.9M -> median profit -23.9M",
            note: "The winner's curse is structural: honest estimates in, honest bids out, and the average winner still overpays by a quarter of the noise-times-1.63 that the maximum of twelve draws carries.",
          },
        },
      ],

      programming: {
        intro:
          "The league table is where this lesson meets your job: 500 hospitals, one month of readmission data, and the same 14% truth inside every single one of them. Rank them, look at who occupies the tails, then look again next month — the whole mechanism, run in public. This is Howard Wainer's small-schools finding (the 'most dangerous equation' in statistics, as he called it) wearing hospital gowns: the tails of any per-unit league table belong to the smallest units, and both tails regress.",
        code: "import random, statistics\nrandom.seed(23)\nTRUE = 0.14                            # every hospital's true 30-day readmission rate\nsizes = [60] * 250 + [600] * 250       # 250 small hospitals, 250 large (discharges/month)\ndef month():\n    return [sum(random.random() < TRUE for _ in range(n)) / n for n in sizes]\nm1, m2 = month(), month()\nworst = sorted(range(500), key=lambda i: -m1[i])[:10]\nbest = sorted(range(500), key=lambda i: m1[i])[:10]\nprint('the league table: one month of readmissions, same 14% truth everywhere')\nprint(f'worst 10: {sum(i < 250 for i in worst)} small / {sum(i >= 250 for i in worst)} large')\nprint(f'best 10:  {sum(i < 250 for i in best)} small / {sum(i >= 250 for i in best)} large')\nprint(f'worst-10 mean rate: month 1 {statistics.mean(m1[i] for i in worst):.1%} -> month 2 {statistics.mean(m2[i] for i in worst):.1%}')\nprint(f'best-10 mean rate:  month 1 {statistics.mean(m1[i] for i in best):.1%} -> month 2 {statistics.mean(m2[i] for i in best):.1%}')\nprint(f'month-1 wobble: small sd {statistics.pstdev(m1[:250]):.1%}, large sd {statistics.pstdev(m1[250:]):.1%}')",
        output: "the league table: one month of readmissions, same 14% truth everywhere\nworst 10: 10 small / 0 large\nbest 10:  10 small / 0 large\nworst-10 mean rate: month 1 25.0% -> month 2 14.7%\nbest-10 mean rate:  month 1 5.5% -> month 2 14.2%\nmonth-1 wobble: small sd 4.6%, large sd 1.4%",
        explanation: [
          "Every hospital is identical on the inside (the 14% truth); the only difference is throughput — and the small hospitals' month-to-month spread is 4.6% against the large hospitals' 1.4%, a 3.3× wobble ratio that follows the square-root rule from Part C.",
          "The tails are the wobble, on display: all ten 'worst' and all ten 'best' hospitals are small. Small denominators swing to both extremes, and a league table's job — ranking — is exactly the selection that catches the swing.",
          "Next month the same hospitals average 14.7% and 14.2%: both tails collapse onto the 14% truth without a single quality programme, exactly as the shrink rule predicts (mean + r × (extreme − mean), with r small when the month is this noisy).",
        ],
      },

      practiceConnection: {
        title: "Where the day after the award runs your dashboards",
        body: [
          "Any organization that ranks, rewards, or buys at the extremes meets this weekly. School league tables: Wainer's analysis of Pennsylvania schools found small schools over-represented at BOTH ends of the attainment table — the 'best school in the state' and the worst were both usually tiny, for exactly the reason this lesson's hospital table shows. A/B programmes at scale: the winning variants of a hundred parallel experiments are enriched with luck, which is why sophisticated platforms discount post-experiment lift projections (the next lesson prices the discount). Projection systems: baseball's Marcel projections deliberately shrink a player's early-season numbers toward the league's and the player's own history — the opening forecast IS a shrinkage forecast, and it beats the raw small sample it corrects.",
          "Insurance has run on the cure for a century: credibility theory splits every policyholder's premium between their own short history and the pool's average, with the weight on their own history growing exactly as their exposure grows — shrinkage as an actuarial science. And every mutual-fund advertisement carries the regulatory line 'past performance does not guarantee future results': regression to the mean translated into legalese, required by law because the funds at the top of any one-year table are, partly, the ones whose luck pointed up — se-07's mechanism, printed in eight-point type.",
        ],
        usedBy: [
          "school league tables (Wainer's small-schools analysis)",
          "A/B testing programmes at scale",
          "insurance credibility pricing",
          "sports projection systems (Marcel-style shrinkage)",
          "mutual-fund performance disclaimers",
        ],
      },

      exercises: [
        {
          id: "se-07-e1",
          tier: "beginner",
          title: "The city's most dangerous intersections",
          prompt:
            "A city identifies its 10 most dangerous intersections from last year's accident counts, installs red-light cameras at all 10, and reports proudly that accidents at those intersections fell 34% this year. In 3-4 sentences: (a) name the rival explanation the report ignores, (b) say what the honest comparison group would be, and (c) explain why a drop is expected at those intersections even if the cameras do nothing at all.",
          hint: "The 10 intersections were selected BECAUSE their count was extreme — what happens to extreme counts the next time they are measured?",
          solution: {
            approach:
              "Ask what the cameras have in common with every other treatment applied to an extreme group: the group was chosen partly for its worst luck, and next year's luck is drawn fresh.",
            steps: [
              { do: "Name the selection: 'most dangerous' means the highest count of a noisy number.", math: "selected on X = safety + that year's bad luck" },
              { do: "Name the mechanism: the bad luck does not repeat; next year's count is pulled toward the intersection's typical level.", math: "E[next year] = mean + r × (this year − mean), with r < 1" },
              { do: "Name the honest comparison: similar high-count intersections left untreated, read the same year.", math: "camera effect ≈ (treated change) − (untreated change)" },
            ],
            answer:
              "(a) Regression to the mean: the 10 'most dangerous' intersections are, partly, the unluckiest, and extreme counts fall back toward typical even with no intervention — a 34% drop at the extremes is roughly what re-measurement alone produces. (b) Ten similar high-count intersections left untreated (or all intersections' before-and-after, not just the worst ten's). (c) Only the difference between the treated and untreated change carries information about cameras; the treated group's raw drop is mostly the mirror of how it was selected.",
          },
        },
        {
          id: "se-07-e2",
          tier: "intermediate",
          title: "The top rep, the PIP, and the mirror",
          prompt:
            "Quarterly sales at your company average 240k with a spread of 60k, and quarter-to-quarter sales correlate at r = 0.55. Your top rep just posted 372k and got the spotlight; another posted 132k and was put on a performance improvement plan (PIP). Compute the honest forecast for each rep's next quarter, the expected drift for each with no intervention at all, and write the one-sentence warning the sales director needs before the PIP takes credit for the improvement.",
          hint: "Forecast in raw units: mean + r × (z × sd) — and remember the mirror works in both directions.",
          solution: {
            approach:
              "Use the shrink rule in raw units for both tails, then compare each person's expected drift against the story the intervention will tell about it.",
            steps: [
              { do: "The spotlight rep: 372k is +2.2 sd above the pack.", math: "forecast = 240 + 0.55 × 2.2 × 60 = 312.6k" },
              { do: "The PIP rep: 132k is −1.8 sd below the pack.", math: "forecast = 240 + 0.55 × (−1.8) × 60 = 180.6k" },
              { do: "The drift, with nothing done to either person: the star falls 59.4k, the PIP rep rises 48.6k.", math: "top: 312.6 − 372 = −59.4k · PIP: 180.6 − 132 = +48.6k" },
            ],
            answer:
              "Spotlight rep: forecast 312.6k — down 59.4k from the spotlight quarter. PIP rep: forecast 180.6k — up 48.6k from the PIP quarter, arriving on schedule with or without the plan. The warning: if the director credits the PIP for the improvement, the spotlight will get blamed for the star's equally mechanical drop one quarter later — judge interventions against a comparison group, never against the drift that was already coming.",
            check: {
              code: "MEAN, SD, R = 240.0, 60.0, 0.55\ntop, bottom = 372.0, 132.0\nzt, zb = (top - MEAN) / SD, (bottom - MEAN) / SD\nprint(f'top rep: {top:.0f}k = {zt:+.1f} sd -> predicted next quarter {MEAN + R * zt * SD:.1f}k')\nprint(f'PIP rep: {bottom:.0f}k = {zb:+.1f} sd -> predicted next quarter {MEAN + R * zb * SD:.1f}k')\nprint(f'expected drift with NO intervention: top {R * zt * SD - (top - MEAN):+.1f}k, PIP {R * zb * SD - (bottom - MEAN):+.1f}k')",
              output: "top rep: 372k = +2.2 sd -> predicted next quarter 312.6k\nPIP rep: 132k = -1.8 sd -> predicted next quarter 180.6k\nexpected drift with NO intervention: top -59.4k, PIP +48.6k",
            },
          },
        },
        {
          id: "se-07-e3",
          tier: "advanced",
          title: "Shading the bid: pricing the cure",
          prompt:
            "You are one of 12 bidders for tracts whose true value is 100M; every bidder's estimate is the truth plus unrelated noise of spread 15M. Simulate 20,000 auctions (seed 3) under three regimes: (1) everyone bids their estimate; (2) only you shade to 0.8 × your estimate while your 11 rivals stay naive; (3) the whole market shades to 0.8 × its estimates. For each regime report the average price paid, how often you win, and your average profit per auction. Then explain in two sentences why lone shading 'wins by not winning,' and what the whole-market regime reveals about who kept the curse's profits all along. (Starter below.)",
          hint: "A lower bid changes two things at once: how often you win, and which auctions those are — the ones you stop winning are exactly the ones where your estimate was the lucky high one.",
          starter:
            "import random, statistics\nrandom.seed(3)\nAUCTIONS, BIDDERS, TRUE, NOISE, K = 20000, 12, 100.0, 15.0, 0.8\n# TODO: auction(mult_all, mult_you): everyone bids mult_all x estimate except\n#       bidder 0 (you) bids mult_you x estimate; track price, your wins, your profit\n# TODO: run the three regimes and print price / your wins / your profit per auction\n",
          solution: {
            approach:
              "The auction's price is set by whichever bid is highest, so shading changes two things at once — how often you win, and how expensive your wins are. Simulate the three regimes on the same seed and read the three-way trade.",
            steps: [
              { do: "Regime 1, naive: you win about 1 in 12 auctions and lose on nearly every win.", math: "price 124.4M · you win 1,683 · your profit −2.046M per auction" },
              { do: "Regime 2, you alone shade: you all but stop winning — the wins you give up were the lucky-estimate ones.", math: "price 123.7M · you win 27 · your profit −0.015M per auction" },
              { do: "Regime 3, the market shades: the price falls to roughly the truth and profit turns (barely) positive.", math: "price 99.6M · you win 1,680 · your profit +0.021M per auction" },
              { do: "Read the three lines together: the seller was the curse's beneficiary all along.", math: "−24.5M per naive win → price ≈ truth when bidders condition on winning" },
            ],
            answer:
              "Lone shading is a shield, not a sword: with rivals naive, the only auctions you still win are those where your own estimate was extreme anyway — you win 27 times in 20,000 and nearly stop losing (−0.015M per auction, still slightly negative because 0.8 is just above the break-even shade at 12 bidders). Market-wide shading drops the average price to 99.6M against a true 100M, turning the winners' collective loss into a near-break-even +0.02M: the curse was a transfer to the seller, and disciplined bidders simply stop paying it. Capen's teams learned this by losing money first; your simulation learns it for free.",
            check: {
              code: "import random, statistics\nrandom.seed(3)\nAUCTIONS, BIDDERS, TRUE, NOISE, K = 20000, 12, 100.0, 15.0, 0.8\ndef auction(mult_all, mult_you):\n    price, your_wins, your_profit = 0.0, 0, 0.0\n    for _ in range(AUCTIONS):\n        est = [TRUE + random.gauss(0, NOISE) for _ in range(BIDDERS)]\n        bids = [e * (mult_you if i == 0 else mult_all) for i, e in enumerate(est)]\n        winner = max(range(BIDDERS), key=lambda i: bids[i])\n        price += bids[winner]\n        if winner == 0:\n            your_wins += 1\n            your_profit += TRUE - bids[0]\n    return price / AUCTIONS, your_wins, your_profit / AUCTIONS\nprint(f'{AUCTIONS:,} auctions, {BIDDERS} bidders, true value {TRUE:.0f}M, estimate noise {NOISE:.0f}M')\nfor label, a, y in [('everyone bids their estimate', 1.0, 1.0),\n                    ('only you shade to 0.8 x estimate', 1.0, K),\n                    ('the whole market shades to 0.8 x', K, K)]:\n    price, wins, profit = auction(a, y)\n    print(f'{label:34s}: price {price:6.1f}M | you win {wins:5d} | your profit {profit:+.3f}M/auction')",
              output: "20,000 auctions, 12 bidders, true value 100M, estimate noise 15M\neveryone bids their estimate      : price  124.4M | you win  1683 | your profit -2.046M/auction\nonly you shade to 0.8 x estimate  : price  123.7M | you win    27 | your profit -0.015M/auction\nthe whole market shades to 0.8 x  : price   99.6M | you win  1680 | your profit +0.021M/auction",
            },
          },
        },
      ],

      quiz: [
        {
          id: "se-07-q1",
          prompt:
            "The league's most praised rookie scored 21.6 points a game when the league averaged 12.0 (spread 4.0), and year-to-year scoring correlates at r = 0.6. His honest second-season forecast is closest to:",
          options: [
            "21.6 — elite form is elite form, and the correlation is irrelevant to a player this good",
            "17.8 — the rookie season was talent plus a hot run of luck, and only the talent repeats: 12.0 + 0.6 × 2.4 × 4.0",
            "12.0 — regression to the mean means everyone comes back to average eventually",
            "24.0 — a season like that builds confidence, and confidence compounds",
          ],
          correctIndex: 1,
          explanation:
            "The shrink rule: predicted distance from the pack = r × actual distance = 0.6 × 2.4 = +1.44, which is 17.8 points. The top option forecasts that luck repeats; the 12.0 option over-corrects — regression pulls toward the mean by r, not all the way to it. The sophomore slump is arithmetic, not character.",
        },
        {
          id: "se-07-q2",
          prompt:
            "One month of readmission data puts ten small hospitals at the top of the 'worst' table and ten small hospitals at the bottom of the 'best' table. Small hospitals dominate BOTH tails because:",
          options: [
            "Small hospitals employ both the worst and the best staff — the tails reflect a real quality spread",
            "Small denominators wobble more — a few unlucky or lucky cases swing a small hospital's rate to either extreme, and a league table's ranking is exactly the selection that catches the swing",
            "Large hospitals are better at both treating complications and at data entry, so they avoid the tails",
            "The table is misprinted: small hospitals can only occupy the bad tail",
          ],
          correctIndex: 1,
          explanation:
            "Every hospital in this lesson's simulation had the same 14% truth inside it, yet small units filled both tails (10 of 10 in each) because their month-to-month spread was 4.6% against 1.4% for large ones. The tails measure the wobble, not the hospital — and next month both tails collapsed back to 14.7% and 14.2% with no quality programme at all.",
        },
        {
          id: "se-07-q3",
          prompt:
            "Twelve companies each bid their best estimate of a tract's value; each estimate is honest on average but noisy; the highest bid wins. The winner tends to overpay because:",
          options: [
            "Auctioneers manipulate nervous bidders into exceeding their own numbers",
            "Oil and gas companies are systematically over-optimistic about geology",
            "The winner is disproportionately the bidder whose noise pointed UP — winning an estimate-contest selects for optimism, so the maximum of honest estimates is a dishonest estimate of the value (the winner's curse)",
            "Estimates are usually biased high for everyone, so every bid exceeds the value",
          ],
          correctIndex: 2,
          explanation:
            "Each estimate centers on the truth, but the winning bid is the maximum of twelve wobbles — and the max is enriched with upward-pointing noise. In this lesson's 10,000 auctions the average winner paid 124.5M for a 100M tract and regretted it essentially always, with every bidder honest. The cure is shrinkage: bid as if your estimate were the luckiest one at the table.",
        },
      ],

      misconceptions: [
        {
          myth: "Regression to the mean is a force that drags performance toward average over time.",
          why: "The name sounds like gravity, and 'things average out' is a proverb.",
          reality:
            "Nothing is dragged anywhere: it is selection plus wobble. Pick the extremes of a noisy measurement and you have partly picked the noise; re-measure, and the noise is fresh — so the selected group's average sits closer to the pack. The performers never changed; the measurement's luck did.",
        },
        {
          myth: "The praised rookie's drop proves that praise is dangerous, and the scolded pilot's rise proves scolding works.",
          why: "We watched the praise, then watched the drop — two events in order feel like cause and effect, and the mirror case 'confirms' it.",
          reality:
            "The flight instructor's ledger was regression to the mean misread as feedback: extremes drift inward on BOTH tails with no intervention at all. The honest test compares praised trainees against similar unpraised ones — otherwise the scolded pilot's coach and the placebo's pharmacist are publishing the same paper.",
        },
        {
          myth: "The winner's curse is bad luck that sometimes strikes the winning bidder.",
          why: "Losses feel exceptional, and every bidder acted honestly, so the loss must be an accident.",
          reality:
            "The curse is structural: selecting the maximum of noisy estimates guarantees the selection is enriched with upward noise. It struck 10,000 auctions in a row in this lesson's simulation — not once as bad luck, but every time as arithmetic. The cure is to shrink the bid toward the pack's average.",
        },
        {
          myth: "Shrunken forecasts are cowardly — the best estimate of the rookie's second season is his rookie season.",
          why: "It feels like betting against excellence, and the shrunk number is less flattering.",
          reality:
            "The rookie season is the best record of the past; the shrunk number is the best forecast of the future — they answer different questions. Refusing to shrink means forecasting that last season's luck shows up twice, and the sportsbooks make a quiet living off exactly that belief.",
        },
      ],

      takeaways: [
        "An extreme result is skill plus luck wearing one number — and only the skill part books a return engagement.",
        "The shrink rule: predicted second = mean + r × (first − mean); the reliability r is the shrink factor — the least-squares slope in standardized units (sd-08's formula, standardized).",
        "League tables select wobble: small denominators dominate both tails, and both tails regress — 25.0% → 14.7% and 5.5% → 14.2% in this lesson's identical-truth hospital table.",
        "The winner's curse is structural, not bad luck: the maximum of honest noisy estimates is a dishonest estimate — the average winning bid was 124.5M for a 100M tract, regretted essentially always.",
        "The cure is shrinkage — pull extreme estimates toward the pool's average; insurance credibility, Marcel projections, and Bayesian pooling are all this one move wearing different uniforms.",
      ],
    },

    // =========================================================================
    // se-08 — THE INFERENCE CHECKLIST: HONEST PRACTICE (the course finale)
    // =========================================================================
    {
      slug: "se-08",
      title: "The Inference Checklist: Honest Practice",
      minutes: 35,
      summary:
        "The course's last lesson laminates the card: the three schools side by side over one shared engine, the p-hacking machine named part by part with the pre-registration cure, the false-discovery arithmetic that makes se-07's curse a population-scale fact (47.4% of winners are luck at 10% prevalence and 50% power — 67.8% with five sneaky looks) — and the eight-line checklist every honest study walks, run end to end on the course's own checkout test and courier Tuesday.",
      objectives: [
        "Place the three schools side by side — frequentist error rates, Bayesian updated belief, likelihoodist evidence ratios — and match each to the question it is licensed to answer",
        "Name the p-hacking machine in full — outcome choices, subgroup slicing, stopping rules, HARKing — and state the pre-registration cure that costs no data",
        "Compute the false-discovery arithmetic of a testing programme: the winners, the luck share among them, and what five sneaky looks do to it",
        "Report a result without weasel words: the interval as the claim, 'compatible with' over 'proves', and the closing not-known sentence",
        "Walk one study through the course's eight-line checklist — question, design, frame, describe, estimate, test, decide, not-known — and produce the honest report",
      ],
      prerequisites: ["se-07"],

      analogy: {
        scene:
          "Half past midnight, and the harbour restaurant's last guests are out the door. The head chef — thirty years on this line — walks the kitchen with a laminated card: gas valves off at the wall, blast-chiller door seated, mop bucket emptied and dried, the walk-in fridge's thermometer copied into the log, the back door bolted, the till counted against the card receipts. None of it is cooking. Every line is the restaurant's memory of its worst nights: the gas-valve line is the grease fire of the first autumn; the thermometer log is the August the fridge died quietly and took a week of fish with it; the bolt is the winter the cellar was emptied between Friday night and Saturday service. New cooks roll their eyes at the card — nothing on it has ever happened to them. The chef knows exactly why: nothing on it has happened to them BECAUSE of the card. It is not bureaucracy. It is scar tissue, one line per disaster, and the disasters stopped happening because somebody wrote the lines down.",
        bridge:
          "This course ends the way that kitchen runs. Every part you have crossed — the honest summary, the arithmetic of chance, the interval machinery, the courtroom, the belief dial — is a station on the line, and every trap you met there left a scar: the average that hid the tail, the significance number read as belief, the peeked test, the winner who was mostly luck. This closing lesson laminates the card — eight lines, in order, that turn 'doing statistics' into 'practising honestly' — and the last line is the one most reports skip: writing down what you do not know.",
      },

      intuition: [
        "Three professionals can read the same evidence and give three different, honest answers, because they are answering three different questions. A quality inspector promises her method: run my procedure on a hundred problems like this one and it will cry wolf no more than five times — she is selling the method's career, not tonight's verdict, and she is exactly who you want guarding a border, a blood bank, a launch bar that hundreds of launches will pass under. A bettor updates a stake: he started the week with a settled opinion from history, the evidence moved it by a rule anyone can check, and he will tell you to the decimal how sure he now is — his number is about this one case, which is what a doctor, a product team, or a poker player actually needs at the moment of deciding. And a comparator weighs two named stories against each other — this evidence is five times more expected if the first story is true — taking no side on who was right beforehand and promising nothing about the long run. Here is the quiet fact that ends the schoolyard argument: all three are reading the SAME score, how expected the evidence is under each candidate story. What differs is the promise wrapped around it. The inspector wins when many similar calls will be made by rule; the bettor wins when one decision must be made now and history is sitting there; the comparator wins when two named theories face off and neither side will accept the other's starting beliefs. The three schools are not rivals for one throne. They are three contracts over one engine, and the practitioner's skill is knowing which contract the person in front of you signed.",
        "Now the machine that manufactures discoveries, in plain words, with every part named. Give one determined analyst a change that truly does nothing, complete freedom, and a deadline, and a 'discovery' comes out the far end essentially on demand. Measure twenty outcomes and report the one that moved — that is outcome choice. Slice the crowd — phones versus laptops, regions, new versus returning — and quote the slice that flatters — that is subgroup slicing. Check the tally every morning and stop the test the first day it looks good — that is the stopping rule. Then write the plan up as if it had been the plan all along — that is HARKing, hypothesizing after the results are known. No step is a lie; every step is a lottery ticket bought in silence, and the published number describes one ticket while the hunt quietly cashed twenty — on a change that does nothing, twenty outcome columns flag 'something' nearly two-thirds of the time. The cure costs no data at all: write the question, the one metric, the crowd, the stopping day and the analysis down before the first visitor arrives — time-stamped — and label everything found afterwards as exploring, not confirming. That is the whole repair, and it is the cheapest move in statistics.",
        "Run one analyst's trick at the scale of a whole field and you get the winners' bench — the published record — and the bench is an award ceremony. Say a thousand studies run this year: one claim in ten is actually true, the studies catch half the true ones, and five false claims in a hundred squeak past the bar anyway. The arithmetic hands you fifty true winners and forty-five lucky ones: nearly half the bench is luck, published, cited, and built upon. Let every researcher sneak five looks instead of one and the bench roughly triples while the luck share passes two-thirds — and the looks buy extra power too, which is precisely the bargain's seduction. When the last decade's replication teams re-ran the celebrated winners, the winners shrank toward the middle in exactly this pattern — not mostly because anyone cheated, but because a bench of winners is a selection of extremes, and se-07 taught what extremes are made of: the repeatable part, plus luck that does not book a return engagement. The cure is the same as the auction's: shrink before you believe. Project less lift than the winning test reported, and demand a re-run before the roadmap leans on any single winner.",
        "The last skill is grammatical, and it is where honesty becomes readable. Attach the number to the claim, and let the number carry the uncertainty: not 'the new page is better' but 'the data are compatible with a lift between 0.14 and 1.81 points' — the interval IS the claim, and it is more precise than the slogan, not less. Ban the weasel words that sound humble and promise nothing: 'may suggest a possible trend' says less than one decimal place, and 'proves' says more than any finite study ever could. Then close every report with the sentence that proves you know what you did not measure — one week of traffic, one Tuesday of deliveries, nothing about the users who never reached the checkout — because the edges of a study are part of its result. And keep one closing humility about the tools themselves: every one of them trades one kind of error for another. The untouched average stays fair but swings wildly on small piles; the shrunk forecast leans slightly toward the crowd in exchange for steadying; the verdict buys its long-run promise by refusing to answer the belief question; the dial answers belief but demands a stated starting point. No tool wins everywhere — that bargain has been the course's quiet companion since Part C — and the practitioner's last freedom is choosing which kind of wrong the decision can afford. The eight lines of the card, walked on real numbers below, are that choice, made in order.",
      ],

      terminology: [
        {
          term: "Statistical schools",
          plain: "the three settled ways statistics gets its authority: rates over a career of studies, belief updated by evidence, and evidence weighed between named stories.",
          formal:
            "The frequentist school (procedures judged by long-run error rates over repeated use — Parts C–D's machinery), the Bayesian school (a stated prior updated to a posterior by the likelihood — Part E's dial), and the likelihoodist school (evidence measured by likelihood ratios between hypotheses, with no prior and no α — se-05's column on its own). One likelihood, three contracts; the craft is matching the contract to the question asked.",
        },
        {
          term: "HARKing",
          plain: "hypothesizing after the results are known — the discovery story written to fit the winning ticket, then presented as the plan all along.",
          formal:
            "Presenting a hypothesis chosen after viewing the data as if it had been registered beforehand; the fourth arm of the p-hacking machine (with outcome selection, subgroup slicing and stopping rules), and the one arm that lives only in the story told about the data — which is why the registered analysis, not the data, is what polices it.",
        },
        {
          term: "Positive predictive value",
          symbol: "PPV",
          plain: "the share of your announced winners that are real — the number a testing programme is actually run to raise.",
          formal:
            "The probability that a study reporting a significant finding reflects a true effect: PPV = (π × power) ÷ (π × power + (1 − π) × α), with π the prevalence of true hypotheses — the complement of the false-discovery share (sd-05's FDR, now priced), and the arithmetic behind the replication decade's disappointment.",
        },
        {
          term: "Weasel words",
          plain: "hedges that sound humble and claim nothing — uncertainty with no number attached to it.",
          formal:
            "Qualifiers ('may suggest a possible trend toward') unaccompanied by any stated quantity, so that no claim can be checked and none can be retracted; the honest alternative carries the number — the interval, the posterior share, the named unknown — and lets the precision of the number stand in for the precision of the sentence.",
        },
      ],

      visuals: [
        {
          kind: "figure",
          spec: {
            svg: flowDiagram([
              "1. Question — name the decision the data serves",
              "2. Design — metric, size, horizon, guardrails first",
              "3. Frame — who counts, and who is missing",
              "4. Describe — the raw numbers, shape first",
              "5. Estimate — the interval, not the point alone",
              "6. Test — only what was registered, at the set bar",
              "7. Decide — the whole scorecard, by a human",
              "8. Say what you do NOT know",
            ]),
            caption:
              "The honest analysis pipeline — the course laminated onto one card. The order is the honesty: lines 1–4 happen before a single verdict can be minted, line 6 tests only what line 2 registered, and the green box is deliberately not statistics — it is the decision all the statistics was in service of. Every line is scar tissue from a named trap: the frame from sc-01's missing refusers, the interval from the point estimate that pretended to certainty, the bar from sd-05's family of silent tickets, the shrink from se-07's award ceremony, and the last line from every overclaim this course has audited.",
            alt: "A vertical flow diagram of eight steps: ask the question, design before the data, frame who counts, describe the raw numbers, estimate with the interval, test only what was registered, decide on the whole scorecard, and say what you do not know.",
          },
        },
        {
          kind: "figure",
          spec: {
            svg: venn(
              [
                { label: "Frequentist", x: 215, y: 135, r: 90, color: "#0ea5e9" },
                { label: "Bayesian", x: 345, y: 135, r: 90, color: "#7c3aed" },
                { label: "Likelihoodist", x: 280, y: 225, r: 85, color: "#059669" },
              ],
              "one likelihood, three contracts",
            ),
            caption:
              "Three circles over one shared engine. The frequentist school (sky) prices procedures by their long-run error rates — the 5% bar, the 95% catch — and wins when many similar calls will be made by rule: screening thresholds, launch bars, referees. The Bayesian school (violet) updates stated belief with the likelihood and wins when one decision must be made now with history in hand — this patient, this page, this deal. The likelihoodist school (emerald) reports evidence ratios between named stories and wins when two theories face off and neither side will accept the other's starting beliefs. The triple overlap — the lens all three share — is the likelihood column itself: every school scores the data identically (se-05's curve); what differs is the contract wrapped around the score. Before quoting a number, know which contract your reader signed.",
            alt: "A Venn diagram of three overlapping circles: frequentist error rates, Bayesian updated belief, and likelihoodist evidence ratios; their common overlap is the shared likelihood — one engine, three contracts.",
          },
        },
        {
          kind: "lab",
          lab: "sampling",
          title:
            "The sampling lab: every study is one draw from the wobble — and the winners' bench is selected from exactly these tails",
        },
      ],

      derivation: {
        title: "One study, eight lines: the checkout redesign through the checklist",
        intro:
          "No new formula — the finale's derivation is a walk. The course's own A/B test, sd-11's checkout redesign, goes through all eight lines of the checklist, and each line prints the honest sentence it owes. Every number below first appeared in an earlier lesson; the only new object is the order.",
        steps: [
          {
            do: "Line 1, Question — name the decision the data must serve, before any data exists.",
            math: "will the one-page checkout lift completed purchases without breaking the support desk? (sd-11)",
            why: "A question shaped like a decision can be answered; 'what does the data say?' cannot. The question fixes the metric, the bar and the guardrails before the data can vote on them.",
          },
          {
            do: "Line 2, Design — primary metric, arms, size, horizon, guardrails, all declared in advance.",
            math: "α = 0.05 · power 80% at +1.2pp → 6,707 sessions per arm · one fixed week · guardrail: support contacts",
            why: "sd-04's sizing and sd-11's lifecycle: most of a study's honesty is bought at the design desk, not at the analysis desk.",
          },
          {
            do: "Line 3, Frame — who is in the data, who is missing, and who the conclusions will speak for.",
            math: "frame: 21,600 eligible checkout sessions/week · in: every session reaching checkout · out: the users who never did",
            why: "sc-01's frame discipline: the randomizer could only reach the 21,600 — the users who never opened the site are outside the frame, and outside the conclusion.",
          },
          {
            do: "Line 4, Describe — the raw numbers before any model touches them.",
            math: "control 405/6,712 = 6.03% · treatment 472/6,734 = 7.01% · guardrail 63 vs 96 contacts",
          },
          {
            do: "Line 5, Estimate — the lift with its interval, because the band is the claim.",
            math: "lift +0.98pp · 95% CI [+0.14, +1.81]pp · worth $73k–$935k a year",
            why: "sc-05 and sc-07's machinery: the interval propagates through the business arithmetic unchanged — a range in, a range out, and no fake precision anywhere.",
          },
          {
            do: "Line 6, Test honestly — the one pre-declared comparison, at the bar that was set before the data.",
            math: "z = 2.29 → p = 0.022 < 0.05 — one test, registered (sd-01's logic, sd-05's discipline)",
            why: "One declared test at 5% means 5%; the same z hunted out of twenty readouts would be sd-05's garden of forking paths, and the 5% would be a costume.",
          },
          {
            do: "Line 7, Decide — read the whole scorecard, because the primary passed and the guardrail vetoed.",
            math: "primary: pass (+0.98pp, p = 0.022) · guardrail: fail (+0.49pp contacts, p = 0.009, +5,470/yr) → HOLD",
            why: "The test produces evidence, not decisions: a human who owns the consequences reads both lines — sd-11's verdict, and the reason the checklist refuses to end at the p-value.",
          },
          {
            do: "Line 8, Say what you do NOT know — the closing sentence that scopes the claim.",
            math: "not known: the winter traffic mix · which step drives the contacts · what the abandoners would have done",
            why: "The honest report ends by naming its own edges — the frame, the horizon, the unmeasured — so the next study knows exactly where to start.",
          },
        ],
        result:
          "Eight lines, one honest report: the checkout redesign truly lifts completed purchases (+0.98pp, 95% CI [+0.14, +1.81], p = 0.022 at the declared bar) and truly raises support contacts (+0.49pp, p = 0.009) — so the launch is held pending a fix and a retest. Question, design, frame, describe, estimate, test, decide, not-known: the same eight lines carry the courier contract below, the spam desk, and every study you will ever run.",
      },

      examples: [
        {
          title: "Example 1 — The courier contract through the checklist, and the test that did not decide it",
          problem:
            "Workshop A's Tuesday, one last time: SwiftEx and ParcLine, 40 deliveries each, the SLA refund line at 45 minutes, the contract meeting on Friday. Run the eight lines on the renewal decision — then explain why the significance test the meeting could have minted would not have carried the decision anyway.",
          steps: [
            { do: "Question and frame: which courier can we make a promise with — the contract is priced on the tail, not the centre.", math: "question: sign the courier whose delivery times we can promise (45-min SLA)" },
            { do: "Design: one representative Tuesday, 40 deliveries each, every run counted, none deleted — the flagged 64, 72 and 86 stay in, named (sa-06's order).", math: "n = 40 + 40 · SLA line: 45 min · flagged values kept and reported" },
            { do: "Describe: the medians are a wash; the spreads are not; all six refund runs belong to one courier.", math: "medians 25.5 vs 26.0 min · IQR 15.5 vs 5.0 · over-SLA: 6 vs 0" },
            { do: "Estimate: the consistency gap, priced as a ratio.", math: "IQR ratio 15.5 ÷ 5.0 = 3.1 · sd ratio 16.09 ÷ 3.47 = 4.6" },
            { do: "Test honestly: the comparison most meetings would run — the means — goes through se-06's shuffle machine and misses the bar.", math: "means 31.15 vs 26.60 → gap +4.55 min · permutation p = 0.081" },
            { do: "Decide and say what you do not know.", math: "decide: ParcLine — the tail, not the centre · not known: winter routes, pickup reliability, one Tuesday only" },
          ],
          answer:
            "Sign ParcLine — and notice the honest surprise on line 6: the test on the centres misses the 5% bar (p = 0.081), and the decision is nevertheless clear, because it was never about the centres. The medians are a wash and the means are within luck's reach; the decision is priced on the tail, where all six refund-triggering runs and all three fence-breakers belong to SwiftEx, and on the spread, where ParcLine's middle half is three times tighter. An honest report does not mint a significance number for show: it runs the comparison the decision needs, reports that the deciding evidence was descriptive, and closes with the not-known sentence — one Tuesday, no winter data, nothing measured about pickup reliability. 'Not significant' never meant 'no difference that matters'; it meant the difference that matters was never in the centre to begin with.",
          check: {
            code: "import random, statistics\nrandom.seed(30)\nSWIFT = [15, 16, 17, 17, 18, 18, 19, 19, 20, 20, 21, 21, 22, 22, 23, 23, 24, 24, 25, 25,\n         26, 26, 27, 28, 29, 30, 31, 32, 33, 35, 37, 39, 41, 44, 47, 52, 58, 64, 72, 86]\nPARC = [21, 22, 22, 22, 23, 23, 23, 23, 24, 24, 24, 24, 24, 25, 25, 25, 25, 25, 26, 26,\n        26, 26, 27, 27, 27, 27, 28, 28, 28, 29, 29, 30, 30, 31, 31, 32, 32, 33, 33, 34]\nobs = statistics.mean(SWIFT) - statistics.mean(PARC)\npool = SWIFT + PARC\ncount = 0\nfor _ in range(5000):\n    random.shuffle(pool)\n    d = statistics.mean(pool[:40]) - statistics.mean(pool[40:])\n    count += abs(d) >= abs(obs)\nprint(f\"describe: medians {statistics.median(SWIFT):.1f} vs {statistics.median(PARC):.1f} min, means {statistics.mean(SWIFT):.2f} vs {statistics.mean(PARC):.2f}\")\nprint(f\"test honestly: mean gap {obs:+.2f} min, permutation p = {(count + 1) / 5001:.3f}\")\nprint(f\"the deciding numbers: SLA refunds {sum(1 for x in SWIFT if x > 45)} vs {sum(1 for x in PARC if x > 45)}\")",
            output:
              "describe: medians 25.5 vs 26.0 min, means 31.15 vs 26.60\ntest honestly: mean gap +4.55 min, permutation p = 0.081\nthe deciding numbers: SLA refunds 6 vs 0",
            note:
              "The shuffle machine prices the centres honestly (p = 0.081 — inside luck's reach), and the deciding numbers turn out to be counts in the tail: six refund runs against zero. The checklist's job is making sure both facts reach the meeting.",
          },
        },
        {
          title: "Example 2 — The false-discovery arithmetic: how much of the winners' bench is luck?",
          problem:
            "A field runs 1,000 studies a year. Ten percent of the hypotheses are true; studies are powered at 50% at the conventional 5% bar. (a) How many winners does the field announce, and what share of them are luck? (b) The field adopts pre-registration and tightens its bar to 0.5%, planning bigger samples so power stays 50% — recompute. (c) One sentence on what this arithmetic predicts the replication teams found.",
          steps: [
            { do: "True hypotheses caught: 1,000 × 10% prevalence × 50% power.", math: "100 × 0.50 = 50 true winners" },
            { do: "Nulls squeaking past the 5% bar: 1,000 × 90% × α.", math: "900 × 0.05 = 45 lucky winners" },
            { do: "The bench, and its luck share.", math: "95 winners · 45 ÷ 95 = 47.4% luck" },
            { do: "The pre-registered 0.5% bar: luck shrinks tenfold, truth stands.", math: "50 + 4.5 = 54.5 winners · 4.5 ÷ 54.5 = 8.3% luck" },
          ],
          answer:
            "At the conventional bar the field announces 95 winners, 47.4% of them luck; at the pre-registered 0.5% bar, 54.5 winners, 8.3% luck. Nobody cheated to produce the first bench — honest 5%-bar testing on a 10%-true literature manufactures it, which is the population-scale version of se-07's auction: the winners are selected for luck by the selection itself. The prediction for the replication teams is written in the two numbers: re-run the first bench and roughly half the winners shrink toward nothing; re-run the second and almost nine in ten stand — which is why the bar, the sample plan and the registration moved together, and why sd-05's lesson ended where this one begins.",
          check: {
            code: "PREV, POWER, N = 0.10, 0.50, 1000\nfor alpha in (0.05, 0.005):\n    true_win = N * PREV * POWER          # real effects caught\n    luck_win = N * (1 - PREV) * alpha    # nulls squeaking past the bar\n    print(f\"bar {alpha}: {true_win + luck_win:.1f} winners, {luck_win:.1f} of them luck -> {luck_win / (true_win + luck_win):.1%}\")",
            output:
              "bar 0.05: 95.0 winners, 45.0 of them luck -> 47.4%\nbar 0.005: 54.5 winners, 4.5 of them luck -> 8.3%",
            note:
              "Two multiplications and a division: prevalence × power for the real winners, (1 − prevalence) × α for the lucky ones. Every term is a design choice somebody made in advance — which is why the bench is fixable in advance too.",
          },
        },
      ],

      programming: {
        intro:
          "The winners' bench, priced by a program. The exact arithmetic runs a whole field of studies with one, then five sneaky looks; a seeded simulation draws the same five-look field study by study to confirm the arithmetic; and the last line prints the number every dashboard should show before its twentieth metric: how often a change that does nothing produces a 'discovery' anyway.",
        code: "import random\nrandom.seed(8)\nPREV, POWER, ALPHA, N = 0.10, 0.50, 0.05, 1000\ndef field(looks):                    # exact winners and luck for a field of N studies\n    fp = 1 - (1 - ALPHA) ** looks    # P(a null study crosses the bar eventually)\n    tp = 1 - (1 - POWER) ** looks    # P(a real study crosses eventually)\n    winners = N * PREV * tp + N * (1 - PREV) * fp\n    luck = N * (1 - PREV) * fp\n    return winners, luck\nfor looks in (1, 5):\n    w, l = field(looks)\n    print(f\"{looks} look(s): {w:5.0f} winners, {l:5.0f} of them luck -> {l / w:.1%}\")\nsim_win = sim_luck = 0               # the 5-look field again, study by study\nfor _ in range(N):\n    real = random.random() < PREV\n    rate = POWER if real else ALPHA  # per-look chance of crossing the bar\n    if any(random.random() < rate for _ in range(5)):\n        sim_win += 1; sim_luck += not real\nprint(f\"simulated 5-look field: {sim_win} winners, {sim_luck} luck -> {sim_luck / sim_win:.1%}\")\nprint(f\"20 outcome columns on a do-nothing change: 1 - 0.95**20 = {1 - 0.95 ** 20:.1%}\")",
        output:
          "1 look(s):    95 winners,    45 of them luck -> 47.4%\n5 look(s):   300 winners,   204 of them luck -> 67.8%\nsimulated 5-look field: 296 winners, 201 luck -> 67.9%\n20 outcome columns on a do-nothing change: 1 - 0.95**20 = 64.2%",
        explanation: [
          "The exact block is Example 2's arithmetic made general: nulls cross at 1 − (1 − α)^looks, real studies at 1 − (1 − power)^looks. Five sneaky looks triple the bench (95 → 300) while the luck share climbs from 47.4% to 67.8% — se-07's winner's curse at the scale of a literature.",
          "The simulation draws every study's story honestly — real or null, then up to five looks — and lands at 67.9% against the exact 67.8%: the gap is the wobble of one thousand draws, not a disagreement between the two routes.",
          "The sneaky looks buy power too (a real study crosses eventually with probability 96.9% instead of 50%) — that is the bargain's seduction, and exactly why sd-11 fixed the horizon: the extra power is purchased with the false-alarm budget the printed α still claims to own.",
          "The closing line is sd-05's family risk worn as a headline: twenty outcome columns on a do-nothing change flag 'something' 64.2% of the time — nearly two years in three — which is why the registered analysis is the only cure that costs no data.",
        ],
      },

      practiceConnection: {
        title: "Where the checklist is industrial policy",
        body: [
          "The checklist's most bureaucratic-looking line became a movement. Clinical trials have been registered prospectively for two decades — ClinicalTrials.gov holds the plan before the data exists, and mismatches between the registered plan and the published paper are now findings in themselves; the registered-report format goes further, sending papers for peer review before the results are known, so that a well-designed null cannot be unpublishable. A/B platforms enforce the same line commercially: primary metric and guardrails are declared at setup, extra readouts are labelled secondary, and sequential-testing modes price interim looks instead of pretending they never happened — sd-11's lifecycle, productized.",
          "The false-discovery arithmetic is load-bearing wherever thousands of hypotheses meet one budget. Genome-wide association studies publish at a threshold near 5 × 10⁻⁸ because Bonferroni arithmetic across roughly a million positions demands it — sd-05's slice, at scale. Ad platforms cap the share of winning variants they trust, and experimentation teams discount the projected lifts of winning tests before the roadmap is priced — the portfolio discount of the advanced exercise, applied as routine. And when whole fields re-ran their celebrated winners — the many-labs replication projects of the last decade — the bench shrank toward the middle roughly as this lesson's arithmetic predicts, which is why replication is now a line on the checklist rather than an insult.",
        ],
        usedBy: [
          "clinical trial registration and registered reports (ClinicalTrials.gov)",
          "A/B platforms with declared primaries, guardrails and sequential corrections",
          "genome-wide significance thresholds (≈5 × 10⁻⁸)",
          "many-labs replication projects",
          "shrinkage-adjusted lift projection for experiment portfolios",
        ],
      },

      exercises: [
        {
          id: "se-08-e1",
          tier: "beginner",
          title: "The slide that manufactured its own evidence",
          prompt:
            "A growth team's quarterly review slide reads: 'New onboarding lifted activation 41% (p < 0.05) among Android users arriving via paid search in week 2 — rolling out.' The team's own board tells another story: activation was one of 14 metrics tracked; the Android/paid-search slice was chosen only after the full-population numbers came back flat; the test was stopped early 'once the story was clear'; and the slide's 'learning' was drafted after the readout. Name all four p-hacking moves at work, say in one sentence each what it does to the printed p-value's honesty, and state the cure in one sentence.",
          hint: "Four moves: which outcome, which crowd, when to stop, and which story — each one is a silent extra ticket the printed number does not price.",
          solution: {
            approach:
              "Read the slide against the board: every choice the analyst made after seeing the data is a lottery ticket the printed number does not price — name the four, then the one repair that costs no data.",
            steps: [
              { do: "Outcome choices: activation was one of 14 metrics — the report shows the one that moved.", math: "14 silent tickets: 1 − 0.95¹⁴ = 51.2% chance of a 'winner' on a do-nothing change" },
              { do: "Subgroup slicing: the Android/paid-search crowd was chosen after the full population read flat — one slice of many.", math: "slices multiply the tickets again (sd-05's garden of forking paths)" },
              { do: "Stopping rules: the test stopped the first week the tally looked good — the peeking sd-11's fixed horizon exists to prevent.", math: "each early look spends false-alarm budget the printed α claims to still own" },
              { do: "HARKing: the 'learning' was drafted after the readout and presented as the plan.", math: "the story was fit to the winning ticket — the fourth arm of the machine" },
            ],
            answer:
              "The four moves: outcome choice (14 metrics = 14 tickets, a 51.2% phantom-win rate on a change that does nothing), subgroup slicing (a crowd picked only after the full population read flat), stopping rule (halted at the first flattering look), and HARKing (the plan invented after the result). Together they make 'p < 0.05' a number about a hunt the reader never saw. The cure, and it costs no data: the registered analysis — metric, crowd, horizon and analysis written down, time-stamped, before the first visitor — with everything found afterwards labelled exploratory.",
          },
        },
        {
          id: "se-08-e2",
          tier: "intermediate",
          title: "The biomarker screen's honest shortlist",
          prompt:
            "A genomics lab screens 1,000 candidate gene–disease associations this year. History says about 5% of candidates hold a real effect; the studies are powered at 20% at the conventional α = 0.05. (a) Compute the expected winners and the share of them that are luck. (b) The lab pre-registers and tightens its bar to α = 0.005, planning bigger samples so power stays 20% — recompute. (c) One sentence on what the two numbers tell the replication team that re-runs the shortlist.",
          hint: "Winners join the bench two ways: prevalence × power for the real ones, (1 − prevalence) × α for the lucky ones.",
          solution: {
            approach:
              "Count the two ways a study joins the winners' bench — a real effect caught, and a null that squeaked past the bar — then take the luck share before and after the bar moves.",
            steps: [
              { do: "Real effects caught: 1,000 candidates × 5% prevalence × 20% power.", math: "50 × 0.20 = 10 true winners" },
              { do: "Nulls crossing at the 5% bar.", math: "950 × 0.05 = 47.5 lucky winners" },
              { do: "The bench and its luck share.", math: "57.5 winners · 47.5 ÷ 57.5 = 82.6% luck" },
              { do: "The pre-registered 0.5% bar: luck shrinks tenfold, truth stands.", math: "10 + 4.75 = 14.75 winners · 4.75 ÷ 14.75 = 32.2% luck" },
            ],
            answer:
              "At the conventional bar the lab announces about 57.5 winners, 82.6% of them luck; at the pre-registered 0.5% bar, 14.75 winners, 32.2% luck. The replication team should therefore expect to confirm roughly one winner in six from the first bench and about two in three from the second — the shrunken shortlist is what honest projection looks like, and it is why discovery-hungry fields moved their bars and their sample plans together rather than either one alone.",
            check: {
              code: "PREV, POWER, N = 0.05, 0.20, 1000\nfor alpha in (0.05, 0.005):\n    true_win = N * PREV * POWER          # real associations caught\n    luck_win = N * (1 - PREV) * alpha    # nulls squeaking past the bar\n    print(f\"alpha {alpha}: {true_win + luck_win:.1f} winners, {luck_win:.1f} of them luck -> {luck_win / (true_win + luck_win):.1%}\")",
              output:
                "alpha 0.05: 57.5 winners, 47.5 of them luck -> 82.6%\nalpha 0.005: 14.8 winners, 4.8 of them luck -> 32.2%",
            },
          },
        },
        {
          id: "se-08-e3",
          tier: "advanced",
          title: "The portfolio discount: se-07 at population scale",
          prompt:
            "Your experimentation programme ran 100 concurrent A/B tests last quarter. The audit later showed the ground truth: 50 changes truly lift completion by +0.80pp, 50 do nothing, and every test's estimate carries noise of ±0.50pp. (a) Simulate the quarter (seed 4): draw each estimate as truth plus noise, rank the tests by estimated lift, and take the top 10 — the quarter's 'winners' — and compare their average estimated lift with their average true lift. (b) Make the same comparison across all 100 tests. (c) How many of the top 10 were null changes? (d) In two sentences: name the mechanism, and state the reporting cure before next quarter's roadmap is priced. (Starter below.)",
          hint: "Rank by the estimate, then read the truth inside the selection — the gap between the two averages in the top 10 is the discount; se-07 named its mechanism at n = 1.",
          starter:
            "import random, statistics\nrandom.seed(4)\nN, TOP, LIFT, NOISE = 100, 10, 0.80, 0.50\n# TODO: for each of N tests: true lift is LIFT for even i else 0.0; estimate = true + gauss(0, NOISE)\n# TODO: rank by estimate, take the top 10, compare average estimate vs average truth\n# TODO: same comparison across all 100; count null changes inside the top 10\n",
          solution: {
            approach:
              "Draw each test's estimate as its truth plus noise, select on the estimate, and read the truth inside the selection — the winner's-curse arithmetic of se-07, run on a portfolio instead of an auction.",
            steps: [
              { do: "Simulate the quarter: half the changes are real (+0.80pp), half null, every estimate truth + noise.", math: "estimate = true + noise · noise spread 0.50pp" },
              { do: "Rank by estimate and take the top 10 — the bench the roadmap meeting sees.", math: "top 10: average estimate +1.51pp · average truth +0.80pp" },
              { do: "The discount: the winners' projections overshoot their truth by the noise the ranking selected for.", math: "discount = 1.51 − 0.80 = +0.71pp of pure luck" },
              { do: "Across all 100 the discount vanishes — selection, not bias, made the winners special.", math: "all 100: estimate +0.40pp vs truth +0.40pp · discount +0.00pp" },
              { do: "And the surprise: not one of the top 10 is a null change — the smallest winner cleared +1.23pp.", math: "nulls in top 10: 0 — the discount needs no false discovery" },
            ],
            answer:
              "The top 10 average +1.51pp estimated against +0.80pp true — a +0.71pp discount — while all 100 tests together show no discount at all (+0.40 vs +0.40), and none of the ten winners is a null. Mechanism: ranking by noisy estimates selects for the luck inside them, exactly as se-07's auction selected the bidder whose noise pointed up — portfolio-scale overestimation needs no false discovery, only selection of extremes. The cure: shrink next quarter's projected lifts toward the portfolio's mean before the roadmap is priced (se-07's shrinkage, applied to the bench), and replicate the winners before the business leans on any single one.",
            check: {
              code: "import random, statistics\nrandom.seed(4)\nN, TOP, LIFT, NOISE = 100, 10, 0.80, 0.50\ntests = []\nfor i in range(N):\n    true = LIFT if i % 2 == 0 else 0.0\n    tests.append((true + random.gauss(0, NOISE), true))\ntests.sort(key=lambda t: -t[0])\ntop = tests[:TOP]\nest_all = statistics.mean(t[0] for t in tests)\ntrue_all = statistics.mean(t[1] for t in tests)\nest_top = statistics.mean(t[0] for t in top)\ntrue_top = statistics.mean(t[1] for t in top)\nprint(f\"all {N} tests: average estimate {est_all:+.2f}pp vs average truth {true_all:+.2f}pp -> discount {est_all - true_all:+.2f}pp\")\nprint(f\"top {TOP} by estimate: average estimate {est_top:+.2f}pp vs average truth {true_top:+.2f}pp -> discount {est_top - true_top:+.2f}pp\")\nprint(f\"null changes inside the top {TOP}: {sum(1 for t in top if t[1] == 0.0)} of {TOP}\")\nprint(f\"smallest estimate that made the top {TOP}: {top[-1][0]:+.2f}pp\")",
              output:
                "all 100 tests: average estimate +0.40pp vs average truth +0.40pp -> discount +0.00pp\ntop 10 by estimate: average estimate +1.51pp vs average truth +0.80pp -> discount +0.71pp\nnull changes inside the top 10: 0 of 10\nsmallest estimate that made the top 10: +1.23pp",
            },
          },
        },
      ],

      quiz: [
        {
          id: "se-08-q1",
          prompt:
            "A regulator asks: 'If we approve screening thresholds by this rule, how often will the rule green-light a healthy population over its whole career of use?' Which school's contract answers that question directly?",
          options: [
            "The frequentist contract — long-run error rates over a career of uses are exactly what its procedures price (the 5% bar, the 95% catch)",
            "The Bayesian contract — it states how strongly to believe the next population is healthy",
            "The likelihoodist contract — the likelihood ratio of the screening data settles it",
            "None of the three — the question needs a loss table and nothing else",
          ],
          correctIndex: 0,
          explanation:
            "'How often over a career' is the frequentist sentence: its percentage belongs to the procedure's long-run performance across repeated use. The belief question (one population, now) belongs to the Bayesian dial, and the evidence-between-two-stories question to the likelihood ratio — the regulator asked none of those.",
        },
        {
          id: "se-08-q2",
          prompt:
            "A growth team tracks 20 metrics on a change that (unknown to them) does nothing, and reports the one metric that moved, p = 0.04. The honest description of that report:",
          options: [
            "Fine as printed — 0.04 is under the 0.05 bar, so the finding stands",
            "Dishonest by omission: twenty silent tickets means a do-nothing change flags 'something' 64.2% of the time (1 − 0.95²⁰), and the printed p-value describes one ticket the hunt never bought",
            "Saved by the small p-value — 0.04 is unusually small, so the metric must be real",
            "Multiple testing only matters when the 20 metrics are correlated with each other",
          ],
          correctIndex: 1,
          explanation:
            "The printed number prices one pre-declared test; the hunt ran a hidden family of twenty (sd-05), and on pure noise such a family flags something 64.2% of the time. Correlation between metrics changes the arithmetic's speed, not its direction — and the registered analysis is the only cure that costs no data.",
        },
        {
          id: "se-08-q3",
          prompt:
            "The checkout test returned lift +0.98pp with 95% CI [+0.14, +1.81] and p = 0.022 — and a support-contact guardrail that also tripped (p = 0.009). Which report sentence is the honest one?",
          options: [
            "The new page is proven better: p = 0.022.",
            "The new page lifts conversion by 0.98%.",
            "The data are compatible with a lift between +0.14 and +1.81 points, the guardrail cost is real too, so the launch is held — and what we do not know: the winter mix, and which step drives the contacts",
            "The new page is 97.8% likely to be better.",
          ],
          correctIndex: 2,
          explanation:
            "The honest sentence carries the interval (not the bare point), reads the whole scorecard (the guardrail vetoed the launch), and ends by naming what is not known. Option 4 is the p-value-read-as-belief slip se-01 opened this part by banning, and option 1's 'proven' claims more than any finite week of traffic can.",
        },
      ],

      misconceptions: [
        {
          myth: "The three schools are at war, and one of them is winning.",
          why: "Online arguments present the schools as rivals for one throne, each claiming the others' methods are broken.",
          reality:
            "They are three contracts over one shared likelihood: error rates for the referee, updated belief for the decider, evidence ratios for the comparison. Each is the right tool for its own question — the maturity this course has drilled since se-01's two readings of probability is knowing which question you were just asked.",
        },
        {
          myth: "A significant result is a significant result — the route taken to it does not matter.",
          why: "The p-value looks like a property of the data alone, so two studies printing 0.04 look interchangeable.",
          reality:
            "The printed number prices one pre-declared test. Outcome picks, subgroup slices, early stops and post-hoc stories are silent extra tests — sd-05's family problem — and the honest number for the whole hunt is 1 − 0.95^m, not 0.05. Twenty silent tickets flag something 64.2% of the time on pure noise.",
        },
        {
          myth: "Replication failures mean the original researchers cheated.",
          why: "A winner that shrinks on re-run looks like a fabricated one, and fraud is the visible villain.",
          reality:
            "Mostly it is selection, not fraud: a field's winners are the extreme draws, and extremes regress (se-07). The 47.4% luck share needs only honest 5%-bar testing on a 10%-true literature — the bench is enriched with luck before anyone misbehaves, which is why the cures are structural (bars, power, registration, replication) rather than moral.",
        },
        {
          myth: "Honest reporting means hedging every sentence.",
          why: "'May possibly suggest' sounds like epistemic humility, and hedging feels like the opposite of overclaiming.",
          reality:
            "The hedge without a number claims nothing and protects nobody — it is the weasel, not the honesty. Honest uncertainty attaches the number: the interval, the posterior share, the named unknown — and then stops. 'Compatible with +0.14 to +1.81 points' is more precise than 'significantly better', not less.",
        },
      ],

      takeaways: [
        "Three schools, one likelihood: the frequentist sells error rates over a career of studies, the Bayesian sells updated belief, the likelihoodist sells evidence ratios — know which question you were asked before quoting any number.",
        "The p-hacking machine has four named parts — outcome choices, subgroup slicing, stopping rules, HARKing — and the only cure that costs no data is the registered analysis, written before the first visitor arrives.",
        "At population scale the winners' bench is enriched with luck: 47.4% of winners at 10% prevalence, 50% power and 5% bars — 67.8% with five sneaky looks — se-07's curse, published and cited.",
        "Report numbers with their bands ('compatible with a lift between +0.14 and +1.81 points'), never point estimates alone, and close with the not-known sentence — the edges of a study are part of its result.",
        "The checklist: question → design → frame → describe → estimate with intervals → test honestly → decide → say what you do NOT know — eight lines, every study, the whole course on one laminated card.",
      ],
    },
];

// ===========================================================================
// PART E ASSESSMENT — six arcs across the part: the prior (se-01), credible
// vs confidence (se-03), Bayesian A/B's two contracts (se-04, with se-02's
// sequential law inside the answer), the MLE (se-05), permutation logic
// (se-06), and regression to the mean (se-07).
// ===========================================================================
export const fragEAssessment: StatAssessment = {
    questions: [
        {
            id: "se-as-1",
            prompt:
                "Before this week's data, the ops team put prior odds of 1:9 on a routing fix actually cutting late deliveries — about one claim in ten pans out. This week's logs turn out to be 20 times more expected if the fix works than if nothing changed. Where does the team's belief stand after the logs?",
            options: [
                "About 0.95 — evidence this strong makes the starting point irrelevant: 20-to-1 evidence is effectively a verdict",
                "Still 0.10 — a sceptical prior vetoes any single week of evidence, so the dial cannot move until more weeks arrive",
                "About 0.69 — posterior odds = prior odds × evidence weight: (1/9) × 20 = 20/9, and the dial reads 20/29 ≈ 0.69",
                "About 0.5 — the honest dial splits the difference between the sceptical prior and the enthusiastic data",
            ],
            correctIndex: 2,
            explanation:
                "The engine multiplies, it never replaces: posterior odds = (1/9) × 20 = 20/9, a dial reading of 20/29 ≈ 0.69. The 0.95 option quietly reads the weight as posterior odds (20:1 → 20/21) and drops the prior — the base-rate trap in reverse; the 0.10 option treats a prior as a veto when it is a scale factor on the evidence needed; and dials do not average, they multiply.",
        },
        {
            id: "se-as-2",
            prompt:
                "Two analysts report 95% intervals for the same sample of 400 voters, and both land on the same edges: [48%, 57%]. Freya's is a confidence interval from the standard recipe; Bela's is a credible interval built from a declared prior. What exactly separates the two reports?",
            options: [
                "Nothing, when the edges coincide — the same numbers must carry the same meaning",
                "The percentage has a different owner: Bela's 95% is a share of her stated belief about this one fixed share, while Freya's 95% belongs to her method's career — about 19 of every 20 bands the recipe ever builds catch the truth, and her one band has already caught or missed",
                "Bela's report is the more trustworthy one, because Bayesian intervals are always more honest than frequentist ones",
                "Freya's 95% means that 95% of the 400 sampled voters fall between 48% and 57%",
            ],
            correctIndex: 1,
            explanation:
                "Identical edges, different owners. A credible interval licenses the probability sentence — 'given the data and my prior, there is a 95% chance the truth is in here' — while a confidence interval's 95% is its procedure's long-run catch rate, and one band has already caught or missed, a fact no repeat of this study will reveal (sc-05's watchmaker). Option D fences the data instead of the parameter; option C picks a school instead of reading a contract.",
        },
        {
            id: "se-as-3",
            prompt:
                "A product team runs a Bayesian A/B test whose dashboard prints P(new beats old), updated nightly as sessions arrive, and they read it every morning. Part D's sd-11 policed peeking in fixed-horizon tests — so why may this team look daily without breaking a promise?",
            options: [
                "Because peeking only inflates error rates in small samples, and A/B tests are always large",
                "Because the Bayesian machinery is approximate, so any extra error just hides in the wobble",
                "Because Bayes' rule makes false alarms impossible — a posterior readout cannot mislead",
                "Because the two tests sell different contracts: sd-11's α is a long-run false-alarm rate that every extra look silently spends, while the Bayesian readout states current belief — yesterday's posterior becomes today's prior, and no error budget is being drawn down",
            ],
            correctIndex: 3,
            explanation:
                "Both contracts are honest; they answer different questions. The fixed-horizon 5% is a career promise, and each early look spends it in silence — that is sd-11's rule. The Bayesian dial states current belief, and belief may be read as often as you like: updating nightly just means yesterday's posterior is today's prior (se-02). What the team still owes is the prior stated out loud and any decision thresholds agreed in advance — freedom from an error budget is not freedom from discipline.",
        },
        {
            id: "se-as-4",
            prompt:
                "A checkout page was watched for 80 visits and completed 61 purchases, so the likelihood over candidate completion chances — L(p) ∝ p⁶¹(1−p)¹⁹ — peaks at p̂ = 0.7625. Which sentence states exactly what that peak is?",
            options: [
                "p̂ = 0.7625 is the completion chance most probably true, given the data — the peak is where belief concentrates",
                "The likelihood L(p) is a probability distribution over p, so areas under the curve are probabilities that the completion chance lies in a range",
                "p̂ = 0.7625 is the candidate that makes exactly 61-of-80 most expected: the peak of a ranking of explanations — probability statements about p would require a prior, and L(p) need not sum to 1 over p",
                "No MLE can be computed until a prior is declared, because the likelihood is P(parameter | data)",
            ],
            correctIndex: 2,
            explanation:
                "The likelihood is P(data | θ) with the data held fixed — a ranking of candidate explanations — and the MLE is that ranking's peak, k/n = 61/80. Option A reads the peak as a belief, which silently assumes a flat prior; option B mistakes a ranking for a distribution (the k-curves for n flips each carry area exactly 1/(n+1) — 1/11 for ten flips, 1/81 for eighty — never 1); option D reverses the conditional: the likelihood is precisely the column that needs no prior.",
        },
        {
            id: "se-as-5",
            prompt:
                "A 4-vs-4 experiment shows a dramatic gap between the two groups, and the team's permutation test prints p = 4/70. What did the machine actually do to earn that number?",
            options: [
                "Shuffled the group labels across the eight observed values — legal because under 'the change does nothing' the labels are decoration — recomputed the difference for every one of the 70 possible re-deals, and counted 4 deals at least as extreme as the real one, the real deal counted in",
                "Resampled the eight values with replacement into two piles of four — 70 bootstrap worlds — and counted how many piles showed a gap at least as extreme",
                "Fitted a bell curve to the pooled data and read the gap's tail area off the normal table — the shuffle is just a way to approximate that arithmetic",
                "Estimated the probability that the labels really are decoration: 4/70 ≈ 5.7% is the chance the treatment does nothing",
            ],
            correctIndex: 0,
            explanation:
                "The shuffle replays the assignment lottery on the data you already own: under the null, every one of the C(8,4) = 70 label assignments was equally likely, so the inventory of re-dealt differences IS the null distribution — no bell curves, no fresh data, and no resampling with replacement (that is the bootstrap's job: a different machine for a different question). The p-value is a counted share of that inventory, never a probability that the null is true — and with four per group its floor is 2/70 ≈ 0.029, so 'dramatic' has a hard ceiling.",
        },
        {
            id: "se-as-6",
            prompt:
                "A flight instructor notices that trainees he scolds after a poor landing tend to do better next time, while trainees he praises after a beautiful one tend to do worse. He concludes that scolding sharpens pilots and praise softens them. The honest diagnosis:",
            options: [
                "He is probably right — the pattern repeats trainee after trainee, and consistent patterns are evidence",
                "Regression to the mean misread as feedback: both extremes were partly luck, the scolded pilot was selected partly for a bad draw and the praised one for a good one, and fresh luck lands both nearer their average with no intervention at all",
                "Praise and scolding both work, but their effects cancel out across many trainees, so the net looks like nothing",
                "The cure is to praise every trainee from now on, which reverses the effect and lifts the whole class",
            ],
            correctIndex: 1,
            explanation:
                "The mirror trap: extremes drift inward on BOTH tails because an extreme first performance is skill plus luck, and the luck does not repeat — the shrink rule predicts the praised pilot's next flight at mean + r × (first − mean). The honest test compares praised trainees against similar unpraised ones; without that comparison, the scolding coach and the placebo's pharmacist are publishing the same paper.",
        },
    ],
};

export const fragEWorkshop: StatWorkshop = {
    title: "Workshop E — The Posterior Engine",
    brief:
        "You run the checkout page this course keeps meeting — sd-11's redesign, se-04's A/B — and this time the belief engine is yours to build. The old page converts 20% of visitors, and before any new traffic arrives the team writes its stated belief down: Beta(3, 7), a hill centred near a 30% rate with honest doubt on either side — wide enough to include 'no better than the old page'. Traffic lands in three weekly chunks — 6 of 20, then 14 of 40, then 33 of 100 visitors convert — and after each chunk you must be able to say what the engine now believes: the posterior mean, a 95% credible interval read off the grid's percentiles, and the probability the new page beats the old one's 0.20. After the final chunk the prices come out of the drawer: shipping a better page gains (p − 0.20) conversions per visitor, shipping a worse one costs a tenth of its shortfall (the rollback would catch it within the day), and holding simply forgoes the gain. Build the grid engine, stream the chunks through it, price both actions, and print the Bayes action and one verdict line. No randomness, and the reference solution needs no imports at all: 101 weights, multiplication, and normalization — the whole of Part E's belief machinery in one deterministic program.",
    requirements: [
        "Build the grid of 101 candidate conversion rates 0.00, 0.01, …, 1.00 and keep the engine's whole state as one weight per candidate — no randomness anywhere: the machine is exact arithmetic on those 101 numbers",
        "State the prior out loud — Beta(3, 7) evaluated on the grid and normalized (the Beta constant cancels, so the kernel p²(1−p)⁶ is enough) — and print its mean, 95% credible interval and P(p > 0.20) before any data arrives",
        "After each chunk of (successes, visitors) — (6, 20), (14, 40), (33, 100) — multiply every weight by that chunk's likelihood pᵏ(1−p)ⁿ⁻ᵏ, renormalize, and print the posterior mean, the 95% credible interval from the grid's percentiles, and P(p > 0.20)",
        "Update sequentially: each chunk folds into yesterday's normalized posterior, never a re-crunch of the raw log — se-02's batching invariance is the licence — and label each row with the cumulative data (6/20, then 20/60, then 53/160)",
        "After the final chunk, price both actions under the stated loss — shipping gains p − 0.20 per visitor if positive and loses 0.10 × the shortfall if negative; holding forgoes the gain — and print each action's expected loss and the Bayes action (the cheaper mistake)",
        "End with one verdict line that says what the engine now believes and why the action follows; the program must print exactly the same page every time it runs",
    ],
    steps: [
        "Set the stage: BAR = 0.20, the 101-point grid, and the prior — evaluate p²(1−p)⁶ at every candidate, normalize, and check the mean lands at 0.300 before anything else happens",
        "Write report(label, w): the mean as Σ p × weight, the 95% band as the first grid values where the running weight crosses 2.5% and 97.5%, and P(p > 0.20) as the total weight strictly above the bar",
        "Stream the chunks: fold each (k, n) into the weights with pᵏ(1−p)ⁿ⁻ᵏ, renormalize, and report with cumulative labels — watch the interval shrink from [0.07, 0.60] to [0.26, 0.40] while the mean barely moves (0.300 → 0.329)",
        "Price the actions on the final grid: ship's expected loss is Σ w × 0.10 × max(0, 0.20 − p), hold's is Σ w × max(0, p − 0.20) — each an average of prices over beliefs, se-03's arithmetic with an asymmetric table",
        "Print both expected losses (ship's needs about nine decimals to be visible at all — it is genuinely tiny), take the Bayes action, and write the verdict line: P(p > 0.20) climbed from about 0.72 to about 0.9999, so expect a decisive ship",
        "Close the loop on the shortcut: the running exponents finish at (2 + 53, 6 + 107), so the grid has been tracking Beta(56, 114) all along — confirm the grid's mean 0.329 agrees with 56 ÷ 170: se-04's conjugate machine, visible through the grid's floorboards",
    ],
    starter:
        "# WORKSHOP E - THE POSTERIOR ENGINE\n# one conversion rate, a stated prior, three chunks of traffic, one decision\n\nBAR = 0.20                            # the old page's rate: the bar to beat\nGRID = [i / 100 for i in range(101)]  # 101 candidate conversion rates 0.00 .. 1.00\nA, B = 3, 7                           # the stated belief before any data: Beta(3, 7)\n\n# TODO 1: the prior -- evaluate the Beta(3, 7) kernel p**(A-1) * (1-p)**(B-1) on the\n#         grid, then normalize the 101 weights so they sum to 1\n# TODO 2: report(label, w) -- print the posterior mean, the 95% credible interval\n#         from the grid's cumulative percentiles (2.5% and 97.5%), and P(p > 0.20)\n# TODO 3: fold in each chunk of (successes, visitors) in [(6, 20), (14, 40),\n#         (33, 100)]: multiply every weight by p**k * (1-p)**(n-k), renormalize,\n#         and report after each chunk with cumulative labels -- yesterday's\n#         posterior is today's prior\n# TODO 4: price the actions -- shipping loses 0.10 * max(0, 0.20 - p) per visitor\n#         when the page is worse; holding forgoes max(0, p - 0.20) when it is\n#         better. Each action's expected loss = the posterior-weighted average\n# TODO 5: print the expected loss of ship vs hold, the Bayes action (the cheaper\n#         one), and one verdict line that says what the engine now believes\n",
    solution:
        "# WORKSHOP E - THE POSTERIOR ENGINE\n# one conversion rate, a stated prior, three chunks of traffic, one decision\n\nBAR = 0.20                                   # the old page's rate: the bar to beat\nGRID = [i / 100 for i in range(101)]         # 101 candidate conversion rates 0.00 .. 1.00\nA, B = 3, 7                                  # the stated belief before any data: Beta(3, 7)\n\nw = [p ** (A - 1) * (1 - p) ** (B - 1) for p in GRID]   # the prior on the grid\nw = [x / sum(w) for x in w]                  # normalize (the Beta constant cancels)\n\ndef report(label, w):\n    mean = sum(p * wt for p, wt in zip(GRID, w))        # the balance point\n    cum, lo, hi = 0.0, None, None\n    for p, wt in zip(GRID, w):                          # middle 95%: grid percentiles\n        cum += wt\n        if lo is None and cum >= 0.025:\n            lo = p\n        if hi is None and cum >= 0.975:\n            hi = p\n    over = sum(wt for p, wt in zip(GRID, w) if p > BAR)  # P(p > 0.20)\n    print(f\"{label:<18}mean {mean:.3f}   95% CI [{lo:.2f}, {hi:.2f}]   P(p > 0.20) = {over:.4f}\")\n    return over\n\nprint(\"THE POSTERIOR ENGINE - one conversion rate, a Beta(3, 7) prior, 160 visitors in three chunks\")\nprior_over = report(\"prior Beta(3, 7)\", w)\nfinal_over = prior_over\nk_seen = n_seen = 0\nfor k, n in [(6, 20), (14, 40), (33, 100)]:  # the traffic arrives in chunks\n    k_seen, n_seen = k_seen + k, n_seen + n\n    w = [wt * p ** k * (1 - p) ** (n - k) for wt, p in zip(w, GRID)]\n    w = [x / sum(w) for x in w]\n    final_over = report(f\"after {k_seen}/{n_seen}\", w)\n\nprint()\nprint(\"the prices: shipping gains p - 0.20 per visitor if positive,\")\nprint(\"            loses 0.10 x the shortfall if negative; holding forgoes the gain.\")\nel = {\n    \"ship\": sum(wt * 0.10 * max(0.0, BAR - p) for p, wt in zip(GRID, w)),\n    \"hold\": sum(wt * max(0.0, p - BAR) for p, wt in zip(GRID, w)),\n}\naction = min(el, key=el.get)\nprint(f\"expected loss:  ship {el['ship']:.9f}  vs  hold {el['hold']:.6f}  (conversions per visitor)\")\nprint(f\"Bayes action: {action}\")\nprint(f\"VERDICT: {action} the new page - P(p > 0.20) climbed {prior_over:.4f} -> {final_over:.4f} over 160 visitors; holding would forfeit {el['hold']:.4f} conversions per visitor to shipping's {el['ship']:.9f}.\")\n",
    expectedOutput:
        "THE POSTERIOR ENGINE - one conversion rate, a Beta(3, 7) prior, 160 visitors in three chunks\nprior Beta(3, 7)  mean 0.300   95% CI [0.07, 0.60]   P(p > 0.20) = 0.7249\nafter 6/20        mean 0.300   95% CI [0.15, 0.47]   P(p > 0.20) = 0.8780\nafter 20/60       mean 0.329   95% CI [0.22, 0.44]   P(p > 0.20) = 0.9913\nafter 53/160      mean 0.329   95% CI [0.26, 0.40]   P(p > 0.20) = 0.9999\n\nthe prices: shipping gains p - 0.20 per visitor if positive,\n            loses 0.10 x the shortfall if negative; holding forgoes the gain.\nexpected loss:  ship 0.000000023  vs  hold 0.129412  (conversions per visitor)\nBayes action: ship\nVERDICT: ship the new page - P(p > 0.20) climbed 0.7249 -> 0.9999 over 160 visitors; holding would forfeit 0.1294 conversions per visitor to shipping's 0.000000023.",
    concepts: [
        "grid approximation: candidates, prior column, likelihood column, normalize (se-02)",
        "sequential updating — yesterday's posterior is today's prior",
        "the credible interval from posterior percentiles (se-03)",
        "posterior tail probabilities: P(p > 0.20)",
        "expected loss and the Bayes action under an asymmetric loss table (se-03)",
        "the Beta-binomial conjugate shortcut underneath the grid (se-04)",
    ],
};
