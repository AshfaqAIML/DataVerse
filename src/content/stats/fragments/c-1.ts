/**
 * PART C — SAMPLING AND ESTIMATION, fragment 1 (chunk SC-C1): lessons sc-04, sc-05.
 *
 * sc-04 states the Central Limit Theorem (the promise sb-08 made, kept):
 * whatever the parent's shape, the mean's sampling distribution approaches a
 * bell — and makes the standard error official (SE = σ/√n from sb-09's
 * variance law), reading the √n price tag: quadruple n to halve the wobble
 * (gated by the course diagnostic). sc-05 turns the point estimate into the
 * interval x̄ ± z*·σ/√n and defends the procedure-coverage reading of "95%
 * confident" — the method catches the truth in 95% of its uses, never a
 * probability about the one band you computed — against its three classic
 * misreadings (also gated by the diagnostic).
 *
 * Every Python output below is the real stdout of the snippet, produced by
 * running it on CPython (chunk-protocol amendment to the master brief).
 */
import type { StatLesson } from "@/lib/statscourse/types";
import { numberline } from "@/lib/mathcourse/svgfig";

export const fragC1: StatLesson[] = [
    // =========================================================================
    // sc-04 — THE CENTRAL LIMIT THEOREM AND THE STANDARD ERROR
    // =========================================================================
    {
      slug: "sc-04",
      title: "The Central Limit Theorem and the Standard Error",
      minutes: 35,
      summary:
        "The promise sb-08 made is kept: average enough of anything and the averages themselves ring a bell, whatever shape the raw data had. The wobble of an average gets its official formula and name — the standard error — plus its price list: precision is sold by the square root.",
      objectives: [
        "State the Central Limit Theorem in plain words: whatever the parent's shape, the sample mean's distribution approaches a bell as n grows",
        "Make the standard error official: SE = σ/√n, derived from sb-09's variance law — and say what it prices",
        "Read the √n price list: quadruple the data to halve the wobble, 16× to quarter it, 100× for one more trustworthy digit",
        "Say how large 'large' honestly is — and why 'exactly 30' is folklore, not law",
        "Explain why practice must swap the sample's s for the unknown σ — and why that swap costs something (sc-06's repair)",
      ],
      prerequisites: ["sc-03"],

      analogy: {
        scene:
          "At an airport security lane, individual passengers are wildly uneven: most clear the scanner in under half a minute, but every few minutes someone is pulled aside — a pat-down, a bag search, a forgotten water bottle — and stalls the line for five minutes at a stretch. The histogram of individual passage times is nothing like a bell: it is a steep wall with a long, slow tail. Yet the supervisor's clipboard tells a different story. Every hour she averages the last thirty passengers' times, and those hourly averages — hour after hour, shift after shift, holiday crowds and quiet Tuesdays — pile into a neat, symmetric band around the same centre. And when the supervisor asks for that band to be half as wide, the lane quotes her its quiet surcharge: average a hundred and twenty passengers, not sixty. Four times the passengers for half the calm. The scanner never got faster; averaging has a price list, and the price is square.",
        bridge:
          "The passengers are the raw data — steep wall, long tail, no bell in sight. The hourly average is the sample mean, and its calm, symmetric band is the Central Limit Theorem's promise: average enough of anything, and the averages themselves ring a bell — whatever the raw times looked like. This lesson states that promise precisely, gives the band's width its formula and its name (the standard error), and reads the price list the square root imposes.",
      },

      intuition: [
        "Here is the strangest, most useful fact in statistics: the shape of your data barely matters to the shape of your average's wobble. Individual waiting times are a wall with a tail. Individual incomes, file sizes, hospital stays: all lopsided, none bell-like. And yet average thirty or fifty or a hundred of them, and the averages themselves — study after study, sample after sample — pile into a symmetric, bell-shaped cluster centred on the truth. Not as a metaphor: draw the histogram of many sample means and it is a bell, whatever the raw data looked like. The reason is dilution, the same force sc-03 showed you: a sample mean can only land far out in the tail if MANY of its members landed far out together, and luck that extreme is rare. One giant gets outvoted by its sample-mates; the average is pulled back toward the middle from both sides. Averaging launders shape.",
        "So how many do you need before the bell arrives? The famous answer is 'thirty', and the famous answer is folklore — a round number from the era of paper tables, not a law of mathematics. The honest answer: it depends on the parent. A gently shaped parent — roughly symmetric, no monsters — gives bell-ish means from a dozen observations. A brutally lopsided one, with a tail of disasters (money, durations, file sizes), may need a hundred or more before the means' histogram looks properly symmetric all the way into its tails. sc-03 already said this about the number thirty; this lesson adds the reason: the leftover lopsidedness of the averages shrinks by the same root as the wobble itself — quadruple the sample and the leftover skew roughly halves. The professional habit is not to chant a threshold but to check: look at the raw data's shape, or run the six-line simulation sc-03 taught you and look at the means' histogram directly.",
        "The bell's width is the second gift. sc-03 named the sampling distribution's spread the standard error and promised its derivation; here it is, official: the standard error is the population's person-to-person spread divided by the square root of the sample size. Read that slowly, because every word is load-bearing. The top is the raw scatter of individuals — the messiness you were born with, which no sample size can reduce. The bottom is the square root of how many you gathered. Two consequences follow immediately. First, the population's SIZE never appears: a sample of a thousand is worth the same in a city of two hundred thousand or a country of two hundred million — sc-01's promise, now with its engine visible. Second, the wobble of an average is always smaller than the wobble of the individuals: the square root of anything bigger than one divides.",
        "Now the price list, which is the part every budget meeting actually needs. To halve the wobble you must quadruple the sample — four times the interviews, four times the test traffic, four times the study's cost — because the sample size sits under a square root. To cut the wobble to a quarter, sixteen times the data. To buy one full extra trustworthy digit — wobble a tenth the size — a hundred times the data. This is why precision is the most expensive product in statistics: the first few hundred observations do almost all the work, and every digit after that costs a fortune. One last wrinkle, for honesty: the formula wants the POPULATION's spread, and you almost never have it — you have your sample's own spread, itself a wobbly estimate of the truth. Substituting it is standard practice and mostly fine, but it makes your stated wobble slightly too confident in small samples — a crack the next lesson repairs with a wider, humbler multiplier.",
      ],

      terminology: [
        {
          term: "Central Limit Theorem",
          symbol: "CLT",
          plain: "Average enough independent things and the averages themselves fall into a bell — whatever shape the things had.",
          formal: "For independent observations from any parent distribution with finite variance, the sampling distribution of their mean approaches the normal distribution as n grows; the approximation's quality depends on the parent's shape — gentle parents need a handful of observations, brutal tails need more.",
        },
        {
          term: "Normal approximation",
          plain: "Using the bell as a stand-in for a statistic's true sampling distribution once n is large enough.",
          formal: "Replacing a statistic's exact sampling distribution with a normal curve of matching centre and spread; licensed by the CLT and the working assumption behind every z-based interval and test in this course.",
        },
        {
          term: "Estimated standard error",
          symbol: "s/√n",
          plain: "The wobble estimate you can actually compute: the sample's own spread divided by the root of its size.",
          formal: "The standard error with the sample standard deviation s (sa-05's n−1 formula) substituted for the unknown σ: SE = s/√n — the quantity real studies report, whose small-sample optimism sc-06 corrects.",
        },
        {
          term: "Robustness",
          plain: "A method's ability to keep its promises when its assumptions bend.",
          formal: "The degree to which a procedure's nominal properties — levels, coverage, error rates — survive violations of their assumptions; the CLT's bell approximation is robust near the centre of the sampling distribution and converges slowest in its tails.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "sampling",
          title: "The CLT live: feed it any shape — drag n and watch the means' histogram forget the parent",
        },
        {
          kind: "lab",
          lab: "normal",
          title: "The sampling distribution itself: a bell with centre μ and width σ/√n — shade the middle 95%",
        },
      ],

      derivation: {
        title: "SE = σ/√n made official — and its price list read aloud",
        intro:
          "sc-03 asserted the width; sb-09 derived the variance behind it. One honest chain collects the pieces, takes the root, and then reads the price list that the root imposes on everyone who ever wanted a steadier number.",
        steps: [
          {
            do: "Start from sb-09's variance law for an average of independent draws — sc-03's promised engine.",
            math: "Var(x̄) = σ²/n",
            why: "Independent variances add under addition, and scaling by 1/n scales variance by 1/n² — sb-09 walked the algebra, sc-03 drew the dilution picture; the result is now load-bearing.",
          },
          {
            do: "Take the root to return from squared units to wobble units — and give the result its name.",
            math: "SE(x̄) = √(σ²/n) = σ/√n",
            why: "Variance lives in squared minutes and squared dollars; the root returns to the data's own units — and this particular root is the standard error of the mean, sc-03's term fully earned.",
          },
          {
            do: "Read the price tag generally: multiply the sample by k.",
            math: "SE(k·n) = σ/√(k·n) = (1/√k)·σ/√n = SE/√k",
            why: "The root of a product splits into roots, so k enters under the root and its effect on the wobble is its own square root.",
          },
          {
            do: "Price entry one: quadruple the data.",
            math: "SE(4n) = SE/√4 = SE/2",
            why: "√4 = 2 — four times the data buys half the wobble; the single most quoted budget line in statistics.",
          },
          {
            do: "Price entry two: quarter the wobble, then a full extra digit.",
            math: "SE(16n) = SE/4   and   SE/10 ⇒ n′ = 100n",
            why: "√16 = 4, and to divide the wobble by ten the root must grow tenfold — roots square, so one trustworthy extra decimal digit costs a hundredfold the data.",
          },
          {
            do: "State what is not on sale.",
            math: "total error = wobble + tilt:  n shrinks only the wobble (sc-02's MSE law)",
            why: "The SE prices random error inside an honest frame; a tilted frame's miss is a constant no root can reach — and the σ in the formula is a population number that practice must usually estimate.",
          },
        ],
        result:
          "SE = σ/√n, official: the mean's sampling distribution has width σ/√n, whatever the parent's shape (the CLT). Precision is sold by the square root — 4× the data halves the wobble, 16× quarters it, 100× buys one more trustworthy digit — and nothing on the list touches a tilted frame.",
      },

      examples: [
        {
          title: "Example 1 — Redesign the audit: what n buys what calm",
          problem:
            "The clinic audit from sc-03 sampled n = 9 visits and found a standard error of 5 minutes (visit spread σ = 15 minutes). The hospital board wants (a) the audit's average to wobble half as much — what n? (b) a research-grade figure wobbling only 1 minute — what n? (c) a sanity check of the two multipliers.",
          steps: [
            { do: "Halve the wobble: the root under the sample size must double, so the count must quadruple.", math: "SE = 15/√36 = 15/6 = 2.5 = 5/2 min — n: 9 → 36" },
            { do: "Reach a 1-minute wobble.", math: "15/√n = 1 ⇒ √n = 15 ⇒ n = 225 = 25× the data" },
            { do: "Check the multipliers against the root.", math: "25× data ⇒ ÷√25 = ÷5 wobble: 5 → 1 ✓" },
            { do: "State the exchange rate the board is trading at.", math: "steadiness bought at 1 per √(data)" },
          ],
          answer:
            "n = 36 for a 2.5-minute wobble (four times the data, half the calm) and n = 225 for 1 minute (twenty-five times the data, one-fifth the wobble). The board is buying steadiness at the square-root exchange rate — every extra factor of two in precision costs four times more data.",
          check: {
            code: "sigma = 15.0\nprint(f\"{'n':>4} {'SE (min)':>9} {'wobble vs n=9':>15}\")\nbase = sigma / 9 ** 0.5\nfor n in (9, 36, 225):\n    se = sigma / n ** 0.5\n    print(f\"{n:>4} {se:>9.2f} {se / base:>14.0%}\")",
            output: "   n  SE (min)   wobble vs n=9\n   9      5.00           100%\n  36      2.50            50%\n 225      1.00            20%",
            note: "The table's last column is the price tag itself: 4× the data reads as 50% of the old wobble, 25× as 20% — the multiplier's own square root.",
          },
        },
        {
          title: "Example 2 — A brutal tail: does the bell arrive at n = 50?",
          problem:
            "An API's response times are a wall with a tail: most calls return in about a tenth of a second, but a slow tail of retries and timeouts stretches to seconds. Long monitoring puts the mean at 180 ms with σ = 240 ms. The platform team samples 50 calls per deploy and tracks the sample mean. (a) The standard error at n = 50? (b) A teammate says 'fifty is more than thirty, so the bell is guaranteed — trust ±2 SE.' What is the honest answer? (c) What n would halve the wobble?",
          steps: [
            { do: "Compute the standard error at 50 calls.", math: "SE = 240/√50 = 33.9 ms" },
            { do: "Interrogate the folklore: the bell fits the middle of the means' cluster at n = 50, but its tails arrive slowest — and this parent's tail is brutal (the spread exceeds the mean itself).", math: "leftover skew ≈ 2.3/√50 ≈ 0.3 — small, not zero" },
            { do: "Name the honest check: a simulation of the means' histogram, not a chant about thirty (the script below runs one).", math: "check, don't chant" },
            { do: "Price the upgrade to half the wobble.", math: "SE = 240/√200 = 17.0 ms — n: 50 → 200" },
          ],
          answer:
            "At 50 calls the mean's wobble is 33.9 ms, and the bell is already serviceable near its centre — but 'thirty guarantees it' is folklore, and a parent whose tail outweighs its middle earns its symmetry gradually, tail-end last. The check is a simulation (run below), and halving the wobble to 17.0 ms costs 200 calls: four times the traffic for half the calm.",
          check: {
            code: "sigma = 240.0\nfor n in (50, 200, 800):\n    print(f\"n={n:>3}: SE = {sigma / n ** 0.5:6.1f} ms\")",
            output: "n= 50: SE =   33.9 ms\nn=200: SE =   17.0 ms\nn=800: SE =    8.5 ms",
            note: "Each halving of the wobble costs a quadrupling of the calls — the price list, in milliseconds.",
          },
        },
      ],

      programming: {
        intro:
          "The theorem, audited by hand: a brutally right-skewed population of 10,000 waiting times (most short, a long tail of disasters — the security lane's times in spirit), then 5,000 sample means each at n = 30 and n = 120. Watch three things: the means' histogram is symmetric where the raw data is a wall with a tail (the leftover skew, printed), the width halves exactly when n quadruples, and about 95% of means land within two standard errors of the centre — the bell sb-08 promised, arriving from a parent that looks nothing like one. Seeded and deterministic.",
        code: "import random\nfrom statistics import mean, stdev\n\nrandom.seed(44)\n\ndef skew(xs):\n    m = mean(xs)\n    s = stdev(xs)\n    return sum((x - m) ** 3 for x in xs) / len(xs) / s ** 3\n\npopulation = [round(random.expovariate(1 / 45)) + 1 for _ in range(10_000)]\nMU, SIGMA = mean(population), stdev(population)\nprint(f\"raw data: mean {MU:.1f}s  sd {SIGMA:.1f}s  skew {skew(population):.2f}  max {max(population)}s\")\n\nB = 5_000\nfor n in (30, 120):\n    means = [mean(random.choices(population, k=n)) for _ in range(B)]\n    within2 = sum(abs(m - MU) <= 2 * SIGMA / n ** 0.5 for m in means) / B\n    print(f\"means of n={n:>3}: SD {stdev(means):5.2f}s  predicted SE {SIGMA / n**0.5:5.2f}s  skew {skew(means):.2f}  within 2 SE {within2:.1%}\")",
        output: "raw data: mean 46.4s  sd 46.3s  skew 2.30  max 548s\nmeans of n= 30: SD  8.37s  predicted SE  8.46s  skew 0.36  within 2 SE 95.4%\nmeans of n=120: SD  4.26s  predicted SE  4.23s  skew 0.20  within 2 SE 95.6%",
        explanation: [
          "The raw data are a wall with a tail — skew 2.30, the maximum twelve times the mean — and they stay that way forever; the CLT never touches the population.",
          "The means are a different story: leftover skew 0.36 at n = 30 and 0.20 at n = 120 — the lopsidedness leaking away by roughly half each time n quadruples, exactly as the lesson claims.",
          "The SD of the 5,000 means matches σ/√n at both sizes (8.37 vs 8.46 predicted, 4.26 vs 4.23) and halves as n quadruples — the price list, audited.",
          "'Within 2 SE' holds at 95.4% and 95.6% — the bell's middle behaving on schedule even though the parent is nothing like a bell: sc-05's whole machinery, pre-verified.",
        ],
      },

      practiceConnection: {
        title: "The square-root surcharge, billed everywhere",
        body: [
          "Precision budgets are quoted in this arithmetic everywhere. An A/B test that needs its conversion-lift estimate halved in width needs four times the traffic — days of extra runtime for one factor of two. A poll moving from ±3 points to ±1.5 does not add a few hundred interviews; it adds three thousand. Latency dashboards average over a window, and the window's length IS the n under the square root — which is why 'alert on the last hour, not the last minute' is a reliability decision, not a charting preference. Whenever someone asks 'can we just be more precise?', the answer is a multiplier: four, sixteen, or one hundred times the data.",
          "The CLT itself is the quiet license behind every z-score on every dashboard: per-user revenue, per-session latency, per-store sales — all skewed, all averaged, all treated as bell-ish once n is large enough. The professional habit when the parent is brutal (money, durations, file sizes): look at the raw distribution before trusting the average's band, average more, or bootstrap (sc-08); and when the mean must be quoted for a skewed parent, quote a median beside it (Part A's lesson) so the number and the shape travel together.",
        ],
        usedBy: ["A/B test traffic planning", "margin-of-error budgets in polling", "latency SLO alerting windows", "clinical trial sample-size calculations", "quality control (SPC) chart design"],
      },

      exercises: [
        {
          id: "sc-04-e1",
          tier: "beginner",
          title: "The wobble of the average, twice",
          prompt:
            "A food-delivery platform measures order times; long records put the person-to-person spread at 12 minutes. A researcher samples 25 random orders and computes the mean order time. (a) What is the standard error of that mean? (b) What would it be for 100 orders? (c) In one sentence, why did quadrupling the sample only halve the wobble?",
          hint: "SE = σ/√n at each size; then compare the two numbers through the square root.",
          solution: {
            approach: "Run the standard-error formula at each sample size, then explain the comparison with the square-root law rather than by staring at the two numbers.",
            steps: [
              { do: "At 25 orders the root of the sample size is 5.", math: "SE = 12/√25 = 12/5 = 2.4 min" },
              { do: "At 100 orders the root is 10.", math: "SE = 12/√100 = 12/10 = 1.2 min" },
              { do: "Explain: the sample grew 4× but its root grew only 2× — and the wobble tracks the root, not the count.", math: "1.2 = 2.4 × √(25/100)" },
            ],
            answer:
              "2.4 minutes at n = 25 and 1.2 minutes at n = 100. Quadrupling the data halved the wobble because the sample size enters under a square root: four times the effort buys the root of four — two — times the steadiness.",
          },
        },
        {
          id: "sc-04-e2",
          tier: "intermediate",
          title: "Buy the wobble you can afford — or fix the machine",
          prompt:
            "A juice bottling plant wants the sample mean of a quality check to wobble by no more than 0.5 ml. The filling process currently has a person-to-bottle spread of 4 ml. (a) What is the smallest sample size that achieves the target? (b) A worn valve pushes the process spread to 8 ml — what sample size now? (c) Write the one-sentence management lesson comparing the two answers.",
          hint: "Set σ/√n equal to the target wobble and solve for n; watch what doubling σ does to the required n.",
          solution: {
            approach: "Solve the standard-error formula for the sample size at each machine spread, then read the comparison as a management sentence about where precision is cheapest.",
            steps: [
              { do: "Set the target wobble and solve for the count.", math: "4/√n = 0.5 ⇒ √n = 8 ⇒ n = 64" },
              { do: "The worn valve doubles the process's own spread.", math: "8/√n = 0.5 ⇒ √n = 16 ⇒ n = 256" },
              { do: "Read the ratio: doubling the spread quadrupled the required count, because the spread enters the wobble linearly and n must cancel it by the square.", math: "n ∝ σ²: (8/4)² = 4" },
            ],
            answer:
              "64 bottles with the tight valve, 256 with the worn one. The sample must cancel the machine's messiness by its square — so halving the messiness is worth a quarter of the checking, which is why maintenance beats measurement. (And the count always rounds UP: a fraction of a sample short of the target is a promise unmet.)",
            check: {
              code: "from math import ceil\n\nfor sigma in (4.0, 8.0):\n    n = (sigma / 0.5) ** 2\n    print(f\"sigma = {sigma:.0f} ml -> need n >= {n:.0f} -> round up to {ceil(n)}\")",
              output: "sigma = 4 ml -> need n >= 64 -> round up to 64\nsigma = 8 ml -> need n >= 256 -> round up to 256",
            },
          },
        },
        {
          id: "sc-04-e3",
          tier: "advanced",
          title: "Measure how fast the bell arrives",
          prompt:
            "'Is the bell here yet?' is a measurable question. A perfectly symmetric cluster of sample means lands below the population mean exactly half the time — so the share of means falling below μ is a symmetry gauge that should drift toward 50% as averaging does its work. Simulate it: build a strongly right-skewed population of 10,000 waiting times (seeded expovariate, as in the lesson's script), then draw 20,000 samples each at n = 5, 20, 80 and report the share of sample means below the population mean. (a) Why is 50% the 'fully arrived' reading? (b) What does your table show about the speed of arrival? (c) What does it say about 'n = 30 is always enough'? (Starter below.)",
          hint: "Reuse sc-03's loop but collect the share of means below μ, not the means' spread; compare the gaps from 50% as n quadruples.",
          starter:
            "import random\nfrom statistics import mean\n# TODO: seed the generator; build 10,000 skewed waiting times (expovariate)\n# TODO: for each n in (5, 20, 80): draw 20,000 samples of size n\n# TODO: report the share of sample means below the population mean at each n\n",
          solution: {
            approach: "Treat symmetry as something you can count: a bell-centred cluster straddles the truth evenly, so the below-the-mean share is a lopsidedness gauge that closes on 50% as the sample size grows.",
            steps: [
              { do: "Build the skewed population under a fixed seed — the same wall-with-tail shape as the lesson's script.", math: "10,000 expovariate waits, mean ≈ 46 s" },
              { do: "At each n, draw 20,000 samples and count the share of means below the population mean.", math: "gauge(n) = share of x̄ below μ" },
              { do: "Read the drift: 55.8% at n = 5, 52.8% at 20, 51.4% at 80 — the distance from 50% roughly halving each time n quadruples.", math: "gaps 5.8 → 2.8 → 1.4 points" },
              { do: "Answer the folklore: the bell arrives gradually — no threshold switches it on — and its speed depends on the parent, so 30 is a habit, not a law.", math: "gap ∝ 1/√n, parent-dependent" },
            ],
            answer:
              "The gauge reads 55.8% at n = 5, 52.8% at 20 and 51.4% at 80: the leftover lopsidedness shrinks by about half each time the sample quadruples, exactly the CLT's fine print. So 'n = 30 is always enough' is folklore twice over — the arrival is gradual rather than a switch, and its speed depends on the parent's shape (this one is mild; a money-shaped tail needs far more).",
            check: {
              code: "import random\nfrom statistics import mean\n\nrandom.seed(7)\npopulation = [round(random.expovariate(1 / 45)) + 1 for _ in range(10_000)]\nMU = mean(population)\nB = 20_000\nfor n in (5, 20, 80):\n    below = sum(mean(random.choices(population, k=n)) < MU for _ in range(B)) / B\n    print(f\"n={n:>2}: share of sample means below the population mean: {below:.1%}\")",
              output: "n= 5: share of sample means below the population mean: 55.8%\nn=20: share of sample means below the population mean: 52.8%\nn=80: share of sample means below the population mean: 51.4%",
            },
          },
        },
      ],

      quiz: [
        {
          id: "sc-04-q1",
          prompt:
            "A delivery study at n = 100 has a standard error of 4 minutes. The team quadruples the sample to n = 400. The new standard error is:",
          options: [
            "1 minute — the SE shrinks like 1/n, so four times the data cuts it to a quarter",
            "2 minutes — σ is unchanged and √4 = 2, so four times the data halves the wobble",
            "4 minutes — the SE depends only on σ, which did not change",
            "8 minutes — more data adds more variation",
          ],
          correctIndex: 1,
          explanation:
            "SE = σ/√n with σ fixed: n × 4 puts a 4 under the root, and √4 = 2 — the wobble halves. The sample size sits under a square root, so data is bought at the square-root rate: four times the data never buys four times the steadiness.",
        },
        {
          id: "sc-04-q2",
          prompt:
            "A poll's margin of error is ±4 points. The editor wants ±1 point. To get it, the sample size must be multiplied by:",
          options: [
            "4 — the margin scales directly with the sample size",
            "16 — the margin must shrink by a factor of 4, margins shrink with 1/√n, so n must grow by 4²",
            "2 — halve the sample to focus it",
            "nothing — the margin is fixed by the population's size",
          ],
          correctIndex: 1,
          explanation:
            "Margins move with the SE, and the SE moves with 1/√n: shrinking the wobble by 4 means growing the root by 4, which means growing n by 16. It is the same law that makes one extra trustworthy decimal digit cost a hundred times the data.",
        },
        {
          id: "sc-04-q3",
          prompt:
            "The raw data are strongly right-skewed — a wall with a long tail of giants. According to the Central Limit Theorem, at n = 120 the distribution of the SAMPLE MEAN is:",
          options: [
            "just as right-skewed as the raw data — shape is inherited forever",
            "approximately a symmetric bell centred on μ with width σ/√120 — averaging erases the parent's shape",
            "uniform across a wide band",
            "bell-shaped only if the raw data were already bell-shaped — otherwise no approximation is possible",
          ],
          correctIndex: 1,
          explanation:
            "That is the theorem's whole promise: whatever wall-and-tail shape the raw data have, the averages pile into a bell as n grows. How fast depends on the parent — brutal tails need more than gentle ones, and 'exactly 30' is folklore. The raw data keep their shape; the mean forgets it.",
        },
      ],

      misconceptions: [
        {
          myth: "The Central Limit Theorem says large samples are normally distributed.",
          why: "Textbooks compress 'the sampling distribution of the mean approaches normal' into 'the data becomes normal'.",
          reality:
            "The raw data keep their wall and tail forever — the CLT is about the distribution of the AVERAGE, a histogram no one ever directly observes. Averaging launders shape; it does not reform the population.",
        },
        {
          myth: "n = 30 is the magic sample size that makes the CLT safe.",
          why: "The number is printed in a thousand textbooks, and one number is easier to remember than a judgement.",
          reality:
            "Thirty is folklore: a serviceable round number for gentle parents, badly optimistic for brutal tails (incomes, file sizes, response times with disasters). The needed n depends on the parent's shape — and the check is a look at the data or a simulation, not a chant.",
        },
        {
          myth: "To halve the error, double the data.",
          why: "Effort and reward feel like they should trade one for one.",
          reality:
            "The n lives under a square root: halving the wobble takes 4× the data, quartering it takes 16×, and one more trustworthy digit takes 100×. Precision is sold along the steepest discount curve in statistics.",
        },
        {
          myth: "Since s can replace σ in the SE, the formula s/√n is exact.",
          why: "Software prints a number labelled 'standard error', computed from the sample, and it looks authoritative.",
          reality:
            "s is itself a wobbly estimate of σ — at small n it tends to run low, so s/√n is optimistic and the bands built on it are too narrow more often than 5% of the time. The exact repair is sc-06's t distribution: stretch the multiplier.",
        },
      ],

      takeaways: [
        "The CLT, kept: average enough independent observations and the averages themselves ring a bell — whatever shape the raw data had. The data keep their shape; the average forgets it.",
        "SE = σ/√n, official: sc-03's promised derivation delivered from sb-09's variance law — the wobble of the average, in the population's own units.",
        "The price list: 4× the data halves the wobble, 16× quarters it, and one more trustworthy digit costs 100× — precision is sold by the square root.",
        "'How large is large' has no single number: the more lopsided the parent, the more averaging the bell needs — simulate to check, never chant thirty.",
        "σ is a gift practice rarely receives: the stand-in s/√n carries its own wobble, and sc-06 prices that honesty in.",
      ],
    },

    // =========================================================================
    // sc-05 — CONFIDENCE INTERVALS FOR A MEAN
    // =========================================================================
    {
      slug: "sc-05",
      title: "Confidence Intervals for a Mean",
      minutes: 35,
      summary:
        "One number plus its wobble: the point estimate grows an interval, x̄ ± z*·σ/√n. What '95% confident' honestly means — the procedure catches the truth in 95% of its uses, never a probability about the one band you computed — and the three famous misreadings taken apart.",
      objectives: [
        "Build a confidence interval for a mean: x̄ ± z*·σ/√n, from standard error to margin of error",
        "Explain the flip that makes the interval: 'the average lands within 1.96 SEs of the truth in 95% of studies' reads identically from the average's side",
        "State the coverage reading of '95% confident' and defend it against the three classic misreadings",
        "Trade width for confidence with the z* ladder — 1.645, 1.96, 2.576 — and say why you cannot buy both",
        "Say what changes when σ is unknown — and where the course repairs it (sc-06)",
      ],
      prerequisites: ["sc-04"],

      analogy: {
        scene:
          "A watchmaker's workshop has kept meticulous records for a century: of every hundred watches it ships, ninety-five keep time to better than a second a day — and five, built by the same hands from the same parts with the same care, drift. You buy one. The paper in the box does not say 'this watch is 95% accurate' — that sentence cannot even be meant: your watch either drifts or it does not, one way or the other, forever. The paper says the workshop's rate: ninety-five of the last hundred. The percentage lives in the workshop's methods, not on your wrist. And here is the strange part — unless you keep your watch against an atomic clock for years, you will never actually learn which of the hundred yours was.",
        bridge:
          "The workshop is the interval-building procedure; your one watch is the single interval a study reports. '95% confident' is a claim about the workshop — the method catches the truth in 95% of its uses — never a probability attached to your one interval, which caught or missed the moment it was computed. This lesson builds the interval, then defends that reading of it against its three famous misreadings.",
      },

      intuition: [
        "A single number with no wobble attached is a point estimate, and the point is its problem: it reports the landing and hides the scatter. 'Average delivery: 26.4 minutes' sounds like a fact about the world; it is one landing of a dart whose cluster you have already learned to picture. The honest upgrade keeps the number and adds its reach: 'somewhere between about 24 and 29 minutes'. Nothing new is needed to build this — just the cluster's width from last lesson, stretched to cover most landings. The band is centred on your study's average and stretched a fixed number of wobbles to each side. Which number of wobbles is the whole art, and the next paragraph builds it.",
        "Last lesson's bell says: in 95 out of 100 studies, the study's average lands within about two wobbles of the truth — 1.96 exactly, the number sb-08's rule rounds to 'about two'. Now read that sentence from the other end. If the average is within two wobbles of the truth, then the truth is within two wobbles of the average — distance has no direction. So build a band two wobbles either side of YOUR average, and in those same 95 of 100 studies the truth will sit inside the band. That flip is the single trick inside every confidence interval ever published: the landing's fence becomes the truth's net. No new probability, no new assumption — the same sentence, read backwards.",
        "So what does '95% confident' mean? This is where nearly everyone — including people who publish intervals for a living — quietly goes wrong, so say it precisely: the 95% describes the procedure's career, not your one band. The method, used over and over on fresh honest samples, encloses the truth in 95% of its uses and misses in 5%. Your band is finished arithmetic now: the truth either sits inside it or it does not — a settled fact you will never get to check, because if you could check it you would not have needed the interval. Three misreadings to shoot on sight: 'there is a 95% chance the truth is in this band' (no — a settled fact is not a dice roll); '95% of the data lies in the band' (no — the band fences the average, not the people; the data scatter far wider); '95% of future studies will land in this band' (no — future averages cluster around the truth, and this band is centred on your landing).",
        "The last dial is the level itself, and it trades against width. Ninety percent confidence stretches about 1.6 wobbles each way; ninety-five uses 1.96; ninety-nine uses 2.6. More confidence, wider band — always, and necessarily: a method claiming to catch the truth more often must reach further. You cannot buy both narrowness and near-certainty from the same data; the only thing that refunds width is more data, at last lesson's square-root price. Convention settled on 95% as the working level not because it is virtuous but because it is a shared habit with a bearable miss rate. And the fine print from last lesson still applies: everything here assumed the population's spread was handed to you from long records. Real studies estimate it from the sample, and the next lesson shows what that estimation costs — the honest band, at small samples, runs slightly wider than this lesson's.",
      ],

      terminology: [
        {
          term: "Confidence interval",
          symbol: "CI",
          plain: "A band around your estimate, built so the method that made it catches the truth in a stated share of its uses.",
          formal: "An interval computed from the sample by a rule that includes the true parameter value in a stated proportion of all possible samples; for a mean with known σ: x̄ ± z*·σ/√n.",
        },
        {
          term: "Confidence level",
          plain: "The workshop's career rate: how often the method's bands catch the truth, over a lifetime of honest use.",
          formal: "The long-run proportion of samples for which the interval-building procedure contains the parameter; conventionally 90%, 95% or 99%, chosen before the data are seen.",
        },
        {
          term: "Critical value",
          symbol: "z*",
          plain: "How many standard errors you stretch each side of the estimate to reach the chosen level — 1.96 for 95%.",
          formal: "The standard-normal quantile enclosing the central share of the distribution matching the level: z* = 1.645, 1.96, 2.576 for two-sided 90/95/99% intervals — sb-08's three central numbers, promoted.",
        },
        {
          term: "Margin of error",
          symbol: "m",
          plain: "The plus-or-minus itself: critical value times standard error — half the band's width.",
          formal: "The half-width of a confidence interval: m = z*·SE; the quantity added to and subtracted from the estimate, and the number polling reports quote.",
        },
        {
          term: "Coverage",
          plain: "The caught share, counted over many uses of the method — the 95% made checkable.",
          formal: "The proportion of repeated applications of an interval procedure whose intervals contain the parameter; nominal coverage is the stated level, empirical coverage is the observed catch rate in simulation or repeated studies.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "confidence",
          title: "One hundred intervals, one truth: set the level and count the catches",
        },
        {
          kind: "figure",
          spec: {
            svg: numberline({
              min: 20,
              max: 32,
              ticks: [22, 24, 26, 28, 30],
              marks: [{ at: 26.4, label: "x̄ = 26.4 min" }],
              shade: { from: 23.9, to: 28.9 },
            }),
            caption:
              "One study's interval on the delivery-time line: centred on the sample mean x̄ = 26.4, stretched 1.96 standard errors (±2.48 min) each way. The true mean μ is one fixed point on this line — inside the shaded band or not, and no repeat of this study will ever say which. The 95% belongs to the band-building procedure, whose career catch rate it names.",
            alt: "A number line from 20 to 32 minutes with a shaded interval from 23.9 to 28.9 and a marked sample mean at 26.4 minutes.",
          },
        },
      ],

      derivation: {
        title: "From landing to net: x̄ ± 1.96·σ/√n, every step shown",
        intro:
          "The interval is not a new idea — it is sc-04's bell read backwards. Six steps turn '95% of averages land near the truth' into 'a band around YOUR average that catches the truth in 95% of its uses', and then generalize the level.",
        steps: [
          {
            do: "Start from what sc-04 and sb-08 established: the sample mean's distribution is a bell centred on μ with width SE, and the middle 95% of any bell spans ±1.96 standard deviations.",
            math: "P(μ − 1.96·SE ≤ x̄ ≤ μ + 1.96·SE) = 0.95",
            why: "1.96 is sb-08's middle famous number — the exact cut capturing the central 95% of a standard bell, the '95' in 68-95-99.7 unrounded.",
          },
          {
            do: "Say the same thing as a distance.",
            math: "P(|x̄ − μ| ≤ 1.96·SE) = 0.95",
            why: "'Between μ ± 1.96·SE' and 'within 1.96·SE of μ' are the same sentence; absolute value is the grammar of distance.",
          },
          {
            do: "The flip — the whole trick: distance has no direction.",
            math: "|x̄ − μ| = |μ − x̄|, so μ ∈ [x̄ − 1.96·SE, x̄ + 1.96·SE] in those same 95% of studies",
            why: "If the landing is within 1.96 SEs of the truth, the truth is within 1.96 SEs of the landing — the same 95% of studies, read from the average's side instead of the truth's.",
          },
          {
            do: "Substitute last lesson's width formula.",
            math: "interval = x̄ ± 1.96·σ/√n",
            why: "SE(x̄) = σ/√n — sc-04's engine, now load-bearing.",
          },
          {
            do: "Read it once, correctly.",
            math: "P(the procedure's interval contains μ) = 0.95 — probability over studies, not over μ",
            why: "μ is a fixed number; the only thing that varies from study to study is x̄, and the band moves with the landing. Once YOUR study's x̄ is in, the band is fixed: it has caught or missed, and the 95% describes the method's career.",
          },
          {
            do: "Generalize the level: the level chooses how much of the bell to enclose.",
            math: "x̄ ± z*·σ/√n,  z* = 1.645 (90%), 1.96 (95%), 2.576 (99%)",
            why: "More confidence must stretch the band — sb-08's other two famous numbers were always going to reappear, now as prices.",
          },
        ],
        result:
          "The 95% confidence interval for a mean (σ known): x̄ ± 1.96·σ/√n — a band centred on the study's average, stretched 1.96 standard errors each way, built by a procedure that catches μ in exactly 95% of its uses. Any single band has already caught or missed; the level is the method's career average, never a probability on your one band.",
      },

      examples: [
        {
          title: "Example 1 — The delivery promise, priced",
          problem:
            "A scooter courier service audits 40 random deliveries: mean time 26.4 minutes. Long historical records put the person-to-person spread at σ = 8 minutes. (a) Compute the 95% confidence interval for the true mean delivery time μ. (b) State the honest reading of the result.",
          steps: [
            { do: "Compute the standard error: spread 8 over the root of 40.", math: "SE = 8/√40 = 1.265 min" },
            { do: "Stretch 1.96 standard errors each side of the sample mean.", math: "margin = 1.96 × 1.265 = 2.479 min" },
            { do: "Build the band.", math: "26.4 ± 2.48 = (23.9, 28.9) min" },
            { do: "Read it, correctly: the procedure catches μ in 95% of its uses; this band has already caught or missed — and the audit never learns which.", math: "P(band built this way ∋ μ) = 0.95, over studies" },
          ],
          answer:
            "'Mean delivery time 26.4 minutes, 95% CI 23.9 to 28.9.' The 95% is the workshop's rate — about 19 of every 20 bands built this way enclose the true mean — and whether this audit's band is one of the 19, or the 20th, is a settled fact the study never gets to check.",
          check: {
            code: "from math import sqrt\n\nxbar, sigma, n, z = 26.4, 8.0, 40, 1.96\nse = sigma / sqrt(n)\nm = z * se\nprint(f\"SE = {se:.3f} min   margin = 1.96 x SE = {m:.3f} min\")\nprint(f\"95% interval: ({xbar - m:.1f}, {xbar + m:.1f}) min\")",
            output: "SE = 1.265 min   margin = 1.96 x SE = 2.479 min\n95% interval: (23.9, 28.9) min",
            note: "The margin is the whole arithmetic: critical value times standard error — 1.96 × 1.265 = 2.48 minutes.",
          },
        },
        {
          title: "Example 2 — Four claims at the readout, one survivor",
          problem:
            "The same audit reports the interval (23.9, 28.9). At the readout, four statements circulate. (a) '95% of deliveries take between 23.9 and 28.9 minutes.' (b) 'There is a 95% probability the true mean is between 23.9 and 28.9.' (c) 'If we repeated the audit many times, about 95% of the bands would catch the true mean.' (d) The COO asks to re-quote at 99% 'to be safer' — what does that do to the band?",
          steps: [
            { do: "(a) FALSE — the band fences the average, not the deliveries.", math: "deliveries scatter with σ = 8 min; the band is ±2.5 min" },
            { do: "(b) FALSE — μ is fixed and the band is now fixed arithmetic: it caught or missed the instant it was computed.", math: "probability 0 or 1, unobservable" },
            { do: "(c) TRUE — the coverage reading, and the only correct one: the procedure catches μ in 95% of its uses.", math: "long-run catch rate = 95%" },
            { do: "(d) Purchasable but never free: 99% swaps 1.96 for 2.576.", math: "2.576 × 1.265 = 3.26 → (23.1, 29.7), width 6.5 vs 5.0 min" },
          ],
          answer:
            "Only (c) survives. (a) confuses the mean's band with the data's scatter, (b) puts a probability on a settled fact, and the 99% upgrade costs 31% more width (2.576 over 1.96). Confidence is bought with vagueness; only more data refunds it.",
          check: {
            code: "from math import sqrt\n\nxbar, sigma, n = 26.4, 8.0, 40\nse = sigma / sqrt(n)\nfor level, z in ((\"90%\", 1.645), (\"95%\", 1.960), (\"99%\", 2.576)):\n    m = z * se\n    print(f\"{level}: {xbar - m:5.1f} to {xbar + m:5.1f} min   width {2*m:.2f} min\")",
            output: "90%:  24.3 to  28.5 min   width 4.16 min\n95%:  23.9 to  28.9 min   width 4.96 min\n99%:  23.1 to  29.7 min   width 6.52 min",
            note: "The width ladder: 4.16, 4.96, 6.52 minutes at 90/95/99 — each step up in confidence is a step out in width.",
          },
        },
      ],

      programming: {
        intro:
          "The workshop, simulated: 100 honest studies of the same delivery process (true mean 26.4 minutes, known σ = 8, n = 40 per study), each building its own band; then the level dialed to 80%, 95% and 99%. Count the catches and watch the width bill for confidence. Seeded, stdlib-only, deterministic — and the catch counts wobble around the nominal rates exactly the way a rate estimated from 100 studies should.",
        code: "import random\nfrom statistics import NormalDist\n\nrandom.seed(95)\nMU, SIGMA, N = 26.4, 8.0, 40\nnormal = NormalDist()\n\nfor level in (0.80, 0.95, 0.99):\n    z = normal.inv_cdf(0.5 + level / 2)\n    caught = 0\n    widths = []\n    for _ in range(100):\n        sample = [random.gauss(MU, SIGMA) for _ in range(N)]\n        xbar = sum(sample) / N\n        m = z * SIGMA / N ** 0.5\n        widths.append(2 * m)\n        caught += (xbar - m) <= MU <= (xbar + m)\n    print(f\"level {level:.0%}: z* = {z:.3f}   mean width {sum(widths) / 100:5.2f} min   caught {caught} of 100 studies\")",
        output: "level 80%: z* = 1.282   mean width  3.24 min   caught 80 of 100 studies\nlevel 95%: z* = 1.960   mean width  4.96 min   caught 95 of 100 studies\nlevel 99%: z* = 2.576   mean width  6.52 min   caught 99 of 100 studies",
        explanation: [
          "Each level runs 100 fresh studies of the same process: the only thing varying is which 40 deliveries each study happens to draw — the landing, and the band moves with it.",
          "With σ known, every band at a given level has the same width, so the mean width is exactly that width: 3.24, 4.96, 6.52 minutes — the level's price list, and the same numbers as Example 2.",
          "The catch counts (80, 95, 99 of 100) land near their nominal rates — but a rate counted from 100 studies has its own wobble (about ±2 at the 95% level), so 93 or 97 would be equally honest years.",
          "The 80% row is the trade made visible: cheaper confidence (z* = 1.282, narrower bands) buys more misses — one in five bands empty. When s replaces σ (sc-06), widths will also start varying study to study.",
        ],
      },

      practiceConnection: {
        title: "The plus-or-minus every honest report owes you",
        body: [
          "Polling made the form famous: '52%, margin of error ±3 points' is exactly this arithmetic on a proportion — sc-07 builds it. A/B testing platforms quote lift with a confidence band ('checkout conversion up 1.1 points, 95% CI [0.3, 1.9]'), and the decision rule 'does the band clear zero?' is Part D's whole logic in one glance. Clinical trials and their regulators report effect sizes with intervals because 'how precise' matters as much as 'how big' — a treatment effect whose band includes nothing worth having is not yet evidence of value. Industrial quality control runs on the same device: a filling line's average sits inside bands whose width decides how often the line is stopped.",
          "The coverage reading is also a daily management tool. If your team ships 20 metrics a week, each quoted at 95% confidence, about one band a week is wrong — by design, not by scandal. Teams that understand coverage plan for the misses: they repeat before acting on a surprising number, and they distrust 'significant' wins that arrive too conveniently. Teams that do not chase every blip and then blame the method. The interval is the course's whole spine in one device — every number carries its uncertainty with it, and honesty about what a number does NOT say is the skill being taught.",
        ],
        usedBy: ["election polling margin of error", "A/B test readout bands", "clinical trial effect reporting", "SPC control limits", "survey research reporting standards"],
      },

      exercises: [
        {
          id: "sc-05-e1",
          tier: "beginner",
          title: "Build the band, read it right",
          prompt:
            "A page-load study measures 36 random page loads and finds a mean of 100 ms. The population spread is known from long monitoring to be σ = 12 ms. (a) Compute the standard error of the mean. (b) Build the 95% confidence interval for the true mean load time. (c) Write the one-sentence honest reading of '95% confident' for this band.",
          hint: "SE = σ/√n first; then stretch 1.96 SEs each side of 100; the reading is about the procedure, not the band.",
          solution: {
            approach: "Compute the standard error from the known spread, stretch it by the 95% critical value, and attach the one-sentence reading the level actually licenses.",
            steps: [
              { do: "Standard error: spread 12 over the root of 36.", math: "SE = 12/√36 = 2 ms" },
              { do: "Margin: 1.96 standard errors.", math: "m = 1.96 × 2 = 3.92 ms" },
              { do: "Band centred on the study's mean.", math: "100 ± 3.92 = (96.1, 103.9) ms" },
              { do: "The reading, once and correctly.", math: "procedure catch rate 95%; this band: settled, uncheckable" },
            ],
            answer:
              "(96.1, 103.9) ms. The honest sentence: 'mean page load 100 ms, 95% CI 96.1 to 103.9 — a method that catches the true mean in 95% of its uses; whether this band is one of the catches is a fact the study cannot check.'",
          },
        },
        {
          id: "sc-05-e2",
          tier: "intermediate",
          title: "Three misreadings and the survivor",
          prompt:
            "A customer-satisfaction survey returns a 95% confidence interval for the mean rating of (6.8, 7.4) on a 10-point scale. Four statements circulate at the readout. Mark each TRUE or FALSE and give a one-clause reason: (a) 95% of customers rate the service between 6.8 and 7.4. (b) There is a 95% probability that the population mean rating lies between 6.8 and 7.4. (c) If the survey were repeated with new random samples many times, about 95% of the intervals computed the same way would contain the population mean. (d) 95% of future sample means will fall between 6.8 and 7.4.",
          hint: "Ask of each claim what the band actually fences: the average's location, the data's scatter, or the landing zone of future studies.",
          solution: {
            approach: "Hold each claim against what the band actually fences — the average's location — and against what varies (the landing), which is never the fixed truth.",
            steps: [
              { do: "(a) FALSE — the band fences the population mean; individual ratings scatter across the whole scale, far wider than ±0.3.", math: "band fences μ, not the data" },
              { do: "(b) FALSE — the population mean is fixed and this band is finished arithmetic: it caught or missed the instant it was computed.", math: "P(μ ∈ band) is 0 or 1, unobservable" },
              { do: "(c) TRUE — the coverage reading: the procedure that built this band catches the true mean in 95% of its uses.", math: "long-run catch rate = 95%" },
              { do: "(d) FALSE — future sample means cluster around the TRUE mean with this same wobble; this band is centred on this study's landing, so plenty of future means fall outside it.", math: "future x̄ ~ bell(μ, SE), not bell(x̄, anything)" },
            ],
            answer:
              "Only (c). (a) confuses the mean's band with the data's scatter, (b) attaches a probability to a settled fact, and (d) confuses the band you hold with the cluster future averages land in — that cluster is centred on the truth, and your band is centred on your landing.",
          },
        },
        {
          id: "sc-05-e3",
          tier: "advanced",
          title: "The width budget: narrower, or surer — pick one",
          prompt:
            "An A/B team measures average order value per arm; long history puts the person-to-person spread at σ ≈ $28 per order. With 400 orders per arm: (a) compute the width of the 95% confidence interval for a single arm's mean. (b) The team wants that width halved — what n per arm is required? (c) The lead instead proposes quoting 99% confidence at n = 400 — compute that width. (d) In one sentence: why can't the same data buy both a narrower band and higher confidence?",
          hint: "Width = 2 × z* × SE, and the SE carries the only n; compare 1.96 with 2.576 before deciding what quadrupling buys.",
          solution: {
            approach: "Compute the width at each design point from width = 2 × critical value × standard error, then answer the design question with the square-root law from sc-04.",
            steps: [
              { do: "Standard error at 400 orders per arm.", math: "SE = 28/√400 = 28/20 = $1.40" },
              { do: "Width at 95%.", math: "width = 2 × 1.96 × 1.40 = $5.49" },
              { do: "Halve the width: the root under n must double, so the count must quadruple.", math: "n = 4 × 400 = 1,600 per arm" },
              { do: "The 99% alternative at n = 400.", math: "width = 2 × 2.576 × 1.40 = $7.21 — 31% wider than 95%" },
            ],
            answer:
              "$5.49 at 95% with 400 per arm; halving it takes 1,600 per arm; quoting 99% at 400 instead costs $7.21 — wider, not narrower. The data's information is fixed once collected: the level only chooses how much of the bell to enclose, so higher confidence must spend width, and only more data can refund it.",
            check: {
              code: "from math import sqrt\n\nsigma, z95, z99 = 28.0, 1.960, 2.576\nfor n in (400, 1600):\n    se = sigma / sqrt(n)\n    print(f\"n={n:>4}: 95% width = {2 * z95 * se:5.2f} dollars   99% width = {2 * z99 * se:5.2f} dollars\")",
              output: "n= 400: 95% width =  5.49 dollars   99% width =  7.21 dollars\nn=1600: 95% width =  2.74 dollars   99% width =  3.61 dollars",
            },
          },
        },
      ],

      quiz: [
        {
          id: "sc-05-q1",
          prompt:
            "A study reports: 'the 95% confidence interval for mean delivery time is 23.9 to 28.9 minutes.' The correct reading of '95% confident' here is:",
          options: [
            "There is a 95% probability that the true mean delivery time lies between 23.9 and 28.9 minutes",
            "95% of individual deliveries take between 23.9 and 28.9 minutes",
            "The procedure that built this interval catches the true mean in 95% of its uses — this particular interval either does or does not, and the study never learns which",
            "If the study were repeated, 95% of future sample means would land between 23.9 and 28.9 minutes",
          ],
          correctIndex: 2,
          explanation:
            "The true mean is a fixed number and the interval, once computed, is fixed too — it caught or missed in that instant, and no probability can be attached to a settled fact. The 95% is the METHOD's long-run catch rate over its whole career of uses: about 95 of every 100 bands built this way contain their truth.",
        },
        {
          id: "sc-05-q2",
          prompt:
            "One hundred research teams run the same honest study design — same population, same sample size — each building its own 95% confidence interval for μ. About how many of the 100 intervals will contain μ?",
          options: [
            "Exactly 95 — the level guarantees it",
            "About 95, give or take the luck of the draws — and nobody can point to which ones caught",
            "All 100 — 95% confidence means 95% certain each one works",
            "About 50 — half the studies catch, half miss",
          ],
          correctIndex: 1,
          explanation:
            "Coverage is a rate with its own wobble: about 95 catch on average, with a standard deviation of about 2.2 in a run of 100 — so 91 or 98 are ordinary years. Which specific bands missed is unknowable; that is the price of reasoning about a histogram you never see.",
        },
        {
          id: "sc-05-q3",
          prompt: "Same data, three levels. How do the 90%, 95% and 99% intervals compare?",
          options: [
            "Identical — the level is just wording",
            "The 99% interval is the widest: z* rises from 1.645 to 2.576, so confidence is paid for in width; the 90% is the narrowest",
            "The 99% interval is the narrowest — more confidence pins the mean down harder",
            "The widths trade randomly with the level",
          ],
          correctIndex: 1,
          explanation:
            "The SE does not change when the level changes — only the multiplier does: z* = 1.645, 1.96, 2.576 at 90/95/99%. Each step up in confidence stretches the band by the ratio of multipliers (99% is 2.576/1.96 ≈ 31% wider than 95%): you can buy confidence or narrowness, never both from the same data.",
        },
      ],

      misconceptions: [
        {
          myth: "A 95% confidence interval means there is a 95% probability the parameter lies inside this particular interval.",
          why: "It sounds like exactly what the words say, and the frequentist reading of probability is rarely explained.",
          reality:
            "The parameter is fixed and the interval, once computed, is fixed — it caught or missed at that moment: 0 or 1, unobservable. The 95% is the procedure's long-run catch rate, a property of the method's career, not of your one band.",
        },
        {
          myth: "A 95% confidence interval contains 95% of the data (or of future observations).",
          why: "A band drawn around a mean looks like a fence around the swarm.",
          reality:
            "The interval fences the AVERAGE, not the individuals — the data's own scatter is usually far wider than the standard error, so a correct 95% CI for a mean can exclude most of the raw data. Fencing observations is a different tool (a prediction interval), at a different width.",
        },
        {
          myth: "99% confidence is strictly better, so always report 99%.",
          why: "More confidence sounds free, and nobody prices vagueness.",
          reality:
            "Confidence is bought with width: 99% bands are 31% wider than 95% (2.576 vs 1.96) — vaguer statements that are harder to act on. The level is a choice about how wrong the career's record may be, and 95% is a convention, not a virtue.",
        },
        {
          myth: "A wide interval means the study was badly done.",
          why: "Narrow feels like quality, wide feels like failure.",
          reality:
            "Width is mostly the data's own scatter and the sample's size — 2·z*·σ/√n — not the researcher's care. An honest wide band on a small, messy study is more trustworthy than a falsely narrow one; the dishonest ways to shrink a band are sc-02's territory.",
        },
      ],

      takeaways: [
        "x̄ ± z*·σ/√n: centre on the average, stretch z* standard errors each way — that is the whole machine.",
        "The one trick: 'the average lands within 1.96 SEs of the truth in 95% of studies' reads identically as 'the truth is within 1.96 SEs of the average' — the landing's fence becomes the truth's net.",
        "95% confident describes the procedure's career — it catches the truth in 95% of its uses; any one band has already caught or missed, and you never learn which.",
        "Confidence is bought with width: z* runs 1.645, 1.96, 2.576 at 90/95/99% — pick your price, or spend more data.",
        "The σ in the formula is a gift practice rarely receives: s must stand in, and that swap's cost is sc-06's topic.",
      ],
    },
];
