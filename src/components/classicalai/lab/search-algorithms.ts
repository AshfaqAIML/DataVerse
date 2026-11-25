/**
 * Search algorithm engines for the Classical AI Laboratory — pure, genuine
 * implementations of BFS, DFS, uniform-cost, greedy best-first and A* over
 * weighted graphs. Each run produces a full step trace (the real execution:
 * every dequeue, every expansion, every relaxation) plus a result record.
 * Dijkstra (UCS from every node) provides the TRUE cost-to-go used by the
 * Heuristic Explorer's admissibility/consistency audit.
 *
 * Everything here is deterministic and pure: same input → same trace.
 */

export interface SNode {
  id: string;
  label: string;
  x: number; // 0–100 author grid
  y: number;
  h?: number; // heuristic estimate to goal (when the lab uses one)
}

export interface SEdge {
  id: string;
  a: string;
  b: string;
  w: number;
}

export interface SGraph {
  nodes: SNode[];
  edges: SEdge[];
  start: string;
  goal: string;
}

/** The complete classical family: uninformed (bfs/dfs/ucs + dls/ids/bi) and
 *  informed (greedy/astar). The first five run through runSearch's shared
 *  core; the last three have their own engines below — DLS and IDS because
 *  their frontier discipline is depth-based, and bidirectional because it
 *  maintains two frontiers and a meet test. */
export type SearchKind = "bfs" | "dfs" | "ucs" | "greedy" | "astar" | "dls" | "ids" | "bi";

export const SEARCH_LABEL: Record<SearchKind, string> = {
  bfs: "Breadth-first",
  dfs: "Depth-first",
  ucs: "Uniform-cost (Dijkstra)",
  greedy: "Greedy best-first",
  astar: "A*",
  dls: "Depth-limited",
  ids: "Iterative deepening",
  bi: "Bidirectional",
};

export interface SearchStep {
  note: string;
  line: number;
  phase: string;
  /** node statuses at this instant */
  explored: string[];
  frontier: string[];
  current?: string;
  g: Record<string, number>;
  parent: Record<string, string>;
  /** ordered frontier entries with their priority keys */
  queue: Array<{ id: string; key: number }>;
  path?: string[];
  cost?: number;
  done?: boolean;
  failed?: boolean;
  found?: boolean;
  /* ---- extensions for the depth-limited / iterative / bidirectional labs */
  /** which side is expanding (bidirectional) */
  side?: "fwd" | "bwd";
  /** second frontier + explored set (bidirectional, the goal side) */
  exploredB?: string[];
  frontierB?: string[];
  queueB?: Array<{ id: string; key: number }>;
  /** current depth limit (DLS and each IDS iteration) */
  iteration?: number;
  /** a node was left unexpanded because it sat at the depth limit */
  cutoff?: boolean;
  /** the node where the two searches met (bidirectional) */
  meet?: string;
}

export interface SearchResult {
  found: boolean;
  path: string[];
  cost: number;
  expanded: number; // nodes dequeued/expanded
  generated: number; // nodes ever added to the frontier
  maxFrontier: number;
  steps: SearchStep[];
}

export const SEARCH_PSEUDOCODE = {
  bfs: [
    { text: "frontier ← FIFO queue [start]", indent: 0 },
    { text: "while frontier is not empty:", indent: 0 },
    { text: "n ← frontier.pop-first()", indent: 1, tone: "key" as const },
    { text: "mark n explored", indent: 1 },
    { text: "if n = goal: return path, depth", indent: 1 },
    { text: "for each neighbour s of n:", indent: 1 },
    { text: "if s unvisited: frontier.push(s)", indent: 2 },
  ],
  dfs: [
    { text: "frontier ← LIFO stack [start]", indent: 0 },
    { text: "while frontier is not empty:", indent: 0 },
    { text: "n ← frontier.pop-last()", indent: 1, tone: "key" as const },
    { text: "mark n explored", indent: 1 },
    { text: "if n = goal: return path, depth", indent: 1 },
    { text: "for each neighbour s of n:", indent: 1 },
    { text: "if s unvisited: frontier.push(s)", indent: 2 },
  ],
  ucs: [
    { text: "frontier ← priority queue by g (cost so far)", indent: 0 },
    { text: "g[start] ← 0", indent: 0 },
    { text: "while frontier is not empty:", indent: 0 },
    { text: "n ← frontier.pop-min-g()", indent: 1, tone: "key" as const },
    { text: "if n = goal: return path, g[n]", indent: 1 },
    { text: "for each edge (n → s, cost w):", indent: 1 },
    { text: "if g[n] + w < g[s]: relax and update parent[s] ← n", indent: 2, tone: "key" as const },
  ],
  greedy: [
    { text: "frontier ← priority queue by h (estimate to goal)", indent: 0 },
    { text: "while frontier is not empty:", indent: 0 },
    { text: "n ← frontier.pop-min-h()", indent: 1, tone: "key" as const },
    { text: "if n = goal: return path, cost", indent: 1 },
    { text: "for each neighbour s of n:", indent: 1 },
    { text: "if s unvisited: frontier.push(s, key = h[s])", indent: 2 },
  ],
  astar: [
    { text: "frontier ← priority queue by f = g + h", indent: 0 },
    { text: "g[start] ← 0; parent[start] ← none", indent: 0 },
    { text: "while frontier is not empty:", indent: 0 },
    { text: "n ← frontier.pop-min-f()", indent: 1, tone: "key" as const },
    { text: "if n = goal: return path, g[n]   // optimal if h admissible", indent: 1, tone: "key" as const },
    { text: "for each edge (n → s, cost w):", indent: 1 },
    { text: "if g[n] + w < g[s]: g[s] ← g[n] + w; parent[s] ← n", indent: 2, tone: "key" as const },
  ],
  dls: [
    { text: "frontier ← LIFO stack [start at depth 0]", indent: 0 },
    { text: "while frontier is not empty:", indent: 0 },
    { text: "n ← frontier.pop-last(); depth[n] from the search tree", indent: 1, tone: "key" as const },
    { text: "if n = goal: return path", indent: 1 },
    { text: "if depth[n] = limit: record cutoff; continue   // never expand past L", indent: 1, tone: "key" as const },
    { text: "for each neighbour s of n:", indent: 1 },
    { text: "if s unvisited: push s with depth[n] + 1", indent: 2 },
    { text: "stack empty without the goal → failure (cutoff?)", indent: 0 },
  ],
  ids: [
    { text: "for limit = 0, 1, 2, …:", indent: 0, tone: "key" as const },
    { text: "result ← DEPTH-LIMITED-SEARCH(limit)", indent: 1 },
    { text: "if result is a path: return it", indent: 1 },
    { text: "if no cutoff occurred: return failure   // graph is exhausted", indent: 1, tone: "key" as const },
    { text: "else: raise the limit and start over", indent: 1 },
  ],
  bi: [
    { text: "frontierF ← queue [start]; exploredF ← { }", indent: 0 },
    { text: "frontierB ← queue [goal];  exploredB ← { }   // searches from both ends", indent: 0, tone: "key" as const },
    { text: "while both frontiers are not empty:", indent: 0 },
    { text: "n ← pop from one frontier (alternating sides)", indent: 1 },
    { text: "if n ∈ other side's explored: meet — join the two paths", indent: 1, tone: "key" as const },
    { text: "for each neighbour s of n:", indent: 1 },
    { text: "if s ∈ other side's explored: meet at edge n–s", indent: 2, tone: "key" as const },
    { text: "else if s unseen: push onto this side's frontier", indent: 2 },
  ],
};

/* ---------------------------------------------------------------- engine */

function adjacency(graph: SGraph): Map<string, Array<{ to: string; w: number }>> {
  const adj = new Map<string, Array<{ to: string; w: number }>>();
  for (const n of graph.nodes) adj.set(n.id, []);
  for (const e of graph.edges) {
    adj.get(e.a)?.push({ to: e.b, w: e.w });
    adj.get(e.b)?.push({ to: e.a, w: e.w });
  }
  for (const list of adj.values()) list.sort((p, q) => p.to.localeCompare(q.to));
  return adj;
}

export function nodeById(graph: SGraph, id: string): SNode {
  return graph.nodes.find((n) => n.id === id) ?? graph.nodes[0];
}

interface Frontier {
  entries: Array<{ id: string; key: number }>;
  remove(): { id: string; key: number } | undefined;
  push(id: string, key: number): void;
  update(id: string, key: number): void;
  has(id: string): boolean;
}

function makeFrontier(kind: SearchKind): Frontier {
  const entries: Array<{ id: string; key: number }> = [];
  const cmp: (a: { key: number; id: string }, b: { key: number; id: string }) => number =
    kind === "dfs"
      ? (a, b) => b.id.localeCompare(a.id) // pop-last semantics; stable display
      : (a, b) => a.key - b.key || a.id.localeCompare(b.id);
  return {
    entries,
    remove() {
      if (entries.length === 0) return undefined;
      entries.sort(cmp);
      return kind === "dfs" ? entries.pop() : entries.shift();
    },
    push(id, key) {
      entries.push({ id, key });
      entries.sort(cmp);
    },
    update(id, key) {
      const at = entries.findIndex((e) => e.id === id);
      if (at >= 0) entries[at] = { id, key };
      else entries.push({ id, key });
      entries.sort(cmp);
    },
    has: (id) => entries.some((e) => e.id === id),
  };
}

/** The genuine search — all five algorithms, one step-emitting core. */
export function runSearch(graph: SGraph, kind: SearchKind): SearchResult {
  const adj = adjacency(graph);
  const h = (id: string) => nodeById(graph, id).h ?? 0;
  const start = graph.start;
  const goal = graph.goal;
  const g: Record<string, number> = { [start]: 0 };
  const parent: Record<string, string> = {};
  const explored = new Set<string>();
  const generated = new Set<string>([start]);
  const frontier = makeFrontier(kind);
  frontier.push(start, kind === "bfs" || kind === "dfs" ? 0 : kind === "ucs" ? 0 : kind === "greedy" ? h(start) : h(start));
  const steps: SearchStep[] = [];
  let maxFrontier = 1;
  let expanded = 0;
  let found = false;
  let cost = 0;

  const snapshot = (note: string, line: number, phase: string, extra?: Partial<SearchStep>): SearchStep => ({
    note,
    line,
    phase,
    explored: [...explored],
    frontier: frontier.entries.map((e) => e.id),
    g: { ...g },
    parent: { ...parent },
    queue: frontier.entries.map((e) => ({ ...e })),
    ...extra,
  });

  const keyOf = (id: string) =>
    kind === "bfs" || kind === "dfs" ? 0 : kind === "ucs" ? (g[id] ?? Infinity) : kind === "greedy" ? h(id) : (g[id] ?? Infinity) + h(id);

  const keyLabel = (id: string) => {
    const v = keyOf(id);
    if (!Number.isFinite(v)) return "∞";
    if (kind === "ucs") return `g=${v}`;
    if (kind === "greedy") return `h=${v}`;
    if (kind === "astar") return `f=${v}`;
    return "";
  };

  steps.push(
    snapshot(
      `${SEARCH_LABEL[kind]} begins: the frontier holds only the start, ${nodeById(graph, start).label}.`,
      0,
      "initialise"
    )
  );

  const pathTo = (end: string): string[] => {
    const path = [end];
    let cur = end;
    while (parent[cur]) {
      cur = parent[cur];
      path.unshift(cur);
    }
    return path;
  };

  let guard = 0;
  while (frontier.entries.length > 0 && guard++ < 10000) {
    const entry = frontier.remove();
    if (!entry) break;
    const n = entry.id;
    if (explored.has(n)) continue; // stale entry (priority queues may hold dupes)
    expanded += 1;
    explored.add(n);

    if (n === goal) {
      const path = pathTo(n);
      cost = g[n] ?? (kind === "bfs" || kind === "dfs" ? path.length - 1 : 0);
      steps.push(
        snapshot(
          `Goal ${nodeById(graph, goal).label} is dequeued — the search stops. Path (${path.length - 1} step${path.length - 1 === 1 ? "" : "s"}): ${path
            .map((p) => nodeById(graph, p).label)
            .join(" → ")}. Total cost ${cost}.`,
          4,
          "goal",
          { path, cost, done: true, found: true }
        )
      );
      found = true;
      break;
    }

    steps.push(
      snapshot(
        `${nodeById(graph, n).label} is expanded${kind === "bfs" || kind === "dfs" ? ` (depth ${g[n] ?? 0})` : ` (${keyLabel(n)})`}.`,
        kind === "bfs" || kind === "dfs" ? 2 : 3,
        "expand"
      )
    );

    for (const { to, w } of adj.get(n) ?? []) {
      if (explored.has(to)) continue;
      const newG = (g[n] ?? 0) + w;
      if (kind === "ucs" || kind === "astar") {
        if (newG < (g[to] ?? Infinity)) {
          const better = newG < (g[to] ?? Infinity);
          g[to] = newG;
          parent[to] = n;
          if (!frontier.has(to)) {
            frontier.push(to, keyOf(to));
            generated.add(to);
          } else {
            frontier.update(to, keyOf(to));
          }
          steps.push(
            snapshot(
              better
                ? `Edge ${nodeById(graph, n).label}–${nodeById(graph, to).label} (w=${w}): ${nodeById(graph, to).label} enters the frontier with g=${newG}${kind === "astar" ? `, f=${newG + h(to)}` : ""}.`
                : `Edge ${nodeById(graph, n).label}–${nodeById(graph, to).label}: ${nodeById(graph, to).label} is already better in the frontier — ignored.`,
              6,
              "generate",
              { current: n }
            )
          );
        }
      } else {
        if (!generated.has(to) && !frontier.has(to)) {
          g[to] = newG;
          parent[to] = n;
          frontier.push(to, kind === "bfs" || kind === "dfs" ? 0 : h(to));
          generated.add(to);
          steps.push(
            snapshot(
              `Edge ${nodeById(graph, n).label}–${nodeById(graph, to).label}: ${nodeById(graph, to).label} joins the frontier${kind === "greedy" ? ` with h=${h(to)}` : ""}.`,
              6,
              "generate",
              { current: n }
            )
          );
        }
      }
    }
    maxFrontier = Math.max(maxFrontier, frontier.entries.length);
  }

  if (!found) {
    steps.push(
      snapshot(
        `The frontier is empty and ${nodeById(graph, goal).label} was never reached — this search fails on this graph.`,
        1,
        "fail",
        { failed: true, done: true }
      )
    );
  }

  return {
    found,
    path: found ? pathTo(goal) : [],
    cost: found ? cost : Infinity,
    expanded,
    generated: generated.size,
    maxFrontier,
    steps,
  };
}

/* ------------------------------------------- depth-limited & iterative deepening */

interface DlsOutcome extends SearchResult {
  /** at least one node sat at the limit and was left unexpanded — the
   *  hallmark of a cutoff (IDS uses this to decide whether to raise L) */
  cutoffSeen: boolean;
}

/** Depth-limited DFS: the genuine algorithm, depth discipline enforced by the
 *  search tree's depth bookkeeping (a node can be *generated* at one depth
 *  only — first discovery fixes its depth, as in tree search with a closed
 *  list). Steps mark every cutoff so the wall the limit builds is visible. */
function runDlsInternal(graph: SGraph, limit: number, prefix: string, iteration?: number): DlsOutcome {
  const adj = adjacency(graph);
  const start = graph.start;
  const goal = graph.goal;
  const g: Record<string, number> = { [start]: 0 };
  const depth: Record<string, number> = { [start]: 0 };
  const parent: Record<string, string> = {};
  const explored = new Set<string>();
  const generated = new Set<string>([start]);
  const stack: Array<{ id: string; key: number }> = [{ id: start, key: 0 }];
  const steps: SearchStep[] = [];
  let maxFrontier = 1;
  let expanded = 0;
  let cutoffSeen = false;
  let found = false;
  let cost = 0;

  const snap = (note: string, line: number, phase: string, extra?: Partial<SearchStep>): SearchStep => {
    const s: SearchStep = {
      note,
      line,
      phase,
      explored: [...explored],
      frontier: stack.map((e) => e.id),
      g: { ...g },
      parent: { ...parent },
      queue: stack.map((e) => ({ ...e })),
      ...(iteration !== undefined ? { iteration } : {}),
      ...extra,
    };
    steps.push(s);
    return s;
  };

  const pathTo = (end: string): string[] => {
    const path = [end];
    let cur = end;
    while (parent[cur]) {
      cur = parent[cur];
      path.unshift(cur);
    }
    return path;
  };

  snap(
    `${prefix}The stack holds only ${nodeById(graph, start).label} at depth 0; the limit is L=${limit} — no node deeper than that will ever be expanded.`,
    0,
    "initialise"
  );

  let guard = 0;
  while (stack.length > 0 && guard++ < 10000) {
    const entry = stack.pop()!;
    const n = entry.id;
    if (explored.has(n)) continue;
    explored.add(n);
    expanded += 1;

    if (n === goal) {
      const path = pathTo(n);
      cost = g[n];
      steps.push(
        snap(
          `${prefix}${nodeById(graph, goal).label} is popped and it is the goal — depth ${depth[n]} ≤ L=${limit}. Path (${path.length - 1} step${path.length - 1 === 1 ? "" : "s"}): ${path
            .map((p) => nodeById(graph, p).label)
            .join(" → ")}. Total cost ${cost}.`,
          3,
          "goal",
          { path, cost, done: true, found: true }
        )
      );
      found = true;
      break;
    }

    if (depth[n] >= limit) {
      cutoffSeen = true;
      steps.push(
        snap(
          `${prefix}${nodeById(graph, n).label} sits at depth ${depth[n]} = the limit L — the branch is cut here. Its neighbours are never generated.`,
          4,
          "cutoff",
          { current: n, cutoff: true }
        )
      );
      continue;
    }

    steps.push(
      snap(
        `${prefix}${nodeById(graph, n).label} (depth ${depth[n]}) is expanded — neighbours go onto the stack.`,
        2,
        "expand",
        { current: n }
      )
    );

    // push in reverse so the alphabetically-first neighbour is explored first
    const neighbours = (adj.get(n) ?? []).filter((x) => !explored.has(x.to) && !generated.has(x.to));
    for (let i = neighbours.length - 1; i >= 0; i--) {
      const { to, w } = neighbours[i];
      generated.add(to);
      depth[to] = depth[n] + 1;
      g[to] = (g[n] ?? 0) + w;
      parent[to] = n;
      stack.push({ id: to, key: depth[to] });
      steps.push(
        snap(
          `${prefix}${nodeById(graph, to).label} enters the stack at depth ${depth[to]}${depth[to] === limit ? " — it will be cut off when popped" : ""}.`,
          6,
          "generate",
          { current: n }
        )
      );
    }
    maxFrontier = Math.max(maxFrontier, stack.length);
  }

  if (!found) {
    steps.push(
      snap(
        `${prefix}The stack is empty — ${nodeById(graph, goal).label} was not found${cutoffSeen ? ` because the limit L=${limit} cut the search off first` : ", and no cutoff ever happened (the reachable graph is exhausted)"}.`,
        7,
        cutoffSeen ? "cutoff" : "fail",
        { failed: true, done: true, cutoff: cutoffSeen }
      )
    );
  }

  return {
    found,
    path: found ? pathTo(goal) : [],
    cost: found ? cost : Infinity,
    expanded,
    generated: generated.size,
    maxFrontier,
    steps,
    cutoffSeen,
  };
}

/** Iterative deepening: DLS at L = 0, 1, 2, … until the goal surfaces (or a
 *  cutoff-free failure proves it unreachable). Every iteration re-runs from
 *  scratch — the trace shows the honest re-computation and the running bill.
 *  `cap` (optional) stops the iteration loop early for study. */
export function runIDS(graph: SGraph, cap?: number): SearchResult {
  const steps: SearchStep[] = [];
  let totalExpanded = 0;
  let totalGenerated = 0;
  let maxFrontier = 0;
  let found = false;
  let path: string[] = [];
  let cost = Infinity;

  const maxLimit = Math.min(graph.nodes.length + 1, cap ?? graph.nodes.length + 1);
  for (let L = 0; L <= maxLimit; L++) {
    const run = runDlsInternal(graph, L, `Iteration L=${L}: `, L);
    for (const s of run.steps) steps.push(s);
    totalExpanded += run.expanded;
    totalGenerated += run.generated;
    maxFrontier = Math.max(maxFrontier, run.maxFrontier);
    if (run.found) {
      found = true;
      path = run.path;
      cost = run.cost;
      break;
    }
    if (!run.cutoffSeen) {
      steps.push({
        note: `Iteration L=${L} ended without a single cutoff — the reachable graph is exhausted below this limit, so no deeper limit can ever help. Iterative deepening stops: no solution.`,
        line: 3,
        phase: "fail",
        explored: [],
        frontier: [],
        g: {},
        parent: {},
        queue: [],
        iteration: L,
        failed: true,
        done: true,
      });
      break;
    }
    if (L < maxLimit) {
      steps.push({
        note: `Depth ${L} failed with cutoffs. Iterative deepening discards everything and repeats the search at L=${L + 1} — the re-computation is the price, and it is small: the deepest level dominates a branching tree's cost.`,
        line: 4,
        phase: "deepen",
        explored: [],
        frontier: [],
        g: {},
        parent: {},
        queue: [],
        iteration: L,
      });
    }
  }

  return { found, path, cost: found ? cost : Infinity, expanded: totalExpanded, generated: totalGenerated, maxFrontier, steps };
}

/** Depth-limited search with a caller-chosen limit (the lab's slider). */
export function runDLS(graph: SGraph, limit: number): SearchResult {
  const { cutoffSeen, ...rest } = runDlsInternal(graph, limit, "", undefined);
  void cutoffSeen;
  return rest;
}

/* ------------------------------------------------------------- bidirectional */

/** Bidirectional breadth-first: two FIFO queues, one from the start and one
 *  from the goal, alternating expansions; the search ends at the first edge
 *  or node shared by the two explored regions — the meet. The path is the
 *  forward tree path + the connecting edge + the backward tree path. */
export function runBidirectional(graph: SGraph): SearchResult {
  const adj = adjacency(graph);
  const start = graph.start;
  const goal = graph.goal;
  const label = (id: string) => nodeById(graph, id).label;

  const gF: Record<string, number> = { [start]: 0 };
  const gB: Record<string, number> = { [goal]: 0 };
  const parentF: Record<string, string> = {};
  const parentB: Record<string, string> = {};
  const exploredF = new Set<string>();
  const exploredB = new Set<string>();
  const frontierF: string[] = [start];
  const frontierB: string[] = [goal];
  const g: Record<string, number> = {}; // merged view for the UI
  const steps: SearchStep[] = [];
  let maxFrontier = 2;
  let expanded = 0;
  let meet: string | null = null;
  let path: string[] = [];
  let cost = 0;
  let side: "fwd" | "bwd" = "fwd";

  const snap = (note: string, line: number, phase: string, extra?: Partial<SearchStep>): void => {
    Object.assign(g, gF, gB);
    steps.push({
      note,
      line,
      phase,
      explored: [...exploredF],
      frontier: [...frontierF],
      g: { ...g },
      parent: { ...parentF, ...parentB },
      queue: frontierF.map((id) => ({ id, key: gF[id] ?? 0 })),
      exploredB: [...exploredB],
      frontierB: [...frontierB],
      queueB: frontierB.map((id) => ({ id, key: gB[id] ?? 0 })),
      side,
      ...extra,
    });
  };

  const pathF = (end: string): string[] => {
    const path = [end];
    let cur = end;
    while (parentF[cur]) {
      cur = parentF[cur];
      path.unshift(cur);
    }
    return path;
  };
  const pathB = (end: string): string[] => {
    const path = [end];
    let cur = end;
    while (parentB[cur]) {
      cur = parentB[cur];
      path.push(cur);
    }
    return path;
  };

  snap(
    `Two FIFO queues begin together: the forward search from ${label(start)}, the backward search from ${label(goal)}. They will take turns expanding one node each.`,
    0,
    "initialise"
  );

  let guard = 0;
  while ((frontierF.length > 0 || frontierB.length > 0) && guard++ < 10000 && !meet) {
    for (side of ["fwd", "bwd"] as const) {
      if (meet) break;
      const queue = side === "fwd" ? frontierF : frontierB;
      if (queue.length === 0) continue;
      const n = queue.shift()!;
      const exploredHere = side === "fwd" ? exploredF : exploredB;
      const exploredThere = side === "fwd" ? exploredB : exploredF;
      if (exploredHere.has(n)) continue;
      exploredHere.add(n);
      expanded += 1;
      const myG = side === "fwd" ? gF : gB;
      const myParent = side === "fwd" ? parentF : parentB;

      // meet test at the dequeue: this node was already reached by the other side
      if (exploredThere.has(n) && n !== start && n !== goal) {
        meet = n;
        path = [...pathF(n), ...pathB(n).slice(1)];
        cost = (gF[n] ?? 0) + (gB[n] ?? 0);
        snap(
          `${label(n)} is popped and the ${side === "fwd" ? "forward" : "backward"} search finds it already explored by the other side — the two searches meet at ${label(n)}. Joining the two half-paths gives ${path.length - 1} step${path.length - 1 === 1 ? "" : "s"} at cost ${cost}.`,
          4,
          "meet",
          { current: n, meet: n, path, cost, done: true, found: true }
        );
        break;
      }
      if (n === goal && side === "fwd") {
        meet = n;
        path = pathF(n);
        cost = gF[n] ?? 0;
        snap(`The forward search reaches ${label(goal)} directly.`, 4, "meet", { current: n, meet: n, path, cost, done: true, found: true });
        break;
      }
      if (n === start && side === "bwd") {
        meet = n;
        path = pathB(n).slice().reverse();
        cost = gB[n] ?? 0;
        snap(`The backward search reaches ${label(start)} directly.`, 4, "meet", { current: n, meet: n, path, cost, done: true, found: true });
        break;
      }

      snap(
        `${side === "fwd" ? "Forward" : "Backward"} search expands ${label(n)}${side === "fwd" ? "" : " (walking away from the goal)"} — cost ${side === "fwd" ? "from start" : "to goal"}: ${myG[n] ?? 0}.`,
        3,
        side,
        { current: n }
      );

      for (const { to, w } of adj.get(n) ?? []) {
        const seenHere = side === "fwd" ? exploredF.has(to) || frontierF.includes(to) : exploredB.has(to) || frontierB.includes(to);
        if (seenHere) continue;
        // meet test at the edge: the neighbour already belongs to the other side's
        // explored region. Link `to` into THIS side's tree, then the two half-paths
        // join through it: [start … to] + [to … goal].
        if (exploredThere.has(to)) {
          myParent[to] = n;
          if (side === "fwd") gF[to] = (gF[n] ?? 0) + w;
          else gB[to] = (gB[n] ?? 0) + w;
          meet = to;
          const forwardPart = pathF(to);
          const backwardPart = pathB(to);
          path = [...forwardPart, ...backwardPart.slice(1)];
          // after the link, `to` carries a g on both sides: gF[to] + gB[to] is the
          // whole route (gF[to] includes the meeting edge when side is fwd, and
          // gB[to] includes it when side is bwd)
          cost = (gF[to] ?? 0) + (gB[to] ?? 0);
          const fwdEnd = forwardPart[forwardPart.length - 1];
          const bwdEnd = backwardPart[0];
          void fwdEnd;
          void bwdEnd;
          snap(
            `Edge ${label(n)}–${label(to)} (w=${w}): ${label(to)} is already on the other side's explored set — the searches meet on this edge. Forward half costs ${gF[to] ?? 0}, backward half ${gB[to] ?? 0}; joined path (${path.length - 1} step${path.length - 1 === 1 ? "" : "s"}) costs ${cost}.`,
            6,
            "meet",
            { current: n, meet: to, path, cost, done: true, found: true }
          );
          break;
        }
        myParent[to] = n;
        const newG = (myG[n] ?? 0) + w;
        if (side === "fwd") gF[to] = newG;
        else gB[to] = newG;
        (side === "fwd" ? frontierF : frontierB).push(to);
        snap(
          `Edge ${label(n)}–${label(to)} (w=${w}): ${label(to)} joins the ${side === "fwd" ? "forward" : "backward"} frontier with ${side === "fwd" ? "g" : "distance-to-goal"} ${newG}.`,
          7,
          "generate",
          { current: n }
        );
      }
      maxFrontier = Math.max(maxFrontier, frontierF.length + frontierB.length);
    }
  }

  if (!meet) {
    snap(
      `A frontier ran empty — the two searches cannot meet, so no path exists between ${label(start)} and ${label(goal)}.`,
      2,
      "fail",
      { failed: true, done: true }
    );
  }

  return {
    found: meet !== null,
    path,
    cost: meet ? cost : Infinity,
    expanded,
    generated: exploredF.size + exploredB.size,
    maxFrontier,
    steps,
  };
}

/** One entry point for all eight algorithms (the lab calls this). */
export function runSearchAny(graph: SGraph, kind: SearchKind, dlsLimit = 3): SearchResult {
  if (kind === "dls") return runDLS(graph, dlsLimit);
  if (kind === "ids") return runIDS(graph, dlsLimit);
  if (kind === "bi") return runBidirectional(graph);
  return runSearch(graph, kind);
}

/** True optimal cost-to-go from every node (Dijkstra from the goal) — the
 *  ground truth the heuristic audit compares against. */
export function trueCosts(graph: SGraph): Record<string, number> {
  const adj = adjacency(graph);
  const dist: Record<string, number> = {};
  for (const n of graph.nodes) dist[n.id] = Infinity;
  dist[graph.goal] = 0;
  const pq: Array<{ id: string; d: number }> = [{ id: graph.goal, d: 0 }];
  while (pq.length) {
    pq.sort((a, b) => a.d - b.d);
    const { id, d } = pq.shift()!;
    if (d > dist[id]) continue;
    for (const { to, w } of adj.get(id) ?? []) {
      if (dist[id] + w < dist[to]) {
        dist[to] = dist[id] + w;
        pq.push({ id: to, d: dist[to] });
      }
    }
  }
  return dist;
}

/* --------------------------------------------------------------- presets */

export interface GraphPreset {
  id: string;
  name: string;
  blurb: string;
  graph: SGraph;
}

/** The classic Romania map (AIMA), western subset — real road costs and the
 *  canonical straight-line distances to Bucharest. */
export const ROMANIA: SGraph = {
  start: "Arad",
  goal: "Bucharest",
  nodes: [
    { id: "Arad", label: "Arad", x: 8, y: 40, h: 366 },
    { id: "Zerind", label: "Zerind", x: 14, y: 22, h: 374 },
    { id: "Oradea", label: "Oradea", x: 30, y: 10, h: 380 },
    { id: "Timisoara", label: "Timișoara", x: 6, y: 66, h: 329 },
    { id: "Lugoj", label: "Lugoj", x: 22, y: 80, h: 244 },
    { id: "Mehadia", label: "Mehadia", x: 34, y: 90, h: 241 },
    { id: "Drobeta", label: "Drobeta", x: 46, y: 94, h: 242 },
    { id: "Sibiu", label: "Sibiu", x: 36, y: 46, h: 253 },
    { id: "RVilcea", label: "R. Vâlcea", x: 54, y: 62, h: 193 },
    { id: "Craiova", label: "Craiova", x: 56, y: 88, h: 160 },
    { id: "Fagaras", label: "Făgăraș", x: 58, y: 34, h: 176 },
    { id: "Pitesti", label: "Pitești", x: 72, y: 66, h: 100 },
    { id: "Bucharest", label: "Bucharest", x: 90, y: 58, h: 0 },
    { id: "Giurgiu", label: "Giurgiu", x: 86, y: 84, h: 77 },
  ],
  edges: [
    { id: "e1", a: "Arad", b: "Zerind", w: 75 },
    { id: "e2", a: "Zerind", b: "Oradea", w: 71 },
    { id: "e3", a: "Oradea", b: "Sibiu", w: 151 },
    { id: "e4", a: "Arad", b: "Timisoara", w: 118 },
    { id: "e5", a: "Arad", b: "Sibiu", w: 140 },
    { id: "e6", a: "Timisoara", b: "Lugoj", w: 111 },
    { id: "e7", a: "Lugoj", b: "Mehadia", w: 70 },
    { id: "e8", a: "Mehadia", b: "Drobeta", w: 75 },
    { id: "e9", a: "Drobeta", b: "Craiova", w: 120 },
    { id: "e10", a: "Sibiu", b: "Fagaras", w: 99 },
    { id: "e11", a: "Sibiu", b: "RVilcea", w: 80 },
    { id: "e12", a: "RVilcea", b: "Pitesti", w: 97 },
    { id: "e13", a: "RVilcea", b: "Craiova", w: 146 },
    { id: "e14", a: "Craiova", b: "Pitesti", w: 138 },
    { id: "e15", a: "Fagaras", b: "Bucharest", w: 211 },
    { id: "e16", a: "Pitesti", b: "Bucharest", w: 101 },
    { id: "e17", a: "Bucharest", b: "Giurgiu", w: 90 },
  ],
};

/** A 5×5 city grid — BFS's ring expansion, one step per edge, Manhattan h. */
function gridGraph(): SGraph {
  const nodes: SNode[] = [];
  const edges: SEdge[] = [];
  const id = (r: number, c: number) => `n${r}${c}`;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      nodes.push({
        id: id(r, c),
        label: `${String.fromCharCode(65 + c)}${r + 1}`,
        x: 8 + c * 21,
        y: 8 + r * 21,
        h: (4 - c) + (4 - r),
      });
    }
  }
  let e = 0;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      if (c < 4) edges.push({ id: `g${e++}`, a: id(r, c), b: id(r, c + 1), w: 1 });
      if (r < 4) edges.push({ id: `g${e++}`, a: id(r, c), b: id(r + 1, c), w: 1 });
    }
  }
  return { nodes, edges, start: id(0, 0), goal: id(4, 4) };
}

/** The weighted trap: a cheap-looking direct edge that is not optimal, and a
 *  heuristic that tempts greedy search the wrong way. */
const TRAP: SGraph = {
  start: "S",
  goal: "G",
  nodes: [
    { id: "S", label: "S", x: 8, y: 50, h: 8 },
    { id: "A", label: "A", x: 30, y: 22, h: 6 },
    { id: "B", label: "B", x: 30, y: 50, h: 6 }, // the seduction: low h, dead-end-ish
    { id: "C", label: "C", x: 30, y: 78, h: 7 },
    { id: "D", label: "D", x: 54, y: 22, h: 4 },
    { id: "E", label: "E", x: 54, y: 78, h: 4 },
    { id: "F", label: "F", x: 74, y: 50, h: 2 },
    { id: "G", label: "G", x: 92, y: 50, h: 0 },
  ],
  edges: [
    { id: "t1", a: "S", b: "A", w: 2 },
    { id: "t2", a: "S", b: "B", w: 3 }, // greedy loves B (h=6, cheap edge)
    { id: "t3", a: "S", b: "C", w: 5 },
    { id: "t4", a: "A", b: "D", w: 8 },
    { id: "t5", a: "B", b: "F", w: 14 }, // through B is a long road
    { id: "t6", a: "C", b: "E", w: 3 },
    { id: "t7", a: "D", b: "F", w: 3 },
    { id: "t8", a: "E", b: "F", w: 6 },
    { id: "t9", a: "F", b: "G", w: 2 },
  ],
};

export const GRAPH_PRESETS: GraphPreset[] = [
  {
    id: "romania",
    name: "Romania (Arad → Bucharest)",
    blurb: "The classic AIMA map with real road costs and the canonical straight-line distances to Bucharest.",
    graph: ROMANIA,
  },
  {
    id: "grid",
    name: "5×5 city grid",
    blurb: "Unit-cost grid — watch BFS expand in rings, DFS dive along one arm, and A* aim for the diagonal.",
    graph: gridGraph(),
  },
  {
    id: "trap",
    name: "The weighted trap",
    blurb: "A small graph engineered so greedy best-first follows the cheap-looking middle road — and pays for it.",
    graph: TRAP,
  },
  {
    id: "blank",
    name: "Your own graph",
    blurb: "Start from three nodes: add nodes, connect them, set weights, pick start and goal — then run any algorithm on your own map.",
    graph: {
      start: "A",
      goal: "C",
      nodes: [
        { id: "A", label: "A", x: 15, y: 50 },
        { id: "B", label: "B", x: 50, y: 25 },
        { id: "C", label: "C", x: 85, y: 50 },
      ],
      edges: [
        { id: "u1", a: "A", b: "B", w: 4 },
        { id: "u2", a: "B", b: "C", w: 4 },
      ],
    },
  },
];

export function cloneGraph(g: SGraph): SGraph {
  return {
    start: g.start,
    goal: g.goal,
    nodes: g.nodes.map((n) => ({ ...n })),
    edges: g.edges.map((e) => ({ ...e })),
  };
}
