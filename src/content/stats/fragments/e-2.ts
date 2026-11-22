/**
 * PART E — BAYES AND HONEST INFERENCE, fragment 2 (chunk SC-E2):
 * lessons se-03 (Credible Intervals and Bayesian Decisions) and se-04
 * (Bayesian A/B Testing and Naive Bayes).
 *
 * se-03 compresses se-02's posterior hill into the three dashboard numbers
 * (mean, mode, middle-95% band), makes the credible-vs-confidence contrast
 * precise — "there is a 95% probability the parameter lies in THIS interval"
 * is legal for the credible interval and illegal for the confidence interval
 * (sc-05's watchmaker callback) — then hands belief to a loss table: expected
 * loss of every action, the Bayes action, and the two thresholds (1/3 and
 * 10/11) where the spam desk's buttons change hands. Posterior predictive
 * checks run in the intuition, terminology and the advanced exercise.
 *
 * se-04 names the coin-update machine (beta family: Beta(a, b) + k successes
 * in n trials → Beta(a + k, b + n − k), the conjugate shortcut se-02's grid
 * already proved), rereads sd-11's own checkout test the Bayesian way
 * (P(new beats old) = 0.988 from posterior samples, lift band [+0.13, +1.79]
 * pp next to sd-11's [+0.141, +1.810], expected loss 0.002 conversions per
 * 100 sessions), settles the peeking question as two different honest
 * contracts, and builds Naive Bayes on the same multiplication (posterior
 * odds 8.4 : 1 — P(junk) = 0.894 — for one three-word email, "naive"
 * confessed as the conditional-independence assumption).
 *
 * Every Python output below is the real stdout of the snippet, produced by
 * running it on CPython (chunk-protocol amendment to the master brief).
 */
import type { StatLesson } from "@/lib/statscourse/types";
import { flowDiagram } from "@/lib/mathcourse/svgfig";

export const fragE2: StatLesson[] = [
    // =========================================================================
    // se-03 — CREDIBLE INTERVALS AND BAYESIAN DECISIONS
    // =========================================================================
    {
      slug: "se-03",
      title: "Credible Intervals and Bayesian Decisions",
      minutes: 30,
      summary:
        "A posterior is a whole hill of belief; a dashboard needs three numbers and a decision. The credible interval and its LEGAL reading — the sentence Part C had to forbid — tomorrow's data simulated from today's belief, and the loss table that turns a number on a dial into a button-press.",
      objectives: [
        "Compress a posterior into three honest summaries — mean, mode, and the middle-95% band — and say what each one claims",
        "State precisely why 'there is a 95% probability the parameter lies in this interval' is legal for a credible interval and illegal for a confidence interval",
        "Run a posterior predictive check: simulate tomorrow's data from today's posterior, and say what a surprise would and would not entitle you to conclude",
        "Turn a two-state posterior plus a loss table into a decision: the expected loss of each action, and the Bayes action that minimizes it",
      ],
      prerequisites: ["se-02"],

      analogy: {
        scene:
          "Ten minutes before closing, a knock at the chemist's night window: a man of fifty-odd with a chest twinge he has been ignoring since lunch. The pharmacist has three moves — reassure him and send him home to sleep, book him the first doctor's slot in the morning, or call an ambulance now — and she knows the price of each move under each truth. An ambulance called for indigestion costs the man a frightened night and the service a crew; a night at home for something real is the one mistake on this counter with no refund. Nothing she observes will hand her a certainty: his age, his colour, whether the twinge changes when he breathes, his father's heart giving out at fifty-four — each detail nudges her worry up or down a notch, and by the time she reaches for the phone or the appointment book she is not sure of anything. She is, say, four-fifths worried. And it is the four-fifths that decides, because the mistakes are not priced equally.",
        bridge:
          "The pharmacist's worry is last lesson's posterior — belief as a dial, moved by evidence, never quite a verdict — and her three moves are this lesson's second half. Once belief is a number, choosing an action becomes arithmetic: average the price of each move over the ways you could be wrong, and take the cheapest. This lesson first squeezes a whole posterior into three dashboard numbers and one legal sentence, then hands those numbers to the loss table — which is where statistics ends and deciding begins.",
      },

      intuition: [
        "Last lesson ended with a hill: every possible rate, weighted by how believable the evidence left it. A hill is the honest object, but nobody puts a hill in a stand-up meeting, so the first job is compression — and the compression that survives ethics has exactly three numbers. The balance point, where the belief-weighted candidate rates average out. The peak, the single most-believed value — different from the balance point whenever the hill leans, which it usually does. And a band: chop the least-believed 2.5% off each tail and keep the middle 95%, a range that holds 95% of your belief. A coin that landed heads three times in three flips left a hill leaning hard toward rates near one; its band runs from about 0.40 to 0.99 — wide, because three flips bought almost nothing, and the band says so out loud. That is the point of the third number: it is the honesty that survives the compression.",
        "Now the sentence everyone wants to say, and the question of who is allowed to say it: 'there is a 95% probability that the true value lies inside this interval.' For the interval built from a hill of belief, the sentence is legal — and here is the exact reason. The probability describes the shape of your belief about one fixed unknown: the truth is what it is, the uncertainty lives in you, and the 95% is the share of your belief sitting between the band's edges. Part C's confidence interval cannot say that sentence, and sc-05 was blunt about why: its 95% belongs to the procedure's career — about 19 of every 20 bands the method ever builds will catch the truth — and your one band has already caught or missed, a settled fact no repeat of your study will ever reveal. The two intervals often land within a hair of each other numerically. The percentage has a different owner. And believing is not the same as being right: the credible interval never claims the truth is inside it; it claims where your belief stands, given this data and the prior you declared.",
        "Before you lean on a hill, make it predict tomorrow. Take the posterior, draw one possible truth from it, simulate a day of data from that truth; repeat a few thousand times. Out comes a forecast of tomorrow — not a number but a spread with tails. Compare it with the day that actually happened. If the real day sits comfortably inside the simulated spread, the model passes today's check; if real days keep landing in the far tails, something in the model — the prior, the likelihood, or both — is missing a piece of the world, and no interval built on it deserves your decisions. It is the same instinct that made Part D stare at residuals: a model confesses in what it gets wrong, and a belief engine that cannot reproduce the shape of real days is telling you something before it costs you anything.",
        "The second half of the lesson is the pharmacist's half. Belief is settled — a number on a dial — and an action must be chosen; but actions go wrong in more than one direction, and the directions are not priced alike. So write the price list first: every action's cost under every way you could be wrong, agreed before the day's mail arrives. Then average each action's price over your beliefs — that is its expected loss — and press the cheapest button. Two things about that arithmetic earn the rest of this lesson. The prices come from outside the data: what a destroyed email, a delayed one, and a polluted inbox each cost this particular business is a business fact, so two teams holding the identical belief can defensibly choose different actions. And the most-likely truth does not automatically get its favourite action: a small chance of an expensive mistake outweighs a large chance of a cheap one. Seventy percent sure an email is junk still means 'quarantine', not 'delete', when deleting a real message is the one mistake with no refund.",
      ],

      terminology: [
        {
          term: "Credible interval",
          plain: "a band that holds 95% of your belief about the fixed unknown — the sentence people always wanted a confidence interval to license.",
          formal: "An interval [L, U] taken from the posterior with P(L ≤ θ ≤ U | data) = 0.95; on a grid, the range of candidate values holding the middle 95% of normalized weight.",
        },
        {
          term: "Posterior mean",
          symbol: "E[θ | D]",
          plain: "the balance point of the belief-hill — all candidate values averaged, each weighted by its belief.",
          formal: "The expected value of the parameter under the posterior distribution; on a grid, Σ θᵢ × weightᵢ over the candidate values.",
        },
        {
          term: "Posterior mode",
          symbol: "MAP",
          plain: "the single most-believed value — the hill's peak.",
          formal: "The value that maximizes the posterior density (the maximum a posteriori estimate); on a grid, the candidate with the largest weight. It parts ways from the mean whenever the hill leans.",
        },
        {
          term: "Posterior predictive distribution",
          plain: "tomorrow's data, simulated from today's belief — the forecast a model owes you before you trust it.",
          formal: "The distribution of future data averaged over the posterior: P(y_new | data) = ∫ P(y_new | θ) × P(θ | data) dθ — parameter uncertainty is folded into the forecast, not ignored.",
        },
        {
          term: "Loss table",
          symbol: "L(a, θ)",
          plain: "the price list: what each action costs under each way you could be wrong — agreed before the decision, never invented after it.",
          formal: "A function assigning a non-negative cost to every action–state pair; sd-04's Type I / II error table, generalized to unequal prices and any number of actions.",
        },
        {
          term: "Expected loss and the Bayes action",
          plain: "an action's average price over your beliefs; the Bayes action is the cheapest one on the list.",
          formal: "EL(a) = Σ_states L(a, state) × P(state | data); the Bayes action minimizes expected loss — numbers in, decision out.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "confidence",
          title: "The confidence lab, one last time: one hundred bands, one truth — the career catch rate is the only 95% a confidence interval owns",
        },
        {
          kind: "figure",
          spec: {
            svg: flowDiagram([
              "Belief settles first: the posterior P(spam) = 0.70 (se-02's engine)",
              "Price every mistake: the loss table L(action, truth)",
              "Expected loss: each action's average price over beliefs",
              "EL(delete) = 3.60   EL(quarantine) = 1.30   EL(deliver) = 3.50",
              "Press the cheapest button: quarantine — the Bayes action",
            ]),
            caption:
              "The decision pipeline. Note the order, because the order is the honesty: belief is computed from data, prices are agreed with the people who own the mistakes, and only then does the arithmetic run. The pipeline never lets a price impersonate a probability — and the green box is not statistics; it is what all the statistics was for.",
            alt: "A vertical flow diagram of five steps: the posterior probability 0.70 for spam, then the loss table over actions and truths, then the expected losses 3.60 for delete, 1.30 for quarantine and 3.50 for deliver, ending in the Bayes action quarantine.",
          },
        },
      ],

      derivation: {
        title: "Numbers in, decision out: the spam desk's loss table",
        intro:
          "Yesterday's machinery left a belief about one email: 70% spam, 30% real. Today's question is which of three buttons to press — and the answer is four multiplications and a comparison. The derivation runs it cold, then Example 2 generalizes it to every belief at once.",
        steps: [
          {
            do: "Start from the belief se-02's engine produced for this one email.",
            math: "P(spam) = 0.70 · P(real) = 0.30",
            why: "The updating was last lesson's work; today the posterior is an input, not a topic.",
          },
          {
            do: "Write the price list, agreed with the mailbox's owner before any mail arrived: each action's cost under each truth.",
            math: "delete: 0 | 12 · quarantine: 1 | 2 · deliver: 5 | 0   (spam | real)",
            why: "A destroyed real email (12) is six times quarantine's worst day (2); a polluted inbox (5) is bad but recoverable. The numbers are business facts, not statistics.",
          },
          {
            do: "An action's expected loss: average its price over the two ways you could be wrong, weighted by belief.",
            math: "EL(action) = L(action, spam) × 0.70 + L(action, real) × 0.30",
            why: "An average of prices over beliefs — sb-05's expected value, aimed at mistakes.",
          },
          {
            do: "Delete: free when right, catastrophic when wrong.",
            math: "EL(delete) = 0 × 0.70 + 12 × 0.30 = 3.60",
          },
          {
            do: "Quarantine: mildly wrong in both worlds, badly wrong in neither.",
            math: "EL(quarantine) = 1 × 0.70 + 2 × 0.30 = 1.30",
          },
          {
            do: "Deliver: free when right, expensive when wrong.",
            math: "EL(deliver) = 5 × 0.70 + 0 × 0.30 = 3.50",
          },
          {
            do: "The Bayes action is the minimum — and notice what did NOT decide it.",
            math: "quarantine (1.30) < deliver (3.50) < delete (3.60)",
            why: "Spam is the more likely truth, yet delete loses: the 0.30 chance of a 12-point mistake outweighs the 0.70 chance of a 5-point one. Belief supplies the weights; the prices pick the winner.",
          },
        ],
        result:
          "Quarantine, at expected loss 1.30 — not because the email is 'probably spam' (it is, at 70%), but because the mistakes are priced unequally. A loss table turns a dial reading into a button-press; Example 2 turns it into the two thresholds where the buttons change hands.",
      },

      examples: [
        {
          title: "Example 1 — Summarize last lesson's posterior, and say the legal sentence",
          problem:
            "se-02 ended with a posterior for a coin that landed heads three times in three flips, flat prior: a ramp of belief rising toward rate 1. Compress it — mean, mode, and the middle-95% band — then state the sentence the band licenses, and why the same sentence about a confidence interval is the misreading sc-05 shot on sight.",
          steps: [
            { do: "The hill in hand: weight at each candidate rate rises as p³, normalized — a ramp leaning right.", math: "posterior ∝ p³ on [0, 1] — the Beta(4, 1) ramp" },
            { do: "The balance point: candidate rates averaged, weighted by belief.", math: "mean = ∫ p · 4p³ dp = 4/5 = 0.80" },
            { do: "The peak: the single most-believed rate.", math: "mode = 1.00 — the ramp's top" },
            { do: "The band: chop the least-believed 2.5% off each tail. The ramp's cumulative belief climbs as x⁴, so solve x⁴ = 0.025 and x⁴ = 0.975.", math: "0.025^0.25 = 0.398 · 0.975^0.25 = 0.994" },
            { do: "Say the legal sentence, then name its forbidden twin.", math: "P(0.398 ≤ p ≤ 0.994 | 3 heads) = 0.95 — legal · the same words about a CI: sc-05's first misreading" },
          ],
          answer:
            "Mean 0.80, mode 1.00, 95% credible band [0.398, 0.994]. The legal sentence: 'given three heads and a flat prior, there is a 95% chance this coin's head-rate lies between 0.40 and 0.99' — legal because the 95% is a share of stated belief about a fixed unknown, which is exactly what a posterior is. A confidence interval may not say those words: its 95% is the band-building procedure's career rate, and its one band has already caught or missed. And notice what the band admits: three flips narrowed almost nothing — a 6.25% chance remains that the coin is actually tail-biased. An interval that wide is the honesty, not a failure.",
          check: {
            code: "# se-02 left a posterior: 3 heads in 3 flips, flat prior -> Beta(4, 1), the ramp 4p^3\nmean = 4 / 5                      # posterior mean = a / (a + b)\nmode = 1.0                        # the ramp peaks at the top of the scale\nlo = 0.025 ** 0.25                # CDF of Beta(4,1) is x^4: solve x^4 = 0.025\nhi = 0.975 ** 0.25                # and x^4 = 0.975\np_below_half = 0.5 ** 4           # belief that the coin is actually tail-biased\nprint(f\"posterior mean {mean:.3f}   mode {mode:.2f}\")\nprint(f\"95% credible band [{lo:.3f}, {hi:.3f}]\")\nprint(f\"P(head-rate < 0.5) = {p_below_half:.4f}  - three flips bought a wide, honest band\")",
            output: "posterior mean 0.800   mode 1.00\n95% credible band [0.398, 0.994]\nP(head-rate < 0.5) = 0.0625  - three flips bought a wide, honest band",
            note: "Every summary is one honest sentence about belief: the mean balances the ramp, the band brackets 95% of it — and the 6.25% below the halfway mark is how little three flips actually taught us.",
          },
        },
        {
          title: "Example 2 — Where the buttons change hands",
          problem:
            "Keep the derivation's loss table (delete 0|12, quarantine 1|2, deliver 5|0) and let q = P(spam) roam the whole dial. At which beliefs does each action become the Bayes action — and what do the two thresholds say about who the loss table really serves?",
          steps: [
            { do: "Write each action's expected loss as a line of q.", math: "EL(delete) = 12(1−q) · EL(quarantine) = 2−q · EL(deliver) = 5q" },
            { do: "Find where deliver stops beating quarantine: set the lines equal.", math: "5q = 2−q → q = 1/3 ≈ 0.333" },
            { do: "Find where delete starts beating quarantine.", math: "12(1−q) = 2−q → 11q = 10 → q = 10/11 ≈ 0.909" },
            { do: "Test one belief inside each zone to see the table at work.", math: "q = 0.34: quarantine 1.66 < deliver 1.70 · q = 0.92: delete 0.96 < quarantine 1.08" },
          ],
          answer:
            "The loss table splits the belief dial into three zones: deliver below 1/3, quarantine between 1/3 and 10/11, delete only above 10/11 — you must be more than 91% sure before destroying an email, because a deleted real message (12) costs six times quarantine's worst day (2). The thresholds are the prices speaking. The mailbox's owner, whose real mail the table exists to protect, chose them — not the statistics.",
          check: {
            code: "# The same loss table as the derivation: where does each button win?\n# delete: 0 (spam) | 12 (ham)   quarantine: 1 | 2   deliver: 5 | 0\ndef expected_losses(q):                     # q = P(spam)\n    return {\n        \"delete\": 0 * q + 12 * (1 - q),\n        \"quarantine\": 1 * q + 2 * (1 - q),\n        \"deliver\": 5 * q + 0 * (1 - q),\n    }\n# crossovers: deliver = quarantine at q = 1/3; delete = quarantine at q = 10/11\nprint(f\"deliver takes over below q = 1/3 = {1/3:.4f}\")\nprint(f\"delete takes over above q = 10/11 = {10/11:.4f}\")\nprint(f\"{'q':>6}  \" + \"  \".join(f\"{a:>10}\" for a in (\"delete\", \"quarantine\", \"deliver\")) + \"  -> action\")\nfor q in (0.20, 0.34, 0.50, 0.70, 0.92, 0.95):\n    el = expected_losses(q)\n    best = min(el, key=el.get)\n    print(f\"{q:6.2f}  \" + \"  \".join(f\"{el[a]:>10.2f}\" for a in (\"delete\", \"quarantine\", \"deliver\")) + f\"  -> {best}\")",
            output: "deliver takes over below q = 1/3 = 0.3333\ndelete takes over above q = 10/11 = 0.9091\n     q      delete  quarantine     deliver  -> action\n  0.20        9.60        1.80        1.00  -> deliver\n  0.34        7.92        1.66        1.70  -> quarantine\n  0.50        6.00        1.50        2.50  -> quarantine\n  0.70        3.60        1.30        3.50  -> quarantine\n  0.92        0.96        1.08        4.60  -> delete\n  0.95        0.60        1.05        4.75  -> delete",
            note: "The two crossovers are exact — 1/3 and 10/11, read straight off the equalities — and between them the quarantine row quietly wins the whole middle of the dial.",
          },
        },
      ],

      programming: {
        intro:
          "One script, the second half of the lesson end to end: a grid posterior for a checkout rate (36 conversions in 500 pilot sessions, flat prior), squeezed into the three dashboard numbers, then priced against the old page's 6.5% — the regret of shipping a worse page versus the gain forgone by holding, and the button the arithmetic presses.",
        code: "k, n, BAR = 36, 500, 0.065                      # pilot: conversions, sessions; old page's rate\ngrid = [i / 1000 for i in range(1001)]          # candidate conversion rates 0.000..1.000\nw = [p ** k * (1 - p) ** (n - k) for p in grid] # flat prior x likelihood: se-02's recipe\npost = [x / sum(w) for x in w]                  # normalize -> the posterior hill\nmean = sum(rate * wt for rate, wt in zip(grid, post))   # posterior mean\nmode = grid[post.index(max(post))]              # most believable single rate\ncum, lo, hi = 0.0, None, None\nfor rate, wt in zip(grid, post):                # middle 95%: chop 2.5% off each end\n    cum += wt\n    if cum >= 0.025 and lo is None: lo = rate\n    if cum >= 0.975 and hi is None: hi = rate\nel = {}\nfor name, sign in ((\"ship\", -1), (\"hold\", 1)):  # price each action: regret vs forgone gain\n    el[name] = sum(max(0.0, sign * (rate - BAR)) * wt for rate, wt in zip(grid, post))\nprint(f\"posterior: mean {mean:.4f}  mode {mode:.3f}  95% band [{lo:.3f}, {hi:.3f}]\")\nprint(f\"P(new > old) = {sum(wt for rate, wt in zip(grid, post) if rate > BAR):.3f}\")\nprint(f\"expected loss  ship {el['ship']:.5f}  vs  hold {el['hold']:.5f}\")\nprint(f\"Bayes action: {min(el, key=el.get)}\")",
        output: "posterior: mean 0.0737  mode 0.072  95% band [0.053, 0.098]\nP(new > old) = 0.752\nexpected loss  ship 0.00140  vs  hold 0.01010\nBayes action: ship",
        explanation: [
          "The grid engine is se-02's whole ritual, unrolled: candidate rates, weight each by likelihood (the flat prior multiplies by 1 and vanishes), normalize — then the three dashboard numbers are a weighted average, an argmax, and one walk of the cumulative weights.",
          "The band is exactly as sharp as the grid: chop the least-believed 2.5% from each end and report where the walk crossed — [0.053, 0.098] on a 1,001-point grid, honest to its 0.001 resolution.",
          "The decision half runs the derivation on a whole hill instead of two states: shipping's expected loss averages max(0, old − new) over every candidate rate, weighted by belief; holding averages max(0, new − old).",
          "The verdict: P(new beats old) = 0.752 — not a coin flip, not a coronation — and the pricing still says ship, because the forgone gain (0.01010) costs seven times the regret (0.00140). The sentence the dashboard owes its readers: 'ship, carrying a 25% chance the old page was better.'",
        ],
      },

      practiceConnection: {
        title: "Where belief numbers run the shop",
        body: [
          "Product dashboards live on posterior probabilities because their readers ask belief questions: what is the chance this feature is really better, the chance today's error rate is above the alert line, the chance the uplift survived the week. Those sentences are legal precisely because the numbers behind them are Bayesian — a share of stated belief, not a procedure's career rate. VWO's SmartStats mode ships exactly this reading for A/B tests (chance to win, plus the expected loss of each choice — this lesson's two halves, productised), and probabilistic weather and election forecasts print belief statements ('70% chance of rain', 'a 4-in-5 chance') that a confidence interval could never license. It is also why a dashboard and a journal article can honestly print different numbers about the same study: the dashboard's readers ask what to believe now; the journal's referees police error rates across a literature of studies. Belief questions get belief numbers; rate questions get rates.",
          "The loss-table half is the quiet standard of operations work. Mail systems almost never hard-delete: the junk folder is quarantine, priced by exactly the table this lesson built — a destroyed real email costs so much more than a polluted inbox that 'delete' survives only above a very high bar. Fraud platforms default to hold-for-review rather than block, and clinical decision aids price treat / test / watch for the same reason: the prices of mistakes are the decision. And the checking habit — posterior predictive checks, simulating tomorrow from today's posterior — is the standard model-validation step of the Bayesian workflow in tools like Stan: a model that cannot reproduce the shape of real data does not get to price your decisions.",
        ],
        usedBy: [
          "VWO SmartStats Bayesian A/B readouts",
          "probabilistic weather and election forecasts",
          "spam quarantining and fraud review queues",
          "Bayesian workflow model checking (Stan)",
          "clinical decision thresholds (treat / test / watch)",
        ],
      },

      exercises: [
        {
          id: "se-03-e1",
          tier: "beginner",
          title: "Which report may say it?",
          prompt:
            "Two analysts report on the same random sample of 400 voters. Freya computes a 95% confidence interval for the share backing a levy: [48%, 57%]. Bela, with a prior declared from last election's result, computes a 95% credible interval that happens to land on the same numbers: [48%, 57%]. State which report may include the sentence 'there is a 95% probability that the true share lies between 48% and 57%' — and, in one sentence, what the other report's 95% names instead.",
          hint: "Ask who owns the percentage: a method's career, or a stated belief.",
          solution: {
            approach: "Decide who owns the 95% in each report — a long-run property of a method, or a share of a declared belief — and the legality of the sentence follows from the owner.",
            steps: [
              { do: "Bela's interval is built from a posterior — a distribution of belief about the fixed share — so the sentence is a direct reading of it.", math: "P(0.48 ≤ share ≤ 0.57 | data, prior) = 0.95 — legal" },
              { do: "Freya's interval comes from a sampling recipe whose 95% is a career rate; her one band has already caught or missed, and no probability may be attached to it.", math: "95% = the method's catch rate over studies — the sentence is illegal here" },
            ],
            answer:
              "Bela may say it: his 95% is belief mass — the share of his posterior lying between 48% and 57%, given this data and the prior he declared. Freya may not: her 95% is the procedure's lifetime catch rate (about 19 of every 20 bands it builds enclose the truth), and her one band is a settled catch-or-miss she can never audit — sc-05's watchmaker, exactly. Identical edges, different owners.",
          },
        },
        {
          id: "se-03-e2",
          tier: "intermediate",
          title: "The fraud desk",
          prompt:
            "A payments team prices its three moves on a flagged transaction: freeze the card (loss 0 if it really is fraud, 8 if the cardholder is honest — a locked-out customer on a Friday night), hold for review (2 if fraud slips past for a day, 1 if an honest customer waits a day), allow (20 if the money is gone, 0 if honest). The transaction's signals leave the team 25% sure it is fraud. Compute each action's expected loss, name the Bayes action, and explain in one sentence why 'allow is safe, fraud is only 25% likely' is the wrong reading of the table.",
          hint: "Average each row of prices over 25% fraud / 75% honest before comparing anything.",
          solution: {
            approach: "Run the derivation's arithmetic with a new table and a new belief: price every action under both truths, average over the belief, and take the cheapest mistake.",
            steps: [
              { do: "Freeze: cheap only in the 25% of worlds where the transaction is fraud.", math: "EL(freeze) = 0×0.25 + 8×0.75 = 6.00" },
              { do: "Hold for review: mildly wrong in both worlds, badly wrong in neither.", math: "EL(review) = 2×0.25 + 1×0.75 = 1.25" },
              { do: "Allow: cheap only in the 75% of worlds where the cardholder is honest.", math: "EL(allow) = 20×0.25 + 0×0.75 = 5.00" },
              { do: "The cheapest mistake on the desk is the review queue.", math: "1.25 < 5.00 < 6.00 → hold for review" },
            ],
            answer:
              "Hold for review, expected loss 1.25. 'Only 25% likely' names a belief, not a price: allowing averages to 5.00 and freezing to 6.00, so the review queue — wrong everywhere but never badly — wins. The 20-point cell is the table's scariest entry, but the table is averaged over belief, not scanned for its worst case: the prices pick the button, and they pick the boring one.",
            check: {
              code: "# The fraud desk: posterior 25% fraud / 75% honest, three actions, prices agreed\nq = 0.25\nprices = {                       # loss table: (fraud, honest) for each action\n    \"freeze card\": (0, 8),\n    \"hold for review\": (2, 1),\n    \"allow\": (20, 0),\n}\nfor action, (fraud, honest) in prices.items():\n    print(f\"{action:18s} expected loss {fraud * q + honest * (1 - q):5.2f}\")\nbest = min(prices, key=lambda a: prices[a][0] * q + prices[a][1] * (1 - q))\nprint(f\"Bayes action: {best}\")",
              output: "freeze card        expected loss  6.00\nhold for review    expected loss  1.25\nallow              expected loss  5.00\nBayes action: hold for review",
            },
          },
        },
        {
          id: "se-03-e3",
          tier: "advanced",
          title: "Tomorrow's data, today's belief",
          prompt:
            "Yesterday's coin landed heads three times in three flips; with a flat prior your posterior over its head-rate is the ramp Beta(4, 1). This morning it landed one head in five flips. Run a posterior predictive check: simulate 10,000 five-flip days from yesterday's posterior (one rate drawn per day, then five flips at that rate), find the share of days as bad as or worse than this morning's, and say what that share does and does not entitle you to conclude about the coin story. (Starter below.)",
          hint: "Draw the rate once per simulated day — parameter uncertainty has to travel into the flips, not around them.",
          starter: "import random\nfrom math import factorial\nrandom.seed(3)\n# TODO: 10,000 days: draw one rate from Beta(4, 1), then 5 flips at that rate\n# TODO: share of days with <= 1 head\n# TODO: exact share: 4*3!*5!/9! + 20*4!^2/9!  (the two ways a day can go that badly)\n",
          solution: {
            approach: "Simulate the world the posterior describes — one rate drawn per day, five flips at that rate — and ask how often that world produces a morning this bad. The exact share comes from the same integral the simulation approximates.",
            steps: [
              { do: "One simulated day = one rate from the posterior, then five flips at it (draw the rate per day, not per flip — parameter uncertainty must enter the flips).", math: "p ~ Beta(4, 1) · heads ~ 5 flips at p" },
              { do: "Count the days at or below the real morning's single head.", math: "share(days with heads ≤ 1) = 0.0371 in this seeded run" },
              { do: "The exact share: the two ways a day goes that badly, averaged over the ramp.", math: "E[(1−p)⁵] + E[5p(1−p)⁴] = 0.0079 + 0.0317 = 0.0397" },
              { do: "Read it: one morning in 25 — inside what a healthy model produces.", math: "0.04 ≈ 1/25 — surprising, not damning" },
            ],
            answer:
              "About 4% of posterior days look this bad or worse — the seeded simulation printed 3.71%, the exact integral 3.97%, within Monte Carlo wobble of each other. That is a raised eyebrow, not a refutation: a correct model throws a one-in-25 morning about once a month of daily flips. One such morning entitles you to note it and keep watching; a run of them would put the coin story in the dock — and the flat prior's generous trust of tail-biased coins in it with them.",
            check: {
              code: "import random\nfrom math import factorial\nrandom.seed(3)\n# today's posterior: Beta(4, 1) -- 3 heads in 3 flips, flat prior.\n# tomorrow showed 1 head in 5 flips. how surprising is that, under today's belief?\ndays = []\nfor _ in range(10_000):\n    p = random.betavariate(4, 1)                 # one rate from today's posterior...\n    days.append(sum(random.random() < p for _ in range(5)))   # ...then one day of 5 flips\nshare = sum(h <= 1 for h in days) / len(days)\nexact = 4 * factorial(3) * factorial(5) / factorial(9) + 20 * factorial(4) ** 2 / factorial(9)\nprint(f\"simulated days with <= 1 head: {share:.4f}\")\nprint(f\"exact share under the posterior: {exact:.4f}\")\nprint(\"one day in 25 - a raised eyebrow, not an alarm\")",
              output: "simulated days with <= 1 head: 0.0371\nexact share under the posterior: 0.0397\none day in 25 - a raised eyebrow, not an alarm",
            },
          },
        },
      ],

      quiz: [
        {
          id: "se-03-q1",
          prompt: "Two analysts report 95% intervals for the same unknown share: Freya a confidence interval, Bela a credible interval. Which sentence is legal from Bela's report ONLY?",
          options: [
            "This procedure catches the true share in 95% of its uses over a career of studies",
            "Given the data and my stated prior, there is a 95% probability that the true share lies inside this interval",
            "Both reports license it — when the two intervals happen to be numerically close, their meanings coincide",
            "Ninety-five percent of the observed data falls inside the interval",
          ],
          correctIndex: 1,
          explanation:
            "The probability sentence describes belief mass about a fixed unknown — exactly what a posterior is, so Bela may say it. Freya's 95% is her method's career catch rate; her one band has already caught or missed (sc-05's watchmaker). Option 4 is sc-05's second misreading: the band fences the parameter, not the data.",
        },
        {
          id: "se-03-q2",
          prompt: "The mail desk's posterior for one email is P(spam) = 0.70. The loss table: delete (0 if spam, 12 if real), quarantine (1, 2), deliver (5, 0). What does the arithmetic order, and why?",
          options: [
            "Delete — spam is the more likely truth, so act on the favourite",
            "Deliver — mail belongs in the inbox unless proven otherwise beyond all doubt",
            "Quarantine — expected loss 1.30 beats deliver's 3.50 and delete's 3.60, because a 30% chance of destroying a real email outweighs a 70% chance of a cheap win",
            "It cannot be decided without a fresh experiment on the filter",
          ],
          correctIndex: 2,
          explanation:
            "Actions are priced, not voted: the Bayes action minimizes average loss over the posterior, and the 0.30 chance of the 12-point mistake makes delete the worst choice on the table at 70% — let alone at 57%. Deciding by the most-likely hypothesis ignores the prices, which is the whole content of the loss table.",
        },
        {
          id: "se-03-q3",
          prompt: "A posterior predictive check simulated 10,000 five-flip days from your posterior (built on three heads in three flips); about 4% of simulated days came out as bad as or worse than the real day's single head. The honest conclusion:",
          options: [
            "Mildly surprising — about one day in 25 under the model — worth noting, not refuting; a run of such days would indict the model",
            "The model is refuted, because the observed day fell outside what the posterior allows",
            "Nothing can be concluded, because random days are random",
            "The posterior must be discarded and rebuilt with a different prior before any further use",
          ],
          correctIndex: 0,
          explanation:
            "A check that lands in the model's far tail once is a 1-in-25 event that a healthy model produces routinely — note it and keep watching. The posterior predictive spread includes parameter uncertainty, so the day was not impossible, just unusual; refutation needs a pattern, not a single tail landing.",
        },
      ],

      misconceptions: [
        {
          myth: "A credible interval is a confidence interval computed with a prior — same reading, different recipe.",
          why: "The two intervals often land within a hair of each other numerically, and '95% interval' sounds like one object with two spellings.",
          reality:
            "The percentage has a different owner: belief mass inside this band, versus a procedure's career catch rate. One sentence — 'there is a 95% probability the parameter is in this interval' — is legal for the credible interval and is exactly the misreading sc-05 shot on sight for the confidence interval.",
        },
        {
          myth: "Decide by the most likely hypothesis: if the email is probably spam, delete it.",
          why: "Probability training says go with the favourite, and decisions feel like predictions.",
          reality:
            "Actions are priced, not voted. At 70% spam, deleting loses to quarantining because the 0.30 chance of a 12-point mistake outweighs the 0.70 chance of a 5-point one. The loss table — not the posterior's peak — picks the button.",
        },
        {
          myth: "Bayesian numbers are 'just beliefs', so they need no checking.",
          why: "The vocabulary of belief sounds softer than the vocabulary of error rates, as if nothing could be falsified.",
          reality:
            "Beliefs can be wrong and models misspecified, and the field's answer is the posterior predictive check: simulate tomorrow from the posterior and compare it with the real tomorrow. A model that cannot reproduce the shape of real days does not deserve the decisions built on it.",
        },
        {
          myth: "The loss table is a statistical input, so the analyst should supply it.",
          why: "It sits inside the same derivation as the posterior, wearing the same notation, so it looks like it came from the data too.",
          reality:
            "Statistics supplies belief; the prices of mistakes come from the business, the ethics, the regulator — from outside the data. Two teams with one posterior can defensibly choose different actions, and the analyst's job is to make the prices explicit, never to invent them.",
        },
      ],

      takeaways: [
        "A posterior compresses honestly into three numbers: the balance point (mean), the peak (mode), and the middle-95% band.",
        "'There is a 95% probability the parameter lies in THIS interval' is legal for a credible interval and illegal for a confidence interval — the 95% has a different owner.",
        "Expected loss = Σ loss × posterior; the Bayes action is the cheapest mistake on the list, and the most-likely truth need not get its favourite action.",
        "A loss table turns the belief dial into thresholds — 1/3 and 10/11 on the spam desk — and the thresholds come from prices, not from statistics.",
        "Simulate tomorrow from today's posterior before trusting it: a model is judged by what it gets wrong, and it must be able to reproduce a bad day.",
      ],
    },

    // =========================================================================
    // se-04 — BAYESIAN A/B TESTING AND NAIVE BAYES
    // =========================================================================
    {
      slug: "se-04",
      title: "Bayesian A/B Testing and Naive Bayes",
      minutes: 35,
      summary:
        "Two workhorse applications of one rule. The beta family is the coin-update machine — Beta(a, b) plus k successes in n trials becomes Beta(a + k, b + n − k), yesterday's posterior literally today's prior — so an A/B test becomes two running beliefs with P(B beats A) sampled from them, no α and no fixed horizon. Then Naive Bayes multiplies per-word likelihood ratios under a confessed independence assumption: prior odds 0.25 × 9 × 0.125 × 30 = 8.4375 → P(junk) = 0.894 for one three-word email. Both halves are Bayes' rule with different engines — counters for rates, ratios for text.",
      objectives: [
        "Apply the beta update rule Beta(a, b) + k of n → Beta(a + k, b + n − k), read its phantom-flip prior honestly, and say why se-02's grid already proved the shortcut exact",
        "Compute P(B beats A) from paired posterior draws and the expected loss of shipping — the two numbers that turn belief into an A/B decision",
        "Contrast the Bayesian open ledger with Part D's fixed-horizon contract: what peeking means in each, and why a 95% posterior probability is not a 5% error rate",
        "Build a Naive Bayes classifier: prior odds times per-word likelihood ratios, normalized to a posterior, routed by thresholds",
        "Name the 'naive' assumption honestly — where the filter succeeds on overwhelming ratios, and where dependence is the signal it cannot see",
      ],
      prerequisites: ["se-03"],

      analogy: {
        scene:
          "A market trader runs two stalls with the same pastries — her mother's recipe at the left stall, a new cardamom batch at the right. She never declares a 'test period'. Every evening she counts both tills, and every evening she simply knows a little more about which recipe her street prefers: Monday leaves her curious, Wednesday makes her confident, and when the confidence is strong enough to pay for throwing out the old dough, she switches — a decision priced in wasted flour, not in a significance level she once chose. Her neighbour, the banknote checker at the corner table, works the other half of the lesson. He judges a suspicious note by multiplying clues — the watermark says genuine, times three; the paper says fake, times ten; the serial number says genuine, times two — pretending each clue speaks only for itself, which is not quite true. His verdicts are still right nearly every time, because when the evidence is strong, the multiplication overwhelms its own sloppiness; and on the rare notes built to fool exactly him, he is the last to know.",
        bridge:
          "The two stalls are Bayesian A/B testing: two beliefs, updated at every glance, acted on when the expected loss of switching is cheap — no alpha fixed in advance, no horizon, and 'peeking' is not a sin because there is no trial to peek at, only belief growing. The banknote table is Naive Bayes: likelihood ratios multiplied under an independence assumption nobody believes, confessed right there in the name. Same rule, two engines — counting machines for rates, ratio machines for words — and this lesson builds both.",
      },

      intuition: [
        "Yesterday's posterior is today's prior — and the beta family is the shape that survives its own updating. Start with a conversion-rate belief written Beta(a, b): a coin-update machine whose mean is a/(a+b) and whose a + b counts the phantom flips your prior is worth. Now let today bring k successes in n trials. The grid method of se-02 would multiply every grid point's prior weight by the likelihood pᵏ(1−p)ⁿ⁻ᵏ and renormalize — but notice what that multiplication does to a beta prior: its weights go as p^(a−1)(1−p)^(b−1), so the product goes as p^(a+k−1)(1−p)^(b+n−k−1) — the SAME family, exponents grown. Beta(a, b) + k of n → Beta(a + k, b + n − k): no grid, no calculus, just two counters. That is the conjugate shortcut, and it is exact, not approximate — Example 2 audits it against the grid and they agree to four decimals. Yesterday you ended with Beta(186, 1034)? That IS today's prior; today's 400 sessions just add to the counters. Sequential updating was never a special procedure — it is the only procedure, mechanized.",
        "Now point two of these machines at an A/B test. The old checkout flow's rate gets one posterior, the new flow's another, and the question the product team actually asks — 'how sure are we the new one wins?' — becomes a sampling exercise: draw a rate from each posterior, compare, repeat, and count. The share of draws where the new rate wins is P(B beats A), a number Part D's machinery could never print: the frequentist toolkit prices how surprising the data would be under a boring default; the posterior prices the belief itself. Reread sd-11's own checkout test this way and the two contracts stand side by side: Part D said z = 2.29, p = 0.022, lift +0.98pp with CI [+0.14, +1.81]; the Bayesian ledger says P(new beats old) = 0.988, a posterior lift band of [+0.13, +1.79]pp — nearly the same interval, differently owned — and, uniquely, a price for the remaining doubt: if we ship and are wrong, the expected shortfall is 0.002 conversions per 100 sessions. Belief, evidence, and the cost of being wrong, in one printout.",
        "And the peeking question, settled honestly. In Part D, looking daily and stopping at the first 'significant' glance was a sin — it spent an error-rate budget the fixed-horizon contract had promised to protect. In the Bayesian ledger there is no error-rate budget and no horizon: belief updates at every glance, legally, because there is no trial being violated — just a person knowing more on Wednesday than Monday. But the mirror duty is real, and it is the advanced exercise's sting: 'P(B beats A) = 96%' is a degree of belief, not a false-alarm rate. If a team turns 'posterior above 95%' into a standing ship-button, they have quietly built a stopping rule with an error rate nobody computed — and the simulation shows do-nothing pairs tripping it 42 times in 200. Both contracts are honest; they promise different quantities; and the professional sin is quoting one while spending the other.",
        "The second engine needs no counters — it multiplies ratios. A spam desk has learned the rates of a few telling words: 'free' appears in 45% of junk but 5% of honest mail; 'meeting' in 5% of junk but 40% of honest; 'prize' in 30% of junk but 1% of honest. An email arrives containing all three. Bayes' rule wants the joint probability of the whole word-pattern under each hypothesis, and computing that honestly needs the co-occurrences — how often 'free' AND 'prize' travel together. The naive move: pretend the words are independent given the class, so the joint is just the product, and the posterior odds become prior odds times one likelihood ratio per word: 0.25 × 9 × 0.125 × 30 = 8.4375, a P(junk) of 0.894. 'Naive' is the confession, printed in the classifier's own name: the assumption is false in every real language ('free' and 'prize' co-occur in junk far more than independence predicts), yet the filter works — strong ratios multiply overwhelmingly, and the doubled counting mostly cancels. Where it fails is exactly where dependence IS the signal: the phishing mail that borrows honest words, the newsletter that says 'free shipping' sincerely, sarcasm in general. Fast, calibratable, honest about its one lie — that is the design pattern, and it runs far beyond spam.",
      ],

      terminology: [
        {
          term: "Beta distribution",
          symbol: "Beta(a, b)",
          plain: "the coin-update machine: a family of belief curves over a rate, with a and b as its success and failure counters.",
          formal:
            "A continuous distribution on [0, 1] with density ∝ p^(a−1)(1−p)^(b−1), mean a/(a+b), and total weight a + b — the number of phantom observations a prior is worth. The conjugate prior for a binomial rate: prior Beta(a, b) plus k successes in n trials gives posterior Beta(a + k, b + n − k), exactly.",
        },
        {
          term: "Conjugate prior",
          plain: "a prior family that survives its own updating — the posterior lands back inside the same family.",
          formal:
            "A prior whose product with the likelihood has the same functional form as the prior itself, so updating is parameter arithmetic instead of integration. Conjugacy is a convenience, not a truth claim: the beta–binomial pair is exact for counts of successes out of trials; for other models (or honest priors outside the family) se-02's grid method remains the universal fallback.",
        },
        {
          term: "Posterior probability of superiority",
          symbol: "P(B > A)",
          plain: "how sure you are that arm B beats arm A — the share of paired posterior draws where B's rate wins.",
          formal:
            "For independent posteriors on two parameters, P(B > A) = ∫∫ 1[p_B > p_A] π_A(p_A)π_B(p_B) dp_A dp_B, estimated by Monte Carlo: draw a rate from each posterior, compare, repeat. In A/B platforms this is the headline Bayesian number, typically reported beside the posterior lift band and the expected loss of each shipping decision.",
        },
        {
          term: "Sequential updating",
          plain: "data in chunks, belief after each — yesterday's posterior is today's prior.",
          formal:
            "The factorization Bayes' rule licenses for free: π(θ | data₁, data₂) ∝ L(data₂ | θ) × π(θ | data₁). Under the Bayesian contract there is no penalty for updating after every observation, because no error-rate promise was made about a single final decision — the contrast with the fixed-horizon frequentist test, whose α is a long-run promise the peeker silently breaks.",
        },
        {
          term: "Naive Bayes",
          plain: "the ratio machine: prior odds times one likelihood ratio per feature, pretending the features are independent given the class.",
          formal:
            "A classifier computing P(class | features) ∝ P(class) ∏ⱼ P(featureⱼ | class) under the conditional-independence assumption P(f₁, …, f_k | class) = ∏ⱼ P(fⱼ | class). The assumption is confessed in the name; the estimate is a score, usually monotone in the true posterior, so ranking and routing survive even where calibration does not.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "distribution",
          title: "The distribution lab: the beta family — drag the counters and watch belief sharpen",
        },
        {
          kind: "figure",
          spec: {
            svg: flowDiagram([
              "Email arrives: 'free', 'meeting', 'prize'",
              "Prior odds 1 : 4 (20% of the queue is junk)",
              "Multiply the evidence: 0.25 × 9 × 0.125 × 30 = 8.4375",
              "P(junk) = 8.4375 ÷ 9.4375 = 0.894 → review queue (below the 0.9 tray)",
            ]),
            caption:
              "The Naive Bayes decision pipeline for one email. Each word contributes its likelihood ratio — 45%/5% = 9 for 'free', 5%/40% = 0.125 for 'meeting', 30%/1% = 30 for 'prize' — multiplied onto the prior odds under the independence assumption. The final normalization turns odds back into a probability, and the desk's thresholds route the email.",
            alt: "A vertical flow diagram of four lines: the email's three words arrive; the prior odds of one to four are stated; the three likelihood ratios multiply with the prior odds to give 8.4375; the normalized probability 0.894 falls below the junk-tray threshold of 0.9 and routes to review.",
          },
        },
      ],

      derivation: {
        title: "The Naive Bayes posterior for one email, every factor written and multiplied",
        intro:
          "The training queue holds 1,000 emails — 200 junk, 800 honest — and three telling words whose rates were counted by hand. One email containing 'free', 'meeting' and 'prize' hits the desk. Every factor below is a counted rate or a stated prior; the only assumption is the one confessed in the classifier's name.",
        steps: [
          {
            do: "State the priors from the queue: the base rates of junk and honest mail.",
            math: "P(junk) = 0.20 · P(honest) = 0.80   (200 of 1,000 are junk)",
            why: "The prior is yesterday's data — the queue's composition — exactly the uncontroversial kind se-01 licensed.",
          },
          {
            do: "State the word rates under each hypothesis, counted from the same queue.",
            math: "'free': 0.45 vs 0.05 · 'meeting': 0.05 vs 0.40 · 'prize': 0.30 vs 0.01   (junk vs honest)",
            why: "Each rate is a likelihood P(word | class): how often the word appears in mail of that kind — not how often that kind contains the word, the direction sd-02 warned about.",
          },
          {
            do: "Invoke the naive step: assume the words are independent given the class, so the joint probability of the word-pattern is the product.",
            math: "P(free ∧ meeting ∧ prize | junk) ≈ 0.45 × 0.05 × 0.30 · P(… | honest) ≈ 0.05 × 0.40 × 0.01",
            why: "This is the assumption, and it is false — 'free' and 'prize' travel together in junk. The classifier's name confesses it; the derivation's job is to show exactly where the lie enters.",
          },
          {
            do: "Multiply prior by pattern-likelihood down each hypothesis's column — the unnormalized weight of each story.",
            math: "junk: 0.20 × 0.45 × 0.05 × 0.30 = 0.00135 · honest: 0.80 × 0.05 × 0.40 × 0.01 = 0.00016",
            why: "Bayes' rule computes P(class ∧ data) for every class — the two columns compete for the same email.",
          },
          {
            do: "Normalize: divide each column by the total, so the two probabilities sum to one.",
            math: "P(junk | email) = 0.00135 ÷ (0.00135 + 0.00016) = 0.8940",
            why: "The normalization is sb-04's whole-sample denominator, mechanized for a classifier: every class's column over the sum of all columns.",
          },
          {
            do: "Rearrange as the odds shortcut the production filter actually runs: prior odds times one likelihood ratio per word.",
            math: "odds = (0.20/0.80) × (0.45/0.05) × (0.05/0.40) × (0.30/0.01) = 0.25 × 9 × 0.125 × 30 = 8.4375 → P = 8.4375/9.4375 = 0.8940",
            why: "Same answer, no denominators until the last step — which is why real filters work in log-space sums and never underflow: log-odds + Σ log-ratios, one addition per word.",
          },
        ],
        result:
          "P(junk | 'free', 'meeting', 'prize') = 0.894 — posterior odds 8.4 : 1, built from a 1 : 4 prior and three likelihood ratios (9, 0.125, 30). The desk's thresholds route it: below the 0.9 junk tray, well above the 0.3 review line, so the email waits for a human — and the derivation's one assumed step, the independence multiplication, is precisely the lie the intermediate exercise tests by routing four different emails through the same machine.",
      },

      examples: [
        {
          title: "Example 1 — sd-11's checkout test, reread the Bayesian way",
          problem:
            "Part D's A/B test ended with control at 405 checkouts in 6,712 sessions and treatment at 472 in 6,734 — verdict: z = 2.29, p = 0.022, lift +0.975pp, 95% CI [+0.141, +1.810]. Put the same two arms through the Bayesian ledger with flat Beta(1, 1) priors: (a) the two posteriors; (b) P(new beats old); (c) the posterior lift band; (d) the expected loss of shipping per 100 sessions. Then state what the new numbers add and what they must not be allowed to replace.",
          steps: [
            { do: "Update both counters: flat prior plus the observed sessions.", math: "control: Beta(1+405, 1+6307) = Beta(406, 6308) · treatment: Beta(473, 6263)" },
            { do: "Draw 20,000 paired rates and count the wins (seed 21).", math: "P(new beats old) = 0.988" },
            { do: "Take the middle 95% of the paired lift draws.", math: "posterior lift band [+0.13, +1.79] pp — beside Part D's CI [+0.141, +1.810]" },
            { do: "Average the shortfall over the draws where the new flow loses.", math: "E[loss of shipping] = 0.002 conversions per 100 sessions" },
          ],
          answer:
            "The Bayesian reread prints what the verdict block could not: a 98.8% belief that the new flow wins, a lift band that lands almost exactly on Part D's interval (the two frameworks disagree about the interval's OWNER, not its location), and a price for the remaining 1.2% doubt — if we ship and the new flow is actually worse, we expect to lose 0.002 conversions per 100 sessions, a number the roadmap meeting can weigh against the gain. What the reread must not replace is the different question Part D answered: p = 0.022 priced how surprising this data would be under a change-nothing world, the quantity a pre-registered error-rate protocol protects. Belief after the data, surprise under the null — a mature team reports the one it promised to compute, and knows which contract it is in.",
          check: {
            code: "import random\nrandom.seed(21)\nCA, CB = 1 + 405, 1 + 6712 - 405    # control posterior\nTA, TB = 1 + 472, 1 + 6734 - 472    # treatment posterior\nprint(f'control   Beta({CA}, {CB}): mean {CA / (CA + CB):.4f}')\nprint(f'treatment Beta({TA}, {TB}): mean {TA / (TA + TB):.4f}')\ndiffs, wins = [], 0\nN = 20000\nfor _ in range(N):\n    pc = random.betavariate(CA, CB)\n    pt = random.betavariate(TA, TB)\n    diffs.append(pt - pc)\n    wins += pt > pc\ndiffs.sort()\nlo, hi = diffs[int(0.025 * N)], diffs[int(0.975 * N) - 1]\nloss = sum(-d for d in diffs if d < 0) / N\nprint(f'P(new beats old), {N} paired draws: {wins / N:.3f}')\nprint(f'posterior lift band: [{lo * 100:+.2f}, {hi * 100:+.2f}] pp   (sd-11 CI: [+0.14, +1.81])')\nprint(f'expected loss of shipping: {loss * 100:.3f} conversions per 100 sessions')",
            output: "control   Beta(406, 6308): mean 0.0605\ntreatment Beta(473, 6263): mean 0.0702\nP(new beats old), 20000 paired draws: 0.988\nposterior lift band: [+0.13, +1.79] pp   (sd-11 CI: [+0.14, +1.81])\nexpected loss of shipping: 0.002 conversions per 100 sessions",
            note: "The posterior means (6.05%, 7.02%) sit a hair over the raw rates (6.034%, 7.009%) — the flat prior's two phantom sessions, one success and one failure, pull each mean gently toward 50% — a shrinkage so tiny at these counts that the third decimal barely moves.",
          },
        },
        {
          title: "Example 2 — The shortcut, audited: the beta and se-02's grid agree",
          problem:
            "The three-door test of the programming snippet ends Wednesday with control at 183 signups in 1,200 sessions and test at 217 in 1,200, on top of a Beta(3, 17) prior. (a) Write both posteriors with the conjugate shortcut. (b) Recompute the control arm's posterior mean with se-02's grid method — 1,000 grid points, prior times likelihood, normalize. (c) State the agreement and what it licenses.",
          steps: [
            { do: "The shortcut: add successes to a, failures to b.", math: "control: Beta(3+183, 17+1017) = Beta(186, 1034) · test: Beta(220, 1000)" },
            { do: "The grid audit on the control arm: weight every p by the beta prior, then by the likelihood of 183-of-1200, normalize, average.", math: "grid mean = 0.1525 · beta mean = 186/1220 = 0.1525" },
            { do: "The paired-draw verdict on the final day (seed 7, 10,000 draws).", math: "P(test better) = 96.6%" },
          ],
          answer:
            "The two engines agree to four decimals: 0.1525 either way. That is not luck — it is the conjugacy proof made empirical: multiplying a beta prior by a binomial likelihood leaves a beta posterior, so the grid's answer IS the shortcut's answer, computed the slow way. What the audit licenses is speed with a clear conscience: production systems run the counter arithmetic (and log-space versions of it) because the grid already paid for the proof; what it does not license is forgetting that the PRIOR choice is still an assumption — Beta(3, 17) pulled Wednesday's 15.25% estimate from the raw 15.25%… and a stubborn enough prior could have pulled it anywhere.",
          check: {
            code: "import random\nrandom.seed(7)\nCA, CB = 3 + 183, 17 + 1017      # prior 3/17 + control: 52+61+70 signups of 3 x 400\nTA, TB = 3 + 217, 17 + 983       # prior 3/17 + test: 63+70+84 signups of 3 x 400\nprint(f'control posterior Beta({CA}, {CB}): mean {CA / (CA + CB):.4f}')\nprint(f'test posterior    Beta({TA}, {TB}): mean {TA / (TA + TB):.4f}')\ngrid = [i / 999 for i in range(1000)]\nw = [p ** (CA - 1) * (1 - p) ** (CB - 1) for p in grid]   # prior x likelihood, control arm\ntot = sum(w)\nprint(f'se-02 grid on the control arm: mean {sum(p * x for p, x in zip(grid, w)) / tot:.4f}')\nwins = sum(random.betavariate(TA, TB) > random.betavariate(CA, CB) for _ in range(10_000))\nprint(f'P(test better), 10,000 paired draws: {wins / 10_000:.1%}')",
            output: "control posterior Beta(186, 1034): mean 0.1525\ntest posterior    Beta(220, 1000): mean 0.1803\nse-02 grid on the control arm: mean 0.1525\nP(test better), 10,000 paired draws: 96.6%",
            note: "0.1525 both ways: the conjugate shortcut is exact for the beta-binomial pair — the grid is the proof, the counters are the product.",
          },
        },
      ],

      programming: {
        intro:
          "The Bayesian A/B loop in sixteen stdlib lines: both arms carry yesterday's belief as pseudo-counts, each day's sessions add to the counters, and the verdict is drawn by sampling — betavariate against betavariate, two thousand paired draws, the share where the test arm wins. Notice what the loop does NOT contain: no alpha, no horizon, no 'the test has ended' — Wednesday's numbers are Monday's beliefs plus data. random.betavariate(a, b) is the beta sampler, the only piece stdlib hands us for free.",
        code: "import random\nrandom.seed(4)\n\nCA, CB, TA, TB = 3, 17, 3, 17    # yesterday's belief about both doors (pseudo-counts)\nfor day, c, t in [('Mon', 52, 63), ('Tue', 61, 70), ('Wed', 70, 84)]:\n    CA += c; CB += 400 - c; TA += t; TB += 400 - t\n    wins = 0\n    for _ in range(2000):\n        wins += random.betavariate(TA, TB) > random.betavariate(CA, CB)\n    print(f'{day}: control Beta({CA},{CB}), test Beta({TA},{TB}) -> P(test better) {wins / 2000:.1%}')",
        output: "Mon: control Beta(55,365), test Beta(66,354) -> P(test better) 86.6%\nTue: control Beta(116,704), test Beta(136,684) -> P(test better) 91.1%\nWed: control Beta(186,1034), test Beta(220,1000) -> P(test better) 96.4%",
        explanation: [
          "The pseudo-counts ARE the prior: Beta(3, 17) says 'yesterday I believed both doors convert near 15%, worth about 20 sessions of evidence' — and the update just adds real sessions to the phantom ones, which is why the loop body is two lines of arithmetic.",
          "The paired draw is the whole inference: one rate from each arm's posterior, compare, repeat. The share of wins IS P(test better) — no formula between belief and answer, only simulation, and the 2,000-draw precision is about ±1pp (2,000 draws of a 0.9 probability wobble by √(0.9 × 0.1/2000) ≈ 0.7pp).",
          "The daily peek is legal in this ledger — but notice the temptation the printout creates: 96.4% on Wednesday looks like a ship button. It is a degree of belief, not an error rate, and the advanced exercise prices exactly what happens when a team forgets the difference.",
        ],
      },

      practiceConnection: {
        title: "Where the two engines run in production",
        body: [
          "Bayesian A/B machinery is the engine inside modern experimentation platforms. Expected-loss stopping ('keep running until the expected cost of a wrong ship falls below a threshold') replaces fixed horizons in several commercial tools; Thompson sampling — literally the snippet's loop, one arm chosen per visitor in proportion to its posterior win probability — powers multi-armed bandit allocation that shifts traffic toward winners while the test runs, and powers the auto-allocation modes of cloud experimentation services. The reporting layer this lesson built by hand (P(B beats A), lift band, expected loss of each action) is precisely the dashboard those platforms sell, because product managers can read belief and cost without a statistics course — the discipline this course adds is knowing which contract the number lives in.",
          "Naive Bayes is older and still everywhere text meets a decision: the classic spam filters of the 2000s were exactly this lesson's ratio machine trained on word counts, and the same engine routes support tickets, tags customer feedback, and scores medical triage checklists. Its production lesson generalizes: when features are cheap and plentiful and the independence assumption is 'wrong but harmless', the ratio machine is a shockingly strong baseline; when dependence IS the signal — phishing that borrows honest vocabulary, sarcasm, multi-word phrases — practitioners bolt on phrase features, recalibrate the output probabilities, or move to sequence models, all while keeping the honest name: the assumption is still confessed, still priced, still the first thing audited when the filter drifts.",
        ],
        usedBy: [
          "Thompson sampling (multi-armed bandit traffic allocation)",
          "expected-loss stopping rules in A/B platforms",
          "posterior-superiority dashboards (P(B beats A), lift band, expected loss)",
          "the classic Naive Bayes spam filter",
          "support-ticket routing and feedback tagging",
        ],
      },

      exercises: [
        {
          id: "se-04-e1",
          tier: "beginner",
          title: "Phantom sessions: the prior as pre-data",
          prompt:
            "A landing page's signup rate is believed to be near 20%, worth about ten sessions of evidence — written Beta(2, 8). Today the page sees 60 sessions and 9 signups. (a) State the posterior and its mean. (b) Compare with today's raw rate and explain the gap in one sentence. (c) Tomorrow brings 600 sessions and 92 signups — before computing, say whether the prior will pull more or less than it did today, then state the new posterior mean.",
          hint: "The prior's pull is its phantom count (a + b = 10) against the real data's count — compare 10 phantom sessions to 60 real ones, then to 600.",
          solution: {
            approach:
              "The conjugate update is counter arithmetic; the reading is the tug-of-war between phantom evidence and real evidence. The prior's voice is proportional to its count, so its pull fades as data grows — a feature se-02 named for stubborn priors.",
            steps: [
              { do: "(a) Add successes to a, failures to b.", math: "Beta(2, 8) + 9 of 60 → Beta(11, 59) · mean = 11/70 = 0.1571" },
              { do: "(b) Today's raw rate sits lower than the posterior mean.", math: "raw 9/60 = 0.1500 · posterior 0.1571 — the 20%-prior's phantom sessions pulled it up by 0.7pp" },
              { do: "(c) With ten times the data, the same prior pulls a tenth as hard.", math: "Beta(2+92, 8+508) = Beta(94, 516) · mean = 94/610 = 0.1541 vs raw 92/600 = 0.1533 — an 0.08pp pull" },
            ],
            answer:
              "(a) Beta(11, 59), mean 0.1571. (b) The raw rate is 0.1500; the posterior mean sits 0.7pp higher because the prior's ten phantom sessions (mean 0.20) vote alongside today's 60 real ones — 10 of the 70 total sessions are yesterday's belief. (c) Less pull: tomorrow the phantom 10 is drowned by 600 real sessions, and indeed Beta(94, 516) has mean 0.1541 against a raw 0.1533 — the gap has fallen from 0.7pp to 0.08pp, the prior fading exactly as fast as its share of the count. That is the honest reading of a prior: it speaks with a voice proportional to its phantom count, and data out-shouts it by weight.",
            check: {
              code: "a, b = 2, 8                       # prior Beta(2, 8): 10 phantom sessions, mean 0.20\nk, n = 9, 60                      # today: 9 signups in 60 sessions\nprint(f'prior mean {a / (a + b):.3f} carried by {a + b} phantom sessions')\nprint(f'posterior Beta({a + k}, {b + n - k}) mean {(a + k) / (a + b + n):.4f}')\nprint(f'raw rate today: {k / n:.4f}')\nk2, n2 = 92, 600\nprint(f'tomorrow: Beta({a + k2}, {b + n2 - k2}) mean {(a + k2) / (a + b + n2):.4f} vs raw {k2 / n2:.4f}')",
              output: "prior mean 0.200 carried by 10 phantom sessions\nposterior Beta(11, 59) mean 0.1571\nraw rate today: 0.1500\ntomorrow: Beta(94, 516) mean 0.1541 vs raw 0.1533",
            },
          },
        },
        {
          id: "se-04-e2",
          tier: "intermediate",
          title: "Four emails through the ratio machine",
          prompt:
            "Extend the desk's dictionary: 'invoice' appears in 15% of junk and 5% of honest mail; 'attached' in 10% of junk and 25% of honest. Route four emails through the odds machine with the same 1 : 4 prior odds: A = ['free', 'prize'], B = ['meeting', 'attached'], C = ['free', 'meeting', 'invoice'], D = ['free', 'meeting', 'prize']. The thresholds: junk tray at P ≥ 0.9, review queue at P ≥ 0.3, inbox below. (a) Compute each P(junk) and route. (b) Email D is the derivation's own email — why does it now land in review rather than near the tray? (c) The word 'meeting' appears in D and C. Explain what its ratio (0.05/0.40 = 0.125) does to a junk hypothesis, and why a filter built only from junk-signalling words would misroute B.",
          hint: "Work in odds: start at 0.25 and multiply each word's junk-rate ÷ honest-rate. Email A has two strong junk words; B has none.",
          starter: "RATES = {'free': (0.45, 0.05), 'meeting': (0.05, 0.40), 'prize': (0.30, 0.01),\n         'invoice': (0.15, 0.05), 'attached': (0.10, 0.25)}    # (junk, honest) rates\nEMAILS = [('A', ['free', 'prize']), ('B', ['meeting', 'attached']),\n          ('C', ['free', 'meeting', 'invoice']), ('D', ['free', 'meeting', 'prize'])]\n# TODO: for each email, multiply prior odds 0.25 by each word's ratio, normalize, route\n",
          solution: {
            approach:
              "The odds machine is one running product per email; the thresholds do the routing. Watch the two directions of evidence: ratios above 1 push toward junk, below 1 toward honest — and their ORDER in the product does not matter, only which words are present.",
            steps: [
              { do: "Email A: two strong junk words, no honest words.", math: "odds = 0.25 × 9 × 30 = 67.5 → P = 67.5/68.5 = 0.985 → junk tray" },
              { do: "Email B: two honest-leaning words.", math: "odds = 0.25 × 0.125 × 0.4 = 0.0125 → P = 0.012 → inbox" },
              { do: "Email C: one junk word, one honest word, one mild junk word.", math: "odds = 0.25 × 9 × 0.125 × 3 = 0.844 → P = 0.458 → review queue" },
              { do: "Email D: the derivation's email, unchanged.", math: "odds = 0.25 × 9 × 0.125 × 30 = 8.4375 → P = 0.894 → review queue (just under the 0.9 tray)" },
            ],
            answer:
              "(a) A → 0.985, junk tray; B → 0.012, inbox; C → 0.458, review; D → 0.894, review. (b) D lands in review because 'meeting' drags its ratio 0.125 through the product: three words of evidence, one pulling hard the wrong way, and the total lands just under the tray — the thresholds, not the probability alone, decide the action (se-03's lesson wearing the desk's clothes). (c) 'Meeting' is honest-signalling: its 0.125 ratio divides the junk odds by eight, which is exactly why B — two honest words — sits at 1.2% and never sniffs the tray. A filter built only from junk-signalling words would have no vocabulary for B's honesty: it could never push an email's junk probability DOWN, so honest mail with neutral words would sit near the prior (20%) forever, and the inbox would drown in 0.2-probability mail. The ratio machine needs both kinds of words because evidence multiplies in both directions.",
            check: {
              code: "RATES = {'free': (0.45, 0.05), 'meeting': (0.05, 0.40), 'prize': (0.30, 0.01),\n         'invoice': (0.15, 0.05), 'attached': (0.10, 0.25)}    # (junk, honest) rates\nEMAILS = [('A', ['free', 'prize']), ('B', ['meeting', 'attached']),\n          ('C', ['free', 'meeting', 'invoice']), ('D', ['free', 'meeting', 'prize'])]\nfor name, words in EMAILS:\n    odds = 0.25                                # prior odds 1:4 (20% of the queue is junk)\n    for w in words:\n        odds *= RATES[w][0] / RATES[w][1]\n    p = odds / (1 + odds)\n    route = 'junk tray' if p >= 0.9 else ('review queue' if p >= 0.3 else 'inbox')\n    print(f'email {name} {words}: P(junk) = {p:.3f} -> {route}')",
              output: "email A ['free', 'prize']: P(junk) = 0.985 -> junk tray\nemail B ['meeting', 'attached']: P(junk) = 0.012 -> inbox\nemail C ['free', 'meeting', 'invoice']: P(junk) = 0.458 -> review queue\nemail D ['free', 'meeting', 'prize']: P(junk) = 0.894 -> review queue",
            },
          },
        },
        {
          id: "se-04-e3",
          tier: "advanced",
          title: "The ship-button simulation: 95% belief is not a 5% error rate",
          prompt:
            "Two pages both truly convert at exactly 15% — a do-nothing pair. Each day, 400 sessions visit each page; a Bayesian ledger updates two Beta(1, 1) posteriors and prints P(test better) from 1,000 paired draws. (a) Run one such pair for 14 days and watch the probability. (b) Run 200 fresh do-nothing pairs and count how many top 95% at ANY point in their 14 days. (c) Reconcile: the Bayesian numbers were all computed correctly, so where does the 21% come from, and what is the honest fix for a team that wants a ship rule?",
          hint: "Each day's probability is an honest belief about THIS pair. The question is what a POLICY of acting on it does across many pairs — a long-run property, and therefore frequentist territory.",
          starter: "import random\nrandom.seed(11)\n\ndef win_prob(a, b, c, d, draws=1000):\n    # TODO: paired beta draws, share where the first arm wins\n    ...\n\n# TODO: one do-nothing pair, 14 days, print P(test better) daily\n# TODO: 200 fresh pairs; count any day >= 95%; report the share\n",
          solution: {
            approach:
              "This is the lesson's mirror trap run as a controlled experiment: the generator guarantees no difference, so any 'ship' decision is by construction a false one. The daily probabilities are honest beliefs; the count of pairs crossing 95% measures the POLICY the team actually installed — a stopping rule, with a long-run error rate the Bayesian numbers never claimed to bound.",
            steps: [
              { do: "(a) One pair, 14 days: the probability wanders and eventually climbs.", math: "a random walk of belief: 46.6%, 36.1%, 73.0%, … 96.0% on day 13 — with two identical pages" },
              { do: "(b) 200 fresh do-nothing pairs, ship-rule = 'top 95% any day'.", math: "42 of 200 pairs trip the rule — 21%" },
              { do: "(c) The reconciliation: each day's number answers 'how sure am I about THIS pair'; the policy asks 'how often does such a team ship a tie' — a frequency question the single posterior never answered.", math: "P(B > A) = 95% per pair ≠ P(policy ships | no effect) = 5%" },
              { do: "The honest fixes: measure the rule's false-ship rate by simulation (this exercise IS that audit), require a probability floor that accounts for the looks (e.g. 99%+), or price the decision with expected loss and a cost-of-waiting — the contract, not the arithmetic, was the missing piece.", math: "the fix is a designed rule with a measured operating characteristic" },
            ],
            answer:
              "(a) The single pair's belief random-walks — dipping to 36% on day 2, climbing through the 90s, peaking at 96.0% — despite the pages being identical by construction. (b) 42 of the 200 do-nothing pairs top 95% somewhere in 14 days: a team shipping on that rule falsely 'wins' ties 21% of the time, four times the 5% the threshold appears to promise. (c) Nothing in the ledger was wrong: every printed probability was an honest degree of belief given that pair's data. What was wrong was the translation — '95% belief' silently rewritten as 'a rule that is wrong 5% of the time'. The first is about one pair after its data; the second is a long-run frequency of a stopping policy, and it must be measured (as here), or the rule must be designed with that frequency in mind: a higher floor for repeated looks, an expected-loss decision with the cost of waiting priced in, or a formal sequential design. Both frameworks were honest all along; the sin was quoting one while spending the other — which is this part's whole message, one lesson before the checklist makes it a habit.",
            check: {
              code: "import random\nrandom.seed(11)\n\ndef win_prob(a, b, c, d, draws=1000):\n    return sum(random.betavariate(a, b) > random.betavariate(c, d) for _ in range(draws)) / draws\n\nAa, Ab, Ba, Bb = 1, 1, 1, 1        # flat priors; both pages truly convert at 15%\nfor day in range(1, 15):\n    a = sum(random.random() < 0.15 for _ in range(400))   # today, arm A\n    b = sum(random.random() < 0.15 for _ in range(400))   # today, arm B\n    Aa += a; Ab += 400 - a; Ba += b; Bb += 400 - b\n    print(f'day {day:>2}: P(test better) = {win_prob(Ba, Bb, Aa, Ab):.1%}')\ncrossed = 0\nfor run in range(200):              # 200 fresh do-nothing pairs, 14 days each\n    Aa, Ab, Ba, Bb, hit = 1, 1, 1, 1, False\n    for day in range(14):\n        a = sum(random.random() < 0.15 for _ in range(400))\n        b = sum(random.random() < 0.15 for _ in range(400))\n        Aa += a; Ab += 400 - a; Ba += b; Bb += 400 - b\n        hit = hit or win_prob(Ba, Bb, Aa, Ab) >= 0.95\n    crossed += hit\nprint(f'do-nothing pairs that topped 95% somewhere in 14 days: {crossed} of 200')",
              output: "day  1: P(test better) = 46.6%\nday  2: P(test better) = 36.1%\nday  3: P(test better) = 73.0%\nday  4: P(test better) = 78.7%\nday  5: P(test better) = 81.8%\nday  6: P(test better) = 93.5%\nday  7: P(test better) = 88.5%\nday  8: P(test better) = 94.8%\nday  9: P(test better) = 95.5%\nday 10: P(test better) = 93.2%\nday 11: P(test better) = 94.7%\nday 12: P(test better) = 95.2%\nday 13: P(test better) = 96.0%\nday 14: P(test better) = 95.2%\ndo-nothing pairs that topped 95% somewhere in 14 days: 42 of 200",
            },
          },
        },
      ],

      quiz: [
        {
          id: "se-04-q1",
          prompt:
            "A signup page's rate carries a Beta(3, 17) prior. Today brings 12 signups in 80 sessions. What is the posterior?",
          options: [
            "Beta(15, 85) — successes add to a, failures add to b: 3+12 and 17+68.",
            "Beta(15, 97) — successes add to a and the whole session count adds to b: 3+12 and 17+80.",
            "Beta(12, 80) — the prior is overwritten by today's data once it arrives.",
            "Beta(3+12/80, 17+68/80) — today's data is scaled down to the prior's size before adding.",
          ],
          correctIndex: 0,
          explanation:
            "The conjugate update is counter arithmetic: k = 12 successes join a, and n − k = 68 failures join b, giving Beta(15, 85) — mean 15/100 = 0.15, the prior's 20 phantom sessions now outvoted by 80 real ones. Option B double-counts the successes (they would appear in both counters); the prior is never discarded, only out-weighed, and no rescaling is needed because both prior and data speak in the same currency: counts.",
        },
        {
          id: "se-04-q2",
          prompt:
            "A team checks a Bayesian A/B dashboard daily and ships when P(B beats A) first tops 95%. Both pages are in fact identical. What is the honest description of this policy?",
          options: [
            "Illegal peeking — the Bayesian test, like Part D's, requires a fixed horizon chosen in advance.",
            "Legal updating, and safe: if the dashboard says 95%, the policy is wrong at most 5% of the time by definition.",
            "The updating is legal — beliefs may refresh at every glance — but 'P = 95%' is a per-pair degree of belief, not the policy's false-ship rate; that rate is a separate long-run quantity the team must measure or design for (the simulation found 21% over 14 days).",
            "The policy is fine provided the team also computes a p-value before shipping.",
          ],
          correctIndex: 2,
          explanation:
            "Both halves matter. The Bayesian contract never promised an error rate, so nothing is violated by looking — unlike Part D's fixed-horizon α, which daily peeking silently spends. But a standing ship-rule converts belief thresholds into a stopping procedure, and a procedure has a long-run false-ship frequency that no single posterior contains: with identical pages, 42 of 200 simulated pairs crossed 95% within 14 days. The fix is not to abandon the ledger — it is to design the rule (higher floor for repeated looks, expected-loss pricing, or a measured operating characteristic), which is exactly the audit this exercise ran.",
        },
        {
          id: "se-04-q3",
          prompt:
            "The spam filter multiplies per-word likelihood ratios and calls itself naive. What exactly is naive about it?",
          options: [
            "The name is historical modesty — the arithmetic is an exact application of Bayes' rule with no assumptions.",
            "It assumes words are conditionally independent given the class — P(free AND prize | junk) = P(free | junk) × P(prize | junk) — which is false in every real language, yet the ranking usually survives because strong ratios overwhelm the double-counting, and the failures concentrate exactly where dependence is the signal.",
            "It assumes the prior odds are always 1 : 1, which is rarely true of a mail queue.",
            "It assumes Bayes' rule only approximately holds for discrete features like words.",
          ],
          correctIndex: 1,
          explanation:
            "The assumption is conditional independence of features given the class — confessed in the name, priced in practice. Bayes' rule itself is exact; the prior is learned from the queue (1 : 4 here, not 1 : 1); and the failure mode is specific: when words co-occur in ways the product double-counts ('free' and 'prize' travelling together in junk), the score's calibration drifts, and the emails built to exploit the vocabulary — honest-sounding phishing, sincere newsletters — are precisely the ones the filter misprices. Production fixes keep the engine and repair the assumption: phrase features, recalibration, or sequence models.",
        },
      ],

      misconceptions: [
        {
          myth: "Bayesian testing has no rules, so stop whenever the number looks good.",
          why: "The updating genuinely is legal at every glance, so 'no penalty for peeking' sounds like 'no penalty for anything'.",
          reality:
            "The updating breaks no promise; the STOPPING RULE is a new decision policy with its own long-run behaviour. A standing 'ship at 95%' button on do-nothing pairs fired 21% of the time in the simulation — not because the posterior lied, but because a policy's error rate is a different quantity from a per-pair belief. Design the rule, measure it, or price the waiting; never confuse the two numbers.",
        },
        {
          myth: "P(B beats A) = 96% means the result would surprise the null 4% of the time.",
          why: "Both are '96% vs 4%' style numbers printed by the same dashboard, so they blur into one certainty score.",
          reality:
            "The posterior answers 'given everything seen, how sure am I B wins'; the p-value answers 'under a change-nothing world, how surprising is this data'. Different questions, different owners, different frameworks — sd-11's test printed p = 0.022 beside today's P = 0.988, and both were correct. Quoting one while claiming the other's guarantee is the Bayesian-frequentist shell game this part exists to end.",
        },
        {
          myth: "The conjugate shortcut is an approximation that needs checking against the grid.",
          why: "It replaces a visible computation (weight, multiply, normalize) with two additions, so it feels too cheap to be exact.",
          reality:
            "For the beta-binomial pair the shortcut IS the grid's answer: multiplying a beta prior by a binomial likelihood returns another beta, which is why Example 2's audit agreed to four decimals (0.1525 both ways). The assumption that actually deserves scrutiny is the prior's shape and weight — Beta(3, 17) versus Beta(30, 170) versus the grid's freeform hill — never the arithmetic.",
        },
        {
          myth: "Naive Bayes assumes independence, the assumption is false, therefore its answers are wrong.",
          why: "The syllogism is clean: false premise, therefore wrong conclusion — it just doesn't transfer to approximate models.",
          reality:
            "The assumption is false and the probabilities are miscalibrated — and the RANKING is usually right, because likelihood ratios multiply overwhelmingly and the double-counting largely cancels between classes. The filter is a baseline that wins on speed and honesty about its one lie; its real failures have a street address — dependence that carries the signal: phrases, borrowed vocabulary, sarcasm. 'Wrong assumption' is the beginning of the engineering, not the end of the story.",
        },
      ],

      takeaways: [
        "Beta(a, b) + k of n → Beta(a + k, b + n − k): the coin-update machine — the prior is phantom counts, the posterior is yesterday's belief plus today's data, and the grid of se-02 proves the shortcut exact (0.1525 both ways).",
        "P(B beats A) comes from paired posterior draws — a 0.988 that Part D's machinery could never print — and the decision layer prices the remaining doubt as expected loss (0.002 conversions per 100 sessions on sd-11's checkout test).",
        "The fixed horizon and the open ledger are two honest contracts about different quantities — error rates over studies versus belief after data; peeking spends the first and merely exercises the second.",
        "A 95% posterior used as a standing ship-button becomes a stopping rule with an unaudited error rate — 42 of 200 do-nothing pairs crossed it in 14 days — so measure the policy or design it; never quote the belief while spending the frequency.",
        "Naive Bayes is prior odds times likelihood ratios — 0.25 × 9 × 0.125 × 30 = 8.4375 → P(junk) = 0.894 — fast and calibratable, with the independence lie confessed in the name and its failures living exactly where dependence is the signal.",
      ],
    },
];
