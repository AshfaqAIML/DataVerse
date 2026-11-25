"use client";

/**
 * graphkit/algorithm.tsx — AlgorithmExecutionViz: Dijkstra's algorithm
 * executing on a weighted grid, step by step.
 *
 * The grid, its weights, walls and the guaranteed corridor are all seeded;
 * the search itself is a real Dijkstra run (array-based min extraction over
 * 336 cells) recorded into a trace, then replayed. Distances, frontier and
 * path costs shown are the algorithm's own numbers.
 */

import { useEffect, useMemo, useState } from "react";
import { GkFrame, GkReadouts, useGkSurface } from "./frame";
import { fmt, seeded, seriesFor, type GkSurfaceMode } from "./tokens";

const COLS = 24;
const ROWS = 14;
const START = { c: 1, r: 1 };
const GOAL = { c: 22, r: 12 };

interface Cell {
  w: number; // traversal weight (0 = wall)
}

function buildGrid(): Cell[][] {
  const rng = seeded(4242);
  const grid: Cell[][] = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => ({ w: 1 + Math.floor(rng() * 6) })),
  );
  // carve a guaranteed winding corridor start→goal
  let c = START.c;
  let r = START.r;
  const guard = new Set<string>([`${c},${r}`]);
  while (c !== GOAL.c || r !== GOAL.r) {
    if (c < GOAL.c && (r === GOAL.r || rng() < 0.62)) c++;
    else if (r < GOAL.r) r++;
    else if (c > GOAL.c) c--;
    guard.add(`${c},${r}`);
  }
  // scatter walls outside the corridor
  for (let rr = 0; rr < ROWS; rr++) {
    for (let cc = 0; cc < COLS; cc++) {
      if (guard.has(`${cc},${rr}`)) continue;
      if (rr === START.r && cc === START.c) continue;
      if (rr === GOAL.r && cc === GOAL.c) continue;
      if (rng() < 0.18) grid[rr][cc].w = 0;
    }
  }
  // corridor cells stay cheap
  for (const key of guard) {
    const [cc, rr] = key.split(",").map(Number);
    grid[rr][cc].w = Math.min(grid[rr][cc].w, 2);
  }
  return grid;
}

type TraceEvent =
  | { type: "settle"; c: number; r: number; dist: number }
  | { type: "frontier"; c: number; r: number; dist: number }
  | { type: "path"; c: number; r: number };

function runDijkstra(grid: Cell[][]): { trace: TraceEvent[]; path: Array<{ c: number; r: number }>; cost: number; visited: number } {
  const dist: number[][] = Array.from({ length: ROWS }, () => new Array(COLS).fill(Infinity));
  const done: boolean[][] = Array.from({ length: ROWS }, () => new Array(COLS).fill(false));
  const prev: Array<Array<{ c: number; r: number } | null>> = Array.from({ length: ROWS }, () => new Array(COLS).fill(null));
  const trace: TraceEvent[] = [];
  dist[START.r][START.c] = 0;
  const inFrontier: boolean[][] = Array.from({ length: ROWS }, () => new Array(COLS).fill(false));
  inFrontier[START.r][START.c] = true;
  trace.push({ type: "frontier", ...START, dist: 0 });

  const pop = () => {
    let best: { c: number; r: number } | null = null;
    let bd = Infinity;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (inFrontier[r][c] && !done[r][c] && dist[r][c] < bd) {
          bd = dist[r][c];
          best = { c, r };
        }
      }
    }
    return best;
  };

  const DIRS = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  let visited = 0;
  for (;;) {
    const cur = pop();
    if (!cur) break;
    done[cur.r][cur.c] = true;
    inFrontier[cur.r][cur.c] = false;
    visited++;
    trace.push({ type: "settle", ...cur, dist: dist[cur.r][cur.c] });
    if (cur.c === GOAL.c && cur.r === GOAL.r) break;
    for (const [dc, dr] of DIRS) {
      const nc = cur.c + dc;
      const nr = cur.r + dr;
      if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS) continue;
      if (grid[nr][nc].w === 0 || done[nr][nc]) continue;
      const nd = dist[cur.r][cur.c] + grid[nr][nc].w;
      if (nd < dist[nr][nc]) {
        dist[nr][nc] = nd;
        prev[nr][nc] = { ...cur };
        if (!inFrontier[nr][nc]) {
          inFrontier[nr][nc] = true;
          trace.push({ type: "frontier", c: nc, r: nr, dist: nd });
        }
      }
    }
  }

  // reconstruct path (empty if unreachable)
  const path: Array<{ c: number; r: number }> = [];
  let cur: { c: number; r: number } | null = { ...GOAL };
  while (cur) {
    path.unshift(cur);
    cur = prev[cur.r][cur.c];
  }
  if (path.length && path[0].c === START.c && path[0].r === START.r) {
    for (const p of path) trace.push({ type: "path", ...p });
  }
  return { trace, path, cost: dist[GOAL.r][GOAL.c], visited };
}

export function AlgorithmExecutionViz({
  title = "Algorithm execution — Dijkstra",
  subtitle = "A real shortest-path run on a weighted grid: settle nodes, relax edges, then walk the optimal path.",
  eyebrow = "Systems",
  surface,
}: {
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  surface?: GkSurfaceMode;
}) {
  const mode = useGkSurface();
  const ramp = seriesFor(mode);
  const screen = mode === "screen";
  const ink = screen ? "#9AA3B5" : "currentColor";

  const grid = useMemo(() => buildGrid(), []);
  const run = useMemo(() => runDijkstra(grid), [grid]);
  const [step, setStep] = useState(0); // trace index
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => {
      setStep((s) => {
        if (s >= run.trace.length - 1) {
          setPlaying(false);
          return s;
        }
        return s + 3; // replay three events per tick for pace
      });
    }, 60);
    return () => window.clearInterval(t);
  }, [playing, run.trace.length]);

  // replay state up to `step`
  const state = useMemo(() => {
    const settled = new Map<number, number>();
    const frontier = new Map<number, number>();
    const pathCells = new Set<number>();
    for (let i = 0; i <= Math.min(step, run.trace.length - 1); i++) {
      const ev = run.trace[i];
      const key = ev.r * COLS + ev.c;
      if (ev.type === "settle") {
        settled.set(key, ev.dist);
        frontier.delete(key);
      } else if (ev.type === "frontier") {
        if (!settled.has(key)) frontier.set(key, ev.dist);
      } else pathCells.add(key);
    }
    return { settled, frontier, pathCells };
  }, [step, run]);

  const maxDist = Math.max(...state.settled.values(), 1);
  const pathDone = state.pathCells.size > 0;
  const pathCost = pathDone ? run.cost : NaN;
  const pathLen = run.path.length;

  const W = 680;
  const H = 420;
  const gap = 2.5;
  const cw = (W - 24) / COLS - gap;
  const ch = (H - 24) / ROWS - gap;
  const cellX = (c: number) => 12 + c * (cw + gap);
  const cellY = (r: number) => 12 + r * (ch + gap);

  const cellFill = (c: number, r: number): { fill: string; opacity: number } => {
    const key = r * COLS + c;
    if (grid[r][c].w === 0) return { fill: "#1A1F30", opacity: 1 };
    if (state.pathCells.has(key)) return { fill: ramp[4], opacity: 0.9 };
    if (state.settled.has(key)) {
      const d = state.settled.get(key)!;
      const heat = 0.18 + 0.5 * (1 - d / maxDist);
      return { fill: ramp[0], opacity: heat };
    }
    if (state.frontier.has(key)) return { fill: ramp[5], opacity: 0.55 };
    return { fill: screen ? "#141A2E" : "color-mix(in srgb, currentColor 8%, transparent)", opacity: 1 };
  };

  return (
    <GkFrame
      title={title}
      subtitle={subtitle}
      eyebrow={eyebrow}
      surface={surface}
      toolbar={
        <>
          <button
            type="button"
            onClick={() => {
              if (step >= run.trace.length - 1) setStep(0);
              setPlaying(!playing);
            }}
            className={`rounded-lg border px-3 py-1 text-[11px] font-semibold transition-colors ${playing ? "border-danger-border bg-danger-bg text-danger-text" : "border-viz-4/50 bg-viz-4/12 text-viz-4"}`}
            aria-pressed={playing}
          >
            {playing ? "⏸ pause" : "▶ run"}
          </button>
          <button type="button" onClick={() => setStep(Math.max(0, step - 10))} className="rounded-lg border border-border-subtle bg-surface px-2 py-1 text-[11px] font-semibold text-ink-3 hover:text-ink" aria-label="Back 10 steps">
            ◀◀
          </button>
          <button type="button" onClick={() => setStep(Math.min(run.trace.length - 1, step + 10))} className="rounded-lg border border-border-subtle bg-surface px-2 py-1 text-[11px] font-semibold text-ink-3 hover:text-ink" aria-label="Forward 10 steps">
            ▶▶
          </button>
          <button type="button" onClick={() => setStep(run.trace.length - 1)} className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-3 hover:text-ink" aria-label="Skip to end">
            end
          </button>
          <button type="button" onClick={() => setStep(0)} className="rounded-lg border border-border-subtle bg-surface px-2 py-1 text-[11px] font-semibold text-ink-3 hover:text-ink" aria-label="Reset">
            ⟲
          </button>
        </>
      }
      readouts={
        <GkReadouts
          items={[
            { label: "event", value: `${Math.min(step + 1, run.trace.length)} / ${run.trace.length}` },
            { label: "settled", value: String(state.settled.size) },
            { label: "frontier", value: String(state.frontier.size) },
            { label: "path cost", value: pathDone ? fmt(pathCost, 0) : "—", color: pathDone ? ramp[4] : undefined },
            { label: "path length", value: pathDone ? `${pathLen} cells` : "—" },
          ]}
          cols={5}
        />
      }
      explanation={
        <>
          Cell shading encodes the search: <span className="font-semibold">indigo</span> = settled (darker when closer to
          the start), <span className="font-semibold">amber</span> = open frontier, <span className="font-semibold">emerald</span> = the
          reconstructed optimal path, near-black = walls. Traversal cost of a cell is its weight — hover any cell to read it.
        </>
      }
    >
      <div className="gk-scroll gk-screen relative">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Dijkstra grid execution" style={{ width: "100%", height: "auto", display: "block" }}>
          {Array.from({ length: ROWS }, (_, r) =>
            Array.from({ length: COLS }, (_, c) => {
              const { fill, opacity } = cellFill(c, r);
              const isStart = c === START.c && r === START.r;
              const isGoal = c === GOAL.c && r === GOAL.r;
              return (
                <rect
                  key={`${c}-${r}`}
                  x={cellX(c)}
                  y={cellY(r)}
                  width={cw}
                  height={ch}
                  rx={2.5}
                  fill={fill}
                  opacity={opacity}
                >
                  <title>
                    {`cell (${c}, ${r}) — weight ${grid[r][c].w}${state.settled.has(r * COLS + c) ? `, dist ${state.settled.get(r * COLS + c)}` : ""}`}
                  </title>
                </rect>
              );
            }),
          )}
          {/* start & goal markers */}
          <circle cx={cellX(START.c) + cw / 2} cy={cellY(START.r) + ch / 2} r={6.5} fill={ramp[2]} stroke="#E7E9F2" strokeWidth={1.4} className="gk-pulse" />
          <circle cx={cellX(GOAL.c) + cw / 2} cy={cellY(GOAL.r) + ch / 2} r={6.5} fill={ramp[4]} stroke="#E7E9F2" strokeWidth={1.4} />
          <text x={cellX(START.c) + cw / 2} y={cellY(START.r) - 4} textAnchor="middle" className="fill-current font-mono text-[8px] font-bold" style={{ fill: ink }}>
            src
          </text>
          <text x={cellX(GOAL.c) + cw / 2} y={cellY(GOAL.r) - 4} textAnchor="middle" className="fill-current font-mono text-[8px] font-bold" style={{ fill: ink }}>
            goal
          </text>
        </svg>
      </div>
    </GkFrame>
  );
}
