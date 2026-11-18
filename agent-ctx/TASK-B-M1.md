# Task B-M1 — Part B module 1 only (4 lessons b-01..b-04)

Read /home/z/my-project/agent-ctx/CLASSICAL-AUTHORING.md fully first (the law), then this brief. Types: /home/z/my-project/src/lib/classicalai/types.ts. Exemplar: /home/z/my-project/src/content/classical-ai/part-a/lesson-a-01.ts. Math language: header of /home/z/my-project/src/lib/classicalai/mathexpr.ts.

**IMPORTANT — b-02 already exists.** Lesson b-02 ("The Minimax Algorithm") is fully authored at `src/content/classical-ai/part-b/lesson-b-02.ts` and exports `LESSON_B_02`. Import it into your module's chapter 1 second slot — do NOT rewrite, move or duplicate it. You author b-01, b-03, b-04 inline in module-1.ts (or as sibling lesson files if you prefer — but keep export names/imports clean). b-02's existing components count toward the module's component minimums.

## YOUR FILE (exactly one)
- src/content/classical-ai/part-b/module-1.ts — exports `MODULE_B_1: ClassicalModule`:
  title "Games and Minimax", summary "Two players, one tree: backing up values from leaves to the root.",
  chapters:
  1. "Games as Search" (focus "Adversarial problems and why vanilla search breaks"): lessons b-01, b-02
  2. "Reading Game Trees" (focus "Hand traces and first implementations"): lessons b-03, b-04

## LESSONS (titles/minutes/summaries/concepts EXACT)
b-01 "Games, Opponents and Payoffs" — 25, kind "concept", 2 embedded exercises. Concepts: [zero-sum game, perfect information, payoff]. Summary: "Tic-tac-toe, nim and chess as formal games: players, moves, terminal payoffs — and why A* has nothing to say here." Content: game formalization (players, moves, terminal utilities); zero-sum + perfect information definition blocks; why path search fails (opponent moves inside your plan); a stateSpace block of a small nim endgame region; the multiagent objective shift; callout tying to J1.
b-02 "The Minimax Algorithm" — 30, kind "concept", 3 ex. Concepts: [minimax, backed-up value, ply]. Summary: "Assume the opponent plays perfectly: back values up from leaves, max at your levels, min at theirs." Content: the minimax recurrence as math derivation; a full gameTree block (canonical 2-ply 3-move example, min/max levels, backed-up values — verify EVERY number by hand); algorithm card; pseudocode; the perfect-opponent assumption.
b-03 "Minimax by Hand: Three Worked Games" — 30, kind "coding", 3 ex. Concepts: [game tree, trace, terminal test]. Summary: "Full traces on tic-tac-toe endgames, nim and a cutoff-depth game — the skill every later topic builds on." Content: three example blocks: (1) tic-tac-toe endgame (choose the winning/drawing move — gameTree, verify by hand); (2) nim (winning/losing positions by XOR parity — compute YOUR example honestly); (3) a depth-2 cutoff game with an evaluation function. Exercises finish truncated traces.
b-04 "Implementing Minimax" — 35, kind "coding", 3 ex. Concepts: [recursion, utility function, terminal test]. Summary: "A clean recursive minimax in Python, first on a toy game, then tic-tac-toe endgames, with a node counter." Content: pythonImpl — recursive minimax with node counting on a toy game tree, then a tic-tac-toe solver for a small endgame position (RUN IT — print real node counts and the best move); walkthrough; complexity block (O(b^m) time, O(m) space); a tryIt playground variant.

## Component minimums for this module
gameTree ×2 (b-02, b-03) · algorithm ×1 (minimax card) · pseudocode ×1 (minimax) · pythonImpl ×1 (b-04) · complexity ×1 (b-04) · math ×2 · definition ×2 · example ×3 (b-03) · stateSpace ×1 (b-01)

## Verify
`cd /home/z/my-project && bunx tsc --noEmit 2>&1 | grep "module-1.ts\|part-b"` — your file must be error-free. Run all python (real outputs). checkMath all math.
