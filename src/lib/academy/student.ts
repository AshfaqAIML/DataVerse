"use client";

/**
 * The bridge between persisted academy state and the CurriculumEngine's
 * plain-data StudentState — including the python, sql, numpy and
 * classical-ai subjects, whose progress is derived from the interactive
 * course stores (src/lib/course/progress, src/lib/sqlcourse/progress,
 * src/lib/numpycourse/progress, src/lib/classicalai/progress).
 *
 * The Classical AI school's six registry subjects are bridged onto the
 * Classical AI course (one part per subject), so each subject's page
 * shows "Start the interactive course" with its part's live lesson count.
 * School H's six subjects are bridged onto the Data Visualization course
 * the same way (each subject mapped to the part that most advances it).
 */
import { useMemo } from "react";
import { PYTHON_COURSE } from "@/content/python";
import { allLessons, countLessons } from "@/lib/course/types";
import { SQL_COURSE } from "@/content/sql";
import { allLessons as sqlAllLessons, countLessons as sqlCountLessons } from "@/lib/sqlcourse/types";
import { NUMPY_COURSE } from "@/content/numpy";
import { allNumpyLessons, countNumpyLessons } from "@/lib/numpycourse/types";
import { GIT_COURSE } from "@/content/git";
import { JUPYTER_COURSE } from "@/content/jupyter";
import { PROGFUND_COURSE } from "@/content/progfund";
import { CLASSICAL_AI_COURSE } from "@/content/classical-ai";
import { allClassicalLessons, countClassicalLessons } from "@/lib/classicalai/types";
import { DATA_VIZ_COURSE } from "@/content/dataviz";
import { allDataVizLessons } from "@/lib/dataviz/types";
import { MATH_COURSE } from "@/content/math";
import { allMathLessons } from "@/lib/mathcourse/types";
import { STATS_COURSE } from "@/content/stats";
import { allStatLessons } from "@/lib/statscourse/types";
import { DATA_COURSE } from "@/content/data-analysis";
import { allLessons as dataAllLessons } from "@/lib/course/types";
import { MPL_COURSE } from "@/content/matplotlib";
import { allMplLessons } from "@/lib/mplcourse/types";
import { curriculum } from "@/lib/curriculum/data";
import type { StudentState } from "@/lib/curriculum/types";
import { useCourseProgress } from "@/lib/course/progress";
import { useNumpyProgress } from "@/lib/numpycourse/progress";
import { useClassicalProgress } from "@/lib/classicalai/progress";
import { useGitProgress } from "@/lib/gitcourse/progress";
import { useMathProgress } from "@/lib/mathcourse/progress";
import { useStatsProgress } from "@/lib/statscourse/progress";
import { useAcademy, type AcademySnapshot } from "./state";

/** Per-subject bridging data for the Classical AI course (one part per subject). */
function classicalSubjectBridge(): Record<string, { href: string; label: string; lessons: number; minutes: number }> {
  const out: Record<string, { href: string; label: string; lessons: number; minutes: number }> = {};
  for (const part of CLASSICAL_AI_COURSE.parts) {
    const subject = curriculum.getSubject(part.subjectSlug);
    if (!subject) continue;
    const lessons = allClassicalLessons({
      ...CLASSICAL_AI_COURSE,
      parts: [part],
    });
    out[part.subjectSlug] = {
      href: `#/classical/part/${part.letter}`,
      label: `${CLASSICAL_AI_COURSE.title} — Part ${part.letter}: ${part.title}`,
      lessons: lessons.length,
      minutes: lessons.reduce((n, l) => n + l.lesson.minutes, 0),
    };
  }
  return out;
}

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
  "git-github": {
    href: "#/git",
    label: "Git & GitHub: The Complete Course",
    lessons: countLessons(GIT_COURSE),
    minutes: allLessons(GIT_COURSE).reduce((n, l) => n + l.lesson.minutes, 0),
  },
  "jupyter-notebook": {
    href: "#/jupyter",
    label: "Jupyter Notebook: The Complete Course",
    lessons: allLessons(JUPYTER_COURSE).length,
    minutes: allLessons(JUPYTER_COURSE).reduce((n, l) => n + l.lesson.minutes, 0),
  },
  "programming-fundamentals": {
    href: "#/progfund",
    label: "Programming Fundamentals: The Complete Course",
    lessons: allLessons(PROGFUND_COURSE).length,
    minutes: allLessons(PROGFUND_COURSE).reduce((n, l) => n + l.lesson.minutes, 0),
  },
  ...classicalSubjectBridge(),
  ...vizSubjectBridge(),
  ...mathSubjectBridge(),
  ...statsSubjectBridge(),
  ...dataSubjectBridge(),
  ...mplSubjectBridge(),
};

/** Per-subject bridging data for the Statistics course (School C's eleven
 * subjects, each mapped to the part that most advances it — the part's
 * `subjects` field is the source of truth, verified by the verifier). */
function statsSubjectBridge(): Record<string, { href: string; label: string; lessons: number; minutes: number }> {
  const out: Record<string, { href: string; label: string; lessons: number; minutes: number }> = {};
  for (const part of STATS_COURSE.parts) {
    const lessons = allStatLessons({ ...STATS_COURSE, parts: [part] });
    for (const subjectSlug of part.subjects) {
      const subject = curriculum.getSubject(subjectSlug);
      if (!subject) continue;
      out[subjectSlug] = {
        href: `#/stats/part/${part.letter}`,
        label: `${STATS_COURSE.title} — Part ${part.letter}: ${part.title}`,
        lessons: lessons.length,
        minutes: lessons.reduce((n, l) => n + l.lesson.minutes, 0),
      };
    }
  }
  return out;
}

/** Per-subject bridging data for the Mathematics course (School B subjects mapped to the part that most advances them). */
function mathSubjectBridge(): Record<string, { href: string; label: string; lessons: number; minutes: number }> {
  const partFor: Record<string, string> = {
    "arithmetic-foundations": "A", // numbers, fractions, decimals, ratios, proportions
    "fractions-percentages": "A", // a-02 Fractions, a-03 Decimals, a-04 Percentages
    "algebra-fundamentals": "B", // b-01 Variables, b-02 Expressions
    "equations-inequalities": "B", // b-03..b-06 Equations through Quadratics
    "functions-graphs": "B", // b-07..b-09 Functions, Graphs, Polynomials
    "exponents-logarithms": "A", // a-07 Powers, a-08 Roots, a-09 Logarithms
    "trigonometry": "E", // e-01 Basic Trigonometry
    "vectors-matrices": "C", // c-01..c-09 vectors through inverses
    "linear-algebra": "C", // the whole linear-algebra part, c-10..c-12 at its peak
    "calculus": "D", // the full calculus arc
    "optimization": "D", // d-10 Optimization, d-11 Gradient Descent
  };
  const out: Record<string, { href: string; label: string; lessons: number; minutes: number }> = {};
  for (const [slug, letter] of Object.entries(partFor)) {
    const part = MATH_COURSE.parts.find((p) => p.letter === letter);
    const subject = curriculum.getSubject(slug);
    if (!part || !subject) continue;
    const lessons = allMathLessons({ ...MATH_COURSE, parts: [part] });
    out[slug] = {
      href: `#/math/part/${part.letter}`,
      label: `${MATH_COURSE.title} — Part ${part.letter}: ${part.title}`,
      lessons: lessons.length,
      minutes: lessons.reduce((n, l) => n + l.lesson.minutes, 0),
    };
  }
  return out;
}

/** Per-subject bridging data for the Data Visualization course (subjects mapped to the part that most advances them). */
function vizSubjectBridge(): Record<string, { href: string; label: string; lessons: number; minutes: number }> {
  const partFor: Record<string, string> = {
    "visualization-principles": "A", // Foundations
    "statistical-charts": "B", // Matplotlib — the foundational charting tool
    "dashboard-design": "E", // the BI decision layer (Dash delivery lives in D)
    "data-storytelling": "E",
    "power-bi": "E",
    "tableau": "E",
  };
  const out: Record<string, { href: string; label: string; lessons: number; minutes: number }> = {};
  for (const [slug, letter] of Object.entries(partFor)) {
    const part = DATA_VIZ_COURSE.parts.find((p) => p.letter === letter);
    const subject = curriculum.getSubject(slug);
    if (!part || !subject) continue;
    const lessons = allDataVizLessons({ ...DATA_VIZ_COURSE, parts: [part] });
    out[slug] = {
      href: `#/viz/part/${part.letter}`,
      label: `${DATA_VIZ_COURSE.title} — Part ${part.letter}: ${part.title}`,
      lessons: lessons.length,
      minutes: lessons.reduce((n, l) => n + l.lesson.minutes, 0),
    };
  }
  return out;
}

/** Per-subject bridging data for the Data Analysis course (School D subjects mapped
 * to the part that most advances them — a part bridges its subjects only once shipped). */
function dataSubjectBridge(): Record<string, { href: string; label: string; lessons: number; minutes: number }> {
  // Part A: Questions Before Data — analytical thinking + the fundamentals.
  const partFor: Record<string, string> = {
    "analytical-thinking": "A",
    "data-analytics-fundamentals": "A",
  };
  const out: Record<string, { href: string; label: string; lessons: number; minutes: number }> = {};
  for (const [slug, letter] of Object.entries(partFor)) {
    const part = DATA_COURSE.parts.find((p) => p.letter === letter);
    const subject = curriculum.getSubject(slug);
    if (!part || !subject) continue;
    const lessons = dataAllLessons({ ...DATA_COURSE, parts: [part] });
    out[slug] = {
      href: `#/data/part/${part.letter}`,
      label: `${DATA_COURSE.title} — Part ${part.letter}: ${part.title}`,
      lessons: lessons.length,
      minutes: lessons.reduce((n, l) => n + l.lesson.minutes, 0),
    };
  }
  return out;
}

const PYTHON_COURSE_LESSONS = countLessons(PYTHON_COURSE);
const NUMPY_COURSE_LESSONS = countNumpyLessons(NUMPY_COURSE);

/** School E's matplotlib subject bridges to its standalone course. Only
 *  shipped parts count toward the live lesson numbers, so the subject
 *  page never promises content that does not exist. */
function mplSubjectBridge(): Record<string, { href: string; label: string; lessons: number; minutes: number }> {
  const out: Record<string, { href: string; label: string; lessons: number; minutes: number }> = {};
  const subject = curriculum.getSubject("matplotlib");
  if (!subject) return out;
  const lessons = allMplLessons(MPL_COURSE);
  out["matplotlib"] = {
    href: "#/matplotlib",
    label: MPL_COURSE.title,
    lessons: lessons.length,
    minutes: lessons.reduce((n, l) => n + l.lesson.minutes, 0),
  };
  return out;
}

/**
 * The deduplicated course list for navigation surfaces (footer, mobile
 * sheet, search palette). AUTHORED_COURSES itself keeps one entry per
 * bridged subject — that is what powers per-subject progress — but
 * rendering it raw would print the Classical AI and Data Visualization
 * courses six times each in a menu.
 */
export const DISPLAY_COURSES: Array<{ href: string; label: string; lessons: number; minutes: number }> = (() => {
  const seen = new Map<string, { href: string; label: string; lessons: number; minutes: number }>();
  for (const entry of Object.values(AUTHORED_COURSES)) {
    const first = entry.href.split("/").slice(0, 3).join("/");
    if (!seen.has(first)) seen.set(first, entry);
  }
  // per-part entries (classical, viz) collapse to their course home with
  // the whole course's counters, so menus list the course once
  const out: Array<{ href: string; label: string; lessons: number; minutes: number }> = [];
  for (const e of seen.values()) {
    if (e.href.startsWith("#/classical/part/")) {
      out.push({
        ...e,
        href: "#/classical",
        label: CLASSICAL_AI_COURSE.title,
        lessons: countClassicalLessons(CLASSICAL_AI_COURSE),
        minutes: allClassicalLessons(CLASSICAL_AI_COURSE).reduce((n, l) => n + l.lesson.minutes, 0),
      });
    } else if (e.href.startsWith("#/viz/part/")) {
      out.push({
        ...e,
        href: "#/viz",
        label: DATA_VIZ_COURSE.title,
        lessons: allDataVizLessons(DATA_VIZ_COURSE).length,
        minutes: allDataVizLessons(DATA_VIZ_COURSE).reduce((n, r) => n + r.lesson.minutes, 0),
      });
    } else if (e.href.startsWith("#/math/part/")) {
      out.push({
        ...e,
        href: "#/math",
        label: MATH_COURSE.title,
        lessons: allMathLessons(MATH_COURSE).length,
        minutes: allMathLessons(MATH_COURSE).reduce((n, l) => n + l.lesson.minutes, 0),
      });
    } else if (e.href.startsWith("#/stats/part/")) {
      out.push({
        ...e,
        href: "#/stats",
        label: STATS_COURSE.title,
        lessons: allStatLessons(STATS_COURSE).length,
        minutes: allStatLessons(STATS_COURSE).reduce((n, l) => n + l.lesson.minutes, 0),
      });
    } else if (e.href.startsWith("#/data/part/")) {
      // the data course's subject bridge is per-part; menus list the course
      // home once, like every other programme entry
      out.push({
        ...e,
        href: "#/data",
        label: DATA_COURSE.title,
        lessons: dataAllLessons(DATA_COURSE).length,
        minutes: dataAllLessons(DATA_COURSE).reduce((n, l) => n + l.lesson.minutes, 0),
      });
    } else {
      out.push(e);
    }
  }
  return out;
})();

/** Pure assembly of the engine's StudentState from the persisted stores. */
export function studentState(
  academy: AcademySnapshot,
  courseLessonsDone: Record<string, true>,
  numpyLessonsDone: Record<string, true> = {},
  classicalLessonsDone: Record<string, true> = {},
  gitLessonsDone: Record<string, true> = {},
  mathLessonsDone: Record<string, true> = {},
  statsLessonsDone: Record<string, true> = {},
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

  // The git-github subject is mastered through its fully-authored course.
  const GIT_COURSE_LESSONS = countLessons(GIT_COURSE);
  const gitDone = allLessons(GIT_COURSE).filter((l) => gitLessonsDone[l.lesson.slug]).length;
  if (gitDone > 0 && !progress["git-github"]) {
    progress["git-github"] = {
      lessonsCompleted: gitDone,
      lessonsTotal: GIT_COURSE_LESSONS,
      lastAccessedAt: academy.lastAccessedAt["git-github"],
      completedAt: gitDone >= GIT_COURSE_LESSONS ? (academy.lastAccessedAt["git-github"] ?? null) : null,
    };
  }

  // The Classical AI school's six subjects, through the school's course.
  // Course parts stand in for their registry subjects: progress is the
  // course lessons completed, measured against the registry syllabus
  // total (the interactive course covers the subject's core lessons).
  for (const part of CLASSICAL_AI_COURSE.parts) {
    const partLessons = allClassicalLessons({ ...CLASSICAL_AI_COURSE, parts: [part] });
    const done = partLessons.filter((l) => classicalLessonsDone[l.lesson.slug]).length;
    if (done > 0) {
      const total = curriculum.lessonCount(part.subjectSlug);
      progress[part.subjectSlug] = {
        lessonsCompleted: Math.min(done, total),
        lessonsTotal: total,
        lastAccessedAt: academy.lastAccessedAt[part.subjectSlug],
        completedAt: done >= total ? (academy.lastAccessedAt[part.subjectSlug] ?? null) : null,
      };
    }
  }

  // The Mathematics school's eleven subjects, through the school's course.
  // Course parts stand in for their registry subjects (the viz/classical
  // pattern): progress is the bridged part's course lessons completed,
  // measured against the registry syllabus total.
  for (const [slug, entry] of Object.entries(mathSubjectBridge())) {
    const letter = entry.href.slice("#/math/part/".length);
    const part = MATH_COURSE.parts.find((p) => p.letter === letter);
    if (!part) continue;
    const partLessons = allMathLessons({ ...MATH_COURSE, parts: [part] });
    const done = partLessons.filter((l) => mathLessonsDone[l.lesson.slug]).length;
    if (done > 0) {
      const total = curriculum.lessonCount(slug);
      progress[slug] = {
        lessonsCompleted: Math.min(done, total),
        lessonsTotal: total,
        lastAccessedAt: academy.lastAccessedAt[slug],
        completedAt: done >= total ? (academy.lastAccessedAt[slug] ?? null) : null,
      };
    }
  }

  // The Statistics school's eleven subjects, through the school's course
  // (the math bridge pattern): each part stands in for the subjects it
  // advances; progress is the bridged part's course lessons completed,
  // measured against the registry syllabus total.
  for (const part of STATS_COURSE.parts) {
    const partLessons = allStatLessons({ ...STATS_COURSE, parts: [part] });
    const done = partLessons.filter((l) => statsLessonsDone[l.lesson.slug]).length;
    if (done <= 0) continue;
    for (const subjectSlug of part.subjects) {
      if (!curriculum.getSubject(subjectSlug)) continue;
      const total = curriculum.lessonCount(subjectSlug);
      progress[subjectSlug] = {
        lessonsCompleted: Math.min(done, total),
        lessonsTotal: total,
        lastAccessedAt: academy.lastAccessedAt[subjectSlug],
        completedAt: done >= total ? (academy.lastAccessedAt[subjectSlug] ?? null) : null,
      };
    }
  }

  return { progress, placement: academy.placementScores, waived: academy.waived };
}

/** React hook: the live StudentState fed to the engine. */
export function useStudentState(): StudentState {
  const academy = useAcademy();
  const courseLessonsDone = useCourseProgress((s) => s.lessonsDone);
  const numpyLessonsDone = useNumpyProgress((s) => s.lessonsDone);
  const classicalLessonsDone = useClassicalProgress((s) => s.lessonsDone);
  const gitLessonsDone = useGitProgress((s) => s.lessonsDone);
  const mathLessonsDone = useMathProgress((s) => s.lessonsDone);
  const statsLessonsDone = useStatsProgress((s) => s.lessonsDone);
  return useMemo(
    () => studentState(academy, courseLessonsDone, numpyLessonsDone, classicalLessonsDone, gitLessonsDone, mathLessonsDone, statsLessonsDone),
    [academy, courseLessonsDone, numpyLessonsDone, classicalLessonsDone, gitLessonsDone, mathLessonsDone, statsLessonsDone],
  );
}
