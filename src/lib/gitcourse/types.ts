/**
 * Git & GitHub course content model.
 *
 * Reuses the proven base course content model (src/lib/course/types.ts)
 * unchanged — lessons, tiered exercises, module assessments and mini
 * projects all work exactly as they do for the Python course — and adds
 * exactly one course-level field the subject registry promises: the
 * end-of-subject final exam (30 minutes, 20 questions, pass mark 80%).
 *
 * Terminal sessions in this course are `lang: "bash"` code blocks: each
 * one is a REAL session, executed and captured by
 * scripts/verify-git-outputs.sh with pinned author/committer identities
 * and dates, so every hash and timestamp shown to learners is genuine
 * (and reproducible). Machine-dependent lines (anything varying between
 * machines, like install dialogs) never appear as claimed output.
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

export interface GitCourse extends Course {
  finalExam: FinalExam;
}
