/**
 * PART A fragment 3b (chunk SC-A3b) — lesson sa-09, to be assembled
 * into part-a.ts by the coordinator; no part header here.
 *
 * sa-09 standardizes: z = (x − x̄)/s as the common currency that lets
 * a 90 on a maths exam and a 12.9-second sprint share one league table,
 * the proof (from sa-05's shifting/scaling rules) that every z-list has
 * mean 0 and sd 1, the 68–95–99.7 quick check for bell-shaped data (the
 * normal itself formally arrives in sb-08 — promised, not taught), and
 * the skewed shapes where the check must be refused. This lesson is
 * gated by the course diagnostic: sdiag-06 tests exactly this quick
 * check, so the quiz drills it for real.
 *
 * Every Python output below is the REAL stdout of the snippet, produced
 * by running it on CPython (the chunk-protocol amendment to the master
 * brief's COMPUTE/--fix workflow).
 */
import type { StatLesson } from "@/lib/statscourse/types";
import { numberline } from "@/lib/mathcourse/svgfig";

export const fragA3b: StatLesson[] = [
  // =========================================================================
  // sa-09 — STANDARDIZING WITH Z-SCORES
  // =========================================================================
  {
    slug: "sa-09",
    title: "Standardizing with z-Scores",
    minutes: 35,
    summary:
      "One number, every scale: z = (x − x̄)/s restates any value as its distance from its own crowd's middle, counted in that crowd's typical spread — with the proof that every z-list has mean 0 and sd 1, the 68–95–99.7 quick check for bell-shaped data, and the skewed shapes where the check must be refused.",
    objectives: [
      "Compute z = (x − x̄)/s for any value and read it aloud as 'this many typical-misses above (or below) my own crowd's middle'",
      "Compare performances measured on different scales — an exam mark against a sprint time — by converting both to z-scores, handling sign direction honestly (in a race, below the middle is the good side)",
      "Prove, from sa-05's shifting and scaling rules, why every standardized list has mean exactly 0 and sd exactly 1",
      "Apply the 68–95–99.7 quick check to bell-shaped data — about 68% within one sd, 95% within two, 99.7% within three — and know the exact bell arrives in Part B (sb-08)",
      "Refuse the quick check on skewed shapes, name what to quote instead (the five-number summary), and always name the reference group behind a z-score",
    ],
    prerequisites: ["sa-08"],

    analogy: {
      scene:
        "Every birthday morning, the cousins line up in Grandma's kitchen for the door-frame ritual: shoes off, heels to the skirting board, a hardback novel balanced level on each head while Grandma draws a pencil line and writes the date beside it. This year the frame holds a decade of lines. The eight-year-old's newest line sits at 132 centimetres; the twelve-year-old's at 152, and he declares the matter settled — twenty centimetres taller, medals all round. But Grandma keeps the health visitor's growth chart folded inside the recipe book, and after lunch she fetches it and smooths it on the table: eight-year-olds across the country typically stand around 128 centimetres, nearly all of them somewhere between 117 and 139; twelve-year-olds around 151, nearly all between 135 and 167. Measured against the chart, the eight-year-old's line rides near the top of her own age's band, while the twelve-year-old's sits almost exactly in the middle of his. The door frame knows centimetres; the chart knows how unusual each centimetre is for the crowd it belongs to — and the two are not the same answer.",
      bridge:
        "A z-score is Grandma's chart written as arithmetic: any value's distance from its own group's middle, expressed in that group's own typical spread. One number lets a 132-centimetre eight-year-old and a 152-centimetre twelve-year-old — or a 90 on a maths exam and a 12.9-second sprint — finally share one league table. This lesson builds that number, proves two properties it always has, teaches the quick check that makes it talk, and is just as careful about the shapes of data where it must not be trusted.",
    },

    intuition: [
      "A 90 on a maths exam and a 12.9-second sprint have nothing to say to each other. One is a mark out of a hundred, the other a time to two decimals, and subtracting 12.9 from 90 is arithmetic noise. Yet both are performances, and the question people actually ask of a performance is the same every time: how good is this, compared with how things usually go? That question has an answer that travels. Say how far above the usual the value sits, then say how big that distance is compared with how much things usually wobble around the usual — because a gap of twelve marks means one thing in a class where everyone lands within five marks of each other, and something else entirely in a class that spreads from near-zero to near-perfect. Distance from the middle, measured in units of ordinary wobble: that is the whole exchange, and it works on every scale there is.",
      "Once both performances live on that common scale, reading them is a two-part habit. The sign says which side of the middle: plus is above, minus is below. The size says how unusual: one whole unit of wobble out is mildly interesting, two is a genuine standout, three is the stuff of stories. And the sign is not a verdict — it depends entirely on what 'good' means for the thing being measured. A support ticket handled at plus-two is a long one; a sprint run at minus-two is a fast one. In a race, below the middle is the good side. The number never says better or worse by itself; it says how far and which way, and you supply the direction that matters.",
      "The dividing step is where most of the value hides, and it deserves one more look. Two servers can both average 240 milliseconds and be completely different machines: one where requests land within a few tens of milliseconds of the average, and one that wanders anywhere in a 200-millisecond neighbourhood. A request at 270 milliseconds is a quiet afternoon for the wanderer and a five-alarm event for the steady one — same raw number, same distance from the same middle, utterly different news. The distance only becomes news once it is weighed against the crowd's own wobble. Without the dividing step you have a distance; with it, you have a measurement of unusualness — which is what every comparison was secretly asking for.",
      "There is one more gift, and it arrives with a condition attached. When a dataset's histogram is roughly symmetric with one hill and steadily thinning tails — the bell-ish silhouette sa-07's two-word verdict points at — the shares follow a famous pattern: about two-thirds of the values sit within one wobble of the middle, about nineteen in twenty within two, and all but three in a thousand within three. Those three numbers turn a position into a sentence: 'she is two wobbles out; only about one student in forty sits beyond her.' The condition is not decoration. On a stretched shape with a long tail — delivery times, incomes, page loads — the pattern quietly falls apart, and the honest summary is still the sorted-and-folded one from sa-04. The routine that keeps you honest: look at the shape first, then decide which currency to quote.",
    ],

    terminology: [
      {
        term: "z-score (standardized value)",
        symbol: "z",
        plain: "How many typical-misses a value sits from its own crowd's middle: +1.5 means a value-and-a-half above, −0.3 a little below. The common currency that lets marks, minutes and milliseconds share one league table.",
        formal: "z = (x − x̄) ÷ s: a value's signed distance from its sample's mean, divided by the sample sd — distance from the centre counted in standard deviations. Measured against a population's parameters, the same move is z = (x − μ) ÷ σ.",
      },
      {
        term: "Standardizing",
        symbol: "(x − x̄) ÷ s",
        plain: "The two-step exchange every z-score goes through: subtract the middle (which moves the zero), then divide by the spread (which fixes the unit). sa-08 taught that the denominator names the question; here the reference group names the comparison.",
        formal: "The transformation z = (x − x̄)/s applied to every value in a dataset; the resulting list always has mean exactly 0 and sd exactly 1 — proved in this lesson's derivation from sa-05's shifting and scaling rules.",
      },
      {
        term: "Bell-shaped",
        plain: "The shape the quick check needs: one hill, symmetric, tails thinning steadily outward — the silhouette of heights, machining widths and carefully marked exams.",
        formal: "Approximately symmetric and unimodal, resembling the normal curve; only for such shapes do the 68–95–99.7 shares hold roughly. The curve itself, its two dials and its exact areas arrive in Part B (sb-08).",
      },
      {
        term: "The 68–95–99.7 rule (the quick check)",
        symbol: "68–95–99.7",
        plain: "For bell-shaped data only: about 68% of values within one sd of the mean, about 95% within two, about 99.7% within three — and the leftovers split evenly, so about 2.5% sit beyond +2 and about 16% beyond +1.",
        formal: "For approximately bell-shaped data: P(μ−σ ≤ x ≤ μ+σ) ≈ 0.68, P(μ−2σ ≤ x ≤ μ+2σ) ≈ 0.95, P(μ−3σ ≤ x ≤ μ+3σ) ≈ 0.997 — roundings of 0.6827, 0.9545 and 0.9973. A pocket check, not a law: on skewed shapes the shares are wrong, and sb-08 makes the bell exact.",
      },
      {
        term: "Reference group",
        plain: "The crowd whose middle and spread give a z-score its meaning. 'A z of +1.5' is unfinished until you know +1.5 against WHOM — which class, which server, which pay table.",
        formal: "The sample (or population) supplying the x̄ and s (or μ and σ) a z-score is measured against; z-scores from different reference groups are not comparable without saying so, because each group carries its own centre and its own unit.",
      },
    ],

    visuals: [
      {
        kind: "lab",
        lab: "normal",
        title:
          "The bell behind the quick check: slide its centre, stretch its spread, shade the 68–95–99.7 bands — Part B (sb-08) gives the bell its full treatment",
      },
      {
        kind: "figure",
        spec: {
          svg: numberline({
            min: 60,
            max: 96,
            ticks: [60, 66, 72, 78, 84, 90, 96],
            shade: { from: 66, to: 90 },
            marks: [
              { at: 66, label: "66 → z −2", color: "#64748b" },
              { at: 78, label: "78 → z 0 (x̄)", color: "#059669" },
              { at: 90, label: "90 → z +2 (Maya)", color: "#7c3aed" },
            ],
          }),
          caption:
            "Maya's class on two rulers at once. The axis reads raw marks, 60 to 96 — but because the class mean is 78 and the sd is 6, every tick is also a whole z-score: 72 is z = −1, 66 is z = −2, 90 is z = +2, and the very edges 60 and 96 are z = ∓3. The shaded band 66–90 is the ±2 band, home to about 95% of a bell-shaped class; Maya's 90 sits exactly on its right edge, with about 2.5% of the class beyond her. Standardizing moves no dot — it only relabels the ruler underneath them.",
          alt:
            "A number line from 60 to 96 with ticks every 6 marks and a shaded band from 66 to 90; marks show 66 as z minus two, the mean 78 as z zero, and Maya's 90 as z plus two on the right edge of the shaded band.",
        },
      },
    ],

    derivation: {
      title: "Why every z-list has mean 0 and sd 1: sa-05's two rules, applied in order",
      intro:
        "Standardizing is not a new recipe — it is the shifting and scaling rules you proved in sa-05's exercises, run one after the other on a whole list. Watch the two rules kill the old centre and then burn the old units; then check both conclusions on a small set engineered so the arithmetic shows.",
      steps: [
        {
          do: "Recall the two rules: adding a constant to every value shifts the mean by that constant and leaves the sd untouched; multiplying every value by a constant multiplies the mean and the sd by it.",
          math: "x + c: x̄ → x̄ + c, s → s   ·   c·x: x̄ → c·x̄, s → |c|·s",
          why: "The sd is built purely from deviations, and a shift moves every value and the mean together, so no deviation changes; a scale stretches every deviation by the same factor.",
        },
        {
          do: "Name standardizing as those two moves in sequence: first the shift 'subtract the mean', then the scale 'divide by the sd'.",
          math: "z = (x − x̄) ÷ s = (1/s) · (x + (−x̄))",
        },
        {
          do: "Apply the shift to the mean: the shifted list x − x̄ has mean x̄ − x̄ = 0 — the mean of the deviations is zero, exactly the balance-point fact from sa-05.",
          math: "mean(x − x̄) = x̄ − x̄ = 0",
          why: "Deviations from the mean always sum to zero; that is what 'the mean is the balance point' means.",
        },
        {
          do: "Apply the shift to the sd: every deviation is exactly what it was, so the sd does not notice the move at all.",
          math: "sd(x − x̄) = s",
        },
        {
          do: "Apply the scale: dividing by s divides the mean (0 ÷ s = 0) and the sd (s ÷ s = 1).",
          math: "mean(z) = 0 ÷ s = 0   ·   sd(z) = s ÷ s = 1",
        },
        {
          do: "Watch both conclusions on a small set engineered to show its arithmetic: five exam scripts scoring 74, 74, 78, 82, 82.",
          math: "x̄ = (74 + 74 + 78 + 82 + 82) ÷ 5 = 390 ÷ 5 = 78",
        },
        {
          do: "Their deviations are −4, −4, 0, +4, +4, so the sample sd is √((16 + 16 + 0 + 16 + 16) ÷ 4) = √16 = 4, and each z is its deviation ÷ 4.",
          math: "z-list: −1, −1, 0, +1, +1",
        },
        {
          do: "Check the promise on the z-list itself: mean 0 and sd 1 — exactly, by the two rules and by direct arithmetic.",
          math: "mean(z) = 0   ·   sd(z) = √((1 + 1 + 0 + 1 + 1) ÷ 4) = √1 = 1",
        },
      ],
      result:
        "Every standardized list has mean exactly 0 and sd exactly 1 — not a coincidence but a consequence: the shift kills the old centre, the scale burns the old units, and both moves are sa-05's rules wearing their working clothes. That is what makes z a shared currency: every dataset that standardizes itself lands on the same zero and the same unit, whatever its raw units were.",
    },

    examples: [
      {
        title: "Example 1 — One request, two servers",
        problem:
          "Two API endpoints share a latency target. Both average 240 ms, but api-a is the steady one — its response times have sd 10 ms — while api-b wanders, with sd 60 ms. A monitoring request lands at 270 ms on each. Convert 270 ms to a z-score for each endpoint, then use the quick check to say what each one's number means, assuming response times are bell-shaped.",
        steps: [
          {
            do: "api-a: the distance from the middle is 270 − 240 = 30 ms, weighed against its own sd of 10 ms.",
            math: "z = (270 − 240) ÷ 10 = +3.0",
          },
          {
            do: "api-b: the same 30 ms distance, against a six-times-wider sd.",
            math: "z = (270 − 240) ÷ 60 = +0.5",
          },
          {
            do: "Read api-a with the quick check: +3 sits beyond the 99.7% band, so roughly 1 to 2 requests in 1,000 land out there — worth a look.",
            math: "|z| = 3 → outside the 99.7% band",
          },
          {
            do: "Read api-b: +0.5 sits inside the middle 68% — an ordinary afternoon; the same 270 ms carries no news at all.",
            math: "|z| = 0.5 → inside the 68% band",
          },
        ],
        answer:
          "Same request, same distance from the same middle — and opposite verdicts: z = +3.0 for api-a (beyond the 99.7% band of a bell: rare enough to investigate) against z = +0.5 for api-b (squarely ordinary). The raw number was identical; each endpoint's own spread is what turned distance into news. That is exactly why the dividing step exists — without it, both endpoints would have filed the same report.",
        check: {
          code: "request = 270\nservers = {'api-a (tight, sd 10 ms)': (240, 10), 'api-b (wide, sd 60 ms)': (240, 60)}\nfor name, (centre, spread) in servers.items():\n    z = (request - centre) / spread\n    print(f'{name}: z = (270 - {centre})/{spread} = {z:+.1f}')",
          output:
            "api-a (tight, sd 10 ms): z = (270 - 240)/10 = +3.0\napi-b (wide, sd 60 ms): z = (270 - 240)/60 = +0.5",
          note:
            "The two z-scores differ sixfold only because the two sds do — the numerator, 270 − 240 = 30, never changes.",
        },
      },
      {
        title: "Example 2 — The exam and the sprint",
        problem:
          "Results day and sports day land in the same week. Maya scored 90 on the maths exam; her year's marks averaged 78 with sd 6. Theo ran the 100 m in 12.9 s; the squad's times averaged 13.6 s with sd 0.4 s. Both are strong performances — but who produced the more unusual one? Convert each to a z-score, mind which direction 'good' points, and use the quick check to say roughly where Maya stands if the year's marks are bell-shaped.",
        steps: [
          {
            do: "Maya: 12 marks above a middle of 78, weighed against sd 6.",
            math: "z = (90 − 78) ÷ 6 = +2.0",
          },
          {
            do: "Theo: 0.7 s below a middle of 13.6, weighed against sd 0.4 — and in a race, below is the good side.",
            math: "z = (12.9 − 13.6) ÷ 0.4 = −1.75",
          },
          {
            do: "Compare unusualness by size alone, since the sign only carries direction: 2.0 > 1.75.",
            math: "|+2.0| > |−1.75| → Maya's is the more unusual",
          },
          {
            do: "Price Maya's perch with the quick check: about 95% of a bell-shaped year sits within ±2, and the tails split evenly — about 2.5% above her.",
            math: "beyond +2: (100% − 95%) ÷ 2 ≈ 2.5%",
          },
        ],
        answer:
          "Maya's 90 is z = +2.0 — two typical-misses above the middle, a perch only about 2.5% of a bell-shaped year would beat. Theo's 12.9 s is z = −1.75 — 1.75 typical-misses below the middle, which for a sprint is the good side, with somewhere between about 2.5% and 16% of the squad faster (the pocket rule brackets, it does not interpolate). Maya's is the more unusual performance. And notice what the exchange never did: it never compared 90 marks with 12.9 seconds — it compared two typical-misses with a-bit-less-than-two, which is the only comparison those two numbers were ever entitled to.",
        check: {
          code: "performances = [('Maya - maths exam', 90, 78, 6), ('Theo - 100 m sprint', 12.9, 13.6, 0.4)]\nfor name, value, centre, spread in performances:\n    z = (value - centre) / spread\n    print(f'{name}: {value} vs mean {centre}, sd {spread} -> z = {z:+.3f}')",
          output:
            "Maya - maths exam: 90 vs mean 78, sd 6 -> z = +2.000\nTheo - 100 m sprint: 12.9 vs mean 13.6, sd 0.4 -> z = -1.750",
          note:
            "Different scales, one shared unit: marks and seconds both arrive as counts of typical-misses from their own crowd's middle.",
        },
      },
    ],

    programming: {
      intro:
        "A class of 25 scripts standardized end to end: compute the section's own mean and sd, convert every script to a z-score, verify the derivation's two promises on the actual list, then hold the 68–95–99.7 quick check against the counted shares and see how close a real bell-ish class lands. Pure standard library, no randomness — every number below is the data's own. (This is the 9 a.m. section — a different crowd from Maya's 2 p.m. year, so it standardizes against its own middle and its own spread.)",
      code: "import statistics\n\nscripts = [61, 66, 67, 69, 70, 72, 72, 73, 75, 76, 77, 78, 78, 79,\n           80, 81, 82, 83, 84, 85, 86, 87, 89, 92, 95]\nxbar, s = statistics.mean(scripts), statistics.stdev(scripts)\nzs = [(x - xbar) / s for x in scripts]\nprint(f'n = {len(scripts)}  mean = {xbar:.2f}  sd = {s:.2f}')\nprint(f'z list: mean = {statistics.mean(zs):.2e}  sd = {statistics.stdev(zs):.4f}')\nfor k in (1, 2, 3):\n    within = sum(1 for z in zs if -k <= z <= k)\n    print(f'within ±{k} sd: {within}/{len(scripts)} = {within/len(scripts):.0%}')\nprint(f'top script {max(scripts)}: z = {max(zs):+.2f}')\nprint(f'lowest script {min(scripts)}: z = {min(zs):+.2f}')",
      output:
        "n = 25  mean = 78.28  sd = 8.41\nz list: mean = -1.49e-16  sd = 1.0000\nwithin ±1 sd: 17/25 = 68%\nwithin ±2 sd: 24/25 = 96%\nwithin ±3 sd: 25/25 = 100%\ntop script 95: z = +1.99\nlowest script 61: z = -2.05",
      explanation: [
        "The z-list's mean prints as −1.49e-16 — machine zero. The derivation proved it must be 0; the residue is floating-point dust from all that dividing and rooting, not a flaw in the proof. The sd of the z-list lands on 1.0000: both promises hold on real data, not just in algebra.",
        "The counted shares (68%, 96%, 100%) sit a whisker from the rule's 68–95–99.7 — close because this section's shape is one symmetric hill, and the agreement is a check on the shape, not a coincidence to rely on.",
        "The two end scripts (61 → −2.05 and 95 → +1.99) land almost exactly on the ±2 marks: the rule says about 5% of a bell lives outside that band, and 1 script in 25 = 4% — the pocket rule and the head count telling one story. Note the section's own centre (78.28) and spread (8.41) differ from Maya's year (78, 6): each crowd standardizes against itself.",
      ],
    },

    practiceConnection: {
      title: "Where standard units run the shop",
      body: [
        "Standardized scores are the house currency of education and paediatrics. Exam boards convert raw marks to scaled scores against reference populations so that a 520 means the same thing this year as last; paediatric growth charts plot a child's height and weight as z-scores against a reference cohort of children the same age and sex, so a nurse in any clinic sees at a glance whether a child is tracking near their crowd's middle — Grandma's door-frame chart, industrialized and evidence-based. In both cases the reference group is named and stable, which is exactly what makes the numbers comparable at all.",
        "Monitoring and alerting run on z-scores wherever 'unusual' must be automatic. Observability dashboards standardize a metric against a rolling window's mean and sd and page an engineer when |z| crosses a threshold — commonly 3 — with the quick check's 'about 3 in a thousand' doing duty as 'rare enough to wake someone'. The same arithmetic prices quality in manufacturing (the name Six Sigma is literally a count of standard deviations, with defect rates quoted per million opportunities) and flags outsized daily moves in finance, where 'a 3-sigma day' is a standing phrase.",
        "The discipline this lesson adds to all of them: the threshold is only as honest as the shape assumption behind it. Latency and queueing data are usually skewed, so mature alerting pairs the z-score with distribution checks or leans on percentile-based thresholds instead — the same refusal this lesson drills. When you meet a dashboard that pages on |z| > 3, the professional questions are the ones taught here: whose middle, whose spread, and is that crowd actually bell-shaped?",
      ],
      usedBy: [
        "exam score scaling against reference populations (SAT/GRE-style equating)",
        "WHO child growth standards (z-score charts)",
        "observability alerting on standardized deviations (|z| > 3 thresholds)",
        "Six Sigma process targets (defects per million opportunities)",
        "finance '3-sigma move' reporting",
      ],
    },

    exercises: [
      {
        id: "sa-09-e1",
        tier: "beginner",
        title: "Three tickets, one league table",
        prompt:
          "A support team's ticket handle times this quarter average 14 minutes with sd 3 minutes. Monday brings three tickets: a 20-minute one, a 12.5-minute one, and an 8-minute one that gets the intern praised for speed. Convert each ticket to a z-score, say which was the most unusual and in which direction, and state — assuming handle times are bell-shaped — roughly what share of tickets the 20-minute one is slower than.",
        hint:
          "Distance from 14, divided by 3. The size of z carries the unusualness; the sign only says which side of the middle.",
        solution: {
          approach:
            "Standardize each ticket against the team's own middle and spread, then rank by the size of z — which side of the middle a value falls on is a separate question from how far out it is.",
          steps: [
            {
              do: "The 20-minute ticket: six minutes above the middle, three-minute typical miss.",
              math: "z = (20 − 14) ÷ 3 = +2.00",
            },
            {
              do: "The 12.5-minute ticket: slightly below the middle.",
              math: "z = (12.5 − 14) ÷ 3 = −0.50",
            },
            {
              do: "The 8-minute ticket: as far below the middle as the slow one is above it.",
              math: "z = (8 − 14) ÷ 3 = −2.00",
            },
            {
              do: "Rank by size: the 20-minute and 8-minute tickets are exactly as unusual as each other, on opposite sides; the 12.5-minute one is ordinary.",
              math: "most unusual: 20 min and 8 min tie at |z| = 2.00",
            },
          ],
          answer:
            "z = +2.00, −0.50 and −2.00. The 20-minute and 8-minute tickets are equally unusual, in opposite directions — slowness and speed both count as distance, so the gasp and the praise deserve equal volume. On bell-shaped handle times, the quick check puts about 2.5% of tickets beyond +2, so the 20-minute one is slower than roughly 97.5% of them. Unusualness is symmetric even when approval is not.",
          check: {
            code: "tickets = [('slow ticket', 20.0), ('ordinary ticket', 12.5), ('fast ticket', 8.0)]\nfor label, minutes in tickets:\n    z = (minutes - 14) / 3\n    print(f'{label:16s} {minutes:5.1f} min   z = {z:+.2f}')",
            output:
              "slow ticket       20.0 min   z = +2.00\nordinary ticket   12.5 min   z = -0.50\nfast ticket        8.0 min   z = -2.00",
          },
        },
      },
      {
        id: "sa-09-e2",
        tier: "intermediate",
        title: "Whose middle? One salary, two tables",
        prompt:
          "Priya, a data analyst, earns €96,000. HR is reviewing her pay and produces two reference tables: the engineering pay table (mean €82,000, sd €9,000) and the sales-analytics table (mean €104,000, sd €14,000), because her role sits between the two job families. Compute her z-score against each table, interpret each in one clause, and write the two-sentence note an honest HR business partner should attach — including what the quick check can and cannot say about a z of +1.56 on a bell-shaped table.",
        hint:
          "Same salary, two reference groups — each with its own middle and its own spread. The quick check prices +1 and +2 exactly; anything between them can only be bracketed.",
        solution: {
          approach:
            "Run the same salary through two different reference groups and let the disagreement carry the lesson: a z-score never speaks without naming the crowd it was measured against.",
          steps: [
            {
              do: "Against engineering: €14,000 above a mean of €82,000, weighed against sd €9,000.",
              math: "z = (96 − 82) ÷ 9 = +1.56",
            },
            {
              do: "Against sales analytics: €8,000 below a mean of €104,000, weighed against sd €14,000.",
              math: "z = (96 − 104) ÷ 14 = −0.57",
            },
            {
              do: "Interpret: versus engineering she is well above that crowd's middle — past the +1 mark (about 16% beyond) but short of +2 (about 2.5% beyond); versus sales analytics she is marginally below the middle, entirely ordinary.",
              math: "engineering: between +1 and +2 · sales: −0.57",
            },
            {
              do: "State the pocket rule's limit: it prices whole bands, so +1.56 cannot become an exact percentage without the full bell's table (sb-08) — honest bracketing is the job here.",
              math: "+1.56 → between the 16%-beyond and 2.5%-beyond marks",
            },
          ],
          answer:
            "Against engineering, z = +1.56 — comfortably above that crowd's middle, somewhere between its top 16% and top 2.5% if the table is bell-shaped. Against sales analytics, z = −0.57 — slightly below the middle, nothing unusual. The honest note: 'Priya's pay is well above the engineering table's middle and slightly below the sales-analytics table's; the two numbers disagree because the reference groups do, so the review must first decide which crowd her role actually competes in — and pay tables are rarely bell-shaped, so the share language is a rough guide only.' A z-score without its reference group is a rumour with a decimal point.",
          check: {
            code: "priya = 96\npay_tables = {'engineering': (82, 9), 'sales analytics': (104, 14)}\nfor dept, (centre, spread) in pay_tables.items():\n    z = (priya - centre) / spread\n    print(f'vs {dept}: (96 - {centre})/{spread} = {z:+.2f}')",
            output:
              "vs engineering: (96 - 82)/9 = +1.56\nvs sales analytics: (96 - 104)/14 = -0.57",
          },
        },
      },
      {
        id: "sa-09-e3",
        tier: "advanced",
        title: "The alert that stayed silent",
        prompt:
          "A booking site's page-load times (ms) for one reference Tuesday, sorted: 90, 120, 140, 160, 170, 190, 210, 230, 260, 300, 340, 380, 430, 490, 560, 640, 730, 840, 980, 1400. A junior engineer proposes alerting whenever a load's |z| exceeds 3, 'because 99.7% of bell-shaped data sits within three sds'. (a) Compute the mean, sd and median. (b) Count the loads within ±1, ±2 and ±3 sd and compare with the quick check's 68–95–99.7. (c) Compute the z-score of the 1,400 ms load and say whether the proposed alert would have fired on the day's worst load. (d) Give the shape verdict in sa-07's two words, explain in two sentences why the quick check fails here, and name the sa-06 tool that DOES flag the 1,400 ms load.",
        hint:
          "Start with the shape verdict — the crowd huddles low and a tail runs right. Then let the counts speak; for the fence, Q1 = 180 and Q3 = 600 under the median-of-halves convention.",
        starter:
          "import statistics\n\nloads = [90, 120, 140, 160, 170, 190, 210, 230, 260, 300,\n         340, 380, 430, 490, 560, 640, 730, 840, 980, 1400]\n# TODO: mean, sd, median\n# TODO: count within ±1, ±2, ±3 sd and compare to 68 / 95 / 99.7\n# TODO: z of the 1400 ms load — would |z| > 3 fire?\n# TODO: Q1, Q3, IQR fence — does sa-06's rule flag it?\n",
        solution: {
          approach:
            "Compute the three quick-check bands first and let the mismatch with 68–95–99.7 point at the real problem: the shape. Then price the worst load two ways — as a z-score and against sa-06's IQR fence — and watch the two tools disagree exactly as the shape predicted.",
          steps: [
            {
              do: "Centre and spread: mean 433.0 ms, sample sd 340.6 ms, median 320 ms — the mean sits far right of the median, the classic stretch tell.",
              math: "mean 433.0 · median 320 · sd 340.6",
            },
            {
              do: "The bands: 16 of 20 loads within ±1 sd (80% against the rule's 68%), 19 of 20 within ±2 (95% — matching by coincidence), all 20 within ±3.",
              math: "80% · 95% · 100%  vs  68 · 95 · 99.7",
            },
            {
              do: "The worst load: 967 ms above the mean, weighed against the sd the tail itself inflated.",
              math: "z = (1400 − 433) ÷ 340.6 ≈ +2.84 < 3 → alert silent",
            },
            {
              do: "More skew tells: 13 of 20 loads (65%) sit below the mean, where a bell would put 50% — the crowd huddles left and the tail does the rest.",
              math: "65% below the mean vs a bell's 50%",
            },
            {
              do: "The tool that works: Q1 = 180, Q3 = 600, IQR = 420, so the upper fence is 600 + 1.5 × 420 = 1230 — sa-06's fence flags the 1,400 ms load immediately.",
              math: "fence = 600 + 1.5 × 420 = 1230 < 1400 → flagged",
            },
          ],
          answer:
            "(a) Mean 433.0 ms, sd 340.6 ms, median 320 ms. (b) 80% within ±1 sd (rule: 68%), 95% within ±2 (matches by coincidence — one line agreeing does not validate a shape), 100% within ±3. (c) z = +2.84: the |z| > 3 alert stays silent all day on the worst load of the day. (d) The verdict is right-skewed, unimodal: the crowd huddles low and a long tail runs right, so the bell-shaped shares were never on offer — the quick check prices symmetric, thin-tailed crowds, and this one is neither, which is also why the tail values inflate the sd used to measure them (the ruler stretched by the thing it measures). The 1.5 × IQR fence at 1,230 ms flags the 1,400 ms load at once, because quartiles are built from the middle of the line and inherit the median's stubbornness against tails. For skewed loads, percentiles and fences are the honest currency; the z-alert needs a bell that is not there.",
          check: {
            code: "import statistics\n\nloads = [90, 120, 140, 160, 170, 190, 210, 230, 260, 300,\n         340, 380, 430, 490, 560, 640, 730, 840, 980, 1400]\nn = len(loads)\nxbar, s = statistics.mean(loads), statistics.stdev(loads)\nzs = [(ms - xbar) / s for ms in loads]\nprint(f'n = {n}  mean = {xbar:.1f} ms  sd = {s:.1f} ms  median = {statistics.median(loads):.0f} ms')\nfor k in (1, 2, 3):\n    w = sum(1 for z in zs if -k <= z <= k)\n    print(f'within ±{k} sd: {w}/{n} = {w/n:.0%}')\nprint(f'worst load {max(loads)} ms: z = {max(zs):+.2f}  (a |z| > 3 alert stays silent)')\nbelow = sum(1 for z in zs if z < 0)\nprint(f'below the mean: {below}/{n} = {below/n:.0%}')\nq1, q3 = statistics.median(loads[:10]), statistics.median(loads[10:])\nfence = q3 + 1.5 * (q3 - q1)\nprint(f'IQR fence: Q3 {q3:.0f} + 1.5 × IQR = {fence:.0f} → flags {max(loads)} ms')",
            output:
              "n = 20  mean = 433.0 ms  sd = 340.6 ms  median = 320 ms\nwithin ±1 sd: 16/20 = 80%\nwithin ±2 sd: 19/20 = 95%\nwithin ±3 sd: 20/20 = 100%\nworst load 1400 ms: z = +2.84  (a |z| > 3 alert stays silent)\nbelow the mean: 13/20 = 65%\nIQR fence: Q3 600 + 1.5 × IQR = 1230 → flags 1400 ms",
          },
        },
      },
    ],

    quiz: [
      {
        id: "sa-09-q1",
        prompt:
          "A class's marks average 78 with sd 6. Maya scored 90, which standardizes to z = +2.0. Which sentence is the honest reading of that z?",
        options: [
          "Her mark is about twice the class average",
          "Her mark sits two typical-misses above the middle — in a bell-shaped class, only about 2.5% score higher",
          "Her mark is two marks above the average",
          "A z of +2 is impossible, because nearly all z-scores lie between −1 and +1",
        ],
        correctIndex: 1,
        explanation:
          "z counts standard deviations from the mean: +2.0 is two sds above 78 — which is exactly 90. Twice the average would be 156, two marks above would be 80, and z beyond ±1 is routine (the 68% band leaves 32% of a bell outside it). What +2.0 does promise, on a bell-shaped class, is that only about 2.5% sit above her.",
      },
      {
        id: "sa-09-q2",
        prompt:
          "Scores on a large professional exam are bell-shaped with mean 70 and sd 5. Roughly what share of candidates scored between 60 and 80?",
        options: [
          "About 68% — that is the rule's headline number",
          "About 95% — 60 and 80 sit two sds either side of the mean, and the quick check puts about 95% within ±2",
          "About 99.7% — nearly everything is within three sds",
          "It cannot be said without the full list of scores",
        ],
        correctIndex: 1,
        explanation:
          "Translate first: 60 = 70 − 2×5 and 80 = 70 + 2×5, so the question is 'what share sits within ±2 sds?' — the quick check's middle answer, about 95%. The 68% belongs to ±1 sd (65–75) and 99.7% to ±3 sd (55–85); and because the shape is stated bell-shaped, the pocket rule applies without needing the raw scores.",
      },
      {
        id: "sa-09-q3",
        prompt:
          "Page-load times on a booking site are right-skewed: most loads cluster under 300 ms while a long tail of slow ones runs past a second. The worst load of the day has z = +2.8. Why is 'only about 0.3% of loads are slower than this' the wrong conclusion?",
        options: [
          "Because the rule's shares only work at exactly ±1, ±2 and ±3 — z = +2.8 falls between bands, where nothing can be said",
          "Because the 68–95–99.7 shares belong to bell-shaped data — a long right tail breaks them, so the quoted share is a bell's answer to a non-bell's question",
          "Because a z-score cannot be computed on skewed data — the formula divides by zero",
          "Because the worst load of the day is by definition an outlier and must be deleted before interpreting anything",
        ],
        correctIndex: 1,
        explanation:
          "The quick check is a property of the bell's shape, not of the z formula: on right-skewed crowds the shares inside ±1, ±2, ±3 sd wander far from 68–95–99.7, and the tail is ordinary traffic, not a 3-in-a-thousand rarity. The honest tools for this shape are the median, the five-number summary and the IQR fence — sa-04's and sa-06's territory.",
      },
    ],

    misconceptions: [
      {
        myth: "A z-score of 2 means the value is twice the average.",
        why: "z looks like an ordinary ratio, and 'twice the mean' is the closest everyday reading of a bare 2.",
        reality:
          "z counts typical-misses from the middle: z = +2 means two sds above the mean — a position, not a multiple. In Maya's class, twice the average would be 156 marks; z = +2 is 90.",
      },
      {
        myth: "The 68–95–99.7 rule applies to any dataset that has a mean and an sd.",
        why: "It is the most-quoted number in statistics training, and software prints an sd for every column, bell-shaped or not.",
        reality:
          "The shares belong to the bell's silhouette — symmetric, one hill, thin tails. On this lesson's right-skewed page loads, 80% sat within ±1 sd and the worst load of the day wore only z = +2.84: the rule was describing a bell that is not there. Check the histogram (sa-07's verdict) before quoting the rule.",
      },
      {
        myth: "A negative z-score is a bad result.",
        why: "'Negative' sounds like a verdict, and reports read top-down from the biggest numbers.",
        reality:
          "The sign only says which side of the middle. For costs, times and latencies, below the middle is the good side — Theo's z = −1.75 was the fast kind of performance. 'Good' is a question about the metric, not the arithmetic.",
      },
      {
        myth: "Standardizing fixes a skewed dataset.",
        why: "Subtracting and dividing feels like a reset — one shared scale suggests the old problems left with the old units.",
        reality:
          "Shifting and rescaling move no dot past any other: the shape survives standardization untouched, because a z-list is the same crowd on a new ruler. What z buys is comparability of position, not a repair of shape — a right-skewed list is exactly as right-skewed in z units.",
      },
    ],

    takeaways: [
      "z = (x − x̄) ÷ s restates any value as its distance from its own crowd's middle, counted in that crowd's typical spread — the common currency for marks, minutes and milliseconds.",
      "Every standardized list has mean 0 and sd 1 by construction: the shift kills the old centre, the scale burns the old units — sa-05's two rules, applied in order.",
      "For bell-shaped data, the quick check: about 68% within ±1 sd, 95% within ±2, 99.7% within ±3, tails splitting evenly (about 2.5% beyond +2). The bell itself arrives in sb-08.",
      "The shares belong to the shape, not the formula: on skewed data the quick check lies, and the honest summaries are the median and the five-number summary.",
      "A z-score is only as honest as its reference group — quote the crowd whose middle and spread it was measured against, or do not quote it at all.",
    ],
  },
];
