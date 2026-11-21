"use client";

/**
 * FinalExamView — the end-of-subject final exam page for any
 * final-course-engine course: the exam header, then the exam panel.
 */
import { ArrowLeft } from "lucide-react";
import type { FinalCourse } from "@/lib/finalcourse/types";
import { allLessons } from "@/lib/course/types";
import type { CourseDesign } from "./design";
import { FinalExamPanel } from "./quiz";

export function FinalExamView({
  course,
  design,
  navigate,
}: {
  course: FinalCourse;
  design: CourseDesign;
  navigate: (hash: string) => void;
}) {
  const lessonsDone = design.useProgress((s) => s.lessonsDone);
  const doneCount = allLessons(course).filter((l) => lessonsDone[l.lesson.slug]).length;
  const total = allLessons(course).length;

  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground" aria-label="Breadcrumb">
        <button onClick={() => navigate(`#/${design.routeKey}`)} className="hover:text-foreground hover:underline">
          {design.breadcrumbName}
        </button>
        <span aria-hidden>/</span>
        <span className="text-foreground">Final exam</span>
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {course.finalExam.title}
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            The paper covers every module in course order, rising from recall to application to transfer. You have
            completed {doneCount} of {total} lessons; the exam is open regardless, but it is kindest to learners who
            have finished the course.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate(`#/${design.routeKey}`)}
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted/50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to the course home
        </button>
      </div>

      <FinalExamPanel
        title={course.finalExam.title}
        minutes={course.finalExam.minutes}
        questions={course.finalExam.questions}
        passMark={course.finalExam.passMark}
        design={design}
      />
    </div>
  );
}
