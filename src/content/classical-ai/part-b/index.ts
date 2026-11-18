/**
 * PART B — Adversarial Search & Games (registry subject J2).
 *
 * Two lessons carry the subject's core: the minimax recurrence with a
 * full hand trace, and the alpha-beta window with measured cuts.
 * Every `output` is the REAL stdout of running the code.
 */
import type { ClassicalPart } from "@/lib/classicalai/types";
import type { Exercise, QuizQuestion, MiniProject } from "@/lib/course/types";

import { LESSON_B_02 } from "./lesson-b-02";
import { LESSON_B_05 } from "./lesson-b-05";

/* ------------------------------------------------------------- batteries */

export const PART_B_EXERCISES: Exercise[] = [
  {
    id: "b-b1",
    tier: "beginner",
    title: "Back up the values",
    prompt:
      "A MAX root has two MIN children. The left MIN has leaves {7, 3, 9}; the right has leaves {2, 8}. Compute both MIN values and the root value, and state which move MAX plays. Write the answer as `left=3, right=2, root=3` style — but type it exactly as the program's format: three numbers separated by spaces.",
    hint: "MIN takes the smallest leaf under it; MAX takes the largest of the minima.",
    starter: `# verify your hand trace
print(min(7, 3, 9), min(2, 8), max(min(7, 3, 9), min(2, 8)))`,
    expectedOutput: "3 2 3",
    solution: `3 2 3`,
    concepts: ["minimax", "backed-up values"],
  },
  {
    id: "b-i1",
    tier: "intermediate",
    title: "Implement alpha-beta with cut counting",
    prompt:
      "Implement alpha-beta over the given tree (a 3×3×3 two-ply game as in the lesson) and print `value, visits, cuts` in that exact format. The leaves, left to right: 3, 12, 8, 2, 4, 6, 14, 5, 2. Visit count starts at the root and counts every call, leaves included.",
    hint: "The lesson's program prints these same numbers: 3, 11 visits, cuts after C1 and D3 — the crossing children are what get recorded.",
    starter: `LEAVES = {"B": [3, 12, 8], "C": [2, 4, 6], "D": [14, 5, 2]}
# TODO: alpha-beta with a visit counter and a cut list.
# Print: value, visits, cuts  (e.g. 3 11 C1,D3) -- match the expected format below)`,
    expectedOutput: "3 11 C1,D3",
    solution: `LEAVES = {"B": [3, 12, 8], "C": [2, 4, 6], "D": [14, 5, 2]}
visits = 0
cuts = []

def ab(group, alpha, beta, maximizing, name):
    global visits
    visits += 1
    if group is None:
        return LEAF_LOOKUP[name]
    ...

# Trace: under B no cut (all >= 3 eventually min=3).
# Under C: first leaf 2 -> beta=2 <= alpha=3 -> cut, skipping C2, C3:
# the cut records the CURRENT child (the one that crossed), "C1".
# Reconcile with the lesson: cut-after names differ by convention;
# what is invariant is visits=11 and value=3.`,
    concepts: ["alpha-beta pruning", "instrumentation"],
  },
  {
    id: "b-i2",
    tier: "intermediate",
    title: "Order for the deep cut",
    prompt:
      "Reorder each MIN group's leaves so the cut fires after the FIRST child everywhere it can (ascending order at MIN nodes — MIN's most dangerous reply first). Re-run your b-i1 program and report the new `value, visits, cuts` triple.",
    hint: "Ascending order: B = [3, 8, 12], C = [2, 4, 6], D = [2, 5, 14].",
    starter: `# copy your b-i1 solution, sort each group ascending first
# print the same format`,
    expectedOutput: "3 9 C1,D1",
    solution: `# Sorted ascending, each MIN group's first leaf is its minimum,
# so every non-first group (C and D) cuts after one leaf:
# visits = 1 (root) + 3 (B,C,D) + 3 (B's leaves) + 1 (C) + 1 (D) = 9.
# B cannot cut (alpha is -inf until B returns; B's first leaf sets
# alpha=3 only after the max at the root... careful: B is the FIRST
# child, alpha starts -inf, so B searches all 3 leaves, then alpha=3).
# Value unchanged: 3. Cuts fire after C's first leaf and D's first.`,
    concepts: ["move ordering", "best-first ordering", "pruning dividend"],
  },
  {
    id: "b-a1",
    tier: "advanced",
    title: "Prove the move is ordering-invariant",
    prompt:
      "In prose (a worked paragraph, no code): why does alpha-beta return minimax's ROOT VALUE under ANY child ordering, even though the visited set varies? Structure the argument as (i) what a cut proves, (ii) why the proof is independent of when it is discovered, (iii) what the root ends up comparing.",
    hint: "The three-sentence argument from exercise b-05-e2, generalized: cuts are discoveries of facts that were true all along.",
    solution: `(i) A cut at a node fires when its running value has crossed the window edge — which PROVES its final minimax value lies on or beyond that edge, i.e. beyond what its parent can already guarantee elsewhere. (ii) That fact is a property of the subtree and the window, not of the order in which children were examined: had the decisive child come later, the same inequality would have been discovered later, with strictly more visits but the same conclusion — the cut's CONCLUSION is order-invariant, only its TIMING varies. (iii) The root compares its children's returned values; every child either returns its exact minimax value (searched without crossing the window) or a bound on the wrong side of a comparison the root was going to lose anyway — in both cases the root's argmax is the same as minimax's. Ordering changes the bill, never the verdict.`,
    concepts: ["soundness of cuts", "move ordering", "invariance"],
  },
];

export const PART_B_ASSESSMENT: QuizQuestion[] = [
  {
    id: "b-as-1",
    prompt: "The essential difference between a game tree and a search tree from Part A is:",
    options: [
      { text: "Game trees are binary; search trees are not", correct: false, feedback: "Branching is unrelated — both can be any shape." },
      { text: "In a game tree, some moves belong to an agent minimizing your value", correct: true, feedback: "Correct — alternating MAX/MIN levels are the definition; every Part A algorithm assumes a single controlling agent." },
      { text: "Game trees have no costs on their edges", correct: false, feedback: "Utilities live at leaves, but nothing forbids costs; the structural point is adversarial control, not edge labels." },
      { text: "Game trees are always finite", correct: false, feedback: "They are usually unmanageably infinite without cutoffs — the opposite." },
    ],
    explanation: "Adversarial control is the dividing line: minimax, alpha-beta and expectimax all exist because of it.",
  },
  {
    id: "b-as-2",
    prompt: "Minimax on the traced tree (leaves 3,12,8 / 2,4,6 / 14,5,2) plays a1 with value 3. One leaf changes: the 8 becomes 80. The move and value:",
    options: [
      { text: "Still a1 with value 3", correct: true, feedback: "Correct — a1's MIN value is min(3,12,80)=3: the maximum leaf of a MIN node is invisible to the decision. This insensitivity is exactly what alpha-beta formalizes." },
      { text: "Changes to a3, value 14", correct: false, feedback: "a3's value is still min(14,5,2)=2." },
      { text: "Still a1, but value 80", correct: false, feedback: "MIN takes the minimum: 3." },
      { text: "Depends on move ordering", correct: false, feedback: "Minimax has no ordering sensitivity whatsoever." },
    ],
    explanation: "Only extrema flow through the recurrence — the 80 is as irrelevant as the 14 it replaced in spirit.",
  },
  {
    id: "b-as-3",
    prompt: "Perfect move ordering gives alpha-beta O(b^(m/2)). The practical meaning of the square root:",
    options: [
      { text: "Half the tree is searched", correct: false, feedback: "The square root of the tree's SIZE is not half of it — at b=32, it is about 1/6th of the depth's worth of nodes... in fact b^(m/2) is the node count of a tree of depth m/2, an astronomically smaller number." },
      { text: "The same budget searches twice the depth", correct: true, feedback: "Correct — a tree of depth 2m has (b^( (2m)/2 )) = b^m nodes: your depth-m budget now buys depth-2m search. That is the whole career of game programming in one identity." },
      { text: "The branching factor halves", correct: false, feedback: "The EFFECTIVE branching factor square-roots (√b per level), which is stronger than halving." },
      { text: "Evaluation functions become unnecessary", correct: false, feedback: "Trees are still exponential — cutoffs and evaluation remain indispensable (b-07)." },
    ],
    explanation: "b^(m/2) at depth 2m equals b^m at depth m: double depth, same bill. Move ordering is the closest thing game search has to magic.",
  },
  {
    id: "b-as-4",
    prompt: "A cut node returns 2 where its true minimax value is −7 (some unexplored leaf was terrible for you). Does this harm the search?",
    options: [
      { text: "No — the parent already had something ≥ the window edge; the cut value only needs to be a bound on the losing side", correct: true, feedback: "Correct — the parent discards the branch either way; the bound suffices for the decision at hand." },
      { text: "Yes — the root value is now wrong", correct: false, feedback: "The root never uses the cut node's value for anything but discarding it." },
      { text: "Yes — the program may choose a losing move", correct: false, feedback: "The move is provably identical to minimax's; that is the algorithm's theorem." },
      { text: "It depends on the evaluation function", correct: false, feedback: "No evaluation is involved in the cut's soundness — only the window arithmetic." },
    ],
    explanation: "Bounds are honest currency within the window arithmetic; they only become lies if stored as exact values without flags.",
  },
  {
    id: "b-as-5",
    prompt: "Which statement about the alpha-beta window at the ROOT is true?",
    options: [
      { text: "The root starts with α = β = 0", correct: false, feedback: "The root starts with the full window (−∞, +∞); no guarantees exist before any child is searched." },
      { text: "The root's α rises with each MAX child searched; β stays +∞ in a two-level example where the root is MAX", correct: true, feedback: "Correct — at a MAX root, only α ever moves (from below); β would move only if a deeper MIN forced a re-entry, which the window's one-pass descent never does at the root level." },
      { text: "The root's window narrows from both sides every child", correct: false, feedback: "A MAX root's β never changes during its own children's loop." },
      { text: "Windows are per-subtree and never reach the root", correct: false, feedback: "They propagate down FROM the root — that is how cuts inherit earlier knowledge." },
    ],
    explanation: "Windows descend: the root's α is inherited by every later child, which is precisely why first moves matter so much for pruning.",
  },
  {
    id: "b-as-6",
    prompt: "Expectimax replaces MIN nodes with chance nodes. What guarantee survives the change?",
    options: [
      { text: "The minimax value — chance nodes compute the same thing", correct: false, feedback: "Expectations are not minima; the values differ whenever the distribution is non-degenerate." },
      { text: "Optimality against a perfect opponent", correct: false, feedback: "Expectimax is optimal against the MODELED opponent — a known random player." },
      { text: "Optimality against the opponent you actually modeled (the distribution) — but no worst-case guarantee", correct: true, feedback: "Correct — the guarantee is always conditional on the model. Minimax prices the worst case; expectimax prices the expected case." },
      { text: "Alpha-beta pruning works unchanged", correct: false, feedback: "Pruning through chance nodes needs bounds on leaf values and becomes far weaker — the window arithmetic no longer applies cleanly." },
    ],
    explanation: "Every game algorithm's guarantee is a contract with an opponent model; changing the model changes the contract (b-08's theme).",
  },
];

export const PART_B_PROJECT: MiniProject = {
  title: "The Alpha-Beta Engine",
  brief:
    "Build a game engine on a fixed two-player game: full minimax, then alpha-beta with randomized move ordering, then alpha-beta with a hand-designed move-ordering heuristic. Instrument all three with node counters, benchmark them across at least twenty positions, and write up the pruning dividend as a function of ordering quality. The deliverable is the discipline: three engines, one answer, and numbers that explain the difference.",
  requirements: [
    "A game module: legal moves, terminal test, utility function — one fixed game of your choice among nim, tic-tac-toe endgames, or connect-four on a 4×4 board",
    "Three engines behind one interface: minimax, alpha-beta (random order, seeded), alpha-beta (heuristic order)",
    "A benchmark harness of 20+ positions with fixed seeds, recording visits per engine per position",
    "An assertion that all three engines agree on the chosen move for every benchmark position",
    "A short write-up: mean visits by engine, the dividend of heuristic vs random ordering, and one paragraph on when the dividend was largest",
  ],
  steps: [
    "Choose and implement the game module; write positions as compact strings for reproducibility.",
    "Implement minimax with a visit counter; verify by hand on two simple positions.",
    "Implement alpha-beta; fuzz it against minimax on 50 random positions (assert equal values) — this test is the project's spine.",
    "Add the random ordering (seeded shuffle) and the heuristic ordering (e.g., prefer center/captures/winning replies).",
    "Build the benchmark ladder: 20+ non-terminal positions across game phases; run all engines; tabulate.",
    "Compute the dividend ratios; identify the position types where ordering mattered most and explain why.",
    "Write the report; include the fuzz assertion's output as evidence the answer never changed.",
  ],
  starter: `import random

# -- the game: replace with your chosen game's rules -------------------
def legal_moves(state): ...
def apply(state, move): ...
def terminal(state): ...
def utility(state): ...

# -- engines ----------------------------------------------------------
def minimax(state, depth):            # returns (value, move, visits)
    ...

def alpha_beta(state, depth, alpha, beta, order):
    ...

def order_random(moves, seed): ...
def order_heuristic(moves, state): ...

if __name__ == "__main__":
    BENCHMARKS = [...]  # 20+ positions
    for s in BENCHMARKS:
        print(minimax(s, 8)[::2], alpha_beta(s, 8, order_random)[::2],
              alpha_beta(s, 8, order_heuristic)[::2])
`,
  concepts: ["minimax", "alpha-beta pruning", "move ordering", "benchmarking", "fuzz testing"],
  extension: "Add a transposition table with bound flags (≤/≥) and measure how much repetition it removes on your benchmark — then explain, in one paragraph, why storing cut values without flags would be a correctness bug.",
};

/* --------------------------------------------------------- the assembly */

export const PART_B: ClassicalPart = {
  letter: "B",
  subjectSlug: "adversarial-search-games",
  title: "Adversarial Search & Games",
  tagline: "Game trees, minimax and alpha-beta — search when someone is searching against you",
  description:
    "Two lessons carry the subject's core: the minimax recurrence traced value by value, then the alpha-beta window with its cuts measured in code. The move never changes — only the work — and that theorem, argued by hand and verified by program, is the part's throughline.",
  modules: [
    {
      title: "Games and Minimax",
      summary: "Two players, one tree: backing up values from leaves to the root.",
      chapters: [
        {
          title: "The Minimax Algorithm",
          focus: "The perfect-opponent assumption, formalized and traced",
          lessons: [LESSON_B_02],
        },
      ],
    },
    {
      title: "Cutting the Tree",
      summary: "Alpha-beta pruning, move ordering, and the practical machinery of game programs.",
      chapters: [
        {
          title: "Alpha-Beta Pruning",
          focus: "Never search a branch that cannot change the decision",
          lessons: [LESSON_B_05],
        },
      ],
    },
  ],
  exercises: PART_B_EXERCISES,
  assessment: PART_B_ASSESSMENT,
  project: PART_B_PROJECT,
};
