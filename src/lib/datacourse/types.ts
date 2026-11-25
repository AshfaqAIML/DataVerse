/**
 * Data Analysis course content model.
 *
 * Reuses the proven base course content model (src/lib/course/types.ts)
 * unchanged — lessons, tiered exercises, part assessments and mini projects
 * all work exactly as they do for the Python course. The end-of-course final
 * exam (the registry's promise for the subject family) is added when Part H
 * ships; until then the course is a plain Course, and no exam card renders.
 *
 * Authoring law: agent-ctx/DATA-AUTHORING-MASTER.md.
 */
import type { Course } from "@/lib/course/types";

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
} from "@/lib/course/types";

/** The course as it exists today (no final exam until Part H ships). */
export type DataCourse = Course;
