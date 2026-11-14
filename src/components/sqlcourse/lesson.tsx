"use client";

/**
 * SqlLessonView — the lesson reader for the SQL course.
 *
 * Layout mirrors the Python course: objectives banner, motivation,
 * blocks (progressive disclosure), terminology, common mistakes,
 * takeaways, knowledge check, and prev/next navigation with completion.
 */
import { useEffect } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Lightbulb,
  ListChecks,
  Sparkles,
  Target,
  TriangleAlert,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { SqlCourse, LessonRef } from "@/lib/sqlcourse/types";
import { neighborLesson } from "@/lib/sqlcourse/types";
import { useSqlProgress } from "@/lib/sqlcourse/progress";
import { datasetName } from "@/content/sql/datasets";
import { BlocksList, InlineText } from "./blocks";
import { SqlQuizCard } from "./quiz";

export function SqlLessonView({
  course,
  slug,
  navigate,
}: {
  course: SqlCourse;
  slug: string;
  navigate: (hash: string) => void;
}) {
  const done = useSqlProgress((s) => !!s.lessonsDone[slug]);
  const markLesson = useSqlProgress((s) => s.markLesson);

  let ref: LessonRef | null = null;
  for (const part of course.parts) {
    const index = part.lessons.findIndex((l) => l.slug === slug);
    if (index !== -1) {
      ref = { part, lesson: part.lessons[index], index };
      break;
    }
  }

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [slug]);

  if (!ref) {
    return (
      <div className="rounded-xl border bg-card p-8 text-center">
        <p className="text-sm text-muted-foreground">Lesson not found: {slug}</p>
        <button
          type="button"
          onClick={() => navigate("#/sql")}
          className="mt-3 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Back to the course
        </button>
      </div>
    );
  }

  const { lesson, part, index } = ref;
  const prev = neighborLesson(course, slug, -1);
  const next = neighborLesson(course, slug, 1);

  return (
    <div className="space-y-8">
      <header className="space-y-4">
        <nav className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <button onClick={() => navigate("#/sql")} className="hover:text-foreground hover:underline">
            SQL Course
          </button>
          <span>/</span>
          <button
            onClick={() => navigate(`#/sql/part/${part.letter}`)}
            className="hover:text-foreground hover:underline"
          >
            Part {part.letter}
          </button>
          <span>/</span>
          <span className="text-foreground">{lesson.slug}</span>
        </nav>

        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2.5">
            <span className="rounded-md bg-sky-100 px-2 py-0.5 font-mono text-xs font-bold text-sky-800 dark:bg-sky-950 dark:text-sky-300">
              {lesson.slug}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <Clock className="h-3.5 w-3.5" />
              {lesson.minutes} min
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <BookOpen className="h-3.5 w-3.5" />
              Lesson {index + 1} of {part.lessons.length}
            </span>
            {lesson.dataset && (
              <button
                type="button"
                onClick={() => navigate(`#/sql/lab?db=${lesson.dataset}`)}
                className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground hover:text-foreground"
              >
                explore the {datasetName(lesson.dataset)} database
              </button>
            )}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{lesson.title}</h1>
          <p className="mt-1 text-[15px] text-muted-foreground">{lesson.summary}</p>
        </div>

        {/* objectives + motivation */}
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-sky-200 bg-sky-50/50 p-4 dark:border-sky-900/60 dark:bg-sky-950/20">
            <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-sky-800 dark:text-sky-300">
              <Target className="h-4 w-4" />
              By the end you can
            </p>
            <ul className="space-y-1.5">
              {lesson.objectives.map((o, i) => (
                <li key={i} className="flex gap-2 text-sm leading-relaxed text-foreground/90">
                  <ListChecks className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
                  <InlineText text={o} />
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border bg-muted/40 p-4">
            <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
              <Lightbulb className="h-4 w-4" />
              Why this matters
            </p>
            <p className="text-sm leading-relaxed text-foreground/85">
              <InlineText text={lesson.why} />
            </p>
          </div>
        </div>
      </header>

      {/* teaching blocks */}
      <BlocksList blocks={lesson.blocks} />

      {/* terminology */}
      <section className="rounded-xl border bg-card p-5 sm:p-6">
        <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-muted-foreground">
          Terms introduced here
        </h2>
        <dl className="grid gap-4 sm:grid-cols-2">
          {lesson.terms.map((t) => (
            <div key={t.term} className="rounded-lg border bg-muted/30 px-4 py-3">
              <dt className="font-mono text-sm font-bold text-foreground">{t.term}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-foreground/80">{t.definition}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* mistakes */}
      <section className="rounded-xl border border-amber-200 bg-amber-50/40 p-5 dark:border-amber-900/60 dark:bg-amber-950/20 sm:p-6">
        <h2 className="mb-4 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-amber-800 dark:text-amber-300">
          <TriangleAlert className="h-4 w-4" />
          Common beginner mistakes
        </h2>
        <div className="space-y-4">
          {lesson.mistakes.map((m, i) => (
            <div key={i} className="rounded-lg border bg-background/80 p-4">
              <p className="text-sm font-semibold text-foreground">
                <span className="mr-1.5 text-red-600 dark:text-red-400">✗</span>
                <InlineText text={m.mistake} />
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-foreground/80">
                <span className="font-semibold">Why it happens: </span>
                <InlineText text={m.why} />
              </p>
              <p className="mt-1 text-sm leading-relaxed text-emerald-800 dark:text-emerald-300">
                <span className="font-semibold">The fix: </span>
                <InlineText text={m.fix} />
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* takeaways */}
      <section className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-5 dark:border-emerald-900/60 dark:bg-emerald-950/20 sm:p-6">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
          <Sparkles className="h-4 w-4" />
          Takeaways
        </h2>
        <ul className="space-y-2">
          {lesson.takeaways.map((t, i) => (
            <li key={i} className="flex gap-2.5 text-[15px] leading-7 text-foreground/90">
              <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <InlineText text={t} />
            </li>
          ))}
        </ul>
      </section>

      {/* knowledge check */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">
          <ListChecks className="h-4 w-4" />
          Knowledge check
        </h2>
        <SqlQuizCard questions={lesson.quiz} storagePrefix={lesson.slug} />
      </section>

      {/* footer nav */}
      <footer className="flex flex-col gap-3 border-t pt-6 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() => markLesson(slug, !done)}
          className={cn(
            "inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors",
            done
              ? "border border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
              : "bg-sky-600 text-white hover:bg-sky-700"
          )}
        >
          <CheckCircle2 className="h-4 w-4" />
          {done ? "Completed — undo" : "Mark lesson complete"}
        </button>
        <div className="flex flex-1 justify-between gap-2 sm:justify-end">
          {prev ? (
            <button
              type="button"
              onClick={() => navigate(`#/sql/lesson/${prev.lesson.slug}`)}
              className="inline-flex items-center gap-2 rounded-lg border bg-background px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted/50"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">{prev.lesson.title}</span>
              <span className="sm:hidden">Previous</span>
            </button>
          ) : (
            <span />
          )}
          {next ? (
            <button
              type="button"
              onClick={() => {
                markLesson(slug, true);
                navigate(`#/sql/lesson/${next.lesson.slug}`);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700"
            >
              <span className="hidden sm:inline">{next.lesson.title}</span>
              <span className="sm:hidden">Next</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                markLesson(slug, true);
                navigate(`#/sql/part/${part.letter}`);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Finish Part {part.letter}
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
