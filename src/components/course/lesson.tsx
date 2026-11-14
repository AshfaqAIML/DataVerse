"use client";

/**
 * LessonView — the complete reading experience for one lesson.
 *
 * Structure mirrors the authoring model: metadata (objectives, why),
 * teaching blocks, terminology, common mistakes, key takeaways, knowledge
 * check, then mark-complete and prev/next navigation.
 */
import { useEffect } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  Lightbulb,
  ListChecks,
  Target,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Course, LessonRef } from "@/lib/course/types";
import { allLessons, neighborLesson } from "@/lib/course/types";
import { useCourseProgress } from "@/lib/course/progress";
import { BlocksList, InlineText } from "./blocks";
import { QuizCard } from "./quiz";

function SectionTitle({ icon: Icon, children }: { icon: typeof Target; children: React.ReactNode }) {
  return (
    <h2 className="flex items-center gap-2.5 border-t pt-8 text-lg font-bold tracking-tight text-foreground">
      <Icon className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
      {children}
    </h2>
  );
}

export function LessonView({ course, slug, navigate }: { course: Course; slug: string; navigate: (hash: string) => void }) {
  const ref = allLessons(course).find((l) => l.lesson.slug === slug);
  const done = useCourseProgress((s) => !!s.lessonsDone[slug]);
  const markLesson = useCourseProgress((s) => s.markLesson);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [slug]);

  if (!ref) {
    return (
      <div className="rounded-xl border bg-card p-8 text-center">
        <p className="text-lg font-semibold text-foreground">Lesson not found</p>
        <button onClick={() => navigate("#/")} className="mt-3 text-sm font-medium text-emerald-600 hover:underline">
          Back to the course home
        </button>
      </div>
    );
  }

  const { lesson, part } = ref;
  const prev = neighborLesson(course, slug, -1);
  const next = neighborLesson(course, slug, 1);
  const lessonNumber = allLessons(course).findIndex((l) => l.lesson.slug === slug) + 1;
  const total = allLessons(course).length;

  return (
    <article className="space-y-8">
      {/* header */}
      <header className="space-y-5">
        <nav className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <button onClick={() => navigate("#/")} className="hover:text-foreground hover:underline">
            Course
          </button>
          <span>/</span>
          <button onClick={() => navigate(`#/part/${part.letter}`)} className="hover:text-foreground hover:underline">
            Part {part.letter} — {part.title}
          </button>
          <span>/</span>
          <span className="text-foreground">Lesson {String(lessonNumber).padStart(2, "0")}</span>
        </nav>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            {lesson.slug.toUpperCase()}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            <Clock className="h-3 w-3" /> {lesson.minutes} min
          </span>
          {done && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <CheckCircle2 className="h-3 w-3" /> completed
            </span>
          )}
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{lesson.title}</h1>
        <p className="text-[15px] leading-7 text-muted-foreground">{lesson.summary}</p>
      </header>

      {/* objectives */}
      <section className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-5 dark:border-emerald-900/60 dark:bg-emerald-950/20 sm:p-6">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
          <Target className="h-4 w-4" />
          What you will learn
        </h2>
        <ul className="space-y-1.5">
          {lesson.objectives.map((obj, i) => (
            <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-foreground/90">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <InlineText text={obj} />
            </li>
          ))}
        </ul>
      </section>

      {/* why this matters */}
      <section className="rounded-xl border bg-card p-5 sm:p-6">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">
          <GraduationCap className="h-4 w-4" />
          Why this topic matters
        </h2>
        <p className="text-[15px] leading-7 text-foreground/90">
          <InlineText text={lesson.why} />
        </p>
      </section>

      {/* teaching blocks */}
      <BlocksList blocks={lesson.blocks} />

      {/* terminology */}
      <section className="space-y-4">
        <SectionTitle icon={BookOpen}>Important terminology</SectionTitle>
        <dl className="grid gap-3 sm:grid-cols-2">
          {lesson.terms.map((t, i) => (
            <div key={i} className="rounded-xl border bg-card p-4">
              <dt className="mb-1 font-mono text-sm font-semibold text-emerald-700 dark:text-emerald-400">{t.term}</dt>
              <dd className="text-sm leading-relaxed text-foreground/85">{t.definition}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* mistakes */}
      <section className="space-y-4">
        <SectionTitle icon={AlertTriangle}>Common mistakes (and how to fix them)</SectionTitle>
        <div className="space-y-3">
          {lesson.mistakes.map((m, i) => (
            <div key={i} className="rounded-xl border border-amber-200/70 bg-amber-50/40 p-4 dark:border-amber-900/50 dark:bg-amber-950/20">
              <p className="mb-2 text-sm font-semibold text-foreground">
                <span className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-amber-200 text-[11px] font-bold text-amber-900 dark:bg-amber-900 dark:text-amber-200">
                  {i + 1}
                </span>
                {m.mistake}
              </p>
              <p className="ml-6.5 text-sm leading-relaxed text-muted-foreground">
                <span className="font-medium text-foreground/80">Why it happens: </span>
                <InlineText text={m.why} />
              </p>
              <p className="ml-6.5 mt-1 text-sm leading-relaxed text-foreground/90">
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">The fix: </span>
                <InlineText text={m.fix} />
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* takeaways */}
      <section className="space-y-4">
        <SectionTitle icon={Lightbulb}>Key takeaways</SectionTitle>
        <ul className="space-y-2 rounded-xl border bg-card p-5">
          {lesson.takeaways.map((t, i) => (
            <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-foreground/90">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <InlineText text={t} />
            </li>
          ))}
        </ul>
      </section>

      {/* knowledge check */}
      <section className="space-y-4">
        <SectionTitle icon={ListChecks}>Knowledge check</SectionTitle>
        <QuizCard questions={lesson.quiz} storagePrefix={lesson.slug} />
      </section>

      {/* footer nav */}
      <footer className="border-t pt-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={() => markLesson(slug, !done)}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors",
              done
                ? "border border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300"
                : "bg-emerald-600 text-white hover:bg-emerald-700"
            )}
          >
            <CheckCircle2 className="h-4 w-4" />
            {done ? "Completed — click to undo" : "Mark this lesson complete"}
          </button>

          <div className="flex gap-2">
            {prev && (
              <button
                type="button"
                onClick={() => navigate(`#/lesson/${prev.lesson.slug}`)}
                className="inline-flex items-center gap-1.5 rounded-lg border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted/50"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Previous:</span> {prev.lesson.title.length > 26 ? prev.lesson.slug.toUpperCase() : prev.lesson.title}
              </button>
            )}
            {next ? (
              <button
                type="button"
                onClick={() => {
                  markLesson(slug, true);
                  navigate(`#/lesson/${next.lesson.slug}`);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-foreground px-4 py-2.5 text-sm font-semibold text-background hover:opacity-90"
              >
                <span className="hidden sm:inline">Next:</span> {next.lesson.title.length > 26 ? next.lesson.slug.toUpperCase() : next.lesson.title}
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  markLesson(slug, true);
                  navigate("#/");
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-foreground px-4 py-2.5 text-sm font-semibold text-background hover:opacity-90"
              >
                Finish course
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
        <p className="mt-3 text-center text-xs text-muted-foreground">
          Lesson {lessonNumber} of {total} · {lesson.minutes} minutes
        </p>
      </footer>
    </article>
  );
}
