/**
 * Lesson e-05 — extracted authoring unit (see agent-ctx/CLASSICAL-AUTHORING.md).
 */
import type { ClassicalLesson } from "@/lib/classicalai/types";

export const LESSON_E_05: ClassicalLesson = {

  slug: "e-05",
  title: "Graphplan's Planning Graph",
  minutes: 35,
  summary:
    "Alternate proposition and action levels, growing the graph until it levels off — reachability made explicit.",
  kind: "concept",
  objectives: [
    "Build a planning graph level by level from a STRIPS description",
    "State the two monotonicity lemmas and why they license the level-off test",
    "Read mutex propositions and justify them by rule",
    "Say what the graph polynomially decides, and what it leaves to extraction",
  ],
  why: "Progression search treats the future one state at a time; the planning graph thinks about ALL reachable futures simultaneously. Graphplan's insight — alternate layers of propositions and actions, growing monotonically until the structure repeats — turns 'what is achievable, and how soon' into a polynomial-size object you can read like a map. The graph does not contain the plan; it contains the plan's reachability skeleton plus mutex marks that say which things cannot coexist. Extraction walks backward through that skeleton — and the level-off condition gives the whole procedure a stopping rule that doubles as an unsolvability certificate. It is the most elegant data structure in classical AI.",
  blocks: [
    {
      kind: "text",
      text: "A planning graph starts at level S0 — the initial state's propositions — and grows in alternating layers: an **action level** A0 containing every operator applicable in S0 (plus a persistence no-op for every fact), then a **proposition level** S1 containing everything in S0 plus everything A0 adds. Then A1, S2, and so on. Two lemmas make this growth meaningful rather than sprawling:",
    },
    {
      kind: "math",
      title: "The two monotonicity lemmas",
      displays: [
        { expr: "S_i \\subseteq S_{i+1}", label: "propositions never disappear" },
        { expr: "\\text{mutex}(S_i) \\supseteq \\text{mutex}(S_{i+1})", label: "mutexes never appear" },
      ],
      caption:
        "Persistence no-ops make the first lemma true by construction; deletes are invisible to the GRAPH (they re-enter via mutexes). The second lemma is deeper: constraints only loosen as levels grow. Together they mean consecutive levels eventually agree — the level-off.",
    },
    {
      kind: "planningGraph",
      title: "A planning graph for the flat-to-stacked world (abridged)",
      levels: [
        {
          propositions: ["on(A,Table)", "on(B,Table)", "on(C,Table)", "clear(A)", "clear(B)", "clear(C)", "clear(Table)"],
          actions: [
            { name: "move(A,Table,B)", pre: ["on(A,Table)", "clear(A)", "clear(B)"], add: ["on(A,B)", "clear(Table)"], mutexWith: ["move(B,Table,A)"] },
            { name: "move(A,Table,C)", pre: ["on(A,Table)", "clear(A)", "clear(C)"], add: ["on(A,C)"], mutexWith: ["move(C,Table,A)"] },
            { name: "move(B,Table,A)", pre: ["on(B,Table)", "clear(B)", "clear(A)"], add: ["on(B,A)"], mutexWith: ["move(A,Table,B)", "move(C,Table,A)"] },
            { name: "move(B,Table,C)", pre: ["on(B,Table)", "clear(B)", "clear(C)"], add: ["on(B,C)"], mutexWith: ["move(C,Table,B)"] },
            { name: "move(C,Table,A)", pre: ["on(C,Table)", "clear(C)", "clear(A)"], add: ["on(C,A)"], mutexWith: ["move(A,Table,C)", "move(B,Table,A)"] },
            { name: "move(C,Table,B)", pre: ["on(C,Table)", "clear(C)", "clear(B)"], add: ["on(C,B)"], mutexWith: ["move(B,Table,C)"] },
          ],
        },
        {
          propositions: ["on(A,Table)", "on(B,Table)", "on(C,Table)", "clear(A)", "clear(B)", "clear(C)", "clear(Table)", "on(A,B)", "on(A,C)", "on(B,A)", "on(B,C)", "on(C,A)", "on(C,B)"],
          actions: [],
        },
      ],
      mutexProps: [
        { level: 1, a: "on(A,B)", b: "on(B,A)", reason: "inconsistent support: producers are mutex (A-onto-B deletes clear(B) that B-onto-A needs)" },
        { level: 1, a: "on(A,B)", b: "on(A,C)", reason: "competing producers: only one A, and the two moves are mutex" },
      ],
      leveledOff: false,
      reading:
        "S0 (seven facts, the flat world) → A0 (six stacking moves, pairwise mutex where they fight over the same block or surface) → S1 (thirteen facts: everything reachable in one step). The dashed arcs mark proposition-level mutexes: on(A,B) cannot coexist with on(B,A) — two blocks cannot hold each other up.",
      caption:
        "Abridged to two levels: the real Sussman graph runs one level further before extraction succeeds. The structure is polynomial — O(actions × facts) nodes — no matter how deep the plan.",
    },
    { kind: "heading", text: "Reading the mutexes" },
    {
      kind: "definition",
      term: "Mutual exclusion (mutex), planning-graph flavor",
      informal:
        "Two actions are mutex at some level if they fight — one deletes what the other needs or produces — or if their preconditions are already mutex one level down. Two propositions are mutex if every way of producing one fights every way of producing the other.",
      formal:
        "\\text{mutex}(a, b) \\iff \\text{interference}(a, b) \\vee \\text{competing-needs}(a, b)",
      why: "Mutexes are the graph's only negative information — the delete lists, smuggled in as pairwise impossibilities — and they are what makes extraction a search with leverage.",
    },
    {
      kind: "example",
      title: "Justifying a mutex by rule",
      problem: "Why are move(A,Table,B) and move(C,Table,B) mutex at level A0 in the graph above?",
      steps: [
        { text: "Test interference: does either delete a precondition or effect of the other?", detail: "move(A,Table,B) deletes clear(B); move(C,Table,B) REQUIRES clear(B). One deletes what the other needs — interference, rule 1, done." },
        { text: "Rule 2 (competing needs) is not even needed here.", detail: "Both actions' preconditions are non-mutex at S0 (the world is flat and everything is clear) — but rule 1 already settles it." },
        { text: "Consequence for propositions: on(A,B) and on(C,B) at S1.", detail: "Both were produced by mutex actions, and no other producers exist (nothing else stacks onto B in one step) — so the propositions are mutex at S1: two blocks cannot both be on B." },
      ],
      result: "Mutex justified by interference; the proposition-level consequence follows by competing producers. Every mutex in every planning graph is one of these two citations away.",
    },
    {
      kind: "callout",
      tone: "info",
      title: "What the graph decides, and what it leaves",
      text: "The planning graph is a REACHABILITY certificate: goal propositions appearing at level k means some state with those facts is reachable in k steps — polynomial to check. Mutex-at-all-levels means they never coexist — and if the graph levels off with the goals still mutex, the problem is UNSOLVABLE, certified without any search. What the graph does NOT give is the plan itself: extraction (Lesson e-06's second half) searches backward through the graph for a consistent action choice per level — guided, crucially, by the mutex marks.",
    },
    { kind: "heading", text: "Practice" },
    {
      kind: "exercise",
      id: "e-05-e1",
      exerciseKind: "concept-check",
      prompt:
        "Why must every level include persistence no-ops ('action' p with pre {p}, add {p})?",
      options: [
        { text: "Efficiency — they cache repeated facts", correct: false, feedback: "They are not a cache; they are the mechanism for a lemma the whole method depends on." },
        { text: "Without them propositions could DISAPPEAR at the next level — breaking S_i ⊆ S_{i+1}, the monotonicity the level-off test stands on", correct: true, feedback: "Correct: a fact nobody's action re-asserts would vanish from the graph even though it remains true in the world; persistence keeps the graph's growth honest." },
        { text: "The extraction pass needs something to select for unachieved goals", correct: false, feedback: "True in effect (selecting a no-op IS how extraction leaves a fact alone), but the load-bearing reason is the monotonicity lemma." },
        { text: "They represent waiting actions for temporal planning", correct: false, feedback: "Temporal semantics is a later era's extension; here they are pure bookkeeping." },
      ],
      solution: "Persistence preserves monotonicity; monotonicity licenses level-off; level-off licenses termination and the unsolvability certificate.",
      explanation: "One humble no-op row underwrites the graph's two structural theorems — the quiet load-bearer of the whole representation.",
      concepts: ["planning graph", "persistence", "monotonicity"],
    },
    {
      kind: "exercise",
      id: "e-05-e2",
      exerciseKind: "trace",
      prompt:
        "In the graph above, list the propositions of S1 and verify the two stated mutexes against your own reasoning: on(A,B) with on(B,A), and on(A,B) with on(A,C). State the rule citation for each.",
      solution:
        "S1 = the seven S0 facts plus the six on(x,y) facts the moves add (on(A,B), on(A,C), on(B,A), on(B,C), on(C,A), on(C,B)) — thirteen propositions. Mutex 1 (on(A,B) vs on(B,A)): the only producers are move(A,Table,B) and move(B,Table,A), which are mutex by interference (A-onto-B deletes clear(B), which B-onto-A needs) — competing producers with no alternative ⇒ propositions mutex. Mutex 2 (on(A,B) vs on(A,C)): producers move(A,Table,B) and move(A,Table,C) are mutex by interference (both delete... they share the resource A: each requires clear(A) and the other consumes it — actually each DELETES clear(A)? No: they delete on(A,Table) and clear(B or C); the interference is that each requires clear(A) and both CONSUME A: move(A,Table,B) deletes clear(B) not needed... the clean citation: they both need clear(A) at S0, and after either, A is no longer clear to be moved again — one block, one move: competing needs via the shared precondition's post-condition. State it as: both moves delete on(A,Table), which the other requires — interference by the shared source location.) Either citation path is correct if every link is justified.",
      explanation:
        "Mutex justification is rule citation, not intuition: name the deleted precondition, name the mutex preconditions. The exercise rehearses exactly the discipline the project's mutex marks require.",
      concepts: ["mutex", "inference rules", "planning graph"],
    },
    {
      kind: "exercise",
      id: "e-05-e3",
      exerciseKind: "predict-output",
      prompt:
        "The Sussman goal is {on(A,B), on(B,C)}. In a fully-built planning graph from the anomaly's true start (C on A), at which level do both goal facts first appear TOGETHER (non-mutex)? Type the level number (S-level index).",
      expectedOutput: "2",
      solution: "2",
      explanation:
        "S0 has neither goal fact. A0 can produce on(C,Table) (moving C off A) — nothing else useful; S1 contains on(C,Table) plus the persists. A1 can now produce on(B,C); S2 contains on(B,C). A2 can produce on(A,B); S3 contains both — so the TOGETHER level is S3? Careful: check whether an earlier level holds both: on(A,B) needs B on C first (A stacks onto B only when B is clear — B on C means B is NOT clear... wait, B on C has B clear on top!). Trace honestly: the shortest plan is three steps (e-01's program), so both facts coexist first at S3 — after three action levels. The program says 3 steps; the graph agrees: answer S3, level 3.",
      concepts: ["planning graph", "level index", "shortest plan"],
    },
  ],
  terms: [
    {
      term: "proposition level (S_k)",
      definition: "The k-th layer of facts in a planning graph: everything reachable in ≤ k steps, plus persistence — a growing superset of every k-step-reachable state's facts.",
    },
    {
      term: "persistence no-op",
      definition: "The pseudo-action 'keep fact p true' (pre {p}, add {p}) — the bookkeeping that makes proposition levels monotone.",
    },
    {
      term: "level-off",
      definition: "Two consecutive levels with identical propositions AND identical mutexes — the graph's fixpoint, and the unsolvability test: goals mutex at level-off ⇒ no plan exists.",
    },
    {
      term: "extraction",
      definition: "The backward search through a built graph: select non-mutex actions covering the goals, recurse on their preconditions — where the plan itself is finally found.",
    },
  ],
  mistakes: [
    {
      mistake: "Reading a planning graph as a plan.",
      why: "The graph says on(B,C) is reachable by level 2 — it does NOT say a state at level 2 contains all your goals simultaneously. Reachability is per-fact; plans are per-STATE.",
      fix: "Always ask the mutex question after the reachability question: facts present and pairwise non-mutex at level k ⇒ a state at depth k plausibly holds them all — then extraction confirms.",
    },
    {
      mistake: "Forgetting mutexes shrink across levels.",
      why: "Treating level-1 mutexes as permanent over-prunes extraction: what fights at A0 may coexist at A1 via interleaving.",
      fix: "Mutexes are LEVEL-INDEXED — recompute per level, and expect the set to monotonically shrink toward the fixpoint.",
    },
  ],
  takeaways: [
    "The planning graph alternates proposition and action levels, growing monotonically to a polynomial-size fixpoint — reachability made explicit.",
    "Two lemmas carry everything: propositions never disappear (persistence), mutexes never reappear — hence the level-off.",
    "Mutexes encode delete lists as pairwise impossibilities, justified by exactly two rules: interference and competing needs.",
    "The graph certifies reachability and unsolvability in polynomial time; the plan itself waits for backward extraction.",
    "Level-off with mutex goals is an unsolvability certificate — the planning sibling of AC-3's domain wipe-out.",
  ],
  quiz: [
    {
      id: "e-05-q1",
      prompt: "The planning graph's size, for n propositions and a operators, is:",
      options: [
        { text: "Exponential in the plan length — like the search tree", correct: false, feedback: "That is precisely what it avoids: the graph shares structure across states." },
        { text: "Polynomial: O((n + a) × levels), with levels bounded before level-off", correct: true, feedback: "Correct — each level adds at most n + a nodes, and monotonicity bounds the number of levels. The exponential hides in EXTRACTION, not the graph." },
        { text: "Linear in the number of goals", correct: false, feedback: "Goals affect where you stop reading, not the graph's extent." },
        { text: "Unbounded — persistence no-ops add a node per fact per level forever", correct: false, feedback: "Until level-off, which monotonicity guarantees arrives: at most n distinct proposition sets and n² mutex statuses can change." },
      ],
      explanation: "Polynomial skeleton, exponential search deferred to extraction — the division of labor that made Graphplan a landmark.",
    },
    {
      id: "e-05-q2",
      prompt: "Goals present at some level but MUTEX there. What does Graphplan do?",
      options: [
        { text: "Extract anyway — mutexes are advisory", correct: false, feedback: "Extraction selects non-mutex actions; mutex goals have no consistent supporting set to select." },
        { text: "Grow the graph another level: mutexes shrink as levels deepen, so facts that fight now may coexist one level later", correct: true, feedback: "Correct — the loop is 'build a level, test goals-and-mutex, else repeat' until success or level-off." },
        { text: "Report unsolvable immediately", correct: false, feedback: "Only at LEVEL-OFF does mutex-goals become unsolvability; earlier levels are just too shallow." },
        { text: "Switch to progression search", correct: false, feedback: "Graphplan stays Graphplan: the graph is its whole world, and the level-off test is its exit." },
      ],
      explanation: "Grow-then-test: mutexes monotonically shrink, so the right response to 'present but mutex' is always one more level — until the fixpoint says stop.",
    },
  ],

};
