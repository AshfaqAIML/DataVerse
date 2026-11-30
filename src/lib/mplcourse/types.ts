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
  | "norm";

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

export interface ColorblindPalette {
  /** Palette name, e.g. "Okabe-Ito (colorblind-safe)". */
  name: string;
  /** Hex colors. */
  colors: string[];
  /** One line: why it is or is not safe. */
  note?: string;
}

export interface PlotVizBlock {
  kind: "plotViz";
  title: string;
  caption?: string;
  mode: PlotVizMode;
  /** subplots mode: the grids to explore (required for that mode). */
  presets?: SubplotsPreset[];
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
