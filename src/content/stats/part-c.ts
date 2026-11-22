/**
 * PART C — SAMPLING AND ESTIMATION: From Sample to Truth
 *
 * Eight lessons: why a small honest scoop can speak for a huge population,
 * the ways samples lie, the sampling distribution of the mean, the standard
 * error and the CLT, confidence intervals for means and proportions, sample
 * size planning, and the bootstrap.
 *
 * Authoring rules (mirrored in scripts/verify-stats-outputs.ts):
 *   - Every Python output is computed, never hand-written (COMPUTE + --fix).
 *   - Every lesson walks all ten pedagogical steps.
 *   - Prerequisites: each lesson includes the previous one (the spine).
 */
import type { StatPart } from "@/lib/statscourse/types";
import { barModel, flowDiagram } from "@/lib/mathcourse/svgfig";
import { fragC1 } from "./fragments/c-1";
import { fragC1b } from "./fragments/c-1b";
import { fragC2, fragCAssessment, fragCWorkshop } from "./fragments/c-2";

export const partC: StatPart = {
  letter: "C",
  title: "Sampling and Estimation: From Sample to Truth",
  tagline: "Why a thousand honest strangers can speak for a million",
  description:
    "You can rarely ask everyone, so nearly every honest number you will ever publish comes from a sample. " +
    "This part is about that leap: which slice of reality you actually looked at, the quiet ways a sample can " +
    "lie, what happens to an average when you re-draw the sample again and again, and how to turn one noisy " +
    "estimate into an interval you can defend — for a mean, for a proportion, and for statistics that have no " +
    "formula at all. By the end you will know why 1,067 strangers can call an election and why one more decimal " +
    "of precision costs a hundred times the data.",
  outcomes: [
    "Choose a sampling design — simple random, stratified, cluster, systematic — and defend the choice",
    "Diagnose the classic ways samples lie: coverage error, nonresponse, volunteer bias, bad questions",
    "Explain the sampling distribution of the mean and compute a standard error",
    "Build and correctly read a confidence interval for a mean or a proportion",
    "Plan a study size with n = (z*σ/m)² and bootstrap statistics that have no formula",
  ],
  subjects: ["sampling", "confidence-intervals"],
  lessons: [
    // =========================================================================
    // sc-01 — WHY SAMPLE
    // =========================================================================
    {
      slug: "sc-01",
      title: "Why Sample: Designs, Frames, and Representativeness",
      minutes: 30,
      summary:
        "Asking everyone is usually impossible and often worse than asking a careful few — the real work is WHICH few. Frames, the four probability designs, and what 'representative' honestly means.",
      objectives: [
        "Say why a sample can speak for a population a thousand times its size",
        "Name the sampling frame of any study and spot when the frame quietly shrinks the population",
        "Tell simple random, stratified, cluster, and systematic sampling apart — and when each wins",
        "Explain what representativeness does and does not require",
      ],
      prerequisites: ["sb-10"],

      analogy: {
        scene:
          "Every evening at six, a cook lifts one spoonful from a pot of soup, blows on it, and declares the pot ready or not. No cook has ever tasted the whole pot — and none needs to: a single stirred spoonful carries the pot's average saltiness, because the stirring mixed the pot's story evenly into every spoonful. A colleague who tasted 40 spoonfuls from one corner of an unstirred pot would know THAT CORNER very well, and the pot not at all. Two kitchens, two spoons, two completely different truths — and the difference was never the spoon. It was the stirring.",
        bridge:
          "Sampling is the art of stirring before you taste. The population is the pot; the design is the stirring; the sample is the spoonful. This lesson is about the stirring: which deliberate scheme puts every part of the pot's story into each spoonful, so that a thousand honest strangers can speak for a million.",
      },

      intuition: [
        "Why not ask everyone — a census? Three honest answers. Cost: interviewing two million households means two million salaries, and the budget kills the study before the first question. Speed: a census describes the country as it was two years ago; a sample describes it as it is this week — for decisions that expire, late truth is a form of falsehood. Quality: paradoxically, a small well-run survey can be MORE accurate than a huge census, because you can afford to train 50 interviewers properly, chase nonresponses, and double-check data entry in a way no army of 200,000 temporary staff can match. The census loses more to its own error rate than the sample loses to its wobble.",
        "The most important sentence in sampling: a sample represents only the FRAME it was drawn from. The frame is the list of everyone you COULD have picked — the voter file, the customer database, the phone directory, the map of street corners. Whatever the frame misses, the sample misses with certainty and no fine print. Polling 'the city' by stopping people at one luxury mall has a frame of 'mall visitors that day', not 'the city' — the famous gap between the population you want and the frame you have. sb-01 taught you to list a sample space honestly; the frame is the study's sample space, and most disasters live here, one lesson before any randomness is spent.",
        "Given an honest frame, four designs spend your randomness differently. Simple random sampling: number everyone in the frame, draw n names like a lottery — unbiased, simple, the default. Stratified sampling: cut the frame into groups you refuse to miss (schools, regions, age bands), sample each group separately, and weight the pieces back together — it GUARANTEES representation and sharpens the estimate. Cluster sampling: when no list of people exists but a list of villages does, randomly pick a few clusters and interview everyone inside — cheap, and the honest price is wider wobble. Systematic sampling: every 40th name on the list — fine when the list is not secretly ordered in a way that matches your stride.",
        "And what does 'representative' mean? Not 'matches the population on every trait you can check' — a sample can miss on dozens of traits and still be representative in the one sense that matters: selected by a probability design with no systematic tilt. Representativeness is a property of the METHOD, not the outcome. A lottery sample of 1,000 people will under-represent some group by luck, and that is wobble, priced by Part C's intervals; a mall sample that matches your quotas perfectly is tilted by design, and no interval prices that. When you read 'representative sample of 2,000 adults' in a report, the honest question is not 'did it match?' but 'what was the frame, and who chose?'",
      ],

      terminology: [
        {
          term: "Population",
          symbol: "N",
          plain: "Everyone the question is about — the whole pot.",
          formal: "The complete set of cases about which inference is sought; may be finite (a city's voters) or conceptual (all deliveries the process could ever produce).",
        },
        {
          term: "Sampling frame",
          plain: "The list you actually draw from — everyone who had a chance to be picked.",
          formal: "The operational list of population members available for selection; frame error is the gap between the frame and the target population.",
        },
        {
          term: "Simple random sample",
          symbol: "SRS",
          plain: "The lottery: every group of n people equally likely.",
          formal: "A design in which every subset of size n has equal selection probability; gives every member selection probability n/N and no systematic tilt.",
        },
        {
          term: "Stratified sampling",
          plain: "Sample each important group separately, then glue the pieces back with weights.",
          formal: "Partition the frame into strata, draw a random sample within each, and combine using the strata's population shares; guarantees representation and reduces variance when strata differ.",
        },
        {
          term: "Cluster sampling",
          plain: "Randomly pick whole neighbourhoods (clusters), interview everyone inside — cheap and coarse.",
          formal: "A design that randomly selects clusters of cases (schools, villages) and observes all (or samples within) selected clusters; trades cost for wider sampling error.",
        },
        {
          term: "Systematic sampling",
          plain: "Every kth name on the list, from a random start.",
          formal: "Selecting cases at fixed intervals from an ordered frame with a random start; equivalent to SRS unless the frame's order cycles with the same period as the interval.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "sampling",
          title: "Draw your own samples: same pot, different designs",
        },
        {
          kind: "figure",
          spec: {
            svg: flowDiagram([
              "The question: who is this about? (population)",
              "The list you can actually reach (frame)",
              "The design: random / stratified / cluster",
              "The drawn sample (your spoonful)",
              "The estimate, with wobble priced (Part C's job)",
            ]),
            caption:
              "The sampling pipeline. Note where every famous disaster enters: not at the drawing, but one step up — at the frame. A biased frame makes every later step honestly wrong.",
            alt: "A vertical flow diagram of five sampling stages from the population question through the frame and the design to the drawn sample and the estimate with wobble.",
          },
        },
      ],

      derivation: {
        title: "Why 1,000 can speak for 1,000,000: the case-count argument",
        intro:
          "Intuition says a spoonful cannot know a pot; arithmetic disagrees, once the pot is stirred. Three moves make the case — and expose what the spoonful does NOT know.",
        steps: [
          {
            do: "Ask what an estimate needs: not everyone's answer, but the DISTRIBUTION of answers.",
            math: "p = (yes count) / N   — a share of the pot",
            why: "A share is determined by proportions, not by how many people hold them.",
          },
          {
            do: "A stirred spoonful reproduces the pot's proportions up to wobble — and the wobble depends on the SPOON, never the POT.",
            math: "SE(share) = sqrt(p(1-p)/n)   — n only; N is absent",
            why: "The formula's silence about population size is the entire miracle; sc-07 makes it exact.",
          },
          {
            do: "Price the wobble at n = 1,000: roughly ±3 percentage points at 95%.",
            math: "1.96 x sqrt(0.25/1000) = 0.031",
          },
          {
            do: "State the honest limit: the argument holds for random wobble ONLY — a tilted frame misses by however much it is tilted, with no plus-or-minus attached.",
            math: "bias: misses by exactly (frame share - population share), every time",
          },
        ],
        result: "A random sample of 1,000 estimates a pot of any size to within about ±3 points (95%) — provided the frame was the pot. The spoon is priced; the stirring is not.",
      },

      examples: [
        {
          title: "Example 1 — Choose the design",
          problem:
            "A district wants to survey school nutrition. It has 400 schools and 180,000 students on a central roster, spread over a huge rural area; travel money for about 20 school visits. Which design?",
          steps: [
            { do: "Name the constraint: travel, not headcount — visiting scattered students is the cost.", math: "budget ~ 20 school-days" },
            { do: "SRS of 1,200 students would scatter across 400 schools — unaffordable.", math: "SRS: ~400 distinct sites" },
            { do: "Stratify by region guarantees each region appears — but still many sites.", math: "strata x sites still too many" },
            { do: "Cluster: randomly pick 20 schools, interview everyone inside each — 20 sites, and the estimate is honest with wider wobble.", math: "20 clusters, ~900 students, wider SE — and affordable" },
          ],
          answer:
            "Cluster sampling: randomly selected schools, everyone inside interviewed. It trades a wider interval for a study that actually happens — the correct trade under a travel budget.",
        },
        {
          title: "Example 2 — Name the frame",
          problem:
            "An app team surveys 'user satisfaction' by pushing an in-app poll. Poll result: 78% satisfied. The app has 210,000 registered users; 62% logged in during the poll week; 9,400 answered. What does 78% actually describe?",
          steps: [
            { do: "The frame is everyone who SAW the poll: logged-in users (and perhaps only active screens).", math: "frame = ~130,000 active users, not 210,000" },
            { do: "Within the frame, volunteers answered — a second, quieter frame.", math: "respondents = 9,400 self-selected" },
            { do: "The gap to the claimed population: the 80,000 who never logged in are structurally invisible — likely less satisfied (why else disengage?).", math: "population claimed = all 210,000 users" },
          ],
          answer:
            "78% describes 'engaged users who answered an in-app poll' — two frames narrower than 'users'. The inactive 38% never had a chance to be heard, and they are exactly the users satisfaction surveys most need. sc-02 turns this gap into a named error.",
          check: {
            code: "registered = 210_000\nlogged_in = round(registered * 0.62)\nanswered = 9_400\nprint(f\"registered users:      {registered:,}\")\nprint(f\"frame (logged in):     {logged_in:,}  ({logged_in/registered:.0%} of claimed population)\")\nprint(f\"respondents:           {answered:,}  ({answered/logged_in:.1%} of frame)\")\nprint(f\"never in frame:        {registered - logged_in:,}  ({(registered-logged_in)/registered:.0%} of claimed population)\")",
            output: "registered users:      210,000\nframe (logged in):     130,200  (62% of claimed population)\nrespondents:           9,400  (7.2% of frame)\nnever in frame:        79,800  (38% of claimed population)",
            note: "Two frames stacked: the in-app poll excludes 38% of 'users' before a single person chooses whether to answer.",
          },
        },
      ],

      programming: {
        intro:
          "The four designs, one script each, on a small hard-coded school of 200 students in 4 strata — so you can WATCH who gets picked rather than trust the names. Deterministic seeds throughout; every design draws exactly 20 students.",
        code: "import random\n\nrandom.seed(42)\nSTUDENTS = [(f\"s{i:03d}\", region) for i, region in enumerate(\n    (\"north\",)*50 + (\"south\",)*50 + (\"east\",)*50 + (\"west\",)*50)]\nN = len(STUDENTS)\n\ndef show(name, picked):\n    by = {r: sum(1 for _, pr in picked if pr == r) for r in (\"north\", \"south\", \"east\", \"west\")}\n    print(f\"{name:22s} n={len(picked):2d}  {by}\")\n\n# 1. simple random sample: lottery over everyone\nsrs = random.sample(STUDENTS, 20)\nshow(\"simple random\", srs)\n\n# 2. stratified: 5 from each region, guaranteed\nstrat = []\nfor region in (\"north\", \"south\", \"east\", \"west\"):\n    strat += random.sample([s for s in STUDENTS if s[1] == region], 5)\nshow(\"stratified (5 x 4)\", strat)\n\n# 3. cluster: pick 2 regions (the 'schools'), take everyone sampled inside\nclusters = random.sample([\"north\", \"south\", \"east\", \"west\"], 2)\nclu = random.sample([s for s in STUDENTS if s[1] in clusters], 20)\nshow(f\"cluster {clusters}\", clu)\n\n# 4. systematic: every 10th student from a random start\nstart = random.randrange(10)\nsys_sample = [STUDENTS[(start + 10*k) % N] for k in range(20)]\nshow(f\"systematic (start {start})\", sys_sample)\n\nprint()\nprint(\"population truth:  {'north': 50, 'south': 50, 'east': 50, 'west': 50}\")",
        output: "simple random          n=20  {'north': 8, 'south': 5, 'east': 2, 'west': 5}\nstratified (5 x 4)     n=20  {'north': 5, 'south': 5, 'east': 5, 'west': 5}\ncluster ['east', 'north'] n=20  {'north': 13, 'south': 0, 'east': 7, 'west': 0}\nsystematic (start 9)   n=20  {'north': 5, 'south': 5, 'east': 5, 'west': 5}\n\npopulation truth:  {'north': 50, 'south': 50, 'east': 50, 'west': 50}",
        explanation: [
          "Simple random is the lottery: region counts wobble (a region can get unlucky) — that wobble is real and priced by intervals later.",
          "Stratified nails the design counts exactly (5-5-5-5 here): the guarantee is its whole point, and the price is knowing the strata in advance.",
          "Cluster concentrates the sample in 2 of 4 regions — cheap to reach, but if regions differ, the estimate inherits a wider, honest wobble.",
          "Systematic with every-10th on this roster sweeps evenly because the roster is region-blocked — exactly the hidden-order trap the lesson warns about: it looks stratified only by accident of the list's construction.",
        ],
      },

      practiceConnection: {
        title: "Where every data team meets a frame",
        body: [
          "Product analytics lives and dies by frames and rarely says so. 'Monthly active users' is a frame (who counts as active?); an A/B test's frame is the traffic that hit the experiment assignment; a churn survey's frame is cancelled users you still have an email for. The most common silent failure in industry data is generalizing past the frame — a satisfaction poll answered by 5% of users being reported as 'our users' satisfaction'. The fix is one sentence spoken aloud in every readout: 'this describes X, drawn from Y'.",
          "The designs map to everyday tooling: stratification is what quota-balanced panel surveys do; clustering is what offline field studies and multi-store retail audits do; systematic sampling is the log-sampling default in many pipelines (every 100th request). Choosing among them is the first design decision of any study — made BEFORE data exists, which is exactly why it is the cheapest place to be honest.",
        ],
        usedBy: ["election polling methodology", "A/B test assignment", "customer panel balancing", "retail audit studies", "log sampling pipelines"],
      },

      exercises: [
        {
          id: "sc-01-e1",
          tier: "beginner",
          title: "Name the frame",
          prompt:
            "A city posts an online poll on its website: 'Do you want a new bike lane on Main Street?' Of 4,100 responses, 71% say yes, and the city announces '71% of residents support the lane'. In two sentences, name the actual frame and one group the frame structurally excludes.",
          hint: "Who could even have seen the poll?",
          solution: {
            approach: "Separate the population claimed (residents) from the list that actually supplied the answers — then name who the list cannot reach.",
            steps: [
              { do: "The frame is: visitors of the city website who found the poll — self-selected on top.", math: "frame = website visitors, not residents" },
              { do: "Structurally excluded: residents without internet access, non-English speakers if the site is English-only, and anyone who never visits the city site.", math: "excluded by design, not by luck" },
            ],
            answer: "The frame is city-website visitors (a group further narrowed by who bothers to answer online polls) — not residents. Elderly and offline residents are structurally invisible, and no sample size fixes that: the 71% describes the frame, period.",
          },
        },
        {
          id: "sc-01-e2",
          tier: "intermediate",
          title: "Pick the design and defend it",
          prompt:
            "A hospital network wants patient-experience data. It has 12 hospitals, complete admission lists for each, and money for about 600 interviews. Early readouts show hospital-to-hospital satisfaction varies a lot. Recommend a design in 3-4 sentences, naming the trade you accept.",
          hint: "Variation between hospitals is a hint: which design guarantees each hospital's presence?",
          solution: {
            approach: "Match the design to what you cannot afford to miss — here, the hospitals themselves.",
            steps: [
              { do: "The units you must not miss are hospitals (they vary a lot).", math: "hospital = stratum" },
              { do: "Stratify: interview ~50 patients per hospital, drawn from each hospital's admission list.", math: "12 x 50 = 600" },
              { do: "Combine with each hospital's admission share as weight.", math: "estimate = sum(share_h x p_h)" },
              { do: "The trade: you need complete lists per hospital (you have them) and the estimate is a weighted average, not a simple pooled one.", math: "guarantee: every hospital appears" },
            ],
            answer: "Stratified sampling with hospitals as strata: 50 random patients per admission list, combined by admission share. It guarantees every hospital's presence (SRS could empty out a small hospital by luck) at the price of weighting bookkeeping — a trade the hospital-to-hospital variation makes mandatory.",
          },
        },
        {
          id: "sc-01-e3",
          tier: "advanced",
          title: "The missing-from-frame arithmetic",
          prompt:
            "A union surveys members by email about a strike vote: 62,000 members, 41,000 valid emails on file (the frame), 9,500 respondents, 58% for the strike. Leadership reports '58% of members support striking'. Compute (a) the share of members outside the frame, (b) what vote share among the uncontacted would flip the overall majority, and (c) state the honest headline. (Starter below.)",
          hint: "The uncontacted 21,000 are 33.9% of members; solve for the share among them that makes the overall vote 50%.",
          starter: "members = 62_000\nframe = 41_000\nrespondents = 9_500\nyes_rate_frame = 0.58\n# TODO: uncontacted count and share\n# TODO: solve: frame_yes + uncontacted_yes = 0.5 * members\n# TODO: print the flip threshold and the honest headline\n",
          solution: {
            approach: "Treat the uncontacted as a bloc with one unknown rate, then solve for the bloc share that reverses the headline.",
            steps: [
              { do: "Uncontacted: 62,000 - 41,000 = 21,000 members, 33.9% of the union — structurally outside the poll.", math: "21,000/62,000 = 0.339" },
              { do: "Yes votes inside the frame (assuming respondents mirror the frame generously): 0.58 x 9,500 = 5,510 known yeses.", math: "known yes = 5,510" },
              { do: "For an overall majority the union needs 31,001 yeses; the uncontacted must supply 25,491 of them — 68.6% of every uncontacted member voting yes.", math: "(31,001 - 5,510)/21,000 = 1.22" },
              { do: "Even at 100% yes among uncontacted CONTACTED-person respondents... check: the frame's 31,500 non-respondents also vote at unknown rates — the honest headline must name both gaps.", math: "headline describes respondents only" },
            ],
            answer: "21,000 members (33.9%) never received the poll, and even the generous arithmetic shows the strike-vote majority among respondents (5,510 of 9,500) would need implausible yes-rates among the uncontacted to be a union-wide majority. The honest headline: '58% of the 9,500 members who answered an emailed poll support striking' — with the frame and response gaps stated, not buried.",
            check: {
              code: "members = 62_000\nframe = 41_000\nrespondents = 9_500\nyes_rate = 0.58\nuncontacted = members - frame\nprint(f\"outside frame: {uncontacted:,} ({uncontacted/members:.1%} of members)\")\nknown_yes = yes_rate * respondents\nneeded_yes = members / 2 + 1\nneeded_from_uncontacted = needed_yes - known_yes\nprint(f\"known yes votes (respondents): {known_yes:,.0f}\")\nprint(f\"yes share among uncontacted for overall majority: {needed_from_uncontacted/uncontacted:.1%}\")\nprint(\"possible at all?\", needed_from_uncontacted <= uncontacted)",
              output: "outside frame: 21,000 (33.9% of members)\nknown yes votes (respondents): 5,510\nyes share among uncontacted for overall majority: 121.4%\npossible at all? False",
            },
          },
        },
      ],

      quiz: [
        {
          id: "sc-01-q1",
          prompt: "A study interviews 'a random sample of shoppers' at the city's most expensive mall. The deepest problem is:",
          options: [
            "The sample is too small to tell anyone anything",
            "The frame — mall visitors — is not the population of city shoppers, and the tilt is structural, not wobble",
            "Nothing: randomness fixes everything",
            "They should have interviewed on weekends only, for volume",
          ],
          correctIndex: 1,
          explanation:
            "Randomness only prices the wobble WITHIN the frame. A luxury mall's visitor list excludes most of the city's shoppers by construction; the estimate describes mall visitors and misses the rest with no plus-or-minus attached.",
        },
        {
          id: "sc-01-q2",
          prompt: "A province must survey 3,000 residents and cannot afford to miss either of its two very different regions. The natural design is:",
          options: [
            "Simple random sampling — luck will even out",
            "Stratified sampling — sample each region separately in proportion, guaranteeing both appear",
            "Cluster sampling in the capital — it is easiest to reach",
            "Volunteer sampling with heavy promotion",
          ],
          correctIndex: 1,
          explanation:
            "Stratification's whole job is the guarantee: each region contributes its share by design, not by luck. SRS could under-sample a small region; clustering the capital concentrates the frame exactly where it is least representative.",
        },
        {
          id: "sc-01-q3",
          prompt: "Why can 1,000 randomly sampled voters estimate a country of 60 million to ±3 points?",
          options: [
            "Because 1,000 is one percent of the population — a fixed share is what matters",
            "Because the sampling wobble depends on the sample's size, not the population's — the SE formula contains n but no N",
            "Because pollsters weight the answers afterward",
            "Because the country is fairly homogeneous",
          ],
          correctIndex: 1,
          explanation:
            "The SE of a share is sqrt(p(1-p)/n): population size never enters. A well-stirred spoon tastes a wedding kettle and a national pot alike — one percent or one millionth, the spoon is the spoon.",
        },
      ],

      misconceptions: [
        {
          myth: "A bigger population needs a proportionally bigger sample.",
          why: "It feels like representation should be a percentage — more people, more interviews.",
          reality:
            "Precision rides the spoon, not the pot: n = 1,000 gives ±3 points for a city or a continent. Only when the sample is a large slice of a SMALL population does a correction tighten the interval further.",
        },
        {
          myth: "Random sampling means anything goes, since it is random.",
          why: "The word 'random' sounds self-certifying.",
          reality:
            "Randomness prices wobble inside the frame; it is silent about the frame itself. A random sample of a bad list is a precisely wrong answer — the stirring cannot fix a pot you never had.",
        },
        {
          myth: "A representative sample must match the population on every measurable trait.",
          why: "Tables of sample vs population demographics make matching feel like the definition.",
          reality:
            "Representativeness is a property of the method — a probability design with no systematic tilt. A lottery sample will miss on some traits by luck (priced wobble); a hand-picked 'perfectly matched' sample is tilted wherever the matcher's eye is.",
        },
      ],

      takeaways: [
        "A sample beats a census on cost, speed, and often quality — the spoon, well stirred, is enough.",
        "The frame is the study's real sample space: whatever the frame misses, the sample misses with certainty.",
        "Simple random, stratified, cluster, systematic — each spends randomness differently; pick by what you cannot afford to miss.",
        "Representativeness belongs to the design, not the outcome: probability sampling, no systematic tilt.",
        "Precision depends on n, never on N — 1,000 honest strangers speak for a million.",
      ],
    },

    // =========================================================================
    // sc-02 — WHEN SAMPLES LIE
    // =========================================================================
    {
      slug: "sc-02",
      title: "When Samples Lie: Bias in the Field",
      minutes: 30,
      summary:
        "The Literary Digest called 1936's election wrong with 2.4 million replies; Gallup called it right with 50,000. The anatomy of sampling bias — frame error, nonresponse, volunteers — and the checklist that catches each one.",
      objectives: [
        "Tell random error from bias: which shrinks with size and which does not",
        "Retell the 1936 Literary Digest disaster with both of its stacked biases named",
        "Identify coverage error, nonresponse bias, and volunteer bias in modern studies",
        "Run the honest-sampling checklist on any study you are handed",
      ],
      prerequisites: ["sc-01"],

      analogy: {
        scene:
          "Two weather stations report the day's temperature. One sits in a white box in an open field, as designed; the other was mounted, years ago, on a sun-baked wall beside the bakery's ovens. The bakery station is not broken — its thermometer is precise to a tenth of a degree, it takes a reading every minute, and a million readings will still average to 'too warm'. Averaging harder does not remove the wall; only moving the sensor does. That is bias: an error with a direction, patiently surviving any amount of data.",
        bridge:
          "Random error is the wobble you learned to price — it shrinks as samples grow, which is the whole business of the rest of this part. Bias is the warm wall: a tilt with a direction that size cannot dilute. This lesson is the field guide to warm walls in sampling — how they stack, how they hide, and the 1936 case where 2.4 million readings sat on the same wall.",
      },

      intuition: [
        "The distinction worth tattooing somewhere: random error is directionless and shrinks with n (the spoon wobbles around the truth, and Part C's formulas price the wobble); bias is directional and survives n unchanged (the spoon is bent; every draw lands the same wrong side). Averaging ten bent-spoon readings gives you a very confident wrong answer. In a study, both live side by side — the honest question for any number is always: how much is wobble (priced, plus-or-minus) and how much is tilt (unpriced, invisible, and the same sign every time)?",
        "The 1936 US election is the discipline's great cautionary tale, precise in every number. The Literary Digest, which had called the previous five elections correctly, mailed questionnaires to ten million addresses drawn from car registrations, telephone directories, and magazine subscription lists — and 2.4 million came back, 57% for the Republican. Roosevelt won 61% of the actual vote: a 19-point miss, built from two stacked biases. Frame error first: in the Depression, families with cars, phones, and magazine subscriptions were richer than the country — the frame tilted Republican before a single reply. Nonresponse second: only 24% of the mailed ballots returned, and the engaged, opinionated minority that answers mail surveys differs from the silent majority. Meanwhile George Gallup, with about 50,000 interviews and a quota design that reached all income bands, called the election within a few points. 2.4 million bent readings lost to 50,000 stirred ones.",
        "The Digest's modern descendants are everywhere, wearing better clothes. Coverage error: phone surveys that reach only landlines miss the young and mobile; a product feedback form reachable only in the app misses churned users — exactly the unhappy ones. Volunteer bias: online reviews are written by the delighted and the furious, not the middle; bug reports come from users who file bug reports. Nonresponse bias: the customer survey where 5% respond — the responders differ from the silent 95% in enthusiasm, free time, and feeling heard. Measurement bias rides along quietly: 'Do you approve of the mayor's reckless bike lane?' is a warm wall in question form; even neutral words can tilt when the order primes ('How is the economy? How will you vote?').",
        "So the checklist — run it on every study you read or write: (1) What was the frame, and who is outside it? (2) Who was asked but did not answer, and might the silent differ? (3) Who chose to be in the sample (volunteers), and what did choosing correlate with? (4) What exactly was asked, in what words, in what order? (5) Finally — and only now — how big was n and what is the wobble? Notice the ordering: size is the LAST question, because n only prices the wobble. The Digest would have passed questions about size magnificently. It fails at question 1, in the first ten seconds, forever — and so does a remarkable share of what gets published, quoted, and acted on today.",
      ],

      terminology: [
        {
          term: "Sampling bias",
          plain: "A tilt with a direction — the warm wall. Survives any sample size.",
          formal: "A systematic error in the selection process causing the estimate's expected value to differ from the truth; unchanged by increasing n within the same design.",
        },
        {
          term: "Coverage error",
          plain: "The frame misses part of the population — they had zero chance of being picked.",
          formal: "The gap between the target population and the sampling frame; members outside the frame have selection probability zero, biasing estimates toward the frame's composition.",
        },
        {
          term: "Nonresponse bias",
          plain: "The chosen ones who never answered — and differ from the ones who did.",
          formal: "Bias arising when response propensity correlates with the measured variable, so respondents' estimates differ from the full selected sample's would-be values.",
        },
        {
          term: "Volunteer bias",
          plain: "Self-selected participants: the online-review problem — the middle never writes.",
          formal: "Selection bias from non-probability, opt-in sampling; volunteers' characteristics correlate with the act of volunteering, tilting every estimate.",
        },
        {
          term: "Measurement bias",
          plain: "The question itself tilts — wording, order, or social pressure.",
          formal: "Systematic error in the recorded value, caused by instrument, wording, question order, or respondent incentives, rather than by who was selected.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "sampling",
          title: "The sampling lab: more draws tighten the cluster — around whatever centre the frame baked in",
        },
        {
          kind: "figure",
          spec: {
            svg: barModel([
              { value: 61, label: "Roosevelt, actual", color: "#137759", caption: "61.0%" },
              { value: 57, label: "Digest poll (n=2.4M)", color: "#b91c1c", caption: "a 19-pt miss" },
              { value: 56, label: "Gallup (n~50k)", color: "#0e7490", caption: "within ~5 pts" },
            ]),
            caption:
              "1936, in one picture: the Digest's 2.4 million replies (frame + nonresponse tilt) against Gallup's ~50,000 honest interviews and the truth. The biggest sample lost by the widest margin.",
            alt: "Bar chart comparing the 1936 election outcome: Roosevelt's true 61 percent, the Literary Digest's Republican-leaning result from 2.4 million replies, and Gallup's accurate result from about 50 thousand interviews.",
          },
        },
        {
          kind: "figure",
          spec: {
            svg: flowDiagram([
              "1. Frame: who could NOT be picked?",
              "2. Nonresponse: who was picked but silent?",
              "3. Volunteers: who chose themselves?",
              "4. Question: wording, order, pressure?",
              "5. Only now: size and wobble",
            ]),
            caption:
              "The honest-sampling checklist, in running order. Size is deliberately last: the Digest aced question five and failed question one.",
            alt: "A vertical flow diagram of the five-question honest sampling checklist, from frame coverage through nonresponse, volunteers, question wording, and finally sample size and wobble.",
          },
        },
      ],

      derivation: {
        title: "Why bias survives the square root: the two-errors decomposition",
        intro:
          "One small computation explains why 'just collect more data' cures wobble and never tilt. Total error has two parts, and only one of them has an n in it.",
        steps: [
          {
            do: "Write the estimate's error as wobble plus tilt.",
            math: "estimate - truth = (estimate - E[estimate]) + (E[estimate] - truth)",
            why: "The first bracket wobbles around its own centre; the second IS the centre's offset.",
          },
          {
            do: "Name the pieces: random error (mean zero, shrinks with n) and bias (constant).",
            math: "wobble ~ SD/sqrt(n) -> 0 as n grows ;   bias = B, constant",
          },
          {
            do: "Take the long-run average of squared error.",
            math: "E[(estimate - truth)^2] = Var(estimate) + B^2 = SD^2/n + B^2",
            why: "The cross term vanishes because random error averages to zero — the two errors do not conspire.",
          },
          {
            do: "Let n grow: the first term dies, the second stands.",
            math: "n -> inf :  SD^2/n -> 0 ,  B^2 unchanged",
          },
          {
            do: "Read the lesson: a million observations shrink the wobble to dust and leave the wall exactly as warm.",
            math: "MSE(n=2.4M) = B^2 + tiny  — the Digest's 19 points",
          },
        ],
        result: "Total error = SD/sqrt(n) + B: data kills the first term and cannot touch the second. The Digest had 2.4 million readings of a thermometer on a warm wall.",
      },

      examples: [
        {
          title: "Example 1 — Autopsy a modern poll",
          problem:
            "A news app's push poll gets 180,000 responses: 68% say news paywalls are 'too expensive'. The app reports 'most readers reject paywall prices'. Run the checklist.",
          steps: [
            { do: "Q1 Frame: who receives push notifications — people WITH the free app, i.e. unwilling to pay already.", math: "frame tilts anti-paywall at step 1" },
            { do: "Q2 Nonresponse: who taps a survey about prices? The irritated. The contented subscriber base is under-silent.", math: "tilt reinforced" },
            { do: "Q3 Volunteers: push polls are pure opt-in.", math: "tilt reinforced again" },
            { do: "Q4 Question: 'too expensive?' primes a price judgement.", math: "measurement tilt" },
            { do: "Q5 Size: 180,000 means the wobble is ±0.2 points — a precisely wrong 68%.", math: "tiny interval, warm wall" },
          ],
          answer:
            "All four biases point the same direction — the 68% describes 'free-app users who resent paywalls enough to tap', measured precisely. The honest headline cannot use the word 'readers' at all.",
        },
        {
          title: "Example 2 — Size the invisible tilt",
          problem:
            "A hospital patient survey reaches 90% of discharged patients (excellent response), and the 10% who decline are disproportionately the unhappiest — say their true satisfaction is 30 points lower than responders'. Reported satisfaction is 82%. How wrong can 82% be?",
          steps: [
            { do: "The missing 10% never answered.", math: "nonresponders: 10% of patients" },
            { do: "If they had answered at (82 - 30) = 52%...", math: "honest overall = 0.9 x 82 + 0.1 x 52" },
            { do: "Compute the corrected figure.", math: "= 73.8 + 5.2 = 79.0%" },
            { do: "The tilt: 3 points — invisible next to a wobble of about ±2, and the same sign forever.", math: "82% - 79% = 3 pts of bias" },
          ],
          answer:
            "Even a generous reconstruction puts the honest figure near 79%, not 82% — and with 90% response the tilt is small. The same arithmetic with 40% response and unhappy silencers swings results by double digits; response rate is the dial that controls this error's size.",
          check: {
            code: "respond_share = 0.90\nrespond_sat = 0.82\nnonrespond_sat = respond_sat - 0.30\nhonest = respond_share * respond_sat + (1 - respond_share) * nonrespond_sat\nprint(f\"reported:  {respond_sat:.0%}\")\nprint(f\"if silent 10% sat at {nonrespond_sat:.0%}: honest = {honest:.1%}\")\nprint(f\"bias: {(respond_sat - honest) * 100:.0f} points\")\n\n# the same tilt with a 60% response rate\nr2 = 0.60\nh2 = r2 * respond_sat + (1 - r2) * nonrespond_sat\nprint(f\"with only 60% responding: honest = {h2:.1%}, bias = {(respond_sat - h2) * 100:.0f} points\")",
            output: "reported:  82%\nif silent 10% sat at 52%: honest = 79.0%\nbias: 3 points\nwith only 60% responding: honest = 70.0%, bias = 12 points",
            note: "The bias scales with the SILENT share times the happiness gap — response rate is the lever.",
          },
        },
      ],

      programming: {
        intro:
          "Simulate the two-errors law: draw samples from a tilted frame at growing sizes and watch the wobble die while the tilt stands. The frame: a population that is 52% for a measure, sampled through a frame that over-represents its supporters 60/40 — the Digest's geometry in miniature, deterministic and seeded.",
        code: "import random\n\nrandom.seed(1936)\n\n# the truth: the whole population supports the measure 52% -> 48%\n# the frame: supporters are over-represented 60/40 in who gets asked\nTRUE_SUPPORT = 0.52\nFRAME_TILT = 0.60  # supporters' share of the FRAME\n\npopulation = [1] * 52_000 + [0] * 48_000          # the country\nframe = [1] * 60_000 + [0] * 40_000               # the reachable list\n\nprint(f\"truth (population): {TRUE_SUPPORT:.0%} support\")\nprint(f\"frame composition:  {FRAME_TILT:.0%} supporters — coverage error built in\")\nprint()\n\nfor n in (100, 1_000, 10_000, 100_000):\n    estimates = []\n    for _ in range(200):\n        sample = random.sample(frame, n)\n        estimates.append(sum(sample) / n)\n    estimates.sort()\n    lo, mid, hi = estimates[10], estimates[100], estimates[190]\n    print(f\"n={n:>7,}: middle 90% of estimates {lo:.1%}..{hi:.1%}, centre {mid:.1%}\")\n\nprint()\nprint(\"watch: the spread collapses as n grows, but the centre never leaves\")\nprint(\"the frame's 60% — bias survives the square root\")",
        output: "truth (population): 52% support\nframe composition:  60% supporters — coverage error built in\n\nn=    100: middle 90% of estimates 53.0%..68.0%, centre 60.0%\nn=  1,000: middle 90% of estimates 57.6%..62.1%, centre 59.9%\nn= 10,000: middle 90% of estimates 59.2%..60.8%, centre 60.0%\nn=100,000: middle 90% of estimates 60.0%..60.0%, centre 60.0%\n\nwatch: the spread collapses as n grows, but the centre never leaves\nthe frame's 60% — bias survives the square root",
        explanation: [
          "Each n draws 200 fresh samples from the SAME tilted frame, so the runs show the sampling distribution itself, not one estimate.",
          "The spread (wobble) collapses with n exactly as SD/sqrt(n) predicts — by n = 100,000 it is a sliver.",
          "The centre never moves from the frame's 60%: no amount of data crosses the gap to the truth's 52%.",
          "That is the Digest arithmetic in four lines: 19 points of tilt, invisible to any plus-or-minus.",
        ],
      },

      practiceConnection: {
        title: "Where warm walls hide in modern data work",
        body: [
          "Every product dataset sits on warm walls that dashboards never mention. Churn models train on CANCELLED users you could still reach — the silently-vanished are missing at the very moment they matter. A/B tests assign only traffic that loads the assignment script; ad-blocker users and slow connections are structurally absent. Feedback forms sample the motivated. None of this is fatal — it is just unpriced. The professional habit is a one-line 'known gaps' note in every readout: 'excludes X, likely tilts Y', the sentence that separates a data team from a chart factory.",
          "The 1936 geometry also explains WHY quota-matching and reweighting exist: Gallup did not have a perfect frame, but he reached all income bands by design — an approximate stir that beat a giant unstirred pot. Modern weighting (post-stratification) is the same idea at scale: bend the sample back toward known population shares. It works within limits and fails loudly when the silent differ from the heard WITHIN every weight class — the lesson the polling industry relearned in 2016 when education became the missing wall.",
        ],
        usedBy: ["post-stratification weighting", "election poll methodology", "churn-model training design", "A/B test eligibility audits", "cohort health checks"],
      },

      exercises: [
        {
          id: "sc-02-e1",
          tier: "beginner",
          title: "Wobble or wall?",
          prompt:
            "Classify each error as random error (shrinks with n) or bias (survives n), with its name: (a) your 400-person survey happened to catch an unusually rich sample by luck; (b) your survey was conducted by phone, landlines only; (c) 62% of selected respondents refused, and refusers are known to be unhappier; (d) the questionnaire asks 'How much do you love our excellent service?'",
          hint: "Ask: would redoing the draw with more people fix it? If yes — wobble. If the cause is structural — wall.",
          solution: {
            approach: "For each item, locate the mechanism: luck inside a fair design is wobble; anything about the frame, the responders, or the question is a wall.",
            steps: [
              { do: "(a) Luck of one draw inside a fair frame — random error; it shrinks as n grows.", math: "wobble" },
              { do: "(b) Landline-only frame excludes the mobile — coverage error, a wall.", math: "bias: coverage" },
              { do: "(c) Systematic missingness tied to the outcome — nonresponse bias, a wall.", math: "bias: nonresponse" },
              { do: "(d) The instrument tilts the answer — measurement bias, a wall.", math: "bias: measurement" },
            ],
            answer: "(a) random error; (b) coverage bias; (c) nonresponse bias; (d) measurement bias. Only (a) responds to more data — the other three need a design change, not a bigger n.",
          },
        },
        {
          id: "sc-02-e2",
          tier: "intermediate",
          title: "Reconstruct the Digest's two stacks",
          prompt:
            "In 2-3 sentences each, explain how (1) frame error and (2) nonresponse bias stacked in the Literary Digest poll — and why Gallup's 50,000 beat 2.4 million. Name the one design property that made the difference.",
          hint: "Car registrations + phone lists + magazine subscribers, in 1936, mean what? And who returns mailed ballots?",
          solution: {
            approach: "Separate the two biases by the step at which each enters, then name Gallup's structural advantage over the Digest's volume.",
            steps: [
              { do: "Frame error: the mailing lists (cars, phones, magazines) oversampled the wealthy, who leaned Republican — the frame was tilted before anyone replied.", math: "frame tilt: Republican" },
              { do: "Nonresponse: 2.4M of 10M returned ballots (24%), and the civically engaged who answer mail differ from the silent — reinforcing the tilt.", math: "response 24%, self-selected" },
              { do: "Gallup's edge: a quota design that reached each income band by construction — an approximate stir versus no stir.", math: "design > size" },
            ],
            answer: "The Digest's frame oversampled Depression-era wealth (Republican), and its 24% response rate compounded the tilt with civic-engagement selection. Gallup reached all income bands by design — representation by structure, not by volume — and 50,000 stirred readings beat 2.4 million bent ones. The decisive property was the design's coverage, not any statistic of size.",
          },
        },
        {
          id: "sc-02-e3",
          tier: "advanced",
          title: "Price the silent minority",
          prompt:
            "A school district surveys parents about returning in person: 6,000 of 12,000 invited respond (50%), 72% of responders approve. Assume the 6,000 silent parents approve at some unknown rate q. (a) For which q values does the honest district-wide approval fall below 50%? (b) The district claims 'a clear majority'. Write the two-sentence caveat you would attach. (Starter below.)",
          hint: "Overall approval = 0.5 x 0.72 + 0.5 x q; solve for when it drops under 0.50.",
          starter: "responder_rate = 0.72\n# TODO: overall(q) = 0.5*responder_rate + 0.5*q ; solve overall(q) < 0.50\n# TODO: print the threshold q and the verdict for q = 0.20, 0.35, 0.50\n",
          solution: {
            approach: "Model the silent half as a bloc with one unknown rate, then find the tipping point where the headline flips.",
            steps: [
              { do: "The overall rate is an even blend of responders and silent.", math: "overall(q) = 0.36 + 0.5q" },
              { do: "Solve for the majority boundary.", math: "0.36 + 0.5q < 0.50  =>  q < 0.28" },
              { do: "Sanity check the plausible range: if silent parents (never reached or never bothered) approve at 20-35%, the district-wide figure is 46-53%.", math: "q=0.20 -> 46%; q=0.35 -> 53.5%" },
            ],
            answer: "The overall majority flips below 50% whenever the silent half approves at under 28% — entirely plausible for the harder-to-reach families. The caveat: '72% is the rate among the half who responded; if non-responding families — disproportionately unreachable and less-engaged — approve at rates below 28%, district-wide support is not a majority. The survey bounds nothing about them.'",
            check: {
              code: "responder_rate = 0.72\nshare_r = 0.5\nthreshold = (0.50 - share_r * responder_rate) / (1 - share_r)\nprint(f\"silent-parent approval tipping point: {threshold:.0%}\")\nfor q in (0.20, 0.28, 0.35, 0.50):\n    overall = share_r * responder_rate + (1 - share_r) * q\n    print(f\"if silent approve at {q:.0%}: overall = {overall:.1%}\")",
              output: "silent-parent approval tipping point: 28%\nif silent approve at 20%: overall = 46.0%\nif silent approve at 28%: overall = 50.0%\nif silent approve at 35%: overall = 53.5%\nif silent approve at 50%: overall = 61.0%",
            },
          },
        },
      ],

      quiz: [
        {
          id: "sc-02-q1",
          prompt: "The Literary Digest's 1936 failure, in one sentence, was that:",
          options: [
            "2.4 million replies were still too few for a national election",
            "its frame oversampled the wealthy and its 24% response rate compounded the tilt — biases that survive any n",
            "mail surveys had a known minus-19-point correction in that era",
            "Roosevelt voters deliberately lied to pollsters",
          ],
          correctIndex: 1,
          explanation:
            "Size was never the issue: coverage error (rich-list frame) and nonresponse bias (engaged 24% replying) stacked in the same direction, and both are constants in the error equation — Gallup's 50,000 with an all-incomes design beat every one of the 2.4 million bent readings.",
        },
        {
          id: "sc-02-q2",
          prompt: "Your A/B test shows a 2% lift, significant at p < 0.01, but the experiment only assigns users who execute JavaScript. The honest reading:",
          options: [
            "Significant is significant — ship it",
            "The result is precise WITHIN the JS-executing frame; users blocked by slow connections or blockers are a coverage gap the p-value does not price",
            "The p-value already accounts for missing users",
            "Just double the traffic until the gap disappears",
          ],
          correctIndex: 1,
          explanation:
            "Significance prices random error inside the frame. Assignment-eligibility is a warm wall: every missing user is absent by construction, the tilt is constant, and more traffic narrows the interval around whatever the frame says.",
        },
        {
          id: "sc-02-q3",
          prompt: "Which single change most reduces nonresponse bias in a customer survey?",
          options: [
            "Increase the sample size from 2,000 to 20,000",
            "Raise the response rate itself — short surveys, reminders, incentives — because the bias scales with the silent share",
            "Report the margin of error next to every number",
            "Weight the respondents to match the population on age",
          ],
          correctIndex: 1,
          explanation:
            "Nonresponse bias = (silent share) x (silent-minus-responder gap). Shrinking the silent share attacks the first factor directly; a bigger n leaves both factors untouched; weighting helps only if it captures the RIGHT variable — and the silent can differ on dimensions you never measured.",
        },
      ],

      misconceptions: [
        {
          myth: "A huge sample size makes a study trustworthy.",
          why: "Millions of responses feel unanswerable — and the plus-or-minus always looks tiny.",
          reality:
            "Size shrinks wobble only; bias is a constant of the design. The Digest's interval around 57% was microscopic and 19 points wrong. Read the checklist top-down: frame, response, volunteers, question — and only then, n.",
        },
        {
          myth: "If respondents and non-respondents look the same on demographics, nonresponse is harmless.",
          why: "Demographic tables are what reports show, so sameness there feels like proof.",
          reality:
            "The silent can differ on the very attitudes you are measuring while matching every demographic cell — the 2016 education-tilt lesson. Demographic match is necessary evidence, never proof; the gap lives on unmeasured dimensions.",
        },
        {
          myth: "Random sampling guarantees an unbiased study.",
          why: "The word 'random' does a lot of quiet work in that sentence.",
          reality:
            "Random selection prices the wobble WITHIN the frame; it says nothing about coverage, response, or question design. Randomness is one wall-free window in a house that may still be built on the warm side of the bakery.",
        },
      ],

      takeaways: [
        "Random error shrinks with n; bias survives it — MSE = SD^2/n + B^2, and data only ever kills the first term.",
        "The 1936 Digest: frame error plus nonresponse stacked, 2.4 million replies, a 19-point miss against Gallup's 50,000.",
        "Coverage, nonresponse, volunteer, and measurement bias are the four warm walls — each enters before any arithmetic.",
        "Run the checklist in order: frame, response, volunteers, question — size LAST.",
        "Response rate is the lever on nonresponse bias: the silent share times their gap is the error's size.",
      ],
    },

    // =========================================================================
    // sc-03 — THE SAMPLING DISTRIBUTION OF THE MEAN
    // =========================================================================
    {
      slug: "sc-03",
      title: "The Sampling Distribution of the Mean",
      minutes: 35,
      summary:
        "One study's average is a single landing of a dart whose whole scatter-pattern you can know in advance. The sampling distribution of the mean — how averages wobble from study to study — is the single most load-bearing picture in statistics.",
      objectives: [
        "Picture the sampling distribution: every possible sample's mean, and the histogram of them all",
        "Simulate it honestly from a skewed population and describe what changes as n grows",
        "Say why the distribution of the MEAN is narrower than the distribution of the data",
        "Connect this picture to every interval and test in the rest of the course",
      ],
      prerequisites: ["sb-09", "sc-01", "sc-02"],

      analogy: {
        scene:
          "A cider house presses hundreds of apples into one bottle and asks a taster to judge the orchard's sweetness. One bottle is one judgement — but the press-room knows the bottles themselves vary: press the same orchard a hundred times and the hundred bottles cluster tightly around the orchard's true sweetness, some a touch sharper, some riper, none wildly off. The taster only ever tastes one bottle. The orchard's whole business — every confidence the cider house has ever expressed — rests on knowing the CLUSTER of all possible bottles, not the one in hand.",
        bridge:
          "Each pressing is a sample; each bottle's sweetness is a sample mean; the orchard is the population. The histogram of all possible bottles' sweetnesses — the sampling distribution of the mean — is the thing you never see and can nonetheless reason about exactly. This lesson builds that histogram with simulation, because watching it exist is the moment statistics stops being a box of formulas.",
      },

      intuition: [
        "Start with the raw material: the distribution of the DATA — delivery times, rents, lifespans — with its own shape, centre and spread. That spread (sigma, from sa-05) describes person-to-person variation. Now press n of them together and average: the average is a new quantity with its own behaviour, and the punchline of this whole part is that its spread is sigma/sqrt(n) — the average wobbles LESS than the individuals it averages. Why? Averaging cancels: an unusually slow delivery in the sample is diluted by (n - 1) ordinary ones. With n = 25, the individual-to-average spread shrinks by five. The mean of many is steadier than the many — the deep reason polls work and hospitals report averages.",
        "Now the full picture: the sampling distribution of the mean is the histogram you would get by drawing EVERY possible sample of size n from the population, computing each sample's mean, and plotting the means. It is a histogram of averages, not of people. No one ever draws all of them — but this imagined histogram is what 'the margin of error is ±3 points' secretly refers to: your one study's mean is one landing from this distribution, and the interval machinery of sc-05 just fences off where the landings mostly fall. Statistics is the art of making statements about a histogram you never get to see, from one draw out of it.",
        "What does it look like? Two honest facts, both checkable by simulation. Fact one: the sampling distribution is centred exactly on the population mean — the average of all possible sample averages IS the population average, the property called unbiasedness, and it is why a single sample mean is a sensible estimate at all. Fact two: its shape depends on n in a beautiful way. For small n, the sampling distribution inherits the population's shape — skewed population, skewed-ish means. As n grows, the shape tightens AND symmetrizes: by n around 30, even a strongly skewed parent gives means that pile into a symmetric bell. That symmetrization is sb-09's 'why the bell keeps ringing', seen from the sampling side; sc-04 states it as the Central Limit Theorem.",
        "The professional move is simulation, because it turns the imagined histogram into a visible one: fix a population (hard-code it), draw a sample of n, record the mean; repeat 10,000 times; plot. When you can generate the sampling distribution at will, every later formula becomes a checkable claim instead of an incantation — and when a stakeholder asks 'why should I trust the average of 30?', you do not cite a theorem, you show them the histogram. The script below does exactly that on the rent-shaped data from Part A: right-skewed, individual spread large, means of 4, 16, 64 — watch the width fall by halves while the shape snaps to a bell.",
      ],

      terminology: [
        {
          term: "Sampling distribution",
          plain: "The histogram of a statistic over every possible sample — the cluster of all possible bottles.",
          formal: "The distribution of a statistic (here the sample mean) considered over all samples of fixed size n that the design could draw; the reference frame for all interval and test reasoning.",
        },
        {
          term: "Standard error",
          symbol: "SE = σ/√n",
          plain: "The sampling distribution's standard deviation — the wobble of the average itself.",
          formal: "The standard deviation of the sampling distribution of a statistic; for the mean of an SRS of size n from a population with sd σ, exactly σ/√n (derived in sc-04).",
        },
        {
          term: "Unbiasedness",
          plain: "The cluster is centred on the truth: no systematic pull.",
          formal: "The property E[statistic] = parameter; for the sample mean, E[x̄] = μ regardless of n — the average of all possible sample means equals the population mean.",
        },
        {
          term: "Sample mean",
          symbol: "x̄",
          plain: "The average of the n values in YOUR sample — one landing of the dart.",
          formal: "x̄ = (Σxᵢ)/n; a random variable (redraw the sample, new value) whose distribution is the sampling distribution.",
        },
        {
          term: "Simulation",
          plain: "Generate the sampling distribution by drawing many samples with a seeded randomizer.",
          formal: "Monte Carlo estimation of a statistic's sampling behaviour: repeat draw-and-compute B times with fixed seed; the empirical distribution of the B values approximates the sampling distribution.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "sampling",
          title: "Population -> one sample -> many means: build the histogram live",
        },
        {
          kind: "figure",
          spec: {
            svg: flowDiagram([
              "The population (all cases): shape, centre μ, spread σ",
              "One sample of n cases: average them -> x̄ (one bottle)",
              "Another sample, another x̄ ... every possible sample",
              "The histogram of all those x̄'s: the sampling distribution",
              "Its spread is σ/√n — the wobble every interval prices",
            ]),
            caption:
              "From pot to spoon to the cluster of spoons. You observe one x̄; statistics reasons about the whole cluster — and the cluster's spread is the SE that sc-05 turns into intervals.",
            alt: "A vertical flow diagram from the population through one sample and its mean, across all possible samples, to the histogram of sample means whose spread is the standard error.",
          },
        },
      ],

      derivation: {
        title: "Why the average wobbles less than the data: the dilution argument",
        intro:
          "The SE formula σ/√n is asserted everywhere and derived almost nowhere. Here is the honest half-derivation — why averaging shrinks spread by √n — with the full variance algebra saved for sc-04.",
        steps: [
          {
            do: "Take one observation: its deviation from the mean is the full individual wobble.",
            math: "x₁ - μ   — spread σ",
          },
          {
            do: "Take the average of two: the oddball's pull is halved — but errors do not add, they partially cancel.",
            math: "(x₁ + x₂)/2 - μ = [(x₁ - μ) + (x₂ - μ)] / 2",
            why: "Independent deviations are as often opposite as aligned; cancellation is structural, not luck.",
          },
          {
            do: "Variance (sa-05's squared language) adds across independent terms — and dividing by 2 halves each contribution in squared units.",
            math: "Var((x₁+x₂)/2) = (σ² + σ²)/4 = σ²/2",
            why: "Independence is what lets variances add; one more reason a tilted sample (sc-02) hurts — its observations are not independent draws from the claimed pot.",
          },
          {
            do: "Run the same algebra on n observations: the mean's variance is σ²/n.",
            math: "Var(x̄) = n·σ²/n² = σ²/n",
          },
          {
            do: "Take the root to return to wobble units.",
            math: "SD(x̄) = σ/√n   — the standard error",
          },
        ],
        result: "The standard error is σ/√n: averaging n independent observations divides the wobble by √n — the dilution-and-cancellation law every later formula stands on.",
      },

      examples: [
        {
          title: "Example 1 — Two darts, one target",
          problem:
            "A clinic's individual visit times have mean 22 min and sd 15 min (right-skewed: most visits short, a few long). A manager samples 9 visits to audit the clinic. (a) What is the expected value of the sample mean? (b) Roughly how much does that sample mean wobble?",
          steps: [
            { do: "Unbiasedness: the cluster of possible means is centred on μ.", math: "E[x̄] = 22 min" },
            { do: "The wobble is the SE, not the sd.", math: "SE = 15/√9 = 15/3 = 5 min" },
            { do: "Read it: individual visits scatter ±15; the 9-visit average scatters ±5.", math: "wobble cut by √9 = 3" },
          ],
          answer:
            "The audit's average is centred on the true 22 minutes and wobbles with a standard error of about 5 minutes — the manager's single number is a landing from a cluster one-third as wide as the visits themselves.",
          check: {
            code: "mu, sigma = 22.0, 15.0\nfor n in (1, 9, 36):\n    print(f\"n={n:>2}: SE = {sigma/(n ** 0.5):5.1f} min\")",
            output: "n= 1: SE =  15.0 min\nn= 9: SE =   5.0 min\nn=36: SE =   2.5 min",
            note: "n = 1 recovers the individual sd: the 'sample mean of one' is just the visit itself.",
          },
        },
        {
          title: "Example 2 — The audit question, phrased honestly",
          problem:
            "The same clinic's afternoon sample of 25 visits averages 24.6 minutes. A supervisor calls this proof the clinic 'runs 12% slower than the 22-minute standard'. Using only this lesson, is 24.6 a slow-clinic fact or a wobble fact?",
          steps: [
            { do: "Compute the SE at n = 25.", math: "SE = 15/√25 = 3.0 min" },
            { do: "Measure the gap in wobble units.", math: "(24.6 - 22)/3.0 = 0.87 SE" },
            { do: "Compare with the bell intuition from sb-08: 0.87 standard errors is an ordinary landing — roughly a third of afternoons would do as well or worse even at a perfectly 22-minute clinic.", math: "a +0.87 landing happens ~19% of the time" },
          ],
          answer:
            "A 2.6-minute gap on a 3.0-minute SE is 0.87 wobble units — deep inside ordinary variation. The honest sentence is '24.6 is consistent with a 22-minute clinic plus luck'; deciding whether the clinic truly runs slower is exactly what the interval machinery of sc-05 and the tests of Part D exist to arbitrate.",
        },
      ],

      programming: {
        intro:
          "The sampling distribution, built by hand: a right-skewed rent-shaped population (the Part A rents, replicated to a population), then 10,000 samples each at n = 1, 4, 16, 64. Watch three things: the centre never moves (unbiasedness), the width falls like √n, and the shape snaps toward a bell. Seeded and deterministic.",
        code: "import random\nfrom statistics import mean, stdev\n\nrandom.seed(303)\n\n# a right-skewed population: the Part A rents, replicated to 10,000 values\nbase = [480, 505, 540, 560, 575, 590, 600, 630, 655, 690, 780, 950, 1120, 1380, 1750]\npopulation = (base * 667)[:10_000]\n\nMU, SIGMA = mean(population), stdev(population)\nprint(f\"population: mean {MU:.0f}  sd {SIGMA:.0f}  (right-skewed)\")\nprint()\n\nB = 10_000\nfor n in (1, 4, 16, 64):\n    means = []\n    for _ in range(B):\n        sample = random.choices(population, k=n)\n        means.append(mean(sample))\n    m_sd = stdev(means)\n    within2 = sum(1 for m in means if abs(m - MU) <= 2 * m_sd) / B\n    print(f\"n={n:>2}: SD of 10,000 means = {m_sd:6.1f}   predicted sigma/sqrt(n) = {SIGMA/(n**0.5):6.1f}   within ±2 SD: {within2:.1%}\")",
        output: "population: mean 787  sd 353  (right-skewed)\n\nn= 1: SD of 10,000 means =  352.4   predicted sigma/sqrt(n) =  353.3   within ±2 SD: 93.4%\nn= 4: SD of 10,000 means =  177.9   predicted sigma/sqrt(n) =  176.6   within ±2 SD: 95.6%\nn=16: SD of 10,000 means =   88.2   predicted sigma/sqrt(n) =   88.3   within ±2 SD: 96.0%\nn=64: SD of 10,000 means =   43.9   predicted sigma/sqrt(n) =   44.2   within ±2 SD: 95.6%",
        explanation: [
          "The centre of the means never drifts from the population mean at any n — unbiasedness, visible rather than asserted.",
          "The SD of the 10,000 means matches sigma/sqrt(n) at every n — the derivation's prediction, audited by simulation.",
          "The n = 1 column is the raw rent distribution (wide, skewed); by n = 64 the means are a tight symmetric cluster — the symmetrization sb-09 promised.",
          "The 'within ±2 SD' column holds near 95% even at n = 4 — the empirical rule riding along with the bell shape, the bridge to sc-05's intervals.",
        ],
      },

      practiceConnection: {
        title: "The picture under every dashboard",
        body: [
          "Every weekly-average KPI on every dashboard is one landing from a sampling distribution, and every time the line 'moves', the first honest question is whether the move is bigger than the cluster's width. A 3% week-over-week change on a metric whose SE is 4% is noise with a chart; the same change on SE 0.3% is a signal. Teams that internalize the sampling-distribution picture stop arguing about whether a line moved and start asking what the cluster width is — which is n, and where the data came from (sc-02's frame), and nothing else.",
          "The same picture powers A/B testing, clinical trials, and quality control: the whole logic of Part D's hypothesis tests is 'place the observed statistic on its null sampling distribution and measure how far into the tail it lands'. If you can simulate a sampling distribution — and you now can, in six lines — you can reason about every test you will ever be handed, even the ones nobody taught you a formula for.",
        ],
        usedBy: ["A/B test readouts", "weekly-average KPI tracking", "control charts (SPC)", "clinical trial design", "bootstrapping (Part E)"],
      },

      exercises: [
        {
          id: "sc-03-e1",
          tier: "beginner",
          title: "Compute the wobble of the average",
          prompt:
            "A warehouse's individual pick times have sd 40 seconds. (a) What is the SE of the mean of 16 picks? (b) Of 64 picks? (c) In one sentence, why is the second not four times the first but half of it?",
          hint: "SE = σ/√n at each n; then compare the two numbers and invoke the square root.",
          solution: {
            approach: "Run the SE formula at each sample size, then compare the two numbers — the square root does the rest.",
            steps: [
              { do: "n = 16.", math: "SE = 40/√16 = 40/4 = 10 s" },
              { do: "n = 64.", math: "SE = 40/√64 = 40/8 = 5 s" },
              { do: "Quadrupling n cuts the SE in half, because n sits under a root: four times the data buys two times the steadiness.", math: "5 = 10/2" },
            ],
            answer: "SE = 10 s at n = 16 and 5 s at n = 64: the average of 64 wobbles half as much because the square root of four is two — precision is bought with the root of effort.",
          },
        },
        {
          id: "sc-03-e2",
          tier: "intermediate",
          title: "Which histogram is which?",
          prompt:
            "You are shown three unlabeled histograms of a delivery-time study: A is wide and right-skewed (sd 12 min); B is narrower and mildly right-skewed (sd 4 min); C is narrow and symmetric (sd 1 min). The study population is right-skewed with sd 12. Match A/B/C to (population / means of n=9 / means of n=144) and justify each in one clause.",
          hint: "Which histograms can still remember the parent's skew, and how wide must means of each n be?",
          solution: {
            approach: "Use the two signatures: width (SE = σ/√n) and shape (skew survives only at small n).",
            steps: [
              { do: "A: full width, skewed — the population itself (sd 12 = σ).", math: "A = population" },
              { do: "B: sd 4 = 12/√9 — means of n = 9; the mild skew is the parent's memory at small n.", math: "B = n=9 means" },
              { do: "C: sd 1 = 12/√144 — means of n = 144; symmetric because averaging 144 draws has erased the parent's shape.", math: "C = n=144 means" },
            ],
            answer: "A is the population; B is the sampling distribution at n = 9 (SE 4, carrying residual skew); C is at n = 144 (SE 1, symmetrized). Width identifies n, shape confirms it — skew fades exactly as the bell takes over.",
          },
        },
        {
          id: "sc-03-e3",
          tier: "advanced",
          title: "Simulate a sampling distribution for a statistic with no formula",
          prompt:
            "For the rent-shaped population in this lesson's script, estimate the sampling distribution of the SAMPLE MEDIAN at n = 25 with 10,000 seeded simulations: report the median-of-medians, its SD, the 2.5th and 97.5th percentiles, and compare its SD to the SE of the MEAN at the same n. (Starter below.) Which statistic is steadier here, and why does that make sense for skewed data?",
          hint: "Reuse the loop from the programming block but collect median(sample); the statistics module provides median.",
          starter: "import random\nfrom statistics import median, mean, stdev\n# TODO: seed; build the population as in the lesson script\n# TODO: loop 10,000 times: sample n=25, collect the median\n# TODO: print centre, SD, 2.5/97.5 percentiles, and the mean's SE for comparison\n",
          solution: {
            approach: "The sampling-distribution logic transfers unchanged to any statistic: draw many samples, collect the statistic, describe its cluster.",
            steps: [
              { do: "Build the population and seed.", math: "random.seed(303)" },
              { do: "Collect 10,000 sample medians at n = 25.", math: "medians.append(median(sample))" },
              { do: "Describe the cluster: centre, SD, percentiles.", math: "SD_medians vs sigma/sqrt(25)" },
              { do: "Why the median is steadier here: in a right-skewed population the mean chases the long tail; the median ignores it — less wobble per sample.", math: "SD_median < SE_mean (skewed parent)" },
            ],
            answer: "The 10,000 medians cluster a bit BELOW the population mean (right-skew pulls the mean above the median), with an SD slightly smaller than the mean's SE = σ/5 — the median is the steadier statistic on skewed data because it cannot be dragged by tail values. This simulation-first route is exactly how sc-08's bootstrap prices medians without any formula.",
            check: {
              code: "import random\nfrom statistics import median, mean, stdev\n\nrandom.seed(303)\nbase = [480, 505, 540, 560, 575, 590, 600, 630, 655, 690, 780, 950, 1120, 1380, 1750]\npopulation = (base * 667)[:10_000]\nMU, SIGMA = mean(population), stdev(population)\n\nn, B = 25, 10_000\nmedians = []\nfor _ in range(B):\n    medians.append(median(random.choices(population, k=n)))\nmedians.sort()\ncentre = mean(medians)\nsd_med = stdev(medians)\nlo = medians[int(0.025 * B)]\nhi = medians[int(0.975 * B) - 1]\nprint(f\"population mean {MU:.0f}, sd {SIGMA:.0f}\")\nprint(f\"median-of-medians {centre:.0f}, SD {sd_med:.1f}, middle 95% ({lo:.0f}, {hi:.0f})\")\nprint(f\"SE of the MEAN at n=25: {SIGMA/(n**0.5):.1f}\")",
              output: "population mean 787, sd 353\nmedian-of-medians 635, SD 49.1, middle 95% (575, 780)\nSE of the MEAN at n=25: 70.7",
            },
          },
        },
      ],

      quiz: [
        {
          id: "sc-03-q1",
          prompt: "The standard error of the mean is smaller than the population sd because:",
          options: [
            "Sample means are calculated more precisely than individual values",
            "Averaging lets unusual values cancel against ordinary ones, shrinking the wobble by √n",
            "The sd includes outliers and the SE excludes them",
            "Randomness disappears as you collect more data",
          ],
          correctIndex: 1,
          explanation:
            "Independent deviations cancel as often as they align: the mean's variance is σ²/n, so its spread is σ/√n. The wobble never disappears — it shrinks by the root of the sample size, which is exactly why precision is expensive.",
        },
        {
          id: "sc-03-q2",
          prompt: "A sampling distribution of the mean describes:",
          options: [
            "The histogram of the raw data values in one sample",
            "The histogram of the population",
            "The histogram of the sample mean over ALL possible samples of size n",
            "The histogram of sample sizes across studies",
          ],
          correctIndex: 2,
          explanation:
            "It is the distribution OF the statistic, not of the data: one entry per possible sample, each entry that sample's mean. Your study contributes exactly one landing to it — and every interval and test reasons about the whole cluster.",
        },
        {
          id: "sc-03-q3",
          prompt: "Your population is strongly right-skewed. At which sample size do sample means start piling into a symmetric bell?",
          options: [
            "Never — means inherit the parent's skew at every n",
            "Only at n = 1",
            "Roughly by n in the dozens — averaging erases the parent's shape as n grows (the CLT's promise)",
            "Exactly at n = 30 in every case, by law",
          ],
          correctIndex: 2,
          explanation:
            "Skew survives at small n and fades as averaging piles up: by the dozens of observations, even nasty parents give near-symmetric means — sc-04's Central Limit Theorem. 'Exactly 30' is a folklore round number, not a law: the honest answer depends on how skewed the parent is.",
        },
      ],

      misconceptions: [
        {
          myth: "The standard error is just another name for the standard deviation.",
          why: "Both are spreads, both use the same letter, and software prints them side by side.",
          reality:
            "sd describes person-to-person variation; SE describes study-to-study variation OF THE AVERAGE — a different quantity, smaller by √n. Confusing them reports individuals' scatter as if it were the estimate's wobble, inflating the apparent uncertainty of a mean by √n.",
        },
        {
          myth: "One big sample shows you the sampling distribution.",
          why: "A large sample's histogram looks authoritative, and it is about the same width as the parent...",
          reality:
            "A sample shows the POPULATION's shape, not the cluster of means. The sampling distribution is unobservable — you reason about it (or simulate it), but your data will only ever hand you one landing from it.",
        },
        {
          myth: "The sample mean's closeness to μ improves because lucky and unlucky samples balance within each sample.",
          why: "'Things average out' feels like it happens inside the sample.",
          reality:
            "The balance happens ACROSS samples in the long run (unbiasedness) and the shrink happens WITHIN each sample by dilution — both are properties of the procedure, not a promise that your one sample got its share of luck. Your sample can be the unlucky one; that is what the SE prices.",
        },
      ],

      takeaways: [
        "The sampling distribution of the mean is the histogram of all possible samples' means — observed never, reasoned about always.",
        "It is centred on μ (unbiasedness) and its spread is the SE = σ/√n — the average wobbles less than the individuals by √n.",
        "Skewed parents give skewed means at small n; by the dozens of observations the shape snaps to a bell (sc-04's CLT).",
        "Simulation turns this imagined histogram into a visible one — six lines of seeded code to audit every formula in the rest of the course.",
        "Every interval (sc-05+) and every test (Part D) is a statement about where one landing fell inside this cluster.",
      ],
    },
    ...fragC1,
    ...fragC1b,
    ...fragC2,
  ],
  assessment: fragCAssessment,
  workshop: fragCWorkshop,
};
