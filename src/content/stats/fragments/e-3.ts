/**
 * PART E — BAYES AND HONEST INFERENCE, fragment 3 (chunk SC-E3): lessons se-05, se-06.
 *
 * se-05 isolates the column every Bayesian update in this part has been
 * multiplying: the likelihood — a curve over candidate parameter values,
 * ranking each by how well it makes the observed data expected. Its peak is
 * the maximum likelihood estimate: k/n for a coin, the sample mean for a
 * normal centre, sd-08's least-squares line under normal scatter. Likelihood
 * ratios get their name as se-01's evidence engine, and the lesson is honest
 * about what the peak is NOT: not a probability of the parameter, not
 * automatically unbiased, not cautious on tiny samples.
 *
 * se-06 lets the data replay its own lottery: if the change does nothing,
 * the group labels are decoration — shuffle them, recompute the difference,
 * and count how many re-deals look as dramatic as the real one. The 4-vs-4
 * exhaustive walk (all 70 assignments, p = 4/70), exchangeability as the one
 * assumption, sc-08's bootstrap returning with its full inference license
 * (percentile intervals for medians and other formula-free statistics), and
 * the honest chooser: t when its assumptions hold, permutation when in
 * doubt, bootstrap for "how much", not "whether".
 *
 * Every Python output below is the real stdout of the snippet, produced by
 * running it on CPython (chunk-protocol amendment to the master brief).
 */
import type { StatLesson } from "@/lib/statscourse/types";
import { flowDiagram } from "@/lib/mathcourse/svgfig";

export const fragE3: StatLesson[] = [
    // =========================================================================
    // se-05 — LIKELIHOOD AND MAXIMUM LIKELIHOOD
    // =========================================================================
    {
      slug: "se-05",
      title: "Likelihood and Maximum Likelihood",
      minutes: 35,
      summary:
        "Every Bayesian update in this part multiplied two columns: what you already believed, and what the data said. Today the second column gets a lesson of its own — the likelihood, a curve over candidate explanations ranked by how well each makes THIS data expected — and the estimate that lives at its peak: the maximum likelihood estimate, the engine underneath least squares, spam filters, and half of machine learning.",
      objectives: [
        "Explain the likelihood L(θ) = P(data | θ) as a ranking of parameter values by how well they explain the observed data — and say why it is not a probability over those values",
        "Find a maximum likelihood estimate by grid search and by calculus, showing the MLE of a coin's heads-chance is the observed head rate k/n",
        "Show that the sample mean is the MLE of a normal centre, and that sd-08's least-squares line is the MLE of its coefficients under normal scatter",
        "Use likelihood ratios as evidence weights — the engine se-01's posterior odds ran on, now named",
        "State what the MLE is not: not the most probable parameter value (that needs a prior), and not automatically unbiased (the ÷n spread estimate slants low)",
      ],
      prerequisites: ["se-04"],

      analogy: {
        scene:
          "A long-haul driver, Mara, crosses the Nullarbor at night with the horizon's only radio station fading in and out of the speaker. She has never seen the transmitter — it sits somewhere out in three hundred kilometres of saltbush — and she does not need to see it. The voice turns to static, and she nudges the dial until the words come back. At most positions the announcer drowns; along one stretch of the dial he snaps into focus, clearest at one exact spot. She marks that spot in grease pencil. Ten kilometres on, the signal drifts and she hunts again — each night's clearest spot is her only witness to where the tower stands, and the width of the clear stretch tells her how much to trust any single grease-pencil mark.",
        bridge:
          "The dial is a candidate explanation, the static is chance, and the clarity is the likelihood: how well each dial position makes tonight's signal expected. Statisticians tune the same way — turn to every candidate value, listen to how well it explains the data in hand, and mark the clearest point. That mark is today's headline: the maximum likelihood estimate.",
      },

      intuition: [
        "Every question you have met so far ran in one direction: given the truth, what should you expect? Part B's coins and dice, Part C's sample means, se-02's grid tables — all started from a known or hypothesised world and asked what data it would produce. Today the question turns around, the way a detective turns a case: given the data I am actually holding, which world would have made THIS data most expected? Take the unknown number — a coin's heads-chance, a delivery fleet's average time — and walk it across its whole range like a hand on a dial. At each position, score it: if this were the truth, how expected is exactly what I observed? Line the scores up and you have a curve. The word for that curve arrives later in the lesson; the move itself is just listening to the dial.",
        "The peak of the curve is the candidate that makes the observed data most expected, and for the questions you have already learned to ask, the peak has a familiar face. A coin that came up heads 7 times in 10: no heads-chance explains that result better than 0.70 — the derivation below crowns it with three lines of algebra. A pile of delivery times with a bell-shaped spread: no centre explains the data better than the sample mean. And the curve does more than crown a winner. Its shape ranks EVERY candidate, and how steeply it falls away from the peak says how firmly the data separates the contenders. A curve that stays high across a wide stretch means many worlds explain the data almost equally well; a sharp spike means one world explains it far better than the rest. More data does not move a well-placed peak — it steepens the falls around it.",
        "Now look back at se-02's grid table, because today's curve was hiding in it the whole time. Every update in this part multiplied two columns: a prior column (what you believed) and a data column (what the evidence said). The grid method scored each candidate heads-chance by prior × data-column and normalised. Freeze that table, delete the prior column, and what remains — the data column alone, drawn as a curve — is today's likelihood. Two consequences fall out. Multiply the likelihood by a flat, no-opinion prior and the Bayesian peak lands exactly on today's peak: for a coin, se-04's Beta posterior under a flat prior is Beta(k+1, n−k+1), whose highest point is exactly k/n. And se-01's engine — posterior odds = prior odds × evidence weight — has been running on ratios of points along this curve all along. The evidence weight has a name now: a likelihood ratio.",
        "Be honest about what the peak is not, because this is where the word traps people. The peak is not 'the most probable value of the parameter'. A ranking of explanations is not a belief about them: to say 'the heads-chance is probably near 0.7' you need the prior column back — that is the entire Bayesian half of this part, and it is why se-01 insisted on stating priors out loud. The peak also arrives with no caution built in. A coin that shows 0 heads in 3 flips crowns p = 0 flatly — 'this coin never lands heads' — a degenerate estimate from a tiny sample, cured only by more data or by the pooling that se-04's priors provide. And peaks can be biased in quieter ways: the value of a spread that makes the data most expected divides by n and slants low in small samples — Part C's s, with its ÷(n−1), exists precisely to correct that slant. The peak is the data's own opinion, summarised with nothing added.",
      ],

      terminology: [
        {
          term: "Likelihood",
          symbol: "L(θ)",
          plain: "A score for each candidate explanation: how expected THIS exact data would be if that candidate were the truth.",
          formal: "L(θ) = P(data | θ), read as a function of the parameter θ with the observed data held fixed; it ranks parameter values by how well they explain the observed data, and its total over θ need not be 1.",
        },
        {
          term: "Maximum likelihood estimate",
          symbol: "θ̂",
          plain: "The candidate whose score is highest — the dial position where tonight's signal comes in clearest.",
          formal: "The value θ̂ = argmax L(θ) that maximizes the likelihood of the observed data; 'argmax' names the LOCATION of a curve's peak, not its height — the MLE is a candidate value, not a confidence.",
        },
        {
          term: "Log-likelihood",
          symbol: "ℓ(θ)",
          plain: "The same ranking re-expressed so arithmetic can handle it: multiplying many small numbers becomes adding a few logs.",
          formal: "ℓ(θ) = ln L(θ); because ln is strictly increasing, ℓ and L peak at exactly the same θ, while products of probabilities become sums and differences of likelihoods become differences of logs.",
        },
        {
          term: "Likelihood ratio",
          symbol: "LR",
          plain: "How many times more expected one candidate makes the data than another — the evidence weight.",
          formal: "LR = L(θ₁) ÷ L(θ₀) for two candidate values of the same parameter; the multiplier in se-01's posterior odds = prior odds × LR, in which shared constants (like the count of orderings) cancel.",
        },
        {
          term: "Normal errors",
          symbol: "ε",
          plain: "The scatter around a line, assumed bell-shaped and the same width everywhere — the assumption hiding inside least squares.",
          formal: "The model in which residuals around a fitted line are independent draws from one normal distribution with mean 0 and spread σ; under it, the least-squares fit and the maximum likelihood fit crown the same line.",
        },
      ],

      visuals: [
        {
          kind: "graph",
          spec: {
            xMin: 0,
            xMax: 1,
            yMin: 0,
            yMax: 0.3,
            curves: [
              {
                expr: "120 * (x**7) * ((1-x)**3)",
                label: "L(p): 7 heads in 10 flips",
                color: "#0ea5e9",
              },
              {
                expr: "38760 * (x**14) * ((1-x)**6)",
                label: "L(p): 14 heads in 20 flips",
                color: "#dc2626",
              },
            ],
            points: [{ x: 0.7, y: 0.267, label: "peak 0.267" }],
            vLines: [{ x: 0.7, label: "p̂ = 0.70", dashed: true }],
            caption:
              "Two likelihood curves, one peak location. Blue scores every heads-chance p by how expected 'exactly 7 heads in 10' is under it; red does the same for 14 heads in 20. Both peak at p̂ = 0.70 — the observed head rate is always the MLE. Red's peak is lower (one exact count gets less likely as n grows) but its falls are steeper: at p = 0.50 blue still holds 44% of its peak height, red only 19%. More data does not move the peak; it steepens the falls around it — the same sharpening se-02's grids showed as n grew. The MLE is the peak's LOCATION, never its height.",
          },
        },
      ],

      derivation: {
        title: "The MLE of a coin's heads-chance: logs, a derivative, p̂ = k/n",
        intro:
          "Seven heads in ten flips. Which heads-chance makes THAT result most expected? Three moves of algebra crown the winner — and the winner has a face you have already met.",
        steps: [
          {
            do: "Write the score for one candidate p: the chance of exactly 7 heads in 10 flips.",
            math: "L(p) = 120 · p⁷ · (1−p)³",
            why: "The ordering count C(10,7) = 120 is the same constant for every p, so it cannot move the peak — kept only so each value is a true probability of the data.",
          },
          {
            do: "Swap to the log scale: same ranking, friendlier arithmetic.",
            math: "ℓ(p) = ln 120 + 7·ln p + 3·ln(1−p)",
            why: "ln turns the product into a sum and is strictly increasing, so the peak's location is untouched.",
          },
          {
            do: "Differentiate and set the slope to zero — the peak's signature.",
            math: "dℓ/dp = 7/p − 3/(1−p) = 0",
          },
          {
            do: "Clear the fractions.",
            math: "7(1−p) = 3p  →  7 = 10p",
            why: "Multiply both sides by p(1−p), which is positive on (0,1), so nothing flips.",
          },
          {
            do: "Solve — and check it is a peak, not a valley.",
            math: "p̂ = 7/10 = 0.70,  with d²ℓ/dp² = −7/p² − 3/(1−p)² < 0",
            why: "The second derivative is negative everywhere on (0,1): the curve is everywhere bending downward, so the single stationary point is the maximum.",
          },
          {
            do: "Generalize to k heads in n flips — the letters change, the algebra does not.",
            math: "ℓ = k·ln p + (n−k)·ln(1−p)  →  k/p = (n−k)/(1−p)  →  p̂ = k/n",
          },
        ],
        result:
          "The heads-chance that makes the observed data most expected is the observed head rate itself: p̂ = k/n. Seven heads in ten crowns p = 0.70 — and no candidate, 0.50 included, makes that data more expected.",
      },

      examples: [
        {
          title: "Example 1 — Seven of ten: the crown, and the evidence against a fair coin",
          problem:
            "A coin lands heads 7 times in 10. (a) Which heads-chance makes this exact result most expected? (b) How many times more expected is your answer than a fair coin? (c) What happens to that evidence weight when the same 70% rate is observed over 20 flips (14 of 20)?",
          steps: [
            { do: "The crown, from the derivation:", math: "p̂ = k/n = 7/10 = 0.70" },
            { do: "Score both candidates on the log scale (the constant 120 cancels in any comparison):", math: "ℓ(0.70) = 7·ln 0.70 + 3·ln 0.30 = −6.1086" },
            { do: "The fair coin's score on the same data:", math: "ℓ(0.50) = 7·ln 0.50 + 3·ln 0.50 = −6.9315" },
            { do: "The evidence weight is the exponentiated gap:", math: "L(0.70)/L(0.50) = e^(−6.1086+6.9315) = e^0.8229 ≈ 2.28" },
            { do: "Double the data at the same rate and recompute:", math: "ℓ(0.70) = −12.2173, ℓ(0.50) = −13.8629  →  ratio ≈ 5.18" },
          ],
          answer:
            "p̂ = 0.70, the observed head rate. A 70% coin makes this exact result 2.28 times more expected than a fair coin; at 14 of 20 the same comparison grows to 5.18 times. Evidence compounds as data accumulates — the peak stays put while the rivals fall away, and those multipliers are precisely the evidence weights se-01's engine multiplies into prior odds.",
          check: {
            code: "import math\n\ndef loglik(p, k, n):\n    return k * math.log(p) + (n - k) * math.log(1 - p)\n\nfor k, n in [(7, 10), (14, 20)]:\n    ll_hat = loglik(k / n, k, n)\n    ll_fair = loglik(0.5, k, n)\n    print(f\"{k:2d} heads in {n:2d}: loglik at MLE {ll_hat:7.4f}, at 0.50 {ll_fair:7.4f}, ratio {math.exp(ll_hat - ll_fair):.2f}x\")",
            output: " 7 heads in 10: loglik at MLE -6.1086, at 0.50 -6.9315, ratio 2.28x\n14 heads in 20: loglik at MLE -12.2173, at 0.50 -13.8629, ratio 5.18x",
            note: "The gap in log-likelihood IS the log of the evidence weight — which is the whole reason statisticians work on the log scale.",
          },
        },
        {
          title: "Example 2 — The sample mean is the MLE: five deliveries, one sharpest centre",
          problem:
            "Five delivery times came in at 18, 21, 24, 27 and 30 minutes, with the fleet's day-to-day spread known from long history to be σ = 5 minutes (the Part C known-spread case). Which centre μ makes these five numbers most expected — and how firmly does the data reject a rival centre of 30 minutes?",
          steps: [
            { do: "Score a candidate centre: the bell curve's height at each delivery time, multiplied together.", math: "L(μ) = φ(18; μ, 5) · φ(21; μ, 5) · … · φ(30; μ, 5)" },
            { do: "On the log scale, only the squared misses matter.", math: "ℓ(μ) = const − Σ(tᵢ − μ)² ÷ 50" },
            { do: "So the best centre is the one with the smallest total squared miss — and that, from sd-08's arithmetic, is the mean.", math: "Σ(tᵢ − 24)² = 90 is the smallest achievable (at 23 it is 95, at 30 it is 270)" },
            { do: "Price the rival: a centre of 30 costs 270 in squared misses versus 90.", math: "L(24)/L(30) = e^((270−90)/50) = e^3.6 ≈ 36.6" },
          ],
          answer:
            "μ̂ = 24.0 minutes — the sample mean, exactly; a centre of 30 makes the data 36.6 times less expected (and by the symmetry of squared misses, a centre of 18 equally so). The pattern generalises into one of the quiet facts of statistics: sd-08 fitted its line by minimizing Σ(y − ŷ)², which is precisely this arithmetic with the centre allowed to move with kilometres — under normal scatter, least squares IS maximum likelihood.",
          check: {
            code: "import math\n\ntimes = [18, 21, 24, 27, 30]\nsigma = 5.0\n\ndef loglik_mu(mu):\n    return sum(-math.log(sigma * math.sqrt(2 * math.pi)) - (t - mu) ** 2 / (2 * sigma ** 2) for t in times)\n\nprint(f\"sample mean: {sum(times)/len(times):.1f} min\")\nfor mu in (18, 24, 30):\n    print(f\"log-likelihood at mu = {mu:2d}: {loglik_mu(mu):9.4f}\")\nprint(f\"L(24)/L(30) = {math.exp(loglik_mu(24) - loglik_mu(30)):.1f}x\")\ngrid = [20 + 0.1 * i for i in range(81)]\nprint(f\"argmax on the 20-to-30 grid: mu = {max(grid, key=loglik_mu):.1f}\")",
            output: "sample mean: 24.0 min\nlog-likelihood at mu = 18:  -18.0419\nlog-likelihood at mu = 24:  -14.4419\nlog-likelihood at mu = 30:  -18.0419\nL(24)/L(30) = 36.6x\nargmax on the 20-to-30 grid: mu = 24.0",
            note: "Centres 6 minutes off in EITHER direction (18 or 30) score identically — squared misses cannot tell direction, which is the least-squares signature showing through.",
          },
        },
      ],

      programming: {
        intro:
          "The tuner, mechanised: a grid of candidate values, the log-likelihood scored at each, and the argmax read off — first for three coins, then for the delivery centre, where the peak lands on the sample mean without ever being told to. No calculus anywhere in the code; the derivative and the grid agree, which is the point.",
        code: "import math\n\ndef coin_ll(p, k, n):          # log-likelihood of p, given k heads in n flips\n    return k * math.log(p) + (n - k) * math.log(1 - p)\n\ngrid = [i / 400 for i in range(1, 400)]          # 0.0025 .. 0.9975\nfor k, n in [(7, 10), (14, 20), (61, 80)]:\n    best = max(grid, key=lambda p: coin_ll(p, k, n))\n    lr = math.exp(coin_ll(best, k, n) - coin_ll(0.5, k, n))\n    print(f\"{k:2d}/{n:2d}: argmax p = {best:.4f}   L(p_hat)/L(0.50) = {lr:.1f}x\")\n\ntimes, sigma = [18, 21, 24, 27, 30], 5.0\ndef norm_ll(mu):               # constant dropped: only the squared misses matter\n    return sum(-(t - mu) ** 2 / (2 * sigma ** 2) for t in times)\nmus = [20 + 0.05 * i for i in range(161)]\nprint(f\"deliveries: argmax mu = {max(mus, key=norm_ll):.2f}   sample mean = {sum(times)/len(times):.2f}\")",
        output: " 7/10: argmax p = 0.7000   L(p_hat)/L(0.50) = 2.3x\n14/20: argmax p = 0.7000   L(p_hat)/L(0.50) = 5.2x\n61/80: argmax p = 0.7625   L(p_hat)/L(0.50) = 108802.5x\ndeliveries: argmax mu = 24.00   sample mean = 24.00",
        explanation: [
          "Every argmax lands exactly on k/n — 0.7000, 0.7000, 0.7625 — which is the derivation's answer emerging from a dumb grid search: the calculus and the scan agree because they are asking the same question.",
          "The evidence ratios grow with data at a FIXED rate: 2.3× at 7-of-10, 5.2× at 14-of-20, and 108,802× at 61-of-80. Doubling the data roughly squared the evidence against a fair coin — the compounding that se-02 watched sharpen the posterior.",
          "The normal-centre search drops the constant term entirely — with the data fixed, anything that does not involve μ cannot move the argmax, which is exactly why dropping the 120 was legal in the coin derivation.",
          "For the delivery centre, the grid's argmax (24.00) and the sample mean (24.00) coincide to the last decimal — the mean is not a convention but the winner of a contest.",
        ],
      },

      practiceConnection: {
        title: "The default engine of machine learning",
        body: [
          "Ask how a predictive model was trained and, more often than any other honest answer, the reply is 'maximum likelihood'. Logistic regression — the workhorse behind churn prediction, credit scoring and click-through forecasting — fits its weights by maximizing the likelihood of the observed labels; the 'cross-entropy loss' on its training dashboards is the negative log-likelihood wearing a machine-learning name tag. Deep classifiers train on the very same loss: softmax plus cross-entropy is likelihood maximisation at industrial scale. And se-04's Naive Bayes spam filter gets its word rates the same way — each word frequency is the MLE of that word's rate per class, which is why the filter could be trained by counting.",
          "MLE also explains the everyday numbers on product dashboards rather than just decorating them: the 'conversion rate' of an A/B arm reported as 61 of 80 is not a convention — it is the value that makes the observed counts most expected, and the platform's headline number is an MLE whether anyone says so or not. The engine's blind spots are the ones this lesson named out loud: MLEs happily return 0% or 100% on tiny samples, which is why real platforms pool early traffic or blend in prior clicks (shrinkage, the Bayesian cure from se-04), and the MLE of a spread divides by n and slants low in small samples — the ÷(n−1) correction on engineering dashboards exists precisely to unslant it.",
        ],
        usedBy: [
          "logistic regression (churn, credit scoring, CTR prediction)",
          "cross-entropy training of classifiers",
          "Naive Bayes spam filters",
          "A/B test conversion-rate dashboards",
          "Cox survival models in clinical research",
        ],
      },

      exercises: [
        {
          id: "se-05-e1",
          tier: "beginner",
          title: "The crown for 61 of 80",
          prompt:
            "A checkout page was watched for 80 visits and completed a purchase 61 times. (a) Which completion-chance makes exactly 61-of-80 most expected? (b) Compute how many times more expected your answer makes the data than a 50-50 chance does. (c) One sentence on why no other candidate value can beat yours.",
          hint: "The likelihood for a rate peaks at the observed rate; for part (b), exponentiate the difference of the two log-likelihoods.",
          starter: "import math\n\nk, n = 61, 80\np_hat = k / n\n# TODO: log-likelihood at p_hat and at 0.5 (k*ln(p) + (n-k)*ln(1-p))\n# TODO: evidence ratio = exp(difference of the two log-likelihoods)\n",
          solution: {
            approach: "The likelihood for a rate peaks at the observed rate; candidates are compared by exponentiating the gap between their log-likelihoods.",
            steps: [
              { do: "The crown:", math: "p̂ = 61/80 = 0.7625" },
              { do: "Score the winner on the log scale:", math: "ℓ(0.7625) = 61·ln 0.7625 + 19·ln 0.2375 = −43.8545" },
              { do: "Score the fair coin:", math: "ℓ(0.50) = 80·ln 0.50 = −55.4518" },
              { do: "Evidence weight:", math: "e^(−43.8545+55.4518) = e^11.5973 ≈ 108,802" },
            ],
            answer:
              "p̂ = 0.7625 — the observed completion rate, and it makes the data about 108,802 times more expected than a 50-50 chance. No other value can beat it because the derivation holds for any k and n: the likelihood k·ln p + (n−k)·ln(1−p) has exactly one stationary point, at k/n, and it is a maximum — 0.7625 is not the convention, it is the contest's winner.",
            check: {
              code: "import math\n\nk, n = 61, 80\np_hat = k / n\nll = lambda p: k * math.log(p) + (n - k) * math.log(1 - p)\nprint(f\"MLE: {k}/{n} = {p_hat:.4f}\")\nprint(f\"log-likelihood at 0.7625: {ll(p_hat):.4f}\")\nprint(f\"log-likelihood at 0.5000: {ll(0.5):.4f}\")\nprint(f\"evidence ratio vs a fair coin: {math.exp(ll(p_hat) - ll(0.5)):.1f}x\")\nprint(f\"nearby rival p = 0.75 falls short by: {math.exp(ll(p_hat) - ll(0.75)):.2f}x\")",
              output: "MLE: 61/80 = 0.7625\nlog-likelihood at 0.7625: -43.8545\nlog-likelihood at 0.5000: -55.4518\nevidence ratio vs a fair coin: 108802.5x\nnearby rival p = 0.75 falls short by: 1.03x",
            },
          },
        },
        {
          id: "se-05-e2",
          tier: "intermediate",
          title: "A likelihood is not a distribution",
          prompt:
            "For 7 heads in 10 flips, the likelihood including the ordering constant is L(p) = 120·p⁷·(1−p)³ — a true probability of the data at each p. (a) Compute the area under this curve from p = 0 to 1 numerically. (b) Explain, in two sentences, why the eleven likelihood curves for k = 0, 1, …, 10 must EACH have area exactly 1/11 — and why that is the cleanest proof that a likelihood is not a probability distribution over the parameter.",
          hint: "For each single p, the eleven probabilities over k = 0…10 sum to 1. Integrate both sides of that identity over p from 0 to 1.",
          solution: {
            approach: "Compute the area numerically, then use the identity that the binomial probabilities sum to 1 at every p — integrating it makes all eleven areas equal.",
            steps: [
              { do: "Numerical area (midpoint rule, 100,000 slices):", math: "∫₀¹ 120·p⁷(1−p)³ dp ≈ 0.090909" },
              { do: "The identity at each p: the eleven counts' probabilities sum to one.", math: "Σₖ C(10,k)·pᵏ(1−p)¹⁰⁻ᵏ = 1  for every p" },
              { do: "Integrate both sides from 0 to 1; the left becomes the sum of eleven areas.", math: "Σₖ (area of curve k) = 1" },
              { do: "Symmetry of the swap p ↔ (1−p) makes all eleven areas equal.", math: "each area = 1/11 = 0.090909…" },
            ],
            answer:
              "Each of the eleven curves has area exactly 1/11 ≈ 0.0909, verified numerically to six decimals. The binomial identity Σₖ P(k | p) = 1 holds at every p, so integrating over p adds the eleven areas to 1 — and the p ↔ (1−p) symmetry shares that 1 out equally. A curve that claims to rank hypotheses must distribute probability over them; the likelihood hands out 1/11 to each count and never sums to 1 over p, which is the cleanest demonstration that it is a ranking of explanations, not a belief about them.",
            check: {
              code: "import math\n\ndef area(k, n, steps=100_000):\n    c = math.comb(n, k)\n    total, dx = 0.0, 1.0 / steps\n    for i in range(steps):\n        p = (i + 0.5) * dx\n        total += c * p ** k * (1 - p) ** (n - k) * dx\n    return total\n\nfor k in (0, 3, 7, 10):\n    print(f\"area under L(p), {k:2d} heads in 10: {area(k, 10):.6f}\")\nprint(f\"eleven areas summed: {sum(area(k, 10) for k in range(11)):.6f}\")\nprint(\"exact answer for every k: 1/11 = 0.090909...\")",
              output: "area under L(p),  0 heads in 10: 0.090909\narea under L(p),  3 heads in 10: 0.090909\narea under L(p),  7 heads in 10: 0.090909\narea under L(p), 10 heads in 10: 0.090909\neleven areas summed: 1.000000\nexact answer for every k: 1/11 = 0.090909...",
            },
          },
        },
        {
          id: "se-05-e3",
          tier: "advanced",
          title: "Least squares is likelihood in disguise",
          prompt:
            "Six deliveries ran 1, 2, 3, 4, 5 and 7 kilometres for 12, 13, 16, 15, 19 and 22 minutes. Assume the scatter around the true line is normal with σ = 2.5 minutes. (a) Fit the least-squares line. (b) Show that the log-likelihood, as a function of the intercept and slope, is maximised exactly at that line — argue it through the identity ℓ = −SSE/(2σ²) + constant, then verify numerically against a rival line one unit steeper through the same centre point. (c) One sentence: why does the value of σ not affect WHERE the peak is?",
          hint: "For part (b), keep the rival anchored at (x̄, ȳ) so the comparison is about the tilt alone; σ is a positive constant multiplying the whole log-likelihood.",
          starter: "km = [1, 2, 3, 4, 5, 7]\nminutes = [12, 13, 16, 15, 19, 22]\n# TODO: least-squares slope and intercept (sd-08 formulas)\n# TODO: log-likelihood = -SSE / (2 * sigma**2) at the LS line and at a rival\n",
          solution: {
            approach: "Fit the line with sd-08's formulas, then use the identity that, under normal errors, the log-likelihood equals minus the sum of squared residuals divided by 2σ² plus a constant — so maximising likelihood and minimising SSE are the same contest.",
            steps: [
              { do: "The least-squares fit on the six deliveries:", math: "b₁ = 118/3 ÷ 70/3 = 59/35 = 1.686,  b₀ = 699/70 = 9.986" },
              { do: "Write the likelihood of the line's coefficients: bell height at each residual, multiplied.", math: "ℓ(b₀, b₁) = const − Σ(yᵢ − (b₀ + b₁xᵢ))² ÷ (2·2.5²)" },
              { do: "Only the squared-miss sum depends on the coefficients — so the peak of ℓ is the minimum of SSE.", math: "argmax ℓ = argmin SSE = the least-squares line" },
              { do: "Verify against a rival one unit steeper, anchored at the same centre point (x̄, ȳ):", math: "ℓ(LS) = −0.362 vs ℓ(rival) = −2.229" },
              { do: "Convert to an evidence weight:", math: "L(LS)/L(rival) = e^1.867 ≈ 6.5" },
            ],
            answer:
              "The least-squares line is minutes = 9.986 + 1.686 × km, and the log-likelihood peaks exactly there: −0.362 versus −2.229 for the one-steeper rival, a 6.5× evidence weight for the least-squares tilt. Because σ enters the log-likelihood only as the fixed positive divisor 2σ², it stretches the curve vertically and never moves the peak's location — which is why sd-08 could fit the line without ever guessing the spread, and why least squares is maximum likelihood for normal errors, whatever σ is.",
            check: {
              code: "import math\n\nkm = [1, 2, 3, 4, 5, 7]\nminutes = [12, 13, 16, 15, 19, 22]\nxbar = sum(km) / len(km)\nybar = sum(minutes) / len(minutes)\nb1 = sum((x - xbar) * (y - ybar) for x, y in zip(km, minutes)) / sum((x - xbar) ** 2 for x in km)\nb0 = ybar - b1 * xbar\nsigma = 2.5\n\ndef ll(c0, c1):\n    return -sum((y - (c0 + c1 * x)) ** 2 for x, y in zip(km, minutes)) / (2 * sigma ** 2)\n\nprint(f\"least-squares line: minutes = {b0:.3f} + {b1:.3f} x km\")\nprint(f\"log-lik at the LS line:                   {ll(b0, b1):8.3f}\")\nrival_c0 = ybar - (b1 + 1.0) * xbar\nprint(f\"log-lik at slope +1 steeper, same centre: {ll(rival_c0, b1 + 1.0):8.3f}\")\nprint(f\"evidence ratio: {math.exp(ll(b0, b1) - ll(rival_c0, b1 + 1.0)):.1f}x for the LS line\")",
              output: "least-squares line: minutes = 9.986 + 1.686 x km\nlog-lik at the LS line:                     -0.362\nlog-lik at slope +1 steeper, same centre:   -2.229\nevidence ratio: 6.5x for the LS line",
            },
          },
        },
      ],

      quiz: [
        {
          id: "se-05-q1",
          prompt: "The maximum likelihood estimate of a coin's heads-chance, after 7 heads in 10 flips, is:",
          options: [
            "0.70 — the observed head rate: the value that makes 7-in-10 most expected",
            "0.50 — the MLE shrinks toward the fair coin to stay cautious",
            "1.00 — the coin showed mostly heads, so it surely always will",
            "0.72 — slightly above the head rate, to correct for the small sample",
          ],
          correctIndex: 0,
          explanation:
            "MLE crowns the candidate that makes the observed data most probable, and the derivation gives p̂ = k/n = 0.70 exactly. Caution toward 0.5 is the prior column's job (se-01) — the likelihood alone has no caution built in, which is its power and its trap.",
        },
        {
          id: "se-05-q2",
          prompt: "Which sentence about the likelihood L(θ) = P(data | θ) is TRUE?",
          options: [
            "It is a probability distribution over the parameter's values, summing to 1 over θ",
            "It is the probability that a candidate θ is the true one",
            "It ranks candidate parameter values by how well they explain the observed data — and its total over θ need not be 1",
            "It can only be computed after a prior has been chosen",
          ],
          correctIndex: 2,
          explanation:
            "The likelihood is P(data | θ) with the data fixed and θ varying: a ranking of explanations. It is not a belief about θ — that would need a prior — and its area over θ can be any positive number; for 7-of-10 it is 1/11, as the intermediate exercise computes.",
        },
        {
          id: "se-05-q3",
          prompt:
            "sd-08 fitted its line by minimizing Σ(y − ŷ)². When is that least-squares line ALSO the maximum likelihood estimate of the line?",
          options: [
            "Always — least squares and maximum likelihood are two names for one method",
            "When the scatter around the line is bell-shaped with roughly the same spread everywhere (normal errors)",
            "Only when the slope is positive",
            "Never — maximum likelihood applies to coins and counts, not lines",
          ],
          correctIndex: 1,
          explanation:
            "Under independent normal errors with one σ, the log-likelihood is −Σ(y − ŷ)²/(2σ²) plus a constant: maximizing likelihood and minimizing squared misses crown the same line. Other error shapes crown other fits — least squares is normal-error likelihood in disguise, not a universal truth.",
        },
      ],

      misconceptions: [
        {
          myth: "The likelihood tells you the probability that each parameter value is true.",
          why: "The curve sits over the parameter's axis and looks exactly like a belief distribution.",
          reality:
            "It is P(data | θ), not P(θ | data): a ranking of explanations. Reading it as a belief silently assumes a flat prior — the move se-01 makes explicit and contests when priors are contested.",
        },
        {
          myth: "The MLE is the most probable parameter value.",
          why: "'Maximum likelihood' sounds like 'the most likely parameter'.",
          reality:
            "It is the parameter that makes the DATA most probable. Probability statements about parameter values require the prior column — se-02's grid multiplied both columns; this lesson studies the second column alone, on purpose.",
        },
        {
          myth: "Since a likelihood is not a probability, comparing two of them is meaningless.",
          why: "It feels like comparing apples with orchards — if it is not a probability, what could a ratio mean?",
          reality:
            "Likelihood ratios for the SAME data are exactly the evidence weights se-01's engine multiplies into prior odds, and shared constants cancel — which is why dropping the 120 in the derivation was legal and why the ratio 2.28× means precisely 'this data is 2.28 times more expected under 0.70 than under 0.50'.",
        },
      ],

      takeaways: [
        "Likelihood turns the question around: not 'what data will this parameter produce?' but 'which parameter makes THIS data most expected?'",
        "The MLE is the peak's location: k/n for a coin, the sample mean for a normal centre, sd-08's line under normal scatter.",
        "Likelihood is a ranking, not a belief: it never needed to sum to 1 over the parameter, and 'the parameter is probably near the peak' requires the prior column back.",
        "Likelihood ratios are the evidence weights of se-01's engine: posterior odds = prior odds × L(θ₁)/L(θ₀).",
        "More data does not move a well-placed peak; it steepens the falls — the fair-coin evidence grows from 2.28× to 5.18× as 7-in-10 doubles to 14-in-20.",
      ],
    },

    // =========================================================================
    // se-06 — RESAMPLING INFERENCE: PERMUTATION TESTS
    // =========================================================================
    {
      slug: "se-06",
      title: "Resampling Inference: Permutation Tests",
      minutes: 35,
      summary:
        "If the change does nothing, the group labels are decoration — so peel them off, shuffle, and re-deal. The permutation test builds the 'no effect' world out of the data itself and counts how many re-deals look as dramatic as the real one, giving Part D's p-value a meaning you can watch with your own eyes. Along the way, sc-08's bootstrap returns with its full inference license — intervals for medians, ratios, and every statistic that never had a formula.",
      objectives: [
        "Run the shuffle logic: under 'no effect' the labels are decoration, and the re-dealt differences form the exact world the p-value is counted in",
        "Execute an exhaustive 4-vs-4 permutation test — all 70 assignments, the observed difference's rank, p = the share at least as extreme",
        "Name the one assumption — exchangeability — and say why no normality, no spread formulas and no large samples are needed, and when the shuffle is NOT allowed",
        "Give sc-08's bootstrap its inference license: percentile intervals for statistics with no t-recipe — medians, ratios, differences of medians",
        "Choose the honest tool: the t-test when its assumptions hold, permutation when in doubt, the bootstrap when the question is 'how much' rather than 'whether'",
      ],
      prerequisites: ["se-05"],

      analogy: {
        scene:
          "A youth club buys four pairs of bright red boots and hands them out before a penalty-shootout fundraiser; eight kids kick, four in red and four in their old boots. The reds score three of four; the olds manage one. The coach starts drafting a letter to the boot maker, and the club treasurer — a retired bank auditor who has watched many lucky afternoons — takes the eight scorecards, erases the boot colour from every sheet, drops the sheets in a mug, and deals four at random into a 'red' pile. She deals again. And again. Some pure-luck deals hand the red pile three or four goals too. Only when she has counted every possible deal can she tell the coach how lucky the real afternoon actually was — and the letter to the boot maker waits on her arithmetic.",
        bridge:
          "The treasurer's mug is a permutation test: if the boots do nothing, the colour tags are decoration, and the real afternoon is just one deal of the mug among many. This lesson shuffles labels, counts the deals, and turns the count into the most honest p-value in the course — no formulas, no bell curves, just the data replaying its own lottery.",
      },

      intuition: [
        "Part D's tests computed what the lottery would do using formulas: the t-statistic, the bell curves underneath it, the tables at the back of the book. se-05 ranked explanations with a curve. Today's machine is more literal-minded than either: it lets the data replay its own lottery. The whole argument rests on one sentence — if the change truly does nothing, then each user's outcome would have been the same whichever group they landed in, so the group labels are decoration. Peel the labels off, drop them in a mug, and re-deal them across the very same numbers. Each re-deal is a parallel afternoon in which luck alone arranged who got which tag. Repeat for every possible re-deal and you own the complete inventory of what pure luck can do to these exact values — not an approximation of it, the inventory itself.",
        "Now locate the real afternoon inside that inventory. Sort all the re-dealt differences; the p-value is the share of re-deals at least as extreme as the one you actually observed — always counting the observed deal itself, because it is one of the possible deals. This is sd-02's definition with the imaginary 'if the null were true' replaced by something you can watch happen: a replayed lottery. And the reading discipline carries over word for word — the share is NOT the probability that the labels are decoration. It answers a frequency question: how often would the lottery alone produce an afternoon this dramatic? Four users per group, as the derivation below shows in full, cannot push that share below 2 out of 70 no matter how glaring the gap — tiny experiments have hard floors, and honesty about them is part of the verdict.",
        "Notice everything you did not assume. No bell curves, no equal spreads, no large-sample excuses, no formula of any kind: the shuffle builds the 'no effect' world out of the eight numbers you already own, whatever their shape. The single assumption is the one stated in the first sentence — that under 'no effect' the labels are decoration, which the trade calls exchangeability. It is usually exactly what the null hypothesis claims, but it has edges, and the edges are where people get hurt. Data with pairs (before/after on the same server) must be shuffled within pairs — flipping signs, not mixing partners. Data with a time order (Monday's traffic versus Friday's) must not have that order shuffled away. Clustered rows (students within schools) cannot be shuffled one by one without pretending classrooms do not exist. The test is assumption-light, never assumption-free, and the assumption is about the DESIGN, not the distribution.",
        "The same spirit powers the interval machine you already own. sc-08's bootstrap resampled the data WITH replacement and asked 'how much would my estimate wobble across re-drawn samples?' — and now that Part C, Part D and this part have all justified the machinery, it carries its full inference license: read the middle 95% of the bootstrap statistics and you have a confidence interval in Part C's sense, for ANY statistic — a median, a ratio, a difference of medians — where no t-recipe exists. So the modern toolbox sorts cleanly by question. Ask 'could luck alone do this?' and you need a test: the t-test when its assumptions honestly hold (it is slightly sharper), the permutation test when in doubt. Ask 'how big is it?' and you need an interval: the bootstrap, whatever the statistic. A complete verdict block — sd-11's ritual — usually wants both, and this lesson's closing exercise builds one.",
      ],

      terminology: [
        {
          term: "Permutation test",
          plain: "Shuffle the group labels, recompute the difference, and count how many shuffles look as dramatic as the real data.",
          formal: "A test that builds the null distribution of a statistic by recomputing it over all (or many random) reassignments of the group labels to the observed values; the p-value is the share of reassignments at least as extreme as the observed statistic.",
        },
        {
          term: "Exchangeability",
          plain: "Shuffle-proof: under 'no effect', knowing a row's label tells you nothing about its values.",
          formal: "The assumption that the joint distribution of the observations is unchanged by permuting group labels (under H₀); the sole distributional assumption a permutation test makes — no normality, equal spreads, or large samples required, and exactly what paired, ordered, or clustered designs threaten.",
        },
        {
          term: "Permutation distribution",
          plain: "The full inventory: the statistic's value under every possible re-deal of the labels.",
          formal: "The exact distribution of the test statistic over all C(n, m) label assignments (or a large random sample of them when exhaustive enumeration is infeasible); centred near zero under the null, with tails that price how extreme the observed statistic is.",
        },
        {
          term: "Permutation p-value",
          symbol: "p",
          plain: "The share of re-deals at least as extreme as yours — yours counted in.",
          formal: "p = (# assignments with |statistic| ≥ |observed|) ÷ (total assignments), the observed assignment counted on both sides; with B random shuffles, (1 + #extreme) ÷ (1 + B) keeps the same promise.",
        },
        {
          term: "Bootstrap percentile interval",
          plain: "sc-08's tool on licensed duty: resample with replacement many times, read off the middle 95% of the resampled statistics.",
          formal: "A confidence interval formed from the percentiles of a statistic's bootstrap distribution; it approximates the sampling distribution of ANY statistic — median, ratio, difference of medians — where formula-based intervals are unavailable, with coverage approaching the nominal level as n grows.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "sampling",
          title: "The re-draw gym: watch a statistic wobble across replays of one population",
        },
        {
          kind: "figure",
          spec: {
            svg: flowDiagram([
              "Observe all outcomes, labels on (8 times, 4 + 4)",
              "Null says: the labels are decoration (exchangeable)",
              "Erase and shuffle the labels; re-deal 4 + 4",
              "Recompute the group difference",
              "Repeat for every re-deal (all 70, or 10,000 sampled)",
              "p = share of re-deals at least as extreme → verdict",
            ]),
            caption:
              "The permutation pipeline. Everything downstream of the shuffle uses only the numbers you already own — no formulas, no bell curves, no spread assumptions. The one assumption lives in step 2, and step 2 is precisely what the null hypothesis claims; when the design breaks it (pairs, time order, clusters), the shuffle must be aimed at the right thing instead.",
            alt: "A vertical flow diagram of six steps: observe labelled outcomes, declare labels exchangeable under the null, shuffle and re-deal the labels, recompute the difference, repeat across all re-deals, and report the share at least as extreme as the p-value.",
          },
        },
      ],

      derivation: {
        title: "A 4-vs-4 permutation test, exhaustively: 70 deals and where the real one ranks",
        intro:
          "Eight users, four per flow — new checklist versus old video tour — and a gap the product team is itching to believe. Take the null seriously and every number becomes checkable: every deal, every difference, one count, one honest p-value.",
        steps: [
          {
            do: "Fix the null sentence: the flow changes nothing, so each user's time would have been the same under either flow — the labels are decoration.",
            math: "H₀: labels are decoration — the 4+4 split is one lottery draw",
          },
          {
            do: "Count the deals: choose which 4 of the 8 observed times carry the 'old' label.",
            math: "C(8,4) = 70 equally likely assignments",
            why: "Under the null every assignment of 4 labels out of 8 had the same chance — the lottery is replayed exactly as it was drawn.",
          },
          {
            do: "Make every deal checkable with one line: with the pool's total at 313 s, a deal's difference depends only on the sum on the 'old' side.",
            math: "diff = (2 · sum_old − 313) ÷ 4",
            why: "mean(old) − mean(new) = sum_old/4 − (313 − sum_old)/4 — so each of the 70 deals is a one-number lookup, and the two most extreme deals put the four biggest times on one side.",
          },
          {
            do: "Run the extremes and locate the real deal among them.",
            math: "sum 227 → +35.25;  sum 86 → −35.25;  the real deal, sum 214 → +28.75",
          },
          {
            do: "Count the deals at least as extreme as the real one, both directions.",
            math: "|diff| ≥ 28.75  ⟺  sum_old ≥ 214 or ≤ 99:  4 deals of 70",
            why: "Only two 'old' sums reach 214 or more (227 and the observed 214) and, by the mirror, only two reach 99 or less (86 and 99) — every other deal lands short.",
          },
          {
            do: "The p-value is that share, the real deal counted in.",
            math: "p = 4/70 = 0.057",
          },
          {
            do: "State the floor before anyone celebrates or despairs.",
            math: "perfect separation would give 2/70 = 0.029 — no 4-vs-4 test can do better",
            why: "The smallest possible share is the observed deal plus its mirror — a hard property of the design's size, not of the data's drama.",
          },
        ],
        result:
          "The observed gap — means of 53.5 s versus 24.75 s, a difference of 28.75 s — looks dramatic to the eye, yet 4 of 70 re-deals of pure luck match or beat it: p = 0.057. With four users per group, 'overwhelming' is simply not on the menu. The honest verdict is 'promising but underpowered', and the cure is more users, not more shuffles.",
      },

      examples: [
        {
          title: "Example 1 — One-sided or two-sided? The same 4-vs-4, two verdicts",
          problem:
            "The team argues over the checklist experiment from the derivation: the checklist was DESIGNED to be faster, so why count re-deals that favour the old tour? (a) Compute the one-sided p-value (only deals where the old flow is at least as far ahead as observed). (b) Compute the two-sided p-value. (c) Which choice must be declared before the data, and what does the 5% bar do here?",
          steps: [
            { do: "One-sided: deals with diff ≥ +28.75 — old-side sums of 227 and 214:", math: "p⁺ = 2/70 = 0.0286" },
            { do: "Two-sided: deals with |diff| ≥ 28.75 — add the mirror sums 99 and 86:", math: "p± = 4/70 = 0.0571" },
            { do: "The choice is about the QUESTION, not the data — and sd-01 and sd-04 pinned when it must be made.", math: "declare the direction before the experiment, or the 5% promise is already broken" },
          ],
          answer:
            "One-sided p = 2/70 = 0.029 clears the 5% bar; two-sided p = 4/70 = 0.057 misses it — the same numbers, opposite verdicts, which is exactly why the direction is declared in advance. A one-sided test is a stronger claim bought with a pre-registered promise ('I will not credit the old flow no matter what'), and inventing that promise after seeing the data is peeking by another name.",
          check: {
            code: "from itertools import combinations\n\nnew = [12, 18, 25, 44]\nold = [31, 52, 60, 71]\npool = new + old\ntotal, obs = sum(pool), (sum(old) - sum(new)) / 4\ncount = one = two = 0\nfor idx in combinations(range(8), 4):\n    s = sum(pool[i] for i in idx)\n    d = (2 * s - total) / 4\n    count += 1\n    one += d >= obs\n    two += abs(d) >= abs(obs)\nprint(f\"observed difference (old - new): {obs:.2f} s\")\nprint(f\"deals: {count}   one-sided >= obs: {one}   two-sided >= |obs|: {two}\")\nprint(f\"one-sided p = {one}/{count} = {one/count:.4f}\")\nprint(f\"two-sided p = {two}/{count} = {two/count:.4f}\")",
            output: "observed difference (old - new): 28.75 s\ndeals: 70   one-sided >= obs: 2   two-sided >= |obs|: 4\none-sided p = 2/70 = 0.0286\ntwo-sided p = 4/70 = 0.0571",
            note: "All 70 deals enumerated, none sampled — the derivation's count is exact, which is why small experiments can be run exhaustively and larger ones only approximated.",
          },
        },
        {
          title: "Example 2 — The median has no formula: bootstrap it",
          problem:
            "Eleven night-shift orders ran 1.2, 2.1, 2.4, 2.9, 3.1, 3.3, 4.8, 6.2, 7.4, 9.1 and 12.6 minutes past their promise times. The median is the honest centre for a lopsided pile like this — but no t-recipe exists for a median. Build its 95% interval with sc-08's resampler.",
          steps: [
            { do: "The sample median sits at the 6th of 11 values:", math: "median = 3.3 min" },
            { do: "Resample the 11 values WITH replacement, 5,000 times, taking each pile's median.", math: "each bootstrap pile: 11 draws from the observed 11 values" },
            { do: "Read the middle 95% of the 5,000 medians:", math: "2.5th percentile → 2.4 min,  97.5th percentile → 7.4 min" },
          ],
          answer:
            "The median is 3.3 minutes past promise, and the bootstrap prices its honest range at roughly 2.4 to 7.4 minutes — wide, because eleven lopsided numbers carry limited testimony about a centre. That is the point of the license: the statistic can be as awkward as the question demands (a median, a ratio, a trimmed mean), and the resampler does not care, because it never needed a formula in the first place.",
          check: {
            code: "import random, statistics\n\nrandom.seed(42)\norders = [1.2, 2.1, 2.4, 2.9, 3.1, 3.3, 4.8, 6.2, 7.4, 9.1, 12.6]\nboot = []\nfor _ in range(5000):\n    resample = [random.choice(orders) for _ in orders]\n    boot.append(statistics.median(resample))\nboot.sort()\nlo = boot[int(0.025 * len(boot))]\nhi = boot[int(0.975 * len(boot)) - 1]\nprint(f\"sample median: {statistics.median(orders):.1f} min\")\nprint(f\"bootstrap 95% CI for the median: [{lo:.1f}, {hi:.1f}] min\")\nprint(f\"middle 90% of bootstrap medians: [{boot[250]:.1f}, {boot[4749]:.1f}] min\")",
            output: "sample median: 3.3 min\nbootstrap 95% CI for the median: [2.4, 7.4] min\nmiddle 90% of bootstrap medians: [2.4, 6.2] min",
            note: "sc-08's machine, unchanged — only the statistic inside the loop is new. Swapping median for any other single-number summary is a one-line edit.",
          },
        },
      ],

      programming: {
        intro:
          "The full ritual in one script: a 24-page experiment, the observed gap, ten thousand shuffles of the labels, and the honest count — plus the medians the t-test cannot interval-estimate. Exhaustive enumeration was possible at 70 deals; at C(24,12) ≈ 2.7 million it is not, so the shuffle is sampled, and the p-value counts the observed deal on both sides of the division.",
        code: "import random, statistics\n\nrandom.seed(20)\nnew = [41, 44, 49, 51, 54, 58, 62, 66, 70, 74, 79, 84]    # first-paint ms, cached pages\nold = [52, 55, 58, 61, 65, 69, 74, 78, 83, 88, 94, 101]   # uncached pages\nobs = statistics.mean(old) - statistics.mean(new)\npool = new + old\ncount = 0\nfor _ in range(10_000):\n    random.shuffle(pool)\n    d = statistics.mean(pool[12:]) - statistics.mean(pool[:12])\n    if abs(d) >= abs(obs):\n        count += 1\np = (count + 1) / 10_001\nprint(f\"observed difference (old - new): {obs:.2f} ms\")\nprint(f\"shuffles at least as extreme: {count} of 10,000\")\nprint(f\"permutation p-value: {p:.4f}\")\nprint(f\"medians: old {statistics.median(old):.0f} ms, new {statistics.median(new):.0f} ms\")",
        output: "observed difference (old - new): 12.17 ms\nshuffles at least as extreme: 626 of 10,000\npermutation p-value: 0.0627\nmedians: old 72 ms, new 60 ms",
        explanation: [
          "The 12.17 ms gap is suggestive, not conclusive: 6.3% of pure-lottery shuffles match or beat it, so it misses the 5% bar — and the honest report says 'promising, underpowered', never 'no effect'.",
          "Part D's two-sample t on these same numbers gives p ≈ 0.059 (t = 1.995 on 22 degrees of freedom): when the data behave, the formula school and the shuffle agree — and when they might not (skew, lumps, tiny samples), the shuffle is the one that assumed nothing.",
          "p = (count + 1) / (10,000 + 1): the observed arrangement is itself one possible deal, and counting it on both sides keeps random-shuffle p-values honest the way exhaustive enumeration is honest by construction.",
          "random.shuffle re-orders pool in place, so each pass reshuffles the same list with no copying; the seed fixes every deal, and rerunning the script reproduces this output exactly.",
        ],
      },

      practiceConnection: {
        title: "Where the shuffle runs today",
        body: [
          "Randomization tests are the native statistics of randomized experiments — for a beautiful reason: the trial's assignment genuinely WAS a lottery, so replaying that lottery against the observed outcomes tests the null exactly, with no distributional borrowing. Fisher's exact test, still the standard for small 2×2 clinical tables, is precisely the exhaustive permutation test for counts; early-phase trials with a handful of patients report randomization tests because the t-test's large-sample promises are hollow there. Machine learning auditing borrowed the same move: permutation feature importance shuffles one input column at a time and measures how far the model's accuracy falls — literally asking, of a feature, 'was the label on this column decoration?'",
          "Product teams lean on resampling exactly where formula tests misbehave. Heavy-tailed revenue per user breaks the t-test's assumptions, so A/B platforms that must not assume equal variances across wildly uneven arms reach for permutation on the headline verdict; dashboards reporting 'p99 latency improved, with an interval' got that interval from the bootstrap, because no t-recipe exists for a 99th percentile; and the effect sizes executives actually decide on — differences of medians, ratios of rates — are bootstrap territory almost by definition. The division of labour taught in this lesson is the division real teams use daily: shuffle for 'whether', resample for 'how much'.",
        ],
        usedBy: [
          "Fisher's exact test (small clinical 2×2 tables)",
          "randomization tests in early-phase clinical trials",
          "permutation feature importance (model auditing)",
          "A/B testing on heavy-tailed metrics",
          "bootstrap intervals for latency percentiles",
        ],
      },

      exercises: [
        {
          id: "se-06-e1",
          tier: "beginner",
          title: "The mug with three a side",
          prompt:
            "Three couriers pilot a new routing app; their delivery times are 12, 15 and 21 minutes. Three colleagues keep the old routing and take 28, 34 and 47 minutes. (a) Explain, in two sentences, why the null hypothesis lets you shuffle the six times between the groups. (b) The observed split is the most one-sided possible — count the re-deals at least as extreme in EITHER direction and compute the two-sided p-value. (c) State the best p-value ANY 3-vs-3 experiment can achieve, and what that says about tiny pilots.",
          hint: "With 3 and 3 there are C(6,3) = 20 deals. For (b), ask which 'old-side' sums are at least as extreme as the observed one, remembering the mirror.",
          starter: "from itertools import combinations\n\nnew = [12, 15, 21]\nold = [28, 34, 47]\npool = new + old\n# TODO: enumerate the 20 deals, compute each difference, count |diff| >= observed\n",
          solution: {
            approach: "Under the null the labels are decoration, so every 3-of-6 assignment is one equally likely deal; count the deals whose difference is at least as extreme as the observed, in either direction.",
            steps: [
              { do: "The null: the app changes nothing, so each courier's time would have been the same with either router — labels are decoration.", math: "C(6,3) = 20 equally likely deals" },
              { do: "Observed difference:", math: "mean(28,34,47) − mean(12,15,21) = 36.33 − 16.00 = 20.33 min" },
              { do: "As extreme or more: only the observed deal (old = the three largest, sum 109) and its mirror (old = the three smallest, sum 48).", math: "|diff| ≥ 20.33 for 2 of the 20 deals" },
              { do: "The p-value:", math: "p = 2/20 = 0.10" },
            ],
            answer:
              "Two of the twenty deals — the observed one and its mirror — are at least this extreme, so p = 2/20 = 0.10. And because perfect separation is the most dramatic split possible, 0.10 is also the FLOOR for any 3-vs-3 experiment: even flawless data cannot push below it. A three-a-side pilot can generate hypotheses, but it can never produce a 5%-bar verdict — that takes a bigger mug.",
            check: {
              code: "from itertools import combinations\n\nnew = [12, 15, 21]\nold = [28, 34, 47]\npool = new + old\nobs = (sum(old) - sum(new)) / 3\ncount = two = 0\nfor idx in combinations(range(6), 3):\n    s = sum(pool[i] for i in idx)\n    d = (2 * s - sum(pool)) / 3\n    count += 1\n    two += abs(d) >= abs(obs)\nprint(f\"observed difference: {obs:.2f} s\")\nprint(f\"deals: {count}, at least as extreme: {two}\")\nprint(f\"two-sided p = {two}/{count} = {two/count:.2f}\")\nprint(f\"floor for any 3-vs-3 (perfect separation): 2/{count} = {2/count:.2f}\")",
              output: "observed difference: 20.33 s\ndeals: 20, at least as extreme: 2\ntwo-sided p = 2/20 = 0.10\nfloor for any 3-vs-3 (perfect separation): 2/20 = 0.10",
            },
          },
        },
        {
          id: "se-06-e2",
          tier: "intermediate",
          title: "Shuffle within pairs: the sign-flip test",
          prompt:
            "A caching patch was applied to 8 build servers, and each server's nightly build got faster by 3, 5, −2, 6, 1, 4, −1 and 8 seconds respectively (negative = slower). (a) Explain why the right null shuffle is flipping the SIGNS of these 8 differences, not re-dealing differences between servers. (b) Enumerate all 2⁸ = 256 sign patterns and compute the two-sided p-value for the observed mean improvement of +3.00 s. (c) What does the p-value honestly say, and not say?",
          hint: "Under the null, the patch does nothing, so each server's before/after difference is noise whose sign is decoration — that is 8 independent coin flips, 256 patterns.",
          starter: "from itertools import product\n\ndiffs = [3, 5, -2, 6, 1, 4, -1, 8]\n# TODO: enumerate all 256 sign patterns, count |mean| >= |observed mean|\n",
          solution: {
            approach: "The design is paired: each server is its own control, so the exchangeable unit is the sign of each difference, not the differences themselves — enumerate the 256 sign patterns and count.",
            steps: [
              { do: "Why signs: shuffling differences ACROSS servers would claim servers are exchangeable — different machines, different workloads, not decoration. The null makes each SIGN decoration.", math: "256 = 2⁸ sign patterns under H₀" },
              { do: "The observed statistic:", math: "mean improvement = 24/8 = +3.00 s" },
              { do: "Count patterns at least as extreme, either direction:", math: "|mean| ≥ 3.00 for 16 of 256 patterns" },
              { do: "The p-value:", math: "p = 16/256 = 0.062" },
            ],
            answer:
              "p = 16/256 ≈ 0.062: if the patch did nothing, about 6% of pure sign-lotteries would show an average swing of 3 seconds or more. The honest reading is frequency, not belief — it is NOT a 6.2% probability that the patch does nothing, and it says nothing about next quarter's builds. Paired designs shrink the mug beautifully (8 servers give 256 worlds, not C(8,4) = 70), but the shuffle must respect the pairing to mean anything.",
            check: {
              code: "from itertools import product\n\ndiffs = [3, 5, -2, 6, 1, 4, -1, 8]      # seconds shaved off each server's build\nobs = sum(diffs) / len(diffs)\ncount = 0\nfor signs in product((1, -1), repeat=len(diffs)):\n    m = sum(s * d for s, d in zip(signs, diffs)) / len(diffs)\n    count += abs(m) >= abs(obs)\nprint(f\"observed mean improvement: {obs:.2f} s\")\nprint(f\"sign patterns: 256, as extreme: {count}\")\nprint(f\"two-sided p = {count}/256 = {count/256:.3f}\")",
              output: "observed mean improvement: 3.00 s\nsign patterns: 256, as extreme: 16\ntwo-sided p = 16/256 = 0.062",
            },
          },
        },
        {
          id: "se-06-e3",
          tier: "advanced",
          title: "The verdict block: test and interval together",
          prompt:
            "Ten users completed checkout on the old multi-page flow (times 74, 68, 91, 83, 77, 95, 70, 88, 102, 81 seconds) and ten on the new single-page flow (61, 55, 72, 66, 58, 80, 63, 75, 69, 60 seconds). Run sd-11's verdict block with this lesson's tools: (a) a 5,000-shuffle permutation test on the difference in MEANS; (b) a 5,000-resample bootstrap percentile interval for the difference in MEDIANS; (c) write the two-sentence honest verdict, including one thing the numbers do NOT say.",
          hint: "Two different machines, one report: shuffle labels for the p-value (whether), resample values for the interval (how much) — and keep the two resamplers from sharing state.",
          starter: "import random, statistics\n\nrandom.seed(11)\nold = [74, 68, 91, 83, 77, 95, 70, 88, 102, 81]\nnew = [61, 55, 72, 66, 58, 80, 63, 75, 69, 60]\n# TODO: bootstrap the difference in medians (5,000 resamples, percentile CI)\n# TODO: permutation test on the difference in means (5,000 shuffles)\n",
          solution: {
            approach: "Run both machines on the same data and read them together: the permutation test prices whether luck alone explains the gap; the bootstrap interval prices how big the median gap is — the two halves of every honest verdict block.",
            steps: [
              { do: "Observed gaps:", math: "means: 82.9 − 65.9 = 17.00 s;  medians: 82.0 − 64.5 = 17.5 s" },
              { do: "Permutation: 5,000 shuffles of the 20 labels, count |difference in means| ≥ 17.00.", math: "p = (count + 1)/5001 = 0.0018" },
              { do: "Bootstrap: 5,000 paired resamples (old and new separately), difference in medians each time, read the middle 95%.", math: "95% CI for the median gap: [6.5, 29.0] s" },
              { do: "Assemble the verdict block: real?, how big?, how surely?, and the honest limits.", math: "p ≈ 0.002; median gap ≈ 17.5 s, range 6.5–29.0 s" },
            ],
            answer:
              "The verdict: the new flow is faster by a gap that pure label-lottery would produce about 0.2% of the time (p ≈ 0.002), with the median saving somewhere around 6.5 to 29 seconds (point estimate 17.5). What the numbers do NOT say: why it is faster, whether the gain survives the winter's traffic mix, or anything about the users who abandoned checkout and appear in neither list — the frame sc-01 taught you to check before believing any of it.",
            check: {
              code: "import random, statistics\n\nrandom.seed(11)\nold = [74, 68, 91, 83, 77, 95, 70, 88, 102, 81]\nnew = [61, 55, 72, 66, 58, 80, 63, 75, 69, 60]\nobs_med = statistics.median(old) - statistics.median(new)\nboot = []\nfor _ in range(5000):\n    o = [random.choice(old) for _ in old]\n    n = [random.choice(new) for _ in new]\n    boot.append(statistics.median(o) - statistics.median(n))\nboot.sort()\nprint(f\"observed difference in medians: {obs_med:.1f} s\")\nprint(f\"bootstrap 95% CI for it: [{boot[125]:.1f}, {boot[4874]:.1f}] s\")\npool = old + new\nobs_mean = statistics.mean(old) - statistics.mean(new)\ncount = 0\nfor _ in range(5000):\n    random.shuffle(pool)\n    d = statistics.mean(pool[10:]) - statistics.mean(pool[:10])\n    count += abs(d) >= abs(obs_mean)\nprint(f\"observed difference in means: {obs_mean:.2f} s\")\nprint(f\"permutation p (5,000 shuffles): {(count + 1) / 5001:.4f}\")",
              output: "observed difference in medians: 17.5 s\nbootstrap 95% CI for it: [6.5, 29.0] s\nobserved difference in means: 17.00 s\npermutation p (5,000 shuffles): 0.0018",
            },
          },
        },
      ],

      quiz: [
        {
          id: "se-06-q1",
          prompt: "A permutation test's only distributional assumption is:",
          options: [
            "The data are approximately normal within each group",
            "The two groups have equal variances",
            "Under 'no effect', the group labels are decoration — exchangeable, shuffle-proof",
            "The sample is large enough for the Central Limit Theorem",
          ],
          correctIndex: 2,
          explanation:
            "The shuffle builds the null distribution from the data itself, so no shape or spread assumptions are needed — only that, under the null, permuting labels cannot change the joint distribution. Paired, time-ordered or clustered data breaks that unless you shuffle the right thing (within pairs, for a start).",
        },
        {
          id: "se-06-q2",
          prompt:
            "In a 4-vs-4 permutation test with 70 possible label assignments, the observed difference is matched or exceeded by exactly 4 deals (its own included). The p-value and its honest reading are:",
          options: [
            "p = 4/70 ≈ 0.057 — the share of pure-luck re-deals at least as extreme as the observed one",
            "p = 4/70 ≈ 0.057 — a 5.7% probability that the labels really are decoration",
            "p = 1 − 4/70 ≈ 0.943 — 94.3% confidence that the effect is real",
            "p = 4/70 ≈ 0.057 — the probability that the result would replicate next time",
          ],
          correctIndex: 0,
          explanation:
            "The count answers a frequency question: how often the lottery alone would deal an afternoon this dramatic. It is not the probability the null is true (sd-02's rule, unchanged), not a confidence, and not a replication probability — the difference between those sentences is exactly why sd-02 exists.",
        },
        {
          id: "se-06-q3",
          prompt:
            "You must report a 95% interval for the MEDIAN delivery time (n = 40, strongly skewed data). The honest tool is:",
          options: [
            "A t-interval on the median — the same recipe with a different letter swapped in",
            "A permutation test — it produces intervals for any statistic you can compute",
            "A bootstrap percentile interval — resample with replacement, read off the middle 95% of the resampled medians",
            "A z-interval with the population spread plugged in",
          ],
          correctIndex: 2,
          explanation:
            "The t-recipe is a result about MEANS with its own assumptions; a permutation test tests rather than interval-estimates; and the population spread is exactly what you do not know. The bootstrap resamples the data and reads any statistic's wobble — medians, ratios, percentiles — which is the license this lesson gives sc-08's machine.",
        },
      ],

      misconceptions: [
        {
          myth: "Permutation tests make no assumptions at all.",
          why: "'No formulas, no normality' slides easily into 'no assumptions'.",
          reality:
            "One assumption remains — exchangeability under the null — and it is about the DESIGN, not the distribution. Shuffle paired data across partners, or time-ordered data across hours, and the shuffle invents worlds the null never offered; aim the shuffle within pairs and the test becomes honest again.",
        },
        {
          myth: "The permutation p-value is the probability that the treatment does nothing.",
          why: "The test literally simulates 'nothing happens', so its output feels like a verdict on nothing.",
          reality:
            "It is a share of simulated lotteries — the frequency with which 'nothing' produces a gap this big. sd-02's discipline carries over word for word: p is not P(null is true), and treating it as one is the single most common dishonest sentence in reporting.",
        },
        {
          myth: "Ten thousand shuffles can make a small experiment decisive.",
          why: "More shuffles means more decimal places, and more decimals feel like more evidence.",
          reality:
            "Shuffles only APPROXIMATE the inventory of possible deals — a 4-vs-4 design owns exactly 70 of them, and its two-sided floor is 2/70 ≈ 0.029 however long you shuffle. Precision about the lottery is not evidence in the data; only more observations lower the floor.",
        },
        {
          myth: "Bootstrap and permutation are two names for the same resampling trick.",
          why: "Both are 'resample the data and recompute', taught one lesson apart in the same part.",
          reality:
            "Permutation shuffles LABELS without replacement to test 'could luck do this?'; the bootstrap resamples VALUES with replacement to price 'how much does it wobble?'. Test versus interval — different questions, different machines, and a full verdict block usually wants both.",
        },
      ],

      takeaways: [
        "Under 'no effect' the labels are decoration: shuffle them, and every re-deal is a world the lottery could actually have dealt.",
        "The permutation p-value is a counted share — of re-deals at least as extreme as yours, yours included — never a probability on the null.",
        "One assumption: exchangeability. No bell curves and no spread formulas — and no shuffling where labels were never decoration (pairs, time order, clusters).",
        "Tiny experiments have hard floors: 4-vs-4 bottoms out at 2/70 ≈ 0.029 two-sided, and the fix is more data, not more shuffles.",
        "Permutation answers 'could luck do this?'; the bootstrap answers 'how much?' — t when its assumptions hold, permutation in doubt, bootstrap for the size of things.",
      ],
    },
];
