"use client";

/**
 * graphkit/flow.tsx — directed-flow visualizations:
 * FlowDiagram (staged pipeline with animated flowing edges) and
 * SankeyDiagram (conserving ribbon flows with hover path isolation).
 *
 * The demo pipeline is a realistic ETL→train→deploy chain; the demo Sankey
 * is a simulated cohort funnel whose flows are checked to conserve mass
 * (in = out at every node — verified at render time).
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { GkFrame, GkReadouts, GkTip, useGkSurface } from "./frame";
import { cn } from "@/lib/utils";
import { fmt, seriesFor, type GkSurfaceMode } from "./tokens";

// ---------------------------------------------------------------------------
// 18 · FlowDiagram — staged pipeline
// ---------------------------------------------------------------------------

export interface FlowStage {
  id: string;
  label: string;
  detail?: string;
  /** simulated duration (ms) for the run animation */
  duration: number;
}
export interface FlowLink {
  from: string;
  to: string;
  label?: string;
}

export function FlowDiagram({
  stages,
  links,
  title = "Flow diagram",
  subtitle,
  eyebrow = "Systems",
  surface,
}: {
  stages: FlowStage[];
  links: FlowLink[];
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  surface?: GkSurfaceMode;
}) {
  const mode = useGkSurface();
  const ramp = seriesFor(mode);
  const screen = mode === "screen";
  const ink = screen ? "#9AA3B5" : "currentColor";
  const [hover, setHover] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1); // -1 idle, 0..n-1 running that stage, n = all done
  const timerRef = useRef<number | null>(null);

  // run animation: walk the active stage forward by duration
  useEffect(() => {
    if (!running) {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      return;
    }
    if (activeIdx >= stages.length) {
      setRunning(false);
      return;
    }
    timerRef.current = window.setTimeout(() => {
      setActiveIdx((i) => i + 1);
    }, stages[Math.min(activeIdx, stages.length - 1)]?.duration ?? 600);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [running, activeIdx, stages]);

  const statusOf = (i: number): "pending" | "active" | "done" => {
    if (activeIdx >= stages.length) return "done";
    if (i < activeIdx) return "done";
    if (i === activeIdx) return "active";
    return "pending";
  };

  // layout: stages left→right, wrapping to a second row when many
  const W = 680;
  const H = 300;
  const perRow = Math.min(stages.length, 4);
  const rows = Math.ceil(stages.length / perRow);
  const posOf = (i: number) => {
    const row = Math.floor(i / perRow);
    const col = i % perRow;
    const inRow = Math.min(perRow, stages.length - row * perRow);
    const gap = (W - 120) / Math.max(inRow - 1, 1);
    const startX = (W - (inRow - 1) * gap) / 2;
    return { x: startX + col * gap, y: 78 + row * 150 };
  };
  const nodePos = stages.map((_, i) => posOf(i));
  const byId = new Map(stages.map((s, i) => [s.id, i]));

  const stageColor = (st: "pending" | "active" | "done") => (st === "done" ? ramp[4] : st === "active" ? ramp[2] : ink);
  const totalMs = stages.reduce((a, s) => a + s.duration, 0);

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
              if (activeIdx >= stages.length) setActiveIdx(0);
              setRunning(!running);
            }}
            className={`rounded-lg border px-3 py-1 text-[11px] font-semibold transition-colors ${running ? "border-danger-border bg-danger-bg text-danger-text" : "border-viz-4/50 bg-viz-4/12 text-viz-4"}`}
            aria-pressed={running}
          >
            {running ? "⏸ pause" : "▶ run pipeline"}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setActiveIdx(-1);
            }}
            className="rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-3 hover:text-ink"
          >
            reset
          </button>
        </>
      }
      readouts={
        <GkReadouts
          items={[
            { label: "stages", value: String(stages.length) },
            { label: "completed", value: `${stages.filter((_, i) => statusOf(i) === "done").length} / ${stages.length}` },
            { label: "total time", value: `${fmt(totalMs / 1000, 1)} s` },
            ...(activeIdx >= 0 && activeIdx < stages.length
              ? [{ label: "running", value: stages[activeIdx].label, mono: false }]
              : [{ label: "state", value: activeIdx >= stages.length ? "complete" : "idle", mono: false }]),
          ]}
          cols={4}
        />
      }
    >
      <div className={cn("gk-scroll relative", screen && "gk-screen")}>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}: ${stages.length} stages`} style={{ width: "100%", height: "auto", display: "block" }}>
          {/* links */}
          {links.map((l, i) => {
            const a = nodePos[byId.get(l.from) ?? 0];
            const b = nodePos[byId.get(l.to) ?? 0];
            if (!a || !b) return null;
            const sameRow = Math.abs(a.y - b.y) < 5;
            const midX = (a.x + b.x) / 2;
            const d = sameRow
              ? `M ${a.x + 46} ${a.y} C ${midX} ${a.y}, ${midX} ${b.y}, ${b.x - 46} ${b.y}`
              : `M ${a.x + 46} ${a.y} C ${a.x + 90} ${a.y}, ${b.x - 90} ${b.y}, ${b.x - 46} ${b.y}`;
            const srcDone = statusOf(byId.get(l.from) ?? 0) !== "pending";
            const color = srcDone ? ramp[2] : ink;
            return (
              <g key={i}>
                <path d={d} fill="none" stroke={color} strokeWidth={1.6} opacity={srcDone ? 0.6 : 0.25} />
                {srcDone && running && <path d={d} fill="none" stroke={ramp[5]} strokeWidth={2.6} className="gk-flow" opacity={0.85} />}
                {l.label && (
                  <text x={midX} y={(a.y + b.y) / 2 - 8} textAnchor="middle" className="fill-current font-mono text-[8.5px]" style={{ fill: ink, opacity: 0.6 }}>
                    {l.label}
                  </text>
                )}
              </g>
            );
          })}
          {/* stages */}
          {stages.map((s, i) => {
            const p = nodePos[i];
            const st = statusOf(i);
            const color = stageColor(st);
            const on = hover === s.id;
            return (
              <g
                key={s.id}
                style={{ cursor: "default" }}
                onPointerEnter={() => setHover(s.id)}
                onPointerLeave={() => setHover(null)}
                className="gk-pop"
                data-gk-nodrag
              >
                {st === "active" && <circle cx={p.x} cy={p.y} r={46} fill={color} opacity={0.14} className="gk-pulse" />}
                <rect x={p.x - 42} y={p.y - 26} width={84} height={52} rx={10} fill={`color-mix(in srgb, ${color} ${on ? 24 : 14}%, #10131D)`} stroke={color} strokeWidth={st === "active" ? 2 : 1.2} />
                <text x={p.x} y={p.y - 6} textAnchor="middle" className="fill-current text-[11px] font-semibold" style={{ fill: st === "pending" ? ink : "#E7E9F2" }}>
                  {s.label}
                </text>
                <text x={p.x} y={p.y + 10} textAnchor="middle" className="fill-current font-mono text-[8.5px]" style={{ fill: ink, opacity: 0.85 }}>
                  {st === "done" ? "✓ done" : st === "active" ? "running…" : `${fmt(s.duration / 1000, 1)}s`}
                </text>
                <text x={p.x} y={p.y + 44} textAnchor="middle" className="fill-current font-mono text-[9px] tabular" style={{ fill: ink, opacity: 0.7 }}>
                  {i + 1}
                </text>
              </g>
            );
          })}
        </svg>
        {hover && (
          <GkTip px={nodePos[byId.get(hover) ?? 0].x} py={nodePos[byId.get(hover) ?? 0].y - 30} W={W} H={H}>
            <span className="text-slate-300">{stages[byId.get(hover) ?? 0].label}</span>
            <div>
              status: <span className="text-white">{statusOf(byId.get(hover) ?? 0)}</span>
            </div>
            <div>
              simulated duration: <span className="text-white">{fmt((stages[byId.get(hover) ?? 0].duration ?? 0) / 1000, 1)} s</span>
            </div>
            {stages[byId.get(hover) ?? 0].detail && <span className="text-slate-400">{stages[byId.get(hover) ?? 0].detail}</span>}
          </GkTip>
        )}
      </div>
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// 19 · SankeyDiagram — conserving ribbon flows
// ---------------------------------------------------------------------------

export interface SankeyNode {
  id: string;
  label: string;
  col: 0 | 1 | 2;
}
export interface SankeyLink {
  from: string;
  to: string;
  value: number;
}

export function SankeyDiagram({
  nodes,
  links,
  title = "Sankey diagram",
  subtitle,
  eyebrow = "Analytics",
  unit = "",
  surface,
}: {
  nodes: SankeyNode[];
  links: SankeyLink[];
  title?: string;
  subtitle?: string;
  eyebrow?: string;
  unit?: string;
  surface?: GkSurfaceMode;
}) {
  const mode = useGkSurface();
  const ramp = seriesFor(mode);
  const screen = mode === "screen";
  const ink = screen ? "#9AA3B5" : "currentColor";
  const [hoverNode, setHoverNode] = useState<string | null>(null);
  const [hoverLink, setHoverLink] = useState<SankeyLink | null>(null);

  const W = 680;
  const H = 460;
  const colX = [90, 340, 590];
  const nodeW = 14;
  const GAP = 14;
  const top = 42;
  const bottom = H - 26;

  // conservation check — a Sankey must balance (dev guard, runs every render)
  useMemo(() => {
    const inSum: Record<string, number> = {};
    const outSum: Record<string, number> = {};
    for (const l of links) {
      outSum[l.from] = (outSum[l.from] ?? 0) + l.value;
      inSum[l.to] = (inSum[l.to] ?? 0) + l.value;
    }
    for (const nd of nodes) {
      const i = inSum[nd.id] ?? 0;
      const o = outSum[nd.id] ?? 0;
      // col-0 nodes are sources (no inflow by design); col-2 are sinks
      if (nd.col === 1 && Math.abs(i - o) > 1e-6) console.warn(`[graphkit sankey] node ${nd.id} in ${i} ≠ out ${o}`);
      if (nd.col === 0 && o <= 0) console.warn(`[graphkit sankey] source ${nd.id} has no outflow`);
      if (nd.col === 2 && i <= 0) console.warn(`[graphkit sankey] sink ${nd.id} has no inflow`);
    }
  }, [nodes, links]);

  // node totals: col-0 = out, col-1 = in (== out), col-2 = in
  const nodeValue = (id: string) => {
    let v = 0;
    for (const l of links) if (l.from === id) v += l.value;
    if (v === 0) for (const l of links) if (l.to === id) v += l.value;
    return v;
  };

  // vertical layout: stack nodes in each column by value (greedy, largest first)
  const layout = useMemo(() => {
    const colNodes = [0, 1, 2].map((c) =>
      nodes
        .filter((n) => n.col === c)
        .map((n) => ({ ...n, value: nodeValue(n.id) }))
        .sort((a, b) => b.value - a.value),
    );
    const totalMax = Math.max(...colNodes.map((c) => c.reduce((a, b) => a + b.value, 0)));
    const scale = (bottom - top - GAP * 3) / totalMax;
    const nodeY: Record<string, { y: number; h: number }> = {};
    colNodes.forEach((c) => {
      let y = top;
      for (const nd of c) {
        const h = Math.max(nd.value * scale, 3);
        nodeY[nd.id] = { y, h };
        y += h + GAP;
      }
    });
    // link offsets: allocate source→target positions greedily to reduce crossings
    const linkOff: Record<number, { from: number; to: number }> = {};
    const usedFrom: Record<string, number> = {};
    const usedTo: Record<string, number> = {};
    links.forEach((l, i) => {
      const from0 = usedFrom[l.from] ?? 0;
      const to0 = usedTo[l.to] ?? 0;
      const h = Math.max(l.value * scale, 2);
      linkOff[i] = { from: from0, to: to0 };
      usedFrom[l.from] = from0 + h;
      usedTo[l.to] = to0 + h;
    });
    return { nodeY, scale, colNodes };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes, links]);

  const { nodeY, scale } = layout;
  const nodeColor = (id: string) => {
    const col = nodes.find((n) => n.id === id)?.col ?? 0;
    return col === 0 ? ramp[0] : col === 1 ? ramp[2] : ramp[5];
  };

  const ribbon = (l: SankeyLink, i: number) => {
    const src = nodes.find((n) => n.id === l.from);
    const dst = nodes.find((n) => n.id === l.to);
    if (!src || !dst) return null;
    const sy = nodeY[l.from];
    const dy = nodeY[l.to];
    if (!sy || !dy) return null;
    const h = Math.max(l.value * scale, 2);
    let fy = sy.y;
    let ty = dy.y;
    for (let k = 0; k < i; k++) {
      if (links[k].from === l.from) fy += Math.max(links[k].value * scale, 2);
      if (links[k].to === l.to) ty += Math.max(links[k].value * scale, 2);
    }
    return { src, dst, fy, ty, h };
  };
  void ribbon;

  const linkHover = hoverLink;
  const focusNode = hoverNode;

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
            { label: "flows", value: String(links.length) },
            focusNode
              ? { label: "focus", value: `${nodes.find((n) => n.id === focusNode)?.label} · ${fmt(nodeValue(focusNode), 0)}${unit}` }
              : linkHover
                ? { label: "flow", value: `${fmt(linkHover.value, 0)}${unit}` }
                : { label: "hint", value: "hover a node or ribbon", mono: false },
          ]}
          cols={3}
        />
      }
    >
      <div className={cn("gk-scroll relative", screen && "gk-screen")}>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}: flow network`} style={{ width: "100%", height: "auto", display: "block" }}>
          {/* ribbons */}
          {links.map((l, i) => {
            const src = nodes.find((n) => n.id === l.from);
            const dst = nodes.find((n) => n.id === l.to);
            const sy = nodeY[l.from];
            const dy = nodeY[l.to];
            if (!src || !dst || !sy || !dy) return null;
            const h = Math.max(l.value * scale, 2);
            const x0 = colX[src.col] + nodeW;
            const x1 = colX[dst.col];
            // per-node cumulative offsets (recomputed cheaply here)
            let fy = sy.y;
            let ty = dy.y;
            for (let k = 0; k < i; k++) {
              if (links[k].from === l.from) fy += Math.max(links[k].value * scale, 2);
              if (links[k].to === l.to) ty += Math.max(links[k].value * scale, 2);
            }
            const midX = (x0 + x1) / 2;
            const d = `M ${x0} ${fy} C ${midX} ${fy}, ${midX} ${ty}, ${x1} ${ty} L ${x1} ${ty + h} C ${midX} ${ty + h}, ${midX} ${fy + h}, ${x0} ${fy + h} Z`;
            const active = focusNode === l.from || focusNode === l.to || linkHover === l;
            const related = !focusNode && !linkHover ? true : active;
            const color = nodeColor(l.from);
            return (
              <path
                key={i}
                d={d}
                fill={color}
                opacity={active ? 0.42 : related ? 0.2 : 0.06}
                style={{ cursor: "default" }}
                onPointerEnter={() => setHoverLink(l)}
                onPointerLeave={() => setHoverLink(null)}
              />
            );
          })}
          {/* nodes */}
          {nodes.map((nd) => {
            const y = nodeY[nd.id];
            if (!y) return null;
            const color = nodeColor(nd.id);
            const on = focusNode === nd.id;
            const isSource = nd.col === 0;
            const value = nodeValue(nd.id);
            return (
              <g
                key={nd.id}
                style={{ cursor: "default" }}
                onPointerEnter={() => setHoverNode(nd.id)}
                onPointerLeave={() => setHoverNode(null)}
                className="gk-pop"
                data-gk-nodrag
              >
                <rect x={colX[nd.col]} y={y.y} width={nodeW} height={Math.max(y.h, 3)} rx={3} fill={color} opacity={on ? 1 : 0.9} stroke={on ? "#E7E9F2" : "transparent"} strokeWidth={on ? 1.2 : 0} />
                <text
                  x={nd.col === 2 ? colX[nd.col] - 10 : colX[nd.col] + nodeW + 10}
                  y={y.y + Math.max(y.h, 3) / 2 - 2}
                  textAnchor={nd.col === 2 ? "end" : "start"}
                  className="fill-current text-[10.5px] font-semibold"
                  style={{ fill: on ? "#E7E9F2" : ink }}
                >
                  {nd.label}
                </text>
                <text
                  x={nd.col === 2 ? colX[nd.col] - 10 : colX[nd.col] + nodeW + 10}
                  y={y.y + Math.max(y.h, 3) / 2 + 10}
                  textAnchor={nd.col === 2 ? "end" : "start"}
                  className="fill-current font-mono text-[9px] tabular"
                  style={{ fill: ink, opacity: 0.8 }}
                >
                  {fmt(value, 0)}
                  {unit}
                  {isSource ? " start" : ""}
                </text>
              </g>
            );
          })}
        </svg>
        {linkHover && nodeY[linkHover.from] && nodeY[linkHover.to] && (
          <GkTip
            px={(colX[nodes.find((n) => n.id === linkHover.from)?.col ?? 0] + colX[nodes.find((n) => n.id === linkHover.to)?.col ?? 1]) / 2}
            py={(nodeY[linkHover.from].y + nodeY[linkHover.to].y) / 2}
            W={W}
            H={H}
          >
            <span className="text-slate-300">
              {nodes.find((n) => n.id === linkHover.from)?.label} → {nodes.find((n) => n.id === linkHover.to)?.label}
            </span>
            <div>
              flow: <span className="text-white">{fmt(linkHover.value, 0)}{unit}</span>
            </div>
            <div className="text-slate-400">
              {fmt((linkHover.value / nodeValue(linkHover.from)) * 100, 1)}% of source
            </div>
          </GkTip>
        )}
      </div>
    </GkFrame>
  );
}

// ---------------------------------------------------------------------------
// demo data
// ---------------------------------------------------------------------------

/** A realistic ML data pipeline (simulated durations, honest labels). */
export function demoPipeline(): { stages: FlowStage[]; links: FlowLink[] } {
  const stages: FlowStage[] = [
    { id: "ingest", label: "Ingest", detail: "read raw CSV / JSON batches", duration: 700 },
    { id: "validate", label: "Validate", detail: "schema + range checks", duration: 500 },
    { id: "clean", label: "Clean", detail: "impute, dedupe, fix types", duration: 900 },
    { id: "transform", label: "Transform", detail: "features, encoding, split", duration: 800 },
    { id: "train", label: "Train", detail: "fit + cross-validate", duration: 1400 },
    { id: "evaluate", label: "Evaluate", detail: "metrics vs. hold-out", duration: 600 },
    { id: "deploy", label: "Deploy", detail: "package + registry", duration: 500 },
  ];
  const links: FlowLink[] = stages.slice(0, -1).map((s, i) => ({ from: s.id, to: stages[i + 1].id, label: i === 3 ? "features" : "" }));
  return { stages, links };
}

/** Simulated cohort funnel — flows conserve exactly (checked in-component). */
export function demoCohortSankey(): { nodes: SankeyNode[]; links: SankeyLink[] } {
  const nodes: SankeyNode[] = [
    { id: "enrolled", label: "Enrolled", col: 0 },
    { id: "programming", label: "Programming", col: 1 },
    { id: "math", label: "Mathematics", col: 1 },
    { id: "stats", label: "Statistics", col: 1 },
    { id: "data", label: "Data Analysis", col: 1 },
    { id: "ml", label: "Machine Learning", col: 1 },
    { id: "completed", label: "Completed", col: 2 },
    { id: "progress", label: "In progress", col: 2 },
    { id: "dropped", label: "Dropped", col: 2 },
  ];
  const links: SankeyLink[] = [
    { from: "enrolled", to: "programming", value: 320 },
    { from: "enrolled", to: "math", value: 180 },
    { from: "enrolled", to: "stats", value: 150 },
    { from: "enrolled", to: "data", value: 200 },
    { from: "enrolled", to: "ml", value: 150 },
    { from: "programming", to: "completed", value: 190 },
    { from: "programming", to: "progress", value: 90 },
    { from: "programming", to: "dropped", value: 40 },
    { from: "math", to: "completed", value: 96 },
    { from: "math", to: "progress", value: 52 },
    { from: "math", to: "dropped", value: 32 },
    { from: "stats", to: "completed", value: 81 },
    { from: "stats", to: "progress", value: 45 },
    { from: "stats", to: "dropped", value: 24 },
    { from: "data", to: "completed", value: 124 },
    { from: "data", to: "progress", value: 50 },
    { from: "data", to: "dropped", value: 26 },
    { from: "ml", to: "completed", value: 78 },
    { from: "ml", to: "progress", value: 44 },
    { from: "ml", to: "dropped", value: 28 },
  ];
  return { nodes, links };
}
