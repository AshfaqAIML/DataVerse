"use client";

/**
 * PlotViz — the Matplotlib course's interactive STRUCTURE visualizations.
 *
 * Eighteen modes, each teaching one piece of matplotlib's object model with real
 * computed data (not decorative graphics):
 *
 *   anatomy      — click through the Figure/Axes/Axis/Artist hierarchy on
 *                  a real chart layout; every part shows the code that
 *                  created it.
 *   subplots     — build subplot grids and learn how axs is indexed (and
 *                  the 1-D squeeze gotcha when rows or cols is 1).
 *   scale        — move axis limits and switch linear/log; ticks and data
 *                  points are recomputed and repositioned for real.
 *   colormap     — real colormap data extracted from the pinned build
 *                  (colormaps.generated.ts); the lightness curve is
 *                  computed from those exact stops.
 *   colorblind   — color-vision-deficiency simulation (Viénot-style linear
 *                  RGB approximation) plus a grayscale print test, applied
 *                  to chosen palettes.
 *   coordinates  — drag a point and watch data / axes-fraction / figure-
 *                  fraction coordinates update together (the math behind
 *                  transData, transAxes and transFigure).
 *   norm         — the normalization explorer: sample values become
 *                  fractions (linear / log / two-slope / power) and paint
 *                  from the extracted colormap stops, with under/over/
 *                  masked states flagged.
 *   layout       — the layout geometry explorer: panels are positioned by
 *                  an exact port of matplotlib 3.8.4's
 *                  GridSpec.get_grid_positions() — move wspace/hspace and
 *                  the figure margins, pick spanning patterns, and watch
 *                  the real figure-fraction coordinates update; the same
 *                  numbers get_grid_positions() returns in Python.
 *   boxplot      — the five-number explorer: quartiles (numpy's linear
 *                  interpolation), the 1.5-IQR fences, whisker ends that
 *                  snap to the extreme values INSIDE the fences, fliers,
 *                  and the mean/median skewness read — all recomputed from
 *                  the raw values as the whisker rule k changes; the same
 *                  numbers ax.boxplot draws.
 *   hexbin       — the hexagonal binning explorer: an exact port of
 *                  matplotlib's dual-lattice assignment (round-vs-floor
 *                  hex index coordinates under the d = dx^2 + 3*dy^2
 *                  metric), so the cells, centers and counts are the ones
 *                  ax.hexbin itself would draw; compare against square
 *                  bins at the same resolution.
 *   contour      — the level-set explorer: a fixed surface sampled on the
 *                  same 41x41 grid the lessons use, sliced live by a
 *                  draggable level; the curve is marching squares with the
 *                  same linear edge interpolation the build's contour
 *                  performs (crossings match its allsegs output to 1e-6).
 *   vectorfield  — the field explorer: four analytic fields drawn as a
 *                  quiver, with a streamline through a movable probe
 *                  integrated by the midpoint method — the arrow grid is
 *                  ax.quiver, the path is what ax.streamplot approximates.
 *   polar        — the polar mapping explorer: drag theta and r, rotate
 *                  the zero location, flip the direction — the screen
 *                  angle follows the verified formula
 *                  zero + direction * theta while the Cartesian readout
 *                  stays the raw (r cos theta, r sin theta).
 *   image        — the array-to-picture explorer: a real 2-D array
 *                  rendered cell by cell from extracted colormap stops,
 *                  with pixel inspection (row, col, value, data coords),
 *                  origin switching and the nearest/bilinear comparison
 *                  computed with Agg's own upsampling convention.
 *   rgb          — the channel explorer: a small RGB image with each
 *                  channel toggleable, an alpha slider that composites
 *                  over the paper exactly the way stacked imshow layers
 *                  blend, and per-pixel (r, g, b) readback.
 *   timeseries   — the time-series explorer: regular and irregular
 *                  datasets with rolling windows by observation versus
 *                  by elapsed time (exact pandas ports), honest gap
 *                  shading, event markers, spans and concise-style date
 *                  ticks computed from the span.
 *   threed       — the 3D projection explorer: an exact port of
 *                  matplotlib 3.8.4's Axes3D.get_proj pipeline
 *                  (world scaling, camera rotation, persp/ortho lens,
 *                  the [-0.095, 0.09] screen window), so the scene,
 *                  the depth-sorted markers, the depthshade alphas and
 *                  the readout matrices are the numbers the Python
 *                  build itself computes — verified 1e-9 against it.
 *
 * Everything here is deterministic client-side math — unit-tested in
 * tests/unit/mpl-viz.test.ts.
 */
import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import type { PlotVizBlock, SubplotsPreset, ColorblindPalette, LayoutPattern, SubplotParams, BoxplotDataset, VectorFieldKind, DataTable, TimeSeriesDataset } from "@/lib/mplcourse/types";
import {
  gridPositions,
  panelRect,
  DEFAULT_SUBPLOT_PARAMS,
  boxStats,
  hexbinBin,
  hexbinNy,
  hexagonVertices,
  surfaceGrid,
  surfaceZ,
  marchingSquares,
  areaFractionAbove,
  polarScreenAngle,
  polarToCartesian,
  vectorField,
  rk2Streamline,
  imageCellDataCoords,
  displayCellCenter,
  bilinearSample,
  imageNormValue,
  rgbCompositeOver,
  dataPlotX,
  groupedBarWidth,
  groupedBarLeft,
  nanSegments,
  tsDateToFloat,
  tsRollingObsMean,
  tsRollingObsCount,
  tsRollingTimeMean,
  tsRollingTimeCount,
  tsGapRuns,
  tsConciseTicks,
  type ThreeDScene,
  mpl3dBoxAspect,
  mpl3dProjMatrix,
  mpl3dProject,
  mpl3dNdcToFrac,
  mpl3dDepthAlphas,
  mpl3dSortOrder,
  mpl3dEyePosition,
} from "@/lib/mplcourse/types";
import { COLORMAP_BY_NAME, type ColormapData } from "@/lib/mplcourse/colormaps.generated";
import { InlineText } from "@/components/course/blocks";

// ---------------------------------------------------------------------------
// shared color math (unit-tested)
// ---------------------------------------------------------------------------

/** sRGB hex -> [r, g, b] each 0..1. */
export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16) / 255,
    parseInt(h.slice(2, 4), 16) / 255,
    parseInt(h.slice(4, 6), 16) / 255,
  ];
}

/** [r, g, b] each 0..1 -> sRGB hex. */
export function rgbToHex(r: number, g: number, b: number): string {
  const c = (v: number) =>
    Math.round(Math.min(1, Math.max(0, v)) * 255)
      .toString(16)
      .padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

/** sRGB channel -> linear light (IEC 61966-2-1). */
export function srgbToLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/** linear light -> sRGB channel. */
export function linearToSrgb(c: number): number {
  return c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

/** Relative luminance of an sRGB hex color (WCAG definition). */
export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map(srgbToLinear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Viénot-style color-vision-deficiency simulation (linear-RGB separation
 * approximation). Widely used, deterministic, and clearly labelled as an
 * approximation in the UI — not a clinical model.
 */
const CVD_MATRICES: Record<string, number[][]> = {
  deuteranopia: [
    [0.625, 0.375, 0.0],
    [0.7, 0.3, 0.0],
    [0.0, 0.3, 0.7],
  ],
  protanopia: [
    [0.567, 0.433, 0.0],
    [0.558, 0.442, 0.0],
    [0.0, 0.242, 0.758],
  ],
  tritanopia: [
    [0.95, 0.05, 0.0],
    [0.0, 0.433, 0.567],
    [0.0, 0.475, 0.525],
  ],
};

export function simulateCvd(hex: string, kind: keyof typeof CVD_MATRICES): string {
  const m = CVD_MATRICES[kind];
  const lin = hexToRgb(hex).map(srgbToLinear);
  const s = [0, 1, 2].map((i) => linearToSrgb(m[i][0] * lin[0] + m[i][1] * lin[1] + m[i][2] * lin[2]));
  return rgbToHex(s[0], s[1], s[2]);
}

/**
 * Grayscale (print-test) conversion: keep only relative luminance, mapped
 * back through the sRGB transfer function. Two colors that survive CVD
 * simulation can still merge here — this is the photocopy test.
 */
export function toGrayscale(hex: string): string {
  const y = relativeLuminance(hex);
  const g = linearToSrgb(y);
  return rgbToHex(g, g, g);
}

// ---------------------------------------------------------------------------
// normalization math (mirrors matplotlib.colors on the pinned build; the
// Python-side numbers are verified in part-d.ts and unit-tested here)
// ---------------------------------------------------------------------------

export type NormKind = "linear" | "log" | "twoSlope" | "power";

export interface NormParams {
  vmin: number;
  vmax: number;
  /** the two-slope center (maps to fraction 0.5); defaults to midpoint. */
  center?: number;
  /** power-norm exponent; defaults to 0.5. */
  gamma?: number;
}

/**
 * The fraction a value maps to under a ruler — the same math
 * matplotlib.colors uses (Normalize / LogNorm / TwoSlopeNorm / PowerNorm).
 * Returns NaN for values the ruler cannot express (nonpositive values
 * under log — matplotlib masks them into the 'bad' color).
 */
export function normFraction(v: number, kind: NormKind, p: NormParams): number {
  const span = p.vmax - p.vmin;
  switch (kind) {
    case "linear":
      return (v - p.vmin) / span;
    case "log": {
      if (v <= 0 || p.vmin <= 0 || p.vmax <= 0) return NaN;
      const lo = Math.log10(p.vmin);
      const hi = Math.log10(p.vmax);
      return (Math.log10(v) - lo) / (hi - lo);
    }
    case "twoSlope": {
      const c = p.center ?? (p.vmin + p.vmax) / 2;
      if (v <= c) return (0.5 * (v - p.vmin)) / (c - p.vmin);
      return 0.5 + (0.5 * (v - c)) / (p.vmax - c);
    }
    case "power": {
      const t = Math.min(1, Math.max(0, (v - p.vmin) / span));
      return Math.pow(t, p.gamma ?? 0.5);
    }
  }
}

/** Nearest-stop sample of an extracted colormap at fraction f (clamped). */
export function sampleColormap(stops: string[], f: number): string {
  if (stops.length === 0) return "#000000";
  const idx = Math.round(Math.min(1, Math.max(0, f)) * (stops.length - 1));
  return stops[idx];
}

// ---------------------------------------------------------------------------
// shared axis math (unit-tested)
// ---------------------------------------------------------------------------

/** Position of value v on a 0..1 axis given limits and scale. */
export function axisPosition(v: number, min: number, max: number, scale: "linear" | "log"): number {
  if (scale === "log") {
    const lo = Math.log10(Math.max(min, 1e-12));
    const hi = Math.log10(Math.max(max, min * 10, 1e-11));
    return (Math.log10(Math.max(v, 1e-12)) - lo) / (hi - lo);
  }
  return (v - min) / (max - min);
}

/** Nice linear tick values covering [min, max] (the MaxNTicks idea). */
export function niceLinearTicks(min: number, max: number, target = 6): number[] {
  if (!(max > min)) return [min];
  const span = max - min;
  const rawStep = span / Math.max(1, target - 1);
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const norm = rawStep / mag;
  const step = (norm >= 5 ? 10 : norm >= 2 ? 5 : norm >= 1 ? 2 : 1) * mag;
  const out: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max + step * 1e-9; v += step) {
    out.push(Math.abs(v) < step * 1e-9 ? 0 : v);
  }
  return out;
}

/** Decade tick values covering [min, max] on a log axis. */
export function logDecadeTicks(min: number, max: number): number[] {
  const out: number[] = [];
  const lo = Math.ceil(Math.log10(Math.max(min, 1e-12)) - 1e-9);
  const hi = Math.floor(Math.log10(Math.max(max, 1e-12)) + 1e-9);
  for (let e = lo; e <= hi; e++) out.push(Math.pow(10, e));
  return out;
}

// ---------------------------------------------------------------------------
// mode: anatomy
// ---------------------------------------------------------------------------

interface AnatomyPart {
  id: string;
  label: string;
  /** The matplotlib object this region represents. */
  object: string;
  explanation: string;
  code: string;
}

const ANATOMY_PARTS: AnatomyPart[] = [
  {
    id: "figure",
    label: "Figure",
    object: "matplotlib.figure.Figure",
    explanation:
      "The whole canvas — the window, the page, the file you will save. One Figure holds any number of Axes. Creating it with plt.subplots() hands you both the canvas and its first panel at once.",
    code: "fig, ax = plt.subplots()   # fig is the Figure — the whole canvas",
  },
  {
    id: "axes",
    label: "Axes",
    object: "matplotlib.axes.Axes",
    explanation:
      "One panel of a figure: the plot box plus its two Axis objects, its title, its legend — everything you see inside one chart. Nearly every customization call you will learn is an Axes method (ax.plot, ax.set_title, ax.legend …). The name is plural because it owns an x AND a y axis.",
    code: "ax.plot(x, y)             # ax is the Axes — one panel",
  },
  {
    id: "xaxis",
    label: "x Axis",
    object: "matplotlib.axis.XAxis",
    explanation:
      "The Axis object for x: it owns the tick marks, the tick labels, the axis label and the scale. You rarely touch it directly at first — ax.set_xlabel() and ax.set_xticks() reach it for you.",
    code: "ax.set_xlabel('Week')      # reaches into the x Axis",
  },
  {
    id: "yaxis",
    label: "y Axis",
    object: "matplotlib.axis.YAxis",
    explanation:
      "The Axis object for y: ticks, tick labels, the y label and the y scale. Change its limits with ax.set_ylim() or its ticks with ax.set_yticks().",
    code: "ax.set_ylabel('Orders')    # reaches into the y Axis",
  },
  {
    id: "title",
    label: "Title",
    object: "Text artist on the Axes",
    explanation:
      "The title is a Text artist owned by the Axes, placed above the panel. Artists are everything that draws: lines, markers, text, the legend. You customize the artist through Axes methods.",
    code: "ax.set_title('Weekly orders')",
  },
  {
    id: "line",
    label: "Line2D artist",
    object: "matplotlib.lines.Line2D",
    explanation:
      "The line itself — an Artist. ax.plot() adds one Line2D artist to the Axes and returns it, which is why h = ax.plot(...) lets you restyle a single line later (h.set_color, h.set_linewidth).",
    code: "line, = ax.plot(x, y, label='durian')   # one Line2D artist",
  },
  {
    id: "legend",
    label: "Legend",
    object: "matplotlib.legend.Legend",
    explanation:
      "The legend maps labels to artists. It is built from the label= strings you passed when plotting — no labels, no legend. ax.legend() places it with a loc= argument.",
    code: "ax.legend(loc='upper left')",
  },
  {
    id: "ticks",
    label: "Ticks",
    object: "Tick artists on each Axis",
    explanation:
      "Tick marks and their labels are tiny artists owned by each Axis. Matplotlib chooses them automatically; ax.set_xticks() replaces them with your own.",
    code: "ax.set_xticks([0, 2, 4, 6])",
  },
];

function AnatomyMode({ caption }: { caption?: string }) {
  const [selected, setSelected] = useState("axes");
  const part = ANATOMY_PARTS.find((p) => p.id === selected) ?? ANATOMY_PARTS[1];

  const btn = (id: string, children: React.ReactNode, extra?: string) => (
    <button
      type="button"
      onClick={() => setSelected(id)}
      aria-pressed={selected === id}
      className={cn(
        "rounded px-1.5 py-0.5 text-xs transition-colors",
        selected === id
          ? "bg-teal-600 text-white"
          : "bg-teal-50 text-teal-800 hover:bg-teal-100 dark:bg-teal-950 dark:text-teal-300 dark:hover:bg-teal-900",
        extra,
      )}
    >
      {children}
    </button>
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.25fr_1fr]">
        {/* the figure diagram — nested boxes mirror the real hierarchy */}
        <div>
          <div className="rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-100 p-4 dark:border-neutral-600 dark:bg-neutral-800/60">
            <div className="mb-2 flex items-center justify-between">
              {btn("figure", <span className="font-semibold">Figure</span>)}
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground">the whole canvas</span>
            </div>

            <div className="flex items-stretch gap-2">
              {/* ylabel */}
              <div className="flex items-center">
                {btn("yaxis", <span style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}>Orders</span>, "h-full")}
              </div>

              <div className="flex-1">
                {/* title */}
                <div className="mb-1 text-center">{btn("title", <span className="font-semibold">Weekly orders</span>)}</div>

                {/* the Axes panel */}
                <div className="relative rounded-md border-2 border-neutral-400 bg-white p-4 dark:border-neutral-500 dark:bg-neutral-100">
                  <div className="mb-1 flex justify-end">{btn("legend", <span className="border border-neutral-300 bg-white px-1.5 py-0.5 shadow-sm">— durian</span>)}</div>

                  {/* the plot area with the Line2D artist */}
                  {btn(
                    "axes",
                    <svg viewBox="0 0 260 130" className="w-full rounded-sm bg-white" role="img" aria-label="A line chart panel">
                      {/* grid + axes lines */}
                      <line x1="20" y1="115" x2="250" y2="115" stroke="#555" strokeWidth="1.2" />
                      <line x1="20" y1="10" x2="20" y2="115" stroke="#555" strokeWidth="1.2" />
                      {[35, 60, 85].map((y) => (
                        <line key={y} x1="20" y1={y} x2="250" y2={y} stroke="#00000012" strokeWidth="1" />
                      ))}
                      {/* the Line2D artist */}
                      <polyline
                        points="30,100 70,72 110,80 150,45 190,55 235,22"
                        fill="none"
                        stroke="#0f766e"
                        strokeWidth="2.5"
                      />
                      {[
                        [30, 100],
                        [70, 72],
                        [110, 80],
                        [150, 45],
                        [190, 55],
                        [235, 22],
                      ].map(([x, y], i) => (
                        <circle key={i} cx={x} cy={y} r="3.2" fill="#0f766e" />
                      ))}
                    </svg>,
                    "block w-full",
                  )}

                  <div className="mt-1 flex items-end justify-between gap-1">
                    <div className="flex gap-2 pl-3">{btn("ticks", <span className="font-mono">0 1 2 3 4 5</span>)}</div>
                  </div>
                </div>

                {/* xlabel */}
                <div className="mt-1 text-center">{btn("xaxis", <span className="font-semibold">Week</span>)}</div>
              </div>
            </div>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Click any part of the diagram — the nesting you see (Figure contains Axes, Axes contains Axis and
            artists) is the real object hierarchy your code walks.
          </p>
        </div>

        {/* the explanation panel */}
        <div className="rounded-xl border bg-muted/30 p-4">
          <p className="font-mono text-xs font-semibold text-teal-700 dark:text-teal-400">{part.object}</p>
          <h5 className="mt-1 text-lg font-bold text-foreground">{part.label}</h5>
          <p className="mt-2 text-sm leading-relaxed text-foreground/90">{part.explanation}</p>
          <pre className="mt-3 overflow-x-auto rounded-lg border border-editor-border bg-editor-bg px-3 py-2 font-mono text-xs text-editor-ink">
            {part.code}
          </pre>
        </div>
      </div>
      {caption && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          <InlineText text={caption} />
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// mode: subplots
// ---------------------------------------------------------------------------

function SubplotsMode({ presets, caption }: { presets: SubplotsPreset[]; caption?: string }) {
  const [idx, setIdx] = useState(Math.min(1, presets.length - 1));
  const preset = presets[idx] ?? presets[0];
  if (!preset) return null;

  const squeezed = preset.rows === 1 || preset.cols === 1;
  const oneByOne = preset.rows === 1 && preset.cols === 1;
  const varName = oneByOne ? "ax" : "axs";
  const call = `fig, ${varName} = plt.subplots(${preset.rows}, ${preset.cols}${preset.sharex ? ", sharex=True" : ""}${preset.sharey ? ", sharey=True" : ""})`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {presets.map((p, i) => (
          <button
            key={p.label}
            type="button"
            onClick={() => setIdx(i)}
            aria-pressed={i === idx}
            className={cn(
              "rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors",
              i === idx
                ? "border-teal-500 bg-teal-600 text-white"
                : "bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_1fr]">
        {/* the grid diagram */}
        <div className="rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-100 p-4 dark:border-neutral-600 dark:bg-neutral-800/60">
          <p className="mb-2 text-[10px] uppercase tracking-widest text-muted-foreground">one Figure</p>
          <div
            className="grid gap-2"
            style={{ gridTemplateColumns: `repeat(${preset.cols}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: preset.rows * preset.cols }, (_, i) => {
              const r = Math.floor(i / preset.cols);
              const c = i % preset.cols;
              const ref = oneByOne ? "ax" : squeezed ? `axs[${i}]` : `axs[${r}, ${c}]`;
              const sharedX = !!preset.sharex && r === preset.rows - 1;
              return (
                <div
                  key={i}
                  className="flex min-h-20 flex-col items-center justify-center rounded-md border-2 border-neutral-400 bg-white p-2 text-center dark:border-neutral-500 dark:bg-neutral-100"
                >
                  <span className="font-mono text-sm font-bold text-neutral-700 dark:text-neutral-800">{ref}</span>
                  <svg viewBox="0 0 60 24" className="mt-1 w-full max-w-24" aria-hidden="true">
                    <line x1="6" y1="18" x2="54" y2="18" stroke="#999" strokeWidth="1" />
                    <line x1="6" y1="3" x2="6" y2="18" stroke="#999" strokeWidth="1" />
                    <polyline points="8,15 20,10 32,13 44,6 54,8" fill="none" stroke="#0f766e" strokeWidth="1.6" />
                    {preset.sharey && c === 0 && (
                      <line x1="6" y1="3" x2="6" y2="18" stroke="#b91c1c" strokeWidth="2.4" />
                    )}
                    {sharedX && <line x1="6" y1="18" x2="54" y2="18" stroke="#b91c1c" strokeWidth="2.4" />}
                  </svg>
                </div>
              );
            })}
          </div>
          {(preset.sharex || preset.sharey) && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="inline-block h-1 w-4 rounded bg-red-700" />
              highlighted axis = shared (one tick set drives every linked panel)
            </p>
          )}
        </div>

        {/* the code + indexing truth */}
        <div className="space-y-3">
          <pre className="overflow-x-auto rounded-lg border border-editor-border bg-editor-bg px-3 py-2.5 font-mono text-[13px] text-editor-ink">
            {call}
          </pre>
          <div className="rounded-lg border bg-muted/30 p-3.5">
            <p className="text-sm leading-relaxed text-foreground/90">
              {oneByOne ? (
                <>
                  <span className="font-semibold">Gotcha:</span> with a single panel, <code className="rounded bg-muted px-1 font-mono">plt.subplots()</code>{" "}
                  returns the Axes itself, not an array — you write <code className="rounded bg-muted px-1 font-mono">ax.plot(...)</code>.
                </>
              ) : squeezed ? (
                <>
                  <span className="font-semibold">Gotcha:</span> when rows <em>or</em> cols is 1, the array is
                  squeezed to one dimension — index it as{" "}
                  <code className="rounded bg-muted px-1 font-mono">axs[0]</code>,{" "}
                  <code className="rounded bg-muted px-1 font-mono">axs[1]</code>, not{" "}
                  <code className="rounded bg-muted px-1 font-mono">axs[0, 0]</code>.
                </>
              ) : (
                <>
                  Index the grid as <code className="rounded bg-muted px-1 font-mono">axs[row, col]</code> — row
                  first, then column, exactly like a NumPy 2-D array.
                </>
              )}
            </p>
            {preset.note && (
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{preset.note}</p>
            )}
          </div>
        </div>
      </div>
      {caption && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          <InlineText text={caption} />
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// mode: scale
// ---------------------------------------------------------------------------

function ScaleMode({ dataRange, caption }: { dataRange: { lo: number; hi: number }; caption?: string }) {
  const [scale, setScale] = useState<"linear" | "log">("linear");
  const [span, setSpan] = useState({ min: dataRange.lo, max: dataRange.hi });
  // sample data values that sit on the axis in both scales
  const sampleValues = useMemo(() => {
    const { lo, hi } = dataRange;
    if (hi <= lo) return [lo];
    // values that demonstrate compression: evenly spaced in VALUE
    const n = 5;
    return Array.from({ length: n }, (_, i) => {
      const v = lo + ((hi - lo) * i) / (n - 1);
      return scale === "log" ? Math.max(v, 1) : v;
    });
  }, [dataRange, scale]);

  const ticks = useMemo(
    () => (scale === "log" ? logDecadeTicks(Math.max(span.min, 1e-12), Math.max(span.max, 1e-11)) : niceLinearTicks(span.min, span.max)),
    [scale, span],
  );

  const pos = (v: number) => axisPosition(v, span.min, span.max, scale);
  const fmt = (v: number) => (Math.abs(v) >= 1000 ? v.toExponential(0).replace("e+0", "") : String(Math.round(v * 100) / 100));
  const logBlocked = scale === "log" && span.min <= 0;

  const setMin = (v: number) => setSpan((s) => ({ min: Math.min(v, s.max - (s.max - s.min) * 0.05), max: s.max }));
  const setMax = (v: number) => setSpan((s) => ({ min: s.min, max: Math.max(v, s.min + (s.max - s.min) * 0.05) }));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex rounded-lg border bg-muted/40 p-0.5">
          {(["linear", "log"] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setScale(s)}
              aria-pressed={scale === s}
              className={cn(
                "rounded-md px-3 py-1 text-sm font-medium transition-colors",
                scale === s ? "bg-background text-foreground shadow-e1" : "text-muted-foreground hover:text-foreground",
              )}
            >
              ax.set_xscale(&quot;{s}&quot;)
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          xlim min
          <input
            type="range"
            min={dataRange.lo}
            max={dataRange.hi}
            step={(dataRange.hi - dataRange.lo) / 100}
            value={span.min}
            onChange={(e) => setMin(Number(e.target.value))}
            className="h-1.5 w-32 accent-teal-600"
          />
          <span className="w-14 font-mono text-foreground">{fmt(span.min)}</span>
        </label>
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          xlim max
          <input
            type="range"
            min={dataRange.lo}
            max={dataRange.hi}
            step={(dataRange.hi - dataRange.lo) / 100}
            value={span.max}
            onChange={(e) => setMax(Number(e.target.value))}
            className="h-1.5 w-32 accent-teal-600"
          />
          <span className="w-14 font-mono text-foreground">{fmt(span.max)}</span>
        </label>
      </div>

      {/* the axis */}
      <div className="overflow-x-auto rounded-xl border bg-card p-4">
        <svg viewBox="0 0 520 110" className="w-full min-w-[420px]" role="img" aria-label={`A ${scale}-scaled axis from ${fmt(span.min)} to ${fmt(span.max)}`}>
          <line x1="30" y1="55" x2="490" y2="55" stroke="currentColor" strokeWidth="1.6" className="text-neutral-500" />
          {/* ticks */}
          {ticks.map((t, i) => {
            const x = 30 + pos(t) * 460;
            if (x < 28 || x > 492) return null;
            return (
              <g key={i}>
                <line x1={x} y1="49" x2={x} y2="61" stroke="currentColor" strokeWidth="1.6" className="text-neutral-500" />
                <text x={x} y="78" textAnchor="middle" className="fill-current font-mono text-[10px] text-muted-foreground">
                  {fmt(t)}
                </text>
              </g>
            );
          })}
          {/* sample data values: evenly spaced in VALUE */}
          {sampleValues.map((v, i) => {
            const x = 30 + pos(v) * 460;
            return (
              <g key={i}>
                <circle cx={x} cy="55" r="5" fill="#0f766e" />
                <text x={x} y="40" textAnchor="middle" className="fill-current font-mono text-[10px] font-bold text-teal-700 dark:text-teal-400">
                  {fmt(v)}
                </text>
              </g>
            );
          })}
          <text x="30" y="102" className="fill-current text-[10px] text-muted-foreground">
            teal dots: data values spaced evenly in value — watch their spacing change when you switch scale
          </text>
        </svg>
      </div>

      <div className="rounded-lg border bg-muted/30 p-3.5 text-sm leading-relaxed text-foreground/90">
        {scale === "linear" ? (
          <>
            <span className="font-semibold">Linear:</span> equal value steps occupy equal width — one unit is the
            same width everywhere. Best when values differ by comparable amounts.
          </>
        ) : logBlocked ? (
          <>
            <span className="font-semibold">Careful:</span> a log axis cannot show zero or negative values — the
            logarithm of 0 is undefined. Matplotlib silently hides nonpositive points on log axes, which is why a
            chart can &quot;lose&quot; data after <code className="rounded bg-muted px-1 font-mono">set_xscale(&quot;log&quot;)</code>.
            Drag the min slider above 0 to see the decade ticks.
          </>
        ) : (
          <>
            <span className="font-semibold">Logarithmic:</span> equal <em>ratios</em> occupy equal width — 1→10
            takes exactly as much room as 10→100. Each tick is a power of ten. Best when values span orders of
            magnitude.
          </>
        )}
      </div>
      {caption && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          <InlineText text={caption} />
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// mode: colormap
// ---------------------------------------------------------------------------

const COLORMAP_NOTES: Record<string, string> = {
  viridis:
    "The matplotlib default since 2.0: perceptually uniform (lightness rises steadily) and colorblind-safe. When in doubt, use it.",
  cividis:
    "Optimized specifically for red-green color-vision deficiency — like viridis but with even less hue variation.",
  plasma: "Perceptually uniform like viridis but warmer — lightness still rises steadily from dark indigo to yellow.",
  inferno: "Perceptually uniform, dark-to-bright; striking on dark backgrounds.",
  magma: "A softer sibling of inferno — still perceptually uniform.",
  jet: "Famous, and a bad choice: lightness rises, falls and rises again (see the curve), which distorts perceived order, and red/green hues fail for colorblind readers. Avoid it.",
  hsv: "A rainbow of hues at constant lightness — hue is cyclic, so it implies no ordering at all. Only for cyclic data (like angles), and even then twilight is kinder.",
  coolwarm: "A diverging map: two sequential halves meeting at a light neutral middle. Use when data has a meaningful midpoint (zero, an average, a baseline).",
  RdBu: "Classic diverging red-blue pair through a near-white middle — the standard for correlations (positive/negative).",
  seismic: "A high-contrast diverging map with a very saturated middle — dramatic, but large regions of pure red/blue dominate.",
  tab10: "The default categorical palette for lines: ten distinct, unordered colors. Named colors for categories — never for magnitudes.",
  terrain: "Designed for elevation (blue water, green land, brown peaks). Its lightness is not monotonic — not for ordering data.",
};

function ColormapMode({ names, caption }: { names: string[]; caption?: string }) {
  const [active, setActive] = useState(names[0]);
  const map: ColormapData | undefined = COLORMAP_BY_NAME[active];

  const lumPoints = useMemo(() => {
    if (!map) return [];
    return map.stops.map((hex) => relativeLuminance(hex));
  }, [map]);

  if (!map) return null;

  const lumPath = lumPoints
    .map((l, i) => `${(i / (map.stops.length - 1)) * 460 + 30},${100 - l * 84}`)
    .join(" ");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {names.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setActive(n)}
            aria-pressed={active === n}
            className={cn(
              "rounded-lg border px-3 py-1.5 font-mono text-sm font-medium transition-colors",
              active === n
                ? "border-teal-500 bg-teal-600 text-white"
                : "bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {n}
          </button>
        ))}
      </div>

      <div className="space-y-3 rounded-xl border bg-card p-4">
        {/* the gradient strip: real stops from the pinned build */}
        <div>
          <div className="flex h-10 overflow-hidden rounded-md border border-border">
            {map.stops.map((hex, i) => (
              <div key={i} className="flex-1" style={{ backgroundColor: hex }} title={`${hex} (stop ${i + 1}/64)`} />
            ))}
          </div>
          <div className="mt-1 flex justify-between font-mono text-[10px] text-muted-foreground">
            <span>0.0</span>
            <span>0.5</span>
            <span>1.0</span>
          </div>
        </div>

        {/* the lightness curve, computed from those exact stops */}
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Relative luminance across the map (computed from the stops above)
          </p>
          <svg viewBox="0 0 520 120" className="w-full" role="img" aria-label={`Luminance curve of the ${active} colormap`}>
            <rect x="30" y="16" width="460" height="84" fill="none" stroke="currentColor" strokeWidth="1" className="text-neutral-300 dark:text-neutral-700" />
            <line x1="30" y1="58" x2="490" y2="58" stroke="currentColor" strokeWidth="0.75" strokeDasharray="3 3" className="text-neutral-300 dark:text-neutral-700" />
            <polyline points={lumPath} fill="none" stroke="#0f766e" strokeWidth="2" />
            <text x="30" y="112" className="fill-current text-[10px] text-muted-foreground">
              flat curve = constant lightness · steady climb = perceptually uniform ordering · dips = order distortion
            </text>
          </svg>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">{map.family}</span>
          <span className="font-mono text-xs text-muted-foreground">64 stops extracted from matplotlib 3.8.4</span>
        </div>

        <p className="text-sm leading-relaxed text-foreground/90">
          <span className="font-bold font-mono text-teal-700 dark:text-teal-400">{map.name}: </span>
          {COLORMAP_NOTES[map.name] ?? "A colormap from the pinned build — read its luminance curve to judge whether it encodes order honestly."}
        </p>
      </div>
      {caption && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          <InlineText text={caption} />
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// mode: colorblind
// ---------------------------------------------------------------------------

const CVD_KINDS = [
  { id: "normal", label: "Normal vision" },
  { id: "deuteranopia", label: "Deuteranopia (no green cone)" },
  { id: "protanopia", label: "Protanopia (no red cone)" },
  { id: "tritanopia", label: "Tritanopia (no blue cone)" },
  { id: "grayscale", label: "Grayscale (print test)" },
] as const;

function ColorblindMode({ palettes, caption }: { palettes: ColorblindPalette[]; caption?: string }) {
  const [palIdx, setPalIdx] = useState(0);
  const [cvd, setCvd] = useState<(typeof CVD_KINDS)[number]["id"]>("deuteranopia");
  const palette = palettes[palIdx];
  if (!palette) return null;

  const shown = (hex: string) =>
    cvd === "normal" ? hex : cvd === "grayscale" ? toGrayscale(hex) : simulateCvd(hex, cvd);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {palettes.map((p, i) => (
          <button
            key={p.name}
            type="button"
            onClick={() => setPalIdx(i)}
            aria-pressed={i === palIdx}
            className={cn(
              "rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors",
              i === palIdx
                ? "border-teal-500 bg-teal-600 text-white"
                : "bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {p.name}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {CVD_KINDS.map((k) => (
          <button
            key={k.id}
            type="button"
            onClick={() => setCvd(k.id)}
            aria-pressed={cvd === k.id}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
              cvd === k.id ? "border-violet-400 bg-violet-100 text-violet-900 dark:bg-violet-950 dark:text-violet-300" : "bg-muted/40 text-muted-foreground hover:text-foreground",
            )}
          >
            {k.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border bg-card p-4">
        <div className="flex flex-wrap gap-3">
          {palette.colors.map((hex, i) => (
            <div key={i} className="text-center">
              <div
                className="h-16 w-20 rounded-lg border border-border"
                style={{ backgroundColor: shown(hex) }}
                role="img"
                aria-label={`Color ${i + 1} as seen with ${CVD_KINDS.find((k) => k.id === cvd)?.label}`}
              />
              <p className="mt-1 font-mono text-[10px] text-muted-foreground">{shown(hex)}</p>
              {cvd !== "normal" && <p className="font-mono text-[10px] text-muted-foreground/60">was {hex}</p>}
            </div>
          ))}
        </div>
        {palette.note && (
          <p className="mt-3 text-sm leading-relaxed text-foreground/90">{palette.note}</p>
        )}
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          Deficiency simulations are a Viénot-style linear-RGB approximation and the grayscale view keeps only WCAG relative luminance — indicative, not clinical. If two swatches become hard to tell apart in any mode, many of your readers will struggle with the real chart.
        </p>
      </div>
      {caption && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          <InlineText text={caption} />
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// mode: coordinates
// ---------------------------------------------------------------------------

/** matplotlib's default subplot position (rcParams figure.subplot.*). */
const DEFAULT_AXES_POS = { left: 0.125, bottom: 0.11, width: 0.775, height: 0.77 };

function CoordinatesMode({
  point,
  limits,
  caption,
}: {
  point: { x: number; y: number };
  limits: { xmin: number; xmax: number; ymin: number; ymax: number };
  caption?: string;
}) {
  const [p, setP] = useState(point);
  const lim = limits;

  const axesFrac = {
    x: (p.x - lim.xmin) / (lim.xmax - lim.xmin),
    y: (p.y - lim.ymin) / (lim.ymax - lim.ymin),
  };
  const figFrac = {
    x: DEFAULT_AXES_POS.left + axesFrac.x * DEFAULT_AXES_POS.width,
    y: DEFAULT_AXES_POS.bottom + axesFrac.y * DEFAULT_AXES_POS.height,
  };

  // diagram geometry (SVG coords, y down)
  const W = 520;
  const H = 320;
  const figBox = { x: 8, y: 8, w: W - 16, h: H - 16 };
  const axBox = {
    x: figBox.x + DEFAULT_AXES_POS.left * figBox.w,
    y: figBox.y + (1 - DEFAULT_AXES_POS.bottom - DEFAULT_AXES_POS.height) * figBox.h,
    w: DEFAULT_AXES_POS.width * figBox.w,
    h: DEFAULT_AXES_POS.height * figBox.h,
  };
  const px = axBox.x + axesFrac.x * axBox.w;
  const py = axBox.y + (1 - axesFrac.y) * axBox.h;

  const fmt3 = (v: number) => (Math.abs(v) >= 100 ? v.toFixed(0) : v.toFixed(3).replace(/0+$/, "").replace(/\.$/, ""));

  const row = (label: string, system: string, x: string, y: string, code: string) => (
    <div className="rounded-lg border bg-muted/30 p-3">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-sm font-bold text-foreground">{label}</p>
        <code className="font-mono text-[11px] text-teal-700 dark:text-teal-400">{system}</code>
      </div>
      <p className="mt-1 font-mono text-sm text-foreground/90">({x}, {y})</p>
      <p className="mt-1 font-mono text-[11px] text-muted-foreground">{code}</p>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <div className="overflow-hidden rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-100 dark:border-neutral-600 dark:bg-neutral-800/60">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="A figure containing one axes panel with a movable point">
              <rect x={figBox.x} y={figBox.y} width={figBox.w} height={figBox.h} fill="var(--color-canvas, #fff)" className="fill-white dark:fill-neutral-200" />
              <rect x={axBox.x} y={axBox.y} width={axBox.w} height={axBox.h} fill="#fff" stroke="#666" strokeWidth="1.4" />
              <text x={figBox.x + 8} y={figBox.y + 18} className="fill-current text-[11px] font-semibold text-muted-foreground">
                Figure (0..1, 0..1, origin bottom-left)
              </text>
              <text x={axBox.x + 8} y={axBox.y + 18} className="fill-current text-[11px] font-semibold text-neutral-500">
                Axes (data coordinates)
              </text>
              {/* guides from the point to both frames */}
              <line x1={px} y1={py} x2={px} y2={figBox.y + figBox.h} stroke="#7c3aed" strokeWidth="1" strokeDasharray="4 3" />
              <line x1={px} y1={py} x2={figBox.x} y2={py} stroke="#7c3aed" strokeWidth="1" strokeDasharray="4 3" />
              <circle cx={px} cy={py} r="7" fill="#7c3aed" stroke="#fff" strokeWidth="2" />
            </svg>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              x = <span className="w-12 font-mono text-foreground">{fmt3(p.x)}</span>
              <input
                type="range"
                min={lim.xmin}
                max={lim.xmax}
                step={(lim.xmax - lim.xmin) / 100}
                value={p.x}
                onChange={(e) => setP((q) => ({ ...q, x: Number(e.target.value) }))}
                className="h-1.5 flex-1 accent-teal-600"
              />
            </label>
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              y = <span className="w-12 font-mono text-foreground">{fmt3(p.y)}</span>
              <input
                type="range"
                min={lim.ymin}
                max={lim.ymax}
                step={(lim.ymax - lim.ymin) / 100}
                value={p.y}
                onChange={(e) => setP((q) => ({ ...q, y: Number(e.target.value) }))}
                className="h-1.5 flex-1 accent-teal-600"
              />
            </label>
          </div>
        </div>

        <div className="space-y-2.5">
          {row("Data coordinates", "ax.transData", fmt3(p.x), fmt3(p.y), "ax.plot(x, y) · ax.annotate(..., xy=(x, y))")}
          {row("Axes fraction", "ax.transAxes", fmt3(axesFrac.x), fmt3(axesFrac.y), "(0,0) = lower-left of the panel · (1,1) = upper-right")}
          {row("Figure fraction", "fig.transFigure", fmt3(figFrac.x), fmt3(figFrac.y), "fig.text(..., x, y) · (0,0) = lower-left of the canvas")}
          <p className="text-xs leading-relaxed text-muted-foreground">
            The axes panel sits at matplotlib&apos;s default subplot position
            (left 0.125, bottom 0.11, width 0.775, height 0.77 of the figure) — the same numbers
            <code className="mx-1 rounded bg-muted px-1 font-mono">fig.subplots()</code> uses.
          </p>
        </div>
      </div>
      {caption && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          <InlineText text={caption} />
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// mode: norm — how data values become colors through a ruler
// ---------------------------------------------------------------------------

const NORM_KINDS: Array<{ id: NormKind; label: string; note: string }> = [
  { id: "linear", label: "Linear (Normalize)", note: "equal differences take equal steps — the default" },
  { id: "log", label: "Log (LogNorm)", note: "equal ratios take equal steps; nonpositive values are masked (bad)" },
  { id: "twoSlope", label: "Two-slope (TwoSlopeNorm)", note: "the center value is pinned to fraction 0.5" },
  { id: "power", label: "Power (PowerNorm)", note: "gamma bends the ruler to spend room on low values" },
];

function NormMode({
  names,
  dataRange,
  center,
  caption,
}: {
  names: string[];
  dataRange: { lo: number; hi: number };
  center?: number;
  caption?: string;
}) {
  const [kind, setKind] = useState<NormKind>("linear");
  const [cmapName, setCmapName] = useState(names[0]);
  const [limits, setLimits] = useState({ vmin: dataRange.lo, vmax: dataRange.hi });
  const [gamma, setGamma] = useState(0.5);

  const map = COLORMAP_BY_NAME[cmapName];
  const step = (dataRange.hi - dataRange.lo) / 10;
  const values = Array.from({ length: 11 }, (_, i) => dataRange.lo + i * step);

  if (!map) return null;

  const setVmin = (v: number) =>
    setLimits((s) => ({ vmin: Math.min(v, s.vmax - (s.vmax - dataRange.lo) * 0.08), vmax: s.vmax }));
  const setVmax = (v: number) =>
    setLimits((s) => ({ vmin: s.vmin, vmax: Math.max(v, s.vmin + (dataRange.hi - s.vmin) * 0.08) }));

  const cells = values.map((v) => {
    const f = normFraction(v, kind, { vmin: limits.vmin, vmax: limits.vmax, center, gamma });
    if (Number.isNaN(f)) return { v, f, hex: null as string | null, state: "bad" as const };
    if (f < 0) return { v, f, hex: sampleColormap(map.stops, 0), state: "under" as const };
    if (f > 1) return { v, f, hex: sampleColormap(map.stops, 1), state: "over" as const };
    return { v, f, hex: sampleColormap(map.stops, f), state: "in" as const };
  });

  const kindNote = NORM_KINDS.find((k) => k.id === kind)!.note;
  const fmt = (n: number) => (Math.abs(n) >= 100 ? n.toFixed(0) : n.toFixed(1));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {NORM_KINDS.map((k) => (
          <button
            key={k.id}
            type="button"
            onClick={() => setKind(k.id)}
            aria-pressed={kind === k.id}
            className={cn(
              "rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors",
              kind === k.id
                ? "border-teal-500 bg-teal-600 text-white"
                : "bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {k.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {names.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setCmapName(n)}
            aria-pressed={cmapName === n}
            className={cn(
              "rounded-full border px-3 py-1 font-mono text-xs font-medium transition-colors",
              cmapName === n
                ? "border-teal-500 bg-teal-600 text-white"
                : "bg-muted/40 text-muted-foreground hover:text-foreground",
            )}
          >
            {n}
          </button>
        ))}
      </div>

      <div className="space-y-4 rounded-xl border bg-card p-4">
        {/* the samples: real value -> real fraction -> real color */}
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Eleven sample values from {fmt(dataRange.lo)} to {fmt(dataRange.hi)} — colors computed from the extracted
            {" "}{cmapName} stops
          </p>
          <div className="flex h-9 overflow-hidden rounded-md border border-border">
            {cells.map((c, i) => (
              <div
                key={i}
                className="flex-1"
                style={{ backgroundColor: c.hex ?? "transparent" }}
                title={`value ${fmt(c.v)} -> fraction ${Number.isNaN(c.f) ? "masked (bad)" : c.f.toFixed(3)}${
                  c.state === "under" ? " [UNDER]" : c.state === "over" ? " [OVER]" : c.state === "bad" ? " [BAD]" : ""
                }`}
              />
            ))}
          </div>
          {/* fractions row — outside the clipped strip so labels never truncate */}
          <div className="mt-1 flex">
            {cells.map((c, i) => (
              <span
                key={i}
                className={cn(
                  "flex-1 text-center font-mono text-[10px]",
                  c.state === "in" ? "text-muted-foreground" : "font-semibold text-amber-700 dark:text-amber-400",
                )}
              >
                {c.state === "bad" ? "bad" : c.state === "under" ? "under" : c.state === "over" ? "over" : c.f.toFixed(2)}
              </span>
            ))}
          </div>
          <div className="mt-0.5 flex font-mono text-[10px] text-muted-foreground">
            {cells.map((c, i) => (
              <span key={i} className="flex-1 text-center">
                {fmt(c.v)}
              </span>
            ))}
          </div>
        </div>

        {/* the ruler controls */}
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs">
            <span className="font-semibold uppercase tracking-wide text-muted-foreground">vmin (fraction 0)</span>
            <input
              type="range"
              className="mt-1 w-full accent-teal-600"
              min={dataRange.lo}
              max={dataRange.hi}
              step={(dataRange.hi - dataRange.lo) / 100}
              value={limits.vmin}
              onChange={(e) => setVmin(Number(e.target.value))}
            />
            <span className="font-mono text-muted-foreground">{fmt(limits.vmin)}</span>
          </label>
          <label className="block text-xs">
            <span className="font-semibold uppercase tracking-wide text-muted-foreground">vmax (fraction 1)</span>
            <input
              type="range"
              className="mt-1 w-full accent-teal-600"
              min={dataRange.lo}
              max={dataRange.hi}
              step={(dataRange.hi - dataRange.lo) / 100}
              value={limits.vmax}
              onChange={(e) => setVmax(Number(e.target.value))}
            />
            <span className="font-mono text-muted-foreground">{fmt(limits.vmax)}</span>
          </label>
        </div>

        {kind === "power" && (
          <label className="block text-xs">
            <span className="font-semibold uppercase tracking-wide text-muted-foreground">gamma (exponent)</span>
            <input
              type="range"
              className="mt-1 w-full accent-violet-600"
              min={0.2}
              max={3}
              step={0.05}
              value={gamma}
              onChange={(e) => setGamma(Number(e.target.value))}
            />
            <span className="font-mono text-muted-foreground">{gamma.toFixed(2)}</span>
          </label>
        )}

        {kind === "twoSlope" && center !== undefined && (
          <p className="text-xs leading-relaxed text-muted-foreground">
            Two-slope center pinned at <span className="font-mono font-semibold text-foreground">{fmt(center)}</span>{" "}
            (fraction 0.5) — watch the neutral middle color land exactly on it, however asymmetric the limits are.
          </p>
        )}

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span>{kindNote}</span>
          <span aria-hidden>·</span>
          <span>amber tags = under / over / masked (matplotlib paints these with the map&apos;s special colors)</span>
        </div>
      </div>
      {caption && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          <InlineText text={caption} />
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// mode: layout — the GridSpec geometry explorer
// ---------------------------------------------------------------------------

/** One 12pt line of text, as a fraction of a default 4.8-inch-tall figure. */
const TITLE_LINE_FRACTION = 12 / 72 / 4.8; // ~0.0347

function labelForPanel([r0, r1, c0, c1]: [number, number, number, number]): string {
  const rows = r1 - r0 > 1 ? `${r0}:${r1}` : `${r0}`;
  const cols = c1 - c0 > 1 ? `${c0}:${c1}` : `${c0}`;
  return `gs[${rows}, ${cols}]`;
}

function LayoutSlider({
  label,
  value,
  min,
  max,
  onChange,
  format,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  return (
    <label className="block text-xs">
      <span className="flex items-baseline justify-between gap-2">
        <span className="font-semibold uppercase tracking-wide text-muted-foreground">{label}</span>
        <span className="font-mono text-foreground">{format ? format(value) : value.toFixed(2)}</span>
      </span>
      <input
        type="range"
        className="mt-1 w-full accent-teal-600"
        min={min}
        max={max}
        step={0.01}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

function LayoutMode({ patterns, caption }: { patterns: LayoutPattern[]; caption?: string }) {
  const [pi, setPi] = useState(0);
  const pattern = patterns[Math.min(pi, patterns.length - 1)];
  const [params, setParams] = useState<SubplotParams>({ ...DEFAULT_SUBPLOT_PARAMS });
  const [showZones, setShowZones] = useState(true);

  const grid = useMemo(
    () => gridPositions(pattern.rows, pattern.cols, params, pattern.widthRatios, pattern.heightRatios),
    [pattern, params],
  );

  const rects = pattern.panels.map((p) => ({ panel: p, ...panelRect(grid, p) }));
  const topGap = 1 - grid.tops[0];
  const bottomGap = grid.bottoms[grid.bottoms.length - 1];
  const leftGap = grid.lefts[0];
  const rightGap = 1 - grid.rights[grid.rights.length - 1];

  // honest arithmetic on the margin bands (assumption stated in the UI)
  const collision =
    showZones && topGap < 2 * TITLE_LINE_FRACTION
      ? "The top margin is thinner than a suptitle line plus a panel title line — without a layout engine these WILL overlap."
      : null;

  const fmtArr = (a: number[]) => "[" + a.map((v) => v.toFixed(3)).join(", ") + "]";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {patterns.map((p, i) => (
          <button
            key={p.label}
            type="button"
            onClick={() => setPi(i)}
            aria-pressed={i === pi}
            className={cn(
              "rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors",
              i === pi
                ? "border-teal-500 bg-teal-600 text-white"
                : "bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_1fr]">
        {/* the figure, in real figure-fraction coordinates */}
        <div className="rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-100 p-3 dark:border-neutral-600 dark:bg-neutral-800/60">
          <p className="mb-1 text-[10px] uppercase tracking-widest text-muted-foreground">
            one Figure — coordinates are fractions of its width and height
          </p>
          <svg viewBox="-14 -10 128 120" className="w-full" role="img" aria-label={`Layout pattern: ${pattern.label}`}>
            {/* the figure frame: 0..1 in both directions */}
            <rect x="0" y="0" width="100" height="100" className="fill-white stroke-neutral-400 dark:fill-neutral-900" strokeWidth="1.4" />

            {/* margin zones (the space decorations must live in) */}
            {showZones && (
              <g>
                <rect x="0" y="0" width="100" height={(1 - grid.tops[0]) * 100} className="fill-amber-300/40" />
                <rect x="0" y={(1 - grid.bottoms[grid.bottoms.length - 1]) * 100} width="100" height={grid.bottoms[grid.bottoms.length - 1] * 100} className="fill-amber-300/40" />
                <rect x="0" y="0" width={grid.lefts[0] * 100} height="100" className="fill-amber-300/40" />
                <rect x={grid.rights[grid.rights.length - 1] * 100} y="0" width={rightGap * 100} height="100" className="fill-amber-300/40" />
                <text x="50" y="-4" textAnchor="middle" fontSize="4" className="fill-amber-700 dark:fill-amber-400">
                  top margin {(topGap * 100).toFixed(1)}% — suptitle + titles
                </text>
                <text x="50" y="106" textAnchor="middle" fontSize="4" className="fill-amber-700 dark:fill-amber-400">
                  bottom margin {(bottomGap * 100).toFixed(1)}% — ticks + xlabel
                </text>
                <text x="-3" y="50" textAnchor="middle" fontSize="4" transform="rotate(-90 -3 50)" className="fill-amber-700 dark:fill-amber-400">
                  left {(leftGap * 100).toFixed(1)}%
                </text>
                <text x="104" y="50" textAnchor="middle" fontSize="4" transform="rotate(90 104 50)" className="fill-amber-700 dark:fill-amber-400">
                  right {(rightGap * 100).toFixed(1)}%
                </text>
              </g>
            )}

            {/* the panels, positioned by the exact GridSpec math */}
            {rects.map(({ panel, x0, x1, y0, y1 }, i) => (
              <g key={i}>
                <rect
                  x={x0 * 100}
                  y={(1 - y1) * 100}
                  width={(x1 - x0) * 100}
                  height={(y1 - y0) * 100}
                  className="fill-white stroke-neutral-500 dark:fill-neutral-800 dark:stroke-neutral-400"
                  strokeWidth="1.2"
                />
                <text
                  x={((x0 + x1) / 2) * 100}
                  y={((2 - y0 - y1) / 2) * 100}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="4.6"
                  className="fill-neutral-700 dark:fill-neutral-200"
                >
                  {labelForPanel(panel)}
                </text>
                <text
                  x={((x0 + x1) / 2) * 100}
                  y={((2 - y0 - y1) / 2) * 100 + 6.5}
                  textAnchor="middle"
                  fontSize="3.4"
                  className="fill-neutral-400"
                >
                  {((x1 - x0) * 100).toFixed(0)} x {((y1 - y0) * 100).toFixed(0)}
                </text>
              </g>
            ))}

            {/* the wspace gap, annotated on the first vertical gap */}
            {pattern.cols > 1 && params.wspace > 0.02 && (
              <g>
                <line
                  x1={((grid.rights[0] + grid.lefts[1]) / 2) * 100}
                  y1={(1 - grid.tops[0]) * 100}
                  x2={((grid.rights[0] + grid.lefts[1]) / 2) * 100}
                  y2={(1 - grid.bottoms[0]) * 100}
                  className="stroke-teal-600"
                  strokeWidth="1"
                  strokeDasharray="2 1.5"
                />
                <text
                  x={((grid.rights[0] + grid.lefts[1]) / 2) * 100}
                  y={(1 - grid.tops[0]) * 100 - 2}
                  textAnchor="middle"
                  fontSize="3.6"
                  className="fill-teal-700 dark:fill-teal-300"
                >
                  wspace
                </text>
              </g>
            )}
          </svg>
          <label className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={showZones}
              onChange={(e) => setShowZones(e.target.checked)}
              className="accent-amber-600"
            />
            show margin zones (where titles, tick labels and axis labels must fit)
          </label>
        </div>

        {/* the controls + the live truth */}
        <div className="space-y-3">
          <pre className="overflow-x-auto rounded-lg border border-editor-border bg-editor-bg px-3 py-2.5 font-mono text-[13px] text-editor-ink">
            {pattern.code}
          </pre>

          <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 rounded-lg border bg-muted/30 p-3.5">
            <LayoutSlider
              label="wspace"
              value={params.wspace}
              min={0}
              max={0.8}
              onChange={(v) => setParams((p) => ({ ...p, wspace: v }))}
              format={(v) => v.toFixed(2)}
            />
            <LayoutSlider
              label="hspace"
              value={params.hspace}
              min={0}
              max={0.8}
              onChange={(v) => setParams((p) => ({ ...p, hspace: v }))}
              format={(v) => v.toFixed(2)}
            />
            <LayoutSlider
              label="left"
              value={params.left}
              min={0}
              max={0.45}
              onChange={(v) => setParams((p) => ({ ...p, left: v }))}
              format={(v) => v.toFixed(3)}
            />
            <LayoutSlider
              label="right"
              value={params.right}
              min={0.5}
              max={1}
              onChange={(v) => setParams((p) => ({ ...p, right: v }))}
              format={(v) => v.toFixed(3)}
            />
            <LayoutSlider
              label="bottom"
              value={params.bottom}
              min={0}
              max={0.45}
              onChange={(v) => setParams((p) => ({ ...p, bottom: v }))}
              format={(v) => v.toFixed(3)}
            />
            <LayoutSlider
              label="top"
              value={params.top}
              min={0.5}
              max={1}
              onChange={(v) => setParams((p) => ({ ...p, top: v }))}
              format={(v) => v.toFixed(3)}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setParams({ ...DEFAULT_SUBPLOT_PARAMS })}
              className="rounded-lg border bg-muted/40 px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              matplotlib defaults
            </button>
            <button
              type="button"
              onClick={() =>
                setParams((p) => ({
                  ...p,
                  left: Math.max(0.02, p.left - 0.05),
                  right: Math.min(0.99, p.right + 0.04),
                  bottom: Math.max(0.02, p.bottom - 0.04),
                  top: Math.min(0.99, p.top + 0.05),
                }))
              }
              className="rounded-lg border bg-muted/40 px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              widen panels
            </button>
          </div>

          <div className="rounded-lg border bg-muted/30 p-3.5 text-sm leading-relaxed">
            <p className="font-mono text-[13px] text-foreground">
              fig.subplots_adjust(left={params.left.toFixed(3)}, right={params.right.toFixed(3)}, bottom=
              {params.bottom.toFixed(3)}, top={params.top.toFixed(3)}, wspace={params.wspace.toFixed(2)}, hspace=
              {params.hspace.toFixed(2)})
            </p>
            <p className="mt-2 text-muted-foreground">
              Computed cell edges — exactly what{" "}
              <code className="rounded bg-muted px-1 font-mono">gs.get_grid_positions(fig)</code> returns in Python:
            </p>
            <p className="mt-1 font-mono text-xs text-muted-foreground">
              lefts&nbsp;&nbsp;= {fmtArr(grid.lefts)}
              <br />
              rights&nbsp;= {fmtArr(grid.rights)}
              <br />
              bottoms= {fmtArr(grid.bottoms)}
              <br />
              tops&nbsp;&nbsp;&nbsp;= {fmtArr(grid.tops)}
            </p>
            {collision && (
              <p className="mt-2 rounded-md border border-red-300 bg-red-50 px-2.5 py-1.5 text-xs font-medium text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300">
                {collision}
              </p>
            )}
            {pattern.note && <p className="mt-2 text-muted-foreground">{pattern.note}</p>}
          </div>
        </div>
      </div>
      {caption && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          <InlineText text={caption} />
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// boxplot mode — the five-number explorer
// ---------------------------------------------------------------------------

function BoxplotMode({
  datasets,
  whiskerK,
  caption,
}: {
  datasets: BoxplotDataset[];
  whiskerK?: number;
  caption?: string;
}) {
  const [di, setDi] = useState(0);
  const [k, setK] = useState(whiskerK ?? 1.5);
  const [showMean, setShowMean] = useState(true);
  const [showPoints, setShowPoints] = useState(true);
  const dataset = datasets[Math.min(di, datasets.length - 1)];

  // every displayed number recomputed from the raw values (numpy parity)
  const stats = useMemo(() => boxStats(dataset.values, k), [dataset, k]);

  // deterministic jitter for the point strip (seeded by value, no Math.random)
  const jitter = useMemo(
    () => dataset.values.map((v, i) => (((i * 2654435761) % 97) / 97 - 0.5) * 0.55),
    [dataset],
  );

  // data -> svg scale: leave 8% padding beyond min/max and the fliers
  const lo = stats.min;
  const hi = stats.max;
  const pad = (hi - lo) * 0.08 || 1;
  const scale = (v: number) => ((v - (lo - pad)) / (hi - lo + 2 * pad)) * 100;

  const fmt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(2));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {datasets.map((d, i) => (
          <button
            key={d.label}
            type="button"
            onClick={() => setDi(i)}
            aria-pressed={i === di}
            className={cn(
              "rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors",
              i === di
                ? "border-teal-500 bg-teal-600 text-white"
                : "bg-muted/40 text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {d.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.1fr_1fr]">
        {/* the box plot, drawn to scale from the computed numbers */}
        <div className="rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-100 p-3 dark:border-neutral-600 dark:bg-neutral-800/60">
          <p className="mb-1 text-[10px] uppercase tracking-widest text-muted-foreground">
            ax.boxplot of {dataset.label} — whisker rule k = {k.toFixed(2)}
          </p>
          <svg viewBox="-16 -8 132 116" className="w-full" role="img" aria-label={`Box plot of ${dataset.label}`}>
            {/* fence lines (the rule) */}
            <line
              x1={scale(stats.lowerFence)}
              y1={16}
              x2={scale(stats.lowerFence)}
              y2={92}
              stroke="#dc2626"
              strokeWidth="0.8"
              strokeDasharray="2 1.6"
            />
            <line
              x1={scale(stats.upperFence)}
              y1={16}
              x2={scale(stats.upperFence)}
              y2={92}
              stroke="#dc2626"
              strokeWidth="0.8"
              strokeDasharray="2 1.6"
            />
            <text x={scale(stats.lowerFence)} y={12} textAnchor="middle" fontSize="3.4" className="fill-red-600 dark:fill-red-400">
              fence {fmt(stats.lowerFence)}
            </text>
            <text x={scale(stats.upperFence)} y={12} textAnchor="middle" fontSize="3.4" className="fill-red-600 dark:fill-red-400">
              fence {fmt(stats.upperFence)}
            </text>

            {/* whiskers (to the extreme values inside the fences) */}
            <line x1={scale(stats.whiskerLow)} y1={54} x2={scale(stats.q1)} y2={54} stroke="#404040" strokeWidth="1.2" />
            <line x1={scale(stats.q3)} y1={54} x2={scale(stats.whiskerHigh)} y2={54} stroke="#404040" strokeWidth="1.2" />
            {/* caps */}
            <line x1={scale(stats.whiskerLow)} y1={48} x2={scale(stats.whiskerLow)} y2={60} stroke="#404040" strokeWidth="1.6" />
            <line x1={scale(stats.whiskerHigh)} y1={48} x2={scale(stats.whiskerHigh)} y2={60} stroke="#404040" strokeWidth="1.6" />
            {/* the box: Q1..Q3 */}
            <rect
              x={scale(stats.q1)}
              y={38}
              width={Math.max(scale(stats.q3) - scale(stats.q1), 0.5)}
              height={32}
              className="fill-teal-500/25 stroke-teal-700 dark:stroke-teal-400"
              strokeWidth="1.4"
            />
            {/* median */}
            <line x1={scale(stats.median)} y1={38} x2={scale(stats.median)} y2={70} stroke="#0f766e" strokeWidth="2" />
            {/* optional mean marker */}
            {showMean && <circle cx={scale(stats.mean)} cy={54} r={2.2} fill="#b45309" stroke="#78350f" strokeWidth="0.6" />}
            {/* fliers */}
            {stats.fliers.map((v, i) => (
              <circle key={i} cx={scale(v)} cy={54} r={1.6} fill="none" stroke="#404040" strokeWidth="1" />
            ))}
            {/* the raw points, jittered */}
            {showPoints &&
              dataset.values.map((v, i) => (
                <circle key={`p${i}`} cx={scale(v) + jitter[i] * 6} cy={82 + jitter[i] * 10} r={1.1} className="fill-neutral-500 dark:fill-neutral-300" opacity={0.75} />
              ))}
            {/* value axis: min, median, max gridlines */}
            {[stats.min, stats.median, stats.max].map((v, i) => (
              <g key={i}>
                <line x1={scale(v)} y1={96} x2={scale(v)} y2={99} stroke="#57534e" strokeWidth="0.8" />
                <text x={scale(v)} y={105} textAnchor="middle" fontSize="3.6" className="fill-neutral-600 dark:fill-neutral-300">
                  {fmt(v)}
                </text>
              </g>
            ))}
            {/* the raw value strip positions */}
            <line x1={scale(lo)} y1={88} x2={scale(hi)} y2={88} stroke="#a8a29e" strokeWidth="0.5" />
            {dataset.values.map((v, i) => (
              <line key={`t${i}`} x1={scale(v)} y1={86} x2={scale(v)} y2={90} stroke="#a8a29e" strokeWidth="0.5" />
            ))}
          </svg>
        </div>

        {/* the readout: exactly the numbers matplotlib would draw */}
        <div className="space-y-3">
          <div className="rounded-xl border bg-muted/30 p-3">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              computed readout (n = {stats.count})
            </p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 font-mono text-xs">
              <span className="text-muted-foreground">minimum</span>
              <span>{fmt(stats.min)}</span>
              <span className="text-muted-foreground">Q1</span>
              <span>{fmt(stats.q1)}</span>
              <span className="text-muted-foreground">median</span>
              <span className="font-semibold text-teal-700 dark:text-teal-400">{fmt(stats.median)}</span>
              <span className="text-muted-foreground">Q3</span>
              <span>{fmt(stats.q3)}</span>
              <span className="text-muted-foreground">maximum</span>
              <span>{fmt(stats.max)}</span>
              <span className="text-muted-foreground">IQR</span>
              <span>{fmt(stats.iqr)}</span>
              <span className="text-muted-foreground">fences (k = {k.toFixed(2)})</span>
              <span className="text-red-600 dark:text-red-400">
                {fmt(stats.lowerFence)} / {fmt(stats.upperFence)}
              </span>
              <span className="text-muted-foreground">whisker ends</span>
              <span>
                {fmt(stats.whiskerLow)} / {fmt(stats.whiskerHigh)}
              </span>
              <span className="text-muted-foreground">fliers</span>
              <span>{stats.fliers.length === 0 ? "none" : stats.fliers.map(fmt).join(", ")}</span>
              <span className="text-muted-foreground">mean</span>
              <span className="font-semibold text-amber-700 dark:text-amber-400">{fmt(stats.mean)}</span>
            </div>
          </div>

          <div className="rounded-xl border bg-muted/30 p-3 space-y-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              whisker rule k = Q1 − k·IQR … Q3 + k·IQR
              <input
                type="range"
                min={0.5}
                max={3}
                step={0.1}
                value={k}
                onChange={(e) => setK(Number(e.target.value))}
                className="mt-2 w-full accent-teal-600"
                aria-label="whisker rule multiplier k"
              />
              <span className="mt-1 block font-mono text-[11px] normal-case text-muted-foreground">
                1.5 is Tukey&apos;s convention — fliers: {stats.fliers.length}
              </span>
            </label>
            <div className="flex flex-wrap gap-2 text-xs">
              <button
                type="button"
                onClick={() => setShowMean((s) => !s)}
                aria-pressed={showMean}
                className={cn(
                  "rounded-lg border px-2.5 py-1 font-medium transition-colors",
                  showMean
                    ? "border-amber-600 bg-amber-500/20 text-amber-800 dark:text-amber-300"
                    : "bg-muted/40 text-muted-foreground hover:bg-muted",
                )}
              >
                mean marker {showMean ? "on" : "off"}
              </button>
              <button
                type="button"
                onClick={() => setShowPoints((s) => !s)}
                aria-pressed={showPoints}
                className={cn(
                  "rounded-lg border px-2.5 py-1 font-medium transition-colors",
                  showPoints
                    ? "border-teal-600 bg-teal-500/20 text-teal-800 dark:text-teal-300"
                    : "bg-muted/40 text-muted-foreground hover:bg-muted",
                )}
              >
                raw points {showPoints ? "shown" : "hidden"}
              </button>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              The whisker caps sit at the most extreme <em>values</em> inside the fences — not at the
              fences themselves. Mean marker above the median line means right skew.
            </p>
          </div>

          {dataset.note && (
            <div className="rounded-xl border border-teal-500/40 bg-teal-500/5 p-3 text-xs leading-relaxed">
              {dataset.note}
            </div>
          )}
        </div>
      </div>

      {caption && (
        <p className="text-sm text-muted-foreground">
          <InlineText text={caption} />
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// hexbin mode — the dual-lattice binning explorer
// ---------------------------------------------------------------------------

function HexbinMode({
  points,
  extent,
  initialGridsize,
  caption,
}: {
  points: Array<[number, number]>;
  extent: { xmin: number; xmax: number; ymin: number; ymax: number };
  initialGridsize: number;
  caption?: string;
}) {
  const [gridsize, setGridsize] = useState(initialGridsize);
  const [shape, setShape] = useState<"hex" | "square">("hex");

  const nx = gridsize;
  const ny = hexbinNy(nx);
  const sx = (extent.xmax - extent.xmin) / nx;
  const sy = (extent.ymax - extent.ymin) / ny;

  const cells = useMemo(
    () => hexbinBin(points, gridsize, extent),
    [points, gridsize, extent],
  );
  const squares = useMemo(() => {
    // the square-bin twin: nx x ny equal cells, counted the obvious way
    const out = new Map<string, number>();
    for (const [px, py] of points) {
      const j = Math.floor((px - extent.xmin) / sx);
      const i = Math.floor((py - extent.ymin) / sy);
      if (0 <= i && i < ny && 0 <= j && j < nx) {
        const k = `${i},${j}`;
        out.set(k, (out.get(k) ?? 0) + 1);
      }
    }
    return [...out.entries()].map(([k, count]) => {
      const [i, j] = k.split(",").map(Number);
      return { cx: extent.xmin + (j + 0.5) * sx, cy: extent.ymin + (i + 0.5) * sy, count };
    });
  }, [points, gridsize, extent, sx, sy, nx, ny]);

  const active = shape === "hex" ? cells : squares;
  const maxCount = Math.max(...active.map((c) => c.count));
  const total = active.reduce((s, c) => s + c.count, 0);

  // SVG geometry
  const W = 520;
  const H = 400;
  const pad = 14;
  const plotW = W - 2 * pad;
  const plotH = H - 2 * pad;
  const tx = (x: number) => pad + ((x - extent.xmin) / (extent.xmax - extent.xmin)) * plotW;
  const ty = (y: number) => pad + (1 - (y - extent.ymin) / (extent.ymax - extent.ymin)) * plotH;
  const unit = plotW / (extent.xmax - extent.xmin);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <div className="overflow-hidden rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-100 dark:border-neutral-600 dark:bg-neutral-800/60">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Hexagonal binning of ${points.length} points at gridsize ${gridsize}`}>
              <rect x={pad} y={pad} width={plotW} height={plotH} fill="#fff" stroke="#666" strokeWidth="1.4" />
              {shape === "hex"
                ? cells.map((c, i) => {
                    const v = c.count / maxCount;
                    return (
                      <polygon
                        key={i}
                        points={hexagonVertices(c.cx, c.cy, sx, sy)
                          .map(([vx, vy]) => `${tx(vx)},${ty(vy)}`)
                          .join(" ")}
                        fill={`rgba(13, 148, 136, ${0.15 + 0.7 * v})`}
                        stroke="#0f766e"
                        strokeWidth="1"
                      />
                    );
                  })
                : squares.map((c, i) => {
                    const v = c.count / maxCount;
                    return (
                      <rect
                        key={i}
                        x={tx(c.cx - sx / 2)}
                        y={ty(c.cy + sy / 2)}
                        width={sx * unit}
                        height={sy * unit}
                        fill={`rgba(13, 148, 136, ${0.15 + 0.7 * v})`}
                        stroke="#0f766e"
                        strokeWidth="1"
                      />
                    );
                  })}
              {active.map((c, i) =>
                c.count > 0 ? (
                  <text
                    key={`t${i}`}
                    x={tx(c.cx)}
                    y={ty(c.cy) + 4}
                    textAnchor="middle"
                    className="fill-current font-mono text-[11px] font-bold"
                    fill={c.count / maxCount > 0.45 ? "#fff" : "#0f766e"}
                  >
                    {c.count}
                  </text>
                ) : null,
              )}
              {points.map(([px, py], i) => (
                <circle key={`p${i}`} cx={tx(px)} cy={ty(py)} r="2" fill="#0f172a" opacity="0.35" />
              ))}
            </svg>
          </div>
          <div className="mt-3 space-y-3">
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              gridsize = <span className="w-8 font-mono text-foreground">{gridsize}</span>
              <input
                type="range"
                min={3}
                max={12}
                step={1}
                value={gridsize}
                onChange={(e) => setGridsize(Number(e.target.value))}
                className="h-1.5 flex-1 accent-teal-600"
              />
            </label>
            <div className="flex flex-wrap gap-2" role="group" aria-label="cell shape">
              {(["hex", "square"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={shape === s}
                  onClick={() => setShape(s)}
                  className={cn(
                    "rounded-lg border px-3 py-1 text-xs font-medium transition-colors",
                    shape === s
                      ? "border-teal-600 bg-teal-500/20 text-teal-800 dark:text-teal-300"
                      : "bg-muted/40 text-muted-foreground hover:bg-muted",
                  )}
                >
                  {s === "hex" ? "hexagons (ax.hexbin)" : `squares (${nx}\u00d7${ny})`}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="rounded-lg border bg-muted/30 p-3">
            <p className="text-sm font-bold text-foreground">The lattice matplotlib builds</p>
            <p className="mt-1 font-mono text-[12px] leading-relaxed text-foreground/90">
              nx = {nx} (gridsize)<br />
              ny = int(nx / √3) = {ny}<br />
              sx = {sx.toFixed(3)} &nbsp; sy = {sy.toFixed(3)}
            </p>
          </div>
          <div className="rounded-lg border bg-muted/30 p-3">
            <p className="text-sm font-bold text-foreground">This binning, live</p>
            <p className="mt-1 font-mono text-[12px] leading-relaxed text-foreground/90">
              nonempty cells: {active.length}<br />
              busiest cell&nbsp;&nbsp;: {maxCount} points<br />
              points placed&nbsp;&nbsp;: {total} of {points.length}
            </p>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Hexagons tile the plane with every neighbour the <em>same</em> distance away, and the
            dual lattice (integer centers interleaved with half-offset centers) is how matplotlib
            covers the window without gaps. Switch to squares to feel the difference: the same
            points, the same resolution, but corner neighbours sit farther than side neighbours
            and the density texture changes shape.
          </p>
        </div>
      </div>
      {caption && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          <InlineText text={caption} />
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// contour mode — the level-set explorer
// ---------------------------------------------------------------------------

function surfaceColor(z: number, zmin: number, zmax: number, stops: string[]): string {
  const t = Math.min(1, Math.max(0, (z - zmin) / (zmax - zmin || 1)));
  return stops[Math.round(t * (stops.length - 1))];
}

function ContourMode({
  initialSurface,
  initialLevel,
  levelRange,
  caption,
}: {
  initialSurface: "peaks" | "waves";
  initialLevel: number;
  levelRange: { lo: number; hi: number };
  caption?: string;
}) {
  const [surface, setSurface] = useState<"peaks" | "waves">(initialSurface);
  const [level, setLevel] = useState(initialLevel);

  const grid = useMemo(() => surfaceGrid(surface, -2, 2, 41), [surface]);
  const { zmin, zmax } = useMemo(() => {
    let lo = Infinity;
    let hi = -Infinity;
    for (const row of grid.Z) {
      for (const z of row) {
        if (z < lo) lo = z;
        if (z > hi) hi = z;
      }
    }
    return { zmin: lo, zmax: hi };
  }, [grid]);
  const lines = useMemo(() => marchingSquares(grid.xs, grid.ys, grid.Z, level), [grid, level]);
  const frac = useMemo(() => areaFractionAbove(grid.Z, level), [grid, level]);

  const viridis = COLORMAP_BY_NAME["viridis"].stops;

  const W = 520;
  const H = 420;
  const pad = 14;
  const plotW = W - 2 * pad;
  const plotH = H - 2 * pad;
  const tx = (x: number) => pad + ((x + 2) / 4) * plotW;
  const ty = (y: number) => pad + (1 - (y + 2) / 4) * plotH;
  const cellW = plotW / 40;
  const cellH = plotH / 40;

  const path = (pts: Array<[number, number]>) =>
    pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${tx(x).toFixed(1)},${ty(y).toFixed(1)}`).join(" ");

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <div className="overflow-hidden rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-100 dark:border-neutral-600 dark:bg-neutral-800/60">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Level set of the ${surface} surface at z = ${level.toFixed(2)}`}>
              {/* the surface, painted cell by cell */}
              {grid.Z.map((row, i) =>
                row.map((z, j) => (
                  <rect
                    key={`${i}-${j}`}
                    x={tx(grid.xs[j]) - cellW / 2}
                    y={ty(grid.ys[i]) - cellH / 2}
                    width={cellW + 0.5}
                    height={cellH + 0.5}
                    fill={surfaceColor(z, zmin, zmax, viridis)}
                  />
                )),
              )}
              <rect x={pad} y={pad} width={plotW} height={plotH} fill="none" stroke="#666" strokeWidth="1.4" />
              {/* the level curve */}
              {lines.map((l, i) => (
                <path key={i} d={path(l)} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.9" />
              ))}
              {lines.map((l, i) => (
                <path key={`c${i}`} d={path(l)} fill="none" stroke="#0f172a" strokeWidth="1.6" strokeLinecap="round" />
              ))}
              <text x={pad + 6} y={pad + 16} className="fill-current text-[11px] font-semibold text-white" style={{ paintOrder: "stroke", stroke: "#00000060", strokeWidth: 3 }}>
                z range [{zmin.toFixed(2)}, {zmax.toFixed(2)}]
              </text>
            </svg>
          </div>
          <div className="mt-3 space-y-3">
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              level z = <span className="w-14 font-mono text-foreground">{level.toFixed(2)}</span>
              <input
                type="range"
                min={levelRange.lo}
                max={levelRange.hi}
                step={0.01}
                value={level}
                onChange={(e) => setLevel(Number(e.target.value))}
                className="h-1.5 flex-1 accent-teal-600"
              />
            </label>
            <div className="flex flex-wrap gap-2" role="group" aria-label="surface">
              {(["peaks", "waves"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={surface === s}
                  onClick={() => {
                    setSurface(s);
                    setLevel(s === "peaks" ? 0.8 : 0);
                  }}
                  className={cn(
                    "rounded-lg border px-3 py-1 text-xs font-medium transition-colors",
                    surface === s
                      ? "border-teal-600 bg-teal-500/20 text-teal-800 dark:text-teal-300"
                      : "bg-muted/40 text-muted-foreground hover:bg-muted",
                  )}
                >
                  {s === "peaks" ? "two hills" : "waves"}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="rounded-lg border bg-muted/30 p-3">
            <p className="text-sm font-bold text-foreground">The slice, live</p>
            <p className="mt-1 font-mono text-[12px] leading-relaxed text-foreground/90">
              level&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;: {level.toFixed(2)}<br />
              segments&nbsp;: {lines.length}<br />
              vertices&nbsp;&nbsp;: {lines.reduce((s, l) => s + l.length, 0)}<br />
              area above: {(frac * 100).toFixed(1)}%
            </p>
          </div>
          <div className="rounded-lg border bg-muted/30 p-3">
            <p className="text-sm font-bold text-foreground">What ax.contour draws</p>
            <p className="mt-1 font-mono text-[11px] leading-relaxed text-muted-foreground">
              cs = ax.contour(X, Y, Z, levels=[{level.toFixed(2)}])<br />
              len(cs.allsegs[0]) &nbsp;# = {lines.length} segment(s)
            </p>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            A contour line is the set of points where the surface equals the level — the shoreline
            you would see if you flooded the terrain to height z. Every vertex of the black curve
            sits on a grid edge where linear interpolation crosses the level exactly, the same
            arithmetic the build&apos;s contour performs. Raise the level on the two hills and watch
            each loop shrink around its summit; drop it and the loops merge before vanishing at the
            foot.
          </p>
        </div>
      </div>
      {caption && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          <InlineText text={caption} />
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// vectorfield mode — the quiver + streamline explorer
// ---------------------------------------------------------------------------

const FIELD_LABELS: Record<VectorFieldKind, { label: string; formula: string; note: string }> = {
  rotation: { label: "rotation", formula: "u = \u2212y,  v = x", note: "A counterclockwise swirl: speed grows with distance from the center, and every streamline is a circle." },
  source: { label: "source", formula: "u = x,  v = y", note: "Radial outflow: arrows point straight away from the origin and streamlines are rays." },
  saddle: { label: "saddle", formula: "u = x,  v = \u2212y", note: "Out along x, in along y: streamlines hug the axes and sweep past a stagnation point at the center." },
  shear: { label: "shear", formula: "u = y,  v = 0", note: "Textbook simple shear: drift speed grows with height, and y = 0 is a zero-speed line." },
};

function VectorFieldMode({
  initialField,
  probe,
  caption,
}: {
  initialField: VectorFieldKind;
  probe: { x: number; y: number };
  caption?: string;
}) {
  const [field, setField] = useState<VectorFieldKind>(initialField);
  const [p, setP] = useState(probe);
  const [arrowScale, setArrowScale] = useState(0.6);

  const box = { xmin: -2, xmax: 2, ymin: -2, ymax: 2 };
  const n = 9; // 9 x 9 quiver grid
  const arrows = useMemo(() => {
    const out: Array<{ x: number; y: number; u: number; v: number; speed: number }> = [];
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const x = -2 + (4 * j) / (n - 1);
        const y = -2 + (4 * i) / (n - 1);
        const { u, v } = vectorField(field, x, y);
        out.push({ x, y, u, v, speed: Math.hypot(u, v) });
      }
    }
    return out;
  }, [field]);
  const maxSpeed = Math.max(...arrows.map((a) => a.speed));
  const streamline = useMemo(
    () => rk2Streamline(field, p, box),
    [field, p],
  );
  const at = vectorField(field, p.x, p.y);
  const viridis = COLORMAP_BY_NAME["viridis"].stops;

  const W = 520;
  const H = 420;
  const pad = 14;
  const plotW = W - 2 * pad;
  const plotH = H - 2 * pad;
  const tx = (x: number) => pad + ((x + 2) / 4) * plotW;
  const ty = (y: number) => pad + (1 - (y + 2) / 4) * plotH;
  const unit = plotW / 4;

  const arrowHead = (x0: number, y0: number, x1: number, y1: number) => {
    const ang = Math.atan2(y1 - y0, x1 - x0);
    const hl = 5;
    return `${x1},${y1} ${x1 - hl * Math.cos(ang - 0.4)},${y1 - hl * Math.sin(ang - 0.4)} ${x1 - hl * Math.cos(ang + 0.4)},${y1 - hl * Math.sin(ang + 0.4)}`;
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <div className="overflow-hidden rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-100 dark:border-neutral-600 dark:bg-neutral-800/60">
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="w-full"
              role="img"
              aria-label={`Quiver arrows and one streamline of the ${field} field`}
              onClick={(e) => {
                const r = (e.target as SVGElement).closest("svg")!.getBoundingClientRect();
                const px = ((e.clientX - r.left) / r.width) * W;
                const py = ((e.clientY - r.top) / r.height) * H;
                setP({
                  x: Math.max(-1.95, Math.min(1.95, (px - pad) / unit - 2)),
                  y: Math.max(-1.95, Math.min(1.95, 2 - (py - pad) / unit)),
                });
              }}
            >
              <rect x={pad} y={pad} width={plotW} height={plotH} fill="#fff" stroke="#666" strokeWidth="1.4" />
              {/* quiver arrows, colored by speed */}
              {arrows.map((a, i) => {
                if (a.speed < 1e-9) return null;
                const len = arrowScale * (a.speed / maxSpeed) * 0.8;
                const x1 = a.x + len * (a.u / a.speed);
                const y1 = a.y + len * (a.v / a.speed);
                const col = viridis[Math.round((a.speed / maxSpeed) * (viridis.length - 1))];
                return (
                  <g key={i}>
                    <line x1={tx(a.x)} y1={ty(a.y)} x2={tx(x1)} y2={ty(y1)} stroke={col} strokeWidth="1.8" strokeLinecap="round" />
                    <polygon points={arrowHead(tx(a.x), ty(a.y), tx(x1), ty(y1))} fill={col} />
                  </g>
                );
              })}
              {/* the streamline through the probe */}
              <polyline
                points={streamline.map(([x, y]) => `${tx(x).toFixed(1)},${ty(y).toFixed(1)}`).join(" ")}
                fill="none"
                stroke="#fff"
                strokeWidth="3.4"
                strokeLinecap="round"
                opacity="0.85"
              />
              <polyline
                points={streamline.map(([x, y]) => `${tx(x).toFixed(1)},${ty(y).toFixed(1)}`).join(" ")}
                fill="none"
                stroke="#b45309"
                strokeWidth="2"
                strokeLinecap="round"
              />
              {/* the probe */}
              <line x1={tx(0)} y1={ty(0)} x2={tx(p.x)} y2={ty(p.y)} stroke="#b45309" strokeWidth="1" strokeDasharray="4 3" />
              <circle cx={tx(p.x)} cy={ty(p.y)} r="6.5" fill="#b45309" stroke="#fff" strokeWidth="2" />
              <circle cx={tx(p.x)} cy={ty(p.y)} r="11" fill="none" stroke="#b45309" strokeWidth="1" opacity="0.5" />
            </svg>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              probe x = <span className="w-12 font-mono text-foreground">{p.x.toFixed(2)}</span>
              <input
                type="range"
                min={-1.9}
                max={1.9}
                step={0.05}
                value={p.x}
                onChange={(e) => setP((q) => ({ ...q, x: Number(e.target.value) }))}
                className="h-1.5 flex-1 accent-teal-600"
              />
            </label>
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              probe y = <span className="w-12 font-mono text-foreground">{p.y.toFixed(2)}</span>
              <input
                type="range"
                min={-1.9}
                max={1.9}
                step={0.05}
                value={p.y}
                onChange={(e) => setP((q) => ({ ...q, y: Number(e.target.value) }))}
                className="h-1.5 flex-1 accent-teal-600"
              />
            </label>
            <label className="flex items-center gap-2 text-xs text-muted-foreground sm:col-span-2">
              arrow length = <span className="w-10 font-mono text-foreground">{arrowScale.toFixed(2)}</span>
              <input
                type="range"
                min={0.2}
                max={1}
                step={0.05}
                value={arrowScale}
                onChange={(e) => setArrowScale(Number(e.target.value))}
                className="h-1.5 flex-1 accent-teal-600"
              />
            </label>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-2" role="group" aria-label="field">
            {(Object.keys(FIELD_LABELS) as VectorFieldKind[]).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={field === k}
                onClick={() => setField(k)}
                className={cn(
                  "rounded-lg border px-3 py-1 text-xs font-medium transition-colors",
                  field === k
                    ? "border-teal-600 bg-teal-500/20 text-teal-800 dark:text-teal-300"
                    : "bg-muted/40 text-muted-foreground hover:bg-muted",
                )}
              >
                {FIELD_LABELS[k].label}
              </button>
            ))}
          </div>
          <div className="rounded-lg border bg-muted/30 p-3">
            <p className="text-sm font-bold text-foreground">{FIELD_LABELS[field].label} field</p>
            <p className="mt-1 font-mono text-[12px] text-foreground/90">{FIELD_LABELS[field].formula}</p>
          </div>
          <div className="rounded-lg border bg-muted/30 p-3">
            <p className="text-sm font-bold text-foreground">At the probe</p>
            <p className="mt-1 font-mono text-[12px] leading-relaxed text-foreground/90">
              (u, v) = ({at.u.toFixed(2)}, {at.v.toFixed(2)})<br />
              speed = {Math.hypot(at.u, at.v).toFixed(2)}<br />
              streamline: {streamline.length} points
            </p>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {FIELD_LABELS[field].note} Click anywhere on the plot to move the amber probe; the
            streamline is integrated by the midpoint method — the same idea ax.streamplot uses,
            following the arrows wherever they point.
          </p>
        </div>
      </div>
      {caption && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          <InlineText text={caption} />
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// polar mode — the (theta, r) mapping explorer
// ---------------------------------------------------------------------------

function PolarMode({
  polar,
  zeroLocation: initialZero,
  direction: initialDirection,
  caption,
}: {
  polar: { theta: number; r: number };
  zeroLocation: "E" | "N" | "W" | "S";
  direction: 1 | -1;
  caption?: string;
}) {
  const [theta, setTheta] = useState(polar.theta);
  const [r, setR] = useState(polar.r);
  const [zero, setZero] = useState<"E" | "N" | "W" | "S">(initialZero);
  const [offset, setOffset] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(initialDirection);

  const rMax = 1.5;
  const screenAngle = polarScreenAngle(theta, zero, offset, direction);
  const cart = polarToCartesian(theta, r);

  const W = 440;
  const H = 440;
  const cx = W / 2;
  const cy = H / 2;
  const R = W / 2 - 46; // radius of r = rMax
  const toPx = (angDeg: number, radius: number) => ({
    x: cx + (radius / rMax) * R * Math.cos((angDeg * Math.PI) / 180),
    y: cy - (radius / rMax) * R * Math.sin((angDeg * Math.PI) / 180),
  });
  const p = toPx(screenAngle, r);
  const dirPt = toPx(screenAngle, rMax);

  const card = (title: string, body: string, code: string) => (
    <div className="rounded-lg border bg-muted/30 p-3">
      <p className="text-sm font-bold text-foreground">{title}</p>
      <p className="mt-1 font-mono text-[13px] text-foreground/90">{body}</p>
      <p className="mt-1 font-mono text-[11px] text-muted-foreground">{code}</p>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1fr]">
        <div>
          <div className="overflow-hidden rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-100 dark:border-neutral-600 dark:bg-neutral-800/60">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Polar point at theta ${theta} degrees and radius ${r.toFixed(2)}`}>
              {/* r rings */}
              {[0.5, 1.0, 1.5].map((rr) => (
                <circle key={rr} cx={cx} cy={cy} r={(rr / rMax) * R} fill="none" stroke="#94a3b8" strokeWidth="1" />
              ))}
              {/* angular spokes every 30 degrees of DATA theta, after the transform */}
              {Array.from({ length: 12 }, (_, i) => {
                const t = i * 30;
                const a = polarScreenAngle(t, zero, offset, direction);
                const q = toPx(a, rMax);
                return <line key={i} x1={cx} y1={cy} x2={q.x} y2={q.y} stroke="#cbd5e1" strokeWidth="1" />;
              })}
              {/* theta tick labels every 90 data-degrees */}
              {Array.from({ length: 8 }, (_, i) => {
                const t = i * 45;
                const a = polarScreenAngle(t, zero, offset, direction);
                const q = toPx(a, rMax + 0.22);
                return (
                  <text key={i} x={q.x} y={q.y + 4} textAnchor="middle" className="fill-current font-mono text-[11px] text-muted-foreground">
                    {t}°
                  </text>
                );
              })}
              {/* r labels along the current label angle */}
              {[0.5, 1.0].map((rr) => (
                <text key={rr} x={toPx(0, rr).x + 6} y={toPx(0, rr).y - 4} className="fill-current font-mono text-[10px] text-muted-foreground">
                  {rr}
                </text>
              ))}
              {/* the sweep arc from theta=0 to theta */}
              <path
                d={(() => {
                  const rPix = (r / rMax) * R;
                  const a0 = polarScreenAngle(0, zero, offset, direction);
                  const large = 0;
                  const sweep = direction === 1 ? 0 : 1;
                  return `M ${cx + rPix * Math.cos((a0 * Math.PI) / 180)} ${cy - rPix * Math.sin((a0 * Math.PI) / 180)} A ${rPix} ${rPix} 0 ${large} ${sweep} ${p.x} ${p.y}`;
                })()}
                fill="none"
                stroke="#7c3aed"
                strokeWidth="2"
                strokeDasharray="4 3"
              />
              {/* radius line and point */}
              <line x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="#0f766e" strokeWidth="2" />
              <circle cx={p.x} cy={p.y} r="7" fill="#0f766e" stroke="#fff" strokeWidth="2" />
              <circle cx={cx} cy={cy} r="3" fill="#404040" />
              {/* zero marker */}
              <text x={toPx(polarScreenAngle(0, zero, offset, direction), rMax + 0.42).x} y={toPx(polarScreenAngle(0, zero, offset, direction), rMax + 0.42).y + 4} textAnchor="middle" className="fill-current font-mono text-[11px] font-bold text-teal-700 dark:text-teal-400">
                0
              </text>
              <text x={dirPt.x + (dirPt.x > cx ? 6 : -6)} y={dirPt.y} textAnchor={dirPt.x > cx ? "start" : "end"} className="fill-current text-[10px] text-muted-foreground">
                r max = {rMax}
              </text>
            </svg>
          </div>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              θ = <span className="w-12 font-mono text-foreground">{theta.toFixed(0)}°</span>
              <input
                type="range"
                min={0}
                max={360}
                step={5}
                value={theta}
                onChange={(e) => setTheta(Number(e.target.value))}
                className="h-1.5 flex-1 accent-teal-600"
              />
            </label>
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              r = <span className="w-12 font-mono text-foreground">{r.toFixed(2)}</span>
              <input
                type="range"
                min={0}
                max={rMax}
                step={0.05}
                value={r}
                onChange={(e) => setR(Number(e.target.value))}
                className="h-1.5 flex-1 accent-teal-600"
              />
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex gap-1" role="group" aria-label="zero location">
              {(["E", "N", "W", "S"] as const).map((z) => (
                <button
                  key={z}
                  type="button"
                  aria-pressed={zero === z}
                  onClick={() => setZero(z)}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
                    zero === z
                      ? "border-teal-600 bg-teal-500/20 text-teal-800 dark:text-teal-300"
                      : "bg-muted/40 text-muted-foreground hover:bg-muted",
                  )}
                >
                  zero {z}
                </button>
              ))}
            </div>
            <button
              type="button"
              aria-pressed={direction === -1}
              onClick={() => setDirection((d) => (d === 1 ? -1 : 1))}
              className={cn(
                "rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors",
                direction === -1
                  ? "border-teal-600 bg-teal-500/20 text-teal-800 dark:text-teal-300"
                  : "bg-muted/40 text-muted-foreground hover:bg-muted",
              )}
            >
              {direction === 1 ? "counterclockwise" : "clockwise"}
            </button>
            <label className="flex flex-1 items-center gap-2 text-xs text-muted-foreground">
              offset
              <input
                type="range"
                min={-90}
                max={90}
                step={5}
                value={offset}
                onChange={(e) => setOffset(Number(e.target.value))}
                className="h-1.5 flex-1 accent-teal-600"
              />
              <span className="w-10 font-mono text-foreground">{offset}°</span>
            </label>
          </div>

          {card(
            "The data address",
            `(\u03b8, r) = (${theta.toFixed(0)}\u00b0, ${r.toFixed(2)})`,
            "what you pass to ax.plot on polar axes",
          )}
          {card(
            "The math never rotates",
            `x = r\u00b7cos(\u03b8) = ${cart.x.toFixed(3)}\ny = r\u00b7sin(\u03b8) = ${cart.y.toFixed(3)}`,
            "polarToCartesian \u2014 independent of zero/direction",
          )}
          {card(
            "Where it lands on screen",
            `angle = ${screenAngle.toFixed(1)}\u00b0`,
            "zero + offset + direction \u00b7 \u03b8 \u2014 the rule set_theta_zero_location and set_theta_direction install",
          )}
          <p className="text-xs leading-relaxed text-muted-foreground">
            Rotate the zero location or flip the direction: the grid, the tick labels and the point
            all swing around together \u2014 but the Cartesian readout does not move. Zero location and
            direction change how polar data is <em>displayed</em>, never what it <em>means</em>.
          </p>
        </div>
      </div>
      {caption && (
        <p className="text-sm leading-relaxed text-muted-foreground">
          <InlineText text={caption} />
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// dispatcher
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// image mode — the array-to-picture explorer: a real 2-D array rendered
// cell by cell from extracted colormap stops, with honest pixel
// inspection (row, col, value, data coordinates under the current
// origin and extent), origin switching (row 0 top vs bottom) and the
// nearest/bilinear comparison computed with Agg's own upsampling
// convention (displayCellCenter + bilinearSample — the same numbers
// matplotlib renders).
// ---------------------------------------------------------------------------

const IMAGE_CMAPS = ["viridis", "magma", "Greys", "coolwarm"] as const;

function stopsToRgb(stops: string[], frac: number): [number, number, number] {
  const f = Math.min(Math.max(frac, 0), 1); // the lookup clips; the norm does not
  const idx = f * (stops.length - 1);
  const i0 = Math.min(Math.floor(idx), stops.length - 2);
  const t = idx - i0;
  const hex = (s: string) => [
    parseInt(s.slice(1, 3), 16),
    parseInt(s.slice(3, 5), 16),
    parseInt(s.slice(5, 7), 16),
  ];
  const a = hex(stops[i0]);
  const b = hex(stops[i0 + 1]);
  return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), a[2] + t * (b[2] - a[2])];
}

function ImageMode({
  images,
  initialOrigin,
  initialInterpolation,
  colormapName,
  caption,
  showControls = true,
}: {
  images: Array<{ label: string; data: number[][]; note?: string }>;
  initialOrigin: "upper" | "lower";
  initialInterpolation: "nearest" | "bilinear";
  colormapName: string;
  caption?: string;
  showControls?: boolean;
}) {
  const [which, setWhich] = useState(0);
  const [origin, setOrigin] = useState<"upper" | "lower">(initialOrigin);
  const [interp, setInterp] = useState<"nearest" | "bilinear">(initialInterpolation);
  const [cmapName, setCmapName] = useState<string>(colormapName);
  const [sel, setSel] = useState<{ r: number; c: number } | null>(null);

  const ds = images[which] ?? images[0];
  const data = ds?.data ?? [];
  const nrows = data.length;
  const ncols = nrows > 0 ? data[0].length : 0;
  const vmin = Math.min(...data.flat());
  const vmax = Math.max(...data.flat());
  const stops = COLORMAP_BY_NAME[cmapName]?.stops ?? COLORMAP_BY_NAME["viridis"].stops;

  // the scan is a physical rectangle: extent in metres, matching the
  // lesson's drone survey (6 rows over 6 m, 8 cols over 8 m)
  const extent = { left: 0, right: ncols, bottom: 0, top: nrows };

  // SVG geometry
  const W = 460;
  const H = 340;
  const pad = 12;
  const plotW = W - 2 * pad;
  const plotH = H - 2 * pad;
  const cw = plotW / ncols;
  const ch = plotH / nrows;
  // screen row for array row r: origin upper -> r top-down, lower -> flipped
  const screenRow = (r: number) => (origin === "upper" ? r : nrows - 1 - r);

  const sub = 2; // bilinear upsampling: 2x2 display cells per data cell
  const px = (c: number) => pad + c * cw;
  const py = (r: number) => pad + r * ch;

  const cells: Array<{ r: number; c: number; fill: string }> = [];
  for (let r = 0; r < nrows; r++) {
    for (let c = 0; c < ncols; c++) {
      const sr = screenRow(r);
      if (interp === "nearest") {
        const rgb = stopsToRgb(stops, imageNormValue(data[r][c], vmin, vmax));
        cells.push({ r: sr, c, fill: `rgb(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])})` });
      } else {
        // bilinear: each data cell becomes sub x sub DISPLAY pixels; each
        // display pixel samples the source at Agg's convention position
        const dstW = ncols * sub;
        const dstH = nrows * sub;
        for (let i = 0; i < sub; i++) {
          for (let j = 0; j < sub; j++) {
            const dpx = c * sub + j;
            const dpyScreen = sr * sub + i;
            const { u, v } = displayCellCenter(
              dpx,
              origin === "upper" ? dpyScreen : nrows * sub - 1 - dpyScreen,
              dstW,
              dstH,
              ncols,
              nrows,
            );
            const val = bilinearSample(data, u, v);
            const rgb = stopsToRgb(stops, imageNormValue(val, vmin, vmax));
            cells.push({
              r: sr + i / sub,
              c: c + j / sub,
              fill: `rgb(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(rgb[2])})`,
            });
          }
        }
      }
    }
  }

  const selInfo = sel
    ? {
        ...sel,
        value: data[sel.r][sel.c],
        coords: imageCellDataCoords(extent, origin, nrows, ncols, sel.r, sel.c),
        rgb: stopsToRgb(stops, imageNormValue(data[sel.r][sel.c], vmin, vmax)),
      }
    : null;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <div className="overflow-hidden rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-100 dark:border-neutral-600 dark:bg-neutral-800/60">
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="w-full"
              role="img"
              aria-label={`${nrows} by ${ncols} array displayed with origin ${origin} and ${interp} interpolation`}
            >
              <rect x={pad} y={pad} width={plotW} height={plotH} fill="#fff" stroke="#666" strokeWidth="1.4" />
              {cells.map((cell, i) => (
                <rect
                  key={i}
                  x={px(cell.c)}
                  y={py(cell.r)}
                  width={cw / (interp === "nearest" ? 1 : sub) + 0.5}
                  height={ch / (interp === "nearest" ? 1 : sub) + 0.5}
                  fill={cell.fill}
                />
              ))}
              {sel && (
                <rect
                  x={px(sel.c) - 1}
                  y={py(screenRow(sel.r)) - 1}
                  width={cw + 2}
                  height={ch + 2}
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth="2.5"
                />
              )}
              {/* clicking a cell inspects it */}
              {Array.from({ length: nrows * ncols }, (_, i) => {
                const r = Math.floor(i / ncols);
                const c = i % ncols;
                return (
                  <rect
                    key={`h${i}`}
                    x={px(c)}
                    y={py(screenRow(r))}
                    width={cw}
                    height={ch}
                    fill="transparent"
                    className="cursor-crosshair"
                    onClick={() => setSel({ r, c })}
                  />
                );
              })}
            </svg>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Click any cell to inspect it. The colour is the colormap lookup of
            its value at clim ({vmin.toFixed(1)}, {vmax.toFixed(1)}) — the data
            range, exactly what imshow picks when you pass no vmin/vmax.
          </p>
        </div>
        <div className="space-y-3">
          <div className="rounded-xl border bg-card p-3">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Pixel inspector
            </div>
            {selInfo ? (
              <dl className="space-y-1.5 font-mono text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">array</dt>
                  <dd>
                    data[{selInfo.r}, {selInfo.c}]
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">value</dt>
                  <dd>{selInfo.value.toFixed(2)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">data (x, y)</dt>
                  <dd>
                    ({selInfo.coords.x.toFixed(2)}, {selInfo.coords.y.toFixed(2)})
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">screen</dt>
                  <dd>
                    row {selInfo.r} renders {origin === "upper" ? "near the top" : "near the bottom"}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-muted-foreground">color</dt>
                  <dd className="flex items-center gap-2">
                    <span
                      className="inline-block h-3.5 w-6 rounded-sm border"
                      style={{ backgroundColor: `rgb(${Math.round(selInfo.rgb[0])}, ${Math.round(selInfo.rgb[1])}, ${Math.round(selInfo.rgb[2])})` }}
                    />
                    rgb({Math.round(selInfo.rgb[0])}, {Math.round(selInfo.rgb[1])}, {Math.round(selInfo.rgb[2])})
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">fraction</dt>
                  <dd>{imageNormValue(selInfo.value, vmin, vmax).toFixed(3)}</dd>
                </div>
              </dl>
            ) : (
              <p className="text-xs text-muted-foreground">
                No cell selected — click one in the image. The readout is the
                row, the column, the raw number in the array, and the data
                coordinate its center maps to under the current origin.
              </p>
            )}
          </div>
          {showControls && (
            <div className="space-y-3 rounded-xl border bg-card p-3">
              <div className="flex flex-wrap gap-1.5">
                {(["upper", "lower"] as const).map((o) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => setOrigin(o)}
                    className={cn(
                      "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                      origin === o
                        ? "bg-teal-600 text-white"
                        : "bg-neutral-200 text-neutral-700 hover:bg-neutral-300 dark:bg-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-600",
                    )}
                  >
                    origin=&quot;{o}&quot;
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(["nearest", "bilinear"] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setInterp(k)}
                    className={cn(
                      "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                      interp === k
                        ? "bg-teal-600 text-white"
                        : "bg-neutral-200 text-neutral-700 hover:bg-neutral-300 dark:bg-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-600",
                    )}
                  >
                    {k}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {IMAGE_CMAPS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setCmapName(n)}
                    className={cn(
                      "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                      cmapName === n
                        ? "bg-neutral-800 text-white dark:bg-neutral-200 dark:text-neutral-900"
                        : "bg-neutral-200 text-neutral-700 hover:bg-neutral-300 dark:bg-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-600",
                    )}
                  >
                    {n}
                  </button>
                ))}
              </div>
              {interp === "bilinear" && (
                <p className="text-xs text-muted-foreground">
                  bilinear upsamples 2x2 display pixels per cell: every display
                  pixel takes the weighted mean of its four neighbouring
                  values (Agg&apos;s own convention — the same arithmetic
                  matplotlib renders).
                </p>
              )}
            </div>
          )}
          {images.length > 1 && (
            <div className="flex flex-wrap gap-1.5">
              {images.map((d, i) => (
                <button
                  key={d.label}
                  type="button"
                  onClick={() => {
                    setWhich(i);
                    setSel(null);
                  }}
                  className={cn(
                    "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                    which === i
                      ? "bg-teal-600 text-white"
                      : "bg-neutral-200 text-neutral-700 hover:bg-neutral-300 dark:bg-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-600",
                  )}
                >
                  {d.label}
                </button>
              ))}
            </div>
          )}
          {ds?.note && <p className="text-xs text-muted-foreground">{ds.note}</p>}
        </div>
      </div>
      {caption && <p className="text-sm text-muted-foreground">{caption}</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// rgb mode — the channel explorer: a small RGB image rendered from its
// three channels, each channel toggleable, with an alpha slider that
// composites the image over the page exactly the way a stacked imshow
// layer blends (out = a*top + (1-a)*base). Clicking a pixel reads back
// its (r, g, b) triple and the displayed composite.
// ---------------------------------------------------------------------------

function RgbMode({
  rgbImages,
  initialAlpha,
  caption,
}: {
  rgbImages: Array<{ label: string; data: number[][][]; note?: string }>;
  initialAlpha: number;
  caption?: string;
}) {
  const [which, setWhich] = useState(0);
  const [alpha, setAlpha] = useState(initialAlpha);
  const [onR, setOnR] = useState(true);
  const [onG, setOnG] = useState(true);
  const [onB, setOnB] = useState(true);
  const [sel, setSel] = useState<{ r: number; c: number } | null>(null);

  const ds = rgbImages[which] ?? rgbImages[0];
  const data = ds?.data ?? [];
  const nrows = data.length;
  const ncols = nrows > 0 ? data[0].length : 0;

  const W = 460;
  const H = 300;
  const pad = 12;
  const plotW = W - 2 * pad;
  const plotH = H - 2 * pad;
  const cw = plotW / Math.max(ncols, 1);
  const ch = plotH / Math.max(nrows, 1);

  const white: [number, number, number] = [255, 255, 255];
  const channelOn = (r: boolean, g: boolean, b: boolean) => (c: number[]) =>
    [r ? c[0] : 0, g ? c[1] : 0, b ? c[2] : 0] as [number, number, number];
  const applyChannels = channelOn(onR, onG, onB);

  const cellColor = (c: number[]) => {
    const rgb01 = applyChannels(c);
    const top: [number, number, number] = [
      rgb01[0] * 255,
      rgb01[1] * 255,
      rgb01[2] * 255,
    ];
    const disp = rgbCompositeOver(top, alpha, white);
    return `rgb(${Math.round(disp[0])}, ${Math.round(disp[1])}, ${Math.round(disp[2])})`;
  };

  const selInfo = sel
    ? {
        ...sel,
        rgb: applyChannels(data[sel.r][sel.c]),
        raw: data[sel.r][sel.c],
      }
    : null;

  const channelTiles = (k: 0 | 1 | 2) => (
    <div className="overflow-hidden rounded-lg border border-neutral-300 dark:border-neutral-600">
      <svg viewBox={`0 0 ${plotW} ${plotH}`} className="w-full" role="img" aria-label={`channel ${["R", "G", "B"][k]} of the image`}>
        {Array.from({ length: nrows * ncols }, (_, i) => {
          const r = Math.floor(i / ncols);
          const c = i % ncols;
          const v = Math.round(data[r][c][k] * 255);
          return (
            <rect key={i} x={c * cw} y={r * ch} width={cw + 0.5} height={ch + 0.5} fill={`rgb(${v}, ${v}, ${v})`} />
          );
        })}
      </svg>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <div className="overflow-hidden rounded-xl border-2 border-dashed border-neutral-300 bg-white bg-neutral-100 dark:border-neutral-600 dark:bg-neutral-800/60">
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="w-full"
              role="img"
              aria-label={`${ncols} by ${nrows} RGB image with alpha ${alpha}`}
            >
              <rect x={pad} y={pad} width={plotW} height={plotH} fill="#fff" stroke="#666" strokeWidth="1.4" />
              {Array.from({ length: nrows * ncols }, (_, i) => {
                const r = Math.floor(i / ncols);
                const c = i % ncols;
                return (
                  <rect
                    key={i}
                    x={pad + c * cw}
                    y={pad + r * ch}
                    width={cw + 0.5}
                    height={ch + 0.5}
                    fill={cellColor(data[r][c])}
                    className="cursor-crosshair"
                    onClick={() => setSel({ r, c })}
                  />
                );
              })}
              {sel && (
                <rect
                  x={pad + sel.c * cw - 1}
                  y={pad + sel.r * ch - 1}
                  width={cw + 2}
                  height={ch + 2}
                  fill="none"
                  stroke="#0f172a"
                  strokeWidth="2.5"
                />
              )}
            </svg>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            The paper behind the image is white — exactly what savefig gives
            you. Lowering alpha composites each pixel with that white:
            displayed = a x pixel + (1 - a) x paper.
          </p>
        </div>
        <div className="space-y-3">
          <div className="rounded-xl border bg-card p-3">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Pixel inspector
            </div>
            {selInfo ? (
              <dl className="space-y-1.5 font-mono text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">array</dt>
                  <dd>
                    img[{selInfo.r}, {selInfo.c}]
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">raw (r, g, b)</dt>
                  <dd>({selInfo.raw.map((v) => v.toFixed(2)).join(", ")})</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">channels on</dt>
                  <dd>
                    R{onR ? "+" : "-"} G{onG ? "+" : "-"} B{onB ? "+" : "-"} ={" "}
                    ({selInfo.rgb.map((v) => v.toFixed(2)).join(", ")})
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-muted-foreground">displayed</dt>
                  <dd className="flex items-center gap-2">
                    <span
                      className="inline-block h-3.5 w-6 rounded-sm border"
                      style={{ backgroundColor: cellColor(selInfo.raw) }}
                    />
                    alpha {alpha.toFixed(2)}
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="text-xs text-muted-foreground">
                Click a pixel. RGB data bypasses the colormap and clim entirely
                — what you see is the channel triple itself (zeros where a
                channel is switched off).
              </p>
            )}
          </div>
          <div className="space-y-3 rounded-xl border bg-card p-3">
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              alpha = <span className="w-10 font-mono text-foreground">{alpha.toFixed(2)}</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={alpha}
                onChange={(e) => setAlpha(Number(e.target.value))}
                className="h-1.5 flex-1 accent-teal-600"
              />
            </label>
            <div className="flex flex-wrap gap-1.5">
              {([
                ["R", onR, setOnR],
                ["G", onG, setOnG],
                ["B", onB, setOnB],
              ] as Array<[string, boolean, (v: boolean) => void]>).map(([l, v, set]) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => set(!v)}
                  className={cn(
                    "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                    v
                      ? "bg-teal-600 text-white"
                      : "bg-neutral-200 text-neutral-500 hover:bg-neutral-300 dark:bg-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-600",
                  )}
                >
                  {l} channel {v ? "on" : "off"}
                </button>
              ))}
            </div>
          </div>
          {rgbImages.length > 1 && (
            <div className="flex flex-wrap gap-1.5">
              {rgbImages.map((d, i) => (
                <button
                  key={d.label}
                  type="button"
                  onClick={() => {
                    setWhich(i);
                    setSel(null);
                  }}
                  className={cn(
                    "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                    which === i
                      ? "bg-teal-600 text-white"
                      : "bg-neutral-200 text-neutral-700 hover:bg-neutral-300 dark:bg-neutral-700 dark:text-neutral-200 dark:hover:bg-neutral-600",
                  )}
                >
                  {d.label}
                </button>
              ))}
            </div>
          )}
          {ds?.note && <p className="text-xs text-muted-foreground">{ds.note}</p>}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <p className="mb-1 text-xs font-semibold text-muted-foreground">R channel</p>
          {channelTiles(0)}
        </div>
        <div>
          <p className="mb-1 text-xs font-semibold text-muted-foreground">G channel</p>
          {channelTiles(1)}
        </div>
        <div>
          <p className="mb-1 text-xs font-semibold text-muted-foreground">B channel</p>
          {channelTiles(2)}
        </div>
      </div>
      {caption && <p className="text-sm text-muted-foreground">{caption}</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// dataplot — the data-to-plot explorer: the same numbers as an array, a
// Series and a frame, with the exact x-coordinates, series counts, legend
// labels and grouped-bar geometry pandas would draw (all computed from the
// ported, probe-anchored math — never mocked).
// ---------------------------------------------------------------------------

const TAB10_3 = ["#1f77b4", "#ff7f0e", "#2ca02c", "#d62728"];

function DataplotMode({
  tables,
  initialKind,
  caption,
}: {
  tables: DataTable[];
  initialKind: "line" | "bar";
  caption?: string;
}) {
  const [which, setWhich] = useState(0);
  const [kind, setKind] = useState<"line" | "bar">(initialKind);

  const t = tables[which] ?? tables[0];
  const n = t.values[0]?.length ?? 0;
  const k = t.values.length; // series count (1 for array/series, columns for frames)
  const numericIndex =
    !!t.index && t.index.length === n && t.index.every((v) => typeof v === "number");
  const lineX = dataPlotX(t.index, n); // line: numeric index -> real coords
  const seriesLabels =
    t.kind === "frame" ? (t.columns ?? []) : t.kind === "series" ? [t.label] : [];

  const flatVals = t.values.flat().filter((v): v is number => v !== null);
  const vmin = flatVals.length ? Math.min(...flatVals) : 0;
  const vmax = flatVals.length ? Math.max(...flatVals) : 1;
  const span = vmax > vmin ? vmax - vmin : 1;
  // bars always start at 0 (the bar baseline); lines use padded data margins
  const yLo = kind === "bar" ? Math.min(0, vmin) - 0.08 * span : vmin - 0.08 * span;
  const yHi = vmax + 0.08 * span;

  const W = 470;
  const H = 300;
  const mL = 46;
  const mR = 14;
  const mT = 16;
  const mB = 38;
  const pw = W - mL - mR;
  const ph = H - mT - mB;

  // LINE geometry: x over the numeric-index coords (or positions)
  const lxAbs = lineX.length ? lineX : [0];
  const lxMin = Math.min(...lxAbs);
  const lxMax = Math.max(...lxAbs);
  const xLo = lxMin - 0.05 * (lxMax - lxMin || 1);
  const xHi = lxMax + 0.05 * (lxMax - lxMin || 1);
  const linePx = (x: number) => mL + ((x - xLo) / (xHi - xLo || 1)) * pw;
  const py = (v: number) => mT + ph - ((v - yLo) / (yHi - yLo || 1)) * ph;

  // BAR geometry: positions 0..n-1 (pandas bars are ALWAYS positional, with
  // the index written as tick labels); unit = px per data unit
  const unit = pw / (n + 0.8);
  const groupPx = (i: number) => mL + (i + 0.4) * unit;
  const barLeftPx = (i: number, j: number) => mL + (groupedBarLeft(i, j, k) + 0.4) * unit;
  const barWpx = groupedBarWidth(k) * unit;

  const hasNull = t.values.some((row) => row.some((v) => v === null));
  const nullPositions = Array.from({ length: n }, (_, i) => i).filter((i) =>
    t.values.some((row) => row[i] === null),
  );

  const tickLabels = (t.index ?? []).map((v) => String(v));
  const yTicks = 5;

  const slug = t.label.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
  const callSpelling =
    t.kind === "array"
      ? kind === "bar"
        ? `pd.Series(${slug}).plot(kind="bar")  # wrap the array first`
        : `pd.Series(${slug}).plot()  # wrap the array first`
      : t.kind === "series"
        ? kind === "bar"
          ? `${slug}.plot(kind="bar")`
          : `${slug}.plot()`
        : kind === "bar"
          ? `${slug}.plot.bar()`
          : `${slug}.plot()`;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <div className="overflow-hidden rounded-xl border-2 border-dashed border-neutral-300 bg-white dark:border-neutral-600 dark:bg-neutral-900">
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="w-full"
              role="img"
              aria-label={`${kind} chart of the ${t.label} table`}
            >
              <rect x={mL} y={mT} width={pw} height={ph} fill="none" stroke="#666" strokeWidth="1.2" />
              {Array.from({ length: yTicks }, (_, i) => {
                const v = yLo + ((yHi - yLo) * i) / (yTicks - 1);
                const y = py(v);
                return (
                  <g key={i}>
                    <line x1={mL} x2={mL + pw} y1={y} y2={y} stroke="#d4d4d4" strokeWidth={0.8} />
                    <text x={mL - 6} y={y + 3.5} textAnchor="end" fontSize={10} fill="#666">
                      {Math.abs(v) >= 100 ? v.toFixed(0) : v.toFixed(1)}
                    </text>
                  </g>
                );
              })}

              {kind === "line"
                ? t.values.map((row, j) => {
                    const color = TAB10_3[j % TAB10_3.length];
                    // split at nulls — matplotlib breaks the path there
                    const segs: string[] = [];
                    let cur: string[] = [];
                    row.forEach((v, i) => {
                      if (v === null) {
                        if (cur.length) segs.push(cur.join(" "));
                        cur = [];
                      } else {
                        cur.push(`${linePx(lineX[i]).toFixed(1)},${py(v).toFixed(1)}`);
                      }
                    });
                    if (cur.length) segs.push(cur.join(" "));
                    return (
                      <g key={j}>
                        {segs.map((s, si) => (
                          <polyline key={si} points={s} fill="none" stroke={color} strokeWidth={1.8} />
                        ))}
                        {row.map((v, i) =>
                          v === null ? null : (
                            <circle key={i} cx={linePx(lineX[i])} cy={py(v)} r={3} fill={color} />
                          ),
                        )}
                      </g>
                    );
                  })
                : t.values.map((row, j) => {
                    const color = TAB10_3[j % TAB10_3.length];
                    return (
                      <g key={j}>
                        {row.map((v, i) => {
                          const x = barLeftPx(i, j);
                          if (v === null) {
                            // the trap, made visible: pandas draws height 0.0
                            return (
                              <g key={i}>
                                <rect x={x} y={py(0)} width={barWpx} height={2.5} fill="#dc2626" opacity={0.85} />
                                <text
                                  x={x + barWpx / 2}
                                  y={py(0) - 4}
                                  textAnchor="middle"
                                  fontSize={9}
                                  fill="#dc2626"
                                  fontWeight={700}
                                >
                                  NaN→0
                                </text>
                              </g>
                            );
                          }
                          return (
                            <rect
                              key={i}
                              x={x}
                              y={py(v)}
                              width={barWpx}
                              height={Math.max(0, py(yLo) - py(v))}
                              fill={color}
                            />
                          );
                        })}
                      </g>
                    );
                  })}

              {kind === "line"
                ? tickLabels.length === n
                  ? tickLabels.map((lab, i) => (
                      <text
                        key={i}
                        x={linePx(lineX[i])}
                        y={mT + ph + 14}
                        textAnchor="middle"
                        fontSize={10}
                        fill="#666"
                      >
                        {lab.length > 8 ? lab.slice(0, 7) + "." : lab}
                      </text>
                    ))
                  : null
                : tickLabels.map((lab, i) => (
                    <text
                      key={i}
                      x={groupPx(i)}
                      y={mT + ph + 14}
                      textAnchor="middle"
                      fontSize={10}
                      fill="#666"
                    >
                      {lab.length > 8 ? lab.slice(0, 7) + "." : lab}
                    </text>
                  ))}
            </svg>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {kind === "line"
              ? numericIndex
                ? "Lines use the numeric index as real x-coordinates — the axis starts at the first index value."
                : "A string (or absent) index falls back to positions 0..n-1, with the labels on the ticks."
              : "Bars are always positional: one group per row at 0..n-1, index values written as tick labels — even when the index is numeric."}
            {hasNull && kind === "line" ? " Missing entries break the line (the honest gap)." : ""}
            {hasNull && kind === "bar" ? " Red marks: the missing entries pandas draws as height 0.0 — the bar-zero trap." : ""}
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {tables.map((tb, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setWhich(i)}
                className={cn(
                  "rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                  i === which
                    ? "border-teal-500 bg-teal-50 text-teal-800 dark:border-teal-700 dark:bg-teal-950/50 dark:text-teal-300"
                    : "border-border bg-card hover:border-teal-300",
                )}
              >
                {tb.label}
              </button>
            ))}
          </div>
          <div className="flex gap-1.5">
            {(["line", "bar"] as const).map((kd) => (
              <button
                key={kd}
                type="button"
                onClick={() => setKind(kd)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                  kind === kd
                    ? "border-violet-500 bg-violet-50 text-violet-800 dark:border-violet-700 dark:bg-violet-950/50 dark:text-violet-300"
                    : "border-border bg-card hover:border-violet-300",
                )}
              >
                {kd === "line" ? "kind='line'" : "kind='bar'"}
              </button>
            ))}
          </div>

          <div className="rounded-lg border bg-muted/30 p-3 font-mono text-[11.5px] leading-relaxed">
            <p className="mb-1 font-sans text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              the call you are simulating
            </p>
            <p className="text-teal-700 dark:text-teal-400">{callSpelling}</p>
          </div>

          <div className="space-y-1.5 rounded-lg border bg-muted/30 p-3 font-mono text-[11.5px] leading-relaxed">
            <p className="mb-1 font-sans text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              what matplotlib receives
            </p>
            <p>x (line) : [{lineX.slice(0, 8).join(", ")}{n > 8 ? ", …" : ""}]</p>
            <p>
              x (bar) : positions 0..{Math.max(0, n - 1)} (ticks: {tickLabels.slice(0, 4).join(", ") || "—"}
              {n > 4 ? ", …" : ""})
            </p>
            <p>
              series : {k}
              {seriesLabels.length ? ` (${seriesLabels.join(", ")})` : " (unnamed)"}
            </p>
            <p>legend : {k > 1 ? "automatic — column names" : "none by default"}</p>
            {kind === "bar" && (
              <p>
                geometry: k={k}, width={(0.5 / k).toFixed(4)}, left edges @ group 0:{" "}
                {Array.from({ length: k }, (_, j) => groupedBarLeft(0, j, k).toFixed(4)).join(", ")}
              </p>
            )}
            {hasNull && (
              <p className="text-red-600 dark:text-red-400">
                missing at rows {nullPositions.map((i) => (t.index ? tickLabels[i] : i)).join(", ")} —{" "}
                {kind === "line"
                  ? `${nanSegments(t.values[0])} segment(s) drawn (line breaks honestly)`
                  : "bars read as height 0.0 (indistinguishable from zero)"}
              </p>
            )}
          </div>

          {t.note && (
            <div className="rounded-lg border border-blue-200 bg-blue-50/60 px-3 py-2.5 dark:border-blue-900/60 dark:bg-blue-950/30">
              <p className="text-xs leading-relaxed text-foreground/85">
                <InlineText text={t.note} />
              </p>
            </div>
          )}
        </div>
      </div>

      {caption && (
        <p className="text-[13.5px] leading-relaxed text-foreground/85">
          <InlineText text={caption} />
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// timeseries — the time-series explorer: regular and irregular datasets,
// rolling windows by observation versus by elapsed time, honest gap
// shading, event markers and concise date ticks — every number computed
// from the ported, probe-anchored math (never mocked).
// ---------------------------------------------------------------------------

const TS_RAW_COLOR = "#1f77b4";
const TS_OBS_COLOR = "#ff7f0e";
const TS_TIME_COLOR = "#d62728";

function TimeSeriesMode({
  datasets,
  caption,
}: {
  datasets: TimeSeriesDataset[];
  caption?: string;
}) {
  const [which, setWhich] = useState(0);
  const [roll, setRoll] = useState<"none" | "obs" | "time" | "both">("both");
  const [showGaps, setShowGaps] = useState(true);
  const [showMarks, setShowMarks] = useState(true);
  const [sel, setSel] = useState<number | null>(null);

  const d = datasets[which] ?? datasets[0];
  const xs = d.points.map((p) => tsDateToFloat(p.date));
  const vals = d.points.map((p) => p.value);

  const obsMean = tsRollingObsMean(d.points, 5);
  const obsCount = tsRollingObsCount(d.points, 5);
  const timeMean = tsRollingTimeMean(d.points, 7);
  const timeCount = tsRollingTimeCount(d.points, 7);
  const gapRuns = tsGapRuns(d.points, 1.5);

  const present = vals.filter((v): v is number => v !== null);
  const rollVals = [...obsMean, ...timeMean].filter((v): v is number => v !== null);
  const allVals = [...present, ...rollVals];
  const vMin = allVals.length ? Math.min(...allVals) : 0;
  const vMax = allVals.length ? Math.max(...allVals) : 1;
  const vSpan = vMax > vMin ? vMax - vMin : 1;
  const yLo = vMin - 0.1 * vSpan;
  const yHi = vMax + 0.1 * vSpan;

  const xMin = xs.length ? Math.min(...xs) : 0;
  const xMax = xs.length ? Math.max(...xs) : 1;
  const xSpan = xMax > xMin ? xMax - xMin : 1;
  const xLo = xMin - 0.04 * xSpan;
  const xHi = xMax + 0.04 * xSpan;

  const W = 470;
  const H = 300;
  const mL = 46;
  const mR = 14;
  const mT = 22;
  const mB = 34;
  const pw = W - mL - mR;
  const ph = H - mT - mB;
  const px = (x: number) => mL + ((x - xLo) / (xHi - xLo || 1)) * pw;
  const py = (v: number) => mT + ph - ((v - yLo) / (yHi - yLo || 1)) * ph;

  const ticks = tsConciseTicks(xLo, xHi);
  const nTicks = 5;

  const pickPoint = (evt: React.PointerEvent<SVGSVGElement>) => {
    const rect = evt.currentTarget.getBoundingClientRect();
    const fx = ((evt.clientX - rect.left) / rect.width) * W;
    let best = 0;
    let bestDist = Infinity;
    xs.forEach((x, i) => {
      const dist = Math.abs(px(x) - fx);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    setSel(best);
  };

  const polyline = (ys: Array<number | null>) => {
    const segs: string[][] = [];
    let cur: string[] = [];
    ys.forEach((v, i) => {
      if (v === null) {
        if (cur.length) segs.push(cur);
        cur = [];
      } else {
        cur.push(`${px(xs[i]).toFixed(1)},${py(v).toFixed(1)}`);
      }
    });
    if (cur.length) segs.push(cur);
    return segs;
  };

  const fmt = (v: number | null | undefined, digits = 2) =>
    v === null || v === undefined || Number.isNaN(v) ? "—" : String(Math.round(v * 10 ** digits) / 10 ** digits);

  const selPoint = sel !== null ? d.points[sel] : null;
  const longGap = gapRuns.reduce((acc, r) => Math.max(acc, r[1] - r[0]), 0);
  const callSpelling =
    roll === "obs"
      ? "flow.rolling(5).mean().plot(ax=ax)"
      : roll === "time"
        ? "flow.rolling('7D').mean().plot(ax=ax)"
        : roll === "both"
          ? "flow.rolling(5).mean().plot(ax=ax); flow.rolling('7D').mean().plot(ax=ax)"
          : "flow.plot(ax=ax)";

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <div className="overflow-hidden rounded-xl border-2 border-dashed border-neutral-300 bg-white dark:border-neutral-600 dark:bg-neutral-900">
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="w-full"
              role="img"
              aria-label={`time-series chart of the ${d.label} dataset`}
              onPointerMove={pickPoint}
              onPointerDown={pickPoint}
            >
              {/* gap shading (computed, honest): between consecutive readings > 1.5 days apart */}
              {showGaps &&
                gapRuns.map((r, i) => (
                  <g key={`gap${i}`}>
                    <rect
                      x={px(r[0] + 0.5)}
                      y={mT}
                      width={Math.max(0, px(r[1] - 0.5) - px(r[0] + 0.5))}
                      height={ph}
                      fill="#a3a3a3"
                      opacity={0.16}
                    />
                    <text
                      x={(px(r[0]) + px(r[1])) / 2}
                      y={mT + ph - 8}
                      textAnchor="middle"
                      fontSize={8.5}
                      fill="#737373"
                    >
                      {Math.round(r[1] - r[0])} days, no readings
                    </text>
                  </g>
                ))}

              {/* annotated spans from the dataset */}
              {showMarks &&
                (d.spans ?? []).map((s, i) => {
                  const a = tsDateToFloat(s.from);
                  const b = tsDateToFloat(s.to);
                  return (
                    <g key={`span${i}`}>
                      <rect
                        x={px(a)}
                        y={mT}
                        width={Math.max(0, px(b) - px(a))}
                        height={ph}
                        fill="#f59e0b"
                        opacity={0.18}
                      />
                      <text
                        x={(px(a) + px(b)) / 2}
                        y={mT + 12}
                        textAnchor="middle"
                        fontSize={8.5}
                        fill="#b45309"
                      >
                        {s.label}
                      </text>
                    </g>
                  );
                })}

              <rect x={mL} y={mT} width={pw} height={ph} fill="none" stroke="#666" strokeWidth="1.2" />
              {Array.from({ length: nTicks }, (_, i) => {
                const v = yLo + ((yHi - yLo) * i) / (nTicks - 1);
                const y = py(v);
                return (
                  <g key={`y${i}`}>
                    <line x1={mL} x2={mL + pw} y1={y} y2={y} stroke="#d4d4d4" strokeWidth={0.8} />
                    <text x={mL - 6} y={y + 3.5} textAnchor="end" fontSize={10} fill="#666">
                      {Math.abs(v) >= 100 ? v.toFixed(0) : v.toFixed(1)}
                    </text>
                  </g>
                );
              })}

              {/* concise-style date ticks (computed from the span) */}
              {ticks.map((t, i) => (
                <g key={`x${i}`}>
                  <line x1={px(t.pos)} x2={px(t.pos)} y1={mT + ph} y2={mT + ph + 4} stroke="#666" strokeWidth={0.8} />
                  <text x={px(t.pos)} y={mT + ph + 15} textAnchor="middle" fontSize={9.5} fill="#666">
                    {t.label}
                  </text>
                </g>
              ))}

              {/* event markers */}
              {showMarks &&
                (d.events ?? []).map((e, i) => {
                  const x = px(tsDateToFloat(e.date));
                  return (
                    <g key={`ev${i}`}>
                      <line x1={x} x2={x} y1={mT} y2={mT + ph} stroke="#dc2626" strokeWidth={1.1} strokeDasharray="4 3" />
                      <text x={x} y={mT - 8} textAnchor="middle" fontSize={8.5} fill="#dc2626">
                        {e.label}
                      </text>
                    </g>
                  );
                })}

              {/* raw line: breaks at nulls exactly like matplotlib */}
              {polyline(vals).map((s, i) => (
                <polyline key={`raw${i}`} points={s.join(" ")} fill="none" stroke={TS_RAW_COLOR} strokeWidth={1.7} />
              ))}
              {vals.map((v, i) =>
                v === null ? null : (
                  <circle key={`pt${i}`} cx={px(xs[i])} cy={py(v)} r={2.6} fill={TS_RAW_COLOR} />
                ),
              )}

              {/* rolling means: obs window vs time window */}
              {(roll === "obs" || roll === "both") &&
                polyline(obsMean).map((s, i) => (
                  <polyline key={`obs${i}`} points={s.join(" ")} fill="none" stroke={TS_OBS_COLOR} strokeWidth={2} />
                ))}
              {(roll === "time" || roll === "both") &&
                polyline(timeMean).map((s, i) => (
                  <polyline key={`tim${i}`} points={s.join(" ")} fill="none" stroke={TS_TIME_COLOR} strokeWidth={2} />
                ))}

              {/* selected point readout ring */}
              {sel !== null && vals[sel] !== null && (
                <circle cx={px(xs[sel])} cy={py(vals[sel] as number)} r={5.5} fill="none" stroke="#111" strokeWidth={1.4} />
              )}

              {/* legend */}
              <g transform={`translate(${mL + 8}, ${mT + 12})`}>
                <circle cx={0} cy={-3} r={3} fill={TS_RAW_COLOR} />
                <text x={7} y={0} fontSize={9} fill="#444">raw</text>
                {(roll === "obs" || roll === "both") && (
                  <>
                    <line x1={44} x2={62} y1={-3} y2={-3} stroke={TS_OBS_COLOR} strokeWidth={2} />
                    <text x={66} y={0} fontSize={9} fill="#444">5-obs mean</text>
                  </>
                )}
                {(roll === "time" || roll === "both") && (
                  <>
                    <line x1={128} x2={146} y1={-3} y2={-3} stroke={TS_TIME_COLOR} strokeWidth={2} />
                    <text x={150} y={0} fontSize={9} fill="#444">7-day mean</text>
                  </>
                )}
              </g>
            </svg>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Hover or tap the chart to inspect a reading — the readout panel shows both rolling
            values and their window counts at that date. Grey bands are computed gaps (readings
            more than 1.5 days apart); amber bands are annotated spans from the dataset.
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {datasets.map((ds, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setWhich(i);
                  setSel(null);
                }}
                className={cn(
                  "rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                  i === which
                    ? "border-teal-500 bg-teal-50 text-teal-800 dark:border-teal-700 dark:bg-teal-950/50 dark:text-teal-300"
                    : "border-border bg-card hover:border-teal-300",
                )}
              >
                {ds.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(["none", "obs", "time", "both"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setRoll(m)}
                className={cn(
                  "rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                  roll === m
                    ? "border-violet-500 bg-violet-50 text-violet-800 dark:border-violet-700 dark:bg-violet-950/50 dark:text-violet-300"
                    : "border-border bg-card hover:border-violet-300",
                )}
              >
                {m === "none" ? "raw only" : m === "obs" ? "rolling(5)" : m === "time" ? "rolling('7D')" : "both windows"}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setShowGaps((v) => !v)}
              className={cn(
                "rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                showGaps
                  ? "border-neutral-500 bg-neutral-100 text-neutral-800 dark:border-neutral-400 dark:bg-neutral-800 dark:text-neutral-200"
                  : "border-border bg-card hover:border-neutral-400",
              )}
            >
              gap shading {showGaps ? "on" : "off"}
            </button>
            <button
              type="button"
              onClick={() => setShowMarks((v) => !v)}
              className={cn(
                "rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                showMarks
                  ? "border-red-500 bg-red-50 text-red-800 dark:border-red-700 dark:bg-red-950/50 dark:text-red-300"
                  : "border-border bg-card hover:border-red-300",
              )}
            >
              events {showMarks ? "on" : "off"}
            </button>
          </div>

          <div className="rounded-lg border bg-muted/30 p-3 font-mono text-[11.5px] leading-relaxed">
            <p className="mb-1 font-sans text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              the call you are simulating
            </p>
            <p className="text-teal-700 dark:text-teal-400">{callSpelling}</p>
          </div>

          <div className="space-y-1.5 rounded-lg border bg-muted/30 p-3 font-mono text-[11.5px] leading-relaxed">
            <p className="mb-1 font-sans text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              dataset facts (computed)
            </p>
            <p>readings : {d.points.length}</p>
            <p>span     : {Math.round(xSpan * 10) / 10} days</p>
            <p>gaps     : {gapRuns.length}{longGap > 0 ? ` (longest ${Math.round(longGap)} days)` : " (regular)"}</p>
            <p>missing  : {d.points.filter((p) => p.value === null).length}</p>
          </div>

          <div className="space-y-1.5 rounded-lg border bg-muted/30 p-3 font-mono text-[11.5px] leading-relaxed">
            <p className="mb-1 font-sans text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              at the selected reading
            </p>
            {selPoint ? (
              <>
                <p>date      : {selPoint.date.replace("T", " ")}</p>
                <p>value     : {selPoint.value === null ? "NaN (missing)" : fmt(selPoint.value)}</p>
                <p>
                  obs mean  : <span style={{ color: TS_OBS_COLOR }}>{fmt(obsMean[sel ?? 0])}</span>{" "}
                  (n={obsCount[sel ?? 0] ?? "—"})
                </p>
                <p>
                  time mean : <span style={{ color: TS_TIME_COLOR }}>{fmt(timeMean[sel ?? 0])}</span>{" "}
                  (n={timeCount[sel ?? 0]})
                </p>
              </>
            ) : (
              <p className="text-muted-foreground">hover or tap a point on the chart…</p>
            )}
          </div>

          {d.note && (
            <div className="rounded-lg border border-blue-200 bg-blue-50/60 px-3 py-2.5 dark:border-blue-900/60 dark:bg-blue-950/30">
              <p className="text-xs leading-relaxed text-foreground/85">
                <InlineText text={d.note} />
              </p>
            </div>
          )}
        </div>
      </div>

      {caption && (
        <p className="text-[13.5px] leading-relaxed text-foreground/85">
          <InlineText text={caption} />
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// threed — the 3D projection explorer (an exact port of get_proj)
// ---------------------------------------------------------------------------

const THREED_ASPECT_PRESETS = [
  { key: "default", label: "default 4:4:3", aspect: null as [number, number, number] | null, note: "matplotlib's default box" },
  { key: "unit", label: "unit 1:1:1", aspect: [1, 1, 1] as [number, number, number], note: "a cube" },
  { key: "equal", label: "equal to data", aspect: null as [number, number, number] | null, note: "the data's own ranges" },
  { key: "tall", label: "tall 1:1:3", aspect: [1, 1, 3] as [number, number, number], note: "the exaggeration" },
] as const;

type ThreedAspectKey = (typeof THREED_ASPECT_PRESETS)[number]["key"];

function ThreedMode({ scenes, caption }: { scenes: ThreeDScene[]; caption?: string }) {
  const [which, setWhich] = useState(0);
  const [elev, setElev] = useState(30);
  const [azim, setAzim] = useState(-60);
  const [roll, setRoll] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [aspectKey, setAspectKey] = useState<ThreedAspectKey>("default");
  const [projType, setProjType] = useState<"persp" | "ortho">("persp");
  const [depthshade, setDepthshade] = useState(true);
  const [showSurface, setShowSurface] = useState(true);
  const [showWire, setShowWire] = useState(true);
  const [showSensors, setShowSensors] = useState(true);
  const [show2D, setShow2D] = useState(true);
  const [probe, setProbe] = useState(0);

  const scene = scenes[which] ?? scenes[0];
  const { limits, terrain, sensors } = scene;

  const equalAspect: [number, number, number] = [
    limits.xmax - limits.xmin,
    limits.ymax - limits.ymin,
    limits.zmax - limits.zmin,
  ];
  const preset = THREED_ASPECT_PRESETS.find((p) => p.key === aspectKey) ?? THREED_ASPECT_PRESETS[0];
  const aspectInput: [number, number, number] | null =
    aspectKey === "equal" ? equalAspect : preset.aspect;
  const boxAspect = mpl3dBoxAspect(aspectInput, zoom);
  const M = mpl3dProjMatrix({ limits, boxAspect, elev, azim, roll, projType });
  const eye = mpl3dEyePosition(boxAspect, elev, azim);

  // project a data point to screen fractions inside the square stage
  const project = (x: number, y: number, z: number) => {
    const p = mpl3dProject(M, x, y, z);
    const f = mpl3dNdcToFrac(p.ndcX, p.ndcY);
    return { fx: f[0], fy: f[1], vzs: p.vzs };
  };

  // ---- the box (12 edges of the limits cube)
  const c000 = [limits.xmin, limits.ymin, limits.zmin];
  const c100 = [limits.xmax, limits.ymin, limits.zmin];
  const c110 = [limits.xmax, limits.ymax, limits.zmin];
  const c010 = [limits.xmin, limits.ymax, limits.zmin];
  const c001 = [limits.xmin, limits.ymin, limits.zmax];
  const c101 = [limits.xmax, limits.ymin, limits.zmax];
  const c111 = [limits.xmax, limits.ymax, limits.zmax];
  const c011 = [limits.xmin, limits.ymax, limits.zmax];
  const boxEdges: Array<[number[], number[]]> = [
    [c000, c100], [c100, c110], [c110, c010], [c010, c000],
    [c001, c101], [c101, c111], [c111, c011], [c011, c001],
    [c000, c001], [c100, c101], [c110, c111], [c010, c011],
  ];

  // ---- terrain quads + wire lines
  const zFlat = terrain.z.flat();
  const zLo = Math.min(...zFlat);
  const zHi = Math.max(...zFlat);
  const viridis = COLORMAP_BY_NAME["viridis"].stops;
  const quads: Array<{ pts: string; depth: number; fill: string }> = [];
  for (let i = 0; i < terrain.y.length - 1; i++) {
    for (let j = 0; j < terrain.x.length - 1; j++) {
      const corners: Array<[number, number, number]> = [
        [terrain.x[j], terrain.y[i], terrain.z[i][j]],
        [terrain.x[j + 1], terrain.y[i], terrain.z[i][j + 1]],
        [terrain.x[j + 1], terrain.y[i + 1], terrain.z[i + 1][j + 1]],
        [terrain.x[j], terrain.y[i + 1], terrain.z[i + 1][j]],
      ];
      const pr = corners.map(([a, b, c]) => project(a, b, c));
      const meanDepth = pr.reduce((s, p) => s + p.vzs, 0) / pr.length;
      const meanZ = corners.reduce((s, c) => s + c[2], 0) / 4;
      const t = zHi > zLo ? (meanZ - zLo) / (zHi - zLo) : 0.5;
      quads.push({
        pts: pr.map((p) => `${p.fx.toFixed(4)},${(1 - p.fy).toFixed(4)}`).join(" "),
        depth: meanDepth,
        fill: sampleColormap(viridis, t),
      });
    }
  }
  quads.sort((a, b) => b.depth - a.depth); // farthest first (zsort 'average')

  const wirePaths: string[] = [];
  for (let i = 0; i < terrain.y.length; i++) {
    const pts: string[] = [];
    for (let j = 0; j < terrain.x.length; j++) {
      const p = project(terrain.x[j], terrain.y[i], terrain.z[i][j]);
      pts.push(`${p.fx.toFixed(4)},${(1 - p.fy).toFixed(4)}`);
    }
    wirePaths.push(pts.join(" "));
  }
  for (let j = 0; j < terrain.x.length; j++) {
    const pts: string[] = [];
    for (let i = 0; i < terrain.y.length; i++) {
      const p = project(terrain.x[j], terrain.y[i], terrain.z[i][j]);
      pts.push(`${p.fx.toFixed(4)},${(1 - p.fy).toFixed(4)}`);
    }
    wirePaths.push(pts.join(" "));
  }

  // ---- sensors: exact port projections, depth-sorted like matplotlib
  const sensorPr = sensors.map((s) => project(s.x, s.y, s.z));
  const vzs = sensorPr.map((p) => p.vzs);
  const alphas = mpl3dDepthAlphas(vzs);
  const order = mpl3dSortOrder(vzs);
  const vals = sensors.map((s) => s.value ?? 0);
  const vLo = Math.min(...vals);
  const vHi = Math.max(...vals);
  const sensorColor = (i: number) =>
    sampleColormap(viridis, vHi > vLo ? (vals[i] - vLo) / (vHi - vLo) : 0.5);

  const probePr = sensorPr[probe] ?? sensorPr[0];

  // axis label anchors: midpoints of three floor/vertical edges
  const xMid = project((limits.xmin + limits.xmax) / 2, limits.ymin, limits.zmin);
  const yMid = project(limits.xmin, (limits.ymin + limits.ymax) / 2, limits.zmin);
  const zMid = project(limits.xmin, limits.ymin, (limits.zmin + limits.zmax) / 2);

  // the 2D companion: east-north, equal data ranges, nothing hidden
  const mapXY = (x: number, y: number, S: number) => {
    const mx = 26 + ((x - limits.xmin) / (limits.xmax - limits.xmin)) * (S - 52);
    const my = S - 26 - ((y - limits.ymin) / (limits.ymax - limits.ymin)) * (S - 52);
    return [mx, my] as const;
  };

  const S = 340; // square stage, like matplotlib's own 3D panel
  const sliderCls =
    "h-1.5 w-full cursor-pointer appearance-none rounded-full bg-neutral-200 dark:bg-neutral-700 accent-teal-600";

  const callLines = [
    `ax.view_init(elev=${elev}, azim=${azim}, roll=${roll})`,
    `ax.set_box_aspect((${aspectKey === "equal" ? "8, 8, 1.4" : (aspectInput ?? [4, 4, 3]).join(", ")}))  # ratios, stored normalized`,
    `ax.set_proj_type("${projType}")`,
  ];

  return (
    <figure className="my-6 overflow-hidden rounded-xl border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/40 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800 dark:bg-teal-950 dark:text-teal-300">
            interactive
          </span>
          <span className="text-sm font-semibold">3D Projection Explorer</span>
        </div>
        <span className="font-mono text-[11px] text-muted-foreground">
          exact port of Axes3D.get_proj() · verified 1e-9 vs the Python build
        </span>
      </div>

      <div className="grid gap-0 lg:grid-cols-[auto_1fr]">
        {/* stage: the 3D view (always square) and its 2D companion */}
        <div className="flex flex-wrap items-start gap-4 border-b p-4 lg:border-b-0 lg:border-r">
          <svg
            viewBox={`-0.05 -0.05 1.1 1.1`}
            width={S}
            height={S}
            className="rounded-lg border bg-white dark:bg-neutral-900"
            role="img"
            aria-label="3D projection of the synthetic valley and stations"
          >
            {/* box edges */}
            {boxEdges.map(([a, b], i) => {
              const pa = project(a[0], a[1], a[2]);
              const pb = project(b[0], b[1], b[2]);
              return (
                <line
                  key={`e${i}`}
                  x1={pa.fx}
                  y1={1 - pa.fy}
                  x2={pb.fx}
                  y2={1 - pb.fy}
                  stroke="currentColor"
                  className="text-neutral-400 dark:text-neutral-600"
                  strokeWidth={0.004}
                />
              );
            })}

            {/* surface quads, farthest first (zsort 'average') */}
            {showSurface &&
              quads.map((q, i) => (
                <polygon key={`q${i}`} points={q.pts} fill={q.fill} fillOpacity={0.72} stroke="none" />
              ))}

            {/* wireframe lattice */}
            {showWire &&
              wirePaths.map((pts, i) => (
                <polyline
                  key={`w${i}`}
                  points={pts}
                  fill="none"
                  stroke="currentColor"
                  className="text-neutral-500 dark:text-neutral-500"
                  strokeWidth={0.0025}
                  strokeOpacity={0.55}
                />
              ))}

            {/* sensors in matplotlib's back-to-front order */}
            {showSensors &&
              order.map((si) => (
                <g key={`s${si}`}>
                  {si === probe && (
                    <circle
                      cx={sensorPr[si].fx}
                      cy={1 - sensorPr[si].fy}
                      r={0.036}
                      fill="none"
                      stroke="#b91c1c"
                      strokeWidth={0.005}
                    />
                  )}
                  <circle
                    cx={sensorPr[si].fx}
                    cy={1 - sensorPr[si].fy}
                    r={0.022}
                    fill={sensorColor(si)}
                    fillOpacity={depthshade ? alphas[si] : 1}
                    stroke="#1c1917"
                    strokeWidth={0.003}
                    onClick={() => setProbe(si)}
                    className="cursor-pointer"
                  />
                </g>
              ))}

            {/* axis labels */}
            <text x={xMid.fx} y={1 - xMid.fy + 0.04} textAnchor="middle" fontSize={0.032} fill="#52525b">
              east
            </text>
            <text x={yMid.fx - 0.02} y={1 - yMid.fy + 0.045} textAnchor="end" fontSize={0.032} fill="#52525b">
              north
            </text>
            <text x={zMid.fx - 0.015} y={1 - zMid.fy} textAnchor="end" fontSize={0.032} fill="#52525b">
              elevation
            </text>
          </svg>

          {/* 2D companion: the map that hides nothing */}
          {show2D && (
            <div className="space-y-1">
              <p className="text-center text-[11px] font-semibold text-muted-foreground">
                2D companion (east-north): nothing hidden
              </p>
              <svg
                viewBox={`0 0 220 220`}
                width={220}
                height={220}
                className="rounded-lg border bg-white dark:bg-neutral-900"
                role="img"
                aria-label="flat east-north map of the stations"
              >
                <rect x={26} y={26} width={168} height={168} fill="none" stroke="#a3a3a3" strokeWidth={1} />
                {[0, 2, 4, 6, 8].map((v) => {
                  const [mx] = mapXY(v, limits.ymin, 220);
                  const [, my] = mapXY(limits.xmin, v, 220);
                  return (
                    <g key={`g${v}`}>
                      <line x1={mx} x2={mx} y1={26} y2={194} stroke="#e5e5e5" strokeWidth={0.8} />
                      <line x1={26} x2={194} y1={my} y2={my} stroke="#e5e5e5" strokeWidth={0.8} />
                      <text x={mx} y={208} textAnchor="middle" fontSize={9} fill="#737373">
                        {v}
                      </text>
                      <text x={16} y={my + 3} textAnchor="end" fontSize={9} fill="#737373">
                        {v}
                      </text>
                    </g>
                  );
                })}
                {sensors.map((s, i) => {
                  const [mx, my] = mapXY(s.x, s.y, 220);
                  return (
                    <g key={`m${i}`}>
                      {i === probe && (
                        <circle cx={mx} cy={my} r={10} fill="none" stroke="#b91c1c" strokeWidth={1.6} />
                      )}
                      <circle
                        cx={mx}
                        cy={my}
                        r={6.5}
                        fill={sensorColor(i)}
                        stroke="#1c1917"
                        strokeWidth={0.9}
                        onClick={() => setProbe(i)}
                        className="cursor-pointer"
                      />
                    </g>
                  );
                })}
              </svg>
              <p className="text-center text-[10.5px] text-muted-foreground">
                click any marker to probe it · same colors, exact positions
              </p>
            </div>
          )}
        </div>

        {/* controls + readouts */}
        <div className="space-y-4 p-4">
          {scenes.length > 1 && (
            <div className="flex flex-wrap gap-1.5">
              {scenes.map((sc, i) => (
                <button
                  key={sc.label}
                  type="button"
                  onClick={() => setWhich(i)}
                  className={cn(
                    "rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                    i === which
                      ? "border-teal-500 bg-teal-50 text-teal-800 dark:border-teal-400 dark:bg-teal-950/60 dark:text-teal-300"
                      : "border-border bg-card hover:border-teal-300",
                  )}
                >
                  {sc.label}
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-2 gap-x-4 gap-y-3">
            <label className="space-y-1.5">
              <span className="flex justify-between text-xs font-medium">
                <span>elevation</span>
                <span className="font-mono text-muted-foreground">{elev}&deg;</span>
              </span>
              <input
                type="range" min={-90} max={90} step={5} value={elev}
                onChange={(e) => setElev(Number(e.target.value))} className={sliderCls}
              />
            </label>
            <label className="space-y-1.5">
              <span className="flex justify-between text-xs font-medium">
                <span>azimuth</span>
                <span className="font-mono text-muted-foreground">{azim}&deg;</span>
              </span>
              <input
                type="range" min={-180} max={180} step={5} value={azim}
                onChange={(e) => setAzim(Number(e.target.value))} className={sliderCls}
              />
            </label>
            <label className="space-y-1.5">
              <span className="flex justify-between text-xs font-medium">
                <span>roll</span>
                <span className="font-mono text-muted-foreground">{roll}&deg;</span>
              </span>
              <input
                type="range" min={-90} max={90} step={5} value={roll}
                onChange={(e) => setRoll(Number(e.target.value))} className={sliderCls}
              />
            </label>
            <label className="space-y-1.5">
              <span className="flex justify-between text-xs font-medium">
                <span>zoom</span>
                <span className="font-mono text-muted-foreground">{zoom.toFixed(1)}</span>
              </span>
              <input
                type="range" min={0.6} max={1.8} step={0.1} value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))} className={sliderCls}
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {THREED_ASPECT_PRESETS.map((p) => (
              <button
                key={p.key}
                type="button"
                title={p.note}
                onClick={() => setAspectKey(p.key)}
                className={cn(
                  "rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                  aspectKey === p.key
                    ? "border-neutral-500 bg-neutral-100 text-neutral-800 dark:border-neutral-400 dark:bg-neutral-800 dark:text-neutral-200"
                    : "border-border bg-card hover:border-neutral-400",
                )}
              >
                box {p.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setProjType(projType === "persp" ? "ortho" : "persp")}
              className={cn(
                "rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                projType === "ortho"
                  ? "border-indigo-500 bg-indigo-50 text-indigo-800 dark:border-indigo-400 dark:bg-indigo-950/60 dark:text-indigo-300"
                  : "border-border bg-card hover:border-indigo-300",
              )}
            >
              lens: {projType === "persp" ? "perspective" : "orthographic"}
            </button>
            <button
              type="button"
              onClick={() => setDepthshade((v) => !v)}
              className={cn(
                "rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                depthshade
                  ? "border-amber-500 bg-amber-50 text-amber-800 dark:border-amber-400 dark:bg-amber-950/50 dark:text-amber-300"
                  : "border-border bg-card hover:border-amber-300",
              )}
            >
              depthshade {depthshade ? "on" : "off"}
            </button>
            {[
              ["surface", showSurface, setShowSurface] as const,
              ["lattice", showWire, setShowWire] as const,
              ["stations", showSensors, setShowSensors] as const,
              ["2D map", show2D, setShow2D] as const,
            ].map(([label, on, set]) => (
              <button
                key={label}
                type="button"
                onClick={() => set(!on)}
                className={cn(
                  "rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                  on
                    ? "border-teal-500 bg-teal-50 text-teal-800 dark:border-teal-400 dark:bg-teal-950/60 dark:text-teal-300"
                    : "border-border bg-card hover:border-teal-300",
                )}
              >
                {label} {on ? "on" : "off"}
              </button>
            ))}
          </div>

          <div className="rounded-lg border bg-muted/30 p-3 font-mono text-[11.5px] leading-relaxed">
            <p className="mb-1 font-sans text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              the calls you are simulating
            </p>
            {callLines.map((l, i) => (
              <p key={i} className="text-teal-700 dark:text-teal-400">
                {l}
              </p>
            ))}
          </div>

          <div className="space-y-1.5 rounded-lg border bg-muted/30 p-3 font-mono text-[11.5px] leading-relaxed">
            <p className="mb-1 font-sans text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              projection facts (computed, matplotlib-exact)
            </p>
            <p>eye        : [{eye.map((v) => v.toFixed(2)).join(", ")}]</p>
            <p>M row 0    : [{M[0].map((v) => v.toFixed(4)).join(", ")}]</p>
            <p>M row 3    : [{M[3].map((v) => v.toFixed(4)).join(", ")}]</p>
            <p>
              probe S{probe + 1} NDC : [{probePr.fx >= 0 ? " " : ""}
              {(probePr.fx * 0.185 - 0.095).toFixed(4)}, {(probePr.fy * 0.185 - 0.095).toFixed(4)}]
            </p>
            <p>view fract : [{probePr.fx.toFixed(3)}, {probePr.fy.toFixed(3)}]</p>
            <p>depth      : {probePr.vzs.toFixed(4)} (larger = farther)</p>
            <p>
              draw order : [{order.map((i) => `S${i + 1}`).join(", ")}] back to front
            </p>
            <p>alphas     : [{alphas.map((a) => a.toFixed(2)).join(", ")}]</p>
          </div>

          <p className="text-[11.5px] leading-relaxed text-muted-foreground">
            {scene.note} The stage is square because a 3D panel always is; the box aspect controls
            the scene&apos;s proportions. Every number above comes from the same matrices the
            Python build computes — move a slider and watch the eye, M, the probe and the draw
            order recompute.
          </p>
        </div>
      </div>

      {caption && (
        <figcaption className="border-t bg-muted/30 px-4 py-2.5 text-[12.5px] leading-relaxed text-muted-foreground">
          <InlineText text={caption} />
        </figcaption>
      )}
    </figure>
  );
}

export function PlotViz({ block }: { block: PlotVizBlock }) {

  switch (block.mode) {
    case "anatomy":
      return <AnatomyMode caption={block.caption} />;
    case "subplots":
      return block.presets && block.presets.length > 0 ? (
        <SubplotsMode presets={block.presets} caption={block.caption} />
      ) : null;
    case "scale":
      return block.dataRange ? <ScaleMode dataRange={block.dataRange} caption={block.caption} /> : null;
    case "colormap":
      return block.colormapNames && block.colormapNames.length > 0 ? (
        <ColormapMode names={block.colormapNames} caption={block.caption} />
      ) : null;
    case "colorblind":
      return block.palettes && block.palettes.length > 0 ? (
        <ColorblindMode palettes={block.palettes} caption={block.caption} />
      ) : null;
    case "coordinates":
      return block.point && block.limits ? (
        <CoordinatesMode point={block.point} limits={block.limits} caption={block.caption} />
      ) : null;
    case "norm":
      return block.dataRange && block.colormapNames && block.colormapNames.length > 0 ? (
        <NormMode
          names={block.colormapNames}
          dataRange={block.dataRange}
          center={block.center}
          caption={block.caption}
        />
      ) : null;
    case "layout":
      return block.patterns && block.patterns.length > 0 ? (
        <LayoutMode patterns={block.patterns} caption={block.caption} />
      ) : null;
    case "boxplot":
      return block.datasets && block.datasets.length > 0 ? (
        <BoxplotMode datasets={block.datasets} whiskerK={block.whiskerK} caption={block.caption} />
      ) : null;
    case "hexbin":
      return block.points && block.extent ? (
        <HexbinMode
          points={block.points}
          extent={block.extent}
          initialGridsize={block.gridsize ?? 5}
          caption={block.caption}
        />
      ) : null;
    case "contour":
      return (
        <ContourMode
          initialSurface={block.surface ?? "peaks"}
          initialLevel={block.level ?? 0.8}
          levelRange={block.levelRange ?? { lo: 0, hi: 1.6 }}
          caption={block.caption}
        />
      );
    case "vectorfield":
      return (
        <VectorFieldMode
          initialField={block.field ?? "rotation"}
          probe={block.probe ?? { x: 1.0, y: 0.4 }}
          caption={block.caption}
        />
      );
    case "polar":
      return block.polar ? (
        <PolarMode
          polar={block.polar}
          zeroLocation={block.zeroLocation ?? "E"}
          direction={block.direction ?? 1}
          caption={block.caption}
        />
      ) : null;
    case "image":
      return block.images && block.images.length > 0 ? (
        <ImageMode
          images={block.images}
          initialOrigin={block.imageOrigin ?? "upper"}
          initialInterpolation={block.imageInterpolation ?? "nearest"}
          colormapName={block.imageColormap ?? "viridis"}
          caption={block.caption}
        />
      ) : null;
    case "rgb":
      return block.rgbImages && block.rgbImages.length > 0 ? (
        <RgbMode
          rgbImages={block.rgbImages}
          initialAlpha={block.rgbAlpha ?? 1}
          caption={block.caption}
        />
      ) : null;
    case "dataplot":
      return block.dataTables && block.dataTables.length > 0 ? (
        <DataplotMode
          tables={block.dataTables}
          initialKind={block.dataPlotKind ?? "line"}
          caption={block.caption}
        />
      ) : null;
    case "timeseries":
      return block.timeSeries && block.timeSeries.length > 0 ? (
        <TimeSeriesMode datasets={block.timeSeries} caption={block.caption} />
      ) : null;
    case "threed":
      return block.threed && block.threed.length > 0 ? (
        <ThreedMode scenes={block.threed} caption={block.caption} />
      ) : null;
    default:
      return null;
  }
}
