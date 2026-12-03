"use client";

/**
 * MplHomeView — the Matplotlib course landing page: hero with live stats,
 * continue card, the curriculum map (published parts live; the rest of the
 * pinned 18-part syllabus shown honestly as not yet published), and how it
 * works.
 */
import {
  ArrowRight,
  Award,
  BookOpen,
  BookText,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Dumbbell,
  FlaskConical,
  GraduationCap,
  Hammer,
  Image,
  MonitorPlay,
  RotateCcw,
  Sparkles,
  Terminal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { MplCourse } from "@/lib/mplcourse/types";
import type { FinalExam } from "@/lib/finalcourse/types";
import {
  allMplLessons,
  countMplAssessmentQuestions,
  countMplExercises,
  countMplQuizzes,
  countPlotDemos,
  countPlotDocs,
  countPlotViz,
  totalMplMinutes,
} from "@/lib/mplcourse/types";
import { MPL_SYLLABUS } from "@/lib/mplcourse/syllabus";
import { useMplProgress } from "@/lib/mplcourse/progress";
import { MplHeroViz } from "./hero";
import { Reveal } from "@/components/academy/motion";

/** The final exam unlocks only when the course registry matches the full pinned syllabus. */
function finalExamEligible(course: MplCourse): boolean {
  if (course.parts.length !== MPL_SYLLABUS.length) return false;
  const byLetter = new Map(course.parts.map((p) => [p.letter, p]));
  return MPL_SYLLABUS.every(
    (entry) => byLetter.get(entry.letter)?.lessons.length === entry.lessons.length,
  );
}

export function MplHomeView({
  course,
  exam,
  navigate,
}: {
  course: MplCourse;
  exam: FinalExam;
  navigate: (hash: string) => void;
}) {
  const lessonsDone = useMplProgress((s) => s.lessonsDone);
  const exercisesPassed = useMplProgress((s) => s.exercisesPassed);
  const projectsDone = useMplProgress((s) => s.projectsDone);
  const finalExam = useMplProgress((s) => s.finalExam);
  const resetAll = useMplProgress((s) => s.resetAll);

  const lessonCount = allMplLessons(course).length;
  const doneCount = allMplLessons(course).filter((l) => lessonsDone[l.lesson.slug]).length;
  const minutes = totalMplMinutes(course);
  const overall = lessonCount > 0 ? Math.round((doneCount / lessonCount) * 100) : 0;

  const flat = allMplLessons(course);
  const nextLesson = flat.find((l) => !lessonsDone[l.lesson.slug]);

  const stats = [
    { icon: BookOpen, label: "lessons published", value: lessonCount },
    { icon: Dumbbell, label: "exercises", value: countMplExercises(course) },
    { icon: BookText, label: "plot reference cards", value: countPlotDocs(course) },
    { icon: Image, label: "live figure demos", value: countPlotDemos(course) },
    { icon: Sparkles, label: "interactive visualizations", value: countPlotViz(course) },
    { icon: ClipboardCheck, label: "assessment questions", value: countMplAssessmentQuestions(course) },
    { icon: FlaskConical, label: "knowledge-check questions", value: countMplQuizzes(course) },
    { icon: Clock, label: "hours of learning", value: `~${Math.round(minutes / 60)}` },
  ];

  const publishedLetters = new Set(course.parts.map((p) => p.letter));
  const examReady = finalExamEligible(course);
  const examPassMark = Math.ceil((exam.questions.length * exam.passMark) / 100);

  return (
    <div className="space-y-12">
      {/* hero */}
      <section className="space-y-6">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.05fr_1fr]">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                <GraduationCap className="h-3.5 w-3.5" />
                School E · Python Libraries
              </span>
              <span className="rounded-full bg-muted px-3 py-1 font-mono text-xs text-muted-foreground">
                matplotlib 3.8.4 · verified
              </span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {course.title}
            </h1>
            <p className="max-w-xl text-lg leading-8 text-muted-foreground">{course.subtitle}</p>
            <p className="max-w-xl text-[15px] leading-7 text-foreground/85">{course.description}</p>
            <div className="flex flex-wrap gap-3">
              {nextLesson ? (
                <button
                  type="button"
                  onClick={() => navigate(`#/matplotlib/lesson/${nextLesson.lesson.slug}`)}
                  className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
                >
                  {doneCount === 0 ? "Start the course" : `Continue — ${nextLesson.lesson.title}`}
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate(`#/matplotlib/part/${course.parts[0]?.letter ?? "A"}`)}
                  className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
                >
                  Browse the chapters
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate("#/matplotlib/lab")}
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted/50"
              >
                <MonitorPlay className="h-4 w-4" />
                Open the Matplotlib Lab
              </button>
            </div>
            {lessonCount > 0 && (
              <p className="text-sm text-muted-foreground">
                {doneCount} of {lessonCount} published lessons complete ({overall}%)
                {Object.keys(exercisesPassed).length > 0 && ` · ${Object.keys(exercisesPassed).length} exercises passed`}
                {Object.keys(projectsDone).length > 0 && ` · ${Object.keys(projectsDone).length} projects done`}
              </p>
            )}
          </div>
          <MplHeroViz className="h-[300px] sm:h-[340px]" />
        </div>

        {/* stats */}
        <Reveal>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="rounded-xl border bg-card p-4">
                <s.icon className="h-4 w-4 text-teal-700 dark:text-teal-400" />
                <p className="mt-2 text-2xl font-bold tabular-nums text-foreground">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* curriculum map — published parts live, the rest honestly planned */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-foreground">The curriculum</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Eighteen parts, A–R — a pinned syllabus from first chart to publication-quality figures. Parts ship
              as they are written and verified; everything listed below is the committed plan, and nothing is
              presented as finished before it is.
            </p>
          </div>
          <p className="rounded-lg bg-muted/50 px-3 py-1.5 font-mono text-xs text-muted-foreground">
            {lessonCount} of {MPL_SYLLABUS.reduce((n, p) => n + p.lessons.length, 0)} lessons published
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MPL_SYLLABUS.map((entry) => {
            const part = course.parts.find((p) => p.letter === entry.letter);
            const published = publishedLetters.has(entry.letter) && part;
            const partDone = published ? part.lessons.filter((l) => lessonsDone[l.slug]).length : 0;
            return (
              <button
                key={entry.letter}
                type="button"
                disabled={!published}
                onClick={() => published && navigate(`#/matplotlib/part/${entry.letter}`)}
                className={cn(
                  "rounded-xl border p-4 text-left transition-colors",
                  published
                    ? "group border-border bg-card hover:border-teal-400 hover:bg-muted/30"
                    : "cursor-default border-dashed border-border/70 bg-muted/20 opacity-75",
                )}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-black",
                      published
                        ? partDone === part.lessons.length
                          ? "bg-teal-700 text-white"
                          : "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300"
                        : "bg-muted text-muted-foreground",
                    )}
                  >
                    {published && partDone === part.lessons.length ? <CheckCircle2 className="h-5 w-5" /> : entry.letter}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-semibold text-foreground">{entry.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {published
                        ? `${part.lessons.length} lessons · ${part.lessons.reduce((n, l) => n + l.minutes, 0)} min`
                        : `${entry.lessons.length} lessons planned`}
                    </p>
                  </div>
                </div>
                <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-muted-foreground">{entry.tagline}</p>
                {!published && (
                  <p className="mt-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground/70">
                    Not yet published
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* the final examination — visible only when the whole syllabus is published */}
      {examReady && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-xl font-bold text-foreground">
                <GraduationCap className="h-5 w-5 text-teal-700 dark:text-teal-400" />
                The final examination
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                The course&apos;s capstone assessment: one question for each of the eighteen parts,
                A through R, plus two integrative questions that combine them. Every answer is
                explained on review — the paper teaches as it tests.
              </p>
            </div>
          </div>
          <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-5 dark:border-teal-900 dark:bg-teal-950/40">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-3">
                <h3 className="font-bold text-foreground">{exam.title}</h3>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="rounded-full bg-background px-3 py-1 font-semibold tabular-nums text-foreground">
                    {exam.questions.length} questions
                  </span>
                  <span className="rounded-full bg-background px-3 py-1 font-semibold tabular-nums text-foreground">
                    {exam.minutes} minutes
                  </span>
                  <span className="rounded-full bg-background px-3 py-1 font-semibold tabular-nums text-foreground">
                    pass {exam.passMark}% ({examPassMark}/{exam.questions.length})
                  </span>
                  <span className="rounded-full bg-background px-3 py-1 font-semibold text-foreground">
                    all 18 parts, 78 lessons published
                  </span>
                </div>
                {finalExam && (
                  <p
                    className={cn(
                      "text-sm font-semibold",
                      finalExam.score >= examPassMark ? "text-success-text" : "text-warning-text",
                    )}
                    role="status"
                  >
                    Last attempt: {finalExam.score}/{finalExam.total}
                    {finalExam.score >= examPassMark ? " — passed" : " — retake when ready"}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => navigate("#/matplotlib/exam")}
                className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-800"
              >
                {finalExam ? "Retake the Matplotlib Final" : "Take the Matplotlib Final"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* how it works */}
      <section className="space-y-5">
        <h2 className="text-xl font-bold text-foreground">How this course teaches</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: BookText,
              title: "Every call, documented",
              text: "Each plotting call gets a complete reference card — real signature, parameters, a runnable example whose output was verified against matplotlib 3.8.4, and the beginner traps that trip people up.",
            },
            {
              icon: Image,
              title: "Figures render live",
              text: "Demos and exercises run on the real Python + matplotlib engine in your browser (Pyodide). You draw actual figures, not diagrams of figures — and download them as PNG.",
            },
            {
              icon: Sparkles,
              title: "Structure you can touch",
              text: "Interactive explorers for the Figure/Axes/Artist hierarchy, subplot grids, axis scales, colormaps, colorblind safety and coordinate systems — built on real extracted data.",
            },
            {
              icon: Hammer,
              title: "Practice that compounds",
              text: "Tiered exercises with auto-graded output, knowledge checks in every lesson, an 8-question chapter assessment, and a mini project per part that builds toward publication-quality figures.",
            },
          ].map((f) => (
            <div key={f.title} className="rounded-xl border bg-card p-5">
              <f.icon className="h-5 w-5 text-teal-700 dark:text-teal-400" />
              <h3 className="mt-2.5 text-[15px] font-semibold text-foreground">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* audience + reset */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-[1.5fr_1fr]">
        <div className="rounded-xl border bg-muted/30 p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">
            <Award className="h-4 w-4" /> Who this is for
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-foreground/90">
            {course.audience}. The course assumes you can write basic Python (variables, lists, loops, functions) —
            the NumPy course&apos;s array fluency helps but is refreshed where it matters. No drawing, design or
            statistics background is assumed: every chart is taught from what it shows, why it shows that, and how
            to read it honestly.
          </p>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">Prerequisite: NumPy (recommended)</span>
            <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">Feeds: Seaborn · scientific visualization · portfolio figures</span>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">
            <Terminal className="h-4 w-4" /> Your progress
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Progress lives in this browser only (localStorage) — lessons, quizzes, exercises, assessments and
            projects.
          </p>
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Reset all Matplotlib course progress in this browser?")) resetAll();
            }}
            className="mt-3 inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-danger-border hover:text-danger-text"
          >
            <RotateCcw className="h-4 w-4" />
            Reset progress
          </button>
        </div>
      </section>
    </div>
  );
}
