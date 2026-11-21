"use client";

/**
 * GitExamView — the Git & GitHub end-of-subject final exam page:
 * the course header, then the 20-question exam panel.
 */
import { ArrowLeft } from "lucide-react";
import type { GitCourse } from "@/lib/gitcourse/types";
import { useGitProgress } from "@/lib/gitcourse/progress";
import { allLessons } from "@/lib/course/types";
import { GitExamPanel } from "./quiz";

export function GitExamView({ course, navigate }: { course: GitCourse; navigate: (hash: string) => void }) {
  const lessonsDone = useGitProgress((s) => s.lessonsDone);
  const doneCount = allLessons(course).filter((l) => lessonsDone[l.lesson.slug]).length;
  const total = allLessons(course).length;

  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground" aria-label="Breadcrumb">
        <button onClick={() => navigate("#/git")} className="hover:text-foreground hover:underline">
          Git &amp; GitHub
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
            The paper covers both modules in order — Part A first, then Part B — rising from recall to application to
            transfer. You have completed {doneCount} of {total} lessons; the exam is open regardless, but it is kindest
            to learners who have finished the course.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("#/git")}
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted/50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to the course home
        </button>
      </div>

      <GitExamPanel
        title={course.finalExam.title}
        minutes={course.finalExam.minutes}
        questions={course.finalExam.questions}
        passMark={course.finalExam.passMark}
      />
    </div>
  );
}
