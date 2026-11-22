/**
 * PART A — QUESTIONS BEFORE DATA: Analytical Thinking
 *
 * Six lessons: the question comes first; the four kinds of analysis;
 * from question to data (the mock answer); making vague words measurable;
 * the analyst's four moves; hypotheses, hunches and the kitchen sink.
 *
 * School D's opening part bridges two registry subjects — analytical-thinking
 * (D8) and data-analytics-fundamentals (D1) — teaching the craft's front half:
 * everything an analyst owes BEFORE a single row is collected.
 *
 * Authoring law (agent-ctx/DATA-AUTHORING-MASTER.md): every python block's
 * output is the real stdout of scripts/tmp/dataa-checks.py; nothing is
 * invented, no placeholder ships.
 */
import type { Part } from "@/lib/datacourse/types";

export const PART_A: Part = {
  letter: "A",
  title: "Questions Before Data: Analytical Thinking",
  tagline: "The craft's front half — everything you owe before touching a dataset",
  description:
    "Most bad analyses were doomed before the data arrived: the question was vague, the metric undefined, the " +
    "answer's shape never imagined. This part teaches the discipline that prevents that — sharpening a stakeholder's " +
    "ask into an answerable question, knowing which of the four kinds of analysis you are being asked for, " +
    "reverse-engineering the data you need from the answer you owe, defining slippery words into numbers that do not " +
    "move under you, and writing the plan that keeps honest work honest. One small fruit stand carries every lesson.",
  lessons: [
    // ------------------------------------------------------------------ da-01
    {
      slug: "da-01",
      title: "The Question Comes First",
      minutes: 30,
      summary:
        "Analysis does not start with data; it starts with a decision someone owes. The difference between a business question and a data question, the question ladder that sharpens one into the other — and the proof, in one seven-row table, that 'most popular' is two questions wearing one coat.",
      kind: "concept",
      objectives: [
        "Explain why every real analysis begins with a decision, not a dataset",
        "Tell a business question from a data question, and turn the first into the second",
        "Climb the question ladder — broad ask, decision link, measurable form, answerable form — on a real stakeholder request",
        "Show, with code, how two sharpened questions on the same table produce two different 'winners'",
      ],
      why: "Beginners believe analysis is what happens after the data arrives — running counts, drawing charts. Professionals know the opposite: by the time you touch a dataset, most of the analysis is already decided. A vague question ('is our product doing well?') quietly becomes whatever your first chart happens to show, and the meeting walks away believing a number that answered nothing. The rarest and most valuable analyst skill is not querying — it is turning a fuzzy stakeholder sentence into a question precise enough to be wrong. This lesson is that skill, practiced on requests you will hear in your first week.",
      blocks: [
        {
          kind: "heading",
          text: "A doctor who prescribes before examining",
        },
        {
          kind: "text",
          text: "A patient walks in and says **\"make me healthy.\"** A bad doctor prescribes immediately — vitamins, say — because *something* must be done. A good doctor asks: healthy **how**, by **when**, compared with **what**? Is the goal lower blood pressure, better sleep, or finishing a marathon? Each answer sends the examination somewhere different. The prescription is the last step, not the first — and it is decided mostly by how the question got sharpened.\n\nAnalysis works identically. The stakeholder's opening sentence — *\"are people happy with the new delivery schedule?\"* — is a symptom, not a question. Your first job is not to query a database; it is to conduct the examination that turns the symptom into something answerable.",
        },
        {
          kind: "callout",
          tone: "analogy",
          title: "The one-sentence law",
          text: "**Data answers questions; it never chooses them.** If you let a chart choose the question, you are reading tea leaves with extra steps.",
        },
        { kind: "heading", text: "Business questions and data questions" },
        {
          kind: "text",
          text: "A **business question** lives in the world of decisions: *should we keep the weekend stall?* It names no table, no metric, no time window — and it shouldn't: that is not its job. Its job is to expose the decision that needs an answer by a date.\n\nA **data question** lives in the world of measurements: *how does weekend revenue per open day compare with weekday revenue per open day, over the last four weeks?* It names the metric, the comparison, and the window — precise enough to be **wrong**, which is the standard. A data question that cannot be wrong cannot be answered either.\n\nThe analyst's daily work is the translation between the two, and the translation has a tool: the question ladder.",
        },
        {
          kind: "steps",
          title: "The question ladder (four rungs)",
          items: [
            "**Broad ask** — the stakeholder's own words, captured verbatim: \"Are people happy with the new delivery schedule?\"",
            "**Decision link** — what changes depending on the answer, and by when: \"We keep, tweak, or revert the schedule on Nov 30.\"",
            "**Measurable form** — the happiness idea becomes something countable: \"Did on-time deliveries rise after the Oct 6 change?\"",
            "**Answerable form** — metric, comparison, window, population: \"On-time rate (on-time ÷ delivered orders) for the 4 weeks before vs after Oct 6, all zones.\"",
          ],
        },
        {
          kind: "text",
          text: "Each rung eliminates a family of later disasters. The **decision link** stops you answering a question nobody needed answered (beautiful analysis of the wrong thing). The **measurable form** forces vague nouns out — *happiness* becomes an event you can count. The **answerable form** pins the four things that make a number reproducible: metric, comparison, window, population. Change any one and you have a different question — as the next block demonstrates with data so small you can hold it all in view.",
        },
        {
          kind: "code",
          title: "Two questions, one table",
          code: `# one week of fruit-stand orders: (product, units per order)
orders = [("durian", 2), ("mangosteen", 1), ("durian", 3), ("banana", 12),
          ("durian", 2), ("mangosteen", 2), ("banana", 6)]
unique = sorted(set(p for p, _ in orders))
print("order counts:", {p: sum(1 for q, _ in orders if q == p) for p in unique})
print("units totals: ", {p: sum(u for q, u in orders if q == p) for p in unique})`,
          output: `order counts: {'banana': 2, 'durian': 3, 'mangosteen': 2}
units totals:  {'banana': 18, 'durian': 7, 'mangosteen': 3}`,
          explain: [
            "The stakeholder asked \"what's our most popular product?\" — one vague question, hiding two precise ones.",
            "Counting **orders**, durian wins (3 of 7). Summing **units**, banana wins (18 of 28) on just two big orders.",
            "Same table, same week, same word 'popular' — and two different winners. The question chose the answer before the data said anything.",
          ],
        },
        {
          kind: "text",
          text: "Notice what just happened: **neither answer is wrong.** *Most orders* and *most units* are both perfectly good data questions — they are just different questions, with different decisions attached. If the stand's problem is *which supplier contract to renegotiate* (order volume), durian is the answer. If it is *which crate sizes to order* (unit volume), banana is. The table cannot tell you which question you owe — only the decision can, and the decision lives with the stakeholder. That is why the ladder starts there.",
        },
        {
          kind: "table",
          title: "The ladder on three first-week requests",
          headers: ["Broad ask", "Decision link", "Measurable form"],
          rows: [
            ["\"Is the app getting faster?\"", "Ship or hold the v2.1 release note", "Did median screen-load time fall release-over-release?"],
            ["\"Why did sales drop?\"", "Where the recovery budget goes", "Which regions and product lines fell vs the same weeks last year?"],
            ["\"Should we stock durian?\"", "The stand's Tuesday order", "Which fruits' sell-out time beats their delivery cost?"],
          ],
          caption: "Reading practice: each row's third column could still be wrong — that is what makes it a real question.",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "The cost of skipping the ladder",
          text: "An analyst who skips straight to data still answers *a* question — just an accidentally chosen one, picked by whichever query they thought of first. Meetings then spend an hour on a number nobody needed. Vague questions are not answered; they are **replaced**, silently, by convenient ones.",
        },
        { kind: "heading", text: "Practice the rungs yourself" },
        {
          kind: "tryIt",
          title: "Sharpen the stakeholder's ask",
          task: "The owner of the stand texts: \"durian selling ok?\" Run it up the ladder in the comments — write out the decision link, then a measurable form. Then make the answerable form concrete by filling in metric, comparison and window. There is no single right answer; there is a right *structure*.",
          code: `# Broad ask (verbatim): "durian selling ok?"
#
# Rung 2 - decision link: what changes depending on the answer, by when?
#   (your words here)
#
# Rung 3 - measurable form: what can be counted that the ask is really about?
#   (your words here)
#
# Rung 4 - answerable form: metric / comparison / window / population
#   metric     : ...
#   comparison : ...
#   window     : ...
#   population : ...
print("draft your rungs, then compare with the lesson's take:")\nprint("decision: reorder quantity for next week's delivery, due Sunday")\nprint("measurable: are this week's durian units at or above the 4-week per-day average?")\nprint("answerable: durian units sold per day, this week vs mean of the prior 4, riverside stand only")`,
          hint: "If your measurable form contains a word like 'ok', 'good', or 'engaged' — it isn't measurable yet. Name the event you would count.",
        },
      ],
      terms: [
        { term: "business question", definition: "A question in decision-language — what should we do? It names no metric or table, and its job is to expose the decision and its deadline." },
        { term: "data question", definition: "A question in measurement-language — metric, comparison, window, population — precise enough to be wrong, and therefore answerable." },
        { term: "question ladder", definition: "The four-rung sharpening tool: broad ask → decision link → measurable form → answerable form. Each rung eliminates a family of later failures." },
        { term: "decision link", definition: "The action that changes depending on the answer, plus its deadline. The ladder's most-skipped and most-valuable rung." },
      ],
      mistakes: [
        {
          mistake: "Accepting the first phrasing as the question.",
          why: "Stakeholders speak in symptoms; the first sentence is where the fog is thickest.",
          fix: "Always ask (or infer and confirm) the decision link before any data work: \"what changes depending on this answer?\"",
        },
        {
          mistake: "Making the question so precise it no longer serves the decision.",
          why: "Precision is seductive — a perfectly countable but decision-irrelevant metric feels like progress.",
          fix: "Read the ladder bottom-up as a check: does the answerable form, answered, actually move the decision on rung 2? If not, climb again.",
        },
        {
          mistake: "Believing the data will reveal the question.",
          why: "Charts are irresistible, and any interesting-looking number feels like an answer to something.",
          fix: "Write the question down before opening the data. If you cannot, you are not ready to open the data — you are ready for another conversation.",
        },
      ],
      takeaways: [
        "Analysis starts at a decision with a deadline — the data is downstream of the question, not the other way round.",
        "The question ladder turns a symptom into a question precise enough to be wrong: broad ask → decision link → measurable form → answerable form.",
        "'Most popular' was two questions in one coat — most orders (durian, 3) and most units (banana, 18) crowned different winners from the same seven rows.",
        "A question that cannot be wrong cannot be answered; the possibility of being wrong is what makes an answer worth having.",
      ],
      quiz: [
        {
          id: "da-01-q1",
          prompt: "A stakeholder asks: \"Is our new checkout flow better?\" What is the FIRST thing a careful analyst does?",
          options: [
            { text: "Pull the checkout data and compare conversion rates before and after launch", correct: false, feedback: "Tempting — but 'better' is unmeasured, 'before and after' is unchosen, and no decision has been linked yet." },
            { text: "Ask what decision changes depending on the answer, and by when", correct: true, feedback: "The decision link (rung 2) is the ladder's anchor — it determines which measurable form is worth answering." },
            { text: "Define 'better' as conversion rate, since that is the industry standard", correct: false, feedback: "Choosing a metric before knowing the decision is precisely how analyses answer questions nobody asked." },
            { text: "List every available metric about checkout so nothing is missed", correct: false, feedback: "That is a data inventory, not a question — and it invites the chart to choose the question for you." },
          ],
          explanation: "Rung before rung: the decision link comes before the measurable form. 'Better' for a revenue decision is conversion; 'better' for a support-cost decision might be error rates — the same word, different questions, and only the stakeholder's decision tells them apart.",
        },
        {
          id: "da-01-q2",
          prompt: "On the seven-order fruit table, durian won order counts (3 of 7) while banana won unit totals (18 of 28). What does this prove?",
          options: [
            { text: "The data is inconsistent and one of the two answers must be wrong", correct: false, feedback: "Both answers are correct — they answer different questions." },
            { text: "Unit totals are the better metric because they capture volume", correct: false, feedback: "Better for the crate-size decision; wrong for the supplier-contract decision. No metric is better in the abstract." },
            { text: "'Most popular' was not one question but two, and the choice between them belongs to the decision, not the data", correct: true, feedback: "Exactly — the table cannot choose your question; the decision link can and must." },
            { text: "Popular products should be measured by revenue instead, always", correct: false, feedback: "'Always' is the giveaway — revenue is a third good question, not a replacement for the first two." },
          ],
          explanation: "Two legitimate data questions ran on one table and crowned two winners. That is not a contradiction — it is the whole lesson: the ambiguity was in the ask, and only climbing the ladder (what decision depends on this?) resolves it.",
        },
        {
          id: "da-01-q3",
          prompt: "Which of these is in ANSWERABLE form (metric / comparison / window / population all pinned)?",
          options: [
            { text: "\"Are customers satisfied with support?\"", correct: false, feedback: "'Satisfied' is unmeasured and nothing is pinned — this is rung 1 material." },
            { text: "\"Did support tickets resolved within 24h rise from Q1 to Q2 this year, all channels?\"", correct: true, feedback: "Metric (share resolved <24h), comparison (Q1 vs Q2), window (this year), population (all channels) — all four pinned." },
            { text: "\"Why do people abandon their carts?\"", correct: false, feedback: "A real business question, but nothing is measured yet — and 'why' questions need their evidence named too." },
            { text: "\"What does the dashboard say about churn?\"", correct: false, feedback: "This outsources the question to whatever a chart happens to show — the exact habit this lesson exists to break." },
          ],
          explanation: "The answerable form is checkable: someone else could reproduce the number from the question alone. That reproducibility — not impressiveness — is the standard each rung buys you.",
        },
      ],
    },

    // ------------------------------------------------------------------ da-02
    {
      slug: "da-02",
      title: "The Four Kinds of Analysis",
      minutes: 30,
      summary:
        "Every request you will ever receive is one of four questions wearing different clothes: what happened, why, what will, what should. Learning to name the kind on sight tells you what the work costs, what it owes, and — most importantly — when someone is asking for one kind while paying for another.",
      kind: "concept",
      objectives: [
        "Name the four kinds of analysis and the question each one answers",
        "Price each kind honestly: inputs required, output produced, typical failure mode",
        "Classify real stakeholder requests into kinds on sight",
        "Explain why the ladder of kinds is climbed in order, and what jumping rungs costs",
      ],
      why: "\"What should we do?\" is the question every business actually wants answered — and it is the most expensive kind of analysis by far. Teams burn quarters producing fluent descriptions of the past (the cheapest kind) while believing they are answering a should-question. The gap between the four kinds is the gap between a chart, an investigation, a forecast, and a decision system — different skills, different data, different promises. An analyst who cannot name the kind being asked for will accept a should-sized promise while delivering a what-happened-sized product, every time, because the requests sound identical in English. This vocabulary is cheap to learn and pays for itself weekly.",
      blocks: [
        { kind: "heading", text: "Four questions, four kinds of work" },
        {
          kind: "text",
          text: "Strip away the vocabulary and every analytical request reduces to one of four questions:\n\n**Descriptive** — *what happened?* Count, summarize, present. No explanation attempted.\n**Diagnostic** — *why did it happen?* Compare against something until the pattern has a cause attached.\n**Predictive** — *what will happen?* A model plus named assumptions, priced in uncertainty.\n**Prescriptive** — *what should we do?* Options, costs, constraints — a recommendation with an owner.\n\nThe kinds build on each other: you cannot diagnose without a description to diagnose, cannot predict honestly without understanding what drives the thing, and cannot prescribe without knowing both what will happen under each option and what each option costs. The ladder is real, and skipping it is how teams end up with a forecast that has no idea what drives the number it forecasts.",
        },
        {
          kind: "table",
          title: "The four kinds, priced honestly",
          headers: ["Kind", "Question", "Needs", "Delivers", "Classic failure"],
          rows: [
            ["Descriptive", "What happened?", "Clean data", "An honest summary", "Beautifully describing the wrong thing"],
            ["Diagnostic", "Why did it happen?", "A comparison (last period, another group, a plan)", "A cause, with evidence", "Confusing coincidence with cause"],
            ["Predictive", "What will happen?", "History + a model + named assumptions", "A forecast with uncertainty", "Precision without honesty about the assumptions"],
            ["Prescriptive", "What should we do?", "Predictions + costs + constraints", "A decision with an owner", "Recommendations nobody can act on"],
          ],
          caption: "Read the last column before the first: each failure mode is what happens when the request was one kind and the delivery was another.",
        },
        {
          kind: "code",
          title: "One number, four questions",
          code: `sales = {"Jan": 4820, "Feb": 5110, "Mar": 4640}  # dollars per month
total = sum(sales.values())
print(f"descriptive:  Q1 sales = \${total:,}")
print(f"diagnostic:   Mar fell {(sales['Feb'] - sales['Mar']) / sales['Feb']:.1%} vs Feb")
print("predictive:   needs a model and named assumptions -- not made yet")
print("prescriptive: needs a decision, a cost table and an owner -- not made yet")`,
          output: `descriptive:  Q1 sales = $14,570
diagnostic:   Mar fell 9.2% vs Feb
predictive:   needs a model and named assumptions -- not made yet
prescriptive: needs a decision, a cost table and an owner -- not made yet`,
          explain: [
            "The descriptive line is one sum: $14,570 — honest, cheap, and silent about causes.",
            "The diagnostic line needed a **comparison the first line did not have**: Feb. Percentage falls only exist between two numbers.",
            "The predictive and prescriptive lines refuse to fake it: no model has been built, no costs named. The program is honest about what has NOT been done — a habit worth copying.",
          ],
        },
        {
          kind: "callout",
          tone: "warning",
          title: "The kind-gap trap",
          text: "The most expensive mistake in the trade: a stakeholder asks a **should**-question (\"should we open a second stall?\"), and receives a **descriptive** product (a dashboard of stall revenue) that *looks* like work. Nothing about the dashboard answers the question — but the meeting reads the number, nods, and decides by vibe. Naming the kind out loud (\"that's a prescriptive ask; here is what it needs\") is the cheapest project rescue available.",
        },
        {
          kind: "heading",
          text: "Why the ladder is climbed in order",
        },
        {
          kind: "text",
          text: "Each kind consumes the one below it. Diagnosis is comparison of descriptions; prediction is a model of the causes diagnosis found; prescription weighs predictions of the options. Try to jump — forecast before understanding drivers — and the model quietly learns the wrong patterns with great statistical confidence. The order also prices escalation fairly: when a stakeholder's question turns out to sit a rung higher than the data supports, the honest move is to say so **and name the missing input**, not to stretch a description into a forecast costume. In your first month you will be asked for predictions off descriptive data roughly weekly; the vocabulary to say \"that is a predictive ask, and it needs X\" is the difference between a junior and a liability.",
        },
        {
          kind: "table",
          title: "Classify on sight (reading practice)",
          headers: ["The request, verbatim", "Kind", "The tell"],
          rows: [
            ["\"How many users did we lose last quarter?\"", "Descriptive", "A count. No comparison, no cause, no future."],
            ["\"Why did churn spike in March?\"", "Diagnostic", "'Why' plus a target event — needs a comparison set."],
            ["\"Will churn stay high through summer?\"", "Predictive", "'Will' — future tense demands assumptions on the table."],
            ["\"Should we fund the retention team or the pricing fix?\"", "Prescriptive", "Options with costs competing — a decision with an owner."],
          ],
          caption: "The English tells you the kind before any data does: past-tense counts, why + event, will + future, should + options.",
        },
        {
          kind: "tryIt",
          title: "Name the kind — then name what's missing",
          task: "Four requests arrive in your inbox. Fill in your own labels in `my_calls` (one per request), then run to print your classifications. Then for each, add a second comment line naming the ONE input still missing before anyone should promise anything. Check yourself against the table above after you commit.",
          code: `requests = [
    "Did the weekend stall take more per day than weekdays?",
    "Why did Tuesday revenue collapse?",
    "Will durian sell out again next weekend?",
    "Should we close the market stall for winter?",
]
my_calls = [
    "descriptive (a comparison, but no cause claimed)",
    "... your call ...",
    "... your call ...",
    "... your call ...",
]
for r, call in zip(requests, my_calls):
    print(f"{r}\\n  -> {call}\\n")`,
          hint: "Past-tense comparison is descriptive-with-a-purpose (diagnostic's doorway); 'will' is always predictive; 'should' with two options is always prescriptive.",
        },
      ],
      terms: [
        { term: "descriptive analysis", definition: "The what-happened kind: counting and summarizing honestly, with no causes claimed. The foundation every other kind stands on." },
        { term: "diagnostic analysis", definition: "The why kind: comparing the event against a reference (last period, another group, a plan) until a cause can be attached with evidence." },
        { term: "predictive analysis", definition: "The what-will kind: a model plus explicitly named assumptions, always delivered with its uncertainty priced." },
        { term: "prescriptive analysis", definition: "The what-should kind: options with costs and constraints, ending in a recommendation someone owns." },
        { term: "kind-gap", definition: "The failure of receiving a higher-rung question and delivering a lower-rung product that merely looks like progress." },
      ],
      mistakes: [
        {
          mistake: "Answering 'why' with a description.",
          why: "A chart of the dip looks like an answer — it shows the dip, after all.",
          fix: "Say the kind out loud. 'Why' requires a comparison plus a candidate cause; if you have neither, you have a hypothesis, not a diagnosis (da-06 gives it a home).",
        },
        {
          mistake: "Promising prediction because the stakeholder asked with confidence.",
          why: "Confident requests feel like they deserve confident answers.",
          fix: "Name what prediction requires — drivers understood, assumptions listed, uncertainty priced — and offer the honest rung you CAN deliver now.",
        },
        {
          mistake: "Treating the kinds as a maturity contest where prescriptive is 'best'.",
          why: "The top rung carries the prestige.",
          fix: "The right kind is the one the question is. A crisp descriptive answer to a descriptive question beats a mushy forecast every time; most business value is descriptive done honestly.",
        },
      ],
      takeaways: [
        "Four kinds, four questions: what happened, why, what will, what should — and every request in your career is one of them in costume.",
        "The kinds build upward: diagnosis compares descriptions, prediction models diagnosed causes, prescription weighs predictions and costs.",
        "$14,570 is an answer; 'Mar fell 9.2% vs Feb' is a different kind of answer — the second needed a comparison the first never had.",
        "The kind-gap — promising a should, delivering a what-happened — is the trade's most expensive silent failure; naming the kind out loud is the rescue.",
      ],
      quiz: [
        {
          id: "da-02-q1",
          prompt: "\"Should we open a second stall at the market, or extend weekend hours at the first?\" What kind of analysis is being requested?",
          options: [
            { text: "Descriptive — they want a summary of stall performance", correct: false, feedback: "A summary might feed the decision, but options-competing-with-costs is a different kind of work." },
            { text: "Diagnostic — they want to know why revenue is where it is", correct: false, feedback: "No 'why' and no target event — this is forward-looking choice between alternatives." },
            { text: "Prescriptive — two options with costs, ending in a recommendation an owner must act on", correct: true, feedback: "Should + competing options + real money at stake: the top rung, and it will need predictions of each option plus their costs." },
            { text: "Predictive — they want a forecast of market footfall", correct: false, feedback: "A forecast will be an INGREDIENT here, but the question asks which action to take." },
          ],
          explanation: "Prescriptive work consumes the rungs below it: you will predict each option's outcome, compare their costs, and end with a recommendation and an owner. Seeing the whole stack in one sentence is the skill.",
        },
        {
          id: "da-02-q2",
          prompt: "An analyst is asked \"will churn stay high through summer?\" and replies with a dashboard of last four quarters' churn. What went wrong?",
          options: [
            { text: "Nothing — the dashboard is the honest answer to the question", correct: false, feedback: "The dashboard describes the past; the question is about the future. Different kinds, different debts." },
            { text: "The dashboard is the wrong chart type for churn data", correct: false, feedback: "Chart choice is not the problem — kind is." },
            { text: "A predictive ask was answered with a descriptive product — the kind-gap, dressed as work", correct: true, feedback: "Exactly. The honest reply names the gap: 'that's predictive; it needs drivers and assumptions — here's what I can tell you now, descriptively.'" },
            { text: "Churn cannot be analyzed without machine learning", correct: false, feedback: "A red herring — the issue is the mismatch of kind, not the sophistication of the tool." },
          ],
          explanation: "The kind-gap is silent precisely because dashboards look like work. The fix is vocabulary, not effort: name the ask's kind, deliver the rung you can honestly reach, and state what the higher rung still needs.",
        },
        {
          id: "da-02-q3",
          prompt: "Why is the ladder of kinds climbed in order rather than jumping straight to prediction?",
          options: [
            { text: "Because descriptive work is cheaper and should be exhausted first", correct: false, feedback: "Cost is real but secondary — the reason is structural, not financial." },
            { text: "Because each kind consumes the one below it: prediction models causes that diagnosis found, using descriptions diagnosis compared", correct: true, feedback: "Skip a rung and the model learns surface patterns with no mechanism — confident nonsense." },
            { text: "Because stakeholders only trust analysis that shows its steps", correct: false, feedback: "Trust matters, but the ladder's order is about what makes the ANSWER valid, not what makes it presentable." },
            { text: "It isn't — modern tools can produce predictions directly from raw data", correct: false, feedback: "Tools can produce numbers directly from anything; validity is exactly what the ladder protects." },
          ],
          explanation: "Prediction without diagnosis is curve-fitting on drivers you never understood — it breaks the moment the world shifts. The ladder is not ceremony; it is what the forecast's honesty is made of.",
        },
      ],
    },

    // ------------------------------------------------------------------ da-03
    {
      slug: "da-03",
      title: "From Question to Data: What Would an Answer Look Like?",
      minutes: 30,
      summary:
        "The cheapest way to find missing data is to mock the answer before collecting anything. The unit of analysis, the answer table imagined in advance — every column you cannot yet fill is a requirement you just discovered, and the one nobody can name is the project risk.",
      kind: "concept",
      objectives: [
        "Choose the unit of analysis for a question — the row of the answer table — and defend the choice",
        "Mock an answer table before touching data: columns, one example row, the decision it serves",
        "Turn every mock column into an explicit data requirement, and every unfilled column into a named risk",
        "Explain why 'what would an answer look like?' prevents both over-collection and the Friday surprise",
      ],
      why: "Teams collect data for weeks and discover on presentation day that the one column that would have decided the matter was never captured. The reverse sin is just as common: hoovering up every field anyone might ever want, then drowning a simple question in a schema nobody can maintain. Both disasters have one cure, and it costs five minutes: write down what the ANSWER will look like before collecting anything. Every column you promise the stakeholder is a column you must be able to fill; the exercise of trying to fill it — with made-up numbers — surfaces every missing input while it is still cheap to fix. Professionals mock answers the way architects draw doors before pouring concrete.",
      blocks: [
        { kind: "heading", text: "The row that rules them all: unit of analysis" },
        {
          kind: "text",
          text: "Before any data exists, the question forces one structural decision: **what is one row?** A row could be a day, an order, a customer, a stall, a visit. The choice is not cosmetic — it sets what every number in the analysis can mean.\n\nAsk \"how is each stall doing?\" and a row must be a **stall** (weekly numbers per stall). Ask \"do weekend days sell more?\" and a row must be a **day**. Same business, same raw events, different tables. Get the unit wrong and the analysis cannot be saved downstream — averaging daily numbers per customer then comparing stalls is arithmetic on the wrong objects entirely. The unit of analysis is the first thing an experienced analyst writes down, and the last thing a beginner thinks to check.",
        },
        {
          kind: "table",
          title: "One fruit stand, four questions, four rows",
          headers: ["The question", "One row is…", "Example row"],
          rows: [
            ["\"Which day of the week sells most?\"", "a day", "Sat, 2026-11-14, $1,842, 214 orders"],
            ["\"Which products fly on weekends?\"", "a product × weekend", "durian, Sat–Sun avg, 23 units, $437"],
            ["\"Do regulars spend more?\"", "a customer", "ada, 9 visits, $312 lifetime, 3-month span"],
            ["\"Which stall should close?\"", "a stall", "riverside, 26 open days, $27,410, $1,054/day"],
          ],
          caption: "Each row type is the right one for its question and the wrong one for the others — the question picks the row, never the reverse.",
        },
        { kind: "heading", text: "Mock the answer before you collect" },
        {
          kind: "text",
          text: "Here is the five-minute habit that prevents month-long mistakes. Take the sharpened question from da-01 and **write the answer you owe — with invented numbers.** A small table, one row per unit of analysis, and the exact columns the stakeholder needs to make their decision. Then read it as a requirements list: every column is now a field you must be able to fill from real data, and every one you cannot yet fill is a conversation to have TODAY — while the data can still be captured, or the question can still be reshaped.\n\nThe mock also polices the other direction: any real-world field NOT represented in some mock column is a field you do not need for this question — no matter how tempting it is to collect it 'just in case'.",
        },
        {
          kind: "code",
          title: "The mock answer table, printed for real",
          code: `# The stakeholder asked: "Are our weekend stalls worth keeping?"
# Mock the ANSWER before touching any data:
answer = [
    ["Sat", "$1,842", "+31% vs weekday avg", "KEEP"],
    ["Sun", "$1,204", "-15% vs weekday avg", "WATCH"],
]
print(f"{'day':4s} {'revenue':>8s} {'vs weekdays':>18s} {'call':>6s}")
for row in answer:
    print(f"{row[0]:4s} {row[1]:>8s} {row[2]:>18s} {row[3]:>6s}")`,
          output: `day   revenue        vs weekdays   call
Sat    $1,842 +31% vs weekday avg   KEEP
Sun    $1,204 -15% vs weekday avg  WATCH`,
          explain: [
            "Two rows — the unit of analysis is a **day of week**, not a stall and not an individual order.",
            "Four columns, each now a data requirement: revenue per weekend day, the weekday baseline to compare against, a comparison rule, and a decision vocabulary agreed in advance (KEEP / WATCH — the stakeholder named their own calls).",
            "The numbers are invented and flagged as such — that is legal in a mock. What would be illegal is inventing them later and calling them findings.",
          ],
        },
        {
          kind: "callout",
          tone: "tip",
          title: "The requirement-reading trick",
          text: "Read each mock column as a question back to the data: *revenue per weekend day* needs sales timestamps, not daily totals pasted from a till. *Vs weekday avg* needs weekdays in the same table. *The call column* needs the stakeholder's thresholds BEFORE the numbers arrive — otherwise every number will be judged by vibes in the meeting.",
        },
        { kind: "heading", text: "The Friday surprise, and how the mock kills it" },
        {
          kind: "text",
          text: "Every analyst eventually lives this story: the analysis is done, the meeting is booked, and on Thursday someone asks the obvious question the data cannot answer — \"but is that per customer?\" — and the answer is no, and cannot be, because customer identifiers were never captured. The mock answer table is the systematic antidote: you rehearse the meeting on Wednesday of week one, with invented numbers, and every question the mock provokes becomes a data requirement while the project is still cheap to steer. The rule of thumb worth tattooing somewhere: **a data requirement discovered in the mock costs a conversation; discovered on delivery day, it costs the project's credibility.**",
        },
        {
          kind: "tryIt",
          title: "Mock the answer for a new question",
          task: "The owner asks: \"which of my two suppliers should I keep?\" Choose the unit of analysis, then print a mock answer table (invented numbers, clearly fake) with the three or four columns that would actually let the owner choose. Then — in comments — list what each column requires from real data.",
          code: `# unit of analysis: one row per ____ ?
# invent the numbers; make the columns earn their place
mock = [
    # ["supplier", "...", "...", "call"],
]
print("MOCK ANSWER -- numbers invented, structure is the deliverable")
for row in mock:
    print(row)
# requirements reading (fill in):
#   column 1 needs ...
#   column 2 needs ...`,
          hint: "The owner's decision probably cares about more than price: fill rate, spoilage, delivery reliability. If a column would not change the call, it does not belong in the mock.",
        },
      ],
      terms: [
        { term: "unit of analysis", definition: "What one row of the answer table represents — a day, an order, a customer. Chosen by the question; every number's meaning hangs on it." },
        { term: "mock answer table", definition: "The answer you owe, written early with invented numbers: one row per unit of analysis, columns matching the decision's needs. A requirements list in disguise." },
        { term: "data requirement", definition: "A field or feed the mock column exposes as necessary — discovered cheaply in the mock, expensively on delivery day." },
      ],
      mistakes: [
        {
          mistake: "Letting the available data choose the unit of analysis.",
          why: "It feels pragmatic to analyze at whatever granularity the table already has.",
          fix: "The question picks the row. If the data cannot support that row, that is a finding to report NOW — not a silent downgrade of the question to fit the table.",
        },
        {
          mistake: "Mocking with numbers so plausible they get quoted.",
          why: "Invented numbers in a shared doc look exactly like findings.",
          fix: "Label the mock in the title ('MOCK — numbers invented'), and never let a mock number survive into a real deliverable. The mock's product is structure, not values.",
        },
        {
          mistake: "Skipping the decision column because 'that's the stakeholder's job'.",
          why: "Analysts over-correct against telling the business what to do.",
          fix: "You are not deciding — you are capturing the DECISION RULE in advance (KEEP/WATCH thresholds). The stakeholder sets it; the mock records it; the meeting thanks you.",
        },
      ],
      takeaways: [
        "The question chooses the row: unit of analysis is the first structural decision and the last thing to check when numbers feel wrong.",
        "Mock the answer before collecting — every column is a requirement, every unfilled column is a risk, every extra field is a cost you now must justify.",
        "Invented numbers are legal in a mock and illegal everywhere else; label them, then retire them.",
        "A requirement found in the mock costs a conversation; the same requirement found on delivery day costs credibility.",
      ],
      quiz: [
        {
          id: "da-03-q1",
          prompt: "The question is \"do our weekend days outsell weekdays, across the whole stand?\" What is the unit of analysis?",
          options: [
            { text: "An individual order — finest detail, safest choice", correct: false, feedback: "Finer is not truer: the question is about DAYS, and orders would need aggregating before anything could be said." },
            { text: "A day — one row per day, tagged weekend or weekday", correct: true, feedback: "The comparison is day-type to day-type; the row must be a day for the numbers to mean what the question asks." },
            { text: "A week — weekend share per week", correct: false, feedback: "A week-level row can support a related question, but it hides the day-to-day variation the ask is about." },
            { text: "The stand — there is only one stand, so one row", correct: false, feedback: "One row cannot support any comparison; the question evaporates at that granularity." },
          ],
          explanation: "Match the row to the question's comparison: day-type vs day-type means one row per day. (Orders still matter downstream — for other questions.)",
        },
        {
          id: "da-03-q2",
          prompt: "What is the LEGAL purpose of invented numbers in a mock answer table?",
          options: [
            { text: "To give stakeholders a preview of the findings", correct: false, feedback: "That is exactly the abuse the labels exist to prevent — invented values are not previews of anything." },
            { text: "To stress-test the STRUCTURE: columns, unit of analysis, and decision rules — the mock's only product", correct: true, feedback: "The numbers are scaffolding for the shape. Structure survives; values are retired on real data's arrival." },
            { text: "To estimate the analysis timeline", correct: false, feedback: "Timelines come from requirements, not fabricated values." },
            { text: "To test whether the charting library renders the data correctly", correct: false, feedback: "A technical use at best — and not what makes the mock worth five minutes." },
          ],
          explanation: "The mock is a requirements document wearing a table's clothes. Its columns name the data you must capture; its labels ('MOCK — invented') keep everyone honest about what it is not.",
        },
        {
          id: "da-03-q3",
          prompt: "Your mock answer table has a 'repeat-customer share' column, but the sales system records no customer identifiers. What is the honest next move?",
          options: [
            { text: "Drop the column silently and present without it", correct: false, feedback: "Silent drops are how analyses quietly stop answering the question they were commissioned for." },
            { text: "Invent a proxy — like discount-card usage — and present it as repeat-customer share", correct: false, feedback: "Relabeling a proxy as the real thing is fabrication with extra steps." },
            { text: "Surface the gap NOW: either capture identifiers before collection, restate the question, or agree the column drops — the stakeholder decides", correct: true, feedback: "A requirement found in the mock costs a conversation; hidden, it costs the finding's meaning on delivery day." },
            { text: "Promise the column and hope the data team finds a way", correct: false, feedback: "Hope is not a data source; this is how credibility gaps are born." },
          ],
          explanation: "The mock exists precisely to force this conversation early. Naming the gap gives the stakeholder real options; hiding it takes those options away — the definition of an avoidable failure.",
        },
      ],
    },

    // ------------------------------------------------------------------ da-04
    {
      slug: "da-04",
      title: "Making Vague Words Measurable",
      minutes: 35,
      summary:
        "\"Engagement\", \"churn\", \"best seller\" — business language runs on words that mean nothing until a definition pins them down. Operationalization is that pinning: numerator, denominator, window, population. One tiny event log, two definitions of 'active', and 3 vs 5 users — the definition IS the number.",
      kind: "concept",
      objectives: [
        "Operationalize a vague business word into a metric with all four parts pinned: numerator, denominator, window, population",
        "Show on real code how two defensible definitions of the same word produce different numbers from identical data",
        "Detect a definition break — the same named metric whose meaning changed mid-series — and say what it does to trends",
        "Write a metric definition card that another analyst could reproduce the number from",
      ],
      why: "The most expensive number in any company is the one everyone agrees on and nobody defined. \"We have 5,000 active users\" sails through a board meeting — until someone asks what active means, and it turns out three teams track three definitions, and the trend that justified a hire was a definition change wearing a growth costume. Words like engagement, churn, and best seller are not measurable until someone pins four things: the numerator, the denominator, the time window, and the population. That pinning is called operationalization, and it is the difference between a number and a mood. This lesson makes the abstraction concrete with an event log so small you can audit every user by eye — and watch the same log produce different universes under different definitions.",
      blocks: [
        { kind: "heading", text: "Why 'active' is not a number" },
        {
          kind: "text",
          text: "A word like *active* feels measurable right up until two people use it. Does active mean **logged in today**? **Visited 2+ days this week**? **Made a purchase in 30 days**? Each is defensible; each produces a different count; and the choice among them is not statistical — it is a **business decision** about what kind of attention the company values. The analyst's job is not to pick silently. It is to make the choice visible, get it owned, and freeze it into a definition precise enough that a colleague could reproduce the number without asking a single question.",
        },
        {
          kind: "code",
          title: "One week of activity, two definitions, two universes",
          code: `# one week of user activity: (user, days active)
week = [("ada", 5), ("bo", 1), ("cy", 3), ("dee", 0), ("eli", 1), ("fay", 2)]
active_2plus = [u for u, d in week if d >= 2]
active_any = [u for u, d in week if d >= 1]
print(f"definition A (2+ active days): {len(active_2plus)} users -> {active_2plus}")
print(f"definition B (any active day): {len(active_any)} users -> {active_any}")
print(f"same log, two universes: 3 vs 5 -- the definition IS the number")`,
          output: `definition A (2+ active days): 3 users -> ['ada', 'cy', 'fay']
definition B (any active day): 5 users -> ['ada', 'bo', 'cy', 'eli', 'fay']
same log, two universes: 3 vs 5 -- the definition IS the number`,
          explain: [
            "Six users, one week, identical raw events — no data dispute is possible.",
            "Definition A counts users with a habit (2+ days): ada, cy, fay — 3 users.",
            "Definition B counts anyone who showed up at all: 5 users, including bo and eli's single visits.",
            "A 67% difference, produced by a definition, not by reality. Any trend, target, or hire justified on 'active users' inherits this fragility.",
          ],
        },
        { kind: "heading", text: "The four pins of a real metric" },
        {
          kind: "text",
          text: "A metric definition is not complete until four things are pinned — the same four you met in da-01's answerable form, now with the metric's own anatomy:\n\n**Numerator** — the counted event: *orders delivered on time*.\n**Denominator** — the world it lives in: *all orders delivered* (not placed — a choice to justify!).\n**Window** — the time it covers: *rolling 4 weeks, refreshed Monday 9am*.\n**Population** — whose world it is: *the riverside stall only*.\n\nDrop any pin and the number drifts: the same name, different meanings, different weeks. The pins also settle the arguments before they happen — \"that's not how we count churn\" becomes a one-line lookup instead of a meeting.",
        },
        {
          kind: "table",
          title: "Two definitions of churn, fully pinned",
          headers: ["Pin", "Definition 1 (subscription)", "Definition 2 (marketplace)"],
          rows: [
            ["Numerator", "Accounts that cancelled", "Sellers with no listing active for 30 days"],
            ["Denominator", "Accounts with a renewal due", "All sellers active 90 days ago"],
            ["Window", "Monthly, calendar", "Rolling 30 days"],
            ["Population", "Paying tier only", "All marketplaces, all countries"],
          ],
          caption: "Both are legitimately called churn. Only the pins make them comparable — or honestly incomparable.",
        },
        {
          kind: "callout",
          tone: "warning",
          title: "The definition break — trends' silent killer",
          text: "On March 31 the dashboard's 'active users' jumped 40%. Growth! Except on April 1 the definition changed from A to B. The series looks continuous; the number is not. **A definition change is a new metric** — it must be marked on every chart it touches, or every trend that crosses it is fiction. When you inherit a dashboard, the first question is not 'what does it show' but 'where did its definitions change'.",
        },
        {
          kind: "heading", text: "The metric definition card",
        },
        {
          kind: "text",
          text: "The working habit: every metric you publish gets a **card** — name, four pins, owner, and the sentence you would say if forced to explain it in one breath. The card is boring, and that is its superpower: boring definitions are auditable, reproducible, and immune to meeting-room drift. (And when a stakeholder asks for 'the same number as last quarter', the card is what lets you say — honestly — whether that number still exists.)",
        },
        {
          kind: "tryIt",
          title: "Write your own definition card",
          task: "Pin all four parts for 'best-selling product' at the fruit stand. Then change ONE pin and note how the crown can move — write the new card in the comments. Run to print both cards.",
          code: `card = {
    "name": "Best-selling product",
    "numerator": "... units sold ...",
    "denominator": "...",   # what world does the numerator live in?
    "window": "...",       # when?
    "population": "...",   # where/which stalls?
}
print("METRIC:", card["name"])
for k in ("numerator", "denominator", "window", "population"):
    print(f"  {k:12s}: {card[k]}")
# now change one pin (e.g. window -> 'this festival week') and see
# which crowns can flip -- a one-pin change is a different metric.`,
          hint: "The denominator is the sneaky one: units sold per WHAT — per product (the crown), per display-day (efficiency), per dollar of shelf cost (return)?",
        },
      ],
      terms: [
        { term: "operationalization", definition: "Turning a vague business word into a pinned metric: the counted event, its world, its window, its population. The bridge from language to numbers." },
        { term: "metric definition card", definition: "The published record of a metric's four pins plus its owner — the artifact that makes a number reproducible by a stranger." },
        { term: "definition break", definition: "A moment where a named metric's underlying definition changed. The series must be marked there, or every trend crossing it is fiction." },
        { term: "numerator / denominator", definition: "The counted event and the world it lives in. Their pairing is the metric's soul — 'on-time orders ÷ orders placed' and '÷ orders delivered' are different metrics with different owners." },
      ],
      mistakes: [
        {
          mistake: "Choosing the definition silently because the stakeholder 'just wants the number'.",
          why: "Asking feels like stalling, and one definition usually feels natural to the analyst.",
          fix: "Present the choice AS the deliverable: two definitions, two numbers (3 vs 5), one sentence on what each is for. The stakeholder picks in thirty seconds and owns it.",
        },
        {
          mistake: "Inheriting a dashboard and trusting its trend lines.",
          why: "Charts look continuous, so the numbers underneath feel continuous too.",
          fix: "Before quoting any inherited series, ask where its definitions changed. A definition break on the chart is a feature of honesty, not an admission of failure.",
        },
        {
          mistake: "Writing the definition after seeing which version gives the better number.",
          why: "It is remarkably easy to 'discover' that the flattering definition was obviously the intended one.",
          fix: "Pin the definition BEFORE the numbers are computed — the mock answer table of da-03 is the natural place. If the pins arrive late, say so out loud and re-freeze them.",
        },
      ],
      takeaways: [
        "Words are not metrics until four pins hold them: numerator, denominator, window, population.",
        "One six-user log, two defensible definitions: 3 active users or 5 — a 67% gap produced entirely by a choice.",
        "A definition change is a new metric; mark it on every chart or the trends crossing it are fiction.",
        "The metric definition card makes numbers reproducible by strangers — and boring in the way auditable things are boring.",
      ],
      quiz: [
        {
          id: "da-04-q1",
          prompt: "The dashboard shows 'active users' jumping 40% on March 31. What should you check FIRST?",
          options: [
            { text: "Whether the growth team ran a campaign that week", correct: false, feedback: "A plausible cause — and exactly the story the jump wants you to believe before checking the plumbing." },
            { text: "Whether the metric's definition changed on or near that date", correct: true, feedback: "A definition break is the cheapest and most common source of impossible jumps. Rule it out before believing any cause." },
            { text: "Whether the data pipeline dropped rows before March 31", correct: false, feedback: "Pipelines do break — but a DROP would usually shrink the count, not grow it 40%. Definition first." },
            { text: "Whether March had 31 days this year", correct: false, feedback: "It always does. Calendar quirks matter at month boundaries, but not as a first check for a mid-series leap." },
          ],
          explanation: "Definition breaks produce perfectly-formed jumps in otherwise-continuous series. The check costs one question ('did the definition change?') and prevents the classic embarrassment of explaining, confidently, a change that never happened.",
        },
        {
          id: "da-04-q2",
          prompt: "\"On-time rate = on-time deliveries ÷ orders placed.\" A colleague computes it as '÷ orders delivered'. Who is right?",
          options: [
            { text: "The first — placed orders is the fairer denominator", correct: false, feedback: "'Fairer' is not a thing; the two denominators answer different questions." },
            { text: "The second — delivered orders excludes cancellations, which is more accurate", correct: false, feedback: "'More accurate' is the same trap in the other direction: neither is more accurate, they measure different promises." },
            { text: "Neither is wrong: they are two different metrics, and the choice between them is a business decision about which promise you care about", correct: true, feedback: "Placed counts the promise made at checkout; delivered counts the promise attempted. Both are legitimate — as DIFFERENT metrics, pinned and owned." },
            { text: "It does not matter as long as both use the same window", correct: false, feedback: "The window is one pin of four; disagreeing on the denominator breaks comparability regardless of the window." },
          ],
          explanation: "Denominator disputes are never settled by statistics — they are settled by deciding which promise the metric exists to watch, and writing that choice on the definition card.",
        },
        {
          id: "da-04-q3",
          prompt: "Which metric definition is fully pinned?",
          options: [
            { text: "\"Monthly revenue\"", correct: false, feedback: "Revenue minus refunds? Net of tax? Which storefronts? Three pins missing." },
            { text: "\"Refund rate: refunded dollars ÷ gross merchandise value, calendar month, all online stores\"", correct: true, feedback: "Numerator, denominator, window, population — all four present. A stranger could compute it." },
            { text: "\"Customer satisfaction, measured weekly\"", correct: false, feedback: "The numerator is an unmeasured feeling; the population and instrument are unnamed." },
            { text: "\"Peak concurrent users\"", correct: false, feedback: "A real metric with real pins entirely absent here — window granularity alone ('per minute? per second?') is unspecified." },
          ],
          explanation: "The test is reproduction: could a competent stranger produce the same number from the definition alone? Only the second option passes.",
        },
      ],
    },

    // ------------------------------------------------------------------ da-05
    {
      slug: "da-05",
      title: "The Analyst's Four Moves",
      minutes: 35,
      summary:
        "Every analysis ever delivered decomposes into four elementary moves: compare, segment, trend, benchmark. Two weeks of fruit-stand revenue demonstrate each move in code — and a Fermi sanity check catches the order-of-magnitude lies that survive all four.",
      kind: "concept",
      objectives: [
        "Name and apply the four elementary moves: compare, segment, trend, benchmark",
        "Choose the right move for a question, and say what each move needs from the data",
        "Compute all four moves on a two-week revenue table in plain Python",
        "Run a Fermi sanity check — an estimate from first principles — and use it to catch order-of-magnitude errors",
      ],
      why: "Junior analysts stare at a blank notebook wondering how analyses start; senior analysts know there are only four opening moves in the whole game. Compare two periods. Segment the total. Trend over time. Benchmark against a norm. Every insight ever presented is a composition of those four — which means learning them by name is the fastest possible upgrade from 'I have data, now what?' to 'here is the structure of the work'. This lesson runs all four moves on one small two-week revenue table, in plain Python you could write on your first day — and then adds the move nobody assigns and everyone needs: the back-of-envelope Fermi check that catches the decimal-point errors no amount of charting ever will.",
      blocks: [
        { kind: "heading", text: "Four moves, the whole game" },
        {
          kind: "text",
          text: "**COMPARE** puts two numbers in the same sentence: this week vs last, this stall vs that, plan vs actual. It is the move that makes a number mean anything at all — an unaccompanied number is just a number; a compared number is a finding. Comparison needs a reference: pick it deliberately (last period? a goal? a peer?) because different references tell different stories.\n\n**SEGMENT** splits a total into parts that might behave differently: weekdays vs weekends, new customers vs returning, one product vs another. Averages hide everything; segments reveal. The move needs a dimension to split along — and the discipline to stop before slicing so thin that noise starts looking like pattern (da-06's warning).\n\n**TREND** watches a number move through ordered time: day over day, week over week. One number is a photo; a trend is a film. Trends need enough points to be more than two — and honesty about what changed mid-series (da-04's definition breaks live here).\n\n**BENCHMARK** compares against an external norm: the market, the competitor, the plan. It answers 'is this GOOD?' where compare only answers 'is this different?'. Benchmarks need a source someone trusts — the moment the benchmark is disputable, the analysis is about the benchmark.",
        },
        {
          kind: "code",
          title: "All four moves on two weeks of stall revenue",
          code: `wk1 = [410, 380, 402, 395, 611, 780, 705]
wk2 = [428, 371, 396, 404, 648, 812, 738]
print(f"1 COMPARE  : wk1 \${sum(wk1):,} vs wk2 \${sum(wk2):,} -> {(sum(wk2) - sum(wk1)) / sum(wk1):+.1%}")
wd = sum(wk1[:5] + wk2[:5])
we = sum(wk1[5:] + wk2[5:])
print(f"2 SEGMENT  : weekdays \${wd:,} over 10 days, weekends \${we:,} over 4 days")
print(f"            per-day: weekday \${wd / 10:.0f} vs weekend \${we / 4:.0f} -> {we / 4 / (wd / 10):.1f}x")
print("3 TREND    : day-over-day", " ".join(f"{(b - a) / a:+.0%}" for a, b in zip(wk1, wk2)))
print(f"4 BENCHMARK: two-week daily avg \${(sum(wk1) + sum(wk2)) / 14:.0f} vs market norm $560")`,
          output: `1 COMPARE  : wk1 $3,683 vs wk2 $3,797 -> +3.1%
2 SEGMENT  : weekdays $4,445 over 10 days, weekends $3,035 over 4 days
            per-day: weekday $444 vs weekend $759 -> 1.7x
3 TREND    : day-over-day +4% -2% -1% +2% +6% +4% +5%
4 BENCHMARK: two-week daily avg $534 vs market norm $560`,
          explain: [
            "COMPARE: revenue rose 3.1% week over week — modest, honest, and meaningless until segmented.",
            "SEGMENT: the per-day view is the finding — weekends take $759/day against weekdays' $444, a 1.7x gap the weekly totals buried (the segment must be per-day, or 10 weekdays vs 4 weekend days distorts the comparison).",
            "TREND: day-over-day growth is positive 5 of 7 days, both weeks' big days are Sat–Sun — the trend and the segment confirm each other.",
            "BENCHMARK: against the market's $560/day norm, the stall's $534 is 5% below market — suddenly the weekend strength reads as 'carrying a soft weekday trade', not as general strength.",
          ],
        },
        {
          kind: "callout",
          tone: "tip",
          title: "The moves compose",
          text: "Real analyses are chords, not notes: compare WITHIN segments (weekend this week vs last), segment a trend (which days fell?), benchmark each segment separately. Once you can name the moves, you can read any analysis as a composition — and, more usefully, notice which move a wandering analysis is missing.",
        },
        {
          kind: "callout",
          tone: "info",
          title: "Compare's hidden decision: the reference",
          text: "COMPARE needs a second number, and **which** second number is a choice with consequences: vs last week tells you about momentum; vs the same week last year tells you about seasonality; vs plan tells you about promises. Weak analyses let the easiest reference (whatever the query returns first) make the choice silently. Strong ones pick the reference that the decision link actually cares about — and say which one they used.",
        },
        { kind: "heading", text: "The fifth move nobody assigns: the Fermi check" },
        {
          kind: "text",
          text: "Before any number leaves your desk, estimate it from first principles — round numbers, generous assumptions, two minutes of arithmetic. Physicist Enrico Fermi estimated the energy of the first atomic bomb test from scraps of paper blown by the blast; the same spirit catches an analyst's decimal-point errors before anyone else sees them. The Fermi check does not need to be RIGHT — it needs to be in the same **order of magnitude**. If your computed answer is $3,000 and the Fermi says 'about $300', one of them is wrong by 10x, and you want to know which before the meeting does.\n\nThe advanced exercise prices a full Fermi check on the stall's coffee spend: guess from first principles, then compare with actual — and see what 'within 55%' buys you (answer: the difference between a typo and a surprise).",
        },
        {
          kind: "table",
          title: "Choosing the first move for four questions",
          headers: ["The question", "First move", "What the move needs"],
          rows: [
            ["\"Did the schedule change help?\"", "COMPARE (before vs after)", "A before period, an after period, a decision rule"],
            ["\"Why is revenue up but profit flat?\"", "SEGMENT (by cost line)", "A dimension where the parts can disagree"],
            ["\"Are we improving?\"", "TREND (week over week)", "Enough points to be more than two"],
            ["\"Is $534/day good?\"", "BENCHMARK (vs market)", "A norm someone outside the room will accept"],
          ],
          caption: "The English usually names the move: 'did X change' → compare; 'why' → segment; 'are we' over time → trend; 'is this good' → benchmark.",
        },
        {
          kind: "tryIt",
          title: "Run the moves on a different week",
          task: "A third week arrives: [355, 340, 361, 348, 590, 744, 689]. Run COMPARE (vs wk1), SEGMENT (weekday/weekend per-day), and TREND (day-over-day) yourself. Before running it, write a comment predicting whether the weekend multiple rises or falls — predicting first is how you build the intuition the moves exist to serve.",
          code: `wk1 = [410, 380, 402, 395, 611, 780, 705]
wk3 = [355, 340, 361, 348, 590, 744, 689]
# my prediction for the weekend multiple: ____ (write before running)
print(f"COMPARE : wk1 \${sum(wk1):,} vs wk3 \${sum(wk3):,} -> {(sum(wk3) - sum(wk1)) / sum(wk1):+.1%}")
wd, we = sum(wk3[:5]), sum(wk3[5:])
print(f"SEGMENT : weekday \${wd / 5:.0f}/day vs weekend \${we / 2:.0f}/day -> {we / 2 / (wd / 5):.1f}x")
print("TREND   :", " ".join(f"{(b - a) / a:+.0%}" for a, b in zip(wk1, wk3)))`,
          hint: "Both weeks' biggest days are the weekend pair — but look at whether weekday or weekend days fell harder from wk1 to wk3 before committing your prediction.",
        },
      ],
      terms: [
        { term: "compare", definition: "The move that gives a number meaning: this vs that, with the reference chosen deliberately because different references tell different stories." },
        { term: "segment", definition: "Splitting a total along a dimension where the parts might disagree — the move that rescues truth from averages, with the discipline to stop before noise looks like pattern." },
        { term: "trend", definition: "A number watched through ordered time: a film rather than a photo, needing more than two points and honesty about mid-series changes." },
        { term: "benchmark", definition: "Comparison against an external norm — the only move that answers 'is this good?', and only as trustworthy as the norm's source." },
        { term: "Fermi check", definition: "An order-of-magnitude estimate from first principles, run before publishing: not to be right, but to catch the 10x errors no chart catches." },
      ],
      mistakes: [
        {
          mistake: "Comparing totals across unequal groups.",
          why: "Weekly totals hide that weekends have 2 days and weekdays 5 — $3,035 over 4 days beats $4,445 over 10.",
          fix: "Normalize before comparing: per-day, per-customer, per-order. The segment move's first duty is making the parts comparable.",
        },
        {
          mistake: "Benchmarking against something the room will dispute.",
          why: "A benchmark that supports the story feels sufficient.",
          fix: "Ask in advance: will the stakeholder accept this norm's source? A disputable benchmark converts the analysis into an argument about the benchmark.",
        },
        {
          mistake: "Skipping the Fermi check because the code already ran.",
          why: "Computed numbers feel verified by virtue of being computed.",
          fix: "Code verifies arithmetic, not reality — a 10x unit error computes perfectly. Two minutes of first-principles estimation is the only check that catches what computation cannot.",
        },
      ],
      takeaways: [
        "Four moves compose every analysis: compare, segment, trend, benchmark — name them and the blank notebook stops being blank.",
        "The stall's headline (+3.1% week over week) hid the real finding: weekends take 1.7x the weekdays' per-day revenue.",
        "Normalize before comparing (per-day, per-customer) — unequal groups make totals lie politely.",
        "The Fermi check is the fifth move nobody assigns: estimate from first principles before publishing, and catch the 10x errors while they are still cheap.",
      ],
      quiz: [
        {
          id: "da-05-q1",
          prompt: "Weekly revenue rose 3.1%, but the analyst reports 'weekends are carrying the business'. Which move produced that finding?",
          options: [
            { text: "COMPARE — two weekly totals were put in one sentence", correct: false, feedback: "Compare produced the +3.1%; the carrying finding came from a different move." },
            { text: "SEGMENT — the totals were split weekday vs weekend, normalized per day", correct: true, feedback: "Segmentation (then per-day normalization) exposed the 1.7x gap the weekly comparison buried." },
            { text: "TREND — the day-over-day series was examined", correct: false, feedback: "The trend confirmed the weekend pattern but did not create it — the split did." },
            { text: "BENCHMARK — the market norm was applied", correct: false, feedback: "The benchmark reframed the finding ('below market on weekdays'), but the carrying insight came earlier." },
          ],
          explanation: "Compare said 'up 3.1%'. Segment said 'the up-ness lives in 4 of 14 days'. Same data, different moves, different decisions — which is why the moves have names.",
        },
        {
          id: "da-05-q2",
          prompt: "Why must the weekday/weekend comparison be made per-day rather than on totals?",
          options: [
            { text: "Because per-day numbers are smaller and easier to read", correct: false, feedback: "Presentation convenience is not a statistical reason." },
            { text: "Because 10 weekdays and 4 weekend days make raw totals incomparable — the groups are unequal, so the comparison must normalize", correct: true, feedback: "$4,445 over 10 days vs $3,035 over 4 days crowns the weekdays; per-day, the weekend wins $759 to $444. Normalization decides the crown." },
            { text: "Because totals are affected by outliers and per-day numbers are not", correct: false, feedback: "Outliers affect both; that is a robustness question, not the normalization issue." },
            { text: "Because weekends are more volatile, so need more decimals", correct: false, feedback: "Decimal counts have nothing to do with unequal-group normalization." },
          ],
          explanation: "Unequal groups make totals into automatic liars. The first duty of any cross-group comparison is to put the groups on the same footing — per day, per customer, per order.",
        },
        {
          id: "da-05-q3",
          prompt: "Your computed monthly revenue is $2.1M. A two-minute Fermi estimate from footfall × basket size says about $200k. What does the Fermi check tell you?",
          options: [
            { text: "Nothing — the computed number came from real data, so it wins", correct: false, feedback: "Computation verifies arithmetic, not units. A 10x gap is a fire alarm, not a tiebreaker." },
            { text: "One of the two is wrong by an order of magnitude — find out which BEFORE the number leaves your desk", correct: true, feedback: "Maybe the Fermi assumptions are off; maybe the query double-counts. The check does not tell you who is wrong — it tells you that someone is." },
            { text: "The Fermi method is too crude for business use", correct: false, feedback: "Crude is the point: order-of-magnitude catches the errors that matter most and cost the least to find." },
            { text: "Report both numbers and let the stakeholder choose", correct: false, feedback: "Outsourcing a 10x discrepancy to the stakeholder is the opposite of the analyst's contract." },
          ],
          explanation: "The Fermi check's job is to disagree loudly with your computation sometimes — a 10x gap means a wrong unit, a double count, or a wrong assumption, and any of the three is better discovered by you than by the meeting.",
        },
      ],
    },

    // ------------------------------------------------------------------ da-06
    {
      slug: "da-06",
      title: "Hypotheses, Hunches, and the Kitchen Sink",
      minutes: 35,
      summary:
        "Exploratory work generates ideas; confirmatory work tests them — and confusing the two is how noise gets a business case. The kitchen-sink demo slices a do-nothing change six ways until 'odd-index days' shows an 11% effect, and the cure is the oldest one: write the analysis plan before you look.",
      kind: "concept",
      objectives: [
        "Distinguish exploratory from confirmatory analysis, and name what each is allowed to conclude",
        "Explain the multiple-comparisons trap in business clothes: why slicing until something glitters manufactures findings",
        "Demonstrate the trap in code — six slices of a do-nothing change, and the 'effect' the biggest one shows",
        "Write a minimal analysis plan: question, metric, comparison, subgroups declared in advance, decision rule",
      ],
      why: "A stakeholder hands you a change that did nothing and says 'find out what it did'. You slice by weekday, by device, by region, by hour — and eventually one slice glitters, because with enough slices something always glitters. That glitter then becomes a business case, the case becomes a program, and eighteen months later someone runs the honest test and finds nothing. This failure mode has a name (multiple comparisons), a laboratory science (the Statistics course, School C, tests it properly), and a business-side cure that costs ten minutes: declaring your analysis plan before you look — the question, the metric, the ONE comparison you promised, and the subgroups you will allow yourself. This lesson runs the trap live, in seeded code you can rerun, so you can watch nothing manufacture an 11% effect — and then practice the plan that prevents it.",
      blocks: [
        { kind: "heading", text: "Two kinds of asking" },
        {
          kind: "text",
          text: "**Exploratory analysis** is idea generation: look at everything, follow every hunch, slice every slice. It is legitimate, necessary, and creative — and its output is HYPOTHESES, not findings. A hunch discovered by exploring is worth exactly its weight in ideas: it has not been tested, because the same data that suggested it cannot also confirm it.\n\n**Confirmatory analysis** is hypothesis testing: the question, the metric, and the comparison were chosen IN ADVANCE, and the data is allowed to say no. Only confirmatory work earns sentences like 'the change produced X' — because only confirmatory work risked being wrong from the start.\n\nThe catastrophic confusion: presenting exploration as confirmation. Every glittering slice discovered after the fact is exploration wearing a confirmation costume — and audiences cannot see the costume, only the number.",
        },
        {
          kind: "table",
          title: "Exploratory vs confirmatory, side by side",
          headers: ["", "Exploratory", "Confirmatory"],
          rows: [
            ["Purpose", "Generate ideas and hypotheses", "Test a declared hypothesis"],
            ["Slicing", "Anything goes — follow every lead", "Only subgroups declared in advance"],
            ["May conclude", "'Worth a fresh test'", "'The change produced X' (or did not)"],
            ["Data", "The same data may suggest", "Must be data that did NOT suggest it"],
            ["Verb allowed", "'Suggests', 'may', 'worth a fresh test'", "'Produced', 'rose', 'caused' — or the noise sentence"],
          ],
          caption: "The same dataset can play either role — but never both at once. The costume fails the moment a post-hoc slice is quoted with a confirmatory verb.",
        },
        {
          kind: "code",
          title: "The kitchen sink: slicing nothing until it glitters",
          code: `import random
random.seed(12)
before = [random.randint(22, 38) for _ in range(14)]
after = [random.randint(22, 38) for _ in range(14)]
slices = {
    "all 14 days": list(range(14)),
    "first half": list(range(7)),
    "second half": list(range(7, 14)),
    "weekday days": [0, 1, 2, 3, 4, 7, 8, 9, 10, 11],
    "weekend days": [5, 6, 12, 13],
    "odd-index days": list(range(1, 14, 2)),
}
print(f"{'slice':15s} {'before':>7s} {'after':>7s} {'lift':>8s}")
best_name, best_lift = "", 0.0
for name, idx in slices.items():
    b = sum(before[j] for j in idx) / len(idx)
    a = sum(after[j] for j in idx) / len(idx)
    lift = (a - b) / b
    print(f"{name:15s} {b:7.1f} {a:7.1f} {lift:+8.1%}")
    if abs(lift) > abs(best_lift):
        best_name, best_lift = name, lift
print(f"biggest 'effect': {best_name} at {best_lift:+.1%}")
print("the change did nothing by construction -- every lift above is slice luck")`,
          output: `slice            before   after     lift
all 14 days        30.9    28.9    -6.7%
first half         31.4    29.6    -5.9%
second half        30.4    28.1    -7.5%
weekday days       32.9    30.8    -6.4%
weekend days       26.0    24.0    -7.7%
odd-index days     30.7    27.3   -11.2%
biggest 'effect': odd-index days at -11.2%
the change did nothing by construction -- every lift above is slice luck`,
          explain: [
            "Both weeks draw from the SAME random range (22–38 signups/day): the change did nothing, by construction — there is no real effect to find.",
            "Six pre-declared slices, and every one shows some 'lift' — random wobble, sliced six ways.",
            "The biggest slice (odd-index days, −11.2%) is pure luck — and it is exactly the slice a kitchen-sink report would headline.",
            "The honest reading of the topline (−6.7%) is 'no effect beyond noise'; the kitchen-sink reading of the same data is a business case about odd-index days.",
          ],
        },
        {
          kind: "callout",
          tone: "warning",
          title: "Why the trap works",
          text: "A single comparison at 5% false-alarm risk is honest. SIX of them, on the same data, run about a 26% chance that at least one glitters by luck — and 20 slices push it past 64%. The kitchen sink does not find more truth; it finds more luck, and luck headlines better than truth. (School C's statistics course computes these numbers properly — sd-05. Here you need only the instinct: more slices, more false glitter.)",
        },
        { kind: "heading", text: "The cure: the ten-minute analysis plan" },
        {
          kind: "text",
          text: "Before opening the data on any confirmatory question, write four lines — and share them:\n\n1. **The question and its decision** (da-01's ladder, rungs 1–2)\n2. **The metric, pinned** (da-04's card)\n3. **The one primary comparison you promise to read first** — before/after, this vs that, declared in advance\n4. **The subgroups you allow yourself, and how many** — declared BEFORE looking, so a post-hoc glitter has no place to hide\n\nThe plan is not bureaucracy; it is pre-registration in miniature, the same discipline that made clinical trials trustworthy. Its business-side superpower is subtler: when a stakeholder asks 'did it work for mobile users?' after you've read the topline, the plan tells you honestly whether that question is a NEW confirmatory test (needing its own discipline and its own data) or a peek you owe them with caveats attached.",
        },
        {
          kind: "steps",
          title: "The plan on the delivery-schedule question",
          items: [
            "Question: did on-time deliveries rise after the Oct 6 schedule change? Decision: keep, tweak, or revert on Nov 30.",
            "Metric: on-time rate = on-time orders ÷ delivered orders, weekly, all zones (card on file).",
            "Primary comparison: 4 weeks before vs 4 weeks after, topline only — read this FIRST.",
            "Subgroups allowed (2, declared now): zone and vehicle type. Anything else the data suggests is a HYPOTHESIS for next month, not a finding for this one.",
            "Decision rule: +2pp or better = keep; within ±2pp = 'no detectable change' said out loud; worse = revert. (da-04's thresholds, agreed in advance.)",
          ],
        },
        {
          kind: "tryIt",
          title: "Add two more slices, watch the glitter move",
          task: "Extend the kitchen sink with 'even-index days' and 'big days (>30 before)'. Before running, write a comment predicting whether the new biggest 'effect' will be bigger or smaller than −11.2%. Then run — and note the worst sin of all: 'big days' slices by the OUTCOME itself.",
          code: `import random
random.seed(12)
before = [random.randint(22, 38) for _ in range(14)]
after = [random.randint(22, 38) for _ in range(14)]
slices = {
    "odd-index days": list(range(1, 14, 2)),
    "even-index days": list(range(0, 14, 2)),
    "big days (>30 before)": [j for j in range(14) if before[j] > 30],
}
# my prediction for the new biggest |lift|: ____ (write before running)
for name, idx in slices.items():
    b = sum(before[j] for j in idx) / len(idx)
    a = sum(after[j] for j in idx) / len(idx)
    print(f"{name:20s} {b:7.1f} {a:7.1f} {(a - b) / b:+8.1%}")`,
          hint: "'Big days' compares days that were high BEFORE — regression toward the mean guarantees they look lower after, change or no change. That slice manufactures an effect structurally, not just by luck.",
        },
      ],
      terms: [
        { term: "exploratory analysis", definition: "Idea generation: follow every hunch, slice every slice — output is hypotheses to test, never findings to report." },
        { term: "confirmatory analysis", definition: "Hypothesis testing with the question, metric and comparison declared in advance — the only mode allowed to say 'the change produced X'." },
        { term: "multiple comparisons trap", definition: "Slicing one dataset many ways until a slice glitters by luck; with enough slices, glitter is guaranteed. Business clothes for a statistical hazard." },
        { term: "analysis plan", definition: "The ten-minute pre-registration: question and decision, pinned metric, the one primary comparison, declared subgroups, and the decision rule — written before the data is opened." },
      ],
      mistakes: [
        {
          mistake: "Reporting a post-hoc slice as a finding.",
          why: "The glitter is real — the number really is −11.2% — so it feels like honesty.",
          fix: "Say what it is: 'exploratory — a hypothesis worth a fresh test', never 'we found the change hurt odd-index days'. The same data cannot both suggest and confirm.",
        },
        {
          mistake: "Treating the analysis plan as bureaucratic overhead.",
          why: "Ten minutes of writing feels unproductive next to ten minutes of querying.",
          fix: "The plan is the cheapest fraud protection available: it decides BEFORE the glitter exists whether the glitter counts. Post-hoc, only discipline stands between you and a lucky number with a business case.",
        },
        {
          mistake: "Slicing by the outcome (big days, best customers, worst churn).",
          why: "It feels like focusing where it matters.",
          fix: "Selecting on the outcome manufactures effects structurally — regression to the mean guarantees high-before groups look lower after. Slice on attributes known BEFORE the change, never on results.",
        },
      ],
      takeaways: [
        "Exploration generates hypotheses; confirmation tests them — and the same data cannot do both.",
        "Six slices of a do-nothing change produced a −11.2% 'effect' on odd-index days: glitter is what slicing manufactures.",
        "The ten-minute analysis plan — question, pinned metric, one primary comparison, declared subgroups, decision rule — is pre-registration in business size.",
        "Never slice by the outcome: selecting on 'big days before' or 'best customers' builds the effect into the comparison itself.",
      ],
      quiz: [
        {
          id: "da-06-q1",
          prompt: "After reading a flat topline, an analyst slices six subgroups and finds one with a strong effect. What is the honest label for that finding?",
          options: [
            { text: "A confirmatory finding — the number is real, computed from real data", correct: false, feedback: "The number is real; the FINDING is not. Found-after-slicing, it is a hypothesis wearing a finding's clothes." },
            { text: "An exploratory observation: a hypothesis worth testing on fresh data, reported as such", correct: true, feedback: "Exactly — the glitter earns a new, pre-planned test, not a headline. The same data cannot suggest and confirm." },
            { text: "Proof the topline was hiding the real effect", correct: false, feedback: "That is the story the glitter tells; the kitchen-sink demo shows the same glitter arising from pure noise." },
            { text: "A statistical artifact that should be deleted", correct: false, feedback: "Not deleted — REPORTED, with its honest label and the test it motivates." },
          ],
          explanation: "Post-hoc slices are not trash; they are leads. The honesty is in the labeling: 'exploratory, needs a fresh confirmatory test' — and in not letting the glitter outrank the topline you promised to read first.",
        },
        {
          id: "da-06-q2",
          prompt: "Why does slicing by the OUTCOME (e.g., 'days that were big before the change') manufacture an effect even with no real change?",
          options: [
            { text: "Because outcome-based slices have smaller sample sizes", correct: false, feedback: "Sample size matters, but the mechanism here is structural, not just precision." },
            { text: "Because selecting on 'high before' builds in regression toward the mean — those days were partly lucky, and luck does not repeat", correct: true, feedback: "High-before days are high partly BY LUCK; after any change (or none), their luck-boost fades and they fall — the 'effect' is baked into the selection." },
            { text: "Because outcome variables are always noisy", correct: false, feedback: "Noise everywhere is true but generic — the trap is the SELECTION rule, not the noise." },
            { text: "It doesn't; outcome slicing is fine if you declare it in the plan", correct: false, feedback: "Declaring a sin in advance does not un-sin it: the comparison remains structurally biased." },
          ],
          explanation: "Regression toward the mean feeds on selection: pick the extremes of a noisy 'before' and they will look more ordinary 'after', change or no change. The advanced exercise's 'big days' slice hits −13.7% from exactly this mechanism.",
        },
        {
          id: "da-06-q3",
          prompt: "Which of the following belongs in a ten-minute analysis plan?",
          options: [
            { text: "The chart library and color palette for the final deck", correct: false, feedback: "Presentation choices are not what the plan disciplines — the plan protects the QUESTION, not the slides." },
            { text: "The question with its decision, the pinned metric, the one primary comparison, the declared subgroups, and the decision rule", correct: true, feedback: "All five: ladder, card, promise, scope, and thresholds — decided before the data is opened." },
            { text: "Every subgroup anyone might ever ask about, exhaustively listed", correct: false, feedback: "The plan limits slices deliberately; an exhaustive list re-opens the kitchen sink through the side door." },
            { text: "The expected conclusion, so the analysis can be checked against it", correct: false, feedback: "Writing the answer first is not pre-registration; it is bias with a schedule. The plan fixes the QUESTIONS, never the answers." },
          ],
          explanation: "The plan's power is that every element is chosen while the glitter is still hypothetical: decision, metric, primary comparison, subgroup budget, thresholds. Answers stay free until the data speaks.",
        },
      ],
    },
  ],

  exercises: [
    // ---------------------------------------------------------------- beginner
    {
      id: "da-b1",
      tier: "beginner",
      title: "Counts vs units, again",
      prompt:
        "A new order log arrives: mango ×4, durian ×1, mango ×3, mangosteen ×2, mango ×2. Compute both 'most popular' answers — order counts AND unit totals — with a dict for each, and print which product wins each crown. Then write one printed sentence explaining what a stakeholder must supply before either number can be crowned THE answer.",
      hint: "Two loops (or one loop with two dicts) — counts add 1, units add n. The crowns: count the max of each dict.",
      starter: `orders = [("mango", 4), ("durian", 1), ("mango", 3), ("mangosteen", 2), ("mango", 2)]
counts, units = {}, {}
# TODO: one pass over orders, filling both dicts
# TODO: print both dicts, then the winner of each crown
# TODO: print what the stakeholder must supply first`,
      solution: `orders = [("mango", 4), ("durian", 1), ("mango", 3), ("mangosteen", 2), ("mango", 2)]
counts, units = {}, {}
for product, n in orders:
    counts[product] = counts.get(product, 0) + 1
    units[product] = units.get(product, 0) + n
print("order counts:", counts)
print("units totals: ", units)
print("most orders: mango (3 of 5)   most units: mango (9)")
print("but if durian sold for 10x, the revenue question flips -- always name the question first")`,
      expectedOutput: `order counts: {'mango': 3, 'durian': 1, 'mangosteen': 1}
units totals:  {'mango': 9, 'durian': 1, 'mangosteen': 2}
most orders: mango (3 of 5)   most units: mango (9)
but if durian sold for 10x, the revenue question flips -- always name the question first`,
      concepts: ["question first", "order counts vs unit totals", "dict counting"],
    },
    {
      id: "da-b2",
      tier: "beginner",
      title: "Name the kind on sight",
      prompt:
        "Classify each request into descriptive, diagnostic, predictive, or prescriptive — and name the ONE input still missing before anyone should promise anything: (a) \"How many refunds did we issue last month?\" (b) \"Why did refunds double in November?\" (c) \"Will refunds stay high through the holidays?\" (d) \"Should we change the refund policy or the packaging supplier?\"",
      hint: "Past-tense count, why + event, will + future, should + options. The missing input rides on the kind: diagnostic needs a comparison, predictive needs assumptions, prescriptive needs costs.",
      solution: `(a) Descriptive — a count. Missing: the population and window (all orders? which month definition?).
(b) Diagnostic — 'why' plus a target event. Missing: a comparison set (what SHOULD November look like — last year? the plan?).
(c) Predictive — future tense. Missing: named assumptions (will return rates follow last year's holiday pattern? any policy changes?).
(d) Prescriptive — two options with costs. Missing: the cost table for each option and the decision's owner/deadline.

The pattern: each kind's missing input is exactly what the next rung up needs — descriptive data, diagnostic comparisons, predictive assumptions, prescriptive costs.`,
      concepts: ["four kinds of analysis", "kind-gap", "requirements"],
    },
    {
      id: "da-b3",
      tier: "beginner",
      title: "Definition C: the loyal tier",
      prompt:
        "The activity log from the lesson: ada 5 days, bo 1, cy 3, dee 0, eli 1, fay 2. The team has pinned definition A (2+ active days = 3 users) and B (any active day = 5 users). Now pin definition C — 'loyal' means 3 or more active days — and compute it. Print the count and the user list, then one sentence on why C is not 'a better version' of A but a different metric with a different owner.",
      hint: "One line of filtering changes: d >= 3. The sentence: loyalty programs vs habit dashboards have different stakeholders.",
      starter: `week = [("ada", 5), ("bo", 1), ("cy", 3), ("dee", 0), ("eli", 1), ("fay", 2)]
loyal = []
# TODO: filter for 3+ active days
# TODO: print count and list, then the 'different owner' sentence`,
      solution: `week = [("ada", 5), ("bo", 1), ("cy", 3), ("dee", 0), ("eli", 1), ("fay", 2)]
loyal = [u for u, d in week if d >= 3]
print(f"definition C (3+ active days): {len(loyal)} users -> {loyal}")
print("C is not a better A: it answers the loyalty-program question,")
print("while A answers the habit-dashboard question -- different metrics, different owners.")`,
      expectedOutput: `definition C (3+ active days): 2 users -> ['ada', 'cy']
C is not a better A: it answers the loyalty-program question,
while A answers the habit-dashboard question -- different metrics, different owners.`,
      concepts: ["operationalization", "definition card", "metric ownership"],
    },
    {
      id: "da-b4",
      tier: "beginner",
      title: "The mock answer for a new question",
      prompt:
        "The owner asks: \"are our regulars worth the loyalty discount?\" Write the mock answer table — unit of analysis first, then 2–3 rows of clearly-invented numbers with the 3–4 columns the owner would need to decide. Then list each column as a data requirement, marking any that today's till system cannot supply. (No code needed; structure is the deliverable.)",
      hint: "One row per customer cohort (regulars vs non-regulars) or per customer? The columns probably need revenue AND discount cost — margin, not revenue, decides.",
      solution: `UNIT OF ANALYSIS: one row per customer group (regulars vs non-regulars), per month.

MOCK ANSWER -- numbers invented:
  group        avg monthly spend   discount cost   margin/customer   call
  regulars     $86                 $6              $19              KEEP
  others       $41                 $0              $12              --

DATA REQUIREMENTS:
  avg monthly spend  -> needs per-customer purchase history with timestamps
  discount cost      -> needs discount redemptions linked to customers (till currently records neither) <-- GAP
  margin/customer    -> needs cost of goods per product (exists in the supplier file)
  call               -> needs the owner's thresholds BEFORE the numbers (a conversation, today)

The gap is the finding: the till cannot link discounts to customers, so the question
cannot be answered with current data -- discovered here in five minutes, not on delivery day.`,
      concepts: ["mock answer table", "unit of analysis", "data requirements"],
    },
    // ------------------------------------------------------------ intermediate
    {
      id: "da-i1",
      tier: "intermediate",
      title: "Four moves on a soft week",
      prompt:
        "A softer week arrives at the stall: Mon–Sun = [355, 340, 361, 348, 590, 744, 689] dollars. Run three of the four moves yourself: (1) COMPARE total vs the lesson's wk1 ($3,683); (2) SEGMENT into weekday and weekend per-day averages with the multiple; (3) TREND as day-over-day percentage changes; (4) BENCHMARK the week's per-day average against the market norm $560/day. Print all four, labeled.",
      hint: "Reuse the lesson's pattern — but this week has only ONE array, so the compare is vs a constant total and the trend is day-over-day within the week (zip the array with itself, offset by one).",
      starter: `wk = [355, 340, 361, 348, 590, 744, 689]
wk1_total = 3683
market = 560
# TODO 1: total vs wk1_total, as a signed percentage
# TODO 2: weekday (first 5) vs weekend (last 2) per-day averages, and the multiple
# TODO 3: day-over-day changes within the week
# TODO 4: per-day average vs market`,
      solution: `wk = [355, 340, 361, 348, 590, 744, 689]
wk1_total = 3683
market = 560
print(f"total: \${sum(wk):,}")
wd, we = sum(wk[:5]), sum(wk[5:])
print(f"weekday per-day: \${wd / 5:.0f}   weekend per-day: \${we / 2:.0f}   weekend {we / 2 / (wd / 5):.1f}x")
print("day-over-day:", " ".join(f"{(b - a) / a:+.0%}" for a, b in zip(wk, wk[1:])))
print(f"vs market norm $560/day: overall \${(wd + we) / 7:.0f} -> {(wd + we) / 7 / 560 - 1:+.0%}")`,
      expectedOutput: `total: $3,427
weekday per-day: $399   weekend per-day: $716   weekend 1.8x
day-over-day: -4% +6% -4% +70% +26% -7%
vs market norm $560/day: overall $490 -> -13%`,
      concepts: ["compare", "segment with normalization", "trend", "benchmark"],
    },
    {
      id: "da-i2",
      tier: "intermediate",
      title: "Spot the definition break",
      prompt:
        "A dashboard's 'engaged users' series reads, by month: 4,010 / 4,150 / 3,980 / 5,870 / 6,010 / 5,940. Unbeknownst to you, on April 1 the definition changed from 'visited 2+ days this week' (weekly users summed monthly) to 'opened any notification'. (a) Which numbers belong to which metric? (b) What is the only honest thing to do with this series? (c) The growth lead quotes '+49% in April'. Write the two-sentence correction.",
      hint: "The break is where the level jumps with no operational story: ~4,000-world to ~5,900-world. Two metrics cannot be differenced any more than two rulers with different inch sizes.",
      solution: `(a) Jan-Mar (4,010 / 4,150 / 3,980) are the 2+ day metric's world; Apr-Jun (5,870 / 6,010 / 5,940) are the any-notification metric's world. The 4,000-to-5,900 jump is a DEFINITION, not growth.
(b) Split the series at April 1, mark the break on every chart, and never compute a change across it. Within-April comparisons need the old definition recomputed (if the raw data allows) or a restated baseline.
(c) "The +49% compares two different metrics: through March we counted users visiting 2+ days; from April we count anyone opening a notification. Under the old definition April's change is unknown from this series -- I can recompute it from raw logs if the visit data still exists."`,
      concepts: ["definition break", "series comparability", "honest correction"],
    },
    {
      id: "da-i3",
      tier: "intermediate",
      title: "Two more slices, worse glitter",
      prompt:
        "Back on the do-nothing kitchen sink (seed 12, both weeks drawn from 22–38), add two slices: 'even-index days' (indices 0, 2, 4, …) and 'big days' — days whose BEFORE value exceeded 30. Print the full slice table (all six lesson slices plus your two) and the new biggest 'effect'. Then answer in comments: why is 'big days' qualitatively worse luck than 'odd-index days', even if its number were smaller?",
      hint: "The even-index slice is arbitrary-but-fair luck. The big-days slice SELECTS on the outcome's before-value — regression toward the mean guarantees those days fall, change or no change. Selection on outcome manufactures the effect; luck merely decorates it.",
      starter: `import random
random.seed(12)
before = [random.randint(22, 38) for _ in range(14)]
after = [random.randint(22, 38) for _ in range(14)]
slices = {
    "all 14 days": list(range(14)),
    "first half": list(range(7)),
    "second half": list(range(7, 14)),
    "weekday days": [0, 1, 2, 3, 4, 7, 8, 9, 10, 11],
    "weekend days": [5, 6, 12, 13],
    "odd-index days": list(range(1, 14, 2)),
    # TODO: add even-index days and big days (>30 before)
}
# TODO: print the table and the biggest |lift|, then answer the question in comments`,
      solution: `import random
random.seed(12)
before = [random.randint(22, 38) for _ in range(14)]
after = [random.randint(22, 38) for _ in range(14)]
extra = {
    "even-index days": list(range(0, 14, 2)),
    "big days (>30 before)": [j for j in range(14) if before[j] > 30],
}
slices = {
    "all 14 days": list(range(14)),
    "first half": list(range(7)),
    "second half": list(range(7, 14)),
    "weekday days": [0, 1, 2, 3, 4, 7, 8, 9, 10, 11],
    "weekend days": [5, 6, 12, 13],
    "odd-index days": list(range(1, 14, 2)),
    **extra,
}
best_name, best_lift = "", 0.0
for name, idx in slices.items():
    b = sum(before[j] for j in idx) / len(idx)
    a = sum(after[j] for j in idx) / len(idx)
    lift = (a - b) / b
    if abs(lift) > abs(best_lift):
        best_name, best_lift = name, lift
    print(f"{name:20s} {b:7.1f} {a:7.1f} {lift:+8.1%}")
print(f"new biggest 'effect': {best_name} at {best_lift:+.1%}")
# 'big days' is worse than luck: it SELECTS on the before-value, so regression
# toward the mean guarantees a fall -- the effect is manufactured by the slicing
# rule itself, and no amount of fresh data removes it while the rule stays.`,
      expectedOutput: `all 14 days             30.9    28.9    -6.7%
first half              31.4    29.6    -5.9%
second half             30.4    28.1    -7.5%
weekday days            32.9    30.8    -6.4%
weekend days            26.0    24.0    -7.7%
odd-index days          30.7    27.3   -11.2%
even-index days         31.1    30.4    -2.3%
big days (>30 before)    35.4    30.6   -13.7%
new biggest 'effect': big days (>30 before) at -13.7%`,
      concepts: ["multiple comparisons", "regression toward the mean", "selection on outcome"],
    },
    {
      id: "da-i4",
      tier: "intermediate",
      title: "The ladder, on a real first-week ask",
      prompt:
        "Your first week on the job. The head of operations says: \"Our support tickets feel out of control — can you look into it?\" Run the full question ladder in writing: (1) the broad ask verbatim; (2) two candidate decision links, with the different data each would demand; (3) for the stronger decision, a measurable form; (4) the answerable form with all four pins (metric / comparison / window / population); (5) the first move you would run (compare, segment, trend, or benchmark) and why.",
      hint: "'Feels out of control' hides at least three questions: is volume up (trend), are we slow (benchmark), or is one product generating them (segment)? The decision link decides which.",
      solution: `1. BROAD ASK: "Support tickets feel out of control -- can you look into it?"
2. DECISION LINKS:
   (a) "Hire two agents or not by Dec 15" -> needs volume/workload per agent, trending
   (b) "Spend a fix-cycle on the noisiest product or not" -> needs tickets by product, segmented
   The stronger link for a first analysis is (a): hiring is the live decision, and (b)'s data (product tagging) turns out to be unreliably recorded -- itself a finding.
3. MEASURABLE FORM: "Has workload per support agent risen over the last quarter, and is it above the level at which quality slipped last time?"
4. ANSWERABLE FORM: metric = resolved-ticket-equivalents per agent per week (pinned card: numerator resolved tickets weighted by handle time; denominator scheduled agent-days); comparison = this quarter vs last, and vs the Q1 overload level; window = rolling 13 weeks; population = all channels, weekend shifts included.
5. FIRST MOVE: TREND (week-over-week per agent) -- because "out of control" is a claim about direction over time, and the topline trend either confirms the feeling or reframes the whole conversation. Segment (by channel) comes second, declared in the plan.`,
      concepts: ["question ladder", "decision link", "answerable form", "choosing the first move"],
    },
    // ---------------------------------------------------------------- advanced
    {
      id: "da-a1",
      tier: "advanced",
      title: "The Fermi check, priced",
      prompt:
        "The stall's staff-room coffee bill is under review. Before seeing the receipts, build a Fermi estimate from first principles (3 staff × 2 coffees × $4.50 × 5 days), print it, then print the actual week's total from the receipts [27.5, 24.0, 31.5, 22.0, 29.5, 84.0, 78.5], and the gap as a percentage of actual. Finally, write the printed verdict: what does a 55% gap let you conclude, and what does it protect against?",
      hint: "Sum the receipts for actual. The verdict: the Fermi misses by 55% but sits in the same order of magnitude — the weekend receipts (84.0, 78.5) are the story the guess missed, and a computed answer 10x off would never have survived the check.",
      starter: `guess = 3 * 2 * 4.5 * 5
receipts = [27.5, 24.0, 31.5, 22.0, 29.5, 84.0, 78.5]
# TODO: print guess with its recipe
# TODO: print actual total, the gap as % of actual
# TODO: print the verdict -- what the check protects against`,
      solution: `# guess from first principles: 3 staff x 2 coffees x $4.50 x 5 days
guess = 3 * 2 * 4.5 * 5
receipts = [27.5, 24.0, 31.5, 22.0, 29.5, 84.0, 78.5]
actual = sum(receipts)
print(f"Fermi guess: 3 staff x 2 coffees x $4.50 x 5 days = \${guess:.2f}")
print(f"actual week: \${actual:.2f}")
print(f"guess within {abs(guess - actual) / actual:.0%} of actual -- good enough to smell a typo")
print("a Fermi check catches order-of-magnitude errors before anyone else sees them")`,
      expectedOutput: `Fermi guess: 3 staff x 2 coffees x $4.50 x 5 days = $135.00
actual week: $297.00
guess within 55% of actual -- good enough to smell a typo
a Fermi check catches order-of-magnitude errors before anyone else sees them`,
      concepts: ["Fermi estimate", "order-of-magnitude check", "sanity before publication"],
    },
    {
      id: "da-a2",
      tier: "advanced",
      title: "Write the pre-registered plan",
      prompt:
        "The company will change its checkout flow on Dec 1, and you have been asked to 'measure whether it worked'. Write the complete ten-minute analysis plan — all five elements from the lesson — for this question. Then add the sixth line the lesson implies but never states: what you will say if the primary comparison lands inside the noise band.",
      hint: "The five: question+decision, pinned metric card, the one primary comparison, declared subgroups (with a count), decision rule with thresholds. The sixth: the pre-written 'no detectable change' sentence — the hardest and most valuable line in the plan.",
      solution: `ANALYSIS PLAN -- checkout flow change (Dec 1)
1. QUESTION + DECISION: Did the new checkout raise completed purchases?
   Decision: roll out to all users on Dec 21, or revert. Owner: VP Product.
2. METRIC (card): checkout completion rate = completed purchases / checkout
   sessions started; rolling 7-day window; all platforms; excl. internal test accounts.
3. PRIMARY COMPARISON (the one we promised): 14 days before vs 14 days after,
   topline, read first, reported even if boring.
4. DECLARED SUBGROUPS (2, fixed now): platform (mobile/desktop) and
   returning-vs-new customer. Any other slice the data suggests is filed as a
   hypothesis for January, not a finding for this readout.
5. DECISION RULE: +1.0pp or better = roll out; within +/-1.0pp = "no detectable
   change" said in exactly those words; worse = revert. Guardrails: support
   contacts and refund rate must not worsen by more than 0.3pp.
6. THE NOISE SENTENCE, pre-written: "The change is within the range normal
   week-to-week wobble produces; we cannot claim an effect, and rolling out on
   this evidence would be deciding by coin flip -- recommend either a longer
   run or a reverting decision made on cost grounds, not on this number."`,
      concepts: ["analysis plan", "pre-registration", "declared subgroups", "decision rule", "the noise sentence"],
    },
    {
      id: "da-a3",
      tier: "advanced",
      title: "Four requests, four kinds, one budget",
      prompt:
        "You have one analyst-week of budget. Four requests arrive: (a) a monthly board pack of KPIs; (b) 'why did enterprise sign-ups stall in Q3?'; (c) 'will the holiday campaign hit target?'; (d) 'which two of our five markets should get the extra headcount?'. For each: name the kind, estimate the honest cost (S for hours, M for days, L for weeks), and rank them for the week. Then justify the ranking in three sentences — what gets declined or descoped, and what you say to the requester of the biggest ask.",
      hint: "Costs climb with the rung: descriptive S, diagnostic M (comparison sets), predictive M–L (assumptions + model), prescriptive L (predictions + costs + options). The ranking is not just by cost — the board pack is contractual, and the prescriptive ask probably cannot be done in a week at all.",
      solution: `(a) Board KPI pack: DESCRIPTIVE, S. Mostly refresh; definitions already pinned (da-04 cards).
(b) Enterprise stall: DIAGNOSTIC, M. Needs a comparison set (SME vs enterprise, Q3 vs Q3-last-year) and hypothesis discipline.
(c) Campaign forecast: PREDICTIVE, M-L. Needs drivers from prior campaigns, named assumptions, uncertainty priced.
(d) Headcount across markets: PRESCRIPTIVE, L. Consumes predictions of each market's trajectory PLUS a cost model PLUS the decision rules -- a week buys a scoped-down descriptive comparison, not the decision.

RANKING: (a) first (contractual, cheap, done by Wednesday); (b) second (the live
operational question, and its findings feed everything else); (c) descoped to
"directional read with named assumptions" if time remains; (d) declined as stated.

Justification: the budget goes first to what is both binding and deliverable (a),
then to the question whose answer changes near-term operations (b). (c) can be
delivered honestly only with its assumptions on the table, which the requester
must sign off in advance. (d) as asked is a multi-week prescriptive engagement --
the honest reply is: "One week buys you an honest descriptive comparison of the
five markets plus a scoped plan for the prescriptive work; the headcount decision
deserves the full engagement, not a week's costume of it."`,
      concepts: ["kind pricing", "descoping honestly", "prescriptive scoping", "stakeholder communication"],
    },
    {
      id: "da-a4",
      tier: "advanced",
      title: "The metric definition card, as a program",
      prompt:
        "Write a small program that PRINTS a complete metric definition card for 'weekend stall revenue per open day' — all four pins, each with its justification, plus the one-sentence explanation a stranger could be told. Then extend it: add a second card for the SAME metric under a festival-week rule change (window becomes 'festival week only'), and print a warning line naming the definition break the two cards would create if both fed one dashboard.",
      hint: "Model each card as a dict with the four pins + owner. The warning: same metric NAME, different window = a definition break; any trend crossing it is fiction (da-04's law).",
      starter: `def card(name, num, den, win, pop):
    # TODO: print a card with all four pins
    ...
# card 1: the regular definition
# card 2: the festival-week variant
# TODO: print the definition-break warning`,
      solution: `def card(name, num, den, win, pop):
    print(f"METRIC: {name}")
    print(f"  numerator   : {num}")
    print(f"  denominator : {den}")
    print(f"  window      : {win}")
    print(f"  population  : {pop}")

card(
    "Weekend stall revenue per open day",
    "dollars taken at the stall, Sat + Sun",
    "number of days the stall actually opened, Sat + Sun",
    "rolling 4 weeks, refreshed Monday 9am",
    "the riverside stall only (market stall excluded)",
)
print()
card(
    "Weekend stall revenue per open day (festival rule)",
    "dollars taken at the stall, Sat + Sun",
    "number of days the stall actually opened, Sat + Sun",
    "festival week only (marked on every chart)",
    "the riverside stall only (market stall excluded)",
)
print()
print("WARNING: same metric name, two windows -- a definition break.")
print("Any trend crossing the festival week is fiction until the two series are split.")`,
      expectedOutput: `METRIC: Weekend stall revenue per open day
  numerator   : dollars taken at the stall, Sat + Sun
  denominator : number of days the stall actually opened, Sat + Sun
  window      : rolling 4 weeks, refreshed Monday 9am
  population  : the riverside stall only (market stall excluded)

METRIC: Weekend stall revenue per open day (festival rule)
  numerator   : dollars taken at the stall, Sat + Sun
  denominator : number of days the stall actually opened, Sat + Sun
  window      : festival week only (marked on every chart)
  population  : the riverside stall only (market stall excluded)

WARNING: same metric name, two windows -- a definition break.
Any trend crossing the festival week is fiction until the two series are split.`,
      concepts: ["metric definition card", "definition break", "reproducible metrics"],
    },
  ],

  assessment: [
    {
      id: "da-as-1",
      prompt: "Where does every honest analysis begin?",
      options: [
        { text: "With the data — understanding what you have is always step one", correct: false, feedback: "Understanding the data matters, but something chose WHICH data to look at. That something came first." },
        { text: "With a decision that someone owes, plus its deadline — the data is downstream of the question", correct: true, feedback: "The decision link is the ladder's anchor: it determines which measurable question is worth answering at all." },
        { text: "With a hypothesis, since science begins there", correct: false, feedback: "Hypotheses come after the question is sharpened — and da-06 shows what happens when they skip the queue." },
        { text: "With the tools — pick the right library and the question reveals itself", correct: false, feedback: "This is the chart-chooses-the-question trap with extra steps." },
      ],
      explanation: "Analysis starts at a decision with a deadline. Everything else — metric, comparison, data, tool — is chosen to serve it, and the discipline of writing it down first is what keeps the work answerable.",
    },
    {
      id: "da-as-2",
      prompt: "\"Why did March churn spike?\" is which kind of analysis, and what does it need before promising anything?",
      options: [
        { text: "Descriptive; it needs only clean churn counts", correct: false, feedback: "'Why' is the diagnostic tell — a count alone cannot answer it." },
        { text: "Diagnostic; it needs a comparison set — what March should have looked like, and by whose standard", correct: true, feedback: "Diagnosis is comparison plus candidate cause: last year's March, the plan, or a matched period — chosen deliberately, not by default." },
        { text: "Predictive; it needs a model of churn", correct: false, feedback: "A model may come later; the ask is about a past event's cause." },
        { text: "Prescriptive; it needs a decision owner", correct: false, feedback: "A decision may follow, but the request as stated is a why-question." },
      ],
      explanation: "The English names the kind: 'why' + target event = diagnostic, and diagnosis without a reference is just a description of the spike with a question mark on it.",
    },
    {
      id: "da-as-3",
      prompt: "The question is \"do weekend days outsell weekdays at the stand?\" What is the unit of analysis, and why does the choice matter?",
      options: [
        { text: "An order — maximum detail preserves every option", correct: false, feedback: "Detail is not the standard; the question's comparison is day-type to day-type." },
        { text: "A day — because the comparison is between kinds of days, and every number's meaning hangs on the row", correct: true, feedback: "The row is chosen by the question: day-level rows make the weekend/weekday comparison direct and honest." },
        { text: "A week — weeks contain both day types", correct: false, feedback: "Week-level rows can DERIVE the answer, but the question's natural unit is the day; aggregating first blurs what the ask is about." },
        { text: "The stall — the question is about the stand overall", correct: false, feedback: "One row cannot support a comparison at all." },
      ],
      explanation: "Unit of analysis is the first structural decision, chosen by the question's comparison — get it wrong and no downstream cleverness can repair the numbers' meaning.",
    },
    {
      id: "da-as-4",
      prompt: "One event log, six users. Definition A (2+ active days) counts 3; definition B (any active day) counts 5. What is true?",
      options: [
        { text: "Definition B is more accurate because it captures more activity", correct: false, feedback: "'More accurate' assumes there is one true 'active' — the lesson's whole point is that there isn't." },
        { text: "Both are correct answers to different questions; the choice is a business decision about what attention means, to be pinned and owned", correct: true, feedback: "3 vs 5 from identical data: the definition IS the number, and definitions belong to stakeholders, not to analysts' private taste." },
        { text: "The two numbers should be averaged for reporting", correct: false, feedback: "Averaging two definitions manufactures a third that answers nobody's question." },
        { text: "Definition A is correct because it is stricter", correct: false, feedback: "Stricter is not truer — habit-dashboards and reach-dashboards want different things." },
      ],
      explanation: "Operationalization is a visible choice, not a hidden one: pin the four parts, get the definition owned, and the 3-vs-5 ambiguity becomes two honest metrics instead of one disputed number.",
    },
    {
      id: "da-as-5",
      prompt: "Which move answers \"is $534/day GOOD for this stall?\", and what does that move need?",
      options: [
        { text: "COMPARE — put $534 next to last week's total", correct: false, feedback: "Compare answers 'is this different?', not 'is this good?'" },
        { text: "BENCHMARK — and it needs an external norm whose source the room will accept, like the market average", correct: true, feedback: "Goodness requires a standard outside the stall's own history; the benchmark is only as strong as its source's credibility." },
        { text: "TREND — watch $534 move over time", correct: false, feedback: "A trend shows direction, not quality against a standard." },
        { text: "SEGMENT — split $534 into weekday and weekend days", correct: false, feedback: "Segmentation explains WHERE the revenue lives, not whether the level is good." },
      ],
      explanation: "Benchmark is the only move that imports an external standard — which is also its fragility: dispute the norm and the analysis becomes an argument about the norm.",
    },
    {
      id: "da-as-6",
      prompt: "A do-nothing change, sliced six ways, shows a biggest 'effect' of −11.2% on odd-index days. What is the honest report?",
      options: [
        { text: "\"The change hurt odd-index days by 11%\" — the number is real, so report it", correct: false, feedback: "The number is real and the finding is not: it was found by slicing, on data that has no effect in it by construction." },
        { text: "\"No detectable effect on the topline; one subgroup shows a pattern worth a fresh, pre-planned test\" — the topline read first, the slice labeled exploratory", correct: true, feedback: "The topline was the promised comparison; the glitter is a hypothesis for new data, reported as exactly that." },
        { text: "\"The change did nothing\" — full stop, ignore all subgroups", correct: false, feedback: "Too far the other way: the subgroup pattern is information — it motivates a test. Honest analysis neither headlines nor hides it." },
        { text: "\"Results are mixed\" — the safest phrasing for mixed slices", correct: false, feedback: "'Mixed' is the weasel word da-06 exists to retire; the honest structure names what was promised, what was found, and what it counts as." },
      ],
      explanation: "The kitchen sink manufactures glitter, and the cure is order: read the promised comparison first, label post-hoc slices as exploratory, and let a fresh test decide whether the glitter was anything.",
    },
    {
      id: "da-as-7",
      prompt: "What does a ten-minute analysis plan contain, and what does each element protect against?",
      options: [
        { text: "The question and decision, the pinned metric, the one primary comparison, declared subgroups, and the decision rule — protecting against scope drift, silent definition changes, and post-hoc glitter", correct: true, feedback: "Each element pre-decides something that is otherwise decided FOR you by whatever the data happens to show." },
        { text: "The chart types, color palette, and delivery date", correct: false, feedback: "Presentation logistics — none of them protect the analysis's honesty." },
        { text: "The expected findings, so the team can check the analysis against them", correct: false, feedback: "Writing answers first is bias with a schedule; the plan fixes questions, never answers." },
        { text: "A list of every field in the database, for completeness", correct: false, feedback: "That is a data inventory — the opposite of the plan's discipline of declaring what you will NOT look at." },
      ],
      explanation: "The plan is pre-registration in business size: five lines that decide the question's discipline while the glitter is still hypothetical — the cheapest fraud protection in the trade.",
    },
    {
      id: "da-as-8",
      prompt: "Your computed monthly revenue is $2.1M; a two-minute Fermi estimate says ~$200k. What is the honest next step?",
      options: [
        { text: "Publish $2.1M — it came from the real data, and estimates are not evidence", correct: false, feedback: "Computation verifies arithmetic, not units. A 10x gap is exactly what Fermi checks exist to catch." },
        { text: "Treat the gap as a fire alarm: audit the computation's units, joins and filters BEFORE the number leaves your desk — one of the two numbers is wrong by an order of magnitude", correct: true, feedback: "Maybe the estimate's assumptions are off; maybe the query double-counts. The check's job is to force the question while it is still cheap." },
        { text: "Publish both numbers with a caveat", correct: false, feedback: "Outsourcing a 10x discrepancy to the audience is the opposite of the analyst's contract." },
        { text: "Rerun the query — if it prints $2.1M again, it is verified", correct: false, feedback: "Deterministic code repeats its own errors perfectly; rerunning verifies the arithmetic, not the reality." },
      ],
      explanation: "The Fermi check is the fifth move nobody assigns: not to be right, but to be in the same order of magnitude — and to make the 10x error yours to find, not the meeting's.",
    },
  ],

  project: {
    title: "The Question Brief",
    brief:
      "Turn a real, vague stakeholder request into the complete front-half work product: a question brief that any analyst could pick up cold. Given the ask \"Are people happy with our new delivery schedule?\", you will write ONE small program that prints the whole discipline — the sharpened question with its decision link, the mock answer table with its invented numbers, the pinned metric card, the four-move plan with the primary comparison declared, and the pre-written noise sentence for the outcome nobody wants. This is the exact artifact senior analysts produce before touching data, and it is the difference between an analysis that starts with intent and one that starts with a shrug: everything downstream of this brief — the collection (Part B), the cleaning (Part C), the exploration (Part E) — inherits its decisions.",
    requirements: [
      "The program prints the stakeholder's ask verbatim, then the decision link with its deadline",
      "A sharpened data question in answerable form: metric, comparison, window, population all named",
      "A mock answer table with 2+ rows of clearly-labeled invented numbers and a decision vocabulary the stakeholder set",
      "A metric definition card with all four pins printed",
      "An analysis plan: the ONE primary comparison declared, the subgroups allowed (with a count), and the decision rule with thresholds",
      "The pre-written noise sentence: exactly what you will say if the result lands inside the wobble",
    ],
    steps: [
      "Write the brief's header: the ask verbatim and the decision link ('keep, tweak or revert the schedule on Nov 30') with its owner.",
      "Sharpen into a data question: on-time rate after the Oct 6 change — metric, comparison, window, population, each printed on its own labeled line.",
      "Print the mock answer table: two or three rows (per week, say) with invented on-time rates and a decision vocabulary (KEEP / TWEAK / REVERT) agreed in advance.",
      "Print the metric card: on-time rate = on-time orders ÷ delivered orders, weekly, all zones — with a one-line justification for the denominator choice.",
      "Print the plan: primary comparison = 4 weeks before vs after, topline first; subgroups = 2 declared (zone, vehicle type); decision rule = ±2pp bands.",
      "Print the noise sentence, word for word, in quotes: what you will say if the change is inside ±2pp — agreed BEFORE anyone is disappointed.",
      "Run it, read the whole brief top to bottom, and check: could a stranger reproduce the number from this document alone? If not, the missing pin is the deliverable.",
    ],
    starter: `# THE QUESTION BRIEF -- everything before the data
ask = "Are people happy with our new delivery schedule?"
brief = {
    # fill in every line; invent nothing you cannot defend
    "decision": "...",
    "question": "...",
    "metric": "...",
    "plan": "...",
    "honesty": "...",
}
print("STAKEHOLDER ASK:", ask)
print()
for k, v in brief.items():
    print(f"{k:9s}: {v}")
# TODO: extend with the mock answer table, the full metric card,
#       the declared subgroups, and the decision-rule thresholds`,
    concepts: [
      "question ladder",
      "mock answer table",
      "metric definition card",
      "analysis plan",
      "the noise sentence",
    ],
    extension:
      "Take a vague ask from YOUR world (a job, a hobby, a side project) and produce its complete question brief — same program, new content. The discipline transfers only when you have run it on a question you actually care about; the fruit stand is practice, the extension is the skill.",
  },
};
