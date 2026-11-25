"use client";

/**
 * DataHomeView — the Data Analysis course landing page: hero with live
 * stats, the continue card, the two-module curriculum map with progress,
 * the final-exam card, and how-it-works.
 */
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Dumbbell,
  Table,
  GraduationCap,
  Hammer,
  MonitorPlay,
  RotateCcw,
  Sparkles,
  Terminal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { DataCourse } from "@/lib/datacourse/types";
import { allLessons, countAssessmentQuestions, countExercises, countQuizzes, totalMinutes } from "@/lib/course/types";
import { useDataProgress } from "@/lib/datacourse/progress";
import { DataHeroViz } from "@/components/viz/hero-visuals";
import { Reveal } from "@/components/academy/motion";

export function DataHomeView({ course, navigate }: { course: DataCourse; navigate: (hash: string) => void }) {
  const lessonsDone = useDataProgress((s) => s.lessonsDone);
  const assessments = useDataProgress((s) => s.assessments);
  const exercisesPassed = useDataProgress((s) => s.exercisesPassed);
  const projectsDone = useDataProgress((s) => s.projectsDone);
  const resetAll = useDataProgress((s) => s.resetAll);

  const lessonCount = allLessons(course).length;
  const doneCount = allLessons(course).filter((l) => lessonsDone[l.lesson.slug]).length;
  const minutes = totalMinutes(course);
  const overall = lessonCount > 0 ? Math.round((doneCount / lessonCount) * 100) : 0;

  const flat = allLessons(course);
  const nextLesson = flat.find((l) => !lessonsDone[l.lesson.slug]);
  const checkpointsDone = course.parts.filter((p) => assessments[p.letter]).length;

  const stats = [
    { icon: BookOpen, label: "lessons", value: lessonCount },
    { icon: Dumbbell, label: "exercises", value: countExercises(course) },
    { icon: ClipboardCheck, label: "checkpoint questions", value: countAssessmentQuestions(course) },
    { icon: Terminal, label: "real code blocks", value: allLessons(course).reduce((n, l) => n + l.lesson.blocks.filter((b) => b.kind === "code").length, 0) },
    { icon: Hammer, label: "projects", value: course.parts.length },
    { icon: Clock, label: "hours of lessons", value: `~${Math.round(minutes / 60)}` },
  ];

  return (
    <div className="space-y-12">
      {/* hero */}
      <section className="space-y-6">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.08fr_0.92fr]">
          <div className="space-y-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-success-border bg-success-bg px-3 py-1 text-xs font-semibold text-success-text">
          <Sparkles className="h-3.5 w-3.5" />
          Absolute beginner friendly · every dataset real, every number verified
        </div>

        <h1 className="max-w-3xl text-4xl font-black leading-tight tracking-tight text-foreground sm:text-5xl">
          Data Analysis: <span className="dv-gradient-text">The Complete Course</span>
        </h1>
        <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
          For someone who has <span className="font-semibold text-foreground">never analyzed a dataset</span>. The
          course walks the whole craft in the order real work happens — ask the question, get the data, clean it,
          reshape it, explore it, explain it — with one small messy dataset that grows lesson by lesson, every
          Python output executed for real, and nothing assumed.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(nextLesson ? `#/data/lesson/${nextLesson.lesson.slug}` : "#/data/lesson/da-01")}
            className="inline-flex items-center gap-2 rounded-lg bg-success-solid px-6 py-3 text-sm font-semibold text-white hover:bg-success-solid dv-lift hover:-translate-y-0.5"
          >
            {doneCount === 0 ? (
              <>
                <GraduationCap className="h-4 w-4" />
                Start with your first lesson
              </>
            ) : (
              <>
                <ArrowRight className="h-4 w-4" />
                {nextLesson ? `Continue: ${nextLesson.lesson.title}` : "You finished every lesson"}
              </>
            )}
          </button>
          <a
            href="#/subject/data-analytics-fundamentals"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-5 py-3 text-sm font-semibold text-foreground hover:bg-muted/50"
          >
            <Table className="h-4 w-4" />
            School D in the Academy
          </a>
        </div>
          </div>
          <div className="mx-auto w-full max-w-md lg:max-w-none">
            <DataHeroViz className="w-full" />
          </div>
        </div>

        {/* progress + stats */}
        <div className="rounded-xl border bg-card p-5 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-foreground">Your progress</p>
            <p className="text-sm text-muted-foreground">
              {doneCount}/{lessonCount} lessons · {overall}%
            </p>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-hue-data transition-all dv-meter"
              style={{ width: `${Math.max(overall, 2)}%` }}
            />
          </div>
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {stats.map((s) => (
              <div key={s.label} className="rounded-lg bg-muted/40 p-3 text-center">
                <s.icon className="mx-auto mb-1.5 h-4 w-4 text-hue-data" />
                <p className="text-xl font-bold text-foreground">{s.value}</p>
                <p className="text-[11px] leading-tight text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* curriculum map */}
      <Reveal as="section" className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">The curriculum — {course.parts.length} module{course.parts.length === 1 ? "" : "s"}, {course.parts.map((p) => p.letter).join(" and ")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Each module: complete lessons, tiered exercises, an 8-question checkpoint (80% to pass), and a project.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {course.parts.map((part) => {
            const partDone = part.lessons.filter((l) => lessonsDone[l.slug]).length;
            const pct = Math.round((partDone / part.lessons.length) * 100);
            const partNext = part.lessons.find((l) => !lessonsDone[l.slug]);
            const assessment = assessments[part.letter];
            return (
              <button
                key={part.letter}
                type="button"
                onClick={() => navigate(`#/data/part/${part.letter}`)}
                className="group relative overflow-hidden rounded-xl border bg-card p-5 text-left dv-lift hover:-translate-y-0.5 hover:border-success-text hover:shadow-e2"
              >
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-xl text-lg font-black",
                        pct === 100
                          ? "bg-success-solid text-white"
                          : "bg-muted text-foreground group-hover:bg-success-bg group-hover:text-success-text"
                      )}
                    >
                      {part.letter}
                    </span>
                    <div>
                      <h3 className="font-bold leading-tight text-foreground">{part.title}</h3>
                      <p className="text-xs text-muted-foreground">{part.tagline}</p>
                    </div>
                  </div>
                  {pct === 100 && <CheckCircle2 className="h-5 w-5 shrink-0 text-success-text" />}
                </div>

                <p className="mb-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{part.description}</p>

                <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5" />
                    {part.lessons.length} lessons
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Dumbbell className="h-3.5 w-3.5" />
                    {part.exercises.length} exercises
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Award className="h-3.5 w-3.5" />
                    {assessment ? `checkpoint ${assessment.score}/${assessment.total}` : "8-question checkpoint"}
                  </span>
                  {projectsDone[part.letter] && (
                    <span className="inline-flex items-center gap-1 text-success-text">
                      <Hammer className="h-3.5 w-3.5" /> project done
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-hue-data dv-meter" style={{ width: `${Math.max(pct, 2)}%` }} />
                  </div>
                  <span className="text-xs font-semibold text-muted-foreground">
                    {partNext ? (partDone === 0 ? "Start" : `${partDone}/${part.lessons.length}`) : "Complete"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </Reveal>

      {/* how it works */}
      <Reveal as="section" className="space-y-5">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">How this course teaches</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: BookOpen,
              title: "Lessons that assume nothing",
              text: "Every idea starts from everyday life, then builds to the formal definition. No jargon without explanation, no skipped foundations — this may be your first subject ever.",
            },
            {
              icon: MonitorPlay,
              title: "Real outputs, not screenshots",
              text: "Every Python block and every dataset excerpt was actually produced by running the code — the numbers you see are the numbers the machine printed. Nothing is invented.",
            },
            {
              icon: Dumbbell,
              title: "Practice at three levels",
              text: "Beginner, intermediate and advanced exercises in every module — concept checks, command drills, debugging stories and case analysis, with hints and worked solutions.",
            },
            {
              icon: ClipboardCheck,
              title: "Checkpoints and projects",
              text: "Eight-question module checkpoints at 80% to pass, tiered practice batteries in every part, and a mini project per part — one dataset carried across the whole course, cleaned and questioned chapter by chapter.",
            },
          ].map((f) => (
            <div key={f.title} className="rounded-xl border bg-card p-5">
              <f.icon className="mb-3 h-5 w-5 text-hue-data" />
              <h3 className="mb-1.5 text-sm font-bold text-foreground">{f.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>
      </Reveal>

      {/* reset */}
      {doneCount > 0 && (
        <div className="flex items-center justify-between gap-4 rounded-xl border border-dashed bg-muted/20 p-4">
          <p className="text-sm text-muted-foreground">
            Progress is saved in this browser (localStorage) — nothing leaves your machine.
          </p>
          <button
            type="button"
            onClick={() => {
              if (confirm("Reset all Data Analysis course progress in this browser? This cannot be undone.")) resetAll();
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold text-muted-foreground hover:bg-muted/50 hover:text-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset progress
          </button>
        </div>
      )}
    </div>
  );
}
