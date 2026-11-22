"use client";

/**
 * PythonExamView — the end-of-subject final exam page for the Complete
 * Python Programming Course (subject A1): the exam header, then the
 * shared exam panel bound to the Python course's own progress store.
 */
import { ArrowLeft } from "lucide-react";
import type { Course } from "@/lib/course/types";
import { allLessons } from "@/lib/course/types";
import { useCourseProgress } from "@/lib/course/progress";
import type { FinalExam } from "@/lib/finalcourse/types";
import { FinalExamPanel } from "@/components/finalcourse/quiz";

export function PythonExamView({
  course,
  exam,
  navigate,
}: {
  course: Course;
  exam: FinalExam;
  navigate: (hash: string) => void;
}) {
  const lessonsDone = useCourseProgress((s) => s.lessonsDone);
  const doneCount = allLessons(course).filter((l) => lessonsDone[l.lesson.slug]).length;
  const total = allLessons(course).length;

  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground" aria-label="Breadcrumb">
        <button onClick={() => navigate("#/course")} className="hover:text-foreground hover:underline">
          Python course
        </button>
        <span aria-hidden>/</span>
        <span className="text-foreground">Final exam</span>
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {exam.title}
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            The paper covers every part in course order, A through J, rising from recall to application to transfer.
            You have completed {doneCount} of {total} lessons; the exam is open regardless, but it is kindest to
            learners who have finished the course.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("#/course")}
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
        design={{ useProgress: useCourseProgress }}
      />
    </div>
  );
}
