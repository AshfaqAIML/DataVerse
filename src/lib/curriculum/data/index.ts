/**
 * Curriculum registry data — assembly point.
 *
 * STATUS: schools A, C (C1) and E (E1) are authored; the remaining subjects
 * are queued curriculum authoring (see docs/content/CONTENT_SYSTEM.md §7).
 * The content pipeline joins lessons by subject slug + position + title, so
 * content authoring proceeds school-by-school without waiting for all 77.
 *
 * When every school file exists this module grows a full registry export
 * (CurriculumRegistry + validateRegistry gate) — the engine, graph and
 * validator in this folder are already built for it.
 */
import type { SubjectDef } from "../types";
import { SCHOOLS } from "./schools";
import { schoolA } from "./schools/a-programming";
import { schoolC } from "./schools/c-statistics";
import { schoolE } from "./schools/e-python-libraries";

export { SCHOOLS };

/** All subjects authored so far, across schools. */
export const availableSubjects: SubjectDef[] = [...schoolA, ...schoolC, ...schoolE];

export function subjectBySlug(slug: string): SubjectDef | null {
  return availableSubjects.find((s) => s.slug === slug) ?? null;
}

/** One flattened registry lesson, positioned within its subject. */
export interface RegistryLessonRef {
  subject: string;
  moduleIndex: number; // 1-based
  chapterIndex: number; // 1-based, within module
  lessonIndex: number; // 1-based, within chapter
  title: string;
  minutes: number;
  concepts: string[];
  summary: string;
  /** Curated exercises declared by the registry for this lesson. */
  exercises: number;
}

export function registryLessonsFor(subject: SubjectDef): RegistryLessonRef[] {
  const out: RegistryLessonRef[] = [];
  subject.modules.forEach((m, mi) =>
    m.chapters.forEach((c, ci) =>
      c.lessons.forEach((l, li) => {
        out.push({
          subject: subject.slug,
          moduleIndex: mi + 1,
          chapterIndex: ci + 1,
          lessonIndex: li + 1,
          title: l.title,
          minutes: l.minutes,
          concepts: l.concepts,
          summary: l.summary,
          exercises: l.exercises,
        });
      })
    )
  );
  return out;
}

export function findRegistryLesson(
  subjectSlug: string,
  moduleIndex: number,
  chapterIndex: number,
  lessonIndex: number
): RegistryLessonRef | null {
  const subject = subjectBySlug(subjectSlug);
  if (!subject) return null;
  return (
    registryLessonsFor(subject).find(
      (r) => r.moduleIndex === moduleIndex && r.chapterIndex === chapterIndex && r.lessonIndex === lessonIndex
    ) ?? null
  );
}

/** Lesson ref string: "<subject>/m<M>/c<C>/<I>". */
export function lessonRef(r: RegistryLessonRef): string {
  return `${r.subject}/m${r.moduleIndex}/c${r.chapterIndex}/${r.lessonIndex}`;
}
