/**
 * PART D — TESTING AND RELATIONSHIPS, fragment 6 (the finisher, chunk SC-D6):
 * lesson sd-11 + the part assessment + workshop.
 *
 * sd-11 assembles the whole part into one weekly ritual on a single story —
 * a mobile-checkout redesign: declare the primary metric and guardrails
 * BEFORE the data, power-plan the sessions per arm with Cohen's h (the
 * arcsine effect-size ruler for rates, new here), randomize every session,
 * run fixed-horizon (sd-05's peeking sin, quantified by simulation in the
 * advanced exercise: daily looks took the 5.1% promise to 22.4% on a
 * do-nothing change), run the two-proportion z, and close with the verdict
 * block — p, lift with its interval, effect size, and a guardrail veto that
 * holds the ship. Every formula the part taught appears exactly once, in
 * lifecycle order.
 *
 * The assessment covers sd-02 (p-value reading), sd-03 (paired design),
 * sd-04 (Type I/II), sd-05 (multiple testing), sd-06/sd-07
 * (correlation-causation) and sd-08 (slope reading); the workshop runs the
 * complete two-proportion pipeline by hand on the brief's counts
 * (312/5,030 vs 357/5,020) — a near-miss whose verdict is the honest one:
 * don't ship, don't eulogise, run longer.
 *
 * Every Python output below is the real stdout of the snippet, produced by
 * running it on CPython (chunk-protocol amendment to the master brief).
 */
import type { StatAssessment, StatLesson, StatWorkshop } from "@/lib/statscourse/types";
import { flowDiagram } from "@/lib/mathcourse/svgfig";

export const fragD6: StatLesson[] = [
    // =========================================================================
    // sd-11 — THE HONEST A/B TEST, END TO END
    // =========================================================================
    {
      slug: "sd-11",
      title: "The Honest A/B Test, End to End",
      minutes: 40,
      summary:
        "Part D assembled into one weekly ritual on a single checkout redesign: declare the metric and the guardrails before the data, size the run with Cohen's h, randomize every session, hold the horizon fixed, then read p, lift, interval and guardrails together — and let a human decide.",
      objectives: [
        "Walk the full A/B lifecycle in order — declare, power-plan, randomize, run fixed-horizon, test, report, decide — and say which decisions must precede the data and why",
        "Plan a two-arm rates test: translate a baseline and a smallest-worth-having lift into sessions per arm via Cohen's h",
        "Run the two-proportion z by hand — pooled standard error for the test, unpooled for the interval — and explain why the two yardsticks differ",
        "Read a complete verdict block (p, absolute and relative lift, interval, guardrails) and choose ship / don't ship / iterate with reasons",
        "Explain why peeking and metric-switching break the 5% promise, and what honest platforms do about it",
      ],
      prerequisites: ["sd-10"],

      analogy: {
        scene:
          "Every second Saturday, the Sablon olive cooperative runs a blind tasting at its market stall: the old press in one unmarked glass, the new cold-press in another, and which glass comes first decided by Ines's coin. The scorecards are printed the night before — the same five-point sheet for everyone, because a scale invented on Sunday afternoon would be a scale invented for whatever happened to be winning by Sunday afternoon. The cards go into a sealed tin and are counted only when the stall closes: Ines's uncle learned the hard way that tallying after every third taster tempts a person to call the winner while the queue still stretches round the corner, and a competition called at three o'clock was never the same competition as one called at six. And down the side of every card runs one extra line — 'would you pay two euros more for this bottle?' — because a press that tastes glorious and costs the cooperative a fortune to run is not a winner, whatever the tally says.",
        bridge:
          "An honest A/B test is Ines's stall at the scale of a website: one coin per visitor, one scorecard printed in advance, one sealed tin, and one extra line on the card asking what the change costs. This lesson runs the whole ceremony in order — because the order is not bureaucracy; it is what makes the Sunday count mean anything at all.",
      },

      intuition: [
        "Every tool this part taught arrived in its own lesson, on its own small dataset: the boring default, the distance measured in wobbles, the one-in-twenty false-alarm budget, the size of the win, the trap of asking many questions at once. Today they run as one pipeline, in one fixed order, on one story — and the order is the lesson. Rules written before the data arrives are promises; the same rules invented afterward are stories. A team that decides what it is measuring, how much evidence it will gather, and when it will stop, all before the first visitor arrives, has built a machine whose Sunday count means something. Move any one of those decisions to Sunday afternoon and the machine quietly becomes a mirror: it will reflect whatever the team was already hoping to see, with a number attached.",
        "The before-data phase has three jobs. First, name the one number the change is supposed to move — checkouts completed, orders per session, minutes to first action — and write down the numbers it must not break: page speed, refunds, support contacts, unsubscribes. One number to win on; a handful that can veto. Second, decide how much evidence to buy. A change too small to matter is not worth testing, and a change worth having needs a known quantity of visitors before luck and improvement part company — and the price follows the square law from earlier in the part: wanting to catch a change half the size means gathering roughly four times the visitors. Third, the coin. Every visitor draws old or new at random, and the lottery is doing invisible work: it makes the two crowds alike in every way except the change itself — the same mix of hurried and unhurried, phone and laptop, Tuesday and Saturday — which is the only reason a gap between them can be blamed on the change rather than on who happened to land in which crowd.",
        "Then the hardest phase: waiting. The dashboard exists, the numbers move every morning, and nobody enjoys letting a finish line they could peek at just sit there. But every early look that could end the test is another chance for plain luck to look like a win, and stopping the moment you are ahead is the most luck-friendly stopping rule ever invented. This lesson's closing exercise makes the damage precise: a do-nothing change watched daily for two weeks called a false winner more than four times as often as the same test read once, at the planned end. The honest discipline is dull and effective — fix the end before the start, in whole weeks so every weekday gets its turn, and let the dashboard gather dust until then.",
        "And finally the verdict, which is not one number but a small block. Is the gap real, or could the coin have produced it by itself? How big is it, in points and in percent? How surely — what is the honest range around the estimate? What did it cost on the veto lines? And the sentence every honest report owes its reader: what this test does not say — why the change works, which visitors it works on, whether it still works next quarter. Then a person decides: ship it, kill it, or iterate. The test produces evidence; the decision belongs to whoever owns the consequences. That ritual — declare, size, randomize, wait, read the whole block, decide — runs weekly at thousands of companies, and by the end of this lesson you will have run it once, end to end, by hand.",
      ],

      terminology: [
        {
          term: "A/B test",
          plain: "Flip a coin for every visitor: half see the old version (A), half the new (B), and the pre-declared scorecard is compared between crowds.",
          formal: "A controlled experiment that assigns units (sessions, users) at random to variants and compares a pre-declared outcome; the random assignment balances known and unknown confounders on average (sd-07's cure, mechanized), which is what licenses blaming the measured gap on the change.",
        },
        {
          term: "Primary metric",
          plain: "The ONE number the test was designed to move — chosen before any data exists, like the scorecard printed the night before.",
          formal: "The single pre-registered outcome the experiment is sized and confirmatorily tested on; every other readout is secondary or exploratory and cannot carry the launch verdict.",
        },
        {
          term: "Guardrail metric",
          plain: "The numbers the new version must not break — speed, refunds, support contacts, unsubscribes. The extra line on the scorecard.",
          formal: "A pre-declared secondary metric with a tolerance threshold; a breach can veto a launch even when the primary metric wins, because the decision is priced on the whole card, not the headline score.",
        },
        {
          term: "Fixed-horizon test",
          plain: "Decide when the test ends before it starts — and don't read the tally until the tin is opened.",
          formal: "A design whose sample size and stopping rule are committed before data collection; interim looks with the option to stop inflate the Type I rate above α (sd-05's family problem, now spread across looks in time), which sequential-testing modes correct for by adjusting the bar.",
        },
        {
          term: "Lift",
          plain: "How much better B did than A — in percentage points, or as a share of A's rate.",
          formal: "The estimated difference in the metric between variants, reported absolute (percentage points for rates) or relative (share of the control rate), and always carried with its confidence interval — a lift without its interval is half a number.",
        },
        {
          term: "Cohen's h",
          symbol: "h",
          plain: "The effect-size ruler for rates: the arcsine-squeezed gap between two proportions.",
          formal: "h = 2·arcsin(√p₁) − 2·arcsin(√p₀), the variance-stabilized difference of two proportions: the arcsine transform equalizes the wobble across rates (a 6% rate and a 50% rate become comparable), giving d-like anchors (0.2 / 0.5 / 0.8) and the planning formula n per arm = 2(z* + z_power)² ÷ h².",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "hypothesis",
          title: "The hypothesis lab: the verdict's moving parts, one last time",
        },
        {
          kind: "figure",
          spec: {
            svg: flowDiagram([
              "Declare: one primary metric + guardrails",
              "Power-plan: n per arm from the smallest lift worth having",
              "Randomize: every session a coin flip",
              "Run fixed-horizon: no peeking until the planned end",
              "Test: the two-proportion z (pooled SE)",
              "Report: p + lift + CI + effect size",
              "Decide: ship / don't ship / iterate",
            ]),
            caption:
              "The lifecycle of an honest A/B test — and the order is the honesty. Everything above the green box happens before a single session is spent: the metric, the size, the horizon, the assignment. The green box is the only step that is not statistics — it is a human reading statistics. Boxes 5 and 6 are where Part D's formulas live; boxes 1–4 decide whether those formulas mean anything.",
            alt: "A vertical flow diagram of seven steps: declare one primary metric and guardrails; power-plan the sample size from the smallest lift worth having; randomize each session by coin flip; run to a fixed horizon without peeking; run the two-proportion z test with pooled standard error; report p with lift, interval and effect size; and decide between ship, don't ship, and iterate.",
          },
        },
      ],

      derivation: {
        title: "One A/B test, start to finish: the checkout redesign",
        intro:
          "One change carries the whole lesson: a redesigned mobile checkout. Last quarter's logs put baseline completion at 6.0%; the smallest lift that would change the roadmap is +1.2 percentage points. Two-sided bar: 5%. Every formula Part D taught appears exactly once, in the order the lifecycle demands.",
        steps: [
          {
            do: "Declare before any data exists: the primary metric, the boring default, the bar, and the veto lines.",
            math: "primary: checkout rate · H₀: p_T = p_C · H₁: p_T ≠ p_C · α = 0.05 · guardrails: load time, refunds, support contacts",
            why: "sd-05's registered analysis, mechanized: the question is fixed before the data can vote on it, and the guardrails are part of the verdict from the first minute.",
          },
          {
            do: "Size the study on Cohen's h — the arcsine squeeze that puts two rates on one effect-size ruler.",
            math: "h = 2·arcsin(√0.072) − 2·arcsin(√0.060) = 0.04838",
            why: "Raw proportions wobble by an amount that depends on where they sit (a 6% rate wobbles less than a 50% one); the arcsine transform equalizes the wobble, so h works like sd-04's d — same 0.2 / 0.5 / 0.8 anchors.",
          },
          {
            do: "Sessions per arm from sd-04's two-fence argument, h on the throne d held.",
            math: "n per arm = 2(z* + z₈₀)² ÷ h² = 15.70 ÷ 0.04838² = 6,707 → plan 6,750",
            why: "On the arcsine scale each arm's transformed rate wobbles with spread 1 ÷ √n, so the difference wobbles √(2 ÷ n) — the same algebra that gave n ≈ 16 ÷ d² for means. The +1.2pp lift is worth one full week of the site's 21,600 eligible sessions.",
          },
          {
            do: "Randomize every eligible session 50/50 and run one full week, fixed horizon — no peeking. The tin opens on Friday.",
            math: "control: 405 checkouts in 6,712 sessions · treatment: 472 in 6,734",
            why: "The coin is sd-07's cure mechanized: random assignment scrambles every confounder on average, so the two crowds differ by the change or by luck — there is no third suspect.",
          },
          {
            do: "The two-proportion z: the gap, measured against the pooled yardstick the boring default asserts.",
            math: "p̂_C = 6.034% · p̂_T = 7.009% · pooled = 877 ÷ 13,446 = 6.522% · SE = √(0.0652 × 0.9348 × (1/6712 + 1/6734)) = 0.004259",
            why: "Under H₀ there is one world and one rate, so the test borrows that single pooled rate to build its yardstick — sc-07's proportion machinery, now comparing two arms instead of estimating one.",
          },
          {
            do: "Signal over noise, then the tail: z = 2.29, p = 0.022.",
            math: "z = (0.07009 − 0.06034) ÷ 0.004259 = 2.29 → two-sided p = 0.0220",
            why: "sd-01's standardized distance and sd-02's tail-area reading, run on proportions — with 13,446 sessions the fat-tailed t correction is a rounding error (df in the thousands).",
          },
          {
            do: "The interval refuses the pooled yardstick — and the change-nothing story with it.",
            math: "SE_unpooled = √(p̂_T(1−p̂_T)/n_T + p̂_C(1−p̂_C)/n_C) = 0.004258 → lift 0.975pp ± 0.835pp = [+0.141, +1.810] pp",
            why: "The interval estimates the world as it is, so it uses each arm's own rate: pooled for the test (which assumes H₀ to judge it), unpooled for the estimate (which does not). Here the two SEs land within 0.000001 of each other — balanced arms, close rates — a coincidence of this data, not a rule.",
          },
        ],
        result:
          "The redesign clears its pre-declared bar: z = 2.29, two-sided p = 0.022, lift +0.98 percentage points, 95% CI [+0.14, +1.81] — real, and worth roughly half a million dollars a year at site scale (Example 2 prices it). The verdict block still has unread lines: the guardrails. Example 1 reads them — and they hold the ship.",
      },

      examples: [
        {
          title: "Example 1 — The guardrail that vetoed the winner",
          problem:
            "The same run's support-contact guardrail: 63 of 6,712 control sessions (0.94%) raised a support ticket from the checkout, against 96 of 6,734 treatment sessions (1.43%). Run the same machine on the guardrail column and read the two verdicts together.",
          steps: [
            { do: "Pull the guardrail counts from the same run — same sessions, new column, pre-declared as a veto line.", math: "contacts: control 63/6,712 = 0.939% · treatment 96/6,734 = 1.426%" },
            { do: "Same machine: pooled rate, then the standardized gap.", math: "pooled = 159 ÷ 13,446 = 1.183% · SE = 0.001865 · z = 0.00487 ÷ 0.001865 = 2.61" },
            { do: "Verdict on the veto line: the increase is real, not wobble.", math: "p = 0.0090 < 0.05 · lift +0.487pp, 95% CI [+0.122, +0.852] pp" },
            { do: "Read both verdicts side by side — a real win priced against a real cost.", math: "primary: +0.98pp, p = 0.022 · guardrail: +0.49pp contacts, p = 0.009" },
          ],
          answer:
            "The redesign wins its primary and breaks a guardrail: support contacts rose from 0.94% to 1.43% of checkout sessions (z = 2.61, p = 0.009, 95% CI [+0.12, +0.85] pp) — about 5,470 extra contacts a year at site scale. The honest decision is HOLD: the win is real and so is the cost, and the next move belongs to a human — investigate which step drives the contacts, fix it, retest — not a ship, and not a eulogy for a genuinely promising change. A test rarely hands you the decision; it hands you the numbers a decision needs.",
          check: {
            code: "import math\nnC, nT = 6712, 6734\nxC, xT = 63, 96      # support contacts, control / treatment\npC, pT = xC / nC, xT / nT\npool = (xC + xT) / (nC + nT)\nse = math.sqrt(pool * (1 - pool) * (1 / nC + 1 / nT))\nz = (pT - pC) / se\np = math.erfc(abs(z) / math.sqrt(2))\nse_ci = math.sqrt(pC * (1 - pC) / nC + pT * (1 - pT) / nT)\nlo, hi = (pT - pC) - 1.96 * se_ci, (pT - pC) + 1.96 * se_ci\nprint(f'guardrail readout: contacts {xC}/{nC} = {pC:.3%} -> {xT}/{nT} = {pT:.3%}')\nprint(f'pooled = {pool:.3%}, z = {z:.3f}, two-sided p = {p:.4f}')\nprint(f'lift = {(pT - pC) * 100:+.3f} pp, 95% CI [{lo * 100:+.3f}, {hi * 100:+.3f}] pp')\nprint(f'at site scale (21,600 checkout sessions/week): {(pT - pC) * 21600 * 52:+,.0f} contacts/year')",
            output: "guardrail readout: contacts 63/6712 = 0.939% -> 96/6734 = 1.426%\npooled = 1.183%, z = 2.612, two-sided p = 0.0090\nlift = +0.487 pp, 95% CI [+0.122, +0.852] pp\nat site scale (21,600 checkout sessions/week): +5,470 contacts/year",
            note: "The same six lines of arithmetic, run on the veto column — the guardrail is not an opinion, it is a second test that was pre-declared alongside the first.",
          },
        },
        {
          title: "Example 2 — What the win is worth, with its honesty intact",
          problem:
            "Translate the primary result into money the roadmap conversation can use. The site gets 21,600 eligible checkout sessions a week, average order value is $46, and the test estimated a lift of +0.975pp with 95% CI [+0.141, +1.810] pp. What is the change worth per year — and what is the honest sentence?",
          steps: [
            { do: "Scale the point lift to the site's eligible traffic.", math: "0.975pp × 21,600 sessions/week × 52 weeks = 10,953 extra checkouts/year" },
            { do: "Multiply by average order value.", math: "10,953 × $46 = $503,859/year" },
            { do: "Propagate the interval, not just the point — the low and high ends are the same arithmetic.", math: "low: 0.141pp → $72,747/yr · high: 1.810pp → $935,021/yr" },
          ],
          answer:
            "About half a million dollars a year at the point estimate — but the honest sentence carries the interval: somewhere between roughly $73,000 and $935,000 a year. That spread is not a failure of the test; it is what one week of traffic can pin down, and it is why the business conversation is about confidence as well as direction. And if the guardrail from Example 1 is fixed and retested, the retest's interval will also decide whether the fix kept the win — Part C's intervals doing product work.",
          check: {
            code: "lift, lo, hi = 0.009752, 0.001408, 0.018097   # the primary test's numbers\nWEEKS, SESSIONS, AOV = 52, 21_600, 46        # per year; eligible sessions/week; order value\nfor name, l in (('point', lift), ('low', lo), ('high', hi)):\n    orders = l * SESSIONS * WEEKS\n    print(f'{name:>5}: {l * 100:.2f} pp -> {orders:8,.0f} orders/yr -> ${orders * AOV:9,.0f}/yr')",
            output: "point: 0.98 pp ->   10,953 orders/yr -> $  503,859/yr\n  low: 0.14 pp ->    1,581 orders/yr -> $   72,747/yr\n high: 1.81 pp ->   20,327 orders/yr -> $  935,021/yr",
            note: "The interval propagates through the business arithmetic unchanged — a range in, a range out, and no fake precision anywhere.",
          },
        },
      ],

      programming: {
        intro:
          "Before the data: the planning desk. Cohen's h turns a baseline and a smallest-worth-having lift into sessions per arm, and the site's weekly traffic turns sessions into weeks of patience. This is the paragraph teams write before any experiment exists — and the same arithmetic, run backwards on observed data, is what the Workshop's post-mortem uses to explain its near-miss.",
        code: "import math\ndef phi(p):  # Cohen's arcsine transform: the scale where rates compare cleanly\n    return 2 * math.asin(math.sqrt(p))\nz_star, z_80 = 1.959964, 0.841621\nBASE, TRAFFIC = 0.060, 21_600   # baseline conversion; eligible sessions per week\nprint(f'planning the checkout test: baseline {BASE:.1%}, {TRAFFIC:,} eligible sessions/week')\nprint(f\"{'planned lift':>13}{'h':>9}{'n per arm':>11}{'weeks':>7}\")\nfor pp in (0.4, 0.8, 1.2, 1.6):\n    h = phi(BASE + pp / 100) - phi(BASE)\n    n = 2 * (z_star + z_80) ** 2 / h ** 2\n    label = f'+{pp:.1f} pp'\n    print(f'{label:>13}{h:>9.4f}{n:>11,.0f}{math.ceil(2 * n / TRAFFIC):>7d}')\nprint('the square law prices patience: half the lift, four times the weeks')",
        output: "planning the checkout test: baseline 6.0%, 21,600 eligible sessions/week\n planned lift        h  n per arm  weeks\n      +0.4 pp   0.0166     57,043      6\n      +0.8 pp   0.0327     14,679      2\n      +1.2 pp   0.0484      6,707      1\n      +1.6 pp   0.0637      3,873      1\nthe square law prices patience: half the lift, four times the weeks",
        explanation: [
          "The planner is sd-04's two-fence formula with h on the throne: n per arm = 2(z* + z₈₀)² ÷ h² — 6,707 sessions per arm to catch a +1.2pp lift at 80% power, the number this lesson's derivation planned the week around.",
          "The weeks column is where statistics meets the roadmap: the +0.4pp line needs six weeks of traffic, which is often longer than the quarter's patience — teams test big swings or don't test.",
          "Doubling the planned lift cuts the price nearly fourfold (57,043 → 14,679 per arm): the square law from Part C, now charging rent on a calendar.",
        ],
      },

      practiceConnection: {
        title: "Where the lifecycle runs weekly",
        body: [
          "This lesson is the operating system of product growth. Experimentation platforms — the tooling behind feature flags, at companies from mid-size startups to Microsoft- and Netflix-scale operations — exist largely to enforce the ceremony: you declare one primary metric and its guardrails before launch, the platform computes the sample size from a minimum detectable effect (sd-04's calculator, productised), assigns every session by hash rather than by taste, and refuses to call the result before the planned traffic arrives. Kohavi, Tang and Xu's book Trustworthy Online Controlled Experiments documents the practice at large scale: an overall evaluation criterion declared up front, guardrails with thresholds that can halt a rollout automatically, and A/A tests auditing the pipeline itself — sd-05's discipline, compiled into infrastructure.",
          "The same skeleton runs wherever a comparison must be trusted. Email marketing tools put subject lines through the ceremony weekly. Clinical trials are the lifecycle with a regulatory stamp — protocol, power paragraph, randomization, a fixed analysis plan — and the registered-report movement is the pre-declaration step arriving in academic clothing. And the iterate branch is the most common output of all: mature teams expect most tests to lose or tie, which is exactly why the verdict block exists — an honest near-miss with its interval is a roadmap input, not an embarrassment. The teams that win are rarely the ones with the best ideas; they are the ones whose Monday numbers mean what they claim to mean.",
        ],
        usedBy: [
          "A/B testing platforms and feature-flag tools",
          "conversion-rate optimization programmes",
          "email subject-line testing",
          "clinical trial protocols",
          "large-scale experimentation teams (Microsoft ExP, Netflix)",
        ],
      },

      exercises: [
        {
          id: "sd-11-e1",
          tier: "beginner",
          title: "The readout that wasn't a readout",
          prompt:
            "A growth team's launch review contains exactly one sentence: 'Variant B won — p = 0.04; shipping Monday.' (a) In one sentence, what does the 0.04 actually license them to claim? (b) Name two numbers the review omits that any honest verdict needs. (c) Name two questions about how the test was run that could invalidate even the 0.04.",
          hint: "sd-02 says what a p-value is; sd-05 says what happens to tests whose questions were chosen after the data.",
          solution: {
            approach:
              "Interrogate the sentence the way sd-02 and sd-05 trained you to: what does the number price, what is missing from it, and what happened before the number was printed?",
            steps: [
              { do: "Decode the p-value: it prices the DATA under the boring default, nothing more.", math: "p = 0.04 = P(gap this lopsided | the change does nothing)" },
              { do: "Missing number 1: the size of the win with its interval.", math: "e.g. '+0.9pp, 95% CI [+0.2, +1.6]' — absent from the slide" },
              { do: "Missing number 2: the guardrail readout (and, in the appendix, the planned n and power).", math: "guardrails: latency, refunds, support contacts — none reported" },
              { do: "Process questions: metric declared before launch? Horizon fixed? Planned n reached?", math: "metric-switching and peeking are unpriced extra tests (sd-05)" },
            ],
            answer:
              "(a) If the change did nothing, a gap this lopsided would show up about 4 times in 100 — the data are awkward for the boring default, and that is the entire claim. (b) The verdict needs at least the effect size with its interval and the guardrail readout; the planned sample size belongs in the fine print of any honest report. (c) Was the primary metric chosen before the data, was the horizon fixed, and did anyone stop the test when the number looked good? Any 'no' quietly changes what the 0.04 means — it is no longer the price of one pre-declared question, and it cannot be read as if it were.",
          },
        },
        {
          id: "sd-11-e2",
          tier: "intermediate",
          title: "The near-miss, worked by hand",
          prompt:
            "A smaller team ran the same checkout redesign with 2,400 sessions per arm: control converted 132 of them (5.50%), treatment 156 (6.50%). Work the verdict by hand: both proportions, the pooled rate, the two-proportion z, the two-sided p, the 95% CI for the absolute lift, and Cohen's h. Then compute the sessions per arm this observed effect would have needed for 80% power, and write the honest one-sentence verdict — their platform called it 'no winner'.",
          hint: "Pooled rate = 288/4,800 = 6.000%; the pooled and unpooled standard errors land within 0.000002 of each other here; planning uses n per arm = 15.70 ÷ h².",
          solution: {
            approach:
              "Run the derivation's machine on the smaller numbers, then judge the study against its own effect size: the platform's 'no winner' and the study's underpowered design are two different diagnoses, and only one is honest.",
            steps: [
              { do: "Proportions and the pooled world under the boring default.", math: "p̂_C = 5.500% · p̂_T = 6.500% · pooled = 288 ÷ 4,800 = 6.000%" },
              { do: "The standardized gap with the pooled yardstick.", math: "SE = √(0.06 × 0.94 × (2/2400)) = 0.006856 → z = 0.0100 ÷ 0.006856 = 1.459" },
              { do: "The tail, and the interval that agrees with it.", math: "p = 0.1447 · lift +1.00pp, 95% CI [−0.34, +2.34] pp" },
              { do: "The size, and what it reveals about the study itself.", math: "h = 0.04214 → n for 80% power = 15.70 ÷ 0.04214² = 8,839 per arm (they ran 2,400)" },
            ],
            answer:
              "z = 1.46, two-sided p = 0.145, lift +1.00pp with 95% CI [−0.34, +2.34] — the platform is right that there is no winner, and wrong if anyone hears 'no effect': the interval runs from a slight loss to a +2.3pp win, and the observed effect would have needed 8,839 sessions per arm — about 3.7× what ran — to be caught four times in five. The honest verdict: an underpowered near-miss. Extend the run or test a bigger change; do not ship, and do not bury it either.",
            check: {
              code: "import math\nnC, xC, nT, xT = 2400, 132, 2400, 156\npC, pT = xC / nC, xT / nT\npool = (xC + xT) / (nC + nT)\nse = math.sqrt(pool * (1 - pool) * (1 / nC + 1 / nT))\nz = (pT - pC) / se\np = math.erfc(abs(z) / math.sqrt(2))\nse_ci = math.sqrt(pC * (1 - pC) / nC + pT * (1 - pT) / nT)\nlo, hi = (pT - pC) - 1.96 * se_ci, (pT - pC) + 1.96 * se_ci\nh = 2 * math.asin(math.sqrt(pT)) - 2 * math.asin(math.sqrt(pC))\nn80 = 2 * (1.959964 + 0.841621) ** 2 / h ** 2\nprint(f'control {xC}/{nC} = {pC:.3%}, treatment {xT}/{nT} = {pT:.3%}')\nprint(f'pooled = {pool:.3%}, z = {z:.4f}, two-sided p = {p:.4f}')\nprint(f'lift = {(pT - pC) * 100:+.2f} pp, 95% CI [{lo * 100:+.2f}, {hi * 100:+.2f}] pp')\nprint(f'observed h = {h:.4f}: 80% power needs {n80:,.0f} per arm (they ran {nT:,})')",
              output: "control 132/2400 = 5.500%, treatment 156/2400 = 6.500%\npooled = 6.000%, z = 1.4586, two-sided p = 0.1447\nlift = +1.00 pp, 95% CI [-0.34, +2.34] pp\nobserved h = 0.0421: 80% power needs 8,839 per arm (they ran 2,400)",
            },
          },
        },
        {
          id: "sd-11-e3",
          tier: "advanced",
          title: "The Monday dashboard, audited",
          prompt:
            "Simulate the peeking penalty precisely. Write a program that runs 2,000 copies of a two-week A/A test (the change does NOTHING): 100 sessions per arm per day, conversion rate 10%, and a daily look at the running pooled z — record the FIRST day |z| ≥ 1.96, but keep simulating to day 14 so the planned final look is also recorded. Report: the share of runs that call a winner at some daily look; the share whose day-14 reading crosses the bar (the fixed-horizon reader's false-alarm rate — the design's promised 5%); how many peeked flags evaporate by day 14; and the median day of the first false flag. Use seed 7, standard library only. (Starter below.)",
          hint: "One z per day on cumulative counts, pooled the way the test does; never stop drawing — the day-14 read is the fixed-horizon benchmark you are comparing against.",
          starter:
            "import random, math, statistics\nrandom.seed(7)\nP, PER_DAY, DAYS, SIMS = 0.10, 100, 14, 2000\ndef z_of(cC, cT, n):  # running pooled z on cumulative counts\n    pool = (cC + cT) / (2 * n)\n    # TODO: return (cT - cC) / math.sqrt(pool * (1 - pool) * 2 * n)\nfirst_days, final_flags = [], 0\n# TODO: for each run: draw PER_DAY coins per arm per day, note the first\n#       day |z| >= 1.96, but keep drawing to day 14 in every run\n# TODO: count the runs whose day-14 z crosses the bar (fixed-horizon reader)\n# TODO: print: peeked winner rate, final-look rate, evaporated flags,\n#       median day of first false flag\n",
          solution: {
            approach:
              "The stopping rule IS the experiment: same simulated world, two readers — one who peeks daily and one who waits — and the gap between their false-alarm rates is the price of the Monday dashboard. Record the first crossing day but never stop drawing, because the day-14 reading is the benchmark.",
            steps: [
              { do: "One z per day on cumulative counts, pooled exactly as the test pools.", math: "z_d = (c_T − c_C) ÷ √(p̄(1 − p̄) · 2n_d)" },
              { do: "Record the first crossing day; keep drawing to day 14 regardless.", math: "first flag on days 1–14 · final-look flag read at day 14" },
              { do: "Compare the two readers on identical data.", math: "peeked: 447/2,000 = 22.4% · fixed horizon: 101/2,000 = 5.1%" },
              { do: "Read the evaporations: most peeked flags are transient noise, not stable winners.", math: "346 of 447 peeked flags gone by day 14 · median first flag: day 4" },
            ],
            answer:
              "Watching daily turned a 5.1% false-alarm rate into 22.4% — better than one run in five declared a winner from a change that does nothing, and 346 of those 447 false winners would have been quiet at the planned final look: the flag came and went with the wobble. The looks are correlated (the same data accumulates day over day), so the inflation is milder than sd-05's independent-test formula 1 − 0.95¹⁴ ≈ 51% — but it is inflation all the same. That is why platforms either hide interim results or run sequential corrections, and why the lifecycle's fourth box says fixed horizon.",
            check: {
              code: "import random, math, statistics\nrandom.seed(7)\nP, PER_DAY, DAYS, SIMS = 0.10, 100, 14, 2000\ndef z_of(cC, cT, n):\n    pool = (cC + cT) / (2 * n)\n    return (cT - cC) / math.sqrt(pool * (1 - pool) * 2 * n)\nfirst_days, final_flags = [], 0\nfor _ in range(SIMS):\n    cC = cT = 0\n    first = None\n    for d in range(1, DAYS + 1):\n        cC += sum(random.random() < P for _ in range(PER_DAY))\n        cT += sum(random.random() < P for _ in range(PER_DAY))\n        if first is None and abs(z_of(cC, cT, d * PER_DAY)) >= 1.96:\n            first = d\n    if first is not None:\n        first_days.append(first)\n    if abs(z_of(cC, cT, DAYS * PER_DAY)) >= 1.96:\n        final_flags += 1\npeeked = len(first_days)\nprint(f'A/A test, change does nothing: {SIMS:,} runs x {DAYS} daily looks, bar |z| >= 1.96')\nprint(f'called a winner at some daily look: {peeked} ({peeked / SIMS:.1%})')\nprint(f'winner visible at the planned final look: {final_flags} ({final_flags / SIMS:.1%})')\nprint(f'peeked flags that evaporate by day {DAYS}: {peeked - final_flags} of {peeked}')\nprint(f'median day of the first false flag: {statistics.median(first_days):.0f}')",
              output: "A/A test, change does nothing: 2,000 runs x 14 daily looks, bar |z| >= 1.96\ncalled a winner at some daily look: 447 (22.4%)\nwinner visible at the planned final look: 101 (5.1%)\npeeked flags that evaporate by day 14: 346 of 447\nmedian day of the first false flag: 4",
            },
          },
        },
      ],

      quiz: [
        {
          id: "sd-11-q1",
          prompt:
            "Why does the honest A/B lifecycle pin the primary metric before the test starts — and forbid swapping it afterward?",
          options: [
            "It is a platform convention with no statistical content — any metric can carry the verdict",
            "The p-value prices one pre-declared question: a metric chosen after seeing the data was chosen BY the data, and every alternative considered is another test in the family (sd-05's rods in the water)",
            "Because the first metric measured is always the most statistically powerful one",
            "Because guardrails cannot be tested, so the primary metric has to be fixed",
          ],
          correctIndex: 1,
          explanation:
            "A p-value assumes its question was fixed before the data. Switch metrics, slice subgroups, or exclude inconvenient weeks, and each swap is another chance for noise to glitter — the family false-alarm rate climbs past the printed 5% with nothing on the page admitting it. The pre-declared metric keeps the printed price honest; everything else is exploratory and must be labelled as such.",
        },
        {
          id: "sd-11-q2",
          prompt:
            "A team plans a two-week test but reads the dashboard every morning, stopping the first day the running p-value dips under 0.05. The effect of the stopping rule is:",
          options: [
            "None — the final data is the same data whenever you choose to read it",
            "It lowers the false-alarm rate, because early stopping saves sessions",
            "Each early look is another chance for noise to cross the bar, and stopping-when-ahead is the most noise-friendly rule there is: the lesson's A/A simulation called false winners 22.4% of the time against a promised 5%",
            "It only matters when the test is underpowered",
          ],
          correctIndex: 2,
          explanation:
            "The stopping rule is part of the test, not a footnote to it: a reader who may stop whenever the number looks good has given luck many chances to look like signal, and quits precisely when luck is winning. The simulation made it concrete — daily looks on a do-nothing change quadrupled the false-alarm budget, and 346 of the 447 false flags would have evaporated by the planned final day.",
        },
        {
          id: "sd-11-q3",
          prompt:
            "The checkout test ends: primary p = 0.022, lift +0.98pp, 95% CI [+0.14, +1.81]; guardrail p = 0.009, support contacts +0.49pp. The honest decision is:",
          options: [
            "Ship — the primary cleared its bar and its interval excludes zero",
            "Kill it — any guardrail movement vetoes a launch permanently",
            "Hold and investigate: the win is real AND the contact increase is real; the test supplies both numbers, and a human weighs them — fix what drives the contacts, then retest",
            "Ship — support contacts are not the primary metric, so they cannot affect the decision",
          ],
          correctIndex: 2,
          explanation:
            "The verdict block is read whole, not headline-first: a real, quantified win (+0.98pp, worth roughly $504k a year) alongside a real, quantified cost (+0.49pp support contacts, about 5,470 a year). Neither number decides by itself — that is a human call with both numbers on the table — and 'iterate' is the branch the evidence actually points to: investigate, fix, retest.",
        },
      ],

      misconceptions: [
        {
          myth: "An A/B test is just comparing two percentages.",
          why: "The platforms print two rates next to each other, and 47% versus 44% looks like a fact about the world.",
          reality:
            "The two rates are wobble-machines: each is a small scoop from a noisy pot, and the whole lifecycle — sizing, randomization, fixed horizon, the interval — exists to price that wobble before anyone confuses it with a difference. Skip the lifecycle and a three-point gap is indistinguishable from luck, in either direction.",
        },
        {
          myth: "Peeking is harmless as long as you don't physically stop the test — looking is free.",
          why: "Reading a number feels passive: no data is changed, no button is pressed.",
          reality:
            "What breaks is the STOPPING RULE: a reader who can act on a look has given luck an extra chance every morning, and the false-alarm budget inflates with every chance taken — daily looks took the 5% promise to 22.4% in the lesson's simulation. Sequential-testing modes exist precisely because looking is not free; they re-price the bar for every peek.",
        },
        {
          myth: "If the primary metric wins, the decision is made — ship it.",
          why: "The whole apparatus seems designed to produce one yes-or-no, and the yes finally arrived.",
          reality:
            "The test produces evidence, not decisions: the guardrails were pre-declared because they can veto, and the checkout redesign in this lesson won its primary (+0.98pp, p = 0.022) while raising support contacts (p = 0.009) — a hold, an investigation and a retest. Ship / don't ship / iterate belongs to a person who owns the consequences.",
        },
        {
          myth: "A null result means the change does nothing.",
          why: "'No significant difference' reads like 'no difference', and the dashboard prints it in the same font as a fact.",
          reality:
            "An underpowered test returns 'not proven', never 'absent': the Workshop's near-miss ran p = 0.068 with a CI from −0.07pp to +1.88pp — consistent with nothing AND with a win the study was 2.3× too small to confirm. The honest next step is a longer run, not a eulogy.",
        },
      ],

      takeaways: [
        "One story, in order: declare (metric + H₀ + α + guardrails) → power-plan → randomize → run fixed-horizon → test → size + interval → decide. The order is the honesty.",
        "The p-value prices one pre-declared question; a metric swapped after the data is another rod in the water, and daily peeking took a promised 5% false-alarm rate to 22.4%.",
        "Report the verdict block, not the headline: p says real, the lift with its interval says how much and how surely, the relative lift says what it is worth in business units.",
        "Guardrails are part of the verdict: a primary win with a broken guardrail is a hold — investigate and retest — not a ship and not a death sentence.",
        "Cohen's h is the effect-size ruler for rates: h = 2·arcsin(√p₁) − 2·arcsin(√p₀), and n per arm ≈ 2(z* + z_power)² ÷ h² plans the run before a single session is spent.",
      ],
    },
];

// =========================================================================
// PART D ASSESSMENT — six questions, ids sd-as-1 … sd-as-6
// =========================================================================

export const fragDAssessment: StatAssessment = {
  questions: [
    {
      id: "sd-as-1",
      prompt:
        "A two-sided test of a new pricing page returns p = 0.03. The reading that is actually correct is:",
      options: [
        "There is a 97% probability the new page is better than the old one",
        "There is a 3% probability that the observed difference is due to chance",
        "If the new page changed nothing, a conversion gap this large or larger would appear about 3% of the time — the data are awkward for the change-nothing story, and that is all the number says",
        "The new page improves conversion by 3%",
      ],
      correctIndex: 2,
      explanation:
        "p = P(data this extreme | H₀), never P(H₀ | data) and never an effect size: 0.03 says the gap would be a 1-in-33 fluke under the boring default — sd-02's first and most expensive misreading, and the reason every verdict block carries a size and an interval next to its p.",
    },
    {
      id: "sd-as-2",
      prompt:
        "A platform measures the same 40 database servers' query latency before and after a deploy — each server appears in both columns. The analysis that matches this design is:",
      options: [
        "An independent two-sample t-test on the before and after columns, treating them as two unrelated groups of forty",
        "Subtract each server's after from its before, then run a one-sample t-test on the forty differences against zero",
        "A one-sample t-test of the after column against the SLA threshold",
        "Run all three and report whichever returns the smallest p-value",
      ],
      correctIndex: 1,
      explanation:
        "Each server is its own control: the evidence is the single column of forty differences, tested against the change-nothing default of zero. Feeding the two columns to a two-sample test floods the comparison with server-to-server baseline noise — the mistake that dissolved sd-03's stress-workshop finding from p = 0.0039 to p = 0.23 on identical numbers.",
    },
    {
      id: "sd-as-3",
      prompt:
        "A fraud team retunes its alerting so that perfectly honest transactions are flagged 0.5% of the time instead of 2%, holding everything else fixed. What happens to the two error types?",
      options: [
        "Both improve — a stricter system is a better system in every way",
        "False alarms drop fourfold, and genuinely fraudulent transactions are now caught less often — power falls",
        "False alarms drop and the catch rate is unchanged: the threshold only affects honest traffic",
        "Neither error rate changes; only the labels move",
      ],
      correctIndex: 1,
      explanation:
        "One dial, two errors, a fixed pile of evidence: tightening the flag threshold sends fewer honest transactions to review AND demands stronger evidence before fraud is called, so real fraud of a given size slips through more often (β rises, power falls). Only more evidence or less noise moves both rates the right way — sd-04's smoke-detector panel.",
    },
    {
      id: "sd-as-4",
      prompt:
        "A launch dashboard tracks 20 independent metrics during a change that — unknown to the team — does absolutely nothing, each tested at α = 0.05. The chance that at least one metric looks 'significant' is closest to:",
      options: [
        "5% — each test keeps its own budget",
        "100% — twenty tests at 5% each guarantee something fires",
        "1 − 0.95²⁰ ≈ 64% — the only quiet dashboard is one where all twenty tests stay silent, and that happens about 36% of the time",
        "0.05²⁰ — essentially zero, because quiet is the default",
      ],
      correctIndex: 2,
      explanation:
        "At-least-one questions invert: P(any flag) = 1 − P(all quiet) = 1 − 0.95²⁰ ≈ 0.642. Two such launches in three manufacture a 'win' from nothing — which is why mature platforms demand one pre-declared primary metric, treat the rest as descriptive, and correct the family (sd-05).",
    },
    {
      id: "sd-as-5",
      prompt:
        "Across 300 cities, the number of physicians per capita correlates positively with disease mortality. The statistically honest first reaction is:",
      options: [
        "Physicians cause deaths — the correlation is established, so the staffing should be cut",
        "The correlation must be a data-entry error; such an awkward direction is impossible in real data",
        "Mortality causes physicians — reversed causation is the only alternative to the causal reading",
        "Co-movement is real but unranked: sicker cities can attract more doctors (a confounder moving both), and only design or careful adjustment can separate the stories",
      ],
      correctIndex: 3,
      explanation:
        "A confounder that drives both columns produces exactly this r: illness raises mortality AND draws physicians, and the correlation cannot rank the rival stories. Reverse causation is one rival, not the only one — sd-06's ice-cream-and-drowning lesson: co-movement measured, cause withheld until design licenses it (sd-07).",
    },
    {
      id: "sd-as-6",
      prompt:
        "A regression of weekly savings (dollars) on weekly earnings (thousands of dollars) across 500 households gives savings = 120 + 0.18 × earnings, with R² = 0.35. The sentence that reads the slope honestly is:",
      options: [
        "Every extra thousand dollars earned causes exactly $18 more saved, for every household",
        "18% of saving behaviour is explained by earnings",
        "Each additional thousand dollars of earnings goes with about $18 more saved per week, on average — an association, with R² (not the slope) carrying the strength of the linear story",
        "Earnings and savings correlate at 0.18 — a weak relationship",
      ],
      correctIndex: 2,
      explanation:
        "The slope is a rate in real units — dollars saved per additional thousand earned — not a correlation, not a percentage, and not a promise: it describes the average association across the sampled households, and causation would need design. Option 4 confuses the slope with r; the 35% is R²'s story, not the slope's — sd-08's units-first discipline.",
    },
  ],
};

// =========================================================================
// WORKSHOP D — THE A/B TEST, BY HAND
// =========================================================================

export const fragDWorkshop: StatWorkshop = {
  title: "Workshop D — The A/B Test, By Hand",
  brief:
    "The platform counted two weeks of a checkout-flow test for you; every number that follows, you produce yourself. Control: 312 checkouts in 5,030 sessions. Treatment: 357 checkouts in 5,020 sessions. Build the complete honest readout in ONE stdlib-only program — no scipy, no statsmodels: both arm proportions and the pooled rate; the two-proportion z with the pooled standard error and its two-sided p-value from a normal CDF you implement with math.erf; the 95% CI for the absolute lift with the unpooled standard error; the effect size as Cohen's h and as the plain relative lift; and a verdict block that names the decision at α = 0.05 — then says, in plain words, what the test does NOT prove, and what it was too small to see.",
  requirements: [
    "Print the two arm proportions and the pooled proportion — the single shared rate the change-nothing story asserts — clearly labelled",
    "Implement the standard normal CDF as norm_cdf(z) using math.erf, compute the two-proportion z with the POOLED standard error, and take the two-sided p-value as 2 × (1 − Φ(|z|))",
    "Build the 95% CI for the absolute lift as lift ± 1.96 × unpooled SE — and carry a code comment saying why the interval refuses the pooled yardstick",
    "Report the effect size twice: Cohen's h via the arcsine transform, read against honest anchors, and the relative lift (lift ÷ control rate)",
    "Print a verdict block: p, the lift with its interval, the decision at α = 0.05 (ship only if p < 0.05 AND the interval excludes zero), the honest NOT-proven sentences, and the sessions per arm the observed effect needed for 80% power",
  ],
  steps: [
    "Fix the four counts as constants (nC, xC, nT, xT) and print p̂_C, p̂_T and the pooled rate — the pooled rate is (xC + xT) ÷ (nC + nT)",
    "Write norm_cdf with math.erf; assemble the pooled SE = √(pool(1 − pool)(1/nC + 1/nT)), the z statistic, and the two-sided p",
    "Switch to the unpooled SE for the interval: lift ± 1.96 × √(p̂_C(1 − p̂_C)/nC + p̂_T(1 − p̂_T)/nT); then compute Cohen's h and the relative lift",
    "Decision logic: SHIP requires p < 0.05 and a CI above zero — on these numbers the two conditions will agree, because a two-sided 5% test rejects exactly when the 95% interval excludes the change-nothing value (sd-03's fence and flag)",
    "Close with the honest block: what this run does NOT prove, and the power post-mortem — n per arm = 2(z* + z₈₀)² ÷ h² at the observed h, next to the n that actually ran",
  ],
  starter:
    "import math\n\n# two weeks of the checkout test, as counted by the platform\nnC, xC = 5030, 312      # control:   sessions, checkouts\nnT, xT = 5020, 357      # treatment: sessions, checkouts\n\ndef phi(p):             # Cohen's arcsine transform\n    return 2 * math.asin(math.sqrt(p))\n\n# TODO 1: pC, pT, pooled; print all three, clearly labelled\n# TODO 2: norm_cdf(z) via math.erf; pooled SE; z; two-sided p = 2*(1 - cdf(|z|))\n# TODO 3: unpooled SE; 95% CI for the absolute lift (+- 1.96*SE); h; relative lift\n# TODO 4: decision at alpha = 0.05 -- ship only if p < 0.05 AND the CI excludes zero\n# TODO 5: verdict block: p, lift + CI, decision, the honest NOT-proven sentences,\n#         and the per-arm n the observed h needed for 80% power (2*(z*+z80)**2/h**2)\n",
  solution:
    "import math\n\n# --- the two arms of a two-week checkout test, as counted by the platform ---\nnC, xC = 5030, 312      # control:   312 checkouts in 5,030 sessions\nnT, xT = 5020, 357      # treatment: 357 checkouts in 5,020 sessions\n\ndef phi(p):             # Cohen's arcsine transform (the effect-size scale for rates)\n    return 2 * math.asin(math.sqrt(p))\n\ndef norm_cdf(z):        # the standard normal CDF, built from math.erf -- no scipy\n    return 0.5 * (1 + math.erf(z / math.sqrt(2)))\n\n# --- proportions, then the pooled world the change-nothing claim asserts ---\npC, pT = xC / nC, xT / nT\npool = (xC + xT) / (nC + nT)\nlift = pT - pC\n\n# --- the two-proportion z test: pooled SE (the test borrows H0's yardstick) ---\nse_test = math.sqrt(pool * (1 - pool) * (1 / nC + 1 / nT))\nz = lift / se_test\np_two = 2 * (1 - norm_cdf(abs(z)))\n\n# --- the 95% CI for the absolute lift: unpooled SE (the interval refuses H0,\n#     because an estimate of the real world should not assume the world away) ---\nse_ci = math.sqrt(pC * (1 - pC) / nC + pT * (1 - pT) / nT)\nlo, hi = lift - 1.96 * se_ci, lift + 1.96 * se_ci\n\n# --- effect sizes on both rulers ---\nh = phi(pT) - phi(pC)\nrel = lift / pC\nn80 = 2 * (1.959964 + 0.841621) ** 2 / h ** 2   # sessions per arm for 80% power\n\nprint('THE HONEST A/B TEST -- new checkout flow vs the incumbent')\nprint(f'control   {xC}/{nC} = {pC:.3%}')\nprint(f'treatment {xT}/{nT} = {pT:.3%}')\nprint(f'pooled proportion (the one world under H0): {pool:.3%}')\nprint()\nprint(f'z = {z:.3f}   two-sided p = {p_two:.4f}   (alpha = 0.05)')\nprint(f'absolute lift = {lift * 100:+.3f} pp   95% CI [{lo * 100:+.3f}, {hi * 100:+.3f}] pp')\nprint(f'relative lift = {rel:+.1%}   effect size h = {h:.4f} (small)')\nprint()\ndecision = 'SHIP IT' if (p_two < 0.05 and lo > 0) else 'DO NOT SHIP at alpha = 0.05'\nprint(f'VERDICT: {decision}')\nprint(f'p clears the 0.05 bar: {p_two < 0.05}; the CI excludes zero: {lo > 0}')\nprint('This run does NOT prove the new flow is better (a near-miss is not a win),')\nprint('does NOT prove it useless (the interval climbs to +1.9 pp), and says nothing')\nprint('about why users convert, about any subgroup, or about any week but this one.')\nprint(f'80% power at h = {h:.4f} needed {n80:,.0f} sessions per arm; this run had ~{nT:,}:')\nprint('the honest next step is a longer run, not a eulogy.')\n",
  expectedOutput:
    "THE HONEST A/B TEST -- new checkout flow vs the incumbent\ncontrol   312/5030 = 6.203%\ntreatment 357/5020 = 7.112%\npooled proportion (the one world under H0): 6.657%\n\nz = 1.827   two-sided p = 0.0676   (alpha = 0.05)\nabsolute lift = +0.909 pp   95% CI [-0.066, +1.883] pp\nrelative lift = +14.7%   effect size h = 0.0365 (small)\n\nVERDICT: DO NOT SHIP at alpha = 0.05\np clears the 0.05 bar: False; the CI excludes zero: False\nThis run does NOT prove the new flow is better (a near-miss is not a win),\ndoes NOT prove it useless (the interval climbs to +1.9 pp), and says nothing\nabout why users convert, about any subgroup, or about any week but this one.\n80% power at h = 0.0365 needed 11,798 sessions per arm; this run had ~5,020:\nthe honest next step is a longer run, not a eulogy.",
  concepts: [
    "two-proportion z test",
    "normal CDF from math.erf",
    "pooled vs unpooled standard error",
    "95% CI for a lift",
    "Cohen's h",
    "power post-mortem",
    "statistical vs practical significance",
  ],
};
