# Task B — Part B "Adversarial Search & Games" (subject J2): 8 lessons b-01..b-08 + batteries + index

## YOUR FILES
- src/content/classical-ai/part-b/module-1.ts → `MODULE_B_1: ClassicalModule`
- src/content/classical-ai/part-b/module-2.ts → `MODULE_B_2: ClassicalModule`
- src/content/classical-ai/part-b/exercises.ts → `PART_B_EXERCISES: Exercise[]` (8, tiered)
- src/content/classical-ai/part-b/assessment.ts → `PART_B_ASSESSMENT: QuizQuestion[]` (10)
- src/content/classical-ai/part-b/project.ts → `PART_B_PROJECT: MiniProject`
- src/content/classical-ai/part-b/index.ts → `PART_B: ClassicalPart` (letter "B", subjectSlug "adversarial-search-games", title "Adversarial Search & Games", your tagline + description)

## STRUCTURE (registry — module/chapter titles exact)
Module 1 "Games and Minimax" (summary: "Two players, one tree: backing up values from leaves to the root."):
- Chapter "Games as Search" (focus: "Adversarial problems and why vanilla search breaks"): [b-01, b-02]
- Chapter "Reading Game Trees" (focus: "Hand traces and first implementations"): [b-03, b-04]
Module 2 "Cutting the Tree" (summary: "Alpha-beta pruning, move ordering, and the practical machinery of game programs."):
- Chapter "Alpha-Beta Pruning" (focus: "Never search a branch that cannot change the decision"): [b-05, b-06]
- Chapter "Playing Well in Practice" (focus: "Depth limits, evaluation and chance"): [b-07, b-08]

## LESSON SPECS (exact titles/minutes/summaries/concepts; registry type → LessonKind: concept/reading/review → "concept", code/worked-example/guided-practice → "coding")

b-01 "Games, Opponents and Payoffs" — 25, concept, 2 ex. Concepts: [zero-sum game, perfect information, payoff]. Summary: "Tic-tac-toe, nim and chess as formal games: players, moves, terminal payoffs — and why A* has nothing to say here." Content: game formalization (players, moves, terminal utilities); zero-sum + perfect information definition blocks; why path search fails (opponent moves inside your plan); stateSpace block of a small nim or tic-tac-toe endgame region; the multiagent objective shift; callout tying to J1.

b-02 "The Minimax Algorithm" — 30, concept, 3 ex. Concepts: [minimax, backed-up value, ply]. Summary: "Assume the opponent plays perfectly: back values up from leaves, max at your levels, min at theirs." Content: the minimax recurrence as math derivation; a full gameTree block (canonical 2-ply 3-move example, min/max levels, backed-up values — verify EVERY number by hand); algorithm card; pseudocode; the perfect-opponent assumption.

b-03 "Minimax by Hand: Three Worked Games" — 30, worked-example→coding, 3 ex. Concepts: [game tree, trace, terminal test]. Summary: "Full traces on tic-tac-toe endgames, nim and a cutoff-depth game — the skill every later topic builds on." Content: three example blocks: (1) tic-tac-toe endgame (choose the winning/drawing move — gameTree, verify by hand); (2) nim (compute winning/losing positions by XOR parity — verify: for heap sizes with XOR 0 the player to move loses with perfect play; compute YOUR example honestly); (3) a depth-2 cutoff game with an evaluation function. Exercises finish truncated traces.

b-04 "Implementing Minimax" — 35, code→coding, 3 ex. Concepts: [recursion, utility function, terminal test]. Summary: "A clean recursive minimax in Python, first on a toy game, then tic-tac-toe endgames, with a node counter." Content: pythonImpl — recursive minimax with node counting on a toy game tree, then a tic-tac-toe solver for a given non-terminal position (empty board explores 549,936 nodes / 255,168 complete games and proves the draw — if you state these numbers, verify by RUNNING a counter; otherwise use a smaller endgame and print its real counts); walkthrough; complexity block (O(b^m) time, O(m) space); a tryIt playground variant.

b-05 "The Alpha-Beta Window" — 35, concept, 3 ex. Concepts: [alpha-beta pruning, alpha, beta]. Summary: "Carry the best guaranteed values down the tree and cut the moment a branch cannot beat them." Content: α = MAX's best-so-far, β = MIN's; the pruning rule precisely (cut at MIN node when value ≤ α; at MAX node when value ≥ β) — definition + math block; THE canonical alpha-beta trace — gameTree with showWindows, α/β at each node, pruned/cut flags on exactly the right branches (verify EVERY window by hand); pseudocode with tone key on the cut lines; why the root value is unchanged.

b-06 "Move Ordering and Deep Cuts" — 30, code→coding, 3 ex. Concepts: [move ordering, best-first ordering, pruning dividend]. Summary: "Search the strongest moves first and alpha-beta visits O(b^(m/2)) instead of O(b^m) — with measurements." Content: ordering sensitivity; perfect ordering ⇒ effective branching √(b^m) (math block); pythonImpl: minimax + alpha-beta with (a) random ordering, (b) a simple heuristic ordering, fixed seeds, node counts printed for both (RUN IT — real numbers); complexity block minimax vs α-β worst/best; exercises.

b-07 "Evaluation Functions" — 30, concept, 3 ex. Concepts: [evaluation function, cutoff test, feature weights]. Summary: "When the tree outruns the clock: evaluate non-terminal positions with weighted features — and know the risks." Content: cutoff + evaluation; design constraints (same scale as utility, bounded, cheap, correlated); material + mobility features for chess; the quiescence/horizon problem (callout + example); decisionTree block: "how does a game program choose a move?" (tests: terminal? time budget? tree fits? — leaves: minimax / α-β / α-β + eval cutoff); linear evaluation math display (Eval(s) = w_1·material + w_2·mobility + ...).

b-08 "Games with Chance and Imperfection" — 30, reading→concept, 3 ex. Concepts: [expectimax, chance node, imperfect information]. Summary: "Dice and hidden cards: chance nodes, expectimax, and why minimax's guarantees dissolve when the opponent errs." Content: chance nodes as expectation (math); expectimax recurrence; backgammon structure; gameTree with a kind "chance" node (weighted die branches — verify the expected-value arithmetic); imperfect information: information sets (honest prose + small example); the fallible-opponent discussion (when minimax is right anyway); the legacy: Deep Blue 1997.

## REQUIRED components (minimums)
gameTree ×5 (b-02, b-03 ≥1, b-05 the α-β trace, b-08 chance tree, +1) · algorithm ×2 (minimax, alpha-beta cards) · pseudocode ×2 (minimax, alpha-beta) · pythonImpl ×3 (b-04, b-06, +1) · complexity ×2 · math ×4 · definition ×3 · example ×3 (the b-03 traces) · decisionTree ×1 (b-07) · stateSpace ×1 (b-01)

## PART BATTERIES
exercises.ts — 8 (3 basic "b-b1..b-b3", 3 intermediate "b-i1..b-i3", 2 advanced "b-a1","b-a2") spanning the part: hand-trace minimax (root value), implement minimax, implement alpha-beta with cut counters, ordering experiment (code), evaluation arithmetic. ≥5 auto-gradable.
assessment.ts — 10 "b-as-1".."b-as-10", exam-register, both modules.
project.ts — MiniProject "The Alpha-Beta Engine" (independent, 6h): registry brief = "Build a game engine on a fixed two-player game: full minimax, then alpha-beta with randomized move ordering, then alpha-beta with a hand-designed move-ordering heuristic. Instrument all three with node counters, benchmark them across at least twenty positions, and write up the pruning dividend as a function of ordering quality." Requirements 5-8, steps 6-8, runnable TODO starter, concepts, extension (transposition tables).

## Verification
`cd /home/z/my-project && bunx tsc --noEmit 2>&1 | grep "part-b"` → empty. Run all python (paste REAL outputs). checkMath all math. Verify every game-tree number by hand or a tiny checker script.
