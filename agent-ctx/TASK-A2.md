# Task A2 — Part A module 3 (a-09..a-12) + part-wide exercises/assessment/project + index

## YOUR FILES (exactly these)
- src/content/classical-ai/part-a/module-3.ts — exports `MODULE_A_3: ClassicalModule`
- src/content/classical-ai/part-a/exercises.ts — exports `PART_A_EXERCISES: Exercise[]` (8, tiered)
- src/content/classical-ai/part-a/assessment.ts — exports `PART_A_ASSESSMENT: QuizQuestion[]` (12)
- src/content/classical-ai/part-a/project.ts — exports `PART_A_PROJECT: MiniProject`
- src/content/classical-ai/part-a/index.ts — assembles and exports `PART_A: ClassicalPart`

Module 3 "Local Search and Landscapes" (summary: "Problems where the path does not matter: search the state itself, not the route to it."):
- Chapter "Hill Climbing and Its Failures" (focus: "Greedy steps on a landscape of values"): [a-09, a-10]
- Chapter "Comparing Search Families" (focus: "Choosing a method and defending the choice"): [a-11, a-12]

## LESSON SPECS (exact)

a-09 "Hill Climbing" — 25 min, coding, 3 ex. Concepts: [hill climbing, objective function, local optimum]. Summary: "Move to the best neighbor and stop when nothing improves — n-queens as the classic beneficiary and victim." Content: whole-state neighborhoods (path vs state search contrast); 8-queens complete-state formulation (state = one queen per column, objective = attacking pairs; 4-queens solution 2-0-3-1 has 0 conflicts — verify); the landscape vocabulary (local optimum, plateau, ridge — table); stateSpace block of a tiny landscape with local optima highlighted (states with objective values, edges = moves); pythonImpl: steepest-ascent 8-queens from a seeded random start, reporting stuck vs solved over 100 runs with random.seed(7) (RUN IT — paste your real measured percentage; the canonical literature says ~86% stuck for steepest-ascent — report what YOU measure); algorithm card; exercises.

a-10 "Simulated Annealing" — 30 min, coding, 3 ex. Concepts: [simulated annealing, temperature schedule, bad moves]. Summary: "Escape local optima by accepting worse moves with a probability that falls over time — and why it works." Content: the Metropolis rule (math: accept worse by ΔE with probability e^(−ΔE/T)); geometric cooling T ← α·T; why slow cooling approaches the global optimum (probability → 1 only with logarithmic schedules — honest); pseudocode (canonical loop, tone key on the acceptance line); pythonImpl: annealing on the same 8-queens instance family, same seed, comparing with a-09's hill climbing on the same 100 starts (RUN IT — real numbers); exercises incl. predict-output of an acceptance-probability computation.

a-11 "Local Beam Search" — 25 min, concept, 2 ex. Concepts: [beam search, parallel exploration, beam width]. Summary: "Keep the best k states instead of one — hill climbing's population-minded sibling." Content: k parallel states, best-k-of-all-successors (NOT k independent runs — information sharing is the point); beam width tradeoffs (k=1 hill climbing, k=∞ BFS); stochastic beam as the evolutionary hint; worked example (beam k=2 on a toy landscape — example block, verify each step); diversity loss risk; math block (success-probability intuition); exercises.

a-12 "Choosing a Search Algorithm" — 30 min, review (kind "concept"), 3 ex. Concepts: [completeness, optimality, space-time tradeoff]. Summary: "A decision framework over all nine algorithms: uninformed, informed and local — with the honest costs of each." Content: THE capstone complexity block — nine rows (BFS, UCS, DFS, IDS, greedy, A*, hill climbing, simulated annealing, local beam) with completeness/optimality/time/space and honest notes; a decisionTree block (internal tests: "does the path matter?", "is a heuristic available?", "is memory the wall?" — leaves name the algorithm family); the memory-wall discussion (why game programs and schedulers abandon optimal search); worked example choosing algorithms for three real tasks; exercises.

## PART BATTERIES
exercises.ts — 8 covering ALL of Part A (formulation, BFS/UCS/DFS/IDS, heuristics, greedy/A*, local search): 3 basic "a-b1".."a-b3", 3 intermediate "a-i1".."a-i3", 2 advanced "a-a1","a-a2". ≥5 auto-gradable code exercises (write-code/predict-output with expectedOutput = REAL stdout of the solution — run them). E.g. implement BFS on a given graph; compute a heuristic table; trace A* by hand and verify with code; implement first-choice hill climbing; IDS node-count arithmetic (predict-output).
assessment.ts — 12 questions "a-as-1".."a-as-12" spanning all three modules, exam-register (harder than lesson quizzes), 3-4 options each with per-option feedback + explanation.
project.ts — MiniProject "The 8-Puzzle Laboratory" (guided, 8h) mirroring the registry brief: "Implement the eight-puzzle three ways — uniform-cost search, A* with misplaced tiles, A* with Manhattan distance — on a shared state-space engine, instrument all three with nodes-expanded counters, and explain the measured efficiency gap using effective branching factor." Requirements 5-8 (state-space module w/ successors, goal test, path reconstruction; three searches sharing one frontier interface; benchmark table over 10+ starts; written analysis via effective branching factor). Steps 6-8 (empty file → finished program). Starter with TODOs that RUNS as given (stub successors returning []). Concepts: [state space, priority frontier, admissible heuristic, benchmarking]. Extension: solve the 15-puzzle optimally for a few shuffled starts.

## index.ts (assemble exactly)
import { MODULE_A_1 } from "./module-1"; (another agent writes module-1/2 with these exact export names — DO NOT create those files)
import { MODULE_A_2 } from "./module-2";
import { MODULE_A_3 } from "./module-3";
...
export const PART_A: ClassicalPart = {
  letter: "A", subjectSlug: "search-problem-solving", title: "Search & Problem Solving",
  tagline: "<one-line>", description: "<2-4 sentences>",
  modules: [MODULE_A_1, MODULE_A_2, MODULE_A_3],
  exercises: PART_A_EXERCISES, assessment: PART_A_ASSESSMENT, project: PART_A_PROJECT,
};

## Verification
`cd /home/z/my-project && bunx tsc --noEmit 2>&1 | grep "part-a"` — errors in module-1/module-2 belong to another agent; YOUR files must be error-free. Run all python. checkMath on all math.
