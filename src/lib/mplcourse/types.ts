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
  | "boxplot";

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
}

export type MplBlock = Block | PlotDocBlock | PlotDemoBlock | PlotVizBlock;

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
