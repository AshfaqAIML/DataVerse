/**
 * PART D — TESTING AND RELATIONSHIPS, fragment 5 (chunk SC-D5): lessons
 * sd-09 (Reading a Regression Honestly) and sd-10 (Multiple Regression).
 *
 * sd-09 judges the line sd-08 fitted: the residual plot as the model's
 * confession (bends say curvature, funnels say unequal spread), the four
 * quiet promises read off it, extrapolation past the data's edge priced on
 * the 40-km airport leg, and R² worship demolished twice — a bent
 * ad-spend cloud wearing R² = 0.90, and the airport leg RAISING R² to
 * 0.978 while dragging the slope from 1.00 to 1.68 min/km away from the
 * six in-town deliveries it was hired to describe.
 *
 * sd-10 mechanizes sd-07's cure: the partial slope is 'holding fixed' with
 * arithmetic attached. On a 4-run dispatch dataset (km + stops) the
 * 2-predictor normal equations are solved by hand with clean integers
 * (b₀ = 10, b₁ = 1 min/km, b₂ = 4 min/stop), the pooled slope 1.40 is
 * decomposed exactly as 1.00 + 4.00 × 0.10 (the confounder's path: each
 * extra km carries 0.1 extra stops), and collinearity is shown for what
 * it is — a seesaw the data cannot balance: across seeds b₁ swings
 * 0.71–1.12 while b₁ + 2b₂ = 1.80 and every prediction holds still.
 *
 * Every Python output below is the real stdout of the snippet, produced by
 * running it on CPython (chunk-protocol amendment to the master brief).
 */
import type { StatLesson } from "@/lib/statscourse/types";
import { flowDiagram } from "@/lib/mathcourse/svgfig";

export const fragD5: StatLesson[] = [
    // =========================================================================
    // sd-09 — READING A REGRESSION HONESTLY
    // =========================================================================
    {
      slug: "sd-09",
      title: "Reading a Regression Honestly",
      minutes: 30,
      summary:
        "A fitted line gets one job: swallow the pattern and leave the leftovers patternless. The residual plot is where it confesses — bends mean curvature, funnels mean unequal spread, long same-sign runs mean the line missed something systematic. Extrapolation past the data's edge prices on the 40-km airport leg, leverage and influence settle by fit-remove-compare, and R² worship falls twice: a bent cloud wearing R² = 0.90, and a dragged line whose R² ROSE to 0.978.",
      objectives: [
        "Read a residual plot as the model's confession: name the bend (curvature), the funnel (unequal spread), and the clean scatter that lets a line pass",
        "State the four quiet promises of least squares in plain words — straight-line form, independent misses, equal spread, roughly normal residuals — and say where each is checked",
        "Explain why extrapolation past the data's edge is a guess wearing an equation, and price it on the 40-km airport leg (quoted 50 min, actual 74)",
        "Apply fit-remove-compare to a high-leverage point, and report both lines instead of silently deleting data or silently trusting the dragged fit",
        "Demolish R² worship: a high R² decorates bent clouds and dragged lines alike — tightness is not truth",
      ],
      prerequisites: ["sd-08"],

      analogy: {
        scene:
          "Two teachers mark the same multiple-choice exam against the same answer key. The first flips through counting ticks and crosses and files the score: 78%. The second pushes the score aside and lays the crossed-out questions out in order on the desk. Half of them are wrong answers to questions 11 through 15 — the word-problem chapter — while the arithmetic chapter is nearly clean. That is not a student who slips at random; that is a student who never learned one chapter, and no single number was ever going to say so. The pattern of the misses is the diagnosis. A scatter of crosses spread evenly across every chapter is just being human; a block of crosses in one place is a syllabus with a hole in it, and the second teacher knows exactly what to reteach on Monday.",
        bridge:
          "A regression line is the answer key, and its residuals are the crosses. The line's whole job is to swallow the pattern and leave leftovers that look like careless slips — if the leftovers instead form blocks, bows or funnels, the model has a chapter it never learned. This lesson is the teacher who lays the misses out in order: the residual plot, the four promises it audits, the edge of the data it refuses to cross, and the far points that steer the whole line while the R² stands there applauding.",
      },

      intuition: [
        "Yesterday's line looked finished: ŷ = 10 + 1.0·x, through the centre of gravity, misses summing to zero. Today comes the audit. Take each delivery's miss — how many minutes the line was wrong by — and plot those misses against distance, in order. That picture is the model's confession. The line had exactly one job: swallow the pattern and leave leftovers that look like careless slips, random scatters with no shape of their own. If the leftovers have a shape — if they bow like a rainbow, or fan out like a funnel, or run negative for a stretch then positive for a stretch — the model left a chapter unlearned, and the shape tells you which one. The line's score (R² = 0.71) never mentions it; the misses do.",
        "In delivery terms, the four quiet promises. Form: kilometres and minutes really do travel in a straight line — one rate for every distance, not one rate in town and another on the highway; a bow of misses says the rate changes and the line averaged across it. Independence: the misses don't pass messages along the rows — Tuesday's miss tells you nothing about Wednesday's; a zigzag with rhythm says order matters (a traffic wave the line ignored). Equal spread: the misses' width is the same at 2 km as at 12 — a funnel says long runs are wilder than short ones, and a single ±3-minute quote for everything is fiction. And roughly normal residuals: no runaway tails, which is the promise the interval arithmetic leans on. Here is the honest footnote: with six dots, almost none of this is checkable. The promises are not a gate you pass once — they are a commitment to re-audit every time the data grows.",
        "The edge of the data is a cliff. The six deliveries run 2 to 12 km, and inside that range the line has standing: it was born there. At 40 km — the airport leg — it is a guess wearing an equation. Nothing in six in-town dots ever tested the world of airport runs: the highway stretch, the cargo check, the toll plaza at 8 a.m. The line quotes 50 minutes; the run takes 74. That 24-minute miss is not the line's failure — it is the analyst's, for asking a question outside the only territory the data ever surveyed. And the mirror trap is worse: the airport leg, if you ADD it to the data, drags the slope from 1.00 to 1.68 min/km — one far point steers the whole line, because least squares gives far-x points a long lever arm. The honest procedure is always the same three moves: fit, remove, compare — then report both lines and say why they differ. Never silently delete real data; never silently trust the dragged fit either.",
        "And R² — the number everyone quotes first — measures tightness, not truth. Watch it fail twice. A saturating ad-spend cloud (sign-ups flattening as spend rises) wears a straight line with R² = 0.90, and the line is still dishonest: its misses run negative, positive, negative in blocks — the bow of a curve pressed into a ruler — so the line under-predicts the middle and over-promises at both ends. And the airport leg RAISES the six deliveries' R² from 0.714 to 0.978 while dragging the line away from every in-town run it was hired to describe. A high R² is a good sign about how tightly SOMETHING fits the dots — and it will happily decorate a bent line, a dragged line, a line predicting the past from the future. The residual plot is the audit; R² is the brochure.",
      ],

      terminology: [
        {
          term: "Residual",
          symbol: "e = y − ŷ",
          plain: "the miss: how far off the line was on this particular dot — actual minus predicted.",
          formal:
            "The difference between the observed response and the fitted value, eᵢ = yᵢ − (b₀ + b₁xᵢ). Residuals sum to zero by construction (the mean-point anchor from sd-08) and are the raw material of every diagnostic in this lesson.",
        },
        {
          term: "Residual plot",
          plain: "the model's confession: the misses plotted against x (or against the predictions), where shapes mean broken promises.",
          formal:
            "A scatterplot of residuals eᵢ against the predictor (or fitted values ŷᵢ). A shapeless vertical band supports the line; a bow indicates curvature (violated form), a fan indicates unequal spread, rhythm or runs indicate order effects (violated independence), and runaway tails threaten the normality the interval arithmetic leans on.",
        },
        {
          term: "Residual standard error",
          symbol: "sₑ",
          plain: "the typical size of a miss — the line's honest plus-or-minus inside the data's range.",
          formal:
            "sₑ = √(SSE ÷ (n − 2)) for a line: the square root of the averaged squared residual, with two degrees of freedom spent because the same n dots estimated both b₀ and b₁. The honest plus-or-minus to quote on predictions — and the quantity that widens if the promises break.",
        },
        {
          term: "Leverage",
          plain: "a far-from-average x gives a dot a long lever arm — it steers the line mechanically, miss or no miss.",
          formal:
            "The mechanical pull a point exerts by sitting far from x̄: the fitted line is forced to pass near it because squared distance grows with the lever arm. A high-leverage point with a small miss does little; one with a big miss changes the fit — which is the next term's business.",
        },
        {
          term: "Influence",
          plain: "leverage × misfit: how much the line actually moves when this dot is in the file.",
          formal:
            "The realized effect of a point on the fitted coefficients, combining its leverage with its residual. The operational test is fit, remove, compare: refit without the point and measure how much b₀, b₁ and the predictions move. Standard tooling automates this (Cook's distance is the classic one-number version).",
        },
        {
          term: "Extrapolation",
          plain: "asking the line about x's it never saw — a guess wearing an equation.",
          formal:
            "Predicting ŷ at x values outside the observed range of the predictor. The fit carries no information about behaviour beyond the data's edge, and error there is unbounded and unpriced by sₑ: the 40-km airport leg quoted at 50 minutes against an actual 74.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "regression",
          title: "The regression lab: drag a point far out and watch the line obey it",
        },
        {
          kind: "mlviz",
          vizId: "residuals",
          title: "The residual plot, live: curvature, funnels and outliers — switch the pathology and watch the same audit this lesson teaches",
        },
        {
          kind: "mlviz",
          vizId: "linear-regression",
          title: "Least squares from the inside: the line, the residual drops, and R² recomputed on every change",
        },
        {
          kind: "figure",
          spec: {
            svg: flowDiagram([
              "Form: the cloud hugs a straight line — residuals show no bow",
              "Independence: the misses pass no messages along the rows",
              "Equal spread: the misses' width stays the same at every x",
              "Roughly normal residuals: no runaway tails, so intervals behave",
            ]),
            caption:
              "The four quiet promises a least-squares line makes, and where each is audited: the residual plot. A bow breaks the first, rhythm breaks the second, a funnel breaks the third, tails break the fourth. The honest footnote from the intuition stands: at n = 6 almost none of this is checkable — these are commitments to re-audit as the data grows, not boxes to tick once.",
            alt: "A vertical flow diagram of the four regression assumptions: straight-line form checked by looking for bows in the residuals; independence checked by looking for rhythm or runs; equal spread checked by looking for funnels; roughly normal residuals checked for runaway tails.",
          },
        },
      ],

      derivation: {
        title: "The sd-08 fit, judged: residuals computed and read",
        intro:
          "Yesterday's derivation fitted the line; today's audits it. The six deliveries, the same ŷ = 10 + 1.0·x, and one new column: the miss. Every number below comes from the fit you already own — the audit is three computations and one honest look.",
        steps: [
          {
            do: "Recall the fit and its guarantee: ŷ = 10 + 1.0·x through (x̄, ȳ) = (7, 17), squared misses totalling SSE = 28.",
            math: "ŷ = 10 + 1.0·x   ·   Σeᵢ = 0 (the anchor's promise)   ·   SSE = 28",
            why: "The residuals sum to zero by construction — sd-08's mean-point anchor — so zero-total is a property of the fit, not evidence of health. Shape is the evidence.",
          },
          {
            do: "Compute each miss: actual minus predicted, at every x.",
            math: "e = +1, −3, +3, −2, +2, −1   (at x = 2, 4, 6, 8, 10, 12)",
            why: "Six misses, summing to +0: three high, three low, none larger than 3 minutes on a line whose typical quote is 17.",
          },
          {
            do: "Size the typical miss: the residual standard error, with n − 2 because the same six dots paid for two coefficients.",
            math: "sₑ = √(SSE ÷ (n − 2)) = √(28 ÷ 4) = 2.65 min",
            why: "The honest plus-or-minus on in-range predictions: quote 17 minutes at 7 km, expect to be wrong by about ±2.65. Every prediction interval in the regression world grows from this number.",
          },
          {
            do: "Standardize the misses so runaway tails stand out: each residual in units of sₑ.",
            math: "e ÷ sₑ = ±0.38, ±1.13, ±0.76 — all inside ±2",
            why: "A miss bigger than about 2–3 sₑ is a tail worth interrogating (Part A's z-outlier habit, repurposed). Nothing here comes close; the six-dot fit has no runaway.",
          },
          {
            do: "Plot in words: the misses against x, and read the shape.",
            math: "signs + − + − + − (no same-sign run of length 2) · magnitudes 1–3 min at every x (no funnel)",
            why: "No bow: a bend would show as a block of same-signed misses at one end or the middle. No funnel: the misses stay the same width at 2 km and at 12. At this size nothing more is honestly checkable — the verdict is 'clean, keep auditing'.",
          },
        ],
        result:
          "The audit passes: residuals +1, −3, +3, −2, +2, −1, interleaved signs with no bow and no funnel, all within ±1.13 sₑ of zero with sₑ = 2.65 min. The line's confession is 'the straight line honestly describes these six dots, inside 2–12 km, ±2.65 minutes.' Everything this lesson warns about — bows, funnels, far points, the cliff at the edge — is what happens to bigger, realer datasets.",
      },

      examples: [
        {
          title: "Example 1 — R² worship, demolished: the saturating ad-spend cloud",
          problem:
            "A growth analyst fits sign-ups on weekly ad spend ($1,000s) across eight weeks: spend 0–7, sign-ups 5, 25, 43, 56, 65, 71, 74, 76. The software prints ŷ = 17.08 + 9.94x with R² = 0.90, and the analyst proposes doubling spend to 14, 'projecting +69 sign-ups'. Audit the fit and write the honest reply.",
          steps: [
            { do: "Start from the brochure: the fit and its R².", math: "ŷ = 17.08 + 9.94x   ·   R² = 0.897" },
            { do: "Compute the misses: actual minus predicted, in spend order.", math: "e = −12.1, −2.0, +6.0, +9.1, +8.2, +4.2, −2.7, −10.7" },
            { do: "Count sign runs: − − | + + + + | − −  — three blocks where random scatter averages about five runs in eight misses.", math: "3 sign runs (expected ≈ 5): a BOW, not noise" },
            { do: "Name the shape: the line under-predicts the middle and over-predicts both ends — the signature of a curve pressed into a ruler.", math: "saturation: each extra $1k buys fewer sign-ups than the last" },
            { do: "The projection, judged: at spend 14 the line is extrapolating PAST the edge (data ends at 7) on top of a bent fit.", math: "two broken promises at once: form and range" },
          ],
          answer:
            "R² = 0.90 is true and beside the point: the residual plot confesses a bow (− − | + + + + | − −), the signature of saturation — each extra thousand buys fewer sign-ups than the last, and a straight line cannot say that. The projection to spend 14 stacks a second sin on the first: extrapolation past the 7k edge on a fit that already missed by 11 sign-ups inside the range it saw. The honest reply: 'the trend is real and flattening; the linear model over-promises at both ends; and spending 14 is a question this data cannot answer. Report the curve, quote ±8.9 sign-ups (sₑ) even in-range, and pilot the higher spend before promising it.'",
          check: {
            code: "spend = [0, 1, 2, 3, 4, 5, 6, 7]\nsignups = [5, 25, 43, 56, 65, 71, 74, 76]\nn = len(spend)\nxb, yb = sum(spend) / n, sum(signups) / n\nsxy = sum((x - xb) * (y - yb) for x, y in zip(spend, signups))\nsxx = sum((x - xb) ** 2 for x in spend)\nb1, b0 = sxy / sxx, yb - (sxy / sxx) * xb\nresid = [y - (b0 + b1 * x) for x, y in zip(spend, signups)]\nsse = sum(e * e for e in resid)\nsst = sum((y - yb) ** 2 for y in signups)\nruns, cur = 0, 0\nfor e in resid:\n    sign = 1 if e > 0 else -1\n    runs += sign != cur\n    cur = sign\nprint(f\"line: yhat = {b0:.2f} + {b1:.2f} x    R^2 = {1 - sse / sst:.4f}\")\nprint(\"residuals:\", \" \".join(f\"{e:+.1f}\" for e in resid))\nprint(f\"sign runs: {runs} of 8 misses (random scatter averages about 5)\")\nprint(f\"residual SE: {(sse / (n - 2)) ** 0.5:.1f} sign-ups\")",
            output: "line: yhat = 17.08 + 9.94 x    R^2 = 0.8974\nresiduals: -12.1 -2.0 +6.0 +9.1 +8.2 +4.2 -2.7 -10.7\nsign runs: 3 of 8 misses (random scatter averages about 5)\nresidual SE: 8.9 sign-ups",
            note: "The number that sank the proposal never appeared in the software's summary: three sign runs in eight misses is the bow, and 8.9 sign-ups is the honest plus-or-minus even INSIDE the range.",
          },
        },
        {
          title: "Example 2 — The airport leg: leverage, influence, and the R² that rose",
          problem:
            "The 40-km airport leg (actual 74 min) is added to the six-delivery file and the line refitted. (a) Compute both lines — six dots and seven. (b) Report the slope change, the R² change, and what happened to the 12-km in-town quote. (c) Write the honest report: which line serves which question, and why the rising R² proves nothing.",
          steps: [
            { do: "The six-dot line, from sd-08.", math: "ŷ = 10.00 + 1.00·x   ·   R² = 0.714" },
            { do: "The seven-dot line: one far point, one long lever arm.", math: "ŷ = 5.50 + 1.677·x   ·   R² = 0.978" },
            { do: "The damage report: slope, R², and the in-town quote.", math: "slope +67.7% (1.00 → 1.677) · R² UP (0.714 → 0.978) · 12-km quote 22.0 → 25.6 min (+3.6)" },
            { do: "The two questions, named: the seven-dot line is the better summary OF A WORLD WITH AIRPORT RUNS; the six-dot line is the only fit for in-town dispatch.", math: "40-km quote: six-only 50.0 (misses by 24) · seven-point 72.6 (misses by 1.4)" },
          ],
          answer:
            "Fit, remove, compare: the airport leg drags the slope from 1.00 to 1.677 min/km (+68%), lifts the 12-km in-town quote by 3.6 minutes, and RAISES R² to 0.978 — the far point is fitted almost perfectly because least squares gives it a long lever arm, so tightness improved while every in-town run it was hired to describe got a worse quote. The honest report carries both lines and names the territory: for airport runs (and anything past 12 km) the six-dot line is a 24-minute error; for in-town dispatch the seven-dot line quietly over-quotes every short run; and no single line serves a world that is really two regimes. Deleting the leg is not an option — it is real data; the dishonesty would be hiding that the file contains two kinds of delivery.",
          check: {
            code: "km6, min6 = [2, 4, 6, 8, 10, 12], [13, 11, 19, 16, 22, 21]\nkm7, min7 = km6 + [40], min6 + [74]\ndef fit(xs, ys):\n    n = len(xs)\n    xb, yb = sum(xs) / n, sum(ys) / n\n    sxy = sum((x - xb) * (y - yb) for x, y in zip(xs, ys))\n    sxx = sum((x - xb) ** 2 for x in xs)\n    sst = sum((y - yb) ** 2 for y in ys)\n    b1 = sxy / sxx\n    b0 = yb - b1 * xb\n    sse = sum((y - b0 - b1 * x) ** 2 for x, y in zip(xs, ys))\n    return b0, b1, 1 - sse / sst\nfor label, xs, ys in ((\"six\", km6, min6), (\"seven\", km7, min7)):\n    b0, b1, r2 = fit(xs, ys)\n    print(f\"{label:5s}: yhat = {b0:5.2f} + {b1:.3f} x   R^2 = {r2:.4f}\")\nb0a, b1a, _ = fit(km6, min6)\nb0b, b1b, _ = fit(km7, min7)\nprint(f\"slope change {(b1b - b1a) / b1a:+.1%}; 12-km quote {b0a + b1a * 12:.1f} -> {b0b + b1b * 12:.1f} min\")\nprint(f\"40-km quote: six-only {b0a + b1a * 40:.1f}, seven-point {b0b + b1b * 40:.1f}, actual 74\")",
            output: "six  : yhat = 10.00 + 1.000 x   R^2 = 0.7143\nseven: yhat =  5.50 + 1.677 x   R^2 = 0.9783\nslope change +67.7%; 12-km quote 22.0 -> 25.6 min\n40-km quote: six-only 50.0, seven-point 72.6, actual 74",
            note: "R² rose from 0.714 to 0.978 while the fit got worse for every in-town run: tightness is not truth, and the fit-remove-compare report — not the brochure number — is what a reviewer needs.",
          },
        },
      ],

      programming: {
        intro:
          "The teacher's desk, mechanized: fit the line, list every miss in order, count the sign runs, size the typical miss, and print the verdict in words. Eight lines of data, ten lines of audit — and the pattern that R² hid becomes the headline of the printout. This is the loop a careful analyst runs on every fitted line, in every tool, forever.",
        code: "spend = [0, 1, 2, 3, 4, 5, 6, 7]\nsignups = [5, 25, 43, 56, 65, 71, 74, 76]\nn = len(spend)\nxb, yb = sum(spend) / n, sum(signups) / n\nsxy = sum((x - xb) * (y - yb) for x, y in zip(spend, signups))\nsxx = sum((x - xb) ** 2 for x in spend)\nb1, b0 = sxy / sxx, yb - (sxy / sxx) * xb\nresid = [y - (b0 + b1 * x) for x, y in zip(spend, signups)]\nsse, sst = sum(e * e for e in resid), sum((y - yb) ** 2 for y in signups)\nruns, cur = 0, 0\nfor e in resid:\n    sign = 1 if e > 0 else -1\n    runs += sign != cur\n    cur = sign\nprint(f\"line: yhat = {b0:.2f} + {b1:.2f} x    R^2 = {1 - sse / sst:.4f}\")\nprint(\"residuals:\", \" \".join(f\"{e:+.1f}\" for e in resid))\nprint(f\"sign runs: {runs} of 8 misses (random scatter averages about 5)\")\nprint(\"verdict: high R^2, bent residuals -- the line under-predicts the middle,\")\nprint(\"         over-predicts both ends: a straight line cannot follow saturation.\")",
        output: "line: yhat = 17.08 + 9.94 x    R^2 = 0.8974\nresiduals: -12.1 -2.0 +6.0 +9.1 +8.2 +4.2 -2.7 -10.7\nsign runs: 3 of 8 misses (random scatter averages about 5)\nverdict: high R^2, bent residuals -- the line under-predicts the middle,\n         over-predicts both ends: a straight line cannot follow saturation.",
        explanation: [
          "The audit is four numbers the software does not print by default: the residual list in order (−12.1 … −10.7), the sign-run count (3, against an expectation near 5 for patternless misses), the bow it names, and the verdict line a stakeholder can read aloud.",
          "The sign-run logic is deliberately transparent: a bend shows up as blocks of same-signed misses, so counting direction changes is a curvature detector you can write from scratch — the same idea a correlation-of-residuals-on-x check automates at scale.",
          "Run this loop on yesterday's six deliveries and it passes (signs interleave, no funnel, sₑ = 2.65); run it here and it fails — the audit, not R², is what changed the decision.",
        ],
      },

      practiceConnection: {
        title: "Where the residual audit runs daily",
        body: [
          "Every serious regression workflow institutionalizes this lesson. Statistical tooling ships residual plots as a standard diagnostic pane because bows and funnels are the most common way a linear model lies politely; forecasting teams go further and audit residual ORDER — if yesterday's forecast miss predicts today's, the model is ignoring a rhythm, and inventory systems feel that as systematic over- and under-stocking weeks apart. The influence half is mechanized too: standard tools print a one-number influence measure per row (Cook's distance is the classic), so 'which rows are steering this fit' is a sorted column, not a manual refit.",
          "Model validation in machine learning is this lesson at population scale: train on one pile of data, then read the misses on a pile the model never saw, because residuals on training data flatter the fit (the model was free to memorize there). A/B and pricing teams apply the edge-of-the-data rule constantly — a demand curve fitted on prices between $9 and $19 says nothing honest about $29, exactly as the in-town line said nothing about the airport run. The habit being trained here is the professional's reflex: before quoting any model, ask what its misses look like, which rows steered it, and where its data ends.",
        ],
        usedBy: [
          "residual diagnostics in regression tooling",
          "forecast audits (residual autocorrelation checks)",
          "influence measures (fit-remove-compare, Cook's distance)",
          "held-out model validation",
        ],
      },

      exercises: [
        {
          id: "sd-09-e1",
          tier: "beginner",
          title: "Three residual plots, three diagnoses",
          prompt:
            "An analyst fits three lines and describes each residual plot: (A) the misses run −, −, −, +, +, + as x grows — all negative early, all positive late; (B) the misses stay within ±1 minute at low x but balloon to ±10 minutes at high x; (C) the misses interleave +, −, +, −, + with no visible shape. Match each plot to its diagnosis — curvature, unequal spread, or no complaint — and for each, write the one question the analyst should ask next.",
          hint: "What shape does each broken promise leave in the misses — a bow, a funnel, or nothing at all?",
          solution: {
            approach:
              "Translate each description into the promise it breaks: same-signed blocks are a bow (the rate changed along x), widening magnitude is a funnel (spread grows with x), and interleaved shapeless misses are what the line was supposed to leave behind.",
            steps: [
              { do: "Plot A: a block of negatives then a block of positives — the line is systematically low early and high late.", math: "A → curvature: the straight line averaged across a changing rate" },
              { do: "Plot B: same width early, ballooning late — the misses' spread grows with x.", math: "B → unequal spread: quotes at high x deserve wider error bars" },
              { do: "Plot C: interleaved signs, stable width — patternless leftovers.", math: "C → no complaint: the line swallowed the pattern as hired" },
            ],
            answer:
              "A is curvature: the next question is 'does the story contain a threshold or saturation — one rate early, another late?' (the ad-spend cloud's bow). B is unequal spread: the next question is 'how wild are large-x cases, and should predictions there carry wider uncertainty than sₑ alone?' C is a pass — shapeless, stable-width misses are exactly what an honest line leaves behind, so the audit moves on to the edge of the data and the far points.",
          },
        },
        {
          id: "sd-09-e2",
          tier: "intermediate",
          title: "Fit, remove, compare: the airport leg by hand",
          prompt:
            "The delivery file gains its 40-km airport leg (74 minutes). (a) Refit the line on all seven runs. (b) Report the slope change, the R² change, and the change in the 12-km in-town quote. (c) In three sentences, write the honest report a dispatcher needs: which line serves which territory, and what the rising R² does and does not prove.",
          hint: "The six-dot fit is ŷ = 10 + 1.0·x with R² = 0.714. The check code does the arithmetic — your job is the fit-remove-compare reading.",
          starter: "km, mins = [2, 4, 6, 8, 10, 12], [13, 11, 19, 16, 22, 21]\n# TODO: append the airport leg (40 km, 74 min), refit, and print slope, intercept, R^2\n# TODO: print the 12-km quote under both lines and the 40-km quote under both\n# TODO: compute the slope change and the R^2 change\n",
          solution: {
            approach:
              "Run the three moves on real numbers: fit with the point, fit without it, and put the differences in a sentence. The trap to avoid is treating the rising R² as a verdict — tightness improved because the far point got a long lever arm, not because the line got truer.",
            steps: [
              { do: "Fit, remove, compare: the seven-dot line against sd-08's six-dot line.", math: "six: ŷ = 10.00 + 1.000x, R² = 0.714 · seven: ŷ = 5.50 + 1.677x, R² = 0.978" },
              { do: "The damage report.", math: "slope +67.7% · R² up 0.264 · 12-km quote +3.6 min (22.0 → 25.6)" },
              { do: "The two territories: at 40 km the six-dot line misses by 24 minutes; the seven-dot line misses by 1.4 — but in town it over-quotes every run by minutes.", math: "40-km quotes: 50.0 vs 72.6, actual 74" },
            ],
            answer:
              "(a) Seven-dot line: ŷ = 5.50 + 1.677·x, R² = 0.978. (b) The slope jumps 68%, R² rises from 0.714 to 0.978, and the 12-km in-town quote rises from 22.0 to 25.6 minutes. (c) The honest report: the file now contains two regimes — in-town runs (2–12 km) and one airport run — and no single straight line serves both; the six-dot line is the in-town tool and a 24-minute error at the airport, the seven-dot line serves the airport territory and quietly over-quotes every short run. The rising R² proves nothing: the far point's long lever arm lets the fit pass nearly through it, so tightness improved while the line got worse for the runs it was originally hired to quote. Report both lines, name the regimes, and collect more airport runs before quoting that territory at all.",
            check: {
              code: "km6, min6 = [2, 4, 6, 8, 10, 12], [13, 11, 19, 16, 22, 21]\nkm7, min7 = km6 + [40], min6 + [74]\ndef fit(xs, ys):\n    n = len(xs)\n    xb, yb = sum(xs) / n, sum(ys) / n\n    sxy = sum((x - xb) * (y - yb) for x, y in zip(xs, ys))\n    sxx = sum((x - xb) ** 2 for x in xs)\n    b1 = sxy / sxx\n    sse = sum((y - b1 * x - (yb - b1 * xb)) ** 2 for x, y in zip(xs, ys))\n    sst = sum((y - yb) ** 2 for y in ys)\n    return yb - b1 * xb, b1, 1 - sse / sst\nfor label, xs, ys in ((\"six\", km6, min6), (\"seven\", km7, min7)):\n    b0, b1, r2 = fit(xs, ys)\n    print(f\"{label:5s}: yhat = {b0:5.2f} + {b1:.3f} x   R^2 = {r2:.4f}\")\nb0a, b1a, _ = fit(km6, min6)\nb0b, b1b, _ = fit(km7, min7)\nprint(f\"slope {(b1b - b1a) / b1a:+.1%}; 12-km quote {b0a + b1a * 12:.1f} -> {b0b + b1b * 12:.1f} min\")\nprint(f\"40-km quote: six-only {b0a + b1a * 40:.1f}, seven-point {b0b + b1b * 40:.1f}, actual 74\")",
              output: "six  : yhat = 10.00 + 1.000 x   R^2 = 0.7143\nseven: yhat =  5.50 + 1.677 x   R^2 = 0.9783\nslope +67.7%; 12-km quote 22.0 -> 25.6 min\n40-km quote: six-only 50.0, seven-point 72.6, actual 74",
            },
          },
        },
        {
          id: "sd-09-e3",
          tier: "advanced",
          title: "Price the bow: two half-lines against one straight line",
          prompt:
            "Back on the ad-spend data (spend 0–7 thousand, sign-ups 5, 25, 43, 56, 65, 71, 74, 76): (a) fit the single straight line and report its slope and R². (b) Fit separate lines to the first half (spend 0–3) and the second half (spend 4–7) and report both slopes. (c) Use the three slopes to quantify the saturation in one sentence a CMO can repeat, and write the honest verdict on 'doubling spend to 14 buys +69 sign-ups'.",
          hint: "If the cloud were truly straight, the two half-slopes would agree with each other and with the whole-line slope. Watch what they do instead.",
          starter: "spend = [0, 1, 2, 3, 4, 5, 6, 7]\nsignups = [5, 25, 43, 56, 65, 71, 74, 76]\n# TODO: fit the full line; then fit halves spend[:4] and spend[4:] separately\n# TODO: print the three slopes (sign-ups per extra $1k) and the full-line R^2\n",
          solution: {
            approach:
              "The half-slopes are curvature made arithmetic: on a straight cloud, the halves agree; on a saturating one, the early slope towers over the late slope, and their gap IS the missing chapter the residual bow was hinting at.",
            steps: [
              { do: "The whole-line fit: one slope averaged across a bending world.", math: "ŷ = 17.08 + 9.94x   ·   R² = 0.897" },
              { do: "The early half (spend 0–3): where the curve is steepest.", math: "slope = 17.1 sign-ups per extra $1k" },
              { do: "The late half (spend 4–7): where the curve is flattening.", math: "slope = 3.6 sign-ups per extra $1k" },
              { do: "The honest sentence and the verdict on the projection.", math: "17.1 → 3.6: the marginal sign-up per $1k fell by 79% inside the observed range — and spend 14 is past the edge on top of it" },
            ],
            answer:
              "(a) ŷ = 17.08 + 9.94x with R² = 0.897 — a healthy-looking average over a bending world. (b) Early half: 17.1 sign-ups per extra $1k; late half: 3.6 — a 79% collapse in the marginal return, measured inside a range where the straight line pretended one rate ruled throughout. (c) The CMO sentence: 'the first thousands bought five times more sign-ups than the last thousands, and the flattening is still accelerating — so the honest expectation for doubling spend is nowhere near +69.' The projection fails twice over: it quotes a slope the data outgrew, at a spend (14) past the 7k edge where even the honest shape is unknown. The pilot study — spend 8 or 9 and measure — prices the answer instead of guessing it.",
            check: {
              code: "spend = [0, 1, 2, 3, 4, 5, 6, 7]\nsignups = [5, 25, 43, 56, 65, 71, 74, 76]\ndef fit(xs, ys):\n    n = len(xs)\n    xb, yb = sum(xs) / n, sum(ys) / n\n    sxy = sum((x - xb) * (y - yb) for x, y in zip(xs, ys))\n    sxx = sum((x - xb) ** 2 for x in xs)\n    b1 = sxy / sxx\n    sse = sum((y - b1 * x - (yb - b1 * xb)) ** 2 for x, y in zip(xs, ys))\n    sst = sum((y - yb) ** 2 for y in ys)\n    return yb - b1 * xb, b1, 1 - sse / sst\n_, b1_full, r2 = fit(spend, signups)\n_, b1_early, _ = fit(spend[:4], signups[:4])\n_, b1_late, _ = fit(spend[4:], signups[4:])\nprint(f\"full line: slope {b1_full:.1f} sign-ups per extra $1k   (R^2 = {r2:.3f})\")\nprint(f\"early half (spend 0-3): slope {b1_early:.1f} per extra $1k\")\nprint(f\"late half  (spend 4-7): slope {b1_late:.1f} per extra $1k\")\nprint(f\"marginal return fell {(b1_early - b1_late) / b1_early:.0%} from early to late inside the range\")",
              output: "full line: slope 9.9 sign-ups per extra $1k   (R^2 = 0.897)\nearly half (spend 0-3): slope 17.1 per extra $1k\nlate half  (spend 4-7): slope 3.6 per extra $1k\nmarginal return fell 79% from early to late inside the range",
            },
          },
        },
      ],

      quiz: [
        {
          id: "sd-09-q1",
          prompt:
            "A line's residual plot shows misses running −, −, −, +, +, + as x increases. What is the plot telling you?",
          options: [
            "Nothing — residuals are supposed to be negative sometimes and positive other times",
            "The line contains a bow: the relationship curves, and one straight rate is averaging across two regimes — curvature the model must handle, not noise",
            "The outliers should be deleted so the remaining residuals look cleaner",
            "The R² must be too low; recompute it and the pattern will disappear",
          ],
          correctIndex: 1,
          explanation:
            "Same-signed blocks are the bend's signature: the line sits systematically low on one stretch and high on another, which random misses almost never do (random scatter of 8 averages about 5 sign runs; the bow delivered 3). Deleting the 'outliers' would hide the model's one honest confession, and no recomputed R² removes a shape — the ad-spend cloud kept its R² = 0.90 and its bow at the same time.",
        },
        {
          id: "sd-09-q2",
          prompt:
            "One high-leverage point (the 40-km airport leg) dragged the delivery line's slope from 1.00 to 1.68 min/km. What is the honest procedure?",
          options: [
            "Trust the new line — more data is more truth, and R² rose from 0.71 to 0.98",
            "Delete the point — any point that changes the fit this much is an outlier by definition",
            "Fit, remove, compare: report both lines, name the two territories they serve, and collect more data in the far region before quoting it",
            "Average the two slopes and use the middle line for everything",
          ],
          correctIndex: 2,
          explanation:
            "Fit-remove-compare is the discipline: the leg is real data (deleting it silently hides that airport runs exist), the dragged line is real too (it serves the airport territory, where the old line was a 24-minute error). The file contains two regimes; the honest report says so — and averaging the slopes produces a line that serves neither territory. The rising R² proves tightness, not truth.",
        },
        {
          id: "sd-09-q3",
          prompt:
            "Two models have the same R² = 0.95 on their own data. What can you conclude about their honesty?",
          options: [
            "Both models are honest — 0.95 is a passing grade",
            "R² measures tightness of fit, not honesty: one could be a straight line on a truly straight cloud and the other a straight line bolted onto a saturating curve — only the residual plots decide",
            "Neither model can be trusted without a p-value",
            "The model with the higher R² on NEW data is the honest one — same number, same meaning",
          ],
          correctIndex: 1,
          explanation:
            "R² is a brochure number: it decorates whatever line you fitted, including a bent cloud (the ad-spend fit: R² = 0.90 with a visible bow) and a dragged line (the airport fit: R² = 0.978 while in-town quotes worsened). The residual audit — shapes, runs, funnels, edge of the data, steering points — is what separates an honest 0.95 from a decorated one.",
        },
      ],

      misconceptions: [
        {
          myth: "R² = 0.95 means the model is right.",
          why: "It is the headline number in every summary printout, so it reads like a grade on the model's truth.",
          reality:
            "R² measures tightness, not truth: a bent ad-spend cloud wore R² = 0.90 under a wrong line, and the airport leg RAISED the delivery fit's R² to 0.978 while dragging it away from the runs it was hired to quote. The residual plot is the audit; R² is the brochure.",
        },
        {
          myth: "A big residual flags an outlier that should be removed.",
          why: "A 24-minute miss on the airport leg looks exactly like a data error, and 'cleaning' it feels responsible.",
          reality:
            "The airport leg's miss was the truth: airport runs really are different, and the far point was the only data that said so. The procedure is fit-remove-compare and a named report — never silent deletion, and never silent trust in the dragged fit either.",
        },
        {
          myth: "The fitted line can quote any x you hand it.",
          why: "The equation accepts any number, so the software prints a prediction — it looks like the model is answering.",
          reality:
            "Inside 2–12 km the delivery line has standing: it was born in that range. At 40 km it is a guess wearing an equation — nothing in six in-town dots ever tested the highway, the cargo check, or the toll plaza — and the 50-minute quote met a 74-minute reality. The data's edge is the line's edge.",
        },
      ],

      takeaways: [
        "The residual plot is the model's confession: bows mean curvature, funnels mean unequal spread, rhythm means order effects — patternless misses are the line passing its audit.",
        "The four quiet promises — straight form, independent misses, equal spread, roughly normal residuals — are commitments to re-audit as data grows, not boxes to tick at n = 6.",
        "The residual standard error sₑ = √(SSE ÷ (n − 2)) is the honest plus-or-minus on in-range predictions; two coefficients were paid for from the same n dots.",
        "Far-x points carry long lever arms: fit, remove, compare — then report both lines and name the territories, because deleting real data and trusting dragged fits are the same sin in opposite clothes.",
        "R² measures tightness, not truth: it will decorate a bent line and a dragged line as happily as an honest one — the misses decide, not the brochure.",
      ],
    },

    // =========================================================================
    // sd-10 — MULTIPLE REGRESSION
    // =========================================================================
    {
      slug: "sd-10",
      title: "Multiple Regression",
      minutes: 35,
      summary:
        "One line, many dials: ŷ = b₀ + b₁x₁ + b₂x₂ + …, where every coefficient reads 'holding the others fixed' — sd-07's confounder cure with arithmetic attached. The two-predictor normal equations are solved by hand on four dispatch runs (clean integers: 10 min base, 1 min per km, 4 min per stop), the pooled slope 1.40 is decomposed exactly as 1.00 + 4.00 × 0.10, and collinearity appears for what it is — a seesaw the data cannot balance: slopes swing while the combination they share and every prediction hold still.",
      objectives: [
        "Read a multiple-regression coefficient as a held-fixed comparison — and say precisely which different question the SIMPLE slope answers instead",
        "Solve the two-predictor normal equations by hand on a small dataset, naming the three balance conditions the equations encode",
        "Decompose a pooled slope into partial slope plus confounder path (1.40 = 1.00 + 4.00 × 0.10) and connect the arithmetic to Simpson's cure from sd-07",
        "Recognize collinearity from swingy coefficients with a pinned combination and stable predictions, and choose the honest response for each goal",
        "Separate prediction from explanation as modelling goals — why R²'s appetite rewards column-stacking while honest slopes demand design",
      ],
      prerequisites: ["sd-09"],

      analogy: {
        scene:
          "Two friends compare electricity bills: one pays visibly more per month, and the flat argument starts — is it the bigger house, or the home-office air conditioner humming through every afternoon? Comparing whole bills settles nothing, because the big house ALSO belongs to the AC owner; the two causes travel together. The clean comparisons are matched ones: find two houses of the same size where one runs the AC and one does not — that gap is the AC's true cost. Find two houses with identical AC habits but different sizes — that gap is the size effect. Nobody in the argument is confused about the logic; the only problem is that perfectly matched houses barely exist. The bills everyone wants to split are the whole point, and matching is how you split them.",
        bridge:
          "Multiple regression is matched comparison by arithmetic. Each coefficient is a comparison at fixed values of the other predictors — 'houses of the same size' — fitted all at once, so it works even when no two rows match exactly. The phrase 'holding fixed' is not a disclaimer; it is the entire product. And the lesson's second half is the trap the metaphor predicts: when size and AC hours move together in your data (big houses run more AC), no arithmetic, however elegant, can cleanly split their bills — that is collinearity, and it has an honest name and an honest response.",
      },

      intuition: [
        "The dispatch desk has quietly known all along that its world has two dials. Runs differ in kilometres AND in stops — and the sd-08 line, blind to stops, charged everything to distance. The multiple-regression model writes what the desk actually believes: ŷ = b₀ + b₁·km + b₂·stops. Fitted on four runs, it comes back with suspiciously clean numbers: 10 minutes of base time, 1 minute per kilometre, 4 minutes per stop. Now read b₁ the way the contract demands: 'among runs with the SAME number of stops, each extra kilometre costs 1 minute.' That is a held-fixed comparison — the matched houses of the analogy, computed instead of found. And notice immediately that it answers a different question than sd-08's slope: the simple slope was 1.40, and both numbers are right, about different comparisons. The simple slope describes the TOTAL path (longer runs in this file also carry more stops); the partial slope isolates the pure-kilometre path. Which one you want depends on which question you are being asked — and confusing them is how entire reports go wrong.",
        "Here is the confounder's arithmetic, mechanized — sd-07's cure with every number showing. Why was the simple slope 1.40 when the pure-km effect is 1.00? Regress stops on km across the four runs: each extra kilometre carries, on average, 0.10 extra stops. Each stop costs 4 minutes. So every 'extra kilometre' in the pooled comparison drags 0.10 × 4 = 0.4 minutes of stop-time along with it, and the simple slope bills the whole 1.40 to distance: 1.40 = 1.00 + 4.00 × 0.10, exactly. This is Simpson's reversal defused by arithmetic: within any fixed stop-count, km's effect is the same clean 1.00; the pooled 1.40 was never a lie, it was a mixed path. But mark the boundary of the cure, because it is the same boundary sd-07 drew: regression holds fixed only what you MEASURED. Stops was in the file, so stops got controlled. Weather, time of day, the driver who skips the bypass — unmeasured confounders ride on, mixed into every coefficient, and randomization remains the only tool that scrambles even the ones you never thought of.",
        "The machinery generalizes by counting balances. One predictor demanded two: the misses sum to zero, and the misses stand at right angles to the predictor's column (sd-08's orthogonality condition). Two predictors demand three: zero total, orthogonal to km, orthogonal to stops. Write those three conditions out and they become three linear equations — the normal equations — in three unknowns (b₀, b₁, b₂), and solving them is exactly the Gaussian elimination you would write by hand. But count honestly before celebrating this toy: four dots bought three coefficients, and the fit passes through every dot exactly — every residual is zero. There is nothing left over from which to estimate noise, no sₑ, no interval, nothing. A model that fits every dot perfectly has spent its entire information budget on description and has none left for doubt. Real regressions live by the rough rule that rows should outnumber coefficients many times over — and a perfect fit on few rows is a warning label, not a triumph.",
        "Two predictors can tell the same story, and when they do, the fit becomes a seesaw. Suppose x₂ ≈ 2·x₁ always — kilometres and 'distance in half-kilometre units', or age and years-since-birth, or any two columns that move together. The normal equations now have nearly a family of equally good solutions: (b₁, b₂) = (1.00, 0.40) fits the truth, but so does (0.70, 0.55), (1.10, 0.35) — any pair with b₁ + 2b₂ pinned at the right total. The data balances the seesaw wherever the jitter dumps it, and the individual coefficients swing from seed to seed while their shared combination and every prediction hold perfectly still. This is collinearity, and the honest response depends on the goal. For PREDICTION, keep both columns and predict happily — the model's answers are as stable as they look. For EXPLANATION — 'what is the effect of x₁?' — no arithmetic can invent the split the data never contained; report the combination, or go design data where the predictors move independently. And on prediction's side of the fence, resist R²'s appetite: adding a predictor — any predictor, a random one — can never lower R², so column-stacking buys headline tightness for free. Prediction quality is judged out-of-sample, not by R²; honest slopes are judged by design.",
      ],

      terminology: [
        {
          term: "Multiple regression",
          plain: "one line, many dials — the model that lets several predictors explain one response at once.",
          formal:
            "The linear model ŷ = b₀ + b₁x₁ + b₂x₂ + … + b_kx_k fitted by least squares. With k predictors and an intercept there are k + 1 coefficients, pinned by k + 1 normal equations; each coefficient is interpreted holding all other predictors fixed.",
        },
        {
          term: "Partial slope",
          symbol: "bⱼ",
          plain: "the effect of one dial with the others held still — regression's matched comparison.",
          formal:
            "The change in ŷ per unit increase in xⱼ holding all other predictors constant. Contrasts with the SIMPLE slope of the one-predictor regression, which measures the total association including every path the other predictors carry: simple = partial + (confounder's slope on xⱼ) × (confounder's own coefficient), the decomposition 1.40 = 1.00 + 0.10 × 4.00.",
        },
        {
          term: "Normal equations",
          plain: "the balance conditions written as equations — one per coefficient.",
          formal:
            "The k + 1 linear system obtained by setting the derivative of SSE to zero in every direction: Σeᵢ = 0, Σx₁ᵢeᵢ = 0, …, Σx_kᵢeᵢ = 0. In matrix form XᵀXb = Xᵀy; solved by Gaussian elimination, or read straight off software output.",
        },
        {
          term: "Collinearity",
          plain: "predictors telling the same story — the fit becomes a seesaw: coefficients swing, predictions hold.",
          formal:
            "Near-linear dependence among predictor columns: one column is nearly a multiple or combination of others, so XᵀX is nearly singular (determinant near zero). Individual coefficients become unstable across samples while the pinned combinations and fitted values stay stable. Tooling flags it with variance inflation factors (VIF); the honest cure is data design, not deletion.",
        },
        {
          term: "Held-fixed comparison",
          plain: "the phrase that turns a slope into a claim: 'among rows sharing the other predictors' values.'",
          formal:
            "The ceteris-paribus reading of a partial slope: a comparison conditional on the measured covariates. It controls exactly the confounders in the model and no others — which is why observational held-fixed claims are only as good as the measurement list, and randomized experiments remain the gold standard for causal questions.",
        },
      ],

      visuals: [
        {
          kind: "figure",
          spec: {
            svg: flowDiagram([
              "One dial at a time: ŷ = b₀ + b₁·km + b₂·stops",
              "b₁ reads: among runs with the SAME stops, each extra km costs 1 min",
              "The simple slope mixed paths: 1.40 = 1.00 + 0.10 stops/km × 4 min/stop",
              "Put the confounder IN the model — 'holding fixed' becomes arithmetic",
            ]),
            caption:
              "The partial slope as a held-fixed comparison. The simple regression could only answer 'what happens on the mixed path?' — longer runs, carrying 0.10 more stops per km, taking 1.40 min longer. The multiple regression splits the bill: 1.00 for the kilometre, 4.00 for the stop, and the confounder's path becomes an arithmetic line you can audit.",
            alt: "A vertical flow diagram of four lines moving from the two-predictor model, to the held-fixed reading of its slope, to the decomposition of the simple slope 1.40 into 1.00 plus 0.10 times 4.00, to the closing rule that controlling a confounder means adding it to the model.",
          },
        },
        {
          kind: "lab",
          lab: "regression",
          title: "The regression lab: one lever you can drag — this lesson adds the second in arithmetic",
        },
      ],

      derivation: {
        title: "The two-predictor normal equations, written out and solved on four runs",
        intro:
          "Four dispatch runs, two dials, three unknowns. The whole of multiple regression's machinery is on this table: the balances, the equations they become, and an elimination you can check by hand — every coefficient visible, every sum an integer.",
        steps: [
          {
            do: "Write the model and its one ambition: choose b₀, b₁, b₂ to make the squared misses as small as possible.",
            math: "minimize SSE(b₀, b₁, b₂) = Σ(yᵢ − b₀ − b₁x₁ᵢ − b₂x₂ᵢ)²",
            why: "Least squares, unchanged from sd-08 — only the fitted surface grows from a line in 2-D to a plane over (x₁, x₂).",
          },
          {
            do: "State the three balances the minimum must satisfy (the calculus-free version): the misses sum to zero, and the misses stand at right angles to each predictor's column — neither dial can still see a pattern in what is left.",
            math: "Σeᵢ = 0 · Σx₁ᵢeᵢ = 0 · Σx₂ᵢeᵢ = 0",
            why: "If any balance failed, nudging one coefficient would shrink the squared total — so at the minimum every nudge is useless. sd-08's two balances, plus one per added predictor.",
          },
          {
            do: "Expand each balance into an equation in the coefficients (substitute eᵢ = yᵢ − b₀ − b₁x₁ᵢ − b₂x₂ᵢ and let the sums reorganize).",
            math: "n·b₀ + (Σx₁)b₁ + (Σx₂)b₂ = Σy; (Σx₁)b₀ + (Σx₁²)b₁ + (Σx₁x₂)b₂ = Σx₁y; (Σx₂)b₀ + (Σx₁x₂)b₁ + (Σx₂²)b₂ = Σx₂y",
            why: "These are the normal equations: k + 1 equations for k + 1 unknowns, linear, solvable by elimination. Software solves exactly this system (in matrix form XᵀXb = Xᵀy) millions of times a day.",
          },
          {
            do: "Tabulate the sums from the four runs — km = [2, 4, 6, 8], stops = [0, 1, 0, 1], minutes = [12, 18, 16, 22].",
            math: "n = 4 · Σkm = 20 · Σstops = 2 · Σy = 68 · Σkm² = 120 · Σkm·stops = 12 · Σstops² = 2 · Σkm·y = 368 · Σstops·y = 40",
            why: "Nine sums, every one an integer — the toy was built so the machinery shows with no arithmetic dust.",
          },
          {
            do: "Write the system with numbers.",
            math: "4b₀ + 20b₁ + 2b₂ = 68 · 20b₀ + 120b₁ + 12b₂ = 368 · 2b₀ + 12b₁ + 2b₂ = 40",
            why: "Three planes in (b₀, b₁, b₂)-space; the fit is where all three meet.",
          },
          {
            do: "Eliminate b₀: divide the first equation by 4, then subtract 20 times it from the second and 2 times it from the third.",
            math: "b₀ + 5b₁ + 0.5b₂ = 17 · then 20b₁ + 2b₂ = 28 · and 2b₁ + b₂ = 6",
            why: "Two equations, two unknowns — the intercept's shadow is gone.",
          },
          {
            do: "Solve the 2×2: from 2b₁ + b₂ = 6, b₂ = 6 − 2b₁; substitute into 20b₁ + 2b₂ = 28.",
            math: "20b₁ + 2(6 − 2b₁) = 28 → 16b₁ = 16 → b₁ = 1, b₂ = 4, and back-substitution gives b₀ = 17 − 5 − 2 = 10",
            why: "Every coefficient visible, nothing buried in software output: this IS the computation tools run, at a size a human can hold.",
          },
          {
            do: "Read the answer and count what is left over.",
            math: "ŷ = 10 + 1.00·km + 4.00·stops · all four residuals = 0 · df = 4 − 3 = 1",
            why: "The fit passes through every dot exactly — four observations bought three coefficients, leaving one degree of freedom and zero residual to estimate noise with. A warning, not a triumph: real regressions want rows to outnumber dials many times over.",
          },
        ],
        result:
          "ŷ = 10 + 1.00·km + 4.00·stops, solved from three balance conditions in clean integers: a 10-minute base, 1 minute per kilometre among runs with the same stops, 4 minutes per stop among runs of the same length. The model eats all four dots exactly — the honest footnote that this toy shows the machinery, while inference (sₑ, intervals, t-tests on slopes) begins only when rows far outnumber coefficients.",
      },

      examples: [
        {
          title: "Example 1 — The confounder's arithmetic, mechanized: 1.40 = 1.00 + 4.00 × 0.10",
          problem:
            "sd-08's simple regression priced each extra kilometre at 1.40 minutes; the multiple model prices it at 1.00. A junior analyst asks which number is 'correct'. (a) Show where the missing 0.40 lives. (b) Compare the two models' quotes at 6 km and at 8 km against the actuals (16 and 22 minutes). (c) State the boundary of the fix.",
          steps: [
            {
              do: "Name the two questions. Simple: 'runs 1 km longer — which in this file also carry more stops — take how much longer?' Partial: 'runs 1 km longer AT THE SAME STOPS take how much longer?'",
              math: "simple 1.40 = mixed path · partial 1.00 = pure-km path",
            },
            {
              do: "Quantify the carried confounder: regress stops on km across the four runs.",
              math: "slope of stops on km = 2 ÷ 20 = 0.10 stops per km",
            },
            {
              do: "Decompose: each 'extra kilometre' drags 0.10 stops × 4 min/stop of stowaway time, billed by the simple slope to distance.",
              math: "1.40 = 1.00 + 4.00 × 0.10",
            },
            {
              do: "Quote both models where the stop mix shifts: at 6 km the actual run has 0 stops; at 8 km it has 1.",
              math: "6 km: simple 18.4 vs multiple 16.0 (actual 16) · 8 km: simple 21.2 vs multiple 22.0 (actual 22)",
            },
          ],
          answer:
            "The 0.40 is stop-time travelling incognito as kilometres. The simple slope is not biased — it answers its own question honestly; it is simply the WRONG question for a dispatcher who can act on stops and kilometres separately. The multiple model splits the bill: within any fixed stop-count, a kilometre costs 1 minute; within any fixed distance, a stop costs 4 — and its quotes track both actuals where the simple line over-quoted the stopless run (18.4 vs 16) and under-quoted the stop-heavy one (21.2 vs 22). The boundary, stated plainly: this control works because STOPS was measured and included. Unmeasured confounders — weather, hour, driver — remain mixed into both coefficients, and no column-stacking will control what was never recorded.",
          check: {
            code: "km, stops, mins = [2, 4, 6, 8], [0, 1, 0, 1], [12, 18, 16, 22]\nn = 4\nxbar, wbar = sum(km) / n, sum(stops) / n\nsxw = sum((x - xbar) * (w - wbar) for x, w in zip(km, stops))\nsxx = sum((x - xbar) ** 2 for x in km)\nprint(f\"stops regressed on km: each extra km carries {sxw / sxx:.2f} extra stops\")\nprint(f\"decomposition: partial {1.00:.2f} + stop effect {4.00:.2f} x carried {sxw / sxx:.2f}\")\nprint(f\"                = simple slope {1.00 + 4.00 * sxw / sxx:.2f} min per km\")\nprint(f\"6 km: simple {10 + 1.40 * 6:.1f} vs multiple {10 + 1 * 6 + 4 * 0:.1f} (actual 16)\")\nprint(f\"8 km: simple {10 + 1.40 * 8:.1f} vs multiple {10 + 1 * 8 + 4 * 1:.1f} (actual 22)\")",
            output: "stops regressed on km: each extra km carries 0.10 extra stops\ndecomposition: partial 1.00 + stop effect 4.00 x carried 0.10\n                = simple slope 1.40 min per km\n6 km: simple 18.4 vs multiple 16.0 (actual 16)\n8 km: simple 21.2 vs multiple 22.0 (actual 22)",
            note: "The decomposition is exact on this file — 1.40 = 1.00 + 4.00 × 0.10 to the digit — because the toy's integers hide no noise. On real data the identity holds for the fitted values, plus residual noise the split cannot absorb.",
          },
        },
        {
          title: "Example 2 — Collinearity: the seesaw the data cannot balance",
          problem:
            "A simulated world runs on the true law y = 1 + 1·x₁ + 0.4·x₂ — but the two predictors travel together: x₂ = 2·x₁ plus small jitter (seed 9, six rows). (a) Fit the multiple regression. (b) Compare each coefficient to its truth. (c) Establish what the data CAN and CANNOT pin down.",
          steps: [
            { do: "Build the data and solve the normal equations.", math: "fit: b₀ = 1.00 · b₁ = 0.83 · b₂ = 0.49" },
            { do: "Judge against truth (1, 1, 0.4): b₁ sits 17% low, b₂ 22% high — in OPPOSITE directions.", math: "the seesaw: one seat down, the other up" },
            { do: "Check the system's health: the determinant of the 3×3 is 0.7, against hundreds for well-separated predictors.", math: "det = 0.7 → nearly a family of solutions" },
            { do: "Test what survives: the shared combination and a prediction.", math: "b₁ + 2b₂ = 1.80 (= truth) · prediction at (4, ~8) = 8.20 (= truth)" },
          ],
          answer:
            "Because x₂ ≈ 2x₁, any coefficient pair with b₁ + 2b₂ = 1.80 explains the data almost equally well — the fit is a seesaw the jitter tips one way or the other, and this seed tipped it to (0.83, 0.49). The individual slopes are therefore unreliable as credit assignments (they moved 17–22% off truth in a nearly noiseless world); the combination b₁ + 2b₂ and every prediction are pinned. The honest reading: this model PREDICTS beautifully and EXPLAINS dishonestly — 'the effect of x₁' is a question this data was never designed to answer. Report predictions, report the combination, or collect data where the two predictors move independently.",
          check: {
            code: "import random\nrandom.seed(9)\nx1 = [1, 2, 3, 4, 5, 6]\nx2 = [2 * x + random.uniform(-0.06, 0.06) for x in x1]\ny = [1 + 1 * a + 0.4 * b + random.uniform(-0.01, 0.01) for a, b in zip(x1, x2)]\nn = 6\nSx1, Sx2, Sy = sum(x1), sum(x2), sum(y)\nS11 = sum(a * a for a in x1); S12 = sum(a * b for a, b in zip(x1, x2)); S22 = sum(b * b for b in x2)\nS1y = sum(a * w for a, w in zip(x1, y)); S2y = sum(b * w for b, w in zip(x2, y))\nA = [[n, Sx1, Sx2, Sy], [Sx1, S11, S12, S1y], [Sx2, S12, S22, S2y]]\ndet = (A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1])\n       - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0])\n       + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]))\nfor i in range(3):\n    p = A[i][i]\n    A[i] = [v / p for v in A[i]]\n    for j in range(3):\n        if j != i:\n            f = A[j][i]\n            A[j] = [a - f * b for a, b in zip(A[j], A[i])]\nb0, b1, b2 = A[0][3], A[1][3], A[2][3]\nprint(f\"determinant {det:.1f} (healthy systems are in the hundreds+)\")\nprint(f\"fit: b0 = {b0:.2f}  b1 = {b1:.2f}  b2 = {b2:.2f}   (truth: 1, 1, 0.4)\")\nprint(f\"combination the data CAN pin down: b1 + 2*b2 = {b1 + 2 * b2:.2f} (truth 1.8)\")\npred = b0 + b1 * 4 + b2 * 8\nprint(f\"prediction at (4, ~8): {pred:.2f}  (truth 1 + 4 + 3.2 = 8.2)\")",
            output: "determinant 0.7 (healthy systems are in the hundreds+)\nfit: b0 = 1.00  b1 = 0.83  b2 = 0.49   (truth: 1, 1, 0.4)\ncombination the data CAN pin down: b1 + 2*b2 = 1.80 (truth 1.8)\nprediction at (4, ~8): 8.20  (truth 1 + 4 + 3.2 = 8.2)",
            note: "One seed, one tip of the seesaw. The advanced exercise re-runs this across five seeds and watches b₁ roam 0.71–1.03 while b₁ + 2b₂ and every prediction never move.",
          },
        },
      ],

      programming: {
        intro:
          "The whole machinery in fifteen lines of stdlib Python: build the rows with a leading 1 for the intercept, form every inner product, assemble the normal equations as a 3×4 augmented matrix, and eliminate. Then the payoff print: the simple slope and the partial slope side by side — 1.40 vs 1.00 — with the model's quotes hugging all four actuals. This is the loop under every regression library you will ever import; today you own it.",
        code: "km, stops, mins = [2, 4, 6, 8], [0, 1, 0, 1], [12, 18, 16, 22]\nrows = [[1, x, w, y] for x, w, y in zip(km, stops, mins)]\nn = len(rows)\nS = lambda a, b: sum(r[a] * r[b] for r in rows)\nA = [[S(0, j), S(1, j), S(2, j), S(3, j)] for j in range(3)]\nfor i in range(3):\n    A[i] = [v / A[i][i] for v in A[i]]\n    for j in range(3):\n        if j != i:\n            A[j] = [a - A[j][i] * b for a, b in zip(A[j], A[i])]\nb0, b1, b2 = A[0][3], A[1][3], A[2][3]\nprint(f\"normal equations solved: yhat = {b0:.2f} + {b1:.2f} per km + {b2:.2f} per stop\")\nsxy = S(1, 3) - S(0, 1) * S(0, 3) / n\nsxx = S(1, 1) - S(0, 1) ** 2 / n\nprint(f\"simple slope (ignoring stops): {sxy / sxx:.2f} min per km\")\nprint(f\"partial slope (stops held fixed): {b1:.2f} min per km\")\nfor x, w, y in zip(km, stops, mins):\n    print(f\"  {x} km, {w} stops: actual {y}, model {b0 + b1 * x + b2 * w:.1f}\")",
        output: "normal equations solved: yhat = 10.00 + 1.00 per km + 4.00 per stop\nsimple slope (ignoring stops): 1.40 min per km\npartial slope (stops held fixed): 1.00 min per km\n  2 km, 0 stops: actual 12, model 12.0\n  4 km, 1 stops: actual 18, model 18.0\n  6 km, 0 stops: actual 16, model 16.0\n  8 km, 1 stops: actual 22, model 22.0",
        explanation: [
          "The leading 1 in each row is the intercept's column: unknown b₀ multiplies it exactly as b₁ multiplies km, so the same inner-product loop S(a, b) builds every cell of the normal equations — no special cases, any number of predictors.",
          "The elimination is generic Gauss–Jordan: normalize each pivot row, then subtract multiples of it from the others until only the solution column remains. Swap in a solver library for real work, but the system it solves is this one.",
          "The two-slope print is the lesson in one frame: 1.40 (mixed path) vs 1.00 (held fixed) — and the four quotes show what the split buys, with the model landing on every actual to the decimal.",
        ],
      },

      practiceConnection: {
        title: "Where the held-fixed slope runs the world",
        body: [
          "Multiple regression is the default instrument wherever effects must be priced in data nobody randomized. Marketing mix models regress sales on ad spend per channel 'holding the others fixed' to price each channel; epidemiological studies put age, sex and smoking status into the model so a pollutant's coefficient stops billing biology's other causes to itself; hedonic price models decompose house prices into rooms, floor area and postcode. In every one, the phrase 'adjusted for…' in the results table is this lesson's 'holding fixed' wearing a lab coat — and the fine print is always the same: adjusted for what was MEASURED.",
          "The collinearity half is equally daily. Economists live with price and income moving together; churn models juggle 'months since signup' against 'contract length' — nearly the same clock. Tooling responds with diagnostics (variance inflation factors flag the seesaw) and with regularized regression (ridge), which pins an arbitrary-but-stable point on the seesaw: predictions stay honest, and the credit-split is openly declared a convention rather than a discovery. That split — prediction validated out-of-sample, explanation licensed only by design — is the professional habit this lesson trains, and it is exactly where machine learning forks off from statistics: ML mostly chooses the prediction fork and happily stacks hundreds of collinear features; honest explanation still walks the design fork.",
        ],
        usedBy: [
          "marketing mix modeling (channel effects, held fixed)",
          "epidemiological adjustment tables ('controlled for age and sex')",
          "hedonic pricing (real-estate valuation models)",
          "variance inflation factor (VIF) collinearity diagnostics",
          "ridge regression (regularized seesaw-pinning for prediction)",
        ],
      },

      exercises: [
        {
          id: "sd-10-e1",
          tier: "beginner",
          title: "Same distance, different stops",
          prompt:
            "The dispatch model is ŷ = 10 + 1.0·km + 4.0·stops. (a) Predict a 6-km run with 0 stops and a 6-km run with 1 stop. What does the gap between your two answers isolate, and why could no simple regression on km alone ever have produced two different answers at 6 km? (b) The simple line ŷ = 10 + 1.40·km quotes 18.4 minutes at 6 km and 21.2 at 8 km, while the multiple model quotes 16.0 and 22.0; the actuals are 16 and 22. In two sentences, explain where the simple line's two errors come from. (c) A dispatcher argues: 'Each stop costs 6 minutes — the 4-km run with a stop took 18, the 2-km run without took 12.' Correct the reading.",
          hint: "Part (a) is the held-fixed comparison in miniature: hold km fixed, move only stops. Part (c) — what ELSE changed between those two runs besides the stop?",
          solution: {
            approach:
              "Work the model's arithmetic, then attach the held-fixed reading to each number. The two errors in (b) are the mixed-path slope mispricing the stop mix; the 6-minute gap in (c) is two dials moving at once.",
            steps: [
              { do: "(a) Predictions at 6 km.", math: "0 stops: 10 + 6 + 0 = 16.0 · 1 stop: 10 + 6 + 4 = 20.0" },
              { do: "(a) The gap isolates the stop effect with km held fixed; a one-predictor regression has a single dial and must answer identically at 6 km no matter the stops.", math: "gap = b₂ = 4.0 min = the held-fixed stop effect" },
              { do: "(b) The simple line averaged across the stop mix: at 6 km the only actual run is stopless (16), so its 18.4 over-quotes by pricing in stop-time that km never carried; at 8 km the run has a stop (22), so its 21.2 under-quotes.", math: "errors: +2.4 at 6 km · −0.8 at 8 km — opposite signs, one cause" },
              { do: "(c) The two runs differ by +2 km AND +1 stop; the 6-minute gap is the sum of both dials.", math: "2 × 1.00 + 1 × 4.00 = 6.0" },
            ],
            answer:
              "(a) 16.0 and 20.0 minutes; the 4-minute gap is the pure stop effect — the comparison the model was built to make — and a simple regression, having only km, must print one number for 6 km regardless of stops. (b) The simple line's slope 1.40 bills 0.10 stops/km of stowaway stop-time to distance, so it over-quotes wherever the runs happen to be stopless (18.4 vs the actual 16) and under-quotes wherever they are stop-heavy (21.2 vs 22). (c) The dispatcher compared runs that moved BOTH dials: 2 extra kilometres (worth 2 × 1.00) plus one stop (worth 4.00) sum to the observed 6 minutes. Only the held-fixed comparison — same km, different stops — isolates the stop's cost at 4 minutes.",
          },
        },
        {
          id: "sd-10-e2",
          tier: "intermediate",
          title: "Scooters: splitting age from distance",
          prompt:
            "A shop prices four used scooters (age in years, distance ridden in thousand km, price in hundred dollars): (1, 5, 18.0), (2, 20, 12.0), (3, 10, 13.5), (4, 30, 6.5). (a) Write the three normal equations for the model price = b₀ + b₁·age + b₂·distance. (b) Solve for b₀, b₁, b₂. (c) The simple regression of price on age alone gives ŷ = 20.75 − 3.30·age. Reconcile the two age slopes: decompose −3.30 into the partial age effect plus the distance path, and state which slope answers 'how much does a year of age cost, distance aside?'",
          hint: "The decomposition is Example 1's pattern with new units: simple = partial + (distance-per-year of age) × (price per thousand km). The check code prints every piece.",
          starter: "age = [1, 2, 3, 4]\ndist = [5, 20, 10, 30]            # thousand km\nprice = [18.0, 12.0, 13.5, 6.5]   # hundred $\n# TODO: form the nine sums, write the three normal equations\n# TODO: solve the 3x3 (elimination, as in the lesson's snippet)\n# TODO: regress dist on age, then decompose the simple age slope\n",
          solution: {
            approach:
              "Same machinery, new story: age and distance travel together (older scooters have ridden farther), so the simple age slope bills wear-and-tear from kilometres to years. Build the sums, solve the system, then run the decomposition of Example 1 — the carried confounder is now distance-per-year of age.",
            steps: [
              { do: "(a) The nine sums and the system they write.", math: "4b₀ + 10b₁ + 65b₂ = 50 · 10b₀ + 30b₁ + 195b₂ = 108.5 · 65b₀ + 195b₁ + 1425b₂ = 660" },
              { do: "(b) Eliminate and solve.", math: "b₀ = 20.75 · b₁ = −1.4325 hundred $/year · b₂ = −0.2873 hundred $ per thousand km" },
              { do: "(c) The carried confounder: each year of age travels with 6.5 thousand extra km in this file.", math: "slope of dist on age = 32.5 ÷ 5 = 6.5 thousand km per year" },
              { do: "(c) Decompose: the simple slope bills both paths to age.", math: "−3.30 = −1.43 + (−0.29) × 6.5 — age's own effect plus 6.5 thousand km of wear at −0.29 hundred $ each" },
            ],
            answer:
              "(a–b) ŷ = 20.75 − 1.4325·age − 0.2873·distance: a $2,075 base, about $143 per year of age holding distance fixed, about $29 per thousand km holding age fixed. (c) The simple slope −3.30 mixed two paths: a year of age costs −1.43 on its own, and drags 6.5 thousand km of riding along at −0.29 each, for −1.43 + (−0.29 × 6.5) = −3.30. For 'how much does a year of age cost, distance aside?' the answer is the partial slope: about −1.43 hundred dollars ($143) — the simple slope overstates age's blame by more than half, billing the kilometres' wear to the birthday.",
            check: {
              code: "age = [1, 2, 3, 4]\ndist = [5, 20, 10, 30]            # thousand km ridden\nprice = [18.0, 12.0, 13.5, 6.5]   # hundred dollars\nn = 4\nSx1, Sx2, Sy = sum(age), sum(dist), sum(price)\nS11 = sum(a * a for a in age)\nS12 = sum(a * b for a, b in zip(age, dist))\nS22 = sum(b * b for b in dist)\nS1y = sum(a * y for a, y in zip(age, price))\nS2y = sum(b * y for b, y in zip(dist, price))\nprint(f\"eq1: {n} b0 + {Sx1} b1 + {Sx2:g} b2 = {Sy:g}\")\nprint(f\"eq2: {Sx1} b0 + {S11} b1 + {S12:g} b2 = {S1y:g}\")\nprint(f\"eq3: {Sx2:g} b0 + {S12:g} b1 + {S22:g} b2 = {S2y:g}\")\nA = [[n, Sx1, Sx2, Sy], [Sx1, S11, S12, S1y], [Sx2, S12, S22, S2y]]\nfor i in range(3):\n    A[i] = [v / A[i][i] for v in A[i]]\n    for j in range(3):\n        if j != i:\n            A[j] = [a - A[j][i] * b for a, b in zip(A[j], A[i])]\nb0, b1, b2 = A[0][3], A[1][3], A[2][3]\nprint(f\"solution: b0 = {b0:.4f}  b1 = {b1:.4f}  b2 = {b2:.4f}\")\nabar, dbar = sum(age) / n, sum(dist) / n\nsad = sum((a - abar) * (d - dbar) for a, d in zip(age, dist))\nsaa = sum((a - abar) ** 2 for a in age)\nprint(f\"each year of age carries {sad / saa:.1f} thousand km\")\nprint(f\"decomposition: {b1 + b2 * sad / saa:.2f} = {b1:.2f} + ({b2:.2f}) x ({sad / saa:.1f})\")\nsxy = S1y - Sx1 * Sy / n\nsxx = S11 - Sx1 ** 2 / n\nprint(f\"simple fit (age only): yhat = {Sy / n - (sxy / sxx) * Sx1 / n:.3f} + {sxy / sxx:.3f} age\")",
              output: "eq1: 4 b0 + 10 b1 + 65 b2 = 50\neq2: 10 b0 + 30 b1 + 195 b2 = 108.5\neq3: 65 b0 + 195 b1 + 1425 b2 = 660\nsolution: b0 = 20.7500  b1 = -1.4325  b2 = -0.2873\neach year of age carries 6.5 thousand km\ndecomposition: -3.30 = -1.43 + (-0.29) x (6.5)\nsimple fit (age only): yhat = 20.750 + -3.300 age",
            },
          },
        },
        {
          id: "sd-10-e3",
          tier: "advanced",
          title: "The seesaw across five seeds",
          prompt:
            "The true law is y = 1 + 1·x₁ + 0.4·x₂ with tiny noise, and x₂ = 2·x₁ plus small jitter, six rows. (a) Fit the multiple regression for seeds 3, 9, 14, 21 and 27, tabulating b₁, b₂, b₁ + 2b₂ and the prediction at (x₁, x₂) = (4, ~8). (b) Explain, via the normal equations, why the individual slopes swing while the combination and the predictions do not move. (c) Your team must report 'the effect of x₁' to a client. Write the honest report in three sentences.",
          hint: "For (b): when x₂ ≈ 2·x₁, the two columns of the system are nearly the same column — ask what the data can still distinguish. For (c): the determinant is 0.7; the client wants a number the data cannot certify.",
          starter: "import random\n\ndef fit(seed):\n    # TODO: seed, build x1, x2 = 2*x1 + jitter, y = 1 + 1*x1 + 0.4*x2 + noise\n    # TODO: form the 3x4 augmented normal-equation matrix and eliminate\n    # TODO: return b1, b2, b1 + 2*b2, prediction at (4, ~8)\n    ...\n\nfor seed in (3, 9, 14, 21, 27):\n    # TODO: print one table row per seed\n    ...\n",
          solution: {
            approach:
              "Run the same fit five times, changing only the seed — a controlled experiment on the estimation procedure itself. The table will show the seesaw: individual coefficients scatter, the shared combination and the predictions are constants. The explanation is the near-singularity of XᵀX; the report follows the prediction/explanation fork.",
            steps: [
              { do: "(a) Tabulate the five fits.", math: "b₁ ranges 0.71–1.03 · b₂ ranges 0.39–0.55 · b₁ + 2b₂ = 1.80 every seed · prediction = 8.20 every seed" },
              { do: "(b) The columns are nearly one story: any (b₁, b₂) with b₁ + 2b₂ = 1.80 explains the data almost equally well, so the system (determinant ≈ 0.7) barely resists sliding along that line — the jitter picks the stopping point, seed by seed.", math: "x₂ ≈ 2x₁ ⟹ pinned: b₁ + 2b₂ · unpinned: b₁, b₂ separately" },
              { do: "(b) Predictions survive because every (b₁, b₂) on the line agrees wherever the data lives — on the x₂ ≈ 2x₁ ridge.", math: "b₀ + 4b₁ + 8b₂ = b₀ + 4(b₁ + 2b₂) — the combination, exactly" },
              { do: "(c) The honest report.", math: "credit-splitting: uncertified · combination & predictions: certified" },
            ],
            answer:
              "(a) The table: b₁ = 0.71, 0.83, 1.03, 0.89, 0.97 across the five seeds (truth 1.00); b₂ = 0.55, 0.49, 0.39, 0.45, 0.41 (truth 0.40); b₁ + 2b₂ = 1.80 and the (4, ~8) prediction = 8.20 at every seed, to the digit. (b) Because x₂ ≈ 2·x₁, the two predictor columns are nearly one column: the normal equations can pin any combination along the direction b₁ + 2b₂ but cannot separate the pair, and each seed's jitter simply parks the seesaw at a different point — while at (4, ~8) every solution on the line evaluates to b₀ + 4·(b₁ + 2b₂), the pinned quantity, which is why predictions never move. (c) The report: 'This data measures x₁ and x₂ moving together, so their individual effects cannot be separated — any split of the pinned total 1.80 is a convention, not a finding. What we can certify is the combined effect and predictions, both rock-stable across resamples. If the individual effect of x₁ matters for the decision, we need to collect data where x₁ and x₂ move independently — say the word and we will design it.'",
            check: {
              code: "import random\n\ndef fit(seed):\n    random.seed(seed)\n    x1 = [1, 2, 3, 4, 5, 6]\n    x2 = [2 * x + random.uniform(-0.06, 0.06) for x in x1]\n    y = [1 + 1 * a + 0.4 * b + random.uniform(-0.01, 0.01) for a, b in zip(x1, x2)]\n    n = 6\n    Sx1, Sx2, Sy = sum(x1), sum(x2), sum(y)\n    S11 = sum(a * a for a in x1)\n    S12 = sum(a * b for a, b in zip(x1, x2))\n    S22 = sum(b * b for b in x2)\n    S1y = sum(a * w for a, w in zip(x1, y))\n    S2y = sum(b * w for b, w in zip(x2, y))\n    A = [[n, Sx1, Sx2, Sy], [Sx1, S11, S12, S1y], [Sx2, S12, S22, S2y]]\n    for i in range(3):\n        A[i] = [v / A[i][i] for v in A[i]]\n        for j in range(3):\n            if j != i:\n                A[j] = [a - A[j][i] * b for a, b in zip(A[j], A[i])]\n    b0, b1, b2 = A[0][3], A[1][3], A[2][3]\n    return b1, b2, b1 + 2 * b2, b0 + b1 * 4 + b2 * 8\n\nprint(\"seed   b1     b2    b1+2*b2  pred at (4, ~8)\")\nfor seed in (3, 9, 14, 21, 27):\n    b1, b2, combo, pred = fit(seed)\n    print(f\"{seed:4d} {b1:6.2f} {b2:6.2f} {combo:8.2f} {pred:8.2f}\")\nprint(\"truth:  b1 = 1.00  b2 = 0.40  b1+2*b2 = 1.80  pred = 8.20\")",
              output: "seed   b1     b2    b1+2*b2  pred at (4, ~8)\n   3   0.71   0.55     1.80     8.20\n   9   0.83   0.49     1.80     8.20\n  14   1.03   0.39     1.80     8.20\n  21   0.89   0.45     1.80     8.20\n  27   0.97   0.41     1.80     8.20\ntruth:  b1 = 1.00  b2 = 0.40  b1+2*b2 = 1.80  pred = 8.20",
            },
          },
        },
      ],

      quiz: [
        {
          id: "sd-10-q1",
          prompt:
            "In the fitted model ŷ = 10 + 1.0·km + 4.0·stops, what exactly does the coefficient 1.0 mean?",
          options: [
            "Every extra kilometre adds about 1 minute to a delivery, full stop — that is the effect of distance.",
            "Among runs with the SAME number of stops, each extra kilometre adds about 1 minute — a held-fixed comparison, not the total path.",
            "Each extra kilometre adds 1 minute plus a little stop-time, because longer runs tend to have more stops.",
            "One kilometre of travel is worth one-quarter of a stop, since stops cost 4 minutes.",
          ],
          correctIndex: 1,
          explanation:
            "The partial slope is the matched comparison: same stops, different km, 1 minute apart. Option C describes the SIMPLE slope (1.40 in this file) — the total path with the confounder's stowaway time billed to km. Option D invents an exchange rate the model never states; the two coefficients have different units and answer different questions.",
        },
        {
          id: "sd-10-q2",
          prompt:
            "The simple slope of minutes on km was 1.40; the partial slope from the multiple regression is 1.00. Where did the extra 0.40 come from?",
          options: [
            "Measurement error in the stop counts, which the multiple regression smooths away.",
            "The multiple regression is biased toward zero when predictors are correlated, so 1.00 underestimates the true effect.",
            "The confounder's path: each extra km carries 0.10 extra stops at 4 minutes each, and the simple slope bills that stowaway time to distance — 1.40 = 1.00 + 4.00 × 0.10.",
            "Rounding: the two slopes are the same quantity computed to different precision.",
          ],
          correctIndex: 2,
          explanation:
            "The decomposition is exact: regress stops on km (0.10 stops per km), price a stop (4 minutes), and the simple slope's excess is the carried product. It is not error and not bias — the simple slope answers a different question (the mixed path) honestly. That is why 'which slope do I want?' is a question about which comparison you mean, never about which number looks better.",
        },
        {
          id: "sd-10-q3",
          prompt:
            "Two predictors satisfy x₂ ≈ 2·x₁. Across resamples, the fitted b₁ swings 0.71–1.03 while b₁ + 2b₂ sits at 1.80 and every prediction holds. What is the honest reading?",
          options: [
            "The model is broken — discard it and refit with only x₁.",
            "The slopes are unreliable and so are the predictions; collinearity corrupts everything downstream.",
            "The data cannot split the credit between the two predictors, but the shared combination and the predictions are pinned: predict happily, and refuse to certify individual effects.",
            "The swings are sampling noise; with a larger sample b₁ and b₂ would settle on their true values automatically.",
          ],
          correctIndex: 2,
          explanation:
            "Collinearity is a fact about what the data contains, not a bug in the fit: nearly one story in two columns means one pinned combination and total freedom along the seesaw. Predictions live on the ridge the data does cover, so they are stable. A larger sample makes the seesaw's STOPPING point steadier only if the predictors stay entangled — separating the effects requires data where they move independently, not just more of the same entanglement. And discarding a column is a choice to be declared and justified, not an automatic repair.",
        },
      ],

      misconceptions: [
        {
          myth: "Adding a variable to the regression 'controls for it' — end of story.",
          why: "Software output even says 'controlled for X', so the phrase reads like a completed certificate.",
          reality:
            "A coefficient holds fixed exactly what the model contains and nothing else. Stops was measured and included, so its path was split out; weather, hour and driver were never recorded, so their paths ride on, mixed into every coefficient. 'Adjusted for' always means 'adjusted for the measured and included' — and randomization remains the only tool that scrambles the confounders you never listed.",
        },
        {
          myth: "The higher the R², the better the model — keep adding predictors.",
          why: "R² is the headline number in every summary printout, and it only ever improves as columns are added.",
          reality:
            "R² mechanically never falls when a predictor is added — even a random one — so column-stacking buys headline tightness for free while saying nothing about out-of-sample prediction or honest slopes. The two goals price models differently: prediction is judged on data the model never saw; explanation is judged by design. Feeding R²'s appetite serves neither.",
        },
        {
          myth: "Collinearity is a bug you fix by deleting a variable.",
          why: "Diagnostics scream at you (VIF in red), and deleting the flagged column silences them — it feels like hygiene.",
          reality:
            "Collinearity is a fact about the data: the predictors really do tell nearly one story. If the goal is prediction, keep both columns — the combination and the predictions are stable. If the goal is explanation, no arithmetic can invent the split the data never contained; the honest moves are to report the combination, or to drop a column AND SAY WHY, or better, to design the next dataset so the predictors move independently. Silent deletion hides the fact from the reader without changing it.",
        },
        {
          myth: "b₁ is THE effect of x₁.",
          why: "Reports, headlines and dashboards compress 'the held-fixed association inside this model on this data' into one word: effect.",
          reality:
            "b₁ is the effect of x₁ holding the MODELED variables fixed, on the associations this dataset contains — an association inside the model's world, not a causal certificate. Only design — randomization, sd-07's experiments — upgrades it. The compression 'the effect of x₁' is precisely the sentence the honest analyst refuses to sign without its qualifiers.",
        },
      ],

      takeaways: [
        "Multiple regression is sd-07's cure with arithmetic attached: every coefficient reads 'holding the other measured predictors fixed' — regression's matched comparison, computed instead of found.",
        "The pooled slope decomposes exactly: simple = partial + (confounder's slope on the predictor) × (confounder's own coefficient) — 1.40 = 1.00 + 0.10 × 4.00, the same split that reconciled the scooters' −3.30 = −1.43 + 6.5 × (−0.29).",
        "The normal equations are balance conditions: misses sum to zero and stand at right angles to every predictor — k + 1 equations for k + 1 unknowns, and the four-run system solved by hand in integers (10, 1, 4).",
        "Four dots bought three coefficients and left zero residual: a perfect fit on few rows has spent its information budget — real regressions need rows to outnumber dials many times over before inference begins.",
        "Collinearity is a seesaw: individual slopes swing while their shared combination and every prediction hold — predict happily, refuse to split credit, and remember R²'s appetite never met a column it didn't like.",
      ],
    },
];
