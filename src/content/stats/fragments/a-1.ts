/**
 * PART A — FRAGMENT 1 (lessons sa-01, sa-02, sa-03), to be assembled into part-a.ts.
 *
 * The course's opening trio, written for absolute beginners: what a dataset
 * is, the three averages built by hand, and choosing the honest one when
 * data is skewed. Zero assumed jargon; every symbol introduced in plain
 * words first.
 */
import type { StatLesson } from "@/lib/statscourse/types";
import { barModel, flowDiagram, numberline } from "@/lib/mathcourse/svgfig";

export const fragA1: StatLesson[] = [
  // =========================================================================
  // sa-01 — ROWS, COLUMNS, AND CASES
  // =========================================================================
  {
    slug: "sa-01",
    title: "Rows, Columns, and Cases",
    minutes: 30,
    summary:
      "What a dataset actually is: rows are cases, columns are questions — and the first honest act in data work is telling identifiers, labels, and amounts apart before any arithmetic, plus the sample-versus-population vocabulary every later lesson leans on.",
    objectives: [
      "Look at any table and say what a row is (a case) and what a column is (a variable asking one question per case)",
      "Classify columns as identifier, categorical label, or numeric amount (count or measurement) — and refuse to average names and dates",
      "Explain tidy data: one row per case, one column per question, and why the design must be chosen before collection",
      "Separate sample from population, statistic from parameter: the rows you hold (n) versus everyone the question is about (N)",
    ],
    prerequisites: [],

    analogy: {
      scene:
        "At the front desk of a walk-in clinic, the charge nurse runs the whole day off one whiteboard. Every patient who signs in gets a line of their own: arrival time, what hurts, insurance yes or no, who saw them, time discharged. Every line answers the same five questions — that is what makes it a board and not a pile of sticky notes. At six in the evening the nurse photographs the board, erases it, and starts tomorrow fresh. The photograph is precise about today's walk-ins, and the nurse knows exactly that: it says nothing about the neighbourhood's health, and nothing about the people who never walked in at all.",
      bridge:
        "A dataset is that whiteboard made permanent: one line per case, the same questions asked of every case, and — crucially — a boundary around who made it onto the board. This first lesson of the course is about reading any table the way the nurse runs that board: what each row is, what each column is really asking, and who the board can honestly speak for.",
    },

    intuition: [
      "Start with what you are actually looking at. Every dataset, no matter how enormous, is a list of things plus a fixed set of questions asked about each thing. The nurse's board: the things are patients; the questions are arrival time, what hurts, insurance, discharge time. A delivery log: the things are orders; the questions are which restaurant, how many items, how many minutes door to door. Rows are things, columns are questions — and if you can say out loud 'one row equals one order', the table has told you its most important secret. Most confusion in data work is, at the bottom, two people disagreeing about what a row is.",
      "The next skill is reading a column's answers honestly, because three very different kinds of answer hide in grids that all look the same on screen. Some answers are names — an order number, a patient code: they pick out one thing and measure nothing about it. Some are labels — ios or android, basic or premium: they sort things into piles, and you can count the piles, but adding them is gibberish. Some are amounts — three items, twenty-eight minutes, forty-two dollars: genuine quantities you can total, compare, and split fairly. And one impostor deserves special suspicion: the date, which wears a number costume but is really a position on a calendar. The gap between two dates is a perfectly good amount (three days apart); the stamps themselves are not amounts, and you cannot add or average them without first converting them onto a real time scale.",
      "Then there is the design question that decides whether any of this is usable. A table is tidy when every row is exactly one thing and every column asks exactly one question. That sounds fussy until you meet the alternative: a cell holding 'amir | jo | sara' has quietly packed three workers into one box, and no amount of later cleverness can tell you how many tickets Amir handled on Tuesday. The same goes for a column that mixes two questions in one cell, or a file whose layout changes every month. Tidiness is not decoration; it is the difference between a table that answers questions and a table that merely occupies a file. And the uncomfortable part: tidiness is decided while the data is being collected — exactly when nobody feels like thinking about it.",
      "Finally, the boundary. The nurse's photograph describes today's walk-ins — not the whole neighbourhood, not next Tuesday, not the people who stayed home because the clinic sits on the wrong bus line. Every dataset has a boundary like that: the people and events that made it in, and the vastly larger world that did not. Honest data work keeps the boundary inside the sentence: 'the patients who walked in', 'the orders placed through the app', 'the customers still opening our emails'. The rows you hold can be counted and described with total precision; what they represent — everyone your question is really about — is a bigger and quieter claim, and the entire second half of this course exists to make that claim carefully.",
    ],

    terminology: [
      {
        term: "Case (observation)",
        plain: "One line on the nurse's board — one person, order, or event the data describes.",
        formal: "A single unit of observation: the row of a dataset, representing one entity or event about which variables are recorded.",
      },
      {
        term: "Variable",
        plain: "One question asked about every case — one column of the board.",
        formal: "A characteristic recorded for each case; the column of a dataset, holding one answer per case.",
      },
      {
        term: "Categorical variable",
        plain: "A question whose answers are labels, not amounts — 'which platform?', 'insurance: yes or no'. Labels with a built-in order (small / medium / large, basic / premium) are called ordinal.",
        formal: "A variable taking one of a fixed set of categories; nominal categories have no order, ordinal categories have a meaningful order but no measurable distance between levels.",
      },
      {
        term: "Numeric variable",
        plain: "A question whose answers are amounts you can add up — counts (whole numbers, like items per order) or measurements (any value in between, like minutes).",
        formal: "A variable measured on a numeric scale; discrete variables take countable values, continuous variables take any value in an interval.",
      },
      {
        term: "Identifier",
        plain: "A name wearing a number costume. Order #A-1031 picks out one order and measures nothing — and a date is the same trap: a position on a calendar, not an amount.",
        formal: "A variable whose only job is to uniquely identify each case; it carries no magnitude information and must be excluded from arithmetic summaries. Date stamps behave as identifiers until converted to a time scale.",
      },
      {
        term: "Sample and population",
        symbol: "n vs N",
        plain: "The rows you actually hold (the sample, counted by n) versus every case the question is really about (the population, counted by N).",
        formal: "The sample is the set of cases observed; the population is the full set about which conclusions are sought. A statistic (e.g. the mean x̄, pronounced 'x-bar') is computed from the sample; a parameter (e.g. μ, pronounced 'mu') describes the population.",
      },
    ],

    visuals: [
      {
        kind: "lab",
        lab: "histogram",
        title: "First look at a shape: 40 delivery times, piled into bins",
      },
      {
        kind: "figure",
        spec: {
          svg: flowDiagram([
            "Ask the question (which rows? which columns?)",
            "Collect rows — one row per case",
            "Classify every column: name, label, or amount",
            "Summarize into numbers you can defend",
            "Decide — and say what the data never covered",
          ]),
          caption:
            "The question → rows → readout cycle this course repeats in every lesson. Note where the traps enter: 'which rows?' decides who is even in the story, and 'classify every column' decides what arithmetic is legal — both before a single summary number exists.",
          alt: "A vertical flow diagram of five stages: ask the question, collect one row per case, classify each column as name, label, or amount, summarize into defensible numbers, and decide while stating what the data never covered.",
        },
      },
    ],

    derivation: {
      title: "From a spreadsheet of customers to the vocabulary of honesty",
      intro:
        "Take the most ordinary object in data work — an export of customer rows — and install the course's most important distinction: the rows you hold versus everyone the question is about. Six small moves, no formulas beyond counting and dividing.",
      steps: [
        {
          do: "Open the export and count the rows actually in the file: 500 customers. That count gets the symbol n — it is nothing more than the number of lines you are holding.",
          math: "n = 500 rows in hand",
          why: "Symbols in this course are introduced one at a time; n is the first, and it only ever means 'how many rows do I have?'.",
        },
        {
          do: "Ask who the question is really about: all 42,000 customers the company has ever served. The full count is written N.",
          math: "N = 42,000 (every case the question is about)",
        },
        {
          do: "Compute an average from the rows you hold — say, average monthly spend over the 500. A number calculated from the sample is called a statistic; when it is an average, its symbol is x̄ ('x-bar').",
          math: "x̄ = (total spend of the 500 rows) ÷ 500",
        },
        {
          do: "Name the number you actually want: the average spend of all 42,000 customers. A number that describes the whole population is called a parameter, written μ ('mu') — and you almost never get to see it, because computing it means asking all 42,000.",
          math: "μ = (total spend of all N customers) ÷ N — unknown",
        },
        {
          do: "State the honest gap: x̄ is known but describes a sample; μ is wanted but unknown. The discipline of statistics is the bridge between them, and the bridge is priced in Part C.",
          math: "x̄ (known, from the sample) → μ (wanted, about the population)",
        },
        {
          do: "Add the fine print the nurse knows: the bridge only reaches as far as the sample's boundary. If the 500 rows are 'customers who logged in this month', every claim stops at logged-in customers — no matter how large N looks.",
          math: "claims reach exactly as far as the rows do, never further",
        },
      ],
      result:
        "A statistic (x̄, computed from n rows in hand) estimates a parameter (μ, about all N cases) — and every claim in this course will keep those two letters apart and keep the sample's boundary inside the sentence.",
    },

    examples: [
      {
        title: "Example 1 — Read the export like a schema",
        problem:
          "A food-delivery company exports one row per order, with columns: order_id, platform (ios / android / web), items (how many products in the order), minutes (delivery time), placed_on (the date). For each column: is it an identifier, a label, or an amount — and which columns could honestly be added up?",
        steps: [
          { do: "order_id names the order — a fingerprint per row, nothing more.", math: "order_id → identifier (never summed, never averaged)" },
          { do: "platform is a label with no order — categories you can count but not add.", math: "platform → categorical ('how many ios orders?' is fine; ios + android is not)" },
          { do: "items is a count — whole numbers whose total means something ('3,012 items delivered today').", math: "items → numeric, discrete" },
          { do: "minutes is a measurement — any value in a range, and totals are meaningful ('total rider minutes this week').", math: "minutes → numeric, continuous" },
          { do: "placed_on looks numeric but stamps a position on a calendar; spans between dates are amounts, the stamps themselves are not.", math: "placed_on → date label (differences yes, sums no)" },
        ],
        answer:
          "Identifiers: order_id — and placed_on behaves like one, a label rather than an amount. Labels: platform. Amounts: items (a count) and minutes (a measurement) — the only two columns that may be summed or averaged, which is exactly why the histograms in this course will plot them and not the others.",
      },
      {
        title: "Example 2 — The dashboard sentence",
        problem:
          "A churn dashboard's headline reads: 'Average customer spend this month: $61.' Behind it sit 900 rows — the customers who logged in during the month. The company has 12,000 customers. Identify n, N, x̄ and μ, then rewrite the headline honestly.",
        steps: [
          { do: "Rows actually held: 900 logged-in customers. That is the sample.", math: "n = 900" },
          { do: "Cases the sentence quietly claims: all 12,000 customers. That is the population.", math: "N = 12,000" },
          { do: "$61 is computed from the 900 rows in hand, so it is a statistic — the sample mean x̄.", math: "x̄ = $61 (known, from the sample)" },
          { do: "The number the company wishes it had — the mean spend of all 12,000 — is the parameter μ, and it stays unknown.", math: "μ = ? (would require all 12,000 rows)" },
        ],
        answer:
          "n = 900, N = 12,000, x̄ = $61, μ unknown. The honest headline: 'Customers who logged in this month averaged $61 in spend (900 of 12,000 customers — the other 11,100 are outside this number entirely).' The gap between 900 and 12,000 is the story the original sentence buried.",
        check: {
          code: "n_rows = 900          # rows the dashboard actually holds\nclaimed = 12_000      # customers the headline implies\ncovered = n_rows / claimed\nprint(f'rows in hand:       {n_rows:6,}  (the sample, n)')\nprint(f'claimed population: {claimed:6,}  (what the sentence implies, N)')\nprint(f'share covered:      {covered:6.1%}')\nprint(f'never in the data:  {claimed - n_rows:6,}  ({1 - covered:.1%})')",
          output: "rows in hand:          900  (the sample, n)\nclaimed population: 12,000  (what the sentence implies, N)\nshare covered:        7.5%\nnever in the data:  11,100  (92.5%)",
          note: "7.5% coverage is not a rounding problem — it is the boundary. The dashboard's $61 is a precise statistic about a small, self-selected slice of the claimed population.",
        },
      },
    ],

    programming: {
      intro:
        "Meet the first program of the course: a column doctor. It walks the five columns of a tiny delivery export, reports what each column holds and how many distinct answers it contains, and computes a mean only where a mean is legal. Run it, then imagine the same loop pointed at a warehouse of ten thousand columns.",
      code: "from statistics import mean\n\nCOLUMNS = {\n    'order_id':  (['A-1031', 'A-1032', 'A-1033', 'A-1034', 'A-1035'], 'identifier'),\n    'platform':  (['ios', 'web', 'ios', 'android', 'web'], 'categorical'),\n    'items':     ([3, 1, 2, 3, 2], 'numeric count'),\n    'minutes':   ([28, 41, 19, 33, 24], 'numeric measure'),\n    'placed_on': (['06-03', '06-04', '06-04', '06-05', '06-05'], 'date label'),\n}\nfor name, (values, kind) in COLUMNS.items():\n    distinct = len(set(values))\n    if isinstance(values[0], int):\n        extra = f'mean = {mean(values)}'\n    elif kind in ('identifier', 'date label'):\n        extra = 'a name, not an amount - never averaged'\n    else:\n        extra = 'labels only - count them, never add them'\n    print(f'{name:10s} {kind:16s} distinct={distinct}  {extra}')",
      output: "order_id   identifier       distinct=5  a name, not an amount - never averaged\nplatform   categorical      distinct=3  labels only - count them, never add them\nitems      numeric count    distinct=3  mean = 2.2\nminutes    numeric measure  distinct=5  mean = 29\nplaced_on  date label       distinct=3  a name, not an amount - never averaged",
      explanation: [
        "distinct counts how many different answers a column holds: an identifier lights up with distinct = n (every row unique — a fingerprint), while a label like platform repeats freely.",
        "items and minutes are the only columns that pass the arithmetic test, so their means are real summaries; the other three get the same one-line diagnosis every column deserves before anyone averages anything.",
        "The date column fails for a reason worth repeating: '06-04' sorts and counts, but it names a position on a calendar, not an amount of anything.",
        "This loop is the seed of every schema check in industry pipelines — the automated tests that fire when a column that used to be numeric arrives full of text, or when order ids stop being unique.",
      ],
    },

    practiceConnection: {
      title: "Where data work lives and dies by rows and columns",
      body: [
        "Modern analytics runs on this lesson's vocabulary more than on any formula. Every event warehouse — the clickstreams, order logs, and pageviews behind a product's dashboards — is built on an explicit decision about what one row means; data engineers call that decision the table's grain, and teams write design documents arguing about it. When two teams report different 'active users' numbers, the argument is almost never the arithmetic — it is that their tables mean different things by a row. The first question a senior analyst asks about any unfamiliar metric is the tidy one: what is a row here, and what does each column actually hold?",
        "The identifier and date traps are daily incidents, not classroom curiosities. A junior dashboard that averages customer ids, or sums postal codes, produces a confident number that means nothing; pipelines break in quieter ways when a date arrives as text from one source and as a timestamp from another. Data-quality checks — the automated tests that run whenever new data lands — exist mostly to enforce this lesson: is the row count sane, are ids unique where they should be, do the columns hold what their names claim? Schema validation is rows-and-columns thinking, industrialised.",
      ],
      usedBy: ["analytics event warehouses (one row per event)", "A/B test assignment logs", "dashboard metric definitions", "data-quality and schema checks"],
    },

    exercises: [
      {
        id: "sa-01-e1",
        tier: "beginner",
        title: "Name the columns",
        prompt:
          "A streaming service exports one row per subscriber with these five columns: subscriber_id, plan ('basic' / 'standard' / 'premium'), signup_date, monthly_price_dollars, minutes_watched. For each column, say whether it is an identifier, a categorical label, or a numeric amount (count or measurement), and then state which columns could honestly be added up for a finance report. Answer as five short lines plus one closing sentence.",
        hint: "Ask of each column: does it name the case, label the case, or measure an amount of the case?",
        solution: {
          approach: "Run every column through the three-way test — name, label, or amount — and remember that only amounts may pass through addition.",
          steps: [
            { do: "subscriber_id names one subscriber per row: an identifier.", math: "subscriber_id → identifier" },
            { do: "plan sorts subscribers into three ordered tiers — a label with an order, but still not an amount.", math: "plan → categorical (ordinal)" },
            { do: "signup_date stamps a calendar position; time since signup would be an amount, the stamp itself is not.", math: "signup_date → date label" },
            { do: "monthly_price_dollars measures money per subscriber.", math: "monthly_price_dollars → numeric" },
            { do: "minutes_watched measures time per subscriber.", math: "minutes_watched → numeric" },
          ],
          answer:
            "Identifiers and labels: subscriber_id, plan, signup_date. Amounts: monthly_price_dollars and minutes_watched — the only two columns a finance report may sum (total subscription revenue is the whole monthly_price column added up; 'average plan level' and 'average subscriber id' are noise).",
        },
      },
      {
        id: "sa-01-e2",
        tier: "intermediate",
        title: "The untidy export",
        prompt:
          "A support team's weekly export has one row per day, with a column holding every agent who worked that day in one cell ('amir | jo | sara') and a column for the day's ticket total (Tuesday: agents 'amir | jo | sara', tickets 42). The team lead now wants per-agent workloads. Explain the two tidy-data rules this export breaks, show exactly what Tuesday's row should look like instead, and name the information the current export has already lost forever.",
        hint: "Decide what one row should be — an agent-day — and then check whether the export can deliver that.",
        solution: {
          approach: "Tidy data means one row per case and one column per question. First pin down what a 'case' is here, then test the export's structure against it.",
          steps: [
            { do: "The natural case is an agent-day: one row per agent per day.", math: "case = (agent, day)" },
            { do: "Rule broken, first: one row per case — Tuesday's single row packs three agents into one cell.", math: "'amir | jo | sara' = 3 cases inside 1 cell" },
            { do: "Rule broken, second: one column per question — the tickets column answers a question about the day, not about an agent.", math: "tickets 42 is a day-level answer living on a day-level row" },
            { do: "The tidy rewrite needs three Tuesday rows — (2024-06-03, amir), (2024-06-03, jo), (2024-06-03, sara) — but the 42 is a day total, so the per-agent ticket counts cannot be recovered from this export.", math: "42 ÷ 3 = 14 each would be a guess, not data" },
          ],
          answer:
            "Tidy form: one row per agent-day (date, agent, tickets_that_agent_closed, hours_worked, ...). The export breaks both rules — three cases packed into one cell, and a day-level answer occupying the ticket column — and the 42-ticket total cannot be split back into per-agent counts. The tidy design had to be chosen before Tuesday happened; no later cleverness unpacks a cell that packed three people into one box.",
        },
      },
      {
        id: "sa-01-e3",
        tier: "advanced",
        title: "The average of a code",
        prompt:
          "A product manager exports 4,000 of last week's orders (52,000 orders in total) and tells the room: 'We ship to 40 countries — the average country_id is 36.2 and the average customer_id is 88,389.8, so international demand is strong and our customers are engaged.' The export uses country codes from a lookup table (3 = Brazil, 27 = France, 91 = Vietnam, ...) and customer_id serial numbers. (a) What can the two averages honestly support? (b) Name n and N for her export. (c) Write the one-sentence correction you owe the room.",
        hint: "Before believing any average, ask what the column holds — a code that names a thing carries no amount.",
        starter: "country_ids = [27, 3, 91, 27, 44, 3, 27, 91, 5, 44]      # lookup codes\ncustomer_ids = [88211, 88207, 88213, 90001, 88212, 88213, 88210, 88209, 88208, 88214]\n# TODO: compute and print both averages\n# TODO: state in a comment what each average can honestly support\n",
        solution: {
          approach: "Averages are only meaningful for amounts. Country and customer codes are identifiers — names in number costume — so their means describe no country and no customer, and can be made to jump by renumbering the lookup table without any change in behaviour.",
          steps: [
            { do: "Classify the columns: country_id and customer_id are identifiers; they name a country and a customer.", math: "codes name cases; they measure nothing" },
            { do: "Show the arbitrariness: renumber France from 27 to 103 in the lookup and the 'average country' leaps — while demand did not move.", math: "renumbering changes the mean; nothing real changed" },
            { do: "Say what would have been honest: counts of rows per country, and counts or rates per anything real.", math: "honest version: count rows per country" },
            { do: "Fix the vocabulary: n = 4,000 rows held; N = 52,000 orders that week — the export is a sample of the week, and the averages of its code columns are neither.", math: "n = 4,000; N = 52,000" },
          ],
          answer:
            "(a) Neither average supports anything: both columns are identifiers, so 36.2 describes no country and 88,389.8 describes no customer. (b) n = 4,000 orders in the export; N = 52,000 orders that week. (c) The correction: 'Last week we shipped 4,000 of 52,000 orders to 40 countries — here are the order counts per country; the averages of the code columns were a formatting accident, not a finding.'",
          check: {
            code: "country_ids = [27, 3, 91, 27, 44, 3, 27, 91, 5, 44]      # lookup codes\ncustomer_ids = [88211, 88207, 88213, 90001, 88212, 88213, 88210, 88209, 88208, 88214]\nprint(f'average country_id:  {sum(country_ids) / len(country_ids)}')\nprint(f'average customer_id: {sum(customer_ids) / len(customer_ids):,.1f}')\nprint('both columns are names in number costume - neither average describes anyone')",
            output: "average country_id:  36.2\naverage customer_id: 88,389.8\nboth columns are names in number costume - neither average describes anyone",
          },
        },
      },
    ],

    quiz: [
      {
        id: "sa-01-q1",
        prompt:
          "A delivery dataset has one row per order, with columns order_id, restaurant, total_dollars and minutes. In this table, 'restaurant' is:",
        options: [
          "A case — one of the things the data is about",
          "A variable — the column that answers 'which restaurant?' once per order",
          "The population — every restaurant in the city",
          "A sample — the restaurants that happened to receive orders",
        ],
        correctIndex: 1,
        explanation:
          "A case is one row (one order); a variable is one column — a single question asked of every row. 'restaurant' answers 'which restaurant filled this order?' once per order, which makes it a variable, not a case.",
      },
      {
        id: "sa-01-q2",
        prompt:
          "An analyst announces: 'Our average customer_id is 88,389.8 — engagement must be rising.' The deepest problem is:",
        options: [
          "customer_id is an identifier: a name in number costume, so its average carries no information about any customer",
          "The average should have been rounded to a whole number before publishing",
          "The median customer_id would have been the honest choice here",
          "Nothing — customer ids are numbers, so averaging them is standard practice",
        ],
        correctIndex: 0,
        explanation:
          "Identifiers name cases and measure nothing, so their mean describes no one — renumber the lookup table and the 'average customer' jumps with zero change in behaviour. The median of an identifier is exactly as meaningless as the mean.",
      },
      {
        id: "sa-01-q3",
        prompt:
          "A dashboard's '$61 average spend' is computed from the 900 customers who logged in this month; the company has 12,000 customers. In this course's vocabulary, $61 is:",
        options: [
          "μ — the parameter, because it describes spend",
          "N — the size of the population being described",
          "x̄ — a statistic: the mean of the 900 rows actually held, estimating an unknown μ",
          "A census — every customer was included in the number",
        ],
        correctIndex: 2,
        explanation:
          "$61 is computed from the sample of 900 rows (n), so it is a statistic — the sample mean x̄. The parameter μ (mean spend of all 12,000) stays unknown, and the honest sentence keeps that gap visible.",
      },
    ],

    misconceptions: [
      {
        myth: "A dataset is basically a grid of numbers.",
        why: "Spreadsheets look numeric, and every example from school was numbers.",
        reality:
          "Real tables are full of names, labels, dates and codes. The first job on any new dataset is asking what each column actually holds, because the arithmetic you are allowed to do depends entirely on the answer.",
      },
      {
        myth: "The rows in the file are everyone the question is about.",
        why: "The export is all you can see, so it quietly feels like the whole world.",
        reality:
          "The rows are the sample (n); the question is almost always about a population (N) the file only touches part of. The honest sentence names both — as the clinic's photograph describes today's walk-ins, not the neighbourhood.",
      },
      {
        myth: "IDs and dates are stored as numbers, so they can be averaged like any other column.",
        why: "The software happily computes a mean of anything numeric-looking.",
        reality:
          "An ID names a case and a date stamps a position on a calendar; neither measures an amount, so their 'averages' describe nothing. Gaps between dates are amounts; the stamps themselves are not.",
      },
      {
        myth: "One big shared spreadsheet can serve every question, if it is big enough.",
        why: "More columns feels like more power.",
        reality:
          "Tidy design — one row per case, one column per question — is what makes a table answerable. A mega-sheet that packs several cases or several questions into one cell answers none of them cleanly, and no later step can unpack it.",
      },
    ],

    takeaways: [
      "A dataset is rows and columns: one row per case, one column per question — and the first act of honesty is saying what a row is.",
      "Name, label, or amount: identifiers name cases, categorical variables label them, numeric variables measure them — and only amounts may be summed and averaged.",
      "IDs and dates wear number costumes: never average them; gaps between dates are amounts, the stamps themselves are not.",
      "The rows you hold are the sample (n); everyone the question is about is the population (N); a statistic describes the sample, a parameter the population.",
      "Tidy data — one row per case, one column per question — is decided before collection; no amount of later cleverness unpacks a cell that packed three cases.",
    ],
  },

  // =========================================================================
  // sa-02 — THE MEDIAN AND THE MEAN
  // =========================================================================
  {
    slug: "sa-02",
    title: "The Median and the Mean",
    minutes: 30,
    summary:
      "Three ways to say 'the middle': the mean (the fair share — total ÷ count), the median (the middle of the sorted line), and the mode (the most common answer). One extreme value drags the mean hard and barely budges the median — and that asymmetry organises everything that follows.",
    objectives: [
      "Compute the mean, median, and mode by hand on small datasets and say in one line what question each answers",
      "Show the mean's balance property — signed distances from it cancel to zero — and explain why extreme values get leverage",
      "Predict which average an extreme value will drag and which it will leave almost alone",
      "Choose the average that matches the question: fair share and totals (mean), typical case (median), most common (mode)",
    ],
    prerequisites: ["sa-01"],

    analogy: {
      scene:
        "The seven members of a walking club end every Saturday hike at the same small pub, and there is a ritual. Each person drops into the bowl whatever they can spare for the group's shared taxi fund — this week the notes are 5, 10, 10, 10, 15, 20 and 30 pounds. First part of the ritual: the pot is poured out and split seven ways, so everyone walks home with the same fair share. Second part: the chairperson lays the notes out on the bench from smallest to largest and points at the middle note — 'that is what a typical member chipped in.' Then the club's hedge-fund member arrives late, misses the taxi entirely, and drops five hundred pounds into the bowl on his way to his car.",
      bridge:
        "The pour-and-split ritual is the mean: pool everything, divide by the count. The middle-note ritual is the median: line the values up, take the one in the middle. And the five-hundred-pound note is this lesson's whole plot — watch which ritual it wrecks and which one it merely amuses.",
    },

    intuition: [
      "Two different questions get answered by two different rituals at that pub. 'If we pooled everything and split it fairly, what would each person get?' — pour the bowl out, divide by seven. That ritual is about the total: it makes everyone equal and tells you what equality would look like. 'What did the typical member actually chip in?' — lay the notes on the bench from smallest to largest and point at the middle one. That ritual is about the crowd: it ignores how big the biggest note is and reports what the person in the middle of the line is holding. Both rituals get called 'the average' in everyday speech, and they are not the same number.",
      "Run both rituals on the actual notes — 5, 10, 10, 10, 15, 20, 30. Pour and split: the total is 100, so the fair share is 100 ÷ 7, about 14.29 pounds. Line them up and the middle note (fourth of seven) is 10. They differ, and nothing exotic happened — the notes are just unevenly spread. Now the third ritual: ask around the table. Three members chipped in 10 pounds, more than any other amount, so 10 is the most common answer. Three 'averages', one small pile of notes, and already three different readings of what the club is like.",
      "Then the hedge-fund member drops his 500, making the pile 5, 10, 10, 10, 15, 20, 30, 500. Pour and split: 600 ÷ 8 = 75 pounds each — the fair share just jumped past every note in the bowl except one. Line them up: the middle of eight sits between the 10 and the 15, so about 12.50 — the middle of the line barely noticed the newcomer. That asymmetry is the most useful thing in this lesson. The pour-and-split number is moved by a value's size (a 500 pulls like a 500); the middle-of-the-line number is moved only by a value's position (a 500 takes one seat in line, same as a 15 would). One extreme value can drag the first kind of average wherever it likes; the second kind shrugs.",
      "So why does software keep showing you the pour-and-split number everywhere? Because it is one line of code — add the column, divide by the count — and because it has a superpower the others lack: it can rebuild the total. Multiply the fair share by the headcount and you recover exactly what was in the bowl; no other average can do that. That makes it the number for budgets, capacity, and anything shaped like 'how much in total'. The middle-of-the-line number rebuilds nothing, but it describes the crowd as it actually is. Neither one is 'the correct' average — they answer two different questions, and becoming fluent means refusing to let a dashboard choose the question for you.",
    ],

    terminology: [
      {
        term: "Mean",
        symbol: "x̄ (sample), μ (population)",
        plain: "The fair share: pour every value into one pot and split it equally. The symbol x̄ is pronounced 'x-bar'.",
        formal: "The sum of all values divided by their count: x̄ = Σx ÷ n, where Σ ('sigma') means 'add everything up'. The population mean is written μ ('mu') and is a parameter in the sa-01 sense.",
      },
      {
        term: "Median",
        plain: "The middle person: line every value up from smallest to largest and take the one in the middle. With an even count, take the midpoint of the two middle values.",
        formal: "The central value of the sorted data, such that at least half the observations lie at or below it and at least half at or above it; for an even count, the mean of the two central observations.",
      },
      {
        term: "Mode",
        plain: "The most common answer — the busiest platform, the best-selling size. The only 'average' that works for labels at all.",
        formal: "The most frequently occurring value in the data; a dataset can have several modes or none, and the mode is defined for categorical as well as numeric variables.",
      },
      {
        term: "Average",
        plain: "The everyday umbrella word for any single-number summary of 'the middle'. When someone says 'the average', the honest reflex is to ask which one they mean.",
        formal: "A colloquial term for a measure of center; in technical use it usually means the mean unless another measure is specified.",
      },
      {
        term: "Extreme value",
        plain: "One case sitting far from the pack — the 500-pound note, the 62-minute delivery. It pulls the mean hard and the median hardly at all.",
        formal: "An observation unusually far from the bulk of the data. This course treats extremes as stories to investigate, not noise to hide; the formal fence test for flagging them arrives in sa-06.",
      },
    ],

    visuals: [
      {
        kind: "lab",
        lab: "histogram",
        title: "Mean and median markers: drag the values and watch the two markers split apart",
      },
      {
        kind: "figure",
        spec: {
          svg: numberline({
            min: 0,
            max: 25,
            ticks: [0, 5, 10, 15, 20, 25],
            marks: [
              { at: 7, label: "median 7" },
              { at: 10, label: "mean 10", color: "#dc2626" },
            ],
            shade: { from: 4, to: 9 },
          }),
          caption:
            "Five days of support tickets (4, 7, 7, 9, 23) on one line. The shaded band is the pack of ordinary days; the one 23-ticket day drags the mean (red) past every ordinary day, while the median stays inside the pack with the crowd.",
          alt: "A number line from 0 to 25 with a shaded band from 4 to 9, the median marked at 7, and the mean marked in red at 10.",
        },
      },
    ],

    derivation: {
      title: "Why the mean is the balance point: the least-wobble argument",
      intro:
        "Pick any candidate center for five contributions, score it by the total squared distance to all five values, and hunt for the best score. The winner turns out to be exactly the pour-and-split number — and the hunt explains both why coders reach for the mean and why one extreme value gets so much leverage.",
      steps: [
        {
          do: "Take a quiet week at the pub: contributions of 2, 4, 6, 8 and 10 pounds. The total is 30, so the fair share — the mean — is 30 ÷ 5 = 6.",
          math: "x̄ = (2 + 4 + 6 + 8 + 10) ÷ 5 = 30 ÷ 5 = 6",
        },
        {
          do: "Score any candidate center c by the total squared distance from c to every value. Squaring is the point: it stops distances below and above from cancelling each other out.",
          math: "D(c) = (2−c)² + (4−c)² + (6−c)² + (8−c)² + (10−c)²",
          why: "Raw distances would sum to zero at many points; squared distances are all positive, so the score has a single winner.",
        },
        {
          do: "Try two rivals by hand: c = 4 scores 4 + 0 + 4 + 16 + 36 = 60; c = 7 scores 25 + 9 + 1 + 1 + 9 = 45. The mean's own score, c = 6, is 16 + 4 + 0 + 4 + 16 = 40 — the best so far.",
          math: "D(4) = 60,   D(7) = 45,   D(6) = 40",
        },
        {
          do: "Expand the score as a parabola in c. The constant term is the sum of squares of the values, 4 + 16 + 36 + 64 + 100 = 220; the middle term carries the total, 30.",
          math: "D(c) = 5c² − 60c + 220",
          why: "Each (x−c)² expands to x² − 2xc + c²; adding five of them collects 5c², minus 2c times the total 30, plus 220.",
        },
        {
          do: "A parabola bottoms out at its vertex, c = 60 ÷ (2 × 5) = 6 — exactly the fair share. And that was no accident of these numbers: the vertex is always (2 × total) ÷ (2 × count) = total ÷ count.",
          math: "c* = 60 ÷ 10 = 6 = 30 ÷ 5 = x̄",
        },
        {
          do: "Read the winner as a seesaw. At c = x̄ the signed distances are −4, −2, 0, +2, +4, and they cancel to exactly zero: the board balances on the mean.",
          math: "(2−6) + (4−6) + (6−6) + (8−6) + (10−6) = 0",
        },
      ],
      result:
        "The mean is the unique point where total squared distance is smallest and signed distances cancel to zero — the balance point of the data. That is why it is the number a one-line program computes, and also why one extreme value, sitting far out on the seesaw with a long lever arm, has so much pull.",
    },

    examples: [
      {
        title: "Example 1 — Three averages, one small week",
        problem:
          "A support engineer resolves this many tickets per day over five days: 4, 7, 7, 9, 23. Build the mean, the median and the mode by hand, then say which day-count a manager should quote as 'a typical day'.",
        steps: [
          { do: "Total the week and split it five ways — the mean.", math: "x̄ = (4 + 7 + 7 + 9 + 23) ÷ 5 = 50 ÷ 5 = 10" },
          { do: "Sort the days and take the middle one — the median.", math: "sorted: 4, 7, 7, 9, 23 → median = 7 (3rd of 5)" },
          { do: "The most frequent value — the mode.", math: "mode = 7 (the only repeat)" },
          { do: "Notice where the mean lives: four of the five days sit below it, because the 23-ticket day dragged it upward.", math: "days below x̄: 4, 7, 7, 9 — the mean describes nobody" },
        ],
        answer:
          "Mean 10, median 7, mode 7. A typical day is 7 tickets (median or mode); the mean says 10 because one 23-ticket day — probably a release day — pulled it across the pack. Both numbers are true; only one answers the question that was actually asked.",
      },
      {
        title: "Example 2 — The founder's salary",
        problem:
          "A nine-person startup reports 'average salary $80k'. The eight staff earn 42, 45, 48, 51, 54, 57, 60 and 63 thousand; the founder takes 300 thousand. Compute the mean and median with and without the founder's row, and write the honest sentence about what staff earn.",
        steps: [
          { do: "With the founder: total 720 across 9 people.", math: "x̄ = 720 ÷ 9 = 80; median = 54 (5th of 9)" },
          { do: "Without the founder's row: total 420 across 8 people.", math: "x̄ = 420 ÷ 8 = 52.5; median = (51 + 54) ÷ 2 = 52.5" },
          { do: "Measure the leverage: one row of 300 lifted the mean by 27.5 thousand and the median by 1.5.", math: "Δmean = 80 − 52.5 = 27.5; Δmedian = 54 − 52.5 = 1.5" },
          { do: "Count who the mean describes: eight of nine people earn below $80k.", math: "8 of 9 salaries sit below x̄" },
        ],
        answer:
          "With the founder: mean $80k, median $54k. Without: mean $52.5k, median $52.5k — on staff salaries alone the two averages agree, because the pay structure is roughly balanced. The honest sentence: 'Staff earn $42k–$63k, about $52.5k in the middle; the $80k company average is the founder's row doing the pulling.'",
        check: {
          code: "salaries = [42, 45, 48, 51, 54, 57, 60, 63, 300]  # thousands, founder last\nstaff = [s for s in salaries if s != 300]\nfor name, rows in [('all 9 people', salaries), ('8 staff only', staff)]:\n    srt = sorted(rows)\n    n = len(srt)\n    mid = srt[n // 2] if n % 2 else (srt[n // 2 - 1] + srt[n // 2]) / 2\n    print(f'{name:13s} n={n}  total={sum(rows)}  mean={sum(rows) / n}  median={mid}')",
          output: "all 9 people  n=9  total=720  mean=80.0  median=54\n8 staff only  n=8  total=420  mean=52.5  median=52.5",
          note: "One row out of nine moved the mean by $27.5k and the median by $1.5k — size versus position, in one table.",
        },
      },
    ],

    programming: {
      intro:
        "Build all three averages from scratch on ten real delivery times — total-and-divide for the mean, sort-and-pick for the median, count-for-the-most for the mode — and then let the statistics module confirm every number. The dataset hides one slow 62-minute run; watch what it does to each average.",
      code: "from collections import Counter\nfrom statistics import mean, median, mode\n\nminutes = [12, 15, 11, 14, 62, 13, 15, 12, 14, 12]\nn = len(minutes)\ntotal = sum(minutes)\nmean_hand = total / n\nsrt = sorted(minutes)\nmiddle = n // 2\nmedian_hand = srt[middle] if n % 2 == 1 else (srt[middle - 1] + srt[middle]) / 2\nmode_hand, mode_count = Counter(minutes).most_common(1)[0]\nprint(f'n = {n} deliveries, total = {total} minutes')\nprint(f'mean   by hand: {total}/{n} = {mean_hand}')\nprint(f'median by hand: middle of {srt} -> {median_hand}')\nprint(f'mode   by hand: {mode_hand} (appeared {mode_count} times)')\nprint('module check:', mean(minutes), median(minutes), mode(minutes))",
      output: "n = 10 deliveries, total = 180 minutes\nmean   by hand: 180/10 = 18.0\nmedian by hand: middle of [11, 12, 12, 12, 13, 14, 14, 15, 15, 62] -> 13.5\nmode   by hand: 12 (appeared 3 times)\nmodule check: 18 13.5 12",
      explanation: [
        "The mean is one line of arithmetic — total ÷ n — which is exactly why it is the average that shows up everywhere code is written.",
        "The median needs the sort first: with ten values (an even count) it is the midpoint of the 5th and 6th sorted values, (13 + 14) ÷ 2 = 13.5.",
        "The one 62-minute run dragged the mean from 13.1 (the other nine days) to 18.0, while the median barely moved and the mode never noticed — three averages, three opinions about the same slow Tuesday.",
        "The statistics module's mean, median and mode reproduce every hand result — build each by hand once in your life, then trust the library.",
      ],
    },

    practiceConnection: {
      title: "Which average a dashboard should show",
      body: [
        "Ops teams make this choice every day. Response-time and page-load monitors headline the median (often labelled p50) precisely because one stalled request would drag the mean far above what routine traffic experiences; the mean still earns its place in capacity planning, where mean latency × request count estimates total machine-time. The two numbers answer two different questions — 'what does a normal request feel like?' versus 'how much hardware do we pay for?' — and mature teams display both rather than blur them into one headline.",
        "Official statistics lean the same way. National statistics offices report median household income rather than the mean, because a handful of very large incomes would otherwise describe 'the typical household' with a number almost nobody earns; real-estate reports quote median sale prices for the same reason. A/B testing platforms, meanwhile, report means almost exclusively — average conversion rate is the mean of a per-user 0/1 column — because the business question is a total (orders, revenue) and totals are mean × n. The professional habit being built here: notice which question a dashboard is answering before trusting its headline number.",
      ],
      usedBy: ["latency monitoring (median response time, p50)", "median household income reporting", "real-estate market reports", "A/B test metric averages"],
    },

    exercises: [
      {
        id: "sa-02-e1",
        tier: "beginner",
        title: "By hand: the café queue",
        prompt:
          "A café barista times seven takeaway orders: 3, 5, 4, 5, 7, 5 and 22 minutes (the last customer changed their order twice). Compute the mean, the median, and the mode by hand — show the sorted list — and then say in one sentence which single number the manager should post at the counter as 'typical wait', and why.",
        hint: "Sort first: 3, 4, 5, 5, 5, 7, 22. The median is the 4th value; the mean needs the total ÷ 7.",
        solution: {
          approach: "Build each average with its own ritual — total-and-split for the mean, sort-and-pick for the median, count-the-repeats for the mode — then ask which number a waiting customer would recognise as their own experience.",
          steps: [
            { do: "Mean: the seven waits total 51 minutes, split seven ways.", math: "x̄ = 51 ÷ 7 ≈ 7.29 min" },
            { do: "Sorted waits: 3, 4, 5, 5, 5, 7, 22 — the middle (4th of 7) is 5.", math: "median = 5 min" },
            { do: "Mode: 5 minutes appears three times, more than any other value.", math: "mode = 5 min" },
            { do: "Sanity check on the mean: six of the seven actual waits sit below it.", math: "6 of 7 waits < x̄" },
          ],
          answer:
            "Mean ≈ 7.29 minutes, median = 5 minutes, mode = 5 minutes. Post 'about 5 minutes': the 22-minute order (the customer who changed their mind twice) drags the mean above six of the seven waits actually served. The mean remains the right number for staffing minutes — just not for the sign by the till.",
        },
      },
      {
        id: "sa-02-e2",
        tier: "intermediate",
        title: "Fix the dashboard metric",
        prompt:
          "An on-call team's dashboard shows 'mean incident response: 10.6 min', computed from nine responses: 4, 6, 5, 7, 5, 6, 9, 5, 48 minutes. The 48 was a single pager that sat unnoticed in a silenced channel for most of an afternoon. (a) Compute the mean and the median in Python. (b) Decide which number the dashboard should show for 'how fast do we usually respond?', and which number still belongs in the post-mortem. (c) Write the two-sentence dashboard footnote.",
        hint: "The mean needs sum ÷ n; the median of nine sorted values is the 5th. Then separate the two questions: routine speed versus one bad afternoon.",
        starter: "times = [4, 6, 5, 7, 5, 6, 9, 5, 48]\nn = len(times)\nsrt = sorted(times)\n# TODO: compute the mean (total / n)\n# TODO: compute the median (middle of srt; n is odd)\n# TODO: print both, plus how many responses sit above the mean\n",
        solution: {
          approach: "Compute both averages, then give each a job: the median answers 'usually how fast?' because it resists the one bad afternoon; the mean keeps the incident's full size in view because totals and averages of response minutes feed staffing and post-mortems.",
          steps: [
            { do: "Mean: total 95 minutes across 9 responses.", math: "x̄ = 95 ÷ 9 ≈ 10.56 min" },
            { do: "Median: sorted responses are 4, 5, 5, 5, 6, 6, 7, 9, 48; the 5th of 9 is 6.", math: "median = 6 min" },
            { do: "Count the leverage: only the 48-minute pager sits above the mean — every routine response is below it.", math: "1 of 9 responses > x̄" },
            { do: "Assign the jobs: median for the routine promise; mean (and the story of the 48) for the post-mortem.", math: "median = usual; mean = total-workload view" },
          ],
          answer:
            "(a) mean ≈ 10.56 min, median = 6 min. (b) The dashboard's 'usually' line should show the median, 6 minutes; the mean belongs in the post-mortem, where the silenced channel is the finding. (c) Footnote: 'Median response 6 min. The 10.6 min mean includes one 48-min pager that sat in a silenced channel — alert-routing fix shipping this week.'",
          check: {
            code: "times = [4, 6, 5, 7, 5, 6, 9, 5, 48]\nsrt = sorted(times)\nn = len(times)\nmean = sum(times) / n\nmedian = srt[n // 2]\nprint(f'n = {n} responses, total = {sum(times)} min')\nprint(f'mean   = {mean:.2f} min')\nprint(f'median = {median} min (the {n // 2 + 1}th of {srt})')\nprint(f'above the mean: {[t for t in times if t > mean]}')",
            output: "n = 9 responses, total = 95 min\nmean   = 10.56 min\nmedian = 6 min (the 5th of [4, 5, 5, 5, 6, 6, 7, 9, 48])\nabove the mean: [48]",
          },
        },
      },
      {
        id: "sa-02-e3",
        tier: "advanced",
        title: "The mean's two mechanical habits",
        prompt:
          "Prove two mechanical habits of the mean and median on the dataset 2, 4, 6, 8, 10, showing every number. (a) The signed distances from the mean sum to exactly zero (the balance property from the derivation). (b) Adding 5 to every value shifts both the mean and the median by exactly 5. (c) Multiplying every value by 3 multiplies both by exactly 3. Then explain in one sentence why habit (c) means a mean computed in euros converts to dollars by converting the mean itself, with no re-averaging.",
        hint: "Work the arithmetic explicitly: the balance check is a sum of signed gaps; the shift and scale rules are the same operations applied to every value.",
        solution: {
          approach: "Do all three parts as explicit arithmetic on the small dataset. The balance property is the seesaw from the derivation; the shift and scale habits say the mean and median commute with adding a constant and multiplying by a constant.",
          steps: [
            { do: "Balance: the mean is 30 ÷ 5 = 6, and the signed gaps are −4, −2, 0, +2, +4.", math: "(−4) + (−2) + 0 + 2 + 4 = 0" },
            { do: "Shift: the data becomes 7, 9, 11, 13, 15 — total 55, mean 55 ÷ 5 = 11, and the middle value is 11.", math: "mean: 6 → 11 (+5); median: 6 → 11 (+5)" },
            { do: "Scale: the data becomes 6, 12, 18, 24, 30 — total 90, mean 18, median 18.", math: "mean: 6 → 18 (×3); median: 6 → 18 (×3)" },
            { do: "Currency reading: converting euros to dollars multiplies every value by the exchange rate, so the dollar-mean is rate × euro-mean.", math: "x̄(rate × values) = rate × x̄(values)" },
          ],
          answer:
            "Distances from 6: −4, −2, 0, +2, +4, totalling zero — the seesaw balances. Shift by 5: mean 6 → 11, median 6 → 11. Scale by 3: mean 6 → 18, median 6 → 18. Because averaging commutes with shifting and scaling, a euro mean converts to dollars by multiplying the mean by the exchange rate — the summary carries the unit change, and re-averaging converted rows would return the same number.",
          check: {
            code: "data = [2, 4, 6, 8, 10]\nm = sum(data) / len(data)\nprint('signed distances from the mean:', [x - m for x in data])\nprint('their total:', sum(x - m for x in data))\nshifted = [x + 5 for x in data]\nscaled = [x * 3 for x in data]\nprint(f'mean: {m} -> {sum(shifted) / len(shifted)},  median: 6 -> {sorted(shifted)[2]}')\nprint(f'scaled by 3: mean {sum(scaled) / len(scaled)},  median {sorted(scaled)[2]}')",
            output: "signed distances from the mean: [-4.0, -2.0, 0.0, 2.0, 4.0]\ntheir total: 0.0\nmean: 6.0 -> 11.0,  median: 6 -> 11\nscaled by 3: mean 18.0,  median 18",
          },
        },
      },
    ],

    quiz: [
      {
        id: "sa-02-q1",
        prompt: "Five deliveries took 12, 15, 11, 14 and 62 minutes. The median delivery time is:",
        options: [
          "14 minutes — sort to 11, 12, 14, 15, 62 and take the middle value",
          "22.8 minutes — the fair share of the 114-minute total",
          "12 minutes — the first value after sorting",
          "62 minutes — the biggest value anchors the middle",
        ],
        correctIndex: 0,
        explanation:
          "The median is a position, not a calculation over sizes: sorted, the five times are 11, 12, 14, 15, 62, and the third of five is 14. The 62-minute run changes the mean (22.8) drastically but takes only one seat in line.",
      },
      {
        id: "sa-02-q2",
        prompt: "A shoe shop wants to know which size to stock deepest. The average that answers this question is:",
        options: [
          "The mean — shoe sizes are numbers, and numbers get averaged",
          "The median — the middle shopper's size is what sells",
          "The mode — the most frequently bought size is the shelf to load",
          "The largest size in the data, to be safe",
        ],
        correctIndex: 2,
        explanation:
          "'Which size wins?' is a popularity question, and popularity is the mode's whole job — the most common value. The mean of shoe sizes describes no shoe and no foot; the median describes a person who may not exist.",
      },
      {
        id: "sa-02-q3",
        prompt: "A hedge-fund founder earning $30M a year joins a 20-person firm. What happens to the salary averages?",
        options: [
          "The mean rockets toward the founder; the median moves at most one position along the sorted line",
          "Both averages rocket equally — the $30M is in the data now",
          "Neither average moves much — one salary among twenty cannot matter",
          "The median rockets while the mean stays put",
        ],
        correctIndex: 0,
        explanation:
          "The mean absorbs a value's full size (Δ = (newcomer − old mean) ÷ (n+1), which is enormous here); the median only registers that one more person joined the line, shifting the middle by at most one position. Size versus rank — the whole lesson in one arrival.",
      },
    ],

    misconceptions: [
      {
        myth: "The mean is the middle of the data.",
        why: "'Average' is the everyday word for both ideas, so they blur into one.",
        reality:
          "The mean is the fair share (total ÷ count) and the median is the middle of the sorted line; on lopsided data they live in different postal codes, as the founder's salary showed — mean $80k, median $54k.",
      },
      {
        myth: "The mean is the most common value.",
        why: "'The average person' sounds like a description of most people.",
        reality:
          "The most common value is the mode. The mean can be a value that belongs to nobody — 10 tickets on a week when every single day was below 10.",
      },
      {
        myth: "A high average proves most cases are high.",
        why: "'The average salary is $80k' reads like a statement about most salaries.",
        reality:
          "One extreme value can lift the mean while almost everyone sits below it — eight of the nine startup people earned less than the company average. Ask for the median, and for the range, before believing 'most'.",
      },
      {
        myth: "The mean is the only serious average; the median is a dumbed-down version.",
        why: "The mean uses every value and appears in every formula, so it feels mathematically superior.",
        reality:
          "Each average answers a different question: the mean rebuilds totals, the median names the typical case, the mode handles labels. Serious practice is choosing deliberately, not defaulting to the number that is one line of code.",
      },
    ],

    takeaways: [
      "The mean is the fair share — pool every value, divide by the count — and the only average that multiplies back into the total.",
      "The median is the middle of the sorted line; the mode is the most common answer, and the only average that works for labels.",
      "The mean is the balance point: signed distances from it cancel to zero, and it minimizes total squared distance.",
      "One extreme value pulls the mean with its full size and moves the median by at most one position — size versus rank.",
      "When someone says 'the average', ask which one — on lopsided data they are different numbers answering different questions.",
    ],
  },

  // =========================================================================
  // sa-03 — CHOOSING THE HONEST AVERAGE
  // =========================================================================
  {
    slug: "sa-03",
    title: "Choosing the Honest Average",
    minutes: 30,
    summary:
      "Right-skewed money and time drag the mean down the street after the mansion while the median stays with the crowd. Choosing between mean, median, and mode is a question-matching exercise — totals, typical case, or popularity — and the honest report names the shape that forced the choice.",
    objectives: [
      "Recognize right-skew — crowd low, thin tail of big values — in rents, incomes, and response times",
      "Explain resistance with the billionaire arithmetic: why one arrival moves a village mean by ~$90.9M and its median by one position",
      "Choose the honest average for a given question and defend it: mean for totals, median for typical case on skewed shapes, mode for labels",
      "Write summary sentences that survive review: the number, the shape that forced the choice, and what the number does not describe",
    ],
    prerequisites: ["sa-02"],

    analogy: {
      scene:
        "Two streets in the same town, ten houses each. Oak Lane is ten near-identical brick cottages, all built the same year by the same builder; when the annual flyer lands reading 'average home value on Oak Lane: $300k', every household nods — that is roughly what every house is worth. Elm Court has nine small cottages and, at the top end, a glass-and-steel house belonging to a founder who is almost never there. The same flyer service prints 'average home value on Elm Court: $618k', and nine households laugh out loud — nobody on that street owns anything close to $618k, and the one house that owns the average does not even live there. Both numbers were computed correctly from complete, accurate data. One of them describes a street.",
      bridge:
        "When values crowd at one end and a thin tail of huge ones runs off to the other, the pour-and-split average gets dragged down the street after the mansion. This lesson is about choosing the average that answers the question actually being asked — and about naming the shapes that make the choice matter.",
    },

    intuition: [
      "Go back to the two streets. Oak Lane's ten homes cluster tightly, so the pour-and-split value lands in the middle of the cluster and describes every household at once — the flyer and the street agree. Elm Court is nine cottages and one mansion: the crowd sits low, a single enormous value sits far to the right, and the pour-and-split number gets dragged out toward the mansion until it describes the one household that needs it least. Nothing was computed wrongly on either street. The shape of the values — where the crowd sits and where the stragglers run — decides whether the fair share describes the street or betrays it.",
      "You need words for that shape difference, and the words are mercifully physical. A dataset is stretched to the right when the crowd sits low and a thin strand of values runs off toward the big numbers: incomes, house prices, delivery times, hospital stays, page-load times — almost anything with a hard floor near zero and no ceiling. It is stretched to the left when the mirror image happens: the crowd sits high and a few small values trail away downward, which shows up in things like days-to-expiry (most stock is fresh, a few items are nearly out) or easy exam scores (most students near the top, a couple of disasters). And it is balanced when the two sides roughly mirror each other — on balanced shapes the fair share and the middle of the line land together, and the whole choice stops mattering.",
      "So choosing the average becomes a question-matching exercise, and the questions come in three families. 'How much in total?' — multiply the fair share by the count and you have the budget; this is the pour-and-split number's home turf, and no other average can stand in, because no other average rebuilds the total. 'What is a typical one like?' — you want the middle of the line, especially when a mansion is doing the dragging; report what the crowd actually holds, not what the tail inflates. 'Which option won?' — the most common answer, the only one of the three that works at all when the answers are labels like sizes or platforms. A renter asking what they will pay, a baker ordering flour, and a shoe shop stocking shelves are asking three different questions and deserve three different numbers.",
      "There is a deeper property hiding under the mansion story, and it decides what survives contact with messy data. Some numbers barely move when one wild value lands: shuffle the middle of the line and it shifts by at most one seat, whether the newcomer brought a 500 or five million. Other numbers move with the full size of whatever landed: one value can carry the fair share past every other value in the pile. Reports about money and time lean on the first kind — not because it is friendlier, but because one bad record, one data-entry slip, one oligarch moving to town cannot rewrite the story on its own. The honest summary says which kind of number it is quoting, and shows the shape that forced the choice.",
    ],

    terminology: [
      {
        term: "Right-skewed",
        plain: "The crowd sits low and a long tail of big values runs off to the right: incomes, house prices, response times. The mean chases the tail; the median stays with the crowd.",
        formal: "A data shape whose values pile at the low end with a thin tail of large values; for right-skewed data the mean typically exceeds the median.",
      },
      {
        term: "Left-skewed",
        plain: "The mirror image: the crowd sits high and a thin tail of small values drags left — think days-to-expiry or easy exam scores.",
        formal: "A data shape with a thin tail of small values; the mean typically falls below the median.",
      },
      {
        term: "Tail",
        plain: "The thin strand of cases stretching away from the crowd. Tail to the right means a few very big values; tail to the left means a few very small ones.",
        formal: "The elongated, sparsely populated end of the data's shape, extending away from the central mass of values.",
      },
      {
        term: "Resistant statistic",
        plain: "A number that barely twitches when one extreme value lands. The median is resistant; the mean and the total are not.",
        formal: "A statistic whose value changes little when a small fraction of the observations are changed arbitrarily; the median is the classic resistant measure of center.",
      },
      {
        term: "Symmetric",
        plain: "Roughly mirror-shaped: fold it around the middle and the two halves match. When data is symmetric, mean and median agree and the choice between them stops mattering.",
        formal: "A data shape whose values spread evenly around the center, so mean and median nearly coincide; for perfectly symmetric data they are exactly equal.",
      },
    ],

    visuals: [
      {
        kind: "lab",
        lab: "histogram",
        title: "Skew it yourself: build a tail and watch the mean chase it while the median stays put",
      },
      {
        kind: "figure",
        spec: {
          svg: barModel([
            { value: 300, label: "Oak Lane — mean", caption: "$300k" },
            { value: 300, label: "Oak Lane — median", caption: "$300k" },
            { value: 618, label: "Elm Court — mean", caption: "$618k", color: "#dc2626" },
            { value: 220, label: "Elm Court — median", caption: "$220k" },
          ]),
          caption:
            "Two ten-house streets. Oak Lane's homes cluster at $300k, so mean and median agree. Elm Court is nine $220k cottages plus one $4.2M mansion: the mean chases the mansion to $618k (red) while the median stays with the cottages at $220k — two correct answers to two different questions.",
          alt: "A bar chart comparing two streets: Oak Lane's mean and median both at 300 thousand dollars; Elm Court's mean at 618 thousand dollars in red, far above its median at 220 thousand dollars.",
        },
      },
    ],

    derivation: {
      title: "One billionaire moves two averages very differently",
      intro:
        "A village of ten households with tidy, balanced incomes adopts an eleventh resident with an enormous one. Track the mean and the median through the arrival — exactly, by hand — and the difference between the two averages stops being opinion and becomes arithmetic.",
      steps: [
        {
          do: "The village before: incomes of 30, 34, 38, 42, 46, 50, 54, 58, 62, 66 (thousands). Total 480, so the fair share is 48; lined up, the middle two are 46 and 50, so the median is also 48. The two averages agree — the shape is balanced.",
          math: "x̄ = 480 ÷ 10 = 48;   median = (46 + 50) ÷ 2 = 48",
        },
        {
          do: "The newcomer's income: 1,000,000 thousand — one billion dollars. Add the row and update the count.",
          math: "total = 480 + 1,000,000 = 1,000,480;   n = 11",
        },
        {
          do: "New mean, one division: 1,000,480 ÷ 11 ≈ 90,952.7 thousand — about $90.95 million per household.",
          math: "x̄ = 1,000,480 ÷ 11 ≈ 90,952.7 thousand ≈ $90.95 million",
        },
        {
          do: "Measure the mean's journey: it moved by (newcomer − old mean) ÷ 11 = 999,952 ÷ 11 ≈ 90,904.7 thousand. The newcomer's distance from the old center, shared out over everyone, is the entire move.",
          math: "Δx̄ = (1,000,000 − 48) ÷ 11 ≈ 90,904.7 thousand",
          why: "Every value enters the mean with its full size, so a billion pulls like a billion.",
        },
        {
          do: "New median: the newcomer sorts to the end of the line, which now holds 11 values, and the middle is the 6th — income 50. The median moved from 48 to 50: one position along the line, and the size of the newcomer never entered the calculation.",
          math: "median = 50 (6th of 11);   Δmedian = +2 thousand",
          why: "Every value enters the median with only its position, so a billion takes one seat, same as a 50.",
        },
        {
          do: "State the asymmetry as a rule worth memorising: the mean feels size, the median feels rank.",
          math: "mean feels size; median feels rank",
        },
      ],
      result:
        "One new row moved the mean by about $90.9 million and the median by $2 thousand. That asymmetry — size versus rank — is why right-skewed money is reported with medians, and it is the arithmetic behind the phrase 'a resistant statistic'.",
    },

    examples: [
      {
        title: "Example 1 — 'Average rent' versus what renters pay",
        problem:
          "A listing site samples 12 rentals in one city: $1,250, $1,300, $1,320, $1,350, $1,380, $1,400, $1,420, $1,450, $1,500, $1,550, $3,800, $4,200. The site's banner reads 'Average rent: $1,827'. What do renters actually pay, and what should the banner say?",
        steps: [
          { do: "Compute the mean: total $21,920 across 12 listings.", math: "x̄ = 21,920 ÷ 12 = $1,826.67" },
          { do: "Line the rents up and take the middle pair (12 values → 6th and 7th): $1,400 and $1,420.", math: "median = (1,400 + 1,420) ÷ 2 = $1,410" },
          { do: "Count who the banner describes: only the two luxury listings sit above $1,826.67 — ten of twelve rentals cost less than the 'average rent'.", math: "above x̄: $3,800 and $4,200 only" },
          { do: "Diagnose the shape: a crowd at $1,250–$1,550 and a thin tail of two huge listings — stretched right, so the mean chases the tail.", math: "crowd low, tail right → x̄ ($1,826.67) > median ($1,410)" },
        ],
        answer:
          "Renters typically pay about $1,410 (the median). The $1,827 banner is arithmetically correct and describes almost nobody — it is the two luxury listings doing the dragging. The honest banner: 'Half of rentals cost $1,410 or less; a handful of luxury units run to $4,200.'",
        check: {
          code: "rents = [1250, 1300, 1320, 1350, 1380, 1400, 1420, 1450, 1500, 1550, 3800, 4200]\nn = len(rents)\nsrt = sorted(rents)\nmean = sum(rents) / n\nmedian = (srt[n // 2 - 1] + srt[n // 2]) / 2\nprint(f'n = {n} listings, total = ${sum(rents):,}')\nprint(f'mean   = ${mean:,.2f}')\nprint(f'median = ${median:,.2f}')\nprint(f'listings above the mean: {[r for r in rents if r > mean]}')\nprint(f'share of listings above the mean: {sum(r > mean for r in rents) / n:.0%}')",
          output: "n = 12 listings, total = $21,920\nmean   = $1,826.67\nmedian = $1,410.00\nlistings above the mean: [3800, 4200]\nshare of listings above the mean: 17%",
          note: "17% of listings sit above the 'average rent' — on right-skewed data the mean lives in the tail's neighbourhood, not the crowd's.",
        },
      },
      {
        title: "Example 2 — When the mean is exactly the right average",
        problem:
          "A supermarket times one checkout lane serving 10 customers: 38, 42, 45, 47, 48, 49, 51, 52, 55, 58 seconds. The lane manager needs (a) a 'typical service time' to promise customers, and (b) a workload prediction for the 240 customers expected today. Which average serves each need?",
        steps: [
          { do: "Compute both averages.", math: "x̄ = 485 ÷ 10 = 48.5 s;   median = (48 + 49) ÷ 2 = 48.5 s" },
          { do: "They agree because the shape is balanced — no tail is dragging either number, so 'typical' is 48.5 seconds from either average.", math: "x̄ = median → symmetric shape, either number quotes 'typical'" },
          { do: "For the workload, only the mean rebuilds totals: predicted total = mean × count.", math: "predicted total = 48.5 × 240 = 11,640 s = 194 min ≈ 3 h 14 min" },
          { do: "See why the median cannot stand in: median × count equals the total only when the two averages happen to agree; on skewed data it answers no real question.", math: "median × n ≠ total whenever the data is skewed" },
        ],
        answer:
          "(a) Typical service: 48.5 seconds — either average, since the shape is balanced. (b) Workload: 48.5 × 240 = 11,640 seconds ≈ 3 h 14 min, and it is the mean that earns its keep here, because it is the only average that multiplies back into the total. Choosing the honest average means asking whether the question is 'typical' or 'total'.",
      },
    ],

    programming: {
      intro:
        "The billionaire lever, as a program: start from the derivation's village of ten balanced incomes, then move one new resident in four times — a well-paid engineer, a founder, a pop star, a billionaire — and print what each arrival does to the mean and to the median. Same village, same seat in line, wildly different headlines.",
      code: "from statistics import mean, median\n\nvillage = [30, 34, 38, 42, 46, 50, 54, 58, 62, 66]  # incomes in $1000s\nprint(f'village of {len(village)}: mean {mean(village)}, median {median(village)}')\nfor newcomer in [100, 1_000, 100_000, 1_000_000]:\n    bigger = village + [newcomer]\n    print(f'+ one resident at {newcomer:>9,}k: '\n          f'mean {mean(bigger):>11,.1f}k  median {median(bigger):.1f}k')",
      output: "village of 10: mean 48, median 48.0\n+ one resident at       100k: mean        52.7k  median 50.0k\n+ one resident at     1,000k: mean       134.5k  median 50.0k\n+ one resident at   100,000k: mean     9,134.5k  median 50.0k\n+ one resident at 1,000,000k: mean    90,952.7k  median 50.0k",
      explanation: [
        "The starting village is balanced, so its mean (48) and median (48.0) agree — the clean baseline that makes the lever visible.",
        "Each newcomer takes the same seat in line (11th of 11), so the median moves once, from 48.0 to 50.0, and then never moves again no matter how rich the arrivals get.",
        "The mean absorbs each arrival's full size: 52.7k → 134.5k → 9,134.5k → 90,952.7k — the shape of the village has not changed, only one row has.",
        "This is the whole case for medians in income reporting: a village where 'average income' is $91 million is a village where the mean has left the crowd behind.",
      ],
    },

    practiceConnection: {
      title: "Skew in the wild: money, time, and attention",
      body: [
        "Money and time data are right-skewed so reliably that whole industries have standardised on the median. Zillow-style market pages and national statistics offices publish median home prices and median rents because a few trophy sales would drag the mean past the lived reality of nearly every buyer and renter — and 'average rent' headlines routinely go viral precisely for describing nobody. The honest listing page says 'median $1,410 — half of rentals cost less', which survives scrutiny because the crowd, not the tail, does the talking.",
        "Where totals are the business question, the mean returns with justification. Revenue per user, average basket size, and cost per request feed forecasts and budgets because mean × n rebuilds the total — and on balanced metrics the choice costs nothing anyway. Site-reliability dashboards pair the two deliberately: median latency for the everyday promise, mean (and the far-tail readouts) for capacity planning and the worst stories. Saying it out loud — 'this metric is skewed, so we lead with the median' — is a small sentence that marks a trustworthy readout.",
      ],
      usedBy: ["median list-price and rent pages", "median household income (national statistics)", "site-reliability dashboards (median latency)", "revenue-per-user and basket-size forecasting"],
    },

    exercises: [
      {
        id: "sa-03-e1",
        tier: "beginner",
        title: "Pick the average",
        prompt:
          "Choose mean, median, or mode for each of these three scenarios and defend each choice in one sentence: (1) a shoe shop deciding which size to stock deepest this season; (2) a city report answering 'what does a typical renter pay?'; (3) a bakery predicting total flour needs for next week from this week's 14 daily usage records. In each case, name what the question is really asking — most common, middle of a crowd with a long tail, or a total to rebuild.",
        hint: "Ask of each question: does it want popularity, a typical case, or a total? Only one average can rebuild a total.",
        solution: {
          approach: "Match each average to its question family: the mode answers popularity, the median answers 'typical case' when a tail might drag, and the mean answers anything about totals because mean × n rebuilds the sum.",
          steps: [
            { do: "Shoe sizes: the question is popularity — which size sells most.", math: "mode = the shelf to load deepest" },
            { do: "Typical rent: rents are stretched right (a few luxury units), so the middle of the line is the honest 'typical'.", math: "median = what the crowd of renters pays" },
            { do: "Flour: the baker needs a total, and only the mean multiplies back into one.", math: "order estimate = x̄ × 14 days" },
          ],
          answer:
            "(1) Mode — the most-bought size is the shelf to load. (2) Median — right-skewed rents would drag the mean past what almost any renter pays. (3) Mean — total usage = mean × 14, and a median-based order would misstate the flour whenever usage is skewed (one wedding-cake day, say).",
        },
      },
      {
        id: "sa-03-e2",
        tier: "intermediate",
        title: "The newsletter number",
        prompt:
          "A hospital ward newsletter states 'average stay: 5.3 nights', computed as the mean of nine discharge records: 2, 3, 3, 4, 3, 5, 4, 3, 21 nights. The 21 turns out to be two patients' records merged by a data-entry slip and is corrected to 6 nights. (a) Compute the mean and median before and after the correction. (b) Which number should the newsletter print for 'a typical stay', and why? (c) How many nights did the correction move each average?",
        hint: "Most patients leave in 2–5 nights; a few long stays stretch the data to the right. Which average notices the size of the 21?",
        solution: {
          approach: "Compute both averages on each version of the data, then match numbers to questions: the median for 'typical stay' (resistant to the long tail), the mean for bed-capacity arithmetic (it rebuilds total bed-nights).",
          steps: [
            { do: "As recorded: total 48 across 9 stays; sorted, the middle (5th) is 3.", math: "mean = 48 ÷ 9 ≈ 5.33; median = 3" },
            { do: "After the correction (21 → 6): total 33 across 9 stays; the middle is still 3.", math: "mean = 33 ÷ 9 ≈ 3.67; median = 3" },
            { do: "Measure the moves: the mean fell 1.67 nights; the median did not move at all.", math: "Δmean = 1.67; Δmedian = 0" },
            { do: "Choose by question: 'typical stay' wants the number the crowd of patients actually experiences; bed-capacity planning still wants the mean.", math: "newsletter → median; capacity → mean" },
          ],
          answer:
            "(a) Before: mean ≈ 5.33, median = 3. After: mean ≈ 3.67, median = 3. (b) Print the median — 3 nights — because stays are right-skewed (most patients leave in 2–5 nights, a few stay weeks) and the mean chases the long stays. (c) The correction moved the mean 1.67 nights and the median 0 — one more demonstration that the median feels rank, not size.",
          check: {
            code: "stays = [2, 3, 3, 4, 3, 5, 4, 3, 21]\nmean = sum(stays) / len(stays)\nmedian = sorted(stays)[4]\nfixed = [2, 3, 3, 4, 3, 5, 4, 3, 6]  # 21 was two merged records, corrected to 6\nmean2 = sum(fixed) / len(fixed)\nmedian2 = sorted(fixed)[4]\nprint(f'as recorded: mean = {mean:.2f} nights, median = {median}')\nprint(f'corrected  : mean = {mean2:.2f} nights, median = {median2}')\nprint(f'one corrected value moved the mean {mean - mean2:.2f} nights, the median {median - median2} nights')",
            output: "as recorded: mean = 5.33 nights, median = 3\ncorrected  : mean = 3.67 nights, median = 3\none corrected value moved the mean 1.67 nights, the median 0 nights",
          },
        },
      },
      {
        id: "sa-03-e3",
        tier: "advanced",
        title: "Two datasets, one median, no total",
        prompt:
          "A ward manager proposes: 'We can delete the raw records and keep just the median and the patient count — the mean is redundant anyway.' Disprove the second half constructively. (a) Exhibit two different five-patient datasets, each with median 40 hours in the ward, but with different totals. (b) Show that each dataset's mean multiplies back to its total exactly. (c) State in one sentence what information a median-plus-count record genuinely loses, and when that loss is acceptable.",
        hint: "The median reports position, not size — many different totals share one median. Build two same-median datasets with deliberately different spreads.",
        starter: "A = [10, 20, 40, 50, 60]\nB = [1, 2, 40, 90, 92]\n# TODO: for each dataset, print its median, its total, and mean * n\n# TODO: show the totals differ even though the medians match\n",
        solution: {
          approach: "The median is a rank-based summary: it records a position in the sorted line, so many datasets with wildly different sizes share it. Construct two of them, then show that only the mean rebuilds the total.",
          steps: [
            { do: "Both datasets have median 40 — the third of five sorted values in each.", math: "median(A) = median(B) = 40" },
            { do: "Their totals differ: A totals 180, B totals 225.", math: "180 ≠ 225" },
            { do: "Their means differ accordingly (36 and 45), and each mean × 5 returns its total exactly.", math: "36 × 5 = 180;  45 × 5 = 225" },
            { do: "Name the loss: a median-plus-count record cannot answer any size question — staffing hours, budget, bed-nights — whenever values differ around the middle.", math: "median + n → no total" },
          ],
          answer:
            "(a) A = [10, 20, 40, 50, 60] and B = [1, 2, 40, 90, 92] share median 40, but total 180 versus 225. (b) Their means, 36 and 45, multiply back to exactly 180.0 and 225.0 — the total-rebuilding property the median lacks. (c) The median-plus-count record loses every question about size; that is acceptable when only 'typical stay' will ever be asked, and fatal for capacity and budget — keep the mean, or the raw rows, whenever totals matter.",
          check: {
            code: "A = [10, 20, 40, 50, 60]\nB = [1, 2, 40, 90, 92]\nfor name, data in [('A', A), ('B', B)]:\n    srt = sorted(data)\n    mean = sum(data) / len(data)\n    print(f'{name}: median = {srt[2]}, total = {sum(data)}, mean = {mean}, mean x n = {mean * len(data)}')\nprint('same median, different totals - median + n alone cannot rebuild the sum')",
            output: "A: median = 40, total = 180, mean = 36.0, mean x n = 180.0\nB: median = 40, total = 225, mean = 45.0, mean x n = 225.0\nsame median, different totals - median + n alone cannot rebuild the sum",
          },
        },
      },
    ],

    quiz: [
      {
        id: "sa-03-q1",
        prompt:
          "City rents mostly cluster at $1,300–$1,600, with a handful of $4,000+ luxury units. For the question 'what does a typical renter pay?', the honest number to quote is:",
        options: [
          "The mean — it uses every value, so it is the most complete summary",
          "The median — the luxury tail drags the mean above what almost anyone actually pays",
          "The mode of the street names",
          "The larger of the two averages, to be safe",
        ],
        correctIndex: 1,
        explanation:
          "Rents are right-skewed: the crowd sits low and a thin tail of luxury units runs right. The mean lives in the tail's neighbourhood ($1,827 in the worked example, above 10 of 12 listings); the median stays with the crowd at $1,410.",
      },
      {
        id: "sa-03-q2",
        prompt:
          "A village of 10 households (mean = median = 48k) adopts a billionaire. Which line is exactly true?",
        options: [
          "The mean rises by about (1,000,000 − 48) ÷ 11 ≈ 90,905 thousand; the median shifts to the new middle position, the 6th of 11",
          "The mean and the median both stay near 48 — one household among eleven cannot move an average",
          "The median rises by roughly the same amount as the mean",
          "The mean is unchanged because the billionaire is only one row of eleven",
        ],
        correctIndex: 0,
        explanation:
          "The mean absorbs the newcomer's full size: it rises by (new value − old mean) ÷ (n + 1) ≈ 90,904.7 thousand. The median only learns that one more value joined the line — it shifts to the 6th of 11, no matter whether the newcomer earns a million or a billion.",
      },
      {
        id: "sa-03-q3",
        prompt: "In statistics, a measure is called 'resistant' when:",
        options: [
          "It resists being computed on small samples",
          "It barely moves when a small fraction of the values are changed — the median is the classic case",
          "It works on categorical labels as well as on numbers",
          "It always equals the parameter it is estimating",
        ],
        correctIndex: 1,
        explanation:
          "Resistance means insensitivity to a few wild values: the median moves at most one position when one extreme lands, while the mean and the total move with the extreme's full size. It has nothing to do with sample size, labels, or correctness.",
      },
    ],

    misconceptions: [
      {
        myth: "Skewed data has no honest average — you just pick whichever number looks better.",
        why: "Two averages that disagree can feel like a licence to choose.",
        reality:
          "The choice is principled: totals and balanced shapes justify the mean, typical-case questions on skewed shapes justify the median, popularity questions want the mode — and the honest report names the shape that forced the choice.",
      },
      {
        myth: "Right-skewed means most values are large.",
        why: "The word 'right' sounds like it names where the crowd lives.",
        reality:
          "Right-skew means the crowd sits LOW and a thin tail runs toward high values. Most cases are small; the tail is exactly what the median ignores and the mean chases.",
      },
      {
        myth: "One billionaire cannot move a village average much — it is a single row among thousands.",
        why: "One row feels negligible when n is large.",
        reality:
          "The mean moves by (new value − old mean) ÷ (n + 1), and a big enough new value moves it arbitrarily far. The median — which feels only rank, not size — is the one average that shrugs.",
      },
      {
        myth: "The median is a patch for messy data; clean data deserves the mean.",
        why: "The median gets introduced alongside damaged datasets, as a workaround.",
        reality:
          "The median is the default honest 'typical' for money and time data — clean or messy — because those shapes are usually right-skewed. The mean returns the moment the question is about totals.",
      },
    ],

    takeaways: [
      "Right-skew — crowd low, long tail right — is the default shape of money and time data.",
      "On skewed shapes the mean chases the tail while the median stays with the crowd; on symmetric shapes they agree and the choice is free.",
      "The mean feels size, the median feels rank: one billionaire moved the village mean by ≈ $90.9M and its median by one position.",
      "Totals justify the mean (mean × n rebuilds the sum); typical-case questions on skewed data justify the median; popularity questions want the mode.",
      "The honest average names its shape: 'median rent $1,410 — half pay less; a few luxury units run much higher.'",
    ],
  },
];
