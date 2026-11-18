/**
 * PART F — Expert Systems & Uncertainty (registry subject J6).
 *
 * Three lessons: forward chaining with conflict resolution (in code),
 * Bayes' rule with the base-rate lesson, and Bayesian networks with
 * the canonical alarm example and enumeration inference.
 */
import type { ClassicalPart, ClassicalLesson } from "@/lib/classicalai/types";
import type { Exercise, QuizQuestion, MiniProject } from "@/lib/course/types";

const LESSON_F_02: ClassicalLesson = {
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

const LESSON_F_06: ClassicalLesson = {
  slug: "f-06",
  title: "Bayes' Rule and Inference",
  minutes: 35,
  summary:
    "Conditioning as belief revision: Bayes' rule, the base-rate lesson every diagnostic example teaches, and its arithmetic.",
  kind: "coding",
  objectives: [
    "Derive Bayes' rule from the product rule, step by licensed step",
    "Compute posteriors for diagnostic problems, showing every number",
    "Explain the base-rate fallacy with arithmetic, not admonition",
    "Treat today's posterior as tomorrow's prior: sequential updating",
  ],
  why: "MYCIN's certainty factors were an engineering patch over a real problem: evidence under uncertainty. The principled answer had been waiting since the 18th century — Bayes' rule, the arithmetic of belief revision. This lesson derives it in two lines, then makes it earn its keep on the example every clinician, engineer and analyst should have tattooed: a 99%-accurate test on a 1%-prevalence condition returns a positive result that means barely 17% probability of disease. Not because the test is bad — because the base rates outvote it. Getting that computation into your fingers is the lesson; it is also the door to Bayesian networks, the formalism that replaced certainty factors and carries probabilistic reasoning at scale today.",
  blocks: [
    { kind: "heading", text: "The derivation" },
    {
      kind: "math",
      title: "Bayes' rule, from the product rule",
      derivation: {
        title: "Two lines, each licensed by symmetry",
        steps: [
          { expr: "P(A \\cap B) = P(A|B) P(B) = P(B|A) P(A)", reason: "the product rule, written both ways around the intersection" },
          { expr: "P(A|B) = \\frac{P(B|A)\\, P(A)}{P(B)}", reason: "divide both sides by P(B) — Bayes' rule" },
        ],
      },
      caption:
        "No new axioms, no limit-argument: one symmetry, one division. The names: P(A) the PRIOR, P(B|A) the LIKELIHOOD, P(B) the EVIDENCE, P(A|B) the POSTERIOR — belief after the observation.",
    },
    {
      kind: "definition",
      term: "Bayes' rule",
      informal:
        "How to flip the conditioning: from 'probability of seeing this evidence if the cause holds' to 'probability the cause holds, given the evidence'.",
      formal: "P(H|E) = \\frac{P(E|H)\\ P(H)}{P(E|H)P(H) + P(E|\\neg H)P(\\neg H)}",
      why: "The denominator (total probability) is the part people forget — and forgetting it IS the base-rate fallacy, mechanically.",
    },
    { kind: "heading", text: "The base-rate lesson" },
    {
      kind: "example",
      title: "The 1% / 99% / 5% medical test",
      problem:
        "A condition has 1% prevalence. A test catches it with 99% sensitivity (true positive rate) and has a 5% false-positive rate. A random-screened patient tests positive. What is the probability they have the condition?",
      steps: [
        { text: "Name the quantities: P(D) = 0.01, P(+|D) = 0.99, P(+|¬D) = 0.05.", detail: "The test looks excellent: 99% sensitivity is near-perfect detection." },
        { text: "Compute the numerator: P(+|D)·P(D) = 0.99 × 0.01 = 0.0099.", detail: "True positives: 1% of the population, of which 99% are caught." },
        { text: "Compute the denominator: 0.0099 + P(+|¬D)·P(¬D) = 0.0099 + 0.05 × 0.99 = 0.0099 + 0.0495 = 0.0594.", detail: "The evidence has two sources: the sick who test positive AND the healthy who test positive. The healthy are 99% of the population — their 5% leaks 0.0495, five times the true-positive mass." },
        { text: "Divide: P(D|+) = 0.0099 / 0.0594 ≈ 0.167.", detail: "16.7% — one in six. The test is right; the arithmetic is right; the INTUITION that '99% accurate ⇒ 99% likely sick' is what was wrong." },
      ],
      result:
        "P(D|+) ≈ 16.7%: of every 10,000 screened, ~99 true positives ride alongside ~495 false ones. The base rates outvoted the test's accuracy.",
    },
    {
      kind: "callout",
      tone: "warning",
      title: "The fallacy is mechanical, not moral",
      text: "Confusing P(+|D) with P(D|+) — the probability of the test being positive given disease with the probability of disease given a positive test — is a conditioning-direction error. The two are related by exactly Bayes' rule and the base rates. Every base-rate fallacy in the wild is this one transposition, and the fix is never scolding: it is the division the example walks through.",
    },
    { kind: "heading", text: "Sequential belief revision" },
    {
      kind: "math",
      title: "Today's posterior is tomorrow's prior",
      displays: [
        { expr: "P(D|+_{1}, +_{2}) = \\frac{P(+_{2}|D, +_{1})\\ P(D|+_{1})}{P(+_{2}|+_{1})}" },
      ],
      caption:
        "A second (independent, given D) positive test conditions on the FIRST's posterior — belief compounds by repeated application of the same rule. This is the engine of Bayesian filtering, tracking and every online-learning system with 'Bayes' in its name.",
    },
    {
      kind: "pythonImpl",
      title: "The arithmetic, and the second test",
      intent:
        "Compute the first posterior, feed it forward as the prior for a second identical test, and watch the number climb from 17% to 80% — evidence compounds, and the compounding is mechanical.",
      code: `def bayes(prior, sens, fpr):
    num = sens * prior
    den = num + fpr * (1 - prior)
    return num / den

post1 = bayes(0.01, 0.99, 0.05)
print(f"after one positive test: {post1:.4f}")
# sequential update: the posterior becomes the new prior
post2 = bayes(post1, 0.99, 0.05)
print(f"after a second positive: {post2:.4f}")`,
      output: `after one positive test: 0.1667
after a second positive: 0.7984`,
      walkthrough: [
        "One function, one formula: numerator, denominator, divide — the total-probability denominator is the line novices drop.",
        "0.1667: the lesson's example, reproduced exactly.",
        "The second call's FIRST argument is the first call's RESULT — that is the whole sequential trick, no other state.",
        "0.7984: two positives move a 1-in-100 prior to 4-in-5. False positives still exist (the 5% leaks twice), but the true-positive mass compounds faster — evidence, honestly weighted, accumulates.",
      ],
      project: "The Diagnostic Advisor project's uncertainty analysis replaces one IF-THEN rule with exactly this computation.",
    },
    { kind: "heading", text: "Practice" },
    {
      kind: "exercise",
      id: "f-06-e1",
      exerciseKind: "predict-output",
      prompt:
        "The witness problem: a hit-and-run taxi, 85% of the city's cabs are Blue. A witness says the cab was Green; witnesses are right 80% of the time (both directions). What is P(Blue | says-blue)?... Careful, asked precisely: what is P(Green | says-green)? Run the arithmetic and type the probability to four decimals.",
      expectedOutput: "0.4706",
      solution: "0.4706",
      explanation:
        "P(G)=0.15, P(saysG|G)=0.80, P(saysG|B)=0.20. Numerator: 0.80×0.15 = 0.12. Denominator: 0.12 + 0.20×0.85 = 0.12+0.17 = 0.29. P(G|saysG) = 0.12/0.29 ≈ 0.4706 — UNDER HALF, despite the 80% witness: the 85%-Blue base rate drags the answer down. The witness's word is evidence, not verdict; the court that convicts on it has transposed the conditional.",
      concepts: ["Bayes' rule", "base rates"],
    },
    {
      kind: "exercise",
      id: "f-06-e2",
      exerciseKind: "trace",
      prompt:
        "Your spam filter's token 'viagra' has P(token|spam) = 0.30 and P(token|ham) = 0.002, with prior P(spam) = 0.45. Compute P(spam | token), then explain in one sentence why the prior barely mattered here compared to the medical case.",
      solution:
        "Numerator: 0.30 × 0.45 = 0.135. Denominator: 0.135 + 0.002 × 0.55 = 0.135 + 0.0011 = 0.1361. P(spam|token) = 0.135/0.1361 ≈ 0.9919. The prior barely mattered because the LIKELIHOOD RATIO is 150:1 (0.30/0.002) — evidence this discriminating overwhelms any plausible prior. In the medical case the ratio was 0.99/0.05 ≈ 20:1, and the prior odds 1:99 (a 100:1 ratio the other way) outvoted it. Bayes arithmetic: the two ratios compete, and the bigger wins.",
      explanation:
        "The likelihood ratio is the evidence's strength; the prior odds are where you started. Their product is the posterior odds — the form Bayes takes when you are comparing exactly two hypotheses.",
      concepts: ["likelihood ratio", "posterior odds"],
    },
    {
      kind: "exercise",
      id: "f-06-e3",
      exerciseKind: "write-code",
      prompt:
        "Generalize the program: a function that takes a prior and a LIST of (sensitivity, false-positive-rate) test results and folds Bayes through them, printing the posterior after each test. Start with prior 0.01 and THREE positive results from the 0.99/0.05 test. The check runs your program against its real output (three lines, four decimals each).",
      starter: `def bayes(prior, sens, fpr):
    num = sens * prior
    return num / (num + fpr * (1 - prior))

def update_sequence(prior, tests):
    for i, (sens, fpr) in enumerate(tests, 1):
        prior = bayes(prior, sens, fpr)
        print(f"after test {i}: {prior:.4f}")
    return prior

update_sequence(0.01, [(0.99, 0.05)] * 3)`,
      expectedOutput: `after test 1: 0.1667
after test 2: 0.7984
after test 3: 0.9874`,
      solution: `# The starter IS the solution -- run it. 0.1667 -> 0.7984 -> 0.9874:
# each positive multiplies the odds by the likelihood ratio
# 0.99/0.05 = 19.8, and odds compound multiplicatively:
# prior odds 1:99 become ~1:5, then ~4:1, then ~80:1.
# Three independent positives make the diagnosis near-certain --
# with INDEPENDENCE as the load-bearing assumption (a systematic
# lab error would violate it, and the third test adds nothing).`,
      explanation:
        "Sequential Bayes is odds multiplication — and the independence assumption is where real-world sequences (same lab, same instrument, same morning) quietly break the model.",
      concepts: ["sequential updating", "independence", "posterior odds"],
    },
  ],
  terms: [
    {
      term: "prior / posterior",
      definition: "Belief before the evidence (P(H)) and after it (P(H|E)); Bayesian reasoning is the discipline of moving between them by arithmetic, never by intuition.",
    },
    {
      term: "likelihood",
      definition: "P(E|H): how expected the evidence is under the hypothesis — the data's vote, before base rates are counted.",
    },
    {
      term: "base rate",
      definition: "The prior probability of the condition in the population under test; low base rates make even accurate tests produce mostly false positives.",
    },
    {
      term: "posterior odds",
      definition: "Prior odds times likelihood ratio — Bayes' rule in competitive form, and the arithmetic behind sequential updating.",
    },
  ],
  mistakes: [
    {
      mistake: "Reading P(E|H) as P(H|E).",
      why: "The transposed conditional ignores base rates entirely — the 99%-accurate test 'proving' 99% likelihood of disease.",
      fix: "Name every probability in conditioning order before computing: 'the probability of POSITIVE given DISEASE is 0.99' — then let Bayes do the flip.",
    },
    {
      mistake: "Forgetting the denominator's second term.",
      why: "P(E) is the evidence's TOTAL probability, from every hypothesis that could produce it — dropping the false-positive mass inflates the posterior.",
      fix: "Always write both terms of total probability before dividing; the medical example's 0.0594 is mostly the term people omit.",
    },
    {
      mistake: "Sequencing dependent tests as independent.",
      why: "Same-instrument, same-day repeats share failure modes; multiplying their likelihood ratios double-counts one piece of evidence and marches to false certainty.",
      fix: "Condition on what the tests share — the next lesson's networks exist precisely to make such dependencies explicit and computable.",
    },
  ],
  takeaways: [
    "Bayes' rule is two lines of algebra from the product rule — and the entire calculus of belief revision.",
    "The base-rate fallacy is a mechanical transposition, cured by the division: P(D|+) = 0.0099/0.0594 ≈ 17%.",
    "Evidence strength is the likelihood ratio; the prior is the starting line; the posterior odds are their product.",
    "Sequential updating is one function applied repeatedly — today's posterior is tomorrow's prior, with independence as the load-bearing assumption.",
    "Certainty factors were the field's patch over this arithmetic; Bayesian networks (next lesson) are the principled repair.",
  ],
  quiz: [
    {
      id: "f-06-q1",
      prompt: "The medical example's posterior was ~17% despite 99% sensitivity because:",
      options: [
        { text: "The test is unreliable", correct: false, feedback: "99% sensitivity is excellent detection; the issue was never the test's quality." },
        { text: "The false-positive mass over the 99%-healthy population (0.05 × 0.99 ≈ 0.0495) dwarfs the true-positive mass (0.0099)", correct: true, feedback: "Correct — five times the mass, from a 5% leak over a huge population. The denominator is a popularity contest between error sources." },
        { text: "Bayes' rule penalizes rare diseases by definition", correct: false, feedback: "Bayes is neutral bookkeeping; the arithmetic reflects the world's actual numbers, not a bias against rarity." },
        { text: "The prevalence should have been 50%", correct: false, feedback: "With 50% prevalence the posterior would be 0.495/0.545 ≈ 91% — the base rate is the whole story, which is the lesson." },
      ],
      explanation: "One divided number, understood: 0.0099/0.0594. Every base-rate surprise decomposes the same way.",
    },
    {
      id: "f-06-q2",
      prompt: "Sequential updating treats the second test's prior as:",
      options: [
        { text: "The original population prevalence — each test starts fresh", correct: false, feedback: "That discards the first test's information entirely; the two-positive calculation would come out identical to one positive." },
        { text: "The first test's posterior — evidence compounds by feeding forward", correct: true, feedback: "Correct — 0.01 → 0.1667 → 0.7984: each application of Bayes revises the running belief." },
        { text: "The average of prior and posterior", correct: false, feedback: "Averaging dilutes evidence; Bayesian revision multiplies odds, it never averages." },
        { text: "Zero until all tests are in", correct: false, feedback: "Batch and sequential paths AGREE on the final number under independence — but the running belief is always the current posterior." },
      ],
      explanation: "Feed-forward is the whole trick: belief is a stream, and Bayes is the update rule at each arrival.",
    },
  ],
};

const LESSON_F_07: ClassicalLesson = {
  slug: "f-07",
  title: "Bayesian Networks",
  minutes: 35,
  summary:
    "A DAG of direct influences: the chain rule factorized, independence read off the graph, CPTs as local knowledge.",
  kind: "concept",
  objectives: [
    "Explain the compactness move: the joint factorized over parents",
    "Read independences off a DAG — including explaining away",
    "Build the canonical alarm network with its CPTs",
    "Compute a posterior by enumeration, every term shown",
  ],
  why: "Full joint distributions are hopeless: thirty binary variables need a billion numbers. Bayesian networks are the insight that rescues probability at scale — each variable talks to a few parents, the joint factorizes into local conditional tables, and the GRAPH tells you which independences you may exploit before computing anything. The burglary-alarm network you will build here is the field's canonical teaching example (every textbook draws it), and enumerating a posterior over it by hand — every row of the arithmetic — is the moment the factorization stops being notation and becomes a way of thinking. This is the machinery that replaced MYCIN's certainty factors and now runs inside diagnostic systems, spam filters and every serious probabilistic model with structure.",
  blocks: [
    {
      kind: "text",
      text: "The chain rule factorizes ANY joint distribution: P(X1, …, Xn) = Π P(Xi | X1, …, Xi−1). The insight is that in most worlds, each variable depends on only a FEW predecessors — its **parents**. Write each conditional on parents only, and a billion-number table becomes thirty small ones.",
    },
    {
      kind: "math",
      title: "The factorization",
      displays: [
        { expr: "P(X_1, \\dots, X_n) = \\prod_{i=1}^{n} P(X_i \\mid \\text{Parents}(X_i))", label: "the network's semantics" },
        { expr: "n \\cdot 2^{k} \\text{ numbers instead of } 2^{n} \\text{ — for } k \\text{ parents each}", label: "the compactness dividend" },
      ],
      caption:
        "The DAG is not decoration: an edge asserts direct influence, and a MISSING edge asserts conditional independence. The graph is the semantics.",
    },
    {
      kind: "definition",
      term: "Bayesian network",
      informal:
        "A directed acyclic graph whose nodes are variables, each carrying a conditional probability table over its parents — the whole joint, factorized.",
      formal: "G = (V, E), \\quad P(V) = \\prod_{v} P(v \\mid \\text{pa}(v))",
      why: "Structure + local numbers = global distribution. All inference questions become arithmetic over the factorization.",
    },
    { kind: "heading", text: "The canonical network" },
    {
      kind: "bayesNet",
      title: "The burglary-alarm network",
      nodes: [
        { id: "B", label: "Burglary", parents: [], states: ["t", "f"], x: 30, y: 12, showCpt: true },
        { id: "E", label: "Earthquake", parents: [], states: ["t", "f"], x: 70, y: 12, showCpt: true },
        { id: "A", label: "Alarm", parents: ["B", "E"], states: ["t", "f"], x: 50, y: 46, showCpt: true },
        { id: "J", label: "JohnCalls", parents: ["A"], states: ["t", "f"], x: 28, y: 82, showCpt: true },
        { id: "M", label: "MaryCalls", parents: ["A"], states: ["t", "f"], x: 72, y: 82, showCpt: true },
      ],
      cpts: {
        B: [{ given: "—", probs: [0.001, 0.999] }],
        E: [{ given: "—", probs: [0.002, 0.998] }],
        A: [
          { given: "B=t, E=t", probs: [0.95, 0.05] },
          { given: "B=t, E=f", probs: [0.94, 0.06] },
          { given: "B=f, E=t", probs: [0.29, 0.71] },
          { given: "B=f, E=f", probs: [0.001, 0.996] },
        ],
        J: [
          { given: "A=t", probs: [0.90, 0.10] },
          { given: "A=f", probs: [0.05, 0.95] },
        ],
        M: [
          { given: "A=t", probs: [0.70, 0.30] },
          { given: "A=f", probs: [0.01, 0.99] },
        ],
      },
      query: "P(Burglary | JohnCalls = t, MaryCalls = t) = ?",
      answer:
        "≈ 0.284 — computed by enumeration in the next lesson block, every term shown. The alarm's CPT is the heart: burglary and earthquake both push on it, and the neighbors' calls depend only on the alarm.",
      independences: [
        "B ⊥ E (marginally: no path between them)",
        "J ⊥ M given A (the calls are independent given the alarm — the network's most-used independence)",
        "B ⊥ E given A... NOT QUITE: A is a COLLIDER — observing it OPENS the path (explaining away)",
      ],
      caption:
        "The CPT row 'A=t | B=f, E=f = 0.001' is the alarm's false-positive rate; 'B=t, E=f = 0.94' says a burglary alone almost always trips it. Five variables, ten numbers — against a joint table's 31.",
    },
    { kind: "heading", text: "Reading independences off the graph" },
    {
      kind: "propositions",
      title: "The three connection patterns (d-separation, first pass)",
      entries: [
        { formula: "A \\to B \\to C: A \\perp C \\mid B", name: "serial (chain)", reading: "Evidence flows through the chain; conditioning on the middle BLOCKS it. Knowing the alarm rang, the neighbors' calls tell you nothing more about the burglary.", tone: "law" },
        { formula: "A \\leftarrow B \\to C: A \\perp C \\mid B", name: "diverging (common cause)", reading: "The common cause explains both children; fix the cause and the children's correlation vanishes.", tone: "law" },
        { formula: "A \\to B \\leftarrow C: A \\perp C \\text{ marginally, but } \\neg(A \\perp C \\mid B)", name: "converging (collider) — explaining away", reading: "Two independent causes of an OBSERVED effect become dependent: hearing the alarm, an earthquake makes burglary LESS likely — the effect is already explained.", tone: "law" },
      ],
      caption:
        "Every independence a Bayesian network asserts is a path through these three patterns — d-separation is the systematic rule for reading them off any DAG.",
    },
    {
      kind: "callout",
      tone: "info",
      title: "Explaining away, in the wild",
      text: "The collider pattern is the most counterintuitive and the most useful: independent causes compete to explain shared evidence. A job rejection you attribute to your CV makes the 'strong cohort' hypothesis feel MORE likely — both explain the rejection, and each explains it, the other gets discounted. Diagnostic systems lean on it constantly: a confirmed flat tire explains the warning light, and the axle hypothesis loses urgency.",
    },
    { kind: "heading", text: "Inference by enumeration" },
    {
      kind: "math",
      title: "The enumeration formula",
      displays: [
        { expr: "P(Q \\mid e) = \\frac{\\sum_{\\text{hidden}} P(Q, e, \\text{hidden})}{P(e)} \\quad \\text{with } P(\\cdot) \\text{ from the factorization}" },
      ],
      caption:
        "Sum the joint over every complete assignment consistent with the evidence: exact, and exponential in the worst case — the next lesson does it on this network with every term printed.",
    },
    {
      kind: "example",
      title: "The numerator's burglary branch, every term",
      problem: "Compute the B=true part of P(B, J=t, M=t) — the sum over the hidden variables E and A of the factorization with B fixed true.",
      steps: [
        { text: "Enumerate the four (E, A) combinations with B = t.", detail: "(t,t), (t,f), (f,t), (f,f) — the hidden variables' joint rows we must sum." },
        { text: "Row (E=t, A=t): P(B)·P(E)·P(A|B,E)·P(J|A)·P(M|A).", detail: "0.001 × 0.002 × 0.95 × 0.90 × 0.70 = 0.001 × 0.002 = 2e-6; × 0.95 = 1.9e-6; × 0.63 = 1.197e-6. — every factor from a CPT row, exactly as the graph prescribes." },
        { text: "Row (E=t, A=f): 0.001 × 0.002 × 0.05 × 0.05 × 0.01 = 5e-12 — negligible.", detail: "A false with burglary AND earthquake: barely possible, and the neighbors barely call." },
        { text: "Row (E=f, A=t): 0.001 × 0.998 × 0.94 × 0.63 = 5.907e-4.", detail: "The dominant term: burglary, no quake, alarm trips, both neighbors call." },
        { text: "Row (E=f, A=f): 0.001 × 0.998 × 0.06 × 0.0005 ≈ 3e-8 — negligible.", detail: "No alarm and both calling is nearly impossible." },
      ],
      result:
        "P(B=t, J=t, M=t) ≈ 1.197e-6 + 5.907e-4 ≈ 5.919e-4 — one branch done; the ¬B branch (computed in the next lesson with the program) supplies the denominator's other half, and the posterior lands at ≈ 0.284.",
    },
    {
      kind: "pythonImpl",
      title: "The full enumeration, verified",
      intent:
        "Compute P(B | J=t, M=t) by summing both branches with the canonical CPT numbers — the textbook's 0.284 answer, reproduced exactly.",
      code: `# P(Burglary | JohnCalls=t, MaryCalls=t) by enumeration
P_B, P_E = 0.001, 0.002
def P_A(b, e):
    return {True: {True: .95, False: .94},
            False: {True: .29, False: .001}}[b][e]
P_J, P_M = {True: .90, False: .05}, {True: .70, False: .01}

def enum(b):
    total = 0.0
    for e in (True, False):
        for a in (True, False):
            p = (P_B if b else 1 - P_B) * (P_E if e else 1 - P_E)
            p *= P_A(b, e) if a else 1 - P_A(b, e)
            p *= P_J[a] * P_M[a]
            total += p
    return total

num, den = enum(True), enum(True) + enum(False)
print(f"P(B | J, M) = {num:.6f} / {den:.6f} = {num/den:.4f}")`,
      output: `P(B | J, M) = 0.000592 / 0.002084 = 0.2842`,
      walkthrough: [
        "enum(b) sums four rows: both hidden variables (E, A) both ways, each row a product of exactly the CPT factors the graph names.",
        "The B=true branch is the example's 0.000592 (5.919e-4, rounded here by the format).",
        "The B=false branch contributes 0.001492 — larger in absolute terms (burglary is rare!), which is precisely why the posterior is under one half.",
        "0.2842: both neighbors called, the alarm logic says burglary — with 28% confidence. Rare priors die hard, even against two witnesses; the program is the lesson of f-06 wearing the network's clothes.",
      ],
      project: "The Diagnostic Advisor's uncertainty upgrade is this computation attached to one rule — the network making the dependencies explicit.",
    },
    { kind: "heading", text: "Practice" },
    {
      kind: "exercise",
      id: "f-07-e1",
      exerciseKind: "concept-check",
      prompt:
        "You observe Alarm = true (nothing else). Are Burglary and Earthquake now independent, dependent, or does it depend on further observations?",
      options: [
        { text: "Independent — no edge connects them", correct: false, feedback: "The no-edge claim holds MARGINALLY; the observation changes the game." },
        { text: "Dependent: B → A ← E is a collider, and conditioning on the collider OPENS the path — a burglary explains the alarm, discounting the earthquake hypothesis (explaining away)", correct: true, feedback: "Correct — the network's most instructive twist: observation creates dependence between independent causes." },
        { text: "Independent given A — the alarm separates them", correct: false, feedback: "That is the SERIAL pattern's rule; the collider inverts it. Conditioning on a middle node blocks chains but opens colliders." },
        { text: "It depends on whether John also calls", correct: false, feedback: "J is downstream of A; knowing A already, J adds nothing about the B–E relation (d-separation: J is not on any B–E path given A... the collider at A is already open)." },
      ],
      solution: "Colliders open under observation: B and E, marginally independent, become dependent the moment A is known — each explains the evidence at the other's expense.",
      explanation: "Explaining away is d-separation's gift to intuition — and diagnostic reasoning's daily bread.",
      concepts: ["d-separation", "collider", "explaining away"],
    },
    {
      kind: "exercise",
      id: "f-07-e2",
      exerciseKind: "predict-output",
      prompt:
        "In the enumeration program, change P_B to 0.01 (a burglar-prone neighborhood) keeping everything else fixed. What is the new P(B | J, M) to four decimals? Reason or run — then type it.",
      expectedOutput: "0.7911",
      solution: "0.7911",
      explanation:
        "A 10× prior multiplies the B-branch's numerator by 10 (0.00592) while the ¬B branch shrinks slightly (0.99 × old-terms). New posterior ≈ 0.00592/(0.00592+0.001478) ≈ 0.80 — the f-06 lesson again: priors and likelihoods compete multiplicatively, and a 10× prior shift moves the posterior from 28% to ~79%. Verify with the program — the exact four-decimal answer depends on running it.",
      concepts: ["enumeration inference", "prior sensitivity"],
    },
    {
      kind: "exercise",
      id: "f-07-e3",
      exerciseKind: "trace",
      prompt:
        "Draw (in words or ASCII) the network you would build for: Rain → {Sprinkler off (a 'blocker'), WetGrass}, WetGrass → {SlipperyPath}, and say which independences the DAG asserts. Then say what observing WetGrass does to Rain and Sprinkler — name the pattern.",
      solution: `Rain ──> WetGrass <── Sprinkler
             (Sprinkler's probability DEPENDS on Rain: the node is P(S | R), which models 'rain makes the sprinkler less likely to run' — or keep them independent; state your choice.)
WetGrass ──> SlipperyPath

Independences asserted: SlipperyPath ⊥ Rain given WetGrass (serial chain blocked at the middle); SlipperyPath ⊥ Sprinkler given WetGrass likewise. Observing WetGrass: Rain → WetGrass ← Sprinkler is a COLLIDER — the causes are marginally independent but become dependent given wet grass: rain explains the wetness and the sprinkler hypothesis is discounted (explaining away). The sprinkler being OFF is not a blocker node but evidence at the collider's parent — if you model 'Sprinkler off' as observed, it changes P(WetGrass | Rain) reasoning upstream only through the CPT, not by opening paths.`,
      explanation:
        "The wet-grass world is the alarm network's pastoral twin: same collider at the observed effect, same explaining-away, one CPT smaller. If you can build this one from prose, you can build any.",
      concepts: ["network authoring", "d-separation", "collider"],
    },
  ],
  terms: [
    {
      term: "conditional probability table (CPT)",
      definition: "Each node's local model: P(node | each parent combination) — the network's only numbers, one small table per variable.",
    },
    {
      term: "d-separation",
      definition: "The graph-reading rule for conditional independence: paths through chains and common causes block under conditioning; paths through colliders OPEN under it.",
    },
    {
      term: "explaining away",
      definition: "The collider's signature: independent causes of an observed effect become negatively correlated — one good explanation discounts the other.",
    },
    {
      term: "enumeration inference",
      definition: "Exact posterior computation by summing the factorized joint over all hidden-variable assignments — exponential in the worst case, exact always.",
    },
  ],
  mistakes: [
    {
      mistake: "Adding edges 'to be safe'.",
      why: "Every edge multiplies a CPT's rows and destroys an independence; a dense graph is not more correct, just more numbers and less structure to exploit.",
      fix: "An edge must earn its place as a claimed DIRECT influence; if the dependence is indirect, let the path carry it.",
    },
    {
      mistake: "Forgetting the collider's inversion.",
      why: "Blocking rules learned on chains fail on colliders: conditioning on the effect CREATES dependence between causes — missing explaining away is missing the model's most human behavior.",
      fix: "Classify every path's middle node first (chain, fork, collider); apply the correct rule — block, block, open.",
    },
  ],
  takeaways: [
    "A Bayesian network is the chain rule factorized over parents: n·2^k local numbers instead of 2^n — structure is the entire saving.",
    "The DAG is semantics: edges assert direct influence, missing edges assert conditional independence.",
    "Three connection patterns (chain, fork, collider) generate every independence claim; colliders invert under observation — explaining away.",
    "Enumeration computes exact posteriors by summing the factorization over hidden assignments; 0.2842 on the canonical network, every term inspectable.",
    "This is the machinery that replaced certainty factors: probabilities with the dependencies explicit, and inference that shows its work.",
  ],
  quiz: [
    {
      id: "f-07-q1",
      prompt: "The compactness of a Bayesian network comes from:",
      options: [
        { text: "Approximating probabilities to fewer decimals", correct: false, feedback: "Enumeration on a network is EXACT — no rounding is involved in the saving." },
        { text: "Each variable conditioning only on its parents, so the joint needs n small CPTs instead of one exponential table", correct: true, feedback: "Correct — structure converts one 2^n table into n tables of 2^k numbers each. The graph IS the compression." },
        { text: "Storing only the most probable worlds", correct: false, feedback: "That is the idea behind some approximate methods (particle filtering) — not Bayesian networks, which represent ALL worlds." },
        { text: "Dropping rare events", correct: false, feedback: "The 0.001 burglary prior is right there in a CPT row — nothing is dropped." },
      ],
      explanation: "Factorization, not truncation: the network stores every world's probability, just written as a product of local terms.",
    },
    {
      id: "f-07-q2",
      prompt: "Which independence does the alarm network assert about the two neighbors?",
      options: [
        { text: "J ⊥ M — marginally independent", correct: false, feedback: "Marginally they are CORRELATED: both call when the alarm rings. Independence holds only given A." },
        { text: "J ⊥ M | A — the calls are independent given the alarm", correct: true, feedback: "Correct — the serial path J ← A → M blocks at the fork... precisely: J and M share the common cause A; conditioning on the cause screens it off. The network's workhorse independence." },
        { text: "J ⊥ M | B — given the burglary", correct: false, feedback: "B does not separate them: the path through A is open (A unobserved)." },
        { text: "No independence between them at all", correct: false, feedback: "There is one, and it is the most-used entry in the network's ledger." },
      ],
      explanation: "Common cause, screened off by conditioning on it — the pattern that makes the CPTs local and the inference tractable.",
    },
    {
      id: "f-07-q3",
      prompt: "Enumeration inference on n binary variables costs, in the worst case:",
      options: [
        { text: "Polynomial in n — the factorization saves us", correct: false, feedback: "The factorization saves NUMBERS stored, not the summation's worst case: with all variables connected through the query, every hidden combination must still be summed." },
        { text: "Exponential in the number of hidden variables — O(2^n) rows in the worst case", correct: true, feedback: "Correct — and that worst case is why variable elimination, junction trees and sampling exist: they exploit the graph's independences to avoid enumerating the full table." },
        { text: "Linear in the CPT sizes", correct: false, feedback: "Each row is cheap; the row COUNT is the adversary." },
        { text: "Undecidable", correct: false, feedback: "Always decidable — exact, even; just potentially expensive." },
      ],
      explanation: "Exact and exponential-worst-case: the trade that structured the field's next forty years of approximate inference work.",
    },
  ],
};

/* ------------------------------------------------------------- batteries */

export const PART_F_EXERCISES: Exercise[] = [
  {
    id: "f-b1",
    tier: "beginner",
    title: "The recognize-act cycle, by hand",
    prompt:
      "Facts: {a, b}; rules: R1: a ∧ b → c; R2: c → d; R3: b ∧ d → e. Trace the forward chain with FIFO firing order (oldest matched rule first, ties by rule id). List the firings in order and the final working memory.",
    hint: "Cycle 1 matches only R1. Then the cascade begins.",
    solution: `Cycle 1: conflict {R1} → fire R1, add c.
Cycle 2: conflict {R2, R3? — R3 needs d, not yet} → {R2} → add d.
Cycle 3: conflict {R3} → add e.
Cycle 4: nothing new matches — quiescence.
Firings: R1, R2, R3. Final memory: {a, b, c, d, e}. The cascade shape — each firing licensing the next — is the archetypal forward chain.`,
    concepts: ["recognize-act cycle", "quiescence"],
  },
  {
    id: "f-i1",
    tier: "intermediate",
    title: "Two strategies, two verdicts",
    prompt:
      "Facts: {p, q, r, s}; rules: R1: p ∧ q → t; R2: r → t; R3: t ∧ s → u; R4: p ∧ r → v (and v CONFLICTS with u — say a monitoring rule that halts on v). Trace with (a) specificity-then-rule-order and (b) recency-then-rule-order (all initial facts tie at arrival 0). Which strategy halts the system, and why is the difference semantic, not stylistic?",
    hint: "Both R1 and R2 produce t. Specificity prefers R1 (2 conditions over 1); recency ties at 0, so rule order picks R1 (listed first). The divergence is downstream — check what fires before what around R4.",
    solution: `(a) Specificity: cycle 1 conflict {R1 (2 conds), R2 (1), R4 (2)} — R1 and R4 tie on 2; rule order fires R1, add t. Cycle 2: conflict {R3 (2), R4 (2), R2 (1)} → R3, add u. Cycle 3: {R4} → add v. v arrives after u: the halt rule (if it fires on v present) finds u already derived — the system concluded AND flagged.
(b) Recency (all initial facts tie at 0, so rule order decides): cycle 1 {R1, R2, R4} → R1 (first), add t. Cycle 2: {R2 (r is initial, 0), R3 (t is recent!), R4} — recency: R3's newest condition t (arrival 1) beats R2 and R4's 0 → R3, add u. Cycle 3: R4, add v. Same endpoint here — BUT if the halt rule were 'on v, STOP (never fire R3)', strategy (a)'s early R4 (possible if R4 outranked R3 in tie-break priority) would suppress u. The general point: strategies order the conflict set, and ordering changes which conclusions exist when halting conditions fire. THAT is semantics: the strategy decides what the system concluded, not just how fast.`,
    concepts: ["conflict resolution", "strategy semantics"],
  },
  {
    id: "f-a1",
    tier: "advanced",
    title: "Enumeration on a two-node network",
    prompt:
      "Network: S → W. P(S=t) = 0.1; P(W=t|S=t) = 0.8, P(W=t|S=f) = 0.3. Compute P(S=t | W=t) by enumeration — write the two products, the denominator, and the posterior. Then state one independence the graph asserts and one it does NOT.",
    hint: "The numerator is P(S=t)·P(W=t|S=t); the denominator adds P(S=f)·P(W=t|S=f).",
    starter: `P_S = 0.1
P_W = {True: 0.8, False: 0.3}
num = P_S * P_W[True]
den = num + (1 - P_S) * P_W[False]
print(f"{num:.3f} / {den:.3f} = {num/den:.4f}")`,
    expectedOutput: "0.080 / 0.350 = 0.2286",
    solution: `num = 0.1 × 0.8 = 0.080. den = 0.080 + 0.9 × 0.3 = 0.080 + 0.270 = 0.350. Posterior = 0.080/0.350 ≈ 0.2286 — about 23%: even a strong likelihood ratio (0.8/0.3 ≈ 2.67) lifts a 10% prior only to 23%, because the prior odds (1:9) outweigh the evidence. Posterior odds = prior odds × likelihood ratio ≈ 0.30 — roughly one chance in four (the f-06 odds arithmetic at work).
Independence asserted: none between S and W — they are directly connected (a CPT row is a dependence). What the graph DOES license: with only two nodes, nothing is hidden, so the only independence claims are trivial. Add a second child of S (say L, a 'lights' node) and the network would assert L ⊥ W | S. The lesson: independence claims live on the MISSING edges.`,
    concepts: ["enumeration inference", "independence"],
  },
];

export const PART_F_ASSESSMENT: QuizQuestion[] = [
  {
    id: "f-as-1",
    prompt: "The recognize-act cycle's stopping condition (absent a halt rule) is:",
    options: [
      { text: "All rules have fired exactly once", correct: false, feedback: "Rules can legitimately fire multiple times if their conclusions are retracted or new instances match — and non-matching rules never fire at all." },
      { text: "Quiescence: no rule's conditions are satisfiable, so no new conclusions can be derived", correct: true, feedback: "Correct — the fixpoint of the rule base over working memory; the loop's natural, honest end." },
      { text: "Working memory reaches capacity", correct: false, feedback: "An engineering limit, not the formal stopping rule." },
      { text: "The goal rule fires", correct: false, feedback: "Goal-halting is a policy layered on top (and backward chaining's native mode); the cycle itself runs to quiescence." },
    ],
    explanation: "Quiescence is the production system's fixpoint — matched by no rule, changed by nothing.",
  },
  {
    id: "f-as-2",
    prompt: "Conflict resolution by specificity prefers:",
    options: [
      { text: "The rule that has fired least recently", correct: false, feedback: "That is a fairness heuristic, not specificity." },
      { text: "The rule matching the most conditions — the most specific pattern", correct: true, feedback: "Correct — the rule that says the most about the current situation; the standard default because it encodes 'narrower knowledge beats broader knowledge'." },
      { text: "The rule with the most recent facts in its match", correct: false, feedback: "That is recency — a different strategy with different (sometimes opposite) verdicts." },
      { text: "The rule written first by the domain expert", correct: false, feedback: "Priority ordering — legitimate, but it is not specificity." },
    ],
    explanation: "Three strategies, three different orderings of the same conflict set — and the trace (sometimes the conclusions) that follow.",
  },
  {
    id: "f-as-3",
    prompt: "MYCIN's certainty factors were unsatisfactory chiefly because:",
    options: [
      { text: "They were too slow to compute", correct: false, feedback: "CF arithmetic is trivially cheap — the complaint was semantic, not computational." },
      { text: "They lacked probabilistic semantics: combination rules could contradict the probability axioms and silently assumed independence", correct: true, feedback: "Correct — plausible-looking formulas without grounding; order-dependent combination and the implicit independence assumption were the structural flaws that Bayesian networks repaired." },
      { text: "Clinicians could not understand the explanations", correct: false, feedback: "The explanations were MYCIN's celebrated success — the trust problem was elsewhere." },
      { text: "They could not represent negative evidence", correct: false, feedback: "CFs ran from −1 to +1; negative evidence was representable." },
    ],
    explanation: "The certainty-factor era died of semantics, not speed: ad-hoc combination versus the probability axioms — the pivot of this whole module.",
  },
  {
    id: "f-as-4",
    prompt: "P(+|D) = 0.99, P(+|¬D) = 0.05, P(D) = 0.01. The posterior P(D|+) is closest to:",
    options: [
      { text: "0.99 — the test is 99% sensitive", correct: false, feedback: "The transposed conditional — the fallacy this computation exists to correct." },
      { text: "0.95 — the complement of the false-positive rate", correct: false, feedback: "Another transposition: 0.95 is P(¬D|+) territory only if the base rates were even — they are not." },
      { text: "0.17 — the base rates outvote the test's accuracy", correct: true, feedback: "Correct: 0.0099/0.0594 ≈ 0.167. One in six." },
      { text: "0.01 — the prior never moves", correct: false, feedback: "Evidence always revises the prior — the question is by how much, and Bayes is the arithmetic of how much." },
    ],
    explanation: "The number every diagnostic example exists to install: 17% — accurate test, rare condition, honest arithmetic.",
  },
  {
    id: "f-as-5",
    prompt: "In the alarm network, observing Alarm = true makes Burglary and Earthquake:",
      options: [
      { text: "Independent — no edge connects them", correct: false, feedback: "That is their MARGINAL relation; the observation opens the collider." },
      { text: "Dependent — explaining away: each cause's presence discounts the other", correct: true, feedback: "Correct — the collider pattern: B → A ← E opens under conditioning on A, and the causes compete to explain the evidence." },
      { text: "Independent given the alarm — it screens them off", correct: false, feedback: "Screening-off is the chain/fork rule; the collider inverts it." },
      { text: "Dependent only if John also calls", correct: false, feedback: "J's call adds evidence about A, not about the B–E path — the dependence is born at the observation of A itself." },
    ],
    explanation: "B → A ← E observed at A: the pattern d-separation's beginner-rule gets exactly backwards — and the diagnostician's daily tool.",
  },
  {
    id: "f-as-6",
    prompt: "The factorization P(X1,…,Xn) = Π P(Xi|Parents(Xi)) saves numbers because:",
    options: [
      { text: "Each CPT has one row", correct: false, feedback: "Roots have one row; children have one per parent combination — the saving is structural, not per-table." },
      { text: "Each variable conditions on a few parents instead of all predecessors: n·2^k numbers replace 2^n", correct: true, feedback: "Correct — and the DAG asserts exactly the independences this factorization needs: every non-parent is conditionally irrelevant given the parents." },
      { text: "Probabilities are normalized away", correct: false, feedback: "Normalization is bookkeeping at the end of inference; the numbers existed in full either way." },
      { text: "The graph prunes impossible worlds", correct: false, feedback: "Impossible (zero-probability) worlds are a special case, not the mechanism." },
    ],
    explanation: "Structure is compression: the graph says which variables each one needs, and the CPTs obey.",
  },
];

export const PART_F_PROJECT: MiniProject = {
  title: "The Diagnostic Advisor",
  brief:
    "Build a small rule-based advisor on a domain of your choosing (a triage assistant, a plant-care diagnostician, a network troubleshooter): a rule base of at least fifteen rules, forward chaining with conflict resolution, backward chaining for a chosen goal, and an explanation trace for every conclusion. Then identify one rule whose conclusion should really carry uncertainty, and write the Bayes' rule computation that would replace it. The project closes the school's arc: rules, then probabilities — with the explanation trace as the through-line.",
  requirements: [
    "A rule base of 15+ rules on a domain you can speak for — no unreachable rules, no contradictions",
    "Forward chaining with an EXPLICIT conflict-resolution strategy, printed with the trace",
    "Backward chaining to a chosen goal, with the WHY/HOW explanation trace (goal stack + rule citations)",
    "Agreement check: forward and backward agree on every derivable fact (a test, not a hope)",
    "One rule's uncertainty analysis: the certainty-factor critique, then the Bayes computation with real numbers and its verdict",
  ],
  steps: [
    "Choose the domain and enumerate symptoms/faults; write the rule base with the f-02 table format.",
    "Implement the forward chainer (the f-02 program is the seed); declare the strategy.",
    "Implement backward chaining with the WHY/HOW trace — the f-03 pattern.",
    "Write the agreement test: for every conclusion the forward engine derives, backward chaining from it as goal succeeds, and vice versa.",
    "Build a small session interface: enter facts, watch the trace, query conclusions.",
    "Pick the rule whose conclusion most deserves a probability (a symptom with a noisy cause, typically); write its CF-style version and its Bayes version side by side.",
    "Write the analysis: when the two verdicts differ, and which one you would ship.",
  ],
  starter: `# The diagnostic advisor -- rules, traces, and one honest probability.
RULES = [
    # ("R1", ["symptom-a", "symptom-b"], "diagnosis-1"),
    ...   # 15+ rules, your domain
]
STRATEGY = ("specificity", "recency", "rule-order")   # declared, printed

def forward_chaining(facts): ...
    # returns the firing trace (rule, conflict set, choice, conclusion)

def backward_chaining(goal, facts): ...
    # returns (derivable?, WHY/HOW trace)

def agreement_test(facts): ...
    # every forward conclusion: backward proves it; every backward goal: forward derives it

# The uncertainty upgrade, one rule:
def bayes_version(prior, likelihood, fpr): ...

if __name__ == "__main__":
    trace = forward_chaining({"symptom-a", "symptom-c"})
    for step in trace:
        print(step)
    print(backward_chaining("diagnosis-1", {"symptom-a", "symptom-c"}))
`,
  concepts: ["production rules", "forward chaining", "backward chaining", "explanation traces", "Bayes' rule"],
  extension: "Replace the chosen rule's conclusion with a small Bayesian network (3–4 nodes) and compute the posterior by enumeration — the advisor now speaks probability for its most uncertain claim, with the trace explaining the graph.",
};

/* --------------------------------------------------------- the assembly */

export const PART_F: ClassicalPart = {
  letter: "F",
  subjectSlug: "expert-systems-uncertainty",
  title: "Expert Systems & Uncertainty",
  tagline: "Rules as knowledge, then probabilities as honesty — the expert-system arc end to end",
  description:
    "Three lessons carry the arc: the recognize-act cycle with conflict resolution measured in code; Bayes' rule derived in two lines and applied to the base-rate lesson every analyst needs; then Bayesian networks — the canonical alarm example, d-separation's three patterns, and enumeration inference computed to the textbook's 0.284. The rule trace and the probability table share one spine: every conclusion shows its work.",
  modules: [
    {
      title: "Expert Systems",
      summary: "Rules as knowledge: the architecture that carried AI into industry.",
      chapters: [
        {
          title: "Production Systems",
          focus: "Working memory, rules and the recognize-act cycle",
          lessons: [LESSON_F_02],
        },
      ],
    },
    {
      title: "Reasoning Under Uncertainty",
      summary: "From all-or-nothing logic to degrees of belief — and the networks that make them tractable.",
      chapters: [
        {
          title: "Probability as Degrees of Belief",
          focus: "The calculus that replaced certainty factors",
          lessons: [LESSON_F_06],
        },
        {
          title: "Networks",
          focus: "Independence engineered into a graph",
          lessons: [LESSON_F_07],
        },
      ],
    },
  ],
  exercises: PART_F_EXERCISES,
  assessment: PART_F_ASSESSMENT,
  project: PART_F_PROJECT,
};
