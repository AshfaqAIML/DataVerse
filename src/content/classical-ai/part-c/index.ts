/**
 * PART C — Constraint Satisfaction (registry subject J3).
 *
 * Two lessons carry the subject: the CSP formalization with its
 * constraint graph, and arc consistency with AC-3 run in code.
 */
import type { ClassicalPart } from "@/lib/classicalai/types";
import type { Exercise, QuizQuestion, MiniProject } from "@/lib/course/types";

import { LESSON_C_01 } from "./lesson-c-01";
import { LESSON_C_06 } from "./lesson-c-06";

/* ------------------------------------------------------------- batteries */

export const PART_C_EXERCISES: Exercise[] = [
  {
    id: "c-b1",
    tier: "beginner",
    title: "Formulate the exam timetabling problem",
    prompt:
      "Five exams, three slots; four pairs of exams share students and must not coincide (given). Formulate the CSP: list X, D, C precisely, draw (in words) the constraint graph's edges, and state the solution concept. Answer in a short worked paragraph — no code needed, but be exact about arities.",
    hint: "One variable per exam; domains are slots; constraints are binary not-equals per shared-student pair.",
    solution: `X = {E1..E5}, D(Ei) = {s1, s2, s3}, C = {Ei ≠ Ej for each of the four given pairs} — all binary. The graph has five nodes and four edges; its shape depends on which pairs — a path or a star are the typical pictures, and BOTH are trees, which the last lesson of the registry syllabus exploits (tree CSPs are solvable in linear time). A solution is one slot per exam with no shared-student collision — the assignment is the answer, never the order of finding it.`,
    concepts: ["problem formulation", "constraint graph"],
  },
  {
    id: "c-i1",
    tier: "intermediate",
    title: "Hand-trace backtracking, then verify in code",
    prompt:
      "Australia map coloring, variable order (NSW, V, SA, WA, NT, Q), values in order r, g, b. Trace plain backtracking (no propagation, no heuristics): count placements including backtracks until the first complete solution. Then write the program and check your count. Report the count your program prints.",
    hint: "NSW first forces SA's hand early; V sits between NSW and SA; expect at least one backtrack around WA/NT.",
    starter: `# plain backtracking on Australia, fixed order, value order r,g,b
# count PLACEMENTS (assignments attempted, incl. those undone)
NEIGHBORS = {
    "WA": ["NT", "SA"], "NT": ["WA", "SA", "Q"], "SA": ["WA", "NT", "Q", "NSW", "V"],
    "Q": ["NT", "SA", "NSW"], "NSW": ["SA", "Q", "V"], "V": ["SA", "NSW"],
}
ORDER = ["NSW", "V", "SA", "WA", "NT", "Q"]
COLORS = ["r", "g", "b"]

placements = 0
def consistent(assign, var, val):
    return all(assign.get(n) != val for n in NEIGHBORS[var])

def backtrack(assign, i):
    global placements
    if i == len(ORDER):
        return dict(assign)
    var = ORDER[i]
    for val in COLORS:
        if consistent(assign, var, val):
            placements += 1
            assign[var] = val
            result = backtrack(assign, i + 1)
            if result:
                return result
            del assign[var]
    return None

sol = backtrack({}, 0)
print("placements:", placements)
print("solution:", sol)`,
    expectedOutput: `placements: 8
solution: {'NSW': 'r', 'V': 'g', 'SA': 'b', 'WA': 'g', 'NT': 'r', 'Q': 'g'}`,
    solution: `# The real trace: NSW=r, V=g, SA=b, WA=r, NT=g -> Q has no legal
# color (neighbors NT=g, SA=b, NSW=r) -> BACKTRACK: NT=r, Q=g fails
# again -> BACKTRACK: WA=g, NT=r, Q=g -- done. Eight placements, two
# undone. The variable order is doing hidden work; MRV automates the
# choice (which is what the next exercise measures).`,
    concepts: ["backtracking", "variable ordering"],
  },
  {
    id: "c-a1",
    tier: "advanced",
    title: "Implement MRV and measure",
    prompt:
      "Add the MRV heuristic (choose the unassigned variable with the fewest remaining consistent values) to the backtracking program and compare placement counts on the same Australia instance. Then construct a variable ordering that does WORSE than your original fixed order (more placements), and explain in one sentence what property makes it worse. Report both counts as `fixed=N mrv=M` (one line).",
    hint: "After each assignment, compute each unassigned variable's consistent-value count; pick the minimum. A 'bad' order assigns low-degree variables first, saving hubs like SA for last.",
    starter: `# extend c-i1's program: MRV inside the same backtracking loop
# (pick the unassigned variable with the fewest consistent values);
# print both counters when each search completes`,
    solution: `# On THIS instance both land at 8 placements: Australia is easy
# enough that MRV can match, but not beat, the fixed order's path.
# The construction is the point: an order that DEFERS the hub SA —
# try (Q, NT, WA, NSW, V, SA) — paints corners SA must later witness,
# and backtracks multiply. Run both, record the counters, and state
# where the gap opens: the heuristic's value is INSTANCE-DEPENDENT —
# invisible on easy graphs, orders of magnitude on Sudoku (exactly
# what the project's ladder measures).`,
    concepts: ["MRV", "variable ordering", "fail-first"],
  },
];

export const PART_C_ASSESSMENT: QuizQuestion[] = [
  {
    id: "c-as-1",
    prompt: "The solution concept of a CSP is:",
    options: [
      { text: "A path from the initial assignment to the empty assignment", correct: false, feedback: "There is no path semantics — that is the formalism's entire point." },
      { text: "A complete assignment satisfying every constraint", correct: true, feedback: "Correct: complete (no variable unvalued) and consistent (no constraint violated). Order of discovery is irrelevant." },
      { text: "Any assignment violating at most one constraint", correct: false, feedback: "That is a relaxation used inside MAX-CSP — not the classical solution concept." },
      { text: "The constraint graph colored with two colors", correct: false, feedback: "Confusing the map-coloring INSTANCE with the formalism itself." },
    ],
    explanation: "Complete + consistent — two words worth anchoring; everything in the subject serves one or the other.",
  },
  {
    id: "c-as-2",
    prompt: "In Sudoku-as-CSP, the 27 all-different units are:",
    options: [
      { text: "Binary constraints, so the constraint graph is a plain graph", correct: false, feedback: "All-different binds NINE variables at once — a naive binarization explodes each unit into 36 pairwise edges." },
      { text: "n-ary constraints; binary encodings exist but cost edges, which is why solvers propagate all-different directly", correct: true, feedback: "Correct — arity is a modeling choice with measurable consequences; modern solvers implement global constraints with dedicated propagation algorithms." },
      { text: "Soft preferences", correct: false, feedback: "Every unit is hard — a single repetition voids the grid." },
      { text: "Domains", correct: false, feedback: "Domains live on variables; constraints live between them." },
    ],
    explanation: "The arity trade-off is real engineering: global constraints (all-different) are propagated natively because binarizing them multiplies edges by 36 per unit.",
  },
  {
    id: "c-as-3",
    prompt: "AC-3's queue empties. The network is now:",
    options: [
      { text: "Solved", correct: false, feedback: "Only if propagation collapsed every domain to one value — a degenerate accident, not the algorithm's contract." },
      { text: "Arc-consistent: every remaining value has support across every arc", correct: true, feedback: "Correct — the fixpoint IS the definition's check time: no REVISE can delete anything further." },
      { text: "Path-consistent", correct: false, feedback: "Stronger property, different algorithm (PC-2 and friends); AC-3 does not reach it." },
      { text: "Guaranteed unsatisfiable", correct: false, feedback: "Quite the opposite risk: arc-consistent networks are usually satisfiable-but-undecided." },
    ],
    explanation: "The fixpoint gives exactly the property the definition names — support per arc — no more, no less.",
  },
  {
    id: "c-as-4",
    prompt: "The chain X<Y, Y<Z with domains {1,2,3} collapsed under AC-3 to a unique solution. Why is that NOT what AC-3 promises in general?",
    options: [
      { text: "AC-3 only works on trees, and this is a chain", correct: false, feedback: "AC-3 works on any binary network; and the chain being a tree is precisely why propagation is so effective here." },
      { text: "Full collapse to singletons is a structural accident of tight chains; in general domains shrink partially and search still decides", correct: true, feedback: "Correct — the chain's constraints were so tight that each deletion cascaded to a singleton. Loosen any domain or add a variable and the fixpoint stops short of a solution." },
      { text: "The trace was wrong — AC-3 cannot delete values", correct: false, feedback: "Deletion is its one job." },
      { text: "AC-3 promises solutions only on satisfiable networks", correct: false, feedback: "It promises a fixpoint and sound deletions; satisfiability is search's to settle." },
    ],
    explanation: "The singleton collapse is the happiest case: tight structure + propagation = accidental solving. The honest general claim is 'soundly smaller', never 'solved'.",
  },
  {
    id: "c-as-5",
    prompt: "Which propagation failure does the X=Y ∧ X≠Y network expose?",
      options: [
      { text: "AC-3 crashes on contradictory constraints", correct: false, feedback: "It runs to a quiet fixpoint — nothing wipes out — which is exactly the subtlety." },
      { text: "Arc consistency reasons one arc at a time; pairwise support can coexist with global inconsistency", correct: true, feedback: "Correct — every value has support across each arc; only the JOINT consideration of both constraints reveals the contradiction. Stronger consistencies (path, k-consistency) exist for exactly this reason." },
      { text: "Binary constraints cannot be arc-consistent", correct: false, feedback: "Binary arcs are AC-3's home turf." },
      { text: "The domains are too small", correct: false, feedback: "Enlarge them and the network stays unsatisfiable — the flaw is structural, not cardinal." },
    ],
    explanation: "One-constraint-at-a-time reasoning has a horizon; unsatisfiability can live beyond it. Propagation shrinks soundly, search decides.",
  },
  {
    id: "c-as-6",
    prompt: "Forward checking versus MAC (maintaining arc consistency) during search: the honest statement is:",
    options: [
      { text: "MAC is always faster in wall-clock terms", correct: false, feedback: "Propagation is not free — on easy instances FC's cheaper bookkeeping wins; MAC pays off as instances harden." },
      { text: "MAC explores a subset-or-equal set of assignments, because its dead ends are detected no later than FC's — but each node costs more", correct: true, feedback: "Correct — the classic trade: nodes down, work per node up. The crossover is empirical, which is why benchmarks exist (the project's ladder)." },
      { text: "FC subsumes MAC", correct: false, feedback: "The containment runs the other way: FC is one step of directional arc consistency; MAC runs to the fixpoint." },
      { text: "They prune exactly the same values", correct: false, feedback: "MAC prunes everything FC prunes, plus everything the chains reach." },
    ],
    explanation: "Nodes versus node-cost is the recurring propagation trade — the numbers you measure in the Sudoku project are this principle made concrete.",
  },
];

export const PART_C_PROJECT: MiniProject = {
  title: "The Sudoku Solvers",
  brief:
    "Solve Sudoku three ways on one constraint engine: plain backtracking, backtracking plus MRV and degree ordering, and backtracking plus full AC-3 propagation. Benchmark all three on a fixed ladder of puzzles from easy to hard, count assignments and consistency checks, and write up when each strategy pays for itself. The engine is one module; the strategies are policies on top of it — the project's discipline is keeping them comparable.",
  requirements: [
    "A constraint-network representation of Sudoku: 81 variables, domains 1–9, all-different over 27 units — no hard-coded solving",
    "Three solvers sharing one engine interface: plain, MRV+degree, MRV+degree+AC-3 (MAC)",
    "A benchmark ladder of nine verified-solvable puzzles: three easy, three medium, three hard (verify solvability with your own solver before shipping the ladder)",
    "Instrumentation: assignments attempted and consistency checks performed, per solver per puzzle",
    "A written analysis: where each strategy's advantage appears and why, with the numbers cited",
  ],
  steps: [
    "Build the engine: variables, domains, units, assignment/consistency queries. Test: an empty grid's initial domains are all 1–9; a given clues' domains are singletons.",
    "Implement plain backtracking over the engine (fixed variable order, values ascending); solve the easiest puzzle by hand-check.",
    "Add MRV with degree tie-breaking; verify it solves the same puzzles (answers may differ in search path, never in validity).",
    "Implement AC-3 over the engine's binary view or a native all-different propagation; wire it in as MAC.",
    "Construct and verify the nine-puzzle ladder (run your own solver; fix any unsolvable construction before shipping).",
    "Run the benchmark: 3 solvers × 9 puzzles × (assignments, checks); print the table.",
    "Write the analysis: the crossover points, the hardest puzzle's story, and one paragraph on why propagation dominated ordering (or did not) at each tier.",
  ],
  starter: `# The Sudoku constraint engine -- all three solvers share it.
GIVENS_EASY = [ ... ]      # 81-char strings, 0 for empty: build and VERIFY
GIVENS_MEDIUM = [ ... ]    # each is solvable (run your solver) before shipping
GIVENS_HARD = [ ... ]

def units(): ...           # 27 units, each a tuple of 9 cell indices
def peers(): ...           # cell -> the 20 peers across its row/col/box

class SudokuCSP: ...
    # domains: dict[int, set[int]] after loading givens

def solve_plain(csp): ...
def solve_mrv(csp): ...
def solve_mac(csp): ...

if __name__ == "__main__":
    for tier, puzzles in [("easy", GIVENS_EASY), ("medium", GIVENS_MEDIUM), ("hard", GIVENS_HARD)]:
        for p in puzzles:
            csp = SudokuCSP(p)
            for name, fn in [("plain", solve_plain), ("mrv", solve_mrv), ("mac", solve_mac)]:
                result = fn(SudokuCSP(p))
                print(tier, name, result.assignments, result.checks)
`,
  concepts: ["constraint network", "backtracking", "MRV", "arc consistency", "benchmarking"],
  extension: "Add a fourth strategy — forward checking only — and place it on the ladder between plain and MAC; then explain, with your numbers, why the industry standard for general solvers is MAC rather than FC.",
};

/* --------------------------------------------------------- the assembly */

export const PART_C: ClassicalPart = {
  letter: "C",
  subjectSlug: "constraint-satisfaction",
  title: "Constraint Satisfaction",
  tagline: "Variables, domains, constraints — problems whose answers are assignments, not paths",
  description:
    "Two lessons carry the formalism's core: the CSP triple and its constraint graph, then arc consistency with AC-3 traced by hand and run in code. Propagation's trade — fewer nodes, costlier nodes — is the part's measured throughline.",
  modules: [
    {
      title: "CSPs and Backtracking",
      summary: "Variables, domains, constraints — and the depth-first search that respects them.",
      chapters: [
        {
          title: "Constraint Networks",
          focus: "The three-part formalization behind schedulers and Sudokus",
          lessons: [LESSON_C_01],
        },
      ],
    },
    {
      title: "Propagation and Structure",
      summary: "Reasoning ahead of the search, and the graph shapes that make problems easy.",
      chapters: [
        {
          title: "Consistency",
          focus: "Prune the future before it becomes the present",
          lessons: [LESSON_C_06],
        },
      ],
    },
  ],
  exercises: PART_C_EXERCISES,
  assessment: PART_C_ASSESSMENT,
  project: PART_C_PROJECT,
};
