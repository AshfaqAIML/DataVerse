import { checkMath } from "/home/z/my-project/src/lib/classicalai/mathexpr";

const exprs: Array<[string, string]> = [
  // a-02
  ["tuple", "P = \\langle S, s_0, \\text{Succ}, \\text{Goal}, c \\rangle"],
  ["additivity", "g(s') = g(s) + c(s, a, s')"],
  ["nodes-geometric", "N = 1 + b + b^2 + \\dots + b^d = \\frac{b^{d+1} - 1}{b - 1}"],
  ["b-estimate", "b \\approx N^{1/d}"],
  ["goal-def", "\\text{Goal} \\subseteq S \\quad \\text{or} \\quad \\text{Goal}: S \\to \\{\\top, \\bot\\}"],
  ["pathcost-def", "g(\\text{path}) = \\sum_{i} c(s_i, a_i, s_{i+1})"],
  ["b-def", "b = \\frac{N_{\\text{succ}}}{N_{\\text{expanded}}}"],
  // a-03
  ["completeness-def", "\\text{a solution exists} \\Rightarrow \\text{the algorithm returns one}"],
  ["ucs-pop", "n = \\arg\\min_{n' \\in F} g(n')"],
  // a-04
  ["bfs-sum", "\\sum_{k=0}^{5} 10^k = 111\\,111"],
  ["ids-sum", "\\sum_{k=1}^{5} (6 - k) \\cdot 10^k = 123\\,450"],
  ["space-bfs", "S_{\\text{BFS}} = O(b^d)"],
  ["space-ids", "S_{\\text{IDS}} = O(b \\cdot d)"],
  ["space-dfs", "S_{\\text{DFS}} = O(bm)"],
  // a-05
  ["admissible", "0 \\le h(n) \\le h^*(n)"],
  ["consistent", "h(n) \\le c(n, a, n') + h(n')"],
  ["dominance", "h_2 \\ge h_1 \\Rightarrow N(h_2) \\le N(h_1)"],
  ["ebf", "N + 1 = 1 + b^* + (b^*)^2 + \\dots + (b^*)^d"],
  ["admissible-def", "0 \\le h(n) \\le h^*(n) \\quad \\forall n \\in S"],
  ["h1", "h_1(n) = \\text{number of misplaced tiles}"],
  ["h2", "h_2(n) = \\sum_{t} |r_t - r^*_t| + |c_t - c^*_t|"],
  // a-06
  ["greedy-pop", "n = \\arg\\min_{n' \\in F} h(n')"],
  // a-07
  ["fn", "f(n) = g(n) + h(n)"],
  ["f-bound", "f(n) \\le C^* \\text{ for every } n \\text{ on an optimal path}"],
  ["astar-pop", "n = \\arg\\min_{n' \\in F} (g(n') + h(n'))"],
  // a-08
  ["proof-1", "f(G) = g(G) > C^*"],
  ["proof-2", "f(n) = g^*(n) + h(n) \\le g^*(n) + h^*(n) = C^*"],
  ["proof-3", "f(n) \\le C^* < f(G)"],
  ["proof-4", "f(G) \\le f(n) \\Rightarrow \\bot"],
  ["proof-5", "\\therefore g(G) = C^*"],
  ["mono-1", "f(n') = g(n') + h(n')"],
  ["mono-2", "g(n') = g(n) + c(n, a, n')"],
  ["mono-3", "h(n') \\ge h(n) - c(n, a, n')"],
  ["mono-4", "f(n') \\ge g(n) + c(n, a, n') + h(n) - c(n, a, n') = f(n)"],
  ["mono-5", "\\therefore f(n) \\le f(n')"],
  ["violation", "h(B) = 4 > c(B, A) + h(A) = 1 + 1"],
  ["consistency-def", "h(n) \\le c(n, a, n') + h(n') \\quad \\forall (n, a, n')"],
  ["triangle", "\\text{dist}(n, G) \\le c(n, n') + \\text{dist}(n', G)"],
];

let bad = 0;
for (const [label, e] of exprs) {
  const r = checkMath(e);
  if (r !== null) {
    bad++;
    console.log(`FAIL ${label}: ${e}  ->  ${JSON.stringify(r)}`);
  } else {
    console.log(`ok   ${label}`);
  }
}
console.log(bad === 0 ? "ALL PASS" : `${bad} FAILURES`);
