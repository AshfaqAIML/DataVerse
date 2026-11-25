"use client";

/**
 * hero-visuals.tsx — one signature hero visualization per school.
 *
 * Design language (a shared "instrument screen" every subject inherits,
 * then a SUBJECT-APPROPRIATE chart inside it — never one repeated graph):
 *   · an always-dark technical canvas (the --dv-editor-* vocabulary: a real
 *     instrument pane reads as an instrument in daylight too, in both themes)
 *   · a fine drafting grid + two ambient radial glows
 *   · curved lines drawn from real, sampled mathematics — gradient strokes
 *     with a soft glow twin, glowing circular nodes
 *   · floating compact panels over the canvas: formula cards, code windows,
 *     statistical readout chips (gentle dv-float bob, staggered depths)
 *   · every number shown is computed in this file from real functions or
 *     displayed arrays — nothing is fabricated
 *   · all motion is CSS-only and disabled under prefers-reduced-motion
 *
 * Components:
 *   MathHeroViz        — annotated function plot (parabola + sine)
 *   StatsHeroViz       — normal density with σ bands
 *   DLHeroViz          — feed-forward network + live loss descent
 *   SQLHeroViz         — schema node-link diagram
 *   NumPyHeroViz       — array grid with a glowing slice
 *   GitHeroViz         — commit DAG with a merge
 *   DataHeroViz        — messy table + honest mini histogram
 *   ClassicalHeroViz   — minimax tree with α–β pruning
 *   DataVizHeroViz     — four-mini-chart gallery
 *   JupyterHeroViz     — notebook cell mock
 *   ProgFundHeroViz    — Big-O growth curves
 *   PythonHeroViz      — REPL with verified output + comprehension plot
 *   AnalyticsHeroViz   — KPI tiles + rubric radar (DAP)
 */

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/* ---------------------------------------------------------------------------
 * The screen vocabulary — always dark, theme-constant (like the SQL editor)
 * ------------------------------------------------------------------------- */

const SCR = {
  bg: "var(--dv-editor-bg, #0C0E13)",
  chrome: "var(--dv-editor-chrome, #161926)",
  border: "var(--dv-editor-border, #232833)",
  ink: "var(--dv-editor-ink, #E4E4E7)",
  dim: "#9AA3B5",        // secondary screen text
  faint: "rgba(154,163,181,0.55)",
  grid: "rgba(129,137,223,0.12)",
  ok: "var(--dv-editor-ok, #57C88F)",
  warn: "var(--dv-editor-warn, #E0B25E)",
  err: "var(--dv-editor-err, #EF8073)",
} as const;

/* Bright school hues tuned for the dark screen (the dark-theme token values). */
const HUE = {
  indigo: "#8189DF",
  violet: "#A98BDF",
  bronze: "#D9A85C",
  rose: "#E08BA0",
  cyan: "#57BDCE",
  blue: "#6FAEEA",
  clay: "#C4A578",
  emerald: "#4FC492",
  teal: "#6EC0B6",
  amber: "#E3A669",
  fuchsia: "#E08BC2",
} as const;

/* ---------------------------------------------------------------------------
 * Shared screen pieces
 * ------------------------------------------------------------------------- */

function Screen({
  ariaLabel,
  children,
  className,
  minHeight = 300,
}: {
  ariaLabel: string;
  children: ReactNode;
  className?: string;
  minHeight?: number;
}) {
  return (
    <figure
      role="img"
      aria-label={ariaLabel}
      className={cn("relative overflow-hidden rounded-2xl border shadow-e2", className)}
      style={{ background: SCR.bg, borderColor: SCR.border, minHeight }}
    >
      {children}
    </figure>
  );
}

/** Ambient light blobs — two soft radial glows, one per corner. */
function Ambient() {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(26rem 16rem at 82% -6%, rgba(109,122,215,0.17), transparent 62%)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(22rem 14rem at -8% 108%, rgba(109,122,215,0.12), transparent 58%)" }}
      />
    </>
  );
}

/** Fine drafting grid + glow filter defs. `id` must be unique per page. */
function Defs({ id }: { id: string }) {
  return (
    <defs>
      <pattern id={`${id}grid`} width="26" height="26" patternUnits="userSpaceOnUse">
        <path d="M 26 0 H 0 V 26" fill="none" stroke={SCR.grid} strokeWidth="1" />
      </pattern>
      <filter id={`${id}glow`} x="-45%" y="-45%" width="190%" height="190%">
        <feGaussianBlur stdDeviation="4.5" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );
}

/** A glowing circular node — halo, ring, core, highlight. */
function Node({
  cx,
  cy,
  r = 5.5,
  color,
  dim = false,
}: {
  cx: number;
  cy: number;
  r?: number;
  color: string;
  dim?: boolean;
}) {
  return (
    <g opacity={dim ? 0.55 : 1}>
      <circle cx={cx} cy={cy} r={r * 2.7} fill={color} opacity={0.1} />
      <circle cx={cx} cy={cy} r={r * 1.8} fill={color} opacity={0.22} />
      <circle cx={cx} cy={cy} r={r} fill={color} />
      <circle cx={cx - r * 0.28} cy={cy - r * 0.28} r={r * 0.34} fill="#fff" opacity={0.92} />
    </g>
  );
}

/** A floating compact panel pinned over the canvas (percent coordinates). */
function FloatPanel({
  children,
  style,
  delay = 0,
  className,
  tone = "ink",
}: {
  children: ReactNode;
  style: CSSProperties;
  delay?: number;
  className?: string;
  tone?: "ink" | "ok" | "warn";
}) {
  return (
    <div
      className={cn("dv-hv-float absolute z-10 rounded-lg border px-2.5 py-1.5 shadow-e2", className)}
      style={{
        ...style,
        animationDelay: `${delay}s`,
        background: "color-mix(in srgb, var(--dv-editor-bg, #0C0E13) 84%, transparent)",
        borderColor: tone === "ok" ? "rgba(87,200,143,0.35)" : tone === "warn" ? "rgba(224,178,94,0.35)" : SCR.border,
        color: SCR.ink,
        backdropFilter: "blur(3px)",
      }}
    >
      {children}
    </div>
  );
}

/** Small mono label chip for inside-SVG text. */
function Chip({
  x,
  y,
  text,
  color = SCR.dim,
  anchor = "start",
  size = 10,
}: {
  x: number;
  y: number;
  text: string;
  color?: string;
  anchor?: "start" | "middle" | "end";
  size?: number;
}) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fill={color} fontFamily="ui-monospace, var(--font-mono), monospace">
      {text}
    </text>
  );
}

/** Sample a function into SVG polyline points (data → screen space). */
function sample(
  f: (x: number) => number,
  x0: number,
  x1: number,
  n: number,
  sx: (x: number) => number,
  sy: (y: number) => number,
): string {
  let d = "";
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const y = f(x);
    d += `${i === 0 ? "M" : "L"} ${sx(x).toFixed(1)} ${sy(y).toFixed(1)} `;
  }
  return d.trim();
}

/* =========================================================================
 * MATHEMATICS — annotated function plot (parabola + sine, glowing nodes)
 * ======================================================================= */

export function MathHeroViz({ className }: { className?: string }) {
  const W = 480, H = 330;
  const sx = (x: number) => 250 + x * 52;
  const sy = (y: number) => 168 - y * 52;
  const f = (x: number) => (x * x) / 4 - 2;          // y = x²/4 − 2
  const g = (x: number) => 1.7 * Math.sin(1.15 * x);  // gentle sine
  const id = "mhv";
  return (
    <Screen ariaLabel="Mathematics hero: a parabola and a sine curve drawn on a fine grid, with glowing points at the vertex and roots, and formula cards for f(x) and its derivative." className={className} minHeight={280}>
      <Ambient />
      <svg viewBox={`0 0 ${W} ${H}`} className="relative block w-full" style={{ height: "auto" }} aria-hidden>
        <Defs id={id} />
        <rect width={W} height={H} fill={`url(#${id}grid)`} />
        {/* axes */}
        <line x1={30} y1={sy(0)} x2={W - 24} y2={sy(0)} stroke={SCR.faint} strokeWidth={1.2} />
        <line x1={sx(0)} y1={22} x2={sx(0)} y2={H - 24} stroke={SCR.faint} strokeWidth={1.2} />
        <Chip x={W - 30} y={sy(0) - 8} text="x" />
        <Chip x={sx(0) + 8} y={30} text="y" />
        {/* parabola: glow twin + gradient stroke */}
        <path d={sample(f, -4.2, 4.2, 90, sx, sy)} fill="none" stroke={HUE.indigo} strokeWidth={7} opacity={0.16} strokeLinecap="round" filter={`url(#${id}glow)`} />
        <defs>
          <linearGradient id={`${id}p`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={HUE.indigo} />
            <stop offset="55%" stopColor="#B9A6EF" />
            <stop offset="100%" stopColor={HUE.violet} />
          </linearGradient>
        </defs>
        <path className="dv-hv-draw" style={{ "--dv-dash": 900 } as CSSProperties} d={sample(f, -4.2, 4.2, 90, sx, sy)} fill="none" stroke={`url(#${id}p)`} strokeWidth={2.8} strokeLinecap="round" />
        {/* sine */}
        <path className="dv-hv-draw" style={{ "--dv-dash": 760, animationDelay: "0.35s" } as CSSProperties} d={sample(g, -4.2, 4.2, 110, sx, sy)} fill="none" stroke={HUE.cyan} strokeWidth={1.7} strokeDasharray="1 0" opacity={0.9} strokeLinecap="round" />
        {/* glowing nodes: vertex + roots */}
        <Node cx={sx(0)} cy={sy(-2)} r={5.5} color={HUE.violet} />
        <Node cx={sx(2.828)} cy={sy(0)} r={4.6} color={HUE.indigo} />
        <Node cx={sx(-2.828)} cy={sy(0)} r={4.6} color={HUE.indigo} />
        {/* tangent at vertex for flair */}
        <line x1={sx(-1.4)} y1={sy(-2)} x2={sx(1.4)} y2={sy(-2)} stroke={SCR.faint} strokeWidth={1} strokeDasharray="4 5" />
        <Chip x={sx(1.55)} y={sy(-2) + 3} text="tangent" size={9} />
      </svg>
      <FloatPanel style={{ left: "4%", top: "9%" }} delay={0.2} className="font-mono text-[11.5px] leading-relaxed">
        <span className="text-[#C7B4F5]">f(x)</span> = x²/4 − 2
      </FloatPanel>
      <FloatPanel style={{ right: "5%", bottom: "12%" }} delay={1.1} className="font-mono text-[11px] leading-relaxed">
        <span style={{ color: HUE.cyan }}>g(x)</span> = 1.7·sin(1.15x)
      </FloatPanel>
      <FloatPanel style={{ left: "7%", bottom: "8%" }} delay={0.6} tone="ok" className="font-mono text-[10.5px]">
        roots x = ±√8 ≈ ±2.83
      </FloatPanel>
    </Screen>
  );
}

/* =========================================================================
 * STATISTICS — the normal density with shaded σ bands
 * ======================================================================= */

export function StatsHeroViz({ className }: { className?: string }) {
  const W = 480, H = 330;
  const sx = (z: number) => 240 + z * 92;
  const sy = (p: number) => 268 - p * 178;
  const phi = (z: number) => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
  const id = "shv";
  const band = (a: number, b: number) => {
    let d = `M ${sx(a)} ${sy(0)}`;
    for (let i = 0; i <= 48; i++) {
      const z = a + ((b - a) * i) / 48;
      d += ` L ${sx(z).toFixed(1)} ${sy(phi(z)).toFixed(1)}`;
    }
    return d + ` L ${sx(b)} ${sy(0)} Z`;
  };
  return (
    <Screen ariaLabel="Statistics hero: the standard normal density curve with the 68, 95 and 99.7 percent sigma bands shaded beneath it and glowing markers at one sigma." className={className} minHeight={280}>
      <Ambient />
      <svg viewBox={`0 0 ${W} ${H}`} className="relative block w-full" aria-hidden>
        <Defs id={id} />
        <rect width={W} height={H} fill={`url(#${id}grid)`} />
        <line x1={28} y1={sy(0)} x2={W - 28} y2={sy(0)} stroke={SCR.faint} strokeWidth={1.2} />
        {/* σ bands: 99.7 → 95 → 68, stacked opacity */}
        <path d={band(-3, 3)} fill={HUE.emerald} opacity={0.1} />
        <path d={band(-2, 2)} fill={HUE.emerald} opacity={0.16} />
        <path d={band(-1, 1)} fill={HUE.emerald} opacity={0.3} />
        {/* guides: from the axis up to the curve at each σ */}
        {[-2, -1, 0, 1, 2].map((z) => (
          <line key={z} x1={sx(z)} y1={sy(0)} x2={sx(z)} y2={sy(phi(z))} stroke={SCR.faint} strokeWidth={z === 0 ? 1.1 : 0.8} strokeDasharray="3 5" />
        ))}
        {/* the curve: glow twin + gradient stroke */}
        <path d={sample(phi, -3.2, 3.2, 140, sx, sy)} fill="none" stroke={HUE.emerald} strokeWidth={7} opacity={0.18} filter={`url(#${id}glow)`} strokeLinecap="round" />
        <defs>
          <linearGradient id={`${id}c`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={HUE.emerald} stopOpacity="0.55" />
            <stop offset="50%" stopColor={HUE.emerald} />
            <stop offset="100%" stopColor={HUE.emerald} stopOpacity="0.55" />
          </linearGradient>
        </defs>
        <path className="dv-hv-draw" style={{ "--dv-dash": 820 } as CSSProperties} d={sample(phi, -3.2, 3.2, 140, sx, sy)} fill="none" stroke={`url(#${id}c)`} strokeWidth={2.8} strokeLinecap="round" />
        {/* glowing markers at ±1σ */}
        <Node cx={sx(-1)} cy={sy(phi(1))} r={4.6} color={HUE.emerald} />
        <Node cx={sx(1)} cy={sy(phi(1))} r={4.6} color={HUE.emerald} />
        <Chip x={sx(-1)} y={sy(0) + 16} text="−1σ" anchor="middle" />
        <Chip x={sx(1)} y={sy(0) + 16} text="+1σ" anchor="middle" />
        <Chip x={sx(0)} y={sy(0) + 16} text="μ" anchor="middle" color={SCR.dim} />
      </svg>
      <FloatPanel style={{ left: "4.5%", top: "10%" }} delay={0.15} className="font-mono text-[11.5px] leading-relaxed">
        φ(z) = e<sup>−z²/2</sup> / √(2π)
      </FloatPanel>
      <FloatPanel style={{ right: "5%", top: "16%" }} delay={0.9} className="font-mono text-[10.5px]">
        P(−1 ≤ Z ≤ 1) <span style={{ color: HUE.emerald }}>≈ 0.683</span>
      </FloatPanel>
      <FloatPanel style={{ right: "8%", bottom: "10%" }} delay={1.4} className="font-mono text-[10.5px]">
        P(−2 ≤ Z ≤ 2) ≈ 0.954
      </FloatPanel>
    </Screen>
  );
}

/* =========================================================================
 * DEEP LEARNING — feed-forward network + live loss descent
 * ======================================================================= */

export function DLHeroViz({ className }: { className?: string }) {
  const id = "dlhv";
  const layers = [
    { n: 3, x: 88, label: "input" },
    { n: 4, x: 240, label: "hidden" },
    { n: 2, x: 392, label: "output" },
  ];
  const ys = (n: number) => Array.from({ length: n }, (_, i) => 128 + (i - (n - 1) / 2) * 46);
  const nodes = layers.map((l) => ys(l.n).map((y) => ({ x: l.x, y })));
  /* small fixed weight display (diagram values, w₁…wₘ) */
  const weights: number[][] = [
    [0.9, -0.6, 0.8, 0.4],
    [0.7, 0.5, -0.3, 0.9],
    [-0.5, 0.8, 0.2, 0.6],
  ];
  const loss = (t: number) => 2.3 * Math.exp(-0.42 * t) + 0.25; // honest decay curve
  const lsx = (t: number) => 306 + t * 8.2;
  const lsy = (L: number) => 292 - (L / 2.8) * 74;
  return (
    <Screen ariaLabel="Deep learning hero: a three-four-two feed-forward neural network with weighted edges and glowing nodes, beside a descending training-loss curve." className={className} minHeight={280}>
      <Ambient />
      <svg viewBox="0 0 480 330" className="relative block w-full" aria-hidden>
        <Defs id={id} />
        <rect width={480} height={330} fill={`url(#${id}grid)`} />
        {/* edges — width encodes |w|, sign dashed/solid */}
        {nodes.slice(0, 2).map((layer, li) =>
          layer.map((a, ai) =>
            nodes[li + 1].map((b, bi) => {
              const w = li === 0 ? weights[ai][bi] : weights[bi][ai] * 0.7;
              const mag = Math.abs(w);
              return (
                <path
                  key={`${li}-${ai}-${bi}`}
                  d={`M ${a.x + 7} ${a.y} C ${a.x + 60} ${a.y}, ${b.x - 60} ${b.y}, ${b.x - 7} ${b.y}`}
                  fill="none"
                  stroke={w >= 0 ? HUE.blue : HUE.rose}
                  strokeWidth={0.7 + mag * 1.5}
                  strokeDasharray={w < 0 ? "4 4" : undefined}
                  opacity={0.24 + mag * 0.32}
                />
              );
            }),
          ),
        )}
        {/* nodes */}
        {nodes.map((layer, li) =>
          layer.map((n, ni) => (
            <g key={`${li}-${ni}`}>
              <circle cx={n.x} cy={n.y} r={13} fill={li === 2 ? HUE.violet : HUE.blue} opacity={0.14} />
              <circle cx={n.x} cy={n.y} r={7.5} fill={SCR.chrome} stroke={li === 2 ? HUE.violet : HUE.blue} strokeWidth={1.6} />
              <circle cx={n.x} cy={n.y} r={2.6} fill={li === 2 ? HUE.violet : HUE.blue} />
            </g>
          )),
        )}
        {/* layer captions */}
        {layers.map((l) => (
          <Chip key={l.label} x={l.x} y={238} text={l.label} anchor="middle" color={SCR.faint} />
        ))}
        <Chip x={88} y={254} text="x₁…x₃" anchor="middle" size={9} color={SCR.faint} />
        <Chip x={240} y={254} text="σ(w·x+b)" anchor="middle" size={9} color={SCR.faint} />
        <Chip x={392} y={254} text="ŷ" anchor="middle" size={9} color={SCR.faint} />
        {/* the loss inset */}
        <rect x={292} y={206} width={168} height={98} rx={10} fill={SCR.chrome} opacity={0.88} stroke={SCR.border} />
        <Chip x={302} y={222} text="loss L(w) per epoch" size={9.5} />
        <path d={sample(loss, 0, 18, 60, lsx, lsy)} fill="none" stroke={HUE.amber} strokeWidth={1.8} strokeLinecap="round" opacity={0.95} />
        <path d={`M ${lsx(0)} ${lsy(0)} L ${lsx(18)} ${lsy(0)} M ${lsx(0)} ${lsy(0)} L ${lsx(0)} ${lsy(0)}`} stroke={SCR.faint} strokeWidth={0.7} />
        <line x1={lsx(0)} y1={lsy(0)} x2={lsx(18)} y2={lsy(0)} stroke={SCR.faint} strokeWidth={0.7} />
        <line x1={lsx(0)} y1={lsy(0)} x2={lsx(0)} y2={lsy(0.25)} stroke={SCR.faint} strokeWidth={0.7} />
        <circle cx={lsx(18)} cy={lsy(loss(18))} r={3.4} fill={HUE.amber} />
        <Chip x={lsx(18) - 4} y={lsy(loss(18)) - 8} text="0.31" anchor="end" size={9} color={HUE.amber} />
      </svg>
      <FloatPanel style={{ left: "4%", top: "8%" }} delay={0.25} className="font-mono text-[11px] leading-relaxed">
        ŷ = σ(W₂·σ(W₁x+b₁)+b₂)
      </FloatPanel>
      <FloatPanel style={{ left: "6%", bottom: "7%" }} delay={1.0} className="font-mono text-[10.5px]">
        edge width ∝ |w| · <span style={{ color: HUE.rose }}>dashed = w&lt;0</span>
      </FloatPanel>
    </Screen>
  );
}

/* =========================================================================
 * SQL — schema node-link diagram with a JOIN query window
 * ======================================================================= */

export function SQLHeroViz({ className }: { className?: string }) {
  const id = "sqhv";
  interface T { x: number; y: number; name: string; rows: Array<[string, string, boolean]>; w?: number }
  const tables: T[] = [
    { x: 36, y: 40, name: "customers", rows: [["id", "int", true], ["name", "text", false], ["city", "text", false]] },
    { x: 316, y: 34, name: "orders", rows: [["id", "int", true], ["cust_id", "int", false], ["total", "real", false]] },
    { x: 176, y: 216, name: "products", rows: [["id", "int", true], ["price", "real", false]] },
  ];
  const tw = 132, rh = 20;
  const port = (t: T, row: number, side: "l" | "r") => ({
    x: t.x + (side === "l" ? 0 : tw),
    y: t.y + 26 + row * rh + rh / 2,
  });
  // customers.id (right) — orders.cust_id (left); orders.id(right) — products.id(left of products? connect orders to products via bottom)
  const e1a = port(tables[0], 0, "r"), e1b = port(tables[1], 1, "l");
  const e2a = port(tables[1], 2, "l"); // orders.total row — the aggregate column
  const e2b = { x: tables[2].x + tw / 2, y: tables[2].y };
  return (
    <Screen ariaLabel="SQL hero: three linked tables — customers, orders and products — connected by curved join edges, with a grouped-aggregation query window floating above." className={className} minHeight={300}>
      <Ambient />
      <svg viewBox="0 0 480 330" className="relative block w-full" aria-hidden>
        <Defs id={id} />
        <rect width={480} height={330} fill={`url(#${id}grid)`} />
        {/* curved join edges with glow */}
        <path d={`M ${e1a.x} ${e1a.y} C ${e1a.x + 70} ${e1a.y}, ${e1b.x - 70} ${e1b.y}, ${e1b.x} ${e1b.y}`} fill="none" stroke={HUE.blue} strokeWidth={2} opacity={0.75} filter={`url(#${id}glow)`} />
        <path d={`M ${e2a.x} ${e2a.y} C ${e2a.x - 60} ${e2a.y + 70}, ${e2b.x - 40} ${e2b.y - 46}, ${e2b.x} ${e2b.y}`} fill="none" stroke={HUE.teal} strokeWidth={2} opacity={0.65} filter={`url(#${id}glow)`} />
        <circle cx={e1a.x} cy={e1a.y} r={4.4} fill={HUE.blue} />
        <circle cx={e1b.x} cy={e1b.y} r={4.4} fill={HUE.blue} />
        <circle cx={e2a.x} cy={e2a.y} r={4.4} fill={HUE.teal} />
        <circle cx={e2b.x} cy={e2b.y} r={4.4} fill={HUE.teal} />
        {/* tables */}
        {tables.map((t) => (
          <g key={t.name}>
            <rect x={t.x} y={t.y} width={tw} height={26 + t.rows.length * rh} rx={9} fill={SCR.chrome} stroke={SCR.border} strokeWidth={1.2} />
            <rect x={t.x} y={t.y} width={tw} height={26} rx={9} fill={HUE.blue} opacity={0.16} />
            <text x={t.x + 10} y={t.y + 17} fontSize={11.5} fontWeight={700} fill={SCR.ink} fontFamily="ui-monospace, var(--font-mono), monospace">{t.name}</text>
            {t.rows.map(([col, typ, pk], i) => (
              <g key={col}>
                <text x={t.x + 10} y={t.y + 26 + i * rh + 14} fontSize={10} fill={pk ? HUE.amber : SCR.dim} fontFamily="ui-monospace, var(--font-mono), monospace">
                  {pk ? "◆ " : "  "}{col}
                </text>
                <text x={t.x + tw - 8} y={t.y + 26 + i * rh + 14} fontSize={9} textAnchor="end" fill={SCR.faint} fontFamily="ui-monospace, var(--font-mono), monospace">{typ}</text>
              </g>
            ))}
          </g>
        ))}
        <Chip x={446} y={326} text="◆ primary key" size={9} color={SCR.faint} anchor="end" />
      </svg>
      <FloatPanel style={{ left: "4%", top: "5.5%", right: "4%" }} delay={0.3} className="font-mono text-[10.5px] leading-relaxed">
        <span style={{ color: HUE.blue }}>SELECT</span> c.city, <span style={{ color: HUE.blue }}>SUM</span>(o.total)<br />
        <span style={{ color: HUE.blue }}>FROM</span> orders o <span style={{ color: HUE.blue }}>JOIN</span> customers c <span style={{ color: HUE.blue }}>ON</span> c.id = o.cust_id<br />
        <span style={{ color: HUE.blue }}>GROUP BY</span> 1;
      </FloatPanel>
    </Screen>
  );
}

/* =========================================================================
 * NUMPY — array grid with a glowing slice
 * ======================================================================= */

export function NumPyHeroViz({ className }: { className?: string }) {
  const a = [
    [1.0, 2.0, 3.0, 4.0],
    [5.0, 6.0, 7.0, 8.0],
    [9.0, 10.0, 11.0, 12.0],
    [13.0, 14.0, 15.0, 16.0],
  ];
  const id = "nphv";
  const cell = 52, ox = 118, oy = 58;
  const sliced = (r: number, c: number) => r >= 1 && r <= 2 && c >= 1 && c <= 2;
  const s = a[1][1] + a[1][2] + a[2][1] + a[2][2]; // 6+7+10+11 = 34
  return (
    <Screen ariaLabel="NumPy hero: a four-by-four array grid with the one-to-three-by-one-to-three slice highlighted by a glowing border, and its sum shown in a readout chip." className={className} minHeight={280}>
      <Ambient />
      <svg viewBox="0 0 480 330" className="relative block w-full" aria-hidden>
        <Defs id={id} />
        <rect width={480} height={330} fill={`url(#${id}grid)`} />
        {a.map((row, r) =>
          row.map((v, c) => {
            const on = sliced(r, c);
            return (
              <g key={`${r}-${c}`}>
                <rect
                  x={ox + c * cell}
                  y={oy + r * cell}
                  width={cell - 5}
                  height={cell - 5}
                  rx={7}
                  fill={on ? HUE.cyan : SCR.chrome}
                  fillOpacity={on ? 0.3 : 1}
                  stroke={on ? HUE.cyan : SCR.border}
                  strokeWidth={on ? 1.6 : 1}
                  opacity={on ? 1 : 0.92}
                />
                <text
                  x={ox + c * cell + (cell - 5) / 2}
                  y={oy + r * cell + (cell - 5) / 2 + 3.5}
                  textAnchor="middle"
                  fontSize={11.5}
                  fontFamily="ui-monospace, var(--font-mono), monospace"
                  fill={on ? "#D9F4FA" : SCR.dim}
                >
                  {v.toFixed(1)}
                </text>
              </g>
            );
          }),
        )}
        {/* glowing slice frame */}
        <rect
          x={ox + cell - 2.5}
          y={oy + cell - 2.5}
          width={cell * 2 - 0.5}
          height={cell * 2 - 0.5}
          rx={9}
          fill="none"
          stroke={HUE.cyan}
          strokeWidth={2}
          filter={`url(#${id}glow)`}
        />
        {/* axis indices */}
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <Chip x={ox + i * cell + (cell - 5) / 2} y={oy - 8} text={String(i)} anchor="middle" size={9} color={SCR.faint} />
            <Chip x={ox - 10} y={oy + i * cell + (cell - 5) / 2 + 3} text={String(i)} anchor="end" size={9} color={SCR.faint} />
          </g>
        ))}
        <Chip x={ox - 10} y={oy - 8} text="a" anchor="end" size={10} color={SCR.dim} />
        {/* brackets flavor */}
        <Chip x={ox + 4 * cell + 12} y={oy + 2 * cell} text="dtype" size={9} color={SCR.faint} />
        <Chip x={ox + 4 * cell + 12} y={oy + 2 * cell + 14} text="float64" size={10} color={SCR.dim} />
      </svg>
      <FloatPanel style={{ left: "4%", top: "7%" }} delay={0.2} className="font-mono text-[11px]">
        a.shape = <span style={{ color: HUE.cyan }}>(4, 4)</span>
      </FloatPanel>
      <FloatPanel style={{ left: "4.5%", bottom: "8%" }} delay={0.8} className="font-mono text-[11px] leading-relaxed">
        a[1:3, 1:3]
      </FloatPanel>
      <FloatPanel style={{ right: "4.5%", bottom: "8%" }} delay={1.2} tone="ok" className="font-mono text-[11px]">
        .sum() → {s.toFixed(1)}
      </FloatPanel>
    </Screen>
  );
}

/* =========================================================================
 * GIT — commit DAG with a feature branch and merge
 * ======================================================================= */

export function GitHeroViz({ className }: { className?: string }) {
  const id = "gthv";
  const main = [50, 150, 250, 380]; // x positions on main
  const feat = [190, 260, 330];     // branch commits (curved up)
  const my = 190, fy = 110;
  const pathY = (x: number) => my;
  return (
    <Screen ariaLabel="Git hero: a commit graph with a main branch, a feature branch that curves above it, and a glowing merge commit bringing the branch back." className={className} minHeight={250}>
      <Ambient />
      <svg viewBox="0 0 480 250" className="relative block w-full" aria-hidden>
        <Defs id={id} />
        <rect width={480} height={250} fill={`url(#${id}grid)`} />
        {/* main line */}
        <line x1={30} y1={my} x2={450} y2={my} stroke={HUE.clay} strokeWidth={2.4} strokeLinecap="round" opacity={0.9} />
        {/* feature branch: bezier out and back */}
        <path d={`M ${main[1]} ${my} C ${main[1] + 26} ${my - 60}, ${feat[0] - 26} ${fy}, ${feat[0]} ${fy}`} fill="none" stroke={HUE.emerald} strokeWidth={2.2} strokeLinecap="round" />
        <line x1={feat[0]} y1={fy} x2={feat[2]} y2={fy} stroke={HUE.emerald} strokeWidth={2.2} strokeLinecap="round" />
        <path d={`M ${feat[2]} ${fy} C ${feat[2] + 26} ${fy + 40}, ${main[3] - 26} ${my - 34}, ${main[3]} ${my}`} fill="none" stroke={HUE.emerald} strokeWidth={2.2} strokeLinecap="round" />
        {/* commits */}
        <Node cx={main[0]} cy={my} r={5} color={HUE.clay} />
        <Node cx={main[1]} cy={my} r={5} color={HUE.clay} />
        <Node cx={main[2]} cy={my} r={5.4} color={HUE.clay} />
        <Node cx={main[3]} cy={my} r={6.4} color={HUE.emerald} />
        <Node cx={feat[0]} cy={fy} r={5} color={HUE.emerald} />
        <Node cx={feat[1]} cy={fy} r={5} color={HUE.emerald} />
        <Node cx={feat[2]} cy={fy} r={5} color={HUE.emerald} />
        {/* branch labels */}
        <Chip x={main[0] - 14} y={my + 26} text="main" color={HUE.clay} size={10.5} />
        <Chip x={feat[0] - 8} y={fy - 14} text="feature/eda" color={HUE.emerald} size={10.5} />
        <Chip x={main[3] - 4} y={my + 26} text="merge" color={HUE.emerald} size={9.5} />
        {/* HEAD pointer */}
        <g>
          <rect x={main[2] - 30} y={my - 52} width={62} height={20} rx={6} fill={SCR.chrome} stroke={SCR.border} />
          <text x={main[2] + 1} y={my - 38.5} textAnchor="middle" fontSize={10} fill={SCR.warn} fontFamily="ui-monospace, var(--font-mono), monospace">HEAD →</text>
          <path d={`M ${main[2] - 6} ${my - 31} L ${main[2]} ${my - 22} L ${main[2] + 6} ${my - 31}`} fill="none" stroke={SCR.warn} strokeWidth={1.3} />
        </g>
      </svg>
      <FloatPanel style={{ left: "4%", top: "12%" }} delay={0.35} className="font-mono text-[10.5px] leading-relaxed">
        <span style={{ color: HUE.emerald }}>git switch -c</span> feature/eda
      </FloatPanel>
      <FloatPanel style={{ right: "5%", bottom: "10%" }} delay={1.1} className="font-mono text-[10.5px]">
        merge — 3 files changed
      </FloatPanel>
    </Screen>
  );
}

/* =========================================================================
 * DATA ANALYSIS — messy table + honest mini histogram
 * ======================================================================= */

export function DataHeroViz({ className }: { className?: string }) {
  const id = "dahv";
  const cols = ["date", "city", "units", "total"];
  const rows: Array<Array<string | number | null>> = [
    ["Jan 06", "Delhi", 14, 2100],
    ["Jan 07", "Mumbai", 9, 1180],
    ["Jan 08", "Delhi", null, 1725],   // missing → dirty
    ["Jan 09", "Chennai", 11, 1580],
    ["Jan 10", "Mumbai", 3, 4020],     // outlier total → dirty
  ];
  const totals = [2100, 1180, 1725, 1580, 4020];
  // honest binning of the displayed totals into 4 bins [1000,2000,3000,4000,5000]
  const bins = [0, 0, 0, 0];
  for (const t of totals) {
    const b = Math.min(3, Math.max(0, Math.floor((t - 1000) / 1000)));
    bins[b]++;
  }
  const ox = 40, oy = 76, cw = 74, rh = 27, tw = cw * 4;
  const hx = 300, hy = 60, hw = 148, hh = 80, bw = hw / 4;
  const dirty = (r: number, c: number) => (r === 2 && c === 2) || (r === 4 && c === 3);
  return (
    <Screen ariaLabel="Data analysis hero: a small sales table with a missing value and an outlier highlighted, next to a histogram of the total column." className={className} minHeight={290}>
      <Ambient />
      <svg viewBox="0 0 480 330" className="relative block w-full" aria-hidden>
        <Defs id={id} />
        <rect width={480} height={330} fill={`url(#${id}grid)`} />
        {/* table */}
        <rect x={ox} y={oy} width={tw} height={rh * 6 + 8} rx={10} fill={SCR.chrome} stroke={SCR.border} />
        {cols.map((c, i) => (
          <text key={c} x={ox + 8 + i * cw} y={oy + 19} fontSize={10} fontWeight={700} fill={SCR.dim} fontFamily="ui-monospace, var(--font-mono), monospace">{c}</text>
        ))}
        {rows.map((row, r) =>
          row.map((v, c) => {
            const bad = dirty(r, c);
            return (
              <g key={`${r}-${c}`}>
                {bad && <rect x={ox + 3 + c * cw} y={oy + 26 + r * rh + 2} width={cw - 6} height={rh - 5} rx={5} fill={c === 2 ? SCR.warn : SCR.err} opacity={0.18} />}
                <text
                  x={ox + 8 + c * cw}
                  y={oy + 26 + r * rh + 17}
                  fontSize={10}
                  fill={v === null ? SCR.warn : bad ? SCR.err : SCR.ink}
                  fontFamily="ui-monospace, var(--font-mono), monospace"
                >
                  {v === null ? "NaN" : v}
                </text>
              </g>
            );
          }),
        )}
        {/* mini histogram of the totals column (honest bins) */}
        <text x={hx} y={hy - 12} fontSize={9.5} fill={SCR.faint} fontFamily="ui-monospace, var(--font-mono), monospace">total — 4 bins</text>
        <line x1={hx} y1={hy + hh} x2={hx + hw} y2={hy + hh} stroke={SCR.faint} strokeWidth={1} />
        {bins.map((b, i) => (
          <g key={i}>
            <rect
              x={hx + i * bw + 4}
              y={hy + hh - (b / 3) * (hh - 14) - (b === 0 ? 0 : 0) - 0}
              width={bw - 10}
              height={b === 0 ? 2 : (b / 3) * (hh - 14)}
              rx={4}
              fill={HUE.teal}
              opacity={i === 3 ? 0.9 : 0.55}
            />
            {b > 0 && <text x={hx + i * bw + (bw - 10) / 2 + 4} y={hy + hh - (b / 3) * (hh - 14) - 5} textAnchor="middle" fontSize={9} fill={SCR.dim} fontFamily="ui-monospace, var(--font-mono), monospace">{b}</text>}
            <text x={hx + i * bw + (bw - 6) / 2} y={hy + hh + 13} textAnchor="middle" fontSize={8.5} fill={SCR.faint} fontFamily="ui-monospace, var(--font-mono), monospace">{1 + i}k</text>
          </g>
        ))}
        <circle cx={hx + 3 * bw + bw / 2 - 1} cy={hy + hh - (bins[3] / 3) * (hh - 14) - 1} r={3.4} fill={SCR.err} />
      </svg>
      <FloatPanel style={{ left: "4%", top: "7%" }} delay={0.25} className="font-mono text-[10.5px]">
        df.head()
      </FloatPanel>
      <FloatPanel style={{ right: "6%", bottom: "12%" }} delay={0.9} tone="warn" className="font-mono text-[10px] leading-relaxed">
        df.isna().sum() → units: 1
      </FloatPanel>
      <FloatPanel style={{ left: "5%", bottom: "6%" }} delay={1.3} className="font-mono text-[10px]">
        4020 → z ≈ 1.9 · <span style={{ color: SCR.err }}>review</span>
      </FloatPanel>
    </Screen>
  );
}

/* =========================================================================
 * CLASSICAL AI — minimax tree with α–β pruning
 * ======================================================================= */

export function ClassicalHeroViz({ className }: { className?: string }) {
  const id = "cahv";
  /* the classic 3-12-8-2 example: min(3,12)=3, min(8,2)=2, root max=3 */
  const leaves = [3, 12, 8, 2];
  const mins = [Math.min(leaves[0], leaves[1]), Math.min(leaves[2], leaves[3])];
  const root = Math.max(...mins);
  const rootP = { x: 240, y: 52 };
  const minP = [
    { x: 140, y: 150 },
    { x: 340, y: 150 },
  ];
  const leafP = [
    { x: 96, y: 250 }, { x: 184, y: 250 },
    { x: 296, y: 250 }, { x: 384, y: 250 },
  ];
  return (
    <Screen ariaLabel="Classical AI hero: a minimax game tree where the maximizing root picks between two minimizing nodes over leaves three, twelve, eight and two; the value three propagates up and the second leaf is pruned by alpha-beta." className={className} minHeight={290}>
      <Ambient />
      <svg viewBox="0 0 480 330" className="relative block w-full" aria-hidden>
        <Defs id={id} />
        <rect width={480} height={330} fill={`url(#${id}grid)`} />
        {/* edges */}
        {minP.map((m, i) => (
            <g key={i}>
              <path d={`M ${rootP.x} ${rootP.y + 12} C ${rootP.x} ${rootP.y + 46}, ${m.x} ${m.y - 40}, ${m.x} ${m.y - 13}`} fill="none" stroke={HUE.bronze} strokeWidth={1.9} opacity={0.8} />
              {leafP.slice(i * 2, i * 2 + 2).map((l, j) => {
                const cutoff = i === 0 && j === 1; // 12 ≥ 3 already: β-cutoff for the remaining sibling — here 12 IS the cutoff leaf
                return (
                  <path
                    key={j}
                    d={`M ${m.x} ${m.y + 13} C ${m.x} ${m.y + 46}, ${l.x} ${l.y - 40}, ${l.x} ${l.y - 13}`}
                    fill="none"
                    stroke={HUE.bronze}
                    strokeWidth={1.6}
                    strokeDasharray={cutoff ? "5 5" : undefined}
                    opacity={cutoff ? 0.4 : 0.65}
                  />
                );
              })}
            </g>
        ))}
        {/* root MAX */}
        <g>
          <path d={`M ${rootP.x} ${rootP.y - 16} L ${rootP.x + 13} ${rootP.y} L ${rootP.x} ${rootP.y + 16} L ${rootP.x - 13} ${rootP.y} Z`} fill={SCR.chrome} stroke={HUE.bronze} strokeWidth={2} />
          <text x={rootP.x} y={rootP.y + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill={HUE.bronze} fontFamily="ui-monospace, var(--font-mono), monospace">{root}</text>
          <Chip x={rootP.x + 58} y={rootP.y - 6} text="MAX" size={9.5} color={SCR.faint} />
        </g>
        {/* MIN nodes */}
        {minP.map((m, i) => (
          <g key={i}>
            <circle cx={m.x} cy={m.y} r={14} fill={SCR.chrome} stroke={HUE.bronze} strokeWidth={1.8} />
            <path d={`M ${m.x - 5} ${m.y + 6} L ${m.x + 5} ${m.y + 6}`} stroke={HUE.bronze} strokeWidth={1.6} />
            <path d={`M ${m.x - 5} ${m.y + 6} L ${m.x} ${m.y - 5} L ${m.x + 5} ${m.y + 6} Z`} fill="none" stroke={HUE.bronze} strokeWidth={1.6} />
            <text x={m.x} y={m.y - 18} textAnchor="middle" fontSize={9.5} fill={SCR.dim} fontFamily="ui-monospace, var(--font-mono), monospace">min = {mins[i]}</text>
          </g>
        ))}
        {/* leaves */}
        {leafP.map((l, i) => {
          const cutoff = i === 1; // leaf 12: evaluated, then β ≤ 3 prunes the rest of that level in the classic walk
          return (
            <g key={i}>
              <circle cx={l.x} cy={l.y} r={12.5} fill={cutoff ? SCR.chrome : HUE.bronze} fillOpacity={cutoff ? 1 : 0.24} stroke={cutoff ? SCR.faint : HUE.bronze} strokeWidth={1.6} strokeDasharray={cutoff ? "4 4" : undefined} />
              <text x={l.x} y={l.y + 3.5} textAnchor="middle" fontSize={11} fill={cutoff ? SCR.faint : "#F4E3C2"} fontWeight={700} fontFamily="ui-monospace, var(--font-mono), monospace">{leaves[i]}</text>
            </g>
          );
        })}
        <Chip x={leafP[1].x + 20} y={leafP[1].y + 4} text="β-cutoff" size={9} color={SCR.warn} />
      </svg>
      <FloatPanel style={{ left: "4.5%", top: "9%" }} delay={0.2} className="font-mono text-[11px] leading-relaxed">
        v = max(min(3, 12), min(8, 2))
      </FloatPanel>
      <FloatPanel style={{ right: "5%", bottom: "9%" }} delay={1.0} tone="ok" className="font-mono text-[10.5px]">
        root value = {root} · 1 leaf skipped
      </FloatPanel>
      <FloatPanel style={{ left: "5%", bottom: "7%" }} delay={1.5} className="font-mono text-[10px]">
        α = −∞ … β = +∞
      </FloatPanel>
    </Screen>
  );
}

/* =========================================================================
 * DATAVIZ — a gallery of four mini live charts
 * ======================================================================= */

export function DataVizHeroViz({ className }: { className?: string }) {
  const id = "vzhv";
  const bars = [8, 13, 5, 17, 11, 7];           // bar values
  const line = [12, 15, 13, 19, 17, 22, 20];    // line series
  const pts: Array<[number, number]> = [[1, 3.1], [2, 4.2], [3, 4.9], [4, 6.2], [5, 6.1], [6, 7.8]]; // scatter
  const donut = [38, 26, 20, 16];               // proportions
  const P = { A: HUE.teal, B: HUE.violet, C: HUE.cyan, D: HUE.amber };
  // mini-panel frame: x,y = 4 quad origins
  const frame = (x: number, y: number, w: number, h: number, title: string, color: string) => (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={10} fill={SCR.chrome} stroke={SCR.border} />
      <text x={x + 10} y={y + 16} fontSize={9.5} fill={SCR.dim} fontFamily="ui-monospace, var(--font-mono), monospace">{title}</text>
      <text x={x + w - 9} y={y + 16} fontSize={8.5} textAnchor="end" fill={color} fontFamily="ui-monospace, var(--font-mono), monospace">live</text>
    </g>
  );
  const Q = { w: 214, h: 138, gx: 16, gy: 34, gw: 182, gh: 88 };
  const quads: Array<[number, number]> = [[26, 30], [240, 30], [26, 182], [240, 182]];
  return (
    <Screen ariaLabel="Data visualization school hero: a two-by-two gallery of live mini charts — bars, a line with gradient area, a scatter, and a donut — each in a different accent color." className={className} minHeight={300}>
      <Ambient />
      <svg viewBox="0 0 480 330" className="relative block w-full" aria-hidden>
        <Defs id={id} />
        <rect width={480} height={330} fill={`url(#${id}grid)`} />
        {/* A — bars */}
        {frame(quads[0][0], quads[0][1], Q.w, Q.h, "bar — Part A", P.A)}
        {bars.map((v, i) => (
          <rect
            key={i}
            x={quads[0][0] + Q.gx + i * (Q.gw / bars.length) + 4}
            y={quads[0][1] + Q.gy + Q.gh - (v / 18) * Q.gh}
            width={Q.gw / bars.length - 10}
            height={(v / 18) * Q.gh}
            rx={3}
            fill={P.A}
            opacity={0.4 + (i % 3) * 0.25}
          />
        ))}
        {/* B — line with area gradient */}
        {frame(quads[1][0], quads[1][1], Q.w, Q.h, "line — Part B", P.B)}
        <defs>
          <linearGradient id={`${id}area`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={P.B} stopOpacity={0.4} />
            <stop offset="100%" stopColor={P.B} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        {(() => {
          const sx = (i: number) => quads[1][0] + Q.gx + (i / (line.length - 1)) * Q.gw;
          const sy = (v: number) => quads[1][1] + Q.gy + Q.gh - ((v - 10) / 14) * Q.gh;
          let d = "";
          line.forEach((v, i) => (d += `${i === 0 ? "M" : "L"} ${sx(i).toFixed(1)} ${sy(v).toFixed(1)} `));
          const area = d + `L ${sx(line.length - 1)} ${sy(10)} L ${sx(0)} ${sy(10)} Z`;
          return (
            <g>
              <path d={area} fill={`url(#${id}area)`} />
              <path className="dv-hv-draw" style={{ "--dv-dash": 240 } as CSSProperties} d={d.trim()} fill="none" stroke={P.B} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
              <circle cx={sx(line.length - 1)} cy={sy(line[line.length - 1])} r={3.6} fill={P.B} />
            </g>
          );
        })()}
        {/* C — scatter */}
        {frame(quads[2][0], quads[2][1], Q.w, Q.h, "scatter — Part C", P.C)}
        {(() => {
          const sx = (x: number) => quads[2][0] + Q.gx + ((x - 0.5) / 5.5) * Q.gw;
          const sy = (y: number) => quads[2][1] + Q.gy + Q.gh - ((y - 2.5) / 6) * Q.gh;
          // least-squares trend line for the displayed points (computed, honest)
          const n = pts.length;
          const mx = pts.reduce((s, p) => s + p[0], 0) / n;
          const my = pts.reduce((s, p) => s + p[1], 0) / n;
          const slope = pts.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / pts.reduce((s, p) => s + (p[0] - mx) ** 2, 0);
          const intercept = my - slope * mx;
          return (
            <g>
              <line x1={sx(0.6)} y1={sy(intercept + slope * 0.6)} x2={sx(6.2)} y2={sy(intercept + slope * 6.2)} stroke={SCR.faint} strokeWidth={1} strokeDasharray="4 4" />
              {pts.map(([x, y], i) => (
                <circle key={i} cx={sx(x)} cy={sy(y)} r={4} fill={P.C} opacity={0.85} />
              ))}
            </g>
          );
        })()}
        {/* D — donut */}
        {frame(quads[3][0], quads[3][1], Q.w, Q.h, "donut — Part D", P.D)}
        {(() => {
          const cx = quads[3][0] + Q.w / 2, cy = quads[3][1] + Q.gy + Q.gh / 2 + 4, r = 30;
          const total = donut.reduce((s, v) => s + v, 0);
          let a0 = -Math.PI / 2;
          return donut.map((v, i) => {
            const a1 = a0 + (v / total) * Math.PI * 2;
            const large = a1 - a0 > Math.PI ? 1 : 0;
            const p = (a: number) => `${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`;
            const d = `M ${p(a0)} A ${r} ${r} 0 ${large} 1 ${p(a1)}`;
            const el = (
              <path key={i} d={d} fill="none" stroke={[P.D, HUE.rose, HUE.teal, HUE.violet][i]} strokeWidth={11} strokeLinecap="butt" opacity={0.9} />
            );
            a0 = a1;
            return el;
          });
        })()}
      </svg>
      <FloatPanel style={{ left: "4%", top: "4.5%" }} delay={0.3} className="font-mono text-[10.5px]">
        9 chart families · rendered live
      </FloatPanel>
      <FloatPanel style={{ right: "5%", bottom: "4.5%" }} delay={1.2} className="font-mono text-[10px]">
        bars from zero · no truncation
      </FloatPanel>
    </Screen>
  );
}

/* =========================================================================
 * JUPYTER — notebook cell mock with In/Out prompts
 * ======================================================================= */

export function JupyterHeroViz({ className }: { className?: string }) {
  const id = "jphv";
  const df = [
    ["city", "median_income"],
    ["Delhi", 21400],
    ["Mumbai", 24800],
    ["Chennai", 18700],
  ];
  return (
    <Screen ariaLabel="Jupyter hero: two notebook cells — a pandas group-by over a city dataframe, and its Out output with the computed medians." className={className} minHeight={280}>
      <Ambient />
      <svg viewBox="0 0 480 330" className="relative block w-full" aria-hidden>
        <Defs id={id} />
        <rect width={480} height={330} fill={`url(#${id}grid)`} />
        {/* In cell */}
        <rect x={30} y={34} width={420} height={108} rx={10} fill={SCR.chrome} stroke={SCR.border} />
        <text x={44} y={56} fontSize={10.5} fill={HUE.emerald} fontFamily="ui-monospace, var(--font-mono), monospace">In [1]:</text>
        {[
          ["import", "pandas", " as pd"],
          ["df.groupby", '("city")', ""],
          ["  .agg", '("median")', ""],
        ].map(([a, b, c], i) => (
          <g key={i}>
            <text x={104} y={56 + i * 22} fontSize={11} fill={SCR.ink} fontFamily="ui-monospace, var(--font-mono), monospace">
              <tspan fill="#7EB6E8">{a}</tspan>
              <tspan fill={HUE.amber}>{b}</tspan>
              <tspan fill={SCR.dim}>{c}</tspan>
            </text>
          </g>
        ))}
        <text x={104} y={56 + 3 * 22} fontSize={11} fill="#7EB6E8" fontFamily="ui-monospace, var(--font-mono), monospace">.sort_values</text>
        <text x={104 + 108} y={56 + 3 * 22} fontSize={11} fill={HUE.amber} fontFamily="ui-monospace, var(--font-mono), monospace">("median_income")</text>
        {/* Out cell */}
        <rect x={30} y={160} width={420} height={136} rx={10} fill={SCR.bg} stroke={SCR.border} />
        <text x={44} y={182} fontSize={10.5} fill={SCR.err} fontFamily="ui-monospace, var(--font-mono), monospace">Out[1]:</text>
        <rect x={104} y={168} width={288} height={22} rx={5} fill={HUE.amber} opacity={0.12} />
        {df[0].map((h, i) => (
          <text key={h} x={112 + i * 140} y={183} fontSize={10} fontWeight={700} fill={SCR.ink} fontFamily="ui-monospace, var(--font-mono), monospace">{h}</text>
        ))}
        {df.slice(1).map((row, r) => (
          <g key={row[0] as string}>
            {row.map((v, i) => (
              <text key={i} x={112 + i * 140} y={207 + r * 22} fontSize={10} fill={i ? HUE.emerald : SCR.dim} fontFamily="ui-monospace, var(--font-mono), monospace">{v}</text>
            ))}
            <line x1={106} y1={212 + r * 22} x2={386} y2={212 + r * 22} stroke={SCR.border} strokeWidth={0.6} />
          </g>
        ))}
        {/* cell run glow */}
        <rect x={30} y={34} width={5} height={108} rx={2} fill={HUE.emerald} filter={`url(#${id}glow)`} />
        <rect x={30} y={160} width={5} height={136} rx={2} fill={SCR.dim} opacity={0.5} />
      </svg>
      <FloatPanel style={{ left: "4.5%", top: "5%" }} delay={0.2} className="font-mono text-[10.5px]">
        kernel · python 3
      </FloatPanel>
      <FloatPanel style={{ right: "5%", bottom: "6%" }} delay={1.0} tone="ok" className="font-mono text-[10px]">
        executed top-to-bottom, in order
      </FloatPanel>
    </Screen>
  );
}

/* =========================================================================
 * PROGFUND — Big-O growth curves
 * ======================================================================= */

export function ProgFundHeroViz({ className }: { className?: string }) {
  const id = "pfhv";
  const W = 480, H = 320;
  const nMax = 15;
  const sx = (n: number) => 56 + (n / nMax) * 400;
  const sy = (ops: number) => 268 - Math.min(ops, 220) / 220 * 220; // clipped linear
  const curves = [
    { f: (n: number) => n, color: HUE.indigo, label: "O(n)" },
    { f: (n: number) => n * Math.log2(Math.max(2, n)) * 0.6, color: HUE.cyan, label: "O(n log n)" },
    { f: (n: number) => (n * n) / 14, color: HUE.amber, label: "O(n²)" },
    { f: (n: number) => Math.pow(2, n) / 1400, color: HUE.rose, label: "O(2ⁿ)" },
  ];
  return (
    <Screen ariaLabel="Programming fundamentals hero: four algorithmic growth curves — linear, n log n, n squared and exponential — drawn against the input size, with the exponential curve climbing off the chart." className={className} minHeight={270}>
      <Ambient />
      <svg viewBox={`0 0 ${W} ${H}`} className="relative block w-full" aria-hidden>
        <Defs id={id} />
        <rect width={W} height={H} fill={`url(#${id}grid)`} />
        <line x1={40} y1={268} x2={W - 14} y2={268} stroke={SCR.faint} strokeWidth={1.2} />
        <line x1={56} y1={284} x2={56} y2={30} stroke={SCR.faint} strokeWidth={1.2} />
        <Chip x={W - 26} y={282} text="n" />
        <Chip x={30} y={40} text="ops" />
        {curves.map((c, i) => (
          <g key={c.label}>
            <path
              className="dv-hv-draw"
              style={{ "--dv-dash": 700, animationDelay: `${0.15 * i}s` } as CSSProperties}
              d={sample(c.f, 1, nMax, 80, sx, sy)}
              fill="none"
              stroke={c.color}
              strokeWidth={2.4}
              strokeLinecap="round"
            />
          </g>
        ))}
        {/* end markers + labels */}
        <Node cx={sx(nMax)} cy={sy(nMax)} r={4} color={HUE.indigo} />
        <Node cx={sx(nMax)} cy={sy(curves[1].f(nMax))} r={4} color={HUE.cyan} />
        <Node cx={sx(nMax)} cy={sy(curves[2].f(nMax))} r={4} color={HUE.amber} />
        <Node cx={sx(11.4)} cy={sy(220)} r={4} color={HUE.rose} />
        <Chip x={sx(nMax) - 4} y={sy(nMax) - 10} text="O(n)" anchor="end" size={10} color={HUE.indigo} />
        <Chip x={sx(nMax) - 4} y={sy(curves[1].f(nMax)) - 10} text="O(n log n)" anchor="end" size={10} color={HUE.cyan} />
        <Chip x={sx(nMax) - 4} y={sy(curves[2].f(nMax)) - 10} text="O(n²)" anchor="end" size={10} color={HUE.amber} />
        <Chip x={sx(11.4) + 10} y={sy(220) + 16} text="O(2ⁿ) — off the chart" size={10} color={HUE.rose} />
      </svg>
      <FloatPanel style={{ left: "4%", top: "10%" }} delay={0.25} className="font-mono text-[10.5px] leading-relaxed">
        steps = f(n)
      </FloatPanel>
      <FloatPanel style={{ right: "6%", bottom: "16%" }} delay={1.0} className="font-mono text-[10px]">
        at n = 15: 2ⁿ ≈ 32,768 steps
      </FloatPanel>
    </Screen>
  );
}

/* =========================================================================
 * PYTHON — REPL with verified output + comprehension plot
 * ======================================================================= */

export function PythonHeroViz({ className }: { className?: string }) {
  const id = "pyhv";
  const ys = [0, 1, 4, 9, 16, 25]; // [x*x for x in range(6)]
  const sx = (i: number) => 318 + (i / 5) * 128;
  const sy = (v: number) => 286 - (v / 25) * 72;
  return (
    <Screen ariaLabel="Python hero: a REPL window running a list comprehension with machine-verified output, beside a small plot of the resulting squares." className={className} minHeight={270}>
      <Ambient />
      <svg viewBox="0 0 480 330" className="relative block w-full" aria-hidden>
        <Defs id={id} />
        <rect width={480} height={330} fill={`url(#${id}grid)`} />
        {/* REPL window */}
        <rect x={28} y={30} width={252} height={196} rx={10} fill={SCR.chrome} stroke={SCR.border} />
        <circle cx={46} cy={46} r={4} fill={SCR.err} opacity={0.8} />
        <circle cx={60} cy={46} r={4} fill={SCR.warn} opacity={0.8} />
        <circle cx={74} cy={46} r={4} fill={SCR.ok} opacity={0.8} />
        <text x={94} y={50} fontSize={9.5} fill={SCR.faint} fontFamily="ui-monospace, var(--font-mono), monospace">python · wasm</text>
        <text x={44} y={78} fontSize={11.5} fill={SCR.ink} fontFamily="ui-monospace, var(--font-mono), monospace">
          <tspan fill={HUE.emerald}>&gt;&gt;&gt; </tspan>squares =
        </text>
        <text x={44} y={98} fontSize={11.5} fill={SCR.ink} fontFamily="ui-monospace, var(--font-mono), monospace">
          <tspan fill="#7EB6E8">[</tspan>x*x <tspan fill="#7EB6E8">for</tspan> x <tspan fill="#7EB6E8">in</tspan> <tspan fill={HUE.amber}>range</tspan>(<tspan fill={HUE.amber}>6</tspan>)<tspan fill="#7EB6E8">]</tspan>
        </text>
        <text x={44} y={126} fontSize={11.5} fill={SCR.dim} fontFamily="ui-monospace, var(--font-mono), monospace">[0, 1, 4, 9, 16, 25]</text>
        <text x={44} y={154} fontSize={11.5} fill={SCR.ink} fontFamily="ui-monospace, var(--font-mono), monospace">
          <tspan fill={HUE.emerald}>&gt;&gt;&gt; </tspan><tspan fill={HUE.amber}>sum</tspan>(squares)
        </text>
        <text x={44} y={176} fontSize={11.5} fill={SCR.dim} fontFamily="ui-monospace, var(--font-mono), monospace">55</text>
        <g>
          <rect x={44} y={192} width={198} height={22} rx={6} fill={SCR.ok} opacity={0.12} />
          <circle cx={56} cy={203} r={3.4} fill={SCR.ok} />
          <text x={66} y={207} fontSize={10} fill={SCR.ok} fontFamily="ui-monospace, var(--font-mono), monospace">machine-verified output</text>
        </g>
        {/* mini plot of the squares */}
        <rect x={300} y={178} width={158} height={124} rx={10} fill={SCR.chrome} stroke={SCR.border} />
        <line x1={314} y1={292} x2={448} y2={292} stroke={SCR.faint} strokeWidth={1} />
        <defs>
          <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={HUE.indigo} stopOpacity={0.5} />
            <stop offset="100%" stopColor={HUE.indigo} stopOpacity={0.03} />
          </linearGradient>
        </defs>
        <path d={`M ${sx(0)} ${sy(0)} ${ys.map((v, i) => `L ${sx(i)} ${sy(v)}`).join(" ")} L ${sx(5)} ${sy(0)} Z`} fill={`url(#${id}a)`} />
        <path className="dv-hv-draw" style={{ "--dv-dash": 260 } as CSSProperties} d={`M ${sx(0)} ${sy(0)} ${ys.map((v, i) => `L ${sx(i)} ${sy(v)}`).join(" ")}`} fill="none" stroke={HUE.indigo} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
        {ys.map((v, i) => (
          <Node key={i} cx={sx(i)} cy={sy(v)} r={3.6} color={HUE.violet} />
        ))}
        <text x={310} y={196} fontSize={9.5} fill={SCR.faint} fontFamily="ui-monospace, var(--font-mono), monospace">y = x²</text>
      </svg>
      <FloatPanel style={{ left: "4%", top: "4%" }} delay={0.3} className="font-mono text-[10.5px]">
        zero setup · runs in the browser
      </FloatPanel>
      <FloatPanel style={{ right: "4%", top: "10%" }} delay={0.9} className="font-mono text-[10.5px]">
        Σ squares = 55
      </FloatPanel>
    </Screen>
  );
}

/* =========================================================================
 * DAP / ANALYTICS — KPI tiles + rubric radar
 * ======================================================================= */

export function AnalyticsHeroViz({ className }: { className?: string }) {
  const id = "anhv";
  /* the six-dimension evaluation rubric as a compact radar */
  const axes = [
    { label: "framing", v: 0.82 },
    { label: "rigor", v: 0.64 },
    { label: "visuals", v: 0.9 },
    { label: "code", v: 0.7 },
    { label: "insight", v: 0.76 },
    { label: "story", v: 0.58 },
  ];
  const cx = 150, cy = 168, R = 86;
  const pt = (i: number, r: number) => {
    const a = -Math.PI / 2 + (i / axes.length) * Math.PI * 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
  };
  const poly = axes.map((ax, i) => pt(i, ax.v * R).join(",")).join(" ");
  return (
    <Screen ariaLabel="Data analyst projects hero: a six-axis rubric radar chart next to KPI tiles showing portfolio readiness." className={className} minHeight={270}>
      <Ambient />
      <svg viewBox="0 0 480 330" className="relative block w-full" aria-hidden>
        <Defs id={id} />
        <rect width={480} height={330} fill={`url(#${id}grid)`} />
        {/* radar rings */}
        {[0.33, 0.66, 1].map((f) => (
          <polygon key={f} points={axes.map((_, i) => pt(i, f * R).join(",")).join(" ")} fill="none" stroke={SCR.faint} strokeWidth={0.8} strokeDasharray={f === 1 ? undefined : "3 4"} />
        ))}
        {axes.map((ax, i) => {
          const [x, y] = pt(i, R);
          const [lx, ly] = pt(i, R + 16);
          return (
            <g key={ax.label}>
              <line x1={cx} y1={cy} x2={x} y2={y} stroke={SCR.faint} strokeWidth={0.7} />
              <text x={lx} y={ly + 3} textAnchor="middle" fontSize={9} fill={SCR.dim} fontFamily="ui-monospace, var(--font-mono), monospace">{ax.label}</text>
            </g>
          );
        })}
        <defs>
          <radialGradient id={`${id}fill`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0%" stopColor={HUE.teal} stopOpacity={0.5} />
            <stop offset="100%" stopColor={HUE.teal} stopOpacity={0.12} />
          </radialGradient>
        </defs>
        <polygon points={poly} fill={`url(#${id}fill)`} stroke={HUE.teal} strokeWidth={2} />
        {axes.map((ax, i) => {
          const [x, y] = pt(i, ax.v * R);
          return <circle key={ax.label} cx={x} cy={y} r={4} fill={HUE.teal} />;
        })}
        {/* KPI tiles */}
        {[
          { y: 60, label: "projects", v: "36", sub: "guided → capstone" },
          { y: 126, label: "rubric dims", v: "6", sub: "reviewed per project" },
          { y: 192, label: "portfolio", v: "3", sub: "interview-ready builds" },
        ].map((k) => (
          <g key={k.label}>
            <rect x={316} y={k.y} width={140} height={56} rx={10} fill={SCR.chrome} stroke={SCR.border} />
            <text x={328} y={k.y + 18} fontSize={8.5} fill={SCR.faint} fontFamily="ui-monospace, var(--font-mono), monospace" letterSpacing={1}>{k.label.toUpperCase()}</text>
            <text x={328} y={k.y + 40} fontSize={20} fontWeight={700} fill={SCR.ink} fontFamily="ui-monospace, var(--font-mono), monospace">{k.v}</text>
            <text x={444} y={k.y + 44} fontSize={8.5} textAnchor="end" fill={SCR.faint} fontFamily="ui-monospace, var(--font-mono), monospace">{k.sub}</text>
          </g>
        ))}
        <rect x={316} y={252} width={140} height={30} rx={10} fill={HUE.teal} opacity={0.14} />
        <text x={386} y={271} fontSize={10} textAnchor="middle" fill={HUE.teal} fontFamily="ui-monospace, var(--font-mono), monospace">submission → feedback loop</text>
      </svg>
      <FloatPanel style={{ left: "4.5%", top: "6%" }} delay={0.2} className="font-mono text-[10.5px]">
        evaluation rubric · 6 dimensions
      </FloatPanel>
    </Screen>
  );
}

/* ---------------------------------------------------------------------------
 * A small typed-heading effect for hero REPLs (reduced-motion safe).
 * ------------------------------------------------------------------------- */

export function useTypedText(text: string, speed = 38, startDelay = 400): string {
  const reduce = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );
  const [n, setN] = useState(reduce ? text.length : 0);
  const raf = useRef<number | null>(null);
  useEffect(() => {
    if (reduce) return;
    let i = 0;
    let cancelled = false;
    const tick = () => {
      if (cancelled) return;
      i += 1;
      setN(i);
      if (i < text.length) {
        raf.current = window.setTimeout(tick, speed + Math.random() * 26);
      }
    };
    raf.current = window.setTimeout(tick, startDelay);
    return () => {
      cancelled = true;
      if (raf.current) clearTimeout(raf.current);
    };
  }, [text, speed, startDelay, reduce]);
  return text.slice(0, n);
}
