"use client";

/**
 * LAB 4 — Constraint Satisfaction Lab: N-Queens, map colouring (Australia),
 * 4×4 and 9×9 Sudoku, and an explicit constraint graph — on one genuine
 * backtracking engine with optional MRV variable ordering, forward checking
 * and a real AC-3 arc-consistency propagation phase. Every assignment,
 * conflict check, arc revision, domain prune and backtrack in the trace is
 * the real solver executing; the comparison table runs the same problem
 * several ways, silently, to produce honest numbers.
 */
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import {
  Canvas,
  Chip,
  ChipRow,
  ExecutionControls,
  Insights,
  LabFrame,
  Panel,
  Pseudocode,
  Stat,
  StepNarration,
  useStepper,
} from "./framework";

/* --------------------------------------------------------- the engine */

interface CSPStep {
  note: string;
  line: number;
  phase: string;
  assignment: Record<string, number>;
  domains: Record<string, number[]>;
  current?: string;
  checking?: { value: number; against?: string; ok: boolean };
  pruned?: Array<{ var: string; values: number[] }>;
  backtracking?: boolean;
  checks: number;
  backtracks: number;
  assignments: number;
  done?: boolean;
  failed?: boolean;
  /** which pseudocode block this step's line belongs to */
  block?: "ac3" | "bt";
  /** the arc under revision (AC-3 steps) */
  arc?: [string, string];
  /** values removed by a revision (AC-3 steps) */
  removed?: number[];
  /** arcs waiting in the AC-3 queue (AC-3 steps) */
  queue?: Array<[string, string]>;
}

interface CspSpec {
  vars: string[];
  domainSize: number;
  initial: Record<string, number[]>;
  fixed: Record<string, number>;
  conflicts: (a: string, av: number, b: string, bv: number) => boolean;
  label: (v: string) => string;
  valueName: (v: number) => string;
  mrv: boolean;
  fc: boolean;
  /** constraint-graph adjacency (AC-3 and the graph view use it) */
  peers?: Record<string, string[]>;
  /** run a genuine AC-3 arc-consistency phase before the search */
  ac3?: boolean;
  /** log every AC-3 dequeue (small problems) or only revisions (large ones) */
  ac3Verbose?: boolean;
  /** false → compute counts only, no step recording (silent comparisons) */
  record?: boolean;
}

interface CspRun {
  steps: CSPStep[];
  solution: Record<string, number> | null;
  checks: number;
  backtracks: number;
  assignments: number;
  ac3Revisions: number;
  ac3Solved: boolean;
  ac3Wiped: boolean;
}

export function solveCsp(spec: CspSpec): CspRun {
  const steps: CSPStep[] = [];
  const record = spec.record !== false;
  const assignment: Record<string, number> = { ...spec.fixed };
  const domains: Record<string, number[]> = {};
  for (const v of spec.vars) domains[v] = [...(spec.initial[v] ?? Array.from({ length: spec.domainSize }, (_, i) => i))];
  let checks = 0;
  let backtracks = 0;
  let assignments = Object.keys(spec.fixed).length;
  let ac3Revisions = 0;
  let ac3Solved = false;
  let ac3Wiped = false;

  const snap = (note: string, line: number, phase: string, extra?: Partial<CSPStep>): void => {
    if (!record) return;
    steps.push({
      note,
      line,
      phase,
      assignment: { ...assignment },
      domains: JSON.parse(JSON.stringify(domains)),
      checks,
      backtracks,
      assignments,
      ...extra,
    });
  };

  /* ---- phase 1 (optional): AC-3 arc-consistency propagation ---- */
  if (spec.ac3) {
    // fixed values become singletons; AC-3 itself propagates their consequences
    for (const [v, val] of Object.entries(spec.fixed)) domains[v] = [val];
    const peersOf = (v: string) => spec.peers?.[v] ?? [];
    const queue: Array<[string, string]> = [];
    for (const v of spec.vars) {
      for (const u of peersOf(v)) queue.push([v, u]);
    }
    queue.sort((a, b) => a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]));
    snap(
      `AC-3 begins with a queue of every directed arc (variable, peer) — ${queue.length} arcs. Each revision will ask: does every value of the variable still find support among the peer's values?`,
      0,
      "ac3",
      { block: "ac3", queue: [...queue] }
    );
    let ac3Failing = false;
    while (queue.length > 0) {
      const [xi, xj] = queue.shift()!;
      const before = domains[xi];
      const after = before.filter((x) => {
        checks += domains[xj].length;
        return domains[xj].some((y) => !spec.conflicts(xi, x, xj, y));
      });
      if (after.length !== before.length) {
        const removed = before.filter((x) => !after.includes(x));
        domains[xi] = after;
        ac3Revisions += 1;
        snap(
          `Revise (${spec.label(xi)} → ${spec.label(xj)}): ${removed.map(spec.valueName).join(", ")} had no support left in D(${spec.label(xj)}) — removed. D(${spec.label(xi)}) shrinks to {${after.map(spec.valueName).join(", ")}}.`,
          3,
          "ac3",
          { block: "ac3", arc: [xi, xj], removed, queue: [...queue], current: xi }
        );
        if (after.length === 0) {
          ac3Wiped = true;
          ac3Failing = true;
          snap(
            `D(${spec.label(xi)}) is empty — some constraint can never be satisfied. The problem is unsolvable, and arc consistency found out before any search began.`,
            5,
            "ac3",
            { block: "ac3", arc: [xi, xj], queue: [] }
          );
          break;
        }
        for (const k of peersOf(xi)) {
          if (k !== xj) queue.push([k, xi]);
        }
      } else if (spec.ac3Verbose) {
        snap(
          `Arc (${spec.label(xi)} → ${spec.label(xj)}) is already consistent — every value keeps some support. Nothing is removed.`,
          2,
          "ac3",
          { block: "ac3", arc: [xi, xj], queue: [...queue] }
        );
      }
    }
    if (!ac3Failing) {
      const singleton = spec.vars.every((v) => domains[v].length <= 1);
      ac3Solved = singleton && !spec.vars.some((v) => domains[v].length === 0);
      snap(
        ac3Solved
          ? `The queue is empty and every domain has shrunk to a single value — arc consistency alone determined the complete solution. The backtracker below will simply read it off, with zero conflicts.`
          : `The queue is empty: the domains are now arc-consistent (${ac3Revisions} revision${ac3Revisions === 1 ? "" : "s"}). Constraints can prune, but they cannot finish the job — the search takes over from here.`,
        6,
        "ac3",
        { block: "ac3", queue: [] }
      );
    }
    if (ac3Wiped) {
      return { steps, solution: null, checks, backtracks, assignments, ac3Revisions, ac3Solved, ac3Wiped };
    }
  } else {
    // propagate fixed values into domains (the naive one-round default)
    for (const [v, val] of Object.entries(spec.fixed)) {
      domains[v] = [val];
      for (const u of spec.vars) {
        if (u === v || assignment[u] !== undefined) continue;
        domains[u] = domains[u].filter((x) => !spec.conflicts(v, val, u, x));
      }
    }
  }

  const unassigned = () => spec.vars.filter((v) => assignment[v] === undefined);

  const consistent = (v: string, val: number): boolean => {
    for (const [u, uv] of Object.entries(assignment)) {
      if (u === v) continue;
      checks += 1;
      if (spec.conflicts(v, val, u, uv)) {
        snap(
          `Try ${spec.label(v)} = ${spec.valueName(val)} — conflicts with ${spec.label(u)} = ${spec.valueName(uv)}. Rejected.`,
          4,
          "check",
          { current: v, checking: { value: val, against: u, ok: false } }
        );
        return false;
      }
    }
    return true;
  };

  const pruneForward = (v: string, val: number): Array<{ var: string; values: number[] }> => {
    const pruned: Array<{ var: string; values: number[] }> = [];
    if (!spec.fc) return pruned;
    for (const u of unassigned()) {
      const before = domains[u];
      const after = before.filter((x) => {
        checks += 1;
        return !spec.conflicts(v, val, u, x);
      });
      if (after.length !== before.length) {
        pruned.push({ var: u, values: before.filter((x) => !after.includes(x)) });
        domains[u] = after;
      }
    }
    return pruned;
  };

  function backtrack(): boolean {
    const rem = unassigned();
    if (rem.length === 0) {
      snap("Every variable has a consistent value — a complete solution.", 2, "solved", { done: true });
      return true;
    }
    // variable selection
    let v: string;
    if (spec.mrv) {
      v = [...rem].sort((a, b) => domains[a].length - domains[b].length || spec.vars.indexOf(a) - spec.vars.indexOf(b))[0];
      snap(
        `MRV picks ${spec.label(v)} — the fewest remaining values (${domains[v].length}: ${domains[v].map(spec.valueName).join(", ")}).`,
        1,
        "select",
        { current: v }
      );
    } else {
      v = rem[0];
      snap(
        `Next variable in order: ${spec.label(v)} (domain ${domains[v].length}: ${domains[v].map(spec.valueName).join(", ")}).`,
        1,
        "select",
        { current: v }
      );
    }
    const values = [...domains[v]];
    let placed = false;
    for (const val of values) {
      if (consistent(v, val)) {
        assignment[v] = val;
        assignments += 1;
        const pruned = pruneForward(v, val);
        if (pruned.some((p) => domains[p.var].length === 0)) {
          // a domain was wiped — immediate backtrack
          const wiped = pruned.find((p) => domains[p.var].length === 0)!;
          snap(
            `Assign ${spec.label(v)} = ${spec.valueName(val)}; forward checking empties ${spec.label(wiped.var)}'s domain — dead end seen early, undoing.`,
            6,
            "dead end",
            { current: v, pruned, backtracking: true }
          );
          backtracks += 1;
          delete assignment[v];
          // restore pruned domains
          for (const p of pruned) {
            domains[p.var] = [...(spec.initial[p.var] ?? Array.from({ length: spec.domainSize }, (_, i) => i))].filter(
              (x) => !Object.entries(assignment).some(([u, uv]) => u !== p.var && spec.conflicts(u, uv, p.var, x))
            );
          }
          continue;
        }
        snap(
          `Assign ${spec.label(v)} = ${spec.valueName(val)}${pruned.length > 0 ? `; forward checking prunes ${pruned.map((p) => `${spec.label(p.var)} loses ${p.values.map(spec.valueName).join("/")}`).join(", ")}` : ""}.`,
          5,
          "assign",
          { current: v, pruned }
        );
        if (backtrack()) return true;
        snap(`Backtrack: undo ${spec.label(v)} = ${spec.valueName(val)} — no completion below it.`, 8, "backtrack", { current: v, backtracking: true });
        delete assignment[v];
        backtracks += 1;
        // restore domains pruned by this assignment
        for (const u of unassigned()) {
          domains[u] = [...(spec.initial[u] ?? Array.from({ length: spec.domainSize }, (_, i) => i))].filter(
            (x) => !Object.entries(assignment).some(([w, wv]) => w !== u && spec.conflicts(w, wv, u, x))
          );
        }
        placed = true;
      }
    }
    void placed;
    return false;
  }

  const ok = backtrack();
  if (!ok) {
    snap("The search exhausted the root — no solution exists under these givens.", 9, "fail", { done: true, failed: true });
  }
  return { steps, solution: ok ? { ...assignment } : null, checks, backtracks, assignments, ac3Revisions, ac3Solved, ac3Wiped };
}

/* -------------------------------------------------------- the problems */

type ProblemId = "queens" | "map" | "sudoku" | "sudoku9" | "graph";

const AUSTRALIA = {
  regions: [
    { id: "WA", label: "WA", x: 14, y: 46 },
    { id: "NT", label: "NT", x: 38, y: 26 },
    { id: "SA", label: "SA", x: 42, y: 56 },
    { id: "Q", label: "Q", x: 68, y: 36 },
    { id: "NSW", label: "NSW", x: 76, y: 64 },
    { id: "V", label: "V", x: 62, y: 82 },
    { id: "T", label: "T", x: 74, y: 94 },
  ],
  adj: [
    ["WA", "NT"], ["WA", "SA"], ["NT", "SA"], ["NT", "Q"],
    ["SA", "Q"], ["SA", "NSW"], ["SA", "V"], ["Q", "NSW"], ["NSW", "V"],
  ] as Array<[string, string]>,
};

const COLOR_HEX = ["#B3362B", "#2D62C8", "#1B7A4E", "#96601A"];

/** Two 4×4 puzzles carved from a verified solution with a uniqueness-checking
 *  generator — every row, column and 2×2 block really is all-different. */
const SUDOKU4_SOLUTION: Record<string, number> = {
  r1c1: 0, r1c2: 1, r1c3: 3, r1c4: 2,
  r2c1: 3, r2c2: 2, r2c3: 0, r2c4: 1,
  r3c1: 1, r3c2: 3, r3c3: 2, r3c4: 0,
  r4c1: 2, r4c2: 0, r4c3: 1, r4c4: 3,
};

const SUDOKU_PUZZLES: Array<{ name: string; givens: Record<string, number> }> = [
  {
    name: "Puzzle A (4 givens)",
    givens: { r1c1: 0, r1c4: 2, r3c4: 0, r4c3: 1 },
  },
  {
    name: "Puzzle B (7 givens)",
    givens: { r1c1: 0, r2c2: 2, r2c3: 0, r2c4: 1, r3c1: 1, r3c3: 2, r4c2: 0 },
  },
];

/** Two real 9×9 puzzles with verified unique solutions (see
 *  scripts/sudoku-verify.ts and scripts/classical-lab-check.ts): the classic
 *  30-clue grid and a 27-clue grid carved from the same solution. */
export const SUDOKU9_PUZZLES: Array<{ name: string; blurb: string; givens: string; solution: string }> = [
  {
    name: "Classic 30 clues",
    blurb: "The textbook grid — 81 variables, 9 values, one unique solution.",
    givens: "530070000600195000098000060800060003400803001700020006060000280000419005000080079",
    solution: "534678912672195348198342567859761423426853791713924856961537284287419635345286179",
  },
  {
    name: "Carved 27 clues",
    blurb: "Clues removed one by one, keeping the solution unique — fewer anchors, more propagation.",
    givens: "030600010002000008008302000009000020406803090010900050900007004207010600000200100",
    solution: "534678912672195348198342567859761423426853791713924856961537284287419635345286179",
  },
];

export function parseSudoku9(p: { givens: string; solution: string }): { fixed: Record<string, number>; solution: Record<string, number> } {
  const fixed: Record<string, number> = {};
  const solution: Record<string, number> = {};
  for (let i = 0; i < 81; i++) {
    const r = Math.floor(i / 9) + 1;
    const c = (i % 9) + 1;
    const g = Number(p.givens[i]);
    const s = Number(p.solution[i]);
    if (g !== 0) fixed[`r${r}c${c}`] = g - 1;
    solution[`r${r}c${c}`] = s - 1;
  }
  return { fixed, solution };
}

/** Parse “r<row>c<col>” cell ids safely (works for any single-digit n ≤ 9;
 *  the old a[4] indexing silently read `undefined` for 4-char ids, which
 *  left column and block peers out of the graph entirely — fixed here). */
function cellRC(id: string): [number, number] {
  const at = id.indexOf("c");
  return [Number(id.slice(1, at)), Number(id.slice(at + 1))];
}

function sudokuPeers(n: number): Record<string, string[]> {
  const peers: Record<string, string[]> = {};
  const cells: string[] = [];
  const b = Math.sqrt(n);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) cells.push(`r${r + 1}c${c + 1}`);
  for (const cell of cells) peers[cell] = [];
  for (const a of cells) {
    for (const bb of cells) {
      if (a === bb) continue;
      const [ra, ca] = cellRC(a);
      const [rb, cb] = cellRC(bb);
      const sameRow = ra === rb;
      const sameCol = ca === cb;
      const sameBlock = Math.ceil(ra / b) === Math.ceil(rb / b) && Math.ceil(ca / b) === Math.ceil(cb / b);
      if (sameRow || sameCol || sameBlock) peers[a].push(bb);
    }
  }
  return peers;
}

const SUDOKU_PEERS = sudokuPeers(4);
const SUDOKU9_PEERS = sudokuPeers(9);

/** The explicit constraint-graph problem: variables as nodes, binary
 *  constraints as labelled arcs, AC-3 arc revisions and backtracking on top.
 *  Instance “tight” propagates to a unique solution by arc consistency alone;
 *  instance “loose” leaves the search genuine work to do. */
interface GraphPuzzle {
  id: string;
  name: string;
  blurb: string;
  vars: Array<{ id: string; x: number; y: number }>;
  arcs: Array<{ u: string; v: string; rel: string }>;
  domainSize: number;
}

export const CONSTRAINT_GRAPH_PUZZLES: GraphPuzzle[] = [
  {
    id: "tight",
    name: "Tight chain",
    blurb: "X<Y, Y<Z, W>Z, W≠Y, T=X — propagation alone forces every variable to a single value.",
    vars: [
      { id: "X", x: 16, y: 32 },
      { id: "Y", x: 50, y: 16 },
      { id: "Z", x: 84, y: 32 },
      { id: "W", x: 72, y: 80 },
      { id: "T", x: 28, y: 80 },
    ],
    arcs: [
      { u: "X", v: "Y", rel: "<" },
      { u: "Y", v: "Z", rel: "<" },
      { u: "W", v: "Z", rel: ">" },
      { u: "W", v: "Y", rel: "≠" },
      { u: "T", v: "X", rel: "=" },
    ],
    domainSize: 4,
  },
  {
    id: "loose",
    name: "Loose chain",
    blurb: "X<Y, Y<Z, W≠X, W≠Y, T=X — the inequalities prune nothing here; the search must decide.",
    vars: [
      { id: "X", x: 16, y: 32 },
      { id: "Y", x: 50, y: 16 },
      { id: "Z", x: 84, y: 32 },
      { id: "W", x: 72, y: 80 },
      { id: "T", x: 28, y: 80 },
    ],
    arcs: [
      { u: "X", v: "Y", rel: "<" },
      { u: "Y", v: "Z", rel: "<" },
      { u: "W", v: "X", rel: "≠" },
      { u: "W", v: "Y", rel: "≠" },
      { u: "T", v: "X", rel: "=" },
    ],
    domainSize: 4,
  },
];

const REL_TEST: Record<string, (a: number, b: number) => boolean> = {
  "<": (a, b) => a < b,
  ">": (a, b) => a > b,
  "=": (a, b) => a === b,
  "≠": (a, b) => a !== b,
};

function graphSpec(p: GraphPuzzle, opts: { mrv: boolean; fc: boolean; ac3: boolean }) {
  const peers: Record<string, string[]> = {};
  for (const v of p.vars) peers[v.id] = [];
  for (const a of p.arcs) {
    peers[a.u].push(a.v);
    peers[a.v].push(a.u);
  }
  return {
    vars: p.vars.map((v) => v.id),
    domainSize: p.domainSize,
    initial: Object.fromEntries(p.vars.map((v) => [v.id, Array.from({ length: p.domainSize }, (_, i) => i)])),
    fixed: {},
    conflicts: (a: string, av: number, b: string, bv: number) => {
      const arc = p.arcs.find((x) => (x.u === a && x.v === b) || (x.u === b && x.v === a));
      if (!arc) return false;
      return arc.u === a ? !REL_TEST[arc.rel](av, bv) : !REL_TEST[arc.rel](bv, av);
    },
    label: (v: string) => v,
    valueName: (v: number) => `${v}`,
    peers,
    mrv: opts.mrv,
    fc: opts.fc,
    ac3: opts.ac3,
    ac3Verbose: true,
  };
}

/* -------------------------------------------------------------- the lab */

export function CspLab() {
  const [problem, setProblem] = useState<ProblemId>("queens");
  const [nQueens, setNQueens] = useState(4);
  const [colors, setColors] = useState(3);
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [sudoku9Idx, setSudoku9Idx] = useState(0);
  const [graphIdx, setGraphIdx] = useState(0);
  const [mrv, setMrv] = useState(true);
  const [fc, setFc] = useState(true);
  const [ac3, setAc3] = useState(true);

  const ac3Applies = problem === "graph" || problem === "sudoku" || problem === "sudoku9";
  const ac3On = ac3 && ac3Applies;

  const spec = useMemo<CspSpec>(() => {
    if (problem === "queens") {
      const vars = Array.from({ length: nQueens }, (_, i) => `q${i}`);
      return {
        vars,
        domainSize: nQueens,
        initial: Object.fromEntries(vars.map((v) => [v, Array.from({ length: nQueens }, (_, i) => i)])),
        fixed: {},
        conflicts: (a, av, b, bv) => {
          const ca = Number(a.slice(1));
          const cb = Number(b.slice(1));
          return av === bv || Math.abs(av - bv) === Math.abs(ca - cb);
        },
        label: (v) => `column ${v.slice(1)}`,
        valueName: (v) => `row ${v + 1}`,
        peers: Object.fromEntries(vars.map((v) => [v, vars.filter((u) => u !== v)])),
        mrv,
        fc,
      };
    }
    if (problem === "map") {
      const vars = AUSTRALIA.regions.map((r) => r.id);
      const adjSet = new Set(AUSTRALIA.adj.map(([a, b]) => `${a}|${b}`).concat(AUSTRALIA.adj.map(([a, b]) => `${b}|${a}`)));
      return {
        vars,
        domainSize: colors,
        initial: Object.fromEntries(vars.map((v) => [v, Array.from({ length: colors }, (_, i) => i)])),
        fixed: {},
        conflicts: (a, av, b, bv) => av === bv && adjSet.has(`${a}|${b}`),
        label: (v) => v,
        valueName: (v) => ["red", "blue", "green", "gold"][v],
        peers: Object.fromEntries(
          vars.map((v) => [v, AUSTRALIA.adj.filter(([a, b]) => a === v || b === v).map(([a, b]) => (a === v ? b : a))])
        ),
        mrv,
        fc,
      };
    }
    if (problem === "graph") {
      return graphSpec(CONSTRAINT_GRAPH_PUZZLES[graphIdx], { mrv, fc, ac3: ac3On }) as CspSpec;
    }
    if (problem === "sudoku9") {
      const p = SUDOKU9_PUZZLES[sudoku9Idx];
      const parsed = parseSudoku9(p);
      const vars = Object.keys(SUDOKU9_PEERS);
      return {
        vars,
        domainSize: 9,
        initial: Object.fromEntries(vars.map((v) => [v, Array.from({ length: 9 }, (_, i) => i)])),
        fixed: parsed.fixed,
        conflicts: (a, av, b, bv) => SUDOKU9_PEERS[a].includes(b) && av === bv,
        label: (v) => v,
        valueName: (v) => `${v + 1}`,
        peers: SUDOKU9_PEERS,
        ac3: ac3On,
        ac3Verbose: false,
        mrv,
        fc,
      };
    }
    const puzzle = SUDOKU_PUZZLES[puzzleIdx];
    const vars = Object.keys(SUDOKU_PEERS);
    return {
      vars,
      domainSize: 4,
      initial: Object.fromEntries(vars.map((v) => [v, Array.from({ length: 4 }, (_, i) => i)])),
      fixed: puzzle.givens,
      conflicts: (a, av, b, bv) => SUDOKU_PEERS[a].includes(b) && av === bv,
      label: (v) => v,
      valueName: (v) => `${v + 1}`,
      peers: SUDOKU_PEERS,
      ac3: ac3On,
      ac3Verbose: false,
      mrv,
      fc,
    };
  }, [problem, nQueens, colors, puzzleIdx, sudoku9Idx, graphIdx, mrv, fc, ac3On]);

  const run = useMemo(() => solveCsp({ ...spec, record: true }), [spec]);
  const stepper = useStepper(run.steps);
  const step = stepper.step;
  const ac3RevisionsSoFar = useMemo(() => {
    let c = 0;
    for (let i = 0; i <= stepper.index; i++) {
      if (run.steps[i].phase === "ac3" && run.steps[i].removed !== undefined) c += 1;
    }
    return c;
  }, [stepper.index, run]);

  const comparisons = useMemo(
    () => [
      { name: "plain backtracking", mrv: false, fc: false, ac3: false, run: solveCsp({ ...spec, mrv: false, fc: false, ac3: false, record: false }) },
      { name: "+ MRV", mrv: true, fc: false, ac3: false, run: solveCsp({ ...spec, mrv: true, fc: false, ac3: false, record: false }) },
      { name: "+ MRV + forward checking", mrv: true, fc: true, ac3: false, run: solveCsp({ ...spec, mrv: true, fc: true, ac3: false, record: false }) },
      { name: "+ AC-3 only", mrv: false, fc: false, ac3: true, run: solveCsp({ ...spec, mrv: false, fc: false, ac3: true, record: false }) },
      { name: "+ AC-3 + MRV + FC", mrv: true, fc: true, ac3: true, run: solveCsp({ ...spec, mrv: true, fc: true, ac3: true, record: false }) },
    ],
    [spec]
  );

  const insights = useMemo(() => {
    const items: string[] = [];
    const plain = comparisons[0].run;
    const full = ac3Applies ? comparisons[4].run : comparisons[2].run;
    items.push(
      `On this instance: plain backtracking made ${plain.backtracks} backtrack${plain.backtracks === 1 ? "" : "s"} and ${plain.checks} consistency checks; ${ac3Applies ? "AC-3 + MRV + forward checking" : "MRV + forward checking"} made ${full.backtracks} and ${full.checks}. Same solution, very different bills — the heuristics' whole point.`
    );
    if (ac3On && run.ac3Solved) {
      items.push(`Arc consistency alone reduced every domain to a single value — ${run.ac3Revisions} revisions determined the entire solution before the search began. When propagation is this strong, search is bookkeeping.`);
    } else if (ac3On && run.ac3Revisions > 0) {
      items.push(`AC-3 made ${run.ac3Revisions} revision${run.ac3Revisions === 1 ? "" : "s"} before the first assignment — every removed value is a branch the search will never have to try.`);
    } else if (ac3On) {
      items.push("AC-3 completed without a single revision: these all-different constraints are already arc-consistent — every value always keeps a partner. Arc consistency is weak here; only search finishes the job.");
    }
    if (fc) {
      items.push("Forward checking prunes the FUTURE — watch a domain shrink the moment its last compatible value is assigned elsewhere; the dead end is then met one level earlier, before it is even reached.");
    }
    if (mrv) {
      items.push("MRV (minimum remaining values) always takes the most constrained variable next — fail-first: whatever forces the crisis soonest settles it cheapest.");
    }
    if (problem === "map") {
      items.push(`SA is adjacent to five of the six other regions — the most constrained variable and the one MRV finds first. Australia's map really is 3-colourable; every adjacent pair here must simply differ.`);
    }
    if (problem === "queens") {
      items.push("The 4-queens search visits a few dozen states; 8-queens plain backtracking checks thousands of partial placements — the same engine, an exponentially worse surface.");
    }
    if (problem === "sudoku") {
      items.push("A 4×4 Sudoku is 16 variables with 12 peers each (row, column and 2×2 block all-different). The givens are pre-assigned and their consequences propagated into every domain before step 1.");
    }
    if (problem === "sudoku9") {
      items.push(`A 9×9 Sudoku is 81 variables, each with 20 peers, one unique solution (verified independently in the lab's test script). With AC-3 + MRV + FC the solver needed ${comparisons[4].run.assignments} assignments; plain backtracking needed ${plain.assignments}.`);
    }
    if (problem === "graph") {
      const p = CONSTRAINT_GRAPH_PUZZLES[graphIdx];
      items.push(
        p.id === "tight"
          ? `The tight chain: X<Y<Z with W>Z, W≠Y and T=X. Each revision cascades — watch one removal re-queue its neighbours until every variable is pinned. Arc consistency is doing all the work here.`
          : `The loose chain: the ≠ and = constraints cannot prune (every value keeps a partner), so AC-3 only tightens the X<Y<Z chain — the search genuinely decides the rest.`
      );
    }
    return items;
  }, [comparisons, fc, mrv, problem, ac3On, ac3Applies, run, graphIdx]);

  return (
    <LabFrame
      kicker="Laboratory 04 · constraint satisfaction"
      title="Constraint Satisfaction Lab"
      description="Variables, domains, constraints — and the machinery that respects them. Watch arc revisions shrink domains under AC-3, assignments happen, conflicts get caught, domains shrink under forward checking and dead ends trigger genuine backtracks, on five classic problems."
      aside={
        <>
          <Panel title="Problem">
            <ChipRow>
              <Chip active={problem === "queens"} onClick={() => setProblem("queens")} hue="var(--dv-viz-3)">N-Queens</Chip>
              <Chip active={problem === "map"} onClick={() => setProblem("map")} hue="var(--dv-viz-3)">Map colouring</Chip>
              <Chip active={problem === "sudoku"} onClick={() => setProblem("sudoku")} hue="var(--dv-viz-3)">Sudoku 4×4</Chip>
              <Chip active={problem === "sudoku9"} onClick={() => setProblem("sudoku9")} hue="var(--dv-viz-3)">Sudoku 9×9</Chip>
              <Chip active={problem === "graph"} onClick={() => setProblem("graph")} hue="var(--dv-viz-3)">Constraint graph</Chip>
            </ChipRow>
            {problem === "queens" && (
              <ChipRow className="mt-2">
                {[4, 6, 8].map((n) => (
                  <Chip key={n} active={nQueens === n} onClick={() => setNQueens(n)} hue="var(--dv-primary)">{n} queens</Chip>
                ))}
              </ChipRow>
            )}
            {problem === "map" && (
              <ChipRow className="mt-2">
                {[3, 4].map((k) => (
                  <Chip key={k} active={colors === k} onClick={() => setColors(k)} hue="var(--dv-primary)">{k} colours</Chip>
                ))}
              </ChipRow>
            )}
            {problem === "sudoku" && (
              <ChipRow className="mt-2">
                {SUDOKU_PUZZLES.map((p, i) => (
                  <Chip key={p.name} active={puzzleIdx === i} onClick={() => setPuzzleIdx(i)} hue="var(--dv-primary)">{p.name}</Chip>
                ))}
              </ChipRow>
            )}
            {problem === "sudoku9" && (
              <ChipRow className="mt-2">
                {SUDOKU9_PUZZLES.map((p, i) => (
                  <Chip key={p.name} active={sudoku9Idx === i} onClick={() => setSudoku9Idx(i)} hue="var(--dv-primary)">{p.name}</Chip>
                ))}
              </ChipRow>
            )}
            {problem === "graph" && (
              <ChipRow className="mt-2">
                {CONSTRAINT_GRAPH_PUZZLES.map((p, i) => (
                  <Chip key={p.id} active={graphIdx === i} onClick={() => setGraphIdx(i)} hue="var(--dv-primary)">{p.name}</Chip>
                ))}
              </ChipRow>
            )}
            {(problem === "sudoku9" || problem === "graph") && (
              <p className="t-caption mt-2">{problem === "sudoku9" ? SUDOKU9_PUZZLES[sudoku9Idx].blurb : CONSTRAINT_GRAPH_PUZZLES[graphIdx].blurb}</p>
            )}
          </Panel>
          <Panel title="Heuristics & propagation">
            <ChipRow>
              <Chip active={mrv} onClick={() => setMrv(!mrv)} hue="var(--dv-viz-3)">MRV {mrv ? "on" : "off"}</Chip>
              <Chip active={fc} onClick={() => setFc(!fc)} hue="var(--dv-viz-3)">Forward checking {fc ? "on" : "off"}</Chip>
              <Chip active={ac3} onClick={() => setAc3(!ac3)} hue="var(--dv-viz-3)">AC-3 {ac3 ? "on" : "off"}</Chip>
            </ChipRow>
            <p className="t-caption mt-2">
              MRV picks the most-constrained variable; forward checking prunes incompatible values from unassigned neighbours after every assignment; AC-3 makes every arc consistent before the search starts.
              {!ac3Applies && " (On N-Queens and map colouring, AC-3 is available too — expect zero revisions: all-different constraints are already arc-consistent.)"}
            </p>
          </Panel>
          <Panel title={spec.vars.length > 20 ? "Domains — summary" : "Domains — live"}>
            {spec.vars.length > 20 ? (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-1.5">
                  {[1, 2, 3, 4].map((sz) => {
                    const count = spec.vars.filter((v) => (step.domains[v] ?? []).length === sz).length;
                    if (count === 0) return null;
                    return (
                      <span key={sz} className="tabular rounded-md border border-border-subtle bg-surface-subtle px-2 py-1 font-mono text-[11px] text-ink-2">
                        {count} vars × {sz} value{sz > 1 ? "s" : ""}
                      </span>
                    );
                  })}
                  <span className="tabular rounded-md border border-viz-3/40 bg-[color-mix(in_srgb,var(--dv-viz-3)_10%,transparent)] px-2 py-1 font-mono text-[11px] text-viz-3">
                    {Object.keys(step.assignment).length} assigned
                  </span>
                </div>
                {step.current && (
                  <div className="rounded-lg border border-border-subtle bg-surface-subtle px-2.5 py-2">
                    <p className="dv-kicker mb-1">current · {step.current}</p>
                    <div className="flex flex-wrap gap-1">
                      {(step.domains[step.current] ?? []).map((d) => (
                        <span key={d} className="tabular rounded border border-border-subtle px-1.5 font-mono text-[11px] text-ink">
                          {d + 1}
                        </span>
                      ))}
                      {(step.domains[step.current] ?? []).length === 0 && (
                        <span className="font-mono text-[11px] text-danger-text">∅ wiped — backtracking</span>
                      )}
                    </div>
                    <p className="t-caption mt-1">The board shows every other domain as pencil marks, live.</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="max-h-56 space-y-1 overflow-y-auto pr-1">
                {spec.vars.map((v) => {
                  const dom = step.domains[v] ?? [];
                  const assigned = step.assignment[v];
                  return (
                    <div key={v} className={cn("flex items-center gap-2 rounded-md px-1.5 py-1", step.current === v && "bg-[color-mix(in_srgb,var(--dv-viz-3)_12%,transparent)]")}>
                      <span className="w-10 shrink-0 font-mono text-[11px] font-semibold text-ink">{v}</span>
                      {assigned !== undefined ? (
                        <span className="rounded bg-viz-3 px-1.5 py-0.5 font-mono text-[11px] font-bold text-white">
                          {problem === "map" ? ["red", "blue", "green", "gold"][assigned] : problem === "sudoku" || problem === "sudoku9" ? assigned + 1 : problem === "graph" ? assigned : `r${assigned + 1}`}
                        </span>
                      ) : (
                        <span className="flex gap-1">
                          {dom.map((d) => (
                            <span key={d} className="tabular rounded border border-border-subtle px-1 font-mono text-[11px] text-ink-3">
                              {problem === "map" ? ["r", "b", "g", "y"][d] : problem === "graph" ? d : d + 1}
                            </span>
                          ))}
                          {dom.length === 0 && <span className="font-mono text-[11px] text-danger-text">∅ wiped</span>}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Panel>
          <Panel title="Results">
            <div className="grid grid-cols-3 gap-2">
              <Stat label="assignments" value={step.assignments} />
              <Stat label="checks" value={step.checks} />
              <Stat label="backtracks" value={step.backtracks} tone="var(--dv-danger-text)" />
            </div>
            {ac3On && (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Stat label="AC-3 revisions" value={ac3RevisionsSoFar} />
                <Stat label="arc queue" value={step.queue ? step.queue.length : 0} />
              </div>
            )}
          </Panel>
        </>
      }
    >
      <Canvas>
        {problem === "queens" && <QueensBoard n={nQueens} step={step} spec={spec} />}
        {problem === "map" && <MapBoard step={step} colors={colors} />}
        {problem === "sudoku" && <SudokuBoard step={step} givens={SUDOKU_PUZZLES[puzzleIdx].givens} />}
        {problem === "sudoku9" && <SudokuBoard9 step={step} givens={parseSudoku9(SUDOKU9_PUZZLES[sudoku9Idx]).fixed} />}
        {problem === "graph" && <ConstraintGraphBoard step={step} puzzle={CONSTRAINT_GRAPH_PUZZLES[graphIdx]} />}
      </Canvas>

      <StepNarration step={step} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title="Execution">
          <ExecutionControls stepper={stepper} countLabel="step" />
          <p className="t-caption mt-2">
            {ac3On
              ? "The trace runs AC-3 to closure first — every arc revision, queue pop and domain shrink — then hands the reduced problem to backtracking."
              : "Each step is one operation of the real backtracking search."}
          </p>
        </Panel>
        <Panel title="Propagation + backtracking, line by line">
          <Pseudocode
            lines={[
              ...(ac3On
                ? [
                    { text: "AC-3: queue ← every directed arc (Xi, Xj)", indent: 0 },
                    { text: "while queue is not empty:", indent: 0 },
                    { text: "(Xi, Xj) ← queue.pop-first()", indent: 1 },
                    { text: "REVISE(Xi, Xj): drop Xi values with no support in D(Xj)", indent: 1, tone: "key" as const },
                    { text: "if values were removed: re-queue every arc (Xk, Xi)", indent: 2, tone: "key" as const },
                    { text: "if D(Xi) empties: the problem is unsolvable", indent: 2 },
                    { text: "return the arc-consistent domains", indent: 0 },
                  ]
                : []),
              { text: "function BACKTRACK(assignment, domains)", indent: 0 },
              { text: "if assignment is complete: return it", indent: 1 },
              { text: "v ← pick-variable()   // in order, or MRV", indent: 1, tone: "key" as const },
              { text: "for each value in domain[v]:", indent: 1 },
              { text: "if value conflicts with no assignment: assign v ← value", indent: 2, tone: "key" as const },
              { text: "forward-check: prune future domains", indent: 2 },
              { text: "if a domain empties: undo, continue", indent: 2 },
              { text: "recurse; on success return", indent: 2 },
              { text: "undo v — this value is a dead end   // backtrack", indent: 2, tone: "key" as const },
              { text: "return failure", indent: 1 },
            ]}
            active={step.block === "ac3" ? step.line : step.line + (ac3On ? 7 : 0)}
          />
        </Panel>
      </div>

      <Panel title="The same problem, five configurations">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-[12.5px]">
            <thead>
              <tr className="border-b border-border-subtle text-left font-mono text-[11px] uppercase tracking-wider text-ink-3">
                <th className="py-2 pr-3">configuration</th>
                <th className="py-2 pr-3">solved</th>
                <th className="py-2 pr-3">assignments</th>
                <th className="py-2 pr-3">checks</th>
                <th className="py-2 pr-3">AC-3 revisions</th>
                <th className="py-2">backtracks</th>
              </tr>
            </thead>
            <tbody>
              {comparisons.map((c) => (
                <tr
                  key={c.name}
                  className={cn(
                    "border-b border-border-subtle/60",
                    c.mrv === mrv && c.fc === fc && c.ac3 === ac3On && "bg-surface-subtle"
                  )}
                >
                  <td className="py-2 pr-3 font-medium text-ink">{c.name}</td>
                  <td className="py-2 pr-3">{c.run.solution ? <span className="text-success-text">yes</span> : <span className="text-danger-text">no</span>}</td>
                  <td className="tabular py-2 pr-3 font-mono">{c.run.assignments}</td>
                  <td className="tabular py-2 pr-3 font-mono">{c.run.checks}</td>
                  <td className="tabular py-2 pr-3 font-mono">{c.ac3 ? c.run.ac3Revisions : "—"}</td>
                  <td className="tabular py-2 font-mono">{c.run.backtracks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="t-caption mt-2">Computed live by silently running the solver five times on the current problem instance (without recording steps).</p>
      </Panel>

      <Insights items={insights} />
    </LabFrame>
  );
}

/* ------------------------------------------------------- visual boards */

function QueensBoard({ n, step, spec }: { n: number; step: CSPStep; spec: CspSpec }) {
  const size = 380;
  const cell = size / n;
  const col = (v: string) => Number(v.slice(1));
  const currentCol = step.current ? col(step.current) : -1;
  const assigned = new Map(Object.entries(step.assignment).map(([v, r]) => [col(v), r]));
  const attacked = new Set<string>();
  for (let r = 0; r < n; r++) {
    for (const [c, row] of assigned) {
      if (spec.conflicts(`q${currentCol}`, r, `q${c}`, row)) {
        attacked.add(`${currentCol},${r}`);
        break;
      }
    }
  }
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto h-auto w-full max-w-[420px]" role="img" aria-label="Queens board">
      {Array.from({ length: n * n }).map((_, i) => {
        const c = i % n;
        const r = Math.floor(i / n);
        const dark = (r + c) % 2 === 1;
        const isAttacked = c === currentCol && attacked.has(`${c},${r}`);
        return (
          <rect
            key={i}
            x={c * cell} y={r * cell} width={cell} height={cell}
            fill={isAttacked ? "var(--dv-danger-bg)" : dark ? "var(--dv-surface-inset)" : "var(--dv-surface)"}
            stroke="var(--dv-border-subtle)"
            strokeWidth="0.5"
            style={{ transition: "fill 150ms" }}
          />
        );
      })}
      {[...assigned.entries()].map(([c, r]) => (
        <text
          key={c}
          x={c * cell + cell / 2}
          y={r * cell + cell / 2 + cell * 0.16}
          textAnchor="middle"
          fontSize={cell * 0.72}
          className="select-none font-serif"
          fill="var(--dv-ink)"
          pointerEvents="none"
        >
          ♛
        </text>
      ))}
      {step.checking && step.checking.value !== undefined && step.current && (
        <text
          x={col(step.current) * cell + cell / 2}
          y={step.checking.value * cell + cell / 2 + cell * 0.16}
          textAnchor="middle"
          fontSize={cell * 0.72}
          fill={step.checking.ok ? "var(--dv-viz-3)" : "var(--dv-danger-text)"}
          opacity={step.checking.ok ? 0.9 : 0.45}
          pointerEvents="none"
        >
          ♛
        </text>
      )}
    </svg>
  );
}

function MapBoard({ step, colors }: { step: CSPStep; colors: number }) {
  const W = 560;
  const H = 380;
  const colorOf = (v: number) => COLOR_HEX[v] ?? "#999";
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Australia constraint graph">
      {AUSTRALIA.adj.map(([a, b]) => {
        const na = AUSTRALIA.regions.find((r) => r.id === a)!;
        const nb = AUSTRALIA.regions.find((r) => r.id === b)!;
        const px = (x: number) => 40 + (x / 100) * (W - 80);
        const py = (y: number) => 40 + (y / 100) * (H - 80);
        return (
          <line key={`${a}-${b}`} x1={px(na.x)} y1={py(na.y)} x2={px(nb.x)} y2={py(nb.y)} stroke="var(--dv-border-strong)" strokeWidth="1.6" />
        );
      })}
      {AUSTRALIA.regions.map((r) => {
        const px = (x: number) => 40 + (x / 100) * (W - 80);
        const py = (y: number) => 40 + (y / 100) * (H - 80);
        const assigned = step.assignment[r.id];
        const dom = step.domains[r.id] ?? [];
        return (
          <g key={r.id}>
            {step.current === r.id && <circle cx={px(r.x)} cy={py(r.y)} r={34} fill="none" stroke="var(--dv-primary)" strokeWidth="1.6" className="dv-pulse" />}
            <circle
              cx={px(r.x)} cy={py(r.y)} r={27}
              fill={assigned !== undefined ? colorOf(assigned) : "var(--dv-surface)"}
              stroke={step.current === r.id ? "var(--dv-primary)" : "var(--dv-border-strong)"}
              strokeWidth="2"
              style={{ transition: "fill 200ms" }}
            />
            <text x={px(r.x)} y={py(r.y)} textAnchor="middle" dominantBaseline="middle" fontSize="13" className="font-mono font-bold" fill={assigned !== undefined ? "#fff" : "var(--dv-ink)"} pointerEvents="none">
              {r.id}
            </text>
            <text x={px(r.x)} y={py(r.y) + 40} textAnchor="middle" fontSize="10" className="font-mono" fill="var(--dv-ink-3)" pointerEvents="none">
              {assigned !== undefined ? ["red", "blue", "green", "gold"][assigned] : dom.length + " left"}
            </text>
          </g>
        );
      })}
      <text x={W / 2} y={H - 10} textAnchor="middle" fontSize="11" className="fill-[var(--dv-ink-3)] font-mono">
        {colors} colours available — adjacent regions must differ
      </text>
    </svg>
  );
}

function SudokuBoard({ step, givens }: { step: CSPStep; givens: Record<string, number> }) {
  const size = 320;
  const cell = size / 4;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto h-auto w-full max-w-[340px]" role="img" aria-label="Sudoku board">
      {Array.from({ length: 16 }).map((_, i) => {
        const r = Math.floor(i / 4);
        const c = i % 4;
        const id = `r${r + 1}c${c + 1}`;
        const val = step.assignment[id];
        const isFixed = givens[id] !== undefined && givens[id] === val;
        const dom = step.domains[id] ?? [];
        return (
          <g key={id}>
            <rect
              x={c * cell} y={r * cell} width={cell} height={cell}
              fill={step.current === id ? "color-mix(in srgb, var(--dv-viz-3) 16%, var(--dv-surface))" : "var(--dv-surface)"}
              stroke="var(--dv-border)"
              strokeWidth="1"
              style={{ transition: "fill 150ms" }}
            />
            {val !== undefined ? (
              <text
                x={c * cell + cell / 2} y={r * cell + cell / 2 + 5}
                textAnchor="middle" fontSize="19"
                className={cn("font-mono", isFixed ? "font-bold" : "")}
                fill="var(--dv-ink)"
                pointerEvents="none"
              >
                {val + 1}
              </text>
            ) : (
              <text
                x={c * cell + cell / 2} y={r * cell + cell / 2 + 3}
                textAnchor="middle" fontSize="8.5"
                className="font-mono"
                fill="var(--dv-ink-3)"
                pointerEvents="none"
              >
                {dom.map((d) => d + 1).join("")}
              </text>
            )}
          </g>
        );
      })}
      {/* block separators */}
      {[1, 2, 3].map((i) => (
        <line key={`h${i}`} x1="0" y1={i * cell} x2={size} y2={i * cell} stroke="var(--dv-border-strong)" strokeWidth={i % 2 === 0 ? 2.4 : 1} />
      ))}
      {[1, 2, 3].map((i) => (
        <line key={`v${i}`} x1={i * cell} y1="0" x2={i * cell} y2={size} stroke="var(--dv-border-strong)" strokeWidth={i % 2 === 0 ? 2.4 : 1} />
      ))}
    </svg>
  );
}

/* -------------------------------------------------- the 9×9 sudoku board */

function SudokuBoard9({ step, givens }: { step: CSPStep; givens: Record<string, number> }) {
  const size = 360;
  const cell = size / 9;
  const cells: Array<{ id: string; r: number; c: number }> = [];
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) cells.push({ id: `r${r + 1}c${c + 1}`, r, c });
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto h-auto w-full max-w-[380px]" role="img" aria-label="9×9 Sudoku board with live pencil marks">
      {cells.map(({ id, r, c }) => {
        const val = step.assignment[id];
        const isGiven = givens[id] !== undefined;
        const dom = step.domains[id] ?? [];
        const isCurrent = step.current === id;
        return (
          <g key={id}>
            <rect
              x={c * cell} y={r * cell} width={cell} height={cell}
              fill={isCurrent ? "color-mix(in srgb, var(--dv-viz-3) 18%, var(--dv-surface))" : isGiven ? "var(--dv-surface-inset)" : "var(--dv-surface)"}
              stroke="var(--dv-border-subtle)"
              strokeWidth="0.5"
              style={{ transition: "fill 150ms" }}
            />
            {val !== undefined ? (
              <text
                x={c * cell + cell / 2} y={r * cell + cell / 2 + 4.5}
                textAnchor="middle" fontSize={isGiven ? 15 : 16}
                className={cn("font-mono", isGiven ? "font-bold" : "")}
                fill="var(--dv-ink)"
                pointerEvents="none"
              >
                {val + 1}
              </text>
            ) : (
              dom.length > 0 && dom.length <= 9 && (
                <g pointerEvents="none">
                  {dom.map((d) => {
                    const px = c * cell + 3 + ((d - 1) % 3) * (cell - 6) / 3 + (cell - 6) / 6;
                    const py = r * cell + 3 + Math.floor((d - 1) / 3) * (cell - 6) / 3 + (cell - 6) / 6 + 3;
                    return (
                      <text
                        key={d}
                        x={px} y={py}
                        textAnchor="middle"
                        fontSize="8"
                        className="font-mono"
                        fill="var(--dv-ink-3)"
                        style={{ transition: "opacity 200ms" }}
                      >
                        {d + 1}
                      </text>
                    );
                  })}
                </g>
              )
            )}
          </g>
        );
      })}
      {/* block separators */}
      {[1, 2, 4, 5, 7, 8].map((i) => (
        <line key={`h${i}`} x1="0" y1={i * cell} x2={size} y2={i * cell} stroke="var(--dv-border)" strokeWidth="0.8" />
      ))}
      {[1, 2, 4, 5, 7, 8].map((i) => (
        <line key={`v${i}`} x1={i * cell} y1="0" x2={i * cell} y2={size} stroke="var(--dv-border)" strokeWidth="0.8" />
      ))}
      {[3, 6].map((i) => (
        <line key={`hb${i}`} x1="0" y1={i * cell} x2={size} y2={i * cell} stroke="var(--dv-border-strong)" strokeWidth="2" />
      ))}
      {[3, 6].map((i) => (
        <line key={`vb${i}`} x1={i * cell} y1="0" x2={i * cell} y2={size} stroke="var(--dv-border-strong)" strokeWidth="2" />
      ))}
    </svg>
  );
}

/* ----------------------------------------------- the constraint-graph board */

function ConstraintGraphBoard({ step, puzzle }: { step: CSPStep; puzzle: GraphPuzzle }) {
  const W = 560;
  const H = 420;
  const px = (x: number) => 60 + (x / 100) * (W - 120);
  const py = (y: number) => 60 + (y / 100) * (H - 160);
  const activeArc = step.arc;
  const nodesById = Object.fromEntries(puzzle.vars.map((v) => [v.id, v]));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Constraint graph with variables, domains and constraint arcs">
      <defs>
        <marker id="cg-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--dv-border-strong)" />
        </marker>
        <marker id="cg-arrow-hot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--dv-gold-400)" />
        </marker>
      </defs>
      {/* constraint arcs — curved, labelled, directed */}
      {puzzle.arcs.map((a, i) => {
        const u = nodesById[a.u];
        const v = nodesById[a.v];
        const x1 = px(u.x);
        const y1 = py(u.y);
        const x2 = px(v.x);
        const y2 = py(v.y);
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        // perpendicular offset for a gentle curve — alternating the side keeps
        // neighbouring arcs (and their labels) out of each other's way
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.hypot(dx, dy) || 1;
        const side = i % 2 === 0 ? 1 : -1;
        const bend = 26 + (i % 3) * 10;
        const ox = (-dy / len) * bend * side;
        const oy = (dx / len) * bend * side;
        const hot = activeArc && ((activeArc[0] === a.u && activeArc[1] === a.v) || (activeArc[0] === a.v && activeArc[1] === a.u));
        const revising = activeArc && activeArc[0] === a.u && activeArc[1] === a.v;
        return (
          <g key={`${a.u}-${a.v}`} style={{ transition: "opacity 160ms" }}>
            <path
              d={`M ${x1} ${y1} Q ${mx + ox} ${my + oy} ${x2} ${y2}`}
              fill="none"
              stroke={hot ? "var(--dv-gold-400)" : "var(--dv-border-strong)"}
              strokeWidth={hot ? 2.6 : 1.6}
              markerEnd={revising ? "url(#cg-arrow-hot)" : "url(#cg-arrow)"}
              strokeDasharray={revising ? "6 3" : undefined}
              opacity={activeArc && !hot ? 0.45 : 1}
              style={{ transition: "stroke 160ms, stroke-width 160ms, opacity 160ms" }}
            />
            <text
              x={mx + ox * 1.55 + (i % 2 === 0 ? -10 : 10)}
              y={my + oy * 1.55 + (i % 3 === 0 ? 4 : -4)}
              textAnchor="middle"
              fontSize="11"
              className={cn("font-mono font-semibold", hot ? "fill-[var(--dv-gold-400)]" : "fill-[var(--dv-ink-3)]")}
              pointerEvents="none"
              style={{ transition: "fill 160ms" }}
            >
              {a.u} {a.rel} {a.v}
            </text>
          </g>
        );
      })}
      {/* variables with live domains */}
      {puzzle.vars.map((n) => {
        const assigned = step.assignment[n.id];
        const dom = step.domains[n.id] ?? [];
        const isCurrent = step.current === n.id;
        const justRemoved = step.removed && step.arc && step.arc[0] === n.id ? step.removed : undefined;
        return (
          <g key={n.id}>
            {isCurrent && <circle cx={px(n.x)} cy={py(n.y)} r={32} fill="none" stroke="var(--dv-primary)" strokeWidth="1.8" className="dv-pulse" />}
            <circle
              cx={px(n.x)} cy={py(n.y)} r={25}
              fill={assigned !== undefined ? "var(--dv-viz-3)" : "var(--dv-surface)"}
              stroke={isCurrent ? "var(--dv-primary)" : "var(--dv-border-strong)"}
              strokeWidth="2"
              style={{ transition: "fill 200ms" }}
            />
            <text
              x={px(n.x)} y={py(n.y) + 1}
              textAnchor="middle" dominantBaseline="middle" fontSize="14"
              className="font-mono font-bold"
              fill={assigned !== undefined ? "#fff" : "var(--dv-ink)"}
              pointerEvents="none"
            >
              {assigned !== undefined ? `${n.id}=${assigned}` : n.id}
            </text>
            {/* the live domain, as chips below the node */}
            <g>
              {dom.length > 0 ? (
                dom.map((d, i) => (
                  <g key={d}>
                    <rect
                      x={px(n.x) - (dom.length * 15) / 2 + i * 15}
                      y={py(n.y) + 30}
                      width="13" height="16" rx="3"
                      fill="var(--dv-surface)"
                      stroke="var(--dv-border)"
                      strokeWidth="1"
                      style={{ transition: "opacity 200ms" }}
                    />
                    <text
                      x={px(n.x) - (dom.length * 15) / 2 + i * 15 + 6.5}
                      y={py(n.y) + 41}
                      textAnchor="middle" fontSize="10"
                      className="font-mono"
                      fill="var(--dv-ink-2)"
                      pointerEvents="none"
                    >
                      {d}
                    </text>
                  </g>
                ))
              ) : (
                <text x={px(n.x)} y={py(n.y) + 40} textAnchor="middle" fontSize="10" className="font-mono" fill="var(--dv-danger-text)">
                  ∅ wiped
                </text>
              )}
            </g>
            {justRemoved && justRemoved.length > 0 && (
              <text
                x={px(n.x)} y={py(n.y) - 32}
                textAnchor="middle" fontSize="10.5"
                className="font-mono font-semibold"
                fill="var(--dv-danger-text)"
                pointerEvents="none"
              >
                −{justRemoved.join(", ")}
              </text>
            )}
          </g>
        );
      })}
      <text x={W / 2} y={H - 10} textAnchor="middle" fontSize="11" className="fill-[var(--dv-ink-3)] font-mono">
        each node is a variable · chips are its live domain · labelled arcs are the constraints
      </text>
    </svg>
  );
}
