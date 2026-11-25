/**
 * graphkit/tokens.ts — the Advanced Visualization Design System palette.
 *
 * One coordinated ramp serves every GraphKit component. Two surface modes:
 *
 *   · "screen" — the signature mode: a deep charcoal / midnight instrument
 *     canvas (theme-constant, like the SQL editor and the school heroes).
 *     Series hues are the dark-tuned hex values below.
 *   · "paper"  — theme-following surfaces: series hues become the adaptive
 *     --dv-viz-* tokens, ink comes from currentColor, so the same component
 *     repaints for Daylight and Observatory.
 *
 * Rationale: blue → indigo → violet anchor the ramp (the brand's identity);
 * cyan, emerald, amber, rose, fuchsia extend it with restrained saturation.
 * Values are the dark-theme token values, chosen once and reused everywhere,
 * so charts stay legible on the midnight canvas in both site themes.
 */

/** Series ramp for the midnight screen (fixed hex — tuned once for #0C0E13). */
export const SCREEN_SERIES = [
  "#8189DF", // 1 indigo  — the primary curve
  "#6FAEEA", // 2 blue    — refined secondary
  "#A98BDF", // 3 violet  — restrained highlight
  "#57BDCE", // 4 cyan    — cool accent
  "#4FC492", // 5 emerald — success / convergence
  "#E3A669", // 6 amber   — warning / attention
  "#E08BA0", // 7 rose    — class B / residuals
  "#E08BC2", // 8 fuchsia — tertiary categorical
] as const;

/** Series ramp for paper mode (CSS vars → re-defined per site theme). */
export const PAPER_SERIES = [
  "var(--dv-viz-1)",
  "var(--dv-viz-7)",
  "var(--dv-viz-2)",
  "var(--dv-viz-5)",
  "var(--dv-viz-9)",
  "var(--dv-viz-11)",
  "var(--dv-viz-4)",
  "var(--dv-viz-12)",
] as const;

/** The midnight screen vocabulary (mirrors hero-visuals' SCR tokens). */
export const SCREEN = {
  bg: "var(--dv-editor-bg, #0C0E13)",
  chrome: "var(--dv-editor-chrome, #161926)",
  border: "var(--dv-editor-border, #232833)",
  ink: "var(--dv-editor-ink, #E4E4E7)",
  dim: "#9AA3B5",
  faint: "rgba(154, 163, 181, 0.55)",
  grid: "rgba(129, 137, 223, 0.14)",
  gridMajor: "rgba(129, 137, 223, 0.24)",
} as const;

/** Semantic accents shared across the system. */
export const ACCENT = {
  focus: "#8189DF", // indigo — crosshair, active series
  highlight: "#A98BDF", // violet — floating annotations
  good: "#4FC492", // emerald — convergence, exact
  warn: "#E3A669", // amber — warnings
  bad: "#EF8073", // error / divergence
} as const;

export type GkSurfaceMode = "screen" | "paper";

/** Pick the series ramp for a surface mode. */
export function seriesFor(mode: GkSurfaceMode): readonly string[] {
  return mode === "screen" ? SCREEN_SERIES : PAPER_SERIES;
}

/** A deterministic 8-color ramp by index (wraps). */
export function seriesAt(mode: GkSurfaceMode, i: number): string {
  const ramp = seriesFor(mode);
  return ramp[i % ramp.length];
}

/** SVG text classes for the elegant-label typography register
 *  (JetBrains Mono for numerals, Inter for words). */
export const TYPE = {
  tick: "fill-current font-mono text-[9.5px] tabular opacity-60",
  axisTitle: "fill-current text-[10.5px] font-semibold opacity-70",
  label: "fill-current text-[10px] font-medium",
} as const;

/** Format a tick value without float noise (0.30000000004 → 0.3). */
export function fmtTick(v: number): string {
  if (v === 0) return "0";
  if (Math.abs(v) >= 1e5 || Math.abs(v) < 1e-3) return v.toExponential(0).replace("e+", "e");
  return String(Number(v.toPrecision(6)));
}

/** Fixed-decimal formatter for readouts/tooltips. */
export function fmt(v: number | null | undefined, d = 2): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "—";
  if (Math.abs(v) >= 1e6 || (Math.abs(v) < 1e-4 && v !== 0)) return v.toExponential(2);
  return String(Number(v.toFixed(d)));
}

/** Seeded PRNG (mulberry32) — deterministic datasets, no Math.random drift. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
