"use client";

/**
 * The bridge between persisted academy state and the CurriculumEngine's
 * plain-data StudentState — including the python, sql and numpy subjects,
 * whose progress is derived from the interactive course stores
 * (src/lib/course/progress, src/lib/sqlcourse/progress,
 * src/lib/numpycourse/progress).
 */
import { useMemo } from "react";
import { PYTHON_COURSE } from "@/content/python";
import { allLessons, countLessons } from "@/lib/course/types";
import { SQL_COURSE } from "@/content/sql";
import { allLessons as sqlAllLessons, countLessons as sqlCountLessons } from "@/lib/sqlcourse/types";
import { NUMPY_COURSE } from "@/content/numpy";
import { allNumpyLessons, countNumpyLessons } from "@/lib/numpycourse/types";
import { curriculum } from "@/lib/curriculum/data";
import type { StudentState } from "@/lib/curriculum/types";
import { useCourseProgress } from "@/lib/course/progress";
import { useNumpyProgress } from "@/lib/numpycourse/progress";
import { useAcademy, type AcademySnapshot } from "./state";

/** Subjects with fully-authored interactive courses (registry-driven data). */
export const AUTHORED_COURSES: Record<string, { href: string; label: string; lessons: number; minutes: number }> = {
  python: {
    href: "#/course",
    label: "The Complete Python Programming Course",
    lessons: countLessons(PYTHON_COURSE),
    minutes: allLessons(PYTHON_COURSE).reduce((n, l) => n + l.lesson.minutes, 0),
  },
  sql: {
    href: "#/sql",
    label: "The Complete SQL & PostgreSQL Course",
    lessons: sqlCountLessons(SQL_COURSE),
    minutes: sqlAllLessons(SQL_COURSE).reduce((n, l) => n + l.lesson.minutes, 0),
  },
  numpy: {
    href: "#/numpy",
    label: "NumPy: The Complete Course",
    lessons: countNumpyLessons(NUMPY_COURSE),
    minutes: allNumpyLessons(NUMPY_COURSE).reduce((n, l) => n + l.lesson.minutes, 0),
  },
};

const PYTHON_COURSE_LESSONS = countLessons(PYTHON_COURSE);
const NUMPY_COURSE_LESSONS = countNumpyLessons(NUMPY_COURSE);

/** Pure assembly of the engine's StudentState from the persisted stores. */
export function studentState(
  academy: AcademySnapshot,
  courseLessonsDone: Record<string, true>,
  numpyLessonsDone: Record<string, true> = {},
): StudentState {
  const progress: StudentState["progress"] = {};

  for (const [slug, lessons] of Object.entries(academy.lessonDone)) {
    if (!curriculum.getSubject(slug)) continue; // stale keys after registry edits
    const done = Object.values(lessons).filter(Boolean).length;
    if (done <= 0) continue;
    const total = curriculum.lessonCount(slug);
    progress[slug] = {
      lessonsCompleted: Math.min(done, total),
      lessonsTotal: total,
      lastAccessedAt: academy.lastAccessedAt[slug],
      completedAt: done >= total ? (academy.lastAccessedAt[slug] ?? null) : null,
    };
  }

  // The python subject is mastered through its fully-authored course.
  const courseDone = allLessons(PYTHON_COURSE).filter((l) => courseLessonsDone[l.lesson.slug]).length;
  if (courseDone > 0 && !progress.python) {
    progress.python = {
      lessonsCompleted: courseDone,
      lessonsTotal: PYTHON_COURSE_LESSONS,
      lastAccessedAt: academy.lastAccessedAt.python,
      completedAt: courseDone >= PYTHON_COURSE_LESSONS ? (academy.lastAccessedAt.python ?? null) : null,
    };
  }

  // The numpy subject is mastered through its fully-authored course.
  const numpyDone = allNumpyLessons(NUMPY_COURSE).filter((l) => numpyLessonsDone[l.lesson.slug]).length;
  if (numpyDone > 0 && !progress.numpy) {
    progress.numpy = {
      lessonsCompleted: numpyDone,
      lessonsTotal: NUMPY_COURSE_LESSONS,
      lastAccessedAt: academy.lastAccessedAt.numpy,
      completedAt: numpyDone >= NUMPY_COURSE_LESSONS ? (academy.lastAccessedAt.numpy ?? null) : null,
    };
  }

  return { progress, placement: academy.placementScores, waived: academy.waived };
}

/** React hook: the live StudentState fed to the engine. */
export function useStudentState(): StudentState {
  const academy = useAcademy();
  const courseLessonsDone = useCourseProgress((s) => s.lessonsDone);
  const numpyLessonsDone = useNumpyProgress((s) => s.lessonsDone);
  return useMemo(
    () => studentState(academy, courseLessonsDone, numpyLessonsDone),
    [academy, courseLessonsDone, numpyLessonsDone],
  );
}
