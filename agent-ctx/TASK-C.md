# Task C — Part C "Constraint Satisfaction" (subject J3): 8 lessons c-01..c-08 + batteries + index

## YOUR FILES
- src/content/classical-ai/part-c/module-1.ts → `MODULE_C_1: ClassicalModule`
- src/content/classical-ai/part-c/module-2.ts → `MODULE_C_2: ClassicalModule`
- src/content/classical-ai/part-c/exercises.ts → `PART_C_EXERCISES: Exercise[]` (8, tiered)
- src/content/classical-ai/part-c/assessment.ts → `PART_C_ASSESSMENT: QuizQuestion[]` (10)
- src/content/classical-ai/part-c/project.ts → `PART_C_PROJECT: MiniProject`
- src/content/classical-ai/part-c/index.ts → `PART_C: ClassicalPart` (letter "C", subjectSlug "constraint-satisfaction", title "Constraint Satisfaction", your tagline + description)

## STRUCTURE (registry — exact)
Module 1 "CSPs and Backtracking" (summary: "Variables, domains, constraints — and the depth-first search that respects them."):
- Chapter "Constraint Networks" (focus: "The three-part formalization behind schedulers and Sudokus"): [c-01, c-02]
- Chapter "Backtracking Search" (focus: "Depth-first assignment with nothing wasted"): [c-03, c-04]
Module 2 "Propagation and Structure" (summary: "Reasoning ahead of the search, and the graph shapes that make problems easy."):
- Chapter "Consistency" (focus: "Prune the future before it becomes the present"): [c-05, c-06]
- Chapter "Exploiting Structure" (focus: "Not all constraint graphs are equally hard"): [c-07, c-08]

## LESSON SPECS (exact; registry type → LessonKind: concept/reading/review → "concept", code/worked-example/guided-practice → "coding")

c-01 "Variables, Domains and Constraints" — 30, concept, 3 ex. Concepts: [constraint satisfaction problem, domain, binary constraint]. Summary: "Map coloring, job scheduling and Sudoku as one idea: assign values to variables without breaking constraints." Content: the CSP triple ⟨X, D, C⟩ (definition + math); Australia map coloring formalized; job-shop scheduling with precedence; Sudoku's 27 all-different units (constraintGraph block using `groups` for the n-ary constraints); solution concept = complete consistent assignment; contrast with path search (callout: states vs assignments, path doesn't matter).

c-02 "Constraint Graphs" — 25, concept, 2 ex. Concepts: [constraint graph, variable node, constraint edge]. Summary: "Draw the problem: variables as nodes, constraints as edges — and read off its structure before solving anything." Content: binary CSP → graph; constraintGraph block of Australia (WA, NT, SA, Q, NSW, V, T; 9 adjacency constraints; domains {r,g,b}); hypergraph view for n-ary; what the graph shape predicts (trees easy, dense hard — forward ref to c-08); the Four Color theorem stated honestly (planar graphs are 4-colorable); exercises on drawing/reading constraint graphs.

c-03 "Backtracking by Hand" — 30, worked-example→coding, 3 ex. Concepts: [backtracking, partial assignment, dead end]. Summary: "Assign, check, retreat: full traces on map coloring and a small scheduling problem, failures included." Content: backtracking = DFS over assignments, consistency vs PAST assignments only; a FULL hand trace on Australia coloring as a searchTree block (variable order WA, NT, SA, Q, NSW, V; trace honestly — verify every prune and backtrack); a scheduling example block; variable/value orderings previewed; exercises complete traces.

c-04 "Implementing Backtracking" — 35, code→coding, 3 ex. Concepts: [minimum remaining values, degree heuristic, value ordering]. Summary: "A general CSP solver in Python: representation, consistency checks, and the MRV and degree heuristics." Content: CSP representation (variables, domains, neighbors, constraint predicate); recursive backtracking pseudocode (tone key on the past-consistency line); pythonImpl: backtracking solver + Australia instance printing the assignment and attempt counts (RUN IT — real output), then MRV + degree heuristic versions with counters (real outputs); complexity notes (worst O(d^n), practice far better); exercises.

c-05 "Forward Checking" — 25, concept, 2 ex. Concepts: [forward checking, domain pruning, dead-end prediction]. Summary: "After each assignment, delete now-impossible values from unassigned neighbors — see dead ends before reaching them." Content: the lookahead idea; constraintGraph frame AFTER WA=red, NT=green (domains shrunk, tone assigned/current honest — verify every remaining domain by hand); FC vs plain backtracking (dead ends detected one level earlier); what FC still misses (conflicts between two UNASSIGNED variables — the c-06 setup); pseudocode of FC; exercises.

c-06 "Arc Consistency and AC-3" — 35, code→coding, 3 ex. Concepts: [arc consistency, AC-3, queue of arcs]. Summary: "Every value must have support across each constraint: the AC-3 fixpoint and what it catches that forward checking misses." Content: arc consistency definition (math: ∀x∈D(X) ∃y∈D(Y): (x,y)∈C); AC-3 (queue, revise, requeue neighbors — pseudocode, tone key on the wipe-out check); a full AC-3 hand trace on a small network (example block — verify every deletion); pythonImpl: AC-3 implementation run on an instance where it detects unsolvability or prunes domains (RUN IT — real output); complexity O(e·d³) (math); FC = one-step directional AC after each assignment.

c-07 "Variable and Value Ordering" — 30, worked-example→coding, 3 ex. Concepts: [fail-first, succeed-first, search reduction]. Summary: "Choose the variable most likely to fail and the value most likely to succeed — the two orderings that tame real instances." Content: fail-first (MRV) + degree tie-break; least-constraining-value; the measured effect — pythonImpl: n-queens as CSP comparing static order vs MRV vs MRV+LCV backtrack counts with fixed choices (RUN IT — paste your real measured counts); worked example walking the orderings by hand on a small CSP; exercises.

c-08 "Tree-Structured CSPs and Decomposition" — 30, reading→concept, 3 ex. Concepts: [tree-structured CSP, topological order, cutset conditioning]. Summary: "Trees are linear-time; nearly-trees are nearly-linear: the decomposition result and when to pay for it." Content: the theorem (tree CSP solved in O(n·d²) by directional arc consistency — statement + proof sketch as example/steps block); topological order + backward pass; cutset conditioning (cycle cutset size c ⇒ O(d^c·(n−c)·d²)); constraintGraph blocks: a tree instance and a nearly-tree with the cutset marked (tone highlight); tree decomposition (mentioned honestly, complexity result stated); general CSPs NP-complete (stated); the honest close: heuristics + propagation in practice.

## REQUIRED components (minimums)
constraintGraph ×5 (c-01 Sudoku, c-02 Australia, c-05 FC frame, c-06 an AC-3 frame, c-08 tree+nearly-tree) · searchTree ×1 (c-03) · algorithm ×2 (backtracking, AC-3 cards) · pseudocode ×3 (backtracking, FC, AC-3) · pythonImpl ×3 (c-04, c-06, c-07) · complexity ×2 · math ×4 · definition ×3 · example ×3

## PART BATTERIES
exercises.ts — 8 (3 basic "c-b1..c-b3", 3 intermediate "c-i1..c-i3", 2 advanced "c-a1","c-a2") spanning the part: formulate a CSP, trace backtracking by hand, implement backtracking, implement AC-3, ordering experiment (code). ≥5 auto-gradable.
assessment.ts — 10 "c-as-1".."c-as-10", exam-register, both modules.
project.ts — MiniProject "The Sudoku Solvers" (independent, 7h): registry brief = "Solve Sudoku three ways on one constraint engine: plain backtracking, backtracking plus MRV and degree ordering, and backtracking plus full AC-3 propagation. Benchmark all three on a fixed ladder of puzzles from easy to hard, count assignments and consistency checks, and write up when each strategy pays for itself." Requirements 5-8, steps 6-8, runnable TODO starter (Sudoku CSP module stub + a 9-puzzle ladder constant with 3 easy/3 medium/3 hard instances YOU construct and VERIFY solvable by running your own solver on them first — ship nothing unverified), concepts, extension (naked pairs / killer strategies).

## Verification
`cd /home/z/my-project && bunx tsc --noEmit 2>&1 | grep "part-c"` → empty. Run all python. checkMath all math. Verify every trace value.
