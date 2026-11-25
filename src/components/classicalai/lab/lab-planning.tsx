"use client";

/**
 * LAB 7 — Automated Planning Lab: a real STRIPS blocks world. States are
 * predicate sets; the four operators (pickup / putdown / stack / unstack)
 * carry genuine preconditions and add/delete effects. Progression search
 * (BFS, or A* with a goal-count heuristic) runs to completion and the trace
 * continues straight into plan playback — every step carries the state it
 * describes, so the canvas always shows a real state of the run.
 */
import { useEffect, useMemo, useState } from "react";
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

/* ------------------------------------------------------ STRIPS machinery */

type Pred = string; // "On(A,B)", "OnTable(A)", "Clear(A)", "Holding(A)", "ArmEmpty"
type State = string[];

interface Action {
  name: string;
  pre: Pred[];
  add: Pred[];
  del: Pred[];
}

const BLOCKS = ["A", "B", "C"];

function actionsFor(blocks: string[]): Action[] {
  const out: Action[] = [];
  for (const x of blocks) {
    out.push({
      name: `pickup(${x})`,
      pre: [`OnTable(${x})`, `Clear(${x})`, "ArmEmpty"],
      add: [`Holding(${x})`],
      del: [`OnTable(${x})`, "ArmEmpty"],
    });
    out.push({
      name: `putdown(${x})`,
      pre: [`Holding(${x})`],
      add: [`OnTable(${x})`, `Clear(${x})`, "ArmEmpty"],
      del: [`Holding(${x})`],
    });
    for (const y of blocks) {
      if (x === y) continue;
      out.push({
        name: `stack(${x},${y})`,
        pre: [`Holding(${x})`, `Clear(${y})`],
        add: [`On(${x},${y})`, `Clear(${x})`, "ArmEmpty"],
        del: [`Holding(${x})`, `Clear(${y})`],
      });
      out.push({
        name: `unstack(${x},${y})`,
        pre: [`On(${x},${y})`, `Clear(${x})`, "ArmEmpty"],
        add: [`Holding(${x})`, `Clear(${y})`],
        del: [`On(${x},${y})`, `Clear(${x})`, "ArmEmpty"],
      });
    }
  }
  return out;
}

function applyAction(state: State, a: Action): State {
  const s = new Set(state);
  a.del.forEach((d) => s.delete(d));
  a.add.forEach((p) => s.add(p));
  return [...s].sort();
}

function applicable(state: State, a: Action): boolean {
  const s = new Set(state);
  return a.pre.every((p) => s.has(p));
}

function goalCount(state: State, goal: Pred[]): number {
  const s = new Set(state);
  return goal.filter((g) => !s.has(g)).length;
}

const satisfies = (state: State, goal: Pred[]) => goalCount(state, goal) === 0;

/* ------------------------------------------------------------- presets */

interface PlanPreset {
  id: string;
  name: string;
  blurb: string;
  init: State;
  goal: Pred[];
}

export const PRESETS: PlanPreset[] = [
  {
    id: "tower",
    name: "Build a tower",
    blurb: "All three blocks on the table — build the tower A-B-C (B on A, C on B). The 4-action optimum.",
    init: ["ArmEmpty", "Clear(A)", "Clear(B)", "Clear(C)", "OnTable(A)", "OnTable(B)", "OnTable(C)"],
    goal: ["On(B,A)", "On(C,B)"],
  },
  {
    id: "sussman",
    name: "The Sussman anomaly",
    blurb: "A on B on the table, C aside. Goal: B on C and A on B. The classic where greedy subgoal order fails — the optimum must momentarily UNDO progress.",
    init: ["ArmEmpty", "On(A,B)", "OnTable(B)", "OnTable(C)", "Clear(A)", "Clear(C)"],
    goal: ["On(B,C)", "On(A,B)"],
  },
  {
    id: "shuffle",
    name: "Shuffle two towers",
    blurb: "Start with the tower A-B-C; end with its mirror C-B-A. Six actions of honest demolition and rebuild.",
    init: ["ArmEmpty", "OnTable(A)", "On(B,A)", "On(C,B)", "Clear(C)"],
    goal: ["On(B,C)", "On(A,B)"],
  },
];

/* ------------------------------------------------------------ the run */

interface PlanStep {
  note: string;
  line: number;
  phase: string;
  state: State;
  frontier?: string[][];
  planSoFar?: string[];
  expanded?: number;
  actionApplied?: string;
  done?: boolean;
}

interface PlanRun {
  steps: PlanStep[];
  plan: string[];
  expanded: number;
  found: boolean;
  planStates: State[];
}

export function searchPlan(init: State, goal: Pred[], useAStar: boolean): PlanRun {
  const actions = actionsFor(BLOCKS);
  const steps: PlanStep[] = [];
  const visited = new Set<string>();
  const frontier: Array<{ state: State; path: string[]; f: number }> = [
    { state: [...init].sort(), path: [], f: goalCount(init, goal) },
  ];
  let expanded = 0;
  let plan: string[] | null = null;

  const snap = (note: string, line: number, phase: string, extra?: Partial<PlanStep>) =>
    steps.push({
      note,
      line,
      phase,
      state: extra?.state ?? (frontier[0]?.state ?? [...init].sort()),
      frontier: frontier.map((f) => f.state),
      planSoFar: frontier[0]?.path ?? [],
      expanded,
      ...extra,
    });

  snap(
    `Initial state: ${init.length} facts (${init.join(", ")}). Goal: ${goal.join(" ∧ ")}. ${
      useAStar ? "A* with the goal-count heuristic" : "Breadth-first search"
    } explores states forward, one operator application at a time.`,
    0,
    "initialise",
    { state: [...init].sort() }
  );

  let guard = 0;
  while (frontier.length > 0 && guard++ < 4000) {
    frontier.sort((a, b) => (useAStar ? a.f - b.f : a.path.length - b.path.length) || a.state.join().localeCompare(b.state.join()));
    const node = frontier.shift()!;
    const key = node.state.join();
    if (visited.has(key)) continue;
    visited.add(key);
    expanded += 1;

    if (satisfies(node.state, goal)) {
      plan = node.path;
      snap(
        `Goal reached after ${plan.length} action${plan.length === 1 ? "" : "s"} and ${expanded} state expansions. The plan: ${plan.join(" → ")}.`,
        2,
        "solved",
        { state: node.state, planSoFar: plan, done: true }
      );
      break;
    }

    const apps = actions.filter((a) => applicable(node.state, a));
    snap(
      `Expand state ${expanded}: ${node.state.length} facts. ${apps.length} of ${actions.length} operators applicable${
        node.path.length > 0 ? ` (arrived via ${node.path[node.path.length - 1]})` : ""
      }.`,
      3,
      "expand",
      { state: node.state, planSoFar: node.path }
    );

    let newOnes = 0;
    for (const a of apps) {
      const ns = applyAction(node.state, a);
      if (visited.has(ns.join())) continue;
      if (frontier.some((f) => f.state.join() === ns.join())) continue;
      frontier.push({
        state: ns,
        path: [...node.path, a.name],
        f: node.path.length + 1 + goalCount(ns, goal),
      });
      newOnes += 1;
    }
    if (apps.length > 0) {
      snap(
        `${apps.map((a) => a.name).join(", ")} → ${newOnes} new state${newOnes === 1 ? "" : "s"} on the frontier (now ${frontier.length}).`,
        5,
        "generate",
        { state: node.state }
      );
    }
  }

  const planStates: State[] = [];
  if (plan) {
    let cur = [...init].sort();
    planStates.push(cur);
    for (const aName of plan) {
      const a = actions.find((x) => x.name === aName)!;
      cur = applyAction(cur, a);
      planStates.push(cur);
    }
    // playback steps
    for (let i = 0; i < plan.length; i++) {
      const a = actions.find((x) => x.name === plan[i])!;
      steps.push({
        note: `EXECUTE step ${i + 1}: ${a.name} — preconditions ${a.pre.join(", ")} hold; effects delete {${a.del.join(", ")|| "∅"}} and add {${a.add.join(", ")}}.`,
        line: 7,
        phase: "execute",
        state: planStates[i + 1],
        planSoFar: plan.slice(0, i + 1),
        actionApplied: a.name,
        expanded,
        done: i === plan.length - 1,
      });
    }
  } else {
    snap("The search exhausted every reachable state — no plan exists for this goal.", 1, "fail", { done: true });
  }

  return { steps, plan: plan ?? [], expanded, found: plan !== null, planStates };
}

/* --------------------------------------------------------------- the lab */

export function PlanningLab() {
  const [presetId, setPresetId] = useState("sussman");
  const [useAStar, setUseAStar] = useState(false);
  const [view, setView] = useState<"search" | "graph">("search");
  const preset = PRESETS.find((p) => p.id === presetId)!;
  const [init, setInit] = useState<State>(preset.init);
  const [goal, setGoal] = useState<Pred[]>(preset.goal);

  useEffect(() => {
    setInit(preset.init);
    setGoal(preset.goal);
  }, [preset]);

  const run = useMemo(() => searchPlan(init, goal, useAStar), [init, goal, useAStar]);
  const other = useMemo(() => searchPlan(init, goal, !useAStar), [init, goal, useAStar]);
  const graphRun = useMemo(() => buildPlanningGraph(init, goal, 6), [init, goal]);
  const stepper = useStepper(run.steps);
  const step = stepper.step;

  const goalPalette = useMemo(() => {
    const preds: string[] = [];
    for (const x of BLOCKS) preds.push(`OnTable(${x})`);
    for (const x of BLOCKS) for (const y of BLOCKS) if (x !== y) preds.push(`On(${x},${y})`);
    return preds;
  }, []);

  const factsPalette = useMemo(() => {
    const preds = new Set<string>(["ArmEmpty"]);
    for (const x of BLOCKS) {
      preds.add(`OnTable(${x})`);
      preds.add(`Clear(${x})`);
    }
    for (const x of BLOCKS) for (const y of BLOCKS) if (x !== y) preds.add(`On(${x},${y})`);
    return [...preds];
  }, []);

  const toggle = (arr: string[], set: (v: string[]) => void, item: string) =>
    set(arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item]);

  const insights = useMemo(() => {
    const items: string[] = [];
    items.push(
      `The found plan uses ${run.plan.length} actions; the ${useAStar ? "BFS" : "A* (goal-count)"} alternative expands ${other.expanded} states against this run's ${run.expanded}. Both are optimal in plan length here — breadth-first by construction, A* because goal-count is admissible in this domain (each action adds at most one goal fact).`
    );
    if (presetId === "sussman") {
      items.push(
        "The Sussman anomaly's lesson: the optimal plan unstacks A from B even though A-on-B is PART OF THE GOAL — achieving subgoals greedily (B onto C first) forces a longer plan. Planning is global, not greedy."
      );
    }
    items.push(
      "Each state in the trace is a full predicate set — hover the state panel and compare states before/after an operator: STRIPS effects are exactly the add/delete deltas you see."
    );
    items.push(
      `The search explored ${run.expanded} states; the blocks world with three blocks has only a few dozen reachable configurations. Growth is combinatorial in the number of blocks — which is why real planners never search blindly: heuristics (Part E, e-04) relax the problem first.`
    );
    if (graphRun.goalLevel !== null) {
      items.push(
        `The planning graph agrees: its goal level is ${graphRun.goalLevel}, and Graphplan's theorem makes that the length of the shortest serial plan — the same ${run.plan.length} the search returned (switch to the Planning graph view to watch the levels grow).`
      );
    }
    return items;
  }, [run, other, useAStar, presetId, graphRun]);

  return (
    <LabFrame
      kicker="Laboratory 07 · automated planning"
      title="Automated Planning Lab"
      description="A genuine STRIPS system: states as predicate sets, operators with preconditions and add/delete effects. Two views: forward (progression) search that finds the plan and plays it back action by action — or Graphplan's leveled planning graph, where action layers, no-ops and mutex propagation decide the shortest plan before any search runs. Pick a problem — including the Sussman anomaly, where the optimal plan must undo apparent progress."
      aside={
        <>
          <Panel title="Problem">
            <ChipRow>
              {PRESETS.map((p) => (
                <Chip key={p.id} active={presetId === p.id} onClick={() => setPresetId(p.id)} hue="var(--dv-viz-3)">
                  {p.name}
                </Chip>
              ))}
            </ChipRow>
            <p className="t-caption mt-2">{preset.blurb}</p>
            <ChipRow className="mt-3">
              <Chip active={view === "search"} onClick={() => setView("search")} hue="var(--dv-primary)">
                Progression search
              </Chip>
              <Chip active={view === "graph"} onClick={() => setView("graph")} hue="var(--dv-primary)">
                Planning graph
              </Chip>
            </ChipRow>
            {view === "search" && (
              <ChipRow className="mt-2">
                <Chip active={useAStar} onClick={() => setUseAStar(!useAStar)} hue="var(--dv-viz-3)">
                  {useAStar ? "A* (goal-count heuristic)" : "Breadth-first search"}
                </Chip>
              </ChipRow>
            )}
          </Panel>

          <Panel title="Initial state — toggle facts">
            <div className="flex flex-wrap gap-1.5">
              {factsPalette.map((f) => (
                <Chip key={f} active={init.includes(f)} onClick={() => toggle(init, setInit, f)} hue="var(--dv-success-text)">
                  {f}
                </Chip>
              ))}
            </div>
          </Panel>

          <Panel title="Goal — toggle predicates">
            <div className="flex flex-wrap gap-1.5">
              {goalPalette.map((g) => (
                <Chip key={g} active={goal.includes(g)} onClick={() => toggle(goal, setGoal, g)} hue="var(--dv-viz-3)">
                  {g}
                </Chip>
              ))}
            </div>
            <p className="t-caption mt-2">The plan must reach a state where every goal predicate holds.</p>
          </Panel>

          <Panel title="Results">
            {view === "graph" ? (
              <div className="grid grid-cols-2 gap-2">
                <Stat label="goal level" value={graphRun.goalLevel ?? "unreachable"} tone={graphRun.goalLevel !== null ? "var(--dv-success-text)" : "var(--dv-danger-text)"} />
                <Stat label="graph levels" value={graphRun.layers.length - 1} />
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                <Stat label="plan length" value={run.found ? run.plan.length : "—"} />
                <Stat label="states expanded" value={run.expanded} />
                <Stat label={useAStar ? "BFS expands" : "A* expands"} value={other.expanded} />
              </div>
            )}
            {view === "search" && run.found && (
              <ol className="mt-3 space-y-1">
                {run.plan.map((p, i) => (
                  <li
                    key={i}
                    className={cn(
                      "rounded-md px-2 py-1 font-mono text-[11px]",
                      step.planSoFar?.includes(p) && step.planSoFar?.length === i + 1
                        ? "bg-[color-mix(in_srgb,var(--dv-viz-3)_16%,transparent)] text-viz-3"
                        : "bg-surface-subtle text-ink-2"
                    )}
                  >
                    {i + 1}. {p}
                  </li>
                ))}
              </ol>
            )}
          </Panel>
        </>
      }
    >
      {view === "graph" ? (
        <PlanningGraphView init={init} goal={goal} />
      ) : (
        <>
          <Canvas>
            <BlocksWorld state={step.state} action={step.actionApplied} goal={goal} />
          </Canvas>

          <StepNarration step={step} />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Panel title="Execution">
              <ExecutionControls stepper={stepper} countLabel="step" />
              <div className="mt-3 space-y-1">
                <p className="dv-kicker">State — {step.state.length} facts</p>
                <div className="flex flex-wrap gap-1">
                  {step.state.map((s) => (
                    <span
                      key={s}
                      className={cn(
                        "rounded px-1.5 py-0.5 font-mono text-[11px]",
                        goal.includes(s) ? "bg-success-bg text-success-text" : "bg-surface-subtle text-ink-2"
                      )}
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </Panel>
            <Panel title="Progression search, line by line">
              <Pseudocode
                lines={[
                  { text: "frontier ← {initial state}", indent: 0 },
                  { text: "while frontier not empty:", indent: 0 },
                  { text: "s ← best of frontier   // BFS: shallowest; A*: g + h", indent: 1, tone: "key" },
                  { text: "if s satisfies goal: return path to s", indent: 1 },
                  { text: "for each operator a applicable in s:", indent: 1 },
                  { text: "s' ← (s − del(a)) ∪ add(a)   // STRIPS successor", indent: 2, tone: "key" },
                  { text: "if s' unseen: add s' with path + [a]", indent: 2 },
                  { text: "execute plan: apply actions in order", indent: 0 },
                ]}
                active={step.line}
              />
            </Panel>
          </div>

          <Insights items={insights} />
        </>
      )}
    </LabFrame>
  );
}

/* ------------------------------------------------------ the visual world */

function BlocksWorld({ state, action, goal }: { state: State; action?: string; goal: Pred[] }) {
  const W = 720;
  const H = 300;
  const s = new Set(state);
  const holding = BLOCKS.find((b) => s.has(`Holding(${b})`));
  // build stacks from On
  const onPairs = BLOCKS.flatMap((x) => BLOCKS.filter((y) => x !== y && s.has(`On(${x},${y})`)).map((y) => [x, y] as const));
  const onTable = BLOCKS.filter((b) => s.has(`OnTable(${b})`));
  const tops = new Set<string>(onTable);
  for (const [x] of onPairs) tops.add(x);
  // each top-of-stack block on table roots a column
  const columns: string[][] = onTable.map((root) => {
    const stack = [root];
    for (;;) {
      const next = onPairs.find(([x, y]) => y === stack[stack.length - 1])?.[0];
      if (!next) break;
      stack.push(next);
    }
    return stack;
  });
  const bw = 84;
  const gap = 26;
  const totalW = columns.length * bw + Math.max(0, columns.length - 1) * gap;
  const x0 = (W - totalW) / 2;
  const tableY = 250;
  const blockH = 46;

  const blockX = (col: number) => x0 + col * (bw + gap);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Blocks world state">
      {/* goal banner */}
      <text x={W / 2} y={24} textAnchor="middle" fontSize="12" className="fill-[var(--dv-ink-2)] font-mono">
        goal: {goal.join(" ∧ ")}
      </text>
      {/* the arm */}
      <g style={{ transition: "transform 250ms" }}>
        <rect x={W / 2 - 58} y={44} width="116" height="10" rx="4" fill="var(--dv-surface-inset)" stroke="var(--dv-border-strong)" />
        <line x1={W / 2} y1={54} x2={W / 2} y2={holding ? 92 : 78} stroke="var(--dv-border-strong)" strokeWidth="3" />
        {holding ? (
          <>
            <rect
              x={W / 2 - bw / 2}
              y={92}
              width={bw}
              height={blockH}
              rx={5}
              fill="var(--dv-viz-3)"
              stroke="var(--dv-border-strong)"
              strokeWidth="1.5"
            />
            <text x={W / 2} y={92 + blockH / 2 + 1} textAnchor="middle" dominantBaseline="middle" fontSize="17" className="font-mono font-bold" fill="#fff" pointerEvents="none">
              {holding}
            </text>
            <text x={W / 2} y={66} textAnchor="middle" fontSize="10" className="fill-[var(--dv-ink-3)] font-mono">
              holding
            </text>
          </>
        ) : (
          <text x={W / 2} y={72} textAnchor="middle" fontSize="10" className="fill-[var(--dv-ink-3)] font-mono">
            arm empty
          </text>
        )}
      </g>
      {/* table */}
      <rect x={x0 - 18} y={tableY} width={totalW + 36} height="10" rx="4" fill="var(--dv-surface-inset)" stroke="var(--dv-border-strong)" />
      <text x={x0 - 18} y={tableY + 26} fontSize="10" className="fill-[var(--dv-ink-3)] font-mono">
        table
      </text>
      {/* columns */}
      {columns.map((stack, ci) =>
        stack.map((b, bi) => {
          const x = blockX(ci);
          const y = tableY - (stack.length - bi) * blockH - 2;
          const inGoal = goal.some((g) => g === `On(${b},${stack[bi - 1] ?? ""})` && bi > 0) || (bi === 0 && goal.includes(`OnTable(${b})`));
          return (
            <g key={b} style={{ transition: "all 220ms" }}>
              <rect
                x={x}
                y={y}
                width={bw}
                height={blockH}
                rx={5}
                fill={s.has(`Clear(${b})`) ? "color-mix(in srgb, var(--dv-primary) 24%, var(--dv-surface))" : "var(--dv-surface)"}
                stroke={inGoal ? "var(--dv-success-text)" : "var(--dv-border-strong)"}
                strokeWidth={inGoal ? 2.4 : 1.5}
              />
              <text x={x + bw / 2} y={y + blockH / 2 + 1} textAnchor="middle" dominantBaseline="middle" fontSize="18" className="font-mono font-bold" fill="var(--dv-ink)" pointerEvents="none">
                {b}
              </text>
              {s.has(`Clear(${b})`) && bi === stack.length - 1 && (
                <text x={x + bw / 2} y={y - 5} textAnchor="middle" fontSize="8" className="fill-[var(--dv-success-text)] font-mono" pointerEvents="none">
                  clear
                </text>
              )}
            </g>
          );
        })
      )}
      {action && (
        <text x={W / 2} y={H - 12} textAnchor="middle" fontSize="12.5" className="fill-[var(--dv-viz-3)] font-mono font-semibold">
          {action}
        </text>
      )}
    </svg>
  );
}

/* ------------------------------------------------------- planning graphs */

/** Graphplan's leveled graph: alternating proposition and action layers with
 *  mutual-exclusion propagation. No-ops (persistence actions) keep every
 *  reachable fact alive across levels; real actions come from the same STRIPS
 *  operator set as the progression search. Everything below is computed — the
 *  mutex relations especially, via the three classical conditions. */

export interface PGAction {
  name: string;
  pre: Pred[];
  add: Pred[];
  del: Pred[];
  noop: boolean;
}

export interface PGLayer {
  /** proposition layer P_i */
  props: Pred[];
  /** action layer A_i (real + no-ops), when built */
  actions?: PGAction[];
  /** action mutex pairs (names) at A_i */
  actionMutex?: Array<[string, string]>;
  /** proposition mutex pairs at P_i (undefined until computed) */
  propMutex?: Array<[string, string]>;
}

export interface PGStep {
  note: string;
  line: number;
  phase: string;
  layers: PGLayer[];
  focus?: { level: number; kind: "props" | "actions" | "amutex" | "pmutex" };
  goalLevel?: number | null;
  leveledOff?: boolean;
  done?: boolean;
}

function actionsMutex(a: PGAction, b: PGAction, prevPropMutex?: Set<string>): boolean {
  // inconsistent effects: one adds what the other deletes (no-op counts: its prop is an effect it keeps)
  const aAdds = new Set(a.add);
  const bAdds = new Set(b.add);
  if (a.del.some((d) => bAdds.has(d)) || b.del.some((d) => aAdds.has(d))) return true;
  // interference: one deletes a precondition of the other
  const aPre = new Set(a.pre);
  const bPre = new Set(b.pre);
  if (a.del.some((d) => bPre.has(d)) || b.del.some((d) => aPre.has(d))) return true;
  // competing needs: a precondition of a and a precondition of b are mutex at
  // the proposition level the actions read from
  if (prevPropMutex) {
    for (const p of a.pre) {
      for (const q of b.pre) {
        if (p !== q && (prevPropMutex.has(`${p}|${q}`) || prevPropMutex.has(`${q}|${p}`))) return true;
      }
    }
  }
  return false;
}

export function buildPlanningGraph(init: State, goal: Pred[], maxLevels = 6): { steps: PGStep[]; layers: PGLayer[]; goalLevel: number | null; leveledOff: boolean; plan: string[][] | null } {
  const real = actionsFor(BLOCKS);
  const steps: PGStep[] = [];
  const layers: PGLayer[] = [{ props: [...init].sort(), propMutex: [] }];

  const snap = (note: string, line: number, phase: string, focus: PGStep["focus"], extra?: Partial<PGStep>) =>
    steps.push({ note, line, phase, layers: layers.map((l) => ({ ...l, actions: l.actions?.map((a) => ({ ...a })), actionMutex: l.actionMutex?.map((p) => [...p] as [string, string]), propMutex: l.propMutex?.map((p) => [...p] as [string, string]) })), focus, ...extra });

  snap(
    `Level 0 is the initial state itself: P0 = {${init.join(", ")}}. The graph grows to the right — each action layer sits between two proposition layers, and mutex links record what cannot coexist.`,
    0,
    "level",
    { level: 0, kind: "props" }
  );

  let goalLevel: number | null = null;
  let leveledOff = false;
  let extracted: string[][] | null = null;

  for (let i = 0; i < maxLevels; i++) {
    const layer = layers[i];
    const preSet = new Set(layer.props);
    const acts: PGAction[] = real
      .filter((a) => a.pre.every((p) => preSet.has(p)))
      .map((a) => ({ ...a, noop: false }));
    const noops: PGAction[] = layer.props.map((p) => ({ name: `noop(${p})`, pre: [p], add: [p], del: [], noop: true }));
    layer.actions = [...noops, ...acts];
    layer.actionMutex = [];
    snap(
      `Action layer A${i}: ${acts.length} real operator${acts.length === 1 ? "" : "s"} applicable in P${i} (${acts.map((a) => a.name).join(", ") || "none"}) plus ${noops.length} no-ops — one per fact, keeping it alive into the next level.`,
      1,
      "actions",
      { level: i, kind: "actions" }
    );

    // action mutexes
    const am: Array<[string, string]> = [];
    const prevPropMutex = new Set((layer.propMutex ?? []).flatMap(([m, n]) => [`${m}|${n}`, `${n}|${m}`]));
    for (let x = 0; x < layer.actions.length; x++) {
      for (let y = x + 1; y < layer.actions.length; y++) {
        if (actionsMutex(layer.actions[x], layer.actions[y], prevPropMutex)) {
          am.push([layer.actions[x].name, layer.actions[y].name]);
        }
      }
    }
    layer.actionMutex = am;
    const sample = am.slice(0, 3).map(([a, b]) => `${a} ⊗ ${b}`).join("; ");
    snap(
      `Mutex links in A${i}: ${am.length} pair${am.length === 1 ? "" : "s"}. ${am.length > 0 ? `For example ${sample}${am.length > 3 ? " …" : ""} — inconsistent effects, interference, or competing needs (their own preconditions are mutex at P${i}).` : "No pair conflicts — every action here can sit side by side."}`,
      2,
      "amutex",
      { level: i, kind: "amutex" }
    );

    // next proposition layer
    const next = new Set<string>();
    for (const a of layer.actions) a.add.forEach((p) => next.add(p));
    const nextProps = [...next].sort();
    // prop mutexes: p and q are mutex when ALL achiever pairs are mutex
    const achievers = (p: string) => layer.actions!.filter((a) => a.add.includes(p));
    const pm: Array<[string, string]> = [];
    for (let x = 0; x < nextProps.length; x++) {
      for (let y = x + 1; y < nextProps.length; y++) {
        const p = nextProps[x];
        const q = nextProps[y];
        const ap = achievers(p);
        const aq = achievers(q);
        // mutex iff EVERY distinct achiever pair conflicts — a shared achiever
        // (a === b) makes the two facts jointly satisfiable, not mutex
        const allMutex =
          ap.length > 0 &&
          aq.length > 0 &&
          ap.every((a) =>
            aq.every((b) => a !== b && (layer.actionMutex ?? []).some(([m, n]) => (m === a.name && n === b.name) || (m === b.name && n === a.name)))
          );
        if (allMutex) pm.push([p, q]);
      }
    }
    const newLayer: PGLayer = { props: nextProps, propMutex: pm };
    layers.push(newLayer);
    const goalThere = goal.every((g) => next.has(g));
    const goalMutex = goal.some((g1, ix) => goal.slice(ix + 1).some((g2) => pm.some(([m, n]) => (m === g1 && n === g2) || (m === g2 && n === g1))));
    const prev = layers[i];
    snap(
      `Proposition layer P${i + 1}: ${nextProps.length} facts — every add-effect of A${i}, no-ops included. ${pm.length} prop mutex pair${pm.length === 1 ? "" : "s"} propagated.${goalThere ? (goalMutex ? " All goal facts are present — but still pairwise mutex: the goals cannot be achieved this early." : " All goal facts are present and non-mutex — time to ATTEMPT extraction.") : " Goal facts not all present yet."}`,
      3,
      goalThere && !goalMutex ? "goal" : "props",
      { level: i + 1, kind: "pmutex" }
    );
    if (goalThere && !goalMutex) {
      // the trigger fired: run the genuine backward extraction with backtracking
      const plan = extractPlan(layers, goal, i + 1);
      if (plan) {
        goalLevel = i + 1;
        snap(
          `Extraction SUCCEEDS at level ${goalLevel}. Walking backwards from the goal, scheduling one non-mutex achiever set per level, Graphplan assembles a ${plan.length}-level plan without ever searching the state space: ${plan
            .map((lvl, k) => `L${k + 1}: [${lvl.join(", ")}]`)
            .join("  ")}. This is the shortest parallel plan — no level can be dropped.`,
          4,
          "done",
          { level: goalLevel, kind: "props" },
          { goalLevel, done: true }
        );
        extracted = plan;
        break;
      }
      snap(
        `Extraction FAILED at level ${i + 1}: although the goals are pairwise non-mutex here, their achievers cannot be jointly scheduled into non-mutex action sets at every level down to P0 (the backtracking search proved it). The graph grows one more level and the attempt will be retried — the trigger condition is necessary, not sufficient.`,
        4,
        "retry",
        { level: i + 1, kind: "pmutex" }
      );
    }
    // level-off test: no new props AND no mutex relaxation (mutexes only
    // ever relax as levels grow — the graph is not finished until both stall)
    const sameProps =
      nextProps.length === prev.props.length && nextProps.every((p) => preSet.has(p));
    const pmKey = (set: Array<[string, string]>) => set.map(([m, n]) => (m < n ? `${m}|${n}` : `${n}|${m}`)).sort().join(";");
    const noGrowth = sameProps && pmKey(prev.propMutex ?? []) === pmKey(pm);
    // level-off proves impossibility only when the goal trigger is NOT active:
    // non-mutex goals on a leveled graph still need depth for their schedule,
    // so the graph keeps growing (one action layer per serial step) until the
    // extraction succeeds — Graphplan's real termination argument.
    if (noGrowth && i >= 1 && !(goalThere && !goalMutex)) {
      leveledOff = true;
      snap(
        `P${i + 1} = P${i} with no mutex left to relax, and the goal can never even trigger extraction here${
          goalMutex ? " — the goal facts are forever mutex: no sequence of actions can make them coexist" : " — the goal facts never all appear"
        }. No plan exists, and the graph proves it without any search.`,
        4,
        "done",
        { level: i + 1, kind: "props" },
        { goalLevel: null, leveledOff: true, done: true }
      );
      break;
    }
  }

  if (goalLevel === null && !leveledOff) {
    snap(`Stopped after ${maxLevels} levels for display — the goal had not surfaced yet.`, 4, "done", undefined, { goalLevel: null, done: true });
  }

  return { steps, layers, goalLevel, leveledOff, plan: extracted };
}

/** Graphplan's backward extraction: a memoised backtracking search over goal
 *  sets. Returns the plan as per-level action lists, or null if no schedule
 *  exists down to P0. This is the piece that makes the goal level exact. */
export function extractPlan(layers: PGLayer[], goal: Pred[], fromLevel: number): string[][] | null {
  const failed = new Set<string>();
  function go(g: Pred[], level: number): string[][] | null {
    if (level === 0) {
      const p0 = new Set(layers[0].props);
      return g.every((p) => p0.has(p)) ? [] : null;
    }
    const key = `${level}|${[...g].sort().join(",")}`;
    if (failed.has(key)) return null;
    const acts = layers[level - 1].actions ?? [];
    const amutex = new Set((layers[level - 1].actionMutex ?? []).flatMap(([m, n]) => [`${m}|${n}`, `${n}|${m}`]));
    const cands = g.map((p) => acts.filter((a) => a.add.includes(p)));
    if (cands.some((cs) => cs.length === 0)) {
      failed.add(key);
      return null;
    }
    const chosen: PGAction[] = [];
    function pick(k: number): string[][] | null {
      if (k === g.length) {
        const uniq = [...new Map(chosen.map((a) => [a.name, a])).values()];
        for (let i = 0; i < uniq.length; i++) {
          for (let j = i + 1; j < uniq.length; j++) {
            if (amutex.has(`${uniq[i].name}|${uniq[j].name}`)) return null;
          }
        }
        const adds = new Set(uniq.flatMap((a) => a.add));
        const nextG = [...new Set([...g.filter((p) => !adds.has(p)), ...uniq.flatMap((a) => a.pre)])];
        // the subgoal set must be a non-mutex set at P_{level-1}
        const pm = new Set((layers[level - 1].propMutex ?? []).flatMap(([m, n]) => [`${m}|${n}`, `${n}|${m}`]));
        for (let i = 0; i < nextG.length; i++) {
          for (let j = i + 1; j < nextG.length; j++) {
            if (pm.has(`${nextG[i]}|${nextG[j]}`)) return null;
          }
        }
        const rest = go(nextG, level - 1);
        if (rest) return [...rest, uniq.map((a) => a.name)];
        return null;
      }
      for (const a of cands[k]) {
        chosen.push(a);
        const r = pick(k + 1);
        chosen.pop();
        if (r) return r;
      }
      return null;
    }
    const r = pick(0);
    if (!r) failed.add(key);
    return r;
  }
  return go(goal, fromLevel);
}

/* --------------------------------------------------- the planning graph lab */

function PlanningGraphView({ init, goal }: { init: State; goal: Pred[] }) {
  const graph = useMemo(() => buildPlanningGraph(init, goal, 6), [init, goal]);
  const stepper = useStepper(graph.steps);
  const step = stepper.step;

  // stable proposition ordering across levels
  const universe = useMemo(() => {
    const s = new Set<string>();
    for (const l of graph.layers) l.props.forEach((p) => s.add(p));
    return [...s].sort();
  }, [graph.layers]);
  const py = (p: string) => 44 + universe.indexOf(p) * 24;

  const builtLayers = step.layers;
  const nCols = builtLayers.length;
  const W = 80 + nCols * 186;
  // the tallest action column needs room too: 34px per real action row
  const maxRealActions = Math.max(0, ...builtLayers.map((l) => (l.actions ?? []).filter((a) => !a.noop).length));
  const H = Math.max(64 + universe.length * 24, 92 + maxRealActions * 34);

  return (
    <>
      <Canvas>
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Planning graph with proposition and action layers">
          {builtLayers.map((layer, i) => {
            const px = 80 + i * 176;
            const isGoalLevel = step.goalLevel === i;
            const focused = step.focus?.level === i && (step.focus?.kind === "props" || step.focus?.kind === "pmutex");
            return (
              <g key={`p${i}`}>
                <text
                  x={px}
                  y={28}
                  textAnchor="middle"
                  fontSize="11"
                  className={cn("font-mono font-semibold", isGoalLevel ? "fill-[var(--dv-success-text)]" : focused ? "fill-[var(--dv-gold-400)]" : "fill-[var(--dv-ink-3)]")}
                >
                  P{i}{isGoalLevel ? " ← goal" : ""}
                </text>
                {layer.props.map((p) => {
                  const on = goal.includes(p);
                  const inMutex = (layer.propMutex ?? []).some(([m, n]) => m === p || n === p);
                  const built = step.focus && step.focus.level === i && step.focus.kind === "pmutex" ? layer.propMutex !== undefined : true;
                  void built;
                  return (
                    <g key={p}>
                      <circle
                        cx={px}
                        cy={py(p)}
                        r={9}
                        fill={on ? "color-mix(in srgb, var(--dv-success-text) 18%, var(--dv-surface))" : focused ? "color-mix(in srgb, var(--dv-gold-400) 16%, var(--dv-surface))" : "var(--dv-surface)"}
                        stroke={on ? "var(--dv-success-text)" : focused ? "var(--dv-gold-400)" : "var(--dv-border-strong)"}
                        strokeWidth={on ? 2 : 1.4}
                        style={{ transition: "fill 180ms" }}
                      />
                      <text
                        x={px + 14}
                        y={py(p) + 3.5}
                        fontSize="9.5"
                        className={cn("font-mono", inMutex ? "fill-[var(--dv-danger-text)]" : "fill-[var(--dv-ink-2)]")}
                        pointerEvents="none"
                      >
                        {p}
                      </text>
                    </g>
                  );
                })}
                {/* prop mutexes: red dashed arcs inside the column */}
                {(layer.propMutex ?? []).map(([m, n]) => {
                  const y1 = py(m);
                  const y2 = py(n);
                  return (
                    <path
                      key={`pm-${i}-${m}-${n}`}
                      d={`M ${px - 8} ${y1} C ${px - 26} ${(y1 + y2) / 2}, ${px - 26} ${(y1 + y2) / 2}, ${px - 8} ${y2}`}
                      fill="none"
                      stroke="var(--dv-danger-text)"
                      strokeWidth="1"
                      strokeDasharray="2 2"
                      opacity="0.55"
                    />
                  );
                })}
              </g>
            );
          })}
          {/* action layers between prop layers */}
          {builtLayers.map((layer, i) => {
            if (!layer.actions || i + 1 >= builtLayers.length + 0) return null;
            // action layer A_i connects P_i (left) to P_{i+1} (right)
            const leftX = 80 + i * 176;
            const rightX = 80 + (i + 1) * 176;
            const midX = (leftX + rightX) / 2;
            const realActs = layer.actions.filter((a) => !a.noop);
            const focused = step.focus?.level === i && (step.focus?.kind === "actions" || step.focus?.kind === "amutex");
            const rowH = 34;
            const actY = (k: number) => 64 + k * rowH;
            return (
              <g key={`a${i}`}>
                <text
                  x={midX}
                  y={28}
                  textAnchor="middle"
                  fontSize="11"
                  className={cn("font-mono font-semibold", focused ? "fill-[var(--dv-gold-400)]" : "fill-[var(--dv-ink-3)]")}
                >
                  A{i} · {realActs.length}+{layer.actions.length - realActs.length}n
                </text>
                {/* no-op persistence lines: prop position to same position next level */}
                {layer.actions
                  .filter((a) => a.noop)
                  .map((a) => {
                    const p = a.pre[0];
                    if (!builtLayers[i + 1]?.props.includes(p)) return null;
                    const built = step.focus && step.focus.level === i && step.focus.kind === "actions";
                    return (
                      <line
                        key={`n${i}-${p}`}
                        x1={leftX + 9}
                        y1={py(p)}
                        x2={rightX - 9}
                        y2={py(p)}
                        stroke={focused ? "var(--dv-gold-400)" : "var(--dv-border)"}
                        strokeWidth="1"
                        strokeDasharray="3 4"
                        opacity={built === false ? 0.9 : 0.8}
                      />
                    );
                  })}
                {realActs.map((a, k) => {
                  const y = actY(k);
                  const hot = focused;
                  // mutex action pairs (sample the first 12 to keep the canvas readable)
                  const inMutex = (layer.actionMutex ?? []).slice(0, 200).some(
                    ([m, n]) => m === a.name || n === a.name
                  );
                  return (
                    <g key={a.name}>
                      {/* precondition edges from P_i */}
                      {a.pre.map((p) => (
                        <path
                          key={`pre-${a.name}-${p}`}
                          d={`M ${leftX + 9} ${py(p)} C ${leftX + 40} ${py(p)}, ${midX - 26} ${y + 9}, ${midX - 20} ${y + 9}`}
                          fill="none"
                          stroke="var(--dv-border-strong)"
                          strokeWidth="0.9"
                          opacity="0.5"
                        />
                      ))}
                      {/* effect edges to P_{i+1} */}
                      {a.add.map((p) =>
                        builtLayers[i + 1]?.props.includes(p) ? (
                          <path
                            key={`add-${a.name}-${p}`}
                            d={`M ${midX + 28} ${y + 10} C ${rightX - 40} ${y + 10}, ${rightX - 30} ${py(p)}, ${rightX - 9} ${py(p)}`}
                            fill="none"
                            stroke="var(--dv-viz-3)"
                            strokeWidth="1.2"
                            opacity="0.6"
                          />
                        ) : null
                      )}
                      <rect
                        x={midX - 28}
                        y={y}
                        width={56}
                        height={20}
                        rx={4}
                        fill={hot ? "color-mix(in srgb, var(--dv-gold-400) 25%, var(--dv-surface))" : "var(--dv-surface)"}
                        stroke={hot ? "var(--dv-gold-400)" : inMutex ? "var(--dv-danger-text)" : "var(--dv-border-strong)"}
                        strokeWidth={hot ? 1.8 : 1.1}
                        opacity="0.95"
                      />
                      <text
                        x={midX}
                        y={y + 12.5}
                        textAnchor="middle"
                        fontSize="8"
                        className="font-mono"
                        fill="var(--dv-ink)"
                        pointerEvents="none"
                      >
                        {a.name.length > 14 ? a.name.slice(0, 13) + "…" : a.name}
                      </text>
                    </g>
                  );
                })}
                {/* action mutexes: red dashed arcs, capped for readability */}
                {(layer.actionMutex ?? [])
                  .filter(([m, n]) => {
                    const idx = (name: string) => realActs.findIndex((a) => a.name === name);
                    return idx(m) >= 0 && idx(n) >= 0;
                  })
                  .slice(0, 8)
                  .map(([m, n]) => {
                    const im = realActs.findIndex((a) => a.name === m);
                    const in2 = realActs.findIndex((a) => a.name === n);
                    const y1 = actY(im) + 9;
                    const y2 = actY(in2) + 9;
                    return (
                      <path
                        key={`am-${i}-${m}-${n}`}
                        d={`M ${midX + 30} ${y1} C ${midX + 48} ${(y1 + y2) / 2}, ${midX + 48} ${(y1 + y2) / 2}, ${midX + 30} ${y2}`}
                        fill="none"
                        stroke="var(--dv-danger-text)"
                        strokeWidth="1"
                        strokeDasharray="2 2"
                        opacity="0.5"
                      />
                    );
                  })}
              </g>
            );
          })}
          <text x={16} y={H - 8} fontSize="10" className="fill-[var(--dv-ink-3)] font-mono">
            solid green = effects · grey = preconditions · dashed gold = no-op persistence · red arcs = mutex
          </text>
        </svg>
      </Canvas>

      <StepNarration step={step} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title="Execution">
          <ExecutionControls stepper={stepper} countLabel="step" />
          <div className="mt-3 grid grid-cols-3 gap-2">
            <Stat label="levels built" value={step.layers.length - 1} />
            <Stat
              label="goal level"
              value={step.goalLevel !== undefined ? (step.goalLevel ?? "unreachable") : "…"}
              tone={step.goalLevel ? "var(--dv-success-text)" : step.goalLevel === null ? "var(--dv-danger-text)" : undefined}
            />
            <Stat
              label="prop mutexes"
              value={step.layers[step.layers.length - 1]?.propMutex?.length ?? 0}
              tone="var(--dv-danger-text)"
            />
          </div>
        </Panel>
        <Panel title="Graphplan expansion, line by line">
          <Pseudocode
            lines={[
              { text: "P0 ← initial state", indent: 0 },
              { text: "for each level i:", indent: 0 },
              { text: "A_i ← applicable actions + a no-op per fact", indent: 1, tone: "key" },
              { text: "A_i mutexes: inconsistent effects, interference", indent: 1, tone: "key" },
              { text: "P_{i+1} ← every add-effect of A_i", indent: 1 },
              { text: "P_{i+1} mutexes: all achiever pairs mutex", indent: 1 },
              { text: "if goal ⊆ P_i and goal pairs non-mutex: extract a plan", indent: 0, tone: "key" },
              { text: "if the graph levels off: no plan exists", indent: 0 },
            ]}
            active={step.line}
          />
        </Panel>
      </div>

      <Insights
        items={[
          `The graph relaxes the real problem: every action that COULD run sits in one layer, even when they conflict — the mutex links (red) are what carry the conflict information. A plan exists exactly when the goal facts stop being mutex.`,
          graph.goalLevel !== null
            ? `The goal first becomes non-mutex at level ${graph.goalLevel} — Graphplan's theorem: that number IS the length of the shortest serial plan. Compare it with the progression search's plan length for the same problem.`
            : graph.leveledOff
              ? `The graph leveled off without the goal — a genuine proof of unreachability, found without any search.`
              : `The goal had not surfaced within the display limit.`,
          `No-ops (the dashed gold lines) matter more than they look: without them, facts would vanish every level; with them, every layer is monotone — the graph only ever grows, which is what makes the level-off test a real impossibility proof.`,
        ]}
      />
    </>
  );
}
