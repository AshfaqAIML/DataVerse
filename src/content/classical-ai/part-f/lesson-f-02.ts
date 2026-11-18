/**
 * Lesson f-02 — extracted authoring unit (see agent-ctx/CLASSICAL-AUTHORING.md).
 */
import type { ClassicalLesson } from "@/lib/classicalai/types";

export const LESSON_F_02: ClassicalLesson = {

  slug: "f-02",
  title: "Forward Chaining: Rete and Conflict Resolution",
  minutes: 35,
  summary:
    "Data-driven reasoning: match rules against working memory, decide what fires, repeat — with the Rete speed-up idea.",
  kind: "coding",
  objectives: [
    "Trace the recognize-act cycle over a rule base, step by step",
    "Apply conflict-resolution strategies and predict their different firing orders",
    "Implement a forward chainer with explanation of its trace",
    "Explain the Rete idea: incremental matching across cycles",
  ],
  why: "The production system is the architecture that carried AI into industry: MYCIN's therapy advice, XCON's computer configurations, and a thousand business-rule engines since — all of them one loop: match rules against working memory, resolve the conflict set, fire, repeat. The loop's two engineering questions are this lesson: WHO fires when several match (conflict resolution — a design decision with semantic consequences, not an implementation detail), and HOW to keep matching cheap as memory churns (the Rete idea — remember partial matches, re-match only what changed). Every modern rule engine, from Drools to business-process tooling, still answers both questions this lesson teaches.",
  blocks: [
    {
      kind: "text",
      text: "A production system has three parts: **working memory** (the facts, changing), the **rule base** (IF conditions THEN conclusion, static), and the **interpreter** — the loop. One pass of the loop is the recognize-act cycle:",
    },
    {
      kind: "algorithm",
      name: "The recognize-act cycle",
      family: "Production systems",
      problem: "Derive every conclusion the rules support over the current facts, one firing at a time, until quiescence or a goal state.",
      idea:
        "Match: find every rule whose conditions all hold. Resolve: pick one from the conflict set — by strategy. Act: fire it, adding its conclusion to working memory. Repeat: the new fact may license new rules.",
      strategy: [
        "MATCH: evaluate every rule's IF-parts against working memory",
        "collect the conflict set: every fireable rule-instance",
        "RESOLVE: choose by strategy (specificity, recency, priority)",
        "ACT: add the THEN-part; repeat until no rule matches",
      ],
      guarantees: [
        "Terminates when no new conclusions are derivable (quiescence)",
        "The firing ORDER depends on the resolution strategy — and so, sometimes, do the conclusions",
      ],
      useWhen: [
        "Data arrives incrementally and conclusions should follow: monitoring, triage, configuration",
        "Knowledge is naturally rule-shaped and inspected by domain experts",
      ],
      pitfalls: [
        "Rules that retract each other's support can loop — cycle detection is the standard guard",
        "Strategy is semantics: swapping recency for specificity can change what the system concludes",
      ],
    },
    {
      kind: "inferenceChain",
      title: "A forward pass over a triage rule base",
      direction: "forward",
      facts: ["fever", "cough", "body-aches", "recent-travel", "rash"],
      rules: [
        { id: "r1", label: "R1", if: ["fever", "cough"], then: "influenza-likely" },
        { id: "r2", label: "R2", if: ["influenza-likely", "body-aches"], then: "influenza" },
        { id: "r3", label: "R3", if: ["fever", "recent-travel", "rash"], then: "tropical-screen" },
        { id: "r4", label: "R4", if: ["tropical-screen"], then: "order-dengue-test" },
      ],
      derived: ["tropical-screen", "influenza-likely", "influenza", "order-dengue-test"],
      caption:
        "Four rules, five facts, four derivations. R3 fires before R1 in the program below — not by rule number, but by the conflict-resolution strategy's verdict. Read the rule list under the diagram: every firing is a licensed, inspectable move.",
    },
    {
      kind: "definition",
      term: "Conflict resolution",
      informal:
        "When several rules match, the strategy that chooses: specificity (most conditions matched), recency (facts most recently added), priority (author-declared order).",
      formal: "\\text{fire} = \\arg\\max_{r \\in \\text{conflict set}} \\text{strategy}(r)",
      why: "The strategy encodes intent — and different strategies license different traces on the SAME rule base. It is the production system's semantics dial.",
    },
    { kind: "heading", text: "The strategy, measured" },
    {
      kind: "pythonImpl",
      title: "A forward chainer with specificity + recency resolution",
      intent:
        "Run the loop with a declared strategy and print each firing — then observe which rule wins the first conflict and why.",
      code: `# forward chaining with specificity + recency conflict resolution
RULES = [
    ("R1", ["fever", "cough"], "influenza-likely"),
    ("R2", ["influenza-likely", "body-aches"], "influenza"),
    ("R3", ["fever", "recent-travel", "rash"], "tropical-screen"),
    ("R4", ["tropical-screen"], "order-dengue-test"),
]
FACTS = ["fever", "cough", "body-aches", "recent-travel", "rash"]

wm = dict.fromkeys(FACTS, 0)        # fact -> arrival order
fired = []
while True:
    matches = [(rid, conds) for rid, conds, _ in RULES
               if all(c in wm for c in conds) and rid not in fired]
    if not matches:
        break
    rid, conds = max(matches, key=lambda m: (len(m[1]), max(wm[c] for c in m[1])))
    _, _, conclusion = next(r for r in RULES if r[0] == rid)
    wm[conclusion] = len(wm)
    fired.append(rid)
    print(f"{rid} fires -> {conclusion}")
print("final working memory:", ", ".join(wm))`,
      output: `R3 fires -> tropical-screen
R1 fires -> influenza-likely
R2 fires -> influenza
R4 fires -> order-dengue-test
final working memory: fever, cough, body-aches, recent-travel, rash, tropical-screen, influenza-likely, influenza, order-dengue-test`,
      walkthrough: [
        "Cycle 1's conflict set is {R1 (2 conditions), R3 (3 conditions)}: SPECIFICITY picks R3 — more conditions matched, the more specific pattern wins.",
        "Cycle 2: R1 now competes with R4 (tropical-screen was just derived): R1's 2 conditions beat R4's 1 — specificity again.",
        "Cycle 3: R2 (conditions now derivable) beats R4 on specificity; cycle 4 fires R4; cycle 5 finds no new matchable rule — quiescence.",
        "The recency tiebreak (max arrival order among a rule's conditions) never had to decide here — specificity settled every conflict. Change R3 to two conditions and recency takes over: the exercise asks you to make that happen.",
        "Nine facts, four firings, one trace — and every line of it is an AUDIT the domain expert can check against their intent. That inspectability, more than the reasoning itself, is what made clinicians trust MYCIN.",
      ],
      project: "The Diagnostic Advisor project's forward engine is this program grown up: retraction, negation, and the WHY/HOW trace of the next lesson.",
    },
    { kind: "heading", text: "The Rete idea: stop re-matching everything" },
    {
      kind: "text",
      text: "The naive loop re-evaluates every rule against every fact every cycle — O(rules × facts) per firing, wasteful when one firing changes one fact. **Rete** (Latin for 'net') observes that most of the match structure survives: a rule testing fever, cough AND body-aches holds a token for 'fever ∧ cough matched' even after the cycle that added body-aches fires something unrelated. The algorithm builds a network of condition nodes, routes facts through it, and remembers the partial matches — so each working-memory change propagates incrementally, touching only the rules whose patterns could care. The payoff was historic: OPS5-era systems ran thousands of rules against thousands of facts in interactive time, and every serious rule engine since implements some Rete descendant.",
    },
    {
      kind: "callout",
      tone: "analogy",
      title: "Rete in one sentence",
      text: "A truth-maintenance subscription service for rule matching: each condition node is a watcher that tells its parent when its pattern gains or loses a witness, so the full 'which rules match' answer is always current — at the cost of memory proportional to the partial matches, never recomputed from scratch. It is AC-3's queue discipline, re-invented for pattern matching: propagate the CHANGE, not the whole state.",
    },
    { kind: "heading", text: "Practice" },
    {
      kind: "exercise",
      id: "f-02-e1",
      exerciseKind: "predict-output",
      prompt:
        "Change R3's conditions to ['fever', 'recent-travel'] (drop the rash requirement — 2 conditions, tied with R1). With specificity tied, recency decides: R1's newest condition is body-aches (arrival 2), R3's is recent-travel (arrival 3). Which rule fires FIRST now? Type the rule id.",
      expectedOutput: "R1",
      solution: "R1",
      explanation:
        "Recency compares the NEWEST condition of each competing rule: R1's newest is body-aches (arrival index 2) versus R3's recent-travel (arrival 3)? Careful — dict.fromkeys assigns 0 to all initial facts! In the program, all five starting facts have arrival 0, so recency ties at 0 and the tiebreak falls to the order in `matches`... the max() with equal keys returns the FIRST maximal element: R1 (listed before R3). Run it and confirm: R1 fires first — by list order, after strategy ties. The lesson: when strategies tie, something still chooses, and knowing WHAT (here: rule-base order, an implicit priority) is the difference between a specified and an accidental system.",
      concepts: ["conflict resolution", "recency", "tie-breaking"],
    },
    {
      kind: "exercise",
      id: "f-02-e2",
      exerciseKind: "trace",
      prompt:
        "Add rule R5: ['influenza-likely'] → 'rest-and-fluids'. Predict the full firing order (with the original R3, three conditions) and the final working memory. Then answer: could ANY strategy fire R5 before R1? Why or why not?",
      solution:
        "Firing order: R3 (3 conds) → R1 (2 conds) → then conflict set {R2 (2 conds), R5 (1 cond)}: specificity picks R2 → R4 (1 cond; R5 also 1 cond — tie! recency: R4's condition tropical-screen arrived after influenza-likely, so R4 wins) → R5. Final memory: the five facts + tropical-screen, influenza-likely, influenza, order-dengue-test, rest-and-fluids. R5 before R1? NO — R5's condition influenza-likely exists only AFTER R1 fires; no strategy can fire a rule whose conditions do not yet hold. Strategy orders the conflict set; it cannot conjure matches. (Strategies with PRIORITY could not help either — priority ranks fireable rules only.)",
      explanation:
        "Two disciplines in one trace: specificity then recency as tie-breaks, and the fundamental constraint — strategies choose among the MATCHED. Data flow still governs what is even possible.",
      concepts: ["conflict resolution", "quiescence", "data flow"],
    },
    {
      kind: "exercise",
      id: "f-02-e3",
      exerciseKind: "concept-check",
      prompt:
        "Your forward chainer will run 5,000 rules against 50,000 facts, with maybe three facts changing per cycle. The naive matcher is too slow. The Rete fix, in one sentence:",
      options: [
        { text: "Batch the rules and evaluate them with vectorized joins", correct: false, feedback: "Faster constants, same complexity class — the waste is re-matching the UNCHANGED 49,997 facts, and no batch fixes that." },
        { text: "Keep the partial matches in a persistent network and propagate only each change — touching only rules whose patterns could be affected", correct: true, feedback: "Correct — the incremental discipline: memory buys speed. Cost: the network's memory footprint and the engineering of invalidation, which is exactly what rule-engine internals are about." },
        { text: "Fire rules in parallel and merge the conclusions", correct: false, feedback: "Parallelism multiplies throughput but keeps the per-cycle full-match cost — and introduces its own conflict-resolution headaches." },
        { text: "Convert the rules to a decision tree", correct: false, feedback: "Rules interact through shared conclusions; trees cannot express the cross-products without exploding." },
      ],
      solution: "Propagate changes, not states: the Rete network's partial-match memory makes each firing cost proportional to what changed.",
      explanation: "The change-propagation idea is everywhere once you see it: AC-3's queue, Rete's network, React's render tree — same shape, different domain.",
      concepts: ["Rete", "incremental matching"],
    },
  ],
  terms: [
    {
      term: "working memory",
      definition: "The production system's fact store — the only mutable state, changed one conclusion at a time by firing rules.",
    },
    {
      term: "conflict set",
      definition: "All rule instances whose conditions hold at a cycle's match phase; the resolution strategy chooses one to fire.",
    },
    {
      term: "quiescence",
      definition: "The loop's natural end: no rule matches and nothing new is derivable — the fixpoint of the rule base over the facts.",
    },
    {
      term: "Rete network",
      definition: "A persistent index of rule conditions holding partial matches, updated incrementally per working-memory change — the production system's performance engine.",
    },
  ],
  mistakes: [
    {
      mistake: "Re-matching every rule every cycle and calling it a day.",
      why: "It works at toy scale and dies at product scale: 5,000 × 50,000 evaluations per firing, most proving nothing new.",
      fix: "Propagate changes (Rete, or its descendants): index conditions, maintain partial matches, update only what a change touches.",
    },
    {
      mistake: "Leaving the conflict-resolution strategy implicit.",
      why: "The trace — and sometimes the conclusions — depend on it; an unspecified strategy means the system's behavior is an accident of implementation order.",
      fix: "Declare the strategy beside the rule base, document the tie-breaks, and test that swapping strategies produces the differences you EXPECT (and no others).",
    },
  ],
  takeaways: [
    "The recognize-act cycle is the whole interpreter: match, resolve, act, repeat — with quiescence as the honest stopping rule.",
    "Conflict resolution is semantics, not plumbing: specificity, recency and priority license different traces on the same rules.",
    "Strategies order the MATCHED; data flow still gates what can fire at all.",
    "Rete's incremental matching is change-propagation — the same discipline as AC-3's queue, applied to pattern indexing.",
    "The firing trace is the audit trail: the feature that made expert systems trustworthy to their domains.",
  ],
  quiz: [
    {
      id: "f-02-q1",
      prompt: "In the traced run, R3 fired before R1 because:",
      options: [
        { text: "R3 is listed after R1 in the rule base", correct: false, feedback: "Rule order never entered — and had it, R1 would have won (listed first)." },
        { text: "R3 matched more conditions: specificity resolution prefers the more specific pattern", correct: true, feedback: "Correct — 3 conditions beat 2; the strategy read 'fever + travel + rash' as the more committed, more specific situation." },
        { text: "R3's conclusion was more urgent", correct: false, feedback: "Urgency is priority resolution's vocabulary; it was not the strategy in force." },
        { text: "R1's conditions were not yet satisfied", correct: false, feedback: "Both matched from cycle 1 — that is what made it a conflict set." },
      ],
      explanation: "Specificity encodes a defensible default: the rule that says more is the rule that knows more about the situation.",
    },
    {
      id: "f-02-q2",
      prompt: "The Rete network's core trade is:",
      options: [
        { text: "Speed for correctness — some matches are missed", correct: false, feedback: "Rete is exact: every match the naive loop finds, the network finds — the results are identical." },
        { text: "Memory for time: partial matches are stored so each change propagates incrementally instead of re-matching wholesale", correct: true, feedback: "Correct — the classic indexing trade, and the reason rule engines are memory-hungry at scale." },
        { text: "Rules for facts — the network converts between them", correct: false, feedback: "It indexes rules' conditions over the fact stream; nothing converts." },
        { text: "Compile time for run time — rules are compiled to machine code", correct: false, feedback: "Some engines DO compile (a different technique); Rete's innovation is the persistent match state." },
      ],
      explanation: "Memory-for-time is Rete's contract; exactness is preserved — a pure performance architecture.",
    },
  ],

};
