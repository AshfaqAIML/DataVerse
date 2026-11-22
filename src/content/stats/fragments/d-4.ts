/**
 * PART D — TESTING AND RELATIONSHIPS, fragment 4 (chunk SC-D4r3): lessons sd-07, sd-08.
 *
 * sd-07 gives sd-06's hidden timetable its full trial: the confounder defined
 * with both arrows required, observational versus experimental data,
 * randomization as the only known cure for the confounders nobody listed, and
 * Simpson's reversal — a 2×2×2 table in which every layer leans one way while
 * the pooled table leans the other, plus its mirror trap, the ecological
 * fallacy. Stratification is the honest second look; the coin is the cure.
 *
 * sd-08 turns the same six deliveries that gave sd-06 an r into a line:
 * least squares derived without calculus (squares to stop sign-cancellation,
 * the mean-point anchor, completion of the square), b₁ = r·(s_y/sₓ) on top of
 * Sxy/Sxx, the slope read in real units — one minute per kilometre, $18 per
 * extra thousand earned — and the slope-is-not-r rule the course diagnostic
 * gates this lesson on. The intercept is read carefully (x = 0 is often a
 * place no data lives), prediction is licensed only inside the fitted range,
 * and r² returns as R² = 1 − SSE/SST.
 *
 * Every Python output below is the real stdout of the snippet, produced by
 * running it on CPython (chunk-protocol amendment to the master brief).
 */
import type { StatLesson } from "@/lib/statscourse/types";
import { barModel, coordFigure } from "@/lib/mathcourse/svgfig";

export const fragD4: StatLesson[] = [
    // =========================================================================
    // sd-07 — CONFOUNDERS, EXPERIMENTS, AND SIMPSON'S PARADOX
    // =========================================================================
    {
      slug: "sd-07",
      title: "Confounders, Experiments, and Simpson's Paradox",
      minutes: 35,
      summary:
        "The hidden timetable gets its full trial: what a confounder is (both arrows, or it is not the culprit), why watching is not experimenting, and the one design feature that scrambles hidden influences — a coin. Then the trap with a name: Simpson's reversal, where every honest layer of the table leans one way and the pooled pile leans the other.",
      objectives: [
        "Define a confounder precisely — it must steer both who gets which version and how things turn out — and test any suspect variable against that two-arrow requirement",
        "Tell observational from experimental data in one sentence, and say why only random assignment licenses a causal sentence",
        "State what randomization does and does not guarantee: balance on average for every pre-existing variable, known and unknown — never identical groups",
        "Build and audit a 2×2×2 table in which both layers lean one way and the pooled table leans the other — and repair the reading by stratification or a common weighting",
        "Name the ecological fallacy: a pattern among group averages is not automatically a pattern among the individuals inside those groups",
      ],
      prerequisites: ["sd-06"],

      analogy: {
        scene:
          "An airport rank manager keeps a stopwatch on the taxi queue. The yellow cabs clear the rank faster than the green cabs on the morning flight bank — the manager has checked, shift by shift — and again on the midnight bank: driver for driver, yellow is quicker. Yet the month's summary sheet says green cleared the rank faster overall, and the manager nearly rewrites the bonus scheme over it. The secret is in the roster, not the drivers. Green works almost entirely the midnight bank, when the airport is quiet and every cab clears fast; yellow works mostly mornings, when four flights land at once and the rank crawls. Each shift, yellow wins. The monthly sheet is not lying — it is quietly comparing green's easy midnights against yellow's jammed mornings, and it never says so.",
        bridge:
          "The roster is what statisticians call a confounder — a third thing steering both which cab you ride and how the queue moves — and the summary sheet's treachery is Simpson's paradox: within every layer one story, in the pooled pile the opposite story. This lesson names both, builds the arithmetic that makes the flip inevitable, and meets the only known cure: let a coin, not a roster, do the assigning.",
      },

      intuition: [
        "sd-06 ended with a promise: correlation measures co-movement, and only design licenses cause. Time to make 'design' mean something. Start with the confounder, now with its full definition: a third thing that pushes BOTH of the columns you are comparing — it helps decide who ends up on each side of your comparison, and it helps decide the outcome itself. Heat filled the beaches and the tills. The roster put green on midnights AND made midnight the quick bank. The definition has teeth, and the teeth cut in both directions: a variable that merely travels with your cause-candidate but touches nothing downstream is not a confounder, and 'controlling' for the wrong variable can distort a reading rather than clean it. The question to put to any suspect: does it plausibly steer who gets which version, and does it plausibly steer the outcome? Both arrows, or it is not your culprit.",
        "Next distinction, the one the whole lesson turns on. Observational data is what you get by watching: users choose their own plan, patients choose their own hospitals, the product team rolls the new flow out to whichever signups they picked. Your comparison sits between two crowds that differ in every way they chose to differ. Experimental data is what you get by assigning: you flip a coin — or fire a random-number generator — and let chance decide who gets which version. Nothing about the user decides the arm, which severs, at a stroke, every 'who ends up where' arrow a confounder needs. That is why a modest experiment outranks a mountain of observational data on causal questions, and why 'randomized controlled trial' carries the weight it carries in medicine. It is not ceremony; it is the only known construction that blindfolds the confounders you never thought to measure.",
        "Be honest about what the coin does NOT do. It does not make your two groups identical: assign 400 signups by coin and one arm will always end up with a few more power users, a few fewer night owls. That leftover wobble is real, and it is exactly what the testing machinery of sd-01 through sd-04 exists to price. What the coin guarantees is balance on average, across repetitions of the whole procedure: any third variable — measured, unmeasured, unimagined — lands in each arm in the same share in the long run, so it cannot masquerade as the treatment's effect. And when an experiment is impossible — you cannot randomly assign people to smoke, or to a city's air — the honest fallback is stratification: split the data by the suspected confounder and compare within layers, plus the humility that the confounders you did not think of are still whispering.",
        "Now the reversal itself, the trap that makes pooling dangerous. When two groups with different base rates are mixed in different proportions on the two sides of your comparison, the pooled number can flip the story. The famous campus pattern, from Berkeley graduate admissions in the early 1970s: overall, the pooled table showed a large tilt toward admitting men; department by department, the tilt mostly evaporated and some departments leaned the other way — because the two groups had applied to very different departments, brutally selective ones and generous ones, and the pooled table had silently weighted those mixtures differently. Averaging is not innocent: a pooled rate is a weighted average, and whoever controls the weights controls the story. The mirror trap is the ecological fallacy: a pattern among group averages — regions, stores, countries — need not hold for the individuals inside them. Simpson's reversal is pooling manufacturing a story that the layers contradict; the ecological fallacy is reading a group-level story down onto people. Both have the same cure: look inside the layers before you quote the pile.",
      ],

      terminology: [
        {
          term: "Confounder",
          plain: "The hidden timetable: a third thing that steers BOTH who gets which version and how things turn out.",
          formal: "A variable that influences the treatment assignment (or the cause-candidate) and separately influences the outcome, inducing an association that no causal link between the two explains; both arrows are required — a variable associated with only one side is not a confounder.",
        },
        {
          term: "Observational study",
          plain: "You watch who chose what; the data arrives by choice and circumstance.",
          formal: "A design in which the exposure or treatment is not assigned by the researcher; groups differ systematically wherever the forces that chose the treatment also affect the outcome, so causal sentences are not licensed.",
        },
        {
          term: "Randomized experiment",
          plain: "A coin — not a person, not a policy — decides who gets which version.",
          formal: "A design in which units are assigned to conditions by a random mechanism; every pre-existing variable is expected to balance across arms on average, severing all assignment arrows and licensing causal inference about the assigned condition.",
        },
        {
          term: "Simpson's reversal",
          plain: "Every layer of the table leans one way; the pile of them leans the other.",
          formal: "The reversal of an association's direction upon pooling: the comparison within each stratum can favour one treatment while the marginal (pooled) comparison favours the other, whenever the stratum mixtures differ across the compared groups.",
        },
        {
          term: "Stratification",
          plain: "Split by the suspected confounder and compare within each slice — the honest second look.",
          formal: "Conditioning the comparison on levels of a third variable — analysing within strata, or re-weighting the strata to a common standard (standardization) — so that differing mixture weights cannot manufacture an association.",
        },
        {
          term: "Ecological fallacy",
          plain: "Reading a pattern of group averages as if the individuals inside those groups follow it too.",
          formal: "Inferring individual-level relationships from aggregate-level data; group-level associations can differ in size or sign from individual-level ones because averages discard within-group variation.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "correlation",
          title: "The r lab, one last time: no arrangement of dots can testify about the timetable",
        },
        {
          kind: "figure",
          spec: {
            svg: barModel([
              { value: 90, label: "old · self-serve", color: "#0ea5e9", caption: "81 of 90 = 90%" },
              { value: 80, label: "new · self-serve", color: "#dc2626", caption: "152 of 190 = 80%" },
              { value: 30, label: "old · sales-assisted", color: "#0ea5e9", caption: "27 of 90 = 30%" },
              { value: 20, label: "new · sales-assisted", color: "#dc2626", caption: "4 of 20 = 20%" },
              { value: 60, label: "old · POOLED", color: "#0ea5e9", caption: "108 of 180 = 60.0%" },
              { value: 74.3, label: "new · POOLED", color: "#dc2626", caption: "156 of 210 = 74.3%" },
            ]),
            caption:
              "Six honest rates, zero arithmetic errors. Blue (old video tour) beats red (new checklist) in BOTH layers — 90% vs 80% among self-serve signups, 30% vs 20% among sales-assisted — and yet red wins the pooled bars, 74.3% vs 60.0%. The pooled bars weigh the layers differently for the two flows: the checklist ran 90.5% self-serve, the tour 50/50, and a pooled rate is a weighted average before it is anything else. Compare within layers, or re-weight to one common mixture, and the flip disappears.",
            alt: "Six horizontal bars: within each of the two signup channels the old tour's retention bar is longer than the new checklist's, but in the two pooled rows the new checklist's bar is longer — a Simpson reversal.",
          },
        },
      ],

      derivation: {
        title: "The arithmetic of the trap: a 2×2×2 table that flips",
        intro:
          "Two onboarding flows, one outcome — still active after 30 days — and one suspicious third column: how the signup was made. Every number below is invented but explicit, and every line of the flip is checkable by eye.",
        steps: [
          {
            do: "Set the scene: a platform lets circumstances choose the flow — self-serve signups mostly met the NEW checklist, sales-assisted signups mostly kept the OLD video tour. The product team, delighted by the pooled numbers, nearly shipped the checklist everywhere.",
            math: "old tour: 81 of 90 self-serve, 27 of 90 sales-assisted stayed · new checklist: 152 of 190 self-serve, 4 of 20 sales-assisted stayed",
            why: "The third column (channel) decided the flow — that is the assignment arrow; whether it also touches retention is the question that decides everything.",
          },
          {
            do: "Read the layers one at a time — the honest second look.",
            math: "self-serve: 81/90 = 90% old vs 152/190 = 80% new → old +10 pts · sales-assisted: 27/90 = 30% old vs 4/20 = 20% new → old +10 pts",
            why: "Within a layer the mixture question is switched off: both rates weigh the same kind of signup.",
          },
          {
            do: "Now pool — add the layers inside each flow, exactly as the monthly dashboard does.",
            math: "old: (81+27)/(90+90) = 108/180 = 60.0% · new: (152+4)/(190+20) = 156/210 = 74.3%",
          },
          {
            do: "The flip: the pooled table says the new checklist beats the old tour by 14.3 points, while both layers said the tour wins by 10.",
            math: "pooled: new +14.3 pts · every layer: old +10 pts",
          },
          {
            do: "Find the weights doing the work: each pooled rate is a weighted average of its layers — so check the mixtures.",
            math: "old mixture: 90/180 = 50% self-serve · new mixture: 190/210 = 90.5% self-serve",
            why: "The checklist's pooled rate is weighted 90.5% toward its GOOD layer; the tour's is 50/50. The pooled comparison is comparing mixtures as much as flows.",
          },
          {
            do: "Prove the flip was inevitable, not a fluke: expand each pooled rate as its layer rates times its mixture.",
            math: "old: 0.5 × 90% + 0.5 × 30% = 60.0% · new: 0.9048 × 80% + 0.0952 × 20% = 74.3%",
          },
          {
            do: "The repair: hold the mixture fixed — standardize both flows to one common set of weights.",
            math: "common 50/50: old 60% vs new 50% → old +10 · common 90/10: old 84% vs new 74% → old +10",
            why: "Under any single shared weighting the direction is the layers' direction; only the unequal weighting said otherwise.",
          },
        ],
        result:
          "Both layers and every common weighting say the same thing — the old tour retains 10 points better — and only the unequal-mixture pooled table said otherwise. Simpson's reversal is not a paradox of statistics but a theorem about weighted averages: whenever the mixtures differ enough across arms, the pooled sign can flip. The cure is to compare within layers (stratification) or re-weight to a common mixture — and the cure that stops the trap forming is a coin.",
      },

      examples: [
        {
          title: "Example 1 — Un-pool the trap: standardize the mixture",
          problem:
            "The platform's four layer rates are on the table (old tour: 90% self-serve, 30% sales-assisted; new checklist: 80% / 20%). Compute the old-versus-new comparison under (a) the mixtures as observed, (b) one common 50/50 mixture, (c) the platform-wide 90/10 mixture. Which comparison should the roadmap meeting see?",
          steps: [
            {
              do: "(a) As observed — the dashboard's numbers, each flow wearing its own mixture.",
              math: "old (50/50): 60.0% · new (90.5/9.5): 74.3% → new +14.3 pts",
            },
            {
              do: "(b) One common 50/50 mixture: weigh both flows as half self-serve, half sales-assisted.",
              math: "old: 0.5×90% + 0.5×30% = 60% · new: 0.5×80% + 0.5×20% = 50% → old +10 pts",
            },
            {
              do: "(c) The platform-wide 90/10 mixture: weigh both flows as signups actually arrive.",
              math: "old: 0.9×90% + 0.1×30% = 84% · new: 0.9×80% + 0.1×20% = 74% → old +10 pts",
            },
          ],
          answer:
            "Under any single shared weighting the old tour wins by 10 points; the pooled table's 14.3-point 'win' for the new checklist was entirely mixture and no part flow. The roadmap meeting should see (b) or (c) — or both, with the mixture named out loud. One honesty clause remains: stratification removes the mixture problem, but who got which flow within each layer was still chosen, not assigned; only the randomized rollout of Example 2 makes the comparison airtight.",
          check: {
            code: "old_l = {'self-serve': 0.90, 'sales-assisted': 0.30}\nnew_l = {'self-serve': 0.80, 'sales-assisted': 0.20}\ndef blend(layers, easy):\n    return easy * layers['self-serve'] + (1 - easy) * layers['sales-assisted']\nprint('mixture each arm is weighed by        old     new     gap')\nrows = [\n    ('as observed (old 50%, new 90.5%)', blend(old_l, 0.50), blend(new_l, 190 / 210)),\n    ('one common 50/50 mix', blend(old_l, 0.50), blend(new_l, 0.50)),\n    ('one common 90/10 mix (population)', blend(old_l, 0.90), blend(new_l, 0.90)),\n]\nfor tag, a, b in rows:\n    print(f'{tag:37s} {a:.1%}  {b:.1%}  {(a - b) * 100:+.1f} pts')",
            output: "mixture each arm is weighed by        old     new     gap\nas observed (old 50%, new 90.5%)      60.0%  74.3%  -14.3 pts\none common 50/50 mix                  60.0%  50.0%  +10.0 pts\none common 90/10 mix (population)     84.0%  74.0%  +10.0 pts",
            note: "Three honest weightings of the same four layer rates; only the unequal one flips the sign.",
          },
        },
        {
          title: "Example 2 — The same question, asked of a coin",
          problem:
            "The platform re-runs the comparison as an experiment: 400 fresh signups, coin-assigned 200 to the old tour and 200 to the new checklist, with the channel mix staying the platform's own 90/10. The realized split gave the old arm 182 self-serve and 18 sales-assisted signups, the new arm 179 and 21. Retention: old arm — 164 of 182 self-serve and 5 of 18 sales-assisted stayed; new arm — 143 of 179 and 4 of 21. What does the pooled table say now, and why can it be trusted?",
          steps: [
            {
              do: "Check the mixtures first — this time the coin, not the channel, chose the arms.",
              math: "old arm 182/200 = 91.0% self-serve · new arm 179/200 = 89.5% self-serve",
            },
            {
              do: "Pool each arm, as the dashboard will.",
              math: "old: (164+5)/200 = 169/200 = 84.5% · new: (143+4)/200 = 147/200 = 73.5%",
            },
            {
              do: "Read the comparison — and its direction.",
              math: "old +11.0 pts pooled — the same direction every layer showed",
            },
          ],
          answer:
            "The pooled table now says the old tour retains 11 points better — matching the layer-level truth, because the mixtures came out 91.0% and 89.5%, close enough that no weighting trick remains. Set it beside the observational rollout's pooled 74.3% vs 60.0%: the confounder was worth a 25-point swing on the same two flows. And the 11 versus the layer truth of 10? That residue is sampling wobble — the exact thing sd-03's test prices before anyone announces a winner.",
          check: {
            code: "old = {'self-serve': (164, 182), 'sales-assisted': (5, 18)}\nnew = {'self-serve': (143, 179), 'sales-assisted': (4, 21)}\nfor name, arm in (('old tour', old), ('new checklist', new)):\n    k = sum(v[0] for v in arm.values())\n    n = sum(v[1] for v in arm.values())\n    easy = arm['self-serve'][1] / n\n    print(f'{name:13s} channel mix {easy:.1%} self-serve | pooled 30-day retention {k}/{n} = {k / n:.1%}')\nprint(f'pooled gap, old minus new: {(169 - 147) / 200 * 100:+.1f} points')",
            output: "old tour      channel mix 91.0% self-serve | pooled 30-day retention 169/200 = 84.5%\nnew checklist channel mix 89.5% self-serve | pooled 30-day retention 147/200 = 73.5%\npooled gap, old minus new: +11.0 points",
          },
        },
      ],

      programming: {
        intro:
          "One script, both worlds. First it prints the observational table — the layers, then the pooled line that flipped. Then it re-runs the comparison as a randomized experiment: 400 signups, flow chosen by coin, each signup's channel drawn from the platform's real 90/10 mix, retention drawn from the four layer rates. The coin cannot make the two arms identical; it can and does make the mixtures match, and the pooled verdict flips back.",
        code: "import random\n\ndef show(tag, arm):\n    k, n = sum(v[0] for v in arm.values()), sum(v[1] for v in arm.values())\n    detail = '  '.join(f'{g} {v[0]}/{v[1]} = {v[0] / v[1]:.0%}' for g, v in arm.items())\n    print(f'{tag} | {detail} | pooled {k}/{n} = {k / n:.1%}')\n\nold = {'self-serve': (81, 90), 'sales-assisted': (27, 90)}\nnew = {'self-serve': (152, 190), 'sales-assisted': (4, 20)}\nshow('WATCHING   old tour    ', old)\nshow('WATCHING   new checklist', new)\nrandom.seed(20)\ntrue_rate = {('old', 'self'): 0.9, ('old', 'sales'): 0.3, ('new', 'self'): 0.8, ('new', 'sales'): 0.2}\ncounts = {key: [0, 0] for key in true_rate}\nfor _ in range(400):\n    arm = random.choice(('old', 'new'))\n    channel = 'self' if random.random() < 0.9 else 'sales'\n    counts[(arm, channel)][0] += random.random() < true_rate[(arm, channel)]\n    counts[(arm, channel)][1] += 1\nfor arm in ('old', 'new'):\n    show('COIN-FLIP  ' + {'old': 'old tour    ', 'new': 'new checklist'}[arm],\n         {c: tuple(counts[(arm, c)]) for c in ('self', 'sales')})",
        output: "WATCHING   old tour     | self-serve 81/90 = 90%  sales-assisted 27/90 = 30% | pooled 108/180 = 60.0%\nWATCHING   new checklist | self-serve 152/190 = 80%  sales-assisted 4/20 = 20% | pooled 156/210 = 74.3%\nCOIN-FLIP  old tour     | self 166/187 = 89%  sales 6/19 = 32% | pooled 172/206 = 83.5%\nCOIN-FLIP  new checklist | self 126/171 = 74%  sales 3/23 = 13% | pooled 129/194 = 66.5%",
        explanation: [
          "The WATCHING lines are the derivation's table verbatim: the old tour wins both layers (90% vs 80%, 30% vs 20%) and loses the pooled line (60.0% vs 74.3%) — mixture weights at work, with no arithmetic error anywhere in sight.",
          "The COIN-FLIP lines re-run the same four layer rates with chance doing the assigning: the mixtures land at 90.8% and 88.1% self-serve, so no weighting trick survives, and the pooled verdict flips to the old tour by 17.0 points.",
          "That 17.0 against a layer-level truth of 10 is the lesson's honesty clause about randomization: the coin balances mixtures on average, and the leftover wobble — 7 points of it here — is exactly what sd-03's test exists to price before anyone ships.",
        ],
      },

      practiceConnection: {
        title: "Where the coin and the layers meet real dashboards",
        body: [
          "Modern product teams live on exactly this boundary. Every A/B testing platform — the assignment services behind feature flags — exists to move a comparison from the WATCHING half of that script to the COIN-FLIP half: assignment by hashing user IDs with a random salt, checked for balance, with guardrail metrics watching for the arm-level surprises that randomization only averages away. When an experiment is impossible (pricing, city infrastructure, anything users must not be assigned to), observational causal work substitutes the honest layer-by-layer look: stratified and matched comparisons, plus the explicit sensitivity question — how strong would an unmeasured confounder have to be to explain this away?",
          "Simpson's reversal is an everyday aggregation bug, not a museum piece. Segment roll-ups re-pool data every morning: a support dashboard can show channel A beating channel B in every region while the company-wide table shows the reverse, whenever regions and channels are mixed unevenly; revenue dashboards flip the same way across product lines. The working rule in analytics reviews: when a segment table and its total disagree, believe neither until you have named the mixture — and expect the ecological fallacy whenever a chart of country-, region-, or store-level averages is used to make a claim about individual customers.",
        ],
        usedBy: [
          "A/B test assignment and guardrail systems",
          "feature-flag rollout platforms",
          "stratified and matched observational studies",
          "segment roll-up dashboards",
          "sensitivity analysis for unmeasured confounding",
        ],
      },

      exercises: [
        {
          id: "sd-07-e1",
          tier: "beginner",
          title: "The careful-people problem",
          prompt:
            "A platform's security team reports that users who enable two-factor login suffer 80% fewer account takeovers than users who do not, and proposes an in-product campaign quoting that number. In three sentences: (a) name one plausible confounder and the two arrows it carries; (b) say why the observational comparison cannot support the campaign's causal claim; (c) name the design that could settle it.",
          hint: "Who turns on two-factor? What else do those same people do that protects their accounts?",
          solution: {
            approach:
              "The number compares two self-selected crowds, so ask what steered the selection and what steers the outcome — the same suspect must do both to be a confounder.",
            steps: [
              {
                do: "The confounder: security conscientiousness. Arrow one — careful people are far likelier to enable two-factor. Arrow two — careful people also use unique passwords, check login alerts, and dodge phishing links, so they suffer fewer takeovers even with the setting off.",
                math: "confounder → who enables 2FA · confounder → takeover risk",
              },
              {
                do: "The comparison therefore contrasts careful with careless users, not two-factor on with off; the 80% mixes the setting's effect with the people who choose it, and could shrink to anything once the crowds are matched.",
                math: "observed gap = 2FA effect + carefulness gap (signs and sizes unknown)",
              },
              {
                do: "The design that settles it: randomize the encouragement — assign the campaign's prompts by coin, then compare takeover rates between the assigned groups.",
                math: "coin-assigned prompts → assignment arrow severed",
              },
            ],
            answer:
              "Conscientiousness (or any trait driving both enabling 2FA and avoiding takeovers) confounds the comparison: the 80% is a mixture of the setting and the people who choose it, so the campaign cannot honestly quote it as what 2FA will do for a random user. A randomized encouragement design — coin-assigned prompts, with the effect measured between the assigned groups rather than between the compliers — severs the assignment arrow and can.",
          },
        },
        {
          id: "sd-07-e2",
          tier: "intermediate",
          title: "Two shops, one checkout pilot",
          prompt:
            "A corner-shop chain pilots two checkout plans. High-traffic shop: plan A kept 63 of 90 trial customers returning, plan B kept 165 of 250. Quiet shop: plan A kept 27 of 90, plan B kept 13 of 50. (a) Compute the return rate for each plan within each shop, and the two within-shop gaps. (b) Compute each plan's pooled return rate. (c) In two sentences: what happened, and which plan should the chain standardize on?",
          hint: "Before pooling, compute the share of each plan's customers that came from the high-traffic shop.",
          solution: {
            approach:
              "Compute six rates in a fixed order — each plan within each shop, then each plan pooled — then explain the flip with the mixture shares, which the check prints alongside.",
            steps: [
              {
                do: "Within the high-traffic shop: A 63/90 = 70%, B 165/250 = 66% → A leads by 4 points.",
                math: "70% vs 66%",
              },
              {
                do: "Within the quiet shop: A 27/90 = 30%, B 13/50 = 26% → A leads by 4 points again.",
                math: "30% vs 26%",
              },
              {
                do: "Pooled: A (63+27)/(90+90) = 90/180 = 50.0%; B (165+13)/(250+50) = 178/300 = 59.3% → B appears to lead by 9.3 points.",
                math: "50.0% vs 59.3%",
              },
              {
                do: "The mixture: A's customers were 90/180 = 50% high-traffic; B's were 250/300 = 83.3% high-traffic — B's pooled rate is weighted toward the good shop.",
                math: "50% vs 83.3% high-traffic",
              },
            ],
            answer:
              "Plan A wins inside both shops by 4 points, yet pooled, plan B 'wins' by 9.3 — Simpson's reversal, manufactured by mixture: B was trialled mostly in the high-traffic shop, so its pooled rate rides the easy crowd. Standardize on plan A, with the layers shown in the same slide; and if the chain wants an airtight number, re-run the pilot with shops — or customers — assigned by coin.",
            check: {
              code: "hi = {'plan A': (63, 90), 'plan B': (165, 250)}\nlo = {'plan A': (27, 90), 'plan B': (13, 50)}\nfor shop, tab in (('high-traffic shop', hi), ('quiet shop', lo)):\n    for plan, (k, n) in tab.items():\n        print(f'{shop:20s} {plan}: {k}/{n} = {k / n:.0%}')\nfor plan in ('plan A', 'plan B'):\n    k = hi[plan][0] + lo[plan][0]\n    n = hi[plan][1] + lo[plan][1]\n    print(f'POOLED               {plan}: {k}/{n} = {k / n:.1%}')",
              output: "high-traffic shop    plan A: 63/90 = 70%\nhigh-traffic shop    plan B: 165/250 = 66%\nquiet shop           plan A: 27/90 = 30%\nquiet shop           plan B: 13/50 = 26%\nPOOLED               plan A: 90/180 = 50.0%\nPOOLED               plan B: 178/300 = 59.3%",
            },
          },
        },
        {
          id: "sd-07-e3",
          tier: "advanced",
          title: "Predict the experiment, then power it",
          prompt:
            "Suppose the platform's four layer rates from the lesson table are the underlying truth (old tour: 90% self-serve, 30% sales-assisted retention; new checklist: 80% / 20%), and suppose fresh signups arrive 90% self-serve. (a) Compute the pooled retention each arm would show in a large randomized rollout. (b) Compute the pooled rates the observational rollout actually showed, using its observed mixtures (old arm 90/90, new arm 190/20). (c) Using sd-04's planning formula for two proportions, n = (z* + z_β)² × [p₁(1−p₁) + p₂(1−p₂)] ÷ (p₁−p₂)², compute the signups needed per arm for 80% power at two-sided α = 0.05 to detect the randomized gap. (Starter below.)",
          hint: "A randomized arm inherits the population mix: 0.9 × (its self-serve rate) + 0.1 × (its sales rate). For (c), p₁ = 0.84 and p₂ = 0.74.",
          starter: "old_self, old_sales = 0.9, 0.3\nnew_self, new_sales = 0.8, 0.2\n# TODO (a): each arm pooled under the 90/10 population mix\n# TODO (b): observational mixtures - old 90/90, new 190/20\n# TODO (c): n per arm at 80% power, two-sided 5%\n",
          solution: {
            approach:
              "Blend each arm's layer rates with the relevant mixture — the population mix for the experiment, the observed mixes for the watch — then feed the experimental gap into sd-04's power-planning formula.",
            steps: [
              {
                do: "(a) Randomized arms both inherit the 90/10 population mix, so the mixture trick is dead on arrival.",
                math: "old: 0.9×90% + 0.1×30% = 84% · new: 0.9×80% + 0.1×20% = 74% → a 10-point gap for the old tour",
              },
              {
                do: "(b) The observational mixtures differ: the old arm was 90/90, the new arm 190/20.",
                math: "old: 0.5×90% + 0.5×30% = 60% · new: (190/210)×80% + (20/210)×20% = 74.3% → a 14.3-point gap for the checklist",
              },
              {
                do: "(c) Plan the experiment: p₁ = 0.84, p₂ = 0.74, gap 0.10.",
                math: "n = (1.96 + 0.842)² × (0.1344 + 0.1924) ÷ 0.10² ≈ 7.85 × 0.3268 ÷ 0.01 ≈ 256.5 → 257 per arm",
              },
              {
                do: "Read the swing honestly: watched, the checklist led by 14.3; randomized, it trails by 10.",
                math: "+14.3 (new) vs −10.0 (new): the confounder was worth a 24.3-point swing",
              },
            ],
            answer:
              "A large randomized rollout reads the old tour at 84% and the new checklist at 74% — the 10-point layer-level truth, mixture-matched by construction. The observational rollout's pooled table read 60.0% vs 74.3% — a 14.3-point phantom in the checklist's favour, so the confounder was worth roughly 24 points of illusion. An experiment that can honestly detect the real gap needs about 257 signups per arm at 80% power: the coin plus a few hundred signups retires the question for good.",
            check: {
              code: "import math\nold, new = 0.9 * 0.9 + 0.1 * 0.3, 0.9 * 0.8 + 0.1 * 0.2\nprint(f'randomized arms (coin keeps the 90/10 mix equal): old {old:.0%} vs new {new:.0%}')\nold_obs = 0.5 * 0.9 + 0.5 * 0.3\nnew_obs = (190 / 210) * 0.8 + (20 / 210) * 0.2\nprint(f'observational arms (old 50/50, new 90.5/9.5 mix): old {old_obs:.0%} vs new {new_obs:.1%}')\nz_a, z_b = 1.959964, 0.841621\nn = (z_a + z_b) ** 2 * (old * (1 - old) + new * (1 - new)) / (old - new) ** 2\nprint(f'n per arm for 80% power on the {abs(old - new):.0%} gap: {n:.1f} -> {math.ceil(n)} signups')",
              output: "randomized arms (coin keeps the 90/10 mix equal): old 84% vs new 74%\nobservational arms (old 50/50, new 90.5/9.5 mix): old 60% vs new 74.3%\nn per arm for 80% power on the 10% gap: 256.5 -> 257 signups",
            },
          },
        },
      ],

      quiz: [
        {
          id: "sd-07-q1",
          prompt:
            "A product dashboard shows the new checklist retaining users at 74.3% versus the old tour's 60.0% — but among self-serve signups the old tour wins 90% to 80%, and among sales-assisted signups it wins 30% to 20%. The honest reading is:",
          options: [
            "The dashboard is broken — its totals contradict its own segments, so the numbers need recomputing",
            "Both tables are correct: within every layer the old tour leads, and the pooled table flips because the two flows mix the layers in very different proportions — the mixture, not the flow, is doing the talking",
            "The pooled table wins because it rests on the bigger sample, so the checklist is genuinely better",
            "The layer tables win because smaller tables are always more precise",
          ],
          correctIndex: 1,
          explanation:
            "Six honest rates, zero arithmetic errors: each pooled rate is a weighted average of its layers, and the checklist's 90.5% self-serve mixture against the tour's 50/50 is what flipped the sign. Compare within layers, or re-weight both sides to one common mixture, before believing any pooled number.",
        },
        {
          id: "sd-07-q2",
          prompt: "Why does random assignment cure confounding — including by variables nobody thought to measure?",
          options: [
            "Because it makes the two groups identical in composition, so no third variable can differ between them",
            "Because it increases the sample size, and big samples wash confounders out",
            "Because every pre-existing variable — measured, unmeasured, unimagined — lands in each arm in the same share on average, so no hidden influence can masquerade as the treatment's effect",
            "Because experimental data is by definition free of all bias, including measurement error",
          ],
          correctIndex: 2,
          explanation:
            "The coin does not make any two samples identical — compositions wobble, and sd-03's machinery exists to price that wobble. What it guarantees is balance on average, across repetitions of the whole procedure, which severs every 'who ends up in which arm' arrow a confounder needs — including the ones you never listed.",
        },
        {
          id: "sd-07-q3",
          prompt:
            "Regions with a higher density of coffee shops report higher average life satisfaction. A marketer concludes: 'People who drink more coffee are happier.' The honest response is:",
          options: [
            "Fine as stated — regional averages describe the people who live in those regions",
            "This is the ecological fallacy: a pattern among region-level averages need not hold for the individuals inside them — wealth or urbanity could raise both café density and everyone's satisfaction with no individual coffee-happiness link",
            "The conclusion is valid, but only for coffee drinkers rather than for everyone",
            "The direction is certainly reversed: happiness drives coffee-shop openings, never the other way round",
          ],
          correctIndex: 1,
          explanation:
            "Group-level averages discard within-group variation: a third variable can lift both the region's café count and its whole population's satisfaction without any individual-level link. Reading a pattern of aggregates down onto individuals is the ecological fallacy — Simpson's trap wearing regional clothing.",
        },
      ],

      misconceptions: [
        {
          myth: "Simpson's paradox means the data contradicts itself, so one of the tables must be wrong.",
          why: "Two honest-looking tables pointing in opposite directions feels like an error report.",
          reality:
            "Every number in both tables can be exactly right. The pooled table answers a different question — 'how do the mixtures compare?' — and when the mixtures differ enough, its sign flips. Trust the layers, or a common weighting, not the pile.",
        },
        {
          myth: "Randomization works by making the two groups identical.",
          why: "'Randomly assigned' sounds like 'matched', and matched groups feel like the whole point.",
          reality:
            "Any two samples differ somewhere: assign 400 signups by coin and one arm ends up with more early risers. Randomization equalizes every variable on average, across repetitions of the procedure — the leftover wobble is real, and it is what the significance test prices.",
        },
        {
          myth: "Controlling for every variable we can measure makes observational data as good as an experiment.",
          why: "Adjusting for a long list of covariates looks thorough, and long lists look like rigor.",
          reality:
            "The confounders that bite are the ones you did not measure, or measured badly. Stratification is the honest second look, not a time machine; for a causal sentence, the coin — wherever it is possible — is the only construction that severs the assignment arrows you never named.",
        },
        {
          myth: "A bigger pooled sample is automatically more trustworthy than its layers.",
          why: "The pooled table has all the rows, so it feels like the definitive one.",
          reality:
            "Bigger is not the same as less confounded — pooling can create the tilt. The pooled table is the more precise answer to a question nobody asked: 'what happens if the mixtures stay unequal?'",
        },
      ],

      takeaways: [
        "A confounder must carry both arrows: it steers who gets which version AND it steers the outcome — one arrow is not enough.",
        "Watching is not experimenting: only random assignment severs every 'who ended up where' arrow, including the ones you never listed.",
        "Randomization balances on average, not identically — the leftover wobble is the significance test's job, priced since sd-03.",
        "Simpson's reversal: each layer can lean one way while the pooled table leans the other — a pooled rate is a weighted average, and unequal mixtures flip signs.",
        "Stratify before you quote a pile — and never read a pattern of group averages down onto the individuals inside them.",
      ],
    },

    // =========================================================================
    // sd-08 — REGRESSION: THE LEAST-SQUARES LINE
    // =========================================================================
    {
      slug: "sd-08",
      title: "Regression: The Least-Squares Line",
      minutes: 35,
      summary:
        "The same six deliveries that gave sd-06 a number now give up a line: the one straight line whose squared misses total smallest, anchored at the cloud's centre of gravity, with a slope you must read in real units — one minute per kilometre, not 0.845 of anything. The slope is not r, the intercept is often not about anything, and R² is sd-06's shared wobble with a line attached.",
      objectives: [
        "Fit the least-squares line by hand — b₁ = Σ(x − x̄)(y − ȳ) ÷ Σ(x − x̄)² and b₀ = ȳ − b₁x̄ — on data where every sum is visible",
        "Read a slope in real units ('one minute per kilometre', '18 dollars per extra thousand earned') and explain why the slope is not the correlation",
        "Read an intercept honestly: the model's height at x = 0, frequently outside the data's range and meaningless in context",
        "Explain why the fit minimizes squared misses and why the line must pass through (x̄, ȳ)",
        "Connect r² from sd-06 to the line's R² = 1 − SSE ÷ SST, and state the range inside which a fitted line may be used to predict",
      ],
      prerequisites: ["sd-07"],

      analogy: {
        scene:
          "A retired plumber, Dev, quotes bathroom jobs over the phone with a formula he has never once written down: an hour to load gear in and out, plus an hour per room. Two rooms, three hours; five rooms, six hours. Customers almost never get the bill he names — a seized valve eats an afternoon, a swapped washer takes ten minutes — but the misses scatter both ways, and across a whole summer the quotes land centred on the truth, which is why his diary stays full. Once a hotel asked him to price all forty of its bathrooms with the same formula; he laughed and drove across the city to look, because a career of small domestic jobs had taught him nothing about a corridor of forty. And the loading hour? That is what the formula says about a job with zero rooms — a number with no job behind it.",
        bridge:
          "Dev's mental arithmetic is a regression line: a fixed starting cost plus a rate per unit, tilted so the misses balance. This lesson builds the same rule the honest way — from the dots themselves, with each miss punished by its square — until the six deliveries that gave sd-06 an r hand over their line: ten minutes of overhead plus one minute per kilometre.",
      },

      intuition: [
        "sd-06 compressed a cloud into one number, r, which says how tightly two columns move together — and nothing about what to expect next. Prediction needs a line: given THIS delivery is 7 kilometres, what should the dispatcher quote? The regression line answers exactly that question with two numbers instead of one: a height to start from and a rate to travel by. It is the first predictive model most analysts ever fit, and it earns the place. One straight line is the cheapest possible summary of a trend; it takes two numbers to state; and when it is wrong — because the cloud bends, or funnels, or leans on one straggler — the residuals tell on it, which is sd-09's whole business.",
        "Which line, of all the lines you could draw through the dots? The one that misses smallest — and 'smallest' needs a rule before it means anything. Raw misses are useless for totalling: high and low cancel, so a line that misses every point by a mile can total zero. The fix is the same one that built the spread number back in Part A: square each miss, then add. Squaring keeps the signs from cancelling and makes a big miss hurt far more than two small ones — missing one delivery by 20 minutes costs the total 400, while missing two by 10 costs 200, which is how dispatchers and customers actually feel about it. With the rule set, the answer is remarkably firm: of all straight lines, exactly one minimizes the total squared miss; it passes through the cloud's centre of gravity, the point (x̄, ȳ); and its tilt is a formula built from sums you already own. The derivation earns all three claims without a drop of calculus.",
        "Reading the line is where the honesty lives, and it starts with the slope. The slope is a rate in real units: our deliveries give 1.0 minute per kilometre — each extra kilometre goes with about one more minute, on average — and the savings example below gives 18 dollars per extra thousand earned. The slope is NOT the correlation, and the two blur only because both summarize the same scatter. r is unitless tightness, pinned between −1 and +1; the slope is a rate wearing units. Measure the minutes in seconds and r stands perfectly still at 0.845 while the slope multiplies by 60 to become 60 seconds per kilometre — same relationship, different number, because a rate answers to the units it is quoted in and r never had any. The intercept deserves equal care in the opposite direction: it is the model's height at x = 0. Our line claims 10 minutes for a zero-kilometre delivery — a plausible fixed overhead of loading and paperwork. The savings line claims $276 saved at zero income — arithmetic, not economics, because nobody in that data earned anywhere near zero.",
        "Finally, what the line is worth. sd-06's r² returns with a new job title: the share of the y-column's wobble the line accounts for — here R² = 1 − 28/98 = 0.714, the very same 5/7 that r = 0.845 produced when squared. A high R² is a good sign about tightness, not a licence to predict anywhere. Inside the cloud's range, expect a prediction plus-or-minus roughly the residual spread — our misses run ±3 minutes. At the edge, be careful. Past the edge — the 40-kilometre airport leg quoted at 50 minutes that really runs 74 — the line is a guess wearing an equation, because nothing in the six data points ever tested the world out there. And one more humility runs back through Part D: this line is fitted to observational data, so its slope describes association with units attached; only sd-07's coin licenses 'change x and y will move by the slope.'",
      ],

      terminology: [
        {
          term: "Regression line",
          symbol: "ŷ = b₀ + b₁x",
          plain: "The straight line whose squared vertical misses add to the smallest total possible.",
          formal: "The unique line minimizing Σ(y − ŷ)² over the observed points; it always passes through (x̄, ȳ), and ŷ ('y-hat') marks a predicted value, distinct from an observed y.",
        },
        {
          term: "Slope",
          symbol: "b₁",
          plain: "How much y moves, on average, per one unit of x — a rate in real units.",
          formal: "b₁ = Σ(x − x̄)(y − ȳ) ÷ Σ(x − x̄)² = r · (s_y ÷ s_x); measured in units of y per unit of x, and distinct from the unitless r — rescaling y rescales the slope and leaves r untouched.",
        },
        {
          term: "Intercept",
          symbol: "b₀",
          plain: "The line's height where x = 0 — often a place the data has never been.",
          formal: "b₀ = ȳ − b₁x̄, the predicted value of y at x = 0; when 0 lies outside the observed range of x, the intercept is an extrapolated anchor for the arithmetic rather than an estimated behaviour.",
        },
        {
          term: "Residual",
          symbol: "e = y − ŷ",
          plain: "Each dot's vertical miss: what happened minus what the line said.",
          formal: "e = y − ŷ for each observed point; the least-squares fit leaves residuals summing to zero and carrying no leftover tilt (Σ(x − x̄)·e = 0), which is why the residual plot is the model's confession in sd-09.",
        },
        {
          term: "Sum of squared errors",
          symbol: "SSE",
          plain: "The total squared miss the fit leaves behind.",
          formal: "SSE = Σ(y − ŷ)²; the quantity least squares minimizes, and the unexplained share of the wobble in 1 − R².",
        },
        {
          term: "Coefficient of determination",
          symbol: "R²",
          plain: "The share of y's wobble the line accounts for — sd-06's shared wobble, promoted.",
          formal: "R² = 1 − SSE ÷ SST, where SST = Σ(y − ȳ)² is the wobble a flat line at ȳ would leave; for a single straight-line fit, R² equals the square of Pearson's r.",
        },
      ],

      visuals: [
        {
          kind: "lab",
          lab: "regression",
          title: "The regression lab: drag one dot and watch the line chase it, squared misses and all",
        },
        {
          kind: "figure",
          spec: {
            svg: coordFigure({
              xMin: 0,
              xMax: 14,
              yMin: 0,
              yMax: 26,
              segments: [
                { x1: 0, y1: 10, x2: 14, y2: 24, label: "ŷ = 10 + 1.0·x" },
                { x1: 2, y1: 13, x2: 2, y2: 12, color: "#dc2626", dashed: true },
                { x1: 4, y1: 11, x2: 4, y2: 14, color: "#dc2626", dashed: true },
                { x1: 6, y1: 19, x2: 6, y2: 16, color: "#dc2626", dashed: true },
                { x1: 8, y1: 16, x2: 8, y2: 18, color: "#dc2626", dashed: true },
                { x1: 10, y1: 22, x2: 10, y2: 20, color: "#dc2626", dashed: true },
                { x1: 12, y1: 21, x2: 12, y2: 22, color: "#dc2626", dashed: true },
              ],
              points: [
                { x: 2, y: 13 },
                { x: 4, y: 11 },
                { x: 6, y: 19 },
                { x: 8, y: 16 },
                { x: 10, y: 22 },
                { x: 12, y: 21 },
              ],
            }),
            caption:
              "sd-06's six deliveries with their least-squares line. The line runs from (0, 10) to (14, 24) — ten minutes of fixed overhead plus one minute per kilometre — and passes through the cloud's centre of gravity at (7, 17), exactly the two column means. Each dashed segment is a residual: +1, −3, +3, −2, +2, −1 minutes, summing to zero by construction, with squares totalling SSE = 28 against SST = 98. So R² = 1 − 28/98 = 5/7 ≈ 0.71 — the same 71% sd-06 called shared wobble, now with a line attached.",
            alt: "A scatter of six delivery points, kilometres versus minutes, with a fitted straight line rising from ten minutes at zero kilometres to twenty-four minutes at fourteen kilometres; short dashed vertical segments join each point to the line, showing its residual.",
          },
        },
      ],

      derivation: {
        title: "The line that misses smallest — derived without calculus, on sd-06's own deliveries",
        intro:
          "Same six deliveries, new question: not 'how tightly do the columns co-move?' but 'what line should the dispatcher quote from?' Three claims to earn: squares are the right way to total misses; the line must pass through (x̄, ȳ); and the tilt has one formula, which we then feed.",
        steps: [
          {
            do: "Name the target: of all straight lines ŷ = b₀ + b₁x, find the one whose total squared miss is smallest.",
            math: "minimize  Σ(y − ŷ)² = Σ(y − b₀ − b₁x)²",
            why: "Raw misses cancel (up cancels down); absolute values have no workable algebra; squares cancel signs AND punish big misses disproportionately — the Part A habit that built s.",
          },
          {
            do: "Anchor the height: for any fixed tilt b₁, choosing b₀ is the one-number problem Part A settled — the value that minimizes squared gaps to a column is that column's mean, so the best height leaves the residuals centred on zero.",
            math: "mean(y − b₁x) = 0   →   b₀ = ȳ − b₁x̄   →   the line passes through (x̄, ȳ)",
            why: "The seesaw fact behind the mean: Σ(w − c)² is smallest at c = w̄. Applied to the column w = y − b₁x, the best height makes the residuals average zero — every least-squares line passes through the cloud's centre of gravity.",
          },
          {
            do: "Substitute the anchor into each miss: with b₀ = ȳ − b₁x̄, every prediction is ȳ + b₁(x − x̄), so each miss becomes a difference of gaps.",
            math: "y − ŷ = (y − ȳ) − b₁(x − x̄)",
            why: "Only one unknown — the tilt b₁ — remains, and everything is now measured in the gap-coordinates sd-06 used for r.",
          },
          {
            do: "Total the squared misses: a quadratic in b₁ — a parabola opening upward.",
            math: "Σ[(y − ȳ) − b₁(x − x̄)]² = Σ(y − ȳ)² − 2b₁·Σ(x − x̄)(y − ȳ) + b₁²·Σ(x − x̄)²",
            why: "This is sd-06's three sums in disguise: Syy − 2b₁·Sxy + b₁²·Sxx.",
          },
          {
            do: "Complete the square — pure algebra, no calculus — to find the parabola's floor.",
            math: "Sxx·(b₁ − Sxy ÷ Sxx)² + (Syy − Sxy² ÷ Sxx),   smallest when the squared term is zero",
            why: "The leftover bracket contains no b₁, so the total is smallest exactly at b₁ = Sxy ÷ Sxx — and the leftover IS the best achievable total squared miss, the SSE.",
          },
          {
            do: "Assemble the slope formula.",
            math: "b₁ = Σ(x − x̄)(y − ȳ) ÷ Σ(x − x̄)² = Sxy ÷ Sxx",
          },
          {
            do: "Feed sd-06's six deliveries — the sums are already on last lesson's table.",
            math: "b₁ = 70 ÷ 70 = 1.0 min per km   ·   b₀ = 17 − 1.0 × 7 = 10   →   ŷ = 10 + 1.0·x",
            why: "Sxy = 70 and Sxx = 70 were computed for r; the line costs no new data collection, only a new division.",
          },
          {
            do: "Recognize r inside the slope — and collect R² as the leftover.",
            math: "b₁ = r · (s_y ÷ s_x) = 0.8452 × (4.4272 ÷ 3.7417) = 1.000   ·   SSE = 98 − 70² ÷ 70 = 28   ·   R² = 1 − 28 ÷ 98 = 0.714 = r²",
            why: "Sxy ÷ Sxx regrouped as (Sxy ÷ √(Sxx·Syy)) × (√Syy ÷ √Sxx) is r times the spread ratio; and the completing-the-square leftover, 98 − 70 = 28, is exactly the SSE the fit leaves behind.",
          },
        ],
        result:
          "ŷ = 10 + 1.0·x — ten minutes of overhead plus one minute per kilometre, through (7, 17), leaving misses +1, −3, +3, −2, +2, −1 (sum zero) whose squares total 28 against 98: R² = 5/7 ≈ 0.714. The slope is a rate in real units; r = 0.845 is the unitless tightness of the same cloud; R² is sd-06's shared wobble with a line attached.",
      },

      examples: [
        {
          title: "Example 1 — Use the line: a quote, a rate, and a unit swap",
          problem:
            "The dispatcher's line is ŷ = 10 + 1.0·x, with x in kilometres and ŷ in minutes. (a) Quote a 7-km delivery and a 16-km delivery. (b) State the slope as a sentence in real units, and the intercept as a sentence. (c) A new hire logs the same six deliveries in seconds instead of minutes and refits: what are the new slope, intercept, and r?",
          steps: [
            {
              do: "(a) Read the line at each x.",
              math: "7 km → 10 + 1.0×7 = 17.0 min · 16 km → 10 + 16 = 26 min (past the 12 km edge — flag it)",
            },
            {
              do: "(b) The slope sentence: each extra kilometre goes with about one more minute, on average. The intercept sentence: a zero-kilometre 'delivery' would still cost about ten minutes of loading and paperwork — the fixed overhead.",
              math: "b₁ = 1.0 min per km · b₀ = 10 min at x = 0",
            },
            {
              do: "(c) Rescaling y multiplies every y-gap by 60: slope and intercept scale by 60, while the standardized score cannot move.",
              math: "slope 60.0 s/km · intercept 600 s · r = 0.8452, unmoved",
            },
          ],
          answer:
            "Quote 17 minutes for the 7-km run; quote 26 for the 16-km run only with a warning, since no delivery in the data exceeded 12 km. The slope reads 'one minute per kilometre' and survives a unit change the way any rate does — by changing its number, to 60 seconds per kilometre, while saying the same thing; r = 0.8452 is untouched because it never had units to begin with. That contrast is the whole content of the slope-is-not-r rule.",
          check: {
            code: "import math\nkm = [2, 4, 6, 8, 10, 12]\nmins = [13, 11, 19, 16, 22, 21]\ndef fit(xs, ys):\n    xb, yb = sum(xs) / len(xs), sum(ys) / len(ys)\n    sxy = sum((x - xb) * (y - yb) for x, y in zip(xs, ys))\n    sxx = sum((x - xb) ** 2 for x in xs)\n    syy = sum((y - yb) ** 2 for y in ys)\n    return sxy / sxx, yb - (sxy / sxx) * xb, sxy / math.sqrt(sxx * syy)\nb1, b0, r = fit(km, mins)\nprint(f'minutes on kilometres: slope {b1:.2f} min/km, intercept {b0:.0f} min, r = {r:.4f}')\nsecs = [60 * m for m in mins]\nb1s, b0s, rs = fit(km, secs)\nprint(f'seconds on kilometres: slope {b1s:.2f} s/km, intercept {b0s:.0f} s, r = {rs:.4f}')\nprint(f'prediction at 7 km: {b0 + b1 * 7:.1f} min; at 16 km: {b0 + b1 * 16:.0f} min (past the 12 km edge)')",
            output: "minutes on kilometres: slope 1.00 min/km, intercept 10 min, r = 0.8452\nseconds on kilometres: slope 60.00 s/km, intercept 600 s, r = 0.8452\nprediction at 7 km: 17.0 min; at 16 km: 26 min (past the 12 km edge)",
            note: "Same six dots, two unit systems: the slope and intercept carry the units and scale; r is unitless and does not budge.",
          },
        },
        {
          title: "Example 2 — The savings line, read three ways",
          problem:
            "Five households report monthly income (x, in $1,000s): 2, 3, 4, 5, 6; and monthly savings (y, in dollars): 400, 200, 300, 500, 340. Fit the line, read the slope and the intercept in real units, and state what r² says about predictions from it.",
          steps: [
            {
              do: "The three sums (machine-checked below), with centres x̄ = 4 and ȳ = 348.",
              math: "Σ(x − x̄)(y − ȳ) = 180 · Σ(x − x̄)² = 10 · Σ(y − ȳ)² = 50,080",
            },
            {
              do: "Slope and intercept.",
              math: "b₁ = 180 ÷ 10 = 18 dollars per extra thousand earned · b₀ = 348 − 18×4 = 276 dollars",
            },
            {
              do: "The tightness, separately.",
              math: "r = 180 ÷ √(10 × 50,080) = 0.254 · r² = 0.065",
            },
          ],
          answer:
            "The line is ŷ = 276 + 18x: on average, each extra thousand of monthly income goes with about $18 more saved — a real-units rate, modest as rates go. The intercept's $276 'saved at zero income' is arithmetic, not economics: no household in the data earned below $2,000, and nothing in five dots supports a claim about that region. And r² = 0.065 keeps the line humble — 93.5% of the savings wobble is people, not income — so a prediction like 'income 4.5k → $357 saved' deserves a wide plus-or-minus and a shrug, not a commitment.",
          check: {
            code: "import math\ninc = [2, 3, 4, 5, 6]\nsav = [400, 200, 300, 500, 340]\nxb, yb = sum(inc) / 5, sum(sav) / 5\nsxy = sum((x - xb) * (y - yb) for x, y in zip(inc, sav))\nsxx = sum((x - xb) ** 2 for x in inc)\nsyy = sum((y - yb) ** 2 for y in sav)\nb1, b0 = sxy / sxx, yb - (sxy / sxx) * xb\nr = sxy / math.sqrt(sxx * syy)\nprint(f'slope: {sxy:.0f}/{sxx:.0f} = {b1:.0f} dollars saved per extra thousand earned')\nprint(f'intercept: {yb:.0f} - {b1:.0f} x {xb:.0f} = {b0:.0f} dollars at zero income (data covers 2k-6k)')\nprint(f'r = {r:.4f}, r^2 = {r * r:.4f} -> the line explains {r * r:.1%} of the savings wobble')\nprint(f'prediction at 4.5k income: {b0 + b1 * 4.5:.0f} dollars')",
            output: "slope: 180/10 = 18 dollars saved per extra thousand earned\nintercept: 348 - 18 x 4 = 276 dollars at zero income (data covers 2k-6k)\nr = 0.2544, r^2 = 0.0647 -> the line explains 6.5% of the savings wobble\nprediction at 4.5k income: 357 dollars",
          },
        },
      ],

      programming: {
        intro:
          "The fit as one honest function — three sums, two divisions — and then everything this lesson claims, printed: the slope beside r (different numbers, different jobs), the anchor at (x̄, ȳ), each delivery's residual, the SSE the completing-the-square step promised, and R² meeting r² at 0.7143. The last line quotes past the data's edge on purpose.",
        code: "import math\nkm, mins = [2, 4, 6, 8, 10, 12], [13, 11, 19, 16, 22, 21]\nn = len(km)\nxbar, ybar = sum(km) / n, sum(mins) / n\nsxy = sum((x - xbar) * (y - ybar) for x, y in zip(km, mins))\nsxx = sum((x - xbar) ** 2 for x in km)\nsyy = sum((y - ybar) ** 2 for y in mins)\nb1, b0 = sxy / sxx, ybar - (sxy / sxx) * xbar\nr = sxy / math.sqrt(sxx * syy)\nprint(f'b1 = {sxy:.0f}/{sxx:.0f} = {b1:.2f} min per km   (r = {r:.4f}, a different number)')\nprint(f'b0 = {ybar:.0f} - {b1:.2f} x {xbar:.0f} = {b0:.2f} min: the fixed overhead at 0 km')\nfor x, y in zip(km, mins):\n    print(f'  {x:2d} km: actual {y:2d} min, line says {b0 + b1 * x:5.2f}, residual {y - b0 - b1 * x:+.2f}')\nsse = sum((y - b0 - b1 * x) ** 2 for x, y in zip(km, mins))\nprint(f'SSE = {sse:.0f}, SST = {syy:.0f} -> R^2 = 1 - {sse:.0f}/{syy:.0f} = {1 - sse / syy:.4f} = r^2')\nprint(f'7 km: predict {b0 + b1 * 7:.1f} min; 16 km: predict {b0 + b1 * 16:.0f} min (past the 12 km edge)')",
        output: "b1 = 70/70 = 1.00 min per km   (r = 0.8452, a different number)\nb0 = 17 - 1.00 x 7 = 10.00 min: the fixed overhead at 0 km\n   2 km: actual 13 min, line says 12.00, residual +1.00\n   4 km: actual 11 min, line says 14.00, residual -3.00\n   6 km: actual 19 min, line says 16.00, residual +3.00\n   8 km: actual 16 min, line says 18.00, residual -2.00\n  10 km: actual 22 min, line says 20.00, residual +2.00\n  12 km: actual 21 min, line says 22.00, residual -1.00\nSSE = 28, SST = 98 -> R^2 = 1 - 28/98 = 0.7143 = r^2\n7 km: predict 17.0 min; 16 km: predict 26 min (past the 12 km edge)",
        explanation: [
          "b1 prints as 70/70 = 1.00 min per km while r prints 0.8452 on the same data — the slope is a rate in the world's units, r is the unitless tightness, and neither converts into the other without the spread ratio s_y ÷ s_x.",
          "The residuals +1, −3, +3, −2, +2, −1 sum to zero by construction (the anchor at (x̄, ȳ) forces it), and their squares total SSE = 28 — exactly the 98 − 70² ÷ 70 = 28 the completing-the-square step promised, giving R² = 1 − 28/98 = 0.7143 = 0.8452².",
          "The 16-km quote prints with its own warning: the line was estimated on 2–12 km, and beyond that edge it is extrapolation — sd-09's first exhibit.",
        ],
      },

      practiceConnection: {
        title: "The line every tool draws for you",
        body: [
          "Open any spreadsheet or BI tool, click 'add trend line', and you are running this lesson's arithmetic: dashboards from Excel to Metabase draw the least-squares line through a scatter, and the reading skills transfer untouched. The trend line's slope is in the chart's units ('conversions per thousand impressions'), its intercept rarely deserves a meeting, and extending it past the last data point is the most common chart crime in business review decks. Forecasting baselines — demand versus price, staffing versus ticket volume — are this same line with a busier name.",
          "Machine learning starts here too: linear regression is the first regression model in every curriculum, and libraries such as scikit-learn solve this same least-squares problem, returning a slope with these same units attached and these same honesty clauses. In experimentation platforms, the covariate adjustment that sharpens A/B tests — modeling the outcome on pre-experiment behaviour — is a least-squares fit fitted so the treatment effect can be read off cleanly, with the random assignment from sd-07 still doing all of the causal work.",
        ],
        usedBy: [
          "dashboard and spreadsheet trend lines",
          "demand and capacity forecasting",
          "linear-regression baselines in ML libraries",
          "covariate adjustment in A/B platforms",
          "calibration and linearity checks in instrument work",
        ],
      },

      exercises: [
        {
          id: "sd-08-e1",
          tier: "beginner",
          title: "Read the ticket line",
          prompt:
            "A support lead fits a line to last quarter's data: weekly ticket minutes ŷ = 120 + 3.6x, where x is customer count in hundreds and ŷ is minutes per week; the fit was built on weeks with 150–600 customers. (a) Write the slope as a sentence in real units. (b) Predict the week's ticket minutes for 350 customers. (c) In one sentence each: why is the 120 not a claim about a zero-customer week, and why would you refuse to predict for 2,000 customers?",
          hint: "350 customers is 3.5 hundreds; and check where 0 and 2,000 sit relative to the 150–600 range the line was fitted on.",
          solution: {
            approach:
              "Translate the two numbers before doing any arithmetic: the slope is a per-unit rate, the prediction is the line evaluated at x = 3.5, and the range of the fitted data polices every prediction.",
            steps: [
              {
                do: "(a) The slope sentence: each additional 100 customers goes with about 3.6 more ticket-minutes per week, on average.",
                math: "b₁ = 3.6 minutes per 100 customers",
              },
              {
                do: "(b) 350 customers is 3.5 hundreds — evaluate the line inside the fitted range.",
                math: "ŷ = 120 + 3.6 × 3.5 = 132.6 minutes",
              },
              {
                do: "(c) Both 0 and 2,000 sit outside 150–600: the intercept is the arithmetic's anchor at x = 0, not an observation, and 2,000 is more than three times past the edge where the pattern was never tested.",
                math: "x = 0 and x = 20 (hundreds) both outside the fitted [1.5, 6.0]",
              },
            ],
            answer:
              "About 3.6 minutes of support load per additional 100 customers; a 350-customer week predicts roughly 133 ticket-minutes. The 120 is where the line crosses zero customers — a region the data never visited — so it is an anchor, not a baseline claim; and for 2,000 customers the honest answer is 'the line says 192 minutes, but nothing in this data tested 2,000 — collect data up there or fit a new model before promising a number.'",
            check: {
              code: "b0, b1 = 120, 3.6\nfor label, hundreds in (('350 customers', 3.5), ('2,000 customers', 20.0)):\n    print(f'{label:16s} -> {b0 + b1 * hundreds:.1f} ticket-minutes')\nprint('fitted range: 1.5 to 6.0 hundreds of customers; 3.5 is inside, 20.0 is far outside')",
              output: "350 customers    -> 132.6 ticket-minutes\n2,000 customers  -> 192.0 ticket-minutes\nfitted range: 1.5 to 6.0 hundreds of customers; 3.5 is inside, 20.0 is far outside",
            },
          },
        },
        {
          id: "sd-08-e2",
          tier: "intermediate",
          title: "Five study evenings, one line",
          prompt:
            "Five students log practice hours (1, 2, 3, 4, 5) and score a quiz (55, 65, 70, 75, 85). (a) Compute the three sums and fit the line ŷ = b₀ + b₁x. (b) Predict the quiz score for 3.5 hours and for 8 hours. (c) The same data has r = 0.9899. In two sentences: why are 7 and 0.99 both correct yet completely different claims, and what does the intercept 49 NOT mean?",
          hint: "With x = 1..5, x̄ = 3 and Σ(x − x̄)² = 10; the slope is the gap-product sum divided by 10.",
          solution: {
            approach:
              "Run the full recipe — centres, three sums, b₁, b₀ — then keep the slope's job (a rate) and r's job (a tightness) separate when reading the results.",
            steps: [
              {
                do: "Centres and sums: x̄ = 3, ȳ = 70.",
                math: "Σ(x − x̄)(y − ȳ) = 70 · Σ(x − x̄)² = 10 · Σ(y − ȳ)² = 500",
              },
              {
                do: "Slope and intercept.",
                math: "b₁ = 70 ÷ 10 = 7 points per extra hour · b₀ = 70 − 7×3 = 49",
              },
              {
                do: "Predictions — one inside the range, one far past it.",
                math: "3.5 h → 49 + 7×3.5 = 73.5 points · 8 h → 49 + 56 = 105 points (past the 5-hour edge — flag it)",
              },
              {
                do: "The two numbers' jobs: 7 points-per-hour is a rate in real units; r = 0.9899 says the dots sit almost exactly on the line.",
                math: "slope = rate · r = tightness",
              },
            ],
            answer:
              "ŷ = 49 + 7x: about 7 extra points per extra hour of practice, with the five dots hugging the line (r = 0.99, r² = 0.98). The 7 and the 0.99 answer different questions — 'how fast does y change with x?' versus 'how close is the cloud to any line at all?' — and neither converts into the other. The intercept's 49 is what the line claims at zero hours, just below the fitted range: an anchor for the arithmetic, not a discovered practice-free baseline score.",
            check: {
              code: "import math\nhours, score = [1, 2, 3, 4, 5], [55, 65, 70, 75, 85]\nxb, yb = sum(hours) / 5, sum(score) / 5\nsxy = sum((x - xb) * (y - yb) for x, y in zip(hours, score))\nsxx = sum((x - xb) ** 2 for x in hours)\nsyy = sum((y - yb) ** 2 for y in score)\nb1, b0 = sxy / sxx, yb - (sxy / sxx) * xb\nprint(f'b1 = {sxy:.0f}/{sxx:.0f} = {b1:.0f} points per extra hour of practice')\nprint(f'b0 = {yb:.0f} - {b1:.0f} x {xb:.0f} = {b0:.0f} points at 0 hours (data covers 1-5 h)')\nprint(f'r = {sxy / math.sqrt(sxx * syy):.4f}, r^2 = {sxy ** 2 / (sxx * syy):.4f}')\nprint(f'prediction at 3.5 h: {b0 + b1 * 3.5:.1f} points')",
              output: "b1 = 70/10 = 7 points per extra hour of practice\nb0 = 70 - 7 x 3 = 49 points at 0 hours (data covers 1-5 h)\nr = 0.9899, r^2 = 0.9800\nprediction at 3.5 h: 73.5 points",
            },
          },
        },
        {
          id: "sd-08-e3",
          tier: "advanced",
          title: "The 40-kilometre quote",
          prompt:
            "A dispatch app auto-quotes every booking from the lesson's fitted line ŷ = 10 + 1.0·x, estimated on legs of 2–12 km. A customer books a 40-km cross-town airport leg; the app quotes 50 minutes. Four fleet drivers who run that corridor log 72, 75, 71, and 78 minutes for the same leg. (a) Compute the app's quote, the fleet's mean, and the miss in minutes and as a percentage. (b) Explain why the miss is structural rather than bad luck. (c) State the honest quoting rule the app should implement, in two sentences.",
          hint: "The line was fitted on 2–12 km legs; nothing in those six deliveries ever measured the congested ring road that a 40-km leg must use.",
          solution: {
            approach:
              "Compute the quote and the miss, then locate the failure in the design of the model's data — the range of x — rather than in the arithmetic, which is flawless.",
            steps: [
              {
                do: "(a) The quote and the reality.",
                math: "10 + 1×40 = 50 min · fleet mean (72+75+71+78) ÷ 4 = 74.0 min",
              },
              {
                do: "The miss: the line under-quotes by 24 minutes, about a third of the true time.",
                math: "74 − 50 = 24.0 min = 32.4% under",
              },
              {
                do: "(b) The failure is the range, not the fit: all six fitted legs were city hops of 2–12 km, while a 40-km airport leg crosses the congested ring where the per-kilometre rate is simply different — no arithmetic on six short legs can price a world the data never visited.",
                math: "extrapolation: 40 km is 28 km past the fitted edge",
              },
              {
                do: "(c) The rule: quote from the line only inside — or a hair beyond — the fitted range of x, and route out-of-range bookings to a model fitted on that corridor's own data.",
                math: "quote if 2 ≲ x ≲ 12; otherwise measure, do not extrapolate",
              },
            ],
            answer:
              "The app quotes 50 minutes; the corridor really runs 74.0 on average — a 24-minute, 32.4% under-quote, and it is structural: the line was estimated exclusively on 2–12 km city hops, and a 40-km leg lives on different roads at a different rate. The honest rule: predictions are licensed only inside the fitted range; out-of-range bookings get data from their own corridor before any promise is made — extrapolation is a guess wearing an equation, and here it would quote away a third of the trip.",
            check: {
              code: "km, mins = [2, 4, 6, 8, 10, 12], [13, 11, 19, 16, 22, 21]\nsxx = sum((x - 7) ** 2 for x in km)\nsxy = sum((x - 7) * (y - 17) for x, y in zip(km, mins))\nb1, b0 = sxy / sxx, 17 - (sxy / sxx) * 7\nfleet = [72, 75, 71, 78]\nquote = b0 + b1 * 40\nmean = sum(fleet) / len(fleet)\nprint(f'app quote for the 40 km leg: {b0:.0f} + {b1:.0f} x 40 = {quote:.0f} min')\nprint(f'four real 40-km runs: {fleet} -> mean {mean:.1f} min')\nprint(f'average miss: {mean - quote:.1f} min = {(mean - quote) / mean:.1%} under')",
              output: "app quote for the 40 km leg: 10 + 1 x 40 = 50 min\nfour real 40-km runs: [72, 75, 71, 78] -> mean 74.0 min\naverage miss: 24.0 min = 32.4% under",
            },
          },
        },
      ],

      quiz: [
        {
          id: "sd-08-q1",
          prompt:
            "A regression of monthly savings (in dollars) on monthly income (in $1,000s) comes back with slope 24. The honest reading of that 24 is:",
          options: [
            "Income and savings correlate at 24 — an extremely strong link",
            "Each extra thousand of monthly income goes with about 24 more dollars saved, on average — a rate in real units, nothing to do with r",
            "24% of savings is explained by income",
            "Every 24 dollars of savings requires one extra thousand of income",
          ],
          correctIndex: 1,
          explanation:
            "The slope is 'change in y per one unit of x', wearing the units of both: 24 dollars per extra thousand earned, on average. It is not the unitless correlation, not a percentage, and not the reverse rate — those readings belong to r, R², and careless reading respectively.",
        },
        {
          id: "sd-08-q2",
          prompt: "Why does the least-squares line minimize SQUARED misses rather than the misses themselves?",
          options: [
            "Squaring is a tradition left over from the days of paper tables",
            "Because raw misses cancel — a line missing every point badly can still total zero — while squares stop the cancellation and make one big miss hurt more than two small ones",
            "Because squaring is what makes the line pass through (x̄, ȳ)",
            "Because the sum of raw misses is impossible to compute from data",
          ],
          correctIndex: 1,
          explanation:
            "Totaling raw residuals lets over- and under-predictions cancel: a badly tilted or shifted line can score a perfect zero while missing everything. Squaring makes every miss count positive and punishes a 20-minute miss more than two 10-minute misses — the same choice that built the standard deviation in Part A. (The mean-point anchor is a consequence of the minimization, not of squaring alone.)",
        },
        {
          id: "sd-08-q3",
          prompt:
            "A line fitted to stores with 8–40 employees predicts weekly sales ŷ = 4.2 + 0.9x (sales in $1,000s, x = employees). What is the 4.2?",
          options: [
            "The sales a zero-employee store should expect — a useful floor for planning",
            "The model's height at x = 0 — a staffing level never observed — so it is an anchor for the arithmetic, not an estimate about any real store",
            "The minimum weekly sales any store can have",
            "The share of sales not explained by staffing",
          ],
          correctIndex: 1,
          explanation:
            "The intercept is the line's value at x = 0, and with no store below 8 employees, zero staffing is outside the fitted range: the 4.2 exists so the line's arithmetic closes, not as a claim about a world the data never measured. Reading it as a floor or a baseline is exactly the intercept-worship this lesson retires.",
        },
      ],

      misconceptions: [
        {
          myth: "The slope is basically the correlation — both measure the relationship.",
          why: "Both come from the same scatter and both get called 'the number of the line', so they blur into one idea.",
          reality:
            "Different numbers, different units, different jobs: r is unitless tightness inside [−1, 1]; the slope is a rate in y-units per x-unit. Log the minutes as seconds and r stays at 0.8452 while the slope goes from 1 to 60. Moving between them needs the spread ratio: b₁ = r · (s_y ÷ s_x).",
        },
        {
          myth: "A high R² means the line's predictions can be trusted anywhere.",
          why: "0.98 sounds like 98% — nearly certain.",
          reality:
            "R² measures the tightness of the fit INSIDE the data's range. Past the edge the line extrapolates a pattern nobody tested — the 40-km quote that misses by a third of the trip. Tightness and range are different audits, and sd-09 adds a third: the shape of the residuals.",
        },
        {
          myth: "The intercept is the baseline value of y — where the story starts.",
          why: "'Where the line begins' feels like it must mean something, and intercepts often land near plausible numbers.",
          reality:
            "The intercept is the model's height at x = 0, frequently a place no data lives: $276 saved at zero income, sales at zero employees. It is an anchor for the arithmetic; a claim about the world only when 0 sits inside the fitted range and the pattern really extends there.",
        },
        {
          myth: "Because the line is the 'best fit', its predictions are the truth.",
          why: "'Best' sounds like a guarantee, and an equation looks exact.",
          reality:
            "Best means best among straight lines, by the squared-miss rule, ON THIS DATA. Every prediction inherits the residuals' spread (our misses run ±3 minutes), the fit's silence about cause (sd-07), and the range's edge. A prediction without its plus-or-minus is half a number.",
        },
      ],

      takeaways: [
        "The least-squares line minimizes the total SQUARED miss — squares stop sign-cancellation and punish big misses, the same choice that built s.",
        "It must pass through (x̄, ȳ), and its slope is b₁ = Σ(x − x̄)(y − ȳ) ÷ Σ(x − x̄)² = r · (s_y ÷ s_x).",
        "Read the slope in real units — minutes per kilometre, dollars per thousand — and never as the correlation: r is unitless tightness, the slope is a rate.",
        "Read the intercept as the model's height at x = 0 — often a place the data never visited, and a sentence the report rarely needs.",
        "R² = 1 − SSE ÷ SST is sd-06's shared wobble with a line attached; predictions are licensed inside the data's range, not past its edge.",
      ],
    },
];
