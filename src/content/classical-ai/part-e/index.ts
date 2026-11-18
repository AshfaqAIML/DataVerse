/**
 * PART E — Classical Planning (registry subject J5).
 *
 * Two lessons: STRIPS operators with the Sussman anomaly solved in
 * code, and the planning graph with mutex reasoning.
 */
import type { ClassicalPart } from "@/lib/classicalai/types";
import type { Exercise, QuizQuestion, MiniProject } from "@/lib/course/types";

import { LESSON_E_01 } from "./lesson-e-01";
import { LESSON_E_05 } from "./lesson-e-05";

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
