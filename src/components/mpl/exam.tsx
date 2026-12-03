"use client";

/**
 * MplExamView — the end-of-subject final exam page for "Matplotlib: The
 * Complete Course" (the Matplotlib Final): the exam header, then the
 * shared exam panel bound to this course's own progress store.
 *
 * The view is registered only when the course is complete (all 18 parts,
 * 78 lessons — see the home view's eligibility card), matching the
 * standing course decision: the final exam ships with Part R.
 */
import { ArrowLeft, GraduationCap } from "lucide-react";
import type { MplCourse } from "@/lib/mplcourse/types";
import { allMplLessons } from "@/lib/mplcourse/types";
import { useMplProgress } from "@/lib/mplcourse/progress";
import type { FinalExam } from "@/lib/finalcourse/types";
import { FinalExamPanel } from "@/components/finalcourse/quiz";

export function MplExamView({
  course,
  exam,
  navigate,
}: {
  course: MplCourse;
  exam: FinalExam;
  navigate: (hash: string) => void;
}) {
  const lessonsDone = useMplProgress((s) => s.lessonsDone);
  const flat = allMplLessons(course);
  const doneCount = flat.filter((l) => lessonsDone[l.lesson.slug]).length;
  const total = flat.length;

  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground" aria-label="Breadcrumb">
        <button onClick={() => navigate("#/matplotlib")} className="hover:text-foreground hover:underline">
          Matplotlib course
        </button>
        <span aria-hidden>/</span>
        <span className="text-foreground">Final exam</span>
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-teal-700 dark:text-teal-400" />
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {exam.title}
            </h1>
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            The end-of-subject assessment: one question for each of the eighteen parts A through R,
            plus two integrative questions that combine them — rising from concept recognition to
            practical decision-making. You have completed {doneCount} of {total} published lessons;
            the exam is open to you now that all 18 parts are registered, but it is kindest to
            learners who have finished the course.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("#/matplotlib")}
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted/50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to the course home
        </button>
      </div>

      <FinalExamPanel
        title={exam.title}
        minutes={exam.minutes}
        questions={exam.questions}
        passMark={exam.passMark}
        design={{ useProgress: useMplProgress }}
      />
    </div>
  );
}
