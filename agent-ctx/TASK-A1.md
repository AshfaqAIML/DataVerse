# Task A1 — Part A (Search & Problem Solving, subject J1), modules 1–2, lessons a-02..a-08 (7 lessons)

Lesson a-01 already exists at src/content/classical-ai/part-a/lesson-a-01.ts — import it into module-1 chapter 1 (first slot).

## YOUR FILES (exactly these two)
- src/content/classical-ai/part-a/module-1.ts — exports `MODULE_A_1: ClassicalModule`
- src/content/classical-ai/part-a/module-2.ts — exports `MODULE_A_2: ClassicalModule`

Module 1 "State Spaces and Problem Formulation" (summary: "Before any algorithm: what a state is, what an operator does, and what counts as a solution."):
- Chapter "Problems as State Spaces" (focus: "The five-part formalization every search algorithm assumes"): [a-01 (exists), a-02]
- Chapter "Uninformed Search" (focus: "Searching with no knowledge beyond the problem itself"): [a-03, a-04]

Module 2 "Heuristic Search" (summary: "Knowledge compressed into a number: heuristic functions and the algorithms that trust them."):
- Chapter "Heuristics and Greedy Best-First" (focus: "Estimating distance-to-goal and acting on the estimate"): [a-05, a-06]
- Chapter "A* and Its Guarantees" (focus: "Cost-so-far plus estimate-to-go: the algorithm route planners still run"): [a-07, a-08]

## LESSON SPECS (titles/minutes/summaries/concepts match EXACTLY — the registry is the public syllabus)

a-02 "The Anatomy of a Search Problem" — 25 min, concept (kind: "concept"), 2 embedded exercises. Concepts: [initial state, goal test, branching factor]. Summary: "States, operators, successor function, path cost and goal test — the five parts every formulation must pin down." Content: dissect the five-tuple; goal test as explicit set vs predicate; path cost properties (additivity, positivity); branching factor + depth; measuring problem hardness. Use 2-3 definition blocks, math displays, a table contrasting goal tests, a small pythonImpl (e.g. a generic Problem class), exercises.

a-03 "Breadth-First and Uniform-Cost Search" — 35 min, coding, 3 exercises. Concepts: [breadth-first search, uniform-cost search, completeness]. Summary: "Two frontier disciplines: expand shallowest first, or cheapest first — and the guarantees each buys." Content: frontier abstraction (FIFO vs priority queue); BFS trace on the Romania map (searchTree block, levels 0-2, statuses frontier/expanded); BFS guarantees + the equal-costs-only optimality counterexample; uniform-cost with heapq; pythonImpl: UCS on the Romania graph from the exemplar (Arad→Bucharest, optimal 418 via Sibiu, R. Vâlcea, Pitești — RUN IT, paste real output incl. expansion order); complexity block; exercises incl. predict-output.

a-04 "Depth-First and Iterative Deepening" — 30 min, coding, 3 exercises. Concepts: [depth-first search, iterative deepening, space complexity]. Summary: "DFS's tiny memory footprint, its failure modes, and the iterative trick that restores optimality." Content: DFS stack discipline; O(b·m) memory; non-optimality + infinite-path failure; iterative deepening (optimal + linear memory; the b=10, d=5 arithmetic: BFS ~1,111,110 nodes vs IDS ~123,450 — verify by computing); pythonImpl: DFS + IDS with node counters on the Romania map or a tree (RUN IT); complexity table BFS/UCS/DFS/IDS; exercises.

a-05 "Heuristic Functions" — 30 min, concept, 3 exercises. Concepts: [heuristic, admissibility, misplaced tiles]. Summary: "What a heuristic may promise and may not: relaxation, admissibility, and the misplaced-tiles and Manhattan heuristics." Content: admissibility definition (math: h(n) ≤ h*(n)); consistency vs admissibility; relaxation technique (misplaced tiles = teleport relaxation; Manhattan = slide-through relaxation); dominance (h2 ≥ h1 ⇒ never more expansions); effective branching factor with the standard d=12 table values (h=0 → 3.44, misplaced → 2.44? — use the canonical AIMA ebf values, verify by computing where possible); exercises incl. deriving a relaxation heuristic.

a-06 "Greedy Best-First Search" — 25 min, worked-example (kind: "concept" — registry type worked-example maps to "coding"? NO: registry lesson types concept/code/worked-example/guided-practice/reading/review map to LessonKind "concept"|"coding" as: concept/reading/review → "concept"; code/worked-example/guided-practice → "coding"), 2 exercises. Concepts: [greedy best-first, informedness, frontier ordering]. Summary: "Follow the heuristic alone: fast, memory-light, and unapologetically not optimal — with a trace to prove it." Content: expand lowest-h first; full hand trace on Romania with the canonical straight-line distances to Bucharest (Arad 366, Zerind 374, Oradea 380, Sibiu 253, Timișoara 329, Lugoj 244, Mehadia 241, Drobeta 242, Craiova 160, R. Vâlcea 193, Făgăraș 176, Pitești 100, Bucharest 0, Giurgiu 77) — greedy path Arad→Sibiu→Făgăraș→Bucharest = 450 ≠ 418 optimal (verify the arithmetic); searchTree block of the greedy trace; algorithm card; honesty about non-optimality/incompleteness; exercises.

a-07 "A* Search" — 35 min, coding, 3 exercises. Concepts: [A*, f = g + h, priority frontier]. Summary: "Combine exact cost-so-far with an admissible estimate-to-go and expand the most promising frontier node first." Content: f = g + h (math); A* = UCS with h folded in; full trace on Romania with the SLDs above — verify the expansion order by hand AND code (the optimal path 418 via Sibiu→RVilcea→Pitești→Bucharest; Făgăraș branch f=415 stays behind RVilcea 413, both behind... compute honestly); pythonImpl: A* on Romania with the SLD table printing expansion order, path, cost (RUN IT — real output); graph vs tree search note; exercises incl. predict-output of expansion order.

a-08 "Admissibility, Consistency and Optimality" — 30 min, reading (kind "concept"), 3 exercises. Concepts: [consistency, tree search, graph search]. Summary: "When A* is merely admissible-optimal (tree search) and when graph search needs consistency — with the proof and a counterexample." Content: the tree-search optimality argument as a math derivation (when goal popped at C*, any frontier node has f = g+h ≥ C*: g(n) ≥ g*(n) ≥ C* − h*(n) ≥ C* − h(n)); consistency h(n) ≤ c(n,n') + h(n') (triangle inequality); f non-decreasing along paths when consistent (short derivation); the counterexample: inconsistent h + closed list without reopening pops a node with stale g → suboptimal path (draw the concrete weighted graph, verify by hand); the engineering choice (reopen nodes vs require consistency); exercises incl. checking admissibility/consistency of given h functions.

## REQUIRED components across your 7 lessons (minimums)
algorithm ×2 (UCS or BFS card; A* card) · pseudocode ×2 (IDS or BFS; A*) · pythonImpl ×4 (a-03, a-04, a-07 + one more) · complexity ×2 · searchTree ×3 (BFS levels, greedy trace, A* trace) · math ×5 · definition ×4 · example ×2 · table ×2 · callout ×3

## Verification
`cd /home/z/my-project && bunx tsc --noEmit 2>&1 | grep "part-a"` must show no errors for YOUR files (lesson-a-01.ts and other agents' module-3/exercises/assessment/project/index errors are not yours). Run every python snippet with python3 and paste REAL output. Every math expression must pass checkMath (command in the authoring guide).
