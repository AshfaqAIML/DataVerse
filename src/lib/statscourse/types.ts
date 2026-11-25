/**
 * Statistics course content model — the contract for
 * "Statistics for Data Science" (School C).
 *
 * Mirrors the Mathematics course's pedagogy contract (the ten steps), with
 * one deliberate difference: the interactive visuals are the Statistics
 * Visual Library (src/components/viz/stats-viz.tsx) plus the shared
 * FunctionGraph and static svgfig figures.
 *
 * The ten steps, enforced by the type system and the verifier
 * (scripts/verify-stats-outputs.ts):
 *
 *     1. analogy        — an everyday scene, then the bridge
 *     2. intuition      — the idea in plain words, zero jargon
 *     3. terminology    — plain words first, proper names second
 *     4. visuals        — a lab / graph / figure you can move
 *     5. derivation     — where the formula comes from, no leaps
 *     6. examples       — worked numbers, checked in Python
 *     7. programming    — the same idea as real, executed code
 *     8. practiceConnection — where modern data work uses it
 *     9. exercises      — tiered practice, full solutions
 *    10. quiz           — three knowledge-check questions
 *
 * No fake output: every Python `output` was produced by actually running
 * the code (scripts/verify-stats-outputs.ts proves it, `--fix` fills it).
 */
import type { FigureSpec, GraphSpec } from "@/lib/mathcourse/types";

/** Interactive laboratory kinds — the Statistics Visual Library. */
export type StatLabKind =
  | "histogram" // bins, count/density, mean & median markers
  | "boxplot" // five-number summary; draggable points
  | "distribution" // pmf/pdf + cdf of six named distributions
  | "normal" // mu, sigma, shaded probability, 68-95-99.7
  | "sampling" // population -> sample means; the CLT, live
  | "confidence" // many intervals; coverage vs nominal level
  | "hypothesis" // z/t test built from its parts; p-value logic
  | "correlation" // Pearson r on points you can drag away
  | "regression" // OLS line, residuals, literal squared residuals
  | "probability"; // coin/die/urn experiments; empirical -> theory

/** Step 4 — the visual representations of a lesson (at least one). */
export type StatsVisual =
  | { kind: "graph"; spec: GraphSpec }
  | { kind: "lab"; lab: StatLabKind; title?: string }
  | { kind: "figure"; spec: FigureSpec }
  /** an interactive ML Laboratory demonstration, embedded in the lesson */
  | { kind: "mlviz"; vizId: string; title?: string };

export type StatDifficulty = "beginner" | "intermediate" | "advanced";

/** Step 3 — terminology: plain words first, formal words second. */
export interface StatTermDef {
  term: string;
  /** The symbol statisticians write, e.g. "μ", "σ", "p̂". */
  symbol?: string;
  plain: string;
  formal: string;
}

/** One step of a derivation: what we do, the line we write, why it is legal. */
export interface StatDerivationStep {
  do: string;
  math: string;
  why?: string;
}

/** Step 5 — where the formula comes from. */
export interface StatDerivation {
  title: string;
  intro: string;
  steps: StatDerivationStep[]; // 3-8 steps
  result: string;
}

/** One step of a worked example. */
export interface StatExampleStep {
  do: string;
  math: string;
}

/** Step 6 — a fully worked numerical example. */
export interface StatWorkedExample {
  title: string;
  problem: string;
  steps: StatExampleStep[]; // 2-6 steps
  answer: string;
  /** Optional machine-verified Python check of the same numbers. */
  check?: { code: string; output: string; note?: string };
}

/** Step 7 — the same idea done in Python. */
export interface StatProgramming {
  intro: string;
  code: string;
  output: string; // REAL output — never hand-written
  explanation: string[];
}

/** Step 8 — where modern data work uses this idea. */
export interface StatPracticeConnection {
  title: string;
  body: string[]; // 2-4 paragraphs
  usedBy: string[]; // named methods/tools, e.g. ["A/B testing", "Naive Bayes"]
}

/** Steps 9 + 10 — practice with a detailed worked solution. */
export interface StatExercise {
  /** "sa-01-e1" style: unique across the course. */
  id: string;
  tier: StatDifficulty;
  title: string;
  prompt: string;
  hint?: string;
  starter?: string;
  solution: {
    approach: string;
    steps: StatExampleStep[];
    answer: string;
    check?: { code: string; output: string };
  };
}

/** Lesson knowledge-check question (also feeds the revision radar). */
export interface StatQuizQuestion {
  id: string; // "sa-01-q1"
  prompt: string;
  options: string[]; // 3-4, exactly one correct
  correctIndex: number;
  explanation: string;
}

/** Step 1 — the everyday analogy every lesson opens with. */
export interface StatAnalogy {
  scene: string;
  bridge: string;
}

/** A misconception a cautious learner actually holds. */
export interface StatMisconception {
  myth: string;
  why: string;
  reality: string;
}

/** THE lesson contract. Every field is required and verified. */
export interface StatLesson {
  /** "sa-01" .. "se-08" — the part letter prefixed with s (s for statistics). */
  slug: string;
  title: string;
  minutes: number;
  summary: string;
  objectives: string[]; // 3-5
  /** Lesson slugs this one builds on. Forward-only, acyclic (verifier-enforced). */
  prerequisites: string[];

  analogy: StatAnalogy; // 1
  intuition: string[]; // 2 — 2-4 paragraphs
  terminology: StatTermDef[]; // 3 — 3-6 terms
  visuals: StatsVisual[]; // 4 — 1-3 visuals
  derivation: StatDerivation; // 5
  examples: StatWorkedExample[]; // 6 — 1-2 examples
  programming: StatProgramming; // 7
  practiceConnection: StatPracticeConnection; // 8
  exercises: StatExercise[]; // 9 — >= 3, tiered
  quiz: StatQuizQuestion[]; // 10 — exactly 3

  misconceptions: StatMisconception[]; // 2-4
  takeaways: string[]; // 3-5
}

/** Part-level assessment (the checkpoint after a part's lessons). */
export interface StatAssessment {
  questions: StatQuizQuestion[]; // 6 per part
}

/** Part-level workshop: a Python project that uses the part's statistics. */
export interface StatWorkshop {
  title: string;
  brief: string;
  requirements: string[]; // 4-6
  steps: string[]; // 4-6 guided steps
  starter: string;
  solution: string;
  expectedOutput: string;
  concepts: string[];
}

export interface StatPart {
  /** "A" .. "E". */
  letter: string;
  title: string;
  tagline: string;
  description: string;
  outcomes: string[]; // 3-5
  /** The registry subjects this part advances (for the bridge + UI). */
  subjects: string[];
  lessons: StatLesson[];
  assessment: StatAssessment;
  workshop: StatWorkshop;
}

/** The prerequisite diagnostic that opens the course. */
export interface StatDiagnosticQuestion {
  id: string; // "sdiag-01"
  part: string; // "A" .. "E"
  gates: string; // lesson slug that teaches this idea
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface StatDiagnosticSpec {
  intro: string;
  /** 23 questions: 6 on A, 6 on B, 4 on C, 4 on D, 3 on E (pinned). */
  questions: StatDiagnosticQuestion[];
}

export interface StatCourse {
  slug: "stats";
  title: string;
  subtitle: string;
  description: string;
  parts: StatPart[];
  diagnostic: StatDiagnosticSpec;
}

// ---------------------------------------------------------------------------
// Navigation helpers (mirror the other course contracts)
// ---------------------------------------------------------------------------

export interface StatLessonRef {
  part: StatPart;
  lesson: StatLesson;
  index: number;
}

export function findStatLesson(course: StatCourse, slug: string): StatLessonRef | null {
  for (const part of course.parts) {
    const index = part.lessons.findIndex((l) => l.slug === slug);
    if (index !== -1) return { part, lesson: part.lessons[index], index };
  }
  return null;
}

export function allStatLessons(course: StatCourse): StatLessonRef[] {
  const out: StatLessonRef[] = [];
  for (const part of course.parts) {
    part.lessons.forEach((lesson, index) => out.push({ part, lesson, index }));
  }
  return out;
}

export function neighborStatLesson(course: StatCourse, slug: string, dir: 1 | -1): StatLessonRef | null {
  const flat = allStatLessons(course);
  const at = flat.findIndex((l) => l.lesson.slug === slug);
  if (at === -1) return null;
  return flat[at + dir] ?? null;
}

export function countStatLessons(course: StatCourse): number {
  return allStatLessons(course).length;
}

export function statCourseMinutes(course: StatCourse): number {
  return allStatLessons(course).reduce((n, l) => n + l.lesson.minutes, 0);
}

/** All lessons a slug transitively depends on (its ancestor set). */
export function statPrerequisiteClosure(course: StatCourse, slug: string): Set<string> {
  const bySlug = new Map<string, StatLesson>(
    allStatLessons(course).map((l) => [l.lesson.slug, l.lesson])
  );
  const seen = new Set<string>();
  const stack = [...(bySlug.get(slug)?.prerequisites ?? [])];
  while (stack.length > 0) {
    const cur = stack.pop()!;
    if (seen.has(cur)) continue;
    seen.add(cur);
    const lesson = bySlug.get(cur);
    if (lesson) stack.push(...lesson.prerequisites);
  }
  return seen;
}
