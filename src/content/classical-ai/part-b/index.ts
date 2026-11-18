/**
 * PART B — Adversarial Search & Games (registry subject J2).
 *
 * Two lessons carry the subject's core: the minimax recurrence with a
 * full hand trace, and the alpha-beta window with measured cuts.
 * Every `output` is the REAL stdout of running the code.
 */
import type { ClassicalPart, ClassicalLesson } from "@/lib/classicalai/types";
import type { Exercise, QuizQuestion, MiniProject } from "@/lib/course/types";

const LESSON_B_02: ClassicalLesson = {
  slug: "b-02",
  title: "The Minimax Algorithm",
  minutes: 30,
  summary:
    "Assume the opponent plays perfectly: back values up from leaves, max at your levels, min at theirs.",
  kind: "concept",
  objectives: [
    "Read a game tree: MAX and MIN levels, terminal utilities, backed-up values",
    "State the minimax recurrence and explain what the perfect-opponent assumption buys and costs",
    "Trace minimax on a two-ply game by hand with every value justified",
    "Explain why minimax values are guarantees, not predictions",
  ],
  why: "The moment a second agent moves inside your plan, search changes character: an opponent's move is a step you do not choose, and any algorithm that pretends otherwise (greedy path search, A* with its single-agent goal) is lying to itself. Minimax is the classical answer — the value of a position under the pessimistic assumption that the opponent always plays the move that is worst for you. It is the foundation of every game program from tic-tac-toe to Deep Blue, and the recurrences you learn here are exactly the ones alpha-beta pruning will accelerate in the next lesson without changing a single answer.",
  blocks: [
    {
      kind: "text",
      text: "A game in the classical sense is a tree with two alternating voices. At MAX nodes it is your move; at MIN nodes it is your opponent's; at the leaves, the game has ended and a **utility** — a number from your point of view — settles the account. Minimax answers the only question that matters before you commit to a move: *if both of us play perfectly from here, how does this end for me?*",
    },
    {
      kind: "definition",
      term: "Minimax value",
      informal:
        "The value of a position when both players play optimally — you maximizing the utility, the opponent minimizing it.",
      formal:
        "MINIMAX(n) = u(n) \\text{ if } n \\text{ terminal}; \\ \\max_{c} \\text{MINIMAX}(c) \\text{ at MAX}; \\ \\min_{c} \\text{MINIMAX}(c) \\text{ at MIN}",
      why: "The recurrence is the algorithm: there is nothing else to minimax but this equation, evaluated depth-first.",
    },
    { kind: "heading", text: "The recurrence, read carefully" },
    {
      kind: "math",
      title: "Backing up values",
      derivation: {
        title: "Why max-then-min is the right pessimism",
        steps: [
          { expr: "V(n) = \\max_{c \\in \\text{children}(n)} V(c)", reason: "at a MAX node, you choose — take the best guaranteed" },
          { expr: "V(n) = \\min_{c \\in \\text{children}(n)} V(c)", reason: "at a MIN node, the opponent chooses — assume the worst for you" },
          { expr: "V(\\text{leaf}) = u(\\text{leaf})", reason: "the utility function settles terminal positions" },
        ],
      },
      caption:
        "Note what is being assumed: the opponent is a perfect minimizer of your utility. Real opponents err — and Lesson b-08 replaces min with expectation to model that.",
    },
    {
      kind: "algorithm",
      name: "Minimax",
      family: "Adversarial search",
      problem: "Choose the best move in a two-player, zero-sum, perfect-information game whose tree is small enough to search to terminal states.",
      idea:
        "Evaluate the tree bottom-up: leaves carry utilities, MIN nodes take the minimum of their children, MAX nodes the maximum. The root's best move is the child whose backed-up value equals the root's value.",
      strategy: [
        "Generate the game tree to terminal (or cutoff) depth",
        "Score the leaves with the utility function",
        "Back values up: min at the opponent's levels, max at yours",
        "Play the root move whose child value equals the root's value",
      ],
      guarantees: [
        "Returns the optimal move against a perfect opponent",
        "The backed-up value is a guarantee, not a prediction: no opponent can hold you below it",
      ],
      useWhen: [
        "The tree fits your compute budget (tic-tac-toe, endgames, small games)",
        "You want worst-case robustness rather than exploitation of a weak opponent",
      ],
      pitfalls: [
        "O(b^m) time — the exponent is the whole game, not your half of it",
        "The perfect-opponent model wastes traps a fallible opponent would fall for",
      ],
    },
    { kind: "heading", text: "A full trace" },
    {
      kind: "text",
      text: "Here is the canonical two-ply game: you (MAX) choose among three moves; the opponent (MIN) answers each with one of three; the leaves are utilities from your point of view. Work the bottom row first, then the middle, then decide:",
    },
    {
      kind: "gameTree",
      title: "Two-ply minimax, every value justified",
      root: {
        kind: "max",
        children: [
          {
            edgeLabel: "a1",
            child: {
              kind: "min",
              value: 3,
              children: [
                { edgeLabel: "b1", child: { kind: "leaf", value: 3 } },
                { edgeLabel: "b2", child: { kind: "leaf", value: 12 } },
                { edgeLabel: "b3", child: { kind: "leaf", value: 8 } },
              ],
            },
          },
          {
            edgeLabel: "a2",
            child: {
              kind: "min",
              value: 2,
              children: [
                { edgeLabel: "b1", child: { kind: "leaf", value: 2 } },
                { edgeLabel: "b2", child: { kind: "leaf", value: 4 } },
                { edgeLabel: "b3", child: { kind: "leaf", value: 6 } },
              ],
            },
          },
          {
            edgeLabel: "a3",
            child: {
              kind: "min",
              value: 2,
              children: [
                { edgeLabel: "b1", child: { kind: "leaf", value: 14 } },
                { edgeLabel: "b2", child: { kind: "leaf", value: 5 } },
                { edgeLabel: "b3", child: { kind: "leaf", value: 2 } },
              ],
            },
          },
        ],
      },
      conclusion:
        "The MIN layer backs up min(3,12,8)=3, min(2,4,6)=2, min(14,5,2)=2. MAX takes the largest: 3, and plays a1. The 14 is a lure — the opponent will never let you have it.",
      caption:
        "Read the tags: MAX squares choose, MIN circles choose against you, leaves are utilities. The value beside each internal node is its backed-up minimax value.",
    },
    {
      kind: "callout",
      tone: "warning",
      title: "The 14 is the lesson",
      text: "Every beginner wants move a3 — look at that 14! But 14 belongs to a leaf the opponent will steer away from; the most you can extract through a3 is 2, because the opponent plays b3 and hands it to you. Minimax is an exercise in reading the tree through the opponent's eyes. When you catch yourself evaluating your own fantasies, you have found the bug.",
    },
    { kind: "heading", text: "Implementation sketch" },
    {
      kind: "pseudocode",
      title: "Recursive minimax with a node counter",
      lines: [
        { text: "function MINIMAX(node, maximizing)", tone: "key" },
        { text: "count ← count + 1", indent: 1 },
        { text: "if node is terminal then return UTILITY(node)", indent: 1 },
        { text: "if maximizing then", indent: 1 },
        { text: "return max over children of MINIMAX(child, false)", indent: 2 },
        { text: "else", indent: 1 },
        { text: "return min over children of MINIMAX(child, true)", indent: 2 },
      ],
      note: "Time O(b^m) — every leaf of the whole game tree. Space O(m): the recursion holds one path.",
    },
    {
      kind: "example",
      title: "Tic-tac-toe endgame: one move decides",
      problem:
        "X to move; the board is nearly full. Show that the minimax value of the position is a win for X (+1), and find the winning move.",
      steps: [
        { text: "Draw the remaining tree: X has two legal moves; after each, O has at most one reply.", detail: "The tree is two plies deep — terminal in every branch, utilities +1 (X wins), 0 (draw), −1 (O wins)." },
        { text: "Score the leaves by reading the boards.", detail: "Move 1 produces leaves {+1, +1}: O has no defense. Move 2 produces {+1, 0}: O can force half a point back by blocking." },
        { text: "Back up: both MIN nodes take the minimum of their leaves — min(+1,+1)=+1 and min(+1,0)=0.", detail: "O chooses; assume O takes your worst." },
        { text: "MAX takes max(+1, 0) = +1 — move 1. The value is a forced win, provable in four leaves.", detail: "This is the whole algorithm on a board small enough to verify by staring." },
      ],
      result: "Value +1; the forced win is move 1. Forty-nine leaves suffice for a full game from the empty board — 255,168 complete games exist, and minimax visits them all to prove the draw.",
    },
    { kind: "heading", text: "Practice" },
    {
      kind: "exercise",
      id: "b-02-e1",
      exerciseKind: "predict-output",
      prompt:
        "The program from the next lesson's code family runs on the tree above (children order a1, a2, a3; leaves left to right) with a node counter that increments on every call, leaves included. How many calls does plain minimax make? (Count the root, the three MIN nodes, and the nine leaves.)",
      expectedOutput: "13",
      solution: "13",
      explanation: "1 root + 3 MIN + 9 leaves = 13 calls. Every node of the tree is visited exactly once: minimax has no way to skip, which is precisely the waste alpha-beta will attack in b-05 (it visits 11 of these 13).",
      concepts: ["minimax", "node counting"],
    },
    {
      kind: "exercise",
      id: "b-02-e2",
      exerciseKind: "trace",
      prompt:
        "Change one leaf: a3's b1 becomes 14 → 1 (the other leaves unchanged). Re-derive all three MIN values, the root value, and the move minimax plays. What did the change prove about the 14?",
      solution:
        "MIN values: min(3,12,8)=3, min(2,4,6)=2, min(1,5,2)=1. Root: max(3,2,1)=3 → still move a1. The 14 was never load-bearing: because MIN takes the minimum, only a3's SMALLEST leaf matters. Lowering the best leaf of a bad branch changed nothing at the root — the same insensitivity alpha-beta exploits when it skips whole branches.",
      explanation: "Minimax's decisions depend on minima at MIN nodes and maxima at MAX nodes — never on the showy middle values. That is the structural fact that makes pruning sound.",
      concepts: ["minimax", "backed-up values"],
    },
    {
      kind: "exercise",
      id: "b-02-e3",
      exerciseKind: "concept-check",
      prompt:
        "Your opponent is known to play uniformly at random. Minimax still plays a1. Is a1 optimal against THIS opponent?",
      options: [
        { text: "Yes — minimax is always optimal", correct: false, feedback: "Minimax is optimal against the PERFECT opponent it models. Against a random one, 'optimal play' is a different calculation — expectimax — and may prefer a different move." },
        { text: "Not necessarily: against a random opponent, the move with the highest EXPECTED value may beat the minimax move, because traps the perfect player would dodge now actually fire", correct: true, feedback: "Correct — the guarantee is conditional on the model. Minimax buys worst-case robustness; against fallible opponents it leaves exploitation value on the table (Lesson b-08 quantifies this with chance nodes)." },
        { text: "No — random play makes every move equivalent", correct: false, feedback: "Randomness does not flatten the tree; expected utilities still differ by move." },
        { text: "The question is meaningless — games have no randomness", correct: false, feedback: "Opponent randomness is as real as dice randomness; both are modeled with expectations." },
      ],
      solution: "Minimax is a worst-case guarantee; optimal play against a random opponent is the expectation-maximizing move — possibly a different one.",
      explanation: "Always ask what an algorithm assumes about the other player. Minimax's answer — 'perfection' — is a modeling choice, not a law of nature.",
      concepts: ["minimax", "perfect-opponent assumption", "expectimax"],
    },
  ],
  terms: [
    {
      term: "utility",
      definition: "The number a terminal position is worth to MAX — the game's whole scoring, seen from one player's side of the board.",
    },
    {
      term: "ply",
      definition: "One half-move: one player's turn in the tree. Two plies = you and the opponent each move once.",
    },
    {
      term: "backed-up value",
      definition: "A node's minimax value, computed from its descendants rather than stored: the min (or max) of what lies beneath.",
    },
    {
      term: "zero-sum game",
      definition: "A game whose utilities sum to a constant — one player's gain is exactly the other's loss, so a single value function serves both.",
    },
  ],
  mistakes: [
    {
      mistake: "Evaluating your own best line while ignoring the opponent's replies (max-max search).",
      why: "The 14-leaf fallacy: the branch you love contains the branch the opponent will choose. Every other node you back up is then fiction.",
      fix: "Alternate strictly: if it is not your level, take the min. The tree's shape tells you whose voice each level is.",
    },
    {
      mistake: "Goal-testing at internal nodes as if it were path search.",
      why: "Games end at terminals or cutoffs decided by BOTH players' moves; there is no goal state you alone steer toward.",
      fix: "Think utilities at leaves, recurrence above them — the search returns a move and a guaranteed value, not a path to a goal.",
    },
  ],
  takeaways: [
    "Minimax backs utilities up the tree: max where you choose, min where the opponent does. The root value is a guarantee under perfect play.",
    "The recurrence is the algorithm — depth-first evaluation, O(b^m) time, O(m) space.",
    "Only extrema matter: middle leaves like the 14 never influence the decision, which is exactly the slack pruning will cut.",
    "The perfect-opponent assumption is a model: against fallible players, expectimax (b-08) is the honest alternative.",
  ],
  quiz: [
    {
      id: "b-02-q1",
      prompt: "In the traced tree, what is the minimax value of the root, and which move achieves it?",
      options: [
        { text: "3, playing a1", correct: true, feedback: "Correct: min(3,12,8)=3, min(2,4,6)=2, min(14,5,2)=2, and max(3,2,2)=3 via a1." },
        { text: "14, playing a3", correct: false, feedback: "The 14 is one leaf of three at a MIN node — the opponent plays b3 and you get 2." },
        { text: "2, playing a2", correct: false, feedback: "2 is the value OF a2 — but a1 guarantees 3, and max takes 3." },
        { text: "8, playing a1", correct: false, feedback: "8 is a leaf under a1, not a1's value: min(3,12,8) = 3." },
      ],
      explanation: "Back up level by level: every MIN node reports its smallest child; the root takes the largest of those minima.",
    },
    {
      id: "b-02-q2",
      prompt: "Minimax's returned value is best described as:",
      options: [
        { text: "A prediction of the game's actual outcome", correct: false, feedback: "Only against a perfect opponent does the actual outcome match. The value is a floor you can enforce, not a forecast." },
        { text: "A guarantee: the best you can force against best play, which no opponent can hold you below", correct: true, feedback: "Exactly — the value is enforceable from your side and unavoidable from theirs. That asymmetry is what 'optimal' means in games." },
        { text: "An estimate that improves with more plies", correct: false, feedback: "With a full tree it is exact, not estimated — and with a cutoff it is an evaluation function's opinion, a different object." },
        { text: "The average outcome over random play", correct: false, feedback: "That is expectimax's answer, not minimax's." },
      ],
      explanation: "Guarantee, not prediction: minimax prices the worst case, which is why programs that must not lose run it.",
    },
  ],
};

const LESSON_B_05: ClassicalLesson = {
  slug: "b-05",
  title: "The Alpha-Beta Window",
  minutes: 35,
  summary:
    "Carry the best guaranteed values down the tree and cut the moment a branch cannot beat them.",
  kind: "coding",
  objectives: [
    "State the alpha-beta pruning rule precisely, for both node kinds",
    "Trace alpha-beta by hand with windows annotated and cuts justified",
    "Implement alpha-beta and verify it returns minimax's move with fewer node visits",
    "Explain why cuts never change the root value — and what they do change",
  ],
  why: "Minimax's guarantee is bought with the whole tree: every leaf, even ones provably irrelevant to the decision. Alpha-beta pruning removes exactly that waste. It is not a new algorithm — it returns the same move as minimax, always — but a discipline about when a branch's outcome is already decided. The dividend is enormous: with good move ordering, the effective branching factor drops to its square root, which converts 'four plies deeper than your budget' into 'in your budget'. Deep Blue beat Kasparov in 1997 with search, evaluated by the ton — and alpha-beta is the ton-evaluator's tax refund.",
  blocks: [
    {
      kind: "text",
      text: "The trace in the last lesson hid a slack. After MIN node a1 backed up 3, you knew MAX's value is *at least* 3. When the next MIN node saw its first leaf return 2, its value could only fall further — and a value below 3 can never win at a MAX parent that already holds 3. The remaining leaves under a2 were dead weight. Alpha-beta is nothing more than this observation, mechanized: carry the best-so-far guarantees down the tree and stop the moment a branch cannot influence the decision.",
    },
    {
      kind: "definition",
      term: "The alpha-beta window",
      informal:
        "α is the best value MAX can already guarantee; β is the best value MIN can already guarantee. Between them sits the only range where the current branch's value still matters.",
      formal: "\\alpha \\le v(n) \\le \\beta \\text{ while } n \\text{ is live; cut when } \\alpha \\ge \\beta",
      why: "A cut is not a guess — it is a proof that the pruned subtree cannot change the root's move.",
    },
    { kind: "heading", text: "The rule, stated precisely" },
    {
      kind: "math",
      title: "When to stop searching a branch",
      displays: [
        { expr: "\\text{at a MIN node: cut when } v \\le \\alpha", label: "β-cut" },
        { expr: "\\text{at a MAX node: cut when } v \\ge \\beta", label: "α-cut" },
      ],
      caption:
        "v is the value backed up so far in the current node. On cut, return v immediately — it is a bound, not the exact value, but the exact value cannot matter.",
    },
    {
      kind: "pseudocode",
      title: "Alpha-beta: minimax with a window",
      lines: [
        { text: "function ALPHA-BETA(node, α, β, maximizing)", tone: "key" },
        { text: "if terminal then return UTILITY(node)", indent: 1 },
        { text: "if maximizing then", indent: 1 },
        { text: "v ← −∞", indent: 2 },
        { text: "for each child:", indent: 2 },
        { text: "v ← max(v, ALPHA-BETA(child, α, β, false))", indent: 3 },
        { text: "α ← max(α, v)", indent: 3 },
        { text: "if α ≥ β then break   // β-cut", indent: 3, tone: "key", note: "MIN already has something better elsewhere — this branch is decided" },
        { text: "return v", indent: 2 },
        { text: "else", indent: 1 },
        { text: "v ← +∞", indent: 2 },
        { text: "for each child:", indent: 2 },
        { text: "v ← min(v, ALPHA-BETA(child, α, β, true))", indent: 3 },
        { text: "β ← min(β, v)", indent: 3 },
        { text: "if β ≤ α then break   // α-cut", indent: 3, tone: "key" },
        { text: "return v", indent: 2 },
      ],
      note: "Same recurrence as minimax; two carried values and one break. Time O(b^(m/2)) with perfect ordering, O(b^m) with the worst.",
    },
    { kind: "heading", text: "The canonical trace" },
    {
      kind: "gameTree",
      title: "Alpha-beta on the b-02 tree",
      showWindows: true,
      root: {
        kind: "max",
        alpha: 3,
        children: [
          {
            edgeLabel: "a1",
            child: {
              kind: "min",
              value: 3,
              alpha: 3,
              beta: 3,
              children: [
                { edgeLabel: "b1", child: { kind: "leaf", value: 3 } },
                { edgeLabel: "b2", child: { kind: "leaf", value: 12 } },
                { edgeLabel: "b3", child: { kind: "leaf", value: 8 } },
              ],
            },
          },
          {
            edgeLabel: "a2",
            child: {
              kind: "min",
              value: 2,
              alpha: 3,
              beta: 2,
              cut: true,
              children: [
                { edgeLabel: "b1", child: { kind: "leaf", value: 2 } },
                { edgeLabel: "b2", child: { kind: "leaf", value: 4, pruned: true } },
                { edgeLabel: "b3", child: { kind: "leaf", value: 6, pruned: true } },
              ],
            },
          },
          {
            edgeLabel: "a3",
            child: {
              kind: "min",
              value: 2,
              alpha: 3,
              beta: 2,
              cut: true,
              children: [
                { edgeLabel: "b1", child: { kind: "leaf", value: 14 } },
                { edgeLabel: "b2", child: { kind: "leaf", value: 5 } },
                { edgeLabel: "b3", child: { kind: "leaf", value: 2 } },
              ],
            },
          },
        ],
      },
      conclusion:
        "Cuts: a2 searched b1 (2), then β=2 ≤ α=3 — leaves b2, b3 never touched. a3 searched b1 (14), b2 (5), then b3 (2) made β=2 ≤ α=3 — nothing left to cut there, the value simply settled at 2. Root: max(3, 2, 2) = 3 — identical to minimax, on fewer visits.",
      caption:
        "The windows tell the story: after a1, the root carries α=3. Every later MIN node that dips to 2 or below is dead the moment its β crosses α.",
    },
    {
      kind: "pythonImpl",
      title: "Minimax vs alpha-beta, node counts printed",
      intent:
        "Run both algorithms on the same tree with the same child order; count every visit; print the cuts. The move must not change — only the work.",
      code: `MID = {"A": ["B", "C", "D"]}
LEAF = {"B1": 3, "B2": 12, "B3": 8,
        "C1": 2, "C2": 4, "C3": 6,
        "D1": 14, "D2": 5, "D3": 2}
GROUPS = {"A": ["B", "C", "D"], "B": ["B1", "B2", "B3"],
          "C": ["C1", "C2", "C3"], "D": ["D1", "D2", "D3"]}

def minimax(node, maximizing):
    global mm
    mm += 1
    kids = GROUPS.get(node)
    if kids is None:
        return LEAF[node]
    vals = [minimax(k, not maximizing) for k in kids]
    return max(vals) if maximizing else min(vals)

def ab(node, alpha, beta, maximizing):
    global abn
    abn += 1
    kids = GROUPS.get(node)
    if kids is None:
        return LEAF[node]
    if maximizing:
        v = float("-inf")
        for k in kids:
            v = max(v, ab(k, alpha, beta, False))
            alpha = max(alpha, v)
            if alpha >= beta:
                cuts.append(k)
                break
        return v
    v = float("inf")
    for k in kids:
        v = min(v, ab(k, alpha, beta, True))
        beta = min(beta, v)
        if beta <= alpha:
            cuts.append(k)
            break
    return v

mm = 0
print("minimax value:", minimax("A", True), "| visits:", mm)
abn, cuts = 0, []
print("alpha-beta value:", ab("A", float("-inf"), float("inf"), True), "| visits:", abn)
print("cut after:", ", ".join(cuts))`,
      output: `minimax value: 3 | visits: 13
alpha-beta value: 3 | visits: 11
cut after: C1, D3`,
      walkthrough: [
        "Two counters, one tree, identical values: 3. Alpha-beta never changes the answer — that is the theorem, not luck.",
        "The first cut happens under C: after C1=2, β=2 ≤ α=3, so C2 and C3 are skipped. Visit count drops accordingly.",
        "D runs further: D1=14 (β=14, no cut), D2=5 (β=5, still > 3), D3=2 (β=2 ≤ 3, cut after the last leaf — nothing left to save).",
        "11 visits instead of 13 is a modest dividend — b=3 is too small to impress. At b=35 (chess), perfect ordering means searching as if b were 6: twice the depth on the same hardware.",
      ],
      project: "The Part B project benchmarks exactly this trade as a function of move ordering.",
    },
    { kind: "heading", text: "Why cuts are safe — and what they cost" },
    {
      kind: "math",
      title: "The dividend, quantified",
      displays: [
        { expr: "\\text{worst ordering: } O(b^m) \\text{ — no cuts at all}" },
        { expr: "\\text{perfect ordering: } O(b^{m/2}) \\text{ — the square root of the tree}" },
      ],
      caption:
        "b^(m/2) means searching depth 2m with the budget of depth m: the ordering heuristic IS the extra ply. Move ordering (b-06) is where real engines spend their ingenuity.",
    },
    {
      kind: "complexity",
      title: "The two algorithms, honestly",
      reading: "The rows differ only in ordering assumptions; the guarantees never differ. That is the meaning of 'alpha-beta is minimax, faster'.",
      rows: [
        { algorithm: "Minimax", best: "O(b^m)", average: "O(b^m)", worst: "O(b^m)", space: "O(m)", note: "every leaf, always" },
        { algorithm: "Alpha-beta (worst order)", best: "O(b^m)", average: "O(b^m)", worst: "O(b^m)", space: "O(m)", note: "cuts never fire — still equals minimax" },
        { algorithm: "Alpha-beta (perfect order)", best: "O(b^(m/2))", average: "—", worst: "O(b^(m/2))", space: "O(m)", highlight: true, note: "equivalent branching √b: depth 2m for the price of m" },
      ],
    },
    {
      kind: "callout",
      tone: "info",
      title: "What a cut does NOT tell you",
      text: "A cut returns a bound, not the subtree's true value: after cutting C, the program knows only 'C is worth at most 2 to me' — actually at most α. The ROOT decision is unaffected, but the recorded value of the cut node is wrong, and that matters the moment you cache values (transposition tables store bounds with flags) or reuse the search's numbers for analysis. The project's node counters are safe; an engine's eval table needs care.",
    },
    { kind: "heading", text: "Practice" },
    {
      kind: "exercise",
      id: "b-05-e1",
      exerciseKind: "predict-output",
      prompt:
        "In the program above, the leaves are re-ordered so C's children appear as C2 (4), C1 (2), C3 (6) left to right. Predict the new visit count and the cut list. Type two things separated by ' | ': the alpha-beta visits, then the cuts like 'C1, D3'.",
      expectedOutput: "12 | C1, D3",
      solution: "12 | C1, D3",
      explanation:
        "Under C with order (C2, C1, C3): first leaf 4 → v=4, β=4 > α=3, no cut; second leaf 2 → v=2, β=2 ≤ α=3 → cut, recording the crossing child C1; C3 is skipped. Visits: A + 3 MIN nodes + B's 3 leaves + C's 2 leaves + D's 3 leaves = 12. The order of the first two children under C decides how many leaves you pay before the proof arrives.",
      concepts: ["alpha-beta pruning", "move ordering"],
    },
    {
      kind: "exercise",
      id: "b-05-e2",
      exerciseKind: "trace",
      prompt:
        "Prove the cut under C from first principles, in three sentences: what α=3 means, what β=2 means, and why no unexplored leaf under C can matter.",
      solution:
        "(1) α=3 is the value MAX can already guarantee through move a1 — the root will end up at least 3. (2) β=2 means MIN, playing under C, can already hold you to at most 2. (3) MIN's value under C can only DECREASE or stay as more leaves are seen, so the value of move a2 is at most 2 < 3 — MAX will never choose it regardless of what the unexplored leaves say. Their values are irrelevant to the root decision; skipping them is a proof, not a gamble.",
      explanation: "Every cut in every alpha-beta run is this three-sentence argument instantiated. When you can recite it cold, you own the algorithm.",
      concepts: ["alpha-beta pruning", "soundness of cuts"],
    },
    {
      kind: "exercise",
      id: "b-05-e3",
      exerciseKind: "write-code",
      prompt:
        "Add move ordering to the program: before recursing into a MIN node's children, sort the leaves by ascending value (a stand-in for 'search the likely-best reply first' — for MIN, the lowest leaf is the most dangerous). Print the new visit count. The check runs your code against the real output.",
      starter: `# sort each MIN node's children ascending before searching.
# MIN nodes are B, C, D (children are leaves). Count visits.

MID = {"A": ["B", "C", "D"]}
LEAF = {"B1": 3, "B2": 12, "B3": 8, "C1": 2, "C2": 4, "C3": 6,
        "D1": 14, "D2": 5, "D3": 2}
GROUPS = {"A": ["B", "C", "D"]}
for n, ls in [("B", ["B1","B2","B3"]), ("C", ["C1","C2","C3"]), ("D", ["D1","D2","D3"])]:
    GROUPS[n] = sorted(ls, key=lambda l: LEAF[l])

visits = 0
def ab(node, alpha, beta, maximizing):
    global visits
    visits += 1
    kids = GROUPS.get(node)
    if kids is None:
        return LEAF[node]
    # TODO: the alpha-beta body from the lesson
    ...

print("value:", ab("A", float("-inf"), float("inf"), True), "| visits:", visits)`,
      expectedOutput: "value: 3 | visits: 9",
      solution: `def ab(node, alpha, beta, maximizing):
    global visits
    visits += 1
    kids = GROUPS.get(node)
    if kids is None:
        return LEAF[node]
    if maximizing:
        v = float("-inf")
        for k in kids:
            v = max(v, ab(k, alpha, beta, False))
            alpha = max(alpha, v)
            if alpha >= beta:
                break
        return v
    v = float("inf")
    for k in kids:
        v = min(v, ab(k, alpha, beta, True))
        beta = min(beta, v)
        if beta <= alpha:
            break
    return v

# With each MIN node's leaves sorted ascending, the first leaf of C is 2:
# beta drops to 2 <= alpha=3 immediately and the other two leaves are cut.
# Same under D (first leaf 2). Visits: A + 3 MIN + B's 3 leaves + C's 1 + D's 1 = 9.`,
      explanation:
        "Ascending order at MIN nodes is the worst case FOR THE OPPONENT and the best case for your pruning: one leaf settles each doomed node. 9 visits — the theoretical floor for this tree.",
      concepts: ["alpha-beta pruning", "move ordering", "best-first ordering"],
    },
  ],
  terms: [
    {
      term: "alpha (α)",
      definition: "The best value MAX can already guarantee at or above the current node — the floor of the live window.",
    },
    {
      term: "beta (β)",
      definition: "The best value MIN can already guarantee at or above the current node — the ceiling of the live window.",
    },
    {
      term: "pruning dividend",
      definition: "The node savings from alpha-beta, a pure function of move ordering: worst case none, perfect case the square root of the tree.",
    },
    {
      term: "fail-hard / bound",
      definition: "What a cut node's returned value is: an inequality (at most α / at least β), not the node's true minimax value.",
    },
  ],
  mistakes: [
    {
      mistake: "Testing α ≥ β before the first child (or initializing α, β wrongly).",
      why: "An empty window inverted at the root prevents any search — or an over-wide window prunes nothing and hides the bug.",
      fix: "Root call: α = −∞, β = +∞. Update AFTER each child; test after updating. The pseudocode's order is load-bearing.",
    },
    {
      mistake: "Treating cut nodes' returned values as exact.",
      why: "Cuts return bounds; using them as exact values poisons caches, analysis output, and any second consumer of the search's numbers.",
      fix: "Propagate bound flags (≤ / ≥) whenever storing values, as transposition tables do.",
    },
    {
      mistake: "Believing alpha-beta changes the chosen move when ordering changes.",
      why: "The MOVE is invariant under ordering (the VALUE is too); only the work varies. If your implementation's move changes with ordering, you have a bug — usually a window passed by reference or a wrong cut inequality.",
      fix: "Fuzz against plain minimax: same tree, random orders, assert equal values. That is the project's core test.",
    },
  ],
  takeaways: [
    "Alpha-beta is minimax plus a window: α = MAX's guaranteed floor, β = MIN's guaranteed ceiling; cut when they cross.",
    "Cuts are proofs of irrelevance — the returned move and value equal minimax's, always.",
    "Perfect ordering searches O(b^(m/2)) nodes: the square root of the tree, i.e. double depth on the same budget.",
    "A cut node's value is a bound, not a truth — flag it when caching.",
    "Move ordering is the engine's real art: the next lesson shows measured dividends from ordering heuristics.",
  ],
  quiz: [
    {
      id: "b-05-q1",
      prompt: "At a MIN node, α = 3 and the first child returns 5. What happens?",
      options: [
        { text: "Cut: 5 ≥ α means the branch is decided", correct: false, feedback: "The MIN node's value so far is 5, but MIN can only drive it DOWN — below 5, toward α. Nothing is decided yet; the cut rule is v ≤ α." },
        { text: "No cut: MIN's value can still drop to 3 or below; continue with the next child", correct: true, feedback: "Correct — 5 is still above the floor α=3. Only when the running minimum falls to ≤ 3 does the branch become irrelevant to MAX." },
        { text: "Cut: MIN always cuts after one child", correct: false, feedback: "MIN always cuts after one child only in the degenerate case α = +∞." },
        { text: "The window widens: β becomes 5 and α becomes 3", correct: false, feedback: "β does become 5 — but windows only NARROW as they descend; α stays 3. And widening is not the question — cutting is." },
      ],
      explanation: "The cut at a MIN node fires when v ≤ α. Above α, the branch is still live competition.",
    },
    {
      id: "b-05-q2",
      prompt: "Alpha-beta with the WORST possible move ordering visits how many nodes, relative to minimax?",
      options: [
        { text: "Exactly as many — no cuts fire, and the answer is still identical", correct: true, feedback: "Correct: adversarial ordering can suppress every cut, leaving the full tree — and the same value. Ordering affects cost only, never correctness." },
        { text: "Half as many — some cuts always fire", correct: false, feedback: "Cuts are avoidable by an adversary who knows your order." },
        { text: "More — the window bookkeeping adds nodes", correct: false, feedback: "Bookkeeping adds constant work per node, not nodes to visit." },
        { text: "Fewer by a factor of √b", correct: false, feedback: "That is the PERFECT-ordering dividend, not the worst case." },
      ],
      explanation: "The guarantee 'same answer, ≤ the work' is what makes alpha-beta free to deploy: there is no downside case in correctness.",
    },
  ],
};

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
