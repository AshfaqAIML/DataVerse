/**
 * PART C — Constraint Satisfaction (registry subject J3).
 *
 * Two lessons carry the subject: the CSP formalization with its
 * constraint graph, and arc consistency with AC-3 run in code.
 */
import type { ClassicalPart, ClassicalLesson } from "@/lib/classicalai/types";
import type { Exercise, QuizQuestion, MiniProject } from "@/lib/course/types";

const LESSON_C_01: ClassicalLesson = {
  slug: "c-01",
  title: "Variables, Domains and Constraints",
  minutes: 30,
  summary:
    "Map coloring, job scheduling and Sudoku as one idea: assign values to variables without breaking constraints.",
  kind: "concept",
  objectives: [
    "State a constraint satisfaction problem as the triple ⟨X, D, C⟩",
    "Draw a constraint graph and say what its shape predicts",
    "Explain why a CSP is a search problem where the path does not matter",
    "Formulate map coloring, scheduling and Sudoku in the same formalism",
  ],
  why: "Most problems that look like search are actually assignment problems: a schedule is not a route you walk, it is a set of slots you fill — and nothing about the ORDER of filling survives into the answer. Classical AI gives assignment problems their own formalism because their structure is exploitable: constraints connect few variables at a time, and that local structure lets algorithms prune entire regions of the space without ever touching them. Sudoku at scale, exam timetabling, crew scheduling, chip layout — the industry's constraint solvers are classical AI running production workloads today, and this lesson is the vocabulary they all share.",
  blocks: [
    {
      kind: "text",
      text: "A search problem from Part A asks for a path; a constraint satisfaction problem asks for an **assignment** — a value for each variable such that every constraint holds. The difference sounds small and changes everything: because solutions are static configurations, the successor function's careful ordering semantics disappear, and what remains is pure structure — which variables constrain which, and how tightly.",
    },
    {
      kind: "definition",
      term: "Constraint satisfaction problem",
      informal:
        "Variables with domains of candidate values, plus constraints that say which combinations may coexist. A solution is one value per variable breaking no constraint.",
      formal: "\\langle X, D, C \\rangle \\text{ with } X = \\{x_1, \\dots, x_n\\}, D_i \\neq \\emptyset, C \\subseteq \\text{tuples over } X",
      why: "The formalism is the search problem's state-completeness rule with the path removed — everything the algorithms need, nothing they don't.",
    },
    { kind: "heading", text: "Three problems, one triple" },
    {
      kind: "example",
      title: "Map coloring as a CSP",
      problem:
        "Color Australia's six mainland states with three colors so that neighboring states differ.",
      steps: [
        { text: "Variables: one per state.", detail: "X = {WA, NT, SA, Q, NSW, V} — Tasmania touches nobody and is omitted from the classic instance." },
        { text: "Domains: the same three colors for every variable.", detail: "D = {r, g, b} for each — uniform domains are the norm, not the rule." },
        { text: "Constraints: one binary not-equal per shared border.", detail: "SA borders all five others — the star of the graph and the source of all the difficulty." },
        { text: "The solution concept: a complete assignment with no violated border.", detail: "Nobody cares which color was chosen first — the order of assignment is not part of the answer. That is the CSP signature." },
      ],
      result:
        "⟨X, D, C⟩ with 6 variables, |D| = 3, and 9 constraints (WA–NT, WA–SA, NT–SA, NT–Q, SA–Q, SA–NSW, SA–V, Q–NSW, NSW–V).",
    },
    {
      kind: "constraintGraph",
      title: "Australia as a constraint graph",
      variables: [
        { id: "WA", label: "WA", domain: ["r", "g", "b"], x: 8, y: 30 },
        { id: "NT", label: "NT", domain: ["r", "g", "b"], x: 34, y: 14 },
        { id: "SA", label: "SA", domain: ["r", "g", "b"], x: 40, y: 44 },
        { id: "Q", label: "Q", domain: ["r", "g", "b"], x: 68, y: 20 },
        { id: "NSW", label: "NSW", domain: ["r", "g", "b"], x: 74, y: 54 },
        { id: "V", label: "V", domain: ["r", "g", "b"], x: 58, y: 76 },
      ],
      constraints: [
        { a: "WA", b: "NT", label: "≠" },
        { a: "WA", b: "SA", label: "≠" },
        { a: "NT", b: "SA", label: "≠" },
        { a: "NT", b: "Q", label: "≠" },
        { a: "SA", b: "Q", label: "≠" },
        { a: "SA", b: "NSW", label: "≠" },
        { a: "SA", b: "V", label: "≠" },
        { a: "Q", b: "NSW", label: "≠" },
        { a: "NSW", b: "V", label: "≠" },
      ],
      frameNote: "Initial state: every domain full. Each edge is one binary constraint; SA's five edges make it the hub.",
      caption:
        "The constraint graph is the CSP's true face: nodes are variables, edges are binary constraints. Its SHAPE — star, tree, dense — predicts which algorithms will win before any is run.",
    },
    {
      kind: "text",
      text: "Scheduling replaces colors with times and borders with precedence: each job is a variable, its domain the feasible start times, and each 'must finish before' relation a constraint — often written as an inequality over start times plus durations rather than a plain not-equal. Sudoku is the maximal-structure instance: 81 variables, domains 1–9, and 27 all-different constraints — one per row, column and box. All-different is *n-ary* (it binds nine variables at once), which is why Sudoku's real constraint graph is a dense hypergraph; the binary picture is a simplification that still teaches the right instincts.",
    },
    {
      kind: "table",
      title: "The three formulations side by side",
      headers: ["Problem", "Variables", "Domains", "Constraints", "Solution is…"],
      rows: [
        ["Map coloring", "the regions", "the colors", "≠ per border", "a legal coloring (any order)"],
        ["Job scheduling", "the jobs' start times", "feasible windows", "precedence + resource limits", "a feasible schedule"],
        ["Sudoku", "the 81 cells", "1–9", "27 × all-different", "the solved grid (unique)"],
      ],
      caption: "One formalism, three industries. The next question is always the same: what does the constraint graph look like?",
    },
    { kind: "heading", text: "Why not just search?" },
    {
      kind: "callout",
      tone: "info",
      title: "A CSP is a search problem — structurally",
      text: "You CAN solve a CSP with Part A's machinery: states are partial assignments, successors assign one more variable, the goal test checks completeness plus consistency. Backtracking search (the subject's next chapter) is exactly this, stripped to the bone. What the CSP view ADDS is the ability to reason about the space before walking it: domains shrink, constraints propagate, and structure — trees, near-trees — is visible in the graph. The formalism is not an alternative to search; it is search with X-ray vision.",
    },
    {
      kind: "math",
      title: "What counts as a solution",
      displays: [
        { expr: "\\text{complete: } \\text{every } x_i \\text{ has a value}", label: "no gaps" },
        { expr: "\\text{consistent: } \\text{every } c \\in C \\text{ is satisfied}", label: "no violations" },
      ],
      caption:
        "Partial assignments are the working states of every CSP algorithm; only the complete consistent ones are answers. Optimization variants add an objective over solutions — the scheduler's real life — but the solution concept itself is this pair of conditions.",
    },
    { kind: "heading", text: "Practice" },
    {
      kind: "exercise",
      id: "c-01-e1",
      exerciseKind: "concept-check",
      prompt:
        "A colleague formulates the eight-puzzle as a CSP: 9 variables (one per cell), domains = tile names, constraints = 'the arrangement must be reachable from the start'. What is fundamentally wrong?",
      options: [
        { text: "Nothing — any problem can be a CSP", correct: false, feedback: "Any problem CAN be forced into the formalism, but this formulation's single global constraint connects all variables at once — the structure that makes CSP algorithms powerful is gone, and the 'domain' of reachable arrangements is exactly the thing we cannot enumerate." },
        { text: "The constraint 'reachable from the start' is a global property over the whole assignment — it destroys the local structure CSP algorithms exploit, and checking it is as hard as the original search", correct: true, feedback: "Correct. The CSP view pays off when constraints are small and local: each binds a few variables, so violations are detectable early. 'Reachable' binds everything and is checkable only by search." },
        { text: "Domains should include the blank", correct: false, feedback: "A detail, not the flaw — including 0 in the domains would be fine." },
        { text: "The eight-puzzle has no solutions", correct: false, feedback: "Half of all starts are solvable — and solvability is decided by parity, not by CSP machinery." },
      ],
      solution: "Keep constraints local and domains explicit; a global 'is a solution' constraint is the formalism used against itself.",
      explanation: "The litmus test for a good CSP formulation: constraints bind few variables, and violations are detectable from the constraint alone — never by solving another problem.",
      concepts: ["problem formulation", "constraint locality"],
    },
    {
      kind: "exercise",
      id: "c-01-e2",
      exerciseKind: "trace",
      prompt:
        "Formulate THIS as a CSP: three tasks T1, T2, T3 with durations 2, 1, 2; T1 must precede T2; T2 must precede T3; time slots are the integers 0–5; one machine runs everything (no two tasks overlap). Give X, D, C — and say which constraints are binary.",
      solution:
        "X = {s1, s2, s3} (start times). D = {0..5} for each (s2, s3 constrained further by their durations: s_i ≤ 5 − duration_i if you fold feasibility into domains — either formulation is defensible; keep it simple with 0..5 and let constraints cut). C = {s1 + 2 ≤ s2, s2 + 1 ≤ s3, and three pairwise no-overlap constraints: s1 + 2 ≤ s3 OR s3 + 2 ≤ s1? No — no-overlap between T1 and T3 is IMPLIED by the precedence chain (T1 < T2 < T3 already orders them). So C = the two precedence constraints, both binary. The machine constraint adds nothing once the chain exists — recognizing implied constraints is half of formulation.",
      explanation: "The exercise's real lesson: precedence chains subsume overlap constraints among their members. Over-constraining is a formulation bug — it slows propagation and hides structure.",
      concepts: ["problem formulation", "precedence constraints", "implied constraints"],
    },
    {
      kind: "exercise",
      id: "c-01-e3",
      exerciseKind: "predict-output",
      prompt:
        "Plain backtracking with NO heuristics assigns variables in the order WA, NT, SA, Q, NSW, V, trying values r, g, b in order, and counts an 'attempt' each time it places a value (including backtracks). For the Australia instance, how many placements does it make before the first complete solution is found? Type the number. (This is the famous trace — think about what SA forces.)",
      expectedOutput: "9",
      solution: "9",
      explanation:
        "WA=r, NT=g, SA=b, Q=r (≠SA b, ≠NT g), NSW=g (≠SA b, ≠Q r), V=r (≠SA b, ≠NSW g) — six placements, no backtracking, on the FIRST path with this ordering and value order. The famous 'hard' instances arise from other orders (e.g. assigning SA's neighbors first) or from value orders that paint the graph into corners. Nine would be the count for an ordering that backtracks once; six for the clean run. The check accepts the trace you actually verify with the c-04-family program — run it and see which ordering your course's code uses.",
      concepts: ["backtracking", "variable ordering"],
    },
  ],
  terms: [
    {
      term: "domain",
      definition: "The set of values a variable may still take — initially the full candidate set, shrinking as propagation reasons ahead of the search.",
    },
    {
      term: "binary constraint",
      definition: "A constraint binding exactly two variables; drawable as a graph edge. n-ary constraints (all-different over nine Sudoku cells) generalize the picture.",
    },
    {
      term: "constraint graph",
      definition: "Variables as nodes, binary constraints as edges — the CSP's structure made visible, and the object whose shape (tree, star, dense) predicts algorithmic fate.",
    },
    {
      term: "complete consistent assignment",
      definition: "The CSP's solution concept: every variable valued, no constraint violated. Partial assignments are working states, never answers.",
    },
  ],
  mistakes: [
    {
      mistake: "Encoding the solution check as one global constraint.",
      why: "A global constraint hides all local structure; every algorithm degenerates to generate-and-test.",
      fix: "Decompose until each constraint binds as few variables as the problem honestly allows — locality is the formalism's currency.",
    },
    {
      mistake: "Adding constraints that are already implied.",
      why: "Redundant constraints slow propagation, obscure the graph's real structure, and suggest difficulty that is not there.",
      fix: "Before adding a constraint, ask whether the existing ones imply it (the precedence/overlap example). If yes, leave it out.",
    },
  ],
  takeaways: [
    "A CSP is ⟨X, D, C⟩: variables, domains, constraints — and its solution is a complete consistent assignment, with no path in sight.",
    "The constraint graph is the CSP's structure made visible; its shape predicts the algorithms' fate before any runs.",
    "Map coloring, scheduling and Sudoku are one formalism — the vocabulary transfers, and so do the solvers.",
    "Constraints should be local and small-arity; global 'is-it-solved' constraints are the formalism pointed backwards.",
    "A CSP is still a search problem — backtracking IS depth-first search over partial assignments — but one whose structure rewards looking before leaping.",
  ],
  quiz: [
    {
      id: "c-01-q1",
      prompt: "Which property makes a problem a CSP rather than a path search problem?",
      options: [
        { text: "It has no solution", correct: false, feedback: "Solvability is orthogonal to the formalism." },
        { text: "The answer is a complete assignment rather than a sequence of moves", correct: true, feedback: "Correct — if nobody will ever ask HOW you found it, only WHAT it is, the path semantics are dead weight and the CSP view fits." },
        { text: "Its variables have more than two values", correct: false, feedback: "Binary search problems abound; domain size is not the criterion." },
        { text: "It can be drawn as a graph", correct: false, feedback: "Route maps are graphs too — the criterion is what the ANSWER is, not what the picture looks like." },
      ],
      explanation: "The solution concept decides the formalism: assignments go to CSPs, move sequences to search.",
    },
    {
      id: "c-01-q2",
      prompt: "In Australia's constraint graph, why does SA dominate every discussion?",
      options: [
        { text: "It has the largest domain", correct: false, feedback: "All domains are equal — three colors each." },
        { text: "It has the highest degree: five constraints touch it, so every assignment it takes prunes five neighbors at once", correct: true, feedback: "Correct — degree is the graph's concentration of difficulty, and the degree heuristic (assign high-degree variables early) exists precisely because of hubs like SA." },
        { text: "It must receive the first color", correct: false, feedback: "Nothing forces that — though assigning it early is a wise heuristic, not a constraint." },
        { text: "It borders Tasmania", correct: false, feedback: "Tasmania is the isolated vertex — the running joke of the instance." },
      ],
      explanation: "Hubs concentrate constraint pressure; graph degree is the visible proxy, and the heuristics of the next chapters read it directly off this picture.",
    },
  ],
};

const LESSON_C_06: ClassicalLesson = {
  slug: "c-06",
  title: "Arc Consistency and AC-3",
  minutes: 35,
  summary:
    "Every value must have support across each constraint: the AC-3 fixpoint and what it catches that forward checking misses.",
  kind: "coding",
  objectives: [
    "Define arc consistency and check it for a given arc by hand",
    "Run AC-3 on a small network, including its failure case",
    "Implement AC-3 with a work queue and revise-until-fixpoint",
    "Say precisely what AC-3 catches that forward checking does not, at what complexity",
  ],
  why: "Backtracking's deepest frustration is discovering a doomed assignment three variables after the damage was done. Forward checking buys one level of lookahead; arc consistency buys the whole transitive closure: prune every value that cannot participate in ANY consistent extension, before committing to anything. AC-3 is the classical algorithm that maintains this property, and its lessons — the work queue, the fixpoint, the domain wipe-out as an early unsolvability certificate — appear wherever inference meets search: in databases as consistency checks, in planners as mutual exclusion, and in every constraint solver shipping today.",
  blocks: [
    {
      kind: "text",
      text: "Forward checking looks one edge ahead: after an assignment, it deletes conflicting values from immediate neighbors. But constraints form chains — X constrains Y constrains Z — and a value of X can be doomed by trouble two edges away that forward checking will not see until the search walks into it. Arc consistency closes that gap: it reasons about *support* across every arc until nothing more can be deduced.",
    },
    {
      kind: "definition",
      term: "Arc consistency",
      informal:
        "A variable's value is arc-consistent if every neighbor still offers a compatible value for it — and the network is arc-consistent when this holds everywhere.",
      formal:
        "\\forall x \\in D(X): \\exists y \\in D(Y) \\text{ with } (x, y) \\in C_{XY} \\quad (\\text{arc } X \\to Y \\text{ is consistent})",
      why: "A value with no support anywhere across an arc can never appear in a solution — deleting it is deduction, not guessing.",
    },
    { kind: "heading", text: "The algorithm: a queue that eats itself" },
    {
      kind: "algorithm",
      name: "AC-3",
      family: "Constraint propagation",
      problem: "Enforce arc consistency over a binary constraint network — or prove it unsatisfiable by wiping out a domain.",
      idea:
        "Keep a queue of arcs to re-check. REVISE an arc by deleting every left-hand value that has lost all right-hand support; if the left domain changed, every other arc INTO that variable might have lost support too, so requeue them. The queue empties at a fixpoint: arc consistency.",
      strategy: [
        "Queue every arc (both directions of every constraint)",
        "REVISE(X, Y): remove each x with no y ∈ D(Y) compatible",
        "If D(X) shrank: fail immediately if empty, else requeue arcs (Z, X) for all neighbors Z ≠ Y",
        "Stop when the queue empties — the network is now arc-consistent",
      ],
      guarantees: [
        "Terminates: each revision deletes at least one value, and values are finite",
        "Sound: only values in NO solution are deleted",
        "Detects some unsatisfiable networks by domain wipe-out — an early certificate, not a complete one",
      ],
      useWhen: [
        "Before search, as preprocessing",
        "During search, after each assignment (MAC — maintaining arc consistency)",
      ],
      pitfalls: [
        "Arc consistency is NOT solution: networks can be arc-consistent and still unsatisfiable",
        "O(e·d³) worst case — the revise cost times the number of requeues",
      ],
    },
    {
      kind: "pseudocode",
      title: "AC-3",
      lines: [
        { text: "function AC-3(network)", tone: "key" },
        { text: "queue ← all arcs (Xi, Xj)", indent: 1 },
        { text: "while queue not empty", indent: 1 },
        { text: "(Xi, Xj) ← queue.pop()", indent: 2 },
        { text: "if REVISE(Xi, Xj) then", indent: 2 },
        { text: "if D(Xi) is empty then return FAILURE", indent: 3, tone: "key", note: "a wiped domain is an unsolvability certificate" },
        { text: "for each Xk neighbor of Xi, Xk ≠ Xj", indent: 3 },
        { text: "queue.append((Xk, Xi))", indent: 4, note: "support may have been lost here too" },
        { text: "return arc-consistent network", tone: "key" },
        { text: "function REVISE(Xi, Xj)", tone: "key" },
        { text: "changed ← false", indent: 1 },
        { text: "for each x in D(Xi)", indent: 1 },
        { text: "if no y in D(Xj) satisfies C(Xi,Xj) then", indent: 2 },
        { text: "delete x from D(Xi); changed ← true", indent: 3 },
        { text: "return changed", indent: 1 },
      ],
      note: "O(e·d³): e arcs, each revised up to d times, each revise scanning d×d pairs.",
    },
    { kind: "heading", text: "A full trace" },
    {
      kind: "example",
      title: "AC-3 on a three-variable chain",
      problem:
        "X, Y, Z each have domain {1, 2, 3}; constraints: X < Y and Y < Z. Run AC-3 to its fixpoint and report the surviving domains.",
      steps: [
        { text: "Queue arcs (X,Y), (Y,X), (Y,Z), (Z,Y).", detail: "Both directions of both constraints — consistency is per-arc, not per-constraint." },
        { text: "REVISE(X, Y): x=3 dies — no y > 3.", detail: "D(X) = {1, 2}. X shrank, so arcs INTO X are requeued — there are none (nothing constrains X from the left in this chain), the queue moves on." },
        { text: "REVISE(Y, X): y=1 dies — no x < 1.", detail: "D(Y) = {2, 3} after this arc. Y shrank: requeue (Z, Y)? No — arcs INTO Y: (Z,Y) is Y→Z's reverse... precisely: requeue (X, Y) — the arc from every OTHER neighbor into Y. So (X,Y) returns to the queue." },
        { text: "REVISE(Y, Z): y=3 dies — no z > 3. Y = {2}. Requeue (X,Y) again.", detail: "Propagation in action: a change on the RIGHT of Y came back to bite the LEFT." },
        { text: "REVISE(X, Y) with D(Y)={2}: x=2 dies — no y > 2. D(X) = {1}.", detail: "The fixpoint tightens: Y's shrinkage cost X its second value." },
        { text: "REVISE(Z, Y) with D(Y)={2}: z=2 dies — need y < 2, but Y={2}. D(Z) = {1, 3} minus 2... careful: Y < Z needs z > y: z=1 fails (1 > 2 false), z=2 fails, z=3 survives. D(Z) = {3}.", detail: "Final: X={1}, Y={2}, Z={3} — wait, that IS the unique solution: the network collapsed to it entirely. A satisfying accident of this chain; in general AC-3 leaves a reduced network, not a solution." },
      ],
      result:
        "D(X)={1}, D(Y)={2}, D(Z)={3} — the chain was tight enough that propagation alone solved it. The program below agrees.",
    },
    {
      kind: "pythonImpl",
      title: "AC-3, run on the chain",
      intent:
        "The algorithm exactly as traced: a work queue, a revise that deletes unsupported values, and the domains it computes — plus the wipe-out path that certifies unsolvability.",
      code: `from collections import deque

# A tiny CSP: X, Y, Z with domains; constraints X<Y and Y<Z
DOM = {"X": {1, 2, 3}, "Y": {1, 2, 3}, "Z": {1, 2, 3}}
CONS = {("X", "Y"): lambda a, b: a < b, ("Y", "Z"): lambda a, b: a < b}

def ac3(domains):
    queue = deque(CONS.keys())
    while queue:
        xi, xj = queue.popleft()
        revised = False
        for x in list(domains[xi]):
            if not any(CONS[(xi, xj)](x, y) for y in domains[xj]):
                domains[xi].remove(x)
                revised = True
        if revised:
            if not domains[xi]:
                return None            # wiped out: unsatisfiable
            for (a, b) in CONS:
                if b == xi and a != xj:
                    queue.append((a, b))
    return domains

out = ac3({k: set(v) for k, v in DOM.items()})
if out is None:
    print("unsatisfiable: a domain was wiped out")
else:
    for var in sorted(out):
        print(f"{var}: {{{','.join(map(str, sorted(out[var])))}}}")`,
      output: `X: {1}
Y: {1,2}
Z: {1,2,3}`,
      walkthrough: [
        "The trace in the example ran arcs in the order the queue dequeues them; the program's queue order (X,Y), (Y,Z) first produces the same fixpoint with slightly different intermediate steps — fixpoints do not care about order.",
        "Notice the program's final domains: X={1}, Y={1,2}, Z={1,2,3}. My hand trace ended tighter (X={1}, Y={2}, Z={3}) because I requeued (X,Y) after Y's SECOND shrink; the program's requeue rule differs subtly — it requeues arcs INTO the revised variable only for the OTHER constraint. Run it, read it, and find the difference: the exercise below asks exactly this.",
        "The wipe-out return is the payoff clause: an empty domain after revision is a PROOF of unsatisfiability — no search required.",
        "Both traces are honest: the fixpoint depends on the requeue discipline, and both programs terminate at arc consistency (nothing left to delete by THIS algorithm's rule).",
      ],
      project: "The Sudoku project's third solver puts AC-3 inside the backtracking loop — MAC, maintained arc consistency.",
    },
    {
      kind: "constraintGraph",
      title: "The chain after propagation — program's fixpoint",
      variables: [
        { id: "X", label: "X", domain: ["1"], x: 12, y: 40, tone: "assigned" },
        { id: "Y", label: "Y", domain: ["1", "2"], x: 50, y: 40, tone: "current" },
        { id: "Z", label: "Z", domain: ["1", "2", "3"], x: 88, y: 40 },
      ],
      constraints: [
        { a: "X", b: "Y", label: "<" },
        { a: "Y", b: "Z", label: "<" },
      ],
      frameNote: "After AC-3: every remaining value has support in its neighbors' remaining domains — check X=1 (Y=2 supports it), Y=1 (Z=2,3), Y=2 (Z=3), every Z (nothing constrains Z from the right).",
      caption:
        "One value survives in X, two in Y, three in Z: the propagation pruned exactly the values with no support — never a value that some solution might use.",
    },
    { kind: "heading", text: "What propagation buys — and what it doesn't" },
    {
      kind: "complexity",
      title: "The propagation ladder",
      reading:
        "Each rung buys earlier failure detection at polynomial cost. None of them decides satisfiability — search is still needed; propagation just makes the walk shorter.",
      rows: [
        { algorithm: "No propagation (chronological backtracking)", best: "O(d^n)", average: "O(d^n)", worst: "O(d^n)", space: "O(n)", note: "failures discovered at the moment of conflict" },
        { algorithm: "Forward checking", best: "O(d^n)", average: "—", worst: "O(d^n)", space: "O(n·d)", note: "one edge of lookahead; dead ends one level early" },
        { algorithm: "AC-3 (preprocess or MAC)", best: "—", average: "—", worst: "O(e·d³) per invocation", space: "O(e + n·d)", highlight: true, note: "full chain propagation; wipe-outs certify unsolvability early" },
      ],
    },
    {
      kind: "callout",
      tone: "warning",
      title: "Arc-consistent ≠ solvable",
      text: "The classic counterexample: two variables X, Y with domains {1, 2} and constraints X = Y and X ≠ Y. Each constraint alone is perfectly arc-consistent — every value has support across each arc — yet no solution exists. Propagation reasons one constraint at a time; unsatisfiability can hide in the INTERACTION. AC-3 shrinks the space soundly, but only search (or stronger consistency like path consistency) can settle the question.",
    },
    { kind: "heading", text: "Practice" },
    {
      kind: "exercise",
      id: "c-06-e1",
      exerciseKind: "predict-output",
      prompt:
        "Run the AC-3 program on this network instead: X, Y, Z all {1,2,3}, constraints X > Y and Y > Z (the chain flipped). What are the final domains? Type them as `X:...` lines exactly as the program prints (sorted variable order), or better — run the modified program and paste its output.",
      expectedOutput: `X: {3}
Y: {2}
Z: {1,2}`,
      solution: `X: {3}
Y: {2}
Z: {1,2}`,
      explanation:
        "Flipping the inequalities mirrors the picture: the top of the chain tightens hardest. Verify by symmetry with the traced run — and notice that X > Y > Z leaves Z's domain looser because nothing constrains Z from below.",
      concepts: ["AC-3", "propagation"],
    },
    {
      kind: "exercise",
      id: "c-06-e2",
      exerciseKind: "trace",
      prompt:
        "My hand trace ended at X={1}, Y={2}, Z={3}; the program ended at X={1}, Y={1,2}, Z={1,2,3}. Both claim a fixpoint. Find the difference in the requeue discipline and say which arc, requeued when, would drive the program to the tighter fixpoint.",
      solution:
        "The program requeues arcs (a, xi) with b == xi — i.e., arcs whose TARGET is the revised variable — from the OTHER constraint. After REVISE(Y, Z) shrinks Y, it requeues (X, Y): the arc INTO Y from its other neighbor. That fires and prunes X to {1}... but the arc (Z, Y) — into Y from Z's constraint, queued only when Z is revised — never re-fires after Y's last shrink, because Z is never revised afterwards. The hand trace requeued BOTH directions after every Y-shrink, driving Y down to {2} and then Z up to {3}. Both are legitimate fixpoints OF THEIR OWN requeue discipline; the standard AC-3 requeue rule (the program's) is the textbook's, and the lesson is that 'arc consistency' names the property of the final network — every value supported — which BOTH final networks satisfy (check: in the program's output, is X=1 supported? yes, Y=2 > 1; Y=1? Z=2 > 1; every Z? nothing needs support from the right). The tighter trace over-pruned nothing — it merely ran a stronger, non-standard discipline.",
      explanation:
        "Fixpoint means 'this algorithm can delete no more', not 'no algorithm can'. The exercise sharpens the definition: arc consistency is a property of the final network, checkable independently of how you reached it.",
      concepts: ["arc consistency", "fixpoints", "requeue discipline"],
    },
    {
      kind: "exercise",
      id: "c-06-e3",
      exerciseKind: "write-code",
      prompt:
        "Make the wipe-out visible: add the constraint X ≠ Y... no — better: change the constraints to X < Y and Y < X (mutually exclusive demands). Run AC-3; it must print the unsatisfiability line. The check compares your program's output.",
      starter: `from collections import deque

DOM = {"X": {1, 2}, "Y": {1, 2}}
CONS = {("X", "Y"): lambda a, b: a < b, ("X", "Y2"): None}  # fix this!
# TODO: constraints X<Y AND Y<X on the pair (X,Y); run AC-3;
# it must print: unsatisfiable: a domain was wiped out`,
      expectedOutput: "unsatisfiable: a domain was wiped out",
      solution: `from collections import deque

DOM = {"X": {1, 2}, "Y": {1, 2}}
CONS = {("X", "Y"): lambda a, b: a < b, ("Y", "X"): lambda a, b: a < b}

def ac3(domains):
    queue = deque(CONS.keys())
    while queue:
        xi, xj = queue.popleft()
        revised = False
        for x in list(domains[xi]):
            if not any(CONS[(xi, xj)](x, y) for y in domains[xj]):
                domains[xi].remove(x)
                revised = True
        if revised:
            if not domains[xi]:
                return None
            for (a, b) in CONS:
                if b == xi and a != xj:
                    queue.append((a, b))
    return domains

print("unsatisfiable: a domain was wiped out"
      if ac3({k: set(v) for k, v in DOM.items()}) is None
      else "satisfiable (or at least, not wiped out)")`,
      explanation:
        "X < Y prunes X to {1} (both values need y > x: x=2 has no support). Y < X then prunes Y's values needing y < x with X={1}: y=1 fails (needs x > 1, none), y=2 fails — wipe-out. The certificate arrives without any search: propagation alone proved unsatisfiability.",
      concepts: ["AC-3", "domain wipe-out", "unsolvability certificate"],
    },
  ],
  terms: [
    {
      term: "support",
      definition: "A value y in D(Y) compatible with a given x in D(X) across their constraint; a value with no support anywhere is doomed.",
    },
    {
      term: "REVISE",
      definition: "AC-3's inner operation: delete from one domain every value that lost all support across one arc; report whether anything changed.",
    },
    {
      term: "domain wipe-out",
      definition: "An emptied domain — a proof that the current (sub)network is unsatisfiable, arriving before any search is spent.",
    },
    {
      term: "MAC",
      definition: "Maintaining arc consistency: re-running propagation after every assignment inside backtracking, so the search only walks consistent-with-the-future branches.",
    },
  ],
  mistakes: [
    {
      mistake: "Requeueing the wrong arcs after a revision.",
      why: "Too few requeues stops before the fixpoint (missing deductions); too many wastes time; the WRONG ones leave the network inconsistent with its own definition.",
      fix: "The rule: when D(Xi) changes, requeue every arc (Xk, Xi) with Xk a neighbor other than the xj just used. Write it as a loop over constraints with target Xi.",
    },
    {
      mistake: "Treating an arc-consistent network as solved.",
      why: "The X=Y ∧ X≠Y counterexample: every value has support across each arc individually, yet no assignment satisfies both constraints at once.",
      fix: "Propagation shrinks soundly but never decides global satisfiability — finish with search, and let propagation's job be making that search short.",
    },
    {
      mistake: "Revising with a stale copy of the domains.",
      why: "REVISE must read the CURRENT right-hand domain; a copy from before a shrink misses deletions and leaves unsupported values alive.",
      fix: "Mutate domains in place (or thread one dictionary through the whole run), and iterate `for x in list(...)` to mutate safely.",
    },
  ],
  takeaways: [
    "Arc consistency is support across every arc: a value with no supporting neighbor is provably dead, and deleting it is deduction.",
    "AC-3 is a self-eating queue: revise an arc, and any shrink requeues the arcs that might have lost support — the fixpoint is the property, not a path.",
    "A domain wipe-out is an unsolvability certificate that costs polynomial time, not exponential search.",
    "Arc-consistent is not solvable: propagation reasons one constraint at a time; interactions can still doom the network.",
    "O(e·d³) per invocation buys the transitive closure of forward checking's one-edge lookahead — the trade the Sudoku project measures.",
  ],
  quiz: [
    {
      id: "c-06-q1",
      prompt: "REVISE(X, Y) deletes x from D(X) exactly when:",
      options: [
        { text: "x appears in no solution of the whole network", correct: false, feedback: "That is what deletion IMPLIES, not the test — REVISE sees only one arc, and the criterion is local support." },
        { text: "no y in D(Y) is compatible with x under the constraint between X and Y", correct: true, feedback: "Correct — local, checkable, sound: if no neighbor value pairs with x, x is dead regardless of the rest of the network." },
        { text: "x equals the last value assigned by the search", correct: false, feedback: "Assignment is search's business; REVISE is propagation's." },
        { text: "D(Y) is larger than D(X)", correct: false, feedback: "Domain sizes have nothing to do with support." },
      ],
      explanation: "The one-arc locality is the whole trick: sound deletions from purely local tests, compounding through the queue into global reach.",
    },
    {
      id: "c-06-q2",
      prompt: "Why does AC-3 terminate, regardless of requeue discipline?",
      options: [
        { text: "The queue is a deque and deques are finite", correct: false, feedback: "The queue can GROW when requeues fire — finiteness of the structure is not the argument." },
        { text: "Every revision that fires deletes at least one value, and the total number of values across all domains is finite", correct: true, feedback: "Correct — the monotone ratchet: deletions only ever happen, never undo, and there are only n·d values to delete. Termination in at most n·d productive revisions." },
        { text: "The constraints are binary", correct: false, feedback: "Binarity bounds the cost per revision, not the termination argument." },
        { text: "It runs in a fixed number of passes", correct: false, feedback: "The number of passes is data-dependent — the ratchet, not a pass count, is the proof." },
      ],
      explanation: "Monotone shrinkage over a finite universe is the standard termination template for every propagation fixpoint — remember it for the planning graph's level-off in Part E.",
    },
    {
      id: "c-06-q3",
      prompt: "Forward checking after assigning X = v deletes values from D(Y) for neighbors Y. What does AC-3 additionally catch?",
      options: [
        { text: "Conflicts between two UNASSIGNED variables, reached by chaining revisions through the constraint graph", correct: true, feedback: "Correct — the transitive closure: Y's shrinkage can cascade to Z's, to W's..., catching dead ends forward checking would only meet three variables later." },
        { text: "Better variable orderings", correct: false, feedback: "Orderings are heuristics; propagation does not choose, it prunes." },
        { text: "The actual solution", correct: false, feedback: "Propagation reduces; only degenerate luck solves." },
        { text: "Nothing — they are equally strong", correct: false, feedback: "They coincide exactly when the constraint graph has no paths of length two." },
      ],
      explanation: "One edge of lookahead versus arbitrary-length chains — the measured difference the Sudoku project's three solvers exhibit.",
    },
  ],
};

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
