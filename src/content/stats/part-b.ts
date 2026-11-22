/**
 * PART B — PROBABILITY: The Arithmetic of Chance
 *
 * Ten lessons: from listing what can happen (sample spaces) through combining
 * events (unions, conditionals, Bayes), pricing uncertain outcomes (expected
 * value, distributions) and the great families (binomial, Poisson, uniform,
 * exponential, normal), to the law of large numbers and estimation by
 * simulation.
 *
 * Authoring rules (mirrored in scripts/verify-stats-outputs.ts):
 *   - Every Python output is computed, never hand-written (COMPUTE + --fix).
 *   - Every lesson walks all ten pedagogical steps.
 *   - Prerequisites: each lesson includes the previous one (the spine);
 *     sb-01 pins sa-10 (the cross-part honesty chain).
 */
import type { StatPart } from "@/lib/statscourse/types";
import { areaGrid, barModel, flowDiagram, venn } from "@/lib/mathcourse/svgfig";
import { fragB2 } from "./fragments/b-2";
import { fragB3 } from "./fragments/b-3";
import { fragB4, fragBAssessment, fragBWorkshop } from "./fragments/b-4";

export const partB: StatPart = {
  letter: "B",
  title: "Probability: The Arithmetic of Chance",
  tagline: "From dice to disease tests — the grammar of uncertainty",
  description:
    "Probability is the course's second language — the honest way to talk about things you cannot predict. " +
    "Part A described the data you can already see; this part arms you for the data that has not arrived yet: " +
    "complete lists of what could happen, the rules for combining events, the base-rate arithmetic behind every " +
    "alarming test result, and the distribution families — binomial, Poisson, uniform, exponential, normal — that " +
    "every later formula in this course leans on. By the end you will know why a 99%-accurate test can leave a " +
    "patient at fifty-fifty, why casinos sleep well, and how to estimate a probability that no formula can reach.",
  outcomes: [
    "List a sample space honestly, count outcomes with the product rule, and say exactly when favorable/total is legal",
    "Combine events with the complement, union, intersection and addition rules — and spot double-counting on sight",
    "Read conditional probabilities from tables in both directions and apply Bayes' rule with numbers, not vibes",
    "Compute expected values and explain what an expected value promises (a long-run average) and what it does not (any single outcome)",
    "Work with the great distribution families and estimate any probability by seeded simulation",
  ],
  subjects: ["probability", "probability-distributions"],
  lessons: [
    // =========================================================================
    // sb-01 — RANDOMNESS AND SAMPLE SPACES
    // =========================================================================
    {
      slug: "sb-01",
      title: "Randomness and Sample Spaces",
      minutes: 30,
      summary:
        "One flip is unpredictable; a million flips are bookkeeping. The complete honest list of what could happen, events as sub-lists, the counting shortcut — and the one condition it demands.",
      objectives: [
        "Explain what a probability describes: the share in a long run of repeats, not a prophecy about the next event",
        "List a sample space exhaustively — including why two dice give 36 ordered pairs, not 11 sums",
        "Define events as sub-lists of the sample space and count them with the product rule",
        "State exactly when P(A) = favorable/total is legal, and use long-run frequency when it is not",
      ],
      prerequisites: ["sa-10"],

      analogy: {
        scene:
          "A night-shift nurse in a maternity ward cannot tell you whether the next baby will be a girl — no skill, no machine, no hunch improves on a shrug. But the ward's annual report is a different story: of the roughly 4,000 babies delivered there last year, almost exactly half were girls — and the year before that, and the year before that. One birth is unknowable; ten thousand births are bookkeeping. The hospital staffs its shifts, orders its supplies and plans its cribs on the ten-thousand side of that divide, and the plans work.",
        bridge:
          "That divide — unpredictable single events, dependable long runs — is exactly what probability measures. This lesson gives the long run a precise address: the complete honest list of things that could happen, the sub-lists you care about, and the fraction rule that connects them, along with the one condition the rule quietly demands.",
      },

      intuition: [
        "Random does not mean unknowable in every sense. It means unpredictable one event at a time. The next coin flip, the next visitor, the next delivery — each is a mystery. But repeat the same act under the same rules many times, and shares settle down: about half the flips are heads, about a twelfth of rolls are sixes, about a sixth of the two-dice rolls total seven. A probability is a statement about that long run. You cannot check it on one flip. You can check it on a million — and only that fact makes the number meaningful rather than mystical.",
        "Before you can measure chances you must list, completely and honestly, everything that could happen. That list is the real object of this lesson. One die: the list 1, 2, 3, 4, 5, 6 — six outcomes, no gaps, no doubles. Two dice: thirty-six ordered pairs — (1, 1), (1, 2), …, (6, 6) — because a 3-then-4 and a 4-then-3 are two different ways the world can go, even though both total seven. The list of sums (2 through 12) is only eleven entries long, and treating those eleven as if they were equally likely is one of the oldest mistakes in gambling: seven has six pairs behind it, twelve has one.",
        "Once the honest list exists, the questions you ask are sub-lists. 'The roll is even' points at the pairs and triples (2, 4, 6); 'the delivery is late' points at the minutes past the promise; 'the visitor buys' points at a subset of all visitors. Everything you will ever compute in this course is some version of 'how much of the honest list does my question cover?' — which is why a missing or tilted list poisons every number built on it, exactly as a tilted sampling frame did in sc-01.",
        "For a fair list — every outcome with the same chance — the size of the sub-list divided by the size of the whole list is the answer, and counting is the whole technique. Two dice: 36 equally likely pairs; six of them total seven; 6/36 is the probability. But the fairness is a real condition, not decoration. Hand the dealer a loaded die, where six shows more often than its share, and the count 3/6 for 'even' quietly stops being true — the honest answer comes from the long-run shares instead. Counting is a shortcut through equally likely country; frequency is the all-roads method.",
      ],

      terminology: [
        {
          term: "Random experiment",
          plain: "Something you can repeat under the same rules, whose next result you cannot predict.",
          formal: "A repeatable procedure with a well-defined set of possible outcomes; individual results are unpredictable, but long-run relative frequencies are stable.",
        },
        {
          term: "Sample space",
          symbol: "S",
          plain: "The complete, honest list of everything that could happen — no gaps, no double-counting.",
          formal: "The set of all possible outcomes of the experiment; outcomes are exhaustive and mutually exclusive.",
        },
        {
          term: "Event",
          symbol: "A",
          plain: "The sub-list of outcomes you happen to care about.",
          formal: "Any subset of the sample space; the event occurs when the experiment's outcome is a member of the subset.",
        },
        {
          term: "Equally likely outcomes",
          plain: "Every outcome on the list carries the same chance — a fair list.",
          formal: "Outcomes assigned equal probability; the necessary and sufficient condition for P(A) = |A|/|S| to hold.",
        },
        {
          term: "Long-run frequency",
          plain: "The share of repeats where something happens — the only definition of probability you can actually check.",
          formal: "The limit of the relative frequency of an event as the number of independent repetitions grows; the operational definition of probability.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "probability",
          title: "Coin, dice and urn experiments: watch long-run shares settle",
        },
        {
          kind: "figure",
          spec: {
            svg: flowDiagram([
              "Experiment: roll two dice (one uncertain act)",
              "Sample space: all 36 ordered pairs, listed",
              "Event: sum = 7 — six pairs qualify",
              "Probability: 6 favorable of 36 equally likely",
              "The long run audits the 'equally likely' claim",
            ]),
            caption:
              "The pipeline every probability walks down. The sample space is the honest complete list; the event is a sub-list; the fraction is legal only when the list is fair — and the long run is the auditor that catches loaded dice pretending to be fair.",
            alt: "A vertical flow diagram from the experiment through the 36-pair sample space and the six-pair event to the 6/36 probability, with the long run auditing the equal-likelihood claim.",
          },
        },
      ],

      derivation: {
        title: "Why counting outcomes works — and the condition it quietly demands",
        intro:
          "P(A) = favorable/total is the first formula everyone meets, and the first one everyone misuses. Here is where it comes from — and the exact step where a loaded die breaks it.",
        steps: [
          {
            do: "Attach probability to the long run, not the single event: a probability is the share it occupies over many repeats.",
            math: "P(face) = (times face appears) / (times rolled), as rolls → ∞",
            why: "This is the checkable meaning — a single roll can verify nothing, which is why a 'probability of one flip' is never something you can test directly.",
          },
          {
            do: "For a fair die, symmetry gives every face the same long-run share, and six faces must share the whole run.",
            math: "P(1) = P(2) = … = P(6) = 1/6",
            why: "Equal shares summing to 1: the total probability 1 is the whole long run, so equal faces get 1/6 of it each.",
          },
          {
            do: "An event collects outcomes; shares of disjoint outcomes add up.",
            math: "P(A) = Σ p(outcome), summed over the outcomes in A",
          },
          {
            do: "When every outcome carries the same share, the sum collapses into counting.",
            math: "P(A) = |A| × (1/|S|) = |A| / |S|   — favorable / total",
            why: "Only because every p is identical can you factor it out; this is the entire source of the counting shortcut.",
          },
          {
            do: "Break it on purpose: a loaded die with p(6) = 0.20 and p(1) … p(5) = 0.16 each.",
            math: "P(even) = 0.16 + 0.16 + 0.20 = 0.52 ≠ 3/6 = 0.50",
            why: "The faces are unequal, the collapse is illegal, and counting now gives a wrong answer with complete confidence.",
          },
        ],
        result:
          "P(A) = favorable/total is a theorem about fair lists, not a law of nature: it holds exactly when outcomes are equally likely, and the long-run frequency is the honest fallback the moment they are not.",
      },

      examples: [
        {
          title: "Example 1 — Two dice, two events, one careful list",
          problem:
            "You roll two fair dice. (a) What is the probability the sum is exactly 7? (b) What is the probability the sum is 10 or more? Count honestly — pairs, not sums.",
          steps: [
            { do: "List the sample space the honest way: ordered pairs.", math: "|S| = 6 × 6 = 36 equally likely pairs" },
            { do: "Find the pairs behind a sum of 7: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1).", math: "P(sum = 7) = 6/36 = 1/6 ≈ 0.167" },
            { do: "Sum 10 or more: (4,6), (5,5), (6,4) make 10; (5,6), (6,5) make 11; (6,6) makes 12.", math: "P(sum ≥ 10) = 6/36 = 1/6 ≈ 0.167" },
            { do: "Notice the trap you avoided: eleven sums are not eleven equally likely outcomes.", math: "seven carries 6 pairs; twelve carries 1" },
          ],
          answer:
            "Both events have probability 6/36 = 1/6 ≈ 0.167 — seven is as common as the whole 10-and-up range, because it has as many pairs behind it. The pair list, not the sum list, is the sample space.",
          check: {
            code: "from itertools import product\n\npairs = list(product(range(1, 7), repeat=2))\nsum7 = [p for p in pairs if sum(p) == 7]\nsum10 = [p for p in pairs if sum(p) >= 10]\nprint(f\"total outcomes: {len(pairs)}\")\nprint(f\"sum is 7:    {len(sum7)} pairs -> {len(sum7)}/36 = {len(sum7)/36:.4f}\")\nprint(f\"sum is 10-12: {len(sum10)} pairs -> {len(sum10)}/36 = {len(sum10)/36:.4f}\")\nprint(\"the pairs that make 7:\", sum7)",
            output: "total outcomes: 36\nsum is 7:    6 pairs -> 6/36 = 0.1667\nsum is 10-12: 6 pairs -> 6/36 = 0.1667\nthe pairs that make 7: [(1, 6), (2, 5), (3, 4), (4, 3), (5, 2), (6, 1)]",
            note: "The machine agrees with the hand count: 36 pairs, 6 making seven, 6 making ten or more — and the printed pairs show why (3, 4) and (4, 3) are two outcomes, not one.",
          },
        },
        {
          title: "Example 2 — The loaded die that breaks the count",
          problem:
            "A casino die is weighted so that six shows with probability 0.20 and the other five faces share the rest equally (0.16 each). Compute P(even) and P(5 or 6), then say what the counting shortcut would have claimed.",
          steps: [
            { do: "Check the distribution is legal: the six shares must total 1.", math: "5 × 0.16 + 0.20 = 1.00" },
            { do: "Even faces are 2, 4, 6 — add their unequal shares.", math: "P(even) = 0.16 + 0.16 + 0.20 = 0.52" },
            { do: "The 5-or-6 event, same honest way.", math: "P(5 or 6) = 0.16 + 0.20 = 0.36" },
            { do: "Compare with the counting shortcut, which treats faces as equal.", math: "counting says 3/6 = 0.50 and 2/6 ≈ 0.33 — both wrong" },
          ],
          answer:
            "P(even) = 0.52 and P(5 or 6) = 0.36. The counting shortcut would have claimed 0.50 and 0.33 — confidently wrong both times, because the die's list is no longer fair. This exact die returns in Workshop B's casino audit.",
          check: {
            code: "W = [0.16, 0.16, 0.16, 0.16, 0.16, 0.20]\np_even = W[1] + W[3] + W[5]\np_56 = W[4] + W[5]\nprint(f\"P(even)   = 0.16 + 0.16 + 0.20 = {p_even:.2f}   counting says 3/6 = 0.50\")\nprint(f\"P(5 or 6) = 0.16 + 0.20        = {p_56:.2f}   counting says 2/6 = {2/6:.2f}\")\nprint(f\"weights sum to {sum(W):.2f} — a legal, honest distribution\")",
            output: "P(even)   = 0.16 + 0.16 + 0.20 = 0.52   counting says 3/6 = 0.50\nP(5 or 6) = 0.16 + 0.20        = 0.36   counting says 2/6 = 0.33\nweights sum to 1.00 — a legal, honest distribution",
          },
        },
      ],

      programming: {
        intro:
          "The long run, run by machine: 60,000 rolls each of a fair die and the loaded die from Example 2. Watch each die's face shares settle onto their truths — and watch the 'even' share separate the honest 0.500 from the rigged 0.520, exactly the audit counting cannot perform. Seeded, so your run and mine agree to the digit.",
        code: "import random\nfrom collections import Counter\n\nrandom.seed(11)\nFACES = [1, 2, 3, 4, 5, 6]\nDICE = {\"fair die\": [1/6]*6, \"loaded die\": [0.16, 0.16, 0.16, 0.16, 0.16, 0.20]}\n\nfor name, weights in DICE.items():\n    rolls = random.choices(FACES, weights=weights, k=60_000)\n    counts = Counter(rolls)\n    freqs = [counts[f]/60_000 for f in FACES]\n    print(f\"{name}: simulated {' '.join(f'{x:.3f}' for x in freqs)} P(even) {freqs[1]+freqs[3]+freqs[5]:.3f}\")\n    print(f\"{'':9s} exact     {' '.join(f'{x:.3f}' for x in weights)} P(even) {weights[1]+weights[3]+weights[5]:.3f}\")\nprint(\"counting-outcomes would call both dice P(even) = 3/6 = 0.500 — true for one, false for the other\")",
        output: "fair die: simulated 0.168 0.168 0.167 0.166 0.164 0.167 P(even) 0.501\n          exact     0.167 0.167 0.167 0.167 0.167 0.167 P(even) 0.500\nloaded die: simulated 0.160 0.160 0.161 0.160 0.161 0.199 P(even) 0.519\n          exact     0.160 0.160 0.160 0.160 0.160 0.200 P(even) 0.520\ncounting-outcomes would call both dice P(even) = 3/6 = 0.500 — true for one, false for the other",
        explanation: [
          "After 60,000 rolls, both dice's simulated face shares sit within about 0.002 of their exact values — the long run delivering the audit it promised, with the loaded die's six visibly fat at about 0.20.",
          "The two 'P(even)' columns are the lesson in miniature: 0.501 and 0.519 in the simulation, versus the counting shortcut's identical 0.500 for both — a number that cannot tell an honest die from a rigged one.",
          "random.choices with a weights list is the standard-library way to draw from any discrete distribution — you will reuse it in sb-05, sb-09 and Workshop B.",
        ],
      },

      practiceConnection: {
        title: "Where data work quietly assumes a sample space",
        body: [
          "Every A/B test starts with a sample space engineered to be fair: the assignment service hashes each user to variant A or B with equal probability, precisely so that 'favorable/total' arithmetic is legal on the assignment list. When someone audits an experiment and asks 'was assignment actually random?', they are asking whether the equally-likely condition of this lesson holds — a tilted assignment is a loaded die wearing a lab coat, and no later statistics can repair it.",
          "Seeded randomness is the other everyday appearance. Reproducible pipelines set the random seed before any shuffling, splitting or sampling so that the same run produces the same 'random' numbers — turning the long run from a philosophical idea into an auditable file. Monte Carlo capacity planning (how often do random demand spikes collide?), survey sampling in Part C, and every simulation in the rest of this course all sit on the two skills of this lesson: state the honest list, and let the long run check it.",
        ],
        usedBy: ["A/B test traffic assignment (hash-based 50/50 splits)", "seeded, reproducible data pipelines", "Monte Carlo capacity planning", "randomized assignment in clinical trials", "audit sampling in finance"],
      },

      exercises: [
        {
          id: "sb-01-e1",
          tier: "beginner",
          title: "Two coins, one honest list",
          prompt:
            "You flip two fair coins. (a) Write out the complete sample space as a list of outcomes. (b) Using that list, compute the probability of at least one head. (c) Compute the probability of exactly one head, and say which outcomes it uses.",
          hint: "An outcome here is a pair like (head, tail) — the order matters because the coins are distinct flips.",
          solution: {
            approach: "Build the complete list first, then point at the sub-lists each question names — counting is safe here because fair coins make the four pairs equally likely.",
            steps: [
              { do: "The honest list has four ordered outcomes.", math: "S = {(H,H), (H,T), (T,H), (T,T)}" },
              { do: "At least one head: every outcome except (T,T).", math: "P(≥1 head) = 3/4 = 0.75" },
              { do: "Exactly one head: the two mixed pairs.", math: "P(exactly 1) = 2/4 = 1/2" },
            ],
            answer:
              "Four equally likely pairs; at least one head is 3/4, exactly one head is 1/2. The single most common error — listing 'zero, one, or two heads' as three equally likely outcomes — fails precisely because those three sit on one, two, and one pairs respectively.",
          },
        },
        {
          id: "sb-01-e2",
          tier: "intermediate",
          title: "The product rule and the verification code",
          prompt:
            "A login system texts a 4-digit verification code; each digit is drawn independently and uniformly from 0–9. (a) How many possible codes are there (the product rule)? (b) What is the probability an attacker guesses the code on one try? (c) What is the probability of success within 3 tries, assuming failed attempts are not locked out?",
          hint: "Independence lets the list sizes multiply: 10 choices per digit, four digits. For part (c), count the favorable codes.",
          solution: {
            approach: "Count the size of the sample space with the product rule, then treat guessing as an event whose favorable outcomes are the guessed codes.",
            steps: [
              { do: "Each digit has 10 options; the choices stack by multiplication.", math: "|S| = 10 × 10 × 10 × 10 = 10,000 codes" },
              { do: "One guess points at exactly one code.", math: "P(right) = 1/10,000 = 0.0001" },
              { do: "Three distinct tries cover three codes.", math: "P(≤3 tries) = 3/10,000 = 0.0003" },
              { do: "Sanity: 10,000 codes at 3 tries is why systems add lockouts and expiry windows.", math: "0.03% even before lockout" },
            ],
            answer:
              "10,000 equally likely codes; a single guess succeeds with probability 0.0001 and three guesses with 0.0003 — small but not zero, which is why real systems rate-limit rather than trust the arithmetic alone.",
          },
        },
        {
          id: "sb-01-e3",
          tier: "advanced",
          title: "Audit the die, don't count it",
          prompt:
            "A game uses the loaded die from Example 2: P(6) = 0.20 and P(1) … P(5) = 0.16 each. (a) Compute P(even) and P(at least 5) honestly, from the distribution. (b) State what the equally-likely counting shortcut would have claimed for each. (c) In one or two sentences, explain to a colleague why the shortcut fails here and what evidence would reveal the failure in production.",
          hint: "Honest probabilities come from adding the face weights; the shortcut comes from counting faces as if they were equal.",
          starter: "# weights for faces 1..6 of the loaded die\nW = [0.16, 0.16, 0.16, 0.16, 0.16, 0.20]\n# TODO: P(even) = sum of weights on faces 2, 4, 6\n# TODO: P(at least 5) = weights on faces 5 and 6\n# TODO: compare both with 3/6 and 2/6\n",
          solution: {
            approach: "Add the face weights for the faces each event covers, then set the counting shortcut beside the honest answers to expose the gap.",
            steps: [
              { do: "Even faces are 2, 4, 6 with weights 0.16, 0.16, 0.20.", math: "P(even) = 0.16 + 0.16 + 0.20 = 0.52" },
              { do: "Faces 5 and 6 carry 0.16 and 0.20.", math: "P(≥5) = 0.36" },
              { do: "The shortcut treats all six faces as equal.", math: "shortcut: 3/6 = 0.50 and 2/6 ≈ 0.33" },
              { do: "The reveal in production is the long run: face frequencies over many logged rolls.", math: "a 60,000-roll log shows face 6 near 0.20, not 0.167" },
            ],
            answer:
              "Honest: P(even) = 0.52, P(≥5) = 0.36. Shortcut: 0.50 and 0.33 — wrong by 2 points and 3 points in the house's favour. Counting assumes equal weights that this die does not have, and only a frequency audit of logged rolls (this lesson's program, run on production data) exposes the difference.",
            check: {
              code: "W = [0.16, 0.16, 0.16, 0.16, 0.16, 0.20]\nprint(f\"P(even)  = {W[1]+W[3]+W[5]:.2f} vs naive 3/6 = {3/6:.2f}\")\nprint(f\"P(>= 5)  = {W[4]+W[5]:.2f} vs naive 2/6 = {2/6:.2f}\")",
              output: "P(even)  = 0.52 vs naive 3/6 = 0.50\nP(>= 5)  = 0.36 vs naive 2/6 = 0.33",
            },
          },
        },
      ],

      quiz: [
        {
          id: "sb-01-q1",
          prompt: "A friend lists the sample space of a two-dice roll as {2, 3, …, 12} and computes P(sum = 7) = 1/11. What went wrong?",
          options: [
            "Nothing — eleven sums are eleven outcomes",
            "The eleven sums are not equally likely: they stand on different numbers of pairs (seven has 6, twelve has 1), so counting them as equal is illegal",
            "The sample space should be {1, 2, …, 12}",
            "Sums are not events, so they have no probability",
          ],
          correctIndex: 1,
          explanation:
            "The honest sample space is the 36 ordered pairs. Collapsing to sums throws away the structure that makes counting legal — seven sits on six pairs, twelve on one — and the flat 1/11 is confidently wrong.",
        },
        {
          id: "sb-01-q2",
          prompt: "When is P(A) = (number of favorable outcomes) / (total outcomes) a legal computation?",
          options: [
            "Always — it is the definition of probability",
            "Only when every outcome on the list is equally likely",
            "Only when A is the entire sample space",
            "Only for dice and cards — never for business data",
          ],
          correctIndex: 1,
          explanation:
            "Counting is a shortcut through equally likely country. It is exactly as reliable as the fairness of the list: with unequal weights (a loaded die, a biased assignment), the long-run frequencies are the only honest answer.",
        },
        {
          id: "sb-01-q3",
          prompt: "A die is weighted so six lands 20% of the time. After 10,000 rolls, roughly how many sixes should you expect?",
          options: [
            "About 1,667 — the fair-die count",
            "About 2,000 — the long-run share is 20%, no matter what counting suggests",
            "Impossible to say — randomness has no pattern at all",
            "About 6,000 — 20% of rolls eventually double up",
          ],
          correctIndex: 1,
          explanation:
            "A probability is a long-run share: 20% of 10,000 rolls is about 2,000 sixes. Individual stretches will wobble (sb-09 prices that wobble), but the long run drifts toward the weighting, not the fair count.",
        },
      ],

      misconceptions: [
        {
          myth: "Random means completely patternless — nothing can be said at all.",
          why: "Unpredictable single events feel like total ignorance, and 'no pattern' generalizes from that feeling.",
          reality:
            "Individual events are unpredictable; long-run shares are stable to the point of being plannable. Hospitals, casinos and insurers run on the long-run side of randomness, and their forecasts land because the settling is real.",
        },
        {
          myth: "The sample space for two dice is the list of sums 2 through 12.",
          why: "Sums are what you care about, so they feel like the natural list.",
          reality:
            "The sample space is the 36 ordered pairs. The sums are a derived feature — a random variable, sb-06's subject — and they are not equally likely, which is exactly why counting them flatly gives wrong answers.",
        },
        {
          myth: "Probability is defined by favorable divided by total.",
          why: "It is the first formula taught, so it feels like the definition rather than a special case.",
          reality:
            "That formula is a theorem with a precondition: equally likely outcomes. The definition underneath is the long-run frequency — which is why a loaded die's true probabilities come from its weighting, not from counting faces.",
        },
      ],

      takeaways: [
        "A probability is a long-run share: unverifiable on one event, auditable on a million.",
        "The sample space is the complete honest list — 36 ordered pairs for two dice, never the 11 sums.",
        "Events are sub-lists; every probability question is 'how much of the list does my question cover?'",
        "Counting (favorable/total) is legal exactly when the list is equally likely; otherwise use the long-run frequencies.",
        "The product rule builds big honest lists: k independent choices of n options each give nᵏ outcomes.",
      ],
    },
    // =========================================================================
    // sb-02 — UNIONS, INTERSECTIONS, AND THE ADDITION RULE
    // =========================================================================
    {
      slug: "sb-02",
      title: "Unions, Intersections, and the Addition Rule",
      minutes: 30,
      summary:
        "The complement trick that halves the hard questions, the OR-problem that double-counts the overlap, and the addition rule that repairs it — kings, hearts, and late deliveries.",
      objectives: [
        "Use the complement rule P(Aᶜ) = 1 − P(A) to turn painful 'at least one' questions into easy 'none' questions",
        "Define unions (or) and intersections (and) as set operations and read them off a Venn diagram",
        "Derive and apply the addition rule P(A∪B) = P(A) + P(B) − P(A∩B), and explain the subtraction",
        "Recognize mutually exclusive events as the special case where the subtraction vanishes",
      ],
      prerequisites: ["sb-01"],

      analogy: {
        scene:
          "A corner café keeps two lists taped by the till: regulars who always order espresso, and regulars who bring a dog. The owner wants to know how many regulars are 'espresso or dog' so she can plan the morning's milk and the water bowls. Adding the two lists feels like the obvious move — until Ana walks in with a cappuccino-sized poodle under one arm and a double espresso in her fist. Ana is on both lists, and the sum just counted her twice. The fix is not cleverness; it is bookkeeping: add the lists, then subtract the people who appear on both.",
        bridge:
          "'Espresso or dog' is a union; 'on both lists' is an intersection; and the subtract-the-bothers move is the addition rule — the subject of this lesson, together with its even more useful twin: sometimes the fastest way to count who is on a list is to count who is not.",
      },

      intuition: [
        "The complement trick first, because it earns its keep immediately. The events people care about are often 'at least one' — at least one outage, at least one reply, at least one six in two rolls. Counting those directly means tallying a scatter of cases: one six on the first roll, or the second, or both. The complement flips the question: 'at least one six' fails only when every roll misses — no sixes at all — and 'none' is one clean case. P(at least one six in two rolls) = 1 − P(no six) = 1 − (5/6) × (5/6) = 1 − 25/36 = 11/36 ≈ 0.306. Whenever 'at least one' hurts, 'none' is usually one multiplication away.",
        "Now the OR-problem. When two events can overlap — a customer can be both a mobile user and a buyer, a delivery can be both late and wrong — adding their probabilities counts the overlap twice, exactly as the café's two lists counted Ana twice. Four kings plus thirteen hearts is seventeen cards, but 'king or heart' is only sixteen: the king of hearts sits in both piles and must give one copy back. That give-back is the whole content of the addition rule: add the two, subtract the overlap once, and every card is counted exactly once.",
        "The subtraction disappears only when the events cannot co-occur — one die roll cannot be both even and odd; a single visitor cannot arrive on both mobile and desktop. Statisticians call such events mutually exclusive, and for them the rule collapses to plain addition. That collapse is the exception, not the default: most real events overlap (late AND wrong, spam AND contains 'free', churned AND unhappy), and the habit of asking 'can these happen together?' before adding anything is the discipline this lesson installs.",
        "Notice what all three tools share: they are honesty fixes for counting. The complement re-frames the count; the union/intersection split names the pieces; the addition rule re-assembles the pieces without double-charging anyone. No new probability theory arrives in this lesson — just the bookkeeping that keeps sb-01's honest lists honest when questions start combining.",
      ],

      terminology: [
        {
          term: "Complement",
          symbol: "Aᶜ",
          plain: "everything that is not A — the 'none' version of your 'at least one' question.",
          formal: "The set of sample-space outcomes not in A; P(Aᶜ) = 1 − P(A) because A and Aᶜ partition the sample space.",
        },
        {
          term: "Union",
          symbol: "A ∪ B",
          plain: "A or B or both — the Ana problem: everyone on at least one list.",
          formal: "The set of outcomes in A or in B (or both); the event that at least one of A, B occurs.",
        },
        {
          term: "Intersection",
          symbol: "A ∩ B",
          plain: "A and B together — the people on both lists at once.",
          formal: "The set of outcomes in both A and B; the event that A and B occur together.",
        },
        {
          term: "Addition rule",
          symbol: "P(A∪B)",
          plain: "add the two lists, subtract the double-counted overlap.",
          formal: "P(A ∪ B) = P(A) + P(B) − P(A ∩ B); each outcome in the union is counted exactly once.",
        },
        {
          term: "Mutually exclusive",
          plain: "cannot both happen — lists with nobody in common.",
          formal: "Events with A ∩ B = ∅ (empty intersection), so P(A ∪ B) = P(A) + P(B); also called disjoint events.",
        },
      ],

      visuals: [
        {
          kind: "figure",
          spec: {
            svg: venn(
              [
                { label: "Kings (4)", x: 225, y: 160, r: 110, color: "#7c3aed" },
                { label: "Hearts (13)", x: 335, y: 160, r: 110, color: "#0ea5e9" },
              ],
              "4 + 13 = 17 counts the overlap twice: the king of hearts sits in both circles. Give one copy back: 16 of 52 cards, P = 0.3077.",
            ),
            caption:
              "Kings ∪ Hearts as a picture. The two circles are the two lists; the lens is the king of hearts — one card, two memberships. Every addition-rule computation you will ever do is this picture with different labels.",
            alt: "Two overlapping circles labelled Kings (4) and Hearts (13), with the single king of hearts in the overlap, illustrating the double-counting the addition rule repairs.",
          },
        },
        {
          kind: "lab",
          lab: "probability",
          title: "Coin and dice experiments: watch OR-events land at the frequency the rule predicts",
        },
      ],

      derivation: {
        title: "The addition rule, derived by walking the Venn diagram",
        intro:
          "No memorization required: the addition rule is what a careful census of the picture forces on you. Count each region once, and the formula assembles itself.",
        steps: [
          {
            do: "Split circle A into two honest pieces: the part only A owns, and the lens it shares with B.",
            math: "|A| = |A only| + |A ∩ B|",
            why: "A census must not blur pieces that behave differently — the lens gets counted again in a moment.",
          },
          {
            do: "Add the two circle sizes and watch the lens arrive twice.",
            math: "|A| + |B| = |A only| + |B only| + 2|A ∩ B|",
          },
          {
            do: "Write what the union actually contains: each piece once.",
            math: "|A ∪ B| = |A only| + |B only| + |A ∩ B|",
          },
          {
            do: "Subtract one copy of the lens from the sum to match the union.",
            math: "|A ∪ B| = |A| + |B| − |A ∩ B|",
            why: "The only difference between the two previous lines is the extra |A ∩ B| — Ana, counted twice.",
          },
          {
            do: "Divide through by the sample-space size (equally likely outcomes, sb-01's condition) to land in probabilities.",
            math: "P(A ∪ B) = P(A) + P(B) − P(A ∩ B)",
          },
          {
            do: "Special case: if A and B share nothing, the lens is empty and the rule collapses to plain addition.",
            math: "A ∩ B = ∅ ⇒ P(A ∪ B) = P(A) + P(B)",
            why: "Mutually exclusive is not a new rule — it is the same rule with a zero subtracted.",
          },
        ],
        result:
          "P(A ∪ B) = P(A) + P(B) − P(A ∩ B): add the lists, return the double-counted overlap. For the cards: 4/52 + 13/52 − 1/52 = 16/52 = 4/13 ≈ 0.3077.",
      },

      examples: [
        {
          title: "Example 1 — Kings or hearts, by the book",
          problem:
            "From a well-shuffled 52-card deck you draw one card. What is the probability it is a king or a heart?",
          steps: [
            { do: "Name the events and their probabilities.", math: "P(king) = 4/52,   P(heart) = 13/52" },
            { do: "Name the overlap: the king of hearts, one card.", math: "P(king ∩ heart) = 1/52" },
            { do: "Apply the addition rule.", math: "P(king ∪ heart) = 4/52 + 13/52 − 1/52 = 16/52" },
            { do: "Read it back: sixteen cards qualify — four kings, thirteen hearts, one counted twice.", math: "= 4/13 ≈ 0.3077" },
          ],
          answer:
            "P(king or heart) = 16/52 = 4/13 ≈ 0.308. Skipping the subtraction would claim 17/52 — one card invented out of thin air, the Ana error with better stationery.",
        },
        {
          title: "Example 2 — Late or wrong: the delivery overlap",
          problem:
            "Of 200 deliveries last week, 24 arrived late, 10 arrived with a wrong item, and 4 were both late and wrong. (a) What is the probability a randomly chosen delivery was late or wrong (or both)? (b) What is the probability a delivery was on time and correct? (c) What would naive addition have claimed?",
          steps: [
            { do: "Convert the counts to probabilities over the same 200 deliveries.", math: "P(late) = 24/200,   P(wrong) = 10/200,   P(both) = 4/200" },
            { do: "Apply the addition rule.", math: "P(late ∪ wrong) = (24 + 10 − 4)/200 = 30/200 = 0.15" },
            { do: "Part (b) is the complement: everything that missed both bad events.", math: "P(on time and correct) = 1 − 0.15 = 0.85" },
            { do: "Naive addition, for contrast.", math: "(24 + 10)/200 = 0.17 — the 4 double-counted" },
          ],
          answer:
            "15% of deliveries had at least one defect, 85% were clean, and naive addition would have claimed 17% — a fifth of a point of pure double-count. When the four both-defect deliveries are the angriest customers, that error also mis-prices refunds.",
          check: {
            code: "late, wrong, both, total = 24, 10, 4, 200\np_union = (late + wrong - both) / total\nprint(f\"P(late or wrong) = ({late} + {wrong} - {both})/{total} = {p_union:.2f}\")\nprint(f\"P(on time and correct) = 1 - {p_union:.2f} = {1 - p_union:.2f}\")\nprint(f\"adding without subtracting would claim {(late + wrong)/total:.2f} — one double-counted group of {both}\")",
            output: "P(late or wrong) = (24 + 10 - 4)/200 = 0.15\nP(on time and correct) = 1 - 0.15 = 0.85\nadding without subtracting would claim 0.17 — one double-counted group of 4",
            note: "The machine confirms: 0.15 with the subtraction, 0.17 without — the 4 both-defect deliveries are the entire difference between the two numbers.",
          },
        },
      ],

      programming: {
        intro:
          "The addition rule, audited by enumeration: instead of trusting the formula, build all 52 cards as pairs (rank, suit), count each region of the Venn picture directly, and check that the pieces reassemble to the whole deck. Four honest counts and one subtraction — the Ana bookkeeping, executed by machine.",
        code: "from itertools import product\n\nRANKS = [\"A\", \"2\", \"3\", \"4\", \"5\", \"6\", \"7\", \"8\", \"9\", \"10\", \"J\", \"Q\", \"K\"]\nSUITS = [\"spades\", \"hearts\", \"diamonds\", \"clubs\"]\nDECK = list(product(RANKS, SUITS))\nkings = [c for c in DECK if c[0] == \"K\"]\nhearts = [c for c in DECK if c[1] == \"hearts\"]\nboth = [c for c in DECK if c[0] == \"K\" and c[1] == \"hearts\"]\nunion = [c for c in DECK if c[0] == \"K\" or c[1] == \"hearts\"]\nN = len(DECK)\nprint(f\"|K|={len(kings)} |H|={len(hearts)} |K and H|={len(both)} |K or H|={len(union)}\")\nprint(f\"P(K or H) = ({len(kings)} + {len(hearts)} - {len(both)})/{N} = {len(union)}/{N} = {len(union)/N:.4f}\")\nprint(f\"complement: P(neither) = {N - len(union)}/{N} = {(N - len(union))/N:.4f}\")\nprint(f\"the double-counted card: {both}\")",
        output: "|K|=4 |H|=13 |K and H|=1 |K or H|=16\nP(K or H) = (4 + 13 - 1)/52 = 16/52 = 0.3077\ncomplement: P(neither) = 36/52 = 0.6923\nthe double-counted card: [('K', 'hearts')]",
        explanation: [
          "Enumerating the deck with itertools.product makes the Venn regions countable objects — 4 kings, 13 hearts, a 1-card lens, a 16-card union — and the formula's numbers stop being memorized and start being observed.",
          "The complement line prices 'neither king nor heart' at 36/52 = 0.6923: one minus the union, the cheapest computation in the whole lesson.",
          "This enumerate-then-count pattern is the working programmer's version of a proof: when a formula's pieces can be listed, listing them is the audit.",
        ],
      },

      practiceConnection: {
        title: "The double-count bug, everywhere it hides",
        body: [
          "The most common way this lesson's arithmetic fails in industry is summed segment counts: a dashboard that reports 'users on mobile or tablet' by adding the mobile count to the tablet count silently invents the users who own both, and the number drifts upward every time segments overlap more. The fix is always the same — count distinct entities (SQL's COUNT DISTINCT), or subtract the intersection — and recognizing the smell of an OR-question answered by addition is a genuine daily skill for analysts.",
          "The complement trick carries equally much production weight. Availability reporting ('at least one region failed'), error budgets ('any 5xx in the window'), and multi-step funnels ('at least one of these three alerts fires') are all OR-questions whose direct enumeration is miserable — while their complements ('all regions healthy', 'no 5xx') are single clean products. Alert-rollup systems and uptime reports are, at heart, sb-02 homework.",
        ],
        usedBy: ["SQL COUNT DISTINCT vs summed segment counts", "marketing attribution de-duplication", "uptime and alert-rollup reporting", "multi-step funnel analysis", "error-budget accounting in SRE"],
      },

      exercises: [
        {
          id: "sb-02-e1",
          tier: "beginner",
          title: "At least one six, the easy way",
          prompt:
            "You roll one fair die twice. Compute the probability of rolling at least one six — two ways. (a) Directly: count the pairs that contain a six out of the 36 equally likely ordered pairs. (b) By the complement: compute the probability of no six at all and subtract from 1. Confirm both routes agree.",
          hint: "For (a), a six can appear on the first roll, the second, or both — count carefully. For (b), each roll must land on one of the five non-six faces.",
          solution: {
            approach: "Route (a) counts the union's pieces from the honest 36-pair list; route (b) counts the complement and subtracts — the routes must land on the same number.",
            steps: [
              { do: "Pairs with a six on roll one: 6 pairs; on roll two: 6 pairs; the double-six pair was just counted twice.", math: "6 + 6 − 1 = 11 pairs" },
              { do: "Direct answer.", math: "P(≥1 six) = 11/36 ≈ 0.306" },
              { do: "Complement: both rolls miss the six.", math: "P(no six) = (5/6) × (5/6) = 25/36" },
              { do: "Subtract.", math: "P(≥1 six) = 1 − 25/36 = 11/36 ✓" },
            ],
            answer:
              "Both routes give 11/36 ≈ 0.306 — and the direct route needed the addition rule (6 + 6 − 1) to avoid double-counting the (6, 6) pair, while the complement route needed only one multiplication. That asymmetry is why 'none' is the professional's favourite question.",
          },
        },
        {
          id: "sb-02-e2",
          tier: "intermediate",
          title: "Spam or 'free': the inbox table",
          prompt:
            "A spam filter analysed 500 emails: 100 were spam, 180 contained the word 'free', and 80 were spam emails that also contained 'free'. (a) Compute P(spam or contains 'free') for a randomly chosen email. (b) Compute the probability an email is neither spam nor contains 'free'. (c) Why does naive addition fail here in a way it would not for 'spam' and 'not spam'?",
          hint: "Build the three counts into the addition rule; for (c), ask whether the two events can co-occur.",
          solution: {
            approach: "Feed the three counts into the addition rule, take the complement for part (b), and name the overlap as the reason addition alone fails.",
            steps: [
              { do: "Apply the addition rule over the 500 emails.", math: "P(spam ∪ 'free') = (100 + 180 − 80)/500 = 200/500 = 0.40" },
              { do: "Complement for part (b).", math: "P(neither) = 1 − 0.40 = 0.60" },
              { do: "Part (c): spam and 'free' can co-occur — 80 emails do.", math: "overlap = 80 ≠ 0, so subtraction is mandatory" },
              { do: "Contrast: 'spam' and 'not spam' cannot co-occur, so for those two the rule collapses to plain addition.", math: "P(spam) + P(not spam) = 1" },
            ],
            answer:
              "P(spam or 'free') = 0.40 and P(neither) = 0.60. Naive addition would claim 0.56 (280/500) — an invented 80-email overlap. Only mutually exclusive events may be added raw, and 'spam' vs 'free' are anything but: the word is practically a spam signature.",
            check: {
              code: "spam, free, both, total = 100, 180, 80, 500\np_or = (spam + free - both) / total\nprint(f\"P(spam or 'free') = ({spam} + {free} - {both})/{total} = {p_or:.2f}\")\nprint(f\"P(neither) = {1 - p_or:.2f}\")\nprint(f\"naive addition would claim {(spam + free)/total:.2f}\")",
              output: "P(spam or 'free') = (100 + 180 - 80)/500 = 0.40\nP(neither) = 0.60\nnaive addition would claim 0.56",
            },
          },
        },
        {
          id: "sb-02-e3",
          tier: "advanced",
          title: "Two alert systems, two routes, one answer",
          prompt:
            "A service runs two independent alert systems. System A catches any outage with probability 0.99; system B with probability 0.98. An outage is detected if at least one system fires. (a) Compute P(at least one fires) with the addition rule (independence makes P(A and B) = 0.99 × 0.98). (b) Compute it again with the complement route: both systems stay silent. (c) Confirm the routes agree and explain in one sentence why they must.",
          hint: "Route (b): P(both silent) = (1 − 0.99) × (1 − 0.98) — the only way detection fails.",
          solution: {
            approach: "Compute the union both ways — addition with an independence-supplied intersection, and the complement of 'both silent' — and verify they agree, which is a structural identity rather than luck.",
            steps: [
              { do: "Independence gives the overlap.", math: "P(A ∩ B) = 0.99 × 0.98 = 0.9702" },
              { do: "Addition rule.", math: "P(A ∪ B) = 0.99 + 0.98 − 0.9702 = 0.9998" },
              { do: "Complement route: detection fails only if both sleep.", math: "P(silent) = 0.01 × 0.02 = 0.0002" },
              { do: "Subtract the failure from certainty.", math: "P(A ∪ B) = 1 − 0.0002 = 0.9998 ✓" },
            ],
            answer:
              "Both routes give 0.9998 — a two-minute outage per 10,000. They must agree because 'at least one fires' and 'both silent' are complements: the addition rule and the complement rule are two bookkeepings of the same partition of the sample space.",
            check: {
              code: "p_a, p_b = 0.99, 0.98\np_both = p_a * p_b\nunion_add = p_a + p_b - p_both\nunion_comp = 1 - (1 - p_a) * (1 - p_b)\nprint(f\"addition rule: 0.99 + 0.98 - 0.9702 = {union_add:.4f}\")\nprint(f\"complement:     1 - (0.01 x 0.02)  = {union_comp:.4f}\")\nprint(f\"routes agree: {abs(union_add - union_comp) < 1e-12}\")",
              output: "addition rule: 0.99 + 0.98 - 0.9702 = 0.9998\ncomplement:     1 - (0.01 x 0.02)  = 0.9998\nroutes agree: True",
            },
          },
        },
      ],

      quiz: [
        {
          id: "sb-02-q1",
          prompt: "In a standard 52-card deck, P(king or heart) equals:",
          options: [
            "17/52 — four kings plus thirteen hearts",
            "16/52 — the king of hearts was counted in both piles and must be given back once",
            "4/52 × 13/52 — the two events multiplied",
            "13/52 — hearts already include the king",
          ],
          correctIndex: 1,
          explanation:
            "The addition rule subtracts the intersection: 4/52 + 13/52 − 1/52 = 16/52. Without the subtraction you invent a seventeenth qualifying card out of the overlap — Ana, counted twice.",
        },
        {
          id: "sb-02-q2",
          prompt: "P(at least one six in two rolls of a fair die) is best computed as:",
          options: [
            "1/6 + 1/6 = 1/3, since each roll can deliver a six",
            "1 − (5/6)² = 11/36 — count the complement 'no six at all' and subtract from 1",
            "(1/6) × (1/6) = 1/36, since you need a six both times",
            "6/36, because six pairs out of 36 contain at least one six — wait, eleven do",
          ],
          correctIndex: 1,
          explanation:
            "'At least one' questions surrender to the complement: the only way to fail is for both rolls to miss, (5/6) × (5/6) = 25/36, leaving 11/36 ≈ 0.306. Direct counting works too — 6 + 6 − 1 pairs — but costs more bookkeeping.",
        },
        {
          id: "sb-02-q3",
          prompt: "Two events are mutually exclusive. What is P(A or B)?",
          options: [
            "P(A) + P(B) — the overlap is empty, so there is nothing to subtract",
            "P(A) + P(B) − P(A ∩ B), and here that changes the answer",
            "P(A) × P(B) — exclusivity means independence",
            "It cannot be computed from the given information",
          ],
          correctIndex: 0,
          explanation:
            "Mutually exclusive is the addition rule's special case: A ∩ B is empty, P(A ∩ B) = 0, and the subtraction vanishes. Careful — exclusivity is about adding, never about multiplying; it is not independence (sb-03 makes that distinction expensive to confuse).",
        },
      ],

      misconceptions: [
        {
          myth: "You can always add probabilities of two events to get the probability that either happens.",
          why: "Adding feels like the natural meaning of 'or', and it works in the mutually exclusive cases people meet first.",
          reality:
            "Adding double-counts the overlap. The addition rule subtracts P(A ∩ B) precisely to return the double-counted members — and dashboard metrics summed across overlapping segments commit this error in production.",
        },
        {
          myth: "Mutually exclusive and independent mean roughly the same thing.",
          why: "Both sound like 'separate', so the two words blur into one vague idea of apartness.",
          reality:
            "They are nearly opposites. Mutually exclusive events cannot happen together; independent events can, with no effect on each other's probabilities. sb-03 makes the difference exact — and marks it as one of the most-failed distinctions on any probability exam.",
        },
        {
          myth: "The complement rule is a minor technicality compared to the addition rule.",
          why: "The addition rule has the famous formula shape; 'one minus' looks too small to matter.",
          reality:
            "The complement rule is the most-used trick in practical probability: 'at least one' questions, uptime reporting, and error budgets all collapse from painful enumerations to one subtraction. Small formula, enormous leverage.",
        },
      ],

      takeaways: [
        "P(Aᶜ) = 1 − P(A): when 'at least one' hurts, count 'none' and subtract.",
        "P(A ∪ B) = P(A) + P(B) − P(A ∩ B): add the lists, return the double-counted overlap.",
        "Mutually exclusive events are the special case with an empty overlap — plain addition, and only then.",
        "Real events overlap constantly (late AND wrong, spam AND 'free'); ask 'can these co-occur?' before adding anything.",
        "Summed segment counts on dashboards are the addition rule failing in production — count distinct, or subtract the intersection.",
      ],
    },
    // =========================================================================
    // sb-03 — CONDITIONAL PROBABILITY
    // =========================================================================
    {
      slug: "sb-03",
      title: "Conditional Probability",
      minutes: 30,
      summary:
        "New information shrinks the world you count in. The conditional formula, the multiplication chain, and the two confusions — reversed conditionals, and independence mistaken for exclusivity.",
      objectives: [
        "Read conditional probabilities from a table in both directions — and never confuse the two directions",
        "Apply P(A|B) = P(A∩B)/P(B) and explain the denominator as 'the shrunken world'",
        "Chain conditions with the multiplication rule P(A∩B) = P(A) × P(B|A)",
        "Define independence as P(A|B) = P(A) and state, twice, why it is not mutual exclusivity",
      ],
      prerequisites: ["sb-02"],

      analogy: {
        scene:
          "At the vet's morning clinic, the waiting room holds a mixture of dogs and cats. The receptionist knows that about a third of all morning patients are anxious — whining, flattened ears, the works. But she also knows something the raw number hides: among the cats, the anxious share is far higher, and among the dogs, far lower. 'A third of everyone' and 'most of the cats' are both true, both useful, and completely different numbers — because the second one counts inside a smaller, quieter room.",
        bridge:
          "That smaller room is the whole idea. Conditioning means shrinking the world you count in: throw out everyone the new information rules out, then compute shares within what remains. This lesson builds the formula for that move, chains several conditions together, and untangles the two confusions that make conditional probability the most-misread tool in the subject.",
      },

      intuition: [
        "Every proportion hides a world it was computed in. '32 of 200 visitors bought' is a share of all visitors. But the moment you learn a visitor was on a phone, the honest question becomes 'what share of the 120 mobile visitors bought?' — a different room, a different denominator, a different answer: 24 of the 120. Nothing about the visitors changed; only the world you count in shrank. Conditional probability is nothing more than this move, done with discipline: keep the row or column you learned about, and forget the rest exists.",
        "The two directions of a conditional are different numbers, and confusing them is the most expensive habit in applied reasoning. Among mobile visitors, the share who bought is 24/120 = 20%. Among buyers, the share who were on mobile is 24/32 = 75%. Same 24 people — different room. A marketing slide that says '75% of buyers are mobile' is not evidence that 'mobile buys at 75%' — those are P(mobile|bought) and P(bought|mobile), and mixing them up is exactly the confusion that turns accurate medical tests into wrong diagnoses in sb-04.",
        "Conditions also chain. The probability of reaching the end of a funnel is the probability of the first step, times the probability of the second step given the first, times the third given the first two — each stage counted inside the world of everyone who made it that far. Drawing cards without replacement makes the chaining visible: after the first ace leaves the deck, the second draw's world has 51 cards and 3 aces, so P(two aces) = (4/52) × (3/51). The deck does not remember; it is merely smaller — and that, in one image, is what conditioning does to any sample space.",
        "Finally, the word that names when conditioning does nothing. If the share of buyers is the same inside the mobile room as in the whole building — 20% both inside and out — then knowing 'mobile' told you nothing about buying, and the two events are independent. Independence is the absence of information flow. Contrast the events 'on mobile' and 'on desktop': those cannot co-occur at all, so knowing one happened tells you everything about the other — it did not. Mutually exclusive events are the opposite of independent, a distinction worth saying twice because exams and meeting rooms both fail it constantly.",
      ],

      terminology: [
        {
          term: "Conditional probability",
          symbol: "P(A|B)",
          plain: "the share of A inside the world where B already happened — read the bar as 'given'.",
          formal: "P(A|B) = P(A ∩ B)/P(B), defined when P(B) > 0: the probability of A computed with B as the new sample space.",
        },
        {
          term: "Joint probability",
          symbol: "P(A∩B)",
          plain: "the chance of both, counted in the full original world.",
          formal: "The probability that A and B occur together; the numerator of every conditional probability.",
        },
        {
          term: "Multiplication rule",
          symbol: "P(A∩B)",
          plain: "the chain: the chance of both is the first step times the second step given the first.",
          formal: "P(A ∩ B) = P(A) × P(B|A) = P(B) × P(A|B); iterating gives chain probabilities for multi-stage processes.",
        },
        {
          term: "Independent events",
          plain: "knowing one happened changes nothing about the other — the small room has the same share as the whole building.",
          formal: "Events with P(A|B) = P(A) (equivalently P(A∩B) = P(A)P(B)); information about one carries no information about the other.",
        },
        {
          term: "Marginal probability",
          plain: "the share in the whole world, ignoring any conditions — the table's edge totals.",
          formal: "The unconditional probability of an event, obtained by summing the joint probabilities over the conditioned variable's values.",
        },
      ],

      visuals: [
        {
          kind: "figure",
          spec: {
            svg: venn(
              [
                { label: "Mobile (120)", x: 225, y: 165, r: 125, color: "#7c3aed" },
                { label: "Bought (32)", x: 335, y: 165, r: 85, color: "#059669" },
              ],
              "Condition on mobile and the universe shrinks from 200 to 120: P(buy | mobile) = lens 24 / mobile circle 120 = 0.20. Desktop-land no longer counts.",
            ),
            caption:
              "The shrunken world. Before the conditioning, buyers were 32 of 200 (16%); inside the mobile circle they are 24 of 120 (20%). The desktop visitors have not changed — they have simply left the arithmetic.",
            alt: "Two overlapping circles, Mobile (120 visitors) and Bought (32 buyers), with the overlap of 24 mobile buyers; the caption explains that conditioning on mobile shrinks the denominator from 200 to 120.",
          },
        },
        {
          kind: "lab",
          lab: "probability",
          title: "Coin, dice and urn experiments: conditional shares after each draw",
        },
      ],

      derivation: {
        title: "P(A|B) from a table of 200 website visitors — both directions",
        intro:
          "Conditional probability is usually handed over as a formula. Here it is instead grown out of one table of last Tuesday's traffic, computed the way an analyst actually would — and the formula falls out of the arithmetic.",
        steps: [
          {
            do: "Write the honest table: 200 visitors — 120 on mobile (24 of them bought), 80 on desktop (8 bought).",
            math: "bought = 24 + 8 = 32 of 200",
            why: "The table is the sample space sb-01 demanded, now with a second characteristic attached to every visitor.",
          },
          {
            do: "Answer 'what share of mobile visitors bought?' by shrinking the world: count only the mobile room.",
            math: "P(bought | mobile) = 24/120 = 0.20",
          },
          {
            do: "Rewrite the same answer over the full 200 — the world-size cancels.",
            math: "P(bought | mobile) = (24/200)/(120/200) = P(bought ∩ mobile)/P(mobile)",
            why: "Dividing 24 by 200 and 120 by 200 changes nothing about their ratio; this line is the conditional formula, discovered rather than decreed.",
          },
          {
            do: "Now the other direction: among buyers, what share were mobile?",
            math: "P(mobile | bought) = 24/32 = 0.75",
          },
          {
            do: "Compare the two directions and the marginal — three different numbers from one table.",
            math: "0.20 vs 0.75 vs 0.16 — same 24 people, three different rooms",
          },
        ],
        result:
          "P(A|B) = P(A∩B)/P(B): the joint probability divided by the condition's probability. Reverse the letters and the answer changes — 20% of mobile visitors buy, 75% of buyers are mobile, and both differ from the 16% marginal.",
      },

      examples: [
        {
          title: "Example 1 — One table, three rooms",
          problem:
            "Last Tuesday a site logged 200 visitors: 120 arrived on mobile phones (24 bought) and 80 on desktop (8 bought). Compute (a) P(bought | mobile), (b) P(mobile | bought), (c) P(bought), and say in one sentence each what the numbers mean.",
          steps: [
            { do: "Room 1: the mobile visitors.", math: "P(bought | mobile) = 24/120 = 0.20" },
            { do: "Room 2: the buyers.", math: "P(mobile | bought) = 24/32 = 0.75" },
            { do: "Room 3: everyone.", math: "P(bought) = 32/200 = 0.16" },
            { do: "Read them honestly: one in five phone visitors buys; three quarters of buyers were on phones; overall, one in six visitors buys.", math: "0.20 vs 0.75 vs 0.16" },
          ],
          answer:
            "The three numbers are all true and all different: mobile converts at 20% (better than desktop's 8/80 = 10%), buyers are 75% mobile (because most traffic is mobile), and the site-wide conversion is 16%. No slide should ever quote one of these while the audience hears another.",
        },
        {
          title: "Example 2 — Two aces: the multiplication chain",
          problem:
            "You draw two cards from a well-shuffled deck without replacing the first. What is the probability both are aces? Chain the conditions rather than counting 2,652 pairs.",
          steps: [
            { do: "First card: 4 aces among 52.", math: "P(first ace) = 4/52 = 1/13" },
            { do: "Given the first was an ace, the world shrinks: 51 cards, 3 aces.", math: "P(second ace | first ace) = 3/51 = 1/17" },
            { do: "The chain multiplies.", math: "P(both aces) = (4/52) × (3/51) = 12/2652" },
            { do: "Simplify.", math: "= 1/221 ≈ 0.0045" },
          ],
          answer:
            "About one chance in 221 — 0.0045. The second factor is a conditional probability in plain sight: the deck the second card draws from is the first card's aftermath. Every without-replacement problem is a chain of shrinking worlds.",
          check: {
            code: "from fractions import Fraction\n\np = Fraction(4, 52) * Fraction(3, 51)\nprint(f\"(4/52) x (3/51) = {p} = {float(p):.6f}\")\nprint(f\"1/221 = {float(Fraction(1, 221)):.6f} — same number, exact arithmetic, no rounding\")",
            output: "(4/52) x (3/51) = 1/221 = 0.004525\n1/221 = 0.004525 — same number, exact arithmetic, no rounding",
            note: "The fractions module keeps the arithmetic exact: the chained product is exactly 1/221, about 0.004525 — roughly once in 221 such draws.",
          },
        },
      ],

      programming: {
        intro:
          "The 200-visitor table as executable data: build the four cells as a list of labelled rows, then compute every conditional in the lesson from it — both directions, the marginal, and the independence check, all by counting. When the table is a list, 'given' literally means filtering the list.",
        code: "ROWS = [(\"mobile\", True)] * 24 + [(\"mobile\", False)] * 96 + [(\"desktop\", True)] * 8 + [(\"desktop\", False)] * 72\nmobile = [r for r in ROWS if r[0] == \"mobile\"]\nbuyers = [r for r in ROWS if r[1]]\nmb = [r for r in ROWS if r[0] == \"mobile\" and r[1]]\nN = len(ROWS)\nprint(f\"{N} visitors: {len(mobile)} mobile, {N - len(mobile)} desktop, {len(buyers)} bought\")\nprint(f\"P(buy | mobile)  = {len(mb)}/{len(mobile)} = {len(mb)/len(mobile):.2f}\")\nprint(f\"P(mobile | buy)  = {len(mb)}/{len(buyers)} = {len(mb)/len(buyers):.2f}\")\nprint(f\"P(buy) marginal  = {len(buyers)}/{N} = {len(buyers)/N:.2f}\")\nprint(f\"P(buy | desktop) = {len(buyers)-len(mb)}/{N-len(mobile)} = {(len(buyers)-len(mb))/(N-len(mobile)):.2f}\")\nprint(f\"independent? {abs(len(mb)/len(mobile) - len(buyers)/N) < 1e-9} (0.20 vs 0.16 — knowing 'mobile' moves the odds)\")",
        output: "200 visitors: 120 mobile, 80 desktop, 32 bought\nP(buy | mobile)  = 24/120 = 0.20\nP(mobile | buy)  = 24/32 = 0.75\nP(buy) marginal  = 32/200 = 0.16\nP(buy | desktop) = 8/80 = 0.10\nindependent? False (0.20 vs 0.16 — knowing 'mobile' moves the odds)",
        explanation: [
          "Filtering the ROWS list is conditioning made literal: the mobile room is just the rows that survive the filter, and every conditional in the lesson is a count over a filtered list.",
          "The last line runs the independence test: P(buy | mobile) = 0.20 against the marginal 0.16 — different numbers, so the events are not independent; device genuinely moves buying odds.",
          "The same three numbers keep their discipline here as in Example 1: 0.20 (mobile room), 0.75 (buyer room), 0.16 (whole site) — one table, three honest answers to three different questions.",
        ],
      },

      practiceConnection: {
        title: "Every funnel is a chain of conditionals",
        body: [
          "Product analytics is built out of conditional probabilities wearing operational names. 'Conversion rate' is P(bought | visited) — or P(bought | clicked), or P(bought | added-to-cart), and the specific room is the whole meaning. Funnel tools chain these exactly as the multiplication rule prescribes: each step's rate is computed among the survivors of the previous step, which is why a funnel's end-to-end rate is a product of conditionals, never a product of marginals.",
          "Segment analysis is where the reversed-conditional bug pays its rent. '80% of power users used feature X' does not mean 'feature X makes power users' — P(X | power) is not P(power | X). A/B test readouts (Part D) formalize the fix; medical test interpretation (sb-04) and fraud alert triage make the same confusion life-changingly expensive. The discipline this lesson installs — name the room before quoting the share — is the same one se-01 will turn into a whole worldview.",
        ],
        usedBy: ["funnel conversion reporting", "segment analysis in product analytics", "medical test sensitivity and specificity", "ad click-through rates (P(click | shown))", "A/B test result readouts (Part D)"],
      },

      exercises: [
        {
          id: "sb-03-e1",
          tier: "beginner",
          title: "The desktop room",
          prompt:
            "Using the same 200-visitor table from this lesson (120 mobile: 24 bought; 80 desktop: 8 bought), compute P(bought | desktop) and P(desktop | bought). Then state in one sentence why these two numbers are different, naming each one's room.",
          hint: "One fraction has the 80 desktop visitors on the bottom; the other has the 32 buyers.",
          solution: {
            approach: "Name each room before touching the numbers: the desktop room has 80 people, the buyer room has 32 — each conditional divides the same 8 by a different world.",
            steps: [
              { do: "Desktop room: 8 of the 80 desktop visitors bought.", math: "P(bought | desktop) = 8/80 = 0.10" },
              { do: "Buyer room: 8 of the 32 buyers were on desktop.", math: "P(desktop | bought) = 8/32 = 0.25" },
              { do: "The rooms are different worlds, so the shares differ.", math: "0.10 is about desktop visitors; 0.25 is about buyers" },
            ],
            answer:
              "P(bought | desktop) = 0.10 — desktop visitors convert at one in ten. P(desktop | bought) = 0.25 — a quarter of buyers used desktop. Same 8 people, different denominators: the first sentence is advice about desktop traffic, the second is a demographic fact about customers.",
          },
        },
        {
          id: "sb-03-e2",
          tier: "intermediate",
          title: "Pricing a funnel with the chain rule",
          prompt:
            "An ad campaign's funnel: of the people who see an ad, 35% click it; of those who click, 12% go on to purchase. (a) What is the probability that a person who sees the ad both clicks and purchases? (b) Out of 100,000 ad views, how many clicks and how many purchases does the chain predict? (c) Why is multiplying 0.35 × 0.12 legitimate here but 'multiply two marginals' is generally not?",
          hint: "12% is already conditional — it is measured among clickers, not among everyone who saw the ad.",
          solution: {
            approach: "Recognize each factor's room: 0.35 lives in the seen-ad world, 0.12 in the clicked world — a conditional chain, which is exactly what the multiplication rule joins.",
            steps: [
              { do: "Name the factors.", math: "P(click | view) = 0.35,   P(buy | click) = 0.12" },
              { do: "Chain them.", math: "P(click ∩ buy | view) = 0.35 × 0.12 = 0.042" },
              { do: "Scale to 100,000 views.", math: "clicks ≈ 35,000;   purchases ≈ 4,200" },
              { do: "Part (c): each factor is conditional on the previous step — the second is measured inside clickers.", math: "chain factors are conditional, not marginal" },
            ],
            answer:
              "A viewer has a 4.2% chance of clicking and buying: 100,000 views should yield about 35,000 clicks and 4,200 purchases. The multiplication is legitimate because 12% is P(buy | click), measured in the clicker room — had we used the site-wide purchase rate instead, we would be pricing a different, imaginary funnel.",
            check: {
              code: "p_click, p_buy = 0.35, 0.12\np_both = p_click * p_buy\nprint(f\"P(click then buy | one view) = 0.35 x 0.12 = {p_both:.4f}\")\nprint(f\"per 100,000 views: {100_000*p_click:.0f} clicks, {100_000*p_both:.0f} purchases\")",
              output: "P(click then buy | one view) = 0.35 x 0.12 = 0.0420\nper 100,000 views: 35000 clicks, 4200 purchases",
            },
          },
        },
        {
          id: "sb-03-e3",
          tier: "advanced",
          title: "Independent, exclusive, or neither",
          prompt:
            "Two events A and B in the same experiment have P(A) = 0.30 and P(B) = 0.40. Compute P(A ∩ B) and P(A|B) under two different assumptions: (a) A and B are independent; (b) A and B are mutually exclusive. Then answer: can two events with positive probabilities be both independent and mutually exclusive at once? Justify with your numbers.",
          hint: "Independence supplies P(A∩B) = P(A)P(B); exclusivity supplies P(A∩B) = 0. Watch what each does to P(A|B).",
          solution: {
            approach: "Run each assumption through the same two computations and compare the conditional that comes out — the contrast between 0.30 and 0 is the entire lesson.",
            steps: [
              { do: "Assume independence: the joint factors.", math: "P(A∩B) = 0.30 × 0.40 = 0.12,   P(A|B) = 0.12/0.40 = 0.30 = P(A)" },
              { do: "Assume exclusivity: the joint is empty.", math: "P(A∩B) = 0,   P(A|B) = 0/0.40 = 0 ≠ 0.30" },
              { do: "Read the contrast: independence leaves the conditional untouched; exclusivity crushes it to zero.", math: "0.30 vs 0.00" },
              { do: "Both at once would need P(A∩B) = P(A)P(B) and P(A∩B) = 0 — impossible unless one probability is zero.", math: "0.12 ≠ 0" },
            ],
            answer:
              "Independent: joint 0.12, P(A|B) = 0.30. Exclusive: joint 0, P(A|B) = 0. The two assumptions cannot hold together for positive-probability events — exclusivity is maximal dependence (knowing B happened proves A did not), the exact opposite of independence's 'knowing B changes nothing'.",
            check: {
              code: "p_a, p_b = 0.30, 0.40\nprint(f\"independent:       P(A and B) = 0.30 x 0.40 = {p_a*p_b:.2f}, P(A|B) = {p_a*p_b/p_b:.2f} = P(A)\")\nprint(f\"mutually exclusive: P(A and B) = 0,  P(A|B) = 0.00, which is NOT {p_a:.2f}\")",
              output: "independent:       P(A and B) = 0.30 x 0.40 = 0.12, P(A|B) = 0.30 = P(A)\nmutually exclusive: P(A and B) = 0,  P(A|B) = 0.00, which is NOT 0.30",
            },
          },
        },
      ],

      quiz: [
        {
          id: "sb-03-q1",
          prompt: "From the table (120 mobile visitors, 24 of whom bought): P(bought | mobile) equals:",
          options: [
            "24/200 = 0.12 — the share of all visitors who are mobile buyers",
            "24/120 = 0.20 — the share of buyers inside the mobile room",
            "24/32 = 0.75 — the share of mobile users among buyers (the reversed conditional)",
            "32/200 = 0.16 — the site-wide conversion rate",
          ],
          correctIndex: 1,
          explanation:
            "The bar means 'given mobile', so the denominator is the mobile room: 24 buyers among 120 mobile visitors = 0.20. The other options are the joint, the reversed conditional, and the marginal — three different questions.",
        },
        {
          id: "sb-03-q2",
          prompt: "Knowing that B happened leaves P(A|B) exactly equal to P(A). The two events are:",
          options: [
            "Mutually exclusive",
            "Independent — the small room has the same share as the whole building",
            "Complements of each other",
            "Impossible",
          ],
          correctIndex: 1,
          explanation:
            "That equality is the definition of independence: information about B carries no information about A. It is a statement about unchanged shares, not about events failing to co-occur.",
        },
        {
          id: "sb-03-q3",
          prompt: "Two mutually exclusive events each have positive probability. Knowing B occurred, what is P(A|B)?",
          options: [
            "P(A) — exclusivity implies independence",
            "0 — B's occurrence rules A out entirely, which is the strongest possible dependence",
            "P(A) × P(B)",
            "It equals 1",
          ],
          correctIndex: 1,
          explanation:
            "If A and B cannot happen together, then inside B's room A never occurs: P(A|B) = 0, as far from P(A) as a conditional can get. Mutually exclusive events with positive probabilities are never independent — said twice in the lesson because it is failed twice in every exam.",
        },
      ],

      misconceptions: [
        {
          myth: "P(A|B) and P(B|A) are the same thing with the letters rearranged.",
          why: "Both read as 'the probability of one given the other', and in everyday speech 'given' is symmetric.",
          reality:
            "They divide the same joint by different worlds: 20% of mobile visitors buy, but 75% of buyers are mobile. Confusing the directions turns accurate tests into wrong diagnoses — sb-04 is this error at hospital scale.",
        },
        {
          myth: "Independent means the same as mutually exclusive.",
          why: "Both words evoke separateness, and intro courses often teach exclusivity first with dice that cannot show two faces at once.",
          reality:
            "They are near-opposites. Independence means the small room's share matches the whole building's; exclusivity means one room erases the other entirely. Exclusive positive-probability events are maximally dependent.",
        },
        {
          myth: "A high conditional like P(buy | saw-ad) proves the ad caused the purchase.",
          why: "The conditional is a share, and shares feel like evidence of influence.",
          reality:
            "A conditional describes a room, not a mechanism. Causation needs comparisons (Part D's A/B tests) — the ad audience and a matched audience that did not see it. The number names co-occurrence; the experiment names the cause.",
        },
      ],

      takeaways: [
        "Conditioning shrinks the world: keep the room you learned about, and compute shares only inside it.",
        "P(A|B) = P(A∩B)/P(B) — joint over condition; reversing the letters changes the answer (0.20 vs 0.75).",
        "Chains multiply conditionals: P(both aces) = (4/52) × (3/51) — each stage's world is the previous stage's aftermath.",
        "Independence is P(A|B) = P(A): knowing B moves nothing.",
        "Mutually exclusive is not independent — it is dependence at its maximum; say it twice, test it once.",
      ],
    },
    ...fragB2,
    ...fragB3,
    ...fragB4,
  ],
  assessment: fragBAssessment,
  workshop: fragBWorkshop,
};
