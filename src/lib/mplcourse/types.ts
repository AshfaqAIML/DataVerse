/**
 * Matplotlib course content model — the contract for
 * "Matplotlib: The Complete Course".
 *
 * Builds on the proven course content model (src/lib/course/types.ts) and
 * extends it with three matplotlib-specific block kinds:
 *
 *   1. `plotDoc` — a complete reference card for ONE plotting call:
 *      purpose, signature, parameters, returns, a runnable example with
 *      its verified output, common mistakes, related calls and practical
 *      applications. Every card is machine-checked by
 *      scripts/verify-mpl-outputs.ts against the pinned build
 *      (matplotlib 3.8.4, numpy 2.0.2, Python 3.12).
 *   2. `plotDemo` — a rendered-figure demo: short self-contained code that
 *      creates at least one figure. In the lesson it runs on the real
 *      in-browser engine (Pyodide + vendored matplotlib 3.8.4) and shows
 *      the actual figure; server-side, the verifier proves the code runs
 *      headless and really constructs figures. `figureNote` tells the
 *      learner exactly what to look at.
 *   3. `plotViz` — an interactive STRUCTURE visualization (figure anatomy,
 *      subplot grids, axis scales, colormaps, colorblind safety, coordinate
 *      systems) rendered by src/components/mpl/PlotViz.tsx. These teach the
 *      object model, not rendered pixels — the math shown is computed from
 *      real extracted data (colormaps.generated.ts) and unit-tested.
 *
 * Everything else (text, code, tryIt, visual, table, callout, steps) is
 * reused from the base model, so lessons keep the same teaching rhythm as
 * the Python and NumPy courses.
 *
 * Authoring rules enforced by the verifier:
 *   - NEVER call plt.show() in course code (headless no-op; the browser
 *     renders via savefig). Teach plt.show() in prose only.
 *   - tryIt code may import only matplotlib, numpy, pandas, math, io,
 *     datetime, random, statistics, itertools, functools, collections,
 *     string — it also runs in the browser sandbox (no files, no input()).
 *   - Every claimed output is produced by actually running the code with
 *     the pinned build; outputs are written as "AUTOFILL" and filled by
 *     `verify-mpl-outputs.ts --fix`.
 */
import type {
  Block,
  CodeLanguage,
  Course,
  Difficulty,
  Exercise,
  Lesson,
  LessonKind,
  MiniProject,
  MistakeEntry,
  Part,
  QuizOption,
  QuizQuestion,
  TermEntry,
} from "@/lib/course/types";

export type {
  Block,
  CodeLanguage,
  Course,
  Difficulty,
  Exercise,
  Lesson,
  LessonKind,
  MiniProject,
  MistakeEntry,
  Part,
  QuizOption,
  QuizQuestion,
  TermEntry,
};

// ---------------------------------------------------------------------------
// plotDoc — the per-call reference card
// ---------------------------------------------------------------------------

export interface PlotParam {
  /** Parameter name as it appears in the signature. */
  name: string;
  /** The kind of value it accepts, e.g. "float", "array-like", "str". */
  type: string;
  /** true if positional/required. */
  required?: boolean;
  /** What it does, in plain English (inline markdown allowed). */
  description: string;
  /** An example literal, e.g. "3" or "marker='o'". */
  example?: string;
}

export interface PlotMistake {
  mistake: string;
  why: string;
  fix: string;
}

export interface RelatedCall {
  /** e.g. "ax.scatter" */
  name: string;
  /** One line: how it differs / when to prefer it. */
  relation: string;
}

export interface PlotDocBlock {
  kind: "plotDoc";
  /** Full call name, e.g. "plt.subplots", "ax.plot", "fig.savefig". */
  name: string;
  /** One-sentence plain-English purpose (shown under the title). */
  purpose: string;
  /** The syntax line — the REAL signature from matplotlib 3.8.4. */
  signature: string;
  /** The longer "why this call exists" paragraph. */
  purposeDetail?: string;
  /** Parameters, in signature order. */
  params: PlotParam[];
  /** What comes back. */
  returns: { type: string; description: string };
  /** A runnable example (imports included; headless-safe; no plt.show()). */
  example: string;
  /** REAL output of running the example (verified by the build script). */
  exampleOutput?: string;
  /** If the example deliberately crashes: the exact final error line. */
  exampleExpectError?: string;
  /** 1-3 common beginner mistakes specific to this call. */
  commonMistakes: PlotMistake[];
  /** Related calls and when to prefer them. */
  related: RelatedCall[];
  /** Where this shows up in real charting work. */
  applications: string[];
  /** Optional footnote (version differences, history, performance). */
  notes?: string;
}

// ---------------------------------------------------------------------------
// plotDemo — a rendered figure, produced by real code
// ---------------------------------------------------------------------------

export interface PlotDemoBlock {
  kind: "plotDemo";
  title: string;
  /**
   * Short (10-25 line) self-contained code that creates AT LEAST one
   * figure. Runs headless in the verifier (agg backend forced) and on the
   * in-browser Pyodide engine. Never calls plt.show(); may print 1-4
   * inspection lines that the verifier captures as `output`.
   */
  code: string;
  /**
   * What to look for in the rendered figure — specific and visual
   * (shape, colors, spacing, what changes).
   */
  figureNote: string;
  /** REAL printed output of the demo's inspection lines, if any. */
  output?: string;
  caption?: string;
}

// ---------------------------------------------------------------------------
// animDemo — an ANIMATION demo: a real FuncAnimation whose frames the
// learner inspects one at a time through the honest frame inspector
// ---------------------------------------------------------------------------

export interface AnimDemoBlock {
  kind: "animDemo";
  title: string;
  /**
   * Complete, self-contained code that constructs a REAL
   * matplotlib.animation.FuncAnimation, then steps its frames with the
   * same drawing loop `Animation.save` uses internally
   * (anim._init_draw() + anim.new_saved_frame_seq() +
   * anim._draw_next_frame(data, blit=False)) and leaves the generated
   * frames in the global dict `__anim_frames__` = {images: [...base64
   * PNGs...], labels: [...], title: "..."} which the browser worker
   * collects after the run. MUST NOT depend on any animation writer
   * (no PillowWriter/FFmpeg/HTMLWriter, no file output) and MUST NOT
   * call plt.show(). Runs headless in the verifier and on the
   * in-browser Pyodide engine.
   */
  code: string;
  /**
   * What to look for as the learner steps through the frames — specific
   * about what changes from frame to frame and what each frame means.
   */
  figureNote: string;
  /** REAL printed output of the demo's inspection lines, if any. */
  output?: string;
  caption?: string;
}

// ---------------------------------------------------------------------------
// interactDemo — an INTERACTIVE demo: a real Matplotlib figure with real
// widgets (Slider/Button) and mpl_connect callbacks, kept alive in the
// browser engine so the learner's own clicks drive the learner's own code
// ---------------------------------------------------------------------------

export interface InteractDemoBlock {
  kind: "interactDemo";
  title: string;
  /**
   * Complete, self-contained code that builds a real matplotlib figure,
   * registers real callbacks (fig.canvas.mpl_connect) and/or creates real
   * matplotlib.widgets objects, draws once (fig.canvas.draw() — the
   * transforms must be settled before any event is delivered), and ends
   * by leaving the global dict `__dv_interact__ = {"sliders": [...],
   * "buttons": [...]}` (actual Slider/Button objects; either list may be
   * empty). The browser worker keeps the figure(s) and widgets alive in
   * the persistent Python engine and returns them as an interactive
   * session: clicks on the rendered figure become genuine
   * MouseEvent("button_press_event", ...)._process() calls (the same
   * delivery path a desktop GUI backend uses — which also fires pick
   * events); the HTML slider controls feed their value to the actual
   * Slider.set_val, which fires on_changed; the HTML buttons synthesize
   * a press+release inside the real Button's axes, which fires
   * on_clicked. MUST NOT call plt.show() and MUST run headless (agg) in
   * the verifier.
   */
  code: string;
  /**
   * What the learner should DO (click where, move which slider) and what
   * to watch change — specific and honest about the interaction.
   */
  figureNote: string;
  /** REAL printed output of the demo's inspection lines, if any. */
  output?: string;
  caption?: string;
}

// ---------------------------------------------------------------------------
// plotViz — interactive structure visualizations
// ---------------------------------------------------------------------------

export type PlotVizMode =
  | "anatomy"
  | "subplots"
  | "scale"
  | "colormap"
  | "colorblind"
  | "coordinates"
  | "norm"
  | "layout"
  | "boxplot"
  | "hexbin"
  | "contour"
  | "vectorfield"
  | "polar"
  | "image"
  | "rgb"
  | "dataplot"
  | "timeseries"
  | "threed";

export interface SubplotsPreset {
  /** Human label for the preset button, e.g. "2 x 2 grid". */
  label: string;
  rows: number;
  cols: number;
  sharex?: boolean;
  sharey?: boolean;
  /** One teaching line shown when this preset is selected. */
  note?: string;
}

/**
 * One panel of a layout pattern: the grid cells it occupies, written as
 * Python-style half-open slice indices [rowStart, rowEnd, colStart, colEnd]
 * — the same ranges you would pass to gs[r0:r1, c0:c1].
 */
export type LayoutPanel = [number, number, number, number];

export interface LayoutPattern {
  /** Human label for the pattern button, e.g. "wide top, pair below". */
  label: string;
  rows: number;
  cols: number;
  /** Panels as slice ranges; the union must tile the whole grid. */
  panels: LayoutPanel[];
  /** Optional column width ratios (mirrors GridSpec width_ratios). */
  widthRatios?: number[];
  /** Optional row height ratios (mirrors GridSpec height_ratios). */
  heightRatios?: number[];
  /** The canonical matplotlib spelling that builds this pattern. */
  code: string;
  /** One teaching line shown when this pattern is selected. */
  note?: string;
}

export interface ColorblindPalette {
  /** Palette name, e.g. "Okabe-Ito (colorblind-safe)". */
  name: string;
  /** Hex colors. */
  colors: string[];
  /** One line: why it is or is not safe. */
  note?: string;
}

/**
 * One dataset of the boxplot explorer: the raw values every displayed
 * number is computed from (quartiles, fences, whisker ends, fliers).
 */
export interface BoxplotDataset {
  /** Human label for the dataset button, e.g. "Colombo (n=15)". */
  label: string;
  /** The raw values (>= 5). */
  values: number[];
  /** One teaching line shown when this dataset is selected. */
  note?: string;
}

export interface PlotVizBlock {
  kind: "plotViz";
  title: string;
  caption?: string;
  mode: PlotVizMode;
  /** subplots mode: the grids to explore (required for that mode). */
  presets?: SubplotsPreset[];
  /** layout mode: the arrangement patterns to explore (required for that mode). */
  patterns?: LayoutPattern[];
  /** scale mode: the data range offered to the learner (lo < hi). */
  dataRange?: { lo: number; hi: number };
  /** colormap mode: which real colormaps to offer (names from the pinned set). */
  colormapNames?: string[];
  /** colorblind mode: the palettes to compare. */
  palettes?: ColorblindPalette[];
  /** coordinates mode: the movable point's start position. */
  point?: { x: number; y: number };
  /** coordinates mode: the axes limits used in the transform math. */
  limits?: { xmin: number; xmax: number; ymin: number; ymax: number };
  /**
   * norm mode: the reference value pinned to fraction 0.5 when the
   * two-slope ruler is selected (must satisfy lo < center < hi).
   */
  center?: number;
  /** boxplot mode: the datasets to explore (required for that mode). */
  datasets?: BoxplotDataset[];
  /** boxplot mode: the whisker rule multiplier (default 1.5, Tukey). */
  whiskerK?: number;
  /** hexbin mode: the raw points to bin (required for that mode). */
  points?: Array<[number, number]>;
  /** hexbin mode: the binned window (xmin, xmax, ymin, ymax). */
  extent?: { xmin: number; xmax: number; ymin: number; ymax: number };
  /** hexbin mode: the initial gridsize slider value. */
  gridsize?: number;
  /** contour mode: which fixed teaching surface to slice. */
  surface?: "peaks" | "waves";
  /** contour mode: the initial level value. */
  level?: number;
  /** contour mode: the slider range for the level (lo < hi). */
  levelRange?: { lo: number; hi: number };
  /** vectorfield mode: which analytic field to draw. */
  field?: "rotation" | "source" | "saddle" | "shear";
  /** vectorfield mode: the streamline probe's start position. */
  probe?: { x: number; y: number };
  /** polar mode: the point's angle in degrees and radius. */
  polar?: { theta: number; r: number };
  /** polar mode: where theta = 0 points at the start. */
  zeroLocation?: "E" | "N" | "W" | "S";
  /** polar mode: +1 counterclockwise (default), -1 clockwise. */
  direction?: 1 | -1;
  /** image mode: the small 2-D arrays to view (required for that mode). */
  images?: Array<{ label: string; data: number[][]; note?: string }>;
  /** image mode: the initial origin. */
  imageOrigin?: "upper" | "lower";
  /** image mode: the initial interpolation (nearest or bilinear). */
  imageInterpolation?: "nearest" | "bilinear";
  /** image mode: the colormap name (from the pinned extracted set). */
  imageColormap?: string;
  /** rgb mode: the small RGB images to explore (required for that mode). */
  rgbImages?: Array<{ label: string; data: number[][][]; note?: string }>;
  /** rgb mode: the initial alpha slider value (0..1). */
  rgbAlpha?: number;
  /** dataplot mode: the small tables to explore (required for that mode). */
  dataTables?: DataTable[];
  /** dataplot mode: the initial chart kind (line or bar). */
  dataPlotKind?: "line" | "bar";
  /** timeseries mode: the datasets to explore (required for that mode). */
  timeSeries?: TimeSeriesDataset[];
  /** threed mode: the 3-D scenes to explore (required for that mode). */
  threed?: ThreeDScene[];
}

export type MplBlock = Block | PlotDocBlock | PlotDemoBlock | AnimDemoBlock | InteractDemoBlock | PlotVizBlock;

// ---------------------------------------------------------------------------
// Course shapes with Matplotlib blocks swapped in
// ---------------------------------------------------------------------------

export interface MplLesson extends Omit<Lesson, "blocks"> {
  blocks: MplBlock[];
}

export interface MplPart extends Omit<Part, "lessons"> {
  lessons: MplLesson[];
}

export interface MplCourse extends Omit<Course, "parts"> {
  parts: MplPart[];
}

/** A located lesson: which part it lives in + position. */
export interface MplLessonRef {
  part: MplPart;
  lesson: MplLesson;
  index: number;
}

export function findMplLesson(course: MplCourse, slug: string): MplLessonRef | null {
  for (const part of course.parts) {
    const index = part.lessons.findIndex((l) => l.slug === slug);
    if (index !== -1) return { part, lesson: part.lessons[index], index };
  }
  return null;
}

/** Ordered walk over every lesson in the course. */
export function allMplLessons(course: MplCourse): MplLessonRef[] {
  const out: MplLessonRef[] = [];
  for (const part of course.parts) {
    part.lessons.forEach((lesson, index) => out.push({ part, lesson, index }));
  }
  return out;
}

/** Next/previous lesson across part boundaries. */
export function neighborMplLesson(course: MplCourse, slug: string, dir: 1 | -1): MplLessonRef | null {
  const flat = allMplLessons(course);
  const at = flat.findIndex((l) => l.lesson.slug === slug);
  if (at === -1) return null;
  return flat[at + dir] ?? null;
}

export function totalMplMinutes(course: MplCourse): number {
  return allMplLessons(course).reduce((sum, l) => sum + l.lesson.minutes, 0);
}

export function countMplLessons(course: MplCourse): number {
  return allMplLessons(course).length;
}

export function countMplExercises(course: MplCourse): number {
  return course.parts.reduce((sum, p) => sum + p.exercises.length, 0);
}

export function countMplAssessmentQuestions(course: MplCourse): number {
  return course.parts.reduce((sum, p) => sum + p.assessment.length, 0);
}

export function countMplQuizzes(course: MplCourse): number {
  return allMplLessons(course).reduce((sum, l) => sum + l.lesson.quiz.length, 0);
}

/** Count of complete plot reference cards in the course. */
export function countPlotDocs(course: MplCourse): number {
  let n = 0;
  for (const part of course.parts) {
    for (const lesson of part.lessons) {
      for (const block of lesson.blocks) {
        if (block.kind === "plotDoc") n++;
      }
    }
  }
  return n;
}

/** Count of rendered-figure demos. */
export function countPlotDemos(course: MplCourse): number {
  let n = 0;
  for (const part of course.parts) {
    for (const lesson of part.lessons) {
      for (const block of lesson.blocks) {
        if (block.kind === "plotDemo") n++;
      }
    }
  }
  return n;
}

/** Count of embedded interactive structure visualizations. */
export function countPlotViz(course: MplCourse): number {
  let n = 0;
  for (const part of course.parts) {
    for (const lesson of part.lessons) {
      for (const block of lesson.blocks) {
        if (block.kind === "plotViz") n++;
      }
    }
  }
  return n;
}

// ---------------------------------------------------------------------------
// Layout geometry — an exact port of matplotlib 3.8.4's
// GridSpec.get_grid_positions(), used by the "layout" PlotViz mode and
// unit-tested against the pinned build (see tests/unit/mpl-viz.test.ts).
// ---------------------------------------------------------------------------

/** The six numbers subplots_adjust / GridSpec accept (figure fractions). */
export interface SubplotParams {
  left: number;
  right: number;
  bottom: number;
  top: number;
  wspace: number;
  hspace: number;
}

/** matplotlib's rcParams defaults for these six numbers. */
export const DEFAULT_SUBPLOT_PARAMS: SubplotParams = {
  left: 0.125,
  right: 0.9,
  bottom: 0.11,
  top: 0.88,
  wspace: 0.2,
  hspace: 0.2,
};

export interface GridPositions {
  /** Cell left edges, one per column (ascending). */
  lefts: number[];
  /** Cell right edges, one per column (ascending). */
  rights: number[];
  /** Cell bottom edges, one per row (descending — row 0 is the TOP row). */
  bottoms: number[];
  /** Cell top edges, one per row (descending). */
  tops: number[];
}

/**
 * The exact geometry matplotlib's GridSpec.get_grid_positions() computes for
 * an evenly-or-unevenly ratioed grid: given the figure fractions and the
 * grid shape, return the cell edges. Verified against the pinned build
 * (2x3, 2x2 non-default, and ratioed grids) to six decimal places.
 */
export function gridPositions(
  rows: number,
  cols: number,
  params: SubplotParams,
  widthRatios?: number[],
  heightRatios?: number[],
): GridPositions {
  const wr = widthRatios && widthRatios.length === cols ? widthRatios : Array(cols).fill(1);
  const hr = heightRatios && heightRatios.length === rows ? heightRatios : Array(rows).fill(1);

  const totW = params.right - params.left;
  const totH = params.top - params.bottom;

  // widths: cell_w is the AVERAGE cell width; wspace is a fraction of it
  const cellW = totW / (cols + params.wspace * (cols - 1));
  const sepW = params.wspace * cellW;
  const normW = (cellW * cols) / wr.reduce((a, b) => a + b, 0);
  const widths = wr.map((r) => r * normW);

  const cellH = totH / (rows + params.hspace * (rows - 1));
  const sepH = params.hspace * cellH;
  const normH = (cellH * rows) / hr.reduce((a, b) => a + b, 0);
  const heights = hr.map((r) => r * normH);

  const lefts: number[] = [];
  const rights: number[] = [];
  let x = params.left;
  for (let c = 0; c < cols; c++) {
    lefts.push(x);
    rights.push(x + widths[c]);
    x += widths[c] + sepW;
  }

  // row 0 is the TOP row: measure downward from params.top
  const bottoms: number[] = [];
  const tops: number[] = [];
  let y = params.top;
  for (let r = 0; r < rows; r++) {
    tops.push(y);
    bottoms.push(y - heights[r]);
    y -= heights[r] + sepH;
  }

  return { lefts, rights, bottoms, tops };
}

/**
 * The rectangle a spanning panel covers: slice ranges are half-open, exactly
 * like gs[r0:r1, c0:c1], and the rect is the union of the covered cells.
 */
export function panelRect(
  grid: GridPositions,
  [r0, r1, c0, c1]: [number, number, number, number],
): { x0: number; x1: number; y0: number; y1: number } {
  return {
    x0: grid.lefts[c0],
    x1: grid.rights[c1 - 1],
    y0: grid.bottoms[r1 - 1],
    y1: grid.tops[r0],
  };
}

// ---------------------------------------------------------------------------
// Box-plot statistics — an exact port of the five-number machinery the
// pinned build draws (numpy percentile method='linear' + Tukey's 1.5-IQR
// whisker rule), used by the "boxplot" PlotViz mode and unit-tested against
// the pinned build's outputs (see tests/unit/mpl-viz.test.ts).
// ---------------------------------------------------------------------------

/**
 * numpy's default percentile (method='linear'): position (n-1) * q/100 on
 * the sorted data, linearly interpolated between the two neighbours.
 */
export function linearPercentile(sortedValues: number[], qPercent: number): number {
  const n = sortedValues.length;
  if (n === 0) return NaN;
  if (n === 1) return sortedValues[0];
  const pos = ((n - 1) * qPercent) / 100;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return sortedValues[lo];
  return sortedValues[lo] + (pos - lo) * (sortedValues[hi] - sortedValues[lo]);
}

/** Everything the box plot draws, computed from the raw values. */
export interface BoxStats {
  /** The raw values, ascending. */
  sorted: number[];
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  iqr: number;
  /** Q1 - k * IQR. */
  lowerFence: number;
  /** Q3 + k * IQR. */
  upperFence: number;
  /** The most extreme values still inside the fences. */
  whiskerLow: number;
  whiskerHigh: number;
  /** Values beyond the fences, ascending. */
  fliers: number[];
  mean: number;
  count: number;
}

/**
 * The five-number summary plus whisker/flier machinery, with the SAME
 * linear-interpolation quartiles and the SAME whisker rule the pinned
 * matplotlib build draws. Verified against numpy + ax.boxplot readbacks.
 */
export function boxStats(values: number[], k = 1.5): BoxStats {
  const sorted = [...values].sort((a, b) => a - b);
  const q1 = linearPercentile(sorted, 25);
  const median = linearPercentile(sorted, 50);
  const q3 = linearPercentile(sorted, 75);
  const iqr = q3 - q1;
  const lowerFence = q1 - k * iqr;
  const upperFence = q3 + k * iqr;
  const inside = sorted.filter((v) => v >= lowerFence && v <= upperFence);
  const fliers = sorted.filter((v) => v < lowerFence || v > upperFence);
  const count = sorted.length;
  const mean = sorted.reduce((a, b) => a + b, 0) / count;
  return {
    sorted,
    min: sorted[0],
    q1,
    median,
    q3,
    max: sorted[count - 1],
    iqr,
    lowerFence,
    upperFence,
    whiskerLow: inside[0],
    whiskerHigh: inside[inside.length - 1],
    fliers,
    mean,
    count,
  };
}

// ---------------------------------------------------------------------------
// Hexagonal binning — an exact port of matplotlib 3.8.4's Axes.hexbin
// lattice assignment (the dual-lattice trick with the anisotropic hex
// metric), used by the "hexbin" PlotViz mode and unit-tested against the
// pinned build's offsets and counts (see tests/unit/mpl-viz.test.ts).
// ---------------------------------------------------------------------------

export interface HexbinExtent {
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
}

export interface HexbinCell {
  /** Cell center in data coordinates. */
  cx: number;
  cy: number;
  /** Which sub-lattice: 1 = integer hex-index lattice, 2 = half-offset. */
  lattice: 1 | 2;
  /** Points that fell in this cell (>= 1). */
  count: number;
}

/**
 * The number of rows matplotlib derives from a scalar gridsize:
 * ny = int(nx / sqrt(3)) — "approximately regular" hexagons.
 */
export function hexbinNy(gridsize: number): number {
  return Math.floor(gridsize / Math.sqrt(3));
}

/**
 * The exact dual-lattice binning the pinned build performs:
 *
 *   sx = (xmax - xmin) / nx ;  sy = (ymax - ymin) / ny      (after the
 *   1e-9 padding matplotlib adds to dodge roundoff at the edges)
 *   ix = (x - xmin) / sx ;  iy = (y - ymin) / sy            (fractional
 *   hex-index coordinates)
 *   lattice 1: round(ix), round(iy) — cells centered at integers
 *   lattice 2: floor(ix)+0.5, floor(iy)+0.5 — the shifted twin
 *   winner: whichever lattice is nearer under d = dix^2 + 3*diy^2
 *
 * Verified against ax.hexbin readbacks: gridsize=4 on extent (-3,3,-3,3)
 * with the 24 pinned test points reproduces the build's 13 cells, their
 * centers and their counts exactly.
 */
export function hexbinBin(
  points: Array<[number, number]>,
  gridsize: number,
  extent: HexbinExtent,
): HexbinCell[] {
  const nx = Math.max(1, Math.floor(gridsize));
  const ny = hexbinNy(nx);
  const { xmin, xmax, ymin, ymax } = extent;

  // matplotlib pads the window by 1e-9 of its width/height to keep
  // edge-of-window points out of roundoff trouble.
  const padx = 1e-9 * (xmax - xmin);
  const pady = 1e-9 * (ymax - ymin);
  const x0 = xmin - padx;
  const x1 = xmax + padx;
  const y0 = ymin - pady;
  const y1 = ymax + pady;

  const sx = (x1 - x0) / nx;
  const sy = (y1 - y0) / ny;

  const counts = new Map<string, HexbinCell>();
  for (const [px, py] of points) {
    const ix = (px - x0) / sx;
    const iy = (py - y0) / sy;
    const ix1 = Math.round(ix);
    const iy1 = Math.round(iy);
    const ix2 = Math.floor(ix);
    const iy2 = Math.floor(iy);

    const in1 = 0 <= ix1 && ix1 <= nx && 0 <= iy1 && iy1 <= ny;
    const in2 = 0 <= ix2 && ix2 < nx && 0 <= iy2 && iy2 < ny;

    const d1 = (ix - ix1) ** 2 + 3 * (iy - iy1) ** 2;
    const d2 = (ix - ix2 - 0.5) ** 2 + 3 * (iy - iy2 - 0.5) ** 2;

    let cell: HexbinCell | null = null;
    if (in1 && (!in2 || d1 < d2)) {
      cell = { cx: x0 + ix1 * sx, cy: y0 + iy1 * sy, lattice: 1, count: 0 };
    } else if (in2) {
      cell = { cx: x0 + (ix2 + 0.5) * sx, cy: y0 + (iy2 + 0.5) * sy, lattice: 2, count: 0 };
    }
    if (cell) {
      const key = `${cell.cx.toFixed(9)},${cell.cy.toFixed(9)}`;
      const hit = counts.get(key);
      if (hit) hit.count += 1;
      else counts.set(key, { ...cell, count: 1 });
    }
  }
  return [...counts.values()];
}

/**
 * The hexagon a cell draws: pointy-top (vertices at top and bottom,
 * vertical left and right edges), width sx, height 2*sy/3 — exactly the
 * shape the pinned build's PolyCollection carries (gridsize=4 on a
 * (-3,3) extent: vertices (+-0.75, +-0.5) and (0, +-1) around the
 * center).
 */
export function hexagonVertices(cx: number, cy: number, sx: number, sy: number): Array<[number, number]> {
  const hx = sx / 2;
  const hySide = sy / 6; // quarter of the hexagon's height (2*sy/3 / 4)
  const hyTip = sy / 3; // half of the hexagon's height
  return [
    [cx + hx, cy - hySide],
    [cx + hx, cy + hySide],
    [cx, cy + hyTip],
    [cx - hx, cy + hySide],
    [cx - hx, cy - hySide],
    [cx, cy - hyTip],
  ];
}

// ---------------------------------------------------------------------------
// Level sets — marching squares with linear edge interpolation and the
// mean-of-corners saddle rule, matching the pinned build's contour
// crossings on the same grid (contourpy computes its vertices with the
// same linear interpolation, so edge crossings agree to machine
// precision). Used by the "contour" PlotViz mode.
// ---------------------------------------------------------------------------

/** The two fixed teaching surfaces (evaluated identically in Python). */
export function surfaceZ(kind: "peaks" | "waves", x: number, y: number): number {
  if (kind === "peaks") {
    // two Gaussian hills: z in [0, ~1.60] on [-2, 2]^2
    return (
      1.6 * Math.exp(-((x + 0.9) ** 2 + (y + 0.7) ** 2) / 1.1) +
      1.2 * Math.exp(-((x - 1.1) ** 2 + (y - 0.6) ** 2) / 0.7)
    );
  }
  // waves: z in [~-1.20, ~1.30] on [-2, 2]^2
  return Math.sin(1.3 * x) * Math.cos(1.1 * y) + 0.2 * x + 0.05;
}

export interface SurfaceGrid {
  /** Ascending x coordinates (columns). */
  xs: number[];
  /** Ascending y coordinates (rows). */
  ys: number[];
  /** Z[row][col] = f(xs[col], ys[row]) — meshgrid's convention. */
  Z: number[][];
}

/** Sample a teaching surface on an n x n grid over [lo, hi]^2. */
export function surfaceGrid(kind: "peaks" | "waves", lo: number, hi: number, n: number): SurfaceGrid {
  const xs = Array.from({ length: n }, (_, i) => lo + ((hi - lo) * i) / (n - 1));
  const ys = Array.from({ length: n }, (_, i) => lo + ((hi - lo) * i) / (n - 1));
  const Z = ys.map((y) => xs.map((x) => surfaceZ(kind, x, y)));
  return { xs, ys, Z };
}

/**
 * Marching squares over a rectangular grid: the set of polylines where
 * the bilinearly-interpolated surface crosses `level`.
 *
 * - Every vertex lies on a grid edge at the exact linear-interpolation
 *   crossing (t = (L - za) / (zb - za)) — the same arithmetic contourpy
 *   performs, verified against the pinned build's allsegs output.
 * - Saddle cells (all four corners straddle the level) are resolved by
 *   the mean-of-corners rule.
 * - Closed loops repeat their first point at the end, the way
 *   matplotlib's allsegs reports them.
 *
 * Grid corners exactly equal to the level are not handled (the teaching
 * surfaces never hit a level exactly on this grid — asserted in tests).
 */
export function marchingSquares(
  xs: number[],
  ys: number[],
  Z: number[][],
  level: number,
): Array<Array<[number, number]>> {
  const rows = ys.length;
  const cols = xs.length;
  // per-cell mini-segments: [ [x0,y0], [x1,y1] ]
  const minis: Array<[number, number][]> = [];

  const edgeCross = (xa: number, ya: number, za: number, xb: number, yb: number, zb: number) => {
    const t = (level - za) / (zb - za);
    return [xa + t * (xb - xa), ya + t * (yb - ya)] as [number, number];
  };

  for (let i = 0; i < rows - 1; i++) {
    for (let j = 0; j < cols - 1; j++) {
      // corners: bl, br, tr, tl
      const bl = Z[i][j];
      const br = Z[i][j + 1];
      const tr = Z[i + 1][j + 1];
      const tl = Z[i + 1][j];
      const above = [bl > level, br > level, tr > level, tl > level];
      const nAbove = above.filter(Boolean).length;
      if (nAbove === 0 || nAbove === 4) continue;

      // crossings on the four edges (bl->br, br->tr, tr->tl, tl->bl)
      const bottom = above[0] !== above[1] ? edgeCross(xs[j], ys[i], bl, xs[j + 1], ys[i], br) : null;
      const right = above[1] !== above[2] ? edgeCross(xs[j + 1], ys[i], br, xs[j + 1], ys[i + 1], tr) : null;
      const top = above[2] !== above[3] ? edgeCross(xs[j + 1], ys[i + 1], tr, xs[j], ys[i + 1], tl) : null;
      const left = above[3] !== above[0] ? edgeCross(xs[j], ys[i + 1], tl, xs[j], ys[i], bl) : null;

      const mean = (bl + br + tr + tl) / 4;
      let pairs: Array<[[number, number] | null, [number, number] | null]>;

      if (bottom && right && top && left) {
        // saddle: mean-of-corners decides the pairing
        if (mean > level) {
          pairs = [
            [bottom, right],
            [top, left],
          ];
        } else {
          pairs = [
            [bottom, left],
            [top, right],
          ];
        }
      } else if (bottom && right) {
        pairs = [[bottom, right]];
      } else if (bottom && top) {
        pairs = [[bottom, top]];
      } else if (bottom && left) {
        pairs = [[bottom, left]];
      } else if (right && top) {
        pairs = [[right, top]];
      } else if (right && left) {
        pairs = [[right, left]];
      } else if (top && left) {
        pairs = [[top, left]];
      } else {
        continue; // single-corner cases: corner exactly at the level
      }

      for (const [a, b] of pairs) {
        if (a && b) minis.push([a, b]);
      }
    }
  }

  // stitch mini-segments into polylines. A mini-segment can be oriented
  // either way, so index BOTH endpoints; when a chain reaches a segment
  // through its far end, traverse it reversed.
  const key = (p: [number, number]) => `${p[0].toFixed(9)},${p[1].toFixed(9)}`;
  const at = new Map<string, Array<{ idx: number; which: 0 | 1 }>>();
  minis.forEach((seg, idx) => {
    for (const which of [0, 1] as const) {
      const k = key(seg[which]);
      const list = at.get(k);
      if (list) list.push({ idx, which });
      else at.set(k, [{ idx, which }]);
    }
  });
  const used = new Array(minis.length).fill(false);
  const lines: Array<Array<[number, number]>> = [];

  const extend = (line: Array<[number, number]>, fromHead: boolean) => {
    for (;;) {
      const anchor = fromHead ? line[0] : line[line.length - 1];
      const entries = (at.get(key(anchor)) ?? []).filter((e) => !used[e.idx]);
      const e = entries[0];
      if (e === undefined) return;
      used[e.idx] = true;
      const seg = minis[e.idx];
      // step from the matching endpoint to the OTHER end of the mini
      const next = e.which === 0 ? seg[1] : seg[0];
      if (fromHead) line.unshift(next);
      else line.push(next);
    }
  };

  for (let idx = 0; idx < minis.length; idx++) {
    if (used[idx]) continue;
    used[idx] = true;
    const line: Array<[number, number]> = [minis[idx][0], minis[idx][1]];
    extend(line, false); // forward from the tail
    if (key(line[0]) !== key(line[line.length - 1])) {
      extend(line, true); // open so far: extend backward from the head
      lines.push(line);
    } else {
      lines.push(line); // closed loop: first point already repeated at the end
    }
  }
  return lines;
}

/** Fraction of grid cells whose interpolated center sits above `level`. */
export function areaFractionAbove(Z: number[][], level: number): number {
  let above = 0;
  let total = 0;
  for (const row of Z) {
    for (const z of row) {
      if (z > level) above += 1;
      total += 1;
    }
  }
  return above / total;
}

// ---------------------------------------------------------------------------
// Polar geometry — the screen mapping the pinned build draws, verified
// against ax.transData on a square polar axes (angle measured from the
// axes-box center): screen_angle = zero_angle + direction * theta.
// ---------------------------------------------------------------------------

/** Where each zero location points on screen (degrees, math convention). */
export const POLAR_ZERO_ANGLES: Record<"E" | "N" | "W" | "S", number> = {
  E: 0,
  N: 90,
  W: 180,
  S: 270,
};

/**
 * The screen angle a polar point (theta, r) lands at, in degrees on the
 * math convention (counterclockwise from due East). Verified to four
 * decimals against the pinned build for E/N/W/S, both directions, and an
 * offset (N + 45 degrees, theta=30 -> 165).
 */
export function polarScreenAngle(
  thetaDeg: number,
  zeroLocation: "E" | "N" | "W" | "S",
  offsetDeg: number,
  direction: 1 | -1,
): number {
  return (POLAR_ZERO_ANGLES[zeroLocation] + offsetDeg + direction * thetaDeg + 360) % 360;
}

/** The mathematical Cartesian position of a polar point (never rotated). */
export function polarToCartesian(thetaDeg: number, r: number): { x: number; y: number } {
  const t = (thetaDeg * Math.PI) / 180;
  return { x: r * Math.cos(t), y: r * Math.sin(t) };
}

// ---------------------------------------------------------------------------
// Vector fields — the four analytic teaching fields and midpoint-method
// (RK2) streamline integration for the "vectorfield" PlotViz mode.
// ---------------------------------------------------------------------------

export type VectorFieldKind = "rotation" | "source" | "saddle" | "shear";

/** The field formulas (u, v) at a point — pure functions, no state. */
export function vectorField(kind: VectorFieldKind, x: number, y: number): { u: number; v: number } {
  switch (kind) {
    case "rotation":
      return { u: -y, v: x }; // counterclockwise swirl, |v| = r
    case "source":
      return { u: x, v: y }; // radial outflow, |v| = r
    case "saddle":
      return { u: x, v: -y }; // hyperbolic flow toward y=0 away from x=0
    case "shear":
      return { u: y, v: 0 }; // textbook simple shear: speed grows with height, zero line at y=0
  }
}

/**
 * One streamline through `start`, integrated with the midpoint method
 * (RK2): step to the midpoint, evaluate the field there, advance by that
 * direction. Stops at the domain boundary, on stagnation, after
 * maxSteps, or when the path returns near its start (closed orbit).
 *
 * Mathematically checkable invariants (unit-tested): in the rotation
 * field every streamline stays on its circle (radius preserved to the
 * midpoint method's accuracy); in the source field every streamline
 * stays radial (angle preserved); in the shear field y is constant
 * along every streamline.
 */
export function rk2Streamline(
  kind: VectorFieldKind,
  start: { x: number; y: number },
  box: { xmin: number; xmax: number; ymin: number; ymax: number },
  step = 0.025,
  maxSteps = 900,
): Array<[number, number]> {
  const pts: Array<[number, number]> = [[start.x, start.y]];
  let x = start.x;
  let y = start.y;
  for (let s = 0; s < maxSteps; s++) {
    const a = vectorField(kind, x, y);
    const mx = x + (step / 2) * a.u;
    const my = y + (step / 2) * a.v;
    const b = vectorField(kind, mx, my);
    const nx = x + step * b.u;
    const ny = y + step * b.v;
    if (nx < box.xmin || nx > box.xmax || ny < box.ymin || ny > box.ymax) break;
    const speed = Math.hypot(b.u, b.v);
    if (speed < 1e-6) break; // stagnation point
    // closed orbit: returned to the start
    if (s > 4 && Math.hypot(nx - start.x, ny - start.y) < step / 2) {
      pts.push([start.x, start.y]);
      break;
    }
    x = nx;
    y = ny;
    pts.push([x, y]);
  }
  return pts;
}

// ---------------------------------------------------------------------------
// Images — the array-to-picture math for the "image" and "rgb" PlotViz
// modes. Every function is an exact port of behaviour verified against
// the pinned build (matplotlib 3.8.4) by scripts/tmp/probe-parti*.py:
// the origin/extent cell mapping was verified by rendering 2x2 arrays
// and sampling the PNG; the bilinear convention is Agg's own
// (display-pixel-center in cell units, minus half a cell); the norm map
// matches matplotlib.colors.Normalize (linear, NO clipping — the
// colormap clips at lookup); the compositing matches two stacked
// imshow layers (out = a*top + (1-a)*base), pixel-verified.
// ---------------------------------------------------------------------------

/** The extent tuple imshow uses: (left, right, bottom, top). */
export interface ImageExtent4 {
  left: number;
  right: number;
  bottom: number;
  top: number;
}

/**
 * The extent imshow reports when none is given: cell centers at integer
 * indices, edges half a cell out. origin="upper" returns the REVERSED box
 * (-0.5, ncols-0.5, nrows-0.5, -0.5) — bottom > top — which is exactly
 * what im.get_extent() returns; origin="lower" returns the normal box.
 */
export function defaultImageExtent(
  nrows: number,
  ncols: number,
  origin: "upper" | "lower",
): ImageExtent4 {
  if (origin === "upper") {
    return { left: -0.5, right: ncols - 0.5, bottom: nrows - 0.5, top: -0.5 };
  }
  return { left: -0.5, right: ncols - 0.5, bottom: -0.5, top: nrows - 0.5 };
}

/**
 * The DATA coordinate of array cell (row, col)'s center under the given
 * origin and extent. x always runs left->right over columns; for
 * origin="upper" row 0 sits at the TOP of the box (y near extent.top),
 * for origin="lower" at the BOTTOM. Verified against rendered PNGs
 * (probe-parti3) and im.get_extent() readbacks.
 */
export function imageCellDataCoords(
  extent: ImageExtent4,
  origin: "upper" | "lower",
  nrows: number,
  ncols: number,
  row: number,
  col: number,
): { x: number; y: number } {
  const dx = (extent.right - extent.left) / ncols;
  const dy = (extent.top - extent.bottom) / nrows;
  const x = extent.left + (col + 0.5) * dx;
  const y =
    origin === "upper"
      ? extent.top - (row + 0.5) * dy
      : extent.bottom + (row + 0.5) * dy;
  return { x, y };
}

/**
 * Agg's upsampled-display convention: display pixel (px, py) of a
 * dstW x dstH upscale of an ncols x nrows array samples the SOURCE at
 * cell coordinates u = (px + 0.5) * ncols / dstW - 0.5 (and v likewise)
 * — the display pixel's centre in cell units, minus half a cell. Pixel-
 * verified against renders (probe-parti4): bilinear at display (37, 30)
 * of a 3x4 array in 100x75 px samples u=1.0, v=0.72 -> 3.84 exactly.
 */
export function displayCellCenter(
  px: number,
  py: number,
  dstW: number,
  dstH: number,
  ncols: number,
  nrows: number,
): { u: number; v: number } {
  return {
    u: ((px + 0.5) * ncols) / dstW - 0.5,
    v: ((py + 0.5) * nrows) / dstH - 0.5,
  };
}

/**
 * Bilinear resampling of a 2-D array at fractional cell coordinates
 * (u, v): the weighted mean of the four surrounding cells, with edge
 * replication outside the array (Agg clamps at the boundary). For
 * interior points the result matches matplotlib's rendered bilinear
 * upscale exactly; e.g. bilinearSample(D12, 1.0, 0.72) = 3.88 on the
 * 3x4 array D = arange(12).reshape(3, 4).
 */
export function bilinearSample(data: number[][], u: number, v: number): number {
  const nrows = data.length;
  const ncols = nrows > 0 ? data[0].length : 0;
  if (nrows === 0 || ncols === 0) return NaN;
  // edge replication: clamp the sample point into the cell-centre box
  const cu = Math.min(Math.max(u, 0), ncols - 1);
  const cv = Math.min(Math.max(v, 0), nrows - 1);
  const c0 = Math.min(Math.floor(cu), ncols - 2);
  const r0 = Math.min(Math.floor(cv), nrows - 2);
  const fc = cu - c0;
  const fr = cv - r0;
  const q00 = data[r0][c0];
  const q10 = data[r0][Math.min(c0 + 1, ncols - 1)];
  const q01 = data[Math.min(r0 + 1, nrows - 1)][c0];
  const q11 = data[Math.min(r0 + 1, nrows - 1)][Math.min(c0 + 1, ncols - 1)];
  return (
    q00 * (1 - fr) * (1 - fc) +
    q10 * (1 - fr) * fc +
    q01 * fr * (1 - fc) +
    q11 * fr * fc
  );
}

/**
 * The linear normalization matplotlib.colors.Normalize applies: a plain
 * affine map with NO clipping (Normalize(2, 10)(1.0) is -0.125 — the
 * clipping happens later, in the colormap lookup, where fractions
 * outside [0, 1] take the under/over colours).
 */
export function imageNormValue(v: number, vmin: number, vmax: number): number {
  if (vmax === vmin) return 0;
  return (v - vmin) / (vmax - vmin);
}

/**
 * Alpha compositing one colour over another: out = a*top + (1-a)*base.
 * This is the arithmetic matplotlib's Agg renderer performs when a
 * semi-transparent image layer (alpha=0.5) is drawn over an opaque one —
 * pixel-verified against a stacked two-layer render (probe-parti6).
 */
export function rgbCompositeOver(
  top: [number, number, number],
  alpha: number,
  base: [number, number, number],
): [number, number, number] {
  return [
    alpha * top[0] + (1 - alpha) * base[0],
    alpha * top[1] + (1 - alpha) * base[1],
    alpha * top[2] + (1 - alpha) * base[2],
  ];
}

// ---------------------------------------------------------------------------
// Data-to-plot — the table-to-chart math for the "dataplot" PlotViz mode.
// Every function is an exact port of behaviour verified against the
// pinned build (pandas 2.2.3 + matplotlib 3.8.4) by
// scripts/tmp/probe-partj*.py: the x-coordinates come from get_xydata()
// readbacks of real Series/plot calls; the grouped-bar geometry is the
// measured pandas layout (k series at width 0.5/k, series j's left edge
// at i + (j - k/2) * (0.5/k), verified for k = 1, 2, 3); the NaN
// segmentation matches matplotlib's line-break behaviour (the path keeps
// the NaN row and the renderer skips it, so segments = maximal runs of
// non-NaN values).
// ---------------------------------------------------------------------------

/**
 * One small table the dataplot explorer shows: a NumPy-like array, a
 * Series (values plus an index), or a frame (columns sharing an index).
 * `null` in values marks a missing reading (NaN) — the honest-gap story.
 */
export interface DataTable {
  /** Human label for the dataset button. */
  label: string;
  /** The data-shape story this table tells. */
  kind: "array" | "series" | "frame";
  /** Column names (frames only). */
  columns?: string[];
  /** The index labels (series/frames); numbers or strings. */
  index?: Array<number | string>;
  /** One row of values per column (arrays/series: exactly one row). */
  values: Array<Array<number | null>>;
  /** One teaching line shown when this table is selected. */
  note?: string;
}

/**
 * The x-coordinates matplotlib receives for a table: a NUMERIC index
 * supplies its own values verbatim (mp-42's contract); a RangeIndex, a
 * string index or no index at all falls back to positions 0..n-1.
 * Verified from get_xydata() readbacks: index [5, 6, 7, 8] plotted at
 * x = 5..8; string city names plotted at x = 0..3 with name ticks.
 */
export function dataPlotX(index: Array<number | string> | undefined, n: number): number[] {
  if (index && index.length === n && index.every((v) => typeof v === "number")) {
    return index as number[];
  }
  return Array.from({ length: n }, (_, i) => i);
}

/**
 * The width pandas gives each of k bar series drawn side by side:
 * 0.5/k. Measured on the build: k=1 -> 0.5 (mp-42's single-series bar),
 * k=2 -> 0.25, k=3 -> 0.1667 (probe-partj4/5).
 */
export function groupedBarWidth(k: number): number {
  return 0.5 / Math.max(1, k);
}

/**
 * The LEFT edge pandas gives bar series j at group position i when k
 * series share the position: i + (j - k/2) * (0.5/k). Measured for
 * k=2 (lefts -0.25 and 0.0 at i=0), k=3 (lefts -0.25, -0.0833, +0.0833)
 * and k=1 (left -0.25 = a single centered 0.5-wide bar).
 */
export function groupedBarLeft(i: number, j: number, k: number): number {
  const w = groupedBarWidth(k);
  return i + (j - k / 2) * w;
}

/**
 * How many line segments a values row with missing entries draws: the
 * maximal runs of consecutive non-null values (matplotlib keeps the NaN
 * row in xydata and breaks the path there, so [120, null, 139, 180]
 * draws 2 segments). Bars have no such skip: the same null collapses
 * to height 0.0 (the bar-zero trap the explorer warns about).
 */
export function nanSegments(values: Array<number | null>): number {
  let segs = 0;
  let inSeg = false;
  for (const v of values) {
    if (v === null || Number.isNaN(v)) {
      inSeg = false;
    } else if (!inSeg) {
      inSeg = true;
      segs++;
    }
  }
  return segs;
}

// ---------------------------------------------------------------------------
// Time-series — the date-axis math for the "timeseries" PlotViz mode.
// Every rolling helper is an exact port of behaviour verified against
// the pinned build (pandas 2.2.3 + matplotlib 3.8.4) by
// scripts/tmp/probe-partk8.py:
//   - date floats: matplotlib stores dates as DAYS since 1970-01-01
//     (2026-03-01 -> 20513.0, verified with mdates.date2num);
//   - observation windows (rolling(5)): min_periods defaults to the
//     window size, so positions with fewer than `window` non-null
//     values are NaN — [45.2, 44.8, 45.5, 38.1, 37.9] rolling(5) ->
//     [NaN x4, 42.3]; count returns the non-null count once the ROW
//     window is full (rolling(5).count -> [NaN x4, 5]);
//   - time windows (rolling('5D')): membership by ELAPSED time in the
//     half-open interval (t - window, t] — a row EXACTLY window-days
//     back is excluded (verified: count 1, not 2) — and min_periods
//     defaults to 1, so values exist from the first row and nulls are
//     skipped by both count and mean (24-row window with 2 nulls ->
//     count 22);
//   - the concise tick labels mirror the real ConciseDateFormatter
//     output measured for these exact spans (21 days -> 'Mar','05',
//     '09',... at 4-day spacing; 48 hours -> 'Jul-06','06:00',...
//     at 6-hour spacing) — a simplified model of AutoDateLocator's
//     zoom levels, documented as such in the explorer.
// ---------------------------------------------------------------------------

/**
 * One observation of a time-series dataset: an ISO date string
 * ("2026-03-01" or "2026-07-06T00:00") plus the measured value.
 * `null` marks a missing reading (NaN) — the honest-gap story.
 */
export interface TimeSeriesPoint {
  date: string;
  value: number | null;
}

/** A single moment worth marking: an event line with its label. */
export interface TimeSeriesEvent {
  date: string;
  label: string;
}

/** An interval worth shading: from..to with its label. */
export interface TimeSeriesSpan {
  from: string;
  to: string;
  label: string;
}

/** One dataset of the time-series explorer. */
export interface TimeSeriesDataset {
  /** Human label for the dataset button. */
  label: string;
  /** One teaching line shown when this dataset is selected. */
  note?: string;
  points: TimeSeriesPoint[];
  /** Event markers drawn as vertical lines with labels. */
  events?: TimeSeriesEvent[];
  /** Shaded intervals (outages, campaigns) with labels. */
  spans?: TimeSeriesSpan[];
}

const TS_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function tsParseIso(iso: string): { y: number; m: number; d: number; hh: number; mm: number } | null {
  const [datePart, timePart] = iso.split("T");
  const dp = datePart.split("-").map((v) => parseInt(v, 10));
  if (dp.length !== 3 || dp.some((v) => Number.isNaN(v))) return null;
  let hh = 0;
  let mm = 0;
  if (timePart) {
    const tp = timePart.split(":").map((v) => parseInt(v, 10));
    if (tp.length >= 1 && !Number.isNaN(tp[0])) hh = tp[0];
    if (tp.length >= 2 && !Number.isNaN(tp[1])) mm = tp[1];
  }
  return { y: dp[0], m: dp[1], d: dp[2], hh, mm };
}

/**
 * The day-float matplotlib stores for an ISO date string: whole days
 * since 1970-01-01 plus a fraction for hours/minutes. Verified:
 * tsDateToFloat("2026-03-01") = 20513.0 and "2026-07-06T00:00" =
 * 20640.0, exactly mdates.date2num's values on the pinned build.
 */
export function tsDateToFloat(iso: string): number {
  const p = tsParseIso(iso);
  if (!p) return Number.NaN;
  const days = Math.floor(Date.UTC(p.y, p.m - 1, p.d) / 86400000);
  return days + (p.hh * 60 + p.mm) / 1440;
}

/** The inverse of tsDateToFloat for whole-day floats: an ISO date. */
export function tsFloatToDate(f: number): string {
  const ms = Math.round(f) * 86400000;
  const dt = new Date(ms);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(dt.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Day-of-month for a whole-day float (used by the tick labeller).
 */
export function tsFloatDayOfMonth(f: number): number {
  const ms = Math.round(f) * 86400000;
  return new Date(ms).getUTCDate();
}

/**
 * Trailing OBSERVATION-window rolling mean: the last `window` rows
 * ending at each position, with min_periods = window (pandas'
 * default for integer windows) and null values skipped. Exact port —
 * verified: the pump series rolling(5) -> [null,null,null,null,42.3].
 */
export function tsRollingObsMean(points: TimeSeriesPoint[], window: number): Array<number | null> {
  return points.map((_, i) => {
    const from = Math.max(0, i - window + 1);
    const vals = points.slice(from, i + 1)
      .map((p) => p.value)
      .filter((v): v is number => v !== null && !Number.isNaN(v));
    if (vals.length < window) return null;
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  });
}

/**
 * Trailing OBSERVATION-window count: rows in the window must reach
 * `window` before a count exists (pandas' row-based min_periods for
 * count); the reported value is the non-null count. Verified:
 * rolling(5).count on the pump series -> [null x4, 5].
 */
export function tsRollingObsCount(points: TimeSeriesPoint[], window: number): Array<number | null> {
  return points.map((_, i) => {
    const from = Math.max(0, i - window + 1);
    const rows = i + 1 - from;
    if (rows < window) return null;
    return points.slice(from, i + 1).filter((p) => p.value !== null).length;
  });
}

/**
 * Trailing TIME-window rolling mean over the last `days` elapsed days:
 * membership in the half-open interval (t - days, t] — a row exactly
 * `days` back is EXCLUDED (verified) — min_periods 1, nulls skipped.
 * Exact port: the pump series rolling('5D') -> [45.2, 45.0, 45.1667,
 * 38.1, 38.0] with counts [1, 2, 3, 1, 2].
 */
export function tsRollingTimeMean(points: TimeSeriesPoint[], days: number): Array<number | null> {
  return points.map((_, i) => {
    const t = tsDateToFloat(points[i].date);
    const vals: number[] = [];
    for (let j = i; j >= 0; j--) {
      const x = tsDateToFloat(points[j].date);
      if (t - x < days) {
        if (points[j].value !== null) vals.push(points[j].value as number);
      } else {
        break; // sorted input: everything earlier is outside too
      }
    }
    if (!vals.length) return null;
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  });
}

/** Time-window count: non-null values inside (t - days, t]. */
export function tsRollingTimeCount(points: TimeSeriesPoint[], days: number): Array<number | null> {
  return points.map((_, i) => {
    const t = tsDateToFloat(points[i].date);
    let c = 0;
    for (let j = i; j >= 0; j--) {
      const x = tsDateToFloat(points[j].date);
      if (t - x < days) {
        if (points[j].value !== null) c++;
      } else {
        break;
      }
    }
    return c;
  });
}

/**
 * The honest-gap detection: pairs [fromFloat, toFloat] of consecutive
 * present observations more than `thresholdDays` apart — the outage
 * stretches the explorer shades. For the pump series with threshold
 * 1.5 days: one run, [20515.0, 20532.0] (2026-03-03 -> 2026-03-20).
 */
export function tsGapRuns(points: TimeSeriesPoint[], thresholdDays: number): Array<[number, number]> {
  const runs: Array<[number, number]> = [];
  let prev: number | null = null;
  for (const p of points) {
    const x = tsDateToFloat(p.date);
    if (prev !== null && x - prev > thresholdDays) {
      runs.push([prev, x]);
    }
    prev = x;
  }
  return runs;
}

/**
 * Concise-style date ticks for an axis span [lo, hi] in day-floats —
 * a simplified model of AutoDateLocator + ConciseDateFormatter, whose
 * label output it mirrors at the spans the explorer ships:
 *   - span <= 3 days: 6-hour ticks, day boundaries labelled 'Jul-06'
 *     and times 'HH:MM' (measured: 48h -> 'Jul-06','06:00','12:00',...);
 *   - span <= 45 days: 2-day (span<=14) or 4-day ticks, first tick and
 *     month starts labelled 'Mar', day-of-month otherwise (measured:
 *     21 days -> 'Mar','05','09','13','17','21');
 *   - span <= 800 days: month-start + mid-month ticks, month names at
 *     starts (measured: 120 days -> 'Jan','15','Feb','15',...);
 *   - wider: yearly ticks labelled 'YYYY'.
 */
export function tsConciseTicks(lo: number, hi: number): Array<{ pos: number; label: string }> {
  const span = hi - lo;
  const out: Array<{ pos: number; label: string }> = [];
  if (!(hi > lo)) return out;

  const dayOfMonth = (f: number) => new Date(Math.round(f) * 86400000).getUTCDate();
  const monthAbbr = (f: number) => TS_MONTHS[new Date(Math.round(f) * 86400000).getUTCMonth()];
  const twoDigit = (n: number) => String(n).padStart(2, "0");

  if (span <= 3) {
    const step = 0.25;
    let pos = Math.ceil(lo / step) * step;
    let first = true;
    for (; pos <= hi + 1e-9; pos += step) {
      const r = Math.round(pos * 1e6) / 1e6;
      const whole = Math.abs(r - Math.round(r)) < 1e-9;
      let label: string;
      if (whole) {
        label = `${monthAbbr(r)}-${twoDigit(dayOfMonth(r))}`;
      } else {
        const minutes = Math.round((r - Math.floor(r)) * 1440);
        label = `${twoDigit(Math.floor(minutes / 60))}:${twoDigit(minutes % 60)}`;
      }
      out.push({ pos: r, label });
      first = false;
    }
    return out;
  }

  if (span <= 45) {
    const step = span <= 14 ? 2 : 4;
    let pos = Math.ceil(lo - 1e-9);
    const firstPos = pos;
    for (; pos <= hi + 1e-9; pos += step) {
      const dom = dayOfMonth(pos);
      let label: string;
      if (dom === 1) {
        label = monthAbbr(pos);
      } else if (pos === firstPos) {
        label = `${monthAbbr(pos)}-${twoDigit(dom)}`;
      } else {
        label = twoDigit(dom);
      }
      out.push({ pos, label });
    }
    return out;
  }

  if (span <= 800) {
    // month starts + mid-month, walking the actual calendar from lo
    let dt = new Date(Math.ceil(lo - 1e-9) * 86400000);
    if (dt.getUTCDate() > 15) {
      dt = new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth() + 1, 1));
    } else if (dt.getUTCDate() > 1) {
      dt = new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), 15));
    }
    while (dt.getTime() / 86400000 <= hi + 1e-9) {
      const pos = Math.floor(dt.getTime() / 86400000);
      const dom = dt.getUTCDate();
      out.push({ pos, label: dom === 1 ? monthAbbr(pos) : "15" });
      dt = dom === 1
        ? new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), 15))
        : new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth() + 1, 1));
    }
    return out;
  }

  // yearly
  const yLo = new Date(Math.ceil(lo - 1e-9) * 86400000).getUTCFullYear();
  const yHi = new Date(Math.ceil(hi - 1e-9) * 86400000).getUTCFullYear();
  for (let y = yLo; y <= yHi; y++) {
    const pos = Math.floor(Date.UTC(y, 0, 1) / 86400000);
    if (pos >= lo - 1 && pos <= hi + 1) out.push({ pos, label: String(y) });
  }
  return out;
}

// ---------------------------------------------------------------------------
// 3D (mplot3d) — the "threed" PlotViz mode: scene data + EXACT ports of
// matplotlib 3.8.4's projection pipeline, verified to 1e-9 against
// fixtures generated on the pinned build (scripts/tmp/probe-l8.py):
//   - mpl3dBoxAspect   == Axes3D.set_box_aspect's stored _box_aspect
//   - mpl3dProjMatrix  == Axes3D.get_proj() (world + view + persp/ortho)
//   - mpl3dProject     == proj3d.proj_transform (NDC after w-divide)
//   - mpl3dNdcToFrac   == the view window set_top_view installs:
//                         NDC in [-0.095, 0.09] maps to [0, 1] per axis
//   - mpl3dDepthAlphas == art3d._zalpha (depthshade, 1 - 0.7 * norm)
//   - mpl3dSortOrder   == Path3DCollection's argsort(vzs)[::-1]
// The vertical axis is fixed to 'z' (the explorer does not expose
// vertical_axis) and the camera distance to dist = 10, exactly the
// values matplotlib uses for a default 3D axes.
// ---------------------------------------------------------------------------

/** One 3-D data point: a sensor position plus an optional measurement. */
export interface ThreeDPoint {
  x: number;
  y: number;
  z: number;
  /** An optional measurement to color the marker by. */
  value?: number;
  /** Optional human label shown on hover/readouts. */
  label?: string;
}

/**
 * A surface on a rectangular grid: x and y are the 1-D coordinate
 * vectors, z[i][j] is the height at (x[j], y[i]) — the np.meshgrid
 * convention (rows are y, columns are x) Part H pinned in mp-34.
 */
export interface ThreeDTerrain {
  x: number[];
  y: number[];
  z: number[][];
}

/** Explicit axis limits for a 3-D scene (max > min on every axis). */
export interface ThreeDLimits {
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
  zmin: number;
  zmax: number;
}

/** One scene of the 3-D camera explorer. */
export interface ThreeDScene {
  label: string;
  note?: string;
  sensors: ThreeDPoint[];
  terrain: ThreeDTerrain;
  limits: ThreeDLimits;
}

/** Normalize an angle in degrees to -180 < a <= 180 (art3d._norm_angle). */
export function mpl3dNormAngle(a: number): number {
  let r = (a + 360) % 360;
  if (r <= -180) r += 360;
  if (r > 180) r -= 360;
  return r;
}

/**
 * The box aspect matplotlib STORES after set_box_aspect(aspect, zoom):
 * the (4, 4, 3) default, normalized by the vector norm and scaled by
 * 1.8294640721620434 * zoom (the constant axes3d uses to match the
 * classic look). Verified: None -> (1.1429, 1.1429, 0.8571),
 * (1, 1, 1) -> (1.0562, 1.0562, 1.0562), zoom 1.5 -> 1.5x all.
 */
export function mpl3dBoxAspect(
  aspect: [number, number, number] | null,
  zoom: number,
): [number, number, number] {
  const a: [number, number, number] = aspect ?? [4, 4, 3];
  const norm = Math.hypot(a[0], a[1], a[2]);
  const scale = (1.8294640721620434 * zoom) / norm;
  return [a[0] * scale, a[1] * scale, a[2] * scale];
}

/** Camera + scene parameters for the projection matrix port. */
export interface ThreeDProjConfig {
  limits: ThreeDLimits;
  /** The STORED box aspect (already through mpl3dBoxAspect). */
  boxAspect: [number, number, number];
  elev: number;
  azim: number;
  roll: number;
  projType: "persp" | "ortho";
}

function dot3(a: number[], b: number[]): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function cross3(a: number[], b: number[]): number[] {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function mat4mul(A: number[][], B: number[][]): number[][] {
  const out: number[][] = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += A[i][k] * B[k][j];
      out[i][j] = s;
    }
  }
  return out;
}

/**
 * The 4x4 projection matrix Axes3D.get_proj() builds: worldM (data
 * ranges scaled by the box aspect) then viewM (the u/v/w camera basis
 * with the eye translated away) then persp/ortho projM. Vertical axis
 * fixed to 'z', camera distance 10, persp focal length 1 — the values a
 * default 3D axes uses. Verified against ax.get_proj() on the pinned
 * build across six camera configurations.
 */
export function mpl3dProjMatrix(cfg: ThreeDProjConfig): number[][] {
  const { limits, boxAspect } = cfg;

  // proj3d.world_transformation(xmin, xmax, ..., pb_aspect)
  const dx = (limits.xmax - limits.xmin) / boxAspect[0];
  const dy = (limits.ymax - limits.ymin) / boxAspect[1];
  const dz = (limits.zmax - limits.zmin) / boxAspect[2];
  const worldM: number[][] = [
    [1 / dx, 0, 0, -limits.xmin / dx],
    [0, 1 / dy, 0, -limits.ymin / dy],
    [0, 0, 1 / dz, -limits.zmin / dz],
    [0, 0, 0, 1],
  ];

  // get_proj: eye = R + dist * ps with R the box centre, dist = 10
  const dist = 10;
  const R = [0.5 * boxAspect[0], 0.5 * boxAspect[1], 0.5 * boxAspect[2]];
  const er = (cfg.elev * Math.PI) / 180;
  const ar = (cfg.azim * Math.PI) / 180;
  const ps = [Math.cos(er) * Math.cos(ar), Math.cos(er) * Math.sin(ar), Math.sin(er)];
  const eye = [R[0] + dist * ps[0], R[1] + dist * ps[1], R[2] + dist * ps[2]];

  // proj3d._view_axes(eye, R, V, roll) with V = +/-z (vertical_axis 'z')
  let w = [eye[0] - R[0], eye[1] - R[1], eye[2] - R[2]];
  const wn = Math.hypot(w[0], w[1], w[2]);
  w = [w[0] / wn, w[1] / wn, w[2] / wn];
  const elevRad = (mpl3dNormAngle(cfg.elev) * Math.PI) / 180;
  const V = [0, 0, Math.abs(elevRad) > Math.PI / 2 ? -1 : 1];
  let u = cross3(V, w);
  const un = Math.hypot(u[0], u[1], u[2]);
  u = [u[0] / un, u[1] / un, u[2] / un];
  const v0 = cross3(w, u);
  let v = v0;

  // roll: rotate u and v about w by -roll (camera roll inverts in world)
  const rollRad = (mpl3dNormAngle(cfg.roll) * Math.PI) / 180;
  if (rollRad !== 0) {
    const r = rotationAboutVector(w, -rollRad);
    u = [dot3(r[0], u), dot3(r[1], u), dot3(r[2], u)];
    v = [dot3(r[0], v), dot3(r[1], v), dot3(r[2], v)];
  }

  // proj3d._view_transformation_uvw(u, v, w, eye_focal); focal 1 => eye
  // rows are [u | -u.E], [v | -v.E], [w | -w.E] (Mr @ Mt with Mt = -E)
  const viewM: number[][] = [
    [u[0], u[1], u[2], -dot3(u, eye)],
    [v[0], v[1], v[2], -dot3(v, eye)],
    [w[0], w[1], w[2], -dot3(w, eye)],
    [0, 0, 0, 1],
  ];

  // persp/ortho with zfront = -dist, zback = +dist
  let projM: number[][];
  if (cfg.projType === "ortho") {
    const zf = -dist;
    const zb = dist;
    const a = -(zf + zb);
    const b = -(zf - zb);
    projM = [
      [2, 0, 0, 0],
      [0, 2, 0, 0],
      [0, 0, -2, 0],
      [0, 0, a, b],
    ];
  } else {
    const focal = 1;
    const zf = -dist;
    const zb = dist;
    const pb = (zf + zb) / (zf - zb);
    const pc = (-2 * (zf * zb)) / (zf - zb);
    projM = [
      [focal, 0, 0, 0],
      [0, focal, 0, 0],
      [0, 0, pb, pc],
      [0, 0, -1, 0],
    ];
  }

  return mat4mul(projM, mat4mul(viewM, worldM));
}

/** proj3d._rotation_about_vector(v, angle in radians) — 3x3 matrix. */
function rotationAboutVector(v: number[], angle: number): number[][] {
  const n = Math.hypot(v[0], v[1], v[2]);
  const vx = v[0] / n;
  const vy = v[1] / n;
  const vz = v[2] / n;
  const s = Math.sin(angle);
  const c = Math.cos(angle);
  const t = 2 * Math.sin(angle / 2) ** 2;
  return [
    [t * vx * vx + c, t * vx * vy - vz * s, t * vx * vz + vy * s],
    [t * vy * vx + vz * s, t * vy * vy + c, t * vy * vz - vx * s],
    [t * vz * vx - vy * s, t * vz * vy + vx * s, t * vz * vz + c],
  ];
}

/**
 * Project one data point through M (proj3d.proj_transform): returns
 * the NDC x/y (after the w-divide) plus the projected depth vzs the
 * depth sort uses. Larger vzs = farther from the camera.
 */
export function mpl3dProject(
  M: number[][],
  x: number,
  y: number,
  z: number,
): { ndcX: number; ndcY: number; vzs: number } {
  const vx = M[0][0] * x + M[0][1] * y + M[0][2] * z + M[0][3];
  const vy = M[1][0] * x + M[1][1] * y + M[1][2] * z + M[1][3];
  const vz = M[2][0] * x + M[2][1] * y + M[2][2] * z + M[2][3];
  const w = M[3][0] * x + M[3][1] * y + M[3][2] * z + M[3][3];
  return { ndcX: vx / w, ndcY: vy / w, vzs: vz / w };
}

/**
 * The screen mapping Axes3D installs via set_top_view: the projected
 * window [-0.095, 0.09] (0.185 wide, asymmetric so labels fit) maps to
 * the axes box [0, 1] per axis. Verified against transData readbacks.
 */
export function mpl3dNdcToFrac(ndcX: number, ndcY: number): [number, number] {
  return [(ndcX + 0.095) / 0.185, (ndcY + 0.095) / 0.185];
}

/**
 * Depthshade alphas (art3d._zalpha): 1 near, 0.3 far — the multiplier
 * is 1 - 0.7 * (vz - min) / (max - min), guarded for flat depth.
 */
export function mpl3dDepthAlphas(vzs: number[]): number[] {
  const lo = Math.min(...vzs);
  const hi = Math.max(...vzs);
  if (hi <= lo) return vzs.map(() => 1);
  return vzs.map((v) => 1 - 0.7 * ((v - lo) / (hi - lo)));
}

/**
 * The marker draw order Path3DCollection uses: vzs DESCENDING, so the
 * farthest marker paints first and the nearest paints last (on top).
 */
export function mpl3dSortOrder(vzs: number[]): number[] {
  return vzs.map((v, i) => [v, i] as const)
    .sort((a, b) => b[0] - a[0])
    .map((p) => p[1]);
}

/**
 * The camera (eye) position get_proj() uses, in DATA coordinates:
 * the box centre R = 0.5 * boxAspect plus dist=10 units along the
 * elev/azim direction. Verified against ax._eye on the pinned build
 * for all six fixture cameras.
 */
export function mpl3dEyePosition(
  boxAspect: [number, number, number],
  elev: number,
  azim: number,
): [number, number, number] {
  const dist = 10;
  const er = (elev * Math.PI) / 180;
  const ar = (azim * Math.PI) / 180;
  const ps = [Math.cos(er) * Math.cos(ar), Math.cos(er) * Math.sin(ar), Math.sin(er)];
  return [
    0.5 * boxAspect[0] + dist * ps[0],
    0.5 * boxAspect[1] + dist * ps[1],
    0.5 * boxAspect[2] + dist * ps[2],
  ];
}
