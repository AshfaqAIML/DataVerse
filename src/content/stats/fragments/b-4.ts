/**
 * PART B — FRAGMENT 4 (the finisher): lesson sb-10 + the part assessment + workshop.
 *
 * sb-10 caps Part B: when no formula reaches a probability, code the rules,
 * repeat under a fixed seed, and count. The birthday puzzle gets the exact
 * arithmetic AND the simulation; Monty Hall gets the seeded audit; the
 * square-root law of sb-09 returns as the price of precision. The lesson
 * hands its engine to Part C (sc-01 lists sb-10 as a prerequisite): the
 * settling law that makes counted shares honest is the same law that lets
 * one sample speak for a pot.
 *
 * The assessment covers sb-01, sb-02, sb-03, sb-04, sb-05 and sb-08; the
 * workshop audits the rigged die sb-01 introduced (exact EV vs 100,000
 * seeded plays).
 *
 * Every Python output below is REAL — produced by running the snippet on
 * CPython, byte for byte (per-line trailing whitespace trimmed).
 */
import type { StatAssessment, StatLesson, StatWorkshop } from "@/lib/statscourse/types";

export const fragB4: StatLesson[] = [
  // =========================================================================
  // sb-10 — ESTIMATING PROBABILITY BY SIMULATION
  // =========================================================================
  {
    slug: "sb-10",
    title: "Estimating Probability by Simulation",
    minutes: 35,
    summary:
      "When the arithmetic dies, code the rules, run the story a hundred thousand times, and count — the birthday puzzle and Monty Hall both surrender to seeded simulation, and every formula in this course gains an auditor.",
    objectives: [
      "Estimate a probability that no formula reaches, by coding the rules and counting over seeded replications",
      "State how far a simulated share can sit from the truth (wobble of order 1/√N) and how many runs each extra decimal of precision costs",
      "Work the birthday arithmetic: the complement product, the pair-counting insight, and the 23-person punchline",
      "Simulate Monty Hall and explain why switching wins 2/3 — and why the host's knowledge is part of the rules being simulated",
    ],
    prerequisites: ["sb-09"],

    analogy: {
      scene:
        "A hospital is adding a cafeteria, and the architect is asked one question: will the lunch queue spill into the corridor? Pencil and paper die quickly here. Patients trickle in at no tidy rate, the soup station moves faster than the grill, a wheelchair turns a two-minute tray into six, and the delivery crew lands in a single wave at 12:40 sharp. No formula holds all of that at once. So the architect builds the lunchroom inside a computer: a thousand artificial patients, each handed a plausible arrival minute, a tray and a till choice, walk their way through the exact rules, and the machine plays out a thousand full lunches. By the thousandth replay she has counted the queue spilling into the corridor 71 times. Nobody ever solved the lunchroom — they let it happen a thousand times and kept score.",
      bridge:
        "That is simulation: when a question has too many interlocking parts for a formula, write the rules down faithfully, let randomness play the game over and over, and count how often the thing you care about happens. The share you count is a probability in sb-01's sense — a long-run frequency — except now you generate the long run on demand instead of waiting for it. This lesson runs the loop on two famous puzzles, names the discipline that keeps it honest, and ends by handing its engine to Part C.",
    },

    intuition: [
      "Start with a question that has beaten everybody's intuition for seventy years: in a room of 23 people, what is the chance two of them share a birthday? Nearly everyone — including professional statisticians on their guard — guesses a few percent. The true answer is just over half, and this lesson's derivation computes it exactly. But notice why the question belongs in a lesson about simulation: even when the arithmetic can be forced through, the path is subtle, and every cousin of the puzzle — a game-show host who knows where the prize is, a lunch queue with wheelchair trays, a delivery network of a thousand couriers — resists pencil and paper completely. The simulation move is always the same three beats: write down the rules of the game faithfully, play the game many times with real randomness, and count the share of plays in which the thing happened. No cleverness is required — only an honest model, and patience the machine supplies.",
      "Why does counting qualify as an answer at all? Because of what sb-09 established: shares settle. Roll a loaded die 60,000 times and the six-share drifts onto its truth, as sb-01's program showed; simulate 100,000 Monty Hall games and the switch-share settles onto 2/3, as this lesson's example shows. The counted share from N runs is a probability in its own right — the long-run frequency, generated on demand. But pay the honest price: settling is slow, and it obeys sb-09's square-root law. At 100 runs, near a fifty-fifty question, the count wobbles by roughly five points either side of the truth; at 10,000 runs, half a point; at a million runs, five hundredths of a point. Ten times the precision costs a hundred times the runs — which is why professionals simulate a lot, and why a sentence that begins 'the probability is' should never end '…I ran it a hundred times'.",
      "Two disciplines keep a simulation honest, and both are habits rather than theorems. First, the model must play by the real rules. A Monty Hall simulator whose host opens a random door — rather than a door he knows hides a goat — is not an approximation of the game; it is a different game, and this lesson's advanced exercise shows the answer genuinely changes from 2/3 to 1/2 when the host's knowledge is left out of the model. Second, seed everything. A computer's 'random' numbers are a fixed recipe with a chosen starting point; name the starting point — the seed — and anyone, anywhere, can replay your exact run to the last digit. An unseeded simulation is an anecdote ('trust me, it landed near half'); a seeded one is an audit: rerun it, check it, extend it. Every program in this course has carried a seed for exactly this reason.",
      "Simulation's deepest role here is not answering new questions — it is auditing old answers. Six lines of code will check any formula you are tempted to take on faith: the expected value of sb-05's raffle, the binomial shares of sb-06, the 68-95-99.7 tails of sb-08. Count the simulated share, set the formula beside it, and watch them agree — that habit, letting algebra and simulation audit each other, is the working statistician's actual safety net. And the next part of the course turns the idea inside out. So far you have simulated worlds whose complete rules you could write down: dice, doors, birthdays. Part C deals with the world you cannot watch whole — a population — where you receive only a sample and must reason backwards from it. The settling law that makes your counted shares honest is the very law that lets a sample of a thousand speak for a million: sb-09's square root is about to become the most quoted number in the course.",
    ],

    terminology: [
      {
        term: "Simulation",
        plain: "run the game's rules with machine-made randomness, many times, and count what happens.",
        formal: "Estimating a quantity of a modelled random process by executing it N independent times and describing the N outcomes; also called the Monte Carlo method.",
      },
      {
        term: "Replication",
        plain: "one complete run of the story — one room of birthdays, one game-show round — repeated N times over.",
        formal: "A single independent execution of the simulated experiment; N replications produce N outcomes whose relative frequencies estimate the underlying probabilities.",
      },
      {
        term: "Seed",
        plain: "the starting point of the machine's randomness recipe — same seed, same 'random' sequence, every time.",
        formal: "The initial state of a pseudorandom number generator; fixing it makes the generated stream — and every simulation built on it — exactly reproducible.",
      },
      {
        term: "Empirical probability",
        symbol: "p̂",
        plain: "the share you actually counted — an estimate of the truth underneath, not the truth itself.",
        formal: "The relative frequency of an event over N simulated or observed trials; it differs from the true probability by wobble of order 1/√N.",
      },
      {
        term: "Birthday problem",
        plain: "the famous puzzle: how big must a group be before two members likely share a birthday — 23, not the 180-odd that intuition offers.",
        formal: "The probability that among n people at least two share a birthday; it exceeds 1/2 at n = 23 because the event counts the n(n−1)/2 pairs, not the n people.",
      },
    ],

    visuals: [
      {
        kind: "lab",
        lab: "probability",
        title: "Your simulation bench: coin, dice and urn experiments — counted shares against theory",
      },
      {
        kind: "graph",
        spec: {
          xMin: 100,
          xMax: 10000,
          yMin: 0,
          yMax: 1,
          curves: [
            { expr: "p", label: "the truth: p", color: "#059669" },
            { expr: "p + 2*sqrt(p*(1-p)/x)", label: "settling band, upper edge", color: "#7c3aed" },
            { expr: "p - 2*sqrt(p*(1-p)/x)", label: "settling band, lower edge", color: "#0ea5e9" },
          ],
          params: [
            { name: "p", label: "true probability p", min: 0.05, max: 0.5, step: 0.05, initial: 0.5 },
          ],
          caption:
            "Every simulation's honesty in one picture: after N runs, the counted share lands within this band of the truth about 95 times in 100 — the band's width is ±2·√(p(1−p)/N), sb-09's square-root law again. At the left edge (N = 100) a fifty-fifty question wobbles by about ±0.10; at the right edge (N = 10,000) by about ±0.01. Drag p to move the truth line — the birthday puzzle's 0.5073 sits just above p = 0.5.",
        },
      },
    ],

    derivation: {
      title: "The birthday arithmetic: why 23 is a coin flip",
      intro:
        "The birthday puzzle is famous because it can be checked two ways — by a product you can hold in your head, and by a simulation that runs in a blink. Here is the product. The complement (sb-02) does the heavy lifting, the multiplication chain (sb-03) does the rest, and the punchline explains seventy years of wrong guesses.",
      steps: [
        {
          do: "Flip the question: 'at least one shared birthday' fails only when all 23 birthdays are different — count the failure instead.",
          math: "P(shared) = 1 − P(all 23 different)",
          why: "The direct count would need every pattern of matches; 'none' is one clean story. The complement trick, again.",
        },
        {
          do: "Send the people in one at a time; each newcomer must land on a day nobody has taken (sb-03's shrinking world).",
          math: "person 1: 365/365 = 1 — every day is free",
        },
        {
          do: "The second person has 364 safe days out of 365.",
          math: "person 2: 364/365 ≈ 0.9973",
        },
        {
          do: "The third has 363 — and the running product after three people is already below 99.2%.",
          math: "365/365 × 364/365 × 363/365 ≈ 0.9918",
        },
        {
          do: "Persons four and five bring 362/365 and 361/365; name the pattern: person k contributes (365 − k + 1)/365, each factor a shade smaller than the last.",
          math: "P(first 5 all different) ≈ 0.9729",
          why: "No single factor is dramatic — but there are 22 of them, and a product of near-one numbers slides downhill faster than intuition expects.",
        },
        {
          do: "Carry the pattern to person 23: the product crosses below one half for the first time.",
          math: "P(all 23 different) ≈ 0.4927",
          why: "Why so fast? The event counts pairs, not people: 23 people hold 23×22/2 = 253 pair-checks, each matching with chance 1/365 — 'any of 253 tickets wins', not 'any of 22'.",
        },
        {
          do: "Flip back to the question that was actually asked.",
          math: "P(shared among 23) = 1 − 0.4927 ≈ 0.5073 — 50.7%",
        },
      ],
      result:
        "With 23 people the chance of some shared birthday is ≈ 50.7%; thirty people already reach 70.6%, fifty reach 97.0%. The instinct to beat: the event counts 253 pairs, not 23 people — near-one factors, multiplied 22 times, quietly fall below one half.",
    },

    examples: [
      {
        title: "Example 1 — The office-party birthday bet",
        problem:
          "Your 30-person office throws a party. A colleague offers even money that two people there share a birthday — he wins if anyone shares, you win if all 30 birthdays are different. (a) What is the probability he wins? (b) Is even money fair to you, and what is your expected profit or loss per 1 staked? (c) At what group size would this bet be an honest coin flip?",
        steps: [
          { do: "Name your winning rooms: every one of the 30 birthdays different.", math: "P(you win) = P(all 30 different)" },
          { do: "Run the complement product out to person 30 (person k contributes (365 − k + 1)/365).", math: "P(all different) = 365/365 × 364/365 × … × 336/365 ≈ 0.2937" },
          { do: "His chance is everything else.", math: "P(shared) = 1 − 0.2937 = 0.7063" },
          { do: "Price the even-money bet: you gain 1 when all differ, lose 1 when anyone shares.", math: "EV = 0.2937(+1) + 0.7063(−1) = −0.4126 per 1 staked" },
          { do: "The honest coin flip sits where the product first crosses one half — 23 people.", math: "n = 23: P(shared) = 0.5073" },
        ],
        answer:
          "He wins with probability 0.7063, you with 0.2937 — even money costs you about 0.41 per unit staked, so the bet is heavily against you. The fair-odds group is 23 people (50.7% vs 47.6% at 22). Before taking any 'surely safe' birthday bet, count pairs: your 30-person office hides 435 pair-checks.",
        check: {
          code: "def p_shared(n):\n    p = 1.0\n    for k in range(n):\n        p *= (365 - k) / 365\n    return 1 - p\n\nfor n in (23, 30):\n    print(f\"{n} people: P(some shared birthday) = {p_shared(n):.4f}\")\nprint(f\"EV of the even-money 'all different' side at 30 people: {1 - 2 * p_shared(30):+.4f} per 1 staked\")",
          output: "23 people: P(some shared birthday) = 0.5073\n30 people: P(some shared birthday) = 0.7063\nEV of the even-money 'all different' side at 30 people: -0.4126 per 1 staked",
          note: "The machine confirms both legs: 70.63% for the sharer at 30 people, and −0.4126 expected profit for the doubter — the product, audited before any simulation is spent.",
        },
      },
      {
        title: "Example 2 — Monty Hall, audited 100,000 times",
        problem:
          "A game show: a car hides behind one of three doors, goats behind the other two. You pick a door; the host — who knows where the car is — opens a different door, always revealing a goat, then offers you a switch to the remaining closed door. (a) Argue why switching wins exactly when your first pick was wrong. (b) State P(win by switching). (c) Name the step in the 'two doors left, so it's fifty-fifty' argument that fails.",
        steps: [
          { do: "Anchor what nothing can change: your first pick is right one time in three.", math: "P(first pick correct) = 1/3" },
          { do: "Write the host's rule exactly: a door you did not pick, never the car.", math: "host reveals: a goat, always, from the two doors you did not pick" },
          { do: "When your first pick is wrong (2/3 of games), the car sits behind one of those two doors — so the goat-guaranteed reveal leaves the car as the only door left to switch to.", math: "switch loses ⟺ first pick was correct" },
          { do: "So switching inherits every game the first pick lost.", math: "P(switch wins) = 1 − 1/3 = 2/3" },
        ],
        answer:
          "Switching wins 2/3 — and the seeded audit below lands on 0.6677 over 100,000 games. The 'fifty-fifty' reading treats the host's door as a random door; it was a goat by guarantee, and a guarantee is information. When a chain of logic and a hundred thousand simulated games agree, the disagreement was never with the mathematics — it was with the picture of the problem.",
        check: {
          code: "import random\n\nrandom.seed(7)\nN = 100_000\nstay_wins = switch_wins = 0\nfor _ in range(N):\n    car = random.randint(1, 3)\n    pick = random.randint(1, 3)\n    opened = random.choice([d for d in (1, 2, 3) if d != car and d != pick])\n    switch_to = [d for d in (1, 2, 3) if d != pick and d != opened][0]\n    stay_wins += (pick == car)\n    switch_wins += (switch_to == car)\nprint(f\"games:        {N:,}\")\nprint(f\"stay wins:    {stay_wins:>6,} = {stay_wins/N:.4f}   theory 1/3 = 0.3333\")\nprint(f\"switch wins:  {switch_wins:>6,} = {switch_wins/N:.4f}   theory 2/3 = 0.6667\")",
          output: "games:        100,000\nstay wins:    33,225 = 0.3322   theory 1/3 = 0.3333\nswitch wins:  66,775 = 0.6677   theory 2/3 = 0.6667",
          note: "The simulator encodes the host's rule literally — the opened door is neither the car nor yours — which makes it a model of THIS game and not a different one (the advanced exercise breaks exactly this on purpose).",
        },
      },
    ],

    programming: {
      intro:
        "The full simulation loop on one question: birthday rooms. The exact 0.5073 comes from the derivation's product; then 100 seeded rooms, then 1,000, 10,000, 100,000 — same model, same seed, only N grows. The gap column tells the second story: how fast a counted share closes in on the truth, which is sb-09's square-root law wearing work clothes.",
      code: "import random\n\nrandom.seed(4242)\n\n# the exact answer, from the complement product (this lesson's derivation)\nno_shared = 1.0\nfor k in range(23):\n    no_shared *= (365 - k) / 365\nexact = 1 - no_shared\n\nprint(f\"exact (23-person product): {exact:.4f}\")\nprint(f\"{'rooms simulated':>16} {'counted share':>14} {'gap to truth':>13}\")\nfor n in (100, 1_000, 10_000, 100_000):\n    hits = 0\n    for _ in range(n):\n        days = [random.randrange(365) for _ in range(23)]\n        hits += len(set(days)) < 23\n    print(f\"{n:>16,} {hits/n:>14.4f} {abs(hits/n - exact):>13.4f}\")",
      output: "exact (23-person product): 0.5073\n rooms simulated  counted share  gap to truth\n             100         0.4600        0.0473\n           1,000         0.4930        0.0143\n          10,000         0.4999        0.0074\n         100,000         0.5051        0.0022",
      explanation: [
        "The gap column is the square-root law at work: 0.0473 at 100 rooms, 0.0022 at 100,000 — a thousandfold more runs bought about a twentyfold tighter answer, in the √1000 ≈ 32 ballpark, never a thousandfold.",
        "len(set(days)) < 23 is the whole experiment in one expression: a set forgets duplicates, so the room holds a shared birthday exactly when 23 draws leave fewer than 23 distinct days.",
        "Note the honesty at 100 rooms: 0.4600 sits 4.7 points from the truth and the code is flawless — small N is wobble, not bugs. A probability quoted from a hundred runs should be quoted as a band, not a point.",
        "The first line's exact value is computed by the same product the derivation walked through — algebra and machine agree before any randomness is spent, which is the audit habit this lesson wants installed.",
      ],
    },

    practiceConnection: {
      title: "Where the loop runs the real world",
      body: [
        "Election forecasting is simulation wearing a bow tie: a model of the electorate — state-level polls with their uncertainties attached — is run forward thousands of times, and the forecast you read ('wins in 71 of 100 simulations') is a counted share over simulated elections, not a formula's single output. Finance runs the same loop on portfolios: risk reports simulate thousands of plausible market paths and count how often losses cross a line. Capacity planning simulates arrivals and service times to set call-centre staffing and server fleets once the rules grow too tangled for the tidy queueing formulas.",
        "Closer to this course: every method that has no formula is simulation with a formal name. The bootstrap (sc-08) resamples your own data thousands of times to price an estimate's wobble; permutation tests (Part E) shuffle labels to build the world a null hypothesis describes; simulation-based power analysis asks 'would this experiment even detect the effect?' by running the experiment a thousand times before a cent is spent on traffic. The skill you practised here — faithful rules, fixed seed, count the share, report the wobble — is the exact skill those methods assume.",
      ],
      usedBy: [
        "election forecasting models (thousands of simulated runs)",
        "Monte Carlo risk and drawdown reporting",
        "call-centre and server capacity simulation",
        "simulation-based power analysis for experiments",
        "bootstrap resampling (sc-08) and permutation tests (Part E)",
      ],
    },

    exercises: [
      {
        id: "sb-10-e1",
        tier: "beginner",
        title: "The coin-flip office",
        prompt:
          "Using the complement product from this lesson — each new person k contributes a factor (365 − k + 1)/365 — find the smallest group size at which the probability of some shared birthday first exceeds one half. Show the product's value just below and just above the crossing, and say in one sentence why the answer is so much smaller than most people expect.",
        hint: "Multiply the factors person by person and watch the running product; the crossing happens while the group still fits around one conference table.",
        solution: {
          approach:
            "Extend the running product one person at a time and watch for the moment the leftover 'all different' probability dips below one half — the shared-birthday chance crosses half at exactly that group size.",
          steps: [
            { do: "Track the running product as each person arrives.", math: "person k multiplies in (365 − k + 1)/365" },
            { do: "At 22 people the product still sits above half.", math: "P(all 22 different) ≈ 0.5243 → P(shared) ≈ 0.4757" },
            { do: "Person 23 pushes it under half.", math: "P(all 23 different) ≈ 0.4927 → P(shared) ≈ 0.5073" },
          ],
          answer:
            "23 people — the first group size where a shared birthday is more likely than not (50.7% vs 47.6% at 22). It feels absurdly small until you count pairs: 23 people carry 253 pair-checks, and the event is 'any pair matches', not 'someone matches me'.",
          check: {
            code: "p_diff = {}\np = 1.0\nfor n in range(1, 26):\n    p *= (366 - n) / 365\n    p_diff[n] = p\nfor n in (21, 22, 23, 24):\n    print(f\"n={n}: P(no shared) = {p_diff[n]:.4f}  ->  P(shared) = {1 - p_diff[n]:.4f}\")\nfirst = min(n for n in p_diff if 1 - p_diff[n] > 0.5)\nprint(f\"smallest group where a shared birthday is more likely than not: {first}\")",
            output: "n=21: P(no shared) = 0.5563  ->  P(shared) = 0.4437\nn=22: P(no shared) = 0.5243  ->  P(shared) = 0.4757\nn=23: P(no shared) = 0.4927  ->  P(shared) = 0.5073\nn=24: P(no shared) = 0.4617  ->  P(shared) = 0.5383\nsmallest group where a shared birthday is more likely than not: 23",
          },
        },
      },
      {
        id: "sb-10-e2",
        tier: "intermediate",
        title: "Somebody shares YOUR birthday",
        prompt:
          "At the same party a second colleague offers a different even-money bet: that someone in the room shares YOUR birthday specifically. (a) Write the probability that none of the n other people shares your birthday. (b) Find the smallest crowd where the someone-shares-your-birthday chance first exceeds one half. (c) In one or two sentences, explain why this needs a crowd an order of magnitude bigger than the 23 of the some-pair bet.",
        hint: "Each of the n other people independently misses your birthday with chance 364/365 — stack n of those misses, then take the complement.",
        solution: {
          approach:
            "Your birthday is one fixed day, so each of the n other people independently misses it with chance 364/365 — stack the misses and take the complement; then contrast how many pair-checks each bet actually runs.",
          steps: [
            { do: "The complement: nobody in the crowd lands on your day.", math: "P(no one matches you) = (364/365)ⁿ" },
            { do: "The event of interest.", math: "P(someone matches you) = 1 − (364/365)ⁿ" },
            { do: "Solve for the crossing of one half by checking the neighbours.", math: "n = 252: 0.4991;  n = 253: 0.5005" },
            { do: "Contrast the pair counts: your bet runs n single checks against your one day; the room bet runs n(n−1)/2 checks over all pairs.", math: "253 people = 31,878 pair-checks vs 23 people = 253 pair-checks" },
          ],
          answer:
            "(a) 1 − (364/365)ⁿ; (b) 253 people — the smallest crowd where someone sharing YOUR birthday crosses even odds (50.05%). (c) The some-pair bet checks every pair in the room — 23 people are already 253 checks — while your bet checks only pairs involving you. A quiet arithmetic echo: it takes 253 people to give you even odds one-on-one, exactly the number of pairs hiding in a 23-person room.",
          check: {
            code: "n, chance = 0, 0.0\nwhile chance <= 0.5:\n    n += 1\n    chance = 1 - (364 / 365) ** n\nprint(f\"smallest crowd where someone shares YOUR birthday (p > 0.5): {n}\")\nprint(f\"chance at {n - 1} people: {1 - (364/365)**(n - 1):.4f}\")\nprint(f\"chance at {n} people: {chance:.4f}\")\nprint(f\"pairs hiding inside 23 people: {23*22//2}\")",
            output: "smallest crowd where someone shares YOUR birthday (p > 0.5): 253\nchance at 252 people: 0.4991\nchance at 253 people: 0.5005\npairs hiding inside 23 people: 253",
          },
        },
      },
      {
        id: "sb-10-e3",
        tier: "advanced",
        title: "The lazy host",
        prompt:
          "The game show reruns Monty Hall with a replacement host who never learned where the car is: after you pick, he opens one of the two remaining doors AT RANDOM — sometimes revealing the car, which voids the round. Among the rounds that survive (he happened to reveal a goat), what is the probability that switching wins? Simulate 100,000 rounds with a fixed seed (discarding void rounds), compare with the knowing host's 2/3 from Example 2, and explain in two sentences why the host's knowledge changes the odds. (Starter below.)",
        hint: "Condition on survival: count switch wins among valid rounds only — and ask what the host's unconstrained reveal did to the symmetry of the two remaining doors.",
        starter:
          "import random\n# TODO: seed; loop 100,000 rounds: place car, make pick, host opens a RANDOM\n#       door among the two you did not pick\n# TODO: skip rounds where the reveal exposed the car (the round is void)\n# TODO: among surviving rounds, count how often switching wins\n# TODO: report: void rounds, valid rounds, and switch wins as a share of valid\n",
        solution: {
          approach:
            "Encode the lazy host's actual rule — a uniformly random door among the two you did not pick — then condition on the round surviving. The contrast with the knowing host is the lesson about model fidelity: the rules you encode are the game you measure.",
          steps: [
            { do: "The lazy host's rule: choose uniformly from the two unpicked doors, car or not.", math: "P(host reveals the car) = 1/3 of rounds — void" },
            { do: "Surviving rounds split evenly between 'first pick right' and 'first pick wrong'.", math: "P(right AND survive) = 1/3;  P(wrong AND survive) = (2/3)(1/2) = 1/3" },
            { do: "So conditioned on survival, switching wins half.", math: "P(switch wins | survive) = (1/3)/(1/3 + 1/3) = 1/2" },
            { do: "The simulation counts, so the claim never rests on the algebra alone.", math: "≈ 0.4978 of 66,772 surviving rounds (seed 11)" },
          ],
          answer:
            "With a lazy host, switching wins about one half of surviving rounds (0.4978 in the seeded run) — not 2/3. The knowing host's reveal is forced away from the car, and that constraint is information: it concentrates the two-thirds on the one door he leaves shut. The lazy host's reveal is unconstrained — beyond the round's survival it says nothing about the remaining door, the two doors stay symmetric, and the answer is an honest fifty-fifty. The simulator caught the difference because the model encoded the host's actual rule; model fidelity is not decoration, it is the answer.",
          check: {
            code: "import random\n\nrandom.seed(11)\nN = 100_000\nvalid = switch_wins = 0\nfor _ in range(N):\n    car = random.randint(1, 3)\n    pick = random.randint(1, 3)\n    opened = random.choice([d for d in (1, 2, 3) if d != pick])\n    if opened == car:\n        continue\n    valid += 1\n    switch_to = [d for d in (1, 2, 3) if d != pick and d != opened][0]\n    switch_wins += (switch_to == car)\nprint(f\"rounds played:  {N:,}\")\nprint(f\"void reveals:   {N - valid:>6,} ({(N - valid)/N:.1%}) - host showed the car\")\nprint(f\"valid rounds:   {valid:>6,}\")\nprint(f\"switch wins:    {switch_wins:>6,} = {switch_wins/valid:.4f} of valid rounds\")",
            output: "rounds played:  100,000\nvoid reveals:   33,228 (33.2%) - host showed the car\nvalid rounds:   66,772\nswitch wins:    33,241 = 0.4978 of valid rounds",
          },
        },
      },
    ],

    quiz: [
      {
        id: "sb-10-q1",
        prompt: "You estimate a probability by simulating 100 runs and count 0.42; the true probability is 0.50. The most honest response is:",
        options: [
          "Debug the simulator — 100 runs is plenty to land exactly on the truth",
          "Keep the code and run more replications: at 100 runs a share wobbles with a standard error of about 0.05 (near p = 0.5), so a 0.08 gap is under two standard errors — ordinary luck",
          "Round the estimate up to 0.50 by hand, since the truth is known",
          "Change the seed until the estimate comes out close to 0.50",
        ],
        correctIndex: 1,
        explanation:
          "A simulated share inherits sb-09's settling law: its wobble is of order 1/√N, about 0.05 at N = 100 near p = 0.5. Hunting seeds or hand-tuning outputs is fabrication; the honest fix is more runs — or quoting the band, not the point.",
      },
      {
        id: "sb-10-q2",
        prompt:
          "Why does a 23-person room already have a 50.7% chance of two people sharing a birthday — when 23 feels far too small a slice of 365 days?",
        options: [
          "Because 23 is roughly 365 divided by 16, and a sixteenth of the year is the magic share",
          "Because 23 people contain 23 × 22 / 2 = 253 pairs, and every pair is a separate chance to match — 'some pair matches' is a far easier event than 'someone matches me'",
          "Because real birthdays are not evenly spread across the year, so matches pile up in popular months",
          "Because the first person's birthday is fixed, constraining everyone else's",
        ],
        correctIndex: 1,
        explanation:
          "The event counts over pairs, not people: 23 people hold 253 pair-checks, each matching with chance 1/365. Matches pile up across pairs — which is why 'someone matches someone' crosses half at 23 people while 'someone matches YOU' needs a crowd of 253.",
      },
      {
        id: "sb-10-q3",
        prompt:
          "In the standard Monty Hall game — the host knows where the car is and always opens a goat door you did not pick — the probability that switching wins is:",
        options: [
          "1/2 — after the reveal, two doors remain, so it is fifty-fifty",
          "1/3 — your first pick had one chance in three, and nothing the host does can change that",
          "2/3 — switching loses exactly when your first pick was right (1/3 of games); the host's goat-guaranteed reveal hands its information to the door he left shut",
          "It depends on whether the host opened the left door or the right door",
        ],
        correctIndex: 2,
        explanation:
          "Your first pick stays right 1/3 of the time whatever the host does, so switching wins the other 2/3. The reveal is not a random door — it is a goat by guarantee — so the 2/3 that sat on the two unpicked doors concentrates on the one left closed. The 'fifty-fifty' reading forgets that the host's knowledge is part of the rules.",
      },
    ],

    misconceptions: [
      {
        myth: "A simulation that misses the truth is a buggy simulation.",
        why: "Code feels binary — it runs or it crashes — so a wrong-looking number feels like a wrong program.",
        reality:
          "The counted share carries wobble of order 1/√N even with flawless code: near p = 0.5, 100 runs wobble by about ±0.05 and 10,000 runs by about ±0.005. Distinguish a bad model (bias, same sign every time) from small N (honest wobble) — the second needs more runs, not debugging.",
      },
      {
        myth: "Random results cannot be reproduced, so simulation evidence is anecdote.",
        why: "'Random' sounds like 'unrepeatable', and an unrepeatable number persuades nobody.",
        reality:
          "Pseudorandom streams are recipes: set the seed and the same run replays to the digit. The seed is what turns a simulation into an auditable artifact — reviewers and future-you rerun the exact experiment, which is why every program in this course names one.",
      },
      {
        myth: "With two doors left in Monty Hall, the odds must be fifty-fifty.",
        why: "Symmetry feels automatic: two options, one choice, one coin.",
        reality:
          "The doors are not symmetric — the host's choice was constrained (never the car, never yours), and constraints leak information. The unopened unpicked door inherits the full 2/3; the lazy-host variant shows what fifty-fifty actually requires: a reveal with no knowledge behind it.",
      },
      {
        myth: "Now that simulation exists, the formulas are optional.",
        why: "The machine answers everything you can code, so pencil work looks obsolete.",
        reality:
          "Simulation answers one number at a time, with wobble and no explanation of WHY. The birthday product shows the shape of the growth and prices any n in one line; the simulator only checks it. The two are auditors of each other — the course keeps both employed.",
      },
    ],

    takeaways: [
      "When no formula reaches the question, simulate: write the rules in code, repeat N times, count the share — it is a probability because shares settle (sb-09).",
      "The birthday puzzle: 23 people → 50.7%, because the event counts 253 pairs, not 23 people — some-pair-matches beats someone-matches-you by a mile.",
      "Monty Hall: switching wins 2/3 because the host's goat-guaranteed reveal passes its information to the door he left shut — encode the host's knowledge, or you are simulating a different game.",
      "Wobble shrinks like 1/√N: a hundred times the runs buys one extra decimal — price the runs before promising precision.",
      "Seed everything: reproducible randomness is what makes a simulation an audit rather than an anecdote — and Part C now asks the mirror question, how much a single honest sample can say.",
    ],
  },
];

export const fragBAssessment: StatAssessment = {
  questions: [
    {
      id: "sb-as-1",
      prompt: "You roll two fair dice. Which statement about the sample space and the event 'the sum is 11' is correct?",
      options: [
        "The sample space has 11 outcomes — the sums 2 through 12 — so P(sum = 11) = 1/11",
        "The sample space has 21 outcomes — the unordered pairs — so P(sum = 11) = 1/21",
        "The sample space has 36 ordered pairs, and P(sum = 11) = 2/36 = 1/18: (5, 6) and (6, 5) are two different ways to roll eleven",
        "The sample space has 12 outcomes — the sums 1 through 12 — so P(sum = 11) = 1/12",
      ],
      correctIndex: 2,
      explanation:
        "The honest list is the 36 ordered pairs: (5, 6) and (6, 5) are distinct outcomes that both total eleven, so P = 2/36 = 1/18. Collapsing to sums throws away the unequal number of pairs behind each sum — the oldest mistake in gambling, and sb-01's opening warning.",
    },
    {
      id: "sb-as-2",
      prompt:
        "Last month a support desk closed 1,000 tickets: 450 mentioned 'billing', 300 mentioned 'login', and 150 mentioned both. A ticket is chosen at random. What is the probability it mentions billing or login?",
      options: [
        "0.75 — (450 + 300)/1,000; the two words are different, so no ticket could be counted twice",
        "0.135 — 0.45 × 0.30, because 'or' questions multiply",
        "0.45 — every ticket that mentions login also mentions billing, so billing alone settles it",
        "0.60 — (450 + 300 − 150)/1,000: the 150 both-mention tickets were counted in both lists and must be given back once",
      ],
      correctIndex: 3,
      explanation:
        "Addition counts the overlap twice: 450 + 300 = 750 includes the 150 shared tickets in both lists, so the union is 750 − 150 = 600 of 1,000. Multiplication prices 'and', not 'or' — and sb-02's café rule repairs exactly this double-count.",
    },
    {
      id: "sb-as-3",
      prompt:
        "A product site logged 500 visitors: 300 arrived from ads, of whom 36 signed up; 200 arrived from search, of whom 30 signed up. P(signed up | arrived from search) equals:",
      options: [
        "30/500 = 0.06 — the share of all visitors who are search-traffic sign-ups",
        "30/200 = 0.15 — the share of sign-ups inside the search-visitor room",
        "200/500 = 0.40 — the share of visitors who arrived from search",
        "30/66 ≈ 0.45 — the share of sign-ups who came from search",
      ],
      correctIndex: 1,
      explanation:
        "The condition shrinks the world to the 200 search visitors, and 30 of them signed up: 30/200 = 0.15. The distractors are the joint (30/500), the marginal (200/500) and the reversed conditional (30/66) — three different questions asked of one table, and the reversed one is sb-03's expensive swap.",
    },
    {
      id: "sb-as-4",
      prompt:
        "0.5% of a payment platform's transactions are fraudulent. A fraud model catches 80% of frauds and falsely flags 4% of honest transactions. A randomly chosen transaction is flagged. Roughly what is the chance it is actually fraudulent?",
      options: [
        "About 80% — the flag reflects the model's fraud-catching accuracy, so most flags are fraud",
        "About 96% — 100% minus the 4% false-flag rate",
        "About 50% — a flag on a rare event carries no real information either way",
        "About 9% — per 10,000 transactions there are about 438 flags, and only 40 are real: the honest majority supplies most of the flags",
      ],
      correctIndex: 3,
      explanation:
        "Per 10,000 transactions: 50 frauds yield 40 true flags; 9,950 honest transactions yield 398 false flags, so P(fraud | flag) = 40/438 ≈ 9%. The base rate swamps the accuracy — the same arithmetic that turns a 99%-accurate disease test into a coin flip (sb-04's room of 10,000).",
    },
    {
      id: "sb-as-5",
      prompt:
        "A fair-die game pays 24 currency units on a six, 6 on a five, and nothing on 1–4. What is the fair price of one play — the price at which the game is exactly even in the long run?",
      options: [
        "15 — the plain average of the payouts you can actually receive, (24 + 6)/2",
        "5 — the payouts weighted by their chances: (1/6)×24 + (1/6)×6 + (4/6)×0",
        "There is no fair price: no single play ever returns the expected value, so the number is meaningless",
        "24 — a game is worth its best possible outcome",
      ],
      correctIndex: 1,
      explanation:
        "The fair price is the expected value, the long-run average per play: 4 + 1 + 0 = 5. At price 5 the house breaks even over many plays; below it the player holds the edge. The expected value prices repeated play, not any one roll — sb-05's raffle arithmetic in a die's clothing.",
    },
    {
      id: "sb-as-6",
      prompt:
        "Battery lifetimes follow a normal distribution with mean 40 months and standard deviation 8 months. About what share of batteries last longer than 56 months?",
      options: [
        "About 2.5% — 56 months is z = +2, and the 95% within ±2σ splits its leftover 5% evenly between the two tails",
        "About 5% — 95% fall within ±2σ, so 5% must be above 56",
        "About 16% — the share beyond one sd in the upper tail",
        "About 0.15% — that is the tail beyond three sd",
      ],
      correctIndex: 0,
      explanation:
        "56 = 40 + 2×8, so it sits two sd above the mean. The 68-95-99.7 rule puts 95% within ±2σ and splits the remaining 5% into 2.5% per tail. The 'about 5%' answer forgets the tail has two halves — the rule is always read centre-plus-both-tails (sb-08).",
    },
  ],
};

export const fragBWorkshop: StatWorkshop = {
  title: "Workshop B — The Casino Audit",
  brief:
    "The Snake Eyes Palace has launched 'Lucky Six', and a whistleblower claims the die is rigged. It is: face 6 lands with probability 0.20 and faces 1–5 share the rest (0.16 each) — the very loaded die sb-01's counting shortcut refused to price. The house charges 2 to play, pays 6 on a six, 1 on a five, and nothing otherwise. The regulator hires you for a two-part audit: compute the exact expected value straight from the rigged distribution, then simulate 100,000 plays under seed 42 in a single pass and check the counted numbers — win rate, expected value, and the histogram of per-play outcomes — against theory. Close the report with the number the licence decision turns on: the house edge per play.",
  requirements: [
    "State the model as data: the six face weights (0.16 for faces 1–5, 0.20 for the six) and each face's net payout — payout minus the 2-unit stake: −2, −2, −2, −2, −1, +4",
    "Compute the theory block from the distribution before any randomness is spent: the exact EV, the exact win rate (the share of plays with a positive net), and the expected count of each distinct net outcome over 100,000 plays",
    "Simulate exactly 100,000 plays in one pass with random.seed(42), drawing faces with the die's true weights via random.choices — and reuse that single pass for every empirical number",
    "Print a theory-vs-simulation report: win rate and EV side by side, then each distinct net outcome's expected and simulated counts, aligned in columns",
    "End with a verdict that names the house edge per play in currency units and as a share of the 2-unit stake — stdlib only, deterministic, no input(), no clock",
  ],
  steps: [
    "Fix the model: FACES = 1..6, WEIGHTS = [0.16, 0.16, 0.16, 0.16, 0.16, 0.20], payouts 6 / 1 / 0 for six / five / the rest, STAKE = 2 — then build NET, the net payout per face",
    "Compute the theory block: EV = Σ net × weight (expect −0.64), win rate = P(six) = 0.20, and the expected count per distinct net outcome — faces 1–4 pool onto −2, so 0.64 × 100,000 = 64,000 plays land there",
    "Seed and audit: random.seed(42), then one pass of 100,000 plays with random.choices(FACES, weights=WEIGHTS, k=100_000), translating each face to its net",
    "Tally that single pass: the empirical win rate (plays with net +4), the empirical EV (mean net per play), and a Counter histogram of counts per distinct net outcome",
    "Print the report and the verdict, then sanity-check: with 100,000 plays the simulated EV should sit within about ±0.015 of the exact −0.64 (per-play sd ≈ 2.35, so the mean's wobble is 2.35/√100,000) — a bigger gap means a modelling bug, not wobble",
  ],
  starter:
    "import random\nfrom collections import Counter\n\nFACES = [1, 2, 3, 4, 5, 6]\nWEIGHTS = [0.16, 0.16, 0.16, 0.16, 0.16, 0.20]   # the rigged die (sb-01's culprit)\nSTAKE = 2\nPAY = {6: 6, 5: 1}                               # 6 on a six, 1 on a five, else 0\n\n# TODO 1: NET -- each face's net payout (payout minus the 2-unit stake)\n# TODO 2: theory from the distribution: exact EV, exact win rate, and the\n#         expected count of each distinct net outcome over 100,000 plays\n# TODO 3: random.seed(42); ONE pass of 100,000 plays using the true weights\n# TODO 4: from that single pass: empirical win rate, empirical EV, and a\n#         Counter of counts per distinct net outcome\n# TODO 5: print the theory-vs-simulation report, then the verdict naming\n#         the house edge per play (currency units and share of the stake)\n",
  solution:
    "import random\nfrom collections import Counter\n\n# --- the model: the rigged die and the payout table ---\nFACES = [1, 2, 3, 4, 5, 6]\nWEIGHTS = [0.16, 0.16, 0.16, 0.16, 0.16, 0.20]\nSTAKE = 2\nPAY = {6: 6, 5: 1}                        # house pays 6 on a six, 1 on a five\nNET = {f: PAY.get(f, 0) - STAKE for f in FACES}\n\n# --- theory: exact answers straight from the distribution ---\nN = 100_000\nev_exact = sum(WEIGHTS[f - 1] * NET[f] for f in FACES)\nwin_exact = WEIGHTS[5]                    # only a six comes out ahead\nexpected = {}\nfor f in FACES:                           # pool faces landing on the same net\n    expected[NET[f]] = expected.get(NET[f], 0.0) + WEIGHTS[f - 1] * N\n\n# --- the audit: one seeded pass of 100,000 plays ---\nrandom.seed(42)\nnets = [NET[f] for f in random.choices(FACES, weights=WEIGHTS, k=N)]\nhist = Counter(nets)\nev_sim = sum(nets) / N\nwin_sim = hist[4] / N\n\n# --- the report ---\nprint(\"THE CASINO AUDIT - Lucky Six, the rigged-die game\")\nprint(f\"{'':18}{'theory':>10}{'simulated':>12}\")\nprint(f\"{'win rate':18}{win_exact:>10.4f}{win_sim:>12.4f}\")\nprint(f\"{'EV per play':18}{ev_exact:>10.4f}{ev_sim:>12.4f}\")\nprint()\nprint(\"net per play   expected   simulated\")\nfor outcome in sorted(expected):\n    print(f\"{outcome:>8}   {expected[outcome]:>9.0f}   {hist.get(outcome, 0):>9d}\")\nprint()\nprint(f\"VERDICT: house edge = {abs(ev_exact):.2f} currency units per play ({abs(ev_exact)/STAKE:.0%} of the stake).\")\nprint(f\"The simulated book agrees: {ev_sim:.4f} lands {abs(ev_sim - ev_exact):.4f} from the exact {ev_exact:.4f}.\")\n",
  expectedOutput:
    "THE CASINO AUDIT - Lucky Six, the rigged-die game\n                      theory   simulated\nwin rate              0.2000      0.2000\nEV per play          -0.6400     -0.6386\n\nnet per play   expected   simulated\n      -2       64000       63875\n      -1       16000       16122\n       4       20000       20003\n\nVERDICT: house edge = 0.64 currency units per play (32% of the stake).\nThe simulated book agrees: -0.6386 lands 0.0014 from the exact -0.6400.",
  concepts: [
    "expected value from a distribution",
    "seeded simulation",
    "empirical vs exact probabilities",
    "the law of large numbers",
    "the house edge",
  ],
};
