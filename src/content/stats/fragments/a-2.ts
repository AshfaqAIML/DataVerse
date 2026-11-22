/**
 * PART A fragment 2 — lessons sa-04, sa-05, sa-06 (chunk A2).
 * Assembled into part-a.ts by the coordinator; no part header here.
 * Every Python output below was produced by actually running the code.
 */
import type { StatLesson } from "@/lib/statscourse/types";
import { numberline } from "@/lib/mathcourse/svgfig";

export const fragA2: StatLesson[] = [
  // =========================================================================
  // sa-04 — RANGE, QUARTILES, AND THE FIVE-NUMBER SUMMARY
  // =========================================================================
  {
    slug: "sa-04",
    title: "Range, Quartiles, and the Five-Number Summary",
    minutes: 30,
    summary:
      "The range is two rows; the middle half is the crowd. Sorting, folding, and the five numbers that let one small picture summarize a whole dataset — and let two groups be compared fairly.",
    objectives: [
      "Find the five-number summary of a small dataset by hand with the median-of-halves recipe",
      "Locate any percentile by position with the p × (n + 1) ÷ 100 rule, and say why it counts sorted values, not value distance",
      "Read a box plot's box, whiskers and centre line, and say what each piece is telling you",
      "Describe the middle half of a dataset in one defensible sentence using the IQR",
    ],
    prerequisites: ["sa-03"],

    analogy: {
      scene:
        "Every evening at closing time, the charge nurse at a walk-in clinic reads the same complaint in the local paper: 'a patient waited 38 minutes today.' It is true — someone did. It is also useless, like judging a restaurant by the one plate a waiter dropped. What the nurse actually wants to say on the record is: 'most evenings, half our patients are seen between 9 and 21 minutes; one in four waits longer than 21; the worst this month was 38.' That sentence carries five numbers, and no reader has to swallow a single technical term to picture exactly what a Tuesday at this clinic feels like.",
      bridge:
        "Sorting the evening's waits and folding the line in the right places is all it takes to produce those numbers. Statisticians call them the five-number summary, and the little drawing made from them a box plot — and the nurse's instinct, to report the middle half instead of the single worst case, is exactly the honesty this course keeps demanding.",
    },

    intuition: [
      "The most quoted spread number in the world is also the most fragile: the distance from the best case to the worst case. It answers 'how bad did it get?' with a number that exactly two rows of the dataset fully control — the single fastest evening and the single slowest. One ambulance diversion, one data-entry slip, one honest catastrophe rewrites it, while the everyday experience of two hundred other patients sits there unchanged. If you want to describe the crowd rather than the two people standing at the ends of it, you need numbers that come from the middle of the line, not its edges.",
      "Here is the trick, and it is only folding. Line everybody up from shortest wait to longest. Find the middle person — you met them in sa-02 as the median: half the line stands before them, half after. Now ignore the middle person for a moment and find the middle of the left group, and the middle of the right group. Those two folds split the line into four quarters, each holding the same number of people. A quarter of the patients wait less than the first fold, a quarter wait between the folds... and the last quarter, the long-suffering tail, waits more than the second fold. Counting people, not minutes: that is the whole idea.",
      "Why bother, when the range was one subtraction? Because the folds sit deep inside the crowd, where luck averages out. The distance between the two folds covers the middle half of the line — and unlike the outer edges, that middle half barely flinches when a single weird evening happens at either end. It is the same stubbornness that made the median the honest average for skewed data in sa-03, now working for spread: a spread number built from the middle of the line inherits the median's calm.",
      "Finally, the picture. Take the five numbers — shortest wait, first fold, middle, second fold, longest — and draw them: a box for the middle half, a line across the box at the middle person, whiskers out to the ends. That is a box plot, and its superpower is comparison. Put two clinics' boxes side by side, on the same scale, and your eye answers in a second the questions a single average hides: who is faster, who is more predictable, and who owns the uglier tail. The same folding idea stretches to any share you like — '90% of callers get through in under four minutes' is a fold at the 90% mark, a percentile, and it is the same counting trick you will use all course long.",
    ],

    terminology: [
      {
        term: "Range",
        plain: "The distance from the best case to the worst case — one number that exactly two rows fully control.",
        formal: "max(x) − min(x); the total span of the observed values, and the least resistant measure of spread there is.",
      },
      {
        term: "Percentile",
        plain: "The value that a given share of the sorted data sits below — the fold that puts, say, 90% of the line on one side of it.",
        formal: "The p-th percentile is the value below which p% of the ordered observations fall; by the position rule it sits at position p × (n + 1) ÷ 100 of the sorted list.",
      },
      {
        term: "Quartiles",
        symbol: "Q1, Q3",
        plain: "The medians of the lower and upper halves of the sorted data — the folds that quarter the line.",
        formal: "Under the median-of-halves convention, Q1 is the median of the observations below the median and Q3 of those above; with the median they split the ordered data into four equal-count quarters.",
      },
      {
        term: "Five-number summary",
        plain: "Shortest, first fold, middle, second fold, longest — the whole dataset in five defensible numbers.",
        formal: "The tuple (min, Q1, median, Q3, max); the box plot is its picture, and every part of it is a position in the sorted list.",
      },
      {
        term: "Interquartile range",
        symbol: "IQR",
        plain: "The width of the middle half — how far apart the two folds sit.",
        formal: "IQR = Q3 − Q1; the span containing the central 50% of the ordered data, and a measure of spread that single extreme values cannot rewrite.",
      },
      {
        term: "Box plot",
        plain: "The five-number summary drawn: a box for the middle half, a line for the median, whiskers for the edges of the crowd.",
        formal: "A graphical display of the five-number summary; whiskers extend only to the most extreme observations within 1.5 × IQR of the box — the fences that sa-06 turns into an outlier rule.",
      },
    ],

    visuals: [
      {
        kind: "lab",
        lab: "boxplot",
        title: "Box plot lab: the five numbers, live and draggable",
      },
      {
        kind: "figure",
        spec: {
          svg: numberline({
            min: 0,
            max: 40,
            ticks: [0, 10, 20, 30, 40],
            shade: { from: 9, to: 21 },
            marks: [
              { at: 4, label: "min 4", color: "#64748b" },
              { at: 9, label: "Q1 9" },
              { at: 14, label: "median 14", color: "#059669" },
              { at: 21, label: "Q3 21" },
              { at: 38, label: "max 38", color: "#64748b" },
            ],
          }),
          caption:
            "The clinic's 11 evening waits on one line. The shaded middle half runs from Q1 = 9 to Q3 = 21 minutes (IQR = 12); the median sits inside it at 14; the extremes at 4 and 38 are single rows at each end. The box plot is exactly this picture turned on its side.",
          alt:
            "A number line from 0 to 40 minutes with the middle half shaded from 9 to 21; marks show the minimum 4, Q1 9, median 14, Q3 21 and maximum 38.",
        },
      },
    ],

    derivation: {
      title: "Finding any fold by position: the (n + 1) rule",
      intro:
        "The median never fell out of the sky — it is a position you can count to. The same counting finds every fold in the line, from Q1 to the 95th-percentile latency on a dashboard. One rule, worked here on eleven real waits.",
      steps: [
        {
          do: "Put the eleven evening waits in order, fastest first.",
          math: "4, 7, 9, 10, 12, 14, 16, 18, 21, 25, 38   (n = 11)",
          why: "Every percentile is a position in a sorted line; the sort is the derivation's first and only real requirement.",
        },
        {
          do: "Count to the middle person.",
          math: "position (11 + 1) ÷ 2 = 6  →  the 6th value = 14 min",
          why: "With n people in a line, the middle person needs (n − 1) ÷ 2 people on each side; count a side, add one for the person themself, and you get (n + 1) ÷ 2.",
        },
        {
          do: "Fold the line at the median and find the middle of the lower half.",
          math: "lower half: 4, 7, 9, 10, 12  →  position (5 + 1) ÷ 2 = 3  →  Q1 = 9 min",
          why: "The same middle-counting one size down: five values, so the middle is the third.",
        },
        {
          do: "Mirror the fold on the upper half.",
          math: "upper half: 16, 18, 21, 25, 38  →  position 3 of the half (9th overall)  →  Q3 = 21 min",
          why: "The upper half also has five values; its middle is the third one down from the median.",
        },
        {
          do: "Generalize to any share of the line: the p-th percentile sits at position p × (n + 1) ÷ 100.",
          math: "25th percentile: 25 × 12 ÷ 100 = 3  →  the 3rd value = 9 ✓",
          why: "Percent means per hundred, so the position scales with the share of the line you want below you. When the arithmetic lands between two positions, average the neighbours — sa-02's even-list median move, wearing a coat.",
        },
        {
          do: "Assemble the five numbers and read off the middle half.",
          math: "min 4 · Q1 9 · median 14 · Q3 21 · max 38   →   IQR = 21 − 9 = 12",
        },
      ],
      result:
        "One counting rule — (n + 1) ÷ 2, applied to the whole line and to each half — hands you the five numbers: 4, 9, 14, 21, 38 minutes. Half of all patients wait between 9 and 21 minutes, a sentence that survives review far better than any single 'average wait' ever did.",
    },

    examples: [
      {
        title: "Example 1 — The clinic whiteboard, five numbers",
        problem:
          "The clinic's eleven evening waits (minutes), already sorted: 4, 7, 9, 10, 12, 14, 16, 18, 21, 25, 38. Produce the five-number summary, the IQR and the range — every fold found by position, by hand.",
        steps: [
          {
            do: "Eleven values, so the middle person stands at position (11 + 1) ÷ 2 = 6.",
            math: "median = 6th value = 14 min",
          },
          {
            do: "Fold at 14. Lower half: 4, 7, 9, 10, 12 — its middle (position 3) is the first fold.",
            math: "Q1 = 9 min",
          },
          {
            do: "Upper half: 16, 18, 21, 25, 38 — its middle is the second fold.",
            math: "Q3 = 21 min",
          },
          {
            do: "Read off the ends and assemble.",
            math: "five-number: 4 · 9 · 14 · 21 · 38   IQR = 12 min   range = 34 min",
          },
        ],
        answer:
          "Five-number summary 4, 9, 14, 21, 38 minutes; the middle half is 12 minutes wide. In plain words: half of all patients are seen between 9 and 21 minutes, three out of four inside 21 minutes, and the worst evening on record is 38 — the readout the nurse can defend, because every number in it is a position in a sorted list.",
        check: {
          code: "waits = [4, 7, 9, 10, 12, 14, 16, 18, 21, 25, 38]\nn = len(waits)\nmiddle = waits[(n + 1) // 2 - 1]\nlower_half = waits[:5]\nupper_half = waits[6:]\nq1 = lower_half[2]\nq3 = upper_half[2]\nprint(f'n = {n}')\nprint(f'median (position {(n + 1) // 2}) = {middle} min')\nprint(f'Q1 (median of {lower_half}) = {q1} min')\nprint(f'Q3 (median of {upper_half}) = {q3} min')\nprint(f'five-number summary: {waits[0]}, {q1}, {middle}, {q3}, {waits[-1]}')\nprint(f'IQR = {q3 - q1} min, range = {waits[-1] - waits[0]} min')",
          output:
            "n = 11\nmedian (position 6) = 14 min\nQ1 (median of [4, 7, 9, 10, 12]) = 9 min\nQ3 (median of [16, 18, 21, 25, 38]) = 21 min\nfive-number summary: 4, 9, 14, 21, 38\nIQR = 12 min, range = 34 min",
          note: "The folds, the middle half and both spread numbers, machine-checked against the hand work.",
        },
      },
      {
        title: "Example 2 — Two clinics, two boxes, one honest comparison",
        problem:
          "Two walk-in clinics publish their monthly five-number summaries for waiting time (minutes). Clinic A: 5, 12, 18, 26, 44. Clinic B: 4, 20, 22, 24, 40. A journalist claims 'B is worse — its median is higher.' Is that the whole story? Which clinic would you rather be a patient at, and why does the answer depend on what you fear?",
        steps: [
          {
            do: "Compare centres: A's median is 18 minutes, B's is 22 — the journalist's number is real; A is typically faster.",
            math: "median A = 18 < median B = 22",
          },
          {
            do: "Compare the middle halves: A's box is 26 − 12 = 14 minutes wide; B's is 24 − 20 = 4 minutes wide.",
            math: "IQR A = 14   IQR B = 4",
          },
          {
            do: "Compare the tails beyond the boxes: A's upper tail runs 26 → 44 (18 minutes of tail); B's runs 24 → 40 (16 minutes).",
            math: "upper tail A = 44 − 26 = 18   upper tail B = 40 − 24 = 16",
          },
        ],
        answer:
          "A is typically faster but wildly variable: its middle half spans 14 minutes and its bad nights run to 44. B is slower on the median but metronome-steady: nearly every patient waits 20–24 minutes, and you can plan your day around it. Which is 'better' depends on what you fear — a wasted afternoon (choose B) or a typically quick visit (choose A). The five numbers let both fears be priced; the single median the journalist quoted priced neither.",
      },
    ],

    programming: {
      intro:
        "The five-number summary as a real program, on a month of twenty evening waits. The lesson's recipe (median of halves) is hand-rolled so you can watch every fold happen — and then Python's own statistics module is asked the same question, so you can see with your own eyes that accepted quartile recipes differ slightly at the seams.",
      code: "import statistics\n\nwaits = [3, 5, 6, 8, 9, 10, 12, 13, 14, 15, 17, 18, 19, 21, 22, 24, 26, 28, 31, 47]\n\ndef five_number(xs):\n    xs = sorted(xs)\n    mid = len(xs) // 2\n    if len(xs) % 2:\n        med = xs[mid]\n        lo, hi = xs[:mid], xs[mid + 1:]\n    else:\n        med = (xs[mid - 1] + xs[mid]) / 2\n        lo, hi = xs[:mid], xs[mid:]\n    return xs[0], statistics.median(lo), med, statistics.median(hi), xs[-1]\n\nmn, q1, med, q3, mx = five_number(waits)\nprint(f'n = {len(waits)} waits')\nprint(f'five-number (median of halves): {mn}, {q1}, {med}, {q3}, {mx}')\nprint(f'IQR = {q3 - q1}   range = {mx - mn}')\nprint('statistics.quantiles(inclusive):', statistics.quantiles(waits, n=4, method='inclusive'))",
      output:
        "n = 20 waits\nfive-number (median of halves): 3, 9.5, 16.0, 23.0, 47\nIQR = 13.5   range = 44\nstatistics.quantiles(inclusive): [9.75, 16.0, 22.5]",
      explanation: [
        "The hand-rolled function is the lesson: sort, split at the middle (halves exclude the median when n is odd), and take medians of the halves — 3, 9.5, 16, 23, 47 with a middle half 13.5 minutes wide.",
        "statistics.quantiles(method='inclusive') uses a different accepted recipe — it interpolates between positions instead of taking medians of halves — and lands on 9.75, 16.0, 22.5 instead of 9.5, 16, 23. Both are honest; the differences shrink as n grows; the professional habit is to say which recipe produced your numbers.",
        "The mixed whole-and-half numbers in the output are the folds speaking: with twenty values, every fold except the extremes falls between two people and becomes an average of a pair.",
      ],
    },

    practiceConnection: {
      title: "Where five numbers run the world",
      body: [
        "Site-reliability and latency dashboards quote percentiles all day long: p50, p95, p99 response time. The reason is this lesson's reason — the mean latency hides exactly the tail that burns users, so engineers anchor service-level objectives to the 95th or 99th percentile, a fold in the sorted line computed by the same position rule you just ran by hand. When an SLO says '99% of requests complete within 300 ms', that 300 ms is a percentile, full stop.",
        "The five-number summary is also the default first pass of exploratory data analysis: pandas' describe() prints min, 25%, 50%, 75%, max for every numeric column precisely because quartiles survive mess that means do not, and side-by-side box plots are the standard quick comparison in every A/B test readout — two checkout flows compared by box position (who converts faster) and box width (who is more predictable). Hospital wait-time reporting leans the same way, publishing medians and 90th-percentile waits rather than means that one bad night drags around.",
      ],
      usedBy: [
        "site-reliability p50/p95/p99 dashboards",
        "service-level objectives (SLOs)",
        "exploratory data analysis (pandas describe)",
        "A/B test readouts",
        "hospital wait-time reporting",
      ],
    },

    exercises: [
      {
        id: "sa-04-e1",
        tier: "beginner",
        title: "Five numbers for nine grocery bills",
        prompt:
          "A student tracked nine weeks of grocery spending, in dollars, already sorted: 22, 28, 31, 35, 38, 41, 45, 52, 60. Compute the five-number summary by hand using the median-of-halves convention, plus the IQR and the range. Then write one plain sentence a roommate would understand, describing the middle half of weeks.",
        hint: "With nine values the median is the 5th; each half has four values, so each quartile is the average of that half's middle pair.",
        solution: {
          approach:
            "Count positions in the sorted list, exactly as the derivation did: middle of the whole line first, then the middle of each half, remembering that an even-length half averages its middle pair.",
          steps: [
            {
              do: "Nine values: the middle person is at position (9 + 1) ÷ 2 = 5 — the value 38.",
              math: "median = 38",
            },
            {
              do: "Lower half has four values, 22, 28, 31, 35 — its middle pair is 28 and 31.",
              math: "Q1 = (28 + 31) ÷ 2 = 29.5",
            },
            {
              do: "Upper half: 41, 45, 52, 60 — middle pair 45 and 52.",
              math: "Q3 = (45 + 52) ÷ 2 = 48.5",
            },
            {
              do: "Assemble and measure the spreads.",
              math: "five-number: 22 · 29.5 · 38 · 48.5 · 60   IQR = 19   range = 38",
            },
          ],
          answer:
            "Five-number summary: 22, 29.5, 38, 48.5, 60 dollars; IQR 19; range 38. Roommate sentence: 'half my weeks land between about $30 and $48 — the $60 week was real, but it was one week out of nine.'",
          check: {
            code: "bills = [22, 28, 31, 35, 38, 41, 45, 52, 60]\nlo = bills[:4]\nhi = bills[5:]\nq1 = (lo[1] + lo[2]) / 2\nq3 = (hi[1] + hi[2]) / 2\nmedian = bills[4]\nprint(f'sorted: {bills}')\nprint(f'median (5th of 9) = {median}')\nprint(f'Q1 = median of {lo} = {q1}')\nprint(f'Q3 = median of {hi} = {q3}')\nprint(f'five-number summary: {bills[0]}, {q1}, {median}, {q3}, {bills[-1]}')\nprint(f'IQR = {q3 - q1}, range = {bills[-1] - bills[0]}')",
            output:
              "sorted: [22, 28, 31, 35, 38, 41, 45, 52, 60]\nmedian (5th of 9) = 38\nQ1 = median of [22, 28, 31, 35] = 29.5\nQ3 = median of [41, 45, 52, 60] = 48.5\nfive-number summary: 22, 29.5, 38, 48.5, 60\nIQR = 19.0, range = 38",
          },
        },
      },
      {
        id: "sa-04-e2",
        tier: "intermediate",
        title: "The 90th percentile by position",
        prompt:
          "A support desk logs nineteen first-response times, in hours, already sorted: 1, 1, 2, 2, 3, 3, 4, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 20, 28. Using the position rule — the p-th percentile sits at position p × (n + 1) ÷ 100 of the sorted list — locate the median, Q1, Q3 and the 90th percentile. Explain in one sentence why, for this particular n, you never have to interpolate between two values.",
        hint: "Compute each position first; notice that every one of them comes out a whole number before you touch the data.",
        solution: {
          approach:
            "Run the position rule for each share, and only then read the value at that position. Interpolation is only ever needed when the position lands between two integers — so check the positions before reading values.",
          steps: [
            {
              do: "Nineteen values, so positions are computed against n + 1 = 20.",
              math: "positions: p × 20 ÷ 100 = p ÷ 5",
            },
            {
              do: "Median: 50 ÷ 5 = 10 → the 10th value.",
              math: "median = 6 hours",
            },
            {
              do: "Q1: 25 ÷ 5 = 5 → the 5th value; Q3: 75 ÷ 5 = 15 → the 15th value.",
              math: "Q1 = 3 hours   Q3 = 12 hours",
            },
            {
              do: "90th percentile: 90 × 20 ÷ 100 = 18 → the 18th value.",
              math: "90th percentile = 20 hours",
            },
          ],
          answer:
            "Median 6 hours, Q1 = 3, Q3 = 12, 90th percentile = 20 hours. No interpolation is needed because n + 1 = 20 makes every position here (5, 10, 15, 18) a whole number — each fold lands exactly on one person. The honest readout: half of tickets get a first response within 6 hours, and 9 in 10 within 20 — the 28-hour tail is the last one percent.",
          check: {
            code: "hours = [1, 1, 2, 2, 3, 3, 4, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 20, 28]\nn = len(hours)\ndef at(p):\n    pos = p * (n + 1) / 100\n    return pos, hours[int(pos) - 1]\nprint(f'n = {n} sorted response times (hours)')\nfor label, p in (('median (50th)', 50), ('Q1 (25th)', 25), ('Q3 (75th)', 75), ('90th', 90)):\n    pos, val = at(p)\n    print(f'{label:13s} position {pos:4.1f} -> {val} hours')",
            output:
              "n = 19 sorted response times (hours)\nmedian (50th) position 10.0 -> 6 hours\nQ1 (25th)     position  5.0 -> 3 hours\nQ3 (75th)     position 15.0 -> 12 hours\n90th          position 18.0 -> 20 hours",
          },
        },
      },
      {
        id: "sa-04-e3",
        tier: "advanced",
        title: "One catastrophic Tuesday",
        prompt:
          "The clinic from this lesson (eleven waits: 4, 7, 9, 10, 12, 14, 16, 18, 21, 25, 38 minutes) logs a twelfth evening during a power cut: a 96-minute wait. Recompute the five-number summary with the new value — remember that with n = 12 the median and both quartiles all become averages of pairs. Which of the five numbers moved a lot, which barely moved, and what does that tell you about which of the five you can still trust after one terrible night?",
        hint: "The new value changes n, so every fold's position shifts — but watch how far each fold's VALUE travels, and compare that to the max.",
        solution: {
          approach:
            "Rebuild all five numbers for the twelve-value line, then compare each new number to its old self. The key distinction: positions reshuffle because n changed, but values only travel as far as the neighbouring data lets them — except the max, which is the catastrophe itself.",
          steps: [
            {
              do: "Twelve sorted values: 4, 7, 9, 10, 12, 14, 16, 18, 21, 25, 38, 96. Median pair: 6th and 7th.",
              math: "median = (14 + 16) ÷ 2 = 15   (was 14)",
            },
            {
              do: "Lower half: 4, 7, 9, 10, 12, 14 → middle pair 9 and 10.",
              math: "Q1 = (9 + 10) ÷ 2 = 9.5   (was 9)",
            },
            {
              do: "Upper half: 16, 18, 21, 25, 38, 96 → middle pair 21 and 25.",
              math: "Q3 = (21 + 25) ÷ 2 = 23   (was 21)",
            },
            {
              do: "Assemble and compare, old → new.",
              math: "4 · 9 · 14 · 21 · 38  →  4 · 9.5 · 15 · 23 · 96",
            },
          ],
          answer:
            "New five-number summary: 4, 9.5, 15, 23, 96 minutes. The max exploded by 58 minutes; the three middle numbers crept by half a minute to two minutes (partly just because n changed and the folds sit at new positions); the min did not move at all. After one terrible night you can still quote the middle half — 'most patients wait between about 10 and 23 minutes' — because folds deep in the crowd inherit the median's stubbornness; only the extremes, and anything built from them (like the range: 34 → 92), were rewritten by a single evening.",
          check: {
            code: "import statistics\n\ndef five_number(xs):\n    xs = sorted(xs)\n    mid = len(xs) // 2\n    if len(xs) % 2:\n        med = xs[mid]\n        lo, hi = xs[:mid], xs[mid + 1:]\n    else:\n        med = (xs[mid - 1] + xs[mid]) / 2\n        lo, hi = xs[:mid], xs[mid:]\n    return xs[0], statistics.median(lo), med, statistics.median(hi), xs[-1]\n\nold = [4, 7, 9, 10, 12, 14, 16, 18, 21, 25, 38]\nnew = sorted(old + [96])\nprint('old (n=11):', five_number(old))\nprint('new (n=12):', five_number(new))",
            output: "old (n=11): (4, 9, 14, 21, 38)\nnew (n=12): (4, 9.5, 15.0, 23.0, 96)",
          },
        },
      },
    ],

    quiz: [
      {
        id: "sa-04-q1",
        prompt:
          "A dashboard reports IQR = 12 minutes for clinic waiting times. What is it actually telling you?",
        options: [
          "The longest wait on record was 12 minutes",
          "The 25th and 75th percentiles sit 12 minutes apart — the middle half of patients waited within a 12-minute span",
          "Half of all waits were exactly 12 minutes long",
          "The average wait was 12 minutes",
        ],
        correctIndex: 1,
        explanation:
          "The IQR is the width of the middle half: Q3 − Q1. It says nothing about the maximum (which could be 38 or 380) and nothing about any single 'typical' value — it prices the spread of the crowd, which is exactly what makes it sturdy.",
      },
      {
        id: "sa-04-q2",
        prompt:
          "A clinic with n = 11 waits changes its worst evening's entry from 38 to 96 minutes; nothing else changes. Under the median-of-halves convention, which of the five numbers moves?",
        options: [
          "Only the max — the upper half's median is still its middle value (position 9), so Q3, the median and everything below are untouched",
          "The max and Q3, because the max belongs to the upper half",
          "All five numbers shift upward a little",
          "Only the max and the median",
        ],
        correctIndex: 0,
        explanation:
          "Membership in a half matters; position within it does the work. The 96 sits in the upper half but is its last member, so the median of that half (Q3 = 21) is unchanged — one more piece of evidence that folds deep in the line inherit the median's resistance.",
      },
      {
        id: "sa-04-q3",
        prompt:
          "Why do careful teams compare two groups with side-by-side box plots instead of two means alone?",
        options: [
          "Because box plots are prettier and render faster than mean markers",
          "Because two groups can share a mean while differing in spread and in tails — the five numbers show centre, spread and extremes in one glance",
          "Because the mean cannot be computed for skewed data — it becomes undefined",
          "Because regulators require five numbers wherever a mean would do",
        ],
        correctIndex: 1,
        explanation:
          "A mean compresses a whole distribution into one point; two distributions with the same mean can promise completely different experiences. The box plot keeps centre (the median line), spread (the box width) and the edges of the crowd (the whiskers) visible at once — the comparison a decision actually needs.",
      },
    ],

    misconceptions: [
      {
        myth: "The range describes how the data typically behave.",
        why: "Min and max are the two most available numbers on any dashboard, so the gap between them feels like 'the spread'.",
        reality:
          "The range is a statement about exactly two rows — the single best and single worst. One ambulance diversion rewrites it while two hundred other patients stand unchanged; the middle half is the crowd's own spread number.",
      },
      {
        myth: "Q1 and Q3 cut the value axis into four equal-length pieces.",
        why: "'Quartile' sounds like 'a quarter of the distance from min to max'.",
        reality:
          "Quartiles cut the COUNT of sorted values into quarters: 25% of patients wait below Q1, however many minutes that stretch covers. On skewed data the four spans have wildly different widths — the tail's quarter can be ten times wider than the middle's.",
      },
      {
        myth: "Every software package computes quartiles identically.",
        why: "A quartile feels like a single mathematical fact with one true answer.",
        reality:
          "Accepted recipes differ slightly at the seams — whether the median joins each half, how to interpolate between positions. The differences are small and shrink as n grows, but the honest move is to state which recipe (or which code) produced your numbers.",
      },
    ],

    takeaways: [
      "Sort first; everything else in this lesson is counting positions in the line.",
      "The five-number summary — min, Q1, median, Q3, max — quarters the data by COUNT of sorted values, never by distance on the value axis.",
      "The IQR is the width of the middle half: the spread statement that single extreme values cannot rewrite.",
      "Any percentile sits at position p × (n + 1) ÷ 100 of the sorted list — the same counting trick that finds the median, generalized.",
      "A box plot is the five-number summary drawn; compare groups by box position and box width before you trust any single average.",
    ],
  },

  // =========================================================================
  // sa-05 — VARIANCE AND STANDARD DEVIATION
  // =========================================================================
  {
    slug: "sa-05",
    title: "Variance and Standard Deviation",
    minutes: 35,
    summary:
      "Averages hide the promise-breakers. Deviations, why they always cancel to zero, why the fix is to square them, and the one number — the standard deviation — that turns 'consistent' into a measurable claim (with its honest n − 1 footnote).",
    objectives: [
      "Compute deviations from the mean and explain why they always sum to exactly zero",
      "Build the variance step by step from squared deviations, then take its square root back into real units",
      "Read a standard deviation as the size of a typical miss — and state what it does not promise",
      "Distinguish the sample recipe (÷ (n − 1)) from the population recipe (÷ n) in one honest sentence",
      "Show with numbers why one extreme value can dominate the sd while the median and IQR barely move",
    ],
    prerequisites: ["sa-04"],

    analogy: {
      scene:
        "Two delivery riders park outside the same noodle shop at noon. Over a month, both average exactly twenty minutes door to door — the dispatch app even prints the same proud number next to both names. But Mai is metronome-precise: 18, 19, 20, 21, 22 minutes. Jonas is theatre: 10, 15, 20, 25, 30. Mai's customers set one timer. Jonas's customers set two reminders, text an apology in advance, and have learned to keep the noodles from going cold by guessing which mood he is in. The app's single number says the two riders are identical. Every customer knows better: the number that separates them is not the average at all — it is how far a typical run strays from it.",
      bridge:
        "Same centre, different promise — and this lesson finally gives that difference a number. The recipe has one famous twist (squaring) and one honest footnote (n − 1), and by the end you will know exactly why each is there and what the resulting number does and does not let you promise a customer.",
    },

    intuition: [
      "The dispatch app's one number per rider answers 'how fast, usually?' and ignores 'how reliably?'. To score consistency you need to measure how far each individual run lands from the centre — the gaps between what happened and what typically happens. That measurement is where every serious notion of spread begins, and it is built from exactly two ingredients you already own: the mean from sa-02 as the centre, and subtraction to find each run's gap.",
      "The first attempt at averaging those gaps collapses in a strangely beautiful way. Measure each run's distance from the mean, keeping its sign — early is negative, late is positive — and add them up. The total is always exactly zero, for every dataset that has ever existed. That is not a coincidence; it is what 'balance point' means. The mean sits precisely where the early-side minutes and the late-side minutes cancel, so an average of signed gaps separates nobody: Mai and Jonas both score a perfect, useless zero.",
      "The fix that stuck for a century and a half: square each gap before averaging. Squares are never negative, so nothing cancels, and squaring punishes big misses out of proportion — a run ten minutes off counts a hundred times a one-minute miss, which is roughly how customers feel about it. The average of those squares is called the variance, and it does separate our riders magnificently... in units of minutes-squared, a currency nobody carries. So the last move is to take the square root, landing back in plain minutes. That root-of-the-average-squared-gap is the standard deviation: the size of a typical miss, in the units you actually quote.",
      "Two honest footnotes before you start quoting it. First, when your five runs are a SAMPLE of a rider's forever rather than the whole story, the standard recipe divides by n − 1 instead of n — one slightly bigger, slightly more honest number, because one of your five values was already spent buying the mean you measured the gaps from. Second, squaring is a two-way street: it punishes big misses, which means one terrible run can dominate the score. Swap Mai's 22-minute run for a single 60-minute disaster and her sd explodes from 1.4 to 16.2 minutes while her median does not move at all — the sd is a fine thermometer, but it is not a sturdy one, and sa-06 builds the alarm system around exactly that weakness.",
    ],

    terminology: [
      {
        term: "Deviation",
        symbol: "x − x̄",
        plain: "How far one value sits from the mean, with a sign: below is negative, above positive.",
        formal: "The signed difference x − x̄ between a value and the mean of its dataset; the deviations of any dataset sum to exactly zero by construction of the mean.",
      },
      {
        term: "Variance",
        symbol: "σ²",
        plain: "The average of the squared gaps from the mean — the spread score before it converts back to real units.",
        formal: "The mean squared deviation: σ² = ∑(x − μ)² ÷ N for a population (s² with ÷ (n − 1) for a sample); measured in squared units.",
      },
      {
        term: "Standard deviation",
        symbol: "σ",
        plain: "The square root of the variance — spread back in the units you started with, and the best one-number answer to 'how big is a typical miss?'",
        formal: "σ = √σ², the root-mean-square deviation from the mean; for samples, s = √s² under the ÷ (n − 1) recipe.",
      },
      {
        term: "Mean absolute deviation",
        symbol: "MAD",
        plain: "The plain average of the gaps, signs ignored — the honest alternative that explains the idea in one breath.",
        formal: "(∑|x − x̄|) ÷ n: the average unsigned distance from the mean; easier to say, algebraically less convenient, and it punishes big misses only linearly.",
      },
      {
        term: "Sample vs population sd",
        symbol: "s vs σ",
        plain: "Same recipe, different divisor: ÷ n when your data ARE the whole population, ÷ (n − 1) when they are a sample of something bigger.",
        formal: "s divides by n − 1 because one degree of freedom is spent estimating the mean from the same data; s is the estimator carried forward into Part C's intervals.",
      },
    ],

    visuals: [
      {
        kind: "lab",
        lab: "boxplot",
        title: "Box plot lab: same average, different spread — drag the middle points outward",
      },
      {
        kind: "figure",
        spec: {
          svg: numberline({
            min: -3,
            max: 3,
            ticks: [-3, -2, -1, 0, 1, 2, 3],
            marks: [
              { at: -2, label: "-2 → 4" },
              { at: -1, label: "-1 → 1" },
              { at: 0, label: "mean 0", color: "#059669" },
              { at: 1, label: "+1 → 1" },
              { at: 2, label: "+2 → 4" },
            ],
          }),
          caption:
            "Mai's five runs as gaps from the 20-minute mean: −2, −1, 0, +1, +2 minutes. Squaring maps each gap to its area: 4, 1, 0, 1, 4 — averaging those gives the variance 2 min², and its square root, 1.41 minutes, is the sd. The signs die in the square; the big misses grow.",
          alt:
            "A number line from minus three to plus three with marks at minus two, minus one, zero, plus one and plus two; each mark is labelled with the gap and its square: minus two maps to four, minus one to one, zero to zero, plus one to one, plus two to four.",
        },
      },
    ],

    derivation: {
      title: "From 'the average gap is always zero' to the squared recipe",
      intro:
        "Why does every textbook square the deviations before averaging? Because the un-squared average is a number that is always zero — and because the square, almost uniquely, fixes that without losing the punishment. Watch it happen on the two riders.",
      steps: [
        {
          do: "Write both riders' gaps from the 20-minute mean, signs kept.",
          math: "Mai: −2, −1, 0, +1, +2   ·   Jonas: −10, −5, 0, +5, +10",
          why: "A gap keeps its sign so that early and late can be told apart — that sign is about to cause trouble.",
        },
        {
          do: "Try averaging the signed gaps.",
          math: "Mai: (−2 −1 +0 +1 +2) ÷ 5 = 0   ·   Jonas: (−10 −5 +0 +5 +10) ÷ 5 = 0",
          why: "The mean is the balance point (sa-02): every minute early is matched by a minute late, so signed gaps cancel to exactly zero — for every dataset, always. Measuring spread this way measures nothing.",
        },
        {
          do: "Try ignoring the signs instead — the plain average gap.",
          math: "Mai: (2+1+0+1+2) ÷ 5 = 1.2 min   ·   Jonas: (10+5+0+5+10) ÷ 5 = 6 min",
          why: "Legitimate — this is the mean absolute deviation — and it already separates the riders. But it charges a 10-minute miss only ten times a 1-minute miss, and its absolute values are algebraically awkward guests in later work.",
        },
        {
          do: "Square each gap: positivity for free, and misses punished out of proportion.",
          math: "Mai: 4, 1, 0, 1, 4   ·   Jonas: 100, 25, 0, 25, 100",
          why: "A square is never negative, so nothing can cancel; and a gap of 10 counts a hundredfold against a gap of 1. The punishment is the point — big misses are what 'unreliable' means.",
        },
        {
          do: "Average the squares: this is the variance.",
          math: "Mai: 10 ÷ 5 = 2 min²   ·   Jonas: 250 ÷ 5 = 50 min²",
          why: "Same centre, twenty-five times the squared spread. But the unit is now minutes-squared — a real number in a currency nobody can feel.",
        },
        {
          do: "Take the square root: back in plain minutes.",
          math: "sd: √2 ≈ 1.41 min   ·   √50 ≈ 7.07 min",
          why: "The root undoes the unit damage the square did, while leaving the punishment ordering intact — bigger spread still means bigger sd.",
        },
      ],
      result:
        "sd = √(average squared gap). Identical 20-minute averages, two different promises: Mai's typical run lands about 1.4 minutes from centre, Jonas's about 7.1. The square stops the cancel-out and punishes big misses; the root makes the answer quotable in minutes.",
    },

    examples: [
      {
        title: "Example 1 — Mai and Jonas, in numbers",
        problem:
          "Mai's five runs: 18, 19, 20, 21, 22 minutes. Jonas's five runs: 10, 15, 20, 25, 30 minutes. Both average 20. Compute each rider's variance and standard deviation (population recipe, ÷ n), showing every intermediate number.",
        steps: [
          {
            do: "Confirm the shared centre.",
            math: "mean(Mai) = 100 ÷ 5 = 20   ·   mean(Jonas) = 100 ÷ 5 = 20",
          },
          {
            do: "Gaps from 20.",
            math: "Mai: −2, −1, 0, +1, +2   ·   Jonas: −10, −5, 0, +5, +10",
          },
          {
            do: "Square the gaps and total them.",
            math: "Mai: 4+1+0+1+4 = 10   ·   Jonas: 100+25+0+25+100 = 250",
          },
          {
            do: "Average the squares (population recipe: ÷ 5).",
            math: "variance: Mai 2 min²   ·   Jonas 50 min²",
          },
          {
            do: "Square-root back to minutes.",
            math: "sd: Mai √2 ≈ 1.41 min   ·   Jonas √50 ≈ 7.07 min",
          },
        ],
        answer:
          "Mai: variance 2, sd ≈ 1.41 minutes. Jonas: variance 50, sd ≈ 7.07 minutes. Identical averages, a five-to-one spread: a typical Mai run misses the 20-minute mark by under a minute and a half, a typical Jonas run by about seven. The app's single number hides the entire difference; the sd is the number that carries the promise — or the apology.",
        check: {
          code: "def spread(xs):\n    m = sum(xs) / len(xs)\n    dev = [x - m for x in xs]\n    var = sum(d * d for d in dev) / len(xs)\n    print(f'times {xs}  mean {m}')\n    print(f'deviations {dev}  (sum {sum(dev)})')\n    print(f'squared {[d * d for d in dev]}')\n    print(f'variance = {var}  sd = {var ** 0.5:.4f}')\n\nspread([18, 19, 20, 21, 22])\nprint()\nspread([10, 15, 20, 25, 30])",
          output:
            "times [18, 19, 20, 21, 22]  mean 20.0\ndeviations [-2.0, -1.0, 0.0, 1.0, 2.0]  (sum 0.0)\nsquared [4.0, 1.0, 0.0, 1.0, 4.0]\nvariance = 2.0  sd = 1.4142\n\ntimes [10, 15, 20, 25, 30]  mean 20.0\ndeviations [-10.0, -5.0, 0.0, 5.0, 10.0]  (sum 0.0)\nsquared [100.0, 25.0, 0.0, 25.0, 100.0]\nvariance = 50.0  sd = 7.0711",
          note: "Note the '(sum 0.0)' in both blocks — the cancel-out that forced the squaring move, visible on real data.",
        },
      },
      {
        title: "Example 2 — The n − 1 footnote, with real numbers",
        problem:
          "Five response times from one server: 40, 42, 44, 46, 48 ms. Compute the standard deviation both ways — as if these five WERE the server's whole story (population, ÷ n), and as if they were a sample of its forever (sample, ÷ (n − 1)) — and explain the difference in one sentence.",
        steps: [
          {
            do: "Centre and gaps.",
            math: "mean = 44   ·   gaps: −4, −2, 0, +2, +4   ·   squares: 16, 4, 0, 4, 16",
          },
          {
            do: "Squared total: 40.",
            math: "16 + 4 + 0 + 4 + 16 = 40",
          },
          {
            do: "Population recipe: divide by all five.",
            math: "σ² = 40 ÷ 5 = 8.0   →   σ = 2.83 ms",
          },
          {
            do: "Sample recipe: divide by four.",
            math: "s² = 40 ÷ 4 = 10.0   →   s = 3.16 ms",
          },
        ],
        answer:
          "Population sd 2.83 ms, sample sd 3.16 ms — same data, two recipes, and the sample one is slightly bigger for an honest reason: one of the five numbers was already spent estimating the mean the gaps are measured from, so only four genuinely fresh observations remain. Which to report depends on what the data are; the professional habit is to name the recipe every time (Python's statistics.stdev and statistics.pstdev are exactly this pair).",
        check: {
          code: "import statistics\n\nlatency = [40, 42, 44, 46, 48]\nm = statistics.mean(latency)\ndev = [x - m for x in latency]\nss = sum(d * d for d in dev)\nprint(f'latency {latency} ms  mean = {m} ms')\nprint(f'deviations {dev}  (sum = {sum(dev)})')\nprint(f'squared sum = {ss}')\nprint(f'population: var = {ss}/5 = {ss / 5}  sd = {statistics.pstdev(latency):.4f}')\nprint(f'sample:     var = {ss}/4 = {ss / 4}  sd = {statistics.stdev(latency):.4f}')",
          output:
            "latency [40, 42, 44, 46, 48] ms  mean = 44 ms\ndeviations [-4, -2, 0, 2, 4]  (sum = 0)\nsquared sum = 40\npopulation: var = 40/5 = 8.0  sd = 2.8284\nsample:     var = 40/4 = 10.0  sd = 3.1623",
          note: "stdev is the sample recipe, pstdev the population one — one letter of difference, one honest sentence of explanation owed.",
        },
      },
    ],

    programming: {
      intro:
        "The two recipes side by side in real code, on all three datasets from this lesson. Python's statistics module carries both divisors under honest names — stdev for samples, pstdev for populations — and watching them disagree by a few percent is the n − 1 footnote made visible.",
      code: "import statistics\n\nmai = [18, 19, 20, 21, 22]\njonas = [10, 15, 20, 25, 30]\nlatency = [40, 42, 44, 46, 48]\nfor name, xs in (('Mai', mai), ('Jonas', jonas), ('latency', latency)):\n    print(f'{name:8s} mean {statistics.mean(xs):5.1f}  '\n          f'sd (sample, n-1) {statistics.stdev(xs):6.3f}  '\n          f'sd (population, n) {statistics.pstdev(xs):6.3f}')",
      output:
        "Mai      mean  20.0  sd (sample, n-1)  1.581  sd (population, n)  1.414\nJonas    mean  20.0  sd (sample, n-1)  7.906  sd (population, n)  7.071\nlatency  mean  44.0  sd (sample, n-1)  3.162  sd (population, n)  2.828",
      explanation: [
        "The two sd columns differ by exactly the factor you can predict: the sample recipe multiplies the population one by √(n ÷ (n − 1)) — here √(5/4) ≈ 1.118 — so Mai's 1.414 becomes 1.581 and Jonas's 7.071 becomes 7.906.",
        "Which column to quote is a statement about your data, not a taste: pstdev for 'these five runs are the whole story I will ever describe', stdev for 'these five runs speak for a process that keeps producing' — the sample case, and the default in modern data work.",
        "The sample sd stays smaller than Jonas's smallest single gap from the mean (5 minutes) — an sd is a typical miss, not a maximum; sa-06 turns the search for genuinely unusual misses into a rule.",
      ],
    },

    practiceConnection: {
      title: "The number that prices consistency",
      body: [
        "Finance runs on this lesson: an asset's quoted 'volatility' is literally the standard deviation of its returns (usually annualized), and portfolio risk screens rank investments by it. A fund that averages 8% with sd 3% and one that averages 8% with sd 20% are different products wearing the same average — exactly Mai and Jonas with better suits. Manufacturing quality control is the same idea with its name on the door: 'Six Sigma' scoring counts how many standard deviations fit between the process centre and the nearest specification limit, because a process whose sd creeps up is quietly producing defects at the edges.",
        "Operations teams also lean on the sd for alerting: many monitoring tools flag a metric that drifts more than a stated number of sds from its rolling mean. Used on bell-shaped metrics that is a reasonable tripwire; used on skewed ones — revenue per user, request durations — it misfires constantly, because a long right tail (sa-03's terrain) inflates the sd and buries real changes. Honest practitioners check the shape first, which is why this course keeps sliding a box plot under every number.",
      ],
      usedBy: [
        "portfolio volatility reporting",
        "Six Sigma quality control",
        "server monitoring alerts",
        "sports consistency scouting",
        "delivery-time SLAs",
      ],
    },

    exercises: [
      {
        id: "sa-05-e1",
        tier: "beginner",
        title: "Five downtime minutes, by hand",
        prompt:
          "A small service logged five mornings of downtime, in minutes: 2, 4, 6, 8, 10. Working by hand, compute the mean, every deviation, the variance and the standard deviation (population recipe, ÷ n), showing each intermediate number — then check that your deviations sum to zero before you square anything.",
        hint: "The mean is 6; write all five gaps with their signs first, and only then square.",
        solution: {
          approach:
            "Follow the derivation's ladder exactly: centre, gaps, squares, average, root. The zero-sum of the gaps is the checkpoint that catches most hand-computation errors.",
          steps: [
            {
              do: "Centre.",
              math: "mean = (2+4+6+8+10) ÷ 5 = 6",
            },
            {
              do: "Gaps with signs — and their sum as the checkpoint.",
              math: "−4, −2, 0, +2, +4   ·   sum = 0 ✓",
            },
            {
              do: "Squares.",
              math: "16, 4, 0, 4, 16",
            },
            {
              do: "Average the squares, then root.",
              math: "variance = 40 ÷ 5 = 8.0   →   sd = √8 ≈ 2.83 min",
            },
          ],
          answer:
            "Mean 6 minutes, deviations −4, −2, 0, +2, +4 (summing to zero, as they must), variance 8, standard deviation ≈ 2.83 minutes. A typical morning misses the 6-minute average by a bit under three minutes — and the worst morning in this small run is 4 minutes out, right in line with that.",
          check: {
            code: "xs = [2, 4, 6, 8, 10]\nm = sum(xs) / len(xs)\ndev = [x - m for x in xs]\nsq = [d * d for d in dev]\nvar = sum(sq) / len(sq)\nprint(f'times {xs}  mean {m}')\nprint(f'deviations {dev}  (sum = {sum(dev)})')\nprint(f'squared {sq}  sum = {sum(sq)}')\nprint(f'variance = {sum(sq)}/5 = {var}')\nprint(f'sd = {var ** 0.5:.4f}')",
            output:
              "times [2, 4, 6, 8, 10]  mean 6.0\ndeviations [-4.0, -2.0, 0.0, 2.0, 4.0]  (sum = 0.0)\nsquared [16.0, 4.0, 0.0, 4.0, 16.0]  sum = 40.0\nvariance = 40.0/5 = 8.0\nsd = 2.8284",
          },
        },
      },
      {
        id: "sa-05-e2",
        tier: "intermediate",
        title: "Same mean, same range, different sd",
        prompt:
          "Two weeks of daily latency peaks (ms). Week Even: 10, 20, 30, 40, 50. Week Lumpy: 10, 30, 30, 30, 50. Both weeks have the same mean (30) and the same range (40). Without computing anything, argue in two sentences which week must have the larger standard deviation; then compute both population standard deviations and say how large the gap actually is.",
        hint:
          "Ask how far each day sits from the mean of 30 — and remember that squaring makes the few big misses count far more than the many small ones.",
        solution: {
          approach:
            "Compare the gap patterns first: identical extremes, but Even spreads its misses across five days while Lumpy concentrates two huge misses and three perfect ones. Squaring concentrates even more, so the prediction is Lumpy — but with two perfect days at zero gap, the gap turns out smaller than the instinct suggests.",
          steps: [
            {
              do: "Write each week's gaps from 30.",
              math: "Even: −20, −10, 0, +10, +20   ·   Lumpy: −20, 0, 0, 0, +20",
            },
            {
              do: "Square: concentration of punishment becomes visible.",
              math: "Even: 400, 100, 0, 100, 400   ·   Lumpy: 400, 0, 0, 0, 400",
            },
            {
              do: "Average the squares.",
              math: "variance: Even 1000 ÷ 5 = 200   ·   Lumpy 800 ÷ 5 = 160",
            },
            {
              do: "Root to milliseconds.",
              math: "sd: Even ≈ 14.14   ·   Lumpy ≈ 12.65",
            },
          ],
          answer:
            "The two-sentence argument: Lumpy's two misses are twice as big as Even's biggest, and squares make a 20-minute miss count four times a 10-minute one, so the intuition says Lumpy must be wilder. The arithmetic says otherwise — Even ≈ 14.14 ms vs Lumpy ≈ 12.65 ms — because Lumpy buys its two huge misses with three perfectly average days. Same mean, same range, same sd? Almost, but not equal: spread lives in the whole gap pattern, which is why one-number summaries of spread deserve this much machinery.",
          check: {
            code: "import statistics\n\neven = [10, 20, 30, 40, 50]\nlumpy = [10, 30, 30, 30, 50]\nfor name, xs in (('even', even), ('lumpy', lumpy)):\n    print(f'{name:6s} mean {statistics.mean(xs):5.1f}  range {max(xs) - min(xs)}  '\n          f'variance {statistics.pvariance(xs):6.1f}  sd {statistics.pstdev(xs):.4f}')",
            output:
              "even   mean  30.0  range 40  variance  200.0  sd 14.1421\nlumpy  mean  30.0  range 40  variance  160.0  sd 12.6491",
          },
        },
      },
      {
        id: "sa-05-e3",
        tier: "advanced",
        title: "The shifting and scaling rules",
        prompt:
          "An engineer measures four response times — 3, 5, 7, 9 ms — and then re-measures after two changes: first every request gets a fixed extra 10 ms of processing delay, then (on a faster branch) every response time comes out three times larger. Compute the population sd of all three datasets and state the two rules in words: what does adding a constant do to the sd, and what does multiplying by a constant do? Finally, explain why the shift rule must be true, using the language of deviations.",
        hint:
          "The sd is built only from gaps-to-the-mean. Ask, for each transformation, what happens to each individual gap.",
        starter:
          "import statistics\n\nbase = [3, 5, 7, 9]\n# TODO: build the shifted data (+10 to every value) and the scaled data (x3 every value)\n# TODO: print the mean and population sd of all three datasets\n# TODO: compare the three sds and state the two rules\n",
        solution: {
          approach:
            "Track the gaps rather than the values. Adding a constant moves the mean by the same constant, so every gap — and therefore every squared gap — is unchanged; multiplying scales both the values and their mean, so every gap is multiplied too, and squares grow by the square.",
          steps: [
            {
              do: "Baseline: gaps from the mean of 6 are −3, −1, +1, +3.",
              math: "sd(base) = √((9+1+1+9) ÷ 4) = √5 ≈ 2.236 ms",
            },
            {
              do: "Shifted by +10: the new data is 13, 15, 17, 19 with mean 16 — every gap is unchanged.",
              math: "gaps still −3, −1, +1, +3   →   sd = 2.236 ms (unchanged)",
            },
            {
              do: "Scaled by 3: the new data is 9, 15, 21, 27 with mean 18 — every gap is tripled.",
              math: "gaps −9, −3, +3, +9   →   sd = √45 ≈ 6.708 ms = 3 × 2.236",
            },
            {
              do: "State the rules.",
              math: "add c: sd unchanged   ·   multiply by c: sd × |c|",
            },
          ],
          answer:
            "sd(base) ≈ 2.236 ms; sd(base + 10) = 2.236 ms exactly; sd(3 × base) ≈ 6.708 ms — three times larger. The shift rule holds because adding the same constant to every value moves the mean by that constant, so every deviation x − x̄ is exactly what it was; the sd, built purely from deviations, cannot notice. The scale rule holds because tripling every value triples the mean and therefore every deviation, so every squared deviation — and the sd — grows by the factor 3. These two rules are the entire engine behind z-scores in sa-09.",
          check: {
            code: "import statistics\n\nbase = [3, 5, 7, 9]\nshifted = [x + 10 for x in base]\nscaled = [3 * x for x in base]\nfor name, xs in (('base', base), ('base + 10', shifted), ('3 x base', scaled)):\n    print(f'{name:10s} {xs}  mean {statistics.mean(xs):6.1f}  sd {statistics.pstdev(xs):.4f}')",
            output:
              "base       [3, 5, 7, 9]  mean    6.0  sd 2.2361\nbase + 10  [13, 15, 17, 19]  mean   16.0  sd 2.2361\n3 x base   [9, 15, 21, 27]  mean   18.0  sd 6.7082",
          },
        },
      },
    ],

    quiz: [
      {
        id: "sa-05-q1",
        prompt:
          "Why does the standard-deviation recipe square the deviations instead of just averaging them?",
        options: [
          "Because signed deviations always average to exactly zero — the positives and negatives cancel at the mean, so some way of removing signs is needed to measure anything",
          "Because squares make the final number bigger and therefore more impressive in reports",
          "Because negative distances are mathematically impossible and must be repaired",
          "Because the mean is usually zero, so squaring changes nothing",
        ],
        correctIndex: 0,
        explanation:
          "The mean is the balance point, so every minute above is matched by a minute below and the signed gaps cancel to zero for every dataset. Squaring (or absolute values) removes the signs; squaring additionally punishes big misses, which is the behaviour spread measurement wants.",
      },
      {
        id: "sa-05-q2",
        prompt:
          "A rider's delivery times have mean 20 minutes and sd 1.4 minutes. Which is the honest reading of the 1.4?",
        options: [
          "Every delivery lands within 1.4 minutes of the 20-minute mean",
          "A typical delivery lands about one-to-two minutes from the mean — 1.4 is a typical miss size, not a maximum and not a guarantee about any single run",
          "The rider's most common delivery time is 1.4 minutes faster than the mean",
          "1.4 percent of the rider's deliveries are late",
        ],
        correctIndex: 1,
        explanation:
          "The sd is a typical distance, not a ceiling: some runs will land further out than 1.4 minutes, and a few much further. Promising 'never more than 1.4 minutes off' from an sd alone is the classic over-read — a maximum is a statement about the worst case, and sd is a statement about the typical one.",
      },
      {
        id: "sa-05-q3",
        prompt: "Five identical readings: 12, 12, 12, 12, 12. The standard deviation is:",
        options: [
          "12 — the sd equals the mean when the data are clean",
          "0 — every deviation is zero, so there is no spread at all",
          "1 — an undefined sd defaults to one in software",
          "Undefined, because the formula divides by zero here",
        ],
        correctIndex: 1,
        explanation:
          "Every value equals the mean, so every deviation is zero, every square is zero, and the sd is zero. This is the only way an sd can be zero: it means the dataset has no spread whatsoever — and it is a useful integrity check, because real measurements that come back identical are usually suspicious.",
      },
    ],

    misconceptions: [
      {
        myth: "The standard deviation is the average distance from the mean.",
        why: "That is the natural reading of 'typical distance from the centre', and it is almost right.",
        reality:
          "It is the square root of the average SQUARED distance. Big misses count extra — a run 10 minutes out counts a hundredfold against a 1-minute miss — which is why the sd runs larger than the plain average gap (Mai: sd 1.41 vs average gap 1.2 minutes).",
      },
      {
        myth: "About 95% of the data always falls within two standard deviations of the mean.",
        why: "A half-remembered '95% rule' from a training slide gets repeated as if it were universal.",
        reality:
          "The 68–95–99.7 pattern belongs to bell-shaped data (Part B makes it precise). On skewed data no such promise holds — the whole point of sa-03 is that tails misbehave — so quote the five-number summary instead when the shape is in doubt.",
      },
      {
        myth: "The sd is as sturdy as the median.",
        why: "Both are 'proper' summary statistics, so they feel equally resistant to odd data.",
        reality:
          "One extreme value enters the squared sum with its distance multiplied by itself. Swap Mai's 22-minute run for a single 60-minute disaster and her sd jumps from 1.4 to 16.2 minutes — an eleven-fold explosion from one row — while her median does not move at all. The sd is a thermometer, not a shield.",
      },
      {
        myth: "Variance and standard deviation are interchangeable words for the same number.",
        why: "Both get called 'the spread' in meeting rooms, and their formulas differ by one square root.",
        reality:
          "The variance lives in squared units — minutes-squared, dollars-squared — which no stakeholder can feel; the sd is its square root, back in real units. Quote the sd at the meeting; keep the variance for the algebra, where its additive properties earn its keep.",
      },
    ],

    takeaways: [
      "Deviations from the mean always sum to zero — the balance point guarantees it — so spread needs squares (or absolute values) to stop the cancel-out.",
      "Variance = average squared deviation; standard deviation = its square root, back in the units you actually quote.",
      "The sd is a typical miss size: not a maximum, not a guarantee about every value, and not a statement about any single run.",
      "Sample sd divides by n − 1: one of the sample's numbers was spent buying the mean the gaps are measured from.",
      "Squaring punishes big misses — one blown run can dominate the sd while the median and IQR barely notice.",
    ],
  },

  // =========================================================================
  // sa-06 — OUTLIERS AND THE 1.5 IQR RULE
  // =========================================================================
  {
    slug: "sa-06",
    title: "Outliers and the 1.5 IQR Rule",
    minutes: 30,
    summary:
      "Some rows are trench coats. The 1.5 × IQR fences draw a standard, statable line between the rhythm and the exception — and the real skill is what you do next: investigate, document, decide. Never delete in silence.",
    objectives: [
      "Compute the 1.5 × IQR fences from a five-number summary and flag the values beyond them",
      "Say where the 1.5 comes from — a convention, and roughly how rarely bell-shaped data trips it",
      "Run the investigate → document → decide routine on a flagged value, with its three honest explanations: entry error, real extreme, different population",
      "Explain why silent deletion is a form of lying, and what a defensible removal record looks like",
    ],
    prerequisites: ["sa-05"],

    analogy: {
      scene:
        "In the security line at six in the morning, a hundred travellers move in a rhythm: laptop out, tray in, walk through, collect, gone. Then comes the man in the trench coat. Fourteen pockets. A belt like a medallion collection. A laptop wrapped in three layers of bubble wrap, and a jar of honey 'for his mother.' The line stops for eleven minutes. He is not an error — he boarded, he is real, and he happened. He is also nothing like the morning's rhythm. Any honest account of that checkpoint has to decide what to do with him: pretend he never happened and the line looks faster than it was; treat him as the typical traveller and it looks slower than it is; put him in the report as exactly what he was — a real, unusual, documented morning — and the number survives scrutiny.",
      bridge:
        "Some rows in a dataset are that traveller: genuinely part of the morning, nothing like the morning's rhythm. This lesson gives you a standard way to draw the line between the rhythm and the trench coat — two fenceposts and an old convention about where to plant them — and, more important than either, a rule for what to do when a value lands beyond: investigate, document, decide. Never delete in silence.",
    },

    intuition: [
      "The box plot has been quietly showing you outliers since sa-04: the whiskers do not run to the most extreme value in the data, they stop at the edge of the crowd, and anything beyond gets drawn as a lone dot, visibly detached. The question this lesson answers is where, exactly, that edge sits — and it turns out there is a standard answer you can state out loud in a review meeting: one and a half box-widths beyond each end of the box. Not one sd (that was sa-05's yardstick, and a fragile one on skewed data), not the min and max (those are the extremes themselves), but a fence built from the middle half — the sturdy part of the line that one weird row cannot move.",
      "The recipe in plain words: measure the box (that is the IQR from sa-04), multiply by one and a half, and plant one fencepost that far below the box's bottom edge and one that far above its top. Any value beyond a post is flagged. Why one and a half? Because it is a convention — John Tukey's, from the era when statisticians drew these by hand — chosen so that on friendly, bell-shaped crowds almost nobody ordinary gets flagged: roughly seven values in every thousand. That is the point of a convention: not that 1.5 is optimal (it is not, and nothing is), but that everybody in the room agrees on the line, so 'flagged' means the same thing in your report and in mine. Change the constant and you change the sensitivity — say so when you do.",
      "Now the part that actually matters: what to do when the alarm sounds. A flagged value has exactly three honest explanations, and you owe the data all three checks. Entry error: the 600 that should have been 60.0, the unit glitch, the duplicated digit — fix the record from the raw source, and say you did. Real extreme: the towed scooter, the viral post, the hurricane — it happened, it stays, and it may be the most informative row you own. Different population: the trench-coat traveller riding a business travellers' line — the value is real but belongs to another group mixed into yours, and the fix is to separate the groups, not to delete the stranger. Whatever you find, you write it down: what was flagged, what you checked, what you decided, why. A deletion without a note is not cleaning; it is choosing the answer before the question and hoping nobody audits you.",
    ],

    terminology: [
      {
        term: "Outlier",
        plain: "A value that sits far from the pack — the trench-coat traveller. It may be an error, a real extreme, or a member of a different population wearing your dataset's uniform.",
        formal: "An observation lying an abnormal distance from the bulk of the data; operationally, a value beyond the 1.5 × IQR fences (or another stated cut-off) in the ordered data.",
      },
      {
        term: "Fences",
        symbol: "Q1 − 1.5·IQR, Q3 + 1.5·IQR",
        plain: "Two fenceposts, one box-width-and-a-half beyond each end of the box; anything past them is flagged for review.",
        formal: "The cut-offs Q1 − 1.5 × IQR and Q3 + 1.5 × IQR; observations outside them are drawn as individual points in a box plot and reviewed before any summary is trusted.",
      },
      {
        term: "Whisker",
        plain: "The line from each end of the box out to the most extreme value still inside the fence — the edge of the crowd, not the edge of the data.",
        formal: "In a box plot, each whisker extends from a hinge (Q1 or Q3) to the most extreme observation lying within the corresponding fence.",
      },
      {
        term: "Far-out fence",
        symbol: "Q1 − 3·IQR, Q3 + 3·IQR",
        plain: "A stricter second fence, three box-widths out, for values that are not merely unusual but startling.",
        formal: "The cut-offs Q1 − 3 × IQR and Q3 + 3 × IQR; Tukey drew attention to points beyond them separately, and some teams flag them with a stronger severity.",
      },
    ],

    visuals: [
      {
        kind: "lab",
        lab: "boxplot",
        title: "Box plot lab: drag a point past the amber fence and watch it get flagged",
      },
      {
        kind: "figure",
        spec: {
          svg: numberline({
            min: 0,
            max: 65,
            ticks: [0, 10, 20, 30, 40, 50, 60],
            shade: { from: 16, to: 24 },
            marks: [
              { at: 4, label: "fence 4", color: "#d97706" },
              { at: 16, label: "Q1 16" },
              { at: 24, label: "Q3 24" },
              { at: 36, label: "fence 36", color: "#d97706" },
              { at: 61, label: "61 flagged", color: "#dc2626" },
            ],
          }),
          caption:
            "The delivery log on one line. The shaded box runs Q1 = 16 to Q3 = 24 minutes (IQR = 8; the median, 20, sits inside); the fences stand one-and-a-half box-widths out, at 4 and 36; the 61-minute breakdown sits alone beyond the upper fence. Whiskers would stop at the most extreme value still inside — 28 — which is why the 61 gets drawn as its own dot.",
          alt:
            "A number line from 0 to 65 minutes with the middle half shaded from 16 to 24; amber marks show the fences at 4 and 36, violet marks show Q1 16 and Q3 24, and a red mark shows the flagged 61-minute delivery beyond the upper fence.",
        },
      },
    ],

    derivation: {
      title: "The fence arithmetic on the delivery log, by hand",
      intro:
        "The 1.5 × IQR rule is four subtractions and one multiplication — nothing you have not already built. Here is the whole procedure end to end on fifteen real delivery times, exactly as you would run it in a notebook.",
      steps: [
        {
          do: "Put the fifteen delivery times in order.",
          math: "12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 26, 28, 61",
          why: "Fences are built from positions in a sorted line — sa-04's machinery, unchanged.",
        },
        {
          do: "Find the five numbers (n = 15: middle at position 8, halves of seven).",
          math: "min 12 · Q1 16 · median 20 · Q3 24 · max 61",
          why: "The quartiles are medians of the halves — the same folds as always, and the crowd's structure is what the fences measure.",
        },
        {
          do: "Measure the box.",
          math: "IQR = 24 − 16 = 8 min",
        },
        {
          do: "Stretch the box one and a half times beyond each end.",
          math: "1.5 × 8 = 12 min of allowance past each edge",
          why: "The multiplier is the convention — 1.5 keeps the fences far enough out that bell-shaped crowds rarely trip them, close enough that genuine strangers do.",
        },
        {
          do: "Plant the fenceposts.",
          math: "lower fence = 16 − 12 = 4   ·   upper fence = 24 + 12 = 36",
        },
        {
          do: "March every value past both posts.",
          math: "61 > 36 → flagged   ·   every other value (12 to 28) sits comfortably inside",
          why: "Only one row is flagged — and the flag is a question, not a verdict. The logs answered it: a real breakdown, towed and re-dispatched. It stays, documented.",
        },
      ],
      result:
        "Fences at 4 and 36 minutes; one flagged value, the 61-minute run. The rule's job ends at flagging — the investigation decides what the 61 means, the documentation makes the decision reviewable, and the other fourteen deliveries needed no comment at all.",
    },

    examples: [
      {
        title: "Example 1 — Flagging the web-page log",
        problem:
          "Eleven page-load times, in seconds, already sorted: 0.4, 0.5, 0.6, 0.6, 0.7, 0.8, 0.9, 0.9, 1.0, 1.2, 6.3. Compute the five-number summary, the fences, and the flagged values.",
        steps: [
          {
            do: "Five numbers (n = 11, halves of five).",
            math: "min 0.4 · Q1 0.6 · median 0.8 · Q3 1.0 · max 6.3",
          },
          {
            do: "The box and its stretch.",
            math: "IQR = 1.0 − 0.6 = 0.4   ·   1.5 × 0.4 = 0.6",
          },
          {
            do: "Fences: 0.6 − 0.6 = 0.0 and 1.0 + 0.6 = 1.6 seconds.",
            math: "lower 0.0 s   ·   upper 1.6 s",
          },
          {
            do: "Test every value against the posts.",
            math: "6.3 > 1.6 → flagged   ·   next-highest is 1.2, inside",
          },
        ],
        answer:
          "One flagged value: the 6.3-second load. Note the lower fence lands at exactly 0.0 seconds — pages cannot load in negative time, so this metric can only ever flag on the high side; that is a fact about the unit, not about this sample. Investigation found a one-off ad experiment blocking the render: a real extreme, kept and documented. The readout reads 'median 0.8 s, middle half 0.6–1.0 s, one 6.3 s incident (see note)' — every part of it survives review.",
        check: {
          code: "import statistics\n\ntimes = [0.4, 0.5, 0.6, 0.6, 0.7, 0.8, 0.9, 0.9, 1.0, 1.2, 6.3]\nmid = len(times) // 2\nq1 = statistics.median(times[:mid])\nq3 = statistics.median(times[mid + 1:])\nmed = statistics.median(times)\niqr = q3 - q1\nlo = round(q1 - 1.5 * iqr, 2) + 0.0\nhi = round(q3 + 1.5 * iqr, 2)\nprint(f'five-number: {times[0]}, {q1}, {med}, {q3}, {times[-1]}')\nprint(f'IQR = {iqr:.1f}')\nprint(f'fences: {lo:.2f} s and {hi:.2f} s')\nprint('flagged:', [t for t in times if t < lo or t > hi])",
          output:
            "five-number: 0.4, 0.6, 0.8, 1.0, 6.3\nIQR = 0.4\nfences: 0.00 s and 1.60 s\nflagged: [6.3]",
          note: "The fences are rounded to two decimals to keep floating-point dust out of the readout — the arithmetic itself is exactly the hand work above.",
        },
      },
      {
        title: "Example 2 — The typo that wanted to be an outlier",
        problem:
          "Eleven recorded response times (ms): 82, 88, 91, 95, 98, 102, 105, 110, 114, 119, 600. Run the fence rule, then investigate: the raw log for the flagged request says the true reading was 60.0 ms — a decimal shifted at entry. What is the honest correction, and what does it change?",
        steps: [
          {
            do: "Five numbers and the box.",
            math: "min 82 · Q1 91 · median 102 · Q3 114 · max 600   ·   IQR = 23",
          },
          {
            do: "Fences: 1.5 × 23 = 34.5 beyond each edge.",
            math: "lower 91 − 34.5 = 56.5   ·   upper 114 + 34.5 = 148.5",
          },
          {
            do: "The flag: 600 ms — five times the next-slowest value (119).",
            math: "600 > 148.5 → flagged",
          },
          {
            do: "Investigate: raw log says 60.0 — correct the record to 60, do not delete the row.",
            math: "600 → 60 (a fix from source, logged in the changelog)",
          },
          {
            do: "Recompute with the corrected value.",
            math: "five-number: 60 · 88 · 98 · 110 · 119   ·   IQR 22   ·   fences 55.0 and 143.0   ·   no flags",
          },
        ],
        answer:
          "The flag caught a data-entry error, not a slow server. With the record corrected to 60 ms the fences sit at 55.0 and 143.0, nothing is flagged, and the honest mean falls from 145.8 to 96.7 ms. Note the order of operations: the rule only ever flags; the investigation decides; the correction is documented. Deleting the row instead would have thrown away a real 60 ms measurement and quietly hidden an instrument problem that will corrupt the next dataset too.",
        check: {
          code: "import statistics\n\nwith_typo = [82, 88, 91, 95, 98, 102, 105, 110, 114, 119, 600]\ncorrected = [82, 88, 91, 95, 98, 102, 105, 110, 114, 119, 60]\n\ndef report(xs):\n    xs = sorted(xs)\n    mid = len(xs) // 2\n    q1 = statistics.median(xs[:mid])\n    q3 = statistics.median(xs[mid + 1:])\n    iqr = q3 - q1\n    lo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr\n    flags = [x for x in xs if x < lo or x > hi]\n    print(f'five-number: {xs[0]}, {q1}, {statistics.median(xs)}, {q3}, {xs[-1]}')\n    print(f'  IQR {iqr}  fences {lo} and {hi}  flagged {flags}  mean {statistics.mean(xs):.1f}')\n\nprint('raw (with the 600):')\nreport(with_typo)\nprint('corrected (600 -> 60):')\nreport(corrected)",
          output:
            "raw (with the 600):\nfive-number: 82, 91, 102, 114, 600\n  IQR 23  fences 56.5 and 148.5  flagged [600]  mean 145.8\ncorrected (600 -> 60):\nfive-number: 60, 88, 98, 110, 119\n  IQR 22  fences 55.0 and 143.0  flagged []  mean 96.7",
          note: "One decimal point moves the mean by 49 ms — the five-number summary barely noticed, which is exactly the resistance sa-04 promised.",
        },
      },
    ],

    programming: {
      intro:
        "A reusable fence-checker, run on the delivery log from the derivation — and then run again with the stricter far-out constant, 3.0, so you can watch the knob turn. The whole procedure is nine lines: fold, subtract, compare, report. The convention lives in one constant, and changing it is a decision you declare, not a magic number you hide.",
      code: "import statistics\n\ntimes = [12, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 26, 28, 61]\n\ndef hinges(xs):\n    xs = sorted(xs)\n    mid = len(xs) // 2\n    lo, hi = (xs[:mid], xs[mid + 1:]) if len(xs) % 2 else (xs[:mid], xs[mid:])\n    return xs[0], statistics.median(lo), statistics.median(xs), statistics.median(hi), xs[-1]\n\nmn, q1, med, q3, mx = hinges(times)\niqr = q3 - q1\nprint(f'n = {len(times)}  five-number: {mn}, {q1}, {med}, {q3}, {mx}  IQR = {iqr}')\nprint(f'fences (1.5 x IQR): {q1 - 1.5 * iqr} and {q3 + 1.5 * iqr}')\nprint('flagged at 1.5:', [x for x in times if x < q1 - 1.5 * iqr or x > q3 + 1.5 * iqr])\nprint('flagged at 3.0:', [x for x in times if x < q1 - 3 * iqr or x > q3 + 3 * iqr])",
      output:
        "n = 15  five-number: 12, 16, 20, 24, 61  IQR = 8\nfences (1.5 x IQR): 4.0 and 36.0\nflagged at 1.5: [61]\nflagged at 3.0: [61]",
      explanation: [
        "The hinges function is sa-04's five-number summary, unchanged — the outlier rule adds only the fence arithmetic on top of folds you already own.",
        "The same value is flagged at both 1.5 and 3.0: a genuine stranger clears both posts, while a value that trips only the inner fence is merely 'unusual, worth a look'. The two-tier reading is Tukey's, and it is why the constant is a dial, not a law.",
        "Nothing here deletes anything: the program reports, the human investigates. Automating the flag is routine; automating the decision is how datasets start lying.",
      ],
    },

    practiceConnection: {
      title: "Flag, then think",
      body: [
        "Whole industries run on this exact loop. Payment networks flag transactions that sit far from a customer's established pattern; the flag routes the case to a human or a model for review — the flagged transaction is not automatically cancelled, because a blocked real purchase costs money too, and the review step is where the trench-coat traveller gets identified. Data-quality pipelines do the same at ingest: tools like Great Expectations and dbt tests mark suspect rows — impossible values, wild distances from the middle — and quarantine them for review before they poison every downstream table.",
        "Clinical trials and manufacturing live the discipline most visibly: a wildly out-of-range lab value triggers source-document verification, and an out-of-control signal on a production line triggers investigation before product is scrapped — never a silent trim. The shared rule is the lesson's rule: the statistic flags, the investigation decides, the record documents. Fraud detection is the extreme case where the outlier IS the product — the entire value of the system is pulling the one trench-coat row out of a million ordinary mornings, which is why 'never delete' has an exception everyone can state: sometimes you keep the row and build the business case around it.",
      ],
      usedBy: [
        "payment-fraud screening",
        "data-quality pipelines",
        "clinical data monitoring",
        "industrial statistical process control",
        "server incident alerting",
      ],
    },

    exercises: [
      {
        id: "sa-06-e1",
        tier: "beginner",
        title: "A flagged distance",
        prompt:
          "Eleven delivery distances, in km, already sorted: 0.2, 2.1, 2.4, 2.6, 2.9, 3.1, 3.3, 3.5, 3.8, 4.0, 4.4. Compute the five-number summary, the IQR, both fences, and state which values are flagged. Then list the three honest explanations for the flagged value, and say which of the three the depot manager should check first.",
        hint: "With eleven values the halves have five each, so Q1 and Q3 are single values; then it is one subtraction and one multiplication per fence.",
        solution: {
          approach:
            "Run sa-04's folds to get the box, then stretch it 1.5 times in each direction and test every value against the posts. The interesting twist here is which side the flag lands on.",
          steps: [
            {
              do: "Five numbers (halves of five).",
              math: "min 0.2 · Q1 2.4 · median 3.1 · Q3 3.8 · max 4.4",
            },
            {
              do: "The box.",
              math: "IQR = 3.8 − 2.4 = 1.4 km   ·   1.5 × 1.4 = 2.1 km",
            },
            {
              do: "Fences.",
              math: "lower 2.4 − 2.1 = 0.3   ·   upper 3.8 + 2.1 = 5.9",
            },
            {
              do: "Test every value.",
              math: "0.2 < 0.3 → flagged (low side)   ·   nothing above 5.9",
            },
          ],
          answer:
            "Five-number summary 0.2, 2.4, 3.1, 3.8, 4.4 km; IQR 1.4; fences 0.3 and 5.9; flagged: 0.2 km — a LOW-side flag, the side beginners forget exists. Three honest explanations: entry error (a '2.1' truncated to '0.2', a missing digit), a real extreme (a drop two doors from the restaurant — GPS confirms), or a different population (an inner-city courier's jobs mixed into a suburban route). The manager checks the entry first because it is the cheapest test — read the raw GPS log — before believing a new product or a two-door delivery.",
          check: {
            code: "import statistics\n\ndist = [0.2, 2.1, 2.4, 2.6, 2.9, 3.1, 3.3, 3.5, 3.8, 4.0, 4.4]\nmid = len(dist) // 2\nq1 = statistics.median(dist[:mid])\nq3 = statistics.median(dist[mid + 1:])\niqr = q3 - q1\nlo = round(q1 - 1.5 * iqr, 2) + 0.0\nhi = round(q3 + 1.5 * iqr, 2)\nprint(f'five-number: {dist[0]}, {q1}, {statistics.median(dist)}, {q3}, {dist[-1]}')\nprint(f'IQR = {iqr:.1f} km')\nprint(f'fences: {lo} km and {hi} km')\nprint('flagged:', [d for d in dist if d < lo or d > hi])",
            output:
              "five-number: 0.2, 2.4, 3.1, 3.8, 4.4\nIQR = 1.4 km\nfences: 0.3 km and 5.9 km\nflagged: [0.2]",
          },
        },
      },
      {
        id: "sa-06-e2",
        tier: "intermediate",
        title: "Twelve response times, one stranger",
        prompt:
          "Twelve response times, in ms, already sorted: 140, 152, 158, 161, 165, 170, 172, 178, 185, 190, 204, 950. Compute the five-number summary (n = 12: the median and both quartiles are all averages of pairs, per the median-of-halves convention), the fences, and the flagged values. Then state, in order, the three things you would check before deleting anything.",
        hint:
          "The median is the average of the 6th and 7th values; the lower half is the first six, the upper half the last six, so each quartile is also an average of a pair.",
        solution: {
          approach:
            "Split the twelve into halves of six around the median, average each half's middle pair for the quartiles, then run the standard fence arithmetic. The flag is obvious; the discipline is the checklist.",
          steps: [
            {
              do: "Median pair: 6th and 7th values, 170 and 172.",
              math: "median = (170 + 172) ÷ 2 = 171",
            },
            {
              do: "Lower half (first six): 140, 152, 158, 161, 165, 170 → middle pair 158, 161. Upper half (last six): 172, 178, 185, 190, 204, 950 → middle pair 185, 190.",
              math: "Q1 = (158 + 161) ÷ 2 = 159.5   ·   Q3 = (185 + 190) ÷ 2 = 187.5",
            },
            {
              do: "Box and stretch.",
              math: "IQR = 187.5 − 159.5 = 28   ·   1.5 × 28 = 42",
            },
            {
              do: "Fences and the test.",
              math: "lower 159.5 − 42 = 117.5   ·   upper 187.5 + 42 = 229.5   ·   950 > 229.5 → flagged",
            },
          ],
          answer:
            "Five-number summary: 140, 159.5, 171, 187.5, 950 ms; IQR 28; fences 117.5 and 229.5 ms; flagged: 950 ms — everything else, including the 204, sits inside. Before deleting anything: (1) check the raw log for an entry error — a retry loop logged as one response, a unit slip, a duplicated digit; (2) check whether the 950 is real and explained — a cold start, a cache miss storm, a deploy at that timestamp; (3) check whether it belongs to a different population — a different endpoint mixed into the same metric. If it is real, it stays, and the readout says so in one sentence.",
          check: {
            code: "import statistics\n\nms = [140, 152, 158, 161, 165, 170, 172, 178, 185, 190, 204, 950]\nmid = len(ms) // 2\nmed = (ms[mid - 1] + ms[mid]) / 2\nq1 = statistics.median(ms[:mid])\nq3 = statistics.median(ms[mid:])\niqr = q3 - q1\nlo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr\nprint(f'n = {len(ms)}  median = {med}')\nprint(f'five-number: {ms[0]}, {q1}, {med}, {q3}, {ms[-1]}')\nprint(f'IQR = {iqr}')\nprint(f'fences: {lo} ms and {hi} ms')\nprint('flagged:', [x for x in ms if x < lo or x > hi])",
            output:
              "n = 12  median = 171.0\nfive-number: 140, 159.5, 171.0, 187.5, 950\nIQR = 28.0\nfences: 117.5 ms and 229.5 ms\nflagged: [950]",
          },
        },
      },
      {
        id: "sa-06-e3",
        tier: "advanced",
        title: "Quantifying the outlier's pull",
        prompt:
          "Ten delivery times, in minutes: 14, 16, 17, 18, 19, 20, 21, 22, 24, 26. An eleventh run takes 61 minutes — a real breakdown, correctly recorded, verified against the tow invoice. Compute the mean, median, sample sd and IQR for the ten runs without the breakdown and for all eleven with it. Which summaries move a little, which move a lot — and which pair belongs in the readout for a contract meeting?",
        hint:
          "For the IQRs, remember n = 10 splits into halves of five (whole-number quartiles) while n = 11 gives halves of five around a whole-number median. Use the sample sd (÷ (n − 1)) this time — you are describing a process that keeps producing.",
        starter:
          "import statistics\n\nwithout = [14, 16, 17, 18, 19, 20, 21, 22, 24, 26]\n# TODO: build the eleven-value list with the real 61-minute breakdown appended\n# TODO: print mean, median, sample sd and IQR for both lists (IQR via median of halves)\n# TODO: write the two summaries you would quote in the contract meeting\n",
        solution: {
          approach:
            "Compute all four summaries twice and compare movements as percentages and factors. The pattern you will find is sa-05's warning made quantitative: summaries built from the middle of the line shrug one row off; summaries with every value's weight (or its square) do not.",
          steps: [
            {
              do: "Baseline, ten runs: mean 19.70, median 19.5, sample sd 3.68, IQR 5 (Q1 = 17, Q3 = 22).",
              math: "n = 10: mean 19.70 · median 19.5 · sd 3.68 · IQR 5",
            },
            {
              do: "With the breakdown, eleven runs: mean 23.45, median 20, sample sd 12.93, IQR 7 (Q1 = 17, Q3 = 24).",
              math: "n = 11: mean 23.45 · median 20 · sd 12.93 · IQR 7",
            },
            {
              do: "Compare the movements.",
              math: "mean +19% · sd ×3.5   vs   median +0.5 min (+2.6%) · IQR +2 min",
            },
            {
              do: "Choose the readout pair.",
              math: "lead with median + IQR; report mean + sd with the breakdown named",
            },
          ],
          answer:
            "Without: mean 19.70, median 19.5, sd 3.68, IQR 5. With: mean 23.45, median 20, sd 12.93, IQR 7. The mean gains 19% and the sd more than triples from one real row; the median moves half a minute and the IQR two minutes — Q3 crept only because the 61 displaced a fold's neighbourhood, not because it dragged anyone. The contract readout leads with the sturdy pair — 'median 20 minutes, middle half 17–24' — and quotes the mean and sd with the breakdown named, because hiding it would misprice the guarantee and deleting it would misstate the risk. Every number carries its story with it; that is the course's whole spine.",
          check: {
            code: "import statistics\n\nwithout = [14, 16, 17, 18, 19, 20, 21, 22, 24, 26]\nwith_out = sorted(without + [61])\n\ndef report(xs):\n    mid = len(xs) // 2\n    if len(xs) % 2:\n        med = xs[mid]\n        q1 = statistics.median(xs[:mid])\n        q3 = statistics.median(xs[mid + 1:])\n    else:\n        med = (xs[mid - 1] + xs[mid]) / 2\n        q1 = statistics.median(xs[:mid])\n        q3 = statistics.median(xs[mid:])\n    print(f'n={len(xs)}  mean {statistics.mean(xs):6.2f}  median {med}  '\n          f'IQR {q3 - q1}  sample sd {statistics.stdev(xs):6.2f}')\n\nreport(without)\nreport(with_out)",
            output:
              "n=10  mean  19.70  median 19.5  IQR 5  sample sd   3.68\nn=11  mean  23.45  median 20  IQR 7  sample sd  12.93",
          },
        },
      },
    ],

    quiz: [
      {
        id: "sa-06-q1",
        prompt: "The 1.5 × IQR fences are placed at:",
        options: [
          "The mean plus and minus 1.5 standard deviations",
          "Q1 − 1.5 × IQR and Q3 + 1.5 × IQR — one and a half box-widths beyond each end of the box",
          "The minimum and the maximum of the dataset",
          "1.5% of the way in from each end of the sorted data",
        ],
        correctIndex: 1,
        explanation:
          "The fences are built from the box: stretch the interquartile range one and a half times beyond each hinge. Deliberately not from the mean and sd — those are exactly the summaries one extreme value drags around, which would let the stranger move the line that is supposed to catch it.",
      },
      {
        id: "sa-06-q2",
        prompt:
          "A verified, correctly-recorded 61-minute delivery lands beyond the upper fence. What should happen?",
        options: [
          "Delete it — a value beyond the fences is by definition invalid",
          "Investigate it, document what you find, and decide with reasons — a real extreme stays in the data, labelled",
          "Keep it, but silently, without mentioning it in the readout",
          "Cap it at the fence value so the plot looks tidy and the mean behaves",
        ],
        correctIndex: 1,
        explanation:
          "The rule's entire job is to raise a hand, not to render a verdict. The 61 was a real breakdown: it stays, documented, because deleting a real event is choosing the answer before the question — and capping it at the fence is just deleting with extra steps.",
      },
      {
        id: "sa-06-q3",
        prompt: "Why 1.5, of all numbers, in the 1.5 × IQR rule?",
        options: [
          "It is mathematically optimal — no other constant flags fewer false positives",
          "It is a convention, popularized by Tukey, chosen so that bell-shaped data rarely trips it (roughly 7 values in 1,000) — useful and agreed upon, not a law",
          "It is derived from the normal distribution, which fixes the constant at exactly 1.5",
          "It is the largest constant that guarantees no data point is ever flagged twice",
        ],
        correctIndex: 1,
        explanation:
          "1.5 is a human choice that stuck: on bell-shaped crowds it flags about 0.7% of values, far enough out to leave ordinary data alone. The value of a convention is that everyone means the same thing by 'flagged' — and honest analysts say which constant they used, or change it deliberately (3.0 for far-out severity) when the context wants it.",
      },
    ],

    misconceptions: [
      {
        myth: "A value beyond the fences is an error and should be removed.",
        why: "The rule flags it, and flagged things feel guilty until they are gone.",
        reality:
          "The rule flags values for INVESTIGATION, not execution. Real extremes exist — the towed scooter happened — and they are often the most informative rows you own. Removal is one possible outcome of an investigation, never its shortcut.",
      },
      {
        myth: "Deleting outliers is routine data cleaning, like fixing typos.",
        why: "It feels tidy, the plot looks better afterwards, and everyone else in the team seems to do it.",
        reality:
          "A typo correction changes a value to what the source says it always was; an outlier deletion removes a real event from the record. The first is hygiene; the second is a modelling decision that belongs in the changelog with a reason a reviewer can check.",
      },
      {
        myth: "The 1.5 multiplier is a law of statistics.",
        why: "It appears in every textbook and every plotting library, so it feels official and fixed.",
        reality:
          "It is John Tukey's convention, tuned so bell-shaped data rarely trips it — about 7 values in 1,000. Stricter far-out fences at 3 × IQR exist, z-score cut-offs exist, and different fields choose differently. State your constant, and a reviewer can reproduce your flags.",
      },
      {
        myth: "Box plot whiskers always reach the minimum and the maximum.",
        why: "Whiskers look like they should span the whole dataset, the way error bars span a range.",
        reality:
          "Whiskers stop at the most extreme value inside the fences; anything beyond is drawn as its own dot. That is precisely how the plot shows you what it suspects — and why a box plot with lone dots on it is a finding, not a rendering glitch.",
      },
    ],

    takeaways: [
      "Fences: Q1 − 1.5 × IQR and Q3 + 1.5 × IQR — values beyond are flagged, and that is all the rule says.",
      "1.5 is Tukey's convention, tuned so bell-shaped data rarely trips it (about 7 in 1,000) — a shared line, not a law; say which constant you used.",
      "A flagged value has three honest explanations: entry error, real extreme, or a different population mixed into your data.",
      "Investigate, document, decide — never delete in silence; the removal record is part of the analysis, not bureaucracy around it.",
      "The outlier is sometimes the finding: fraud, the broken scooter, the misconfigured instance — the one row the dashboard exists to catch.",
    ],
  },
];
