/**
 * PART A — FRAGMENT 4 (the finisher): lesson sa-10 + the part assessment + workshop.
 *
 * sa-10 caps Part A: the whole toolkit assembled into one workflow — pin the
 * rows, sort, five numbers, mean/sd, fences, shape verdict, then the single
 * comparison sentence a decision meeting can trust. The registry's
 * "A/B test readout" case runs end to end; the two classic chart lies
 * (truncated axis, cherry-picked window) get their one honest pass; the
 * eight questions close the part as a habit.
 *
 * The assessment covers sa-01, sa-02, sa-03, sa-04, sa-05 and sa-09; the
 * workshop builds the "One-Page Data Portrait" for two courier companies
 * (the brief's spec) — and hands its verdict sentence to the contract
 * meeting. Part B opens from this page: sb-01 lists sa-10 as its
 * prerequisite, so the readout is the door into probability.
 *
 * Every Python output below is the REAL stdout of the snippet, produced by
 * running it on CPython, byte for byte (per the chunk-protocol amendment to
 * the master brief's COMPUTE/--fix workflow).
 */
import type { StatAssessment, StatLesson, StatWorkshop } from "@/lib/statscourse/types";
import { flowDiagram } from "@/lib/mathcourse/svgfig";

export const fragA4: StatLesson[] = [
  // =========================================================================
  // sa-10 — THE HONEST READOUT
  // =========================================================================
  {
    slug: "sa-10",
    title: "The Honest Readout",
    minutes: 35,
    summary:
      "Part A assembled into one page: the workflow that turns any table into a readout a decision meeting can trust — five numbers, mean and sd, fences, shape verdict, one comparison sentence — plus the two classic chart lies (truncated axis, cherry-picked window) repaired in a single honest pass, and the eight questions that make the whole part a habit.",
    objectives: [
      "Assemble the part's toolkit into one workflow: pin the rows and the question, sort, five-number summary, mean and sd, fences, shape verdict, comparison sentence",
      "Describe two groups — an A/B test's arms, two shifts, two suppliers — so a decision meeting can trust the readout: denominators, overlap and named gaps included",
      "Repair the two classic chart lies in one pass: the truncated bar axis (redraw from the baseline) and the cherry-picked window (pre-set, whole, dropped parts named)",
      "Run the eight questions over any quoted statistic — who counted, of whom, out of how many, compared to what, which average, how wide, what shape, what's missing",
    ],
    prerequisites: ["sa-09"],

    analogy: {
      scene:
        "A plumber's van dies on a Thursday, and by Saturday he is standing on a dealer's forecourt two hundred kilometres from home, choosing between two used vans at the same price with the same glossy windscreen stickers. He cannot take either home for a month, so he does what every careful buyer does: he pays an independent mechanic a morning's fee to look at both and send one page per van. The pages come back nothing like the dealer's text message ('both drive like new!!'). The page on the white van reads like a man counting carefully: brake pads 4 mm front and 6 mm rear, against a 3 mm legal minimum; compression 165, 168, 170 and 167 psi across the four cylinders; rust surface-only, rear arches photographed; last serviced 14 months ago; timing belt history unknown — 'not documented, budget for it'. The page on the blue van measures exactly the same things, on the same ramps, the same morning, by the same hands, and lists its unknowns as unknowns. The plumber picks the blue van before lunch — not because the mechanic was charming, but because every number on that page said where it came from, what it was measured against, and what nobody had checked.",
      bridge:
        "A readout is that one-pager for data: a page of numbers a decision is made on, where the trust comes from structure — every number carrying its source, its comparison, the size of the crowd it was counted from, and its named gaps. This closing lesson of Part A assembles everything the part taught into the workflow that produces that page, and into the habits that keep it standing when the meeting starts asking questions.",
    },

    intuition: [
      "A decision meeting does not want your spreadsheet. It wants one page: for each group, how many rows, the typical one, the one in the middle of the sorted line, the band where most of them live, the worst ones — and then one sentence that says what the difference between the groups is. The discipline of that page is this lesson: every number on it had to be chosen, and every choice you made — which rows, which 'typical', which picture, which weeks — is either written on the page or hidden in it. That is the real work of describing data: not computing the numbers (Part A taught you those), but assembling them so a reader who was not in the room can still defend the decision the page drives.",
      "Where does the page's trust come from? Not from the confidence of the person presenting it, and not from extra decimal places — from structure. Every number says which rows it was counted from: which week, which customers, which deliveries, and what was left out, said out loud. Every count says how big the crowd was it came from, because '84 complaints' is a fact about how busy the shop was until it becomes '20 per thousand customers'. Every difference says what it is measured against: last month, the other machine, the half of the study that got no change. And the gaps — the unmeasured bits, the dropped weeks, the flagged oddballs — are named on the page instead of buried, because a hostile reader who finds one un-named gap stops trusting every other number you printed.",
      "The pictures on the page lie in two quiet, mechanical ways, and both have mechanical fixes. First, the cut-off axis: a bar chart whose value axis starts high up the page turns a small difference into a canyon — two bars for 188 and 169 weekly tickets look nothing alike on an axis that starts at 160, and almost identical on one that starts at zero. Bars are read by length, and length needs its baseline; a line chart, read by position along the axis, forgives a cut more easily — but the cut must be visible either way. Second, the hand-picked window: quote the worst week before a fix against the quietest week after, and any change becomes a triumph. The fix is to set the window before you look — all ten weeks, or the four before against the six after — and to name any stretch you dropped, and why. Neither lie is subtle once it has been named; both survive in the wild because readers assume the software was neutral.",
      "And that is the real deliverable of this part: a checklist you can carry into any meeting and run over any statistic anyone puts on a screen. Who counted, and how? Of whom — which crowd does this number actually describe? Out of how many? Compared to what — what is the baseline that makes the difference a difference? Which 'typical' — the fair share or the middle of the line? How wide does it spread? What shape is the crowd — one hill or two, even or stretched? And what is missing — what would have to be true for this number to change the decision? Eight questions, and every one of them is a lesson you have already taken: the checklist is Part A folded into a habit. Run it on your own readout before the meeting gets to, and the page survives.",
    ],

    terminology: [
      {
        term: "Readout",
        plain: "The one page of numbers a decision is made on — built so a reader who was not in the room can still defend the decision it drives.",
        formal: "A compact per-group summary of a dataset — n, centre, five-number summary, sd, flagged outliers, shape verdict — plus the comparison the decision needs, with its denominator, baseline and named gaps stated.",
      },
      {
        term: "Provenance",
        plain: "Where each number came from: which rows, whose count, which window, which recipe — sa-01's 'what is a row?' question, answered on the record.",
        formal: "The documented origin of a dataset and of every summary derived from it — source, filter, time window, definitions and computational recipe — enough for a third party to reproduce the numbers.",
      },
      {
        term: "Baseline",
        plain: "The 'compared to what': the number, group or date any claim is measured against. 'A 12% improvement' is unfinished until the 12% is anchored somewhere.",
        formal: "The reference value against which a reported difference or percentage is computed — the other arm, the previous period, the control group. A difference without a named baseline is uninterpretable, and a percentage inherits its baseline's size (sa-08's warning).",
      },
      {
        term: "Truncated axis",
        plain: "A chart whose value axis starts above the natural baseline, so small differences look like canyons.",
        formal: "A value axis cut off above (or below) the baseline. Bar charts encode value by bar length, so truncation distorts the ratio the eye reads; honest practice starts bar axes at the baseline (zero for counts and amounts) or visibly marks the break.",
      },
      {
        term: "Cherry-picked window",
        plain: "Choosing the dates or slices that flatter the story — the spike before, the quiet week after.",
        formal: "Selecting a subrange of the data after inspecting it such that the reported statistic improves. The honest fixes: windows fixed in advance, whole windows reported, and any dropped subrange named with its reason.",
      },
      {
        term: "The eight questions",
        plain: "The checklist to run over any statistic you did not compute yourself: Who counted? Of whom? Out of how many? Compared to what? Which average? How wide? What shape? What's missing?",
        formal: "A fixed interrogation order for a quoted statistic: source and counter; population and frame; denominator; baseline; choice of summary statistic; spread; distribution shape; and missing data plus decision sensitivity — Part A's ten lessons compressed into one habit.",
      },
    ],

    visuals: [
      {
        kind: "lab",
        lab: "boxplot",
        title:
          "Two groups on one scale: drag any point and watch both boxes move — the comparison a readout is built on",
      },
      {
        kind: "figure",
        spec: {
          svg: flowDiagram([
            "Pin the question, the rows, the window",
            "Sort; give the shape verdict (two words)",
            "Five numbers + mean and sd, per group",
            "Fences: flag, investigate, document",
            "Compare on one scale: box, width, tails",
            "Write the sentence: centre, spread, n",
          ]),
          caption:
            "The summary workflow this lesson assembles. Every box is a tool Part A already built: sa-04's folds, sa-05's sd, sa-06's fences, sa-07's verdict, sa-02 and sa-03's choice of centre. The honest work lives in the first box (which rows? which window? — sa-01's question) and the last (the sentence that names its denominators): the two places a readout is won or lost.",
          alt:
            "A vertical flow diagram of six stages: pin the question, rows and window; sort and give the two-word shape verdict; five numbers plus mean and sd per group; flag outliers at the fences and investigate and document them; compare the groups on one scale by box position, width and tails; write the readout sentence naming centre, spread and n.",
        },
      },
    ],

    derivation: {
      title: "One shift, walked end to end: every number the readout will print",
      intro:
        "No new formula arrives in this lesson — the point is that you already own every piece. Watch twelve morning runs and twelve afternoon runs walk the whole pipeline: sort, fold, centre, spread, fences, verdict, and finally the sentence — every number that will appear on the page, in the order the page needs it.",
      steps: [
        {
          do: "Pin the question and the rows before touching a number: which shift delivers sooner, and which one can be promised to a customer?",
          math: "morning n = 12 · afternoon n = 12 · same routes, same week, one column of minutes",
          why: "sa-01's question — one row equals one delivery — decides what every later number describes; the readout states it on the page.",
        },
        {
          do: "Sort each list: the pipeline's first act is always the sort, because every fold to come is a position in a line.",
          math: "morning: 14, 16, 17, 18, 19, 20, 21, 22, 24, 26, 29, 34 · afternoon: 16, 19, 20, 21, 22, 23, 24, 25, 27, 29, 33, 43",
        },
        {
          do: "Fold each sorted list into its five positions with sa-04's median-of-halves rule.",
          math: "morning: 14 / 17.5 / 20.5 / 25 / 34 · afternoon: 16 / 20.5 / 23.5 / 28 / 43",
          why: "Twelve values means the median and both folds fall between pairs — sa-02's even-list move, applied three times.",
        },
        {
          do: "Add the fair-share pair and read the shape tell: in both shifts the mean sits right of the median — mild right-skew, the two-word verdict both histograms would give.",
          math: "morning: x̄ 21.7, s 5.8 (x̄ > median 20.5) · afternoon: x̄ 25.2, s 7.3 (x̄ > median 23.5)",
          why: "The sd is sa-05's recipe, quoted not re-derived; the verdict predicts it, and the agreement is the check (sa-07's rule: a long right tail drags the mean).",
        },
        {
          do: "Run sa-06's fences on both: the two middle halves are exactly as wide as each other — the difference between the shifts is not in the middle.",
          math: "morning IQR 7.5 → fences 6.25 to 36.25, nothing flagged · afternoon IQR 7.5 → upper fence 39.25 → 43 flagged",
        },
        {
          do: "Give the flagged run sa-06's three questions, out loud: it is not an entry error (the timestamps agree), it is a real extreme (a logged bridge lift), and it is not a different population — so it stays in the data and is named on the page, never silently deleted.",
          math: "43 min: real extreme, documented · not an error · not a different crowd → stays, named",
        },
        {
          do: "Compare the two groups on one scale — box position, box width, tails — which is exactly what the box plot lab shows live.",
          math: "centre: medians 20.5 vs 23.5 (3 min) · spread: IQRs equal at 7.5, sd 5.8 vs 7.3 · tail: one flagged straggler, and it is the afternoon's",
        },
        {
          do: "Write the sentence — the readout proper, every number on it traceable to a step above.",
          math: "12 runs a side: morning typically 3 min faster, middle halves equally wide, afternoon carries one documented 43-min straggler → promise morning, pad the afternoon",
        },
      ],
      result:
        "Every number on the readout page, in the order the page needs it: n → sorted list → five positions → mean and sd → fences → shape verdict → one comparison sentence. Nothing new was computed — the page's value is order and honesty, and that is what makes it survive a meeting.",
    },

    examples: [
      {
        title: "Example 1 — The A/B readout, sentence by sentence",
        problem:
          "An experiment platform ran two checkout flows and prints the summaries a go/no-go meeting will see. Control (the old two-page checkout): 2,014 sessions, five-number summary 22 / 63 / 88 / 118 / 197 seconds. Variant (a one-page checkout): 1,988 sessions, five-number summary 19 / 55 / 79 / 96 / 152 seconds. The platform's auto-headline reads 'median −9 s, ship it'. Write the readout that the meeting can actually trust, then the one sentence you would say aloud.",
        steps: [
          {
            do: "Name the rows and the denominators first: 2,014 vs 1,988 sessions, near-equal arms — the comparison is fair on size, and the sentence will carry both counts.",
            math: "n = 2,014 vs 1,988 — the denominator is on the page, not in a footnote",
          },
          {
            do: "Read the centres the shape earns: both arms are right-skewed (each max sits far beyond its Q3), so the honest centre is the median — 88 s vs 79 s.",
            math: "medians: 88 s vs 79 s → typical session saves 9 s = 10% of the control median",
          },
          {
            do: "Read the spread and the tail, not just the middle: the variant's middle half is 14 s narrower (IQR 41 vs 55) and its slow quarter starts 22 s earlier (Q3 96 vs 118) — the gain is in the tail as much as the centre.",
            math: "IQR 41 vs 55 · Q3 96 vs 118 · fences 157.5 vs 200.5 — both maxima stay inside",
          },
          {
            do: "Assemble the sentence with every claim anchored: counts, centre, spread, and what was not done (no test yet — that is Part D's job, and the page says so).",
            math: "readout: ~2,000 sessions a side, median 79 vs 88, IQR 41 vs 55, no flagged stragglers — faster and steadier; significance untested",
          },
        ],
        answer:
          "Of 2,014 control sessions and 1,988 variant sessions, the one-page checkout's typical purchase is 9 seconds faster (median 79 s vs 88 s — a 10% cut), its middle half is 14 seconds tighter (IQR 41 s vs 55 s), and its slowest quarter starts 22 seconds earlier (Q3 96 s vs 118 s); neither arm's worst session breaks its fences (197 s inside 200.5; 152 s inside 157.5). The sentence to say aloud: 'about two thousand sessions per arm, one page instead of two: typically 10% faster to purchase, visibly steadier, worst cases inside the fences — the description is strong; whether it is more than wobble is Part D's question, and this page does not pretend to answer it.' Notice what the readout never does: it never says 'the mean session' (the shape has not earned the mean), and it never lets a percentage walk in without its baseline.",
        check: {
          code: "control = (\"control\", 2014, 22, 63, 88, 118, 197)\nvariant = (\"variant\", 1988, 19, 55, 79, 96, 152)\nfor name, n, mn, q1, med, q3, mx in (control, variant):\n    iqr = q3 - q1\n    print(f'{name}: n={n:,} sessions, IQR={iqr}s, upper fence={q3 + 1.5 * iqr:.1f}s, max {mx}s stays inside')\nsaving = control[4] - variant[4]\nprint(f'typical saving: {saving}s of {control[4]}s = {saving / control[4]:.0%} off the median')\nprint(f'slow-quarter saving: Q3 {control[5]}s -> {variant[5]}s, {control[5] - variant[5]}s off the tail')",
          output:
            "control: n=2,014 sessions, IQR=55s, upper fence=200.5s, max 197s stays inside\nvariant: n=1,988 sessions, IQR=41s, upper fence=157.5s, max 152s stays inside\ntypical saving: 9s of 88s = 10% off the median\nslow-quarter saving: Q3 118s -> 96s, 22s off the tail",
          note:
            "Every sentence in the readout traces to a number here — and the fences were computable from the summaries alone: Q3 + 1.5 × IQR needs no raw rows.",
        },
      },
      {
        title: "Example 2 — The chart that lied twice",
        problem:
          "A support-team slide shows two bars: week 3 at 188 tickets and week 10 at 169 tickets, on a bar axis running from 160 to 200, under the headline 'tickets down 10% since the fix'. The full log holds ten weeks — 172, 175, 188, 171, 168, 171, 169, 170, 167, 169 — with the fix shipped after week 4 and a product launch (a documented ticket flood) in week 3. Repair the slide: name both deceptions, compute the honest change, and quantify what the axis did.",
        steps: [
          {
            do: "Check the slide's own arithmetic first — honest repair starts by admitting what is true: 188 → 169 really is a 10% fall.",
            math: "(188 − 169) ÷ 188 = 10% — the arithmetic is right; the comparison is not",
          },
          {
            do: "Name deception one, the cherry-picked window: it compares the launch-flood week with the quietest stretch after the fix — the extremes of both sides, chosen after looking.",
            math: "pre-fix weeks 1–4 mean 176.5 (launch week kept in) → post-fix weeks 5–10 mean 169.0",
          },
          {
            do: "State the honest change over pre-set, comparable windows: the fix moved the weekly mean by about 4%, not 10%.",
            math: "(176.5 − 169.0) ÷ 176.5 = 4.2%",
          },
          {
            do: "Name deception two, the truncated axis, and price it: on a 160-start axis the week-3 bar is 3.1× the height of the week-10 bar; from zero, the true ratio of the totals is 1.11×.",
            math: "axis heights: (188−160) ÷ (169−160) = 3.1× · true ratio: 188 ÷ 169 = 1.11×",
          },
        ],
        answer:
          "Both lies are mechanical, and so are the fixes. The window: 'down 10%' is the launch flood against the quietest post-fix week; over pre-set comparable windows (four pre-fix weeks, launch included, against six post-fix weeks) the fix moved the mean from 176.5 to 169.0 — 4.2%, a real but ordinary improvement. The axis: bars from 160 make a 19-ticket gap look like a 3-to-1 collapse; from zero the two weeks differ by 11%. The repaired slide: ten weekly bars from zero, the launch week annotated, the fix marked — and the sentence 'about a 4% drop since the fix; week 3 was a launch, not a baseline'. One slide, both fixes, nothing deleted.",
        check: {
          code: "tickets = [172, 175, 188, 171, 168, 171, 169, 170, 167, 169]  # weeks 1-10, fix shipped after week 4\npre, post = tickets[:4], tickets[4:]\nprint(f'slide claim: week 3 ({pre[2]}) -> week 10 ({post[-1]}) = {(pre[2] - post[-1]) / pre[2]:.0%} down')\npre_mean, post_mean = sum(pre) / len(pre), sum(post) / len(post)\nprint(f'honest windows: pre-fix mean {pre_mean:.1f} (launch week kept in) -> post-fix mean {post_mean:.1f}')\nprint(f'real change: {(pre_mean - post_mean) / pre_mean:.1%}, not the 10% the slide sells')\nprint(f'axis trick: bar heights on a 160-200 axis: {(pre[2] - 160) / (post[-1] - 160):.1f}x; true ratio {pre[2] / post[-1]:.2f}x')",
          output:
            "slide claim: week 3 (188) -> week 10 (169) = 10% down\nhonest windows: pre-fix mean 176.5 (launch week kept in) -> post-fix mean 169.0\nreal change: 4.2%, not the 10% the slide sells\naxis trick: bar heights on a 160-200 axis: 3.1x; true ratio 1.11x",
          note:
            "The repair keeps the launch week IN the pre-fix mean — dropping it would be a second cherry-pick in the opposite direction; it is named in the caption instead.",
        },
      },
    ],

    programming: {
      intro:
        "The full workflow as one program — the registry's A/B test readout case. Two hard-coded arms of a checkout experiment (time to purchase, seconds, 20 sessions a side), one portrait() function that computes everything the page needs, an aligned per-arm print, and the comparison sentence assembled from the computed numbers — not typed by hand. Pure standard library, no randomness: every number below is the data's own.",
      code: "import statistics\n\ndef portrait(xs):\n    xs = sorted(xs)\n    n = len(xs)\n    med = statistics.median(xs)\n    q1, q3 = statistics.median(xs[:n // 2]), statistics.median(xs[n // 2 + (n % 2):])\n    iqr = q3 - q1\n    flagged = [x for x in xs if x < q1 - 1.5 * iqr or x > q3 + 1.5 * iqr]\n    return n, statistics.mean(xs), med, (xs[0], q1, med, q3, xs[-1]), statistics.stdev(xs), flagged\n\ncontrol = [52, 61, 67, 72, 75, 78, 81, 84, 88, 92, 96, 101, 107, 114, 123, 135, 152, 171, 198, 262]\nvariant = [48, 55, 60, 64, 67, 70, 72, 75, 78, 81, 84, 88, 92, 96, 101, 107, 114, 122, 133, 149]\nfor name, arm in ((\"control (old checkout)\", control), (\"variant (one-page)\", variant)):\n    n, mean, med, (mn, q1, _, q3, mx), sd, flagged = portrait(arm)\n    print(f\"{name}: n={n}, mean {mean:.1f}s, median {med:.1f}s, sd {sd:.1f}s\")\n    print(f\"  five numbers {mn}/{q1}/{med}/{q3}/{mx}, IQR {q3 - q1:.1f}s, beyond fences: {flagged}\")\nc, v = portrait(control), portrait(variant)\nprint(f\"readout: the variant's typical session saves {c[2] - v[2]:.1f}s ({(c[2] - v[2]) / c[2]:.0%} of the control median),\")\nprint(f\"with sd {c[4] / v[4]:.1f}x narrower and no fence-breakers of its own (control's stragglers: {c[5]}).\")",
      output:
        "control (old checkout): n=20, mean 110.5s, median 94.0s, sd 51.8s\n  five numbers 52/76.5/94.0/129.0/262, IQR 52.5s, beyond fences: [262]\nvariant (one-page): n=20, mean 87.8s, median 82.5s, sd 26.7s\n  five numbers 48/68.5/82.5/104.0/149, IQR 35.5s, beyond fences: []\nreadout: the variant's typical session saves 11.5s (12% of the control median),\nwith sd 1.9x narrower and no fence-breakers of its own (control's stragglers: [262]).",
      explanation: [
        "portrait() is the whole part in one function: sort (the pipeline's first act), n, the median, sa-04's median-of-halves folds, sa-05's sd, and sa-06's fences with the flagged list — every arm gets the identical treatment, which is what makes the columns comparable.",
        "Both arms are right-skewed (mean sits above median in each), so the readout sentence quotes medians and sds rather than a single mean — and it names the control's one flagged straggler (262 s) instead of hiding it: same page, honest gaps.",
        "The final two lines are computed, not typed: the 11.5 s saving, its share of the control median (12%), and the sd ratio (1.9×) are f-string arithmetic on the portraits — the sentence cannot drift from the numbers because it IS the numbers.",
      ],
    },

    practiceConnection: {
      title: "Where the readout is the deliverable",
      body: [
        "Product experimentation ends in exactly this page. Every A/B test's go/no-go review is a readout meeting: per-arm session counts, the centre the shape earns, five numbers, the overlap of the middle halves, flagged stragglers — and experiment platforms print the per-arm summaries automatically, which is precisely why the analyst's value is the rest: the window, the denominators, the sentence, and the named gaps. Weekly business reviews run on the same discipline at company scale: each chart in the deck is a readout, and the trustworthy ones carry the window, the baseline and the axis choice in the caption rather than in someone's memory.",
        "The two chart repairs are daily work too. Business-intelligence tools ship with default axis starts, default date windows and default bin widths — readers assume those defaults are neutral, so the defaults inherit the responsibility, and the professional habit is to name them in a caption line (sa-07's bin-width rule, generalized). Data journalism's fact-check desks do this for a living: recompute the claim from the full window, redraw the chart from the baseline, and publish what changes. And statistical process control runs the eight questions industrially: control charts plot the process with pre-set limits, out-of-control points are investigated and documented — never silently deleted — sa-06's discipline wearing a factory coat.",
      ],
      usedBy: [
        "A/B test go/no-go reviews",
        "weekly business review decks",
        "BI dashboards (axis, window and bin defaults)",
        "data journalism fact-checking",
        "statistical process control reporting",
      ],
    },

    exercises: [
      {
        id: "sa-10-e1",
        tier: "beginner",
        title: "The 45% claim meets the eight questions",
        prompt:
          "A pitch-deck slide reads: 'After the redesign, beta users spend 45% longer in the app.' The team's own logs cover 2,300 beta users who opted in; session lengths are strongly right-skewed, and the pre-redesign numbers were a mean of 4.8 minutes and a median of 3.5 minutes per session. (a) Compute what '45% longer' means on each of those two averages. (b) Name four of the eight questions the claim has not answered. (c) Write the one-sentence honest restatement you would put on the slide instead.",
        hint:
          "Start with 'which average?' — then work down the list: who counted, of whom, compared to what, what shape, how wide.",
        solution: {
          approach:
            "Run the eight questions in order until the claim is specific enough to check — the arithmetic turns out to be the small part, and the claim's silence about which average it uses is the actual finding.",
          steps: [
            {
              do: "The claim never says which average: 45% longer on the mean is one number, on the median another — and on skewed session times they are different claims.",
              math: "mean: 4.8 × 1.45 = 6.96 min · median: 3.5 × 1.45 = 5.08 min · gap 1.88 min",
            },
            {
              do: "Run the checklist: who counted (the team's own logs — answered); of whom (the 2,300 who OPTED IN — early adopters, not users); compared to what (their own past behaviour — no control group); what shape (right-skewed — so the mean chases the long sessions); how wide (no spread quoted at all).",
              math: "unanswered: frame · baseline · shape · spread — four of the eight, off one sentence",
            },
            {
              do: "Restate with every anchor the original left out: the crowd, its size, the average named, the skew named, the missing control named.",
              math: "restatement: 2,300 opted-in users · median 3.5 → ~5.1 min · mean grows more (skew) · no control group",
            },
          ],
          answer:
            "(a) On the mean, 45% longer is 4.8 → 6.96 minutes; on the median, 3.5 → 5.08 minutes — the two readings differ by 1.88 minutes, which is more than half the entire median. (b) Four the claim leaves unanswered, beyond the one part (a) just settled: of whom (opted-in beta users, not users — sa-01's frame problem); compared to what (their own past, with no control group); what shape (right-skewed, so the mean is pulled by long-session fans); how wide (no spread quoted at all). (c) 'Among the 2,300 beta users who opted in, the median session grew about 45%, from 3.5 to roughly 5.1 minutes; there is no control group, and the mean grows more than the median because session lengths are right-skewed.'",
          check: {
            code: "mean_before, median_before = 4.8, 3.5\nfor label, base in ((\"mean\", mean_before), (\"median\", median_before)):\n    print(f\"45% longer on the {label}: {base} -> {base * 1.45:.2f} min/session\")\nprint(f\"gap between the two readings: {1.45 * (mean_before - median_before):.2f} min/session\")\nprint(\"which average was it? the claim never says -- and on skewed session times they are different claims\")",
            output:
              "45% longer on the mean: 4.8 -> 6.96 min/session\n45% longer on the median: 3.5 -> 5.08 min/session\ngap between the two readings: 1.88 min/session\nwhich average was it? the claim never says -- and on skewed session times they are different claims",
          },
        },
      },
      {
        id: "sa-10-e2",
        tier: "intermediate",
        title: "Two baristas, one deadline",
        prompt:
          "A café opening a corporate counter must promise clients a ninety-second cappuccino. The manager times fourteen drinks per barista. Ana: 38, 41, 42, 44, 45, 46, 47, 48, 49, 51, 53, 56, 60, 88 seconds. Ben: 42, 44, 45, 46, 46, 47, 47, 48, 48, 49, 50, 51, 52, 54 seconds. Compute each barista's mean, median, sd, five-number summary, IQR and 1.5 × IQR fences, flag any fence-breakers, and write the two-sentence readout the manager needs: which barista takes the corporate counter, and why — with centre, spread and tail all named.",
        hint:
          "The medians come out identical — so the decision cannot be about the middle. Compare the widths of the middle halves, then look at the worst drink on each side.",
        solution: {
          approach:
            "Build both portraits with the same recipe, then let the identical medians carry the lesson: when the centres tie, the readout is decided by spread and tail — the parts of the page a single average never shows.",
          steps: [
            {
              do: "Folds and centres: both medians land on 47.5 s — the middle of the line cannot separate these two baristas.",
              math: "Ana: 38 / 44 / 47.5 / 53 / 88 · Ben: 42 / 46 / 47.5 / 50 / 54 · medians equal",
            },
            {
              do: "Fair-share pair: Ana's mean sits 50.6 s, a full 3.1 s above her median; Ben's sits 47.8 s, only 0.3 s above his — sa-03's tell, visible in both directions.",
              math: "Ana: x̄ 50.6, s 12.3 · Ben: x̄ 47.8, s 3.2",
            },
            {
              do: "Fences: Ana's run 30.5–66.5 s flags her 88-second drink; Ben's 40–56 s flags nothing — the tail is the whole difference between them.",
              math: "Ana IQR 9 → 88 s flagged · Ben IQR 4 → nothing flagged",
            },
            {
              do: "Write the readout the promise needs: a ninety-second promise is a promise about the worst drink, not the typical one.",
              math: "worst: Ana 88 s (flagged) vs Ben 54 s — the corporate counter prices the tail",
            },
          ],
          answer:
            "Ben takes the corporate counter. The readout: 'Fourteen drinks a side, the medians tie at 47.5 seconds — but Ben's middle half is 4 seconds wide against Ana's 9, his sd is 3.2 s against her 12.3 s, and his worst drink (54 s) sits comfortably inside the ninety-second promise while Ana's fence-breaking 88-second drink already breaks it.' Ana's mean runs 3.1 s above her median because that one disaster drags it — she is fast most days and occasionally awful, which is exactly the shape a promise cannot survive; the portrait shows it, a single 'average drink' would have hidden it.",
          check: {
            code: "import statistics\n\ndef five(xs):\n    xs = sorted(xs)\n    n = len(xs)\n    med = statistics.median(xs)\n    q1, q3 = statistics.median(xs[:n // 2]), statistics.median(xs[n // 2:])\n    iqr = q3 - q1\n    lo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr\n    return xs[0], q1, med, q3, xs[-1], iqr, lo, hi\n\nana = [38, 41, 42, 44, 45, 46, 47, 48, 49, 51, 53, 56, 60, 88]\nben = [42, 44, 45, 46, 46, 47, 47, 48, 48, 49, 50, 51, 52, 54]\nfor name, xs in ((\"Ana\", ana), (\"Ben\", ben)):\n    mn, q1, med, q3, mx, iqr, lo, hi = five(xs)\n    flagged = [x for x in xs if x < lo or x > hi]\n    print(f\"{name}: n={len(xs)}, mean {statistics.mean(xs):.1f}s, median {med}s, sd {statistics.stdev(xs):.1f}s\")\n    print(f\"   five numbers {mn}/{q1}/{med}/{q3}/{mx}, IQR {iqr}s, fences {lo}-{hi}s, flagged {flagged}\")",
            output:
              "Ana: n=14, mean 50.6s, median 47.5s, sd 12.3s\n   five numbers 38/44/47.5/53/88, IQR 9s, fences 30.5-66.5s, flagged [88]\nBen: n=14, mean 47.8s, median 47.5s, sd 3.2s\n   five numbers 42/46/47.5/50/54, IQR 4s, fences 40.0-56.0s, flagged []",
          },
        },
      },
      {
        id: "sa-10-e3",
        tier: "advanced",
        title: "Rebuild the growth chart",
        prompt:
          "A growth slide shows weekly sign-ups for weeks 7–10 only — 208, 289, 297, 306 — on a bar axis starting at 200, under the headline 'Up 47% and climbing!'. The full ten-week series is 212, 198, 204, 209, 201, 195, 208, 289, 297, 306, and the changelog notes a newsletter feature shipped in week 8. (a) Verify the slide's arithmetic, then name both of its deceptions. (b) Compute the slide-window mean, the full-window mean, and the pre-newsletter (weeks 1–6) mean. (c) Quantify the axis magnification: how many times taller is the week-10 bar than the week-7 bar on the 200-start axis, and what is the true ratio? (d) Write the honest readout — one sentence naming the step, one naming what the full window says. (Starter below.)",
        hint:
          "The two deceptions are the window (four of ten weeks) and the axis (bars drawn from 200). For the axis, compare (value − axis start) between the two bars, then the raw values themselves.",
        starter:
          "signups = [212, 198, 204, 209, 201, 195, 208, 289, 297, 306]  # weeks 1-10, newsletter in week 8\n# TODO: verify the slide's arithmetic (weeks 7-10, 'up 47%')\n# TODO: slide-window mean vs full-window mean vs weeks 1-6 mean\n# TODO: axis magnification: bar heights from a 200-start axis vs the true ratio\n# TODO: write the honest readout: name the step, name the full window\n",
        solution: {
          approach:
            "Take the slide apart in its own order: check the arithmetic (it will be right), then ask what the window and the axis each did to the story — and rebuild both from the full data with the changelog's newsletter as the named explanation for the jump.",
          steps: [
            {
              do: "The arithmetic survives inspection: week 7 (208) to week 10 (306) really is +47% — the lie is not in the division, it is in the four weeks the slide chose to be 'the data'.",
              math: "(306 − 208) ÷ 208 = 47% — true, and beside the point",
            },
            {
              do: "Price the window: the slide's four weeks average 275.0 sign-ups; the full ten-week window averages 231.9; and the six pre-newsletter weeks average 203.2 — the 'trend' is a step at week 8, exactly where the changelog says the newsletter shipped.",
              math: "slide window 275.0 · full window 231.9 · weeks 1–6: 203.2 · jump 208 → 289 at week 8",
            },
            {
              do: "Price the axis: from a 200 start, the week-10 bar towers 13.2× over the week-7 bar (106 units of ink against 8); the true ratio of the values is 1.47×.",
              math: "(306 − 200) ÷ (208 − 200) = 13.2× ink · 306 ÷ 208 = 1.47× truth",
            },
            {
              do: "Write the honest readout: name the step and its documented cause, then the full window's verdict — and put the decision about the newsletter where it belongs, in the caption of a chart that shows all ten weeks from zero.",
              math: "readout: a step at week 8 (newsletter), no slope before it, weeks 1–6 mean 203.2 vs weeks 8–10 near 300",
            },
          ],
          answer:
            "(a) 306 against 208 is +47% — arithmetically right, and a deception twice over: the window shows the best four of ten weeks (dropping the flat weeks 1–6 entirely), and the 200-start axis turns a 47% difference into a 13.2× difference in ink. (b) Slide-window mean 275.0; full-window mean 231.9; weeks 1–6 mean 203.2. (c) The week-10 bar is 13.2 times taller than the week-7 bar on the slide's axis; the true ratio of the values is 1.47×. (d) 'The jump is a step, not a slope: sign-ups held near 203 a week for six weeks, then moved to just under 300 the week the newsletter feature shipped (week 8), and stayed — on an honest axis the four shown weeks differ by 47%, not the thirteen-fold the bars suggest, and the decision about the newsletter belongs to the full ten-week chart, drawn from zero, with the ship date marked.'",
          check: {
            code: "signups = [212, 198, 204, 209, 201, 195, 208, 289, 297, 306]  # weeks 1-10, newsletter feature in week 8\nslide = signups[6:]\nprint(f\"slide window (weeks 7-10): {slide}, claim: up {(slide[-1] - slide[0]) / slide[0]:.0%}\")\nprint(f\"slide-window mean {sum(slide) / len(slide):.1f} vs full-window mean {sum(signups) / len(signups):.1f}\")\nprint(f\"weeks 1-6 (pre-newsletter) mean {sum(signups[:6]) / 6:.1f}; the jump 208 -> 289 is a step, not a slope\")\nprint(f\"axis trick: on a 200-start axis the week-10 bar towers {(306 - 200) / (208 - 200):.1f}x over week 7; true ratio {306 / 208:.2f}x\")",
            output:
              "slide window (weeks 7-10): [208, 289, 297, 306], claim: up 47%\nslide-window mean 275.0 vs full-window mean 231.9\nweeks 1-6 (pre-newsletter) mean 203.2; the jump 208 -> 289 is a step, not a slope\naxis trick: on a 200-start axis the week-10 bar towers 13.2x over week 7; true ratio 1.47x",
          },
        },
      },
    ],

    quiz: [
      {
        id: "sa-10-q1",
        prompt:
          "A readout lands in your inbox: 'Variant B converts 12.4% against control 11.9% — ship it.' What single addition most changes whether the meeting can trust the readout?",
        options: [
          "More decimal places on both rates — 12.41% vs 11.90% reads as more rigorous",
          "The denominators and the spread: how many sessions each arm holds, and how much the two middle halves overlap — a 0.5-point gap on small, wobbling arms is noise wearing a winner's ribbon",
          "A longer document — appendices signal diligence, and diligence is trust",
          "An executive summary written by someone senior, so the meeting can defer to it",
        ],
        correctIndex: 1,
        explanation:
          "A difference without its denominator and its spread is uninterpretable: 0.5 points could be enormous (a million sessions a side) or nothing (a few hundred, with middle halves overlapping heavily). Extra decimals decorate the number; they do not anchor it — the two things the readout must add are 'out of how many' and 'how much does it wobble'.",
      },
      {
        id: "sa-10-q2",
        prompt:
          "A slide shows two bars — median latency 84 ms (old) and 76 ms (new) — drawn on a value axis running from 70 to 90 ms, so the new bar is a quarter the height of the old. The honest repair is:",
        options: [
          "Nothing: the axis is labelled, and labels make a chart honest",
          "Redraw from a justified baseline (zero, for amounts), or visibly mark the cut — bars are read by length, and the 8 ms gap is 10% of the old value, not the 75% cut the picture sells",
          "Switch to a line chart — lines cannot exaggerate a truncated axis",
          "Add error bars to both bars; decorated statistics cannot mislead",
        ],
        correctIndex: 1,
        explanation:
          "Bar charts encode value by length, so the axis start is part of the data: from 70, an 8 ms gap renders as a 4-to-1 collapse; from zero, it renders as the 10% it is. Labels do not undo the visual judgement, and no decoration substitutes for a baseline — the honest move is the baseline itself, or a clearly marked break.",
      },
      {
        id: "sa-10-q3",
        prompt:
          "A report claims 'tickets down 10% since the fix' by comparing the worst pre-fix week (a documented product-launch flood) with the quietest post-fix week. The honest comparison is:",
        options: [
          "Keep the launch week — a fix should be tested against the worst week, or it is not tested",
          "Compare week 10 with the quietest pre-fix week instead, for symmetry in the other direction",
          "Pre-set, comparable windows on both sides — every week in, or the extremes named and handled the same way both sides — with the launch flood annotated, not silently used",
          "The arithmetic is right, so the window does not matter: 10% is 10%",
        ],
        correctIndex: 2,
        explanation:
          "Cherry-picking works both directions, so the repair is not a better hand-pick: it is windows fixed before looking, whole windows reported, and one-off events named in the caption. Comparing extremes manufactures a gap the steady weeks do not show — in this lesson's data the pre-set windows put the real change at about 4%, not 10%.",
      },
    ],

    misconceptions: [
      {
        myth: "A readout means one number that wins.",
        why: "Meetings want a verdict, and one number is the easiest thing to repeat in the corridor afterwards.",
        reality:
          "One number per claim, plus its denominator, its baseline and its spread — a winner declared without the gap analysis is a prediction, not a readout, and the first hostile question in the room exposes it.",
      },
      {
        myth: "More decimals make a number more honest.",
        why: "Precision looks like care, and software will happily print as many digits as the column width allows.",
        reality:
          "Decimal places add precision to a number, not truth to a claim — 12.41% of 38 sessions still carries 38 sessions' worth of wobble. The honest gloss is sa-01's: the number describes the rows you hold, and the readout says how many rows that is.",
      },
      {
        myth: "The software's default chart is neutral.",
        why: "The tool drew it, so it feels like the data speaking rather than a person choosing.",
        reality:
          "Axis start, window and bin width are choices with defaults, and readers assume neutrality — so the defaults inherit the responsibility. The professional habit is one caption line: the window, the baseline, the bin width (sa-07's rule, generalized to the whole page).",
      },
      {
        myth: "Outliers should be cleaned away before the readout.",
        why: "A tidy table feels more professional, and a fence-breaking value looks like noise spoiling an otherwise clean page.",
        reality:
          "sa-06's order is investigate, document, decide — never delete in silence. A readout that hides its flagged rows is not cleaner; it is a different dataset wearing the same title, and the deletion record is part of the analysis.",
      },
    ],

    takeaways: [
      "The readout is a page, not a number: per group — n, five-number summary, mean and sd, fences — then one comparison sentence that names centre, spread and tail.",
      "Trust on the page comes from structure: the rows (who counted), the denominator (out of how many), the baseline (compared to what), and the gaps named out loud.",
      "Two chart lies, two mechanical fixes: bar axes start at the baseline (or the cut is visibly marked), and the window is pre-set and whole — any dropped stretch gets named with its reason.",
      "The eight questions — who counted, of whom, out of how many, compared to what, which average, how wide, what shape, what's missing — are all of Part A worn as one habit.",
      "A readout survives review when the most hostile reader in the meeting cannot change the decision with a question you failed to answer on the page.",
    ],
  },
];

export const fragAAssessment: StatAssessment = {
  questions: [
    {
      id: "sa-as-1",
      prompt:
        "A delivery platform exports one row per order with five columns: order_id, courier, zone, minutes, and placed_at (the order timestamp). Which of the columns is a numeric variable you may legitimately average?",
      options: [
        "minutes only — courier and zone are labels, order_id names cases, and placed_at is a timestamp: none of those three is an amount",
        "minutes and order_id — both are stored as numbers, and the computer averages them without complaining",
        "All five columns — modern tools can average anything that looks numeric",
        "minutes and placed_at — timestamps are numbers with a date attached",
      ],
      correctIndex: 0,
      explanation:
        "Only minutes is an amount measured per order. Identifiers name cases (averaging them is averaging names), labels sort cases into groups, and timestamps are positions on a calendar, not quantities — the gaps between them are amounts, the stamps themselves are not (sa-01's costume-drawer test).",
    },
    {
      id: "sa-as-2",
      prompt:
        "A village fundraiser's eight donations so far are 5, 5, 5, 10, 10, 10, 10 and 15 (in local currency units). A billionaire walks in and donates 500. What happens to the mean and the median?",
      options: [
        "The mean rises by about 54.6 (8.75 → 63.33) while the median stays at 10 — the gift enters the mean with its full size and moves the median's line by at most one position",
        "Both rise by about the same amount — one donor is one vote, so the two averages move together",
        "The median rises by more than the mean, because the median sits closer to the typical donor",
        "Neither can move: a single value cannot change an average of nine values",
      ],
      correctIndex: 0,
      explanation:
        "The mean is the fair share, so the 500 spreads across the count: 570 ÷ 9 = 63.3 against 70 ÷ 8 = 8.75 — a rise of 54.6. The median is the middle of the sorted line, which stays 10 both before and after: the gift's size buys it no extra positions (sa-02's lever: size versus rank).",
    },
    {
      id: "sa-as-3",
      prompt:
        "A city publishes its household incomes, and the distribution is strongly right-skewed: most households earn moderate amounts while a few earn very large ones. Which single number best tells a typical household what its neighbours earn, and why?",
      options: [
        "The mean — it uses every value, so it is the most complete description of the list",
        "The median — half of households earn less than it, and the few very large incomes in the tail cannot move it",
        "The mode — the most common single income is by definition what a typical household earns",
        "The mean of the middle half of the list — trimming the extremes is standard practice before quoting a typical value",
      ],
      correctIndex: 1,
      explanation:
        "On a right-skewed list the mean chases the tail: the reported 'average income' lands well above what most households actually earn, exactly because a few very large incomes pull it. The median answers the typical-case question — half earn less — and barely notices the tail (sa-03's rule: name the shape, then choose the average).",
    },
    {
      id: "sa-as-4",
      prompt:
        "Fourteen sorted response times (seconds): 3, 5, 6, 8, 9, 11, 12, 14, 15, 17, 18, 21, 25, 40. Using the median-of-halves recipe taught in this course, the five-number summary is:",
      options: [
        "3, 8, 13, 18, 40 — the folds at the middles of the lower seven and the upper seven",
        "3, 8.25, 13, 17.75, 40 — interpolating between positions, the recipe software libraries often default to",
        "3, 12.25, 13, 30.75, 40 — quartering the value span: min + 0.25 × (max − min) and min + 0.75 × (max − min)",
        "3, 9, 13, 17, 40 — the folds one position in from each end of each half",
      ],
      correctIndex: 0,
      explanation:
        "The middle pair averages to 13; the lower seven run 3–12 with middle 8; the upper seven run 14–40 with middle 18. Option 2 is a real but different accepted recipe (sa-04 showed both and asked you to say which you used), while option 3 is the classic fold-by-distance error: folds count sorted values, never spans of the value axis.",
    },
    {
      id: "sa-as-5",
      prompt:
        "Two roasters target a 12-minute roast. This week both machines average close to 12 minutes, but roaster A's batch times have sd 0.3 minutes and roaster B's have sd 1.1 minutes. What does B's larger sd actually say?",
      options: [
        "B's batches land farther from B's own average — its typical miss is bigger, so its roasts are less consistent, week in and week out",
        "B roasts about 1.1 minutes longer than A on average — the sd measures the gap between the two machines",
        "B's worst batch missed its target by exactly 1.1 minutes — the sd caps how far any batch can stray",
        "B is producing the outliers — a bigger sd means more fence-breakers by definition",
      ],
      correctIndex: 0,
      explanation:
        "The sd is a typical miss size measured against the machine's OWN mean: B's batches scatter about 1.1 minutes from B's average while A's hug theirs within about 0.3. It is not the gap between machines (that is a difference of means), not a maximum (sa-05: no value is capped by the sd), and not an outlier count — those are sa-06's fences.",
    },
    {
      id: "sa-as-6",
      prompt:
        "A large professional exam's marks are bell-shaped with mean 70 and sd 8. Your friend scores 86. Which reading of her result is correct?",
      options: [
        "z = +16 — she is sixteen marks above the average",
        "z = +2, and about 2.5% of a bell-shaped cohort scores above her",
        "z = +2, so she beat 95% of the cohort",
        "z = +2, but a z-score means nothing without the full list of marks",
      ],
      correctIndex: 1,
      explanation:
        "z = (86 − 70) ÷ 8 = +2: two typical-misses above the middle. The 68–95–99.7 rule puts about 95% of a bell within ±2 and splits the leftover 5% evenly between the tails — so about 2.5% sit above her, not 95% (that is the whole-band misread), and +16 forgets to divide by the sd (sa-09).",
    },
  ],
};

export const fragAWorkshop: StatWorkshop = {
  title: "Workshop A — The One-Page Data Portrait",
  brief:
    "You are the operations analyst at MealRoute, a meal-delivery marketplace, and the two courier companies on your prime city route are up for renewal: SwiftEx, the incumbent — fast on its best days, flashy in its pitch deck — and ParcLine, the challenger, whose slower-sounding pitch obsesses over consistency. You have extracted one representative Tuesday: 40 delivery times for each courier, in minutes, hard-coded below. Write ONE stdlib-only Python program that computes each courier's one-page portrait — n, mean, median, the five-number summary, the sample sd, and the 1.5 × IQR fences with any flagged outliers — prints them as one aligned comparison table, and closes with the verdict line the contract meeting will read aloud: which courier would you sign, and why — centre, spread and shape all named, nothing deleted in silence. One more number the meeting will price: the SLA refunds customers for any delivery over 45 minutes, so count those runs too.",
  requirements: [
    "Hard-code both columns in your program (SWIFT and PARC, 40 values each, in minutes): no files, no input(), no randomness — every number must come from the data alone",
    "For each courier compute n, mean, median, the five-number summary and the sample sd — quartiles by the median-of-halves recipe from sa-04, and say so in a comment",
    "Compute the 1.5 × IQR fences for each courier and flag every value beyond them: flagged values are named in the output, never deleted from the data (sa-06's order: investigate, document, decide)",
    "Print ONE aligned comparison table — a row per statistic, a column per courier — including the fence values, the count of flagged values, and the count of runs over the 45-minute SLA refund line",
    "End with a verdict line: which courier you would sign, in sentences that name the centre (the medians), the spread (IQR and sd) and the tail (flagged and over-SLA counts) — a winner without those three is not a readout",
    "Pure standard library, deterministic output: the program must print exactly the same page every time it runs",
  ],
  steps: [
    "Write the portrait helper: sort the list, then compute n, the median (average the middle pair when n is even), Q1 and Q3 as the medians of the two halves, the five-number tuple, the IQR, both fences, and the list of values beyond the fences",
    "Add the fair-share pair — mean and sample sd — with statistics.mean and statistics.stdev, or hand-roll sa-05's recipe (squared deviations ÷ (n − 1), then the square root) if you want the practice",
    "Build the aligned table: a header row naming the couriers, then one row per statistic — n, mean, median, sd, min, Q1, Q3, max, IQR, both fences, the flagged count, and the over-45 count — using f-string widths so the columns line up",
    "Print the named outliers under the table (SwiftEx has three; ParcLine has none — check that your fences agree), so the meeting sees the specific runs the flags refer to",
    "Compute the verdict from the portraits, not from memory: the medians are within half a minute of each other, but the IQRs and sds are not, and only one courier has SLA-refund runs — write the sentence that says so, and check it against the expected output",
    "Run the program twice and confirm the page is identical both times; then hand-check one fold (Q1) and one fence by hand against the sorted list — the machine checked your arithmetic all part long, and the readout is where you return the favour",
  ],
  starter:
    "import statistics\n\n# one representative Tuesday, delivery times in minutes (sorted for your convenience)\nSWIFT = [15, 16, 17, 17, 18, 18, 19, 19, 20, 20, 21, 21, 22, 22, 23, 23, 24, 24, 25, 25,\n         26, 26, 27, 28, 29, 30, 31, 32, 33, 35, 37, 39, 41, 44, 47, 52, 58, 64, 72, 86]\nPARC = [21, 22, 22, 22, 23, 23, 23, 23, 24, 24, 24, 24, 24, 25, 25, 25, 25, 25, 26, 26,\n        26, 26, 27, 27, 27, 27, 28, 28, 28, 29, 29, 30, 30, 31, 31, 32, 32, 33, 33, 34]\n\n# TODO 1: portrait(xs) -> n, mean, median, five-number summary, sd, IQR, both fences,\n#         and the list of values beyond the fences (quartiles: median of halves, sa-04)\n# TODO 2: build ONE aligned comparison table -- a row per statistic, a column per courier\n# TODO 3: add the fence values, the flagged values by name, and the count of runs over\n#         the 45-minute SLA refund line\n# TODO 4: print the verdict: which courier to sign -- centre, spread and tail all named\n",
  solution:
    "import statistics\n\n# one representative Tuesday, delivery times in minutes\nSWIFT = [15, 16, 17, 17, 18, 18, 19, 19, 20, 20, 21, 21, 22, 22, 23, 23, 24, 24, 25, 25,\n         26, 26, 27, 28, 29, 30, 31, 32, 33, 35, 37, 39, 41, 44, 47, 52, 58, 64, 72, 86]\nPARC = [21, 22, 22, 22, 23, 23, 23, 23, 24, 24, 24, 24, 24, 25, 25, 25, 25, 25, 26, 26,\n        26, 26, 27, 27, 27, 27, 28, 28, 28, 29, 29, 30, 30, 31, 31, 32, 32, 33, 33, 34]\n\ndef portrait(xs):\n    xs = sorted(xs)\n    n = len(xs)\n    med = statistics.median(xs)\n    q1 = statistics.median(xs[:n // 2])\n    q3 = statistics.median(xs[n // 2:])\n    iqr = q3 - q1\n    lo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr\n    return {\"n\": n, \"mean\": statistics.mean(xs), \"median\": med, \"sd\": statistics.stdev(xs),\n            \"min\": xs[0], \"q1\": q1, \"q3\": q3, \"max\": xs[-1], \"iqr\": iqr, \"lo\": lo, \"hi\": hi,\n            \"flagged\": [x for x in xs if x < lo or x > hi]}\n\na, b = portrait(SWIFT), portrait(PARC)\nrows = [(\"n\", f\"{a['n']}\", f\"{b['n']}\"),\n        (\"mean (min)\", f\"{a['mean']:.2f}\", f\"{b['mean']:.2f}\"),\n        (\"median (min)\", f\"{a['median']:.1f}\", f\"{b['median']:.1f}\"),\n        (\"sd (min)\", f\"{a['sd']:.2f}\", f\"{b['sd']:.2f}\"),\n        (\"min\", f\"{a['min']}\", f\"{b['min']}\"),\n        (\"Q1\", f\"{a['q1']:.1f}\", f\"{b['q1']:.1f}\"),\n        (\"Q3\", f\"{a['q3']:.1f}\", f\"{b['q3']:.1f}\"),\n        (\"max\", f\"{a['max']}\", f\"{b['max']}\"),\n        (\"IQR\", f\"{a['iqr']:.1f}\", f\"{b['iqr']:.1f}\"),\n        (\"lower fence\", f\"{a['lo']:.1f}\", f\"{b['lo']:.1f}\"),\n        (\"upper fence\", f\"{a['hi']:.1f}\", f\"{b['hi']:.1f}\"),\n        (\"beyond fences\", f\"{len(a['flagged'])}\", f\"{len(b['flagged'])}\"),\n        (\"runs over 45 min (SLA)\", f\"{sum(1 for x in SWIFT if x > 45)}\", f\"{sum(1 for x in PARC if x > 45)}\")]\nprint(\"WORKSHOP A - THE ONE-PAGE DATA PORTRAIT (courier renewal, one Tuesday, minutes)\")\nprint(f\"{'':24}{'SwiftEx':>10}{'ParcLine':>10}\")\nfor label, va, vb in rows:\n    print(f\"{label:24}{va:>10}{vb:>10}\")\nprint()\nprint(f\"flagged beyond fences: SwiftEx {a['flagged']}, ParcLine {b['flagged']}\")\nprint(\"VERDICT: sign ParcLine.\")\nprint(f\"Centre: medians are a wash ({a['median']:.1f} vs {b['median']:.1f} min, SwiftEx barely faster).\")\nprint(f\"Spread: ParcLine's middle half is {a['iqr'] / b['iqr']:.1f}x tighter (IQR {a['iqr']:.1f} vs {b['iqr']:.1f}) and its sd {a['sd'] / b['sd']:.1f}x smaller.\")\nprint(f\"Shape: both right-skewed, but SwiftEx owns every fence-breaker and all 6 SLA refunds --\")\nprint(\"its tail is a weekly habit, not an accident. Speed you can promise beats speed you can't.\")",
  expectedOutput:
    "WORKSHOP A - THE ONE-PAGE DATA PORTRAIT (courier renewal, one Tuesday, minutes)\n                           SwiftEx  ParcLine\nn                               40        40\nmean (min)                   31.15     26.60\nmedian (min)                  25.5      26.0\nsd (min)                     16.09      3.47\nmin                             15        21\nQ1                            20.5      24.0\nQ3                            36.0      29.0\nmax                             86        34\nIQR                           15.5       5.0\nlower fence                   -2.8      16.5\nupper fence                   59.2      36.5\nbeyond fences                    3         0\nruns over 45 min (SLA)           6         0\n\nflagged beyond fences: SwiftEx [64, 72, 86], ParcLine []\nVERDICT: sign ParcLine.\nCentre: medians are a wash (25.5 vs 26.0 min, SwiftEx barely faster).\nSpread: ParcLine's middle half is 3.1x tighter (IQR 15.5 vs 5.0) and its sd 4.6x smaller.\nShape: both right-skewed, but SwiftEx owns every fence-breaker and all 6 SLA refunds --\nits tail is a weekly habit, not an accident. Speed you can promise beats speed you can't.",
  concepts: [
    "five-number summary (median of halves)",
    "mean vs median on right-skewed times",
    "sample standard deviation",
    "1.5 × IQR fences and flagged outliers",
    "two-group comparison on one scale",
    "the honest readout sentence",
  ],
};
