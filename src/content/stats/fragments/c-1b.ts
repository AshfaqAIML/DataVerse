/**
 * PART C — SAMPLING AND ESTIMATION, fragment 1b (chunk SC-C1b): lesson sc-06.
 *
 * sc-06 admits what sc-05 quietly assumed: the population spread σ is almost
 * never known, and estimating it with s from the same few numbers forces the
 * fence outward — Student's t, the fat-tailed bell, the n − 1 degrees of
 * freedom, the t interval x̄ ± t*·s/√n, and the paired-difference preview
 * that Part D's t-tests build on.
 *
 * Every Python output below is the real stdout of the snippet, produced by
 * running it on CPython (chunk-protocol amendment to the master brief).
 */
import type { StatLesson } from "@/lib/statscourse/types";

export const fragC1b: StatLesson[] = [
    // =========================================================================
    // sc-06 — THE t DISTRIBUTION AND SMALL SAMPLES
    // =========================================================================
    {
      slug: "sc-06",
      title: "The t Distribution and Small Samples",
      minutes: 30,
      summary:
        "sc-05's fence quietly assumed the population spread was known. Real studies guess the spread from the same few numbers as the average — and the honest price is Student's t: a fat-tailed bell whose fence starts far out at n = 5 and melts toward 1.96 as evidence piles up.",
      objectives: [
        "Explain, in plain words, why replacing the unknown σ with s forces the fence outward — the two-uncertainties argument",
        "Build the 95% t interval x̄ ± t*·s/√n and read t*(0.975, n − 1) from software or a table",
        "Say what the degrees of freedom n − 1 count — one honest sentence, no hand-waving",
        "Compare t* with z* at n = 5, 10, 30, 100 and state when the fat-tail premium matters",
        "Recognise paired data as a one-sample t on the per-person differences — the bridge Part D crosses",
      ],
      prerequisites: ["sc-05"],

      analogy: {
        scene:
          "A barista opens a coffee cart on a train-station corner she has never worked before. Every evening she writes the morning's customer count in a little book: fourteen numbers, wobbling between 180 and 260. If she had worked THIS corner for three years she would know its rhythm in her bones — not just the typical morning but, more importantly, how wildly mornings swing: a steady corner where every Monday looks like every Friday, or a moody one that surges with the weather and dies when the trains do. On day fifteen she owns neither fact. The book's average is her only guess at the typical morning, and the book's own up-and-down is her only clue about the corner's wildness — a clue drawn from the same fourteen days. A stretch of freakishly tame mornings would persuade her the corner is steadier than it is, and she would trust her average far too much. A wise owner hedges accordingly: planning margins generous while the book is thin, narrowing only as the pages fill.",
        bridge:
          "Last lesson's fence-building recipe quietly assumed three years on the corner — a spread known in advance. This lesson is day fifteen: when the wildness itself must be guessed from the same thin book as the average, the honest fence moves outward, and how far is priced by a bell with fat tails.",
      },

      intuition: [
        "Here is the hidden luxury in the previous lesson's arithmetic. The recipe x̄ ± 1.96·SE looks like one formula, but it smuggles in a fact almost no real study owns: that you already know how spread out the population is — three years of corner history, a certified tape measure, a census. When the spread is known, only one thing wobbles from study to study (the average), the ordinary bell describes that wobble exactly, and 1.96 fences it honestly. Almost every real study — a pilot, a clinical cohort, a canary rollout, an A/B readout in its first hour — has no such history. The spread must be squeezed out of the very same handful of numbers that produced the average. One pile of data, two guesses: the typical value, and the wildness.",
        "Guessing the wildness is what breaks the fence, and the mechanism is worth seeing slowly. Your sample's own up-and-down is itself a lottery draw: some samples catch the population's full temperament, others — by luck — catch an unusually tame stretch. When your handful happens to be tame, your guess at the wildness lands too low, your computed wobble shrinks, and the fence you build is too tight — while looking perfectly respectable, because tame days look exactly like ordinary days. Nothing is wrong with the average's own wobble; what changed is that a SECOND quantity is now estimated, and its errors leak into the margin. The cure is not a new average but a wider fence — and how much wider should depend on how much evidence stands behind the wildness guess. Five days: hedge hard. A hundred days: the hedge is nearly free.",
        "In 1908 a young chemist at the Guinness brewery in Dublin, William Sealy Gosset, hit exactly this problem: quality checks on small batches of barley and stout, never enough measurements for the known-spread recipes, and an employer who banned employees from publishing. He published anyway, under the pen name 'Student', and the bell he derived — Student's t — is the one this lesson wears. It is the shape of the standardized average when the spread is a guess: same centre, same total area, measurably fatter tails — fattest when the book is thinnest, slimming toward the ordinary bell as the pages fill. Reading the 95% fence off the fat-tailed bell puts it farther out: with five observations, more than 40% farther; with thirty, about 4%; with a hundred, barely 1%.",
        "Two consequences, one humble and one liberating. Humble: small studies are not exempt from honesty — a fence that ignores the guessed spread claims borrowed confidence, promising 95% while delivering roughly 91–93% at small sizes. Liberating: small studies are not worthless either. For reasonably bell-ish data, the fat-tailed fence keeps the 95% promise at ANY sample size — the price of few observations is a wider interval, not a broken one (a wildly skewed parent adds sc-04's CLT caveat on top). And the same machinery quietly powers one of the most useful designs in data work: measure the same people before and after a change, take each person's difference, and treat those differences as your one small sample — every person their own control, their personal quirks cancelled in the subtraction. That paired move, which Part D formalizes as the paired t-test, is nothing but this lesson's recipe applied to differences.",
      ],

      terminology: [
        {
          term: "Student's t distribution",
          symbol: "t(ν)",
          plain: "A bell with fat tails, for when the spread is a guess from the same small pile of numbers as the average.",
          formal:
            "The exact distribution of (x̄ − μ)/(s/√n) for a random sample of size n from a normal population; heavier-tailed than the standard normal, thinning to it as the degrees of freedom ν grow. Derived by W. S. Gosset ('Student'), Guinness brewery, 1908.",
        },
        {
          term: "Degrees of freedom",
          symbol: "df = n − 1",
          plain: "How many of the sample's swings are still free once the average has taken its share — one number already spent.",
          formal:
            "The count of independent deviations entering the spread estimate: the n values (xᵢ − x̄) must sum to zero, so the mean consumes one and leaves n − 1 free — the denominator of s² and the index that selects the t curve.",
        },
        {
          term: "t critical value",
          symbol: "t*(0.975, n−1)",
          plain: "The 95% fence distance read from the fat-tailed bell — always a touch farther out than the known-spread fence 1.96.",
          formal:
            "The 97.5th percentile of t with n − 1 degrees of freedom; for a 95% two-sided interval it replaces z* = 1.96 whenever σ is estimated by s. t* > z* at every finite n, and t* → 1.96 as n grows.",
        },
        {
          term: "The t confidence interval",
          symbol: "x̄ ± t*·s/√n",
          plain: "Last lesson's recipe with two honest swaps: the unknown spread replaced by the sample's own s, and the fence pulled out to the t curve's number.",
          formal:
            "The interval x̄ ± t*(0.975, n − 1)·s/√n: the procedure catches μ in 95% of uses for normal data (approximately otherwise, via the CLT), at any sample size n ≥ 2.",
        },
        {
          term: "Paired data",
          symbol: "d",
          plain: "Before-and-after on the same people or things — each one its own quiet control.",
          formal:
            "Measurements collected as matched pairs; the analysis reduces to a one-sample t on the per-pair differences d = after − before with df = n − 1, the design Part D's paired t-test formalizes.",
        },
      ],

      visuals: [
        {
          kind: "graph",
          spec: {
            xMin: -5,
            xMax: 5,
            yMin: 0,
            yMax: 0.46,
            curves: [
              {
                expr: "exp(-(x**2)/2)/sqrt(2*pi)",
                label: "normal — spread known",
                color: "#0ea5e9",
              },
              {
                expr: "0.395518579/((1 + (x**2)/29)**15)",
                label: "t, df = 29 (n = 30)",
                color: "#059669",
              },
              {
                expr: "0.375/((1 + (x**2)/4)**2.5)",
                label: "t, df = 4 (n = 5)",
                color: "#dc2626",
              },
            ],
            vLines: [
              { x: 1.96, label: "z* = 1.96", dashed: true },
              { x: 2.776, label: "t*(df 4) = 2.776", dashed: true },
            ],
            caption:
              "Same centre, same total area, different tail. The n = 5 t curve (red) sits below the normal in the middle and above it in the tails — so its middle 95% stands at 2.78, not 1.96. By n = 30 (green) the curves nearly touch and the premium is about 4%. The mirrored fences on the negative side carry the other 2.5% each: t* is symmetric, just wider.",
          },
        },
        {
          kind: "lab",
          lab: "confidence",
          title: "The coverage gym: small n, t on and off — does the 95% promise hold?",
        },
      ],

      derivation: {
        title: "From z to t: why the fence moves out, and by exactly how much",
        intro:
          "sc-05's recipe hides one assumption: σ known. Replace it with s and every step must be re-audited — the price turns out to be a new fence number, and the table of those numbers is this lesson's whole payload.",
        steps: [
          {
            do: "Write last lesson's fence in full — and say its hidden assumption out loud.",
            math: "x̄ ± 1.96·σ/√n   — valid only when σ is KNOWN",
            why: "1.96 fences the middle 95% of (x̄ − μ)/(σ/√n), which is exactly the standard bell when the parent is normal — sb-08's curve, sc-04's CLT.",
          },
          {
            do: "Admit the real world: the population spread is a stranger; the study knows only s, computed from deviations around the sample's own mean.",
            math: "s = √( Σ(xᵢ − x̄)² / (n − 1) )",
            why: "The n deviations (xᵢ − x̄) must sum to zero — the mean already spent one, leaving n − 1 free: the degrees of freedom.",
          },
          {
            do: "Standardize with the estimate standing in for the truth.",
            math: "T = (x̄ − μ) / (s/√n)",
          },
          {
            do: "Watch the denominator wobble: a freakishly tight sample lands s small, and T balloons — mass sprays outward, tails fatten.",
            math: "s small (by luck) → |T| large   — extra tail mass",
            why: "Known σ: one wobbly piece (x̄). Estimated σ: two (x̄ and s) — dividing by a too-small s inflates T in either direction.",
          },
          {
            do: "State Gosset's 1908 result: for normal data this ratio follows the t curve with n − 1 degrees of freedom — fat tails at small df, thinning to the normal as df grows.",
            math: "T ~ t(n − 1):  fatter tails at small df → N(0, 1) as df → ∞",
          },
          {
            do: "Rebuild the fence: for a 95% interval read the 97.5th percentile of t(n − 1) — one aligned computation at the four sample sizes that matter.",
            math: "t*(0.975):  2.776 (n=5) · 2.262 (n=10) · 2.045 (n=30) · 1.984 (n=100)   — z* = 1.960",
            why: "Each entry is the 97.5th percentile of t with n − 1 df; the programming block below computes every one of them from scratch, stdlib only.",
          },
          {
            do: "Convert to the honest currency: the premium in fence distance — the fat-tail rent, shrinking to zero.",
            math: "premium:  +41.7% · +15.4% · +4.4% · +1.2% → 0%",
          },
        ],
        result:
          "The t interval x̄ ± t*(0.975, n − 1)·s/√n: sc-05's recipe with the honest multiplier. The fat-tail premium is the rent paid for estimating the spread from the same few numbers — enormous at n = 5, forgotten by n = 100.",
      },

      examples: [
        {
          title: "Example 1 — A sixteen-session pilot, fenced honestly",
          problem:
            "A supermarket pilots self-checkout and times 16 sessions during one quiet week: mean 3.4 minutes, s = 0.9 minutes. Management asks for 'the average session time, ± honest 95% margin'. Build it — then show what the known-spread shortcut would have claimed.",
          steps: [
            {
              do: "The wobble of the average, with s standing in for the unknown σ.",
              math: "SE = s/√n = 0.9/√16 = 0.225 min",
            },
            {
              do: "The fence: n = 16 means df = 15 — read the 97.5th percentile of t, not of the bell.",
              math: "t*(0.975, 15) = 2.131   (not 1.96)",
            },
            { do: "Margin of error.", math: "2.131 × 0.225 = 0.48 min" },
            {
              do: "The interval — with the shortcut's version beside it.",
              math: "3.4 ± 0.48 = (2.92, 3.88);  shortcut: 3.4 ± 0.44 = (2.96, 3.84)",
            },
          ],
          answer:
            "Average session 3.4 minutes, 95% interval (2.92, 3.88) minutes. The z-shortcut's (2.96, 3.84) is narrower by about 0.04 minutes each side — and that sliver is unearned: at n = 16 the z fence actually keeps its promise in about 93.1% of studies, not 95%. The t interval is the one that keeps the promise.",
          check: {
            code: "import math\n\ndef t_cdf(x, df, n=4000):\n    lg = math.lgamma((df + 1)/2) - math.lgamma(df/2) - 0.5*math.log(df*math.pi)\n    pdf = lambda t: math.exp(lg - (df + 1)/2 * math.log(1 + t*t/df))\n    h = x/n\n    s = pdf(x) + sum((4 if i % 2 else 2) * pdf(i*h) for i in range(1, n))\n    return 0.5 + (pdf(0) + s) * h / 3\n\ndef t_star(df, q=0.975):\n    lo, hi = 0.0, 100.0\n    for _ in range(60):\n        mid = (lo + hi) / 2\n        lo, hi = (mid, hi) if t_cdf(mid, df) < q else (lo, mid)\n    return (lo + hi) / 2\n\nxbar, s, n = 3.4, 0.9, 16\nse = s / n**0.5\nt15 = t_star(15)\nprint(f\"t*(0.975, 15) = {t15:.3f}   SE = 0.9/sqrt(16) = {se:.3f} min\")\nprint(f\"t interval: 3.4 ± {t15*se:.2f}  ->  ({xbar - t15*se:.2f}, {xbar + t15*se:.2f}) min\")\nprint(f\"z interval: 3.4 ± {1.96*se:.2f}  ->  ({xbar - 1.96*se:.2f}, {xbar + 1.96*se:.2f}) min\")\nprint(f\"exact coverage of that z fence at n=16: {2*t_cdf(1.96, 15) - 1:.1%}\")",
            output:
              "t*(0.975, 15) = 2.131   SE = 0.9/sqrt(16) = 0.225 min\nt interval: 3.4 ± 0.48  ->  (2.92, 3.88) min\nz interval: 3.4 ± 0.44  ->  (2.96, 3.84) min\nexact coverage of that z fence at n=16: 93.1%",
            note: "The last line is exact, not simulated: the z fence's true coverage at df = 15 is a tail probability of the t curve itself, 2·F(1.96) − 1 — the shortcut's quiet haircut.",
          },
        },
        {
          title: "Example 2 — Ten baristas, before and after (the paired preview)",
          problem:
            "A café retrains 10 baristas on a new pour method. Each barista's mean pour time is clocked before and after training, and the per-barista changes (after − before) average −0.9 seconds with s = 1.2 seconds. Fence the mean change at 95%.",
          steps: [
            {
              do: "The data are the 10 differences — each barista her own control; steady hands and shaky hands cancel themselves out.",
              math: "d = after − before,  n = 10",
            },
            { do: "Wobble of the average difference.", math: "SE = 1.2/√10 = 0.379 s" },
            { do: "Fence from t with df = 9.", math: "t*(0.975, 9) = 2.262" },
            {
              do: "Margin and interval.",
              math: "2.262 × 0.379 = 0.86 → −0.9 ± 0.86 = (−1.76, −0.04) s",
            },
          ],
          answer:
            "Mean change −0.9 seconds per pour, 95% interval (−1.76, −0.04): compatible with improvements as large as 1.76 seconds and as small as 0.04 — the interval just grazes 'no change', a boundary Part D's tests will interrogate formally. Notice what the paired design bought: person-to-person pour-speed differences are gone from the wobble entirely.",
          check: {
            code: "import math\n\ndef t_star(df, q=0.975):\n    lg = math.lgamma((df + 1)/2) - math.lgamma(df/2) - 0.5*math.log(df*math.pi)\n    def pdf(x): return math.exp(lg - (df + 1)/2 * math.log(1 + x*x/df))\n    def cdf(x, n=4000):\n        h = x/n\n        s = pdf(x) + sum((4 if i % 2 else 2) * pdf(i*h) for i in range(1, n))\n        return 0.5 + (pdf(0) + s) * h / 3\n    lo, hi = 0.0, 100.0\n    for _ in range(60):\n        mid = (lo + hi) / 2\n        lo, hi = (mid, hi) if cdf(mid) < q else (lo, mid)\n    return (lo + hi) / 2\n\ndbar, sd, n = -0.9, 1.2, 10\nt9 = t_star(9)\nse = sd / n**0.5\nprint(f\"t*(0.975, 9) = {t9:.3f}   SE = 1.2/sqrt(10) = {se:.3f} s\")\nprint(f\"95% interval for the mean change: {dbar - t9*se:.2f} to {dbar + t9*se:.2f} s\")\nprint(\"each barista is their own control: n = 10 differences, df = 9\")",
            output:
              "t*(0.975, 9) = 2.262   SE = 1.2/sqrt(10) = 0.379 s\n95% interval for the mean change: -1.76 to -0.04 s\neach barista is their own control: n = 10 differences, df = 9",
            note: "Same recipe, one substitution: the differences ARE the sample. Part D's paired t-test is this interval interrogating zero.",
          },
        },
      ],

      programming: {
        intro:
          "No statistics library required: the t fence numbers, computed from first principles. The script builds the t density from two gamma-function constants, accumulates its area with Simpson's rule, and binary-searches the 97.5th percentile — printing the premium table the derivation just promised, for n = 5, 10, 30, 100.",
        code: "import math\n\ndef t_star(df, q=0.975):\n    lg = math.lgamma((df + 1)/2) - math.lgamma(df/2) - 0.5*math.log(df*math.pi)\n    def pdf(x): return math.exp(lg - (df + 1)/2 * math.log(1 + x*x/df))\n    def cdf(x, n=2000):\n        h = x/n\n        s = pdf(x) + sum((4 if i % 2 else 2) * pdf(i*h) for i in range(1, n))\n        return 0.5 + (pdf(0) + s) * h / 3\n    lo, hi = 0.0, 100.0\n    for _ in range(60):\n        mid = (lo + hi) / 2\n        lo, hi = (mid, hi) if cdf(mid) < q else (lo, mid)\n    return (lo + hi) / 2\n\nz = 1.959963985\nprint(f\"sigma known (z*): {z:.3f} fence\")\nfor n in (5, 10, 30, 100):\n    t = t_star(n - 1)\n    print(f\"n = {n:>3} (df = {n-1:>2}): t* = {t:.3f}   premium {(t - z)/z:+.1%}\")",
        output:
          "sigma known (z*): 1.960 fence\nn =   5 (df =  4): t* = 2.776   premium +41.7%\nn =  10 (df =  9): t* = 2.262   premium +15.4%\nn =  30 (df = 29): t* = 2.045   premium +4.4%\nn = 100 (df = 99): t* = 1.984   premium +1.2%",
        explanation: [
          "math.lgamma is the log of the gamma function — the t density's normalizing constant is a ratio of gammas, and logs keep the arithmetic stable at any df.",
          "Simpson's rule accumulates the density's area from the centre outward, and 60 bisection steps invert it: the x whose accumulated area reaches 0.975 is t*.",
          "The premium column is the lesson in one number: +41.7% at n = 5 collapsing to +1.2% at n = 100 — the rent on a guessed spread, melting as the book thickens.",
          "Change 0.975 to 0.995 and you hold the 99% fence; change df and you hold any sample size — the whole t table in twenty lines, stdlib only.",
        ],
      },

      practiceConnection: {
        title: "Where the fat-tailed fence quietly runs the world",
        body: [
          "Every small-sample readout you will ever produce lands here. A/B tests in their first hours of traffic; clinical trials in rare diseases, where a dozen patients can be the whole cohort; canary deployments judged on a handful of servers; usability studies with five to ten participants; lab assays run in triplicate. In each, the spread is estimated from the data at hand, so the t interval — not z — is the honest machinery, and the tools know it: R's t.test(), SciPy's t distribution, and statsmodels' interval methods all switch to t the moment σ leaves the room. The professional reflex when a report or dashboard shows '± 1.96·s/√n' on small n: flag it — that fence is claiming three years of history it does not have.",
          "The deeper habit is asking WHAT estimated the spread. Big-n dashboards can lean on z because the premium has melted — under 1% past a few hundred observations, exactly as the premium table says. But the moment sample sizes shrink — a sliced segment, a small market, a Monday-morning readout — the premium returns, and quiet z-fences start delivering as little as 91% while wearing a 95% badge. And the paired design deserves a bookmark: before/after on the same users, the same servers, the same stores is the cheapest precision money can buy, because each unit cancels its own quirks in the subtraction. Part D's paired t-test is this lesson run on differences.",
        ],
        usedBy: [
          "A/B test readouts (early traffic)",
          "clinical trial confidence intervals",
          "canary deployment checks",
          "small-n usability studies",
          "lab replicate assays (QC)",
        ],
      },

      exercises: [
        {
          id: "sc-06-e1",
          tier: "beginner",
          title: "Your first t interval, one substitution",
          prompt:
            "A coffee cart's first 25 mornings on a new corner average 212 cups with s = 34 cups. The table value is t*(0.975, 24) = 2.064. (a) Compute the standard error. (b) Build the 95% t interval. (c) In one sentence, compare it with the 1.96·SE interval the old recipe would have printed.",
          hint: "SE = s/√n with n = 25 — a clean square root; then 212 ± 2.064·SE.",
          solution: {
            approach:
              "The recipe changes in exactly two places: the fence number comes from t at df = 24, and s stands in for the unknown σ. Everything else is sc-05's arithmetic, untouched.",
            steps: [
              { do: "Standard error.", math: "SE = 34/√25 = 34/5 = 6.8 cups" },
              { do: "Margin with the t fence.", math: "2.064 × 6.8 = 14.0 cups" },
              { do: "Interval.", math: "212 ± 14.0 = (198.0, 226.0) cups" },
              {
                do: "The old recipe's fence, for contrast.",
                math: "1.96 × 6.8 = 13.3 → (198.7, 225.3)",
              },
            ],
            answer:
              "95% interval: (198.0, 226.0) cups. The z version (198.7, 225.3) is 0.71 cups narrower on the margin — a sliver of unearned confidence: at n = 25 the z fence covers about 93.8% of studies, not 95%. Only a fence that knows the spread was guessed can honestly print 95%.",
            check: {
              code: "n, xbar, s = 25, 212.0, 34.0\nse = s / n**0.5\nme_t, me_z = 2.064 * se, 1.96 * se\nprint(f\"SE = 34/sqrt(25) = {se:.1f} cups\")\nprint(f\"t fence (t* = 2.064): 212 ± {me_t:.2f} -> ({xbar - me_t:.1f}, {xbar + me_t:.1f})\")\nprint(f\"z fence (z* = 1.960): 212 ± {me_z:.2f} -> ({xbar - me_z:.1f}, {xbar + me_z:.1f})\")\nprint(f\"the z fence is narrower by {me_t - me_z:.2f} cups of unearned confidence\")",
              output:
                "SE = 34/sqrt(25) = 6.8 cups\nt fence (t* = 2.064): 212 ± 14.04 -> (198.0, 226.0)\nz fence (z* = 1.960): 212 ± 13.33 -> (198.7, 225.3)\nthe z fence is narrower by 0.71 cups of unearned confidence",
            },
          },
        },
        {
          id: "sc-06-e2",
          tier: "intermediate",
          title: "Audit the careless analyst",
          prompt:
            "A latency report on 12 servers claims 'mean 48 ms, 95% CI 48 ± 3.39 ms' — the analyst used 1.96·s/√n with s = 6 ms. (a) Build the honest interval (t*(0.975, 11) = 2.201). (b) Quantify the premium in ms and in percent. (c) In one sentence: at roughly what sample size does this shortcut stop mattering, and why?",
          hint: "Premium = t* − z* on the fence, in SE units; scan the premium table for where it drops under about 1%.",
          solution: {
            approach:
              "Rebuild both fences from the same SE, then read the difference as the price of pretending the spread was known. When the shortcut stops mattering is a question about the premium's trend with df.",
            steps: [
              { do: "Standard error (shared by both fences).", math: "SE = 6/√12 = 1.732 ms" },
              { do: "Honest margin and interval.", math: "2.201 × 1.732 = 3.81 → (44.19, 51.81) ms" },
              {
                do: "Careless margin and interval.",
                math: "1.960 × 1.732 = 3.39 → (44.61, 51.39) ms",
              },
              {
                do: "Premium, and the trend with n.",
                math: "3.81 − 3.39 = 0.42 ms ≈ 12.3% wider;  df 99 still carries +1.2%",
              },
            ],
            answer:
              "Honest interval (44.19, 51.81) ms; the report's (44.61, 51.39) ms is 0.42 ms too narrow — 12.3% of margin missing. The shortcut stops mattering only by the low hundreds of observations (df 99 still carries +1.2%, and the premium dips under 1% around 150): below that, every z-fence built on an estimated s quietly shaves coverage.",
            check: {
              code: "n, xbar, s = 12, 48.0, 6.0\nse = s / n**0.5\nt11, z = 2.200985, 1.959964\nme_t, me_z = t11 * se, z * se\nprint(f\"SE = 6/sqrt(12) = {se:.4f} ms\")\nprint(f\"honest t fence:  48 ± {me_t:.3f} -> ({xbar - me_t:.2f}, {xbar + me_t:.2f}) ms\")\nprint(f\"careless z fence: 48 ± {me_z:.3f} -> ({xbar - me_z:.2f}, {xbar + me_z:.2f}) ms\")\nprint(f\"premium: {me_t - me_z:.3f} ms ({t11/z - 1:.1%} wider at n = 12)\")",
              output:
                "SE = 6/sqrt(12) = 1.7321 ms\nhonest t fence:  48 ± 3.812 -> (44.19, 51.81) ms\ncareless z fence: 48 ± 3.395 -> (44.61, 51.39) ms\npremium: 0.417 ms (12.3% wider at n = 12)",
            },
          },
        },
        {
          id: "sc-06-e3",
          tier: "advanced",
          title: "Catch the undercovering red-handed",
          prompt:
            "Prove the lesson's central claim by simulation, then exactly. Population: mean 50, spread 4, normal. Draw 20,000 studies of n = 9 (seed 1908); for each, compute x̄ and s and build BOTH the t interval (fence t*(0.975, 8) = 2.306) and the z-with-s interval (fence 1.96). Report each procedure's empirical coverage. Then compute the z fence's EXACT coverage as 2·F(1.96) − 1 under the t curve with 8 degrees of freedom, and explain in one sentence why simulation and exact arithmetic agree. (Starter below.)",
          hint:
            "An interval covers μ exactly when |x̄ − μ| ≤ fence·s/√n; count, divide by 20,000. For the exact part, integrate the t density from 0 to 1.96 and use the curve's symmetry.",
          starter:
            "import math, random\nrandom.seed(1908)\nmu, sigma, n, B = 50.0, 4.0, 9, 20_000\n# TODO: t8 = 2.306 (or compute it); loop B times:\n#   sample n gaussians; xbar; s with denominator n-1\n#   t interval covers?  |xbar - mu| <= t8 * s/sqrt(n)\n#   z interval covers?  |xbar - mu| <= 1.96 * s/sqrt(n)\n# TODO: print both coverages; then exact 2*F_t8(1.96) - 1\n",
          solution: {
            approach:
              "Coverage is a counting experiment — sc-05's procedure-coverage reading made literal. Simulate many studies and tally catches for each fence; the exact answer treats the z-with-s coverage as a probability under the t(8) curve, which Simpson's rule evaluates to any precision.",
            steps: [
              {
                do: "The coverage event, algebraically — the fence condition is a statement about the t ratio.",
                math: "|x̄ − μ| ≤ fence·s/√n  is the same event as  |t(8)| ≤ fence",
              },
              {
                do: "So the z fence's coverage is a t(8) tail probability.",
                math: "P(|t(8)| ≤ 1.96) = 2·F(1.96) − 1",
              },
              {
                do: "Simulate 20,000 studies and tally both fences.",
                math: "t fence ≈ 95.0%;  z fence ≈ 91.5%   (seed 1908)",
              },
              {
                do: "Exact computation confirms the shortfall is structural, not luck.",
                math: "2·F(1.96) − 1 = 91.4%  — the simulation's 91.5% is that number plus Monte-Carlo wobble",
              },
            ],
            answer:
              "The t fence caught μ in 95.0% of the 20,000 studies; the z-with-s fence in 91.5% — and the exact arithmetic says 91.4%, confirming the gap is the fat-tail premium, not sampling noise. At n = 9, a 95% badge on a 1.96·s/√n fence overstates its confidence by 3.6 points.",
            check: {
              code: "import math, random\n\ndef t_cdf(x, df, n=4000):\n    lg = math.lgamma((df + 1)/2) - math.lgamma(df/2) - 0.5*math.log(df*math.pi)\n    pdf = lambda t: math.exp(lg - (df + 1)/2 * math.log(1 + t*t/df))\n    h = x/n\n    s = pdf(x) + sum((4 if i % 2 else 2) * pdf(i*h) for i in range(1, n))\n    return 0.5 + (pdf(0) + s) * h / 3\n\ndef t_star(df, q=0.975):\n    lo, hi = 0.0, 100.0\n    for _ in range(60):\n        mid = (lo + hi) / 2\n        lo, hi = (mid, hi) if t_cdf(mid, df) < q else (lo, mid)\n    return (lo + hi) / 2\n\nrandom.seed(1908)\nmu, sigma, n, B = 50.0, 4.0, 9, 20_000\nt8 = t_star(8)\nhit_t = hit_z = 0\nfor _ in range(B):\n    xs = [random.gauss(mu, sigma) for _ in range(n)]\n    xbar = sum(xs) / n\n    s = math.sqrt(sum((x - xbar)**2 for x in xs) / (n - 1))\n    hit_t += abs(xbar - mu) <= t8 * s / n**0.5\n    hit_z += abs(xbar - mu) <= 1.96 * s / n**0.5\nprint(f\"20,000 studies at n = 9 (mu = 50, sigma = 4):\")\nprint(f\"t fence ({t8:.3f}): caught mu in {hit_t/B:.1%} of studies\")\nprint(f\"z fence (1.960): caught mu in {hit_z/B:.1%} of studies\")\nprint(f\"exact z-fence coverage at df = 8: {2*t_cdf(1.96, 8) - 1:.1%}\")",
              output:
                "20,000 studies at n = 9 (mu = 50, sigma = 4):\nt fence (2.306): caught mu in 95.0% of studies\nz fence (1.960): caught mu in 91.5% of studies\nexact z-fence coverage at df = 8: 91.4%",
            },
          },
        },
      ],

      quiz: [
        {
          id: "sc-06-q1",
          prompt:
            "A report on eight canary servers claims 'mean latency ± 1.96·s/√n (95%)'. The deepest problem is:",
          options: [
            "Nothing is wrong — 1.96 is the right 95% number for roughly normal data",
            "s is itself an estimate from the same eight servers, so the fence must come from t(7); 1.96 undercovers at small n",
            "Eight observations is too few for any 95% interval to be meaningful",
            "The data look roughly normal, and normality is what pins the fence at 1.96",
          ],
          correctIndex: 1,
          explanation:
            "The 1.96 fence is honest only when the SPREAD is known in advance — normality of the data is a different condition entirely. With s estimated from the same sample, the standardized mean follows t(7), whose 97.5th percentile is 2.365; the report's z fence promises 95% and delivers about 90.9%.",
        },
        {
          id: "sc-06-q2",
          prompt:
            "Which multiplier belongs in a 95% interval for a mean from n = 30 measurements when the spread is estimated from the data?",
          options: [
            "1.645 — the 95% one-sided fence",
            "1.960 — the known-spread fence, and n ≥ 30 makes it exact",
            "2.045 — t*(0.975, 29), the estimated-spread fence at df = 29",
            "2.776 — t*(0.975, 4), the fence for n = 5",
          ],
          correctIndex: 2,
          explanation:
            "Estimated spread means t with n − 1 = 29 degrees of freedom: t* = 2.045, about 4.4% farther out than 1.96. The gap is small at n = 30 but real, and software uses t automatically — 'n ≥ 30 makes z exact' is the same folklore sc-03 and sc-04 already retired.",
        },
        {
          id: "sc-06-q3",
          prompt: "The degrees of freedom are n − 1 because:",
          options: [
            "the n deviations from the sample mean must sum to zero — the mean already consumed one, leaving n − 1 free",
            "the first observation is used up computing the mean and carries no spread information",
            "it is a 1908 typesetting convention from Gosset's printed tables that happened to stick",
            "s² is computed from n + 1 numbers, one of which is the mean",
          ],
          correctIndex: 0,
          explanation:
            "Once x̄ is fixed, only n − 1 of the deviations (xᵢ − x̄) can roam — the last is pinned by the requirement that they all balance to zero. That is the honest count of free swing in the spread estimate, and it is why s² divides by n − 1.",
        },
      ],

      misconceptions: [
        {
          myth: "Once n reaches 30 you can safely use 1.96 with s.",
          why: "The folklore '30 is enough' is repeated in a thousand course notes, and the damage at n = 30 looks trivial.",
          reality:
            "t*(0.975, 29) = 2.045, not 1.960 — a 4.4% wider fence, and a z-fence that covers about 94.0% instead of 95% at n = 30. The cost of typing t instead of z is zero — every statistics library does it for free — so the honest default is t whenever the spread is estimated. 'Exactly 30' is folklore, as sc-03 already said.",
        },
        {
          myth: "The t distribution is a model of the data — fat tails mean the data themselves are extreme.",
          why: "It sits in the menu of named distributions next to the normal, so it feels like a claim about the population's shape.",
          reality:
            "t is not about the data's shape at all; it is the sampling distribution of the standardized mean when the spread is estimated. Perfectly normal data still produce t-distributed standardized means — the fat tails price the estimation, not the population.",
        },
        {
          myth: "Small samples cannot support honest intervals.",
          why: "'You need at least 30' gets taught as a law of nature, so n = 8 feels illegal.",
          reality:
            "The t interval keeps its 95% promise at any n ≥ 2 for roughly normal data — the price of few observations is a WIDER interval (fence 2.365 at n = 8), not a broken one. What small samples cannot survive is bias (sc-02): no fence prices a tilted frame.",
        },
        {
          myth: "Swapping s for σ is cosmetic — the formula looks the same.",
          why: "On the page, x̄ ± 1.96·s/√n and x̄ ± 1.96·σ/√n differ by one letter.",
          reality:
            "That letter changes the sampling distribution: s is a lottery variable with its own wobble, so the standardized mean sprays into fat tails. The swap without the wider fence is exactly the undercovering the exercises catch: 91.4% coverage at n = 9, not 95%.",
        },
      ],

      takeaways: [
        "When the spread is estimated (nearly always), the fence comes from t, not z: x̄ ± t*(0.975, n − 1)·s/√n.",
        "t* > z* at every n: 2.776 at n = 5, 2.045 at n = 30, 1.984 at n = 100 — the premium melts toward zero but never flips sign.",
        "The n − 1 is honest arithmetic: deviations around the sample mean sum to zero, so the spread estimate owns n − 1 free swings.",
        "Small samples buy honesty with width, not with broken promises — the t interval holds 95% at any n ≥ 2, while a z-fence built on s delivers 91.4% at n = 9.",
        "Paired data turns two noisy measurements into one clean difference per subject — each unit its own control, and Part D's paired t-test builds exactly there.",
      ],
    },
];
