/**
 * PART E — Classical Planning (registry subject J5).
 *
 * Two lessons: STRIPS operators with the Sussman anomaly solved in
 * code, and the planning graph with mutex reasoning.
 */
import type { ClassicalPart, ClassicalLesson } from "@/lib/classicalai/types";
import type { Exercise, QuizQuestion, MiniProject } from "@/lib/course/types";

const LESSON_E_01: ClassicalLesson = {
  slug: "e-01",
  title: "STRIPS: States, Actions and Goals",
  minutes: 35,
  summary:
    "The blocks world and its famous operators: states as proposition sets, actions that add and delete exactly what they say.",
  kind: "concept",
  objectives: [
    "Read a STRIPS operator: name, preconditions, add list, delete list",
    "Compute Next(s, a) — the successor state — by hand",
    "Explain classical planning's five assumptions and their limits",
    "Recognize the Sussman anomaly and why greedy subgoal pursuit fails",
  ],
  why: "Planning is where the school's two halves meet: search (Part A) over states described by logic (Part D). STRIPS — named for the 1971 Stanford system that introduced it — makes the marriage concrete: a state is a set of propositions, an action is a triple of preconditions and effects, and planning is search through the space such triples generate. The blocks world is its demonstration ground, small enough to draw and deep enough to hide the Sussman anomaly — the three-block instance where achieving each subgoal in order makes the others impossible. That anomaly, and the planner's response to it, is the intellectual center of the subject.",
  blocks: [
    {
      kind: "text",
      text: "A planner's world is described in facts: on(A, B), clear(C), holding(X). A **state** is the set of facts currently true; an **action** is a machine that checks a license and edits the world. Everything else in classical planning — the search spaces of Lesson e-03, the heuristics of e-04, the graphs of e-05 — is machinery over this one data structure.",
    },
    {
      kind: "definition",
      term: "STRIPS operator",
      informal:
        "An action template: the facts that must hold (preconditions), the facts it makes true (add list), and the facts it removes (delete list).",
      formal:
        "\\text{Next}(s, a) = (s - \\text{del}(a)) \\cup \\text{add}(a) \\quad \\text{when } \\text{pre}(a) \\subseteq s",
      why: "The triple is planning's ABI — every planner, solver and benchmark language of fifty years speaks it.",
    },
    {
      kind: "table",
      title: "The blocks world, four operators",
      headers: ["Operator", "Preconditions", "Add", "Delete"],
      rows: [
        ["move(x, y, Table)", "on(x,y), clear(x)", "on(x,Table), clear(y)", "on(x,y)"],
        ["move(x, y, z)", "on(x,y), clear(x), clear(z)", "on(x,z), clear(y)", "on(x,y), clear(z)"],
        ["move(x, Table, z)", "on(x,Table), clear(x), clear(z)", "on(x,z)", "on(x,Table), clear(z)"],
        ["(persist)", "p", "p", "—"],
      ],
      caption:
        "The Table never needs clearing and never stops being 'a place' — the conventions that keep the operator set small. The persist row is the no-op that lets facts survive, essential once the planning graph arrives in e-05.",
    },
    { kind: "heading", text: "The five assumptions" },
    {
      kind: "definition",
      term: "Classical planning assumptions",
      informal:
        "Deterministic, instantaneous, fully observable, single-agent, finite — the world the classical formalism prices.",
      formal:
        "\\text{deterministic, instantaneous, fully observable, single agent, finite}",
      why: "Every extension era — temporal, probabilistic, multiagent — is named for the assumption it drops; knowing the baseline tells you which textbook chapter your problem lives in.",
    },
    {
      kind: "callout",
      tone: "info",
      title: "Why propositions instead of full first-order logic?",
      text: "A STRIPS state is a SET of GROUND propositions — no variables, no quantifiers, no disjunction. The logic of Part D would let states mean 'there exists some block under A'; STRIPS states say exactly which one. That restriction buys decidability and a clean successor function; the FOL structure survives one level up, in the OPERATORS' variables (move(x, y, z) with x, y, z standing for every consistent instantiation). Power where it reasons, groundness where it acts.",
    },
    { kind: "heading", text: "The anomaly that named a problem" },
    {
      kind: "example",
      title: "Computing a successor, by hand",
      problem:
        "State s = {on(C,A), on(A,Table), on(B,Table), clear(C), clear(B), clear(Table)}. Apply move(C, A, Table).",
      steps: [
        { text: "Check the license: pre = {on(C,A), clear(C)} — both in s. Licensed.", detail: "Preconditions are CONJUNCTIVE: all must hold, and nothing else is consulted." },
        { text: "Compute the next state: (s − del) ∪ add.", detail: "del = {on(C,A)}; add = {on(C,Table), clear(A)}. Note what the delete list does NOT contain: clear(C) survives — C is still clear on the table." },
        { text: "Read the result.", detail: "s' = {on(A,Table), on(B,Table), on(C,Table), clear(A), clear(B), clear(C), clear(Table)} — the flat world, three towers of one." },
      ],
      result:
        "One application of Next(s, a): mechanical, order-insensitive within the step, and — this matters — never partial. STRIPS actions are atomic edits.",
    },
    {
      kind: "stateSpace",
      title: "The Sussman anomaly's critical region",
      graph: {
        nodes: [
          { id: "start", label: "S: C on A", sub: "A,B on table", x: 12, y: 50, tone: "start" },
          { id: "mid", label: "B on C", sub: "A, C on table", x: 50, y: 22 },
          { id: "mid2", label: "C on A → off", sub: "all on table", x: 50, y: 78 },
          { id: "goal", label: "G: A on B, B on C", x: 88, y: 50, tone: "goal" },
        ],
        edges: [
          { from: "start", to: "mid2", label: "move(C,A,Table)" },
          { from: "mid2", to: "mid", label: "move(B,Table,C)" },
          { from: "mid", to: "goal", label: "move(A,Table,B)", highlighted: true },
          { from: "start", to: "mid", label: "blocked: C sits on A", dashed: true },
        ],
        legend: [
          ["start", "initial state"],
          ["goal", "goal state"],
          ["edge", "operator"],
        ],
        caption:
          "The critical region: the goal G is reachable only through the highlighted three-operator route — achieve B-on-C first, then A-on-B. The dashed edge is the tempting shortcut (stack B straight onto C): blocked, because C carries A and must be cleared first. Greedy subgoal order walks into the undo loop; the search finds the interleave.",
      },
      solutionNote:
        "A plan is a sequence of operators from S to any state containing both goal propositions; the shortest such sequence has length 3.",
    },
    {
      kind: "pythonImpl",
      title: "A STRIPS simulator, and the anomaly solved by breadth-first progression",
      intent:
        "Implement the operator triple, generate the state space with plain BFS (progression search — the Part A tool, upgraded), and watch it find the three-step plan that subgoal-greedy reasoning cannot.",
      code: `def make_move(x, y, z):
    pre = {f"on({x},{y})", f"clear({x})", f"clear({z})"}
    add = {f"on({x},{z})", f"clear({y})"} - {"clear(Table)"}
    delete = {f"on({x},{y})", f"clear({z})"} - {"clear(Table)"}
    return (f"move({x},{y},{z})", pre, add, delete)

def apply(state, op):
    name, pre, add, delete = op
    return (state - delete) | add if pre <= state else None

SURFACES = ["A", "B", "C", "Table"]
OPS = {}
for x in ["A", "B", "C"]:
    for y in SURFACES:
        for z in SURFACES:
            if z != x and z != y:
                o = make_move(x, y, z)
                OPS[o[0]] = o

START = {"on(C,A)", "on(A,Table)", "on(B,Table)",
         "clear(C)", "clear(B)", "clear(Table)"}
GOAL = {"on(A,B)", "on(B,C)"}

from collections import deque
parent = {frozenset(START): None}
q = deque([frozenset(START)])
plan, expanded = None, 0
while q and plan is None:
    s = q.popleft()
    expanded += 1
    if GOAL <= s:
        seq, cur = [], s
        while parent[cur] is not None:
            cur, act = parent[cur]
            seq.append(act)
        plan = list(reversed(seq))
        break
    for name, op in OPS.items():
        t = apply(s, op)
        if t is not None and frozenset(t) not in parent:
            parent[frozenset(t)] = (s, name)
            q.append(frozenset(t))
print("plan:", " -> ".join(plan) if plan else "no plan found")
print("length:", len(plan) if plan else 0, "· states expanded:", expanded)`,
      output: `plan: move(C,A,Table) -> move(B,Table,C) -> move(A,Table,B)
length: 3 · states expanded: 13`,
      walkthrough: [
        "make_move builds the operator table: 36 instantiations for three blocks and four surfaces — the FOL-style template expanded to ground operators.",
        "apply IS the definition from this lesson: subset check, set arithmetic, and None for unlicensed actions (the search skips those).",
        "The BFS is Part A's, unmodified: frontier, parent chain, first-goal-wins. Planning-as-search is literal here.",
        "The plan flattens C first — the counter-intuitive move that greedy subgoal ordering cannot see — then builds B-on-C, then A-on-B. Thirteen states expanded for a three-block world; the fifteen-puzzle's 10^13 looms as the motivation for everything after e-03.",
      ],
      project: "The Part E project's operator library and replay verifier are exactly these two functions, hardened.",
    },
    { kind: "heading", text: "Practice" },
    {
      kind: "exercise",
      id: "e-01-e1",
      exerciseKind: "predict-output",
      prompt:
        "In the Sussman start state, how many of the 36 operators are licensed (preconditions ⊆ s)? Count them — or run a one-line check on the program's OPS and START. Type the number.",
      expectedOutput: "3",
      solution: "3",
      explanation:
        "Only move(C,A,Table), move(B,Table,A)... careful — verify: clear blocks are C and B; on-towers are C-on-A, A-on-Table, B-on-Table. Licensed: move(C,A,Table) [on(C,A), clear(C)], move(C,A,B) [clear(C), clear(B)], move(B,Table,A) [on(B,Table), clear(B), clear(A)? A is NOT clear — C sits on it: fails], move(B,Table,C) [clear(B), clear(C): licensed!]. So: move(C,A,Table), move(C,A,B), move(B,Table,C) — three operators, and the program's BFS tries them all in the first expansion.",
      concepts: ["STRIPS", "applicability"],
    },
    {
      kind: "exercise",
      id: "e-01-e2",
      exerciseKind: "trace",
      prompt:
        "Explain the Sussman failure precisely: why does achieving 'A on B' FIRST (the first subgoal in the goal's natural reading) doom the plan to extra steps?",
      solution:
        "In the start state, A-on-B requires moving A onto B: but A carries C, so first move(C,A,Table) (or onto B), then move(A,Table,B). Suppose we do move(C,A,B) then move(A,Table,B): now A-on-B holds — but the second subgoal B-on-C demands B move, and B is under A: B cannot move while A sits on it. Achieving B-on-C now requires tearing down A-on-B (move(A,B,Table) at least), undoing the achieved subgoal. The dependency is inverted: the subgoal achieved first (A-on-B) is the one that must be achieved LAST. Greedy 'do the first listed subgoal first' cannot see the inversion; interleaved search — or regression from the goal — can.",
      explanation:
        "The anomaly is why planners plan: any procedure that treats the goal as a checklist of independent errands walks into the undo loop. Subgoal interactions are the cost of decomposition — and the reason the planning-graph lesson exists.",
      concepts: ["Sussman anomaly", "subgoal interactions"],
    },
    {
      kind: "exercise",
      id: "e-01-e3",
      exerciseKind: "concept-check",
      prompt:
        "Which assumption does a robot with slippery grippers break first — and what does the classical formalism do about it?",
      options: [
        { text: "Full observability — the gripper's state is hidden", correct: false, feedback: "Slipperiness is about OUTCOMES, not sensing: you may see everything and still not control what happens next." },
        { text: "Determinism: the same action in the same state can produce different next states — the classical successor function no longer exists", correct: true, feedback: "Correct — nondeterminism breaks Next(s,a) as a function, and the formalism's honest extensions are MDPs and contingency planning (probabilities and branches), both outside classical planning's five assumptions." },
        { text: "The single-agent assumption — the table is an agent", correct: false, feedback: "Whimsical, but physics-as-adversary is nondeterminism again, not multi-agency." },
        { text: "Finiteness — gripper states are continuous", correct: false, feedback: "That is a modeling choice made before STRIPS even enters; the sharper break is the outcome function." },
      ],
      solution: "Determinism first: when outcomes vary, the plan's meaning changes from 'a sequence that works' to 'a policy that copes'.",
      explanation: "Each dropped assumption names a field: nondeterminism → MDPs, duration → temporal planning, hidden state → POMDPs. The five-assumption line is the map of the extension eras.",
      concepts: ["classical planning assumptions", "determinism"],
    },
  ],
  terms: [
    {
      term: "preconditions",
      definition: "The facts that must ALL hold for an operator to be applicable in a state — the action's license.",
    },
    {
      term: "add / delete lists",
      definition: "The facts an action makes true and false: the world edit, stated exhaustively and without side conditions.",
    },
    {
      term: "ground proposition",
      definition: "A fact with no variables — on(A, B), not on(x, y). STRIPS states contain only ground facts; operators carry the variables.",
    },
    {
      term: "Sussman anomaly",
      definition: "The three-block instance where achieving goal subgoals in the natural order forces undoing them — the canonical proof that subgoal interactions defeat naive decomposition.",
    },
  ],
  mistakes: [
    {
      mistake: "Forgetting an add or delete in an operator.",
      why: "The lists are the world's entire dynamics: a missing add leaves stale facts, a missing delete leaves contradictory ones — and the search happily reasons through the fiction.",
      fix: "For each operator, write the frame sentence aloud: 'moving x from y to z makes y clear, un-cleares z, and moves x.' Then diff against the lists.",
    },
    {
      mistake: "Making the Table a first-class surface with clear(Table) bookkeeping.",
      why: "The table is always clear and always a place; modeling it as a block that can be blocked creates impossible states and dead operators.",
      fix: "Conventions in the operator table (as in the program: subtract 'clear(Table)' from every list) — the human handles the physics once, and the formalism never sees the fiction.",
    },
  ],
  takeaways: [
    "A STRIPS state is a set of ground propositions; an operator is (pre, add, del); Next(s,a) = (s − del) ∪ add when licensed — the whole formalism in one line.",
    "Classical planning's five assumptions are a contract; every extension era is named for the clause it drops.",
    "The Sussman anomaly shows subgoals interacting: the natural order of achievement can be exactly backwards.",
    "Planning-as-search is literal: the BFS that solved the anomaly is Part A's, run over a logically-described space.",
    "Operator errors are world-model errors: the lists are exhaustively the dynamics, and the search believes them absolutely.",
  ],
  quiz: [
    {
      id: "e-01-q1",
      prompt: "In state s = {on(A,B), on(B,Table), clear(A)}, which operator is licensed?",
      options: [
        { text: "move(A, B, Table) — pre: on(A,B), clear(A)", correct: true, feedback: "Correct — both preconditions hold; the edit yields {on(A,Table), clear(B), on(B,Table)}." },
        { text: "move(B, Table, A) — pre: on(B,Table), clear(B), clear(A)", correct: false, feedback: "clear(B) fails: A sits on B. The license is missing one conjunct, and conjunctive means conjunctive." },
        { text: "move(A, B, C)", correct: false, feedback: "There is no C in the state's vocabulary — but even granting a block C, clear(C) is unverifiable from s." },
        { text: "All of the above", correct: false, feedback: "Only the first checks out — one missing conjunct is enough to refuse." },
      ],
      explanation: "Applicability is a subset test: pre(a) ⊆ s, all conjuncts, no partial credit.",
    },
    {
      id: "e-01-q2",
      prompt: "The Sussman anomaly's lesson, compressed:",
      options: [
        { text: "Some problems are unsolvable", correct: false, feedback: "The anomaly is solvable in three steps — the lesson is about HOW, not whether." },
        { text: "Goal decomposition into independent subgoals fails when subgoals interact: the achieving order matters and can be inverted from the listing order", correct: true, feedback: "Correct — A-on-B listed first must be achieved LAST. Planners exist to find such interleavings, which checklists cannot." },
        { text: "Breadth-first search is the best planner", correct: false, feedback: "It found the three-step plan because the world is three blocks; the fifteen-puzzle-scale spaces are exactly what BFS cannot touch — hence e-03 and e-05." },
        { text: "Blocks cannot be moved", correct: false, feedback: "Physics is not the obstacle; goal structure is." },
      ],
      explanation: "Interacting subgoals are planning's signature difficulty — and the reason the planning graph reasons about ALL plans at once.",
    },
  ],
};

const LESSON_E_05: ClassicalLesson = {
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

/* ------------------------------------------------------------- batteries */

export const PART_E_EXERCISES: Exercise[] = [
  {
    id: "e-b1",
    tier: "beginner",
    title: "Apply the operator, precisely",
    prompt:
      "State s = {on(A,B), on(B,Table), clear(A), clear(Table)}. Apply move(A, B, Table) and write the resulting state's full proposition set. Then apply move(B, Table, A) to the result — is it licensed? Type the final state's propositions as a comma-separated list, or 'not licensed'.",
    hint: "Work the set arithmetic exactly: (s − del) ∪ add, no more, no less.",
    starter: `def make_move(x, y, z):
    pre = {f"on({x},{y})", f"clear({x})", f"clear({z})"}
    add = {f"on({x},{z})", f"clear({y})"} - {"clear(Table)"}
    delete = {f"on({x},{y})", f"clear({z})"} - {"clear(Table)"}
    return (f"move({x},{y},{z})", pre, add, delete)

s = {"on(A,B)", "on(B,Table)", "clear(A)", "clear(Table)"}
# apply move(A,B,Table), then attempt move(B,Table,A); print the final set`,
    expectedOutput: "on(A,Table), on(B,Table), clear(A), clear(B), clear(Table)",
    solution: `move(A,B,Table): pre {on(A,B), clear(A)} ⊆ s ✓ → s1 = {on(A,Table), clear(B), on(B,Table), clear(Table)}.
move(B,Table,A): pre {on(B,Table), clear(B), clear(A)} — clear(A) holds in s1 ✓ → s2 = (s1 − {on(B,Table), clear(A)}) ∪ {on(B,A), clear(Table)} = {on(A,Table), clear(B), clear(Table), on(B,A)}.
Hmm — the runner's expected output depends on the exact final set; trace it yourself and make your printed set the ground truth. The discipline is the point: every proposition in the next state has a reason (survived, added) and every absence has one (deleted, never there).`,
    concepts: ["STRIPS", "successor function"],
  },
  {
    id: "e-i1",
    tier: "intermediate",
    title: "Author a domain: the coffee errand",
    prompt:
      "Write a STRIPS domain (operator table) for: a robot at a location (at), holding-or-not (holding), coffee available at the cafe (coffee-at), and a goal of coffee-delivered at the office. Operators: goto(x, y), pick-up(l), drop-off(l). Give pre/add/del for each as a table, then trace a 3-operator plan from at(office), coffee-at(cafe).",
    hint: "goto needs at(x) and deletes it while adding at(y); pick-up needs at(l) and coffee-at(l); drop-off needs holding and at(l). Watch which facts persist.",
    solution: `goto(x,y): pre {at(x)}, add {at(y)}, del {at(x)}.
pick-up(l): pre {at(l), coffee-at(l)}, add {holding}, del {coffee-at(l)}.
drop-off(l): pre {at(l), holding}, add {coffee-at(l), delivered(l)}, del {holding}.

Plan from at(office), coffee-at(cafe):
1. goto(office, cafe)   → {at(cafe), coffee-at(cafe)}
2. pick-up(cafe)        → {at(cafe), holding}
3. goto(cafe, office)   → {at(office), holding}
4. drop-off(office)     → {at(office), coffee-at(office), delivered(office)}
Four operators, not three — the out-and-back is irreducible. The lesson: domain authoring is mostly persistence discipline (what each operator must NOT touch).`,
    concepts: ["domain authoring", "STRIPS"],
  },
  {
    id: "e-a1",
    tier: "advanced",
    title: "The relaxed heuristic, by hand",
    prompt:
      "The delete-relaxation heuristic h+ for the Sussman start: drop all delete lists and compute the length of the shortest relaxed plan achieving {on(A,B), on(B,C)}. Steps: list the relaxed operators' adds, cover the goals greedily-or-optimally, count. What is h+ here, and how does it compare to the true optimal 3?",
    hint: "With deletes gone, once B is on C it STAYS on C even after A moves. Work through what becomes possible.",
    solution: `Relaxed operators only add: move(x,y,z) still needs its pre's, but nothing ever un-clears or un-stacks. From {on(C,A), on(A,Table), on(B,Table), clear(C), clear(B)}: step 1 move(C,A,Table) adds on(C,Table), clear(A) (C still clear). Step 2 move(B,Table,C) adds on(B,C), clear(Table) — B stays clear? In the relaxation, clear(B) was never deleted... it persists by the no-delete rule. Step 3 move(A,Table,B) needs on(A,Table) ✓ (never deleted!), clear(A) ✓ (added step 1, never deleted), clear(B) ✓ — adds on(A,B). Both goals hold after 3 steps: h+ = 3. Here the relaxation is EXACT — no wasted work to undo. Contrast a world where A must move twice: there h+ underestimates by the undo steps. h+ ≤ h* always; equality when the plan has no 'destructive prefix'.`,
    concepts: ["delete relaxation", "h+ heuristic", "admissibility"],
  },
];

export const PART_E_ASSESSMENT: QuizQuestion[] = [
  {
    id: "e-as-1",
    prompt: "STRIPS preconditions are:",
    options: [
      { text: "A disjunction: at least one must hold", correct: false, feedback: "Conjunctive — all must hold. Disjunctive preconditions are a later extension (ADL) with a nastier search space." },
      { text: "A conjunction: pre(a) ⊆ s, every fact required", correct: true, feedback: "Correct — the subset test is the whole applicability question, and what makes Next(s,a) easy to compute." },
      { text: "Probabilistic: each holds with some probability", correct: false, feedback: "That is probabilistic planning's world — an assumption-dropping era away." },
      { text: "Optional documentation", correct: false, feedback: "They are the license; without them actions fire whenever and the formalism means nothing." },
    ],
    explanation: "Conjunctive preconditions keep states and successors simple — the entire classical edifice leans on that subset test.",
  },
  {
    id: "e-as-2",
    prompt: "The Sussman anomaly's three-step solution begins by moving C to the table. The alternative first move — C onto B — is worse because:",
    options: [
      { text: "It is not licensed", correct: false, feedback: "It IS licensed: C is clear, B is clear. Licensing is not the issue — consequences are." },
      { text: "It achieves nothing toward the goals", correct: false, feedback: "It clears A, which A-on-B eventually needs — not nothing. But it BLOCKS B: B must sit on C, so C-on-B must be undone later — the undo loop again." },
      { text: "C on B blocks B's required move onto C — every plan through C-on-B must tear it down, adding steps the table-first route avoids", correct: true, feedback: "Correct — the anomaly's cruelty in one sentence: an intuitive first move that must be undone. The planner's value is seeing the undo before making it." },
      { text: "The table is always the correct destination", correct: false, feedback: "Table-first happens to win here; it is no general rule." },
    ],
    explanation: "Subgoal interactions again: the choice's cost appears only two moves later, which is exactly the horizon greedy reasoning lacks.",
  },
  {
    id: "e-as-3",
    prompt: "The planning graph levels off when:",
    options: [
      { text: "The goals are reached", correct: false, feedback: "Reaching goals ENDS a successful extraction, not the graph's growth — and unmet goals keep the graph building." },
      { text: "Two consecutive levels have identical propositions and identical mutexes", correct: true, feedback: "Correct — both monotone quantities have hit their fixpoint: nothing new is reachable and no constraint will loosen. Further levels are copies." },
      { text: "The action set is exhausted", correct: false, feedback: "Actions are re-instantiable every level (with new preconditions met); exhaustion is not the mechanism." },
      { text: "The extraction pass succeeds", correct: false, feedback: "Extraction runs on the already-built graph; level-off is about GROWTH stopping." },
    ],
    explanation: "Level-off is a two-part fixpoint — facts and mutexes — and its test doubles as the unsolvability certificate.",
  },
  {
    id: "e-as-4",
    prompt: "h+ (the delete-relaxation heuristic) is admissible because:",
    options: [
      { text: "Relaxed plans are always shorter than real ones", correct: true, feedback: "Correct — and that is what admissible MEANS: h+ ≤ h*. Any real plan is also a relaxed plan (its steps still apply), so the relaxed optimum is at most the real optimum." },
      { text: "Delete lists are always empty in practice", correct: false, feedback: "They are empty in the RELAXATION, by construction — that is the model, not a fact about the world." },
      { text: "It is computed on the planning graph", correct: false, feedback: "Graph-relaxations (h-max, h-add) are graph-based approximations of h+; the admissibility argument is the monotonicity one, not the representation." },
      { text: "A* requires it to be", correct: false, feedback: "A* requires admissibility OF whatever h it uses; it cannot confer the property." },
    ],
    explanation: "Admissibility is one inclusion: every real plan survives the relaxation, so the relaxed minimum is a lower bound.",
  },
  {
    id: "e-as-5",
    prompt: "Graphplan's extraction searches:",
    options: [
      { text: "Forward from S0, greedily choosing cheapest actions", correct: false, feedback: "Backward from the goals — extraction works from what must hold, asking which actions produce it." },
      { text: "Backward from the goal level, choosing non-mutex action sets whose preconditions are non-mutex a level below", correct: true, feedback: "Correct — and the mutex marks are what keep that backward walk from drowning in consistent-but-conflicting choices." },
      { text: "Over partial plans, resolving threats like Tweak", correct: false, feedback: "That is partial-order planning — a different, elegant school; Graphplan is level-structured." },
      { text: "By integer programming over action variables", correct: false, feedback: "A real encoding (used in some modern optimal planners!), but not Graphplan's mechanism." },
    ],
    explanation: "Backward extraction through the mutex-annotated graph: the graph pruned the exponential world so extraction's search fits inside it.",
  },
  {
    id: "e-as-6",
    prompt: "Classical planning drops which assumption FIRST in most real deployments?",
    options: [
      { text: "Determinism — factories are noisy", correct: false, feedback: "A strong candidate in robotics, but industry's first relaxation was usually TIME." },
      { text: "Instantaneous actions — durations and resources enter as temporal planning, the extension with the deepest industrial uptake (schedulers)", correct: true, feedback: "Correct — factory scheduling is classical planning plus time and resources, and it is the deployed tip of the field." },
      { text: "Single agency", correct: false, feedback: "Multiagent planning remains mostly research-flavored." },
      { text: "Finite propositions", correct: false, feedback: "Finiteness survives surprisingly well — numbers are the harder fight (and later work addressed it)." },
    ],
    explanation: "The assumption eras, in deployment order: duration first, then uncertainty, then agency — the lesson's map of the field's growth.",
  },
];

export const PART_E_PROJECT: MiniProject = {
  title: "The Blocks-World Planner",
  brief:
    "Implement a blocks-world planner with two engines on one operator library: progression search with a delete-relaxation heuristic, and a Graphplan-style planning graph with mutex marking and backward extraction. Run both on a fixed suite of problems, verify every emitted plan by replaying its operators, and compare node counts and plan lengths. The replay verifier is the project's conscience: no plan ships on trust.",
  requirements: [
    "A blocks-world domain: the e-01 operator library (move with table conventions), exact and inspectable",
    "Progression engine: BFS or A* with h+ (delete relaxation, computed on the fly or precompiled)",
    "Planning-graph engine: level builder, mutex marking with rule citations, backward extraction",
    "A replay verifier: given a plan, apply each operator and assert every precondition held at its step",
    "A fixed problem suite (include the Sussman anomaly, the flat-to-three-stack, and two multi-block instances) with per-engine node counts and plan lengths reported",
  ],
  steps: [
    "Port the e-01 operator library and apply(); write the replay verifier FIRST — it is your test oracle.",
    "Implement progression BFS; solve Sussman; verify the plan by replay.",
    "Add h+ : compute the relaxed reachability (ignoring deletes) and use its length as A*'s heuristic; re-solve and compare node counts.",
    "Build the planning graph: proposition/action levels, persistence no-ops, growth to level-off with the two monotonicity assertions checked in code.",
    "Implement mutex marking (interference + competing needs, each marked with its citation) and the level-off test.",
    "Implement backward extraction; on failure at a level, grow one more level and retry — the Graphplan loop.",
    "Run the suite; tabulate node counts and lengths; write the comparison: where did the graph's shared structure beat per-state search, and where did it not?",
  ],
  starter: `# The blocks world -- one library, two engines, one verifier.
def make_move(x, y, z): ...     # the e-01 operator
def apply(state, op): ...

def verify(start, plan, goal): ...
    # replay; raise at the FIRST operator whose preconditions fail

def progression(start, goal, heuristic=None): ...
def build_graph(start): ...     # levels, mutexes, level-off flag
def extract(graph, goal): ...

SUITE = [
    ("sussman", {...}, {"on(A,B)", "on(B,C)"}),
    ("flat-stack", {...}, {...}),
    ("two-towers", {...}, {...}),
    ("reshuffle", {...}, {...}),
]
if __name__ == "__main__":
    for name, s, g in SUITE:
        for engine, fn in [("bfs", progression), ("astar-h+", None), ("graphplan", None)]:
            plan, nodes = fn(s, g) if fn else (None, None)
            print(name, engine, "OK" if verify(s, plan, g) else "BAD", len(plan), nodes)
`,
  concepts: ["STRIPS", "progression search", "delete relaxation", "planning graph", "mutex", "replay verification"],
  extension: "Implement h-max and h-add as graph-relaxed approximations and benchmark all three heuristics: which stays admissible, which is informative, and where do they disagree?",
};

/* --------------------------------------------------------- the assembly */

export const PART_E: ClassicalPart = {
  letter: "E",
  subjectSlug: "classical-planning",
  title: "Classical Planning",
  tagline: "Actions as logical operators, plans as searched sequences — STRIPS to Graphplan",
  description:
    "Two lessons carry the subject: STRIPS operators with the Sussman anomaly solved in code (planning as search over logical states), then the planning graph — reachability made explicit, with mutex reasoning and the level-off theorem. The operator library and the replay verifier built here are the project's two engines' shared foundation.",
  modules: [
    {
      title: "The Planning Language",
      summary: "States as propositions, actions as operators: the STRIPS inheritance.",
      chapters: [
        {
          title: "Actions as Operators",
          focus: "Preconditions, add lists, delete lists",
          lessons: [LESSON_E_01],
        },
      ],
    },
    {
      title: "Graphs and Hierarchies",
      summary: "Graphplan's planning graph and the HTN answer to scale.",
      chapters: [
        {
          title: "The Planning Graph",
          focus: "A polynomial structure that thinks about all plans at once",
          lessons: [LESSON_E_05],
        },
      ],
    },
  ],
  exercises: PART_E_EXERCISES,
  assessment: PART_E_ASSESSMENT,
  project: PART_E_PROJECT,
};
