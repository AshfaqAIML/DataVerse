"use client";

/**
 * graphkit/graphs.tsx — nodes, edges and branching structures:
 * NetworkGraph (force-directed, draggable), SearchTree (BFS/DFS execution
 * traces), DecisionTree (a real greedy information-gain tree trained in
 * the browser on 2-D data).
 *
 * The demo network is the academy's actual prerequisite structure; the
 * search tree is a real BST built by insertion; the decision tree splits
 * are chosen by computed information gain — nothing is hand-drawn.
 */

import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { GkFrame, GkReadouts, GkTip, GlowDot, useGkSurface } from "./frame";
import { fmt, seeded, seriesFor, type GkSurfaceMode } from "./tokens";

// ---------------------------------------------------------------------------
// 15 · NetworkGraph — force-directed, draggable
// ---------------------------------------------------------------------------

export interface NetNode {
  id: string;
  label: string;
  group?: number;
  size?: number;
}
export interface NetEdge {
  from: string;
  to: string;
  label?: string;
}

function forceLayout(nodes: NetNode[], edges: NetEdge[], iterations = 300): Record<string, { x: number; y: number }> {
  const rng = seeded(17);
  const W = 640;
  const H = 520;
  const pos: Record<string, { x: number; y: number }> = {};
  for (const nd of nodes) pos[nd.id] = { x: 60 + rng() * (W - 120), y: 60 + rng() * (H - 120) };
  const k = Math.sqrt((W * H) / Math.max(nodes.length, 1)) * 0.72;
  let temp = 90;
  for (let it = 0; it < iterations; it++) {
    const disp: Record<string, { x: number; y: number }> = {};
    for (const nd of nodes) disp[nd.id] = { x: 0, y: 0 };
    // repulsion
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        let dx = pos[a.id].x - pos[b.id].x;
        let dy = pos[a.id].y - pos[b.id].y;
        let d = Math.hypot(dx, dy);
        if (d < 1e-3) {
          dx = 0.5 - rng();
          dy = 0.5 - rng();
          d = Math.hypot(dx, dy);
        }
        const f = (k * k) / d;
        const ux = (dx / d) * f;
        const uy = (dy / d) * f;
        disp[a.id].x += ux;
        disp[a.id].y += uy;
        disp[b.id].x -= ux;
        disp[b.id].y -= uy;
      }
    }
    // attraction along edges
    for (const e of edges) {
      const a = pos[e.from];
      const b = pos[e.to];
      if (!a || !b) continue;
      const dx = a.x - b.x;
      const dy = a.y - b.y;
      const d = Math.hypot(dx, dy) || 1e-3;
      const f = (d * d) / k;
      const ux = (dx / d) * f;
      const uy = (dy / d) * f;
      disp[e.from].x -= ux;
      disp[e.from].y -= uy;
      disp[e.to].x += ux;
      disp[e.to].y += uy;
    }
    // apply with cooling temperature
    for (const nd of nodes) {
      const d = disp[nd.id];
      const len = Math.hypot(d.x, d.y) || 1e-3;
      const step = Math.min(len, temp);
      pos[nd.id].x = Math.min(W - 40, Math.max(40, pos[nd.id].x + (d.x / len) * step));
      pos[nd.id].y = Math.min(H - 40, Math.max(40, pos[nd.id].y + (d.y / len) * step));
    }
    temp = Math.max(temp * 0.965, 1);
  }
  return pos;
}

export function NetworkGraph({
  nodes,
  edges,
  title = "Network graph",
  subtitle,
  eyebrow = "Graphs",
  surface,
}: {
  nodes: NetNode[];
  edges: NetEdge[];
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  surface?: GkSurfaceMode;
}) {
  const mode = useGkSurface();
  const ramp = seriesFor(mode);
  const screen = mode === "screen";
  const ink = screen ? "#9AA3B5" : "currentColor";

  const layout = useMemo(() => forceLayout(nodes, edges), [nodes, edges]);
  const [positions, setPositions] = useState<Record<string, { x: number; y: number }>>(layout);
  const [hover, setHover] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const dragRef = useRef<{ id: string } | null>(null);

  useEffect(() => setPositions(layout), [layout]);

  const adjacency = useMemo(() => {
    const m: Record<string, Set<string>> = {};
    for (const nd of nodes) m[nd.id] = new Set();
    for (const e of edges) {
      m[e.from]?.add(e.to);
      m[e.to]?.add(e.from);
    }
    return m;
  }, [nodes, edges]);

  const focus = hover ?? selected;
  const neighbors = focus ? adjacency[focus] : null;
  const connected = (id: string) => !focus || id === focus || neighbors?.has(id);
  const nodeR = (nd: NetNode) => 9 + (nd.size ?? (adjacency[nd.id]?.size ?? 1)) * 1.6;

  const W = 640;
  const H = 520;

  const onPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!dragRef.current) return;
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const y = ((e.clientY - rect.top) / rect.height) * H;
    setPositions((prev) => ({ ...prev, [dragRef.current!.id]: { x: Math.min(W - 16, Math.max(16, x)), y: Math.min(H - 16, Math.max(16, y)) } }));
  };

  return (
    <GkFrame
      title={title}
      subtitle={subtitle}
      eyebrow={eyebrow}
      surface={surface}
      readouts={
        <GkReadouts
          items={[
            { label: "nodes", value: String(nodes.length) },
            { label: "edges", value: String(edges.length) },
            focus
              ? { label: "highlighted", value: `${focus} · degree ${adjacency[focus]?.size ?? 0}` }
              : { label: "hint", value: "hover a node to isolate its neighbourhood" },
          ]}
          cols={3}
        />
      }
    >
      <div className="gk-scroll gk-screen relative">
        {/* UX-06: role="group" (not "img") — the nodes are keyboard-focusable
            (role="button") and must stay in the a11y tree. */}
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="group"
          aria-label={`${title}: ${nodes.length} nodes, ${edges.length} edges`}
          style={{ width: "100%", height: "auto", display: "block", touchAction: "none" }}
          onPointerMove={onPointerMove}
          onPointerUp={() => (dragRef.current = null)}
          onPointerLeave={() => {
            dragRef.current = null;
            setHover(null);
          }}
        >
          {/* edges */}
          {edges.map((e, i) => {
            const a = positions[e.from];
            const b = positions[e.to];
            if (!a || !b) return null;
            const active = focus === e.from || focus === e.to;
            const related = connected(e.from) && connected(e.to);
            return (
              <g key={i}>
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={active ? ramp[2] : ink} strokeWidth={active ? 2 : 1} opacity={related ? (active ? 0.85 : 0.4) : 0.1} />
                {active && e.label && (
                  <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 5} textAnchor="middle" className="fill-current font-mono text-[8.5px]" style={{ fill: ramp[2], opacity: 0.95 }}>
                    {e.label}
                  </text>
                )}
              </g>
            );
          })}
          {/* nodes */}
          {nodes.map((nd, i) => {
            const p = positions[nd.id];
            if (!p) return null;
            const r = nodeR(nd);
            const color = ramp[(nd.group ?? 0) % ramp.length];
            const on = focus === nd.id;
            const rel = connected(nd.id);
            return (
              <g
                key={nd.id}
                className="gk-pop"
                style={{ animationDelay: `${i * 0.045}s`, opacity: rel ? 1 : 0.25, cursor: "grab" }}
                data-gk-nodrag
                onPointerEnter={() => setHover(nd.id)}
                onPointerLeave={() => setHover(null)}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  (e.currentTarget.closest("svg") as Element | null)?.setPointerCapture?.(e.pointerId);
                  dragRef.current = { id: nd.id };
                }}
                onClick={() => setSelected(selected === nd.id ? null : nd.id)}
                tabIndex={0}
                role="button"
                aria-label={`${nd.label}, connected to ${adjacency[nd.id]?.size ?? 0} nodes`}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected(selected === nd.id ? null : nd.id);
                  }
                }}
              >
                {on && <circle cx={p.x} cy={p.y} r={r + 9} fill="none" stroke={color} strokeWidth={1.2} opacity={0.6} />}
                <circle cx={p.x} cy={p.y} r={r * 2.1} fill={color} opacity={rel ? 0.16 : 0.05} />
                <circle cx={p.x} cy={p.y} r={r} fill={`color-mix(in srgb, ${color} 55%, #10131D)`} stroke={color} strokeWidth={on ? 2.2 : 1.3} />
                <text x={p.x} y={p.y + 3.2} textAnchor="middle" className="fill-current font-mono text-[8px] font-bold" style={{ fill: "#E7E9F2" }}>
                  {nd.label.slice(0, 2)}
                </text>
                <text x={p.x} y={p.y + r + 12} textAnchor="middle" className="fill-current text-[9.5px] font-semibold" style={{ fill: ink, opacity: rel ? 0.95 : 0.3 }}>
                  {nd.label}
                </text>
              </g>
            );
          })}
        </svg>
        {focus && positions[focus] && (
          <GkTip px={positions[focus].x} py={positions[focus].y - nodeR(nodes.find((n) => n.id === focus) ?? { id: "", label: "", size: 4 })} W={W} H={H}>
            <span className="text-slate-300">{nodes.find((n) => n.id === focus)?.label}</span>
            <div>
              degree: <span className="text-white">{adjacency[focus]?.size ?? 0}</span>
            </div>
            {adjacency[focus] && (
              <div className="text-slate-400">→ {[...adjacency[focus]].map((id) => nodes.find((n) => n.id === id)?.label).filter(Boolean).join(", ")}</div>
            )}
          </GkTip>
        )}
      </div>
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 16 · SearchTree — BFS / DFS execution on a real BST
// ---------------------------------------------------------------------------

interface TreeNode {
  key: number;
  left: TreeNode | null;
  right: TreeNode | null;
}

function insert(root: TreeNode | null, key: number): TreeNode {
  if (!root) return { key, left: null, right: null };
  if (key < root.key) root.left = insert(root.left, key);
  else if (key > root.key) root.right = insert(root.right, key);
  return root;
}

function buildBST(keys: number[]): TreeNode {
  let root: TreeNode | null = null;
  for (const k of keys) root = insert(root, k);
  return root as TreeNode;
}

interface TraceStep {
  current: number | null;
  frontier: number[];
  visited: number[];
  /** action description */
  action: string;
}

function traverse(root: TreeNode, kind: "bfs" | "dfs"): TraceStep[] {
  const steps: TraceStep[] = [];
  const visited: number[] = [];
  if (kind === "bfs") {
    const queue: TreeNode[] = [root];
    while (queue.length) {
      const nd = queue.shift()!;
      visited.push(nd.key);
      steps.push({ current: nd.key, frontier: queue.map((q) => q.key), visited: [...visited], action: `dequeue ${nd.key} → visit` });
      if (nd.left) {
        queue.push(nd.left);
        steps.push({ current: nd.key, frontier: queue.map((q) => q.key), visited: [...visited], action: `enqueue left child ${nd.left.key}` });
      }
      if (nd.right) {
        queue.push(nd.right);
        steps.push({ current: nd.key, frontier: queue.map((q) => q.key), visited: [...visited], action: `enqueue right child ${nd.right.key}` });
      }
    }
  } else {
    const stack: TreeNode[] = [];
    let nd: TreeNode | null = root;
    while (nd || stack.length) {
      while (nd) {
        stack.push(nd);
        steps.push({ current: nd.key, frontier: stack.map((s) => s.key), visited: [...visited], action: `push ${nd.key} (go left)` });
        nd = nd.left;
      }
      nd = stack.pop()!;
      visited.push(nd.key);
      steps.push({ current: nd.key, frontier: stack.map((s) => s.key), visited: [...visited], action: `pop ${nd.key} → visit` });
      nd = nd.right;
    }
  }
  steps.push({ current: null, frontier: [], visited: [...visited], action: "traversal complete" });
  return steps;
}

/** In-order x positions for a tidy tree drawing. */
function layoutTree(root: TreeNode): { nodes: Array<{ key: number; x: number; y: number; parent?: number }>; depth: number } {
  const nodes: Array<{ key: number; x: number; y: number; parent?: number }> = [];
  let x = 0;
  let depth = 0;
  const walk = (nd: TreeNode | null, d: number, parent?: number) => {
    if (!nd) return;
    depth = Math.max(depth, d);
    walk(nd.left, d + 1, nd.key);
    nodes.push({ key: nd.key, x: x++, y: d, parent });
    walk(nd.right, d + 1, nd.key);
  };
  walk(root, 0);
  return { nodes, depth };
}

export function SearchTree({
  keys = [50, 30, 70, 20, 40, 60, 80, 10, 45, 65, 90, 35],
  title = "Search tree traversal",
  subtitle = "A real binary search tree built by insertion — step through BFS or DFS and watch the frontier.",
  eyebrow = "Graphs",
  surface,
}: {
  keys?: number[];
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  surface?: GkSurfaceMode;
}) {
  const mode = useGkSurface();
  const ramp = seriesFor(mode);
  const screen = mode === "screen";
  const ink = screen ? "#9AA3B5" : "currentColor";

  const [kind, setKind] = useState<"bfs" | "dfs">("bfs");
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  const root = useMemo(() => buildBST(keys), [keys]);
  const layout = useMemo(() => layoutTree(root), [root]);
  const trace = useMemo(() => traverse(root, kind), [root, kind]);
  const step = trace[Math.min(stepIdx, trace.length - 1)];

  useEffect(() => {
    setStepIdx(0);
  }, [kind]);

  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => {
      setStepIdx((i) => {
        if (i >= trace.length - 1) {
          setPlaying(false);
          return i;
        }
        return i + 1;
      });
    }, 520);
    return () => window.clearInterval(t);
  }, [playing, trace.length]);

  const W = 640;
  const H = 400;
  const xGap = 46;
  const yGap = 82;
  const originX = (W - (layout.nodes.length - 1) * xGap) / 2;
  const posOf = (nd: { x: number; y: number }) => ({ px: originX + nd.x * xGap, py: 36 + nd.y * yGap });
  const byKey = new Map(layout.nodes.map((nd) => [nd.key, nd]));

  const nodeState = (key: number): "idle" | "frontier" | "current" | "visited" => {
    if (step.current === key) return "current";
    if (step.visited.includes(key)) return "visited";
    if (step.frontier.includes(key)) return "frontier";
    return "idle";
  };

  return (
    <GkFrame
      title={title}
      subtitle={subtitle}
      eyebrow={eyebrow}
      surface={surface}
      toolbar={
        <>
          <div className="flex items-center gap-1 rounded-lg bg-surface-inset p-0.5" role="group" aria-label="Traversal order">
            {(["bfs", "dfs"] as const).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={kind === k}
                onClick={() => setKind(k)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold uppercase transition-colors ${kind === k ? "bg-surface text-ink shadow-e1" : "text-ink-3 hover:text-ink"}`}
              >
                {k}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              if (stepIdx >= trace.length - 1) setStepIdx(0);
              setPlaying(!playing);
            }}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${playing ? "border-danger-border bg-danger-bg text-danger-text" : "border-viz-1/50 bg-viz-1/12 text-viz-1"}`}
            aria-pressed={playing}
          >
            {playing ? "⏸" : "▶"}
          </button>
          <button type="button" onClick={() => setStepIdx(Math.max(0, stepIdx - 1))} className="rounded-lg border border-border-subtle bg-surface px-2 py-1 text-[11px] font-semibold text-ink-3 hover:text-ink" aria-label="Previous step">
            ◀
          </button>
          <button type="button" onClick={() => setStepIdx(Math.min(trace.length - 1, stepIdx + 1))} className="rounded-lg border border-border-subtle bg-surface px-2 py-1 text-[11px] font-semibold text-ink-3 hover:text-ink" aria-label="Next step">
            ▶
          </button>
          <button type="button" onClick={() => setStepIdx(0)} className="rounded-lg border border-border-subtle bg-surface px-2 py-1 text-[11px] font-semibold text-ink-3 hover:text-ink" aria-label="Reset">
            ⟲
          </button>
        </>
      }
      readouts={
        <GkReadouts
          items={[
            { label: "step", value: `${stepIdx + 1} / ${trace.length}` },
            { label: "action", value: step.action, mono: false },
            { label: kind === "bfs" ? "queue (front → back)" : "stack (top → bottom)", value: step.frontier.length ? step.frontier.join(" · ") : "—", mono: false },
            { label: "visited order", value: step.visited.join(" "), mono: false },
          ]}
          cols={4}
        />
      }
    >
      <div className="gk-scroll gk-screen relative">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Binary search tree traversal, ${kind}, step ${stepIdx + 1}`} style={{ width: "100%", height: "auto", display: "block" }}>
          {/* edges */}
          {layout.nodes.map((nd) => {
            if (nd.parent === undefined) return null;
            const p = byKey.get(nd.parent);
            if (!p) return null;
            const a = posOf(p);
            const b = posOf(nd);
            const state = nodeState(nd.key);
            const lit = state !== "idle";
            return (
              <g key={`e${nd.key}`}>
                <line x1={a.px} y1={a.py + 18} x2={b.px} y2={b.py - 18} stroke={lit ? ramp[2] : ink} strokeWidth={lit ? 1.8 : 1} opacity={lit ? 0.8 : 0.3} />
              </g>
            );
          })}
          {/* nodes */}
          {layout.nodes.map((nd) => {
            const { px, py } = posOf(nd);
            const state = nodeState(nd.key);
            const color =
              state === "current" ? ramp[2] : state === "visited" ? ramp[4] : state === "frontier" ? ramp[5] : ink;
            const r = 17;
            return (
              <g key={nd.key} className="gk-pop" style={{ animationDelay: `${nd.x * 0.03}s` }}>
                {(state === "current" || state === "frontier") && <circle cx={px} cy={py} r={r + 7} fill={color} opacity={0.18} />}
                <circle cx={px} cy={py} r={r} fill={state === "idle" ? "rgba(16,19,29,0.9)" : `color-mix(in srgb, ${color} 30%, #10131D)`} stroke={color} strokeWidth={state === "current" ? 2.4 : 1.4} />
                <text x={px} y={py + 4} textAnchor="middle" className="fill-current font-mono text-[11px] font-bold tabular" style={{ fill: state === "idle" ? ink : "#E7E9F2" }}>
                  {nd.key}
                </text>
              </g>
            );
          })}
          {/* legend */}
          <g transform={`translate(16, ${H - 26})`}>
            {[
              { label: "unvisited", color: ink },
              { label: "frontier", color: ramp[5] },
              { label: "current", color: ramp[2] },
              { label: "visited", color: ramp[4] },
            ].map((l, i) => (
              <g key={l.label} transform={`translate(${i * 118}, 0)`}>
                <circle cx={8} cy={-4} r={5} fill={`color-mix(in srgb, ${l.color} 35%, #10131D)`} stroke={l.color} strokeWidth={1.2} />
                <text x={19} y={0} className="fill-current text-[9.5px] font-medium" style={{ fill: ink }}>
                  {l.label}
                </text>
              </g>
            ))}
          </g>
        </svg>
      </div>
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 17 · DecisionTree — trained in the browser by information gain
// ---------------------------------------------------------------------------

interface DTPoint {
  x: number;
  y: number;
  cls: 0 | 1;
}

interface DTNode {
  leaf: boolean;
  // split
  feature?: 0 | 1;
  threshold?: number;
  gain?: number;
  // populations
  n: number;
  dist: [number, number];
  // children
  left?: DTNode;
  right?: DTNode;
  // layout
  x?: number;
  y?: number;
  parentX?: number;
  parentY?: number;
}

function entropy(dist: [number, number]): number {
  const n = dist[0] + dist[1];
  if (n === 0) return 0;
  let h = 0;
  for (const c of dist) {
    if (c === 0) continue;
    const p = c / n;
    h -= p * Math.log2(p);
  }
  return h;
}

function bestSplit(points: DTPoint[]): { feature: 0 | 1; threshold: number; gain: number } | null {
  const n = points.length;
  if (n < 4) return null;
  const parentDist: [number, number] = [points.filter((p) => p.cls === 0).length, points.filter((p) => p.cls === 1).length];
  const hParent = entropy(parentDist);
  let best: { feature: 0 | 1; threshold: number; gain: number } | null = null;
  for (const feature of [0, 1] as const) {
    const vals = [...new Set(points.map((p) => (feature === 0 ? p.x : p.y)))].sort((a, b) => a - b);
    // candidate thresholds: midpoints between consecutive unique values (cap at 14)
    const cands: number[] = [];
    const step = Math.max(1, Math.floor((vals.length - 1) / 14));
    for (let i = 0; i + step < vals.length; i += step) cands.push((vals[i] + vals[i + step]) / 2);
    for (const th of cands) {
      const left = points.filter((p) => (feature === 0 ? p.x : p.y) <= th);
      const right = points.filter((p) => (feature === 0 ? p.x : p.y) > th);
      if (left.length < 2 || right.length < 2) continue;
      const dl: [number, number] = [left.filter((p) => p.cls === 0).length, left.filter((p) => p.cls === 1).length];
      const dr: [number, number] = [right.filter((p) => p.cls === 0).length, right.filter((p) => p.cls === 1).length];
      const gain = hParent - (left.length / n) * entropy(dl) - (right.length / n) * entropy(dr);
      if (!best || gain > best.gain) best = { feature, threshold: th, gain };
    }
  }
  return best;
}

function buildTree(points: DTPoint[], depth: number, maxDepth: number): DTNode {
  const dist: [number, number] = [points.filter((p) => p.cls === 0).length, points.filter((p) => p.cls === 1).length];
  const n = points.length;
  const split = depth < maxDepth ? bestSplit(points) : null;
  if (!split || split.gain <= 1e-6) {
    return { leaf: true, n, dist };
  }
  const left = points.filter((p) => (split.feature === 0 ? p.x : p.y) <= split.threshold);
  const right = points.filter((p) => (split.feature === 0 ? p.x : p.y) > split.threshold);
  return { leaf: false, feature: split.feature, threshold: split.threshold, gain: split.gain, n, dist, left: buildTree(left, depth + 1, maxDepth), right: buildTree(right, depth + 1, maxDepth) };
}

/** Assign tidy coordinates to the tree nodes. */
function layoutDT(node: DTNode, depth = 0, xRange: [number, number], parent?: { x: number; y: number }): DTNode {
  const [x0, x1] = xRange;
  const cx = (x0 + x1) / 2;
  node.x = cx;
  node.y = 34 + depth * 118;
  if (parent) {
    node.parentX = parent.x;
    node.parentY = parent.y;
  }
  if (node.left) layoutDT(node.left, depth + 1, [x0, cx], { x: cx, y: node.y });
  if (node.right) layoutDT(node.right, depth + 1, [cx, x1], { x: cx, y: node.y });
  return node;
}

function collectNodes(node: DTNode, acc: DTNode[] = []): DTNode[] {
  acc.push(node);
  if (node.left) collectNodes(node.left, acc);
  if (node.right) collectNodes(node.right, acc);
  return acc;
}

interface Region {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

interface SplitSeg extends Region {
  feature: 0 | 1;
  threshold: number;
  depth: number;
  gain?: number;
}

interface LeafRegion extends Region {
  pred: 0 | 1;
  purity: number;
}

/** Walk the tree carrying rectangular regions — the exact partition geometry. */
function partitionOf(node: DTNode, region: Region, depth: number, splits: SplitSeg[], leaves: LeafRegion[]): void {
  if (node.leaf) {
    const pred: 0 | 1 = node.dist[1] > node.dist[0] ? 1 : 0;
    leaves.push({ ...region, pred, purity: Math.max(...node.dist) / node.n });
    return;
  }
  const th = node.threshold ?? 0;
  splits.push({ ...region, feature: node.feature ?? 0, threshold: th, depth, gain: node.gain });
  if (node.feature === 0) {
    partitionOf(node.left!, { ...region, x1: th }, depth + 1, splits, leaves);
    partitionOf(node.right!, { ...region, x0: th }, depth + 1, splits, leaves);
  } else {
    partitionOf(node.left!, { ...region, y1: th }, depth + 1, splits, leaves);
    partitionOf(node.right!, { ...region, y0: th }, depth + 1, splits, leaves);
  }
}

export function DecisionTree({
  points,
  title = "Decision tree",
  subtitle,
  eyebrow = "Machine Learning",
  featureNames = ["x₀", "x₁"],
  maxDepth = 2,
  surface,
}: {
  points: DTPoint[];
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  featureNames?: [string, string] | string[];
  maxDepth?: number;
  surface?: GkSurfaceMode;
}) {
  const mode = useGkSurface();
  const ramp = seriesFor(mode);
  const screen = mode === "screen";
  const ink = screen ? "#9AA3B5" : "currentColor";
  const [hoverNode, setHoverNode] = useState<DTNode | null>(null);
  const [hoverPt, setHoverPt] = useState<DTPoint | null>(null);

  const tree = useMemo(() => buildTree(points, 0, maxDepth), [points, maxDepth]);
  const nodes = useMemo(() => {
    const laid = layoutDT(structuredClone(tree) as DTNode, 0, [40, 600]);
    return collectNodes(laid);
  }, [tree]);

  // scatter bounds (declared before the partition walk below uses them)
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const [xlo, xhi] = [Math.min(...xs), Math.max(...xs)];
  const [ylo, yhi] = [Math.min(...ys), Math.max(...ys)];
  const px = (x: number) => 60 + ((x - xlo) / (xhi - xlo || 1)) * 480;
  const py = (y: number) => 250 - ((y - ylo) / (yhi - ylo || 1)) * 210;

  const { splitSegs, leafRegions } = useMemo(() => {
    const splits: SplitSeg[] = [];
    const leaves: LeafRegion[] = [];
    partitionOf(tree, { x0: xlo, x1: xhi, y0: ylo, y1: yhi }, 0, splits, leaves);
    return { splitSegs: splits, leafRegions: leaves };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tree]);

  // accuracy of the trained tree on its own training points (honest metric)
  const accuracy = useMemo(() => {
    let ok = 0;
    for (const p of points) {
      let nd = tree;
      while (!nd.leaf) {
        const v = nd.feature === 0 ? p.x : p.y;
        nd = v <= (nd.threshold ?? 0) ? nd.left! : nd.right!;
      }
      const pred: 0 | 1 = nd.dist[1] > nd.dist[0] ? 1 : 0;
      if (pred === p.cls) ok++;
    }
    return ok / points.length;
  }, [tree, points]);

  const TW = 640;
  const TH = 350;
  const SW = 640;
  const SH = 270;

  const featureLabel = (f: number) => featureNames[f] ?? `x${f}`;

  return (
    <GkFrame
      title={title}
      subtitle={subtitle ?? `Greedy splits by information gain, depth ${maxDepth} — trained live in your browser.`}
      eyebrow={eyebrow}
      surface={surface}
      readouts={
        <GkReadouts
          items={[
            { label: "training points", value: String(points.length) },
            { label: "nodes", value: `${nodes.filter((n) => !n.leaf).length} split / ${nodes.filter((n) => n.leaf).length} leaf` },
            { label: "train accuracy", value: `${fmt(accuracy * 100, 1)}%`, color: accuracy > 0.9 ? ramp[4] : ramp[5] },
            { label: "root gain", value: `${fmt(tree.gain ?? 0, 3)} bits` },
          ]}
          cols={4}
        />
      }
    >
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* tree panel */}
        <div>
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-ink-3">learned tree</p>
          <div className="gk-scroll gk-screen relative">
            <svg viewBox={`0 0 ${TW} ${TH}`} role="img" aria-label="Learned decision tree" style={{ width: "100%", height: "auto", display: "block" }}>
              {nodes.map((nd, i) => {
                if (nd.parentX === undefined || nd.parentY === undefined || nd.x === undefined || nd.y === undefined) return null;
                return <path key={`l${i}`} d={`M ${nd.parentX} ${nd.parentY + 22} C ${nd.parentX} ${nd.parentY + 48}, ${nd.x} ${nd.y - 24}, ${nd.x} ${nd.y - 22}`} fill="none" stroke={ink} strokeWidth={1} opacity={0.32} />;
              })}
              {nodes.map((nd, i) => {
                const isLeaf = nd.leaf;
                const pred = nd.dist[1] > nd.dist[0] ? 1 : 0;
                const color = isLeaf ? (pred === 1 ? ramp[6] : ramp[0]) : ramp[2];
                const w = isLeaf ? 96 : 132;
                const h = 44;
                const on = hoverNode === nd;
                return (
                  <g
                    key={i}
                    style={{ cursor: "default" }}
                    onPointerEnter={() => setHoverNode(nd)}
                    onPointerLeave={() => setHoverNode(null)}
                    className="gk-pop"
                  >
                    <rect
                      x={(nd.x ?? 0) - w / 2}
                      y={(nd.y ?? 0) - h / 2}
                      width={w}
                      height={h}
                      rx={8}
                      fill={`color-mix(in srgb, ${color} ${on ? 26 : 16}%, #10131D)`}
                      stroke={color}
                      strokeWidth={on ? 1.8 : 1}
                    />
                    {isLeaf ? (
                      <>
                        <text x={nd.x} y={(nd.y ?? 0) - 5} textAnchor="middle" className="fill-current font-mono text-[10.5px] font-bold" style={{ fill: "#E7E9F2" }}>
                          class {pred === 1 ? "B" : "A"}
                        </text>
                        <text x={nd.x} y={(nd.y ?? 0) + 9} textAnchor="middle" className="fill-current font-mono text-[9px]" style={{ fill: ink }}>
                          {nd.dist[0]}/{nd.dist[1]} · n={nd.n}
                        </text>
                      </>
                    ) : (
                      <>
                        <text x={nd.x} y={(nd.y ?? 0) - 5} textAnchor="middle" className="fill-current font-mono text-[10.5px] font-bold" style={{ fill: "#E7E9F2" }}>
                          {featureLabel(nd.feature ?? 0)} ≤ {fmt(nd.threshold ?? 0, 1)}
                        </text>
                        <text x={nd.x} y={(nd.y ?? 0) + 9} textAnchor="middle" className="fill-current font-mono text-[9px]" style={{ fill: ink }}>
                          gain {fmt(nd.gain ?? 0, 2)} · n={nd.n}
                        </text>
                      </>
                    )}
                    {/* yes/no branch labels */}
                    {nd.left && nd.right && (
                      <>
                        <text x={(nd.x ?? 0) - 16} y={(nd.y ?? 0) + h / 2 + 13} textAnchor="end" className="fill-current font-mono text-[8.5px]" style={{ fill: ink, opacity: 0.75 }}>
                          yes
                        </text>
                        <text x={(nd.x ?? 0) + 16} y={(nd.y ?? 0) + h / 2 + 13} textAnchor="start" className="fill-current font-mono text-[8.5px]" style={{ fill: ink, opacity: 0.75 }}>
                          no
                        </text>
                      </>
                    )}
                  </g>
                );
              })}
            </svg>
            {hoverNode && (
              <GkTip px={hoverNode.x ?? 0} py={(hoverNode.y ?? 0) - 24} W={TW} H={TH}>
                {hoverNode.leaf ? (
                  <>
                    <span className="text-slate-300">leaf</span>
                    <div>
                      class {hoverNode.dist[1] > hoverNode.dist[0] ? "B" : "A"} · purity{" "}
                      <span className="text-white">{fmt(Math.max(...hoverNode.dist) / hoverNode.n, 3)}</span>
                    </div>
                    <div className="text-slate-400">
                      A: {hoverNode.dist[0]} · B: {hoverNode.dist[1]}
                    </div>
                  </>
                ) : (
                  <>
                    <span className="text-slate-300">split</span>
                    <div>
                      {featureLabel(hoverNode.feature ?? 0)} ≤ <span className="text-white">{fmt(hoverNode.threshold ?? 0, 2)}</span>
                    </div>
                    <div>
                      information gain: <span className="text-white">{fmt(hoverNode.gain ?? 0, 3)} bits</span>
                    </div>
                  </>
                )}
              </GkTip>
            )}
          </div>
        </div>

        {/* partition panel */}
        <div>
          <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-ink-3">training data + learned partition</p>
          <div className="gk-scroll gk-screen relative">
            <svg viewBox={`0 0 ${SW} ${SH}`} role="img" aria-label="Training scatter with the learned partition lines" style={{ width: "100%", height: "auto", display: "block" }}>
              {/* leaf regions shaded by predicted class (exact geometry) */}
              {leafRegions.map((r, i) => (
                <rect
                  key={`r${i}`}
                  x={px(r.x0)}
                  y={py(r.y1)}
                  width={Math.max(px(r.x1) - px(r.x0), 1)}
                  height={Math.max(py(r.y0) - py(r.y1), 1)}
                  fill={r.pred === 1 ? ramp[6] : ramp[0]}
                  opacity={0.05 + r.purity * 0.09}
                />
              ))}
              {/* split segments, clipped to each node's region */}
              {splitSegs.map((s, i) => {
                const depth = s.depth;
                const color = depth === 0 ? ramp[2] : ramp[4];
                if (s.feature === 0) {
                  const x = px(s.threshold);
                  return <line key={i} x1={x} y1={py(s.y0)} x2={x} y2={py(s.y1)} stroke={color} strokeWidth={depth === 0 ? 2 : 1.2} strokeDasharray={depth === 0 ? undefined : "5 4"} opacity={0.85} />;
                }
                const y = py(s.threshold);
                return <line key={i} x1={px(s.x0)} y1={y} x2={px(s.x1)} y2={y} stroke={color} strokeWidth={depth === 0 ? 2 : 1.2} strokeDasharray={depth === 0 ? undefined : "5 4"} opacity={0.85} />;
              })}
              {points.map((p, i) => (
                <GlowDot
                  key={i}
                  cx={px(p.x)}
                  cy={py(p.y)}
                  color={p.cls === 1 ? ramp[6] : ramp[0]}
                  r={3.4}
                  delay={i * 0.008}
                  dim={hoverPt !== null && hoverPt !== p}
                  label={`${p.cls === 1 ? "B" : "A"} (${fmt(p.x, 1)}, ${fmt(p.y, 1)})`}
                />
              ))}
              <text x={300} y={266} textAnchor="middle" className="fill-current text-[10.5px] font-semibold" style={{ fill: ink, opacity: 0.8 }}>
                {featureLabel(0)} →
              </text>
              <text x={18} y={135} textAnchor="middle" transform={`rotate(-90 18 135)`} className="fill-current text-[10.5px] font-semibold" style={{ fill: ink, opacity: 0.8 }}>
                {featureLabel(1)} →
              </text>
            </svg>
          </div>
        </div>
      </div>
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// demo data
// ---------------------------------------------------------------------------

/** The academy's real prerequisite network (subjects and their prerequisites). */
export function demoPrerequisiteNetwork(): { nodes: NetNode[]; edges: NetEdge[] } {
  const nodes: NetNode[] = [
    { id: "py", label: "Python", group: 0 },
    { id: "sql", label: "SQL", group: 1 },
    { id: "math", label: "Math", group: 2 },
    { id: "git", label: "Git", group: 3 },
    { id: "stats", label: "Statistics", group: 2 },
    { id: "numpy", label: "NumPy", group: 0 },
    { id: "pandas", label: "Pandas", group: 4 },
    { id: "ml", label: "ML", group: 5 },
    { id: "dl", label: "Deep Learning", group: 5 },
    { id: "viz", label: "Visualization", group: 4 },
  ];
  const edges: NetEdge[] = [
    { from: "py", to: "numpy", label: "needed for" },
    { from: "py", to: "pandas", label: "needed for" },
    { from: "numpy", to: "pandas", label: "builds on" },
    { from: "math", to: "stats", label: "prerequisite" },
    { from: "stats", to: "ml", label: "prerequisite" },
    { from: "pandas", to: "ml", label: "tooling" },
    { from: "numpy", to: "ml", label: "tooling" },
    { from: "ml", to: "dl", label: "prerequisite" },
    { from: "pandas", to: "viz", label: "tooling" },
    { from: "stats", to: "viz", label: "prerequisite" },
    { from: "sql", to: "ml", label: "data access" },
    { from: "git", to: "ml", label: "workflow" },
  ];
  return { nodes, edges };
}

/** Two-class 2-D training set (seeded gaussians) for the decision tree. */
export function demoClassPoints(): DTPoint[] {
  const rng = seeded(58);
  const gauss = () => {
    const u = Math.max(rng(), 1e-9);
    const v = Math.max(rng(), 1e-9);
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  const pts: DTPoint[] = [];
  for (let i = 0; i < 44; i++) pts.push({ x: 2.6 + gauss() * 0.95, y: 3.1 + gauss() * 0.85, cls: 0 });
  for (let i = 0; i < 44; i++) pts.push({ x: 5.3 + gauss() * 1.05, y: 6.1 + gauss() * 0.95, cls: 1 });
  return pts;
}
