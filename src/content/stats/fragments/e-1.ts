/**
 * PART E — BAYES AND HONEST INFERENCE, fragment 1 (chunk SC-E1r9):
 * lessons se-01 (The Bayesian Mindset) and se-02 (Bayes' Rule as Belief
 * Updating).
 *
 * se-01 opens the course's final arc by contrasting Part D's verdict with a
 * dial: probability as degree of belief alongside long-run frequency, the
 * three ingredients (prior, likelihood, posterior), posterior ∝ likelihood
 * × prior, when priors are uncontroversial (yesterday's data) versus
 * contested (state it, show the sensitivity), and the odds engine —
 * posterior odds = prior odds × evidence weight — derived from sb-04's
 * Bayes' rule in two lines and run on 1:9 × 10 = 10:9 (a 0.526 dial).
 *
 * se-02 mechanizes the updating: data in batches, yesterday's posterior as
 * today's prior (batching cannot change the destination), the grid method —
 * candidates, prior column, data column, multiply, rescale; no calculus —
 * the coin's 3-heads table computed cell by cell (weights 1/100, 8/100,
 * 27/100, 64/100), the support desk's streaming week sharpening on a
 * 101-point grid (35.5% → 74.6% of belief within five points of the
 * balance), and the stubborn prior priced in evidence: a 180-of-200
 * history takes four contrary weeks to bend below 0.70. se-03 inherits
 * both artefacts: the 0.70 junk-mail dial and the 3-heads ramp.
 *
 * Every Python output below is the real stdout of the snippet, produced by
 * running it on CPython (chunk-protocol amendment to the master brief).
 */
import type { StatLesson } from "@/lib/statscourse/types";
import { flowDiagram, venn } from "@/lib/mathcourse/svgfig";

export const fragE1: StatLesson[] = [
  // =========================================================================
  // se-01 — THE BAYESIAN MINDSET
  // =========================================================================
  {
    slug: "se-01",
    title: "The Bayesian Mindset",
    minutes: 30,
    summary:
      "Part D handed you verdicts at pre-set bars; this last arc of the course builds the other machine — probability as a dial of belief that evidence moves. Prior, likelihood, posterior; posterior ∝ likelihood × prior; and the one-line engine posterior odds = prior odds × evidence weight.",
    objectives: [
      "Tell the two readings of probability apart — long-run frequency and degree of belief — and say which tools answer which questions",
      "Name the three ingredients of a Bayesian update — prior, likelihood, posterior — and connect them to sb-04's base rate, test rates and updated share",
      "Update belief in odds form: posterior odds = prior odds × evidence weight, with numbers",
      "Say when bringing a prior in is uncontroversial (yesterday's data, measured base rates) and when it is contested — and what honest practice demands in each case",
      "Explain why Part D's verdict and this part's dial are different contracts, and what each is for",
    ],
    prerequisites: ["sd-11", "sb-04"],

    analogy: {
      scene:
        "Every night at eleven, the night porter of the Alpenrose hotel walks the cellar corridor and reads the damp meter the insurers bolted to the wall after the flood of 2016. The meter has a red line at seventy, and the insurance file says exactly what happens if the needle ever crosses it: sandbags across the doorway, pump out of the shed, wake the manager. The needle has never crossed it. But the porter keeps his own notebook anyway, and the notebook has no red line. A trickle along the north wall nudges his worry up a notch; a dry fortnight eases it back; and by midnight he carries a private number no rulebook will ever ask him for — 'call it four parts in ten tonight' — a reading that every hour's evidence moves up or down, and that belongs to nobody but him.",
      bridge:
        "Part D of this course was the insurance file: pre-registered bars, sealed tins, verdicts — p = 0.022, hold the launch — and it exists because unguarded judgement panics at three in the morning. The porter's notebook is the other, older half of statistics, and the subject of this final part: probability read as a degree of belief that evidence moves — a dial rather than a verdict. Both instruments are honest. They answer different questions, and the craft this part teaches is knowing which question you are actually being asked.",
    },

    intuition: [
      "Ask what 'probability' means and you get two honest answers, and this course has quietly used both. The long-run reading is a share over endless repeats: the share of flipped coins that land heads, the share of sampled voters who favour a ban, the share of manufactured batches that fail. It is the reading Part B ran on coins and dice and Part C ran on sample after sample, and it is the right tool whenever the thing you are asking about is a repeatable machine. The porter's reading is different, because tonight's flood happens once. There will be no long run of tonights to take a share of. What he carries instead is a degree of belief — a number for how much one claim about one night deserves to be believed, given everything he has seen — and that number is allowed to move every time the world shows him something new.",
      "You have already reasoned this way once in this course, though nobody called it that. sb-04's disease test: before the test, one person in a hundred had the condition — a belief about this one patient's world, held before the evidence. The test's catch rate and leak rate said how expected the beep was under each of the two worlds. And the arithmetic handed back a new number: fifty-fifty. Belief before, evidence weighed, belief after — three ingredients and one rule for combining them. Part D, oddly, refused all three, on purpose: its machinery was built to ignore what anyone believed beforehand, so that the verdict would owe nothing to hunches, and to report only how surprising the data would be under one boring change-nothing world. That refusal is exactly what made sd-11's verdict trustworthy at its pre-set bar. It is also why a p-value can never tell you what you should now believe — it was never asked.",
      "The word for belief-before-the-data arrives in the terminology below, but the fairness question belongs here, in plain words, because it is the one everybody raises. Some beliefs-before are nobody's business to argue with: yesterday's data. Last quarter the support desk resolved 12 of 18 tickets — a measurement, not an opinion, and today's analysis is entitled to start from it. Long-run rates, physical constraints (a conversion rate cannot be negative), a base rate of failed ideas from project history — all of it is data somebody already paid for. The contested kind is different: hunches, rival schools, expert disagreements, values. The honest practice is the same in both cases and costs one sentence: state the starting belief out loud, so anyone who starts elsewhere can swap theirs in and see what your evidence does to it. And underneath sits a quiet guarantee: given enough data, two reasonable people who start apart end up close together. A stubborn start needs more evidence, not less — which is precisely the protection you want when someone claims a free-energy device in the supply closet.",
      "So what does a Bayesian actually do differently? Not new arithmetic — sb-04's rule is the engine. What changes is the contract. Part D's courtroom asks: 'if the change did nothing, how often would data this dramatic appear?' — and answers with a verdict at a bar that was set before the data, to protect the courtroom's false-alarm budget across its whole career. The Bayesian asks: 'having seen this data, and carrying everything I knew before it, how much should I now believe the change helps?' — and answers with a dial position. sd-11's redesign week ended in HOLD: real lift, real cost, a human decides. The Bayesian reading of that same week keeps both numbers but reweights them as belief — how likely is the new page actually better, and by how much — questions Part D's contract forbids its own machinery from answering, and questions a decision-hungry team asks every single week anyway. This final part builds that second machine, then puts both in one room; the deepest honest position is not that one school is right, but that they answer different questions, and maturity is knowing which one you were just asked.",
    ],

    terminology: [
      {
        term: "Degree of belief",
        symbol: "P(H)",
        plain: "probability read as how much a claim deserves to be believed — a dial from 0 (no) to 1 (yes), moved by evidence.",
        formal: "The reading of probability as a measure of reasonable confidence in a proposition given available knowledge; the natural reading for one-off questions (this flood, this patient, this redesign), in contrast with the long-run frequency reading (shares over repeats) that powers repeatable machines.",
      },
      {
        term: "Prior",
        symbol: "P(H)",
        plain: "what you believed before this data — the starting position the new evidence will move. sb-04 called it the base rate.",
        formal: "The probability distribution over hypotheses before the current data is considered; sourced from yesterday's data, long-run rates, or stated judgement — and always stated out loud so a reader who starts elsewhere can substitute their own.",
      },
      {
        term: "Likelihood",
        symbol: "P(D|H)",
        plain: "what the data says under each possible world: how expected your actual results would be if that world were the true one.",
        formal: "The probability of the observed data D viewed as a function of the hypothesis H, written P(D|H); the evidence column — it ranks candidate worlds by how well they explain what you actually saw.",
      },
      {
        term: "Posterior",
        symbol: "P(H|D)",
        plain: "the updated belief: what you are left holding after the evidence has been weighed. sb-04's fifty-fifty was one.",
        formal: "The probability of the hypothesis once the data is known: P(H|D) ∝ P(D|H) × P(H), normalized so the weights over all hypotheses sum to 1 — the output of Bayes' rule.",
      },
      {
        term: "Odds",
        symbol: "O(H)",
        plain: "belief written as a for-and-against ratio: '1:9' means one vote for, nine against — a 10% dial.",
        formal: "O(H) = P(H) ÷ P(Hᶜ), belief in ratio form; updating multiplies the for-side by the evidence, which makes odds the belief engine's native units (converting back: probability = for ÷ (for + against)).",
      },
      {
        term: "Bayesian inference",
        plain: "the practice of stating a prior, weighing the likelihood, and reporting the posterior — belief updated by rule rather than replaced by verdict.",
        formal: "Inference that reads probability as degree of belief and updates it with Bayes' rule; contrasted with the frequentist school (Parts C–D's machinery), which prices the long-run error rates of procedures and bars prior belief from the verdict.",
      },
    ],

    visuals: [
      {
        kind: "figure",
        spec: {
          svg: venn(
            [
              { label: "What you believed (prior)", x: 205, y: 160, r: 96, color: "#7c3aed" },
              { label: "What the data fits (likelihood)", x: 355, y: 160, r: 96, color: "#0ea5e9" },
            ],
            "Lens = worlds that survive both",
          ),
          caption:
            "Two filters, one survivor set. A candidate world ends up in the posterior in proportion to BOTH how believable it was yesterday and how well it explains today's data — that overlap is the entire content of posterior ∝ likelihood × prior. With a flat, know-nothing prior the left circle swallows the whole square and the data picks alone; with a strong prior the left circle is small, and a world outside it survives no amount of flattering data. The evidence never replaces belief; it reweighs it.",
          alt: "Two overlapping circles: what you believed (the prior) in violet and what the data fits (the likelihood) in blue; their lens is labelled as the worlds that survive both, which renormalized become the posterior.",
        },
      },
      {
        kind: "graph",
        spec: {
          xMin: 0,
          xMax: 1,
          yMin: 0,
          yMax: 1.1,
          curves: [
            {
              expr: "x**12 * (1-x)**6 / ((2/3)**12 * (1/3)**6)",
              label: "prior: last week's 12 of 18",
              color: "#7c3aed",
            },
            {
              expr: "x**12 * (1-x)**8 / (0.6**12 * 0.4**8)",
              label: "likelihood: this week's 12 of 20",
              color: "#0ea5e9",
            },
            {
              expr: "x**24 * (1-x)**14 / ((24/38)**24 * (14/38)**14)",
              label: "posterior: prior × likelihood",
              color: "#059669",
            },
          ],
          vLines: [{ x: 0.625, label: "posterior balance 0.625", dashed: true }],
          caption:
            "One support desk, one week, three curves. Every possible resolution rate for the desk is scored three ways: violet is what last week's 12-of-18 left you believing (a hump peaking near 0.67); blue is what this week's pilot — 12 of 20 tickets resolved — says on its own (peaking at 0.60); green is the product of the two, normalized: the posterior. Its balance point, 0.625, sits between the prior's 0.65 and the data's 0.60, almost dead-centre because last week's 18 tickets and this week's 20 carry nearly equal weight — and the green hill stands narrower than either source: two modest piles of evidence pool into one sharper one. Each curve is scaled to its own peak so shapes and widths compare fairly; se-02 builds this whole picture from a table of arithmetic, no calculus anywhere.",
        },
      },
    ],

    derivation: {
      title: "The belief engine: posterior odds = prior odds × evidence weight",
      intro:
        "sb-04 derived Bayes' rule in full; today only its shape matters. Two hypotheses — the change helps (H₁) versus it changes nothing (H₀) — and one dataset D. Write the rule for each hypothesis, divide, and the engine falls out in two lines; the rest of the derivation spends it on numbers and audits them.",
      steps: [
        {
          do: "Write sb-04's rule once for each hypothesis.",
          math: "P(H₁|D) = P(D|H₁)·P(H₁) ÷ P(D)   and   P(H₀|D) = P(D|H₀)·P(H₀) ÷ P(D)",
          why: "Same rule, two rooms: each hypothesis gets its own updated belief, and both share the same denominator.",
        },
        {
          do: "Divide the first line by the second.",
          math: "P(H₁|D) ÷ P(H₀|D) = [P(D|H₁) ÷ P(D|H₀)] × [P(H₁) ÷ P(H₀)]",
          why: "The two P(D) terms are the same number — the data's total probability — so they cancel. Dividing an equality by a positive quantity is legal, and the shared denominator was never going to tilt the contest anyway.",
        },
        {
          do: "Name the three parts — this one line is the whole lesson.",
          math: "posterior odds = prior odds × evidence weight",
          why: "Odds are belief in for:against form; the evidence's weight is the ratio of how expected the data is under each hypothesis, so anything the two worlds share equally cancels and cannot move belief. (se-05 gives this ratio its formal name — the likelihood ratio.)",
        },
        {
          do: "Run the numbers: a headline change the roadmap review rates at 1-in-10; the pilot's data is 10× more expected if the headline helps than if it does nothing.",
          math: "posterior odds = (1/9) × 10 = 10/9",
          why: "The prior enters as a ratio, the evidence as a multiplier — one line of arithmetic, no rooms of 10,000 required.",
        },
        {
          do: "Read the dial: convert odds back to a probability.",
          math: "P(helping | data) = 10 ÷ (10 + 9) = 0.526",
        },
        {
          do: "Audit against sb-04's full formula, probabilities in.",
          math: "P(H₁|D) = (10 × 0.10) ÷ (10 × 0.10 + 1 × 0.90) = 1.0 ÷ 1.9 = 0.526 ✓",
          why: "The odds engine and the base-rate formula are the same arithmetic in different units — the audit would catch any slip, and it catches none.",
        },
      ],
      result:
        "posterior odds = prior odds × evidence weight. A 1-in-10 hunch, shown data 10× more expected under 'it helps', ends at odds 10:9 — belief just past the halfway line, a dial reading 0.526. The evidence multiplies what you believed; it never replaces it.",
    },

    examples: [
      {
        title: "Example 1 — The headline pilot, dial version",
        problem:
          "The roadmap review's honest base rate: about 1 in 10 proposed headline changes actually moves conversion, so before seeing anything the team writes prior odds 1:9. The pilot runs, and its data — a small but tidy lift in the right direction — is 10 times more expected if this headline helps than if it does nothing. (a) Where does the dial land? (b) Audit with sb-04's full formula. (c) Write the honest sentence — and name the sentence Part D's machine would print instead.",
        steps: [
          { do: "Start from the stated belief before the data.", math: "prior odds 1:9   (P helps = 0.10)" },
          { do: "Fold the evidence in: multiply the for-side by its weight.", math: "posterior odds = (1/9) × 10 = 10/9" },
          { do: "Convert to the dial's reading.", math: "P(helping | data) = 10/19 = 0.526" },
          { do: "Audit with the full formula — the two routes must agree.", math: "(10 × 0.10) ÷ (10 × 0.10 + 1 × 0.90) = 1.0/1.9 = 0.526 ✓" },
          { do: "Say what each machine reports.", math: "dial: 'P(helping | data) = 0.526' · courtroom: a p-value — surprise under the change-nothing world" },
        ],
        answer:
          "The dial lands at 0.526 — belief just past a coin flip, far from a coronation. The two readouts in the last step describe the same pilot, and neither is wrong: the p-value prices how surprising the data would be under one boring world (Part D's contract, with its own pre-set threshold for action), while the posterior states where belief stands after weighing prior and evidence (this part's contract). A team that quotes only one of them has told half the story — sd-11's verdict block and this dial belong in the same report.",
        check: {
          code: "prior_for, prior_against, weight = 1, 9, 10\nprint(f\"prior odds {prior_for}:{prior_against}  (P helps = {prior_for/(prior_for+prior_against):.2f})\")\nprint(f\"pilot data: {weight}x more expected if the headline helps than if it does nothing\")\npost_for = prior_for * weight\nprint(f\"posterior odds {post_for}:{prior_against}  ->  P(helping) = {post_for/(post_for+prior_against):.3f}\")\np_h = 0.1\nnum, den = 10 * p_h, 10 * p_h + 1 * (1 - p_h)\nprint(f\"Bayes audit: 10 x 0.1 / (10 x 0.1 + 1 x 0.9) = {num:.1f}/{den:.1f} = {num/den:.3f}\")",
          output: "prior odds 1:9  (P helps = 0.10)\npilot data: 10x more expected if the headline helps than if it does nothing\nposterior odds 10:9  ->  P(helping) = 0.526\nBayes audit: 10 x 0.1 / (10 x 0.1 + 1 x 0.9) = 1.0/1.9 = 0.526",
          note: "Both routes give 0.526 to three decimals — the odds engine and sb-04's formula are one machine in two sets of units.",
        },
      },
      {
        title: "Example 2 — One weight, three starting points",
        problem:
          "Three teams read the same pilot, whose data carries evidence weight 10. Team A heard 'the redesign doubles conversion' and starts at prior odds 1:99 — extraordinary claim. Team B knows most ideas do nothing and starts at 1:9, the roadmap base rate. Team C faces a genuinely open question with no history either way and starts at 1:1. Where does each team's dial land, and what belongs in the honest report?",
        steps: [
          { do: "Team A: extraordinary claim, heavy scepticism.", math: "(1/99) × 10 = 10/99 → P = 10/109 = 0.092" },
          { do: "Team B: the ordinary base rate.", math: "(1/9) × 10 = 10/9 → P = 10/19 = 0.526" },
          { do: "Team C: no history, even split.", math: "(1/1) × 10 = 10/1 → P = 10/11 = 0.909" },
          { do: "Line the three landings up — one identical pilot behind them.", math: "0.092 · 0.526 · 0.909 — same evidence, three dials" },
        ],
        answer:
          "The same weight-10 evidence leaves the extraordinary claim at 9%, the ordinary idea at a coin flip, and the open question at 91%. The evidence is a multiplier, not a verdict: where you start is half the arithmetic. The honest report therefore carries its prior — one sentence, stated out loud — and ideally shows the dial under two starting points; a reader who starts elsewhere can then run your evidence through their own start, which is exactly what a stated prior invites.",
        check: {
          code: "WEIGHT = 10\nfor name, f, a in [\n    (\"extraordinary: 'doubles conversion'\", 1, 99),\n    (\"ordinary: most ideas do nothing\", 1, 9),\n    (\"genuinely open: could go either way\", 1, 1),\n]:\n    pf = f * WEIGHT\n    print(f\"{name:36s} {f}:{a} -> {pf}:{a}   P = {pf/(pf+a):.3f}\")",
          output: "extraordinary: 'doubles conversion'  1:99 -> 10:99   P = 0.092\nordinary: most ideas do nothing      1:9 -> 10:9   P = 0.526\ngenuinely open: could go either way  1:1 -> 10:1   P = 0.909",
          note: "One weight, three dials — the starting point is not a technicality; it is half the answer, which is why it gets stated.",
        },
      },
    ],

    programming: {
      intro:
        "The belief engine as a running program: belief in for:against form, a weight per piece of evidence, the dial printed as a probability. Three scenarios from this lesson, then the question every stakeholder eventually asks — how much evidence would it take? — answered by running the engine backwards.",
      code: "def update_odds(for_side, against_side, weight):\n    return for_side * weight, against_side\n\ndef as_probability(odds):\n    f, a = odds\n    return f / (f + a)\n\ncases = [\n    (\"headline change, 1-in-10 prior\", 1, 9, 10),\n    (\"same pilot, run twice (10 x 10)\", 1, 9, 100),\n    (\"free-energy claim, 1-in-100 prior\", 1, 99, 10),\n]\nfor name, f, a, w in cases:\n    pf, pa = update_odds(f, a, w)\n    print(f\"{name:33s} {f}:{a} x{w:>3d} -> {pf}:{pa}  P = {as_probability((pf, pa)):.3f}\")\nneeded = 19 * 9\nprint(f\"to push 1:9 up to 95% belief (19:1) needs evidence weight {needed:.0f}\")",
      output: "headline change, 1-in-10 prior    1:9 x 10 -> 10:9  P = 0.526\nsame pilot, run twice (10 x 10)   1:9 x100 -> 100:9  P = 0.917\nfree-energy claim, 1-in-100 prior 1:99 x 10 -> 10:99  P = 0.092\nto push 1:9 up to 95% belief (19:1) needs evidence weight 171",
      explanation: [
        "The program is the derivation as a function: belief in for:against form, evidence multiplying the for-side — 1:9 × 10 lands at 10:9, exactly the lesson's headline number, and the dial prints as a probability.",
        "Evidence compounds: two independent weight-10 observations multiply to weight 100 (sb-04's repeat-positive exercise did this by hand), which is why the dial only tightens toward 0 or 1 as honest data keeps arriving. se-02 mechanizes this compounding into a running table.",
        "The 171 line prices stubbornness: to move a 1-in-10 hunch to 95% belief, the data must be 171 times more expected under 'it helps' than under 'it does nothing'. Extraordinary claims face extraordinary evidence requirements — not as a slogan, as arithmetic.",
      ],
    },

    practiceConnection: {
      title: "Who actually asks the belief question",
      body: [
        "A/B testing platforms with Bayesian modes exist because product teams ask the dial's question: not 'how surprising is this under the do-nothing world' but 'what is the chance the new version wins'. VWO's SmartStats reports exactly that reading — a chance to win, plus the expected loss of each choice — and se-04 rebuilds the arithmetic behind such readouts. Probabilistic forecasting is the same reading at national scale: a meteorologist's '70% chance of rain tomorrow' is a stated degree of belief about one unrepeatable day, scored over a career of such statements, and election-night models update a belief about one specific outcome live as returns arrive — the dial moving on television.",
        "Medicine runs both contracts in the same building: a screening programme's thresholds are set by long-run error rates across a population (Part D's thinking — false-alarm budgets), while a clinician weighing one patient's story mixes what they believed before the test with what the test says — sb-04's arithmetic at the bedside. Spam filters, fraud triage, diagnostic support systems: wherever a stream of one-off cases meets a decision, the dial is the operative number. The craft this part teaches is not 'be Bayesian' — it is knowing which question the number in front of you answers.",
      ],
      usedBy: [
        "probabilistic weather and election forecasting",
        "Bayesian modes of A/B testing platforms (VWO SmartStats)",
        "clinical diagnostic reasoning alongside screening policy",
        "spam filtering and fraud triage queues",
        "machine-learning classification with class priors",
      ],
    },

    exercises: [
      {
        id: "se-01-e1",
        tier: "beginner",
        title: "The courier's claim",
        prompt:
          "A courier tells the ops team their late-delivery rate has improved. The team's honest belief before checking anything: prior odds 1:4 that the improvement is real, because they have heard many such claims and most were noise. The week's logs turn out to be 6 times more expected if the improvement is real than if nothing changed. (a) Compute the posterior odds and the dial's reading. (b) In one sentence, say what the prior represented — whose belief, held when?",
        hint: "The prior is the belief held before the new data: multiply the for-side by 6, then convert odds to a probability.",
        solution: {
          approach: "Run the odds engine once and convert to a probability — then say in plain words whose belief the starting point was, and when it was held.",
          steps: [
            { do: "State the starting point.", math: "prior odds 1:4   (P real = 0.20)" },
            { do: "Fold in the logs' evidence weight.", math: "posterior odds = (1/4) × 6 = 6/4 = 3:2" },
            { do: "Read the dial.", math: "P(real | logs) = 3/5 = 0.60" },
          ],
          answer:
            "Posterior odds 3:2 — a 60% chance the improvement is real. The prior was the ops team's belief, held before this week's logs existed: their accumulated sense that 1 in 5 such claims pans out. The logs moved 20% to 60% — evidence reweighing belief, never replacing it.",
        },
      },
      {
        id: "se-01-e2",
        tier: "intermediate",
        title: "The reverse question: what would it take?",
        prompt:
          "A stakeholder starts at prior odds 1:24 (a 4% dial) that a proposed loyalty tier will lift retention — they have watched two dozen initiatives fail. (a) What evidence weight would move them to even odds (50%)? (b) To 95% belief? (c) The team's pilot delivers weight 8. Where does the stakeholder land, and with what single sentence should the readout open?",
        hint: "Run the engine backwards: the needed weight is the target posterior odds divided by the prior odds.",
        solution: {
          approach: "Solve the engine backwards for the weight — weight = target odds ÷ prior odds — then run the actual pilot through and report the dial against the stated starting point.",
          steps: [
            { do: "Even odds means posterior 1:1, so the weight must cancel the 24-fold deficit.", math: "weight = 1 ÷ (1/24) = 24" },
            { do: "95% belief is odds 19:1.", math: "weight = 19 × 24 = 456" },
            { do: "The actual pilot: fold weight 8 into the prior.", math: "(1/24) × 8 = 8/24 = 1:3 → P = 0.25" },
          ],
          answer:
            "Even odds need weight 24; 95% belief needs weight 456 — the stakeholder's history prices every future claim they hear. The actual pilot (weight 8) lifts belief from 4% to 25%: real movement, short of a coin flip. The readout should open with the prior — 'starting from your 1-in-24, this pilot moves the dial to 25%; here is the arithmetic, and if your starting point differs, swap it in' — which is the stated-prior habit in one sentence.",
        },
      },
      {
        id: "se-01-e3",
        tier: "advanced",
        title: "Compute the weight yourself: the 3 a.m. alert",
        prompt:
          "A monitoring alert fires after tonight's server config change. Historically, when a real outage is brewing, this alert fires 60% of the time; when all is healthy, it fires 12% of the time. The team's prior odds that tonight's change will cause trouble: 1:9 (most changes are clean). (a) Compute the evidence weight the alert carries. (b) The posterior odds and the dial. (c) Audit with sb-04's full formula. (d) In one sentence: does this alert justify waking an engineer at 3 a.m.?",
        hint: "The weight is the ratio of the two likelihoods — how expected the alert is under trouble over how expected it is under health.",
        solution: {
          approach: "Compute the likelihood ratio from the two stated rates, run it through the odds engine, and audit with the probability-form formula — the same two routes as the lesson's derivation.",
          steps: [
            { do: "The evidence weight: how expected the alert is under each world.", math: "weight = 0.60 ÷ 0.12 = 5" },
            { do: "Fold into the prior odds.", math: "posterior odds = (1/9) × 5 = 5:9" },
            { do: "Read the dial.", math: "P(trouble | alert) = 5/14 = 0.357" },
            { do: "Audit with sb-04's formula, probabilities in.", math: "(0.60 × 0.10) ÷ (0.60 × 0.10 + 0.12 × 0.90) = 0.06/0.168 = 0.357 ✓" },
          ],
          answer:
            "Weight 5, posterior odds 5:9, dial 35.7% — audited exactly by the full formula. An alert at 36% trouble deserves a look, not a page-out: nearly two-thirds of such wake-ups would be for healthy systems. That is sb-04's base-rate trap restated in odds form — the alert was never broken, the arithmetic was just never run on the belief that matters, which is the one held at 3 a.m.",
          check: {
            code: "w = 0.60 / 0.12\nprior_for, prior_against = 1, 9\npost_for = prior_for * w\nprint(f\"evidence weight {w:.1f} -> posterior odds {post_for:.0f}:{prior_against} -> P = {post_for/(post_for+prior_against):.3f}\")\nnum = 0.60 * 0.10\nden = 0.60 * 0.10 + 0.12 * 0.90\nprint(f\"Bayes audit: 0.06/{den:.3f} = {num/den:.3f}\")",
            output: "evidence weight 5.0 -> posterior odds 5:9 -> P = 0.357\nBayes audit: 0.06/0.168 = 0.357",
          },
        },
      },
    ],

    quiz: [
      {
        id: "se-01-q1",
        prompt: "In the engine 'posterior odds = prior odds × evidence weight', what does the prior odds represent?",
        options: [
          "The data you just collected in the pilot",
          "The belief you held before the new data arrived — the starting position the evidence will move",
          "The probability that the hypothesis is false",
          "The final answer, before checking it against the data",
        ],
        correctIndex: 1,
        explanation:
          "The prior is belief-before-the-data: yesterday's measurements, the base rate of similar claims, the starting point you state out loud. The evidence then multiplies it — sb-04's base rate under its proper name, and the number the course diagnostic for this lesson tests.",
      },
      {
        id: "se-01-q2",
        prompt: "Part D printed p = 0.022 for the checkout redesign. Which sentence is that number licensed to say?",
        options: [
          "There is a 97.8% chance the new page is better",
          "If the change did nothing, data this extreme would occur about 2.2% of the time — surprise under the boring world, not belief in the new one",
          "The new page lifts conversion by 2.2%",
          "A repeat of the test would find significance 97.8% of the time",
        ],
        correctIndex: 1,
        explanation:
          "A p-value prices surprise under the change-nothing world over imagined repeats; it says nothing about how likely the change is to help. The belief question needs a prior and a likelihood — this part's machinery — and it was exactly the question the redesign team cared about.",
      },
      {
        id: "se-01-q3",
        prompt:
          "A vendor claims their routing fix will halve delivery times. You hold prior odds 1:99 — it has been claimed before. Their pilot data carries evidence weight 10. Your dial lands closest to:",
        options: [
          "9% — the extraordinary prior still holds most of the dial",
          "50% — weight-10 evidence overwhelms any starting point",
          "10% — multiply the 1% prior by the weight of 10",
          "91% — the evidence resets belief to 10:1 in favour",
        ],
        correctIndex: 0,
        explanation:
          "Posterior odds = (1/99) × 10 = 10:99, a dial reading of 10/109 ≈ 9%. Option C is the multiply-the-probability slip, option D ignores the prior entirely — the base-rate trap in reverse — and option B is wishful. Stubborn starts are the point: extraordinary claims are priced in evidence, not waved through.",
      },
    ],

    misconceptions: [
      {
        myth: "A p-value tells you the probability the hypothesis is true.",
        why: "'95% confident' and '97.6% sure the effect is real' appear in meeting after meeting, so the number feels like belief.",
        reality:
          "A p-value prices surprise under a change-nothing world over imagined repeats. Belief after the data needs a prior and a likelihood — Part D's contract deliberately forbids its own machinery from answering the belief question, to keep its verdicts clean of hunches.",
      },
      {
        myth: "Priors are personal opinions, so Bayesian results are arbitrary.",
        why: "A result that depends on a stated starting point feels less objective than a verdict that ignores starting points.",
        reality:
          "Yesterday's data, long-run rates and measured base rates are priors nobody argues with; contested priors are handled by stating them out loud and showing the posterior under more than one. Where reasonable priors converge, the data spoke; where they do not, the disagreement was never about the data.",
      },
      {
        myth: "Strong evidence should convince everyone equally.",
        why: "The evidence feels like the whole message, so two people reading the same pilot 'should' land together.",
        reality:
          "Evidence is a multiplier on a starting point. Weight-10 evidence moves a 1-in-10 hunch to a coin flip (0.526) and a 1-in-100 claim only to 9% — one fact, honestly different dials, because the starts were different.",
      },
      {
        myth: "Bayesians abandon rules and go with feelings.",
        why: "The word 'belief' sounds soft next to 'significance'.",
        reality:
          "Bayes' rule is exact arithmetic — the same engine sb-04 ran on the disease test — and the Bayesian discipline is arguably stricter: state the prior before the data, show the likelihood, report the posterior, run the sensitivity. The soft option is hiding the starting point; naming it is the hard part.",
      },
    ],

    takeaways: [
      "Probability has two honest readings — the long-run share (Parts B–D's machine) and the degree of belief (the dial) — and they answer different questions.",
      "Prior = belief before the data; likelihood = what the data says under each world; posterior = the updated belief: posterior ∝ likelihood × prior.",
      "In odds form the engine is one line: posterior odds = prior odds × evidence weight — 1:9 × 10 = 10:9, a dial at 0.526.",
      "State the prior out loud: yesterday's data makes it uncontroversial, contested priors are where the interesting conversation lives, and sensitivity is one extra run.",
      "A stubborn prior is a feature: extraordinary claims are priced in evidence — weight 171 for a 1:9 start to reach 95% — not waved through.",
    ],
  },

  // =========================================================================
  // se-02 — BAYES' RULE AS BELIEF UPDATING
  // =========================================================================
  {
    slug: "se-02",
    title: "Bayes' Rule as Belief Updating",
    minutes: 35,
    summary:
      "se-01 built the dial; this lesson makes it run. Data arrives in batches and yesterday's posterior becomes today's prior; a grid of candidate values — each weighted by prior × likelihood and normalized — turns the whole engine into table arithmetic with no calculus. The hill sharpens as batches land (35.5% → 74.6% of belief within five points of the balance), and a stubborn prior is priced in weeks of evidence: a feature, not a flaw.",
    objectives: [
      "Update belief sequentially: carry yesterday's posterior into today's prior slot, and explain why batching the same data cannot change the destination",
      "Run grid approximation end to end — candidates, prior weights, per-candidate likelihoods, multiply, normalize — with every cell of the 3-heads coin table computed by hand",
      "Watch and measure the posterior sharpening as n grows: the share of belief within a fixed band of the balance point, from the prior to n = 100",
      "Price an informative prior in evidence: say when the prior dominates young data, when accumulated batches out-vote it, and why that protection serves extraordinary claims",
      "Run a sensitivity analysis on a streaming update: two stated starting maps, one data stream, an honest readout of both",
    ],
    prerequisites: ["se-01"],

    analogy: {
      scene:
        "Four in the afternoon, and the mountain rescue post fills with the smell of wet wool and instant coffee: a hillwalker overdue in the Cairngorms, last heard from on the ski road at nine. The coordinator pins the map to the wall and shades it before a single boot goes out — the planned route over the saddle, both escape valleys, the bothy two miles east where overdue walkers usually turn up — and gives every square a weight, out of a hundred, for where the missing man plausibly is. Then the night starts delivering. A driver reports a figure crossing the road by the sheepfold: the sheepfold squares' weights go up. The first team sweeps the eastern valley and finds nothing: that valley's squares shrink to almost nothing — almost. A bootprint in the bog below the saddle: the saddle's weights surge. By two in the morning nobody has found the walker, but the map is a different map, its weight pooled dark over two squares, and when the morning shift arrives at six, the map on the wall — and nothing else — is what they inherit.",
      bridge:
        "The rescue post is this lesson in one wall. The map is the belief and the night is the data: every batch of news multiplied the square-weights and rescaled them, nothing was crossed out by hand, and the morning shift's starting map is the night's final map — yesterday's posterior is today's prior, the sentence this lesson mechanizes. Best of all, the wall needs no calculus: a grid of candidates, a column of weights, honest multiplication. se-01's dial becomes a running table, and by the end of the lesson the table is a Python program.",
    },

    intuition: [
      "Evidence almost never arrives as one complete dossier; it drips. A week of support tickets lands a batch at a time; a night on the mountain delivers a call, then a swept valley, then a bootprint. The naive instinct is to sit on everything and do one grand calculation at the end, as if partial maps were somehow dishonest. But the command post works the other way, and its reason is worth stealing: after every batch, the current map already summarizes everything the night has said so far, completely and faithfully. The next clue does not need the whole radio log; it needs the map on the wall. Redraw after every batch, or save it all and redraw once at dawn — two coordinators who did it each way hand the morning shift the same map, because each clue's contribution is a multiplication, and multiplication does not care how you group it. That is a genuine freedom: update whenever you like, as often as you like; the evidence fixes the destination, and the batching is yours to choose.",
      "The second freedom is that the wall needs no calculus. Say the desk's question is 'what share of tickets does this team resolve', and you are willing to consider a handful of candidate answers — 60%? 65%? 70%? — one row per candidate in a table. Two columns matter: how much you believe each row now (shares that sum to one), and how expected this week's batch of resolved-and-unresolved tickets would be if that row were the truth. Multiply down the rows, then rescale so the column sums back to one. That is the entire engine: multiply, rescale. Want a finer map? More rows — ten, a hundred, a thousand — the same two operations, just longer. And look at what the table refuses to do: no row is ever crossed out by hand. A batch that would be wildly surprising at some candidate crushes its weight toward zero but leaves a sliver, because surprising is not the same as impossible — and the sliver is where the comeback lives when later evidence turns.",
      "Run that table on a streaming week and a shape emerges: the hill narrows. Start from a modest pile of history and nearly every candidate stays plausible — a fat ridge, with about a third of your belief inside five points of the middle. Five tickets arrive: the ridge firms. Twenty: it thins. A hundred: three-quarters of your belief crowds into those same five points, and the map has become a spike with shoulders. Nothing dramatic happened at any single step — each batch was a small, boring multiplication — and that is the point: certainty is not a verdict that arrives; it is an accumulation that compounds. The same slow squeeze that sb-09 showed for coin-flip averages happens to belief, and the speed is priced: every batch spends its evidence, and none of it expires.",
      "And if the map started heavy with history — two hundred emails of it? One odd week should not redraw it, and will not: the history's weight out-votes the week until the weeks add up. That stubbornness cuts both ways, and both ways are features. Against a blip — a burst, a holiday, one weird Monday — it holds the line, which is what you want, because blips are common and regime changes are rare. Against a real change it charges a price: the new evidence must out-earn the old, batch by batch, and — the quiet miracle — the price is a number you can compute in advance, not a matter of taste or rank. This is the arithmetic behind the demand for extraordinary evidence: an extraordinary claim is one that contradicts a heavy map, and the map moves exactly when the receipts exceed the pile they contradict. State the starting map out loud, show the redraw under a second one, and anyone who starts elsewhere can run your week through their own map — which is the whole ceremony of honest updating.",
    ],

    terminology: [
      {
        term: "Sequential updating",
        symbol: "P(θ | D₁…Dₖ)",
        plain: "belief redrawn batch by batch: the ending map of one batch is the starting map of the next, and slicing the data differently cannot change where you end up.",
        formal:
          "Updating one batch at a time: P(θ | D₁…Dₖ) ∝ P(Dₖ | θ) × P(θ | D₁…Dₖ₋₁). Each batch's likelihood multiplies in turn, so the final posterior depends only on the starting prior and the total counts — never on how the data was batched.",
      },
      {
        term: "Grid approximation",
        plain: "keep belief as a table of candidate values with weights: multiply each weight by how expected the new data is at that candidate, rescale, done — no calculus anywhere.",
        formal:
          "A discrete posterior over a finite grid of candidate parameter values θ₁…θₘ: prior weights wᵢ become wᵢ × P(D | θᵢ) after the data, normalized to sum to 1. Refining the grid converges to the continuous posterior; the recipe never changes.",
      },
      {
        term: "Normalizing total",
        symbol: "P(D)",
        plain: "the sum of the whole multiplied column — divide every entry by it and the map's weights sum to one again.",
        formal:
          "On a grid, P(D) = Σᵢ P(D | θᵢ) × P(θᵢ): the data's overall probability across the candidates, computed by addition — sb-04's denominator made visible. In this lesson's coin table it is the 0.200 that turns products into posterior weights.",
      },
      {
        term: "Informative prior",
        plain: "a starting map that carries real history — concentrated, unwilling to move for one odd batch, out-voted only by accumulated evidence.",
        formal:
          "A prior concentrated by earlier data (the junk desk's 180 of 200). Its pull on the posterior is proportional to its effective size, so data erodes it at a computable rate — weeks, in this lesson's example, not forever.",
      },
      {
        term: "Sensitivity analysis",
        plain: "run the same evidence through a second stated starting map; if sensible starts land together the data spoke, and if they do not, the argument was never about the data.",
        formal:
          "Recomputing the posterior under alternative priors to expose how much of the conclusion the data, rather than the starting point, is carrying — se-01's stated-prior habit, mechanized into a second run of the same engine.",
      },
    ],

    visuals: [
      {
        kind: "graph",
        spec: {
          xMin: 0,
          xMax: 1,
          yMin: 0,
          yMax: 1.1,
          curves: [
            {
              expr: "x**12 * (1-x)**6 / ((2/3)**12 * (1/3)**6)",
              label: "n = 0: last week (12 of 18)",
              color: "#7c3aed",
            },
            {
              expr: "x**16 * (1-x)**7 / ((16/23)**16 * (7/23)**7)",
              label: "n = 5: 4 of 5",
              color: "#0ea5e9",
            },
            {
              expr: "x**24 * (1-x)**14 / ((24/38)**24 * (14/38)**14)",
              label: "n = 20: 12 of 20",
              color: "#059669",
            },
            {
              expr: "x**75 * (1-x)**43 / ((75/118)**75 * (43/118)**43)",
              label: "n = 100: 63 of 100",
              color: "#b45309",
            },
          ],
          vLines: [{ x: 0.633, label: "final balance 0.633", dashed: true }],
          caption:
            "Four stills from one streaming week — se-01's support desk, its pilot continued to 100 tickets. Each curve is the belief hill over the desk's resolution rate at a moment in the week, scaled to its own peak so widths compare fairly: violet is last week's 12-of-18 hill (the starting map, n = 0); sky arrives after 5 tickets (4 resolved); green after 20 (12 resolved — exactly the posterior se-01's graph froze); amber after 100 (63 resolved). The horizontal squeeze is the lesson: belief within five points of the balance point climbs 35.5% → 40.8% → 48.5% → 74.6% while the balance itself barely moves (0.650 → 0.633). Accumulating data does not drag the middle somewhere new; it strangles the alternatives — and every hill on this chart is one table of multiply-and-rescale, the programming block below printing its numbers.",
        },
      },
    ],

    derivation: {
      title: "Three heads in three flips: the grid table, every cell computed",
      intro:
        "The recipe on one toy dataset small enough to check by hand: a coin of unknown fairness, a coarse grid of four candidate head-rates, and three heads in a row. Six moves turn a know-nothing table into a posterior, and a seventh refines the grid until the shape underneath becomes visible — no calculus, nothing beyond multiplication and division.",
      steps: [
        {
          do: "Set the map: four candidate head-rates, coarse enough to check by hand, with a know-nothing start.",
          math: "candidates p: 0.20 · 0.40 · 0.60 · 0.80   prior weight: 1/4 each",
          why: "An even start spreads belief evenly across the candidates — and any even constant will cancel in the rescaling, as the later steps show. A finer grid changes the picture's resolution, never the recipe.",
        },
        {
          do: "Score the data once per row: three heads in three flips is p × p × p at each candidate — sb-03's multiplication for independent flips.",
          math: "likelihoods p³: 0.20³ = 0.008 · 0.40³ = 0.064 · 0.60³ = 0.216 · 0.80³ = 0.512",
          why: "Each flip multiplies in at every candidate: pᵏ(1−p)ⁿ⁻ᵏ with k = 3 heads in n = 3 flips — the tails exponent is zero, so the (1−p) term is 1 and vanishes.",
        },
        {
          do: "Multiply each row: what you believed × how expected the data is there.",
          math: "products: 0.25×0.008 = 0.0020 · 0.25×0.064 = 0.0160 · 0.25×0.216 = 0.0540 · 0.25×0.512 = 0.1280",
          why: "This is posterior ∝ likelihood × prior, se-01's one-line engine, run one row at a time.",
        },
        {
          do: "Sum the column — the data's overall probability on this grid, sb-04's denominator made visible.",
          math: "0.0020 + 0.0160 + 0.0540 + 0.1280 = 0.2000",
          why: "sb-04 computed P(D) from a formula; the grid computes it by addition. Same quantity, no calculus — and it is the only number the recipe needs that is not already in a cell.",
        },
        {
          do: "Normalize: divide every product by the total, so the column sums to exactly one.",
          math: "posterior: 0.010 · 0.080 · 0.270 · 0.640   (= 1/100, 8/100, 27/100, 64/100)",
          why: "Division by the shared total cannot change WHICH candidate leads — only the scale — which is why the uniform 1/4 never mattered and why se-01 could write the engine with ∝ instead of =.",
        },
        {
          do: "Read the map: the balance point, candidates weighted by belief.",
          math: "0.20×0.010 + 0.40×0.080 + 0.60×0.270 + 0.80×0.640 = 0.708",
        },
        {
          do: "Refine the grid and the same arithmetic traces a curve: the coarse column 1:8:27:64 is p³ in disguise, so add midpoints, then hundreds of points.",
          math: "posterior weight at p ∝ p³ — a ramp rising toward rate 1",
          why: "1:8:27:64 is exactly 0.2³ : 0.4³ : 0.6³ : 0.8³ — the coarse cells were sampling a smooth ramp all along. Grid resolution is a choice of map fineness; the recipe and the shape it uncovers are not. se-03 compresses this ramp into three dashboard numbers.",
        },
      ],
      result:
        "The grid recipe — candidates, prior column, data column, multiply, normalize by the column's total — with every cell above computed by hand: three heads in three flips leave the coarse map at weights 1/100, 8/100, 27/100, 64/100 (balance 0.708) and, refined, a ramp ∝ p³ rising toward rate 1. No calculus anywhere: two columns, one multiplication, one division.",
    },

    examples: [
      {
        title: "Example 1 — One bite or three bites: the same destination",
        problem:
          "Take the derivation's coin and its coarse map, but refuse to swallow the data whole: the three flips arrive one at a time. (a) Redraw the map after each single flip. (b) Compare with the one-bite update. (c) Two analysts — one who updates after every ticket, one who saves a month and updates once — differ in exactly two ways. Name them.",
        steps: [
          {
            do: "Flip 1 (heads): multiply the even column by p and rescale — the uniform 1/4 multiplied every row equally and cancelled in the rescale, exactly as promised: only relative weights ever matter.",
            math: "∝ (0.2, 0.4, 0.6, 0.8) ÷ 2.0 → (0.10, 0.20, 0.30, 0.40)",
          },
          {
            do: "Flip 2 (heads): yesterday's ending column is today's starting column.",
            math: "∝ p² = (0.04, 0.16, 0.36, 0.64) ÷ 1.2 → (0.033, 0.133, 0.300, 0.533)",
          },
          {
            do: "Flip 3 (heads): once more.",
            math: "∝ p³ = (0.008, 0.064, 0.216, 0.512) ÷ 0.8 → (0.010, 0.080, 0.270, 0.640)",
          },
          {
            do: "One bite: the derivation's table — and the pattern sitting in the columns.",
            math: "weights ∝ p¹, then p², then p³ — the exponent is the running head count, and both routes end at (0.010, 0.080, 0.270, 0.640)",
          },
        ],
        answer:
          "One bite or three: (0.010, 0.080, 0.270, 0.640) either way — the columns even show why, since after k flips the weights are exactly proportional to pᵏ, and three single flips raise that exponent just as one triple update does. The two analysts differ in exactly two things, neither of them the answer: WHEN the dial first becomes readable (the daily analyst owns a current map every evening) and what must be stored (the daily analyst needs only the current map plus one batch; the monthly analyst needs every raw batch kept). Same destination, different storage and different timeliness — which is a large part of why production systems stream.",
        check: {
          code: "cands = [0.2, 0.4, 0.6, 0.8]\n\ndef rescale(w):\n    return [x / sum(w) for x in w]\n\nw = [0.25] * 4                                     # the flat start\nfor flip in (1, 2, 3):                             # route A: one flip at a time\n    w = rescale([wt * p for wt, p in zip(w, cands)])\n    print(f\"after flip {flip}: \" + \"  \".join(f\"{x:.3f}\" for x in w))\none_bite = rescale([0.25 * p ** 3 for p in cands])  # route B: all three at once\nprint(\"all at once: \" + \"  \".join(f\"{x:.3f}\" for x in one_bite))",
          output:
            "after flip 1: 0.100  0.200  0.300  0.400\nafter flip 2: 0.033  0.133  0.300  0.533\nafter flip 3: 0.010  0.080  0.270  0.640\nall at once: 0.010  0.080  0.270  0.640",
          note:
            "The three-bite path is visible in the columns — after k flips the weights are ∝ pᵏ — and the one-bite path multiplies p³ in directly: same exponent, same map, byte for byte.",
        },
      },
      {
        title: "Example 2 — The junk desk's stubborn dial",
        problem:
          "The mail desk's marker phrase — 'act now' in a subject line — has a history: of the last 200 emails carrying it, 180 were junk, and the desk's starting map is that history made into a prior (candidate junk-share θ gets weight ∝ θ¹⁸⁰(1−θ)²⁰ — yesterday's data, se-01's uncontroversial kind). Then the marketing team ships a new template that loves the phrase, and real mail floods the marker. Four Mondays bring marker batches of 40 emails each, with junk counts 15, 15, 15 and 8. (a) Where does the dial — the map's balance point, the desk's belief that one marker email is junk — stand after the history and after each Monday? (b) Which Monday finally bends it below 0.70? (c) One marker email arrived at the close of Monday 3, dial in hand: what number does it carry into se-03?",
        steps: [
          {
            do: "The history's map, on the 101-point grid.",
            math: "weights ∝ θ¹⁸⁰(1−θ)²⁰ → dial 0.896",
          },
          {
            do: "Monday 1 folds in 15 junk of 40: every weight multiplies by θ¹⁵(1−θ)²⁵ — and exponents add: the history's 180 and the Monday's 15 pile into one running count, so yesterday's map needed only itself, never the raw log.",
            math: "∝ θ¹⁹⁵(1−θ)⁴⁵ → dial 0.810",
          },
          {
            do: "Monday 2, same regime.",
            math: "∝ θ²¹⁰(1−θ)⁷⁰ → dial 0.748",
          },
          {
            do: "Monday 3: the dial reaches 0.70 — and one marker email has just arrived; its junk-chance is the map's balance point, 0.70, the number se-03 prices against delete, quarantine and deliver.",
            math: "∝ θ²²⁵(1−θ)⁹⁵ → dial 0.702",
          },
          {
            do: "Monday 4 (8 of 40): the bend.",
            math: "∝ θ²³³(1−θ)¹²⁷ → dial 0.646",
          },
          {
            do: "Line the week up — the price of the history, in Mondays.",
            math: "0.896 → 0.810 → 0.748 → 0.702 → 0.646",
          },
        ],
        answer:
          "The dial slides 0.896 → 0.810 → 0.748 → 0.702 → 0.646: two hundred emails of history out-vote three contrary Mondays, and only the fourth bends the map below 0.70. Both directions of that stubbornness are the feature: against a one-week blip the desk holds its line (bursts happen, and the blast could have been a fluke); against a real regime change it charges a price — and pays out, at a rate the engine computes, which the advanced exercise counts in weeks. The email that arrived at Monday 3's close carried a 0.70 dial into se-03's loss table; the check below confirms every reading on the grid.",
        check: {
          code: "grid = [i / 100 for i in range(101)]\nw = [1.0] * 101                                     # know-nothing start; the history is batch #1\nbatches = [(\"the history (180 of 200)\", 180, 20)] + [\n    (f\"Monday {i} ({j} of 40)\", j, 40 - j) for i, j in enumerate((15, 15, 15, 8), 1)]\n\ndef balance(w):\n    return sum(p * wt for p, wt in zip(grid, w)) / sum(w)\n\nfor label, jk, rk in batches:                       # each batch: multiply in, rescale, read\n    w = [wt * p ** jk * (1 - p) ** rk for wt, p in zip(w, grid)]\n    print(f\"after {label:26s} dial {balance(w):.3f}\")",
          output:
            "after the history (180 of 200)   dial 0.896\nafter Monday 1 (15 of 40)        dial 0.810\nafter Monday 2 (15 of 40)        dial 0.748\nafter Monday 3 (15 of 40)        dial 0.702\nafter Monday 4 (8 of 40)         dial 0.646",
          note:
            "The code starts from a know-nothing map and treats the history as the first batch — batching invariance again: the readings match the steps either way. And the running junk and real counts alone (180 → 195 → 210 → 225 → 233) would predict every dial to three decimals; se-04 explains that coincidence and names the family it comes from.",
        },
      },
    ],

    programming: {
      intro:
        "se-01's support desk, the morning after: the pilot kept streaming. The engine is four lines — candidates on a 101-point grid, yesterday's 12-of-18 hill as the starting map, each chunk's likelihood multiplied in, the column rescaled — plus one reporter that prints, after every arrival, the balance point and the share of belief within five points of it: the sharpening, measured.",
      code: "grid = [i / 100 for i in range(101)]            # candidate resolution rates 0.00..1.00\nw = [p ** 12 * (1 - p) ** 6 for p in grid]      # yesterday's posterior (12 of 18) = today's prior\n\ndef dial(label, w):\n    total = sum(w)\n    bal = sum(p * wt for p, wt in zip(grid, w)) / total\n    near = sum(wt for p, wt in zip(grid, w) if abs(p - bal) <= 0.05)\n    print(f\"{label:22s} balance {bal:.3f}   within 0.05: {near / total:.1%}\")\n\ndial(\"n = 0 (prior 12 of 18)\", w)\nseen_n = seen_k = 0\nfor n, k in ((5, 4), (20, 12), (100, 63)):      # the week streams in, chunk by chunk\n    dk, dn = k - seen_k, n - seen_n\n    w = [wt * p ** dk * (1 - p) ** (dn - dk) for wt, p in zip(w, grid)]\n    dial(f\"n = {n} ({k} of {n})\", w)\n    seen_n, seen_k = n, k",
      output:
        "n = 0 (prior 12 of 18) balance 0.650   within 0.05: 35.5%\nn = 5 (4 of 5)         balance 0.680   within 0.05: 40.8%\nn = 20 (12 of 20)      balance 0.625   within 0.05: 48.5%\nn = 100 (63 of 100)    balance 0.633   within 0.05: 74.6%",
      explanation: [
        "The engine is the derivation, looping: yesterday's ending column enters today's prior slot, each chunk multiplies in its own likelihood (4 of 5, then 8 of 15, then 51 of 80 — the very tickets se-01's graph froze at 12 of 20), and the rescale keeps the column a probability. Batching was our choice; the destination 0.633 was not.",
        "The last column is the story: a third of belief within five points of the balance at n = 0, three-quarters by n = 100 — each batch spends its evidence, none of it expires, and the ridge narrows around a balance that barely moved (0.650 → 0.633).",
        "Watch the exponents: the prior column carries 12 and 6, the chunks add 4, then 8, then 51 — running counts. A prior column shaped θᵃ(1−θ)ᵇ times data θᵏ(1−θ)ⁿ⁻ᵏ stays in that same shape, with the exponents adding; se-04 names that shape family and cashes the shortcut this pattern promises.",
        "The 101-point grid costs 101 multiplications per batch — nothing. Tables this size run anywhere Python runs, with no libraries, which is why the pattern survives into production systems that cannot afford fancier machinery.",
      ],
    },

    practiceConnection: {
      title: "The engine that updates nightly",
      body: [
        "Streaming belief is how most operational statistics actually runs, because raw history is expensive and the current map is not. A dashboard that re-crunches a year of tickets every night pays for storage, pipelines and audit surface it does not need; one that carries a posterior forward and folds in the day's batch gets the same answer at a fraction of the cost — this lesson's batching invariance is the licence. Player ratings are the purest public example: an Elo or Glicko rating is a belief summary that updates after every single game, and the updated rating is what the next game starts from. Product bandits go further: Thompson sampling draws from each variant's current posterior and sends the traffic to the lucky draw, so allocation itself is driven by continuously updated belief — sequential updating as a business model.",
        "The grid is the honest skeleton under heavier machinery. When a model has no closed-form update — a custom likelihood, an odd prior, a hierarchical tangle — practitioners compute the posterior numerically anyway, and Stan and PyMC are the industrial-strength versions of exactly this lesson's table: candidates weighted by prior × likelihood, normalized, summarized. The disciplines modelled here are the field's published workflow: state the prior, show the sharpening as data arrives, run the sensitivity under a second start. And because the engine just updates, a watched experiment can be read daily — a freedom Part D's fixed-horizon contract deliberately denies itself; se-04 draws the exact boundary between those two honest contracts.",
      ],
      usedBy: [
        "Elo and Glicko player ratings (one game = one update)",
        "multi-armed bandits and Thompson sampling in traffic allocation",
        "nightly posterior refreshes on ops and support dashboards",
        "numerical posterior engines for models with no closed form (Stan, PyMC)",
        "streaming A/B readouts, updated as sessions arrive",
      ],
    },

    exercises: [
      {
        id: "se-02-e1",
        tier: "beginner",
        title: "The fourth flip is tails",
        prompt:
          "The derivation left a coin map: candidates 0.2, 0.4, 0.6, 0.8 with posterior weights 1/100, 8/100, 27/100, 64/100 after three heads. A fourth flip lands tails. Update the map by hand: (a) write each candidate's likelihood for tails, (b) the new products and their sum, (c) the normalized weights, and (d) the new balance point. (e) In one sentence: what role did the 3-heads column play in this update?",
        hint: "Tails at candidate p has likelihood 1 − p; the 3-heads column is the prior column this time.",
        solution: {
          approach:
            "Run the grid recipe once more with yesterday's posterior sitting in the prior slot: multiply each old weight by the tail-likelihood, sum, rescale — then name the role the old column played.",
          steps: [
            { do: "Tails likelihoods across the grid.", math: "1−p: 0.8 · 0.6 · 0.4 · 0.2" },
            {
              do: "Multiply the 3-heads weights in, candidate by candidate.",
              math: "0.01×0.8 = 0.008 · 0.08×0.6 = 0.048 · 0.27×0.4 = 0.108 · 0.64×0.2 = 0.128",
            },
            { do: "Sum and rescale.", math: "sum 0.292 → weights 0.027 · 0.164 · 0.370 · 0.438" },
            {
              do: "The new balance point.",
              math: "(0.2×0.008 + 0.4×0.048 + 0.6×0.108 + 0.8×0.128) ÷ 0.292 = 0.188/0.292 = 0.644",
            },
          ],
          answer:
            "Weights (0.027, 0.164, 0.370, 0.438), balance 0.644 — one tail drags the balance from 0.708 down to 0.644 and demotes 0.80 from 64% to 44% of belief, without annihilating anyone. The 3-heads column was the prior: yesterday's posterior, used unmodified as today's starting map — that reuse is the entire meaning of sequential updating.",
          check: {
            code: "cands = [0.2, 0.4, 0.6, 0.8]\npost3 = [0.01, 0.08, 0.27, 0.64]                    # the 3-heads map from the derivation\nprod = [wt * (1 - p) for wt, p in zip(post3, cands)]  # a tail: likelihood 1 - p\npost4 = [x / sum(prod) for x in prod]\nprint(\"products: \" + \"  \".join(f\"{x:.3f}\" for x in prod) + f\"   sum {sum(prod):.3f}\")\nprint(\"new map:   \" + \"  \".join(f\"{x:.3f}\" for x in post4))\nbal = sum(p * wt for p, wt in zip(cands, post4))\nprint(f\"balance point: {bal:.3f}\")",
            output:
              "products: 0.008  0.048  0.108  0.128   sum 0.292\nnew map:   0.027  0.164  0.370  0.438\nbalance point: 0.644",
          },
        },
      },
      {
        id: "se-02-e2",
        tier: "intermediate",
        title: "The fresh desk across town",
        prompt:
          "A second mail desk in another building tracks the same marker phrase but has no history: its map starts even, know-nothing, on the same 101-point grid. The same four Mondays arrive (15, 15, 15 and 8 junk of 40 emails each); the history desk of Example 2 read 0.810 after Monday 1 and 0.646 after Monday 4. (a) Where does the fresh desk's dial sit after the first Monday? (b) After all four? (c) Compute the gap between the desks after Monday 1 and after Monday 4. (d) Which desk is being unreasonable, and what should the honest report print?",
        hint: "An even start over 101 points is a uniform prior — every candidate begins at 1/101, and it cancels in the first rescale.",
        solution: {
          approach:
            "Run the same four Mondays from a flat start — the grid engine does not care where a map came from — then line the two dials up and say what the gap between them is made of.",
          steps: [
            {
              do: "Monday 1 from an even start: 15 junk of 40.",
              math: "∝ θ¹⁵(1−θ)²⁵ from flat → dial 0.381",
            },
            {
              do: "All four Mondays (53 junk of 160).",
              math: "∝ θ⁵³(1−θ)¹⁰⁷ → dial 0.333",
            },
            {
              do: "Line the desks up.",
              math: "Monday 1: 0.810 vs 0.381 (gap 0.429) · Monday 4: 0.646 vs 0.333 (gap 0.313)",
            },
            {
              do: "Name the gap's ingredients.",
              math: "gap = the 200 pre-blast emails the fresh desk never saw",
            },
          ],
          answer:
            "The fresh desk reads 0.381 after one Monday and 0.333 after four; the history desk reads 0.810 and 0.646 over the same days. Neither desk is being unreasonable — they are answering with different evidence: the history desk's extra 200 emails are pre-blast and, unknown to it, out of date. The honest report prints BOTH dials with one sentence naming the disputed 200 emails, and notes the direction of travel: each new Monday adds 40 blast-regime emails to both maps, the gap is closing (0.429 → 0.313), and if the regime persists the desks converge at a rate the engine computes — the advanced exercise finishes that count. This is se-01's stated-prior habit mechanized: the starting map is not a technicality; it is half the readout.",
          check: {
            code: "grid = [i / 100 for i in range(101)]\n\ndef balance(w):\n    return sum(p * wt for p, wt in zip(grid, w)) / sum(w)\n\nw1 = [p ** 15 * (1 - p) ** 25 for p in grid]       # fresh desk, even start, Monday 1\nw4 = [p ** 53 * (1 - p) ** 107 for p in grid]      # fresh desk, all four Mondays\nprint(f\"fresh desk, Monday 1:     {balance(w1):.3f}\")\nprint(f\"fresh desk, 4 Mondays:    {balance(w4):.3f}\")\nprint(f\"history desk, 4 Mondays:  0.646   (Example 2)\")\nprint(f\"gap after Monday 1:       {0.810 - balance(w1):.3f}\")\nprint(f\"gap after Monday 4:       {0.646 - balance(w4):.3f}\")",
            output:
              "fresh desk, Monday 1:     0.381\nfresh desk, 4 Mondays:    0.333\nhistory desk, 4 Mondays:  0.646   (Example 2)\ngap after Monday 1:       0.429\ngap after Monday 4:       0.313",
          },
        },
      },
      {
        id: "se-02-e3",
        tier: "advanced",
        title: "How many Mondays to unseat a history?",
        prompt:
          "The desk adopts a rule: quarantine marker mail while the dial reads 0.50 or above; deliver below it. The blast regime holds — every Monday from now on brings exactly 15 junk of 40. Starting from the map after the fourth Monday (weights ∝ θ²³³(1−θ)¹²⁷ on the 101-point grid, dial 0.646), find how many MORE Mondays pass before the dial first reads below 0.50, and state in one sentence what the count says about the 180-of-200 history. (Starter below.)",
        hint: "Fold one Monday in at a time — multiply every weight by θ¹⁵(1−θ)²⁵ — and recompute the balance after each; stop at the first reading below 0.50.",
        starter:
          "grid = [i / 100 for i in range(101)]\nw = [p ** 233 * (1 - p) ** 127 for p in grid]   # the map after four Mondays\ndef balance(w):\n    return sum(p * wt for p, wt in zip(grid, w)) / sum(w)\n# TODO: fold one more Monday (15 junk of 40) in, one at a time\n# TODO: count Mondays until the balance first drops below 0.50\n",
        solution: {
          approach:
            "Keep folding Mondays into the grid until the balance crosses the threshold — the engine prices stubbornness in weeks, and the price is finite and exact.",
          steps: [
            {
              do: "One more Monday multiplies every weight by θ¹⁵(1−θ)²⁵ — the running exponents just keep adding.",
              math: "233 + 15m junk · 127 + 25m real, after m more Mondays",
            },
            {
              do: "Run the Mondays and watch the dial slide.",
              math: "0.646 → 0.619 (+1) → 0.550 (+5) → 0.504 (+10)",
            },
            {
              do: "The crossing.",
              math: "Monday +11: dial 0.498 — the first read below 0.50",
            },
            {
              do: "Total the evidence it took.",
              math: "15 Mondays · 600 blast-regime emails against the 200-email history — three to one",
            },
          ],
          answer:
            "Eleven more Mondays: the dial first reads below 0.50 at 0.498, after 600 blast-regime emails — three for every email in the history. That count is stubbornness priced exactly: a strong prior is not a veto on new evidence, it is a scale factor on how much evidence a claim must bring — which is precisely the protection you want when the claim is extraordinary. And the same stubbornness would have ridden out a one-week blip at full dial; the price is only paid when the change is real, and it is paid in public, week by week, on a dial anyone can watch.",
          check: {
            code: "grid = [i / 100 for i in range(101)]\nw = [p ** 233 * (1 - p) ** 127 for p in grid]      # the map after four Mondays\n\ndef balance(w):\n    return sum(p * wt for p, wt in zip(grid, w)) / sum(w)\n\nmondays = 0\nwhile balance(w) >= 0.50:                          # the blast regime holds: 15 of 40\n    w = [wt * p ** 15 * (1 - p) ** 25 for wt, p in zip(w, grid)]\n    mondays += 1\n    if mondays in (1, 5, 10, 11):\n        print(f\"Monday +{mondays}: dial {balance(w):.3f}\")\nprint(f\"first read below 0.50 after {mondays} more Mondays\")\nprint(f\"blast evidence by then: {mondays * 40 + 160} emails vs the 200-email history\")",
            output:
              "Monday +1: dial 0.619\nMonday +5: dial 0.550\nMonday +10: dial 0.504\nMonday +11: dial 0.498\nfirst read below 0.50 after 11 more Mondays\nblast evidence by then: 600 emails vs the 200-email history",
          },
        },
      },
    ],

    quiz: [
      {
        id: "se-02-q1",
        prompt:
          "Two analysts hold the same starting belief about a desk's resolution rate and receive the same week of tickets. Ana updates after every single ticket; Bela saves everything and updates once on Friday. Who ends the week with the sharper posterior?",
        options: [
          "Ana — updating in smaller batches keeps the posterior from overshooting",
          "Bela — one update on all the data at once extracts more information",
          "Neither: the posteriors are identical — each ticket's likelihood multiplies in either way, and multiplication does not care how it is grouped",
          "It depends on the order in which the good and bad tickets arrived",
        ],
        correctIndex: 2,
        explanation:
          "Batching cannot change the destination: the same starting map and the same tickets multiply to the same final weights, whether folded in one bite or a hundred. Order changes the path you watch, never the arrival — and that invariance is what licenses nightly updates. Ana's real advantage is timeliness, not sharpness.",
      },
      {
        id: "se-02-q2",
        prompt:
          "A coarse grid holds candidates 0.2, 0.4, 0.6, 0.8 with a uniform prior. The data: 3 heads in 3 flips. The normalized posterior weights are:",
        options: [
          "1/100, 8/100, 27/100, 64/100 — each candidate's p³, normalized by the column's total",
          "25/100 each — three flips cannot move a uniform prior",
          "10/100, 20/100, 30/100, 40/100 — weights proportional to p",
          "0, 0, 0, 100/100 — three heads in a row prove the coin is the 0.8 one",
        ],
        correctIndex: 0,
        explanation:
          "The recipe: prior 1/4 each, likelihoods p³ (0.008, 0.064, 0.216, 0.512), products (0.002, 0.016, 0.054, 0.128), total 0.200, normalized (0.010, 0.080, 0.270, 0.640). Option C is the ONE-flip answer (weights ∝ p); option D is the likelihood-implies-certainty slip — evidence re-weighs candidates, it never annihilates them; and option B has it backwards: a uniform prior cancels, so the data decides everything.",
      },
      {
        id: "se-02-q3",
        prompt:
          "The junk desk's 180-of-200 history keeps the dial at 0.810 after a first Monday of 15 junk of 40. A colleague calls the prior 'biased baggage' and wants it discarded. The honest response:",
        options: [
          "Discard it — no starting belief may outvote this week's data",
          "Keep it — the history is 200 measurements against the Monday's 40; the dial concedes only when new evidence out-earns the old, and the number of Mondays that takes is computable",
          "Average the two readings — split the difference between the history's 0.90 and the week's implied share and move on",
          "The prior is now irrelevant, because this Monday's data is newer",
        ],
        correctIndex: 1,
        explanation:
          "Yesterday's data is the uncontroversial kind of prior (se-01), and out-voting is arithmetic, not bias: 200 old emails against 40 new ones is a five-to-one pile. The cure for a dated prior is a stated sensitivity plus more data — the advanced exercise prices it at eleven more Mondays — never deletion, which would silently claim the 200 emails never happened. Stubbornness is the feature that makes extraordinary claims pay in evidence.",
      },
    ],

    misconceptions: [
      {
        myth: "Slicing data into batches changes the answer — updating daily versus weekly gives different posteriors.",
        why: "The path looks different — early updates swing, late ones steady — so it feels like the slicing must matter.",
        reality:
          "Likelihoods multiply, and multiplication groups freely: the same tickets reach the same final weights in one bite or a hundred. What batching changes is when the dial first becomes readable, never where it ends.",
      },
      {
        myth: "A stubborn prior is bias — the data should always win.",
        why: "'Let the data speak' sounds like the whole of honesty, and a dial that barely moves after a bad week looks like denial.",
        reality:
          "The stubborn prior here IS data — 200 measured emails. Refusing to discard it is not bias; the honest moves are to state it, run the sensitivity from a flat start, and let accumulated evidence out-vote it at a computable rate. Deleting it would claim the history never happened.",
      },
      {
        myth: "Grid approximation is a crude sketch; real Bayesian inference needs calculus and named distribution families.",
        why: "Textbook machinery is all integrals and conjugate names, so an add-and-multiply table looks like a toy.",
        reality:
          "The grid is exact Bayes on a discretized question, and refining it converges to the continuum answer — no calculus anywhere. The named families are shortcuts for special shapes (se-04 cashes the one this lesson keeps spotting), and heavy engines like Stan compute numerically too; the grid is the same idea with the bonnet open.",
      },
      {
        myth: "More data always sharpens belief toward the truth.",
        why: "The sharpening demonstration is seductive — every batch narrows the hill — so narrowing reads as converging on reality.",
        reality:
          "The hill narrows around whatever the likelihood says; if the model is wrong (a mis-specified likelihood, a mis-read data stream), it narrows confidently around a lie. Sharpening measures agreement between data and model, not correctness — which is why se-03 makes a posterior predict tomorrow before anyone leans on it.",
      },
    ],

    takeaways: [
      "Yesterday's posterior is today's prior: update after every batch or once at the end — the same data lands on the same map, because likelihoods multiply.",
      "The grid recipe needs no calculus: candidates, prior column, data column, multiply, normalize by the column's total — three heads in three flips give weights 1/100, 8/100, 27/100, 64/100, every cell hand-checked.",
      "Evidence sharpens by accumulation: the support desk's streaming week moved belief-within-five-points-of-the-balance from 35.5% at n = 0 to 74.6% at n = 100, while the balance itself barely moved.",
      "A stubborn prior is priced in evidence, not waved through: a 180-of-200 history held the junk dial above 0.70 for three contrary Mondays and needed eleven more to cross 0.50 — the exact protection extraordinary claims deserve.",
      "Run the sensitivity: the same streaming week reads 0.333 from a flat start where the history desk reads 0.646 — print both, name the disputed evidence, and let the reader swap starting maps.",
    ],
  },
];
