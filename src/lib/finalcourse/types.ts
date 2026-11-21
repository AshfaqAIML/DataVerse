/**
 * Final-course content model — shared by every course that carries the
 * registry's end-of-subject final exam (Jupyter Notebook, Programming
 * Fundamentals, and any course authored the same way after them).
 *
 * This is the proven Git & GitHub course shape (src/lib/gitcourse),
 * generalized unchanged: the base course content model
 * (src/lib/course/types.ts) plus exactly one course-level field —
 * the final exam the subject registry promises.
 */
import type { Course, QuizQuestion } from "@/lib/course/types";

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

export interface FinalExam {
  title: string;
  minutes: number;
  questions: QuizQuestion[];
  /** Percentage needed to pass, e.g. 80. */
  passMark: number;
}

/** A Course with the registry's end-of-subject final exam attached. */
export interface FinalCourse extends Course {
  finalExam: FinalExam;
}
