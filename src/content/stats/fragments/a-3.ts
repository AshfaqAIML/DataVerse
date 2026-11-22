/**
 * PART A fragment 3a (chunk SC-A3a) — lessons sa-07, sa-08, to be
 * assembled into part-a.ts by the coordinator; no part header here.
 *
 * sa-07 turns the frequency table into the shape vocabulary the rest of
 * the course speaks (bin width as an editorial dial, blob vs teeth,
 * count vs density, tail direction, modality). sa-08 attaches
 * denominators to counts — rates, risks, and the 2×2 contingency table
 * with its three ways to slice, plus the uneven-mix reversal that Part D
 * treats fully as Simpson's paradox.
 *
 * Every Python output below is the REAL stdout of the snippet, produced
 * by running it on CPython (the chunk-protocol amendment to the master
 * brief's COMPUTE/--fix workflow).
 */
import type { StatLesson } from "@/lib/statscourse/types";
import { barModel, flowDiagram, venn } from "@/lib/mathcourse/svgfig";

export const fragA3: StatLesson[] = [
  // =========================================================================
  // sa-07 — HISTOGRAMS AND THE SHAPE OF DATA
  // =========================================================================
  {
    slug: "sa-07",
    title: "Histograms and the Shape of Data",
    minutes: 30,
    summary:
      "The frequency table drawn: equal-width bins, touching bars, and a story that changes with the drawer width — blob, shape, or teeth. Count vs density, tail direction, and the number of hills: the two-word shape vocabulary every later lesson speaks.",
    objectives: [
      "Build a frequency table by hand: pick a bin width, assign every value to exactly one bin, and check the counts sum to n",
      "Show how bin width changes the story — blob at wide bins, teeth at narrow ones — and name the honest practice: try several, state the width used",
      "Compare histograms fairly by converting counts to shares (per dataset) and densities (per unit of width)",
      "Give any histogram its two-word shape verdict — tail direction plus number of hills — and say what it predicts about mean versus median",
      "Treat a bimodal shape as a mixture clue: find the label that splits the two crowds before quoting any single average",
    ],
    prerequisites: ["sa-06"],

    analogy: {
      scene:
        "At closing time on Saturday, the back room of a hardware shop holds a sack of forty loose screws, swept up from six repair bins, every one a different length. The apprentice's job is the wall of little drawers: each drawer takes a five-millimetre stretch of length, the labels run left to right along the wall, and the method is pick up a screw, hold it against the ruler stamped into the bench, drop it in the matching drawer. Twenty minutes later the wall tells the shop's story at a glance: the drawers near the middle-left are stuffed, and past the halfway mark they thin out until the last few hold a single screw each. The owner reads the wall and orders stock by it. Then one weekend the owner relabels the wall with drawers twice as wide, and the story blurs into two fat lumps; another time a keener apprentice rules the wall every single millimetre, producing fifty drawers, most of them nearly empty — a wall that looks like a barcode and tells nobody anything.",
      bridge:
        "A histogram is that wall of drawers drawn on paper: the screws are the values, the drawers are the bins, and the count in each drawer is the frequency table. This lesson builds the wall by hand and then turns the drawer-width dial, because every histogram quietly carries a choice — the width you picked — and the story the wall tells changes with it. Choosing is your job, not the software's.",
    },

    intuition: [
      "Start with what you already own. A pile of forty delivery times is hard to feel but easy to count, and the histogram's whole secret is that it never draws the values at all — it counts them into neighbourhoods. Rule a line across the minutes axis and mark it every five minutes; that makes ten equal stretches between 10 and 60 minutes. Now walk the pile: each delivery falls into exactly one stretch, a tally mark goes up, and at the end each stretch has a count. Nothing has been averaged, modelled, or even sorted — the data has merely been re-filed, and every original value is still sitting in its drawer, recoverable at any time.",
      "Here is the part that surprises everyone: the drawer width is your choice, and the picture changes with it. Make the drawers ten minutes wide and the forty runs collapse into five drawers — one of them holding twenty runs — and the story becomes 'deliveries take between 10 and 60 minutes', a blob with no detail worth the name. Make them two minutes wide and you get twenty-five drawers, most holding zero, one, or two runs: the wall turns into teeth, and every gap looks meaningful when it is mostly the luck of where single runs landed. Same data, three different stories. The honest move is not to hunt for the one true width — there is not one — but to try several and settle where the shape is visible: the blob hides the message, the teeth invent one.",
      "Two walls also cannot be compared by height alone, for two separate reasons. If Depot A charts 40 deliveries and Depot B charts 250, B's bars tower over A's while saying nothing about behaviour — divide each count by its own total and the bars become shares of each depot's deliveries, now on one scale. And if one wall uses 5-minute drawers while the other uses 10-minute drawers, a doubly-wide drawer collects roughly twice the count for free — divide by the width too, and you have a per-minute height: the density. Both repairs are the same repair applied twice: make the bars comparable before you read them, or you are comparing drawer widths and fleet sizes dressed up as findings.",
      "And then the picture talks, in two words. Which way does the thin tail run? In the delivery wall the crowd sits low and the tail stretches to the right — the stretched-right shape sa-03 named, now something you can see rather than be told about, and it predicts what you already know: the mean will sit right of the median, the tail's leverage at work. How many hills are there? One hill is the ordinary world. Two hills is a whisper that two different crowds have been mixed into one table — bikes and vans, cache hits and misses, morning shift and night shift — and the fix is rarely mathematical: find the label that splits them. Tail direction and hill count are the shape vocabulary the rest of this course leans on; by sa-09 you will be checking whether a shape is bell-like before trusting a z-score, and that check begins here, at the wall.",
    ],

    terminology: [
      {
        term: "Frequency table",
        plain: "The tally before the picture: each drawer and how many values fell in it. The counts must sum to n — the table's built-in integrity check.",
        formal: "A table listing bins (or values) with the number of observations falling in each; the bins partition the data, so the counts sum to n.",
      },
      {
        term: "Bin (class interval)",
        plain: "One drawer of the wall: a stretch of the value axis, the same width as its neighbours. A value belongs to the drawer it opens — 25 goes to 25–30, not 20–25.",
        formal: "One of a series of consecutive, equal-width intervals covering the range; the drawer rule assigns each value x to the bin whose lower edge ≤ x < upper edge.",
      },
      {
        term: "Histogram",
        plain: "The frequency table drawn: touching columns, one per bin, height = the count (or the density). The bars touch because the underlying question is a continuous amount — there is no gap between 24 minutes and 25.",
        formal: "A display of a numeric variable's distribution: adjacent rectangles over consecutive bins, heights equal to bin counts (count scale) or counts per unit width (density scale). Touching bars distinguish it from a bar chart of categorical labels.",
      },
      {
        term: "Density",
        plain: "Count per unit of width — the height that makes unequal bins and unequal-sized datasets comparable. The histogram lab's density switch re-draws the same bins this way.",
        formal: "Bin count divided by bin width (optionally also by n); under density scaling the bars' areas, not their heights, carry the comparison, and total area is 1 when normalized by n.",
      },
      {
        term: "Modality (unimodal, bimodal, multimodal)",
        plain: "How many hills the shape has. One hill: unimodal. Two: bimodal — and a second hill is usually an accusation that two different crowds were mixed into one table.",
        formal: "The number of distinct peaks (local maxima) in a distribution's shape; bimodality frequently indicates a mixture of two subpopulations, better described after splitting by a grouping variable.",
      },
      {
        term: "Shape verdict",
        plain: "Two words that summarize any histogram for the rest of this course: which tail is long (right, left, or balanced) and how many hills.",
        formal: "The classification of a distribution by skew direction (which tail is elongated — sa-03's left/right/balanced, read off the picture) and modality (number of peaks); it governs which summaries are honest (median for skewed shapes) and which assumptions later methods can lean on (bell-shaped checks from sa-09 on).",
      },
    ],

    visuals: [
      {
        kind: "lab",
        lab: "histogram",
        title: "The bin-width dial: same data from blob to teeth — flip count to density and drag the mean/median markers",
      },
      {
        kind: "figure",
        spec: {
          svg: flowDiagram([
            "Choose the bin width (the drawer size)",
            "Drop each value into exactly one drawer",
            "Count the drawers (the frequency table)",
            "Draw touching bars (the histogram)",
            "Read the verdict: tail direction + hills",
          ]),
          caption:
            "The binning pipeline. The choice enters at the first box — before any counting happens — and the honesty checks live at the third box (counts must sum to n) and the last (the verdict names the tail and the hills). Change the first box and every box below it changes: same data, different story.",
          alt: "A vertical flow diagram of five stages: choose the bin width, drop each value into exactly one drawer, count the drawers into a frequency table, draw touching bars as the histogram, and read the shape verdict of tail direction and number of hills.",
        },
      },
    ],

    derivation: {
      title: "One dataset, three drawer widths: the bin-count arithmetic",
      intro:
        "No formula arrives in this lesson — the machinery is subtract, divide, count. The derivation runs it on forty real delivery times at three drawer widths, so you can watch the same data become a blob, a shape, and a barcode before your eyes.",
      steps: [
        {
          do: "Meet the data: forty delivery times from one Tuesday shift, running from 12 to 58 minutes. Nothing has been binned yet — this is the raw sack of screws.",
          math: "n = 40 · min 12 · max 58 · span 46 min",
          why: "The drawers must cover 12 through 58, so a wall starting at 10 and ending at 60 covers the data with room to spare — the wall's extent is a choice too.",
        },
        {
          do: "Choose a drawer width — 5 minutes — and rule the wall: 10–15, 15–20, …, 55–60, ten equal drawers. Equal width is the point: only then do neighbouring counts mean the same thing.",
          math: "drawers: 10–15, 15–20, 20–25, …, 55–60 (width 5)",
          why: "Unequal drawer widths would put tall drawers next to short ones and the heights would stop being comparable — the density repair for unequal bins comes later in this lesson.",
        },
        {
          do: "Assign each value to its drawer with one rule: subtract the wall's start, divide by the drawer width, drop the fraction. A 26-minute run lands in drawer (26 − 10) ÷ 5 = 3.2 → drawer 3, the 25–30 drawer.",
          math: "26 → (26 − 10) ÷ 5 = 3.2 → drawer 3 (25–30 min)",
          why: "Dropping the fraction sends every value to the drawer it OPENS: a 25 goes to 25–30, not 20–25. Pick the convention, state it once, and edge values stop being arguments.",
        },
        {
          do: "Count each drawer — the frequency table.",
          math: "5-min tally: 2 · 6 · 11 · 9 · 4 · 4 · 1 · 1 · 1 · 1",
          why: "Sanity check, every time: the counts sum to 40 — every screw in exactly one drawer, none lost, none double-counted.",
        },
        {
          do: "Read the shape: one hill (the 20–25 drawer, 11 runs), the crowd sitting low, the drawers thinning steadily to a last one holding the single 58-minute run. Two words: right-skewed, unimodal — and they predict what sa-02 and sa-03 promised: the mean 27.4 sits right of the median 25.",
          math: "verdict: right-skewed · unimodal · x̄ 27.4 > median 25",
        },
        {
          do: "Re-bin the SAME forty runs at width 10: the tally collapses to 8 · 20 · 8 · 2 · 2 — one fat drawer holds half the shift, the hill flattens into a blob, and the tail reads like a shelf instead of a stretch.",
          math: "10-min tally: 8 · 20 · 8 · 2 · 2 (sum 40)",
          why: "Too few bins and the shape's message — where the crowd sits, how the tail thins — is pooled away into lumps.",
        },
        {
          do: "Re-bin at width 2: twenty-five drawers, seven of them empty, none holding more than five runs — the wall becomes teeth: gaps that look like structure and are mostly the luck of single runs.",
          math: "2-min tally: 25 drawers · 7 empty · none fuller than 5",
          why: "Too many bins and the random spacing of individual values starts drawing the picture. The honest width sits between the blob and the teeth — try several, keep the one where the shape is visible, and say which width you used.",
        },
      ],
      result:
        "Same forty runs, three walls: width 10 makes a blob, width 2 makes teeth, width 5 shows one low hill thinning to the right. The frequency table is arithmetic; the bin width is an editorial choice — and the honest histogram names its width.",
    },

    examples: [
      {
        title: "Example 1 — Reading the wall: where the middle lives",
        problem:
          "From the derivation's 5-minute frequency table of the forty delivery times — bins 10–15 through 55–60 holding 2, 6, 11, 9, 4, 4, 1, 1, 1, 1 — answer three questions a dispatcher would ask: (a) which drawer holds the median delivery, (b) does the mean sit left or right of the median, and roughly where, and (c) what share of deliveries arrive in under 30 minutes?",
        steps: [
          {
            do: "Cumulative counts by drawer: 2, 8, 19, 28, 32, 36, 37, 38, 39, 40 — after the 20–25 drawer only 19 runs are counted, so the 20th and 21st (the median pair) sit in the next one.",
            math: "cumulative: 2 · 8 · 19 · 28 · … → median pair in 25–30",
          },
          {
            do: "The 20th and 21st sorted values are both 25, so the median is 25 minutes — inside the 25–30 drawer, one drawer right of the busiest one.",
            math: "median = (25 + 25) ÷ 2 = 25 min",
          },
          {
            do: "The mean is 1,096 ÷ 40 = 27.4 minutes — right of the median, pulled by the tail, exactly what a right-skewed shape promises (sa-02's lever, sa-03's rule).",
            math: "x̄ = 1,096 ÷ 40 = 27.4 min > 25 min",
          },
          {
            do: "Under 30 minutes: every run in the first four drawers.",
            math: "under 30: (2 + 6 + 11 + 9) ÷ 40 = 28 ÷ 40 = 70%",
          },
        ],
        answer:
          "(a) The median, 25 minutes, sits in the 25–30 drawer. (b) The mean, 27.4 minutes, sits a drawer to its right — the long tail's doing, not a data error. (c) 70% of deliveries arrive in under 30 minutes. One frequency table, three dispatcher questions, and not a single raw value needed — which is the point of binning: the tally answers questions the raw list answers only by walking all forty rows.",
        check: {
          code: "times = [12, 14, 15, 17, 18, 18, 19, 19, 20, 21, 21, 22, 22, 23, 23, 23, 24, 24, 24,\n         25, 25, 26, 26, 27, 27, 28, 28, 29, 31, 32, 33, 34, 35, 36, 38, 39, 41, 47, 52, 58]\nrun_total = 0\nfor i in range(10):\n    lo = 10 + 5 * i\n    c = sum(1 for t in times if lo <= t < lo + 5)\n    run_total += c\n    print(f'{lo}-{lo + 5} min: {c:2d}   cumulative {run_total:2d}')\nn = len(times)\nsrt = sorted(times)\nmean = sum(times) / n\nmedian = (srt[n // 2 - 1] + srt[n // 2]) / 2\nunder30 = sum(1 for t in times if t < 30)\nprint(f'n = {n}, mean = {mean}, median = {median}')\nprint(f'under 30 min: {under30} of {n} = {under30 / n:.0%}')",
          output:
            "10-15 min:  2   cumulative  2\n15-20 min:  6   cumulative  8\n20-25 min: 11   cumulative 19\n25-30 min:  9   cumulative 28\n30-35 min:  4   cumulative 32\n35-40 min:  4   cumulative 36\n40-45 min:  1   cumulative 37\n45-50 min:  1   cumulative 38\n50-55 min:  1   cumulative 39\n55-60 min:  1   cumulative 40\nn = 40, mean = 27.4, median = 25.0\nunder 30 min: 28 of 40 = 70%",
          note:
            "The cumulative column is the reading trick: it finds the median's drawer (the first cumulative count to pass 20) and prices any 'what share is under X?' question by subtraction.",
        },
      },
      {
        title: "Example 2 — The website's two hills",
        problem:
          "A news site records 24 page-load times, in seconds: twelve served from a warm cache — 0.24, 0.28, 0.31, 0.33, 0.35, 0.38, 0.40, 0.42, 0.44, 0.47, 0.52, 0.58 — and twelve cache misses — 1.05, 1.12, 1.20, 1.28, 1.35, 1.44, 1.52, 1.63, 1.75, 1.88, 2.05, 2.30. Bin all 24 at 0.25 s, give the shape verdict, compute the mixed mean and median and each group's mean, and say what the mixed numbers describe.",
        steps: [
          {
            do: "The 0.25-second tally across bins 0.00–0.25 up to 2.25–2.50.",
            math: "tally: 1 · 9 · 2 · 0 · 3 · 3 · 2 · 2 · 1 · 1 — two hills, one dead valley",
          },
          {
            do: "Shape verdict: bimodal — and in this course a second hill is an accusation that two different crowds were mixed into one table.",
            math: "verdict: bimodal → suspect a mixture",
          },
          {
            do: "Mixed mean and median: 23.29 ÷ 24 ≈ 0.97 s and 0.82 s — both land squarely in the dead valley between the hills, where zero loads actually live.",
            math: "x̄(mixed) ≈ 0.97 s · median(mixed) = 0.815 s — describe nobody",
          },
          {
            do: "Split by the label the log already carries: cache hits average 4.72 ÷ 12 ≈ 0.39 s, misses 18.57 ÷ 12 ≈ 1.55 s — two honest one-hill stories.",
            math: "x̄(hits) ≈ 0.39 s · x̄(misses) ≈ 1.55 s",
          },
        ],
        answer:
          "Bimodal: a fast hill around 0.25–0.50 s (warm cache) and a slow hill from 1.00 s up (misses), with nothing in between. The mixed mean 0.97 s and mixed median 0.82 s both sit in the empty valley — a 50/50 mixture defeats both averages; neither describes a single page load. The honest readout is two numbers with their label attached: 'cached loads ≈ 0.39 s, uncached ≈ 1.55 s.' Two hills almost always means two populations; find the label that splits them before quoting any average.",
        check: {
          code: "hits = [0.24, 0.28, 0.31, 0.33, 0.35, 0.38, 0.40, 0.42, 0.44, 0.47, 0.52, 0.58]\nmisses = [1.05, 1.12, 1.20, 1.28, 1.35, 1.44, 1.52, 1.63, 1.75, 1.88, 2.05, 2.30]\nall_loads = hits + misses\nbar = '#'\nfor i in range(10):\n    lo = i * 0.25\n    c = sum(1 for t in all_loads if lo <= t < lo + 0.25)\n    print(f'{lo:.2f}-{lo + 0.25:.2f} s: {bar * c} {c}')\nprint(f'cache hits:   n={len(hits)},  mean {sum(hits) / len(hits):.3f} s')\nprint(f'cache misses: n={len(misses)},  mean {sum(misses) / len(misses):.3f} s')\noverall = sum(all_loads) / len(all_loads)\nnear = sum(1 for t in all_loads if abs(t - overall) < 0.05)\nsrt = sorted(all_loads)\nmed = (srt[11] + srt[12]) / 2\nprint(f'mixed: n={len(all_loads)}, mean {overall:.3f} s, median {med:.3f} s')\nprint(f'loads within 0.05 s of the mixed mean: {near}')",
          output:
            "0.00-0.25 s: # 1\n0.25-0.50 s: ######### 9\n0.50-0.75 s: ## 2\n0.75-1.00 s:  0\n1.00-1.25 s: ### 3\n1.25-1.50 s: ### 3\n1.50-1.75 s: ## 2\n1.75-2.00 s: ## 2\n2.00-2.25 s: # 1\n2.25-2.50 s: # 1\ncache hits:   n=12,  mean 0.393 s\ncache misses: n=12,  mean 1.548 s\nmixed: n=24, mean 0.970 s, median 0.815 s\nloads within 0.05 s of the mixed mean: 0",
          note:
            "Zero loads sit within 0.05 s of the mixed mean — the number that is 'the average page load' is a speed no page loads at. The label column (cache status) is the sharpest tool in the dataset.",
        },
      },
    ],

    programming: {
      intro:
        "The bin-width dial as a real program: the derivation's forty delivery times tallied at three widths and printed as text histograms — counts as hashes, empty drawers shown as zeros, and the drawer arithmetic running in one line per value. Watch the same forty runs become a blob, a shape, and a barcode.",
      code: "times = [12, 14, 15, 17, 18, 18, 19, 19, 20, 21, 21, 22, 22, 23, 23, 23, 24, 24, 24,\n         25, 25, 26, 26, 27, 27, 28, 28, 29, 31, 32, 33, 34, 35, 36, 38, 39, 41, 47, 52, 58]\n\ndef tally(xs, start, width, nbins):\n    counts = [0] * nbins\n    for x in xs:\n        counts[min((x - start) // width, nbins - 1)] += 1\n    return counts\n\nbar = '#'\nfor width in (10, 5, 2):\n    nbins = (60 - 10) // width\n    counts = tally(times, 10, width, nbins)\n    print(f'-- bin width {width} min ({nbins} bins) --')\n    for i, c in enumerate(counts):\n        lo = 10 + i * width\n        print(f'{lo:2d}-{lo + width:2d} min |{bar * c} {c}')",
      output:
        "-- bin width 10 min (5 bins) --\n10-20 min |######## 8\n20-30 min |#################### 20\n30-40 min |######## 8\n40-50 min |## 2\n50-60 min |## 2\n-- bin width 5 min (10 bins) --\n10-15 min |## 2\n15-20 min |###### 6\n20-25 min |########### 11\n25-30 min |######### 9\n30-35 min |#### 4\n35-40 min |#### 4\n40-45 min |# 1\n45-50 min |# 1\n50-55 min |# 1\n55-60 min |# 1\n-- bin width 2 min (25 bins) --\n10-12 min | 0\n12-14 min |# 1\n14-16 min |## 2\n16-18 min |# 1\n18-20 min |#### 4\n20-22 min |### 3\n22-24 min |##### 5\n24-26 min |##### 5\n26-28 min |#### 4\n28-30 min |### 3\n30-32 min |# 1\n32-34 min |## 2\n34-36 min |## 2\n36-38 min |# 1\n38-40 min |## 2\n40-42 min |# 1\n42-44 min | 0\n44-46 min | 0\n46-48 min |# 1\n48-50 min | 0\n50-52 min | 0\n52-54 min |# 1\n54-56 min | 0\n56-58 min | 0\n58-60 min |# 1",
      explanation: [
        "Every width's counts sum to 40 — the derivation's integrity check, run automatically: each delivery lands in exactly one drawer whatever the width, and the three tables are all true at once.",
        "Width 10 makes a blob (half the shift in one drawer), width 2 makes teeth (25 drawers, 7 empty, none fuller than 5), and width 5 is where the shape becomes readable: one low hill, a thinning right tail.",
        "The drawer rule is one line — subtract the start, divide by the width, drop the fraction — and it is what every plotting library does under the hood before drawing a single bar; the min() clamp only guards values that fall past the last drawer.",
      ],
    },

    practiceConnection: {
      title: "The first picture every dataset gets",
      body: [
        "Exploratory data analysis — the first hour anyone spends with a new table — begins with a histogram of every numeric column, because shape decides everything downstream: which average is honest (sa-03), which spread number to trust (sa-05's sd is fragile on skewed shapes), whether the fences will fire (sa-06). Business-intelligence dashboards do this automatically, which is worth knowing twice: different tools ship different default bin counts, so the same warehouse can show a clean hill in one tool and a comb of spikes in another. The professional habit is one line of caption text naming the bin width — it makes the picture reproducible.",
        "Histograms double as cheap data-quality alarms. A detached bar at −1, 9999, or 1970-01-01 is the classic signature of a sentinel value — 'missing' encoded as a number — sitting in your column; a double-height bar at a round number often means manual overrides. Monitoring stacks lean on the same idea at scale: Prometheus-style metrics record latency as histogram buckets, and every SLO threshold ('99% of requests under 300 ms') is computed from those bucket counts — the bucket boundaries are drawer widths, chosen at setup, and too-wide buckets hide exactly the tail that burns users. Database engines build literal histograms over your columns too (PostgreSQL's ANALYZE), to estimate how many rows a query will touch before running it.",
      ],
      usedBy: [
        "exploratory data analysis (the first look at every column)",
        "BI dashboard distributions (auto-binned)",
        "Prometheus-style latency histogram buckets and SLOs",
        "database query-planner column statistics",
        "data-quality sentinel-value checks",
      ],
    },

    exercises: [
      {
        id: "sa-07-e1",
        tier: "beginner",
        title: "Sixteen scooter runs, one drawer wall",
        prompt:
          "A depot logs sixteen e-scooter delivery times, already sorted: 8, 11, 13, 14, 16, 18, 19, 20, 22, 23, 24, 25, 27, 29, 31, 38 minutes. Build the frequency table by hand using 5-minute bins that start at 5 (5–10, 10–15, 15–20, and so on), remembering that a value on an edge belongs to the bin it opens — 20 goes to 20–25, not 15–20. Then say (a) which bin is the busiest, (b) which bin holds the median, and (c) the shape verdict in two words.",
        hint: "For each value: subtract 5, divide by 5, drop the fraction — that is the drawer's number. Total each drawer, check the counts sum to 16, then read the wall.",
        solution: {
          approach:
            "March each value into its drawer with the subtract-divide-drop rule, total each drawer (the counts must sum to 16), then read the busiest drawer, the median's drawer, and the two-word verdict off the tally.",
          steps: [
            {
              do: "Assign every value a drawer: (x − 5) ÷ 5 with the fraction dropped — 8 → drawer 0 (5–10), 20 → drawer 3 (20–25), 38 → drawer 6 (35–40).",
              math: "drawer(x) = (x − 5) ÷ 5, fraction dropped",
            },
            {
              do: "Tally the seven drawers.",
              math: "bins 5–10 … 35–40: 1 · 3 · 3 · 4 · 3 · 1 · 1 (sum 16 ✓)",
            },
            {
              do: "Busiest drawer: 20–25 with 4. The median of sixteen values is the average of the 8th and 9th sorted values, 20 and 22 — also the 20–25 drawer.",
              math: "median = (20 + 22) ÷ 2 = 21 min, in the 20–25 bin",
            },
            {
              do: "Shape verdict: one hill low on the wall, a thin tail running right, nothing stretched to the left.",
              math: "verdict: right-skewed · unimodal",
            },
          ],
          answer:
            "Counts 1, 3, 3, 4, 3, 1, 1 across bins 5–10 through 35–40 (summing to 16). Busiest bin: 20–25 minutes with 4 runs; the median 21 minutes sits in that same bin; the verdict is right-skewed and unimodal — a crowd of quick runs, one hill, and a thin tail of slow ones. The tally also hands sa-04's five-number machinery its ends: min 8, max 38.",
          check: {
            code: "times = [8, 11, 13, 14, 16, 18, 19, 20, 22, 23, 24, 25, 27, 29, 31, 38]\ncounts = {}\nfor t in times:\n    lo = 5 + 5 * ((t - 5) // 5)\n    counts[lo] = counts.get(lo, 0) + 1\nbar = '#'\nfor lo in sorted(counts):\n    print(f'{lo}-{lo + 5} min: {bar * counts[lo]} {counts[lo]}')\nsrt = sorted(times)\nprint(f'median = ({srt[7]} + {srt[8]}) / 2 = {(srt[7] + srt[8]) / 2}')\nprint(f'busiest bin: 20-25 min with {counts[20]} of {len(times)} deliveries')",
            output:
              "5-10 min: # 1\n10-15 min: ### 3\n15-20 min: ### 3\n20-25 min: #### 4\n25-30 min: ### 3\n30-35 min: # 1\n35-40 min: # 1\nmedian = (20 + 22) / 2 = 21.0\nbusiest bin: 20-25 min with 4 of 16 deliveries",
          },
        },
      },
      {
        id: "sa-07-e2",
        tier: "intermediate",
        title: "Two depots, two drawer widths",
        prompt:
          "Depot A tallies its 40 delivery times in 5-minute bins and finds 11 of them in the 20–25 bin. Depot B tallies its 250 delivery times in 10-minute bins and finds 105 in the 20–30 bin. A manager glances at the counts and announces 'B's 20–30 drawer is nearly ten times fuller — that's where the action is.' Repair the comparison twice: first turn counts into shares of each depot's own deliveries, then into densities (share per minute of bin width) — and say what each repaired comparison actually shows.",
        hint: "Two unfairnesses hide in the raw counts: B has over six times the deliveries, and its drawer is twice as wide. Divide by the depot's own n first, then by the bin width.",
        solution: {
          approach:
            "Normalize twice. Counts ÷ fleet size gives each depot's share of its own deliveries landing in that stretch; share ÷ bin width gives a per-minute density that also removes the drawer-width unfairness. Compare at each step and watch the manager's story change.",
          steps: [
            {
              do: "Shares: A 11 ÷ 40 = 27.5% of its deliveries land in 20–25; B 105 ÷ 250 = 42.0% land in 20–30.",
              math: "11/40 = 27.5% · 105/250 = 42.0%",
            },
            {
              do: "Densities: A 27.5% ÷ 5 min = 5.5% per minute; B 42.0% ÷ 10 min = 4.2% per minute.",
              math: "5.5% per minute · 4.2% per minute",
            },
            {
              do: "Read both: B does send a bigger share of its fleet through its window — but the window is twice as wide, and per minute of delivery time A's crowd is the more concentrated.",
              math: "A packs more delivery-time per minute around 20–25",
            },
            {
              do: "State the rule the manager skipped.",
              math: "counts → shares → densities",
            },
          ],
          answer:
            "A: 11/40 = 27.5% of deliveries in a 5-minute bin, which is 5.5% per minute. B: 105/250 = 42.0% in a 10-minute bin, which is 4.2% per minute. The 'ten times fuller' was mostly B's bigger fleet and double-width drawer; per minute, A's peak stretch is the denser one — A's deliveries bunch harder around 20–25 minutes while B's spread flatter. Counts are for inventory; shares and densities are for comparisons.",
          check: {
            code: "for name, n, width, count in (('Depot A', 40, 5, 11), ('Depot B', 250, 10, 105)):\n    share = count / n\n    print(f'{name}: {count} of {n} deliveries in a {width}-minute bin')\n    print(f'  share of deliveries: {count}/{n} = {share:.1%}')\n    print(f'  density: {share / width:.1%} of all deliveries per minute')",
            output:
              "Depot A: 11 of 40 deliveries in a 5-minute bin\n  share of deliveries: 11/40 = 27.5%\n  density: 5.5% of all deliveries per minute\nDepot B: 105 of 250 deliveries in a 10-minute bin\n  share of deliveries: 105/250 = 42.0%\n  density: 4.2% of all deliveries per minute",
          },
        },
      },
      {
        id: "sa-07-e3",
        tier: "advanced",
        title: "The checkout API's two hills",
        prompt:
          "Thirty response times (ms) from a checkout API, already sorted: 88, 92, 95, 98, 100, 104, 106, 110, 112, 118, 122, 126, 130, 134, 140, 262, 275, 288, 300, 312, 325, 338, 350, 362, 375, 388, 400, 412, 425, 440. (a) Build the frequency table with 40-ms bins starting at 80 and give the two-word shape verdict. (b) Compute the overall mean and say how many of the 30 requests it describes. (c) The request log labels each call 'warm cache' (the first 15) or 'cold start' (the last 15) — compute each group's mean and write the honest two-sentence readout the pooled number could never give.",
        hint: "The 40-ms tally shows two hills with a dead valley between 160 and 240 ms — that valley is the clue. A mean of 111.7 ms and a mean of 350.1 ms each sit inside their own hill; the pooled 230.9 ms sits inside nobody's.",
        starter:
          "warm = [88, 92, 95, 98, 100, 104, 106, 110, 112, 118, 122, 126, 130, 134, 140]\ncold = [262, 275, 288, 300, 312, 325, 338, 350, 362, 375, 388, 400, 412, 425, 440]\n# TODO: tally all 30 into 40-ms bins starting at 80 and print the table\n# TODO: print the mean of warm, of cold, and of the mixed 30\n# TODO: write the two-sentence readout: one sentence per crowd\n",
        solution: {
          approach:
            "Bin all thirty at 40 ms to see the two hills, then use the label column to split the mixture — a bimodal shape is a mixing accusation, and the request log holds the label that unmixes it. The pooled mean is the number that belongs to nobody.",
          steps: [
            {
              do: "The 40-ms tally: bins 80–120 through 440–480 hold 10, 5, 0, 0, 2, 3, 3, 3, 3, 1 — one hill at 80–160, a dead valley at 160–240, a second hill from 240 up.",
              math: "bins 80–120 … 440–480: 10 · 5 · 0 · 0 · 2 · 3 · 3 · 3 · 3 · 1",
            },
            {
              do: "Shape verdict: bimodal — two crowds mixed into one metric.",
              math: "verdict: bimodal",
            },
            {
              do: "Pooled mean: (1,675 + 5,252) ÷ 30 = 230.9 ms — which is the valley's exact neighbourhood: not one of the 30 requests lands within 40 ms of it.",
              math: "x̄(mixed) = 6,927 ÷ 30 ≈ 230.9 ms",
            },
            {
              do: "Split by the label: warm-cache calls average 1,675 ÷ 15 ≈ 111.7 ms; cold starts 5,252 ÷ 15 ≈ 350.1 ms — each mean sits inside its own hill.",
              math: "x̄(warm) ≈ 111.7 ms · x̄(cold) ≈ 350.1 ms",
            },
          ],
          answer:
            "(a) Bins 80–120 through 440–480 hold 10, 5, 0, 0, 2, 3, 3, 3, 3, 1 — two hills, a dead valley, verdict: bimodal. (b) The pooled mean is 230.9 ms and describes zero of the 30 requests: the mean of a mixture belongs to the gap between the crowds. (c) 'Warm-cache checkouts return in about 112 ms (15 of 30 calls this window); cold starts take about 350 ms (the other 15).' Two sentences, both true, each about a crowd that actually exists — which is the entire argument for hunting the splitting label before any average is quoted.",
          check: {
            code: "warm = [88, 92, 95, 98, 100, 104, 106, 110, 112, 118, 122, 126, 130, 134, 140]\ncold = [262, 275, 288, 300, 312, 325, 338, 350, 362, 375, 388, 400, 412, 425, 440]\nbar = '#'\nfor lo in range(80, 480, 40):\n    c = sum(1 for t in warm + cold if lo <= t < lo + 40)\n    print(f'{lo}-{lo + 40} ms: {bar * c} {c}')\nfor name, xs in (('warm cache', warm), ('cold start', cold), ('mixed', warm + cold)):\n    print(f'{name}: n={len(xs)}, mean {sum(xs) / len(xs):.1f} ms')",
            output:
              "80-120 ms: ########## 10\n120-160 ms: ##### 5\n160-200 ms:  0\n200-240 ms:  0\n240-280 ms: ## 2\n280-320 ms: ### 3\n320-360 ms: ### 3\n360-400 ms: ### 3\n400-440 ms: ### 3\n440-480 ms: # 1\nwarm cache: n=15, mean 111.7 ms\ncold start: n=15, mean 350.1 ms\nmixed: n=30, mean 230.9 ms",
          },
        },
      },
    ],

    quiz: [
      {
        id: "sa-07-q1",
        prompt:
          "You hand a colleague two charts of measurements from the same system. Chart A's columns touch; chart B's have gaps between them. What is the honest reading?",
        options: [
          "A is a histogram — a continuous amount chopped into bins, so the bars share edges — while B is a bar chart comparing separate labels; the gap is information, not decoration",
          "Nothing — whether columns touch is a styling preference of whoever made the chart",
          "B is more precise, because the gaps stop the values from blending into each other",
          "A must be wrong: columns that touch mean the data points overlap and got double-counted",
        ],
        correctIndex: 0,
        explanation:
          "Touching bars say 'the horizontal axis is one continuous measurement, and my bins are adjacent slices of it'; gaps say 'my columns are separate categories, and I could reorder them'. Reordering a histogram destroys it; reordering a bar chart of labels is often an improvement.",
      },
      {
        id: "sa-07-q2",
        prompt:
          "An analyst inherits a dashboard histogram built with the tool's default — 40 bins for 41 values — and reports 'the metric has nine separate peaks.' The honest response is:",
        options: [
          "Try several bin widths first: at widths that fine, ordinary jitter cuts the crowd into teeth, and peaks that survive coarser widths — and have a reason to exist — are the real story",
          "Accept the count — the software chose the bins, so it counted nine peaks",
          "Reject it — histograms can never show more than one peak",
          "Report all nine peaks, but round each one to the nearest whole number first",
        ],
        correctIndex: 0,
        explanation:
          "With roughly one value per bin, every gap between neighbouring values shows up as an empty drawer — teeth, not structure. Defaults are heuristics, not truth: the honest practice is to sweep the width dial, keep the width where the shape is visible, and name that width in the caption.",
      },
      {
        id: "sa-07-q3",
        prompt:
          "A histogram of website session lengths shows one tall hill at 2–5 minutes and a long, thin tail of sessions stretching out past 40 minutes. The shape verdict in this course's vocabulary is:",
        options: [
          "Left-skewed, because the hill sits on the left side of the picture",
          "Right-skewed and unimodal — one hill, and the long tail runs to the right",
          "Bimodal, because the tail counts as a second feature",
          "Symmetric, because there is only one hill",
        ],
        correctIndex: 1,
        explanation:
          "Skew is named by the long tail, never by where the hill sits: the tail stretches right, so this is right-skewed — and one hill makes it unimodal. The verdict predicts what sa-03 taught: the mean will sit right of the median, dragged down the tail's length.",
      },
    ],

    misconceptions: [
      {
        myth: "A histogram is just a bar chart with the bars pushed together.",
        why: "Both drawings are columns on axes, and software menus mix them freely.",
        reality:
          "A bar chart compares separate labels — the gaps carry meaning and reordering is legal. A histogram draws one continuous amount chopped into bins — the bars touch because neighbouring bins share an edge, and reordering would destroy the axis. Averaging makes sense on a histogram's axis and nonsense on a bar chart's.",
      },
      {
        myth: "The tool's default bin count is the neutral, correct one.",
        why: "Defaults feel like the manufacturer's considered opinion, and the first picture that appears looks finished.",
        reality:
          "Defaults are heuristics — different tools ship different ones, and the same warehouse tells a different story at 10 bins and at 40. Bin width is an editorial choice: try several, keep the width where the shape is visible, and name it in the caption.",
      },
      {
        myth: "A bimodal histogram means something went wrong with the data.",
        why: "One neat hill looks healthy; two hills look like a glitch.",
        reality:
          "Two hills usually mean two healthy populations mixed into one table — bikes and vans, cache hits and misses, morning shift and night shift. The fix is a label to split by, not a cleanup, and the mixture's single mean describes neither crowd.",
      },
      {
        myth: "Taller bars mean more of the thing being measured.",
        why: "Height looks like quantity, and quantity looks like importance.",
        reality:
          "Height is a count of rows, and it depends on the drawer width and the dataset's size: a 10-minute drawer collects about twice a 5-minute drawer's count from identical data, and a 250-delivery depot towers over a 40-delivery one at any width. Compare shapes via shares or densities; compare raw heights only when widths and sizes match.",
      },
    ],

    takeaways: [
      "A histogram is a frequency table drawn: equal-width bins, one touching bar per bin, height = count or density — and the counts must sum to n.",
      "Bin width is an editorial dial: wide bins blob the story away, narrow bins cut the crowd into teeth — try several and name the width you publish.",
      "Counts become comparable only after normalization: shares for different-sized datasets, densities for different-width bins.",
      "The shape verdict is two words — tail direction and hill count — and a long right tail predicts a mean sitting right of the median.",
      "Two hills usually means two crowds mixed; find the label that splits them, because every single-number summary of a mixture describes nobody.",
    ],
  },

  // =========================================================================
  // sa-08 — RATES, RISK, AND CONTINGENCY TABLES
  // =========================================================================
  {
    slug: "sa-08",
    title: "Rates, Risk, and Contingency Tables",
    minutes: 30,
    summary:
      "Counts need denominators, and grids need chosen ones: the 2×2 contingency table answers a different question under each of its three denominators — whole table, row, column. Rates put different-sized groups on one scale, risks add a clock, and an uneven mix can quietly flip a pooled verdict (Part D's door).",
    objectives: [
      "Attach a denominator to every count you quote — per 1,000 orders, per 100,000 residents — and repair count-versus-count comparisons on sight",
      "Read a 2×2 contingency table three ways (marginal, row, column) and match each percentage to the question it actually answers",
      "Distinguish rate from risk in one sentence each, naming the time window a risk statement requires",
      "Explain why a pooled rate can describe neither slice of its own table — and how a label that cuts the table unevenly can reverse the verdict",
      "Report relative-risk claims with their baseline attached: 'twice as likely' is half a story without it",
    ],
    prerequisites: ["sa-07"],

    analogy: {
      scene:
        "Two cafés share a courtyard, and both keep a complaint jar beside the sugar station: any customer with a grievance writes it on a paper slip and drops it in. On Sunday night the owners compare jars over a cappuccino. The big café's jar holds 84 slips from the week; the small café's holds 7. On Monday the courtyard newsletter runs the headline: 'BIG CAFÉ RACKS UP TWELVE TIMES THE COMPLAINTS.' The big café's owner chokes on her cappuccino — then walks to the till, prints the week's receipts, and counts: 4,200 customers served, against the small café's 350. Twelve times the customers, twelve times the slips, the identical experience jar for jar. She photocopies the receipt tally, pins it to the noticeboard beside the headline, and lets the two numbers sit there together where everyone can read them.",
      bridge:
        "A count starts telling the truth the moment its denominator sits beside it. This lesson builds that habit — the 'per something' that lets a 4,200-customer café and a 350-customer café share one league table — and then goes a step further: when two yes/no questions are asked of the same people, the grid that holds the answers serves three different questions, depending entirely on which total you divide by.",
    },

    intuition: [
      "Every count in the wild arrives naked, and the first honest act is to dress it with its denominator. The big café's 84 slips and the small café's 7 are both true and both meaningless until each is divided by the customers it came from — 4,200 and 350 — at which point both become exactly 20 slips per 1,000, and the newsletter's scandal dissolves into arithmetic. City dashboards do this so routinely it has a house style: crimes, cases, and road deaths are reported per 100,000 residents, precisely so a megacity and a market town can sit in one table without the megacity swallowing it. The habit to build is reflexive — no count leaves your mouth without its 'per something' riding along.",
      "When two yes/no questions are asked of the same people — did they see the ad, did they click? — the answers live in a grid: one question down the side, one across the top, each cell counting the people who answered both ways. The grid looks like bookkeeping, but it is a question-answering machine with three settings. Divide a cell by everyone and you get the whole-table story ('6.1% of all visitors clicked this week'). Divide by a row's total and you get that row's story ('5.6% of ad-viewers clicked' — the question 'did the ad work?'). Divide by a column's total and you get the column's story ('43% of clickers had seen the ad' — a who-are-these-people question). Same four counts, three denominators, three different truths — and choosing the denominator IS choosing the question.",
      "Risk is the same machine pointed at something bad, plus a clock. 'This surgery carries a 2% infection risk' is a half-sentence twice over: 2% of whom — every patient operated on, or only the high-risk ones? — and over what window — the first week, the first year, forever? A rate like '8.2 mispicks per 1,000 orders' needs its denominator but no clock, because orders are the events themselves; a risk is about a future that has not happened yet, so its window ('within 30 days of discharge') is what makes it checkable at all. When you hear a bare 'there is a 30% chance', ask the denominator question and the clock question — a speaker who cannot answer both was not finished talking.",
      "One more property of grids, and it is the one that flips verdicts. A pooled rate is an average of its slices weighted by their sizes, so when the slices come in different proportions in different rows, the pooled number can describe a world that exists nowhere. In this lesson's ad experiment the ad arm loses overall and wins on both platforms — not because anyone lied, but because the ad was shown mostly on the low-clicking platform. The full name for that reversal, and its defences, arrive in Part D; the defence you can mount today is a habit: before quoting any whole-table rate, ask whether some label — platform, city, shift, school — cuts the table into slices that disagree, and if one does, report the slices. The denominator you divide by is a decision, and unexamined decisions are how pooled numbers lie.",
    ],

    terminology: [
      {
        term: "Rate",
        plain: "A count with its denominator attached — 96 clicks out of 4,000 viewers, 20 slips per 1,000 customers, 300 thefts per 100,000 residents. The 'per something' is not decoration; it is the comparison.",
        formal: "A count divided by the size of the group (or the period) it came from, often rescaled to a convenient base (per 1,000, per 100,000); the unit that makes groups of different sizes comparable.",
      },
      {
        term: "Denominator",
        plain: "The bottom of the fraction: who was counted out of whom. Changing the denominator changes the question, even when the count never moves.",
        formal: "The total at the bottom of a rate; the reference set from which a counted subset is taken. Marginal, row and column rates over the same cell differ only in their denominator.",
      },
      {
        term: "Contingency table",
        plain: "A grid for two label questions at once: one question down the side, one across the top, each cell counting the cases that answered both ways.",
        formal: "A cross-tabulation of counts for two categorical variables; cells hold joint counts, and the row and column totals (the marginals) sit at the table's edges.",
      },
      {
        term: "Marginal vs conditional percentages",
        symbol: "whole-table % · row % · column %",
        plain: "Three ways to slice one grid: out of everyone (marginal), out of one row, or out of one column. Each answers a different question, and only one of them answers yours.",
        formal: "Marginal percentages divide a cell by the grand total; conditional percentages divide by a row or column total, describing one slice of the table — the denominator names the slice.",
      },
      {
        term: "Risk",
        plain: "A rate pointed at something bad, with a clock attached: '2% of patients are readmitted within 30 days.' Lose the clock — or the 'of which patients' — and the sentence stops being checkable.",
        formal: "The probability that an adverse event occurs within a stated period for a stated group; a risk statement is incomplete without both its denominator and its time window.",
      },
      {
        term: "Relative risk",
        symbol: "RR",
        plain: "One group's rate divided by another's — the 'twice as likely' number. Honest only when the baseline rate rides along with it.",
        formal: "RR = rate in group 1 ÷ rate in group 0. The ratio is silent about the base rate, while the absolute difference shrinks with it — report RR together with the baseline, or with both absolute rates.",
      },
    ],

    visuals: [
      {
        kind: "figure",
        spec: {
          svg: barModel([
            { value: 84, label: "Big café — slips", caption: "84", color: "#dc2626" },
            { value: 7, label: "Small café — slips", caption: "7", color: "#dc2626" },
            { value: 20, label: "Big café — per 1,000", caption: "20", color: "#059669" },
            { value: 20, label: "Small café — per 1,000", caption: "20", color: "#059669" },
          ]),
          caption:
            "Counts on top, rates below — the same week, repaired. The count bars say the big café is twelve times worse; the per-1,000 bars say the two cafés are identical, at 20 complaint slips per 1,000 customers each. The red pair measures footfall; only the green pair measures the coffee.",
          alt:
            "A bar chart with four bars: complaint slips 84 for the big cafe and 7 for the small cafe in red, then complaints per 1,000 customers 20 and 20 in green — identical once the denominator is attached.",
        },
      },
      {
        kind: "figure",
        spec: {
          svg: venn(
            [
              { label: "Saw the ad (4,000)", x: 225, y: 160, r: 118, color: "#7c3aed" },
              { label: "Clicked (516)", x: 335, y: 160, r: 88, color: "#059669" },
            ],
            "Lens = 224 clicked after seeing the ad",
          ),
          caption:
            "The week's 8,400 visitors as two overlapping circles — the two binary questions of this lesson's table. Every rate is one region divided by another: the ad arm's click rate is the lens over the whole violet circle (224 ÷ 4,000 = 5.6%), the control arm's is the green-minus-lens part (292 of 4,400 = 6.6%), and the marginal 6.1% divides by all 8,400 — a denominator that belongs to no single group.",
          alt:
            "Two overlapping circles: saw the ad with 4,000 visitors in violet, clicked with 516 in green, overlapping in the 224 who clicked after seeing the ad.",
        },
      },
      {
        kind: "graph",
        spec: {
          xMin: 0.01,
          xMax: 0.25,
          yMin: 0.8,
          yMax: 4,
          curves: [
            { expr: "(x + lift) / x", label: "relative risk of a fixed lift", color: "#7c3aed" },
            { expr: "1", label: "1.0 — no difference", dashed: true },
          ],
          params: [
            { name: "lift", label: "lift (percentage points)", min: 0.005, max: 0.05, step: 0.005, initial: 0.01 },
          ],
          vLines: [
            { x: 0.03, label: "desktop control: 3%", dashed: true },
            { x: 0.15, label: "15% baseline", dashed: true },
          ],
          caption:
            "Why 'twice as likely' is never the whole story. The x-axis is the control group's rate (the baseline); the y-axis is the relative risk that the SAME absolute lift produces. At the initial 1-point lift, a 3% baseline wears it as ×1.33 while a 15% baseline wears the identical lift as ×1.07 — the smaller the baseline, the bigger the ratio, which is how a 2-in-10,000 event can honestly be reported as 'twice as likely'. Slide the lift and watch both markers move; quote both rates, or the baseline, with every ratio you report.",
        },
      },
    ],

    derivation: {
      title: "One 2×2 table, three denominators — and a door quietly opening",
      intro:
        "The week's ad experiment as a grid: one yes/no question down the side (did the visitor see the ad?), one across the top (did they click?). Four counts, 8,400 visitors — and the lesson's whole drama lives in which total divides which count.",
      steps: [
        {
          do: "Lay out the grid: rows are the ad question, columns are the click question.",
          math: "ad shown: 224 clicked of 4,000 · no ad: 292 clicked of 4,400",
          why: "Each cell counts visitors answering both questions that way; the row totals (4,000 and 4,400) are the arms' sizes — sa-01's label column deciding who is even in each row.",
        },
        {
          do: "The marginal rate — clicks over everyone: (224 + 292) ÷ 8,400 = 6.1%.",
          math: "marginal: 516 ÷ 8,400 = 6.1%",
          why: "The grand total is one of the three legal denominators; it answers 'what happened on this site this week?' and nothing else.",
        },
        {
          do: "The row conditionals — clicks within each arm: 224 ÷ 4,000 = 5.6% for the ad arm, 292 ÷ 4,400 = 6.6% for control.",
          math: "conditional: ad 5.6% · control 6.6%",
          why: "'Did the ad work?' is a question about rows, so the denominator is a row total. The pooled 6.1% describes neither arm — it is a blend of two different mixtures.",
        },
        {
          do: "Slice both arms by platform — the label nobody mentioned in the meeting: within mobile the ad arm clicks 96 ÷ 800 = 12.0% against control's 280 ÷ 4,000 = 7.0%; within desktop, 128 ÷ 3,200 = 4.0% against 12 ÷ 400 = 3.0%.",
          math: "mobile: 12.0% vs 7.0% · desktop: 4.0% vs 3.0%",
          why: "Inside both platforms the ad arm clicks MORE — the opposite of the pooled verdict, and the first sign the grid is hiding something.",
        },
        {
          do: "Reconcile the two stories: the ad arm is 80% desktop traffic (3,200 of its 4,000), and desktop clicks less overall — so the pooled ad rate is an average dragged toward the desktop world.",
          math: "pooled ad = (96 + 128) ÷ (800 + 3,200) = 5.6% — dragged by the 80/20 mix",
          why: "A pooled rate weights its slices by their sizes; change the sizes and you change the answer, without touching a single visitor's behaviour.",
        },
        {
          do: "Name the reversal: pooled, the ad arm loses (5.6% vs 6.6%); within both platforms it wins (12.0% vs 7.0%, 4.0% vs 3.0%). A pooled comparison that flips when an uneven mix is accounted for is Simpson's paradox — Part D treats it in full; today's defence is to slice before concluding.",
          math: "pooled says ad loses · both slices say ad wins → Simpson's door (Part D)",
          why: "The platform label was never in the 2×2 — it was hiding in a third column of the raw rows, which is exactly where sa-01 said the labels live.",
        },
      ],
      result:
        "One grid, three honest rates — 6.1% of everyone, 5.6% of the ad arm, 6.6% of control — each answering a different question. And the platform label shows that a pooled comparison can reverse when the arms mix their traffic differently: the number you quote depends on the denominator you chose, and if you were not looking, the mix chose it for you.",
    },

    examples: [
      {
        title: "Example 1 — The theft league table, repaired",
        problem:
          "A regional report lists stolen-bike counts for two towns: Riverton 46 thefts, Millbrook 12 — and a councillor circles Riverton as the crime hotspot. Riverton has 23,000 residents; Millbrook has 4,000. Compute each town's theft rate per 100,000 residents, say which town is actually worse, and write the honest one-sentence headline.",
        steps: [
          {
            do: "Raw counts: 46 vs 12 — Riverton looks nearly four times worse.",
            math: "46 vs 12 → Riverton ≈ 3.8× the thefts",
          },
          {
            do: "Attach the denominators: Riverton 46 ÷ 23,000 = 0.20%; Millbrook 12 ÷ 4,000 = 0.30%.",
            math: "0.20% vs 0.30% per resident",
          },
          {
            do: "Scale to the per-100,000 habit: multiply by 100,000 — 200 vs 300.",
            math: "200 vs 300 thefts per 100,000 residents",
          },
          {
            do: "The verdict flips: a Millbrook resident faces 1.5 times the theft rate of a Riverton resident.",
            math: "300 ÷ 200 = 1.5× per resident",
          },
        ],
        answer:
          "Per 100,000 residents: Riverton 200, Millbrook 300. The honest headline: 'Millbrook, with a twelfth of the thefts in count, has the higher theft rate — 300 vs 200 per 100,000 residents.' The count league table was measuring where the people are; the rates measure where the risk is. (One honesty footnote: Millbrook's rate rests on only 12 thefts — Part C's wobble pricing will say how loudly a rate built on a small count should be quoted.)",
        check: {
          code: "towns = [('Riverton', 46, 23_000), ('Millbrook', 12, 4_000)]\nfor name, thefts, residents in towns:\n    rate = thefts / residents\n    print(f'{name}: {thefts} thefts / {residents:,} residents = {rate:.2%}')\n    print(f'  per 100,000 residents: {thefts / residents * 100_000:.0f}')\nprint('counts make Riverton look 3.8x worse; per 100k residents Millbrook is worse')",
          output:
            "Riverton: 46 thefts / 23,000 residents = 0.20%\n  per 100,000 residents: 200\nMillbrook: 12 thefts / 4,000 residents = 0.30%\n  per 100,000 residents: 300\ncounts make Riverton look 3.8x worse; per 100k residents Millbrook is worse",
          note:
            "The per-100,000 rescaling changes no facts — it divides both rates by the same 100,000 — it just moves the decimal to where a reader can feel it.",
        },
      },
      {
        title: "Example 2 — One support table, three questions",
        problem:
          "A support desk ran its chatbot on 900 of one month's 1,300 chats (the other 400 went to humans). The chatbot arm resolved 612 of its chats; the human arm resolved 320 of its 400. Compute (a) the marginal resolution rate, (b) the row-conditional rate for each arm, and (c) the column-conditional share of all resolutions that came through the chatbot — then match each number to the question it answers, and explain why the chatbot's 65.7% share of resolutions is not a quality number.",
        steps: [
          {
            do: "Marginal: all resolutions over all chats.",
            math: "932 ÷ 1,300 = 71.7% of chats resolved",
          },
          {
            do: "Row conditionals: chatbot arm 612 ÷ 900 = 68.0%; human arm 320 ÷ 400 = 80.0%.",
            math: "chatbot 68.0% · human 80.0%",
          },
          {
            do: "Column conditional: the chatbot arm's share of all resolutions.",
            math: "612 ÷ 932 = 65.7% of resolutions",
          },
          {
            do: "Context for that 65.7%: the chatbot arm carried 900 ÷ 1,300 = 69.2% of the volume — it produces resolutions slightly BELOW its share of traffic, while resolving each chat less often than the humans do.",
            math: "volume share 69.2% vs resolution share 65.7%",
          },
        ],
        answer:
          "Marginal: 71.7% of chats resolved. Rows: the human arm resolves better, 80.0% vs 68.0%. Column: 65.7% of resolutions came through the chatbot — which sounds impressive until you see it carried 69.2% of the chats; it earns slightly fewer resolutions than its share of traffic. Three questions — 'how are we doing overall?', 'who resolves better?', 'where do resolutions come from?' — and each number belongs to exactly one of them. Quoting 65.7% as a quality score is the classic dashboard mix-up: a column share is a volume statement, not a success rate.",
        check: {
          code: "arms = {'chatbot on': (612, 900), 'chatbot off': (320, 400)}\nresolved = sum(r for r, _ in arms.values())\nchats = sum(n for _, n in arms.values())\nbot_r, bot_n = arms['chatbot on']\nprint(f'marginal: {resolved}/{chats} = {resolved / chats:.1%} of all chats resolved')\nfor arm, (r, n) in arms.items():\n    print(f'row: {arm}: {r}/{n} = {r / n:.1%} resolved')\nprint(f'column: {bot_r}/{resolved} = {bot_r / resolved:.1%} of resolutions came via the chatbot')\nprint(f'volume: {bot_n}/{chats} = {bot_n / chats:.1%} of chats were chatbot chats')",
          output:
            "marginal: 932/1300 = 71.7% of all chats resolved\nrow: chatbot on: 612/900 = 68.0% resolved\nrow: chatbot off: 320/400 = 80.0% resolved\ncolumn: 612/932 = 65.7% of resolutions came via the chatbot\nvolume: 900/1300 = 69.2% of chats were chatbot chats",
          note:
            "Four print lines, four different questions — and only the two row lines answer the question a buyer of the chatbot would ask.",
        },
      },
    ],

    programming: {
      intro:
        "The ad experiment as a real program: two arms, two platforms, every rate printed with its denominator on the same line — the marginal, the pooled arm rates, the within-platform rates, and the mix line that explains why they disagree. Read it top to bottom as a meeting readout: the number, the fraction it came from, and the label that reverses it.",
      code: "ad = {'mobile': (96, 800), 'desktop': (128, 3200)}\ncontrol = {'mobile': (280, 4000), 'desktop': (12, 400)}\nad_clicks, ad_n = sum(c for c, _ in ad.values()), sum(n for _, n in ad.values())\nco_clicks, co_n = sum(c for c, _ in control.values()), sum(n for _, n in control.values())\nprint(f'marginal (everyone): {ad_clicks + co_clicks}/{ad_n + co_n} = {(ad_clicks + co_clicks) / (ad_n + co_n):.1%}')\nprint(f'pooled ad arm: {ad_clicks}/{ad_n} = {ad_clicks / ad_n:.1%}   pooled control: {co_clicks}/{co_n} = {co_clicks / co_n:.1%}')\nfor platform in ('mobile', 'desktop'):\n    a_c, a_n = ad[platform]\n    c_c, c_n = control[platform]\n    print(f'{platform:8s}: ad {a_c}/{a_n} = {a_c / a_n:.1%}   control {c_c}/{c_n} = {c_c / c_n:.1%}')\nprint('ad arm mix:', {p: f'{n / ad_n:.0%}' for p, (_, n) in ad.items()})",
      output:
        "marginal (everyone): 516/8400 = 6.1%\npooled ad arm: 224/4000 = 5.6%   pooled control: 292/4400 = 6.6%\nmobile  : ad 96/800 = 12.0%   control 280/4000 = 7.0%\ndesktop : ad 128/3200 = 4.0%   control 12/400 = 3.0%\nad arm mix: {'mobile': '20%', 'desktop': '80%'}",
      explanation: [
        "The marginal 6.1% appears nowhere else in the readout because it describes the mixture — every visitor pooled — and it is the honest answer only to the whole-site question.",
        "Pooled, the ad arm loses (5.6% vs 6.6%); inside both platforms it wins (12.0% vs 7.0% and 4.0% vs 3.0%). The mix line is the villain made visible: 80% of the ad arm's traffic sat on the low-clicking platform.",
        "The mix line is a one-line dict comprehension over the arm's own counts — sa-01's platform label doing, in a single expression, the slicing that un-reverses the story. Part D gives the reversal its full name and its formal defences.",
      ],
    },

    practiceConnection: {
      title: "Where rates run the readout",
      body: [
        "The ad industry's basic unit is this lesson's fraction: click-through rate is clicks ÷ impressions, computed per campaign, per placement, per device — always with the denominator in the same breath. A/B test dashboards are contingency tables wearing clothes: each arm's visitors down the side, converted-or-not across the top, and the headline number is a row conditional. Conversion funnels add the discipline vertically: each step's rate must use that step's entrants as the denominator, and the classic funnel bug is quietly dividing by the wrong step's count — comparing a count to the wrong circle.",
        "Public reporting standardised the per-100,000 habit long ago: crime statistics, disease incidence, and road deaths are published per 100,000 residents (epidemiology often adds the clock — 'per 100,000 person-years' — turning the rate into a risk). Medical headlines are where this lesson's two repairs matter most: the widely reported 'processed meat raises colorectal cancer risk by 18%' was a relative risk, and its baseline was a lifetime risk of roughly 5–6% — the same finding honestly phrased as 'about one more case per hundred lifetimes'. Both numbers are true; only one is a story a reader can act on, and the honest report carries both.",
      ],
      usedBy: [
        "click-through-rate (CTR) reporting",
        "A/B test conversion readouts",
        "conversion-funnel step rates",
        "public-health dashboards per 100,000",
        "medical risk headlines (absolute beside relative)",
      ],
    },

    exercises: [
      {
        id: "sa-08-e1",
        tier: "beginner",
        title: "The mispick league table",
        prompt:
          "Two warehouses in one network count 'mispicks' (an item picked from the wrong shelf slot) over a month. Northgate: 96 mispicks out of 12,000 orders picked. Dockside: 41 mispicks out of 5,000 orders picked. The regional manager's slide shows only the counts and circles Northgate as the problem site. Compute each warehouse's mispick rate per 1,000 orders, say which site is actually worse, and write the one-sentence correction you owe the meeting.",
        hint: "Attach each count to its own order volume: divide, then scale to 'per 1,000 orders' so the two numbers sit on one readable scale.",
        solution: {
          approach:
            "Counts over different volumes are size measurements, not behaviour measurements — divide each by its own orders and rescale both to a shared per-1,000 habit before ranking anyone.",
          steps: [
            {
              do: "Northgate: 96 ÷ 12,000 = 0.008.",
              math: "96/12,000 = 8.0 mispicks per 1,000 orders",
            },
            {
              do: "Dockside: 41 ÷ 5,000 = 0.0082.",
              math: "41/5,000 = 8.2 per 1,000",
            },
            {
              do: "Rank the rates, not the counts.",
              math: "8.0 < 8.2 → Dockside (marginally) worse",
            },
          ],
          answer:
            "Northgate picks 8.0 mispicks per 1,000 orders; Dockside 8.2. The correction: 'Northgate's 96 is mostly its 12,000-order volume — per 1,000 orders the two sites are within a whisker, Dockside marginally worse; neither is a crisis, and both deserve the same next look.' The count league table measured order volume, not accuracy.",
          check: {
            code: "warehouses = [('Northgate', 96, 12_000), ('Dockside', 41, 5_000)]\nfor name, mispicks, orders in warehouses:\n    per_1000 = mispicks / orders * 1_000\n    print(f'{name}: {mispicks} mispicks in {orders:,} orders = {per_1000:.1f} per 1,000')\nprint('counts point at Northgate; rates say Dockside is (slightly) the one to watch')",
            output:
              "Northgate: 96 mispicks in 12,000 orders = 8.0 per 1,000\nDockside: 41 mispicks in 5,000 orders = 8.2 per 1,000\ncounts point at Northgate; rates say Dockside is (slightly) the one to watch",
          },
        },
      },
      {
        id: "sa-08-e2",
        tier: "intermediate",
        title: "One checkout table, three denominators",
        prompt:
          "A shop's checkout table for one week: 4,800 mobile visitors made 192 purchases; 3,200 desktop visitors made 224 purchases. Compute (a) the marginal purchase rate over all visitors, (b) the row-conditional purchase rate for each device, and (c) the column-conditional share of all purchases that came from mobile. Then match each of the three numbers to the question it actually answers, and explain in one sentence why mobile's share of purchases (46.2%) falls so far below its share of visitors (60%).",
        hint: "Three questions, three denominators: everyone (8,000), each row's visitors, and the purchases column. The 46.2% figure answers 'where do purchases come from?', not 'how likely is a visitor to buy?'.",
        solution: {
          approach:
            "Run the same four counts against three different denominators and read each result as the answer to a different question — the whole skill of a contingency table is picking the denominator that matches the question asked.",
          steps: [
            {
              do: "Marginal: all purchases over all visitors.",
              math: "416 ÷ 8,000 = 5.2%",
            },
            {
              do: "Row conditionals: mobile 192 ÷ 4,800 = 4.0%; desktop 224 ÷ 3,200 = 7.0% — a desktop visitor is the likelier buyer.",
              math: "mobile 4.0% · desktop 7.0%",
            },
            {
              do: "Column conditional: mobile's share of all purchases.",
              math: "192 ÷ 416 = 46.2% of purchases",
            },
            {
              do: "Explain the gap: mobile supplies 60.0% of the visitors but converts at 4.0% against desktop's 7.0%, so its purchase share falls below its visitor share — the conversion gap, visible only because two different denominators were both computed.",
              math: "60.0% of visitors · 46.2% of purchases",
            },
          ],
          answer:
            "Marginal: 5.2% of visitors purchased. Rows: mobile 4.0% vs desktop 7.0%. Column: mobile supplies 46.2% of purchases against 60.0% of visitors. Overall health is the 5.2%; who converts more readily is the row pair (desktop); where purchases originate is the 46.2% — dragged below the visitor share by mobile's weaker conversion. Three honest numbers, three different questions; quoting any of them for a question it does not answer is how dashboards mislead.",
          check: {
            code: "devices = {'mobile': (192, 4800), 'desktop': (224, 3200)}\npurchases = sum(p for p, _ in devices.values())\nvisitors = sum(n for _, n in devices.values())\nmob_p, mob_n = devices['mobile']\nprint(f'marginal: {purchases}/{visitors} = {purchases / visitors:.1%} of visitors purchased')\nfor device, (p, n) in devices.items():\n    print(f'row: {device}: {p}/{n} = {p / n:.1%} purchased')\nprint(f'column: mobile purchases {mob_p}/{purchases} = {mob_p / purchases:.1%} of all purchases')\nprint(f'volume: mobile visitors {mob_n}/{visitors} = {mob_n / visitors:.1%} of all visitors')",
            output:
              "marginal: 416/8000 = 5.2% of visitors purchased\nrow: mobile: 192/4800 = 4.0% purchased\nrow: desktop: 224/3200 = 7.0% purchased\ncolumn: mobile purchases 192/416 = 46.2% of all purchases\nvolume: mobile visitors 4800/8000 = 60.0% of all visitors",
          },
        },
      },
      {
        id: "sa-08-e3",
        tier: "advanced",
        title: "The app pilot that looked like a failure",
        prompt:
          "A school district pilots a maths app and measures 'improved on the spring test'. Riverside Primary: 400 app users, 240 improved; 600 non-users, 330 improved. Foundry Street Primary: 1,500 app users, 450 improved; 500 non-users, 125 improved. (a) Compute the improvement rates for app users and non-users within EACH school. (b) Compute the pooled rates across the whole district. (c) Explain the reversal in one sentence that names the mix, state which comparison the district should report for 'does the app help, and for whom?', and add the one caveat about who chooses to use the app that any honest readout owes the room.",
        hint: "Within each school the app group improves more. Pooled, the app group is dominated by Foundry Street students, whose whole school improves less — the mix flips the sign. And remember: nobody was randomly assigned.",
        starter:
          "schools = {\n    'Riverside':   {'app': (240, 400), 'no app': (330, 600)},\n    'Foundry St.': {'app': (450, 1500), 'no app': (125, 500)},\n}\n# TODO: pooled rates across the district (all app users vs all non-users)\n# TODO: within-school rates (four numbers)\n# TODO: the mix: what share of all app users sits at Foundry St.?\n",
        solution: {
          approach:
            "Compute the four within-school rates first, then the two pooled rates, and let the disagreement point at the label doing the damage — which school a student attends. The pooled comparison averages two different school worlds in the wrong proportions; the within-school slices are the ones that answer the question asked.",
          steps: [
            {
              do: "Riverside: app 240 ÷ 400 = 60%, non-users 330 ÷ 600 = 55% — app ahead by 5 points.",
              math: "Riverside: 60% vs 55%",
            },
            {
              do: "Foundry Street: app 450 ÷ 1,500 = 30%, non-users 125 ÷ 500 = 25% — app ahead by 5 points again.",
              math: "Foundry Street: 30% vs 25%",
            },
            {
              do: "Pooled across the district: app (240 + 450) ÷ 1,900 = 36.3%; non-users (330 + 125) ÷ 1,100 = 41.4% — the app now looks five points WORSE.",
              math: "pooled: 36.3% vs 41.4% — the sign flipped",
            },
            {
              do: "The mix: 1,500 of the 1,900 app users (79%) sit in the low-baseline school, so the pooled app rate is dragged toward Foundry Street's world.",
              math: "79% of app users are Foundry Street students",
            },
          ],
          answer:
            "(a) Riverside: 60% vs 55%; Foundry Street: 30% vs 25% — the app group does better inside both schools. (b) Pooled: app 36.3% vs non-users 41.4% — a reversal. (c) The pooled comparison stacks the app group with 79% Foundry Street students, whose whole school improves less, so the district-wide average inherits the school, not the app; report the within-school comparisons — 'ahead by about 5 points in both schools' — with the caveat that students and schools chose the app rather than being assigned it, so the slices are not experiment-made comparisons. Part D's methods price exactly that doubt.",
          check: {
            code: "schools = {\n    'Riverside':   {'app': (240, 400), 'no app': (330, 600)},\n    'Foundry St.': {'app': (450, 1500), 'no app': (125, 500)},\n}\napp_i = sum(v['app'][0] for v in schools.values())\napp_n = sum(v['app'][1] for v in schools.values())\nno_i = sum(v['no app'][0] for v in schools.values())\nno_n = sum(v['no app'][1] for v in schools.values())\nprint(f'pooled: app {app_i}/{app_n} = {app_i / app_n:.1%}   no app {no_i}/{no_n} = {no_i / no_n:.1%}')\nfor name, arm in schools.items():\n    a, an = arm['app']\n    b, bn = arm['no app']\n    print(f'{name}: app {a}/{an} = {a / an:.0%}   no app {b}/{bn} = {b / bn:.0%}')\nprint(f'app users at Foundry St.: {1500}/{app_n} = {1500 / app_n:.0%} of all app users')",
            output:
              "pooled: app 690/1900 = 36.3%   no app 455/1100 = 41.4%\nRiverside: app 240/400 = 60%   no app 330/600 = 55%\nFoundry St.: app 450/1500 = 30%   no app 125/500 = 25%\napp users at Foundry St.: 1500/1900 = 79% of all app users",
          },
        },
      },
    ],

    quiz: [
      {
        id: "sa-08-q1",
        prompt:
          "Branch A logged 300 complaint calls this month; Branch B logged 75. A serves 25,000 customers; B serves 4,000. Which comparison is honest?",
        options: [
          "B is the worse offender: 12.0 calls per 1,000 customers at A versus 18.75 at B — the count gap mostly measures A's size",
          "A is four times worse, because 300 is four times 75",
          "No comparison is possible when the customer bases differ in size",
          "Compare only the totals: A had more calls, so A is worse, full stop",
        ],
        correctIndex: 0,
        explanation:
          "Attach each count to its own base: 300/25,000 = 12.0 per 1,000 while 75/4,000 = 18.75 per 1,000 — per customer, the small branch collects more complaints. The raw count gap mostly measured how many customers each branch serves.",
      },
      {
        id: "sa-08-q2",
        prompt:
          "A whole-table click rate is 6.1%; the ad arm's rate is 5.6%; the control arm's is 6.6%. A stakeholder asks: 'What's the chance a visitor who saw the ad clicked?' The honest answer is:",
        options: [
          "5.6% — the denominator must be the 4,000 visitors who saw the ad, not all 8,400",
          "6.1% — the whole table's rate applies to everyone in the table",
          "6.6% — the control arm's rate is the fairest benchmark to quote",
          "The average of the three, which lands at 6.1%, so quote 6.1%",
        ],
        correctIndex: 0,
        explanation:
          "The question names a slice ('a visitor who saw the ad'), so the denominator is that slice's total. The marginal 6.1% blends both arms — it describes the mixture, and the mixture is not a visitor anyone can meet.",
      },
      {
        id: "sa-08-q3",
        prompt:
          "A medicine's patient leaflet says 'risk of rash: 3%'. What is missing before that sentence can inform a decision?",
        options: [
          "Nothing — 3% is a complete and decision-ready statement",
          "Only the sample size that was used to measure the 3%",
          "The time window the 3% refers to (first week of treatment? the whole course?) and who was counted — a risk needs its clock and its denominator",
          "The name of the rash — nothing statistical is missing",
        ],
        correctIndex: 2,
        explanation:
          "A risk is a rate with a clock: '3% of patients within the first week' and '3% of patients over five years' are wildly different promises. Without the window and the denominator, the sentence cannot be checked against any experience — which is what makes risk statements honest.",
      },
    ],

    misconceptions: [
      {
        myth: "Bigger counts mean the bigger problem.",
        why: "Headlines are written in counts, and counts are what dashboards show first.",
        reality:
          "Without its denominator, a count measures the size of the group it came from. The big café's 84 slips and the small café's 7 are the same complaint rate — the count league table was a population table in disguise.",
      },
      {
        myth: "The overall percentage describes everyone in the table.",
        why: "One number computed from all the rows feels like it belongs to all the rows.",
        reality:
          "The marginal is a weighted blend of the table's slices — it can equal none of them and even reverse their order. Slice before you quote: the ad arm's 5.6% and the control's 6.6% describe actual visitors; the 6.1% describes the mixture.",
      },
      {
        myth: "'Twice as likely' is the complete story.",
        why: "A ratio sounds punchy, portable, and self-sufficient.",
        reality:
          "A relative risk hides its baseline: doubling 2-in-10,000 leaves roughly 4-in-10,000 — a headline, not an epidemic. Honest reporting carries both rates, or the ratio with its baseline attached.",
      },
      {
        myth: "A percentage is a finished sentence.",
        why: "'63%' lands like a fact — complete, precise, quotable.",
        reality:
          "A percentage is a count over a denominator, and the honest sentence names both — plus, for risks, the time window. '3% risk' without 'of whom, over what period' cannot be checked against anything.",
      },
    ],

    takeaways: [
      "A count without a denominator is a size measurement: 84 slips vs 7 slips was a footfall comparison until per-1,000 made it 20 vs 20.",
      "One 2×2 grid, three legal denominators — grand total, row total, column total — and each answers a different question; pick the denominator that matches the question asked.",
      "Risk is a rate with a clock: '2% readmitted' is unfinished until it says 'within 30 days, of which patients'.",
      "A pooled rate is a weighted blend of its slices — it can match neither slice and even reverse them; slice by the hidden label before concluding (Simpson's door, opened fully in Part D).",
      "Every 'times as likely' owes its listener the baseline: doubling 2-in-10,000 is still nearly nothing, and only both rates say so.",
    ],
  },
];
