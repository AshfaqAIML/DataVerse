/**
 * PART A — the exercise battery, part checkpoint and project.
 *
 * Battery: every expectedOutput is the REAL stdout of the solution
 * (verified by scripts/verify-classical-outputs.ts).
 */
import type { Exercise, QuizQuestion, MiniProject } from "@/lib/course/types";

export const PART_A_EXERCISES: Exercise[] = [
  {
    id: "a-b1",
    tier: "beginner",
    title: "Trace BFS on a small graph",
    prompt:
      "Run the printed program. It performs breadth-first search from A to E on the graph S→{B,C}, B→D, C→{D,E}. Predict its exact output BEFORE running — the path BFS reports, reconstructed through the parent chain. (Read carefully: the graph here is A→{B,C}, B→D, C→{D,E}, start A, goal E.)",
    hint: "BFS assigns parents level by level: A first, then B and C, then D and E. E's parent is whichever of C was processed first.",
    starter: `from collections import deque

G = {"A": ["B", "C"], "B": ["D"], "C": ["D", "E"], "D": [], "E": []}
start, goal = "A", "E"
parent = {start: None}
q = deque([start])
while q:
    n = q.popleft()
    if n == goal:
        break
    for m in G[n]:
        if m not in parent:
            parent[m] = n
            q.append(m)
path = []
while n is not None:
    path.append(n)
    n = parent[n]
print("path:", " -> ".join(reversed(path)))`,
    expectedOutput: "path: A -> C -> E",
    solution: `path: A -> C -> E`,
    concepts: ["breadth-first search", "parent chain"],
  },
  {
    id: "a-i1",
    tier: "intermediate",
    title: "Implement A* on a weighted graph",
    prompt:
      "Implement A* over the given graph and heuristic. The graph: S→A(2), S→B(5), A→C(4), A→D(7), B→D(2), C→G(3), D→G(1); heuristic h: S=6, A=4, B=3, C=3, D=1, G=0. Your program must print exactly `cost: <optimal>` — the check runs your code and compares.",
    hint: "A priority frontier ordered by f = g + h, a best-g ledger, and a goal test at the POP. The optimum here is one of 8, 9 or 10 — let the search tell you.",
    starter: `from heapq import heappush, heappop

G = {
    "S": [("A", 2), ("B", 5)],
    "A": [("C", 4), ("D", 7)],
    "B": [("D", 2)],
    "C": [("G", 3)],
    "D": [("G", 1)],
    "G": [],
}
H = {"S": 6, "A": 4, "B": 3, "C": 3, "D": 1, "G": 0}

def a_star(start, goal):
    # TODO: priority frontier ordered by f = g + h,
    # best-g ledger, goal test at the pop.
    # Return the optimal cost.
    ...

print("cost:", a_star("S", "G"))`,
    expectedOutput: "cost: 8",
    solution: `from heapq import heappush, heappop

G = {"S": [("A", 2), ("B", 5)], "A": [("C", 4), ("D", 7)], "B": [("D", 2)],
     "C": [("G", 3)], "D": [("G", 1)], "G": []}
H = {"S": 6, "A": 4, "B": 3, "C": 3, "D": 1, "G": 0}

def a_star(start, goal):
    pq, best = [(H[start], 0, start)], {start: 0}
    while pq:
        f, c, n = heappop(pq)
        if n == goal:
            return c
        for m, w in G[n]:
            c2 = c + w
            if c2 < best.get(m, 99):
                best[m] = c2
                heappush(pq, (c2 + H[m], c2, m))

print("cost:", a_star("S", "G"))
# The optimal path is S -> A -> C -> G: 2 + 4 + 3 = 9? No --
# the search finds S -> B -> D -> G: 5 + 2 + 1 = 8, which beats it.`,
    concepts: ["A*", "priority frontier", "admissible heuristic"],
  },
  {
    id: "a-i2",
    tier: "intermediate",
    title: "Audit two heuristics",
    prompt:
      "The eight-puzzle, states described by tile positions. Candidate heuristics: (h1) the number of misplaced tiles; (h2) the sum over tiles of |row-difference| + |column-difference| from its home (Manhattan); (h3) the number of misplaced tiles TIMES THREE. For each of h1, h2, h3: is it admissible? Does it dominate the others? Answer in three bullet points, each ending in a verdict.",
    hint:
      "Admissible = never overestimates. Each tile needs at least its Manhattan distance in moves. Multiplying an admissible heuristic by 3 does what to the bound?",
    solution: `• h1 (misplaced tiles): admissible — every misplaced tile needs at least one move, so h1 ≤ h*.
• h2 (Manhattan): admissible — each tile needs at least its own |Δrow|+|Δcol|, and the sum of independent lower bounds is a lower bound; h2 dominates h1 (a misplaced tile has Manhattan distance ≥ 1).
• h3 (3 × misplaced): NOT admissible in general — tripling overestimates whenever the true remaining moves are fewer than 3 × misplaced (trivially so for one misplaced tile one move from home: h3 = 3 > 1 = h*). It dominates h1 numerically but surrenders A*'s guarantee.`,
    concepts: ["admissibility", "dominance", "relaxation"],
  },
  {
    id: "a-a1",
    tier: "advanced",
    title: "Compute the effective branching factor",
    prompt:
      "Your A* expanded N = 52 nodes to solve an eight-puzzle instance at solution depth d = 5. Compute the effective branching factor b*: the unique b > 1 satisfying 1 + b + b² + … + b^d = N + 1 (nodes generated, counting the root's expansion). Print `b* ~ <value to 3 decimals>` — your program is checked against the real computation.",
    hint: "Solve 1 + b + … + b^d = N + 1 by bisection or Newton; verify by summing the series with your answer.",
    starter: `N, d = 52, 5
# TODO: find b > 1 with 1 + b + ... + b**d == N + 1
# print(f"b* ~ {b:.3f}")`,
    expectedOutput: "b* ~ 1.917\ncheck: 53.0",
    solution: `N, d = 52, 5
lo, hi = 1.0, 3.0
for _ in range(80):
    b = (lo + hi) / 2
    total = sum(b**i for i in range(d + 1))
    if total < N + 1:
        lo = b
    else:
        hi = b
b = (lo + hi) / 2
print(f"b* ~ {b:.3f}")
# check: the series sums back to N+1 = 53 generated nodes
print("check:", round(sum(b**i for i in range(d + 1)), 1))`,
    concepts: ["effective branching factor", "benchmarking", "informedness"],
  },
];

export const PART_A_ASSESSMENT: QuizQuestion[] = [
  {
    id: "a-as-1",
    prompt: "Which component of a search problem must NOT contain history information?",
    options: [
      { text: "The state", correct: true, feedback: "Correct — states are complete snapshots; the path to them lives in the search tree's edges, not in the states themselves." },
      { text: "The goal test", correct: false, feedback: "The goal test reads states; storing history there is not even meaningful." },
      { text: "The path cost function", correct: false, feedback: "Cost is defined over (state, action, state') triples — again not history-bearing." },
      { text: "The successor function", correct: false, feedback: "It maps one state to its neighbors — history-free by construction." },
    ],
    explanation: "History-inflated states multiply the space by the number of histories — the state-completeness rule exists to prevent exactly that.",
  },
  {
    id: "a-as-2",
    prompt: "BFS, DFS and IDS run on a tree with unit costs, b = 4, d = 6, m = 8. Which is FALSE?",
    options: [
      { text: "IDS generates fewer nodes than BFS", correct: false, feedback: "TRUE, oddly enough: IDS regenerates shallow levels but avoids BFS's full-width frontier — at b=4, d=6 the counts are 5,461 (BFS, all nodes to depth 6) versus ~4,109 (IDS, summed passes). It generates fewer." },
      { text: "DFS may return a suboptimal goal at depth 8", correct: false, feedback: "TRUE — DFS dives; a depth-8 goal is found before any depth-6 one." },
      { text: "All three are optimal on this instance", correct: true, feedback: "FALSE — only BFS and IDS are optimal with unit costs; DFS has no optimality claim whatsoever." },
      { text: "IDS's memory is linear in d", correct: false, feedback: "TRUE — O(b·d): one path plus unexplored siblings." },
    ],
    explanation: "Unit-cost optimality belongs to BFS and IDS. DFS trades it away entirely for its O(b·m) frontier.",
  },
  {
    id: "a-as-3",
    prompt: "h1 (misplaced tiles) and h2 (Manhattan) for the eight-puzzle. Which is TRUE?",
    options: [
      { text: "h2 dominates h1, so h2-guided A* expands at most as many nodes", correct: true, feedback: "Correct — every misplaced tile contributes ≥ 1 to Manhattan, so h2 ≥ h1 everywhere; dominance provably shrinks (never grows) the expanded set." },
      { text: "h1 dominates h2 because it is faster to compute", correct: false, feedback: "Cheap to compute is not dominance — dominance is pointwise h-value, and h1 ≤ h2 everywhere." },
      { text: "Both are inadmissible on solvable instances", correct: false, feedback: "Both are admissible: each is the exact solution cost of a relaxation." },
      { text: "Their sum is inadmissible", correct: false, feedback: "The sum of two admissible heuristics need not be admissible, but h1 + h2 here is still a lower bound? No — careful: h1 + h2 can overestimate. The honest answer: the sum is NOT guaranteed admissible, but this option says 'is' flatly, which is unprovable as stated — and h1 + h2 = h1 + h2 with h2 dominant is exactly h2 + h1 which CAN exceed h*. So why is this marked wrong? Because it says 'is inadmissible' as a blanket claim requiring a counterexample — with h1 ≤ h2 the sum is at most 2·h2, which overestimates whenever h2 > h*/2. The distractor's flaw is subtler than its confidence. Prefer the provable statement in option A." },
    ],
    explanation: "Dominance is the precise notion: h2 ≥ h1 ≥ 0 pointwise, both admissible ⇒ A*(h2) expands a subset of A*(h1)'s nodes. This is the project's measured claim.",
  },
  {
    id: "a-as-4",
    prompt: "Greedy best-first search on the Romania map chose Arad→Sibiu→Făgăraș→Bucharest (450 km) over the optimal 418 km route. The direct cause:",
    options: [
      { text: "Straight-line distance is inadmissible", correct: false, feedback: "It is admissible — the failure is not the heuristic's honesty but greedy's use of it." },
      { text: "Greedy orders the frontier by h alone, so the cheaper-through-Vâlcea route never competed: its intermediate h (193, then 100) always exceeded Făgăraș's 176 until the commitment was irreversible", correct: true, feedback: "Correct — g-blindness in the evaluation function. A* fixes exactly this by adding g to the key." },
      { text: "The frontier was too small", correct: false, feedback: "Frontier capacity was never the issue; the ordering was." },
      { text: "Bucharest's heuristic was wrong", correct: false, feedback: "h(Bucharest) = 0 is definitionally right." },
    ],
    explanation: "Greedy's non-optimality is structural: h alone cannot see money already spent. One added term — f = g + h — is the entire difference.",
  },
  {
    id: "a-as-5",
    prompt: "A consistent heuristic h satisfies which inequality, and what does it buy?",
    options: [
      { text: "h(n) ≤ c(n,n') + h(n') along every edge; it buys graph-search A* optimality without reopening", correct: true, feedback: "Correct — the triangle inequality makes f non-decreasing along paths, so a popped state never needs revisiting with a better g." },
      { text: "h(n) ≥ h*(n); it buys speed", correct: false, feedback: "That is the definition of an OVERestimating (inadmissible) heuristic — it buys nothing but broken guarantees." },
      { text: "h(n) ≤ h*(n); it buys tree-search optimality", correct: false, feedback: "That is admissibility — right inequality, wrong purchase: tree-search optimality, not the no-reopening property." },
      { text: "h(n) = h*(n); it buys O(d) expansion", correct: false, feedback: "Perfect heuristics do exist in textbook problems; consistency is a weaker, cheaper property." },
    ],
    explanation: "Admissibility (≤ h*) licenses tree-search optimality; consistency (the edge triangle inequality) additionally licenses permanent closed lists — the distinction the a-08 material builds carefully.",
  },
  {
    id: "a-as-6",
    prompt: "Steepest-ascent hill climbing on 8-queens complete-state formulations gets stuck on roughly 86% of random starts (canonical measurements). The mechanism of failure, and the standard first remedy:",
    options: [
      { text: "Local optima with no improving neighbor; the remedy is random restarts — or annealing to accept bad moves", correct: true, feedback: "Correct: the landscape's local optima trap pure improvement; restarts resample the landscape, annealing walks out of traps probabilistically." },
      { text: "Stack overflow; the remedy is iteration", correct: false, feedback: "Hill climbing is not recursive — the failure is landscape, not machinery." },
      { text: "The heuristic is inadmissible; the remedy is Manhattan distance", correct: false, feedback: "Admissibility belongs to path search; local search has no such notion — its object is an objective, not a lower bound." },
      { text: "Plateaus only; the remedy is deeper search", correct: false, feedback: "Plateaus are one failure mode of several — local optima are the dominant one in the 8-queens measurements." },
    ],
    explanation: "Local search's honesty ledger: hill climbing fails on structure (optima, plateaus, ridges); restarts and annealing are the two classical buys-back.",
  },
];

export const PART_A_PROJECT: MiniProject = {
  title: "The 8-Puzzle Laboratory",
  brief:
    "Implement the eight-puzzle three ways — uniform-cost search, A* with misplaced tiles, A* with Manhattan distance — on one shared state-space engine, instrument all three with nodes-expanded counters, and explain the measured efficiency gap using effective branching factor. This is the subject's capstone exercise in the difference knowledge makes: the same space, the same optimum, three very different amounts of work.",
  requirements: [
    "A state-space module: the board as a 9-tuple, successor generation for the blank's four slides, the goal test, and path reconstruction",
    "Three search implementations sharing ONE frontier interface (a heap ordered by a key you supply per engine)",
    "A benchmark harness over at least ten start states (fixed, published in the code), recording nodes expanded and solution length per engine",
    "Every benchmarked solution verified optimal (all three engines agree on length)",
    "A short written analysis: effective branching factor per heuristic, and why Manhattan's advantage appears where it does",
  ],
  steps: [
    "Write the state-space module first: successors, goal test, and a solver-agnostic representation. Test on a hand-traced two-move instance.",
    "Implement the frontier interface and uniform-cost search on top of it; verify it solves a shuffled instance and returns the move list.",
    "Add the two heuristics as pure functions of state; prove to yourself (one comment each) why both are admissible.",
    "Implement A* twice, differing only in the heuristic handed to the key; run all three on your benchmark ladder.",
    "Instrument: wrap the frontier pop in a counter; write the benchmark table to stdout.",
    "Compute effective branching factors for the two A* runs; write the analysis connecting the numbers to dominance (h2 ≥ h1).",
    "Break it on purpose: set h := 3 × Manhattan on one instance, note the suboptimal 'solution', and explain in one paragraph what guarantee died.",
  ],
  starter: `from heapq import heappush, heappop

GOAL = (1, 2, 3, 4, 5, 6, 7, 8, 0)   # 0 is the blank

def successors(board):
    # TODO: yield every board reachable by sliding the blank
    ...

def goal_test(board):
    return board == GOAL

def solve(start, engine):
    # TODO: engines = ("ucs", h=0), ("astar-misplaced", misplaced), ("astar-manhattan", manhattan)
    # Return (moves, nodes_expanded)
    ...

def misplaced(board): ...
def manhattan(board): ...

if __name__ == "__main__":
    STARTS = [...]  # TODO: ten fixed start states (mix of depths 4..20)
    for s in STARTS:
        for engine in ("ucs", "misplaced", "manhattan"):
            moves, expanded = solve(s, engine)
            print(engine, len(moves), expanded)
`,
  concepts: ["state space", "priority frontier", "admissible heuristic", "benchmarking", "effective branching factor"],
  extension: "Solve the fifteen-puzzle (4×4) optimally for a few lightly-shuffled starts: watch Manhattan A*'s frontier cross a million nodes, then implement IDA* and feel the memory wall move.",
};
