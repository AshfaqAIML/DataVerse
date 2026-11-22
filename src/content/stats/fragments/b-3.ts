/**
 * PART B — PROBABILITY, fragment 3 (chunk SC-B3): lessons sb-07, sb-08, sb-09.
 *
 * sb-07 moves from countable lists to the continuum (probability becomes
 * area); sb-08 introduces the bell, its two dials and the 68-95-99.7 rule
 * (gated by the course diagnostic); sb-09 states the law of large numbers
 * and derives Var(x̄) = σ²/n — the engine sc-03 builds on.
 *
 * Every Python output below is the real stdout of the snippet, produced by
 * running it on CPython (chunk-protocol amendment to the master brief).
 */
import type { StatLesson } from "@/lib/statscourse/types";
import { areaGrid } from "@/lib/mathcourse/svgfig";

export const fragB3: StatLesson[] = [
    // =========================================================================
    // sb-07 — CONTINUOUS DISTRIBUTIONS
    // =========================================================================
    {
      slug: "sb-07",
      title: "Continuous Distributions",
      minutes: 30,
      summary:
        "Dice have six faces; delivery times have a whole line to land on. When outcomes become a continuum, single values lose their probability entirely and shares move into stretches — the density curve, the accumulated area beneath it, and one honest paragraph on heavy tails.",
      objectives: [
        "Explain why a continuous variable gives every single exact value probability zero — and why that is not a paradox",
        "Read a probability density function correctly: height as likelihood per unit, never as a probability",
        "Compute probabilities as areas for the uniform distribution, and read percentiles off the accumulated area",
        "Sketch the exponential waiting-time shape and name where heavy tails mislead the unwary",
      ],
      prerequisites: ["sb-06"],

      analogy: {
        scene:
          "A market gardener waters a long strip of soil with a travelling sprinkler that crawls end to end all night at a steady pace, pass after pass. By morning every metre of the strip is equally soaked — the far corner exactly as wet as the gate. Ask the gardener how much water landed on the two metres between the lettuces and the carrots and she can tell you to the cup. Ask her how much landed on one exact point of soil and the honest answer is nothing measurable — not because that point stayed dry, but because a point has no room to hold anything. And on the strip where she lets the sprinkler linger longer near the roses, the soil is measurably wetter per metre there than by the shed: the water is unevenly thick along the line, though every drop still lands somewhere on it.",
        bridge:
          "The strip of soil is a continuous variable; the sprinkler's pattern is its density curve; the water on a stretch is its probability. This lesson is about what changes when outcomes stop being countable: single values lose their probability entirely, stretches own it instead, and one multiplication — width times height — becomes the whole arithmetic.",
      },

      intuition: [
        "sb-06 hung probability on values: a die has six faces, each with its own bar, and the six bars together make one whole. A delivery time is a different animal. 'About 7 minutes' is not one value — between 7.2 and 7.3 minutes lie 7.21, 7.214, 7.2144, and between those lie more, without end. There is no list to write and no rungs to hang bars on. Try to split one whole of probability fairly across infinitely many exact values and every single share comes out zero — which is exactly what the mathematics says, and it is not a paradox. It is the signal that you are asking the wrong question.",
        "The right question names a stretch. 'Will the delivery take between 3 and 7 minutes?' is answerable, because that stretch has width. 'Will it take exactly 5 minutes?' is not: a single mark on the line has no width at all, and width is where probability can live. Think of the gardener's sprinkler: ask how much water fell on the two metres between the lettuces and the carrots and you get a number; ask how much fell on one exact point and the honest answer is nothing — not because the point stayed dry, but because a point cannot hold a share. The delivery WILL take some exact time. Every possible exact time carries probability zero. Both statements are true at once, and the tension between them is the whole lesson.",
        "What replaces the bars is a wetness map: where the probability settles, and how thickly. An even sprinkle covers a whole stretch at one flat rate — the delivery service that is equally likely to arrive in any minute of its ten-minute window. A favoured sprinkle is denser in some places than others — waiting times, for instance, crowd near the start and thin out slowly toward the long end. The map's height is a RATE, not an amount: probability per minute, the way a speed is kilometres per hour. Just as '80 kilometres per hour' is not itself a distance, '0.1 per minute' is not itself a probability. Multiply rate by stretch — speed by hours, height by width — and you get the amount: the share of all deliveries landing inside that stretch. And the whole map's area, everywhere along the line, always totals exactly one.",
        "Two reading aids finish the picture. First, the running total: start at the left edge and accumulate area as you walk right — a curve that climbs from zero to one, telling you the share of deliveries that had arrived by each moment. Halfway up that climb sits the median, and every 'four in five deliveries got here by this mark' statement is just another point on the same climb. Second, honesty about the far end: many real quantities — pay cheques, file sizes, insurance claims — are not gently bell-shaped. Their right tails are fat: the last one percent of the area can hold most of the money or most of the bytes. Before trusting any 'typical' claim about such data, look at the tail. The even sprinkle and the waiting-time curve are models, and the world owns rougher shapes than either.",
      ],

      terminology: [
        {
          term: "Continuous random variable",
          symbol: "X",
          plain: "A number that can land anywhere on a stretch of the number line — any arrival time between 0 and 10 minutes, not just whole minutes.",
          formal: "A random variable whose possible values form a continuum; its distribution assigns probabilities to intervals rather than to individual points.",
        },
        {
          term: "Probability density function",
          symbol: "f(x)",
          plain: "The sprinkler's wetness map: how much probability lands per unit of the number line at each spot.",
          formal: "A non-negative function whose area over an interval gives that interval's probability; total area is 1. Heights are densities (probability per unit), never probabilities.",
        },
        {
          term: "Cumulative distribution function",
          symbol: "F(x)",
          plain: "The running total of water from the left edge up to where you are standing.",
          formal: "F(x) = P(X ≤ x): the area under the PDF to the left of x — a climb from 0 to 1. The continuous version of the running sum sb-06 tabulated for discrete bars.",
        },
        {
          term: "Percentile",
          plain: "The marker where a given share of the total area has accumulated.",
          formal: "A value below which a specified fraction of the distribution lies; the median is the 50th percentile, where F crosses one half.",
        },
        {
          term: "Uniform distribution",
          symbol: "U(a, b)",
          plain: "The flat sprinkle: every stretch of the same width gets exactly the same share.",
          formal: "Flat density 1/(b − a) on [a, b] and zero elsewhere, so P(c ≤ X ≤ d) = (d − c)/(b − a) for any stretch inside the range.",
        },
        {
          term: "Exponential distribution",
          symbol: "λ",
          plain: "The waiting-time curve: tall at zero, decaying fast — many short waits, a few very long ones.",
          formal: "A distribution on [0, ∞) with density λe^(−λx) and mean 1/λ; the waiting time between events occurring at a constant average rate. Its accumulated area to time t is 1 − e^(−λt), so the far tail at t is e^(−λt).",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "distribution",
          title: "The distribution gallery: pick Uniform or Exponential — density above, accumulated area below",
        },
        {
          kind: "figure",
          spec: {
            svg: areaGrid(1, 10, 1, 4, {
              labels: ["height 0.1 per minute", "the wait X (minutes, one cell = 1)"],
            }),
            caption:
              "Probability as area, once, slowly. The uniform's strip over [0, 10] is flat at height 0.1 — ten cells of width 1 minute, each carrying 0.1 of the total. The four shaded cells (a wait landing between 3 and 7 minutes) carry width 4 × height 0.1 = 0.40 of the probability. A single exact time owns no cell at all: no width, no area, no probability of its own.",
            alt: "A one-row grid of ten cells representing the uniform distribution on 0 to 10 minutes at height 0.1; the four cells covering 3 to 7 minutes are shaded, showing P(3 ≤ X ≤ 7) = 0.4 as shaded area.",
          },
        },
      ],

      derivation: {
        title: "P(3 ≤ X ≤ 7) for the uniform on [0, 10]: probability as area, once, slowly",
        intro:
          "The whole lesson is one move done once with real numbers: a delivery equally likely to arrive in any minute of a ten-minute window, and the question 'between 3 and 7 minutes?'. Four steps, no others needed.",
        steps: [
          {
            do: "Demand that the whole strip's probability total 1 — every possible wait lies inside [0, 10].",
            math: "total area = height × width = h × 10 = 1",
            why: "Total probability 1 is the entire long run (sb-01); on a continuum it becomes total area, not a sum of bars.",
          },
          {
            do: "Solve for the flat height.",
            math: "h = 1/10 = 0.1 per minute",
            why: "A flat sprinkle over a longer stretch means a lower rate per minute — the height pays for the width, exactly as a wider garden gets less water per metre from the same sprinkler.",
          },
          {
            do: "Name the stretch the question asks about.",
            math: "width = 7 − 3 = 4 minutes",
          },
          {
            do: "Multiply: a stretch's area is its share of the whole.",
            math: "P(3 ≤ X ≤ 7) = width × height = 4 × 0.1 = 0.4",
            why: "Areas of disjoint stretches add — the same 'shares of the honest list' logic as sb-01, with widths standing in for counts.",
          },
          {
            do: "A single exact time is a stretch of width 0.",
            math: "P(X = 5.000…) = 0 × 0.1 = 0 — possible, yet probability zero",
            why: "No width means no area; the value can still occur, it just cannot own a positive share of the long run.",
          },
        ],
        result:
          "For a continuous variable, probability is area: P(c ≤ X ≤ d) = width × height for the flat sprinkle (any stretch's share is its width over the range), and exactly 0 for any single exact value. Questions must name a stretch, never a point.",
      },

      examples: [
        {
          title: "Example 1 — The ten-minute bus, four honest stretches",
          problem:
            "A tram runs every 10 minutes and you arrive at a random moment, so your wait X is uniform on [0, 10]. (a) What is the height of the flat density? (b) P(wait between 3 and 7 minutes)? (c) P(wait more than 8)? (d) P(wait exactly 5 minutes) — and where is the median?",
          steps: [
            { do: "Total probability 1 spread flat over a width of 10 minutes sets the height.", math: "height = 1/(10 − 0) = 0.1 per minute" },
            { do: "Between 3 and 7 is a 4-minute stretch.", math: "P(3 ≤ X ≤ 7) = (7 − 3) × 0.1 = 0.4" },
            { do: "More than 8 is the 2-minute stretch at the end — or the complement of '8 or less'.", math: "P(X > 8) = 2 × 0.1 = 0.2 = 1 − 0.8" },
            { do: "Exactly 5 is a point: no width, no area. The median splits the area in half.", math: "P(X = 5) = 0; median = 5.0 minutes" },
          ],
          answer:
            "Height 0.1; P(3 ≤ X ≤ 7) = 0.4; P(X > 8) = 0.2; P(X = 5) = 0. The point carries nothing, which is why P(X < 5) and P(X ≤ 5) are the same number here — 0.5 — and why the median sits at 5.0 minutes, halfway along the area.",
          check: {
            code: "print(\"uniform on [0, 10] minutes: height = 1/(10 - 0) = 0.1 per minute\")\nprint(f\"P(3 <= X <= 7) = (7 - 3) x 0.1 = {(7 - 3) * 0.1}\")\nprint(f\"P(X > 8)       = (10 - 8) x 0.1 = {(10 - 8) * 0.1}\")\nprint(f\"P(X = 5.000)   = width 0 x 0.1 = 0.0  — possible, yet probability zero\")\nprint(\"median: half the area on each side -> 5.0 minutes (the 50th percentile)\")",
            output: "uniform on [0, 10] minutes: height = 1/(10 - 0) = 0.1 per minute\nP(3 <= X <= 7) = (7 - 3) x 0.1 = 0.4\nP(X > 8)       = (10 - 8) x 0.1 = 0.2\nP(X = 5.000)   = width 0 x 0.1 = 0.0  — possible, yet probability zero\nmedian: half the area on each side -> 5.0 minutes (the 50th percentile)",
            note: "The machine repeats the same width-times-height arithmetic and agrees on every line; the point probability prints as 0.0 — the honest answer to the wrong question.",
          },
        },
        {
          title: "Example 2 — Support-chat waits: the decaying sprinkle",
          problem:
            "A support chat's replies arrive at a steady average rate of one per 4 minutes, which makes the wait until the next reply exponential with mean 4. (a) P(reply within 4 minutes)? (b) P(wait longer than 8 minutes)? (c) The median wait?",
          steps: [
            { do: "Exponential with mean 4 means rate 0.25 per minute: density 0.25·e^(−0.25x), tall at zero, decaying.", math: "λ = 1/4 = 0.25 per minute" },
            { do: "Accumulated area to 4 minutes (calculus computes this area; we use the closed form).", math: "P(X ≤ 4) = 1 − e^(−0.25×4) = 1 − e⁻¹ ≈ 0.632" },
            { do: "The far tail: more than 8 minutes is two means out.", math: "P(X > 8) = e^(−0.25×8) = e⁻² ≈ 0.135" },
            { do: "Median: the mark where the accumulated climb reaches one half.", math: "median = 4 × ln 2 ≈ 2.77 minutes" },
          ],
          answer:
            "About 63.2% of replies arrive within 4 minutes, 13.5% take longer than 8, and the median is 2.77 minutes — earlier than the mean, because this curve is right-skewed: many short waits pull the median left, a few very long waits drag the mean right. 'The average wait' and 'the typical wait' are different numbers on a skewed stretch.",
          check: {
            code: "import math\nmean = 4.0\nlam = 1 / mean\nprint(f\"support-chat waits: mean {mean:.0f} minutes, rate λ = 1/4 = {lam} per minute\")\nprint(f\"P(wait <= 4) = 1 - e^(-0.25 x 4) = {1 - math.exp(-lam * 4):.4f}\")\nprint(f\"P(wait > 8)  = e^(-0.25 x 8)     = {math.exp(-lam * 8):.4f}\")\nprint(f\"median       = 4 x ln(2)         = {mean * math.log(2):.4f} minutes\")",
            output: "support-chat waits: mean 4 minutes, rate λ = 1/4 = 0.25 per minute\nP(wait <= 4) = 1 - e^(-0.25 x 4) = 0.6321\nP(wait > 8)  = e^(-0.25 x 8)     = 0.1353\nmedian       = 4 x ln(2)         = 2.7726 minutes",
            note: "The exponential's areas come from calculus, but the reading is the lesson's: within-4 is accumulated area, beyond-8 is tail area, and the median is the halfway mark of the climb.",
          },
        },
      ],

      programming: {
        intro:
          "Probability as area, audited by the long run: 100,000 seeded draws from each of this lesson's two families. The uniform's stretch-shares and the exponential's accumulated areas land on the exact values to three decimals — and among a hundred thousand continuous draws, not one lands on the exact point 5.000000, because a point owns no area.",
        code: "import math\nimport random\n\nrandom.seed(7)\nN = 100_000\n# 1. uniform delivery times on [0, 10] minutes: probability is AREA\ndraws = [random.uniform(0, 10) for _ in range(N)]\nin_band = sum(3 <= x <= 7 for x in draws)\nat_point = sum(x == 5.0 for x in draws)\nprint(f\"uniform[0,10]: P(3 <= X <= 7)  simulated {in_band/N:.4f} | exact 4 x 0.1 = 0.4000\")\nprint(f\"               P(X = 5.000000) simulated {at_point/N:.4f} | exact 0 — no width, no area\")\n# 2. exponential support-chat waits, mean 4 minutes: probability is ACCUMULATED area\nwaits = [random.expovariate(0.25) for _ in range(N)]\nprint(f\"exponential mean 4: P(wait <= 4) simulated {sum(w <= 4 for w in waits)/N:.4f} | exact 1 - e^-1 = {1 - math.exp(-1):.4f}\")\nprint(f\"median: exact 4 x ln 2 = {4 * math.log(2):.3f} | simulated {sorted(waits)[N // 2]:.3f} minutes\")",
        output: "uniform[0,10]: P(3 <= X <= 7)  simulated 0.3997 | exact 4 x 0.1 = 0.4000\n               P(X = 5.000000) simulated 0.0000 | exact 0 — no width, no area\nexponential mean 4: P(wait <= 4) simulated 0.6321 | exact 1 - e^-1 = 0.6321\nmedian: exact 4 x ln 2 = 2.773 | simulated 2.767 minutes",
        explanation: [
          "The simulated areas land on the exact ones to three decimals — 100,000 draws settle a two-decimal question (sb-09 prices exactly how fast that settling happens).",
          "The zero line is the lesson's sharpest edge: among 100,000 simulated waits, none equalled 5.000000 exactly — a point holds no area, so it holds no probability.",
          "random.expovariate(rate) draws from the exponential family — the waiting-time model of the chat queue — and sorted(waits)[N // 2] is the simulated median, 2.767 against the exact 2.773.",
        ],
      },

      practiceConnection: {
        title: "Where the continuum is the daily reality",
        body: [
          "Nearly every number a modern data team watches all day is continuous, and the tooling reflects it. Latency dashboards never ask 'how many requests took exactly 247.113 milliseconds' — that question has probability zero — they ask 'what share finished under 300 ms' and report p50/p95/p99: percentiles of a continuous curve, read exactly the way this lesson reads them. An SLO ('99% of requests under 320 ms') is a statement about area under a latency curve, and every alert threshold is a stretch boundary, never a point.",
          "The two named families earn their keep in operations. Queueing simulators — the engines behind call-centre staffing and capacity planning — model the gaps between arrivals and the lengths of service as continuous waiting-time curves of the exponential family, whose tractable shape is what keeps those models computable at all. And heavy tails are the honest footnote to this whole subject: storage and CDN capacity planning deals with file-size distributions whose far-right area, visually negligible on a chart, holds most of the bytes — one reason 'average file size' is a planning number experienced teams have learned to distrust.",
        ],
        usedBy: [
          "latency SLO dashboards (p50/p95/p99)",
          "call-centre and queueing simulators",
          "storage and CDN capacity planning",
          "insurance claim-size modelling",
          "reliability and time-to-failure testing",
        ],
      },

      exercises: [
        {
          id: "sb-07-e1",
          tier: "beginner",
          title: "The twelve-minute tram",
          prompt:
            "A commuter rail line runs every 12 minutes, and you arrive at a random moment, so your wait X is uniform on [0, 12]. (a) What is the height of the flat density? (b) P(wait at most 3 minutes)? (c) P(wait between 4 and 9 minutes)? (d) P(wait exactly 6 minutes) — and why is the answer not 1/12, as a die-style count of twelve 'minutes' would suggest?",
          hint: "The height is set by 'total area = 1' over the whole range; every probability is width × height.",
          solution: {
            approach: "Fix the flat height from the total-area condition, then answer each part with width times height — and give the point probability its honest zero.",
            steps: [
              { do: "One whole of area across a width of 12 minutes.", math: "height = 1/(12 − 0) = 1/12 ≈ 0.0833 per minute" },
              { do: "At most 3 minutes is a 3-minute stretch.", math: "P(X ≤ 3) = 3 × 1/12 = 0.25" },
              { do: "Between 4 and 9 is a 5-minute stretch.", math: "P(4 ≤ X ≤ 9) = 5 × 1/12 ≈ 0.4167" },
              { do: "Exactly 6 is a point.", math: "P(X = 6) = 0 — no width, no area" },
            ],
            answer:
              "Height 1/12 ≈ 0.083 per minute; P(X ≤ 3) = 0.25; P(4 ≤ X ≤ 9) = 5/12 ≈ 0.417; P(X = 6) = 0. The 1/12 instinct treats each minute as one of twelve equally likely outcomes — but a minute is a stretch, not a point: the probability of landing somewhere inside minute 6 is 1/12, and the probability of landing on its exact start is zero.",
          },
        },
        {
          id: "sb-07-e2",
          tier: "intermediate",
          title: "Battery lifetimes, decaying",
          prompt:
            "A cluster's hard drives fail at a steady average rate of one per 500 hours of operation per drive, so the time between failures of a given drive is exponential with mean 500 hours. (a) P(a drive survives at least its mean — 500 hours)? (b) The median time between failures? (c) P(the next failure takes more than 1,500 hours)? (d) In one sentence, why is the median so much shorter than the mean?",
          hint: "For the exponential, the tail beyond time t is e^(−t/mean) and the median is mean × ln 2.",
          solution: {
            approach: "Use the exponential's tail formula for the two survival parts, the median's closed form for the halfway mark, then explain the skew in words.",
            steps: [
              { do: "Surviving past the mean is the tail at t = 500.", math: "P(X > 500) = e^(−500/500) = e⁻¹ ≈ 0.368" },
              { do: "Median: the climb reaches one half.", math: "median = 500 × ln 2 ≈ 346.6 hours" },
              { do: "Three means out: the tail again.", math: "P(X > 1,500) = e^(−1500/500) = e⁻³ ≈ 0.0498" },
              { do: "The shape explains the gap.", math: "tall near zero, long right tail: many early deaths pull the median left, rare giants drag the mean right" },
            ],
            answer:
              "About 36.8% of drives outlive the 500-hour mean; the median is 500 × ln 2 ≈ 346.6 hours; only 5.0% run past 1,500 hours. The median is shorter than the mean because the exponential is right-skewed — half of all drives fail within 346.6 hours, but the few long-lived ones stretch the average upward.",
          },
        },
        {
          id: "sb-07-e3",
          tier: "advanced",
          title: "A density you must scale yourself",
          prompt:
            "A consultancy models a project task's duration with the density f(x) = c·x on [0, 2] weeks: zero at the start, ramping up linearly to the deadline at 2 weeks. (a) Find the constant c so that the total area is exactly 1. (b) Compute P(X ≤ 1). (c) Compute P(0.5 ≤ X ≤ 1.5). (d) Find the median duration. (Starter below.)",
          hint: "Total area under c·x from 0 to 2 is c × 2²/2 = 2c — set it equal to 1. The accumulated area to t is then F(t) = t²/4.",
          starter: "import math\n# total area under f(x) = c*x on [0, 2] must equal 1\n# (a) solve for c, then use accumulated area F(t) = t²/4\n# (b) P(X <= 1), (c) P(0.5 <= X <= 1.5), (d) the median\n",
          solution: {
            approach: "First make the curve a legal density by forcing its total area to 1 — that pins c — then answer interval questions with the accumulated area F(t) = t²/4, exactly as with the uniform but with a ramp instead of a flat strip.",
            steps: [
              { do: "The triangle under c·x on [0, 2] has area c × (2²/2) = 2c.", math: "2c = 1 → c = 1/2, so f(x) = x/2" },
              { do: "Accumulated area to t: F(t) = t²/4 (check: F(2) = 1).", math: "P(X ≤ 1) = 1²/4 = 0.25" },
              { do: "A stretch is the difference of two accumulated areas.", math: "P(0.5 ≤ X ≤ 1.5) = (1.5² − 0.5²)/4 = (2.25 − 0.25)/4 = 0.5" },
              { do: "Median: F(m) = 0.5.", math: "m²/4 = 0.5 → m = √2 ≈ 1.414 weeks" },
            ],
            answer:
              "c = 1/2; P(X ≤ 1) = 0.25; P(0.5 ≤ X ≤ 1.5) = 0.5; median √2 ≈ 1.414 weeks. The ramp weights late weeks more heavily than early ones — the halfway mark of the area (1.414 weeks) sits past the halfway mark of the range (1 week), which is the whole point of a non-flat density: stretches of equal width stop carrying equal probability.",
            check: {
              code: "# density f(x) = x/2 on [0, 2]: accumulated area F(t) = t²/4 (checked by differentiation)\nfor lo, hi in ((0.0, 1.0), (0.5, 1.5), (0.0, 2.0)):\n    area = (hi * hi - lo * lo) / 4\n    print(f\"P({lo} <= X <= {hi}) = ({hi}² - {lo}²)/4 = {area:.4f}\")\nimport math\nprint(f\"median m solves m²/4 = 0.5  ->  m = √2 = {math.sqrt(2):.4f}\")",
              output: "P(0.0 <= X <= 1.0) = (1.0² - 0.0²)/4 = 0.2500\nP(0.5 <= X <= 1.5) = (1.5² - 0.5²)/4 = 0.5000\nP(0.0 <= X <= 2.0) = (2.0² - 0.0²)/4 = 1.0000\nmedian m solves m²/4 = 0.5  ->  m = √2 = 1.4142",
            },
          },
        },
      ],

      quiz: [
        {
          id: "sb-07-q1",
          prompt: "A density curve has height 0.25 at x = 5. What does the number 0.25 actually mean?",
          options: [
            "The probability that X equals exactly 5 is 0.25",
            "A rate of 0.25 probability per unit near x = 5 — likelihood per unit, not a probability; only areas are probabilities",
            "That 25% of all values fall below 5",
            "The probability that X lands within 0.25 of 5",
          ],
          correctIndex: 1,
          explanation:
            "Height is a density: probability per unit of the number line, like a speed is distance per hour. To get a probability you must multiply by a width — integrate over a stretch. A tall spike can have height 5 and still carry almost no probability if it is narrow.",
        },
        {
          id: "sb-07-q2",
          prompt: "For a delivery time uniform on [0, 10] minutes, what is P(X = 5.000 exactly)?",
          options: [
            "0.1 — the height of the strip at that point",
            "One divided by infinity — an infinitely small positive probability",
            "0 — a single exact value has no width, so no area and no probability, even though some exact value must occur",
            "0.5 — it is the middle of the strip",
          ],
          correctIndex: 2,
          explanation:
            "Probability lives in stretches. The wait will take SOME exact value and every exact value has probability zero — possible yet probability zero is normal on a continuum, not a contradiction. The 0.1 answer confuses the height (a rate) with an amount.",
        },
        {
          id: "sb-07-q3",
          prompt: "The same uniform wait on [0, 10] minutes: P(X > 8) equals",
          options: [
            "0.8, the accumulated area up to 8 minutes",
            "0.2 — the 2-minute stretch at the end: width 2 × height 0.1 (equivalently, 1 − P(X ≤ 8))",
            "0.1, the strip's height at 8 minutes",
            "0 — beyond 8 minutes is a single point",
          ],
          correctIndex: 1,
          explanation:
            "'More than 8' names the stretch from 8 to 10: width 2 at height 0.1 gives 0.2. The complement agrees — P(X ≤ 8) = 0.8, so 1 − 0.8 = 0.2 — and the height itself, 0.1, is a rate, not a probability.",
        },
      ],

      misconceptions: [
        {
          myth: "The height of a density curve is the probability of that value.",
          why: "Histogram bars carry counts and shares, so a curve's vertical axis reads as 'the chance of this value'.",
          reality:
            "Height is probability PER UNIT — a rate. It can even exceed 1: a uniform on [0, 0.5] has height 2 over its range. Only area — height times width — is a probability, which is why every well-posed question names a stretch.",
        },
        {
          myth: "If P(X = exact value) = 0, that value can never happen.",
          why: "For dice lists, probability zero really did mean impossible — the habits of countable outcomes carry over.",
          reality:
            "The delivery takes some exact time; every possible exact time carries probability zero. On a continuum, probability zero does not mean impossible — it means single values are too thin to hold a share. Ask about stretches.",
        },
        {
          myth: "File sizes and incomes look roughly symmetric, so the far tail can be ignored in planning.",
          why: "The bulk of the data looks bell-ish, and the extreme values look too rare to matter on any chart.",
          reality:
            "Many real quantities are heavy-tailed: the last 1% of the area can hold most of the bytes or most of the dollars. Averages and bell rules tuned to the gentle middle systematically underprice the extremes — capacity and risk plans built on them fail exactly when they matter.",
        },
      ],

      takeaways: [
        "A continuum has no countable list: probability abandons points entirely and lives in areas — width times height.",
        "The PDF is a rate (probability per unit), never a probability; the CDF is the accumulated climb from 0 to 1, and percentiles are marks on that climb.",
        "Uniform on [a, b]: flat height 1/(b − a), and any stretch's probability is its width over the range.",
        "Exponential: waiting times at a steady average rate — tall at zero, long right tail, median below the mean.",
        "Heavy tails are real: incomes, file sizes and claim sizes put most of their mass-money in the far right — check the tail before quoting a typical value.",
      ],
    },

    // =========================================================================
    // sb-08 — THE NORMAL DISTRIBUTION
    // =========================================================================
    {
      slug: "sb-08",
      title: "The Normal Distribution",
      minutes: 30,
      summary:
        "One curve, two dials: a centre and a spread. The 68-95-99.7 rule turns the spread into instant shares, z-scores turn every bell into the same bell, and three famous numbers — 1.645, 1.96, 2.576 — follow this course to its last page.",
      objectives: [
        "Recognise the normal curve and name its two dials: μ where it is centred, σ how widely it spreads",
        "Apply the 68-95-99.7 rule to read shares straight off a bell, and say what it rounds",
        "Standardize with z = (x − μ)/σ — sa-09's move, now for chance models — so one table serves every bell",
        "Quote the three central-band numbers 1.645, 1.96, 2.576 and name which later tools reuse them",
      ],
      prerequisites: ["sb-07"],

      analogy: {
        scene:
          "Every Saturday the members of a village archery club shoot a hundred arrows at the same paper target, then pin the fresh sheet on the clubhouse wall beside a decade of old ones. No two sheets are ever identical, yet every sheet tells the same story: holes crowd thickest around the gold, thin outwards in rings, and peter into the occasional lonely mark at the rim. Move the club's aim point two paces left, and next month's whole cloud moves with it; hand the bow to a shakier cousin, and the cloud spreads — but the paper still holds exactly a hundred holes, so a wider cloud is always a flatter one. After a season on the wall, any member can hold a new sheet at arm's length and say, before counting a single hole: about two-thirds of these sit within a hand's-width of the gold.",
        bridge:
          "That pin wall is a picture book of the bell curve: a centre where values crowd, a spread that widens or flattens but never changes the total, and a rule of thumb — about two-thirds within one typical-miss of centre — that holds on every sheet ever pinned. This lesson names the curve, gives it its two dials, and turns the archer's rule of thumb into the 68-95-99.7 rule the rest of this course keeps quoting.",
      },

      intuition: [
        "Why does one shape describe so many things? Because so many measurements are the sum of many small, separate nudges. An arrow's landing spot is wind plus grip plus release plus a dozen smaller factors; a machined part's length is tool vibration plus temperature plus material grain; an exam score is hundreds of question-level influences piled up. When lots of small independent nudges add up, their sum crowds around a centre in a shape that is symmetric, single-peaked, and dies off quickly at the edges — and always the same silhouette. The shape has exactly two dials: where the centre sits, and how wide the scatter is. Turn the centre dial and the cloud slides; turn the spread dial and it widens, with the total never changing, so a wider cloud is necessarily a flatter one. Two dials, one shape: that is why one short set of numbers can serve every bell in the world.",
        "The shape earns its keep through one rule of thumb. Measure the scatter in its own units — the archer's 'typical miss' — and count the arrows: about two-thirds land within one typical-miss of the centre, about nineteen-twentieths within two, and all but three in a thousand within three. Those three shares are so stable across every bell that practitioners carry them as a named rule (the name arrives in the next section), and they collapse a three-hundred-page table into three numbers you can hold in your head. But carry the honesty alongside: 'three in a thousand' is not 'never'. On a million-request day, the three-in-a-thousand band beyond three typical-misses still catches about three thousand requests. Small shares of huge numbers are routine numbers.",
        "The second superpower: every bell is the same bell in different clothes. Take any value, subtract the centre, divide by the spread, and you have expressed it in spread-units — the common currency. A person 16 cm above a 170 cm centre with 8 cm of spread, and an API call 50 ms above a 250 ms centre with 25 ms of spread, are both 'two spread-units out', and they share one answer: about two and a half percent of their bells sit beyond them. You met this move in Part A, where it let you compare a 90 on one exam with a 90 on another; here it does the same job for chance models, and it is why one table — the standard bell's — answers every bell's questions. Three readouts from that table become course constants: the spread-unit marks that fence in the middle ninety, ninety-five, and ninety-nine percent.",
        "And why does the bell keep appearing in data work? Averages. Not because individual things are bell-shaped — often they are not — but because averages of many draws are, almost regardless of what the individual draws look like. A single delivery time can be skewed and lumpy; the average of a thousand delivery times is a bell that hugs the centre and tightens as you average more. That deep result — the central limit theorem — is Part C's centrepiece, and this lesson builds the vocabulary it will need. One honesty note first: the bell is a model, not a law of nature. Real data can be bell-ish with heavier edges, and the square-root law you meet in the next lesson is more general than the bell itself. Check the shape — a histogram, at minimum — before trusting the rule.",
      ],

      terminology: [
        {
          term: "Normal distribution",
          symbol: "N(μ, σ)",
          plain: "The bell: a centre and a spread, and everything else about the shape fixed.",
          formal: "A symmetric, single-peaked distribution with mean μ and standard deviation σ; we write N(μ, σ), so N(170, 8) means centre 170, spread 8. (Some texts write N(μ, σ²) with the variance instead — always check a book's convention.)",
        },
        {
          term: "The 68-95-99.7 rule",
          plain: "The archer's rule of thumb, made exact enough for the pocket: about 68% of a bell within one σ of μ, about 95% within two σ, about 99.7% within three σ.",
          formal: "For any normal distribution: P(μ−σ ≤ X ≤ μ+σ) ≈ 0.68, P(μ−2σ ≤ X ≤ μ+2σ) ≈ 0.95, P(μ−3σ ≤ X ≤ μ+3σ) ≈ 0.997 — the roundings of 0.6827, 0.9545 and 0.9973.",
        },
        {
          term: "Standardization (z-score)",
          symbol: "z",
          plain: "Distance from the centre, measured in spread-units: the common currency of every bell.",
          formal: "z = (x − μ)/σ, a value's distance from the mean in standard deviations. X is normal with centre μ and spread σ exactly when its z-score is standard normal — sa-09's move applied to chance models.",
        },
        {
          term: "Standard normal",
          symbol: "Z ~ N(0, 1)",
          plain: "The reference bell: centre 0, spread 1 — the one bell every other bell is translated into.",
          formal: "The normal distribution with mean 0 and standard deviation 1; its accumulated-share function is written Φ(z), the one lookup that serves every normal problem after standardizing.",
        },
        {
          term: "The three central numbers",
          symbol: "1.645, 1.96, 2.576",
          plain: "The spread-unit marks that fence in the middle 90%, 95% and 99% of any bell.",
          formal: "Central coverage 0.90, 0.95, 0.99 needs ±1.645σ, ±1.960σ, ±2.576σ: Φ(1.645) ≈ 0.95 leaves 5% above; Φ(1.96) ≈ 0.975 leaves 2.5% above; Φ(2.576) ≈ 0.995 leaves 0.5% above. Part C hangs every 95% interval on 1.96.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "normal",
          title: "The bell with two dials: slide μ, stretch σ, shade a share",
        },
        {
          kind: "graph",
          spec: {
            xMin: 120,
            xMax: 220,
            yMin: -0.05,
            yMax: 1.12,
            curves: [
              {
                expr: "exp(-((x - mu)**2)/(2*sigma**2))",
                label: "exp(−(x − μ)² / (2σ²)) — the bell's engine, peak pinned at 1",
              },
            ],
            params: [
              { name: "mu", label: "μ (the centre dial)", min: 150, max: 190, step: 1, initial: 170 },
              { name: "sigma", label: "σ (the spread dial)", min: 2, max: 16, step: 0.5, initial: 8 },
            ],
            caption:
              "The bell's whole engine is one line: distance from the centre, squared, divided by twice the spread's square, negated, and exponentiated. Slide μ and the whole curve glides left or right; stretch σ and it trades height for width — the peak here is pinned at height 1 so you can watch that trade happen, which is the archery wall's lesson: a wider cloud must be a flatter one, because the total never changes. The lab above shows the real density, rescaled by 1/(σ√(2π)) so the total area is always exactly one whole.",
          },
        },
      ],

      derivation: {
        title: "P(X > 186) for heights N(170, 8): the same answer in raw centimetres and in z units",
        intro:
          "The rule is only useful if switching between a bell's own units and shared spread-units is lossless. Adult heights, centre 170 cm, spread 8 cm: one question worked in both currencies, then the rule's three bands priced.",
        steps: [
          {
            do: "Name the bell and the question.",
            math: "X ~ N(170, 8): P(X > 186) = ?",
          },
          {
            do: "Translate the boundary into spread-units.",
            math: "z = (186 − 170)/8 = 16/8 = 2",
            why: "sa-09's standardizing move applied to a chance model: how many spreads the boundary sits from the centre.",
          },
          {
            do: "State the question in the common currency.",
            math: "P(X > 186) = P(Z > 2)",
            why: "Subtracting the centre and dividing by the spread turns this bell into the standard bell without changing the question's answer.",
          },
          {
            do: "Price it with the rule's ±2σ band.",
            math: "P(−2 ≤ Z ≤ 2) ≈ 0.95 → each tail ≈ 0.025 → P(Z > 2) ≈ 0.025",
            why: "The bell is symmetric, so the 5% living outside the ±2σ band splits evenly: 2.5% in the upper tail, 2.5% in the lower.",
          },
          {
            do: "Exact value, for honesty.",
            math: "1 − Φ(2) = 0.0228 — the rule's 2.5% is a rounding of 2.28%",
          },
          {
            do: "The other bands, same arithmetic.",
            math: "±1σ: 68.3% (tails 15.9% each) · ±3σ: 99.7% (tails 0.135% each)",
          },
        ],
        result:
          "About 2.5% of adults are taller than 186 cm — exactly 2.28%. Every bell question reduces to two moves: how many spread-units out is the boundary, then one rule (or one lookup). The raw-centimetre and the z-unit routes agree, always.",
      },

      examples: [
        {
          title: "Example 1 — Heights N(170, 8), worked raw and in z",
          problem:
            "Adult heights in a large population are approximately normal with mean 170 cm and standard deviation 8 cm. (a) What share is taller than 186 cm? (b) What share falls between 154 and 186 cm? (c) What share is shorter than 154 cm?",
          steps: [
            { do: "Taller than 186: the boundary is 16 cm above centre = 2 spreads.", math: "z = (186 − 170)/8 = +2 → P ≈ 2.5%" },
            { do: "Between 154 and 186: exactly the rule's ±2σ band.", math: "154 = 170 − 2×8 → P(154 ≤ X ≤ 186) ≈ 95%" },
            { do: "Shorter than 154: the mirror image of (a).", math: "z = (154 − 170)/8 = −2 → P ≈ 2.5%" },
            { do: "Audit the books: the three shares must account for everyone.", math: "2.5% + 95% + 2.5% = 100%" },
          ],
          answer:
            "About 2.5% taller than 186 cm, about 95% between 154 and 186, about 2.5% shorter than 154 (exact values: 2.28%, 95.45%, 2.28%). Raw centimetres and z-units give the same numbers — the currencies agree because standardizing changes the ruler, not the question.",
          check: {
            code: "import math\ndef Phi(z):\n    return 0.5 * (1 + math.erf(z / math.sqrt(2)))\nmu, sigma = 170.0, 8.0\nprint(f\"186 cm is z = (186 - 170)/8 = {(186 - mu) / sigma:.0f} standard deviations above the mean\")\nprint(f\"P(X > 186)        = P(z > 2)   = {1 - Phi(2):.4f}   (the rule says about 2.5%)\")\nprint(f\"P(154 <= X <= 186) = P(-2 <= z <= 2) = {Phi(2) - Phi(-2):.4f}   (the rule says about 95%)\")\nprint(f\"P(X < 154)        = P(z < -2)  = {Phi(-2):.4f}\")",
            output: "186 cm is z = (186 - 170)/8 = 2 standard deviations above the mean\nP(X > 186)        = P(z > 2)   = 0.0228   (the rule says about 2.5%)\nP(154 <= X <= 186) = P(-2 <= z <= 2) = 0.9545   (the rule says about 95%)\nP(X < 154)        = P(z < -2)  = 0.0228",
            note: "math.erf is the standard library's route to exact bell areas: Φ(z) = 0.5·(1 + erf(z/√2)). The rule's 2.5% and 95% are the pocket roundings of 2.28% and 95.45%.",
          },
        },
        {
          title: "Example 2 — Setting a p95 latency budget",
          problem:
            "An endpoint's response time is well modelled as N(250, 25) ms. (a) What share of requests finishes under 300 ms? (b) The team wants a p95 budget — a time only 5% of requests exceed. Set it. (c) A colleague proposes 299 ms, 'the mean plus 1.96 sigma'. What is wrong with that?",
          steps: [
            { do: "300 ms is two spreads above centre.", math: "z = (300 − 250)/25 = +2 → P(X ≤ 300) ≈ 97.5%" },
            { do: "p95 leaves 5% in the upper tail alone: the boundary is the 95th percentile, z = 1.645.", math: "250 + 1.645 × 25 = 291.1 ms" },
            { do: "1.96 is the CENTRAL-band number: it fences the middle 95% with 2.5% on each side.", math: "250 + 1.96 × 25 = 299 ms = p97.5, not p95" },
            { do: "Check: the central band it does define.", math: "95% of requests sit in 201–299 ms (2.5% each side)" },
          ],
          answer:
            "(a) About 97.5% (exact 97.72%). (b) p95 = 291.1 ms. (c) 299 ms is the 97.5th percentile, not the 95th: 1.96 spends 2.5% in EACH tail, while a p95 threshold wants all 5% in ONE tail, which is the 1.645 mark. One-sided versus central is the classic table mix-up — and the reason the three numbers travel with their labels.",
          check: {
            code: "import math\ndef Phi(z):\n    return 0.5 * (1 + math.erf(z / math.sqrt(2)))\nmu, sigma = 250.0, 25.0\nprint(f\"P(X <= 300) = P(z <= 2.0) = {Phi(2):.4f} of requests under 300 ms\")\nprint(f\"95% central band: {mu - 1.96 * sigma:.0f}–{mu + 1.96 * sigma:.0f} ms (2.5% each side)\")\nprint(f\"p95 (5% slower)   = 250 + 1.645 x 25 = {mu + 1.645 * sigma:.1f} ms\")",
            output: "P(X <= 300) = P(z <= 2.0) = 0.9772 of requests under 300 ms\n95% central band: 201–299 ms (2.5% each side)\np95 (5% slower)   = 250 + 1.645 x 25 = 291.1 ms",
            note: "The two numbers 1.96 and 1.645 answer different questions on the same bell: 2.5% per tail versus 5% in one tail. Latency SLOs are one-sided, so they eat the 1.645.",
          },
        },
      ],

      programming: {
        intro:
          "The bell, computed from scratch with nothing but the standard library: math.erf supplies exact areas (Φ), a short bisection inverts it to find quantiles, and one run prints the 68-95-99.7 rule's exact values, the three central numbers, and this lesson's height example. No table, no imports beyond math.",
        code: "import math\n\ndef Phi(z):\n    return 0.5 * (1 + math.erf(z / math.sqrt(2)))\n\ndef quantile(p):\n    lo, hi = -10.0, 10.0\n    for _ in range(80):\n        mid = (lo + hi) / 2\n        if Phi(mid) < p: lo = mid\n        else: hi = mid\n    return (lo + hi) / 2\n\nfor k in (1, 2, 3):\n    print(f\"within ±{k}σ: {Phi(k) - Phi(-k):.4f} of a bell   beyond: {1 - (Phi(k) - Phi(-k)):.4f}\")\nfor level, p in ((\"90%\", 0.95), (\"95%\", 0.975), (\"99%\", 0.995)):\n    print(f\"{level} central band: ±{quantile(p):.3f}σ\")\nmu, sigma = 170.0, 8.0\nprint(f\"N(170, 8): P(X > 186) = P(z > 2) = {1 - Phi(2):.4f}\")",
        output: "within ±1σ: 0.6827 of a bell   beyond: 0.3173\nwithin ±2σ: 0.9545 of a bell   beyond: 0.0455\nwithin ±3σ: 0.9973 of a bell   beyond: 0.0027\n90% central band: ±1.645σ\n95% central band: ±1.960σ\n99% central band: ±2.576σ\nN(170, 8): P(X > 186) = P(z > 2) = 0.0228",
        explanation: [
          "math.erf is the one special function the bell needs: Φ(z) = 0.5·(1 + erf(z/√2)) turns every normal question into a single line of Python — this is what 'looking it up in the table' becomes.",
          "No closed-form inverse exists, so quantile() finds 1.645, 1.960 and 2.576 by bisection: 80 halvings of the bracket pin each number to full float precision. Table-free statistics is two short functions.",
          "The printed bands expose the rule as the rounding it is — 68.27%, 95.45%, 99.73% — pocket numbers for quick checks, exact numbers for audits.",
        ],
      },

      practiceConnection: {
        title: "The bell at work — and its three numbers",
        body: [
          "Quality control runs on this lesson almost literally. Statistical process control charts plot a product's measurements through time and set alarm lines three spreads either side of the target — the 99.7% band — because ordinary wobble crosses that line only about three times in a thousand, so a point outside is real evidence the process shifted rather than jiggled. 'Six Sigma' quality programmes are the same arithmetic pushed further out the tails. Latency and error-budget work is the modern echo: p95 and p99 thresholds are one-sided bell readings, and an error budget is a share of tail area you have agreed to spend.",
          "The three central numbers follow you to the end of the course. 1.96 fences the middle 95% — Part C hangs every 95% confidence interval on it, and the 'plus or minus three points' on a national poll is this lesson's arithmetic with a different spread. 1.645 is the one-sided 95% mark — finance's 95% Value-at-Risk reports the loss level that only 5% of modelled days exceed. 2.576 fences the middle 99% and prices the jump from '95% confident' to '99% confident'. Three numbers, reusable across every bell you will ever meet — which is the entire point of standardizing.",
        ],
        usedBy: [
          "statistical process control (±3σ alarm limits)",
          "p95/p99 latency SLOs and error budgets",
          "95% Value-at-Risk reporting in finance",
          "polling margin-of-error arithmetic (Part C)",
          "Six Sigma quality programmes",
        ],
      },

      exercises: [
        {
          id: "sb-08-e1",
          tier: "beginner",
          title: "Rice bags by the rule",
          prompt:
            "A packing line fills rice bags to a normal distribution with mean 500 g and standard deviation 20 g. Using the 68-95-99.7 rule (no tables, no code): (a) What share of bags weighs between 480 and 520 g? (b) Between 440 and 560 g? (c) What share weighs MORE than 540 g? (d) Roughly what weight is exceeded by only about 0.15% of bags?",
          hint: "Convert each boundary to spread-units first: 480 is one spread below centre, 560 is three above, and so on.",
          solution: {
            approach: "Translate every boundary into a number of spreads from the centre, then read the three shares off the rule — remembering that tails split evenly by symmetry.",
            steps: [
              { do: "480–520 g is centre ± 20 g = ±1σ.", math: "≈ 68% of bags" },
              { do: "440–560 g is centre ± 60 g = ±3σ.", math: "≈ 99.7% of bags" },
              { do: "540 g is +2σ: 95% live inside ±2σ, the rest split evenly.", math: "P(X > 540) ≈ 5%/2 = 2.5%" },
              { do: "0.15% in the upper tail is the +3σ edge.", math: "500 + 3 × 20 = 560 g" },
            ],
            answer:
              "About 68%, about 99.7%, about 2.5%, and 560 g. The last two parts are the same symmetry move: whatever the rule leaves outside a band splits in half, one half per tail — 2.5% above +2σ, 0.15% above +3σ.",
          },
        },
        {
          id: "sb-08-e2",
          tier: "intermediate",
          title: "Reverse-engineer the saw",
          prompt:
            "A sawmill cuts planks whose lengths follow a normal distribution with standard deviation 2 cm but an unknown centre setting μ. An auditor measures a large run and finds that 2.5% of planks exceed 201.2 cm. (a) Recover the saw's centre μ. (b) What share of planks is shorter than 196.4 cm?",
          hint: "2.5% above the boundary means the boundary sits exactly at μ + 1.96σ — the rule's ±2σ band leaves 2.5% per tail.",
          solution: {
            approach: "Use the tail share to place the boundary in spread-units, solve backwards for the centre, then answer the second question with the recovered bell.",
            steps: [
              { do: "2.5% above the boundary puts it at +1.96 spreads.", math: "201.2 = μ + 1.96 × 2 → μ = 201.2 − 3.92 = 197.28 cm" },
              { do: "Now standardize 196.4 with the recovered centre.", math: "z = (196.4 − 197.28)/2 = −0.44" },
              { do: "Read the accumulated share below −0.44.", math: "P(Z < −0.44) = 0.3300" },
            ],
            answer:
              "The centre is 197.28 cm, and 33.0% of planks fall short of 196.4 cm. Tail information is centre information read backwards: a 2.5% upper tail pins the boundary at exactly +1.96 spreads, which is why quantiles are measurement tools, not just lookup numbers.",
            check: {
              code: "import math\ndef Phi(z):\n    return 0.5 * (1 + math.erf(z / math.sqrt(2)))\nmu = 201.2 - 1.96 * 2\nz = (196.4 - mu) / 2\nprint(f\"centre: mu = 201.2 - 1.96 x 2 = {mu:.2f} cm\")\nprint(f\"P(X < 196.4) = P(z < (196.4 - 197.28)/2 = -0.44) = {Phi(z):.4f}\")",
              output: "centre: mu = 201.2 - 1.96 x 2 = 197.28 cm\nP(X < 196.4) = P(z < (196.4 - 197.28)/2 = -0.44) = 0.3300",
            },
          },
        },
        {
          id: "sb-08-e3",
          tier: "advanced",
          title: "The helpdesk band and the 1% longest calls",
          prompt:
            "A helpdesk models support-call lengths as N(12, 3) minutes. (a) It advertises '95% of calls handled within a time band' — which band? (b) Exactly what share of calls falls OUTSIDE 6–18 minutes? (c) The 1% longest calls trigger a callback review: above what length does that start? Use the rule for (a) and exact computation for (b) and (c). (Starter below.)",
          hint: "(a) is the central 95% band; (b) is both tails at ±2σ computed exactly; (c) needs the 99th percentile, z = 2.326.",
          starter: "import math\n\ndef Phi(z):\n    return 0.5 * (1 + math.erf(z / math.sqrt(2)))\n# (a) the 95% band: mean ± 1.96 sigma\n# (b) exact share of calls outside 6-18 minutes\n# (c) the 99th percentile: mean + 2.326 sigma\n",
          solution: {
            approach: "The advertised band is the central 95% — two spreads out either side, using the rule's rounded edges. For the exact tail and the 99th percentile, compute Φ with erf rather than rounding.",
            steps: [
              { do: "The central 95% band sits at ±1.96σ (the rule's 'two spreads').", math: "12 ± 2 × 3 → 6 to 18 minutes" },
              { do: "Outside that band: both tails at z = ±2, computed exactly.", math: "2 × (1 − Φ(2)) = 2 × 0.0228 = 0.0455" },
              { do: "The 1% longest: the 99th percentile, z = 2.326.", math: "12 + 2.326 × 3 = 18.98 minutes" },
            ],
            answer:
              "The advertised band is 6–18 minutes; exactly 4.55% of calls fall outside it (not 5% — the rule rounds); and callback review starts at 18.98 minutes. Note the audit habit: the rule gave the band in one breath, and the exact computation then priced the rule's rounding.",
            check: {
              code: "import math\ndef Phi(z):\n    return 0.5 * (1 + math.erf(z / math.sqrt(2)))\nmu, sigma = 12.0, 3.0\nprint(f\"P(call > 18) = P(z > 2) = {1 - Phi(2):.4f} — two σ above the 12-minute mean\")\nprint(f\"P(call < 6 or call > 18) = {2 * (1 - Phi(2)):.4f} — both tails together\")\nprint(f\"the 1% slowest calls start at 12 + 2.326 x 3 = {mu + 2.326 * sigma:.2f} minutes\")",
              output: "P(call > 18) = P(z > 2) = 0.0228 — two σ above the 12-minute mean\nP(call < 6 or call > 18) = 0.0455 — both tails together\nthe 1% slowest calls start at 12 + 2.326 x 3 = 18.98 minutes",
            },
          },
        },
      ],

      quiz: [
        {
          id: "sb-08-q1",
          prompt:
            "Adult heights are approximately N(170, 8) cm. Using the 68-95-99.7 rule, roughly what share of adults is taller than 186 cm?",
          options: [
            "About 5% — that is the rule's number for two standard deviations",
            "About 2.5% — 95% live within ±2σ, and the leftover 5% splits evenly, with 186 on the upper edge",
            "About 0.15% — that is the rule's number for three standard deviations",
            "About 32% — that is the rule's number for one standard deviation",
          ],
          correctIndex: 1,
          explanation:
            "186 = 170 + 2×8 sits exactly on the +2σ edge. The rule puts about 95% inside the ±2σ band; the remaining 5% splits by symmetry into 2.5% per tail (exact value: 2.28%). Beyond-two-spreads is unusual, not vanishing.",
        },
        {
          id: "sb-08-q2",
          prompt: "Which band contains about 95% of a normal distribution?",
          options: [
            "μ ± 1σ — the innermost band of the rule",
            "μ ± 2σ — the rule's middle band (95.45% exactly)",
            "μ ± 3σ — the rule's outermost band",
            "μ ± 1.645σ — the 95% one-sided mark",
          ],
          correctIndex: 1,
          explanation:
            "About 68% within one spread, about 95% within two, about 99.7% within three. The 1.645 distractor is the one-sided 95% threshold (all 5% in one tail) — it fences only the central 90%, which is exactly the p95 mix-up from Example 2.",
        },
        {
          id: "sb-08-q3",
          prompt:
            "An API's response time is N(250, 25) ms and a request logs 300 ms. What does its z-score of +2 tell you?",
          options: [
            "The request was 2 ms slower than average",
            "The request took twice as long as the mean",
            "It sat two standard deviations above the mean — only about 2.5% of requests are slower, so it is unusual but not freakish",
            "Normal data never reaches 2 standard deviations above the mean, so the log must be an error",
          ],
          correctIndex: 2,
          explanation:
            "z counts spread-units from centre: 300 = 250 + 2×25. About 97.5% of requests finish faster and 2.5% slower — outside the 95% band, yet entirely within a healthy bell's behaviour. The last option is the 3-in-a-thousand fallacy in miniature.",
        },
      ],

      misconceptions: [
        {
          myth: "68-95-99.7 are exact percentages.",
          why: "The three numbers are taught as a package and quoted everywhere with total confidence.",
          reality:
            "They are roundings of 68.27%, 95.45% and 99.73%. Fine for pocket arithmetic; when a claim or a contract hinges on the third decimal, compute Φ exactly — this lesson's program does it in one line.",
        },
        {
          myth: "Anything beyond ±3σ is impossible — or at least an error worth an alert.",
          why: "99.7% sounds like 'all', and three in a thousand feels indistinguishable from zero.",
          reality:
            "0.27% outside ±3σ is 2,700 requests in a million-request day, or thousands of healthy adults taller than 194 cm. Rare per event, routine in bulk: an alerting rule at 3σ pages you on perfectly ordinary traffic.",
        },
        {
          myth: "Any symmetric, single-peaked dataset is normal, so the rule applies.",
          why: "Many real histograms do look bell-ish, and the rule is so handy it invites use everywhere.",
          reality:
            "The rule is a property of one curve family. Bell-ish data can carry heavier tails — the 0.15% beyond +3σ becomes 1% or 5%. Check the shape (a histogram at minimum, and Part C's quantile checks) before quoting 95%.",
        },
      ],

      takeaways: [
        "Two dials: μ centres the bell, σ spreads it — and the shape is otherwise fixed, which is why one table serves every bell.",
        "68-95-99.7: about 68% within 1σ, 95% within 2σ, 99.7% within 3σ — roundings of 68.27/95.45/99.73, with tails splitting evenly by symmetry.",
        "z = (x − μ)/σ translates any bell into the one standard bell — sa-09's move, now for chance models.",
        "1.645, 1.96, 2.576 fence the central 90/95/99% — and 1.96 returns in every 95% interval of Part C.",
        "Bells appear because averages pile up many small nudges — the central limit theorem, Part C's promise; and 2σ out is unusual, never impossible.",
      ],
    },

    // =========================================================================
    // sb-09 — AVERAGES OF CHANCE: THE LAW OF LARGE NUMBERS
    // =========================================================================
    {
      slug: "sb-09",
      title: "Averages of Chance: The Law of Large Numbers",
      minutes: 30,
      summary:
        "One coin flip is chaos; ten thousand are bookkeeping. The running average settles toward the long-run centre, and its wobble shrinks by the square root of the count — the derivation behind Var(x̄) = σ²/n that sc-03 builds the whole sampling theory on.",
      objectives: [
        "State the law of large numbers in plain words: the running average of many independent draws settles toward the distribution's centre",
        "Explain WHY averaging shrinks wobble — lucky and unlucky draws dilute each other — and derive Var(x̄) = σ²/n step by step",
        "Apply the σ/√n law: four times the data buys only half the wobble, and 100× the data buys one extra decimal",
        "Reject the gambler's fallacy and the hot-hand story on evidence, and preview regression to the mean (se-07)",
      ],
      prerequisites: ["sb-08"],

      analogy: {
        scene:
          "At 21:00 the nation's most popular television show ends, and within minutes a few million kettles click on. Nobody can tell you whether the retired teacher in flat 4 will make tea tonight — she barely knows herself until she is standing at the counter. Yet the grid's control room forecasts that evening surge to within a whisker, every single night of the year, and buys whole power stations' output in advance against it. The forecasters are not watching any one kettle; they are counting the whole street, the whole city, the whole country — and the bigger the crowd they count, the steadier the total behaves. A million private, unpredictable decisions add up to a number you can run a national grid on.",
        bridge:
          "That steadiness is not a lucky coincidence — it is the law of large numbers, the most load-bearing sentence in statistics. This lesson states it, shows the gearing that makes it work (luck dilutes), and prices how fast the steadiness tightens: a square-root law that Part C will lean on for everything a sample ever claims.",
      },

      intuition: [
        "Flip a coin once: chaos. Flip it a thousand times and count the share of heads: a number you can take to the bank — about one half, with a margin you can state in advance. The law of large numbers is the name for that steadiness: the running average of many independent draws settles toward the long-run centre of whatever is being drawn. The evening kettle surge, the casino's nightly take, the insurer's claims, the pollster's thousand interviews — each is a count of many private, unpredictable acts, and each is plannable precisely because the acts are many. Individual chaos, collective bookkeeping: sb-01 met this divide with coins and maternity wards; now we can say something quantitative about how fast the chaos yields.",
        "Why does averaging shrink the wobble? Dilution. A single draw can be wildly lucky or wildly unlucky — that is what a spread measures. But to drag the AVERAGE of ten draws high, luck has to run hot ten times over, not once; a single freak draw is outvoted by nine ordinary ones. Streaks still happen, but a streak now has to move a hundred other draws with it to matter. Extremes survive in single observations and drown in averages — the bigger the crowd counted, the steadier its share. And notice what is NOT happening: nothing is forced to even out, nothing is paid back. The early luck just gets outvoted, ever more heavily, by everything that comes after it.",
        "How fast does it shrink? By the square root of the count — which is slower than intuition wants. Average four times as many draws and the wobble halves; halve it again and you need sixteen times the original count. A thousand coin flips pin the heads share to within about three points either way, in a typical band; pinning it to one and a half points takes four thousand flips, not two thousand. This diminishing return is the price of precision, and it is why one more decimal place costs a hundred times the data — the arithmetic behind every sample-size argument in Part C. The typical wobble of an average of many draws shrinks like one over the square root of the count: a law you will derive in a moment and lean on for the rest of the course.",
        "Now the two failings this law is famous for curing. First, the belief that luck keeps accounts. After five heads in a row, many people feel tails is 'due'. The coin holds no ledger: the next flip is fifty-fifty, always. What converges is the SHARE — early streaks get diluted by the flood of later flips, even though the gap in raw counts never needs to shrink. Second, the opposite error: reading a streak as skill. Somewhere in a hundred flips of a fair coin, a run of five heads is unremarkable; a streak's existence proves nothing until you compare it against what chance alone produces. Both failings share one cure — compare what you saw against an honest chance model, not against a feeling. (A third cousin, expecting extremes to be followed by milder readings, is real but works for a different reason, and it gets its own lesson in Part E.)",
      ],

      terminology: [
        {
          term: "Law of large numbers",
          symbol: "LLN",
          plain: "Pile up enough independent draws, and their average settles onto the distribution's centre.",
          formal: "For independent draws from a distribution with mean μ, the sample mean converges to μ as the number of draws grows: P(|x̄ − μ| > ε) → 0 for any positive ε. The running share of sb-01 is the special case of 0/1 draws.",
        },
        {
          term: "Sample mean",
          symbol: "x̄",
          plain: "The average of the draws you actually got — a number that would come out different on a fresh batch.",
          formal: "x̄ = (X₁ + X₂ + … + Xₙ)/n; a random variable in its own right, with its own distribution, centre and spread — the object Part C studies full-time.",
        },
        {
          term: "Standard error",
          symbol: "σ/√n",
          plain: "The typical wobble of a sample average: the spread OF the average, not of one draw.",
          formal: "For n independent draws from a distribution with standard deviation σ, sd(x̄) = σ/√n — derived below from Var(x̄) = σ²/n, and it is the number every interval in Part C is built on.",
        },
        {
          term: "Gambler's fallacy",
          plain: "The belief that luck keeps a ledger: after a run of losses, a win is 'due'.",
          formal: "The false inference that independent draws compensate — that P(next = heads) rises after a run of tails. Independence means every draw is fresh: no memory, no debt, no compensation.",
        },
        {
          term: "Hot-hand fallacy",
          plain: "Seeing a streak and concluding skill, when streaks of that length are ordinary in pure chance.",
          formal: "Inferring dependence or skill from a run whose length is unremarkable under independence; the honest test compares observed streak rates against a chance model (the exercise below does exactly this), not against the streak's feel.",
        },
      ],

      visuals: [
        {
          kind: "graph",
          spec: {
            xMin: 1,
            xMax: 10000,
            yMin: 0,
            yMax: 1.25,
            curves: [
              { expr: "0.5 + k*0.5/sqrt(x)", label: "fair coin: 0.5 + k·σ/√n" },
              { expr: "0.5 - k*0.5/sqrt(x)", label: "fair coin: 0.5 − k·σ/√n" },
              { expr: "0.6 + k*sqrt(0.24)/sqrt(x)", label: "loaded coin: 0.6 + k·σ/√n", color: "#0ea5e9" },
              { expr: "0.6 - k*sqrt(0.24)/sqrt(x)", label: "loaded coin: 0.6 − k·σ/√n", color: "#0ea5e9" },
            ],
            params: [
              { name: "k", label: "k (band width, in standard errors)", min: 1, max: 2.5, step: 0.1, initial: 2 },
            ],
            vLines: [
              { x: 100, label: "100 flips" },
              { x: 2500, label: "2,500" },
              { x: 10000, label: "10,000" },
            ],
            caption:
              "Two coins, two truths, one law. Each pair of curves is the ±k-standard-error band around its coin's long-run share — 0.5 for the fair coin, 0.6 for the loaded one — and the bands pinch shut like 1/√n: at k = 2, a fair coin's running share lives in roughly 0.40–0.60 after 100 flips and 0.49–0.51 after 10,000. Each running mean ends up glued to its own truth, tighter and tighter, and nothing ever drifts toward 'paying back' the other. This graph is the law of large numbers with its price tag attached.",
          },
        },
        {
          kind: "lab",
          lab: "probability",
          title: "Coin and die experiments: watch the running share tighten — the coin never owes",
        },
      ],

      derivation: {
        title: "From one draw to the average of n: Var(x̄) = σ²/n, the σ/√n law",
        intro:
          "Why does an average wobble less than a single draw, and by exactly how much? Two variance rules and one two-draw computation, done slowly — then the pattern that powers every interval in Part C.",
        steps: [
          {
            do: "Write the average as a sum scaled down.",
            math: "x̄ = (X₁ + X₂ + … + Xₙ)/n",
            why: "The only object in play; each Xi is an independent draw from the same distribution, with mean μ and variance σ².",
          },
          {
            do: "Rule 1 — scaling a variable scales its variance by the SQUARE of the factor.",
            math: "Var[aX] = a² · Var[X]",
            why: "sa-05's units fact: doubling values doubles every deviation and quadruples every squared deviation. Dividing a sum by n divides its variance by n².",
          },
          {
            do: "Rule 2 — independent draws add variances.",
            math: "Var[X₁ + X₂] = Var[X₁] + Var[X₂]",
            why: "Independence means an unusually large X₁ says nothing about X₂: the cross-term E[(X₁−μ)(X₂−μ)] factors into two zero-centred pieces and vanishes. No shared wobble, so no cancellation — variances simply add.",
          },
          {
            do: "Run both rules on the average of two draws, slowly.",
            math: "Var[(X₁+X₂)/2] = (1/2)²·Var[X₁+X₂] = (1/4)(Var[X₁] + Var[X₂]) = (1/4)(σ² + σ²) = σ²/2",
            why: "Each rule used once, in order: scale by 1/2 (quarter the variance), then add the two variances. Averaging two draws already halves the variance.",
          },
          {
            do: "The same arithmetic with n draws: n variances inside, divided by n².",
            math: "Var[x̄] = (1/n²) · (Var[X₁] + … + Var[Xₙ]) = (1/n²) · nσ² = σ²/n",
            why: "Nothing new — the two-draw pattern with n terms. This is the engine sc-03 builds the sampling distribution of the mean on.",
          },
          {
            do: "Return to the variable's own units with a square root.",
            math: "sd(x̄) = √(σ²/n) = σ/√n",
          },
        ],
        result:
          "The average of n independent draws has variance σ²/n and standard deviation σ/√n: four times the data halves the wobble, one hundred times the data buys one extra decimal. The centre never moved — averaging shrinks the wobble, not the truth.",
      },

      examples: [
        {
          title: "Example 1 — Die rolls: the average's wobble, priced and simulated",
          problem:
            "sb-06 priced one die roll: mean 3.5, variance 35/12 ≈ 2.917, so σ ≈ 1.708. (a) What is the standard deviation of the average of 5 rolls? Of 50 rolls? (b) A simulation repeats each sample 20,000 times — do the spreads of those averages match the law?",
          steps: [
            { do: "One roll, sb-06's numbers.", math: "μ = 3.5, σ = √(35/12) ≈ 1.708" },
            { do: "Average of 5 rolls: the law divides the spread by √5.", math: "sd(x̄) = 1.708/√5 ≈ 0.764" },
            { do: "Average of 50 rolls: divide by √50.", math: "sd(x̄) = 1.708/√50 ≈ 0.242" },
            { do: "Ten times the data (5 → 50) shrank the wobble by √10, not by 10.", math: "0.764/0.242 ≈ √10 ≈ 3.16" },
          ],
          answer:
            "sd ≈ 0.76 for the average of 5 rolls and ≈ 0.24 for 50. The simulation agrees: 0.7608 and 0.2420 observed against predictions 0.7638 and 0.2415. Every die-roll average still centres on 3.5 — it just argues about it less as the count grows.",
          check: {
            code: "import random\nimport statistics\n\nrandom.seed(20)\ndef die():\n    return random.randint(1, 6)\n\nsigma = (35 / 12) ** 0.5\nfor n in (5, 50):\n    means = [sum(die() for _ in range(n)) / n for _ in range(20_000)]\n    print(f\"n={n:2d}: sd of 20,000 sample means = {statistics.pstdev(means):.4f} | prediction σ/√n = {sigma / n ** 0.5:.4f}\")\nprint(f\"one die: μ = 3.5, σ = √(35/12) = {sigma:.4f} — sb-06's numbers, unchanged\")",
            output: "n= 5: sd of 20,000 sample means = 0.7608 | prediction σ/√n = 0.7638\nn=50: sd of 20,000 sample means = 0.2420 | prediction σ/√n = 0.2415\none die: μ = 3.5, σ = √(35/12) = 1.7078 — sb-06's numbers, unchanged",
            note: "Twenty thousand fresh samples of each size give the law a fair test: the observed spreads sit within half a thousandth of the σ/√n predictions.",
          },
        },
        {
          title: "Example 2 — The conversion funnel: why the morning dashboard lies",
          problem:
            "A product page converts 10% of visitors in the long run. (a) The running conversion share after 100 visitors — its typical wobble? (b) After 10,000 visitors? (c) The 9 a.m. dashboard reads 13% on 100 visitors. Has the product changed?",
          steps: [
            { do: "A visitor is a 0/1 draw: buy = 1, browse = 0, centre 0.10.", math: "σ = √(0.1 × 0.9) ≈ 0.300" },
            { do: "Wobble of the running share after 100 visitors.", math: "sd = 0.300/√100 = 0.030 — about ±3 points" },
            { do: "After 10,000 visitors.", math: "sd = 0.300/√10000 = 0.003 — about ±0.3 points" },
            { do: "The 13% reading against the 10% centre.", math: "13% − 10% = 3 points = one typical wobble — unremarkable" },
          ],
          answer:
            "±3 points of wobble at 100 visitors; ±0.3 points at 10,000 (simulated: 0.0303 and 0.0031 against predictions 0.0300 and 0.0030). A 13% morning reading on 100 visitors is well within one typical wobble of a true 10% — the number was never wrong, it was early. This is why dashboards settle during the day and why product decisions on overnight traffic are guesses in a costume.",
          check: {
            code: "import random\nimport statistics\n\nrandom.seed(9)\nfor n in (100, 10_000):\n    shares = []\n    for _ in range(2_000):\n        hits = sum(random.random() < 0.1 for _ in range(n))\n        shares.append(hits / n)\n    print(f\"n={n:5d} visitors: sd of 2,000 running shares = {statistics.pstdev(shares):.4f} | prediction √(p(1-p)/n) = {(0.1 * 0.9 / n) ** 0.5:.4f}\")",
            output: "n=  100 visitors: sd of 2,000 running shares = 0.0303 | prediction √(p(1-p)/n) = 0.0300\nn=10000 visitors: sd of 2,000 running shares = 0.0031 | prediction √(p(1-p)/n) = 0.0030",
            note: "√(p(1−p)/n) is just σ/√n with a 0/1 draw's σ = √(p(1−p)) — the same law you derived, seen from the share's side. Part C turns it into the pollster's ±3 points.",
          },
        },
      ],

      programming: {
        intro:
          "The law's cleanest demonstration, run by machine: the same seeded luck stream drives a fair coin (p = 0.5) and a loaded one (p = 0.6), so the only difference between their running means is the loading itself. Five milestones from 10 flips to 100,000, with the σ/√n price schedule printed underneath each path.",
        code: "import random\n\nMILESTONES = (10, 100, 1_000, 10_000, 100_000)\nfor name, p in ((\"fair coin  \", 0.5), (\"loaded coin\", 0.6)):\n    random.seed(5)  # same luck stream for both coins: only p differs\n    n = heads = 0\n    means = []\n    for target in MILESTONES:\n        while n < target:\n            n += 1\n            heads += random.random() < p\n        means.append(heads / n)\n    sigma = (p * (1 - p)) ** 0.5\n    print(f\"{name} (p={p}): \" + \"  \".join(f\"{m:.3f}\" for m in means))\n    print(f\"{'':14s}sd of the running mean: \" + \"  \".join(f\"{sigma / k ** 0.5:.3f}\" for k in MILESTONES))",
        output: "fair coin   (p=0.5): 0.200  0.500  0.521  0.499  0.502\n              sd of the running mean: 0.158  0.050  0.016  0.005  0.002\nloaded coin (p=0.6): 0.200  0.560  0.609  0.597  0.601\n              sd of the running mean: 0.155  0.049  0.015  0.005  0.002",
        explanation: [
          "Both coins open at 0.200 because the seed makes the first ten draws identical — then they peel apart onto their own truths: 0.5 and 0.6. Same luck, different loading: the cleanest possible demonstration that the settling target is the coin's own share.",
          "The settling is honest, not monotone: the fair coin sits FARTHER from 0.5 after 1,000 flips (0.521) than after 100 (0.500). The law promises the typical SIZE of the wobble shrinks like 1/√n — it never promises each step is closer than the last. A coin owes nothing, even to a statistician.",
          "By 100,000 flips both running means sit within 0.002 of their centres, and the sd row prints the price schedule: 0.158 → 0.050 → 0.016 → 0.005 → 0.002 — each milestone ten times the data, roughly one-third the wobble (√10 ≈ 3.16).",
        ],
      },

      practiceConnection: {
        title: "The law behind every 'more data' argument",
        body: [
          "Every A/B testing platform's sample-size calculator is this lesson rearranged. 'How many users do we need to detect a 1-point lift?' is the question 'how large must the sample be before the wobble of the running share — at roughly two standard errors — is smaller than the lift?' and the √n law answers it: halving the wobble quadruples the required sample. The same law explains why dashboards settle down during the day (a 9 a.m. conversion rate on 200 sessions is mostly wobble) and why peeking at an experiment's early numbers is a hazard — early numbers are wide numbers, and reading them is how teams ship wobble.",
          "Casinos and insurers are the law's most serene users. A single bet's outcome is wild; a casino's night is a million bets, so its average profit per bet lands almost exactly on its built-in edge — the house is not lucky, it is large. Insurance prices the same way: average claim cost across a big book of policies is stable even though individual claims are anything but, and reinsurance exists for the tails even large numbers leave behind. And the polling precision you will meet in Part C — a thousand interviews pinning a population share to about three points — is the √n law applied to a 0/1 draw, worked out exactly in sc-03.",
        ],
        usedBy: [
          "A/B test sample-size calculators",
          "casino and insurance economics",
          "replicate measurement in laboratories",
          "election polling precision (sc-03)",
          "sequential-testing guards against early peeking",
        ],
      },

      exercises: [
        {
          id: "sb-09-e1",
          tier: "beginner",
          title: "Two flip counts, two wobbles",
          prompt:
            "A fair coin is flipped 100 times, then (fresh) 10,000 times, and each run's heads share is recorded. (a) Using sd = 0.5/√n, give the typical wobble of the heads share in each run. (b) How many flips are needed to shrink that wobble to 0.005? (c) In one sentence: why doesn't DOUBLING the number of flips HALVE the wobble?",
          hint: "For a 0/1 draw with share p, the single-draw spread is √(p(1−p)) — 0.5 for a fair coin.",
          solution: {
            approach: "Compute the wobble from the square-root law at each count, solve the law backwards for the required count, then explain the square root's economics in words.",
            steps: [
              { do: "Wobble at 100 flips.", math: "sd = 0.5/√100 = 0.5/10 = 0.05 — about ±5 points" },
              { do: "Wobble at 10,000 flips.", math: "sd = 0.5/√10000 = 0.5/100 = 0.005 — about half a point" },
              { do: "Solve 0.5/√n = 0.005 for n.", math: "√n = 100 → n = 10,000 flips" },
              { do: "Why doubling is not enough.", math: "wobble ∝ 1/√n: doubling n divides wobble by √2 ≈ 1.41, not by 2" },
            ],
            answer:
              "Typical wobble ±5 points at 100 flips and ±0.5 points at 10,000; reaching 0.005 takes 10,000 flips. Doubling the flips does not halve the wobble because the wobble falls with the square root of the count: to halve it you must QUADRUPLE the count — 4× the data, 1/2 the wobble, every time.",
          },
        },
        {
          id: "sb-09-e2",
          tier: "intermediate",
          title: "The courier's daily average",
          prompt:
            "Individual delivery times have mean 30 minutes and standard deviation 12 minutes. A courier's day is scored on the AVERAGE of her deliveries. (a) What is the standard deviation of the average of 9 deliveries? (b) Of 36 deliveries? (c) How many deliveries must an average cover for its standard deviation to be 1 minute? (d) To halve the 9-delivery wobble, must she do 18 or 36 deliveries — and why?",
          hint: "The average's spread is σ/√n; solve it backwards for part (c) by squaring.",
          solution: {
            approach: "Apply the square-root law at each count, then solve n = (σ/target)² for the required count — and let the arithmetic itself answer the doubling question.",
            steps: [
              { do: "Average of 9: divide the single-delivery spread by √9 = 3.", math: "sd(x̄) = 12/3 = 4 minutes" },
              { do: "Average of 36: divide by √36 = 6.", math: "sd(x̄) = 12/6 = 2 minutes" },
              { do: "Solve 12/√n = 1 for n.", math: "√n = 12 → n = 144 deliveries" },
              { do: "Halving the wobble needs a quadruple.", math: "4 → 2 minutes requires n: 9 → 36 (not 18)" },
            ],
            answer:
              "4 minutes, 2 minutes, 144 deliveries — and 36, not 18: halving the wobble always costs a quadruple because the wobble shrinks with the square root of the count. A day scored on 36 deliveries is half as noisy as one scored on 9; a day scored on 144 is a quarter as noisy.",
          },
        },
        {
          id: "sb-09-e3",
          tier: "advanced",
          title: "The streak audit: is 60 heads in 100 flips evidence?",
          prompt:
            "A colleague watches a coin land 60 heads in 100 flips and declares the coin hot — or rigged. (a) Under a fair coin, compute P(at least 60 heads in 100 flips) exactly. (b) Is 60/100 shocking or ordinary? (c) What does the law of large numbers actually promise about the NEXT 100 flips after such a start? (Starter below.)",
          hint: "The exact tail is a sum of binomial probabilities: Σ C(100, k)/2¹⁰⁰ for k = 60 to 100. For (c): think about what converges — the share or the count gap.",
          starter: "from math import comb\n\n# exact binomial tail: sum of C(100, k) / 2**100 for k = 60..100\n# (a) compute the tail probability\n# (b) express it as '1 in N sessions'\n# (c) remember: shares converge, counts never pay back\n",
          solution: {
            approach: "Compute the exact binomial tail to put a number on the streak, interpret it against how many sessions one watches, then state precisely what the law does and does not promise next.",
            steps: [
              { do: "The exact upper tail of a fair coin's 100 flips.", math: "P(≥ 60 heads) = Σₖ₌₆₀¹⁰⁰ C(100,k)/2¹⁰⁰ = 0.0284" },
              { do: "As a frequency: roughly one session in 35.", math: "1/0.0284 ≈ 35 fair sessions" },
              { do: "Verdict: unusual, not extraordinary — and certain to happen to someone watching often enough.", math: "watch 35 sessions, expect one this hot" },
              { do: "What the law promises next: nothing about payback.", math: "next 100 flips: share → 50%; the heads-minus-tails COUNT gap keeps wandering (typical size √n)" },
            ],
            answer:
              "P(≥ 60 heads) = 0.0284 — about one fair session in 35 opens this hot. Unusual enough to notice, far too common to convict: any regular coin-watcher sees it within the month, which is the multiple-looks trap sd-05 formalises. And the law promises no comeback: the running share drifts toward 50% as later flips outvote the early streak, while the raw count gap never needs to shrink at all. Shares converge; ledgers do not balance.",
            check: {
              code: "from math import comb\np_ge60 = sum(comb(100, k) for k in range(60, 101)) / 2 ** 100\nprint(f\"P(>= 60 heads in 100 fair flips) = {p_ge60:.4f}\")\nprint(f\"about 1 in {round(1 / p_ge60)} fair sessions opens this hot — chance, not a debt\")",
              output: "P(>= 60 heads in 100 fair flips) = 0.0284\nabout 1 in 35 fair sessions opens this hot — chance, not a debt",
            },
          },
        },
      ],

      quiz: [
        {
          id: "sb-09-q1",
          prompt:
            "A fair coin has just landed heads five times in a row. The probability that the next flip is heads is:",
          options: [
            "Greater than 0.5 — tails is due to balance the books",
            "Less than 0.5 — streaks this long are suspicious and usually break",
            "Exactly 0.5 — the coin has no memory and keeps no accounts",
            "Still 0.5 on average, but slightly above it because the coin might be loaded",
          ],
          correctIndex: 2,
          explanation:
            "Independence means every flip is fresh: P(heads) = 0.5 after five heads, five tails, or anything else. The belief that luck keeps a ledger is the gambler's fallacy — this lesson's derivation shows the share converging by dilution, never by compensation.",
        },
        {
          id: "sb-09-q2",
          prompt:
            "Single delivery times have standard deviation 12 minutes. The standard deviation of the AVERAGE of 36 deliveries is:",
          options: [
            "12 minutes — averaging changes nothing about the spread",
            "0.33 minutes — 12 divided by 36",
            "2 minutes — 12 divided by √36",
            "36 minutes — the individual spreads add up",
          ],
          correctIndex: 2,
          explanation:
            "sd(x̄) = σ/√n = 12/6 = 2 minutes. Averaging shrinks wobble by the square root of the count: 36 draws divide the spread by 6, not by 36 — which is the difference between the √n law and wishful thinking.",
        },
        {
          id: "sb-09-q3",
          prompt: "What does the law of large numbers actually promise?",
          options: [
            "Every run of bad luck is eventually paid back with a run of good luck",
            "The running average of many independent draws settles toward the long-run centre, with typical wobble shrinking like 1/√n",
            "Once a sample is large enough, the running share EQUALS the true share, exactly",
            "Any data at all will look like a bell if you collect enough of it",
          ],
          correctIndex: 1,
          explanation:
            "Settles toward, never arrives exactly: the typical wobble shrinks like 1/√n but is never zero — after a million flips the share is typically within ±0.001, impressively close and rarely exact. Nothing is ever paid back; shares converge by dilution, not by compensation.",
        },
      ],

      misconceptions: [
        {
          myth: "After a long run of tails, heads becomes more likely — the coin owes a debt.",
          why: "Fairness feels like a promise to balance, and short runs DO happen to look balanced most of the time.",
          reality:
            "The coin keeps no accounts. What converges is the SHARE: early streaks get outvoted by the flood of later flips, so their influence dilutes even while the raw count gap persists — 60 heads in 100 is 0.0284 likely under pure fairness, no payback required.",
        },
        {
          myth: "A five-head streak is evidence that the coin (or the player) is hot.",
          why: "Streaks feel meaningful — the eye finds pattern exactly where randomness was told there is none.",
          reality:
            "In pure chance, streaks are routine: somewhere in a hundred fair flips, a run of five heads is expected. Skill claims need a comparison against an honest chance model — the streak audit exercise does exactly this — not a feeling about momentum.",
        },
        {
          myth: "The law says the sample share eventually EQUALS the true share.",
          why: "'Settles toward' gets remembered as 'reaches', and textbook diagrams show the curves hugging the centre.",
          reality:
            "The typical wobble shrinks like 1/√n and never hits zero: after a million flips the heads share is typically within ±0.001 of one half — impressively close, exactly equal rarely. Convergence of the share, not arrival.",
        },
        {
          myth: "More data always moves you closer — each new observation tightens the estimate.",
          why: "The √n law sounds monotone: more draws, less wobble, so surely every step is an improvement.",
          reality:
            "The TYPICAL wobble shrinks; a particular running average can drift further away before returning. In this lesson's own program the fair coin moved from dead-on (0.500 at 100 flips) to 0.021 off (at 1,000). Chance makes no monotone promises — the law is about the size of the wobble, not the direction of each step.",
        },
      ],

      takeaways: [
        "The running average of independent draws settles toward the long-run centre — the law behind polling, insurance, casinos and every dashboard that calms down by lunchtime.",
        "Averaging dilutes luck: to move an average of many, luck must repeat — so extremes survive in single draws and drown in averages.",
        "sd(x̄) = σ/√n, from Var(x̄) = σ²/n: four times the data halves the wobble, and 100× the data buys one extra decimal — the engine sc-03 builds on.",
        "The coin owes you nothing: shares converge by dilution, debts are never repaid, and streaks are ordinary features of pure chance.",
        "Judge every number by how many draws back it: an early number is a wide number, no matter how confident the dashboard looks.",
      ],
    },
];
